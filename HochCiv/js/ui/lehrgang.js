// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Required Notice: Copyright 2026 Thomas Pantle
/* js/ui/lehrgang.js – Erstes Spiel (v117 als „Alternatives Tutorial", seit v118 hinter „Erstes Spiel";
   Anweisungen des Autors): die Seite mit den vier Stufen, die Erklärungen als Popup und ihre Bilder. Aufbau und Karte: js/lehrgang.js, die Regeln der Stufen:
   LEHR_REGELN in js/data.js. Teil der Oberfläche; alle Skripte teilen einen globalen Gültigkeitsbereich,
   die Reihenfolge steht in index.html (die einzige Liste).

   Erklärt wird genau, was der Autor je Stufe genannt hat – jedes einmal je Partie (S.lehr.gesehen,
   gespeichert wie jede Partie: wer fortsetzt, sieht Gezeigtes nicht noch einmal), mit „OK" zu schließen.
   Stehen mehrere an, kommen sie nacheinander. Gezeigt wird nur im eigenen Zug – nicht, solange ein Zug
   oder Kampf nachgespielt wird, nicht nach dem Spielende und nicht auf dem Analysebrett.
   · Stufe 1: zu Beginn Rahmen und Auftrag (eine zweite Stadt); beim ersten „Stadt gründen" Kosten und
     Erträge; beim ersten Technologiebogen das Forschen; sobald ein Preis zum ersten Mal Münzen enthält,
     der Umtausch 2:1; im ersten Zug, sobald es für nichts mehr reicht, „Zug beenden" (Rückfrage beim
     Autor: nur im ersten Zug); nach dem ersten Zug der Abschluss
   · Stufe 2: zu Beginn Wachstum, Wirtschaftssieg und neue Technologien; beim ersten Blatt mit Wachstum
     (eigene Stadt oder „Fähigkeiten") Wachstumskosten und Nahrungsgrenze
   · Stufe 3: zu Beginn der Kampf (mit zwei Bildern), der Militärsieg und das dritte Feld; nach der ersten
     Armee Präsenz und Macht; Macht ohne Armee wird beim ersten Mal abgelehnt; nach dem ersten Angriff
     auf eine eigene Stadt die Lage, nach der ersten Flanke gegen eine eigene Armee, was geschah
   · Stufe 4: vor dem Legen Fähigkeiten, Legen und „Welt"; danach das vierte Feld
   · Stufe 2 bis 4: jede neue Technologie der Stufe beim ersten Erforschen – im Popup „Forschung
     sichtbar" (v116), das dann stehen bleibt (Rückfrage beim Autor: ein Popup): Name, die Animation als
     Bild, die Erklärung und „OK"; Rad und Eisenbahn mit einem Beispiel statt der Animation. */
const LEHR_KEY = 'hochciv.lehr';          // auf dem Gerät: { gewonnen: [Stufen, die schon gewonnen sind] }
let LEHR_RUHE_MS = 250;                    // so lange nimmt „OK" nach dem Öffnen keinen Tipp an; Tests: 0

/* ------------------------------------------------------------------ Seite und Start */
function lehrGewonnen() {
  const o = (typeof load === 'function' && load(LEHR_KEY)) || {};
  return Array.isArray(o.gewonnen) ? o.gewonnen.filter(n => LEHR_STUFEN.includes(n)) : [];
}
function lehrGewonnenMerken(stufe) {
  const alt = lehrGewonnen();
  if (LEHR_STUFEN.includes(stufe) && !alt.includes(stufe)) store(LEHR_KEY, { gewonnen: alt.concat(stufe) });
}
// Die Namen der Stufen – wie der Autor sie genannt hat; Stufe 3 und 4 heißen wie ihr Feld
const lehrName = n => n === 1 ? T('Forschung und Expansion') : n === 2 ? T('Wachstum und Wirtschaftssieg') : FIELDS[n - 1];
/* Die Seite hinter „Erstes Spiel" (seit v118 nur sie): vier Stufen, frei wählbar, ohne Unterzeilen; gewonnene
   mit Haken (Rückfrage beim Autor). Wer sie schließt, steht wieder, wo er war. */
function lehrSeite() {
  const fertig = lehrGewonnen();
  modal(T('Erstes Spiel'), `<div class="lehr-wahl">${LEHR_STUFEN.map(n =>
    `<button class="btn" data-lehr="${n}"><span>${n}. ${esc(lehrName(n))}${fertig.includes(n) ? ' <span class="lehr-ja">✓</span>' : ''}</span></button>`).join('')}</div>`);
  $('ov-body').querySelectorAll('[data-lehr]').forEach(b => b.onclick = () => startLehr(+b.dataset.lehr));
}
/* Eine neue Partie der Stufe – von der Seite (gegen die leichte KI), mit „Nochmal spielen" und „Weiter" am
   Spielende (rematch, gameOver; `kiLevel` dort die Stufe der KI). */
function startLehr(stufe, kiLevel) {
  $('sheet').classList.remove('locked');
  closeModal(); closeSheet();
  // erst danach: Schließen fragt lehrPruefen noch mit der alten Partie – ein Popup daraus geht hier mit
  uiZuruecksetzen();
  const schnipsel = $('confetti'); if (schnipsel) schnipsel.remove();
  const cfg = lehrCfg(stufe, Math.floor(Math.random() * 2 ** 31) || 1, kiLevel || LEHR_KI);
  if (stufe === 4) return startPlacement(cfg);    // Stufe 4: legen wie auf jeder Plättchenkarte
  S = newGame(cfg);
  startGameScreen();
}

