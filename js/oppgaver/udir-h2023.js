// Eksamen i Fysikk 2 (REA3039) høsten 2023, fra Utdanningsdirektoratet. Se js/oppgaver/eksamen-udir.js.
// Settet har ikke poeng. Poengfordelingen her er fysikklab.no sin.
// Oppgave 1, a–j
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, kode, linje, svg, txt, pil, kule, stiplet } = U;
  const it = 'font-style="italic"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const P = [];
  P.push({ sp: `Vi kan bestemme massen, <i>m</i>, til et ion ved å måle radien, <i>r</i>, til banen ionet følger gjennom et magnetfelt med flukstetthet (feltstyrke) <i>B</i>. Da bruker vi formelen <i>m</i> = ${br("<i>qBr</i>", "<i>v</i>")}, hvor <i>q</i> er ladningen til ionet og <i>v</i> er farten til ionet. Størrelsene <i>B</i>, <i>r</i> og <i>v</i> er alle målt med en usikkerhet på 2 %.<br>Hvor stor er usikkerheten i <i>m</i>?`,
    valg: ["2 %", "4 %", "6 %", "8 %"], riktig: 2, kap: KAP.mag,
    forklaring: "I et produkt eller en kvotient legger vi sammen de relative usikkerhetene: Δm/m = ΔB/B + Δr/r + Δv/v = 2 % + 2 % + 2 % = 6 %." });
  P.push({ sp: "Ei kule skytes med startfart <i>v</i> fra et horisontalt underlag. Startfarten danner utgangsvinkelen α med underlaget, der 0° &lt; α &lt; 45°. Kula lander etter tiden <i>t</i><sub>0</sub>. Se bort fra luftmotstand.<br>Kula skytes på nytt med startfart <i>v</i> og utgangsvinkel 2α. Kula lander nå etter tiden <i>t</i><sub>1</sub>.<br>Hva er riktig om tiden <i>t</i><sub>1</sub>?",
    valg: ["<i>t</i><sub>1</sub> &lt; <i>t</i><sub>0</sub>", "<i>t</i><sub>1</sub> = <i>t</i><sub>0</sub>", "<i>t</i><sub>1</sub> &gt; <i>t</i><sub>0</sub>", "Det er umulig å vite om kastet tar kortere, like lang eller lengre tid."], riktig: 2, kap: KAP.to,
    forklaring: "Flytida er t = 2v sin α / g. Siden α &lt; 45°, er 2α &lt; 90°, og da er sin 2α &gt; sin α. Den loddrette startfarten blir større, så t<sub>1</sub> &gt; t<sub>0</sub>." });
  // c og d) Bil og ball, sett ovenfra
  const bil = (x, y, stiplet_) => `<rect x="${x}" y="${y}" width="34" height="16" rx="6" fill="currentColor" fill-opacity="${stiplet_ ? ".08" : ".25"}"${stiplet_ ? ' stroke-dasharray="3 2"' : ""}/>`;
  const figC = svg(150, 80, `<rect x="14" y="8" width="44" height="22" rx="7" fill="currentColor" fill-opacity=".15"/>` + txt(36, 20, "Bil", "middle") + pil(58, 22, 118, 22, 1.2) + txt(124, 18, "v", "start", it) + kule(30, 38, 4) + txt(38, 46, "Ball", "start", 'font-size="11"') + pil(30, 44, 30, 74, 1.2),
    "Sett ovenfra: Bilen kjører mot høyre med farten v. Ballen kastes ut av vinduet vinkelrett på fartsretningen, altså rett ut til siden.");
  const bilAlt = (bx, navn) => svg(180, 80, bil(14, 12, true) + `<circle cx="31" cy="34" r="4" fill="none" stroke-dasharray="2 2"/>` + bil(110, 12, false) + `<circle cx="${bx}" cy="64" r="4.5" fill="currentColor" fill-opacity=".7"/>`, navn);
  const cAlt = [
    bilAlt(8, "Alternativ A: Ballen lander bak stedet der den ble kastet."),
    bilAlt(72, "Alternativ B: Ballen lander et stykke framover, men bak bilen."),
    bilAlt(127, "Alternativ C: Ballen lander rett ut til siden for bilen."),
    bilAlt(170, "Alternativ D: Ballen lander foran bilen."),
  ];
  P.push({ figur: figC, sp: "En bil kjører med en konstant fart <i>v</i> mot høyre. En ball kastes ut av bilvinduet vinkelrett på fartsretningen til bilen, som vist i figuren. Se bort fra luftmotstand.<br>Posisjonen til bilen og posisjonen til ballen idet ballen blir kastet, er stiplet i figurene under.<br>Hvilken figur viser best sammenhengen mellom posisjonen til bilen og posisjonen til ballen idet ballen lander?",
    valg: cAlt, riktig: 2, kap: KAP.to,
    forklaring: "Ballen har den samme farten v framover som bilen når den kastes. Uten luftmotstand virker det ingen vannrett kraft på ballen i fartsretningen, så den holder følge med bilen og lander rett ut til siden for den (C)." });
  P.push({ sp: "Vi ser fortsatt på situasjonen med bilen og ballen i forrige oppgave, men nå ser vi ikke bort fra luftmotstanden. Det er vindstille i forhold til bakken.<br>Hvilken figur viser best sammenhengen mellom posisjonen til bilen og posisjonen til ballen idet ballen lander?",
    valg: cAlt, riktig: 1, kap: KAP.to,
    forklaring: "Ballen har fortsatt farten v framover når den kastes, men luftmotstanden bremser den. Ballen kommer derfor kortere fram enn bilen, men lander et stykke framover fra stedet der den ble kastet (B)." });
  // e) Kloss opp og ned et skråplan
  const figE = svg(200, 70, linje(10, 62, 60, 62, 'stroke-width="2"') + `<path d="M60 62 Q 70 62 80 57" stroke-width="2"/>` + linje(80, 57, 190, 8, 'stroke-width="2"') + `<rect x="126" y="19" width="18" height="12" fill="currentColor" fill-opacity=".6" transform="rotate(-24 135 31)"/>` + pil(150, 16, 168, 8, 1),
    "En kloss glir oppover et skråplan.");
  const vtGraf = (d, navn) => svg(150, 100, pil(14, 92, 14, 6, 1) + linje(14, 50, 140, 50, 'stroke-width="1"') + txt(22, 14, "Fart", "start", 'font-size="11"') + txt(140, 44, "Tid", "end", 'font-size="11"') + `<path d="${d}" stroke-width="2"/>`, navn);
  const eAlt = [
    vtGraf("M16 14 L 56 50 L 132 82", "Alternativ A: To rette linjer. Farten avtar raskt til null og blir så negativ med en slakere linje."),
    vtGraf("M16 12 C 50 14, 60 40, 76 54 S 110 86, 132 88", "Alternativ B: En krum kurve som går fra positiv til negativ fart."),
    vtGraf("M16 24 L 78 50 L 128 92", "Alternativ C: To rette linjer. Farten avtar sakte til null og blir så negativ med en brattere linje."),
    vtGraf("M16 12 C 24 40, 40 50, 70 50 S 110 60, 132 86", "Alternativ D: Farten avtar raskt, holder seg nær null en stund og blir så negativ."),
  ];
  P.push({ figur: figE, sp: "En kloss glir oppover et skråplan, snur og glir ned igjen. Vi ser bort fra luftmotstanden, men vi ser <b>ikke</b> bort fra friksjonen mellom klossen og underlaget.<br>Hvilken graf viser best klossen sin fart som funksjon av tid?",
    valg: eAlt, riktig: 0, kap: KAP.to,
    forklaring: "På vei opp peker både tyngdekomponenten og friksjonen nedover planet: |a<sub>opp</sub>| = g sin θ + µg cos θ. På vei ned peker friksjonen oppover: |a<sub>ned</sub>| = g sin θ − µg cos θ. Akselerasjonen er konstant i hver del, så grafen består av to rette linjer, og den er brattere før klossen snur enn etter (A)." });
  const figF = svg(110, 100, `<circle cx="55" cy="50" r="40" stroke-width="1" stroke-dasharray="4 3"/>` + linje(55, 50, 92, 50, 'stroke-width="1.6"') + kule(95, 50, 4), "Ei kule i ei snor beveger seg i en horisontal sirkelbane, sett ovenfra.");
  P.push({ figur: figF, sp: "Ei kule beveger seg med konstant banefart i en horisontal sirkelbane.<br>Hva er riktig om kraftsummen på kula?",
    valg: ["Kraftsummen er null.", "Kraftsummen er rettet inn mot sentrum av sirkelbanen.", "Kraftsummen er rettet ut fra sentrum av sirkelbanen.", "Kraftsummen er parallell med fartsretningen."], riktig: 1, kap: KAP.sirkel,
    forklaring: "Ved konstant banefart er akselerasjonen sentripetalakselerasjonen, som peker inn mot sentrum. Etter Newtons 2. lov peker da kraftsummen også inn mot sentrum." });
  // g) Loop
  const figG = (() => {
    const c = [80, 70], R = 56; let t = `<circle cx="${c[0]}" cy="${c[1]}" r="${R}" stroke-width="3" stroke-opacity=".5"/>`;
    for (const [v, n, dx, dy] of [[90, "1", 0, 22], [45, "2", -14, 16], [-90, "3", 0, -14], [180, "4", 16, 5]]) {
      const x = c[0] + (R - 5) * Math.cos((v * Math.PI) / 180), y = c[1] - (R - 5) * Math.sin((v * Math.PI) / 180);
      t += kule(x, y, 5) + txt(x + dx, y + dy, n, "middle");
    }
    return svg(160, 140, t, "En vertikal loop. Motorsykkelen er vist i fire posisjoner: 1 på toppen, 2 halvveis mellom toppen og høyre side, 3 i bunnen og 4 på venstre side.");
  })();
  P.push({ figur: figG, sp: "En motorsyklist kjører med konstant banefart inni en vertikal loop. Figuren viser motorsykkelen i fire ulike posisjoner.<br>Ranger størrelsen på normalkraften fra underlaget på motorsykkelen i de fire ulike posisjonene fra minst til størst.",
    valg: ["1, 4, 2, 3", "1, 2, 4, 3", "4, 1, 3, 2", "4, 3, 1, 2"], riktig: 1, kap: KAP.sirkel,
    forklaring: "Med vinkelen φ målt fra toppen av loopen er N + mg cos φ = mv²/r, altså N = mv²/r − mg cos φ. Banefarten er konstant, så N er minst der cos φ er størst: toppen (1) &lt; posisjon 2 (cos φ ≈ 0,7) &lt; siden (4, cos φ = 0) &lt; bunnen (3, cos φ = −1)." });
  const figH = svg(220, 110, `<circle cx="60" cy="70" r="34" fill="currentColor" fill-opacity=".2"/>` + txt(24, 34, "M", "end", it) + stiplet(60, 70, 196, 16) + kule(200, 14, 3) + txt(207, 12, "m", "start", it) + txt(132, 36, "d", "middle", it),
    "En planet med masse M og en astronaut med masse m i avstanden d fra sentrum av planeten.");
  P.push({ figur: figH, sp: `En astronaut med masse <i>m</i> er i en avstand <i>d</i> fra sentrum av en planet med masse <i>M</i>. Både astronauten og planeten er langt unna alle andre himmellegemer.<br>Hva viser uttrykket ${br("γ<i>M</i>", "<i>d</i>²")}?`,
    valg: ["gravitasjonsfeltstyrken ved astronauten", "unnslipningsfarten til astronauten", "gravitasjonskraften på astronauten", "den potensielle energien til astronauten"], riktig: 0, kap: KAP.grav,
    forklaring: "Gravitasjonsfeltstyrken er g = G/m = γM/d². Gravitasjonskraften er γmM/d², og den potensielle energien er −γmM/d." });
  const figI = svg(150, 120, `<circle cx="75" cy="68" r="44" fill="currentColor" fill-opacity=".2"/>` + `<rect x="69" y="16" width="12" height="9" fill="currentColor"/>` + txt(86, 14, "m", "start", it) + txt(26, 36, "M", "end", it) + stiplet(75, 68, 106, 99) + txt(96, 78, "R", "start", it) + `<path d="M40 22 A 50 50 0 0 1 112 20" stroke-width="1"/>` + pil(108, 18, 114, 22, 1),
    "En planet med masse M og radius R som roterer. Et legeme med masse m ligger på overflata ved ekvator.");
  P.push({ figur: figI, sp: "En planet har masse <i>M</i> og radius <i>R</i>. Et legeme med masse <i>m</i> er i ro på planetens overflate ved ekvator. Planeten roterer svært fort, slik at normalkraften på legemet er halvparten av gravitasjonskraften.<br>Hva er riktig uttrykk for summen av kreftene på legemet?",
    valg: [`Σ<i>F</i> = ${br("2γ<i>mM</i>", "<i>R</i>²")}`, `Σ<i>F</i> = ${br("γ<i>mM</i>", "2<i>R</i>²")}`, `Σ<i>F</i> = ${br("γ<i>mM</i>", "4<i>R</i>²")}`, "Σ<i>F</i> = 0"], riktig: 1, kap: KAP.grav,
    forklaring: "Legemet følger planeten rundt i en sirkelbane, så kraftsummen er ikke null. Gravitasjonskraften G = γmM/R² peker inn mot sentrum, og normalkraften N = G/2 peker ut. ΣF = G − N = G/2 = γmM/(2R²)." });
  const figJ = svg(200, 72, `<circle cx="24" cy="34" r="9" fill="currentColor" fill-opacity=".2"/>` + txt(24, 34, "A", "middle", 'font-size="11"') + txt(24, 14, "m", "middle", it) + txt(24, 60, "q", "middle", it) + stiplet(34, 34, 158, 34) + `<circle cx="172" cy="34" r="14" fill="currentColor" fill-opacity=".2"/>` + txt(172, 34, "B", "middle", 'font-size="11"') + txt(172, 64, "Q", "middle", it),
    "Partikkel A med masse m og ladning q til venstre og partikkel B med ladning Q til høyre.");
  P.push({ figur: figJ, ingress: kode(["q = 1.5e-8", "Q = 2*q", "k = 8.99e9", "m = 0.00005", "", "t = 0", "r = 0.01          # Posisjon ved t = 0", "v = 0             # Fart ved t = 0", "dt = 0.0001", "", "while r < 0.1:", "    a =", "    v = v + a*dt", "    r = r + v*dt", "    t = t + dt", "print(v)"]),
    sp: "En partikkel A med masse <i>m</i> og ladning <i>q</i> slippes fra ro i nærheten av en annen partikkel B med ladning <i>Q</i>. Partikkel B holdes fast. Programmet regner ut farten til partikkel A når den er 0,1 meter fra B.<br>Hva er riktig kode for linje 12?",
    valg: ["<code>a = k*q*Q/(r*m)</code>", "<code>a = k*q*Q/(r**2*m)</code>", "<code>a = k*Q/(r*m)</code>", "<code>a = k*Q/(r**2*m)</code>"], riktig: 1, kap: KAP.el,
    forklaring: "Coulombs lov gir F = kqQ/r², og Newtons 2. lov gir a = F/m = kqQ/(r²m). I Python blir det <code>a = k*q*Q/(r**2*m)</code>." });
  U.h2023_1 = P;
})();

