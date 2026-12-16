// Feltlabyrinten (fysikklab.no/spill/feltlabyrinten): brettene.
//
// Spillet bruker samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Denne fila legger til
// brettene i TREFF.TYPER og banen «felt» i TREFF.BANER. Hvert brett har gen, fasit, tekst, symbol, enhet og
// losning som i treff-brett.js, og i tillegg
//   verden(p, svar)  labyrinten med feltene stilt inn etter svaret (se simuler under)
// scene og utfall lages av verden: partikkelbanen regnes ut numerisk med elevens svar.
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3, sif, grad } = TREFF;
  // Konstantene i formelsamlingen
  const e = 1.60e-19, mp = 1.67e-27, me = 9.11e-31, u = 1.66e-27;
  const IONER = [["⁷Li⁺", 7], ["¹²C⁺", 12], ["¹⁴N⁺", 14], ["¹⁶O⁺", 16], ["²³Na⁺", 23], ["³⁵Cl⁺", 35], ["³⁹K⁺", 39], ["⁴⁰Ar⁺", 40]];

  // 438000 → "4,38 · 10⁵"
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  function vit(x, n = 3) {
    let ex = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** ex;
    if (Math.abs(Number(m.toFixed(n - 1))) >= 10) { m /= 10; ex++; }
    return `${k(m, n - 1)} · 10${ex < 0 ? "⁻" : ""}${String(Math.abs(ex)).split("").map((c) => SUP[c]).join("")}`;
  }
  const klem = (x, a, b) => Math.min(b, Math.max(a, x));

  // ------------------------------------------------------------ Simulering
  // V = { navn, q, m, start: { x, y, vx, vy }, skala,
  //       rom: [[x0, x1, y0, y1], ...]   åpne rom; utenfor alle rom er det vegg
  //       felt: [{ r: [x0, x1, y0, y1], Ex, Ey, Bz, ... }]   homogene felt (SI), Bz > 0 ut av skjermen
  //       spalte: { akse, verdi, retning, midt, fra, til, ord }   veggen med spalten: linja akse = verdi,
  //               som partikkelen skal krysse i retning ±1. Spalten ligger midt på den andre aksen. }
  // slipp: partikkelen slipper gjennom spalten (svaret er innenfor treffgrensen). halv: halve spaltebredden.
  function simuler(V, slipp, halv) {
    const inne = (x, y, r) => x >= r[0] && x <= r[1] && y >= r[2] && y <= r[3];
    const feltnokkel = (x, y) => V.felt.reduce((n, F, i) => n + (inne(x, y, F.r) ? 1 << i : 0), 0);
    const qm = V.q / V.m, sp = V.spalte, ds = V.skala / 800, tett = V.skala / 400;
    let { x, y, vx, vy } = V.start;
    const bane = [[x, y]];
    let status = "tid", bom = null, passert = false;
    for (let i = 0; i < 60000; i++) {
      let Ex = 0, Ey = 0, Bz = 0;
      for (const F of V.felt) if (inne(x, y, F.r)) { Ex += F.Ex || 0; Ey += F.Ey || 0; Bz += F.Bz || 0; }
      const fart = Math.hypot(vx, vy), a = Math.abs(qm) * Math.hypot(Ex, Ey), w = Math.abs(qm * Bz);
      let dt = Infinity;
      if (fart > 0) dt = ds / fart;
      if (a > 0) dt = Math.min(dt, Math.sqrt((2 * ds) / a));
      if (w > 0) dt = Math.min(dt, 0.004 / w);
      if (!Number.isFinite(dt)) { status = "stille"; break; }
      // Boris-metoden for farten: halvt elektrisk dytt, rotasjon i magnetfeltet, halvt elektrisk dytt.
      // Krysser steget kanten av et felt, halverer vi steget til kanten er truffet nøyaktig nok.
      const nokkel = feltnokkel(x, y);
      let nvx, nvy, nx, ny;
      for (;;) {
        let ux = vx + (qm * Ex * dt) / 2, uy = vy + (qm * Ey * dt) / 2;
        const tt = (qm * Bz * dt) / 2, ss = (2 * tt) / (1 + tt * tt);
        const px = ux + uy * tt, py = uy - ux * tt;
        ux += py * ss; uy -= px * ss;
        nvx = ux + (qm * Ex * dt) / 2; nvy = uy + (qm * Ey * dt) / 2;
        nx = x + ((vx + nvx) / 2) * dt; ny = y + ((vy + nvy) / 2) * dt;   // snittfarten: eksakt i et homogent E-felt
        if (feltnokkel(nx, ny) === nokkel || Math.hypot(nx - x, ny - y) < V.skala * 1e-7) break;
        dt /= 2;
      }
      vx = nvx; vy = nvy;
      // Krysser partikkelen veggen med spalten?
      if (!passert) {
        const a0 = sp.akse === "x" ? x : y, a1 = sp.akse === "x" ? nx : ny;
        if ((sp.verdi - a0) * sp.retning > 0 && (a1 - sp.verdi) * sp.retning >= 0) {
          const f = (sp.verdi - a0) / (a1 - a0), cx = x + f * (nx - x), cy = y + f * (ny - y);
          bom = (sp.akse === "x" ? cy : cx) - sp.midt;
          if (slipp) passert = true;
          else { bane.push([cx, cy]); status = Math.abs(bom) <= halv ? "kant" : "spalte"; break; }
        }
      }
      if (!V.rom.some((r) => inne(nx, ny, r))) { bane.push([nx, ny]); status = passert ? "ut" : "vegg"; break; }
      x = nx; y = ny;
      const s = bane[bane.length - 1];
      if (Math.hypot(x - s[0], y - s[1]) > tett) bane.push([x, y]);
    }
    if (status === "tid") bane.push([x, y]);
    // Lengden langs banen, så animasjonen går jevnt
    const L = [0];
    for (let i = 1; i < bane.length; i++) L.push(L[i - 1] + Math.hypot(bane[i][0] - bane[i - 1][0], bane[i][1] - bane[i - 1][1]));
    return { bane, L, status, bom, passert };
  }

  // Halve spaltebredden: så langt unna partikkelen krysser veggen når svaret er 2 % feil
  function spaltebredde(def, p) {
    const f = def.deler ? def.fasit(p) : [].concat(def.fasit(p))[0], b = [];
    // Ett og ett svar endres med ±2 % (ved flere deler endres én del om gangen)
    const varianter = def.deler ? f.flatMap((_, i) => [1, -1].map((tegn) => f.map((x, j) => (j === i ? x * (1 + tegn * TREFF.TREFFGRENSE) : x))))
      : [f * (1 + TREFF.TREFFGRENSE), f * (1 - TREFF.TREFFGRENSE)];
    for (const svar of varianter) {
      const s = simuler(def.verden(p, svar), false, 0);
      if (s.bom !== null) b.push(Math.abs(s.bom));
    }
    // Med flere deler bruker vi det minste utslaget, så et svar som bare er feil i én del, ikke treffer spalten
    return b.length ? (def.deler ? Math.min(...b) : Math.max(...b)) : 0.02 * def.verden(p, f).skala;
  }
  const treffer = (def, p, svar) => (def.deler ? TREFF.treffDeler(svar, def.fasit(p)) : TREFF.avvik(svar, def.fasit(p)) <= TREFF.TREFFGRENSE);

  const lengde = (x) => (Math.abs(x) < 0.01 ? `${t3(Math.abs(x) * 1000, 2)} mm` : `${t3(Math.abs(x) * 100, 2)} cm`);

  function lagType(def) {
    return Object.assign(def, {
      scene(p, svar) {
        const V = def.verden(p, svar), halv = spaltebredde(def, p);
        const slipp = treffer(def, p, svar);
        const S = simuler(V, slipp, halv), T = 2.5;
        let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (const r of V.rom) { x0 = Math.min(x0, r[0]); x1 = Math.max(x1, r[1]); y0 = Math.min(y0, r[2]); y1 = Math.max(y1, r[3]); }
        for (const m of V.merker || []) { x0 = Math.min(x0, m.p[0], m.p[2]); x1 = Math.max(x1, m.p[0], m.p[2]); y0 = Math.min(y0, m.p[1], m.p[3]); y1 = Math.max(y1, m.p[1], m.p[3]); }
        const pad = 0.06 * Math.max(x1 - x0, y1 - y0);
        return { omr: { x0: x0 - pad, x1: x1 + pad, y0: y0 - pad, y1: y1 + pad }, T, tegn: (d, t) => tegnVerden(d, V, S, halv, t / T) };
      },
      utfall(p, svar) {
        const V = def.verden(p, svar), halv = spaltebredde(def, p);
        const S = simuler(V, treffer(def, p, svar), halv), n = V.navn;
        if (S.passert) return `${n} gikk gjennom spalten.`;
        if (S.status === "kant") return `${n} traff kanten av spalten.`;
        if (S.status === "spalte") return `${n} traff veggen ${lengde(S.bom)} ${V.spalte.ord[S.bom > 0 ? 0 : 1]} spalten.`;
        if (S.status === "vegg") return `${n} traff veggen før det kom fram til spalten.`;
        return `${n} kom ikke fram til spalten.`;
      },
    });
  }

  // ------------------------------------------------------------ Tegning
  function tegnVerden(d, V, S, halv, andel) {
    const { c, f, X, Y, s } = d;
    // Vegger og rom
    c.fillStyle = f.rute; c.fillRect(0, 0, d.B, d.H);
    c.fillStyle = f.papir;
    for (const r of V.rom) c.fillRect(X(r[0]), Y(r[3]), (r[1] - r[0]) * s, (r[3] - r[2]) * s);
    // Feltene
    for (const F of V.felt) {
      const [x0, x1, y0, y1] = F.r, px0 = X(x0), py0 = Y(y1), bw = (x1 - x0) * s, bh = (y1 - y0) * s;
      c.save(); c.globalAlpha = 0.12; c.fillStyle = F.Bz ? f.f2 : f.f1; c.fillRect(px0, py0, bw, bh); c.restore();
      if (F.Bz && !(F.ukjent && andel <= 0)) {   // ukjent retning vises ikke før eleven har svart
        const steg = 28, nx = Math.max(1, Math.floor(bw / steg)), ny = Math.max(1, Math.floor(bh / steg));
        c.strokeStyle = f.dempet; c.fillStyle = f.dempet; c.lineWidth = 1; c.setLineDash([]);
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const cx = px0 + ((i + 0.5) * bw) / nx, cy = py0 + ((j + 0.5) * bh) / ny;
          c.beginPath(); c.arc(cx, cy, 4.5, 0, 2 * Math.PI); c.stroke();
          if (F.Bz < 0) { c.beginPath(); c.moveTo(cx - 3, cy - 3); c.lineTo(cx + 3, cy + 3); c.moveTo(cx + 3, cy - 3); c.lineTo(cx - 3, cy + 3); c.stroke(); }
          else { c.beginPath(); c.arc(cx, cy, 1.5, 0, 2 * Math.PI); c.fill(); }
        }
      }
      const my = (y0 + y1) / 2;
      for (const P of F.plater || []) {
        c.strokeStyle = f.blekk; c.lineWidth = 4; c.setLineDash([]);
        const ax = X(P[0]), ay = Y(P[1]), bx = X(P[2]), by = Y(P[3]);
        if (P[5]) {   // plate med hull i midten
          const hx = (ax + bx) / 2, hy = (ay + by) / 2, lx = bx - ax, ly = by - ay, ll = Math.hypot(lx, ly), gx = (5 * lx) / ll, gy = (5 * ly) / ll;
          c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx - gx, hy - gy); c.moveTo(hx + gx, hy + gy); c.lineTo(bx, by); c.stroke();
        } else { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); }
        // Fortegnet: over en loddrett plate, på utsiden av en vannrett plate
        const qx = (P[0] + P[2]) / 2, qy = (P[1] + P[3]) / 2;
        if (Math.abs(P[0] - P[2]) < 1e-12) d.tekst(X(qx), Y(Math.max(P[1], P[3])) - 10, P[4], "center", f.blekk, 15);
        else d.tekst(X(qx), Y(qy) + (qy > my ? -12 : 12), P[4], "center", f.blekk, 15);
      }
      if (F.etikett) {
        c.font = `13px ${Sim.SANS}`;
        const bt = c.measureText(F.etikett).width;
        c.fillStyle = f.papir; c.fillRect(px0 + 2, py0 + 2, bt + 8, 19);
        d.tekst(px0 + 6, py0 + 12, F.etikett, "left", f.blekk, 13);
      }
    }
    // Veggen med spalten
    const sp = V.spalte, h = Math.max(halv * s, 3);
    c.strokeStyle = f.blekk; c.lineWidth = 3; c.setLineDash([]);
    if (sp.akse === "x") {
      const px = X(sp.verdi), pm = Y(sp.midt);
      c.beginPath(); c.moveTo(px, Y(sp.til)); c.lineTo(px, pm - h); c.moveTo(px, pm + h); c.lineTo(px, Y(sp.fra)); c.stroke();
      c.fillStyle = f.f2; c.fillRect(px - 2, pm - h - 4, 4, 4); c.fillRect(px - 2, pm + h, 4, 4);
    } else {
      const py = Y(sp.verdi), pm = X(sp.midt);
      c.beginPath(); c.moveTo(X(sp.fra), py); c.lineTo(pm - h, py); c.moveTo(pm + h, py); c.lineTo(X(sp.til), py); c.stroke();
      c.fillStyle = f.f2; c.fillRect(pm - h - 4, py - 2, 4, 4); c.fillRect(pm + h, py - 2, 4, 4);
    }
    // Mål og hjelpelinjer
    for (const m of V.merker || []) {
      if (m.stiplet) d.linje(...m.p, true);
      else d.strek(...m.p, m.t);
    }
    // Partikkelbanen fram til andel av lengden
    const naa = Math.min(1, andel) * S.L[S.L.length - 1];
    let i = 0;
    while (i < S.L.length - 1 && S.L[i + 1] <= naa) i++;
    let px = S.bane[i][0], py = S.bane[i][1];
    if (i < S.L.length - 1 && S.L[i + 1] > S.L[i]) {
      const g = (naa - S.L[i]) / (S.L[i + 1] - S.L[i]);
      px += g * (S.bane[i + 1][0] - px); py += g * (S.bane[i + 1][1] - py);
    }
    if (andel > 0) {
      c.strokeStyle = f.dempet; c.lineWidth = 1.5; c.setLineDash([5, 4]);
      c.beginPath(); c.moveTo(X(S.bane[0][0]), Y(S.bane[0][1]));
      for (let j = 1; j <= i; j++) c.lineTo(X(S.bane[j][0]), Y(S.bane[j][1]));
      c.lineTo(X(px), Y(py)); c.stroke(); c.setLineDash([]);
    }
    d.tekst(X(S.bane[0][0]) + 2, Y(S.bane[0][1]) - 14, V.merke, "left", f.dempet, 12);
    c.fillStyle = f.f1; c.strokeStyle = f.blekk; c.lineWidth = 1.2;
    c.beginPath(); c.arc(X(px), Y(py), 5, 0, 2 * Math.PI); c.fill(); c.stroke();
  }

  // ------------------------------------------------------------ Brettene
  // Lengder i p er i cm (y i mm), farter som tallet foran tierpotensen, felt i mT og spenninger i V.
  // Fasit er i enheten eleven svarer i.
  const NYE = {
    sving: {
      navn: "Svingen",
      gen: (r) => ({ v: r.tall(2, 8, 1), r: r.heltall(8, 20) }),
      fasit: (p) => (1000 * mp * p.v * 1e5) / (e * (p.r / 100)),
      symbol: "B", enhet: "mT",
      tekst: (p) => `Et proton kommer inn i et magnetfelt med farten ${sif(p.v)} · 10⁵ m/s. Det skal svinge en kvart sirkel med radius ${sif(p.r)} cm og gå ut gjennom spalten. Hvor sterkt må magnetfeltet være?`,
      losning: (p) => ["Magnetkraften er sentripetalkraften: qvB = mv²/r, så B = mv/(qr).", `B = 1,67 · 10⁻²⁷ kg · ${sif(p.v)} · 10⁵ m/s / (1,60 · 10⁻¹⁹ C · ${k(p.r / 100, 2)} m) = ${vit(NYE.sving.fasit(p) / 1000)} T = ${t3(NYE.sving.fasit(p))} mT`],
      verden(p, B) {
        const r = p.r / 100, w = 0.45 * r;
        return {
          navn: "Protonet", merke: "p⁺", q: e, m: mp, skala: 1.7 * r, start: { x: -0.7 * r, y: 0, vx: p.v * 1e5, vy: 0 },
          rom: [[-0.7 * r, 0, -w / 2, w / 2], [0, 1.45 * r, -w / 2, r], [r - w / 2, r + w / 2, r, 1.75 * r]],
          felt: [{ r: [0, 1.45 * r, -w / 2, r], Bz: -B / 1000, etikett: "B = ?" }],
          spalte: { akse: "y", verdi: 1.4 * r, retning: 1, midt: r, fra: r - w / 2, til: r + w / 2, ord: ["til høyre for", "til venstre for"] },
          merker: [{ p: [0, -w / 2 - 0.12 * r, r, -w / 2 - 0.12 * r], t: `r = ${sif(p.r)} cm` }],
        };
      },
    },
    filter: {
      navn: "Hastighetsfilteret",
      // Radien R0 = mv/(qB) må være stor nok til at protonet ikke svinger fram og tilbake mellom platene
      gen: (r) => { const p = { v: r.tall(2, 9, 1), B: r.heltall(20, 150, 5), d: r.tall(1, 4, 1) }; return (mp * p.v * 1e5) / (e * p.B / 1000) >= 2.5 * p.d / 100 ? p : null; },
      fasit: (p) => p.v * 1e5 * (p.B / 1000) * (p.d / 100),
      symbol: "U", enhet: "V",
      tekst: (p) => `Protoner med ulike farter kommer inn mellom to parallelle plater. Det er et magnetfelt på ${sif(p.B)} mT mellom platene, og avstanden mellom dem er ${sif(p.d)} cm. Bare protoner med farten ${sif(p.v)} · 10⁵ m/s skal gå rett fram og ut gjennom spalten. Hvor stor må spenningen mellom platene være?`,
      losning: (p) => ["Protonet går rett fram når den elektriske kraften og magnetkraften er like store: qE = qvB, så E = vB.", "Feltet mellom platene er E = U/d, så U = vBd.", `U = ${sif(p.v)} · 10⁵ m/s · ${k(p.B / 1000, 3)} T · ${k(p.d / 100, 3)} m = ${t3(NYE.filter.fasit(p))} V`],
      verden(p, U) {
        const d = p.d / 100, v = p.v * 1e5, B = p.B / 1000;
        const L = Math.min((1.2 * mp * v) / (e * B), 12 * d);
        return {
          navn: "Protonet", merke: "p⁺", q: e, m: mp, skala: 1.7 * L, start: { x: -0.35 * L, y: 0, vx: v, vy: 0 },
          rom: [[-0.35 * L, 1.35 * L, -d / 2, d / 2]],
          felt: [{ r: [0, L, -d / 2, d / 2], Ey: -U / d, Bz: -B, plater: [[0, d / 2, L, d / 2, "+"], [0, -d / 2, L, -d / 2, "−"]] }],
          spalte: { akse: "x", verdi: 1.2 * L, retning: 1, midt: 0, fra: -d / 2, til: d / 2, ord: ["over", "under"] },
          merker: [{ p: [-0.15 * L, -d / 2, -0.15 * L, d / 2], t: `${sif(p.d)} cm` }, { p: [0, d / 2 + 0.15 * L, L, d / 2 + 0.15 * L], t: `B = ${sif(p.B)} mT, U = ?` }],
        };
      },
    },
    avboy: {
      navn: "Avbøyningen",
      gen: (r) => { const p = { v: r.tall(1, 4, 1), L: r.heltall(4, 10), d: r.tall(2, 4, 1), y: r.heltall(3, 12) }; return p.y <= 4 * p.d ? p : null; },
      fasit: (p) => (2 * (p.y / 1000) * me * (p.d / 100) * (p.v * 1e7) ** 2) / (e * (p.L / 100) ** 2),
      symbol: "U", enhet: "V",
      tekst: (p) => `Et elektron kommer inn midt mellom to parallelle plater med farten ${sif(p.v)} · 10⁷ m/s. Platene er ${sif(p.L)} cm lange og ${sif(p.d)} cm fra hverandre. Elektronet skal gå ut gjennom en spalte ved enden av platene, ${sif(p.y)} mm over midtlinja. Hvor stor må spenningen mellom platene være? Se bort fra tyngdekraften.`,
      losning: (p) => ["Mellom platene er den loddrette akselerasjonen a = qE/m = qU/(md), og den vannrette farten v er konstant.", "Tiden mellom platene er t = L/v, så avbøyningen er y = ½at² = qUL²/(2mdv²). Det gir U = 2ymdv²/(qL²).", `U = 2 · ${k(p.y / 1000, 3)} m · 9,11 · 10⁻³¹ kg · ${k(p.d / 100, 3)} m · (${sif(p.v)} · 10⁷ m/s)² / (1,60 · 10⁻¹⁹ C · (${k(p.L / 100, 2)} m)²) = ${t3(NYE.avboy.fasit(p))} V`],
      verden(p, U) {
        const L = p.L / 100, d = p.d / 100, yy = p.y / 1000;
        return {
          navn: "Elektronet", merke: "e⁻", q: -e, m: me, skala: 1.7 * L, start: { x: -0.4 * L, y: 0, vx: p.v * 1e7, vy: 0 },
          rom: [[-0.4 * L, 1.3 * L, -d / 2, d / 2]],
          felt: [{ r: [0, L, -d / 2, d / 2], Ey: -U / d, plater: [[0, d / 2, L, d / 2, "+"], [0, -d / 2, L, -d / 2, "−"]], etikett: "U = ?" }],
          spalte: { akse: "x", verdi: L, retning: 1, midt: yy, fra: -d / 2, til: d / 2, ord: ["over", "under"] },
          merker: [{ p: [-0.4 * L, 0, 1.3 * L, 0], stiplet: true }, { p: [0, -d / 2 - 0.1 * L, L, -d / 2 - 0.1 * L], t: `${sif(p.L)} cm` },
            { p: [-0.2 * L, -d / 2, -0.2 * L, d / 2], t: `${sif(p.d)} cm` }, { p: [1.12 * L, 0, 1.12 * L, yy], t: `${sif(p.y)} mm` }],
        };
      },
    },
    usving: {
      navn: "U-svingen",
      gen: (r) => ({ B: r.heltall(50, 300, 10), D: r.heltall(10, 30) }),
      fasit: (p) => (e * (p.B / 1000) ** 2 * (p.D / 200) ** 2) / (2 * mp),
      symbol: "U", enhet: "V",
      tekst: (p) => `Et proton starter i ro ved den positive plata og akselereres gjennom spenningen U. Så går det inn i et magnetfelt på ${sif(p.B)} mT, snur i en halvsirkel og skal gå ut gjennom spalten ${sif(p.D)} cm over inngangen. Hvor stor må spenningen U være?`,
      losning: (p) => {
        const r = p.D / 200, v = (e * (p.B / 1000) * r) / mp;
        return [`Halvsirkelen har diameter ${sif(p.D)} cm, så radien er r = ${k(r, 3)} m.`, `I magnetfeltet er qvB = mv²/r, så v = qBr/m = 1,60 · 10⁻¹⁹ C · ${k(p.B / 1000, 3)} T · ${k(r, 3)} m / 1,67 · 10⁻²⁷ kg = ${vit(v)} m/s.`,
          `Arbeidet fra det elektriske feltet blir kinetisk energi: qU = ½mv², så U = mv²/(2q) = ${t3(NYE.usving.fasit(p))} V.`];
      },
      verden(p, U) {
        const r = p.D / 200, w = 0.4 * r, ga = 0.3 * r, xb = 0.25 * r;
        return {
          navn: "Protonet", merke: "p⁺", q: e, m: mp, skala: 2.8 * r, start: { x: -ga, y: 0, vx: 0, vy: 0 },
          rom: [[-ga, xb, -w / 2, w / 2], [xb, xb + 1.5 * r, -w / 2, 2.7 * r], [-ga - 0.7 * r, xb, 2 * r - w / 2, 2 * r + w / 2]],
          felt: [{ r: [-ga, 0, -w / 2, w / 2], Ex: U / ga, plater: [[-ga, -w / 2, -ga, w / 2, "+"], [0, -w / 2, 0, w / 2, "−", true]] },
            { r: [xb, xb + 1.5 * r, -w / 2, 2.7 * r], Bz: -p.B / 1000, etikett: `B = ${sif(p.B)} mT` }],
          spalte: { akse: "x", verdi: -ga - 0.35 * r, retning: -1, midt: 2 * r, fra: 2 * r - w / 2, til: 2 * r + w / 2, ord: ["over", "under"] },
          merker: [{ p: [-ga - 0.65 * r, 0, -ga - 0.65 * r, 2 * r], t: `${sif(p.D)} cm` }, { p: [-ga, -w / 2 - 0.15 * r, 0, -w / 2 - 0.15 * r], t: "U = ?" }],
        };
      },
    },
    kanon: {
      navn: "Elektronkanonen",
      gen: (r) => { const p = { Ua: r.heltall(500, 3000, 50), L: r.heltall(4, 10), d: r.tall(2, 4, 1), y: r.heltall(3, 12) }; return p.y <= 4 * p.d ? p : null; },
      fasit: (p) => (4 * p.d * p.Ua * (p.y / 10)) / (p.L * p.L),
      symbol: "U₂", enhet: "V",
      tekst: (p) => `Et elektron starter i ro og akselereres gjennom spenningen U₁ = ${sif(p.Ua)} V. Så går det inn midt mellom to avbøyningsplater som er ${sif(p.L)} cm lange og ${sif(p.d)} cm fra hverandre. Elektronet skal gå ut gjennom en spalte ved enden av platene, ${sif(p.y)} mm over midtlinja. Hvor stor må spenningen U₂ mellom avbøyningsplatene være?`,
      losning: (p) => ["Etter akselerasjonen er ½mv² = eU₁, så mv² = 2eU₁.", "Mellom platene er avbøyningen y = eU₂L²/(2mdv²). Setter vi inn mv² = 2eU₁, får vi y = U₂L²/(4dU₁). Massen og ladningen faller bort.", "Det gir U₂ = 4dU₁y/L².", `U₂ = 4 · ${k(p.d / 100, 3)} m · ${sif(p.Ua)} V · ${k(p.y / 1000, 3)} m / (${k(p.L / 100, 2)} m)² = ${t3(NYE.kanon.fasit(p))} V`],
      verden(p, U2) {
        const L = p.L / 100, d = p.d / 100, yy = p.y / 1000, ga = 0.3 * L, xp = 0.2 * L;
        return {
          navn: "Elektronet", merke: "e⁻", q: -e, m: me, skala: 1.8 * L, start: { x: -ga, y: 0, vx: 0, vy: 0 },
          rom: [[-ga, xp + 1.3 * L, -d / 2, d / 2]],
          felt: [{ r: [-ga, 0, -d / 2, d / 2], Ex: -p.Ua / ga, plater: [[-ga, -d / 2, -ga, d / 2, "−"], [0, -d / 2, 0, d / 2, "+", true]] },
            { r: [xp, xp + L, -d / 2, d / 2], Ey: -U2 / d, plater: [[xp, d / 2, xp + L, d / 2, "+"], [xp, -d / 2, xp + L, -d / 2, "−"]], etikett: "U₂ = ?" }],
          spalte: { akse: "x", verdi: xp + L, retning: 1, midt: yy, fra: -d / 2, til: d / 2, ord: ["over", "under"] },
          merker: [{ p: [-ga, 0, xp + 1.3 * L, 0], stiplet: true }, { p: [-ga, -d / 2 - 0.1 * L, 0, -d / 2 - 0.1 * L], t: `U₁ = ${sif(p.Ua)} V` },
            { p: [xp, -d / 2 - 0.1 * L, xp + L, -d / 2 - 0.1 * L], t: `${sif(p.L)} cm` }, { p: [xp + 1.12 * L, 0, xp + 1.12 * L, yy], t: `${sif(p.y)} mm` }],
        };
      },
    },
    masse: {
      navn: "Massespektrometeret",
      gen: (r) => {
        const p = { i: r.heltall(0, 7), U: r.heltall(500, 5000, 100), D: r.heltall(10, 40) };
        const B = NYE.masse.fasit(p);
        return B >= 50 && B <= 900 ? p : null;
      },
      fasit: (p) => (1000 * Math.sqrt((2 * IONER[p.i][1] * u * p.U) / e)) / (p.D / 200),
      symbol: "B", enhet: "mT",
      tekst: (p) => `I et massespektrometer blir ${IONER[p.i][0]}-ioner akselerert fra ro gjennom spenningen ${sif(p.U)} V. Så går de inn i et magnetfelt, gjør en halvsirkel og skal treffe detektoren ${sif(p.D)} cm fra inngangen. Regn massen til ionet som ${IONER[p.i][1]} u = ${IONER[p.i][1]} · 1,66 · 10⁻²⁷ kg. Hvor sterkt må magnetfeltet være?`,
      losning: (p) => {
        const m = IONER[p.i][1] * u, v = Math.sqrt((2 * e * p.U) / m), r = p.D / 200;
        return [`Massen er m = ${IONER[p.i][1]} · 1,66 · 10⁻²⁷ kg = ${vit(m)} kg.`, `Etter akselerasjonen er qU = ½mv², så v = √(2qU/m) = ${vit(v)} m/s.`,
          `Halvsirkelen har radius r = ${sif(p.D)} cm / 2 = ${k(r, 3)} m. Magnetkraften er sentripetalkraften: qvB = mv²/r, så B = mv/(qr).`, `B = ${vit(m)} kg · ${vit(v)} m/s / (1,60 · 10⁻¹⁹ C · ${k(r, 3)} m) = ${t3(NYE.masse.fasit(p))} mT`];
      },
      verden(p, B) {
        const r = p.D / 200, w = 0.4 * r, ga = 0.3 * r, xb = 0.25 * r, ion = IONER[p.i];
        return {
          navn: "Ionet", merke: ion[0], q: e, m: ion[1] * u, skala: 2.8 * r, start: { x: -ga, y: 0, vx: 0, vy: 0 },
          rom: [[-ga, xb, -w / 2, w / 2], [xb, xb + 1.5 * r, -w / 2, 2.7 * r], [xb - 0.35 * r, xb, 2 * r - w / 2, 2 * r + w / 2]],
          felt: [{ r: [-ga, 0, -w / 2, w / 2], Ex: p.U / ga, plater: [[-ga, -w / 2, -ga, w / 2, "+"], [0, -w / 2, 0, w / 2, "−", true]] },
            { r: [xb, xb + 1.5 * r, -w / 2, 2.7 * r], Bz: -B / 1000, etikett: "B = ?" }],
          spalte: { akse: "x", verdi: xb, retning: -1, midt: 2 * r, fra: 2 * r - w / 2, til: 2 * r + w / 2, ord: ["over", "under"] },
          merker: [{ p: [xb - 0.2 * r, 0, xb - 0.2 * r, 2 * r], t: `${sif(p.D)} cm` }, { p: [-ga, -w / 2 - 0.15 * r, 0, -w / 2 - 0.15 * r], t: `${sif(p.U)} V` }],
        };
      },
    },
    tosving: {
      navn: "To svinger",
      gen: (r) => {
        const p = { U: r.heltall(200, 5000, 50), B1: r.heltall(20, 200, 5), r2: r.heltall(5, 15) };
        const v = Math.sqrt((2 * e * p.U) / mp), r1 = (mp * v) / (e * (p.B1 / 1000));
        return r1 >= 0.05 && r1 <= 0.25 ? p : null;
      },
      fasit: (p) => (1000 * mp * Math.sqrt((2 * e * p.U) / mp)) / (e * (p.r2 / 100)),
      symbol: "B₂", enhet: "mT",
      tekst: (p) => `Et proton starter i ro og akselereres gjennom spenningen ${sif(p.U)} V. Det første magnetfeltet (B₁ = ${sif(p.B1)} mT) er allerede stilt inn, så protonet svinger 90° inn i korridoren. I det andre magnetfeltet skal protonet svinge 90° tilbake med radius ${sif(p.r2)} cm og gå ut gjennom spalten. Hvor sterkt må det andre magnetfeltet B₂ være?`,
      losning: (p) => {
        const v = Math.sqrt((2 * e * p.U) / mp);
        return [`Etter akselerasjonen er eU = ½mv², så v = √(2eU/m) = ${vit(v)} m/s. Farten er den samme i begge magnetfeltene, og B₁ trenger du ikke.`, "I det andre feltet er qvB₂ = mv²/r₂, så B₂ = mv/(qr₂).",
          `B₂ = 1,67 · 10⁻²⁷ kg · ${vit(v)} m/s / (1,60 · 10⁻¹⁹ C · ${k(p.r2 / 100, 2)} m) = ${t3(NYE.tosving.fasit(p))} mT`];
      },
      verden(p, B2) {
        const v = Math.sqrt((2 * e * p.U) / mp), r1 = (mp * v) / (e * (p.B1 / 1000)), r2 = p.r2 / 100;
        const mn = Math.min(r1, r2), w = 0.35 * mn, ga = 0.25 * mn, y2 = r1 + 0.3 * Math.max(r1, r2);
        return {
          navn: "Protonet", merke: "p⁺", q: e, m: mp, skala: r1 + 2 * r2, start: { x: -ga, y: 0, vx: 0, vy: 0 },
          rom: [[-ga, 0, -w / 2, w / 2], [0, 1.25 * r1 + w / 2, -w / 2, r1], [r1 - w / 2, r1 + w / 2, r1, y2],
            [r1 - w / 2, r1 + r2, y2, y2 + 1.4 * r2 + w / 2], [r1 + r2, r1 + 1.8 * r2, y2 + r2 - w / 2, y2 + r2 + w / 2]],
          felt: [{ r: [-ga, 0, -w / 2, w / 2], Ex: p.U / ga, plater: [[-ga, -w / 2, -ga, w / 2, "+"], [0, -w / 2, 0, w / 2, "−", true]] },
            { r: [0, 1.25 * r1 + w / 2, -w / 2, r1], Bz: -p.B1 / 1000, etikett: `B₁ = ${sif(p.B1)} mT` },
            { r: [r1 - w / 2, r1 + r2, y2, y2 + 1.4 * r2 + w / 2], Bz: B2 / 1000, etikett: "B₂ = ?" }],
          spalte: { akse: "x", verdi: r1 + 1.5 * r2, retning: 1, midt: y2 + r2, fra: y2 + r2 - w / 2, til: y2 + r2 + w / 2, ord: ["over", "under"] },
          merker: [{ p: [r1, y2 - 0.12 * r2, r1 + r2, y2 - 0.12 * r2], t: `r₂ = ${sif(p.r2)} cm` }, { p: [-ga, -w / 2 - 0.1 * mn, 0, -w / 2 - 0.1 * mn], t: `${sif(p.U)} V` }],
        };
      },
    },
  };
  // Speiler en verden om x-aksen (y → −y). Feltene beholder fortegnet sitt.
  function speil(V) {
    const ry = (r) => [r[0], r[1], -r[3], -r[2]];
    return {
      ...V, start: { ...V.start, y: -V.start.y, vy: -V.start.vy }, rom: V.rom.map(ry),
      felt: V.felt.map((F) => ({ ...F, r: ry(F.r), plater: F.plater && F.plater.map((P) => [P[0], -P[1], P[2], -P[3], ...P.slice(4)]) })),
      spalte: { ...V.spalte, midt: -V.spalte.midt, fra: -V.spalte.til, til: -V.spalte.fra },
      merker: (V.merker || []).map((m) => ({ ...m, p: [m.p[0], -m.p[1], m.p[2], -m.p[3]] })),
    };
  }
  const PARTIKLER = [{ navn: "Protonet", ubestemt: "et proton", merke: "p⁺", qs: 1, m: mp, U: [200, 5000] }, { navn: "Elektronet", ubestemt: "et elektron", merke: "e⁻", qs: -1, m: me, U: [100, 2000] }];
  const fart2 = (p) => Math.sqrt((2 * e * p.U) / PARTIKLER[p.q].m);
  const retningTekst = (b) => (b < 0 ? "inn i skjermen (⊗)" : "ut av skjermen (⊙)");
  NYE.begge = {
    navn: "Still begge feltene",
    gen: (r) => { const q = r.heltall(0, 1); return { q, U: r.heltall(PARTIKLER[q].U[0], PARTIKLER[q].U[1], 50), r1: r.heltall(5, 15), r2: r.heltall(5, 15), s: r.heltall(0, 1) }; },
    // Feltene i mT med fortegn: positivt ut av skjermen (⊙), negativt inn i skjermen (⊗)
    fasit: (p) => {
      const P = PARTIKLER[p.q], v = fart2(p), t1 = p.s === 0 ? 1 : -1;
      const B1 = (1000 * P.m * v) / (e * (p.r1 / 100)), B2 = (1000 * P.m * v) / (e * (p.r2 / 100));
      return [-P.qs * t1 * B1, P.qs * t1 * B2];
    },
    deler: [{ symbol: "B₁", enhet: "mT", retning: true }, { symbol: "B₂", enhet: "mT", retning: true }],
    symbol: "B", enhet: "mT",
    tekst: (p) => `${PARTIKLER[p.q].ubestemt[0].toUpperCase() + PARTIKLER[p.q].ubestemt.slice(1)} starter i ro og akselereres gjennom spenningen ${sif(p.U)} V. I det første magnetfeltet skal det svinge 90° mot ${p.s === 0 ? "venstre" : "høyre"} (sett i fartsretningen) med radius ${sif(p.r1)} cm. I det andre magnetfeltet skal det svinge 90° tilbake med radius ${sif(p.r2)} cm og gå ut gjennom spalten. Hvor sterke må de to magnetfeltene være, og hvilken retning må de ha?`,
    losning: (p) => {
      const P = PARTIKLER[p.q], v = fart2(p), [b1, b2] = NYE.begge.fasit(p);
      return [`Etter akselerasjonen er eU = ½mv², så v = √(2eU/m) = ${vit(v)} m/s. Farten er den samme i begge feltene.`,
        `Magnetkraften er sentripetalkraften: evB = mv²/r, så B = mv/(er). Det gir B₁ = ${t3(Math.abs(b1))} mT og B₂ = ${t3(Math.abs(b2))} mT.`,
        `Retningen: Magnetkraften F = qv × B må peke inn mot sentrum av svingen. For en positiv ladning som beveger seg mot høyre og skal svinge mot venstre (oppover i figuren), må feltet peke inn i skjermen. ${P.qs < 0 ? "Elektronet har negativ ladning, så alle retningene blir motsatt." : ""}`,
        `Her må B₁ peke ${retningTekst(b1)} og B₂ ${retningTekst(b2)}. Feltene må ha motsatt retning fordi svingene går hver sin vei.`];
    },
    verden(p, svar) {
      const P = PARTIKLER[p.q], r1 = p.r1 / 100, r2 = p.r2 / 100, mn = Math.min(r1, r2), w = 0.35 * mn, ga = 0.25 * mn, y2 = r1 + 0.3 * Math.max(r1, r2);
      const pl = P.qs > 0 ? ["+", "−"] : ["−", "+"];
      const V = {
        navn: P.navn, merke: P.merke, q: P.qs * e, m: P.m, skala: r1 + 2 * r2, start: { x: -ga, y: 0, vx: 0, vy: 0 },
        rom: [[-ga, 0, -w / 2, w / 2], [0, 1.25 * r1 + w / 2, -w / 2, r1], [r1 - w / 2, r1 + w / 2, r1, y2],
          [r1 - w / 2, r1 + r2, y2, y2 + 1.4 * r2 + w / 2], [r1 + r2, r1 + 1.8 * r2, y2 + r2 - w / 2, y2 + r2 + w / 2]],
        felt: [{ r: [-ga, 0, -w / 2, w / 2], Ex: (P.qs * p.U) / ga, plater: [[-ga, -w / 2, -ga, w / 2, pl[0]], [0, -w / 2, 0, w / 2, pl[1], true]] },
          { r: [0, 1.25 * r1 + w / 2, -w / 2, r1], Bz: svar[0] / 1000, etikett: "B₁ = ?", ukjent: true },
          { r: [r1 - w / 2, r1 + r2, y2, y2 + 1.4 * r2 + w / 2], Bz: svar[1] / 1000, etikett: "B₂ = ?", ukjent: true }],
        spalte: { akse: "x", verdi: r1 + 1.5 * r2, retning: 1, midt: y2 + r2, fra: y2 + r2 - w / 2, til: y2 + r2 + w / 2, ord: ["over", "under"] },
        merker: [{ p: [0, r1 + 0.1 * mn, r1, r1 + 0.1 * mn], t: `r₁ = ${sif(p.r1)} cm` }, { p: [r1, y2 - 0.12 * r2, r1 + r2, y2 - 0.12 * r2], t: `r₂ = ${sif(p.r2)} cm` }, { p: [-ga, -w / 2 - 0.1 * mn, 0, -w / 2 - 0.1 * mn], t: `${sif(p.U)} V` }],
      };
      return p.s === 0 ? V : speil(V);
    },
  };

  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = lagType(def); }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.felt = { navn: "Fysikk 2: Elektriske og magnetiske felt", brett: ["sving", "filter", "avboy", "usving", "kanon", "masse", "tosving", "begge"] };
  TREFF.simuler = simuler;
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js"));