/* ------------------------------------------------------------------ Popup
   Ein Fenster über allem (auch über Technologiebogen und Blättern), darunter erreicht kein Tipp das
   Spiel. Inhalt: optional ein Titel, HTML mit Plätzen für Bilder (data-bild), „OK". Die Bilder laufen im
   Takt des Popups „Forschung sichtbar" (--warte, --wachsen, --danach); bei „Animationen: Keine" und
   reduzierter Bewegung steht gleich der Stand danach. */
const lehrL = () => ui.lehr || (ui.lehr = { queue: [], offen: null, schon: new Set(), lauf: null, seit: 0 });
// Kann dieses Popup (noch) kommen? Nicht, wenn es schon ansteht oder in dieser Partie gezeigt wurde.
function lehrWill(id) {
  return !lehrL().schon.has(id) && !(S && S.lehr && S.lehr.gesehen[id]);
}
// it = { id, titel?, html, bilder?: { name: (el, lauf, still) => … }, persist? (ab Werk ja), nachher? }
function lehrPopup(it) {
  const L = lehrL();
  if (L.schon.has(it.id) || (it.persist !== false && S && S.lehr && S.lehr.gesehen[it.id])) return false;
  L.schon.add(it.id);
  L.queue.push(it);
  lehrZeigen();
  return true;
}
function lehrZeigen() {
  const L = lehrL();
  if (L.offen || !L.queue.length) return;
  const it = L.offen = L.queue.shift();
  forschSchliessen(true);                 // ein Popup „Forschung sichtbar" geht vorher zu
  const box = $('lpop'), still = forschStill() || prefs.anim === 'aus', dauer = forschDauer();
  box.style.setProperty('--warte', Math.round(dauer * 0.2) + 'ms');
  box.style.setProperty('--wachsen', Math.round(dauer * 0.35) + 'ms');
  box.style.setProperty('--danach', Math.round(dauer * 0.55) + 'ms');
  box.querySelector('.lpop-titel').innerHTML = it.titel || '';
  const inhalt = box.querySelector('.lpop-inhalt');
  inhalt.innerHTML = it.html;
  inhalt.scrollTop = 0;
  L.lauf = { timer: [], raf: 0, seit: Date.now() };
  inhalt.querySelectorAll('[data-bild]').forEach(el => {
    const f = it.bilder && it.bilder[el.dataset.bild];
    if (f) f(el, L.lauf, still);
  });
  box.dataset.lehr = it.id;
  box.classList.remove('los');
  box.classList.toggle('still', still);
  box.hidden = false;
  void box.offsetWidth;                    // Startwerte stehen, erst dann beginnen die Übergänge
  box.classList.add('los');
  L.seit = Date.now();
}
function lehrOk() {
  const L = lehrL(), it = L.offen;
  if (!it || Date.now() - L.seit < LEHR_RUHE_MS) return;   // ein nachlaufender Tipp der Aktion selbst
  L.offen = null;
  lehrBildAus(L);
  $('lpop').hidden = true;
  if (it.persist !== false && S && S.lehr) { S.lehr.gesehen[it.id] = true; saveGame(); }
  if (it.nachher) it.nachher();
  if (L.queue.length) lehrZeigen(); else lehrPruefen();
}
function lehrBildAus(L) {
  if (!L.lauf) return;
  L.lauf.aus = true;
  L.lauf.timer.forEach(clearTimeout);
  if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(L.lauf.raf);
  L.lauf = null;
}
// Neue Partie: ein offenes Popup der alten geht mit (uiZuruecksetzen, vor dem Zurücksetzen von ui)
function lehrAus() {
  if (ui && ui.lehr) lehrBildAus(ui.lehr);
  const box = typeof document !== 'undefined' && $('lpop');
  if (box) box.hidden = true;
}
function lehrInit() {
  $('lpop-ok').onclick = lehrOk;
}

/* ------------------------------------------------------------------ Wann was kommt
   lehrPruefen läuft nach jedem Neuzeichnen, nach jedem Öffnen und Schließen eines Fensters oder Blatts
   und zu Zugbeginn; was ansteht, meldet es an. Nur im eigenen Zug einer Partie des Ersten Spiels. */
