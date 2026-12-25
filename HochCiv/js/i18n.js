// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Required Notice: Copyright 2026 Thomas Pantle
/* Hochzeivilization – Sprachen.

   Deutsch ist die Quelle und die Vorgabe. Englisch kommt auf zwei Wegen dazu:

   1. **Datentexte** (Gelände, Technologien, Zivilisationen und ihre Fähigkeiten,
      Ereignisse, Weltwunder, Zeitalter, Felder, Schwierigkeitsgrade, Kartennamen …)
      stehen als Tabelle in DATA_EN. Beim Sprachwechsel werden die Felder `n` und `e`
      der Spielobjekte ausgetauscht – kein Aufrufer muss etwas davon wissen.
   2. **Oberflächentexte** laufen durch `T()`. Schlüssel ist der **deutsche Satz**; so
      bleibt der Code lesbar und es gibt keine erfundenen Schlüsselnamen. Platzhalter
      sind `%s`, in der Reihenfolge der Argumente.

   Fehlt eine Übersetzung, erscheint der deutsche Text und der Satz landet in
   `missingStrings()`. `node test.js` liest das aus und nennt die Lücken – so ist immer
   sichtbar, was noch fehlt, statt es zu verstecken.                                  */

const LANGS = [
  { k: 'de', n: 'Deutsch', flag: '🇩🇪' },
  { k: 'en', n: 'English', flag: '🇬🇧' },
];
let LANG = 'de';
const LANG_KEY = 'hochciv.lang';

/* ------------------------------------------------------------ Datentexte (en) */
const DATA_EN = {
  terrain: {
    G: 'Grassland', W: 'Forest', B: 'Mountains', F: 'River', M: 'Sea', I: 'Island',
    V: 'Volcano', X: 'No tile',
  },
  ages: ['Antiquity', 'Middle Ages', 'Industrial Age', 'Modern Age'],
  fields: ['Research', 'Production', 'Military', 'Special'],
  diff: {
    siedler: 'Settler', haeuptling: 'Chieftain', prinz: 'Prince',
    koenig: 'King', david: 'David',
  },
  kilevel: { leicht: 'Easy', mittel: 'Medium', schwer: 'Hard' },
  evmode: {
    hard: 'Hard (an event every round)',
    easy: 'Light (roughly every other round)',
  },
  maps: ['Original map (12 × 18)'],
  shapes: {
    tri8: 'Tile map (8 triangles)', tri9: 'Tile map (9 triangles)',
    tri14: 'Tile map (14 triangles)', strip14: 'Tile map (14 triangles)',
    strip18: 'Tile map (18 triangles)',
  },
  civ: {
    griechenland: 'Greece', england: 'England', russland: 'Russia',
    wikinger: 'Vikings', barbaren: 'Barbarians',
    // experimentelle Zivilisationen (v111)
    rom: 'Rome', venedig: 'Venice', azteken: 'Aztec Empire', aegypten: 'Egypt', deutschland: 'Germany',
    maya: 'Maya', china: 'China', usa: 'USA',
  },
  /* Stadtnamen (v115, Anweisung des Autors): die ersten zehn je Reich aus Civilization IV, so
     geschrieben wie in der Liste (civilization.fandom.com, Category:Cities (Civ4)); Griechen,
     Engländer und Azteken aus den Spieldaten von Civ4 (CIV4CivilizationInfos.xml), weil ihre
     Seiten nicht zu laden waren. Bei den Maya ohne die heutigen Namen in Klammern („Mutal (Tikal)").
     Deutsch: CITY_NAMES in js/civs.js (data/civs.json). Venedig gibt es in Civ4 nicht. */
  staedte: {
    griechenland: ['Athens', 'Sparta', 'Corinth', 'Thebes', 'Argos', 'Knossos', 'Mycenae', 'Pharsalos', 'Ephesus', 'Halicarnassus'],
    england: ['London', 'York', 'Nottingham', 'Hastings', 'Canterbury', 'Coventry', 'Warwick', 'Newcastle', 'Oxford', 'Liverpool'],
    russland: ['Moscow', 'St. Petersburg', 'Novgorod', 'Rostov', "Yaroslavl'", 'Yekaterinburg', 'Yakutsk', 'Vladivostok', 'Smolensk', 'Orenburg'],
    wikinger: ['Nidaros', 'Uppsala', 'Haithabu', 'Birka', 'Bjorgvin', 'Jelling', 'Roskilde', 'Tonsberg', 'Sigtuna', 'Lodose'],
    rom: ['Rome', 'Antium', 'Cumae', 'Neapolis', 'Pisae', 'Ravenna', 'Arretium', 'Mediolanum', 'Arpinum', 'Circei'],
    venedig: ['Venice'],
    azteken: ['Tenochtitlan', 'Teotihuacan', 'Tlatelolco', 'Texcoco', 'Tlaxcala', 'Calixtlahuaca', 'Xochicalco', 'Tlacopan', 'Atzcapotzalco', 'Tzintzuntzan'],
    aegypten: ['Thebes', 'Memphis', 'Heliopolis', 'Elephantine', 'Alexandria', 'Pi-Ramesses', 'Giza', 'Byblos', 'Akhetaten', 'Hieraconpolis'],
    deutschland: ['Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Essen', 'Dortmund', 'Stuttgart', 'Dusseldorf', 'Bremen'],
    maya: ['Mutal', 'Lakamha', 'Chichen Itza', 'Uxmal', 'Mayapan', 'Calakmul', 'Oxhuitza', 'Xukpi', 'Quirigua', 'Izancanac'],
    china: ['Beijing', 'Shanghai', 'Guangzhou', 'Nanjing', 'Xian', 'Chengdu', 'Hangzhou', 'Tianjin', 'Macau', 'Shandong'],
    usa: ['Washington', 'New York', 'Boston', 'Philadelphia', 'Atlanta', 'Chicago', 'Seattle', 'San Francisco', 'Los Angeles', 'Houston'],
    barbaren: ['Cherokee', 'Anasazi', 'Teoihuacan', 'Olmec', 'Zapotec', 'Chinook', 'Apache', 'Chehalis', 'Illinois', 'Navajo'],
  },
  /* Fähigkeiten je Zivilisation – die Schlüssel wiederholen sich (immer 'basis' zuerst),
     deshalb nach Zivilisation geschachtelt. */
  abil: {
    griechenland: {
      basis: ['Cheap research', 'Techs cost 1/1/2/2/5 less (by age)'],
      gratistech: ['Free research', 'Twice per game, at most once per round: research one researchable technology of any age for free, the Singularity included'],
      rueckschau: ['Hindsight', 'With every technology researched, also get one of an earlier age for free (even a locked one)'],
    },
    england: {
      basis: ['Trading empire', 'Coins = food for all purposes (1:1 both ways)'],
      gruenden: ['Colonists', 'Founding cities costs only half (rounded up). Population growth costs double'],
      kuestenstaedte: ['Sea power', 'Every city adjacent to sea yields +1 science, food and coins'],
    },
    russland: {
      basis: ['Taiga', 'Every hex yields at least 1 food'],
      wachstum: ['Fertility', 'Population growth costs no food; one extra growth per city'],
      siedler: ['Settler treks', 'Cities are founded with 2 population and grow at the price of a city one size smaller'],
    },
    wikinger: {
      basis: ['Berserkers', 'Free army at the start; one army does not count towards army build costs'],
      kampfertrag: ['Raids', 'An army next to an enemy army or city yields 1 science, food and coin per point of superiority'],
      armeemacht: ['Warrior culture', 'Each of your armies grants +1 power – with Castles each of your cities as well'],
    },
    // experimentelle Zivilisationen (v111)
    rom: {
      basis: ['Legion', 'Each army has +50% power (rounded down) per adjacent army of your own'],
      viaappia: ['Via Appia', 'The Wheel (roads) can always be researched; trade routes yield double'],
    },
    venedig: {
      basis: ['Lagoon republic', 'Claim an unowned hex 3 times per round as with Colonialism (6 times together with it). Founds no cities. Population growth costs nothing, and cities grow twice as often'],
    },
    azteken: {
      basis: ['Flower wars', 'For each wonder you own, one army does not count towards army build costs'],
    },
    aegypten: {
      basis: ['Pharaohs', 'World wonders cost 1 coin less per technology researched'],
    },
    deutschland: {
      basis: ['Engineering', 'Technologies of the same kind add up: Mathematics and Electricity together make forest yield 3 science. With both: power loss = 1/6 · 2 coins = 1 power · movement = 12 · army cost 1 × count · +1 population when conquering · >%s of the population to win'],
    },
    maya: {
      basis: ['Cacao beans', 'Starts with 10 extra coins (in the first turn)'],
    },
    china: {
      basis: ['Mandate of Heaven', 'Once per game: collect your income immediately, in addition to the income at the start of your turn'],
    },
    usa: {
      basis: ['American dream', '+1 coin after every research, city founding, growth, army and world wonder built'],
    },
  },
  tech: {
    schrift: ['Writing', 'Population yields 2 science each'],
    mathematik: ['Mathematics', 'Forest yields 1 science'],
    astronomie: ['Astronomy', 'Sea yields 1 science'],
    philosophie: ['Philosophy', '+1/6 chance for tech availability'],
    papier: ['Paper', 'Grassland yields 1 science'],
    alchemie: ['Alchemy', '1:1 science → coins'],
    buchdruck: ['Printing', 'River yields 1 science'],
    universitaet: ['Universities', 'Population yields 3 science each'],
    wiss_methode: ['Scientific method', 'Tech costs −2/−3/−4/−5/−10 (by age)'],
    chemie: ['Chemistry', 'Mountains yield 2 science'],
    elektrizitaet: ['Electricity', 'Forest yields 2 science'],
    biologie: ['Biology', 'Grassland yields 2 science'],
    computertechnik: ['Computing', '1:1 coins → science'],
    gentechnik: ['Genetic engineering', 'One food per four science; also feeds 1:1'],
    raumfahrt: ['Spaceflight', 'One free technology with every wonder built'],
    ki: ['Artificial intelligence', 'Forest yields 3 science'],
    landwirtschaft: ['Agriculture', 'Grassland yields 2 food'],
    fischerei: ['Fishing', 'Sea yields 1 food'],
    rad: ['The wheel', 'Roads'],
    keramik: ['Pottery', 'One extra growth per city'],
    bergbau: ['Mining', 'Mountains yield 2 coins'],
    segeln: ['Sailing', 'Sea yields 2 food'],
    muehlentechnik: ['Mills', 'River yields 2 coins'],
    baukraene: ['Cranes', 'Wonders cost 2/4/6/8/… less'],
    gilden: ['Guilds', '1:1 coins → food'],
    dampfmaschine: ['Steam engine', 'One extra free growth per city'],
    eisenbahn: ['Railway', 'Railways'],
    kunstduenger: ['Fertiliser', 'Forest yields 1 food'],
    fliessband: ['Assembly line', 'Population yields 2 coins each'],
    verbundwerkstoffe: ['Composites', 'No coin cost for population growth; one extra growth per city'],
    gruene_revolution: ['Green revolution', 'Grassland yields 2 food, 1 coin'],
    containerlogistik: ['Container shipping', 'Sea yields 2 food, 2 coins'],
    robotik: ['Robotics', 'Population yields 3 coins each'],
    taktik: ['Tactics', 'Flanking from any two positions'],
    eisenverarbeitung: ['Ironworking', 'Power loss = 1/3'],
    belagerung: ['Siege engines', '+3 attack against cities'],
    stadtmauern: ['City walls', 'Cities have +5 defence'],
    burgenbau: ['Castles', 'Cities contain an immobile army'],
    stahl: ['Steel', '4 coins = 1 power'],
    militaerlogistik: ['Military logistics', '+1 movement per wonder you own'],
    schiesspulver: ['Gunpowder', 'Zone of control'],
    gewehre: ['Rifles', 'Power loss = 1/4'],
    panzerschiff: ['Ironclad', 'Movement = 6, movement on and across sea'],
    dynamit: ['Dynamite', 'Armies have double attack against cities'],
    maschinengewehr: ['Machine gun', 'Cities: +3 defence per population'],
    panzer: ['Tanks', '3 coins = 1 power'],
    luftwaffe: ['Air force', 'Movement = 9, ignores obstacles'],
    raketentechnik: ['Rocketry', 'Armies have one more ring of range'],
    atomwaffen: ['Nuclear weapons', 'Once per round pick a tile and its surroundings, destroying all armies there'],
    navigation: ['Navigation', 'Movement across sea'],
    demokratie: ['Democracy', 'Army cost 4 instead of 5 × count'],
    wallfahrt: ['Pilgrimage', '+3 to all yields per wonder you own'],
    sklaverei: ['Slavery', 'Sacrifice city population → 5 coins · becomes obsolete in the Modern Age'],
    rittertum: ['Chivalry', 'Only 1 population lost when conquering'],
    kundschafterei: ['Scouting', 'Copy 1 tech per round (2× its cost in coins)'],
    // dritte Stelle (v96): der ganze Text für den Regelbogen, wo die Kachel kürzer ist (`voll`)
    buerokratie: ['Bureaucracy', 'The capital produces double',
      'The capital produces double, as do trade routes, ecology, genetic engineering and claimed tiles'],
    kartografie: ['Cartography', 'No distance cost when founding'],
    theologie: ['Theology', '>1/2 of the population to win'],
    nationalismus: ['Nationalism', 'Army cost 2 instead of 5 × count'],
    spionage: ['Espionage', 'Copy 1 tech per round (1× its cost in coins)'],
    militaergericht: ['Military tribunal', 'No population lost when conquering'],
    kolonialismus: ['Colonialism', '3× per round: claim an unowned tile; found a city there even without a route',
      '3× per round: claim an unowned tile; found a city there even without a route. Claimed tiles count towards the capital (doubled with Bureaucracy)'],
    massenmedien: ['Mass media', 'One coin feeds three population'],
    un: ['United Nations', '>2/5 of the population to win'],
    oekologie: ['Ecology', '+1 to all yields per 2 population across the empire (rounded down)'],
    internet: ['Internet', 'Copy 1 tech per round'],
    singularitaet: ['Singularity', 'Requires at least one Modern Age technology in every field. You win the game.'],
  },
  event: {
    pest: ['The Plague', 'Every city loses half its population (rounded up).'],
    erdbeben: ['Earthquake', 'One of your wonders, chosen at random, is destroyed and cannot be rebuilt.'],
    piraterie: ['Piracy', 'Sea tiles yield nothing this round.'],
    kriegsmuedigkeit: ['War weariness', 'Your power value is reset to 0.'],
    sturmflut: ['Storm surge', 'Cities on sea or river lose a third of their population (rounded up) and cannot grow this round.'],
    duerre: ['Drought', 'Grassland yields nothing this round.'],
    revolution: ['Revolution', 'Your capital produces nothing this round but still consumes food as usual.'],
    barbaren: ['Barbarian invasion', 'A randomly chosen city (not the capital) is attacked by barbarians with power 10 or twice your own power value – whichever is more.'],
    dunkles_zeitalter: ['Dark Age', 'No research is possible this round.'],
    hochwasser: ['Flooding', 'Rivers yield nothing this round.'],
    vulkan: ['Volcanic eruption', 'A tile next to a randomly chosen city becomes a volcano. The city loses three quarters of its population (rounded up) or 3 population – whichever is more.'],
    waldbrand: ['Forest fires', 'Forests yield nothing this round.'],
    buergerkrieg: ['Civil war', 'All armies are destroyed. This round, armies and power may also be paid for with food.'],
    wirtschaftskrise: ['Economic crisis', 'No coins are produced this round.'],
    lawinen: ['Avalanches', 'Mountains yield nothing this round.'],
    hungersnot: ['Famine', 'No food is produced this round. The exchange rate coins → food is 4:1 (2:1 with Guilds).'],
    atomprotest: ['Anti-nuclear protests', 'Nuclear weapons can never be used again.'],
    blockade: ['Trade blockade', 'Islands yield nothing this round.'],
  },
  wonder: {
    mauer: ['The Great Wall', 'Your city defence counts your total population.'],
    leuchtturm: ['The Great Lighthouse', 'Sea tiles produce +1 of every yield.'],
    pyramiden: ['The Pyramids', '1:1 food → coins.'],
    orakel: ['The Oracle', 'You see next round\u2019s event in advance.'],
    stonehenge: ['Stonehenge', 'Your wonders cannot be destroyed.'],
    bibliothek: ['The Great Library', 'Immediately research one technology of the Middle Ages or earlier for free.'],
    gaerten: ['The Hanging Gardens', 'All your cities grow by 1 population for free.'],
    koloss: ['The Colossus', 'Build two free armies.'],
    zeus: ['The Statue of Zeus', '+3 power (permanent, not lost to power decay).'],
    taj: ['The Taj Mahal', 'Next round you receive double yields.'],
    palast: ['The Apostolic Palace', 'Events do not affect you.'],
    himeji: ['Himeji Castle', 'Reduces the cost of power by 1.'],
    oxford: ['The University of Oxford', 'Research two currently available technologies for free.'],
    angkor: ['Angkor Wat', 'The city immediately grows by 9 population for free.'],
    canal: ['Canal du Midi', 'You immediately receive 40 coins.'],
    pentagon: ['The Pentagon', 'Immediately receive 15 power.'],
    kreml: ['The Kremlin', 'The research cost of the Singularity rises by 50 for everyone.'],
    freiheit: ['The Statue of Liberty', 'All your cities grow by 3 population for free.'],
  },
  /* Spieltipps – dieselbe Reihenfolge wie TIPS in js/data.js, ein Eintrag je Zeile.
     Ein Tipp mehr dort heißt: ein Tipp mehr hier. */
  tips: [
    'Researching free technologies immediately with Greece\u2019s base ability is not always right. With Philosophy, researching later can be valuable too.',
    'Greece\u2019s Hindsight starts slowly but keeps getting better towards the end.',
    'The key to Greece\u2019s Hindsight is being able to research a technology of the Middle Ages as early as possible.',
    'Greece\u2019s Free research comes only twice per game and at most once per round. Used early, it buys tempo; keep one, and once you reach the Modern Age in all four fields it researches the Singularity for free \u2013 the research victory.',
    'England\u2019s Trading empire allows for great flexibility.',
    'With England\u2019s Sea power, settling by the sea can be better than inland cities \u2013 but it does not have to be.',
    'England\u2019s Colonists are only an advantage while there is still room to settle on the map. Plan accordingly.',
    'The free Viking army can make the decisive difference, both on the attack and on the defence.',
    'With the matching Viking ability, one successful raid can be enough to set off a snowball effect.',
    'With Warrior culture the Vikings need armies above all. Remember that permanent power from armies also counts towards the power reduction.',
    'With Russia\u2019s Taiga every hex yields at least 1 food. Sites among forest, mountains and sea that are worth little to others still feed Russia \u2013 it can settle there without competition.',
    'Russia\u2019s Settler treks let you use Slavery in a newly founded city right away.',
    'With Russia\u2019s Settler treks it matters all the more to plan the first settlements so that you can keep expanding in later rounds.',
    'Russia\u2019s Fertility generally means bigger cities earlier. You should look for growth and city technologies in the research and production fields especially early on.',
    'Slavery brings plenty of coins early but costs growth and efficiency in the long run. Better have a plan for how those early coins pay off.',
    'Pottery makes up nicely for the drawback of Slavery.',
    'Early Guilds and Slavery make for fast growth.',
    'In a single turn you can first use Slavery in all your cities and then research Computing.',
    'If several opponents use Slavery a lot, an economic victory is often easier to reach.',
    'Be on your guard when a neighbour is able to research Siege engines.',
    'A well-built road network can bring in as much income as another income technology.',
    'Researching Alchemy early brings a lot of flexibility with it.',
    'Ideally the Scientific method pays for itself in the very same turn.',
    'With Computing it is far easier to generate the research needed for the Singularity.',
    'Guilds can generate an early settling lead.',
    'The steam engine allows for a much better growth curve.',
    'Tactics makes both defence and offence easier.',
    'Technologies that make power cheaper often pay off the very first time you buy power.',
    'If you have to defend early or regularly, a technology with less power reduction can work as an economic technology.',
    'Combine Castles with Gunpowder.',
    'With Gunpowder, armies at key points can keep a whole empire safe.',
    'When you can research Dynamite, it might be a good moment to go on the offensive.',
    'Rocketry allows you to attack and defend several cities at once.',
    'Combine Rocketry with Gunpowder.',
    'Combine Rocketry with Tactics.',
    'Combine Castles with Tactics.',
    'Castles let you flank with a city and an army.',
    'Nuclear weapons can be used as a defensive get-out-of-jail-free card.',
    'Bureaucracy is good for the economy.',
    'Scouting is generally not efficient, but priceless for key technologies.',
    'Cartography can be useful either for an early settling lead or for one late, far-away settlement.',
    'Espionage helps enormously in winning the tiebreaker.',
    'Without Theology or the United Nations, an economic victory becomes very hard to win.',
  ],
  tile: {
    'Weite Ebene': 'Open Plain', 'Kornkammer': 'Breadbasket', 'Flusstal': 'River Valley',
    'Hochland': 'Highland', 'Steppe': 'Steppe', 'Taiga': 'Taiga', 'Karst': 'Karst',
    'Gebirgskette': 'Mountain Range', 'Waldland': 'Woodland', 'Urwald': 'Rainforest',
    'Bergsee': 'Mountain Lake', 'Zwei Ströme': 'Two Rivers', 'Marschland': 'Marshland',
    'Küste': 'Coast', 'Bucht': 'Bay', 'Fjorde': 'Fjords', 'Halbinsel': 'Peninsula',
    'Atoll': 'Atoll', 'Inselgruppe': 'Island Group', 'Ferne Riffe': 'Distant Reefs',
  },
};