// Oppgave 1, k–t
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, kode, tabell, linje, kryss, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const P = U.h2023_1;
  const tab2 = (h, rader) => tabell(["", ...h], rader.map((r, i) => ["ABCD"[i], ...r]));
  // k) Ladd partikkel mellom plater
  const figK = (() => {
    let t = `<rect x="80" y="14" width="110" height="6" fill="currentColor" fill-opacity=".4"/><rect x="80" y="84" width="110" height="6" fill="currentColor" fill-opacity=".4"/>`;
    for (let x = 88; x <= 182; x += 10) t += linje(x, 20, x, 84, 'stroke-width=".6" stroke-opacity=".6"');
    t += pil(182, 40, 182, 72, 1.2) + txt(196, 64, "E", "start", it) + kule(14, 52, 4) + pil(22, 52, 54, 52, 1.2) + txt(36, 42, sub("v", "0"), "middle", it) + `<path d="M18 52 L 80 52 Q 150 50 190 30 Q 215 18 245 4" stroke-width="1" stroke-dasharray="3 3"/>`;
    return svg(250, 100, t, "En partikkel kommer inn vannrett med farten v0 mellom to vannrette plater. Det elektriske feltet peker loddrett nedover. Den stiplede banen bøyer av oppover mellom platene.");
  })();
  P.push({ figur: figK, sp: "En ladd partikkel beveger seg med farten <i>v</i><sub>0</sub> horisontalt inn mellom to ladde plater. Det elektriske feltet mellom platene har retning vertikalt nedover. Den stiplede linja viser partikkelbanen.<br>Hvilket fortegn har ladningen på partikkelen, og hva er riktig om farten <i>v</i> til partikkelen etter at den har passert feltet?" + tab2(["Ladning", "Fart"], [["positiv", "<i>v</i> &gt; <i>v</i><sub>0</sub>"], ["positiv", "<i>v</i> = <i>v</i><sub>0</sub>"], ["negativ", "<i>v</i> &gt; <i>v</i><sub>0</sub>"], ["negativ", "<i>v</i> = <i>v</i><sub>0</sub>"]]),
    valg: ["A", "B", "C", "D"], riktig: 2, kap: KAP.el,
    forklaring: "Partikkelen bøyes av oppover, mot feltretningen. Kraften er altså motsatt rettet feltet, og ladningen er negativ. Den elektriske kraften gjør positivt arbeid fordi partikkelen flytter seg i kraftretningen, så farten øker: v &gt; v<sub>0</sub>." });
  // l) Elektron i E- og B-felt
  const figL = (() => {
    let t = "";
    for (const y of [12, 50, 88, 126]) { for (const x of [20, 60, 100, 140]) t += kryss(x, y, 3); t += pil(160, y + 10, 8, y + 10, 0.9); }
    t += txt(160, 6, "B", "end", it) + txt(4, 150, "E", "start", it) + kule(56, 66, 2.5) + txt(48, 70, "R", "end") + kule(140, 112, 2.5) + txt(148, 116, "S", "start");
    return svg(175, 155, t, "Et område med magnetfelt inn i papirplanet (kryss) og et elektrisk felt som peker mot venstre (piler). Punktet R ligger oppe til venstre og punktet S nede til høyre.");
  })();
  P.push({ figur: figL, sp: "Et elektron er i et område hvor det er både et homogent elektrisk felt og et homogent magnetisk felt. Se figur. Det elektriske feltet peker mot venstre. Et elektron følger en bane i papirplanet gjennom punktene S og R.<br>Hva er riktig?",
    valg: ["Elektronet følger en sirkelbane.", "Den magnetiske kraften på elektronet er konstant.", "Den magnetiske kraften utfører et arbeid på elektronet.", "Elektronet har minst fart ved punktet R."], riktig: 3, kap: KAP.mag,
    forklaring: "Den magnetiske kraften står alltid vinkelrett på farten og gjør ikke arbeid (C er feil), og den skifter retning når farten skifter retning (B er feil). Den elektriske kraften på elektronet er konstant og peker mot høyre, så banen blir ikke en sirkel (A er feil). Bare den elektriske kraften gjør arbeid. R ligger lenger til venstre enn S, og når elektronet beveger seg mot venstre, gjør den elektriske kraften negativt arbeid. Farten er derfor minst i R (D)." });
  // m) To partikler i magnetfelt
  const figM = (() => {
    let t = "";
    for (let x = 100; x <= 240; x += 20) for (let y = 12; y <= 132; y += 20) t += `<circle cx="${x}" cy="${y}" r="1.4" fill="currentColor" stroke="none"/>`;
    t += txt(246, 10, "B", "start", it) + kule(10, 72, 3) + kule(10, 86, 3) + `<path d="M13 72 L 100 72 A 30 30 0 0 0 100 12" stroke-width="1" stroke-dasharray="3 2"/>` + kule(100, 12, 4) + txt(92, 10, "Partikkel A", "end", 'font-size="11"') +
      `<path d="M13 86 L 100 86 Q 160 86 200 132" stroke-width="1" stroke-dasharray="3 2"/>` + kule(200, 132, 4) + txt(206, 146, "Partikkel B", "start", 'font-size="11"');
    return svg(290, 150, t, "Et magnetfelt ut av papirplanet (prikker) til høyre. To partikler kommer inn parallelt mot høyre. Partikkel A bøyer av oppover i en liten halvsirkel. Partikkel B bøyer av nedover i en mye større bue.");
  })();
  P.push({ figur: figM, sp: "Partiklene A og B beveger seg parallelt i papirplanet med like stor fart. Deretter kommer de inn i et område hvor det er et homogent magnetfelt. Banene til partiklene er vist på figuren. Partikkel B har masse <i>m</i>.<br>Hva er riktig om ladningen og massen til partikkel A?" + tab2(["Ladning til partikkel A", "Masse til partikkel A"], [["positiv", "større enn <i>m</i>"], ["positiv", "mindre enn <i>m</i>"], ["negativ", "større enn <i>m</i>"], ["negativ", "mindre enn <i>m</i>"]]),
    valg: ["A", "B", "C", "D"], riktig: 3, kap: KAP.mag,
    forklaring: "Feltet peker ut av papiret. For en positiv partikkel som beveger seg mot høyre, peker qv × B nedover. B bøyes nedover og er positiv, og A bøyes oppover og er negativ. Radien er r = mv/(|q|B). Med samme fart (og like stor ladning) betyr mindre radius mindre masse, så A har mindre masse enn m." });
  // n) Kryssende ledere
  const figN = (() => {
    const a = (20 * Math.PI) / 180, c = [130, 80], L = 125, dx = L * Math.cos(a), dy = L * Math.sin(a);
    let t = stiplet(c[0], 4, c[0], 156) + stiplet(10, c[1], 250, c[1]) + txt(c[0] + 6, 12, "L1", "start", 'font-size="11"') + txt(252, c[1] - 6, "L2", "end", 'font-size="11"');
    t += linje(c[0] - dx, c[1] + dy, c[0] + dx, c[1] - dy, 'stroke-width="2"') + pil(c[0] + dx - 30, c[1] - dy + 30 * Math.tan(a), c[0] + dx, c[1] - dy, 1.4) + txt(c[0] + dx, c[1] - dy - 6, "I", "end", it);
    t += linje(c[0] - dx, c[1] - dy, c[0] + dx, c[1] + dy, 'stroke-width="2"') + pil(c[0] + dx + 18, c[1] + dy + 8, c[0] + dx - 4, c[1] + dy - 1.5, 1.4) + txt(c[0] + dx + 6, c[1] + dy - 8, "I", "start", it);
    for (const [x, y, n, ox, oy] of [[c[0] + 70, c[1], "1", 0, -13], [c[0], c[1] - 50, "2", -8, 0], [c[0] - 70, c[1], "3", 0, -13], [c[0], c[1] + 50, "4", -8, 0]]) t += kule(x, y, 3) + txt(x + ox, y + oy, n, ox ? "end" : "middle");
    return svg(260, 160, t, "To rette ledere krysser hverandre i et lite vinkel med vannrett. I den ene lederen går strømmen fra nede til venstre mot oppe til høyre. I den andre går strømmen fra nede til høyre mot oppe til venstre. Den loddrette linja L1 og den vannrette linja L2 halverer vinklene mellom lederne. Punkt 1 ligger til høyre og punkt 3 til venstre på L2. Punkt 2 ligger over og punkt 4 under krysset på L1.");
  })();
  P.push({ figur: figN, sp: "To lange, rette, isolerte ledere ligger i kryss over hverandre i et plan og fører den samme strømmen <i>I</i>. Strømretningene i lederne er vist på figuren. De to stiplede linjene, L1 og L2, er vinkelhalveringslinjene mellom lederne. Det er markert fire punkter på linjene.<br>I hvilke punkter er det samlede magnetfeltet fra de to lederne null?",
    valg: ["punkt 1 og 4", "punkt 2 og 3", "punkt 2 og 4", "punkt 1 og 3"], riktig: 2, kap: KAP.mag,
    forklaring: "Punktene på en vinkelhalveringslinje har lik avstand til begge lederne, så feltbidragene er like store. Feltet blir null der bidragene har motsatt retning. Med høyrehåndsregelen: I punkt 2 gir lederen med strøm mot oppe til høyre felt ut av papiret, mens lederen med strøm mot oppe til venstre gir felt inn i papiret. Summen er null. I punkt 4 er det det samme med motsatte retninger. I punkt 1 og 3 peker bidragene samme vei og forsterker hverandre." });
  // o) Tre strømsløyfer
  const figO = (() => {
    const rute = (x0, innhold, tekst1, tekst2, n) => {
      let t = `<rect x="${x0}" y="2" width="150" height="150" stroke-width=".8"/>` + txt(x0 + 6, 16, n, "start");
      for (let x = x0 + 18; x < x0 + 140; x += 24) for (let y = 30; y < 118; y += 22) t += kryss(x, y, 3);
      return t + innhold + txt(x0 + 6, 132, tekst1, "start", 'font-size="11"') + txt(x0 + 6, 146, tekst2, "start", 'font-size="11"');
    };
    let t = rute(2, `<rect x="60" y="40" width="70" height="60" stroke-width="1.6"/>` + pil(130, 70, 148, 70, 1.2), "Strømsløyfe på vei", "ut av feltet mot høyre", "1");
    t += rute(156, linje(176, 40, 300, 40, 'stroke-width="1.6"') + linje(176, 100, 300, 100, 'stroke-width="1.6"') + linje(176, 40, 176, 100, 'stroke-width="1.6"') + linje(240, 34, 240, 106, 'stroke-width="3"') + pil(240, 70, 266, 70, 1.2), "Leder glir på to", "skinner mot høyre", "2");
    t += rute(310, `<circle cx="385" cy="70" r="34" stroke-width="1.6"/>`, "Magnetisk", "flukstetthet minker", "3");
    return svg(462, 156, t, "Tre ruter med magnetfelt inn i papirplanet (kryss). 1: En kvadratisk strømsløyfe er på vei ut av feltet mot høyre. 2: En leder glir mot høyre på to skinner, slik at arealet i kretsen til venstre for lederen øker. 3: En sirkulær sløyfe i et felt der flukstettheten minker.");
  })();
  P.push({ ingress: figO, sp: "Figuren viser tre lukkede strømsløyfer i ulike situasjoner i et homogent magnetfelt. Figurtekstene forteller om årsaken til induksjonsstrømmene.<br>I hvilke situasjoner går induksjonsstrømmen med klokka?",
    valg: ["1 og 2", "1 og 3", "2 og 3", "1, 2 og 3"], riktig: 1, kap: KAP.ind,
    forklaring: "Feltet peker inn i papiret. Etter Lenz' lov motvirker den induserte strømmen endringen i fluks. 1: Fluksen inn i papiret avtar, så strømmen lager felt inn i papiret, altså med klokka. 2: Arealet i kretsen øker, så fluksen inn i papiret øker. Strømmen lager felt ut av papiret, altså mot klokka. 3: Fluksen inn i papiret avtar, så strømmen går med klokka." });
  // p) Romskip og to personer
  const figP = svg(260, 120, stiplet(4, 30, 256, 30) + `<path d="M90 22 L 190 22 Q 214 22 226 30 Q 214 38 190 38 L 90 38 Z" fill="currentColor" fill-opacity=".2"/>` + `<path d="M90 22 L 78 12 L 102 22 M90 38 L 78 48 L 102 38" stroke-width="1.2"/>` + pil(150, 8, 90, 8, 0.8) + pil(150, 8, 226, 8, 0.8) +
    linje(4, 96, 256, 96, 'stroke-width="2"') + `<circle cx="70" cy="70" r="5"/>` + linje(70, 75, 70, 90) + linje(70, 90, 64, 96) + linje(70, 90, 76, 96) + `<circle cx="190" cy="70" r="5"/>` + linje(190, 75, 190, 90) + linje(190, 90, 184, 96) + linje(190, 90, 196, 96) + pil(130, 110, 70, 110, 0.8) + pil(130, 110, 190, 110, 0.8),
    "Et romskip beveger seg parallelt med linja mellom to personer som står på jorda. Lengden av romskipet og avstanden mellom personene er markert med piler.");
  P.push({ figur: figP, sp: "Et romskip har svært høy fart i forhold til jorda. En romfarer om bord måler lengden av romskipet til å være <i>L</i><sub>0</sub>. Observert fra jorda er lengden av romskipet <i>L</i>. To personer på jorda måler at avstanden mellom dem er <i>D</i><sub>0</sub>. Observert fra romskipet er avstanden mellom personene <i>D</i>. Romskipet beveger seg parallelt med linja mellom de to personene.<br>Hva er riktig?",
    valg: ["<i>D</i> &gt; <i>D</i><sub>0</sub> og <i>L</i> &gt; <i>L</i><sub>0</sub>", "<i>D</i> &lt; <i>D</i><sub>0</sub> og <i>L</i> &gt; <i>L</i><sub>0</sub>", "<i>D</i> &gt; <i>D</i><sub>0</sub> og <i>L</i> &lt; <i>L</i><sub>0</sub>", "<i>D</i> &lt; <i>D</i><sub>0</sub> og <i>L</i> &lt; <i>L</i><sub>0</sub>"], riktig: 3, kap: KAP.rel,
    forklaring: "En lengde er lengst (egenlengden) i systemet der gjenstanden er i ro. Romskipet er i ro i forhold til romfareren, så L &lt; L<sub>0</sub>. Avstanden mellom personene er i ro i forhold til jorda, så D &lt; D<sub>0</sub>." });
  P.push({ ingress: kode(["from pylab import *", "", "def f(m,c,v):", "    return m*c**2/(sqrt(1 - (v/c)**2)) - m*c**2", "", "m = 9.11e-31", "c = 3.00e8", "dv = 0.01*c", "v = 0", "v_liste = [v]", "f_liste = [0]", "", "while v < 0.99*c:", "    v = v + dv", "    v_liste.append(v)", "    f_liste.append(f(m,c,v))", "plot(v_liste, f_liste)", "show()"]),
    sp: "Programmet gjør en beregning på et elektron.<br>Hva viser grafen programmet skriver ut?",
    valg: ["potensiell energi som funksjon av fart", "kinetisk energi som funksjon av fart", "bevegelsesmengde som funksjon av fart", "totalenergi som funksjon av fart"], riktig: 1, kap: KAP.rel,
    forklaring: "Funksjonen regner ut γmc² − mc² = E − E<sub>0</sub> = E<sub>k</sub>, altså den relativistiske kinetiske energien. Programmet plotter den som funksjon av farten." });
  P.push({ sp: "Et ion blir akselerert fra ro av en spenning <i>U</i> og får de Broglie-bølgelengden λ.<br>Hvordan endres bølgelengden dersom vi øker spenningen?",
    valg: ["Bølgelengden øker.", "Bølgelengden er uendret.", "Bølgelengden minker.", "Det kan vi ikke vite uten at massen til ionet er kjent."], riktig: 2, kap: KAP.kvant,
    forklaring: "qU = p²/(2m) gir p = √(2mqU) og λ = h/p = h/√(2mqU). Når U øker, øker p, og λ minker, uansett hva massen er." });
  // s) |Ψ|² for to partikler
  const psiGraf = (amp, navn, tittel) => {
    const x0 = 16, y0 = 104, b = 160, n = amp.length; let d = `M${x0} ${y0}`;
    for (let i = 0; i <= 400; i++) { const x = (i / 400) * b, k = Math.min(n - 1, Math.floor((x / b) * n)), s = Math.sin((Math.PI * x * n) / b); d += ` L${(x0 + x).toFixed(1)} ${(y0 - 80 * amp[k] * s * s).toFixed(1)}`; }
    return svg(190, 128, pil(x0, y0 + 6, x0, 6, 1) + pil(x0, y0, x0 + b + 10, y0, 1) + txt(x0 + 6, 14, "|Ψ|²", "start", it) + txt(x0 + b + 8, y0 + 14, "x", "end", it) + txt(186, 14, tittel, "end", 'font-size="11"') + `<path d="${d}" stroke-width="1.6"/>`, navn);
  };
  const figS = `<div class="opg-figurrad">${psiGraf([0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55], "Partikkel A: sju like høye topper jevnt fordelt over hele området.", "Partikkel A")}${psiGraf([0.18, 0.45, 0.85, 1, 0.75, 0.45, 0.18], "Partikkel B: sju topper der de midterste er høyest og de ytterste lavest.", "Partikkel B")}</div>`;
  P.push({ ingress: "Nedenfor ser du den kvadrerte av bølgefunksjonen til to kvantepartikler." + figS, sp: "Det er gitt to påstander:<br>1. Partikkel A har større uskarphet i posisjonen enn partikkel B.<br>2. Partikkel B har ingen uskarphet i bevegelsesmengde.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "påstand 1", "påstand 2", "begge påstandene"], riktig: 1, kap: KAP.kvant,
    forklaring: "Påstand 1 er riktig: For A er sannsynligheten like stor over hele området, mens B er mer samlet i midten. Spredningen i posisjon er derfor størst for A. Påstand 2 er feil: B er avgrenset i rommet, så Δx er endelig. Etter uskarphetsrelasjonen Δx Δp ≥ h/(4π) har B da også en uskarphet i bevegelsesmengde." });
  P.push({ sp: "Noen atomkjerner kan sende ut en alfapartikkel. Ifølge klassisk fysikk har ikke alfapartikkelen nok energi til å komme ut av atomkjernen, men et fenomen i kvantefysikken forklarer at alfapartikkelen likevel kan komme ut.<br>Hva kalles dette fenomenet?",
    valg: ["comptoneffekt", "lengdekontraksjon", "tidsforlengelse", "tunnelering"], riktig: 3, kap: KAP.kvant,
    forklaring: "Fenomenet kalles tunnelering. Alfapartikkelen har en viss sannsynlighet for å passere en potensialbarriere selv om den klassisk sett ikke har nok energi til det." });
  const deler = P.map((d) => ({ ...d, fast: true, poeng: 0.5 }));
  udir("h2023", 1, { del: 1, kap: [KAP.to, KAP.sirkel, KAP.grav, KAP.el, KAP.mag, KAP.ind, KAP.rel, KAP.kvant], typer: ["flervalg"], temaer: [], flervalg: true },
    { tittel: "Flervalgsoppgaver", lag: () => ({ tekst: "20 flervalgsoppgaver. Det er bare ett riktig svaralternativ for hver oppgave.", deler: deler.map((d) => ({ ...d })) }) });
})();