function lehrAktiv() {
  return !!(S && S.lehr && !S.over && ui && !ui.anim && !ui.combat && !ui.botLock &&
    !(typeof anAktiv === 'function' && anAktiv()) && !isAuto(P(S)) &&
    $('screen-game').classList.contains('show') && S.cur === lehrIch());
}
const lehrIch = () => S.players.findIndex(p => p.kind === 'human');
const lehrBogenOffen = () => $('overlay').classList.contains('show') && !!$('ov-body').querySelector('.tech-layout');
const lehrFensterOffen = () => $('overlay').classList.contains('show') || $('sheet').classList.contains('open');
// Reicht es diesen Zug für nichts mehr? Dieselbe Prüfung wie „Zug beenden?" (unspent, v109)
function lehrNichtsMehr() {
  const r = unspent(S, S.cur);
  return !r.kaufbar.length && !r.frei.length;
}
function lehrPruefen(anlass) {
  if (!lehrAktiv()) return;
  const st = S.lehr.stufe, L = lehrL(), me = S.cur;
  if (S.round === 1 && lehrWill('start' + st)) lehrPopup(LEHR_ANFANG[st]());
  if (st === 1) {
    if (S.round >= 2 && lehrWill('weiter1')) lehrPopup(lehrWeiter1());
    if (ui.mode === 'found' && lehrWill('gruenden1')) lehrPopup(lehrGruenden1());
    if (lehrBogenOffen() && lehrWill('forschung1')) lehrPopup(lehrForschung1());
    if (L.muenzen && lehrWill('muenzen1')) lehrPopup(lehrMuenzen1(L.muenzen));
    if (S.round === 1 && !L.offen && !L.queue.length && lehrWill('zugende1') && !lehrFensterOffen() && lehrNichtsMehr())
      lehrPopup(lehrZugende1());
  }
  if (st === 2 && anlass === 'wachstum' && lehrWill('wachstum2')) lehrPopup(lehrWachstum2());
  if (st === 3) {
    if (armiesOf(S, me).length && lehrWill('armee3')) lehrPopup(lehrArmee3());
    const o = S.lehr.offen || {};
    if (o.angriff3 && lehrWill('angriff3')) lehrPopup(lehrAngriff3(o.angriff3));
    if (o.flanke3 && lehrWill('flanke3')) lehrPopup(lehrFlanke3(o.flanke3));
  }
}
/* Ein Preis zeigt zum ersten Mal Münzen, wo der Preis selbst keine hat (paidText, js/ui/game.js) – etwa
   „3🌾 2🪙" beim Gründen. Gemerkt wird der Preis; das Popup kommt nach dem Zeichnen (lehrPruefen). */
function lehrMuenzenGesehen(text) {
  if (S && S.lehr && S.lehr.stufe === 1 && !S.lehr.gesehen.muenzen1 && lehrAktiv()) lehrL().muenzen = text;
}
/* Vor dem Kauf von Macht (powerSheet, js/ui/sheets.js) – bisher die einzige Aktion, die das Erste Spiel
   ablehnen kann (Stufe 3): Macht ohne Armee beim ersten Mal – außer mit Burgenbau, dann verteidigt die Macht. */
function lehrDarf(art) {
  if (art !== 'macht' || !lehrAktiv() || S.lehr.stufe !== 3) return true;
  const me = S.cur;
  if (armiesOf(S, me).length || has(S.players[me], 'burgenbau') || !lehrWill('macht3')) return true;
  lehrPopup(lehrMacht3());
  return false;
}
/* Kämpfe aus dem Zug der KI (runBots, js/ui/turns.js): der erste Angriff auf eine eigene Stadt und die
   erste Flanke gegen eine eigene Armee – vermerkt im Spielstand, gezeigt zu Beginn des eigenen Zugs. */
function lehrKaempfe(kaempfe) {
  if (!S || !S.lehr || S.lehr.stufe !== 3) return;
  const me = lehrIch(), g = S.lehr.gesehen, o = S.lehr.offen || (S.lehr.offen = {});
  for (const f of kaempfe || []) {
    if (f.gegner !== me) continue;
    if (f.art === 'stadt' && !g.angriff3 && !o.angriff3) {
      const ct = (f.snap ? f.snap.cities : S.cities).find(c => c.r === f.r && c.c === f.c);
      o.angriff3 = { pi: f.pi, nm: ct ? ct.nm : null, r: f.r, c: f.c, a: f.a, d: f.d, sieg: !!f.sieg };
    }
    if (f.art === 'flanke' && !g.flanke3 && !o.flanke3) o.flanke3 = { pi: f.pi, a: f.a, d: f.d, sieg: !!f.sieg };
  }
}
// Stufe 4: vor dem Legen (placeStep, js/ui/place.js) – einmal, die Legephase hat noch keinen Spielstand
function lehrLegen(st) {
  if (!st || st.cfg.lehr !== 4 || st.lehrGezeigt) return;
  st.lehrGezeigt = true;
  lehrPopup(lehrPlatz4());
}

/* ------------------------------------------------------------------ Neue Technologien
   Welche Technologien die Stufe neu bringt: Stufe 2 die elf aus Stufe 1 gestrichenen, Stufe 3 das
   Militärfeld, Stufe 4 das Spezialfeld (ohne Weltwunder-Technologien – die Partien haben keine). */
function lehrNeueTechs(S2) {
  const st = S2.lehr.stufe, pool = techPool(S2);
  if (st === 2) return LEHR_OHNE.slice();
  if (st === 3) return pool.filter(t => t.f === 2).map(t => t.k);
  if (st === 4) return pool.filter(t => t.f === 3).map(t => t.k);
  return [];
}
// Für mitForschung (js/ui/forschung.js): die Technologien, die noch eine Erklärung bekommen – oder null
function lehrErklaerungen(S2, pi) {
  if (!S2 || S2 !== S || !S2.lehr || !lehrAktiv() || pi !== lehrIch()) return null;
  const neu = lehrNeueTechs(S2).filter(k => lehrWill('tech:' + k));
  return neu.length ? new Set(neu) : null;
}
/* Das Popup „Forschung sichtbar" mit Erklärung: Name mit dem Punkt in der Farbe des Reichs, das Bild,
   die Erklärung. A, B: Stand davor und danach – B wird festgehalten, falls das Popup warten muss. */
