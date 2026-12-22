// Eksamen i Fysikk 2 (REA3039) høsten 2024, fra Utdanningsdirektoratet. Se js/oppgaver/eksamen-udir.js.
// Settet har ikke poeng. Poengfordelingen her er fysikklab.no sin.
// Oppgave 1, a–j
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, rot, linje, ladning, svg, txt, pil, kule, stiplet } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const stolpe = (x, y1, y2) => `<rect x="${x - 3}" y="${y1}" width="6" height="${y2 - y1}" fill="currentColor" fill-opacity=".45" stroke="none"/>`;
  const lodd = (x, y) => `<path d="M${x - 5} ${y} L ${x + 5} ${y} L ${x + 7} ${y + 12} L ${x - 7} ${y + 12} Z" fill="currentColor"/>`;
  // a) Fly og fallskjermhopper
  const figA = svg(200, 90, `<path d="M40 40 L 150 36 Q 170 38 172 44 L 150 52 L 50 52 Z" fill="currentColor" fill-opacity=".2" stroke-width="1.4"/>` + `<path d="M40 40 L 28 20 L 46 22 L 60 40" fill="currentColor" fill-opacity=".2" stroke-width="1.4"/>` + `<path d="M85 44 L 120 44 L 112 62 L 92 62 Z" fill="currentColor" fill-opacity=".35" stroke-width="1"/>` +
    pil(150, 18, 190, 18, 1.4) + txt(170, 8, "v", "middle", it) + `<circle cx="70" cy="72" r="3"/>` + linje(70, 75, 70, 82) + linje(64, 77, 76, 77) + linje(70, 82, 66, 88) + linje(70, 82, 74, 88),
    "Et fly i vannrett flukt mot høyre. En fallskjermhopper har nettopp hoppet ut og er like under flyet.");
  // b) Kule skutt vannrett fra høyden h
  const figB = svg(200, 110, kule(30, 18, 5) + pil(36, 18, 76, 18, 1.4) + txt(56, 8, sub("v", "0"), "middle", it) + stiplet(30, 24, 30, 96) + txt(22, 60, "h", "end", it) + linje(10, 98, 190, 98, 'stroke-width="4" stroke-opacity=".5"'),
    "Ei kule skytes ut vannrett med farten v0 fra høyden h over et vannrett underlag.");
  // c) Lodd i to snorer mellom to stolper
  const stolper = (xm, n1, n2, navn) => svg(170, 95, stolpe(12, 20, 90) + stolpe(158, 20, 90) + linje(12, 22, xm, 30, 'stroke-width="1.2"') + linje(xm, 30, 158, 22, 'stroke-width="1.2"') + linje(xm, 30, xm, 44, 'stroke-width="1.2"') + lodd(xm, 44) +
    txt((12 + xm) / 2, 12, sub("S", n1), "middle", it) + txt((xm + 158) / 2, 12, sub("S", n2), "middle", it), navn);
  const figC = `<div class="opg-figurrad">${stolper(85, "1", "2", "Figur 1: loddet henger midt mellom to like høye stolper i snor 1 (til venstre) og snor 2 (til høyre). Snorene heller like mye.")}${stolper(40, "3", "4", "Figur 2: loddet henger til venstre for midten. Snor 3 til venstre er kort og bratt, snor 4 til høyre er lang og slak.")}</div>`;
  // d) Kloss på skråplan
  const figD = svg(170, 100, `<path d="M15 90 L 160 90 L 15 15 Z" fill="currentColor" fill-opacity=".06" stroke-width="1.4"/>` + `<rect x="50" y="22" width="20" height="16" fill="currentColor" fill-opacity=".45" transform="rotate(27.4 60 38)"/>` + `<path d="M135 90 A 25 25 0 0 0 138 79" stroke-width="1"/>` + txt(126, 82, "α", "middle", it),
    "En kloss på et skråplan med helningsvinkelen alfa.");
  // e) Kloss på bord trukket av snor over trinse til et lodd
  const figE = svg(262, 115, `<path d="M10 50 L 190 50 L 200 30" stroke-width="1.6"/>` + `<rect x="10" y="50" width="180" height="60" fill="currentColor" fill-opacity=".1" stroke="none"/>` + `<circle cx="203" cy="24" r="5" stroke-width="1.2"/>` +
    `<rect x="70" y="34" width="22" height="16" fill="currentColor" fill-opacity=".35"/>` + txt(81, 24, "Kloss", "middle", sm) + linje(92, 42, 200, 20, 'stroke-width="1"') + linje(208, 24, 208, 66, 'stroke-width="1"') + `<rect x="203" y="66" width="10" height="16" fill="currentColor" fill-opacity=".45"/>` + txt(218, 74, "Lodd", "start", sm) + txt(203, 10, "Trinse", "middle", sm) +
    stiplet(92, 42, 150, 42) + `<path d="M122 42 A 30 30 0 0 0 121 36" stroke-width="1"/>` + txt(128, 38, "α", "start", it),
    "En kloss på et bord trekkes av ei snor som går skrått opp til ei trinse over bordkanten og videre ned til et lodd som henger fritt. Snora danner vinkelen alfa med horisontalen.");
  // f) Pendel i to posisjoner
  const figF = svg(300, 110, linje(70, 10, 110, 10, 'stroke-width="4" stroke-opacity=".6"') + linje(90, 12, 58, 82, 'stroke-width="1.2"') + `<path d="M30 70 Q 90 110 150 70" stroke-width="1" stroke-dasharray="3 4"/>` + kule(58, 84, 6) + txt(48, 100, "Posisjon 1", "middle", sm) +
    linje(210, 10, 250, 10, 'stroke-width="4" stroke-opacity=".6"') + linje(230, 12, 230, 84, 'stroke-width="1.2"') + `<path d="M170 70 Q 230 110 290 70" stroke-width="1" stroke-dasharray="3 4"/>` + kule(230, 90, 6) + txt(230, 106, "Posisjon 2", "middle", sm),
    "Ei pendelkule på ei snor. Posisjon 1: kula er ute på siden av banen, men ikke i ytterstillingen. Posisjon 2: kula er i det laveste punktet, med snora loddrett.");
  // g) Kloss på utsiden av en sirkelbane, med tyngden dekomponert
  const figG = (() => {
    const cx = 115, cy = 150, r = 110, v = (-35 * Math.PI) / 180, px = cx + r * Math.sin(-v), py = cy - r * Math.cos(v);
    const ux = Math.sin(-v), uy = -Math.cos(v);
    return svg(235, 160, `<path d="M${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" stroke-width="1.6"/>` + `<rect x="${px - 8}" y="${py - 16}" width="16" height="14" fill="currentColor" fill-opacity=".4" transform="rotate(35 ${px} ${py})"/>` +
      pil(px, py - 6, px, py + 40, 1.6) + txt(px + 6, py + 40, "G", "start", it) + pil(px, py - 6, px - ux * 37.7, py - 6 - uy * 37.7, 1.2) + txt(px - ux * 37.7 - 10, py - 6 - uy * 37.7, sub("G", "y"), "end", it) +
      pil(px, py - 6, px + Math.cos(v) * 22.9, py - 6 - Math.sin(v) * 22.9, 1.2) + txt(px + Math.cos(v) * 22.9 + 6, py - 6 - Math.sin(v) * 22.9, sub("G", "x"), "start", it),
      "En kloss glir på utsiden av en sirkelformet bane med radius r, et stykke til høyre for toppen. Tyngden G peker loddrett ned. Den er dekomponert i Gy inn mot sentrum av sirkelen og Gx langs banen.");
  })();
  // h) Tre asteroider med samme fart i ulike retninger
  const ast = (x, retn, bane, n) => `<rect x="${x}" y="0" width="100" height="150" fill="none" stroke-width="1"/>` + txt(x + 50, 12, `Asteroide ${n}`, "middle", sm) + `<circle cx="${x + 50}" cy="122" r="20" fill="currentColor" fill-opacity=".2"/>` + kule(x + 50, 60, 4) + pil(x + 50, 60, x + 50 + retn[0] * 24, 60 + retn[1] * 24, 1.4) + `<path d="${bane}" stroke-width="1" stroke-dasharray="3 3"/>`;
  const figH = svg(310, 155, ast(5, [1, 0], "M55 60 Q 100 60 82 110", 1) + ast(105, [0, 1], "M155 60 L 155 102", 2) + ast(205, [0, -1], "M255 60 L 255 22 L 255 102", 3),
    "Tre asteroider er like langt fra jorda og har like stor fart v0. Asteroide 1 beveger seg vannrett, på tvers av retningen mot jorda, og banen bøyer av ned mot jorda. Asteroide 2 beveger seg rett mot jorda. Asteroide 3 beveger seg rett bort fra jorda, snur og faller rett ned.");
  // i) Fire mulige baner mellom vertikale plater
  const plateBane = (d, navn) => {
    let t = `<rect x="10" y="10" width="8" height="110" fill="currentColor" fill-opacity=".3" stroke="none"/><rect x="112" y="10" width="8" height="110" fill="currentColor" fill-opacity=".1" stroke="none"/>`;
    for (let y = 18; y < 120; y += 14) t += linje(18, y, 112, y, 'stroke-width=".6" stroke-opacity=".5"') + `<polygon points="${66},${y - 3} ${72},${y} ${66},${y + 3}" fill="currentColor" fill-opacity=".5" stroke="none"/>` + txt(14, y + 1, "+", "middle", 'font-size="9"') + txt(116, y + 1, "−", "middle", 'font-size="9"');
    return svg(130, 130, t + kule(34, 26, 5) + `<path d="${d}" stroke-width="1.6" stroke-dasharray="3 3"/>`, navn);
  };
  const iAlt = [
    plateBane("M34 26 Q 80 28 110 58", "Alternativ A: banen starter vannrett mot høyre og bøyer svakt nedover."),
    plateBane("M34 26 L 110 100", "Alternativ B: banen er en rett linje skrått ned mot høyre."),
    plateBane("M34 26 Q 90 36 108 116", "Alternativ C: banen går først mot høyre og bøyer så bratt nedover."),
    plateBane("M34 26 Q 40 100 108 116", "Alternativ D: banen går først nesten rett ned og bøyer så mot høyre."),
  ];
  // j) Ladd kule i snor og ladd kule på stang
  const figJ = svg(170, 140, linje(20, 10, 150, 10, 'stroke-width="3"') + stiplet(60, 10, 60, 80) + linje(60, 10, 130, 80, 'stroke-width="1.2"') + `<circle cx="60" cy="80" r="9" fill="currentColor" fill-opacity=".3"/>` + linje(60, 89, 60, 130, 'stroke-width="3"') + linje(42, 130, 78, 130, 'stroke-width="3"') +
    kule(130, 80, 5) + stiplet(69, 80, 125, 80) + txt(54, 46, "d", "end", it) + txt(96, 92, "d", "middle", it) + txt(46, 76, "q", "end", it) + txt(140, 72, "q", "start", it) + txt(140, 90, "m", "start", it),
    "Ei kule med ladning q står på ei stang. Ei annen kule med masse m og ladning q henger i ei snor fra et punkt rett over den første kula. Avstanden fra opphengingspunktet ned til den første kula er d, og den hengende kula er avstanden d vannrett til siden. Snora danner hypotenusen i en rettvinklet, likebeint trekant.");
  const P = [];
  P.push({ figur: figA, sp: "En fallskjermhopper kaster seg ut fra et fly som beveger seg med konstant og horisontal fart. I løpet av 15 sekunder får fallskjermhopperen tilnærmet konstant, rettlinjet fart.<br>Hvilket utsagn er riktig for tidsintervallet på 15 sekunder?",
    valg: ["Absoluttverdien av den horisontale fartskomponenten er konstant.", "Absoluttverdien av den horisontale akselerasjonskomponenten er konstant.", "Absoluttverdien av den vertikale fartskomponenten minker.", "Absoluttverdien av den vertikale akselerasjonskomponenten minker."], riktig: 3, kap: KAP.to,
    forklaring: "Hopperen starter med flyets vannrette fart og ingen loddrett fart. Luftmotstanden bremser den vannrette farten, og den loddrette farten øker til luftmotstanden er like stor som tyngden. Den loddrette akselerasjonen avtar fra g mot null. A er feil fordi den vannrette farten avtar, B fordi den vannrette akselerasjonen endrer seg, og C fordi den loddrette farten øker." });
  P.push({ figur: figB, sp: "Ei kule skytes ut med en horisontal fart <i>v</i><sub>0</sub> fra et gevær i en høyde <i>h</i> over et horisontalt underlag. Se bort fra luftmotstand.<br>Hvor lang tid tar det før kula treffer underlaget?",
    valg: [rot(br("2<i>h</i>", "<i>g</i>")), rot(br("<i>h</i>", "<i>g</i>")), br("2<i>h</i>", "<i>g</i>"), br("<i>h</i>", "<i>g</i>")], riktig: 0, kap: KAP.to,
    forklaring: "Loddrett er bevegelsen et fritt fall fra ro: h = ½gt², så t = √(2h/g). Den vannrette farten påvirker ikke falltida." });
  P.push({ ingress: figC, sp: "Figurene viser et lodd som henger i ro. Loddet er festet til to snorer, som igjen er festet til toppen av to like høye stolper. I figur 1 henger loddet midt mellom stolpene. I figur 2 henger loddet til venstre for midten. Vi har snorkreftene <i>S</i><sub>1</sub>, <i>S</i><sub>2</sub>, <i>S</i><sub>3</sub> og <i>S</i><sub>4</sub> på henholdsvis snor 1, 2, 3 og 4.<br>Det er gitt to påstander:<br>1 <i>S</i><sub>1</sub> &gt; <i>S</i><sub>2</sub><br>2 <i>S</i><sub>3</sub> &gt; <i>S</i><sub>4</sub><br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.to,
    forklaring: "De vannrette komponentene må være like store: S<sub>a</sub> cos θ<sub>a</sub> = S<sub>b</sub> cos θ<sub>b</sub>, der θ er vinkelen med horisontalen. I figur 1 er vinklene like, så S₁ = S₂. I figur 2 er snor 3 brattest (minst cos θ), så S₃ > S₄." });
  P.push({ figur: figD, sp: "En kloss glir nedover et skråplan med helningsvinkel α. Friksjonstallet mellom klossen og skråplanet er 0,20. Se bort fra luftmotstand.<br>Hvor stor er akselerasjonen til klossen når den glir nedover skråplanet?",
    valg: ["<i>g</i> sin α", "<i>g</i>(sin α − 0,20 cos α)", "<i>g</i>(sin α + 0,20 cos α)", "<i>g</i>(cos α + 0,20 sin α)"], riktig: 1, kap: KAP.to,
    forklaring: "Langs planet: ma = mg sin α − µN, med N = mg cos α. Friksjonen virker oppover planet når klossen glir ned: a = g(sin α − 0,20 cos α)." });
  P.push({ figur: figE, sp: "En kloss blir trukket horisontalt langs et bord av ei snor. Snora går over ei trinse og videre til et lodd. Snora danner vinkelen α med horisontalen. Vinkelen endres når klossen beveger seg. Hele klossens underside er i kontakt med bordet under bevegelsen. Se bort fra all friksjon og luftmotstand.<br>Når klossen beveger seg, vil",
    valg: ["akselerasjonen øke", "akselerasjonen avta", "akselerasjonen være konstant", "akselerasjonen være null"], riktig: 1, kap: KAP.to,
    forklaring: "Det er bare den vannrette komponenten S cos α av snorkraften som akselererer klossen. Når klossen nærmer seg trinsa, øker α, og cos α blir mindre. Dette er den tiltenkte begrunnelsen. (En full analyse viser at svaret også avhenger av massene og farten: når loddet er lett i forhold til klossen, avtar akselerasjonen, men med et tungt lodd kan den øke.)" });
  P.push({ figur: figF, sp: "Ei kule er festet i ei masseløs snor og svinger fram og tilbake mellom to ytterstillinger. Vi ser på kula når den er ved to ulike posisjoner. Se bort fra luftmotstand.<br>Det er gitt to påstander om summen av kreftene på kula:<br>1 Summen av kreftene peker i samme retning som snorkraften når kula er i posisjon 1.<br>2 Summen av kreftene peker i samme retning som snorkraften når kula er i posisjon 2.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.sirkel,
    forklaring: "I posisjon 1 har tyngden en komponent langs banen, så kraftsummen har også en komponent langs banen og peker ikke langs snora. I posisjon 2 peker både tyngden og snorkraften loddrett, og kraftsummen er sentripetalkraften opp mot opphengingspunktet, samme retning som snorkraften." });
  P.push({ figur: figG, sp: "En kloss med masse <i>m</i> glir ned overflata på en sirkelformet bane med radius <i>r</i>. Figuren viser hvordan tyngdekraften <i>G</i> dekomponeres i et gitt punkt der klossen glir med farten <i>v</i>.<br>Hva er riktig uttrykk for normalkraften <i>N</i>?",
    valg: ["<i>N</i> = <i>G</i>", `<i>N</i> = <i>G</i><sub>y</sub> − ${br("<i>mv</i>²", "<i>r</i>")}`, `<i>N</i> = ${br("<i>mv</i>²", "<i>r</i>")} − <i>G</i><sub>y</sub>`, `<i>N</i> = <i>G</i><sub>y</sub> + ${br("<i>mv</i>²", "<i>r</i>")}`], riktig: 1, kap: KAP.sirkel,
    forklaring: "Klossen er på utsiden av banen. G<sub>y</sub> peker inn mot sentrum, og N peker ut fra sentrum. Kraftsummen inn mot sentrum er sentripetalkraften: G<sub>y</sub> − N = mv²/r, så N = G<sub>y</sub> − mv²/r." });
  P.push({ figur: figH, sp: "Tre identiske asteroider kolliderer med jorda. Alle asteroidene har farten <i>v</i><sub>0</sub> når de er i en bestemt avstand fra jorda, men retningen de beveger seg i når de er i denne avstanden, er forskjellig. Se figur. Se bort fra luftmotstand.<br>Hva er riktig?",
    valg: ["Asteroide 1 treffer jorda med minst fart.", "Asteroide 2 treffer jorda med minst fart.", "Asteroide 3 treffer jorda med minst fart.", "Asteroidene treffer jorda med like stor fart."], riktig: 3, kap: KAP.grav,
    forklaring: "Den mekaniske energien ½mv² − γmM/r er bevart. Alle tre har samme fart og avstand i starten og dermed samme energi. Når de treffer jordoverflata (samme r), har de også like stor fart. Retningen spiller ingen rolle." });
  P.push({ sp: "En positivt ladd partikkel slippes fra ro i et område mellom to vertikale plater der det er et homogent elektrisk felt og et homogent gravitasjonsfelt. Det elektriske feltet er vannrett og peker mot høyre, og gravitasjonsfeltet peker nedover. Partikkelen er bare påvirket av tyngdekraften og kraften fra det elektriske feltet.<br>Hvilken bane vil partikkelen følge?",
    valg: iAlt, riktig: 1, kap: KAP.el,
    forklaring: "Begge kreftene er konstante, så kraftsummen qE + mg er konstant og peker skrått ned mot høyre. Partikkelen starter fra ro og akselererer langs kraftsummen, altså i en rett linje (B)." });
  P.push({ figur: figJ, sp: "Ei kule med masse <i>m</i> henger i ro i ei snor i det elektriske feltet fra ei annen kule. Den andre kula er festet til ei stang vertikalt nedenfor opphengingspunktet. Begge kulene har ladning <i>q</i>. Opphengingspunktet og kulene danner en rettvinklet trekant, hvor katetene har lengde <i>d</i>.<br>Hva er riktig uttrykk for ladningen <i>q</i>?",
    valg: [`<i>q</i> = <i>d</i> · ${rot(br("<i>mg</i>", "2<i>k</i><sub>e</sub>"))}`, `<i>q</i> = <i>d</i> · ${rot(br("<i>mg</i>", "<i>k</i><sub>e</sub>"))}`, `<i>q</i> = <i>d</i> · ${rot(br("2<i>mg</i>", "<i>k</i><sub>e</sub>"))}`, `<i>q</i> = 2<i>d</i> · ${rot(br("<i>mg</i>", "<i>k</i><sub>e</sub>"))}`], riktig: 1, kap: KAP.el,
    forklaring: "Katetene er like lange, så snora danner 45° med loddlinja, og avstanden mellom kulene er d. Likevekt: tan 45° = F<sub>e</sub>/(mg) = 1, så k<sub>e</sub>q²/d² = mg og q = d√(mg/k<sub>e</sub>)." });
  U.h2024_1 = P;
})();

