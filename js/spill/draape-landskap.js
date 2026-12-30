// Siste dråpe: landskapet. Himmel, jordklode, fjell og bergvegger males én gang per brett på egne lerreter, og draape-tegning.js bruker bildene om igjen i hvert bilde.
// Alt her er pynt: Ingenting leses av fysikken, og fjellkanten som skipet kan treffe, tegnes fortsatt av draape-tegning.js.
//
// En palett får landskapet ved å ha maalt: true. storm: true gir skyer i stedet for stjerner, lagdelt: true gir lag i berget, og malm: true gir malmårer.
// rom: true er brett uten bakke: sola, asteroider og planeter (klode velger overflata, sol og belte gir ei sol og fjerne steiner på himmelen). nordlys: true gir nordlys.
// malm kan også være to fargesett [mørk, farge, lys]. lagdelt og malm har ingen kratere. Ting som står på bakken, ligger i TING nederst (x i meter, høyden finnes av seg selv), og det som henger på
// bergveggen bak, ligger i VEGG. Begge gjelder også når ukens oppdrag eller en regneprøve bruker det samme terrenget.
// Sola står oppe til venstre på alle bildene.
(function () {
  "use strict";
  const D = window.DRAAPE, TAU = Math.PI * 2, RAD = Math.PI / 180;
  const rot = (document.currentScript?.src || "").replace(/js\/spill\/[^/]*$/, "");   // rotmappa til nettstedet
  const tilf = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const lerret = (b, h) => { const k = document.createElement("canvas"); k.width = Math.max(1, Math.round(b)); k.height = Math.max(1, Math.round(h)); return k; };
  const tall = (f) => [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16));
  const bland = (a, b, u) => { const p = tall(a), q = tall(b); return "#" + p.map((x, i) => Math.round(x + (q[i] - x) * u).toString(16).padStart(2, "0")).join(""); };

  // ---------- Støy ----------
  const GITTER = Float32Array.from({ length: 65536 }, (_, i) => tilf(i * 0.731 + 11));
  function stoy(x, y, m) {   // glatt støy fra 0 til 1 som gjentar seg etter m + 1 ruter
    const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v);
    const i = a & m, j = (b & m) << 8, i2 = (a + 1) & m, j2 = ((b + 1) & m) << 8, p = GITTER[i + j], q = GITTER[i + j2];
    return p + (GITTER[i2 + j] - p) * u + (q + (GITTER[i2 + j2] - q) * u - p - (GITTER[i2 + j] - p) * u) * v;
  }
  function fler(x, y, n, m = 255) { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * stoy(x, y, m); x *= 2; y *= 2; m = Math.min(255, m * 2 + 1); a /= 2; } return s; }

  // Bergflata: en flis på 512 × 512 som passer sammen med seg selv. Lys og skygge ligger som hvitt og svart med gjennomsikt, så den kan legges på alle farger.
  let flisen = null;
  function flis() {
    if (flisen) return flisen;
    const N = 512, H = new Float32Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.abs(stoy(x / 64, y / 64, 7) - 0.5) * 2; H[x + y * N] = fler(x / 128, y / 128, 6, 3) * 1.5 + (1 - r) * 0.22; }
    for (let i = 0; i < 46; i++) {   // små kratere
      const a = tilf(i + 200) * N, b = tilf(i + 300) * N, r = 5 + 24 * tilf(i + 400) ** 3, R = Math.ceil(r * 1.5);
      for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const d = Math.hypot(u, v) / r; if (d < 1.5) H[((a + u + N) & (N - 1)) + ((b + v + N) & (N - 1)) * N] += (r / 95) * (d < 1 ? d * d - 0.8 : 0.2 * (1 - (d - 1) * 2)); }
    }
    const k = lerret(N, N), c = k.getContext("2d"), b = c.createImageData(N, N), p = b.data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const h = H[x + y * N], l = ((H[((x + 1) & (N - 1)) + y * N] - h) * 0.6 + (H[x + ((y + 1) & (N - 1)) * N] - h) * 0.8) * 9, i = (x + y * N) * 4;   // positiv der flata vender mot sola
      p[i] = p[i + 1] = p[i + 2] = l > 0 ? 255 : 0; p[i + 3] = Math.min(150, Math.abs(l) * 190);
    }
    c.putImageData(b, 0, 0); return (flisen = k);
  }

  // ---------- Fjell ----------
  // Maler flatene i omriss (en Path2D i meter) på lerretet: farge, bergflate, kratere, sollys fra oppe til venstre og skygge på baksida.
  function mal(k, omriss, utsnitt, r, o) {
    const [x0, x1, y0, y1] = utsnitt, c = k.getContext("2d"), meter = () => c.setTransform(r, 0, 0, -r, -x0 * r, y1 * r);
    meter(); const g = c.createLinearGradient(0, o.topp, 0, o.bunn); for (const [u, f] of o.farger) g.addColorStop(u, f); c.fillStyle = g; for (const p of omriss) c.fill(p);
    c.globalCompositeOperation = "source-atop";
    for (const [m, a, dx] of o.fliser) { c.save(); c.globalAlpha = a; c.scale(m / 512, -m / 512); c.translate(dx, dx * 0.7); c.fillStyle = c.createPattern(flis(), "repeat"); const q = 512 / m; c.fillRect(x0 * q - dx, -y1 * q - dx * 0.7, (x1 - x0) * q, (y1 - y0) * q); c.restore(); }
    for (const [x, y, s] of o.kratere || []) krater(c, x, y, s, o.lys);
    if (o.lag) for (let y = y0 - 10, i = 0; y < y1 + 10; i++) {   // lagene i berget
      const h = 2.5 + 8 * tilf(i + 17), f = (x) => y + 5 * (stoy(x / 60, y / 90 + 3, 255) - 0.5) + 2.2 * (stoy(x / 13, i * 3.7, 255) - 0.5) + x * 0.03; c.beginPath(); for (let x = x0; x <= x1; x += 3) c.lineTo(x, f(x)); for (let x = x1; x >= x0; x -= 3) c.lineTo(x, f(x) + h * 0.55);
      c.fillStyle = i % 2 ? `rgb(0 0 0 / ${o.malm ? 0.12 : 0.17})` : o.lys + (o.malm ? "10" : "17"); c.fill(); c.lineWidth = 0.22; c.strokeStyle = "rgb(0 0 0 / .22)"; c.beginPath(); for (let x = x0; x <= x1; x += 3) c.lineTo(x, f(x)); c.stroke(); y += h;
    }
    if (o.malm) for (const [x, y, s] of o.malm) aare(c, x, y, s, o.aarer);
    // Skyggen av alt som er utenfor flata, faller innover fra kanten. Med sollys som «skyggefarge» blir det lys på sida mot sola.
    const ute = new Path2D(); ute.rect(x0 - 50, y0 - 50, x1 - x0 + 100, y1 - y0 + 100); for (const p of omriss) ute.addPath(p);
    c.fillStyle = "#000";
    for (const [f, dx, dy, b, n] of o.kant) { c.shadowColor = f; c.shadowOffsetX = dx * r; c.shadowOffsetY = dy * r; c.shadowBlur = b * r; for (let i = 0; i < (n || 1); i++) c.fill(ute, "evenodd"); }
    c.shadowColor = "transparent"; c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0;
    if (o.dis) { const d = c.createLinearGradient(0, o.dis[1], 0, o.dis[2]); d.addColorStop(0, o.dis[0] + "00"); d.addColorStop(1, o.dis[0] + o.dis[3]); c.fillStyle = d; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
    c.globalCompositeOperation = "source-over"; return c;
  }
  function krater(c, x, y, s, lys) {
    c.save(); c.translate(x, y); c.rotate((tilf(x) - 0.5) * 0.3); c.scale(s, s * 0.42);
    let g = c.createRadialGradient(0, 0, 0.75, 0, 0, 1.35); g.addColorStop(0, lys + "30"); g.addColorStop(1, lys + "00"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1.35, 0, TAU); c.fill();
    g = c.createLinearGradient(-1, 0.6, 1, -0.6); g.addColorStop(0, "rgb(0 0 0 / .6)"); g.addColorStop(0.55, "rgb(0 0 0 / .28)"); g.addColorStop(1, lys + "58"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill();
    c.lineWidth = 0.09; c.strokeStyle = lys + "88"; c.beginPath(); c.arc(0, 0, 1, Math.PI * 0.45, Math.PI * 1.1); c.stroke(); c.restore();
  }

  // En åre av gull og blå krystaller inne i berget
  const AARER = [["#7a4a12", "#e0a030", "#fff0b0"], ["#1c5a78", "#58c4ea", "#d4f6ff"]];
  function aare(c, x, y, s, farger = AARER) {
    const v = tilf(x) * TAU, f = farger[tilf(y + 3) < 0.3 ? 1 : 0], g = c.createRadialGradient(x, y, 0, x, y, s * 1.9); g.addColorStop(0, f[1] + "40"); g.addColorStop(1, f[1] + "00"); c.fillStyle = g; c.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s);
    for (let i = 0; i < 9; i++) {
      const u = (i / 8 - 0.5) * 2.4 * s, w = (tilf(x + i * 3) - 0.5) * s * 0.7, a = x + u * Math.cos(v) - w * Math.sin(v), q = y + u * Math.sin(v) + w * Math.cos(v), r = s * (0.09 + 0.13 * tilf(y + i * 7)), h = Array.from({ length: 5 }, (_, j) => { const m = (j / 5) * TAU + i, k = r * (0.7 + 0.6 * tilf(i * 5 + j + x)); return [a + k * Math.cos(m), q + k * Math.sin(m)]; });
      c.fillStyle = f[0]; c.beginPath(); h.forEach((p) => c.lineTo(p[0] + r * 0.2, p[1] - r * 0.25)); c.fill(); c.fillStyle = f[1]; c.beginPath(); h.forEach((p) => c.lineTo(...p)); c.fill(); c.fillStyle = f[2]; c.beginPath(); c.moveTo(...h[1]); c.lineTo(...h[2]); c.lineTo(a, q); c.fill();
    }
  }

  // Tre rekker med runde månefjell. Høydene er i 150-deler av skjermhøyden, som i bakgrunn() i draape-tegning.js.
  const REKKE = [-340, 430, -40, 92], fjellrekker = {};
  function rekker(P) {
    const id = P.lag.join(); if (fjellrekker[id]) return fjellrekker[id];
    return (fjellrekker[id] = P.lag.map((f, n) => {
      const [x0, x1, y0, y1] = REKKE, r = 5.6 + 0.6 * n, k = lerret((x1 - x0) * r, (y1 - y0) * r), p = new Path2D(), fritt = (x) => { const q = x / (70 - 14 * n) + n * 11; return 44 - 15 * n + 17 * Math.sin(q) + 9 * Math.sin(q * 2.7 + 1) + 13 * (fler(x / 26 + n * 31, 5.5, 5) - 0.5) + 5 * Math.sin(q * 6.1); }, flatt = (x) => (P.base && n === 1 ? 1 - Math.max(0, Math.min(1, (Math.abs(x - 34) - 17) / 14)) : 0), h = (x) => { const u = flatt(x); return fritt(x) * (1 - u * u * (3 - 2 * u)) + 30 * u * u * (3 - 2 * u); };
      p.moveTo(x0 - 20, y0 - 20); for (let x = x0 - 20; x <= x1 + 20; x += 0.5) p.lineTo(x, h(x)); p.lineTo(x1 + 20, y0 - 20); p.closePath();
      const kr = Array.from({ length: 34 }, (_, i) => { const x = x0 + (x1 - x0) * tilf(i * 5 + n * 71), s = 2 + 7 * tilf(i + n * 13 + 60) ** 2; return [x, h(x) - s * 0.9 - 4 - 34 * tilf(i + n * 37 + 90), s]; });
      const c = mal(k, [p], REKKE, r, { topp: 74 - 14 * n, bunn: -30, farger: [[0, bland(f, P.kant, 0.3 - 0.05 * n)], [0.5, f], [1, bland(f, "#000000", 0.25)]], fliser: [[95 - 18 * n, 0.4, 100 * n], [34, 0.22, 40]], kratere: P.lagdelt || P.malm ? [] : kr, lag: P.lagdelt, lys: P.kant,
        kant: [["rgb(0 0 0 / .5)", -11, 6, 16], [P.kant + "4c", 5, 5, 10], [P.kant + "3c", 1, 1, 2.2]], dis: [P.taake, 52 - 13 * n, -12, "a8"] });
      if (P.base && n === 1) base(c, 31, 30.3); return { k, utsnitt: REKKE };
    }));
  }
  // En liten månebase langt borte
  function base(c, x, y) {
    c.save(); c.translate(x, y); c.scale(0.9, 0.9);
    for (const [a, s] of [[-9, 3.2], [0, 5], [10, 3.8]]) {
      const g = c.createLinearGradient(a - s, 0, a + s, 0); g.addColorStop(0, "#dfe6fa"); g.addColorStop(0.5, "#8e98ba"); g.addColorStop(1, "#30385a"); c.fillStyle = g; c.beginPath(); c.arc(a, 0, s, 0, Math.PI); c.fill(); c.fillRect(a - s, -1.6, 2 * s, 1.7);
      c.fillStyle = "#ffd98a"; for (let i = -1; i < 2; i++) c.fillRect(a + i * s * 0.5 - 0.35, 0.5, 0.7, 0.8);
    }
    c.fillStyle = "#7d87a8"; c.fillRect(-9, -0.8, 19, 1); c.fillRect(16.2, -1, 0.35, 9); c.fillStyle = "#ff6b5e"; c.beginPath(); c.arc(16.4, 8.3, 0.5, 0, TAU); c.fill(); c.restore();
  }

  // ---------- Brettet ----------
  const grunnbrett = (b) => D.BANER.find((q) => q.terreng === b.terreng)?.id;
  const Y = (terreng, x) => { let best = -Infinity; const p = terreng[0]; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [e, f] = p[j]; if (a > x !== e > x) best = Math.max(best, b + ((f - b) * (x - a)) / (e - a)); } return best; };
  function brett(b, P, stier, bakvegg) {
    if (b.planet) return planetbrett(b, P, stier); if (P.rom) return steinbrett(b, P, stier);
    const f = b.felt, u = [f[0] - 115, f[1] + 115, f[2] - 26, f[3] + 45], B = u[1] - u[0], H = u[3] - u[2], r = Math.min(8, Math.sqrt(4.6e6 / (B * H))), kr = [];
    for (let i = 0; i < 90 && kr.length < 26; i++) {   // kratere et stykke inne i fjellet
      const x = u[0] + B * tilf(i + 31), y = u[2] + H * tilf(i + 77), s = 2 + 6 * tilf(i + 5) ** 2, inni = (a, c) => b.terreng.some((p) => D.inni(p, a, c));
      if ([[0, 0], [-1.5, 0], [1.5, 0], [0, 1.2], [0, -1.2]].every(([a, c]) => inni(x + a * s, y + c * s)) && kr.every(([a, c, q]) => Math.hypot(a - x, c - y) > 1.6 * (q + s))) kr.push([x, y, s]);
    }
    // Utenfor banen er berget malt på samme måte, men grovere: så langt ut skipet kan komme, og det kameraet ser derfra
    const [a, e, , o] = D.grenser(b), lukket = b.bakvegg && b.bakvegg[0][0] <= -200 && b.bakvegg[1][1] >= 200, v = [a - 110, e + 220, u[2], lukket ? u[3] : o + 50];
    return { ...berg(b, P, stier, bakvegg, u, r, kr), utsnitt: u, ytre: b.hele ? null : () => ({ ...berg(b, P, stier, bakvegg, v, Math.min(r, Math.sqrt(3e6 / ((v[1] - v[0]) * (v[3] - v[2])))), kr), utsnitt: v }) };
  }
  function berg(b, P, stier, bakvegg, u, r, kr) {
    const f = b.felt, B = u[1] - u[0], H = u[3] - u[2], k = lerret(B * r, H * r), topp = Math.min(f[3], b.bakvegg ? 110 : 75);
    mal(k, stier, u, r, { topp, bunn: f[2] - 26, farger: [[0, bland(P.fjell[0], P.kant, 0.08)], [0.55, bland(P.fjell[0], P.fjell[1], 0.55)], [1, P.fjell[1]]], fliser: [[88, 0.55, 30], [27, 0.32, 210]], kratere: P.lagdelt || P.malm ? [] : kr, malm: P.malm && kr, aarer: Array.isArray(P.malm) ? P.malm : undefined, lag: P.lagdelt || P.malm, lys: P.kant,
      kant: [["rgb(0 0 0 / .55)", -7, 5, 14], [P.kant + "70", 4, 4.5, 11], [P.kant + "90", 1.2, 1.4, 2.4], [P.kant + "55", 0, 0, 1.6]] });
    let vegg = null;
    if (bakvegg) {   // bergveggen bak hulrommet, med skygge fra fjellet foran
      const q = r * 0.6, v = lerret(B * q, H * q), c = mal(v, [bakvegg], u, q, { topp: f[3], bunn: f[2], farger: [[0, bland(P.vegg[0], P.kant, 0.1)], [1, P.vegg[1]]], fliser: [[120, 0.5, 300], [44, 0.35, 77]], lys: P.kant, kant: [[P.kant + "38", 0, 0, 3]] });
      c.globalCompositeOperation = "source-atop"; c.setTransform(q, 0, 0, -q, -u[0] * q, u[3] * q); VEGG[grunnbrett(b)]?.(c);
      c.shadowColor = "rgb(0 0 0 / .85)"; c.shadowBlur = 13 * q; c.shadowOffsetX = 5 * q; c.shadowOffsetY = 6 * q; c.fillStyle = "#000"; for (const p of stier) c.fill(p); vegg = v;
    }
    return { fjell: k, vegg };
  }
  // Asteroidene på Romstasjonen: runde av lyset, med kratere
  function steinbrett(b, P, stier) {
    const f = b.felt, xs = b.mek ? b.terreng.flat().map((q) => q[0]) : [], u = [Math.min(f[0] - 8, ...xs.map((x) => x - 2)), Math.max(f[1] + 8, ...xs.map((x) => x + 2)), f[2] - 14, f[3] + 14], r = Math.min(9, Math.sqrt(4e6 / ((u[1] - u[0]) * (u[3] - u[2])))), k = lerret((u[1] - u[0]) * r, (u[3] - u[2]) * r), kr = [];
    const flater = b.terreng.map((p) => { const x = p.map((q) => q[0]), y = p.map((q) => q[1]), a = [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; return { p, a, x: (a[0] + a[1]) / 2, y: (a[2] + a[3]) / 2, R: Math.max(a[1] - a[0], a[3] - a[2]) / 2 }; });
    flater.forEach((q, n) => { let ant = 0; for (let i = 0; i < 120 && ant < 9; i++) {
      const x = q.a[0] + (q.a[1] - q.a[0]) * tilf(i + 31 + n * 200), y = q.a[2] + (q.a[3] - q.a[2]) * tilf(i + 77 + n * 200), s = 0.7 + 2.7 * tilf(i + 5 + n * 50) ** 1.6;
      if ([[0, 0], [-1.4, 0], [1.4, 0], [0, 0.8], [0, -0.8]].every(([e, g]) => D.inni(q.p, x + e * s, y + g * s)) && kr.every(([e, g, h]) => Math.hypot(e - x, g - y) > 1.15 * (h + s))) { kr.push([x, y, s]); ant++; }
    } });
    const c = mal(k, stier, u, r, { topp: u[3], bunn: u[2], farger: [[0, P.fjell[0]], [1, P.fjell[0]]], fliser: [[64, 0.6, 30], [21, 0.4, 210]], kratere: kr, lys: P.kant, kant: [["rgb(0 0 0 / .55)", -3.5, 3, 7], [P.kant + "66", 1.6, 1.6, 4], [P.kant + "90", 0.5, 0.6, 1]] });
    c.globalCompositeOperation = "source-atop";
    flater.forEach((q, n) => { const g = c.createRadialGradient(q.x - q.R * 0.5, q.y + q.R * 0.5, q.R * 0.2, q.x - q.R * 0.2, q.y + q.R * 0.2, q.R * 1.45); g.addColorStop(0, P.kant + "38"); g.addColorStop(0.35, P.kant + "00"); g.addColorStop(0.5, "rgb(2 5 16 / .3)"); g.addColorStop(0.8, "rgb(2 5 16 / .8)"); g.addColorStop(1, "rgb(2 5 16 / .92)"); c.fillStyle = g; c.fill(stier[n]); });
    return { fjell: k, vegg: null, utsnitt: u };
  }
  // Planeten: overflata og lufta rundt den, lysest mot sola
  function planetbrett(b, P, stier) {
    const R = b.planet.R, u = [-R - 18, R + 18, -R - 18, R + 18], r = 11, k = lerret(2 * (R + 18) * r, 2 * (R + 18) * r), c = k.getContext("2d"), [h1, h2, h3] = P.hav.split(" "), hav = (a) => `rgb(${h1} ${h2} ${h3} / ${a})`; c.setTransform(r, 0, 0, -r, (R + 18) * r, (R + 18) * r);
    let g = c.createRadialGradient(0, 0, R - 2, 0, 0, R + 17); g.addColorStop(0, hav(0.95)); g.addColorStop(0.16, hav(0.5)); g.addColorStop(0.45, hav(0.15)); g.addColorStop(1, hav(0)); c.fillStyle = g; c.fillRect(-R - 18, -R - 18, 2 * R + 36, 2 * R + 36);
    c.globalCompositeOperation = "destination-out"; g = c.createLinearGradient(-R * 0.4, R * 0.4, R * 0.75, -R * 0.75); g.addColorStop(0, "rgb(0 0 0 / 0)"); g.addColorStop(1, "rgb(0 0 0 / .88)"); c.fillStyle = g; c.fillRect(-R - 18, -R - 18, 2 * R + 36, 2 * R + 36);
    c.globalCompositeOperation = "source-over"; c.save(); for (const p of stier) c.clip(p); c.scale(1, -1); const q = R * 1.04; c.drawImage(klode(P.klode, tall3(P.hav)), -q, -q, 2 * q, 2 * q); c.restore();
    return { fjell: k, vegg: null, utsnitt: u };
  }
  const tall3 = (f) => f.split(" ").map(Number), kloder = {};
  // Støy på ei kule: tre flate bilder som blandes etter hvilken vei flata peker, så ingen poler blir klemt sammen
  const kule = (x, y, z, f, n, d = 0) => z * z * fler(x * f + 50 + d, y * f + 50, n) + x * x * fler(y * f + 90, z * f + 20 + d, n) + y * y * fler(z * f + 10 + d, x * f + 130, n);
  // Klodene. farger: høyde og farge fra lavest til høyest, f: hvor fine formene er, kr: antall kratere, dyp: hvor dype de er, rel: hvor sterkt lyset følger
  // formene. sprekk gir 0–1 der det er sprekker, og glo er fargen de lyser med (alltid: også på dagsida). form endrer høyden, og lys gir ekstra lys.
  const glatt = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const aas = (x, y, z, f, n, d, m) => 1 - Math.abs(kule(x, y, z, f, n, d) - m) * 2, grop = (x, y) => { const a = Math.atan2(y + 0.04, x + 0.06); return Math.hypot(x + 0.06, (y + 0.04) * 1.2) / (0.4 + 0.035 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a)); };   // dagbruddet er litt ujevnt
  const KLODER = {
    rust: { farger: [[0.3, 58, 26, 34], [0.44, 122, 52, 38], [0.54, 190, 96, 56], [0.68, 236, 178, 122]], f: 3.1, kr: 34, dyp: 0.55, rel: 7, sprekk: (x, y, z, v) => glatt(0.962, 0.995, aas(x + v * 0.25, y, z, 4.2, 4, 77, 0.47)), spdyp: 0.05, spfarge: [40, 14, 18, 0.7], glo: [255, 96, 24], hvit: [246, 226, 214] },
    is: { farger: [[0.3, 70, 124, 178], [0.46, 134, 186, 222], [0.58, 206, 230, 244], [0.72, 244, 250, 255]], f: 2.3, kr: 12, dyp: 0.3, rel: 5, sprekk: (x, y, z, v) => Math.max(glatt(0.955, 0.99, aas(x + v * 0.25, y, z, 3.4, 3, 77, 0.47)), 0.6 * glatt(0.97, 0.995, aas(x, y + v * 0.3, z, 6.5, 2, 133, 0.38))), spdyp: 0.025, spfarge: [44, 74, 128, 0.72] },
    vrak: { farger: [[0.3, 10, 40, 58], [0.46, 26, 84, 100], [0.58, 70, 140, 146], [0.72, 150, 200, 200]], f: 1.4, kr: 0, dyp: 0, rel: 2 },
    isen: { farger: [[0.3, 96, 152, 190], [0.46, 158, 206, 232], [0.58, 220, 240, 250], [0.72, 250, 253, 255]], f: 1.6, kr: 8, dyp: 0.25, rel: 7, sprekk: (x, y, z, v) => glatt(0.955, 0.985, aas(x + v * 0.35, y, z, 2.3, 3, 211, 0.47)), spdyp: 0.03, spfarge: [255, 138, 78, 0.7], glo: [255, 120, 56], alltid: 0.35, hvit: [255, 255, 255] },
    frost: { farger: [[0.3, 58, 104, 160], [0.42, 120, 160, 176], [0.52, 206, 194, 108], [0.62, 240, 226, 150], [0.74, 255, 252, 226]], f: 2.6, kr: 22, dyp: 0.35, rel: 6, sprekk: (x, y, z, v) => glatt(0.955, 0.99, aas(x + v * 0.3, y, z, 2.9, 3, 151, 0.47)), spdyp: 0.03, spfarge: [36, 86, 158, 0.75], glo: [70, 150, 255], alltid: 0.2, hvit: [226, 240, 255] },
    maane: { farger: [[0.32, 74, 78, 116], [0.45, 116, 121, 160], [0.55, 172, 177, 208], [0.7, 226, 230, 248]], f: 1.7, kr: 95, dyp: 1.5, rel: 5 },
    gruve: { farger: [[0.1, 26, 13, 7], [0.36, 78, 45, 24], [0.5, 142, 88, 46], [0.7, 224, 168, 104]], f: 3.4, kr: 22, dyp: 0.5, rel: 7, sprekk: (x, y, z, v) => glatt(0.965, 0.995, aas(x + v * 0.3, y, z, 3.8, 3, 41, 0.47)) * glatt(0.95, 1.25, grop(x, y)), spdyp: 0.02, spfarge: [255, 196, 96, 0.75], glo: [235, 150, 50], alltid: 0.3,
      form: (h, x, y) => { const q = grop(x, y); return q < 1 ? Math.min(h, 0.5) * 0.5 + 0.22 - 0.34 * (Math.ceil((1 - q) * 5) / 5) : h + 0.08 * Math.max(0, 1 - (q - 1) * 6); }, lys: (x, y) => [255, 160, 62, 0.62 * (1 - glatt(0, 0.62, grop(x, y)))] },   // dagbruddet, med avsatser og lys i bunnen
    storm: { farger: [[0.2, 92, 60, 26], [0.4, 158, 112, 52], [0.55, 214, 166, 86], [0.75, 255, 236, 186]], f: 2, kr: 0, dyp: 0, rel: 2.2,
      form: (h, x, y, z, v) => { const a = (x - 0.3) / 0.3, b = (y + 0.3) / 0.16, q = Math.hypot(a, b), m = 0.48 + 0.15 * Math.sin(y * 13 + v * 5) + 0.75 * (fler(x * 1.7 + v * 1.4 + 30, y * 8 + v * 3 + 40, 5) - 0.48); return q < 1.25 ? m + (0.34 + 0.13 * Math.sin(q * 9 - 2 * Math.atan2(b, a)) - m) * (1 - glatt(0.75, 1.25, q)) : m; } },
    magnet: { farger: [[0.32, 8, 40, 32], [0.45, 22, 92, 70], [0.56, 56, 158, 120], [0.7, 176, 244, 212]], f: 3.2, kr: 16, dyp: 0.45, rel: 7, sprekk: (x, y, z, v) => glatt(0.95, 0.99, aas(x + v * 0.3, y, z, 3.6, 3, 21, 0.47)), spdyp: 0.03, spfarge: [150, 255, 215, 0.6], glo: [70, 235, 170], alltid: 0.35 },
    // Lysene på Kraftstasjonen ligger i klynger på nattsida. Skredfjellet har høye rygger med snø øverst.
    kraft: { farger: [[0.3, 34, 32, 50], [0.45, 74, 68, 88], [0.56, 124, 110, 112], [0.7, 196, 176, 156]], f: 2.6, kr: 26, dyp: 0.5, rel: 7, sprekk: (x, y, z, v) => glatt(0.975, 0.996, aas(x + v * 0.2, y, z, 5.4, 3, 61, 0.47)), spdyp: 0.02, spfarge: [255, 190, 100, 0.5], glo: [255, 176, 80], alltid: 0.5, lys: (x, y, z) => [255, 196, 110, 1.5 * glatt(0.62, 0.72, kule(x, y, z, 22, 2, 400)) * glatt(0.46, 0.6, kule(x, y, z, 3, 3, 410))] },
    skred: { farger: [[0.3, 74, 34, 44], [0.44, 142, 78, 70], [0.52, 206, 140, 116], [0.545, 250, 240, 238], [0.72, 255, 255, 255]], f: 3.4, kr: 6, dyp: 0.3, rel: 11, hvit: [255, 255, 255] },
    nordlys: { farger: [[0.32, 26, 66, 58], [0.45, 52, 112, 94], [0.56, 104, 168, 142], [0.7, 190, 236, 214]], f: 1.9, kr: 60, dyp: 1.3, rel: 5, lys: (x, y, z, v) => { const p = 0.86 * y + 0.51 * z + v * 0.16; return [90, 255, 170, 0.8 * glatt(0.74, 0.83, p) * (1 - glatt(0.84, 0.93, p)) * (0.45 + 0.9 * stoy(Math.atan2(x, z) * 9 + 60, 3.5, 255))]; } },
  };
  function klode(type, luft, N = 540) {
    const id = type + N; if (kloder[id]) return kloder[id];
    const o = KLODER[type], k = lerret(N, N), c = k.getContext("2d"), bilde = c.createImageData(N, N), p = bilde.data, H = new Float32Array(N * N), F = new Float32Array(N * N), V = new Float32Array(N * N), K = o.farger, tett = N / 540;
    const kr = Array.from({ length: o.kr }, (_, i) => { const a = tilf(i + 11) * TAU, q = Math.sqrt(tilf(i + 51)) * 0.93, z = Math.sqrt(1 - q * q); return [q * Math.cos(a), q * Math.sin(a), z, 0.035 + 0.13 * tilf(i + 91) ** 3]; });
    const sted = (i, j) => { let u = (2 * i + 1) / N - 1, v = 1 - (2 * j + 1) / N; const d = Math.hypot(u, v); if (d > 0.9999) { u /= d * 1.0001; v /= d * 1.0001; } return [u, v, Math.sqrt(Math.max(0, 1 - u * u - v * v)), d]; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const [x, y, z, d] = sted(i, j), w = i + j * N; if (d > 1.02) continue; const vri = (V[w] = kule(x, y, z, 2.2, 3, 200) - 0.5); let h = kule(x + vri * 0.5, y + vri * 0.4, z, o.f, 6);
      if (o.sprekk) { F[w] = o.sprekk(x, y, z, vri); h -= F[w] * o.spdyp; }
      for (const [a, b, e, s] of kr) { const m = x - a; if (m > 1.5 * s || m < -1.5 * s) continue; const q = Math.hypot(m, y - b, z - e) / s; if (q < 1.5) h += s * (q < 1 ? q * q - 0.8 : 0.2 * (3 - 2 * q)) * o.dyp; } H[w] = o.form ? o.form(h, x, y, z, vri) : h;
    }
    const farge = (h) => { let n = 1; while (n < K.length - 1 && h > K[n][0]) n++; const u = Math.max(0, Math.min(1, (h - K[n - 1][0]) / (K[n][0] - K[n - 1][0]))); return [1, 2, 3].map((q) => K[n - 1][q] + (K[n][q] - K[n - 1][q]) * u); };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const [x, y, z, d] = sted(i, j), w = i + j * N; if (d > 1.02) continue; const h = H[w], rel = i < N - 2 && j < N - 2 && d < 0.985 ? ((H[w + 2] - h) * 0.6 + (H[w + 2 * N] - h) * 0.8) * tett : 0;
      let f = farge(h); if (o.hvit && y > 0.8) { const is = glatt(0.86, 0.93, y + (h - 0.5) * 0.35); f = f.map((q, n) => q + (o.hvit[n] - q) * is); } if (o.sprekk) f = f.map((q, n) => q + (o.spfarge[n] - q) * F[w] * o.spfarge[3]);
      const l = -0.55 * x + 0.55 * y + 0.63 * z + rel * o.rel, dag = 0.07 + 0.98 * glatt(-0.12, 0.92, l), natt = 1 - glatt(-0.12, 0.32, l), rand = (1 - z) ** 2.6 * glatt(-0.25, 0.7, l) * 0.85, glo = o.glo ? F[w] * Math.max(natt, o.alltid || 0) * (0.35 + 0.9 * kule(x, y, z, 5, 2, 300)) : 0, e = o.lys?.(x, y, z, V[w]), q = w * 4;
      for (let n = 0; n < 3; n++) p[q + n] = f[n] * dag + luft[n] * rand + (glo ? o.glo[n] * glo : 0) + (e ? e[n] * e[3] : 0) + (n === 2 ? 8 : 0); p[q + 3] = 255;
    }
    c.putImageData(bilde, 0, 0); return (kloder[id] = k);
  }
  // Rester av gruvedrift på veggen i sjakta: stige, bjelker og skinner for heisen
  function stillas(c) {
    c.strokeStyle = "rgb(150 190 190 / .3)"; c.lineWidth = 0.5; c.beginPath(); for (const x of [-13, -10]) { c.moveTo(x, -5); c.lineTo(x, 104); } for (let y = 0; y < 104; y += 2.2) { c.moveTo(-13, y); c.lineTo(-10, y); } c.stroke();
    for (let y = 16; y < 100; y += 21) { c.fillStyle = "rgb(3 14 18 / .55)"; c.fillRect(-30, y - 0.7, 62, 2.4); c.fillStyle = "rgb(150 200 200 / .2)"; c.fillRect(-30, y + 1.2, 62, 0.5);
      const g = c.createRadialGradient(8, y - 2.4, 0, 8, y - 2.4, 11); g.addColorStop(0, "rgb(255 214 140 / .75)"); g.addColorStop(0.12, "rgb(255 190 110 / .32)"); g.addColorStop(1, "rgb(255 180 90 / 0)"); c.fillStyle = g; c.fillRect(-4, y - 14, 24, 24); }
  }

  const lykt = (c, x, y, r = 11) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgb(255 222 150 / .85)"); g.addColorStop(0.1, "rgb(255 190 110 / .36)"); g.addColorStop(1, "rgb(255 170 80 / 0)"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.fillStyle = "#2a1c10"; c.fillRect(x - 0.5, y + 0.7, 1, 0.5); c.fillStyle = "#ffe9b8"; c.fillRect(x - 0.35, y - 0.6, 0.7, 1.3); };
  function planke(c, a, b, tykk, lys = 0.3) {   // en bjelke med lys overkant
    const [x, y] = a, [u, v] = b, L = Math.hypot(u - x, v - y); c.save(); c.translate(x, y); c.rotate(Math.atan2(v - y, u - x)); c.fillStyle = "#1d1108"; c.fillRect(-0.2, -tykk / 2 - 0.35, L + 0.4, tykk); c.fillStyle = "#4e331b"; c.fillRect(0, -tykk / 2, L, tykk); c.fillStyle = `rgb(255 205 140 / ${lys})`; c.fillRect(0, tykk / 2 - tykk * 0.2, L, tykk * 0.2);
    c.fillStyle = "rgb(0 0 0 / .22)"; for (let i = 2; i < L; i += 5) c.fillRect(i, -tykk / 2, 2.2, tykk * 0.18); c.restore();
  }
  // Heissjakta: skinner, tverrbjelker med kryss, stige, rør og lykter annenhver gang på hver side
  function sjaktvegg(c) {
    for (const x of [-9, 9]) { c.fillStyle = "#17100a"; c.fillRect(x - 0.7, -5, 1.4, 340); c.fillStyle = "rgb(190 200 220 / .28)"; c.fillRect(x - 0.6, -5, 0.35, 340); }
    for (let y = 12, i = 0; y < 320; y += 24, i++) { planke(c, [-34, y], [34, y], 1.7); if (i % 2) { planke(c, [-22, y + 1], [-9, y + 23], 1, 0.16); planke(c, [22, y + 1], [9, y + 23], 1, 0.16); } }
    c.strokeStyle = "rgb(200 160 110 / .42)"; c.lineWidth = 0.45; c.beginPath(); for (const x of [-16.5, -13.5]) { c.moveTo(x, -5); c.lineTo(x, 330); } for (let y = 0; y < 330; y += 2.2) { c.moveTo(-16.5, y); c.lineTo(-13.5, y); } c.stroke();
    c.fillStyle = "#3a2a20"; c.fillRect(14.5, -5, 1.7, 340); c.fillStyle = "rgb(255 190 130 / .22)"; c.fillRect(14.8, -5, 0.4, 340); c.fillStyle = "#5a3c28"; for (let y = 5; y < 330; y += 18) c.fillRect(14.1, y, 2.5, 1.2);
    for (let y = 9, i = 0; y < 320; y += 24, i++) lykt(c, i % 2 ? 12 : -12, y, 15);
  }
  // Den store hallen: to tunneler med lys, ei trebru med malmvogner og lykter i en lang snor
  function hallvegg(c) {
    for (const [x, y, s] of [[-2, 38, 1], [184, 58, 0.9], [66, 62, 0.75]]) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-9, 0); c.lineTo(-9, 9); c.arc(0, 9, 9, Math.PI, 0, true); c.lineTo(9, 0); c.closePath(); c.fillStyle = "#0b0603"; c.fill(); const g = c.createRadialGradient(0, 5, 0, 0, 5, 13); g.addColorStop(0, "rgb(255 176 90 / .5)"); g.addColorStop(1, "rgb(255 150 60 / 0)"); c.save(); c.clip(); c.fillStyle = g; c.fillRect(-14, -8, 28, 28); c.restore(); planke(c, [-9.6, 0], [-9.6, 18], 1.6); planke(c, [9.6, 0], [9.6, 18], 1.6); planke(c, [-11.5, 18.4], [11.5, 18.4], 1.8, 0.4); c.restore(); }
    for (let x = -40; x <= 210; x += 17) { planke(c, [x, -20], [x, 34], 1.3, 0.16); planke(c, [x + 1, 14], [x + 16, 32], 0.8, 0.12); planke(c, [x + 1, 32], [x + 16, 14], 0.8, 0.12); }
    planke(c, [-60, 35], [240, 35], 1.9, 0.4); c.fillStyle = "#8b8f9c"; c.globalAlpha = 0.5; c.fillRect(-60, 36.3, 300, 0.35); c.globalAlpha = 1;
    for (const x of [20, 28.5, 37, 128]) { c.fillStyle = "#d9a040"; c.beginPath(); c.moveTo(x - 3, 40.6); c.lineTo(x - 1.6, 42.4); c.lineTo(x + 0.4, 41.9); c.lineTo(x + 1.8, 42.6); c.lineTo(x + 3, 40.6); c.fill(); const g = c.createLinearGradient(x - 3, 0, x + 3, 0); g.addColorStop(0, "#77685c"); g.addColorStop(1, "#2a211b"); c.fillStyle = g; c.beginPath(); c.moveTo(x - 3.4, 40.8); c.lineTo(x + 3.4, 40.8); c.lineTo(x + 2.5, 37.6); c.lineTo(x - 2.5, 37.6); c.fill(); c.fillStyle = "#120c08"; for (const m of [-1.6, 1.6]) { c.beginPath(); c.arc(x + m, 37.2, 0.8, 0, TAU); c.fill(); } }
    c.fillStyle = "rgb(26 15 8 / .42)"; c.fillRect(-300, -100, 800, 400);   // brua skal ikke se ut som noe skipet kan treffe
    const snor = (x) => 84 - 5 * Math.abs(Math.sin((x / 38) * Math.PI)); c.strokeStyle = "rgb(20 12 6 / .9)"; c.lineWidth = 0.35; c.beginPath(); for (let x = -60; x <= 240; x += 2) c.lineTo(x, snor(x)); c.stroke(); for (let x = -57; x <= 240; x += 19) lykt(c, x, snor(x) - 1.4, 17);
  }
  // Magnethula: to ladde plater på veggen bak det elektriske feltet (pluss nederst, så feltet går oppover), og en stor spole bak magnetfeltet
  function platevegg(c) {
    for (let x = -10; x <= 130; x += 28) { c.fillStyle = "#0c1f1c"; c.fillRect(x - 1.3, 14, 2.6, 66); c.fillStyle = "rgb(190 255 230 / .16)"; c.fillRect(x - 1.3, 14, 0.5, 66); for (const y of [27, 29, 66, 68]) { c.fillStyle = "#6e4a3a"; c.fillRect(x - 2.2, y, 4.4, 1.1); } }
    for (const [y, f, tegn] of [[33, "255 140 110", "+"], [61, "120 190 255", "−"]]) {
      const g = c.createLinearGradient(0, y + 7, 0, y - 7); g.addColorStop(0, `rgb(${f} / 0)`); g.addColorStop(0.5, `rgb(${f} / .34)`); g.addColorStop(1, `rgb(${f} / 0)`); c.fillStyle = g; c.fillRect(-16, y - 7, 150, 14); c.fillStyle = "#33443f"; c.fillRect(-16, y - 0.9, 150, 1.8); c.fillStyle = `rgb(${f} / .75)`; c.fillRect(-16, y + (tegn === "+" ? 0.6 : -0.9), 150, 0.3);
      c.fillStyle = `rgb(${f} / .9)`; for (let x = -10; x < 132; x += 7) { c.fillRect(x - 0.7, y - 0.15, 1.4, 0.3); if (tegn === "+") c.fillRect(x - 0.15, y - 0.7, 0.3, 1.4); }
    }
    c.strokeStyle = "#06110f"; c.lineWidth = 0.9; for (const [y, d] of [[33, 9], [61, 14]]) { c.beginPath(); c.moveTo(134, y); c.bezierCurveTo(150, y - d, 160, y + 8, 184, 58); c.stroke(); } c.fillStyle = "#1c2f2b"; c.fillRect(178, 44, 22, 22); c.fillStyle = "rgb(190 255 230 / .2)"; c.fillRect(178, 65.3, 22, 0.7); c.fillStyle = "#7dffc8"; for (let i = 0; i < 5; i++) c.fillRect(181 + i * 3.6, 60, 1.8, 1.2); c.strokeStyle = "rgb(150 255 215 / .3)"; c.lineWidth = 0.5; for (let y = 47; y < 58; y += 2.2) { c.beginPath(); c.moveTo(181, y); c.lineTo(197, y); c.stroke(); }
    c.fillStyle = "rgb(4 20 16 / .4)"; c.fillRect(-300, -100, 800, 400); for (const [x, y] of [[158, 62], [218, 52], [190, 84]]) lykt(c, x, y, 17);
  }
  function spolevegg(c) {
    const x = 96, y = 30, g = c.createRadialGradient(x, y, 8, x, y, 44); g.addColorStop(0, "rgb(110 150 255 / .24)"); g.addColorStop(1, "rgb(110 150 255 / 0)"); c.fillStyle = g; c.fillRect(x - 46, y - 46, 92, 92);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = "#0d211d"; c.fillRect(36, -3.4, 26, 6.8); c.fillStyle = "rgb(190 255 230 / .16)"; c.fillRect(36, 2.7, 26, 0.7); c.restore(); }
    c.lineWidth = 9; c.strokeStyle = "#160c08"; c.beginPath(); c.arc(x, y, 40, 0, TAU); c.stroke(); for (let i = 0; i < 7; i++) { const l = c.createLinearGradient(x - 30, y + 30, x + 30, y - 30); l.addColorStop(0, "#ffbe8a"); l.addColorStop(0.4, "#b3653a"); l.addColorStop(1, "#4e2616"); c.strokeStyle = l; c.lineWidth = 0.75; c.beginPath(); c.arc(x, y, 36.6 + i * 1.13, 0, TAU); c.stroke(); }
    c.fillStyle = "#20342f"; for (let i = 0; i < 8; i++) { c.save(); c.translate(x, y); c.rotate((i / 8) * TAU + 0.39); c.fillRect(35, -1.8, 10, 3.6); c.fillStyle = "rgb(190 255 230 / .25)"; c.fillRect(35, 1.2, 10, 0.5); c.fillStyle = "#20342f"; c.restore(); }
    c.fillStyle = "rgb(4 20 16 / .46)"; c.fillRect(-300, -200, 800, 500); for (const [a, b] of [[-14, 12], [22, 10], [-22, 72], [30, 70]]) lykt(c, a, b, 15);
  }
  // Hula under isen: mørke søyler av is, varme sprekker i bunnen og istapper
  // is: fargene til søylene (lys og midt), flekkene og lyset i bunnen
  function isvegg(fra, til, bunn, tak, [lys, midt, flekk, varm, varm2] = ["170 225 255", "120 190 240", "90 240 230", "255 150 80", "255 120 90"]) {
    return (c) => {
      for (let x = fra, i = 0; x < til; i++) { const b = 9 + 14 * tilf(i + fra + 300); const g = c.createLinearGradient(x, 0, x + b, 0); g.addColorStop(0, `rgb(${lys} / .20)`); g.addColorStop(0.35, `rgb(${midt} / .05)`); g.addColorStop(1, "rgb(3 14 32 / .34)"); c.fillStyle = g; c.beginPath(); c.moveTo(x + 5 * tilf(i + 9), tak + 20); c.lineTo(x + b, tak + 20); c.lineTo(x + b - 3 * tilf(i + 2), bunn - 30); c.lineTo(x, bunn - 30); c.fill(); x += b; }
      for (let i = 0; i < 9; i++) { const x = fra + ((i + 0.5) * (til - fra)) / 9 + 8 * (tilf(i + 70) - 0.5), y = bunn + 8 + (tak - bunn) * 0.75 * tilf(i + 40), r = 14 + 16 * tilf(i + 5), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgb(${flekk} / .26)`); g.addColorStop(1, `rgb(${flekk} / 0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
      const g = c.createLinearGradient(0, bunn - 6, 0, bunn + 34); g.addColorStop(0, `rgb(${varm} / .62)`); g.addColorStop(0.4, `rgb(${varm2} / .22)`); g.addColorStop(1, `rgb(${varm2} / 0)`); c.fillStyle = g; c.fillRect(fra, bunn - 40, til - fra, 80);   // varmen nedenfra
    };
  }
  // Sjakta på vraket: stålbjelker, kabler og store spoler rundt feltet
  function stalvegg(c) {
    for (let y = 72; y < 330; y += 22) { c.fillStyle = "rgb(3 6 16 / .6)"; c.fillRect(-60, y, 120, 3.4); c.fillStyle = "rgb(170 200 245 / .22)"; c.fillRect(-60, y + 2.9, 120, 0.5); c.strokeStyle = "rgb(150 180 230 / .12)"; c.lineWidth = 1; c.beginPath(); c.moveTo(-30, y + 3); c.lineTo(30, y + 22); c.moveTo(30, y + 3); c.lineTo(-30, y + 22); c.stroke(); }
    for (const x of [-22, 24]) { c.fillStyle = "#0c1222"; c.fillRect(x - 1, 66, 2, 270); c.fillStyle = "rgb(190 215 255 / .2)"; c.fillRect(x - 0.8, 66, 0.4, 270); }
    c.strokeStyle = "#070b16"; c.lineWidth = 0.7; for (const [x, a] of [[-12, 3], [-9.5, 2], [13, 3.4]]) { c.beginPath(); for (let y = 62; y < 330; y += 4) c.lineTo(x + a * Math.sin(y / 27 + x), y); c.stroke(); }
    for (const y of [6, 20, 34, 48]) { c.fillStyle = "#190d08"; c.fillRect(-20, y - 1.2, 40, 9.4); for (let i = 0; i < 6; i++) { const g = c.createLinearGradient(-19, 0, 19, 0); g.addColorStop(0, "#5a2e1a"); g.addColorStop(0.35, "#d08a58"); g.addColorStop(0.6, "#9a5632"); g.addColorStop(1, "#3c1d10"); c.fillStyle = g; c.fillRect(-20, y - 0.6 + i * 1.4, 40, 1.1); } }
    c.fillStyle = "rgb(5 10 24 / .52)"; c.fillRect(-60, -10, 120, 75); for (const [x, y] of [[-15, 84], [15, 128], [-18, 172], [20, 216]]) lykt(c, x, y, 17);
  }
  const VEGG = { vrak1: stalvegg, is1: isvegg(-100, 100, 0, 66), is2: isvegg(-70, 150, 0, 106), kald1: isvegg(-100, 100, 0, 58, ["255 244 170", "225 205 110", "255 225 120", "90 170 255", "80 130 255"]), kald2: isvegg(-140, 40, 0, 110, ["190 225 255", "130 180 250", "255 230 130", "90 170 255", "110 110 255"]), sjakt: stillas, gruve1: sjaktvegg, gruve2: hallvegg, magnet1: platevegg, magnet2: spolevegg };

  // ---------- Himmelen ----------
  // Skylaget på Stormplaneten: en flis som passer sammen med seg selv sidelengs, og som blir gjennomsiktig øverst og nederst
  let skyflisen = null;
  function skyflis() {
    if (skyflisen) return skyflisen;
    const B = 768, H = 320, k = lerret(B, H), c = k.getContext("2d"), d = c.createImageData(B, H), p = d.data, T = new Float32Array(B * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const u = x / 96, v = y / 74, w = stoy(u, v + 9, 7) - 0.5, z = stoy(u + 3, v + 40, 7) - 0.5; T[x + y * B] = fler(u + w * 0.45, v + z * 0.45, 5, 7); }
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      const m = T[x + y * B], o = T[((x - 7 + B) % B) + Math.max(0, y - 8) * B], kant = Math.min(1, y / 90, (H - 1 - y) / 110), a = Math.max(0, Math.min(1, (m - 0.38) * 3.6)) * kant * kant * (3 - 2 * kant), l = Math.max(0, Math.min(1, 0.5 + (m - o) * 3.4)), i = (x + y * B) * 4;
      p[i] = 58 + 192 * l; p[i + 1] = 44 + 164 * l; p[i + 2] = 30 + 108 * l; p[i + 3] = 235 * a;
    }
    c.putImageData(d, 0, 0); return (skyflisen = k);
  }
  // Skyene driver i tre lag. kx og ky er kameraet, og vind er retningen (−1 eller 1).
  function skyer(c, b, h, tid, kx, ky) {
    const k = skyflis();
    for (const [y, H, fart, par, a] of [[-0.06, 0.62, 5, 0.25, 0.5], [0.2, 0.5, 11, 0.5, 0.42], [-0.2, 0.46, 24, 0.9, 0.75]]) { const Q = H * h, B = Q * 2.4, x = ((((-tid * fart - kx * par - 900 * a) % B) + B) % B) - B; c.globalAlpha = a; for (let q = x; q < b; q += B) c.drawImage(k, q, y * h + ky * par * 0.35, B + 1, Q); }
    c.globalAlpha = 1;
  }
  // Lyn langt borte: ett mykt glimt i skyene omtrent hvert åttende sekund, og av og til en stråle ned bak fjellene
  function lyn(c, b, h, tid, flekk) {
    const nr = Math.floor(tid / 8), u = tid - nr * 8 - 1 - 5 * tilf(nr + 50); if (u < 0 || u > 0.9) return;
    const s = Math.min(1, u / 0.06) * (1 - u / 0.9) ** 1.6, x = b * (0.12 + 0.6 * tilf(nr + 80)), y = h * 0.24, R = h * 0.42; c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.5 * s; c.drawImage(flekk("255 236 190"), x - 1.6 * R, y - 0.8 * R, 3.2 * R, 1.6 * R);
    if (tilf(nr + 120) > 0.35) { let a = x, q = y; const p = new Path2D(); p.moveTo(a, q); for (let i = 0; i < 13; i++) { a += (tilf(nr * 20 + i) - 0.5) * h * 0.055; q += h * 0.037; p.lineTo(a, q); if (i === 4 || i === 7) { p.lineTo(a + (tilf(nr + i) - 0.5) * h * 0.14, q + h * 0.08); p.moveTo(a, q); } } c.lineJoin = "round"; for (const [w, m] of [[0.009, 0.16], [0.0022, 0.8]]) { c.lineWidth = w * h; c.globalAlpha = m * s; c.strokeStyle = "#fff3cf"; c.stroke(p); } }
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  }
  // Regn i meter. Det skrår med vinden og faller rett ned der det er vindstille.
  function regn(c, tid, [x0, x1, y0, y1], vind) {
    const B = x1 - x0 + 40, H = y1 - y0 + 12, w = vind?.[0], s = w ? w.vx / 30 : 0, X = (x, y) => x - (w && y > w.y ? (y - w.y) * s : 0), pakk = (v, m) => ((v % m) + m) % m; c.beginPath();
    for (let i = 0; i < 170; i++) { const f = 34 + 12 * tilf(i + 11), y = y0 - 6 + pakk(tilf(i) * H * 7 - tid * f - y0, H), L = 2.2 + 2 * tilf(i + 23), skift = w && y > w.y ? (y - w.y) * s : 0, x = x0 - 20 + pakk(tilf(i + 400) * B * 5 - x0 - skift, B), dx = w && y > w.y ? -s * L : 0; c.moveTo(x, y); c.lineTo(x + dx, y + L); }
    c.strokeStyle = "rgb(255 240 195 / .26)"; c.lineWidth = 0.17; c.lineCap = "round"; c.stroke();
  }
  function himmel(P, b, h, flekk) {
    const k = lerret(b * 1.25, h), c = k.getContext("2d"), B = k.width, sky = tall(P.sky).join(" "), g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, P.topp); g.addColorStop(0.55, P.midt); g.addColorStop(1, P.bunn); c.fillStyle = g; c.fillRect(0, 0, B, h); c.globalCompositeOperation = "lighter";
    const klatt = (f, x, y, a, q, s) => { c.globalAlpha = s; c.drawImage(flekk(f), x - a, y - q, 2 * a, 2 * q); };
    for (const [x, y, r] of [[0.22, 0.25, 0.75], [0.72, 0.12, 0.6], [0.95, 0.5, 0.55]]) klatt(sky, x * B, y * h, r * h, r * h * 0.7, 0.24);
    if (P.rom) for (let i = 0; i < 26; i++) { const x = tilf(i + 1500), y = 0.86 - 0.7 * x + 0.34 * (tilf(i + 1530) - 0.5), a = h * (0.12 + 0.24 * tilf(i + 1560)); klatt(i % 2 ? sky : tall(P.taake).join(" "), x * B, y * h, a, a * 0.6, 0.085); }
    if (P.nordlys) nordlys(c, B, h);
    if (P.storm) { c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; return k; }
    // Melkeveien på skrå over himmelen
    const bane = (u) => [u * B, h * (0.74 - 0.66 * u + 0.06 * Math.sin(u * 7))], tett = (i) => (tilf(i) + tilf(i + 0.37) + tilf(i + 0.71) - 1.5) / 1.5;
    for (let i = 0; i < 90; i++) { const [x, y] = bane(tilf(i + 1)), s = tett(i + 40) * h * 0.13, a = h * (0.05 + 0.12 * tilf(i + 9)); klatt(i % 3 ? sky : "205 200 235", x + s * 0.5, y + s, a, a * 0.7, 0.05); }
    c.fillStyle = "#fff"; for (let i = 0; i < 1500; i++) { const i2 = i % 3, [x, y] = i2 ? bane(tilf(i + 3000)) : [tilf(i + 100) * B, tilf(i + 2000) * h], s = i2 ? tett(i + 5000) * h * 0.17 : 0, d = 0.5 + 0.9 * tilf(i + 7000) ** 5; c.globalAlpha = (0.15 + 0.6 * tilf(i + 900) ** 2) * (P.rom ? 0.9 : Math.max(0, 1 - (y + s) / (h * 0.85))); c.fillRect(x + s * 0.4, y + s, d, d); }
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#04060f"; for (let i = 0; i < 34; i++) { const [x, y] = bane(tilf(i + 610)), s = tett(i + 640) * h * 0.04, a = h * (0.03 + 0.07 * tilf(i + 670)); c.globalAlpha = 0.09; c.drawImage(flekk("4 6 15"), x - a * 1.5, y + s - a * 0.5, 3 * a, a); }
    c.globalAlpha = 1; if (P.belte) belte(c, B, h, P); if (P.sol) { c.globalCompositeOperation = "lighter"; const x = 0.2 * B, y = 0.27 * h; for (const [f, r, a] of [[P.sol, 0.7, 0.16], [P.sol, 0.36, 0.2], [P.sol, 0.17, 0.32], [P.sol, 0.085, 0.6], ["255 250 235", 0.05, 0.9], ["255 255 255", 0.034, 1], ["255 255 255", 0.022, 1]]) klatt(f, x, y, r * h, r * h, a); klatt(P.sol, x, y, 0.34 * h, 0.005 * h, 0.5); klatt(P.sol, x, y, 0.005 * h, 0.2 * h, 0.35); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
    return k;
  }
  // Asteroidebeltet langt borte: små, mørke steiner, så ingen tror de kan treffe dem
  function belte(c, B, h, P) {
    for (let i = 0; i < 150; i++) {
      const u = tilf(i + 4100), x = u * B, y = h * (0.92 - 0.42 * u + 0.22 * (tilf(i + 4200) + tilf(i + 4300) - 1)), s = h * (0.0012 + 0.0085 * tilf(i + 4400) ** 5), n = 8, g = c.createLinearGradient(x - s, y - s, x + s, y + s); g.addColorStop(0, bland(P.fjell[0], P.kant, 0.25)); g.addColorStop(0.55, P.fjell[1]); g.addColorStop(1, "#05070f");
      c.globalAlpha = 0.6; c.fillStyle = g; c.beginPath(); for (let j = 0; j < n; j++) { const a = (j / n) * TAU, r = s * (0.75 + 0.45 * tilf(i * 9 + j)); c.lineTo(x + 1.25 * r * Math.cos(a), y + 0.9 * r * Math.sin(a)); } c.fill();
    } c.globalAlpha = 1;
  }
  // Nordlys: grønne og fiolette gardiner, malt som smale striper
  function nordlys(c, B, h) {
    const s = lerret(1, 128), d = s.getContext("2d"), g = d.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "rgb(150 90 255 / 0)"); g.addColorStop(0.45, "rgb(120 130 255 / .3)"); g.addColorStop(0.82, "rgb(90 255 170 / .95)"); g.addColorStop(0.93, "rgb(170 255 210 / .8)"); g.addColorStop(1, "rgb(90 255 170 / 0)"); d.fillStyle = g; d.fillRect(0, 0, 1, 128);
    for (const [y, H, a, n] of [[0.3, 0.3, 0.2, 0], [0.42, 0.36, 0.34, 40], [0.56, 0.3, 0.2, 80]]) for (let x = 0; x < B; x += 2) { const q = x / h, b = y + 0.07 * Math.sin(q * 2.6 + n) + 0.035 * Math.sin(q * 6.7 + n * 2), l = (0.25 + 0.75 * stoy(q * 3 + n, 1.5, 255)) * (0.55 + 0.45 * stoy(q * 34 + n, 7.5, 255)), e = H * (0.6 + 0.6 * stoy(q * 8 + n, 3.5, 255)); c.globalAlpha = a * l; c.drawImage(s, x, (b - e) * h, 2, e * h); }
    c.globalAlpha = 1;
  }

  // ---------- Jorda ----------
  // Grove omriss av landene (lengde- og breddegrad). Kysten gjøres ujevn med støy.
  const LAND = [
    [[-17, 15], [-16, 24], [-9, 32], [-5, 36], [10, 37], [12, 33], [20, 31], [32, 31], [36, 24], [43, 12], [51, 12], [47, 4], [40, -4], [40, -15], [35, -22], [32, -29], [25, -34], [18, -34], [14, -22], [12, -14], [13, -6], [9, 2], [8, 5], [-3, 5], [-8, 4], [-13, 9]],
    [[43, -25], [46, -25], [50, -15], [47, -14], [43, -20]], [[35, 30], [43, 13], [52, 17], [59, 22], [56, 26], [48, 30], [40, 36]],
    [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [2, 51], [8, 54], [9, 57], [11, 56], [13, 54], [20, 55], [24, 59], [30, 60], [23, 61], [25, 65], [21, 65], [17, 61], [16, 56], [12, 56], [11, 59], [5, 59], [6, 63], [14, 68], [24, 71], [32, 70], [42, 67], [60, 70], [90, 76], [140, 73], [140, 40], [122, 30], [108, 20], [105, 9], [98, 14], [90, 22], [80, 14], [77, 8], [73, 18], [66, 25], [56, 27], [48, 31], [36, 36], [27, 37], [26, 41], [36, 42], [41, 42], [38, 46], [30, 46], [28, 42], [23, 38], [20, 40], [14, 45], [13, 43], [18, 40], [16, 38], [11, 43], [5, 43], [0, 39], [-3, 37]],
    [[-6, 50], [1, 51], [0, 54], [-3, 58], [-6, 57], [-3, 54]], [[-10, 52], [-6, 52], [-6, 55], [-9, 54]], [[-24, 64], [-14, 64], [-15, 66], [-23, 66]],
    [[-45, 60], [-22, 70], [-18, 80], [-60, 82], [-70, 76], [-54, 70], [-52, 64]], [[-35, -6], [-39, -16], [-48, -27], [-58, -38], [-70, -52], [-75, -45], [-71, -20], [-81, -5], [-77, 8], [-62, 10], [-50, 1]],
  ];
  let kloden = null;
  function jord() {
    if (kloden) return kloden;
    const N = 340, R = N / 2 - 1, k = lerret(N, N), c = k.getContext("2d"), bilde = c.createImageData(N, N), p = bilde.data, l0 = 14 * RAD, b0 = 24 * RAD, sb = Math.sin(b0), cb = Math.cos(b0);
    const rekt = LAND.map((q) => [Math.min(...q.map((a) => a[0])) - 3, Math.max(...q.map((a) => a[0])) + 3, Math.min(...q.map((a) => a[1])) - 3, Math.max(...q.map((a) => a[1])) + 3]);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i - N / 2 + 0.5) / R, v = -(j - N / 2 + 0.5) / R, d = u * u + v * v; if (d > 1.012) continue;
      const z = Math.sqrt(Math.max(0, 1 - d)), y = v * cb + z * sb, dyp = z * cb - v * sb, br = Math.asin(Math.max(-1, Math.min(1, y))) / RAD, le = (l0 + Math.atan2(u, dyp)) / RAD, n = fler(le / 9 + 60, br / 9 + 40, 4), n2 = fler(le / 4 + 20, br / 4 + 90, 3);
      const a = le + (n - 0.47) * 7, b = br + (n2 - 0.44) * 6, land = LAND.some((q, m) => a > rekt[m][0] && a < rekt[m][1] && b > rekt[m][2] && b < rekt[m][3] && D.inni(q, a, b)); let f;
      if (land) { const orken = Math.max(0, 1 - Math.abs(b - 24) / 12) * (a < 75 ? 1 : 0.3), sor = Math.max(0, 1 - Math.abs(b + 24) / 10) * 0.6, t = Math.min(1, 1.5 * Math.max(orken, sor)), is = br > 66 ? Math.min(1, (br - 66) / 8) : 0, m = 0.72 + 0.6 * n2; f = [62, 112, 58].map((q, w) => (q + ([206, 174, 116][w] - q) * t) * m); f = f.map((q, w) => q + ([235, 242, 250][w] - q) * is); if (a < -18 && a > -75 && b > 59) f = [232, 240, 250]; }
      else { const m = 0.75 + 0.5 * n; f = [16 * m, 66 * m, 142 * m]; if (br > 80 || br < -66) f = [225, 235, 246]; }
      const sk = Math.max(0, Math.min(1, (fler(le / 13 + 3 * n2 + 7, br / 7 + 2 * n + 17, 5) - 0.5) * 5.2)) * 0.85; f = f.map((q) => q + (250 - q) * sk);
      const l = u * -0.55 + v * 0.55 + z * 0.63, dag = Math.max(0, Math.min(1, (l + 0.06) * 1.5)), glans = land || sk > 0.4 ? 0 : 90 * Math.max(0, u * -0.34 + v * 0.34 + z * 0.88) ** 26, by = land && dag < 0.12 && stoy(le * 1.7, br * 1.7, 255) > 0.74 && br > 5 ? 1 - dag / 0.12 : 0, rand = (1 - z) ** 2.4 * (0.25 + dag) * 150;
      const w = (i + j * N) * 4; p[w] = f[0] * dag + 3 + glans + rand * 0.45 + 215 * by; p[w + 1] = f[1] * dag + 5 + glans + rand * 0.8 + 160 * by; p[w + 2] = f[2] * dag + 14 + glans + rand * 1.25 + 80 * by; p[w + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(d)) * R + 0.5));
    }
    c.putImageData(bilde, 0, 0); return (kloden = k);
  }

  // ---------- Romstasjonen, modulen og stasjonen i bane ----------
  // Bildene er i meter. Porten ligger i x = 0, og omrisset er det samme som skipet kan treffe (48 m opp og ned).
  const ting = {}, tegnet = (id, u, r, tegn) => { if (ting[id]) return ting[id]; const k = lerret((u[1] - u[0]) * r, (u[3] - u[2]) * r), c = k.getContext("2d"); c.setTransform(r, 0, 0, -r, -u[0] * r, u[3] * r); c.lineJoin = "round"; tegn(c); return (ting[id] = { k, u }); };
  const rute = (c, f, x, y, b, h, r = 0) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, b, h, r); c.fill(); };
  function sylinder(c, x, y, b, h, r, mork = "#39425f") { const g = c.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, "#c3cce2"); g.addColorStop(0.2, "#eef2fd"); g.addColorStop(0.5, "#9aa5c3"); g.addColorStop(1, mork); rute(c, g, x, y, b, h, r); }
  function celler(c, x, y, b, h, nx, ny) {   // solceller
    const g = c.createLinearGradient(x, y + h, x + b, y); g.addColorStop(0, "#4f86e0"); g.addColorStop(0.45, "#234a9c"); g.addColorStop(1, "#101f4c"); rute(c, g, x, y, b, h, 0.15); c.strokeStyle = "rgb(190 215 255 / .45)"; c.lineWidth = 0.09; c.beginPath(); for (let i = 0; i <= nx; i++) { c.moveTo(x + (b * i) / nx, y); c.lineTo(x + (b * i) / nx, y + h); } for (let i = 0; i <= ny; i++) { c.moveTo(x, y + (h * i) / ny); c.lineTo(x + b, y + (h * i) / ny); } c.stroke();
  }
  const romstasjon = () => tegnet("romstasjon", [-3, 62, -50, 50], 9, (c) => {
    c.save(); c.beginPath(); c.roundRect(0, -48, 60, 96, 6); c.clip(); c.fillStyle = "#6b7594"; c.fillRect(0, -50, 62, 100);
    const DEKK = [[33, 15], [16, 16.4], [-16.5, 32], [-33.4, 16.4], [-48, 14.1]];
    for (const [y, h] of DEKK) { sylinder(c, -2, y, 66, h, 0.6);
      for (let x = -1, i = 0; x < 62; i++) { const b = 4 + 6 * tilf(i + y), u = tilf(i * 3 + y * 2); c.fillStyle = u < 0.4 ? "rgb(20 28 60 / .09)" : u > 0.8 ? "rgb(255 255 255 / .1)" : "rgb(0 0 0 / 0)"; c.fillRect(x, y + (u < 0.6 ? 0 : h / 2), b, u < 0.25 ? h : h / 2); c.fillStyle = "rgb(16 22 48 / .32)"; c.fillRect(x, y, 0.16, h); c.fillRect(x, y + h * 0.5, b, 0.13); x += b; }
      c.fillStyle = "#1b2340"; c.fillRect(0, y - 0.7, 62, 0.8); c.fillStyle = "rgb(255 255 255 / .5)"; c.fillRect(0, y + h - 0.35, 62, 0.25);
    }
    for (const [y, n] of [[39.4, 1], [22.6, 2], [-26.8, 3], [-41.8, 4]]) {   // vindusrekker
      rute(c, "#10172e", 6, y - 1.6, 50, 4.2, 1.2); rute(c, "rgb(255 255 255 / .25)", 6.6, y - 1.9, 49, 0.3);
      for (let i = 0; i < 11; i++) { const x = 8 + i * 4.3, paa = tilf(i * 7 + n * 13) > 0.3; if (paa) { const g = c.createRadialGradient(x + 1.2, y + 0.5, 0, x + 1.2, y + 0.5, 4); g.addColorStop(0, "rgb(255 205 120 / .5)"); g.addColorStop(1, "rgb(255 190 90 / 0)"); c.fillStyle = g; c.fillRect(x - 3, y - 3.5, 8.4, 8); } rute(c, paa ? "#ffe3a0" : "#2a3556", x, y - 0.7, 2.4, 2.3, 0.4); if (paa && tilf(i + n * 31) > 0.6) { c.fillStyle = "#6b4a22"; c.beginPath(); c.arc(x + 1.2, y + 0.4, 0.42, 0, TAU); c.fill(); c.fillRect(x + 0.7, y - 0.7, 1, 0.8); } }
    }
    for (const x of [33, 45]) { rute(c, "#d7deee", x, -13.4, 10, 5.6, 0.4); c.fillStyle = "rgb(50 60 95 / .5)"; for (let i = 0; i < 9; i++) c.fillRect(x + 0.7 + i, -13, 0.4, 4.8); }   // radiatorer
    celler(c, 20, 7.6, 34, 5.4, 12, 2); rute(c, "#c98a2e", 18, -12.6, 10, 4.2, 0.4); c.fillStyle = "rgb(255 240 180 / .5)"; for (let i = 0; i < 6; i++) c.fillRect(18.4 + i * 1.6, -12.2 + 2.6 * tilf(i), 1.2, 0.5);
    c.fillStyle = "#ff7a3d"; c.fillRect(0, 31.2, 62, 0.9); c.fillRect(0, -32.6, 62, 0.9);
    // Porten: et mørkt rom med lysende rammer innover, i ei stripete ramme
    rute(c, "#2a3354", -1, -8.4, 17, 16.8, 1.4); c.save(); c.beginPath(); c.roundRect(-1, -7.6, 16, 15.2, 1); c.clip(); c.fillStyle = "#ffcd5a"; c.fillRect(-1, -8, 17, 16); c.fillStyle = "#171c30"; for (let i = -8; i < 14; i += 2) { c.beginPath(); c.moveTo(i, -8); c.lineTo(i + 1, -8); c.lineTo(i + 9, 8); c.lineTo(i + 8, 8); c.fill(); } c.restore();
    const g = c.createLinearGradient(0, 0, 13, 0); g.addColorStop(0, "#060a18"); g.addColorStop(1, "#22305a"); rute(c, g, -1, -5.2, 14, 10.4, 0.8); c.strokeStyle = "rgb(120 200 255 / .55)"; for (const [x, w] of [[3.4, 0.35], [6.8, 0.28], [10, 0.2]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, -5.1); c.lineTo(x, 5.1); c.stroke(); } rute(c, "#7fd4ff", 12.2, -3.2, 0.5, 6.4, 0.2);
    // Lys fra sola øverst til venstre og skygge nederst til høyre
    const l = c.createLinearGradient(0, 48, 50, -48); l.addColorStop(0, "rgb(255 255 255 / .16)"); l.addColorStop(0.35, "rgb(10 16 44 / .1)"); l.addColorStop(1, "rgb(6 10 32 / .66)"); c.fillStyle = l; c.fillRect(0, -50, 62, 100); c.restore();
    c.strokeStyle = "#0d1430"; c.lineWidth = 0.4; c.beginPath(); c.roundRect(0, -48, 60, 96, 6); c.stroke(); c.strokeStyle = "rgb(240 246 255 / .75)"; c.lineWidth = 0.35; c.beginPath(); c.moveTo(0.4, -40); c.lineTo(0.4, -8.6); c.moveTo(0.4, 8.6); c.lineTo(0.4, 42); c.quadraticCurveTo(0.4, 47.6, 6, 47.6); c.lineTo(62, 47.6); c.stroke();
  });
  const modul = () => tegnet("modul", [-10.5, 10.5, -5, 5], 14, (c) => {
    const L = D.MODUL; for (const x of [-L, L - 1.6]) { sylinder(c, x, -2.4, 1.6, 4.8, 0.3, "#20283f"); rute(c, "#0d1430", x + (x < 0 ? 0 : 1.3), -1.7, 0.3, 3.4); }
    sylinder(c, -L + 1, -4.2, 2 * L - 2, 8.4, 1.6); c.save(); c.beginPath(); c.roundRect(-L + 1, -4.2, 2 * L - 2, 8.4, 1.6); c.clip(); c.fillStyle = "rgb(16 22 48 / .3)"; for (const x of [-7.4, -3.6, 3.6, 7.4]) c.fillRect(x, -4.2, 0.14, 8.4); c.fillRect(-9, -1.7, 18, 0.12);
    for (const x of [-6.4, 5]) { const g = c.createLinearGradient(0, 4.2, 0, -4.2); g.addColorStop(0, "#ffb27a"); g.addColorStop(0.3, "#ff7a3d"); g.addColorStop(1, "#6e2a12"); c.fillStyle = g; c.fillRect(x, -4.2, 1.4, 8.4); } celler(c, -3.2, -3.9, 6.4, 2, 8, 2); c.restore();
    for (const x of [-2.4, 0, 2.4]) { c.fillStyle = "#1a2342"; c.beginPath(); c.arc(x, 1, 1, 0, TAU); c.fill(); const g = c.createRadialGradient(x - 0.3, 1.3, 0, x, 1, 0.75); g.addColorStop(0, "#d6f4ff"); g.addColorStop(1, "#2f8fd0"); c.fillStyle = g; c.beginPath(); c.arc(x, 1, 0.75, 0, TAU); c.fill(); }
    strek(c, "#dfe6fa", 0.14, [-4, 4.2], [-4, 4.7], [4, 4.7], [4, 4.2]); c.strokeStyle = "#0d1430"; c.lineWidth = 0.22; c.beginPath(); c.roundRect(-L + 1, -4.2, 2 * L - 2, 8.4, 1.6); c.stroke();
  });
  const banestasjon = () => tegnet("banestasjon", [-9, 9, -3.4, 4], 16, (c) => {
    rute(c, "#8c97b8", -8.4, -0.18, 16.8, 0.36); for (const x of [-8.3, 2.9]) { celler(c, x, 0.25, 5.4, 1.55, 6, 2); celler(c, x, -1.8, 5.4, 1.55, 6, 2); }
    sylinder(c, -2.4, -1.8, 4.8, 3.6, 0.9); rute(c, "#c98a2e", -2.1, -1.4, 0.8, 2.8, 0.1); c.fillStyle = "#ffe3a0"; for (const x of [-0.8, 0.3, 1.4]) c.fillRect(x, 0.1, 0.6, 0.6); rute(c, "#525c7c", -0.8, -2.7, 1.6, 1, 0.2); strek(c, "#dfe6fa", 0.16, [0.6, 1.8], [0.6, 2.7]); c.fillStyle = "#eef2ff"; c.beginPath(); c.moveTo(-0.7, 3.4); c.quadraticCurveTo(0.5, 1.9, 1.9, 3.1); c.closePath(); c.fill(); c.strokeStyle = "#0d1430"; c.lineWidth = 0.16; c.beginPath(); c.roundRect(-2.4, -1.8, 4.8, 3.6, 0.9); c.stroke();
  });

  // ---------- Ting på bakken ----------
  // Alt er lavere enn 6 m og står langt fra landingsplassen. c har origo på bakken, i meter og med y oppover.
  const strek = (c, f, b, ...p) => { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  function flagg(c) {   // stivt i vakuum, med stang langs overkanten
    strek(c, "#c9d2ea", 0.16, [0, -0.3], [0, 5.4]); strek(c, "#c9d2ea", 0.1, [0, 5.3], [3.4, 5.3]);
    for (const [f, a, b, m, h] of [["#c8323e", 0, 3, 3.4, 2.25], ["#f2f4fa", 0.9, 3, 0.75, 2.25], ["#f2f4fa", 0, 3.75, 3.4, 0.75], ["#23346e", 1.08, 3, 0.38, 2.25], ["#23346e", 0, 3.94, 3.4, 0.38]]) { c.fillStyle = f; c.fillRect(a, b, m, h); }
    c.fillStyle = "rgb(0 0 20 / .16)"; for (const x of [0.5, 1.7, 2.7]) c.fillRect(x, 3, 0.35, 2.25);
  }
  function kjoretoy(c, tid) {   // månebil med parabol
    for (const x of [-2.1, 0, 2.1]) { c.fillStyle = "#161c33"; c.beginPath(); c.arc(x, 0.7, 0.8, 0, TAU); c.fill(); c.lineWidth = 0.14; c.strokeStyle = "#8c97b8"; c.beginPath(); c.arc(x, 0.7, 0.55, 0, TAU); c.stroke(); }
    const g = c.createLinearGradient(-3, 2.2, 3, 1); g.addColorStop(0, "#eef2ff"); g.addColorStop(1, "#6b7596"); c.fillStyle = g; c.beginPath(); c.roundRect(-3, 1.3, 6, 0.9, 0.3); c.fill(); c.fillStyle = "#d8a441"; c.fillRect(-2.6, 2.2, 1.7, 0.9); c.fillStyle = "#2b5fa8"; c.fillRect(0.9, 2.2, 1.5, 0.35);
    strek(c, "#c9d2ea", 0.13, [0.2, 2.2], [0.2, 4]); c.fillStyle = "#dfe6fa"; c.beginPath(); c.moveTo(-0.9, 4.9); c.quadraticCurveTo(-0.5, 3.5, 1.1, 3.9); c.closePath(); c.fill(); strek(c, "#8c97b8", 0.08, [0, 4.2], [-0.4, 5]);
    c.globalAlpha = Math.sin(tid * 3) > 0.6 ? 1 : 0.25; c.fillStyle = "#ff6b5e"; c.beginPath(); c.arc(2.7, 2.4, 0.2, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  function kasser(c) { for (const [x, y, b, f] of [[-1.4, 0, 1.6, "#a9813c"], [0.4, 0, 1.4, "#6f7b9c"], [-0.8, 1.3, 1.1, "#8791b0"]]) { c.fillStyle = f; c.fillRect(x, y - 0.1, b, 1.3); c.fillStyle = "rgb(255 255 255 / .25)"; c.fillRect(x, y + 1, b, 0.2); c.fillStyle = "rgb(0 0 0 / .3)"; c.fillRect(x + b * 0.7, y - 0.1, b * 0.3, 1.3); } }
  // En rund stein med lysside og skyggeside. s er størrelsen, og nr gir formen.
  function stein(c, P, s, nr) {
    const p = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.12 - (1.24 * i) / 8), r = 0.85 + 0.3 * tilf(nr * 9 + i); return [1.6 * r * Math.cos(a), 1.25 * r * Math.sin(a) + 0.1]; });
    c.save(); c.scale(s, s); c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); const g = c.createLinearGradient(-1.3, 1.3, 1.2, -0.3); g.addColorStop(0, bland(P.fjell[0], P.kant, 0.85)); g.addColorStop(0.45, P.fjell[0]); g.addColorStop(1, bland(P.fjell[0], P.fjell[1], 0.8)); c.fillStyle = g; c.fill();
    c.strokeStyle = P.kant + "b0"; c.lineWidth = 0.16; c.lineJoin = "round"; c.beginPath(); p.slice(0, 6).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.restore();
  }
  // Vindpose: henger rett ned når det er vindstille, og står rett ut når det blåser (v er farten til vinden)
  const pose = (v) => (c, tid) => {
    strek(c, "#d9dfef", 0.22, [0, -0.5], [0, 5.6]); c.save(); c.translate(0, 5.4); c.rotate(v ? Math.PI + 0.1 * Math.sin(tid * 5) + 0.12 : -Math.PI / 2 + 0.05 * Math.sin(tid * 1.2)); let u = 0;
    for (let i = 0; i < 5; i++) { const a = 0.75 - 0.09 * i, d = a - 0.09, y = v ? 0.12 * Math.sin(tid * 9 - i) * i * 0.4 : 0; c.fillStyle = i % 2 ? "#f6f1e6" : "#ff7a3d"; c.beginPath(); c.moveTo(u, -a + y); c.lineTo(u + 0.85, -d + y); c.lineTo(u + 0.85, d + y); c.lineTo(u, a + y); c.fill(); u += 0.83; } c.restore();
  };
  function vaerstasjon(c, tid) {
    for (const x of [-1.5, 1.5]) strek(c, "#aab4cf", 0.16, [x, -0.4], [0, 2.6]); strek(c, "#d9dfef", 0.2, [0, 0], [0, 5.2]); c.fillStyle = "#eef2ff"; c.fillRect(-0.8, 1.8, 1.6, 1.3); c.fillStyle = "#8c97b8"; for (const y of [2, 2.35, 2.7]) c.fillRect(-0.7, y, 1.4, 0.12);
    for (let i = 0; i < 3; i++) { const x = 1.1 * Math.cos(tid * 1.4 + (i * TAU) / 3); strek(c, "#d9dfef", 0.1, [0, 5.2], [x, 5.2]); c.fillStyle = "#ff7a3d"; c.beginPath(); c.arc(x, 5.2, 0.28, 0, TAU); c.fill(); }
    c.fillStyle = "#23407e"; c.beginPath(); c.moveTo(0.8, 3.3); c.lineTo(2.6, 3.9); c.lineTo(2.6, 3.65); c.lineTo(0.8, 3.05); c.fill();
  }
  function mast(c, tid) {   // feltmast med isolatorer og ei lysende kule
    rute(c, "#22413a", -1.4, -0.6, 2.8, 1.5, 0.2); rute(c, "#6f8a84", -0.28, 0.6, 0.56, 3.6); c.fillStyle = "#c07a52"; for (const y of [1.3, 2.1, 2.9]) c.fillRect(-0.8, y, 1.6, 0.36);
    const g = c.createRadialGradient(0, 4.7, 0, 0, 4.7, 3.4), a = 0.45 + 0.12 * Math.sin(tid * 2.2); g.addColorStop(0, `rgb(140 255 205 / ${a})`); g.addColorStop(1, "rgb(140 255 205 / 0)"); c.fillStyle = g; c.fillRect(-3.4, 1.3, 6.8, 6.8); c.fillStyle = "#dffff0"; c.beginPath(); c.arc(0, 4.7, 0.75, 0, TAU); c.fill();
  }
  const TING = { ekstra2: [[-98, mast], [-58, mast], [58, mast], [100, mast]],  ned: [[-43, flagg], [75, kjoretoy], [38, kasser]], fjell: [[-14, flagg], [150, kjoretoy]], sjakt: [[148, kjoretoy]], ekstra1: [[-46, flagg], [116, kjoretoy]], storm1: [[-42, vaerstasjon], [41, pose(0)]], storm2: [[-58, pose(-11)], [175, pose(0)]] };
  const paaBakken = (b) => (TING[grunnbrett(b)] || []).map(([x, tegn]) => ({ x, y: Y(b.terreng, x), v: [vaerstasjon].includes(tegn) || tegn.length > 1 && tegn !== kjoretoy ? 0 : Math.atan2(Y(b.terreng, x + 2) - Y(b.terreng, x - 2), 4), tegn }));

  // Bildene som er laget i Blender (bygg/blender/spill_bilder.py). Gir null til bildet er hentet, og et brett som bruker det, tegner noe enklere så lenge.
  const fotoer = {};
  function foto(id) { let f = fotoer[id]; if (!f) { f = fotoer[id] = new Image(); f.decoding = "async"; f.onload = () => window.DRAAPE_LANDSKAP.vedFoto?.(); f.src = `${rot}film/spill/${id}.webp`; } return f.complete && f.naturalWidth ? f : null; }

  window.DRAAPE_LANDSKAP = { foto, flis, rekker, brett, himmel, jord, paaBakken, stein, skyer, lyn, regn, romstasjon, modul, banestasjon, klode };
})();