function lehrTechPopups(pi, keys, A, B) {
  const B2 = Object.assign({}, B, animSnap(B)), civ = civOf(B2.players[pi]);
  for (const k of keys) {
    const t = TECH_BY_KEY[k];
    if (!t || !LEHR_TECH[k]) continue;
    lehrPopup({
      id: 'tech:' + k, titel: `<i style="background:${civ.color}"></i>${esc(t.n)}`,
      html: `<div class="lpop-bild" data-bild="b"></div>${LEHR_TECH[k](A, B2, pi)}`,
      bilder: {
        b: (el, lauf, still) => k === 'rad' || k === 'eisenbahn' ? lehrBildStrasse(el, k === 'eisenbahn', civ)
          : forschBuehne($('lpop'), el, pi, k, A, B2, lauf, still),
      },
    });
  }
}
const lehrP = (...saetze) => saetze.map(s => `<p>${s}</p>`).join('');
// Machtverlust zu Zugbeginn in Worten: die Hälfte, ein Drittel, ein Viertel
const lehrBruch = n => ({ 2: T('die Hälfte'), 3: T('ein Drittel'), 4: T('ein Viertel'), 6: T('ein Sechstel') })[n] || '1/' + n;
const lehrKopie = k => ({
  kundschafterei: T('für das Doppelte ihrer Kosten in Münzen'), spionage: T('für ihre Kosten in Münzen'), internet: T('kostenlos'),
})[k];
/* Die Erklärungen – kurz, mit den Zahlen der Regeln (aus den Konstanten bzw. aus dem Stand davor und
   danach, so stimmen sie auch, wenn schon eine verwandte Technologie da ist). */
