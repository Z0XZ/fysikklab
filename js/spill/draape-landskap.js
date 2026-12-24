// Siste dråpe: landskapet. Himmel, jordklode, fjell og bergvegger males én gang per brett på egne lerreter, og draape-tegning.js bruker bildene om igjen i hvert bilde.
// Alt her er pynt: Ingenting leses av fysikken, og fjellkanten som skipet kan treffe, tegnes fortsatt av draape-tegning.js.
//
// En palett får landskapet ved å ha maalt: true. storm: true gir skyer i stedet for stjerner, lagdelt: true gir lag i berget, og malm: true gir malmårer.
// lagdelt og malm har ingen kratere. Ting som står på bakken, ligger i TING nederst (x i meter, høyden finnes av seg selv), og det som henger på
// bergveggen bak, ligger i VEGG. Begge gjelder også når ukens oppdrag eller en regneprøve bruker det samme terrenget.
// Sola står oppe til venstre på alle bildene.
(function () {
  "use strict";
  const D = window.DRAAPE, TAU = Math.PI * 2, RAD = Math.PI / 180;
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
    if (o.malm) for (const [x, y, s] of o.malm) aare(c, x, y, s);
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
  function aare(c, x, y, s) {
    const v = tilf(x) * TAU, blaa = tilf(y + 3) < 0.3, f = blaa ? ["#1c5a78", "#58c4ea", "#d4f6ff"] : ["#7a4a12", "#e0a030", "#fff0b0"], g = c.createRadialGradient(x, y, 0, x, y, s * 1.9); g.addColorStop(0, f[1] + "40"); g.addColorStop(1, f[1] + "00"); c.fillStyle = g; c.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s);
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
    const f = b.felt, u = [f[0] - 115, f[1] + 115, f[2] - 26, f[3] + 45], B = u[1] - u[0], H = u[3] - u[2], r = Math.min(8, Math.sqrt(4.6e6 / (B * H))), k = lerret(B * r, H * r), hule = !!b.bakvegg, kr = [];
    for (let i = 0; i < 90 && kr.length < 26; i++) {   // kratere et stykke inne i fjellet
      const x = u[0] + B * tilf(i + 31), y = u[2] + H * tilf(i + 77), s = 2 + 6 * tilf(i + 5) ** 2, inni = (a, c) => b.terreng.some((p) => D.inni(p, a, c));
      if ([[0, 0], [-1.5, 0], [1.5, 0], [0, 1.2], [0, -1.2]].every(([a, c]) => inni(x + a * s, y + c * s)) && kr.every(([a, c, q]) => Math.hypot(a - x, c - y) > 1.6 * (q + s))) kr.push([x, y, s]);
    }
    const topp = Math.min(f[3], hule ? 110 : 75);
    mal(k, stier, u, r, { topp, bunn: u[2], farger: [[0, bland(P.fjell[0], P.kant, 0.08)], [0.55, bland(P.fjell[0], P.fjell[1], 0.55)], [1, P.fjell[1]]], fliser: [[88, 0.55, 30], [27, 0.32, 210]], kratere: P.lagdelt || P.malm ? [] : kr, malm: P.malm && kr, lag: P.lagdelt || P.malm, lys: P.kant,
      kant: [["rgb(0 0 0 / .55)", -7, 5, 14], [P.kant + "70", 4, 4.5, 11], [P.kant + "90", 1.2, 1.4, 2.4], [P.kant + "55", 0, 0, 1.6]] });
    let vegg = null;
    if (bakvegg) {   // bergveggen bak hulrommet, med skygge fra fjellet foran
      const q = r * 0.6, v = lerret(B * q, H * q), c = mal(v, [bakvegg], u, q, { topp: f[3], bunn: f[2], farger: [[0, bland(P.vegg[0], P.kant, 0.1)], [1, P.vegg[1]]], fliser: [[120, 0.5, 300], [44, 0.35, 77]], lys: P.kant, kant: [[P.kant + "38", 0, 0, 3]] });
      c.globalCompositeOperation = "source-atop"; c.setTransform(q, 0, 0, -q, -u[0] * q, u[3] * q); VEGG[grunnbrett(b)]?.(c);
      c.shadowColor = "rgb(0 0 0 / .85)"; c.shadowBlur = 13 * q; c.shadowOffsetX = 5 * q; c.shadowOffsetY = 6 * q; c.fillStyle = "#000"; for (const p of stier) c.fill(p); vegg = v;
    }
    return { fjell: k, vegg, utsnitt: u };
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
  const VEGG = { sjakt: stillas, gruve1: sjaktvegg, gruve2: hallvegg };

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
    if (P.storm) { c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; return k; }
    // Melkeveien på skrå over himmelen
    const bane = (u) => [u * B, h * (0.74 - 0.66 * u + 0.06 * Math.sin(u * 7))], tett = (i) => (tilf(i) + tilf(i + 0.37) + tilf(i + 0.71) - 1.5) / 1.5;
    for (let i = 0; i < 90; i++) { const [x, y] = bane(tilf(i + 1)), s = tett(i + 40) * h * 0.13, a = h * (0.05 + 0.12 * tilf(i + 9)); klatt(i % 3 ? sky : "205 200 235", x + s * 0.5, y + s, a, a * 0.7, 0.05); }
    c.fillStyle = "#fff"; for (let i = 0; i < 1500; i++) { const i2 = i % 3, [x, y] = i2 ? bane(tilf(i + 3000)) : [tilf(i + 100) * B, tilf(i + 2000) * h], s = i2 ? tett(i + 5000) * h * 0.17 : 0, d = 0.5 + 0.9 * tilf(i + 7000) ** 5; c.globalAlpha = (0.15 + 0.6 * tilf(i + 900) ** 2) * Math.max(0, 1 - (y + s) / (h * 0.85)); c.fillRect(x + s * 0.4, y + s, d, d); }
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#04060f"; for (let i = 0; i < 34; i++) { const [x, y] = bane(tilf(i + 610)), s = tett(i + 640) * h * 0.04, a = h * (0.03 + 0.07 * tilf(i + 670)); c.globalAlpha = 0.09; c.drawImage(flekk("4 6 15"), x - a * 1.5, y + s - a * 0.5, 3 * a, a); }
    c.globalAlpha = 1; return k;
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
  const TING = { ned: [[-43, flagg], [75, kjoretoy], [38, kasser]], fjell: [[-14, flagg], [150, kjoretoy]], sjakt: [[148, kjoretoy]], ekstra1: [[-46, flagg], [116, kjoretoy]], storm1: [[-42, vaerstasjon], [41, pose(0)]], storm2: [[-58, pose(-11)], [175, pose(0)]] };
  const paaBakken = (b) => (TING[grunnbrett(b)] || []).map(([x, tegn]) => ({ x, y: Y(b.terreng, x), v: [vaerstasjon].includes(tegn) || tegn.length > 1 && tegn !== kjoretoy ? 0 : Math.atan2(Y(b.terreng, x + 2) - Y(b.terreng, x - 2), 4), tegn }));

  window.DRAAPE_LANDSKAP = { rekker, brett, himmel, jord, paaBakken, stein, skyer, lyn, regn };
})();