// Oppgave 1, k–t, og registrering av oppgave 1
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, br, kode, linje, kryss, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const prikk = (x, y, r = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`;
  const P = U.h2024_1;
  // k) Heliumkjerne mot en atomkjerne
  const figK = svg(230, 70, kule(20, 35, 4) + `<path d="M24 35 L 165 35 Q 178 35 178 42 Q 178 48 166 48" stroke-width="1" stroke-dasharray="4 3"/>` + pil(170, 48, 160, 48, 1) + `<circle cx="200" cy="38" r="10" fill="currentColor" fill-opacity=".45"/>`,
    "En heliumkjerne kommer fra venstre rett mot en større atomkjerne, bremses opp, snur og går tilbake.");
  // l) Frastøtende magneter og fartsgraf
  const magnet = (x, y, v, h) => `<rect x="${x}" y="${y}" width="30" height="12" fill="currentColor" fill-opacity="${v === "N" ? ".5" : ".1"}"/><rect x="${x + 30}" y="${y}" width="30" height="12" fill="currentColor" fill-opacity="${h === "N" ? ".5" : ".1"}"/>` + txt(x + 15, y + 7, v, "middle", 'font-size="9"') + txt(x + 45, y + 7, h, "middle", 'font-size="9"');
  const figL = svg(240, 90, linje(10, 34, 230, 34, 'stroke-width="2"') + magnet(30, 22, "S", "N") + magnet(90, 22, "N", "S") + linje(10, 80, 230, 80, 'stroke-width="2"') + magnet(30, 68, "S", "N") + magnet(130, 68, "N", "S") + pil(195, 66, 225, 66, 1.2) + txt(210, 56, "v", "middle", it),
    "Øverst: to stavmagneter ligger inntil hverandre med nordpolene mot hverandre. Den venstre holdes fast. Nederst: den høyre magneten har beveget seg bort mot høyre med farten v.");
  const vl = (t) => (t <= 0.1 ? 0.76 * (1 - (1 - t / 0.1) ** 4) : 0.76 - (1.25 * (t - 0.1) ** 2) / (t - 0.1 + 0.03));
  const grafL = (() => {
    const X = (t) => 50 + t * 330, Y = (v) => 170 - v * 200;
    let s = "";
    for (let t = 0; t <= 0.75; t += 0.1) s += linje(X(t), Y(0), X(t), Y(0.78), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(t), Y(0) + 13, t.toFixed(1).replace(".", ","), "middle", 'font-size="10"');
    for (let v = 0; v <= 0.75; v += 0.1) s += linje(X(0), Y(v), X(0.75), Y(v), 'stroke-width=".5" stroke-opacity=".35"') + txt(X(0) - 5, Y(v), v.toFixed(1).replace(".", ","), "end", 'font-size="10"');
    s += linje(X(0), Y(0), X(0.75), Y(0), 'stroke-width="1"') + linje(X(0), Y(0), X(0), Y(0.78), 'stroke-width="1"') + txt(X(0.375), Y(0) + 28, "Tid (s)", "middle", sm) + txt(14, Y(0.4), "Fart (m/s)", "middle", `font-size="12" transform="rotate(-90 14 ${Y(0.4)})"`);
    let d = ""; for (let i = 0; i <= 146; i++) { const t = i / 200; d += `${i ? "L" : "M"}${X(t).toFixed(1)} ${Y(Math.max(0, vl(t))).toFixed(1)} `; }
    return svg(310, 210, s + `<path d="${d}" stroke-width="1.8"/>`, "Farten v som funksjon av tida. Farten øker bratt fra 0 til en topp på omtrent 0,76 m/s ved t = 0,1 s, og avtar så nesten lineært til null ved t = 0,73 s.");
  })();
  // m) Strømførende leder med kraft mot venstre
  const figM = svg(110, 120, linje(80, 10, 80, 110, 'stroke-width="4" stroke-opacity=".7"') + pil(76, 40, 30, 40, 1.6) + txt(24, 40, "F", "end", it) + pil(92, 50, 92, 90, 1.2) + txt(98, 74, "I", "start", it),
    "En loddrett leder med strømmen I nedover. Den magnetiske kraften F på lederen peker mot venstre.");
  // n) Halvsirkelbane og bane der radien øker
  const nFig = (d, navn) => svg(240, 100, `<rect x="150" y="8" width="60" height="88" fill="currentColor" fill-opacity=".1" stroke-width="1"/>` + txt(204, 20, "B", "end", it) + kule(20, 14, 3) + `<path d="M23 14 L 150 14 ${d}" stroke-width="1.4" stroke-dasharray="4 3"/>`, navn);
  const figN = `<div class="opg-figurrad">${nFig("A 36 36 0 0 1 150 86", "Den første partikkelen går inn i feltområdet fra venstre og følger en halvsirkel tilbake ut av området til venstre.")}${nFig("C 200 14 208 60 152 94", "Den andre partikkelen følger en bane som bøyer mindre og mindre av. Banen blir videre enn halvsirkelen og går nesten tvers gjennom området før den kommer ut nederst til venstre.")}</div>`;
  // o) Strømsløyfe gjennom to felt, fire rader med lyspærer
  const figO = (() => {
    let t = `<rect x="80" y="20" width="110" height="200" fill="currentColor" fill-opacity=".1" stroke="none"/><rect x="190" y="20" width="110" height="200" fill="currentColor" fill-opacity=".03" stroke="none"/>` + txt(135, 10, "Område 1", "middle", sm) + txt(245, 10, "Område 2", "middle", sm);
    for (let x = 92; x < 190; x += 18) for (let y = 30; y < 220; y += 18) t += kryss(x, y, 2.5);
    for (let x = 202; x < 300; x += 18) for (let y = 30; y < 220; y += 18) t += prikk(x, y, 1.3);
    const sloyfe = (x, y, lys) => `<rect x="${x - 13}" y="${y - 9}" width="26" height="20" rx="3" fill="var(--flate, white)" stroke-width="1.6"/>` + `<circle cx="${x}" cy="${y - 9}" r="5" fill="${lys ? "currentColor" : "var(--flate, white)"}" stroke-width="1.2"/>` + (lys ? [0, 45, 90, 135, 180].map((v) => { const a = (v * Math.PI) / 180; return linje(x - 8 * Math.cos(a), y - 9 - 8 * Math.sin(a), x - 11 * Math.cos(a), y - 9 - 11 * Math.sin(a), 'stroke-width="1"'); }).join("") : "") + pil(x + 14, y + 1, x + 26, y + 1, 1);
    const rader = [["A", [[80, 1], [135, 0], [330, 1]]], ["B", [[80, 0], [135, 1], [200, 0]]], ["C", [[80, 1], [135, 0], [190, 1]]], ["D", [[80, 0], [190, 0], [300, 1]]]];
    rader.forEach(([n, l], i) => { const y = 55 + i * 50; t += txt(20, y, n, "middle") + `<line x1="28" y1="${y}" x2="66" y2="${y}" stroke-width=".8" stroke-dasharray="2 3"/>`; for (const [x, lys] of l) t += sloyfe(x, y, lys); });
    return svg(360, 230, t, "To områder ved siden av hverandre: i område 1 peker feltet inn i papiret, i område 2 ut av papiret. Ei sløyfe med ei lyspære beveger seg mot høyre. Fylt pære betyr at den lyser. Rad A: lyser på vei inn i område 1, lyser ikke midt i område 1, lyser når sløyfa er helt utenfor område 2 til høyre. Rad B: lyser ikke på vei inn i område 1, lyser midt i område 1, lyser ikke rett etter grensen til område 2. Rad C: lyser på vei inn i område 1, lyser ikke midt i område 1, lyser midt på grensen mellom område 1 og 2. Rad D: lyser ikke på vei inn i område 1, lyser ikke midt på grensen mellom områdene, lyser på vei ut av område 2.");
  })();
  // p) Fem referansesystemer
  const person = (x, y) => `<circle cx="${x}" cy="${y - 16}" r="3" stroke-width="1"/>` + linje(x, y - 13, x, y - 6, 'stroke-width="1"') + linje(x, y - 6, x - 3, y, 'stroke-width="1"') + linje(x, y - 6, x + 3, y, 'stroke-width="1"');
  const to = (x, y, a, b) => txt(x, y, a, "middle") + txt(x, y + 16, b, "middle");
  const figP = svg(380, 215,
    `<path d="M10 62 Q 80 92 150 62" stroke-width="1.4"/>` + `<rect x="55" y="48" width="50" height="26" stroke-width="1.2"/>` + person(70, 74) + pil(70, 40, 95, 40, 1) + txt(82, 32, "v", "middle", it) + to(80, 98, "1 Vogn i bunnen", "av en bakke") +
    linje(210, 76, 350, 76, 'stroke-width="1.4"') + `<rect x="255" y="48" width="50" height="26" stroke-width="1.2"/>` + person(270, 74) + pil(270, 40, 295, 40, 1) + txt(282, 32, "a", "middle", it) + to(280, 98, "2 Vogn med konstant", "akselerasjon") +
    linje(60, 130, 60, 140, 'stroke-width="1.2"') + `<rect x="45" y="140" width="30" height="30" stroke-width="1.2"/>` + person(55, 170) + pil(85, 158, 85, 134, 1) + txt(90, 136, "v", "start", it) + to(60, 186, "3 Heis med", "konstant fart") +
    `<rect x="165" y="140" width="30" height="30" stroke-width="1.2"/>` + person(175, 170) + `<line x1="180" y1="124" x2="180" y2="136" stroke-width=".8" stroke-dasharray="2 2"/>` + to(180, 186, "4 Kasse i", "fritt fall") +
    `<ellipse cx="305" cy="160" rx="45" ry="9" fill="currentColor" fill-opacity=".2" stroke-width="1"/>` + linje(315, 130, 315, 160, 'stroke-width="1.6"') + `<path d="M307 136 A 8 3 0 1 0 323 136" stroke-width="1"/>` + person(277, 158) + to(305, 186, "5 Karusell med", "konstant periode"),
    "Fem referansesystemer med en person i hvert: 1 ei vogn med konstant banefart i bunnen av en bakke, 2 ei vogn som beveger seg rettlinjet med konstant akselerasjon, 3 en heis som beveger seg loddrett med konstant fart, 4 ei kasse i fritt fall og 5 en karusell som roterer med konstant periode.");
  // q) Skolebygning sett fra toget
  const figQ = svg(200, 96, pil(120, 20, 70, 20, 1.2) + txt(95, 9, "Fartsretning", "middle", 'font-size="10"') + `<rect x="20" y="28" width="160" height="64" stroke-width="2"/>` + linje(20, 70, 180, 70, 'stroke-width=".8"') + `<rect x="60" y="50" width="80" height="20" fill="currentColor" fill-opacity=".25" stroke-width="1"/>` + `<path d="M56 50 L 100 40 L 144 50" stroke-width="1"/>`,
    "Skolebygningen sett gjennom togvinduet. Toget kjører mot venstre i figuren, langs bygningens lengderetning.");
  // r) Klokker på en roterende skive
  const klokke = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="var(--flate, white)" stroke-width="1.2"/>` + linje(x, y, x, y - 5, 'stroke-width="1"') + linje(x, y, x + 3, y, 'stroke-width="1"');
  const figR = svg(250, 150, `<circle cx="90" cy="75" r="65" fill="currentColor" fill-opacity=".15" stroke-width="1.2"/>` + `<circle cx="90" cy="75" r="2" fill="currentColor"/>` + `<path d="M150 30 A 74 74 0 0 0 124 10" stroke-width="1"/>` + `<polygon points="124,10 133,10 128,17" fill="currentColor"/>` +
    klokke(78, 62) + txt(78, 48, "1", "middle", sm) + klokke(138, 80) + txt(138, 66, "2", "middle", sm) + klokke(215, 80) + txt(215, 66, "3", "middle", sm),
    "En skive som roterer mot klokka. Klokke 1 er festet nær sentrum, klokke 2 nær kanten. Klokke 3 ligger i ro utenfor skiva.");
  // s) Lyssignal mellom to like planeter
  const figS = svg(280, 70, `<circle cx="35" cy="35" r="24" fill="currentColor" fill-opacity=".3"/><circle cx="245" cy="35" r="24" fill="currentColor" fill-opacity=".3"/>` + txt(35, 70, "", "middle") + txt(35, 6, "Planet A", "middle", sm) + txt(245, 6, "Planet B", "middle", sm) +
    `<line x1="62" y1="35" x2="218" y2="35" stroke-width="1" stroke-dasharray="3 3"/>` + `<path d="M64 28 Q 68 35 64 42 M69 26 Q 74 35 69 44" stroke-width="1"/>` + `<path d="M216 28 Q 212 35 216 42 M211 26 Q 206 35 211 44" stroke-width="1"/>` + txt(80, 52, "utsendt", "start", 'font-size="11"') + txt(200, 52, "mottatt", "end", 'font-size="11"'),
    "To like planeter, A og B. Et lyssignal sendes ut fra overflata av planet A og mottas på overflata av planet B.");
  // t) Bølgepakke ved t0 og t1
  const figT = (() => {
    const pakke = (x0, w, k) => { let d = ""; for (let x = x0 - 3 * w; x <= x0 + 3 * w; x += 0.5) d += `${x === x0 - 3 * w ? "M" : "L"}${x.toFixed(1)} ${(60 - 30 * Math.exp(-(((x - x0) / w) ** 2)) * Math.cos(k * (x - x0))).toFixed(1)} `; return `<path d="${d}" stroke-width="1"/>`; };
    return svg(330, 102, pil(20, 60, 320, 60, 1.2) + pil(20, 98, 20, 4, 1.2) + txt(26, 6, "Ψ(x, t)", "start", 'font-size="12" font-style="italic"') + txt(318, 48, "x", "end", it) + pakke(100, 14, 1.4) + txt(110, 22, "Tidspunkt t<tspan baseline-shift=\"sub\" font-size=\"9\">0</tspan>", "middle", 'font-size="11"') + pakke(235, 28, 1.4) + txt(235, 22, "Tidspunkt t<tspan baseline-shift=\"sub\" font-size=\"9\">1</tspan>", "middle", 'font-size="11"'),
      "Bølgefunksjonen er en bølgepakke. Ved tidspunktet t0 er den smal og ligger til venstre. Ved tidspunktet t1 har den flyttet seg mot høyre og er omtrent dobbelt så bred.");
  })();
  P.push({ figur: figK, ingress: kode(["q = 2*1.60E-19", "Q = 79*1.60E-19", "k = 8.99E9", "m = 6.645E-27", "", "r = 1E-10", "v = 2.9E7", "d = 1.1E-13", "t = 0", "dt = 1.0E-22", "", "while r > d:", "    a =", "    v = v + a*dt", "    r = r - v*dt", "    t = t + dt", "print(t)"]),
    sp: "En heliumkjerne sendes mot en større atomkjerne. Programmet finner tiden det tar for heliumkjernen å bevege seg fra en avstand <i>r</i> til en avstand <i>d</i> fra den større kjernen.<br>Hva skal stå på linje 13?",
    valg: ["<code>a = k*Q*q/(r**2*m)</code>", "<code>a = k*Q*q/(r*2*m)</code>", "<code>a = - k*Q*q/(r**2*m)</code>", "<code>a = - k*Q*q/(r*2*m)</code>"], riktig: 2, kap: KAP.el,
    forklaring: "I programmet er v positiv mot kjernen (r minker med v · dt). Kjernene frastøter hverandre, så akselerasjonen peker bort fra kjernen og er negativ: a = −kQq/(r²m). r**2 er r², mens r*2 er 2r." });
  P.push({ figur: figL, ingress: grafL, sp: "To magneter ligger inntil hverandre og med like poler mot hverandre. Magneten til venstre holdes fast. Magneten til høyre slippes og beveger seg rett fram på et horisontalt underlag før den stanser. Det virker friksjon mellom magneten og underlaget. Se bort fra luftmotstand.<br>Grafen viser magneten til høyre sin fart <i>v</i> som funksjon av tiden.<br>Hva er riktig?",
    valg: ["Ved tiden 0,1 s er akselerasjonen til magneten størst.", "Ved tiden 0,1 s er friksjonskraften og den magnetiske frastøtningskraften like store.", "Ved tiden 0,2 s er friksjonskraften mindre enn den magnetiske frastøtningskraften.", "Magneten beveger seg høyst 15 cm før den stanser."], riktig: 1, kap: KAP.mag,
    forklaring: "Ved 0,1 s har fartsgrafen et toppunkt, så akselerasjonen og kraftsummen er null. Da er friksjonen og den magnetiske kraften like store. A er feil (akselerasjonen er størst i starten), C er feil (magneten bremser ved 0,2 s, så friksjonen er størst), og D er feil (arealet under grafen er omtrent ½ · 0,73 s · 0,75 m/s ≈ 0,27 m)." });
  P.push({ figur: figM, sp: "En rett, strømførende leder er i et homogent magnetfelt med flukstetthet (feltstyrke) 0,50 T. Magnetfeltet har retning vinkelrett på papirplanet. Den magnetiske kraften som virker på 0,25 m av lederen, er 2,0 N og har retning til venstre. Strømretningen er nedover.<br>Hvilken retning har magnetfeltet, og hvor stor er strømmen gjennom lederen?",
    kolonner: ["Magnetfeltet", "Strømmen"],
    valg: ["inn i papiret · 16 A", "inn i papiret · 8,0 A", "ut av papiret · 16 A", "ut av papiret · 8,0 A"], riktig: 2, kap: KAP.mag,
    forklaring: "I = F/(lB) = 2,0 N / (0,25 m · 0,50 T) = 16 A. F = Il × B med strøm nedover og kraft mot venstre gir B ut av papiret (høyrehåndsregelen)." });
  P.push({ ingress: figN, sp: "En ladd partikkel sendes inn i et område med et homogent magnetfelt med flukstetthet <i>B</i>. Magnetfeltet har retning vinkelrett på papirplanet. Den første figuren viser halvsirkelbanen partikkelen følger.<br>En identisk partikkel med like stor fart sendes inn i det samme området. Flukstettheten er fortsatt <i>B</i> idet partikkelen kommer inn, men endres mens partikkelen beveger seg i området. Magnetfeltet skifter ikke retning under bevegelsen. Den andre figuren viser banen partikkelen følger. Se bort fra alle andre krefter enn den magnetiske kraften.<br>Hva er riktig?",
    valg: ["Både flukstettheten og farten minker.", "Flukstettheten minker, men farten endres ikke.", "Både flukstettheten og farten øker.", "Flukstettheten øker, men farten endres ikke."], riktig: 1, kap: KAP.mag,
    forklaring: "Den magnetiske kraften står vinkelrett på farten og gjør ikke arbeid, så farten er konstant. Banen krummer mindre og mindre, så radien r = mv/(qB) øker. Med konstant fart betyr det at B minker." });
  P.push({ ingress: figO, sp: "Ei lukket strømsløyfe er koblet til ei lyspære. Lyspæra lyser når det går strøm gjennom sløyfa, og lyser ikke når det ikke går strøm gjennom sløyfa, uansett strømretning. Sløyfa går med en konstant fart gjennom to områder med motsatt rettet magnetfelt. Fylt pære betyr at den lyser.<br>Hva er riktig?",
    valg: ["rad A", "rad B", "rad C", "rad D"], riktig: 2, kap: KAP.ind,
    forklaring: "Det går strøm bare når fluksen gjennom sløyfa endrer seg: på vei inn i område 1, når sløyfa krysser grensen mellom områdene (fluksen skifter retning) og på vei ut av område 2. Helt inne i ett område eller helt utenfor feltene er fluksen konstant, og pæra lyser ikke. Bare rad C viser alle posisjonene riktig." });
  P.push({ ingress: figP, sp: "Figuren viser en person i fem ulike referansesystemer i et homogent gravitasjonsfelt.<br>Hvilke systemer eller hvilket system er et treghetssystem ifølge den spesielle relativitetsteorien?",
    valg: ["bare system 1 og 3", "bare system 1 og 5", "bare system 2 og 4", "bare system 3"], riktig: 3, kap: KAP.rel,
    forklaring: "Et treghetssystem akselererer ikke. Vogna i bunnen av bakken har sentripetalakselerasjon, vogna i system 2 akselererer, kassa i fritt fall akselererer i forhold til jorda, og karusellen roterer. Bare heisen med konstant fart er et treghetssystem." });
  P.push({ figur: figQ, sp: "Line er på skolen og måler at skolebygningen er 36 m lang. I et tankeeksperiment passerer hun skolebygningen i et tog med svært stor fart, slik at lorentzfaktoren γ = 4,0. Fartsretningen til toget er vist i figuren.<br>Hvor lang er skolebygningen observert fra togvinduet?",
    valg: ["9,0 m", "18 m", "32 m", "0,14 km"], riktig: 0, kap: KAP.rel,
    forklaring: "Egenlengden er 36 m. Fra toget er bygningen forkortet langs fartsretningen: L = L₀/γ = 36 m / 4,0 = 9,0 m." });
  P.push({ figur: figR, sp: "Klokke 1 og klokke 2 er festet til en hurtig roterende skive som ligger horisontalt. Klokke 1 er festet nær sentrum, og klokke 2 er festet nær kanten av skiva. Klokke 3 ligger i ro på utsiden av skiva i samme høyde som de andre klokkene.<br>Det er gitt to påstander:<br>1 Klokke 1 og klokke 2 går like raskt.<br>2 Klokke 2 går raskere enn klokke 3.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 0, kap: KAP.rel,
    forklaring: "Klokker som beveger seg, går saktere. Klokke 2 har større banefart enn klokke 1 og går saktere enn den. Klokke 2 beveger seg i forhold til klokke 3 og går også saktere enn den. Ingen av påstandene er riktige." });
  P.push({ figur: figS, sp: "Et lyssignal sendes fra overflata av planet A til overflata av planet B. Planetene er identiske. Se bort fra planetenes bevegelse og alle andre himmellegemer.<br>Det er gitt to påstander:<br>1 Signalet blir først blåforskjøvet og deretter rødforskjøvet.<br>2 Bølgelengden til signalet når det sendes ut fra planet A, er lik bølgelengden til signalet når det mottas ved planet B.<br>Hva er riktig?",
    valg: ["ingen av påstandene", "bare påstand 1", "bare påstand 2", "begge påstandene"], riktig: 2, kap: KAP.rel,
    forklaring: "På vei ut av gravitasjonsfeltet til A blir lyset rødforskjøvet, og på vei inn mot B blir det blåforskjøvet. Rekkefølgen i påstand 1 er feil. Planetene er like, så effektene opphever hverandre, og bølgelengden er den samme. Påstand 2 er riktig." });
  P.push({ ingress: figT, sp: "En kvantepartikkel beveger seg mot høyre i <i>x</i>-retning. Egenskapene til kvantepartikkelen beskrives av en bølgefunksjon Ψ som er avhengig av posisjon og tid. Figuren viser bølgefunksjonen ved to ulike tidspunkter, <i>t</i><sub>0</sub> og <i>t</i><sub>1</sub>.<br>Ved tidspunktet <i>t</i><sub>0</sub> er uskarpheten i posisjonen Δ<i>x</i><sub>0</sub>, og den minste mulige uskarpheten i bevegelsesmengden er Δ<i>p</i><sub>0</sub>.<br>Hva er riktig om uskarphetene Δ<i>x</i><sub>1</sub> og Δ<i>p</i><sub>1</sub> ved tidspunktet <i>t</i><sub>1</sub>?",
    valg: ["Δ<i>x</i><sub>1</sub> &gt; Δ<i>x</i><sub>0</sub> og Δ<i>p</i><sub>1</sub> &gt; Δ<i>p</i><sub>0</sub>", "Δ<i>x</i><sub>1</sub> &gt; Δ<i>x</i><sub>0</sub> og Δ<i>p</i><sub>1</sub> &lt; Δ<i>p</i><sub>0</sub>", "Δ<i>x</i><sub>1</sub> &lt; Δ<i>x</i><sub>0</sub> og Δ<i>p</i><sub>1</sub> &gt; Δ<i>p</i><sub>0</sub>", "Δ<i>x</i><sub>1</sub> &lt; Δ<i>x</i><sub>0</sub> og Δ<i>p</i><sub>1</sub> &lt; Δ<i>p</i><sub>0</sub>"], riktig: 1, kap: KAP.kvant,
    forklaring: "Bølgepakken er bredere ved t₁, så Δx₁ > Δx₀. Den minste mulige uskarpheten i bevegelsesmengde er Δp = h/(4πΔx), og den blir mindre når Δx blir større." });
  const deler = P.map((d) => ({ ...d, fast: true, poeng: 0.5 }));
  udir("h2024", 1, { del: 1, kap: [KAP.to, KAP.sirkel, KAP.grav, KAP.el, KAP.mag, KAP.ind, KAP.rel, KAP.kvant], typer: ["flervalg"], temaer: [], flervalg: true },
    { tittel: "Flervalgsoppgaver", lag: () => ({ tekst: "20 flervalgsoppgaver. Det er bare ett riktig svaralternativ for hver oppgave.", deler: deler.map((d) => ({ ...d })) }) });
})();

