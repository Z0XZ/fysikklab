// Eksamen i Fysikk 2 (REA3039) våren 2024, fra Utdanningsdirektoratet. Se js/oppgaver/eksamen-udir.js.
// Settet har ikke poeng. Poengfordelingen her er fysikklab.no sin.
// Oppgave 1, a–j
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, fm, br, rot, kode, linje, ladning, svg, txt, pil, kule, stiplet } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const vegg = (x, y1, y2) => `<rect x="${x - 4}" y="${y1}" width="8" height="${y2 - y1}" fill="currentColor" fill-opacity=".45" stroke="none"/>`;
  // b) Kule mellom to vegger
  const figB = svg(200, 140, vegg(30, 5, 135) + vegg(170, 5, 135) + linje(34, 15, 112, 90, 'stroke-width="1.4"') + linje(112, 90, 166, 90, 'stroke-width="1.4"') + kule(112, 90, 7) +
    txt(80, 44, sub("S", "1"), "start", it) + txt(140, 104, sub("S", "2"), "middle", it) + txt(122, 76, "m", "start", it),
    "Ei kule med masse m henger mellom to loddrette vegger. Snor 1 går skrått opp mot venstre til den venstre veggen, og snor 2 går vannrett til den høyre veggen.");
  // c) Golfball slått vannrett fra en forhøyning mot hullet
  const figC = (() => {
    let t = `<path d="M20 40 L 60 40 C 85 40 85 110 120 110 L 330 110" stroke-width="2"/>` + `<path d="M60 40 Q 200 40 300 110" stroke-width="1" stroke-dasharray="4 4"/>` + `<circle cx="60" cy="36" r="4" fill="currentColor" fill-opacity=".25"/>` +
      pil(62, 22, 96, 22, 1.4) + txt(78, 10, sub("v", "0"), "middle", it) + linje(300, 110, 300, 72, 'stroke-width="1.2"') + `<polygon points="300,72 314,78 300,84" fill="currentColor"/>` +
      stiplet(60, 40, 60, 126) + stiplet(60, 126, 300, 126) + pil(40, 75, 40, 42, 1) + pil(40, 75, 40, 108, 1) + txt(34, 75, "5,0 m", "end", sm) + pil(180, 134, 62, 134, 1) + pil(180, 134, 298, 134, 1) + txt(180, 146, "20 m", "middle", sm);
    return svg(340, 152, t, "En golfball ligger på kanten av en forhøyning 5,0 meter over den flate delen av banen og slås vannrett med farten v0. Hullet med flagget ligger 20 meter lenger bort i vannrett retning. Den stiplede kastbanen ender i hullet.");
  })();
  // d) Kloss i en halvsirkel
  const figD = svg(210, 120, `<path d="M15 15 A 90 90 0 0 0 195 15" stroke-width="2"/>` + `<rect x="14" y="6" width="10" height="9" fill="currentColor" fill-opacity=".5"/>` + `<rect x="100" y="95" width="10" height="9" fill="currentColor"/>` +
    linje(105, 15, 168, 78, 'stroke-width="1"') + txt(144, 42, "r", "start", it),
    "En halvsirkel med radius r står loddrett med åpningen opp. En kloss slippes fra kanten øverst til venstre og glir ned til det laveste punktet.");
  // f) Gjenstand som slippes avstanden r fra sentrum av jorda
  const figF = svg(200, 140, `<circle cx="50" cy="100" r="30" fill="currentColor" fill-opacity=".12"/>` + stiplet(50, 100, 180, 18) + `<circle cx="50" cy="100" r="2" fill="currentColor"/>` + `<circle cx="180" cy="18" r="4" fill="currentColor" fill-opacity=".5"/>` + txt(122, 46, "r", "middle", it) + txt(50, 115, "Jorda", "middle", sm),
    "Jorda og en liten gjenstand avstanden r fra sentrum av jorda. Den stiplede linja går fra sentrum av jorda til gjenstanden.");
  // g) To satellitter i sirkelbaner
  const figG = svg(170, 160, `<circle cx="85" cy="80" r="16" fill="currentColor" fill-opacity=".15"/>` + `<circle cx="85" cy="80" r="44" stroke-width="1" stroke-dasharray="3 4"/>` + `<circle cx="85" cy="80" r="72" stroke-width="1" stroke-dasharray="3 4"/>` +
    `<rect x="${85 + 44 * Math.cos(-0.9) - 4}" y="${80 + 44 * Math.sin(-0.9) - 4}" width="8" height="8" fill="currentColor"/>` + txt(85 + 44 * Math.cos(-0.9) - 8, 80 + 44 * Math.sin(-0.9) - 10, "A", "middle") +
    `<rect x="${85 - 72 - 4}" y="${80 - 4}" width="8" height="8" fill="currentColor"/>` + txt(85 - 72 + 4, 80 + 16, "B", "start"),
    "En planet med to satellitter i sirkelbaner. Satellitt A går i den indre banen og satellitt B i den ytre.");
  // h) To partikler avstanden r fra hverandre
  const figH = svg(200, 60, kule(30, 25, 6) + kule(170, 25, 6) + txt(30, 10, "m", "middle", it) + txt(170, 10, "m", "middle", it) + pil(100, 45, 32, 45, 1) + pil(100, 45, 168, 45, 1) + txt(100, 55, "r", "middle", it),
    "To partikler med masse m ligger avstanden r fra hverandre.");
  // i) Fire kvadrater med ladninger i hjørnene
  const kvadrat = (f, navn) => svg(120, 120, `<rect x="10" y="10" width="100" height="100" fill="currentColor" fill-opacity=".08" stroke="none"/>` + ladning(26, 26, f[0]) + ladning(94, 26, f[1]) + ladning(26, 94, f[2]) + ladning(94, 94, f[3]) + `<circle cx="60" cy="60" r="2.5" fill="currentColor"/>`, navn);
  const iAlt = [
    kvadrat(["+", "−", "+", "−"], "Alternativ A: positive ladninger oppe til venstre og nede til venstre, negative oppe til høyre og nede til høyre."),
    kvadrat(["+", "−", "−", "+"], "Alternativ B: positive ladninger oppe til venstre og nede til høyre, negative oppe til høyre og nede til venstre."),
    kvadrat(["+", "+", "+", "+"], "Alternativ C: fire positive ladninger."),
    kvadrat(["−", "−", "+", "−"], "Alternativ D: positiv ladning nede til venstre, negative ladninger i de tre andre hjørnene."),
  ];
  // j) Skrå leder med 1 A, vannrett leder og punktet P
  const figJ = svg(220, 160, linje(41, 150, 130, 32, 'stroke-width="2"') + pil(70, 112, 104, 67, 2) + txt(98, 56, "1 A", "end", sm) + linje(10, 150, 210, 150, 'stroke-width="2"') +
    `<circle cx="110" cy="100" r="2.5" fill="currentColor"/>` + txt(118, 96, "P", "start") + stiplet(110, 100, 90, 85) + txt(92, 100, "d", "end", it) + stiplet(110, 100, 110, 150) + txt(116, 128, "2d", "start", it),
    "En lang rett leder går skrått opp mot høyre med strømmen 1 A oppover langs lederen. En annen lang rett leder ligger vannrett lenger ned. Punktet P ligger til høyre for den skrå lederen, i avstanden d fra den, og i avstanden 2d over den vannrette lederen.");
  const P = [];
  P.push({ sp: `Det er gjort et forsøk med to gjenstander med masse <i>m</i> og <i>M</i>. Den relative usikkerheten for radien <i>r</i> er 1 %, og den relative usikkerheten for farten <i>v</i> er 3 %. Se bort fra usikkerheten i <i>m</i> og <i>M</i>. En formel for <i>g</i> er ${fm(`<i>g</i> = ${br("<i>mv</i>²", "<i>Mr</i>")}`)}.<br>Hva blir den relative usikkerheten i <i>g</i>?`,
    valg: ["2 %", "4 %", "7 %", "9 %"], riktig: 2, kap: KAP.sirkel,
    forklaring: "v står i andre potens: Δg/g = 2 · Δv/v + Δr/r = 2 · 3 % + 1 % = 7 %." });
  P.push({ figur: figB, sp: `Ei kule med masse <i>m</i> henger i ro mellom to vertikale vegger. Se figur. Snor 1 danner en vinkel med veggen, og snor 2 er horisontal, som vist i figuren. Vi har snorkreftene <i>S</i><sub>1</sub> og <i>S</i><sub>2</sub> fra henholdsvis snor 1 og snor 2.<br>Hva er riktig?`,
    valg: ["<i>S</i><sub>1</sub> &lt; <i>S</i><sub>2</sub>", "<i>S</i><sub>1</sub> = <i>S</i><sub>2</sub>", "<i>S</i><sub>1</sub> &gt; <i>S</i><sub>2</sub>", "<i>S</i><sub>1</sub> = <i>mg</i>"], riktig: 2, kap: KAP.to,
    forklaring: "Den vannrette komponenten av S₁ er like stor som S₂, og den loddrette komponenten er mg. S₁ er hypotenusen og er derfor større enn begge: S₁ > S₂ og S₁ > mg." });
  P.push({ figur: figC, sp: `En golfball blir slått med horisontal startfart <i>v</i><sub>0</sub> mot hullet i en golfbane. Se figur. Se bort fra luftmotstand, og sett <i>g</i> = 10 m/s².<br>Hva må startfarten <i>v</i><sub>0</sub> være for at ballen skal treffe direkte i hullet?`,
    valg: ["4,0 m/s", "5,0 m/s", "10 m/s", "20 m/s"], riktig: 3, kap: KAP.to,
    forklaring: "Loddrett: 5,0 m = ½ · 10 m/s² · t², så t = 1,0 s. Vannrett: v₀ = 20 m / 1,0 s = 20 m/s." });
  P.push({ figur: figD, sp: "En kloss med masse <i>m</i> slippes fra ro fra kanten av en vertikal halvsirkel med radius <i>r</i>. Se bort fra all friksjon og luftmotstand.<br>Hvor stor er normalkraften på klossen i det laveste punktet i halvsirkelen?",
    valg: ["<i>N</i> = <i>mg</i>", `<i>N</i> = ${rot("2")} <i>mg</i>`, "<i>N</i> = 2<i>mg</i>", "<i>N</i> = 3<i>mg</i>"], riktig: 3, kap: KAP.sirkel,
    forklaring: "Energibevaring: ½mv² = mgr, så v² = 2gr. I bunnen: N − mg = mv²/r = 2mg, så N = 3mg." });
  P.push({ sp: "To astronauter, A og B, har samme masse. A står på jordoverflata, og B er i en romstasjon som går i sirkelbane rundt jorda, 400 km over jordoverflata.<br>Det er gitt to påstander:<br>1 Begge astronautene er i et gravitasjonsfelt.<br>2 Gravitasjonskraften på A er like stor som gravitasjonskraften på B.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 1, kap: KAP.grav,
    forklaring: "Gravitasjonsfeltet rekker langt ut i rommet, så begge er i et gravitasjonsfelt. B er lenger fra sentrum av jorda, så gravitasjonskraften på B er mindre (omtrent 89 % av kraften på A). Bare påstand 1 er riktig." });
  P.push({ figur: figF, ingress: kode(["gamma = 6.67E-11         # Gravitasjonskonstanten", "R = 6.371E6              # Jordradien", "M = 5.97E24              # Jordmassen", "r = 2.5E7                # Startverdi for avstanden", "v = 0                    # Startverdi for farten", "t = 0                    # Startverdi for tiden", "dt = 1", "", "while r > R:", "    a = gamma*M/r**2", "    v = v + a*dt", "    r =", "    t = t + dt", "print(t)"]),
    sp: "En liten gjenstand slippes fra ro en avstand <i>r</i> fra sentrum av jorda. Programmet skal beregne hvor lang tid gjenstanden bruker til den treffer jorda. Se bort fra luftmotstand.<br>Hva skal stå på linje 12?",
    valg: ["<code>r = r + v*dt</code>", "<code>r = r + a*dt</code>", "<code>r = r - v*dt</code>", "<code>r = r - a*dt</code>"], riktig: 2, kap: KAP.grav,
    forklaring: "I programmet er a og v positive mot jorda. Avstanden r til sentrum minker med v · dt for hvert tidssteg: r = r − v*dt." });
  P.push({ figur: figG, sp: "To satellitter, A og B, går i sirkelbane rundt en planet. Satellitt A er nærmest planeten.<br>Det er gitt to påstander:<br>1 Satellitt A og satellitt B har samme banefart.<br>2 Satellitt A og satellitt B har samme rundetid.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 0, kap: KAP.grav,
    forklaring: "v = √(γM/r), så A har størst banefart. T² er proporsjonal med r³, så A har kortest rundetid. Ingen av påstandene er riktige." });
  P.push({ figur: figH, ingress: kode(["m = 3.8E-26              # Masse", "k = 8.99E9               # Coulombs konstant", "e = 1.6E-19              # Ladning", "", "v = 0                    # Startverdi for farten", "r = 0.001                # Startverdi for avstanden", "t = 0                    # Startverdi for tiden", "dt = 0.000001", "", "while t <= 0.1:", "    a = k*e**2/(m*r**2)", "    v = v + a*dt", "    r = r + 2*v*dt", "    t = t + dt", "print(r)"]),
    sp: "To partikler plasseres i en avstand <i>r</i> = 1,0 mm fra hverandre og slippes. Begge partiklene har elektrisk ladning med absoluttverdi lik <i>e</i> og masse <i>m</i> = 3,8 · 10⁻²⁶ kg.<br>Programmet regner ut avstanden mellom partiklene 0,10 sekunder etter at de slippes.<br>Programmet kan brukes til å regne ut denne avstanden",
    valg: ["bare hvis begge ladningene er positive", "bare hvis begge ladningene er negative", "hvis ladningene har samme fortegn", "hvis ladningene har motsatt fortegn"], riktig: 2, kap: KAP.el,
    forklaring: "I programmet øker avstanden (r = r + 2*v*dt), så partiklene frastøter hverandre. Det skjer når ladningene har samme fortegn, enten begge er positive eller begge negative." });
  P.push({ sp: "Fire partikler er i hvert sitt hjørne av et kvadrat. Partiklene har ladninger med like stor absoluttverdi, men med forskjellige fortegn, som vist i figurene. I midten av hvert av kvadratene er det markert et punkt.<br>I hvilken av de fire figurene er det samlede elektriske feltet i punktet størst?",
    valg: iAlt, riktig: 0, kap: KAP.el,
    forklaring: "Bidragene fra to motsatte hjørner med samme fortegn opphever hverandre, mens to motsatte hjørner med ulikt fortegn gir dobbelt bidrag. I A gir begge diagonalene bidrag som peker mot høyre, og summen blir størst. I B og C blir feltet null. I D opphever én diagonal seg, og bare den andre gir et bidrag." });
  P.push({ figur: figJ, sp: "To lange, rette ledere og et punkt P ligger i samme plan. Den ene lederen fører en strøm på 1 A med strømretningen som vist i figuren. Punktet P er i en avstand <i>d</i> fra den ene lederen og 2<i>d</i> fra den andre. Det samlede magnetfeltet er null i punktet P.<br>Hva er retningen og størrelsen på strømmen i den andre lederen?",
    kolonner: ["Retning", "Størrelse"],
    valg: ["mot venstre · 2 A", "mot høyre · 4 A", "mot venstre · 4 A", "mot høyre · 2 A"], riktig: 3, kap: KAP.mag,
    forklaring: "B = kI/r. Feltet fra den skrå lederen i P er k · 1 A/d og peker inn i papirplanet (høyrehåndsregelen). Den vannrette lederen må gi like stort felt ut av papirplanet: kI/(2d) = k · 1 A/d gir I = 2 A. P ligger over lederen, så strømmen må gå mot høyre for at feltet i P skal peke ut av papirplanet." });
  U.v2024_1 = P;
})();

