// Eksamen i Fysikk 2 (REA3039) våren 2023, fra Utdanningsdirektoratet. Se js/oppgaver/eksamen-udir.js.
// Settet har ikke poeng. Poengfordelingen her er fysikklab.no sin.
// Oppgave 1, a–j
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, fm, br, rot, kode, linje, svg, txt, pil, kule, stiplet } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  // b) Kloss trukket av en skrå kraft
  const figB = svg(200, 80, linje(10, 70, 190, 70, 'stroke-width="4" stroke-opacity=".5"') + `<rect x="30" y="30" width="56" height="38" fill="currentColor" fill-opacity=".12"/>` + txt(58, 50, "m", "middle", it) + pil(86, 49, 150, 12, 1.6) + txt(148, 6, "F", "end", it) + stiplet(86, 49, 150, 49) + `<path d="M116 49 A 30 30 0 0 0 112 34" stroke-width="1"/>` + txt(122, 40, "α", "start", it),
    "En kloss med masse m på et vannrett underlag trekkes av kraften F, som danner vinkelen alfa med horisontalen.");
  // c) Lodd i tre snorer, 30° og 60°
  const figC = (() => {
    const K = [150, 90], A = [K[0] - 80 / Math.tan(Math.PI / 6), 10], B = [K[0] + 80 / Math.tan(Math.PI / 3), 10];
    return svg(240, 160, linje(5, 10, 235, 10, 'stroke-width="4"') + linje(A[0], A[1], K[0], K[1], 'stroke-width="1.4"') + linje(B[0], B[1], K[0], K[1], 'stroke-width="1.4"') + linje(K[0], K[1], K[0], 125, 'stroke-width="1.4"') + `<rect x="${K[0] - 20}" y="125" width="40" height="28" fill="currentColor" fill-opacity=".3"/>` + txt(K[0], 139, "m", "middle", it) +
      `<path d="M${A[0] + 26} 10 A 26 26 0 0 1 ${A[0] + 26 * Math.cos(Math.PI / 6)} ${10 + 26 * Math.sin(Math.PI / 6)}" stroke-width="1"/>` + txt(A[0] + 32, 20, "30°", "start", 'font-size="11"') + `<path d="M${B[0] - 22} 10 A 22 22 0 0 0 ${B[0] - 22 * Math.cos(Math.PI / 3)} ${10 + 22 * Math.sin(Math.PI / 3)}" stroke-width="1"/>` + txt(B[0] - 26, 22, "60°", "end", 'font-size="11"') +
      txt((A[0] + K[0]) / 2 - 6, 62, sub("S", "1"), "end", it) + txt((B[0] + K[0]) / 2 + 8, 56, sub("S", "2"), "start", it) + txt(K[0] + 8, 108, sub("S", "3"), "start", it),
      "Et lodd med masse m henger i snor 3 fra et knutepunkt. Fra knutepunktet går snor 1 opp til taket til venstre med vinkelen 30 grader med taket, og snor 2 opp til taket til høyre med vinkelen 60 grader med taket.");
  })();
  // d og e) Pendel og kraftalternativer
  const pendel = (v, navn) => { const L = 80, x = 70 + L * Math.sin(v), y = 8 + L * Math.cos(v); return svg(150, 100, linje(70, 8, x, y, 'stroke-width="1"') + `<path d="M${70 + L * Math.sin(-0.85)} ${8 + L * Math.cos(-0.85)} A ${L} ${L} 0 0 0 ${70 + L * Math.sin(0.85)} ${8 + L * Math.cos(0.85)}" stroke-width="1" stroke-dasharray="3 3"/>` + kule(x, y, 5), navn); };
  const kraftAlt = (S, G, ekstra, navn) => { const x = 40, y = 70, [sx, sy] = S; let t = pil(x, y, x, y + G, 1.6) + pil(x, y, x + sx, y - sy, 1.6) + kule(x, y, 4); if (ekstra) t += pil(x, y, x + ekstra[0], y - ekstra[1], 1.6); return svg(80, 140, t, navn); };
  const dAlt = [
    kraftAlt([0, 60], 45, null, "Alternativ A: en kraft opp som er tydelig lengre enn tyngden ned."),
    kraftAlt([0, 45], 45, null, "Alternativ B: en kraft opp og tyngden ned, like lange."),
    kraftAlt([0, 30], 45, null, "Alternativ C: en kraft opp som er kortere enn tyngden ned."),
    kraftAlt([0, 45], 45, [30, 0], "Alternativ D: en kraft opp og tyngden ned, like lange, og i tillegg en kraft vannrett mot høyre."),
  ];
  const eAlt = [
    kraftAlt([34, 60], 45, null, "Alternativ A: tyngden ned og en kraft skrått opp mot høyre langs snora, som er lengre enn tyngden."),
    kraftAlt([17, 30], 45, null, "Alternativ B: tyngden ned og en kraft skrått opp mot høyre langs snora, som er kortere enn tyngden."),
    kraftAlt([7, 12], 45, null, "Alternativ C: tyngden ned og en kort kraft skrått opp mot høyre langs snora."),
    kraftAlt([17, 30], 45, [20, -14], "Alternativ D: tyngden ned, en kraft skrått opp mot høyre langs snora og en kraft skrått ned mot høyre."),
  ];
  // f) Kloss på skråplan med akser
  const figF = svg(250, 140, linje(10, 130, 240, 130, 'stroke-width="3" stroke-opacity=".5"') + linje(40, 40, 200, 130, 'stroke-width="2"') + `<rect x="44" y="30" width="12" height="10" fill="currentColor" fill-opacity=".6" transform="rotate(29.4 50 40)"/>` +
    pil(66, 38, 205, 116, 1) + pil(205, 116, 66, 38, 1) + txt(150, 70, "s", "start", it) + `<g transform="translate(70 8)">` + pil(30, 30, 48, 40, 1.2) + txt(53, 42, "x", "start", it) + pil(30, 30, 40, 12, 1.2) + txt(43, 12, "y", "start", it) + "</g>" + `<path d="M176 130 A 24 24 0 0 1 179 118" stroke-width="1"/>` + txt(168, 122, "u", "end", it),
    "Et skråplan med helningsvinkelen u. Klossen starter øverst. Strekningen s langs planet er markert, og x-aksen peker nedover langs planet.");
  // h) Lekebil på et bord
  const figH = svg(240, 155, `<rect x="10" y="20" width="120" height="8" fill="currentColor" fill-opacity=".45" stroke="none"/><rect x="124" y="20" width="6" height="100" fill="currentColor" fill-opacity=".45" stroke="none"/>` + linje(10, 120, 230, 120, 'stroke-width="3"') + `<rect x="112" y="12" width="14" height="8" rx="3" fill="currentColor"/>` + pil(112, 4, 132, 4, 1) + txt(140, 6, "v", "start", it) +
    pil(180, 134, 132, 134, 1) + pil(180, 134, 228, 134, 1) + txt(180, 151, "1,0 m", "middle", sm),
    "En lekebil med farten v ruller mot kanten av et bord. Første gang treffer den gulvet 1,0 m fra bordkanten målt vannrett.");
  // i) To stjerner i felles sirkelbane
  const figI = svg(140, 130, `<circle cx="70" cy="65" r="52" stroke-width="1.2" stroke-dasharray="6 5"/>` + `<circle cx="${70 - 52 * Math.cos(0.9)}" cy="${65 - 52 * Math.sin(0.9)}" r="11" fill="currentColor" fill-opacity=".25"/>` + txt(70 - 52 * Math.cos(0.9), 66 - 52 * Math.sin(0.9), "m", "middle", it) + `<circle cx="${70 + 52 * Math.cos(0.9)}" cy="${65 + 52 * Math.sin(0.9)}" r="11" fill="currentColor" fill-opacity=".25"/>` + txt(70 + 52 * Math.cos(0.9), 66 + 52 * Math.sin(0.9), "m", "middle", it),
    "To like stjerner med masse m på hver sin side av en felles sirkelbane, rett overfor hverandre.");
  const P = [];
  P.push({ sp: `Ei kule sendes med horisontal fart <i>v</i> utfor kanten av et bord. Kula treffer gulvet i en horisontal avstand <i>x</i> fra bordet. Høyden <i>y</i> av bordet er gitt ved formelen ${fm(`<i>y</i> = ${br("<i>gx</i>²", "2<i>v</i>²")}`)}.<br>Relativ usikkerhet for avstanden <i>x</i> er 1 %. Relativ usikkerhet for farten <i>v</i> er 2 %.<br>Hva er relativ usikkerhet for høyden <i>y</i> av bordet?`,
    valg: ["3 %", "5 %", "6 %", "9 %"], riktig: 2, kap: KAP.to,
    forklaring: "Både x og v står i andre potens: Δy/y = 2 · Δx/x + 2 · Δv/v = 2 · 1 % + 2 · 2 % = 6 %." });
  P.push({ figur: figB, sp: "En kloss blir trukket med konstant fart av en kraft <i>F</i>. Friksjonstallet for friksjonen mellom klossen og underlaget er µ.<br>Hva er det riktige uttrykket for størrelsen av friksjonskraften?",
    valg: ["µ<i>mg</i>", "µ<i>F</i> cos α", "µ<i>F</i> sin α", "µ(<i>mg</i> − <i>F</i> sin α)"], riktig: 3, kap: KAP.to,
    forklaring: "Loddrett er kraftsummen null: N + F sin α = mg, så N = mg − F sin α. Friksjonen er R = µN = µ(mg − F sin α)." });
  P.push({ figur: figC, sp: "Et lodd med masse <i>m</i> henger i ro. Se figur. Snor 1 og 2 danner vinkler på henholdsvis 30° og 60° med horisontalplanet. Snor 3 er festet i knutepunktet mellom snor 1 og snor 2. Vi har snorkreftene <i>S</i><sub>1</sub>, <i>S</i><sub>2</sub> og <i>S</i><sub>3</sub> på henholdsvis snor 1, 2 og 3.<br>Hva er riktig om snorkreftene?",
    valg: ["<i>S</i><sub>1</sub> = <i>S</i><sub>2</sub> = <i>S</i><sub>3</sub>", "<i>S</i><sub>1</sub> = <i>S</i><sub>2</sub> &lt; <i>S</i><sub>3</sub>", "<i>S</i><sub>2</sub> &lt; <i>S</i><sub>1</sub>", "<i>S</i><sub>1</sub> &lt; <i>S</i><sub>2</sub>"], riktig: 3, kap: KAP.to,
    forklaring: "Vannrett i knutepunktet: S₁ cos 30° = S₂ cos 60°, så S₂ = √3 · S₁. Altså er S₁ < S₂." });
  P.push({ figur: pendel(0, "Ei pendelkule i det nederste punktet av bevegelsen."), sp: "Ei pendelkule svinger fram og tilbake. Vi ser på kula når den passerer det nederste punktet i pendelbevegelsen.<br>Hvilken figur viser best kreftene som virker på kula?",
    valg: dAlt, riktig: 0, kap: KAP.sirkel,
    forklaring: "Bare tyngden og snorkraften virker. I det nederste punktet har kula fart og sentripetalakselerasjon opp mot opphengingspunktet, så S − G = mv²/L > 0. Snorkraften er større enn tyngden." });
  P.push({ figur: pendel(-0.52, "Ei pendelkule et stykke til venstre for det nederste punktet, med snora skrått opp mot høyre. Ytterstillingene er lenger ute."), sp: "Ei pendelkule svinger fram og tilbake. Vi ser på kula når den passerer punktet vist i figuren.<br>Hvilken figur viser best kreftene som virker på kula?",
    valg: eAlt, riktig: 0, kap: KAP.sirkel,
    forklaring: "Bare tyngden og snorkraften (langs snora) virker. Kula er ikke i ytterstillingen og har fart, så S = mg cos θ + mv²/L. I figuren er utslaget omtrent 30°, mens ytterstillingen er omtrent 48°. Energibevaring gir S = mg(3 cos θ − 2 cos θ₀) ≈ 1,3mg, altså større enn tyngden (A)." });
  P.push({ figur: figF, ingress: kode(["k = 0.70", "m = 2.0", "g = 9.81", "v = 0", "s = 0", "sinu = 0.5", "dt = 0.00001", "", "while s < 0.5:", "    a =", "    v = v + a*dt", "    s = s + v*dt", "", "print(v)"]),
    sp: "En kloss glir nedover et skråplan. Vi kan se bort fra friksjonen mellom klossen og underlaget, men vi kan ikke se bort fra luftmotstanden. Luftmotstanden er proporsjonal med farten.<br>Programmet finner farten klossen har i bunnen av skråplanet.<br>Hva er riktig kode for linje 10?",
    valg: ["<code>a = g*sinu - k*v/m</code>", "<code>a = g*sinu + k*v/m</code>", "<code>a = - g*sinu - k*v/m</code>", "<code>a = - g*sinu + k*v/m</code>"], riktig: 0, kap: KAP.to,
    forklaring: "Positiv retning er nedover planet (s øker). Tyngdekomponenten mg sin u virker nedover, og luftmotstanden kv virker oppover: ma = mg sin u − kv." });
  P.push({ sp: "Et prosjektil blir skutt ut fra bakkenivå med en fart <i>v</i> og en vinkel θ i forhold til horisontalplanet. Se bort fra luftmotstand.<br>Hva er den største høyden prosjektilet får?",
    valg: [br("<i>v</i>² sin θ", "2<i>g</i>"), br("<i>v</i>² cos² θ", "2<i>g</i>"), br("<i>v</i>² sin² θ", "2<i>g</i>"), br("<i>v</i>² sin² θ", "<i>g</i>")], riktig: 2, kap: KAP.to,
    forklaring: "Loddrett startfart er v sin θ, og i toppunktet er den loddrette farten null: 0 = (v sin θ)² − 2gh, så h = v² sin² θ/(2g)." });
  P.push({ figur: figH, sp: "En lekebil med fart <i>v</i> triller først utfor enden av et bord og treffer gulvet 1,0 m fra bordet målt horisontalt. Lekebilen triller på nytt utfor enden av bordet, denne gangen med mindre fart. Se bort fra luftmotstand.<br>Hva er riktig?",
    valg: ["Lekebilen bruker lengre tid fra bordkanten til gulvet den andre gangen.", "Lekebilen treffer begge gangene gulvet 1,0 m fra bordet målt horisontalt.", "Lekebilen treffer gulvet med mindre fart den andre gangen.", "Lekebilen treffer gulvet med større fart den andre gangen."], riktig: 2, kap: KAP.to,
    forklaring: "Falltida avhenger bare av høyden, så den er den samme. Den vannrette farten er mindre, så bilen lander nærmere bordet. Den loddrette farten ved gulvet er den samme, men den vannrette er mindre, så farten blir mindre." });
  P.push({ figur: figI, sp: "To stjerner går i sirkelbane rundt et felles sentrum. Stjernene har lik masse <i>m</i> og baneradius <i>r</i>.<br>Hvor stor er banefarten til stjernene?",
    valg: [`<i>v</i> = ${rot(br("2γ<i>m</i>", "<i>r</i>"))}`, `<i>v</i> = ${rot(br("γ<i>m</i>", "<i>r</i>"))}`, `<i>v</i> = ${rot(br("γ<i>m</i>", "2<i>r</i>"))}`, `<i>v</i> = ${rot(br("γ<i>m</i>", "4<i>r</i>"))}`], riktig: 3, kap: KAP.grav,
    forklaring: "Avstanden mellom stjernene er 2r, mens baneradien er r: γm²/(2r)² = mv²/r. Det gir v² = γm/(4r)." });
  P.push({ sp: `En satellitt med fart <i>v</i> har høyden <i>h</i> over jordoverflata. Jordradien er <i>R</i>, og jordmassen er <i>M</i>. Farten <i>v</i> er parallell med jordoverflata og er gitt ved ${fm(`<i>v</i> = ${rot(br("3γ<i>M</i>", "<i>R</i> + <i>h</i>"))}`)}.<br>Hva er riktig?`,
    valg: ["Satellitten unnslipper jordas gravitasjonsfelt.", "Satellitten går i sirkelbane rundt jorda.", "Satellitten går i ellipsebane rundt jorda.", "Satellitten kolliderer med jorda."], riktig: 0, kap: KAP.grav,
    forklaring: "Unnslippingsfarten i avstanden r = R + h er √(2γM/r). Satellitten har v² = 3γM/r > 2γM/r, så den mekaniske energien er positiv, og den unnslipper." });
  U.v2023_1 = P;
})();