// Oppgave 2
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, fm, br, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const prikk = (x, y) => `<circle cx="${x}" cy="${y}" r="2" fill="currentColor"/>`;
  // a) Elektron i elektrisk felt (opp) og magnetfelt (ut av papiret)
  const figA = (() => {
    let t = `<rect x="70" y="10" width="160" height="120" fill="currentColor" fill-opacity=".06" stroke="none"/>`;
    for (let x = 90; x < 230; x += 30) t += pil(x, 125, x, 15, 1);
    for (let x = 105; x < 230; x += 30) for (let y = 30; y < 130; y += 25) t += prikk(x, y);
    t += txt(60, 30, "E", "end", it) + txt(60, 110, "B (ut)", "end", it) + kule(25, 70, 4) + txt(25, 56, "e⁻", "middle", sm) + pil(31, 70, 66, 70, 1.6) + txt(48, 84, "v", "middle", it);
    return svg(240, 140, t, "Et område med et elektrisk felt E rettet oppover (piler) og et magnetfelt B rettet ut av papirplanet (prikker). Et elektron kommer inn fra venstre med farten v mot høyre.");
  })();
  // b) Kloss og vogn på hvert sitt skråplan
  const figB = (() => {
    const A = [20, 110], T = [180, 30], B = [260, 110];
    const a = Math.atan2(A[1] - T[1], T[0] - A[0]), b = Math.atan2(B[1] - T[1], B[0] - T[0]);
    let t = `<path d="M${A[0]} ${A[1]} L ${T[0]} ${T[1]} L ${B[0]} ${B[1]} Z" fill="currentColor" fill-opacity=".1" stroke-width="1.4"/>` + `<circle cx="${T[0]}" cy="${T[1] - 6}" r="5" stroke-width="1.2"/>` + txt(T[0], T[1] - 18, "Trinse", "middle", sm);
    const kx = 95, ky = A[1] - (kx - A[0]) * Math.tan(a);
    t += `<rect x="${kx - 10}" y="${ky - 16}" width="20" height="16" fill="currentColor" fill-opacity=".4" transform="rotate(${(-a * 180) / Math.PI} ${kx} ${ky})"/>` + txt(kx - 14, ky - 20, "m", "middle", it) + txt(kx - 30, ky + 4, "Kloss", "end", sm);
    const vx = 215, vy = T[1] + (vx - T[0]) * Math.tan(b);
    t += `<g transform="rotate(${(b * 180) / Math.PI} ${vx} ${vy})"><rect x="${vx - 12}" y="${vy - 18}" width="24" height="14" fill="currentColor" fill-opacity=".25"/><circle cx="${vx - 6}" cy="${vy - 3}" r="3"/><circle cx="${vx + 6}" cy="${vy - 3}" r="3"/></g>` + txt(vx + 8, vy - 28, "M", "middle", it) + txt(vx + 24, vy, "Vogn", "start", sm);
    t += linje(kx + 9 * Math.cos(a), ky - 8 - 9 * Math.sin(a) + 2, T[0] - 4, T[1] - 9, 'stroke-width="1"') + linje(T[0] + 4, T[1] - 9, vx - 12 * Math.cos(b), vy - 12 - 12 * Math.sin(b) + 2, 'stroke-width="1"');
    t += `<path d="M${A[0] + 32} ${A[1]} A 32 32 0 0 0 ${A[0] + 32 * Math.cos(a)} ${A[1] - 32 * Math.sin(a)}" stroke-width="1"/>` + txt(A[0] + 40, A[1] - 7, "α", "start", it) + `<path d="M${B[0] - 26} ${B[1]} A 26 26 0 0 1 ${B[0] - 26 * Math.cos(b)} ${B[1] - 26 * Math.sin(b)}" stroke-width="1"/>` + txt(B[0] - 34, B[1] - 8, "β", "end", it);
    return svg(280, 118, t, "To skråplan møtes i en topp med ei trinse. På det venstre, slake skråplanet med vinkelen alfa står en kloss med masse m. På det høyre, brattere skråplanet med vinkelen beta står ei vogn med masse M. Ei snor over trinsa forbinder dem.");
  })();
  // c) Vannhjul med fire magneter og en spole
  const figC = (() => {
    let t = `<circle cx="120" cy="90" r="58" stroke-width="1.6"/>` + `<circle cx="120" cy="90" r="4" fill="currentColor"/>`;
    for (let k = 0; k < 16; k++) { const v = (k * Math.PI) / 8; t += linje(120 + 58 * Math.cos(v), 90 + 58 * Math.sin(v), 120 + 68 * Math.cos(v + 0.12), 90 + 68 * Math.sin(v + 0.12), 'stroke-width="1"'); }
    [["N", -1.1], ["S", 0.47], ["N", 2.04], ["S", 3.61]].forEach(([p, v]) => { t += `<circle cx="${120 + 40 * Math.cos(v)}" cy="${90 + 40 * Math.sin(v)}" r="10" fill="currentColor" fill-opacity="${p === "N" ? ".5" : ".12"}"/>` + txt(120 + 40 * Math.cos(v), 91 + 40 * Math.sin(v), p, "middle", 'font-size="11"'); });
    t += `<rect x="172" y="76" width="22" height="28" fill="none" stroke-width="3"/>` + linje(194, 90, 240, 90, 'stroke-width="1.4"') + linje(240, 40, 240, 165, 'stroke-width="3"') + txt(205, 118, "Spole", "start", sm) +
      `<path d="M10 20 L 75 38" stroke-width="5" stroke-opacity=".5"/>` + `<path d="M75 38 Q 70 60 66 140" stroke-width="1.2" stroke-dasharray="4 3"/>` + txt(30, 12, "Vanntilførsel", "start", sm) + `<path d="M150 22 A 75 75 0 0 1 176 40" stroke-width="1"/>` + `<polygon points="178,43 170,40 175,34" fill="currentColor"/>` + linje(0, 165, 260, 165, 'stroke-width="2"');
    return svg(260, 172, t, "Et vannhjul med begre langs kanten. Vann renner ned i begrene på venstre side, og hjulet roterer med klokka. Fire magneter er festet på hjulet med nordpol og sørpol vendt utover annenhver gang. Til høyre står en spole på et stativ, slik at magnetene passerer like ved den.");
  })();
  udir("h2024", 2, { del: 1, kap: [KAP.mag, KAP.to, KAP.ind], typer: ["forklaring"], temaer: ["magnetisk-kraft", "homogent-felt", "krefter-2d", "induksjon", "generator-transformator"] }, { tittel: "Elektron i to felt, kloss og vogn på skråplan, og vannkraftverk", lag: () => ({
    tekst: "",
    deler: [
      { nr: "a1", figur: figA, ingress: "Et elektron beveger seg inn i et område med både et homogent elektrisk felt med feltstyrke <i>E</i>, og et homogent magnetisk felt med flukstetthet <i>B</i>. Det elektriske feltet har retning oppover, mens retningen til det magnetiske feltet er ut av papirplanet. Idet elektronet kommer inn i området, er farten <i>v</i> vinkelrett på begge feltene. Se bort fra alle andre felt enn det elektriske og det magnetiske feltet.<br>Elektronet beveger seg i en rettlinjet bane gjennom området.",
        sp: `Vis at farten til elektronet er gitt ved ${fm(`<i>v</i> = ${br("<i>E</i>", "<i>B</i>")}`)}.`, forklar: true, poeng: 2, kap: KAP.mag,
        punkter: [["Den elektriske kraften eE peker nedover (motsatt E fordi elektronet er negativt)", 0.5], ["Den magnetiske kraften evB peker oppover (F = −ev × B)", 0.5], ["Rettlinjet bane med konstant fart: kraftsummen er null, evB = eE, så v = E/B", 1]],
        losning: ["Elektronet er negativt, så den elektriske kraften F<sub>e</sub> = eE peker nedover, motsatt av E.", "Den magnetiske kraften er F<sub>m</sub> = −e v × B. Med v mot høyre og B ut av papiret peker v × B nedover, så F<sub>m</sub> = evB peker oppover.", "Banen er rettlinjet, så kreftene må oppheve hverandre: evB = eE, som gir v = E/B."] },
      { nr: "a2", ingress: "Et nytt elektron kommer inn i feltet med samme fartsretning som det første elektronet, men med en mindre fart.<br>Håkon påstår at kraftsummen på det nye elektronet har retning nedover like etter at det kommer inn i området.<br>Johanna påstår at størrelsen på den magnetiske kraften på det nye elektronet vil være konstant så lenge elektronet beveger seg i området.",
        sp: "Vurder påstandene til Håkon og Johanna.", forklar: true, poeng: 2.5, kap: KAP.mag,
        punkter: [["Håkon har rett: med mindre fart er evB < eE, så den elektriske kraften nedover er størst", 1], ["Johanna tar feil: elektronet bøyer av nedover, i retningen den elektriske kraften peker", 0.5], ["Den elektriske kraften gjør da positivt arbeid og farten øker (den magnetiske kraften gjør ikke arbeid), så F<sub>m</sub> = evB endrer seg", 1]],
        losning: ["Håkon har rett. Den elektriske kraften eE nedover er den samme som før, men den magnetiske kraften evB oppover er mindre fordi farten er mindre. Kraftsummen peker nedover like etter at elektronet kommer inn.", "Johanna tar feil. Elektronet bøyes av nedover, altså i retningen den elektriske kraften peker. Den elektriske kraften gjør da et positivt arbeid, og farten øker. Den magnetiske kraften gjør aldri arbeid. Når farten endres, endres også størrelsen F<sub>m</sub> = evB (og retningen endres hele tiden)."] },
      { nr: "b1", figur: figB, ingress: "En kloss med masse <i>m</i> og ei vogn med masse <i>M</i> = 2<i>m</i> er forbundet med ei snor som går over ei trinse. Gjenstandene er plassert på hvert sitt skråplan der vinkelen β &gt; α. Klossen og vogna beveger seg med stram snor. Se bort fra friksjon og luftmotstand.",
        sp: "Tegn en figur som viser kreftene på klossen.", forklar: true, poeng: 0.5, kap: KAP.to,
        punkter: [["Tyngden G = mg loddrett ned, normalkraften N vinkelrett ut fra skråplanet og snorkraften S langs skråplanet mot trinsa", 0.5]],
        losning: ["På klossen virker tyngden G = mg loddrett ned, normalkraften N vinkelrett ut fra skråplanet og snorkraften S langs skråplanet opp mot trinsa. N = mg cos α."] },
      { nr: "b2", sp: "Tegn en figur som viser kreftene på vogna.", forklar: true, poeng: 0.5, kap: KAP.to,
        punkter: [["Tyngden 2mg loddrett ned, normalkraften vinkelrett ut fra skråplanet og snorkraften S (like stor som på klossen) langs skråplanet mot trinsa", 0.5]],
        losning: ["På vogna virker tyngden G = 2mg loddrett ned, normalkraften N vinkelrett ut fra skråplanet og snorkraften S langs skråplanet opp mot trinsa. Snorkraften er like stor som på klossen (masseløs snor og trinse). N = 2mg cos β."] },
      { nr: "b3", sp: "Bestem et uttrykk for absoluttverdien til akselerasjonen til klossen og vogna.", forklar: true, poeng: 2.5, kap: KAP.to,
        punkter: [["Vogna går ned og klossen opp fordi 2mg sin β > mg sin α", 0.5], ["Newtons 2. lov for vogna: 2mg sin β − S = 2ma", 0.5], ["Newtons 2. lov for klossen: S − mg sin α = ma", 0.5], ["a = g(2 sin β − sin α)/3", 1]],
        losning: ["Tyngdekomponentene langs skråplanene er mg sin α for klossen og 2mg sin β for vogna. Siden β > α og vogna er tyngst, er 2mg sin β > mg sin α. Vogna går ned, og klossen går opp.", "Newtons 2. lov med positiv retning i bevegelsesretningen:", "Vogna: 2mg sin β − S = 2ma. Klossen: S − mg sin α = ma.", "Vi legger sammen og får 2mg sin β − mg sin α = 3ma, så a = g(2 sin β − sin α)/3."] },
      { nr: "c", figur: figC, ingress: "Et enkelt vannkraftverk består av et hjul med vannbegre. En vanntilførsel fyller begrene, noe som får hjulet til å rotere. Fire magneter er plassert på hjulet, med nord- og sørpolen vendt utover annenhver gang, som vist i figuren. Magnetene passerer en spole som holdes oppe av et stativ.",
        sp: "Hvordan kan økt vanntilførsel øke den maksimale induserte spenningen i spolen? Begrunn svaret ditt med Faradays induksjonslov.", forklar: true, poeng: 2, kap: KAP.ind,
        punkter: [["Faradays lov: ε = −N ΔΦ/Δt", 0.5], ["Fluksendringen når en magnet passerer, er den samme uansett fart", 0.5], ["Mer vann gir raskere rotasjon, så den samme fluksendringen skjer på kortere tid, og ε<sub>maks</sub> blir større", 1]],
        losning: ["Faradays induksjonslov: ε = −N · ΔΦ/Δt.", "Når en magnet passerer spolen, endres fluksen gjennom den. Polene vender utover annenhver gang, så fluksen skifter også retning. Størrelsen på fluksendringen er bestemt av magnetene og spolen og er den samme uansett fart.", "Med mer vann fylles begrene raskere, og hjulet roterer raskere. Magnetene passerer spolen på kortere tid Δt. Den samme fluksendringen på kortere tid gir større ΔΦ/Δt og dermed større maksimal indusert spenning. (Frekvensen til vekselspenningen øker også.)"] },
    ],
  }) });
})();