// Oppgave 1, k–t, og registrering av oppgave 1
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, rot, linje, kryss, ladning, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const prikk = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="currentColor"/>`;
  const P = U.v2024_1;
  // k) Kvadrat med magnetfelt inn i papiret i øvre halvdel og ut av papiret i nedre halvdel
  const figK = (() => {
    let t = `<rect x="30" y="20" width="160" height="80" fill="currentColor" fill-opacity=".1" stroke="none"/><rect x="30" y="100" width="160" height="80" fill="currentColor" fill-opacity=".03" stroke="none"/>` + linje(30, 100, 190, 100, 'stroke-width=".8" stroke-opacity=".5"');
    for (const x of [55, 95, 135, 170]) { for (const y of [42, 78]) t += kryss(x, y, 4); for (const y of [122, 158]) t += prikk(x, y); }
    t += `<path d="M30 20 A 80 80 0 0 1 110 100 A 80 80 0 0 0 190 180" stroke-width="2"/>` + `<path d="M30 180 A 80 80 0 0 0 110 100 A 80 80 0 0 1 190 20" stroke-width="2" stroke-dasharray="6 4"/>` +
      kule(30, 20, 4) + kule(30, 180, 4) + txt(24, 12, sub("q", "1"), "end", it) + txt(24, 190, sub("q", "2"), "end", it);
    return svg(210, 200, t, "Et kvadrat der magnetfeltet peker inn i papirplanet i den øvre halvdelen (kryss) og ut av papirplanet i den nedre halvdelen (prikker). Partikkelen q1 kommer inn i hjørnet oppe til venstre med farten mot høyre. Banen (heltrukken) bøyer nedover til midten av kvadratet og bøyer så den andre veien ut mot hjørnet nede til høyre. Partikkelen q2 kommer inn i hjørnet nede til venstre med farten mot høyre. Banen (stiplet) bøyer oppover til midten og ut mot hjørnet oppe til høyre.");
  })();
  // l) Ion som akselereres og går i en del av en sirkelbane
  const figL = (() => {
    let t = linje(40, 40, 40, 110, 'stroke-width="3"') + linje(90, 40, 90, 110, 'stroke-width="3"') + linje(40, 110, 40, 130) + linje(40, 130, 58, 130) + linje(72, 130, 90, 130) + linje(90, 130, 90, 110) +
      linje(58, 122, 58, 138, 'stroke-width="1.4"') + linje(64, 126, 64, 134, 'stroke-width="2.4"') + linje(72, 122, 72, 138, 'stroke-width="1.4"') + txt(65, 148, "U", "middle", it) + `<rect x="130" y="10" width="110" height="120" fill="currentColor" fill-opacity=".06" stroke="none"/>`;
    for (let x = 142; x < 240; x += 22) for (let y = 22; y < 130; y += 22) t += kryss(x, y, 3.5);
    t += stiplet(44, 80, 130, 80) + `<path d="M130 80 A 50 50 0 0 0 180 30" stroke-width="1.6" stroke-dasharray="5 3"/>` + linje(130, 30, 165.4, 65.4, 'stroke-width="1"') + txt(140, 56, "R", "end", it) + kule(180, 30, 4) + txt(190, 30, "Q", "start", it);
    return svg(250, 156, t, "Et ion akselereres mellom to plater med spenningen U og går så inn i et område med magnetfelt inn i papirplanet (kryss). Der følger det en kvart sirkel med radius R.");
  })();
  // m) Partikkel i et område med både elektrisk og magnetisk felt
  const figM = svg(240, 70, `<rect x="100" y="8" width="110" height="54" fill="currentColor" fill-opacity=".12" stroke="none"/>` + txt(204, 18, "B, E", "end", it + " " + sm) + kule(30, 38, 4) + txt(30, 24, "+", "middle", sm) + `<line x1="36" y1="38" x2="222" y2="38" stroke-width="1" stroke-dasharray="3 3"/>` + pil(214, 38, 232, 38, 1),
    "En positivt ladd partikkel beveger seg rett mot høyre gjennom et område med både magnetfelt og elektrisk felt.");
  // o) Henrik på et badehåndkle, sett ovenfra
  const henrik = (sx, sy, navn, b = 110, h = 140) => {
    const kropp = `<rect x="-20" y="-55" width="40" height="110" fill="currentColor" fill-opacity=".14" stroke="none"/>` + `<circle cx="0" cy="-40" r="7" stroke-width="1.4"/>` + `<rect x="-9" y="-32" width="18" height="34" rx="3" stroke-width="1.4"/>` +
      linje(-9, -28, -15, -45, 'stroke-width="1.4"') + linje(9, -28, 15, -45, 'stroke-width="1.4"') + `<rect x="-9" y="2" width="18" height="10" fill="currentColor" fill-opacity=".5" stroke="none"/>` + linje(-5, 12, -6, 46, 'stroke-width="1.4"') + linje(5, 12, 6, 46, 'stroke-width="1.4"');
    return svg(b, h, `<g transform="translate(${b / 2} ${h / 2}) scale(${sx} ${sy})" vector-effect="non-scaling-stroke">${kropp}</g>`, navn);
  };
  const figO = svg(290, 140, `<g transform="translate(55 70)">` + `<rect x="-20" y="-55" width="40" height="110" fill="currentColor" fill-opacity=".14" stroke="none"/><circle cx="0" cy="-40" r="7" stroke-width="1.4"/><rect x="-9" y="-32" width="18" height="34" rx="3" stroke-width="1.4"/>` +
    linje(-9, -28, -15, -45, 'stroke-width="1.4"') + linje(9, -28, 15, -45, 'stroke-width="1.4"') + `<rect x="-9" y="2" width="18" height="10" fill="currentColor" fill-opacity=".5" stroke="none"/>` + linje(-5, 12, -6, 46, 'stroke-width="1.4"') + linje(5, 12, 6, 46, 'stroke-width="1.4"') + "</g>" +
    txt(88, 60, "Bilde tatt fra", "start", sm) + txt(88, 76, "dronen i ro.", "start", sm) + pil(195, 40, 280, 40, 1.6) + txt(195, 60, "Fartsretning", "start", sm) + txt(195, 76, "til dronen", "start", sm),
    "Bilde tatt fra dronen i ro: Henrik ligger på et håndkle med hodet opp i bildet og føttene ned. Dronen flyr mot høyre i bildet, altså på tvers av Henrik.");
  const oAlt = [
    henrik(1.5, 0.6, "Alternativ A: Henrik er både kortere og breiere."),
    henrik(0.5, 1, "Alternativ B: Henrik er like lang, men smalere."),
    henrik(0.5, 0.6, "Alternativ C: Henrik er både kortere og smalere."),
    henrik(1.5, 1, "Alternativ D: Henrik er like lang, men breiere."),
  ];
  // p) Tre klokker mellom to planeter
  const klokke = (x, y, n) => `<circle cx="${x}" cy="${y}" r="7" fill="var(--bg, white)" stroke-width="1.2"/>` + linje(x, y, x, y - 5, 'stroke-width="1"') + linje(x, y, x + 4, y, 'stroke-width="1"') + txt(x, y + 18, n, "middle", sm);
  const figP = svg(330, 100, linje(50, 45, 290, 45, 'stroke-width="1" stroke-opacity=".5"') + `<circle cx="50" cy="45" r="38" fill="currentColor" fill-opacity=".18"/>` + `<circle cx="290" cy="45" r="20" fill="currentColor" fill-opacity=".18"/>` + txt(50, 45, "M", "middle", it) + txt(290, 45, "m", "middle", it) +
    klokke(110, 45, "1") + klokke(208, 45, "2") + klokke(230, 45, "3"),
    "To planeter: en stor med masse M til venstre og en mindre med masse m til høyre. Klokke 1 ligger like utenfor planeten M, klokke 3 ligger like langt fra sentrum av planeten m som klokke 1 er fra sentrum av M. Klokke 2 ligger mellom dem, nærmere m, der gravitasjonsfeltene fra planetene er like sterke.");
  // s) Bølgefunksjon og fire intervaller
  const figS = (() => {
    const f = (x) => Math.exp(-(((x - 205) / 40) ** 2)) * -Math.sin((2 * Math.PI * (x - 188)) / 68);
    const X = (x) => x + 10, Y = (y) => 60 - 45 * y;
    let d = ""; for (let x = 70; x <= 300; x += 1) d += `${x === 70 ? "M" : "L"}${X(x)} ${Y(f(x)).toFixed(1)} `;
    let t = pil(X(70), Y(0), X(310), Y(0), 1.2) + pil(X(70), 120, X(70), 8, 1.2) + txt(X(70) + 8, 10, "Ψ", "start", it) + txt(X(310), Y(0) - 12, "x", "end", it) + `<path d="${d}" stroke-width="1.8"/>`;
    const g = [82, 154, 188, 205, 256];
    for (const x of g) t += `<line x1="${X(x)}" y1="${Y(0)}" x2="${X(x)}" y2="130" stroke-width=".8" stroke-dasharray="3 3"/>`;
    ["a", "b", "c", "d"].forEach((n, i) => { t += pil((X(g[i]) + X(g[i + 1])) / 2, 126, X(g[i]) + 1, 126, 1) + pil((X(g[i]) + X(g[i + 1])) / 2, 126, X(g[i + 1]) - 1, 126, 1) + txt((X(g[i]) + X(g[i + 1])) / 2, 138, n, "middle", it); });
    return svg(330, 145, t, "Bølgefunksjonen Psi som funksjon av x. Den er nesten null i intervall a, har en positiv topp i intervall b, går ned til en dyp negativ bunn mellom intervall c og d og har en ny positiv topp i intervall d. Intervall c går fra der Psi skifter fortegn til bunnpunktet, og intervall d fra bunnpunktet til der Psi er tilbake på null etter den siste toppen.");
  })();
  // t) Uskarphet i posisjon og bevegelsesmengde. Lengdene er målt i originalfiguren.
  const usk = (dx, dp, navn) => {
    const s = 0.6, m = 105, akse = (y, n, nul) => linje(15, y, 195, y, 'stroke-width="1.2"') + `<polygon points="195,${y} 187,${y - 4} 187,${y + 4}" fill="currentColor" stroke="none"/>` + linje(15, y - 5, 15, y + 5, 'stroke-width="1.2"') + txt(15, y - 14, "0", "middle", sm) + linje(m, y - 4, m, y + 4, 'stroke-width="1.2"') + txt(m, y - 14, nul, "middle", it + " " + sm) + txt(202, y, n, "start", it);
    const dob = (y, l, n) => pil(m, y, m - (l * s) / 2, y, 1.1) + pil(m, y, m + (l * s) / 2, y, 1.1) + txt(m, y + 13, n, "middle", it + " " + sm);
    return svg(215, 130, akse(22, "x", sub("x", "0")) + dob(38, dx, "Δx") + akse(82, "p", sub("p", "0")) + dob(98, dp, "Δp"), navn);
  };
  const figT = usk(108, 106, "Utgangspunktet: Δx og Δp er omtrent like lange piler rundt x0 og p0.");
  const tAlt = [
    usk(182, 56, "Alternativ A: Δx er mye lengre enn før, og Δp er omtrent halvparten så lang."),
    usk(57, 194, "Alternativ B: Δx er omtrent halvparten så lang som før, og Δp er nesten dobbelt så lang."),
    usk(55, 51, "Alternativ C: både Δx og Δp er omtrent halvparten så lange som før."),
    usk(55, 106, "Alternativ D: Δx er omtrent halvparten så lang som før, og Δp er uendret."),
  ];
  P.push({ figur: figK, sp: "To partikler med ladning <i>q</i><sub>1</sub> og <i>q</i><sub>2</sub> har samme masse og sendes med samme fart inn mot hvert sitt hjørne i et kvadrat. I de to halvdelene av kvadratet har magnetfeltet motsatte retninger som vist i figuren. Partikkelen <i>q</i><sub>1</sub> følger den heltrukne banen, og <i>q</i><sub>2</sub> følger den stiplede banen.<br>Hvilket fortegn har ladningene?",
    kolonner: ["<i>q</i><sub>1</sub>", "<i>q</i><sub>2</sub>"],
    valg: ["+ · +", "− · −", "− · +", "+ · −"], riktig: 1, kap: KAP.mag,
    forklaring: "q₁ har farten mot høyre i feltet inn i papiret og bøyer nedover. For en positiv ladning gir F = qv × B kraft oppover der, så q₁ er negativ. q₂ har farten mot høyre i feltet ut av papiret og bøyer oppover. En positiv ladning ville fått kraft nedover der, så q₂ er også negativ." });
  P.push({ figur: figL, sp: "Et ion med ladning <i>Q</i> akselereres fra ro av en spenning <i>U</i> og beveger seg deretter inn i et magnetfelt som står vinkelrett på fartsretningen. Ionet følger en del av en sirkelbane med radius <i>R</i>. Et nytt ion akselereres av den samme spenningen, men nå er den magnetiske flukstettheten (feltstyrken) dobbelt så stor. Det nye ionet har samme masse og ladning som det første ionet. Farten til ionene er hele tiden mindre enn 0,1<i>c</i>.<br>Hvor stor er radien i sirkelbanen til det nye ionet?",
    valg: [br("<i>R</i>", rot("2")), br("<i>R</i>", "2"), `<i>R</i>${rot("2")}`, "2<i>R</i>"], riktig: 1, kap: KAP.mag,
    forklaring: "Samme spenning, masse og ladning gir samme fart: QU = ½mv². Radien er r = mv/(QB), så dobbel B gir halv radius, R/2." });
  P.push({ figur: figM, sp: "En positivt ladd partikkel sendes inn i et område med et homogent magnetisk felt og et homogent elektrisk felt. Partikkelen beveger seg rettlinjet mot høyre gjennom området.<br>Hva er de riktige retningene for de to feltene?",
    kolonner: ["Magnetisk felt", "Elektrisk felt"],
    valg: ["ut av papirplanet · oppover", "inn i papirplanet · oppover", "oppover · nedover", "nedover · nedover"], riktig: 0, kap: KAP.mag,
    forklaring: "Den elektriske og den magnetiske kraften må være like store og motsatt rettet. Med E oppover peker den elektriske kraften oppover. Med B ut av papirplanet og farten mot høyre peker den magnetiske kraften qv × B nedover. I C og D er B parallell med E, og kreftene kan ikke oppheve hverandre." });
  P.push({ sp: "I en transformator er det koblet til en spenning på 240 V over primærspolen. Over sekundærspolen er det en spenning på 60 V.<br>Hva er forholdet <i>N</i><sub>p</sub>/<i>N</i><sub>s</sub> mellom antall vindinger på primær- og sekundærspolen?",
    valg: ["0,25", "0,50", "2,0", "4,0"], riktig: 3, kap: KAP.ind,
    forklaring: "N<sub>p</sub>/N<sub>s</sub> = U<sub>p</sub>/U<sub>s</sub> = 240 V / 60 V = 4,0." });
  P.push({ figur: figO, sp: "Henrik ligger og soler seg. Fra en drone som står i ro rett over Henrik, tas det et bilde. I et tankeeksperiment tenker vi oss at dronen flyr med en fart <i>v</i> &gt; 0,10<i>c</i> i retningen som er vist i figuren. Dronen tar et nytt bilde når den passerer rett over Henrik. Dronen har samme høyde når begge bildene blir tatt.<br>Hvilket alternativ viser hvordan det nye bildet vil se ut i forhold til det første bildet?",
    valg: oAlt, riktig: 1, kap: KAP.rel,
    forklaring: "Lengdekontraksjonen skjer bare langs fartsretningen. Dronen flyr på tvers av Henrik, så han blir smalere, men like lang." });
  P.push({ figur: figP, sp: "I et tankeeksperiment ser vi på tre klokker som er på linjen mellom to planeter med massene <i>M</i> og <i>m</i>, hvor <i>M</i> &gt; <i>m</i>. Planetene er i ro.<br>Klokke 1 er like langt fra sentrum av planeten med masse <i>M</i> som klokke 3 er fra sentrum av planeten med masse <i>m</i>. Klokke 2 er i et punkt hvor gravitasjonsfeltstyrken fra planetene er like store.<br>Hva er riktig rekkefølge for hvor raskt klokkene går, fra tregest til raskest?",
    valg: ["1, 2, 3", "1, 3, 2", "2, 3, 1", "3, 1, 2"], riktig: 1, kap: KAP.rel,
    forklaring: "En klokke går tregere jo lavere (mer negativt) gravitasjonspotensialet er der den står. Klokke 1 er nær den store planeten og har lavest potensial, så den går tregest. Langs linja mellom planetene har potensialet et toppunkt der feltet er null, altså ved klokke 2. Den går raskest. Rekkefølgen er 1, 3, 2." });
  P.push({ sp: "En fysikkelev sender lys mot et stykke metall, men ingen elektroner blir frigitt.<br>Hva kan eleven gjøre for at det skal frigjøres elektroner fra metallet?",
    valg: ["bytte ut metallet med et annet metall med høyere verdi for løsrivningsarbeidet", "sende mer av det samme lyset mot metallet", "øke frekvensen til lyset", "øke bølgelengden til lyset"], riktig: 2, kap: KAP.kvant,
    forklaring: "Hvert foton har energien hf. Det blir frigitt elektroner bare når hf er større enn løsrivningsarbeidet, så frekvensen må økes. Mer lys gir flere fotoner med samme energi." });
  P.push({ sp: "Det er gitt to påstander:<br>1 Et elektron i bevegelse har en bølgelengde.<br>2 Jo større bevegelsesmengde et foton har, jo mindre vil bølgelengden være.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 3, kap: KAP.kvant,
    forklaring: "Et elektron i bevegelse har de Broglie-bølgelengden λ = h/p. Også for fotoner er λ = h/p, så større bevegelsesmengde gir kortere bølgelengde. Begge påstandene er riktige." });
  P.push({ figur: figS, sp: "Figuren viser bølgefunksjonen Ψ som funksjon av posisjon <i>x</i> for et elektron.<br>I hvilket intervall er det mest sannsynlig at vi finner elektronet?",
    valg: ["intervall a", "intervall b", "intervall c", "intervall d"], riktig: 3, kap: KAP.kvant,
    forklaring: "Sannsynligheten er gitt ved arealet under |Ψ|², så både positive og negative deler av Ψ bidrar. Intervall d har halve den dype bunnen og hele den siste toppen, og gir størst areal." });
  P.push({ ingress: figT, sp: "Figuren viser posisjonen <i>x</i><sub>0</sub> til en kvantepartikkel, bevegelsesmengden <i>p</i><sub>0</sub> til kvantepartikkelen, uskarpheten til posisjonen Δ<i>x</i> og den tilhørende minste mulige uskarpheten til bevegelsesmengden Δ<i>p</i>.<br>Uskarpheten i posisjon for en slik kvantepartikkel reduseres.<br>Hvilken av figurene viser best den nye sammenhengen mellom Δ<i>x</i> og Δ<i>p</i>?",
    valg: tAlt, riktig: 1, kap: KAP.kvant,
    forklaring: "Med minste mulige uskarphet er ΔxΔp = h/(4π), så produktet er det samme. Når Δx blir omtrent halvparten, må Δp bli omtrent dobbelt så stor. Det er B." });
  const deler = P.map((d) => ({ ...d, fast: true, poeng: 0.5 }));
  udir("v2024", 1, { del: 1, kap: [KAP.to, KAP.sirkel, KAP.grav, KAP.el, KAP.mag, KAP.ind, KAP.rel, KAP.kvant], typer: ["flervalg"], temaer: [], flervalg: true },
    { tittel: "Flervalgsoppgaver", lag: () => ({ tekst: "20 flervalgsoppgaver. Det er bare ett riktig svaralternativ for hver oppgave.", deler: deler.map((d) => ({ ...d })) }) });
})();

// Oppgave 2
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  // a) Ballbane med luftmotstand: brattere ned enn opp
  const bane = (x) => (x <= 190 ? 120 - 92 * (1 - ((x - 190) / 140) ** 2) : 120 - 92 * (1 - ((x - 190) / 95) ** 2));
  const figA = (() => {
    let d = ""; for (let x = 50; x <= 282; x += 2) d += `${x === 50 ? "M" : "L"}${x} ${bane(x).toFixed(1)} `;
    let t = `<path d="${d}" stroke-width="1.6" stroke-dasharray="6 5"/>` + linje(20, 150, 300, 150, 'stroke-width="3" stroke-opacity=".4"') +
      `<circle cx="42" cy="104" r="6"/>` + linje(42, 110, 42, 130) + linje(42, 130, 34, 149) + linje(42, 130, 50, 149) + linje(42, 116, 52, 104) +
      pil(20, 40, 20, 6, 1.2) + pil(20, 40, 54, 40, 1.2) + txt(26, 8, "y", "start", it) + txt(54, 52, "x", "middle", it);
    for (const [x, n] of [[110, "P"], [190, "Q"], [247, "R"]]) t += kule(x, bane(x), 5) + txt(x, bane(x) + 18, n, "middle");
    return svg(310, 160, t, "Banen til en ball som kastes skrått opp. Banen er brattere på vei ned enn på vei opp. P er på vei opp, Q er det høyeste punktet og R er i samme høyde som P på vei ned.");
  })();
  const ayGraf = (opp, navn) => {
    const X = (t) => 52 + t * 125, Y = (a) => 130 - (a - 9.2) * 110;
    let s = linje(X(0), Y(9.2), X(1.3), Y(9.2), 'stroke-width="1"') + linje(X(0), Y(9.2), X(0), Y(10.25), 'stroke-width="1"');
    for (const a of [9.2, 9.4, 9.6, 9.8, 10.0, 10.2]) s += linje(X(0) - 3, Y(a), X(0), Y(a), 'stroke-width="1"') + linje(X(0), Y(a), X(1.3), Y(a), 'stroke-width=".5" stroke-opacity=".3"') + txt(X(0) - 5, Y(a), a.toFixed(1).replace(".", ","), "end", 'font-size="10"');
    for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2]) s += linje(X(t), Y(9.2), X(t), Y(9.2) + 3, 'stroke-width="1"') + txt(X(t), Y(9.2) + 12, t.toFixed(1).replace(".", ","), "middle", 'font-size="10"');
    s += txt(X(0.65), Y(9.2) + 26, "Tid (s)", "middle", 'font-size="11"') + txt(10, Y(9.7), "|a<tspan baseline-shift=\"sub\" font-size=\"8\">y</tspan>| (m/s²)", "middle", `font-size="11" transform="rotate(-90 10 ${Y(9.7)})"`);
    let d = ""; for (let i = 0; i <= 60; i++) { const t = (i / 60) * 1.25, u = t / 1.25, a = 9.72 + 3.84 * (0.5 - u) ** 3; d += `${i ? "L" : "M"}${X(t).toFixed(1)} ${Y(opp ? 19.4 - a : a).toFixed(1)} `; }
    return svg(225, 170, s + `<path d="${d}" stroke-width="1.8"/>`, navn);
  };
  const grafA = ayGraf(false, "Graf A: absoluttverdien av ay avtar fra 10,2 m/s² ved t = 0 til 9,2 m/s² ved t = 1,25 s. Den avtar først raskt, flater ut rundt 9,7 m/s² midt i bevegelsen og avtar så raskere igjen.");
  const grafB = ayGraf(true, "Graf B: absoluttverdien av ay øker fra 9,2 m/s² ved t = 0 til 10,2 m/s² ved t = 1,25 s. Den øker først raskt, flater ut midt i bevegelsen og øker så raskere igjen.");
  // b) Romskip uten vinduer
  const figB = svg(200, 150, `<path d="M70 140 L 70 50 Q 100 5 130 50 L 130 140 Z" stroke-width="1.6"/>` + linje(70, 120, 130, 120, 'stroke-width="2"') + `<path d="M70 140 L 52 150 M130 140 L 148 150" stroke-width="1.6"/>` +
    `<circle cx="88" cy="88" r="5"/>` + linje(88, 93, 88, 108) + linje(88, 108, 84, 120) + linje(88, 108, 92, 120) + `<circle cx="112" cy="88" r="5"/>` + linje(112, 93, 112, 108) + linje(112, 108, 108, 120) + linje(112, 108, 116, 120) +
    txt(60, 80, "Per", "end", sm) + txt(140, 80, "Ole", "start", sm),
    "Per og Ole står på gulvet i et romskip uten vinduer.");
  // c) Indusert strøm som funksjon av tid
  const figC = (() => {
    const X = (t) => 50 + t * 1300, Y = (i) => 90 - i * 3000;
    let s = pil(X(0), Y(0), X(0.228), Y(0), 1.2) + pil(X(0), Y(-0.025), X(0), Y(0.026), 1.2) + txt(X(0) + 6, Y(0.026), "I / A", "start", sm) + txt(X(0.228), Y(0) - 12, "t / s", "end", sm);
    for (const i of [-0.02, 0.02]) s += linje(X(0) - 4, Y(i), X(0) + 4, Y(i), 'stroke-width="1"') + linje(X(0), Y(i), X(0.21), Y(i), 'stroke-width=".5" stroke-opacity=".3"') + txt(X(0) - 6, Y(i), (i < 0 ? "−" : "") + "0,020", "end", 'font-size="11"');
    s += txt(X(0) - 6, Y(0), "0", "end", 'font-size="11"');
    for (const t of [0.05, 0.1, 0.15, 0.2]) s += linje(X(t), Y(0) - 4, X(t), Y(0) + 4, 'stroke-width="1"') + linje(X(t), Y(-0.025), X(t), Y(0.025), 'stroke-width=".5" stroke-opacity=".3"') + txt(X(t) + 2, Y(0) + 13, t.toFixed(3).replace(".", ","), "start", 'font-size="10"');
    let d = ""; for (let i = 0; i <= 210; i++) { const t = i / 1000; d += `${i ? "L" : "M"}${X(t).toFixed(1)} ${Y(0.02 * Math.sin((2 * Math.PI * t) / 0.1)).toFixed(1)} `; }
    return svg(360, 175, s + `<path d="${d}" stroke-width="2"/>`, "Den induserte strømmen I som funksjon av tida t er en sinuskurve som starter i null. Den har toppverdien 0,020 A og går gjennom null ved t = 0, 0,050 s, 0,100 s, 0,150 s og 0,200 s. Én hel periode varer 0,100 s.");
  })();
  const w = 2 * Math.PI / 0.1;
  udir("v2024", 2, { del: 1, kap: [KAP.to, KAP.rel, KAP.ind], typer: ["forklaring", "regning"], temaer: ["kast", "generell-relativitet", "induksjon", "generator-transformator"] }, { tittel: "Skrått kast med luftmotstand, romskip og roterende spole", lag: () => ({
    tekst: "",
    deler: [
      { nr: "a1", figur: figA, ingress: "En ball kastes skrått oppover. Vi kan ikke se bort fra luftmotstanden. Figuren viser banen til ballen. Punkt P viser ballen på vei opp, og punkt R viser ballen i samme høyde på vei ned. Punkt Q viser ballen i det høyeste punktet.",
        sp: "Tegn kreftene som virker på ballen i punktene P, Q og R.", forklar: true, poeng: 0.5, kap: KAP.to,
        punkter: [["Tyngden G loddrett ned i alle punktene og luftmotstanden L motsatt fartsretningen (langs tangenten bakover): skrått ned i P, vannrett bakover i Q og skrått opp i R", 0.5]],
        losning: ["I alle tre punktene virker tyngden G = mg loddrett ned og luftmotstanden L rett mot fartsretningen.", "I P er farten skrått opp mot høyre, så L peker skrått ned mot venstre. I Q er farten vannrett, så L peker vannrett mot venstre. I R er farten skrått ned mot høyre, så L peker skrått opp mot venstre."] },
      { nr: "a2", ingress: `<div class="opg-figurrad">${grafA}${grafB}</div>`, sp: "Hvilken av grafene viser best hvordan absoluttverdien av akselerasjonen til ballen i <i>y</i>-retningen, <i>a</i><sub>y</sub>, varierer med tiden når kun luftmotstand og tyngdekraft virker på ballen? Gjør rede for hvorfor den riktige grafen har den formen den har.",
        forklar: true, poeng: 2, kap: KAP.to,
        punkter: [["Graf A", 0.5], ["På vei opp har luftmotstanden en komponent nedover, så |a<sub>y</sub>| > g", 0.5], ["I toppunktet er luftmotstanden vannrett, så |a<sub>y</sub>| = g", 0.5], ["På vei ned har luftmotstanden en komponent oppover, så |a<sub>y</sub>| < g, og den minker mer jo større farten blir", 0.5]],
        losning: ["Graf A er riktig.", "Den loddrette komponenten av luftmotstanden peker alltid motsatt av den loddrette farten.", "På vei opp peker både tyngden og komponenten av luftmotstanden nedover, så |a<sub>y</sub>| er større enn g. Farten minker, og dermed minker også luftmotstanden og |a<sub>y</sub>|.", "I toppunktet Q er farten vannrett, og luftmotstanden har ingen loddrett komponent. Da er |a<sub>y</sub>| = g ≈ 9,8 m/s².", "På vei ned peker komponenten av luftmotstanden oppover, så |a<sub>y</sub>| er mindre enn g. Farten øker, og |a<sub>y</sub>| fortsetter å minke. Derfor avtar grafen hele tiden og passerer g i toppunktet."] },
      { nr: "b1", figur: figB, ingress: "Per og Ole er i et romskip uten vinduer. De kjenner en normalkraft fra gulvet i romskipet.<br>Per sier at romskipet må ha landet på en planet, og at de kjenner normalkraften på grunn av gravitasjonskraften på dem fra planeten.<br>Ole sier at de er langt ute i verdensrommet, og at de kjenner normalkraften fordi romskipet akselererer.<br>For å avgjøre hvem som har rett, gjør de et forsøk. De slipper en gjenstand og ser at den beveger seg med økende fart mot gulvet.",
        sp: "Forklar hvorfor dette forsøket ikke kan avgjøre hvem som har rett.", forklar: true, poeng: 1.5, kap: KAP.rel,
        punkter: [["Ekvivalensprinsippet: et gravitasjonsfelt og en akselerert referanseramme kan ikke skilles fra hverandre ved lokale forsøk", 0.5], ["I et gravitasjonsfelt faller gjenstanden med økende fart mot gulvet", 0.5], ["I et romskip som akselererer, fortsetter gjenstanden med konstant fart, mens gulvet akselererer mot den. Sett fra romskipet beveger gjenstanden seg med økende fart mot gulvet. Forsøkene gir samme resultat", 0.5]],
        losning: ["Hvis romskipet står på en planet, trekker gravitasjonskraften gjenstanden mot gulvet med akselerasjonen g.", "Hvis romskipet akselererer langt ute i rommet, virker det ingen kraft på gjenstanden når den er sluppet. Den fortsetter med farten den hadde, mens gulvet akselererer opp mot den. Sett fra Per og Ole beveger gjenstanden seg med økende fart mot gulvet.", "Ifølge ekvivalensprinsippet kan vi ikke skille et homogent gravitasjonsfelt fra en akselerert referanseramme med forsøk inne i romskipet. Forsøket kan derfor ikke avgjøre hvem som har rett."] },
      { nr: "b2", ingress: "De gjør et annet forsøk. De sender lys med en gitt frekvens fra gulvet mot taket på romskipet og bruker en sensor til å måle frekvensen til lyset når det treffer taket.",
        sp: "Hva observerer de? Er det ut fra dette forsøket mulig å avgjøre hvem av dem som har rett?", forklar: true, poeng: 2, kap: KAP.rel,
        punkter: [["De måler lavere frekvens i taket enn den lyset ble sendt ut med (rødforskyvning)", 0.5], ["I et gravitasjonsfelt: lyset går oppover i feltet og blir rødforskjøvet (gravitasjonell rødforskyvning)", 0.5], ["I et akselerert romskip: sensoren i taket har fått større fart bort fra lyset når lyset kommer fram (dopplereffekt), og lyset blir også rødforskjøvet", 0.5], ["Begge tilfellene gir samme observasjon, så heller ikke dette forsøket kan avgjøre hvem som har rett", 0.5]],
        losning: ["De måler en lavere frekvens i taket enn frekvensen lyset ble sendt ut med. Lyset er rødforskjøvet.", "Hvis de står på en planet, går lyset oppover i gravitasjonsfeltet og blir rødforskjøvet (gravitasjonell rødforskyvning). Klokker høyere oppe i feltet går raskere, så lyset får lavere frekvens målt i taket.", "Hvis romskipet akselererer, har taket fått større fart når lyset kommer fram enn gulvet hadde da lyset ble sendt ut. Sensoren beveger seg bort fra lyset, og dopplereffekten gir lavere frekvens.", "Begge forklaringene gir samme resultat. Det er nettopp det ekvivalensprinsippet sier, så heller ikke dette forsøket kan avgjøre hvem som har rett."] },
      { nr: "c1", figur: figC, ingress: "En spole med 10 vindinger roterer med konstant vinkelfart i et magnetfelt med magnetisk flukstetthet <i>B</i>. Spolen har et tverrsnittareal på 0,010 m² og resistans 3,14 Ω. Grafen viser den induserte strømmen i spolen som funksjon av tid.",
        sp: "Hvor lang tid bruker spolen på én runde?", symbol: "T", svar: 0.1, enhet: "s", sif: 3, poeng: 1, kap: KAP.ind,
        losning: ["Én runde gir én hel periode av vekselstrømmen. Fra grafen er strømmen null og på vei opp ved t = 0 og ved t = 0,100 s.", "T = 0,100 s."],
        feil: [[0.05, "Strømmen går gjennom null to ganger per periode. En hel periode er fra null til null med samme stigning, 0,100 s."]] },
      { nr: "c1", sp: "Hvor stor er vinkelfarten?", symbol: "ω", svar: w, enhet: "rad/s", sif: 3, poeng: 0.5, kap: KAP.ind,
        losning: ["ω = 2π/T = 2π / 0,100 s = 62,8 rad/s."],
        feil: [[10, "Det er frekvensen f = 1/T. Vinkelfarten er ω = 2πf."]] },
      { nr: "c2", sp: "Hvor stor er den magnetiske flukstettheten <i>B</i>?", symbol: "B", svar: 0.02 * 3.14 / (10 * 0.01 * w), enhet: "T", sif: 2, poeng: 1.5, kap: KAP.ind,
        losning: ["Toppverdien til strømmen er I<sub>maks</sub> = 0,020 A. Toppverdien til den induserte spenningen er ε<sub>maks</sub> = RI<sub>maks</sub> = 3,14 Ω · 0,020 A = 0,0628 V.", "For en roterende spole er ε<sub>maks</sub> = NBAω.", "B = ε<sub>maks</sub>/(NAω) = 0,0628 V / (10 · 0,010 m² · 62,8 rad/s) = 0,010 T."],
        feil: [[0.02 * 3.14 / (0.01 * w), "Spolen har 10 vindinger: ε = NBAω."], [0.02 / (10 * 0.01 * w), "Strømmen må gjøres om til spenning: ε = RI."]] },
      { nr: "c3", sp: "Gjør rede for fenomenet elektromagnetisk induksjon, og nevn et eksempel hvor induksjon inngår i bærekraftig produksjon av elektrisk energi.", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Når den magnetiske fluksen gjennom en spole eller strømsløyfe endrer seg, induseres det en spenning ε = −NΔΦ/Δt (Faradays lov). Den induserte strømmen motvirker endringen (Lenz' lov)", 0.5], ["Et riktig eksempel, for eksempel generatoren i et vannkraftverk eller en vindturbin", 0.5]],
        losning: ["Elektromagnetisk induksjon er at det oppstår en spenning i en leder eller spole når den magnetiske fluksen gjennom den endrer seg. Faradays lov: ε = −N · dΦ/dt. Fluksen kan endres ved at feltet endres, arealet endres eller vinkelen mellom flate og felt endres, slik som i en roterende spole.", "Lenz' lov: den induserte strømmen går slik at den motvirker endringen i fluksen.", "Eksempel: I et vannkraftverk eller en vindturbin driver vannet eller vinden en turbin som roterer magneter og spoler i forhold til hverandre i en generator. Fluksen endres hele tiden, og det induseres en vekselspenning."] },
    ],
  }) });
})();

// Oppgave 3, 4 og 5
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const rad = (v) => (v * Math.PI) / 180;
  // 3) Gjenstand som slippes høyt over jorda
  const G = 6.67e-11, M = 5.97e24, R = 6.371e6, h = 39000, g = 9.81;
  const fig3 = svg(220, 150, `<path d="M0 150 Q 110 110 220 150" fill="currentColor" fill-opacity=".15" stroke-width="1.6"/>` + txt(110, 142, "Jorda", "middle", sm) +
    `<ellipse cx="120" cy="22" rx="14" ry="17" stroke-width="1.4"/>` + linje(112, 37, 117, 50, 'stroke-width="1"') + linje(128, 37, 123, 50, 'stroke-width="1"') + `<rect x="116" y="50" width="8" height="6" fill="currentColor" fill-opacity=".4"/>` +
    kule(120, 64, 4) + stiplet(120, 70, 120, 128) + pil(70, 90, 70, 66, 1) + pil(70, 90, 70, 126, 1) + linje(60, 64, 112, 64, 'stroke-width=".8" stroke-opacity=".5"') + txt(64, 96, "h", "end", it),
    "En gjenstand slippes fra en ballong høyden h over jordoverflata.");
  const v3a = Math.sqrt(2 * g * h), v3b = Math.sqrt(2 * G * M * (1 / R - 1 / (R + h)));
  udir("v2024", 3, { del: 2, kap: [KAP.grav], typer: ["regning", "forklaring"], temaer: ["gravitasjonsenergi", "gravitasjonsloven"] }, { tittel: "Fritt fall fra 39 km", lag: () => ({
    tekst: "En gjenstand slippes fra ro en høyde <i>h</i> = 39,0 km over jordoverflata. Se bort fra luftmotstand.", figur: fig3,
    deler: [
      { nr: "a", sp: "Bruk en konstant gravitasjonsfeltstyrke på 9,81 m/s² og bestem hvor stor fart gjenstanden treffer jordoverflata med.", symbol: "v", svar: v3a, enhet: "m/s", sif: 3, poeng: 1.5, kap: KAP.grav,
        losning: ["Med konstant g er mekanisk energi mgh + 0 = 0 + ½mv².", "v = √(2gh) = √(2 · 9,81 m/s² · 39 000 m) = 875 m/s."],
        feil: [[Math.sqrt(g * h), "Energibevaring gir ½mv² = mgh, så v = √(2gh)."]] },
      { nr: "b", sp: "Ta hensyn til at gravitasjonsfeltet er inhomogent, og bestem hvor stor fart gjenstanden treffer jordoverflata med.", symbol: "v", svar: v3b, enhet: "m/s", sif: 3, poeng: 2.5, kap: KAP.grav, godta: [871, 873],
        losning: ["Den potensielle energien i gravitasjonsfeltet er E<sub>p</sub> = −γMm/r. Energibevaring fra r = R + h til r = R:", "−γMm/(R + h) + 0 = −γMm/R + ½mv²", "v = √(2γM(1/R − 1/(R + h))) = √(2 · 6,67 · 10⁻¹¹ · 5,97 · 10²⁴ · (1/6,371 · 10⁶ − 1/6,410 · 10⁶)) m/s = 872 m/s."],
        feil: [[Math.sqrt(2 * G * M / R), "Det er unnslippingsfarten. Gjenstanden starter i høyden h, så bruk 1/R − 1/(R + h)."]] },
      { nr: "c", sp: "Kommenter sammenhengen mellom svarene på oppgave a og b.", forklar: true, poeng: 1, kap: KAP.grav,
        punkter: [["Svarene er nesten like, men b gir litt lavere fart", 0.5], ["Gravitasjonsfeltstyrken avtar med høyden. 39 km er lite sammenlignet med jordradien, så g endrer seg lite (omtrent 1 %), og konstant g er en god tilnærming", 0.5]],
        losning: ["Svarene er nesten like: 875 m/s med konstant g og 872 m/s med det inhomogene feltet.", "Gravitasjonsfeltstyrken avtar med avstanden fra sentrum. Oppe i 39 km høyde er den litt mindre enn 9,81 m/s², så gjenstanden får litt mindre fart når vi tar hensyn til det.", "Høyden er bare omtrent 0,6 % av jordradien, så g endrer seg bare med omtrent 1 % gjennom fallet. Da er konstant g en god tilnærming."] },
    ],
  }) });

  // 4) Syklist i en bakke. Punktene er lest av grafen i eksamenssettet.
  const m4 = 105, a4 = rad(4), data4 = [[0, 0], [1.6, 0.9], [4.4, 2.2], [8.5, 4.3], [12.7, 6.3], [16.2, 7.9], [21.0, 8.6], [25.6, 9.6], [28.1, 10.1], [32.1, 10.2], [34.0, 10.2]];
  const vT = 10.2, k4 = (m4 * g * Math.sin(a4)) / vT ** 2;
  const sykkel = (x, y, foroverbøyd) => {
    const r = 9, b1 = [x - 18, y - r], b2 = [x + 18, y - r];
    return `<g transform="rotate(4 ${x} ${y})"><circle cx="${b1[0]}" cy="${b1[1]}" r="${r}" stroke-width="1.4"/><circle cx="${b2[0]}" cy="${b2[1]}" r="${r}" stroke-width="1.4"/>` + linje(b1[0], b1[1], x - 2, y - 24, 'stroke-width="1.4"') + linje(x - 2, y - 24, b2[0], b2[1], 'stroke-width="1.4"') + linje(x - 2, y - 24, x - 6, y - 30, 'stroke-width="1.4"') +
      (foroverbøyd ? linje(x - 6, y - 32, x + 12, y - 42, 'stroke-width="2"') + `<circle cx="${x + 18}" cy="${y - 44}" r="5"/>` + linje(x + 10, y - 40, b2[0] - 2, y - 30, 'stroke-width="1.4"') : linje(x - 6, y - 32, x - 2, y - 54, 'stroke-width="2"') + `<circle cx="${x - 1}" cy="${y - 61}" r="5"/>` + linje(x - 3, y - 48, b2[0] - 4, y - 32, 'stroke-width="1.4"')) + "</g>";
  };
  const bakke = (fb, navn) => svg(240, 110, `<path d="M10 70 L 230 101 L 10 101 Z" fill="currentColor" fill-opacity=".08" stroke="none"/>` + linje(10, 70, 230, 101, 'stroke-width="2"') + linje(150, 101, 230, 101, 'stroke-width="1"') + `<path d="M196 96 A 34 34 0 0 1 197 101" stroke-width="1"/>` + txt(186, 92, "α", "middle", it) + sykkel(110, 83, fb), navn);
  const fig4 = bakke(false, "En syklist triller ned en bakke med helningsvinkelen alfa. Syklisten sitter oppreist.");
  const fig4d = bakke(true, "Den samme syklisten i den samme bakken, men nå lener syklisten seg framover.");
  const graf4 = (() => {
    const X = (t) => 50 + t * 7.4, Y = (v) => 195 - v * 17;
    let s = "";
    for (let t = 0; t <= 35; t += 1) s += linje(X(t), Y(0), X(t), Y(10.8), `stroke-width="${t % 5 ? ".35" : ".7"}" stroke-opacity=".35"`);
    for (let v = 0; v <= 10.8; v += 0.5) s += linje(X(0), Y(v), X(35), Y(v), `stroke-width="${v % 2 ? ".35" : ".7"}" stroke-opacity=".35"`);
    s += linje(X(0), Y(0), X(35), Y(0), 'stroke-width="1.2"') + linje(X(0), Y(0), X(0), Y(10.8), 'stroke-width="1.2"');
    for (let t = 0; t <= 35; t += 5) s += txt(X(t), Y(0) + 13, t, "middle", 'font-size="11"');
    for (let v = 0; v <= 10; v += 2) s += txt(X(0) - 6, Y(v), v, "end", 'font-size="11"');
    s += txt(X(17.5), Y(0) + 30, "Tid i s", "middle", sm) + txt(16, Y(5.4), "Fart i m/s", "middle", `font-size="12" transform="rotate(-90 16 ${Y(5.4)})"`);
    for (const [t, v] of data4) s += `<circle cx="${X(t).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="3.6" fill="currentColor" stroke="none"/>`;
    return svg(320, 235, s, "Målepunkter for farten som funksjon av tida. Farten øker nesten jevnt de første 16 sekundene, fra 0 til omtrent 8 m/s, og flater så ut. Fra t = 28 s til t = 34 s er farten omtrent konstant, 10,1 til 10,2 m/s. Punktene: " + data4.map(([t, v]) => `(${String(t).replace(".", ",")} s, ${String(v).replace(".", ",")} m/s)`).join(", ") + ".");
  })();
  udir("v2024", 4, { del: 2, kap: [KAP.to], typer: ["data", "regning", "forklaring"], temaer: ["krefter-2d", "variabel-kraft"] }, { tittel: "Syklist i en bakke med luftmotstand", lag: () => ({
    tekst: "En person på sykkel triller ned en bakke. Den samlede massen til syklisten og sykkelen <i>m</i> = 105 kg. Bakken har helningsvinkel α = 4,0°. Luftmotstanden er gitt ved uttrykket <i>L</i> = <i>kv</i>², hvor <i>k</i> er en faktor som er avhengig av den utvendige formen på syklisten og sykkelen.", figur: fig4,
    deler: [
      { nr: "a", sp: "Tegn figur med krefter og vis at <i>k</i> = <i>mg</i> sin α / <i>v</i>², der <i>v</i> er den konstante farten som syklisten oppnår. Se bort fra alle andre motstandskrefter enn luftmotstand.", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Figur med tyngden G loddrett ned, normalkraften N vinkelrett på bakken og luftmotstanden L oppover langs bakken", 0.5], ["Konstant fart: summen av kreftene langs bakken er null, mg sin α − kv² = 0", 0.5], ["k = mg sin α / v²", 0.5]],
        losning: ["Kreftene på syklisten er tyngden G = mg loddrett ned, normalkraften N vinkelrett ut fra bakken og luftmotstanden L = kv² oppover langs bakken (motsatt fartsretningen).", "Komponenten av tyngden langs bakken er mg sin α nedover.", "Når farten er konstant, er summen av kreftene null. Langs bakken: mg sin α − kv² = 0.", "Det gir k = mg sin α / v²."] },
      { nr: "b", ingress: "I et forsøk utforskes det hvordan luftmotstanden påvirker farten til syklisten, og vi måler verdier for tid og fart. Nedenfor ser du måleresultatene." + graf4,
        sp: "Bruk uttrykket for <i>k</i> i oppgave a og måleresultatene til å regne ut en verdi for <i>k</i>.", symbol: "k", svar: k4, enhet: "kg/m", sif: 2, poeng: 2, kap: KAP.to, godta: [0.7, 0.71],
        losning: ["Fra grafen flater farten ut, og syklisten når en konstant fart v ≈ 10,2 m/s (de siste målepunktene).", "k = mg sin α / v² = 105 kg · 9,81 m/s² · sin 4,0° / (10,2 m/s)² = 0,69 kg/m.", "Med v = 10,1 m/s blir k = 0,70 kg/m. Begge er godkjent."],
        feil: [[(m4 * g * Math.cos(a4)) / vT ** 2, "Det er komponenten av tyngden langs bakken som driver syklisten: mg sin α."], [(m4 * g * Math.sin(a4)) / vT, "Luftmotstanden er kv², så det skal være v² i nevneren."]] },
      { nr: "c", ingress: "Fra grafen kan det vises at akselerasjonen er omtrent 0,5 m/s² når farten er 6,0 m/s.",
        sp: "Bruk blant annet <i>L</i> = <i>kv</i>² til å regne ut akselerasjonen til syklisten når farten er 6,0 m/s.", symbol: "a", svar: g * Math.sin(a4) - (k4 * 36) / m4, enhet: "m/s²", sif: 2, poeng: 1, kap: KAP.to, godta: [0.44],
        losning: ["Newtons andre lov langs bakken: ma = mg sin α − kv².", "a = g sin α − kv²/m = 9,81 m/s² · sin 4,0° − 0,69 kg/m · (6,0 m/s)² / 105 kg = 0,68 m/s² − 0,24 m/s² = 0,45 m/s²."],
        feil: [[g * Math.sin(a4), "Luftmotstanden virker også: ma = mg sin α − kv²."], [(k4 * 36) / m4, "Tyngdekomponenten mg sin α driver syklisten nedover bakken. Den må være med."]] },
      { nr: "c", sp: "Sammenlign svaret med akselerasjonen fra grafen.", forklar: true, poeng: 0.5, kap: KAP.to,
        punkter: [["Svaret (0,45 m/s²) stemmer godt med omtrent 0,5 m/s² fra grafen. Forskjellen kan skyldes avlesningen av grafen og at k er usikker", 0.5]],
        losning: ["Den utregnede akselerasjonen 0,45 m/s² stemmer godt med omtrent 0,5 m/s² fra stigningstallet til grafen ved 6,0 m/s.", "Den lille forskjellen kan komme av at det er vanskelig å lese av stigningstallet nøyaktig, av usikkerheten i k (den konstante farten er lest av grafen) og av at vi ser bort fra rullemotstand."] },
      { nr: "d1", figur: fig4d, ingress: "I et annet forsøk i den samme bakken lener syklisten seg framover.",
        sp: "Skisser en graf som viser hvordan farten som funksjon av tid kan bli i dette forsøket.", forklar: true, poeng: 1, kap: KAP.to,
        punkter: [["Grafen starter i null og har omtrent samme stigning i starten", 0.5], ["Grafen flater ut senere og når en høyere konstant fart enn i det første forsøket", 0.5]],
        losning: ["Grafen starter i origo med omtrent samme stigningstall, g sin α ≈ 0,68 m/s², siden luftmotstanden er liten ved lav fart.", "Den bøyer av senere og flater ut ved en høyere konstant fart enn 10,2 m/s."] },
      { nr: "d2", sp: "Forklar forskjellen mellom denne grafen og grafen fra det første forsøket.", forklar: true, poeng: 1, kap: KAP.to,
        punkter: [["Når syklisten lener seg fram, blir frontarealet mindre og formen mer strømlinjeformet, så k blir mindre", 0.5], ["Den konstante farten v = √(mg sin α / k) blir større, og det tar lengre tid før farten flater ut", 0.5]],
        losning: ["Syklisten får mindre frontareal og en mer strømlinjeformet form, så faktoren k blir mindre.", "Ved samme fart er luftmotstanden da mindre, og akselerasjonen er større. Den konstante farten er v = √(mg sin α / k), så den blir større når k blir mindre."] },
    ],
  }) });

  // 5) Bil i horisontal sving, dossert sving og over en bakketopp
  const m5 = 2000, v5 = 20, r5 = 100, R5 = 150, h5 = 10, al5 = rad(15);
  const bil = (x, y, v = 0) => `<g transform="rotate(${v} ${x} ${y})"><path d="M${x - 14} ${y - 4} L ${x - 14} ${y - 10} L ${x - 6} ${y - 10} L ${x - 3} ${y - 16} L ${x + 7} ${y - 16} L ${x + 10} ${y - 10} L ${x + 14} ${y - 10} L ${x + 14} ${y - 4} Z" fill="currentColor" fill-opacity=".35" stroke-width="1.2"/><circle cx="${x - 8}" cy="${y - 3}" r="3" fill="currentColor"/><circle cx="${x + 8}" cy="${y - 3}" r="3" fill="currentColor"/></g>`;
  const fig5a = svg(260, 50, pil(130, 22, 22, 22, 1.2) + pil(130, 22, 214, 22, 1.2) + txt(118, 12, "r", "middle", it) + linje(200, 40, 250, 40, 'stroke-width="1.6"') + bil(225, 40), "Bilen sett bakfra i en vannrett sving. Sentrum i svingen er avstanden r til venstre for bilen.");
  const fig5b = svg(260, 80, pil(130, 22, 22, 22, 1.2) + pil(130, 22, 214, 22, 1.2) + txt(118, 12, "r", "middle", it) + linje(140, 72, 250, 42, 'stroke-width="1.6"') + linje(140, 72, 250, 72, 'stroke-width="1"') + `<path d="M170 72 A 30 30 0 0 0 169 64" stroke-width="1"/>` + txt(180, 66, "α", "start", it) + bil(221, 50, -15),
    "Bilen sett bakfra i en dossert sving med dosseringsvinkelen alfa. Veibanen heller ned mot sentrum av svingen, som er avstanden r til venstre.");
  const fig5c = (() => {
    const cx = 170, cy = 175, Rr = 130, P = (v) => [cx + Rr * Math.sin(rad(v)), cy - Rr * Math.cos(rad(v))], bue = (v1, v2, ekstra) => { const [x1, y1] = P(v1), [x2, y2] = P(v2); return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A ${Rr} ${Rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" ${ekstra}/>`; };
    const [x0, y0] = P(-35), [x2, y2] = P(30);
    let t = `<path d="M10 128 C 40 128 ${(x0 - 40 * Math.cos(rad(35))).toFixed(1)} ${(y0 + 40 * Math.sin(rad(35))).toFixed(1)} ${x0.toFixed(1)} ${y0.toFixed(1)}" stroke-width="1.6"/>` + bue(-35, 45, 'stroke-width="1.6"') + bue(-90, -35, 'stroke-width="1" stroke-dasharray="4 4"') + bue(45, 70, 'stroke-width="1" stroke-dasharray="4 4"') +
      linje(cx, cy, x0, y0, 'stroke-width="1"') + txt((cx + x0) / 2 - 8, (cy + y0) / 2, "R", "end", it) + bil(cx, cy - Rr) + bil(x2, y2, 30) +
      stiplet(cx + 16, cy - Rr, 285, cy - Rr) + stiplet(x2 + 14, y2, 285, y2) + pil(278, cy - Rr - 14, 278, cy - Rr, 1) + pil(278, y2 + 14, 278, y2, 1) + txt(286, (cy - Rr + y2) / 2, "h", "start", it);
    return svg(310, 185, t, "Bilen kjører over en bakketopp som er en del av en loddrett sirkel med radius R. Bilen er vist på toppen og et stykke lenger fram, høyden h under toppen. Figuren er ikke i riktig størrelsesforhold.");
  })();
  const N5c = m5 * g - (m5 * v5 ** 2) / R5, th5 = Math.acos((R5 - h5) / R5), N5d = m5 * g * Math.cos(th5) - (m5 * v5 ** 2) / R5;
  udir("v2024", 5, { del: 2, kap: [KAP.sirkel], typer: ["regning"], temaer: ["sving", "loddrett-sirkel"] }, { tittel: "Bil i sving og over en bakketopp", lag: () => ({
    tekst: "En bil med masse 2000 kg kjører med konstant banefart 20 m/s gjennom en horisontal sving. Svingen er en del av en sirkelbane med radius <i>r</i> = 100 m. Se bort fra luftmotstand.", figur: fig5a,
    deler: [
      { nr: "a", sp: "Hvor stor er summen av kreftene som virker på bilen?", symbol: "ΣF", svar: (m5 * v5 ** 2) / r5, enhet: "N", sif: 2, poeng: 1, kap: KAP.sirkel,
        losning: ["Bilen har sentripetalakselerasjonen a = v²/r = (20 m/s)² / 100 m = 4,0 m/s² inn mot sentrum.", "ΣF = ma = 2000 kg · 4,0 m/s² = 8,0 · 10³ N, rettet inn mot sentrum av svingen."],
        feil: [[m5 * g, "Det er tyngden. Kraftsummen gir sentripetalakselerasjonen: ΣF = mv²/r."], [(m5 * v5) / r5, "Sentripetalakselerasjonen er v²/r."]] },
      { nr: "b", figur: fig5b, ingress: "Bilen kjører deretter med konstant banefart i en dossert sving. Svingen er en del av en horisontal sirkelbane med radius <i>r</i> = 100 m. Dosseringsvinkelen α = 15°.",
        sp: "Hvor stor er farten til bilen hvis det ikke virker sideveis friksjon mellom bilen og underlaget?", symbol: "v", svar: Math.sqrt(g * r5 * Math.tan(al5)), enhet: "m/s", sif: 2, poeng: 1.5, kap: KAP.sirkel,
        losning: ["Uten friksjon virker bare tyngden og normalkraften. Normalkraften står vinkelrett på veibanen og heller vinkelen α inn mot sentrum.", "Loddrett: N cos α = mg. Vannrett: N sin α = mv²/r.", "Deler vi likningene: tan α = v²/(gr), så v = √(gr tan α) = √(9,81 m/s² · 100 m · tan 15°) = 16 m/s."],
        feil: [[Math.sqrt((g * r5) / Math.tan(al5)), "Deler vi likningene, får vi tan α = v²/(gr)."]] },
      { nr: "c", figur: fig5c, ingress: "Etter svingen kjører bilen over en bakke. Den øverste delen av bakken er en del av en vertikal sirkelbane med radius <i>R</i> = 150 m. Bilen holder den samme konstante farten 20 m/s gjennom hele sirkelbanen. Figuren er ikke i riktig størrelsesforhold.",
        sp: "Bestem normalkraften som virker fra underlaget på bilen når bilen er på bakketoppen.", symbol: "N", svar: N5c, enhet: "N", sif: 2, poeng: 1.5, kap: KAP.sirkel,
        losning: ["På toppen peker sentripetalakselerasjonen loddrett ned mot sentrum. Med positiv retning nedover: mg − N = mv²/R.", "N = mg − mv²/R = 2000 kg · 9,81 m/s² − 2000 kg · (20 m/s)² / 150 m = 19 620 N − 5333 N = 1,4 · 10⁴ N."],
        feil: [[m5 * g + (m5 * v5 ** 2) / R5, "På toppen peker akselerasjonen ned mot sentrum, så N er mindre enn mg: mg − N = mv²/R."], [m5 * g, "Bilen har sentripetalakselerasjon på toppen, så N er ikke lik mg."]] },
      { nr: "d", sp: "Bestem normalkraften som virker fra underlaget på bilen når bilen er <i>h</i> = 10 m under bakketoppen.", symbol: "N", svar: N5d, enhet: "N", sif: 2, poeng: 2, kap: KAP.sirkel,
        losning: ["Radien til bilen danner vinkelen θ med loddlinja, der cos θ = (R − h)/R = 140/150, så θ = 21,0°.", "Langs radien inn mot sentrum: mg cos θ − N = mv²/R (farten er fortsatt 20 m/s).", "N = mg cos θ − mv²/R = 2000 kg · 9,81 m/s² · (140/150) − 5333 N = 18 312 N − 5333 N = 1,3 · 10⁴ N."],
        feil: [[m5 * g * Math.sin(th5) - (m5 * v5 ** 2) / R5, "Det er komponenten av tyngden langs radien som teller: mg cos θ, der cos θ = (R − h)/R."]] },
    ],
  }) });
})();