const LEHR_TECH = {
  // Stufe 2: Forschung und Produktion
  philosophie: () => lehrP(T('Ab jetzt reicht beim Würfeln um die Verfügbarkeit eine 3 statt einer 4 – in jedem Zeitalter, das du von jetzt an öffnest, ist jede Technologie mit 2/3 statt 1/2 Chance verfügbar.')),
  alchemie: () => lehrP(T('Wissenschaft kann jetzt Münzen bezahlen, 1 zu 1.')),
  wiss_methode: (A, B) => lehrP(T('Jede Technologie kostet jetzt weniger: %s in der Antike, %s im Mittelalter, %s in der Industrialisierung, %s in der Moderne und %s bei der Singularität.',
    ...methodDiscount(B).map(n => n * discountFactor(B)))),
  computertechnik: (A, B, pi) => lehrP(T('Münzen bezahlen Wissenschaft jetzt %s zu 1 statt %s zu 1.', rates(B, pi).coinsToSci, rates(A, pi).coinsToSci)),
  gentechnik: () => lehrP(T('Je %s Wissenschaft deines Einkommens bringen zusätzlich 1 Nahrung. Und zu Zugbeginn kann Wissenschaft deine Bevölkerung ernähren, 1 zu 1 – Wachstum endet dann nicht mehr bei 0 Nahrung.', GENE_SCI_PER_FOOD)),
  rad: () => lehrP(T('Tippe auf ein Feld zwischen deinen Städten und baue dort für 1 Münze eine Straße. Verbindet eine durchgehende Straße eine Stadt mit deiner Hauptstadt, bringt diese Handelsroute jeden Zug +%s Wissenschaft, Nahrung und Münzen.', TRADE_ROAD_BONUS)),
  keramik: () => lehrP(T('Jede Stadt kann jetzt einmal mehr je Zug wachsen.')),
  gilden: (A, B, pi) => lehrP(T('Münzen bezahlen Nahrung jetzt %s zu 1 statt %s zu 1.', rates(B, pi).coinsToFood, rates(A, pi).coinsToFood)),
  dampfmaschine: () => lehrP(T('Jede Stadt kann jetzt einmal mehr je Zug wachsen – kostenlos.')),
  eisenbahn: () => lehrP(T('Eisenbahnen baust du wie Straßen, für 2 Münzen (auf einer Straße für 1). Verbindet eine durchgehende Eisenbahn eine Stadt mit deiner Hauptstadt, bringt diese Handelsroute jeden Zug +%s statt +%s Wissenschaft, Nahrung und Münzen.', TRADE_RAIL_BONUS, TRADE_ROAD_BONUS)),
  verbundwerkstoffe: () => lehrP(T('Wachsen kostet keine Münzen mehr, und jede Stadt kann einmal mehr je Zug wachsen.')),
  // Stufe 3: Militär
  taktik: () => lehrP(T('Zum Flankieren brauchst du keine gegenüberliegenden Seiten mehr: Zwei beliebige deiner Armeen neben einer gegnerischen Armee genügen.')),
  eisenverarbeitung: (A, B, pi) => lehrMachtVerlust(A, B, pi),
  belagerung: () => lehrP(T('Jede deiner Armeen greift Städte jetzt mit %s mehr an.', SIEGE_BONUS)),
  stadtmauern: () => lehrP(T('Jede deiner Städte verteidigt jetzt mit %s mehr – deine Hauptstadt mit %s.', 5, 5 * CAPITAL_DEFENSE_FACTOR)),
  burgenbau: () => lehrP(T('In jeder deiner Städte steht jetzt eine unbewegliche Armee: Sie zählt deine Macht zur Verteidigung der Stadt und flankiert gegnerische Armeen neben ihr mit.')),
  stahl: (A, B, pi) => lehrMachtPreis(A, B, pi),
  gewehre: (A, B, pi) => lehrMachtVerlust(A, B, pi),
  schiesspulver: () => lehrP(T('Deine Armeen haben jetzt eine Kontrollzone: Eine gegnerische Armee, die ein Feld daneben betritt, muss dort für diesen Zug anhalten.')),
  panzerschiff: (A, B, pi) => lehrP(T('Deine Armeen ziehen jetzt %s statt %s Felder weit – auch auf das und über das Meer.', moveAllowance(B, pi), moveAllowance(A, pi))),
  dynamit: () => lehrP(T('Deine Armeen greifen Städte jetzt mit doppelter Stärke an.')),
  panzer: (A, B, pi) => lehrMachtPreis(A, B, pi),
  maschinengewehr: () => lehrP(T('Deine Städte verteidigen jetzt mit %s mehr je Bevölkerung.', MG_DEFENSE)),
  luftwaffe: (A, B, pi) => lehrP(T('Deine Armeen ziehen jetzt %s Felder weit und überfliegen alle Hindernisse – auch gegnerische Armeen und Städte; nur anhalten dürfen sie dort nicht.', moveAllowance(B, pi))),
  raketentechnik: () => lehrP(T('Deine Armeen reichen jetzt zwei Ringe weit: Sie greifen an, verteidigen und flankieren aus bis zu 2 Feldern Entfernung.')),
  atomwaffen: () => lehrP(T('Einmal je Runde kannst du auf ein beliebiges Feld tippen und einen Atomschlag auslösen: Alle Armeen darauf und ringsum werden zerstört – auch deine.')),
  // Stufe 4: Spezial
  navigation: () => lehrP(T('Deine Armeen können jetzt übers Meer ziehen (anhalten dürfen sie dort nicht), und neue Städte lassen sich übers Meer erreichen.')),
  demokratie: (A, B, pi) => lehrArmeeKosten(A, B, pi),
  nationalismus: (A, B, pi) => lehrArmeeKosten(A, B, pi),
  sklaverei: () => lehrP(T('Jede Stadt mit mindestens 2 Bevölkerung kann einmal je Zug 1 Bevölkerung für %s Münzen opfern (Stadt antippen). Mit deiner ersten Technologie der Moderne ist damit Schluss.', SLAVERY_COINS)),
  rittertum: (A, B, pi) => lehrEroberung(A, B, pi),
  militaergericht: (A, B, pi) => lehrEroberung(A, B, pi),
  kundschafterei: () => lehrP(T('Einmal je Runde kannst du eine Technologie kopieren, die ein anderes Reich hat – %s (unter „Fähigkeiten“).', lehrKopie('kundschafterei'))),
  spionage: () => lehrP(T('Einmal je Runde kannst du eine Technologie kopieren, die ein anderes Reich hat – %s (unter „Fähigkeiten“).', lehrKopie('spionage'))),
  internet: () => lehrP(T('Einmal je Runde kannst du eine Technologie kopieren, die ein anderes Reich hat – %s (unter „Fähigkeiten“).', lehrKopie('internet'))),
  buerokratie: () => lehrP(T('Deine Hauptstadt bringt jetzt das Doppelte – samt ihrem Umland und den Handelsrouten.')),
  kartografie: () => lehrP(T('Neue Städte kosten jetzt nichts mehr für die Entfernung zur Hauptstadt.')),
  theologie: (A, B, pi) => lehrSchwelle(A, B, pi),
  un: (A, B, pi) => lehrSchwelle(A, B, pi),
  kolonialismus: () => lehrP(T('%s-mal je Runde kannst du ein herrenloses Feld kostenlos beanspruchen (antippen): Es bringt dir dann seinen Ertrag, und dort darfst du auch ohne Weg gründen.', COLONY_CLAIMS)),
  massenmedien: () => lehrP(T('Zu Beginn deines Zugs können Münzen deine Bevölkerung ernähren: 1 Münze ernährt %s. Wachstum endet dann nicht mehr bei 0 Nahrung.', FEED_COIN_RATE)),
  oekologie: () => lehrP(T('Je 2 Bevölkerung in deinem ganzen Reich bringen jetzt +1 Wissenschaft, Nahrung und Münzen.')),
};
function lehrMachtVerlust(A, B, pi) {
  return lehrP(T('Zu Beginn deines Zugs verlierst du jetzt nur noch %s deiner Macht statt %s.', lehrBruch(powerDecay(B.players[pi])), lehrBruch(powerDecay(A.players[pi]))));
}
function lehrMachtPreis(A, B, pi) {
  return lehrP(T('Macht kostet jetzt %s statt %s Münzen.', powerPrice(B, pi), powerPrice(A, pi)));
}
function lehrArmeeKosten(A, B, pi) {
  return lehrP(T('Armeen kosten jetzt %s statt %s Münzen je Armee – deine nächste %s statt %s.',
    armyCostPer(B.players[pi]), armyCostPer(A.players[pi]), armyCost(B, pi), armyCost(A, pi)));
}
function lehrEroberung(A, B, pi) {
  const n = p => techZahl(p, 'eroberungsVerlust', CONQUEST_LOSS, Math.min);
  const vor = n(A.players[pi]), nach = n(B.players[pi]);
  return lehrP(nach <= 0 ? T('Eine eroberte Stadt verliert jetzt keine Bevölkerung mehr.')
    : T('Eine eroberte Stadt verliert jetzt nur %s statt %s Bevölkerung.', nach, vor));
}
function lehrSchwelle(A, B, pi) {
  return lehrP(T('Für den Wirtschaftssieg reicht jetzt mehr als %s der Weltbevölkerung statt %s.',
    victoryOption(B, B.players[pi]).label, victoryOption(A, A.players[pi]).label));
}

