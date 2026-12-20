// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Required Notice: Copyright 2026 Thomas Pantle
/* ================================================================== Erstes Spiel (v117, v118)
   Anweisung des Autors: vier Stufen, frei wählbar, jede eine eigene Partie 1 gegen 1 gegen die KI auf der
   Plättchenkarte – von der Seite aus gegen die leichte; du ziehst immer zuerst (Rückfrage beim Autor).
   In v117 als „Alternatives Tutorial" neben dem Ersten Spiel mit drei Wegen, seit v118 ist es das Erste
   Spiel (die Wege und das vereinfachte Spiel sind entfallen):
   1. Forschung und Expansion – ohne Armeen, Macht, Militär- und Spezialfeld, Wachstum, Wirtschafts- und
      Militärsieg, Fähigkeiten und ohne elf Technologien aus Forschung und Produktion (LEHR_OHNE)
   2. Wachstum und Wirtschaftssieg – dazu die elf Technologien, Wachstum und Wirtschaftssieg
   3. Militär – dazu das Militärfeld samt Armeen, Macht und Militärsieg
   4. Spezial – die normale Partie; du spielst England mit Seemacht und legst dein Startplättchen selbst
   Die Regeln der Stufen stehen in js/data.js (LEHR_REGELN) und greifen über lehrRegel an wenigen Stellen in
   engine.js und ki.js; hier: der Aufbau einer Partie, die Karte mit vorab gewählter Lage und Hauptstadt
   (Stufe 1 bis 3) und die Spieltipps, die zur Stufe passen. Die Erklärungen: js/ui/lehrgang.js. */
const LEHR_STUFEN = [1, 2, 3, 4];
/* Stufe 1 bis 3 (Anweisung des Autors): Lage und Hauptstadt sind vorab gewählt – auf einem Feld, das im
   ersten Zug mindestens LEHR_START Nahrung bringt, Münzen 2:1 eingerechnet –, und alles Land hängt
   zusammen (keine zweite Landmasse, niemand ist übers Meer abgeschnitten). Dazu, damit die erste
   Erklärung („gründe eine zweite Stadt") aufgeht: im ersten Zug lässt sich eine zweite Stadt bezahlen. */
const LEHR_START = 4;
const LEHR_KI = 'leicht';     // von der Seite aus; „Nochmal spielen" und „Weiter" nehmen die Stufe der Partie mit (v118)

// Hängt alles Land der Karte zusammen? Land wie beim Siedeln: jedes Landfeld außer dem Vulkan
function lehrEinLand(rows) {
  const R = rows.length, land = (r, c) => r >= 0 && r < R && c >= 0 && c < rows[r].length &&
    TERRAIN[rows[r][c]].land && !TERRAIN[rows[r][c]].block;
  let start = null, alle = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < rows[r].length; c++) if (land(r, c)) { alle++; if (!start) start = [r, c]; }
  if (!start) return false;
  const seen = new Set([key(...start)]), st = [start];
  while (st.length) {
    const [r, c] = st.pop();
    for (const [x, y] of neighbors(r, c)) if (land(x, y) && !seen.has(key(x, y))) { seen.add(key(x, y)); st.push([x, y]); }
  }
  return seen.size === alle;
}

/* Die Reiche: Stufe 1 bis 3 zwei verschiedene der vier Grundreiche, ausgelost – nur Name, Zeichen und
   Farbe, ohne Fähigkeit (drafted: [], wie abilitiesOf es liest). Stufe 4: du England mit Seemacht, die KI
   ein anderes Grundreich mit einer ausgelosten seiner drei Fähigkeiten. `kiLevel`: die Stufe der KI. */
function lehrReiche(stufe, rnd, kiLevel) {
  const civs = CIV_KEYS.slice();
  for (let i = civs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [civs[i], civs[j]] = [civs[j], civs[i]]; }
  if (stufe === 4) {
    const er = civs.find(k => k !== 'england'), ab = CIV_BY_KEY[er].abilities;
    return [
      { civ: 'england', kind: 'human', ability: 'kuestenstaedte' },
      { civ: er, kind: 'ki', kiLevel, ability: ab[Math.floor(rnd() * ab.length)].k },
    ];
  }
  return [
    { civ: civs[0], kind: 'human', drafted: [] },
    { civ: civs[1], kind: 'ki', kiLevel, drafted: [] },
  ];
}

/* Der Aufbau einer Partie der Stufe. Stufe 4 legt danach wie jede Plättchenkarte (startPlacement). Stufe 1
   bis 3 bringen die fertige Karte mit: die KI legt ihr Plättchen selbst (verdeckt, wie sonst), deines liegt
   schon – unter den erlaubten Lagen und Feldern das, das die KI für sich wählen würde (Ertrag im ersten
   Zug und Siedelraum, kiPlaceSeat), unter den Bedingungen oben. Ohne passende Wahl kommt der nächste
   Plan dran; test.js zählt, wie oft. Ohne Ereignisse und Weltwunder, wie die Vorgabe im Aufbau. */
