// Hydrogenspekteret med gitter: Avstanden x til hver linje måles i avstanden L fra gitteret.
// tan θ = x/L og λ = d sin θ. Bohrs modell gir 1/λ = (E_ion/hc) · (1/4 − 1/n²), en rett linje gjennom origo.

const HC_EVNM = 1240;
Maaletabell({
  rot: "hs", nokkel: "lektorbo-hydrogenspekter-forsok", csv: "hydrogenspekter.csv", startRader: 4,
  kolonner: [{ k: "n", navn: "Øvre nivå n" }, { k: "x", navn: "Avstand x (cm)" }],
  beregnet: ["θ (°)", "λ (nm)", "1/4 − 1/n²", "1/λ (μm⁻¹)"],
  innstillinger: ["hs-N", "hs-L"],
  linje: "origo",
  graf: { xTekst: "1/4 − 1/n²", yTekst: "1/λ / μm⁻¹", xMaks: 0.25, yMaks: 2.8, beskrivelse: "Graf over 1/λ mot 1/4 − 1/n² med en rett linje gjennom origo." },
  analyser(rader, inn) {
    const t = Maaletabell.tall, celler = [], pkt = [];
    const N = t(inn["hs-N"]), L = t(inn["hs-L"]);
    const d = N ? 1000 / N : null; // avstand mellom linjene i μm
    for (const r of rader) {
      const n = t(r.n), x = t(r.x);
      if (x === null || !L || !d) { celler.push(["", "", "", ""]); continue; }
      const theta = Math.atan(x / L), lam = d * 1000 * Math.sin(theta);
      const u = n !== null && n > 2 ? 0.25 - 1 / (n * n) : null;
      celler.push([Sim.komma(theta * 180 / Math.PI, 1), Sim.komma(lam, 0), u !== null ? Sim.komma(u, 4) : "", Sim.komma(1000 / lam, 3)]);
      if (u !== null) pkt.push({ x: u, y: 1000 / lam });
    }
    return { celler, pkt };
  },
  resultater(fit) {
    const E = fit ? fit.a * HC_EVNM / 1000 : null; // stigningstallet er i μm⁻¹ = 10⁻³ nm⁻¹
    return {
      "hs-stig": fit ? Sim.komma(fit.a, 2) + " μm⁻¹" : "–",
      "hs-E": E !== null ? Sim.komma(E, 1) + " eV" : "–",
      "hs-avvik": E !== null ? Sim.komma((E - 13.6) / 13.6 * 100, 1) + " %" : "–",
    };
  },
  // Oppdiktede tall: gitter med 600 linjer/mm, 50,0 cm fra staven
  eksempel: {
    inn: { "hs-N": "600", "hs-L": "50,0" },
    rader: [{ n: "3", x: "21,4" }, { n: "4", x: "15,3" }, { n: "5", x: "13,5" }, { n: "6", x: "12,7" }],
  },
});
