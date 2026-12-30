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
    gruva: { maalt: true, malm: true, topp: "#0c0703", midt: "#2c1a0c", bunn: "#6b3f1a", taake: "#e09a4a", fjell: ["#6b4a30", "#21130b"], kant: "#ffcf95", lag: ["#4a2f1a", "#3a2412", "#28180c"], sky: "#a8662a", vegg: ["#3a2414", "#1a0f08"] },
    stormen: { maalt: true, lagdelt: true, topp: "#1c140e", midt: "#6b4f26", bunn: "#dda24c", taake: "#ffe08a", fjell: ["#74562f", "#26190e"], kant: "#ffe2a0", lag: ["#a07c40", "#7a5b30", "#543c21"], sky: "#c89a48", storm: true },
    rommet: { maalt: true, belte: true, topp: "#02040c", midt: "#081226", bunn: "#10233f", taake: "#3f6fb0", fjell: ["#81796f", "#2b2a33"], kant: "#f3e9da", lag: [], sky: "#2f5fc0", rom: true },
    magnet: { maalt: true, malm: [["#0f4a3c", "#46d8a4", "#dcfff0"], ["#4a1c56", "#d070e8", "#ffe0ff"]], topp: "#02100c", midt: "#07281f", bunn: "#0e4a3a", taake: "#4ff0b0", fjell: ["#2a5a4c", "#0a1f1a"], kant: "#9dffd8", lag: ["#114236", "#0d352b", "#092720"], sky: "#1fae80", vegg: ["#0c3a2f", "#051a15"] },
    ekstra1: { maalt: true, topp: "#04101c", midt: "#123a5a", bunn: "#e08a5a", taake: "#ffc08a", fjell: ["#4c5a7c", "#151d38"], kant: "#ffe0bd", lag: ["#3d5478", "#2c3f63", "#1e2c4a"], sky: "#4a90d0" },
    ekstra2: { maalt: true, nordlys: true, topp: "#04120e", midt: "#0e3d38", bunn: "#4f8f6a", taake: "#8ff0c0", fjell: ["#3a6a60", "#0e2622"], kant: "#b8ffe0", lag: ["#2a6a5c", "#1d5048", "#123a34"], sky: "#2fae8a" },
    ekstra3: { maalt: true, klode: "is", sol: "190 215 255", topp: "#030612", midt: "#0a1636", bunn: "#142a50", taake: "#60a0e0", fjell: ["#4a8ac0", "#1a2f66"], kant: "#c0e6ff", lag: [], sky: "#3f70d0", rom: true, hav: "110 180 255" },
    // Vraket: sjakta i en asteroide av metall, og Sørlys foran den magnetiske planeten. Isplaneten: is overalt.
    vrak1: { maalt: true, malm: [["#5a2c14", "#d07a3a", "#ffd9b0"], ["#0f4a5c", "#46c8d8", "#dcfcff"]], topp: "#04070f", midt: "#0c1830", bunn: "#1c3a52", taake: "#6fb8d8", fjell: ["#4a5878", "#141a2e"], kant: "#c4dcff", lag: ["#22304e", "#1a2540", "#131b31"], sky: "#3a78c0", vegg: ["#1c2744", "#0a0f20"] },
    vrak2: { maalt: true, foto: ["vrakplanet", 0.3, 0.64, 0.52], topp: "#020810", midt: "#06182a", bunn: "#0d3040", taake: "#40b0b0", fjell: ["#7c7a80", "#272a38"], kant: "#e2f0ff", lag: [], sky: "#2890a8", rom: true },
    is1: { maalt: true, is: true, topp: "#061226", midt: "#12395e", bunn: "#6db4d8", taake: "#c8f0ff", fjell: ["#6fa9cf", "#173a5c"], kant: "#effaff", lag: ["#5b93bb", "#41759f", "#2c5880"], sky: "#4aa8e0", vegg: ["#1c4e74", "#0a2138"] },
    is2: { maalt: true, is: true, topp: "#0a0c26", midt: "#2a2f66", bunn: "#e8a0a8", taake: "#ffd8d0", fjell: ["#7c9ed0", "#1d2f5c"], kant: "#f4f4ff", lag: ["#7d8cc0", "#5b6aa4", "#3e4a80"], sky: "#8a78e0", vegg: ["#27457c", "#0d1a3a"] },
    // Frostmånen: gul svovelis øverst, og blå metanis lenger nede
    kald1: { maalt: true, is: true, topp: "#05060f", midt: "#1c2440", bunn: "#8a7a48", taake: "#ffe9a0", fjell: ["#b3a25a", "#34301f"], kant: "#fffbd6", lag: ["#8f8250", "#6a6144", "#474438"], sky: "#c0a850", vegg: ["#4a4526", "#17170f"] },
    kald2: { maalt: true, is: true, topp: "#03040c", midt: "#141a3c", bunn: "#6a6a8c", taake: "#cfd8ff", fjell: ["#6f86b8", "#161f42"], kant: "#fff6c0", lag: ["#9a8f5e", "#5b648c", "#38426a"], sky: "#6a78d8", vegg: ["#24366c", "#0a1130"] },
    planet: { maalt: true, klode: "rust", sol: "255 190 120", hav: "255 150 100", topp: "#08030f", midt: "#170a2a", bunn: "#2a1038", taake: "#b060d0", fjell: ["#c9754a", "#5c2440"], kant: "#ffd0a8", lag: [], sky: "#a03fb0", rom: true },
  };
  // Kapittel 3 og 4. Tomme brett (bare rom) og simulatoren har ikke noe berg å male.
  Object.assign(PALETT, {
    kraft: { maalt: true, malm: [["#5a3414", "#e08a3a", "#ffe0b0"], ["#123c5a", "#4ab0e8", "#dcf4ff"]], topp: "#050716", midt: "#1a2450", bunn: "#8a5a4a", taake: "#ffb87a", fjell: ["#56597c", "#161a30"], kant: "#ffdcb4", lag: ["#4a4468", "#343456", "#232643"], sky: "#c07a4a", vegg: ["#2a3050", "#0c0f22"] },
    skred: { maalt: true, topp: "#140a1c", midt: "#6a3350", bunn: "#f0a07a", taake: "#ffd8c0", fjell: ["#8a5a58", "#2a1626"], kant: "#ffffff", utenjord: true, lag: ["#c08a90", "#9a6476", "#6c4258"], sky: "#e08a7a" },
    stjerne1: { maalt: true, topp: "#0c0703", midt: "#1c1008", bunn: "#2c1a0c", taake: "#ffc070", fjell: ["#8a7460", "#2b221e"], kant: "#ffe6b8", lag: [], sky: "#c08030", rom: true, utenjord: true },
    stjerne2: { maalt: true, topp: "#02050f", midt: "#081530", bunn: "#0f2450", taake: "#70a8ff", fjell: ["#70809c", "#1c2438"], kant: "#dce9ff", lag: [], sky: "#4080e0", rom: true, utenjord: true },
    ringen1: { maalt: true, topp: "#02040c", midt: "#0a1430", bunn: "#14244c", taake: "#6f9fe0", fjell: ["#5a6890", "#1a2140"], kant: "#dbe3fa", lag: [], sky: "#3f6fd0", rom: true, utenjord: true },
    ringen2: { maalt: true, topp: "#040716", midt: "#1a2a5a", bunn: "#6a7ab8", taake: "#a8c0ff", fjell: ["#5c6488", "#1c2140"], kant: "#dfe6ff", lag: ["#4a5688", "#36406e", "#252c52"], sky: "#6a80e0" },
    mork: { maalt: true, topp: "#03030c", midt: "#0a0a24", bunn: "#14123c", taake: "#6a50d0", fjell: ["#343a68", "#0c0e22"], kant: "#a8a0f0", lag: [], sky: "#5a40d0", vegg: ["#1c1e44", "#0a0b1e"] },
    rela: { maalt: true, topp: "#02030c", midt: "#0a1030", bunn: "#141c48", taake: "#7f9fff", fjell: ["#5a6890", "#1a2140"], kant: "#dbe3fa", lag: [], sky: "#4060e0", rom: true, utenjord: true },
  });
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
    let bane = null, P = null, stier = null, kanter = null, bakvegg = null, lagstier = [], pynt = [], vignett = null, himmel = null, malt = null, lynet = false, fart = [0, 0];   // malt: bildene fra draape-landskap.js for brettet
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

    // Kantene av fjellet uten strekene der to stykker ligger inntil hverandre
    const kantene = (terreng) => { const n = (a, b) => [a, b].map((q) => q.join()).sort().join("|"), ant = {}, hver = (f) => terreng.forEach((p) => p.forEach((a, i) => f(a, p[(i + 1) % p.length]))); hver((a, b) => { const q = n(a, b); ant[q] = (ant[q] || 0) + 1; }); const k = new Path2D(); hver((a, b) => { if (ant[n(a, b)] < 2) { k.moveTo(...a); k.lineTo(...b); } }); return [k]; };
    // Berget og veggene bak fortsetter til siden, så kanten av brettet aldri synes. Fysikken er den samme, for skipet kommer aldri så langt.
    const lengre = (poly, m) => { const a = Math.min(...poly.map((q) => q[0])), b = Math.max(...poly.map((q) => q[0])), ute = (q) => (q[0] === b && b >= m ? 1 : q[0] === a && a <= -m ? -1 : 0), n = poly.length; return poly.flatMap((q, i) => { const s = ute(q), p = [q[0] + 500 * s, q[1]]; if (!s) return [q]; const f = ute(poly[(i + n - 1) % n]) !== s, e = ute(poly[(i + 1) % n]) !== s; return [...(f ? [q] : []), p, ...(e ? [q] : [])]; }); };
    t.settBane = (b, lett) => {   // lett: uten de malte bildene, mens eleven drar i bakken i brettbyggeren
      bane = b; P = PALETT[b.palett] || PALETT[b.id] || PALETT[b.prove] || PALETT[b.verden]; if (lett) P = { ...P, maalt: false }; if (b.bakvegg && !P.vegg) P = { ...P, vegg: [P.fjell[1], "#05070f"] }; { const terr = b.terreng.map((p) => lengre(p, 400)); stier = terr.map(sti); kanter = terr.length > 1 && !P.rom ? kantene(terr) : stier; bakvegg = b.bakvegg ? sti(lengre(b.bakvegg, 200)) : null; } t.partikler = []; t.ringer = []; himmel = malt = null;
      // Fjellrekker i bakgrunnen
      lagstier = P.lag.map((_, n) => { const p = new Path2D(); p.moveTo(-700, -300); for (let x = -700; x <= 900; x += 9) { const q = x / (70 - 14 * n) + n * 11; p.lineTo(x, 44 - 15 * n + 17 * Math.sin(q) + 9 * Math.sin(q * 2.7 + 1) + 5 * Math.sin(q * 6.1) + 4 * (tilf(x + n * 77) - 0.5)); } p.lineTo(900, -300); p.closePath(); return p; });
      // Små krystaller og steiner langs fjellkantene
      pynt = [];
      b.terreng.forEach((poly, j) => poly.forEach(([x, y], i) => {
        const r = tilf(i * 3 + j * 91); const K = b.tillegg?.kjelke; if (Math.abs(x) > 260 || (K && (x - K.x0) * K.r > -8 && (x - K.x1) * K.r < 13) || b.plasser.some((q) => x > q.x0 - 7 && x < q.x1 + 7 && Math.abs(y - q.y) < 4)) return;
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
    const lukket = () => !!bane.bakvegg && bane.bakvegg[0][0] <= -200 && bane.bakvegg[1][1] >= 200;   // ei grotte med tak. Hullene under isen er åpne mot himmelen
    function maltBakgrunn() {
      if (!malt && bane.terreng.length) { const m = (malt = { ...L.brett(bane, P, stier, bakvegg), ting: L.paaBakken(bane) }); if (m.ytre) { const lag = m.ytre; m.ytre = null; setTimeout(() => { if (malt === m) m.ytre = lag(); }, 500); } }   // det ytre berget males etterpå, så brettet vises med en gang
      if (!himmel) himmel = L.himmel(P, t.b, t.h, flekk);
      if (lukket()) { c.fillStyle = P.topp; c.fillRect(0, 0, t.b, t.h); return; }   // inne i ei grotte synes ikke himmelen
      const rom = t.b * 0.125; c.drawImage(himmel, Math.max(-2 * rom, Math.min(0, -rom - (t.kam.x - (bane.felt[0] + bane.felt[1]) / 2) * 0.4)), 0, t.b * 1.25, t.h);
      const over = Math.min(1, Math.max(0, t.kam.y - bane.felt[3] + 10) / 160); if (over && !P.rom && !P.storm) { c.globalAlpha = 0.72 * over; c.fillStyle = P.topp; c.fillRect(0, 0, t.b, t.h); c.globalAlpha = 1; }   // himmelen blir mørkere høyt oppe
      if (P.storm) { L.skyer(c, t.b, t.h, t.tid, t.kam.x, t.kam.y); if (lynet) L.lyn(c, t.b, t.h, t.tid, flekk); }
      else { c.fillStyle = "#fff"; for (const [x, y, r, f] of STJ) { if (r < 0.6) continue; c.globalAlpha = 0.5 + 0.4 * Math.sin(t.tid * 1.6 + f); const sx = (((x * t.b * 1.2 - t.kam.x * 0.4) % t.b) + t.b) % t.b, sy = y * t.h * 0.7 + t.kam.y * 0.2; c.beginPath(); c.arc(sx, sy, r * 0.85, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      if (P.foto) { const [id, fx, fy, fr] = P.foto, f = L.foto(id), r = t.h * fr; if (f) { c.imageSmoothingQuality = "high"; c.drawImage(f, t.b * fx - t.kam.x * 0.35 - r, t.h * fy + t.kam.y * 0.2 - r, 2 * r, 2 * r); c.fillStyle = "rgb(2 8 18 / .32)"; c.beginPath(); c.arc(t.b * fx - t.kam.x * 0.35, t.h * fy + t.kam.y * 0.2, r * 0.862, 0, TAU); c.fill(); } }   // dempet, så ingen tror de kan treffe den
      else if (!P.storm && !bane.planet && !P.utenjord) jorda(t.b * 0.76 - t.kam.x * 0.7, t.h * 0.27 + t.kam.y * 0.35, t.h * 0.105);
      L.rekker(P).forEach((q, n) => { rekke(n); bilde(q.k, q.utsnitt); }); if (!P.rom) luftrom(); skjerm();
    }
    // Støvet svever i ro i lufta, så det viser hvor skipet er på vei når ingenting annet er i nærheten. Over banen kommer høydene også, og en strek der brettet slutter.
    function luftrom() {
      const [x0, x1, , y1] = bane.felt, R = 13, hb = (t.kam.h / 2) * (t.b / t.h) + 4, hh = t.kam.h / 2 + 4, mx = t.kam.x + t.forskyv / 2 / k(), [a0, a1, , b1] = D.grenser(bane); iMeter(); c.lineCap = "round"; c.strokeStyle = P.storm ? "#fff0c8" : "#dfe9ff";
      for (let i = Math.floor((mx - hb) / R); i * R < mx + hb; i++) for (let j = Math.floor((t.kam.y - hh) / R); j * R < t.kam.y + hh; j++) {
        const n = i * 37.7 + j * 11.3, x = (i + tilf(n)) * R, y = (j + tilf(n + 5)) * R, ute = Math.max(y - y1, x0 - x, x - x1, 0); c.globalAlpha = (0.13 + 0.4 * Math.min(1, ute / 40)) * (0.5 + 0.5 * tilf(n + 9)); c.lineWidth = 0.28 + 0.34 * tilf(n + 7) ** 2;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - fart[0] * 0.045 + 0.01, y - fart[1] * 0.045); c.stroke();
      }
      c.globalAlpha = 1; if (bane.hele) return; const til = t.kam.y + hh; c.lineWidth = 0.22; c.strokeStyle = P.kant + "50"; c.setLineDash([1.2, 3]);
      const merker = []; for (let y = Math.ceil((y1 + 5) / 50) * 50; y < Math.min(til, b1); y += 50) { c.beginPath(); c.moveTo(mx - hb, y); c.lineTo(mx + hb, y); c.stroke(); merker.push(y); }
      c.strokeStyle = "rgb(255 140 120 / .75)"; c.lineWidth = 0.5; c.setLineDash([3, 2.4]); c.beginPath(); c.moveTo(a0, -60); c.lineTo(a0, b1); c.lineTo(a1, b1); c.lineTo(a1, -60); c.stroke(); c.setLineDash([]);
      skjerm(); for (const y of merker) skriv(`${y} m`, (t.b - t.forskyv) * 0.8, Y(y) - 5, "#c3cde8"); if (b1 < til) skriv("Brettet slutter her", (t.b - t.forskyv) / 2, Y(b1) - 9, "#ffb3a5");
    }
    // En pil ved kanten av skjermen mot noe som er utenfor bildet
    function kantpil(x, y, tekst, farge) {
      const B = t.b - t.forskyv, u = X(x), v = Y(y); if (u > 0 && u < B && v > 0 && v < t.h) return;
      const px = Math.max(46, Math.min(B - 46, u)), py = Math.max(t.h * 0.2, Math.min(t.h * 0.84, v)), a = Math.atan2(v - py, u - px); c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = farge; c.strokeStyle = "#0b1024"; c.lineWidth = 3; c.lineJoin = "round"; c.beginPath(); c.moveTo(22, 0); c.lineTo(-10, -14); c.lineTo(-4, 0); c.lineTo(-10, 14); c.closePath(); c.stroke(); c.fill(); c.restore();
      skriv(tekst, px > B - 120 ? px + 14 : px < 120 ? px - 14 : px, py + (py > t.h * 0.7 ? -26 : 38), farge, px > B - 120 ? "right" : px < 120 ? "left" : "center");
    }
    function bakgrunn() {
      skjerm(); if (P.maalt) return maltBakgrunn();
      if (!himmel) { himmel = c.createLinearGradient(0, 0, 0, t.h); himmel.addColorStop(0, P.topp); himmel.addColorStop(0.55, P.midt); himmel.addColorStop(1, P.bunn); }
      c.fillStyle = himmel; c.fillRect(0, 0, t.b, t.h);
      c.globalCompositeOperation = "lighter";
      const skyfarge = [1, 3, 5].map((i) => parseInt(P.sky.slice(i, i + 2), 16)).join(" ");
      c.globalAlpha = 0.3; for (const [x, y, r] of [[0.22, 0.25, 0.75], [0.72, 0.12, 0.6], [0.95, 0.5, 0.55]]) { const R = r * t.h, sx = x * t.b - t.kam.x * 0.4; c.drawImage(flekk(skyfarge), sx - R, y * t.h - R * 0.7, 2 * R, 1.4 * R); }
      for (const [x, y, r, f] of STJ) { c.globalAlpha = 0.45 + 0.4 * Math.sin(t.tid * 1.6 + f); c.fillStyle = "#fff"; const sx = (((x * t.b * 1.2 - t.kam.x * 0.5) % t.b) + t.b) % t.b, sy = y * t.h * (P.rom ? 1 : 0.85) + t.kam.y * 0.25; c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill(); }
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
      if (!bane.planet) jorda(t.b * 0.76 - t.kam.x * 0.7, t.h * 0.27 + t.kam.y * 0.35, t.h * 0.105);
      // Fjellrekkene, lengst bak først
      lagstier.forEach((p, n) => {
        rekke(n); c.fillStyle = P.lag[n]; c.fill(p);
      });
      skjerm(); if (P.rom) return;
      const g = c.createLinearGradient(0, t.h * 0.5, 0, t.h); g.addColorStop(0, P.taake + "00"); g.addColorStop(1, P.taake + "4a"); c.fillStyle = g; c.fillRect(0, t.h * 0.5, t.b, t.h * 0.5);
    }
    function jorda(x, y, r) {
      c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5; c.drawImage(flekk("90 160 255"), x - r * 1.95, y - r * 1.95, r * 3.8, r * 3.8); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.drawImage(L.jord(), x - r, y - r, 2 * r, 2 * r);
    }

    // ---------- Fjell, plasser og krystaller ----------
    function terreng(s) {
      const [, , y0, y1] = bane.felt;
      iMeter();
      const helt = malt && (P.rom || X(malt.utsnitt[0]) <= 0 && X(malt.utsnitt[1]) >= t.b && Y(malt.utsnitt[3]) <= 0 && Y(malt.utsnitt[2]) >= t.h), ytre = !helt && malt?.ytre;   // utenfor bildet av banen brukes det ytre berget
      if (ytre && bakvegg) bilde(ytre.vegg, ytre.utsnitt); if (bakvegg && malt) bilde(malt.vegg, malt.utsnitt);
      else if (bakvegg) {
        const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, P.vegg[0]); g.addColorStop(1, P.vegg[1]); c.fillStyle = g; c.fill(bakvegg);
        c.save(); c.clip(bakvegg); c.lineWidth = 0.8; c.strokeStyle = P.kant + "14"; for (let i = 0; i < 26; i++) { const y = y0 + i * 6.5; c.beginPath(); for (let x = -60; x <= 260; x += 10) c.lineTo(x, y + 3 * Math.sin(x / 17 + i * 2) + 2 * tilf(x + i)); c.stroke(); } c.restore();
      }
      felt(); if (bane.planet) lufthav(); egen("bak", s); iMeter();
      const pl = bane.planet, g = pl ? c.createRadialGradient(-pl.R * 0.4, pl.R * 0.5, 2, 0, 0, pl.R * 1.1) : c.createLinearGradient(0, Math.min(y1, 85), 0, y0); g.addColorStop(0, P.fjell[0]); g.addColorStop(1, P.fjell[1]);
      if (malt) {   // steinene og tingene tegnes først, så fjellet dekker foten av dem
        for (const q of malt.ting) { c.save(); c.translate(q.x, q.y); c.rotate(q.v); q.tegn(c, t.tid); c.restore(); }
        if (!bakvegg && !P.rom) for (const q of pynt) { c.save(); c.translate(q.x, q.y); c.rotate(q.v - Math.PI / 2); L.stein(c, P, q.s * 0.85, q.x); c.restore(); }
        if (!helt) { c.fillStyle = g; for (const p of stier) c.fill(p); }
        if (ytre) bilde(ytre.fjell, ytre.utsnitt); bilde(malt.fjell, malt.utsnitt);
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
      c.lineCap = "round"; for (const p of kanter) { c.lineWidth = malt ? 0.4 : 0.55; c.strokeStyle = P.kant; c.globalAlpha = bane.planet ? 0.3 : P.rom ? 0.55 : 0.85; c.stroke(p); } c.globalAlpha = 1;
      if (malt && !helt) {   // høye og smale skjermer ser under fjellet (og over taket i ei grotte): der fortsetter berget
        const y = bane.terreng.flat().map((q) => q[1]), ned = Math.min(...y) + 1, opp = Math.max(...y) - 1; c.fillStyle = P.fjell[1]; c.fillRect(-1500, ned - 1500, 3000, 1500); if (bakvegg && lukket()) { c.fillStyle = P.fjell[0]; c.fillRect(-1500, opp, 3000, 1500); }
      }
      for (const q of malt && !bakvegg ? [] : pynt) {
        c.save(); c.translate(q.x, q.y); c.rotate(q.v - Math.PI / 2);
        if (bakvegg) { const f = q.f ? "255 120 220" : "110 230 255"; c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.33 + 0.1 * Math.sin(t.tid * 2 + q.x); const R = 7 * q.s; c.drawImage(flekk(f), -R, -R, 2 * R, 2 * R); c.globalCompositeOperation = "source-over"; c.globalAlpha = 0.95; for (const [a, h, b] of [[-0.45, 2.1, 0.5], [0.35, 2.8, 0.55], [0, 3.6, 0.6]]) { c.fillStyle = `rgb(${f} / ${b === 0.6 ? 0.95 : 0.65})`; c.beginPath(); c.moveTo(-b * q.s, -0.4); c.lineTo(a * 2.2 * q.s, h * q.s); c.lineTo(b * q.s, -0.4); c.fill(); if (malt) { c.fillStyle = "rgb(255 255 255 / .38)"; c.beginPath(); c.moveTo(-b * q.s, -0.4); c.lineTo(a * 2.2 * q.s, h * q.s); c.lineTo(-b * 0.1 * q.s, -0.4); c.fill(); } } }
        else { c.fillStyle = P.fjell[0]; c.strokeStyle = P.kant + "99"; c.lineWidth = 0.3; c.beginPath(); c.moveTo(-1.6 * q.s, -0.3); c.lineTo(-1 * q.s, 1.1 * q.s); c.lineTo(0.5 * q.s, 1.4 * q.s); c.lineTo(1.7 * q.s, -0.3); c.fill(); c.stroke(); }
        c.restore();
      }
      for (const p of s ? D.plasser(bane, s) : bane.plasser) {
        if (p.is) { isplugg(p, s); continue; } if (V?.[mekN()]?.skjul?.(p)) continue;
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

    // ---------- Isen og skinnene ----------
    // Isen som holder skipet oppe: ei plate med ei rille på hver side. Rilla lyser sterkere jo mer av energien den har fått.
    const ISFARGE = { so2: ["#fffce0", "#efe08e", "#c9b24e", "#8d7a2c", "#5e5218"], ch4: ["#eaf2ff", "#8fc0ff", "#4a86e6", "#2550a8", "#162f78"] }, VANN = ["#f4fcff", "#b9e2f6", "#6fb2da", "#3f7fb0", "#1d4a72"];
    function isplugg(p, s) {
      const F = ISFARGE[p.is.stoff] || VANN;
      const varm = s && s.status === "staar" && Math.abs(s.y - p.y) < 0.2 && s.x > p.x0 && s.x < p.x1, u = varm ? Math.min(1, s.smeltet / D.smeltevarme(bane, p.is)) : 0, h = 7, g = c.createLinearGradient(0, p.y, 0, p.y - h); g.addColorStop(0, F[0]); g.addColorStop(0.12, F[1]); g.addColorStop(0.6, F[2]); g.addColorStop(1, F[3]);
      c.fillStyle = g; c.beginPath(); c.moveTo(p.x0 - 0.4, p.y); c.lineTo(p.x1 + 0.4, p.y); c.lineTo(p.x1 + 0.4, p.y - h + 0.6); for (let x = p.x1; x >= p.x0; x -= 2) c.lineTo(x, p.y - h - 1.2 * tilf(x)); c.closePath(); c.fill();
      c.strokeStyle = "rgb(255 255 255 / .35)"; c.lineWidth = 0.25; for (let i = 0; i < 6; i++) { const x = p.x0 + 3 + i * 4.2; c.beginPath(); c.moveTo(x, p.y - 0.8); c.lineTo(x + 2.4 * (tilf(i + p.y) - 0.5), p.y - 3); c.lineTo(x + 1.5, p.y - 5.4); c.stroke(); }
      for (const [x, sd] of [[p.x0 + 0.5, 1], [p.x1 - 0.5, -1]]) {
        c.fillStyle = F[4]; c.fillRect(x - 0.55, p.y - h - 0.4, 1.1, h + 0.4);
        if (u > 0) { const d = h * Math.min(1, 0.15 + u); c.fillStyle = `rgb(255 ${Math.round(120 + 110 * u)} ${Math.round(60 + 110 * u)} / ${0.35 + 0.65 * u})`; c.fillRect(x - 0.45, p.y - d, 0.9, d); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.35 + 0.55 * u; c.drawImage(flekk("255 150 70"), x - 5, p.y - d / 2 - 6, 10, 12); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
        if (u > 0.05 && Math.random() < 0.5) t.partikkel({ x: x + (Math.random() - 0.5), y: p.y, vx: sd * -3 * Math.random(), vy: 5 + 7 * Math.random(), liv: 0.9 + Math.random(), r: 1.4, type: "royk", brems: 1 });
      }
      c.fillStyle = "rgb(150 175 220)"; c.fillRect(p.x0 + 2, p.y - 0.35, p.x1 - p.x0 - 4, 0.35);
    }
    t.isfall = (x, y, stoff) => { const F = ISFARGE[stoff] || ["", "#bfe6f8", "#7db9dc"]; t.rist = Math.max(t.rist, 0.35); for (let i = 0; i < 46; i++) t.partikkel({ x: x - 13 + 26 * Math.random(), y: y - 5 * Math.random(), vx: (Math.random() - 0.5) * 9, vy: -3 * Math.random(), g: bane.g * 1.6, liv: 1.4 + 1.6 * Math.random(), r: 0.5 + 1.1 * Math.random(), vinkel: Math.random() * 6, spinn: 5 * (Math.random() - 0.5), type: "vrak", farge: i % 3 ? F[1] : F[2] }); };
    // Skinnene, ledningen som glir på dem, og resistansen som lukker kretsen. Strømmen synes som lys i kretsen.
    function skinner(s) {
      const q = bane.skinner, h = q.L / 2, inne = s && D.iFelt(bane, s), I = inne && s.R ? D.spenning(bane, s) / Math.max(s.R, 0.02) : 0, lys = Math.min(1, Math.sqrt(I / (q.E ? 60 : 45))), a = q.E ? q.x0 : 0, b = q.E ? q.x1 : q.y1, P2 = (u, v) => (q.E ? [u, v] : [v, u]), linje = (f, l, ...p) => { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); p.forEach(([u, v], i) => (i ? c.lineTo(...P2(u, v)) : c.moveTo(...P2(u, v)))); c.stroke(); };
      c.lineCap = "round"; for (const m of [-1, 1]) {
        const ute = m * (h + 0.6); linje("#0b1024", 1.9, [a - 1, ute], [b, ute]); linje("#b87342", 1.3, [a - 1, ute], [b, ute]); linje("#ffd9b0", 0.35, [a - 1, ute + 0.35], [b, ute + 0.35]); c.fillStyle = "#39425f"; for (let u = a + 5; u < b; u += 12) { const [x, y] = P2(u, m * (h + 1.6)); c.fillRect(x - 0.7, y - 0.7, 1.4, 1.4); }
      }
      if (!s || s.status === "krasj") return;
      const u = q.E ? Math.min(s.x, b) : s.y, glo = (x, y, r, al) => { c.globalCompositeOperation = "lighter"; c.globalAlpha = al; c.drawImage(flekk("120 210 255"), x - r, y - r, 2 * r, 2 * r); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; };
      if (q.E ? s.paa || s.status === "ferdig" && s.x > a : s.y <= b) {
        const fra = q.E ? b : 0.9; if (lys > 0.02) { for (const m of [-1, 1]) linje(`rgb(150 230 255 / ${lys})`, 0.9, [u, m * (h + 0.6)], [fra, m * (h + 0.6)]); }
        linje("#0b1024", 1.1, [u, -h - 0.6], [u, h + 0.6]); linje(lys > 0.02 ? `rgb(${Math.round(190 - 60 * lys)} ${Math.round(150 + 90 * lys)} ${Math.round(110 + 145 * lys)})` : "#c98a5a", 0.65, [u, -h - 0.6], [u, h + 0.6]);
        for (const m of [-1, 1]) { const [x, y] = P2(u, m * (h + 0.6)); c.fillStyle = "#ffcd5a"; c.beginPath(); c.arc(x, y, 0.95, 0, TAU); c.fill(); if (lys > 0.05) { glo(x, y, 5, lys); if (Math.random() < lys * 0.6) t.partikkel({ x, y, vx: (Math.random() - 0.5) * 16, vy: (Math.random() - 0.5) * 16, liv: 0.25, r: 0.7, type: "is" }); } }
        if (lys > 0.03) for (let i = 0; i < 5; i++) { const v = ((i / 5 + t.tid * (0.3 + 0.9 * lys)) % 1) * q.L - h; glo(...P2(u, v), 2.2, 0.9 * lys); }   // strømmen i ledningen
      } else if (!q.E) { linje("#0b1024", 1.1, [u, -h], [u, h]); linje("#c98a5a", 0.65, [u, -h], [u, h]); }   // ledningen henger under skipet før den når skinnene
      if (!q.E) {   // motstanden som lukker kretsen i bunnen
        linje("#0b1024", 1.3, [-1.5, -h - 0.6], [-1.5, -7]); linje("#b87342", 0.7, [-1.5, -h - 0.6], [-1.5, -7]); linje("#0b1024", 1.3, [-1.5, h + 0.6], [-1.5, 7]); linje("#b87342", 0.7, [-1.5, h + 0.6], [-1.5, 7]); c.fillStyle = `rgb(${Math.round(120 + 135 * lys)} ${Math.round(90 + 60 * lys)} 70)`; c.strokeStyle = "#0b1024"; c.lineWidth = 0.4; boks(-7, -3.6, 14, 1.1, 0.3); c.fill(); c.stroke();
      }
    }
    // Sørlys ved dokken. Lysene tennes utover fra porten etter hvert som skipet får energi.
    function vraket(s) {
      const q = bane.skinner, m = L.foto("sorlys-mork"), l = L.foto("sorlys-lys"), u = s?.strom ? Math.min(1, s.strom / q.E) : 0, X0 = q.x1 - 4, Y0 = -62;
      if (!m) { c.fillStyle = "#6b625c"; c.strokeStyle = "#0b1024"; c.lineWidth = 0.6; boks(q.x1 + 8, -40, 23, 80, 11); c.fill(); c.stroke(); c.fillStyle = "#30364a"; boks(q.x1, -10.5, 9, 21, 1); c.fill(); }
      else {
        c.save(); c.scale(1, -1); c.imageSmoothingQuality = "high"; c.drawImage(m, X0, -Y0 - 128, 64, 128);
        if (u > 0 && l) { const h = 6 + 62 * u; c.beginPath(); c.rect(X0, -h, 64, 2 * h); c.clip(); c.globalAlpha = 0.86 + 0.14 * Math.sin(t.tid * 31) * (u < 1 ? 1 : 0); c.drawImage(l, X0, -Y0 - 128, 64, 128); } c.restore();
      }
      if (u > 0) { c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.3 * u; c.drawImage(flekk("255 190 110"), q.x1 - 26, -60, 90, 120); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
      const p = 0.55 + 0.45 * Math.sin(t.tid * 4); c.globalCompositeOperation = "lighter"; c.globalAlpha = p; for (const y of [9.4, -9.4]) c.drawImage(flekk("255 205 90"), q.x1 - 4.5, y - 5, 10, 10); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }

    // ---------- Feltene, vinden, planeten, stasjonen, modulen og lasta ----------
    function piler(x, y, dx, dy) { const L = Math.hypot(dx, dy), u = dx / L, v = dy / L; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx, y + dy); c.moveTo(x + dx - 1.6 * u - 1.1 * v, y + dy - 1.6 * v + 1.1 * u); c.lineTo(x + dx, y + dy); c.lineTo(x + dx - 1.6 * u + 1.1 * v, y + dy - 1.6 * v - 1.1 * u); c.stroke(); }
    function felt() {   // tegnes bak fjellet
      const [x0, x1, y0, y1] = bane.felt; c.lineCap = "round";
      if (bane.sone) {
        const { E } = bane.sone, ut = bane.hele || lukket() ? 40 : 260, a = Math.max(bane.sone.x0, x0 - ut), b = Math.min(bane.sone.x1, x1 + ut), topp = y1 + ut, hb = (t.kam.h / 2) * (t.b / t.h) + 14, mx = t.kam.x + t.forskyv / 2 / k(), hh = t.kam.h / 2 + 14, f = E ? "120 255 200" : "150 190 255"; c.fillStyle = `rgb(${f} / .07)`; c.fillRect(a, y0 - 20, b - a, topp - y0 + 20);
        c.strokeStyle = `rgb(${f} / .5)`; c.lineWidth = 0.4; c.setLineDash([2, 2.5]); for (const x of [a, b]) { c.beginPath(); c.moveTo(x, y0 - 20); c.lineTo(x, topp); c.stroke(); } c.setLineDash([]);
        c.strokeStyle = `rgb(${f} / .34)`; c.lineWidth = 0.45;
        for (let x = a + 7; x < b; x += 13) if (Math.abs(x - mx) < hb) for (let y = y0; y < topp - 30; y += 13) {
          if (Math.abs(y - t.kam.y) > hh) continue;
          if (E) piler(x, y + ((t.tid * 5 + x) % 13), 0, 6);   // feltet oppover
          else { c.beginPath(); c.arc(x, y, 1.9, 0, TAU); c.moveTo(x - 1.3, y - 1.3); c.lineTo(x + 1.3, y + 1.3); c.moveTo(x - 1.3, y + 1.3); c.lineTo(x + 1.3, y - 1.3); c.stroke(); }   // feltet inn i skjermen
        }
      }
      if (bane.skinner) {   // magnetfeltet mellom skinnene, inn i skjermen
        const q = bane.skinner, [a, b, d, e] = q.E ? [q.x0, q.x1, -q.L / 2, q.L / 2] : [-q.L / 2, q.L / 2, 0, q.y1]; c.fillStyle = "rgb(120 170 255 / .13)"; c.fillRect(a, d, b - a, e - d);
        c.strokeStyle = "rgb(165 200 255 / .5)"; c.lineWidth = 0.4; const n = q.E ? 5 : 8, r = 1.1; for (let x = a + n / 2; x < b; x += n) for (let y = d + n / 2; y < e; y += n) { c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x - r, y + r); c.lineTo(x + r, y - r); c.stroke(); }
        c.strokeStyle = "rgb(165 200 255 / .75)"; c.lineWidth = 0.35; c.setLineDash([2, 1.6]); c.beginPath(); if (q.E) { c.moveTo(a, d); c.lineTo(a, e); } else { c.moveTo(a, e); c.lineTo(b, e); } c.stroke(); c.setLineDash([]);
      }
      if (P.storm) { const h = t.kam.h / 2, b = (h * t.b) / t.h, m = t.kam.x + t.forskyv / 2 / k(); L.regn(c, t.tid, [m - b, m + b, t.kam.y - h, t.kam.y + h], bane.vind); }
      for (const w of bane.vind || []) {
        const b = x1 - x0 + 260; c.strokeStyle = "rgb(255 240 190 / .3)"; c.lineWidth = 0.35;
        for (let i = 0; i < 46; i++) { const y = w.y + 3 + 105 * tilf(i), L = 7 + 11 * tilf(i + 9), x = x0 - 130 + ((((tilf(i + 70) * b + t.tid * w.vx * (2 + tilf(i + 30))) % b) + b) % b); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + L / 2, y + 0.8 * Math.sin(t.tid * 2 + i), x + L, y); c.stroke(); }
        c.strokeStyle = "rgb(255 240 190 / .35)"; c.setLineDash([1.5, 3]); c.beginPath(); c.moveTo(x0 - 130, w.y); c.lineTo(x1 + 130, w.y); c.stroke(); c.setLineDash([]);
      }
    }
    function lufthav() {
      const R = bane.planet.R; if (!malt) { c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5; c.drawImage(flekk(P.hav || "255 130 90"), -R * 1.75, -R * 1.75, R * 3.5, R * 3.5); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
      if (bane.korridor) { c.strokeStyle = "rgb(127 231 255 / .4)"; c.lineWidth = 0.4; c.setLineDash([2, 3]); for (const q of bane.korridor) { c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); } c.setLineDash([]); }
      if (bane.stasjon) { c.strokeStyle = "rgb(255 205 90 / .35)"; c.lineWidth = 0.4; c.setLineDash([2, 3]); c.beginPath(); c.arc(0, 0, bane.stasjon.r, 0, TAU); c.stroke(); c.setLineDash([]); }
    }
    const boks = (x, y, b, h, r) => { c.beginPath(); c.roundRect(x, y, b, h, r); };
    const pynte = (q) => { c.imageSmoothingQuality = "high"; bilde(q.k, q.u); };
    function lysring(x, y, r) {
      const p = 0.6 + 0.4 * Math.sin(t.tid * 3.5); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.45 * p; c.drawImage(flekk("255 205 90"), x - 2 * r, y - 2 * r, 4 * r, 4 * r); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      c.strokeStyle = "#ffcd5a"; c.lineWidth = 0.9; c.setLineDash([4, 2.2]); c.lineDashOffset = -t.tid * 4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    }
    function utstyr(s) {   // tegnes foran fjellet, bak skipet
      c.lineJoin = "round"; egen("foran", s); iMeter(); if (bane.skinner?.E) vraket(s); if (bane.skinner) skinner(s);
      if (bane.ring) lysring(bane.ring.x, bane.ring.y, bane.ring.r || 9);
      if (bane.stasjon) {
        const q = D.stasjon(bane, s ? s.t : t.tid); lysring(q.x, q.y, 9); c.save(); c.translate(q.x, q.y); c.rotate(-Math.atan2(q.x, q.y));
        pynte(L.banestasjon()); c.restore();
      }
      if (bane.modul) {
        const m = s ? s.modul : { x: bane.modul.x }, p = bane.port; c.strokeStyle = "rgb(255 205 90 / .4)"; c.lineWidth = 0.35;
        for (const y of [-4.9, 4.9]) { c.setLineDash([2.5, 2]); c.beginPath(); c.moveTo(-20, y); c.lineTo(p, y); c.stroke(); } c.setLineDash([]);
        c.save(); c.translate(p, 0); pynte(L.romstasjon()); c.restore();
        c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.55 + 0.45 * Math.sin(t.tid * 4); for (const y of [6, -6]) c.drawImage(flekk("255 205 90"), p - 5, y - 5, 10, 10); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
        c.save(); c.translate(m.x, 0); pynte(L.modul()); c.restore();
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
        const g = c.createLinearGradient(s.x - r, y + h + r * 0.6, s.x + r, y + h); g.addColorStop(0, "rgb(255 255 255 / .28)"); g.addColorStop(0.45, "rgb(0 0 0 / 0)"); g.addColorStop(1, "rgb(40 10 0 / .42)"); c.fillStyle = g; c.beginPath(); c.moveTo(s.x - r, y + h); c.quadraticCurveTo(s.x - r * 0.9, y + h + r * 0.62, s.x, y + h + r * 0.72); c.quadraticCurveTo(s.x + r * 0.9, y + h + r * 0.62, s.x + r, y + h); c.fill();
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
          if (p.type === "vrak") { c.save(); c.globalAlpha = 1 - u ** 3; c.translate(p.x, p.y); c.rotate(p.vinkel); c.fillStyle = p.farge || "#cbd3e6"; c.fillRect(-p.r, -p.r * 0.4, 2 * p.r, 0.8 * p.r); c.restore(); continue; }
          const f = ild ? (p.f || ILD)[u < 0.25 ? 0 : u < 0.6 ? 1 : 2] : p.type === "royk" ? "150 155 185" : p.type === "stov" ? "200 200 220" : PF[p.type];
          const r = p.r * (p.type === "royk" ? 1 + 3 * u : p.type === "stov" ? 1 + 1.4 * u : ild ? 1.3 * (1 - 0.4 * u) : 1.3); c.globalAlpha = (1 - u) * (p.type === "royk" ? 0.22 : p.type === "stov" ? 0.4 : ild ? 0.5 : 0.85); c.drawImage(flekk(f), p.x - r, p.y - r, 2 * r, 2 * r);
        }
      }
      for (const r of t.ringer) { const u = r.t / 0.9; c.globalAlpha = (1 - u) ** 2; c.strokeStyle = r.is ? "#9af0ff" : "#ffd9a0"; c.lineWidth = 2.2 * (1 - u); c.beginPath(); c.arc(r.x, r.y, (r.is ? 16 : 46) * Math.sqrt(u), 0, TAU); c.stroke(); }
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    }
    function skip(x, y, vinkel, gass, spok, kx = 1) {   // kx: så mye kortere er skipet sidelengs (Nær lysfarten)
      iMeter(); c.save(); c.translate(x, y + D.TYNGDEPUNKT); if (kx !== 1) c.scale(kx, 1); c.rotate(-vinkel * RAD);
      if (spok) {   // et gjennomsiktig skip av lys
        c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.3; c.drawImage(flekk("90 210 255"), -8, -8, 16, 16); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; const g = c.createLinearGradient(0, -2, 0, 4); g.addColorStop(0, "rgb(90 200 255 / .16)"); g.addColorStop(1, "rgb(190 245 255 / .5)");
        c.strokeStyle = "rgb(170 240 255 / .85)"; c.lineWidth = 0.22; c.lineCap = c.lineJoin = "round"; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 1.7, -0.4); c.lineTo(m * 2.95, -3.65); c.moveTo(m * 2.2, -3.75); c.lineTo(m * 3.5, -3.75); c.stroke(); }
        c.fillStyle = g; kropp(); c.fill(); c.stroke(); c.beginPath(); c.arc(0, 1.5, 1, 0, TAU); c.stroke(); c.restore(); return;
      }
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
      else if (id === "atom") { c.lineWidth = 0.1; for (const [i, f] of ["#7fe7ff", "#ffd166", "#ff9be8"].entries()) { c.save(); c.translate(0, -0.28); c.rotate((i * Math.PI) / 3); c.strokeStyle = f; c.beginPath(); c.ellipse(0, 0, 0.95, 0.33, 0, 0, TAU); c.stroke(); rund("#ffffff", 0.95 * Math.cos(t.tid * 1.5 + i * 2), 0.33 * Math.sin(t.tid * 1.5 + i * 2), 0.1); c.restore(); } rund("#ff7a3d", 0, -0.28, 0.17); }
      else if (id === "skalle") { rund("#f3f1e6", 0, -0.12, 0.62); mangekant("#f3f1e6", [-0.36, -0.5], [0.36, -0.5], [0.3, -1.05], [-0.3, -1.05]); for (const x of [-0.25, 0.25]) rund("#1a1420", x, -0.18, 0.18); mangekant("#1a1420", [0, -0.36], [0.09, -0.54], [-0.09, -0.54]); for (const x of [-0.13, 0, 0.13]) mangekant("#1a1420", [x - 0.02, -0.72], [x + 0.02, -0.72], [x + 0.02, -1.05], [x - 0.02, -1.05]); }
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
      for (let y = Math.ceil(y0 / 20) * 20; y <= y1; y += 20) { strek(); c.beginPath(); c.moveTo(0, Y(y)); c.lineTo(t.b - t.forskyv, Y(y)); c.stroke(); if (y >= 0 && Y(y) > t.h * 0.12 && Y(y) < Math.min(t.h - 24, (t.tavle || t.h) - 12)) skriv(`${y} m`, 10, Y(y), "#9fdcf0", "left"); } t.tavle = 0;   // tavla nederst til venstre settes på nytt når den tegnes
    }
    function merke(h, tekst, x0, x1) {
      const y = Y(h), a = x0 == null ? 0 : X(x0), b = x1 == null ? t.b : X(x1); c.strokeStyle = "#7dffb2"; c.lineWidth = 2; c.setLineDash([10, 7]); c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); c.setLineDash([]);
      if (x0 == null) skriv(tekst, t.b - t.forskyv - 14 - (c.font = `650 ${str()}px ${SANS}`, c.measureText(tekst).width), y - str(), "#7dffb2", "left"); else skriv(tekst, (a + b) / 2, y - str(), "#7dffb2");
    }
    const NAVN = { Fe: "Fₑ", Fm: "Fₘ" };
    function krefter(s, gass) {
      const x = X(s.x), y = Y(s.y + D.TYNGDEPUNKT), n = Math.sin(s.vinkel * RAD), q = Math.cos(s.vinkel * RAD), N = (t.h * 0.272) / SKIP.F, v = Math.hypot(s.vx, s.vy), F = gass ? SKIP.F : 0;
      const tegn = (a, b, farge, navn) => { const L = Math.hypot(a, b) * N, m = L > t.h * 0.34 ? (t.h * 0.34) / L : 1; pil(x, y, a * N * m, -b * N * m, farge, navn); };   // svært store krefter får kortere pil
      const egne = (bane.mek ? D.MEK[bane.mek] : bane.tillegg && D.TILLEGG)?.krefter?.(bane, s); if (egne) { const L = Math.max(...egne.map((q) => Math.hypot(q[1], q[2]))) * N, m = Math.min(1, (t.h * 0.2) / L); for (const [k, a, b] of egne) if (Math.hypot(a, b) > 1) tegn(a * m, b * m, { G: "#8cc8ff", N: "#dcb0ff", R: "#ff9b8a", F: "#ffa566" }[k], k); }
      else for (const [k, a, b] of D.krefter(bane, s)) tegn(a, b, k === "G" ? "#8cc8ff" : k === "L" ? "#ffe08a" : "#ff9be8", NAVN[k] || k);
      if (!egne && F) tegn(F * n, F * q, "#ffa566", "F"); else if (!egne && s.status === "staar") tegn(0, SKIP.m * bane.g, "#dcb0ff", "N");
      const S = D.snordrag(bane, s, gass); if (S > 1) { const a = s.last.x - s.x, b = s.last.y - s.y - D.TYNGDEPUNKT, d = Math.hypot(a, b); tegn((S * a) / d, (S * b) / d, "#ffe2b0", "S"); }
      if (v > 0.5) { const L = t.h * (0.05 + 0.0035 * Math.min(v, 40)), loddrett = Math.abs(s.vy) > Math.abs(s.vx), o = str() * 2.6; pil(x + (loddrett ? o : 0), y - (loddrett ? 0 : o), (s.vx / v) * L, (-s.vy / v) * L, "#7dffb2", "v", s.vy < 0 ? -1 : 1); }
    }
    function linjal([a, b]) {
      const x0 = X(a[0]), y0 = Y(a[1]), x1 = X(b[0]), y1 = Y(b[1]); c.strokeStyle = "#ffd166"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.lineWidth = 1.2; c.setLineDash([4, 5]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
      const y = Math.max(y0, y1) + str() * 1.3; skriv(`${komma(Math.hypot(b[0] - a[0], b[1] - a[1]), 1)} m  (vannrett ${komma(Math.abs(b[0] - a[0]), 1)} m, loddrett ${komma(Math.abs(b[1] - a[1]), 1)} m)`, (x0 + x1) / 2, y > t.h - str() ? Math.min(y0, y1) - str() : y, "#ffd166");
    }

    // o: { s, spok: { p: [x, y, vinkel], sti: [[x, y], …], navn }, pause, merker: [[h, tekst, x0, x1]], linjal, gass, rolig }
    t.tegn = (o) => {
      if (!t.b || !bane) return; const s = o.s, kam = { ...t.kam }, helt = s && V?.[mekN()]?.himmel; opt = o;
      if (t.rist > 0 && !o.rolig) { t.kam.x += (Math.random() - 0.5) * 7 * t.rist ** 2; t.kam.y += (Math.random() - 0.5) * 7 * t.rist ** 2; }
      fart = s && s.status === "flyr" && !o.pause && !o.rolig ? [s.vx, s.vy] : [0, 0]; lynet = !o.rolig && !o.pause; bakgrunn(); if (V?.[mekN()]?.alt) egen("alt", s); if (!helt) terreng(s);
      if (o.spok) {   // spøkelset med sporet det nettopp har fløyet
        const { p, sti: q } = o.spok; iMeter(); c.lineCap = "round"; c.lineWidth = 0.5; for (let i = 1; i < q.length; i++) { c.strokeStyle = `rgb(150 235 255 / ${(0.55 * i) / q.length})`; c.beginPath(); c.moveTo(q[i - 1][0], q[i - 1][1] + D.TYNGDEPUNKT); c.lineTo(q[i][0], q[i][1] + D.TYNGDEPUNKT); c.stroke(); } skip(...p, false, true);
      }
      if (!helt) partikler();
      if (s && s.status !== "krasj" && !helt) skip(s.x, s.y, s.vinkel, s.gass && !o.pause);
      egen("over", s); skjerm();
      if (!vignett) { vignett = c.createRadialGradient(t.b / 2, t.h / 2, t.h * 0.45, t.b / 2, t.h / 2, Math.hypot(t.b, t.h) * 0.56); vignett.addColorStop(0, "rgb(2 4 14 / 0)"); vignett.addColorStop(1, "rgb(2 4 14 / .62)"); }
      c.fillStyle = vignett; c.fillRect(0, 0, t.b, t.h);
      if (o.pause && !helt) rutenett(); egen("hud", s); skjerm();
      if (o.spok && Math.hypot(o.spok.p[0] - s.x, o.spok.p[1] - s.y) > 11) skriv(o.spok.navn, X(o.spok.p[0]), Y(o.spok.p[1] + 11), "#a5efff");
      for (const m of o.merker || []) merke(...m);
      if (o.pause && s && !helt) krefter(s, o.gass);
      if (o.linjal) linjal(o.linjal);
      if (o.lapp) skriv(o.lapp[0], X(s.x) + 7 * k(), Y(s.y + 7), o.lapp[1], "left");
      if (s?.status === "flyr") {
        const [x0, x1, , y1] = bane.felt, m = bane.plasser.find((p) => p.mal);
        if (bane.hele) kantpil(s.x, s.y + D.TYNGDEPUNKT, "Dråpen er her", "#ffd166"); else if (m && (s.x < x0 - 30 || s.x > x1 + 30 || s.y > y1 + 30)) kantpil((m.x0 + m.x1) / 2, m.y + 2, "Landingsplassen", "#ffcd5a");
      }
      if (t.glimt > 0 && !o.rolig) { c.fillStyle = `rgb(255 236 200 / ${0.5 * t.glimt})`; c.fillRect(0, 0, t.b, t.h); }
      t.kam = kam;
    };
    // Hangaren: Dråpen henger i krana foran porten ut mot rommet (bakgrunnen er i draape-interior.js). Flammen brenner svakt når flamme er sann.
    t.hangar = (brenn) => {
      if (!t.b) return; const I = window.DRAAPE_INTERIOR; t.kam = { x: 0, y: 11.5, h: 25 }; let g; iMeter();
      (t.hangarbilde ||= I.fast())(c, "hangar" + t.forskyv + !!L.foto("hangar"), (d) => I.hangar(d, flekk, Math.max(X(0), t.b - X(0)) / k() + 1));
      c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.28; c.drawImage(flekk("120 160 255"), -9, 2, 18, 18); if (brenn) { c.globalAlpha = 0.5; c.drawImage(flekk(flamme()[0]), -9, -3, 18, 11); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      const y = 9.5 + 0.12 * Math.sin(t.tid * 1.3); c.strokeStyle = "#0b1024"; c.lineWidth = 0.35; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 1.9, y + 5); c.lineTo(m * 0.7, 21.6); c.stroke(); } c.strokeStyle = "#8c9ac6"; c.lineWidth = 0.15; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(m * 1.9, y + 5); c.lineTo(m * 0.7, 21.6); c.stroke(); } c.fillStyle = "#0b1024"; c.fillRect(-0.36, 21, 0.72, 5); c.fillStyle = "#6d7ba9"; c.fillRect(-0.24, 21, 0.48, 5); I.vogn(c, 0, 21.6);
      skip(0, y, 0, brenn ? "vis" : false); skjerm(); g = c.createRadialGradient(t.b / 2, t.h / 2, t.h * 0.4, t.b / 2, t.h / 2, Math.hypot(t.b, t.h) * 0.6); g.addColorStop(0, "rgb(2 4 14 / 0)"); g.addColorStop(1, "rgb(2 4 14 / .7)"); c.fillStyle = g; c.fillRect(0, 0, t.b, t.h);
    };
    // Mekanismene i kapittel 3 og 4 (draape-verdener-tegning.js)
    const mekN = () => bane.mek || (bane.tillegg ? "tillegg" : "");   // lyset og kjelken på egne brett tegnes som en mekanisme
    let opt = {}; const V = window.DRAAPE_VERDENER_TEGNING?.({ t, c, flekk, L, D, X, Y, skjerm, skip, tilf, hent: () => ({ bane, P, o: opt }) }), egen = (navn, s) => { const q = s?.m && V?.[mekN()]?.[navn]; if (q) { skjerm(); c.save(); c.lineCap = c.lineJoin = "round"; q(s, opt); c.restore(); } };
    t.lerret = el;
    t.tegner = { c, flekk, skip, iMeter, skjerm, partikler, tilf };   // til scener i andre filer (draape-intro.js, draape-kart.js)
    t.blend = blend;
    return t;
  }
  window.DRAAPE_TEGNING = { lag };
})();