// Oppgave 3, 4 og 5
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, kode, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  const sub = (a, b) => `${a}<tspan baseline-shift="sub" font-size="10">${b}</tspan>`;
  const g = 9.81, rad = (v) => (v * Math.PI) / 180;
  // 3) Ball sparket fra ei brygge
  const v0 = 15, al = rad(30), h = 2.0;
  const t3 = (v0 * Math.sin(al) + Math.sqrt((v0 * Math.sin(al)) ** 2 + 2 * g * h)) / g;
  const vFlate = (x, y) => Math.sqrt((g * x * x) / (2 * Math.cos(al) ** 2 * (x * Math.tan(al) - y)));
  const brygge = (x1, y) => { let s = `<rect x="10" y="${y}" width="${x1 - 10}" height="26" fill="currentColor" fill-opacity=".3" stroke-width="1"/>`; for (let x = 16; x < x1; x += 22) s += `<rect x="${x}" y="${y + 26}" width="8" height="28" fill="currentColor" fill-opacity=".5" stroke="none"/>`; return s; };
  const fig3 = (() => {
    const X = (x) => 110 + x * 9, Y = (y) => 128 - y * 14;
    let d = ""; for (let i = 0; i <= 50; i++) { const t = (i / 50) * t3, x = v0 * Math.cos(al) * t, y = h + v0 * Math.sin(al) * t - 0.5 * g * t * t; d += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)} `; }
    let s = `<rect x="110" y="${Y(0)}" width="230" height="44" fill="currentColor" fill-opacity=".08" stroke="none"/>` + linje(110, Y(0), 340, Y(0), 'stroke-width="1"') + brygge(110, Y(h)) + `<path d="${d}" stroke-width="1.4" stroke-dasharray="5 4"/>` + kule(110, Y(h), 4) +
      pil(110, Y(h), 110 + 45 * Math.cos(al), Y(h) - 45 * Math.sin(al), 1.6) + txt(110 + 50 * Math.cos(al), Y(h) - 50 * Math.sin(al) - 6, sub("v", "0"), "middle", it) + stiplet(110, Y(h), 160, Y(h)) + `<path d="M135 ${Y(h)} A 25 25 0 0 0 ${110 + 25 * Math.cos(al)} ${Y(h) - 25 * Math.sin(al)}" stroke-width="1"/>` + txt(140, Y(h) - 7, "α", "start", it) +
      pil(118, (Y(h) + Y(0)) / 2, 118, Y(h) + 2, 1) + pil(118, (Y(h) + Y(0)) / 2, 118, Y(0) - 2, 1) + txt(124, (Y(h) + Y(0)) / 2, "h", "start", it);
    s += `<circle cx="96" cy="${Y(h) - 34}" r="4" stroke-width="1.4"/>` + linje(96, Y(h) - 30, 98, Y(h) - 14) + linje(98, Y(h) - 14, 92, Y(h)) + linje(98, Y(h) - 14, 106, Y(h) - 2) + linje(97, Y(h) - 24, 90, Y(h) - 18);
    return svg(350, 172, s, "Ei brygge med høyden h over vannflata. En person sparker en ball fra bryggekanten med startfarten v0 og utgangsvinkelen alfa over horisontalen. Banen er en parabel som ender i vannet.");
  })();
  const fig3c = (() => {
    const X = (x) => 110 + x * 9, Y = (y) => 100 - y * 18;
    let s = `<rect x="110" y="${Y(0)}" width="240" height="30" fill="currentColor" fill-opacity=".08" stroke="none"/>` + linje(110, Y(0), 350, Y(0), 'stroke-width="1"') + brygge(110, Y(2)) + kule(110, Y(2), 4) + pil(110, Y(2), 110 + 40 * Math.cos(al), Y(2) - 40 * Math.sin(al), 1.6) + txt(110 + 46 * Math.cos(al), Y(2) - 46 * Math.sin(al) - 6, sub("v", "0"), "middle", it) +
      `<rect x="${X(20)}" y="${Y(0.5)}" width="${X(23) - X(20)}" height="${Y(0) - Y(0.5)}" fill="currentColor" fill-opacity=".35" stroke-width="1"/>` + `<path d="M110 ${Y(2)} Q ${X(10)} ${Y(2) - 70} ${X(21.5)} ${Y(0.5)}" stroke-width="1.2" stroke-dasharray="5 4"/>` +
      pil(X(10), Y(0) + 14, 112, Y(0) + 14, 1) + pil(X(10), Y(0) + 14, X(20) - 2, Y(0) + 14, 1) + txt(X(10), Y(0) + 24, "20 m", "middle", sm) + pil(X(21.5), Y(0) + 14, X(20) + 2, Y(0) + 14, 1) + pil(X(21.5), Y(0) + 14, X(23) - 2, Y(0) + 14, 1) + txt(X(21.5), Y(0) + 26, "3,0 m", "middle", sm) +
      linje(X(23) + 4, Y(0.5), X(23) + 14, Y(0.5), 'stroke-width=".8"') + txt(X(23) + 16, (Y(0.5) + Y(0)) / 2, "0,50 m", "start", sm) + pil(118, (Y(2) + Y(0)) / 2, 118, Y(2) + 2, 1) + pil(118, (Y(2) + Y(0)) / 2, 118, Y(0) - 2, 1) + txt(124, (Y(2) + Y(0)) / 2, "2,0 m", "start", sm);
    return svg(410, 140, s, "Ballen sparkes fra bryggekanten 2,0 m over vannet. En flåte som er 3,0 m lang og stikker 0,50 m opp av vannet, ligger 20 m fra bryggekanten. Banen ender midt på flåten.");
  })();
  udir("h2024", 3, { del: 2, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["kast"] }, { tittel: "Ball fra ei brygge", lag: () => ({
    tekst: "Se bort fra luftmotstand i hele oppgaven.<br>En ball sparkes på skrå ut fra kanten av ei brygge. Brygga har en høyde <i>h</i> = 2,0 m over vannflata. Startfarten til ballen <i>v</i><sub>0</sub> = 15 m/s, og utgangsvinkelen α = 30°.", figur: fig3,
    deler: [
      { nr: "a", sp: "Vis at det tar 1,8 s fra ballen sparkes og til den treffer vannet.", forklar: true, poeng: 1.5, kap: KAP.to,
        punkter: [["Loddrett: y = h + v₀ sin α · t − ½gt² med y = 0 i vannflata", 0.5], ["Andregradslikningen 4,905t² − 7,5t − 2,0 = 0", 0.5], ["Den positive løsningen t = 1,76 s ≈ 1,8 s", 0.5]],
        losning: ["Vi legger origo i vannflata rett under bryggekanten. Loddrett: y = h + v₀ sin α · t − ½gt² = 2,0 + 7,5t − 4,905t².", "Ballen treffer vannet når y = 0: 4,905t² − 7,5t − 2,0 = 0.", "t = (7,5 + √(7,5² + 4 · 4,905 · 2,0)) / (2 · 4,905) s = 1,76 s ≈ 1,8 s."] },
      { nr: "b", sp: "Hvor langt fra bryggekanten målt horisontalt treffer ballen vannet?", symbol: "x", svar: v0 * Math.cos(al) * t3, enhet: "m", sif: 2, poeng: 1, kap: KAP.to,
        losning: ["Vannrett er farten konstant: x = v₀ cos α · t = 15 m/s · cos 30° · 1,76 s = 23 m."],
        feil: [[v0 * t3, "Bare den vannrette komponenten v₀ cos α gir vannrett forflytning."]] },
      { nr: "c", figur: fig3c, ingress: "Uti vannet ligger en flåte. Flåten har høyde 0,50 m over vannoverflata. Lengden av flåten er 3,0 m. Flåten ligger 20 m fra bryggekanten. Ballen sparkes på nytt med samme utgangsvinkel fra bryggekanten.",
        sp: "Bestem farten ballen må ha for å treffe midt på flåten.", symbol: "v<sub>0</sub>", svar: vFlate(21.5, -1.5), enhet: "m/s", sif: 2, poeng: 2.5, kap: KAP.to,
        losning: ["Midt på flåten er x = 20 m + 1,5 m = 21,5 m, og høyden er 0,50 m over vannet, altså y = −1,5 m i forhold til bryggekanten.", "Med origo i bryggekanten: x = v₀ cos α · t og y = v₀ sin α · t − ½gt². Vi setter t = x/(v₀ cos α) inn i y og får banelikningen y = x tan α − gx²/(2v₀² cos² α).", "v₀ = √(gx² / (2 cos² α (x tan α − y))) = √(9,81 · 21,5² / (2 cos² 30° · (21,5 tan 30° + 1,5))) m/s = 14,7 m/s ≈ 15 m/s."],
        feil: [[vFlate(20, -1.5), "Ballen skal treffe midt på flåten: x = 20 m + 1,5 m = 21,5 m."], [vFlate(21.5, 0.5), "Flåten er 0,50 m over vannet, altså 1,5 m under bryggekanten: y = −1,5 m."]] },
    ],
  }) });

  // 4) Luna-25
  const G = 6.67e-11, M = 7.35e22, R = 1737e3, r0 = R + 900e3;
  const v900 = Math.sqrt(2000 ** 2 - 2 * G * M * (1 / R - 1 / r0));
  const fall = (v) => { let r = r0, t = 0; const dt = 0.001; while (r > R) { v += ((G * M) / r ** 2) * dt; r -= v * dt; t += dt; } return t; };
  const fig4 = svg(225, 120, `<circle cx="80" cy="65" r="50" fill="currentColor" fill-opacity=".18"/>` + txt(80, 65, "Månen", "middle", sm) + `<rect x="140" y="20" width="10" height="6" fill="currentColor" transform="rotate(30 145 23)"/>` + pil(160, 6, 140, 18, 1.2) + txt(164, 6, "2000 m/s", "start", sm),
    "Månen og romsonden Luna-25 like før nedslaget, med farten 2000 m/s inn mot overflata.");
  udir("h2024", 4, { del: 2, kap: [KAP.grav], typer: ["regning", "forklaring", "programmering"], temaer: ["gravitasjonsenergi", "satellitter", "gravitasjonsloven"] }, { tittel: "Romsonden Luna-25", lag: () => ({
    tekst: "I august 2023 kolliderte romsonden Luna-25 med månen. Anta at romsonden hadde en masse på 30,0 kg og en fart på 2000 m/s da den kolliderte, og at den kun var påvirket av gravitasjonsfeltet fra månen.", figur: fig4,
    deler: [
      { nr: "a", sp: "Vis at farten til romsonden var 1,44 km/s da den var 900 km unna månens overflate.", forklar: true, poeng: 1.5, kap: KAP.grav,
        punkter: [["Mekanisk energi er bevart: ½mv² − γmM/r = ½mv<sub>s</sub>² − γmM/R", 0.5], ["r = R + 900 km = 2,637 · 10⁶ m", 0.5], ["v = √(v<sub>s</sub>² − 2γM(1/R − 1/r)) = 1,44 · 10³ m/s", 0.5]],
        losning: ["Bare gravitasjonskraften virker, så den mekaniske energien er bevart: ½mv² − γmM/r = ½mv<sub>s</sub>² − γmM/R, der v<sub>s</sub> = 2000 m/s er farten ved nedslaget.", "r = R + 900 km = 1737 km + 900 km = 2,637 · 10⁶ m.", "v = √(v<sub>s</sub>² − 2γM(1/R − 1/r)) = √(2000² − 2 · 6,67 · 10⁻¹¹ · 7,35 · 10²² · (1/1,737 · 10⁶ − 1/2,637 · 10⁶)) m/s = 1,44 · 10³ m/s = 1,44 km/s."] },
      { nr: "b", ingress: "Vi antar at romsonden falt rettlinjet mot månen." + kode(["r =", "v =", "t =", "dt = 0.001", "", "while      :", "    a =", "    v =", "    r =", "    t = t + dt", "print( )"]),
        sp: "Hvor lang tid tok det fra romsonden var 900 km unna overflata, til den traff månen? Du kan ta utgangspunkt i koden.", symbol: "t", svar: fall(v900), enhet: "s", sif: 3, poeng: 2.5, kap: KAP.grav,
        losning: ["Vi lar r være avstanden til sentrum av månen og regner farten positiv mot månen. Akselerasjonen er a = γM/r² mot månen.", kode(["gamma = 6.67E-11", "M = 7.35E22", "R = 1737E3", "", "r = R + 900E3", "v = 1440", "t = 0", "dt = 0.001", "", "while r > R:", "    a = gamma*M/r**2", "    v = v + a*dt", "    r = r - v*dt", "    t = t + dt", "print(t, v)"]), "Programmet gir t = 535 s (omtrent 8,9 min), og sluttfarten blir 2000 m/s, som stemmer med oppgaveteksten."],
        feil: [[900e3 / 2000, "Farten er ikke konstant 2000 m/s. Romsonden akselererer fra 1,44 km/s."], [900e3 / v900, "Farten er ikke konstant. Romsonden akselererer mot månen."]] },
      { nr: "c", ingress: "En annen romsonde går i en sirkelbane 900 km over overflata til månen.", sp: "Hvor stor er rundetiden til denne romsonden?", symbol: "T", svar: 2 * Math.PI * Math.sqrt(r0 ** 3 / (G * M)), enhet: "s", sif: 2, poeng: 2, kap: KAP.grav,
        losning: ["Gravitasjonskraften er sentripetalkraften: γmM/r² = m · 4π²r/T².", "T = 2π√(r³/(γM)) = 2π√((2,637 · 10⁶)³ / (6,67 · 10⁻¹¹ · 7,35 · 10²²)) s = 1,2 · 10⁴ s (omtrent 3,4 h)."],
        feil: [[2 * Math.PI * Math.sqrt(900e3 ** 3 / (G * M)), "Radien i banen måles fra sentrum av månen: r = R + 900 km."]] },
    ],
  }) });

  // 5) Tankeeksperiment med lysfart 300 m/s
  const c5 = 300, vt = 280 / 3.6, gam = 1 / Math.sqrt(1 - (vt / c5) ** 2);
  const fig5 = svg(340, 120, `<rect x="10" y="30" width="170" height="50" rx="14" fill="currentColor" fill-opacity=".2" stroke-width="1.4"/>` + [20, 62, 104].map((x) => `<rect x="${x}" y="40" width="34" height="20" rx="4" stroke-width="1"/>`).join("") + `<circle cx="120" cy="45" r="3" stroke-width="1"/>` + linje(120, 48, 120, 56, 'stroke-width="1"') + txt(120, 70, "Mikkel", "middle", 'font-size="10"') +
    `<circle cx="40" cy="86" r="6" fill="currentColor"/><circle cx="56" cy="86" r="6" fill="currentColor"/><circle cx="140" cy="86" r="6" fill="currentColor"/><circle cx="156" cy="86" r="6" fill="currentColor"/>` + pil(40, 18, 100, 18, 1.2) + txt(40, 8, "280 km/h", "start", 'font-size="11"') +
    `<rect x="150" y="80" width="180" height="16" fill="currentColor" fill-opacity=".45" stroke="none"/>` + linje(0, 100, 340, 100, 'stroke-width="1.4"') + `<circle cx="270" cy="50" r="4" stroke-width="1.2"/>` + linje(270, 54, 270, 68) + linje(270, 68, 265, 80) + linje(270, 68, 275, 80) + linje(270, 58, 262, 58) + kule(260, 58, 3) + txt(274, 40, "Nils", "start", 'font-size="11"') + txt(330, 112, "Perrong", "end", 'font-size="11"'),
    "Et tog kjører mot høyre med 280 km/h forbi en perrong. Mikkel sitter i toget. Nils står på perrongen og holder en ball ut fra seg.");
  const ellipse = svg(240, 140, `<ellipse cx="100" cy="72" rx="${(48 / gam).toFixed(1)}" ry="48" stroke-width="1.6"/>` + pil(100, 132, 100 - 48 / gam, 132, 1) + pil(100, 132, 100 + 48 / gam, 132, 1) + txt(160, 132, "15,4 cm", "start", sm) + pil(170, 72, 170, 24, 1) + pil(170, 72, 170, 120, 1) + txt(176, 72, "15,9 cm", "start", sm) + pil(10, 10, 50, 10, 1.2) + txt(10, 22, "relativ bevegelse", "start", 'font-size="10"'),
    "Ballen sett fra Mikkel: en ellipse som er 15,4 cm bred i fartsretningen og 15,9 cm høy.");
  udir("h2024", 5, { del: 2, kap: [KAP.rel], typer: ["regning", "forklaring"], temaer: ["tid-og-lengde"] }, { tittel: "Tog og ball med lysfart 300 m/s", lag: () => ({
    tekst: "I et tankeeksperiment er lysfarten 300 m/s, og ikke 3,00 · 10⁸ m/s.<br>Et tog kjører med en konstant rettlinjet fart på 280 km/h forbi en perrong. Mikkel er i toget, og Nils står på perrongen. Nils slipper en kuleformet ball idet Mikkel passerer. Nils måler at falltiden er 1,00 s, og at ballens diameter er 15,9 cm.", figur: fig5,
    deler: [
      { nr: "a", sp: "Vil Mikkel måle en lengre eller kortere falltid enn Nils?", forklar: true, poeng: 1, kap: KAP.rel,
        punkter: [["Start og landing skjer på samme sted for Nils, så Nils måler egentida", 0.5], ["Mikkel beveger seg i forhold til Nils og måler en forlenget tid: lengre falltid", 0.5]],
        losning: ["Ballen slippes og lander på samme sted i Nils' system (rett ved Nils), så Nils måler egentida t₀.", "Mikkel beveger seg i forhold til dette systemet og måler en forlenget tid t = γt₀. Mikkel måler lengre falltid."] },
      { nr: "b", sp: "Hvor lang falltid vil Mikkel måle?", symbol: "t", svar: gam, enhet: "s", sif: 3, poeng: 1.5, kap: KAP.rel,
        losning: ["v = 280 km/h = 77,8 m/s, så v/c = 77,8/300 = 0,259.", "γ = 1/√(1 − 0,259²) = 1,035.", "t = γt₀ = 1,035 · 1,00 s = 1,04 s."],
        feil: [[1 / gam, "Mikkel måler forlenget tid: t = γt₀, ikke t₀/γ."]] },
      { nr: "c", sp: "Tegn en skisse av hvordan ballen ser ut for Mikkel idet Mikkel passerer Nils. Bestem aktuelle lengdemål.", forklar: true, poeng: 2.5, kap: KAP.rel,
        punkter: [["Bare lengder langs fartsretningen trekker seg sammen: ballen blir en ellipse som er smalest i fartsretningen", 1], ["Diameteren i fartsretningen: 15,9 cm / 1,035 = 15,4 cm", 1], ["Diameteren på tvers av fartsretningen er uendret, 15,9 cm", 0.5]],
        losning: ["Lengdekontraksjonen gjelder bare langs den relative bevegelsen. For Mikkel er ballen flattrykt i fartsretningen (sett fra siden en ellipse).", "I fartsretningen: d = d₀/γ = 15,9 cm / 1,035 = 15,4 cm. På tvers: 15,9 cm.", ellipse] },
    ],
  }) });
})();

// Oppgave 6 og 7
(function () {
  "use strict";
  const U = OPPG_UDIR, { KAP, tabell, linje, svg, txt, pil, kule, stiplet, udir } = U;
  const it = 'font-style="italic"', sm = 'font-size="12"';
  // 6) Fotoelektrisk effekt og uskarphet
  const h = 6.63e-34, c = 3.0e8, lam = 245e-9, Ek = 1.18e-19, Ef = (h * c) / lam, dy = 12e-9;
  const fig6b = svg(220, 130, `<rect x="40" y="10" width="140" height="70" rx="8" fill="currentColor" fill-opacity=".08" stroke-width="1.4"/>` + `<rect x="62" y="28" width="6" height="36" fill="currentColor" fill-opacity=".6" transform="rotate(-20 65 46)"/>` + linje(160, 28, 160, 64, 'stroke-width="3"') +
    `<path d="M120 4 Q 112 12 104 14 Q 96 18 88 24" stroke-width="1"/>` + pil(96, 18, 78, 34, 1) + txt(126, 6, "lys", "start", 'font-size="11"') +
    linje(40, 46, 14, 46) + linje(14, 46, 14, 110) + `<circle cx="14" cy="70" r="9" fill="var(--flate, white)" stroke-width="1.2"/>` + txt(14, 71, "A", "middle", 'font-size="11"') + linje(14, 110, 100, 110) + linje(100, 102, 100, 118, 'stroke-width="1.4"') + linje(106, 105, 106, 115, 'stroke-width="2.4"') + linje(106, 110, 200, 110) + linje(200, 110, 200, 46) + linje(200, 46, 160, 46) + txt(94, 100, "+", "middle", sm) + txt(114, 100, "−", "middle", sm) + txt(103, 126, "U", "middle", it),
    "En glasskolbe med en metallplate til venstre som blir belyst, og en metallplate til høyre. Platene er koblet sammen i en krets med et amperemeter A og en variabel spenningskilde U. Plusspolen er på siden mot den belyste plata.");
  const spalte = (x, y0) => `<rect x="${x}" y="${y0 - 50}" width="6" height="44" fill="currentColor" fill-opacity=".55" stroke="none"/><rect x="${x}" y="${y0 + 6}" width="6" height="44" fill="currentColor" fill-opacity=".55" stroke="none"/>`;
  const fig6c = svg(200, 120, spalte(120, 60) + kule(30, 60, 4) + pil(36, 60, 80, 60, 1.2) + txt(30, 46, "Elektron", "start", 'font-size="11"') + linje(128, 54, 138, 54, 'stroke-width=".8"') + linje(128, 66, 138, 66, 'stroke-width=".8"') + pil(134, 60, 134, 54, 0.8) + pil(134, 60, 134, 66, 0.8) + txt(142, 61, "12 nm", "start", 'font-size="11"') +
    pil(170, 30, 170, 10, 1) + pil(170, 30, 190, 30, 1) + txt(166, 10, "y", "end", it) + txt(190, 40, "x", "middle", it),
    "Et elektron beveger seg i x-retning mot en spalte med åpningen 12 nm i y-retning.");
  const fig6d = svg(260, 120, spalte(110, 60) + spalte(190, 60) + kule(30, 60, 4) + pil(36, 60, 80, 60, 1.2) + txt(30, 46, "Elektron", "start", 'font-size="11"') + txt(204, 61, "12 nm", "start", 'font-size="11"') + linje(198, 54, 202, 54, 'stroke-width=".8"') + linje(198, 66, 202, 66, 'stroke-width=".8"') +
    pil(240, 30, 240, 10, 1) + pil(240, 30, 258, 30, 1) + txt(236, 10, "y", "end", it),
    "To like spalter med åpning 12 nm står etter hverandre på linje. Elektronet kommer inn fra venstre i x-retning.");
  udir("h2024", 6, { del: 2, kap: [KAP.kvant], typer: ["regning", "forklaring"], temaer: ["fotoelektrisk-effekt", "uskarphet"] }, { tittel: "Fotoelektrisk effekt og uskarphet", lag: () => ({
    tekst: "Fotoner med en bølgelengde på 245 nm treffer en metalloverflate. Elektroner frigjøres og får en maksimal kinetisk energi på 1,18 · 10⁻¹⁹ J.",
    deler: [
      { nr: "a", sp: "Bestem det fotoelektriske frigjøringsarbeidet fra metalloverflata.", symbol: "W", svar: Ef - Ek, enhet: "J", sif: 3, poeng: 1.5, kap: KAP.kvant,
        losning: ["Energien til et foton: E = hc/λ = 6,63 · 10⁻³⁴ J s · 3,00 · 10⁸ m/s / 245 · 10⁻⁹ m = 8,12 · 10⁻¹⁹ J.", "Einsteins likning: E = W + E<sub>k,maks</sub>, så W = 8,12 · 10⁻¹⁹ J − 1,18 · 10⁻¹⁹ J = 6,94 · 10⁻¹⁹ J (4,34 eV)."],
        feil: [[Ef, "Det er energien til fotonet. Trekk fra den kinetiske energien: W = hf − E<sub>k,maks</sub>."], [Ef + Ek, "Fotonenergien fordeles på løsrivningsarbeidet og den kinetiske energien: W = hf − E<sub>k,maks</sub>."]] },
      { nr: "b", figur: fig6b, ingress: "Figuren viser en krets hvor fotoner treffer en metalloverflate. Kretsen består også av en variabel spenningskilde og et amperemeter.",
        sp: "Ta utgangspunkt i figuren for å forklare hvordan vi kan beregne den maksimale kinetiske energien til elektronene som frigjøres fra metalloverflata.", forklar: true, poeng: 1.5, kap: KAP.kvant,
        punkter: [["Lyset slår løs elektroner fra den belyste plata, og de som når den andre plata, gir en strøm i amperemeteret", 0.5], ["Spenningen bremser elektronene. Vi øker den til strømmen akkurat blir null (stoppespenningen U₀)", 0.5], ["Da når ikke engang de raskeste elektronene fram: E<sub>k,maks</sub> = eU₀", 0.5]],
        losning: ["Fotonene slår løs elektroner fra den belyste plata. Elektronene som når fram til plata til høyre, gir en strøm som amperemeteret måler.", "Spenningskilden er koblet slik at plata til høyre er negativ i forhold til den belyste plata. Det elektriske feltet mellom platene bremser elektronene.", "Vi øker spenningen gradvis. Strømmen avtar fordi flere elektroner stoppes. Ved stoppespenningen U₀ når ikke engang de raskeste elektronene fram, og strømmen blir null.", "Da er arbeidet feltet gjør på de raskeste elektronene, lik den kinetiske energien deres: E<sub>k,maks</sub> = eU₀."] },
      { nr: "c", figur: fig6c, ingress: "Den variable spenningskilden blir skrudd av. Noen av elektronene som frigjøres, går gjennom en spalteåpning i metallplata til høyre i kretsen. Elektronene beveger seg i <i>x</i>-retning, og spalten har en åpning på 12 nm i <i>y</i>-retning. Anta at posisjonen til elektronene som går gjennom spalten, har en uskarphet på 12 nm i <i>y</i>-retning.",
        sp: "Bestem den minste mulige uskarpheten til elektronenes bevegelsesmengde i <i>y</i>-retning.", symbol: "Δp<sub>y</sub>", svar: h / (4 * Math.PI * dy), enhet: "kg m/s", sif: 2, poeng: 1.5, kap: KAP.kvant,
        losning: ["Uskarphetsrelasjonen: Δy · Δp<sub>y</sub> ≥ h/(4π).", "Δp<sub>y</sub> ≥ h/(4πΔy) = 6,63 · 10⁻³⁴ J s / (4π · 12 · 10⁻⁹ m) = 4,4 · 10⁻²⁷ kg m/s."],
        feil: [[h / dy, "Uskarphetsrelasjonen er ΔyΔp ≥ h/(4π)."], [h / (2 * Math.PI * dy), "Uskarphetsrelasjonen er ΔyΔp ≥ h/(4π)."]] },
      { nr: "d", figur: fig6d, ingress: "En annen spalte, med like stor åpning, plasseres på linje bak den første spalten.",
        sp: "Ta utgangspunkt i at elektroner er kvantepartikler for å forklare at et elektron som går gjennom den første spalten, ikke nødvendigvis går gjennom den andre spalten.", forklar: true, poeng: 1.5, kap: KAP.kvant,
        punkter: [["I spalten er posisjonen i y-retning bestemt med uskarphet 12 nm. Da er bevegelsesmengden i y-retning usikker (Δp<sub>y</sub> ≥ 4,4 · 10⁻²⁷ kg m/s)", 0.5], ["Bølgefunksjonen sprer seg derfor ut i y-retning bak spalten (diffraksjon)", 0.5], ["Ved den andre spalten er sannsynlighetsfordelingen bredere enn åpningen, så vi kan bare beregne en sannsynlighet for at elektronet går gjennom", 0.5]],
        losning: ["Elektronet beskrives av en bølgefunksjon. Når det går gjennom den første spalten, er posisjonen i y-retning bestemt med en uskarphet på 12 nm.", "Etter uskarphetsrelasjonen har elektronet da en uskarphet Δp<sub>y</sub> ≥ 4,4 · 10⁻²⁷ kg m/s i bevegelsesmengden på tvers. Selv om det kom inn langs x-aksen, vet vi ikke lenger at p<sub>y</sub> = 0.", "Bølgefunksjonen sprer seg derfor ut i y-retning bak spalten (diffraksjon). Ved den andre spalten er sannsynlighetsfordelingen bredere enn åpningen, og det er en viss sannsynlighet for at elektronet treffer plata ved siden av. Vi kan bare beregne sannsynligheten for at det går gjennom."] },
    ],
  }) });

  // 7) Stavmagnet gjennom en spole. Punktene er lest av grafen i eksamenssettet.
  const ems = [0, 0.01, 0.02, 0.02, 0.04, 0.04, 0.06, 0.08, 0.11, 0.15, 0.2, 0.25, 0.25, 0.31, 0.37, 0.43, 0.48, 0.5, 0.5, 0.5, 0.45, 0.39, 0.3, 0.18, 0.03, -0.15, -0.15, -0.4, -0.65, -0.85, -0.89, -0.82, -0.65, -0.65, -0.37, -0.19, -0.09, -0.05, -0.03, -0.02, -0.01, -0.01, -0.01];
  const fig7 = svg(200, 140, `<rect x="56" y="6" width="12" height="40" fill="currentColor" fill-opacity=".15" stroke-width="1"/><rect x="56" y="26" width="12" height="20" fill="currentColor" fill-opacity=".55" stroke="none"/>` + txt(74, 16, "S", "start", 'font-size="10"') + txt(74, 38, "N", "start", 'font-size="10"') +
    [0, 1, 2, 3, 4, 5, 6].map((k) => `<ellipse cx="62" cy="${74 + k * 8}" rx="18" ry="4" stroke-width="1.4"/>`).join("") + `<path d="M80 74 Q 110 60 140 80 M80 122 Q 110 136 140 110" stroke-width="1"/>` + `<rect x="134" y="70" width="44" height="50" rx="4" fill="currentColor" fill-opacity=".1" stroke-width="1.2"/>` + txt(156, 90, "V", "middle", sm),
    "En stavmagnet holdes over en loddrett spole med nordpolen ned. Spolen er koblet til en datalogger som måler spenningen.");
  const graf7 = (() => {
    const X = (t) => 50 + t * 1300, Y = (e) => 80 - e * 100;
    let s = "";
    for (let k = 0; k <= 11; k++) { const t = k * 0.02; s += linje(X(t), Y(0.55), X(t), Y(-0.95), 'stroke-width=".5" stroke-opacity=".3"') + (k % 2 === 0 && k ? txt(X(t), Y(0) + 11, (Math.round(t * 100) / 100).toString().replace(".", ","), "middle", 'font-size="9"') : ""); }
    for (const e of [0.4, 0.2, 0, -0.2, -0.4, -0.6, -0.8]) s += linje(X(0), Y(e), X(0.22), Y(e), 'stroke-width=".5" stroke-opacity=".3"') + txt(X(0) - 5, Y(e), e.toFixed(1).replace(".", ",").replace("-", "−"), "end", 'font-size="10"');
    s += pil(X(0), Y(0), X(0.235), Y(0), 1.2) + pil(X(0), Y(-0.95), X(0), Y(0.6), 1.2) + txt(X(0) + 6, Y(0.6), "ε / V", "start", 'font-size="11" font-style="italic"') + txt(X(0.235), Y(0) - 10, "t / s", "end", 'font-size="11" font-style="italic"');
    s += `<path d="${ems.map((e, i) => `${i ? "L" : "M"}${X(i * 0.005).toFixed(1)} ${Y(e).toFixed(1)}`).join(" ")}" stroke-width="1.2"/>` + ems.map((e, i) => `<circle cx="${X(i * 0.005).toFixed(1)}" cy="${Y(e).toFixed(1)}" r="2" fill="currentColor" stroke="none"/>`).join("");
    return svg(370, 185, s, "Den induserte spenningen ε som funksjon av tida, målt hvert 0,005 s. Spenningen øker fra 0 til en positiv topp på omtrent 0,50 V ved t = 0,085–0,095 s, går gjennom null ved t ≈ 0,12 s, har en negativ bunn på omtrent −0,89 V ved t = 0,15 s og er tilbake ved omtrent null ved t ≈ 0,20 s.");
  })();
  const data7 = [[0.12, 0.22], [0.11, 0.24], [0.1, 0.27], [0.088, 0.3], [0.084, 0.33], [0.075, 0.37], [0.072, 0.38], [0.069, 0.4]];
  const fmt = (x) => String(x).replace(".", ",");
  udir("h2024", 7, { del: 2, kap: [KAP.ind], typer: ["regning", "forklaring", "data"], temaer: ["induksjon"] }, { tittel: "Stavmagnet gjennom en spole", lag: () => ({
    tekst: "En stavmagnet slippes fra ro, med nordpolen ned, gjennom en spole.", figur: fig7,
    deler: [
      { nr: "a1", sp: "Hvilken retning har det induserte magnetfeltet inne i spolen når staven faller mot spolen?", forklar: true, poeng: 0.5, kap: KAP.ind,
        punkter: [["Fluksen nedover gjennom spolen øker, så det induserte feltet peker oppover (Lenz' lov)", 0.5]],
        losning: ["Feltlinjene går ut fra nordpolen, nedover gjennom spolen. Når magneten nærmer seg, øker fluksen nedover. Etter Lenz' lov motvirker det induserte feltet økningen, så det peker oppover inne i spolen."] },
      { nr: "a2", sp: "Hvilken retning har det induserte magnetfeltet inne i spolen når staven forlater spolen?", forklar: true, poeng: 0.5, kap: KAP.ind,
        punkter: [["Fluksen nedover minker, så det induserte feltet peker nedover", 0.5]],
        losning: ["Når magneten forlater spolen, minker fluksen nedover. Det induserte feltet motvirker minkingen og peker nedover inne i spolen."] },
      { nr: "b", ingress: "Noen elever gjør et forsøk der de bruker en datalogger til å måle den induserte spenningen ε (ems) over spolen når magneten faller gjennom spolen. Grafen viser resultatene av dette forsøket." + graf7,
        sp: "Hvorfor er absoluttverdien av den maksimale emsen mindre når magneten kommer inn i spolen, enn når magneten forlater spolen?", forklar: true, poeng: 1.5, kap: KAP.ind,
        punkter: [["Magneten akselererer og har større fart når den forlater spolen", 0.5], ["Fluksendringen er omtrent like stor, men skjer på kortere tid", 0.5], ["ε = −NΔΦ/Δt blir derfor størst når magneten forlater spolen", 0.5]],
        losning: ["Magneten faller med økende fart. Den har større fart når den forlater spolen enn når den kommer inn.", "Fluksendringen er omtrent like stor på vei inn og på vei ut, men den skjer på kortere tid når magneten forlater spolen.", "Etter Faradays lov, ε = −N · ΔΦ/Δt, blir emsen da størst på vei ut."] },
      { nr: "c", ingress: "Ut fra grafen har elevene funnet at absoluttverdien av den gjennomsnittlige emsen ε̄ når magneten kommer inn i spolen, er 0,23 V, og at absoluttverdien av den gjennomsnittlige emsen når magneten forlater spolen, er 0,31 V. Spolen har 600 vindinger.",
        sp: "Bruk Faradays induksjonslov til å bestemme absoluttverdien av endringen i magnetisk fluks i intervallet 0 &lt; <i>t</i> &lt; 0,12 s.", symbol: "|ΔΦ|", svar: (0.23 * 0.12) / 600, enhet: "Wb", sif: 2, poeng: 1, kap: KAP.ind,
        losning: ["Faradays lov med middelverdier: |ε̄| = N|ΔΦ|/Δt, så |ΔΦ| = ε̄Δt/N.", "|ΔΦ| = 0,23 V · 0,12 s / 600 = 4,6 · 10⁻⁵ Wb."],
        feil: [[0.23 * 0.12, "Spolen har 600 vindinger: ε = NΔΦ/Δt."]] },
      { nr: "c", sp: "Bestem absoluttverdien av endringen i magnetisk fluks i intervallet 0,12 s &lt; <i>t</i> &lt; 0,21 s. Kommenter svaret.", forklar: true, poeng: 1.5, kap: KAP.ind,
        punkter: [["|ΔΦ| = 0,31 V · 0,09 s / 600 ≈ 4,7 · 10⁻⁵ Wb", 0.5], ["De to fluksendringene er omtrent like store", 0.5], ["Fluksen øker fra null til en største verdi på vei inn og minker tilbake til null på vei ut, så endringene skal være like store (med motsatt fortegn)", 0.5]],
        losning: ["|ΔΦ| = 0,31 V · 0,09 s / 600 = 4,65 · 10⁻⁵ Wb ≈ 4,7 · 10⁻⁵ Wb.", "Fluksendringene er (innenfor måleusikkerheten) like store. Det er som forventet: på vei inn øker fluksen fra null til en største verdi, og på vei ut minker den fra den samme verdien til null igjen. Emsen har motsatt fortegn i de to intervallene, og arealet under grafen er omtrent like stort over og under tidsaksen."] },
      { nr: "d", ingress: "Elevene gjentar forsøket med en ny magnet. De slipper magneten fra ulike høyder gjennom den samme spolen. De måler den gjennomsnittlige emsen ε̄ i tidsintervallet Δ<i>t</i> når magneten kommer inn i spolen. Anta at usikkerheten i tiden Δ<i>t</i> er 5 % og usikkerheten i ε̄ er 1 %." + tabell(["Forsøk", "Δ<i>t</i> / s", "ε̄ / V"], data7.map(([t, e], i) => [i + 1, fmt(t), fmt(e)])),
        sp: "Vurder om måleresultatene er i samsvar med Faradays induksjonslov.", forklar: true, poeng: 3, kap: KAP.ind,
        punkter: [["Faradays lov: ε̄Δt = NΔΦ. Samme magnet og spole gir samme ΔΦ, så ε̄Δt skal være konstant (ε̄ proporsjonal med 1/Δt)", 1], ["Regner ut ε̄Δt for alle forsøkene: 0,0264–0,0278 V s (eller plotter ε̄ mot 1/Δt og får en rett linje gjennom origo)", 1], ["Usikkerheten i produktet er 5 % + 1 % = 6 %, omtrent 0,0016 V s. Alle avvikene fra middelverdien 0,0271 V s er mindre enn dette, så målingene er i samsvar med loven", 1]],
        losning: ["Faradays lov gir ε̄Δt = NΔΦ. Det er den samme magneten og spolen hver gang, så ΔΦ er den samme, og produktet ε̄Δt skal være konstant. Det betyr at ε̄ skal være proporsjonal med 1/Δt.",
          tabell(["Forsøk", "Δ<i>t</i> / s", "ε̄ / V", "ε̄Δ<i>t</i> / V s"], data7.map(([t, e], i) => [i + 1, fmt(t), fmt(e), (t * e).toFixed(4).replace(".", ",")])),
          "Produktene ligger mellom 0,0264 V s og 0,0278 V s, med middelverdi omtrent 0,0271 V s.", "Den relative usikkerheten i produktet er 5 % + 1 % = 6 %, altså omtrent 0,0016 V s. Alle avvikene fra middelverdien er mindre enn dette. (En graf av ε̄ mot 1/Δt gir en rett linje gjennom origo innenfor usikkerheten.)", "Måleresultatene er i samsvar med Faradays induksjonslov. Fluksendringen blir ΔΦ ≈ 0,0271 V s / 600 = 4,5 · 10⁻⁵ Wb."] },
    ],
  }) });
})();