// Oppgave 1, k–t, og registrering av oppgave 1
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, kode, linje, kryss, ladning, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const P = U.v2023_1;
  // k) 50 parallelle ledere koblet sammen i et sikksakkmønster
  const figK = (() => {
    const xs = [60, 82, 104, 126, 148, 170];
    let d = `M${xs[0]} 140 L ${xs[0]} 10`;
    xs.slice(1).forEach((x, i) => { const y = i % 2 ? 140 : 10; d += ` L ${x} ${y} L ${x} ${i % 2 ? 10 : 140}`; });
    let t = `<path d="${d}" stroke-width="1.4"/>` + `<line x1="176" y1="75" x2="206" y2="75" stroke-width="1" stroke-dasharray="3 3"/>` + linje(212, 10, 212, 140, 'stroke-width="1.4"') + txt(212, 152, "n = 50", "middle", sm) +
      pil(52, 70, 52, 40, 1.2) + txt(46, 48, "I", "end", it) + `<circle cx="38" cy="90" r="2.5" fill="currentColor"/>` + txt(32, 86, "P", "end") + pil(48, 98, 40, 98, 0.8) + pil(50, 98, 58, 98, 0.8) + txt(49, 110, "d", "middle", it) + pil(71, 150, 62, 150, 0.8) + pil(71, 150, 80, 150, 0.8) + txt(71, 162, "d", "middle", it);
    return svg(240, 168, t, "En lang leder er bøyd i et sikksakkmønster slik at den danner 50 parallelle, loddrette ledere med avstanden d mellom nabolederne. Strømmen går opp i den første lederen, ned i den neste, opp i den tredje og så videre. Punktet P ligger avstanden d til venstre for den første lederen.");
  })();
  // l) Proton i magnetfelt og i elektrisk felt, og alternativer
  const figL = (() => {
    let t = "";
    for (const x of [20, 50, 80, 110]) for (const y of [15, 50, 85]) t += kryss(x, y, 4);
    t += ladning(65, 50, "+") + pil(60, 45, 44, 29, 1.4) + txt(40, 22, "v", "end", it) + txt(120, 50, "B", "start", it) + txt(65, 108, "Figur 1", "middle", sm);
    t += linje(160, 10, 290, 10, 'stroke-width="1.4"') + linje(160, 92, 290, 92, 'stroke-width="1.4"');
    for (const x of [170, 195, 220, 245, 270]) t += pil(x, 10, x, 92, 1);
    t += ladning(232, 50, "+") + pil(227, 45, 211, 29, 1.4) + txt(207, 22, "v", "end", it) + txt(296, 50, "E", "start", it) + txt(225, 108, "Figur 2", "middle", sm);
    return svg(310, 115, t, "Figur 1: et proton i et magnetfelt inn i papiret har farten v skrått opp mot venstre. Figur 2: et proton mellom to plater der det elektriske feltet E peker nedover, har farten v skrått opp mot venstre.");
  })();
  const retn = { nv: [-1, 1], oh: [1, -1], ned: [0, 1], opp: [0, -1] };
  const lFig = (a, b, navn) => { const p = (x, y, [dx, dy]) => pil(x - dx * 14, y - dy * 14, x + dx * 14, y + dy * 14, 1.6); return svg(150, 60, txt(36, 10, "Figur 1", "middle", 'font-size="11"') + txt(112, 10, "Figur 2", "middle", 'font-size="11"') + p(36, 36, retn[a]) + p(112, 36, retn[b]), navn); };
  const lAlt = [
    lFig("nv", "nv", "Alternativ A: figur 1 skrått ned mot venstre, figur 2 skrått ned mot venstre."),
    lFig("oh", "oh", "Alternativ B: figur 1 skrått opp mot høyre, figur 2 skrått opp mot høyre."),
    lFig("nv", "ned", "Alternativ C: figur 1 skrått ned mot venstre, figur 2 rett ned."),
    lFig("oh", "opp", "Alternativ D: figur 1 skrått opp mot høyre, figur 2 rett opp."),
  ];
  // m) Vogn med ledersløyfe på vei inn i et magnetfelt på et skråplan
  const figM = svg(240, 140, `<g transform="translate(0 12)"><path d="M20 10 L 20 120 L 230 120 Z" fill="currentColor" fill-opacity=".1" stroke-width="1.2"/>` + `<g transform="rotate(27.6 20 10) translate(0 10)"><rect x="82" y="-48" width="93" height="48" fill="currentColor" fill-opacity=".14" stroke="none"/><rect x="62" y="-40" width="36" height="34" stroke-width="2"/><circle cx="68" cy="-4" r="3"/><circle cx="92" cy="-4" r="3"/>` + txt(150, -14, "B", "middle", it) + "</g></g>",
    "Et skråplan som heller ned mot høyre. Ei vogn med ei loddrett, kvadratisk ledersløyfe triller nedover og er på vei inn i et avgrenset område med magnetfelt lenger ned på planet.");
  // n) Flukstetthet som funksjon av tid
  const figN = (() => {
    const X = (t) => 30 + t * 40, Y = (b) => 110 - b * 160, B = (t) => (t <= 1 ? 0.25 + 0.15 * Math.sin((Math.PI * t) / 2) : 0.25 + 0.15 * Math.cos((Math.PI * (t - 1)) / 4));
    let s = "";
    for (let t = 1; t <= 4; t++) s += linje(X(t), Y(0), X(t), Y(0.62), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(t), Y(0) + 12, t, "middle", 'font-size="11"');
    for (const b of [0.2, 0.4, 0.6]) s += linje(X(0), Y(b), X(4.2), Y(b), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(0) - 4, Y(b), b.toFixed(1).replace(".", ","), "end", 'font-size="11"');
    s += pil(X(0), Y(0), X(4.4), Y(0), 1.2) + pil(X(0), Y(0), X(0), Y(0.66), 1.2) + txt(X(0) + 6, Y(0.65), "B/T", "start", 'font-size="11" font-style="italic"') + txt(X(4.4), Y(0) - 10, "t/s", "end", 'font-size="11" font-style="italic"') + txt(X(0) - 4, Y(0) + 10, "0", "end", 'font-size="11"');
    let d = ""; for (let i = 0; i <= 60; i++) { const t = (i / 60) * 3; d += `${i ? "L" : "M"}${X(t).toFixed(1)} ${Y(B(t)).toFixed(1)} `; }
    return svg(220, 128, s + `<path d="${d}" stroke-width="1.8"/>`, "Flukstettheten B som funksjon av tida. B starter på 0,25 T, øker til en topp på 0,40 T ved t = 1 s og avtar så til 0,25 T ved t = 3 s.");
  })();
  // o) Magnetpendel over en spole og fire spenningsgrafer
  const figO = (() => {
    let t = `<circle cx="120" cy="10" r="4" fill="currentColor"/>`;
    for (const v of [-0.9, -0.6, -0.3, 0, 0.3, 0.6]) { const x = 120 + 80 * Math.sin(v), y = 10 + 80 * Math.cos(v); t += linje(120, 10, x, y, 'stroke-width=".8" stroke-opacity=".35"') + `<rect x="${x - 5}" y="${y - 14}" width="10" height="28" fill="currentColor" fill-opacity=".12" stroke-opacity=".35" transform="rotate(${(-v * 180) / Math.PI} ${x} ${y})"/>`; }
    const v = 0.9, x = 120 + 80 * Math.sin(v), y = 10 + 80 * Math.cos(v);
    t += linje(120, 10, x, y, 'stroke-width="1.2"') + `<g transform="rotate(${(-v * 180) / Math.PI} ${x} ${y})"><rect x="${x - 5}" y="${y - 14}" width="10" height="14" fill="currentColor" fill-opacity=".12"/><rect x="${x - 5}" y="${y}" width="10" height="14" fill="currentColor" fill-opacity=".6"/></g>`;
    for (let k = 0; k < 6; k++) t += `<ellipse cx="120" cy="${118 + k * 5}" rx="24" ry="4" stroke-width="1.2"/>`;
    t += linje(144, 128, 176, 128, 'stroke-width="1"') + `<rect x="176" y="120" width="56" height="16" rx="4" fill="currentColor" fill-opacity=".1" stroke-width="1"/>` + txt(204, 128, "Logger", "middle", 'font-size="10"');
    return svg(240, 150, t, "En stavmagnet henger i en pendel og svinger fra den ene ytterstillingen til den andre over en spole som ligger under det laveste punktet. Spolen er koblet til en datalogger.");
  })();
  const spGraf = (d, navn) => svg(130, 80, pil(15, 40, 125, 40, 1) + pil(25, 75, 25, 5, 1) + `<path d="${d}" stroke-width="1.6"/>`, navn);
  const oAlt = [
    spGraf("M25 40 Q 45 40 55 52 Q 70 72 85 52 Q 95 40 120 40", "Alternativ A: én bred negativ puls."),
    spGraf("M25 40 L 60 40 Q 64 40 66 62 Q 68 70 70 40 Q 72 14 74 22 Q 76 40 90 40 L 120 40", "Alternativ B: en smal negativ puls og så en smal positiv puls som er litt mindre."),
    spGraf("M25 40 L 60 40 Q 64 40 66 52 Q 68 58 70 40 Q 72 6 74 14 Q 76 40 90 40 L 120 40", "Alternativ C: en smal negativ puls og så en smal positiv puls som er større."),
    spGraf("M25 40 L 55 40 Q 58 40 60 60 Q 62 66 64 40 Q 66 10 68 10 Q 70 40 72 60 Q 74 66 76 40 L 120 40", "Alternativ D: en negativ puls, en stor positiv puls og en ny negativ puls."),
  ];
  // p) Metallstav på en U-formet leder i et magnetfelt inn i papiret
  const figP = (() => {
    let t = "";
    for (let x = 18; x < 240; x += 18) for (let y = 14; y < 80; y += 16) t += kryss(x, y, 2.5);
    t += linje(10, 20, 240, 20, 'stroke-width="2"') + linje(10, 74, 240, 74, 'stroke-width="2"') + linje(10, 20, 10, 74, 'stroke-width="2"') + `<rect x="120" y="12" width="6" height="70" fill="currentColor" fill-opacity=".7" stroke="none"/>` + pil(110, 4, 145, 4, 1.4) + txt(150, 6, "v", "start", it) + txt(236, 8, "B", "end", it);
    return svg(250, 88, t, "En U-formet leder ligger vannrett, med den lukkede enden til venstre. En metallstav ligger på tvers av lederen og beveger seg mot høyre. Magnetfeltet peker inn i papiret.");
  })();
  // r) Sirkel og ellipse og fire alternativer
  const figR = svg(170, 70, `<circle cx="40" cy="35" r="26" fill="currentColor" fill-opacity=".6"/>` + `<ellipse cx="120" cy="35" rx="11" ry="27" stroke-width="2"/>`, "I ro: en fylt sirkel til venstre og en åpen ellipse som er høy og smal til høyre.");
  const rFig = (a, b, navn) => svg(170, 90, a + b, navn);
  const rAlt = [
    rFig(`<ellipse cx="40" cy="50" rx="11" ry="27" fill="currentColor" fill-opacity=".6"/>` + pil(40, 18, 40, 4, 1.2), `<circle cx="115" cy="50" r="27" stroke-width="2"/>` + pil(143, 50, 165, 50, 1.2), "Alternativ A: sirkelen beveger seg opp og er blitt høy og smal. Ellipsen beveger seg mot høyre og er blitt en sirkel."),
    rFig(`<circle cx="40" cy="55" r="16" fill="currentColor" fill-opacity=".6"/>` + pil(40, 38, 40, 18, 1.2), `<circle cx="115" cy="55" r="16" stroke-width="2"/>` + pil(115, 38, 115, 18, 1.2), "Alternativ B: begge beveger seg opp og er blitt like store sirkler."),
    rFig(`<ellipse cx="40" cy="50" rx="27" ry="13" fill="currentColor" fill-opacity=".6"/>` + pil(68, 50, 92, 50, 1.2), `<ellipse cx="120" cy="50" rx="5" ry="27" stroke-width="2"/>` + pil(126, 50, 150, 50, 1.2), "Alternativ C: sirkelen beveger seg mot høyre og er blitt bred og lav. Ellipsen beveger seg mot høyre og er blitt enda smalere."),
    rFig(`<ellipse cx="40" cy="50" rx="27" ry="13" fill="currentColor" fill-opacity=".6" transform="rotate(45 40 50)"/>` + pil(50, 40, 66, 24, 1.2), `<circle cx="120" cy="44" r="12" stroke-width="2"/>` + pil(120, 57, 120, 80, 1.2), "Alternativ D: sirkelen beveger seg skrått opp mot høyre og er blitt en ellipse som er klemt sammen i fartsretningen. Ellipsen beveger seg ned og er blitt en liten sirkel."),
  ];
  // s) Foton som spres på et elektron
  const figS = (() => {
    let d = "M10 70"; for (let x = 10; x <= 80; x += 1) d += ` L ${x} ${(70 - 7 * Math.sin((x - 10) / 2.2)).toFixed(1)}`;
    let d2 = ""; for (let s = 0; s <= 70; s += 1) { const x = 100 + s * Math.cos(-0.9) + 6 * Math.sin(s / 3.2) * Math.sin(0.9), y = 70 + s * Math.sin(-0.9) + 6 * Math.sin(s / 3.2) * Math.cos(0.9); d2 += `${s ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `; }
    return svg(220, 90, `<path d="${d}" stroke-width="1.2"/>` + pil(80, 70, 94, 70, 1) + txt(45, 54, "λ<tspan baseline-shift=\"sub\" font-size=\"9\">0</tspan>", "middle", it) + ladning(100, 70, "−") + `<path d="${d2}" stroke-width="1.2"/>` + txt(160, 30, "λ", "start", it) + stiplet(110, 70, 170, 70) + `<path d="M126 70 A 26 26 0 0 0 116 50" stroke-width="1"/>` + txt(132, 60, "θ", "start", it),
      "Et foton med bølgelengden lambda null kommer inn fra venstre og treffer et elektron. Et foton med bølgelengden lambda går ut skrått opp mot høyre med vinkelen theta til den opprinnelige retningen. Det utgående fotonet er tegnet med lengre bølgelengde.");
  })();
  // t) Bølgefunksjon og fire sannsynlighetsgrafer
  const tGraf = (f, x1, navn, psi) => { let d = ""; for (let i = 0; i <= 100; i++) { const x = (i / 100) * x1; d += `${i ? "L" : "M"}${(20 + x * 90).toFixed(1)} ${(60 - 30 * f(x)).toFixed(1)} `; } return svg(130, 95, pil(20, 60, 125, 60, 1) + pil(20, 92, 20, 6, 1) + txt(124, 72, "x", "end", it) + (psi ? txt(26, 8, "Ψ", "start", it) : "") + `<path d="${d}" stroke-width="1.6"/>`, navn); };
  const k = 3 * Math.PI;
  const figT = tGraf((x) => Math.sin(k * x), 1, "Bølgefunksjonen Psi er en sinuskurve som starter i null og har tre halve bølger: opp, ned og opp igjen.", true);
  const tAlt = [
    tGraf((x) => 0.5 + 0.5 * Math.sin(k * x), 1, "Alternativ A: en sinuskurve forskjøvet opp, som starter midt mellom null og toppen."),
    tGraf((x) => Math.sin(k * x) ** 2, 1, "Alternativ B: tre like topper som starter og slutter i null."),
    tGraf((x) => Math.sin((2 * Math.PI) * x) ** 2, 1, "Alternativ C: to brede topper som starter og slutter i null."),
    tGraf((x) => Math.cos(k * x) ** 2, 1, "Alternativ D: fire topper der grafen starter i en topp."),
  ];
  P.push({ figur: figK, ingress: kode(["k = 2e-7", "d = 0.01", "I = 2", "B = 0", "for n in range(1, 51, 1):", "    B =", "print(abs(B))"]),
    sp: "Figuren viser et mønster av <i>n</i> = 50 lange, rette og parallelle strømledere som er koblet sammen. Avstanden mellom lederne <i>d</i> = 0,010 m. Strømmen <i>I</i> = 2,0 A gjennom alle lederne. Et punkt P har avstanden <i>d</i> fra den første lederen.<br>Programmet beregner den totale magnetiske flukstettheten (feltstyrken) <i>B</i> fra alle lederne i punktet P.<br>Hva er riktig kode for linje 6?",
    valg: ["<code>B = k*I/(d*n)</code>", "<code>B = B + k*I/(d*n)</code>", "<code>B = B + (-1)**n*k*I/(d*n)</code>", "<code>B = B + k*I**2/(d*n)</code>"], riktig: 2, kap: KAP.mag,
    forklaring: "Leder nummer n er avstanden n · d fra P og gir B = kI/(nd). Strømmen går motsatt vei i nabolederne, så bidragene skifter fortegn. (−1)**n gir annenhvert fortegn, og B = B + … summerer bidragene." });
  P.push({ ingress: figL, sp: "Et proton beveger seg i et homogent magnetfelt med flukstetthet <i>B</i> og har på et bestemt tidspunkt en fartsretning som vist i figur 1. Et annet proton beveger seg i et homogent elektrisk felt med feltstyrke <i>E</i> og har på det samme tidspunktet en fartsretning som vist i figur 2.<br>Hva er riktig retning på kraften som virker på protonene på det gitte tidspunktet?",
    valg: lAlt, riktig: 2, kap: KAP.mag,
    forklaring: "Figur 1: F = ev × B. Med v skrått opp mot venstre og B inn i papiret peker kraften skrått ned mot venstre (vinkelrett på farten). Figur 2: kraften på et proton peker i feltretningen, rett ned, uansett fartsretning. Det er C." });
  P.push({ figur: figM, sp: "Ei vogn triller nedover et skråplan. På vogna er det plassert ei vertikal ledersløyfe. Når vogna er på vei inn i et avgrenset homogent magnetfelt med flukstetthet <i>B</i>, er farten til vogna konstant, og den induserte strømmen gjennom ledersløyfa har retning mot klokka.<br>Hva er riktig å si om retningen på magnetfeltet med flukstetthet <i>B</i> og retningen på den magnetiske kraften som virker på ledersløyfa når den er på vei inn i feltet?",
    kolonner: ["Retningen på magnetfeltet er", "Retningen på den magnetiske kraften er"],
    valg: ["ut av papiret · nedover skråplanet", "ut av papiret · oppover skråplanet", "inn i papiret · nedover skråplanet", "inn i papiret · oppover skråplanet"], riktig: 3, kap: KAP.ind,
    forklaring: "En strøm mot klokka gir et indusert felt ut av papiret inne i sløyfa. På vei inn øker fluksen, og det induserte feltet motvirker økningen, så det ytre feltet peker inn i papiret. Etter Lenz' lov motvirker den magnetiske kraften bevegelsen, så den peker oppover skråplanet." });
  P.push({ figur: figN, sp: "Et magnetfelt står vinkelrett på en ledersløyfe. Den magnetiske flukstettheten gjennom ledersløyfa varierer slik grafen viser.<br>Det er gitt to påstander:<br>1 Absoluttverdien til fluksen er minst når <i>t</i> = 1 s.<br>2 Absoluttverdien til den elektromotoriske spenningen er null når <i>t</i> = 2 s.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "påstand 1", "påstand 2", "begge påstandene"], riktig: 0, kap: KAP.ind,
    forklaring: "Fluksen Φ = BA er størst når t = 1 s, så påstand 1 er feil. Spenningen er proporsjonal med stigningstallet dB/dt. Den er null ved t = 1 s, men ved t = 2 s avtar B, og spenningen er ikke null. Påstand 2 er feil." });
  P.push({ figur: figO, sp: "En magnet svinger i en pendelbevegelse over en spole. Vi måler spenningen over spolen når magneten svinger fra det ene ytterpunktet til det andre.<br>Hvilken av grafene viser best den induserte spenningen som funksjon av tiden?",
    valg: oAlt, riktig: 1, kap: KAP.ind,
    forklaring: "Når magneten nærmer seg spolen, øker fluksen, og når den fjerner seg, minker den. Det gir to pulser med motsatt fortegn, så A og D er feil. De induserte strømmene bremser magneten, så den har litt mindre fart på vei bort fra spolen. Fluksendringen går da langsommere, og den andre pulsen blir litt mindre (B)." });
  P.push({ figur: figP, sp: "En U-formet elektrisk leder ligger horisontalt i et homogent magnetisk felt med retning inn i papiret. Metallstaven dyttes i gang mot høyre og slippes.<br>Hvilken påstand er riktig etter at staven er sluppet?",
    valg: ["Det induseres en strøm med klokka, og farten til staven vil avta.", "Det induseres en strøm mot klokka, og farten til staven vil avta.", "Det induseres en strøm med klokka, og farten til staven vil øke.", "Det induseres en strøm mot klokka, og farten til staven vil øke."], riktig: 1, kap: KAP.ind,
    forklaring: "Arealet og fluksen inn i papiret øker. Den induserte strømmen gir et felt ut av papiret inne i sløyfa, altså strøm mot klokka (opp gjennom staven). Kraften ILB på staven peker da mot venstre, mot bevegelsen, og farten avtar." });
  P.push({ sp: "Et romskip har farten <i>v</i> = 0,60<i>c</i> i forhold til jorda. En hendelse om bord i romskipet tar 2,0 µs sett fra jorda. En fart på <i>v</i> = 0,60<i>c</i> gir en lorentzfaktor γ = 1,25.<br>Hvor lang tid tar hendelsen sett fra romskipet?",
    valg: ["0,75 µs", "1,6 µs", "2,0 µs", "2,5 µs"], riktig: 1, kap: KAP.rel,
    forklaring: "Hendelsen skjer på samme sted i romskipet, så tida der er egentida: t₀ = t/γ = 2,0 µs / 1,25 = 1,6 µs." });
  P.push({ figur: figR, sp: "To figurer, en sirkel og en ellipse, er i ro i forhold til en observatør. Deretter sendes de av sted med samme banefart i ulike retninger.<br>Hvilken form får figurene sett fra observatøren når pilene viser fartsretningene?",
    valg: rAlt, riktig: 3, kap: KAP.rel,
    forklaring: "Bare lengden langs fartsretningen blir kortere. I D er sirkelen klemt sammen langs den skrå fartsretningen, og den høye ellipsen som beveger seg ned, er blitt kortere i høyden. I A og C er figurene forkortet på tvers av fartsretningen, og i B er de forkortet i alle retninger." });
  P.push({ figur: figS, sp: "Figuren viser et kjent fenomen fra kvantefysikken.<br>Hvilket fenomen er dette, og hvilken bølgelengde er størst?",
    kolonner: ["Fenomen", "Bølgelengde"],
    valg: ["fotoelektrisk effekt · λ<sub>0</sub>", "comptoneffekt · λ<sub>0</sub>", "fotoelektrisk effekt · λ", "comptoneffekt · λ"], riktig: 3, kap: KAP.kvant,
    forklaring: "Et foton spres på et elektron og fortsetter i en ny retning. Det er comptoneffekten. Fotonet gir fra seg energi til elektronet, så det spredte fotonet har lavere energi og lengre bølgelengde: λ > λ₀." });
  P.push({ ingress: figT, sp: "Figuren viser bølgefunksjonen til en partikkel som funksjon av posisjonen.<br>Verdiene på andreaksen i grafene viser sannsynlighetstettheten til kvantepartikkelen sin posisjon.<br>Hvilken graf kan beskrive sannsynlighetsfordelingen til kvantepartikkelen sin posisjon?",
    valg: tAlt, riktig: 1, kap: KAP.kvant,
    forklaring: "Sannsynlighetstettheten er |Ψ|². Den er null der Ψ er null og har en topp for hver halve bølge i Ψ, både de positive og de negative. Ψ har tre halve bølger og starter i null, så |Ψ|² har tre topper og starter i null (B)." });
  const deler = P.map((d) => ({ ...d, fast: true, poeng: 0.5 }));
  udir("v2023", 1, { del: 1, kap: [KAP.to, KAP.sirkel, KAP.grav, KAP.mag, KAP.ind, KAP.rel, KAP.kvant], typer: ["flervalg"], temaer: [], flervalg: true },
    { tittel: "Flervalgsoppgaver", lag: () => ({ tekst: "20 flervalgsoppgaver. Det er bare ett riktig svaralternativ for hver oppgave.", deler: deler.map((d) => ({ ...d })) }) });
})();

