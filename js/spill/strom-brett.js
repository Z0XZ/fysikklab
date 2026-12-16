// La det bli lys (fysikklab.no/spill/la-det-bli-lys): brettene.
//
// Samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Fila legger brettene til i TREFF.TYPER
// og banen «strom» (Fysikk 1: Elektrisitet) i TREFF.BANER. Eleven regner ut én størrelse i kretsen, og kretsen
// kobles med svaret: lampa lyser like sterkt som effekten den får, sikringen går og målerne viser hva som skjedde.
// Figurene bruker egne koordinater (0–100 bortover, 0–52 oppover), og tiden t går fra 0 til T i animasjonen.
// Startbildet er t = 0: Da går det ingen strøm, og målerne viser bare det som står i oppgaven.
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3, tall, sif, grad } = TREFF;
  const T = 2.5;                                   // animasjonens lengde i «sekunder»
  const RHO = 1.7e-8;                              // resistiviteten til kobber (Ωm), som i oppgaveteksten
  const OMR = { x0: 0, x1: 100, y0: 0, y1: 52 };
  const fram = (t) => Math.min(1, Math.max(0, t / T));
  const myk = (u) => 1 - (1 - u) ** 3;
  const GRENSE = TREFF.TREFFGRENSE;

  // ------------------------------------------------------------ Tegning
  function ledning(d, pts, farge) {
    const { c, f, X, Y } = d;
    c.strokeStyle = farge || f.blekk; c.lineWidth = 2; c.setLineDash([]); c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))));
    c.stroke();
  }
  function motstand(d, x, y, vert, tekst, farge) {
    const { c, f, X, Y, s } = d, L = Math.max(10 * s, 34), B = Math.max(3.4 * s, 12);
    const w = vert ? B : L, h = vert ? L : B;
    c.fillStyle = f.flate; c.strokeStyle = farge || f.blekk; c.lineWidth = 2;
    c.fillRect(X(x) - w / 2, Y(y) - h / 2, w, h); c.strokeRect(X(x) - w / 2, Y(y) - h / 2, w, h);
    if (tekst) d.tekst(vert ? X(x) + w / 2 + 8 : X(x), vert ? Y(y) : Y(y) - h / 2 - 11, tekst, vert ? "left" : "center", farge || f.blekk, 13);
  }
  function lampe(d, x, y, glod, rok, tekst) {
    const { c, f, X, Y, s } = d, r = Math.max(3 * s, 11), px = X(x), py = Y(y);
    if (glod > 0.01 && !rok) {
      const a = Math.min(1, glod) * 0.85, R = r * (1.5 + 1.6 * Math.min(glod, 1.4));
      const gr = c.createRadialGradient(px, py, r * 0.4, px, py, R);
      gr.addColorStop(0, `rgba(255, 200, 40, ${a})`); gr.addColorStop(1, "rgba(255, 200, 40, 0)");
      c.fillStyle = gr; c.beginPath(); c.arc(px, py, R, 0, 2 * Math.PI); c.fill();
    }
    c.fillStyle = glod > 0.01 && !rok ? `rgba(255, 214, 90, ${0.35 + 0.6 * Math.min(1, glod)})` : f.flate;
    c.strokeStyle = f.blekk; c.lineWidth = 2; c.beginPath(); c.arc(px, py, r, 0, 2 * Math.PI); c.fill(); c.stroke();
    const q = r * 0.7;
    c.beginPath();
    if (rok) { c.moveTo(px - q, py - q); c.lineTo(px - q * 0.2, py - q * 0.2); c.moveTo(px + q * 0.2, py + q * 0.2); c.lineTo(px + q, py + q); c.moveTo(px + q, py - q); c.lineTo(px + q * 0.25, py - q * 0.1); c.moveTo(px - q * 0.3, py + q * 0.15); c.lineTo(px - q, py + q); }
    else { c.moveTo(px - q, py - q); c.lineTo(px + q, py + q); c.moveTo(px + q, py - q); c.lineTo(px - q, py + q); }
    c.stroke();
    if (tekst) d.tekst(px, py + r + 13, tekst, "center", f.dempet, 12);
  }
  // Batteri: lang strek (+) og kort, tykk strek (−) på tvers av ledningen
  function batteri(d, x, y, vert, tekst) {
    const { c, f, X, Y, s } = d, L = Math.max(4 * s, 16), Kt = Math.max(2.2 * s, 9), gap = Math.max(0.9 * s, 4);
    const px = X(x), py = Y(y);
    c.fillStyle = f.flate;
    if (vert) c.fillRect(px - L, py - gap * 1.6, 2 * L, gap * 3.2); else c.fillRect(px - gap * 1.6, py - L, gap * 3.2, 2 * L);
    c.strokeStyle = f.blekk; c.lineWidth = 2; c.beginPath();
    if (vert) { c.moveTo(px - L, py - gap); c.lineTo(px + L, py - gap); } else { c.moveTo(px - gap, py - L); c.lineTo(px - gap, py + L); }
    c.stroke(); c.lineWidth = 5; c.beginPath();
    if (vert) { c.moveTo(px - Kt, py + gap); c.lineTo(px + Kt, py + gap); } else { c.moveTo(px + gap, py - Kt); c.lineTo(px + gap, py + Kt); }
    c.stroke();
    if (tekst) d.tekst(vert ? px - L - 8 : px, vert ? py : py - L - 11, tekst, vert ? "right" : "center", f.blekk, 13);
  }
  function maaler(d, x, y, bokstav, verdi, side = "under") {
    const { c, f, X, Y, s } = d, r = Math.max(2.8 * s, 11), px = X(x), py = Y(y);
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2;
    c.beginPath(); c.arc(px, py, r, 0, 2 * Math.PI); c.fill(); c.stroke();
    d.tekst(px, py + 1, bokstav, "center", f.blekk, 14);
    if (verdi) {
      const [tx, ty, j] = side === "under" ? [px, py + r + 13, "center"] : side === "over" ? [px, py - r - 11, "center"] : side === "høyre" ? [px + r + 7, py, "left"] : [px - r - 7, py, "right"];
      d.tekst(tx, ty, verdi, j, f.f2, 13);
    }
  }
  // Vannrett skala med målfelt [lo, hi] og en markør for verdien (null = ingen markør)
  function skala(d, o) {
    const { c, f, X, Y } = d, x0 = o.x0, x1 = o.x1, y = o.y;
    const xv = (v) => x0 + ((x1 - x0) * (Math.min(Math.max(v, o.min), o.max) - o.min)) / (o.max - o.min);
    if (o.lo !== undefined) { c.fillStyle = f.f2; c.globalAlpha = 0.25; c.fillRect(X(xv(o.lo)), Y(y) - 7, Math.max(3, X(xv(o.hi)) - X(xv(o.lo))), 14); c.globalAlpha = 1; }
    c.strokeStyle = f.dempet; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x1), Y(y)); c.stroke();
    for (const v of [o.min, o.max]) { c.beginPath(); c.moveTo(X(xv(v)), Y(y) - 5); c.lineTo(X(xv(v)), Y(y) + 5); c.stroke(); d.tekst(X(xv(v)), Y(y) + 15, o.fmt(v), "center", f.dempet, 11); }
    if (o.mal !== undefined) {
      c.strokeStyle = f.f2; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(xv(o.mal)), Y(y) - 9); c.lineTo(X(xv(o.mal)), Y(y) + 9); c.stroke();
      d.tekst(X(xv(o.mal)), Y(y) + 15, o.malTekst || o.fmt(o.mal), "center", f.f2, 11);
    }
    d.tekst(X(x0) - 8, Y(y), o.etikett, "right", f.blekk, 12);
    if (o.verdi !== null && o.verdi !== undefined) {
      const px = X(xv(o.verdi)), py = Y(y) - 9;
      c.fillStyle = f.f1; c.beginPath(); c.moveTo(px, py + 1); c.lineTo(px - 6, py - 9); c.lineTo(px + 6, py - 9); c.closePath(); c.fill();
      d.tekst(px, py - 18, o.fmt(o.verdi), "center", f.f1, 12);
    }
  }
  // Mellomrom som tusenskille i tall fra 10 000 og oppover: 18590 → "18 590"
  const tusen = (x) => (Math.abs(x) >= 10000 ? String(x).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(x));

  // ------------------------------------------------------------ Brettene
  const LAMPE_U = [3.0, 4.5, 6.0, 9.0, 12.0], BATT_U = [9.0, 12.0, 24.0];
  const SIKRING = [10, 13, 16, 20];
  const APPARAT = ["TV-en", "datamaskinen", "kjøleskapet", "lampene"], APPNAVN = ["TV", "Datamaskin", "Kjøleskap", "Lamper"];
  const AREAL = [1.5, 2.5];

  const NYE = {
    formotstand: {
      navn: "Formotstanden",
      gen: (r) => {
        const p = { UL: LAMPE_U[r.heltall(0, 4)], P: r.tall(0.5, 6, 1), U: BATT_U[r.heltall(0, 2)] };
        // Batteriet må ha klart høyere spenning, og «R = U_L²/P» (resistansen i lampa) skal ikke gi riktig svar
        return p.U >= 1.3 * p.UL && Math.abs(p.U - 2 * p.UL) >= 0.05 * p.UL ? p : null;
      },
      fasit: (p) => ((p.U - p.UL) * p.UL) / p.P,
      symbol: "R", enhet: "Ω",
      tekst: (p) => `En lampe er merket «${sif(p.UL)} V, ${sif(p.P)} W». Den skal lyse normalt, men du har bare et batteri på ${sif(p.U)} V. Hvor stor motstand må du koble i serie med lampa? Regn med at resistansen i lampa er konstant, og se bort fra den indre resistansen i batteriet.`,
      losning: (p) => {
        const I = p.P / p.UL;
        return ["Lampa skal ha spenningen U<sub>L</sub> og effekten P, så strømmen er I = P/U<sub>L</sub>. Den samme strømmen går gjennom motstanden, som skal ta resten av spenningen.",
          `I = ${sif(p.P)} W / ${sif(p.UL)} V = ${t3(I)} A`,
          `Spenningen over motstanden: U<sub>R</sub> = ${sif(p.U)} V − ${sif(p.UL)} V = ${k(p.U - p.UL, 1)} V`,
          `R = U<sub>R</sub>/I = ${k(p.U - p.UL, 1)} V / ${t3(I)} A = ${t3(NYE.formotstand.fasit(p))} Ω`];
      },
      krets(p, R) {
        const RL = (p.UL * p.UL) / p.P, I = p.U / (R + RL), PL = I * I * RL;
        return { I, PL, UL: I * RL, andel: PL / p.P, rok: PL > 1.15 * p.P };
      },
      scene(p, R) {
        const kr = NYE.formotstand.krets(p, R), fasit = NYE.formotstand.fasit(p);
        const lo = NYE.formotstand.krets(p, fasit * (1 + GRENSE)).andel, hi = NYE.formotstand.krets(p, fasit * (1 - GRENSE)).andel;
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0, glod = kr.andel * myk(Math.min(1, u / 0.6)), rok = kr.rok && u > 0.6;
            ledning(d, [[20, 18], [20, 44], [80, 44], [80, 18], [20, 18]]);
            batteri(d, 20, 31, false, `${sif(p.U)} V`);
            motstand(d, 50, 44, false, paa ? `R = ${t3(R)} Ω` : "R = ?", d.f.f1);
            lampe(d, 80, 31, rok ? 0 : glod, rok, `${sif(p.UL)} V, ${sif(p.P)} W`);
            maaler(d, 50, 18, "A", paa ? `${t3(kr.I * Math.min(1, u / 0.6))} A` : "");
            skala(d, { x0: 30, x1: 90, y: 6, min: 0, max: 2, lo, hi, mal: 1, malTekst: "normalt", verdi: paa ? Math.min(kr.andel, 2) * myk(Math.min(1, u / 0.6)) : null, etikett: "Lysstyrke", fmt: (v) => `${k(100 * v)} %` });
            if (rok) d.tekst(d.X(80), d.Y(40), "Pæra røk!", "center", d.f.f1, 13);
          },
        };
      },
      utfall(p, R) {
        const kr = NYE.formotstand.krets(p, R);
        if (TREFF.avvik(R, NYE.formotstand.fasit(p)) <= 0.005) return `Lampa fikk ${sif(p.UL)} V og lyste normalt.`;
        if (kr.rok) return `Strømmen ble for stor. Lampa fikk ${t3(kr.PL)} W i stedet for ${sif(p.P)} W, og pæra røk.`;
        return `Lampa fikk ${t3(kr.UL)} V og lyste med ${k(100 * kr.andel)} % av full effekt.`;
      },
    },
    parallell: {
      navn: "Parallellkoblingen",
      gen: (r) => {
        const p = { R1: r.heltall(50, 500, 10), Rt: r.heltall(20, 400, 5) }, x = p.Rt / p.R1;
        if (x < 0.2 || x > 0.8) return null;
        // Feilen «R₂ = R₁ − R» skal gi et annet svar
        const R2 = (p.R1 * p.Rt) / (p.R1 - p.Rt);
        return Math.abs(p.R1 - p.Rt - R2) / R2 >= 0.05 ? p : null;
      },
      fasit: (p) => (p.R1 * p.Rt) / (p.R1 - p.Rt),
      symbol: "R₂", enhet: "Ω",
      tekst: (p) => `En krets trenger en resistans på ${sif(p.Rt)} Ω. Du har en motstand på ${sif(p.R1)} Ω og en eske med andre motstander. Hvor stor motstand må du koble i parallell med motstanden på ${sif(p.R1)} Ω for at den samlede resistansen skal bli ${sif(p.Rt)} Ω?`,
      losning: (p) => ["I en parallellkobling er 1/R = 1/R₁ + 1/R₂. Løs for 1/R₂.",
        `1/R₂ = 1/R − 1/R₁ = 1/${sif(p.Rt)} Ω − 1/${sif(p.R1)} Ω = ${t3(1 / p.Rt - 1 / p.R1, 4)} Ω⁻¹`,
        `R₂ = ${t3(NYE.parallell.fasit(p))} Ω`],
      scene(p, R2) {
        const Rtot = 1 / (1 / p.R1 + 1 / R2), fasit = NYE.parallell.fasit(p);
        const lo = 1 / (1 / p.R1 + 1 / (fasit * (1 - GRENSE))), hi = 1 / (1 / p.R1 + 1 / (fasit * (1 + GRENSE)));
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0;
            ledning(d, [[30, 26], [30, 42], [70, 42], [70, 26], [30, 26]]);
            ledning(d, [[18, 34], [30, 34]], d.f.dempet); ledning(d, [[70, 34], [82, 34]], d.f.dempet);
            ledning(d, [[18, 34], [18, 14], [82, 14], [82, 34]], d.f.dempet);
            motstand(d, 50, 42, false, `R₁ = ${sif(p.R1)} Ω`);
            motstand(d, 50, 26, false, "", d.f.f1);
            d.tekst(d.X(50), d.Y(26) + Math.max(1.7 * d.s, 6) + 12, paa ? `R₂ = ${t3(R2)} Ω` : "R₂ = ?", "center", d.f.f1, 13);
            maaler(d, 50, 14, "Ω", "");
            const vis = paa ? p.Rt * 4 + (Rtot - p.Rt * 4) * myk(u) : null;
            skala(d, { x0: 30, x1: 90, y: 4, min: 0, max: 2 * p.Rt, lo, hi, mal: p.Rt, malTekst: `mål: ${sif(p.Rt)} Ω`, verdi: vis === null ? null : Math.min(vis, 2 * p.Rt), etikett: "Ohmmeteret", fmt: (v) => `${t3(v)} Ω` });
          },
        };
      },
      utfall(p, R2) {
        const Rtot = 1 / (1 / p.R1 + 1 / R2);
        if (TREFF.avvik(R2, NYE.parallell.fasit(p)) <= 0.005) return `Ohmmeteret viste ${sif(p.Rt)} Ω, akkurat som kretsen trengte.`;
        return `Ohmmeteret viste ${t3(Rtot)} Ω. Kretsen trengte ${sif(p.Rt)} Ω.`;
      },
    },
    sikring: {
      navn: "Sikringen",
      gen: (r) => {
        const p = { Is: SIKRING[r.heltall(0, 3)], P1: r.heltall(500, 2000, 100), a: r.heltall(0, 3), P2: r.heltall(60, 400, 10) };
        const Pmax = 230 * p.Is - p.P1 - p.P2;
        return Pmax >= 800 && Pmax <= 3000 ? p : null;
      },
      fasit: (p) => 230 * p.Is - p.P1 - p.P2,
      symbol: "P", enhet: "W",
      tekst: (p) => `En kurs i huset har spenningen 230 V og en sikring på ${sif(p.Is)} A. På kursen står en panelovn på ${sif(p.P1)} W og ${APPARAT[p.a]} på ${sif(p.P2)} W på. Du vil koble til en vannkoker også. Hvor stor effekt kan vannkokeren høyst ha uten at sikringen går?`,
      losning: (p) => ["Sikringen går når strømmen blir større enn det den tåler. Den største effekten kursen kan gi, er P = UI. Trekk fra det som allerede står på.",
        `P<sub>maks</sub> = 230 V · ${sif(p.Is)} A = ${tusen(230 * p.Is)} W`,
        `P<sub>vannkoker</sub> = ${tusen(230 * p.Is)} W − ${sif(p.P1)} W − ${sif(p.P2)} W = ${tusen(NYE.sikring.fasit(p))} W`],
      scene(p, P) {
        const fasit = NYE.sikring.fasit(p), I = (p.P1 + p.P2 + P) / 230, gaar = P > fasit * (1 + GRENSE);
        const lo = (p.P1 + p.P2 + fasit * (1 - GRENSE)) / 230, hi = (p.P1 + p.P2 + fasit * (1 + GRENSE)) / 230;
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0, av = gaar && u > 0.65, { c, f, X, Y, s } = d;
            ledning(d, [[12, 44], [92, 44]]); ledning(d, [[12, 20], [92, 20]]);
            ledning(d, [[12, 20], [12, 44]]);
            // Sikringen øverst til venstre
            const sw = Math.max(7 * s, 26), sh = Math.max(3 * s, 11);
            c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2; c.fillRect(X(22) - sw / 2, Y(44) - sh / 2, sw, sh); c.strokeRect(X(22) - sw / 2, Y(44) - sh / 2, sw, sh);
            c.beginPath(); if (av) { c.moveTo(X(22) - sw / 2, Y(44)); c.lineTo(X(22) - 4, Y(44) - 3); c.moveTo(X(22) + 4, Y(44) + 3); c.lineTo(X(22) + sw / 2, Y(44)); } else { c.moveTo(X(22) - sw / 2, Y(44)); c.lineTo(X(22) + sw / 2, Y(44)); } c.stroke();
            d.tekst(X(22), Y(44) - sh / 2 - 11, `${sif(p.Is)} A`, "center", f.blekk, 13);
            d.tekst(X(12) - 6, Y(32), "230 V", "right", f.blekk, 13);
            const app = [[42, "Panelovn", `${sif(p.P1)} W`, f.blekk], [62, APPNAVN[p.a], `${sif(p.P2)} W`, f.blekk], [82, "Vannkoker", paa ? `${tusen(Math.round(P))} W` : "? W", f.f1]];
            for (const [x, navn, eff, farge] of app) {
              ledning(d, [[x, 44], [x, 20]]);
              motstand(d, x, 32, true, "", farge);
              d.tekst(X(x) + Math.max(1.7 * s, 6) + 6, Y(34), navn, "left", farge, 12);
              d.tekst(X(x) + Math.max(1.7 * s, 6) + 6, Y(30), eff, "left", farge, 12);
              if (paa && !av) { c.fillStyle = "rgba(255, 200, 40, 0.8)"; c.beginPath(); c.arc(X(x), Y(39.5), 3.5, 0, 2 * Math.PI); c.fill(); }
            }
            const vis = paa ? (av ? 0 : I * myk(Math.min(1, u / 0.6))) : null;
            skala(d, { x0: 30, x1: 90, y: 7, min: 0, max: 1.5 * p.Is, lo, hi, mal: p.Is, malTekst: `${sif(p.Is)} A`, verdi: vis, etikett: "Strøm", fmt: (v) => `${k(v, 1)} A` });
            if (av) d.tekst(X(22), Y(50), "Sikringen gikk!", "center", f.f1, 13);
          },
        };
      },
      utfall(p, P) {
        const fasit = NYE.sikring.fasit(p), I = (p.P1 + p.P2 + P) / 230;
        if (TREFF.avvik(P, fasit) <= GRENSE) return `Strømmen ble ${k(I, 1)} A. Det er akkurat på grensen for sikringen.`;
        if (P > fasit) return `Strømmen ble ${k(I, 1)} A, og sikringen på ${sif(p.Is)} A gikk.`;
        return `Strømmen ble ${k(I, 1)} A. Sikringen holdt, men vannkokeren kunne hatt større effekt.`;
      },
    },
    polspenning: {
      navn: "Polspenningen",
      gen: (r) => {
        const e = r.tall(4.5, 12, 1), ri = r.tall(0.2, 1.5, 2);
        const U = r.tall(Math.ceil(0.6 * e * 10) / 10, Math.floor(0.9 * e * 10) / 10, 1);
        return U < e ? { e, ri, U } : null;
      },
      fasit: (p) => (p.U * p.ri) / (p.e - p.U),
      symbol: "R", enhet: "Ω",
      tekst: (p) => `Et batteri har ems ${sif(p.e)} V og indre resistans ${sif(p.ri)} Ω. Du kobler en ytre motstand til batteriet. Hvor stor må den ytre resistansen være for at polspenningen skal bli ${sif(p.U)} V?`,
      losning: (p) => {
        const I = (p.e - p.U) / p.ri;
        return ["Polspenningen er U = ε − R<sub>i</sub>I. Finn strømmen fra spenningsfallet i batteriet, og bruk så Ohms lov på den ytre motstanden.",
          `I = (ε − U)/R<sub>i</sub> = (${sif(p.e)} V − ${sif(p.U)} V) / ${sif(p.ri)} Ω = ${t3(I)} A`,
          `R = U/I = ${sif(p.U)} V / ${t3(I)} A = ${t3(NYE.polspenning.fasit(p))} Ω`];
      },
      scene(p, R) {
        const fasit = NYE.polspenning.fasit(p), Upol = (x) => (p.e * x) / (x + p.ri), U = Upol(R);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0, { c, f, X, Y } = d;
            ledning(d, [[22, 18], [22, 44], [66, 44], [66, 18], [22, 18]]);
            ledning(d, [[66, 44], [84, 44], [84, 18], [66, 18]], f.dempet);
            // Batteriet med indre resistans i en stiplet boks
            c.strokeStyle = f.dempet; c.lineWidth = 1.2; c.setLineDash([5, 4]); c.strokeRect(X(13), Y(48), X(31) - X(13), Y(14) - Y(48)); c.setLineDash([]);
            batteri(d, 22, 37, false, "");
            d.tekst(X(13) - 6, Y(37), `ε = ${sif(p.e)} V`, "right", f.blekk, 13);
            motstand(d, 22, 24, true, "");
            d.tekst(X(13) - 6, Y(24), `indre: ${sif(p.ri)} Ω`, "right", f.blekk, 13);
            d.tekst(X(22), Y(50.5), "batteriet", "center", f.dempet, 11);
            motstand(d, 66, 31, true, "", f.f1);
            d.tekst(X(60), Y(31), paa ? `R = ${t3(R)} Ω` : "R = ?", "right", f.f1, 13);
            maaler(d, 84, 31, "V", "", "høyre");
            const vis = paa ? U * myk(Math.min(1, u / 0.6)) : null;
            skala(d, { x0: 40, x1: 95, y: 3.5, min: 0, max: p.e, lo: Upol(fasit * (1 - GRENSE)), hi: Upol(fasit * (1 + GRENSE)), mal: p.U, malTekst: `mål: ${sif(p.U)} V`, verdi: vis, etikett: "Polspenning", fmt: (v) => `${k(v, 2)} V` });
          },
        };
      },
      utfall(p, R) {
        const U = (p.e * R) / (R + p.ri);
        if (TREFF.avvik(R, NYE.polspenning.fasit(p)) <= 0.005) return `Voltmeteret viste ${sif(p.U)} V, akkurat som planlagt.`;
        return `Voltmeteret viste ${k(U, 2)} V. Målet var ${sif(p.U)} V.`;
      },
    },
    ledning: {
      navn: "Skjøteledningen",
      gen: (r) => ({ A: AREAL[r.heltall(0, 1)], I: r.heltall(6, 16), dU: r.tall(3, 9, 1) }),
      fasit: (p) => (p.dU * p.A * 1e-6) / (2 * RHO * p.I),
      symbol: "L", enhet: "m",
      tekst: (p) => `En skjøteledning av kobber skal forsyne en varmeovn som trekker ${sif(p.I)} A. Hver av de to lederne i ledningen har tverrsnittet ${sif(p.A)} mm², og resistiviteten til kobber er 1,70 · 10⁻⁸ Ωm. Spenningsfallet i ledningen skal være høyst ${sif(p.dU)} V. Hvor lang kan skjøteledningen være? Strømmen går fram i den ene lederen og tilbake i den andre.`,
      losning: (p) => {
        const R = p.dU / p.I;
        return ["Spenningsfallet er ΔU = RI, så ledningen kan ha resistansen R = ΔU/I. Resistansen i en leder er R = ρl/A, og strømmen går gjennom en leder på 2L (fram og tilbake).",
          `R = ${sif(p.dU)} V / ${sif(p.I)} A = ${t3(R)} Ω`,
          `2L = RA/ρ = ${t3(R)} Ω · ${sif(p.A)} · 10⁻⁶ m² / (1,70 · 10⁻⁸ Ωm) = ${t3(2 * NYE.ledning.fasit(p))} m`,
          `L = ${t3(NYE.ledning.fasit(p))} m`];
      },
      scene(p, L) {
        const fall = (x) => (2 * RHO * x * p.I) / (p.A * 1e-6), maks = Math.max(150, 1.1 * L);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0, { c, f, X, Y } = d, Lv = paa ? L * myk(Math.min(1, u / 0.7)) : 0;
            const x0 = 14, x1 = 88, xl = x0 + ((x1 - x0) * Lv) / maks;
            // Stikkontakten og kabelen
            c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2; c.fillRect(X(4), Y(36), X(10) - X(4), Y(26) - Y(36)); c.strokeRect(X(4), Y(36), X(10) - X(4), Y(26) - Y(36));
            d.tekst(X(7), Y(22), "230 V", "center", f.blekk, 12);
            ledning(d, [[10, 32], [xl, 32]], f.f1); ledning(d, [[10, 30], [xl, 30]], f.f1);
            // Ovnen i enden av kabelen
            c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.fillRect(X(xl), Y(38), X(xl + 8) - X(xl), Y(24) - Y(38)); c.strokeRect(X(xl), Y(38), X(xl + 8) - X(xl), Y(24) - Y(38));
            for (const q of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(X(xl + 8 * q), Y(36)); c.lineTo(X(xl + 8 * q), Y(26)); c.stroke(); }
            d.tekst(X(xl + 4), Y(41), "ovn", "center", f.dempet, 12);
            // Lengdeskala
            c.strokeStyle = f.dempet; c.lineWidth = 1; c.beginPath(); c.moveTo(X(x0), Y(18)); c.lineTo(X(x1), Y(18)); c.stroke();
            for (let m = 0; m <= maks; m += maks > 200 ? 50 : 25) { const x = x0 + ((x1 - x0) * m) / maks; c.beginPath(); c.moveTo(X(x), Y(18) - 4); c.lineTo(X(x), Y(18) + 4); c.stroke(); d.tekst(X(x), Y(18) + 13, `${m} m`, "center", f.dempet, 11); }
            if (paa) d.tekst(X(xl), Y(45), `L = ${t3(L)} m`, "center", f.f1, 13);
            const vis = paa ? fall(Lv) : null, fasit = NYE.ledning.fasit(p);
            skala(d, { x0: 30, x1: 90, y: 5, min: 0, max: 2 * p.dU, lo: fall(fasit * (1 - GRENSE)), hi: fall(fasit * (1 + GRENSE)), mal: p.dU, malTekst: `grense: ${sif(p.dU)} V`, verdi: vis, etikett: "Spenningsfall", fmt: (v) => `${k(v, 2)} V` });
          },
        };
      },
      utfall(p, L) {
        const fall = (2 * RHO * L * p.I) / (p.A * 1e-6);
        if (TREFF.avvik(L, NYE.ledning.fasit(p)) <= GRENSE) return `Spenningsfallet i ledningen ble ${k(fall, 2)} V. Det er akkurat på grensen.`;
        return `Spenningsfallet i ledningen ble ${k(fall, 2)} V. Grensen var ${sif(p.dU)} V.`;
      },
    },
    stromregning: {
      navn: "Strømregningen",
      gen: (r) => {
        const p = { P: r.heltall(500, 2500, 100), pris: r.tall(0.5, 3, 2), B: r.heltall(20, 300, 10) };
        const t = p.B / ((p.pris * p.P) / 1000);
        return t >= 3 && t <= 400 ? p : null;
      },
      fasit: (p) => p.B / ((p.pris * p.P) / 1000),
      symbol: "t", enhet: "h",
      tekst: (p) => `En panelovn på ${sif(p.P)} W står på hele tiden. Strømprisen er ${sif(p.pris)} kr/kWh. Hvor mange timer kan ovnen stå på før strømmen har kostet ${sif(p.B)} kr?`,
      losning: (p) => {
        const E = p.B / p.pris;
        return ["Finn først hvor mye energi du får for pengene, og bruk så E = Pt med effekten i kW og tiden i timer.",
          `E = ${sif(p.B)} kr / ${sif(p.pris)} kr/kWh = ${t3(E)} kWh`,
          `t = E/P = ${t3(E)} kWh / ${k(p.P / 1000, 1)} kW = ${t3(NYE.stromregning.fasit(p))} h`];
      },
      scene(p, timer) {
        const kost = (h) => (p.P / 1000) * h * p.pris, fasit = NYE.stromregning.fasit(p);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), paa = u > 0, h = paa ? timer * myk(u) : 0, { c, f, X, Y, s } = d;
            // Ovnen
            c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2; c.fillRect(X(8), Y(44), X(30) - X(8), Y(22) - Y(44)); c.strokeRect(X(8), Y(44), X(30) - X(8), Y(22) - Y(44));
            for (let i = 1; i < 6; i++) { const x = 8 + (22 * i) / 6; c.beginPath(); c.moveTo(X(x), Y(41)); c.lineTo(X(x), Y(25)); c.stroke(); }
            if (paa) { c.fillStyle = "rgba(255, 140, 40, 0.18)"; c.fillRect(X(8), Y(44), X(30) - X(8), Y(22) - Y(44)); }
            d.tekst(X(19), Y(18), `${sif(p.P)} W`, "center", f.blekk, 13);
            // Strømmåleren
            const mx = 48, my = 33;
            c.fillStyle = f.flate; c.fillRect(X(mx), Y(my + 11), X(mx + 40) - X(mx), Y(my - 11) - Y(my + 11)); c.strokeRect(X(mx), Y(my + 11), X(mx + 40) - X(mx), Y(my - 11) - Y(my + 11));
            d.tekst(X(mx + 3), Y(my + 6), "Tid", "left", f.dempet, 12); d.tekst(X(mx + 37), Y(my + 6), paa ? `${k(h, 1)} h` : "0 h", "right", f.f1, 14);
            d.tekst(X(mx + 3), Y(my), "Energi", "left", f.dempet, 12); d.tekst(X(mx + 37), Y(my), `${k((p.P / 1000) * h, 1)} kWh`, "right", f.blekk, 14);
            d.tekst(X(mx + 3), Y(my - 6), "Kostnad", "left", f.dempet, 12); d.tekst(X(mx + 37), Y(my - 6), `${k(kost(h), 2)} kr`, "right", f.blekk, 14);
            void s;
            skala(d, { x0: 30, x1: 90, y: 7, min: 0, max: 1.6 * p.B, lo: kost(fasit * (1 - GRENSE)), hi: kost(fasit * (1 + GRENSE)), mal: p.B, malTekst: `${sif(p.B)} kr`, verdi: paa ? kost(h) : null, etikett: "Kostnad", fmt: (v) => `${k(v)} kr` });
          },
        };
      },
      utfall(p, timer) {
        const E = (p.P / 1000) * timer;
        if (TREFF.avvik(timer, NYE.stromregning.fasit(p)) <= 0.005) return `Etter ${t3(timer)} h hadde ovnen brukt ${t3(E)} kWh, og strømmen kostet akkurat ${sif(p.B)} kr.`;
        return `Etter ${t3(timer)} h hadde ovnen brukt ${t3(E)} kWh, og strømmen kostet ${k(E * p.pris, 2)} kr. Budsjettet var ${sif(p.B)} kr.`;
      },
    },
  };
  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = def; }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.strom = { navn: "Fysikk 1: Elektrisitet", brett: ["formotstand", "parallell", "sikring", "polspenning", "ledning", "stromregning"] };
  void tall;
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js"));
