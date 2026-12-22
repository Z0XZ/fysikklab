// Eksamen i Fysikk 2 (REA3039) våren 2025, fra Utdanningsdirektoratet. Se js/oppgaver/eksamen-udir.js.
// Oppgave 1, a–j
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, rot, kode, sitat, linje, kraftrute, svg, txt, pil, kule, stiplet } = U;
  const fig = {};
  // b) Kloss på skråplan (30°) med en vannrett kraft F mot venstre
  fig.b = (() => {
    const c = Math.cos(Math.PI / 6), s = 0.5, x0 = 40, y0 = 30;
    const px = x0 + 50 * c, py = y0 + 50 * s, ux = c, uy = s, nx = s, ny = -c;
    const p = [[px - 13 * ux, py - 13 * uy], [px + 13 * ux, py + 13 * uy], [px + 13 * ux + 22 * nx, py + 13 * uy + 22 * ny], [px - 13 * ux + 22 * nx, py - 13 * uy + 22 * ny]];
    let t = `<polygon points="${x0},${y0} ${x0 + 200 * c},${y0 + 200 * s} ${x0},${y0 + 200 * s}" fill="currentColor" fill-opacity=".05"/>`;
    t += `<polygon points="${p.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="currentColor" fill-opacity=".3"/>`;
    const mx = px + 11 * nx, my = py + 11 * ny;
    t += pil(mx, my, mx - 70, my, 2) + txt(mx - 74, my - 10, "F", "middle", 'font-style="italic"');
    t += txt(x0 + 200 * c - 40, y0 + 200 * s - 10, "30°");
    return svg(230, 140, t, "En kloss på et skråplan med helningsvinkel 30 grader. En vannrett kraft F virker på klossen mot venstre, inn mot skråplanet.");
  })();
  // c) Skrått kast med luftmotstand: farten v danner vinkelen α med horisontalen
  fig.c = (() => {
    let t = linje(20, 150, 300, 150, 'stroke-width="2"') + pil(30, 40, 30, 15, 1.4) + txt(30, 8, "y", "middle", 'font-style="italic"') + pil(30, 40, 58, 40, 1.4) + txt(66, 40, "x", "middle", 'font-style="italic"');
    t += `<path d="M60 140 Q 180 -40 280 150" stroke-dasharray="4 4" stroke-width="1.2"/>`;
    t += kule(120, 76, 6) + pil(120, 76, 160, 54, 2) + txt(166, 48, "v", "middle", 'font-style="italic"');
    t += stiplet(120, 76, 170, 76) + `<path d="M140 76 A 20 20 0 0 0 137.5 66.4" stroke-width="1"/>` + txt(150, 66, "α", "start");
    return svg(310, 160, t, "En ball i skrått kast. I punktet som er vist, peker farten v på skrå oppover med vinkelen alfa over horisontalen.");
  })();
  // d) Kjeglependel og fire kraftfigurer
  fig.d = (() => {
    let t = linje(60, 15, 180, 15, 'stroke-width="3"') + stiplet(120, 15, 120, 110) + linje(120, 15, 165, 110);
    t += `<ellipse cx="120" cy="110" rx="48" ry="12" stroke-dasharray="4 4" stroke-width="1"/>` + `<circle cx="165" cy="110" r="6" fill="currentColor"/>`;
    return svg(240, 130, t, "En kjeglependel: kula henger i en snor fra taket og går i en vannrett sirkel. Snoren danner en vinkel med loddlinjen.");
  })();
  const dAlt = [
    kraftrute([[-2.2, 4], [0, -4]], "Alternativ A: en kraft langs snoren på skrå oppover mot venstre med loddrett komponent like stor som tyngden, og tyngden rett ned"),
    kraftrute([[-1.4, 2.5], [0, -4]], "Alternativ B: en kort kraft langs snoren på skrå oppover mot venstre og tyngden rett ned"),
    kraftrute([[-2.2, 4], [0, -4], [3, 0]], "Alternativ C: kraft langs snoren, tyngden og en vannrett kraft mot høyre"),
    kraftrute([[-2.2, 4], [0, -4], [-3, 0]], "Alternativ D: kraft langs snoren, tyngden og en vannrett kraft mot venstre"),
  ];
  // e) Pendel
  fig.e = svg(160, 110, linje(50, 12, 110, 12, 'stroke-width="3"') + linje(80, 12, 80, 88) + `<circle cx="80" cy="92" r="6" fill="currentColor"/>` + `<path d="M30 70 Q 80 108 130 70" stroke-dasharray="4 4" stroke-width="1"/>`,
    "En pendelkule i det nederste punktet av bevegelsen.");
  // f) Kloss i en loddrett halvsirkel, 30° under horisontalen
  fig.f = (() => {
    const cx = 150, cy = 30, R = 100, x = cx - R * Math.cos(Math.PI / 6), y = cy + R * 0.5;
    let t = `<path d="M${cx - R} ${cy} A ${R} ${R} 0 0 0 ${cx + R} ${cy}" stroke-width="2"/>` + stiplet(cx - R, cy, cx, cy) + stiplet(cx, cy, x, y);
    t += txt(cx - 50, cy - 10, "R", "middle", 'font-style="italic"') + `<path d="M${cx - 28} ${cy} A 28 28 0 0 0 ${(cx - 28 * Math.cos(Math.PI / 6)).toFixed(1)} ${cy + 14}" stroke-width="1"/>` + txt(cx - 44, cy + 12, "30°");
    t += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="currentColor" fill-opacity=".4" transform="rotate(60 ${x} ${y})"/>`;
    t += pil(x - 14, y + 4, x - 4, y + 26, 1.8) + txt(x - 22, y + 26, "v", "middle", 'font-style="italic"');
    return svg(270, 145, t, "En kloss glir inne i en loddrett halvsirkel med radius R. Linjen fra sentrum til klossen danner 30 grader med horisontalen, under sentrum.");
  })();
  // g) Dossert sving
  fig.g = svg(240, 90, linje(20, 25, 220, 75, 'stroke-width="2"') + stiplet(120, 75, 225, 75) + `<rect x="80" y="18" width="44" height="18" rx="4" fill="currentColor" fill-opacity=".3" transform="rotate(14 102 27)"/>` + txt(200, 64, "α", "middle", 'font-style="italic"'),
    "En bil i en dossert sving sett bakfra. Veibanen heller med vinkelen alfa.");
  // i) To like planeter og punktet P
  fig.i = svg(300, 80, kule(30, 30, 14) + kule(270, 30, 14) + stiplet(44, 30, 256, 30) + `<circle cx="95" cy="30" r="3" fill="currentColor"/>` + txt(30, 8, "A") + txt(270, 8, "B") + txt(95, 16, "P") +
    pil(62, 55, 30, 55, 1.2) + pil(62, 55, 95, 55, 1.2) + txt(62, 68, "d", "middle", 'font-style="italic"') + pil(180, 55, 95, 55, 1.2) + pil(180, 55, 270, 55, 1.2) + txt(180, 68, "D", "middle", 'font-style="italic"'),
    "Planet A og planet B med like stor masse. Punktet P ligger på linjen mellom dem, avstanden d fra A og D fra B, der D er større enn d.");
  const P = [];
  P.push({ sp: "En ball sparkes på skrått med startfart <i>v</i>. Startfarten danner en vinkel α med horisontalplanet. Se bort fra luftmotstand.<br>Hvor stor er farten til ballen når den er i det høyeste punktet i banen?",
    valg: ["0", "<i>v</i>", "<i>v</i> sin α", "<i>v</i> cos α"], riktig: 3, kap: KAP.to,
    forklaring: "Uten luftmotstand er den vannrette farten konstant, v cos α. I toppunktet er den loddrette farten null, så farten er v cos α." });
  P.push({ figur: fig.b, sp: "En kloss glir friksjonsfritt ned et skråplan med helningsvinkel 30°. I tillegg til tyngdekraften <i>G</i> og normalkraften <i>N</i> virker det en horisontal kraft <i>F</i> på klossen som vist på figuren.<br>Hvor stor er normalkraften?",
    valg: ["<i>N</i> = <i>G</i> cos 30° + <i>F</i> sin 30°", "<i>N</i> = <i>G</i> cos 30° − <i>F</i> sin 30°", "<i>N</i> = <i>G</i> cos 30° + <i>F</i> cos 30°", "<i>N</i> = <i>G</i> cos 30° − <i>F</i> cos 30°"], riktig: 0, kap: KAP.to,
    forklaring: "Klossen har ingen akselerasjon vinkelrett på skråplanet. Både tyngden (komponent G cos 30°) og den vannrette kraften (komponent F sin 30°) presser klossen inn mot skråplanet, så N = G cos 30° + F sin 30°." });
  P.push({ figur: fig.c, sp: `En ball med masse <i>m</i> kastes på skrått. Vinkelen α mellom horisontalen og farten <i>v</i> er vist i figuren. Luftmotstanden som virker på ballen, <i>L</i> = <i>kv</i>², der <i>k</i> er en konstant.<br>Hva er riktig uttrykk for akselerasjonen i <i>y</i>-retning når ballen er i posisjonen vist i figuren?`,
    valg: [`−<i>g</i> + ${br("<i>k</i>(<i>v</i> sin α)²", "<i>m</i>")}`, `−<i>g</i> − ${br("<i>k</i>(<i>v</i> sin α)²", "<i>m</i>")}`, `−<i>g</i> + ${br("<i>kv</i>² sin α", "<i>m</i>")}`, `−<i>g</i> − ${br("<i>kv</i>² sin α", "<i>m</i>")}`], riktig: 3, kap: KAP.to,
    forklaring: "Luftmotstanden kv² peker motsatt av farten. Farten peker oppover, så den loddrette komponenten av luftmotstanden er −kv² sin α. Sammen med tyngden gir det a<sub>y</sub> = −g − kv² sin α / m." });
  P.push({ figur: fig.d, sp: "Kula i en kjeglependel beveger seg med konstant banefart i en horisontal sirkelbane. Se bort fra luftmotstand.<br>Hvilken figur viser kreftene som virker på kula når den er i posisjonen som vist i figuren?",
    valg: dAlt, riktig: 0, kap: KAP.sirkel,
    forklaring: "Bare to krefter virker: tyngden og snordraget. Kula har ingen loddrett akselerasjon, så den loddrette komponenten av snordraget er like stor som tyngden (figur A). Den vannrette komponenten av snordraget er sentripetalkraften. Det er ingen egen sentripetalkraft." });
  P.push({ figur: fig.e, ingress: sitat("Lars", "Hvilke krefter virker på en pendelkule i det nederste punktet i pendelbevegelsen?") + sitat("Samtalerobot", "I det nederste punktet av pendelbevegelsen virker to hovedkrefter på pendelkula: tyngdekraften og snorkraften. Tyngdekraften virker rett nedover, mens snorkraften virker oppover og er nødvendig for å balansere tyngdekraften og holde pendelkula i likevekt. I det nederste punktet er tyngdekraften større enn snorkraften, slik at pendelkula kan forbli i bevegelse i den sirkulære banen."),
    sp: "Ei pendelkule svinger fram og tilbake. Lars lurer på hvilke krefter som virker på kula i det nederste punktet i bevegelsen. Han bruker en samtalerobot («chatbot») for å prøve å finne et svar (se utklippet over).<br>Det er gitt to påstander:<br>1 I tillegg til kreftene samtaleroboten omtaler, virker det en sentripetalkraft.<br>2 Samtaleroboten har riktig om størrelsesforholdet mellom kreftene.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 0, kap: KAP.sirkel,
    forklaring: "Påstand 1 er feil: sentripetalkraften er ikke en egen kraft, men summen av snorkraften og tyngden. Påstand 2 er feil: i bunnen går kula i en sirkelbue, så kraftsummen peker opp mot sentrum. Da er snorkraften større enn tyngden." });
  P.push({ figur: fig.f, sp: "En kloss med masse <i>m</i> glir i en vertikal halvsirkel med radius <i>R</i>. Når klossen er i posisjonen vist i figuren, er farten til klossen <i>v</i>, og vinkelen mellom horisontalen og linjestykket fra sentrum av halvsirkelen til klossen sin posisjon er 30°. Se bort fra all friksjon og luftmotstand.<br>Hvor stor er normalkraften <i>N</i> på klossen når den er i posisjonen vist i figuren?",
    valg: [`<i>N</i> = ${br("<i>mg</i>", "2")}`, `<i>N</i> = ${br("<i>mg</i>√3", "2")}`, `<i>N</i> = <i>m</i>(${br("<i>v</i>²", "<i>R</i>")} + ${br("<i>g</i>", "2")})`, `<i>N</i> = <i>m</i>(${br("<i>v</i>²", "<i>R</i>")} + ${br("<i>g</i>√3", "2")})`], riktig: 2, kap: KAP.sirkel,
    forklaring: "Inn mot sentrum virker normalkraften, og tyngden har komponenten mg sin 30° = mg/2 bort fra sentrum. Newtons 2. lov inn mot sentrum: N − mg/2 = mv²/R, så N = m(v²/R + g/2)." });
  P.push({ figur: fig.g, sp: "En bil kjører med en konstant banefart <i>v</i> i en dossert sving med radius <i>r</i> og dosseringsvinkel α. Banefarten er slik at det ikke virker sideveis friksjon.<br>Det er gitt to påstander om absoluttverdien til normalkraften <i>N</i> og absoluttverdien til tyngdekraften <i>G</i> som virker på bilen:<br>1 Størrelsen på normalkraften <i>N</i> er mindre enn tyngdekraften <i>G</i>.<br>2 Banefarten <i>v</i> er avhengig av dosseringsvinkelen α.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.sirkel,
    forklaring: "Loddrett: N cos α = G, så N = G / cos α > G. Påstand 1 er feil. Vannrett: N sin α = mv²/r gir v² = rg tan α, så farten avhenger av α. Påstand 2 er riktig." });
  P.push({ ingress: kode(["N = 1000", "T = 0.15", "M = 0.10", "dM = M/N", "r = 0", "L = 1", "dr = L/N", "E = 0", "", "while r < L/2:", "    r = r + dr", "    v =", "    E =", "print(2*E)"]),
    sp: "Ei stang med masse <i>M</i> = 0,10 kg, og lengde <i>L</i> = 1,0 m, roterer i et horisontalt plan om en vertikal akse som går gjennom midten av stanga. Vinkelfarten er konstant, og rundetiden er 0,15 s. Vi tenker oss at stanga er bygget opp av <i>N</i> = 1000, like store enkeltdeler med masse <i>dM</i>. Programmet skal beregne den kinetiske energien til hele stanga.<br>Hva skal stå på linje 12 og 13?",
    kolonner: ["Linje 12", "Linje 13"],
    valg: ["<code>v = 2*3.14*r/T</code> · <code>E = 0.5*dM*v**2</code>", "<code>v = 2*3.14*r/T</code> · <code>E = E + 0.5*dM*v**2</code>", "<code>v = 2*3.14*r*T</code> · <code>E = 0.5*dM*v**2</code>", "<code>v = 2*3.14*r*T</code> · <code>E = E + 0.5*dM*v**2</code>"], riktig: 1, kap: KAP.sirkel,
    forklaring: "En del i avstanden r fra aksen har banefarten v = 2πr/T. Energien til hver del skal legges til summen: E = E + ½·dM·v². Løkka går over halve stanga, og print(2*E) dobler." });
  P.push({ figur: fig.i, sp: "Et punkt P ligger på linjen mellom to planeter, planet A og planet B. Avstanden fra punktet P til sentrum av planet A er <i>d</i>, og avstanden fra punktet P til sentrum av planet B er <i>D</i> &gt; <i>d</i>. Massen til planetene er lik. Gravitasjonsfeltstyrken fra planet A i punktet P er <i>g</i>.<br>Den samlede gravitasjonsfeltstyrken i punktet P er",
    valg: ["større enn 2<i>g</i>", "mellom <i>g</i> og 2<i>g</i>", "mellom 0 og <i>g</i>", "0"], riktig: 2, kap: KAP.grav,
    forklaring: "Feltene fra A og B peker motsatt vei. Feltet fra B er svakere enn g fordi D > d. Summen er derfor mellom 0 og g, rettet mot A." });
  P.push({ sp: "En asteroide med masse <i>m</i> faller mot jorda. Asteroiden har farten <i>v</i><sub>0</sub> når avstanden fra jordoverflata er 3<i>R</i>, og farten <i>v</i> like før den treffer jordoverflata. Jorda har radius <i>R</i> og masse <i>M</i>. <i>g</i> = 9,81 m/s². Se bort fra luftmotstand.<br>Hvilket uttrykk er riktig for å regne ut farten <i>v</i>?",
    valg: [`½<i>mv</i>² = ½<i>mv</i><sub>0</sub>² + <i>mg</i> · 3<i>R</i>`, `½<i>mv</i>² = ½<i>mv</i><sub>0</sub>² − γ${br("<i>mM</i>", "3<i>R</i>")}`, `½<i>mv</i>² − γ${br("<i>mM</i>", "4<i>R</i>")} = ½<i>mv</i><sub>0</sub>² − γ${br("<i>mM</i>", "<i>R</i>")}`, `½<i>mv</i>² − γ${br("<i>mM</i>", "<i>R</i>")} = ½<i>mv</i><sub>0</sub>² − γ${br("<i>mM</i>", "4<i>R</i>")}`], riktig: 3, kap: KAP.grav,
    forklaring: "Avstanden til sentrum av jorda er 4R i starten og R ved overflata. Den mekaniske energien ½mv² − γmM/r er bevart. mg·3R gjelder ikke, fordi g ikke er konstant så langt ut." });
  U.v2025_1 = P;
})();

// Oppgave 1, k–t, og registrering av oppgave 1
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, rot, linje, kryss, ladning, svg, txt, pil, kule, stiplet, udir } = U;
  const P = U.v2025_1;
  const piler = (dx, dy, navn) => svg(80, 50, pil(40 - dx * 18, 25 - dy * 18, 40 + dx * 18, 25 + dy * 18, 2), navn);
  // k) Kvadrat med tre protoner og ett elektron
  const figK = svg(220, 150, stiplet(60, 30, 160, 30) + stiplet(60, 30, 60, 130) + stiplet(160, 30, 160, 130) + stiplet(60, 130, 160, 130) +
    ladning(60, 30, "+") + ladning(160, 30, "+") + ladning(60, 130, "+") + ladning(160, 130, "−") + `<circle cx="110" cy="30" r="3" fill="currentColor"/>` +
    txt(110, 16, "P") + txt(42, 12, "Proton") + txt(178, 12, "Proton") + txt(42, 147, "Proton") + txt(184, 147, "Elektron") + txt(48, 80, "s", "middle", 'font-style="italic"') + txt(110, 142, "s", "middle", 'font-style="italic"'),
    "Et kvadrat med sidelengde s. Protoner i hjørnene oppe til venstre, oppe til høyre og nede til venstre, og et elektron nede til høyre. Punktet P ligger midt mellom de to øverste protonene.");
  // m) To parallelle ledere
  const figM = svg(280, 90, `<g transform="translate(20 0)">` + linje(20, 20, 200, 20, 'stroke-width="3"') + linje(20, 70, 200, 70, 'stroke-width="3"') + pil(205, 20, 240, 20, 1.6) + pil(205, 70, 240, 70, 1.6) +
    txt(222, 8, "I", "middle", 'font-style="italic"') + txt(222, 84, "2I", "middle", 'font-style="italic"') + `<circle cx="110" cy="45" r="3" fill="currentColor"/>` + txt(122, 45, "P") + pil(10, 45, 10, 20, 1) + pil(10, 45, 10, 70, 1) + txt(4, 45, "d", "end", 'font-style="italic"') + "</g>",
    "To lange parallelle ledere med avstanden d. Den øverste fører strømmen I mot høyre, den nederste 2I mot høyre. Punktet P ligger midt mellom dem.");
  // n) Elektron inn i et magnetfelt
  const figN = svg(240, 110, `<rect x="120" y="10" width="100" height="95" fill="currentColor" fill-opacity=".1" stroke="none"/>` + `<path d="M10 85 L 120 85 Q 170 85 190 30" stroke-dasharray="4 4" stroke-width="1.4"/>` + ladning(192, 24, "−"),
    "Et elektron kommer fra venstre inn i et grått område med magnetfelt, og banen bøyer av oppover i papirplanet.");
  // o) Indusert spenning: 2,0 V i toppverdi og periode π s
  const figO = (() => {
    const x0 = 40, y0 = 80, sx = 230 / (2.2 * Math.PI), sy = 30;
    let t = pil(x0, 140, x0, 10, 1.2) + pil(x0, y0, 290, y0, 1.2) + txt(x0 + 6, 10, "Indusert spenning / V", "start", 'font-size="12"') + txt(296, y0 + 30, "t / s", "end", 'font-size="12"');
    for (const [v, n] of [[2, "2,0"], [-2, "−2,0"]]) t += stiplet(x0, y0 - v * sy, 280, y0 - v * sy) + txt(x0 - 4, y0 - v * sy, n, "end", 'font-size="12"');
    for (const [k, n] of [[0.5, "π/2"], [1, "π"], [1.5, "3π/2"], [2, "2π"]]) t += linje(x0 + k * Math.PI * sx, y0 - 3, x0 + k * Math.PI * sx, y0 + 3) + txt(x0 + k * Math.PI * sx, y0 + 15, n, "middle", 'font-size="12"');
    let d = "";
    for (let i = 0; i <= 200; i++) { const tt = (i / 200) * 2.2 * Math.PI; d += `${i ? "L" : "M"}${(x0 + tt * sx).toFixed(1)} ${(y0 - 2 * Math.sin(2 * tt) * sy).toFixed(1)} `; }
    return svg(300, 150, t + `<path d="${d}" stroke-width="2"/>`, "Graf over indusert spenning mot tid. Spenningen er sinusformet med toppverdi 2,0 volt. Den er null ved t = 0, π/2, π, 3π/2 og 2π sekunder, så perioden er π sekunder.");
  })();
  // p) Sløyfe over et magnetfelt inn i papiret
  const figP = (() => { let t = `<rect x="70" y="8" width="50" height="45" stroke-width="2"/>`; for (let x = 20; x <= 180; x += 20) for (let y = 75; y <= 145; y += 17) t += kryss(x, y, 4); return svg(200, 150, t, "Ei rektangulær ledersløyfe over et område med magnetfelt inn i papiret."); })();
  // q) Sløyfe inn i et skrått magnetfelt
  const figQ = (() => {
    let t = stiplet(10, 80, 290, 80) + `<polygon points="40,50 110,50 140,80 70,80" stroke-width="2"/>` + pil(80, 95, 120, 95, 1.4) + txt(100, 108, "v", "middle", 'font-style="italic"') + txt(45, 70, "L", "middle", 'font-style="italic"');
    for (let x = 120; x <= 260; x += 18) t += pil(x - 45, 10, x + 10, 85, 1.2);
    t += `<path d="M252 80 A 18 18 0 0 0 246 68" stroke-width="1"/>` + txt(262, 66, "θ", "middle", 'font-style="italic"') + txt(270, 20, "B", "middle", 'font-style="italic"');
    return svg(300, 115, t, "Ei kvadratisk sløyfe med sidelengde L ligger i et vannrett plan og føres med farten v mot et magnetfelt B. Feltlinjene danner vinkelen theta med sløyfeplanet.");
  })();
  P.push({ figur: figK, sp: "Et kvadrat har et proton i hvert av tre hjørner og et elektron i det fjerde hjørnet som vist i figuren. Punktet P ligger midt mellom de to øverste protonene.<br>Hva er riktig retning for den elektriske feltstyrken i punktet P?",
    valg: [piler(1, 0, "Pil mot høyre"), piler(-1, 0, "Pil mot venstre"), piler(0.35, 0.9, "Pil på skrå nedover mot høyre"), piler(-0.35, 0.9, "Pil på skrå nedover mot venstre")], riktig: 0, kap: KAP.el,
    forklaring: "Feltene fra de to øverste protonene er like store og motsatt rettet i P. Protonet nede til venstre gir et felt bort fra seg (opp og mot høyre), og elektronet nede til høyre gir et felt mot seg (ned og mot høyre). Avstandene er like, så de loddrette komponentene opphever hverandre. Feltet peker mot høyre." });
  P.push({ sp: "Et elektron akselereres fra ro over en avstand <i>d</i> i et homogent elektrisk felt med feltstyrke <i>E</i>.<br>Hva er riktig uttrykk for farten <i>v</i> elektronet har etter at det er akselerert?",
    valg: [rot(br("2<i>eEd</i>", "<i>m</i><sub>e</sub>")), rot(br("2<i>eE</i>", "<i>m</i><sub>e</sub>")), br("2<i>eEd</i>", "<i>m</i><sub>e</sub>"), br("2<i>eE</i>", "<i>m</i><sub>e</sub>")], riktig: 0, kap: KAP.el,
    forklaring: "Arbeidet fra feltet er W = eEd, og det blir kinetisk energi: ½m<sub>e</sub>v² = eEd, så v = √(2eEd/m<sub>e</sub>)." });
  P.push({ figur: figM, sp: "To lange, parallelle, rette ledere med avstanden <i>d</i> fører strøm mot høyre i papirplanet. Den øverste lederen fører en strøm <i>I</i>, og den nederste lederen fører en strøm 2<i>I</i>. Et punkt P ligger i papirplanet midt mellom lederne.<br>Hva er riktig om den magnetiske flukstettheten (feltstyrken) og retningen til det magnetiske feltet i punktet P?",
    valg: [`${br("<i>k</i><sub>m</sub>2<i>I</i>", "<i>d</i>")}, ut av papirplanet`, `${br("<i>k</i><sub>m</sub>2<i>I</i>", "<i>d</i>")}, oppover`, `${br("<i>k</i><sub>m</sub>6<i>I</i>", "<i>d</i>")}, ut av papirplanet`, `${br("<i>k</i><sub>m</sub>6<i>I</i>", "<i>d</i>")}, oppover`], riktig: 0, kap: KAP.mag,
    forklaring: "Avstanden til hver leder er d/2. Den øverste gir k<sub>m</sub>I/(d/2) = 2k<sub>m</sub>I/d inn i papirplanet (høyrehåndsregelen under lederen). Den nederste gir 4k<sub>m</sub>I/d ut av papirplanet. Summen er 2k<sub>m</sub>I/d ut av papirplanet." });
  P.push({ figur: figN, sp: "Et elektron beveger seg mot høyre inn i et område der det er et homogent magnetfelt. Elektronet blir avbøyd i papirplanet slik figuren viser.<br>Hva er riktig retning for det magnetiske feltet?",
    valg: ["oppover", "nedover", "inn i papirplanet", "ut av papirplanet"], riktig: 3, kap: KAP.mag,
    forklaring: "Banen bøyer oppover, så kraften på elektronet peker oppover. Kraften er F = qv × B. For en positiv ladning med farten mot høyre gir et felt ut av papirplanet en kraft nedover. Elektronet har negativ ladning, så kraften snus og peker oppover. Feltet peker ut av papirplanet." });
  P.push({ figur: figO, sp: "En spole med tverrsnittareal 0,010 m² og 100 vindinger roterer i et homogent magnetfelt. Grafen viser den induserte spenningen som oppstår i spolen som en funksjon av tid.<br>Hvor stor er den magnetiske flukstettheten gjennom spolen?",
    valg: ["1,0 T", "2,0 T", "3,0 T", "4,0 T"], riktig: 0, kap: KAP.ind,
    forklaring: "Fra grafen er ε<sub>maks</sub> = 2,0 V og perioden T = π s, så ω = 2π/T = 2,0 rad/s. ε<sub>maks</sub> = NBAω gir B = 2,0 / (100 · 0,010 · 2,0) T = 1,0 T." });
  P.push({ figur: figP, sp: "Ei rektangulær sløyfe slippes fra ro over et homogent magnetfelt. Magnetfeltet har retning inn i papiret og står normalt på sløyfeplanet. Se bort fra luftmotstand.<br>Hva er riktig om akselerasjonen til ledersløyfa og retningen på den induserte strømmen som oppstår i ledersløyfa, når sløyfa er på vei inn i magnetfeltet?",
    kolonner: ["Absoluttverdien til akselerasjonen er", "Retningen på den induserte strømmen er"],
    valg: ["større enn <i>g</i> · med klokka", "mindre enn <i>g</i> · med klokka", "større enn <i>g</i> · mot klokka", "mindre enn <i>g</i> · mot klokka"], riktig: 3, kap: KAP.ind,
    forklaring: "Fluksen inn i papiret øker. Den induserte strømmen lager et felt ut av papiret inne i sløyfa (Lenz' lov), og det gir strøm mot klokka. Kraften på strømmen i den nederste siden peker oppover og bremser fallet, så akselerasjonen er mindre enn g." });
  P.push({ figur: figQ, sp: "Ei kvadratisk strømsløyfe føres med en konstant fart <i>v</i> inn i et homogent magnetfelt med magnetisk flukstetthet <i>B</i>. Sidelengden i strømsløyfa er <i>L</i>. Retningen til det magnetiske feltet danner vinkelen θ med sløyfeplanet.<br>Hvor stor er den induserte spenningen ε, når sløyfa er på vei inn i magnetfeltet?",
    valg: ["ε = <i>vBL</i>", "ε = <i>vBL</i> cos θ", "ε = <i>vBL</i> sin θ", "0"], riktig: 2, kap: KAP.ind,
    forklaring: "Bare komponenten av B vinkelrett på sløyfeplanet, B sin θ, gir fluks gjennom sløyfa. Arealet i feltet øker med Lv per sekund, så ε = vBL sin θ." });
  P.push({ sp: "Hva er riktig om tiden og lysfarten i et gravitasjonsfelt i forhold til tiden og lysfarten utenfor gravitasjonsfeltet?",
    kolonner: ["Tiden går", "Lysfarten er"],
    valg: ["saktere i gravitasjonsfeltet · lavere i gravitasjonsfeltet", "saktere i gravitasjonsfeltet · den samme i gravitasjonsfeltet", "fortere i gravitasjonsfeltet · lavere i gravitasjonsfeltet", "fortere i gravitasjonsfeltet · den samme i gravitasjonsfeltet"], riktig: 1, kap: KAP.grav,
    forklaring: "Klokker dypere i et gravitasjonsfelt går saktere (gravitasjonell tidsforlengelse). Lysfarten målt lokalt er alltid c." });
  P.push({ sp: "Vi har to situasjoner.<br><strong>Situasjon 1:</strong> Lys med bølgelengde λ<sub>0</sub> blir sendt fra bakken og oppover i et gravitasjonsfelt. Ved høyden <i>h</i> over bakken blir bølgelengden til lyset målt til λ<sub>1</sub>. Gravitasjonsfeltet er sterkere ved bakken enn ved høyden <i>h</i>. Ved bakken er gravitasjonsfeltstyrken <i>g</i>.<br><strong>Situasjon 2:</strong> Et romskip langt unna jorda og andre himmellegemer har en akselerasjon med absoluttverdi <i>a</i> = <i>g</i>. Lys med bølgelengde λ<sub>0</sub> blir sendt fra gulvet i romskipet og i samme retning som romskipet akselererer. Ved høyden <i>h</i> fra gulvet blir bølgelengden til lyset målt til λ<sub>2</sub>.<br>Hva er riktig?",
    kolonner: ["Situasjon 1", "Situasjon 2"],
    valg: ["λ<sub>1</sub> &gt; λ<sub>0</sub> · λ<sub>2</sub> &gt; λ<sub>0</sub>", "λ<sub>1</sub> &gt; λ<sub>0</sub> · λ<sub>2</sub> &lt; λ<sub>0</sub>", "λ<sub>1</sub> &lt; λ<sub>0</sub> · λ<sub>2</sub> &gt; λ<sub>0</sub>", "λ<sub>1</sub> &lt; λ<sub>0</sub> · λ<sub>2</sub> &lt; λ<sub>0</sub>"], riktig: 0, kap: KAP.grav,
    forklaring: "Lys som går oppover i et gravitasjonsfelt, blir rødforskjøvet: λ<sub>1</sub> > λ<sub>0</sub>. I romskipet har mottakeren fått større fart bort fra kilden mens lyset var underveis, så lyset blir også rødforskjøvet: λ<sub>2</sub> > λ<sub>0</sub>. Det er ekvivalensprinsippet." });
  P.push({ sp: "Comptoneffekten er når",
    valg: ["to fotoner kolliderer, og begge fotonene endrer retning og frekvens", "to elektroner kolliderer, og det oppstår et foton", "et elektron kolliderer med et metall, og det sendes ut stråling", "et foton kolliderer med et elektron, og noe av energien til fotonet overføres til elektronet"], riktig: 3, kap: KAP.kvant,
    forklaring: "I comptonspredning støter et foton mot et (nesten fritt) elektron. Elektronet får energi og bevegelsesmengde, og det spredte fotonet har lavere energi og lengre bølgelengde." });
  const deler = P.map((d) => ({ ...d, fast: true, poeng: 0.5 }));
  udir("v2025", 1, { del: 1, kap: [KAP.to, KAP.sirkel, KAP.grav, KAP.el, KAP.mag, KAP.ind, KAP.kvant], typer: ["flervalg"], temaer: [], flervalg: true },
    { tittel: "Flervalgsoppgaver", lag: () => ({ tekst: "20 flervalgsoppgaver. Det er bare ett riktig svaralternativ for hver oppgave.", deler: deler.map((d) => ({ ...d })) }) });
})();

// Oppgave 2
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, fm, br, rot, linje, svg, txt, pil, stiplet, udir } = U;
  // a) Ek mot f for metall A. Aksen er i 10^-19 J (se merknad i løsningen)
  const figA = (() => {
    const X = (f) => 40 + f * 11, Y = (e) => 120 - e * 9;
    let t = "";
    for (let f = 2; f <= 22; f += 2) t += linje(X(f), Y(-4), X(f), Y(11), 'stroke-width=".5" stroke-dasharray="3 3" stroke-opacity=".5"') + txt(X(f), Y(0) + 12, f, "middle", 'font-size="11"');
    for (let e = -4; e <= 10; e += 2) if (e) t += linje(X(0), Y(e), X(23), Y(e), 'stroke-width=".5" stroke-dasharray="3 3" stroke-opacity=".5"') + txt(X(0) - 5, Y(e), String(e).replace("-", "−"), "end", 'font-size="11"');
    t += pil(X(0), Y(-4.5), X(0), Y(12), 1.2) + pil(X(0), Y(0), X(24), Y(0), 1.2);
    t += txt(X(0) + 6, Y(12), "E<tspan baseline-shift=\"sub\" font-size=\"9\">k</tspan> / 10<tspan baseline-shift=\"super\" font-size=\"9\">−19</tspan> J", "start", 'font-size="12"') + txt(X(24), Y(0) - 12, "f / 10<tspan baseline-shift=\"super\" font-size=\"9\">14</tspan> Hz", "end", 'font-size="12"');
    t += linje(X(6), Y(0), X(22.5), Y(16.5 * 0.663), 'stroke-width="2.4"');
    return svg(320, 170, t, "Graf over maksimal kinetisk energi mot frekvens for metall A. Grafen er en rett linje som starter på frekvensaksen ved 6 ganger 10 i fjortende hertz og stiger med stigningstall lik Plancks konstant.");
  })();
  const figB = (() => {
    const X = (x) => 30 + x * 140, Y = (y) => 110 - y * 85;
    const h = [0.45, 0.6, 0.78, 1], f = (x) => Math.sin(2 * Math.PI * x) ** 2 * h[Math.min(3, Math.floor(x * 2))];
    let d = "", sk = `M${X(1)} ${Y(0)} `;
    for (let i = 0; i <= 400; i++) { const x = i / 200; d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)} `; if (x >= 1 && x <= 1.5) sk += `L${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)} `; }
    let t = `<path d="${sk}L${X(1.5)} ${Y(0)} Z" fill="currentColor" fill-opacity=".25" stroke="none"/>` + `<path d="${d}" stroke-width="1.8"/>`;
    t += pil(X(0), Y(0), X(0), 10, 1.2) + pil(X(0), Y(0), X(2.15), Y(0), 1.2) + txt(X(0) + 6, 12, "|Ψ(x)|²", "start", 'font-size="12"') + txt(X(2.15), Y(0) - 12, "x / nm", "end", 'font-size="12"');
    for (const x of [0, 0.5, 1, 1.5, 2]) t += txt(X(x), Y(0) + 13, String(x).replace(".", ","), "middle", 'font-size="11"');
    return svg(340, 130, t, "Graf av absoluttverdien av bølgefunksjonen i andre for en kvantepartikkel mellom x = 0 og 2 nanometer, med fire topper. Området under grafen mellom x = 1 og 1,5 nanometer er skravert.");
  })();
  // c) Skråplan opp til h og en bakketopp i høyden 2h (sirkel med radius 2h)
  const figC = (() => {
    const g = 190, H = 45;
    let t = linje(10, g, 330, g, 'stroke-width="2"');
    const x0 = 40, x1 = x0 + H * Math.sqrt(3);
    t += linje(x0, g, x1, g - H, 'stroke-width="2"') + `<path d="M${x1} ${g - H} Q ${x1 + 40} ${g - 2 * H - 25} 230 ${g - 2 * H} Q 290 ${g - 2 * H} 320 ${g - 20}" stroke-width="2"/>`;
    t += `<rect x="${x0 + 4}" y="${g - 14}" width="12" height="10" fill="currentColor" fill-opacity=".5" transform="rotate(-30 ${x0 + 10} ${g - 9})"/>` + `<rect x="224" y="${g - 2 * H - 13}" width="12" height="12" fill="currentColor" fill-opacity=".5"/>`;
    t += pil(236, g - 2 * H - 20, 262, g - 2 * H - 20, 1.4) + txt(249, g - 2 * H - 32, "v", "middle", 'font-style="italic"');
    t += stiplet(x1, g, x1, g - H) + txt(x1 + 8, g - H / 2, "h", "start", 'font-style="italic"') + stiplet(230, g, 230, g - 2 * H) + txt(238, g - H, "2h", "start", 'font-style="italic"');
    t += txt(x0 + 36, g - 8, "30°", "start", 'font-size="12"') + txt(x0 - 6, g + 14, "Startposisjon", "start", 'font-size="12"') + txt(x0 + 30, g - 40, "Friksjon", "middle", 'font-size="12" transform="rotate(-30 70 150)"');
    return svg(340, 210, t, "En kloss starter nederst på et skråplan med helningsvinkel 30 grader. Toppen av skråplanet er høyden h over startposisjonen. Etter skråplanet går banen over en bakketopp i høyden 2h, som er en del av en loddrett sirkel med radius 2h. Det er friksjon bare på skråplanet.");
  })();
  udir("v2025", 2, { del: 1, kap: [KAP.kvant, KAP.to, KAP.sirkel], typer: ["forklaring"], temaer: ["fotoelektrisk-effekt", "uskarphet", "krefter-2d", "loddrett-sirkel"] }, { tittel: "Fotoelektrisk effekt, bølgefunksjon og kloss over en bakketopp", lag: () => ({
    tekst: "",
    deler: [
      { nr: "a1", figur: figA, ingress: "Lys med ulike frekvenser <i>f</i> sendes mot et metall A. Grafen viser den maksimale kinetiske energien <i>E</i><sub>k</sub> til de frigjorte elektronene som funksjon av frekvensen <i>f</i> til lyset, for dette metallet. Lys sendes mot et annet metall B. Metall B har dobbelt så stort løsrivningsarbeid som metall A.<span class=\"opg-merknad\">Merknad fra fysikklab.no: I eksamenssettet står det 10<sup>−18</sup> J på andreaksen. Her er det rettet til 10<sup>−19</sup> J, for bare da blir stigningstallet lik Plancks konstant.</span>",
        sp: "Tegn en skisse av grafen som viser den maksimale kinetiske energien <i>E</i><sub>k</sub> til de frigjorte elektronene som funksjon av frekvensen <i>f</i> til lyset, for metall B.", forklar: true, kap: KAP.kvant,
        punkter: [["Rett linje parallell med grafen til A (samme stigningstall)", 0.5], ["Grensefrekvensen er dobbelt så stor: linja starter ved 12 · 10¹⁴ Hz", 1]],
        losning: ["E<sub>k</sub> = hf − W. Stigningstallet er h for alle metaller, så grafen for B er parallell med grafen for A.", "Grensefrekvensen er f<sub>0</sub> = W/h. Med dobbelt så stort W blir grensefrekvensen dobbelt så stor: 2 · 6 · 10¹⁴ Hz = 12 · 10¹⁴ Hz. Forlenget bakover skjærer linja E<sub>k</sub>-aksen i −W<sub>B</sub> = −2W<sub>A</sub>.", "Merknad: I eksamenssettet står det 10⁻¹⁸ J på aksen. Stigningstallet blir lik Plancks konstant bare med 10⁻¹⁹ J, som i figuren her."] },
      { nr: "a2", sp: "Gjør rede for likheter og ulikheter mellom grafen for metall A og grafen for metall B.", forklar: true, kap: KAP.kvant,
        punkter: [["Likhet: samme stigningstall, lik Plancks konstant h (E<sub>k</sub> = hf − W)", 0.75], ["Ulikhet: B har dobbelt så stor grensefrekvens og dobbelt så stort konstantledd −W; ved samme frekvens er E<sub>k</sub> for B mindre med W<sub>A</sub>", 0.75]],
        losning: ["Begge grafene følger E<sub>k</sub> = hf − W. Stigningstallet er h, og det er det samme for alle metaller. Grafene er derfor parallelle.", "Løsrivningsarbeidet er ulikt. B har dobbelt så stor grensefrekvens (12 · 10¹⁴ Hz mot 6 · 10¹⁴ Hz), og linja ligger W<sub>A</sub> lavere enn linja for A ved samme frekvens."] },
      { nr: "b", poeng: 1, figur: figB, sp: "Figuren viser den kvadrerte av absoluttverdien av bølgefunksjonen for en kvantepartikkel. Hvilken informasjon kan arealet av det markerte området mellom <i>x</i> = 1 nm og <i>x</i> = 1,5 nm gi oss om kvantepartikkelen?", forklar: true, kap: KAP.kvant,
        punkter: [["Arealet er sannsynligheten for å finne partikkelen mellom x = 1 nm og x = 1,5 nm når vi måler posisjonen", 1]],
        losning: ["|Ψ(x)|² er sannsynlighetstettheten. Arealet under grafen mellom to x-verdier er sannsynligheten for å finne partikkelen i det området når vi måler posisjonen. Hele arealet under grafen er 1."] },
      { nr: "c1", figur: figC, ingress: "En kloss sendes med en startfart <i>v</i><sub>0</sub> opp et skråplan fra en startposisjon. Skråplanet har helningsvinkel 30°, og toppen av skråplanet er <i>h</i> over startposisjonen. Etter skråplanet glir klossen videre over en bakketopp. Bakketoppen har høyden 2<i>h</i> over startposisjonen og er en del av en vertikal sirkel med radius 2<i>h</i>. Det virker friksjon mellom klossen og underlaget på skråplanet. Friksjonstallet mellom klossen og skråplanet er " + fm("μ = " + br("1", "2√3")) + ". Se bort fra luftmotstand i hele oppgaven.",
        sp: "Tegn en figur som viser kreftene på klossen når den glir opp skråplanet.", forklar: true, poeng: 1, kap: KAP.to,
        punkter: [["Tyngden G rett ned, normalkraften N vinkelrett ut fra skråplanet og friksjonen R nedover langs skråplanet", 1]],
        losning: ["Tre krefter: tyngden G = mg rett ned, normalkraften N vinkelrett på skråplanet, og friksjonen R langs skråplanet nedover (motsatt av bevegelsen oppover)."] },
      { nr: "c2", sp: "Vis at akselerasjonen til klossen når den glir opp skråplanet, er " + fm("<i>a</i> = −" + br("3", "4") + "<i>g</i>") + ".", forklar: true, poeng: 2, kap: KAP.to,
        punkter: [["N = mg cos 30° og R = μN", 1], ["Langs skråplanet (positiv oppover): ma = −mg sin 30° − μmg cos 30°, som gir a = −g(½ + ¼) = −¾g", 1]],
        losning: ["Vinkelrett på skråplanet er det ingen akselerasjon: N = mg cos 30°, så R = μN = (1/(2√3)) · mg · (√3/2) = mg/4.", "Langs skråplanet med positiv retning oppover: ma = −mg sin 30° − R = −mg/2 − mg/4 = −¾mg.", "Altså a = −¾g."] },
      { nr: "c3", ingress: "Etter skråplanet virker det ikke friksjon. Klossen greier akkurat å passere toppunktet uten å miste kontakt med underlaget.",
        sp: "Vis at farten til klossen i toppunktet er " + fm("<i>v</i> = " + rot("2<i>hg</i>")) + ".", forklar: true, poeng: 1, kap: KAP.sirkel,
        punkter: [["Akkurat kontakt: N = 0, så tyngden alene gir sentripetalkraften: mg = mv²/(2h), som gir v = √(2hg)", 1]],
        losning: ["I toppunktet virker tyngden ned (mot sentrum) og normalkraften opp. Newtons 2. lov mot sentrum: mg − N = mv²/r med r = 2h.", "Klossen så vidt holder kontakten, så N = 0: mg = mv²/(2h), altså v² = 2hg og v = √(2hg)."] },
      { nr: "c4", sp: "Bestem et uttrykk for startfarten <i>v</i><sub>0</sub> til klossen i startposisjonen.", forklar: true, poeng: 2, kap: KAP.to,
        punkter: [["Opp skråplanet (lengde s = h/sin 30° = 2h): v₁² = v₀² + 2as = v₀² − 3gh", 1], ["Uten friksjon fra h til 2h: v² = v₁² − 2gh, med v² = 2gh gir det v₀ = √(7gh)", 1]],
        losning: ["Skråplanet er s = h / sin 30° = 2h langt. Med a = −¾g: v₁² = v₀² − 2 · ¾g · 2h = v₀² − 3gh.", "Fra toppen av skråplanet (høyde h) til bakketoppen (høyde 2h) er den mekaniske energien bevart: ½mv₁² = ½mv² + mgh, så v₁² = v² + 2gh = 2gh + 2gh = 4gh.", "v₀² − 3gh = 4gh gir v₀² = 7gh, altså v₀ = √(7gh).", "Alternativt: arbeidet fra friksjonen er −(mg/4) · 2h = −½mgh, og ½mv₀² − ½mgh = ½mv² + mg · 2h gir samme svar."] },
    ],
  }) });
})();

