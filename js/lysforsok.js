// Lysstyrke og avstand: Belysningsstyrken E måles i ulike avstander r fra en liten lyskilde.
// E = k/r² + E_bakgrunn er en rett linje når vi plotter E mot 1/r².

Maaletabell({
  rot: "la", nokkel: "lektorbo-lys-avstand-forsok", csv: "lys-avstand.csv", startRader: 7,
  kolonner: [{ k: "r", navn: "Avstand r (cm)" }, { k: "E", navn: "Belysningsstyrke E (lux)" }],
  beregnet: ["1/r² (1/m²)"],
  linje: "fri",
  graf: { xTekst: "1/r² / m⁻²", yTekst: "E / lux", xMaks: 25, yMaks: 650, beskrivelse: "Graf over belysningsstyrken mot 1/r² med en tilpasset rett linje." },
  analyser(rader) {
    const t = Maaletabell.tall, celler = [], pkt = [];
    for (const r of rader) {
      const avst = t(r.r), E = t(r.E);
      if (!avst) { celler.push([""]); continue; }
      const u = 1 / (avst / 100) ** 2;
      celler.push([Sim.komma(u, 2)]);
      if (E !== null) pkt.push({ x: u, y: E });
    }
    return { celler, pkt };
  },
  resultater(fit) {
    return {
      "la-k": fit ? Sim.komma(fit.a, 1) + " lux m²" : "–",
      "la-bak": fit ? Sim.komma(fit.b, 0) + " lux" : "–",
      "la-1m": fit ? Sim.komma(fit.a + fit.b, 0) + " lux" : "–",
    };
  },
  // Oppdiktede tall: k omtrent 25 lux m² og bakgrunnslys omtrent 8 lux
  eksempel: {
    rader: [{ r: "20", E: "633" }, { r: "25", E: "410" }, { r: "30", E: "287" }, { r: "40", E: "165" }, { r: "50", E: "108" }, { r: "60", E: "77" }, { r: "70", E: "59" }],
  },
});
