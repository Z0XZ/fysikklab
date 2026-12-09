// Eksamen i Fysikk 2 (REA3039) våren 2026, fra Utdanningsdirektoratet. Se js/oppgaver/eksamen-udir.js.
// Oppgave 1, a–i
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, kode, linje, svg, txt, pil, kule, stiplet } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const fig = {};
  // a) Satellitt i sirkelbane
  fig.a = svg(230, 180, `<circle cx="115" cy="95" r="72" stroke-dasharray="5 5" stroke-width="1.2"/>` + kule(115, 95, 22) + txt(115, 95, "M", "middle", it) + stiplet(115, 95, 181, 124) + txt(160, 120, "r", "middle", it) +
    `<rect x="36" y="90" width="14" height="10" fill="currentColor"/>` + linje(28, 95, 58, 95, 'stroke-width="3"') + txt(43, 75, "Satellitt") + txt(115, 12, "Rundetid <tspan font-style=\"italic\">T</tspan>"),
    "En satellitt i sirkelbane med radius r rundt en planet med masse M. Rundetiden er T.");
  // b) Rutenett med krefter. Piler [dx, dy, navn] i ruter, y oppover
  const rute = (nx, ny, ox, oy, piler, navn, beveg) => {
    const c = 18, m = 6, X = m + ox * c, Y = m + oy * c;
    let t = "";
    for (let i = 0; i <= nx; i++) t += linje(m + i * c, m, m + i * c, m + ny * c, 'stroke-width=".6" stroke-opacity=".35"');
    for (let j = 0; j <= ny; j++) t += linje(m, m + j * c, m + nx * c, m + j * c, 'stroke-width=".6" stroke-opacity=".35"');
    t += `<line x1="${m}" y1="${Y}" x2="${m + nx * c + 4}" y2="${Y}" stroke="#d33" stroke-dasharray="6 4" stroke-width="1.4"/><polygon points="${m + nx * c + 12},${Y} ${m + nx * c + 3},${Y - 4} ${m + nx * c + 3},${Y + 4}" fill="#d33" stroke="none"/>`;
    for (const [dx, dy, n] of piler) t += pil(X, Y, X + dx * c, Y - dy * c, 1.8) + (dy === 0 ? txt(X + dx * c + 2, Y + 14, n, "start", it) : txt(X + dx * c + (dx >= 0 ? 4 : -4), Y - dy * c + (dy > 0 ? -10 : 12), n, dx >= 0 ? "start" : "end", it));
    t += `<circle cx="${X}" cy="${Y}" r="6" fill="currentColor"/>`;
    if (beveg) t += txt(m + nx * c + 18, Y, "Bevegelsesretning", "start", sm);
    return svg(m + nx * c + (beveg ? 145 : 22), m + ny * c + 8, t, navn);
  };
  fig.b = rute(10, 10, 5, 5, [[2, 1, "F₁"], [3, -2, "F₂"]], "Et rutenett med en gjenstand i midten som beveger seg mot høyre. Kraften F1 peker 2 ruter mot høyre og 1 rute opp. Kraften F2 peker 3 ruter mot høyre og 2 ruter ned.", true);
  const bAlt = [
    rute(10, 6, 5, 3, [[-4, 1, "F₃"]], "Alternativ A: F3 peker 4 ruter mot venstre og 1 rute opp."),
    rute(10, 6, 5, 3, [[3, 2, "F₃"]], "Alternativ B: F3 peker 3 ruter mot høyre og 2 ruter opp."),
    rute(10, 6, 5, 3, [[-5, 0, "F₃"]], "Alternativ C: F3 peker 5 ruter rett mot venstre."),
    rute(10, 6, 5, 3, [[0, -1, "F₃"]], "Alternativ D: F3 er en kort pil rett ned, én rute lang."),
  ];
  // c) Kloss sendes opp et skråplan
  fig.c = svg(290, 160, `<g transform="translate(0 20)">` + linje(20, 125, 280, 125) + `<g transform="rotate(-16 30 125)">` + linje(30, 125, 290, 125, 'stroke-width="2"') +
    `<rect x="36" y="105" width="22" height="20" fill="currentColor" fill-opacity=".35"/>` + pil(40, 96, 80, 96, 1.4) + pil(170, 70, 210, 70, 1.2) + pil(170, 70, 170, 30, 1.2) + txt(218, 70, "x", "start", it) + txt(170, 22, "y", "middle", it) + "</g>" +
    `<path d="M80 125 A 50 50 0 0 0 78 111" stroke-width="1"/>` + txt(88, 116, "u", "start", it) + "</g>",
    "En kloss nederst på et skråplan med helningsvinkel u. Klossen sendes oppover skråplanet. x-aksen peker oppover langs skråplanet og y-aksen vinkelrett på det.");
  // d) Kloss 3m på skråplan, snor over trinse til lodd 2m
  fig.d = svg(260, 160, `<polygon points="20,140 200,140 200,36" fill="currentColor" fill-opacity=".06"/>` + linje(20, 140, 200, 36, 'stroke-width="1.8"') +
    `<g transform="translate(124 80) rotate(-30)"><rect x="-15" y="-24" width="30" height="24" fill="currentColor" fill-opacity=".35"/></g>` + linje(130.6, 63.5, 195, 26.3, 'stroke-width="1.2"') +
    `<circle cx="200" cy="32" r="6" stroke-width="1.4"/>` + linje(206, 32, 206, 76, 'stroke-width="1.2"') + `<polygon points="201,76 211,76 214,96 198,96" fill="currentColor" fill-opacity=".6"/>` +
    txt(98, 50, "3<tspan font-style=\"italic\">m</tspan>") + txt(220, 86, "2<tspan font-style=\"italic\">m</tspan>", "start") + txt(214, 18, "Trinse", "start", sm) + `<path d="M50 140 A 30 30 0 0 0 46 125" stroke-width="1"/>` + txt(60, 131, "30°", "start", sm),
    "Et skråplan med helningsvinkel 30 grader. En kloss med masse 3m ligger på skråplanet og er festet til ei snor som går over ei trinse på toppen. I den andre enden henger et lodd med masse 2m.");
  // e) Kloss på utsiden av en sirkelbane
  fig.e = (() => {
    const cx = 120, cy = 130, R = 80, a = Math.PI / 3, x = cx + R * Math.cos(a), y = cy - R * Math.sin(a);
    let t = `<path d="M${cx - R * Math.cos(0.35)} ${cy - R * Math.sin(0.35)} A ${R} ${R} 0 0 1 ${cx + R * Math.cos(0.35)} ${cy - R * Math.sin(0.35)}" stroke-width="2"/>`;
    t += `<rect x="${x - 6}" y="${y - 12}" width="12" height="12" fill="currentColor" transform="rotate(30 ${x} ${y})"/>`;
    t += pil(x, y, x, y + 44, 1.6) + txt(x + 6, y + 50, "G", "start", it);
    t += `<g stroke-dasharray="3 3">` + linje(x, y, x - 19, y + 33, 'stroke-width="1.3"') + linje(x, y, x + 19, y + 11, 'stroke-width="1.3"') + "</g>";
    t += pil(x - 15, y + 26, x - 19, y + 33, 1.3) + pil(x + 15, y + 8.7, x + 19, y + 11, 1.3) + txt(x - 24, y + 34, "G<tspan baseline-shift=\"sub\" font-size=\"10\">y</tspan>", "end", it) + txt(x + 24, y + 12, "G<tspan baseline-shift=\"sub\" font-size=\"10\">x</tspan>", "start", it);
    return svg(240, 150, t, "En kloss glir på utsiden av en loddrett sirkelbue, på vei ned på høyre side. Tyngden G peker rett ned. Komponenten Gy peker inn mot sentrum av sirkelen, og Gx peker langs banen nedover.");
  })();
  // f) Kule i to snorer
  fig.f = svg(230, 200, linje(120, 10, 180, 10, 'stroke-width="4"') + linje(120, 190, 180, 190, 'stroke-width="4"') + stiplet(150, 10, 150, 190) +
    `<ellipse cx="150" cy="100" rx="88" ry="14" stroke-dasharray="5 4" stroke-width="1"/>` + linje(150, 10, 62, 100) + linje(150, 190, 62, 100) + kule(62, 100, 8) +
    `<path d="M150 34 A 24 24 0 0 1 133 27" stroke-width="1"/>` + txt(140, 42, "α", "middle", it) + `<path d="M150 166 A 24 24 0 0 0 133 173" stroke-width="1"/>` + txt(140, 158, "α", "middle", it) +
    txt(92, 44, "S₁", "end", it) + txt(92, 160, "S₂", "end", it),
    "Ei kule går i en vannrett sirkel. Den er festet til to like lange snorer, én til taket og én til gulvet. Festepunktene er loddrett over hverandre, og begge snorene danner vinkelen alfa med loddlinjen.");
  // g) Kule i snor i en bil i sving. Sentrum av sirkelbanen er til høyre
  fig.g = svg(290, 175, `<rect x="40" y="20" width="100" height="105" fill="currentColor" fill-opacity=".05"/>` + `<rect x="55" y="125" width="10" height="16" fill="currentColor" fill-opacity=".4"/><rect x="115" y="125" width="10" height="16" fill="currentColor" fill-opacity=".4"/>` +
    linje(20, 141, 280, 141, 'stroke-width="3"') + stiplet(100, 20, 100, 156) + linje(100, 20, 80, 100) + kule(80, 104, 5) + pil(90, 116, 82, 116, 1) + pil(90, 116, 98, 116, 1) + txt(90, 127, "r", "middle", it) +
    pil(190, 156, 101, 156, 1.2) + pil(190, 156, 274, 156, 1.2) + linje(275, 148, 275, 164) + txt(190, 168, "R", "middle", it),
    "En bil sett bakfra. Ei kule henger i ei snor fra taket og har den vannrette avstanden r fra opphengingspunktet, bort fra sentrum av sirkelbanen. Opphengingspunktet har den vannrette avstanden R til sentrum, som ligger til høyre.");
  // h) Kloss på innsiden av en halvsirkel, vinkelen α fra loddlinjen
  fig.h = (() => {
    const cx = 120, cy = 15, R = 85, a = 35 * Math.PI / 180, x = cx + R * Math.sin(a), y = cy + R * Math.cos(a);
    let t = `<path d="M${cx - R} ${cy} A ${R} ${R} 0 0 0 ${cx + R} ${cy}" stroke-width="2"/>` + stiplet(cx, cy, cx, cy + R) + stiplet(cx, cy, x, y);
    t += `<path d="M${cx} ${cy + 26} A 26 26 0 0 0 ${cx + 26 * Math.sin(a)} ${cy + 26 * Math.cos(a)}" stroke-width="1"/>` + txt(cx + 7, cy + 36, "α", "start", it);
    t += `<rect x="${x - 6}" y="${y - 12}" width="12" height="12" fill="currentColor" transform="rotate(-35 ${x} ${y})"/>` + pil(x + 4, y + 12, x + 4 + 30 * Math.cos(a), y + 12 - 30 * Math.sin(a), 1.6) + txt(x + 34, y + 20, "v", "start", it);
    return svg(240, 125, t, "En kloss glir på innsiden av en loddrett halvsirkel, nede til høyre. Linjen fra sentrum til klossen danner vinkelen alfa med loddlinjen. Farten v peker langs banen på skrå oppover mot høyre.");
  })();
  // i) Skrått kast
  fig.i = svg(170, 80, linje(10, 62, 160, 62, 'stroke-width="3"') + `<circle cx="40" cy="58" r="4" fill="currentColor"/>` + pil(40, 58, 70, 32, 1.6) + `<path d="M62 58 A 22 22 0 0 0 57 44" stroke-width="1"/>` + txt(66, 50, "α", "start", it) + txt(64, 22, "v<tspan baseline-shift=\"sub\" font-size=\"10\">0</tspan>", "middle", it),
    "Ei kule skytes på skrå opp fra et vannrett underlag med startfarten v0 og vinkelen alfa over horisontalen.");
  const P = [];
  P.push({ figur: fig.a, sp: `En satellitt går med konstant banefart i sirkelbane rundt en planet.<br>Rundetiden er <i>T</i>. Radius i sirkelbanen er <i>r</i>. En formel for massen til planeten er <i>M</i> = ${br("4π²<i>r</i>³", "γ<i>T</i>²")}.<br>Den relative usikkerheten i rundetiden er 2 %. Den relative usikkerheten i radien er 3 %.<br>Hva er den relative usikkerheten ${br("Δ<i>M</i>", "<i>M</i>")}?`,
    valg: ["5 %", "6 %", "13 %", "31 %"], riktig: 2, kap: KAP.grav,
    forklaring: "Ved multiplikasjon og divisjon legges de relative usikkerhetene sammen, og en eksponent blir en faktor: ΔM/M = 3 · 3 % + 2 · 2 % = 13 %. 4π² og γ har ingen usikkerhet." });
  P.push({ figur: fig.b, sp: "Tre krefter <i>F</i><sub>1</sub>, <i>F</i><sub>2</sub> og <i>F</i><sub>3</sub> virker på en gjenstand slik at den beveger seg mot høyre. De tre kraftvektorene er i samme plan som rutenettet. I figuren ser vi vektorene <i>F</i><sub>1</sub> og <i>F</i><sub>2</sub>.<br>Hvilket alternativ viser riktig vektor <i>F</i><sub>3</sub>?",
    valg: bAlt, riktig: 0, kap: KAP.to,
    forklaring: "Målt i ruter er F₁ = [2, 1] og F₂ = [3, −2], så F₁ + F₂ = [5, −1]. Gjenstanden beveger seg rett mot høyre, så kraftsummen kan ikke ha noen loddrett komponent. F₃ må ha loddrett komponent +1. Bare A oppfyller det: [5, −1] + [−4, 1] = [1, 0]." });
  P.push({ figur: fig.c, ingress: kode(["k = 0.07", "m = 0.42", "g = 9.81", "sinu = 0.20       # Sinusverdi for skråplanvinkelen", "v = 3.13          # Startfarten", "s = 0", "", "dt = 0.0001", "while s >= 0:", "    if v > 0:", "        a =", "    else:", "        a =", "    v = v + a*dt", "    s = s + v*dt", "print(v)"]),
    sp: "En kloss med masse 0,42 kg sendes med en startfart oppover et skråplan. Programmet skal beregne hvor stor fart klossen har når den er tilbake til utgangspunktet. Luftmotstanden er gitt ved <i>L</i> = <i>kv</i>². Se bort fra friksjon.<br>Hva skal stå på linje 11 og linje 13?",
    valg: ["Linje 11: <code>a = -g*sinu - k*v**2/m</code> · Linje 13: <code>a = -g*sinu + k*v**2/m</code>", "Linje 11: <code>a = -g*sinu - k*v**2/m</code> · Linje 13: <code>a = g*sinu - k*v**2/m</code>", "Linje 11: <code>a = -g*sinu + k*v**2/m</code> · Linje 13: <code>a = g*sinu + k*v**2/m</code>", "Linje 11: <code>a = -g*sinu + k*v**2/m</code> · Linje 13: <code>a = -g*sinu - k*v**2/m</code>"], riktig: 0, kap: KAP.to,
    forklaring: "Positiv retning er oppover skråplanet. Tyngdekomponenten −mg sin u peker alltid nedover. Luftmotstanden peker mot farten: på vei opp (v > 0) nedover, a = −g sin u − kv²/m. På vei ned (v < 0) oppover, a = −g sin u + kv²/m." });
  P.push({ figur: fig.d, sp: "Et skråplan har helningsvinkel 30°. En kloss med masse 3<i>m</i> er festet til ei snor. Den andre enden av snora er festet til et lodd med masse 2<i>m</i>. Snora går over ei trinse. Se bort fra massen til snora, friksjon og luftmotstand.<br>Klossen slippes fra ro som vist i figuren.<br>Hva er riktig?",
    valg: ["Klossen blir liggende i ro hele tiden.", "Klossen glir med økende fart nedover skråplanet.", "Klossen glir med økende fart oppover skråplanet.", "Klossen glir med konstant fart nedover skråplanet."], riktig: 2, kap: KAP.to,
    forklaring: "Tyngdekomponenten langs skråplanet er 3mg sin 30° = 1,5mg, og loddet trekker med 2mg. Kraftsummen 0,5mg er konstant og virker i retningen loddet faller. Klossen glir derfor med økende fart oppover skråplanet." });
  P.push({ figur: fig.e, sp: "En kloss glir med økende fart ned en vertikal sirkelformet bane. I tillegg til tyngdekraften <i>G</i> virker det friksjon og en normalkraft på klossen. <i>G</i><sub>y</sub> er komponenten av <i>G</i> som peker mot sentrum av sirkelbanen. Se bort fra luftmotstand.<br>Hva er riktig når klossen er på vei nedover banen?",
    valg: ["Normalkraften avtar.", "Normalkraften er større enn <i>G</i><sub>y</sub>.", "Friksjonen øker.", "Friksjonen er konstant."], riktig: 0, kap: KAP.sirkel,
    forklaring: "Inn mot sentrum: G<sub>y</sub> − N = mv²/r, så N = G<sub>y</sub> − mv²/r. Lenger ned er G<sub>y</sub> mindre og farten større, så N avtar. N er mindre enn G<sub>y</sub> (B er feil), og friksjonen µN avtar også (C og D er feil)." });
  P.push({ figur: fig.f, sp: "Ei kule med masse <i>m</i> går med konstant banefart i en horisontal sirkelbane.<br>Kula er festet til to like lange snorer. Snorene er festet i et tak og et gulv, og festepunktene er loddrett ovenfor hverandre. Snorene danner like store vinkler α med vertikalen. Begge snorene er stramme.<br>Snorkraften på kula fra den øverste snora er <i>S</i><sub>1</sub>, og snorkraften på kula fra den nederste snora er <i>S</i><sub>2</sub>.<br>Se bort fra massen til snora, friksjon og luftmotstand.<br>Hva er riktig?",
    valg: ["<i>S</i><sub>1</sub> = <i>S</i><sub>2</sub>", "<i>S</i><sub>1</sub> &lt; <i>mg</i>", "<i>S</i><sub>1</sub> &gt; <i>S</i><sub>2</sub>", "<i>S</i><sub>1</sub> &lt; <i>S</i><sub>2</sub>"], riktig: 2, kap: KAP.sirkel,
    forklaring: "Kraftsummen er vannrett (inn mot sentrum), så de loddrette komponentene balanserer: S₁ cos α = S₂ cos α + mg. Da er S₁ = S₂ + mg/cos α > S₂." });
  P.push({ figur: fig.g, sp: "En bil kjører med konstant banefart <i>v</i> i en horisontal sirkelbane. Ei kule med masse <i>m</i> henger i ei snor som er festet i taket i bilen. Opphengingspunktet til snora har en horisontal avstand <i>R</i> til sentrum av sirkelbanen. Kula har en horisontal avstand <i>r</i> fra opphengingspunktet.<br>Hva er riktig uttrykk for kraftsummen på kula?",
    valg: [br("<i>mv</i>²", `√(<i>R</i>² + <i>r</i>²)`), br("<i>mv</i>²", "<i>r</i>"), br("<i>mv</i>²", "<i>R</i>"), br("<i>mv</i>²", "<i>R</i> + <i>r</i>")], riktig: 3, kap: KAP.sirkel,
    forklaring: "Kula henger ut fra sentrum, så den går i en sirkel med radius R + r. Kraftsummen er sentripetalkraften mv²/(R + r), der v er banefarten til kula. (Strengt tatt har kula samme vinkelfart som bilen, så banefarten er litt større enn bilens, men det er D som er ment.)" });
  P.push({ figur: fig.h, sp: "En kloss glir på innsiden av en vertikal halvsirkel. Når klossen er i posisjonen vist i figuren, er farten til klossen <i>v</i>, og vinkelen mellom loddlinjen og linjestykket fra sentrum av halvsirkelen til klossens posisjon er α. Se bort fra friksjon og luftmotstand.<br>Hva er riktig om komponentene til akselerasjonen når klossen er i posisjonen vist i figuren? (Først: retningen til akselerasjonen vinkelrett på fartsretningen. Så: absoluttverdien til akselerasjonen parallell med fartsretningen.)",
    valg: ["inn mot sentrum · <i>g</i> sin α", "ut fra sentrum · <i>g</i> sin α", "inn mot sentrum · <i>g</i> cos α", "ut fra sentrum · <i>g</i> cos α"], riktig: 0, kap: KAP.sirkel,
    forklaring: "Vinkelrett på farten er akselerasjonen sentripetalakselerasjonen v²/r, som peker inn mot sentrum. Langs banen virker bare tyngdekomponenten mg sin α (normalkraften står vinkelrett på banen), så |a<sub>∥</sub>| = g sin α." });
  P.push({ figur: fig.i, sp: `Ei kule skytes på skrå opp fra et horisontalt underlag. Startfarten er <i>v</i><sub>0</sub>, og utgangsvinkelen er α. Se bort fra luftmotstand.<br>Hva regnes ut med uttrykket ${br("2<i>v</i><sub>0</sub>² cos α sin α", "<i>g</i>")}?`,
    valg: ["hvor langt fra start kula treffer underlaget", "den maksimale høyden kula kan ha", "hvor lang tid det tar fra start og til kula lander", "hvor lang tid kula bruker fra start og til maksimal høyde"], riktig: 0, kap: KAP.to,
    forklaring: "Kula lander når v₀ sin α · t − ½gt² = 0, altså ved t = 2v₀ sin α / g. Strekningen bortover er x = v₀ cos α · t = 2v₀² cos α sin α / g, altså kastlengden." });
  U.v2026_1 = P;
})();