/* ------------------------------------------------------------------ Die Popups der Stufen */
// Wer du bist: „von Griechenland", „des Wikingerreichs" – je Grundreich, damit der Satz in beiden Sprachen stimmt
const LEHR_VOLK = {
  griechenland: () => T('von Griechenland'), england: () => T('von England'),
  russland: () => T('von Russland'), wikinger: () => T('des Wikingerreichs'),
};
const lehrIchCiv = () => civOf(S.players[lehrIch()]);
const lehrErCiv = () => civOf(S.players.find(p => p.kind !== 'human' && p.kind !== 'barbar') || S.players[1]);
const LEHR_ANFANG = {
  1: () => {
    const k = S.players[lehrIch()].civ, volk = LEHR_VOLK[k] ? LEHR_VOLK[k]() : civOf(S.players[lehrIch()]).n;
    return {
      id: 'start1', html: lehrP(T('Du bist das Oberhaupt %s und führst dein Volk von der Steinzeit bis zur Singularität.', esc(volk)),
        T('Gründe als Erstes eine zweite Stadt.')),
    };
  },
  2: () => ({
    id: 'start2', html: lehrP(
      T('Deine Städte können jetzt wachsen: einmal je Zug um 1 Bevölkerung. Jede Bevölkerung bringt 1 Wissenschaft und 1 Münze, isst aber 1 Nahrung.'),
      T('Neu ist der Wirtschaftssieg: Hast du am Ende einer Runde mehr als %s der Weltbevölkerung, gewinnst du.', victoryOption(S, S.players[lehrIch()]).label),
      T('Im Technologiebogen warten außerdem neue Technologien – entdecke sie und probiere sie aus.')),
  }),
  3: () => {
    const ich = lehrIchCiv(), er = lehrErCiv();
    return {
      id: 'start3',
      html: lehrP(T('Armeen kämpfen am Ende des Zugs ihres Reichs.')) +
        '<div class="lpop-bild" data-bild="stadt"></div>' +
        lehrP(T('<b>Gegen Städte:</b> Jede Armee neben einer gegnerischen Stadt greift mit der Macht ihres Reichs an. Ist der Angriff größer als die Verteidigung – die Bevölkerung plus die Macht jeder verteidigenden Armee daneben, in der Hauptstadt doppelt –, ist die Stadt belagert. Gewinnst du zweimal in Folge, gehört sie dir.')) +
        '<div class="lpop-bild" data-bild="flanke"></div>' +
        lehrP(T('<b>Gegen Armeen:</b> Stehen zwei deiner Armeen auf gegenüberliegenden Seiten einer gegnerischen Armee und ist deine Macht größer als die ihres Reichs, wird sie zerstört – sie ist flankiert.'),
          T('Eroberst du die gegnerische Hauptstadt, gewinnst du sofort: der Militärsieg.'),
          T('Der Technologiebogen hat jetzt ein drittes Feld: %s. Viel Glück!', FIELDS[2])),
      bilder: { stadt: el => lehrBildStadtkampf(el, ich, er), flanke: el => lehrBildFlanke(el, ich, er) },
    };
  },
  4: () => ({
    id: 'start4', html: lehrP(T('Der Technologiebogen hat jetzt sein viertes und letztes Feld: %s. Darin stecken viele Sonderwirkungen – billigere Armeen, eine niedrigere Schwelle für den Wirtschaftssieg, weniger Verlust beim Erobern, Spionage und mehr.', FIELDS[3])),
  }),
};
function lehrGruenden1() {
  const st = [1, 2, 3, 4].map(n => n * (n + 1) / 2);         // Stadtkosten der 2., 3., 4., 5. Stadt (foundCost)
  return {
    id: 'gruenden1', html: lehrP(
      T('Die Chips zeigen, was ein Feld bringt: blau Wissenschaft, grün Nahrung, gold Münzen. Eine Stadt bekommt den Ertrag der sechs Felder um sie herum.'),
      T('Die Zahl ist der Preis einer neuen Stadt dort, in Nahrung: %s für deine zweite Stadt (danach %s, %s, %s …) plus die Schritte von deiner Hauptstadt. Rot: reicht diesen Zug nicht.', ...st)),
  };
}
function lehrForschung1() {
  return {
    id: 'forschung1', html: lehrP(
      T('Technologien gehören zu einem Feld – hier %s und %s – und zu einem von vier Zeitaltern. Ob eine Technologie verfügbar ist, entscheidet ein Würfel, sobald ihr Zeitalter offen ist: 50 zu 50 – je Feld und Zeitalter aber mindestens eine. Blasse Kacheln sind (noch) nicht verfügbar.', FIELDS[0], FIELDS[1]),
      T('Jedes Feld ist eine Leiter: Deine erste Technologie eines Zeitalters öffnet das nächste Zeitalter in diesem Feld.'),
      T('Die Technologien hier steigern Erträge: „%s“ heißt, jeder Wald um deine Städte bringt jetzt 1 Wissenschaft. Für dasselbe Gelände und denselben Ertrag zählt nur die beste.', TECH_BY_KEY.mathematik.e)),
  };
}
// In Stufe 1 tauschen Münzen Nahrung und Wissenschaft gleich (2:1) – keine Gilden, keine Computertechnik, keine Fähigkeit
function lehrMuenzen1(preis) {
  return {
    id: 'muenzen1', html: lehrP(T('Fehlt Nahrung oder Wissenschaft, springen Münzen ein: %s Münzen zahlen 1 Nahrung oder 1 Wissenschaft. Das Spiel tauscht von selbst – %s zeigt, was tatsächlich abgeht.',
      rates(S, S.cur).coinsToFood, `<b>${esc(preis)}</b>`)),
  };
}
const lehrZugende1 = () => ({ id: 'zugende1', html: lehrP(T('Diesen Zug reicht es für nichts mehr. Beende deinen Zug – Übriges verfällt, und der nächste Zug bringt neues Einkommen.')) });
const lehrWeiter1 = () => ({ id: 'weiter1', html: lehrP(T('Gründe weiter Städte und forsche weiter. Die Singularität bringt dir den Sieg. Viel Glück!')) });
const lehrWachstum2 = () => ({
  id: 'wachstum2', html: lehrP(
    T('Wachsen kostet je Bevölkerung, die die Stadt schon hat, 1 Nahrung und 1 Münze – je größer die Stadt, desto teurer.'),
    T('Und dein Nahrungseinkommen darf nicht unter 0 fallen: Würde es das, wächst keine Stadt mehr.')),
});
function lehrArmee3() {
  const me = lehrIch();
  return {
    id: 'armee3', html: lehrP(
      T('Diese Armee ist deine militärische Präsenz auf der Karte. Eigene Stärke hat sie nicht: Sie kämpft mit deiner Macht ⚔︎ – im Moment %s.', powerOf(S, me)),
      T('Macht kaufst du mit Münzen unter „Macht“, %s Münzen je Punkt. Zu Beginn jedes deiner Züge verlierst du %s davon.', powerPrice(S, me), lehrBruch(powerDecay(S.players[me])))),
  };
}
const lehrMacht3 = () => ({ id: 'macht3', html: lehrP(T('Macht wirkt nur über Armeen – ohne Armee bringt sie nichts. Baue zuerst eine Armee in einer deiner Städte.')) });
function lehrAngriff3(f) {
  const er = civOf(S.players[f.pi]).n, stadt = esc(cityNameIn(LANG, f.nm) || T('Stadt auf %s/%s', f.r, f.c));
  return {
    id: 'angriff3', nachher: () => { delete S.lehr.offen.angriff3; saveGame(); },
    html: lehrP(f.sieg
      ? T('%s greift %s an: Angriff %s gegen Verteidigung %s. Ist %s im nächsten Zug wieder stärker, fällt die Stadt.', esc(er), `<b>${stadt}</b>`, f.a, f.d, esc(er))
      : T('%s hat %s angegriffen: Angriff %s gegen Verteidigung %s – deine Verteidigung hat gehalten. Zwei Siege in Folge nähmen die Stadt aber ein.', esc(er), `<b>${stadt}</b>`, f.a, f.d),
    T('So wehrst du dich: Zieh Armeen neben die Stadt und kaufe Macht – jede Armee daneben zählt deine Macht zur Verteidigung. Oder flankiere den Angreifer und zerstöre ihn.')),
  };
}
function lehrFlanke3(f) {
  const er = esc(civOf(S.players[f.pi]).n);
  return {
    id: 'flanke3', nachher: () => { delete S.lehr.offen.flanke3; saveGame(); },
    html: lehrP(T('%s hat deine Armee flankiert – von zwei Seiten zugleich.', er),
      f.sieg ? T('Die Macht von %s (%s) war größer als deine (%s), deshalb ist deine Armee zerstört.', er, f.a, f.d)
        : T('Deine Macht (%s) war mindestens so groß wie die von %s (%s), deshalb hat deine Armee gehalten.', f.d, er, f.a)),
  };
}
function lehrPlatz4() {
  const a = abilById('england:kuestenstaedte');
  return {
    id: 'platz4', persist: false, html: lehrP(
      T('Jede Zivilisation hat eine Fähigkeit. Du spielst England mit %s: Jede Stadt am Meer bringt +%s Wissenschaft, Nahrung und Münzen.', `<b>${esc(a.n)}</b>`, SEA_CITY_BONUS),
      T('Vor der Partie legst du dein Startplättchen: „%s“ wechselt seine Lage, ein Tipp auf ein markiertes Feld setzt deine Hauptstadt. Mit %s lohnt sich eine Hauptstadt am Meer.', T('Drehen'), esc(a.n)),
      T('Die Fähigkeiten aller Reiche siehst du unter „%s“ – hier unten und im Spiel über den Namen deines Reichs oben links.', T('Welt'))),
  };
}