// Oppgave 2 og 3
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, rot, kode, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  // 2a) To ladde kuler i snorer
  const fig2a = svg(170, 110, linje(40, 6, 130, 6, 'stroke-width="3"') + linje(85, 6, 40, 84, 'stroke-width="1.2"') + linje(85, 6, 130, 84, 'stroke-width="1.2"') + `<path d="M77 20 A 16 16 0 0 0 93 20" stroke-width="1"/>` + txt(85, 40, "θ", "middle", it) + kule(40, 84, 7) + kule(130, 84, 7) + pil(85, 100, 40, 100, 0.8) + pil(85, 100, 130, 100, 0.8) + txt(85, 96, "r", "middle", it),
    "To kuler henger i hver sin snor fra samme punkt. Vinkelen mellom snorene er theta, og avstanden mellom kulene er r.");
  const kraftfig = svg(220, 150, linje(60, 6, 160, 6, 'stroke-width="3"') + linje(110, 6, 60, 92, 'stroke-width="1"') + linje(110, 6, 160, 92, 'stroke-width="1"') + kule(60, 92, 6) + kule(160, 92, 6) +
    pil(60, 92, 60, 140, 1.6) + txt(66, 136, "G", "start", it) + pil(60, 92, 82, 54, 1.6) + txt(88, 56, "S", "start", it) + pil(60, 92, 16, 92, 1.6) + txt(20, 78, sub("F", "e"), "start", it) +
    pil(160, 92, 160, 140, 1.6) + txt(154, 136, "G", "end", it) + pil(160, 92, 138, 54, 1.6) + txt(132, 56, "S", "end", it) + pil(160, 92, 204, 92, 1.6) + txt(200, 78, sub("F", "e"), "end", it),
    "Kreftene på kulene: tyngden G loddrett ned, snorkraften S langs snora mot opphengingspunktet og den elektriske kraften Fe vannrett bort fra den andre kula.");
  const fig2b = svg(260, 130, `<path d="M40 30 L 180 30 L 220 52 L 180 74 L 40 74 Z" fill="currentColor" fill-opacity=".06"/>` + pil(60, 14, 140, 14, 1.2) + `<circle cx="150" cy="56" r="3"/>` + linje(150, 59, 150, 70) + txt(142, 62, "Albert", "end", 'font-size="11"') + linje(10, 120, 250, 120, 'stroke-width="4" stroke-opacity=".5"') + `<circle cx="130" cy="104" r="3"/>` + linje(130, 107, 130, 118) + txt(140, 100, "Bror", "start", 'font-size="11"'),
    "Et romskip med Albert om bord beveger seg mot høyre. Bror står på jorda.");
  udir("h2023", 2, { del: 1, kap: [KAP.el, KAP.rel, KAP.kvant, KAP.mag], typer: ["forklaring", "regning"], temaer: ["coulomb", "tid-og-lengde", "generell-relativitet", "fotoelektrisk-effekt", "magnetisk-kraft"] }, { tittel: "Ladde kuler, tidsforlengelse, fotoelektrisk effekt og kraft på leder", lag: () => ({
    tekst: "",
    deler: [
      { nr: "a1", figur: fig2a, ingress: "To kuler med lik ladning <i>Q</i> og masse <i>m</i> henger i to like lange snorer. Vinkelen mellom snorene er θ, og avstanden mellom kulene er <i>r</i>.", sp: "Tegn kreftene som virker på kulene.", forklar: true, poeng: 0.5, kap: KAP.el,
        punkter: [["Tyngden G (ned), snorkraften S (langs snora) og den elektriske kraften F<sub>e</sub> (vannrett bort fra den andre kula) på hver kule", 0.5]],
        losning: ["På hver kule virker tyngden G loddrett nedover, snorkraften S langs snora mot opphengingspunktet og den elektriske frastøtingskraften F<sub>e</sub> vannrett bort fra den andre kula.", kraftfig] },
      { nr: "a2", sp: "Bestem absoluttverdien til ladningen <i>Q</i> uttrykt ved størrelsene gitt i oppgaven og kjente konstanter.", forklar: true, poeng: 3, kap: KAP.el,
        punkter: [["Hver snor danner vinkelen θ/2 med loddlinja", 0.5], ["Likevekt loddrett: S cos(θ/2) = mg", 0.5], ["Likevekt vannrett: S sin(θ/2) = F<sub>e</sub> = k<sub>e</sub>Q²/r²", 1], [`Divisjon gir tan(θ/2) = k<sub>e</sub>Q²/(mgr²), så |Q| = r√(mg tan(θ/2)/k<sub>e</sub>)`, 1]],
        losning: ["Kulene er i likevekt, og hver snor danner vinkelen θ/2 med loddlinja.", "Loddrett: S cos(θ/2) = mg.", "Vannrett: S sin(θ/2) = F<sub>e</sub> = k<sub>e</sub>Q²/r².", "Vi deler den vannrette likningen på den loddrette: tan(θ/2) = k<sub>e</sub>Q²/(mgr²).", `|<i>Q</i>| = <i>r</i> ${rot(br("<i>mg</i> tan(θ/2)", "<i>k</i><sub>e</sub>"))}`] },
      { nr: "b1", figur: fig2b, ingress: "Et romskip har konstant fart i forhold til jorda slik at lorentzfaktoren γ = 2,0. Albert er om bord i romskipet og Bror står på jorda. En hendelse skjer på jorda. Albert måler at hendelsen tar 1,0 µs.",
        sp: "Bruk den spesielle relativitetsteorien til å bestemme hvor lang tid Bror måler at hendelsen tar.", symbol: "t<sub>0</sub>", svar: 0.5e-6, enhet: "s", sif: 2, poeng: 1.5, kap: KAP.rel,
        losning: ["Hendelsen skjer i ro i forhold til Bror, så Bror måler egentida t<sub>0</sub>. Albert beveger seg i forhold til hendelsen og måler den forlengede tida t = γt<sub>0</sub>.", "t<sub>0</sub> = t/γ = 1,0 µs / 2,0 = 0,50 µs."],
        feil: [[2.0e-6, "Den som er i ro i forhold til hendelsen, måler den korteste tida (egentida). Det er Bror: t<sub>0</sub> = t/γ."]] },
      { nr: "b2", ingress: "Dersom romskipet er langt nok unna jorda, må vi også ta hensyn til den generelle relativitetsteorien.", sp: "Forklar hvordan svaret i oppgave b1 vil endres hvis vi også må ta hensyn til den generelle relativitetsteorien.", forklar: true, poeng: 1.5, kap: KAP.rel,
        punkter: [["Ifølge generell relativitetsteori går klokker saktere jo sterkere gravitasjonsfelt de er i (jo lenger ned i feltet)", 0.5], ["Bror er på jordoverflata, Albert er langt unna i et svakere felt. Brors klokke går saktere enn Alberts", 0.5], ["Bror måler derfor kortere tid enn 0,50 µs", 0.5]],
        losning: ["Ifølge den generelle relativitetsteorien går klokker saktere jo lenger ned i et gravitasjonsfelt de er.", "Bror står på jordoverflata, mens Albert er langt unna i et svakere felt. Brors klokke går derfor i tillegg saktere enn Alberts.", "Når Albert måler 1,0 µs, måler Bror da enda kortere tid enn det den spesielle relativitetsteorien alene gir. Svaret blir mindre enn 0,50 µs."] },
      { nr: "c", sp: "Hvorfor må vi bruke kvantefysikk for å forklare fenomenet fotoelektrisk effekt?", forklar: true, poeng: 2, kap: KAP.kvant,
        punkter: [["Observasjon: Det løsrives bare elektroner over en grensefrekvens, uansett intensitet", 0.5], ["Observasjon: Største kinetiske energi avhenger av frekvensen, ikke av intensiteten (intensiteten gir bare antall elektroner)", 0.5], ["Bølgemodellen (energi bestemt av intensitet) kan ikke forklare dette", 0.5], ["Forklaring: lyset består av fotoner med energi hf, og ett foton gir energien til ett elektron: hf = W + E<sub>k,maks</sub>", 0.5]],
        losning: ["Når lys treffer en metallflate, kan det rive løs elektroner. Elektroner rives bare løs hvis frekvensen er over en grensefrekvens f<sub>0</sub>, uansett hvor sterkt lyset er.", "Den største kinetiske energien til elektronene øker lineært med frekvensen og avhenger ikke av intensiteten. Intensiteten bestemmer bare antallet elektroner. Elektronene kommer ut med en gang, også ved svakt lys.", "I bølgemodellen er energien til lyset bestemt av intensiteten. Den forutsier at sterkt lys med hvilken som helst frekvens kan rive løs elektroner, og at svakt lys trenger tid. Ingen av forutsigelsene stemmer.", "Einstein forklarte effekten med at lyset består av fotoner med energi E = hf, og at ett foton gir all energien sin til ett elektron: E<sub>k,maks</sub> = hf − W. Det krever en kvantisert beskrivelse av lys, altså kvantefysikk."] },
      { nr: "d", sp: "Du får utlevert følgende utstyr: spenningskilde, stavmagneter, ledninger, to metallskinner som er festet til et stativ, og en lederstav som er litt lengre enn avstanden mellom skinnene.<br>Gjør rede for hvordan du kan bruke utstyret til å demonstrere fenomenet kraft på leder i magnetfelt.", forklar: true, poeng: 1.5, kap: KAP.mag,
        punkter: [["Skinnene festes vannrett og parallelt og kobles til hver sin pol på spenningskilden. Lederstaven legges på tvers og lukker kretsen", 0.5], ["Magnetene plasseres slik at feltet står vinkelrett på staven (for eksempel loddrett)", 0.5], ["Når strømmen slås på, ruller staven langs skinnene. Snus strømmen eller magnetene, ruller den motsatt vei (F = IlB)", 0.5]],
        losning: ["Fest de to metallskinnene vannrett og parallelt i stativet, og koble hver skinne til en pol på spenningskilden.", "Legg lederstaven på tvers over skinnene. Da blir kretsen lukket, og det går strøm gjennom staven.", "Plasser stavmagnetene over og/eller under staven slik at magnetfeltet står loddrett, altså vinkelrett på staven.", "Slå på spenningskilden. Staven begynner å rulle langs skinnene fordi det virker en kraft F = IlB på den, med retning gitt av F = Il × B.", "Snu strømretningen eller magnetene. Da ruller staven motsatt vei. Det viser at kraften står vinkelrett på både strømmen og feltet."] },
    ],
  }) });

  // 3) Satellitt
  const G = 6.67e-11, M = 5.974e24, R = 6371e3, rp = 12000e3, ra = 26000e3, vp = 6740;
  const fig3 = (() => {
    const s = 1 / 200e3, E = [84, 100], a = ((rp + ra) / 2) * s, b = Math.sqrt(rp * ra) * s, cx = E[0] - rp * s + a;
    return svg(240, 200, `<circle cx="${E[0]}" cy="${E[1]}" r="${R * s}" fill="currentColor" fill-opacity=".25"/>` + `<circle cx="${E[0]}" cy="${E[1]}" r="${rp * s}" stroke-width="1" stroke-dasharray="3 3"/>` + `<ellipse cx="${cx}" cy="${E[1]}" rx="${a}" ry="${b}" stroke-width="1" stroke-dasharray="5 3"/>` +
      kule(E[0] - rp * s, E[1], 4) + pil(E[0], E[1], E[0] + ra * s, E[1], 1) + txt(E[0] + 100, E[1] - 10, "26 000 km", "middle", 'font-size="11"') + pil(E[0], E[1], E[0] + rp * s * Math.cos(1.2), E[1] + rp * s * Math.sin(1.2), 1) + txt(E[0] + 16, E[1] + 70, "12 000 km", "start", 'font-size="11"'),
      "Jorda med den sirkelformede banen med radius 12 000 km (stiplet) og ellipsebanen (stiplet). Ellipsebanen starter der satellitten er, på venstre side av jorda i avstanden 12 000 km, og går ut til 26 000 km fra sentrum av jorda på høyre side.");
  })();
  const kode3 = ["gamma = 6.67e-11", "M = 5.974e24", "R = 6371e3", "r = 26000e3", "v = 0", "dt = 0.1", "", "while r > R:", "    v = v + (gamma*M/r**2)*dt", "    r = r - v*dt", "print(v)"];
  const x3 = R / ra, tfall = Math.sqrt(ra ** 3 / (2 * G * M)) * (Math.sqrt(x3 * (1 - x3)) + Math.acos(Math.sqrt(x3)));
  udir("h2023", 3, { del: 2, kap: [KAP.grav], typer: ["regning", "forklaring", "programmering"], temaer: ["satellitter", "gravitasjonsenergi"] }, { tittel: "Satellitt i sirkel- og ellipsebane", lag: () => ({
    tekst: "En satellitt går i en sirkelbane med radius 12 000 km rundt jorda.",
    deler: [
      { nr: "a", sp: "Vis at banefarten til satellitten er 5,76 km/s.", forklar: true, poeng: 1.5, kap: KAP.grav,
        punkter: [["Gravitasjonskraften er sentripetalkraften: γmM/r² = mv²/r", 0.5], ["v = √(γM/r)", 0.5], ["v = √(6,67 · 10⁻¹¹ · 5,974 · 10²⁴ / 1,20 · 10⁷) m/s = 5,76 km/s", 0.5]],
        losning: ["Gravitasjonskraften er sentripetalkraften: γmM/r² = mv²/r.", "v = √(γM/r) = √(6,67 · 10⁻¹¹ · 5,974 · 10²⁴ / 1,20 · 10⁷) m/s = 5,76 · 10³ m/s = 5,76 km/s."] },
      { nr: "b", figur: fig3, ingress: "Banefarten til satellitten øker momentant til 6,74 km/s. Satellitten går da inn i en ellipsebane. Avstanden fra satellitten til sentrum av jorda er på det meste 26 000 km.",
        sp: "Hva er den minste farten satellitten har i ellipsebanen?", symbol: "v<sub>min</sub>", svar: (rp / ra) * vp, enhet: "m/s", sif: 3, poeng: 2, kap: KAP.grav,
        losning: ["Når farten øker, er satellitten nærmest jorda (perigeum), r<sub>p</sub> = 12 000 km, og farten står vinkelrett på radien. Farten er minst lengst unna (apogeum), r<sub>a</sub> = 26 000 km, der farten også står vinkelrett på radien.", "Keplers 2. lov (bevaring av spinn) gir r<sub>p</sub>v<sub>p</sub> = r<sub>a</sub>v<sub>a</sub>.", "v<sub>a</sub> = (12 000 / 26 000) · 6,74 km/s = 3,11 km/s.", "Kontroll med energibevaring: ½v<sub>a</sub>² = ½v<sub>p</sub>² − γM(1/r<sub>p</sub> − 1/r<sub>a</sub>) gir også v<sub>a</sub> = 3,11 km/s."],
        feil: [[(ra / rp) * vp, "Farten er minst lengst unna: r<sub>p</sub>v<sub>p</sub> = r<sub>a</sub>v<sub>a</sub> gir v<sub>a</sub> = (r<sub>p</sub>/r<sub>a</sub>)v<sub>p</sub>."], [Math.sqrt((G * M) / ra), "Det er farten i en sirkelbane med radius 26 000 km. Ellipsebanen er ikke en sirkel."]] },
      { nr: "c", ingress: "Satellitten kolliderer med en asteroide når den er 26 000 km unna sentrum av jorda. Dette fører til at satellitten stopper opp og begynner å falle rett mot jorda.",
        sp: "Bruk bevaring av energi til å bestemme hvor stor fart satellitten treffer jorda med. Se bort fra luftmotstand.", symbol: "v", svar: Math.sqrt(2 * G * M * (1 / R - 1 / ra)), enhet: "m/s", sif: 3, poeng: 2, kap: KAP.grav,
        losning: ["Satellitten starter fra ro i avstanden r = 2,60 · 10⁷ m. Mekanisk energi er bevart: −γmM/r = ½mv² − γmM/R.", "v = √(2γM(1/R − 1/r)) = √(2 · 6,67 · 10⁻¹¹ · 5,974 · 10²⁴ · (1/6,371 · 10⁶ − 1/2,60 · 10⁷)) m/s = 9,72 · 10³ m/s."],
        feil: [[Math.sqrt((2 * G * M) / R), "Satellitten starter i ro i avstanden 26 000 km, ikke uendelig langt borte. Ta med −γmM/r i startenergien."], [Math.sqrt(2 * 9.81 * (ra - R)), "Tyngdeakselerasjonen er ikke konstant over så store avstander. Bruk E<sub>p</sub> = −γmM/r."]] },
      { nr: "d", ingress: "Programkoden nedenfor beregner den samme farten som i oppgave c." + kode(kode3), sp: "Forklar hvordan man kommer fram til uttrykket på linje 9, og forklar hva som regnes ut på linje 10.", forklar: true, poeng: 2, kap: KAP.grav,
        punkter: [["Den eneste kraften er gravitasjonskraften. Newtons 2. lov gir a = γM/r², rettet mot jorda", 0.5], ["Linje 9: Over et kort tidsintervall Δt er a tilnærmet konstant, og farten øker med aΔt (farten regnes positiv mot jorda)", 0.5], ["Linje 10: Satellitten flytter seg vΔt mot jorda i løpet av Δt", 0.5], ["Avstanden til sentrum av jorda minker derfor med vΔt", 0.5]],
        losning: ["Linje 9: Den eneste kraften på satellitten er gravitasjonskraften. Newtons 2. lov gir a = F/m = γM/r², rettet mot jorda. Vi regner farten positiv mot jorda. Over et kort tidsintervall Δt er akselerasjonen tilnærmet konstant, og farten øker med Δv = aΔt. Det er Eulers metode: v<sub>ny</sub> = v + aΔt.", "Linje 10: Satellitten beveger seg strekningen vΔt mot jorda i løpet av Δt. Avstanden til sentrum av jorda minker med vΔt, og linja oppdaterer avstanden r."] },
      { nr: "e", sp: "Bestem hvor lang tid satellitten bruker fra den er 26 000 km fra jorda, til den treffer jorda. Se bort fra luftmotstand.", symbol: "t", svar: tfall, enhet: "s", sif: 2, poeng: 2.5, kap: KAP.grav,
        losning: ["Vi legger til en tidsvariabel i programmet og skriver den ut:", kode(["gamma = 6.67e-11", "M = 5.974e24", "R = 6371e3", "r = 26000e3", "v = 0", "t = 0", "dt = 0.1", "", "while r > R:", "    v = v + (gamma*M/r**2)*dt", "    r = r - v*dt", "    t = t + dt", "", "print(v, t)"]), "Programmet gir v = 9718 m/s, som i c, og t = 6965 s.", "t = 7,0 · 10³ s, altså nesten to timer."],
        feil: [[Math.sqrt((2 * (ra - R)) / 9.81), "Tyngdeakselerasjonen er ikke konstant 9,81 m/s² på veien. Den er γM/r² og øker når satellitten nærmer seg jorda."], [(ra - R) / (Math.sqrt(2 * G * M * (1 / R - 1 / ra)) / 2), "Akselerasjonen er ikke konstant, så gjennomsnittsfarten er ikke halvparten av sluttfarten. Bruk programmet."]] },
    ],
  }) });
})();