/* Deutsche Originale, beim ersten Wechsel gesichert – damit das Zurückschalten nicht
   auf eine zweite Tabelle angewiesen ist. */
let DATA_DE = null;
function snapshotGerman() {
  if (DATA_DE) return;
  const pair = o => [o.n, o.e];
  DATA_DE = {
    terrain: Object.fromEntries(Object.values(TERRAIN).map(t => [t.key, t.name])),
    ages: AGES.slice(), fields: FIELDS.slice(),
    diff: Object.fromEntries(DIFFICULTIES.map(d => [d.k, d.n])),
    kilevel: Object.fromEntries(KI_LEVELS.map(d => [d.k, d.n])),
    evmode: Object.fromEntries(EVENT_MODES.map(m => [m.k, m.n])),
    maps: MAPS.map(m => m.name),
    shapes: Object.fromEntries(Object.values(TILE_SHAPES).map(s => [s.key, s.name])),
    // Barbaren gehören dazu, sonst bleibt ihr Name beim Zurückschalten englisch
    civ: Object.fromEntries(ALL_CIVS.map(c => [c.k, c.n])
      .concat(typeof BARB_CIV === 'object' ? [[BARB_CIV.k, BARB_CIV.n]] : [])),
    abil: Object.fromEntries(ALL_CIVS.map(c => [c.k, Object.fromEntries(c.abilities.map(a => [a.k, pair(a)]))])),
    // Technologien mit dem ganzen Text für den Regelbogen an dritter Stelle (`voll`, v96)
    tech: Object.fromEntries(TECHS.map(t => [t.k, pair(t).concat(t.voll != null ? [t.voll] : [])])
      .concat([['singularitaet', pair(SINGULARITY)]])),
    event: Object.fromEntries(Object.values(EVENT_BY_KEY).map(e => [e.k, pair(e)])),
    wonder: Object.fromEntries(WONDERS.map(w => [w.k, pair(w)])),
    tile: Object.fromEntries(TILE_POOL.map(t => [t.n, t.n])),
    tips: TIPS.slice(),
  };
}
/* Schreibt die Texte der gewählten Sprache in die Spielobjekte. */
function applyDataLang() {
  snapshotGerman();
  const D = LANG === 'de' ? DATA_DE : DATA_EN;
  // dritte Stelle: der ganze Text für den Regelbogen (`voll`, v96 – nur Technologien)
  const set = (o, v) => { if (!v) return; o.n = v[0]; if (v[1] != null) o.e = v[1]; if (v[2] != null) o.voll = v[2]; };
  Object.values(TERRAIN).forEach(t => { t.name = (LANG === 'de' ? DATA_DE : DATA_EN).terrain[t.key] || t.name; });
  D.ages.forEach((n, i) => { AGES[i] = n; });
  D.fields.forEach((n, i) => { FIELDS[i] = n; });
  DIFFICULTIES.forEach(d => { d.n = D.diff[d.k] || d.n; });
  KI_LEVELS.forEach(d => { d.n = D.kilevel[d.k] || d.n; });
  EVENT_MODES.forEach(m => { m.n = D.evmode[m.k] || m.n; });
  MAPS.forEach((m, i) => { m.name = D.maps[i] || m.name; });
  Object.values(TILE_SHAPES).forEach(s => { s.name = D.shapes[s.key] || s.name; });
  ALL_CIVS.forEach(c => {             // samt den experimentellen (v111)
    c.n = D.civ[c.k] || c.n;
    c.abilities.forEach(a => set(a, D.abil[c.k] && D.abil[c.k][a.k]));
  });
  if (typeof BARB_CIV === 'object') BARB_CIV.n = D.civ.barbaren || BARB_CIV.n;
  TECHS.forEach(t => set(t, D.tech[t.k]));
  set(SINGULARITY, D.tech.singularitaet);
  Object.values(EVENT_BY_KEY).forEach(e => set(e, D.event[e.k]));
  WONDERS.forEach(w => set(w, D.wonder[w.k]));
  // Spieltipps: reine Anzeigetexte, Zuordnung über die Position in der Liste
  D.tips.forEach((n, i) => { if (n) TIPS[i] = n; });
  // Plättchennamen: Schlüssel ist der deutsche Name, deshalb über den Vorrat gehen
  TILE_POOL.forEach(t => {
    if (!t.de) t.de = t.n;
    t.n = LANG === 'de' ? t.de : (DATA_EN.tile[t.de] || t.de);
  });
}

