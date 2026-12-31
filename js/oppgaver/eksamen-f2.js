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
  const { tall: T, medEnhet: ME } = OPPG;
  // Formlene i løsningsforslagene settes i matteskrift (js/oppgaver/matte.js)
  const mal = (m) => OPPG.mal({ ...m, lag: (r, K) => OPPG_MATTE.oppgave(m.lag(r, K)) });
  const FIG = OPPG_FIGUR, { svg, tekst: txt, pil, kule, r1, fyll } = FIG.deler;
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
    let s = `<rect x="150" y="20" width="190" height="170" ${fyll("felt")} stroke-width="1"/>`;
    for (let x = 175; x < 340; x += 35) for (let y = 45; y < 190; y += 35) s += `<g stroke-width="1" stroke-opacity=".55"><line x1="${x - 5}" y1="${y - 5}" x2="${x + 5}" y2="${y + 5}"/><line x1="${x - 5}" y1="${y + 5}" x2="${x + 5}" y2="${y - 5}"/></g>`;
    s += `<rect x="30" y="80" width="6" height="90" ${fyll("pluss")}/><rect x="100" y="80" width="6" height="40" ${fyll("minus")}/><rect x="100" y="132" width="6" height="38" ${fyll("minus")}/>`;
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
    const W = r.tall(1.5, 2.0, 2) * K.e;                         // løsrivningsarbeidet, i J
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
        { sp: "Vis at U = (h/e)·f − W/e, der W er løsrivningsarbeidet. Hvilken graf bør du lage for å finne h?", forklar: true,
          punkter: ["Einsteins likning hf = W + E<sub>k,maks</sub> med E<sub>k,maks</sub> = eU gir U = (h/e)·f − W/e", "U som funksjon av frekvensen f = c/λ blir en rett linje med stigningstall h/e"],
          losning: ["Energien til et foton går til å løsrive elektronet og til kinetisk energi: hf = W + E<sub>k,maks</sub> = W + eU.", "Vi deler på e: U = (h/e)·f − W/e. Regner vi om bølgelengdene til frekvenser med f = c/λ og lager en graf med U som funksjon av f, blir det en rett linje med stigningstall h/e og konstantledd −W/e."] },
        { sp: "Bruk målingene til å bestemme Plancks konstant h.", symbol: "h", svar: h, enhet: "J s", sif: 2, poeng: 2,
          losning: [`Frekvensene er f = c/λ: ${f.map((x) => T(x, 3)).join(", ")} Hz`, `Lineær regresjon av U mot f gir U = ${T(a, 3)} V/Hz · f ${b < 0 ? "−" : "+"} ${T(Math.abs(b), 3)} V`, `h = e · stigningstallet = 1,60 · 10⁻¹⁹ C · ${T(a, 3)} V s = ${ME(h, 2, "J s")}`],
          feil: [[a, "Stigningstallet er h/e. Gang med e for å finne h."]] },
        { sp: "Bestem løsrivningsarbeidet for metallet. Oppgi svaret i elektronvolt.", symbol: "W", svar: We, enhet: "eV", sif: 2, poeng: 1,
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

  mal({ id: "x2-leder-felt", tittel: "Magnetfeltet rundt en rett leder", eksamen: { del: 2, kap: [KAP.mag], typer: ["data", "regning", "forklaring"], temaer: ["felt-rundt-leder", "magnetisk-kraft"] }, lag(r, K) {
    const I = r.tall(5.0, 20, 2, "A"), avst = [2.0, 3.0, 4.0, 6.0, 8.0, 10.0];   // cm
    const Bm = avst.map((d) => Math.round(((K.km * I) / (d / 100)) * stoy(r, 0.02) * 1e7) / 10);   // µT med én desimal
    const xs = avst.map((d) => 100 / d), ys = Bm.map((b) => b * 1e-6);
    const { a } = regresjon(xs, ys), Ifunnet = a / K.km;
    const I2 = r.tall(2.0, 10, 2, "A"), d = r.tall(2.0, 8.0, 2, "cm"), l = r.tall(0.50, 2.0, 2, "m");
    const Bd = (K.km * Ifunnet) / (d / 100), F = Bd * I2 * l;
    return {
      tekst: "Noen elever måler den magnetiske flukstettheten B i ulike avstander r fra en lang, rett leder. Det går en konstant strøm I i lederen. De nullstiller måleren før de slår på strømmen. Tabellen viser målingene.",
      data: tabell([["r / cm", ...avst.map((x) => x.toFixed(1).replace(".", ","))], ["B / µT", ...Bm.map((b) => b.toFixed(1).replace(".", ","))]]),
      deler: [
        { sp: "Lederen står loddrett, og strømmen går oppover. Beskriv magnetfeltet rundt lederen. Lag gjerne en skisse sett ovenfra.", forklar: true,
          punkter: [["Feltlinjene er sirkler rundt lederen, med lederen i sentrum", 0.5], ["Sett ovenfra (strømmen mot oss) går feltlinjene mot klokka (høyrehåndsregelen), og feltet blir svakere lenger unna", 0.5]],
          losning: ["Feltlinjene er konsentriske sirkler rundt lederen.", "Med høyre tommel i strømretningen viser fingrene retningen på feltet: sett ovenfra, med strømmen mot oss, går feltlinjene mot klokka.", "Feltlinjene ligger tettere nær lederen, der feltet er sterkest."] },
        { sp: "Bruk målingene til å bestemme strømmen I i lederen.", symbol: "I", svar: Ifunnet, enhet: "A", sif: 2, poeng: 2,
          losning: ["Rundt en lang, rett leder er B = k<sub>m</sub>·I/r, der k<sub>m</sub> = 2,00 · 10⁻⁷ T m/A. B er proporsjonal med 1/r.", `Vi regner ut 1/r og lager en graf med B som funksjon av 1/r. Lineær regresjon gir stigningstallet ${T(a, 3)} T m.`, `Stigningstallet er k<sub>m</sub>·I, så I = ${T(a, 3)} T m / (2,00 · 10⁻⁷ T m/A) = ${ME(Ifunnet, 2, "A")}`],
          feil: [[Ifunnet / 100, "Gjør om avstandene til meter før du finner stigningstallet."], [Ifunnet * 1e6, "Gjør om µT til T."]] },
        { ingress: `Elevene setter opp en leder til, parallell med den første og i avstanden ${d} fra den. Strømmen i den nye lederen er ${I2} og går samme vei som strømmen i den første.`,
          sp: `Hvor stor magnetisk kraft virker på ${l} av den nye lederen? Bruk strømmen du fant i forrige deloppgave.`, symbol: "F", svar: F, enhet: "N", sif: 2, poeng: 2,
          losning: [`Feltet fra den første lederen ved den nye lederen: B = k<sub>m</sub>·I/d = 2,00 · 10⁻⁷ T m/A · ${T(Ifunnet, 3)} A / ${T(d / 100, 2)} m = ${ME(Bd, 3, "T")}`, `F = BI₂l = ${T(Bd, 3)} T · ${I2.t} A · ${l.t} m = ${ME(F, 2, "N")}`],
          feil: [[F * 100, "Gjør om avstanden til meter."], [Bd * I2, "Ta med lengden av lederen: F = BIl."]] },
        { sp: "Trekker lederne hverandre mot seg, eller frastøter de hverandre?", valg: ["De trekker hverandre mot seg", "De frastøter hverandre", "Det virker ingen kraft mellom dem, fordi feltene er like store"], poeng: 1,
          forklaring: "Feltet fra den første lederen står vinkelrett på den andre. Med høyrehåndsregelen for kraften F = Il × B peker kraften på den andre lederen mot den første. Parallelle strømmer som går samme vei, trekker hverandre mot seg." },
        { sp: "En annen gruppe glemmer å nullstille måleren, så alle målingene deres inneholder også jordmagnetfeltet. Hvordan påvirker det grafen og strømmen de finner?", forklar: true,
          punkter: [["Alle målingene blir like mye for store (eller små), så grafen blir flyttet opp eller ned og går ikke gjennom origo", 0.5], ["Stigningstallet blir det samme, så de finner riktig strøm hvis de bruker lineær regresjon med konstantledd (men feil hvis de tvinger linja gjennom origo)", 0.5]],
          losning: ["Jordmagnetfeltet er tilnærmet det samme der elevene måler, så det legger til omtrent den samme verdien i alle målingene.", "Grafen av B mot 1/r blir da flyttet opp eller ned og får et konstantledd. Stigningstallet endrer seg ikke, så strømmen blir riktig med lineær regresjon (ax + b). Tvinger de linja gjennom origo, får de feil stigningstall.", "(I praksis er det også retningen som teller: måleren måler bare komponenten i én retning.)"] },
      ],
    };
  } });

  mal({ id: "x2-generator", tittel: "Generator og kraftoverføring", eksamen: { del: 2, kap: [KAP.ind], typer: ["regning", "forklaring"], temaer: ["generator-transformator", "induksjon"] }, lag(r) {
    const N = r.heltall(100, 500, "", 50), b = r.tall(4.0, 12, 2, "cm"), B = r.tall(0.10, 0.50, 2, "T"), f = r.velg([25, 50]);
    const A = (b / 100) ** 2, w = 2 * Math.PI * f, e0 = N * B * A * w;
    const [Ug, Uo] = r.velg([[11, 132], [15, 300], [22, 420], [11, 66]]);
    const P = r.heltall(20, 90, "MW", 5), R = r.tall(2.0, 9.0, 2, "Ω");
    const Ihoy = (P * 1e6) / (Uo * 1e3), Ptap = Ihoy ** 2 * R, Ilav = (P * 1e6) / (Ug * 1e3), andel = (Ilav ** 2 * R) / (P * 1e6) * 100;
    r.krev(andel < 50);
    return {
      tekst: `En enkel generator har en kvadratisk spole med ${N} vindinger og sidekanter ${b}. Spolen roterer med frekvensen ${f} Hz i et homogent magnetfelt med flukstettheten ${B}. Rotasjonsaksen står vinkelrett på feltet.`,
      deler: [
        { sp: "Vis at den induserte spenningen er ε = NBAω · sin(ωt), der A er arealet av spolen og ω er vinkelfarten.", forklar: true,
          punkter: [["Fluksen gjennom én vinding er Φ = BA·cos(ωt) når spolen roterer med vinkelfarten ω", 0.5], ["Faradays lov: ε = −N·dΦ/dt = NBAω·sin(ωt)", 0.5]],
          losning: ["Vinkelen mellom feltet og normalen til spolen er ωt, så fluksen gjennom én vinding er Φ = BA·cos(ωt).", "Faradays induksjonslov: ε = −N·dΦ/dt = −NBA·(−ω·sin(ωt)) = NBAω·sin(ωt)."] },
        { sp: "Hvor stor er toppverdien til den induserte spenningen?", symbol: "ε<sub>0</sub>", svar: e0, enhet: "V", sif: 2, poeng: 1,
          losning: [`A = (${T(b / 100, 2)} m)² = ${T(A, 2)} m², ω = 2πf = ${T(w, 3)} rad/s`, `ε<sub>0</sub> = NBAω = ${N} · ${B.t} T · ${T(A, 2)} m² · ${T(w, 3)} s⁻¹ = ${ME(e0, 2, "V")}`],
          feil: [[N * B * A * f, "Vinkelfarten er ω = 2πf."], [B * A * w, "Ta med antall vindinger: ε<sub>0</sub> = NBAω."], [N * B * b * w, "Arealet er sidekanten i andre. Husk å gjøre om til meter."]] },
        { sp: "I hvilken stilling er spenningen størst? Forklar hvorfor spenningen er størst når fluksen er null.", forklar: true,
          punkter: ["Spenningen er størst når spolen er parallell med feltet (normalen står vinkelrett på feltet)", "Da er fluksen null, men den endrer seg raskest. Spenningen avhenger av endringen dΦ/dt, ikke av Φ"],
          losning: ["sin(ωt) = ±1 når cos(ωt) = 0, altså når planet til spolen er parallelt med feltet og fluksen er null.", "Spenningen er gitt av hvor raskt fluksen endrer seg. Grafen til cos(ωt) er brattest der den krysser null, så fluksen endrer seg raskest akkurat når den er null."] },
        { ingress: `Et kraftverk leverer effekten ${P}. Generatoren gir spenningen ${Ug} kV. En transformator øker spenningen til ${Uo} kV før kraften blir sendt i en ledning med resistansen ${R}.`,
          sp: "Hva er forholdet N<sub>s</sub>/N<sub>p</sub> mellom antall vindinger på sekundærsiden og primærsiden i transformatoren?", symbol: "N<sub>s</sub>/N<sub>p</sub>", svar: Uo / Ug, enhet: "ingen enhet", sif: 2, poeng: 1,
          losning: [`For en ideell transformator er U<sub>s</sub>/U<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub>, så N<sub>s</sub>/N<sub>p</sub> = ${Uo} kV / ${Ug} kV = ${T(Uo / Ug, 2)}`],
          feil: [[Ug / Uo, "Sekundærsiden har høyest spenning og flest vindinger."]] },
        { sp: "Hvor stor effekt går tapt som varme i ledningen?", symbol: "P<sub>tap</sub>", svar: Ptap, enhet: "W", sif: 2, poeng: 2,
          losning: [`Strømmen i ledningen: I = P/U = ${P.t} · 10⁶ W / (${Uo} · 10³ V) = ${T(Ihoy, 3)} A`, `P<sub>tap</sub> = RI² = ${R.t} Ω · (${T(Ihoy, 3)} A)² = ${ME(Ptap, 2, "W")}`],
          feil: [[(Uo * 1e3) ** 2 / R, `${Uo} kV er ikke spenningen over ledningen. Finn strømmen med I = P/U og bruk P = RI².`], [Ilav ** 2 * R, "Bruk spenningen etter transformatoren."]] },
        { sp: "Forklar hvorfor kraften blir overført med høy spenning, og hvorfor transformatoren bare virker med vekselspenning.", forklar: true,
          punkter: ["Samme effekt med høyere spenning gir mindre strøm, og tapet RI² blir mye mindre (tapet avtar med kvadratet av spenningen)", `Transformatoren virker ved induksjon: vekselstrømmen i primærspolen gir en fluks som endrer seg hele tiden i jernkjernen og induserer spenning i sekundærspolen. Likestrøm gir konstant fluks og ingen indusert spenning`],
          losning: [`P = UI, så med høyere spenning trengs mindre strøm. Tapet er RI², så det avtar med kvadratet av spenningen. Uten transformatoren (${Ug} kV) ville tapet vært ${T(andel, 2)} % av effekten.`, "En transformator har to spoler rundt samme jernkjerne. Vekselstrømmen i primærspolen gir en fluks som hele tiden endrer seg, og fluksendringen induserer en spenning i sekundærspolen (Faradays lov). Med likestrøm blir fluksen konstant, og da blir det ingen indusert spenning."] },
      ],
    };
  } });

  mal({ id: "x2-ramme-felt", tittel: "Ledningsramme som faller inn i et magnetfelt", eksamen: { del: 2, kap: [KAP.ind, KAP.mag], typer: ["regning", "forklaring", "programmering"], temaer: ["induksjon", "magnetisk-kraft"] }, lag(r, K) {
    const s = r.tall(0.080, 0.15, 2, "m"), H = r.tall(0.30, 0.60, 2, "m"), mg = r.heltall(10, 40, "g", 2), R = r.tall(0.020, 0.10, 2, "Ω");
    const B = r.tall(0.50, 1.0, 2, "T"), h = r.tall(0.050, 0.50, 2, "m");
    const m = mg / 1000, v0 = Math.sqrt(2 * K.g * h), e = B * s * v0, I = e / R, F = B * I * s, vt = (m * K.g * R) / (B * s) ** 2;
    r.krev(vt > 0.3 && vt < 6 && Math.abs(v0 - vt) > 0.15 * vt);
    let v = v0, y = 0;
    const dt = 1e-5;
    while (y < H) { const a = K.g - (B * s) ** 2 * v / (m * R); v += a * dt; y += v * dt; }
    r.krev(Math.abs(v - v0) > 0.05 * v0);
    const raskere = v0 > vt;
    const t = (x) => String(Number(x));
    const fig = (() => {
      let g = `<rect x="20" y="130" width="300" height="95" ${fyll("felt")} stroke-width="1"/>`;
      for (let x = 40; x < 320; x += 30) for (let yy = 148; yy < 225; yy += 28) g += `<circle cx="${x}" cy="${yy}" r="2.2" fill="currentColor" stroke="none" opacity=".6"/>`;
      g += `<rect x="130" y="15" width="80" height="70" stroke-width="2.4"/>`;
      g += txt(170, 50, "m, R", "middle", "");
      g += `<line x1="130" y1="95" x2="210" y2="95" stroke-width="1" stroke-dasharray="3 3"/>` + txt(170, 106, "s", "middle", 'font-style="italic"');
      g += `<line x1="222" y1="15" x2="222" y2="85" stroke-width="1" stroke-dasharray="3 3"/>` + txt(230, 50, "H", "start", 'font-style="italic"');
      g += `<line x1="100" y1="85" x2="100" y2="130" stroke-width="1" stroke-dasharray="3 3"/>` + txt(92, 108, "h", "end", 'font-style="italic"');
      g += txt(320, 116, "B ut av arket", "end");
      return svg(340, 235, g, "Rektangulær ledningsramme med bredde s og høyde H som henger i høyden h over et område med magnetfelt som peker ut av arket");
    })();
    return {
      tekst: `En rektangulær ledningsramme har bredden ${s}, høyden ${H}, massen ${mg} og resistansen ${R}. Rammen slippes fra ro med den nederste kanten i høyden ${h} over et område med et homogent magnetfelt. Feltet har flukstettheten ${B} og peker ut av arket. Rammen faller rett ned uten å rotere. Se bort fra luftmotstand.`,
      figur: fig,
      deler: [
        { sp: "Hvor stor fart har rammen når den nederste kanten kommer inn i feltet?", symbol: "v<sub>0</sub>", svar: v0, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`Mekanisk energi er bevart: v<sub>0</sub> = √(2gh) = √(2 · 9,81 m/s² · ${h.t} m) = ${ME(v0, 2, "m/s")}`], feil: [[2 * K.g * h, "Husk kvadratroten: v = √(2gh)."]] },
        { sp: "Hvor stor strøm går det i rammen like etter at den nederste kanten har kommet inn i feltet?", symbol: "I", svar: I, enhet: "A", sif: 2, poeng: 2,
          losning: [`Den nederste kanten skjærer feltlinjer: ε = Bsv<sub>0</sub> = ${B.t} T · ${s.t} m · ${T(v0, 3)} m/s = ${T(e, 3)} V`, `I = ε/R = ${T(e, 3)} V / ${R.t} Ω = ${ME(I, 2, "A")}`],
          feil: [[e, "Det er den induserte spenningen. Strømmen er I = ε/R."], [B * H * v0 / R, "Det er bare den nederste kanten (med bredden s) som er inne i feltet."]] },
        { sp: "Hvilken vei går strømmen i rammen, sett slik som i figuren?", valg: ["Med klokka", "Mot klokka", "Strømmen skifter retning hele tiden"], poeng: 1,
          forklaring: "Fluksen ut av arket gjennom rammen øker. Ifølge Lenz' lov lager den induserte strømmen et felt inn i arket inne i rammen, og det gir en strøm med klokka. Da går strømmen mot venstre i den nederste kanten, og kraften IL × B på den peker oppover." },
        { sp: "Vis at rammen etter hvert kan nå en konstant fart v<sub>t</sub> = mgR/(B²s²) hvis den er høy nok, og regn ut v<sub>t</sub>.", symbol: "v<sub>t</sub>", svar: vt, enhet: "m/s", sif: 2, poeng: 2,
          losning: ["Den magnetiske kraften på den nederste kanten er F = BIs = Bs · Bsv/R = B²s²v/R oppover.", `Farten er konstant når kraftsummen er null: B²s²v<sub>t</sub>/R = mg, så v<sub>t</sub> = mgR/(B²s²)`, `v<sub>t</sub> = ${T(m, 2)} kg · 9,81 m/s² · ${R.t} Ω / (${B.t} T · ${s.t} m)² = ${ME(vt, 2, "m/s")}`],
          feil: [[(m * K.g * R) / (B * s), "Kraften er F = B²s²v/R. Både B og s skal opphøyes i andre."]] },
        { sp: "Lag et program som finner farten til rammen når hele rammen har kommet inn i feltet.", forklar: true,
          punkter: ["Startverdier: farten v<sub>0</sub>, hvor langt rammen er kommet inn i feltet (y = 0) og et lite tidssteg", "Akselerasjonen a = g − B²s²v/(mR) regnes ut på nytt i hvert steg", "Løkke med Eulers metode som oppdaterer v og y til y = H, og skriver ut v"],
          losning: ["Mens rammen er på vei inn, er det bare den nederste kanten som er i feltet. Newtons 2. lov: ma = mg − B²s²v/R.",
            kode(["from numpy import sqrt", "", "g = 9.81", `m = ${t(m)}      # kg`, `R = ${t(R)}      # ohm`, `B = ${t(B)}      # T`, `s = ${t(s)}      # m`, `H = ${t(H)}      # m, høyden av rammen`, `h = ${t(h)}      # m`, "", "v = sqrt(2*g*h)  # farten når rammen kommer inn i feltet", "y = 0            # hvor langt rammen er kommet inn i feltet", "dt = 1e-5", "", "while y < H:", "    a = g - B**2*s**2*v/(m*R)", "    v = v + a*dt", "    y = y + v*dt", "", "print(v)"])] },
        { sp: "Kjør programmet. Hvor stor fart har rammen når hele rammen er kommet inn i feltet?", symbol: "v", svar: v, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`Programmet gir v = ${ME(v, 2, "m/s")}`],
          feil: [[v0, "Farten endrer seg mens rammen er på vei inn i feltet, fordi den magnetiske kraften virker."], [Math.sqrt(2 * K.g * (h + H)), "Den magnetiske kraften gjør negativt arbeid, så vi kan ikke bruke bevaring av mekanisk energi."]] },
        { sp: "Beskriv bevegelsen mens rammen er på vei inn i feltet, og når hele rammen er inne i feltet.", forklar: true,
          punkter: [raskere ? "På vei inn er v<sub>0</sub> større enn v<sub>t</sub>: den magnetiske kraften er større enn tyngden, så rammen bremser ned mot v<sub>t</sub>" : "På vei inn er v<sub>0</sub> mindre enn v<sub>t</sub>: tyngden er større enn den magnetiske kraften, så farten øker mot v<sub>t</sub>, men stadig langsommere",
            "Når hele rammen er inne i feltet, endrer ikke fluksen seg. Da går det ingen strøm og ingen magnetisk kraft, og rammen faller fritt med akselerasjonen g"],
          losning: [`v<sub>0</sub> = ${T(v0, 2)} m/s og v<sub>t</sub> = ${T(vt, 2)} m/s. ${raskere ? "Den magnetiske kraften er størst i starten og større enn tyngden, så rammen bremser. Når farten avtar, avtar også kraften, og farten nærmer seg v<sub>t</sub>." : "Tyngden er størst, så farten øker. Da øker den magnetiske kraften, og akselerasjonen blir mindre og mindre. Farten nærmer seg v<sub>t</sub>."}`, "Når hele rammen er inne i feltet, er fluksen konstant. Da blir det ingen indusert strøm og ingen magnetisk kraft, og rammen faller fritt med akselerasjonen g.", "Mens rammen er på vei inn, blir noe av den mekaniske energien til varme i rammen."] },
      ],
    };
  } });

  mal({ id: "x2-elektrondiffraksjon", tittel: "Elektrondiffraksjon", eksamen: { del: 2, kap: [KAP.kvant, KAP.el], typer: ["data", "regning", "forklaring"], temaer: ["de-broglie", "uskarphet"] }, lag(r, K) {
    const U = [2.0, 3.0, 4.0, 5.0, 6.0];   // kV
    const lamTeori = (u) => K.h / Math.sqrt(2 * K.me_kg * K.e * u * 1000);
    const lm = U.map((u) => Math.round(lamTeori(u) * stoy(r, 0.015) * 1e13) / 10);   // pm med én desimal
    const xs = U.map((u) => 1 / Math.sqrt(u * 1000)), { a0 } = regresjon(xs, lm.map((l) => l * 1e-12));
    const h = a0 * Math.sqrt(2 * K.me_kg * K.e);
    const Ua = r.tall(1.5, 8.0, 2, "kV"), la = lamTeori(Ua);
    const dx = r.velg([20, 50, 100, 200]), dv = K.h / (4 * Math.PI * K.me_kg * dx * 1e-9), v = Math.sqrt((2 * K.e * Ua * 1000) / K.me_kg);
    return {
      tekst: "I et elektrondiffraksjonsrør blir elektroner akselerert fra ro gjennom en spenning U. Så treffer de et tynt lag med grafitt, og på en skjerm ser vi lyse ringer. Fra diameteren til ringene kan vi finne bølgelengden λ til elektronene. Tabellen viser noen elevers målinger.",
      data: tabell([["U / kV", ...U.map((u) => u.toFixed(1).replace(".", ","))], ["λ / pm", ...lm.map((l) => l.toFixed(1).replace(".", ","))]]),
      deler: [
        { sp: "Vis at de Broglie-bølgelengden til elektronene er λ = h/√(2m<sub>e</sub>eU). Vi kan se bort fra relativistiske effekter.", forklar: true,
          punkter: [["Arbeidet fra feltet blir kinetisk energi: eU = ½mv² = p²/(2m), så p = √(2meU)", 0.5], ["de Broglie: λ = h/p = h/√(2meU)", 0.5]],
          losning: ["Elektronene starter i ro, så eU = E<sub>k</sub> = p²/(2m<sub>e</sub>). Da er p = √(2m<sub>e</sub>eU).", "de Broglie-bølgelengden er λ = h/p = h/√(2m<sub>e</sub>eU)."] },
        { sp: `Hvor stor er bølgelengden til elektronene når akselerasjonsspenningen er ${Ua}?`, symbol: "λ", svar: la, enhet: "m", sif: 2, poeng: 1,
          losning: [`λ = h/√(2m<sub>e</sub>eU) = 6,63 · 10⁻³⁴ J s / √(2 · 9,11 · 10⁻³¹ kg · 1,60 · 10⁻¹⁹ C · ${T(Ua * 1000, 2)} V) = ${ME(la, 2, "m")}`],
          feil: [[K.h / Math.sqrt(K.me_kg * K.e * Ua * 1000), "Den kinetiske energien er p²/(2m). Husk faktoren 2."], [K.h / Math.sqrt(2 * K.me_kg * K.e * Ua), "Gjør om kV til V."]] },
        { sp: "Lag en passende graf av målingene, og bruk den til å bestemme Plancks konstant.", symbol: "h", svar: h, enhet: "J s", sif: 2, poeng: 2,
          losning: ["Teorien gir λ = (h/√(2m<sub>e</sub>e)) · 1/√U. Vi lager en graf med λ som funksjon av 1/√U. Den skal bli en rett linje gjennom origo.", `Regresjon med en linje gjennom origo gir stigningstallet ${T(a0, 3)} m √V.`, `h = stigningstallet · √(2m<sub>e</sub>e) = ${T(a0, 3)} · √(2 · 9,11 · 10⁻³¹ kg · 1,60 · 10⁻¹⁹ C) = ${ME(h, 2, "J s")}`],
          feil: [[a0, "Stigningstallet er h/√(2m<sub>e</sub>e). Gang med √(2m<sub>e</sub>e)."]] },
        { sp: "Forklar hvorfor ringene viser at elektroner har bølgeegenskaper, og hvorfor ringene blir mindre når spenningen øker.", forklar: true,
          punkter: ["Ringene er et interferensmønster: bølger som blir spredt fra atomlagene i grafitten, forsterker hverandre bare i bestemte retninger. Partikler alene gir ikke et slikt mønster", "Større spenning gir større bevegelsesmengde og kortere bølgelengde (λ = h/p), og da blir vinklene og ringene mindre"],
          losning: ["Atomene i grafitten ligger i regelmessige lag, omtrent som et gitter. Bølger som blir spredt fra ulike lag, forsterker hverandre bare i bestemte vinkler. Det gir lyse ringer, akkurat som for røntgenstråler. Mønsteret kan bare forklares hvis elektronene oppfører seg som bølger.", "Med større spenning får elektronene større bevegelsesmengde og kortere bølgelengde. Avbøyningsvinkelen er omtrent proporsjonal med bølgelengden, så ringene blir mindre."] },
        { ingress: `Før elektronene treffer grafitten, går de gjennom en smal åpning med bredden ${dx} nm. Akselerasjonsspenningen er ${Ua}.`,
          sp: "Hvor stor er den minste uskarpheten i farten til elektronene på tvers av strålen?", symbol: "Δv", svar: dv, enhet: "m/s", sif: 2, poeng: 2,
          losning: ["Heisenbergs uskarphetsrelasjon: Δx · Δp ≥ h/(4π), med Δp = m<sub>e</sub>Δv.", `Δv ≥ h/(4π m<sub>e</sub> Δx) = 6,63 · 10⁻³⁴ J s / (4π · 9,11 · 10⁻³¹ kg · ${dx} · 10⁻⁹ m) = ${ME(dv, 2, "m/s")}`, `Til sammenlikning er farten langs strålen v = √(2eU/m<sub>e</sub>) = ${T(v, 2)} m/s, så strålen sprer seg bare lite.`],
          feil: [[dv * 4 * Math.PI, "Uskarphetsrelasjonen er Δx · Δp ≥ h/(4π)."], [dv * 2, "Uskarphetsrelasjonen er Δx · Δp ≥ h/(4π)."]] },
      ],
    };
  } });

  mal({ id: "x2-compton", tittel: "Comptonspredning av røntgenstråling", eksamen: { del: 2, kap: [KAP.kvant], typer: ["regning", "forklaring"], temaer: ["fotoner-som-partikler"] }, lag(r, K) {
    const lam = r.tall(40.0, 90.0, 3, "pm"), th = r.velg([90, 120, 180]);
    const L = lam * 1e-12, lc = K.h / (K.me_kg * K.c), dl = lc * (1 - cos(th)), L2 = L + dl;
    const E = (K.h * K.c) / L / K.e, p = K.h / L, E2 = (K.h * K.c) / L2 / K.e, Ek = E - E2;
    return {
      tekst: `Et røntgenfoton med bølgelengden ${lam} treffer et elektron som ligger i ro. Fotonet blir spredt med vinkelen ${th}° i forhold til den opprinnelige retningen. Comptonformelen er Δλ = (h/(m<sub>e</sub>c))·(1 − cos θ).`,
      deler: [
        { sp: "Hvor stor energi har fotonet før støtet? Oppgi svaret i elektronvolt.", symbol: "E", svar: E, enhet: "eV", sif: 3, poeng: 1,
          losning: [`E = hc/λ = 6,63 · 10⁻³⁴ J s · 3,00 · 10⁸ m/s / ${T(L, 3)} m = ${T(E * K.e, 3)} J = ${ME(E, 3, "eV")}`],
          feil: [[E * K.e, "Gjør om fra joule til elektronvolt: del på 1,60 · 10⁻¹⁹."]] },
        { sp: "Hvor stor bevegelsesmengde har fotonet før støtet?", symbol: "p", svar: p, enhet: "kg m/s", sif: 3, poeng: 1,
          losning: [`p = h/λ = 6,63 · 10⁻³⁴ J s / ${T(L, 3)} m = ${ME(p, 3, "kg m/s")}`], feil: [[p * K.c, "Bevegelsesmengden til et foton er p = h/λ."]] },
        { sp: "Hvor stor er bølgelengden til det spredte fotonet?", symbol: "λ'", svar: L2, enhet: "m", sif: 3, poeng: 1,
          losning: [`Δλ = h/(m<sub>e</sub>c) · (1 − cos ${th}°) = ${T(lc, 3)} m · ${T(1 - cos(th), 2)} = ${ME(dl, 3, "m")}`, `λ' = λ + Δλ = ${ME(L2, 3, "m")}`],
          feil: [[L - dl, "Fotonet mister energi, så bølgelengden blir større."]] },
        { sp: "Hvor stor kinetisk energi får elektronet? Oppgi svaret i elektronvolt.", symbol: "E<sub>k</sub>", svar: Ek, enhet: "eV", sif: 2, poeng: 1,
          losning: [`Energien til fotonet etter støtet: E' = hc/λ' = ${ME(E2, 3, "eV")}`, `Energien er bevart: E<sub>k</sub> = E − E' = ${ME(Ek, 2, "eV")}`],
          feil: [[E2, "Det er energien til fotonet etter støtet. Elektronet får differansen E − E'."]] },
        { sp: "Forklar hvorfor comptonspredning viser at fotoner har bevegelsesmengde, og hvorfor vi ikke merker effekten for synlig lys.", forklar: true,
          punkter: ["Forsøket kan forklares som et støt mellom to partikler der både energi og bevegelsesmengde er bevart. En klassisk bølge ville blitt spredt med samme bølgelengde", `Δλ er høyst 2h/(m<sub>e</sub>c) ≈ 5 pm. Det er en merkbar del av bølgelengden for røntgenstråling, men helt ubetydelig for synlig lys (400–700 nm)`],
          losning: ["Comptonformelen kan utledes ved å se på spredningen som et støt mellom et foton med energi hf og bevegelsesmengde h/λ og et elektron i ro. Den stemmer med målingene, så fotonet må ha bevegelsesmengde. Etter en klassisk bølgemodell skulle det spredte lyset hatt samme bølgelengde som det innkommende.", `Den største endringen er Δλ = 2h/(m<sub>e</sub>c) ≈ 4,9 pm. For røntgenstrålingen her er det ${T(dl / L * 100, 2)} % av bølgelengden. For synlig lys er det omtrent en milliondel, og det merker vi ikke.`] },
      ],
    };
  } });

  mal({ id: "x2-punktladninger", tittel: "Felt fra to punktladninger", eksamen: { del: 2, kap: [KAP.el], typer: ["regning", "forklaring"], temaer: ["coulomb"] }, lag(r, K) {
    const Q1 = r.tall(4.0, 9.0, 2, "nC"), Q2 = r.tall(1.0, 3.0, 2, "nC"), d = r.tall(10, 30, 2, "cm");
    r.krev(Q1 / Q2 > 1.8);
    const q1 = Q1 * 1e-9, q2 = Q2 * 1e-9, D = d / 100, a = D / 2;
    const E1 = (K.ke * q1) / a ** 2, E2 = (K.ke * q2) / a ** 2, E = E1 + E2, F = K.e * E, x = D / (Math.sqrt(Q1 / Q2) - 1);
    r.krev(Math.abs(D / (Math.sqrt(Q1 / Q2) + 1) - D / (Q1 / Q2 - 1)) > 0.08 * D / (Q1 / Q2 - 1));   // to feilsvar skal ikke gi samme tall
    return {
      tekst: `En liten kule med ladningen +${Q1} ligger i avstanden ${d} fra en annen liten kule med ladningen −${Q2}. Punktet P ligger midt mellom kulene.`,
      figur: FIG.ladninger({ q1: `+${Q1}`, q2: `−${Q2}` }),
      deler: [
        { sp: "Skisser feltlinjene rundt de to kulene.", forklar: true,
          punkter: [["Feltlinjene går ut fra den positive kula og inn mot den negative", 0.5], ["Bare en del av feltlinjene fra den positive kula ender på den negative (Q₁ er størst), resten går ut mot uendelig. Linjene ligger tettest nær kulene", 0.5]],
          losning: ["Feltlinjene starter på den positive ladningen og ender på den negative. Mellom kulene er de krumme buer.", `Q₁ er ${T(Q1 / Q2, 2)} ganger så stor som Q₂, så det går ${T(Q1 / Q2, 2)} ganger så mange feltlinjer ut fra Q₁ som det går inn i Q₂. Resten går utover og bort.`] },
        { sp: "Hvor stor er den elektriske feltstyrken i P?", symbol: "E", svar: E, enhet: "N/C", sif: 2, poeng: 2,
          losning: [`Avstanden fra hver kule til P er ${T(a, 2)} m.`, `Fra Q₁: E₁ = kQ₁/r² = 8,99 · 10⁹ N m²/C² · ${T(q1, 2)} C / (${T(a, 2)} m)² = ${T(E1, 3)} N/C, bort fra Q₁`, `Fra Q₂: E₂ = kQ₂/r² = ${T(E2, 3)} N/C, mot Q₂`, `Begge peker mot Q₂, så E = E₁ + E₂ = ${ME(E, 2, "N/C")}`],
          feil: [[E1 - E2, "Feltet peker bort fra den positive ladningen og mot den negative. I P peker begge feltene samme vei."], [(K.ke * (q1 + q2)) / D ** 2, "Avstanden fra hver kule til P er halve avstanden mellom kulene."]] },
        { sp: "Et elektron blir plassert i P. Hvor stor er den elektriske kraften på elektronet?", symbol: "F", svar: F, enhet: "N", sif: 2, poeng: 1,
          losning: [`F = eE = 1,60 · 10⁻¹⁹ C · ${T(E, 3)} N/C = ${ME(F, 2, "N")}`] },
        { sp: "Hvilken retning har kraften på elektronet?", valg: ["Mot den positive kula", "Mot den negative kula", "Vinkelrett på linja mellom kulene"], poeng: 0.5,
          forklaring: "Feltet i P peker mot den negative kula. Elektronet har negativ ladning, så kraften peker motsatt vei av feltet, mot den positive kula." },
        { sp: "På linja gjennom kulene finnes det et punkt der den elektriske feltstyrken er null. Hvor langt fra den negative kula ligger dette punktet?", symbol: "x", svar: x, enhet: "m", sif: 2, poeng: 2,
          losning: ["Mellom kulene peker begge feltene samme vei, så punktet ligger utenfor. Der må det ligge nærmest den minste ladningen, altså på utsiden av den negative kula.", "Med avstanden x fra Q₂: kQ₁/(d + x)² = kQ₂/x², så (d + x)/x = √(Q₁/Q₂)", `x = d/(√(Q₁/Q₂) − 1) = ${T(D, 2)} m / (√${T(Q1 / Q2, 3)} − 1) = ${ME(x, 2, "m")}`],
          feil: [[D / (Math.sqrt(Q1 / Q2) + 1), "Mellom kulene peker begge feltene samme vei, så feltet kan ikke være null der."], [D / (Q1 / Q2 - 1), "Feltet avtar med kvadratet av avstanden, så det blir en kvadratrot av forholdet mellom ladningene."]] },
      ],
    };
  } });

  mal({ id: "x2-oljedraape", tittel: "Svevende oljedråper og elementærladningen", eksamen: { del: 2, kap: [KAP.el], typer: ["data", "regning", "forklaring"], temaer: ["homogent-felt"] }, lag(r, K) {
    const d = r.tall(4.0, 8.0, 2, "mm"), D = d / 1000;
    const n = [1, 2, 3, 4, 5].map(() => 1 + Math.floor(r.tilf() * 6));
    const m = n.map(() => Math.round((1.0 + 4.0 * r.tilf()) * 100) / 100);   // i 10⁻¹⁵ kg
    const U = m.map((mm, i) => Math.round((mm * 1e-15 * K.g * D) / (n[i] * K.e) * stoy(r, 0.012)));
    r.krev(U.every((u) => u > 60 && u < 3000) && new Set(n).size >= 3);
    const q = m.map((mm, i) => (mm * 1e-15 * K.g * D) / U[i]), nn = q.map((x) => Math.round(x / 1.6e-19));
    r.krev(nn.every((k, i) => k === n[i]));
    const e = q.reduce((s, x) => s + x, 0) / nn.reduce((s, k) => s + k, 0);
    const k = (x) => String(x).replace(".", ",");
    return {
      tekst: `I et forsøk svever små, ladde oljedråper mellom to vannrette metallplater. Avstanden mellom platene er ${d}. Elevene finner massen til hver dråpe fra hvor raskt den faller når spenningen er slått av. Så justerer de spenningen U mellom platene til dråpen svever i ro. Tabellen viser målingene for fem dråper.`,
      data: tabell([["Dråpe", "1", "2", "3", "4", "5"], ["m / (10⁻¹⁵ kg)", ...m.map((x) => x.toFixed(2).replace(".", ","))], ["U / V", ...U.map(String)]]),
      deler: [
        { sp: "Dråpene er negativt ladd. Hvilken av platene må være positiv? Vis at ladningen til en dråpe som svever, er q = mgd/U.", forklar: true,
          punkter: [["Den elektriske kraften må peke oppover. For en negativ ladning peker kraften mot feltet, så den øvre plata må være positiv", 0.5], ["Dråpen svever: qE = mg, og E = U/d i et homogent felt, så q = mgd/U", 0.5]],
          losning: ["Tyngden peker nedover, så den elektriske kraften må peke oppover. Kraften på en negativ ladning er motsatt rettet av feltet, så feltet må peke nedover, fra den øvre plata. Den øvre plata er positiv.", "Kraftsummen er null: qE = mg. Mellom platene er feltet homogent med E = U/d. Da er qU/d = mg, og q = mgd/U."] },
        { sp: "Hvor stor ladning har dråpe 1?", symbol: "q", svar: q[0], enhet: "C", sif: 2, poeng: 1,
          losning: [`q = mgd/U = ${k(m[0].toFixed(2))} · 10⁻¹⁵ kg · 9,81 m/s² · ${T(D, 2)} m / ${U[0]} V = ${ME(q[0], 2, "C")}`],
          feil: [[q[0] * 1000, "Gjør om avstanden mellom platene til meter."], [(m[0] * 1e-15 * K.g) / U[0], "Feltstyrken er E = U/d. Ta med avstanden mellom platene."]] },
        { sp: "Regn ut ladningen til alle dråpene. Hva viser resultatene, og hvilken verdi for elementærladningen gir målingene?", symbol: "e", svar: e, enhet: "C", sif: 2, poeng: 2,
          losning: [`Ladningene er ${q.map((x) => T(x, 2)).join(", ")} C.`, `Alle er omtrent hele multipler av den samme minste ladningen: ${nn.join(", ")} ganger 1,6 · 10⁻¹⁹ C. Ladning kommer altså i «pakker» (ladningen er kvantisert).`, `Gjennomsnittet av q/n: e ≈ (sum av ladningene)/(sum av n) = ${ME(e, 2, "C")}`] },
        { sp: "Kan elevene være sikre på at den minste ladningen de har funnet, er elementærladningen? Forklar.", forklar: true,
          punkter: ["Nei: målingene viser bare at ladningene er hele multipler av en minste verdi. Hvis ingen dråper hadde hatt én elementærladning, kunne den sanne elementærladningen vært en brøkdel av det de fant. Mange målinger med ulike ladninger gjør det sikrere"],
          losning: ["Målingene viser at alle ladningene er hele multipler av omtrent 1,6 · 10⁻¹⁹ C. Hadde alle dråpene for eksempel hatt et partall elementærladninger, ville elevene funnet 2e og trodd det var den minste ladningen. Jo flere dråper med ulike ladninger, jo sikrere blir konklusjonen. Millikan målte tusenvis av dråper."] },
      ],
    };
  } });

  mal({ id: "x2-alfa-kjerne", tittel: "Alfapartikler mot en gullkjerne", eksamen: { del: 2, kap: [KAP.el], typer: ["regning", "forklaring", "programmering"], temaer: ["coulomb"] }, lag(r, K) {
    const Ek = r.tall(4.0, 8.0, 2, "MeV"), b = r.tall(2.0, 8.0, 2);   // b i 10⁻¹⁴ m
    const ma = 6.64e-27, q = 2 * K.e, Q = 79 * K.e, E = Ek * 1e6 * K.e, v0 = Math.sqrt((2 * E) / ma);
    const rmin = (K.ke * q * Q) / E, Fmax = (K.ke * q * Q) / rmin ** 2;
    // Samme utregning som programmet i løsningsforslaget
    let x = -2e-12, y = b * 1e-14, vx = v0, vy = 0;
    const dt = 1e-23, N = Math.floor(4e-12 / v0 / dt);
    for (let i = 0; i < N; i++) {
      const rr = Math.sqrt(x * x + y * y), F = (K.ke * q * Q) / rr ** 2;
      vx += (F * x) / rr / ma * dt; vy += (F * y) / rr / ma * dt; x += vx * dt; y += vy * dt;
    }
    const vinkel = grader(Math.atan2(vy, vx)), teori = 2 * grader(Math.atan(rmin / (2 * b * 1e-14)));
    r.krev(Math.abs(vinkel - teori) < 0.02 * teori);
    return {
      tekst: `I Rutherfords forsøk ble alfapartikler skutt mot en tynn gullfolie. En alfapartikkel har ladningen 2e og massen 6,64 · 10⁻²⁷ kg. En gullkjerne har ladningen 79e. I denne oppgaven har alfapartiklene den kinetiske energien ${Ek}. Vi ser bort fra at gullkjernen beveger seg, og fra relativistiske effekter.`,
      deler: [
        { sp: "Hvor stor fart har alfapartiklene?", symbol: "v", svar: v0, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`E<sub>k</sub> = ${Ek.t} · 10⁶ · 1,60 · 10⁻¹⁹ J = ${T(E, 3)} J`, `v = √(2E<sub>k</sub>/m) = √(2 · ${T(E, 3)} J / 6,64 · 10⁻²⁷ kg) = ${ME(v0, 2, "m/s")}`],
          feil: [[Math.sqrt(E / ma), "E<sub>k</sub> = ½mv², så v = √(2E<sub>k</sub>/m)."]] },
        { sp: "En alfapartikkel blir skutt rett mot en gullkjerne. Hvor nær kjernen kommer den?", symbol: "r", svar: rmin, enhet: "m", sif: 2, poeng: 2,
          losning: ["Den elektriske kraften bremser partikkelen. I det nærmeste punktet er farten null, og all den kinetiske energien er blitt elektrisk potensiell energi:", `E<sub>k</sub> = kqQ/r, så r = kqQ/E<sub>k</sub> = 8,99 · 10⁹ · 2 · 79 · (1,60 · 10⁻¹⁹ C)² / ${T(E, 3)} J = ${ME(rmin, 2, "m")}`],
          feil: [[rmin / 2, "Alfapartikkelen har ladningen 2e."], [rmin / 79, "Gullkjernen har ladningen 79e."], [Math.sqrt(rmin * 1e-15), "Den potensielle energien er kqQ/r, ikke kqQ/r²."]] },
        { sp: "Hvor stor er kraften på alfapartikkelen i det nærmeste punktet?", symbol: "F", svar: Fmax, enhet: "N", sif: 2, poeng: 1,
          losning: [`F = kqQ/r² = 8,99 · 10⁹ · 2 · 79 · (1,60 · 10⁻¹⁹ C)² / (${T(rmin, 3)} m)² = ${ME(Fmax, 2, "N")}`] },
        { ingress: `Nå kommer alfapartikkelen inn langs en linje som går i avstanden b = ${T(b, 2)} · 10⁻¹⁴ m fra kjernen. Kjernen ligger i origo, og partikkelen starter i (−2,0 · 10⁻¹² m, b) med farten v langs x-aksen.`,
          sp: "Lag et program som finner banen til alfapartikkelen og vinkelen den blir avbøyd med.", forklar: true,
          punkter: ["Kraften har størrelsen kqQ/r² og peker bort fra kjernen. Komponentene er F<sub>x</sub> = F·x/r og F<sub>y</sub> = F·y/r", "Løkke med et lite tidssteg som oppdaterer fart og posisjon, til partikkelen er langt unna kjernen", "Avbøyningsvinkelen finner vi fra fartskomponentene til slutt: tan θ = v<sub>y</sub>/v<sub>x</sub>"],
          losning: ["Kraften peker bort fra kjernen, langs vektoren (x, y). Vi lar partikkelen bevege seg til den har kommet like langt på den andre siden.",
            kode(["from numpy import sqrt, arctan2, degrees", "", "k = 8.99e9", "e = 1.60e-19", "q, Q = 2*e, 79*e", "m = 6.64e-27", `Ek = ${String(Number(Ek))}e6*e     # J`, `b = ${String(Number(b))}e-14       # m`, "", "v0 = sqrt(2*Ek/m)", "x, y = -2.0e-12, b", "vx, vy = v0, 0", "dt = 1e-23", "", "for i in range(int(4e-12/v0/dt)):", "    r = sqrt(x**2 + y**2)", "    F = k*q*Q/r**2", "    vx = vx + F*x/r/m*dt", "    vy = vy + F*y/r/m*dt", "    x = x + vx*dt", "    y = y + vy*dt", "", "print(degrees(arctan2(vy, vx)))"])] },
        { sp: "Kjør programmet. Hvor stor vinkel blir alfapartikkelen avbøyd med?", symbol: "θ", svar: vinkel, enhet: "°", sif: 2, poeng: 1,
          losning: [`Programmet gir θ = ${ME(vinkel, 2, "°")}`, `(Med en formel fra teorien for Rutherford-spredning, tan(θ/2) = r/(2b), blir θ = ${T(teori, 2)}°.)`] },
        { sp: "De fleste alfapartiklene gikk rett gjennom folien, men noen få ble avbøyd mye, og noen kom tilbake. Hva forteller dette om atomet?", forklar: true,
          punkter: ["Store avbøyninger krever en sterk kraft, så den positive ladningen og nesten all massen må være samlet i en liten kjerne", "Bare partikler som kommer svært nær kjernen (liten b), blir avbøyd mye. At det skjer sjelden, viser at kjernen er svært liten sammenliknet med atomet, som stort sett er tomt rom"],
          losning: ["For å snu en alfapartikkel trengs en kraft som bare kan komme fra en ladning samlet på et lite område, slik utregningene over viser. Den positive ladningen og nesten all massen sitter i kjernen.", `Avbøyningen er stor bare når partikkelen kommer innenfor omtrent 10⁻¹⁴ m fra kjernen. Atomene er omtrent 10⁻¹⁰ m store, så det skjer sjelden. De fleste partiklene går gjennom atomet nesten uten å bli påvirket.`] },
      ],
    };
  } });

  mal({ id: "x2-myoner", tittel: "Myoner fra den kosmiske strålingen", eksamen: { del: 2, kap: [KAP.rel], typer: ["regning", "forklaring"], temaer: ["tid-og-lengde", "relativistisk-energi"] }, lag(r, K) {
    const h = r.tall(10, 15, 2, "km"), b = r.velg([0.990, 0.995, 0.998]), T12 = 1.52e-6, E0 = 106;
    const v = b * K.c, t = (h * 1000) / v, g = 1 / Math.sqrt(1 - b * b), nk = t / T12, t0 = t / g, andel = 100 * 0.5 ** (t0 / T12), L = (h * 1000) / g, Ek = (g - 1) * E0 * 1e6;
    const bt = b.toFixed(3).replace(".", ",");
    return {
      tekst: `Myoner blir laget høyt oppe i atmosfæren når kosmisk stråling treffer molekyler i lufta. Noen myoner blir laget i høyden ${h} og beveger seg rett nedover med farten ${bt}c. Halveringstiden til myoner i ro er 1,52 µs, og hvileenergien er 106 MeV.`,
      deler: [
        { sp: "Hvor lang tid bruker myonene ned til bakken, målt fra jorda?", symbol: "t", svar: t, enhet: "s", sif: 2, poeng: 1,
          losning: [`t = h/v = ${T(h * 1000, 2)} m / (${bt} · 3,00 · 10⁸ m/s) = ${ME(t, 2, "s")}`] },
        { sp: "Hvor mange halveringstider er dette, hvis vi ikke tar hensyn til relativitetsteorien?", symbol: "n", svar: nk, enhet: "ingen enhet", sif: 2, poeng: 1,
          losning: [`n = t/T<sub>½</sub> = ${T(t, 3)} s / 1,52 · 10⁻⁶ s = ${T(nk, 2)}`, `Da ville bare (1/2)<sup>${T(nk, 2)}</sup> ≈ ${T(0.5 ** nk, 1)} av myonene nådd bakken, praktisk talt ingen.`] },
        { sp: "Hvor mange prosent av myonene når bakken når vi tar hensyn til tidsforlengelsen?", symbol: "andel", svar: andel, enhet: "%", sif: 2, poeng: 2,
          losning: [`γ = 1/√(1 − v²/c²) = 1/√(1 − ${bt}²) = ${T(g, 3)}`, `Tiden målt av myonene (egentiden) er t₀ = t/γ = ${T(t, 3)} s / ${T(g, 3)} = ${T(t0, 3)} s`, `Andelen som er igjen: (1/2)<sup>t₀/T½</sup> = (1/2)<sup>${T(t0 / T12, 3)}</sup> = ${ME(andel, 2, "%")}`],
          feil: [[100 * 0.5 ** (t * g / T12), "Det er klokkene i myonenes system som går saktere sett fra jorda. Myonene måler den korteste tiden: t₀ = t/γ."], [100 * (1 - 0.5 ** (t0 / T12)), "Det er andelen som har desintegrert. Finn andelen som er igjen."]] },
        { sp: "Hvor lang er strekningen ned til bakken i myonenes referansesystem? Forklar hvordan dette gir samme resultat som i forrige deloppgave.", symbol: "L", svar: L, enhet: "m", sif: 2, poeng: 2,
          losning: [`Sett fra myonene beveger jorda seg mot dem, og strekningen er lengdekontrahert: L = L₀/γ = ${T(h * 1000, 2)} m / ${T(g, 3)} = ${ME(L, 2, "m")}`, `Myonene lever sin vanlige halveringstid, men strekningen er kortere. Tiden blir L/v = ${T(L / v, 3)} s = t₀, akkurat som før. Begge systemene gir samme andel som når bakken.`],
          feil: [[h * 1000 * g, "Strekningen er kortest i systemet der den beveger seg: L = L₀/γ."]] },
        { sp: "Hvor stor kinetisk energi har et myon? Oppgi svaret i elektronvolt.", symbol: "E<sub>k</sub>", svar: Ek, enhet: "eV", sif: 2, poeng: 1,
          losning: [`E<sub>k</sub> = (γ − 1)·E₀ = (${T(g, 3)} − 1) · 106 MeV = ${ME(Ek, 2, "eV")}`],
          feil: [[g * E0 * 1e6, "Det er den totale energien. Den kinetiske energien er (γ − 1)E₀."], [0.5 * E0 * 1e6 * b * b, "Med en fart nær lysfarten må vi bruke det relativistiske uttrykket E<sub>k</sub> = (γ − 1)mc²."]] },
        { sp: "Myoner som når bakken, ble brukt som et tidlig bevis for den spesielle relativitetsteorien. Forklar hvorfor.", forklar: true,
          punkter: ["Uten relativitetsteorien ville nesten ingen myoner nådd bakken, men målinger viser at en stor del gjør det. Det stemmer med tidsforlengelse (eller lengdekontraksjon)"],
          losning: ["Ut fra halveringstiden i ro skulle nesten alle myonene ha desintegrert før de nådde bakken. Målinger viser at mange flere kommer fram, i samsvar med tidsforlengelsen. Forsøket er gjort ved å telle myoner på en fjelltopp og ved havnivå."] },
      ],
    };
  } });

  mal({ id: "x2-akselerator", tittel: "Protoner i en partikkelakselerator", eksamen: { del: 2, kap: [KAP.rel, KAP.mag], typer: ["regning", "forklaring"], temaer: ["relativistisk-energi", "magnetisk-kraft"] }, lag(r, K) {
    const Ek = r.tall(0.50, 5.0, 2, "GeV"), R = r.heltall(100, 900, "m", 10), E0 = 0.938, m = K.mp_kg;
    const g = 1 + Ek / E0, b = Math.sqrt(1 - 1 / g ** 2), bk = Math.sqrt((2 * Ek) / E0), p = g * m * b * K.c, B = p / (K.e * R);
    return {
      tekst: `I en partikkelakselerator får protoner den kinetiske energien ${Ek}. Hvileenergien til et proton er 938 MeV.`,
      deler: [
        { sp: "Hvor stor er γ-faktoren til protonene?", symbol: "γ", svar: g, enhet: "ingen enhet", sif: 3, poeng: 1,
          losning: [`E<sub>k</sub> = (γ − 1)E₀, så γ = 1 + E<sub>k</sub>/E₀ = 1 + ${Ek.t} GeV / 0,938 GeV = ${T(g, 3)}`], feil: [[Ek / E0, "Den totale energien er γE₀ = E₀ + E<sub>k</sub>."]] },
        { sp: "Hvor stor fart har protonene? Oppgi svaret som en andel av lysfarten.", symbol: "v", svar: b, enhet: "c", sif: 3, poeng: 1,
          losning: [`γ = 1/√(1 − v²/c²) gir v = c·√(1 − 1/γ²) = c·√(1 − 1/${T(g, 3)}²) = ${ME(b, 3, "c")}`] },
        { sp: "Hvilken fart ville vi fått hvis vi hadde brukt det klassiske uttrykket for kinetisk energi? Hva viser svaret?", symbol: "v", svar: bk, enhet: "c", sif: 2, poeng: 1,
          losning: [`½mv² = E<sub>k</sub> gir v = c·√(2E<sub>k</sub>/(mc²)) = c·√(2 · ${Ek.t} GeV / 0,938 GeV) = ${ME(bk, 2, "c")}`, "Det er større enn lysfarten, som er umulig. Det klassiske uttrykket gjelder bare når farten er mye mindre enn c."] },
        { sp: "Hvor stor bevegelsesmengde har protonene?", symbol: "p", svar: p, enhet: "kg m/s", sif: 2, poeng: 1,
          losning: [`p = γmv = ${T(g, 3)} · 1,673 · 10⁻²⁷ kg · ${T(b, 3)} · 3,00 · 10⁸ m/s = ${ME(p, 2, "kg m/s")}`], feil: [[m * b * K.c, "Den relativistiske bevegelsesmengden er p = γmv."]] },
        { ingress: `Protonene går i en sirkelbane med radien ${R}. Banen er styrt av et magnetfelt som står vinkelrett på farten.`,
          sp: "Hvor stor må den magnetiske flukstettheten være?", symbol: "B", svar: B, enhet: "T", sif: 2, poeng: 2,
          losning: ["Den magnetiske kraften evB er sentripetalkraften. Relativistisk gjelder fortsatt r = p/(eB) når vi bruker den relativistiske bevegelsesmengden.", `B = p/(eR) = ${T(p, 3)} kg m/s / (1,60 · 10⁻¹⁹ C · ${R.t} m) = ${ME(B, 2, "T")}`],
          feil: [[(m * b * K.c) / (K.e * R), "Bruk den relativistiske bevegelsesmengden p = γmv."]] },
        { sp: "Forklar hvorfor protonene aldri kan få en fart lik lysfarten, uansett hvor mye energi de får.", forklar: true,
          punkter: ["E<sub>k</sub> = (γ − 1)mc², og γ går mot uendelig når v går mot c. Det ville kreve uendelig mye energi", "Når farten nærmer seg c, gir mer energi nesten bare større γ og bevegelsesmengde, men knapt større fart"],
          losning: ["γ = 1/√(1 − v²/c²) vokser over alle grenser når v nærmer seg c. Den kinetiske energien (γ − 1)mc² blir da uendelig stor, så det trengs uendelig mye energi for å nå c.", `Her gir ${Ek.t} GeV farten ${T(b, 3)}c. Mer energi gir større γ og bevegelsesmengde, men farten øker bare litt nærmere c.`] },
      ],
    };
  } });

  mal({ id: "x2-dosert-sving", tittel: "Bil i en dosert sving", eksamen: { del: 2, kap: [KAP.sirkel], typer: ["regning", "forklaring"], temaer: ["sving"] }, lag(r, K) {
    const th = r.heltall(10, 30, "°"), R = r.heltall(80, 300, "m", 10), mu = r.tall(0.30, 0.80, 2), g = K.g;
    const s = sin(th), c = cos(th);
    r.krev(c - mu * s > 0.25);
    const v0 = Math.sqrt(g * R * Math.tan(th * RAD)), vmax = Math.sqrt((g * R * (s + mu * c)) / (c - mu * s)), kanStaa = mu >= Math.tan(th * RAD);
    return {
      tekst: `En sving på en veg har radien ${R} og er dosert med vinkelen ${th}. Figuren viser et tverrsnitt av vegen. Sentrum av svingen er til venstre.`,
      figur: FIG.dosert({ vinkel: Number(th) }),
      deler: [
        { sp: "Tegn kreftene på bilen når den kjører gjennom svingen uten at det trengs friksjon. Vis at farten da er v₀ = √(gr·tan θ).", forklar: true,
          punkter: [["Bare tyngden G og normalkraften N, som står vinkelrett på vegbanen. Summen peker vannrett inn mot sentrum", 0.5], ["Loddrett: N cos θ = mg. Vannrett: N sin θ = mv²/r. Vi deler likningene: tan θ = v²/(gr), så v₀ = √(gr·tan θ)", 1]],
          losning: ["Uten friksjon virker bare tyngden G = mg rett nedover og normalkraften N vinkelrett på vegbanen. Bilen går i en vannrett sirkel, så kraftsummen peker vannrett inn mot sentrum.", "Loddrett er det ingen akselerasjon: N cos θ = mg. Vannrett er kraftsummen sentripetalkraften: N sin θ = mv²/r.", "Vi deler den andre likningen på den første: tan θ = v²/(gr), og v₀ = √(gr·tan θ)."] },
        { sp: "Hvor stor er denne farten?", symbol: "v₀", svar: v0, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`v₀ = √(9,81 m/s² · ${R} · tan ${th}) = ${ME(v0, 2, "m/s")}`],
          feil: [[Math.sqrt(g * R * s), "Det skal være tan θ, ikke sin θ."], [Math.sqrt(g * R), "Ta med doseringen: v₀ = √(gr·tan θ)."]] },
        { sp: `Friksjonstallet mellom dekkene og vegen er ${mu.t}. Hva er den største farten bilen kan ha gjennom svingen uten å skli?`, symbol: "v<sub>maks</sub>", svar: vmax, enhet: "m/s", sif: 2, poeng: 2,
          losning: ["Ved den største farten vil bilen skli utover og oppover, så friksjonen R = μN peker nedover langs vegbanen.", "Loddrett: N cos θ − μN sin θ = mg. Vannrett: N sin θ + μN cos θ = mv²/r.", `Vi deler likningene: v² = gr·(sin θ + μ cos θ)/(cos θ − μ sin θ), så v<sub>maks</sub> = ${ME(vmax, 2, "m/s")}`],
          feil: [[Math.sqrt(mu * g * R), "Det er den største farten i en flat sving. Her må både normalkraften og friksjonen dekomponeres."], [Math.sqrt(g * R * (s + mu * c) / c), "Friksjonen har også en loddrett komponent nedover, μN sin θ."]] },
        { sp: "Kan bilen stå stille i svingen uten å skli ned? Begrunn svaret.", forklar: true,
          punkter: [kanStaa ? `Ja: bilen står stille hvis tan θ ≤ μ. Her er tan ${th} = ${T(Math.tan(th * RAD), 2)}, som er mindre enn μ = ${mu.t}` : `Nei: bilen står stille bare hvis tan θ ≤ μ. Her er tan ${th} = ${T(Math.tan(th * RAD), 2)}, som er større enn μ = ${mu.t}`],
          losning: ["En bil som står stille, er som en kloss på et skråplan. Den blir stående hvis den statiske friksjonen kan bli like stor som mg sin θ, altså hvis μ mg cos θ ≥ mg sin θ, eller tan θ ≤ μ.", `tan ${th} = ${T(Math.tan(th * RAD), 2)} og μ = ${mu.t}, så bilen ${kanStaa ? "kan" : "kan ikke"} stå stille.`] },
        { sp: `Det er glatt is på vegen, så friksjonen er nesten null. En bil kjører gjennom svingen med en fart som er større enn v₀. Beskriv og forklar hva som skjer.`, forklar: true,
          punkter: ["Kraftsummen N sin θ er for liten til å gi den sentripetalkraften som trengs, mv²/r. Bilen klarer ikke å følge sirkelen og glir utover og oppover i svingen"],
          losning: ["Uten friksjon er sentripetalkraften bare N sin θ, og den er akkurat stor nok ved farten v₀. Med større fart trengs større sentripetalkraft enn vegen kan gi, så bilen går i en større bue og sklir oppover og utover i svingen."] },
      ],
    };
  } });

  mal({ id: "x2-kjeglependel", tittel: "Kjeglependel: bestem tyngdeakselerasjonen", eksamen: { del: 2, kap: [KAP.sirkel], typer: ["data", "regning", "forklaring"], temaer: ["sirkelbevegelse"] }, lag(r, K) {
    const h = [0.20, 0.30, 0.40, 0.50, 0.60], gs = K.g;
    const Tm = h.map((x) => Math.round(2 * Math.PI * Math.sqrt(x / gs) * stoy(r, 0.012) * 100) / 100);
    const { a0 } = regresjon(h, Tm.map((t) => t * t)), g = (4 * Math.PI ** 2) / a0;
    const L = r.tall(0.70, 1.2, 2, "m"), mg = r.heltall(50, 200, "g", 10), hh = 0.40, S = (mg / 1000) * K.g * L / hh;
    return {
      tekst: "En liten kule henger i en snor og går i en vannrett sirkel, slik at snora beskriver en kjegle. Høyden h er den loddrette avstanden fra opphengspunktet ned til planet som kula går i. Noen elever måler omløpstiden T for ulike høyder h.",
      figur: FIG.kjegle({ vinkel: 35 }),
      data: tabell([["h / m", ...h.map((x) => x.toFixed(2).replace(".", ","))], ["T / s", ...Tm.map((t) => t.toFixed(2).replace(".", ","))]]),
      deler: [
        { sp: "Tegn kreftene på kula. Vis at omløpstiden er T = 2π√(h/g).", forklar: true,
          punkter: ["Bare snordraget S og tyngden G. Loddrett: S cos α = mg. Vannrett: S sin α = mv²/r, så tan α = v²/(gr)", "Med r = h·tan α og T = 2πr/v blir T² = 4π²r/(g tan α) = 4π²h/g, altså T = 2π√(h/g)"],
          losning: ["Kreftene er snordraget S langs snora og tyngden G = mg. Kraftsummen er sentripetalkraften og peker vannrett inn mot sentrum av sirkelen.", "Loddrett: S cos α = mg. Vannrett: S sin α = mv²/r. Vi deler: tan α = v²/(gr), så v² = gr·tan α.", "Fra figuren er r = h·tan α. Da er T² = (2πr/v)² = 4π²r²/(gr·tan α) = 4π²r/(g·tan α) = 4π²h/g, og T = 2π√(h/g)."] },
        { sp: "Bruk målingene til å bestemme tyngdeakselerasjonen g.", symbol: "g", svar: g, enhet: "m/s²", sif: 2, poeng: 2,
          losning: ["T² = (4π²/g)·h, så en graf med T² som funksjon av h blir en rett linje gjennom origo med stigningstall 4π²/g.", `T²: ${Tm.map((t) => T(t * t, 3)).join(", ")} s²`, `Regresjon gjennom origo gir stigningstallet ${T(a0, 3)} s²/m.`, `g = 4π²/stigningstallet = ${ME(g, 2, "m/s²")}`],
          feil: [[a0, "Stigningstallet er 4π²/g. Løs for g."]] },
        { sp: "Forklar hvorfor omløpstiden ikke avhenger av massen til kula.", forklar: true,
          punkter: ["Både tyngden og den kraften som trengs (mv²/r), er proporsjonale med massen, så massen forkortes bort (T = 2π√(h/g) inneholder ikke m)"],
          losning: ["Tyngden mg bestemmer snordraget, og snordraget gir sentripetalkraften mv²/r. Alle leddene er proporsjonale med m, så massen forkortes bort."] },
        { ingress: `Kula har massen ${mg}, og snora har lengden ${L}. Den går rundt slik at h = 0,40 m.`,
          sp: "Hvor stort er snordraget?", symbol: "S", svar: S, enhet: "N", sif: 2, poeng: 1,
          losning: [`cos α = h/L = 0,40 m / ${L.t} m`, `S = mg/cos α = mgL/h = ${T(mg / 1000, 2)} kg · 9,81 m/s² · ${L.t} m / 0,40 m = ${ME(S, 2, "N")}`],
          feil: [[(mg / 1000) * K.g, "Snordraget er større enn tyngden: bare den loddrette komponenten S cos α er like stor som mg."], [(mg / 1000) * K.g * hh / L, "S cos α = mg, med cos α = h/L. Da er S = mgL/h."]] },
      ],
    };
  } });

  mal({ id: "x2-pendel-program", tittel: "Pendel med stort utslag", eksamen: { del: 2, kap: [KAP.sirkel], typer: ["regning", "forklaring", "programmering"], temaer: ["loddrett-sirkel"] }, lag(r, K) {
    const th = r.heltall(65, 85, "°", 5), L = r.tall(0.50, 2.0, 2, "m"), mg = r.heltall(100, 500, "g", 50), m = mg / 1000, g = K.g;
    const v = Math.sqrt(2 * g * L * (1 - cos(th))), S = m * g + (m * v * v) / L, vfull = Math.sqrt(5 * g * L);
    let a = th * RAD, w = 0, t = 0;
    const dt = 1e-5;
    while (a > 0) { const al = (-g / L) * Math.sin(a); w += al * dt; a += w * dt; t += dt; }
    const Tp = 4 * t, T0 = 2 * Math.PI * Math.sqrt(L / g);
    return {
      tekst: `En kule med massen ${mg} henger i en lett snor med lengden ${L}. Kula blir trukket ut til snora danner vinkelen ${th} med loddlinja, og blir sluppet fra ro. Se bort fra luftmotstand.`,
      figur: FIG.pendel({ vinkel: Number(th) }),
      deler: [
        { sp: "Hvor stor fart har kula i det laveste punktet?", symbol: "v", svar: v, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`Kula faller høyden h = L(1 − cos θ) = ${T(L * (1 - cos(th)), 3)} m.`, `Energibevaring: v = √(2gh) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt(2 * g * L), "Kula faller ikke hele snorlengden. Høydeforskjellen er L(1 − cos θ)."]] },
        { sp: "Hvor stort er snordraget i det laveste punktet?", symbol: "S", svar: S, enhet: "N", sif: 2, poeng: 2,
          losning: ["I det laveste punktet peker sentripetalkraften oppover: S − mg = mv²/r", `S = mg + mv²/L = ${T(m, 2)} kg · 9,81 m/s² + ${T(m, 2)} kg · (${T(v, 3)} m/s)² / ${L.t} m = ${ME(S, 2, "N")}`],
          feil: [[m * g, "Kula er i sirkelbevegelse, så snordraget må også gi sentripetalkraften."], [(m * v * v) / L, "Snordraget må også holde igjen tyngden: S − mg = mv²/r."], [m * g - (m * v * v) / L, "I bunnen peker sentripetalkraften oppover, mot opphengspunktet."]] },
        { sp: "Hvor stor fart må kula minst ha i det laveste punktet for å gå en hel runde med stram snor?", symbol: "v", svar: vfull, enhet: "m/s", sif: 2, poeng: 2,
          losning: ["Snora er akkurat stram på toppen når S = 0 der: mg = mv<sub>topp</sub>²/L, så v<sub>topp</sub>² = gL.", "Energibevaring fra bunnen til toppen (høyden 2L): ½mv² = ½mv<sub>topp</sub>² + mg·2L, så v² = gL + 4gL = 5gL", `v = √(5gL) = ${ME(vfull, 2, "m/s")}`],
          feil: [[Math.sqrt(4 * g * L), "På toppen må kula fortsatt ha farten √(gL) for at snora skal være stram."], [Math.sqrt(g * L), "Det er den minste farten på toppen. Bruk energibevaring for å finne farten i bunnen."]] },
        { sp: "Svingetiden for en pendel med små utslag er T = 2π√(L/g). Lag et program som finner svingetiden for pendelen i denne oppgaven.", forklar: true,
          punkter: ["Vinkelakselerasjonen er α = −(g/L)·sin θ (fra tyngdens komponent langs banen, −mg sin θ = mLα)", "Løkke med Eulers metode som oppdaterer vinkelfarten og vinkelen med et lite tidssteg, til kula er i det laveste punktet (θ = 0)", "Tiden fram til det laveste punktet er en firedel av svingetiden"],
          losning: ["Tyngdens komponent langs banen er −mg sin θ, og akselerasjonen langs banen er Lα. Da er α = −(g/L)·sin θ.",
            kode(["from numpy import sin, radians", "", "g = 9.81", `L = ${String(Number(L))}       # m`, `theta = radians(${th})`, "omega = 0", "t = 0", "dt = 1e-5", "", "while theta > 0:", "    alpha = -g/L*sin(theta)", "    omega = omega + alpha*dt", "    theta = theta + omega*dt", "    t = t + dt", "", "print(4*t)    # svingetiden"])] },
        { sp: "Kjør programmet. Hvor lang er svingetiden?", symbol: "T", svar: Tp, enhet: "s", sif: 2, poeng: 1,
          losning: [`Programmet gir T = ${ME(Tp, 2, "s")}`, `Formelen for små utslag gir ${T(T0, 2)} s.`], feil: [[T0, "Formelen T = 2π√(L/g) gjelder bare for små utslag."]] },
        { sp: "Forklar hvorfor svingetiden blir lengre enn formelen for små utslag gir.", forklar: true,
          punkter: ["Formelen bygger på sin θ ≈ θ. For store vinkler er sin θ mindre enn θ, så kraften tilbake mot likevekt og akselerasjonen blir mindre enn formelen forutsetter, og kula bruker lengre tid"],
          losning: ["For små vinkler er sin θ ≈ θ, og bevegelsen blir harmonisk med T = 2π√(L/g). For store vinkler er sin θ mindre enn θ. Kraften som trekker kula tilbake, er da mindre enn i den harmoniske modellen, så kula bruker lengre tid på en svingning."] },
      ],
    };
  } });

  mal({ id: "x2-maaner-kepler", tittel: "Månene til en kjempeplanet", eksamen: { del: 2, kap: [KAP.grav, KAP.sirkel], typer: ["data", "regning", "forklaring"], temaer: ["satellitter", "gravitasjonsloven"] }, lag(r, K) {
    // Ekte data: midlere baneradius (km) og omløpstid (døgn)
    const P = r.velg([
      { navn: "Jupiter", R: 7.15e7, maaner: [["Io", 421.7e3, 1.769], ["Europa", 671.0e3, 3.551], ["Ganymedes", 1070.4e3, 7.155], ["Callisto", 1882.7e3, 16.689]] },
      { navn: "Saturn", R: 6.03e7, maaner: [["Tethys", 294.6e3, 1.888], ["Dione", 377.4e3, 2.737], ["Rhea", 527.1e3, 4.518], ["Titan", 1221.9e3, 15.945]] },
    ]);
    const rs = P.maaner.map((x) => x[1] * 1e3), Ts = P.maaner.map((x) => x[2] * 86400);
    const { a0 } = regresjon(rs.map((x) => x ** 3), Ts.map((t) => t * t)), M = (4 * Math.PI ** 2) / (K.G * a0);
    const gR = (K.G * M) / P.R ** 2, vu = Math.sqrt((2 * K.G * M) / P.R);
    const tall = (x, n) => x.toFixed(n).replace(".", ",");
    return {
      tekst: `Tabellen viser baneradien r og omløpstiden T for fire av månene til ${P.navn}. Vi regner banene som sirkler. Radien til ${P.navn} er ${T(P.R, 3)} m.`,
      data: tabell([["Måne", ...P.maaner.map((x) => x[0])], ["r / (10³ km)", ...P.maaner.map((x) => tall(x[1] / 1e3, 1))], ["T / døgn", ...P.maaner.map((x) => tall(x[2], 3))]]),
      deler: [
        { sp: "Vis at T² = (4π²/(γM))·r³ for en måne i sirkelbane rundt en planet med massen M.", forklar: true,
          punkter: ["Gravitasjonskraften er sentripetalkraften: γMm/r² = mv²/r, så v² = γM/r", "Med v = 2πr/T: 4π²r²/T² = γM/r, så T² = (4π²/(γM))·r³"],
          losning: ["Gravitasjonskraften fra planeten er den eneste kraften på månen og gir sentripetalkraften: γMm/r² = mv²/r, altså v² = γM/r.", "Én runde tar tiden T, så v = 2πr/T. Innsatt: 4π²r²/T² = γM/r, og T² = (4π²/(γM))·r³. Dette er Keplers tredje lov."] },
        { sp: `Bruk målingene til å bestemme massen til ${P.navn}.`, symbol: "M", svar: M, enhet: "kg", sif: 3, poeng: 2,
          losning: ["Vi gjør om til SI-enheter og lager en graf med T² som funksjon av r³. Den skal bli en rett linje gjennom origo med stigningstall 4π²/(γM).", `Regresjon gjennom origo gir stigningstallet ${T(a0, 3)} s²/m³.`, `M = 4π²/(γ · stigningstallet) = 4π² / (6,67 · 10⁻¹¹ N m²/kg² · ${T(a0, 3)} s²/m³) = ${ME(M, 3, "kg")}`],
          feil: [[M / 1e9, "Gjør om kilometer til meter før du regner ut r³."], [M * 86400 ** 2, "Gjør om døgn til sekunder."]] },
        { sp: `Hvor stor er gravitasjonsfeltstyrken ved «overflaten» av ${P.navn} (toppen av skylaget)?`, symbol: "g", svar: gR, enhet: "m/s²", sif: 2, poeng: 1,
          losning: [`g = γM/R² = 6,67 · 10⁻¹¹ · ${T(M, 3)} / (${T(P.R, 3)})² m/s² = ${ME(gR, 2, "m/s²")}`] },
        { sp: `Hvor stor er unnslipningsfarten fra overflaten av ${P.navn}?`, symbol: "v<sub>u</sub>", svar: vu / 1000, enhet: "km/s", sif: 3, poeng: 1,
          losning: ["Ved unnslipningsfarten er den mekaniske energien null: ½mv² − γMm/R = 0", `v<sub>u</sub> = √(2γM/R) = ${ME(vu / 1000, 3, "km/s")}`],
          feil: [[Math.sqrt((K.G * M) / P.R) / 1000, "Det er banefarten i en sirkelbane rett over overflaten. Unnslipning krever ½mv² = γMm/R."]] },
        { sp: "Kan vi bruke målingene til å finne massene til månene? Forklar.", forklar: true,
          punkter: ["Nei: massen til månen forkortes bort i Newtons 2. lov (γMm/r² = mv²/r). Banen avhenger bare av massen til planeten"],
          losning: ["Massen m til månen står på begge sider av likningen γMm/r² = mv²/r og forkortes bort. Omløpstiden og baneradien avhenger derfor bare av massen til planeten, og vi kan ikke finne massene til månene på denne måten."] },
      ],
    };
  } });

  mal({ id: "x2-skudd-opp", tittel: "Prosjektil skutt rett opp fra jorda", eksamen: { del: 2, kap: [KAP.grav], typer: ["regning", "forklaring", "programmering"], temaer: ["gravitasjonsenergi", "gravitasjonsloven"] }, lag(r, K) {
    const v0 = r.tall(3.0, 9.0, 2, "km/s"), GM = K.G * JORDA.M, R = JORDA.R, v = v0 * 1000;
    const hk = (v * v) / (2 * K.g), h = 1 / (1 / R - (v * v) / (2 * GM)) - R, vu = Math.sqrt((2 * GM) / R);
    let y = 0, u = v, t = 0;
    const dt = 0.01;
    while (u > 0) { const a = -GM / (R + y) ** 2; u += a * dt; y += u * dt; t += dt; }
    r.krev(Math.abs(t - v / K.g) > 0.06 * t && Math.abs(h - hk) > 0.06 * h);
    return {
      tekst: `Et prosjektil blir skutt rett opp fra jordoverflaten med farten ${v0}. Se bort fra luftmotstand og fra at jorda roterer. Jorda har massen ${T(JORDA.M, 3)} kg og radien ${T(R, 3)} m.`,
      deler: [
        { sp: "Hvor høyt ville prosjektilet kommet hvis tyngdeakselerasjonen var 9,81 m/s² hele veien?", symbol: "h", svar: hk, enhet: "m", sif: 2, poeng: 1,
          losning: [`½mv₀² = mgh gir h = v₀²/(2g) = (${T(v, 2)} m/s)² / (2 · 9,81 m/s²) = ${ME(hk, 2, "m")}`] },
        { sp: "Hvor høyt kommer prosjektilet egentlig?", symbol: "h", svar: h, enhet: "m", sif: 2, poeng: 2,
          losning: ["Gravitasjonskraften avtar med høyden, så vi bruker den potensielle energien E<sub>p</sub> = −γMm/r.", "½mv₀² − γMm/R = −γMm/(R + h), så 1/(R + h) = 1/R − v₀²/(2γM)", `R + h = ${T(R + h, 3)} m, og h = ${ME(h, 2, "m")}`],
          feil: [[hk, "Tyngdeakselerasjonen avtar med høyden. Bruk E<sub>p</sub> = −γMm/r."]] },
        { sp: "Forklar hvorfor svaret blir større enn i den første deloppgaven.", forklar: true,
          punkter: ["Gravitasjonskraften avtar med avstanden fra jorda (γMm/r²), så prosjektilet blir bremset mindre enn med konstant g og kommer høyere"],
          losning: ["Gravitasjonskraften avtar med kvadratet av avstanden fra sentrum av jorda. Høyt oppe blir prosjektilet bremset mindre enn med g = 9,81 m/s², så det kommer lenger."] },
        { sp: "Hvor stor fart måtte prosjektilet hatt for at det aldri skulle kommet tilbake?", symbol: "v<sub>u</sub>", svar: vu / 1000, enhet: "km/s", sif: 3, poeng: 1,
          losning: ["Den mekaniske energien må være minst null: ½mv² − γMm/R = 0", `v<sub>u</sub> = √(2γM/R) = ${ME(vu / 1000, 3, "km/s")}`],
          feil: [[Math.sqrt(GM / R) / 1000, "Det er farten i en sirkelbane rett over bakken. Unnslipning krever ½mv² = γMm/R."]] },
        { sp: "Lag et program som finner hvor lang tid prosjektilet bruker opp til det høyeste punktet.", forklar: true,
          punkter: ["Akselerasjonen a = −γM/(R + y)² regnes ut på nytt i hvert steg", "Løkke med Eulers metode som oppdaterer fart, høyde og tid, til farten blir null, og skriver ut tiden"],
          losning: ["Akselerasjonen avhenger av høyden, så vi regner den ut på nytt i hvert tidssteg.",
            kode(["G = 6.67e-11", "M = 5.97e24      # kg", "R = 6.37e6       # m", "", `v = ${String(v)}         # m/s`, "y = 0", "t = 0", "dt = 0.01", "", "while v > 0:", "    a = -G*M/(R + y)**2", "    v = v + a*dt", "    y = y + v*dt", "    t = t + dt", "", "print(t, y)"])] },
        { sp: "Kjør programmet. Hvor lang tid bruker prosjektilet opp til det høyeste punktet?", symbol: "t", svar: t, enhet: "s", sif: 2, poeng: 1,
          losning: [`Programmet gir t = ${ME(t, 2, "s")} (og høyden ${T(y, 3)} m, som stemmer med energiutregningen).`],
          feil: [[v / K.g, "Med konstant g blir tiden v₀/g. Her avtar g med høyden, så tiden blir lengre."]] },
      ],
    };
  } });

  mal({ id: "x2-kast-video", tittel: "Videoanalyse av et skrått kast", eksamen: { del: 2, kap: [KAP.to], typer: ["data", "regning", "forklaring"], temaer: ["kast", "bevegelsesvektorer"] }, lag(r, K) {
    const v0 = r.tall(8.0, 14, 2), th = r.heltall(30, 60, "°", 5);
    const vx = v0 * cos(th), vy = v0 * sin(th), ts = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
    const st = () => (r.tilf() - 0.5) * 0.02;   // målefeil på omtrent ±1 cm
    const xs = ts.map((t) => Math.round((vx * t + (t ? st() : 0)) * 100) / 100), ys = ts.map((t) => Math.round((vy * t - 0.5 * K.g * t * t + (t ? st() : 0)) * 100) / 100);
    r.krev(ys.every((y, i) => i === 0 || y > 0));
    // Andregradsregresjon y = c0 + c1 t + c2 t² (normallikningene løst med Cramers regel)
    const S = (f) => ts.reduce((s, t, i) => s + f(t, i), 0);
    const A = [[ts.length, S((t) => t), S((t) => t * t)], [S((t) => t), S((t) => t * t), S((t) => t ** 3)], [S((t) => t * t), S((t) => t ** 3), S((t) => t ** 4)]];
    const bv = [S((t, i) => ys[i]), S((t, i) => t * ys[i]), S((t, i) => t * t * ys[i])];
    const det = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const kol = (j) => A.map((rad, i) => rad.map((x, k) => (k === j ? bv[i] : x))), D = det(A);
    const c1 = det(kol(1)) / D, c2 = det(kol(2)) / D, g = -2 * c2;
    const { a: ax } = regresjon(ts, xs), vinkel = grader(Math.atan(c1 / ax)), L = (2 * ax * c1) / g;
    const k = (x) => x.toFixed(2).replace(".", ",");
    return {
      tekst: "Noen elever filmer en ball som blir kastet skrått oppover fra bakken. Med et videoanalyseprogram finner de posisjonen til ballen hvert tidels sekund. Tabellen viser den vannrette posisjonen x og den loddrette posisjonen y, målt fra startpunktet.",
      data: tabell([["t / s", ...ts.map((t) => t.toFixed(1).replace(".", ","))], ["x / m", ...xs.map(k)], ["y / m", ...ys.map(k)]]),
      deler: [
        { sp: "Forklar hvorfor vi venter at x er en lineær funksjon og y en andregradsfunksjon av tiden.", forklar: true,
          punkter: [["Uten luftmotstand virker bare tyngden, som er loddrett. Den vannrette farten er konstant, så x = v<sub>0x</sub>·t", 0.5], ["Loddrett er akselerasjonen konstant lik −g, så y = v<sub>0y</sub>·t − ½gt²", 0.5]],
          losning: ["Den eneste kraften er tyngden, som peker loddrett nedover. Vannrett er det ingen kraft, så den vannrette farten er konstant og x = v<sub>0x</sub>·t.", "Loddrett er akselerasjonen konstant, a<sub>y</sub> = −g. Da blir y = v<sub>0y</sub>·t − ½gt², en andregradsfunksjon."] },
        { sp: "Bruk målingene til å finne den vannrette startfarten.", symbol: "v<sub>0x</sub>", svar: ax, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`Lineær regresjon av x mot t gir x = ${T(ax, 3)} m/s · t + konstant, så v<sub>0x</sub> = ${ME(ax, 2, "m/s")}`] },
        { sp: "Bruk målingene til å bestemme tyngdeakselerasjonen g.", symbol: "g", svar: g, enhet: "m/s²", sif: 2, poeng: 2,
          losning: [`Andregradsregresjon av y mot t gir y = ${T(c2, 3)} m/s² · t² + ${T(c1, 3)} m/s · t + konstant.`, `Sammenlikner vi med y = v<sub>0y</sub>·t − ½gt², er −½g = ${T(c2, 3)} m/s², så g = ${ME(g, 2, "m/s²")}`, `Vi får også v<sub>0y</sub> = ${T(c1, 3)} m/s.`],
          feil: [[-c2, "Koeffisienten foran t² er −½g. Gang med 2."]] },
        { sp: "Hvor stor vinkel med vannrett ble ballen kastet med?", symbol: "θ", svar: vinkel, enhet: "°", sif: 2, poeng: 1,
          losning: [`tan θ = v<sub>0y</sub>/v<sub>0x</sub> = ${T(c1, 3)} / ${T(ax, 3)}, så θ = ${ME(vinkel, 2, "°")}`], feil: [[grader(Math.atan(ax / c1)), "tan θ = v<sub>0y</sub>/v<sub>0x</sub>: den loddrette komponenten over den vannrette."]] },
        { sp: "Hvor langt fra startpunktet lander ballen, hvis bakken er vannrett? Bruk verdiene du har funnet fra målingene.", symbol: "L", svar: L, enhet: "m", sif: 2, poeng: 1,
          losning: [`Ballen er tilbake på bakken når y = 0: t = 2v<sub>0y</sub>/g = ${T((2 * c1) / g, 3)} s`, `L = v<sub>0x</sub>·t = ${T(ax, 3)} m/s · ${T((2 * c1) / g, 3)} s = ${ME(L, 2, "m")}`],
          feil: [[(ax * c1) / g, "Det er bare tiden opp til toppunktet. Hele turen tar dobbelt så lang tid."]] },
        { sp: "En annen gruppe kaster en lett badeball på samme måte. Hvordan vil målingene deres være forskjellige?", forklar: true,
          punkter: ["Luftmotstanden er ikke lenger liten: den vannrette farten avtar, så x vokser mindre enn lineært", "Den loddrette akselerasjonen er ikke konstant, og andregradsmodellen passer dårligere. Ballen når ikke like høyt og lander nærmere"],
          losning: ["For en lett ball med stor overflate betyr luftmotstanden mye. Den virker mot farten og bremser både den vannrette og den loddrette bevegelsen.", "x blir ikke lenger lineær i t, fordi den vannrette farten avtar. Akselerasjonen loddrett er ikke konstant, så en andregradsfunksjon passer ikke like godt. Ballen kommer lavere og kortere, og banen blir brattere på vei ned."] },
      ],
    };
  } });

  mal({ id: "x2-trekk-kasse", tittel: "Kasse som blir trukket skrått oppover", eksamen: { del: 2, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["krefter-2d"] }, lag(r, K) {
    const m = r.tall(15, 60, 2, "kg"), al = r.heltall(15, 40, "°", 5), mu = r.tall(0.20, 0.60, 2);
    const F = r.tall(0.50, 0.90, 2) * m * K.g;
    const Fv = Number(F.toPrecision(2)), N = m * K.g - Fv * sin(al), a = (Fv * cos(al) - mu * N) / m;
    r.krev(a > 0.2 && N > 0);
    const aopt = grader(Math.atan(mu)), Fmin = (mu * m * K.g) / Math.sqrt(1 + mu * mu), Fvann = mu * m * K.g;
    const Ft = ME(Fv, 2, "N");
    return {
      tekst: `En kasse med massen ${m} står på et vannrett gulv. Friksjonstallet mellom kassen og gulvet er ${mu.t}. Vi drar i kassen med en kraft F = ${Ft} som danner vinkelen ${al} med vannrett.`,
      figur: FIG.trekk({ vinkel: Number(al), etikett: "m" }),
      deler: [
        { sp: "Tegn kreftene på kassen, og vis at normalkraften er N = mg − F sin α.", forklar: true,
          punkter: [["Tyngden, normalkraften, friksjonen (mot bevegelsen) og F. Loddrett er kraftsummen null: N + F sin α = mg, så N = mg − F sin α", 0.5]],
          losning: ["Kreftene er tyngden G = mg nedover, normalkraften N oppover, friksjonen R bakover og F skrått oppover.", "Kassen akselererer ikke loddrett, så N + F sin α − mg = 0, og N = mg − F sin α. Den loddrette komponenten av F løfter litt, så normalkraften blir mindre enn mg."] },
        { sp: "Hvor stor er normalkraften?", symbol: "N", svar: N, enhet: "N", sif: 2, poeng: 1,
          losning: [`N = mg − F sin α = ${m.t} kg · 9,81 m/s² − ${T(Fv, 2)} N · sin ${al} = ${ME(N, 2, "N")}`],
          feil: [[m * K.g, "Den loddrette komponenten av F gjør normalkraften mindre."], [m * K.g + Fv * sin(al), "F trekker oppover, så den gjør normalkraften mindre."]] },
        { sp: "Hvor stor er akselerasjonen til kassen?", symbol: "a", svar: a, enhet: "m/s²", sif: 2, poeng: 2,
          losning: [`Friksjonen er R = μN = ${mu.t} · ${T(N, 3)} N = ${T(mu * N, 3)} N`, `Newtons 2. lov vannrett: ma = F cos α − R, så a = (${T(Fv, 2)} N · cos ${al} − ${T(mu * N, 3)} N) / ${m.t} kg = ${ME(a, 2, "m/s²")}`],
          feil: [[(Fv * cos(al) - mu * m * K.g) / m, "Normalkraften er ikke mg her. Bruk N fra forrige deloppgave."], [(Fv - mu * N) / m, "Bare den vannrette komponenten F cos α drar kassen framover."]] },
        { sp: "Vi vil dra kassen med konstant fart og bruke så liten kraft som mulig. Vis at den nødvendige kraften er F = μmg/(cos α + μ sin α), og finn den vinkelen som gir minst kraft.", symbol: "α", svar: aopt, enhet: "°", sif: 2, poeng: 2,
          losning: ["Konstant fart: F cos α = μN = μ(mg − F sin α), så F(cos α + μ sin α) = μmg.", "F er minst når nevneren cos α + μ sin α er størst. Den deriverte er −sin α + μ cos α = 0, altså tan α = μ.", `α = tan⁻¹(${mu.t}) = ${ME(aopt, 2, "°")}. Da er F = ${T(Fmin, 2)} N, mot ${T(Fvann, 2)} N om vi drar vannrett.`],
          feil: [[45, "Vinkelen som gir minst kraft, er gitt av tan α = μ."], [90 - aopt, "Vinkelen er gitt av tan α = μ, målt fra vannrett."]] },
        { sp: "Forklar med ord hvorfor det lønner seg å dra litt skrått oppover, men ikke for bratt.", forklar: true,
          punkter: ["Litt oppover gjør normalkraften og dermed friksjonen mindre, mens vi mister bare litt av den vannrette komponenten", "For bratt: den vannrette komponenten F cos α blir for liten, og mye av kraften går med til å løfte"],
          losning: ["Den loddrette komponenten av F gjør normalkraften mindre, og da blir friksjonen mindre. For små vinkler taper vi nesten ingenting av den vannrette komponenten, fordi cos α ≈ 1.", "For store vinkler blir F cos α liten, og det meste av kraften går med til å løfte kassen i stedet for å dra den. Den beste vinkelen ligger imellom, ved tan α = μ."] },
      ],
    };
  } });

  mal({ id: "x2-drone-vektorer", tittel: "Drone med posisjonsvektor", eksamen: { del: 2, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["bevegelsesvektorer", "variabel-kraft"] }, lag(r) {
    const p = r.tall(0.10, 0.50, 2), q = r.tall(0.50, 2.0, 2), m = r.tall(0.80, 2.5, 2, "kg"), t1 = r.heltall(2, 5, "s");
    const vx = 3 * p * t1 ** 2, vy = 2 * q * t1, v = Math.hypot(vx, vy), ax = 6 * p * t1, ay = 2 * q, a = Math.hypot(ax, ay), F = m * a;
    const vinkel = grader(Math.atan2(vy, vx)), rx = p * t1 ** 3, ry = q * t1 ** 2, s = Math.hypot(rx, ry);
    r.krev(Math.abs(vinkel - 45) > 5 && Math.abs(m * v - m * (ax + ay)) > 0.12 * m * v);
    const pt = String(p.t), qt = String(q.t);
    return {
      tekst: `En drone starter i origo. Koordinatene til posisjonsvektoren r(t) er x(t) = ${pt}·t³ og y(t) = ${qt}·t², der x og y er målt i meter og t i sekunder. x-aksen er vannrett og y-aksen loddrett. Dronen har massen ${m}.`,
      deler: [
        { sp: "Finn uttrykk for fartsvektoren v(t) og akselerasjonsvektoren a(t).", forklar: true,
          punkter: [[`v(t) = r'(t): v<sub>x</sub> = ${T(3 * p, 2)}·t² og v<sub>y</sub> = ${T(2 * q, 2)}·t`, 0.5], [`a(t) = v'(t): a<sub>x</sub> = ${T(6 * p, 2)}·t og a<sub>y</sub> = ${T(2 * q, 2)}`, 0.5]],
          losning: [`Vi deriverer hver koordinat: v<sub>x</sub> = 3 · ${pt}·t² = ${T(3 * p, 2)}·t² og v<sub>y</sub> = 2 · ${qt}·t = ${T(2 * q, 2)}·t`, `Vi deriverer en gang til: a<sub>x</sub> = ${T(6 * p, 2)}·t og a<sub>y</sub> = ${T(2 * q, 2)}`] },
        { sp: `Hvor stor fart har dronen ved t = ${t1}?`, symbol: "v", svar: v, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`v<sub>x</sub> = ${T(vx, 3)} m/s og v<sub>y</sub> = ${T(vy, 3)} m/s`, `|v| = √(${T(vx, 3)}² + ${T(vy, 3)}²) m/s = ${ME(v, 2, "m/s")}`],
          feil: [[vx + vy, "Farten er lengden av vektoren: |v| = √(v<sub>x</sub>² + v<sub>y</sub>²)."], [Math.hypot(p * t1 ** 3, q * t1 ** 2) / t1, "Det er gjennomsnittsfarten. Deriver posisjonen for å finne farten."]] },
        { sp: `Hvilken vinkel danner fartsvektoren med vannrett ved t = ${t1}?`, symbol: "θ", svar: vinkel, enhet: "°", sif: 2, poeng: 1,
          losning: [`tan θ = v<sub>y</sub>/v<sub>x</sub> = ${T(vy, 3)} / ${T(vx, 3)}, så θ = ${ME(vinkel, 2, "°")}`], feil: [[90 - vinkel, "tan θ = v<sub>y</sub>/v<sub>x</sub> når θ er vinkelen med vannrett."]] },
        { sp: `Hvor stor er summen av kreftene på dronen ved t = ${t1}?`, symbol: "ΣF", svar: F, enhet: "N", sif: 2, poeng: 2,
          losning: [`a<sub>x</sub> = ${T(ax, 3)} m/s² og a<sub>y</sub> = ${T(ay, 3)} m/s², så |a| = √(a<sub>x</sub>² + a<sub>y</sub>²) = ${T(a, 3)} m/s²`, `Newtons 2. lov: ΣF = m|a| = ${m.t} kg · ${T(a, 3)} m/s² = ${ME(F, 2, "N")}`],
          feil: [[m * (ax + ay), "Finn lengden av akselerasjonsvektoren: |a| = √(a<sub>x</sub>² + a<sub>y</sub>²)."], [m * v, "Kraftsummen er ma, ikke mv."]] },
        { sp: `Hvor langt er dronen fra startpunktet ved t = ${t1}?`, symbol: "s", svar: s, enhet: "m", sif: 2, poeng: 1,
          losning: [`x = ${T(rx, 3)} m og y = ${T(ry, 3)} m`, `|r| = √(x² + y²) = ${ME(s, 2, "m")}`] },
        { sp: "Beveger dronen seg langs en rett linje? Er kraftsummen konstant? Begrunn svarene.", forklar: true,
          punkter: [["Nei: forholdet y/x = (q/p)/t endrer seg, så retningen fra origo endrer seg og banen er krum (fartsvektoren skifter retning)", 0.5], ["Nei: a<sub>x</sub> = 6p·t øker med tiden, så kraftsummen ma øker og skifter retning", 0.5]],
          losning: ["y/x = q t²/(p t³) = (q/p)/t, som endrer seg med tiden. Retningen til fartsvektoren endrer seg også (vinkelen ble utregnet over). Banen er derfor krum.", "Akselerasjonen har x-komponenten 6p·t, som vokser med tiden. Da vokser også kraftsummen ma og endrer retning. Kraften er altså variabel."] },
      ],
    };
  } });

  mal({ id: "x2-basketkast", tittel: "Kast mot en basketkurv", eksamen: { del: 2, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["kast"] }, lag(r, K) {
    const h0 = r.tall(2.0, 2.4, 2, "m"), th = r.heltall(45, 60, "°", 5), L = r.tall(4.0, 7.0, 2, "m"), H = 3.05, d = r.tall(0.80, 1.5, 2, "m"), g = K.g;
    const t = Math.tan(th * RAD), c = cos(th), v0 = Math.sqrt((g * L * L) / (2 * c * c * (h0 + L * t - H)));
    const tk = L / (v0 * c), ymaks = h0 + (v0 * sin(th)) ** 2 / (2 * g), yd = h0 + d * t - (g * d * d) / (2 * v0 * v0 * c * c);
    const vyk = v0 * sin(th) - g * tk, phi = grader(Math.atan(-vyk / (v0 * c)));
    r.krev(vyk < 0 && phi > 15);
    const fig = (() => {
      const A = [45, 120], B = [300, 75], ta = Math.tan(Math.min(Number(th), 58) * RAD), C = [150, Math.max(-40, A[1] - 105 * ta)];
      let s = `<line x1="10" y1="185" x2="345" y2="185" stroke-width="1.2"/>`;
      s += `<path d="M${A[0]} ${A[1]} Q${C[0]} ${r1(C[1])} ${B[0]} ${B[1]}" stroke-width="1.4" stroke-dasharray="5 4"/>` + kule(A[0], A[1], 6);
      s += pil(A[0], A[1], A[0] + 40 / Math.sqrt(1 + ta * ta), A[1] - (40 * ta) / Math.sqrt(1 + ta * ta), 1.8) + txt(A[0] + 8, A[1] - 52, "v₀", "start", 'font-style="italic"');
      s += `<line x1="${A[0]}" y1="${A[1]}" x2="${A[0] + 45}" y2="${A[1]}" stroke-width="1" stroke-dasharray="3 3"/>` + `<path d="M${A[0] + 28} ${A[1]} A28 28 0 0 0 ${r1(A[0] + 28 / Math.sqrt(1 + ta * ta))} ${r1(A[1] - (28 * ta) / Math.sqrt(1 + ta * ta))}" stroke-width="1"/>` + txt(A[0] + 38, A[1] - 14, "θ", "start", 'font-style="italic"');
      s += `<line x1="286" y1="75" x2="316" y2="75" stroke-width="3"/><line x1="318" y1="40" x2="318" y2="90" stroke-width="3"/><line x1="322" y1="70" x2="322" y2="185" stroke-width="2"/>`;
      s += `<line x1="28" y1="${A[1]}" x2="28" y2="185" stroke-width="1" stroke-dasharray="3 3"/>` + txt(20, 152, "h₀", "end", 'font-style="italic"');
      s += `<line x1="336" y1="75" x2="336" y2="185" stroke-width="1" stroke-dasharray="3 3"/>` + txt(342, 130, "H", "start", 'font-style="italic"');
      s += `<line x1="${A[0]}" y1="198" x2="301" y2="198" stroke-width="1" stroke-dasharray="3 3"/>` + txt(173, 210, "L", "middle", 'font-style="italic"');
      return svg(360, 220, s, "Ball som blir kastet fra høyden h₀ med vinkelen θ mot en basketkurv i høyden H og den vannrette avstanden L");
    })();
    return {
      tekst: `En basketspiller kaster ballen fra høyden ${h0} over gulvet med vinkelen ${th} over vannrett. Midten av kurven er ${H.toFixed(2).replace(".", ",")} m over gulvet og ${L} unna, målt vannrett. Se bort fra luftmotstand, og regn ballen som en partikkel.`,
      figur: fig,
      deler: [
        { sp: "Vis at høyden til ballen over gulvet er y = h₀ + x·tan θ − gx²/(2v₀² cos² θ), der x er den vannrette avstanden fra utkastpunktet.", forklar: true,
          punkter: [["x = v₀ cos θ · t og y = h₀ + v₀ sin θ · t − ½gt²", 0.5], ["Vi løser den første for t = x/(v₀ cos θ) og setter inn i den andre", 0.5]],
          losning: ["Vannrett: x = v₀ cos θ · t, så t = x/(v₀ cos θ).", "Loddrett: y = h₀ + v₀ sin θ · t − ½gt² = h₀ + x·tan θ − gx²/(2v₀² cos² θ)."] },
        { sp: "Hvor stor må startfarten være for at ballen skal gå midt i kurven?", symbol: "v₀", svar: v0, enhet: "m/s", sif: 2, poeng: 2,
          losning: [`Vi setter y = ${H.toFixed(2).replace(".", ",")} m og x = ${L.t} m i baneuttrykket og løser for v₀:`, `v₀ = √(gL²/(2cos² θ·(h₀ + L tan θ − H))) = ${ME(v0, 2, "m/s")}`],
          feil: [[Math.sqrt((g * L * L) / (2 * c * c * (L * t))), "Ta med høydeforskjellen mellom utkastpunktet og kurven. (Formelen for kastlengde gjelder bare når ballen lander i samme høyde som den ble kastet fra.)"]] },
        { sp: "Hvor lang tid bruker ballen fram til kurven?", symbol: "t", svar: tk, enhet: "s", sif: 2, poeng: 1,
          losning: [`t = L/(v₀ cos θ) = ${L.t} m / (${T(v0, 3)} m/s · cos ${th}) = ${ME(tk, 2, "s")}`], feil: [[L / v0, "Bruk den vannrette komponenten av farten."]] },
        { sp: "Hvor høyt over gulvet er ballen på det høyeste?", symbol: "y<sub>maks</sub>", svar: ymaks, enhet: "m", sif: 2, poeng: 1,
          losning: [`I toppunktet er v<sub>y</sub> = 0: Δy = (v₀ sin θ)²/(2g) = ${T(ymaks - h0, 3)} m`, `y<sub>maks</sub> = h₀ + Δy = ${ME(ymaks, 2, "m")}`], feil: [[ymaks - h0, "Legg til høyden der ballen blir kastet fra."]] },
        { sp: `En forsvarer står ${d} foran kasteren med hånden strukket opp. Hvor høyt over gulvet er ballen når den passerer forsvareren?`, symbol: "y", svar: yd, enhet: "m", sif: 2, poeng: 1,
          losning: [`Baneuttrykket med x = ${d.t} m: y = ${ME(yd, 2, "m")}`] },
        { sp: "Hvor stor vinkel med vannrett har farten når ballen går ned i kurven? Forklar hvorfor et høyt kast kan være en fordel.", symbol: "φ", svar: phi, enhet: "°", sif: 2, poeng: 1,
          losning: [`v<sub>x</sub> = v₀ cos θ = ${T(v0 * c, 3)} m/s og v<sub>y</sub> = v₀ sin θ − gt = ${T(vyk, 3)} m/s`, `tan φ = |v<sub>y</sub>|/v<sub>x</sub>, så φ = ${ME(phi, 2, "°")} under vannrett`, "Jo brattere ballen kommer ned, jo større ser åpningen i kurven ut fra ballen, og jo større feilmargin har kastet."],
          feil: [[Number(th), "Banen er ikke symmetrisk her, fordi kurven er høyere enn utkastpunktet. Regn ut fartskomponentene ved kurven."]] },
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
      tekst: `Lys med bølgelengden ${lam} nm treffer en metallplate. Løsrivningsarbeidet for metallet er ${String(W).replace(".", ",")} eV. Du kan bruke at hc = 1240 eV · nm.`,
      deler: [
        { sp: "Hvor stor energi har hvert foton?", symbol: "E", svar: E, enhet: "eV", sif: 2, poeng: 1,
          losning: [`E = hc/λ = 1240 eV · nm / ${lam} nm = ${ME(E, 2, "eV")}`], feil: [[lam / 1240, "E = hc/λ: del hc på bølgelengden."]] },
        { sp: "Hvor stor er den største kinetiske energien til elektronene som blir slått løs?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "eV", sif: 2, poeng: 1,
          losning: [`E<sub>k,maks</sub> = hf − W = ${T(E, 2)} eV − ${String(W).replace(".", ",")} eV = ${ME(Ek, 2, "eV")}`], feil: [[E + W, "Løsrivningsarbeidet går med til å slå løs elektronet: E<sub>k</sub> = hf − W."]] },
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

  mal({ id: "x1-proton-felt", tittel: "Proton i et magnetfelt", eksamen: { del: 1, kap: [KAP.mag], typer: ["regning", "forklaring"], temaer: ["magnetisk-kraft"] }, lag(r) {
    const [v, vt] = r.velg([[1.0e6, "1,0 · 10⁶"], [2.0e6, "2,0 · 10⁶"], [4.0e6, "4,0 · 10⁶"]]), B = r.velg([0.10, 0.20, 0.40]);
    const rad = (1.6e-27 * v) / (1.6e-19 * B), Bt = String(B).replace(".", ",");
    return {
      tekst: `Et proton beveger seg mot høyre i arket med farten ${vt} m/s. Det kommer inn i et homogent magnetfelt med flukstettheten ${Bt}0 T som peker inn i arket. Regn med at massen til protonet er 1,6 · 10⁻²⁷ kg.`,
      deler: [
        { sp: "Hvilken retning har den magnetiske kraften på protonet i det øyeblikket det kommer inn i feltet?", valg: ["Oppover i arket", "Nedover i arket", "Mot høyre", "Inn i arket"], poeng: 0.5,
          forklaring: "Kraften er F = qv × B. Med høyrehåndsregelen (fingrene langs v, bøy mot B) peker tommelen oppover i arket for en positiv ladning." },
        { sp: "Forklar hvorfor protonet går i en sirkelbane med konstant fart.", forklar: true,
          punkter: [["Kraften står alltid vinkelrett på farten, så den gjør ikke arbeid, og farten (den kinetiske energien) er konstant", 0.5], ["Kraften qvB er da konstant i størrelse og peker mot et fast punkt: det er en sentripetalkraft, og banen blir en sirkel", 0.5]],
          losning: ["Den magnetiske kraften står vinkelrett på farten hele tiden. Da gjør den ikke arbeid, og farten er konstant.", "Når farten er konstant, er også kraften F = qvB konstant i størrelse. En kraft med konstant størrelse som alltid står vinkelrett på farten, gir sirkelbevegelse."] },
        { sp: "Hvor stor er radien i sirkelbanen?", symbol: "r", svar: rad, enhet: "m", sif: 2, poeng: 1,
          losning: ["Den magnetiske kraften er sentripetalkraften: qvB = mv²/r, så r = mv/(qB)", `r = 1,6 · 10⁻²⁷ kg · ${vt} m/s / (1,6 · 10⁻¹⁹ C · ${Bt}0 T) = ${ME(rad, 2, "m")}`],
          feil: [[(1.6e-27 * v * v) / (1.6e-19 * B), "Fra qvB = mv²/r blir r = mv/(qB). Farten skal ikke opphøyes i andre."]] },
        { sp: "Farten til protonet blir dobbelt så stor. Hva skjer med radien i banen og med tiden det bruker på én runde?", valg: ["Radien blir dobbelt så stor, og omløpstiden blir den samme", "Radien blir dobbelt så stor, og omløpstiden blir halvparten", "Radien blir fire ganger så stor, og omløpstiden blir dobbelt så lang", "Radien blir den samme, og omløpstiden blir halvparten"], poeng: 0.5,
          forklaring: "r = mv/(qB) er proporsjonal med v. Omløpstiden er T = 2πr/v = 2πm/(qB), som ikke avhenger av farten." },
      ],
    };
  } });

  mal({ id: "x1-transformator", tittel: "Transformator", eksamen: { del: 1, kap: [KAP.ind], typer: ["regning", "forklaring"], temaer: ["generator-transformator"] }, lag(r) {
    const [Np, Ns, Is] = r.velg([[1000, 100, 3.0], [2300, 200, 2.3], [1150, 50, 4.6], [2300, 100, 2.3]]);
    const Us = (230 * Ns) / Np, Ip = (Is * Ns) / Np, It = String(Is).replace(".", ",");
    return {
      tekst: `En ideell transformator har ${Np} vindinger på primærsiden og ${Ns} vindinger på sekundærsiden. Primærsiden er koblet til en vekselspenning på 230 V.`,
      deler: [
        { sp: "Hvor stor er spenningen på sekundærsiden?", symbol: "U<sub>s</sub>", svar: Us, enhet: "V", sif: 2, poeng: 1,
          losning: [`U<sub>s</sub>/U<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub>, så U<sub>s</sub> = 230 V · ${Ns}/${Np} = ${ME(Us, 2, "V")}`],
          feil: [[(230 * Np) / Ns, "Sekundærsiden har færrest vindinger, så spenningen blir lavere."]] },
        { sp: `Det går en strøm på ${It} A på sekundærsiden. Hvor stor er strømmen på primærsiden?`, symbol: "I<sub>p</sub>", svar: Ip, enhet: "A", sif: 2, poeng: 1,
          losning: [`I en ideell transformator er effekten den samme på begge sider: U<sub>p</sub>I<sub>p</sub> = U<sub>s</sub>I<sub>s</sub>`, `I<sub>p</sub> = I<sub>s</sub> · N<sub>s</sub>/N<sub>p</sub> = ${It} A · ${Ns}/${Np} = ${ME(Ip, 2, "A")}`],
          feil: [[(Is * Np) / Ns, "Effekten er den samme på begge sider. Primærsiden har høyest spenning og derfor minst strøm."]] },
        { sp: "Forklar hvordan transformatoren virker, og hvorfor den ikke virker med likespenning.", forklar: true,
          punkter: [["Vekselstrømmen i primærspolen gir en magnetisk fluks i jernkjernen som hele tiden endrer seg. Fluksendringen induserer en spenning i sekundærspolen (Faradays lov)", 0.5], ["Med likespenning blir fluksen konstant, og da blir det ingen indusert spenning", 0.5]],
          losning: ["Spolene er viklet rundt samme jernkjerne. Vekselstrømmen i primærspolen gir en fluks som endrer seg hele tiden, og jernkjernen leder fluksen gjennom sekundærspolen. Der induserer fluksendringen en spenning, ε = −N·dΦ/dt. Spenningen er proporsjonal med antall vindinger.", "Med likespenning blir strømmen og fluksen konstant (etter at strømmen er slått på), og da blir det ingen indusert spenning på sekundærsiden."] },
        { sp: "En ekte transformator blir varm. Nevn to grunner til at noe av energien blir til varme.", forklar: true,
          punkter: [["Spolene har resistans, så strømmen gir varme (RI²)", 0.5], ["Fluksendringen induserer virvelstrømmer i jernkjernen (og magnetiseringen av jernet skifter retning hele tiden)", 0.5]],
          losning: ["Ledningene i spolene har resistans, så det blir varmetap RI².", "Fluksen som endrer seg, induserer også strømmer i selve jernkjernen (virvelstrømmer). Derfor er kjernen laget av tynne, isolerte plater. I tillegg går det med energi til å snu magnetiseringen av jernet hele tiden."] },
      ],
    };
  } });

  mal({ id: "x1-de-broglie", tittel: "Partikler som bølger", eksamen: { del: 1, kap: [KAP.kvant], typer: ["regning", "forklaring"], temaer: ["de-broglie", "uskarphet"] }, lag(r) {
    const [m, mt, v, vt] = r.velg([[0.066, "66 g", 10, "10"], [0.066, "66 g", 5.0, "5,0"], [0.22, "0,22 kg", 3.0, "3,0"], [0.033, "33 g", 10, "10"], [0.11, "0,11 kg", 2.0, "2,0"]]);
    const lam = 6.6e-34 / (m * v);
    return {
      tekst: `En ball med massen ${mt} ruller med farten ${vt} m/s. Du kan regne med at h = 6,6 · 10⁻³⁴ J s.`,
      deler: [
        { sp: "Hvor stor er de Broglie-bølgelengden til ballen?", symbol: "λ", svar: lam, enhet: "m", sif: 2, poeng: 1,
          losning: [`λ = h/p = h/(mv) = 6,6 · 10⁻³⁴ J s / (${T(m, 2)} kg · ${vt} m/s) = ${ME(lam, 2, "m")}`],
          feil: [[6.6e-34 / (m * 1000 * v), "Gjør om massen til kilogram."], [6.6e-34 * m * v, "λ = h/p: del h på bevegelsesmengden."]] },
        { sp: "Forklar hvorfor vi ikke ser at ballen har bølgeegenskaper, mens elektroner gir tydelige interferensmønstre.", forklar: true,
          punkter: ["Bølgeegenskaper (diffraksjon, interferens) merkes bare når åpninger eller hindringer er omtrent like store som bølgelengden", "Bølgelengden til ballen er mange størrelsesordener mindre enn noe vi kan lage. Elektroner har liten masse og bølgelengde omtrent som avstanden mellom atomer i en krystall"],
          losning: ["Diffraksjon og interferens blir tydelige når bølgelengden er omtrent like stor som åpningen eller avstanden mellom spaltene.", "Bølgelengden til ballen er mye mindre enn en atomkjerne, så ingen åpning er liten nok. Et elektron har så liten masse at bølgelengden blir omtrent like stor som avstanden mellom atomene i en krystall. Krystallen virker da som et gitter."] },
        { sp: "Et elektron og et proton har samme fart. Hvilken partikkel har lengst de Broglie-bølgelengde?", valg: ["Elektronet", "Protonet", "De har like lang bølgelengde"], poeng: 0.5,
          forklaring: "λ = h/(mv). Med samme fart har elektronet minst masse og derfor minst bevegelsesmengde og lengst bølgelengde." },
        { sp: "Forklar hva Heisenbergs uskarphetsrelasjon Δx · Δp ≥ h/(4π) sier.", forklar: true,
          punkter: [["Vi kan ikke samtidig kjenne posisjonen og bevegelsesmengden til en partikkel helt nøyaktig", 0.5], ["Jo mer nøyaktig vi kjenner posisjonen (liten Δx), jo større blir uskarpheten i bevegelsesmengden (Δp), og omvendt. Det er en egenskap ved naturen, ikke en begrensning ved måleutstyret", 0.5]],
          losning: ["Produktet av uskarpheten i posisjon og uskarpheten i bevegelsesmengde kan ikke bli mindre enn h/(4π).", "Hvis vi for eksempel sender et elektron gjennom en smal åpning, vet vi mer nøyaktig hvor det er på tvers. Da blir bevegelsesmengden på tvers mer usikker, og strålen sprer seg. Uskarpheten skyldes at partikler også er bølger, ikke at målingene er dårlige."] },
      ],
    };
  } });
  mal({ id: "x1-homogent-felt", tittel: "Elektron mellom to plater", eksamen: { del: 1, kap: [KAP.el], typer: ["regning", "forklaring"], temaer: ["homogent-felt"] }, lag(r) {
    const [U, d] = r.velg([[120, 3.0], [240, 4.0], [150, 5.0], [180, 6.0], [360, 6.0]]), E = U / (d / 100), Ek = 1.6e-19 * U, dt = d.toFixed(1).replace(".", ",");
    return {
      tekst: `To parallelle metallplater står ${dt} cm fra hverandre. Spenningen mellom platene er ${U} V. Et elektron starter i ro ved den negative plata.`,
      deler: [
        { sp: "Skisser det elektriske feltet mellom platene.", forklar: true,
          punkter: [["Rette, parallelle feltlinjer med lik avstand mellom platene (homogent felt)", 0.5], ["Feltlinjene går fra den positive til den negative plata", 0.5]],
          losning: ["Mellom platene er feltlinjene rette, parallelle og like tette, fordi feltet er homogent. Bare ved kantene bøyer de seg utover.", "Feltlinjene peker fra den positive plata mot den negative."] },
        { sp: "Hvor stor er den elektriske feltstyrken mellom platene?", symbol: "E", svar: E, enhet: "V/m", sif: 2, poeng: 1,
          losning: [`E = U/d = ${U} V / ${T(d / 100, 2)} m = ${ME(E, 2, "V/m")}`], feil: [[U / d, "Gjør om avstanden til meter."], [U * d / 100, "E = U/d: del spenningen på avstanden."]] },
        { sp: "Hvor stor kinetisk energi har elektronet når det treffer den positive plata?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "J", sif: 2, poeng: 1,
          losning: [`Arbeidet fra feltet blir kinetisk energi: E<sub>k</sub> = eU = 1,6 · 10⁻¹⁹ C · ${U} V = ${ME(Ek, 2, "J")} (= ${U} eV)`],
          feil: [[1.6e-19 * E, "Arbeidet er W = Fd = eEd = eU. Bruk spenningen."]] },
        { sp: "Avstanden mellom platene blir doblet, men spenningen er den samme. Hva skjer?", valg: ["Feltstyrken blir halvert, men elektronet får like stor kinetisk energi", "Feltstyrken blir halvert, og elektronet får halvparten så stor kinetisk energi", "Feltstyrken og den kinetiske energien blir som før", "Feltstyrken blir doblet, og elektronet får dobbelt så stor kinetisk energi"], poeng: 0.5,
          forklaring: "E = U/d blir halvert. Kraften blir halvert, men strekningen blir doblet, så arbeidet eEd = eU er det samme." },
        { sp: "Et proton starter i ro ved den positive plata i stedet. Hvordan er det når det treffer den negative plata, sammenliknet med elektronet?", valg: ["Like stor kinetisk energi, men mye mindre fart", "Like stor fart og like stor kinetisk energi", "Mye større kinetisk energi, fordi protonet har større masse", "Mindre kinetisk energi og mindre fart"], poeng: 0.5,
          forklaring: "Protonet har like stor ladning, så feltet gjør like mye arbeid, eU. Massen er omtrent 1800 ganger så stor, så farten blir mye mindre." },
      ],
    };
  } });

  mal({ id: "x1-rel-energi", tittel: "Energi og masse i relativitetsteorien", eksamen: { del: 1, kap: [KAP.rel], typer: ["regning", "forklaring"], temaer: ["relativistisk-energi"] }, lag() {
    const dm = 3.8e26 / 9.0e16;
    return {
      tekst: "Den kinetiske energien til en partikkel er E<sub>k</sub> = (γ − 1)mc², der γ = 1/√(1 − v²/c²).",
      deler: [
        { sp: "Et elektron har like stor kinetisk energi som hvileenergi. Hvor stor fart har elektronet?", symbol: "v", svar: Math.sqrt(3) / 2, enhet: "c", sif: 2, poeng: 1,
          losning: ["(γ − 1)mc² = mc² gir γ = 2.", "1 − v²/c² = 1/4, så v = c·√(3/4) = (√3/2)·c ≈ 0,87c"],
          feil: [[Math.sqrt(2), "Med γ = 2 er 1 − v²/c² = 1/4. Det klassiske uttrykket ½mv² gjelder ikke her."], [0.5, "Med γ = 2 er 1 − v²/c² = 1/4, så v²/c² = 3/4."]] },
        { sp: "Hvilken fart ville vi fått med det klassiske uttrykket ½mv² = mc²?", valg: ["√2 · c ≈ 1,4c, som er større enn lysfarten og derfor umulig", "0,87c, det samme som med relativitetsteorien", "0,50c", "Lysfarten c"], poeng: 0.5,
          forklaring: "½mv² = mc² gir v² = 2c², altså v = √2 · c. Det klassiske uttrykket gjelder bare når v er mye mindre enn c." },
        { sp: "Sola stråler ut energi med effekten 3,8 · 10²⁶ W. Hvor mye masse mister sola hvert sekund?", symbol: "Δm", svar: dm, enhet: "kg", sif: 2, poeng: 1,
          losning: ["E = mc², så Δm = E/c²", `Hvert sekund: Δm = 3,8 · 10²⁶ J / (3,0 · 10⁸ m/s)² = 3,8 · 10²⁶ / 9,0 · 10¹⁶ kg = ${ME(dm, 2, "kg")}`],
          feil: [[3.8e26 / 3.0e8, "E = mc²: del på lysfarten i andre."]] },
        { sp: "Forklar hvorfor ingen partikler med masse kan nå lysfarten.", forklar: true,
          punkter: ["γ går mot uendelig når v går mot c, så den kinetiske energien (γ − 1)mc² ville blitt uendelig stor. Det trengs uendelig mye arbeid"],
          losning: ["Når v nærmer seg c, går 1 − v²/c² mot null, og γ vokser over alle grenser. Den kinetiske energien (γ − 1)mc² blir da uendelig stor, så det trengs uendelig mye arbeid for å nå c."] },
      ],
    };
  } });

  mal({ id: "x1-generell-rel", tittel: "Ekvivalensprinsippet og GPS", eksamen: { del: 1, kap: [KAP.rel], typer: ["forklaring"], temaer: ["generell-relativitet"] }, lag() {
    return {
      tekst: "Den generelle relativitetsteorien beskriver gravitasjon som krumning av tid og rom.",
      deler: [
        { sp: "Forklar ekvivalensprinsippet.", forklar: true,
          punkter: ["Vi kan ikke skille et homogent gravitasjonsfelt fra en akselerasjon: i en lukket boks er alle forsøk like i et gravitasjonsfelt med tyngdeakselerasjonen g og i et romskip som akselererer med a = g"],
          losning: ["Ekvivalensprinsippet sier at virkningene av et homogent gravitasjonsfelt er de samme som virkningene av en akselerasjon. En person i en lukket heis kan ikke med noe forsøk avgjøre om heisen står i ro i et gravitasjonsfelt med g, eller akselererer med a = g ute i rommet."] },
        { sp: "Bruk ekvivalensprinsippet til å forklare at lys blir avbøyd av gravitasjon.", forklar: true,
          punkter: [["I et romskip som akselererer, sendes en lysstråle på tvers. Mens lyset krysser, har romskipet fått større fart, så lyset treffer lavere på veggen: banen er krum sett fra romskipet", 0.5], ["Etter ekvivalensprinsippet må lyset da også bøye seg nedover i et gravitasjonsfelt", 0.5]],
          losning: ["Tenk deg en lysstråle som blir sendt vannrett over et romskip som akselererer oppover. Mens lyset krysser romskipet, øker farten til romskipet. Sett fra innsiden treffer lyset derfor lavere på motsatt vegg enn det startet, og banen er krum.", "Ekvivalensprinsippet sier at det samme må skje i et gravitasjonsfelt. Lyset blir avbøyd mot massen. Det er observert som lys fra stjerner som blir bøyd rundt sola, og som gravitasjonslinser."] },
        { sp: "Klokkene i GPS-satellittene blir justert for den generelle relativitetsteorien. Hvordan går en klokke i en satellitt høyt over jorda, sammenliknet med en klokke på bakken, når vi bare ser på gravitasjonen?", valg: ["Den går fortere, fordi gravitasjonsfeltet er svakere der oppe", "Den går saktere, fordi gravitasjonsfeltet er svakere der oppe", "Den går like fort, fordi begge er i ro i forhold til jorda", "Den går saktere, fordi den er lenger fra jorda"], poeng: 0.5,
          forklaring: "Klokker går saktere jo sterkere gravitasjonsfeltet er (nærmere en stor masse). Klokka i satellitten går derfor fortere enn klokka på bakken. (Farten til satellitten gir en motsatt, men mindre, effekt fra den spesielle relativitetsteorien.)" },
      ],
    };
  } });
  mal({ id: "x1-flat-sving", tittel: "Bil i en flat sving", eksamen: { del: 1, kap: [KAP.sirkel], typer: ["regning", "forklaring"], temaer: ["sving", "sirkelbevegelse"] }, lag(r) {
    const [v, R] = r.velg([[20, 80], [15, 45], [20, 100], [12, 36], [30, 150]]), a = (v * v) / R, mu = a / 10;
    return {
      tekst: `En bil kjører med konstant fart ${v} m/s gjennom en flat sving med radius ${R} m. Sett g = 10 m/s².`,
      deler: [
        { sp: "Tegn kreftene på bilen, sett bakfra. Hvilken kraft gir sentripetalkraften?", forklar: true,
          punkter: [["Tyngden nedover, normalkraften oppover og friksjonen vannrett inn mot sentrum. Friksjonen er sentripetalkraften", 0.5]],
          losning: ["Loddrett virker tyngden G og normalkraften N. De er like store, fordi bilen ikke akselererer loddrett.", "Vannrett virker friksjonen fra vegen på dekkene. Den peker inn mot sentrum av svingen og er sentripetalkraften."] },
        { sp: "Hvor stor er akselerasjonen til bilen?", symbol: "a", svar: a, enhet: "m/s²", sif: 2, poeng: 1,
          losning: [`a = v²/r = (${v} m/s)² / ${R} m = ${ME(a, 2, "m/s²")}, rettet mot sentrum av svingen`], feil: [[v / R, "Sentripetalakselerasjonen er a = v²/r."]] },
        { sp: "Hvor stort må friksjonstallet mellom dekkene og vegen minst være?", symbol: "μ", svar: mu, enhet: "ingen enhet", sif: 2, poeng: 1,
          losning: [`Friksjonen må gi sentripetalkraften: μmg ≥ mv²/r, så μ ≥ a/g = ${T(a, 2)} / 10 = ${T(mu, 2)}`], feil: [[a, "Del på g: μ = a/g."]] },
        { sp: "Bilen kommer til en isflekke midt i svingen, der friksjonen er null. Hvilken vei beveger bilen seg?", valg: ["Rett fram langs tangenten til svingen", "Rett utover, bort fra sentrum", "Inn mot sentrum av svingen", "Den fortsetter i svingen"], poeng: 0.5,
          forklaring: "Uten friksjon er kraftsummen null. Da beveger bilen seg rett fram med konstant fart (Newtons 1. lov), langs tangenten. Sett fra bilen ser det ut som den sklir utover." },
      ],
    };
  } });

  mal({ id: "x1-karusell", tittel: "Barn på en karusell", eksamen: { del: 1, kap: [KAP.sirkel], typer: ["regning", "forklaring"], temaer: ["sirkelbevegelse"] }, lag(r) {
    const [R, v] = r.velg([[2.0, 3.0], [1.5, 3.0], [4.0, 4.0], [2.5, 5.0], [0.50, 2.0]]), a = (v * v) / R;
    const k = (x) => (x === 0.5 ? "0,50" : x.toFixed(1).replace(".", ","));
    return {
      tekst: `Et barn sitter på en karusell, ${k(R)} m fra sentrum. Karusellen roterer jevnt, og barnet har farten ${k(v)} m/s.`,
      deler: [
        { sp: "Hvor stor er akselerasjonen til barnet?", symbol: "a", svar: a, enhet: "m/s²", sif: 2, poeng: 1,
          losning: [`a = v²/r = (${k(v)} m/s)² / ${k(R)} m = ${ME(a, 2, "m/s²")}`], feil: [[v / R, "Sentripetalakselerasjonen er a = v²/r."], [v * v * R, "a = v²/r: del på radien."]] },
        { sp: "Farten er konstant. Forklar hvorfor barnet likevel har akselerasjon, og hvilken retning den har.", forklar: true,
          punkter: [["Akselerasjon er endring av fartsvektoren. Retningen på farten endrer seg hele tiden", 0.5], ["Akselerasjonen peker inn mot sentrum av sirkelen (sentripetalakselerasjon)", 0.5]],
          losning: ["Fart er en vektor. Selv om størrelsen er konstant, endrer retningen seg hele tiden, og da er det en akselerasjon.", "Endringen av fartsvektoren peker inn mot sentrum, så akselerasjonen peker inn mot sentrum."] },
        { sp: "Barnet flytter seg dobbelt så langt fra sentrum. Karusellen roterer like fort som før (samme omløpstid). Hva skjer med akselerasjonen?", valg: ["Den blir dobbelt så stor", "Den blir halvparten så stor", "Den blir fire ganger så stor", "Den blir den samme"], poeng: 0.5,
          forklaring: "Med samme omløpstid T blir farten v = 2πr/T dobbelt så stor. a = v²/r = 4π²r/T², som er proporsjonal med r. Akselerasjonen blir dobbelt så stor." },
        { sp: "Barnet holder en ball og slipper den. Beskriv banen til ballen sett ovenfra.", forklar: true,
          punkter: ["Ballen beveger seg i en rett linje langs tangenten til sirkelen der den ble sluppet, fordi ingen kraft virker vannrett lenger"],
          losning: ["Når barnet slipper ballen, virker det ingen vannrett kraft på den. Ballen fortsetter med den farten den hadde, langs tangenten til sirkelen. Sett ovenfra går den i en rett linje."] },
      ],
    };
  } });

  mal({ id: "x1-satellitt-forhold", tittel: "To satellitter", eksamen: { del: 1, kap: [KAP.grav], typer: ["regning", "forklaring"], temaer: ["satellitter", "gravitasjonsloven"] }, lag(r) {
    const n = r.velg([4, 9]), rot = Math.sqrt(n), [Gt, G] = r.velg([["4,0 kN", 4.0e3], ["6,0 kN", 6.0e3], ["8,0 kN", 8.0e3], ["2,0 kN", 2.0e3]]);
    const vg = { 4: "Den er halvparten så stor", 9: "Den er en tredel så stor" }[n], tg = { 4: "8 ganger så lang", 9: "27 ganger så lang" }[n];
    return {
      tekst: `To satellitter, A og B, går i sirkelbaner rundt jorda. Avstanden fra sentrum av jorda til B er ${n} ganger så stor som avstanden til A.`,
      deler: [
        { sp: "Hvordan er banefarten til B sammenliknet med banefarten til A?", valg: [vg, n === 4 ? "Den er 2 ganger så stor" : "Den er 3 ganger så stor", n === 4 ? "Den er en firedel så stor" : "Den er en nidel så stor", "Den er den samme"], poeng: 0.5,
          forklaring: `v = √(γM/r). Når r blir ${n} ganger så stor, blir v delt på √${n} = ${rot}.` },
        { sp: "Hvordan er omløpstiden til B sammenliknet med omløpstiden til A?", valg: [`Den er ${tg}`, `Den er ${n} ganger så lang`, `Den er ${rot} ganger så lang`, `Den er ${n * n} ganger så lang`], poeng: 0.5,
          forklaring: `Keplers 3. lov: T² er proporsjonal med r³. T blir (${n})<sup>3/2</sup> = ${rot ** 3} ganger så lang. (Lengre bane og mindre fart.)` },
        { sp: `En satellitt har tyngden ${Gt} på bakken. Hvor stor er gravitasjonskraften på den når den er i høyden R over bakken, der R er radien til jorda?`, symbol: "G", svar: G / 4, enhet: "N", sif: 2, poeng: 1,
          losning: ["I høyden R er avstanden fra sentrum av jorda 2R. Gravitasjonskraften er omvendt proporsjonal med kvadratet av avstanden.", `G = ${Gt} / 2² = ${ME(G / 4, 2, "N")}`],
          feil: [[G / 2, "Gravitasjonskraften avtar med kvadratet av avstanden: F = γMm/r²."], [G, "Gravitasjonskraften avtar med avstanden fra jorda."]] },
        { sp: "En geostasjonær satellitt står hele tiden over det samme punktet på jorda. Forklar hvilke krav dette stiller til banen.", forklar: true,
          punkter: [["Omløpstiden må være den samme som rotasjonstiden til jorda (ett døgn), og satellitten må gå samme vei som jorda roterer. Det gir én bestemt baneradius", 0.5], ["Banen må ligge i ekvatorplanet, fordi sentrum av banen må være i sentrum av jorda", 0.5]],
          losning: ["Satellitten må gå rundt én gang på den tiden jorda roterer én gang, og i samme retning. Fordi T² er proporsjonal med r³, er det bare én baneradius som gir denne omløpstiden (omtrent 42 000 km fra sentrum).", "Gravitasjonskraften peker mot sentrum av jorda, så banen må ha sentrum der. Den eneste slike banen som følger et punkt på jorda, ligger i ekvatorplanet."] },
      ],
    };
  } });
  mal({ id: "x1-skraatt-kast", tittel: "Skrått kast på vannrett mark", eksamen: { del: 1, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["kast"] }, lag(r) {
    const [vx, vy, v0] = r.velg([[8, 6, 10], [6, 8, 10], [12, 16, 20], [5, 12, 13], [15, 20, 25]]), t = vy / 10, H = (vy * vy) / 20, L = (2 * vx * vy) / 10;
    return {
      tekst: `En ball blir sparket fra bakken. Startfarten har en vannrett komponent på ${vx} m/s og en loddrett komponent på ${vy} m/s. Sett g = 10 m/s², og se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor stor er startfarten?", symbol: "v₀", svar: v0, enhet: "m/s", sif: 2, poeng: 0.5,
          losning: [`v₀ = √(${vx}² + ${vy}²) m/s = √${vx * vx + vy * vy} m/s = ${ME(v0, 2, "m/s")}`], feil: [[vx + vy, "Komponentene står vinkelrett på hverandre. Bruk Pytagoras."]] },
        { sp: "Hvor høyt over bakken kommer ballen?", symbol: "h", svar: H, enhet: "m", sif: 2, poeng: 1,
          losning: [`I toppunktet er v<sub>y</sub> = 0, så v<sub>0y</sub>² = 2gh`, `h = v<sub>0y</sub>²/(2g) = (${vy} m/s)² / 20 m/s² = ${ME(H, 2, "m")}`], feil: [[(v0 * v0) / 20, "Bare den loddrette komponenten av farten bestemmer høyden."]] },
        { sp: "Hvor langt fra utgangspunktet lander ballen?", symbol: "x", svar: L, enhet: "m", sif: 2, poeng: 1,
          losning: [`Tiden opp er v<sub>0y</sub>/g = ${T(t, 2)} s, så hele turen tar ${T(2 * t, 2)} s.`, `x = v<sub>0x</sub>·t = ${vx} m/s · ${T(2 * t, 2)} s = ${ME(L, 2, "m")}`], feil: [[L / 2, "Det er bare tiden opp til toppunktet. Ballen bruker like lang tid ned igjen."]] },
        { sp: "Hvor stor er farten til ballen i toppunktet?", valg: [`${vx} m/s`, "0 m/s", `${vy} m/s`, `${v0} m/s`], poeng: 0.5,
          forklaring: "I toppunktet er den loddrette farten null, men den vannrette farten er den samme som hele tiden, fordi ingen kraft virker vannrett." },
        { sp: "Med samme startfart: hvilken utkastvinkel gir lengst kast på vannrett mark? Hvilke to vinkler gir like langt kast?", forklar: true,
          punkter: [["45° gir lengst kast, fordi kastlengden er v₀² sin 2θ/g", 0.5], ["Vinkler som er like langt fra 45° (for eksempel 30° og 60°), gir like langt kast, fordi sin 2θ er den samme", 0.5]],
          losning: ["Kastlengden er x = 2v<sub>0x</sub>v<sub>0y</sub>/g = v₀² · 2 sin θ cos θ/g = v₀² sin 2θ/g. Den er størst når sin 2θ = 1, altså θ = 45°.", "sin 2θ er den samme for θ og 90° − θ, for eksempel 30° og 60°. De gir like langt kast, men det bratte kastet går høyere og tar lengre tid."] },
      ],
    };
  } });

  mal({ id: "x1-posisjonsvektor", tittel: "Bevegelse gitt ved en posisjonsvektor", eksamen: { del: 1, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["bevegelsesvektorer"] }, lag(r) {
    const [a, b, v0] = r.velg([[15, 20, 25], [6, 8, 10], [12, 16, 20], [9, 12, 15]]), tt = b / 10, H = (b * b) / 20;
    return {
      tekst: `Posisjonen til en ball er gitt ved x(t) = ${a}t og y(t) = ${b}t − 5t², der x og y er i meter og t er i sekunder.`,
      deler: [
        { sp: "Finn fartsvektoren og akselerasjonsvektoren. Hva forteller akselerasjonsvektoren om kreftene på ballen?", forklar: true,
          punkter: [[`v(t) = [${a}, ${b} − 10t] og a(t) = [0, −10], der vi deriverer hver koordinat`, 0.5], ["Akselerasjonen er konstant, 10 m/s² rett nedover. Det betyr at bare tyngden virker (et skrått kast uten luftmotstand)", 0.5]],
          losning: [`Vi deriverer hver koordinat: v<sub>x</sub> = ${a} og v<sub>y</sub> = ${b} − 10t (m/s).`, "Vi deriverer en gang til: a<sub>x</sub> = 0 og a<sub>y</sub> = −10 m/s².", "Akselerasjonen er konstant og peker rett ned, med størrelsen g ≈ 10 m/s². Den eneste kraften er tyngden, så dette er et skrått kast uten luftmotstand."] },
        { sp: "Hvor stor fart har ballen ved t = 0?", symbol: "v", svar: v0, enhet: "m/s", sif: 2, poeng: 1,
          losning: [`|v(0)| = √(${a}² + ${b}²) m/s = √${a * a + b * b} m/s = ${ME(v0, 2, "m/s")}`], feil: [[a + b, "Farten er lengden av fartsvektoren: √(v<sub>x</sub>² + v<sub>y</sub>²)."]] },
        { sp: "Når er ballen i det høyeste punktet, og hvor høyt er den da?", symbol: "y<sub>maks</sub>", svar: H, enhet: "m", sif: 2, poeng: 1,
          losning: [`I toppunktet er v<sub>y</sub> = 0: ${b} − 10t = 0, så t = ${T(tt, 2)} s`, `y = ${b} · ${T(tt, 2)} − 5 · ${T(tt, 2)}² = ${ME(H, 2, "m")}`], feil: [[b * tt, "Ta med leddet −5t²."]] },
        { sp: "Hvilken form har banen?", valg: ["En parabel", "En rett linje", "En sirkelbue", "En hyperbel"], poeng: 0.5,
          forklaring: `t = x/${a} innsatt i y gir y = (${b}/${a})x − (5/${a * a})x², en andregradsfunksjon av x. Banen er en parabel.` },
      ],
    };
  } });

  mal({ id: "x1-kloss-skraaplan", tittel: "Kloss på et skråplan", eksamen: { del: 1, kap: [KAP.to], typer: ["regning", "forklaring"], temaer: ["krefter-2d"] }, lag(r) {
    const m = r.velg([2.0, 4.0, 5.0]), [mu, a] = r.velg([[0.25, 4.0], [0.50, 2.0], [0.20, 4.4], [0.30, 3.6]]);
    const N = m * 8, k = (x) => x.toFixed(2).replace(".", ",");
    return {
      tekst: `En kloss med massen ${m.toFixed(1).replace(".", ",")} kg ligger på et skråplan med helningsvinkelen θ ≈ 37°, der sin θ = 0,60 og cos θ = 0,80. Sett g = 10 m/s².`,
      figur: FIG.skraaplan({ vinkel: 37 }),
      deler: [
        { sp: "Dekomponer tyngden langs og vinkelrett på skråplanet, og finn normalkraften.", symbol: "N", svar: N, enhet: "N", sif: 2, poeng: 1,
          losning: ["Langs planet: G<sub>x</sub> = mg sin θ. Vinkelrett på planet: G<sub>y</sub> = mg cos θ.", `Klossen akselererer ikke vinkelrett på planet, så N = mg cos θ = ${m.toFixed(1).replace(".", ",")} kg · 10 m/s² · 0,80 = ${ME(N, 2, "N")}`],
          feil: [[m * 10, "Normalkraften balanserer bare komponenten av tyngden vinkelrett på planet."], [m * 6, "Normalkraften står vinkelrett på planet. Bruk cos θ."]] },
        { sp: "Se bort fra friksjon. Hvor stor er akselerasjonen til klossen nedover skråplanet?", symbol: "a", svar: 6.0, enhet: "m/s²", sif: 2, poeng: 1,
          losning: ["ma = mg sin θ, så a = g sin θ = 10 m/s² · 0,60 = 6,0 m/s²"], feil: [[8.0, "Komponenten langs planet er mg sin θ."], [10, "Bare komponenten av tyngden langs planet gir akselerasjon."]] },
        { sp: `Friksjonstallet mellom klossen og planet er ${k(mu)}. Hvor stor er akselerasjonen nå?`, symbol: "a", svar: a, enhet: "m/s²", sif: 2, poeng: 1,
          losning: [`ma = mg sin θ − μN = mg sin θ − μmg cos θ`, `a = g(sin θ − μ cos θ) = 10 m/s² · (0,60 − ${k(mu)} · 0,80) = ${ME(a, 2, "m/s²")}`],
          feil: [[10 * (0.6 - mu * 0.6), "Friksjonen er μN, og N = mg cos θ."], [10 * (0.6 - mu), "Friksjonen er μN = μmg cos θ, ikke μmg."]] },
        { sp: "Hvor stort må friksjonstallet minst være for at klossen skal bli liggende i ro?", valg: ["0,75", "0,60", "0,80", "1,3"], poeng: 0.5,
          forklaring: "Klossen ligger i ro hvis μmg cos θ ≥ mg sin θ, altså μ ≥ tan θ = 0,60/0,80 = 0,75." },
      ],
    };
  } });
})();
