// Stjerneovnen (fysikklab.no/spill/stjerneovnen): brettene.
//
// Samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Fila legger brettene til i TREFF.TYPER
// og banen «fusjon» (Fysikk 1: Fusjon og kjerneenergi) i TREFF.BANER. Figurene ligger i js/spill/figurer.js.
// Eleven regner med massedefekt og E = mc²: energien fra en reaksjon, drivstoff til et kraftverk, massen sola
// mister og bindingsenergi per nukleon. Konstantene og atommassene er de samme som i formelsamlingen på siden
// (bygg/formelsamling.py og bygg/kjernedata.py). Vi regner om med 1 u = 1,66 · 10⁻²⁷ kg og E = mc², ikke 931,5 MeV/u.
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3, vit, sif, grad } = TREFF;
  const { rute, skala, kjerne, glimt, stjerne, logmaaler } = TREFF.fig;
  const U = 1.66e-27, CL = 3.0e8, MEV = 1.6e-13;   // kg, m/s, J
  const T = 3.5;
  const OMR = { x0: 0, x1: 100, y0: 0, y1: 52 };
  const GRENSE = TREFF.TREFFGRENSE;
  const fram = (t) => Math.min(1, Math.max(0, t / T));
  const del = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
  const myk = (u) => 1 - (1 - u) ** 3;
  const masse = (x) => `${k(x, 6)} u`;

  // Atommasser i u (som i formelsamlingen), protontall Z og nøytrontall N
  const NUK = {
    n: { navn: "n", m: 1.008665, Z: 0, N: 1 }, H: { navn: "¹H", m: 1.007825, Z: 1, N: 0 }, D: { navn: "²H", m: 2.014102, Z: 1, N: 1 },
    T: { navn: "³H", m: 3.016049, Z: 1, N: 2 }, He3: { navn: "³He", m: 3.016029, Z: 2, N: 1 }, He4: { navn: "⁴He", m: 4.002603, Z: 2, N: 2 },
    Li6: { navn: "⁶Li", m: 6.015123, Z: 3, N: 3 }, Li7: { navn: "⁷Li", m: 7.016003, Z: 3, N: 4 },
  };
  // Reaksjonene og massedefekten (u). dm er regnet ut av massene over, og står som tall så fasit blir lik i spill.sql.
  const REAK = [
    { inn: ["D", "T"], ut: ["He4", "n"], dm: 0.018883 },
    { inn: ["D", "D"], ut: ["He3", "n"], dm: 0.00351 },
    { inn: ["D", "D"], ut: ["T", "H"], dm: 0.00433 },
    { inn: ["D", "He3"], ut: ["He4", "H"], dm: 0.019703 },
    { inn: ["Li6", "D"], ut: ["He4", "He4"], dm: 0.024019 },
    { inn: ["Li7", "H"], ut: ["He4", "He4"], dm: 0.018622 },
    { inn: ["He3", "He3"], ut: ["He4", "H", "H"], dm: 0.013805 },
  ];
  const likning = (r) => `${r.inn.map((x) => NUK[x].navn).join(" + ")} → ${r.ut.map((x) => NUK[x].navn).join(" + ")}`;
  const masser = (r) => [...new Set([...r.inn, ...r.ut])].map((x) => `m(${NUK[x].navn}) = ${masse(NUK[x].m)}`).join(", ");
  const DT = REAK[0].dm, MDT = 5.030151;           // D + T: massedefekt og masse før (u)
  const DH = 0.028697, MH = 1.007825;              // 4 ¹H → ⁴He (+ to positroner og nøytrinoer): massedefekt (u)
  // Kjernene til bindingsenergi-brettet: navn, Z, A og atommasse (u)
  const KJ = [["²H", 1, 2, 2.014102], ["³H", 1, 3, 3.016049], ["³He", 2, 3, 3.016029], ["⁴He", 2, 4, 4.002603], ["⁶Li", 3, 6, 6.015123],
    ["⁷Li", 3, 7, 7.016003], ["¹²C", 6, 12, 12.0], ["¹⁶O", 8, 16, 15.994915], ["⁵⁶Fe", 26, 56, 55.934936], ["⁶²Ni", 28, 62, 61.928345],
    ["²³⁵U", 92, 235, 235.04393], ["²³⁸U", 92, 238, 238.050788]];
  const bindPer = ([, Z, A, m]) => ((Z * 1.007825 + (A - Z) * 1.008665 - m) * U * CL * CL) / MEV / A;
  const L = (p) => p.a * 10 ** p.e;
  const lysTekst = (p) => vit(L(p));

  // ------------------------------------------------------------ Tegning
  function partikkel(d, id, x, y, r = 1) {
    const n = NUK[id], R = kjerne(d, x, y, n.Z, n.N, 4 * r);
    d.tekst(d.X(x), d.Y(y) + R + 11, n.navn, "center", d.f.blekk, 12);
  }
  function klokke(d, x, y, timer) {
    const { c, f, X, Y } = d, R = 18;
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.arc(X(x), Y(y), R, 0, 2 * Math.PI); c.fill(); c.stroke();
    for (const [v, l, b] of [[(timer / 12) * 2 * Math.PI, R * 0.55, 3], [timer * 2 * Math.PI, R * 0.85, 1.5]]) {
      c.lineWidth = b; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x) + l * Math.sin(v), Y(y) - l * Math.cos(v)); c.stroke();
    }
    const h = Math.floor(timer), m = Math.floor((timer - h) * 60);
    d.tekst(X(x), Y(y) + R + 12, `kl. ${String(h % 24 === 0 && timer > 0.5 ? 24 : h).padStart(2, "0")}:${String(m).padStart(2, "0")}`, "center", f.blekk, 12);
  }
  // Byen: husene lyser så lenge lys er sann
  function by(d, lys) {
    const { c, f, X, Y } = d;
    const hus = [[56, 8, 20], [65, 7, 30], [73, 9, 24], [83, 7, 34], [91, 6, 18]];
    for (const [x, b, h] of hus) {
      rute(d, x, 4, x + b, 4 + h, f["rute-sterk"], f.blekk, 1.5);
      for (let yy = 7; yy < 2 + h; yy += 4) for (let xx = x + 1.2; xx < x + b - 1.5; xx += 2.6) {
        c.fillStyle = lys ? "rgb(255, 215, 90)" : f.rute; c.fillRect(X(xx), Y(yy + 1.6), 1.4 * d.s, 1.6 * d.s);
      }
    }
    c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(0), Y(4)); c.lineTo(X(100), Y(4)); c.stroke();
  }

  // ------------------------------------------------------------ Brettene
  const NYE = {
    reaksjon: {
      navn: "Fusjonsreaksjonen",
      gen: (r) => ({ r: r.heltall(0, 6) }),
      fasit: (p) => (REAK[p.r].dm * U * CL * CL) / MEV,
      symbol: "E", enhet: "MeV",
      tekst: (p) => `I stjerneovnen skjer reaksjonen ${likning(REAK[p.r])}. Atommassene er ${masser(REAK[p.r])}. Hvor mye energi frigjøres i én reaksjon? Bruk 1 u = 1,66 · 10⁻²⁷ kg og 1 MeV = 1,60 · 10⁻¹³ J.`,
      losning: (p) => {
        const R = REAK[p.r], mi = R.inn.reduce((s, x) => s + NUK[x].m, 0), mu = R.ut.reduce((s, x) => s + NUK[x].m, 0);
        return ["Finn massedefekten: massen før minus massen etter. Energien er E = Δm·c², med Δm i kg. Del på 1,60 · 10⁻¹³ J for å få MeV.",
          `Før: ${masse(mi)}. Etter: ${masse(mu)}. Δm = ${masse(R.dm)} = ${vit(R.dm * U)} kg`,
          `E = Δm·c² = ${vit(R.dm * U)} kg · (3,00 · 10⁸ m/s)² = ${vit(R.dm * U * CL * CL)} J = ${t3(NYE.reaksjon.fasit(p))} MeV`];
      },
      scene(p, Es) {
        const R = REAK[p.r], fasit = NYE.reaksjon.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), a = myk(del(u, 0, 0.4)), b = myk(del(u, 0.5, 0.9));
            if (u < 0.45) R.inn.forEach((id, i) => { const x0 = 14 + i * 16; partikkel(d, id, x0 + (48 - x0) * a + (i ? 2 : -2) * a, 34); });
            if (u >= 0.4 && u < 0.7) glimt(d, 50, 34, 6 + 10 * del(u, 0.4, 0.55), 1 - del(u, 0.5, 0.7));
            if (u >= 0.45) R.ut.forEach((id, j) => { const x1 = 66 + j * 13; partikkel(d, id, 50 + (x1 - 50) * b, 34); });
            if (u >= 1) {
              const mi = R.inn.reduce((s, x) => s + NUK[x].m, 0), mu = R.ut.reduce((s, x) => s + NUK[x].m, 0);
              d.tekst(d.X(22), d.Y(48), `før: ${masse(mi)}`, "center", d.f.dempet, 12);
              d.tekst(d.X(76), d.Y(48), `etter: ${masse(mu)}`, "center", d.f.dempet, 12);
            }
            const v = u > 0 ? Es * myk(del(u, 0.5, 1)) : null, maks = 30;
            skala(d, { x0: 20, x1: 92, y: 10, min: 0, max: maks, merker: [0, 10, 20, 30], fmt: (x) => `${t3(x)} MeV`, etikett: "Energi",
              lo: u >= 1 ? fasit * (1 - GRENSE) : null, hi: fasit * (1 + GRENSE), mal: u >= 1 ? fasit : null, malTekst: `riktig: ${t3(fasit)} MeV`,
              verdi: v === null ? null : Math.min(v, maks), verdiTekst: v === null ? "" : `${u >= 1 ? "ditt svar: " : ""}${t3(u >= 1 ? Es : v)} MeV` });
          },
        };
      },
      utfall(p, Es) {
        const fasit = NYE.reaksjon.fasit(p);
        if (TREFF.avvik(Es, fasit) <= 0.005) return `Riktig. Reaksjonen gir ${t3(fasit)} MeV.`;
        return `Reaksjonen gir ${t3(fasit)} MeV, ikke ${t3(Es)} MeV.`;
      },
    },
    drivstoff: {
      navn: "Deuteriumtanken",
      gen: (r) => ({ m: r.tall(0.5, 5, 1) }),
      fasit: (p) => (p.m * 1e-3 * DT * CL * CL) / (2.014102 * 1e9),
      symbol: "E", enhet: "GJ",
      tekst: (p) => `En tank inneholder ${sif(p.m)} g deuterium (²H). Alt deuteriumet fusjonerer med tritium i reaksjonen ²H + ³H → ⁴He + n. Hvor mye energi frigjøres? Atommassene er ${masser(REAK[0])}. Bruk 1 u = 1,66 · 10⁻²⁷ kg.`,
      losning: (p) => {
        const N = (p.m * 1e-3) / (2.014102 * U), E1 = DT * U * CL * CL;
        return ["Finn energien fra én reaksjon med E = Δm·c². Finn så hvor mange deuteriumkjerner det er i tanken: N = m/m(²H). Hver kjerne gir én reaksjon.",
          `Δm = 5,030151 u − 5,011268 u = ${masse(DT)}, så én reaksjon gir ${vit(E1)} J`,
          `N = ${sif(p.m)} · 10⁻³ kg / (2,014102 · 1,66 · 10⁻²⁷ kg) = ${vit(N)}`,
          `E = ${vit(N)} · ${vit(E1)} J = ${vit(N * E1)} J = ${t3(NYE.drivstoff.fasit(p))} GJ`];
      },
      scene(p, Es) {
        const fasit = NYE.drivstoff.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { f, X, Y } = d, nivaa = 1 - myk(u);
            rute(d, 8, 22, 22, 46, f.flate, false);
            rute(d, 8, 22, 22, 22 + 22 * nivaa, "rgba(110, 160, 230, 0.6)", false);
            rute(d, 8, 22, 22, 46, false, f.blekk);
            d.tekst(X(15), Y(18), `${t3(p.m * nivaa)} g ²H`, "center", f.blekk, 12);
            d.c.strokeStyle = f.blekk; d.c.lineWidth = 1.5; d.c.beginPath(); d.c.arc(X(50), Y(34), 9 * d.s, 0, 2 * Math.PI); d.c.stroke();
            d.tekst(X(50), Y(46.5), "Reaktor", "center", f.dempet, 12);
            if (u > 0 && u < 1) for (let i = 0; i < 5; i++) { const v = i * 1.7 + u * 40; glimt(d, 50 + 5 * Math.cos(v), 34 + 5 * Math.sin(v * 1.3), 3, 0.5 + 0.5 * Math.sin(u * 50 + i)); }
            if (u > 0) d.tekst(X(80), Y(34), `${t3(Es * myk(u))} GJ`, "center", f.f1, 16);
            logmaaler(d, { x0: 20, x1: 92, y: 8, svar: Es, fasit, u, fmt: (v) => `${t3(v)} GJ` });
          },
        };
      },
      utfall(p, Es) {
        const fasit = NYE.drivstoff.fasit(p);
        if (TREFF.avvik(Es, fasit) <= 0.005) return `Riktig. ${sif(p.m)} g deuterium gir ${t3(fasit)} GJ.`;
        const x = Es / fasit;
        if (Math.abs(x * MDT / 2.014102 - 1) < 0.02) return `Tanken gir ${t3(fasit)} GJ. Du har delt på massen til både ²H og ³H, men tanken inneholder bare deuterium.`;
        return `Tanken gir ${t3(fasit)} GJ, ikke ${t3(Es)} GJ.`;
      },
    },
    kraftverk: {
      navn: "Fusjonskraftverket",
      gen: (r) => ({ P: r.heltall(500, 2000, 100), eta: r.heltall(30, 45) }),
      fasit: (p) => (((p.P * 1e6 * 86400) / (p.eta / 100)) * MDT * 1000) / (DT * CL * CL),
      symbol: "m", enhet: "g",
      tekst: (p) => `Et fusjonskraftverk skal levere ${sif(p.P)} MW elektrisk effekt til en by gjennom ett døgn. Kraftverket bruker reaksjonen ²H + ³H → ⁴He + n og har virkningsgrad ${sif(p.eta)} %. Hvor mye drivstoff (deuterium og tritium til sammen) går med i løpet av døgnet? Atommassene er ${masser(REAK[0])}.`,
      losning: (p) => {
        const Eel = p.P * 1e6 * 86400, Etot = Eel / (p.eta / 100), E1 = DT * U * CL * CL, N = Etot / E1;
        return ["Elektrisk energi på et døgn: E = Pt. Med virkningsgraden finner du hvor mye energi fusjonen må gi. Del på energien fra én reaksjon, og gang antallet reaksjoner med massen av én ²H og én ³H.",
          `E<sub>el</sub> = ${sif(p.P)} · 10⁶ W · 86 400 s = ${vit(Eel)} J. Fusjonen må gi ${vit(Eel)} J / ${k(p.eta / 100, 2)} = ${vit(Etot)} J`,
          `Én reaksjon: Δm = ${masse(DT)}, E = ${vit(E1)} J. Antall reaksjoner: ${vit(N)}`,
          `m = ${vit(N)} · ${masse(MDT)} · 1,66 · 10⁻²⁷ kg/u = ${vit(N * MDT * U)} kg = ${t3(NYE.kraftverk.fasit(p))} g`];
      },
      scene(p, ms) {
        const fasit = NYE.kraftverk.fasit(p), slutt = Math.min(24, (24 * ms) / fasit);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { f, X, Y } = d, timer = 24 * u, igjen = u > 0 ? Math.max(0, 1 - (timer / 24) * (fasit / ms)) : 1;
            rute(d, 4, 4, 22, 22, f.flate, f.blekk); d.tekst(X(13), Y(25), "Kraftverk", "center", f.dempet, 12);
            rute(d, 7, 7, 12, 19, f.flate, f.blekk, 1);
            rute(d, 7, 7, 12, 7 + 12 * igjen, "rgba(110, 160, 230, 0.7)", false);
            d.tekst(X(17), Y(13), u > 0 ? `${t3(ms * igjen)} g` : "? g", "center", f.f1, 12);
            const lys = u === 0 || igjen > 0 || timer < slutt;
            d.c.strokeStyle = lys ? "rgb(230, 170, 40)" : f.dempet; d.c.lineWidth = 2; d.c.beginPath(); d.c.moveTo(X(22), Y(16)); d.c.lineTo(X(55), Y(16)); d.c.stroke();
            by(d, lys);
            klokke(d, 38, 38, timer);
            if (u >= 1) d.tekst(X(75), Y(46), ms >= fasit * 0.995 ? (ms > fasit * 1.005 ? `${t3(ms - fasit)} g drivstoff til overs` : "Drivstoffet holdt akkurat") : `Mørkt fra kl. ${String(Math.floor(slutt)).padStart(2, "0")}:${String(Math.floor((slutt % 1) * 60)).padStart(2, "0")}`, "center", f.f1, 13);
          },
        };
      },
      utfall(p, ms) {
        const fasit = NYE.kraftverk.fasit(p), slutt = (24 * ms) / fasit;
        if (TREFF.avvik(ms, fasit) <= 0.005) return `Byen hadde strøm hele døgnet. Kraftverket brukte ${t3(fasit)} g drivstoff.`;
        if (ms < fasit) return `Drivstoffet tok slutt kl. ${String(Math.floor(slutt)).padStart(2, "0")}:${String(Math.floor((slutt % 1) * 60)).padStart(2, "0")}, og byen ble mørk. Det trengs ${t3(fasit)} g.`;
        return `Byen hadde strøm hele døgnet, men det ble ${t3(ms - fasit)} g drivstoff til overs. Det trengs ${t3(fasit)} g.`;
      },
    },
    massetap: {
      navn: "Stjerna som slanker seg",
      gen: (r) => ({ a: r.tall(1, 9.9, 1), e: r.heltall(25, 28) }),
      fasit: (p) => L(p) / (CL * CL),
      symbol: "Δm", enhet: "kg",
      tekst: (p) => `En stjerne stråler ut effekten ${lysTekst(p)} W. Energien kommer fra fusjon i kjernen. Hvor mye masse mister stjerna hvert sekund?`,
      losning: (p) => ["Energien stjerna stråler ut på ett sekund, svarer til en masse etter E = mc². Massen er m = E/c².",
        `På ett sekund stråler stjerna ut E = ${lysTekst(p)} J`,
        `Δm = E/c² = ${lysTekst(p)} J / (3,00 · 10⁸ m/s)² = ${vit(NYE.massetap.fasit(p))} kg`],
      scene(p, ms) {
        const fasit = NYE.massetap.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { c, f, X, Y } = d;
            stjerne(d, 18, 32, 5, "rgb(255, 225, 120)");
            if (u > 0) for (let i = 0; i < 10; i++) {
              const v = (i / 10) * 2 * Math.PI, rr = 8 + ((u * 60 + i * 3) % 18);
              c.strokeStyle = "rgba(240, 170, 40, 0.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(X(18 + rr * Math.cos(v)), Y(32 + rr * Math.sin(v))); c.lineTo(X(18 + (rr + 3) * Math.cos(v)), Y(32 + (rr + 3) * Math.sin(v))); c.stroke();
            }
            d.tekst(X(18), Y(18), `P = ${lysTekst(p)} W`, "center", f.blekk, 12);
            if (u > 0) d.tekst(X(68), Y(34), `Stjerna mister ${vit(ms)} kg hvert sekund`, "center", f.f1, 14);
            if (u >= 1) d.tekst(X(68), Y(42), `Sola mister ${vit(3.83e26 / (CL * CL))} kg/s`, "center", f.dempet, 12);
            logmaaler(d, { x0: 20, x1: 92, y: 8, svar: ms, fasit, u, fmt: (v) => `${vit(v)} kg` });
          },
        };
      },
      utfall(p, ms) {
        const fasit = NYE.massetap.fasit(p);
        if (TREFF.avvik(ms, fasit) <= 0.005) return `Riktig. Stjerna mister ${vit(fasit)} kg hvert sekund.`;
        if (TREFF.avvik(ms, L(p) / CL) <= 0.02) return `Stjerna mister ${vit(fasit)} kg hvert sekund. Husk at det er c² i E = mc².`;
        return `Stjerna mister ${vit(fasit)} kg hvert sekund, ikke ${vit(ms)} kg.`;
      },
    },
    hforbruk: {
      navn: "Hydrogenforbruket",
      gen: (r) => ({ a: r.tall(1, 9.9, 1), e: r.heltall(25, 28) }),
      fasit: (p) => (L(p) * 4 * MH) / (DH * CL * CL),
      symbol: "m", enhet: "kg",
      tekst: (p) => `En stjerne stråler ut effekten ${lysTekst(p)} W. All energien kommer fra at fire hydrogenkjerner blir til én heliumkjerne, 4 ¹H → ⁴He. Massedefekten er 0,028697 u for hver heliumkjerne som dannes. Hvor mye hydrogen bruker stjerna hvert sekund? Atommassen til ¹H er 1,007825 u.`,
      losning: (p) => {
        const E1 = DH * U * CL * CL, N = L(p) / E1;
        return ["Finn energien fra én reaksjon med E = Δm·c². Antallet reaksjoner per sekund er effekten delt på denne energien. Hver reaksjon bruker fire ¹H.",
          `E = 0,028697 · 1,66 · 10⁻²⁷ kg · (3,00 · 10⁸ m/s)² = ${vit(E1)} J`,
          `Reaksjoner per sekund: ${lysTekst(p)} W / ${vit(E1)} J = ${vit(N)}`,
          `m = ${vit(N)} · 4 · 1,007825 · 1,66 · 10⁻²⁷ kg = ${vit(NYE.hforbruk.fasit(p))} kg`];
      },
      scene(p, ms) {
        const fasit = NYE.hforbruk.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { f, X, Y } = d;
            stjerne(d, 18, 32, 5, "rgb(255, 225, 120)");
            d.tekst(X(18), Y(18), `P = ${lysTekst(p)} W`, "center", f.blekk, 12);
            if (u > 0) for (let i = 0; i < 4; i++) {
              const v = (i / 4) * 2 * Math.PI + u * 3, rr = 14 * (1 - ((u * 4 + i * 0.25) % 1));
              kjerne(d, 18 + rr * Math.cos(v), 32 + rr * Math.sin(v), 1, 0, 1.2);
            }
            if (u > 0) d.tekst(X(68), Y(34), `${vit(ms)} kg hydrogen hvert sekund`, "center", f.f1, 14);
            if (u >= 1) d.tekst(X(68), Y(42), `Det blir ${vit((ms * 4.002603) / (4 * MH))} kg helium`, "center", f.dempet, 12);
            logmaaler(d, { x0: 20, x1: 92, y: 8, svar: ms, fasit, u, fmt: (v) => `${vit(v)} kg` });
          },
        };
      },
      utfall(p, ms) {
        const fasit = NYE.hforbruk.fasit(p);
        if (TREFF.avvik(ms, fasit) <= 0.005) return `Riktig. Stjerna bruker ${vit(fasit)} kg hydrogen hvert sekund.`;
        if (TREFF.avvik(ms * 4, fasit) <= 0.02) return `Stjerna bruker ${vit(fasit)} kg hydrogen per sekund. Husk at hver reaksjon bruker fire hydrogenkjerner.`;
        return `Stjerna bruker ${vit(fasit)} kg hydrogen hvert sekund, ikke ${vit(ms)} kg.`;
      },
    },
    bindingsenergi: {
      navn: "Bindingsenergien",
      gen: (r) => ({ i: r.heltall(0, KJ.length - 1) }),
      fasit: (p) => bindPer(KJ[p.i]),
      symbol: "E/A", enhet: "MeV",
      tekst: (p) => { const [navn, Z, A, m] = KJ[p.i]; return `Atommassen til ${navn} er ${masse(m)}. Kjernen har ${Z} ${Z === 1 ? "proton" : "protoner"} og ${A - Z} ${A - Z === 1 ? "nøytron" : "nøytroner"}. Hva er bindingsenergien per nukleon? Bruk m(¹H) = 1,007825 u og m<sub>n</sub> = 1,008665 u.`; },
      losning: (p) => {
        const [navn, Z, A, m] = KJ[p.i], dm = Z * 1.007825 + (A - Z) * 1.008665 - m;
        return ["Massedefekten er Δm = Z·m(¹H) + N·m<sub>n</sub> − m<sub>atom</sub>. Bindingsenergien er Δm·c². Del på antallet nukleoner A.",
          `Δm = ${Z} · 1,007825 u + ${A - Z} · 1,008665 u − ${masse(m)} = ${masse(dm)}`,
          `E<sub>b</sub> = ${vit(dm * U)} kg · (3,00 · 10⁸ m/s)² = ${vit(dm * U * CL * CL)} J = ${t3((dm * U * CL * CL) / MEV)} MeV`,
          `Per nukleon: ${t3((dm * U * CL * CL) / MEV)} MeV / ${A} = ${t3(NYE.bindingsenergi.fasit(p))} MeV for ${navn}`];
      },
      scene(p, Es) {
        const fasit = NYE.bindingsenergi.fasit(p), [navn, Z, A] = KJ[p.i];
        const gx = (a) => 40 + (56 * a) / 240, gy = (e) => 10 + (34 * Math.min(e, 10)) / 10;
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { c, f, X, Y } = d;
            kjerne(d, 16, 30, Z, A - Z, A > 100 ? 11 : 7);
            d.tekst(X(16), Y(8), navn, "center", f.blekk, 14);
            c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(40), Y(46)); c.lineTo(X(40), Y(10)); c.lineTo(X(97), Y(10)); c.stroke();
            for (const e of [0, 2, 4, 6, 8, 10]) d.tekst(X(40) - 6, Y(gy(e)), `${e}`, "right", f.dempet, 11);
            for (const a of [0, 60, 120, 180, 240]) d.tekst(X(gx(a)), Y(10) + 12, `${a}`, "center", f.dempet, 11);
            d.tekst(X(68), Y(10) + 26, "nukleontall A", "center", f.dempet, 11);
            d.tekst(X(41), Y(49), "MeV per nukleon", "left", f.dempet, 11);
            KJ.forEach((kj, i) => { if (i === p.i) return; c.fillStyle = f.dempet; c.beginPath(); c.arc(X(gx(kj[2])), Y(gy(bindPer(kj))), 3, 0, 2 * Math.PI); c.fill(); });
            if (u > 0) {
              const e = Es * myk(u);
              c.fillStyle = f.f1; c.beginPath(); c.arc(X(gx(A)), Y(gy(e)), 5, 0, 2 * Math.PI); c.fill();
              d.tekst(X(gx(A)) + (A > 150 ? -10 : 10), Y(gy(e)) - 12, `${u >= 1 ? "ditt svar: " : ""}${t3(Es > 10 && u >= 1 ? Es : e)} MeV`, A > 150 ? "right" : "left", f.f1, 12);
            }
            if (u >= 1) {
              c.strokeStyle = f.f2; c.lineWidth = 2; c.beginPath(); c.arc(X(gx(A)), Y(gy(fasit)), 7, 0, 2 * Math.PI); c.stroke();
              d.tekst(X(gx(A)) + (A > 150 ? -10 : 10), Y(gy(fasit)) + 14, `riktig: ${t3(fasit)} MeV`, A > 150 ? "right" : "left", f.f2, 12);
            }
          },
        };
      },
      utfall(p, Es) {
        const fasit = NYE.bindingsenergi.fasit(p), [navn, , A] = KJ[p.i];
        if (TREFF.avvik(Es, fasit) <= 0.005) return `Riktig. ${navn} har ${t3(fasit)} MeV per nukleon.`;
        if (TREFF.avvik(Es, fasit * A) <= 0.02) return `Du har funnet bindingsenergien for hele kjernen. Del på ${A} nukleoner: ${t3(fasit)} MeV per nukleon.`;
        return `${navn} har ${t3(fasit)} MeV per nukleon, ikke ${t3(Es)} MeV.`;
      },
    },
  };
  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = def; }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.fusjon = { navn: "Fysikk 1: Fusjon og kjerneenergi", brett: ["reaksjon", "drivstoff", "kraftverk", "massetap", "hforbruk", "bindingsenergi"] };
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./figurer.js"));