// Oppgave 2
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, linje, kryss, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const N = 200, A = 0.005, B = 0.1, w = 2 * Math.PI * 5;
  const figB = (() => {
    let t = `<path d="M70 20 Q 58 50 70 70 Q 82 90 70 120" stroke-width="1.6"/>` + `<circle cx="70" cy="70" r="5" fill="currentColor" fill-opacity=".5"/>` + txt(62, 14, "Propell", "end", sm) + pil(14, 45, 50, 45, 2) + pil(14, 95, 50, 95, 2) + linje(70, 70, 230, 70, 'stroke-width="2"') + linje(95, 70, 95, 140, 'stroke-width="2"') + linje(215, 70, 215, 140, 'stroke-width="2"');
    for (const x of [120, 145, 170, 195]) for (const y of [36, 58, 82, 104]) t += kryss(x, y, 3);
    t += `<rect x="130" y="46" width="56" height="48" stroke-width="2.4"/>` + txt(158, 20, "N = 200", "middle", sm) + txt(222, 60, "Aksling", "start", sm) + txt(158, 120, "B", "middle", it);
    return svg(290, 145, t, "En vindmølle: propellen til venstre dreier en aksling, og akslingen dreier en rektangulær spole med 200 vindinger. Spolen står i et magnetfelt inn i papiret (kryss). I posisjonen som er vist, ligger spoleplanet i papirplanet, vinkelrett på feltet.");
  })();
  const figC = svg(130, 140, `<circle cx="50" cy="18" r="9" stroke-width="1.6"/>` + linje(50, 27, 50, 75) + linje(50, 75, 36, 128) + linje(50, 75, 62, 128) + linje(50, 40, 74, 64) + kule(82, 54, 5) + stiplet(82, 60, 82, 128) + txt(88, 96, "h", "start", it) + linje(10, 128, 125, 128, 'stroke-width="3"'),
    "En elev kaster en ball fra høyden h over et vannrett underlag.");
  udir("v2023", 2, { del: 1, kap: [KAP.kvant, KAP.ind, KAP.to], typer: ["forklaring", "regning"], temaer: ["fotoelektrisk-effekt", "induksjon", "generator-transformator", "kast"] }, { tittel: "Fotoelektrisk effekt, vindmølle og skrått kast", lag: () => ({
    tekst: "",
    deler: [
      { nr: "a", sp: "Beskriv fenomenet fotoelektrisk effekt.", forklar: true, poeng: 2, kap: KAP.kvant,
        punkter: [["Lys (fotoner) kan slå løs elektroner fra en metalloverflate", 0.5], ["Hvert foton har energien hf og gir all energien til ett elektron: hf = W + E<sub>k,maks</sub>", 0.5], ["Det må være en minste frekvens (grensefrekvens) f₀ = W/h. Under den frigjøres ingen elektroner uansett intensitet", 0.5], ["Mer intensitet gir flere elektroner, men ikke større kinetisk energi", 0.5]],
        losning: ["Når lys med høy nok frekvens treffer en metalloverflate, slås det løs elektroner. Lyset består av fotoner med energien E = hf, og hvert foton kan gi all energien sin til ett elektron.", "Einsteins likning: hf = W + E<sub>k,maks</sub>, der W er løsrivningsarbeidet og E<sub>k,maks</sub> er den største kinetiske energien elektronene kan få.", "Det finnes en grensefrekvens f₀ = W/h. Lys med lavere frekvens slår ikke løs elektroner, uansett hvor sterkt lyset er. Sterkere lys (flere fotoner) gir flere elektroner, men ikke større kinetisk energi."] },
      { nr: "b1", figur: figB, ingress: "En enkel vindmølle består av en propell, en aksling og en spole. Når propellen dreies, sørger akslingen for at spolen dreier like mye.<br>Spolen har et tverrsnittareal på 0,0050 m² og har <i>N</i> = 200 vindinger. Spolen roterer med konstant vinkelfart i et homogent magnetfelt med flukstetthet <i>B</i> = 0,10 T.",
        sp: "Hva er maksimalverdien for fluksen gjennom spolen?", symbol: "Φ<sub>maks</sub>", svar: B * A, enhet: "Wb", sif: 2, poeng: 1.5, kap: KAP.ind,
        losning: ["Fluksen er størst når spoleplanet står vinkelrett på feltet: Φ<sub>maks</sub> = BA = 0,10 T · 0,0050 m² = 5,0 · 10⁻⁴ Wb."],
        feil: [[N * B * A, "Fluksen gjennom spolen er Φ = BA. Antall vindinger kommer inn først i den induserte spenningen, ε = −NΔΦ/Δt."]] },
      { nr: "b2", sp: "Hvilken strømretning får vi i spolen når den dreies litt videre fra posisjonen vist i figuren? Er det da viktig å vite hvilken vei spolen dreies?", forklar: true, poeng: 2, kap: KAP.ind,
        punkter: [["I posisjonen i figuren er fluksen størst, så den minker når spolen dreies videre", 0.5], ["Den induserte strømmen motvirker minkingen og gir et felt inn i papiret i spolen: strøm med klokka (sett som i figuren)", 1], ["Fluksen minker uansett hvilken vei spolen dreies, så retningen er ikke viktig", 0.5]],
        losning: ["I posisjonen i figuren står spoleplanet vinkelrett på feltet, og fluksen inn i papiret er størst. Når spolen dreies litt videre, minker fluksen.", "Etter Lenz' lov går den induserte strømmen slik at den motvirker minkingen. Den gir et felt inn i papiret inne i spolen, og det betyr strøm med klokka sett som i figuren (høyrehåndsregelen).", "Fluksen minker uansett hvilken vei spolen dreies, så strømretningen blir den samme. Det er ikke viktig å vite dreieretningen."] },
      { nr: "b3", ingress: "Propellen gjør 5 omdreininger på ett sekund.", sp: "Hva er maksimalverdien for den elektromotoriske spenningen i spolen?", symbol: "ε<sub>maks</sub>", svar: N * B * A * w, enhet: "V", sif: 2, poeng: 2, kap: KAP.ind,
        losning: ["Φ = BA cos ωt gir ε = −NΦ′ = NBAω sin ωt, så ε<sub>maks</sub> = NBAω.", "ω = 2πf = 2π · 5 s⁻¹ = 10π rad/s.", "ε<sub>maks</sub> = 200 · 0,10 T · 0,0050 m² · 10π s⁻¹ = 3,1 V."],
        feil: [[B * A * w, "Spolen har 200 vindinger: ε = NBAω."], [N * B * A * 5, "Vinkelfarten er ω = 2πf, ikke f."]] },
      { nr: "c1", figur: figC, ingress: "En elev kaster en ball fra en høyde <i>h</i> over et horisontalt underlag. Startfarten i horisontal retning er 8,0 m/s, og startfarten i vertikal retning er 4,0 m/s oppover. Ballen lander etter 1,0 s. Bruk <i>g</i> = 10 m/s² for tyngdeakselerasjonen. Se bort fra luftmotstand.",
        sp: "Bestem høyden <i>h</i>.", symbol: "h", svar: 1.0, enhet: "m", sif: 2, poeng: 1.5, kap: KAP.to,
        losning: ["Loddrett med positiv retning oppover: Δy = v<sub>0y</sub>t − ½gt² = 4,0 m/s · 1,0 s − ½ · 10 m/s² · (1,0 s)² = −1,0 m.", "Ballen ender 1,0 m under startpunktet, så h = 1,0 m."],
        feil: [[5.0, "Ballen har startfart 4,0 m/s oppover. Ta med v<sub>0y</sub>t."], [9.0, "Startfarten peker oppover, mens tyngdeakselerasjonen peker nedover. De to leddene har motsatt fortegn."]] },
      { nr: "c2", sp: "Bestem lengden på kastet.", symbol: "x", svar: 8.0, enhet: "m", sif: 2, poeng: 1, kap: KAP.to,
        losning: ["Vannrett er farten konstant: x = v<sub>0x</sub>t = 8,0 m/s · 1,0 s = 8,0 m."],
        feil: [[Math.hypot(8, 4) * 1, "Bare den vannrette farten gir vannrett forflytning: x = v<sub>0x</sub>t."]] },
    ],
  }) });
})();

