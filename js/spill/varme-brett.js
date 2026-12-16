// Perfekt temperatur (fysikklab.no/spill/perfekt-temperatur): brettene.
//
// Samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Fila legger brettene til i TREFF.TYPER
// og banen «varme» (Fysikk 1: Termofysikk) i TREFF.BANER. Eleven regner ut en masse, en tid eller et beløp,
// og figuren viser hva som skjer med svaret: termometeret stiger eller synker mot målet, isen smelter og så videre.
// Ingen brett spør etter en temperatur i °C, siden et prosentavvik på en celsiustemperatur ikke gir mening.
// Figurene bruker egne koordinater (0–100 bortover, 0–52 oppover), og tiden t går fra 0 til T i animasjonen.
// Startbildet er t = 0 og viser bare det som står i oppgaven.
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3, sif, grad } = TREFF;
  const T = 3;
  const C = 4180, LS = 334e3, CIS = 2100, CSTEIN = 840, HGASS = 46e6;   // som i oppgavetekstene
  const OMR = { x0: 0, x1: 100, y0: 0, y1: 52 };
  const GRENSE = TREFF.TREFFGRENSE;
  const fram = (t) => Math.min(1, Math.max(0, t / T));
  const myk = (u) => 1 - (1 - u) ** 3;
  // Mellomrom som tusenskille i tall fra 10 000 og oppover: 18590 → "18 590"
  const tusen = (x) => (Math.abs(x) >= 10000 ? String(x).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(x));
  const grader = (x) => `${k(x, 1)} °C`;
  const heltall = (x) => tusen(Math.round(x));

  // ------------------------------------------------------------ Tegning
  // Vann i et kar: lyseblått, med et rødt lag som blir sterkere jo varmere vannet er
  function vann(d, x0, y0, x1, y1, Tv) {
    const u = Math.min(1, Math.max(0, Tv / 90));
    rute(d, x0, y0, x1, y1, "rgba(110, 160, 230, 0.45)", false);
    if (u > 0) rute(d, x0, y0, x1, y1, `rgba(230, 90, 50, ${0.6 * u})`, false);
  }
  // Farge på en kran eller lignende: blå (kaldt) eller rød (varmt)
  const varmefarge = (Tv) => (Tv < 30 ? "rgb(90, 130, 210)" : "rgb(220, 95, 55)");
  // Loddrett termometer fra y0 til y1 med skala [min, maks], målfelt [lo, hi] og verdi
  function termometer(d, x, o) {
    const { c, f, X, Y, s } = d, y0 = o.y0 ?? 8, y1 = o.y1 ?? 46, w = Math.max(1.6 * s, 7), rb = w * 1.15;
    const yv = (v) => y0 + ((y1 - y0) * (Math.min(Math.max(v, o.min), o.maks) - o.min)) / (o.maks - o.min);
    if (o.lo !== undefined) { c.fillStyle = f.f2; c.globalAlpha = 0.25; c.fillRect(X(x) - w * 1.6, Y(yv(o.hi)), w * 3.2, Math.max(3, Y(yv(o.lo)) - Y(yv(o.hi)))); c.globalAlpha = 1; }
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(X(x) - w / 2, Y(y1) - 4, w, Y(y0) - Y(y1) + 4, w / 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(X(x), Y(y0) + rb * 0.6, rb, 0, 2 * Math.PI); c.fill(); c.stroke();
    c.fillStyle = f.f1;
    c.beginPath(); c.arc(X(x), Y(y0) + rb * 0.6, rb - 2.5, 0, 2 * Math.PI); c.fill();
    c.fillRect(X(x) - w / 2 + 2.5, Y(yv(o.verdi)), w - 5, Y(y0) - Y(yv(o.verdi)) + rb * 0.4);
    for (let v = Math.ceil(o.min / o.steg) * o.steg; v <= o.maks + 1e-9; v += o.steg) {
      c.strokeStyle = f.dempet; c.lineWidth = 1; c.beginPath(); c.moveTo(X(x) + w / 2, Y(yv(v))); c.lineTo(X(x) + w / 2 + 5, Y(yv(v))); c.stroke();
      d.tekst(X(x) + w / 2 + 8, Y(yv(v)), `${v}`, "left", f.dempet, 11);
    }
    if (o.mal !== undefined) {
      c.strokeStyle = f.f2; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(x) - w * 1.6, Y(yv(o.mal))); c.lineTo(X(x) - w / 2 - 1, Y(yv(o.mal))); c.stroke();
      d.tekst(X(x) - w * 1.6 - 5, Y(yv(o.mal)), o.malTekst || grader(o.mal), "right", f.f2, 12);
    }
    d.tekst(X(x), Y(y1) - 16, "°C", "center", f.dempet, 11);
    d.tekst(X(x), Y(y0) + rb * 0.6 + rb + 14, grader(o.verdi), "center", f.f1, 13);
  }
  function rute(d, x0, y0, x1, y1, fyll, strek) {
    const { c, f, X, Y } = d;
    if (fyll) { c.fillStyle = fyll; c.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); }
    if (strek !== false) { c.strokeStyle = strek || f.blekk; c.lineWidth = 2; c.strokeRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); }
  }
  function kar(d, x0, y0, x1, y1) {   // åpent kar: bunn og sider
    const { c, f, X, Y } = d;
    c.strokeStyle = f.blekk; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(x0), Y(y1)); c.lineTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y0)); c.lineTo(X(x1), Y(y1)); c.stroke();
  }

  // Snøsmelting: tilstanden etter at energien E er tilført m kg snø med temperaturen Ts
  function snotilstand(m, Ts, E) {
    const E1 = m * CIS * -Ts, E2 = m * LS, E3 = m * C * 100;
    if (E < E1) return { T: Ts + E / (m * CIS), smeltet: 0, fase: "is" };
    if (E < E1 + E2) return { T: 0, smeltet: (E - E1) / E2, fase: "smelter" };
    if (E < E1 + E2 + E3) return { T: (E - E1 - E2) / (m * C), smeltet: 1, fase: "vann" };
    return { T: 100, smeltet: 1, fase: "koker", rest: E - E1 - E2 - E3 };
  }
  // Brusen: sluttilstanden når mi kg is på 0 °C legges i mb kg brus med temperaturen T0
  function brustilstand(mb, T0, mi) {
    const Qb = mb * C * T0;
    if (mi * LS >= Qb) return { T: 0, rest: mi - Qb / LS };
    return { T: (Qb - mi * LS) / (C * (mb + mi)), rest: 0 };
  }

  // ------------------------------------------------------------ Brettene
  const BRUS = [0.33, 0.5, 1.5];

  const NYE = {
    badevann: {
      navn: "Badevannet",
      gen: (r) => {
        const p = { mk: r.heltall(30, 80), Tk: r.heltall(5, 15), Tv: r.heltall(50, 70), T: r.heltall(35, 42) };
        // Feilen «bytte om de to temperaturforskjellene» skal gi et annet svar
        const x = (p.T - p.Tk) / (p.Tv - p.T), mv = p.mk * x;
        return Math.abs(x * x - 1) >= 0.1 && mv >= 20 && p.mk + mv <= 250 ? p : null;
      },
      fasit: (p) => (p.mk * (p.T - p.Tk)) / (p.Tv - p.T),
      symbol: "m", enhet: "kg",
      tekst: (p) => `Du skal lage et bad. I badekaret er det allerede ${sif(p.mk)} kg kaldt vann med temperaturen ${grad(p.Tk)} °C. Varmtvannet fra tanken holder ${grad(p.Tv)} °C. Hvor mye varmtvann må du tappe i tillegg for at badet skal bli ${grad(p.T)} °C? Se bort fra varmeutveksling med badekaret og lufta.`,
      losning: (p) => ["Energien varmtvannet gir fra seg, er lik energien kaldtvannet tar opp: m<sub>v</sub>c(T<sub>v</sub> − T) = m<sub>k</sub>c(T − T<sub>k</sub>). Den spesifikke varmekapasiteten c faller bort.",
        `m<sub>v</sub> = m<sub>k</sub>(T − T<sub>k</sub>)/(T<sub>v</sub> − T) = ${sif(p.mk)} kg · (${sif(p.T)} − ${sif(p.Tk)}) °C / (${sif(p.Tv)} − ${sif(p.T)}) °C = ${t3(NYE.badevann.fasit(p))} kg`],
      scene(p, mv) {
        const Tf = (m) => (p.mk * p.Tk + m * p.Tv) / (p.mk + m), fasit = NYE.badevann.fasit(p), maks = Math.max(250, p.mk + mv);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), m = mv * myk(u), Tn = Tf(m), { X, Y, f } = d;
            const h = 6 + (26 * (p.mk + m)) / maks;
            vann(d, 10, 8, 60, 8 + h, Tn);
            kar(d, 10, 8, 60, 36);
            // Kranene: kaldt og varmt
            for (const [x, navn, Tk] of [[22, `${grad(p.Tk)} °C`, p.Tk], [48, `${grad(p.Tv)} °C`, p.Tv]]) {
              d.linje(x, 44, x, 40); rute(d, x - 3, 44, x + 3, 46, varmefarge(Tk), f.blekk);
              d.tekst(X(x), Y(48.5), navn, "center", f.dempet, 12);
            }
            if (u > 0 && u < 1) { d.c.strokeStyle = varmefarge(p.Tv); d.c.lineWidth = 4; d.c.beginPath(); d.c.moveTo(X(48), Y(40)); d.c.lineTo(X(48), Y(8 + h)); d.c.stroke(); }
            d.tekst(X(35), Y(4), u > 0 ? `${sif(p.mk)} kg kaldt + ${t3(m)} kg varmt` : `${sif(p.mk)} kg kaldt vann`, "center", f.blekk, 12);
            termometer(d, 82, { min: 0, maks: 80, steg: 10, verdi: Tn, mal: p.T, lo: Tf(fasit * (1 - GRENSE)), hi: Tf(fasit * (1 + GRENSE)) });
          },
        };
      },
      utfall(p, mv) {
        const Tf = (p.mk * p.Tk + mv * p.Tv) / (p.mk + mv);
        if (TREFF.avvik(mv, NYE.badevann.fasit(p)) <= 0.005) return `Badet ble ${grad(p.T)} °C, akkurat passe.`;
        return `Badet ble ${grader(Tf)}. Målet var ${grad(p.T)} °C.`;
      },
    },
    brus: {
      navn: "Brusen",
      gen: (r) => ({ m: BRUS[r.heltall(0, 2)], T0: r.heltall(15, 30), T: r.heltall(5, 8) }),
      fasit: (p) => (1000 * p.m * C * (p.T0 - p.T)) / (LS + C * p.T),
      symbol: "m", enhet: "g",
      tekst: (p) => `Du har ${sif(p.m)} kg brus med temperaturen ${grad(p.T0)} °C. Du vil kjøle den til ${grad(p.T)} °C ved å legge i isbiter som holder 0 °C. Hvor mye is trenger du? Brusen har samme spesifikke varmekapasitet som vann, 4,18 kJ/(kg·K), og smeltevarmen til is er 334 kJ/kg. Se bort fra varmeutveksling med glasset og lufta.`,
      losning: (p) => {
        const Q = p.m * C * (p.T0 - p.T);
        return ["Energien brusen gir fra seg, går til å smelte isen og deretter til å varme smeltevannet fra 0 °C til sluttemperaturen: m<sub>b</sub>c(T₀ − T) = m<sub>is</sub>L<sub>s</sub> + m<sub>is</sub>c(T − 0 °C).",
          `Brusen gir fra seg Q = ${t3(p.m)} kg · 4180 J/(kg·K) · ${p.T0 - p.T} K = ${t3(Q / 1000)} kJ`,
          `m<sub>is</sub> = Q / (L<sub>s</sub> + cT) = ${t3(Q / 1000)} kJ / (334 kJ/kg + 4,18 kJ/(kg·K) · ${sif(p.T)} K) = ${t3(NYE.brus.fasit(p) / 1000)} kg = ${t3(NYE.brus.fasit(p))} g`];
      },
      scene(p, mig) {
        const mi = mig / 1000, slutt = brustilstand(p.m, p.T0, mi), fasit = NYE.brus.fasit(p) / 1000;
        const Tav = (x) => brustilstand(p.m, p.T0, x).T;
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0, v = myk(Math.min(1, u / 0.85)), { c, f, X, Y } = d;
            const Tn = paa ? p.T0 + (slutt.T - p.T0) * v : p.T0, isIgjen = paa ? mi + (slutt.rest - mi) * v : 0;
            // Glasset
            vann(d, 28, 8, 52, 34, Tn);
            c.strokeStyle = f.blekk; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(26), Y(42)); c.lineTo(X(28), Y(8)); c.lineTo(X(52), Y(8)); c.lineTo(X(54), Y(42)); c.stroke();
            // Isbitene: antallet og størrelsen følger massen som er igjen
            if (paa && isIgjen > 1e-5) {
              const n = Math.min(12, Math.max(1, Math.round((mi / (p.m * 0.06)) * 3))), a = Math.max(1.2, 4.2 * Math.cbrt(isIgjen / mi));
              for (let i = 0; i < n; i++) {
                const x = 31 + ((i * 7.3) % 18), y = 30 - Math.floor(i / 3) * 5.5 + (i % 2) * 1.5;
                c.fillStyle = "rgba(225, 240, 255, 0.9)"; c.strokeStyle = f.dempet; c.lineWidth = 1;
                c.fillRect(X(x), Y(y + a), d.s * a, d.s * a); c.strokeRect(X(x), Y(y + a), d.s * a, d.s * a);
              }
            }
            d.tekst(X(40), Y(4), paa ? `is: ${t3(mig)} g` : `${sif(p.m)} kg brus`, "center", f.blekk, 12);
            termometer(d, 76, { min: -5, maks: 35, steg: 5, verdi: Tn, mal: p.T, lo: Tav(fasit * (1 + GRENSE)), hi: Tav(fasit * (1 - GRENSE)) });
          },
        };
      },
      utfall(p, mig) {
        const s = brustilstand(p.m, p.T0, mig / 1000);
        if (TREFF.avvik(mig, NYE.brus.fasit(p)) <= 0.005) return `Isen smeltet, og brusen ble ${grad(p.T)} °C, akkurat som planlagt.`;
        if (s.rest > 0) return `Brusen ble 0 °C, og ${t3(s.rest * 1000)} g is ble ikke smeltet. Målet var ${grad(p.T)} °C.`;
        return `All isen smeltet, og brusen ble ${grader(s.T)}. Målet var ${grad(p.T)} °C.`;
      },
    },
    vannkoker: {
      navn: "Vannkokeren",
      gen: (r) => ({ m: r.tall(0.5, 1.7, 1), T0: r.heltall(5, 20), P: r.heltall(1800, 3000, 200), eta: r.heltall(75, 95) }),
      fasit: (p) => (p.m * C * (100 - p.T0)) / ((p.eta / 100) * p.P),
      symbol: "t", enhet: "s",
      tekst: (p) => `En vannkoker med effekten ${sif(p.P)} W og virkningsgraden ${sif(p.eta)} % skal varme ${sif(p.m)} kg vann fra ${grad(p.T0)} °C til kokepunktet, 100 °C. Hvor lang tid tar det? Vann har spesifikk varmekapasitet 4,18 kJ/(kg·K).`,
      losning: (p) => {
        const Q = p.m * C * (100 - p.T0);
        return ["Vannet trenger energien Q = mcΔT. Bare en del av den elektriske energien går til vannet: Q = ηPt, så t = Q/(ηP).",
          `Q = ${sif(p.m)} kg · 4180 J/(kg·K) · ${100 - p.T0} K = ${t3(Q / 1000)} kJ`,
          `t = Q/(ηP) = ${t3(Q)} J / (${k(p.eta / 100, 2)} · ${sif(p.P)} W) = ${t3(NYE.vannkoker.fasit(p))} s`];
      },
      scene(p, ts) {
        const Tav = (x) => Math.min(100, p.T0 + ((p.eta / 100) * p.P * x) / (p.m * C)), fasit = NYE.vannkoker.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), tn = ts * u, Tn = Tav(tn), { c, f, X, Y } = d;
            // Kokeren
            vann(d, 22, 8, 48, 26, Tn);
            c.strokeStyle = f.blekk; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(22), Y(38)); c.lineTo(X(20), Y(8)); c.lineTo(X(50), Y(8)); c.lineTo(X(48), Y(38)); c.closePath(); c.stroke();
            c.beginPath(); c.moveTo(X(48), Y(30)); c.lineTo(X(56), Y(36)); c.stroke();
            c.beginPath(); c.moveTo(X(20), Y(32)); c.quadraticCurveTo(X(12), Y(26), X(20), Y(16)); c.stroke();
            if (Tn >= 99.95) {   // bobler og damp
              c.fillStyle = f.flate; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(X(25 + ((i * 7) % 21)), Y(10 + ((i * 5 + t * 30) % 15)), 3, 0, 2 * Math.PI); c.fill(); }
              c.strokeStyle = f.dempet; c.lineWidth = 1.5; for (const dx of [0, 3]) { c.beginPath(); c.moveTo(X(57 + dx), Y(37)); c.quadraticCurveTo(X(60 + dx), Y(42), X(57 + dx), Y(47)); c.stroke(); }
            }
            d.tekst(X(35), Y(44), `${sif(p.P)} W · ${sif(p.eta)} %`, "center", f.blekk, 12);
            d.tekst(X(35), Y(3), u > 0 ? `t = ${k(tn)} s` : "t = 0 s", "center", f.f1, 14);
            termometer(d, 80, { min: 0, maks: 110, steg: 20, verdi: Tn, mal: 100, malTekst: "koker", lo: Tav(fasit * (1 - GRENSE)), hi: 100 });
          },
        };
      },
      utfall(p, ts) {
        const fasit = NYE.vannkoker.fasit(p), Tn = Math.min(100, p.T0 + ((p.eta / 100) * p.P * ts) / (p.m * C));
        if (TREFF.avvik(ts, fasit) <= GRENSE) return "Vannet begynte å koke akkurat da tiden var ute.";
        if (ts < fasit) return `Etter ${k(ts)} s var vannet ${grader(Tn)}. Det kokte ikke ennå.`;
        return `Vannet kokte ${k(ts - fasit)} s før tiden din var ute.`;
      },
    },
    sauna: {
      navn: "Saunaovnen",
      gen: (r) => ({ m: r.heltall(10, 40), T0: r.heltall(15, 25), T1: r.heltall(150, 350, 10), P: r.tall(4.5, 9, 1) }),
      fasit: (p) => (p.m * CSTEIN * (p.T1 - p.T0)) / (p.P * 1000) / 60,
      symbol: "t", enhet: "min",
      tekst: (p) => `Steinene i en saunaovn har massen ${sif(p.m)} kg og spesifikk varmekapasitet 0,840 kJ/(kg·K). Ovnen har effekten ${sif(p.P)} kW. Hvor mange minutter tar det å varme steinene fra ${grad(p.T0)} °C til ${grad(p.T1)} °C? Regn med at all energien går til steinene.`,
      losning: (p) => {
        const Q = p.m * CSTEIN * (p.T1 - p.T0);
        return ["Steinene trenger energien Q = mcΔT, og ovnen gir Q = Pt. Da er t = Q/P. Husk å regne om fra sekunder til minutter.",
          `Q = ${sif(p.m)} kg · 840 J/(kg·K) · ${p.T1 - p.T0} K = ${t3(Q / 1e6)} MJ`,
          `t = Q/P = ${t3(Q)} J / ${k(p.P * 1000)} W = ${t3(Q / (p.P * 1000))} s = ${t3(NYE.sauna.fasit(p))} min`];
      },
      scene(p, tm) {
        const Tav = (x) => p.T0 + (p.P * 1000 * x * 60) / (p.m * CSTEIN), fasit = NYE.sauna.fasit(p), maks = Math.ceil((1.5 * p.T1) / 100) * 100;
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), tn = tm * myk(u), Tn = Tav(tn), { c, f, X, Y, s } = d;
            rute(d, 18, 6, 52, 22, f.flate, f.blekk);
            for (let i = 0; i < 4; i++) { c.strokeStyle = f.dempet; c.lineWidth = 1; c.beginPath(); c.moveTo(X(21 + 8.5 * i), Y(9)); c.lineTo(X(26 + 8.5 * i), Y(9)); c.stroke(); }
            // Steinene: grå når de er kalde, glødende når de er varme
            const glod = Math.min(1, Math.max(0, (Tn - 60) / 400));
            for (let i = 0; i < 11; i++) {
              const x = 22 + ((i * 6.1) % 27), y = 25 + Math.floor(i / 4) * 4 + (i % 2) * 0.8, r = Math.max(2.3 * s, 7);
              c.fillStyle = `rgb(${Math.round(120 + 135 * glod)}, ${Math.round(120 - 20 * glod)}, ${Math.round(120 - 80 * glod)})`; c.strokeStyle = f.blekk; c.lineWidth = 1;
              c.beginPath(); c.ellipse(X(x), Y(y), r, r * 0.75, 0, 0, 2 * Math.PI); c.fill(); c.stroke();
            }
            d.tekst(X(35), Y(3), u > 0 ? `t = ${k(tn, 1)} min` : "t = 0 min", "center", f.f1, 14);
            d.tekst(X(35), Y(44), `${sif(p.m)} kg stein · ${sif(p.P)} kW`, "center", f.blekk, 12);
            termometer(d, 80, { min: 0, maks, steg: maks > 400 ? 100 : 50, verdi: Tn, mal: p.T1, lo: Tav(fasit * (1 - GRENSE)), hi: Tav(fasit * (1 + GRENSE)) });
          },
        };
      },
      utfall(p, tm) {
        const Tn = p.T0 + (p.P * 1000 * tm * 60) / (p.m * CSTEIN);
        if (TREFF.avvik(tm, NYE.sauna.fasit(p)) <= 0.005) return `Etter ${t3(tm)} min var steinene ${grad(p.T1)} °C.`;
        return `Etter ${t3(tm)} min var steinene ${k(Tn)} °C. Målet var ${grad(p.T1)} °C.`;
      },
    },
    snosmelting: {
      navn: "Snøsmelting på tur",
      gen: (r) => ({ m: r.tall(0.5, 3, 1), Ts: -r.heltall(20, 35), eta: r.heltall(30, 60) }),
      fasit: (p) => (1000 * p.m * (CIS * -p.Ts + LS + C * 100)) / ((p.eta / 100) * HGASS),
      symbol: "m", enhet: "g",
      tekst: (p) => `På vintertur skal du smelte ${sif(p.m)} kg snø med temperaturen ${grad(p.Ts)} °C og varme vannet til det koker, ved 100 °C. Gassen i brenneren har brennverdi 46,0 MJ/kg, og ${sif(p.eta)} % av energien går til snøen og vannet. Hvor mye gass går med? Bruk c<sub>is</sub> = 2,10 kJ/(kg·K), smeltevarmen 334 kJ/kg og c<sub>vann</sub> = 4,18 kJ/(kg·K).`,
      losning: (p) => {
        const Q1 = p.m * CIS * -p.Ts, Q2 = p.m * LS, Q3 = p.m * C * 100, Q = Q1 + Q2 + Q3;
        return ["Del opp i tre trinn: varm snøen til 0 °C, smelt den, og varm vannet til 100 °C. Legg sammen, og husk at bare en del av energien fra gassen kommer fram.",
          `Varme snøen: Q₁ = ${sif(p.m)} kg · 2,10 kJ/(kg·K) · ${-p.Ts} K = ${t3(Q1 / 1000)} kJ`,
          `Smelte: Q₂ = ${sif(p.m)} kg · 334 kJ/kg = ${t3(Q2 / 1000)} kJ`,
          `Varme vannet: Q₃ = ${sif(p.m)} kg · 4,18 kJ/(kg·K) · 100 K = ${t3(Q3 / 1000)} kJ`,
          `Til sammen Q = ${t3(Q / 1000)} kJ. Gassen må gi Q/η = ${t3(Q / (p.eta / 100) / 1e6)} MJ.`,
          `m<sub>gass</sub> = ${t3(Q / (p.eta / 100) / 1e6)} MJ / 46,0 MJ/kg = ${t3(NYE.snosmelting.fasit(p) / 1000)} kg = ${t3(NYE.snosmelting.fasit(p))} g`];
      },
      scene(p, mg) {
        const Etot = (x) => (x / 1000) * HGASS * (p.eta / 100), fasit = NYE.snosmelting.fasit(p);
        const Ebehov = p.m * (CIS * -p.Ts + LS + C * 100), slutt = Math.min(Etot(mg), Ebehov);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), E = slutt * myk(u), st = snotilstand(p.m, p.Ts, E), { c, f, X, Y } = d;
            const brukt = u > 0 ? (E / Etot(mg)) : 0;
            // Kjelen med snø (hvitt) og vann (farget)
            const hv = 4 + 10 * st.smeltet, hs = 18 * (1 - st.smeltet);
            vann(d, 20, 14, 46, 14 + hv, Math.max(st.T, 0));
            if (hs > 0.2) rute(d, 20, 14 + hv, 46, 14 + hv + hs, "rgba(235, 242, 250, 0.95)", false);
            kar(d, 20, 14, 46, 38);
            if (st.fase === "koker") { c.fillStyle = f.flate; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(X(23 + ((i * 7) % 20)), Y(15 + ((i * 3 + t * 20) % hv)), 2.5, 0, 2 * Math.PI); c.fill(); } }
            // Brenneren og gassboksen
            const flamme = u > 0 && u < 1 ? 1 : 0;
            c.fillStyle = flamme ? "rgba(70, 120, 255, 0.85)" : f.rute; c.beginPath(); c.moveTo(X(28), Y(13)); c.lineTo(X(33), Y(8)); c.lineTo(X(38), Y(13)); c.fill();
            rute(d, 26, 2, 40, 8, f.flate, f.blekk);
            rute(d, 4, 2, 14, 22, f.flate, f.blekk);
            const fyll = u > 0 ? 1 - brukt : 1;
            rute(d, 5, 2.5, 13, 2.5 + 19 * fyll, f.f2, false);
            d.tekst(X(9), Y(25), u > 0 ? `${t3(mg)} g gass` : "? g gass", "center", u > 0 ? f.f1 : f.blekk, 12);
            d.tekst(X(33), Y(44), `${sif(p.m)} kg snø · ${sif(p.eta)} %`, "center", f.blekk, 12);
            termometer(d, 80, { min: -30, maks: 110, steg: 20, verdi: st.T, mal: 100, malTekst: "koker" });
          },
        };
      },
      utfall(p, mg) {
        const fasit = NYE.snosmelting.fasit(p), E = (mg / 1000) * HGASS * (p.eta / 100), st = snotilstand(p.m, p.Ts, E);
        if (TREFF.avvik(mg, fasit) <= GRENSE) return "Vannet begynte å koke akkurat da gassen tok slutt.";
        if (st.fase === "koker") return `Vannet kokte, og ${t3(mg - fasit, 2)} g gass ble til overs.`;
        if (st.fase === "vann") return `Gassen tok slutt da vannet var ${grader(st.T)}. Det kokte ikke.`;
        if (st.fase === "smelter") return `Gassen tok slutt da ${k(100 * st.smeltet)} % av snøen var smeltet.`;
        return `Gassen tok slutt før snøen begynte å smelte. Snøen ble ${grader(st.T)}.`;
      },
    },
    varmepumpe: {
      navn: "Varmepumpa",
      gen: (r) => ({ Q: r.heltall(10000, 25000, 500), COP: r.tall(2.5, 4.5, 1), pris: r.tall(0.8, 2.5, 2) }),
      fasit: (p) => p.Q * (1 - 1 / p.COP) * p.pris,
      symbol: "Sparing", enhet: "kr",
      tekst: (p) => `Et hus trenger ${tusen(p.Q)} kWh varme i året. I dag kommer all varmen fra panelovner. Familien vurderer en varmepumpe med effektfaktor ${sif(p.COP)}. Det betyr at den gir ${sif(p.COP)} kWh varme for hver kWh strøm den bruker. Strømprisen er ${sif(p.pris)} kr/kWh. Hvor mye sparer familien på strøm i året med varmepumpa?`,
      losning: (p) => {
        const W = p.Q / p.COP;
        return ["Panelovnene gjør all strømmen om til varme, så de bruker like mye strøm som varmebehovet. Varmepumpa bruker strømmen W = Q/effektfaktor og henter resten fra uteluften (termofysikkens 1. lov: Q = W + Q<sub>ute</sub>).",
          `Strøm med varmepumpe: W = ${tusen(p.Q)} kWh / ${sif(p.COP)} = ${heltall(W)} kWh`,
          `Spart strøm: ${tusen(p.Q)} kWh − ${heltall(W)} kWh = ${heltall(p.Q - W)} kWh`,
          `Sparing: ${heltall(p.Q - W)} kWh · ${sif(p.pris)} kr/kWh = ${heltall(NYE.varmepumpe.fasit(p))} kr`];
      },
      scene(p, kr) {
        const W = p.Q / p.COP, fasit = NYE.varmepumpe.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0, v = myk(Math.min(1, u / 0.6)), { c, f, X, Y } = d;
            const sk = (x) => (36 * x) / p.Q, bar = (y, lengde, farge, tekst, verdi) => {
              rute(d, 28, y - 2.2, 28 + lengde, y + 2.2, farge, false);
              d.tekst(X(27), Y(y), tekst, "right", f.blekk, 12);
              if (verdi) d.tekst(X(28 + lengde) + 6, Y(y), verdi, "left", f.dempet, 12);
            };
            d.tekst(X(4), Y(49), "Strøm i året", "left", f.blekk, 13);
            bar(42, sk(p.Q), f.f1, "Panelovner", `${tusen(p.Q)} kWh`);
            if (paa) {
              bar(34, sk(W) * v, f.f2, "Varmepumpe", `${heltall(W)} kWh strøm`);
              c.globalAlpha = 0.3; rute(d, 28 + sk(W), 31.8, 28 + sk(W) + sk(p.Q - W) * v, 36.2, f.f2, false); c.globalAlpha = 1;
              if (v > 0.99) d.tekst(X(28 + sk(W) + sk(p.Q - W) / 2), Y(29), "+ fra uteluften", "center", f.dempet, 11);
            } else bar(34, 0, f.f2, "Varmepumpe", "? kWh strøm");
            void c;
            if (paa) {
              const maks = Math.max(1.5 * fasit, 1.1 * kr);
              const xv = (x) => 28 + (60 * Math.min(x, maks)) / maks;
              d.tekst(X(27), Y(14), "Sparing", "right", f.blekk, 12);
              d.c.strokeStyle = f.dempet; d.c.lineWidth = 1.5; d.c.beginPath(); d.c.moveTo(X(28), Y(14)); d.c.lineTo(X(88), Y(14)); d.c.stroke();
              d.c.fillStyle = f.f2; d.c.globalAlpha = 0.25; d.c.fillRect(X(xv(fasit * (1 - GRENSE))), Y(14) - 7, X(xv(fasit * (1 + GRENSE))) - X(xv(fasit * (1 - GRENSE))), 14); d.c.globalAlpha = 1;
              d.tekst(X(xv(fasit)), Y(14) + 16, `riktig: ${tusen(Math.round(fasit))} kr`, "center", f.f2, 11);
              const px = X(xv(kr * v));
              d.c.fillStyle = f.f1; d.c.beginPath(); d.c.moveTo(px, Y(14) - 8); d.c.lineTo(px - 6, Y(14) - 18); d.c.lineTo(px + 6, Y(14) - 18); d.c.closePath(); d.c.fill();
              d.tekst(px, Y(14) - 27, `ditt svar: ${tusen(Math.round(kr))} kr`, "center", f.f1, 11);
            }
          },
        };
      },
      utfall(p, kr) {
        const W = p.Q / p.COP;
        if (TREFF.avvik(kr, NYE.varmepumpe.fasit(p)) <= 0.005) return `Riktig regnet. Varmepumpa bruker ${heltall(W)} kWh strøm og henter ${heltall(p.Q - W)} kWh fra uteluften.`;
        return `Varmepumpa bruker ${heltall(W)} kWh strøm i året og henter ${heltall(p.Q - W)} kWh fra uteluften.`;
      },
    },
  };
  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = def; }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.varme = { navn: "Fysikk 1: Termofysikk", brett: ["badevann", "brus", "vannkoker", "sauna", "snosmelting", "varmepumpe"] };
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js"));
