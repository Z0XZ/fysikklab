// Radioaktivt henfall med terninger: Terningene som viser seks, tas bort etter hvert kast.
// N = N0 · e^(−λn) gir ln N = ln N0 − λn, en rett linje med stigningstall −λ.

Maaletabell({
  rot: "th", nokkel: "lektorbo-terning-henfall-forsok", csv: "terning-henfall.csv", startRader: 11,
  kolonner: [{ k: "n", navn: "Kast nr. n" }, { k: "N", navn: "Terninger igjen N" }],
  beregnet: ["ln N"],
  linje: "fri",
  graf: { xTekst: "n", yTekst: "ln N", xMaks: 10, yMaks: 5, beskrivelse: "Graf over ln N mot antall kast med en tilpasset rett linje." },
  analyser(rader) {
    const t = Maaletabell.tall, celler = [], pkt = [];
    for (const r of rader) {
      const n = t(r.n), N = t(r.N);
      if (!N || N <= 0) { celler.push([""]); continue; }
      celler.push([Sim.komma(Math.log(N), 3)]);
      if (n !== null) pkt.push({ x: n, y: Math.log(N) });
    }
    return { celler, pkt };
  },
  resultater(fit) {
    const lam = fit && fit.a < 0 ? -fit.a : null;
    return {
      "th-lam": lam !== null ? Sim.komma(lam, 3) + " per kast" : "–",
      "th-T": lam !== null ? Sim.komma(Math.LN2 / lam, 2) + " kast" : "–",
      "th-N0": fit ? Sim.komma(Math.exp(fit.b), 0) : "–",
    };
  },
  // Oppdiktede tall: 100 terninger, henfall ved seks
  eksempel: {
    rader: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n, i) => ({ n: String(n), N: ["100", "83", "70", "58", "48", "41", "34", "28", "23", "19", "16"][i] })),
  },
});