// Oppgave 3–7
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, fm, kode, tabell, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const g = 9.81, G = 6.67e-11, rad = (v) => (v * Math.PI) / 180;
  // 3) Asteroide som passerer jorda
  const ME = 5.974e24, r3 = 6371e3 + 5000e3;
  const fig3 = svg(260, 120, `<circle cx="110" cy="70" r="28" fill="currentColor" fill-opacity=".25"/>` + txt(110, 70, "Jorda", "middle", sm) + `<path d="M10 20 Q 60 20 110 26 Q 175 34 160 70 Q 145 105 70 112" stroke-width="1" stroke-dasharray="4 4"/>` + kule(170, 54, 3) + txt(178, 50, "Asteroide", "start", sm),
    "Jorda og banen til en asteroide som kommer langt utenfra, svinger rundt jorda i en avstand på 5000 km over overflata og forsvinner ut igjen.");
  udir("v2023", 3, { del: 2, kap: [KAP.grav], typer: ["regning"], temaer: ["gravitasjonsenergi"] }, { tittel: "Asteroide forbi jorda", lag: () => ({
    tekst: "En asteroide har tilnærmet ingen fart og er svært langt fra jorda. På grunn av gravitasjonskreftene vil den falle mot oss. På sitt nærmeste er den 5000 km over jordoverflata. Etter passeringen vil den forsvinne ut i verdensrommet og aldri komme tilbake. Se bort fra alle andre masser enn jorda og asteroiden.", figur: fig3,
    deler: [
      { nr: "", sp: "Hva blir asteroidens største fart?", symbol: "v", svar: Math.sqrt((2 * G * ME) / r3), enhet: "m/s", sif: 3, poeng: 3, kap: KAP.grav,
        losning: ["Svært langt borte og nesten uten fart er både den kinetiske og den potensielle energien null, så den mekaniske energien er null hele tiden: ½mv² − γmM/r = 0.", "Farten er størst der r er minst: r = 6371 km + 5000 km = 1,1371 · 10⁷ m.", "v = √(2γM/r) = √(2 · 6,67 · 10⁻¹¹ · 5,974 · 10²⁴ / 1,1371 · 10⁷) m/s = 8,37 · 10³ m/s."],
        feil: [[Math.sqrt((2 * G * ME) / 5000e3), "Avstanden måles fra sentrum av jorda: r = R + 5000 km."], [Math.sqrt((G * ME) / r3), "Det er farten i en sirkelbane. Bruk energibevaring med total energi null."]] },
    ],
  }) });

  // 4) Kloss ned et skråplan og inn i en halvsirkel
  const m4 = 0.1, al = rad(28), r = 0.12, mu = 0.27, L4 = (2 * r) / Math.sin(al), k4 = 2 * (g * Math.sin(al) - mu * g * Math.cos(al)) * L4;
  const vb2 = 0.2 ** 2 + k4, h4 = r * (1 + (1.8 ** 2 - 2 * g * r) / (3 * g * r));
  const fig4 = (() => {
    const s = 400, R = r * s, B = [240, 130], T = [B[0] - (2 * r * s) / Math.tan(al), B[1] - 2 * r * s];
    const C = [B[0], B[1] - R], vP = Math.asin((h4 - r) / r);
    let t = linje(T[0], T[1], B[0], B[1], 'stroke-width="2"') + `<path d="M${B[0]} ${B[1]} A ${R} ${R} 0 0 0 ${B[0]} ${B[1] - 2 * R}" stroke-width="2"/>` + `<rect x="${T[0] - 4}" y="${T[1] - 12}" width="12" height="9" fill="currentColor" fill-opacity=".6" transform="rotate(28 ${T[0]} ${T[1]})"/>` + pil(T[0] + 10, T[1] - 4, T[0] + 30, T[1] + 6, 1.2) + txt(T[0] + 34, T[1] - 4, sub("v", "0"), "start", it) +
      stiplet(T[0], T[1], T[0], B[1]) + txt(T[0] - 6, (T[1] + B[1]) / 2, "2r", "end", it) + stiplet(T[0], B[1], B[0], B[1]) + `<path d="M${B[0] - 40} ${B[1]} A 40 40 0 0 1 ${B[0] - 40 * Math.cos(al)} ${B[1] - 40 * Math.sin(al)}" stroke-width="1"/>` + txt(B[0] - 50, B[1] - 6, "α", "end", it) +
      linje(C[0], C[1], C[0] + R, C[1], 'stroke-width="1" stroke-dasharray="3 3"') + txt(C[0] + R / 2, C[1] + 10, "r", "middle", it) + `<circle cx="${C[0] + R * Math.cos(vP)}" cy="${C[1] - R * Math.sin(vP)}" r="3" fill="currentColor"/>` + txt(C[0] + R * Math.cos(vP) + 8, C[1] - R * Math.sin(vP) - 6, "P", "start");
    return svg(320, 140, t, "Et skråplan med helningsvinkelen alfa. Toppen er høyden 2r over bunnen. Klossen starter på toppen med farten v0. I bunnen fortsetter banen i en loddrett halvsirkel med radius r som går opp på høyre side. Punktet P ligger på halvsirkelen litt over høyden til sentrum.");
  })();
  udir("v2023", 4, { del: 2, kap: [KAP.to, KAP.sirkel], typer: ["regning", "forklaring"], temaer: ["krefter-2d", "loddrett-sirkel"] }, { tittel: "Kloss på skråplan og i en loddrett halvsirkel", lag: () => ({
    tekst: "En kloss med masse 0,10 kg sendes nedover et skråplan med skråplanvinkel α = 28°. Startfarten til klossen er <i>v</i><sub>0</sub>. Etter skråplanet beveger den seg videre over i en halvsirkelformet vertikal bane med radius <i>r</i> = 0,12 m. Toppen av skråplanet har en høyde på 2<i>r</i>. Friksjonstallet mellom skråplanet og klossen er 0,27. Se bort fra friksjon mellom klossen og den halvsirkelformede banen. Se bort fra luftmotstand i hele oppgaven.", figur: fig4,
    deler: [
      { nr: "a", sp: "Vis at farten i bunnen av skråplanet er 1,5 m/s dersom startfarten <i>v</i><sub>0</sub> = 0,20 m/s.", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Lengden av skråplanet: s = 2r/sin α = 0,511 m", 0.5], ["Friksjonen R = µmg cos α gjør arbeidet −Rs", 0.5], ["Energi: ½mv² = ½mv₀² + mg · 2r − µmg cos α · s gir v = 1,5 m/s", 0.5]],
        losning: ["Lengden av skråplanet: s = 2r / sin α = 0,24 m / sin 28° = 0,511 m.", "Normalkraften er N = mg cos α, så friksjonen er R = µmg cos α.", "Arbeid og energi: ½mv² = ½mv₀² + mg · 2r − µmg cos α · s.", "v = √(v₀² + 2g · 2r − 2µg cos α · s) = √(0,20² + 2 · 9,81 · 0,24 − 2 · 0,27 · 9,81 · cos 28° · 0,511) m/s = 1,5 m/s."] },
      { nr: "b", sp: "Finn normalkraften som virker på klossen fra banen i det laveste punktet i halvsirkelen.", symbol: "N", svar: m4 * g + (m4 * vb2) / r, enhet: "N", sif: 2, poeng: 1.5, kap: KAP.sirkel,
        losning: ["I det laveste punktet peker sentripetalakselerasjonen opp mot sentrum: N − mg = mv²/r.", "N = mg + mv²/r = 0,10 kg · 9,81 m/s² + 0,10 kg · (1,5 m/s)² / 0,12 m = 0,98 N + 1,9 N = 2,9 N."],
        feil: [[(m4 * vb2) / r, "Normalkraften må både bære tyngden og gi sentripetalkraften: N − mg = mv²/r."], [(m4 * vb2) / r - m4 * g, "I bunnen peker akselerasjonen opp, mot sentrum: N − mg = mv²/r."]] },
      { nr: "c", ingress: "Klossen sendes på nytt nedover fra toppen av skråplanet. Like før klossen forlater halvsirkelen i det øverste punktet, mister den kontakten med banen.",
        sp: "Hvilken startfart må klossen ha på toppen av skråplanet for at dette skal skje?", symbol: "v<sub>0</sub>", svar: Math.sqrt(5 * g * r - k4), enhet: "m/s", sif: 2, poeng: 2.5, kap: KAP.sirkel,
        losning: ["I toppunktet mister klossen så vidt kontakten, så N = 0 og tyngden alene er sentripetalkraften: mg = mv<sub>topp</sub>²/r, altså v<sub>topp</sub>² = gr.", "Toppen av skråplanet og toppen av halvsirkelen er begge i høyden 2r, så tyngden gjør ikke netto arbeid. Bare friksjonen på skråplanet tar energi: ½mv<sub>topp</sub>² = ½mv₀² − µmg cos α · s.", "v₀ = √(gr + 2µg cos α · s) = √(9,81 · 0,12 + 2 · 0,27 · 9,81 · cos 28° · 0,511) m/s = 1,9 m/s."],
        feil: [[Math.sqrt(g * r), "Det er farten i toppunktet. Friksjonen på skråplanet tar energi, så startfarten må være større."]] },
      { nr: "d", ingress: "Klossen sendes enda en gang nedover fra toppen av skråplanet. Farten til klossen er nå 1,8 m/s i det laveste punktet i halvsirkelen. I et punkt P som vist på figuren vil klossen miste kontakt med banen.",
        sp: "Bestem hvor høyt over det laveste punktet i halvsirkelen punktet P er.", symbol: "h", svar: h4, enhet: "m", sif: 2, poeng: 2.5, kap: KAP.sirkel,
        losning: ["La θ være vinkelen mellom radien til P og den vannrette linja gjennom sentrum. Da er P høyden h = r + r sin θ over det laveste punktet.", "I P er N = 0, og bare komponenten av tyngden mot sentrum gir sentripetalkraften: mg sin θ = mv²/r.", "Energibevaring fra bunnen: v² = v<sub>b</sub>² − 2g(r + r sin θ).", "Det gir gr sin θ = v<sub>b</sub>² − 2gr − 2gr sin θ, så sin θ = (v<sub>b</sub>² − 2gr)/(3gr) = (1,8² − 2 · 9,81 · 0,12)/(3 · 9,81 · 0,12) = 0,251, og θ = 14,5°.", "h = r(1 + sin θ) = 0,12 m · 1,251 = 0,15 m."],
        feil: [[h4 - r, "Høyden skal måles fra det laveste punktet: h = r + r sin θ."]] },
    ],
  }) });

  // 5) Syklotron
  const q = 1.6e-19, mp = 1.6726e-27, U5 = 500, B5 = 0.045, v1 = Math.sqrt((2 * q * U5) / mp);
  const r5 = (n) => (mp * Math.sqrt(n) * v1) / (q * B5);
  const fig5 = (() => {
    let t = `<rect x="104" y="10" width="32" height="160" fill="currentColor" fill-opacity=".15" stroke="none"/>` + `<path d="M104 10 A 80 80 0 0 0 104 170" stroke-width="1.4"/>` + `<path d="M136 10 A 80 80 0 0 1 136 170" stroke-width="1.4"/>` + linje(104, 10, 104, 170, 'stroke-width="1.4"') + linje(136, 10, 136, 170, 'stroke-width="1.4"') +
      txt(120, 22, "E", "middle", it) + txt(60, 40, "V", "middle") + txt(180, 40, "H", "middle") + `<circle cx="104" cy="60" r="3" fill="currentColor"/>` + txt(98, 60, "K", "end") + stiplet(104, 60, 136, 60) + `<path d="M136 60 A 45 45 0 0 1 136 150" stroke-width="1" stroke-dasharray="4 3"/>` + linje(136, 105, 181, 105, 'stroke-width="1"') + txt(160, 115, "r", "middle", it) + txt(130, 156, "P", "end") +
      linje(104, 170, 104, 186, 'stroke-width="1"') + linje(136, 170, 136, 186, 'stroke-width="1"') + `<circle cx="108" cy="186" r="3"/><circle cx="132" cy="186" r="3"/>` + txt(120, 190, "U", "middle", it);
    return svg(240, 200, t, "To halvsirkelformede områder V (til venstre) og H (til høyre) med magnetfelt, og et smalt område med elektrisk felt E mellom to parallelle plater i midten. Plata til venstre er koblet til spenningen U. Protonkilden K ligger på den venstre plata. Et proton akselereres mot høyre over gapet, går en halvsirkel med radius r i område H og kommer tilbake til gapet i punktet P lenger ned.");
  })();
  udir("v2023", 5, { del: 2, kap: [KAP.el, KAP.mag], typer: ["regning", "forklaring", "programmering"], temaer: ["homogent-felt", "magnetisk-kraft"] }, { tittel: "Protoner i en syklotron", lag: () => ({
    tekst: "Figuren viser to parallelle metallplater. Mellom platene er det et homogent elektrisk felt der den elektriske feltstyrken <i>E</i> er bestemt av en spenning <i>U</i> = 500 V. I områdene V og H på begge sider av det elektriske feltet er det to identiske homogene magnetfelt. Magnetfeltene står vinkelrett på papirplanet. Protoner fra en protonkilde K akselereres i det elektriske feltet.", figur: fig5,
    deler: [
      { nr: "a", ingress: "Et proton som er i ro i K, blir akselerert av det elektriske feltet.", sp: "Bestem protonets fart etter det har passert det elektriske feltet.", symbol: "v", svar: v1, enhet: "m/s", sif: 2, poeng: 1.5, kap: KAP.el,
        losning: ["Arbeidet fra det elektriske feltet blir kinetisk energi: qU = ½mv².", "v = √(2qU/m) = √(2 · 1,60 · 10⁻¹⁹ C · 500 V / 1,6726 · 10⁻²⁷ kg) = 3,1 · 10⁵ m/s."],
        feil: [[Math.sqrt((q * U5) / mp), "qU = ½mv², så v = √(2qU/m)."]] },
      { nr: "b", ingress: "Protonet beveger seg så inn i magnetfeltet i område H og følger en halvsirkelbane fram til punktet P.", sp: "Hvilken retning har det elektriske feltet og det magnetiske feltet?", forklar: true, poeng: 1.5, kap: KAP.mag,
        punkter: [["Det elektriske feltet peker mot høyre (fra K mot H), slik at protonet akselereres mot høyre", 0.5], ["I H bøyer protonet nedover, så kraften peker ned når farten er mot høyre", 0.5], ["F = qv × B gir B ut av papirplanet", 0.5]],
        losning: ["Protonet er positivt og akselereres mot høyre, så det elektriske feltet peker mot høyre.", "I område H bøyer protonet av nedover mot P. Kraften peker da nedover når farten er mot høyre.", "F = qv × B: med v mot høyre og F nedover må B peke ut av papirplanet."] },
      { nr: "c", ingress: "Retningen til det elektriske feltet veksler slik at protonet hele tiden får en fartsøkning i det elektriske feltet. Absoluttverdien av spenningen <i>U</i> holdes konstant." + kode(["from pylab import *", "", "q = 1.60e-19", "m = 1.6726e-27", "B = 0.045", "U = 500", "v = 0 # Startfart", "", "N = 10", "for i in range(N):", "    v = sqrt(v**2 + 2*q*U/m)", "", "print(v)"]),
        sp: "Hva gjør programmet i linje 10 og 11?", forklar: true, poeng: 1.5, kap: KAP.el,
        punkter: [["Linje 11: energibevaring for én passering av det elektriske feltet, ½mv² = ½mv₀² + qU, løst for v", 0.5], ["Linje 10: løkka gjentar dette N = 10 ganger", 0.5], ["Programmet regner ut farten etter 10 passeringer av det elektriske feltet", 0.5]],
        losning: ["Linje 11 bruker energibevaring for én passering av det elektriske feltet: ½mv² = ½mv₀² + qU gir v = √(v₀² + 2qU/m). Den nye farten erstatter den gamle.", "Linje 10 er en løkke som gjør dette N = 10 ganger.", "Programmet regner altså ut farten til protonet etter at det har passert det elektriske feltet 10 ganger."] },
      { nr: "d", sp: "Lag et program som beregner baneradien til protonet den tredje gangen protonet beveger seg i området V. Du kan ta utgangspunkt i koden over. Den magnetiske flukstettheten <i>B</i> = 0,045 T i begge områdene.", symbol: "r", svar: r5(6), enhet: "m", sif: 2, poeng: 2.5, kap: KAP.mag,
        losning: ["Protonet kommer inn i V etter 2, 4 og 6 passeringer av det elektriske feltet. Den tredje gangen har det passert feltet 6 ganger.", "Radien finner vi fra qvB = mv²/r, altså r = mv/(qB).", kode(["from pylab import *", "", "q = 1.60e-19", "m = 1.6726e-27", "B = 0.045", "U = 500", "v = 0", "", "N = 6", "for i in range(N):", "    v = sqrt(v**2 + 2*q*U/m)", "", "r = m*v/(q*B)", "print(r)"]), "Programmet gir r = 0,18 m. (Farten er 7,6 · 10⁵ m/s, under 0,1c, så vi trenger ikke regne relativistisk.)"],
        feil: [[r5(3), "Protonet er i V etter 2, 4 og 6 passeringer. Den tredje gangen i V har det passert feltet 6 ganger."], [r5(5), "Protonet er i V etter et partall passeringer: 2, 4 og 6."], [r5(4), "Det er den andre gangen i V. Den tredje gangen har protonet passert feltet 6 ganger."]] },
    ],
  }) });

  // 6) Nøytronstjerne og gravitasjonell rødforskyvning
  const R6 = 1.239e4, g6 = 1.8e12, c = 3.0e8, M6 = (g6 * R6 * R6) / G, f6 = Math.sqrt(1 - (2 * G * M6) / (R6 * c * c));
  udir("v2023", 6, { del: 2, kap: [KAP.grav, KAP.rel], typer: ["regning", "forklaring"], temaer: ["gravitasjonsloven", "generell-relativitet"] }, { tittel: "Nøytronstjerna J0740+6620", lag: () => ({
    tekst: "Fra overflata av nøytronstjerna J0740+6620 sendes det ut fotoner med frekvens <i>f</i><sub>e</sub>. Radien til stjerna <i>R</i> = 1,239 · 10⁴ m. Ved overflata av stjerna er gravitasjonsfeltstyrken 1,80 · 10¹² m/s².",
    deler: [
      { nr: "a", sp: "Vis at massen til nøytronstjerna <i>M</i> = 4,14 · 10³⁰ kg.", forklar: true, poeng: 1, kap: KAP.grav,
        punkter: [["g = γM/R², så M = gR²/γ", 0.5], ["M = 1,80 · 10¹² · (1,239 · 10⁴)² / 6,67 · 10⁻¹¹ kg = 4,14 · 10³⁰ kg", 0.5]],
        losning: ["Gravitasjonsfeltstyrken ved overflata er g = γM/R², så M = gR²/γ.", "M = 1,80 · 10¹² m/s² · (1,239 · 10⁴ m)² / 6,67 · 10⁻¹¹ N m²/kg² = 4,14 · 10³⁰ kg."] },
      { nr: "b", ingress: `Formelen viser sammenhengen mellom frekvensen <i>f</i><sub>e</sub> til strålingen som sendes ut fra overflata av stjerna, og frekvensen <i>f</i><sub>r</sub> som kan observeres på stor avstand fra stjerna: <i>f</i><sub>r</sub> = <i>f</i><sub>e</sub> ${U.rot(`1 − ${U.br("2γ<i>M</i>", "<i>Rc</i>²")}`)}`,
        sp: "Vis at forholdet mellom frekvensen til fotonene som observeres utenfor gravitasjonsfeltet til stjerna, og frekvensen til fotonene som sendes ut fra overflata, er 0,71.", forklar: true, poeng: 1.5, kap: KAP.rel,
        punkter: [["f<sub>r</sub>/f<sub>e</sub> = √(1 − 2γM/(Rc²))", 0.5], ["2γM/(Rc²) = 0,495", 0.5], ["f<sub>r</sub>/f<sub>e</sub> = √0,505 = 0,71", 0.5]],
        losning: ["f<sub>r</sub>/f<sub>e</sub> = √(1 − 2γM/(Rc²)).", "2γM/(Rc²) = 2 · 6,67 · 10⁻¹¹ · 4,14 · 10³⁰ / (1,239 · 10⁴ · (3,00 · 10⁸)²) = 0,495.", "f<sub>r</sub>/f<sub>e</sub> = √(1 − 0,495) = 0,71."] },
      { nr: "c", sp: "En hendelse på overflata varer i ett år. Hvor lenge vil en observatør utenfor gravitasjonsfeltet til stjerna oppleve at den samme hendelsen varer?", symbol: "t", svar: 1 / f6, enhet: "år", sif: 2, poeng: 1.5, kap: KAP.rel,
        losning: ["Frekvens er antall svingninger per tid, f = 1/T. Den samme svingningen varer lengre målt langt borte: T<sub>r</sub>/T<sub>e</sub> = f<sub>e</sub>/f<sub>r</sub> = 1/0,71.", "t = 1 år / 0,71 = 1,4 år."],
        feil: [[f6, "Klokker nede i gravitasjonsfeltet går saktere. Observatøren langt borte måler lengre tid: t = 1 år / 0,71."]] },
      { nr: "d", sp: "Vurder om svarene på b og c er i tråd med generell relativitetsteori.", forklar: true, poeng: 2, kap: KAP.rel,
        punkter: [["Ifølge generell relativitetsteori går tida saktere jo lenger ned i et gravitasjonsfelt (jo lavere potensial) en klokke er", 0.5], ["c: hendelsen varer lengre for observatøren langt borte enn på overflata. Det stemmer", 0.5], ["b: lys som går ut av gravitasjonsfeltet, blir rødforskjøvet (lavere frekvens). Det stemmer med 0,71", 0.5], ["Effekten er stor fordi nøytronstjerna har svært sterkt felt (2γM/(Rc²) ≈ 0,5)", 0.5]],
        losning: ["Ifølge generell relativitetsteori går klokker saktere jo lenger ned i et gravitasjonsfelt de er. På overflata av nøytronstjerna går tida saktere enn langt borte.", "Svaret i c stemmer med dette: én time eller ett år på overflata oppleves som lengre (1,4 år) for en observatør langt borte.", "Svaret i b stemmer også: Lyset som sendes ut, er en klokke. Sett langt borte svinger den saktere, så frekvensen er lavere. Lyset er rødforskjøvet (f<sub>r</sub> = 0,71f<sub>e</sub>).", "Effekten er svært stor her fordi feltet er ekstremt sterkt. For jorda er 2γM/(Rc²) bare omtrent 10⁻⁹."] },
    ],
  }) });

  // 7) Pendel med kraftmåler
  const h7 = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], S7 = [10.8, 11.8, 12.8, 13.7, 14.6, 15.4, 16.2, 17.1, 18.0, 18.7];
  const fig7 = svg(220, 160, linje(40, 8, 160, 8, 'stroke-width="3"') + `<rect x="94" y="10" width="14" height="20" rx="3" fill="currentColor" fill-opacity=".3"/>` + txt(114, 24, "Kraftmåler", "start", sm) + linje(101, 30, 16.7, 100.7, 'stroke-width="1.2"') + kule(16.7, 100.7, 6) + stiplet(101, 30, 101, 140) + `<path d="M16.7 100.7 A 110 110 0 0 0 185.3 100.7" stroke-width="1" stroke-dasharray="4 4"/>` + stiplet(16.7, 100.7, 205, 100.7) + stiplet(101, 140, 205, 140) + pil(195, 120, 195, 100.7, 0.8) + pil(195, 120, 195, 140, 0.8) + txt(201, 126, "h", "start", it) + txt(52, 62, "L", "end", it),
    "Ei kule henger i ei snor med lengde L fra en kraftmåler. Kula er trukket ut til siden, høyden h over det laveste punktet.");
  const fmt = (x, n = 2) => x.toFixed(n).replace(".", ",");
  udir("v2023", 7, { del: 2, kap: [KAP.sirkel], typer: ["forklaring", "data"], temaer: ["loddrett-sirkel"] }, { tittel: "Snorkraft i en pendel", lag: () => ({
    tekst: "Ei kule med masse <i>m</i> = 1,00 kg er festet i ei snor med lengde <i>L</i> = 2,00 m. Snora er festet i en kraftmåler som igjen er festet i et stativ. Kula trekkes ut til siden og slippes. Kraftmåleren måler snordraget når kula er på det laveste punktet. Dette gjentas for flere ulike høyder <i>h</i> over det laveste punktet i pendelbevegelsen.", figur: fig7,
    deler: [
      { nr: "a", sp: `Vis at formelen for snorkraften i det laveste punktet er ${U.fm(`<i>S</i>(<i>h</i>) = <i>mg</i>(1 + ${U.br("2<i>h</i>", "<i>L</i>")})`)} hvis vi ser bort fra luftmotstand.`, forklar: true, poeng: 2, kap: KAP.sirkel,
        punkter: [["Energibevaring: mgh = ½mv², så v² = 2gh", 0.5], ["I det laveste punktet: S − mg = mv²/L", 1], ["S = mg + m · 2gh/L = mg(1 + 2h/L)", 0.5]],
        losning: ["Uten luftmotstand er den mekaniske energien bevart: mgh = ½mv², så v² = 2gh i det laveste punktet.", "I det laveste punktet peker sentripetalakselerasjonen opp mot opphengingspunktet: S − mg = mv²/L.", "S = mg + m · 2gh/L = mg(1 + 2h/L)."] },
      { nr: "b", ingress: "Nedenfor ser du resultatene av forsøket." + tabell(["<i>h</i> / m", "<i>S</i> / N"], h7.map((h, i) => [fmt(h), fmt(S7[i], 1)])),
        sp: "Utforsk og vurder om formelen i a gjelder for alle verdier av <i>h</i> i tabellen.", forklar: true, poeng: 4, kap: KAP.sirkel,
        punkter: [["Regner ut S fra formelen (eller plotter målt og beregnet S mot h): S = 9,81 N · (1 + h)", 1], ["For små høyder (h ≤ 0,4 m) stemmer målingene godt med formelen", 1], ["For større høyder blir målt S stadig mindre enn formelen (opptil omtrent 0,9 N ved h = 1,0 m)", 1], ["Forklaring: større h gir større fart, og da blir luftmotstanden (og energitapet) større. Formelen ser bort fra luftmotstand, så den gjelder best for små h", 1]],
        losning: ["Med m = 1,00 kg og L = 2,00 m gir formelen S = 9,81 N · (1 + h/1,00 m).",
          tabell(["<i>h</i> / m", "Målt <i>S</i> / N", "Formel <i>S</i> / N", "Avvik / N"], h7.map((h, i) => [fmt(h), fmt(S7[i], 1), fmt(9.81 * (1 + h)), fmt(S7[i] - 9.81 * (1 + h))])),
          "For h ≤ 0,4 m stemmer målingene med formelen innenfor 0,05 N, altså innenfor avrundingen av måleverdiene.", "For større h blir de målte snorkreftene stadig mindre enn formelen gir, og ved h = 1,0 m er avviket omtrent 0,9 N.", "Formelen ser bort fra luftmotstand. Når kula slippes fra større høyde, får den større fart, luftmotstanden blir større, og mer energi går tapt før det laveste punktet. Da blir farten, og dermed snorkraften, mindre enn formelen gir. Formelen gjelder derfor godt for små h, men ikke for alle verdiene i tabellen."] },
    ],
  }) });
})();
