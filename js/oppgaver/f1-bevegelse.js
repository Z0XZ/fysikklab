// Oppgavemaler i Fysikk 1: rettlinjet bevegelse. Se js/oppgaver/motor.js for hvordan en mal er bygd.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;

  // ---------- Bevegelseslikningene ----------
  mal({ id: "bev1", tema: "bevegelseslikningene", tittel: "Akselerasjon fra ro", nivaa: 1, lag(r) {
    const vk = r.tall(30, 99, 2, "km/h"), t = r.tall(4.0, 12, 2, "s");
    const v = vk / 3.6, a = v / t, s = (v / 2) * t;
    return {
      tekst: `En bil starter fra ro og har farten ${vk} etter ${t}. Regn med at akselerasjonen er konstant.`,
      deler: [
        { sp: "Finn akselerasjonen til bilen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Regn om farten til m/s først. Akselerasjonen er fartsendringen per tid.",
          losning: [`v = ${vk.t}/3,6 m/s = ${T(v, 3)} m/s`, `a = Δv/Δt = ${T(v, 3)} m/s / ${t} = ${ME(a, 2, "m/s²")}`],
          feil: [[vk / t, "Husk å regne om farten fra km/h til m/s (del på 3,6)."]] },
        { sp: "Hvor langt kjører bilen på denne tiden?", symbol: "s", svar: s, enhet: "m", sif: 2,
          hint: "Med konstant akselerasjon er gjennomsnittsfarten (v₀ + v)/2.",
          losning: [`s = (v₀ + v)/2 · t = (0 + ${T(v, 3)} m/s)/2 · ${t} = ${ME(s, 2, "m")}`],
          feil: [[v * t, "Bilen har ikke farten v hele tiden. Bruk gjennomsnittsfarten (v₀ + v)/2."], [(vk / 2) * t, "Husk å regne om farten fra km/h til m/s."]] },
      ],
    };
  } });

  mal({ id: "bev2", tema: "bevegelseslikningene", tittel: "Bremsing til stopp", nivaa: 1, lag(r) {
    const vk = r.tall(40, 99, 2, "km/h"), a = r.tall(4.0, 8.0, 2, "m/s²");
    const v = vk / 3.6, t = v / a, s = (v * v) / (2 * a);
    return {
      tekst: `En bil kjører med farten ${vk} og bremser med konstant akselerasjon til den står stille. Akselerasjonen har tallverdien ${a}.`,
      deler: [
        { sp: "Hvor lang tid tar bremsingen?", symbol: "t", svar: t, enhet: "s", sif: 2,
          losning: [`v₀ = ${vk.t}/3,6 m/s = ${T(v, 3)} m/s`, `v = v₀ + at med v = 0 gir t = v₀/a = ${T(v, 3)} m/s / ${a} = ${ME(t, 2, "s")}`],
          feil: [[vk / a, "Husk å regne om farten fra km/h til m/s (del på 3,6)."]] },
        { sp: "Finn bremselengden.", symbol: "s", svar: s, enhet: "m", sif: 2,
          hint: "Bruk v² − v₀² = 2as med v = 0.",
          losning: [`v² − v₀² = 2as med v = 0 og akselerasjonen −a gir s = v₀²/(2a)`, `s = (${T(v, 3)} m/s)² / (2 · ${a}) = ${ME(s, 2, "m")}`],
          feil: [[(v * v) / a, "Husk 2-tallet: v² − v₀² = 2as."], [(vk * vk) / (2 * a), "Husk å regne om farten fra km/h til m/s."]] },
      ],
    };
  } });

  mal({ id: "bev3", tema: "bevegelseslikningene", tittel: "Reaksjonslengde og stopplengde", nivaa: 2, lag(r) {
    const vk = r.tall(50, 99, 2, "km/h"), tr = r.tall(0.50, 1.5, 2, "s"), a = r.tall(5.0, 8.0, 2, "m/s²");
    const v = vk / 3.6, sr = v * tr, sb = (v * v) / (2 * a), s = sr + sb;
    return {
      tekst: `En sjåfør kjører med farten ${vk} og ser plutselig en hindring i veien. Reaksjonstiden er ${tr}. Deretter bremser bilen med konstant akselerasjon med tallverdien ${a}.`,
      deler: [
        { sp: "Finn reaksjonslengden.", symbol: "s<sub>r</sub>", svar: sr, enhet: "m", sif: 2,
          hint: "I reaksjonstiden kjører bilen med konstant fart.",
          losning: [`v = ${vk.t}/3,6 m/s = ${T(v, 3)} m/s`, `s<sub>r</sub> = v · t = ${T(v, 3)} m/s · ${tr} = ${ME(sr, 2, "m")}`],
          feil: [[vk * tr, "Husk å regne om farten fra km/h til m/s."]] },
        { sp: "Finn stopplengden, altså hvor langt bilen kjører fra sjåføren ser hindringen til bilen står stille.", symbol: "s", svar: s, enhet: "m", sif: 2,
          losning: [`Bremselengden: s<sub>b</sub> = v²/(2a) = (${T(v, 3)} m/s)² / (2 · ${a}) = ${T(sb, 3)} m`, `Stopplengden: s = s<sub>r</sub> + s<sub>b</sub> = ${T(sr, 3)} m + ${T(sb, 3)} m = ${ME(s, 2, "m")}`],
          feil: [[sb, "Det er bremselengden. Husk å legge til reaksjonslengden."], [sr + (v * v) / a, "Husk 2-tallet i bremselengden: s = v₀²/(2a)."]] },
      ],
    };
  } });

  mal({ id: "bev4", tema: "bevegelseslikningene", tittel: "Fritt fall", nivaa: 1, lag(r, K) {
    const h = r.tall(5.0, 80, 2, "m");
    const t = Math.sqrt((2 * h) / K.g), v = K.g * t;
    return {
      tekst: `En stein slippes fra ro ${h} over bakken. Se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor lang tid tar fallet?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "s = v₀t + ½at² med v₀ = 0 og a = g.",
          losning: [`h = ½gt² gir t = √(2h/g)`, `t = √(2 · ${h} / 9,81 m/s²) = ${ME(t, 2, "s")}`],
          feil: [[Math.sqrt(h / K.g), "Husk ½ i s = ½gt²."], [h / K.g, "Husk at strekningen avhenger av t²."]] },
        { sp: "Hvor stor fart har steinen når den treffer bakken?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`v = gt = 9,81 m/s² · ${T(t, 3)} s = ${ME(v, 2, "m/s")}`, `(Eller v = √(2gh).)`],
          feil: [[Math.sqrt(K.g * h), "Husk 2-tallet: v² = 2gh."], [2 * K.g * h, "Husk kvadratroten: v = √(2gh)."]] },
        { sp: "En stein med dobbelt så stor masse slippes fra samme høyde. Hvordan blir falltiden?",
          valg: ["Den blir den samme", "Den blir halvparten så lang", "Den blir dobbelt så lang", "Den blir √2 ganger så lang"],
          forklaring: "Uten luftmotstand faller alle gjenstander med samme akselerasjon g, uansett masse." },
      ],
    };
  } });

  mal({ id: "bev5", tema: "bevegelseslikningene", tittel: "Loddrett kast", nivaa: 2, lag(r, K) {
    const v0 = r.tall(5.0, 25, 2, "m/s");
    const h = (v0 * v0) / (2 * K.g), t = (2 * v0) / K.g;
    return {
      tekst: `En ball kastes rett opp med farten ${v0}. Se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor høyt over utkastpunktet kommer ballen?", symbol: "h", svar: h, enhet: "m", sif: 2,
          hint: "På toppen er farten null. Bruk v² − v₀² = 2as.",
          losning: [`På toppen er v = 0. Med positiv retning opp er a = −g.`, `0 − v₀² = −2gh gir h = v₀²/(2g) = (${v0})² / (2 · 9,81 m/s²) = ${ME(h, 2, "m")}`],
          feil: [[(v0 * v0) / K.g, "Husk 2-tallet: v² − v₀² = 2as."]] },
        { sp: "Hvor lang tid går det fra ballen kastes til den er tilbake i utkastpunktet?", symbol: "t", svar: t, enhet: "s", sif: 2,
          losning: [`Tiden opp til toppen: v = v₀ − gt = 0 gir t<sub>opp</sub> = v₀/g = ${T(v0 / K.g, 3)} s`, `Uten luftmotstand tar turen ned like lang tid: t = 2v₀/g = ${ME(t, 2, "s")}`],
          feil: [[v0 / K.g, "Det er tiden opp til toppen. Hele turen tar dobbelt så lang tid."]] },
      ],
    };
  } });
})();
