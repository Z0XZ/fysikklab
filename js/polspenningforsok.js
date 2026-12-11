// Polspenning og indre resistans: Spenningen over polene måles for ulike strømmer.
// U = ε − rI er en rett linje. Konstantleddet er emsen, og stigningstallet er −r.

Maaletabell({
  rot: "ps", nokkel: "lektorbo-polspenning-forsok", csv: "polspenning.csv", startRader: 8,
  kolonner: [{ k: "I", navn: "Strøm I (A)" }, { k: "U", navn: "Polspenning U (V)" }],
  beregnet: ["P = UI (W)", "R = U/I (Ω)"],
  linje: "fri",
  graf: { xTekst: "I / A", yTekst: "U / V", xMaks: 0.8, yMaks: 5, beskrivelse: "Graf over polspenningen mot strømmen med en tilpasset rett linje." },
  analyser(rader) {
    const t = Maaletabell.tall, celler = [], pkt = [];
    for (const r of rader) {
      const I = t(r.I), U = t(r.U);
      if (I === null || U === null) { celler.push(["", ""]); continue; }
      celler.push([Sim.komma(U * I, 2), I > 0 ? Sim.komma(U / I, 1) : ""]);
      pkt.push({ x: I, y: U });
    }
    return { celler, pkt };
  },
  resultater(fit) {
    const r = fit && fit.a < 0 ? -fit.a : null;
    return {
      "ps-ems": fit ? Sim.komma(fit.b, 2) + " V" : "–",
      "ps-r": r !== null ? Sim.komma(r, 2) + " Ω" : "–",
      "ps-ik": r !== null ? Sim.komma(fit.b / r, 1) + " A" : "–",
      "ps-pmax": r !== null ? Sim.komma(fit.b * fit.b / (4 * r), 1) + " W" : "–",
    };
  },
  // Oppdiktede tall: ems omtrent 4,6 V og indre resistans omtrent 1,3 Ω
  eksempel: {
    rader: [{ I: "0,10", U: "4,49" }, { I: "0,20", U: "4,37" }, { I: "0,30", U: "4,24" }, { I: "0,40", U: "4,10" }, { I: "0,50", U: "3,98" }, { I: "0,60", U: "3,85" }, { I: "0,70", U: "3,72" }, { I: "0,80", U: "3,58" }],
  },
});