function lehrCfg(stufe, seed, kiLevel = LEHR_KI) {
  const rnd = mapRng(seed + 31);
  const players = lehrReiche(stufe, rnd, kiLevel);
  const cfg = {
    seed, lehr: stufe, duel: true, seatOrder: true, startPlayer: 0, players,
    recipe: { mode: 'lehr', stufe, players: players.map(p => ({ civ: p.civ, kind: p.kind, kiLevel: p.kiLevel })) },
  };
  if (stufe === 4) return cfg;
  const setup = rollSetup(cfg);
  for (let i = 0; i < 200; i++) {
    const plan = tilePlan(players.map(p => p.civ), (seed + i * 7919) % 2147483647 || 1);
    const [ich, er] = plan.seats;                         // Platz 0: du, Platz 1: die KI
    if (kiPlaceSeat(plan, er, players[1], setup)) continue;
    const map = lehrPlatz(plan, ich, players[0], cfg, setup);
    if (map) return Object.assign(cfg, { map, avail: setup.avail, tries: i + 1 });
  }
  throw new Error('Keine Karte für das Erste Spiel gefunden');
}
// Deine Lage und Hauptstadt auf diesem Plan – die fertige Karte oder null
function lehrPlatz(plan, seat, player, cfg, setup) {
  const kand = [];
  for (let o = 0; o < TRI_ROT.length; o++) placeOptions(plan, seat, o).forEach((ok, cell) => {
    if (!ok) return;
    const y = placeYieldAt(plan, seat, o, cell, player);
    if (!y || y.food + Math.floor(y.coins / 2) < LEHR_START) return;
    kand.push({ o, cell, s: 1.0 * y.sci + 1.1 * y.food + 0.8 * y.coins });
  });
  kand.sort((a, b) => b.s - a.s);
  const top = kand.slice(0, 8);
  for (const k of top) k.s += kiPlaceExpansion(plan, seat, k.o, k.cell, player, setup);
  top.sort((a, b) => b.s - a.s);
  for (const k of top.concat(kand.slice(8))) {
    placeSeat(plan, seat, k.o, k.cell);
    plan.revealed = true;
    const map = tileMap(plan);
    if (!lehrEinLand(map.rows)) continue;
    const S0 = newGame(Object.assign({}, cfg, { map, avail: setup.avail }));
    if (foundPossible(S0, S0.cur)) return map;
  }
  seat.o = seat.cell = null;
  plan.revealed = false;
  return null;
}

/* Spieltipps, die zur Stufe passen (Stellen in TIPS): keiner, der eine Technologie nennt, die es in der
   Stufe nicht gibt, eine Zivilisation oder Fähigkeit (Stufe 1 bis 3 haben keine), und keiner zu dem, was
   die Stufe weglässt. Geprüft am deutschen Wortlaut; ein Name zählt nur am Wortanfang.
   Stufe 4 ist die normale Partie: alle Tipps. Passt keiner, steht am Spielende keiner. */
function lehrTipps(S) {
  const R = lehrRegel(S);
  const alle = TIPS.map((_, i) => i);
  if (!R) return alle;
  const de = typeof DATA_DE !== 'undefined' && DATA_DE ? DATA_DE : null;
  const tipps = de ? de.tips : TIPS;
  const namen = TECHS.filter(t => !techActive(S, t)).map(t => de ? de.tech[t.k][0] : t.n)
    .concat(ALL_CIVS.map(c => de ? de.civ[c.k] : c.n))
    .concat(ALL_CIVS.flatMap(c => c.abilities.map(a => de ? de.abil[c.k][a.k][0] : a.n)))
    .concat(['Wikinger']);
  const woerter = ['Wunder', 'Ereignis']
    .concat(R.militaer ? [] : ['Armee', 'Macht', 'verteidig', 'Verteidig', 'Offensive', 'Defensive', 'Belager', 'Flank'])
    .concat(R.wirtschaft ? [] : ['Wirtschaftssieg'])
    .concat(R.wachstum ? [] : ['Wachstum'])
    .concat(R.ohne.includes('rad') ? ['Straße'] : []);
  const buchstabe = /[A-Za-zÄÖÜäöüß]/;
  const nennt = (text, name) => {
    for (let i = text.indexOf(name); i >= 0; i = text.indexOf(name, i + 1))
      if (i === 0 || !buchstabe.test(text[i - 1])) return true;
    return false;
  };
  return alle.filter(i => !namen.some(n => nennt(tipps[i], n)) && !woerter.some(w => tipps[i].includes(w)));
}
