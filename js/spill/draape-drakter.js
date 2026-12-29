// Siste dråpe: draktene, som åpnes av gullringer (DRAKTER i draape-lager.js). En ny drakt er én linje der og én funksjon her.
// skrog(k) tegnes inne i skroget, bak(k) bak skipet og foran(k) oppå alt. Mål i meter med y oppover: Skroget går fra y = −1,9 til 4, er rundt 5 m bredt på det
// bredeste, og vinduet har sentrum i (0, 1,5) og radius 1,28. k: { c (lerretet), tid, flekk (myk lysflekk), rolig }.
(function () {
  "use strict";
  const TAU = Math.PI * 2, tilf = (n) => { const x = Math.sin(n * 91.7 + 2.3) * 24634.63; return x - Math.floor(x); };
  const fyll = (c, ...f) => { const g = c.createLinearGradient(-2, 4, 2, -1.9); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); c.fillStyle = g; c.fillRect(-3.2, -2.2, 6.4, 6.6); };
  const linje = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const glo = (k, f, x, y, r, a = 1) => { const { c } = k; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = a; c.drawImage(k.flekk(f), x - r, y - r, 2 * r, 2 * r); c.restore(); };
  const stjerner = (k, n, a = 1) => { for (let i = 0; i < n; i++) { k.c.globalAlpha = a * (0.45 + 0.55 * Math.sin(k.tid * (1 + 2 * tilf(i + 8)) + i)) ** 2; k.c.fillStyle = "#fff"; k.c.beginPath(); k.c.arc(-2.5 + 5 * tilf(i), -1.9 + 5.9 * tilf(i + 60), 0.03 + 0.06 * tilf(i + 30) ** 2, 0, TAU); k.c.fill(); } k.c.globalAlpha = 1; };

  const DRAKTER = {
    // Som skroget til Sørlys: varm bronse, solceller og sørlyset som bølger i rødt, rosa og gult
    sorlys: { flamme: ["255 90 120", "255 70 110", "255 170 90", "255 244 214"], bak(k) { glo(k, "255 80 130", -0.6, 0.6, 5.6, 0.34 + 0.08 * Math.sin(k.tid * 1.7)); glo(k, "255 180 70", 0.9, 2, 4.4, 0.24); }, skrog(k) {
      const { c } = k; fyll(c, "#d8bfa6", "#8d6c5a", "#3a2530"); c.save(); c.globalCompositeOperation = "lighter";
      for (const [y, f, h] of [[-0.35, "255 70 80", 0.95], [-0.95, "255 60 160", 0.85], [-1.5, "255 190 70", 0.7]]) for (let x = -3; x < 3; x += 0.14) { const b = y + 0.22 * Math.sin(x * 2.1 + k.tid * 1.3 + y * 4), a = 0.35 + 0.5 * tilf(Math.round(x * 7) + 200) * (0.7 + 0.3 * Math.sin(k.tid * 2 + x * 3)), g = c.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, `rgb(${f} / ${a})`); g.addColorStop(1, `rgb(${f} / 0)`); c.fillStyle = g; c.fillRect(x, b, 0.15, h); }
      c.restore(); c.fillStyle = "rgb(40 14 20 / .4)"; for (const y of [0.08, 3]) c.fillRect(-3, y, 6, 0.09); c.fillStyle = "#ffd98a"; for (const x of [-1.72, 1.72]) for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + (x < 0 ? 0.13 : -0.13) * i, 0.75 + i * 0.62, 0.13, 0, TAU); c.fill(); }
    } },
    // Frostmånen: gul svovelis med blå metan i sprekkene, og krystaller som blinker
    svovel: { flamme: ["120 190 255", "80 140 255", "170 220 255", "255 255 235"], bak(k) { glo(k, "255 235 120", 0, 1.6, 5, 0.3 + 0.06 * Math.sin(k.tid * 1.5)); glo(k, "80 150 255", 0, -1, 4.4, 0.32); }, skrog(k) {
      const { c, tid } = k; fyll(c, "#fffde0", "#e8d673", "#8a7426"); c.lineJoin = "round";
      for (let i = 0; i < 26; i++) { const x = -2.7 + 5.4 * tilf(i + 300), y = -1.9 + 5.8 * tilf(i + 340), r = 0.25 + 0.5 * tilf(i + 380), v = tilf(i + 420) * TAU, n = 5 + (i % 2); c.beginPath(); for (let j = 0; j < n; j++) c.lineTo(x + r * Math.cos(v + (j * TAU) / n), y + r * (0.7 + 0.3 * tilf(i + j)) * Math.sin(v + (j * TAU) / n)); c.closePath(); c.fillStyle = `rgb(255 255 ${Math.round(170 + 80 * tilf(i))} / ${0.12 + 0.25 * (0.5 + 0.5 * Math.sin(tid * 1.6 + i * 1.9)) ** 3})`; c.fill(); c.strokeStyle = "rgb(120 96 20 / .28)"; c.lineWidth = 0.04; c.stroke(); }
      const p = 0.75 + 0.25 * Math.sin(tid * 1.8); c.save(); c.globalCompositeOperation = "source-over"; for (const [b, f] of [[0.3, `rgb(40 110 230 / ${0.35 * p})`], [0.13, "rgb(50 120 235 / .9)"], [0.05, "#dff0ff"]]) { c.strokeStyle = f; c.lineWidth = b; for (const q of [[[-2.6, 0.5], [-1.7, 0.1], [-1.1, -0.6], [-0.2, -0.5], [0.4, -1.2], [0.3, -2]], [[2.6, 0.9], [1.8, 0.2], [1.2, -0.3], [0.4, -1.2]], [[-1.1, -0.6], [-1.3, -1.4], [-1.9, -1.9]], [[-1, 4], [-0.5, 3.3], [0.4, 3.1], [1.1, 2.5]]]) linje(c, q); } c.restore();
    } },
    // Til den som har laget et beryktet brett: svart skinn med sømmer, rødt skjerf med prikker og grønt giftlys fra motoren
    lovlos: { flamme: ["120 255 80", "70 220 40", "190 255 120", "250 255 225"], bak(k) { glo(k, "255 50 60", 0, 0.8, 5, 0.3 + 0.07 * Math.sin(k.tid * 2.3)); }, skrog(k) {
      const { c } = k; fyll(c, "#4a4d5e", "#22232e", "#0a0a10"); c.lineWidth = 0.05; c.strokeStyle = "rgb(215 205 190 / .75)"; for (const x of [-1.62, 1.62]) { linje(c, [[x, 0.4], [x * 0.82, 3.1]]); for (let i = 0; i < 6; i++) { const y = 0.6 + i * 0.42, m = x * (1 - 0.18 * ((y - 0.4) / 2.7)); linje(c, [[m - 0.12, y - 0.05], [m + 0.12, y + 0.05]]); } }
      c.fillStyle = "#b3172a"; c.beginPath(); c.moveTo(-3, 0.35); c.quadraticCurveTo(0, -0.35, 3, 0.35); c.lineTo(3, -0.5); c.lineTo(0, -1.75); c.lineTo(-3, -0.5); c.fill(); c.strokeStyle = "rgb(60 0 10 / .55)"; c.lineWidth = 0.07; for (const x of [-1.5, -0.6, 0.6, 1.5]) linje(c, [[x, 0.02], [x * 0.35, -1.45]]);
      c.fillStyle = "#ffe9e0"; for (const [x, y] of [[-2, -0.1], [-1.05, -0.3], [0, -0.35], [1.05, -0.3], [2, -0.1], [-0.95, -0.85], [0, -0.9], [0.95, -0.85], [0, -1.4]]) { c.beginPath(); c.arc(x, y, 0.09, 0, TAU); c.fill(); }
    } },
    tavla: { skrog({ c }) {
      fyll(c, "#3f7a5c", "#24523d", "#14352a"); c.fillStyle = "rgb(255 255 255 / .05)"; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-1.5 + 3 * tilf(i), -1.4 + 5 * tilf(i + 9), 1.3, 0.22, 0.5, 0, TAU); c.fill(); }
      c.save(); c.scale(1, -1); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f4f1e4"; for (const [t, x, y, s, v] of [["F = ma", 0, 0.32, 0.72, -0.06], ["E = mc²", 0, 1.25, 0.6, 0.04], ["½mv²", 0, -3.1, 0.38, 0]]) { c.save(); c.translate(x, y); c.rotate(v); c.font = `italic 700 ${s}px "Chalkboard SE", "Segoe Print", cursive`; c.fillText(t, 0, 0); c.restore(); } c.restore();
    } },
    frost: { skrog(k) {
      const { c } = k; fyll(c, "#f4fdff", "#a9def5", "#3f86b8"); c.lineCap = "round"; c.lineWidth = 0.075; c.strokeStyle = "rgb(255 255 255 / .92)";
      for (const [x, y, r, v] of [[-1.35, -0.75, 0.75, 0.1], [1.35, -0.95, 0.85, 0.4], [0.05, 3.2, 0.42, 0], [-1.75, 0.75, 0.4, 0.3], [0, -0.35, 0.36, 0.2]]) for (let i = 0; i < 6; i++) { c.save(); c.translate(x, y); c.rotate(v + (i * TAU) / 6); linje(c, [[0, 0], [0, r]]); for (const q of [0.45, 0.72]) linje(c, [[-0.22 * r, (q + 0.2) * r], [0, q * r], [0.22 * r, (q + 0.2) * r]]); c.restore(); }
      const x = ((k.tid * 1.4) % 9) - 4.5; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(x - 0.7, 0, x + 0.7, 0.5); g.addColorStop(0, "rgb(255 255 255 / 0)"); g.addColorStop(0.5, "rgb(255 255 255 / .5)"); g.addColorStop(1, "rgb(255 255 255 / 0)"); c.fillStyle = g; c.fillRect(-3, -2, 6, 6.2); c.restore();
    }, foran({ c }) { c.fillStyle = "#e6f8ff"; c.strokeStyle = "#6fb4d8"; c.lineWidth = 0.05; for (let i = 0; i < 7; i++) { const x = -1.75 + i * 0.58, l = 0.35 + 0.5 * tilf(i + 3); c.beginPath(); c.moveTo(x - 0.16, -1.85); c.lineTo(x + 0.16, -1.85); c.lineTo(x, -1.85 - l); c.closePath(); c.fill(); c.stroke(); } } },
    lava: { skrog(k) {
      const { c, tid } = k; fyll(c, "#4b3733", "#261a1b", "#120b0e"); c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = "round"; const puls = 0.75 + 0.25 * Math.sin(tid * 2.2);
      const sprekk = Array.from({ length: 7 }, (_, i) => { let x = -2.2 + 4.4 * tilf(i + 20), y = -2; const p = [[x, y]]; for (let j = 0; j < 9; j++) { x += (tilf(i * 11 + j) - 0.5) * 1.15; y += 0.35 + 0.5 * tilf(i * 7 + j + 90); p.push([x, y]); } return p; });
      for (const [b, f] of [[0.42, "rgb(255 60 10 / .28)"], [0.2, "rgb(255 120 20 / .75)"], [0.07, "rgb(255 235 150 / .95)"]]) { c.lineWidth = b * puls; c.strokeStyle = f; for (const p of sprekk) linje(c, p); } c.restore();
      for (let i = 0; i < 7; i++) { const u = (tid * (0.25 + 0.2 * tilf(i)) + tilf(i + 5)) % 1; glo(k, "255 130 40", -2 + 4 * tilf(i + 50), -1.9 + 5 * u, 0.32, 1 - u); }
    }, bak(k) { glo(k, "255 90 30", 0, 0.8, 5.2, 0.35 + 0.1 * Math.sin(k.tid * 2.2)); } },
    krets: { skrog(k) {
      const { c, tid } = k; fyll(c, "#0f5a48", "#0a3a34", "#06211f"); const baner = [[[-2.4, -1.3], [-1.2, -1.3], [-0.7, -0.8], [-0.7, 0.2]], [[2.4, -1], [1.4, -1], [0.8, -0.4], [0.8, 0.2]], [[-2.4, -0.3], [-1.6, -0.3], [-1.6, 1.4], [-1.1, 2.4], [-0.3, 3.2], [-0.3, 4]], [[2.4, 0.1], [1.7, 0.1], [1.7, 1.6], [1, 2.6], [0.35, 3.1], [0.35, 4]], [[0, -2], [0, -0.75]], [[-1.7, -2], [-1.7, -1.75], [1.5, -1.75], [1.5, -1.35], [2.4, -1.35]]];
      c.lineWidth = 0.1; c.strokeStyle = "#d9a441"; for (const p of baner) { linje(c, p); const [x, y] = p[p.length - 1]; c.fillStyle = "#ffe0a0"; c.beginPath(); c.arc(x, y, 0.13, 0, TAU); c.fill(); } c.fillStyle = "#101820"; c.fillRect(-0.5, -0.85, 1, 0.72); c.fillStyle = "#c3cce4"; for (let i = 0; i < 4; i++) for (const y of [-0.95, -0.13]) c.fillRect(-0.4 + i * 0.23, y, 0.09, 0.1);
      baner.forEach((p, i) => { const l = p.slice(1).map((q, j) => Math.hypot(q[0] - p[j][0], q[1] - p[j][1])), sum = l.reduce((a, b) => a + b, 0); let d = ((tid * 0.45 + tilf(i + 4)) % 1) * sum, j = 0; while (j < l.length - 1 && d > l[j]) d -= l[j++]; const u = Math.min(1, d / l[j]), x = p[j][0] + (p[j + 1][0] - p[j][0]) * u, y = p[j][1] + (p[j + 1][1] - p[j][1]) * u; glo(k, "90 255 190", x, y, 0.55); c.fillStyle = "#eafff5"; c.beginPath(); c.arc(x, y, 0.09, 0, TAU); c.fill(); });
    } },
    nordlys: { skrog(k) {
      const { c, tid } = k; fyll(c, "#0a1840", "#0b1238", "#050820"); stjerner(k, 26); c.save(); c.globalCompositeOperation = "lighter";
      for (const [n, f] of [["70 255 170", 0], ["60 220 255", 1.9], ["200 90 255", 3.7]].entries()) for (let i = -13; i <= 13; i++) { const x = i * 0.21, y = -0.9 + n * 1.35 + 0.45 * Math.sin(x * 1.5 + tid * 0.9 + f[1]) + 0.2 * Math.sin(x * 3.7 - tid * 1.3 + f[1]), h = 1.5 + 0.6 * Math.sin(i * 1.7 + tid * 1.6), g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgb(${f[0]} / 0)`); g.addColorStop(0.18, `rgb(${f[0]} / ${0.5 + 0.2 * Math.sin(i + tid * 2)})`); g.addColorStop(1, `rgb(${f[0]} / 0)`); c.fillStyle = g; c.fillRect(x, y, 0.22, h); } c.restore();
    }, bak(k) { glo(k, "70 255 190", -1.3, 1, 4.6, 0.32); glo(k, "180 90 255", 1.4, 1.6, 4.6, 0.32); } },
    galakse: { skrog(k) {
      const { c, tid } = k; fyll(c, "#2a1050", "#120830", "#04030f"); for (const [f, x, y, r] of [["255 80 170", -1.4, 2.4, 2.2], ["70 120 255", 1.5, 2, 2.4], ["150 60 255", -1.5, -1, 2.4]]) glo(k, f, x, y, r, 0.5);
      c.save(); c.translate(0, -0.55); c.rotate(-0.35); c.scale(1, 0.5); c.rotate(tid * 0.35); c.globalCompositeOperation = "lighter"; for (let a = 0; a < 2; a++) for (let i = 0; i < 74; i++) { const u = i / 74, v = a * Math.PI + u * 5.2, r = 0.12 + 2.35 * u + 0.28 * (tilf(i + a * 80) - 0.5); c.globalAlpha = 1 - 0.65 * u; c.fillStyle = tilf(i + 7) < 0.3 ? "#ffd9a0" : u < 0.35 ? "#fff3d8" : "#9fc4ff"; c.beginPath(); c.arc(r * Math.cos(v), r * Math.sin(v), 0.05 + 0.09 * tilf(i + 40), 0, TAU); c.fill(); } c.restore(); c.globalAlpha = 1; glo(k, "255 230 180", 0, -0.55, 0.85); stjerner(k, 34);
    }, bak(k) { glo(k, "150 100 255", 0, 1, 5, 0.4); } },
    supernova: { skrog(k) {
      const { c, tid } = k; fyll(c, "#fff6d8", "#ff9a3c", "#7a1650"); c.save(); c.translate(0, 1.5); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const v = (i * TAU) / 26 + tid * 0.12, l = 2.6 + 2.4 * tilf(i) + 0.4 * Math.sin(tid * 3 + i), b = 0.05 + 0.06 * tilf(i + 9), g = c.createRadialGradient(0, 0, 1, 0, 0, l); g.addColorStop(0, "rgb(255 250 220 / .95)"); g.addColorStop(0.5, i % 3 ? "rgb(255 150 60 / .6)" : "rgb(120 210 255 / .7)"); g.addColorStop(1, "rgb(255 60 120 / 0)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, l, v - b, v + b); c.fill(); }
      for (const f of [0, 0.5]) { const u = (tid * 0.45 + f) % 1; c.globalAlpha = 1 - u; c.strokeStyle = "#dff6ff"; c.lineWidth = 0.22 * (1 - u) + 0.03; c.beginPath(); c.arc(0, 0, 1 + 4 * u, 0, TAU); c.stroke(); } c.restore();
    }, bak(k) { const p = 0.5 + 0.5 * Math.sin(k.tid * 2.8); glo(k, "255 150 60", 0, 1.2, 6.2 + p, 0.55); glo(k, "120 200 255", 0, 1.2, 4, 0.35); }, flamme: ["255 200 120", "255 90 140", "255 200 90", "255 255 255"] },
    // Lyset fra skiva bak hullet bøyes rundt det, så den ses både over og under. Partiklene går i Kepler-baner: fortest innerst.
    hull: { bak(k) { skive(k, true); }, skrog(k) {
      const { c, tid } = k; fyll(c, "#1b1430", "#07050f", "#000000"); stjerner(k, 22, 0.7); c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 5; i++) { const u = (tid * 0.22 + i / 5) % 1, r = 3.4 * (1 - u) + 1.1; c.globalAlpha = 0.75 * Math.sin(Math.PI * u); c.strokeStyle = i % 2 ? "#ff9d4a" : "#b58cff"; c.lineWidth = 0.09; c.beginPath(); c.ellipse(0, 1.5, r, r, 0, tid * 1.2 + i, tid * 1.2 + i + 4.4); c.stroke(); } c.restore();
      c.save(); c.globalCompositeOperation = "lighter"; for (const [b, f] of [[0.55, "rgb(255 130 50 / .35)"], [0.22, "rgb(255 210 130 / .9)"], [0.08, "#ffffff"]]) { c.lineWidth = b; c.strokeStyle = f; c.beginPath(); c.arc(0, 1.5, 1.38, 0, TAU); c.stroke(); } c.restore();
    }, foran(k) { skive(k, false); }, flamme: ["170 90 255", "120 50 255", "255 160 80", "255 255 255"] },
  };
  function skive(k, bak) {
    const { c, tid } = k; if (bak) glo(k, "150 80 255", 0, 0.6, 6.5, 0.45);
    c.save(); c.translate(0, -0.35); c.rotate(-0.16); c.scale(1, 0.24); c.globalCompositeOperation = "lighter"; const [a, b] = bak ? [0, Math.PI] : [Math.PI, TAU];
    for (let i = 0; i < 9; i++) { const r = 3 + i * 0.28; c.globalAlpha = 0.6 - i * 0.045; c.strokeStyle = ["#fff4d8", "#ffe0a0", "#ffc46a", "#ff9f45", "#ff7a3a", "#f05a50", "#c04a80", "#8a45b8", "#5a3fd0"][i]; c.lineWidth = 0.3; c.beginPath(); c.arc(0, 0, r, a, b); c.stroke(); }
    for (let i = 0; i < 40; i++) { const r = 2.9 + 2.6 * tilf(i), v = (tilf(i + 70) * TAU + (tid * 9) / r ** 1.5) % TAU; if (v < Math.PI !== bak) continue; c.globalAlpha = 0.9; c.fillStyle = tilf(i + 3) < 0.4 ? "#ffffff" : "#ffd9a0"; c.beginPath(); c.ellipse(r * Math.cos(v), r * Math.sin(v), 0.08, 0.3, 0, 0, TAU); c.fill(); } c.restore(); c.globalAlpha = 1;
  }
  window.DRAAPE_DRAKTER = DRAKTER;
})();
