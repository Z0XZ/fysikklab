// Siste dråpe: alt som tegnes på lerretet (himmel, fjell, lys, partikler og skipet). Leser tilstanden, endrer aldri fysikken.
// Banen tegnes i meter: ctx skaleres slik at 1 enhet er 1 m og y peker oppover (iMeter). Skriften tegnes i piksler.
(function () {
  "use strict";
  const D = window.DRAAPE, { SKIP } = D, TAU = Math.PI * 2, RAD = Math.PI / 180, SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const { komma } = Sim, L = window.DRAAPE_LANDSKAP;
  const PALETT = {
    ned: { maalt: true, base: true, topp: "#050817", midt: "#152352", bunn: "#4c4f8f", taake: "#8b7fd0", fjell: ["#4a4f78", "#1b2042"], kant: "#cfd6ff", lag: ["#343c72", "#262d5c", "#1a2047"], sky: "#5b6fe0" },
    fjell: { maalt: true, topp: "#0b0618", midt: "#4a1c4c", bunn: "#e0704a", taake: "#ffa86b", fjell: ["#70425a", "#24142f"], kant: "#ffc79a", lag: ["#8a4257", "#5f2d4e", "#3c1d40"], sky: "#d0507a" },
    sjakt: { maalt: true, topp: "#03121a", midt: "#0b3d4c", bunn: "#2f8a86", taake: "#5fd0bd", fjell: ["#2f5a63", "#0c222c"], kant: "#a5f3e2", lag: ["#1f6a70", "#17505a", "#0f3944"], sky: "#2aa39a", vegg: ["#123a44", "#08202a"] },
    grotte: { maalt: true, topp: "#0a0416", midt: "#1d0b38", bunn: "#341458", taake: "#7a3fd0", fjell: ["#43306e", "#150c2c"], kant: "#d0a8ff", lag: ["#2a1650", "#221144", "#1a0c36"], sky: "#8a3fe0", vegg: ["#28134e", "#120726"] },
    // De andre verdenene har én palett hver
    gruva: { topp: "#0c0703", midt: "#2c1a0c", bunn: "#6b3f1a", taake: "#e09a4a", fjell: ["#6b4a30", "#21130b"], kant: "#ffcf95", lag: ["#4a2f1a", "#3a2412", "#28180c"], sky: "#a8662a", vegg: ["#3a2414", "#1a0f08"] },
    stormen: { topp: "#1a1a10", midt: "#5c5a2a", bunn: "#c9a24a", taake: "#ffe08a", fjell: ["#6d5a34", "#241c10"], kant: "#ffe6a0", lag: ["#93803f", "#6f6031", "#4c4122"], sky: "#c8b048", storm: true },
    rommet: { topp: "#02040c", midt: "#081226", bunn: "#10233f", taake: "#3f6fb0", fjell: ["#6a6f7e", "#2b2f3b"], kant: "#dfe6f5", lag: [], sky: "#2f5fc0", rom: true },
    magnet: { topp: "#02100c", midt: "#07281f", bunn: "#0e4a3a", taake: "#4ff0b0", fjell: ["#2a5a4c", "#0a1f1a"], kant: "#9dffd8", lag: ["#114236", "#0d352b", "#092720"], sky: "#1fae80", vegg: ["#0c3a2f", "#051a15"] },
    ekstra1: { topp: "#04101c", midt: "#123a5a", bunn: "#e08a5a", taake: "#ffc08a", fjell: ["#4c5a7c", "#151d38"], kant: "#ffe0bd", lag: ["#3d5478", "#2c3f63", "#1e2c4a"], sky: "#4a90d0" },
    ekstra2: { topp: "#04120e", midt: "#0e3d38", bunn: "#4f8f6a", taake: "#8ff0c0", fjell: ["#3a6a60", "#0e2622"], kant: "#b8ffe0", lag: ["#2a6a5c", "#1d5048", "#123a34"], sky: "#2fae8a" },
    ekstra3: { topp: "#030612", midt: "#0a1636", bunn: "#142a50", taake: "#60a0e0", fjell: ["#4a8ac0", "#1a2f66"], kant: "#c0e6ff", lag: [], sky: "#3f70d0", rom: true, hav: "110 180 255" },
    planet: { topp: "#08030f", midt: "#170a2a", bunn: "#2a1038", taake: "#b060d0", fjell: ["#c9754a", "#5c2440"], kant: "#ffd0a8", lag: [], sky: "#a03fb0", rom: true },
  };
  const tilf = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const blend = (a, b, u) => a + (b - a) * u;

  // Myke lysflekker som tegnes mange ganger
  const flekker = {};
  function flekk(farge) {
    if (flekker[farge]) return flekker[farge];
    const k = document.createElement("canvas"); k.width = k.height = 64; const x = k.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgb(${farge} / 1)`); g.addColorStop(0.35, `rgb(${farge} / .45)`); g.addColorStop(1, `rgb(${farge} / 0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (flekker[farge] = k);
  }

  function lag(el) {
    const c = el.getContext("2d", { alpha: false });
    const t = { b: 0, h: 0, px: 1, kam: { x: 0, y: 60, h: 150 }, forskyv: 0, partikler: [], rist: 0, glimt: 0, ringer: [], kvalitet: 1, tid: 0 };
    t.utseende = Object.fromEntries(DRAAPE_LAGER.VARER.map((g) => [g.id, g.valg[0]]));   // det som er valgt i hangaren
    // Fargene i flammen: glød, ytterst, midten og kjernen. Regnbueflammen skifter farge med tida.
    const HJUL = ["255 80 80", "255 160 50", "250 230 80", "90 230 120", "80 160 255", "180 110 255"];
    const drakt = () => window.DRAAPE_DRAKTER[t.utseende.drakt?.id];
    const flamme = () => { const f = t.utseende.flamme.f, d = drakt(); if (d?.flamme && t.utseende.flamme.id === "oransje") return d.flamme; if (f) return f; const i = Math.floor(t.tid * 5); return [HJUL[i % 6], HJUL[i % 6], HJUL[(i + 1) % 6], "255 255 245"]; };
    let bane = null, P = null, stier = null, bakvegg = null, lagstier = [], pynt = [], vignett = null, himmel = null, malt = null;   // malt: bildene fra draape-landskap.js for brettet
    const STJ = Array.from({ length: 190 }, (_, i) => [tilf(i), tilf(i + 500), 0.4 + 1.5 * tilf(i + 900) ** 3, tilf(i + 1300) * TAU]);

    t.tilpass = () => {
      const r = el.getBoundingClientRect(); if (!r.width) return;
      // Høyst 2,4 millioner punkter, og mindre hvis maskinen ikke henger med
      const dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(2.4e6 / (r.width * r.height)), 2) * t.kvalitet;
      t.b = r.width; t.h = r.height; t.px = dpr; el.width = Math.round(r.width * dpr); el.height = Math.round(r.height * dpr); vignett = himmel = null;
    };
    const skjerm = () => c.setTransform(t.px, 0, 0, t.px, 0, 0);
    const k = () => t.h / t.kam.h;
    const X = (x) => (t.b - t.forskyv) / 2 + (x - t.kam.x) * k(), Y = (y) => t.h / 2 - (y - t.kam.y) * k();
    const iMeter = () => { const s = k() * t.px; c.setTransform(s, 0, 0, -s, X(0) * t.px, Y(0) * t.px); };
    t.X = X; t.Y = Y; t.tilBane = (x, y) => [t.kam.x + (x - (t.b - t.forskyv) / 2) / k(), t.kam.y - (y - t.h / 2) / k()];
    const sti = (poly) => { const p = new Path2D(); poly.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p; };

    t.settBane = (b) => {
      bane = b; P = PALETT[b.palett] || PALETT[b.id] || PALETT[b.prove] || PALETT[b.verden]; stier = b.terreng.map(sti); bakvegg = b.bakvegg ? sti(b.bakvegg) : null; t.partikler = []; t.ringer = []; himmel = malt = null;
      // Fjellrekker i bakgrunnen
      lagstier = P.lag.map((_, n) => { const p = new Path2D(); p.moveTo(-700, -300); for (let x = -700; x <= 900; x += 9) { const q = x / (70 - 14 * n) + n * 11; p.lineTo(x, 44 - 15 * n + 17 * Math.sin(q) + 9 * Math.sin(q * 2.7 + 1) + 5 * Math.sin(q * 6.1) + 4 * (tilf(x + n * 77) - 0.5)); } p.lineTo(900, -300); p.closePath(); return p; });
      // Små krystaller og steiner langs fjellkantene
      pynt = [];
      b.terreng.forEach((poly, j) => poly.forEach(([x, y], i) => {
        const r = tilf(i * 3 + j * 91); if (Math.abs(x) > 260 || b.plasser.some((q) => x > q.x0 - 7 && x < q.x1 + 7 && Math.abs(y - q.y) < 4)) return;
        const a = poly[(i + 1) % poly.length], L = Math.hypot(a[0] - x, a[1] - y) || 1, nx = -(a[1] - y) / L, ny = (a[0] - x) / L, ute = D.inni(poly, x + nx, y + ny) ? -1 : 1;
        if (r < (b.bakvegg ? 0.17 : 0.05)) pynt.push({ x, y, v: Math.atan2(ny * ute, nx * ute), s: 0.8 + 1.5 * tilf(i + 40), f: tilf(i + 7) < 0.6 ? 0 : 1 });
      }));
    };

    // ---------- Partikler ----------
    t.partikkel = (o) => { if (t.partikler.length < 700) t.partikler.push({ t: 0, g: 0, brems: 0, ...o }); };
    function bakke(x, y) {   // nærmeste bakke rett under punktet
      let best = -Infinity;
      for (const poly of bane.terreng) for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [e, f] = poly[j]; if (a > x !== e > x) { const v = b + ((f - b) * (x - a)) / (e - a); if (v <= y + 0.5 && v > best) best = v; } }
      return best;
    }
    t.motor = (s, dt) => {
      const n = Math.sin(s.vinkel * RAD), q = Math.cos(s.vinkel * RAD), x = s.x - 3.6 * n, y = s.y + 4 - 3.6 * q, g = bakke(x, y), d = y - g, w = flamme(), f = t.utseende.flamme.id === "oransje" && !drakt()?.flamme ? undefined : [w[3], w[2], w[1]];
      for (let i = 0; i < Math.max(1, Math.round(dt * 190)); i++) {
        const v = 30 + 22 * Math.random(), sp = (Math.random() - 0.5) * 9;
        t.partikkel({ x: x - n * Math.random() * 2, y: y - q * Math.random() * 2, vx: s.vx - v * n + sp * q, vy: s.vy - v * q - sp * n, liv: 0.22 + 0.32 * Math.random(), r: 1.5 + Math.random(), type: "ild", f, gulv: g });
      }
      if (Math.random() < dt * 45) t.partikkel({ x, y, vx: s.vx - 14 * n + (Math.random() - 0.5) * 3, vy: s.vy - 14 * q, liv: 1.3 + Math.random(), r: 1.3, type: "royk", brems: 1.2, gulv: g });
      if (d < 26 && q > 0.5) for (let i = 0; i < Math.round((dt * 190 * (26 - d)) / 26 + Math.random()); i++) { const side = Math.random() < 0.5 ? -1 : 1; t.partikkel({ x: x + side * Math.random() * 3, y: g + 0.4, vx: side * (9 + 26 * Math.random()) * (1 - d / 40), vy: 1 + 6 * Math.random(), liv: 0.7 + 0.9 * Math.random(), r: 0.8 + 1.4 * Math.random(), g: 1.62, brems: 0.8, type: "stov" }); }
    };
    t.smell = (s) => {
      t.rist = 1; t.glimt = 1; t.ringer.push({ x: s.x, y: s.y + 3, t: 0 });
      for (let i = 0; i < 150; i++) { const a = Math.random() * TAU, v = 4 + 40 * Math.random() ** 2; t.partikkel({ x: s.x, y: s.y + 3, vx: Math.cos(a) * v + s.vx * 0.2, vy: Math.sin(a) * v + 4, liv: 0.5 + 1.4 * Math.random(), r: 1.6 + 2.4 * Math.random(), g: 1.62, brems: 1, type: i % 4 ? "ild" : "royk" }); }
      for (let i = 0; i < 16; i++) { const a = Math.random() * Math.PI, v = 8 + 20 * Math.random(); t.partikkel({ x: s.x, y: s.y + 3, vx: Math.cos(a) * v, vy: Math.sin(a) * v, liv: 2.5 + 2 * Math.random(), r: 0.6 + Math.random(), g: 1.62, vinkel: a, spinn: 12 * (Math.random() - 0.5), type: "vrak" }); }
    };
    t.jubel = (s) => { for (let i = 0; i < 80; i++) { const a = Math.PI * (0.15 + 0.7 * Math.random()), v = 10 + 24 * Math.random(); t.partikkel({ x: s.x + (Math.random() - 0.5) * 24, y: s.y + 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, liv: 1 + 1.4 * Math.random(), r: 0.9 + Math.random(), g: 9, brems: 0.6, type: i % 3 ? "gull" : "is" }); } };
    t.plukk = (x, y) => { t.ringer.push({ x, y, t: 0, is: true }); for (let i = 0; i < 34; i++) { const a = Math.random() * TAU, v = 5 + 20 * Math.random(); t.partikkel({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, liv: 0.5 + 0.7 * Math.random(), r: 1.1 + Math.random(), brems: 2, type: "is" }); } };
    t.oppdater = (dt) => {
      t.tid += dt; t.rist = Math.max(0, t.rist - dt * 1.6); t.glimt = Math.max(0, t.glimt - dt * 3);
      for (const p of t.partikler) { p.t += dt; const q = Math.exp(-p.brems * dt); p.vx *= q; p.vy = p.vy * q - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.spinn) p.vinkel += p.spinn * dt;
        if (p.gulv !== undefined && p.y < p.gulv + 0.5) { p.y = p.gulv + 0.5; p.vx += (Math.random() - 0.5) * Math.abs(p.vy) * 1.5; p.vy = 2 * Math.random(); } }   // flammen sprer seg langs bakken
      t.partikler = t.partikler.filter((p) => p.t < p.liv);
      for (const r of t.ringer) r.t += dt; t.ringer = t.ringer.filter((r) => r.t < 0.9);
    };

    // ---------- Bakgrunnen ----------
    const bilde = (k, [x0, x1, y0, y1]) => { c.save(); c.scale(1, -1); c.drawImage(k, x0, -y1, x1 - x0, y1 - y0); c.restore(); };   // et bilde i meter
    const rekke = (n) => { const f = 0.12 + 0.17 * n, s = (t.h / 150) * (1 + ((t.kam.h > 0 ? 150 / t.kam.h : 1) - 1) * f * 0.6) * t.px; c.setTransform(s, 0, 0, -s, ((t.b - t.forskyv) / 2) * t.px - t.kam.x * f * s, (t.h * 0.97 + (t.kam.y - 55) * f * 1.6 * (t.h / 150)) * t.px); };
    function maltBakgrunn() {
      malt ||= { ...L.brett(bane, P, stier, bakvegg), ting: L.paaBakken(bane) }; if (!himmel) himmel = L.himmel(P, t.b, t.h, flekk);
      if (bane.bakvegg && bane.bakvegg[0][0] <= -200) { c.fillStyle = P.topp; c.fillRect(0, 0, t.b, t.h); return; }   // inne i ei grotte synes ikke himmelen
      const rom = t.b * 0.125; c.drawImage(himmel, Math.max(-2 * rom, Math.min(0, -rom - (t.kam.x - (bane.felt[0] + bane.felt[1]) / 2) * 0.4)), 0, t.b * 1.25, t.h);
      c.fillStyle = "#fff"; for (const [x, y, r, f] of STJ) { if (r < 0.6) continue; c.globalAlpha = 0.5 + 0.4 * Math.sin(t.tid * 1.6 + f); const sx = (((x * t.b * 1.2 - t.kam.x * 0.4) % t.b) + t.b) % t.b, sy = y * t.h * 0.7 + t.kam.y * 0.2; c.beginPath(); c.arc(sx, sy, r * 0.85, 0, TAU); c.fill(); }
      const x = t.b * 0.76 - t.kam.x * 0.7, y = t.h * 0.27 + t.kam.y * 0.35, r = t.h * 0.105;
      c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5; c.drawImage(flekk("90 160 255"), x - r * 1.95, y - r * 1.95, r * 3.8, r * 3.8); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.drawImage(L.jord(), x - r, y - r, 2 * r, 2 * r);
      L.rekker(P).forEach((q, n) => { rekke(n); bilde(q.k, q.utsnitt); }); skjerm();
    }
    function bakgrunn() {
      skjerm(); if (P.maalt) return maltBakgrunn();
      if (!himmel) { himmel = c.createLinearGradient(0, 0, 0, t.h); himmel.addColorStop(0, P.topp); himmel.addColorStop(0.55, P.midt); himmel.addColorStop(1, P.bunn); }
      c.fillStyle = himmel; c.fillRect(0, 0, t.b, t.h);
      c.globalCompositeOperation = "lighter";
      const skyfarge = [1, 3, 5].map((i) => parseInt(P.sky.slice(i, i + 2), 16)).join(" ");
      c.globalAlpha = 0.3; for (const [x, y, r] of [[0.22, 0.25, 0.75], [0.72, 0.12, 0.6], [0.95, 0.5, 0.55]]) { const R = r * t.h, sx = x * t.b - t.kam.x * 0.4; c.drawImage(flekk(skyfarge), sx - R, y * t.h - R * 0.7, 2 * R, 1.4 * R); }
      if (!P.storm) for (const [x, y, r, f] of STJ) { c.globalAlpha = 0.45 + 0.4 * Math.sin(t.tid * 1.6 + f); c.fillStyle = "#fff"; const sx = (((x * t.b * 1.2 - t.kam.x * 0.5) % t.b) + t.b) % t.b, sy = y * t.h * (P.rom ? 1 : 0.85) + t.kam.y * 0.25; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill(); }
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      if (P.storm) skyer(); else if (!bane.planet) jorda(t.b * 0.76 - t.kam.x * 0.7, t.h * 0.27 + t.kam.y * 0.35, t.h * 0.105);
      // Fjellrekkene, lengst bak først
      lagstier.forEach((p, n) => {
        rekke(n); c.fillStyle = P.lag[n]; c.fill(p);
      });
      skjerm(); if (P.rom) return;
      const g = c.createLinearGradient(0, t.h * 0.5, 0, t.h); g.addColorStop(0, P.taake + "00"); g.addColorStop(1, P.taake + "4a"); c.fillStyle = g; c.fillRect(0, t.h * 0.5, t.b, t.h * 0.5);
    }
    function skyer() {
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 12; i++) { const R = t.h * (0.16 + 0.16 * tilf(i + 20)), b = t.b + 4 * R, x = ((((tilf(i) * b - t.tid * (12 + 14 * tilf(i + 60)) - t.kam.x * 1.2) % b) + b) % b) - 2 * R, y = t.h * (0.04 + 0.42 * tilf(i + 90)) + t.kam.y * 0.5; c.globalAlpha = 0.16; c.drawImage(flekk("255 225 150"), x - 2 * R, y - R * 0.5, 4 * R, R); }
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
    }
    function jorda(x, y, r) {
      c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.55; c.drawImage(flekk("90 160 255"), x - r * 2, y - r * 2, r * 4, r * 4); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
      const g = c.createRadialGradient(x - r * 0.5, y - r * 0.5, r * 0.1, x, y, r * 1.1); g.addColorStop(0, "#8fd0ff"); g.addColorStop(0.5, "#2f78cf"); g.addColorStop(1, "#0e2a66"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.fillStyle = "rgb(96 160 98 / .85)"; for (const [a, b, m, n, v] of [[-0.35, -0.25, 0.36, 0.22, 0.5], [0.05, 0.3, 0.26, 0.38, -0.3], [0.55, -0.15, 0.3, 0.2, 0.9]]) { c.beginPath(); c.ellipse(x + a * r, y + b * r, m * r, n * r, v, 0, TAU); c.fill(); }
      c.fillStyle = "rgb(255 255 255 / .6)"; for (const [a, b, m, n] of [[-0.1, -0.62, 0.55, 0.09], [0.3, 0.02, 0.5, 0.07], [-0.4, 0.5, 0.42, 0.07], [0, -0.95, 0.4, 0.12]]) { c.beginPath(); c.ellipse(x + a * r, y + b * r, m * r, n * r, 0.15, 0, TAU); c.fill(); }
      const s = c.createLinearGradient(x - r * 0.4, y - r * 0.4, x + r, y + r); s.addColorStop(0.25, "rgb(3 6 20 / 0)"); s.addColorStop(0.8, "rgb(3 6 20 / .88)"); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      c.restore();
    }

    // ---------- Fjell, plasser og krystaller ----------
    function terreng(s) {
      const [, , y0, y1] = bane.felt;
      iMeter();
      if (bakvegg && malt) bilde(malt.vegg, malt.utsnitt);
      else if (bakvegg) {
        const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, P.vegg[0]); g.addColorStop(1, P.vegg[1]); c.fillStyle = g; c.fill(bakvegg);
        c.save(); c.clip(bakvegg); c.lineWidth = 0.8; c.strokeStyle = P.kant + "14"; for (let i = 0; i < 26; i++) { const y = y0 + i * 6.5; c.beginPath(); for (let x = -60; x <= 260; x += 10) c.lineTo(x, y + 3 * Math.sin(x / 17 + i * 2) + 2 * tilf(x + i)); c.stroke(); } c.restore();
      }
      felt(); if (bane.planet) lufthav();
      const pl = bane.planet, g = pl ? c.createRadialGradient(-pl.R * 0.4, pl.R * 0.5, 2, 0, 0, pl.R * 1.1) : c.createLinearGradient(0, Math.min(y1, 85), 0, y0); g.addColorStop(0, P.fjell[0]); g.addColorStop(1, P.fjell[1]);
      const helt = malt && X(malt.utsnitt[0]) <= 0 && X(malt.utsnitt[1]) >= t.b && Y(malt.utsnitt[3]) <= 0 && Y(malt.utsnitt[2]) >= t.h;   // på svært brede skjermer rekker ikke bildet helt ut
      if (malt) {   // steinene og tingene tegnes først, så fjellet dekker foten av dem
        for (const q of malt.ting) { c.save(); c.translate(q.x, q.y); c.rotate(q.v); q.tegn(c, t.tid); c.restore(); }
        if (!bakvegg) for (const q of pynt) { c.save(); c.translate(q.x, q.y); c.rotate(q.v - Math.PI / 2); L.stein(c, P, q.s * 0.85, q.x); c.restore(); }
        if (!helt) { c.fillStyle = g; for (const p of stier) c.fill(p); }
        bilde(malt.fjell, malt.utsnitt);
      }
      else for (const p of stier) {
        c.fillStyle = g; c.fill(p); c.save(); c.clip(p); c.lineJoin = "round";
        for (const [b, a] of [[15, "12"], [8, "18"], [3.4, "2c"]]) { c.lineWidth = b; c.strokeStyle = P.kant + a; c.stroke(p); }
        c.restore();
      }
      // Lyset fra motoren og frontlyset på fjellet
      if (s && s.status !== "krasj") {
        c.save(); c.globalCompositeOperation = "lighter"; const samlet = new Path2D(); for (const p of stier) samlet.addPath(p); if (bakvegg) samlet.addPath(bakvegg); c.clip(samlet);
        const n = Math.sin(s.vinkel * RAD), q = Math.cos(s.vinkel * RAD), R = s.gass ? 44 + 5 * Math.random() : 25; c.globalAlpha = s.gass ? 0.6 : 0.26;
        c.drawImage(flekk(s.gass ? flamme()[0] : "150 190 255"), s.x - (s.gass ? 9 * n : 0) - R, s.y + 4 - (s.gass ? 9 * q : 0) - R, 2 * R, 2 * R); c.restore();
      }
      for (const p of stier) { c.lineWidth = malt ? 0.4 : 0.55; c.strokeStyle = P.kant; c.globalAlpha = 0.85; c.stroke(p); } c.globalAlpha = 1;
      for (const q of malt && !bakvegg ? [] : pynt) {
        c.save(); c.translate(q.x, q.y); c.rotate(q.v - Math.PI / 2);
        if (bakvegg) { const f = q.f ? "255 120 220" : "110 230 255"; c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.33 + 0.1 * Math.sin(t.tid * 2 + q.x); const R = 7 * q.s; c.drawImage(flekk(f), -R, -R, 2 * R, 2 * R); c.globalCompositeOperation = "source-over"; c.globalAlpha = 0.95; for (const [a, h, b] of [[-0.45, 2.1, 0.5], [0.35, 2.8, 0.55], [0, 3.6, 0.6]]) { c.fillStyle = `rgb(${f} / ${b === 0.6 ? 0.95 : 0.65})`; c.beginPath(); c.moveTo(-b * q.s, -0.4); c.lineTo(a * 2.2 * q.s, h * q.s); c.lineTo(b * q.s, -0.4); c.fill(); if (malt) { c.fillStyle = "rgb(255 255 255 / .38)"; c.beginPath(); c.moveTo(-b * q.s, -0.4); c.lineTo(a * 2.2 * q.s, h * q.s); c.lineTo(-b * 0.1 * q.s, -0.4); c.fill(); } } }
        else { c.fillStyle = P.fjell[0]; c.strokeStyle = P.kant + "99"; c.lineWidth = 0.3; c.beginPath(); c.moveTo(-1.6 * q.s, -0.3); c.lineTo(-1 * q.s, 1.1 * q.s); c.lineTo(0.5 * q.s, 1.4 * q.s); c.lineTo(1.7 * q.s, -0.3); c.fill(); c.stroke(); }
        c.restore();
      }
      for (const p of bane.plasser) {
        const m = (p.x0 + p.x1) / 2, w = (p.x1 - p.x0) / 2 - 1, f = p.mal ? "255 205 90" : "150 175 220", blunk = p.mal ? 0.55 + 0.45 * Math.sin(t.tid * 4) : 0.4;
        c.fillStyle = "#2b3352"; c.beginPath(); c.moveTo(m - w, p.y); c.lineTo(m + w, p.y); c.lineTo(m + w - 2, p.y - 2.2); c.lineTo(m - w + 2, p.y - 2.2); c.fill();
        c.fillStyle = `rgb(${f})`; c.fillRect(m - w, p.y - 0.45, 2 * w, 0.45);
        if (p.mal) { c.save(); c.beginPath(); c.moveTo(m - w, p.y - 0.45); c.lineTo(m + w, p.y - 0.45); c.lineTo(m + w - 1.2, p.y - 1.4); c.lineTo(m - w + 1.2, p.y - 1.4); c.clip(); c.fillStyle = "#ffcd5a"; for (let x = m - w; x < m + w; x += 3.4) { c.beginPath(); c.moveTo(x, p.y); c.lineTo(x + 1.7, p.y); c.lineTo(x + 0.5, p.y - 2); c.lineTo(x - 1.2, p.y - 2); c.fill(); } c.restore(); }
        c.globalCompositeOperation = "lighter";
        if (p.mal) for (const sd of [-1, 1]) { const x = m + sd * w, g2 = c.createLinearGradient(0, p.y, 0, p.y + 34); g2.addColorStop(0, `rgb(${f} / .3)`); g2.addColorStop(1, `rgb(${f} / 0)`); c.fillStyle = g2; c.beginPath(); c.moveTo(x - 0.5, p.y); c.lineTo(x - 3.5, p.y + 34); c.lineTo(x + 3.5, p.y + 34); c.lineTo(x + 0.5, p.y); c.fill(); }
        for (const sd of [-1, 1]) { const R = 4.5; c.globalAlpha = blunk; c.drawImage(flekk(f), m + sd * w - R, p.y + 0.6 - R, 2 * R, 2 * R); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      }
      utstyr(s);
      bane.krystaller.forEach(([x, y], i) => {
        if (s && s.krystaller[i]) return;
        const yy = y + 0.7 * Math.sin(t.tid * 2.2 + i * 2), b = 1.7 * Math.cos(t.tid * 1.7 + i);
        if (malt) { c.globalAlpha = 0.75; c.drawImage(flekk("4 12 44"), x - 7, yy - 7, 14, 14); }   // mørk bunn, så krystallen synes foran jorda også
        c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.75; c.drawImage(flekk("90 225 255"), x - 8, yy - 8, 16, 16); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
        for (const [u, v, f] of [[-1.7, b, "#4fb8ef"], [b, 1.7, "#a8f2ff"]]) { c.fillStyle = f; c.beginPath(); c.moveTo(x, yy + 3); c.lineTo(x + u, yy); c.lineTo(x, yy - 3); c.lineTo(x + v, yy); c.fill(); }
        if (malt) { c.strokeStyle = "rgb(4 16 52 / .8)"; c.lineWidth = 0.3; c.lineJoin = "round"; c.beginPath(); c.moveTo(x, yy + 3.1); c.lineTo(x + Math.max(1.7, Math.abs(b)), yy); c.lineTo(x, yy - 3.1); c.lineTo(x - Math.max(1.7, Math.abs(b)), yy); c.closePath(); c.stroke(); }
      });
    }

    // ---------- Feltene, vinden, planeten, stasjonen, modulen og lasta ----------
    function piler(x, y, dx, dy) { const L = Math.hypot(dx, dy), u = dx / L, v = dy / L; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.moveTo(x + dx - 1.6 * u - 1.1 * v, y + dy - 1.6 * v + 1.1 * u); c.lineTo(x + dx, y + dy); c.lineTo(x + dx - 1.6 * u + 1.1 * v, y + dy - 1.6 * v - 1.1 * u); c.stroke(); }
    function felt() {   // tegnes bak fjellet
      const [x0, x1, y0, y1] = bane.felt; c.lineCap = "round";
      if (bane.sone) {
        const { E } = bane.sone, a = Math.max(bane.sone.x0, x0 - 40), b = Math.min(bane.sone.x1, x1 + 40), f = E ? "120 255 200" : "150 190 255"; c.fillStyle = `rgb(${f} / .07)`; c.fillRect(a, y0 - 20, b - a, y1 - y0 + 60);
        c.strokeStyle = `rgb(${f} / .5)`; c.lineWidth = 0.4; c.setLineDash([2, 2.5]); for (const x of [a, b]) { c.beginPath(); c.moveTo(x, y0 - 20); c.lineTo(x, y1 + 40); c.stroke(); } c.setLineDash([]);
        c.strokeStyle = `rgb(${f} / .34)`; c.lineWidth = 0.45;
        for (let x = a + 7; x < b; x += 13) for (let y = y0; y < y1 + 10; y += 13) {
          if (E) piler(x, y + ((t.tid * 5 + x) % 13), 0, 6);   // feltet oppover
          else { c.beginPath(); c.arc(x, y, 1.9, 0, TAU); c.moveTo(x - 1.3, y - 1.3); c.lineTo(x + 1.3, y + 1.3); c.moveTo(x - 1.3, y + 1.3); c.lineTo(x + 1.3, y - 1.3); c.stroke(); }   // feltet inn i skjermen
        }
      }
      for (const w of bane.vind || []) {
        const b = x1 - x0 + 260; c.strokeStyle = "rgb(255 240 190 / .3)"; c.lineWidth = 0.35;
        for (let i = 0; i < 46; i++) { const y = w.y + 3 + 105 * tilf(i), L = 7 + 11 * tilf(i + 9), x = x0 - 130 + ((((tilf(i + 70) * b + t.tid * w.vx * (2 + tilf(i + 30))) % b) + b) % b); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y + 0.8 * Math.sin(t.tid * 2 + i), x + L, y); c.stroke(); }
        c.strokeStyle = "rgb(255 240 190 / .35)"; c.setLineDash([1.5, 3]); c.beginPath(); c.moveTo(x0 - 130, w.y); c.lineTo(x1 + 130, w.y); c.stroke(); c.setLineDash([]);
      }
    }
    function lufthav() {
      const R = bane.planet.R; c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5; c.drawImage(flekk(P.hav || "255 130 90"), -R * 1.75, -R * 1.75, R * 3.5, R * 3.5); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      if (bane.korridor) { c.strokeStyle = "rgb(127 231 255 / .4)"; c.lineWidth = 0.4; c.setLineDash([2, 3]); for (const q of bane.korridor) { c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); } c.setLineDash([]); }
      if (bane.stasjon) { c.strokeStyle = "rgb(255 205 90 / .35)"; c.lineWidth = 0.4; c.setLineDash([2, 3]); c.beginPath(); c.arc(0, 0, bane.stasjon.r, 0, TAU); c.stroke(); c.setLineDash([]); }
    }
    const boks = (x, y, b, h, r) => { c.beginPath(); c.roundRect(x, y, b, h, r); };
    const metall = (y, h) => { const g = c.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, "#f2f5ff"); g.addColorStop(0.45, "#aab4cf"); g.addColorStop(1, "#4d5673"); return g; };
    function lysring(x, y, r) {
      const p = 0.6 + 0.4 * Math.sin(t.tid * 3.5); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.45 * p; c.drawImage(flekk("255 205 90"), x - 2 * r, y - 2 * r, 4 * r, 4 * r); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      c.strokeStyle = "#ffcd5a"; c.lineWidth = 0.9; c.setLineDash([4, 2.2]); c.lineDashOffset = -t.tid * 4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    }
    function utstyr(s) {   // tegnes foran fjellet, bak skipet
      c.lineJoin = "round";
      if (bane.ring) lysring(bane.ring.x, bane.ring.y, bane.ring.r || 9);
      if (bane.stasjon) {
        const q = D.stasjon(bane, s ? s.t : t.tid); lysring(q.x, q.y, 9); c.save(); c.translate(q.x, q.y); c.rotate(-Math.atan2(q.x, q.y));
        c.strokeStyle = "#131a33"; c.lineWidth = 0.2; c.fillStyle = "#2c5fb8"; for (const m of [-1, 1]) { boks(m > 0 ? 2.6 : -7.6, -1.2, 5, 2.4, 0.2); c.fill(); c.stroke(); } c.fillStyle = metall(-1.8, 3.6); boks(-2.4, -1.8, 4.8, 3.6, 0.9); c.fill(); c.stroke(); c.restore();
      }
      if (bane.modul) {
        const m = s ? s.modul : { x: bane.modul.x }, p = bane.port, L = D.MODUL; c.strokeStyle = "rgb(255 205 90 / .4)"; c.lineWidth = 0.35;
        for (const y of [-4.9, 4.9]) { c.setLineDash([2.5, 2]); c.beginPath(); c.moveTo(-20, y); c.lineTo(p, y); c.stroke(); } c.setLineDash([]);
        c.lineWidth = 0.35; c.strokeStyle = "#131a33"; c.fillStyle = metall(-48, 96); boks(p, -48, 60, 96, 6); c.fill(); c.stroke();
        c.fillStyle = "rgb(20 30 60 / .55)"; for (const y of [-36, -24, 20, 32]) { boks(p + 5, y, 46, 5, 1); c.fill(); } c.fillStyle = "#ffe9a8"; for (let i = 0; i < 9; i++) for (const y of [-34.2, -22.2, 21.8, 33.8]) if (tilf(i + y) > 0.35) c.fillRect(p + 7.5 + i * 4.7, y, 1.8, 1.5);
        c.fillStyle = "#0a1024"; boks(p - 0.6, -5.2, 13, 10.4, 1); c.fill(); c.fillStyle = "#ffcd5a"; c.fillRect(p - 0.8, 5.2, 9, 0.8); c.fillRect(p - 0.8, -6, 9, 0.8);
        c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.55 + 0.45 * Math.sin(t.tid * 4); for (const y of [6, -6]) c.drawImage(flekk("255 205 90"), p - 5, y - 5, 10, 10); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
        c.save(); c.translate(m.x, 0); c.fillStyle = metall(-4.2, 8.4); boks(-L + 1, -4.2, 2 * L - 2, 8.4, 1.6); c.fill(); c.stroke(); c.fillStyle = "#ff7a3d"; c.fillRect(-6, -4.1, 1.5, 8.2); c.fillRect(4.5, -4.1, 1.5, 8.2); c.fillStyle = "#39a9e8"; for (const x of [-2.4, 0, 2.4]) { c.beginPath(); c.arc(x, 1, 0.8, 0, TAU); c.fill(); }
        c.fillStyle = "#525c7c"; boks(-L, -2.4, 1.6, 4.8, 0.4); c.fill(); c.stroke(); boks(L - 1.6, -2.4, 1.6, 4.8, 0.4); c.fill(); c.stroke(); c.restore();
      }
      const l = s ? s.last : bane.last && !bane.last.festet ? bane.last : null;
      if (l && s?.status !== "krasj") {
        if (l.festet) { const y = s.y + D.TYNGDEPUNKT, d = Math.hypot(l.x - s.x, l.y - y), slakk = Math.max(0, D.TAU_LENGDE - d); c.strokeStyle = "#ffe2b0"; c.lineWidth = 0.35; c.beginPath(); c.moveTo(s.x, y); c.quadraticCurveTo((s.x + l.x) / 2, (y + l.y) / 2 - slakk, l.x, l.y + 1.4); c.stroke(); }
        else { c.strokeStyle = "rgb(255 205 90 / .6)"; c.lineWidth = 0.35; c.setLineDash([1.6, 2]); c.beginPath(); c.arc(l.x, l.y, D.TAU_LENGDE, 0, Math.PI); c.stroke(); c.setLineDash([]); }
        c.save(); c.translate(l.x, l.y); if (l.festet) c.rotate(Math.atan2(l.x - s.x, s.y + D.TYNGDEPUNKT - l.y)); c.fillStyle = "#d98a35"; c.strokeStyle = "#2a1606"; c.lineWidth = 0.25; boks(-1.7, -1.5, 3.4, 3, 0.3); c.fill(); c.stroke(); c.fillStyle = "#ffcd5a"; c.fillRect(-1.6, -0.35, 3.2, 0.7); c.fillRect(-0.35, -1.4, 0.7, 2.8); c.restore();
      }
      if (s?.program?.type === "skjerm" && s.status === "flyr") {   // fallskjermen har riktig bredde for arealet
        const r = Math.max(2, Math.min(30, Math.sqrt(s.program.verdi / Math.PI))), y = s.y + 8, h = 9 + r * 0.6; c.strokeStyle = "rgb(255 255 255 / .7)"; c.lineWidth = 0.18; c.beginPath(); for (const u of [-1, -0.5, 0, 0.5, 1]) { c.moveTo(s.x, y); c.lineTo(s.x + u * r, y + h); } c.stroke();
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#fff4e0" : "#ff7a3d"; const a = -1 + i / 3, b = a + 1 / 3; c.beginPath(); c.moveTo(s.x + a * r, y + h); c.quadraticCurveTo(s.x + a * r * 0.9, y + h + r * 0.62, s.x, y + h + r * 0.72); c.quadraticCurveTo(s.x + b * r * 0.9, y + h + r * 0.62, s.x + b * r, y + h); c.fill(); }
      }
    }

    // ---------- Partikler og skipet ----------
    const ILD = ["255 235 170", "255 150 60", "230 70 40"], PF = { gull: "255 210 100", is: "120 230 255" };
    function partikler() {
      iMeter();
      for (const lys of [false, true]) {
        c.globalCompositeOperation = lys ? "lighter" : "source-over";
        for (const p of t.partikler) {
          const u = p.t / p.liv, ild = p.type === "ild"; if ((p.type === "royk" || p.type === "stov" || p.type === "vrak") === lys) continue;
          if (p.type === "vrak") { c.save(); c.globalAlpha = 1 - u ** 3; c.translate(p.x, p.y); c.rotate(p.vinkel); c.fillStyle = "#cbd3e6"; c.fillRect(-p.r, -p.r * 0.4, 2 * p.r, 0.8 * p.r); c.restore(); continue; }
          const f = ild ? (p.f || ILD)[u < 0.25 ? 0 : u < 0.6 ? 1 : 2] : p.type === "royk" ? "150 155 185" : p.type === "stov" ? "200 200 220" : PF[p.type];
          const r = p.r * (p.type === "royk" ? 1 + 3 * u : p.type === "stov" ? 1 + 1.4 * u : ild ? 1.3 * (1 - 0.4 * u) : 1.3); c.globalAlpha = (1 - u) * (p.type === "royk" ? 0.22 : p.type === "stov" ? 0.4 : ild ? 0.5 : 0.85); c.drawImage(flekk(f), p.x - r, p.y - r, 2 * r, 2 * r);
        }
      }
      for (const r of t.ringer) { const u = r.t / 0.9; c.globalAlpha = (1 - u) ** 2; c.strokeStyle = r.is ? "#9af0ff" : "#ffd9a0"; c.lineWidth = 2.2 * (1 - u); c.beginPath(); c.arc(r.x, r.y, (r.is ? 16 : 46) * Math.sqrt(u), 0, TAU); c.stroke(); }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    function skip(x, y, vinkel, gass, spok) {
      iMeter(); c.save(); c.translate(x, y + D.TYNGDEPUNKT); c.rotate(-vinkel * RAD);
      if (spok) { c.globalAlpha = 0.38; c.fillStyle = "#7fe7ff"; kropp(); c.fill(); c.restore(); return; }
      const dr = drakt(), dk = { c, tid: t.tid, flekk }; dr?.bak?.(dk);
      c.translate(0, -D.TYNGDEPUNKT);
      if (gass) {
        const w = flamme(), f = Math.min(0.85 + 0.3 * Math.random(), gass === "vis" ? 9 : Math.max(0.15, (y + 1 - bakke(x, y + 2)) / 11)); c.globalCompositeOperation = "lighter"; c.drawImage(flekk(w[0]), -9, -11, 18, 18);
        for (const [b, h, a, e] of [[1.5, 11, w[1], 0.55], [1.05, 7.5, w[2], 0.8], [0.6, 4.6, w[3], 1]]) { const g = c.createLinearGradient(0, 1, 0, 1 - h * f); g.addColorStop(0, `rgb(${a} / ${e})`); g.addColorStop(1, `rgb(${a} / 0)`); c.fillStyle = g; c.beginPath(); c.moveTo(-b, 1); c.quadraticCurveTo(-b * 1.3, 1 - h * f * 0.4, 0, 1 - h * f); c.quadraticCurveTo(b * 1.3, 1 - h * f * 0.4, b, 1); c.fill(); }
        c.globalCompositeOperation = "source-over";
      }
      c.lineCap = c.lineJoin = "round";
      for (const [f, b] of [["#131a33", 0.75], ["#c3cce4", 0.38]]) { c.strokeStyle = f; c.lineWidth = b; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 1.7, 3.6); c.lineTo(m * 2.95, 0.35); c.moveTo(m * 1.3, 2.1); c.lineTo(m * 2.45, 1.7); c.moveTo(m * 2.2, 0.25); c.lineTo(m * 3.5, 0.25); c.stroke(); } }
      let g = c.createLinearGradient(-1.3, 0, 1.3, 0); g.addColorStop(0, "#8d97b5"); g.addColorStop(0.4, "#525c7c"); g.addColorStop(1, "#262d48"); c.fillStyle = g; c.beginPath(); c.moveTo(-0.7, 2.3); c.lineTo(-1.25, 0.9); c.lineTo(1.25, 0.9); c.lineTo(0.7, 2.3); c.fill();
      c.translate(0, D.TYNGDEPUNKT); g = c.createLinearGradient(-2.4, 1, 2.4, -1); const U = t.utseende; U.skrog.f.forEach((q, i) => g.addColorStop([0, 0.45, 1][i], q)); c.fillStyle = g; if (U.pynt.id === "krone") krone(); c.fillStyle = g; kropp(); c.fill(); c.lineWidth = 0.18; c.strokeStyle = "#0b1024"; c.stroke();
      c.save(); kropp(); c.clip(); if (dr) dr.skrog(dk); else [].concat(U.stripe.f).forEach((q, i, a) => { c.fillStyle = q; c.fillRect(-3, -0.7 - (0.75 * (i + 1)) / a.length, 6, 0.75 / a.length + 0.01); }); pynt2(U.pynt.id); if (!dr) { c.fillStyle = "rgb(10 15 35 / .25)"; c.fillRect(-3, 0.15, 6, 0.12); } c.restore(); if (dr) { kropp(); c.lineWidth = 0.18; c.strokeStyle = "#0b1024"; c.stroke(); }
      g = c.createLinearGradient(-0.9, 2.4, 0.9, 0.7); g.addColorStop(0, "#c9f6ff"); g.addColorStop(0.5, "#39a9e8"); g.addColorStop(1, "#0b3a77"); c.fillStyle = "#1a2242"; c.beginPath(); c.arc(0, 1.5, 1.28, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(0, 1.5, 1, 0, TAU); c.fill(); if (U.pilot.id !== "ingen") pilot(U.pilot.id);
      dr?.foran?.(dk); c.globalCompositeOperation = "lighter"; const bl = Math.sin(t.tid * 6) > 0.4 ? 1 : 0.15; for (const [m, f] of [[-1, "255 70 70"], [1, "80 255 140"]]) { c.globalAlpha = bl; c.drawImage(flekk(f), m * 2.3 - 1.1, -1.1 - 0.3, 2.2, 2.2); }
      c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    // Pynten på skroget og piloten i vinduet. Skroget går fra y = −1,9 til 4, og vinduet har sentrum i (0, 1,5) og radius 1.
    const mangekant = (f, ...p) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
    const rund = (f, x, y, a, b = a) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
    function krone() { mangekant("#ffcf3f", [-1, 3.3], [-1.35, 5], [-0.6, 4.3], [0, 5.4], [0.6, 4.3], [1.35, 5], [1, 3.3]); for (const [x, y, f] of [[-1.35, 5, "#ff5a7a"], [0, 5.4, "#7fe7ff"], [1.35, 5, "#ff5a7a"]]) rund(f, x, y, 0.2); }
    function pynt2(id) {
      if (id === "flagg") { const x = -0.95, y = -0.62, b = 1.9, h = 0.72; for (const [f, d] of [["#ba0c2f", 0], ["#ffffff", 0.24], ["#00205b", 0.12]]) { c.fillStyle = f; if (!d) c.fillRect(x, y, b, h); else { c.fillRect(x, y + h / 2 - d / 2, b, d); c.fillRect(x + 0.7 - d / 2, y, d, h); } } }
      else if (id === "stjerne") for (const m of [-1.45, 0, 1.45]) { const r = m ? 0.3 : 0.42; mangekant("#ffd23f", ...Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; return [m + q * Math.cos(a), -0.26 + q * Math.sin(a)]; })); }
      else if (id === "lyn") for (const m of [-1, 1]) mangekant("#ffe03a", [m * 1.75, 2], [m * 1.2, 0.35], [m * 1.6, 0.4], [m * 1.25, -0.65], [m * 2.15, 0.75], [m * 1.75, 0.7], [m * 2.05, 1.9]);
      else if (id === "tenner") { mangekant("#7a1022", [-1.9, -0.55], [1.9, -0.55], [1.5, -1.8], [-1.5, -1.8]); for (let i = 0; i < 6; i++) { const x = -1.8 + i * 0.6; mangekant("#ffffff", [x, -0.55], [x + 0.6, -0.55], [x + 0.3, -1.1]); mangekant("#ffffff", [x * 0.82, -1.8], [(x + 0.6) * 0.82, -1.8], [(x + 0.3) * 0.82, -1.3]); } }
    }
    function pilot(id) {
      c.save(); c.beginPath(); c.arc(0, 1.5, 1, 0, TAU); c.clip();
      if (id === "astronaut") { rund("#c9d1e6", 0, 0.35, 0.95, 0.5); rund("#ffffff", 0, 1.35, 0.74); rund("#1b2550", 0, 1.33, 0.54, 0.44); rund("#ffc95a", -0.14, 1.45, 0.24, 0.13); }
      else if (id === "katt") { for (const m of [-1, 1]) mangekant("#e8913f", [m * 0.62, 1.4], [m * 0.6, 2.3], [m * 0.12, 1.85]); rund("#e8913f", 0, 0.4, 0.75, 0.5); rund("#f2a552", 0, 1.3, 0.68, 0.6); for (const m of [-1, 1]) { rund("#1d2a1a", m * 0.27, 1.42, 0.11, 0.16); rund("#ffffff", m * 0.27 + 0.03, 1.48, 0.04); } rund("#fff3e0", 0, 1.1, 0.27, 0.17); rund("#d0506a", 0, 1.19, 0.08, 0.06); }
      else if (id === "and") { rund("#ffd62e", 0, 0.45, 0.9, 0.5); rund("#ffe04f", 0, 1.4, 0.58); rund("#ff8a2a", 0, 1.22, 0.33, 0.13); for (const m of [-1, 1]) rund("#1a1a1a", m * 0.24, 1.57, 0.09); }
      else if (id === "vesen") { rund("#58c95a", 0, 0.35, 0.5, 0.5); rund("#7be06a", 0, 1.45, 0.62, 0.68); for (const m of [-1, 1]) { c.save(); c.translate(m * 0.26, 1.48); c.rotate(m * 0.5); rund("#101820", 0, 0, 0.17, 0.27); rund("#ffffff", 0.03, 0.1, 0.05); c.restore(); } c.fillStyle = "#2b6b2f"; c.fillRect(-0.15, 1, 0.3, 0.05); }
      else if (id === "robot") { c.fillStyle = "#7d88a6"; c.fillRect(-0.6, 0.2, 1.2, 0.45); c.fillStyle = "#c3cce4"; c.fillRect(-0.62, 0.75, 1.24, 1.05); c.fillStyle = "#7d88a6"; c.fillRect(-0.04, 1.8, 0.08, 0.35); rund("#ff5a5a", 0, 2.18, 0.12); for (const m of [-1, 1]) rund("#36e0ff", m * 0.28, 1.42, 0.15); c.fillStyle = "#39415c"; c.fillRect(-0.32, 0.95, 0.64, 0.14); }
      c.fillStyle = "rgb(255 255 255 / .28)"; c.beginPath(); c.ellipse(-0.42, 2.02, 0.32, 0.14, 0.7, 0, TAU); c.fill(); c.restore();
    }
    function kropp() { c.beginPath(); c.moveTo(-2, -1.9); c.lineTo(2, -1.9); c.quadraticCurveTo(2.7, -0.3, 2.2, 1.2); c.quadraticCurveTo(1.5, 3.5, 0, 4); c.quadraticCurveTo(-1.5, 3.5, -2.2, 1.2); c.quadraticCurveTo(-2.7, -0.3, -2, -1.9); c.closePath(); }

    // ---------- Fysikkpausen: rutenett, krefter, linjal og merker (i piksler) ----------
    const str = () => Math.max(12, Math.min(20, t.h / 52));
    function skriv(tekst, x, y, farge, just = "center") {
      c.font = `650 ${str()}px ${SANS}`; const b = c.measureText(tekst).width, v = just === "center" ? b / 2 : 0, maks = t.b - t.forskyv - 8; x = Math.max(8 + v, Math.min(maks - b + v, x)); y = Math.max(str(), Math.min(t.h - str(), y));
      c.textAlign = just; c.textBaseline = "middle"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgb(5 8 22 / .85)"; c.strokeText(tekst, x, y); c.fillStyle = farge; c.fillText(tekst, x, y);
    }
    function pil(x, y, dx, dy, farge, navn, side = 1) {
      const L = Math.hypot(dx, dy); if (L < 6) return; const u = dx / L, v = dy / L, h = str() * 0.85, ex = x + dx, ey = y + dy;
      c.strokeStyle = c.fillStyle = farge; c.lineWidth = h * 0.3; c.lineCap = "butt"; c.beginPath(); c.moveTo(x, y); c.lineTo(ex - h * 0.8 * u, ey - h * 0.8 * v); c.stroke(); c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - h * u - h * 0.5 * v, ey - h * v + h * 0.5 * u); c.lineTo(ex - h * u + h * 0.5 * v, ey - h * v - h * 0.5 * u); c.fill();
      skriv(navn, ex + h * u - side * h * 1.1 * v, ey + h * v + side * h * 1.1 * u, farge);
    }
    function rutenett() {
      skjerm(); c.fillStyle = "rgb(6 20 52 / .5)"; c.fillRect(0, 0, t.b, t.h); const strek = () => { c.lineWidth = 1; c.strokeStyle = "rgb(127 231 255 / .17)"; };
      const [x0, y0] = t.tilBane(0, t.h), [x1, y1] = t.tilBane(t.b - t.forskyv, 0);
      for (let x = Math.ceil(x0 / 20) * 20; x <= x1; x += 20) { strek(); c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x), t.h); c.stroke(); }
      for (let y = Math.ceil(y0 / 20) * 20; y <= y1; y += 20) { strek(); c.beginPath(); c.moveTo(0, Y(y)); c.lineTo(t.b - t.forskyv, Y(y)); c.stroke(); if (y >= 0 && Y(y) > t.h * 0.12 && Y(y) < t.h - 24) skriv(`${y} m`, 10, Y(y), "#9fdcf0", "left"); }
    }
    function merke(h, tekst, x0, x1) {
      const y = Y(h), a = x0 == null ? 0 : X(x0), b = x1 == null ? t.b : X(x1); c.strokeStyle = "#7dffb2"; c.lineWidth = 2; c.setLineDash([10, 7]); c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); c.setLineDash([]);
      if (x0 == null) skriv(tekst, t.b - t.forskyv - 14 - (c.font = `650 ${str()}px ${SANS}`, c.measureText(tekst).width), y - str(), "#7dffb2", "left"); else skriv(tekst, (a + b) / 2, y - str(), "#7dffb2");
    }
    const NAVN = { Fe: "Fₑ", Fm: "Fₘ" };
    function krefter(s, gass) {
      const x = X(s.x), y = Y(s.y + D.TYNGDEPUNKT), n = Math.sin(s.vinkel * RAD), q = Math.cos(s.vinkel * RAD), N = (t.h * 0.272) / SKIP.F, v = Math.hypot(s.vx, s.vy), F = gass ? SKIP.F : 0;
      const tegn = (a, b, farge, navn) => { const L = Math.hypot(a, b) * N, m = L > t.h * 0.34 ? (t.h * 0.34) / L : 1; pil(x, y, a * N * m, -b * N * m, farge, navn); };   // svært store krefter får kortere pil
      for (const [k, a, b] of D.krefter(bane, s)) tegn(a, b, k === "G" ? "#8cc8ff" : k === "L" ? "#ffe08a" : "#ff9be8", NAVN[k] || k);
      if (F) tegn(F * n, F * q, "#ffa566", "F"); else if (s.status === "staar") tegn(0, SKIP.m * bane.g, "#dcb0ff", "N");
      const S = D.snordrag(bane, s, gass); if (S > 1) { const a = s.last.x - s.x, b = s.last.y - s.y - D.TYNGDEPUNKT, d = Math.hypot(a, b); tegn((S * a) / d, (S * b) / d, "#ffe2b0", "S"); }
      if (v > 0.5) { const L = t.h * (0.05 + 0.0035 * Math.min(v, 40)), loddrett = Math.abs(s.vy) > Math.abs(s.vx), o = str() * 2.6; pil(x + (loddrett ? o : 0), y - (loddrett ? 0 : o), (s.vx / v) * L, (-s.vy / v) * L, "#7dffb2", "v", s.vy < 0 ? -1 : 1); }
    }
    function linjal([a, b]) {
      const x0 = X(a[0]), y0 = Y(a[1]), x1 = X(b[0]), y1 = Y(b[1]); c.strokeStyle = "#ffd166"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.lineWidth = 1.2; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
      const y = Math.max(y0, y1) + str() * 1.3; skriv(`${komma(Math.hypot(b[0] - a[0], b[1] - a[1]), 1)} m  (vannrett ${komma(Math.abs(b[0] - a[0]), 1)} m, loddrett ${komma(Math.abs(b[1] - a[1]), 1)} m)`, (x0 + x1) / 2, y > t.h - str() ? Math.min(y0, y1) - str() : y, "#ffd166");
    }

    // o: { s, spok: [x, y, vinkel], pause, merker: [[h, tekst, x0, x1]], linjal, gass, rolig }
    t.tegn = (o) => {
      if (!t.b || !bane) return; const s = o.s, kam = { ...t.kam };
      if (t.rist > 0 && !o.rolig) { t.kam.x += (Math.random() - 0.5) * 7 * t.rist ** 2; t.kam.y += (Math.random() - 0.5) * 7 * t.rist ** 2; }
      bakgrunn(); terreng(s);
      if (o.spok) skip(o.spok[0], o.spok[1], o.spok[2], false, true);
      partikler();
      if (s && s.status !== "krasj") skip(s.x, s.y, s.vinkel, s.gass && !o.pause);
      skjerm();
      if (!vignett) { vignett = c.createRadialGradient(t.b / 2, t.h / 2, t.h * 0.45, t.b / 2, t.h / 2, Math.hypot(t.b, t.h) * 0.56); vignett.addColorStop(0, "rgb(2 4 14 / 0)"); vignett.addColorStop(1, "rgb(2 4 14 / .62)"); }
      c.fillStyle = vignett; c.fillRect(0, 0, t.b, t.h);
      if (o.pause) rutenett();
      for (const m of o.merker || []) merke(...m);
      if (o.pause && s) krefter(s, o.gass);
      if (o.linjal) linjal(o.linjal);
      if (o.lapp) skriv(o.lapp[0], X(s.x) + 7 * k(), Y(s.y + 7), o.lapp[1], "left");
      if (t.glimt > 0 && !o.rolig) { c.fillStyle = `rgb(255 236 200 / ${0.5 * t.glimt})`; c.fillRect(0, 0, t.b, t.h); }
      t.kam = kam;
    };
    // Hangaren: Dråpen henger i krana foran en vegg med lamper. Flammen brenner svakt når flamme er sann.
    t.hangar = (brenn) => {
      if (!t.b) return; t.kam = { x: 0, y: 11.5, h: 25 }; skjerm(); let g = c.createLinearGradient(0, 0, 0, t.h); g.addColorStop(0, "#0a1024"); g.addColorStop(1, "#222c52"); c.fillStyle = g; c.fillRect(0, 0, t.b, t.h);
      iMeter(); const b = (t.b / t.h) * 25;
      for (let x = -Math.ceil(b / 7) * 7; x < b; x += 7) { c.fillStyle = "rgb(140 165 220 / .06)"; c.fillRect(x + 0.2, 3, 6.6, 9.5); c.fillRect(x + 0.2, 13, 6.6, 12); c.fillStyle = "rgb(140 165 220 / .1)"; c.fillRect(x - 0.12, 2, 0.24, 24); }
      g = c.createLinearGradient(0, 2, 0, -2); g.addColorStop(0, "#46527c"); g.addColorStop(1, "#141b36"); c.fillStyle = g; c.fillRect(-b, -3, 2 * b, 5); c.fillStyle = "#ffcd5a"; for (let x = -b; x < b; x += 2.4) mangekant("#ffcd5a", [x, 2], [x + 1.2, 2], [x + 0.8, 1.6], [x - 0.4, 1.6]);
      c.globalCompositeOperation = "lighter"; for (const x of [-9, 9]) { g = c.createLinearGradient(x, 24, 0, 2); g.addColorStop(0, "rgb(190 215 255 / .3)"); g.addColorStop(1, "rgb(190 215 255 / .03)"); c.fillStyle = g; c.beginPath(); c.moveTo(x - 0.7, 24); c.lineTo(x + 0.7, 24); c.lineTo(x > 0 ? 2 : 6, 2); c.lineTo(x > 0 ? -6 : -2, 2); c.fill(); }
      c.globalAlpha = 0.5; c.drawImage(flekk("120 160 255"), -11, 1, 22, 22); if (brenn) c.drawImage(flekk(flamme()[0]), -9, -3, 18, 11); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      const y = 9.5 + 0.12 * Math.sin(t.tid * 1.3); c.strokeStyle = "#0b1024"; c.lineWidth = 0.35; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 1.9, y + 5); c.lineTo(m * 0.7, 21.6); c.stroke(); } c.fillStyle = "#525c7c"; c.fillRect(-1.4, 21.3, 2.8, 1.1); c.fillRect(-0.25, 22, 0.5, 4);
      skip(0, y, 0, brenn ? "vis" : false); skjerm(); g = c.createRadialGradient(t.b / 2, t.h / 2, t.h * 0.4, t.b / 2, t.h / 2, Math.hypot(t.b, t.h) * 0.6); g.addColorStop(0, "rgb(2 4 14 / 0)"); g.addColorStop(1, "rgb(2 4 14 / .7)"); c.fillStyle = g; c.fillRect(0, 0, t.b, t.h);
    };
    t.lerret = el;
    t.tegner = { c, flekk, skip, iMeter, skjerm, partikler, tilf };   // til scener i andre filer (draape-intro.js, draape-kart.js)
    t.blend = blend;
    return t;
  }
  window.DRAAPE_TEGNING = { lag };
})();