/* ------------------------------------------------------- Oberflächentexte (en) */
const UI_EN = {
  /* --- Namen und Zeichen, die gleich bleiben (damit sie nicht als Lücke gemeldet werden) */
  'Hochzeivilization': 'Hochzeivilization', 'Bot': 'Bot', '👥': '👥',
  '🇩🇪': '🇩🇪', '🇬🇧': '🇬🇧', '🔬': '🔬', '🌾': '🌾', '🪙': '🪙', '⚔︎': '⚔︎',

  /* --- Menü */
  'Neues Spiel': 'New game',
  'Spiel fortsetzen': 'Continue game',
  'Karte bearbeiten': 'Edit map',
  'Regeln & Technologien': 'Rules & technologies',
  'Spielstand laden': 'Load save',
  '%s · nur online': '%s · online only',

  /* --- Einstellungen (Erweiterungsmodule) */
  'Einstellungen': 'Settings',
  'Kosten ohne Umtausch anzeigen': 'Show costs without exchange',

  /* --- Aufbau */
  'Aufbau': 'Setup',
  'Vier Reiche': 'Four empires',
  'Drei Reiche': 'Three empires',
  '1 gegen 1': '1 vs 1',
  'Karte': 'Map',
  'Mensch': 'Human',
  'Fähigkeit': 'Ability',
  'Mit Ereignissen': 'With events',
  'Ereignisstärke': 'Event strength',
  'Marathon': 'Marathon',
  'Marathon · Fähigkeiten draften': 'Marathon · draft abilities',
  'Fähigkeiten wählen': 'Choose abilities',
  'Marathonkarte (%s × %s)': 'Marathon map (%s × %s)',
  'Nicht am Zug.': 'Not your turn.',
  'Diese Fähigkeit liegt nicht zur Wahl.': 'This ability is not available.',
  'Alle haben gewählt – die Partie kann beginnen.': 'Everyone has chosen – the game can begin.',
  '%s wählt Fähigkeit %s von 2 (Wahl %s von %s, Schlangenreihenfolge).': '%s chooses ability %s of 2 (pick %s of %s, snake order).',
  'Zur Wahl': 'Available',
  'Reiche in Zugfolge': 'Empires in turn order',
  'Bot – ohne Fähigkeiten': 'bot – no abilities',
  'noch keine Fähigkeit': 'no ability yet',
  'Bogen': 'Techs',
  'Hauptstadt im ersten Zug, ohne Fähigkeiten: %s': 'Capital in the first turn, without abilities: %s',
  'Starttechnologien: %s': 'Starting technologies: %s',
  '%s · Starttechnologien': '%s · starting technologies',
  'Ausgewürfelt vor dem Draft – im Spiel steht genau das hier. Kosten ohne Fähigkeiten.': 'Rolled before the draft – this is exactly what the game will have. Costs without abilities.',
  'Marathon: Technologien kosten je Zeitalter das Zwei-, Drei-, Vier- und Fünffache, die Singularität %s – die Kosten hier sind schon umgerechnet. Griechenlands Günstige Forschung und die Wissenschaftliche Methode ziehen doppelt ab. Militärsieg erst mit %s eroberten Hauptstädten; eine eroberte Hauptstadt ist danach eine gewöhnliche Stadt, ihr altes Reich spielt ohne Hauptstadt weiter.':
    'Marathon: technologies cost two, three, four and five times as much depending on the age, the Singularity %s – the costs shown here already include that. Greece’s cheap research and the scientific method take off twice as much. A military victory takes %s captured capitals; a captured capital becomes an ordinary city, and its former empire plays on without a capital.',
  'Techs %s günstiger (je Zeitalter, im Marathon doppelt)': 'Techs %s cheaper (by age, doubled in marathon)',
  'Techkosten %s (je Zeitalter, im Marathon doppelt)': 'Tech costs %s (by age, doubled in marathon)',
  'Techkosten %s (je Zeitalter)': 'Tech costs %s (by age)',
  'Startausgleich: +%s Münzen (%s. in der Zugfolge).': 'Starting compensation: +%s coins (position %s in turn order).',
  'Startausgleich: +1 Münze (%s. in der Zugfolge).': 'Starting compensation: +1 coin (position %s in turn order).',
  'Startausgleich: Im allerersten Zug bekommen der Zweite, Dritte und Vierte in der Zugfolge %s, %s bzw. %s Münzen dazu – zu zweit bekommt der Zweite %s.':
    'Starting compensation: on their very first turn, the second, third and fourth in turn order get %s, %s and %s extra coins – with two empires, the second gets %s.',
  '%s von %s Hauptstädten erobert': '%s of %s capitals captured',
  'ohne Hauptstadt': 'without a capital',
  'Militärsieg (Hauptstädte von %s erobert)': 'Military victory (capitals of %s captured)',
  '%s erobert die Hauptstadt von %s – %s von %s Hauptstädten für den Militärsieg.': '%s captures the capital of %s – %s of %s capitals for a military victory.',
  ' · Marathon': ' · marathon',
  '%s: Fähigkeiten %s.': '%s: abilities %s.',
  'Alter Techtree': 'Old tech tree',
  'In dieser Partie gilt noch der alte Techtree.': 'This game still uses the old tech tree.',
  'Spiel beginnen': 'Start game',
  'Plättchenkarte: die offenen Dreiecke liegen gleich, das eigene legt jede*r selbst – Lage wählen, Hauptstadt setzen, verdeckt.':
    'Tile map: the open triangles are placed right away, your own one you place yourself – choose an orientation, set the capital, face down.',
  'Startdreiecke': 'Start triangles',
  'Die inneren Dreiecke liegen alle offen, die Startdreiecke außen daran: zu zweit an zwei gegenüberliegenden Kanten des Sechsecks, zu dritt an jeder zweiten, zu viert an jeder zweiten Außenkante der zehn.':
    'The inner triangles all lie open, the start triangles outside them: with two empires on two opposite edges of the hexagon, with three on every other edge, with four on every other outer edge of the ten.',
  'Zufall': 'Random',
  'Zufällig': 'Random',
  'Zufällige Zivilisation': 'Random civilisation',
  'Zivilisation': 'Civilisation',
  'Wird beim Spielstart ausgelost.': 'Drawn when the game starts.',
  'Eigene Karte': 'Custom map',
  'Mindestens eine menschliche Zivilisation.': 'At least one human civilisation.',

  /* --- Spielbildschirm, Aktionsleiste, Kopfzeile */
  'Runde 1': 'Round 1',
  'letzte Runde (%s)': 'final round (%s)',
  '>%s der Bevölkerung zum Sieg': '>%s of the population to win',
  'Wissen': 'Science',
  'Nahrung': 'Food',
  'Münzen': 'Coins',
  'Macht': 'Power',
  'Forschen': 'Research',
  'Forschung': 'Research',
  'Welt': 'World',
  'Protokoll': 'Log',
  'Zug beenden': 'End turn',

  /* --- Legephase */
  'Startplättchen': 'Starting tile',
  'Drehen': 'Rotate',
  'Fertig': 'Done',

  /* --- Protokoll, Regeln und Meldungen aus der Spielmaschine */
  ' (Bot)': ' (bot)',
  '%s Weltwunder mit %s zerstört – nicht wieder baubar.':
    '%s wonders destroyed with %s – cannot be rebuilt.',
  '%s Wissenschaft': '%s science',
  ' %s Wissenschaft': ' %s science',
  ' und ': ' and ',
  ' · Mensch vor Bot': ' · human before bot',
  ' · Weltwunder': ' · wonders',
  ' – Nahrung bleibt bei 0.': ' – food stays at 0.',
  ' – bei mehreren Ansprüchen geht der Sieg an den Menschen.': ' – with several claims the win goes to the human.',
  ' – die Bevölkerung kann aus Wissenschaft/Münzen versorgt werden.': ' – the population can be fed from science/coins.',
  '%s erforscht %s (%s).': '%s researches %s (%s).',
  '%s erforscht %s.': '%s researches %s.',
  '%s erforscht die Singularität!': '%s researches the Singularity!',
  '%s erfüllt eine weitere Siegbedingung: %s.': '%s meets another victory condition: %s.',
  '%s erobert %s von %s (Bevölkerung %s).': '%s captures %s from %s (population %s).',
  '%s flankiert und zerstört eine Armee von %s.': '%s flanks and destroys an army of %s.',
  '%s hat ein Weltwunder der Stufe 3 – Kultursieg zu Beginn des nächsten Zuges.': '%s owns a level 3 wonder – cultural victory at the start of the next turn.',
  '%s meldet ebenfalls einen Sieg an – am Rundenende entscheiden Punkte.': '%s also claims a victory – points decide at the end of the round.',
  '%s zerstört %s von %s.': '%s destroys %s of %s.',
  '%s übernimmt %s Weltwunder:': '%s takes over %s wonders:',
  '%s übernimmt %s freistehende(s) Weltwunder.': '%s takes over %s free-standing wonder(s).',
  '%s: %s auf %s/%s (%s Münzen).': '%s: %s on %s/%s (%s coins).',
  '%s: %s kopiert (%s, %s Münzen).': '%s: copied %s (%s, %s coins).',
  '%s: %s kopiert (Internet, gratis).': '%s: copied %s (Internet, free).',
  '%s: %s zerstört – kann nicht wieder gebaut werden.': '%s: %s destroyed – cannot be rebuilt.',
  '%s: +%s Macht für %s Münzen → %s.': '%s: +%s power for %s coins → %s.',
  '%s: +15 Macht (Das Pentagon).': '%s: +15 power (The Pentagon).',
  '%s: +15 Macht (Das Pentagon) → %s.': '%s: +15 power (The Pentagon) → %s.',
  '%s: +40 Münzen (Canal du Midi).': '%s: +40 coins (Canal du Midi).',
  '%s: Armee %s → %s/%s.': '%s: army %s → %s/%s.',
  '%s: Armee gebaut (%s Münzen) – muss die Stadt noch verlassen.': '%s: army built (%s coins) – it still has to leave the city.',
  '%s: Armee zieht nach %s/%s.': '%s: army moves to %s/%s.',
  'Kontrollzone – sie hält für diesen Zug an.': 'Zone of control – it stops for this turn.',
  'Kontrollzone – die Armee hält für diesen Zug an.': 'Zone of control – the army stops for this turn.',
  'Kontrollzone – hält bis zum nächsten Zug': 'zone of control – stopped until next turn',
  'Bewegung %s': 'Movement %s',
  'Nur in eigenem oder neutralem Gebiet.': 'Only in your own or neutral territory.',
  'Schon vorhanden.': 'Already built.',
  'Interner Fehler (%s): %s – das Spiel läuft weiter. Bitte melden.': 'Internal error (%s): %s – the game continues. Please report it.',
  'Interner Fehler – das Spiel läuft weiter. Näheres im Protokoll.': 'Internal error – the game continues. Details in the log.',
  'KI-Zug': 'AI turn',
  'Bot-Zug': 'bot turn',
  'Zugwechsel': 'change of turn',
  'Zugbeginn': 'start of turn',
  'Kampf': 'combat',
  '%s: Atomschlag auf %s/%s – %s Armee(n) zerstört.': '%s: nuclear strike on %s/%s – %s army/armies destroyed.',
  '%s: Barbaren mit Macht %s greifen %s an.': '%s: barbarians with power %s attack %s.',
  '%s: Beutezüge ergeben %s (%s) – gutgeschrieben zu Beginn der nächsten Runde.': '%s: raids yield %s (%s) – credited at the start of the next round.',
  '%s: Bevölkerung in %s geopfert → +%s Münzen.': '%s: population in %s sacrificed → +%s coins.',
  '%s: Bürgerkrieg zerstört %s Armee(n).': '%s: civil war destroys %s army/armies.',
  '%s: Der Apostolische Palast schützt vor dem Ereignis.': '%s: the Apostolic Palace shields you from the event.',
  '%s: Die Pest kostet %s Bevölkerung.': '%s: the plague costs %s population.',
  '%s: %s verliert %s Bevölkerung.': '%s: %s loses %s population.',
  '%s: Feld %s/%s beansprucht.': '%s: claimed tile %s/%s.',
  '%s: Feld %s/%s ist jetzt ein Vulkan (unpassierbar, kein Ertrag).': '%s: tile %s/%s is now a volcano (impassable, no yield).',
  '%s: Machtwert auf 0 zurückgesetzt.': '%s: power value reset to 0.',
  '%s: Raumfahrt – eine Technologie gratis erforschbar.': '%s: spaceflight – one technology can be researched for free.',
  '%s: Siedler gründet %s auf %s/%s.': '%s: settler founds %s on %s/%s.',
  '%s: Siedler zieht auf %s/%s (nächstes siedelbares Feld).': '%s: settler moves to %s/%s (nearest settleable tile).',
  '%s: %s gegründet auf %s/%s (%s Nahrung, Bevölkerung %s).': '%s: %s founded on %s/%s (%s food, population %s).',
  '%s: %s wächst auf %s': '%s: %s grows to %s',
  '%s: %s wächst auf %s (%s Nahrung, %s Münzen).': '%s: %s grows to %s (%s food, %s coins).',
  '%s: %s wächst auf %s.': '%s: %s grows to %s.',
  '%s: %s wächst kostenlos auf %s.': '%s: %s grows to %s for free.',
  '%s: %s wächst kostenlos um %s auf %s (%s).': '%s: %s grows by %s to %s for free (%s).',
  '%s: %s gebaut in %s (Stufe %s, %s Münzen).': '%s: %s built in %s (level %s, %s coins).',
  '%s: %s gebaut in %s (Stufe %s).': '%s: %s built in %s (level %s).',
  'Stadt auf %s/%s': 'city at %s/%s',
  '%s: Stonehenge – Weltwunder können nicht zerstört werden.': '%s: Stonehenge – wonders cannot be destroyed.',
  '%s: Sturmflut kostet %s Bevölkerung.': '%s: the storm surge costs %s population.',
  '%s: kein Weltwunder – Erdbeben ohne Folgen.': '%s: no wonder – the earthquake has no effect.',
  '%s: keine Stadt außer der Hauptstadt – kein Vulkan.': '%s: no city besides the capital – no volcano.',
  '%s: keine Stadt außer der Hauptstadt – keine Invasion.': '%s: no city besides the capital – no invasion.',
  '%s: kostenlose Armee in %s – muss die Stadt noch verlassen.': '%s: free army in %s – it still has to leave the city.',
  '%s: kostenloses Wachstum (%s) nicht möglich – Nahrungsgrenze.': '%s: free growth (%s) not possible – food limit.',
  '%s: neue Armee in %s.': '%s: new army in %s.',
  '%s: nächste Runde doppelte Erträge (Taj Mahal).': '%s: double yields next round (Taj Mahal).',
  '%s: verfügbar in %s (%s):': '%s: available in %s (%s):',
  '(%s Nahrung, %s Münzen).': '(%s food, %s coins).',
  '(Bot)': '(bot)',
  'Armee %s/%s: +%s': 'Army %s/%s: +%s',
  'Armee bauen': 'Build army',
  'Atomwaffen nicht erforscht.': 'Nuclear weapons not researched.',
  'Atomwaffenproteste: Atomwaffen können nicht mehr eingesetzt werden.': 'Anti-nuclear protests: nuclear weapons can no longer be used.',
  'Barbaren vor %s: Angriff %s > Verteidigung %s (Zug %s/2).': 'Barbarians before %s: attack %s > defence %s (turn %s/2).',
  'Barbarenangriff auf %s abgewehrt (Angriff %s ≤ Verteidigung %s). Die Barbaren ziehen ab.': 'Barbarian attack on %s repelled (attack %s ≤ defence %s). The barbarians withdraw.',
  'Barbareninvasion: Stadt': 'Barbarian invasion: city',
  'Belagerung von %s gebrochen (Angriff %s ≤ Verteidigung %s).': 'Siege of %s broken (attack %s ≤ defence %s).',
  'Beute (schon gutgeschrieben)': 'Loot (already credited)',
  'Beutezüge des letzten Zuges: je %s Wissenschaft, Nahrung und Münzen.': 'Raids from the last turn: %s science, food and coins each.',
  'Beutezüge zu Zugende': 'Raids at the end of the turn',
  'Das Spiel endet am Ende dieser Runde (Runde %s).': 'The game ends at the end of this round (round %s).',
  'Diese Quelle ernährt die Bevölkerung nicht.': 'This source does not feed the population.',
  'Die Bevölkerung ist schon vollständig versorgt.': 'The population is already fully fed.',
  'Die große Bibliothek': 'The Great Library',
  'Die letzte Bevölkerung darf nicht geopfert werden.': 'The last population cannot be sacrificed.',
  'Diese Nahrung ist schon ausgegeben.': 'That food has already been spent.',
  'Diese Runde nur noch kostenloses Wachstum.': 'Only free growth left this round.',
  'Diese Runde schon eingesetzt.': 'Already used this round.',
  'Diese Runde schon gewachsen.': 'Already grown this round.',
  'Diese Runde schon per %s kopiert.': 'Already copied via %s this round.',
  'Diese Runde schon kopiert.': 'Already copied this round.',
  'Nicht kopierbar.': 'Not copyable.',
  'Diese Stadt hat diese Runde schon geopfert.': 'This city has already sacrificed this round.',
  'Diese Stadt hat schon zwei Wunder.': 'This city already has two wonders.',
  'Diese Technologie gehört zur Weltwunder-Erweiterung.': 'This technology belongs to the wonders expansion.',
  'Dieses Wunder ist nicht verfügbar.': 'This wonder is not available.',
  'Dort steht eine Stadt.': 'There is a city there.',
  'Dort steht schon eine Armee.': 'There is already an army there.',
  'Dunkles Zeitalter: Diese Runde kann nicht geforscht werden.': 'Dark Age: no research is possible this round.',
  'Eine Armee steht noch in einer Stadt – sie muss erst herausziehen.': 'An army is still inside a city – it has to move out first.',
  'Eine kostenlose Armee wartet noch – sie kommt erst, wenn die Hauptstadt frei ist.': 'A free army is still waiting – it arrives once the capital is clear.',
  'Eine kostenlose Armee wartet noch – sie kommt erst, wenn die Stadt auf %s/%s frei ist.': 'A free army is still waiting – it arrives once the city at %s/%s is clear.',
  'Einkommen: %s Wissenschaft, %s Nahrung, %s Münzen.': 'Income: %s science, %s food, %s coins.',
  'Einkommen: %s Wissenschaft, %s Nahrung, %s Münzen, %s Macht.': 'Income: %s science, %s food, %s coins, %s power.',
  'Eisenbahn noch nicht erforscht.': 'Railway not researched yet.',
  'Erdbeben: Wunder (1–%s)': 'Earthquake: wonder (1–%s)',
  'Ereignis: keines (Spalte ins Leere gewürfelt).': 'Event: none (the column die came up empty).',
  'Erst mehr Wunder der Stufe %s bauen (Stufe %s muss seltener bleiben).': 'Build more level %s wonders first (level %s has to stay rarer).',
  'Feld besetzt.': 'Tile occupied.',
  'Feld nicht erreichbar.': 'Tile not reachable.',
  'Forschungssieg (Singularität)': 'Research victory (Singularity)',
  'Fremde Stadt.': 'Not your city.',
  'Gentechnik': 'Genetic engineering',
  'Gentechnik nicht erforscht.': 'Genetic engineering not researched.',
  'Hängende Gärten': 'Hanging Gardens',
  'Kampf um %s: Angriff %s > Verteidigung %s (Zug %s/2).': 'Battle for %s: attack %s > defence %s (turn %s/2).',
  'Kein Feld.': 'No tile.',
  'Kein Reich mit Sieganspruch ist noch im Spiel – es geht weiter.': 'No empire with a victory claim is left in the game – play continues.',
  'Kein Weg dorthin – Gelände oder gegnerische Armeen sperren ihn.':
    'No route there – terrain or enemy armies block it.',
  'Kein Weg dorthin – gegnerisches Gebiet sperrt ihn.':
    'No route there – enemy territory blocks it.',
  'Kein kostenloses Wachstum verfügbar.': 'No free growth available.',
  'Kolonialismus nicht erforscht.': 'Colonialism not researched.',
  'Kultursieg (Weltwunder der Stufe 3)': 'Cultural victory (level 3 wonder)',
  'Macht −%s (1/%s, aufgerundet) → %s.': 'Power −%s (1/%s, rounded up) → %s.',
  'Massenmedien nicht erforscht.': 'Mass media not researched.',
  'Militärsieg (Hauptstadt von %s erobert)': 'Military victory (captured the capital of %s)',
  'Mindestens 3 Felder Abstand zu allen Städten.': 'At least 3 tiles away from every city.',
  'Nahrungsdefizit von %s': 'Food deficit of %s',
  'Nahrungsproduktion würde negativ – Gentechnik oder Massenmedien nötig.': 'Food production would go negative – genetic engineering or mass media needed.',
  'Neue Städte wachsen erst nächste Runde.': 'New cities only grow from next round.',
  'Nicht auf Meer.': 'Not on sea.',
  'Nicht auf einem Vulkan.': 'Not on a volcano.',
  'Nicht direkt neben einer gegnerischen Armee.': 'Not right next to an enemy army.',
  'Nicht auf oder direkt neben gegnerischem Gebiet.': 'Not on or right next to enemy territory.',
  'Nicht erreichbar – dafür fehlt Navigation oder Panzerschiff.': 'Not reachable – navigation or an ironclad is missing.',
  'Nicht genug Wissenschaft.': 'Not enough science.',
  'Nicht möglich.': 'Not possible.',
  'Nichts abzugeben.': 'Nothing to give.',
  'Nichts zurückzunehmen.': 'Nothing to take back.',
  'Nur herrenlose Felder können beansprucht werden.': 'Only unowned tiles can be claimed.',
  'Diese Runde schon %s Felder beansprucht.': 'Already claimed %s tiles this round.',
  'Nur in eigener Stadt.': 'Only in your own city.',
  'Ohne Weltwunder-Erweiterung.': 'Without the wonders expansion.',
  'Rad noch nicht erforscht.': 'The wheel is not researched yet.',
  'Runde %s — %s%s': 'Round %s — %s%s',
  'Rückschau': 'Hindsight',
  'Schon erforscht.': 'Already researched.',
  'Siedlerziel auswürfeln (1–%s)': 'Roll settler target (1–%s)',
  'Sklaverei ist mit dem Eintritt in die Moderne obsolet.': 'Slavery became obsolete with the start of the Modern Age.',
  'Sklaverei nicht erforscht.': 'Slavery not researched.',
  'Stadt %s/%s: +%s': 'City %s/%s: +%s',
  'Stonehenge: %s Weltwunder überstehen die Zerstörung von %s.': 'Stonehenge: %s wonders survive the destruction of %s.',
  'Sturmflut: Diese Stadt kann diese Runde nicht wachsen.': 'Storm surge: this city cannot grow this round.',
  'Städte am Meer': 'Cities by the sea',
  'Handelsrouten': 'Trade routes',
  'Wallfahrt': 'Pilgrimage',
  'Mit Bürokratie zählt das doppelt.': 'With Bureaucracy this counts double.',
  'Unbekanntes Wunder.': 'Unknown wonder.',
  'Universität von Oxford': 'University of Oxford',
  'Verfügbare Weltwunder: ': 'Available wonders: ',
  'Verfügbarkeit %s%s': 'Availability %s%s',
  'Vulkanausbruch: Feld (1–%s)': 'Volcanic eruption: tile (1–%s)',
  'Vulkanausbruch: Stadt': 'Volcanic eruption: city',
  'Weltwunder bauen': 'Build wonder',
  'Weltwunder im Stapel': 'World wonders in the pool',
  'Wer bis dahin ebenfalls eine Siegbedingung erfüllt, kommt in den Punktvergleich.': 'Anyone who also meets a victory condition by then joins the points comparison.',
  'Wirtschaftssieg (%s von %s Weltbevölkerung, Schwelle %s)': 'Economic victory (%s of %s world population, threshold %s)',
  'Wissenschaft': 'Science',
  'Wunder auswürfeln (1–%s)': 'Roll wonder (1–%s)',
  'Wunderstadt auswürfeln (1–%s)': 'Roll wonder city (1–%s)',
  'Zu wenig Münzen (%s nötig).': 'Not enough coins (%s needed).',
  'Zu wenig Münzen.': 'Not enough coins.',
  'Zu wenig Nahrung (%s nötig).': 'Not enough food (%s needed).',
  'Zu wenig Nahrung und Münzen.': 'Not enough food and coins.',
  'Zu wenig Nahrung.': 'Not enough food.',
  'die Hauptstadt': 'the capital',
  'eine Stadt': 'a city',
  'flankiert eine gegnerische Armee': 'flanks an enemy army',
  'flankiert einen Angreifer auf %s': 'flanks an attacker on %s',
  'greift eine gegnerische Stadt an': 'attacks an enemy city',
  'kehrt ins eigene Reich zurück': 'returns to its own empire',
  'keine verfügbar → eine auswürfeln (1–%s)': 'none available → roll one (1–%s)',
  'schließt die Belagerung ab': 'completes the siege',
  'stürmt die belagerte Hauptstadt': 'storms the besieged capital',
  '%s · Forschung vor dem Legen': '%s · research before placing',
  '%s: verfügbar (vor dem Legen ausgewürfelt):': '%s: available (rolled before placing):',
  '%s: %s %s versorgen %s Bevölkerung – Nahrung %s':
    '%s: %s %s feed %s population – food %s',

  /* --- Blätter, Fenster und Meldungen der Oberfläche */
  ' (du)':
    ' (you)',
  ' · Bot':
    ' · bot',
  '%s %s einsetzen':
    'Use %s %s',
  '%s %s zurücknehmen':
    'Take back %s %s',
  '%s eingesetzt':
    '%s used',
  '%s könnte sie erforschen':
    '%s could research it',
  '%s%s hat sie erforscht':
    '%s%s has researched it',
  '%s/2 in dieser Stadt':
    '%s/2 in this city',
  '%s: %s übrig':
    '%s: %s left',
  '+%s Macht':
    '+%s power',
  '<p class="hint">Mit <b>Gentechnik</b> oder <b>Massenmedien</b> ließe sich ein Teil davon aus Wissenschaft oder Münzen bestreiten.</p>':
    '<p class="hint">With <b>genetic engineering</b> or <b>mass media</b> part of it could be covered from science or coins.</p>',
  '<p class="sub" style="margin-top:10px">Aus anderen Quellen bestreiten – höchstens %s, also nur die tatsächlichen Kosten.</p>':
    '<p class="sub" style="margin-top:10px">Cover from other sources – at most %s, so only the actual cost.</p>',
  '<p class="sub">%s <b>%s</b> ist dran. Das eigene Startplättchen sehen die anderen erst nach dem Aufdecken – jetzt also Gerät übergeben.</p> <button class="btn primary wide" id="pl-gate">Plättchen ansehen</button>':
    '<p class="sub">%s <b>%s</b> is up. The others only see your starting tile after the reveal – so hand the device over now.</p> <button class="btn primary wide" id="pl-gate">Look at the tile</button>',
  'Alle Plättchen liegen schon.': 'All tiles are already placed.',
  'Andere Reiche':
    'Other empires',
  'Angriffswert %s':
    'Attack value %s',
  'Armee':
    'Army',
  'Armee bewegen':
    'Move army',
  'Atomschlag auf dieses Feld':
    'Nuclear strike on this tile',
  'Atomschlag ausgeführt':
    'Nuclear strike carried out',
  'Atomwaffenproteste: Atomwaffen sind gesperrt.':
    'Anti-nuclear protests: nuclear weapons are blocked.',
  'Barbaren belagern %s Stadt/Städte.':
    'Barbarians are besieging %s city/cities.',
  'Belagerung %s/2':
    'Siege %s/2',
  /* --- Kampf nachspielen (v90) */
  '%s Kämpfe – Tippen auf die Karte überspringt': '%s fights – tap the map to skip',
  'Flanke': 'Flank',
  'Stadt': 'City',
  'Armee zerstört': 'army destroyed',
  'hält': 'holds',
  'Stadt zerstört': 'city destroyed',
  'erobert': 'captured',
  'Belagerung gebrochen': 'siege broken',
  'Bev.':
    'Pop.',
  'Bevölkerung':
    'Population',
  'Bevölkerung %s · Verteidigung %s':
    'Population %s · defence %s',
  'Bevölkerung opfern':
    'Sacrifice population',
  'Bevölkerungswachstum':
    'Grow population',
  'Bewegung 1/10 Punkt · Handelsroute +%s':
    'movement 1/10 point · trade route +%s',
  'Bewegung ½ Punkt · Handelsroute +%s':
    'movement ½ point · trade route +%s',
  'Bleibt nutzbar':
    'Left to use',
  'Bürgerkrieg: auch mit Nahrung zahlbar':
    'civil war: can also be paid with food',
  'Das Land produziert':
    'The land produces',
  'Das Orakel sieht für die nächste Runde: %s':
    'The Oracle sees for next round: %s',
  'Datei nicht lesbar':
    'File not readable',
  'Davon aus %s bestritten':
    'Of that, %s covers',
  'Deine Armeen in Reichweite: %s · Angriffswert %s':
    'Your armies in range: %s · attack value %s',
  'Deine Weltwunder — Stufe 1: %s · Stufe 2: %s · Stufe 3: %s · nächstes Wunder %s Münzen':
    'Your wonders — level 1: %s · level 2: %s · level 3: %s · next wonder %s coins',
  'Der Apostolische Palast schützt dich davor.':
    'The Apostolic Palace shields you from it.',
  'Der Spaltenwürfel ging ins Leere.':
    'The column die came up empty.',
  'Die Bevölkerung isst (%s)':
    'The population eats (%s)',
  'Dieses Spiel läuft ohne Ereignisse und ohne Weltwunder.':
    'This game runs without events and without wonders.',
  'Eine beliebige Technologie desselben Feldes aus einem früheren Zeitalter, kostenlos.':
    'Any technology of the same field from an earlier age, for free.',
  'Eisenbahn bauen':
    'Build railway',
  'Eisenbahn gebaut':
    'Railway built',
  'Eisenbahn noch nicht erforscht':
    'railway not researched yet',
  'Ereignis: %s':
    'Event: %s',
  'Erst die Hauptstadt setzen.':
    'Set the capital first.',
  'Ertrag nächster Zug':
    'Yield next turn',
  'Feld %s/%s · Ertrag':
    'Tile %s/%s · yield',
  'Feld beanspruchen':
    'Claim tile',
  'Für diese Spielerzahl gibt es keine Plättchenkarte.':
    'There is no tile map for this number of players.',
  'Melden Mensch und Bot in derselben Runde einen Sieg an, gewinnt der Mensch – auch mit weniger Punkten.':
    'If a human and a bot both claim a victory in the same round, the human wins – even with fewer points.',
  'Grundkosten + Distanz zur Hauptstadt (über passierbare Felder)':
    'base cost + distance to the capital (via passable tiles)',
  'Hauptstadt':
    'Capital',
  'Hauptstadt auf ein markiertes Feld tippen':
    'tap a highlighted tile to place the capital',
  'Hauptstadt gesetzt – „Fertig", wenn es passt':
    'capital set – “Done” when it fits',
  'Hier lässt sich nichts weiter bauen.':
    'Nothing more can be built here.',
  'Karte geladen':
    'Map loaded',
  'Das ist keine Karte.':
    'That is not a map.',
  'Eine Karte hat %s bis %s Zeilen.':
    'A map has %s to %s rows.',
  'Eine Karte hat %s bis %s Spalten.':
    'A map has %s to %s columns.',
  'Alle Zeilen müssen gleich lang sein.':
    'All rows must have the same length.',
  'Unbekanntes Gelände „%s".':
    'Unknown terrain "%s".',
  'Eine Karte braucht mindestens %s Startpunkte.':
    'A map needs at least %s starting points.',
  'Eine Karte hat höchstens %s Startpunkte.':
    'A map has at most %s starting points.',
  'Startpunkt %s liegt nicht auf der Karte.':
    'Starting point %s is not on the map.',
  'Startpunkt %s liegt nicht auf Land.':
    'Starting point %s is not on land.',
  'Die Startpunkte %s und %s liegen zu nah beieinander (mindestens 3 Felder).':
    'Starting points %s and %s are too close together (at least 3 tiles).',
  'Diese Karte gibt es nicht mehr.':
    'This map no longer exists.',
  'Höchstens %s eigene Karten – lösche erst eine.':
    'At most %s custom maps – delete one first.',
  'Karte geladen – noch nicht spielbar: %s':
    'Map loaded – not playable yet: %s',
  'Bearbeiten':
    'Edit',
  'Löschen':
    'Delete',
  'Reiche':
    'Empires',
  'Zufällige Nationen':
    'Random nations',
  '%s – bis 4 Reiche':
    '%s – up to 4 empires',
  'Plättchenkarte – 2 bis 8 Reiche':
    'Tile map – 2 to 8 empires',
  'Marathon – Zufallskarte, 4 Reiche':
    'Marathon – random map, 4 empires',
  '%s (eigene Karte, bis %s Reiche, Marathon)':
    '%s (custom map, up to %s empires, marathon)',
  '%s (eigene Karte, bis %s Reiche)':
    '%s (custom map, up to %s empires)',
  '2 (1 gegen 1)':
    '2 (1 vs 1)',
  'Diese Karte hat nur %s Startpunkte.':
    'This map only has %s starting points.',
  'Karteneditor':
    'Map editor',
  'Einstellungen der Karte':
    'Map settings',
  'Name':
    'Name',
  'Max. Reiche (Startpunkte)':
    'Max. empires (starting points)',
  'Marathonregeln':
    'Marathon rules',
  'Größe (Zeilen × Spalten)':
    'Size (rows × columns)',
  'Übernehmen':
    'Apply',
  'Speichern':
    'Save',
  'Neu':
    'New',
  'Startpunkt %s fehlt noch.':
    'Starting point %s is still missing.',
  'Start %s':
    'Start %s',
  'Start %s%s (%s): Macht %s, Einkommen %s Wissenschaft, %s Nahrung, %s Münzen.':
    'Start %s%s (%s): power %s, income %s science, %s food, %s coins.',
  'Start %s%s: Macht %s, Einkommen %s Wissenschaft, %s Nahrung, %s Münzen.':
    'Start %s%s: power %s, income %s science, %s food, %s coins.',
  'Spielbar: %s × %s Felder, bis %s Reiche%s.':
    'Playable: %s × %s tiles, up to %s empires%s.',
  ', Marathonregeln':
    ', marathon rules',
  'Veröffentlicht: %s':
    'Published: %s',
  'Startpunkte nur auf Land.':
    'Starting points only on land.',
  'Veröffentlichen geht nur mit dem Mehrspielerserver.':
    'Publishing needs the multiplayer server.',
  'Zum Veröffentlichen melde dich im Mehrspielermodus an.':
    'To publish, log in via multiplayer.',
  'Karte veröffentlicht':
    'Map published',
  'Mit diesem Code kann jeder „%s" laden und spielen – im Aufbau, in Lobbys und in Rundenspielen:':
    'With this code anybody can load and play "%s" – in the setup, in lobbies and in turn-based games:',
  'Speicherst du die Karte später neu, bekommen alle mit dem Code die neue Fassung.':
    'If you save the map again later, everybody with the code gets the new version.',
  'Code kopieren':
    'Copy code',
  'Kopiert':
    'Copied',
  'Zurückgezogen':
    'Unpublished',
  'bis %s Reiche':
    'up to %s empires',
  'nicht am Zug':
    'not your turn',
  'Meine Karten':
    'My maps',
  'Noch keine eigene Karte gespeichert.':
    'No custom map saved yet.',
  'Eigene Karten stehen im Aufbau zur Wahl und lassen sich im Mehrspielermodus als Karte einer Lobby verwenden.':
    'Custom maps can be chosen in the setup and used as the map of a multiplayer lobby.',
  'Auf ein anderes Gerät kommen sie als Datei.':
    'To move them to another device, use a file.',
  'Deine Karten liegen in deinem Konto – auf jedem Gerät, auf dem du angemeldet bist. Veröffentlichst du eine, bekommt sie einen Code: damit kann jeder sie laden und spielen.':
    'Your maps are kept in your account – on every device where you are logged in. If you publish one, it gets a code: with it anybody can load and play it.',
  'Melde dich im Mehrspielermodus an, dann liegen deine Karten in deinem Konto und lassen sich mit einem Code veröffentlichen.':
    'Log in via multiplayer and your maps are kept in your account and can be published with a code.',
  'Kartencode (6 Zeichen):':
    'Map code (6 characters):',
  'Karte „%s" von %s geladen':
    'Map "%s" by %s loaded',
  'Karte „%s" geladen':
    'Map "%s" loaded',
  'Mit diesem Code kann jeder die Karte laden':
    'Anybody can load the map with this code',
  'Code':
    'Code',
  'Zurückziehen':
    'Unpublish',
  'Veröffentlichen':
    'Publish',
  'Karte mit Code laden':
    'Load map by code',
  'Veröffentlicht – Code %s':
    'Published – code %s',
  '„%s" zurückziehen? Der Code funktioniert dann nicht mehr.':
    'Unpublish "%s"? The code will stop working.',
  'Neue Karte': 'New map',
  'Karten entdecken': 'Discover maps',
  'Fang mit einer Vorlage an oder mit einer leeren Karte.': 'Start from a template or from an empty map.',
  'Leere Karte': 'Empty map',
  'Leere Karte anlegen': 'Create empty map',
  'Die Änderungen an der offenen Karte sind nicht gespeichert. Verwerfen?':
    'The changes to the open map are not saved. Discard them?',
  'Rückgängig (Strg+Z)': 'Undo (Ctrl+Z)',
  'Wiederholen (Strg+Y)': 'Redo (Ctrl+Y)',
  'Karte und Datei': 'Map and file',
  'Malen': 'Paint',
  'Füllen': 'Fill',
  'Verschieben': 'Move',
  'Pinsel': 'Brush',
  '%s Felder': '%s tiles',
  'Gelände': 'Terrain',
  'Startpunkte': 'Starting points',
  'Werkzeug': 'Tool',
  'Datei': 'File',
  'Datei importieren':
    'Import file',
  'Karte „%s" löschen?':
    'Delete map "%s"?',
  'Gib der Karte einen Namen.':
    'Give the map a name.',
  'Noch nicht spielbar: %s':
    'Not playable yet: %s',
  'Es gibt schon eine Karte „%s". Überschreiben?':
    'A map "%s" already exists. Overwrite?',
  'Karte „%s" gespeichert':
    'Map "%s" saved',
  'Name der Karte':
    'Map name',
  'Kein Ereignis in dieser Runde':
    'No event this round',
  'Keine Aktionen in dieser Runde.':
    'No actions this round.',
  'Keine Wunder verfügbar.':
    'No wonders available.',
  'Kosten %s Münzen · diese Stadt hat %s/2 Wunder · verfügbar: %s Münzen':
    'Cost %s coins · this city has %s/2 wonders · available: %s coins',
  'Kostenlos wachsen':
    'Grow for free',
  'Lage %s von %s':
    'Orientation %s of %s',
  'Macht kaufen':
    'Buy power',
  'Menü':
    'Menu',
  'Nahrung diese Runde':
    'Food this round',
  'Nahrungsdefizit %s – Nahrung bleibt bei 0.':
    'Food deficit %s – food stays at 0.',
  '1 %s deckt %s':
    '1 %s covers %s',
  'Münze':
    'coin',
  'Nichts einzusetzen.':
    'Nothing to use.',
  'Noch %s kostenlose Technologie(n).':
    '%s free technology/technologies left.',
  'Zug beenden?': 'End turn?',
  '%s verfallen am Zugende – genug für: %s.': '%s expire at the end of the turn – enough for: %s.',
  'Noch offen: %s.': 'Still open: %s.',
  'Freie Forschung': 'Free research',
  'Zurück': 'Back',
  'Nur auf Land – und nicht so nah an einem fremden Startplättchen.':
    'On land only – and not that close to another starting tile.',
  'Nur auf dem eigenen Plättchen.':
    'Only on your own tile.',
  'Punkte':
    'Points',
  'Reich':
    'Empire',
  'Runde %s':
    'Round %s',
  'Rückschau: eine Technologie aus %s, früheres Zeitalter, kostenlos':
    'Hindsight: one technology from %s, earlier age, free',
  'Spiel beenden':
    'Quit game',
  'Spielstand exportieren':
    'Export save',
  'Spielstand geladen':
    'Save loaded',
  'Stadt gründen':
    'Found city',
  'Straße bauen':
    'Build road',
  'Straße gebaut':
    'Road built',
  'Stufe %s':
    'Level %s',
  'Summe':
    'Total',
  'Technologien kopieren':
    'Copy technologies',
  'Technologien · %s Wissenschaft verfügbar':
    'Technologies · %s science available',
  'Techs':
    'Techs',
  'Ungedeckt: %s 🌾 – die Nahrung bleibt bei 0, die Bevölkerung nimmt keinen Schaden.':
    'Uncovered: %s 🌾 – food stays at 0, the population takes no harm.',
  'Verdeckt legen':
    'Place face down',
  'Verfügbar, Stufe %s':
    'Available, level %s',
  'Weiter':
    'Continue',
  'Wunder':
    'Wonders',
  'Zielfeld antippen':
    'Tap the target tile',
  'Zurück zum Menü':
    'Back to the menu',
  'Tipp':
    'Tip',
  'Nochmal spielen':
    'Play again',
  'an':
    'on',
  'auf %s':
    'to %s',
  'auf %s · %s':
    'to %s · %s',
  'aus':
    'off',
  'deckt alles, was die Bevölkerung isst':
    'covers everything the population eats',
  'diese Runde schon eingesetzt':
    'already used this round',
  'diese Runde schon geopfert':
    'already sacrificed this round',
  'diese Stadt hat schon zwei Wunder':
    'this city already has two wonders',
  'durch Atomwaffenproteste dauerhaft gesperrt':
    'permanently blocked by anti-nuclear protests',
  'freistehend':
    'free-standing',
  'gratis':
    'free',
  'hat sie erforscht':
    'has researched it',
  'hier liegt schon eine Eisenbahn':
    'there is already a railway here',
  'keines':
    'none',
  'könnte sie erforschen':
    'could research it',
  'muss die Stadt noch verlassen':
    'still has to leave the city',
  'nichts baubar (Münzen oder Stufenregel)':
    'nothing buildable (coins or level rule)',
  'noch keins':
    'none yet',
  'nur herrenlose Felder':
    'unowned tiles only',
  'obsolet – seit der Moderne nicht mehr nutzbar':
    'obsolete – unusable since the Modern Age',
  'und':
    'and',
  'zerstört alle Armeen hier und ringsum, auch eigene':
    'destroys every army here and around, including your own',

  /* --- Kurzregeln */
  'Aktionen in beliebiger Reihenfolge, beliebig oft.':
    'Actions in any order, as often as you like.',
  'Alle Technologien':
    'All technologies',
  'Alt. %s':
    'Alt. %s',
  'Die Nahrungsproduktion darf nicht negativ werden: Wachstum wird blockiert, sobald das Einkommen dadurch unter 0 fiele – gerechnet auf dem dauerhaften Wert, ein Ereignis dieser Runde zählt dafür nicht. Gentechnik und Massenmedien heben die Grenze auf: zu Zugbeginn ernährt jede Münze drei Bevölkerung, jede Wissenschaft eine – höchstens bis zur Höhe dessen, was die Bevölkerung isst, also kein allgemeiner Umtausch. Gentechnik bringt zusätzlich Nahrung ins Einkommen: je vier Wissenschaft eine.':
    'Food production must not go negative: growth is blocked as soon as income would fall below 0 – measured on the permanent value, an event of this round does not count. Genetic engineering and mass media lift that limit: at the start of your turn each coin feeds three population and each science one – at most up to what the population eats, so no general exchange. Genetic engineering also adds food to your income: one food per four science.',
  'Einkommen aus allen Feldern rund um deine Städte plus Bevölkerung.':
    'Income from all tiles around your cities plus population.',
  'Ereignisse (Erweiterung)':
    'Events (expansion)',
  'Feld':
    'Tile',
  'Ertragstechnologien nennen, was ein Feld bzw. jede Bevölkerung damit insgesamt bringt. Für dasselbe Gelände und denselben Ertrag zählt nur die beste: Mit Mathematik bringt Wald 1 Wissenschaft, mit Elektrizität 2, mit Künstlicher Intelligenz 3 – auch mit allen dreien.':
    'Yield technologies state what a tile, or each population, then yields in total. For the same terrain and the same yield only the best one counts: with Mathematics a forest yields 1 science, with Electricity 2, with Artificial intelligence 3 – even with all three.',
  'Geländeerträge je Feld':
    'Terrain yields per tile',
  'Grund':
    'Base',
  'Handelsrouten: jede eigene Stadt außer der Hauptstadt, die über einen durchgehenden Weg mit ihr verbunden ist, bringt +%s auf alle drei Erträge – über eine reine Eisenbahn +%s. Gemischte Strecken zählen als Straße. Der Weg darf durch herrenloses und fremdes Gebiet führen; nur eine fremde Stadt unterbricht ihn.':
    'Trade routes: every city of yours except the capital that is connected to it by an unbroken road yields +%s on all three yields – via a pure railway +%s. Mixed routes count as road. The route may run through unclaimed and foreign territory; only a foreign city breaks it.',
  'Bewegung, Straßen und Eisenbahn':
    'Movement, roads and railways',
  'Jede Armee hat je Zug 3 Bewegungspunkte (mit Panzerschiff 6, mit Luftwaffe 9); ein Schritt aufs Nachbarfeld kostet 1. Armeen ziehen nicht auf Städte und nicht auf andere Armeen. Eine Armee, die in einer Stadt entsteht, muss sie im selben Zug verlassen.':
    'Each army has 3 movement points per turn (6 with Ironclad, 9 with Air force); a step to a neighbouring tile costs 1. Armies never move onto cities or onto other armies. An army that appears in a city must leave it in the same turn.',
  'Straßen (ab Rad) und Eisenbahnen (ab Eisenbahn, auch ohne Rad) baust du, indem du ein Feld antippst – auf Land, in deinem Gebiet oder auf herrenlosen Feldern, nicht auf Städten. Straße 1 Münze, Eisenbahn 2 Münzen, auf einer Straße 1.':
    'You build roads (from The wheel) and railways (from Railway, no wheel needed) by tapping a tile – on land, in your territory or on unclaimed tiles, not on cities. Road 1 coin, railway 2 coins, 1 on a road.',
  'Ein Schritt kostet ½, wenn beide Felder mindestens eine Straße haben, und 1/10, wenn beide eine Eisenbahn haben. Ein Stadtfeld zählt als Straße bzw. Eisenbahn, sobald ein Nachbarfeld eine hat. Straßen und Eisenbahnen gehören niemandem – auch gegnerische Armeen fahren darauf.':
    'A step costs ½ when both tiles have at least a road, and 1/10 when both have a railway. A city tile counts as road or railway as soon as a neighbouring tile has one. Roads and railways belong to no one – enemy armies use them too.',
  'Kontrollzone (Schießpulver)':
    'Zone of control (Gunpowder)',
  'Mit Schießpulver hat jede deiner Armeen eine Kontrollzone: die sechs Felder ringsum, mit Raketentechnik auch den zweiten Ring. Mit Burgenbau gilt das auch für deine Städte.':
    'With Gunpowder each of your armies has a zone of control: the six tiles around it, with Rocketry the second ring too. With Castles the same holds for your cities.',
  'Eine fremde Armee, die ein Feld in einer Kontrollzone betritt, hält dort an: Ihre übrige Bewegung verfällt für diesen Zug, auch auf Straße und Eisenbahn. Durch eine Kontrollzone kommt sie also nicht hindurch – eine Straße oder Eisenbahn, die hindurchführt, ist für sie dort unterbrochen.':
    'A foreign army that enters a tile in a zone of control stops there: its remaining movement is lost for this turn, on roads and railways too. So it cannot pass through a zone of control – a road or railway running through one is cut there for that army.',
  'Eine Armee, die ihren Zug in einer Kontrollzone beginnt, darf heraus; betritt sie dabei wieder ein Feld einer Kontrollzone, hält sie dort an. Die Luftwaffe ignoriert Kontrollzonen. Handelsrouten unterbrechen sie nicht.':
    'An army that starts its turn in a zone of control may move out; if it enters a zone-of-control tile again on the way, it stops there. The Air force ignores zones of control. They do not cut trade routes.',
  'Kampf: Angriff = Macht je Armee, Verteidigung = Bevölkerung + benachbarte Armeen, in der Hauptstadt doppelt. Zwei Züge in Folge stärker → Stadt erobert.':
    'Combat: attack = power per army, defence = population + adjacent armies, double in the capital. Stronger two turns in a row → city captured.',
  'Kosten 10/20/30/40 … für das 1./2./3./4. Wunder. Stufe 2 muss seltener sein als Stufe 1, Stufe 3 seltener als Stufe 2. Je Stadt zwei Wunder. Ein Wunder der Stufe 3 gewinnt zu Beginn des nächsten Zuges.':
    'Cost 10/20/30/40 … for your 1st/2nd/3rd/4th wonder. Level 2 must stay rarer than level 1, level 3 rarer than level 2. Two wonders per city. A level 3 wonder wins at the start of your next turn.',
  'Kosten links, Wirkung rechts. Verfügbar wird eine Technologie erst, wenn sie ausgewürfelt ist.':
    'Cost on the left, effect on the right. A technology only becomes available once it has been rolled.',
  'Kurzregeln':
    'Rules in brief',
  'Macht halbiert sich (aufgerundet).':
    'Power halves (rounded up).',
  'Ressourcen gelten nur für den laufenden Zug – nur Macht bleibt liegen. 2 Münzen zählen als 1 Nahrung oder 1 Wissenschaft.':
    'Resources only count for the current turn – only power carries over. 2 coins count as 1 food or 1 science.',
  'Sieg':
    'Victory',
  'Sieg: Singularität · mehr als %s der Weltbevölkerung (UN %s, Theologie %s; geprüft am Ende jeder Runde, wenn alle gleich oft gezogen haben – dann endet das Spiel sofort) · gegnerische Hauptstadt · Weltwunder der Stufe 3. Außer beim Militärsieg endet das Spiel erst am Rundenende; mehrere Ansprüche entscheiden Punkte (Bevölkerung + Wunder + Technologien).':
    'Victory: Singularity · more than %s of the world population (UN %s, Theology %s; checked at the end of every round, when everyone has had the same number of turns – the game then ends at once) · an enemy capital · a level 3 wonder. Except for a military victory the game only ends at the end of the round; if several claim it, points decide (population + wonders + technologies).',
  'Stadt (je Bevölkerung)':
    'City (per population)',
  'Weltwunder (Erweiterung)':
    'Wonders (expansion)',
  'Zivilisationen — je drei wählbare Fähigkeiten (Bots haben keine)':
    'Civilisations — three selectable abilities each (bots have none)',
  'Zu Rundenbeginn wird gewürfelt: Zeile, dann Spalte. Hart trifft jede Runde, leicht etwa jede zweite. Bots sind nie betroffen.':
    'At the start of a round you roll: row, then column. Hard hits every round, light roughly every other one. Bots are never affected.',
  'Zugablauf':
    'Turn sequence',

  'Aktionen':
    'Actions',

  'Ertrag beim Siedeln':
    'Yield when settling',

  'Eisenbahn': 'Railway',
  'Straße': 'Road',
  '(%s offen)': '(%s open)',

  'Die Reiche in Zugfolge': 'The empires in turn order',
  'Mit Ereignissen – das erste fällt zu Beginn der ersten Runde.': 'With events – the first one comes at the start of round one.',
  'Weltwunder im Stapel, Stufe %s': 'World wonders in the stack, level %s',
  'Bots haben keine Fähigkeit': 'Bots have no ability',
  'ausgeschieden': 'eliminated',

  'Ertragsübersicht': 'Yield overview',
  /* --- Kartenansichten (v75): Gründungsmodus, Machtringe (der Umschalter „Erträge" ist seit v87 weg) */
  'Hier gründen': 'Found here',
  'Feld für die neue Stadt antippen': 'Tap a tile for the new city',
  'Hier ließe sich eine Stadt gründen – über „Stadt gründen" in der Leiste.':
    'A city could be founded here – via “Found city” in the bar.',
  'Ringe auf der Karte, ein Teilstück je Punkt: in der Farbe des Besitzers seine Verteidigung bzw. sein Machtwert, in fremder Farbe der Angriff bzw. die Flankierer. Überwiegt ein fremder Anteil, läuft die Belagerung bzw. fällt die Armee – bei Gleichstand hält der Verteidiger. Über %s Punkte nur noch als Anteil.':
    'Rings on the map, one segment per point: the owner’s colour is its defence or power value, other colours are attackers or flankers. If another share is larger, the siege runs or the army falls – on a tie the defender holds. Above %s points only the share is shown.',
  'Rot umrandet: ein anderes Feld bringt von etwas mehr und von nichts weniger.':
    'Red outline: another spot yields more of something and less of nothing.',

  /* --- KI (js/ki.js): Sitzart im Aufbau, Stufe, Protokoll */
  'KI': 'AI',
  ' (KI)': ' (AI)',
  ' · KI': ' · AI',
  'Die KI spielt nach denselben Regeln wie ein Mensch: sie bezahlt alles, hat ihre Zivilisationsfähigkeit, und Ereignisse treffen sie.':
    'The AI plays by the same rules as a human: it pays for everything, has its civilization ability, and events affect it.',
  'KI: %s': 'AI: %s',
  'forscht %s': 'researches %s',
  'Freie Forschung: %s': 'Free research: %s',
  'Rückschau: %s': 'Hindsight: %s',
  'gratis: %s': 'free: %s',
  'kopiert %s': 'copies %s',
  'Stadt wächst': 'city grows',
  'Stadt wächst kostenlos': 'city grows for free',
  'gründet eine Stadt auf %s/%s': 'founds a city at %s/%s',
  'opfert Bevölkerung': 'sacrifices population',
  'beansprucht Feld %s/%s': 'claims tile %s/%s',
  'baut %s': 'builds %s',
  'kauft %s Macht': 'buys %s power',
  'greift die Stadt auf %s/%s an': 'attacks the city at %s/%s',
  'verteidigt die Stadt auf %s/%s': 'defends the city at %s/%s',
  'flankiert eine Armee auf %s/%s': 'flanks an army at %s/%s',
  'baut Straße zur Stadt auf %s/%s': 'builds a road to the city at %s/%s',
  'baut Eisenbahn zur Stadt auf %s/%s': 'builds a railway to the city at %s/%s',

  /* --- Fähigkeiten (v87): Blatt in der Leiste, Sammelaktionen, Kopieren */
  'Fähigkeiten': 'Abilities',
  'Diese Runde schon genutzt.': 'Already used this round.',
  // Freie Forschung (v101): zweimal je Partie
  'Gerade ist keine passende Technologie verfügbar.': 'No suitable technology is available right now.',
  'Gerade nichts offen. Jede Technologie ab dem Mittelalter, die du erforschst, bringt hier eine kostenlose aus einem früheren Zeitalter desselben Feldes – nur im selben Zug.':
    'Nothing open right now. Every technology from the Middle Ages on that you research brings a free one here from an earlier age of the same field – in the same turn only.',
  'Kostenlose Technologie': 'Free technology',
  'Wachstum': 'Growth',
  'Alle Städte kostenlos wachsen': 'Grow all cities for free',
  'Alle Städte wachsen': 'Grow all cities',
  'Alle Städte sind gewachsen.': 'All cities have grown.',
  'Gewachsen: %s von %s Städten.': 'Grown: %s of %s cities.',
  '1 Stadt': '1 city',
  '%s Städte': '%s cities',
  '%s von %s Städten': '%s of %s cities',
  'übrige: %s': 'others: %s',
  'Keine Stadt.': 'No city.',
  'In allen Städten opfern': 'Sacrifice in all cities',
  'je 1 Bevölkerung': '1 population each',
  'Geopfert: %s Bevölkerung, +%s Münzen.': 'Sacrificed: %s population, +%s coins.',
  'Nichts zu kopieren – kein anderes Reich hat eine Technologie, die dir fehlt.':
    'Nothing to copy – no other empire has a technology you lack.',

  /* --- Karteneditor */
  'Größe': 'Size',
  'Exportieren': 'Export',
  'Importieren': 'Import',

  /* --- Züge von KI und Bots nachspielen (v94) */
  '%s gründet %s Städte': '%s founds %s cities',
  '%s gründet eine Stadt': '%s founds a city',
  '%s baut %s Armeen': '%s builds %s armies',
  '%s baut eine Armee': '%s builds an army',
  '%s zieht %s Armeen': '%s moves %s armies',
  '%s zieht eine Armee': '%s moves an army',
  '%s erhält eine kostenlose Armee': '%s receives a free army',
  '%s lässt %s Städte wachsen': '%s grows %s cities',
  '%s lässt eine Stadt wachsen': '%s grows a city',
  '%s opfert Bevölkerung': '%s sacrifices population',
  '%s baut Eisenbahn': '%s builds railways',
  '%s baut Straßen': '%s builds roads',
  '%s baut eine Straße': '%s builds a road',
  '%s beansprucht Land': '%s claims land',
  '%s baut %s': '%s builds %s',
  '%s erforscht %s': '%s researches %s',
  '%s kopiert %s': '%s copies %s',
  '%s kauft Macht – jetzt %s': '%s buys power – now %s',
  '%s zündet einen Atomschlag': '%s launches a nuclear strike',
  'Tippen auf die Karte überspringt': 'Tap the map to skip',
  /* Einstellung (v95): Auswahl statt Häkchen */
  'Animationen': 'Animations',
  'Stadtnamen': 'City names',
  // Analysebrett (v115)
  'Analysebrett': 'Analysis board',
  'Zum Anfang': 'To the start',
  'Schritt zurück': 'Step back',
  'Schritt vor': 'Step forward',
  'Zum Ende': 'To the end',
  'Variante löschen': 'Delete variation',
  'Analyse beenden': 'Close analysis',
  'An': 'On',
  'Aus': 'Off',
  'Langsam': 'Slow',
  'Schnell': 'Fast',
  'Keine': 'None',

  /* --- Erstes Spiel (v92; seit v118 die vier Stufen, s. v117 unten) */
  'Erstes Spiel': 'First game',

  /* --- v102: Menü, Aufbau, Kopfzeile, Blätter, Spielarten in den Regeln */
  'Regeln': 'Rules',
  'Bots': 'Bots',
  'Beginnt': 'Starts',
  'Ereignisse': 'Events',
  'Weltwunder': 'World wonders',
  'Noch %s von %s': '%s of %s left',
  'Nochmal spielen · %s': 'Play again · %s',
  '%s gewinnt': '%s wins',
  '%s gewinnen gemeinsam': '%s win together',
  'Machtringe auf der Karte': 'Power rings on the map',
  'Spielarten': 'Game modes',
  'Plättchenkarte': 'Tile map',
  'Wirtschaftssieg über %s der Weltbevölkerung (Theologie %s, Vereinte Nationen %s).':
    'Economic victory above %s of the world population (Theology %s, United Nations %s).',
  'Immer die Plättchenkarte.': 'Always the tile map.',
  'Immer die Plättchenkarte aus acht Dreiecken.': 'Always the tile map of eight triangles.',
  'Vier Reiche auf einer Zufallskarte, viermal so groß wie die Originalkarte. Technologien kosten je Zeitalter das %s-Fache, die Singularität %s; Griechenlands Rabatt und die Wissenschaftliche Methode zählen %s-fach. Der Militärsieg verlangt %s eroberte Hauptstädte. Vor dem ersten Zug draften alle ihre Fähigkeiten: je zwei, in Schlangenreihenfolge.':
    'Four empires on a random map, four times the size of the original map. Technologies cost %s times as much per age, the Singularity %s; Greece\'s discount and the Scientific Method count %s times. A military victory needs %s conquered capitals. Before the first turn everyone drafts their abilities: two each, in snake order.',
  'Jeder Platz wählt frei, auch zweimal dieselbe Zivilisation; Doppelte bekommen Ziffern und eine eigene Farbe. Gezogen wird in der Reihenfolge der Plätze.':
    'Every seat chooses freely, even the same civilisation twice; duplicates get numerals and a colour of their own. Turns follow the order of the seats.',
  // v111: experimentelle Zivilisationen
  'Experimentelle Zivilisationen': 'Experimental civilisations',
  'Experimentell': 'Experimental',
  'Experimentelle Zivilisationen — im Aufbau zuschaltbar, nicht im Marathon':
    'Experimental civilisations — can be switched on in the setup, not in the Marathon',
  '(nur mit Weltwundern)': '(only with world wonders)',
  'Venedig gründet keine Städte.': 'Venice founds no cities.',
  '%s: +%s Münze.': '%s: +%s coin.',
  '%s: +%s Münzen im ersten Zug.': '%s: +%s coins in the first turn.',
  'Das kann nur China.': 'Only China can do that.',
  'Schon eingesammelt – einmal je Partie.': 'Already collected – once per game.',
  '%s sammelt sofort Einkommen ein: %s Wissenschaft, %s Nahrung, %s Münzen.':
    '%s collects income right away: %s science, %s food, %s coins.',
  'sammelt Einkommen sofort ein': 'collects income right away',
  'Einkommen sofort einsammeln': 'Collect income now',
  'einmal je Partie, zusätzlich zum Einkommen zu Zugbeginn': 'once per game, in addition to the income at the start of your turn',
  'In Runde %s eingesammelt.': 'Collected in round %s.',

  /* --- v117: Erstes Spiel, die vier Stufen (js/lehrgang.js, js/ui/lehrgang.js); v118: Spielende */
  'Weiter: %s. %s': 'Next: %s. %s',
  'Forschung und Expansion': 'Research and expansion',
  'Wachstum und Wirtschaftssieg': 'Growth and economic victory',
  'OK': 'OK',
  'In dieser Partie wachsen Städte nicht.': 'Cities don\'t grow in this game.',
  'In dieser Partie gibt es keine Armeen.': 'There are no armies in this game.',
  'In dieser Partie gibt es keine Macht.': 'There is no power in this game.',
  'Bevölkerung %s': 'Population %s',
  'Handelsroute +%s': 'Trade route +%s',
  'die Hälfte': 'half',
  'ein Drittel': 'a third',
  'ein Viertel': 'a quarter',
  'ein Sechstel': 'a sixth',
  'für das Doppelte ihrer Kosten in Münzen': 'for twice its cost in coins',
  'für ihre Kosten in Münzen': 'for its cost in coins',
  'kostenlos': 'for free',
  // die Popups der Stufen
  'von Griechenland': 'of Greece',
  'von England': 'of England',
  'von Russland': 'of Russia',
  'des Wikingerreichs': 'of the Vikings',
  'Du bist das Oberhaupt %s und führst dein Volk von der Steinzeit bis zur Singularität.':
    'You are the leader %s and will lead your people from the Stone Age to the Singularity.',
  'Gründe als Erstes eine zweite Stadt.': 'Start by founding a second city.',
  'Die Chips zeigen, was ein Feld bringt: blau Wissenschaft, grün Nahrung, gold Münzen. Eine Stadt bekommt den Ertrag der sechs Felder um sie herum.':
    'The chips show what a tile yields: blue science, green food, gold coins. A city gets the yields of the six tiles around it.',
  'Die Zahl ist der Preis einer neuen Stadt dort, in Nahrung: %s für deine zweite Stadt (danach %s, %s, %s …) plus die Schritte von deiner Hauptstadt. Rot: reicht diesen Zug nicht.':
    'The number is the price of a new city there, in food: %s for your second city (then %s, %s, %s …) plus the steps from your capital. Red: not enough this turn.',
  'Technologien gehören zu einem Feld – hier %s und %s – und zu einem von vier Zeitaltern. Ob eine Technologie verfügbar ist, entscheidet ein Würfel, sobald ihr Zeitalter offen ist: 50 zu 50 – je Feld und Zeitalter aber mindestens eine. Blasse Kacheln sind (noch) nicht verfügbar.':
    'Technologies belong to a field – here %s and %s – and to one of four ages. Whether a technology is available is decided by a die once its age is open: 50/50 – but at least one per field and age. Faded tiles are not available (yet).',
  'Jedes Feld ist eine Leiter: Deine erste Technologie eines Zeitalters öffnet das nächste Zeitalter in diesem Feld.':
    'Each field is a ladder: your first technology of an age opens the next age in that field.',
  'Die Technologien hier steigern Erträge: „%s“ heißt, jeder Wald um deine Städte bringt jetzt 1 Wissenschaft. Für dasselbe Gelände und denselben Ertrag zählt nur die beste.':
    'The technologies here raise yields: “%s” means every forest around your cities now brings 1 science. For the same terrain and yield only the best one counts.',
  'Fehlt Nahrung oder Wissenschaft, springen Münzen ein: %s Münzen zahlen 1 Nahrung oder 1 Wissenschaft. Das Spiel tauscht von selbst – %s zeigt, was tatsächlich abgeht.':
    'If food or science runs short, coins step in: %s coins pay for 1 food or 1 science. The game converts by itself – %s shows what will actually be paid.',
  'Diesen Zug reicht es für nichts mehr. Beende deinen Zug – Übriges verfällt, und der nächste Zug bringt neues Einkommen.':
    'There is nothing left you can afford this turn. End your turn – leftovers expire, and the next turn brings new income.',
  'Gründe weiter Städte und forsche weiter. Die Singularität bringt dir den Sieg. Viel Glück!':
    'Keep founding cities and researching. The Singularity wins you the game. Good luck!',
  'Deine Städte können jetzt wachsen: einmal je Zug um 1 Bevölkerung. Jede Bevölkerung bringt 1 Wissenschaft und 1 Münze, isst aber 1 Nahrung.':
    'Your cities can now grow: by 1 population once per turn. Each population brings 1 science and 1 coin but eats 1 food.',
  'Neu ist der Wirtschaftssieg: Hast du am Ende einer Runde mehr als %s der Weltbevölkerung, gewinnst du.':
    'Also new: the economic victory – if you have more than %s of the world population at the end of a round, you win.',
  'Im Technologiebogen warten außerdem neue Technologien – entdecke sie und probiere sie aus.':
    'The technology board also holds new technologies – discover them and try them out.',
  'Wachsen kostet je Bevölkerung, die die Stadt schon hat, 1 Nahrung und 1 Münze – je größer die Stadt, desto teurer.':
    'Growing costs 1 food and 1 coin for each population the city already has – the bigger the city, the more expensive.',
  'Und dein Nahrungseinkommen darf nicht unter 0 fallen: Würde es das, wächst keine Stadt mehr.':
    'And your food income must not drop below 0: if it would, no city can grow.',
  'Armeen kämpfen am Ende des Zugs ihres Reichs.': 'Armies fight at the end of their empire\'s turn.',
  '<b>Gegen Städte:</b> Jede Armee neben einer gegnerischen Stadt greift mit der Macht ihres Reichs an. Ist der Angriff größer als die Verteidigung – die Bevölkerung plus die Macht jeder verteidigenden Armee daneben, in der Hauptstadt doppelt –, ist die Stadt belagert. Gewinnst du zweimal in Folge, gehört sie dir.':
    '<b>Against cities:</b> every army next to an enemy city attacks with its empire\'s power. If the attack is greater than the defense – the population plus the power of each defending army next to it, doubled in a capital – the city is under siege. Win twice in a row and it is yours.',
  '<b>Gegen Armeen:</b> Stehen zwei deiner Armeen auf gegenüberliegenden Seiten einer gegnerischen Armee und ist deine Macht größer als die ihres Reichs, wird sie zerstört – sie ist flankiert.':
    '<b>Against armies:</b> if two of your armies stand on opposite sides of an enemy army and your power is greater than its empire\'s, it is destroyed – it has been flanked.',
  'Eroberst du die gegnerische Hauptstadt, gewinnst du sofort: der Militärsieg.':
    'Conquer the enemy capital and you win at once: the military victory.',
  'Der Technologiebogen hat jetzt ein drittes Feld: %s. Viel Glück!': 'The technology board now has a third field: %s. Good luck!',
  'Diese Armee ist deine militärische Präsenz auf der Karte. Eigene Stärke hat sie nicht: Sie kämpft mit deiner Macht ⚔︎ – im Moment %s.':
    'This army is your military presence on the map. It has no strength of its own: it fights with your power ⚔︎ – right now %s.',
  'Macht kaufst du mit Münzen unter „Macht“, %s Münzen je Punkt. Zu Beginn jedes deiner Züge verlierst du %s davon.':
    'You buy power with coins under “Power”, %s coins each. At the start of each of your turns you lose %s of it.',
  'Macht wirkt nur über Armeen – ohne Armee bringt sie nichts. Baue zuerst eine Armee in einer deiner Städte.':
    'Power only works through armies – without an army it does nothing. First build an army in one of your cities.',
  '%s greift %s an: Angriff %s gegen Verteidigung %s. Ist %s im nächsten Zug wieder stärker, fällt die Stadt.':
    '%s is attacking %s: attack %s against defense %s. If %s is stronger again next turn, the city falls.',
  '%s hat %s angegriffen: Angriff %s gegen Verteidigung %s – deine Verteidigung hat gehalten. Zwei Siege in Folge nähmen die Stadt aber ein.':
    '%s attacked %s: attack %s against defense %s – your defense held. But two wins in a row would take the city.',
  'So wehrst du dich: Zieh Armeen neben die Stadt und kaufe Macht – jede Armee daneben zählt deine Macht zur Verteidigung. Oder flankiere den Angreifer und zerstöre ihn.':
    'How to fight back: move armies next to the city and buy power – each army next to it adds your power to the defense. Or flank the attacker and destroy it.',
  '%s hat deine Armee flankiert – von zwei Seiten zugleich.': '%s flanked your army – from two sides at once.',
  'Die Macht von %s (%s) war größer als deine (%s), deshalb ist deine Armee zerstört.':
    'The power of %s (%s) was greater than yours (%s), so your army was destroyed.',
  'Deine Macht (%s) war mindestens so groß wie die von %s (%s), deshalb hat deine Armee gehalten.':
    'Your power (%s) was at least as great as that of %s (%s), so your army held.',
  'Jede Zivilisation hat eine Fähigkeit. Du spielst England mit %s: Jede Stadt am Meer bringt +%s Wissenschaft, Nahrung und Münzen.':
    'Every civilization has an ability. You play England with %s: every city next to the sea brings +%s science, food and coins.',
  'Vor der Partie legst du dein Startplättchen: „%s“ wechselt seine Lage, ein Tipp auf ein markiertes Feld setzt deine Hauptstadt. Mit %s lohnt sich eine Hauptstadt am Meer.':
    'Before the game you place your starting tile: “%s” turns it, and tapping a highlighted tile sets your capital. With %s, a capital by the sea pays off.',
  'Die Fähigkeiten aller Reiche siehst du unter „%s“ – hier unten und im Spiel über den Namen deines Reichs oben links.':
    'You can see every empire\'s ability under “%s” – down here, and in the game via your empire\'s name at the top left.',
  'Der Technologiebogen hat jetzt sein viertes und letztes Feld: %s. Darin stecken viele Sonderwirkungen – billigere Armeen, eine niedrigere Schwelle für den Wirtschaftssieg, weniger Verlust beim Erobern, Spionage und mehr.':
    'The technology board now has its fourth and final field: %s. It holds many special effects – cheaper armies, a lower threshold for the economic victory, smaller losses when conquering, spying and more.',
  // die Erklärungen der neuen Technologien
  'Ab jetzt reicht beim Würfeln um die Verfügbarkeit eine 3 statt einer 4 – in jedem Zeitalter, das du von jetzt an öffnest, ist jede Technologie mit 2/3 statt 1/2 Chance verfügbar.':
    'From now on a 3 instead of a 4 is enough on the availability roll – in every age you open from now on, each technology is available with a 2/3 instead of a 1/2 chance.',
  'Wissenschaft kann jetzt Münzen bezahlen, 1 zu 1.': 'Science can now pay for coins, 1 for 1.',
  'Jede Technologie kostet jetzt weniger: %s in der Antike, %s im Mittelalter, %s in der Industrialisierung, %s in der Moderne und %s bei der Singularität.':
    'Every technology now costs less: %s in Antiquity, %s in the Middle Ages, %s in the Industrial Age, %s in the Modern Age and %s for the Singularity.',
  'Münzen bezahlen Wissenschaft jetzt %s zu 1 statt %s zu 1.': 'Coins now pay for science %s for 1 instead of %s for 1.',
  'Je %s Wissenschaft deines Einkommens bringen zusätzlich 1 Nahrung. Und zu Zugbeginn kann Wissenschaft deine Bevölkerung ernähren, 1 zu 1 – Wachstum endet dann nicht mehr bei 0 Nahrung.':
    'Every %s science of your income also brings 1 food. And at the start of your turn, science can feed your population 1 for 1 – growth then no longer stops at 0 food.',
  'Tippe auf ein Feld zwischen deinen Städten und baue dort für 1 Münze eine Straße. Verbindet eine durchgehende Straße eine Stadt mit deiner Hauptstadt, bringt diese Handelsroute jeden Zug +%s Wissenschaft, Nahrung und Münzen.':
    'Tap a tile between your cities and build a road there for 1 coin. Once an unbroken road connects a city with your capital, this trade route brings +%s science, food and coins every turn.',
  'Jede Stadt kann jetzt einmal mehr je Zug wachsen.': 'Each city can now grow one more time per turn.',
  'Münzen bezahlen Nahrung jetzt %s zu 1 statt %s zu 1.': 'Coins now pay for food %s for 1 instead of %s for 1.',
  'Jede Stadt kann jetzt einmal mehr je Zug wachsen – kostenlos.': 'Each city can now grow one more time per turn – for free.',
  'Eisenbahnen baust du wie Straßen, für 2 Münzen (auf einer Straße für 1). Verbindet eine durchgehende Eisenbahn eine Stadt mit deiner Hauptstadt, bringt diese Handelsroute jeden Zug +%s statt +%s Wissenschaft, Nahrung und Münzen.':
    'You build railways like roads, for 2 coins (1 on a road). Once an unbroken railway connects a city with your capital, this trade route brings +%s instead of +%s science, food and coins every turn.',
  'Wachsen kostet keine Münzen mehr, und jede Stadt kann einmal mehr je Zug wachsen.':
    'Growing no longer costs coins, and each city can grow one more time per turn.',
  'Zum Flankieren brauchst du keine gegenüberliegenden Seiten mehr: Zwei beliebige deiner Armeen neben einer gegnerischen Armee genügen.':
    'Flanking no longer needs opposite sides: any two of your armies next to an enemy army will do.',
  'Zu Beginn deines Zugs verlierst du jetzt nur noch %s deiner Macht statt %s.':
    'At the start of your turn you now lose only %s of your power instead of %s.',
  'Jede deiner Armeen greift Städte jetzt mit %s mehr an.': 'Each of your armies now attacks cities with %s more.',
  'Jede deiner Städte verteidigt jetzt mit %s mehr – deine Hauptstadt mit %s.': 'Each of your cities now defends with %s more – your capital with %s.',
  'In jeder deiner Städte steht jetzt eine unbewegliche Armee: Sie zählt deine Macht zur Verteidigung der Stadt und flankiert gegnerische Armeen neben ihr mit.':
    'Each of your cities now holds an immobile army: it adds your power to the city\'s defense and helps flank enemy armies next to it.',
  'Macht kostet jetzt %s statt %s Münzen.': 'Power now costs %s instead of %s coins.',
  'Deine Armeen haben jetzt eine Kontrollzone: Eine gegnerische Armee, die ein Feld daneben betritt, muss dort für diesen Zug anhalten.':
    'Your armies now have a zone of control: an enemy army that enters a tile next to one must stop there for this turn.',
  'Deine Armeen ziehen jetzt %s statt %s Felder weit – auch auf das und über das Meer.':
    'Your armies now move %s instead of %s tiles – also onto and across the sea.',
  'Deine Armeen greifen Städte jetzt mit doppelter Stärke an.': 'Your armies now attack cities with double strength.',
  'Deine Städte verteidigen jetzt mit %s mehr je Bevölkerung.': 'Your cities now defend with %s more per population.',
  'Deine Armeen ziehen jetzt %s Felder weit und überfliegen alle Hindernisse – auch gegnerische Armeen und Städte; nur anhalten dürfen sie dort nicht.':
    'Your armies now move %s tiles and fly over every obstacle – even enemy armies and cities; they just cannot stop there.',
  'Deine Armeen reichen jetzt zwei Ringe weit: Sie greifen an, verteidigen und flankieren aus bis zu 2 Feldern Entfernung.':
    'Your armies now reach two rings: they attack, defend and flank from up to 2 tiles away.',
  'Einmal je Runde kannst du auf ein beliebiges Feld tippen und einen Atomschlag auslösen: Alle Armeen darauf und ringsum werden zerstört – auch deine.':
    'Once per round you can tap any tile and launch a nuclear strike: all armies on it and around it are destroyed – yours too.',
  'Deine Armeen können jetzt übers Meer ziehen (anhalten dürfen sie dort nicht), und neue Städte lassen sich übers Meer erreichen.':
    'Your armies can now move across the sea (but not stop there), and new cities can be reached across the sea.',
  'Armeen kosten jetzt %s statt %s Münzen je Armee – deine nächste %s statt %s.':
    'Armies now cost %s instead of %s coins per army – your next one %s instead of %s.',
  'Jede Stadt mit mindestens 2 Bevölkerung kann einmal je Zug 1 Bevölkerung für %s Münzen opfern (Stadt antippen). Mit deiner ersten Technologie der Moderne ist damit Schluss.':
    'Once per turn, every city with at least 2 population can sacrifice 1 population for %s coins (tap the city). Your first Modern Age technology ends this.',
  'Eine eroberte Stadt verliert jetzt keine Bevölkerung mehr.': 'A conquered city now loses no population at all.',
  'Eine eroberte Stadt verliert jetzt nur %s statt %s Bevölkerung.': 'A conquered city now loses only %s instead of %s population.',
  'Einmal je Runde kannst du eine Technologie kopieren, die ein anderes Reich hat – %s (unter „Fähigkeiten“).':
    'Once per round you can copy a technology another empire has – %s (under “Abilities”).',
  'Deine Hauptstadt bringt jetzt das Doppelte – samt ihrem Umland und den Handelsrouten.':
    'Your capital now yields double – including the tiles around it and your trade routes.',
  'Neue Städte kosten jetzt nichts mehr für die Entfernung zur Hauptstadt.': 'New cities no longer cost anything for their distance from your capital.',
  'Für den Wirtschaftssieg reicht jetzt mehr als %s der Weltbevölkerung statt %s.':
    'The economic victory now needs only more than %s of the world population instead of %s.',
  '%s-mal je Runde kannst du ein herrenloses Feld kostenlos beanspruchen (antippen): Es bringt dir dann seinen Ertrag, und dort darfst du auch ohne Weg gründen.':
    '%s times per round you can claim an unowned tile for free (tap it): it then yields for you, and you may found a city there even without a path.',
  'Zu Beginn deines Zugs können Münzen deine Bevölkerung ernähren: 1 Münze ernährt %s. Wachstum endet dann nicht mehr bei 0 Nahrung.':
    'At the start of your turn, coins can feed your population: 1 coin feeds %s. Growth then no longer stops at 0 food.',
  'Je 2 Bevölkerung in deinem ganzen Reich bringen jetzt +1 Wissenschaft, Nahrung und Münzen.':
    'Every 2 population in your whole empire now brings +1 science, food and coins.',
};
const MISSING = new Set();
/* Übersetzt einen deutschen Satz. Platzhalter `%s` werden der Reihe nach ersetzt. */
function T(de, ...args) {
  let out = de;
  if (LANG !== 'de') {
    const tbl = LANG === 'en' ? UI_EN : null;
    if (tbl && Object.prototype.hasOwnProperty.call(tbl, de)) out = tbl[de];
    else MISSING.add(de);
  }
  args.forEach(a => { out = out.replace('%s', a); });
  return out;
}
const missingStrings = () => [...MISSING];
const clearMissing = () => MISSING.clear();

function setLang(k, opts) {
  if (!LANGS.some(l => l.k === k)) return LANG;
  LANG = k;
  applyDataLang();
  if (!(opts && opts.quiet)) {
    try { localStorage.setItem(LANG_KEY, k); } catch { /* privater Modus */ }
  }
  return LANG;
}
function initLang() {
  let k = 'de';
  try { k = localStorage.getItem(LANG_KEY) || 'de'; } catch { /* egal */ }
  setLang(LANGS.some(l => l.k === k) ? k : 'de', { quiet: true });
}
