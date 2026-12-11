// Oppvarming av vann i en vannkoker: Temperaturen måles hvert 20. sekund.
// T = T0 + P_nyttig/(cm) · t er en rett linje. Stigningstallet gir nyttig effekt og virkningsgrad.

const C_VANN = 4180;
Maaletabell({
  rot: "vk", nokkel: "lektorbo-vannkoker-forsok", csv: "vannkoker.csv", startRader: 8,
  kolonner: [{ k: "t", navn: "Tid t (s)" }, { k: "T", navn: "Temperatur T (°C)" }],
  innstillinger: ["vk-P", "vk-m"],
  linje: "fri",
  graf: { xTekst: "t / s", yTekst: "T / °C", xMaks: 140, yMaks: 80, beskrivelse: "Graf over temperaturen mot tiden med en tilpasset rett linje." },
  analyser(rader) {
    const t = Maaletabell.tall, pkt = [];
    for (const r of rader) {
      const tid = t(r.t), T = t(r.T);
      if (tid !== null && T !== null) pkt.push({ x: tid, y: T });
    }
    return { celler: rader.map(() => []), pkt };
  },
  resultater(fit, pkt, inn) {
    const P = Maaletabell.tall(inn["vk-P"]), m = Maaletabell.tall(inn["vk-m"]);
    const nyttig = fit && m ? C_VANN * (m / 1000) * fit.a : null;
    return {
      "vk-stig": fit ? Sim.komma(fit.a, 3) + " K/s" : "–",
      "vk-nyttig": nyttig !== null ? Sim.komma(nyttig, 0) + " W" : "–",
      "vk-eta": nyttig !== null && P ? Sim.komma(nyttig / P * 100, 0) + " %" : "–",
      "vk-T0": fit ? Sim.komma(fit.b, 1) + " °C" : "–",
    };
  },
  // Oppdiktede tall: 2000 W, 1,00 kg vann og virkningsgrad omtrent 85 %
  eksempel: {
    inn: { "vk-P": "2000", "vk-m": "1000" },
    rader: [{ t: "0", T: "14,2" }, { t: "20", T: "22,1" }, { t: "40", T: "30,6" }, { t: "60", T: "38,4" }, { t: "80", T: "46,9" }, { t: "100", T: "54,8" }, { t: "120", T: "63,3" }, { t: "140", T: "71,0" }],
  },
});