// Oppgave 1, j–t, og registrering av oppgave 1
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kryss, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const P = U.v2026_1;
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const prikk = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="currentColor"/>`;
  // k) Ellipsebane med sola i et brennpunkt
  const figK = svg(320, 140, `<ellipse cx="140" cy="70" rx="100" ry="55" stroke-dasharray="4 4" stroke-width="1.2"/>` + `<circle cx="57" cy="70" r="13" fill="currentColor" fill-opacity=".35"/>` +
    kule(90, 22.4, 6) + txt(80, 10, "Posisjon 1", "end", sm) + kule(234, 88.8, 6) + txt(246, 96, "Posisjon 2", "start", sm),
    "En asteroide i ellipsebane rundt sola, som ligger i det venstre brennpunktet. Posisjon 1 er nær sola, oppe til venstre i banen. Posisjon 2 er langt fra sola, nede til høyre.");
  // l) Spole og rett leder
  let l = `<rect x="50" y="28" width="60" height="26" fill="currentColor" fill-opacity=".15" stroke-width="1.2"/>`;
  for (let x = 56; x <= 104; x += 8) l += `<path d="M${x} 26 Q ${x + 4} 41 ${x} 56" stroke-width="1.6"/>`;
  l += pil(80, 18, 80, 50, 1.6) + txt(80, 8, sub("I", "1"), "middle", it) + stiplet(20, 41, 50, 41) + stiplet(110, 41, 186, 41) + prikk(140, 41) + txt(140, 28, "P") +
    `<circle cx="196" cy="41" r="9" stroke-width="1.4"/>` + linje(190, 35, 202, 47, 'stroke-width="1.4"') + linje(190, 47, 202, 35, 'stroke-width="1.4"') + txt(210, 52, sub("I", "2"), "start", it) + txt(196, 18, "Rett leder", "middle", sm) + txt(80, 72, "Spole", "middle", sm);
  const figL = svg(250, 82, l, "En spole med vannrett akse. På forsiden av spolen, siden som vender mot oss, går strømmen I1 nedover. Til høyre for spolen står en rett leder vinkelrett på papirplanet med strømmen I2 inn i papiret. Punktet P ligger på spoleaksen mellom spolen og lederen.");
  const retning = (dx, dy, navn) => svg(70, 50, pil(35 - dx * 16, 25 + dy * 16, 35 + dx * 16, 25 - dy * 16, 1.8), navn);
  const lAlt = [retning(-1, -1, "Pil skrått ned mot venstre"), retning(-1, 1, "Pil skrått opp mot venstre"), retning(1, 1, "Pil skrått opp mot høyre"), retning(1, -1, "Pil skrått ned mot høyre")];
  // m) Tre ledere
  const figM = svg(220, 185, pil(60, 12, 60, 172, 1.8) + pil(140, 172, 140, 12, 1.8) + pil(20, 110, 196, 110, 1.8) + txt(52, 14, "I", "end", it) + txt(148, 14, "I", "start", it) + txt(204, 110, "2I", "start", it) +
    prikk(100, 70) + txt(108, 70, "P", "start") + prikk(100, 150) + txt(108, 150, "Q", "start") + stiplet(100, 112, 100, 150) + stiplet(62, 150, 100, 150) + txt(94, 131, "d", "end", it) + txt(80, 160, "d", "middle", it),
    "To loddrette ledere og én vannrett leder i samme plan. Den venstre loddrette lederen fører strømmen I nedover, den høyre fører I oppover, og den vannrette fører 2I mot høyre. Punktet P ligger mellom de loddrette lederne over den vannrette, og Q ligger like langt under. Begge punktene har avstanden d til alle tre lederne.");
  // n) Motor: sløyfe med vannrett aksling. Strømmen går mot klokka (øverst mot venstre)
  const motor = (felt, navn) => {
    let t = `<rect x="45" y="20" width="70" height="70" stroke-width="2"/>` + linje(12, 55, 45, 55, 'stroke-width="4"') + linje(115, 55, 148, 55, 'stroke-width="4"') + linje(16, 55, 16, 104, 'stroke-width="2"') + linje(144, 55, 144, 104, 'stroke-width="2"') + linje(5, 104, 155, 104, 'stroke-width="1" stroke-opacity=".5"');
    t += pil(92, 20, 72, 20, 1.6) + pil(68, 90, 88, 90, 1.6) + txt(80, 100, "I", "middle", it);
    if (felt === "opp") t += pil(64, 98, 64, 10, 1.2) + pil(96, 98, 96, 10, 1.2) + txt(100, 10, "B", "start", it);
    if (felt === "høyre") t += pil(28, 38, 152, 38, 1.2) + pil(28, 72, 152, 72, 1.2) + txt(152, 28, "B", "end", it);
    if (felt === "inn") { for (const x of [65, 95]) for (const y of [38, 72]) t += kryss(x, y, 4); t += txt(80, 56, "B", "middle", it); }
    if (felt === "ut") { for (const x of [65, 95]) for (const y of [38, 72]) t += prikk(x, y); t += txt(80, 56, "B", "middle", it); }
    return svg(160, 110, t, navn);
  };
  const nTekst = "Ei kvadratisk strømsløyfe med en vannrett aksling gjennom midten av de loddrette sidene. Strømmen går mot klokka: mot venstre i den øverste siden og mot høyre i den nederste. ";
  const nAlt = [motor("opp", nTekst + "Alternativ A: magnetfeltet B peker loddrett oppover."), motor("høyre", nTekst + "Alternativ B: magnetfeltet B peker vannrett mot høyre."), motor("inn", nTekst + "Alternativ C: magnetfeltet B peker inn i papiret."), motor("ut", nTekst + "Alternativ D: magnetfeltet B peker ut av papiret.")];
  // o) Magnet over ring
  const figO = svg(175, 150, `<rect x="62" y="10" width="20" height="22" fill="currentColor" fill-opacity=".55"/><rect x="62" y="32" width="20" height="22" fill="currentColor" fill-opacity=".1"/>` + txt(72, 22, "N", "middle", 'fill="#fff"') + txt(72, 44, "S") + pil(96, 20, 96, 50, 1.4) +
    `<ellipse cx="72" cy="112" rx="52" ry="10" stroke-width="4"/>` + txt(132, 100, "Ring", "start", sm) + `<path d="M28 132 Q 72 146 116 132" stroke-width="1.2"/>` + `<polygon points="24,130 34,129 31,137" fill="currentColor"/><polygon points="120,130 110,129 113,137" fill="currentColor"/>` + txt(16, 136, "V", "end") + txt(126, 140, "H", "start"),
    "En stavmagnet med sørpolen ned faller loddrett ned mot en vannrett ring. Under ringen er det en pil med to hoder: V mot venstre og H mot høyre langs forsiden av ringen.");
  // p) Roterende stav over to skinner
  const figP = (() => {
    const cx = 120, cy = 95, R = 72;
    let t = linje(cx - R, cy, cx + R, cy, 'stroke-width="2.4"') + `<path d="M${cx + R} ${cy} A ${R} ${R} 0 0 0 ${cx} ${cy - R}" stroke-width="3"/>` + `<path d="M${cx - R} ${cy} A ${R} ${R} 0 0 0 ${cx} ${cy + R}" stroke-width="3"/>`;
    for (const [x, y] of [[135, 40], [165, 58], [140, 70], [176, 82], [112, 52]]) t += prikk(x, y);
    for (const [x, y] of [[65, 105], [90, 112], [72, 132], [100, 140], [86, 155]]) t += kryss(x, y, 4);
    const a = 0.7, sx = cx + R * Math.cos(a), sy = cy - R * Math.sin(a);
    t += linje(cx - (sx - cx) * 0.15, cy - (sy - cy) * 0.15, sx, sy, 'stroke-width="5" stroke-opacity=".7"') + prikk(cx, cy) + `<path d="M${cx + 46 * Math.cos(a - 0.3)} ${cy - 46 * Math.sin(a - 0.3)} A 46 46 0 0 0 ${cx + 46 * Math.cos(a + 0.35)} ${cy - 46 * Math.sin(a + 0.35)}" stroke-width="1"/>`;
    t += txt(sx + 8, sy - 6, "Stav", "start", sm) + txt(cx - R, cy - 12, "Leder", "start", sm) + txt(cx, cy - R - 10, "Skinne", "middle", sm) + txt(cx, cy + R + 12, "Skinne", "middle", sm);
    return svg(240, 185, t, "En rett leder ligger vannrett. Fra den høyre enden går en kvartsirkelformet skinne opp til toppen, og fra den venstre enden går en kvartsirkelformet skinne ned til bunnen. En stav roterer mot klokka om midten av lederen og glir på skinnene. Over den øverste skinnen peker magnetfeltet ut av papiret, over den nederste inn i papiret.");
  })();
  // r) Fartøy med akselerasjon mot venstre, ball og fire retninger
  const figR = svg(300, 170, pil(60, 10, 60, 55, 1.6) + txt(48, 30, "g", "end", it) + pil(70, 72, 22, 72, 1.6) + txt(30, 60, "a", "middle", it) +
    `<path d="M80 72 L 110 45 L 270 45 L 270 105 L 110 105 Z" stroke-width="1.6"/>` + `<circle cx="180" cy="74" r="3.5" fill="currentColor"/>` +
    pil(180, 74, 200, 54, 1.4) + txt(204, 50, "A", "start", sm) + pil(180, 74, 160, 54, 1.4) + txt(156, 50, "B", "end", sm) + pil(180, 74, 180, 100, 1.4) + txt(172, 100, "C", "end", sm) + pil(180, 74, 200, 94, 1.4) + txt(204, 96, "D", "start", sm) +
    linje(40, 160, 290, 160, 'stroke-width="1.6"') + `<circle cx="240" cy="128" r="5"/>` + linje(240, 133, 240, 148) + linje(240, 148, 234, 160) + linje(240, 148, 246, 160) + linje(232, 140, 248, 140) + txt(250, 122, "Per", "start", sm),
    "Et fartøy har akselerasjonen a mot venstre, og gravitasjonsfeltet g peker nedover. Inne i fartøyet er en ball med fire mulige retninger: A skrått opp mot høyre, B skrått opp mot venstre, C rett ned og D skrått ned mot høyre. Per står i ro på bakken utenfor.");
  // s) Bølgefunksjon med tre like brede intervaller
  const figS = (() => {
    const X = (u) => 30 + u * 50, Y = (p) => 80 - p * 50;
    let d = "", t = pil(X(0), 150, X(0), 8, 1.2) + pil(X(0), Y(0), X(6.9), Y(0), 1.2) + txt(X(0) + 6, 10, "Ψ(<tspan font-style=\"italic\">x</tspan>)", "start", sm) + txt(X(6.9), Y(0) - 10, "x", "middle", it);
    for (let i = 0; i <= 120; i++) { const u = (i / 120) * 2 * Math.PI; d += `${i ? "L" : "M"}${X(u).toFixed(1)} ${Y(Math.sin(u)).toFixed(1)} `; }
    t += `<path d="${d}" stroke-width="2"/>`;
    for (const [m, n] of [[Math.PI / 2, "intervall a"], [Math.PI, "intervall b"], [1.5 * Math.PI, "intervall c"]]) {
      const a = X(m - 0.6), b = X(m + 0.6);
      t += stiplet(a, Y(0), a, 145) + stiplet(b, Y(0), b, 145) + pil((a + b) / 2, 145, a, 145, 1.2) + pil((a + b) / 2, 145, b, 145, 1.2) + txt((a + b) / 2, 158, n, "middle", 'font-size="11"');
    }
    return svg(380, 168, t, "Bølgefunksjonen Psi av x er én hel sinusperiode: en topp og deretter en bunn med like stor absoluttverdi. Intervall a ligger symmetrisk om toppen, intervall b om nullpunktet i midten og intervall c symmetrisk om bunnen. De tre intervallene er like brede.");
  })();
  // t) Ek mot bølgelengde for sink (λ0 ≈ 290 nm) og kalsium (λ0 ≈ 435 nm)
  const figT = (() => {
    const X = (l) => 44 + l * 0.42, Y = (e) => 170 - e * 18;
    let t = "";
    for (let l = 100; l <= 600; l += 100) t += linje(X(l), Y(0), X(l), Y(8.5), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(l), Y(0) + 13, l, "middle", sm);
    for (let e = 1; e <= 8; e++) t += linje(X(0), Y(e), X(640), Y(e), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(0) - 5, Y(e), e, "end", sm);
    t += pil(X(0), Y(0), X(0), Y(9.2), 1.2) + pil(X(0), Y(0), X(650), Y(0), 1.2) + txt(X(0) + 6, 8, "E<tspan baseline-shift=\"sub\" font-size=\"9\">k</tspan> / 10<tspan baseline-shift=\"super\" font-size=\"9\">−19</tspan> J", "start", sm) + txt(X(650), Y(0) - 12, "λ / nm", "end", sm);
    for (const [l0, n, lx] of [[290, "Sink", 205], [435, "Kalsium", 330]]) {
      const W = 1986 / l0; let d = "";
      for (let i = 0; i <= 60; i++) { const l = 1986 / (8.5 + W) + (i / 60) * (l0 - 1986 / (8.5 + W)); d += `${i ? "L" : "M"}${X(l).toFixed(1)} ${Y(1986 / l - W).toFixed(1)} `; }
      t += `<path d="${d}" stroke-width="2"/>` + txt(X(lx), Y(1986 / lx - W) + 2, n, "start", sm);
    }
    return svg(330, 190, t, "Grafer for maksimal kinetisk energi til fotoelektronene mot bølgelengden til lyset. Begge kurvene synker mot null. Sink-kurven når null ved omtrent 290 nanometer og kalsium-kurven ved omtrent 435 nanometer.");
  })();
  P.push({ sp: "Om tre stjerner vet vi følgende:<br>– Stjerne A har masse <i>m</i> og radius <i>r</i>.<br>– Stjerne B har masse 2<i>m</i> og radius 2<i>r</i>.<br>– Stjerne C har masse 3<i>m</i> og radius 3<i>r</i>.<br>Hva er riktig om gravitasjonsfeltstyrkene <i>g</i><sub>A</sub>, <i>g</i><sub>B</sub> og <i>g</i><sub>C</sub> på overflata av de tre stjernene?",
    valg: ["<i>g</i><sub>A</sub> &lt; <i>g</i><sub>B</sub> &lt; <i>g</i><sub>C</sub>", "<i>g</i><sub>B</sub> &lt; <i>g</i><sub>A</sub> &lt; <i>g</i><sub>C</sub>", "<i>g</i><sub>C</sub> &lt; <i>g</i><sub>B</sub> &lt; <i>g</i><sub>A</sub>", "<i>g</i><sub>A</sub> = <i>g</i><sub>B</sub> = <i>g</i><sub>C</sub>"], riktig: 2, kap: KAP.grav,
    forklaring: "g = γM/R². g<sub>A</sub> = γm/r², g<sub>B</sub> = γ · 2m/(4r²) = ½g<sub>A</sub> og g<sub>C</sub> = γ · 3m/(9r²) = ⅓g<sub>A</sub>. Altså g<sub>C</sub> &lt; g<sub>B</sub> &lt; g<sub>A</sub>." });
  P.push({ figur: figK, sp: "En asteroide går i en ellipsebane rundt sola. Figuren viser asteroiden ved to ulike posisjoner i banen. Se bort fra alle andre himmellegemer enn sola og asteroiden.<br>Ved hvilken av de to posisjonene er farten til asteroiden størst, og ved hvilken av de to posisjonene er den potensielle energien størst?",
    valg: ["Størst fart: posisjon 1 · størst potensiell energi: posisjon 1", "Størst fart: posisjon 1 · størst potensiell energi: posisjon 2", "Størst fart: posisjon 2 · størst potensiell energi: posisjon 1", "Størst fart: posisjon 2 · størst potensiell energi: posisjon 2"], riktig: 1, kap: KAP.grav,
    forklaring: "Posisjon 1 er nærmest sola. Der er E<sub>p</sub> = −γMm/r minst (mest negativ). Den mekaniske energien er bevart, så den kinetiske energien og farten er størst der. Lengst fra sola (posisjon 2) er den potensielle energien størst." });
  P.push({ figur: figL, sp: "En spole fører en strøm <i>I</i><sub>1</sub> med retning som vist i figuren. Spoleaksen er i papirplanet. En rett leder til høyre for spolen står vinkelrett på papirplanet. Det går en strøm <i>I</i><sub>2</sub> inn i papirplanet i den rette lederen. Et punkt P er på spoleaksen mellom spolen og den rette lederen.<br>Hvilken retning har det samlede magnetiske feltet i punktet P?",
    valg: lAlt, riktig: 2, kap: KAP.mag,
    forklaring: "Spolen: strømmen går nedover på forsiden, og høyrehåndsregelen gir et felt langs aksen mot høyre. Den rette lederen: strøm inn i papiret gir feltlinjer med klokka, så til venstre for lederen peker feltet oppover. Summen av et felt mot høyre og et felt oppover peker skrått opp mot høyre." });
  P.push({ figur: figM, sp: "Tre rette, isolerte, strømførende ledere ligger i samme plan som vist i figuren. To av lederne fører strømmen <i>I</i>, og den siste fører strømmen 2<i>I</i>. Retningene på strømmene er vist i figuren. Punktene P og Q er like langt fra de tre lederne.<br>Det er gitt to påstander:<br>1 Det samlede magnetfeltet i punktet P har retning inn i papirplanet.<br>2 Den magnetiske flukstettheten (feltstyrken) i punktet Q er lik 0.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.mag,
    forklaring: "Alle avstandene er d, så lederne med I gir feltet B og lederen med 2I gir 2B. I P peker alle tre bidragene ut av papiret, så påstand 1 er feil. I Q gir de loddrette lederne B + B = 2B ut av papiret, og den vannrette gir 2B inn i papiret. Summen er null, så påstand 2 er riktig." });
  P.push({ sp: "En motor består av en strømsløyfe og en horisontal aksling. Strømretningen i sløyfa er vist i figurene.<br>I hvilken figur har magnetfeltet <i>B</i> riktig retning, slik at sløyfa kan rotere rundt akslingen?",
    valg: nAlt, riktig: 0, kap: KAP.mag,
    forklaring: "For å dreie sløyfa om den vannrette akslingen må kreftene på de vannrette sidene peke inn i og ut av papiret. Med F = IL × B krever det et loddrett felt (A): kraften på den øverste siden peker da inn i papiret og på den nederste ut av papiret. I B virker ingen kraft på de vannrette sidene, og i C og D ligger alle kreftene i papirplanet." });
  P.push({ figur: figO, sp: "En magnet med sørpol nederst faller gjennom en ring slik at det induseres en strøm i ringen. Ringen holdes fast. Strømretningen er i retning V eller H. Se figur. Se bort fra luftmotstand.<br>Vi ser på situasjonen før magneten kommer inn i ringen.<br>Hva er riktig?",
    valg: ["Strømretning mot H · akselerasjon større enn <i>g</i>", "Strømretning mot H · akselerasjon mindre enn <i>g</i>", "Strømretning mot V · akselerasjon større enn <i>g</i>", "Strømretning mot V · akselerasjon mindre enn <i>g</i>"], riktig: 3, kap: KAP.ind,
    forklaring: "Under sørpolen peker feltet opp mot magneten, og den oppadrettede fluksen gjennom ringen øker. Den induserte strømmen lager et felt nedover i ringen (Lenz' lov), altså med klokka sett ovenfra, mot V på forsiden. Ringen frastøter magneten, så a &lt; g." });
  P.push({ figur: figP, sp: "En leder er festet til to skinner. En stav, med akse midt på lederen, roterer med konstant vinkelfart mot klokka. Hver gang staven roterer over en av skinnene, passerer den et homogent magnetfelt med retninger som vist i figuren. Staven, lederen og skinnen danner da en lukket krets, og det induseres en strøm i kretsen.<br>Det er gitt to påstander:<br>1 Den induserte strømmen går mot klokka, uansett hvilken skinne staven roterer over.<br>2 Den magnetiske kraften på staven virker mot fartsretningen til staven, uansett hvilken skinne staven roterer over.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.ind,
    forklaring: "Over den øvre skinnen øker fluksen ut av papiret, og strømmen går med klokka. Over den nedre øker fluksen inn i papiret, og strømmen går mot klokka. Påstand 1 er feil. Etter Lenz' lov motvirker den magnetiske kraften alltid bevegelsen, så påstand 2 er riktig." });
  P.push({ sp: "Et romskip kjører med en fart i forhold til jorda slik at lorentzfaktoren γ = 2,0.<br>En hendelse på jorda tar 5,0 µs målt med ei klokke i ro i romskipet.<br>Hvor lang tid tar hendelsen målt med ei klokke i ro på jorda?",
    valg: ["2,5 µs", "3,0 µs", "7,0 µs", "10 µs"], riktig: 0, kap: KAP.rel,
    forklaring: "Hendelsen skjer i ro på jorda, så klokka på jorda måler egentiden t₀. Romskipet måler den forlengede tida t = γt₀, så t₀ = 5,0 µs / 2,0 = 2,5 µs." });
  P.push({ figur: figR, sp: "Et fartøy har en akselerasjon <i>a</i> mot venstre i et gravitasjonsfelt. Gravitasjonsfeltet peker nedover og har verdien <i>g</i>. Absoluttverdien til <i>g</i> er lik absoluttverdien til <i>a</i>. En ball blir kastet inne i fartøyet. Per står i ro på bakken. Se bort fra luftmotstand.<br>Hvilken retning har summen av kreftene på ballen før den lander, <i>sett fra Per sitt referansesystem</i>?",
    valg: ["retning A", "retning B", "retning C", "retning D"], riktig: 2, kap: KAP.rel,
    forklaring: "Per står i ro i et inertialsystem. Når ballen er i lufta, er tyngdekraften den eneste kraften, uansett hvordan fartøyet akselererer. Kraftsummen peker rett ned (C)." });
  P.push({ figur: figS, sp: "Figuren viser bølgefunksjonen Ψ(<i>x</i>) som funksjon av posisjon <i>x</i> for et elektron.<br>Hva er riktig?",
    valg: ["Det er større sannsynlighet for å finne elektronet i intervall a enn i intervall c.", "Det er større sannsynlighet for å finne elektronet i intervall b enn i intervall c.", "Det er like stor sannsynlighet for å finne elektronet i intervall a som i intervall c.", "Sannsynligheten for å finne elektronet i intervall b er null."], riktig: 2, kap: KAP.kvant,
    forklaring: "Sannsynligheten er arealet under |Ψ|². Intervall a og c er like brede og ligger symmetrisk om toppen og bunnen, som har lik absoluttverdi. Da er sannsynlighetene like. I intervall b er |Ψ|² mindre, men ikke null." });
  P.push({ figur: figT, sp: "Lys med ulike bølgelengder sendes mot to ulike metaller. Grafene viser den maksimale kinetiske energien til de frigjorte elektronene som funksjon av bølgelengden til lyset.<br>Det er gitt to påstander:<br>1 Kalsium har størst løsrivningsarbeid.<br>2 Sink har størst grensefrekvens.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.kvant,
    forklaring: "Grensebølgelengden λ₀ er der E<sub>k</sub> = 0: omtrent 290 nm for sink og 435 nm for kalsium. W = hf₀ = hc/λ₀, så sink (kortest λ₀) har både størst løsrivningsarbeid og størst grensefrekvens. Påstand 1 er feil, og påstand 2 er riktig." });
  const deler = P.map((d) => ({ ...d, fast: true, poeng: 0.5 }));
  udir("v2026", 1, { del: 1, kap: [KAP.to, KAP.sirkel, KAP.grav, KAP.mag, KAP.ind, KAP.rel, KAP.kvant], typer: ["flervalg"], temaer: [], flervalg: true },
    { tittel: "Flervalgsoppgaver", lag: () => ({ tekst: "20 flervalgsoppgaver. Det er bare ett riktig svaralternativ for hver oppgave.", deler: deler.map((d) => ({ ...d })) }) });
})();

// Oppgave 2 og 3
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, tabell, linje, kryss, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  // 2a) Lys som avbøyes forbi et himmellegeme
  const fig2a = svg(260, 90, `<path d="M10 70 Q 130 -10 250 40" stroke-dasharray="5 4" stroke-width="1.4"/>` + `<polygon points="252,41 241,33 239,43" fill="currentColor"/>` + `<circle cx="140" cy="58" r="24" fill="currentColor" fill-opacity=".8"/>`,
    "En lysstråle passerer et mørkt himmellegeme, for eksempel et sort hull, og blir bøyd av rundt det.");
  // 2c) Kule A kastes rett ned, kule B på skrå nedover 30° under horisontalen
  const fig2c = svg(220, 170, linje(20, 160, 210, 160, 'stroke-width="3" stroke-opacity=".5"') + stiplet(40, 26, 40, 158) + kule(40, 22, 6) + txt(40, 6, "A") + kule(80, 22, 6) + txt(80, 6, "B") +
    stiplet(86, 22, 130, 22) + pil(80, 22, 115, 42, 1.6) + `<path d="M104 22 A 24 24 0 0 1 101 34" stroke-width="1"/>` + txt(108, 32, "30°", "start", sm) + txt(118, 50, "v", "start", it),
    "To kuler A og B i samme høyde over et vannrett underlag. A kastes rett ned. B kastes på skrå nedover med farten v, 30 grader under horisontalen.");
  // 2d) Kvadratisk leder gjennom et magnetfelt, og strømmen som funksjon av tid
  const fig2d = (() => {
    let t = `<rect x="110" y="10" width="100" height="70" fill="currentColor" fill-opacity=".08" stroke="none"/>`;
    for (let x = 122; x <= 200; x += 25) for (let y = 22; y <= 70; y += 22) t += kryss(x, y, 4);
    t += `<rect x="20" y="22" width="46" height="46" stroke-width="2"/>` + pil(70, 45, 96, 45, 1.4) + `<rect x="230" y="22" width="46" height="46" stroke-width="2"/>` + pil(280, 45, 306, 45, 1.4) + txt(160, 94, "B", "middle", it);
    return svg(320, 104, t, "Ei kvadratisk ledersløyfe beveger seg med konstant fart mot høyre, inn i og ut av et rektangulært område med magnetfelt B inn i papiret.");
  })();
  const fig2dI = (() => {
    const X = (s) => 50 + s * 5500, Y = (i) => 80 - i * 900;
    let t = pil(X(0), Y(-0.07), X(0), Y(0.075), 1.2) + pil(X(-0.002), Y(0), X(0.047), Y(0), 1.2) + txt(X(0) + 6, 8, "I / A", "start", sm) + txt(X(0.047), Y(0) - 12, "t / s", "end", sm);
    for (const s of [0.01, 0.02, 0.03, 0.04]) t += linje(X(s), Y(0) - 3, X(s), Y(0) + 3) + txt(X(s), Y(0) + (s < 0.025 ? -12 : 14), s.toFixed(3).replace(".", ","), "middle", sm);
    t += txt(X(0) - 5, Y(0.05), "0,050", "end", sm) + txt(X(0) - 5, Y(-0.05), "−0,050", "end", sm) + linje(X(0) - 3, Y(0.05), X(0) + 3, Y(0.05)) + linje(X(0) - 3, Y(-0.05), X(0) + 3, Y(-0.05));
    t += `<path d="M${X(0)} ${Y(0)} L ${X(0.01)} ${Y(0)} L ${X(0.01)} ${Y(-0.05)} L ${X(0.02)} ${Y(-0.05)} L ${X(0.02)} ${Y(0)} L ${X(0.03)} ${Y(0)} L ${X(0.03)} ${Y(0.05)} L ${X(0.04)} ${Y(0.05)} L ${X(0.04)} ${Y(0)}" stroke-width="2.2"/>`;
    return svg(320, 150, t, "Strømmen i lederen mot tid. Den er null fra 0 til 0,010 s, minus 0,050 A fra 0,010 til 0,020 s, null fra 0,020 til 0,030 s og pluss 0,050 A fra 0,030 til 0,040 s.");
  })();
  const fluksGraf = (() => {
    const X = (s) => 50 + s * 5500, Y = (f) => 90 - f * 3.5;
    let t = pil(X(0), Y(-2), X(0), Y(24), 1.2) + pil(X(0), Y(0), X(0.047), Y(0), 1.2) + txt(X(0) + 6, 6, "Φ / µWb", "start", sm) + txt(X(0.047), Y(0) - 12, "t / s", "end", sm);
    for (const s of [0.01, 0.02, 0.03, 0.04]) t += linje(X(s), Y(0) - 3, X(s), Y(0) + 3) + txt(X(s), Y(0) + 14, s.toFixed(3).replace(".", ","), "middle", sm);
    t += txt(X(0) - 5, Y(20), "20", "end", sm) + stiplet(X(0), Y(20), X(0.02), Y(20));
    t += `<path d="M${X(0)} ${Y(0)} L ${X(0.01)} ${Y(0)} L ${X(0.02)} ${Y(20)} L ${X(0.03)} ${Y(20)} L ${X(0.04)} ${Y(0)}" stroke-width="2.2"/>`;
    return svg(320, 112, t, "Fluksen mot tid: null fra 0 til 0,010 s, øker lineært til 20 mikroweber ved 0,020 s, konstant til 0,030 s og avtar lineært til null ved 0,040 s.");
  })();
  udir("v2026", 2, { del: 1, kap: [KAP.grav, KAP.kvant, KAP.to, KAP.ind], typer: ["regning", "forklaring"], temaer: ["generell-relativitet", "fotoner-som-partikler", "kast", "induksjon"] }, { tittel: "Lys, comptoneffekt, kast og induksjon", lag: () => ({
    tekst: "",
    deler: [
      { nr: "a", figur: fig2a, ingress: "Når lys passerer et himmellegeme, f.eks. et sort hull, blir det avbøyd.<br>Dag, Ole og Kristine diskuterer fenomenet når lyset passerer et himmellegeme, og kommer med følgende påstander:<br>Dag: «Massen til himmellegemet gjør at lyset blir avbøyd.»<br>Ole: «Lysfarten øker når lyset blir avbøyd.»<br>Kristine: «Lyset blir rødforskjøvet når det beveger seg bort fra himmellegemet.»",
        sp: "Vurder påstandene til Dag, Ole og Kristine.", forklar: true, poeng: 2, kap: KAP.grav,
        punkter: [["Dag har rett: masse krummer romtiden, og lyset følger den krumme romtiden (generell relativitetsteori)", 0.75], ["Ole tar feil: lysfarten i vakuum er c for alle observatører. Det er bare retningen som endres", 0.5], ["Kristine har rett: lyset mister energi på vei ut av gravitasjonsfeltet, så f avtar og λ øker (gravitasjonell rødforskyvning)", 0.75]],
        losning: ["<b>Dag har rett.</b> Etter den generelle relativitetsteorien krummer masse romtiden rundt seg. Lyset følger den krumme romtiden, og sett utenfra blir det avbøyd. Det ble målt av Eddington under solformørkelsen i 1919.", "<b>Ole tar feil.</b> Lysfarten i vakuum er c = 3,00 · 10⁸ m/s for alle observatører. Lyset skifter retning, men målt lokalt endrer det ikke fart.", "<b>Kristine har rett.</b> Et foton som beveger seg ut av et gravitasjonsfelt, mister energi. Med E = hf avtar frekvensen, og bølgelengden λ = c/f øker. Det er gravitasjonell rødforskyvning."] },
      { nr: "b", sp: "Arthur Compton fikk tildelt Nobelprisen i 1927 for sine eksperimenter som viste at lys har partikkelegenskaper. Gi en forklaring på comptoneffekten.", forklar: true, poeng: 2, kap: KAP.kvant,
        punkter: [["Røntgenstråling spres på (nesten) frie elektroner, og den spredte strålingen har lengre bølgelengde. Endringen avhenger av spredningsvinkelen", 0.5], ["Lyset er fotoner med energi E = hf og bevegelsesmengde p = h/λ, og spredningen er et støt der energi og bevegelsesmengde er bevart", 1], ["Elektronet får energi, så fotonet får lavere frekvens og lengre bølgelengde. En bølgemodell gir ingen slik endring, så effekten viser partikkelegenskaper", 0.5]],
        losning: ["Når røntgenstråling treffer frie eller løst bundne elektroner, har den spredte strålingen lengre bølgelengde enn den innkommende. Endringen avhenger av spredningsvinkelen, men ikke av materialet.", "Compton forklarte det ved å se på lyset som fotoner med energi E = hf og bevegelsesmengde p = h/λ, og spredningen som et elastisk støt mellom et foton og et elektron. Både energi og bevegelsesmengde er bevart.", "Elektronet får kinetisk energi og bevegelsesmengde. Fotonet mister energi, så frekvensen avtar og bølgelengden øker. En klassisk bølgemodell gir ingen endring i bølgelengden, så comptoneffekten viser at lys har partikkelegenskaper."] },
      { nr: "c", figur: fig2c, ingress: "To like kuler A og B har samme høyde over et horisontalt underlag. A kastes vertikalt rett nedover. B kastes på skrå nedover med startfarten <i>v</i> = 10 m/s og danner vinkelen 30° med horisontalen. Begge kulene kastes samtidig. Se bort fra luftmotstand.",
        sp: "Hvor stor må startfarten til A være for at kulene skal lande samtidig?", symbol: "v<sub>A</sub>", svar: 5.0, enhet: "m/s", sif: 2, poeng: 2, kap: KAP.to,
        losning: ["Begge kulene har akselerasjonen g nedover og starter i samme høyde. Loddrett gjelder h = v<sub>0y</sub>t + ½gt².", "Skal h, g og t være like for begge, må den loddrette startfarten være lik. For B er v<sub>0y</sub> = v sin 30° = 10 m/s · 0,50 = 5,0 m/s.", "A må kastes med v<sub>A</sub> = 5,0 m/s."],
        feil: [[10, "Det er hele startfarten til B. Bare den loddrette komponenten v sin 30° avgjør når B lander."], [8.66, "Det er den vannrette komponenten v cos 30°. Den loddrette er v sin 30°."]] },
      { nr: "d1", figur: fig2d, ingress: "En kvadratisk leder beveger seg med konstant rettlinjet fart over et homogent rektangelformet magnetfelt. Magnetfeltet har flukstetthet <i>B</i>. Sidene på kvadratet er 5,0 cm, og resistansen i lederen er 0,040 Ω.<br>Grafen viser strømmen i lederen som funksjon av tiden." + fig2dI,
        sp: "Bestem farten til lederen.", symbol: "v", svar: 5.0, enhet: "m/s", sif: 2, poeng: 1, kap: KAP.ind,
        losning: ["Det går strøm bare mens fluksen endrer seg, altså mens lederen er på vei inn i eller ut av feltet. Det tar 0,010 s, og da flytter lederen seg én sidelengde.", "v = L/Δt = 0,050 m / 0,010 s = 5,0 m/s."],
        feil: [[2.5, "Det går strøm mens lederen flytter seg én sidelengde, og det tar 0,010 s, ikke 0,020 s."]] },
      { nr: "d2", sp: "Bestem absoluttverdien til <i>B</i>.", symbol: "B", svar: 8.0e-3, enhet: "T", sif: 2, poeng: 1, kap: KAP.ind,
        losning: ["På vei inn er bare den fremste siden i feltet. Den induserte spenningen er ε = vBL, og I = ε/R.", "B = IR/(vL) = 0,050 A · 0,040 Ω / (5,0 m/s · 0,050 m) = 8,0 · 10⁻³ T = 8,0 mT."],
        feil: [[0.16, "Husk resistansen: ε = IR, og B = IR/(vL)."], [4.0e-3, "Strømmen er 0,050 A, ikke 0,025 A. Bruk B = IR/(vL)."]] },
      { nr: "d3", sp: "Tegn en skisse av en graf som viser fluksen gjennom lederen som funksjon av tid fra 0 s til 0,040 s. Husk begrunnelse.", forklar: true, poeng: 2, kap: KAP.ind,
        punkter: [["Fluksen er null fra 0 til 0,010 s og øker lineært fra 0,010 s til 0,020 s", 0.75], ["Konstant fra 0,020 s til 0,030 s, og avtar lineært til null fra 0,030 s til 0,040 s", 0.75], ["Begrunnelse: strømmen er proporsjonal med ΔΦ/Δt, så konstant strøm gir lineær fluks og null strøm konstant fluks. Φ<sub>maks</sub> = BL² = 20 µWb", 0.5]],
        losning: ["Etter Faradays lov er ε = −ΔΦ/Δt, og strømmen er proporsjonal med ε. Konstant strøm betyr at fluksen endrer seg lineært, og strøm lik null betyr konstant fluks.", "Når hele lederen er i feltet, er Φ<sub>maks</sub> = BL² = 8,0 · 10⁻³ T · (0,050 m)² = 2,0 · 10⁻⁵ Wb = 20 µWb.", fluksGraf, "Strømmen har motsatt fortegn på vei inn og på vei ut fordi den motvirker henholdsvis økningen og minkingen av fluksen (Lenz' lov)."] },
    ],
  }) });

  // Oppgave 3: transformator
  const fig3 = svg(200, 90, `<rect x="40" y="10" width="120" height="70" rx="4" stroke-width="10" stroke-opacity=".35"/>` + (() => { let t = ""; for (let y = 24; y <= 64; y += 8) t += `<ellipse cx="40" cy="${y}" rx="14" ry="4" stroke-width="1.6"/>`; for (let y = 34; y <= 54; y += 10) t += `<ellipse cx="160" cy="${y}" rx="14" ry="4" stroke-width="1.6"/>`; return t; })() +
    txt(8, 45, "~", "middle", 'font-size="20"') + linje(14, 24, 26, 24) + linje(14, 64, 26, 64) + linje(14, 24, 14, 38) + linje(14, 52, 14, 64) + txt(100, 45, "Jernkjerne", "middle", sm),
    "En transformator med en jernkjerne. Primærspolen til venstre er koblet til en vekselspenningskilde. Sekundærspolen til høyre har færre vindinger.");
  const fig3U = (() => {
    const X = (t) => 40 + t * 3.6, Y = (u) => 85 - u * 20;
    let d = "", t = pil(X(0), Y(-3.4), X(0), Y(3.6), 1.2) + pil(X(0), Y(0), X(76), Y(0), 1.2) + txt(X(0) + 6, 8, "U / V", "start", sm) + txt(X(76) + 4, Y(0), "t / ms", "start", sm);
    for (const u of [-3, -2, -1, 1, 2, 3]) t += linje(X(0), Y(u), X(72), Y(u), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(0) - 4, Y(u), u.toFixed(1).replace(".", ",").replace("-", "−"), "end", sm);
    for (const s of [20, 40, 60]) t += linje(X(s), Y(-3.2), X(s), Y(3.2), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(s), Y(0) + 12, s, "middle", sm);
    for (let i = 0; i <= 280; i++) { const s = (i / 280) * 70; d += `${i ? "L" : "M"}${X(s).toFixed(1)} ${Y(3 * Math.sin((2 * Math.PI * s) / 20)).toFixed(1)} `; }
    return svg(370, 160, t + `<path d="${d}" stroke-width="1.8"/>`, "Spenningen over primærspolen mot tid. Den er sinusformet med toppverdi 3,0 volt og periode 20 millisekunder.");
  })();
  const maal = [["2,0", "3,4"], ["4,3", "7,5"], ["6,5", "11,6"], ["13,5", "24,6"]];
  udir("v2026", 3, { del: 2, kap: [KAP.ind], typer: ["data", "regning", "forklaring"], temaer: ["generator-transformator"] }, { tittel: "Transformator", lag: () => ({
    tekst: "En transformator har 6 vindinger på primærsiden og 3 vindinger på sekundærsiden. Primærsiden kobles til en vekselspenningskilde. Spenningen <i>U</i> over primærspolen varierer som vist i grafen. Vekselspenning oppgis vanligvis som effektivverdi (RMS),<br><i>U</i><sub>eff</sub> = <i>U</i><sub>maks</sub> / √2,<br>der <i>U</i><sub>maks</sub> er den maksimale spenningen.", figur: fig3,
    deler: [
      { nr: "a1", figur: fig3U, sp: "Bestem effektivverdien av spenningen over primærspolen.", symbol: "U<sub>eff,p</sub>", svar: 3 / Math.SQRT2, enhet: "V", sif: 2, poeng: 1, kap: KAP.ind,
        losning: ["Fra grafen er U<sub>maks</sub> = 3,0 V.", "U<sub>eff,p</sub> = 3,0 V / √2 = 2,1 V."],
        feil: [[3.0, "Det er toppverdien. Effektivverdien er U<sub>maks</sub>/√2."], [4.243, "Del på √2, ikke gang."]] },
      { nr: "a2", sp: "Bestem effektivverdien av spenningen over sekundærspolen.", symbol: "U<sub>eff,s</sub>", svar: 3 / Math.SQRT2 / 2, enhet: "V", sif: 2, poeng: 1, kap: KAP.ind,
        losning: ["For en ideell transformator er U<sub>s</sub>/U<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub> = 3/6.", "U<sub>eff,s</sub> = ½ · 2,12 V = 1,1 V."],
        feil: [[4.243, "Forholdet er snudd. Sekundærsiden har færre vindinger, så spenningen blir lavere: U<sub>s</sub> = U<sub>p</sub> · N<sub>s</sub>/N<sub>p</sub>."], [1.5, "Det er toppverdien på sekundærsiden. Del også på √2."]] },
      { nr: "b1", ingress: "Noen elever vil undersøke sammenhengen mellom spenningen på primær- og sekundærsiden i en transformator. Transformatoren har en primærspole med 300 vindinger og en sekundærspole med 600 vindinger. Elevene kobler spolen med 300 vindinger til en vekselspenningskilde.<br>Elevene varierer spenningen på spenningskilden og måler spenningen over primær- og sekundærspolen. Tabellen viser måleresultatene." + tabell(["Målt spenning (effektivverdi) over primærspolen <i>U</i><sub>p</sub>", "Målt spenning (effektivverdi) over sekundærspolen <i>U</i><sub>s</sub>"], maal.map(([p, s]) => [p + " V", s + " V"])),
        sp: "Vis ved regning at måleresultatene <i>ikke</i> er i tråd med transformatorlikningen <i>U</i><sub>s</sub>/<i>U</i><sub>p</sub> = <i>N</i><sub>s</sub>/<i>N</i><sub>p</sub>.", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Transformatorlikningen gir U<sub>s</sub>/U<sub>p</sub> = 600/300 = 2,00", 0.5], ["De målte forholdene er 1,70–1,82, tydelig mindre enn 2,00", 0.5]],
        losning: ["Transformatorlikningen gir U<sub>s</sub>/U<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub> = 600/300 = 2,00.", tabell(["<i>U</i><sub>p</sub> / V", "<i>U</i><sub>s</sub> / V", "<i>U</i><sub>s</sub>/<i>U</i><sub>p</sub>"], [["2,0", "3,4", "1,70"], ["4,3", "7,5", "1,74"], ["6,5", "11,6", "1,78"], ["13,5", "24,6", "1,82"]]), "Alle forholdene er tydelig mindre enn 2,00, så måleresultatene er ikke i tråd med transformatorlikningen."] },
      { nr: "b2", sp: "Gi en fysisk forklaring på hvorfor måleresultatene ikke er i tråd med transformatorlikningen.", forklar: true, poeng: 1, kap: KAP.ind,
        punkter: [["Transformatorlikningen gjelder en ideell transformator uten tap", 0.25], ["Minst ett konkret tap: ikke all fluksen går gjennom sekundærspolen (lekkasje, luftspalte i kjernen), resistans i viklingene, virvelstrømmer i kjernen", 0.75]],
        losning: ["Transformatorlikningen gjelder for en ideell transformator. I en virkelig transformator er det tap som gir lavere sekundærspenning:", "• Magnetisk lekkasje: ikke all fluksen fra primærspolen går gjennom sekundærspolen. Det gjelder særlig en skoletransformator med todelt jernkjerne og en luftspalte.", "• Resistansen i primærspolen gir et spenningsfall, så spenningen som induseres, blir mindre enn den målte U<sub>p</sub>.", "• Virvelstrømmer og hysterese i jernkjernen."] },
    ],
  }) });
})();

// Oppgave 4 og 5
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kode, linje, svg, txt, pil, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  // Skråplan (28°) som går over i en loop. maaler: med digital kraftmåler under banen og høyden h
  const bane = (maaler) => {
    const t0 = 28 * Math.PI / 180, bx = 280, by = 130, run = 200, tx = bx - run, ty = by - run * Math.tan(t0);
    let t = linje(10, by, 330, by, 'stroke-width="4" stroke-opacity=".45"') + linje(tx, ty, bx, by, 'stroke-width="2"') + `<circle cx="${bx + 4}" cy="${by - 34}" r="34" stroke-width="2"/>`;
    t += `<rect x="${tx + 8}" y="${ty - 4}" width="9" height="9" fill="currentColor" transform="rotate(28 ${tx + 12} ${ty})"/>` + txt(tx + 18, ty - 14, "m", "start", it);
    t += pil(tx - 14, (by + ty) / 2, tx - 14, ty, 1.1) + pil(tx - 14, (by + ty) / 2, tx - 14, by, 1.1) + txt(tx - 20, (by + ty) / 2, maaler ? "h" : "45 cm", "end", maaler ? it : sm);
    t += `<path d="M${bx - 30} ${by} A 30 30 0 0 1 ${bx - 30 * Math.cos(t0)} ${by - 30 * Math.sin(t0)}" stroke-width="1"/>` + txt(bx - 44, by - 8, "28°", "end", sm);
    t += pil(bx + 4, by - 34, bx + 4 + 24, by - 34 - 24, 1.1) + txt(bx + 26, by - 76, "9,3 cm", "middle", sm);
    if (maaler) t += `<rect x="100" y="${by + 4}" width="220" height="22" fill="currentColor" fill-opacity=".2" stroke-width="1"/>` + txt(210, by + 15, "Digital kraftmåler", "middle", sm);
    return svg(370, maaler ? 162 : 140, t, maaler ? "Den samme banen plassert på en digital kraftmåler. Klossen slippes fra ro i høyden h over bunnen av skråplanet." : "Et skråplan med helningsvinkel 28 grader går over i en loddrett loop med radius 9,3 cm. En kloss med masse m slippes fra ro 45 cm over bunnen av skråplanet.");
  };
  const maalt = [[1.05, 0.082], [1.06, 0.092], [1.07, 0.075], [1.08, 0.075], [1.09, 0.082], [1.1, 0.092], [1.11, 0.092], [1.12, 0.092], [1.13, 0.075], [1.14, 0.065], [1.15, 0.106], [1.16, 0.223], [1.17, 0.538], [1.18, 1.11], [1.19, 1.25], [1.2, 0.983], [1.21, 0.404], [1.22, -0.195], [1.23, -0.3], [1.24, -0.034], [1.25, 0.147], [1.26, 0.171]];
  const fig4c = (() => {
    const X = (s) => 60 + (s - 1.04) * 1150, Y = (f) => 160 - f * 100;
    let t = "";
    for (let s = 1.05; s <= 1.2601; s += 0.01) t += linje(X(s), Y(-0.35), X(s), Y(1.3), `stroke-width="${Math.round(s * 100) % 5 ? ".4" : ".7"}" stroke-opacity=".35"`);
    for (const f of [-0.3, 0, 0.15, 1.25]) t += stiplet(X(1.04), Y(f), X(1.27), Y(f)) + txt(X(1.04) - 4, Y(f), f.toFixed(2).replace(".", ",").replace("-", "−"), "end", sm);
    for (const s of [1.05, 1.1, 1.15, 1.2, 1.25]) t += txt(X(s), Y(-0.35) + 14, s.toFixed(2).replace(".", ","), "middle", sm);
    t += linje(X(1.04), Y(0), X(1.27), Y(0), 'stroke-width="1.2"') + txt(X(1.155), Y(-0.35) + 32, "Tid (s)", "middle", sm) + txt(14, Y(0.5), "Kraft (N)", "middle", `${sm} transform="rotate(-90 14 ${Y(0.5)})"`);
    t += `<path d="${maalt.map(([s, f], i) => `${i ? "L" : "M"}${X(s).toFixed(1)} ${Y(f).toFixed(1)}`).join(" ")}" stroke-dasharray="4 3" stroke-width="1.2"/>` + maalt.map(([s, f]) => `<circle cx="${X(s).toFixed(1)}" cy="${Y(f).toFixed(1)}" r="3" fill="currentColor"/>`).join("");
    return svg(340, 220, t, "Kraften målt av kraftmåleren mot tid fra 1,05 til 1,26 sekunder. Kraften er omtrent 0,08 N fram til 1,15 s, stiger brått til et maksimum på 1,25 N ved 1,19 s, synker til et minimum på minus 0,30 N ved 1,23 s og ender på omtrent 0,15 N.");
  })();
  udir("v2026", 4, { del: 2, kap: [KAP.to, KAP.sirkel], typer: ["data", "regning", "forklaring"], temaer: ["krefter-2d", "loddrett-sirkel"] }, { tittel: "Skråplan og loop", lag: () => ({
    tekst: "En bane består av et skråplan som går over i en loop. Skråplanvinkelen er 28° og radien til loopen er 9,3 cm.<br>En kloss med masse <i>m</i> = 15 g slippes fra ro i en høyde på 45 cm over bunnen av skråplanet. Etter skråplanet beveger klossen seg videre gjennom loopen.<br>Det virker friksjon mellom skråplanet og klossen, slik at farten til klossen når den er i bunnen av skråplanet, er 2,5 m/s. Se bort fra luftmotstand.", figur: bane(false),
    deler: [
      { nr: "a", sp: "Bestem størrelsene på kreftene som virker på klossen når den glir nedover skråplanet. Skriv først tyngdekraften.", symbol: "G", svar: 0.015 * 9.81, enhet: "N", sif: 2, poeng: 0.5, kap: KAP.to,
        losning: ["Tre krefter virker på klossen: tyngdekraften G, normalkraften N og friksjonskraften R.", "G = mg = 0,015 kg · 9,81 m/s² = 0,15 N."] },
      { nr: "a", sp: "Skriv normalkraften.", symbol: "N", svar: 0.015 * 9.81 * Math.cos(28 * Math.PI / 180), enhet: "N", sif: 2, poeng: 0.5, kap: KAP.to,
        losning: ["Klossen har ingen akselerasjon vinkelrett på skråplanet: N = mg cos 28° = 0,147 N · 0,883 = 0,13 N."],
        feil: [[0.0691, "Det er komponenten langs skråplanet (sin). Normalkraften balanserer komponenten vinkelrett på planet, mg cos θ."]] },
      { nr: "a", sp: "Skriv friksjonskraften.", symbol: "R", svar: 0.0193425 / (0.45 / Math.sin(28 * Math.PI / 180)), enhet: "N", sif: 2, poeng: 1, kap: KAP.to,
        losning: ["Friksjonskraften finner vi med energibevaring. Skråplanet er s = h/sin 28° = 0,45 m / 0,4695 = 0,959 m langt.", "Friksjonsarbeidet er lik tapet i mekanisk energi: R · s = mgh − ½mv² = 0,06622 J − 0,04688 J = 0,01934 J.", "R = 0,01934 J / 0,959 m = 0,020 N."],
        feil: [[0.043, "Strekningen er lengden av skråplanet, s = h/sin 28° = 0,959 m, ikke høyden."], [0.0691, "Det er tyngdekomponenten langs planet. Friksjonen er mindre, fordi klossen akselererer."]] },
      { nr: "b1", ingress: "Se bort fra alle andre krefter enn normalkraften og gravitasjonskraften når klossen er i loopen.", sp: "Bestem normalkraften som virker på klossen når den er i bunnen av loopen.", symbol: "N<sub>bunn</sub>", svar: 0.015 * (9.81 + 2.5 ** 2 / 0.093), enhet: "N", sif: 2, poeng: 1.5, kap: KAP.sirkel,
        losning: ["Bunnen av loopen er i samme høyde som bunnen av skråplanet, så v = 2,5 m/s.", "Kraftsummen peker opp mot sentrum: N − mg = mv²/r.", "N = m(g + v²/r) = 0,015 kg · (9,81 + 2,5²/0,093) m/s² = 1,2 N."],
        feil: [[0.015 * (2.5 ** 2 / 0.093 - 9.81), "Normalkraften peker opp og tyngden ned. N − mg = mv²/r gir N = m(g + v²/r)."], [0.015 * 2.5 ** 2 / 0.093, "Det er bare kraftsummen mv²/r. Normalkraften må i tillegg bære tyngden."]] },
      { nr: "b2", sp: "Bestem normalkraften som virker på klossen når den er i det øverste punktet i loopen.", symbol: "N<sub>topp</sub>", svar: 0.015 * ((2.5 ** 2 - 4 * 9.81 * 0.093) / 0.093 - 9.81), enhet: "N", sif: 2, poeng: 1.5, kap: KAP.sirkel,
        losning: ["Energibevaring fra bunnen til toppen, med høydeforskjell 2r: v<sub>topp</sub>² = v<sub>bunn</sub>² − 4gr = 2,5² − 4 · 9,81 · 0,093 = 2,60 m²/s².", "I toppen peker både N og G ned mot sentrum: N + mg = mv²/r.", "N = m(v²/r − g) = 0,015 kg · (2,60/0,093 − 9,81) m/s² = 0,27 N."],
        feil: [[0.015 * (2.5 ** 2 / 0.093 - 9.81), "Farten i toppen er mindre enn i bunnen. Finn den med energibevaring over høyden 2r."], [0.015 * ((2.5 ** 2 - 4 * 9.81 * 0.093) / 0.093 + 9.81), "I toppen peker normalkraften ned, sammen med tyngden: N + mg = mv²/r."]] },
      { nr: "c", figur: bane(true), ingress: "Noen elever gjør et forsøk der de plasserer banen på en digital kraftmåler som måler kraft i vertikal retning. Elevene nullstiller kraftmåleren slik at den viser 0 N når banen, uten klossen, står på kraftmåleren. Deretter plasserer elevene klossen på skråplanet og slipper den fra ro i <i>en ny høyde h</i> over bunnen av skråplanet.<br>Samhørende verdier mellom tid og kraft registreres av kraftmåleren når klossen glir nedover skråplanet og gjennom loopen. Måleresultatene vises i grafen." + fig4c,
        sp: "Forklar hvor i banen klossen er ved tidspunktene 1,19 s og 1,23 s.", forklar: true, poeng: 1, kap: KAP.sirkel,
        punkter: [["Kraftmåleren viser kraften klossen presser på banen med (Newtons 3. lov)", 0.25], ["1,19 s: maksimal kraft, klossen er i bunnen av loopen der N = m(g + v²/r) er stor", 0.375], ["1,23 s: negativ kraft, klossen er i toppen av loopen og presser banen oppover", 0.375]],
        losning: ["Kraftmåleren er nullstilt med banen alene, så den viser den loddrette kraften klossen virker på banen med. Etter Newtons 3. lov er den like stor som og motsatt rettet den loddrette kraften fra banen på klossen.", "På skråplanet viser den litt under mg = 0,15 N.", "Ved 1,19 s viser kraftmåleren maksimum 1,25 N. Da er klossen i bunnen av loopen, der den presser ned på banen med N = m(g + v²/r), som er mye større enn mg.", "Ved 1,23 s viser kraftmåleren minimum −0,30 N. Da er klossen i toppen av loopen og presser banen oppover."] },
      { nr: "d", sp: "Bestem farten til klossen når den er i det øverste punktet i loopen i dette forsøket.", symbol: "v", svar: Math.sqrt(0.093 * (0.3 + 0.015 * 9.81) / 0.015), enhet: "m/s", sif: 2, poeng: 2, kap: KAP.sirkel,
        losning: ["I toppen presser klossen opp på banen med 0,30 N, så banen virker på klossen med N = 0,30 N nedover.", "N + mg = mv²/r gir v² = r(N + mg)/m = 0,093 m · (0,30 N + 0,147 N) / 0,015 kg = 2,77 m²/s².", "v = 1,7 m/s."],
        feil: [[Math.sqrt(0.093 * 0.3 / 0.015), "Tyngden virker også mot sentrum i toppen: N + mg = mv²/r."], [Math.sqrt(0.093 * (0.3 - 0.015 * 9.81) / 0.015), "I toppen peker både N og G ned mot sentrum, så de skal legges sammen."]] },
    ],
  }) });

  // Oppgave 5: rakett
  const prog = ["m = 2000", "M = 5.97E24", "gamma = 6.67E-11", "R = 6371000", "F = 30000", "v = 0", "t = 0", "h = 0", "def G(h):", "    return gamma*m*M/(R+h)**2", "dt = 1", "dm = 5*dt", "while m > 300:", "    a = (F - G(h)) / m", "    v = v + a*dt", "    h = h + v*dt", "    m = m - dm", "    t = t + dt", "print(v, h)"];
  const v0 = 8197.89, h0 = 805525.2, gM = 6.67e-11 * 5.97e24, R = 6371000;
  const hmaks = 1 / (1 / (R + h0) - v0 ** 2 / (2 * gM)) - R;
  udir("v2026", 5, { del: 2, kap: [KAP.grav], typer: ["regning", "forklaring", "programmering"], temaer: ["gravitasjonsloven", "gravitasjonsenergi"] }, { tittel: "Rakett", lag: () => ({
    tekst: "En rakett sendes rett opp i verdensrommet fra jordoverflata og beveger seg hele tiden radielt bort fra jorda. I starten har raketten massen 2000 kg. Rakettmotoren har hele tiden en skyvekraft på 30 000 N og mister 5,0 kg drivstoff per sekund.<br>Programmet nedenfor beregner hvor høyt over jordoverflata raketten kommer når den har brukt opp 1700 kg drivstoff. Programmet tar ikke hensyn til luftmotstand." + kode(prog) + "I oppgave a og b skal du ikke ta hensyn til luftmotstanden.",
    deler: [
      { nr: "a1", sp: "Kjør programmet. Hvor stor er farten, og hvor høyt over jordoverflata er raketten, når den har brukt opp 1700 kg drivstoff? Skriv først farten.", symbol: "v", svar: v0, enhet: "m/s", sif: 2, poeng: 0.5, kap: KAP.grav,
        losning: ["Programmet skriver ut v ≈ 8198 m/s og h ≈ 8,06 · 10⁵ m.", "v ≈ 8,2 · 10³ m/s."] },
      { nr: "a1", sp: "Skriv høyden over jordoverflata.", symbol: "h", svar: h0, enhet: "m", sif: 2, poeng: 0.5, kap: KAP.grav,
        losning: ["h ≈ 8,1 · 10⁵ m ≈ 810 km."] },
      { nr: "a2", sp: "Forklar linje 9, 10, 14 og 17 i programkoden.", forklar: true, poeng: 1.5, kap: KAP.grav,
        punkter: [["Linje 9–10: en funksjon som gir gravitasjonskraften γmM/(R + h)² i høyden h", 0.5], ["Linje 14: akselerasjonen fra Newtons 2. lov, (skyvekraft − gravitasjonskraft)/masse", 0.5], ["Linje 17: massen minker med 5 kg/s · dt fordi drivstoff brennes", 0.5]],
        losning: ["Linje 9–10 definerer en funksjon G(h) som gir gravitasjonskraften γmM/(R + h)² på raketten i høyden h. Avstanden til sentrum av jorda er R + h.", "Linje 14 regner ut akselerasjonen med Newtons 2. lov: kraftsummen er skyvekraften F oppover minus gravitasjonskraften nedover, delt på massen.", "Linje 17: massen til raketten minker med Δm = 5 kg/s · Δt i hvert tidssteg fordi drivstoff brennes."] },
      { nr: "a3", sp: "Forklar hvorfor akselerasjonen til raketten øker så lenge motoren er på.", forklar: true, poeng: 1, kap: KAP.grav,
        punkter: [["Skyvekraften er konstant mens massen minker, så F/m øker", 0.5], ["Gravitasjonsfeltet γM/(R + h)² blir svakere når høyden øker", 0.5]],
        losning: ["a = F/m − γM/(R + h)².", "F er konstant mens m minker, så F/m øker. Samtidig øker h, så gravitasjonsfeltet blir svakere. Begge deler gjør at akselerasjonen øker."] },
      { nr: "b", ingress: "Når raketten har brukt opp 1700 kg drivstoff, blir motoren slått av, og raketten fortsetter et stykke rett utover.", sp: "Bestem den maksimale høyden raketten får.", symbol: "h<sub>maks</sub>", svar: hmaks, enhet: "m", sif: 2, poeng: 2, kap: KAP.grav,
        losning: ["Når motoren er av, virker bare gravitasjonskraften, og den mekaniske energien er bevart. I det høyeste punktet er farten null:", "½mv₀² − γmM/(R + h₀) = −γmM/(R + h<sub>maks</sub>), så 1/(R + h<sub>maks</sub>) = 1/(R + h₀) − v₀²/(2γM).", "Med v₀ = 8198 m/s og h₀ = 8,055 · 10⁵ m: 1/(R + h₀) = 1,393 · 10⁻⁷ m⁻¹ og v₀²/(2γM) = 8,44 · 10⁻⁸ m⁻¹.", "1/(R + h<sub>maks</sub>) = 5,49 · 10⁻⁸ m⁻¹ gir R + h<sub>maks</sub> = 1,82 · 10⁷ m, og h<sub>maks</sub> = 1,82 · 10⁷ m − 6,37 · 10⁶ m = 1,2 · 10⁷ m (omtrent 12 000 km)."],
        feil: [[h0 + v0 ** 2 / (2 * 9.81), "Du har regnet med konstant g = 9,81 m/s². Så langt ut avtar gravitasjonsfeltet, så bruk γmM/r for potensiell energi."], [hmaks + R, "Det er avstanden fra sentrum av jorda. Trekk fra jordradien."]] },
      { nr: "c", ingress: `I oppgave c skal du ta hensyn til luftmotstanden. Lufttrykket avtar med høyden over jordoverflata slik at luftmotstanden <i>L</i>, målt i newton, som virker på raketten, er gitt ved<br><i>L</i> = 1,96 · 0,9999<sup><i>h</i></sup> · <i>v</i>²,<br>der <i>h</i> er høyden over jordoverflata i meter og <i>v</i> er farten til raketten i m/s.`,
        sp: "Hvor høyt over jordoverflata er raketten når den har brukt opp 1700 kg drivstoff?", symbol: "h", svar: 3.31e5, godta: [3.4e5], enhet: "m", sif: 2, poeng: 1.5, kap: KAP.grav,
        losning: ["Luftmotstanden peker mot fartsretningen og trekkes fra i kraftsummen:", kode(["m = 2000", "M = 5.97E24", "gamma = 6.67E-11", "R = 6371000", "F = 30000", "v = 0", "t = 0", "h = 0", "def G(h):", "    return gamma*m*M/(R+h)**2", "def L(h, v):", "    return 1.96*0.9999**h*v**2", "dt = 0.1", "dm = 5*dt", "while m > 300:", "    a = (F - G(h) - L(h, v)) / m", "    v = v + a*dt", "    h = h + v*dt", "    m = m - dm", "    t = t + dt", "print(v, h)"]), "Med dt = 0,1 s gir programmet h ≈ 3,3 · 10⁵ m (med dt = 1 s blir det 3,35 · 10⁵ m, så både 3,3 · 10⁵ m og 3,4 · 10⁵ m godtas).", "Luftmotstanden bremser raketten kraftig nederst i atmosfæren, så høyden blir under halvparten av høyden uten luftmotstand."],
        feil: [[h0, "Det er høyden uten luftmotstand. Legg L(h, v) inn i kraftsummen."]] },
    ],
  }) });
})();

// Oppgave 6 og 7
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kode, linje, ladning, svg, txt, pil, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const e = 1.602e-19, me = 9.109e-31, v = 1.3e7;
  const plater = (y1, y2, x1, x2) => `<rect x="${x1}" y="${y1 - 4}" width="${x2 - x1}" height="4" fill="currentColor" fill-opacity=".5" stroke="none"/><rect x="${x1}" y="${y2}" width="${x2 - x1}" height="4" fill="currentColor" fill-opacity=".5" stroke="none"/>`;
  const fig6a = (() => {
    let t = `<g transform="translate(24 0)">` + plater(16, 130, 70, 290);
    for (let x = 85; x <= 280; x += 26) t += pil(x, 128, x, 20, 1);
    t += txt(298, 24, "E<tspan baseline-shift=\"sub\" font-size=\"10\">1</tspan>", "start", it) + ladning(84, 60, "−") + pil(94, 60, 140, 60, 1.6) + txt(130, 48, "v", "middle", it);
    t += `<path d="M94 60 Q 160 60 200 128" stroke-dasharray="5 4" stroke-width="1.4"/>` + stiplet(56, 60, 76, 60) + stiplet(56, 130, 84, 130) + pil(62, 95, 62, 62, 1.1) + pil(62, 95, 62, 128, 1.1) + txt(54, 95, "y = 4,0 cm", "end", sm);
    t += stiplet(84, 134, 84, 150) + stiplet(200, 134, 200, 150) + pil(142, 146, 86, 146, 1.1) + pil(142, 146, 198, 146, 1.1) + txt(142, 160, "x = 7,5 cm", "middle", sm) + "</g>";
    return svg(344, 168, t, "To vannrette plater med et elektrisk felt E1 rettet oppover. Et elektron kommer inn med vannrett fart v, 4,0 cm over den nederste plata, og bøyer av nedover. Det treffer den nederste plata 7,5 cm lenger bort.");
  })();
  const fig6b = (() => {
    let t = plater(14, 136, 20, 280);
    for (let x = 30; x <= 270; x += 30) t += pil(x, 134, x, 18, 0.8);
    for (let x = 45; x <= 270; x += 30) for (let y = 30; y <= 125; y += 24) t += `<circle cx="${x}" cy="${y}" r="2.2" fill="currentColor"/>`;
    t += `<path d="M20 52 Q 110 58 150 82" stroke-dasharray="5 4" stroke-width="1.4"/>` + ladning(150, 82, "−") + pil(156, 88, 186, 118, 1.8) + txt(192, 124, "v", "start", it) + stiplet(160, 82, 200, 82) + `<path d="M176 82 A 22 22 0 0 1 168 98" stroke-width="1"/>` + txt(184, 92, "α", "start", it);
    t += txt(288, 22, "E<tspan baseline-shift=\"sub\" font-size=\"10\">2</tspan>", "start", it) + txt(258, 118, "B", "middle", it);
    return svg(310, 150, t, "De samme platene med et elektrisk felt E2 oppover og et magnetfelt B ut av papiret. Et elektron har farten v rettet skrått nedover mot høyre, alfa = 45 grader under horisontalen.");
  })();
  const t6 = 0.075 / v, a6 = 2 * 0.04 / t6 ** 2, Fe = e * 25000, Fm = Fe * Math.SQRT1_2;
  udir("v2026", 6, { del: 2, kap: [KAP.el, KAP.mag], typer: ["regning", "forklaring"], temaer: ["homogent-felt", "magnetisk-kraft"] }, { tittel: "Elektron mellom plater", lag: () => ({
    tekst: "Et elektron sendes inn med en horisontal startfart <i>v</i> = 1,30 · 10⁷ m/s midt mellom to horisontale plater. Da er avstanden fra elektronet til den nederste platen <i>y</i> = 4,0 cm. Det er et homogent elektrisk felt med feltstyrke <i>E</i><sub>1</sub> mellom platene. Retning på feltet er loddrett oppover. Se bort fra gravitasjonsfeltet i hele oppgaven.<br>Elektronet beveger seg en avstand <i>x</i> = 7,5 cm i horisontal retning før det treffer den nederste plata.", figur: fig6a,
    deler: [
      { nr: "a1", sp: "Bestem absoluttverdien til akselerasjonen til elektronet når det beveger seg mellom platene.", symbol: "a", svar: a6, enhet: "m/s²", sif: 2, poeng: 1.5, kap: KAP.el,
        losning: ["Elektronet har konstant fart bortover og konstant akselerasjon loddrett, som et vannrett kast.", "Tida mellom platene: t = x/v = 0,075 m / 1,30 · 10⁷ m/s = 5,77 · 10⁻⁹ s.", "Loddrett: y = ½at², så a = 2y/t² = 2 · 0,040 m / (5,77 · 10⁻⁹ s)² = 2,4 · 10¹⁵ m/s²."],
        feil: [[a6 / 2, "Strekningen ved konstant akselerasjon fra ro (loddrett) er y = ½at², ikke y = at²."]] },
      { nr: "a2", sp: "Bestem absoluttverdien til den elektriske feltstyrken <i>E</i><sub>1</sub>.", symbol: "E<sub>1</sub>", svar: me * a6 / e, enhet: "V/m", sif: 2, poeng: 1, kap: KAP.el,
        losning: ["Den elektriske kraften er den eneste kraften: eE₁ = m<sub>e</sub>a.", "E₁ = m<sub>e</sub>a/e = 9,109 · 10⁻³¹ kg · 2,40 · 10¹⁵ m/s² / 1,602 · 10⁻¹⁹ C = 1,4 · 10⁴ V/m."],
        feil: [[1.67e-27 * a6 / e, "Bruk massen til elektronet, 9,109 · 10⁻³¹ kg, ikke protonet."]] },
      { nr: "b1", figur: fig6b, ingress: "Den elektriske feltstyrken endres til <i>E</i><sub>2</sub> = 25 000 V/m. Det settes også opp et homogent magnetfelt med flukstetthet <i>B</i> og retning ut av papiret mellom platene.<br>Et nytt elektron sendes inn mellom platene. Når elektronet er i posisjonen vist i figuren, er absoluttverdien til farten <i>v</i> = 1,30 · 10⁷ m/s og retningen α = 45° med horisontalen. I denne posisjonen har <i>kraftsummen på elektronet samme retning som farten</i>.",
        sp: "Tegn kreftene som virker på elektronet når det er i posisjonen vist i figuren.", forklar: true, poeng: 0.5, kap: KAP.mag,
        punkter: [["Elektrisk kraft rett ned (motsatt av E fordi elektronet er negativt) og magnetisk kraft vinkelrett på farten, skrått opp mot høyre", 0.5]],
        losning: ["Den elektriske kraften F<sub>e</sub> peker rett nedover, motsatt av E₂, fordi elektronet er negativt.", "Den magnetiske kraften F<sub>m</sub> = qv × B med q = −e står vinkelrett på farten. v × B peker skrått ned mot venstre, så F<sub>m</sub> peker skrått opp mot høyre, vinkelrett på farten."] },
      { nr: "b2", sp: "Bestem størrelsene på kreftene som virker på elektronet når det er i posisjonen vist i figuren. Skriv først den elektriske kraften.", symbol: "F<sub>e</sub>", svar: Fe, enhet: "N", sif: 2, poeng: 0.5, kap: KAP.el,
        losning: ["F<sub>e</sub> = eE₂ = 1,602 · 10⁻¹⁹ C · 25 000 V/m = 4,0 · 10⁻¹⁵ N."] },
      { nr: "b2", sp: "Skriv den magnetiske kraften.", symbol: "F<sub>m</sub>", svar: Fm, enhet: "N", sif: 2, poeng: 1.5, kap: KAP.mag,
        losning: ["Kraftsummen skal ha samme retning som farten, så kraftkomponentene vinkelrett på farten må oppheve hverandre.", "F<sub>m</sub> står vinkelrett på farten, og komponenten av F<sub>e</sub> vinkelrett på farten er F<sub>e</sub> cos α.", "F<sub>m</sub> = F<sub>e</sub> cos 45° = 4,0 · 10⁻¹⁵ N · 0,707 = 2,8 · 10⁻¹⁵ N."],
        feil: [[Fe, "Bare komponentene vinkelrett på farten må oppheve hverandre. F<sub>m</sub> = F<sub>e</sub> cos 45°."], [Fe / Math.SQRT1_2, "F<sub>m</sub> balanserer komponenten F<sub>e</sub> cos 45°, så F<sub>m</sub> er mindre enn F<sub>e</sub>."]] },
      { nr: "b3", sp: "Bestem absoluttverdien til <i>B</i>.", symbol: "B", svar: Fm / (e * v), enhet: "T", sif: 2, poeng: 2, kap: KAP.mag,
        losning: ["Farten står vinkelrett på B, så F<sub>m</sub> = evB.", "B = F<sub>m</sub>/(ev) = 2,83 · 10⁻¹⁵ N / (1,602 · 10⁻¹⁹ C · 1,30 · 10⁷ m/s) = 1,4 · 10⁻³ T."],
        feil: [[Fe / (e * v), "Du har brukt hele den elektriske kraften. Den magnetiske kraften er F<sub>e</sub> cos 45°."]] },
    ],
  }) });

  // Oppgave 7: kloss trekkes med en skrå kraft
  const fig7 = svg(260, 120, linje(10, 108, 250, 108, 'stroke-width="2"') + `<rect x="70" y="58" width="80" height="50" fill="currentColor" fill-opacity=".3"/>` + pil(150, 58, 220, 18, 1.6) + txt(226, 12, "F", "start", it) + stiplet(150, 58, 190, 58) + `<path d="M174 58 A 24 24 0 0 0 171 46" stroke-width="1"/>` + txt(180, 50, "α", "start", it),
    "En kloss på et vannrett underlag trekkes av en kraft F som peker på skrå oppover mot høyre, med vinkelen alfa over horisontalen.");
  const g = 9.81, m = 0.4, mu = 0.25, F = 1.2;
  const a7 = (F * Math.cos(Math.PI / 6) - mu * (m * g - F * 0.5)) / m;
  const euler = (medN) => { let vv = 0, t = 0; const dt = 1e-4; while (t < 3 - 1e-12) { const f = 1.2 - 0.2 * vv; vv += ((f * 0.866 - mu * (m * g - (medN ? f * 0.5 : 0))) / m) * dt; t += dt; } return vv; };
  udir("v2026", 7, { del: 2, kap: [KAP.to], typer: ["regning", "programmering"], temaer: ["krefter-2d", "variabel-kraft"] }, { tittel: "Kloss på horisontalt underlag", lag: () => ({
    tekst: "En kloss med masse <i>m</i> = 400 g trekkes bortover et horisontalt underlag av en kraft <i>F</i> = 1,2 N. Kraften <i>F</i> danner en vinkel α = 30° med horisontalen som vist i figuren. Friksjonstallet mellom klossen og underlaget <i>µ</i> = 0,25.<br>Se bort fra luftmotstand, og anta at hele undersiden av klossen er i kontakt med underlaget, i hele oppgaven.", figur: fig7,
    deler: [
      { nr: "a", sp: "Bestem akselerasjonen til klossen.", symbol: "a", svar: a7, enhet: "m/s²", sif: 2, poeng: 2, kap: KAP.to,
        losning: ["Loddrett er det likevekt. Den loddrette komponenten av F løfter, så N + F sin α = mg.", "N = mg − F sin α = 3,924 N − 0,60 N = 3,324 N, og friksjonen R = µN = 0,25 · 3,324 N = 0,831 N.", "Newtons 2. lov bortover: a = (F cos α − R)/m = (1,039 N − 0,831 N) / 0,400 kg = 0,52 m/s²."],
        feil: [[(F * Math.cos(Math.PI / 6) - mu * m * g) / m, "Den loddrette komponenten av F løfter klossen, så normalkraften er N = mg − F sin α, ikke mg."], [F * Math.cos(Math.PI / 6) / m, "Husk friksjonen."]] },
      { nr: "b", ingress: "Det viser seg at størrelsen på kraften <i>F</i> ikke er konstant, men gitt ved<br><i>F</i> = 1,2 − 0,20<i>v</i>,<br>der <i>v</i> er farten i m/s, og <i>F</i> er gitt i newton. Startfarten er null.",
        sp: "Bruk programmering til å bestemme farten til klossen når <i>t</i> = 3,0 s. I programmet kan du bruke at cos 30° = 0,866 og sin 30° = 0,50.", symbol: "v", svar: euler(true), enhet: "m/s", sif: 2, poeng: 2, kap: KAP.to,
        losning: ["Akselerasjonen avhenger av farten, så vi regner ut F, N, R og a på nytt i hvert tidssteg (Eulers metode):", kode(["m = 0.400", "mu = 0.25", "g = 9.81", "cos30 = 0.866", "sin30 = 0.50", "v = 0", "t = 0", "dt = 0.0001", "while t < 3.0:", "    F = 1.2 - 0.20*v", "    N = m*g - F*sin30", "    R = mu*N", "    a = (F*cos30 - R)/m", "    v = v + a*dt", "    t = t + dt", "print(v)"]), "Programmet gir v ≈ 0,81 m/s.", "Kontroll: grensefarten der a = 0 er omtrent 1,05 m/s, og ved 3,0 s har klossen ennå ikke nådd den."],
        feil: [[euler(false), "Normalkraften er N = mg − F sin α, og den endrer seg når F endrer seg."], [a7 * 3, "Det gjelder bare med konstant kraft. Her minker F når farten øker, så du må regne trinnvis."]] },
    ],
  }) });
})();
