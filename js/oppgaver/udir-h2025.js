// Eksamen i Fysikk 2 (REA3039) høsten 2025, fra Utdanningsdirektoratet. Se js/oppgaver/eksamen-udir.js.
// Oppgave 1, a–j
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, fm, br, rot, kode, linje, ladning, svg, txt, pil, kule, stiplet } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  // Rutenett med piler fra et punkt, [dx, dy] i ruter med y oppover
  const rute = (nx, ny, ox, oy, piler, navn) => {
    const c = 15, m = 5, X = m + ox * c, Y = m + oy * c;
    let t = "";
    for (let i = 0; i <= nx; i++) t += linje(m + i * c, m, m + i * c, m + ny * c, 'stroke-width=".6" stroke-opacity=".35"');
    for (let j = 0; j <= ny; j++) t += linje(m, m + j * c, m + nx * c, m + j * c, 'stroke-width=".6" stroke-opacity=".35"');
    for (const [dx, dy] of piler) t += pil(X, Y, X + dx * c, Y - dy * c, 1.6);
    return svg(2 * m + nx * c, 2 * m + ny * c, t, navn);
  };
  const fig = {};
  // a) Kloss i sirkelbane på et bord, snor gjennom et hull til et lodd
  fig.a = svg(220, 120, `<polygon points="40,40 200,40 180,75 20,75" fill="currentColor" fill-opacity=".08"/>` + `<ellipse cx="110" cy="57" rx="60" ry="12" stroke-dasharray="4 3" stroke-width="1"/>` + linje(110, 57, 52, 53, 'stroke-width="1"') +
    `<rect x="44" y="46" width="10" height="9" fill="currentColor" fill-opacity=".6"/>` + txt(38, 51, "m", "end", it) + txt(84, 62, "r", "middle", it) + linje(110, 57, 110, 100, 'stroke-width="1"') + `<polygon points="104,112 116,112 113,100 107,100" fill="currentColor"/>` + txt(122, 106, "M", "start", it),
    "En kloss med masse m går i en sirkel med radius r på et bord. Snora går gjennom et hull i midten av bordet ned til et lodd med masse M som henger i ro under bordet.");
  // b) Bil sett forfra med pendel i posisjon P (venstre) eller Q (høyre)
  fig.b = svg(230, 140, `<rect x="70" y="10" width="140" height="95" fill="currentColor" fill-opacity=".04"/>` + linje(70, 80, 210, 80) + `<circle cx="100" cy="92" r="8"/><circle cx="180" cy="92" r="8"/>` +
    `<rect x="95" y="105" width="14" height="12" fill="currentColor"/><rect x="172" y="105" width="14" height="12" fill="currentColor"/>` + linje(30, 118, 225, 118, 'stroke-width="2"') +
    linje(140, 12, 104, 52) + linje(140, 12, 176, 52) + kule(104, 56, 5) + kule(176, 56, 5) + txt(96, 44, "P", "end") + txt(184, 44, "Q", "start") + pil(56, 50, 14, 50, 1.6) + txt(34, 38, "a", "middle", it),
    "En bil sett forfra i en sving. Akselerasjonen a peker mot venstre. En pendel henger fra taket. Posisjon P er pendelen utslått mot venstre, posisjon Q utslått mot høyre.");
  // c) Kule i to snorer i tak og gulv
  fig.c = svg(240, 172, `<g transform="translate(0 10)">` + `<polygon points="10,75 120,40 230,75 120,110" fill="currentColor" fill-opacity=".06" stroke="none"/>` + `<ellipse cx="120" cy="75" rx="70" ry="13" stroke-dasharray="5 4" stroke-width="1"/>` + stiplet(120, 12, 120, 138) +
    linje(108, 12, 132, 12, 'stroke-width="2"') + linje(108, 138, 132, 138, 'stroke-width="2"') + linje(120, 12, 190, 75) + linje(120, 138, 190, 75) + kule(190, 75, 6) + txt(120, 4, "Tak", "middle", sm) + txt(120, 150, "Gulv", "middle", sm) + "</g>",
    "Ei kule går i en vannrett sirkel. Den er festet med to like lange snorer til taket og gulvet, rett over hverandre. Kula er vist ytterst til høyre i sirkelen, så sentrum er til venstre for kula.");
  const cAlt = [
    rute(6, 10, 5, 5, [[-3, 3], [-2, -2], [0, -1]], "Alternativ A: snorkraften fra den øvre snora 3 ruter mot venstre og 3 opp, fra den nedre snora 2 mot venstre og 2 ned, og tyngden 1 rute ned."),
    rute(6, 10, 3, 5, [[-3, 3], [2, 2], [0, -1]], "Alternativ B: øvre snor 3 mot venstre og 3 opp, en kraft 2 mot høyre og 2 opp, og tyngden 1 rute ned."),
    rute(6, 10, 4, 4, [[-3, 3], [1, 1], [0, -4]], "Alternativ C: øvre snor 3 mot venstre og 3 opp, en kraft 1 mot høyre og 1 opp, og tyngden 4 ruter ned."),
    rute(6, 10, 4, 4, [[-3, 3], [-1, -1], [0, -4]], "Alternativ D: øvre snor 3 mot venstre og 3 opp, nedre snor 1 mot venstre og 1 ned, og tyngden 4 ruter ned."),
  ];
  // d) Fjellklatrer holdt av et tau
  fig.d = svg(190, 140, `<rect x="30" y="4" width="10" height="132" fill="currentColor" fill-opacity=".3" stroke="none"/>` + linje(40, 14, 120, 96, 'stroke-width="1.4"') + linje(40, 100, 142, 100, 'stroke-width="5"') + `<circle cx="152" cy="98" r="8"/>` +
    stiplet(40, 14, 60, 14) + stiplet(120, 100, 120, 124) + pil(54, 57, 54, 16, 1.1) + pil(54, 57, 54, 98, 1.1) + txt(62, 57, "D", "start", it) + pil(80, 124, 42, 124, 1.1) + pil(80, 124, 118, 124, 1.1) + txt(80, 134, "d", "middle", it),
    "En fjellklatrer står vannrett ut fra en loddrett fjellvegg. Et tau går fra et punkt på veggen ned til klatreren. Festepunktet på veggen er høyden D over klatreren, og tauet er festet til klatreren i den vannrette avstanden d fra veggen.");
  // e) Bakkeprofil y = 2/(x + 1)
  fig.e = (() => {
    const X = (x) => 40 + x * 52, Y = (y) => 140 - y * 55;
    let t = pil(X(0), Y(0), X(5.4), Y(0), 1.2) + pil(X(0), Y(0), X(0), Y(2.4), 1.2) + txt(X(5.4) + 4, Y(0), "x / m", "start", sm) + txt(X(0) + 6, Y(2.4), "y / m", "start", sm);
    for (let x = 1; x <= 5; x++) t += linje(X(x), Y(0) - 3, X(x), Y(0) + 3) + txt(X(x), Y(0) + 13, x, "middle", sm);
    for (const y of [0.5, 1, 1.5, 2]) t += linje(X(0) - 3, Y(y), X(0) + 3, Y(y)) + txt(X(0) - 5, Y(y), String(y).replace(".", ","), "end", sm);
    let d = ""; for (let i = 0; i <= 100; i++) { const x = (i / 100) * 5; d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(2 / (x + 1)).toFixed(1)} `; }
    t += `<path d="${d}" stroke-width="2"/>` + stiplet(X(0), Y(1.5), X(3), Y(0)) + `<rect x="${X(1) - 6}" y="${Y(1) - 12}" width="12" height="9" fill="currentColor" transform="rotate(-28 ${X(1)} ${Y(1)})"/>`;
    return svg(370, 165, t, "Bakkeprofilen y = 2/(x + 1) fra x = 0 til x = 5 meter. Bakken er bratt i starten og flater ut. En kloss ligger på bakken ved x = 1 m, og tangenten der danner vinkelen alfa med horisontalen.");
  })();
  // f) Fire fartsgrafer
  const fartGraf = (navn, d) => svg(150, 110, pil(15, 100, 15, 8, 1.2) + pil(15, 50, 140, 50, 1.2) + txt(20, 10, "Fart", "start", sm) + txt(140, 40, "Tid", "end", sm) + `<path d="${d}" stroke-width="2"/>`, navn);
  const fAlt = [
    fartGraf("Alternativ A: rett linje fra positiv fart gjennom null og videre ned til negativ fart med samme helning.", "M15 18 L 120 90"),
    fartGraf("Alternativ B: farten avtar rett ned til null og øker så rett opp igjen, som en V.", "M15 18 L 70 50 L 125 18"),
    fartGraf("Alternativ C: farten avtar bratt til null og blir så negativ med slakkere helning.", "M15 18 L 60 50 L 130 80"),
    fartGraf("Alternativ D: farten avtar slakt til null og blir så negativ med brattere helning.", "M15 30 L 85 50 L 125 100"),
  ];
  // g) Planet sett ovenfra
  fig.g = svg(168, 150, `<circle cx="85" cy="84" r="58" stroke-width="1.6"/>` + pil(61.2, 100.7, 37.5, 117.3, 1.2) + pil(61.2, 100.7, 85, 84, 1.2) + txt(55, 91, "R", "middle", it) + txt(24, 38, "M", "middle", it) +
    `<rect x="80" y="16" width="10" height="10" fill="currentColor"/><path d="M154 72 A 70 70 0 0 0 134.5 34.5" stroke-width="1"/><polygon points="129.5,29.5 138,33.4 133.4,38" fill="currentColor"/>`,
    "En planet med masse M og radius R sett ovenfra. En liten gjenstand ligger på ekvator. Planeten roterer.");
  // h) Positiv ladning i et inhomogent felt med feltlinjer som sprer seg mot høyre
  fig.h = (() => {
    let t = "";
    for (const [y0, y1] of [[48, 8], [62, 40], [76, 72], [90, 104], [104, 140]]) t += linje(20, y0, 200, y1, 'stroke-width="1.2"') + pil(20, y0, 60, y0 + (y1 - y0) * 40 / 180, 1.2);
    return svg(220, 150, t + ladning(110, 74, "+"), "Fem feltlinjer går fra venstre mot høyre og sprer seg utover mot høyre. En positivt ladd partikkel ligger midt i feltet.");
  })();
  // i) To ladninger og fire retninger i P
  fig.i = svg(250, 130, ladning(30, 15, "−") + ladning(30, 115, "+") + stiplet(30, 65, 196, 65) + pil(30, 65, 30, 26, 1) + pil(30, 65, 30, 104, 1) + `<circle cx="196" cy="65" r="3" fill="currentColor"/>` + txt(206, 56, "P", "start") +
    pil(196, 65, 196, 30, 1.6) + txt(204, 30, "A", "start") + pil(196, 65, 232, 65, 1.6) + txt(236, 74, "B", "start") + pil(196, 65, 196, 100, 1.6) + txt(186, 102, "C", "end") + pil(196, 65, 160, 65, 1.6) + txt(156, 56, "D", "end"),
    "En negativ ladning øverst til venstre og en like stor positiv ladning nederst til venstre. Punktet P ligger til høyre, like langt fra begge. Pilene i P: A opp, B mot høyre, C ned og D mot venstre.");
  // j) Kule mellom to plater, snor til gulvet
  fig.j = svg(220, 120, linje(60, 30, 140, 30, 'stroke-width="4" stroke-opacity=".6"') + linje(60, 90, 140, 90, 'stroke-width="4" stroke-opacity=".6"') + linje(140, 30, 175, 30, 'stroke-width="1"') + linje(140, 90, 175, 90, 'stroke-width="1"') + linje(175, 30, 175, 90, 'stroke-width="1"') + txt(182, 60, "U", "start", it) +
    kule(100, 52, 8) + txt(86, 42, "q", "end", it) + txt(114, 40, "m", "start", it) + linje(100, 60, 100, 112, 'stroke-width="1.2"') + txt(106, 76, "S", "start", it) + linje(80, 112, 120, 112, 'stroke-width="2"') + txt(100, 118, "", "middle") + txt(60, 112, "Gulv", "end", sm) +
    pil(40, 60, 40, 30, 1) + pil(40, 60, 40, 90, 1) + txt(32, 60, "d", "end", it),
    "To vannrette plater med avstanden d og spenningen U mellom seg. Ei kule med masse m og ladning q holdes i ro mellom platene av ei snor som går rett ned til gulvet. Snorkraften er S.");
  const P = [];
  P.push({ figur: fig.a, sp: `En kloss med masse <i>m</i> og et lodd med masse <i>M</i> er festet i hver sin ende av ei snor. Klossen beveger seg med konstant fart i en sirkelbane med radius <i>r</i> på overflata av et bord. Snora går gjennom et hull i bordet slik at loddet henger i ro på undersiden av bordet. Tyngdeakselerasjonen kan skrives som ${fm(`<i>g</i> = ${br("<i>m</i>", "<i>M</i>")} · ${br("4π²<i>r</i>", "<i>T</i>²")}`)}.<br>Den relative usikkerheten i rundetiden <i>T</i> er 1 %, og den relative usikkerheten i radien <i>r</i> er 4 %.<br>Hva blir den relative usikkerheten i <i>g</i>?`,
    valg: ["2 %", "4 %", "5 %", "6 %"], riktig: 3, kap: KAP.sirkel,
    forklaring: "m og M regnes som eksakte. T står i andre potens, så Δg/g = Δr/r + 2 · ΔT/T = 4 % + 2 · 1 % = 6 %." });
  P.push({ figur: fig.b, sp: "En bil kjører med konstant banefart <i>v</i> i en horisontal, sirkelformet sving. I figuren er bilen sett forfra. I taket i bilen er det festet en pendel. I figuren vises to posisjoner til pendelen, P og Q, der en av dem er riktig. Retningen til akselerasjonen <i>a</i> til bilen er vist i figuren.<br>Det er gitt to påstander:<br>1 Hvis <i>v</i> dobles, vil <i>a</i> bli dobbelt så stor.<br>2 Riktig posisjon til pendelen er P.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 0, kap: KAP.sirkel,
    forklaring: "a = v²/r, så dobbel fart gir fire ganger så stor akselerasjon. Påstand 1 er feil. Kraftsummen på pendelkula må peke mot venstre (samme vei som a). Da må snora helle mot venstre fra kula opp til festepunktet, og kula henger ut mot høyre, i Q. Påstand 2 er feil." });
  P.push({ figur: fig.c, sp: "Ei kule beveger seg med konstant banefart i en horisontal sirkelbane. Kula henger i to like lange rette snorer som er festet i taket og gulvet. Begge snorene er stramme under bevegelsen. Festepunktene til snorene i taket og gulvet er rett ovenfor hverandre. Se bort fra luftmotstand.<br>Hvilket alternativ viser best kreftene som virker på kula, når kula er i den posisjonen som er vist i figuren?",
    valg: cAlt, riktig: 0, kap: KAP.sirkel,
    forklaring: "Tyngden peker ned, og snorkreftene peker langs snorene mot festepunktene: den øvre skrått opp mot venstre og den nedre skrått ned mot venstre. Kraftsummen skal være vannrett inn mot sentrum. I A er summen [−3, 3] + [−2, −2] + [0, −1] = [−5, 0]. I D får summen en loddrett komponent, og i B og C peker den nedre snorkraften feil vei." });
  P.push({ figur: fig.d, sp: "En fjellklatrer står horisontalt inntil en fjellvegg ved hjelp av et tau. Den ene enden av tauet er festet til fjellveggen, og den andre enden er festet til klatreren. Massen til klatreren er <i>m</i>. <i>D</i> og <i>d</i> er avstander som vist i figuren. Se bort fra friksjon.<br>Hvor stor er normalkraften fra fjellveggen på klatreren?",
    valg: [`<i>N</i> = ${br("<i>mgd</i>", "<i>D</i>")}`, `<i>N</i> = ${br("<i>mgD</i>", "<i>d</i>")}`, `<i>N</i> = ${br("<i>mgd</i>", rot("<i>D</i>² + <i>d</i>²"))}`, `<i>N</i> = ${br("<i>mgD</i>", rot("<i>D</i>² + <i>d</i>²"))}`], riktig: 0, kap: KAP.to,
    forklaring: "Uten friksjon er normalkraften vannrett. Tauet danner vinkelen φ med horisontalen der tan φ = D/d. Loddrett: S sin φ = mg. Vannrett: S cos φ = N. Da er N = mg / tan φ = mgd/D." });
  P.push({ figur: fig.e, ingress: kode(["from numpy import *", "", "g = 9.81", "x = 0", "dx = 0.0001", "v = 0", "t = 0", "dt = 0.001", "", "def f(x):                       # Definerer bakkeprofilen", "    return 2/(x + 1)", "", "while x < 5:", "    alfa = arctan(abs((f(x + dx) - f(x))/dx))   # Bestemmer vinkelen α (alfa)", "    a =", "    v =", "    x = x + v*cos(alfa)*dt", "    t = t + dt", "print(t)"]),
    sp: "En kloss glir ned en bakke som vist i figuren. Klossen starter fra ro i toppen av bakken. Se bort fra friksjon og luftmotstand.<br>Programmet skal regne ut hvor lang tid klossen bruker ned bakken.<br>Hva skal stå på linje 15 og linje 16?",
    kolonner: ["Linje 15", "Linje 16"],
    valg: ["<code>a = g*cos(alfa)</code> · <code>v = v - a*dt</code>", "<code>a = g*sin(alfa)</code> · <code>v = v - a*dt</code>", "<code>a = g*cos(alfa)</code> · <code>v = v + a*dt</code>", "<code>a = g*sin(alfa)</code> · <code>v = v + a*dt</code>"], riktig: 3, kap: KAP.to,
    forklaring: "Uten friksjon er akselerasjonen langs bakken tyngdekomponenten g sin α. Farten langs bakken øker: v = v + a·dt." });
  P.push({ sp: "En kloss blir sendt oppover et skråplan. Se bort fra luftmotstand, men ikke friksjon.<br>Hvilken fartsgraf viser best bevegelsen til klossen opp og ned skråplanet?",
    valg: fAlt, riktig: 2, kap: KAP.to,
    forklaring: "På vei opp peker både tyngdekomponenten og friksjonen nedover planet: |a| = g sin θ + µg cos θ. På vei ned peker friksjonen oppover: |a| = g sin θ − µg cos θ. Grafen er brattest før klossen snur, og farten skifter fortegn. Det er C." });
  P.push({ figur: fig.g, sp: "En planet med masse <i>M</i> og radius <i>R</i> roterer så fort at en gjenstand som ligger ved ekvator på planeten, så vidt ikke mister kontakt med underlaget. Figuren viser planeten sett ovenfra.<br>Hvor lang tid bruker planeten på å rotere én runde?",
    valg: [`2π${rot(br("γ<i>M</i>", "<i>R</i>"))}`, `2π${rot(br("<i>R</i>", "γ<i>M</i>"))}`, `2π${rot(br("<i>R</i>²", "γ<i>M</i>"))}`, `2π${rot(br("<i>R</i>³", "γ<i>M</i>"))}`], riktig: 3, kap: KAP.grav,
    forklaring: "Gjenstanden mister så vidt kontakten når normalkraften er null og gravitasjonskraften alene er sentripetalkraften: γmM/R² = m · 4π²R/T². Det gir T = 2π√(R³/(γM))." });
  P.push({ figur: fig.h, sp: "En partikkel med positiv elektrisk ladning holdes i ro i et inhomogent elektrisk felt. Posisjonen til partikkelen og retningen til feltet er vist i figuren. Se bort fra alle andre felt enn det elektriske.<br>Partikkelen slippes. Den vil da begynne å bevege seg med økende fart.<br>Hva er riktig?",
    kolonner: ["Retningen til farten er mot", "Absoluttverdien til akselerasjonen"],
    valg: ["venstre · øker", "venstre · er konstant", "høyre · avtar", "høyre · er konstant"], riktig: 2, kap: KAP.el,
    forklaring: "Kraften på en positiv ladning peker i feltretningen, mot høyre. Feltlinjene sprer seg mot høyre, så feltet blir svakere der, og akselerasjonen avtar." });
  P.push({ figur: fig.i, sp: "Et punkt P ligger like langt fra to ladde partikler. De to partiklene har like stor ladning. Den øverste partikkelen er negativt ladd, og den nederste er positivt ladd.<br>Hvilken pil viser retningen på det totale elektriske feltet i punktet P?",
    valg: ["pil A", "pil B", "pil C", "pil D"], riktig: 0, kap: KAP.el,
    forklaring: "Fra den positive ladningen (nederst) peker feltet bort fra ladningen, skrått opp mot høyre. Fra den negative (øverst) peker det mot ladningen, skrått opp mot venstre. Bidragene er like store, de vannrette komponentene opphever hverandre, og summen peker opp (A)." });
  P.push({ figur: fig.j, sp: "Ei kule blir holdt i ro av ei snor mellom to horisontale, ladde plater. Snora er festet til gulvet og er ikke-ledende. Massen til kula er <i>m</i>, og ladningen er <i>q</i>. Plateavstanden er <i>d</i>, og spenningen mellom platene er <i>U</i>. Snorkraften er <i>S</i>. Se bort fra massen til snora.<br>Hva er riktig?",
    kolonner: ["Ladningen på den øvre plata er", "Absoluttverdien av ladningen <i>q</i> på kula er"],
    valg: [`positiv · ${br("(<i>S</i> + <i>mg</i>)<i>d</i>", "<i>U</i>")}`, `positiv · ${br("(<i>S</i> − <i>mg</i>)<i>d</i>", "<i>U</i>")}`, `umulig å vite · ${br("(<i>S</i> + <i>mg</i>)<i>d</i>", "<i>U</i>")}`, `umulig å vite · ${br("(<i>S</i> − <i>mg</i>)<i>d</i>", "<i>U</i>")}`], riktig: 2, kap: KAP.el,
    forklaring: "Snora er festet i gulvet, så snorkraften peker ned. Den elektriske kraften må peke opp og være |q|E = S + mg. Med E = U/d blir |q| = (S + mg)d/U. Vi vet ikke fortegnet til q, og derfor heller ikke fortegnet på den øvre plata." });
  U.h2025_1 = P;
})();

// Oppgave 1, k–t, og registrering av oppgave 1
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, fm, br, rot, linje, kryss, ladning, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const P = U.h2025_1;
  const prikk = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="currentColor"/>`;
  // k) Sirkelformet leder og to rette ledere
  const figK = svg(170, 150, `<circle cx="85" cy="75" r="50" stroke-width="2"/>` + pil(10, 75, 160, 75, 1.8) + pil(85, 145, 85, 6, 1.8) + `<polygon points="122,108 113,113 118,104" fill="currentColor" transform="rotate(-10 120 108)"/>` +
    txt(62, 52, "C") + txt(108, 52, "B") + txt(62, 98, "D") + txt(108, 98, "A"),
    "En sirkelformet leder med strøm mot klokka, en vannrett leder med strøm mot høyre og en loddrett leder med strøm oppover, alle gjennom sentrum av sirkelen. De deler sirkelen i fire sektorer: C oppe til venstre, B oppe til høyre, D nede til venstre og A nede til høyre.");
  // l) Fire figurer med v, B og F
  const lFig = (felt, v, f, navn) => {
    let t = "";
    for (let x = 20; x <= 110; x += 30) for (let y = 18; y <= 108; y += 30) t += felt === "inn" ? kryss(x, y, 4) : prikk(x, y);
    t += txt(118, 10, "B", "end", it) + ladning(50, 63, "+");
    const [vx, vy] = v, [fx, fy] = f;
    t += pil(50 + vx * 10, 63 + vy * 10, 50 + vx * 36, 63 + vy * 36, 1.8) + txt(50 + vx * 44 + (vy ? 8 : 0), 63 + vy * 44 + (vx ? -9 : 0), "v", "middle", it);
    t += pil(50 + fx * 10, 63 + fy * 10, 50 + fx * 36, 63 + fy * 36, 1.8) + txt(50 + fx * 44 + (fy ? 8 : 0), 63 + fy * 44 + (fx ? -9 : 0), "F", "middle", it);
    return svg(125, 125, t, navn);
  };
  const lAlt = [
    lFig("inn", [0, 1], [1, 0], "Alternativ A: magnetfelt inn i papiret, farten v peker ned og kraften F mot høyre."),
    lFig("inn", [0, 1], [-1, 0], "Alternativ B: magnetfelt inn i papiret, farten v peker ned og kraften F mot venstre."),
    lFig("ut", [1, 0], [0, -1], "Alternativ C: magnetfelt ut av papiret, farten v peker mot høyre og kraften F opp."),
    lFig("ut", [0, -1], [-1, 0], "Alternativ D: magnetfelt ut av papiret, farten v peker opp og kraften F mot venstre."),
  ];
  // m) Kobberstav på skrå skinner. P er nærmest oss
  const figM = svg(330, 130, linje(20, 40, 150, 110, 'stroke-width="2"') + linje(50, 22, 180, 92, 'stroke-width="2"') + linje(150, 110, 180, 92, 'stroke-width="1.2"') + linje(10, 80, 150, 110, 'stroke-width="1"') +
    linje(44, 53, 74, 35, 'stroke-width="5" stroke-opacity=".6"') + txt(38, 62, "P", "end") + txt(80, 28, "Q", "start") + pil(110, 8, 110, 70, 1.4) + txt(118, 14, "B", "start", it) + txt(122, 102, "α", "middle", it) +
    linje(200, 30, 310, 100, 'stroke-width="2"') + linje(200, 100, 310, 100, 'stroke-width="1"') + `<rect x="230" y="40" width="9" height="7" fill="currentColor" transform="rotate(32 234 44)"/>` + txt(226, 56, "P", "end") + pil(262, 12, 262, 80, 1.4) + txt(270, 18, "B", "start", it) + txt(290, 92, "α", "middle", it) + txt(255, 118, "sett fra siden", "middle", sm),
    "Til venstre: to parallelle metallskinner heller nedover mot høyre med vinkelen alfa. En kobberstav PQ ligger på tvers av skinnene. P er på den fremste skinnen, nærmest oss, og Q på den bakerste. Magnetfeltet B peker loddrett ned. Til høyre: det samme sett fra siden, med staven P på skråplanet.");
  // n) Kvadratisk rutenett i et magnetfelt inn i papiret
  const nett = (piler, navn) => {
    let t = `<rect x="10" y="10" width="100" height="100" fill="currentColor" fill-opacity=".12" stroke-width="2"/>` + linje(60, 10, 60, 110, 'stroke-width="2"') + linje(10, 60, 110, 60, 'stroke-width="2"');
    for (const x of [35, 85]) for (const y of [35, 85]) t += kryss(x, y, 4);
    for (const [x1, y1, x2, y2] of piler) t += pil(x1, y1, x2, y2, 2);
    return svg(120, 120, t, navn);
  };
  const nAlt = [
    nett([[50, 10, 25, 10], [10, 70, 10, 95], [70, 110, 95, 110], [110, 50, 110, 25]], "Alternativ A: strøm bare langs ytterkanten, mot klokka. Ingen strøm i de indre lederne."),
    nett([[20, 10, 45, 10], [70, 10, 95, 10], [110, 20, 110, 45], [110, 70, 110, 95], [100, 110, 75, 110], [50, 110, 25, 110], [10, 100, 10, 75], [10, 50, 10, 25], [60, 45, 60, 20], [60, 95, 60, 70]], "Alternativ B: strøm med klokka langs ytterkanten, og strøm oppover i den midterste loddrette lederen."),
    nett([[50, 10, 75, 10], [110, 50, 110, 75], [70, 110, 45, 110], [10, 70, 10, 45]], "Alternativ C: strøm bare langs ytterkanten, med klokka."),
    nett([[50, 10, 25, 10], [100, 10, 75, 10], [10, 25, 10, 50], [10, 75, 10, 100], [20, 110, 45, 110], [70, 110, 95, 110], [110, 95, 110, 70], [110, 45, 110, 20], [60, 20, 60, 45], [60, 70, 60, 95]], "Alternativ D: strøm mot klokka langs ytterkanten, og strøm nedover i den midterste loddrette lederen."),
  ];
  // o) Metallring som pendel inn i et magnetfelt
  const figO = (() => {
    let t = linje(40, 8, 110, 8, 'stroke-width="4"') + `<rect x="50" y="85" width="55" height="70" fill="currentColor" fill-opacity=".1" stroke="none"/>`;
    for (const [x, y] of [[62, 100], [92, 100], [62, 140], [92, 140]]) t += kryss(x, y, 4);
    t += linje(60, 8, 50, 108, 'stroke-width="1"') + `<circle cx="50" cy="125" r="17" stroke-width="3"/>` + linje(60, 8, 140, 78, 'stroke-width="1"') + `<circle cx="150" cy="92" r="17" stroke-width="3"/>`;
    t += `<path d="M178 40 Q 160 110 130 130" stroke-dasharray="4 4" stroke-width="1"/>` + pil(128, 124, 116, 132, 1.2);
    return svg(200, 160, t, "En pendel der loddet er en metallring. Pendelen slippes fra høyre og svinger mot venstre inn i et område med magnetfelt inn i papiret, og videre ut på den andre siden.");
  })();
  // s) Comptonstøt: foton 1 mot elektronet, foton 2 tilbake
  const figS = svg(230, 70, pil(20, 25, 170, 25, 1.4) + txt(60, 13, "Foton 1", "middle", sm) + ladning(190, 25, "−") + txt(190, 50, "Elektron", "middle", sm) + pil(170, 45, 100, 45, 1.4) + txt(130, 60, "Foton 2", "middle", sm),
    "Foton 1 kommer fra venstre og treffer et elektron i ro. Foton 2 går tilbake mot venstre.");
  // t) Bølgefunksjoner med ulik bølgelengde
  const psi = (n, navn) => {
    const X = (x) => 20 + x * 130, Y = (p) => 64 - p * 35;
    let d = "", t = pil(X(0), 108, X(0), 14, 1.2) + pil(X(0), Y(0), X(1.08), Y(0), 1.2) + txt(X(0) - 4, 8, "Ψ(<tspan font-style=\"italic\">x</tspan>)", "start", sm) + txt(X(1), Y(0) + 14, "L", "middle", it) + txt(X(1.1), Y(0), "x", "start", it) + linje(X(1), Y(0) - 3, X(1), Y(0) + 3);
    for (let i = 0; i <= 300; i++) { const x = i / 300; d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(Math.sin(n * Math.PI * x)).toFixed(1)} `; }
    const l = 2 / n, x0 = (n > 4 ? 4.5 : 0.5) / n;
    t += `<path d="${d}" stroke-width="1.6"/>` + pil(X(x0 + l / 2), 22, X(x0), 22, 1) + pil(X(x0 + l / 2), 22, X(x0 + l), 22, 1) + txt(X(x0 + l / 2), 12, `λ<tspan baseline-shift="sub" font-size="9">${n > 4 ? 1 : 2}</tspan>`, "middle", sm);
    return svg(180, 114, t, navn);
  };
  const figT = `<figure class="opg-figur">${psi(10, "Elektron 1: bølgefunksjonen svinger mange ganger mellom 0 og L, med kort bølgelengde lambda 1.")}${psi(3, "Elektron 2: bølgefunksjonen svinger bare halvannen gang mellom 0 og L, med lang bølgelengde lambda 2.")}</figure>`;
  P.push({ figur: figK, sp: "Tre isolerte ledere ligger oppå hverandre. En av lederne er sirkelformet, og de to andre er rette. Lederne danner fire sirkelsektorer: A, B, C og D. Strømretningen i lederne er vist i figuren.<br>I hvilken sektor er det samlede magnetfeltet størst?",
    valg: ["A", "B", "C", "D"], riktig: 2, kap: KAP.mag,
    forklaring: "Strømmen mot klokka i sirkelen gir felt ut av papiret inne i sirkelen. Den vannrette lederen (strøm mot høyre) gir felt ut av papiret over seg (B og C). Den loddrette lederen (strøm opp) gir felt ut av papiret til venstre for seg (C og D). Bare i C peker alle tre bidragene samme vei." });
  P.push({ sp: "En partikkel med positiv ladning beveger seg med en fart <i>v</i> vinkelrett på et homogent magnetfelt med flukstetthet (feltstyrke) <i>B</i>. Det virker en magnetisk kraft <i>F</i> på ladningen.<br>Hvilken figur er riktig?",
    valg: lAlt, riktig: 0, kap: KAP.mag,
    forklaring: "F = qv × B. I A peker v ned og B inn i papiret, og høyrehåndsregelen gir en kraft mot høyre, som i figuren. I B, C og D gir regelen motsatt kraftretning av den som er tegnet." });
  P.push({ figur: figM, sp: "Figuren viser to parallelle metallskinner som danner vinkelen α med horisontalplanet. Vinkelrett på metallskinnene ligger en kobberstav PQ <b>i ro</b>. Det går en strøm gjennom kobberstaven. Et homogent magnetfelt peker loddrett nedover. Se bort fra friksjon mellom kobberstaven og skinnene.<br>Hva er riktig?",
    kolonner: ["Sett fra siden peker den magnetiske kraften på kobberstaven", "Strømretningen gjennom kobberstaven er"],
    valg: ["mot venstre · fra P til Q", "mot venstre · fra Q til P", "mot høyre · fra P til Q", "mot høyre · fra Q til P"], riktig: 0, kap: KAP.mag,
    forklaring: "Staven er i ro, så kraftsummen er null. Tyngdekomponenten trekker staven nedover skinnene (mot høyre sett fra siden). Den magnetiske kraften står vinkelrett på det loddrette feltet, altså vannrett, og må peke mot venstre for å gi en komponent oppover langs skinnene. F = IL × B med B loddrett ned gir da strøm fra P (nærmest oss) til Q." });
  P.push({ figur: (() => { let t = `<rect x="10" y="10" width="80" height="80" fill="currentColor" fill-opacity=".12" stroke-width="2"/>` + linje(50, 10, 50, 90, 'stroke-width="2"') + linje(10, 50, 90, 50, 'stroke-width="2"'); for (const x of [30, 70]) for (const y of [30, 70]) t += kryss(x, y, 4); return svg(100, 100, t + txt(24, 20, "B", "middle", it), "Et kvadratisk rutenett med fire ruter i et magnetfelt inn i papiret."); })(),
    sp: "Flere ledere er koblet sammen og danner et kvadratisk rutenett. Hele det kvadratiske rutenettet ligger i et homogent magnetfelt som peker inn i papiret.<br>Den magnetiske flukstettheten <b>øker</b>.<br>Hvilken av figurene viser riktig indusert strømretning i rutenettet?<br>Der det ikke er angitt strømretning, går det ingen strøm.",
    valg: nAlt, riktig: 0, kap: KAP.ind,
    forklaring: "Fluksen inn i papiret øker, så hver rute får en indusert strøm mot klokka. I de indre lederne har to naboruter like store, motsatt rettede strømmer, så der går det ingen strøm. Strømmen går bare langs ytterkanten, mot klokka (A)." });
  P.push({ figur: figO, sp: "En pendel består av en metallring og ei snor. Ringen har elektrisk resistans. Pendelen slippes med stram snor og beveger seg i papirplanet mot et magnetfelt som peker inn i papiret. Pendelen fortsetter ut på den andre siden. Se bort fra friksjon og luftmotstand.<br>Per og Kari diskuterer hva som vil skje.<br>Per sier: Når ringen er på vei inn i feltet, er strømretningen i ringen med klokka. Når ringen er på vei ut av feltet, er strømretningen mot klokka.<br>Kari sier: Pendelen vil gå saktere og saktere for hver gang den går gjennom feltet.<br>Hvem har rett?",
    valg: ["Per", "Kari", "begge", "ingen"], riktig: 1, kap: KAP.ind,
    forklaring: "På vei inn øker fluksen inn i papiret, så strømmen lager et felt ut av papiret og går mot klokka. På vei ut går den med klokka. Per tar feil. Kari har rett: strømmen gir varmetap i ringen, og den magnetiske kraften bremser bevegelsen (Lenz' lov), så energien til pendelen minker for hver passering." });
  P.push({ sp: "Et romskip har svært stor horisontal fart <i>v</i> i forhold til bakken. Lars står i romskipet og lyser med en lommelykt. I treghetssystemet til Lars beveger lyset seg vertikalt med farten <i>c</i>. Herman står i ro på bakken.<br>Hva er riktig om farten og retningen til lyset i Herman sitt treghetssystem?",
    kolonner: ["Farten", "Retningen"],
    valg: ["<i>c</i> · vertikalt", "<i>c</i> · på skrå mot høyre", `${rot("<i>c</i>² + <i>v</i>²")} · vertikalt`, `${rot("<i>c</i>² + <i>v</i>²")} · på skrå mot høyre`], riktig: 1, kap: KAP.rel,
    forklaring: "Lysfarten er c i alle treghetssystemer. I Hermans system har lyset også med seg den vannrette bevegelsen til romskipet, så det går på skrå mot høyre." });
  P.push({ sp: "Per og Pål sitter på hver sin tømmerstokk og flyr parallelt med ulik fart i samme retning forbi Espen. Espen står i ro på bakken. Espen måler at farten til Per gir en større lorentzfaktor enn farten til Pål. Per måler sin tømmerstokk til 8,0 m. Pål måler sin tømmerstokk til 8,0 m.<br>Det er gitt to påstander om hva Espen måler i sitt treghetssystem:<br>1 Pål har større fart enn Per.<br>2 Pål har lengre tømmerstokk enn Per.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.rel,
    forklaring: "Per har størst lorentzfaktor og dermed størst fart, så påstand 1 er feil. Begge stokkene har egenlengde 8,0 m. Espen måler L = L₀/γ, så Pål, som har minst γ, har den lengste stokken. Påstand 2 er riktig." });
  P.push({ sp: "I et forsøk med fotoelektrisk effekt blir lys med en bestemt frekvens sendt inn mot en metallplate, og det blir frigitt elektroner.<br>Det er gitt to påstander:<br>1 Dersom vi øker frekvensen til lyset, blir det frigitt flere elektroner.<br>2 Det finnes en minste frekvens lyset kan ha for at det skal bli frigitt elektroner.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.kvant,
    forklaring: "Høyere frekvens gir elektroner med mer kinetisk energi, ikke flere elektroner. Antallet bestemmes av intensiteten (antall fotoner). Påstand 1 er feil. Det finnes en grensefrekvens f₀ = W/h, så påstand 2 er riktig." });
  P.push({ figur: figS, sp: `I et comptonstøt treffer et foton 1 med bølgelengden λ<sub>1</sub> et elektron som er i ro. Etter støtet går et foton 2 med bølgelengden λ<sub>2</sub> i motsatt retning av foton 1.<br>Sammenhengen mellom bølgelengdene før og etter støtet er gitt ved formelen ${fm(`λ<sub>2</sub> − λ<sub>1</sub> = ${br("<i>h</i>", "<i>m</i><sub>e</sub><i>c</i>")}(1 − cos θ)`)}, der vinkelen θ er vinkelen mellom fartsretningene til de to fotonene.<br>Hva er riktig?`,
    kolonner: ["Forskjellen i bølgelengde mellom fotonene er", "Kinetisk energi til elektronet etter støtet er"],
    valg: [`${br("<i>h</i>", "<i>m</i><sub>e</sub><i>c</i>")} · ${br("<i>hc</i>", "λ<sub>1</sub>")} + ${br("<i>hc</i>", "λ<sub>2</sub>")}`, `${br("2<i>h</i>", "<i>m</i><sub>e</sub><i>c</i>")} · ${br("<i>hc</i>", "λ<sub>1</sub>")} + ${br("<i>hc</i>", "λ<sub>2</sub>")}`, `${br("2<i>h</i>", "<i>m</i><sub>e</sub><i>c</i>")} · ${br("<i>hc</i>", "λ<sub>1</sub>")} − ${br("<i>hc</i>", "λ<sub>2</sub>")}`, `${br("<i>h</i>", "<i>m</i><sub>e</sub><i>c</i>")} · ${br("<i>hc</i>", "λ<sub>2</sub>")} − ${br("<i>hc</i>", "λ<sub>1</sub>")}`], riktig: 2, kap: KAP.kvant,
    forklaring: "Fotonet går rett tilbake, så θ = 180° og 1 − cos θ = 2. Det gir λ₂ − λ₁ = 2h/(m<sub>e</sub>c). Elektronet får energien fotonet mister: E<sub>k</sub> = hc/λ₁ − hc/λ₂ (positiv fordi λ₂ > λ₁)." });
  P.push({ ingress: figT, sp: "Figurene viser bølgefunksjonene Ψ<sub>1</sub> og Ψ<sub>2</sub> til to elektroner. Bølgelengdene λ<sub>1</sub> og λ<sub>2</sub> til elektronene er markert i figurene. Posisjonen til begge elektronene er 0 &lt; <i>x</i> &lt; <i>L</i>.<br>Hvilket elektron har høyest energi?",
    valg: ["elektron 1", "elektron 2", "Elektronene har like mye energi.", "Det er umulig å avgjøre."], riktig: 0, kap: KAP.kvant,
    forklaring: "Elektron 1 har kortest bølgelengde. Med p = h/λ har det størst bevegelsesmengde og dermed størst kinetisk energi E<sub>k</sub> = p²/(2m)." });
  const deler = P.map((d) => ({ ...d, fast: true, poeng: 0.5 }));
  udir("h2025", 1, { del: 1, kap: [KAP.to, KAP.sirkel, KAP.grav, KAP.el, KAP.mag, KAP.ind, KAP.rel, KAP.kvant], typer: ["flervalg"], temaer: [], flervalg: true },
    { tittel: "Flervalgsoppgaver", lag: () => ({ tekst: "20 flervalgsoppgaver. Det er bare ett riktig svaralternativ for hver oppgave.", deler: deler.map((d) => ({ ...d })) }) });
})();

// Oppgave 2
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, rot, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  // a) Strømleder PQ som henger i to tråder i et loddrett magnetfelt
  let a = "";
  for (let x = 20; x <= 260; x += 30) a += pil(x, 6, x, 150, 0.8);
  const figA = svg(300, 165, `<g stroke-opacity=".55">${a}</g>` + txt(272, 150, "B", "start", it) +
    linje(70, 14, 70, 117, 'stroke-width="1.2"') + linje(180, 6, 180, 87, 'stroke-width="1.2"') + linje(60, 120, 190, 84, 'stroke-width="5"') + txt(52, 126, "P", "end") + txt(198, 82, "Q", "start") + txt(130, 118, "L", "middle", it) + txt(118, 88, "m", "middle", it),
    "En rett strømleder PQ med masse m og lengde L henger vannrett i to tynne kobbertråder. P er nærmest oss og Q lengst inn. Magnetfeltet B peker loddrett nedover.");
  let a2 = "";
  for (let x = 20; x <= 140; x += 24) a2 += pil(x, 6, x, 140, 0.8);
  const figA2 = svg(160, 150, `<g stroke-opacity=".55">${a2}</g>` + stiplet(60, 12, 60, 110) + linje(60, 12, 100, 100, 'stroke-width="1.4"') + kule(102, 104, 6) + `<path d="M60 40 A 28 28 0 0 0 72 37" stroke-width="1"/>` + txt(66, 52, "α", "start", it) + txt(112, 112, "m", "start", it) + txt(150, 140, "B", "end", it),
    "Lederen sett fra enden når det går strøm: trådene danner vinkelen alfa med loddlinjen, og lederen er slått ut mot høyre. Magnetfeltet B peker ned.");
  // d) Halvsirkelformet bane (kuppel) på et gulv
  const kuppel = (start) => {
    const cx = 130, cy = 110, R = 80, th = Math.acos(0.75), x = cx + (start ? -1 : 1) * R * Math.sin(th), y = cy - R * 0.75;
    let t = linje(10, cy, 250, cy, 'stroke-width="4" stroke-opacity=".5"') + `<path d="M${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}" stroke-width="2"/>` + txt(246, cy + 14, "Gulv", "end", sm);
    t += pil(cx, cy, cx, cy - R + 2, 1.1) + txt(cx + (start ? 8 : -8), cy - R / 2, "R", start ? "start" : "end", it) + pil(x + (start ? 18 : -18), cy, x + (start ? 18 : -18), y + 4, 1.1) + txt(x + (start ? 24 : -12), cy - 30, `3<tspan font-style="italic">R</tspan>/4`, "start", sm);
    t += `<rect x="${x - 6}" y="${y - 12}" width="12" height="11" fill="currentColor" transform="rotate(${start ? -41 : 41} ${x} ${y})"/>`;
    t += start ? pil(x - 2, y - 14, x + 22, y - 36, 1.6) + txt(x - 2, y - 32, "v<tspan baseline-shift=\"sub\" font-size=\"9\">0</tspan>", "end", it) : pil(x - 22, y - 34, x - 2, y - 14, 1.6) + txt(x - 26, y - 36, "v", "end", it);
    return svg(260, 134, t, start ? "En halvsirkelformet bane med radius R står på gulvet som en kuppel. En kloss på utsiden av banen, på venstre side i høyden 3R/4 over gulvet, sendes oppover med farten v0." : "Den samme banen. En annen kloss på høyre side, på vei ned, mister kontakten med banen i høyden 3R/4 over gulvet. Der har den farten v.");
  };
  const rodFig = svg(300, 90, `<circle cx="40" cy="45" r="28" fill="currentColor" fill-opacity=".35"/>` + txt(40, 84, "Stjerne", "middle", sm) + `<circle cx="270" cy="45" r="10" fill="currentColor" fill-opacity=".35"/>` + txt(270, 70, "Jorda", "middle", sm) +
    `<path d="${(() => { let d = ""; for (let i = 0; i <= 200; i++) { const x = 72 + i; const ph = 0.55 * i - 0.0011 * i * i; d += `${i ? "L" : "M"}${x} ${(45 - 8 * Math.sin(ph)).toFixed(1)} `; } return d; })()}" stroke-width="1.4"/>` + txt(95, 22, "kort λ", "middle", sm) + txt(235, 22, "lengre λ", "middle", sm),
    "Lys går fra en stjerne til jorda. Nær stjerna har lyset kort bølgelengde, og når det kommer fram til jorda, har det lengre bølgelengde.");
  udir("h2025", 2, { del: 1, kap: [KAP.mag, KAP.grav, KAP.sirkel], typer: ["forklaring"], temaer: ["magnetisk-kraft", "generell-relativitet", "loddrett-sirkel"] }, { tittel: "Strømleder i magnetfelt, generell relativitet og kloss på en kuppel", lag: () => ({
    tekst: "",
    deler: [
      { nr: "a1", figur: figA, ingress: `En strømleder med masse <i>m</i> og lengde <i>L</i> henger i to tilnærmet masseløse kobbertråder. Strømlederen er i et tilnærmet homogent magnetfelt med flukstetthet <i>B</i>. Retningen til magnetfeltet er vertikalt nedover. Når det går en strøm <i>I</i> gjennom strømlederen, får den et utslag mot høyre og blir hengende i ro slik at vinkelen mellom kobbertrådene og vertikalen er α.<figure class="opg-figur">${figA2}</figure>`,
        sp: "Tegn kreftene som virker på strømlederen når den henger i ro og det går en strøm <i>I</i> gjennom strømlederen.", forklar: true, poeng: 0.5, kap: KAP.mag,
        punkter: [["Tyngden G = mg ned, snorkraften S langs trådene og den magnetiske kraften F = ILB vannrett mot høyre", 0.5]],
        losning: ["På lederen virker tyngdekraften G = mg loddrett ned, snorkraften S langs trådene (skrått opp mot venstre) og den magnetiske kraften F<sub>B</sub> = ILB. Den magnetiske kraften står vinkelrett på det loddrette feltet og peker vannrett mot høyre."] },
      { nr: "a2", sp: "Går strømmen fra P til Q, eller fra Q til P, gjennom strømlederen? Se figuren.", forklar: true, poeng: 1, kap: KAP.mag,
        punkter: [["Den magnetiske kraften F = IL × B peker mot høyre, og B peker ned", 0.5], ["Høyrehåndsregelen gir strøm mot oss, altså fra Q til P", 0.5]],
        losning: ["Den magnetiske kraften F = IL × B peker mot høyre, og B peker loddrett ned.", "Høyrehåndsregelen gir at strømmen må gå mot oss, ut av papirplanet. Strømmen går fra Q til P."] },
      { nr: "a3", sp: "Bestem et uttrykk for den magnetiske flukstettheten <i>B</i>.", forklar: true, poeng: 1.5, kap: KAP.mag,
        punkter: [["Likevekt loddrett og vannrett: S cos α = mg og S sin α = ILB", 1], ["B = mg tan α / (IL)", 0.5]],
        losning: ["Lederen henger i ro, så kraftsummen er null.", "Loddrett: S cos α = mg. Vannrett: S sin α = ILB.", "Deler vi likningene på hverandre, får vi tan α = ILB/(mg), og B = mg tan α / (IL)."] },
      { nr: "b", sp: "Hva sier ekvivalensprinsippet i den generelle relativitetsteorien?", forklar: true, poeng: 1, kap: KAP.grav,
        punkter: [["Et homogent gravitasjonsfelt og en akselerert referanseramme er likeverdige: ingen lokale forsøk kan skille dem", 1]],
        losning: ["Ekvivalensprinsippet sier at et homogent gravitasjonsfelt og en akselerert referanseramme er likeverdige. Ingen forsøk i et lukket rom kan avgjøre om rommet står i ro i et gravitasjonsfelt med feltstyrke g, eller om det akselererer med a = g uten gravitasjon. (En følge er at tung og treg masse er det samme.)"] },
      { nr: "c", sp: "Lys sendes ut fra overflata på ei stjerne. På jorda mottar vi lyset fra stjerna. Massen til stjerna er mye større enn massen til jorda. Se bort fra alle andre gravitasjonsfelt enn feltene til stjerna og jorda. Se også bort fra bevegelsen til jorda og stjerna.<br>Lag en figur og forklar hva som skjer med lyset fra det forlater stjerna sin overflate, og til det observeres på jorda.", forklar: true, poeng: 2, kap: KAP.grav,
        punkter: [["Figur med stjerna, jorda og lyset som får lengre bølgelengde på veien", 0.5], ["Lyset mister energi på vei ut av gravitasjonsfeltet til stjerna. Farten er c, så frekvensen avtar og bølgelengden øker (gravitasjonell rødforskyvning)", 1], ["Lyset blir svakt blåforskjøvet inn mot jorda, men jorda har mye mindre masse, så samlet blir lyset rødforskjøvet", 0.5]],
        losning: [rodFig, "Lyset må «klatre» ut av det sterke gravitasjonsfeltet til stjerna. Det mister energi, men farten er hele tiden c, så energitapet viser seg som lavere frekvens (E = hf) og lengre bølgelengde. Lyset blir rødforskjøvet (gravitasjonell rødforskyvning).", "På vei inn mot jorda får lyset litt energi tilbake og blir svakt blåforskjøvet. Jorda har mye mindre masse enn stjerna, så denne effekten er mye mindre. Til sammen blir lyset vi observerer på jorda, rødforskjøvet.", "Forklart med klokker: klokker på overflata av stjerna går saktere enn klokker på jorda, så svingningene i lyset blir observert med lavere frekvens på jorda."] },
      { nr: "d1", figur: kuppel(true), ingress: "En halvsirkelformet bane med radius <i>R</i> står på et gulv. En kloss sendes oppover banen med startfarten <i>v</i><sub>0</sub>, slik at den akkurat mister kontakt med underlaget på toppen av banen.<br>Startposisjonen til klossen har en høyde 3<i>R</i>/4 over gulvet. Se bort fra friksjon og luftmotstand.",
        sp: "Bestem et uttrykk for startfarten <i>v</i><sub>0</sub>.", forklar: true, poeng: 2, kap: KAP.sirkel,
        punkter: [["På toppen er N = 0, så mg = mv²/R og v<sub>topp</sub>² = gR", 1], ["Energibevaring fra høyden 3R/4 til R: v₀² = gR + 2g · R/4, så v₀ = √(3gR/2)", 1]],
        losning: ["Klossen mister akkurat kontakten på toppen, så N = 0 der. Tyngden alene er sentripetalkraften: mg = mv<sub>topp</sub>²/R, så v<sub>topp</sub>² = gR.", "Energibevaring fra høyden 3R/4 til høyden R: ½mv₀² = ½mv<sub>topp</sub>² + mg(R − 3R/4).", "v₀² = gR + ½gR = 3gR/2, så v₀ = √(3gR/2)."] },
      { nr: "d2", figur: kuppel(false), ingress: "En annen kloss mister kontakt med banen når den er i en høyde 3<i>R</i>/4 over gulvet.",
        sp: "Hvor stor er farten <i>v</i> der klossen mister kontakt med banen?", forklar: true, poeng: 2, kap: KAP.sirkel,
        punkter: [["Vinkelen fra loddlinjen: cos θ = 3/4. Mot sentrum: mg cos θ − N = mv²/R", 1], ["Kontakten forsvinner når N = 0: v² = gR cos θ = 3gR/4, v = √(3gR/4) = ½√(3gR)", 1]],
        losning: ["Med vinkelen θ fra loddlinjen er høyden R cos θ = 3R/4, altså cos θ = 3/4.", "Mot sentrum gjelder mg cos θ − N = mv²/R. Kontakten forsvinner når N = 0.", "v² = gR cos θ = 3gR/4, så v = √(3gR/4) = ½√(3gR)."] },
    ],
  }) });
})();

// Oppgave 3 og 4
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, linje, ladning, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const g = 9.81;
  // 3) Trond kaster ballen fra høyden h
  const fig3 = svg(260, 150, linje(10, 140, 200, 140, 'stroke-width="4" stroke-opacity=".5"') + `<circle cx="60" cy="40" r="8" fill="currentColor"/>` + linje(60, 48, 60, 95, 'stroke-width="2"') + linje(60, 95, 48, 140, 'stroke-width="2"') + linje(60, 95, 72, 140, 'stroke-width="2"') + linje(60, 62, 84, 74, 'stroke-width="2"') +
    `<circle cx="88" cy="74" r="4"/>` + stiplet(92, 74, 220, 74) + pil(88, 74, 120, 52, 1.6) + `<path d="M112 74 A 24 24 0 0 0 108 61" stroke-width="1"/>` + txt(116, 66, "α", "start", it) + txt(124, 46, "v<tspan baseline-shift=\"sub\" font-size=\"9\">0</tspan>", "start", it) +
    pil(30, 107, 30, 76, 1.1) + pil(30, 107, 30, 138, 1.1) + txt(22, 107, "h", "end", it) + pil(88, 74, 88, 20, 1.1) + txt(94, 22, "y / m", "start", sm) + pil(200, 74, 226, 74, 1.1) + txt(230, 74, "x / m", "start", sm),
    "Trond kaster en ball fra høyden h over gulvet med startfarten v0 og utgangsvinkelen alfa over horisontalen.");
  // Posisjonen til isoporkula, avlest fra grafene i eksamenssettet (Δt = 1/30 s)
  const xs = [0, 0.105, 0.199, 0.289, 0.38, 0.463, 0.55, 0.633, 0.709, 0.788, 0.861, 0.933, 1.005, 1.067, 1.136, 1.186, 1.255, 1.313, 1.363];
  const ys = [0, 0.119, 0.223, 0.311, 0.375, 0.422, 0.463, 0.487, 0.498, 0.496, 0.482, 0.457, 0.416, 0.37, 0.306, 0.247, 0.16, 0.071];
  const graf = (data, maks, steg, navn, tekst) => {
    const X = (t) => 46 + t * 400, Y = (v) => 165 - (v / maks) * 145;
    let t = "";
    for (let k = 1; k <= 6; k++) t += linje(X(k / 10), Y(0), X(k / 10), Y(maks), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(k / 10), Y(0) + 13, (k / 10).toFixed(2).replace(".", ","), "middle", sm);
    for (let v = steg; v <= maks + 1e-9; v += steg) t += linje(X(0), Y(v), X(0.65), Y(v), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(0) - 5, Y(v), v.toFixed(2).replace(".", ","), "end", sm);
    t += pil(X(0), Y(0), X(0.68), Y(0), 1.2) + pil(X(0), Y(0), X(0), Y(maks) - 12, 1.2) + txt(X(0.68), Y(0) - 12, "t / s", "end", sm) + txt(X(0) + 6, Y(maks) - 10, navn, "start", sm);
    t += data.map((v, i) => `<circle cx="${X(i / 30).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3" fill="currentColor"/>`).join("");
    return svg(330, 190, t, tekst);
  };
  const grafX = graf(xs, 1.6, 0.2, "x / m", "Posisjonen til isoporkula i x-retning mot tid, med et punkt hvert trettidels sekund fra 0 til 0,60 s. Punktene ligger nesten på en rett linje fra 0 til omtrent 1,36 m, men avstanden mellom punktene minker litt mot slutten.");
  const grafY = graf(ys, 0.5, 0.1, "y / m", "Posisjonen til isoporkula i y-retning mot tid. Kula stiger fra 0 til et toppunkt på omtrent 0,50 m ved 0,27 s og faller så til omtrent 0,07 m ved 0,57 s. Grafen er ikke symmetrisk: den faller brattere enn den stiger.");
  const v0 = 5, al = 35 * Math.PI / 180, vx = v0 * Math.cos(al), vy = v0 * Math.sin(al), h = 1.5;
  const tl = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g;
  udir("h2025", 3, { del: 2, kap: [KAP.to], typer: ["data", "regning", "forklaring"], temaer: ["kast"] }, { tittel: "Skrått kast og luftmotstand", lag: () => ({
    tekst: "Trond kaster en ball på skrått med startfart <i>v</i><sub>0</sub> = 5,0 m/s. Startfarten danner utgangsvinkelen α = 35° med horisontalen. Starthøyden <i>h</i> = 1,50 m over gulvet. Se bort fra luftmotstand.", figur: fig3,
    deler: [
      { nr: "a", sp: "Hvor høyt over gulvet kommer ballen?", symbol: "y<sub>maks</sub>", svar: h + vy * vy / (2 * g), enhet: "m", sif: 2, poeng: 1.5, kap: KAP.to,
        losning: ["v<sub>0y</sub> = v₀ sin α = 5,0 m/s · sin 35° = 2,87 m/s. I toppunktet er v<sub>y</sub> = 0.", "Stigningen over utgangspunktet er v<sub>0y</sub>²/(2g) = (2,87 m/s)² / (2 · 9,81 m/s²) = 0,42 m.", "y<sub>maks</sub> = 1,50 m + 0,42 m = 1,9 m."],
        feil: [[vy * vy / (2 * g), "Det er hvor mye ballen stiger. Legg til starthøyden 1,50 m."], [h + v0 * v0 / (2 * g), "Bare den loddrette komponenten av startfarten, v₀ sin α, avgjør hvor høyt ballen stiger."]] },
      { nr: "b", sp: "Hvor langt har ballen beveget seg i horisontal retning når den treffer gulvet?", symbol: "x", svar: vx * tl, enhet: "m", sif: 2, poeng: 1.5, kap: KAP.to,
        losning: ["Ballen treffer gulvet når y = h + v<sub>0y</sub>t − ½gt² = 0.", "t = (v<sub>0y</sub> + √(v<sub>0y</sub>² + 2gh))/g = (2,87 + √(2,87² + 2 · 9,81 · 1,50))/9,81 s = 0,918 s.", "x = v<sub>0x</sub>t = 4,10 m/s · 0,918 s = 3,8 m."],
        feil: [[2 * vx * vy / g, "Det er kastlengden når ballen lander i samme høyde som den ble kastet fra. Her lander den 1,50 m lavere."], [vx * Math.sqrt(2 * h / g), "Ballen har også en loddrett startfart oppover. Løs h + v<sub>0y</sub>t − ½gt² = 0."]] },
      { nr: "c", ingress: "Noen fysikkelever vil undersøke om det er rimelig å se bort fra luftmotstanden når ei isoporkule kastes på skrå. De filmer bevegelsen til isoporkula og måler kulas posisjon ved ulike tidspunkter. Grafene viser isoporkulas posisjon i <i>x</i>- og <i>y</i>-retning som funksjon av tid." + grafX + grafY,
        sp: "Bruk begge grafene til å argumentere for at luftmotstanden har en påvirkning på isoporkula. Du trenger ikke gjøre regresjon eller beregninger her.", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["x-retning: uten luftmotstand er v<sub>x</sub> konstant og x(t) en rett linje. Her minker avstanden mellom punktene, så v<sub>x</sub> avtar", 0.75], ["y-retning: uten luftmotstand er y(t) symmetrisk om toppunktet. Her tar det lengre tid ned enn opp", 0.75]],
        losning: ["<b>x-retning:</b> Uten luftmotstand er farten i x-retning konstant, og x(t) blir en rett linje. Grafen krummer svakt: avstanden mellom punktene minker fra om lag 0,10 m i starten til om lag 0,05 m på slutten. Den vannrette farten avtar, og det må skyldes en kraft mot bevegelsen, altså luftmotstand.", "<b>y-retning:</b> Uten luftmotstand er y(t) en symmetrisk parabel om toppunktet. Her når kula toppen etter om lag 0,27 s, men bruker lengre tid ned igjen til samme høyde. På vei opp virker luftmotstanden nedover sammen med tyngden, så kula bremses raskere enn med g. På vei ned virker den oppover, så akselerasjonen blir mindre enn g."] },
      { nr: "d", sp: "Bruk grafene til å bestemme en verdi for størrelsen til startfarten.", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Startfarten i x- og y-retning fra stigningstallet til tangentene (eller de første punktene) i t = 0: v<sub>0x</sub> ≈ 2,8 m/s og v<sub>0y</sub> ≈ 4 m/s", 1], ["v₀ = √(v<sub>0x</sub>² + v<sub>0y</sub>²) ≈ 4,9 m/s (svar mellom 4,5 og 5,0 m/s er rimelige)", 0.5]],
        losning: ["Startfarten i hver retning er stigningstallet til tangenten i t = 0. Punktene kommer med Δt = 1/30 s.", "x(t) er nesten rett i starten: etter 4 intervaller (0,133 s) er x ≈ 0,38 m, så v<sub>0x</sub> ≈ 0,38 m / 0,133 s ≈ 2,8 m/s.", "y(t) krummer kraftig. Det første intervallet gir middelfarten 0,12 m / 0,033 s ≈ 3,6 m/s midt i intervallet. Farten i t = 0 er litt større, og en tangent i origo gir v<sub>0y</sub> ≈ 4 m/s.", "v₀ = √(2,8² + 4,0²) m/s ≈ 4,9 m/s. Svar mellom 4,5 og 5,0 m/s er rimelige, avhengig av hvordan tangentene tegnes."] },
    ],
  }) });

  // Oppgave 4: elektronkanon og proton
  const fig4 = svg(160, 110, linje(50, 10, 50, 100, 'stroke-width="5"') + linje(110, 10, 110, 100, 'stroke-width="5"') + txt(40, 12, "−", "end") + txt(120, 12, "+", "start") + stiplet(54, 55, 106, 55) + `<circle cx="110" cy="55" r="3.5" fill="currentColor"/>` + pil(114, 55, 146, 55, 1.6) + txt(130, 42, "v", "middle", it),
    "En elektronkanon: to loddrette plater, den negative til venstre og den positive til høyre. Elektronet akselereres fra ro ved den negative plata og passerer den positive plata med farten v.");
  const e = 1.602e-19, me = 9.109e-31, mp = 1.673e-27, c = 3e8, U6 = 6000, hh = 6.63e-34;
  const gam = 1 + e * U6 / (me * c * c), p = Math.sqrt(2 * mp * e * U6), lam = hh / p;
  udir("h2025", 4, { del: 2, kap: [KAP.el, KAP.rel, KAP.kvant], typer: ["regning"], temaer: ["homogent-felt", "relativistisk-energi", "de-broglie", "uskarphet"] }, { tittel: "Elektronkanon og proton", lag: () => ({
    tekst: "Et elektron blir akselerert fra ro i et homogent elektrisk felt i en elektronkanon. Spenningen mellom platene er 6000 V.", figur: fig4,
    deler: [
      { nr: "a1", sp: "Regn ut farten <i>v</i> til elektronet når det passerer den positive plata, dersom vi regner klassisk.", symbol: "v", svar: Math.sqrt(2 * e * U6 / me), enhet: "m/s", sif: 3, poeng: 1, kap: KAP.el,
        losning: ["Arbeidet det elektriske feltet gjør, blir kinetisk energi: eU = ½m<sub>e</sub>v².", "v = √(2eU/m<sub>e</sub>) = √(2 · 1,602 · 10⁻¹⁹ · 6000 / 9,109 · 10⁻³¹) m/s = 4,59 · 10⁷ m/s."],
        feil: [[Math.sqrt(2 * e * U6 / mp), "Bruk massen til elektronet, 9,109 · 10⁻³¹ kg."], [Math.sqrt(e * U6 / me), "Kinetisk energi er ½mv², så v = √(2eU/m)."]] },
      { nr: "a2", sp: "Regn ut farten til elektronet når det passerer den positive plata, dersom vi regner relativistisk. Du kan bruke formelen <i>E</i><sub>k</sub> = (γ − 1)<i>mc</i>².", symbol: "v", svar: c * Math.sqrt(1 - 1 / gam ** 2), enhet: "m/s", sif: 3, poeng: 1.5, kap: KAP.rel,
        losning: ["E<sub>k</sub> = eU = (γ − 1)m<sub>e</sub>c² gir γ = 1 + eU/(m<sub>e</sub>c²) = 1 + 1,602 · 10⁻¹⁹ · 6000 / (9,109 · 10⁻³¹ · (3,00 · 10⁸)²) = 1,01172.", "v = c√(1 − 1/γ²) = 3,00 · 10⁸ m/s · √(1 − 1/1,01172²) = 4,55 · 10⁷ m/s.", "Farten er om lag 15 % av lysfarten, så den klassiske beregningen gir en fart som er om lag 1 % for høy."],
        feil: [[c * Math.sqrt(1 - 1 / gam), "Husk å kvadrere γ: v = c√(1 − 1/γ²)."]] },
      { nr: "b", ingress: "<b>Et proton</b> blir akselerert fra ro i et homogent elektrisk felt av en spenning på 6000 V.", sp: "Regn ut de Broglie-bølgelengden til protonet etter at det har passert det elektriske feltet.", symbol: "λ", svar: lam, enhet: "m", sif: 3, poeng: 1.5, kap: KAP.kvant,
        losning: ["Protonet er så tungt at vi kan regne klassisk: p = √(2m<sub>p</sub>E<sub>k</sub>) = √(2m<sub>p</sub>eU) = √(2 · 1,673 · 10⁻²⁷ · 1,602 · 10⁻¹⁹ · 6000) kg m/s = 1,79 · 10⁻²¹ kg m/s.", "λ = h/p = 6,63 · 10⁻³⁴ J s / 1,79 · 10⁻²¹ kg m/s = 3,70 · 10⁻¹³ m."],
        feil: [[hh / Math.sqrt(2 * me * e * U6), "Det er bølgelengden til elektronet. Bruk massen til protonet."]] },
      { nr: "c", ingress: "Vi antar at uskarpheten i posisjonen til protonet er lik de Broglie-bølgelengden til protonet i oppgave b.", sp: "Bestem den minste mulige uskarpheten i bevegelsesmengden til protonet.", symbol: "Δp", svar: hh / (4 * Math.PI * lam), enhet: "kg m/s", sif: 3, poeng: 1, kap: KAP.kvant,
        losning: ["Uskarphetsrelasjonen: Δx · Δp ≥ h/(4π). Med Δx = λ:", "Δp ≥ h/(4πλ) = p/(4π) = 1,79 · 10⁻²¹ kg m/s / (4π) = 1,43 · 10⁻²² kg m/s."],
        feil: [[hh / lam, "Uskarphetsrelasjonen er Δx · Δp ≥ h/(4π)."], [hh / (2 * Math.PI * lam), "Uskarphetsrelasjonen er Δx · Δp ≥ h/(4π), ikke h/(2π)."]] },
    ],
  }) });
})();

// Oppgave 5, 6 og 7
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kode, linje, kryss, ladning, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const G = 6.67e-11, M = 2.6e26, R = 2.3e7, d = 5.5e7, rP = R + d, m = 1.5e23, s = 1e7, r = 1.2e5;
  // 5) Planet, punktet P og månen
  const planet = (maane) => {
    let t = `<circle cx="50" cy="55" r="42" fill="currentColor" fill-opacity=".3"/>` + linje(50, 55, 22, 24, 'stroke-width="1"') + txt(30, 46, "R", "end", it) + txt(50, 6, "M", "middle", it) + stiplet(50, 55, 270, 55) + `<circle cx="270" cy="55" r="3" fill="currentColor"/>` + txt(276, 46, "P", "start");
    t += pil(160, 100, 93, 100, 1.1) + pil(160, 100, 268, 100, 1.1) + linje(92, 94, 92, 106) + linje(270, 94, 270, 106) + txt(180, 112, "d", "middle", it);
    if (maane) t += `<circle cx="200" cy="55" r="9" fill="currentColor" fill-opacity=".45"/>` + txt(200, 38, "m", "middle", it) + pil(235, 78, 201, 78, 1.1) + pil(235, 78, 268, 78, 1.1) + txt(235, 90, "s", "middle", it);
    return svg(290, 120, t, maane ? "Den samme planeten med en måne med masse m på linja mellom planeten og P. Avstanden fra P til sentrum av månen er s. Figuren er ikke i riktig størrelsesforhold." : "En planet med masse M og radius R. Punktet P ligger avstanden d fra overflata til planeten.");
  };
  const vs = Math.sqrt(9800 ** 2 + 2 * G * M * (1 / R - 1 / rP));
  const fall = (medMaane) => { let v = 0, t = 0, x = 0; const dt = 0.1; while (s - x > r) { v += (G * (medMaane ? m : 0) / (s - x) ** 2 + G * M / (rP - x) ** 2) * dt; x += v * dt; t += dt; } return t; };
  udir("h2025", 5, { del: 2, kap: [KAP.grav], typer: ["regning", "programmering"], temaer: ["gravitasjonsloven", "gravitasjonsenergi"] }, { tittel: "Planet og måne", lag: () => ({
    tekst: "En planet uten atmosfære har masse <i>M</i> = 2,60 · 10²⁶ kg og radius <i>R</i> = 2,30 · 10⁷ m. Et punkt P er en avstand <i>d</i> = 5,50 · 10⁷ m fra overflata til planeten. Se bort fra alle andre felt enn planeten sitt gravitasjonsfelt i oppgave a og b. Se bort fra luftmotstand i hele oppgaven.", figur: planet(false),
    deler: [
      { nr: "a", sp: "Hvor stor er gravitasjonsfeltstyrken i punktet P?", symbol: "g<sub>P</sub>", svar: G * M / rP ** 2, enhet: "m/s²", sif: 3, poeng: 1, kap: KAP.grav,
        losning: ["Avstanden fra sentrum av planeten til P er r<sub>P</sub> = R + d = 7,80 · 10⁷ m.", "g<sub>P</sub> = γM/r<sub>P</sub>² = 6,67 · 10⁻¹¹ · 2,60 · 10²⁶ / (7,80 · 10⁷)² N/kg = 2,85 N/kg."],
        feil: [[G * M / d ** 2, "Avstanden skal måles fra sentrum av planeten: r = R + d."]] },
      { nr: "b", ingress: "En gjenstand faller rett mot sentrum av planeten. I fallet passerer den punktet P med farten 9,80 km/s.", sp: "Bestem hvor stor fart gjenstanden treffer overflata på planeten med.", symbol: "v", svar: vs, enhet: "m/s", sif: 2, poeng: 2, kap: KAP.grav,
        losning: ["Uten atmosfære er den mekaniske energien bevart: ½v<sub>P</sub>² − γM/r<sub>P</sub> = ½v² − γM/R.", "v = √(v<sub>P</sub>² + 2γM(1/R − 1/r<sub>P</sub>)) = √(9800² + 2 · 6,67 · 10⁻¹¹ · 2,60 · 10²⁶ · (1/2,30 · 10⁷ − 1/7,80 · 10⁷)) m/s = 3,4 · 10⁴ m/s (34 km/s)."],
        feil: [[Math.sqrt(2 * G * M * (1 / R - 1 / rP)), "Gjenstanden har allerede farten 9,80 km/s i P. Ta med den kinetiske energien der."], [Math.sqrt(9800 ** 2 + 2 * G * M * (1 / R - 1 / d)), "Avstanden fra sentrum av planeten til P er R + d, ikke d."]] },
      { nr: "c", figur: planet(true), ingress: "I et annet tilfelle er det en måne på linja mellom sentrum av planeten og punktet P. Månen har masse <i>m</i> = 1,50 · 10²³ kg og radius <i>r</i> = 1,20 · 10⁵ m. Avstanden fra punktet P til sentrum av månen <i>s</i> = 1,00 · 10⁷ m. Se bort fra alle andre felt enn planeten og månen sitt gravitasjonsfelt i oppgave c.<br>En gjenstand slippes fra ro i punktet P. Se bort fra bevegelsen til planeten og månen." + kode(["gamma = 6.67E-11", "M = 2.60E26", "m = 1.50E23", "v = 0", "t = 0", "⋮", "dt = 0.01", "while ... :", "", "print(t)"]),
        sp: "Hvor lang tid tar det før gjenstanden treffer månen? Du kan ta utgangspunkt i koden over.", symbol: "t", svar: fall(true), enhet: "s", sif: 2, poeng: 3, kap: KAP.grav,
        losning: ["Månen ligger mellom P og planeten, så begge gravitasjonskreftene trekker gjenstanden samme vei. Etter strekningen x fra P er avstanden til sentrum av månen s − x og til sentrum av planeten r<sub>P</sub> − x:", "a = γm/(s − x)² + γM/(r<sub>P</sub> − x)². Gjenstanden treffer månen når s − x = r.", kode(["gamma = 6.67E-11", "M = 2.60E26      # planeten", "m = 1.50E23      # månen", "R = 2.30E7", "rP = R + 5.50E7  # fra sentrum av planeten til P", "s = 1.00E7       # fra P til sentrum av månen", "r = 1.20E5       # radius til månen", "v = 0", "t = 0", "x = 0            # strekning fra P", "dt = 0.01", "", "while s - x > r:", "    a = gamma*m/(s - x)**2 + gamma*M/(rP - x)**2", "    v = v + a*dt", "    x = x + v*dt", "    t = t + dt", "print(t)"]), "Programmet gir t ≈ 2,48 · 10³ s, altså 2,5 · 10³ s (om lag 41 minutter)."],
        feil: [[fall(false), "Månen trekker også i gjenstanden. Ta med begge gravitasjonskreftene."]] },
    ],
  }) });

  // 6) Proton mellom plater
  const e = 1.602e-19, mp = 1.673e-27, E = 300, v0 = 1e5, y = 0.041;
  const ap = e * E / mp, t6 = Math.sqrt(2 * y / ap);
  const plater6 = (bane, navn) => svg(370, 120, `<rect x="40" y="10" width="240" height="4" fill="currentColor" fill-opacity=".55" stroke="none"/><rect x="40" y="96" width="240" height="4" fill="currentColor" fill-opacity=".55" stroke="none"/>` +
    `<circle cx="40" cy="55" r="4" fill="currentColor"/>` + pil(44, 55, 96, 55, 1.6) + txt(72, 44, "v<tspan baseline-shift=\"sub\" font-size=\"9\">0</tspan>", "middle", it) + `<path d="${bane}" stroke-dasharray="5 4" stroke-width="1.2"/>` +
    (bane.includes("Q 150") ? pil(296, 50, 296, 14, 1) + pil(296, 50, 296, 96, 1) + txt(302, 55, "8,20 cm", "start", sm) + stiplet(100, 55, 140, 55) + pil(115, 112, 42, 112, 1.1) + pil(115, 112, 188, 112, 1.1) + txt(115, 104, "x<tspan baseline-shift=\"sub\" font-size=\"9\">1</tspan>", "middle", it) : pil(160, 112, 42, 112, 1.1) + pil(160, 112, 278, 112, 1.1) + txt(160, 104, "x<tspan baseline-shift=\"sub\" font-size=\"9\">2</tspan>", "middle", it)), navn);
  const fig6a = plater6("M44 55 Q 150 55 188 96", "To vannrette plater med avstanden 8,20 cm. Et proton kommer inn midt mellom platene med farten v0 i x-retning og bøyer av ned mot den nederste plata, som det treffer etter den vannrette strekningen x1.");
  const fig6d = plater6("M44 55 Q 200 58 278 96", "Med både elektrisk felt og magnetfelt bøyer protonet av mye slakere og treffer den nederste plata etter den lengre strekningen x2.");
  udir("h2025", 6, { del: 2, kap: [KAP.el, KAP.mag], typer: ["regning", "forklaring"], temaer: ["homogent-felt", "magnetisk-kraft"] }, { tittel: "Proton mellom plater", lag: () => ({
    tekst: "Et proton har en startfart <i>v</i><sub>0</sub> = 1,00 · 10⁵ m/s i <i>x</i>-retning når det kommer inn midt mellom to horisontale plater. Det er et elektrisk felt med feltstyrken <i>E</i> = 300 V/m mellom platene. Se lengdemål i figuren. Se bort fra gravitasjonsfeltet.", figur: fig6a,
    deler: [
      { nr: "a", sp: "Bestem hvor lang tid det tar før protonet treffer den nederste plata.", symbol: "t", svar: t6, enhet: "s", sif: 3, poeng: 2, kap: KAP.el,
        losning: ["a = eE/m<sub>p</sub> = 1,602 · 10⁻¹⁹ · 300 / 1,673 · 10⁻²⁷ m/s² = 2,87 · 10¹⁰ m/s².", "Protonet starter midt mellom platene, så det faller y = 8,20 cm / 2 = 4,10 cm. Loddrett: y = ½at².", "t = √(2y/a) = √(2 · 0,0410 / 2,87 · 10¹⁰) s = 1,69 · 10⁻⁶ s."],
        feil: [[Math.sqrt(2 * 0.082 / ap), "Protonet starter midt mellom platene, så det faller bare halve plateavstanden, 4,10 cm."]] },
      { nr: "b", sp: "Hvor langt <i>x</i><sub>1</sub> har protonet beveget seg i horisontal retning når det treffer den nederste plata?", symbol: "x<sub>1</sub>", svar: v0 * t6, enhet: "m", sif: 3, poeng: 1, kap: KAP.el,
        losning: ["Farten i x-retning er konstant: x₁ = v₀t = 1,00 · 10⁵ m/s · 1,69 · 10⁻⁶ s = 0,169 m."],
        feil: [[v0 * Math.sqrt(2 * 0.082 / ap), "Bruk tida fra a, der protonet faller halve plateavstanden."]] },
      { nr: "c1", ingress: "Et nytt proton sendes inn mellom platene. Farten er like stor og har samme retning som farten til det første protonet. I tillegg til det elektriske feltet med feltstyrke <i>E</i> er det nå også et homogent magnetfelt med flukstetthet <i>B</i> i området mellom platene.",
        sp: "Hvilken retning har det magnetiske feltet hvis protonet går rett fram i <i>x</i>-retning?", forklar: true, poeng: 1, kap: KAP.mag,
        punkter: [["Den elektriske kraften peker ned, så den magnetiske kraften må peke opp", 0.5], ["F = ev × B med v mot høyre gir B inn i papirplanet", 0.5]],
        losning: ["Den elektriske kraften peker nedover (protonet bøyes ned), så den magnetiske kraften må peke oppover.", "Med F = ev × B og v i x-retning gir høyrehåndsregelen at B peker inn i papirplanet."] },
      { nr: "c2", sp: "Vis at protonet går rett fram dersom <i>B</i> = 3,00 mT.", forklar: true, poeng: 1, kap: KAP.mag,
        punkter: [["Rett fram når kreftene er like store: evB = eE", 0.5], ["B = E/v₀ = 300 V/m / 1,00 · 10⁵ m/s = 3,00 · 10⁻³ T", 0.5]],
        losning: ["Protonet går rett fram når den magnetiske og den elektriske kraften er like store: evB = eE.", "B = E/v₀ = 300 V/m / 1,00 · 10⁵ m/s = 3,00 · 10⁻³ T = 3,00 mT."] },
      { nr: "d", figur: fig6d, ingress: "Hvis magnetfeltet peker i samme retning som i oppgave c1 og har feltstyrke <i>B</i> = 2,00 mT, beveger protonet seg en avstand <i>x</i><sub>2</sub> i horisontal retning før det treffer den nederste plata.",
        sp: "Bestem hvor stor fart protonet treffer den nederste plata med.", symbol: "v", svar: Math.sqrt(v0 ** 2 + 2 * e * E * y / mp), enhet: "m/s", sif: 3, poeng: 2, kap: KAP.mag,
        losning: ["Den magnetiske kraften står alltid vinkelrett på farten og gjør ikke arbeid. Bare den elektriske kraften gjør arbeid, og det avhenger bare av hvor langt protonet flytter seg langs feltet, Δy = 0,0410 m.", "½m<sub>p</sub>v² = ½m<sub>p</sub>v₀² + eEΔy.", "v = √(v₀² + 2eEΔy/m<sub>p</sub>) = √((1,00 · 10⁵)² + 2 · 1,602 · 10⁻¹⁹ · 300 · 0,0410 / 1,673 · 10⁻²⁷) m/s = 1,11 · 10⁵ m/s.", "Farten blir den samme som uten magnetfelt. Magnetfeltet endrer bare banen (og x₂), ikke farten."],
        feil: [[v0, "Den magnetiske kraften gjør ikke arbeid, men den elektriske kraften gjør det. Protonet får mer kinetisk energi."], [Math.sqrt(v0 ** 2 + 2 * e * E * 0.082 / mp), "Protonet faller bare halve plateavstanden, 4,10 cm."]] },
    ],
  }) });

  // 7) Magneter og bølgekraftverk
  const magnet = (x, y, opp, nede) => `<rect x="${x}" y="${y}" width="60" height="12" fill="currentColor" fill-opacity="${opp === "N" ? ".55" : ".12"}"/><rect x="${x}" y="${y + 12}" width="60" height="12" fill="currentColor" fill-opacity="${nede === "N" ? ".55" : ".12"}"/>` + txt(x + 30, y + 7, opp, "middle", 'font-size="10"') + txt(x + 30, y + 19, nede, "middle", 'font-size="10"');
  const fig7a = svg(120, 110, magnet(30, 10, "S", "N") + magnet(30, 66, "N", "S") + txt(60, 104, "Sett fra siden", "middle", sm), "To magneter sett fra siden. Den øverste har sørpolen opp og nordpolen ned, den nederste har nordpolen opp og sørpolen ned. Nordpolene vender mot hverandre.");
  const spoleFig = (() => {
    let t = magnet(60, 14, "S", "N") + magnet(60, 70, "N", "S") + `<rect x="86" y="38" width="8" height="32" fill="currentColor"/>` + pil(14, 30, 14, 70, 1.4);
    for (let x = 134; x <= 154; x += 5) t += `<ellipse cx="${x}" cy="56" rx="3" ry="14" stroke-width="1.4"/>`;
    t += linje(144, 70, 144, 110, 'stroke-width="1.4"') + stiplet(158, 56, 210, 56) + pil(206, 56, 216, 56, 1) + txt(220, 56, "Akse", "start", sm) + txt(144, 30, "Spole", "middle", sm) + txt(82, 54, "Stang", "end", sm);
    return svg(260, 115, t, "Magnetene er festet til hver sin ende av ei loddrett stang med nordpolene mot hverandre. En spole med vannrett akse står på et stativ like til høyre for området midt mellom magnetene. Magnetene slippes og faller.");
  })();
  const kraftverk = (() => {
    let t = `<path d="M10 40 Q 50 10 90 40 T 170 40 T 250 40" stroke-width="2.4"/>` + `<rect x="105" y="22" width="50" height="20" fill="currentColor" fill-opacity=".3"/>` + txt(130, 14, "Flytelegeme", "middle", sm) + linje(130, 42, 130, 170, 'stroke-width="5"') + txt(140, 100, "Stang", "start", sm) + pil(150, 60, 150, 90, 1) + pil(150, 75, 150, 46, 1);
    t += magnet(100, 140, "S", "N") + magnet(100, 190, "N", "S") + `<rect x="40" y="130" width="40" height="110" fill="currentColor" fill-opacity=".12" stroke="none"/><rect x="180" y="130" width="40" height="110" fill="currentColor" fill-opacity=".12" stroke="none"/>`;
    for (const x0 of [62, 182]) for (let k = 0; k < 4; k++) t += `<ellipse cx="${x0 + k * 5}" cy="176" rx="3" ry="14" stroke-width="1.4"/>`;
    t += linje(20, 242, 240, 242, 'stroke-width="3" stroke-opacity=".5"') + txt(236, 254, "Havbunn", "end", sm) + txt(130, 266, "Spolene er i ro og festet til havbunnen.", "middle", sm);
    return svg(260, 272, t, "Et bølgekraftverk: et flytelegeme på bølgene er festet til ei stang som går ned til to magneter med nordpolene mot hverandre. Magnetene beveger seg opp og ned mellom to spoler som står i ro på søyler på havbunnen.");
  })();
  const feltLos = svg(200, 170, magnet(70, 10, "S", "N") + magnet(70, 136, "N", "S") + `<circle cx="100" cy="85" r="2.5" fill="currentColor"/>` + txt(108, 88, "B = 0", "start", sm) +
    [[85, 1], [100, 1], [115, 1]].map(([x]) => { const s1 = x < 100 ? -1 : x > 100 ? 1 : 0; return `<path d="M${x} 34 Q ${x + s1 * 10} 60 ${100 + (s1 || 1) * 90} ${s1 ? 66 : 74}" stroke-width="1.2"/><path d="M${x} 136 Q ${x + s1 * 10} 110 ${100 + (s1 || -1) * 90} ${s1 ? 104 : 96}" stroke-width="1.2"/>`; }).join("") +
    pil(170, 68, 186, 68, 1.2) + pil(30, 68, 14, 68, 1.2) + pil(170, 102, 186, 102, 1.2) + pil(30, 102, 14, 102, 1.2),
    "Feltlinjene går ut fra de to nordpolene, bøyer av og går vannrett ut til sidene midt mellom magnetene. Midt mellom magnetene er feltet null.");
  udir("h2025", 7, { del: 2, kap: [KAP.mag, KAP.ind], typer: ["forklaring"], temaer: ["induksjon", "generator-transformator"] }, { tittel: "Magneter og bølgekraftverk", lag: () => ({
    tekst: "To sylinderformede magneter ligger med nordpolene vendt mot hverandre.", figur: fig7a,
    deler: [
      { nr: "a", sp: "Ta utgangspunkt i figuren og tegn det samlede feltet fra de to magnetene i området mellom dem og rundt dem.", forklar: true, poeng: 1, kap: KAP.mag,
        punkter: [["Feltlinjene går ut fra nordpolene og inn i sørpolene, og de krysser ikke hverandre", 0.5], ["Mellom magnetene bøyer feltlinjene av og går ut til sidene, og midt mellom dem er feltet null", 0.5]],
        losning: [feltLos, "Feltlinjene går ut fra nordpolene og inn i sørpolene, og de krysser aldri hverandre. Mellom magnetene skyver feltlinjene fra de to nordpolene hverandre til side og bøyer av utover, til venstre og høyre. Midt mellom magnetene er det et punkt der feltet er null."] },
      { nr: "b", figur: spoleFig, ingress: "Figuren viser ei stang som er festet mellom de to magnetene. Stanga påvirker ikke magnetfeltet. En spole er festet til et stativ og plasseres ved siden av magnetene. Spoleplanet er vinkelrett på papirplanet. Magnetene slippes fra posisjonen vist i figuren.",
        sp: "Lag en hensiktsmessig figur og gjør rede for strømretningen i spolen like etter at den er sluppet fra posisjonen vist i figuren.", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Ved spolen peker feltet vannrett mot høyre, og fluksen gjennom spolen er størst når spolen er midt mellom magnetene. Når magnetene faller, minker fluksen", 0.5], ["Etter Lenz' lov gir den induserte strømmen et felt mot høyre i spolen: mot klokka sett fra høyre ende langs aksen", 0.5]],
        losning: ["Spolen er ved siden av området midt mellom magnetene. Der peker feltet vannrett ut fra magnetene, mot høyre gjennom spolen. Fluksen mot høyre gjennom spolen er størst når spolen er midt mellom magnetene.", "Når magnetene faller, flytter området med sterkt vannrett felt seg nedover og bort fra spolen, og fluksen mot høyre minker.", "Etter Lenz' lov går det da en indusert strøm som gir et felt mot høyre inne i spolen. Sett fra høyre ende av spolen (langs aksen, mot magnetene) går strømmen mot klokka."] },
      { nr: "c", figur: kraftverk, ingress: "Figuren viser prinsippet til et bølgekraftverk.", sp: "Beskriv hvordan bølgekraftverket henter energi fra bølgene.", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Flytelegemet drar magnetene opp og ned forbi spolene, så fluksen gjennom spolene endrer seg og det induseres en (veksel)spenning (Faradays lov)", 0.5], ["Den induserte strømmen motvirker bevegelsen (Lenz' lov), så bølgene gjør arbeid, og mekanisk energi blir til elektrisk energi", 0.5]],
        losning: ["Flytelegemet følger bølgene opp og ned og drar med seg stanga og magnetene. Magnetene beveger seg forbi spolene, og fluksen gjennom spolene endrer seg hele tiden. Etter Faradays lov induseres det en vekselspenning, og når spolene er koblet til en krets, går det strøm.", "De induserte strømmene gir krefter som motvirker bevegelsen (Lenz' lov). Bølgene må derfor gjøre arbeid på flytelegemet, og mekanisk energi fra bølgene blir omdannet til elektrisk energi."] },
      { nr: "d", sp: "Vurder om det vil hentes ut mer eller mindre energi dersom den øverste magneten blir montert med sørpolen nederst.", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Med nord mot sør går feltet stort sett loddrett mellom magnetene, så det blir lite vannrett fluks gjennom spolene", 0.5], ["Fluksendringen og den induserte spenningen blir mindre, så det hentes ut mindre energi", 0.5]],
        losning: ["Da vender en nordpol og en sørpol mot hverandre. Feltlinjene går stort sett rett fra nordpolen på den nederste magneten opp til sørpolen på den øverste, loddrett mellom dem. Spolene har vannrett akse, så det blir lite fluks gjennom dem.", "Med to nordpoler mot hverandre presses feltet ut til sidene, slik at det blir sterkt og vannrett nettopp der spolene er. Med motsatte poler blir fluksendringen gjennom spolene mye mindre, den induserte spenningen blir mindre, og det hentes ut mindre energi."] },
    ],
  }) });
})();
