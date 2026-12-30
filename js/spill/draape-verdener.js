// Siste dråpe: verdenene i kapittel 3 (Fyret) og 4 (Signalet), uten tegning. Kjøres også i Node av bygg/tester/draape-verdener.mjs.
//
// Brettene her har en mekanisme (mek) i tillegg til skipet: en heis, et varmeskjold, en kjelke, en lås som åpnes med lys, et hjul, en loop eller en simulator.
// Tallene trekkes på nytt til hvert forsøk (trekk), så det lønner seg å regne og ikke å prøve seg fram. Målingene eleven får, står i bane.tall.
//
// Hver mekanisme i MEK har noen av disse funksjonene. b er brettet, s er skipet og s.m er tilstanden til mekanismen:
//   trekk(b, velg, vid)  nye tall. velg(a, b, steg) gir et tilfeldig tall. vid er regneprøven, som har større sprik i tallene
//   ny(b, s)             tilstanden ved start
//   sett(b, s, type, verdi, valg)  starter et program av en ny type. Gir true når den har tatt seg av det
//   hindring(b, s, type, verdi)    hvorfor programmet ikke kan startes nå, eller ""
//   steg(b, s, styring)  før skipet flyttes. Gir true når mekanismen tok hele steget selv
//   etter(b, s)          etter at skipet er flyttet
//   resultat(b, s)       de to siste stjernene: [{ navn, verdi, krav, ok, del }], der del er hvor stor del av kravet som er brukt (høyst 1 når det holder)
//   gasskrav(b, s)       kravet til drivstoff, når en av stjernene gjelder det: { maks, vis }. maks er sekunder med gass. vis er false så lenge kravet ville røpet svaret.
//   krefter(b, s)        pilene i pausen, [navn, x, y] i newton, der de ikke er de vanlige
//   rader, hud, sier, svar, graf   det som vises i panelet, øverst på skjermen, som beskjed, etter et STRAKS-program og etter forsøket
(function () {
  "use strict";
  const h = 6.63e-34, c = 3.0e8, e = 1.6e-19, SIGMA = 5.67e-8, WIEN = 2.9e-3, RAD = Math.PI / 180;
  const k = (x, n = 1) => (x.toFixed(n) === "-" + (0).toFixed(n) ? (0).toFixed(n) : x.toFixed(n)).replace(".", ",").replace("-", "−");
  const OPP = "⁰¹²³⁴⁵⁶⁷⁸⁹", pot = (x, sif = 3) => { const n = Math.floor(Math.log10(x) + 1e-12); return `${k(x / 10 ** n, sif - 1)} · 10${String(n).replace("-", "⁻").replace(/\d/g, (d) => OPP[d])}`; };
  const fra0 = (x) => Math.max(0, x);
  // Løsrivningsarbeid i eV, de samme verdiene som i formelsamlingen
  const METALL = { cesium: 1.95, rubidium: 2.26, kalium: 2.29, natrium: 2.75, kalsium: 2.87, magnesium: 3.66 };

  function utvid(D, H) {
    const { SKIP, DT, TYNGDEPUNKT } = D, A0 = SKIP.F / SKIP.m;
    const lande = (s) => { Object.assign(s, { status: "landet", gass: false }); if (s.program) H.ferdig(s); };
    const kry = (b, l) => { if (!b.prove) b.krystaller = l; };   // der stedet følger med tallene. Regneprøvene har ingen krystaller.
    const logg = (m, x, y, hver) => { if (!m.logg.length || Math.abs(x - m.logg[m.logg.length - 1][0]) >= hver) m.logg.push([x, y]); };

    // ---------- Kraftstasjonen: elektriske kretser ----------
    // Motoren i heisen trekker en strøm som følger lasta. Derfor er strømmen gitt, og resistansen i kretsen bestemmer hvor mye effekt som blir igjen til løftet.
    const NODFART = 0.7, HEIS = { h: 42, maks: 1.5, port: 24, x: [57, 63] };
    const heisfart = (q, R) => (q.E * q.I - (q.Ri + q.Rm + R) * q.I ** 2) / (q.M * q.g);
    const motstandVed = (q, v) => (q.E * q.I - q.M * q.g * v) / q.I ** 2 - q.Ri - q.Rm;
    const spenningLys = (q) => (q.E - q.Ri * q.I) / (1 + q.Ri / q.RL), plattformfart = (q, R) => (spenningLys(q) * q.I - (q.Rm + R) * q.I ** 2) / (q.M * q.g);
    // Heisen og plattforma går med jevn fart. Går det for fort, slår nødbremsen inn, og er det for lite effekt, tar en svak nødmotor over.
    function startHeis(m, v, maks, R, t) { m.R = R; m.fase = "gaar"; m.t0 = t; m.v0 = v; m.nod = v > maks * 1.005 ? "brems" : v <= 0.05 ? "svak" : ""; m.v = m.nod === "svak" ? NODFART : v; m.stopp = 0; }
    function flyttHeis(m, til) {
      if (m.fase !== "gaar") return; if (m.nod === "brems" && !m.bremset) { m.gatt = (m.gatt || 0) + DT; if (m.gatt > 0.8) { m.bremset = true; m.stopp = 3; m.v = 0; } }
      if (m.stopp > 0) { m.stopp -= DT; if (m.stopp <= 0) m.v = NODFART; return; }
      m.y += m.v * DT; if (m.y >= til - 1e-9) { m.y = til; m.v = 0; m.fase = "oppe"; }
    }
    const heis = {
      svar: ["heis"], fast: (b) => b.tall.Rlaan, tempo: (b, s) => (s.m.fase === "gaar" || s.m.hand > 0 ? 4 : 1), vindu: (q) => [motstandVed(q, HEIS.maks), motstandVed(q, q.v)], ende: 1,
      trekk(b, velg, vid) {
        for (;;) {
          const q = vid ? { E: velg(260, 480, 10), Ri: velg(0.8, 2, 0.1), Rm: velg(1.2, 3, 0.1), I: velg(12, 24, 0.5), M: velg(1300, 2600, 50), T: velg(28.5, 32, 0.1) } : { E: velg(340, 440, 10), Ri: velg(0.8, 1.5, 0.1), Rm: velg(1.5, 2.6, 0.1), I: velg(16, 20, 0.5), M: velg(1600, 2100, 50), T: velg(29.6, 32, 0.1) };
          q.g = b.g; q.h = HEIS.h; const v = q.h / q.T, R = q.E / q.I - q.Ri - q.Rm - (q.M * q.g * v) / q.I ** 2; q.v = v; if (R < 2.5 || R > 14 || v > 1.45 || q.h / heisfart(q, R + q.Ri) < q.T * 1.025) continue;
          q.Rlaan = Math.round((R + 2.5) * 2) / 2; if (heisfart(q, q.Rlaan) < 0.4) continue; return q;
        }
      },
      ny(b, s) { s.y = -HEIS.h; s.m = { fase: "venter", y: -HEIS.h, v: 0, port: 1, logg: [], hand: 0 }; },
      sett(b, s, type, verdi) { if (type !== "heis") return false; startHeis(s.m, heisfart(b.tall, verdi), HEIS.maks, verdi, s.t); s.program = { type, verdi, fase: "gaar" }; return true; },
      hindring(b, s, type) { return type === "heis" ? (s.m.fase === "venter" ? "" : "Heisen har alt gått.") : s.m.fase === "oppe" ? null : "Dråpen er låst fast på heisen til den er oppe. Velg resistansen først."; },
      steg(b, s) {
        const m = s.m, q = b.tall;
        if (m.fase === "oppe") { if (m.hand > 0) m.hand -= DT; else m.port = Math.min(1, m.port + DT / 1.2); if (s.program?.type !== "heis") return false; s.t += DT; if (m.port >= 1) H.ferdig(s); return true; }   // neste steg i planen venter til porten er åpen
        s.t += DT; s.gass = false; if (m.fase !== "gaar") return true;
        const t = s.t - m.t0; flyttHeis(m, 0); s.y = m.y; m.port = fra0(1 - t / q.T); logg(m, t, m.y + q.h, 0.5);
        if (m.fase === "oppe") { m.tid = t; m.logg.push([t, q.h]); m.rakk = t <= q.T * 1.01; m.hand = m.rakk ? 0 : 8; if (b.prove) lande(s); }
        return true;
      },
      etter(b, s) { const m = s.m; if (m.port < 1 && s.status === "flyr" && D.punkter(s).some(([x, y]) => x > HEIS.x[0] && x < HEIS.x[1] && y > HEIS.port * m.port)) { s.nedslag = {}; H.krasj(s, "portheis"); } },
      gasskrav: (b) => (b.prove ? null : { maks: b.gassmaks, vis: true }),
      resultat(b, s) {
        const m = s.m, q = b.tall, tid = { navn: "Heisen", verdi: `${k(m.tid, 1)} s`, krav: `høyst ${k(q.T, 1)} s`, ok: m.rakk && !b.laant, del: m.tid / (q.T * 1.01) };
        return [b.prove ? { navn: "Farten til heisen", verdi: `${k(m.v0, 2)} m/s`, krav: `høyst ${k(HEIS.maks, 2)} m/s`, ok: m.nod !== "brems", del: m.v0 / HEIS.maks } : { navn: "Drivstoff", verdi: `${k(s.brukt, 2)} s`, krav: `høyst ${k(b.gassmaks, 2)} s`, ok: s.brukt <= b.gassmaks, del: s.brukt / b.gassmaks }, tid];
      },
      rader(b, s) { const q = b.tall; return s.m.fase === "oppe" ? null : [["Spenning i batteriet, ε", `${q.E} V`], ["Indre resistans, R<sub>i</sub>", `${k(q.Ri)} Ω`], ["Resistans i motoren, R<sub>m</sub>", `${k(q.Rm)} Ω`], ["Strøm når heisen går, I", `${k(q.I)} A`], ["Masse til heis og skip, m", `${q.M} kg`], ["Tyngdeakselerasjon, g", `${k(q.g, 2)} m/s²`], ["Høyden opp, h", `${k(q.h)} m`], ["Porten stenger etter", `${k(q.T)} s`], ["Største fart", `${k(HEIS.maks, 2)} m/s`]]; },
      hud(b, s) { const m = s.m, q = b.tall; return m.fase === "oppe" ? null : [["Heisen", `${k(m.v, 2)} m/s`, m.nod !== "brems", k(HEIS.maks, 2)], ["Igjen opp", `${k(-m.y, 0)} m`, true], ["Porten stenger om", `${k(fra0(q.T - (m.fase === "gaar" ? s.t - m.t0 : 0)), 0)} s`]]; },
      sier(b, s) { const m = s.m; return m.fase === "venter" ? "F: velg resistansen i kretsen til heisen" : m.fase === "gaar" ? (m.nod === "brems" ? "For fort! Nødbremsen slo inn" : m.nod === "svak" ? "For lite effekt. Nødmotoren tar over" : "") : m.hand > 0 ? "Porten rakk å stenge. Den må åpnes for hånd" : ""; },
      graf(b, s) { const m = s.m, q = b.tall; return m.logg.length < 2 ? null : { tittel: "Høyden til heisen mot tid", x: "t / s", y: "h / m", punkter: m.logg, loddrett: [q.T, "porten stenger"], tekst: `Med ${k(m.R, 2)} Ω gir formelen farten ${k(m.v0, 2)} m/s.${m.nod === "brems" ? ` Over ${k(HEIS.maks, 2)} m/s slår nødbremsen inn.` : m.tid ? ` Heisen brukte ${k(m.tid, 1)} s.` : ""}` }; },
    };
    const plattR = (q, v) => spenningLys(q) / q.I - q.Rm - (q.M * q.g * v) / q.I ** 2;
    const PLATT = { maks: 3.05, nesten: 0.25 };   // nesten: så mye kan plattforma mangle og likevel regnes som oppe
    const plattform = {
      svar: ["plattform"], straks: ["plattform"], vindu: (q) => [3.07, q.L / q.t0 / 1.06].map((v) => plattR(q, v)), punkt: (q) => plattR(q, q.L / q.t0),
      trekk(b, velg, vid) {
        const H0 = vid ? velg(80, 120, 5) : 100, v0 = vid ? velg(4, 10, 1) : 8, ay = A0 - b.g, vm = Math.sqrt((v0 ** 2 + 2 * b.g * H0) * ay / (ay + b.g)), t0 = (vm - v0) / b.g + vm / ay;
        for (;;) {
          const q = { E: velg(360, 620, 10), Ri: velg(2, 3.5, 0.1), I: velg(16, 22, 0.5), Rm: velg(1.2, 2.4, 0.1), RL: velg(20, 30, 1), M: velg(700, 1000, 25), g: b.g, H: H0, v0, L: Math.round(t0 * velg(2.78, 2.92, 0.02) * 2) / 2, t0, gass: vm / ay };
          const v = q.L / t0, R = spenningLys(q) / q.I - q.Rm - (q.M * q.g * v) / q.I ** 2, Rglemt = (q.E - q.Ri * q.I) / q.I - q.Rm - (q.M * q.g * v) / q.I ** 2;
          if (R < 2.5 || R > 12 || v > 2.95 || plattformfart(q, Rglemt) > 0.9 * v) continue; return q;
        }
      },
      ny(b, s) { const q = b.tall; Object.assign(s, { y: q.H, vy: -q.v0 }); s.m = { fase: "venter", y: -q.L, v: 0, logg: [] }; },
      sett(b, s, type, verdi) { if (type !== "plattform") return false; startHeis(s.m, plattformfart(b.tall, verdi), PLATT.maks, verdi, s.t); s.program = null; return true; },
      hindring(b, s, type) { return type === "plattform" ? (s.m.fase === "venter" ? "" : "Plattforma går alt. Resistansen kan ikke endres nå.") : null; },
      plasser: (b, s) => [{ x0: -14, x1: 14, y: s.m.y, vy: s.m.v, mal: s.m.fase === "oppe" || (s.m.fase === "gaar" && s.m.y > -PLATT.nesten) }],
      steg(b, s) {
        const m = s.m, for_ = m.fase; if (m.fase === "gaar") { flyttHeis(m, 0); logg(m, s.t - m.t0, m.y + b.tall.L, 0.25); if (m.fase === "oppe") { m.oppe = s.t; m.logg.push([s.t - m.t0, b.tall.L]); } }
        if (s.status !== "staar") return false;
        s.t += DT; s.gass = false; s.y = m.y; if (for_ === "venter") { m.fase = "gaar"; m.nod = "svak"; m.v = NODFART; m.t0 = s.t; m.R = 0; m.v0 = 0; } if (m.fase === "oppe") { m.sent = true; lande(s); } return true;   // skipet står på plattforma og blir med opp
      },
      gasskrav: (b, s) => ({ maks: 1.09 * b.tall.gass, vis: s.brukt > 0 }),   // før bremsingen ville streken vist hvor lenge motoren skal være på
      resultat(b, s) {
        const m = s.m, q = b.tall, maks = this.gasskrav(b, s).maks; return [{ navn: "Drivstoff", verdi: `${k(s.brukt, 2)} s`, krav: `høyst ${k(maks, 2)} s`, ok: s.brukt <= maks, del: s.brukt / maks },
          { navn: "Plattforma oppe", verdi: m.sent ? "for sent" : `${k(m.oppe ?? s.t, 1)} s`, krav: m.sent ? "før skipet lander" : `før ${k(s.t, 1)} s`, ok: !m.sent, del: m.sent ? 2 : Math.min(1, (m.oppe ?? s.t) / s.t) }];
      },
      rader(b, s) { const q = b.tall; return s.m.fase !== "venter" ? null : { vanlig: true, rader: [["Spenning i batteriet, ε", `${q.E} V`], ["Indre resistans, R<sub>i</sub>", `${k(q.Ri)} Ω`], ["Lysene, i parallell, R<sub>L</sub>", `${q.RL} Ω`], ["Strøm i heismotoren, I", `${k(q.I)} A`], ["Resistans i motoren, R<sub>m</sub>", `${k(q.Rm)} Ω`], ["Masse til plattforma", `${q.M} kg`], ["Plattforma skal opp", `${k(q.L)} m`], ["Største fart til plattforma", `${k(PLATT.maks, 2)} m/s`]] }; },
      hud(b, s) { const m = s.m; return m.fase === "oppe" ? null : [["Ned", `${k(Math.abs(s.vy), 1)} m/s`, -s.vy + m.v <= SKIP.maksFart, String(SKIP.maksFart)], ["Plattforma", m.fase === "venter" ? "står" : `${k(m.v, 2)} m/s`, m.nod !== "brems", k(PLATT.maks, 2)], ["Plattforma mangler", `${k(-m.y, 0)} m`]]; },
      sier(b, s) { const m = s.m; return m.fase === "venter" ? (s.status === "staar" ? "" : "F: velg resistansen, så plattforma starter") : m.nod === "brems" && m.fase === "gaar" ? "For fort! Sikringen gikk, og nødmotoren tar over" : ""; },
      svarTekst: (b, s) => `Kretsen har fått ${k(s.m.R, 2)} Ω, og plattforma er på vei opp.`,
      graf(b, s) { const m = s.m; return m.logg.length < 2 ? null : { tittel: "Høyden til plattforma over bunnen", x: "t / s", y: "h / m", punkter: m.logg, loddrett: s.status === "landet" && !m.sent ? [s.t - m.t0, "skipet lander"] : null, tekst: m.R ? `Med ${k(m.R, 2)} Ω gir formelen farten ${k(m.v0, 2)} m/s.${m.nod === "brems" ? ` Over ${k(PLATT.maks, 2)} m/s går sikringen.` : ""}` : "Kretsen fikk aldri noen resistans, så nødmotoren løftet plattforma." }; },
    };

    // ---------- Stjerna: stråling ----------
    // lys: feltene der stjerna skinner på skipet, [x0, x1]. Skjoldet varmes opp med effekten EA og kjøles raskt med gass i skyggen.
    const SKJOLD = { A: 6, m: 30, c: 900, T0: 20, maks: 420, kjol: 200, laan: 0.7 }, KANT = 24;
    const stralingstetthet = (q) => SIGMA * q.T ** 4 * (q.R / q.d) ** 2, holder = (q, m = SKJOLD.m) => (m * SKJOLD.c * (SKJOLD.maks - SKJOLD.T0)) / (stralingstetthet(q) * SKJOLD.A);
    const midten = (b, t) => b.tall.x0 + b.tall.u * t;   // venstre kant av skyggen i midten
    const lysfelt = (b, t) => (b.midt ? [[KANT, midten(b, t)], [midten(b, t) + b.midt, b.slutt]] : [[KANT, b.slutt]]);
    const skjold = {
      svar: ["fart", "vent", "skra"], vindu: (q) => [q.v, 1.09 * q.v], ende: 0,
      trekk(b, velg, vid) {
        for (;;) {
          const q = b.midt ? { lam: velg(vid ? 340 : 380, vid ? 620 : 465, 5), R: velg(6, 16, 0.5) * 1e8, d: velg(1.2, 3.2, 0.1) * 1e10 } : { T: velg(vid ? 3600 : 5200, vid ? 7600 : 6600, 50), R: velg(5, 9, 0.1) * 1e8, d: velg(0.7, 1.6, 0.05) * 1e10 };
          if (b.midt) q.T = WIEN / (q.lam * 1e-9); if (b.midt && Math.abs(q.T - 5800) < 420) continue; q.t = holder(q); q.lys = b.midt ? 45 : b.slutt - KANT; q.v = q.lys / q.t; if (q.v < 7 || q.v > (b.midt ? 11 : 12)) continue;
          if (b.midt) { q.u = 1.2; const t1 = q.v / A0 + (KANT + 45 - q.v ** 2 / (2 * A0)) / q.v; q.x0 = Math.round((KANT + 43.5 - q.u * (t1 + velg(3, 9, 0.5))) * 10) / 10; }
          return q;
        }
      },
      ny(b, s) { s.m = { T: SKJOLD.T0, topp: SKJOLD.T0, lys: 0, logg: [] }; },
      hindring: () => null,
      etter(b, s) {
        const m = s.m, q = b.tall, masse = SKJOLD.m * (b.laant ? SKJOLD.laan : 1), x = s.x, i = lysfelt(b, s.t).findIndex(([a, z]) => x > a && x < z); m.ilys = i >= 0;
        if (i >= 0) { m.T += (stralingstetthet(q) * SKJOLD.A * DT) / (masse * SKJOLD.c); m.lys += DT; } else m.T = Math.max(SKJOLD.T0, m.T - SKJOLD.kjol * DT);
        m.topp = Math.max(m.topp, m.T); if (m.T > SKJOLD.maks + 4) m.brent = true; logg(m, s.t, m.T, 0.15);
        if (s.status !== "flyr") return; const grense = SKJOLD.maks - SKJOLD.T0;
        if (m.T - SKJOLD.T0 > 1.25 * grense) { s.nedslag = {}; H.krasj(s, "varme"); return; }
        if (b.midt) { const a = midten(b, s.t) + b.midt / 2; if (D.punkter(s).some(([px, py]) => ((px - a) / (b.midt / 2 + 1)) ** 2 + ((py - 38) / 11) ** 2 < 1)) { s.nedslag = {}; H.krasj(s, "fjell"); return; } }
        if (b.prove && s.x > b.slutt + 1) lande(s);
      },
      gasskrav: (b, s) => ({ maks: ((b.prove ? 1.1 / 2 : 1.06) * 2 * b.tall.v) / A0, vis: s.x > b.slutt }),   // farten kan leses av kravet, så streken kommer først når skipet er ute av lyset
      resultat(b, s) {
        const m = s.m, n = b.prove ? 2 : 1, gass = n * s.brukt, maks = n * this.gasskrav(b, s).maks;   // ringen tar imot litt før farten er null, så dette svarer til 10 % for stor fart
        return [{ navn: b.prove ? "Drivstoff med bremsing" : "Drivstoff", verdi: `${k(gass, 2)} s`, krav: `høyst ${k(maks, 2)} s`, ok: gass <= maks, del: gass / maks }, { navn: "Varmeskjoldet", verdi: `${k(m.topp, 0)} °C`, krav: b.laant ? "ditt eget skjold" : `høyst ${SKJOLD.maks} °C`, ok: !m.brent && !b.laant, del: b.laant ? 2 : (m.topp - SKJOLD.T0) / (SKJOLD.maks + 4 - SKJOLD.T0) }];
      },
      rader(b, s) {
        const q = b.tall, n = s.t > 0 ? 2 : 1, f = lysfelt(b, s.t); return { rader: [b.midt ? ["Toppen i spekteret, λ<sub>topp</sub>", `${q.lam} nm`] : ["Overflatetemperatur, T", `${q.T} K`], ["Radien til stjerna, R", `${pot(q.R)} m`], ["Avstand til sentrum, d", `${pot(q.d)} m`], ["Arealet av skjoldet, A", `${k(SKJOLD.A)} m²`], ["Massen til skjoldet, m", `${k(SKJOLD.m * (b.laant ? SKJOLD.laan : 1), 0)} kg`], ["Varmekapasiteten, c", `${SKJOLD.c} J/(kg·K)`], ["Skjoldet tåler", `fra ${SKJOLD.T0} °C til ${SKJOLD.maks} °C`],
          ...(b.midt ? [["Lysfelt 1 nå", `${k(f[0][1] - KANT, n)} m`], ["Lysfelt 2 nå", `${k(b.slutt - f[1][0], n)} m`], ["Skyggen i midten går", `${k(q.u)} m/s mot høyre`]] : [["Bredden på lysfeltet", `${k(q.lys)} m`]]), ["Til lyset", s.x < KANT ? `${k(KANT - s.x, n)} m` : "–"], ...(s.t > 0 ? [["Fart, v", `${k(Math.abs(s.vx), n)} m/s`]] : []), ["Masse og skyvekraft", `${SKIP.m} kg og ${SKIP.F} N`], ...(s.x > b.slutt - 40 ? [["Til midten av ringen", `${k(Math.abs(b.ring.x - s.x), n)} m`]] : [])] };
      },
      hud(b, s) { const m = s.m; return [["Fart", `${k(Math.hypot(s.vx, s.vy), 1)} m/s`, true], ["Skjoldet", `${k(m.T, 0)} °C`, m.T <= SKJOLD.maks + 4, `${SKJOLD.maks} °C`], ["Til ringen", `${k(Math.hypot(b.ring.x - s.x, b.ring.y - s.y - TYNGDEPUNKT), 0)} m`]]; },
      sier(b, s) { const m = s.m; return m.T > SKJOLD.maks + 4 ? "Skjoldet svikter! Kom deg i skyggen" : m.ilys && m.T > 330 ? "Skjoldet er snart for varmt" : ""; },
      graf(b, s) { const m = s.m; return m.logg.length < 4 ? null : { tittel: "Temperaturen i skjoldet mot tid", x: "t / s", y: "T / °C", punkter: m.logg, linje: true, vannrett: [SKJOLD.maks, "det skjoldet tåler"], tekst: `Skipet var ${k(m.lys, 1)} s i lyset, og skjoldet ble ${k(m.topp, 0)} °C.` }; },
    };

    // ---------- Skredfjellet: skråplan og friksjon ----------
    const RAMPE = { a: 32, topp: 66, stup: 40 }, BAKKE = { a: 18, L: 70, kjede: 10 };
    // Akselerasjonen nedover bakken for noe som glir nedover (fortegn 1) eller oppover (−1)
    const nedover = (g, a, my, retning) => g * (Math.sin(a * RAD) - retning * my * Math.cos(a * RAD));
    const PAA = 5.2;   // tyngdepunktet til skipet er så høyt over bakken når det står eller ligger på kjelken
    const slipp = {
      svar: ["slipp"], vindu: (q) => [q.s * (1 - 0.6 / q.D), q.s * (1 + 0.6 / q.D)], ende: 1,
      trekk(b, velg, vid) {
        for (;;) {
          const q = { a: RAMPE.a, g: b.g, is: velg(vid ? 0.1 : 0.16, vid ? 0.3 : 0.28, 0.005), grus: velg(vid ? 0.34 : 0.36, vid ? 0.56 : 0.5, 0.005), D: velg(vid ? 18 : 24, 32, 0.5) }, v2 = 2 * q.grus * q.g * q.D; q.s = v2 / (2 * nedover(q.g, q.a, q.is, 1));
          const glemt = v2 / (2 * q.g * (Math.sin(q.a * RAD) - q.is)); if (q.s > 58 || q.s < 14 || Math.abs((glemt / q.s - 1) * q.D) < 0.8) continue; return q;
        }
      },
      ny(b, s) { s.m = { fase: "venter", q: -30, v: 0, logg: [] }; slipp.plasser_(b, s); },
      // q er veien langs bakken: negativ i isbakken og positiv ute på grusen
      plasser_(b, s) { const { q } = s.m, a = RAMPE.a * RAD, u = Math.max(0, Math.min(1, 0.5 - q / 6)); const v = a * u; s.x = (q < 0 ? q * Math.cos(a) : q) + PAA * Math.sin(v); s.y = (q < 0 ? -q * Math.sin(a) : 0) + PAA * Math.cos(v) - TYNGDEPUNKT; s.vinkel = RAMPE.a * u; },
      vis(b, s, type, v) { if (s.m.fase !== "venter" || !(v > 0) || v > RAMPE.topp) return null; const t = { ...s, m: { ...s.m, q: -v } }; slipp.plasser_(b, t); return t; },
      sett(b, s, type, verdi) { if (type !== "slipp") return false; Object.assign(s.m, { fase: "glir", q: -verdi, s: verdi }); s.program = { type, verdi, fase: "gaar" }; s.status = "flyr"; return true; },
      hindring: (b, s, type, v) => (s.m.fase !== "venter" ? "Kjelken er alt sluppet." : v > RAMPE.topp ? `Isbakken er bare ${RAMPE.topp} m lang.` : ""),
      steg(b, s) {
        const m = s.m, q = b.tall; s.gass = false; if (m.fase === "venter") return true;
        if (m.fase === "glir") {
          let rest = DT; while (rest > 1e-12) { const is = m.q < -1e-12, a = is ? nedover(q.g, q.a, q.is, 1) : -q.grus * q.g; let t = rest;
            if (is) { const d = -m.q, til = (-m.v + Math.sqrt(m.v ** 2 + 2 * a * d)) / a; if (til <= t) { t = til; m.q = 0; m.v += a * t; rest -= t; s.t += t; m.nede = m.v; continue; } } else if (m.v / -a <= t) t = m.v / -a;
            m.q += m.v * t + 0.5 * a * t * t; m.v += a * t; s.t += t; rest -= t; if (!is && m.v <= 1e-9) { m.v = 0; m.fase = "stopp"; break; } }
          slipp.plasser_(b, s); s.vx = m.v; logg(m, m.q + m.s, m.v, 1); D.krystallene(b, s);
          if (m.q >= RAMPE.stup) { m.fase = "utfor"; s.vy = 0; s.vinkel = 0; if (s.program) H.ferdig(s); return true; }
          if (m.fase === "stopp") { m.logg.push([m.q + m.s, 0]); m.feil = m.q - q.D; s.nedslag = {}; s.vx = 0; H.ferdig(s); if (m.feil < -8) H.krasj(s, "kort"); else lande(s); } return true;
        }
        s.t += DT; s.vy -= q.g * DT; s.x += s.vx * DT; s.y += s.vy * DT; s.vinkel += 40 * DT; if (s.y < -16) { s.nedslag = {}; H.krasj(s, "stup"); } return true;
      },
      resultat(b, s) { const d = Math.abs(s.m.feil), r = (navn, g, n) => ({ navn, verdi: `${k(d, 2)} m`, krav: `høyst ${k(g, n)} m`, ok: d <= g, del: d / g }); return [r("Fra merket", 1.5, 1), r("Midt på merket", 0.5, 2)]; },
      krefter(b, s) { const q = b.tall, bakke = s.m.q < 0, a = bakke ? q.a * RAD : 0, G = 1200 * q.g, N = G * Math.cos(a), R = s.m.fase === "venter" ? 0 : (bakke ? q.is : q.grus) * N; return s.m.fase === "utfor" ? [["G", 0, -G]] : [["G", 0, -G], ["N", N * Math.sin(a), N * Math.cos(a)], ["R", -R * Math.cos(a), R * Math.sin(a)]]; },
      rader(b) { const q = b.tall; return [["Vinkelen på bakken, α", `${k(q.a)}°`], ["Tyngdeakselerasjon, g", `${k(q.g, 2)} m/s²`], ["Friksjonstall på isen, μ<sub>is</sub>", k(q.is, 3)], ["Friksjonstall på grusen, μ<sub>grus</sub>", k(q.grus, 3)], ["Fra bakken til merket", `${k(q.D)} m`], ["Fra merket til stupet", `${k(RAMPE.stup - q.D)} m`], ["Lengden på isbakken", `${RAMPE.topp} m`], ["Masse med kjelke, m", "1200 kg"]]; },
      hud(b, s) { const m = s.m; return [["Fart", `${k(m.v, 1)} m/s`, true], ["Underlag", m.q < 0 ? "is" : "grus", true], ["Til merket", `${k(fra0(b.tall.D - Math.max(0, m.q)), 0)} m`]]; },
      sier: () => "",
      graf(b, s) { const m = s.m; return m.logg.length < 3 ? null : { tittel: "Fart mot strekning", x: "s / m", y: "v / (m/s)", punkter: m.logg, loddrett: [m.s, "her begynner grusen"], tekst: `Kjelken hadde ${k(m.nede || m.v, 1)} m/s nederst i bakken${m.feil !== undefined ? ` og stoppet ${k(Math.abs(m.feil), 1)} m ${m.feil > 0 ? "forbi" : "før"} merket` : ""}.` }; },
    };
    const skyv = {
      svar: ["skyv"], vindu: (q) => [q.s - 0.1, q.s + 0.5], ende: 0,
      trekk(b, velg, vid) {
        for (;;) {
          const q = { a: BAKKE.a, g: b.g, my: velg(vid ? 0.05 : 0.08, vid ? 0.2 : 0.16, 0.005), m: velg(1000, vid ? 1600 : 1400, 50), L: BAKKE.L }, ned = nedover(q.g, q.a, q.my, -1); q.opp = SKIP.F / q.m - ned; q.ned = ned; q.s = (ned * q.L) / (SKIP.F / q.m);
          if (q.opp < 0.7 || q.s > 60) continue; return q;
        }
      },
      ny(b, s) { s.m = { fase: "venter", q: 0, v: 0, logg: [] }; skyv.plasser_(b, s); },
      plasser_(b, s) { const { q } = s.m, a = BAKKE.a * RAD, L = BAKKE.L, u = Math.max(0, Math.min(1, (q - L + 3) / 6)); const v = a * (1 - u); s.x = (q < L ? q * Math.cos(a) : L * Math.cos(a) + q - L) - PAA * Math.sin(v); s.y = Math.min(q, L) * Math.sin(a) + PAA * Math.cos(v) - TYNGDEPUNKT; s.vinkel = 90 - BAKKE.a * (1 - u); },
      sett(b, s, type, verdi) { if (type !== "skyv") return false; Object.assign(s.m, { fase: "motor", s: verdi }); s.program = { type, verdi, fase: "gaar" }; s.status = "flyr"; return true; },
      hindring: (b, s, type, v) => (s.m.fase !== "venter" ? "Kjelken er alt på vei." : v > BAKKE.L ? `Bakken er bare ${BAKKE.L} m lang.` : ""),
      steg(b, s) {
        const m = s.m, q = b.tall; if (m.fase === "venter") { s.gass = false; return true; }
        if (m.fase === "net") { s.t += DT; m.v = fra0(m.v - m.brems * DT); m.q += m.v * DT; skyv.plasser_(b, s); s.gass = false; if (m.v <= 0) { H.ferdig(s); lande(s); } return true; }
        let rest = DT; while (rest > 1e-12) {
          const paa = m.fase === "motor", a = m.v < 0 ? -nedover(q.g, q.a, q.my, 1) : paa ? q.opp : -q.ned; let t = rest;
          if (paa) { const til = (-m.v + Math.sqrt(m.v ** 2 + 2 * a * (m.s - m.q))) / a; if (til <= t) { t = til; m.fase = "glir"; } } else if (m.v > 0 && m.v / q.ned < t) t = m.v / q.ned;
          const v = m.v + a * t, x = m.q + ((m.v + v) / 2) * t; m.q = x; m.v = Math.abs(v) < 1e-9 ? 0 : v; if (paa) s.brukt = Math.min(b.tank, s.brukt + t); s.t += t; rest -= t; s.gass = paa;
          if (m.fase === "glir" && m.v === 0) { m.snur = m.q; if (m.q >= BAKKE.L - 0.3) { m.fase = "net"; m.topp = 0; m.brems = 1; m.v = 0; break; } m.v = -1e-6; }
        }
        skyv.plasser_(b, s); s.vx = m.v * Math.cos(BAKKE.a * RAD); logg(m, m.q, fra0(m.v), 1.2); D.krystallene(b, s);
        if (m.v < -0.01 && (m.q < m.snur - 4 || m.q <= 0)) { m.logg.push([m.snur, 0]); s.nedslag = {}; H.krasj(s, "glei"); return true; }
        if (m.q >= BAKKE.L && m.fase !== "net") { m.topp = m.v; m.logg.push([m.q, m.v]); if (m.v > BAKKE.kjede) { s.nedslag = { vy: m.v }; H.krasj(s, "nett"); return true; } m.fase = "net"; m.brems = Math.max(1, m.v ** 2 / 16); }
        return true;
      },
      resultat(b, s) { const v = s.m.topp, r = (navn, g) => ({ navn, verdi: `${k(v, 1)} m/s`, krav: `høyst ${g} m/s`, ok: v <= g, del: v / g }); return [r("Farten på toppen", 3), r("Myk stopp", 2)]; },
      krefter(b, s) { const q = b.tall, m = s.m, a = m.q > 0 && m.q < BAKKE.L ? q.a * RAD : 0, G = q.m * q.g, N = G * Math.cos(a), R = m.fase === "venter" ? 0 : -Math.sign(m.v || 1) * q.my * N, F = s.gass ? SKIP.F : 0; return [["G", 0, -G], ["N", -N * Math.sin(a), N * Math.cos(a)], ["R", R * Math.cos(a), R * Math.sin(a)], ["F", F * Math.cos(a), F * Math.sin(a)]]; },
      rader(b) { const q = b.tall; return [["Vinkelen på bakken, α", `${k(q.a)}°`], ["Tyngdeakselerasjon, g", `${k(q.g, 2)} m/s²`], ["Friksjonstall mellom kjelke og snø, μ", k(q.my, 3)], ["Lengden på bakken", `${k(q.L)} m`], ["Masse med last og kjelke, m", `${q.m} kg`], ["Skyvekraft langs bakken, F", `${SKIP.F} N`]]; },
      hud(b, s) { const m = s.m; return [["Fart", `${k(Math.abs(m.v), 1)} m/s`, true], ["Motoren", s.gass ? "på" : "av", true], ["Til toppen", `${k(fra0(BAKKE.L - m.q), 0)} m`]]; },
      sier(b, s) { return s.m.v < -0.01 ? "Kjelken glir ned igjen" : ""; },
      graf(b, s) { const m = s.m; return m.logg.length < 3 ? null : { tittel: "Fart mot strekning", x: "s / m", y: "v / (m/s)", punkter: m.logg, loddrett: [m.s, "motoren slås av"], tekst: m.topp !== undefined ? `Kjelken hadde ${k(m.topp, 1)} m/s på toppen.` : `Kjelken snudde etter ${k(m.snur ?? m.q, 1)} m.` }; },
    };

    // ---------- Mørkestasjonen: fotoelektrisk effekt ----------
    const LAMPE = { P: 0.5, andel: 1e-3, faste: [300, 450, 600] }, DOR = 95;
    const foton = (nm) => (h * c) / (nm * 1e-9) / e, nm = (eV) => ((h * c) / (eV * e)) * 1e9, strom = (lam, P = LAMPE.P) => (LAMPE.andel * P * lam * 1e-9 * e) / (h * c);
    const laas = {
      svar: ["lys"], straks: ["lys"], vindu: (q) => [q.min, q.maks], punkt: (q) => (q.alarm ? (q.min + q.maks) / 2 : q.maks),
      trekk(b, velg, vid) {
        const navn = Object.keys(METALL), v = b.alarm ? 15 : velg(10, 14, 0.5), tid = (DOR - 4) / v; let mitt;   // svarene skal spres over hele området, så ingen fast gjetning virker ofte
        for (let n = 0; ; n++) {
          if (n % 400 === 0) mitt = velg(330, 530, 1);   // noen steder går ikke, for eksempel ved 450 nm, som den lånte lampa har
          const q = { v, metall: navn[velg(0, 4, 1)], U: velg(b.alarm ? 0.2 : 0.3, b.alarm ? 1.3 : 1.6, b.alarm ? 0.01 : 0.05), Q: 0.5 }; q.W = METALL[q.metall]; q.maks = nm(q.W + q.U);
          if (b.alarm) { q.alarm = navn[velg(0, 5, 1)]; q.Wa = METALL[q.alarm]; q.Ua = velg(0.1, 1.1, 0.01); q.min = nm(q.Wa + q.Ua); const bredde = q.maks - q.min; if (q.alarm === q.metall || q.min < 318 || bredde < 9 || bredde > 20 || Math.abs(q.min + bredde / 2 - mitt) > 9) continue; return q; }
          const forhold = velg(0.9, 0.95, 0.005); q.min = q.maks * forhold; if (q.min < 312 || Math.abs(q.maks - mitt) > 14) continue;
          q.Q = Math.round(strom(q.min) * tid * 1e5) / 100; q.min = ((q.Q * 1e-3) / tid / strom(1)); if (q.min / q.maks > 0.955 || q.min / q.maks < 0.89 || LAMPE.faste.some((x) => x > q.min * 0.98 && x < q.maks * 1.01)) continue; return q;   // Q i mC
        }
      },
      ny(b, s) { s.vx = b.tall.v; s.m = { lam: 0, forsok: 0, Q: 0, I: 0, dor: 0, logg: [], P: LAMPE.P, uten: 0 }; },
      sett(b, s, type, verdi) { if (type !== "lys") return false; const m = s.m; m.lam = verdi; m.forsok++; m.P = LAMPE.P; m.uten = 0; laas.lys(b, m); s.program = null; return true; },
      hindring: (b, s, type, v) => (type !== "lys" ? null : s.m.dor ? "Døra er alt åpen." : v < 300 || v > 700 ? "Lampa kan stilles fra 300 nm til 700 nm." : b.laant && !LAMPE.faste.some((x) => Math.abs(x - v) < 0.5) ? `Den lånte lampa har bare ${LAMPE.faste.join(", ").replace(/, (\d+)$/, " og $1")} nm.` : ""),
      lys(b, m) { const q = b.tall, E = foton(m.lam); m.E = E; m.los = E >= q.W; m.I = E * 1.004 >= q.W + q.U ? strom(m.lam, m.P) : 0; if (b.alarm && E > (q.Wa + q.Ua) * 1.003) m.alarm = true; },
      steg(b, s) {
        const m = s.m, q = b.tall; if (m.dor) { m.dor = Math.min(1, m.dor + DT / 0.35); return false; } if (!m.lam) return false;
        m.Q += m.I * DT * 1000; logg(m, s.t, m.Q, 0.2); if (!m.I) { m.uten += DT; if (m.uten > 1.5 && m.P === LAMPE.P) m.P = 10 * LAMPE.P; laas.lys(b, m); }   // sterkere lys hjelper ikke
        if (m.Q >= q.Q * 0.99) { m.dor = 0.01; m.tid = s.t; } return false;
      },
      etter(b, s) {
        const m = s.m; if (s.status !== "flyr") return; if (!m.dor && D.punkter(s).some(([x]) => x >= DOR)) { s.nedslag = { vy: s.vx }; H.krasj(s, m.lam && !m.I ? "dorstrom" : "dor"); return; }
        if (s.x > DOR + 9) lande(s);
      },
      gasskrav: (b) => (b.alarm ? null : { maks: 0.2, vis: true }),
      resultat(b, s) {
        const m = s.m, en = { navn: "Bølgelengder prøvd", verdi: String(m.forsok), krav: "høyst 1" };
        if (b.alarm) return [{ navn: "Alarmen", verdi: m.alarm ? "gikk" : "stille", krav: "stille", ok: !m.alarm, del: m.alarm ? 2 : 1 }, { ...en, ok: m.forsok === 1 && !m.alarm, del: m.alarm ? 2 : m.forsok }];
        const tide = s.brukt <= 0.2 && !b.laant; return [{ navn: "Bremset for døra", verdi: `${k(s.brukt, 1)} s gass`, krav: b.laant ? "din egen lampe" : "høyst 0,2 s", ok: tide, del: b.laant ? 2 : Math.max(0.01, s.brukt / 0.2) }, { ...en, ok: m.forsok === 1 && tide, del: tide ? m.forsok : 2 }];
      },
      rader(b, s) {
        const q = b.tall, m = s.m, r = [[b.alarm ? `Låsen (${q.metall}), W` : `Løsrivningsarbeid (${q.metall}), W`, `${k(q.W, 2)} eV`], ["Motspenningen i låsen, U", `${k(q.U, 2)} V`]];
        if (b.alarm) r.push([`Alarmen (${q.alarm}), W`, `${k(q.Wa, 2)} eV`], ["Motspenningen i alarmen, U", `${k(q.Ua, 2)} V`]); else r.push(["Ladning låsen trenger, Q", `${k(q.Q, 2)} mC`], ["Effekten til lampa, P", `${k(LAMPE.P, 2)} W`], ["Elektroner per foton", "1 av 1000"]);
        r.push(["Lampa kan stilles", b.laant ? `${LAMPE.faste.join(", ").replace(/, (\d+)$/, " eller $1")} nm` : "300–700 nm"], ["Fra nesa til døra", `${k(fra0(DOR - 4 - s.x), s.t > 0 ? 2 : 1)} m`], ["Fart, v", `${k(s.vx, 1)} m/s`], ["Plancks konstant, h", "6,63 · 10⁻³⁴ Js"], ["Elementærladningen, e", "1,60 · 10⁻¹⁹ C"]); if (m.lam) r.push(["Lampa nå", `${k(m.lam, 0)} nm`]); return r;
      },
      hud(b, s) { const m = s.m; return [["Fart", `${k(s.vx, 1)} m/s`, m.dor || s.vx < 0.5 || !!m.I || !m.lam], b.alarm ? ["Alarmen", m.alarm ? "går!" : "stille", !m.alarm] : ["Strøm i låsen", `${k(m.I * 1000, 2)} mA`, !m.lam || !!m.I], [m.dor ? "Døra" : "Låsen", m.dor ? "åpen" : `${k(Math.min(100, (100 * m.Q) / b.tall.Q), 0)} %`]]; },
      sier(b, s) { const m = s.m; return m.dor ? "" : !m.lam ? "F: velg bølgelengden til lampa" : !m.I ? (m.P > LAMPE.P ? "Lampa står på full styrke, men det går fortsatt ingen strøm" : m.los ? "Elektronene løsner, men kommer ikke over" : "Ingen elektroner løsner") : ""; },
      svarTekst: (b, s) => `Lampa lyser med ${k(s.m.lam, 0)} nm. ${s.m.I ? "Det går strøm i låsen." : "Det går ingen strøm i låsen."}`,
      graf(b, s) { const m = s.m; return m.logg.length < 3 ? null : { tittel: "Ladning i låsen mot tid", x: "t / s", y: "Q / mC", punkter: m.logg, vannrett: [b.tall.Q, "døra åpner"], tekst: `Ett foton med ${k(m.lam, 0)} nm har energien ${k(m.E, 2)} eV. ${m.I ? `Strømmen var ${k(m.I * 1000, 2)} mA.` : m.los ? "Elektronene løsnet, men kom ikke over motspenningen." : "Det var for lite til å løsne elektroner."}` }; },
    };

    // ---------- Ringen: sirkelbevegelse ----------
    // Hjulet ses fra et sted som ikke roterer. Sentrum er i (0, r), og golvet er en sirkel med bunnen i y = 0. Skipet starter i ro litt bak bunnen, i høyden d.
    // Det flyr rett fram og møter golvet i (X, d). plass er hvor landingsplassen er langs golvet, målt fra møtestedet.
    const HJUL = { ett: 1.5, to: 0.5, halv: 10 };
    const hjul = {   // r · g³ må ikke være for stor, for da treffer skipet golvet for hardt
      svar: ["fart", "vent"], vindu: (q) => [q.v - 0.5, q.v + 0.5], ende: 0,
      trekk(b, velg, vid) {
        let q; do q = { r: velg(vid ? 110 : 120, vid ? 200 : 180, 5), g: velg(1.2, 1.62, 0.02) }; while (q.r * q.g ** 3 > 740); q.v = Math.sqrt(q.g * q.r); q.d = (1.08 * q.g ** 2 * q.r) / 162; q.X = Math.sqrt(2 * q.r * q.d - q.d ** 2); q.bue = q.r * Math.asin(q.X / q.r);
        q.x0 = -0.7 * q.X; q.fly = q.v / A0 + (q.X - q.x0 - q.v ** 2 / (2 * A0)) / q.v; q.S0 = Math.round(q.v * (q.fly + velg(3, 11, 0.5))); return q;
      },
      ny(b, s) { const q = b.tall; Object.assign(s, { x: q.x0, y: q.d, vx: 0, vy: 0, vinkel: 0 }); s.m = { plass: -q.S0, logg: [] }; kry(b, [-0.1, 0.3, 0.7].map((u) => [q.X * u, q.d + TYNGDEPUNKT])); },
      hindring: () => null,
      steg(b, s, st) { const q = b.tall, m = s.m; m.plass += q.v * DT; if (!s.program && !st.venstre && !st.hoyre && !st.gass) { const vil = -Math.asin(Math.max(-1, Math.min(1, s.x / q.r))) / RAD, d = vil - s.vinkel; s.vinkel += Math.sign(d) * Math.min(Math.abs(d), SKIP.rot * DT); } return false; },   // skipet retter seg opp selv
      etter(b, s) {
        const q = b.tall, m = s.m; if (s.status !== "flyr") return; const R = Math.hypot(s.x, s.y - q.r), v = Math.atan2(s.x, q.r - s.y), ut = [Math.sin(v), -Math.cos(v)], langs = [Math.cos(v), Math.sin(v)], hell = Math.abs(((s.vinkel + v / RAD + 540) % 360) - 180);
        logg(m, s.t, s.vx * langs[0] + s.vy * langs[1], 0.1);
        if (R < q.r && !D.punkter(s).some(([x, y]) => Math.hypot(x, y - q.r) > q.r + 0.6)) return;
        const inn = s.vx * ut[0] + s.vy * ut[1], tang = s.vx * langs[0] + s.vy * langs[1]; m.dv = tang - q.v; m.bom = (((q.r * v - q.bue - m.plass) % (2 * Math.PI * q.r)) + 3 * Math.PI * q.r) % (2 * Math.PI * q.r) - Math.PI * q.r; s.nedslag = { vy: inn, vx: Math.abs(m.dv), vinkel: hell };
        if (hell > SKIP.maksVinkel) H.krasj(s, "vinkel"); else if (inn > SKIP.maksFart + 0.2) H.krasj(s, "fart"); else if (Math.abs(m.dv) > HJUL.ett) H.krasj(s, "golv"); else { m.paa = v; lande(s); }
      },
      resultat(b, s) { const m = s.m, dv = Math.abs(m.dv), bom = Math.abs(m.bom); return [{ navn: "Forskjell i fart", verdi: `${k(dv, 2)} m/s`, krav: `høyst ${k(HJUL.to, 2)} m/s`, ok: dv <= HJUL.to, del: dv / HJUL.to }, { navn: "Fra midten av plassen", verdi: `${k(bom, 0)} m`, krav: `høyst ${HJUL.halv} m`, ok: bom <= HJUL.halv, del: bom / HJUL.halv }]; },
      rader(b, s) { const q = b.tall, n = s.t > 0 ? 2 : 1, igjen = -s.m.plass; return [["Radien til ringen, r", `${k(q.r, 0)} m`], ["Tyngden på golvet svarer til", `${k(q.g, 2)} m/s²`], ["Fra skipet til der det møter golvet", `${k(q.X - s.x, 1)} m`], [igjen > 0 ? "Plassen er bak dette stedet med" : "Plassen er forbi dette stedet med", `${k(Math.abs(igjen), n)} m`], ["Største forskjell i fart", `${k(HJUL.to, 2)} m/s`], ["Fart, v", `${k(s.vx, n)} m/s`], ["Masse, m", `${SKIP.m} kg`], ["Skyvekraft, F", `${SKIP.F} N`]]; },
      hud(b, s) { const q = b.tall; return [["Fart", `${k(Math.hypot(s.vx, s.vy), 1)} m/s`, true], ["Over golvet", `${k(fra0(q.r - Math.hypot(s.x, s.y - q.r)), 1)} m`, true], ["Plassen mangler", `${k(fra0(-s.m.plass), 0)} m`]]; },
      sier: () => "",
      graf(b, s) { const m = s.m; return m.logg.length < 4 ? null : { tittel: "Farten til skipet mot tid", x: "t / s", y: "v / (m/s)", punkter: m.logg, linje: true, tekst: m.dv === undefined ? "Skipet kom ikke ned på golvet." : `Skipet gikk ${k(Math.abs(m.dv), 2)} m/s ${m.dv < 0 ? "saktere" : "fortere"} enn golvet da de møttes${Math.abs(m.bom) > HJUL.halv ? `, og plassen var ${k(Math.abs(m.bom), 0)} m ${m.bom > 0 ? "for langt bak" : "for langt framme"}` : ""}.` }; },
    };
    const BANE = { inn: 46, ut: 58 };
    const loop = {
      svar: ["skyv"], vindu: (q) => [q.s, 1.05 * q.s], ende: 0,
      trekk(b, velg, vid) {
        for (;;) { const q = { r: velg(vid ? 12 : 14, vid ? 26 : 22, 0.5), m: velg(1000, vid ? 1800 : 1500, 50), g: b.g }; q.s = (5 * q.m * q.g * q.r) / (2 * SKIP.F); q.N = Math.floor(1.12 * 6 * q.m * q.g / 100) * 100; q.maks = ((q.N - q.m * q.g) * q.r) / (2 * SKIP.F); if (q.s > 38 || q.maks / q.s < 1.09) continue; return q; }
      },
      ny(b, s) { const { r } = b.tall; s.m = { fase: "venter", q: -BANE.inn, v: 0, N: 0, topp: 0, logg: [] }; kry(b, [[r, r], [0, 2 * r - TYNGDEPUNKT], [-r, r]].map(([x, y]) => [x * (1 - 4 / r), y])); loop.plasser_(b, s); },
      // q er veien langs skinna: rett fram til 0, så loopen, så rett fram igjen. Skipet ligger langs skinna med nesa først og beina inn mot sentrum av loopen.
      plasser_(b, s) {
        const { r } = b.tall, { q } = s.m, O = 2 * Math.PI * r, i = q > 0 && q < O, v = i ? q / r : 0, x = q <= 0 ? q : i ? r * Math.sin(v) : q - O, y = i ? r * (1 - Math.cos(v)) : 0; s.m.v_ = v; s.m.sted = [x, y];
        const nx = -Math.sin(v), ny = Math.cos(v), H1 = 4; s.x = x + nx * H1; s.y = y + ny * H1 - TYNGDEPUNKT; s.vinkel = ((90 - v / RAD + 540) % 360) - 180;
      },
      sett(b, s, type, verdi) { if (type !== "skyv") return false; Object.assign(s.m, { fase: "motor", s: verdi }); s.program = { type, verdi, fase: "gaar" }; s.status = "flyr"; return true; },
      hindring: (b, s, type, v) => (s.m.fase !== "venter" ? "Skipet er alt på vei." : v > BANE.inn ? `Skinna før loopen er bare ${BANE.inn} m lang.` : ""),
      steg(b, s) {
        const m = s.m, q = b.tall, O = 2 * Math.PI * q.r; if (m.fase === "venter") { s.gass = false; return true; } s.t += DT;
        if (m.fase === "faller") { s.gass = false; s.vy -= q.g * DT; s.x += s.vx * DT; s.y += s.vy * DT; s.vinkel += 90 * DT; if (s.y < 0) { s.nedslag = {}; H.krasj(s, "slapp"); } return true; }
        if (m.fase === "motor") { const a = SKIP.F / q.m, til = (-m.v + Math.sqrt(m.v ** 2 + 2 * a * (m.s - m.q - BANE.inn))) / a, t = Math.min(DT, til); m.q += m.v * t + 0.5 * a * t * t; m.v += a * t; s.brukt = Math.min(b.tank, s.brukt + t); s.gass = true; if (til <= DT) { m.fase = "glir"; m.q += m.v * (DT - t); m.v0 = m.v; s.gass = false; } }
        else {   // energien er bevart, så farten følger av høyden
          s.gass = false; const fart = (x) => { const w = x > 0 && x < O ? x / q.r : 0; return m.v0 ** 2 - 2 * q.g * q.r * (1 - Math.cos(w)); }, v2 = fart(m.q + (m.v * DT) / 2); if (v2 <= 0.02 && m.q > 0) { s.nedslag = {}; H.krasj(s, "glei"); return true; } m.q += Math.sqrt(v2) * DT; m.v = Math.sqrt(Math.max(0, fart(m.q)));
        }
        loop.plasser_(b, s); const i = m.q > 0 && m.q < O, w = m.v_; m.N = q.m * q.g * Math.cos(w) + (i ? (q.m * m.v ** 2) / q.r : 0); m.topp = Math.max(m.topp, m.N); if (i) logg(m, w / RAD, m.N / 1000, 6); s.vx = m.v * Math.cos(w); D.krystallene(b, s);
        if (m.topp > q.N * 1.005) m.brakk = true;
        if (i && m.N < -0.02 * q.m * q.g) { m.fase = "faller"; m.slapp = w / RAD; s.vy = m.v * Math.sin(w); H.ferdig(s); return true; }
        if (m.q > O + BANE.ut - 20) { H.ferdig(s); lande(s); } return true;
      },
      resultat(b, s) { const m = s.m, q = b.tall, maks = 1.05 * q.s; return [{ navn: "Kraften på skinna", verdi: `${k(m.topp / 1000, 1)} kN`, krav: `høyst ${k(q.N / 1000)} kN`, ok: !m.brakk, del: m.topp / (q.N * 1.005) }, { navn: "Lengden med motor", verdi: `${k(m.s, 1)} m`, krav: `høyst ${k(maks, 1)} m`, ok: m.s <= maks, del: m.s / maks }]; },
      krefter(b, s) { const q = b.tall, m = s.m, v = m.v_ || 0, N = m.fase === "venter" ? q.m * q.g : m.fase === "faller" ? 0 : m.N, F = s.gass ? SKIP.F : 0; return [["G", 0, -q.m * q.g], ["N", -N * Math.sin(v), N * Math.cos(v)], ["F", F, 0]]; },
      rader(b) { const q = b.tall; return [["Radien i loopen, r", `${k(q.r)} m`], ["Tyngdeakselerasjon, g", `${k(q.g, 2)} m/s²`], ["Masse med last, m", `${q.m} kg`], ["Skyvekraft langs skinna, F", `${SKIP.F} N`], ["Skinna tåler", `${k(q.N / 1000)} kN`], ["Friksjon", "ingen"]]; },
      hud(b, s) { const m = s.m; return [["Fart", `${k(m.v, 1)} m/s`, true], ["Kraft på skinna", `${k(m.N / 1000, 1)} kN`, m.N <= b.tall.N * 1.005, `${k(b.tall.N / 1000)} kN`], ["Motoren", s.gass ? "på" : "av"]]; },
      sier: (b, s) => (s.m.fase === "faller" ? "Skipet slapp skinna!" : s.m.brakk ? "Skinna slår sprekker" : ""),
      graf(b, s) { const m = s.m; return m.logg.length < 4 ? null : { tittel: "Kraften fra skinna rundt loopen", x: "vinkel / °", y: "N / kN", punkter: m.logg, linje: true, vannrett: [b.tall.N / 1000, "det skinna tåler"], tekst: `Skipet kom inn i loopen med ${k(m.v0 ?? m.v, 1)} m/s.${m.slapp ? ` Det slapp skinna ved ${k(m.slapp, 0)}°, der kraften ble null.` : ""}` }; },
    };

    // ---------- Nær lysfarten: spesiell relativitet ----------
    // Alt skjer i simulatoren. s.t er tida på skjermen, og u er hvor langt reisen har kommet (0 til 1).
    const gam = (b) => 1 / Math.sqrt(1 - b * b), REISE = 9, ROM = 7;
    const reise = {
      svar: ["beta"], vindu: (q) => [q.beta, q.beta + 0.006], ende: 0,
      trekk(b, velg, vid) {
        for (;;) {
          if (b.prove) { const q = { myon: true, D: velg(8, 25, 0.1), tau: 2.2 }, l = (q.D * 1e3) / c / 2.2e-6; q.beta = l / Math.sqrt(1 + l * l); return q; }
          const q = { D: velg(30, 60, 0.5), tau: velg(15, 25, 0.5) }; q.beta = q.D / Math.hypot(q.D, q.tau); if (q.beta < 0.8 || q.beta > 0.93) continue; return q;
        }
      },
      // Tida på stasjonene (eller bakken) og om bord når hele reisen er over
      tider(q, beta) { const T = q.myon ? (q.D * 1e3) / (beta * c) * 1e6 : q.D / beta; return { T, om: T / gam(beta) }; },
      ny(b, s) { s.m = { fase: "venter", u: 0, beta: 0 }; Object.assign(s, { x: 0, y: -4, vinkel: 90 }); kry(b, [0.25, 0.5, 0.75].map((u) => [u * 100, 0])); },
      sett(b, s, type, verdi) { if (type !== "beta") return false; Object.assign(s.m, { fase: "gaar", beta: verdi, ...reise.tider(b.tall, verdi) }); s.program = { type, verdi, fase: "gaar" }; s.status = "flyr"; return true; },
      hindring: (b, s) => (s.m.fase === "venter" ? "" : "Reisen er alt i gang."),
      steg(b, s) {
        const m = s.m, q = b.tall; s.gass = false; if (m.fase === "venter") return true; s.t += DT; m.u = Math.min(1, m.u + DT / REISE); s.x = m.u * 100; D.krystallene(b, s); m.ute = m.u * m.om > q.tau * 1.006; if (q.myon && m.ute) { s.nedslag = {}; H.krasj(s, "myon"); return true; }
        if (m.u >= 1) { H.ferdig(s); m.E = (gam(m.beta) - 1) / (gam(q.beta) - 1); s.nedslag = {}; if (m.ute) H.krasj(s, "medisin"); else lande(s); } return true;
      },
      resultat(b, s) {
        const m = s.m, r = (navn, g) => ({ navn, verdi: `${k(gam(m.beta) - 1, 2)} mc²`, krav: `høyst ${k(g * (gam(b.tall.beta) - 1), 2)} mc²`, ok: m.E <= g, del: m.E / g });
        return b.prove ? [r("Bevegelsesenergi", 1.05), { navn: "Myonet lever", verdi: `${k(m.om, 2)} μs`, krav: "høyst 2,20 μs", ok: true, del: m.om / (2.2 * 1.006) }] : [r("Bevegelsesenergi", 1.25), r("Så lite som mulig", 1.05)];
      },
      rader(b) { const q = b.tall; return q.myon ? [["Høyden over bakken", `${k(q.D)} km`], ["Levetida i myonets eget system", "2,20 μs"], ["Lysfarten, c", "3,00 · 10⁸ m/s"]] : [["Avstand, målt fra stasjonene", `${k(q.D)} lysminutter`], ["Tida lyset bruker", `${k(q.D)} min`], ["Medisinen holder, på sin egen klokke", `${k(q.tau)} min`]]; },
      hud(b, s) { const m = s.m, q = b.tall, e1 = q.myon ? "μs" : "min"; return [["Fart", m.beta ? `${String(m.beta).slice(0, 7).replace(".", ",")}c` : "0", true], [q.myon ? "Tid på bakken" : "Tid på stasjonene", `${k(m.u * (m.T || 0), 1)} ${e1}`, true], [q.myon ? "Tid for myonet" : "Tid om bord", `${k(m.u * (m.om || 0), 1)} ${e1}`]]; },
      sier: () => "",
      graf: (b, s) => (s.m.T ? { bareTekst: `Med ${String(s.m.beta).slice(0, 8).replace(".", ",")}c er γ = ${k(gam(s.m.beta), 2)}. Reisen tok ${k(s.m.T, 1)} ${b.tall.myon ? "μs målt fra bakken og" : "min på stasjonene og"} ${k(s.m.om, 1)} ${b.tall.myon ? "μs for myonet" : "min om bord"}.` } : null),
    };
    const sluse = {
      svar: ["beta"], vindu: (q) => [q.beta, Math.sqrt(1 - 1 / (1.03 * q.g) ** 2)], ende: 0, valg: { navn: "Sett fra skipet: Hvilken port lukkes først?", ut: ["Venstre port", "Høyre port", "Begge samtidig"] },
      trekk(b, velg, vid) {
        for (;;) { const q = { L: velg(vid ? 180 : 240, vid ? 500 : 400, 10), G: velg(vid ? 1.2 : 1.3, vid ? 2.6 : 2, 0.01), vei: velg(0, 1, 1) ? 1 : -1 }; q.S = Math.round(q.L / q.G); const g = q.L / q.S; q.g = g; q.beta = Math.sqrt(1 - 1 / g ** 2); q.rett = q.vei > 0 ? 1 : 0; if (q.L % 100 === 0 && q.S === q.L) continue; return q; }
      },
      ny(b, s) { s.m = { fase: "venter", u: 0, beta: 0 }; Object.assign(s, { x: 0, y: -4, vinkel: 90 }); kry(b, [0.2, 0.5, 0.8].map((u) => [u * 100, 0])); },
      sett(b, s, type, verdi, valg) { if (type !== "beta") return false; const q = b.tall; Object.assign(s.m, { fase: "gaar", beta: verdi, valg: +valg, g: gam(verdi) }); s.m.plass = q.L / s.m.g <= q.S * 1.004; s.program = { type, verdi, fase: "gaar" }; s.status = "flyr"; return true; },
      hindring: (b, s) => (s.m.fase === "venter" ? "" : "Skipet er alt på vei."),
      // Først vises alt fra slusa (u fra 0 til 1), så det samme fra skipet (1 til 2)
      steg(b, s) {
        const m = s.m; s.gass = false; if (m.fase === "venter") return true; s.t += DT; m.u += DT / ROM; s.x = 50 * Math.min(2, m.u); D.krystallene(b, s);
        if (!m.plass && m.u >= 0.5) { H.ferdig(s); s.nedslag = {}; H.krasj(s, "port"); s.grunn = "portsluse"; return true; } if (m.u >= 2) { H.ferdig(s); lande(s); } return true;
      },
      resultat(b, s) { const m = s.m, q = b.tall, maks = 1.03 * q.g, bmaks = Math.sqrt(1 - 1 / maks ** 2); return [{ navn: "Farten", verdi: `${k(m.beta, 3)}c`, krav: `høyst ${k(bmaks, 3)}c`, ok: m.g <= maks, del: m.g / maks }, { navn: "Porten som lukkes først", verdi: ["venstre", "høyre", "samtidig"][m.valg], krav: m.valg === q.rett ? "riktig" : "se på filmen igjen", ok: m.valg === q.rett, del: m.valg === q.rett ? 1 : 2 }]; },
      rader(b) { const q = b.tall; return [["Hvilelengden til skipet, L₀", `${q.L} m`], ["Hvilelengden til slusa", `${q.S} m`], ["Skipet flyr", q.vei > 0 ? "mot høyre" : "mot venstre"], ["Portene lukkes, sett fra slusa", "samtidig"]]; },
      hud(b, s) { const m = s.m, q = b.tall, inne = m.u > 1; return [["Fart", m.beta ? `${k(m.beta, 3)}c` : "0", true], ["Skipet", `${k(inne || !m.g ? q.L : q.L / m.g, 0)} m`, true], ["Slusa", `${k(inne ? q.S / m.g : q.S, 0)} m`]]; },
      sier: () => "",
      graf: (b, s) => (s.m.g ? { bareTekst: `Med ${k(s.m.beta, 3)}c er γ = ${k(s.m.g, 2)}. Sett fra slusa er skipet ${k(b.tall.L / s.m.g, 0)} m langt, og sett fra skipet er slusa ${k(b.tall.S / s.m.g, 0)} m.` } : null),
    };

    // ---------- Lyset og kjelken på brettene elevene lager selv (draape-egne.js) ----------
    // b.tillegg.lys er feltet der en stjerne skinner rett ned, og b.tillegg.kjelke er isbakken med hoppkanten. Når kjelken har sluppet skipet, flyr det som vanlig.
    const tillegg = {
      tempo: (b, s) => (s.m.fase === "glir" ? 2 : 1),   // glidingen vises fortere
      ny(b, s) { s.m = { T: SKJOLD.T0, topp: SKJOLD.T0, lys: 0, logg: [] }; const K = b.tillegg.kjelke; if (K) { Object.assign(s.m, { fase: "venter", q: -K.L, v: 0 }); s.status = "staar"; tillegg.plasser_(b, s); } },
      // q er veien langs bakken: negativ i isbakken og positiv på den vannrette delen
      plasser_(b, s) {
        const K = b.tillegg.kjelke, { q } = s.m, a = K.a * RAD, u = Math.max(0, Math.min(1, 0.5 - q / 6)), v = a * u; s.x = K.x1 + K.r * ((q < 0 ? q * Math.cos(a) : q) + PAA * Math.sin(v)); s.y = K.y1 + (q < 0 ? -q * Math.sin(a) : 0) + PAA * Math.cos(v) - TYNGDEPUNKT; s.vinkel = K.r * K.a * u;
      },
      vis(b, s, type, v) { const K = b.tillegg.kjelke; if (type !== "slipp" || s.m.fase !== "venter" || !(v > 0) || v > K.L) return null; const t = { ...s, m: { ...s.m, q: -v } }; tillegg.plasser_(b, t); return t; },
      slipp(b, s, d) { Object.assign(s.m, { fase: "glir", q: -d, v: 0, s: d }); s.status = "flyr"; tillegg.plasser_(b, s); },
      sett(b, s, type, verdi) { if (type !== "slipp") return false; tillegg.slipp(b, s, Math.min(verdi, b.tillegg.kjelke.L)); s.program = { type, verdi, fase: "gaar" }; return true; },
      hindring(b, s, type, v) { const K = b.tillegg.kjelke; if (type === "slipp") return s.m.fase !== "venter" ? "Kjelken er alt sluppet." : v > K.L + 0.05 ? `Isbakken er bare ${k(K.L)} m lang.` : ""; return s.m.fase === "venter" ? "Slipp kjelken først." : s.m.fase === "glir" ? "Vent til skipet har forlatt hoppkanten." : null; },
      varm(b, s, t) {
        const l = b.tillegg.lys, m = s.m; if (!l) return; m.ilys = s.x > l.x0 && s.x < l.x1; if (m.ilys) { m.T += (l.E * SKJOLD.A * t) / (SKJOLD.m * SKJOLD.c); m.lys += t; } else m.T = Math.max(SKJOLD.T0, m.T - SKJOLD.kjol * t); m.topp = Math.max(m.topp, m.T); logg(m, s.t, m.T, 0.15);
        if (m.T > SKJOLD.maks + 4 && (s.status === "flyr" || s.status === "staar")) { s.nedslag = {}; H.krasj(s, "varme"); }
      },
      steg(b, s, styring) {
        const m = s.m, K = b.tillegg.kjelke; if (!K || m.fase === "fri") return false; s.gass = false;
        if (m.fase === "venter") { if (!styring?.gass) return true; tillegg.slipp(b, s, K.L); }   // tida går først når kjelken slippes
        const a1 = nedover(b.g, K.a, K.my, 1), a2 = -K.my * b.g, t0 = s.t; let rest = DT;
        while (rest > 1e-12) {
          const is = m.q < -1e-9, a = is ? a1 : a2, d = (is ? 0 : K.flat) - m.q, rot = m.v ** 2 + 2 * a * d, til = rot >= 0 ? (is ? (-m.v + Math.sqrt(rot)) / a : (2 * d) / (m.v + Math.sqrt(rot) || 1e-9)) : Infinity, stopp = is ? Infinity : m.v / -a, t = Math.min(rest, til, stopp);
          m.q += m.v * t + 0.5 * a * t * t; m.v = fra0(m.v + a * t); s.t += t; rest -= t;
          if (t === til) { m.q = is ? 0 : K.flat; if (is) m.nede = m.v; else { m.fase = "fri"; break; } } else if (t === stopp) { m.fase = "stopp"; break; }
        }
        tillegg.plasser_(b, s); const v = m.q < 0 ? K.a * RAD : 0; s.vx = K.r * m.v * Math.cos(v); s.vy = -m.v * Math.sin(v); D.krystallene(b, s); tillegg.varm(b, s, s.t - t0); if (s.status === "krasj") return true;
        if (m.fase === "stopp") { s.vx = 0; s.nedslag = {}; H.krasj(s, "kjelkestopp"); } else if (m.fase === "fri") { m.kant = m.v; s.vinkel = 0; if (s.program) H.ferdig(s); } return true;
      },
      etter(b, s) { tillegg.varm(b, s, DT); },
      krefter(b, s) { const K = b.tillegg.kjelke, m = s.m; if (!K || m.fase === "fri") return null; const a = m.q < 0 ? K.a * RAD : 0, G = SKIP.m * b.g, N = G * Math.cos(a), R = m.fase === "venter" ? 0 : K.my * N; return [["G", 0, -G], ["N", K.r * N * Math.sin(a), N * Math.cos(a)], ["R", -K.r * R * Math.cos(a), R * Math.sin(a)]]; },
      rader(b, s) {
        const { lys: l, kjelke: K } = b.tillegg, m = s.m, mal = b.plasser.find((p) => p.mal), ut = [], r = Math.sign(s.vx) || 1;
        if (K && m.fase === "venter") ut.push(["Vinkelen på isbakken, α", `${k(K.a)}°`], ["Lengden på isbakken", `${k(K.L)} m`], ["Friksjonstallet, μ", k(K.my, 2)], ["Vannrett del etter bakken", `${k(K.flat)} m`], ["Tyngdeakselerasjon, g", `${k(b.g, 2)} m/s²`], ["Fra hoppkanten til plassen", `${k(Math.abs((mal.x0 + mal.x1) / 2 - K.x1 - K.r * K.flat))} m`], ["Høyde over plassen på kanten", `${k(K.y1 + PAA - TYNGDEPUNKT - mal.y)} m`], ["Masse og skyvekraft", `${SKIP.m} kg og ${SKIP.F} N`]);
        if (l) ut.push(...(s.t > 0 ? [["Skjoldet nå", `${k(m.T, 0)} °C`]] : [["Strålingstetthet i lyset, E", `${k(l.E / 1000, 0)} kW/m²`], ["Skjoldet, A og m", `${k(SKJOLD.A)} m² og ${SKJOLD.m} kg`], ["Varmekapasitet, c", `${SKJOLD.c} J/(kg·K)`], ["Skjoldet tåler", `fra ${SKJOLD.T0} °C til ${SKJOLD.maks} °C`], ["Bredden på lysfeltet", `${k(l.x1 - l.x0)} m`]]), ...(m.ilys ? [["Til kanten av lyset", `${k(r > 0 ? l.x1 - s.x : s.x - l.x0)} m`]] : s.x < l.x0 || s.x > l.x1 ? [["Vannrett til lyset", `${k(s.x < l.x0 ? l.x0 - s.x : s.x - l.x1)} m`]] : []));
        return K && m.fase !== "fri" ? ut : ut.length ? { vanlig: true, rader: ut } : null;
      },
      hud(b, s) { const K = b.tillegg.kjelke, m = s.m; return !K || m.fase === "fri" ? null : [["Fart", `${k(m.v)} m/s`, true], ["Underlag", m.q < 0 ? "isbakke" : "flat is", true], ["Til hoppkanten", `${k(K.flat - m.q, 0)} m`]]; },
      sier(b, s) { const m = s.m; return m.fase === "venter" ? (b.kun ? "F: velg hvor kjelken slippes" : "F: velg hvor kjelken slippes, eller ↑ fra toppen") : m.T > SKJOLD.maks - 90 && m.ilys ? "Skjoldet er snart for varmt" : ""; },
      graf(b, s) { const m = s.m; return m.logg.length < 4 || !b.tillegg.lys || !m.lys ? null : { tittel: "Temperaturen i skjoldet mot tid", x: "t / s", y: "T / °C", punkter: m.logg, linje: true, vannrett: [SKJOLD.maks, "det skjoldet tåler"], tekst: `Skipet var ${k(m.lys, 1)} s i lyset, og skjoldet ble ${k(m.topp, 0)} °C.${m.kant ? ` Farten fra hoppkanten var ${k(m.kant, 1)} m/s.` : ""}` }; },
    };

    const MEK = { heis, plattform, skjold, slipp, skyv, laas, hjul, loop, reise, sluse };

    // ---------- Brettene ----------
    // Tredje tall i et punkt i terrenget: kanten fra dette punktet til det neste er jevn (bygd av mennesker). Ellers blir lange kanter ujevne.
    const KRAV = { drivstoff: 1, tid: 1 };
    const stein = (x0, x1, y0, y1, fro) => { const n = 26, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; return Array.from({ length: n }, (_, i) => { const v = (2 * Math.PI * i) / n, u = 1 + 0.05 * Math.sin(3 * v + fro) + 0.04 * Math.sin(5 * v + 2 * fro), kx = Math.sign(Math.cos(v)) * Math.abs(Math.cos(v)) ** 0.55, ky = Math.sign(Math.sin(v)) * Math.abs(Math.sin(v)) ** 0.8; return [Math.max(x0, Math.min(x1, mx + (kx * (x1 - x0)) / 2)), my + (ky * u * (y1 - y0)) / 2]; }); };
    const nye = [
      { id: "kraft1", fram: "Ute av fjellet!", verden: "kraft", mek: "heis", navn: "Siste heis", g: 1.62, start: { x: 0, y: -42, vx: 0, vy: 0 }, tank: 24, gassmaks: 7, utstyr: "kobling",
        felt: [-40, 136, -54, 46], program: "heis", typer: ["heis", "skra", "vent", "landing"], krystaller: [[30, 13], [60, 13], [92, 17]],
        bakvegg: [[-40, -52], [-40, 40], [60, 40], [60, -52]],
        terreng: [
          [[-400, -120], [-400, 0, 1], [-24, 0, 1], [-17, 0, 1], [-17, -46, 1], [17, -46, 1], [17, 0, 1], [70, 0], [77, -5], [86, -3], [91, 0, 1], [121, 0], [131, 7], [146, 11], [168, 24], [400, 44], [400, -120]],
          [[-400, 0], [-400, 110], [-80, 96], [-30, 84], [10, 74], [38, 60], [56, 46], [66, 34], [65, 24, 1], [56, 24, 1], [56, 30, 1], [-24, 30, 1], [-24, 0, 1]],
        ],
        plasser: [{ x0: -14, x1: 14, y: 0, start: true }, { x0: 92, x1: 120, y: 0, mal: true }],
        intro: "Heisen skal opp 42,0 m før porten stenger. Motstanden i kretsen bestemmer farten. Fly så ut gjennom porten.",
        sporsmal: "Hvor stor effekt trenger heisen for å rekke porten? Hvor stor må da resistansen i motstanden du setter inn, være?",
        hint: "<p>Effekten fra batteriet er εI. Den går til varme i alle resistansene i kretsen, RI², og til å løfte heisen, mgv.</p>" },
      { id: "kraft2", fram: "Møtte plattforma!", verden: "kraft", mek: "plattform", navn: "Møt plattforma", g: 1.62, start: { x: 0, y: 100, vx: 0, vy: -8 }, tank: 20, utstyr: "kobling",
        felt: [-92, 92, -44, 112], program: "plattform", typer: ["plattform", "landing", "vent", "skra"], krystaller: [[7, 78], [-6.6, 52], [-5, 20]],
        bakvegg: [[-17, -44], [-17, 0], [17, 0], [17, -44]],
        terreng: [[[-400, -120], [-400, 60], [-150, 52], [-104, 40], [-76, 22], [-56, 14], [-38, 6], [-26, 0, 1], [-17, 0, 1], [-17, -42, 1], [17, -42, 1], [17, 0, 1], [27, 0], [40, 7], [58, 12], [78, 26], [102, 36], [150, 56], [400, 64], [400, -120]]],
        plasser: [{ x0: -14, x1: 14, y: 0, mal: true }],
        intro: "Landingsplassen er en heis nede i sjakta. Sett inn riktig motstand, så er den oppe når du lander. Lysene bruker strøm fra det samme batteriet.",
        sporsmal: "Hvor lang tid tar den raskeste landingen? Hvilken fart må plattforma ha da, og hvilken resistans gir den?",
        hint: "<p>Lysene står i parallell med heismotoren. Strømmen i batteriet er summen av de to, og den gir et spenningsfall inne i batteriet. Finn polspenningen først.</p>" },

      { id: "stjerne1", fram: "I skyggen!", verden: "stjerna", mek: "skjold", navn: "Fra skygge til skygge", g: 0, start: { x: 0, y: -4, vx: 0, vy: 0, vinkel: 90 }, tank: 20, utstyr: "skjold", maal: "ring", slutt: 87, ring: { x: 116, y: 0, r: 7, fart: 1 }, hele: true,
        felt: [-22, 142, -42, 58], program: "fart", typer: ["fart", "vent", "skra"], krystaller: [[44, 7.5], [66, -5], [102, 4]],
        terreng: [stein(-60, 24, 26, 52, 1), stein(87, 168, 27, 54, 4)], plasser: [],
        intro: "Stjerna skinner rett ned på deg. Kom deg over til den neste skyggen før skjoldet blir for varmt, og stopp i ringen.",
        sporsmal: "Hvor lenge tåler skjoldet lyset? Hvor fort må du fly da, og hvordan sparer du mest mulig drivstoff?",
        hint: "<p>Strålingen brer seg ut på større og større kuleflater. Finn først strålingstettheten der skipet er, så energien skjoldet tåler, og så tida.</p>" },
      { id: "stjerne2", fram: "I skyggen!", verden: "stjerna", mek: "skjold", navn: "Den blå stjerna", g: 0, start: { x: 0, y: -4, vx: 0, vy: 0, vinkel: 90 }, tank: 20, utstyr: "skjold", maal: "ring", midt: 26, slutt: 140, ring: { x: 166, y: 0, r: 7, fart: 1 }, hele: true,
        felt: [-22, 190, -52, 68], program: "vent", typer: ["fart", "vent", "skra"], krystaller: [[46, 7], [80, -6], [118, 6]],
        terreng: [stein(-60, 24, 26, 52, 2), stein(140, 222, 27, 54, 5)], plasser: [],
        intro: "Vi vet ikke temperaturen til denne stjerna, men vi har spekteret. Skyggen i midten flytter seg. Vent til den er på riktig sted.",
        sporsmal: "Hvor varm er stjerna? Hvor fort må du fly når lysfeltene er 45,0 m, og når må du starte?",
        hint: "<p>Wiens forskyvningslov gir temperaturen fra toppen i spekteret. Et lysfelt er 45,0 m når kanten av skyggen er 45,0 m fra den forrige skyggen. Regn ut hvor lang tid skipet bruker dit, også mens det får fart.</p>" },

      { id: "skred1", fram: "Trygt på grusen!", verden: "skred", mek: "slipp", kun: true, navn: "Slipp og stopp", g: 3.7, start: { x: -25.4, y: 15.9, vx: 0, vy: 0, vinkel: 32 }, tank: 1,
        felt: [-72, 64, -24, 58], hele: true, program: "slipp", typer: ["slipp"], krystaller: [[-9, 9.6], [9, 4], [20, 4]],
        terreng: [[[-400, -120], [-400, 62], [-110, 56], [-82, 47], [-66, 41.2, 1], [-56, 35, 1], [0, 0, 1], [40, 0, 1], [42, -4], [46, -22], [52, -60], [400, -60], [400, -120]]],
        plasser: [],
        intro: "Dråpen står på en lånt kjelke. Den glir ned isbakken uten motor og må stoppe på merket ute på grusen. Bak merket er det et stup.",
        sporsmal: "Hvilken fart må kjelken ha når den kommer ut på grusen? Hvor langt oppe i isbakken må den slippes da?",
        hint: "<p>Regn bakfra. På grusen er det bare friksjonen som bremser. I isbakken trekker en del av tyngden kjelken nedover, og friksjonen holder igjen. Normalkraften er mindre i en bakke enn på flata.</p>" },
      { id: "skred2", fram: "På toppen!", verden: "skred", mek: "skyv", kun: true, navn: "Opp til toppen", g: 3.7, start: { x: 0, y: 0, vx: 0, vy: 0, vinkel: 72 }, tank: 24, utstyr: "kjelke",
        felt: [-24, 112, -22, 62], hele: true, program: "skyv", typer: ["skyv"], krystaller: [[24, 12], [42, 17.5], [58, 22.5]],
        terreng: [[[-400, -120], [-400, 70], [-90, 40], [-52, 18], [-34, 4], [-22, 0, 1], [0, 0, 1], [66.57, 21.63, 1], [104, 21.63, 1], [118, 30], [140, 34], [400, 60], [400, -120]]],
        plasser: [],
        intro: "Nå skal kjelken opp. Motoren skyver langs bakken, og slås av etter lengden du velger. Resten av veien glir du.",
        sporsmal: "Hvor langt må motoren være på for at kjelken skal ha nesten null fart på toppen?",
        hint: "<p>Når kjelken glir oppover, peker både friksjonen og en del av tyngden nedover bakken. Motoren gjør arbeidet F · s, og all den energien skal være brukt opp på toppen.</p>" },

      { id: "ringen1", fram: "Om bord!", verden: "ringen", mek: "hjul", navn: "Kom om bord", g: 0, start: { x: 0, y: 2.5, vx: 0, vy: 0 }, tank: 16, maal: "ring",
        felt: [-46, 66, -14, 46], hele: true, program: "vent", typer: ["fart", "vent", "skra"], krystaller: [[8, 6], [15, 6], [22, 6]], terreng: [], plasser: [],
        intro: "Du er inne i ringen, som roterer. Golvet farer forbi under deg. Få samme fart som golvet, og land på plassen når den kommer.",
        sporsmal: "Hvor fort går golvet? Hvor lenge må du vente før du gir gass, for at plassen skal være der du lander?",
        hint: "<p>Den som står på golvet, går i en sirkel. Akselerasjonen inn mot sentrum er det som kjennes som tyngde. Plassen går hele tida med farten til golvet. Finn ut hvor lang tid skipet bruker på å få fart og komme bort til golvet.</p>" },
      { id: "ringen2", fram: "Rundt loopen!", verden: "ringen", mek: "loop", kun: true, navn: "Loopen", g: 1.62, start: { x: -46, y: 0, vx: 0, vy: 0, vinkel: 90 }, tank: 24,
        felt: [-62, 62, -14, 52], hele: true, program: "skyv", typer: ["skyv"], krystaller: [[16, 20], [0, 36], [-16, 20]],
        terreng: [[[-400, -120], [-400, 40], [-120, 20], [-84, 6], [-70, -4], [-56, -5], [56, -5], [74, -3], [96, 8], [140, 26], [400, 44], [400, -120]]], plasser: [],
        intro: "Kabelen til ringen går langs en skinne med en loop. Kommer du for sakte, slipper du skinna på toppen. Kommer du for fort, tåler den ikke kraften.",
        sporsmal: "Hvor stor fart må skipet minst ha på toppen, og hvor stor i bunnen? Hvor langt må motoren være på før loopen?",
        hint: "<p>På det minste er det bare tyngden som holder skipet i sirkelbanen på toppen. Energien er bevart mellom bunnen og toppen. Motoren gjør arbeidet F · s.</p>" },

      { id: "mork1", fram: "Gjennom døra!", verden: "mork", mek: "laas", navn: "Lyslåsen", g: 0, start: { x: 0, y: -4, vx: 12, vy: 0, vinkel: 90 }, tank: 20, utstyr: "uv", maal: "ring",
        felt: [-26, 128, -34, 34], hele: true, program: "lys", typer: ["lys", "skra", "vent"], krystaller: [[34, 7], [56, 7], [82, -7]],
        bakvegg: [[-200, -26], [-200, 26], [200, 26], [200, -26]],
        terreng: [[[-400, -120], [-400, -22], [-60, -22, 1], [180, -22], [400, -24], [400, -120]], [[-400, 22], [-400, 120], [400, 120], [400, 24], [180, 22, 1], [-60, 22]]], plasser: [],
        intro: "Døra er stengt, og du driver mot den. Låsen åpner når nok elektroner har kommet over fra metallplata. Bruk lampa.",
        sporsmal: "Hvor stor energi må et foton minst ha? Hvilke bølgelengder åpner døra, og hvilke av dem gir flest fotoner?",
        hint: "<p>Fotonet må først løsne elektronet. Det som er igjen, må være nok til at elektronet kommer over motspenningen. Lampa har alltid den samme effekten, så jo mer energi hvert foton har, desto færre fotoner blir det.</p>" },
      { id: "mork2", fram: "Gjennom døra!", verden: "mork", mek: "laas", alarm: true, navn: "To metaller", g: 0, start: { x: 0, y: -4, vx: 15, vy: 0, vinkel: 90 }, tank: 20, utstyr: "uv", maal: "ring",
        felt: [-26, 128, -34, 34], hele: true, program: "lys", typer: ["lys", "skra", "vent"], krystaller: [[32, -7], [54, -7], [82, 7]],
        bakvegg: [[-200, -26], [-200, 26], [200, 26], [200, -26]],
        terreng: [[[-400, -120], [-400, -22], [-60, -22, 1], [180, -22], [400, -24], [400, -120]], [[-400, 22], [-400, 120], [400, 120], [400, 24], [180, 22, 1], [-60, 22]]], plasser: [],
        intro: "Lyset treffer to plater på en gang. Den ene er låsen, den andre er en alarm. Åpne døra uten å vekke alarmen.",
        sporsmal: "Hvilken fotonenergi er stor nok for låsen, men for liten for alarmen? Hvilke bølgelengder er det?",
        hint: "<p>Lang bølgelengde betyr liten fotonenergi. Finn grensen for hver av platene. Den ene grensen gir den lengste bølgelengden du kan bruke, og den andre den korteste.</p>" },

      { id: "rela1", fram: "Medisinen virker!", verden: "rela", mek: "reise", kun: true, navn: "Medisinen", g: 0, start: { x: 0, y: -4, vx: 0, vy: 0, vinkel: 90 }, tank: 1, maal: "ring",
        felt: [-10, 110, -34, 34], hele: true, program: "beta", typer: ["beta"], krystaller: [[25, 0], [50, 0], [75, 0]], terreng: [], plasser: [],
        intro: "Dette er en simulator, for ingen ekte skip kan fly så fort. Du skal frakte medisin mellom to stasjoner. Den holder kortere enn lyset bruker på turen.",
        sporsmal: "Hvor fort må skipet fly for at medisinen fortsatt skal virke når den kommer fram?",
        hint: "<p>Klokka om bord går saktere enn klokkene på stasjonene, sett fra stasjonene. Uttrykk tida på stasjonene ved farten, og tida om bord ved lorentzfaktoren.</p>" },
      { id: "rela2", fram: "Gjennom slusa!", verden: "rela", mek: "sluse", kun: true, navn: "Slusa", g: 0, start: { x: 0, y: -4, vx: 0, vy: 0, vinkel: 90 }, tank: 1, maal: "ring",
        felt: [-10, 110, -34, 34], hele: true, program: "beta", typer: ["beta"], krystaller: [[20, 0], [50, 0], [80, 0]], terreng: [], plasser: [],
        intro: "Et langt skip skal gjennom en kort sluse i simulatoren. Et øyeblikk skal begge portene være lukket samtidig, sett fra slusa.",
        sporsmal: "Hvor fort må skipet fly for å få plass? Og hvilken port lukkes først, sett fra skipet?",
        hint: "<p>Sett fra slusa er skipet kortere enn hvilelengden. Finn lorentzfaktoren som trengs, og så farten. Sett fra skipet er det slusa som er kortere, så portene kan ikke være lukket samtidig der.</p>" },
    ];
    // Ujevne fjell, likt hver gang. Egen tallrekke, så de gamle brettene ikke endrer seg.
    let fro = 11; const tilf = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647 - 0.5; };
    for (const b of nye) {
      b.maal = b.maal || "land"; b.krav = b.krav0 = { ...KRAV }; if (b.ring && !b.ring.y) b.ring.y = 0;
      b.terreng = b.terreng.map((poly) => poly.flatMap((p, i) => {
        const q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.min(24, Math.floor(L / 4)), rett = [p[0], p[1]]; if (n < 2 || p[2] || Math.max(Math.abs(p[0]), Math.abs(q[0])) > 399) return [rett];
        const ut = [rett], nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; for (let j = 1; j < n; j++) { const d = tilf() * 1.7; ut.push([p[0] + ((q[0] - p[0]) * j) / n + nx * d, p[1] + ((q[1] - p[1]) * j) / n + ny * d]); } return ut;
      }));
    }
    D.BANER.push(...nye);
    const lagVelg = (tilfeldig) => (a, b, steg) => +(a + steg * Math.floor(tilfeldig() * (Math.round((b - a) / steg) + 1))).toFixed(4);
    // Svaret fra forrige forsøk skal ikke virke en gang til. vindu(tall) er svarene som gir alle stjernene, og ende sier hvilken av dem en som regner riktig, får.
    const likt = (M, for_, q) => { const x = M.punkt ? M.punkt(for_) : M.vindu(for_)[M.ende], [a, z] = M.vindu(q); return x > a * 0.985 && x < z * 1.015; };
    const nyeTall = (b, tilfeldig = Math.random) => {
      const M = MEK[b.mek], for_ = b.tall, velg = lagVelg(tilfeldig); let q = M.trekk(b, velg, !!b.prove); for (let i = 0; i < 40 && for_ && likt(M, for_, q); i++) q = M.trekk(b, velg, !!b.prove); b.tall = q; if (b.mek === "plattform") b.start = { ...b.start, y: b.tall.H, vy: -b.tall.v0 };
    };
    for (const b of nye) { let f = 5; nyeTall(b, () => { f = (f * 16807) % 2147483647; return f / 2147483647; }); }   // faste tall til spillet trekker nye
    Object.assign(D, { MEK, TILLEGG: tillegg, PAA, nyeTall, METALL, HEIS, PLATT, SKJOLD, KANT, RAMPE, BAKKE, LAMPE, DOR, HJUL, SKINNE: BANE, lysfelt, stralingstetthet, holder, midten, foton, gamma: gam, heisfart, plattformfart, spenningLys });
  }
  if (typeof module !== "undefined" && module.exports) module.exports = utvid; else window.DRAAPE_VERDENER = utvid;
})();