// Oppgave 4 og 5
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, rot, kode, tabell, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  // 4) Vindturbin
  const rho = 1.22, rb = 68, P4 = 3.45e6, vw = Math.cbrt(P4 / (0.45 * 0.5 * rho * Math.PI * rb * rb)), T4 = (2 * Math.PI * rb) / 70, E4 = P4 * T4;
  const epsEff = (3.2 * 100 * Math.PI) / Math.SQRT2;
  const fig4 = svg(200, 150, `<rect x="40" y="8" width="120" height="30" fill="currentColor" fill-opacity=".18"/>` + txt(100, 28, "S", "middle") + `<rect x="40" y="112" width="120" height="30" fill="currentColor" fill-opacity=".18"/>` + txt(100, 132, "N", "middle") +
    [60, 80, 100, 120, 140].map((x) => pil(x, 112, x, 40, 0.6)).join("") + `<path d="M58 84 L 92 62 L 146 66 L 112 88 Z" stroke-width="2"/>` + linje(20, 75, 75, 75, 'stroke-width="1.4"') + linje(129, 75, 186, 75, 'stroke-width="1.4"'),
    "En forenklet generator: en rektangulær ledersløyfe som roterer om en vannrett aksel mellom en nordpol nederst og en sørpol øverst. Magnetfeltet peker oppover fra N mot S.");
  udir("h2023", 4, { del: 2, kap: [KAP.to, KAP.ind], typer: ["regning", "forklaring"], temaer: ["generator-transformator", "induksjon"] }, { tittel: "Vindturbin og generator", lag: () => ({
    tekst: `En vindturbin omdanner kinetisk energi fra vinden til elektrisk energi. Den maksimale effekten turbinen kan hente ut fra vinden, er gitt ved <i>P</i><sub>maks</sub> = 0,45 · ${br("1", "2")} ρπ<i>r</i>²<i>v</i>³, hvor ρ er luftas massetetthet, <i>r</i> er lengden av rotorbladene, og <i>v</i> er vindfarten.`,
    deler: [
      { nr: "a", sp: "Hvorfor vil små endringer i vindfarten gi store endringer i effekten turbinen kan hente ut?", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Effekten er proporsjonal med v³", 0.5], ["En relativ endring i v gir omtrent tre ganger så stor relativ endring i P (dobbel fart gir 8 ganger effekten)", 0.5], ["Fysisk: Den kinetiske energien per volum luft er ½ρv², og volumet luft per sekund er proporsjonalt med v", 0.5]],
        losning: ["Effekten er proporsjonal med v³. En relativ endring i vindfarten gir derfor omtrent tre ganger så stor relativ endring i effekten: ΔP/P ≈ 3Δv/v.", "Dobles vindfarten, blir effekten 2³ = 8 ganger så stor. Øker vindfarten med 10 %, øker effekten med 1,1³ − 1 ≈ 33 %.", "Fysisk skyldes dette at den kinetiske energien per volum luft er ½ρv², og at volumet luft som strømmer gjennom rotoren per sekund, er proporsjonalt med v."] },
      { nr: "b", ingress: "Rotorbladene er 68,0 m lange og massetettheten til lufta er 1,22 kg/m³.", sp: "Hvor stor må vindfarten være for at turbinen skal levere en effekt på 3,45 MW?", symbol: "v", svar: vw, enhet: "m/s", sif: 3, poeng: 2, kap: KAP.to,
        losning: ["Vi løser formelen for v: v = (P / (0,45 · ½ρπr²))<sup>1/3</sup>.", "v = (3,45 · 10⁶ W / (0,45 · 0,5 · 1,22 kg/m³ · π · (68,0 m)²))<sup>1/3</sup> = 9,53 m/s."],
        feil: [[Math.cbrt(P4 / (0.5 * rho * Math.PI * rb * rb)), "Husk faktoren 0,45 i formelen."], [Math.sqrt(P4 / (0.45 * 0.5 * rho * Math.PI * rb * rb)), "Effekten er proporsjonal med v³, så v er tredjeroten, ikke kvadratroten."]] },
      { nr: "c1", ingress: "Når turbinen leverer en effekt på 3,45 MW, beveger tuppen av rotorbladene seg med en fart på 70,0 m/s.", sp: "Hvor mye energi utvinnes i løpet av en runde?", symbol: "E", svar: E4, enhet: "J", sif: 3, poeng: 1.5, kap: KAP.to,
        losning: ["Tida for én runde: T = 2πr / v<sub>tupp</sub> = 2π · 68,0 m / 70,0 m/s = 6,10 s.", "E = PT = 3,45 · 10⁶ W · 6,10 s = 2,11 · 10⁷ J."],
        feil: [[(P4 * rb) / 70, "Tuppen går en hel sirkel på én runde: strekningen er 2πr, ikke r."]] },
      { nr: "c2", sp: "Hva er verdien på denne energien dersom prisen per kWh er 2,00 kroner?", symbol: "pris", svar: (E4 / 3.6e6) * 2, enhet: "kr", sif: 3, poeng: 1, kap: KAP.to,
        losning: ["1 kWh = 3,6 · 10⁶ J, så E = 2,11 · 10⁷ J / 3,6 · 10⁶ J/kWh = 5,85 kWh.", "Verdi = 5,85 kWh · 2,00 kr/kWh = 11,7 kr."],
        feil: [[(E4 / 3.6e6) / 2, "Prisen er 2,00 kr per kWh. Gang antall kWh med prisen."], [(E4 / 1000) * 2, "1 kWh = 1000 W · 3600 s = 3,6 · 10⁶ J."]] },
      { nr: "d", sp: "Hvorfor er det ikke mulig å omforme all den kinetiske energien i vinden til elektrisk energi?", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Skulle all energien tas ut, måtte lufta stoppe helt bak turbinen, og da kommer det ikke ny luft gjennom", 1], ["Lufta må ha fart når den forlater turbinen, og tar med seg kinetisk energi. I tillegg er det tap (friksjon, varme i generatoren, turbulens)", 0.5]],
        losning: ["Skulle all den kinetiske energien tas ut, måtte lufta stoppe helt bak turbinen. Da ville den hope seg opp og stenge for ny luft som skal strømme gjennom rotoren.", "Lufta må ha en viss fart når den forlater turbinen, og den tar med seg kinetisk energi. Den teoretiske øvre grensen (Betz' lov) er omtrent 59 %.", "I tillegg er det tap til friksjon i lagre og gir, varme i generatoren og turbulens rundt rotorbladene. Faktoren 0,45 i formelen tar hensyn til dette."] },
      { nr: "e", figur: fig4, ingress: `Noe av den kinetiske energien i vinden blir omdannet til elektrisk energi i en vekselstrømgenerator. Spenningen generatoren leverer, oppgis vanligvis som effektivverdi, ε<sub>e</sub> = ${br("ε<sub>maks</sub>", "√2")}, hvor ε<sub>maks</sub> er den maksimale induserte spenningen.<br>Figuren viser en forenklet modell av en generator. Den magnetiske fluksen gjennom ledersløyfa er gitt ved Φ(<i>t</i>) = 3,2 cos(100π<i>t</i>), der <i>t</i> er gitt i sekunder og Φ i Wb.`,
        sp: "Vis at effektivverdien av den induserte spenningen i denne generatoren er 0,71 kV.", forklar: true, poeng: 1.5, kap: KAP.ind,
        punkter: [["Faradays lov: ε = −Φ′(t) = 3,2 · 100π sin(100πt)", 0.5], ["ε<sub>maks</sub> = 320π V = 1005 V", 0.5], ["ε<sub>e</sub> = 1005 V / √2 = 711 V = 0,71 kV", 0.5]],
        losning: ["Faradays lov: ε(t) = −Φ′(t) = 3,2 · 100π sin(100πt) V.", "ε<sub>maks</sub> = 320π V = 1005 V.", "ε<sub>e</sub> = ε<sub>maks</sub>/√2 = 1005 V / √2 = 711 V ≈ 0,71 kV."] },
      { nr: "f", ingress: "Når den elektriske energien skal overføres til forbrukerne, økes effektivverdien fra 0,71 kV til 132 kV gjennom en transformator. Se bort fra energitap i transformatoren.",
        sp: "Bestem forholdet mellom antall vindinger på sekundær- og primærsiden, og bestem hvilken side som har flest vindinger.", symbol: "N<sub>s</sub>/N<sub>p</sub>", svar: 132 / 0.71, enhet: "ingen enhet", sif: 2, poeng: 1, kap: KAP.ind,
        losning: ["For en ideell transformator er N<sub>s</sub>/N<sub>p</sub> = U<sub>s</sub>/U<sub>p</sub> = 132 kV / 0,71 kV = 1,9 · 10².", "Spenningen økes, så sekundærsiden har flest vindinger. Høy spenning gir liten strøm og dermed lite varmetap (RI²) i overføringsledningene."],
        feil: [[0.71 / 132, "Forholdet N<sub>s</sub>/N<sub>p</sub> = U<sub>s</sub>/U<sub>p</sub>. Sekundærsiden har den høye spenningen."]] },
    ],
  }) });

  // 5) Kloss på skråplan
  const g = 9.81, v0 = 1.5, a5 = Math.PI / 4, tb = (4 * v0 * Math.sin(a5)) / g, xc = v0 * Math.cos(a5) * tb;
  const xs = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35], ys = [0, 0.045, 0.078, 0.099, 0.104, 0.097, 0.069, 0.027];
  const modell = (x) => x - (g * x * x) / (2 * v0 * v0);
  const bane = (mu) => {
    let x = 0, y = 0, vx = v0 * Math.cos(a5), vy = v0 * Math.sin(a5); const dt = 1e-4, pts = [[0, 0]], fr = mu * g * Math.cos(Math.PI / 6);
    while (y >= 0) { const v = Math.hypot(vx, vy); vx -= (fr * vx) / v * dt; vy -= (g / 2 + (fr * vy) / v) * dt; x += vx * dt; y += vy * dt; pts.push([x, y]); }
    return pts;
  };
  const fig5 = svg(260, 150, `<path d="M20 130 L 200 130 L 250 40 L 70 40 Z" fill="currentColor" fill-opacity=".08"/>` + linje(200, 130, 220, 145, 'stroke-width="1"') + linje(20, 130, 40, 145, 'stroke-width="1"') + linje(40, 145, 220, 145, 'stroke-width="1"') +
    pil(70, 130, 240, 130, 1.2) + txt(244, 134, "x", "start", it) + pil(70, 130, 116, 46, 1.2) + txt(112, 40, "y", "end", it) + kule(70, 130, 4) + pil(70, 130, 102, 104, 1.4) + txt(104, 100, sub("v", "0"), "start", it) +
    `<path d="M70 130 Q 130 50 190 130" stroke-width="1" stroke-dasharray="4 3"/>` + `<path d="M92 130 A 22 22 0 0 0 86 118" stroke-width="1"/>` + txt(96, 122, "α", "start", it) + txt(34, 142, "θ", "middle", it),
    "Et skråplan med helningsvinkelen theta. x-aksen går vannrett langs den nederste kanten av skråplanet, og y-aksen går rett oppover langs skråplanet. Klossen sendes fra origo med farten v0 i vinkelen alfa med x-aksen og følger en stiplet bue i planet tilbake til den nederste kanten.");
  const fmt = (x, n) => x.toFixed(n).replace(".", ",");
  const figOle = (() => {
    const X = (x) => 40 + x * 560, Y = (y) => 120 - y * 1000;
    let t = pil(40, 124, 40, 6, 1) + pil(36, 120, 250, 120, 1) + txt(256, 124, "x / m", "start", 'font-size="11"') + txt(44, 12, "y / m", "start", 'font-size="11"');
    for (const x of [0.1, 0.2, 0.3]) t += linje(X(x), 120, X(x), 124) + txt(X(x), 136, fmt(x, 1), "middle", 'font-size="11"');
    for (const y of [0.05, 0.1]) t += linje(36, Y(y), 40, Y(y)) + txt(33, Y(y) + 4, fmt(y, 2), "end", 'font-size="11"');
    const b = bane(0.15).filter((_, i, a) => i % 20 === 0 || i === a.length - 1);
    t += `<path d="M${b.map(([x, y]) => `${X(x).toFixed(1)} ${Y(Math.max(y, 0)).toFixed(1)}`).join(" L")}" stroke-width="1.6"/>`;
    xs.forEach((x, i) => { t += `<circle cx="${X(x)}" cy="${Y(ys[i])}" r="3" fill="currentColor" stroke="none"/>`; });
    t += linje(256, 30, 276, 30, 'stroke-width="1.6"') + txt(280, 34, "µ = 0,15", "start", 'font-size="11"') + `<circle cx="266" cy="52" r="3" fill="currentColor" stroke="none"/>` + txt(280, 56, "målt", "start", 'font-size="11"');
    return svg(350, 145, t, "Ole sin graf: y som funksjon av x. Den heltrukne kurven er modellen med friksjonstall 0,15, og punktene er måleverdiene. Opp til x = 0,15 m ligger punktene på kurven. For større x ligger punktene over kurven, og kurven når y = 0 litt før x = 0,35 m, mens målingen der er 0,027 m.");
  })();
  udir("h2023", 5, { del: 2, kap: [KAP.to], typer: ["regning", "forklaring", "data"], temaer: ["kast", "krefter-2d"] }, { tittel: "Skrått kast på et skråplan", lag: () => ({
    tekst: "En kloss sendes på skrå oppover et skråplan. Skråplanvinkelen θ = 30°. Klossen sendes med en startfart <i>v</i><sub>0</sub> = 1,5 m/s og utgangsvinkel α = 45°. <i>x</i>- og <i>y</i>-aksen er som vist i figuren. Se bort fra luftmotstand i hele oppgaven, og se bort fra friksjon i oppgave a, b, c og d.", figur: fig5,
    deler: [
      { nr: "a", sp: "Forklar at størrelsen på akselerasjonen til klossen er <i>g</i>/2 der <i>g</i> er tyngdeakselerasjonen.", forklar: true, poeng: 1, kap: KAP.to,
        punkter: [["Normalkraften opphever komponenten av tyngden vinkelrett på planet, mg cos θ", 0.5], ["Kraftsummen er mg sin θ nedover planet (negativ y-retning), så a = g sin 30° = g/2", 0.5]],
        losning: ["Tyngden kan deles i en komponent vinkelrett på skråplanet, mg cos θ, og en komponent langs skråplanet, mg sin θ, som peker rett nedover planet (negativ y-retning).", "Normalkraften opphever komponenten vinkelrett på planet. Uten friksjon er kraftsummen mg sin θ i negativ y-retning.", "a = g sin θ = g sin 30° = g/2. Bevegelsen i planet blir altså som et skrått kast med «tyngdeakselerasjon» g/2."] },
      { nr: "b", sp: "Vis at klossen bruker 0,43 s fra start til den har kommet ned fra skråplanet.", forklar: true, poeng: 1, kap: KAP.to,
        punkter: [["y(t) = v<sub>0</sub> sin α · t − ½ · (g/2) · t² = 0", 0.5], ["t = 4v<sub>0</sub> sin α / g = 4 · 1,5 · sin 45° / 9,81 s = 0,43 s", 0.5]],
        losning: ["Med a<sub>y</sub> = −g/2 er y(t) = v<sub>0</sub> sin α · t − ½ · (g/2) · t².", "y = 0 gir t = 4v<sub>0</sub> sin α / g = 4 · 1,5 m/s · sin 45° / 9,81 m/s² = 0,43 s."] },
      { nr: "c", sp: "Hvor langt fra startposisjonen er klossen når den har kommet ned fra skråplanet?", symbol: "x", svar: xc, enhet: "m", sif: 2, poeng: 1.5, kap: KAP.to,
        losning: ["I x-retning virker ingen kraft, så farten er konstant: x = v<sub>0</sub> cos α · t = 1,5 m/s · cos 45° · 0,4325 s = 0,46 m."],
        feil: [[(v0 * v0 * Math.sin(2 * a5)) / g, "Akselerasjonen i planet er g/2, ikke g. Da blir flytida dobbelt så lang."]] },
      { nr: "d", sp: `Vis at posisjonen til klossen er gitt ved <i>y</i> = <i>x</i> − ${br("<i>gx</i>²", "2<i>v</i><sub>0</sub>²")} mens den glir på skråplanet.`, forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Fra x = v<sub>0</sub> cos α · t er t = x/(v<sub>0</sub> cos α)", 0.5], ["Innsatt i y(t): y = x tan α − (g/4) · x²/(v<sub>0</sub>² cos² α)", 0.5], ["Med tan 45° = 1 og cos² 45° = ½: y = x − gx²/(2v<sub>0</sub>²)", 0.5]],
        losning: ["Fra x = v<sub>0</sub> cos α · t er t = x / (v<sub>0</sub> cos α).", "Innsatt i y(t) = v<sub>0</sub> sin α · t − (g/4)t²: y = x tan α − (g/4) · x² / (v<sub>0</sub>² cos² α).", "Med α = 45° er tan α = 1 og cos² α = ½, så y = x − (g/4) · 2x²/v<sub>0</sub>² = x − gx²/(2v<sub>0</sub>²)."] },
      { nr: "e", ingress: "Ole gjennomfører et fysikkforsøk som beskrevet ovenfor. Tabellen nedenfor viser måleverdiene fra forsøket." + tabell(["<i>x</i>-posisjon / m", "<i>y</i>-posisjon / m"], xs.map((x, i) => [fmt(x, 2), fmt(ys[i], 3)])),
        sp: "Vurder og utforsk om formelen i oppgave d gjelder for alle verdiene i tabellen.", forklar: true, poeng: 2.5, kap: KAP.to,
        punkter: [["Regner ut modellverdier med y = x − 2,18x² (eller plotter modell og måleverdier sammen)", 1], ["Modellen stemmer godt opp til omtrent x = 0,15 m", 0.5], ["For større x ligger måleverdiene stadig lavere enn modellen, og klossen kommer ned tidligere", 0.5], ["Forklaring: friksjon, som modellen ikke tar med, bremser klossen mer og mer etter hvert", 0.5]],
        losning: ["Med v<sub>0</sub> = 1,5 m/s er y = x − 2,18x². Vi regner ut modellverdiene:",
          tabell(["<i>x</i> / m", "<i>y</i><sub>målt</sub> / m", "<i>y</i><sub>modell</sub> / m"], xs.map((x, i) => [fmt(x, 2), fmt(ys[i], 3), fmt(modell(x), 3)])),
          "Formelen stemmer godt for de første verdiene, opp til omtrent x = 0,15 m. Deretter ligger måleverdiene stadig lavere enn modellen. Toppunktet kommer tidligere og lavere, og klossen kommer ned ved omtrent x = 0,37 m i stedet for 0,46 m.", "Formelen gjelder altså ikke for alle verdiene. Det skyldes friksjonen mellom klossen og skråplanet, som modellen ikke tar med. Friksjonskraften virker hele tiden mot fartsretningen, og virkningen vokser etter hvert som klossen har glidd lenger."] },
      { nr: "f", ingress: "Ole antar at friksjonstallet i forsøket er 0,15. Han ønsker å undersøke om dette stemmer med måleresultatene. Ole gjør nødvendige beregninger og lager et program som tegner grafen nedenfor." + figOle,
        sp: "Har Ole antatt en for lav eller høy verdi for friksjonstallet?", forklar: true, poeng: 2.5, kap: KAP.to,
        punkter: [["Modellkurven med µ = 0,15 ligger under måleverdiene for x ≥ 0,20 m og treffer y = 0 før x = 0,35 m", 1], ["Modellen bremser klossen for mye", 0.5], ["Ole har antatt et for høyt friksjonstall", 1]],
        losning: ["Kurven med µ = 0,15 ligger under måleverdiene for x ≥ 0,20 m, og den treffer y = 0 før x = 0,35 m, mens målingen der er y = 0,027 m. Modellen bremser klossen for mye.", "Ole har antatt et for høyt friksjonstall.", "Vi kan kontrollere med en simulering der friksjonen µg cos θ virker mot fartsretningen:",
          kode(["from pylab import *", "g = 9.81", "mu = 0.10", "x, y = 0, 0", "vx = vy = 1.5/sqrt(2)", "dt = 1e-5", "while y >= 0:", "    v = sqrt(vx**2 + vy**2)", "    ax = -mu*g*cos(pi/6)*vx/v", "    ay = -g/2 - mu*g*cos(pi/6)*vy/v", "    vx = vx + ax*dt", "    vy = vy + ay*dt", "    x = x + vx*dt", "    y = y + vy*dt", "print(x)"]),
          "Med µ = 0,15 kommer klossen ned ved x ≈ 0,34 m. Med µ ≈ 0,10 passer modellen godt med alle måleverdiene. Friksjonstallet er altså omtrent 0,10."] },
    ],
  }) });
})();