// Oppgave 3 og 4
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kode, linje, kryss, ladning, svg, txt, pil, stiplet, udir } = U;
  const fig3 = svg(240, 200, `<circle cx="120" cy="100" r="80" stroke-dasharray="4 4" stroke-width="1.2"/><circle cx="120" cy="100" r="24" fill="currentColor" fill-opacity=".15"/>` + pil(120, 100, 200, 100, 1.4) + txt(160, 90, "20 000 km", "middle", 'font-size="12"') +
    `<circle cx="176.6" cy="43.4" r="5" fill="currentColor"/>` + pil(176.6, 43.4, 150, 20, 1.6) + txt(146, 12, "v<tspan baseline-shift=\"sub\" font-size=\"9\">0</tspan>", "middle", 'font-style="italic"'),
    "Et romfartøy går i en sirkelbane med radius 20 000 kilometer rundt jorda. Farten v0 er tangent til banen.");
  udir("v2025", 3, { del: 2, kap: [KAP.grav, KAP.rel], typer: ["regning", "forklaring"], temaer: ["satellitter", "gravitasjonsenergi", "tid-og-lengde"] }, { tittel: "Romfartøy", lag: () => ({
    tekst: "Et romfartøy med masse 950 kg går i en sirkelbane med radius 20 000 km rundt jorda.", figur: fig3,
    deler: [
      { nr: "a", sp: "Vis at banefarten til romfartøyet er <i>v</i><sub>0</sub> = 4,46 km/s.", forklar: true, poeng: 2, kap: KAP.grav,
        punkter: [["Gravitasjonskraften er sentripetalkraften: γMm/r² = mv²/r, så v = √(γM/r)", 1], ["Setter inn r = 2,0 · 10⁷ m (fra sentrum) og M = 5,97 · 10²⁴ kg og får 4,46 · 10³ m/s", 1]],
        losning: ["Den eneste kraften er gravitasjonskraften, som virker som sentripetalkraft: γMm/r² = mv²/r.", "v = √(γM/r) = √(6,67 · 10⁻¹¹ · 5,97 · 10²⁴ / 2,0 · 10⁷) m/s = 4,46 · 10³ m/s = 4,46 km/s."] },
      { nr: "b", sp: "Hvor mye energi må tilføres romfartøyet for at det skal unnslippe gravitasjonsfeltet til jorda? Se bort fra alle andre gravitasjonsfelt enn gravitasjonsfeltet til jorda.", symbol: "ΔE", svar: 9.457e9, enhet: "J", sif: 2, poeng: 2, kap: KAP.grav,
        losning: ["I banen er den mekaniske energien E = ½mv₀² − γMm/r = −γMm/(2r).", "For å unnslippe må E bli minst 0: ΔE = γMm/(2r) = 6,67 · 10⁻¹¹ · 5,97 · 10²⁴ · 950 / (2 · 2,0 · 10⁷) J = 9,5 · 10⁹ J."],
        feil: [[1.891e10, "Det er γMm/r. Romfartøyet har allerede kinetisk energi ½mv₀² = γMm/(2r), så det trengs bare halvparten."]] },
      { ingress: "Vi tenker oss videre at romfartøyet reiser med en konstant fart 0,80<i>c</i> fra vårt solsystem til planeten Proxima Centauri B. I vårt referansesystem er planeten 4,0 · 10¹⁶ m unna vårt solsystem.",
        nr: "c", sp: "Hvor lang tid vil ei klokke om bord i romfartøyet vise at reisen tar?", symbol: "t<sub>0</sub>", svar: 1.0e8, enhet: "s", sif: 2, poeng: 2, kap: KAP.rel,
        losning: ["I vårt system tar reisen t = s/v = 4,0 · 10¹⁶ m / (0,80 · 3,00 · 10⁸ m/s) = 1,67 · 10⁸ s.", "γ = 1/√(1 − 0,80²) = 1,67. Klokka om bord måler egentid: t₀ = t/γ = 1,0 · 10⁸ s (omtrent 3,2 år)."],
        feil: [[1.667e8, "Det er tiden i vårt referansesystem. Klokka om bord viser egentiden t₀ = t/γ."], [2.78e8, "Klokka om bord viser kortere tid, ikke lengre. Del på γ."]] },
      { ingress: "I sitt eget referansesystem er Proxima Centauri B kuleformet med en radius 9,8 · 10⁷ m. Romfartøyet passerer planeten med en rettlinjet fart. Farten er 0,80<i>c</i> i forhold til planeten.",
        nr: "d1", sp: "Hvor høy og hvor bred er planeten målt i romfartøyet sitt referansesystem? Skriv først høyden (vinkelrett på farten).", symbol: "høyde", svar: 1.96e8, enhet: "m", sif: 2, poeng: 1, kap: KAP.rel,
        losning: ["Lengder vinkelrett på farten blir ikke forkortet. Høyden er diameteren: 2 · 9,8 · 10⁷ m = 2,0 · 10⁸ m."],
        feil: [[1.176e8, "Lengdeforkortning gjelder bare langs fartsretningen. Høyden er vinkelrett på farten."]] },
      { nr: "d2", sp: "Skriv bredden (langs farten).", symbol: "bredde", svar: 1.176e8, enhet: "m", sif: 2, poeng: 1, kap: KAP.rel,
        losning: ["Langs fartsretningen blir lengden forkortet: L = L₀/γ = 1,96 · 10⁸ m · 0,60 = 1,2 · 10⁸ m.", "Planeten ser altså flattrykt ut i fartsretningen."],
        feil: [[1.96e8, "Langs farten blir lengden forkortet: L = L₀/γ."], [3.27e8, "Lengden blir kortere, ikke lengre. Del på γ."]] },
    ],
  }) });
  const fig4 = (() => { let t = ""; for (const x of [30, 80, 130, 180]) for (const y of [20, 70, 120, 170]) t += kryss(x, y); t += `<circle cx="105" cy="85" r="50" stroke-dasharray="4 4" stroke-width="1.2"/>` + ladning(105, 35, "−") + pil(118, 35, 150, 35, 1.6) + txt(134, 22, "v", "middle", 'font-style="italic"') + txt(196, 14, "B", "middle", 'font-style="italic"'); return svg(210, 190, t, "Et elektron med farten v mot høyre i et magnetfelt B inn i papiret. Banen er en sirkel."); })();
  udir("v2025", 4, { del: 2, kap: [KAP.mag], typer: ["regning", "forklaring", "programmering"], temaer: ["magnetisk-kraft"] }, { tittel: "Elektron i magnetfelt", lag: () => ({
    tekst: "Et elektron beveger seg med en fart <i>v</i> = 8,0 · 10⁶ m/s, vinkelrett på et homogent magnetfelt med flukstetthet <i>B</i> = 3,20 mT. Se bort fra alle andre krefter enn den magnetiske kraften på elektronet.", figur: fig4,
    deler: [
      { nr: "a", sp: "Forklar hvorfor elektronet beveger seg i en sirkelbane.", forklar: true, poeng: 1, kap: KAP.mag,
        punkter: [["Den magnetiske kraften står alltid vinkelrett på farten, så den endrer bare retningen, ikke farten", 0.5], ["Kraften har konstant størrelse qvB og virker som sentripetalkraft inn mot et fast sentrum", 0.5]],
        losning: ["Kraften F = qv × B står vinkelrett på farten. Den gjør ikke arbeid, så banefarten er konstant.", "Når farten er konstant og vinkelrett på B, er kraften qvB også konstant i størrelse og peker hele tiden vinkelrett på farten. Det gir jevn sirkelbevegelse."] },
      { nr: "b1", sp: "Bestem baneradien og rundetiden til elektronet. Skriv først baneradien.", symbol: "r", svar: 0.014215, enhet: "m", sif: 2, poeng: 1, kap: KAP.mag,
        losning: ["Magnetisk kraft er sentripetalkraft: evB = m<sub>e</sub>v²/r.", "r = m<sub>e</sub>v/(eB) = 9,109 · 10⁻³¹ · 8,0 · 10⁶ / (1,602 · 10⁻¹⁹ · 3,20 · 10⁻³) m = 1,4 · 10⁻² m."] },
      { nr: "b2", sp: "Skriv rundetiden.", symbol: "T", svar: 1.1164e-8, enhet: "s", sif: 2, poeng: 1, kap: KAP.mag,
        losning: ["T = 2πr/v = 2πm<sub>e</sub>/(eB) = 2π · 9,109 · 10⁻³¹ / (1,602 · 10⁻¹⁹ · 3,20 · 10⁻³) s = 1,1 · 10⁻⁸ s.", "Rundetiden avhenger ikke av farten."] },
      { ingress: "Hver gang elektronet har gått en hel runde, økes flukstettheten momentant med 0,20 mT." + kode(["e = 1.602E-19", "m = 9.109E-31", "v = 8.0E6", "t = 0", "B = 3.20E-3", "dB = 0.20E-3", "", "for n in range(15):", "    B = B + dB", "    ⋮"]),
        nr: "c", sp: "Hvor lang tid tar det fra første gang flukstettheten økes, og til elektronet har fullført 15 runder? Du kan ta utgangspunkt i koden over.", symbol: "t", svar: 1.09725e-7, enhet: "s", sif: 2, poeng: 2, kap: KAP.mag,
        losning: ["Den første runden er fullført før B økes første gang. Fra første økning til elektronet har fullført 15 runder, går det derfor 14 runder, med B = 3,40 mT, 3,60 mT, …, 6,00 mT.", "Rundetiden for hver runde er T = 2πm/(eB) med den nye verdien av B. Vi legger sammen de 14 rundetidene:", kode(["from numpy import pi", "e = 1.602E-19", "m = 9.109E-31", "v = 8.0E6", "t = 0", "B = 3.20E-3", "dB = 0.20E-3", "", "for n in range(14):", "    B = B + dB", "    T = 2*pi*m/(e*B)", "    t = t + T", "", "print(t)"]), "Programmet skriver ut t = 1,097 · 10⁻⁷ s, altså 1,1 · 10⁻⁷ s."],
        feil: [[1.15488e-7, "Den første runden er gjort før B økes. Fra første økning er det bare 14 runder igjen til 15 runder er fullført."], [1.5631e-7, "Det er 14 runder med den opprinnelige rundetiden. B øker før hver runde, så rundetiden blir kortere."]] },
    ],
  }) });
})();

