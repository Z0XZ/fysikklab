// Eksamensoppgaver i Fysikk 2 (fysikklab.no/oppgaver/eksamen). Se js/oppgaver/motor.js.
//
// Oppgavene er skrevet for fysikklab.no og er ikke kopier av eksamenssett. De er sammensatte som på eksamen:
// flere deloppgaver, gjerne fra flere kapitler, med forsøksdata, programmering og forklar/drøft.
// Hver mal har eksamen: { del, kap, typer, temaer }:
//   del     1 (uten hjelpemidler, enkle tall) eller 2 (med hjelpemidler)
//   kap     kapitlene oppgaven bruker, med navnene fra oppgavegeneratoren
//   typer   regning, forklaring, data, programmering (brukes i filteret på oversikten)
//   temaer  temaer i oppgavegeneratoren der eleven kan øve mer
// Hver del har poeng. En del kan ha kap (kapittelet poengene telles i) og ingress (tekst før deloppgaven).
// IKKE endre id-en til en oppgave som er i bruk. Lenker til eksamenssett inneholder id-ene.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const FIG = OPPG_FIGUR, { svg, tekst: txt, pil, kule } = FIG.deler;
  const RAD = Math.PI / 180, sin = (v) => Math.sin(v * RAD), cos = (v) => Math.cos(v * RAD), grader = (x) => x / RAD;
  const JORDA = { M: 5.97e24, R: 6.37e6 };
  const KAP = {
    to: "Bevegelse i to dimensjoner", sirkel: "Sirkelbevegelse", grav: "Gravitasjon", rel: "Spesiell relativitetsteori",
    el: "Elektriske felt", mag: "Magnetiske felt", ind: "Elektromagnetisk induksjon", kvant: "Kvantefysikk",
  };
  const kode = (linjer) => `<pre class="opg-kode"><code>${linjer.join("\n")}</code></pre>`;
  // En tabell med forsøksdata. rader: [[overskrift, verdi, verdi, ...], ...]
  const tabell = (rader) => `<table class="opg-data"><tbody>${rader.map(([h, ...v]) => `<tr><th scope="row">${h}</th>${v.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  // Lineær regresjon: [stigningstall, konstantledd], og stigningstall for en linje gjennom origo
  function regresjon(xs, ys) {
    const n = xs.length, sx = xs.reduce((a, b) => a + b, 0), sy = ys.reduce((a, b) => a + b, 0);
    const sxx = xs.reduce((a, x) => a + x * x, 0), sxy = xs.reduce((a, x, i) => a + x * ys[i], 0);
    const a = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { a, b: (sy - a * sx) / n, a0: sxy / sxx };
  }
  // Fast «støy» i måledata, laget med trekkeren, så samme frø gir samme data
  const stoy = (r, rel) => 1 + rel * (2 * r.tilf() - 1);

  // ======================================================================
  // Del 2: lengre, sammensatte oppgaver
  // ======================================================================

  mal({ id: "x2-kast-tak", tittel: "Ball kastet fra et tak", eksamen: { del: 2, kap: [KAP.to], typer: ["regning", "programmering", "forklaring"], temaer: ["kast", "bevegelsesvektorer"] }, lag(r, K) {
    const h = r.tall(8.0, 20, 2, "m"), v0 = r.tall(10, 20, 2, "m/s"), th = r.velg([30, 35, 40, 45, 50, 55, 60]);
    const vx = v0 * cos(th), vy = v0 * sin(th), g = K.g;
    const hmaks = h + vy ** 2 / (2 * g), t = (vy + Math.sqrt(vy ** 2 + 2 * g * h)) / g, x = vx * t, v = Math.sqrt(v0 ** 2 + 2 * g * h);
    return {
      tekst: `En gutt står på kanten av et flatt tak ${h} over bakken. Han kaster en ball med farten ${v0} i en vinkel på ${th}° over horisontalen. Til og med oppgave d ser vi bort fra luftmotstand.`,
      figur: FIG.kast({ vinkel: th, h: true }),
      deler: [
        { sp: "Hvor høyt over bakken kommer ballen?", symbol: "h<sub>maks</sub>", svar: hmaks, enhet: "m", sif: 2, poeng: 2,
          losning: [`Loddrett startfart: v<sub>0y</sub> = v₀ sin ${th}° = ${T(vy, 3)} m/s`, `På toppen er den loddrette farten null: Δh = v<sub>0y</sub>²/(2g) = ${T(vy ** 2 / (2 * g), 3)} m`, `h<sub>maks</sub> = ${h.t} m + ${T(vy ** 2 / (2 * g), 3)} m = ${ME(hmaks, 2, "m")}`],
          feil: [[vy ** 2 / (2 * g), "Det er høyden over taket. Legg til høyden til taket."], [h + v0 ** 2 / (2 * g), "Bare den loddrette komponenten av farten avtar mot toppen. Bruk v₀ sin θ."]] },
        { sp: "Hvor lang tid tar det før ballen treffer bakken?", symbol: "t", svar: t, enhet: "s", sif: 2, poeng: 2,
          hint: "Sett opp y(t) med origo på bakken og løs y(t) = 0.",
          losning: [`y(t) = h + v<sub>0y</sub>t − ½gt² = 0`, `${h.t} + ${T(vy, 3)}t − ${T(g / 2, 3)}t² = 0`, `Den positive løsningen er t = ${ME(t, 2, "s")}`],
          feil: [[(2 * vy) / g, "Det er tiden tilbake til samme høyde som taket. Ballen faller videre ned til bakken."], [Math.sqrt((2 * h) / g), "Ballen har en loddrett startfart oppover. Ta den med."]] },
        { sp: "Hvor langt fra husveggen lander ballen?", symbol: "x", svar: x, enhet: "m", sif: 2, poeng: 1,
          losning: [`Den vannrette farten er konstant: x = v₀ cos ${th}° · t = ${T(vx, 3)} m/s · ${T(t, 3)} s = ${ME(x, 2, "m")}`],
          feil: [[v0 * t, "Bruk den vannrette komponenten av farten, v₀ cos θ."]] },
        { sp: "Hvor stor fart har ballen når den treffer bakken?", symbol: "v", svar: v, enhet: "m/s", sif: 2, poeng: 2,
          losning: ["Uten luftmotstand er den mekaniske energien bevart: ½mv² = ½mv₀² + mgh", `v = √(v₀² + 2gh) = √((${v0.t} m/s)² + 2 · 9,81 m/s² · ${h.t} m) = ${ME(v, 2, "m/s")}`, "Vi kan også finne fartskomponentene ved bakken og bruke Pytagoras."],
          feil: [[v0, "Farten øker når ballen faller ned forbi taket."], [g * t - vy, "Det er bare den loddrette komponenten. Ta med den vannrette farten også."]] },
        { ingress: "Ballen er en tennisball med massen 57 g. Nå tar vi med luftmotstanden, som vi regner som L = kv², med k = 7,0 · 10⁻⁴ kg/m.",
          sp: "Lag et program som finner hvor langt fra husveggen ballen lander når vi tar med luftmotstanden.", forklar: true,
          punkter: ["Startverdier: posisjon (0, h), fartskomponentene v₀ cos θ og v₀ sin θ, og et lite tidssteg", "Luftmotstanden peker mot farten: a<sub>x</sub> = −(k/m)·v·v<sub>x</sub> og a<sub>y</sub> = −g − (k/m)·v·v<sub>y</sub> med v = √(v<sub>x</sub>² + v<sub>y</sub>²)", "Løkke som oppdaterer fart og posisjon med Eulers metode til y < 0, og skriver ut x"],
          losning: ["Luftmotstanden har motsatt retning av farten. Komponentene er L<sub>x</sub> = −kv·v<sub>x</sub> og L<sub>y</sub> = −kv·v<sub>y</sub>.",
            kode(["from numpy import sin, cos, radians, sqrt", "", `m = 0.057       # kg`, `k = 7.0e-4      # kg/m`, `g = 9.81        # m/s^2`, `v0 = ${String(Number(v0))}`, `theta = radians(${th})`, "", `x, y = 0, ${String(Number(h))}`, "vx, vy = v0*cos(theta), v0*sin(theta)", "dt = 0.0001", "", "while y > 0:", "    v = sqrt(vx**2 + vy**2)", "    ax = -k/m*v*vx", "    ay = -g - k/m*v*vy", "    vx = vx + ax*dt", "    vy = vy + ay*dt", "    x = x + vx*dt", "    y = y + vy*dt", "", "print(x)"])] },
        { sp: "Hvordan vil banen med luftmotstand være forskjellig fra banen uten luftmotstand?", forklar: true,
          punkter: [["Ballen kommer kortere og ikke like høyt", 0.5], ["Banen er ikke lenger symmetrisk: etter toppunktet faller ballen brattere ned", 0.5]],
          losning: ["Luftmotstanden bremser både den vannrette og den loddrette bevegelsen. Ballen når ikke like høyt, og den lander nærmere huset.", "Den vannrette farten avtar hele tiden, så banen blir brattere etter toppunktet enn før. Banen er ikke en parabel lenger."] },
      ],
    };
  } });

  mal({ id: "x2-satellitt", tittel: "Satellitt i sirkelbane", eksamen: { del: 2, kap: [KAP.grav, KAP.sirkel], typer: ["regning", "forklaring"], temaer: ["satellitter", "gravitasjonsenergi"] }, lag(r, K) {
    const hkm = r.velg([400, 500, 600, 800, 1200, 1500, 2000]), m = r.tall(500, 990, 3, "kg");
    const R = JORDA.R + hkm * 1e3, GM = K.G * JORDA.M, v = Math.sqrt(GM / R), Tp = (2 * Math.PI * R) / v;
    const dE = -GM * m / (2 * R) + GM * m / JORDA.R, gh = GM / R ** 2;
    const r3 = (x) => T(x, 3);
    return {
      tekst: `En satellitt med massen ${m} går i en sirkelbane ${hkm} km over jordoverflaten. Jorda har massen ${T(JORDA.M, 3)} kg og radien ${T(JORDA.R, 3)} m. Se bort fra luftmotstand og fra at jorda roterer.`,
      deler: [
        { sp: "Vis at banefarten til satellitten er v = √(γM/r), der M er massen til jorda og r er avstanden fra sentrum av jorda.", forklar: true, kap: KAP.sirkel,
          punkter: ["Gravitasjonskraften er den eneste kraften og virker som sentripetalkraft: γMm/r² = mv²/r", "Forkorter og får v = √(γM/r). Farten avhenger ikke av massen til satellitten"],
          losning: ["Satellitten går i jevn sirkelbevegelse. Den eneste kraften er gravitasjonskraften fra jorda, som peker inn mot sentrum. Newtons 2. lov inn mot sentrum gir", "γMm/r² = mv²/r", "Vi deler på m og ganger med r: v² = γM/r, altså v = √(γM/r)."] },
        { sp: "Hvor stor er banefarten?", symbol: "v", svar: v, enhet: "m/s", sif: 3, poeng: 1, kap: KAP.grav,
          losning: [`r = R + h = ${r3(JORDA.R)} m + ${r3(hkm * 1e3)} m = ${r3(R)} m`, `v = √(γM/r) = √(6,67 · 10⁻¹¹ · ${r3(JORDA.M)} / ${r3(R)}) m/s = ${ME(v, 3, "m/s")}`],
          feil: [[Math.sqrt(GM / (hkm * 1e3)), "Avstanden r er fra sentrum av jorda: r = R + h."], [Math.sqrt(GM / JORDA.R), "Det er banefarten rett over bakken. Satellitten er lenger ute: r = R + h."]] },
        { sp: "Hvor lang tid bruker satellitten på én runde?", symbol: "T", svar: Tp / 60, enhet: "min", sif: 3, poeng: 1, kap: KAP.sirkel,
          losning: [`T = 2πr/v = 2π · ${r3(R)} m / ${r3(v)} m/s = ${r3(Tp)} s = ${ME(Tp / 60, 3, "min")}`],
          feil: [[(2 * Math.PI * JORDA.R) / v / 60, "Omkretsen av banen er 2πr med r = R + h."], [(Math.PI * R) / v / 60, "En runde er 2πr."]] },
        { sp: "Hvor mye energi må tilføres for å få satellitten fra ro på bakken og opp i banen?", symbol: "ΔE", svar: dE, enhet: "J", sif: 2, poeng: 2, kap: KAP.grav,
          hint: "Finn den mekaniske energien (kinetisk + potensiell) i banen og på bakken.",
          losning: [`På bakken: E₁ = −γMm/R = ${T(-GM * m / JORDA.R, 3)} J`, `I banen: E₂ = ½mv² − γMm/r = −γMm/(2r) = ${T(-GM * m / (2 * R), 3)} J`, `ΔE = E₂ − E₁ = ${ME(dE, 2, "J")}`],
          feil: [[GM * m * (1 / JORDA.R - 1 / R), "Det er bare økningen i potensiell energi. Satellitten trenger kinetisk energi også."], [0.5 * m * v ** 2, "Det er bare den kinetiske energien i banen. Den potensielle energien øker også."], [m * K.g * hkm * 1e3, "mgh gjelder bare nær jordoverflaten. Bruk E<sub>p</sub> = −γMm/r."]] },
        { sp: "En astronaut i en romstasjon i samme bane sier at hun er vektløs fordi det ikke er noen gravitasjon der oppe. Kommenter påstanden.", forklar: true, kap: KAP.grav,
          punkter: [[`Gravitasjonen er ikke borte: g = γM/r² = ${T(gh, 2)} m/s² i banen`, 0.5], ["Astronauten og romstasjonen faller fritt sammen. Det er ingen normalkraft, og det er derfor hun føler seg vektløs", 0.5]],
          losning: [`I banen er gravitasjonsfeltet g = γM/r² = ${T(gh, 2)} m/s², som er ${T((100 * gh) / K.g, 2)} % av verdien ved bakken. Påstanden er feil.`, "Romstasjonen og astronauten er i fritt fall rundt jorda med samme akselerasjon. Gulvet trenger ikke å dytte på henne, så normalkraften er null. Det er derfor hun føler seg vektløs."] },
      ],
    };
  } });

  // Ionebane i et magnetfelt (inn i arket): ionet kommer inn fra venstre gjennom en åpning
  function figMasse() {
    let s = `<rect x="150" y="20" width="190" height="170" fill="currentColor" fill-opacity=".05" stroke-width="1"/>`;
    for (let x = 175; x < 340; x += 35) for (let y = 45; y < 190; y += 35) s += `<g stroke-width="1" stroke-opacity=".55"><line x1="${x - 5}" y1="${y - 5}" x2="${x + 5}" y2="${y + 5}"/><line x1="${x - 5}" y1="${y + 5}" x2="${x + 5}" y2="${y - 5}"/></g>`;
    s += `<rect x="30" y="80" width="6" height="90" fill="currentColor" fill-opacity=".35"/><rect x="100" y="80" width="6" height="40" fill="currentColor" fill-opacity=".35"/><rect x="100" y="132" width="6" height="38" fill="currentColor" fill-opacity=".35"/>`;
    s += txt(33, 70, "+") + txt(103, 70, "−") + txt(68, 190, "U", "middle", 'font-style="italic"');
    s += kule(48, 126, 5) + pil(60, 126, 140, 126, 1.6) + txt(120, 140, "v", "middle", 'font-style="italic"');
    s += txt(330, 205, "B inn i arket", "end", 'font-size="12"');
    return svg(350, 215, s, "Positive ioner akselereres fra ro gjennom spenningen U mellom to plater og kommer inn i et magnetfelt som peker inn i arket");
  }

  mal({ id: "x2-massespektrometer", tittel: "Massespektrometer", eksamen: { del: 2, kap: [KAP.el, KAP.mag], typer: ["regning", "forklaring"], temaer: ["homogent-felt", "magnetisk-kraft"] }, lag(r, K) {
    const U = r.tall(1.0, 5.0, 2, "kV"), B = r.tall(0.10, 0.50, 2, "T");
    const m7 = 7.016 * K.u, m6 = 6.015 * K.u, q = K.e;
    const v7 = Math.sqrt((2 * q * U * 1e3) / m7), r7 = (m7 * v7) / (q * B), v6 = Math.sqrt((2 * q * U * 1e3) / m6), r6 = (m6 * v6) / (q * B);
    const dx = 2 * (r7 - r6);
    return {
      tekst: `I et massespektrometer blir litiumioner med ladningen +e akselerert fra ro gjennom spenningen ${U}. Så kommer de inn i et homogent magnetfelt med flukstettheten ${B}, som peker inn i arket. Litium har to stabile isotoper. Massen til ionene er 7,016 u for litium-7 og 6,015 u for litium-6.`,
      figur: figMasse(),
      deler: [
        { sp: "Hvor stor fart har et litium-7-ion når det kommer inn i magnetfeltet?", symbol: "v", svar: v7, enhet: "m/s", sif: 2, poeng: 2, kap: KAP.el,
          losning: ["Arbeidet fra det elektriske feltet blir kinetisk energi: qU = ½mv²", `m = 7,016 u = 7,016 · 1,66 · 10⁻²⁷ kg = ${T(m7, 3)} kg`, `v = √(2qU/m) = √(2 · 1,60 · 10⁻¹⁹ C · ${T(U * 1e3, 2)} V / ${T(m7, 3)} kg) = ${ME(v7, 2, "m/s")}`],
          feil: [[Math.sqrt((q * U * 1e3) / m7), "Den kinetiske energien er ½mv². Husk faktoren 2 når du løser for v."], [Math.sqrt((2 * q * U) / m7), "Spenningen er i kilovolt. Gjør om til volt."]] },
        { sp: "Hvilken vei blir ionene bøyd av når de kommer inn i magnetfeltet?", valg: ["Oppover i figuren", "Nedover i figuren", "Inn i arket", "De går rett fram"], poeng: 1, kap: KAP.mag,
          forklaring: "Kraften er F = qv × B. Med farten mot høyre og feltet inn i arket peker kraften på en positiv ladning oppover i figuren (bruk høyrehåndsregelen). Kraften står hele tiden vinkelrett på farten, så ionene går i en sirkelbue." },
        { sp: "Vis at radien i sirkelbanen er r = (1/B)·√(2mU/q).", forklar: true, kap: KAP.mag,
          punkter: ["Den magnetiske kraften er sentripetalkraft: qvB = mv²/r, så r = mv/(qB)", "Setter inn v = √(2qU/m) og forenkler til r = (1/B)√(2mU/q)"],
          losning: ["Den magnetiske kraften qvB står vinkelrett på farten og virker som sentripetalkraft: qvB = mv²/r, som gir r = mv/(qB).", "Vi setter inn v = √(2qU/m): r = (m/(qB))·√(2qU/m) = (1/B)·√(m²·2qU/(q²m)) = (1/B)·√(2mU/q)."] },
        { sp: "Hvor stor er radien i banen til litium-7-ionene?", symbol: "r", svar: r7, enhet: "m", sif: 2, poeng: 1, kap: KAP.mag,
          losning: [`r = mv/(qB) = ${T(m7, 3)} kg · ${T(v7, 3)} m/s / (1,60 · 10⁻¹⁹ C · ${B.t} T) = ${ME(r7, 2, "m")}`],
          feil: [[2 * r7, "Det er diameteren. Radien er halvparten."]] },
        { sp: "Ionene treffer en detektor etter en halv sirkel. Hvor langt fra hverandre treffer de to isotopene?", symbol: "Δx", svar: dx, enhet: "m", sif: 2, poeng: 2, kap: KAP.mag,
          hint: "Etter en halv sirkel har ionet flyttet seg en diameter fra der det kom inn.",
          losning: [`Litium-6: r = (1/B)√(2mU/q) = ${T(r6, 3)} m. Litium-7: r = ${T(r7, 3)} m.`, `Etter en halv sirkel er ionet en diameter fra åpningen. Avstanden mellom treffpunktene er Δx = 2(r₇ − r₆) = ${ME(dx, 2, "m")}`, "Radien er proporsjonal med √m, så de tyngste ionene går i den største banen."],
          feil: [[r7 - r6, "Ionene treffer detektoren etter en halv sirkel, altså en diameter (2r) fra åpningen."]] },
      ],
    };
  } });

  mal({ id: "x2-stav-skinner", tittel: "Metallstav på skinner i et magnetfelt", eksamen: { del: 2, kap: [KAP.ind, KAP.mag], typer: ["regning", "forklaring"], temaer: ["induksjon", "magnetisk-kraft"] }, lag(r) {
    const B = r.tall(0.20, 0.80, 2, "T"), L = r.tall(0.20, 0.60, 2, "m"), R = r.tall(0.50, 5.0, 2, "Ω"), v = r.tall(1.0, 5.0, 2, "m/s");
    const e = B * L * v, I = e / R, F = B * I * L;
    return {
      tekst: `En metallstav med lengden ${L} ligger på tvers av to parallelle metallskinner. Skinnene er koblet sammen med en resistor med resistansen ${R}. Hele kretsen ligger i et homogent magnetfelt med flukstettheten ${B}, som peker inn i arket. Staven blir dratt mot høyre med konstant farten ${v}. Se bort fra friksjon og fra resistansen i staven og skinnene.`,
      figur: FIG.skinner(),
      deler: [
        { sp: "Hvor stor er den induserte spenningen i staven?", symbol: "ε", svar: e, enhet: "V", sif: 2, poeng: 1, kap: KAP.ind,
          losning: [`ε = BLv = ${B.t} T · ${L.t} m · ${v.t} m/s = ${ME(e, 2, "V")}`], feil: [[B * v, "Ta med lengden til staven: ε = BLv."]] },
        { sp: "Hvor stor er strømmen i kretsen?", symbol: "I", svar: I, enhet: "A", sif: 2, poeng: 1, kap: KAP.ind,
          losning: [`I = ε/R = ${T(e, 3)} V / ${R.t} Ω = ${ME(I, 2, "A")}`], feil: [[e * R, "Ohms lov: I = U/R."]] },
        { sp: "Hvilken vei går strømmen gjennom resistoren?", valg: ["Nedover i figuren (mot klokka rundt kretsen)", "Oppover i figuren (med klokka rundt kretsen)", "Det går ingen strøm gjennom resistoren"], poeng: 1, kap: KAP.ind,
          forklaring: "Arealet av kretsen og dermed fluksen inn i arket øker. Ifølge Lenz' lov motvirker den induserte strømmen endringen og lager et felt ut av arket inne i kretsen. Det gir en strøm mot klokka: oppover i staven og nedover gjennom resistoren. Det samme får vi fra kraften qv × B på ladningene i staven." },
        { sp: "Hvor stor kraft må vi dra i staven med for at farten skal være konstant?", symbol: "F", svar: F, enhet: "N", sif: 2, poeng: 2, kap: KAP.mag,
          losning: [`Det går strøm i staven, så magnetfeltet gir en kraft F<sub>B</sub> = BIL på staven. Ifølge Lenz' lov peker den mot venstre, mot bevegelsen.`, `Med konstant fart er kraftsummen null: F = BIL = ${B.t} T · ${T(I, 3)} A · ${L.t} m = ${ME(F, 2, "N")}`],
          feil: [[B * I, "Kraften på en strømførende leder er F = BIL. Ta med lengden."], [e, "Det er spenningen. Kraften er F = BIL."]] },
        { sp: "Vis at effekten fra kraften er like stor som effekten i resistoren. Hva forteller dette om energien?", forklar: true, kap: KAP.ind,
          punkter: ["P = Fv = B²L²v²/R og P = εI = ε²/R = B²L²v²/R, altså like store", "Arbeidet fra kraften blir til elektrisk energi som blir til varme i resistoren (energien er bevart)"],
          losning: [`Kraften: P = Fv = BIL·v = BL·(BLv/R)·v = B²L²v²/R = ${T(F * v, 2)} W`, `Resistoren: P = εI = BLv · BLv/R = B²L²v²/R = ${T(e * I, 2)} W`, "Arbeidet vi gjør på staven, blir til elektrisk energi og videre til varme i resistoren. Farten er konstant, så den kinetiske energien endrer seg ikke."] },
        { sp: "Vi slutter å dra i staven mens den har farten v. Beskriv og forklar bevegelsen til staven etterpå.", forklar: true, kap: KAP.ind,
          punkter: ["Det går fortsatt strøm, og den magnetiske kraften BIL peker mot bevegelsen og bremser staven (Lenz' lov)", "Kraften er proporsjonal med farten, så bremsingen avtar etter hvert som farten minker. Den kinetiske energien blir til varme i resistoren"],
          losning: ["Staven fortsetter å bevege seg, så det induseres fortsatt en strøm. Den magnetiske kraften på staven peker mot venstre og bremser den.", "Kraften er F = B²L²v/R, altså proporsjonal med farten. Akselerasjonen avtar derfor etter hvert, og farten går mot null uten at staven stopper brått. All den kinetiske energien blir til slutt varme i resistoren."] },
      ],
    };
  } });

  mal({ id: "x2-fotoelektrisk-data", tittel: "Fotoelektrisk effekt: bestem Plancks konstant", eksamen: { del: 2, kap: [KAP.kvant], typer: ["data", "regning", "forklaring"], temaer: ["fotoelektrisk-effekt"] }, lag(r, K) {
    const W = r.tall(1.5, 2.0, 2) * K.e;                         // løsrivingsarbeidet, i J
    const lam = [365, 405, 436, 546, 578];                       // nm, linjer fra en kvikksølvlampe
    const U = lam.map((l) => Math.round(((K.h * K.c) / (l * 1e-9) - W) / K.e * stoy(r, 0.015) * 100) / 100);
    r.krev(U.every((u) => u > 0.05));
    const f = lam.map((l) => K.c / (l * 1e-9));
    const { a, b } = regresjon(f, U), h = a * K.e, We = -b, f0 = -b / a, l0 = K.c / f0;
    return {
      tekst: "Noen elever måler stoppespenningen U for elektroner som blir slått løs fra en metallplate i en fotocelle. De belyser platen med lys med ulike bølgelengder λ fra en kvikksølvlampe. Tabellen viser målingene.",
      data: tabell([["λ / nm", ...lam], ["U / V", ...U.map((u) => u.toFixed(2).replace(".", ","))]]),
      deler: [
        { sp: "Forklar hvorfor stoppespenningen gir den største kinetiske energien til elektronene som blir slått løs.", forklar: true,
          punkter: ["Feltet bremser elektronene og gjør arbeidet −eU. Ved stoppespenningen når akkurat ingen elektroner fram, også de raskeste stoppes: eU = E<sub>k,maks</sub>"],
          losning: ["Spenningen gir et felt som bremser elektronene. Når spenningen er så stor at strømmen akkurat blir null, stoppes også de raskeste elektronene. Da har feltet gjort arbeidet eU på dem, så eU = E<sub>k,maks</sub>."] },
        { sp: "Vis at U = (h/e)·f − W/e, der W er løsrivingsarbeidet. Hvilken graf bør du lage for å finne h?", forklar: true,
          punkter: ["Einsteins likning hf = W + E<sub>k,maks</sub> med E<sub>k,maks</sub> = eU gir U = (h/e)·f − W/e", "U som funksjon av frekvensen f = c/λ blir en rett linje med stigningstall h/e"],
          losning: ["Energien til et foton går til å løsrive elektronet og til kinetisk energi: hf = W + E<sub>k,maks</sub> = W + eU.", "Vi deler på e: U = (h/e)·f − W/e. Regner vi om bølgelengdene til frekvenser med f = c/λ og lager en graf med U som funksjon av f, blir det en rett linje med stigningstall h/e og konstantledd −W/e."] },
        { sp: "Bruk målingene til å bestemme Plancks konstant h.", symbol: "h", svar: h, enhet: "J s", sif: 2, poeng: 2,
          losning: [`Frekvensene er f = c/λ: ${f.map((x) => T(x, 3)).join(", ")} Hz`, `Lineær regresjon av U mot f gir U = ${T(a, 3)} V/Hz · f ${b < 0 ? "−" : "+"} ${T(Math.abs(b), 3)} V`, `h = e · stigningstallet = 1,60 · 10⁻¹⁹ C · ${T(a, 3)} V s = ${ME(h, 2, "J s")}`],
          feil: [[a, "Stigningstallet er h/e. Gang med e for å finne h."]] },
        { sp: "Bestem løsrivingsarbeidet for metallet. Oppgi svaret i elektronvolt.", symbol: "W", svar: We, enhet: "eV", sif: 2, poeng: 1,
          losning: [`Konstantleddet er −W/e = ${T(b, 3)} V, så W = ${ME(We, 2, "eV")}`] },
        { sp: "Hva er den største bølgelengden som kan slå løs elektroner fra metallet?", symbol: "λ₀", svar: l0, enhet: "m", sif: 2, poeng: 1,
          losning: [`Grensefrekvensen er der U = 0: f₀ = (W/e)/(h/e) = ${T(f0, 3)} Hz`, `λ₀ = c/f₀ = ${ME(l0, 2, "m")}`] },
        { sp: "Elevene gjør lyset dobbelt så sterkt, men bruker samme bølgelengde. Hva skjer med stoppespenningen og med strømmen? Hva forteller det om lyset?", forklar: true,
          punkter: ["Stoppespenningen blir den samme, fordi den største kinetiske energien bare avhenger av energien til hvert foton, hf", "Strømmen blir større, fordi sterkere lys gir flere fotoner og dermed flere elektroner. Dette viser at lyset består av fotoner (partikkelmodellen)"],
          losning: ["Hvert elektron får energien fra ett foton. Fotonenergien hf er den samme når bølgelengden er den samme, så den største kinetiske energien og stoppespenningen endrer seg ikke.", "Sterkere lys betyr flere fotoner per sekund. Da blir det slått løs flere elektroner, og strømmen blir større.", "Med en bølgemodell skulle sterkere lys gitt elektronene mer energi. Forsøket støtter derfor partikkelmodellen for lys."] },
      ],
    };
  } });

  mal({ id: "x2-romreise", tittel: "Reise til en stjerne", eksamen: { del: 2, kap: [KAP.rel], typer: ["regning", "forklaring"], temaer: ["tid-og-lengde", "relativistisk-energi"] }, lag(r, K) {
    const d = r.heltall(4, 25, "lysår"), b = r.velg([0.60, 0.80, 0.90, 0.95]), mt = r.tall(20, 90, 2, "tonn");
    const g = 1 / Math.sqrt(1 - b * b), t = d / b, t0 = t / g, L = d / g, m = mt * 1000, Ek = (g - 1) * m * K.c ** 2;
    const bt = String(b).replace(".", ",");
    return {
      tekst: `En stjerne ligger ${d} fra jorda, målt fra jorda. Et romskip med massen ${mt} reiser dit med farten ${bt}c. Se bort fra tiden romskipet bruker på å akselerere og bremse.`,
      deler: [
        { sp: "Hvor lang tid tar reisen, målt fra jorda?", symbol: "t", svar: t, enhet: "år", sif: 2, poeng: 1,
          losning: [`t = s/v = ${d} lysår / ${bt}c = ${ME(t, 2, "år")}`, "Ett lysår er strekningen lyset går på ett år, så lysår delt på c gir år."], feil: [[Number(d), "Romskipet går saktere enn lyset."], [d * b, "Tiden er strekningen delt på farten."]] },
        { sp: "Hvor lang tid tar reisen for astronautene om bord?", symbol: "t₀", svar: t0, enhet: "år", sif: 2, poeng: 2,
          losning: [`γ = 1/√(1 − ${bt}²) = ${T(g, 3)}`, "Astronautene er til stede både ved avreisen og ved ankomsten, så de måler egentiden.", `t₀ = t/γ = ${T(t, 3)} år / ${T(g, 3)} = ${ME(t0, 2, "år")}`],
          feil: [[t * g, "Astronautene måler egentiden, som er den korteste tiden: t₀ = t/γ."]] },
        { sp: "Hvor lang er strekningen til stjernen, målt av astronautene?", symbol: "L", svar: L, enhet: "lysår", sif: 2, poeng: 1,
          losning: [`Strekningen beveger seg i forhold til astronautene og blir kortere: L = L₀/γ = ${d} lysår / ${T(g, 3)} = ${ME(L, 2, "lysår")}`, `Kontroll: L/v = ${T(L, 3)} lysår / ${bt}c = ${T(t0, 3)} år, som i oppgaven over.`],
          feil: [[d * g, "Lengden blir kortere for den som beveger seg i forhold til den: L = L₀/γ."]] },
        { sp: "Hvor mye kinetisk energi har romskipet under reisen?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "J", sif: 2, poeng: 2,
          losning: [`E<sub>k</sub> = (γ − 1)mc² = (${T(g, 3)} − 1) · ${T(m, 2)} kg · (3,00 · 10⁸ m/s)² = ${ME(Ek, 2, "J")}`],
          feil: [[0.5 * m * (b * K.c) ** 2, "½mv² gjelder bare når farten er liten sammenliknet med lysfarten. Bruk E<sub>k</sub> = (γ − 1)mc²."], [g * m * K.c ** 2, "γmc² er den totale energien. Trekk fra hvileenergien mc²."]] },
        { sp: "En astronaut har en tvillingbror som blir igjen på jorda. Romskipet snur og reiser hjem igjen. Hvem er yngst når de møtes? Forklar hvorfor situasjonen ikke er symmetrisk, selv om hver av dem ser den andre bevege seg.", forklar: true,
          punkter: ["Astronauten som reiste, er yngst", "Situasjonen er ikke symmetrisk: astronauten må akselerere og snu, og bytter treghetssystem. Tvillingen på jorda er hele tiden i samme treghetssystem"],
          losning: [`Astronauten er yngst. Reisen tar ${T(2 * t0, 2)} år for astronauten, men ${T(2 * t, 2)} år for tvillingen på jorda.`, "Underveis ser hver av dem den andres klokke gå saktere. Men astronauten må bremse, snu og akselerere, og bytter dermed treghetssystem. Det gjør ikke tvillingen på jorda. Derfor er ikke situasjonene like, og det er den som har byttet treghetssystem, som har eldes minst."] },
      ],
    };
  } });

  mal({ id: "x2-loop", tittel: "Vogn i en loop", eksamen: { del: 2, kap: [KAP.sirkel], typer: ["regning", "forklaring"], temaer: ["loddrett-sirkel"] }, lag(r, K) {
    const R = r.tall(4.0, 12, 2, "m"), m = r.tall(200, 900, 3, "kg"), H1 = r.tall(2.8 * R, 3.6 * R, 2, "m");
    const g = K.g, H = 2.5 * R, N = m * g * (1 + (2 * H1) / R), tap = m * g * (H1 - H);
    return {
      tekst: `En vogn med massen ${m} slippes fra ro i høyden H og ruller ned en bakke og rundt en loddrett loop med radius ${R}. Høyden H er målt fra bunnen av loopen. Vi regner vogna som en partikkel.`,
      figur: FIG.loop({ type: "bane" }),
      deler: [
        { sp: "Vis at farten på toppen av loopen må være minst v = √(gr) for at vogna skal holde kontakten med banen.", forklar: true,
          punkter: ["På toppen peker både tyngden og normalkraften ned mot sentrum: N + mg = mv²/r", "Den minste farten får vi når N = 0: mg = mv²/r, som gir v = √(gr)"],
          losning: ["På toppen peker både tyngden og normalkraften fra banen nedover, mot sentrum av loopen. Newtons 2. lov inn mot sentrum gir N + mg = mv²/r.", "Vogna holder kontakten så lenge N ≥ 0. Den minste farten gir N = 0: mg = mv²/r, altså v = √(gr)."] },
        { sp: "Se bort fra friksjon og luftmotstand. Hvor stor må H minst være for at vogna skal komme rundt loopen?", symbol: "H", svar: H, enhet: "m", sif: 2, poeng: 2,
          losning: ["Mekanisk energi er bevart fra starten til toppen av loopen (høyden 2r): mgH = mg·2r + ½mv²", "Med v² = gr: mgH = 2mgr + ½mgr, så H = 2,5r", `H = 2,5 · ${R.t} m = ${ME(H, 2, "m")}`],
          feil: [[2 * R, "Vogna må ha farten √(gr) på toppen, ikke null. Ta med den kinetiske energien der."], [3 * R, "Den kinetiske energien på toppen er ½mv² = ½mgr."]] },
        { sp: `Vogna slippes fra høyden ${H1}. Hvor stor er normalkraften fra banen på vogna i bunnen av loopen? Se fortsatt bort fra friksjon og luftmotstand.`, symbol: "N", svar: N, enhet: "N", sif: 2, poeng: 2,
          losning: [`Energibevaring: ½mv² = mgH, så v² = 2gH = ${T(2 * g * H1, 3)} m²/s²`, "I bunnen peker normalkraften opp mot sentrum og tyngden ned: N − mg = mv²/r", `N = mg + mv²/r = ${m.t} kg · (9,81 m/s² + ${T(2 * g * H1, 3)} m²/s² / ${R.t} m) = ${ME(N, 2, "N")}`],
          feil: [[m * g, "I bunnen går vogna i en sirkelbue, så kraftsummen må peke opp mot sentrum. N er større enn mg."], [(m * 2 * g * H1) / R, "Normalkraften må både holde vogna oppe og gi sentripetalkraften: N = mg + mv²/r."], [m * g * (1 + H1 / R), "v² = 2gH, ikke gH."]] },
        { sp: `I virkeligheten virker friksjon og luftmotstand. Når vogna slippes fra ${H1}, kommer den akkurat rundt loopen. Hvor mye mekanisk energi har gått tapt fram til toppen av loopen?`, symbol: "ΔE", svar: tap, enhet: "J", sif: 2, poeng: 2,
          losning: ["På toppen har vogna akkurat den minste farten, v² = gr.", `Mekanisk energi på toppen: mg·2r + ½mgr = 2,5mgr = ${T(m * g * H, 3)} J`, `Ved starten: mgH = ${T(m * g * H1, 3)} J`, `Tapt energi: ${ME(tap, 2, "J")}`],
          feil: [[m * g * (H1 - 2 * R), "Vogna har kinetisk energi på toppen også: ½mgr."]] },
      ],
    };
  } });

  mal({ id: "x2-elektron-plater", tittel: "Elektron mellom ladde plater", eksamen: { del: 2, kap: [KAP.el, KAP.to], typer: ["regning", "forklaring"], temaer: ["homogent-felt", "kast"] }, lag(r, K) {
    const U = r.tall(50, 300, 2, "V"), d = r.tall(2.0, 5.0, 2, "cm"), L = r.tall(3.0, 8.0, 2, "cm"), v0m = r.tall(1.5, 4.0, 2);
    const v0 = v0m * 1e7, me = K.me_kg, a = (K.e * U) / (me * d / 100), t = L / 100 / v0, y = 0.5 * a * t * t, vy = a * t, al = grader(Math.atan(vy / v0));
    r.krev(y < 0.45 * d / 100 && y > 0.04 * d / 100);
    const forhold = (K.e * U) / (d / 100) / (me * K.g);
    return {
      tekst: `Et elektron kommer inn midt mellom to parallelle, ladde plater med farten ${T(v0m, 2)} · 10⁷ m/s parallelt med platene. Spenningen mellom platene er ${U}, avstanden mellom dem er ${d}, og platene er ${L} lange. Elektronet bøyes av mot plussplata, men treffer den ikke.`,
      figur: FIG.plater({ bane: true }),
      deler: [
        { sp: "Vis at akselerasjonen til elektronet er a = eU/(m<sub>e</sub>d).", forklar: true, kap: KAP.el,
          punkter: ["Feltet er E = U/d, kraften F = eE = eU/d, og Newtons 2. lov gir a = F/m<sub>e</sub> = eU/(m<sub>e</sub>d)"],
          losning: ["Feltet mellom platene er homogent: E = U/d. Kraften på elektronet er F = eE = eU/d, rettet mot plussplata.", "Vi ser bort fra tyngden (se den siste deloppgaven). Newtons 2. lov gir a = F/m<sub>e</sub> = eU/(m<sub>e</sub>d)."] },
        { sp: "Hvor langt har elektronet flyttet seg mot plussplata når det kommer ut av feltet?", symbol: "y", svar: y, enhet: "m", sif: 2, poeng: 2, kap: KAP.to,
          hint: "Bevegelsen er som et vannrett kast: konstant fart langs platene og konstant akselerasjon på tvers.",
          losning: [`a = eU/(m<sub>e</sub>d) = ${T(a, 3)} m/s²`, `Tiden mellom platene: t = L/v₀ = ${T(L / 100, 2)} m / ${T(v0, 2)} m/s = ${T(t, 3)} s`, `y = ½at² = ${ME(y, 2, "m")}`],
          feil: [[a * t * t, "Startfarten på tvers er null, så y = ½at²."]] },
        { sp: "Hvor stor vinkel danner farten med den opprinnelige retningen når elektronet kommer ut av feltet?", symbol: "α", svar: al, enhet: "°", sif: 2, poeng: 2, kap: KAP.to,
          losning: [`Fart på tvers: v<sub>y</sub> = at = ${T(vy, 3)} m/s`, `tan α = v<sub>y</sub>/v₀ = ${T(vy / v0, 3)}, så α = ${T(al, 2)}°`],
          feil: [[grader(Math.atan(y / (L / 100))), "Vinkelen til farten er gitt av fartskomponentene, tan α = v<sub>y</sub>/v₀, ikke av forflytningen."], [Math.atan(vy / v0), "Kalkulatoren står i radianer. Still den til grader."]] },
        { sp: "Forklar hvorfor vi kan se bort fra tyngdekraften på elektronet.", forklar: true, kap: KAP.el,
          punkter: [`Den elektriske kraften eU/d er omtrent ${T(forhold, 1)} ganger så stor som tyngden m<sub>e</sub>g, så tyngden har ingen merkbar betydning`],
          losning: [`Elektrisk kraft: eU/d = ${T((K.e * U) / (d / 100), 2)} N. Tyngde: m<sub>e</sub>g = ${T(me * K.g, 2)} N.`, `Den elektriske kraften er omtrent ${T(forhold, 1)} ganger så stor, så tyngden påvirker ikke banen merkbart.`] },
      ],
    };
  } });

  mal({ id: "x2-eksoplanet-data", tittel: "Gravitasjonsfeltet rundt en ukjent planet", eksamen: { del: 2, kap: [KAP.grav], typer: ["data", "regning", "forklaring"], temaer: ["gravitasjonsloven", "gravitasjonsenergi", "satellitter"] }, lag(r, K) {
    const M = r.tall(3.0, 9.0, 2) * 1e23, R = r.tall(2.5, 4.5, 2) * 1e6, hs = [200, 500, 1000, 2000, 4000];
    const rr = hs.map((h) => R + h * 1e3), gs = rr.map((x) => Number(T((K.G * M) / x ** 2 * stoy(r, 0.01), 3).replace(",", ".")));
    const xs = rr.map((x) => 1 / x ** 2), { a, a0 } = regresjon(xs, gs);
    const Mf = a0 / K.G, Mk = a / K.G, g0 = (K.G * Mf) / R ** 2, vu = Math.sqrt((2 * K.G * Mf) / R), Tl = (2 * Math.PI * R) / Math.sqrt((K.G * Mf) / R) / 3600;
    return {
      tekst: `En romsonde går i bane rundt en planet med radien ${T(R, 2)} m. Sonden måler gravitasjonsfeltstyrken g i ulike høyder h over overflaten. Tabellen viser målingene.`,
      data: tabell([["h / km", ...hs], ["g / (m/s²)", ...gs.map((x) => T(x, 3))]]),
      deler: [
        { sp: "Forklar hvorfor det er lurt å framstille g som funksjon av 1/r², der r er avstanden fra sentrum av planeten.", forklar: true,
          punkter: ["Gravitasjonsloven gir g = γM/r²: g som funksjon av 1/r² er en rett linje gjennom origo med stigningstall γM"],
          losning: ["Ifølge gravitasjonsloven er g = γM/r². Da er g proporsjonal med 1/r², og grafen blir en rett linje gjennom origo med stigningstallet γM. Fra stigningstallet kan vi finne massen M."] },
        { sp: "Bruk målingene til å bestemme massen til planeten.", symbol: "M", svar: Mf, enhet: "kg", sif: 2, poeng: 2, godta: [Mk],
          hint: "r = R + h. Husk å gjøre om fra kilometer til meter.",
          losning: [`r = R + h: ${rr.map((x) => T(x, 3)).join(", ")} m`, `Regresjon av g mot 1/r² (gjennom origo) gir stigningstallet γM = ${T(a0, 3)} N m²/kg`, `M = ${T(a0, 3)} / 6,67 · 10⁻¹¹ kg = ${ME(Mf, 2, "kg")}`, `Med konstantledd i modellen får vi ${T(Mk, 2)} kg, som også er riktig.`],
          feil: [[regresjon(hs.map((h) => 1 / (h * 1e3) ** 2), gs).a0 / K.G, "Avstanden r skal være fra sentrum av planeten: r = R + h."]] },
        { sp: "Hvor stor er gravitasjonsfeltstyrken ved overflaten av planeten?", symbol: "g", svar: g0, enhet: "m/s²", sif: 2, poeng: 1,
          losning: [`g = γM/R² = 6,67 · 10⁻¹¹ · ${T(Mf, 3)} / (${T(R, 2)})² m/s² = ${ME(g0, 2, "m/s²")}`] },
        { sp: "Hvor stor er unnslipningsfarten fra overflaten av planeten?", symbol: "v<sub>u</sub>", svar: vu, enhet: "m/s", sif: 2, poeng: 2,
          losning: ["Unnslipningsfarten er den farten som gir total mekanisk energi null: ½mv² − γMm/R = 0", `v = √(2γM/R) = ${ME(vu, 2, "m/s")}`],
          feil: [[Math.sqrt((K.G * Mf) / R), "Det er banefarten i en sirkelbane rett over overflaten. Unnslipning krever ½mv² = γMm/R."]] },
        { sp: "Hvor lang tid bruker en satellitt på én runde i en sirkelbane rett over overflaten?", symbol: "T", svar: Tl, enhet: "h", sif: 2, poeng: 1,
          losning: [`Banefarten er v = √(γM/R) = ${T(Math.sqrt((K.G * Mf) / R), 3)} m/s`, `T = 2πR/v = ${ME(Tl, 2, "min")}`] },
      ],
    };
  } });

  // ======================================================================
  // Del 1: korte oppgaver uten hjelpemidler, med enkle tall
  // ======================================================================

  mal({ id: "x1-vannrett-kast", tittel: "Kule som ruller ut over en bordkant", eksamen: { del: 1, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["kast"] }, lag(r) {
    const [h, t] = r.velg([[0.45, 0.30], [0.80, 0.40], [1.25, 0.50], [1.80, 0.60]]), v0 = r.velg([1.5, 2.0, 2.5, 3.0]), x = v0 * t;
    const k = (z) => String(z).replace(".", ",");
    return {
      tekst: `En kule ruller ut over kanten av et bord som er ${k(h)} m høyt, og lander ${T(x, 2)} m fra bordet. Sett g = 10 m/s², og se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor lang tid er kula i lufta?", symbol: "t", svar: t, enhet: "s", sif: 2, poeng: 1,
          losning: [`Loddrett er det fritt fall fra ro: h = ½gt², så t = √(2h/g) = √(2 · ${k(h)} m / 10 m/s²) = ${ME(t, 2, "s")}`], feil: [[(2 * h) / 10, "Løs h = ½gt² for t: t = √(2h/g)."]] },
        { sp: "Hvor stor fart hadde kula da den forlot bordet?", symbol: "v₀", svar: v0, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`Den vannrette farten er konstant: v₀ = x/t = ${T(x, 2)} m / ${T(t, 2)} s = ${ME(v0, 2, "m/s")}`], feil: [[x * t, "Farten er strekning delt på tid."]] },
        { sp: "En annen kule blir sluppet fra ro fra den samme høyden i det samme øyeblikket. Hvilken kule treffer gulvet først? Forklar.", forklar: true,
          punkter: ["De treffer samtidig: den loddrette bevegelsen er fritt fall fra ro for begge, og den vannrette farten påvirker ikke den loddrette bevegelsen"],
          losning: ["Begge kulene starter med loddrett fart null og har akselerasjonen g nedover. Den vannrette bevegelsen er uavhengig av den loddrette, så de bruker like lang tid og treffer gulvet samtidig."] },
      ],
    };
  } });

  mal({ id: "x1-bakketopp", tittel: "Bil over en bakketopp", eksamen: { del: 1, kap: [KAP.sirkel], typer: ["regning", "forklaring"], temaer: ["loddrett-sirkel"] }, lag(r) {
    const [R, v] = r.velg([[10, 10], [22.5, 15], [40, 20], [62.5, 25], [90, 30]]);
    return {
      tekst: `En bil kjører over en bakketopp som har form som en sirkelbue med radius ${String(R).replace(".", ",")} m. Sett g = 10 m/s².`,
      figur: FIG.bakketopp(),
      deler: [
        { sp: "Tegn kreftene som virker på bilen på toppen, og vis at normalkraften er N = mg − mv²/r.", forklar: true,
          punkter: [["Tyngden ned og normalkraften opp, og tyngden er størst", 0.5], ["Kraftsummen peker ned mot sentrum: mg − N = mv²/r, som gir N = mg − mv²/r", 1]],
          losning: ["På bilen virker tyngden mg nedover og normalkraften N oppover. (Friksjon og luftmotstand er vannrette og påvirker ikke dette.)", "Bilen går i en sirkelbue, så kraftsummen må peke ned mot sentrum: mg − N = mv²/r. Da er N = mg − mv²/r, og normalkraften er mindre enn tyngden."] },
        { sp: "Hvor stor fart kan bilen høyst ha på toppen uten å miste kontakten med veien?", symbol: "v", svar: v, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`Bilen mister kontakten når N = 0: mg = mv²/r, så v = √(gr) = √(10 m/s² · ${String(R).replace(".", ",")} m) = ${ME(v, 2, "m/s")}`], feil: [[10 * R, "Du har glemt kvadratroten: v = √(gr)."]] },
      ],
    };
  } });

  mal({ id: "x1-planet-g", tittel: "Tyngdeakselerasjonen på en annen planet", eksamen: { del: 1, kap: [KAP.grav], typer: ["regning", "forklaring"], temaer: ["gravitasjonsloven"] }, lag(r) {
    const [km, kr] = r.velg([[8, 2], [27, 3], [18, 2], [0.5, 2], [2, 0.5]]);
    const g = (10 * km) / kr ** 2, fv = Math.sqrt(km / kr);
    const n = (x) => (x === 0.5 ? "halvparten så stor" : `${x} ganger så stor`);
    return {
      tekst: `En planet har massen ${n(km)} som jorda og radien ${n(kr)} som jorda. Sett g = 10 m/s² ved jordoverflaten.`,
      deler: [
        { sp: "Hvor stor er tyngdeakselerasjonen ved overflaten av planeten?", symbol: "g", svar: g, enhet: "m/s²", sif: 2, poeng: 1,
          losning: [`g = γM/R². Med ${km === 0.5 ? "halv" : km + " ganger så stor"} masse og ${kr === 0.5 ? "halv" : kr + " ganger så stor"} radius blir g endret med faktoren ${T(km, 2)}/${T(kr, 2)}² = ${T(km / kr ** 2, 2)}`, `g = ${T(km / kr ** 2, 2)} · 10 m/s² = ${ME(g, 2, "m/s²")}`],
          feil: [[(10 * km) / kr, "Feltet avtar med kvadratet av avstanden: g = γM/R²."]] },
        { sp: "Hvor mange ganger så stor er unnslipningsfarten fra planeten som fra jorda?", symbol: "v<sub>p</sub>/v<sub>j</sub>", svar: fv, enhet: "ingen enhet", sif: 2, poeng: 1,
          losning: [`v<sub>u</sub> = √(2γM/R), så forholdet er √(${T(km, 2)}/${T(kr, 2)}) = ${T(fv, 2)}`], feil: [[km / kr, "Unnslipningsfarten er √(2γM/R). Husk kvadratroten."]] },
        { sp: "Forklar hva vi mener med gravitasjonsfeltet rundt planeten, og beskriv feltlinjene.", forklar: true,
          punkter: [["Gravitasjonsfeltet er kraften per masse på en gjenstand: g = F/m", 0.5], ["Feltlinjene peker inn mot sentrum av planeten og ligger tettere nærmere planeten", 0.5]],
          losning: ["Et gravitasjonsfelt er et område der en gjenstand med masse får en gravitasjonskraft. Feltstyrken er kraften per masse, g = F/m.", "Feltlinjene peker rett inn mot sentrum av planeten. De ligger tettere nær planeten, der feltet er sterkest."] },
      ],
    };
  } });

  mal({ id: "x1-relativitet", tittel: "Einsteins postulater og en ustabil partikkel", eksamen: { del: 1, kap: [KAP.rel], typer: ["regning", "forklaring"], temaer: ["tid-og-lengde"] }, lag(r) {
    const [b, g, gt] = r.velg([[0.60, 1.25, "5/4"], [0.80, 5 / 3, "5/3"]]), t0 = r.velg([1.2, 1.5, 2.4, 3.0, 4.5, 6.0]), t = t0 * g;
    const k = (x) => String(x).replace(".", ",");
    return {
      tekst: `En ustabil partikkel har levetiden ${k(t0)} μs målt i sitt eget referansesystem. Den beveger seg med farten ${k(b)}c i forhold til et laboratorium.`,
      deler: [
        { sp: "Gjør rede for de to postulatene i den spesielle relativitetsteorien.", forklar: true,
          punkter: ["Fysikkens lover er de samme i alle treghetssystemer", "Lysfarten i vakuum er den samme for alle observatører i treghetssystemer, uavhengig av farten til lyskilden og observatøren"],
          losning: ["1. Relativitetsprinsippet: fysikkens lover er de samme i alle treghetssystemer. Ingen forsøk kan avgjøre om et treghetssystem er i ro eller beveger seg med konstant fart.", "2. Lysfarten i vakuum er den samme, c, for alle observatører i treghetssystemer, uavhengig av hvordan lyskilden og observatøren beveger seg."] },
        { sp: `Hvor lang er levetiden til partikkelen målt i laboratoriet? Bruk at γ = ${gt}.`, symbol: "t", svar: t, enhet: "s", sif: 2, poeng: 1,
          losning: [`Partikkelens egen klokke måler egentiden t₀. Laboratoriet måler en lengre tid: t = γt₀ = ${gt} · ${k(t0)} μs = ${ME(t * 1e-6, 2, "s")}`],
          feil: [[(t0 / g) * 1e-6, "Tiden i laboratoriet er lengre enn egentiden: t = γt₀."]] },
      ],
    };
  } });

  mal({ id: "x1-magnet-spole", tittel: "Magnet som faller gjennom en spole", eksamen: { del: 1, kap: [KAP.ind], typer: ["forklaring"], temaer: ["induksjon"] }, lag() {
    return {
      tekst: "En stavmagnet slippes og faller rett ned gjennom en spole. Spolen er koblet til en datalogger som måler spenningen over spolen.",
      deler: [
        { sp: "Forklar hvorfor det blir en spenning over spolen når magneten faller gjennom den.", forklar: true,
          punkter: ["Den magnetiske fluksen gjennom spolen endrer seg, og en fluksendring induserer en spenning (Faradays lov, ε = −NΔΦ/Δt)"],
          losning: ["Når magneten nærmer seg og passerer spolen, endrer den magnetiske fluksen gjennom spolen seg. Ifølge Faradays induksjonslov gir en fluksendring en indusert spenning, ε = −N·dΦ/dt."] },
        { sp: "Spenningen har to topper med motsatt fortegn, og den andre toppen er størst. Forklar dette.", forklar: true,
          punkter: [["Fluksen øker når magneten kommer inn, og minker når den går ut, så spenningen skifter fortegn", 0.5], ["Magneten har større fart når den går ut, så fluksen endres raskere og spenningen blir større", 0.5]],
          losning: ["Når magneten kommer inn i spolen, øker fluksen. Når den går ut, minker fluksen. Endringen har motsatt fortegn, og det har spenningen også.", "Magneten faller fortere og fortere. Når den går ut av spolen, er farten større, så fluksen endrer seg raskere. Da blir spenningen større (og toppen smalere)."] },
        { sp: "Spolen kobles nå til en lyspære, så det kan gå strøm. Forklar hvorfor magneten faller saktere enn før.", forklar: true,
          punkter: ["Den induserte strømmen lager et magnetfelt som motvirker fluksendringen (Lenz' lov), så magneten får en kraft oppover", "Energibevaring: noe av den potensielle energien blir elektrisk energi (lys og varme i pæra), så magneten får mindre kinetisk energi"],
          losning: ["Med en lukket krets går det en indusert strøm. Ifølge Lenz' lov lager strømmen et magnetfelt som motvirker endringen: spolen frastøter magneten når den kommer, og trekker i den når den går. Begge deler gir en kraft oppover på magneten.", "Vi kan også se det fra energien: noe av den potensielle energien blir til elektrisk energi som lyser opp pæra. Da blir det mindre igjen til kinetisk energi."] },
      ],
    };
  } });

  mal({ id: "x1-fotoelektrisk", tittel: "Fotoner og fotoelektrisk effekt", eksamen: { del: 1, kap: [KAP.kvant], typer: ["regning", "forklaring"], temaer: ["fotoelektrisk-effekt"] }, lag(r) {
    const [lam, E] = r.velg([[310, 4.0], [413, 3.0], [496, 2.5], [620, 2.0]]), W = r.velg([1.5, 2.0, 2.5, 3.0].filter((w) => w < E - 0.2)), Ek = E - W;
    return {
      tekst: `Lys med bølgelengden ${lam} nm treffer en metallplate. Løsrivingsarbeidet for metallet er ${String(W).replace(".", ",")} eV. Du kan bruke at hc = 1240 eV · nm.`,
      deler: [
        { sp: "Hvor stor energi har hvert foton?", symbol: "E", svar: E, enhet: "eV", sif: 2, poeng: 1,
          losning: [`E = hc/λ = 1240 eV · nm / ${lam} nm = ${ME(E, 2, "eV")}`], feil: [[lam / 1240, "E = hc/λ: del hc på bølgelengden."]] },
        { sp: "Hvor stor er den største kinetiske energien til elektronene som blir slått løs?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "eV", sif: 2, poeng: 1,
          losning: [`E<sub>k,maks</sub> = hf − W = ${T(E, 2)} eV − ${String(W).replace(".", ",")} eV = ${ME(Ek, 2, "eV")}`], feil: [[E + W, "Løsrivingsarbeidet går med til å slå løs elektronet: E<sub>k</sub> = hf − W."]] },
        { sp: "Forklar to resultater fra forsøk med fotoelektrisk effekt som ikke kan forklares med at lys er bølger.", forklar: true,
          punkter: ["Det finnes en grensefrekvens: under den blir ingen elektroner slått løs, uansett hvor sterkt lyset er", "Den største kinetiske energien avhenger av frekvensen og ikke av intensiteten (og elektronene slås løs med en gang)"],
          losning: ["Med en bølgemodell skulle sterkt nok lys av alle frekvenser kunne slå løs elektroner. Men under grensefrekvensen skjer det ingenting, uansett intensitet.", "Med en bølgemodell skulle sterkere lys gitt raskere elektroner. Men den største kinetiske energien avhenger bare av frekvensen. Sterkere lys gir bare flere elektroner.", "Elektronene blir også slått løs med en gang, uten noen forsinkelse mens energien samles opp. Alt dette forklares med at lyset består av fotoner med energien hf."] },
      ],
    };
  } });

  mal({ id: "x1-ladninger", tittel: "To punktladninger", eksamen: { del: 1, kap: [KAP.el], typer: ["forklaring"], temaer: ["coulomb"] }, lag(r) {
    const f = r.velg([[2, "halveres", "4 ganger så stor"], [3, "blir en tredel så stor", "9 ganger så stor"]]);
    const galt = f[0] === 2 ? ["2 ganger så stor", "Halvparten så stor", "16 ganger så stor"] : ["3 ganger så stor", "En tredel så stor", "27 ganger så stor"];
    return {
      tekst: "To små kuler har like store positive ladninger og ligger et stykke fra hverandre.",
      deler: [
        { sp: "Skisser feltlinjene rundt de to ladningene.", forklar: true,
          punkter: [["Feltlinjene går ut fra ladningene og bøyer seg bort fra hverandre mellom kulene", 0.5], ["Det er ingen feltlinjer midt mellom kulene (der er feltet null), og langt unna ser feltet ut som fra én ladning", 0.5]],
          losning: ["Feltlinjene starter på de positive ladningene og går utover. Mellom kulene bøyer de seg bort fra hverandre, og midt mellom dem er feltet null.", "Langt unna ser feltet ut som feltet fra én ladning på 2q."] },
        { sp: `Avstanden mellom kulene ${f[1]}. Hvordan endres den elektriske kraften mellom dem?`, valg: [f[2], ...galt], poeng: 0.5,
          forklaring: `Coulombs lov: F = kq₁q₂/r². Når r ${f[1]}, blir kraften ${f[0]}² = ${f[0] ** 2} ganger så stor.` },
        { sp: "Hvor på linja mellom kulene er det elektriske feltet null? Forklar.", forklar: true,
          punkter: ["Midt mellom kulene, fordi feltene fra de to ladningene der er like store og motsatt rettet"],
          losning: ["Midt mellom kulene er avstanden til begge ladningene den samme, så feltene fra dem er like store. Feltet fra hver ladning peker bort fra den, altså i motsatte retninger. Summen blir null."] },
      ],
    };
  } });
})();