// Oppgave 6 og 7
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kode, linje, kryss, svg, txt, pil, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  // 6) Elektron mellom to horisontale plater
  const e = 1.60e-19, me = 9.11e-31, c = 3.00e8, U6 = 200, d6 = 0.1, v0 = 0.01 * c, al = (43 * Math.PI) / 180;
  const a6 = (e * U6) / d6 / me, t6 = (2 * v0 * Math.sin(al)) / a6, x6 = v0 * Math.cos(al) * t6;
  const fig6 = (() => {
    let t = `<rect x="60" y="14" width="240" height="5" fill="currentColor" fill-opacity=".55" stroke="none"/>` + `<rect x="60" y="120" width="58" height="5" fill="currentColor" fill-opacity=".55" stroke="none"/><rect x="128" y="120" width="172" height="5" fill="currentColor" fill-opacity=".55" stroke="none"/>` +
      `<path d="M60 16 Q 30 16 30 50 L 30 60 M30 80 L 30 90 Q 30 122 60 122" stroke-width="1.4"/>` + linje(22, 60, 38, 60, 'stroke-width="1.4"') + linje(26, 66, 34, 66, 'stroke-width="2.4"') + txt(42, 72, "+", "start", sm) + txt(16, 64, "U", "end", it);
    for (const x of [90, 140, 190, 240, 280]) t += txt(x, 6, "−", "middle", sm);
    for (const x of [90, 165, 210, 250]) t += txt(x, 136, "+", "middle", sm);
    t += `<path d="M123 120 Q 200 -18 277 120" stroke-width="1.2" stroke-dasharray="5 4"/>` + pil(123, 120, 146, 96, 1.8) + txt(150, 88, sub("v", "0"), "start", it) + stiplet(123, 120, 165, 120) + `<path d="M146 120 A 23 23 0 0 0 140 104" stroke-width="1"/>` + txt(152, 110, "α", "start", it) +
      txt(123, 136, "A", "middle") + txt(277, 136, "B", "middle");
    return svg(320, 145, t, "To vannrette plater med spenningen U. Den øverste plata er negativ og den nederste positiv. Et elektron kommer inn gjennom et hull i den nederste plata i punktet A med farten v0 skrått opp mot høyre, med vinkelen alfa med plata. Banen er en parabel som treffer den nederste plata igjen i punktet B.");
  })();
  udir("v2024", 6, { del: 2, kap: [KAP.el], typer: ["regning", "forklaring"], temaer: ["homogent-felt"] }, { tittel: "Elektron mellom horisontale plater", lag: () => ({
    tekst: "Et elektron blir sendt ut fra en kilde og kommer på skrå inn i et område mellom to horisontale plater. Spenningen over platene <i>U</i> = 200 V. Elektronet kommer inn gjennom et hull i den nederste plata ved et punkt A. Startfarten til elektronet <i>v</i><sub>0</sub> = 0,010<i>c</i>. Utgangsvinkelen α = 43°. Elektronet treffer den nederste plata i punktet B. Avstanden mellom platene er 10 cm. Figuren har ikke nødvendigvis riktige størrelsesforhold. Se bort fra alle andre krefter enn elektriske krefter i denne oppgaven.", figur: fig6,
    deler: [
      { nr: "a", sp: "Vis at elektronet bruker 1,2 · 10⁻⁸ sekunder mellom A og B.", forklar: true, poeng: 2.5, kap: KAP.el,
        punkter: [["E = U/d = 200 V / 0,10 m = 2,0 · 10³ V/m", 0.5], ["a = eE/m<sub>e</sub> = 3,5 · 10¹⁴ m/s², rettet nedover (mot den positive plata)", 1], ["Loddrett: v<sub>0</sub> sin α · t − ½at² = 0 gir t = 2v<sub>0</sub> sin α / a = 1,2 · 10⁻⁸ s", 1]],
        losning: ["Feltet mellom platene: E = U/d = 200 V / 0,10 m = 2,0 · 10³ V/m. Den nederste plata er positiv, så kraften på elektronet peker nedover.", "a = eE/m<sub>e</sub> = 1,60 · 10⁻¹⁹ C · 2,0 · 10³ V/m / 9,11 · 10⁻³¹ kg = 3,51 · 10¹⁴ m/s².", "v<sub>0</sub> = 0,010 · 3,00 · 10⁸ m/s = 3,00 · 10⁶ m/s, og den loddrette startfarten er v<sub>0</sub> sin 43° = 2,05 · 10⁶ m/s.", "Elektronet er tilbake på plata når y = v<sub>0</sub> sin α · t − ½at² = 0, altså t = 2v<sub>0</sub> sin α / a = 2 · 2,05 · 10⁶ / 3,51 · 10¹⁴ s = 1,17 · 10⁻⁸ s ≈ 1,2 · 10⁻⁸ s."] },
      { nr: "b", sp: "Bestem avstanden mellom A og B.", symbol: "s", svar: x6, enhet: "m", sif: 2, poeng: 1.5, kap: KAP.el, godta: [0.025],
        losning: ["Vannrett virker ingen kraft, så den vannrette farten v<sub>0</sub> cos α = 3,00 · 10⁶ m/s · cos 43° = 2,19 · 10⁶ m/s er konstant.", "s = v<sub>0</sub> cos α · t = 2,19 · 10⁶ m/s · 1,17 · 10⁻⁸ s = 0,026 m = 2,6 cm.", "Svaret ligger nær grensen mellom 2,5 og 2,6 cm (med e = 1,602 · 10⁻¹⁹ C blir det 2,55 cm), så begge godtas."],
        feil: [[v0 * t6, "Bare den vannrette komponenten av farten, v₀ cos α, flytter elektronet langs plata."], [v0 * Math.sin(al) * t6, "Den vannrette komponenten er v₀ cos α, ikke v₀ sin α."]] },
    ],
  }) });

  // 7) Stang på skinner i et magnetfelt
  const m7 = 0.01, L7 = 0.1, R7 = 0.5, B7 = 1.5, U7 = 1.0;
  const k7 = (B7 * B7 * L7 * L7) / (R7 * m7), a0 = (U7 * B7 * L7) / (R7 * m7), vT = U7 / (B7 * L7);
  const t7 = Math.log(1 / (1 - 1 / vT)) / k7, s7 = vT * (t7 - (1 - Math.exp(-k7 * t7)) / k7);
  const fig7 = (() => {
    let t = linje(40, 20, 290, 20, 'stroke-width="2"') + linje(40, 100, 290, 100, 'stroke-width="2"') + linje(40, 20, 40, 52) + linje(40, 68, 40, 100) + linje(30, 52, 50, 52, 'stroke-width="1.4"') + linje(34, 58, 46, 58, 'stroke-width="2.4"') + linje(30, 62, 50, 62, 'stroke-width="1.4"') + linje(34, 68, 46, 68, 'stroke-width="2.4"') +
      txt(26, 46, "+", "end", sm) + txt(26, 74, "−", "end", sm) + txt(18, 60, "U", "end", it);
    for (const x of [70, 120, 220, 255]) for (const y of [40, 80]) t += kryss(x, y, 4);
    t += txt(78, 30, "B", "start", it) + `<rect x="160" y="12" width="14" height="96" fill="currentColor" fill-opacity=".5" stroke="none"/>` + txt(184, 62, "m", "start", it) + pil(275, 60, 275, 22, 1) + pil(275, 60, 275, 98, 1) + txt(282, 60, "L", "start", it);
    return svg(310, 120, t, "To parallelle skinner i horisontalplanet med avstanden L. I venstre ende er skinnene koblet til en spenningskilde U med plusspolen på den øverste skinnen. En stang med masse m ligger på tvers av skinnene. Magnetfeltet B står vinkelrett på planet (kryss, inn i papirplanet).");
  })();
  udir("v2024", 7, { del: 2, kap: [KAP.mag, KAP.ind], typer: ["regning", "forklaring", "programmering"], temaer: ["magnetisk-kraft", "induksjon"] }, { tittel: "Stang på skinner med spenningskilde", lag: () => ({
    tekst: "Se bort fra luftmotstand i hele oppgaven.<br>En stang med masse <i>m</i> = 10 g kan gli friksjonsfritt på to parallelle skinner som ligger i horisontalplanet. Avstanden mellom skinnene <i>L</i> = 10 cm. Gå ut fra at den totale resistansen i den lukkede kretsen <i>R</i> = 0,50 Ω i hele oppgaven. Et homogent magnetfelt med flukstetthet <i>B</i> = 1,5 T står vinkelrett på horisontalplanet.<br>Når stanga ligger i ro, kobles det til en spenningskilde med spenning <i>U</i> = 1,0 V.", figur: fig7,
    deler: [
      { nr: "a1", sp: "Tegn kreftene som virker på stanga idet spenningen kobles til.", forklar: true, poeng: 0.5, kap: KAP.mag,
        punkter: [["Tyngden ned og normalkraften opp (like store), og den magnetiske kraften F = ILB langs skinnene (mot høyre i figuren)", 0.5]],
        losning: ["Loddrett virker tyngden mg ned og normalkraften fra skinnene opp. De er like store.", "Strømmen går fra plusspolen, gjennom den øverste skinnen og ned gjennom stanga. Med B inn i papirplanet gir F = IL × B en magnetisk kraft langs skinnene, bort fra spenningskilden (mot høyre i figuren)."] },
      { nr: "a2", sp: "Hvor stor er da akselerasjonen?", symbol: "a", svar: a0, enhet: "m/s²", sif: 2, poeng: 1.5, kap: KAP.mag,
        losning: ["I = U/R = 1,0 V / 0,50 Ω = 2,0 A.", "F = ILB = 2,0 A · 0,10 m · 1,5 T = 0,30 N.", "a = F/m = 0,30 N / 0,010 kg = 30 m/s²."],
        feil: [[(U7 * B7 * L7) / m7, "Strømmen er I = U/R = 2,0 A."], [(U7 / R7) * B7 * L7, "Det er kraften. Akselerasjonen er a = F/m."]] },
      { nr: "b", sp: "Forklar hvorfor det induseres en spenning når stanga har begynt å bevege seg.", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Når stanga beveger seg, øker arealet av kretsen og dermed den magnetiske fluksen gjennom den (eller: ladningene i stanga får en magnetisk kraft qv × B)", 0.5], ["Fluksendringen induserer en spenning ε = vBL (Faradays lov). Den motvirker spenningen fra kilden (Lenz' lov)", 0.5]],
        losning: ["Når stanga beveger seg bort fra kilden, blir arealet av den lukkede kretsen større, og den magnetiske fluksen Φ = BA øker.", "Etter Faradays lov induseres det da en spenning ε = dΦ/dt = BLv.", "Lenz' lov: den induserte spenningen virker mot endringen, altså mot spenningen fra kilden. (Vi kan også si at ladningene i stanga beveger seg i magnetfeltet og får en kraft qv × B langs stanga.)"] },
      { nr: "c", sp: "Vis at akselerasjonen til stanga når farten er <i>v</i>, er gitt ved <i>a</i> = (<i>UBL</i> − <i>vB</i>²<i>L</i>²)/(<i>Rm</i>).", forklar: true, poeng: 1.5, kap: KAP.ind,
        punkter: [["Den induserte spenningen vBL virker mot U, så I = (U − vBL)/R", 0.5], ["F = ILB = (U − vBL)BL/R", 0.5], ["a = F/m = (UBL − vB²L²)/(Rm)", 0.5]],
        losning: ["Den induserte spenningen er ε = vBL og virker mot kildespenningen. Den samlede spenningen i kretsen er U − vBL.", "I = (U − vBL)/R.", "Den magnetiske kraften på stanga: F = ILB = (U − vBL)BL/R = (UBL − vB²L²)/R.", "a = F/m = (UBL − vB²L²)/(Rm)."] },
      { nr: "d1", ingress: kode(["U = 1.0", "B = 1.5", "R = 0.50", "m = 0.010", "L = 0.10", "", "v = 0", "s = 0", "t = 0", "dt = 0.00001", "", "while v <= 1.0:", "    a =", "    v =", "    s =", "    t =", "print(t)"]),
        sp: "Hvor lang tid tar det før farten er 1,0 m/s? Du kan ta utgangspunkt i koden.", symbol: "t", svar: t7, enhet: "s", sif: 2, poeng: 2, kap: KAP.ind,
        losning: ["Linje 13–16 fylles ut slik:", kode(["U = 1.0", "B = 1.5", "R = 0.50", "m = 0.010", "L = 0.10", "", "v = 0", "s = 0", "t = 0", "dt = 0.00001", "", "while v <= 1.0:", "    a = (U*B*L - v*B**2*L**2)/(R*m)", "    v = v + a*dt", "    s = s + v*dt", "    t = t + dt", "print(t, s)"]), "Programmet gir t = 0,036 s.", "(Kontroll: a = 30 − 4,5v, så farten nærmer seg 6,7 m/s. Analytisk er t = ln(30/25,5)/4,5 s = 0,036 s.)"],
        feil: [[1 / a0, "Akselerasjonen er ikke konstant. Den minker når farten øker, så tida blir lengre enn v/a₀."]] },
      { nr: "d2", sp: "Hvor langt har stanga beveget seg når farten er 1,0 m/s?", symbol: "s", svar: s7, enhet: "m", sif: 2, poeng: 1.5, kap: KAP.ind, godta: [0.018],
        losning: ["Med s = s + v*dt i løkka (se d1) skriver programmet ut s = 0,019 m (1,9 cm)."],
        feil: [[0.5 * a0 * (1 / a0) ** 2, "Akselerasjonen er ikke konstant, så s = ½at² gjelder ikke. Summer s = s + v*dt i programmet."]] },
    ],
  }) });
})();
