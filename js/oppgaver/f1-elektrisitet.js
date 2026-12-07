// Oppgavemaler i Fysikk 1: elektrisitet. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME, rund } = OPPG;
  const FIG = OPPG_FIGUR;
  const SUB = ["₁", "₂", "₃"];
  // Resistivitet fra formelsamlingen
  const METALL = [["kobber", 1.7e-8], ["aluminium", 2.7e-8], ["jern", 9.7e-8]];
  const parallell = (...R) => 1 / R.reduce((s, x) => s + 1 / x, 0);

  // ---------- Strøm, spenning og energi ----------
  mal({ id: "es1", tema: "strom-spenning", tittel: "Strøm og ladning", nivaa: 1, lag(r, K) {
    const I = r.tall(0.10, 5.0, 2, "A"), t = r.tall(2.0, 30, 2, "min");
    const Q = I * t * 60, N = Q / K.e;
    return {
      tekst: `Strømmen gjennom en lyspære er ${I}. Lyspæra står på i ${t}.`,
      deler: [
        { sp: "Hvor stor ladning går gjennom lyspæra?", symbol: "Q", svar: Q, enhet: "C", sif: 2,
          losning: [`t = ${t.t} · 60 s = ${T(t * 60, 2)} s`, `Q = It = ${I.t} A · ${T(t * 60, 2)} s = ${ME(Q, 2, "C")}`],
          feil: [[I * t, "Regn om minutter til sekunder."], [I / (t * 60), "I = Q/t gir Q = It."]] },
        { sp: "Hvor mange elektroner er det?", symbol: "N", svar: N, enhet: "ingen enhet", sif: 2,
          hint: "Hvert elektron har ladningen e = 1,60 · 10⁻¹⁹ C.",
          losning: [`N = Q/e = ${T(Q, 3)} C / (1,60 · 10⁻¹⁹ C) = ${T(N, 2)}`],
          feil: [[(I * t) / K.e, "Regn om minutter til sekunder."]] },
      ],
    };
  } });

  mal({ id: "es2", tema: "strom-spenning", tittel: "Spenning og energi", nivaa: 1, lag(r, K) {
    const Uv = r.velg([1.5, 4.5, 9.0, 12, 24]), U = r.fast(Uv, 2, "V");
    const Q = r.tall(10, 99, 2, "C"), t = r.tall(1.0, 9.0, 2, "min");
    const W = U * Q, I = Q / (t * 60), We = K.e * U;
    return {
      tekst: `Et batteri med spenningen ${U} sender ladningen ${Q} gjennom en krets i løpet av ${t}.`,
      deler: [
        { sp: "Hvor mye elektrisk energi gir batteriet til kretsen?", symbol: "W", svar: W, enhet: "J", sif: 2,
          losning: [`U = W/Q gir W = UQ = ${U.t} V · ${Q.t} C = ${ME(W, 2, "J")}`],
          feil: [[U / Q, "U = W/Q gir W = UQ."], [Q / U, "U = W/Q gir W = UQ."]] },
        { sp: "Hvor stor er strømmen i kretsen?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = Q/t = ${Q.t} C / ${T(t * 60, 2)} s = ${ME(I, 2, "A")}`],
          feil: [[Q / t, "Regn om minutter til sekunder."]] },
        { sp: "Hvor mye energi får hvert elektron fra batteriet?", symbol: "W", svar: We, enhet: "J", sif: 2,
          hint: "Spenningen er energi per ladning. Ett elektron har ladningen e.",
          losning: [`W = eU = 1,60 · 10⁻¹⁹ C · ${U.t} V = ${T(We, 2)} J`, `Det er det samme som ${U.t} eV.`],
          feil: [[W / K.e, "Energien per elektron er eU, ikke W/e."]] },
      ],
    };
  } });

  mal({ id: "es3", tema: "strom-spenning", tittel: "Strømregningen", nivaa: 1, lag(r) {
    const [ting, P] = r.velg([["En panelovn", r.tall(0.40, 1.2, 2, "kW")], ["En varmeovn", r.tall(0.80, 2.0, 2, "kW")],
      ["En varmekabel på badet", r.tall(0.20, 0.90, 2, "kW")]]);
    const h = r.tall(2.0, 8.0, 2, "h"), pris = r.tall(0.50, 3.0, 2, "kr/kWh");
    const E = P * h * 7, kr = E * pris;
    return {
      tekst: `${ting} med effekten ${P} står på i ${h} hvert døgn i en uke. Strømmen koster ${pris}.`,
      deler: [
        { sp: "Hvor mye elektrisk energi bruker den i løpet av uka?", symbol: "E", svar: E * 1000, enhet: "Wh", sif: 2,
          losning: [`Tiden er 7 · ${h.t} h = ${T(7 * h, 3)} h.`, `E = Pt = ${P.t} kW · ${T(7 * h, 3)} h = ${ME(E * 1000, 2, "Wh")}`],
          feil: [[P * h * 1000, "Den står på i en hel uke, altså 7 døgn."]] },
        { sp: "Hva koster dette?", symbol: "pris", svar: kr, enhet: "kr", sif: 2,
          losning: [`${T(E, 2)} kWh · ${pris.t} kr/kWh = ${ME(kr, 2, "kr")}`],
          feil: [[P * h * pris, "Den står på i en hel uke, altså 7 døgn."], [E / pris, "Gang energien i kWh med prisen per kWh."]] },
      ],
    };
  } });

  mal({ id: "es4", tema: "strom-spenning", tittel: "Vannkoker", nivaa: 1, lag(r) {
    const P = r.tall(1.5, 3.0, 2, "kW"), U = r.fast(230, 3, "V"), t = r.tall(2.0, 5.0, 2, "min");
    const I = (P * 1000) / U, R = U / I, W = P * 1000 * t * 60;
    return {
      tekst: `En vannkoker har effekten ${P} når den er koblet til ${U}. Den står på i ${t}.`,
      deler: [
        { sp: "Hvor stor er strømmen gjennom vannkokeren?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`P = UI gir I = P/U = ${T(P * 1000, 2)} W / ${U.t} V = ${ME(I, 2, "A")}`],
          feil: [[P / U, "Regn om kW til W."], [U / (P * 1000), "P = UI gir I = P/U."]] },
        { sp: "Hvor stor er resistansen i varmeelementet?", symbol: "R", svar: R, enhet: "Ω", sif: 2,
          losning: [`R = U/I = ${U.t} V / ${T(I, 3)} A = ${ME(R, 2, "Ω")}`, `Eller R = U²/P.`],
          feil: [[I / U, "R = U/I."]] },
        { sp: "Hvor mye elektrisk energi bruker vannkokeren?", symbol: "W", svar: W, enhet: "J", sif: 2,
          losning: [`W = Pt = ${T(P * 1000, 2)} W · ${T(t * 60, 2)} s = ${ME(W, 2, "J")}`],
          feil: [[P * 1000 * t, "Regn om minutter til sekunder."]] },
      ],
    };
  } });

  // ---------- Ohms lov, resistivitet og effekt ----------
  mal({ id: "oh1", tema: "ohms-lov", tittel: "Ohms lov", nivaa: 1, lag(r) {
    const U = r.tall(1.5, 12, 2, "V"), I = r.tall(0.10, 0.90, 2, "A"), U2 = r.tall(1.3 * U, 24, 2, "V");
    const R = U / I, I2 = U2 / R;
    return {
      tekst: `Når spenningen over en resistor er ${U}, er strømmen gjennom den ${I}.`,
      deler: [
        { sp: "Finn resistansen.", symbol: "R", svar: R, enhet: "Ω", sif: 2,
          losning: [`R = U/I = ${U.t} V / ${I.t} A = ${ME(R, 2, "Ω")}`],
          feil: [[I / U, "R = U/I."], [U * I, "R = U/I. UI er effekten."]] },
        { sp: `Spenningen økes til ${U2}. Hvor stor blir strømmen? Resistansen er den samme.`, symbol: "I", svar: I2, enhet: "A", sif: 2,
          losning: [`I = U/R = ${U2.t} V / ${T(R, 3)} Ω = ${ME(I2, 2, "A")}`],
          feil: [[U2 * R, "Ohms lov: U = RI, så I = U/R."], [I, "Strømmen øker når spenningen øker og resistansen er den samme."]] },
      ],
    };
  } });

  mal({ id: "oh2", tema: "ohms-lov", tittel: "Resistivitet", nivaa: 2, lag(r) {
    const [navn, rho] = r.velg(METALL);
    const L = r.tall(2.0, 50, 2, "m"), A = r.fast(r.velg([0.50, 0.75, 1.5, 2.5]), 2, "mm²"), I = r.tall(2.0, 16, 2, "A");
    const R = (rho * L) / (A * 1e-6), U = R * I;
    return {
      tekst: `En ledning av ${navn} har lengden ${L} og tverrsnittsarealet ${A}. Resistiviteten til ${navn} er ${T(rho, 2)} Ω m.`,
      deler: [
        { sp: "Finn resistansen i ledningen.", symbol: "R", svar: R, enhet: "Ω", sif: 2,
          hint: "1 mm² = 10⁻⁶ m²",
          losning: [`A = ${A.t} mm² = ${T(A * 1e-6, 2)} m²`, `R = ρL/A = ${T(rho, 2)} Ω m · ${L.t} m / ${T(A * 1e-6, 2)} m² = ${ME(R, 2, "Ω")}`],
          feil: [[(rho * L) / A, "Regn om mm² til m²: 1 mm² = 10⁻⁶ m²."], [(rho * L) / (A * 1e-3), "1 mm = 10⁻³ m, så 1 mm² = 10⁻⁶ m²."], [(rho * A * 1e-6) / L, "R = ρL/A: lengden står over brøkstreken."]] },
        { sp: `Hvor stor er spenningen over ledningen når strømmen er ${I}?`, symbol: "U", svar: U, enhet: "V", sif: 2,
          losning: [`U = RI = ${T(R, 3)} Ω · ${I.t} A = ${ME(U, 2, "V")}`],
          feil: [[R / I, "U = RI."]] },
      ],
    };
  } });

  mal({ id: "oh3", tema: "ohms-lov", tittel: "Tynn ledning", nivaa: 2, lag(r) {
    const [navn, rho] = r.velg(METALL);
    const d = r.tall(0.10, 1.0, 2, "mm"), L = r.tall(1.0, 20, 2, "m");
    const A = Math.PI * (d * 1e-3 / 2) ** 2, R = (rho * L) / A;
    return {
      tekst: `En ledning av ${navn} er ${L} lang og har diameteren ${d}. Resistiviteten til ${navn} er ${T(rho, 2)} Ω m.`,
      deler: [
        { sp: "Finn resistansen i ledningen.", symbol: "R", svar: R, enhet: "Ω", sif: 2,
          hint: "Tverrsnittet er en sirkel med radius r = d/2.",
          losning: [`r = d/2 = ${T(d / 2, 2)} mm = ${T(d * 1e-3 / 2, 2)} m`, `A = πr² = ${T(A, 3)} m²`, `R = ρL/A = ${T(rho, 2)} Ω m · ${L.t} m / ${T(A, 3)} m² = ${ME(R, 2, "Ω")}`],
          feil: [[R / 4, "Radius er halvparten av diameteren: A = π(d/2)²."], [(rho * L) / (Math.PI * (d / 2) ** 2), "Regn om mm til m før du regner ut arealet."]] },
        { sp: "Ledningen byttes med en like lang ledning av samme metall med dobbelt så stor diameter. Hva skjer med resistansen?",
          valg: ["Den blir en firedel", "Den blir halvparten", "Den blir dobbelt så stor", "Den blir den samme"],
          forklaring: "Dobbel diameter gir fire ganger så stort tverrsnittsareal. R = ρL/A blir da en firedel." },
      ],
    };
  } });

  mal({ id: "oh4", tema: "ohms-lov", tittel: "Effekt i en resistor", nivaa: 1, lag(r) {
    const R = r.tall(10, 99, 2, "Ω"), U = r.tall(3.0, 24, 2, "V");
    const I = U / R, P = (U * U) / R;
    return {
      tekst: `En resistor på ${R} er koblet til spenningen ${U}.`,
      deler: [
        { sp: "Hvor stor er strømmen gjennom resistoren?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = U/R = ${U.t} V / ${R.t} Ω = ${ME(I, 2, "A")}`],
          feil: [[R / U, "I = U/R."], [U * R, "I = U/R."]] },
        { sp: "Hvor stor effekt utvikles i resistoren?", symbol: "P", svar: P, enhet: "W", sif: 2,
          losning: [`P = U²/R = (${U.t} V)² / ${R.t} Ω = ${ME(P, 2, "W")}`, `Eller P = UI.`],
          feil: [[U / (R * R), "P = U²/R eller P = UI."], [U * U * R, "P = U²/R."], [U * R, "P = UI, og I = U/R."]] },
        { sp: "Spenningen over resistoren dobles. Hva skjer med effekten?",
          valg: ["Den blir fire ganger så stor", "Den blir dobbelt så stor", "Den blir den samme", "Den blir halvparten"],
          forklaring: "P = U²/R. Dobbel spenning gir 2² = 4 ganger så stor effekt. Strømmen blir dobbelt så stor, og P = UI." },
      ],
    };
  } });

  mal({ id: "oh5", tema: "ohms-lov", tittel: "Lyspære på lavere spenning", nivaa: 2, lag(r) {
    const p = r.velg([25, 40, 60, 75, 100]), P0 = r.fast(p, p >= 100 ? 3 : 2, "W"), U0 = r.fast(230, 3, "V");
    const U1 = r.tall(100, 200, 3, "V");
    const n = P0.n, R = (U0 * U0) / P0, P1 = (U1 * U1) / R;
    return {
      tekst: `En lyspære er merket ${U0} og ${P0}. Den kobles til spenningen ${U1}. Regn med at resistansen er den samme. (I virkeligheten blir resistansen i en glødetråd mindre når tråden er kaldere.)`,
      deler: [
        { sp: "Finn resistansen i lyspæra.", symbol: "R", svar: R, enhet: "Ω", sif: n,
          losning: [`P = U²/R gir R = U²/P = (${U0.t} V)² / ${P0.t} W = ${ME(R, n, "Ω")}`],
          feil: [[U0 / P0, "P = UI og I = U/R gir P = U²/R, så R = U²/P."], [P0 / (U0 * U0), "R = U²/P."]] },
        { sp: `Hvor stor effekt får lyspæra på ${U1}?`, symbol: "P", svar: P1, enhet: "W", sif: n,
          losning: [`P = U²/R = (${U1.t} V)² / ${T(R, 3)} Ω = ${ME(P1, n, "W")}`],
          feil: [[(P0 * U1) / U0, "Effekten er ikke proporsjonal med spenningen. Når spenningen blir mindre, blir strømmen også mindre: P = U²/R."]] },
      ],
    };
  } });

  mal({ id: "oh6", tema: "ohms-lov", tittel: "Resistans fra en U,I-graf", nivaa: 1, lag(r) {
    const Rv = r.velg([5, 10, 15, 20, 25, 40, 50]);
    const yMaks = Rv * 0.5, ySteg = yMaks / 5;
    const U = r.tall(0.15 * yMaks, 0.95 * yMaks, 2, "V");
    const I = U / Rv;
    return {
      tekst: "Grafen viser spenningen over en resistor som funksjon av strømmen gjennom den.",
      figur: FIG.graf({ punkter: [[0, 0], [500, yMaks]], xMaks: 500, yMaks, xSteg: 100, ySteg, xEtikett: "I / mA", yEtikett: "U / V",
        tekst: `Rett linje gjennom origo i en U,I-graf. Ved strømmen 500 mA er spenningen ${T(yMaks, 2)} V.` }),
      deler: [
        { sp: "Finn resistansen.", symbol: "R", svar: Rv, enhet: "Ω", sif: 2,
          hint: "Les av et punkt langt ut på linja, og regn om mA til A.",
          losning: [`Grafen går gjennom (500 mA, ${T(yMaks, 2)} V).`, `R = U/I = ${T(yMaks, 2)} V / 0,500 A = ${ME(Rv, 2, "Ω")}`, "Resistansen er stigningstallet til grafen."],
          feil: [[Rv / 1000, "Regn om mA til A."], [1 / Rv, "R = U/I, altså spenning delt på strøm."]] },
        { sp: `Hvor stor er strømmen når spenningen er ${U}?`, symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = U/R = ${U.t} V / ${T(Rv, 2)} Ω = ${ME(I, 2, "A")}`],
          feil: [[U * Rv, "I = U/R."]] },
      ],
    };
  } });

  // ---------- Kretser ----------
  mal({ id: "kr1", tema: "kretser", tittel: "Seriekobling", nivaa: 1, lag(r) {
    const e = r.fast(r.velg([4.5, 6.0, 9.0, 12, 24]), 2, "V");
    const n = r.velg([2, 3]), R = Array.from({ length: n }, () => r.tall(10, 99, 2, "Ω"));
    const Rt = R.reduce((s, x) => s + x, 0), I = e / Rt, U1 = R[0] * I;
    const navn = R.map((x, i) => `R${SUB[i]}&nbsp;=&nbsp;${x}`);
    return {
      tekst: `${n === 2 ? "To" : "Tre"} resistorer er koblet i serie til et batteri med ems ${e}: ${navn.join(", ")}. Se bort fra den indre resistansen i batteriet.`,
      figur: FIG.krets({ type: "serie", n }),
      deler: [
        { sp: "Finn den samlede resistansen.", symbol: "R<sub>tot</sub>", svar: Rt, enhet: "Ω", sif: Rt >= 100 ? 3 : 2,
          losning: [`I serie legges resistansene sammen: R<sub>tot</sub> = ${R.map((x) => x.t).join(" Ω + ")} Ω = ${ME(Rt, Rt >= 100 ? 3 : 2, "Ω")}`],
          feil: [[parallell(...R), "I serie legges resistansene sammen. Det er i parallell at 1/R = 1/R₁ + 1/R₂ + …"]] },
        { sp: "Hvor stor er strømmen i kretsen?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = ε/R<sub>tot</sub> = ${e.t} V / ${T(Rt, 3)} Ω = ${ME(I, 2, "A")}`, "Strømmen er den samme gjennom alle resistorene."],
          feil: [[e / R[0], "Bruk den samlede resistansen i kretsen."], [e / parallell(...R), "I serie legges resistansene sammen."]] },
        { sp: "Hvor stor er spenningen over R₁?", symbol: "U₁", svar: U1, enhet: "V", sif: 2,
          losning: [`U₁ = R₁I = ${R[0].t} Ω · ${T(I, 3)} A = ${ME(U1, 2, "V")}`],
          feil: [[e / n, "Spenningen fordeler seg ikke likt når resistansene er forskjellige. Bruk U₁ = R₁I."]] },
      ],
    };
  } });

  mal({ id: "kr2", tema: "kretser", tittel: "Parallellkobling", nivaa: 1, lag(r) {
    const e = r.fast(r.velg([4.5, 6.0, 9.0, 12, 24]), 2, "V");
    const n = r.velg([2, 3]), R = Array.from({ length: n }, () => r.tall(10, 99, 2, "Ω"));
    const Rt = parallell(...R), I = e / Rt, I1 = e / R[0], sum = R.reduce((s, x) => s + x, 0);
    const navn = R.map((x, i) => `R${SUB[i]}&nbsp;=&nbsp;${x}`);
    return {
      tekst: `${n === 2 ? "To" : "Tre"} resistorer er koblet i parallell til et batteri med ems ${e}: ${navn.join(", ")}. Se bort fra den indre resistansen i batteriet.`,
      figur: FIG.krets({ type: "parallell", n }),
      deler: [
        { sp: "Finn den samlede resistansen.", symbol: "R<sub>tot</sub>", svar: Rt, enhet: "Ω", sif: 2,
          losning: [`1/R<sub>tot</sub> = ${R.map((x) => `1/${x.t}`).join(" + ")} (Ω⁻¹) gir R<sub>tot</sub> = ${ME(Rt, 2, "Ω")}`, "Den samlede resistansen er mindre enn den minste av resistansene."],
          feil: [[sum, "I parallell er 1/R = 1/R₁ + 1/R₂ + … Det er i serie at resistansene legges sammen."], [1 / Rt, "Husk å ta den omvendte verdien til slutt: R = 1/(1/R₁ + 1/R₂ + …)."]] },
        { sp: "Hvor stor er strømmen fra batteriet?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = ε/R<sub>tot</sub> = ${e.t} V / ${T(Rt, 3)} Ω = ${ME(I, 2, "A")}`, `Eller: summen av strømmene i greinene.`],
          feil: [[e / sum, "Resistorene er i parallell, ikke i serie."], [I1, "Det er strømmen gjennom R₁. Strømmen fra batteriet er summen av strømmene i alle greinene."]] },
        { sp: "Hvor stor er strømmen gjennom R₁?", symbol: "I₁", svar: I1, enhet: "A", sif: 2,
          hint: "Spenningen over hver grein er den samme som ems.",
          losning: [`Spenningen over R₁ er ${e.t} V. I₁ = ${e.t} V / ${R[0].t} Ω = ${ME(I1, 2, "A")}`],
          feil: [[I / n, "Strømmen fordeler seg ikke likt når resistansene er forskjellige. Bruk I₁ = U/R₁."]] },
      ],
    };
  } });

  mal({ id: "kr3", tema: "kretser", tittel: "Serie og parallell", nivaa: 2, lag(r) {
    const e = r.fast(r.velg([6.0, 9.0, 12, 24]), 2, "V");
    const R = [r.tall(10, 99, 2, "Ω"), r.tall(10, 99, 2, "Ω"), r.tall(10, 99, 2, "Ω")];
    const R23 = parallell(R[1], R[2]), Rt = R[0] + R23, I = e / Rt, U23 = I * R23, I2 = U23 / R[1];
    const navn = R.map((x, i) => `R${SUB[i]}&nbsp;=&nbsp;${x}`);
    return {
      tekst: `I kretsen på figuren er R₁ koblet i serie med R₂ og R₃, som er koblet i parallell. ${navn.join(", ")}. Batteriet har ems ${e}. Se bort fra den indre resistansen.`,
      figur: FIG.krets({ type: "blandet" }),
      deler: [
        { sp: "Finn den samlede resistansen.", symbol: "R<sub>tot</sub>", svar: Rt, enhet: "Ω", sif: 2,
          hint: "Finn først resistansen til parallellkoblingen av R₂ og R₃.",
          losning: [`1/R₂₃ = 1/${R[1].t} + 1/${R[2].t} (Ω⁻¹) gir R₂₃ = ${T(R23, 3)} Ω`, `R<sub>tot</sub> = R₁ + R₂₃ = ${R[0].t} Ω + ${T(R23, 3)} Ω = ${ME(Rt, 2, "Ω")}`],
          feil: [[R[0] + R[1] + R[2], "R₂ og R₃ er i parallell, ikke i serie."], [parallell(...R), "R₁ er i serie med parallellkoblingen."]] },
        { sp: "Hvor stor er strømmen fra batteriet?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = ε/R<sub>tot</sub> = ${e.t} V / ${T(Rt, 3)} Ω = ${ME(I, 2, "A")}`],
          feil: [[e / (R[0] + R[1] + R[2]), "R₂ og R₃ er i parallell, ikke i serie."]] },
        { sp: "Hvor stor er spenningen over R₂?", symbol: "U₂", svar: U23, enhet: "V", sif: 2,
          losning: [`Spenningen er den samme over R₂ og R₃: U₂ = R₂₃I = ${T(R23, 3)} Ω · ${T(I, 3)} A = ${ME(U23, 2, "V")}`, `Eller: U₂ = ε − R₁I.`],
          feil: [[R[1] * I, "Hele strømmen går ikke gjennom R₂. Bruk resistansen til parallellkoblingen."], [e - U23, "Det er spenningen over R₁."]] },
        { sp: "Hvor stor er strømmen gjennom R₂?", symbol: "I₂", svar: I2, enhet: "A", sif: 2,
          losning: [`I₂ = U₂/R₂ = ${T(U23, 3)} V / ${R[1].t} Ω = ${ME(I2, 2, "A")}`],
          feil: [[I / 2, "Strømmen deler seg ikke likt når R₂ og R₃ er forskjellige. Bruk I₂ = U₂/R₂."]] },
      ],
    };
  } });

  mal({ id: "kr4", tema: "kretser", tittel: "Kirchhoffs 2. lov", nivaa: 2, lag(r) {
    const e = r.fast(r.velg([6.0, 9.0, 12, 24]), 2, "V");
    const R1 = r.tall(10, 99, 2, "Ω"), R2skjult = r.tall(10, 99, 2);
    const u = (e * R1) / (R1 + R2skjult);
    r.krev(u > 0.15 * e && u < 0.85 * e);
    const U1 = r.fast(rund(u, 2), 2, "V");
    const I = U1 / R1, U2 = e - U1, R2 = U2 / I;
    return {
      tekst: `En resistor R₁ = ${R1} og en ukjent resistor R₂ er koblet i serie til et batteri med ems ${e}. Et voltmeter viser at spenningen over R₁ er ${U1}. Se bort fra den indre resistansen i batteriet.`,
      figur: FIG.krets({ type: "serie", n: 2 }),
      deler: [
        { sp: "Hvor stor er strømmen i kretsen?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = U₁/R₁ = ${U1.t} V / ${R1.t} Ω = ${ME(I, 2, "A")}`],
          feil: [[e / R1, "Spenningen over R₁ er ikke hele ems. Bruk spenningen som voltmeteret viser."]] },
        { sp: "Hvor stor er spenningen over R₂?", symbol: "U₂", svar: U2, enhet: "V", sif: 2,
          hint: "Kirchhoffs 2. lov: ems er lik summen av spenningsfallene rundt kretsen.",
          losning: [`ε = U₁ + U₂ gir U₂ = ${e.t} V − ${U1.t} V = ${ME(U2, 2, "V")}`],
          feil: [[U1, "Spenningen over R₂ er det som er igjen av ems etter R₁."]] },
        { sp: "Finn resistansen R₂.", symbol: "R₂", svar: R2, enhet: "Ω", sif: 2,
          losning: [`R₂ = U₂/I = ${T(U2, 2)} V / ${T(I, 3)} A = ${ME(R2, 2, "Ω")}`],
          feil: [[e / I, "Det er den samlede resistansen. R₂ = U₂/I."]] },
      ],
    };
  } });

  mal({ id: "kr5", tema: "kretser", tittel: "Kirchhoffs 1. lov", nivaa: 1, lag(r) {
    const e = r.fast(r.velg([4.5, 6.0, 9.0, 12]), 2, "V");
    const I1 = r.tall(0.10, 0.90, 2, "A"), I2 = r.tall(0.10, 0.90, 2, "A"), I3v = r.tall(0.10, 0.90, 2);
    const sumv = rund(I1 + I2 + I3v, 3), It = r.fast(sumv, sumv >= 1 ? 3 : 2, "A");
    const I3 = It - I1 - I2, R3 = e / I3;
    return {
      tekst: `Tre resistorer er koblet i parallell til et batteri med ems ${e}. Strømmen fra batteriet er ${It}. Strømmen gjennom R₁ er ${I1}, og strømmen gjennom R₂ er ${I2}. Se bort fra den indre resistansen i batteriet.`,
      figur: FIG.krets({ type: "parallell", n: 3 }),
      deler: [
        { sp: "Hvor stor er strømmen gjennom R₃?", symbol: "I₃", svar: I3, enhet: "A", sif: 2,
          hint: "Kirchhoffs 1. lov: Strømmen inn i et forgreiningspunkt er lik strømmen ut.",
          losning: [`I = I₁ + I₂ + I₃ gir I₃ = ${It.t} A − ${I1.t} A − ${I2.t} A = ${ME(I3, 2, "A")}`],
          feil: [[It / 3, "Strømmen deler seg ikke likt. Bruk Kirchhoffs 1. lov."], [It - I1, "Trekk fra begge de andre strømmene."]] },
        { sp: "Finn resistansen R₃.", symbol: "R₃", svar: R3, enhet: "Ω", sif: 2,
          losning: [`Spenningen over hver grein er ${e.t} V. R₃ = U/I₃ = ${e.t} V / ${T(I3, 2)} A = ${ME(R3, 2, "Ω")}`],
          feil: [[e / It, "Det er den samlede resistansen. Bruk strømmen gjennom R₃."], [e / I3 / 3, "Spenningen over hver grein i en parallellkobling er hele ems."]] },
      ],
    };
  } });

  mal({ id: "kr6", tema: "kretser", tittel: "Lyspærer i serie og i parallell", nivaa: 2, lag(r) {
    const R = r.tall(5.0, 50, 2, "Ω"), e = r.fast(r.velg([4.5, 6.0, 9.0, 12]), 2, "V");
    const Ps = (e * e) / (4 * R), Pp = (e * e) / R;
    return {
      tekst: `To like lyspærer har hver resistansen ${R}. De kobles til et batteri med ems ${e}, først i serie og så i parallell. Regn med at resistansen i pærene er konstant, og se bort fra den indre resistansen i batteriet.`,
      deler: [
        { sp: "Hvor stor effekt får hver pære når de er koblet i serie?", symbol: "P", svar: Ps, enhet: "W", sif: 2,
          losning: [`R<sub>tot</sub> = 2 · ${R.t} Ω = ${T(2 * R, 2)} Ω og I = ${e.t} V / ${T(2 * R, 2)} Ω = ${T(e / (2 * R), 3)} A`, `P = RI² = ${R.t} Ω · (${T(e / (2 * R), 3)} A)² = ${ME(Ps, 2, "W")}`],
          feil: [[(e * e) / (2 * R), "Det er effekten i begge pærene til sammen."], [Pp, "I serie får hver pære bare halve spenningen."]] },
        { sp: "Hvor stor effekt får hver pære når de er koblet i parallell?", symbol: "P", svar: Pp, enhet: "W", sif: 2,
          losning: [`Hver pære får hele spenningen: P = U²/R = (${e.t} V)² / ${R.t} Ω = ${ME(Pp, 2, "W")}`],
          feil: [[(e * e) / (2 * R), "I parallell får hver pære hele spenningen fra batteriet."], [2 * Pp, "Det er effekten i begge pærene til sammen."]] },
        { sp: "Den ene pæra i seriekoblingen går i stykker. Hva skjer med den andre?",
          valg: ["Den slukner", "Den lyser sterkere", "Den lyser like sterkt", "Den lyser svakere"],
          forklaring: "I en seriekobling er det bare én vei for strømmen. Når kretsen blir brutt, går det ingen strøm." },
      ],
    };
  } });

  // ---------- Polspenning og indre resistans ----------
  const emsListe = [1.5, 4.5, 9.0, 12];

  mal({ id: "ps1", tema: "polspenning", tittel: "Polspenning", nivaa: 1, lag(r) {
    const e = r.fast(r.velg(emsListe), 2, "V"), Ri = r.tall(0.10, 2.0, 2, "Ω"), R = r.tall(1.0, 30, 2, "Ω");
    const I = e / (R + Ri), U = e - Ri * I, Pt = Ri * I * I;
    return {
      tekst: `Et batteri har ems ${e} og indre resistans ${Ri}. Det kobles til en ytre resistor med resistansen ${R}.`,
      figur: FIG.krets({ type: "indre" }),
      deler: [
        { sp: "Hvor stor er strømmen i kretsen?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`Den indre og den ytre resistansen er i serie: I = ε/(R + Rᵢ) = ${e.t} V / ${T(R + Ri, 3)} Ω = ${ME(I, 2, "A")}`],
          feil: [[e / R, "Ta med den indre resistansen: I = ε/(R + Rᵢ)."]] },
        { sp: "Hvor stor er polspenningen?", symbol: "U", svar: U, enhet: "V", sif: 2,
          losning: [`U = ε − RᵢI = ${e.t} V − ${Ri.t} Ω · ${T(I, 3)} A = ${ME(U, 2, "V")}`, "Det er det samme som spenningen over den ytre resistoren, RI."],
          feil: [[e, "Polspenningen er mindre enn ems når det går strøm, fordi noe av spenningen faller over den indre resistansen."], [Ri * I, "Det er spenningsfallet inne i batteriet. U = ε − RᵢI."]] },
        { sp: "Hvor stor effekt går tapt som varme inne i batteriet?", symbol: "P", svar: Pt, enhet: "W", sif: 2,
          losning: [`P = RᵢI² = ${Ri.t} Ω · (${T(I, 3)} A)² = ${ME(Pt, 2, "W")}`],
          feil: [[R * I * I, "Det er effekten i den ytre resistoren."], [e * I, "Det er hele effekten fra batteriet."]] },
      ],
    };
  } });

  mal({ id: "ps2", tema: "polspenning", tittel: "Kortslutning", nivaa: 1, lag(r) {
    const e = r.fast(r.velg(emsListe), 2, "V"), Ri = r.tall(0.10, 2.0, 2, "Ω");
    const Ik = e / Ri;
    r.krev(0.8 * Ik < 99 && 0.2 * Ik > 0.1);
    const I = r.tall(0.2 * Ik, 0.8 * Ik, 2, "A");
    const U = e - Ri * I;
    return {
      tekst: `Et batteri har ems ${e} og indre resistans ${Ri}.`,
      deler: [
        { sp: "Polene kobles sammen med en ledning uten resistans. Hvor stor blir strømmen (kortslutningsstrømmen)?", symbol: "I<sub>k</sub>", svar: Ik, enhet: "A", sif: 2,
          losning: [`Polspenningen er 0, så ε = RᵢI<sub>k</sub> gir I<sub>k</sub> = ε/Rᵢ = ${e.t} V / ${Ri.t} Ω = ${ME(Ik, 2, "A")}`],
          feil: [[Ri / e, "Kortslutningsstrømmen er ε/Rᵢ."], [e * Ri, "Kortslutningsstrømmen er ε/Rᵢ."]] },
        { sp: `Batteriet kobles til en lyspære, og strømmen blir ${I}. Hvor stor er polspenningen?`, symbol: "U", svar: U, enhet: "V", sif: 2,
          losning: [`U = ε − RᵢI = ${e.t} V − ${Ri.t} Ω · ${I.t} A = ${ME(U, 2, "V")}`],
          feil: [[e + Ri * I, "Spenningsfallet over den indre resistansen trekkes fra: U = ε − RᵢI."], [Ri * I, "Det er spenningsfallet inne i batteriet."]] },
      ],
    };
  } });

  mal({ id: "ps3", tema: "polspenning", tittel: "Ems og indre resistans fra to målinger", nivaa: 2, lag(r) {
    const e0 = r.velg([1.5, 4.5, 6.0, 9.0, 12]), Ri0 = r.tall(0.20, 2.0, 2);
    const I1 = r.tall(0.10, 0.50, 2, "A"), I2 = r.tall(0.80, 2.0, 2, "A");
    r.krev(e0 - Ri0 * I2 > 0.3 * e0);
    const U1 = r.fast(rund(e0 - Ri0 * I1, 3), 3, "V"), U2 = r.fast(rund(e0 - Ri0 * I2, 3), 3, "V");
    const Ri = (U1 - U2) / (I2 - I1), e = U1 + Ri * I1;
    return {
      tekst: `Et batteri kobles til en ytre resistor. Når strømmen er ${I1}, er polspenningen ${U1}. Med en annen ytre resistor er strømmen ${I2} og polspenningen ${U2}.`,
      deler: [
        { sp: "Finn den indre resistansen i batteriet.", symbol: "Rᵢ", svar: Ri, enhet: "Ω", sif: 2,
          hint: "Skriv U = ε − RᵢI for begge målingene, og trekk den ene likningen fra den andre.",
          losning: [`${U1.t} = ε − Rᵢ · ${I1.t} og ${U2.t} = ε − Rᵢ · ${I2.t}`, `Rᵢ = (U₁ − U₂)/(I₂ − I₁) = ${T(U1 - U2, 2)} V / ${T(I2 - I1, 2)} A = ${ME(Ri, 2, "Ω")}`],
          feil: [[U1 / I1, "Det er resistansen i den ytre resistoren. Bruk begge målingene."], [U2 / I2, "Det er resistansen i den ytre resistoren. Bruk begge målingene."]] },
        { sp: "Finn ems til batteriet.", symbol: "ε", svar: e, enhet: "V", sif: 3,
          losning: [`ε = U₁ + RᵢI₁ = ${U1.t} V + ${T(Ri, 3)} Ω · ${I1.t} A = ${ME(e, 3, "V")}`],
          feil: [[U1, "Ems er større enn polspenningen når det går strøm: ε = U + RᵢI."]] },
        { sp: "Du tegner polspenningen U som funksjon av strømmen I. Hvordan kan du finne ems fra grafen?",
          valg: ["Der grafen skjærer U-aksen (I = 0)", "Der grafen skjærer I-aksen (U = 0)", "Det er stigningstallet til grafen", "Det er arealet under grafen"],
          forklaring: "U = ε − RᵢI er en rett linje. Når I = 0, er U = ε. Stigningstallet er −Rᵢ." },
      ],
    };
  } });

  mal({ id: "ps4", tema: "polspenning", tittel: "Effekt og virkningsgrad i en krets", nivaa: 2, lag(r) {
    const e = r.fast(r.velg(emsListe), 2, "V"), Ri = r.tall(0.20, 2.0, 2, "Ω"), R = r.tall(1.0, 20, 2, "Ω");
    const I = e / (R + Ri), Py = R * I * I, Pb = e * I, eta = (Py / Pb) * 100;
    return {
      tekst: `Et batteri med ems ${e} og indre resistans ${Ri} er koblet til en ytre resistor på ${R}.`,
      figur: FIG.krets({ type: "indre" }),
      deler: [
        { sp: "Hvor stor effekt utvikles i den ytre resistoren?", symbol: "P", svar: Py, enhet: "W", sif: 2,
          losning: [`I = ε/(R + Rᵢ) = ${e.t} V / ${T(R + Ri, 3)} Ω = ${T(I, 3)} A`, `P = RI² = ${R.t} Ω · (${T(I, 3)} A)² = ${ME(Py, 2, "W")}`],
          feil: [[(e * e) / R, "Ta med den indre resistansen. Spenningen over R er ikke hele ems."], [Pb, "Det er hele effekten fra batteriet, εI."]] },
        { sp: "Hvor stor del av effekten fra batteriet går til den ytre resistoren?", symbol: "η", svar: eta, enhet: "%", sif: 2,
          losning: [`Hele effekten fra batteriet er εI = ${e.t} V · ${T(I, 3)} A = ${T(Pb, 3)} W.`, `η = ${T(Py, 3)} W / ${T(Pb, 3)} W = ${T(eta, 2)} %`, "Det er det samme som R/(R + Rᵢ)."],
          feil: [[(Ri / (R + Ri)) * 100, "Det er andelen som går tapt i batteriet."]] },
      ],
    };
  } });
})();
