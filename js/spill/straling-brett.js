// Gullhårplaneten (fysikklab.no/spill/gullhaarplaneten): brettene.
//
// Samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Fila legger brettene til i TREFF.TYPER
// og banen «straling» (Fysikk 1: Stråling og strålingsbalanse) i TREFF.BANER. Figurene ligger i js/spill/figurer.js.
// Eleven regner med Wiens forskyvningslov, Stefan–Boltzmanns lov og strålingsbalansen til en planet.
// Drivhuseffekten bruker ettlagsmodellen fra simuleringen Energibalanse (js/energibalanse.js): atmosfæren tar opp
// andelen f av varmestrålingen fra bakken, og da blir T_s⁴ = (1 − α)S/(4σ) · 2/(2 − f).
// Konstantene er de samme som i formelsamlingen på siden (bygg/formelsamling.py).
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3, vit, sif, grad } = TREFF;
  const { pil, termometer, stjerne, stjernefarge, planet, logmaaler } = TREFF.fig;
  const SIGMA = 5.67e-8, WIEN = 2.9e-3, RSOL = 6.96e8;
  const HCK = (6.63e-34 * 3.0e8) / 1.38e-23;   // hc/k i m·K, til Planck-kurven i figuren
  const T = 3;
  const OMR = { x0: 0, x1: 100, y0: 0, y1: 52 };
  const GRENSE = TREFF.TREFFGRENSE;
  const fram = (t) => Math.min(1, Math.max(0, t / T));
  const myk = (u) => 1 - (1 - u) ** 3;
  const kelvin = (x) => `${k(x)} K`;
  const L26 = (p) => p.a * 1e26;
  const Lexp = (p) => p.a * 10 ** p.e;
  // Likevektstemperaturen til en planet uten atmosfære, og med ettlagsatmosfære
  const Te = (S, al) => ((S * (1 - al)) / (4 * SIGMA)) ** 0.25;
  const Ts = (S, al, f) => (((S * (1 - al)) / (4 * SIGMA)) * 2 / (2 - f)) ** 0.25;

  // ------------------------------------------------------------ Tegning
  // Planeten med innstråling, refleksjon og varmestråling. o: { S, al, f (atmosfære eller null), Tv (temperaturen
  // som vises, null = ukjent), u, ter (termometer: mal, lo, hi) }
  function planetbilde(d, o) {
    const { c, f, X, Y } = d, px = 40, py = 26, Tv = o.Tv;
    if (o.f !== null && o.f !== undefined) {
      c.fillStyle = `rgba(140, 170, 200, ${0.12 + 0.5 * Math.min(1, Math.max(0, o.f))})`;
      c.beginPath(); c.arc(X(px), Y(py), Math.max(13 * d.s, 30), 0, 2 * Math.PI); c.fill();
      d.tekst(X(px), Y(py) - Math.max(13 * d.s, 30) - 9, o.ftekst || `atmosfæren tar opp ${k(100 * o.f)} %`, "center", f.dempet, 11);
    }
    planet(d, px, py, 9, Tv);
    pil(d, 4, 44, 31, 31, "rgb(230, 170, 40)", 3);
    d.tekst(X(4), Y(47.5), `S = ${o.S} W/m²`, "left", "rgb(190, 130, 20)", 12);
    if (o.al !== null) { pil(d, 31, 23, 10, 12, "rgb(150, 160, 175)", 1 + 4 * o.al); d.tekst(X(9), Y(8.5), o.altekst || `α = ${k(o.al, 2)}`, "left", f.dempet, 12); }
    if (Tv !== null) { pil(d, 49, 31, 64, 44, f.f1, 1 + 4 * Math.min(1.5, (Tv / 300) ** 4)); d.tekst(X(65), Y(47.5), "varmestråling", "center", f.f1, 12); }
    termometer(d, 84, { min: 150, maks: 450, steg: 50, verdi: Tv, soner: [[273, "0 °C"], [373, "100 °C"]], ...o.ter });
    if (Tv !== null && o.u >= 1) d.tekst(X(40), Y(6), Tv < 263 ? "Isplanet" : Tv < 313 ? "Flytende vann er mulig" : Tv < 373 ? "Varm og tørr" : "Glovarm", "center", f.blekk, 13);
  }
  // Planck-kurve (relativ) for temperaturen Tk fra 100 til 3000 nm
  function planck(d, x0, x1, y0, y1, Tk, farge) {
    const { c, X, Y } = d, xl = (l) => x0 + ((x1 - x0) * (l - 100)) / 2900, B = (l) => 1 / ((l * 1e-9) ** 5 * (Math.exp(HCK / (l * 1e-9 * Tk)) - 1));
    const topp = B(Math.min(3000, Math.max(100, (WIEN / Tk) * 1e9)));
    c.strokeStyle = farge; c.lineWidth = 2.5; c.beginPath();
    for (let l = 100; l <= 3000; l += 10) { const y = y0 + ((y1 - y0) * B(l)) / topp; l === 100 ? c.moveTo(X(xl(l)), Y(y)) : c.lineTo(X(xl(l)), Y(y)); }
    c.stroke();
    return xl;
  }

  // ------------------------------------------------------------ Brettene
  const NYE = {
    wien: {
      navn: "Stjernefargen",
      gen: (r) => ({ l: r.heltall(250, 1200, 10) }),
      fasit: (p) => WIEN / (p.l * 1e-9),
      symbol: "T", enhet: "K",
      tekst: (p) => `Du måler spekteret fra en stjerne. Strålingen er sterkest ved bølgelengden ${sif(p.l)} nm. Hva er overflatetemperaturen til stjerna? Wiens konstant er a = 2,90 · 10⁻³ K·m.`,
      losning: (p) => ["Wiens forskyvningslov: λ<sub>topp</sub> = a/T, så T = a/λ<sub>topp</sub>. Husk å gjøre om nm til m.",
        `T = 2,90 · 10⁻³ K·m / (${sif(p.l)} · 10⁻⁹ m) = ${t3(NYE.wien.fasit(p))} K`],
      scene(p, Tk) {
        const fasit = NYE.wien.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { c, f, X, Y } = d, xl = (l) => 30 + (66 * (l - 100)) / 2900;
            stjerne(d, 12, 32, 4, u > 0 ? stjernefarge(Tk) : "rgb(255, 235, 200)");
            c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(30), Y(46)); c.lineTo(X(30), Y(10)); c.lineTo(X(96), Y(10)); c.stroke();
            for (const l of [100, 500, 1000, 1500, 2000, 2500, 3000]) d.tekst(X(xl(l)), Y(10) + 12, `${l}`, "center", f.dempet, 11);
            d.tekst(X(63), Y(10) + 26, "bølgelengde (nm)", "center", f.dempet, 11);
            c.fillStyle = "rgba(200, 200, 255, 0.18)"; c.fillRect(X(xl(380)), Y(46), X(xl(750)) - X(xl(380)), Y(10) - Y(46));
            d.tekst(X(xl(565)), Y(48), "synlig", "center", f.dempet, 11);
            c.strokeStyle = f.f2; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(X(xl(p.l)), Y(10)); c.lineTo(X(xl(p.l)), Y(44)); c.stroke(); c.setLineDash([]);
            d.tekst(X(xl(p.l)) + 5, Y(42), `målt topp: ${sif(p.l)} nm`, "left", f.f2, 12);
            if (u > 0 && Tk > 0) {
              const Tn = 1500 + (Tk - 1500) * myk(u);
              planck(d, 30, 96, 10, 10 + 30 * Math.min(1, u * 2), Tn, f.f1);
              const lt = (WIEN / Tn) * 1e9;
              if (lt >= 100 && lt <= 3000) { c.fillStyle = f.f1; c.beginPath(); c.arc(X(xl(lt)), Y(40), 4, 0, 2 * Math.PI); c.fill(); }
              d.tekst(X(12), Y(18), `T = ${kelvin(Tn)}`, "center", f.f1, 13);
            } else d.tekst(X(12), Y(18), "T = ?", "center", f.f1, 13);
            if (u >= 1) d.tekst(X(12), Y(12), `riktig: ${kelvin(fasit)}`, "center", f.f2, 12);
          },
        };
      },
      utfall(p, Tk) {
        const fasit = NYE.wien.fasit(p);
        if (TREFF.avvik(Tk, fasit) <= 0.005) return `Riktig. Med ${kelvin(fasit)} ligger toppen akkurat på ${sif(p.l)} nm.`;
        return `Med ${kelvin(Tk)} ligger toppen på ${t3((WIEN / Tk) * 1e9)} nm, ikke på ${sif(p.l)} nm.`;
      },
    },
    stjerneradius: {
      navn: "Kjempe eller dverg",
      gen: (r) => {
        const p = { a: r.tall(1, 9.9, 1), e: r.heltall(25, 28), T: r.heltall(3000, 12000, 100) }, R = NYE.stjerneradius.fasit(p) / RSOL;
        return R >= 0.1 && R <= 20 ? p : null;
      },
      fasit: (p) => Math.sqrt(Lexp(p) / (4 * Math.PI * SIGMA * p.T ** 4)),
      symbol: "R", enhet: "m",
      tekst: (p) => `En stjerne har overflatetemperaturen ${sif(p.T)} K og stråler ut effekten ${vit(Lexp(p))} W. Hvor stor radius har stjerna? Stefan–Boltzmanns konstant er σ = 5,67 · 10⁻⁸ W/(m²·K⁴).`,
      losning: (p) => ["Stjerna stråler fra hele overflaten: L = 4πR²σT⁴. Løs for R.",
        `R = √(L/(4πσT⁴)) = √(${vit(Lexp(p))} W / (4π · 5,67 · 10⁻⁸ W/(m²·K⁴) · (${sif(p.T)} K)⁴))`,
        `R = ${vit(NYE.stjerneradius.fasit(p))} m`],
      scene(p, R) {
        const fasit = NYE.stjerneradius.fasit(p), rr = (x) => Math.min(22, 5 * Math.sqrt(x / RSOL));
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { c, f, X, Y } = d;
            stjerne(d, 14, 30, 5, "rgb(255, 225, 120)", 0.3);
            d.tekst(X(14), Y(18), "Sola", "center", f.dempet, 12);
            if (u > 0 && R > 0) {
              stjerne(d, 60, 30, rr(R) * myk(u) + 0.3, stjernefarge(p.T), 0.3);
              d.tekst(X(60), Y(4), `${u >= 1 ? "ditt svar: " : ""}${vit(R * myk(u) || R)} m = ${t3((R * myk(u)) / RSOL)} solradier`, "center", f.f1, 12);
            } else d.tekst(X(60), Y(30), "?", "center", f.f1, 24);
            if (u >= 1) { c.strokeStyle = f.f2; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.arc(X(60), Y(30), Math.max(rr(fasit) * d.s, 10), 0, 2 * Math.PI); c.stroke(); c.setLineDash([]); d.tekst(X(60), Y(48), `riktig: ${vit(fasit)} m`, "center", f.f2, 12); }
          },
        };
      },
      utfall(p, R) {
        const fasit = NYE.stjerneradius.fasit(p);
        if (TREFF.avvik(R, fasit) <= 0.005) return `Riktig. Stjerna er ${t3(fasit / RSOL)} ganger så stor som sola.`;
        return `Stjerna har radius ${vit(fasit)} m, ${t3(fasit / RSOL)} solradier. Ditt svar var ${vit(R)} m.`;
      },
    },
    innstraling: {
      navn: "Innstrålingen",
      gen: (r) => {
        const p = { a: r.tall(0.5, 9.9, 1), r: r.tall(0.5, 3, 2) }, I = NYE.innstraling.fasit(p);
        return I >= 200 && I <= 5000 ? p : null;
      },
      fasit: (p) => L26(p) / (4 * Math.PI * (p.r * 1e11) ** 2),
      symbol: "S", enhet: "W/m²",
      tekst: (p) => `En stjerne stråler ut effekten ${vit(L26(p))} W. En planet går i bane ${sif(p.r)} · 10¹¹ m fra stjerna. Hvor stor er innstrålingen (solkonstanten) ved planeten?`,
      losning: (p) => ["Strålingen fra stjerna fordeler seg på en kuleflate med radius r: S = L/(4πr²).",
        `S = ${vit(L26(p))} W / (4π · (${sif(p.r)} · 10¹¹ m)²) = ${t3(NYE.innstraling.fasit(p))} W/m²`],
      scene(p, I) {
        const fasit = NYE.innstraling.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { c, f, X, Y } = d, xp = 22 + 22 * p.r;
            stjerne(d, 10, 32, 3.5, "rgb(255, 225, 120)");
            c.strokeStyle = "rgba(230, 170, 40, 0.5)"; c.lineWidth = 1.5;
            for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(X(14), Y(32 + i)); c.lineTo(X(xp - 4), Y(32 + i * 2.5)); c.stroke(); }
            planet(d, xp, 32, 3, null);
            d.strek(10, 22, xp, 22, `r = ${sif(p.r)} · 10¹¹ m`);
            d.tekst(X(10), Y(42), `L = ${vit(L26(p))} W`, "center", f.blekk, 12);
            if (u > 0) d.tekst(X(xp), Y(42), `${t3(I)} W/m²`, "center", f.f1, 13);
            if (u >= 1) d.tekst(X(88), Y(46), "Jorda: 1361 W/m²", "center", f.dempet, 12);
            logmaaler(d, { x0: 20, x1: 92, y: 8, svar: I, fasit, u, fmt: (v) => `${t3(v)} W/m²` });
          },
        };
      },
      utfall(p, I) {
        const fasit = NYE.innstraling.fasit(p);
        if (TREFF.avvik(I, fasit) <= 0.005) return `Riktig. Planeten får ${t3(fasit)} W/m².`;
        if (TREFF.avvik(I, fasit * 4) <= 0.02) return `Planeten får ${t3(fasit)} W/m². Husk at kuleflaten er 4πr².`;
        return `Planeten får ${t3(fasit)} W/m², ikke ${t3(I)} W/m².`;
      },
    },
    likevekt: {
      navn: "Likevektstemperaturen",
      gen: (r) => ({ S: r.heltall(400, 3000, 10), al: r.tall(0.2, 0.7, 2) }),
      fasit: (p) => Te(p.S, p.al),
      symbol: "T", enhet: "K",
      tekst: (p) => `En planet uten atmosfære får innstrålingen S = ${sif(p.S)} W/m². Albedoen er α = ${sif(p.al)}. Hvilken temperatur får planeten når den er i strålingsbalanse? Regn med at hele planeten har samme temperatur.`,
      losning: (p) => ["Planeten tar imot (1 − α)S·πR² og stråler ut σT⁴·4πR². I balanse er de like: T = ((1 − α)S/(4σ))^(1/4).",
        `T = ((1 − ${sif(p.al)}) · ${sif(p.S)} W/m² / (4 · 5,67 · 10⁻⁸ W/(m²·K⁴)))^(1/4) = ${t3(NYE.likevekt.fasit(p))} K`],
      scene(p, Tk) {
        const fasit = NYE.likevekt.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), ferdig = u >= 1;
            planetbilde(d, { S: p.S, al: p.al, f: null, Tv: u > 0 ? 150 + (Tk - 150) * myk(u) : null, u,
              ter: ferdig ? { lo: fasit * (1 - GRENSE), hi: fasit * (1 + GRENSE), mal: fasit, malTekst: `riktig: ${kelvin(fasit)}` } : {} });
          },
        };
      },
      utfall(p, Tk) {
        const fasit = NYE.likevekt.fasit(p);
        if (TREFF.avvik(Tk, fasit) <= 0.005) return `Riktig. Planeten får ${kelvin(fasit)}, det er ${k(fasit - 273)} °C.`;
        return `Planeten får ${kelvin(fasit)}, ikke ${kelvin(Tk)}.`;
      },
    },
    albedo: {
      navn: "Skyene",
      gen: (r) => {
        const p = { S: r.heltall(500, 3000, 10), T: r.heltall(180, 330) }, al = NYE.albedo.fasit(p);
        // Feilen «svarer med 1 − α» skal gi et annet svar
        return al >= 0.1 && al <= 0.8 && Math.abs(al - 0.5) >= 0.03 ? p : null;
      },
      fasit: (p) => 1 - (4 * SIGMA * p.T ** 4) / p.S,
      symbol: "α", enhet: "",
      tekst: (p) => `En planet uten atmosfære får innstrålingen S = ${sif(p.S)} W/m². Du måler at likevektstemperaturen er ${sif(p.T)} K. Hvor stor er albedoen til planeten, altså hvor stor andel av sollyset reflekteres?`,
      losning: (p) => ["Strålingsbalansen er (1 − α)S·πR² = σT⁴·4πR². Løs for α: α = 1 − 4σT⁴/S.",
        `4σT⁴ = 4 · 5,67 · 10⁻⁸ W/(m²·K⁴) · (${sif(p.T)} K)⁴ = ${t3(4 * SIGMA * p.T ** 4)} W/m²`,
        `α = 1 − ${t3(4 * SIGMA * p.T ** 4)} / ${sif(p.S)} = ${t3(NYE.albedo.fasit(p))}`],
      scene(p, al) {
        const fasit = NYE.albedo.fasit(p), a = Math.min(al, 0.999);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), av = 0.5 + (a - 0.5) * myk(u);
            planetbilde(d, { S: p.S, al: u > 0 ? av : 0.5, altekst: u > 0 ? `α = ${k(u >= 1 ? al : av, 2)}` : "α = ?", f: null, Tv: u > 0 ? Te(p.S, av) : null, u,
              ter: { mal: p.T, malTekst: `mål: ${sif(p.T)} K`, lo: Te(p.S, fasit * (1 + GRENSE)), hi: Te(p.S, fasit * (1 - GRENSE)) } });
          },
        };
      },
      utfall(p, al) {
        const fasit = NYE.albedo.fasit(p);
        if (TREFF.avvik(al, fasit) <= 0.005) return `Riktig. Med α = ${t3(fasit)} blir planeten ${sif(p.T)} K.`;
        if (al >= 1) return `Med α = ${t3(al)} blir alt lyset reflektert. Riktig albedo er ${t3(fasit)}.`;
        return `Med α = ${t3(al)} blir planeten ${kelvin(Te(p.S, al))}. Målet var ${sif(p.T)} K.`;
      },
    },
    avstand: {
      navn: "Gullhårsonen",
      gen: (r) => ({ a: r.tall(0.5, 9.9, 1), al: r.tall(0.2, 0.5, 2), T: r.heltall(250, 300) }),
      fasit: (p) => Math.sqrt((L26(p) * (1 - p.al)) / (16 * Math.PI * SIGMA * p.T ** 4)),
      symbol: "r", enhet: "m",
      tekst: (p) => `En stjerne stråler ut effekten ${vit(L26(p))} W. Du vil plassere en planet med albedo ${sif(p.al)} og uten atmosfære slik at likevektstemperaturen blir ${sif(p.T)} K. Hvor langt fra stjerna må planeten gå i bane?`,
      losning: (p) => {
        const S = (4 * SIGMA * p.T ** 4) / (1 - p.al);
        return ["Finn først hvor stor innstråling planeten trenger: (1 − α)S = 4σT⁴. Så gir S = L/(4πr²) avstanden.",
          `S = 4σT⁴/(1 − α) = 4 · 5,67 · 10⁻⁸ W/(m²·K⁴) · (${sif(p.T)} K)⁴ / ${k(1 - p.al, 2)} = ${t3(S)} W/m²`,
          `r = √(L/(4πS)) = √(${vit(L26(p))} W / (4π · ${t3(S)} W/m²)) = ${vit(NYE.avstand.fasit(p))} m`];
      },
      scene(p, rs) {
        const fasit = NYE.avstand.fasit(p), Tr = (r) => ((L26(p) * (1 - p.al)) / (16 * Math.PI * SIGMA * r * r)) ** 0.25;
        const xr = (r) => 8 + 58 * Math.min(1, Math.max(0, Math.log(r / (fasit / 4)) / Math.log(16)));
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { c, f, X, Y } = d;
            stjerne(d, 6, 30, 3, "rgb(255, 225, 120)");
            d.tekst(X(6), Y(20), `${vit(L26(p))} W`, "center", f.blekk, 12);
            if (u > 0 && rs > 0) {
              const r = Math.exp(Math.log(fasit / 4) + (Math.log(rs) - Math.log(fasit / 4)) * myk(u)), Tn = Tr(r);
              planet(d, xr(r), 30, 2.5, Tn);
              d.tekst(X(xr(r)), Y(40), `${vit(u >= 1 ? rs : r)} m`, "center", f.f1, 12);
              if (u >= 1) { c.strokeStyle = f.f2; c.lineWidth = 2; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(X(xr(fasit)), Y(22)); c.lineTo(X(xr(fasit)), Y(36)); c.stroke(); c.setLineDash([]); d.tekst(X(xr(fasit)), Y(18), `riktig: ${vit(fasit)} m`, "center", f.f2, 12); }
              termometer(d, 84, { min: 150, maks: 450, steg: 50, verdi: Tn, mal: p.T, malTekst: `mål: ${sif(p.T)} K`, lo: Tr(fasit * (1 + GRENSE)), hi: Tr(fasit * (1 - GRENSE)), soner: [[273, "0 °C"], [373, "100 °C"]] });
            } else termometer(d, 84, { min: 150, maks: 450, steg: 50, verdi: null, mal: p.T, malTekst: `mål: ${sif(p.T)} K`, soner: [[273, "0 °C"], [373, "100 °C"]] });
          },
        };
      },
      utfall(p, rs) {
        const fasit = NYE.avstand.fasit(p), Tn = ((L26(p) * (1 - p.al)) / (16 * Math.PI * SIGMA * rs * rs)) ** 0.25;
        if (TREFF.avvik(rs, fasit) <= 0.005) return `Riktig. Planeten får ${sif(p.T)} K, det er ${k(p.T - 273)} °C.`;
        return `I den avstanden blir planeten ${kelvin(Tn)}. Målet var ${sif(p.T)} K.`;
      },
    },
    drivhus: {
      navn: "Drivhuset",
      gen: (r) => ({ S: r.heltall(500, 2500, 10), al: r.tall(0.2, 0.6, 2), f: r.tall(0.5, 0.95, 2) }),
      fasit: (p) => Ts(p.S, p.al, p.f),
      symbol: "T", enhet: "K",
      tekst: (p) => `En planet får innstrålingen S = ${sif(p.S)} W/m² og har albedo ${sif(p.al)}. Atmosfæren slipper gjennom sollyset, men tar opp ${sif(100 * p.f)} % av varmestrålingen fra bakken. Bruk ettlagsmodellen. Hvilken temperatur får bakken?`,
      losning: (p) => ["I ettlagsmodellen er T<sub>s</sub>⁴ = T<sub>e</sub>⁴ · 2/(2 − f), der T<sub>e</sub>⁴ = (1 − α)S/(4σ) er likevektstemperaturen uten atmosfære.",
        `T<sub>e</sub> = ((1 − ${sif(p.al)}) · ${sif(p.S)} W/m² / (4σ))^(1/4) = ${t3(Te(p.S, p.al))} K`,
        `T<sub>s</sub> = ${t3(Te(p.S, p.al))} K · (2/(2 − ${sif(p.f)}))^(1/4) = ${t3(NYE.drivhus.fasit(p))} K`],
      scene(p, Tk) {
        const fasit = NYE.drivhus.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t);
            planetbilde(d, { S: p.S, al: p.al, f: p.f, Tv: u > 0 ? 150 + (Tk - 150) * myk(u) : null, u,
              ter: u >= 1 ? { lo: fasit * (1 - GRENSE), hi: fasit * (1 + GRENSE), mal: fasit, malTekst: `riktig: ${kelvin(fasit)}` } : {} });
          },
        };
      },
      utfall(p, Tk) {
        const fasit = NYE.drivhus.fasit(p), e = Te(p.S, p.al);
        if (TREFF.avvik(Tk, fasit) <= 0.005) return `Riktig. Bakken får ${kelvin(fasit)}. Uten atmosfære ville den fått ${kelvin(e)}.`;
        if (TREFF.avvik(Tk, e) <= 0.02) return `Det er temperaturen uten atmosfære. Med atmosfæren blir bakken ${kelvin(fasit)}.`;
        return `Bakken får ${kelvin(fasit)}, ikke ${kelvin(Tk)}.`;
      },
    },
    drivhusf: {
      navn: "Atmosfæren",
      gen: (r) => {
        const p = { S: r.heltall(500, 2500, 10), al: r.tall(0.2, 0.6, 2), T: r.heltall(250, 330) }, f = NYE.drivhusf.fasit(p);
        return f >= 0.3 && f <= 0.95 ? p : null;
      },
      fasit: (p) => 2 - (2 * p.S * (1 - p.al)) / (4 * SIGMA * p.T ** 4),
      symbol: "f", enhet: "",
      tekst: (p) => `En planet får innstrålingen S = ${sif(p.S)} W/m² og har albedo ${sif(p.al)}. Du vil at bakken skal få temperaturen ${sif(p.T)} K. Bruk ettlagsmodellen. Hvor stor andel f av varmestrålingen fra bakken må atmosfæren ta opp?`,
      losning: (p) => {
        const e4 = (p.S * (1 - p.al)) / (4 * SIGMA);
        return ["I ettlagsmodellen er T<sub>s</sub>⁴ = T<sub>e</sub>⁴ · 2/(2 − f). Løs for f: f = 2 − 2T<sub>e</sub>⁴/T<sub>s</sub>⁴.",
          `T<sub>e</sub>⁴ = (1 − α)S/(4σ) = ${vit(e4)} K⁴, og T<sub>s</sub>⁴ = ${vit(p.T ** 4)} K⁴`,
          `f = 2 − 2 · ${vit(e4)} / ${vit(p.T ** 4)} = ${t3(NYE.drivhusf.fasit(p))}`];
      },
      scene(p, fs) {
        const fasit = NYE.drivhusf.fasit(p), ff = Math.min(fs, 1.999);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), fv = ff * myk(u);
            planetbilde(d, { S: p.S, al: p.al, f: u > 0 ? Math.min(fv, 1) : 0, ftekst: u > 0 ? `f = ${k(u >= 1 ? fs : fv, 2)}` : "f = ?", Tv: u > 0 ? Ts(p.S, p.al, fv) : null, u,
              ter: { mal: p.T, malTekst: `mål: ${sif(p.T)} K`, lo: Ts(p.S, p.al, fasit * (1 - GRENSE)), hi: Ts(p.S, p.al, Math.min(1.999, fasit * (1 + GRENSE))) } });
          },
        };
      },
      utfall(p, fs) {
        const fasit = NYE.drivhusf.fasit(p);
        if (TREFF.avvik(fs, fasit) <= 0.005) return `Riktig. Med f = ${t3(fasit)} blir bakken ${sif(p.T)} K.`;
        if (fs > 1) return `En atmosfære kan ikke ta opp mer enn alt (f = 1). Riktig svar er f = ${t3(fasit)}.`;
        return `Med f = ${t3(fs)} blir bakken ${kelvin(Ts(p.S, p.al, fs))}. Målet var ${sif(p.T)} K.`;
      },
    },
  };
  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = def; }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.straling = { navn: "Fysikk 1: Stråling og strålingsbalanse", brett: ["wien", "stjerneradius", "innstraling", "likevekt", "albedo", "avstand", "drivhus", "drivhusf"] };
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./figurer.js"));