/* ------------------------------------------------------------------ Bilder
   SVG 240 × 104 wie die Bühne von „Forschung sichtbar" (fx…, js/ui/forschung.js), in den Farben der
   Karte: du in deiner Farbe, der Gegner in seiner. */
// Eine Plakette wie beim Kampf auf der Karte (fightMarks): Wert in Weiß auf der Farbe des Reichs
function lehrPlakette(svg, cx, cy, text, farbe) {
  const w = 18 + 9 * [...text].length;
  svg.appendChild(svgEl('rect', { x: cx - w / 2, y: cy - 12, width: w, height: 24, rx: 8, fill: farbe, stroke: '#f7f1e0', 'stroke-width': 2 }));
  fxText(svg, cx, cy + 5.5, text, { gr: 14, farbe: '#fff' });
}
function lehrVergleich(svg, cx, cy, a, aCiv, d, dCiv) {
  lehrPlakette(svg, cx - 38, cy, '⚔️ ' + a, aCiv.color);
  lehrPlakette(svg, cx + 38, cy, '🛡️ ' + d, dCiv.color);
  fxText(svg, cx, cy + 7, a > d ? '>' : '≤', { gr: 20 });
}
// Das Kampffeld golden, die Felder des Angreifers in seiner Farbe umrandet (wie auf der Karte)
function lehrFeldRand(svg, x, y, s, farbe, gold) {
  svg.appendChild(svgEl('polygon', {
    points: hexPath(HEX * s - (gold ? 0 : 2.5)), transform: `translate(${x},${y})`,
    fill: gold ? 'rgba(255,214,102,.30)' : 'none', stroke: gold ? '#b8860b' : farbe, 'stroke-width': gold ? 3 : 3.2, 'stroke-linejoin': 'round',
  }));
}
// Gegen eine Stadt: deine Armee neben einer Stadt mit 2 Bevölkerung, 3 gegen 2 – belagert
function lehrBildStadtkampf(el, ich, er) {
  const svg = fxBuehne(el), s = 0.85, y = 54, w = s * FX_W3 * HEX, xA = 38, xS = 38 + w;
  fxFeld(svg, xA, y, 'G', s, { ohne: true });
  fxFeld(svg, xS, y, 'G', s, { ohne: true });
  lehrFeldRand(svg, xA, y, s, ich.color, false);
  lehrFeldRand(svg, xS, y, s, null, true);
  fxArmee(svg, xA, y, ich, 26);
  fxStadt(svg, xS, y, er, 2, false, 0.85);
  // die Plakette der Belagerung an der Stadt (siegeMarks), in der Farbe des Angreifers
  const m = svgEl('g', { transform: `translate(${xS + 15},${y - 6})` });
  m.appendChild(svgEl('circle', { r: 7.5, fill: ich.color, stroke: '#f7f1e0', 'stroke-width': 1.6 }));
  m.appendChild(svgEl('path', { d: 'M-3.6,3.6 L3.9,-3.9 M3.6,3.6 L-3.9,-3.9 M-4.7,1.4 L-1.4,4.7 M4.7,1.4 L1.4,4.7', stroke: '#fff', 'stroke-width': 1.5, 'stroke-linecap': 'round', fill: 'none' }));
  svg.appendChild(m);
  lehrVergleich(svg, 176, y, 3, ich, 2, er);
}
// Gegen eine Armee: zwei deiner Armeen auf gegenüberliegenden Seiten, 3 gegen 2 – flankiert
function lehrBildFlanke(el, ich, er) {
  const svg = fxBuehne(el), s = 0.6, cx = 66, cy = 52;
  for (const [q, r] of fxBlume(1)) { const [x, y] = fxLage(q, r, s, cx, cy); fxFeld(svg, x, y, 'G', s, { ohne: true }); }
  const [x1, y1] = fxLage(-1, 0, s, cx, cy), [x2, y2] = fxLage(1, 0, s, cx, cy);
  lehrFeldRand(svg, x1, y1, s, ich.color, false);
  lehrFeldRand(svg, x2, y2, s, ich.color, false);
  lehrFeldRand(svg, cx, cy, s, null, true);
  fxArmee(svg, cx, cy, er, 22);
  fxArmee(svg, x1, y1, ich, 22);
  fxArmee(svg, x2, y2, ich, 22);
  lehrVergleich(svg, 176, cy, 3, ich, 2, er);
}
/* Straße bzw. Eisenbahn an einem Beispiel: deine Hauptstadt, zwei Felder Weg, eine Stadt – der Weg zieht
   sich Feld für Feld (gezeichnet wie auf der Karte: Straße durchgezogen, Eisenbahn gestrichelt), darunter
   der Preis je Feld, dann an der verbundenen Stadt, was die Handelsroute bringt. */