// Oppgave 5, 6 og 7
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kode, tabell, linje, ladning, svg, txt, pil, kule, stiplet, udir } = U;
  // Sirkulær sløyfe sett ovenfra, med tilledninger mot høyre. Strømmen kommer inn på den øverste ledningen.
  const sloyfe = (medSpole) => {
    const cx = 90, cy = 80, R = 60, a = 0.17, xs = cx + R * Math.cos(a), yo = cy - R * Math.sin(a), yn = cy + R * Math.sin(a);
    let t = `<path d="M${xs.toFixed(1)} ${yo.toFixed(1)} A ${R} ${R} 0 1 0 ${xs.toFixed(1)} ${yn.toFixed(1)}" stroke-width="2.4"/>` + linje(xs.toFixed(1), yo.toFixed(1), 250, yo.toFixed(1), 'stroke-width="2"') + linje(xs.toFixed(1), yn.toFixed(1), 250, yn.toFixed(1), 'stroke-width="2"');
    t += txt(258, yo, "+", "start") + txt(258, yn + 2, "−", "start") + stiplet(cx, cy, cx + 30, cy + 45) + txt(cx + 34, cy + 52, "r₁", "start", 'font-style="italic"') + txt(40, 12, "Sløyfe");
    if (medSpole) {
      t += `<circle cx="${cx}" cy="${cy}" r="15" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="11" stroke-width="1"/>` + stiplet(cx, cy, cx - 13, cy - 8) + txt(cx - 26, cy - 16, "r₂", "end", 'font-style="italic"') + txt(cx, cy + 30, "Spole");
      t += `<rect x="186" y="${yo - 10}" width="34" height="14" fill="var(--flate, #fff)" stroke="none"/>` + linje(186, yo, 214, yo - 12, 'stroke-width="2"') + `<circle cx="186" cy="${yo}" r="2.5" fill="currentColor"/><circle cx="220" cy="${yo}" r="2.5" fill="currentColor"/>` + txt(204, yo - 22, "K");
    } else t += pil(215, yo, 175, yo, 2) + txt(195, yo - 12, "I", "middle", 'font-style="italic"');
    return svg(275, 160, t, medSpole ? "Den samme sløyfa med en liten spole med radius r2 i sentrum, og en bryter K i tilledningen. Bryteren er åpen." : "Ei sirkulær sløyfe med radius r1 sett ovenfra. Den er koblet til en spenningskilde med to tilledninger mot høyre. Strømmen I går inn i sløyfa gjennom den øverste ledningen, som er koblet til plusspolen.");
  };
  udir("v2025", 5, { del: 2, kap: [KAP.mag, KAP.ind], typer: ["regning", "forklaring"], temaer: ["felt-rundt-leder", "induksjon"] }, { tittel: "Sløyfe og spole", lag: () => ({
    tekst: "Ei sirkulær sløyfe med radius <i>r</i><sub>1</sub> ligger på et bord. Sløyfa er koblet til en spenningskilde. Det går en konstant strøm <i>I</i> i sløyfa. Strømretningen er som vist i figuren.", figur: sloyfe(false),
    deler: [
      { nr: "a", sp: "Bestem retningen til magnetfeltet gjennom sløyfa. Husk å begrunne svaret.", forklar: true, poeng: 1.5, kap: KAP.mag,
        punkter: [["Strømmen går mot klokka rundt sløyfa sett ovenfra", 0.5], ["Høyrehåndsregelen gir magnetfelt opp fra bordet (ut av papirplanet) inne i sløyfa", 1]],
        losning: ["Strømmen kommer inn fra plusspolen i den øverste ledningen og må gå hele veien rundt sløyfa til den nederste ledningen. Sett ovenfra går den mot klokka.", "Med høyrehåndsregelen (fingrene langs strømmen, tommelen gjennom sløyfa) peker feltet inne i sløyfa opp fra bordet, ut av papirplanet i figuren."] },
      { nr: "b1", figur: sloyfe(true), ingress: "En spole plasseres i sentrum av sløyfa. En bryter K er koblet til kretsen. Til å begynne med er bryteren åpen.",
        sp: "Forklar hvorfor det induseres en strøm i spolen idet bryteren lukkes.", forklar: true, poeng: 1.5, kap: KAP.ind,
        punkter: [["Når bryteren lukkes, øker strømmen i sløyfa fra null, og magnetfeltet gjennom spolen øker", 0.5], ["Fluksen gjennom spolen endrer seg, og en fluksendring induserer en spenning (Faradays lov). Spolen er en lukket krets, så det går strøm", 1]],
        losning: ["Før bryteren lukkes, er det ingen strøm og ikke noe magnetfelt. Når bryteren lukkes, øker strømmen i sløyfa, og feltet og fluksen gjennom spolen øker.", "Etter Faradays lov gir en fluksendring en indusert spenning ε = −NΔΦ/Δt. Spolen er sluttet, så det går en indusert strøm så lenge fluksen endrer seg."] },
      { nr: "b2", sp: "Hvilken retning har den induserte strømmen i spolen?", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Med klokka sett ovenfra (motsatt av strømmen i sløyfa), fordi den induserte strømmen lager et felt nedover som motvirker økningen (Lenz' lov)", 1]],
        losning: ["Fluksen oppover gjennom spolen øker. Etter Lenz' lov lager den induserte strømmen et felt nedover inne i spolen.", "Det gir strøm med klokka sett ovenfra, altså motsatt vei av strømmen i sløyfa."] },
      { nr: "c1", ingress: "Magnetfeltstyrken gjennom spolen kan beregnes med formelen <i>B</i> = π · <i>k</i><sub>m</sub> · <i>I</i> / <i>r</i><sub>1</sub>, der <i>I</i> er strømmen i sløyfa, <i>k</i><sub>m</sub> = 2,0 · 10⁻⁷ Tm/A og <i>r</i><sub>1</sub> = 30 cm. Strømmen <i>I</i> endres fra 10 A til 20 A i løpet av 0,020 sekunder. Spolen har radius <i>r</i><sub>2</sub> = 5,0 cm, <i>N</i> = 600 vindinger og resistans <i>R</i> = 4,0 Ω.",
        sp: "Bestem absoluttverdien til den magnetiske fluksendringen gjennom spolen (gjennom én vinding).", symbol: "ΔΦ", svar: 1.6449e-7, enhet: "Wb", sif: 2, poeng: 2, kap: KAP.ind, godta: [9.8696e-5],
        losning: ["ΔB = π · k<sub>m</sub> · ΔI / r₁ = π · 2,0 · 10⁻⁷ · 10 / 0,30 T = 2,09 · 10⁻⁵ T.", "Arealet til spolen: A = πr₂² = π · 0,050² m² = 7,85 · 10⁻³ m².", "ΔΦ = ΔB · A = 1,6 · 10⁻⁷ Wb gjennom én vinding. (Regnet for alle vindingene: NΔΦ = 9,9 · 10⁻⁵ Wb, som også godtas.)"] },
      { nr: "c2", sp: "Bestem absoluttverdien til den gjennomsnittlige induserte strømmen i spolen.", symbol: "I<sub>ind</sub>", svar: 1.2337e-3, enhet: "A", sif: 2, poeng: 2, kap: KAP.ind,
        losning: ["ε = NΔΦ/Δt = 600 · 1,645 · 10⁻⁷ Wb / 0,020 s = 4,93 · 10⁻³ V.", "I = ε/R = 4,93 · 10⁻³ V / 4,0 Ω = 1,2 · 10⁻³ A."],
        feil: [[2.0562e-6, "Husk at spolen har N = 600 vindinger: ε = NΔΦ/Δt."]] },
    ],
  }) });
  const fig6 = svg(260, 150, linje(10, 30, 100, 30, 'stroke-width="3"') + linje(100, 30, 100, 135) + linje(90, 135, 250, 135, 'stroke-width="2"') + kule(95, 24, 6) + pil(95, 12, 125, 12, 1.4) + txt(110, 4, "v", "middle", 'font-style="italic"') +
    `<path d="M101 24 Q 160 30 190 130" stroke-dasharray="4 4" stroke-width="1.4"/>` + kule(190, 129, 6) + txt(92, 85, "h", "end", 'font-style="italic"') + pil(145, 146, 100, 146, 1) + pil(145, 146, 190, 146, 1) + txt(145, 140, "x", "middle", 'font-style="italic"') + txt(30, 20, "Bord"),
    "Ei stålkule sendes med vannrett fart v utfor kanten av et bord med høyden h og lander kastelengden x fra bordkanten.");
  const rad = [["0,29", "0,12"], ["0,43", "0,20"], ["0,62", "0,29"], ["0,80", "0,34"], ["0,91", "0,40"], ["0,98", "0,42"], ["1,08", "0,47"]];
  const teori = [0.125, 0.185, 0.266, 0.344, 0.391, 0.421, 0.464];
  const k2 = (x) => x.toFixed(2).replace(".", ",");
  const hode = ["", "Kolonne A<br>Målt startfart <i>v</i> (m/s)", "Kolonne B<br>Målt kastelengde <i>x</i> (m)", "Kolonne C<br>Minste måleverdi kastelengde (m)", "Kolonne D<br>Største måleverdi kastelengde (m)", "Kolonne E<br>Teoretisk kastelengde (m)"];
  udir("v2025", 6, { del: 2, kap: [KAP.to], typer: ["data", "regning", "forklaring"], temaer: ["kast"] }, { tittel: "Horisontalt kast og luftmotstand", lag: () => ({
    tekst: "Noen elever vil undersøke om luftmotstanden har noe å si for lengden av et horisontalt kast. De gjør et forsøk der de sender ei stålkule med horisontal fart utfor kanten av et bord. En fartsmåler på kanten av bordet registrerer startfarten <i>v</i>. Høyden på bordet <i>h</i> = 0,905 m. Kastelengden <i>x</i> måles med en meterstokk.<br>Elevene gjentar forsøket flere ganger med ulike startfarter. De gjør én måling av kastelengde <i>x</i> for hver startfart <i>v</i>. Måleresultatene vises i kolonne A og B i tabellen. Teoretisk kastelengde i kolonne E er beregnet som et horisontalt kast uten luftmotstand. Usikkerheten i målt kastelengde <i>x</i> er 0,01 m. Se bort fra usikkerhet i <i>v</i> og <i>h</i>.",
    figur: fig6, data: tabell(hode, rad.map((r, i) => [`Rad ${i + 1}`, ...r, ...(i ? ["", "", ""] : ["0,11", "0,13", "0,12"])])),
    deler: [
      { nr: "a", sp: "Vis hvordan elevene har kommet fram til verdiene i rad 1 i tabellen.", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Minste og største måleverdi er x ∓ 0,01 m: 0,11 m og 0,13 m", 0.5], ["Falltid fra h = ½gt²: t = √(2h/g) = 0,430 s", 0.5], ["Teoretisk kastelengde x = vt = 0,29 m/s · 0,430 s = 0,12 m", 0.5]],
        losning: ["Kolonne C og D: målt verdi minus og pluss usikkerheten, 0,12 m ± 0,01 m gir 0,11 m og 0,13 m.", "Kolonne E: Uten luftmotstand faller kula fritt loddrett: h = ½gt² gir t = √(2 · 0,905 / 9,81) s = 0,430 s.", "Den vannrette farten er konstant: x = vt = 0,29 m/s · 0,430 s = 0,12 m."] },
      { nr: "b", sp: "Skriv av tabellen, og fyll ut resten av tabellen.", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Kolonne C og D riktig (x − 0,01 m og x + 0,01 m)", 0.5], ["Kolonne E riktig (x = v · 0,430 s)", 1]],
        losning: [tabell(hode, rad.map((r, i) => [`Rad ${i + 1}`, ...r, k2(Number(r[1].replace(",", ".")) - 0.01), k2(Number(r[1].replace(",", ".")) + 0.01), k2(teori[i])]))] },
      { nr: "c", ingress: "Elevene har en hypotese om at luftmotstanden ikke er viktig i dette forsøket.", sp: "Bruk resultatene i tabellen til å vurdere hypotesen til elevene.", forklar: true, poeng: 2, kap: KAP.to,
        punkter: [["Sammenligner teoretisk kastelengde med intervallet fra minste til største måleverdi: teoriverdien ligger innenfor i rad 1 og 4–7", 0.5], ["Luftmotstand ville gitt kortere kast enn teorien, men ingen målinger er kortere enn teorien (i rad 2 og 3 er de lengre)", 1], ["Konklusjon: resultatene støtter hypotesen; avvikene i rad 2 og 3 skyldes andre feilkilder, for eksempel fartsmålingen", 0.5]],
        losning: ["Teoretisk kastelengde ligger innenfor måleintervallet i rad 1 og 4–7. I rad 2 og 3 er målt kastelengde litt lengre enn teorien.", "Luftmotstand bremser kula og ville gitt kortere kast enn teorien. Ingen av målingene er kortere enn teorien. Avvikene i rad 2 og 3 kan derfor ikke skyldes luftmotstand, men for eksempel usikkerhet i fartsmålingen eller at kula ikke gikk helt vannrett ut.", "Resultatene støtter hypotesen om at luftmotstanden ikke er viktig ved så små farter og korte kast."] },
    ],
  }) });
  const fig7 = svg(260, 130, pil(10, 95, 250, 95, 1.2) + txt(250, 108, "x", "middle", 'font-style="italic"') + pil(130, 125, 130, 10, 1.2) + txt(140, 12, "y", "start", 'font-style="italic"') + ladning(60, 95, "+") + ladning(200, 95, "+") +
    `<circle cx="130" cy="50" r="3" fill="currentColor"/>` + txt(140, 45, "P", "start") + txt(122, 72, "R", "end", 'font-style="italic"') + txt(95, 108, "d", "middle", 'font-style="italic"') + txt(165, 108, "d", "middle", 'font-style="italic"') + txt(60, 120, "Q", "middle", 'font-style="italic"') + txt(200, 120, "Q", "middle", 'font-style="italic"'),
    "To positive ladninger Q på x-aksen i x = −d og x = d. Origo er midt mellom dem. Punktet P ligger på y-aksen i avstanden R fra origo.");
  udir("v2025", 7, { del: 2, kap: [KAP.el], typer: ["regning", "forklaring", "programmering"], temaer: ["coulomb"] }, { tittel: "To ladde kuler", lag: () => ({
    tekst: "To små positivt ladede kuler er i en avstand 2<i>d</i> fra hverandre, der <i>d</i> = 4,0 cm. Kulene er på <i>x</i>-aksen, og origo er midt mellom dem. Kulene holdes hele tiden i ro. Et punkt P på <i>y</i>-aksen har en avstand <i>R</i> = 2,0 cm fra origo. Ladningen til hver av kulene er <i>Q</i> = 7,0 · 10⁻⁹ C.", figur: fig7,
    deler: [
      { nr: "a", sp: "Hvor stor er den elektriske feltstyrken i origo?", forklar: true, poeng: 1, kap: KAP.el,
        punkter: [["E = 0: feltene fra de to like ladningene er like store og motsatt rettet i origo", 1]],
        losning: ["Origo er like langt fra begge kulene, og de har like stor ladning. Feltene er like store og peker motsatt vei, så E = 0 N/C."] },
      { nr: "b", sp: "Tegn en figur som viser retningen til den elektriske feltstyrken i punktet P.", forklar: true, poeng: 1, kap: KAP.el,
        punkter: [["Feltet fra hver kule peker bort fra kula; x-komponentene opphever hverandre, så summen peker langs y-aksen bort fra origo (oppover)", 1]],
        losning: ["Feltet fra hver positiv kule peker bort fra kula, på skrå oppover. De vannrette komponentene er like store og motsatt rettet. Summen peker rett oppover langs y-aksen, bort fra origo."] },
      { nr: "c", ingress: "En liten negativ ladet gjenstand med ladning <i>q</i> = −5,0 · 10⁻⁹ C og masse <i>m</i> = 1,0 g slippes fra ro i punktet P. Se bort fra alle andre krefter enn den elektriske kraften som virker på gjenstanden. Det kan vises at absoluttverdien til den elektriske feltstyrken i punktet P er <i>E</i> = 2<i>k</i><sub>e</sub><i>RQ</i> / (<i>d</i>² + <i>R</i>²)<sup>3/2</sup>.",
        sp: "Vis at absoluttverdien til akselerasjonen til gjenstanden er <i>a</i> = 2<i>k</i><sub>e</sub><i>RQ</i> · |<i>q</i>| / (<i>m</i>(<i>d</i>² + <i>R</i>²)<sup>3/2</sup>) når den er en avstand <i>R</i> fra origo.", forklar: true, poeng: 1, kap: KAP.el,
        punkter: [["F = |q|E og Newtons 2. lov a = F/m gir uttrykket", 1]],
        losning: ["Den eneste kraften er den elektriske: F = |q|E = 2k<sub>e</sub>RQ|q| / (d² + R²)<sup>3/2</sup>.", "Newtons 2. lov: a = F/m = 2k<sub>e</sub>RQ|q| / (m(d² + R²)<sup>3/2</sup>). Kraften peker mot origo, fordi gjenstanden er negativ."] },
      { nr: "d", ingress: kode(["ke = 8.99E9", "Q = 7.0E-9", "q = -5.0E-9", "d = 4.0E-2", "R = 2.0E-2", "m = 1.0E-3", "v = 0", "t = 0", "dt = 0.01", "while      :", "    ⋮", "print(t)"]),
        sp: "Hvor lang tid vil det ta fra gjenstanden slippes, og til den kommer tilbake til punktet P? Du kan ta utgangspunkt i koden over.", symbol: "t", svar: 2.276, enhet: "s", sif: 2, poeng: 2, kap: KAP.el,
        losning: ["Gjenstanden trekkes mot origo, passerer den og svinger fram og tilbake mellom y = R og y = −R. Vi bruker Eulers metode med y som posisjon og stopper når farten igjen går fra positiv til null (tilbake i P):",
          kode(["ke = 8.99E9", "Q = 7.0E-9", "q = -5.0E-9", "d = 4.0E-2", "R = 2.0E-2", "m = 1.0E-3", "y = R", "v = 0", "t = 0", "dt = 0.0001", "forrige = 0", "", "while not (forrige > 0 and v <= 0):", "    forrige = v", "    a = -2*ke*y*Q*abs(q)/(m*(d**2 + y**2)**1.5)", "    v = v + a*dt", "    y = y + v*dt", "    t = t + dt", "", "print(t)"]),
          "Programmet gir t = 2,28 s, altså 2,3 s. Kraften er proporsjonal med y (med fortegn), så formelen gjelder også når gjenstanden er under origo."],
        feil: [[1.138, "Det er tiden ned til y = −R. Gjenstanden skal tilbake til P, altså en hel periode."], [0.569, "Det er tiden fram til origo. Gjenstanden skal helt ned og tilbake til P."]] },
    ],
  }) });
})();