function lehrBildStrasse(el, bahn, civ) {
  const svg = fxBuehne(el), y = 62, s = 0.95;
  const xs = fxReihe(svg, ['G', 'G', 'G', 'G'], s, y);
  for (let i = 0; i < 3; i++) {
    const verzug = fxSpaeter(i * 160);
    if (bahn) fxG(svg, 0, 0, 'fx-auf', verzug).appendChild(svgEl('line', {
      x1: xs[i], y1: y, x2: xs[i + 1], y2: y, stroke: '#5b4a33', 'stroke-width': 3, 'stroke-dasharray': '6 4',
    }));
    else svg.appendChild(svgEl('line', {
      x1: xs[i], y1: y, x2: xs[i + 1], y2: y, stroke: '#5b4a33', 'stroke-width': 2.4, pathLength: 100, class: 'fx-zieh', style: verzug,
    }));
  }
  fxStadt(svg, xs[0], y, civ, 1, true, 0.85);
  fxStadt(svg, xs[3], y, civ, 1, false, 0.85);
  [xs[1], xs[2]].forEach((x, i) => fxText(fxG(svg, x, y + 36, 'fx-auf', fxSpaeter(i * 160)), 0, 0, (bahn ? 2 : 1) + '🪙', { gr: 12 }));
  const n = '+' + (bahn ? TRADE_RAIL_BONUS : TRADE_ROAD_BONUS);
  [0, 1, 2].forEach(j => fxChip(fxG(svg, xs[3] + (j - 1) * 20, y - 42, 'fx-spaet', `animation-delay:calc(var(--danach) + ${j * 80}ms)`), 0, 0, j, n, 9));
}
