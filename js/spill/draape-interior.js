// Siste dråpe: rommene inni Nordlys. Veggen, gulvet og lyset i hangaren og krana, og innredningen i rommene på skipskartet.
// Alt her er pynt. Vegger og bakgrunner males én gang (se fast()) og kopieres i hvert bilde. Hangaren og krana er i meter med y oppover,
// rommene på skipskartet er i enheter på flaten med y nedover. Farger og lys er de samme begge steder.
(function () {
  "use strict";
  const L = window.DRAAPE_LANDSKAP, TAU = Math.PI * 2, SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const tilf = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  const fyll = (c, f, x, y, b, h, r = 0) => { c.fillStyle = f; if (r) { c.beginPath(); c.roundRect(x, y, b, h, r); c.fill(); } else c.fillRect(x, y, b, h); };
  const overgang = (c, x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => (Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (f.length - 1), q))); return g; };
  const strek = (c, f, l, ...p) => { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const rund = (c, f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const lys = (c, flekk, x, y, r, f, a = 1) => { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = a; c.drawImage(flekk(f), x - r, y - r, 2 * r, 2 * r); c.restore(); };

  // Et bilde som dekker hele lerretet og bare males på nytt når nøkkelen endres. c har måltransformen som skal gjelde.
  function fast() {
    const k = document.createElement("canvas"); let brukt = null;
    return (c, nokkel, maling) => {
      const n = [nokkel, c.canvas.width, c.canvas.height].join(); if (n !== brukt) { brukt = n; k.width = c.canvas.width; k.height = c.canvas.height; const d = k.getContext("2d"); d.setTransform(c.getTransform()); maling(d); }
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.drawImage(k, 0, 0); c.restore();
    };
  }

  // ---------- Hallen (meter, y oppover) ----------
  // Veggplater med nagler, og innimellom rister, luker og små tavler
  function plater(c, [a, b, y0, y1], B = 4, H = 5) {
    for (let i = Math.floor(a / B); i * B < b; i++) for (let j = Math.floor(y0 / H); j * H < y1; j++) {
      const x = i * B, y = j * H, n = tilf(i * 17.3 + j * 5.1 + 40), s = tilf(i * 3.7 + j * 11.9 + 9); c.fillStyle = n < 0.5 ? `rgb(0 4 20 / ${0.16 * n})` : `rgb(170 195 255 / ${0.09 * (n - 0.5)})`; c.fillRect(x, y, B, H);
      fyll(c, "rgb(165 190 250 / .13)", x + 0.08, y + H - 0.13, B - 0.16, 0.06); fyll(c, "rgb(165 190 250 / .07)", x + 0.08, y + 0.1, 0.05, H - 0.2); fyll(c, "rgb(2 5 18 / .5)", x, y, B, 0.08); fyll(c, "rgb(2 5 18 / .42)", x + B - 0.07, y, 0.07, H);
      for (const u of [0.32, B - 0.36]) for (const v of [0.34, H - 0.36]) { rund(c, "rgb(2 5 18 / .5)", x + u + 0.03, y + v - 0.03, 0.08); rund(c, "rgb(165 190 250 / .22)", x + u, y + v, 0.06); }
      if (s < 0.1) { fyll(c, "rgb(3 7 22 / .55)", x + 0.8, y + 1.4, B - 1.6, 1.9, 0.12); for (let q = 0; q < 6; q++) fyll(c, "rgb(165 190 250 / .16)", x + 0.95, y + 1.6 + q * 0.28, B - 1.9, 0.1); }
      else if (s < 0.17) { fyll(c, "rgb(3 7 22 / .4)", x + 0.7, y + 0.9, B - 1.4, H - 1.8, 0.3); fyll(c, "rgb(120 145 210 / .13)", x + 0.8, y + 1, B - 1.6, H - 2, 0.25); fyll(c, "rgb(255 205 90 / .35)", x + 0.95, y + H - 1.35, 0.5, 0.12); rund(c, "rgb(3 7 22 / .5)", x + B - 1.2, y + H / 2, 0.2); }
      else if (s < 0.23) { fyll(c, "rgb(3 7 22 / .6)", x + 1.1, y + 2, 1.8, 1.2, 0.1); for (let q = 0; q < 8; q++) fyll(c, tilf(q + i * 9) > 0.45 ? ["rgb(125 255 178 / .6)", "rgb(127 231 255 / .55)", "rgb(255 205 90 / .6)"][q % 3] : "rgb(120 145 210 / .2)", x + 1.28 + (q % 4) * 0.38, y + 2.28 + (q >> 2) * 0.42, 0.24, 0.18); }
      else if (s < 0.29) { c.save(); c.translate(x + B / 2, y + H * 0.62); c.scale(1, -1); c.fillStyle = "rgb(165 190 250 / .16)"; c.font = `800 1.1px ${SANS}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${"ABCD"[Math.abs(i) % 4]}-${10 + Math.floor(n * 80)}`, 0, 0); c.restore(); }
    }
    for (let i = Math.floor(a / (2 * B)); i * 2 * B < b + 1; i++) { const x = i * 2 * B; fyll(c, "rgb(2 5 18 / .35)", x + 0.3, y0, 0.35, y1 - y0); fyll(c, overgang(c, x - 0.35, 0, x + 0.35, 0, "#4b5988", "#323e69", "#171f3d"), x - 0.35, y0, 0.7, y1 - y0); for (let y = Math.floor(y0) + 0.5; y < y1; y += 1.25) { rund(c, "rgb(3 7 22 / .6)", x + 0.03, y - 0.03, 0.1); rund(c, "rgb(190 210 255 / .35)", x, y, 0.07); } }
  }
  const slitt = (c, [a, b, y0, y1], alfa = 0.1, m = 22) => { c.save(); c.globalAlpha = alfa; c.scale(m / 512, m / 512); c.fillStyle = c.createPattern(L.flis(), "repeat"); const q = 512 / m; c.fillRect(a * q, y0 * q, (b - a) * q, (y1 - y0) * q); c.restore(); };
  function ror(c, a, b, y, r, f = ["#4c5988", "#2f3b66", "#141b36"]) {
    fyll(c, "rgb(2 5 18 / .4)", a, y - r - 0.28, b - a, 2 * r); fyll(c, overgang(c, 0, y + r, 0, y - r, ...f), a, y - r, b - a, 2 * r);
    for (let x = Math.floor(a / 6) * 6 + 2; x < b; x += 6) fyll(c, overgang(c, 0, y + r, 0, y - r, "#5c6a9a", "#1c2547"), x, y - r - 0.07, 0.42, 2 * r + 0.14);
  }
  // Verdensrommet utenfor, med Månen Nordlys går i bane rundt. maane er [x, y, r].
  function utsikt(c, flekk, x, y, R, nr, maane, demp = 0.25, stj = 1) {
    fyll(c, overgang(c, x, y + R, x, y - R, "#050a1e", "#0c1536"), x - R, y - R, 2 * R, 2 * R); lys(c, flekk, x + R * 0.4, y + R * 0.2, R * 1.3, "80 100 230", 0.32); lys(c, flekk, x - R * 0.5, y - R * 0.4, R, "150 80 210", 0.2);
    for (let i = 0; i < 70; i++) { c.globalAlpha = 0.25 + 0.7 * tilf(i + nr * 90); rund(c, "#fff", x + (tilf(i + nr * 50) - 0.5) * 2 * R, y + (tilf(i + 60 + nr * 50) - 0.5) * 2 * R, stj * R * (0.004 + 0.011 * tilf(i + 9) ** 3)); } c.globalAlpha = 1;
    if (maane) { const [u, v, r] = maane; lys(c, flekk, u, v, r * 1.5, "150 170 230", 0.4 - 0.4 * demp); c.save(); c.beginPath(); c.arc(u, v, r, 0, TAU); c.clip(); c.translate(u, v); c.scale(1, -1); c.imageSmoothingQuality = "high"; c.drawImage(L.klode("maane", [150, 170, 230], 640), -r, -r, 2 * r, 2 * r); fyll(c, `rgb(8 14 44 / ${demp})`, -r, -r, 2 * r, 2 * r); c.restore(); }
  }
  function vindu(c, flekk, x, y, r, nr, maane) {
    rund(c, "rgb(2 5 18 / .5)", x + r * 0.05, y - r * 0.07, r * 1.17); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); utsikt(c, flekk, x, y, r, nr, maane && [x + r * 0.5, y - r * 0.55, r * 0.85]);
    c.fillStyle = "rgb(200 220 255 / .06)"; c.beginPath(); c.moveTo(x - r, y + r * 0.1); c.lineTo(x + r * 0.1, y + r); c.lineTo(x + r * 0.45, y + r); c.lineTo(x - r, y - r * 0.4); c.fill(); c.strokeStyle = "rgb(2 5 18 / .55)"; c.lineWidth = r * 0.16; c.beginPath(); c.arc(x - r * 0.03, y + r * 0.04, r, 0, TAU); c.stroke(); c.restore();
    c.strokeStyle = overgang(c, x - r, y + r, x + r, y - r, "#a3b1dc", "#55638f", "#1b2445"); c.lineWidth = r * 0.17; c.beginPath(); c.arc(x, y, r * 1.06, 0, TAU); c.stroke(); c.strokeStyle = "rgb(2 5 18 / .7)"; c.lineWidth = r * 0.02; for (const q of [0.975, 1.145]) { c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.stroke(); }
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.26; rund(c, "rgb(2 5 18 / .6)", x + 1.06 * r * Math.cos(a) + r * 0.008, y + 1.06 * r * Math.sin(a) - r * 0.01, r * 0.033); rund(c, "#b9c6ea", x + 1.06 * r * Math.cos(a), y + 1.06 * r * Math.sin(a), r * 0.024); }
  }
  function lampe(c, x, topp, bunn, bred = 5) {
    c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = overgang(c, 0, topp, 0, bunn, "rgb(190 215 255 / .2)", "rgb(190 215 255 / .015)"); c.beginPath(); c.moveTo(x - 0.8, topp); c.lineTo(x + 0.8, topp); c.lineTo(x + bred, bunn); c.lineTo(x - bred, bunn); c.fill(); c.restore();
    fyll(c, "#10172f", x - 1.1, topp - 0.1, 2.2, 0.7, 0.15); fyll(c, "#eaf2ff", x - 0.85, topp - 0.12, 1.7, 0.2, 0.08);
  }
  const vegg = (c, omr) => { const [a, b, y0, y1] = omr; fyll(c, overgang(c, 0, y1, 0, y0, "#0d1530", "#1b2650", "#2c3969"), a, y0, b - a, y1 - y0); plater(c, omr); slitt(c, omr); };
  // Hallen der krana står. felt er det løftet bruker, og omr er alt som synes på skjermen.
  // Bakgrunnene fra Blender (film/spill/hangar.webp og kran.webp, laget med bygg/blender/spill_rom.py). Er bildet ikke lastet, males veggen her.
  function foto(c, id, [a, b, y0, y1], x, y, B, H) {
    const f = window.DRAAPE_LANDSKAP.foto(id); if (!f) return false;
    fyll(c, "#0a1226", a, y0, b - a, y1 - y0); c.save(); c.imageSmoothingQuality = "high"; c.translate(x, y + H); c.scale(1, -1); c.drawImage(f, 0, 0, B, H); c.restore(); return true;
  }
  function hall(c, flekk, omr, [x0, x1, y0, y1], nr) {
    const hel = omr[3] - omr[2]; if (foto(c, "kran", omr, (x0 + x1 - 2.6 * hel) / 2, omr[2], 2.6 * hel, hel)) return;
    const [a, b] = omr, H = y1 - y0; vegg(c, omr); ror(c, a, b, y0 + H * 0.36, 0.22); ror(c, a, b, y0 + H * 0.36 - 0.62, 0.13, ["#6e4e48", "#46323a", "#1c1626"]);
    for (const m of [0.24, 0.66]) vindu(c, flekk, x0 + (x1 - x0) * m, y0 + H * 0.6, H * 0.13, nr * 2 + (m > 0.5), m > 0.5 !== nr % 2 > 0);
    for (const m of [0.1, 0.5, 0.9]) lampe(c, x0 + (x1 - x0) * m, omr[3] - 0.7, y0, 5); c.fillStyle = overgang(c, 0, y0 + H * 0.3, 0, y0, "rgb(3 6 20 / 0)", "rgb(3 6 20 / .42)"); c.fillRect(a, omr[2], b - a, y0 + H * 0.3 - omr[2]);
  }
  // Hangaren: porten ut mot rommet, hyller på sidene og plassen Dråpen står på. b er halve bredden som synes.
  function hangar(c, flekk, b) {
    const omr = [-b, b, -3, 25]; if (foto(c, "hangar", omr, -32, -2, 64, 26)) return;
    vegg(c, omr); ror(c, -b, b, 22.9, 0.3); ror(c, -b, b, 22, 0.16, ["#6e4e48", "#46323a", "#1c1626"]);
    const port = (m) => { const x = 10.2 + m, u = 20.4 + m, n = 4.4 - m, k = 3.2 + m * 0.4; c.beginPath(); for (const [p, q] of [[-x + k, u], [x - k, u], [x, u - k], [x, n], [-x, n], [-x, u - k]]) c.lineTo(p, q); c.closePath(); };
    port(1.15); c.fillStyle = "rgb(2 5 18 / .5)"; c.fill(); port(0.9); c.fillStyle = overgang(c, -9, 21, 9, 4, "#8593c2", "#46537f", "#1c2546"); c.fill(); port(0.32); c.fillStyle = "#0b1024"; c.fill(); c.save(); port(0); c.clip(); utsikt(c, flekk, 0, 12.4, 10.5, 3, [8.4, 5, 5.6], 0.5, 0.55);
    c.strokeStyle = "rgb(110 200 255 / .5)"; c.lineWidth = 0.5; port(0); c.stroke(); c.globalCompositeOperation = "lighter"; c.fillStyle = overgang(c, 0, 4.4, 0, 9, "rgb(90 170 255 / .2)", "rgb(90 170 255 / 0)"); c.fillRect(-12, 4, 24, 6); c.restore();
    for (const m of [-1, 1]) for (let y = 6; y < 17; y += 2.4) { rund(c, "#0b1024", m * 10.76, y, 0.2); rund(c, "#7fe7ff", m * 10.76, y, 0.13); lys(c, flekk, m * 10.76, y, 0.9, "90 190 255", 0.5); }
    // Venstre: reol med tønner og kasser. Høyre: verktøytavle og benk.
    for (const [y, t] of [[2, 0], [5.6, 1], [9.2, 2]]) { fyll(c, "#0d1430", -18.6, y + 3.3, 6.2, 0.3); fyll(c, "#6d7ba9", -18.6, y + 3.5, 6.2, 0.1); for (let i = 0; i < 3; i++) { const x = -18.3 + i * 2, q = tilf(i + t * 7); if (t < 2 || i < 2) (q < 0.5 ? tonne : kasse)(c, x + 0.8, y + 0.02, 0.8 + 0.12 * q, q < 0.25 ? "#c2314a" : "#2f8a86"); } }
    for (const x of [-18.6, -12.6]) fyll(c, overgang(c, x, 0, x + 0.35, 0, "#8492bf", "#1c2547"), x, 2, 0.32, 11);
    fyll(c, "rgb(3 7 22 / .55)", 12.6, 7.2, 6, 5.2, 0.2); strek(c, "rgb(165 190 250 / .3)", 0.08, [12.6, 12.4], [18.6, 12.4]); c.lineCap = "round";
    for (const [x, l] of [[13.4, 2.6], [14.5, 2], [15.6, 3], [16.7, 1.7], [17.8, 2.4]]) { strek(c, "#05091a", 0.42, [x + 0.08, 11.4], [x + 0.08, 11.4 - l]); strek(c, "#aab7dc", 0.24, [x, 11.5], [x, 11.5 - l * 0.55]); strek(c, x > 16 ? "#ffcd5a" : "#e4572e", 0.36, [x, 11.5 - l * 0.6], [x, 11.5 - l]); } c.lineCap = "butt";
    fyll(c, "#4e5b88", 12.2, 5, 6.8, 0.4); fyll(c, "#1c2547", 12.5, 2, 6.2, 3); for (const x of [12.8, 15.8]) { fyll(c, "#39466f", x, 2.3, 2.7, 2.4, 0.1); fyll(c, "#aab7dc", x + 0.9, 4.1, 0.9, 0.14); } kasse(c, 13.6, 5.4, 0.6); fyll(c, "#0b1024", 15.4, 5.4, 2.4, 1.6, 0.1); fyll(c, "#143c5a", 15.55, 5.55, 2.1, 1.3, 0.05); strek(c, "#7dffb2", 0.09, [15.7, 5.9], [16.1, 6.5], [16.5, 5.9], [16.9, 6.4], [17.5, 6.1]);
    // Gulvet
    fyll(c, overgang(c, 0, 2, 0, -3, "#4d5b8a", "#262f55", "#10172f"), -b, -3, 2 * b, 5); for (let i = -14; i <= 14; i++) strek(c, "rgb(3 7 22 / .4)", 0.07, [i * 2, 2], [i * 3.4, -3]); for (const y of [1.2, 0, -1.6]) fyll(c, "rgb(3 7 22 / .32)", -b, y, 2 * b, 0.07); slitt(c, [-b, b, -3, 2], 0.16, 14);
    stripe(c, -b, b, 2, 0.42); c.save(); c.globalCompositeOperation = "lighter"; c.translate(0, -0.5); c.scale(1, 0.17); c.globalAlpha = 0.35; c.drawImage(flekk("120 170 255"), -11, -11, 22, 22); c.restore();
    for (const [r, f, l] of [[8, "#0b1024", 0.62], [8, "#ffcd5a", 0.34], [5.4, "rgb(255 205 90 / .5)", 0.14]]) { c.save(); c.translate(0, -0.5); c.scale(1, 0.17); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.restore(); c.strokeStyle = f; c.lineWidth = l; c.stroke(); }
    for (const x of [-9, 9]) lampe(c, x, 24, 1, 6.5);
  }
  function stripe(c, a, b, y, h) {   // gulsvart kant med lys overside
    c.save(); c.beginPath(); c.rect(a, y - h, b - a, h); c.clip(); fyll(c, "#161d38", a, y - h, b - a, h); c.fillStyle = "#d9a53a"; for (let x = Math.floor(a / 1.4) * 1.4; x < b + 1; x += 1.4) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 0.7, y); c.lineTo(x + 0.3, y - h); c.lineTo(x - 0.4, y - h); c.fill(); }
    c.fillStyle = overgang(c, 0, y, 0, y - h, "rgb(255 255 255 / .22)", "rgb(0 0 0 / .3)"); c.fillRect(a, y - h, b - a, h); c.restore(); fyll(c, "rgb(225 235 255 / .5)", a, y - 0.05, b - a, 0.05);
  }
  // To fliser på 8 × 10 m: konstruksjonen under gulvet, og tette veggplater
  const FLIS = {
    under(d) {
      fyll(d, "#1b2548", 0, 0, 8, 10);
      for (const w of [0, 5]) { for (const u of [0, 4]) { fyll(d, "#141c3a", u + 0.5, w + 0.5, 3.2, 4.1); strek(d, "#0d142d", 0.55, [u + 0.5, w + 4.6], [u + 3.7, w + 0.5]); strek(d, "#33406e", 0.36, [u + 0.5, w + 4.6], [u + 3.7, w + 0.5]); strek(d, "rgb(165 190 250 / .25)", 0.06, [u + 0.38, w + 4.5], [u + 3.58, w + 0.4]); } fyll(d, "#6b4a3a", 0, w + 2.1, 8, 0.26); fyll(d, "rgb(255 220 190 / .25)", 0, w + 2.12, 8, 0.06); fyll(d, "#3f4d7c", 0, w + 3.3, 8, 0.34); fyll(d, "rgb(200 215 255 / .25)", 0, w + 3.34, 8, 0.07); }
      for (const u of [0, 4]) { fyll(d, overgang(d, u - 0.05, 0, u + 0.5, 0, "#4a5887", "#222c52"), u, 0, 0.5, 10); for (let v = 0.5; v < 10; v += 1) rund(d, "rgb(200 215 255 / .35)", u + 0.25, v, 0.06); } for (const w of [0, 5]) { fyll(d, "#3b4875", 0, w, 8, 0.5); fyll(d, "rgb(200 215 255 / .28)", 0, w, 8, 0.07); fyll(d, "rgb(2 5 18 / .5)", 0, w + 0.5, 8, 0.12); }
    },
    plate(d) { fyll(d, "#3a4778", 0, 0, 8, 10); d.translate(0, 10); d.scale(1, -1); plater(d, [0, 8, 0, 10]); },
  }, bilder = {}, monster = new WeakMap();
  function flisen(c, id, x, y, b, h) {   // fyller et rektangel med flisa
    if (!bilder[id]) { const k = (bilder[id] = document.createElement("canvas")); k.width = 8 * 32; k.height = 10 * 32; const d = k.getContext("2d"); d.scale(32, 32); FLIS[id](d); d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = "color"; d.globalAlpha = 0.75; fyll(d, "#2f4c74", 0, 0, k.width, k.height); d.globalCompositeOperation = "source-over"; d.globalAlpha = id === "plate" ? 0.38 : 0.12; fyll(d, "#0a1424", 0, 0, k.width, k.height); }   // samme stålblå som veggen fra Blender
    let m = monster.get(c); if (!m) monster.set(c, (m = {})); m[id] ||= c.createPattern(bilder[id], "repeat"); c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip(); c.translate(0, y + h); c.scale(1 / 32, -1 / 32); c.fillStyle = m[id]; c.fillRect(x * 32, 0, b * 32, h * 32); c.restore();
  }
  function gulv(c, x0, x1, y, dyp = 40) {
    flisen(c, "under", x0, y - dyp, x1 - x0, dyp); fyll(c, overgang(c, 0, y - 0.6, 0, y - 8, "rgb(3 6 20 / .1)", "rgb(3 6 20 / .72)"), x0, y - dyp, x1 - x0, dyp - 0.6); fyll(c, "rgb(2 5 18 / .6)", x0, y - 0.72, x1 - x0, 0.2); for (const x of [x0, x1 - 0.3]) { fyll(c, overgang(c, x, 0, x + 0.3, 0, "#7482b0", "#28325a"), x, y - dyp, 0.3, dyp); fyll(c, "#0b1024", x === x0 ? x : x + 0.24, y - dyp, 0.06, dyp); } stripe(c, x0, x1, y, 0.55);
  }
  // En vegg eller et tak av plater. kant er sida som får lys kant.
  function blokk(c, x, y, b, h, kant) {
    flisen(c, "plate", x, y, b, h); fyll(c, "rgb(9 14 34 / .12)", x, y, b, h); if (kant === "bunn") fyll(c, "#0b1024", x, y, 0.08, h); if (kant === "bunn") { stripe(c, x, x + b, y + 0.45, 0.45); fyll(c, "rgb(2 5 18 / .5)", x, y + 0.45, b, 0.2); } else { fyll(c, overgang(c, x, 0, x + 0.6, 0, "#7482b0", "#28325a"), x, y, 0.6, h); fyll(c, "#0b1024", x, y, 0.07, h); }
  }
  function hylle(c, x, y, b, h) { fyll(c, "rgb(2 5 18 / .45)", x, y - 0.18, b, h); fyll(c, overgang(c, 0, y + h, 0, y, "#8f9dca", "#4b5888", "#1a2344"), x, y, b, h, 0.05); fyll(c, "rgb(230 238 255 / .55)", x, y + h - 0.05, b, 0.05); for (let u = Math.ceil(x) + 0.5; u < x + b; u += 1.5) rund(c, "rgb(3 7 22 / .5)", u, y + h * 0.42, 0.06); }
  function stolpe(c, x, y0, y1) { fyll(c, overgang(c, x - 0.35, 0, x + 0.35, 0, "#7885b3", "#3b476f", "#161e3c"), x - 0.35, y0, 0.7, y1 - y0); for (let y = y0 + 0.5; y < y1; y += 0.9) rund(c, "rgb(3 7 22 / .5)", x, y, 0.07); fyll(c, "#1a2344", x - 0.65, y0, 1.3, 0.22); }
  function bjelke(c, x0, x1, y) {   // kranbjelken: to flenser og et gitter
    fyll(c, "rgb(2 5 18 / .35)", x0, y + 0.18, x1 - x0, 0.8); fyll(c, "#4a3208", x0, y + 0.35, x1 - x0, 0.85); c.strokeStyle = "#c08a20"; c.lineWidth = 0.13; c.beginPath(); for (let x = Math.ceil(x0); x < x1 - 0.9; x += 2) { c.moveTo(x, y + 0.5); c.lineTo(x + 1, y + 1.05); c.lineTo(x + 2, y + 0.5); } c.stroke();
    for (const [v, h] of [[1, 0.22], [0.35, 0.22]]) fyll(c, overgang(c, 0, y + v + h, 0, y + v, "#ffe08a", "#e0a62e", "#8a5c10"), x0, y + v, x1 - x0, h); fyll(c, "#0b1024", x0, y + 1.22, x1 - x0, 0.05); fyll(c, "#0b1024", x0, y + 0.3, x1 - x0, 0.05); fyll(c, "#7a5210", x1 - 0.14, y + 0.33, 0.14, 0.9);
  }
  function vogn(c, x, y) {
    fyll(c, "#0b1024", x - 1.16, y - 0.16, 2.32, 0.87, 0.22); fyll(c, overgang(c, 0, y + 0.65, 0, y - 0.1, "#ff9468", "#e4572e", "#7d2410"), x - 1.1, y - 0.1, 2.2, 0.75, 0.18); fyll(c, "rgb(20 8 4 / .4)", x - 0.45, y + 0.02, 0.9, 0.4, 0.08); fyll(c, "#ffe3a0", x - 0.35, y + 0.14, 0.7, 0.12, 0.05);
    for (const m of [-0.7, 0.7]) { rund(c, "#0b1024", x + m, y + 0.62, 0.29); rund(c, "#9aa7cf", x + m, y + 0.62, 0.23); rund(c, "#dfe7fb", x + m - 0.04, y + 0.67, 0.1); } fyll(c, "#2a3356", x - 0.22, y - 0.34, 0.44, 0.26, 0.06);
  }
  function griper(c, x, y, g) {   // g er 0 når griperen er lukket
    fyll(c, "#0b1024", x - 0.32, y + 0.2 + g * 0.5, 0.64, 1.2, 0.1); fyll(c, overgang(c, x - 0.25, 0, x + 0.25, 0, "#aab7dc", "#46537f"), x - 0.24, y + 0.3 + g * 0.5, 0.48, 1.05, 0.06); fyll(c, "#0b1024", x - 1.27, y + g * 0.5 - 0.06, 2.54, 0.52, 0.14); fyll(c, overgang(c, 0, y + 0.4 + g * 0.5, 0, y + g * 0.5, "#ff9468", "#e4572e", "#8a2c14"), x - 1.2, y + g * 0.5, 2.4, 0.4, 0.1);
    c.lineJoin = "round"; for (const [f, l] of [["#0b1024", 0.34], ["#b9c5e6", 0.19]]) for (const m of [-1, 1]) strek(c, f, l, [x + m * 1.1, y + g * 0.5 + 0.2], [x + m * (1.45 + g * 0.3), y - 0.4 + g * 0.4], [x + m * (1.2 + g * 0.3), y - 1 + g * 0.4]); for (const m of [-1, 1]) rund(c, "#39466f", x + m * 1.1, y + g * 0.5 + 0.2, 0.16);
  }

  // ---------- Lasta (meter, midten i origo, halve høyden er N) ----------
  const N = 0.8, omriss = (c, x, y, b, h, r, f) => { fyll(c, "#0b1024", x - 0.07, y - 0.07, b + 0.14, h + 0.14, r + 0.05); fyll(c, f, x, y, b, h, r); }, glans = (c, x, y, b, h, r = 0) => fyll(c, overgang(c, x, y + h, x + b, y, "rgb(255 250 235 / .26)", "rgb(0 0 0 / 0)", "rgb(6 6 26 / .45)"), x, y, b, h, r);
  const planker = (c) => { omriss(c, -N, -N, 2 * N, 2 * N, 0.08, "#b9773a"); for (let i = 0; i < 4; i++) { fyll(c, ["#c4823f", "#ae6e32", "#bd7b3b", "#a66a30"][i], -0.76 + i * 0.38, -0.76, 0.35, 1.52); for (let j = 0; j < 3; j++) fyll(c, "rgb(70 35 5 / .2)", -0.7 + i * 0.38 + 0.22 * tilf(i * 3 + j), -0.7 + 0.5 * tilf(j + i), 0.025, 0.8); } strek(c, "#5e3812", 0.3, [-0.6, -0.6], [0.6, 0.6]); strek(c, "#dba061", 0.2, [-0.6, -0.6], [0.6, 0.6]); c.strokeStyle = "#5e3812"; c.lineWidth = 0.27; c.strokeRect(-0.66, -0.66, 1.32, 1.32); c.strokeStyle = "#dba061"; c.lineWidth = 0.19; c.strokeRect(-0.67, -0.67, 1.34, 1.34); for (const u of [-0.67, 0.67]) for (const v of [-0.67, 0.67]) { fyll(c, "#59648a", u - 0.13, v - 0.13, 0.26, 0.26, 0.04); rund(c, "#dfe7fb", u, v, 0.04); } glans(c, -N, -N, 2 * N, 2 * N, 0.08); };
  const LAST = {
    kran1: planker,
    kran2(c) { omriss(c, -1.3, -N, 2.6, 2 * N, 0.12, overgang(c, -1.3, N, 1.3, -N, "#ffffff", "#aeb9d8", "#dde5f8", "#76829f")); c.strokeStyle = "rgb(60 72 110 / .5)"; c.lineWidth = 0.05; c.beginPath(); c.roundRect(-1.12, -0.62, 2.24, 1.24, 0.08); c.stroke(); for (let i = 0; i < 7; i++) fyll(c, "rgb(255 255 255 / .16)", -1.1 + i * 0.33, -0.6, 0.06, 1.2); for (const u of [-1.05, 1.05]) for (const v of [-0.55, 0.55]) { rund(c, "#2a3356", u, v, 0.1); rund(c, "#c7d2ee", u - 0.015, v + 0.02, 0.06); } strek(c, "#46537f", 0.13, [-0.6, 0], [0.6, 0], [0.25, 0.3]); strek(c, "#46537f", 0.13, [0.6, 0], [0.25, -0.3]); },
    kran3(c, tid) {
      omriss(c, -1.1, -N, 2.2, 0.28, 0.05, overgang(c, 0, -0.52, 0, -N, "#7c89b3", "#39456f")); omriss(c, 0.2, -0.3, 0.82, 0.62, 0.1, overgang(c, 0, 0.32, 0, -0.3, "#f2f6ff", "#a9b4d2", "#59648a")); for (const x of [0.36, 0.56, 0.76]) fyll(c, "rgb(30 40 75 / .45)", x, -0.28, 0.07, 0.58); omriss(c, -0.6, 0.45, 0.5, 0.35, 0.05, overgang(c, -0.6, 0, -0.1, 0, "#f2f6ff", "#7c89b3")); omriss(c, -0.95, -0.52, 1.2, 1.04, 0.32, overgang(c, -0.7, 0.5, 0, -0.5, "#7be0c4", "#2fa38a", "#11483d"));
      rund(c, "#0b1024", -0.35, 0, 0.36); rund(c, "#e9f0ff", -0.35, 0, 0.3); for (let i = 0; i < 7; i++) { const a = Math.PI * (1.2 - i * 0.233); strek(c, i > 4 ? "#e4572e" : "#2a3356", 0.04, [-0.35 + 0.2 * Math.cos(a), 0.2 * Math.sin(a)], [-0.35 + 0.27 * Math.cos(a), 0.27 * Math.sin(a)]); } const a = 1 + 0.08 * Math.sin(tid * 9); strek(c, "#e4572e", 0.05, [-0.35, 0], [-0.35 + 0.22 * Math.cos(a), 0.22 * Math.sin(a)]);
    },
    kula(c) { rund(c, "#0b1024", 0, 0, N); const g = c.createRadialGradient(-0.3, 0.34, 0.05, -0.05, 0.08, 0.86); g.addColorStop(0, "#f2f6ff"); g.addColorStop(0.25, "#97a3c6"); g.addColorStop(0.65, "#434e78"); g.addColorStop(1, "#111730"); rund(c, g, 0, 0, N - 0.05); c.save(); c.beginPath(); c.arc(0, 0, N - 0.05, 0, TAU); c.clip(); fyll(c, overgang(c, 0, 0.8, 0, -0.8, "#ff9468", "#e4572e", "#6e2210"), 0.45, -1, 1, 2); fyll(c, "#0b1024", 0.4, -1, 0.06, 2); c.restore(); fyll(c, "#59648a", -0.16, N - 0.12, 0.32, 0.2, 0.05); },
    kran4(c) { omriss(c, -0.95, -N, 1.9, 0.25, 0.04, "#46537f"); omriss(c, -1.05, -0.58, 2.1, 1.38, 0.6, overgang(c, 0, N, 0, -0.58, "#c9d3ec", [0.22, "#ffffff"], [0.55, "#aab6d6"], [1, "#4b5784"])); c.save(); c.beginPath(); c.roundRect(-1.05, -0.58, 2.1, 1.38, 0.6); c.clip(); for (const x of [-0.5, 0.36]) fyll(c, overgang(c, 0, N, 0, -0.58, "#ffb27a", "#ff7a3d", "#7a2c10"), x, -0.6, 0.16, 1.42); for (const x of [-0.72, 0.68]) fyll(c, "rgb(30 40 75 / .35)", x, -0.6, 0.04, 1.42); c.restore(); rund(c, "#0b1024", 0.01, 0.12, 0.21); rund(c, "#143c5a", 0.01, 0.12, 0.16); strek(c, "#7dffb2", 0.04, [0.01, 0.12], [0.1, 0.2]); },
    kran5(c) { for (const x of [-0.95, 0.68]) omriss(c, x, -N, 0.27, 1.6, 0.06, overgang(c, 0, N, 0, -N, "#8f9dca", "#3b476f", "#161e3c")); fyll(c, "#0b1024", -0.72, -0.68, 1.44, 1.36, 0.08); for (let i = 0; i < 8; i++) fyll(c, overgang(c, 0, 0.62, 0, -0.62, "#d98a48", [0.25, "#ffe0b0"], [0.6, "#c86f2c"], [1, "#5a2a0c"]), -0.69 + i * 0.173, -0.62, 0.155, 1.24, 0.07); },
    kran7(c) { for (let i = 0; i < 5; i++) { const m = i * 0.09; c.strokeStyle = "#0b1024"; c.lineWidth = 0.13; c.beginPath(); c.roundRect(-0.95 + m, -N + m, 1.9 - 2 * m, 2 * (N - m), 0.14); c.stroke(); c.strokeStyle = ["#ffd9a8", "#e59a58", "#c8743a", "#a4552a", "#7a3a1c"][i]; c.lineWidth = 0.075; c.stroke(); } strek(c, "#8f9dca", 0.14, [-0.5, 0], [0.5, 0]); strek(c, "#8f9dca", 0.14, [0, -0.36], [0, 0.36]); omriss(c, -0.2, -0.17, 0.4, 0.34, 0.05, "#2a3356"); },
    kran8(c) { fyll(c, "#0b1024", -0.16, 0.5, 0.32, 0.34, 0.05); omriss(c, -0.95, -N, 1.9, 1.35, 0.12, overgang(c, 0, 0.55, 0, -N, "#c3cce2", "#7f8bb0", "#39426a")); for (const x of [-0.6, 0, 0.6]) fyll(c, "rgb(10 14 40 / .3)", x - 0.04, -0.72, 0.08, 1.2); },
    kran9(c, tid) { omriss(c, -1.05, -N, 2.1, 1.42, 0.12, overgang(c, 0, 0.6, 0, -N, "#3f8f6a", "#1f5c46", "#0d2c24")); fyll(c, "rgb(255 255 255 / .14)", -0.98, 0.42, 1.96, 0.1); for (const x of [-0.68, 0.42]) { fyll(c, "#0b1024", x - 0.04, 0.55, 0.34, 0.25, 0.04); fyll(c, x < 0 ? "#ff7a5a" : "#7fb8ff", x, 0.55, 0.26, 0.2, 0.03); } c.fillStyle = "#ffd166"; c.beginPath(); for (const [x, y] of [[0.12, 0.36], [-0.3, -0.18], [-0.02, -0.18], [-0.14, -0.62], [0.3, -0.04], [0.02, -0.04]]) c.lineTo(x, y); c.fill(); for (let i = 0; i < 4; i++) fyll(c, i < 3 + (Math.sin(tid * 3) > 0) ? "#7dffb2" : "#23443a", 0.62, -0.62 + i * 0.24, 0.26, 0.15, 0.03); },
    kran10(c) { omriss(c, -1, -N, 2, 0.3, 0.05, overgang(c, 0, -0.5, 0, -N, "#8f9dca", "#39456f")); c.beginPath(); c.moveTo(-0.72, -0.5); c.lineTo(-0.3, 0.42); c.lineTo(0.3, 0.42); c.lineTo(0.72, -0.5); c.closePath(); c.fillStyle = overgang(c, -0.6, 0, 0.6, 0, "#ff9468", "#e4572e", "#7d2410"); c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 0.08; c.stroke(); omriss(c, -0.46, 0.42, 0.92, 0.38, 0.06, overgang(c, 0, 0.8, 0, 0.42, "#f2f6ff", "#7c89b3")); for (const x of [-0.8, 0.8]) { rund(c, "#0b1024", x, -0.5, 0.15); rund(c, "#dfe7fb", x, -0.48, 0.1); } fyll(c, "rgb(30 10 4 / .35)", -0.05, -0.45, 0.1, 0.8); },
    kran11(c) { fyll(c, "#0b1024", -0.34, 0.95, 0.68, 0.5, 0.06); fyll(c, overgang(c, -0.3, 0, 0.3, 0, "#8f9dca", "#e6ecfb", "#59648a"), -0.28, 0.98, 0.56, 0.42, 0.04); for (const y of [1.08, 1.22]) fyll(c, "rgb(20 26 60 / .5)", -0.28, y, 0.56, 0.05); c.beginPath(); c.moveTo(-0.24, 0.98); c.bezierCurveTo(-0.3, 0.6, -0.95, 0.5, -0.9, -0.12); c.bezierCurveTo(-0.85, -0.75, 0.85, -0.75, 0.9, -0.12); c.bezierCurveTo(0.95, 0.5, 0.3, 0.6, 0.24, 0.98); c.fillStyle = "rgb(200 232 255 / .12)"; c.fill(); c.strokeStyle = "rgb(215 238 255 / .75)"; c.lineWidth = 0.07; c.stroke(); strek(c, "#aab6d6", 0.05, [-0.14, 0.96], [-0.42, -0.06]); strek(c, "#aab6d6", 0.05, [0.14, 0.96], [0.42, -0.06]); strek(c, "rgb(255 255 255 / .5)", 0.07, [-0.66, 0.18], [-0.74, -0.1], [-0.66, -0.34]); },
    kran12(c) { omriss(c, -1.15, -N, 2.3, 2 * N, 0.3, overgang(c, 0, N, 0, -N, "#f6f8ff", "#b9c4e0", "#66729a")); fyll(c, "#e4572e", -1.15, -0.5, 2.3, 0.14); fyll(c, "#0b1024", -0.88, -0.24, 0.98, 0.76, 0.14); fyll(c, overgang(c, 0, 0.5, 0, -0.2, "#ffe7b0", "#ffb75a"), -0.8, -0.16, 0.82, 0.6, 0.09); fyll(c, "#7a4a2a", -0.72, -0.16, 0.66, 0.14); fyll(c, "#f6f8ff", -0.72, -0.04, 0.2, 0.1, 0.04); fyll(c, "#0b1024", 0.34, -0.62, 0.58, 1.14, 0.1); fyll(c, "#8f9dca", 0.41, -0.56, 0.44, 1.02, 0.06); rund(c, "#143c5a", 0.63, 0.2, 0.12); rund(c, "#ffcd5a", 0.76, -0.12, 0.05); },
    kran13(c, tid) { omriss(c, -1.2, -0.62, 1.7, 1.24, 0.2, overgang(c, 0, 0.6, 0, -0.6, "#e6ecfb", "#8f9dca", "#3b476f")); omriss(c, 0.42, -0.4, 0.62, 0.8, 0.08, overgang(c, 0, 0.4, 0, -0.4, "#ffb27a", "#c8743a", "#5a2a0c")); for (const x of [0.52, 0.68, 0.84]) fyll(c, "rgb(60 20 4 / .5)", x, -0.38, 0.05, 0.76); omriss(c, -0.18, 0.62, 0.36, 0.2, 0.05, "#46537f"); rund(c, "#0b1024", -0.6, 0, 0.36); rund(c, "#143c5a", -0.6, 0, 0.29); const a = 0.6 + 0.3 * Math.sin(tid * 5); strek(c, `rgb(255 170 90 / ${a})`, 0.07, [-0.76, -0.12], [-0.66, 0.12], [-0.56, -0.12], [-0.46, 0.12]); },
    kran14(c, tid) { for (const [x, f] of [[-0.62, "#6d7ba9"], [-0.22, "#2f8a86"], [0.18, "#c86f2c"], [0.56, "#46537f"]]) omriss(c, x, -1.05, 0.32, 2.1, 0.06, overgang(c, x, 0, x + 0.32, 0, f, "#e6ecfb", f)); omriss(c, -0.8, -1.32, 1.86, 0.24, 0.05, "#39456f"); omriss(c, -0.8, 1.06, 1.86, 0.24, 0.05, "#39456f"); for (let i = 0; i < 5; i++) fyll(c, Math.sin(tid * 4 + i * 2.1) > 0.2 ? "#7dffb2" : "#1f4a3c", -0.6 + i * 0.34, 1.12, 0.16, 0.12, 0.03); },
    kran6(c) { tonne(c, 0, -N, 0.72, "#c2314a"); c.fillStyle = "#ffd166"; c.beginPath(); c.moveTo(0, 0.34); c.quadraticCurveTo(0.34, -0.06, 0, -0.24); c.quadraticCurveTo(-0.34, -0.06, 0, 0.34); c.fill(); },
  };
  // Tønner og kasser til pynt. (x, y) er midt på undersida, og m er halve bredden.
  const MORK = { "#c2314a": ["#f27a8c", "#c2314a", "#4c0f20"], "#2f8a86": ["#7fd8cc", "#2f8a86", "#0f3236"] };
  function tonne(c, x, y, m, f) { const h = 2.22 * m; fyll(c, "#0b1024", x - m - 0.06, y - 0.02, 2 * m + 0.12, h + 0.06, 0.14); fyll(c, overgang(c, x - m, 0, x + m, 0, MORK[f][1], [0.25, MORK[f][0]], [0.55, MORK[f][1]], [1, MORK[f][2]]), x - m, y + 0.03, 2 * m, h - 0.05, 0.1); for (const v of [0.24, 0.66]) { fyll(c, "rgb(10 4 12 / .5)", x - m, y + h * v, 2 * m, 0.09); fyll(c, "rgb(255 255 255 / .2)", x - m, y + h * v + 0.09, 2 * m, 0.04); } }
  function kasse(c, x, y, m) { c.save(); c.translate(x, y + m); c.scale(m / N, m / N); planker(c); c.restore(); }
  function last(c, flekk, hva, tid) { if (hva === "kran5") lys(c, flekk, 0, 0, 2.1, "90 255 190", 0.35 + 0.1 * Math.sin(tid * 5)); c.lineJoin = "round"; LAST[hva](c, tid); }

  // ---------- Rommene på skipskartet (enheter på flaten, y nedover) ----------
  function rom(c, flekk, x, y, b, h, uten = false) {   // vegg, lamper og gulv. Teksten under tegningen står på gulvet.
    fyll(c, overgang(c, 0, y, 0, y + h, "#33427a", "#202c58", "#161f42"), x, y, b, h); const n = Math.round(b / 46), B = b / n;
    for (let i = 0; i < n; i++) for (let j = 0; j * 44 < h; j++) { const u = x + i * B, v = y + j * 44, q = tilf(i * 7 + j * 3 + x); c.fillStyle = q < 0.5 ? `rgb(2 5 20 / ${0.2 * q})` : `rgb(170 195 255 / ${0.1 * (q - 0.5)})`; c.fillRect(u, v, B, 44); fyll(c, "rgb(170 195 255 / .13)", u + 1, v + 1, B - 2, 1); fyll(c, "rgb(2 5 18 / .38)", u + B - 1, v, 1.2, 44); fyll(c, "rgb(2 5 18 / .38)", u, v + 43, B, 1.2); rund(c, "rgb(180 200 255 / .25)", u + 4.5, v + 5, 1); rund(c, "rgb(180 200 255 / .25)", u + B - 5, v + 5, 1); }
    if (!uten) for (const m of b > 300 ? [0.2, 0.8] : [0.62]) { const u = x + b * m; c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = overgang(c, 0, y, 0, y + h, "rgb(180 210 255 / .3)", "rgb(180 210 255 / 0)"); c.beginPath(); c.moveTo(u - 16, y + 7); c.lineTo(u + 16, y + 7); c.lineTo(u + 74, y + h); c.lineTo(u - 74, y + h); c.fill(); c.restore(); fyll(c, "#0f1732", u - 21, y + 2, 42, 7, 3); fyll(c, "#f0f6ff", u - 17, y + 6, 34, 3, 1.5); lys(c, flekk, u, y + 8, 34, "180 210 255", 0.5); }
    fyll(c, overgang(c, 0, y + h - 46, 0, y + h - 26, "rgb(3 6 20 / 0)", "rgb(3 6 20 / .5)"), x, y + h - 46, b, 20); fyll(c, overgang(c, 0, y + h - 26, 0, y + h, "#3d4b80", "#1f294f"), x, y + h - 26, b, 26); fyll(c, "rgb(215 228 255 / .4)", x, y + h - 26, b, 1.4);
    const g = [overgang(c, x, 0, x + 26, 0, "rgb(3 6 20 / .5)", "rgb(3 6 20 / 0)"), overgang(c, x + b, 0, x + b - 26, 0, "rgb(3 6 20 / .5)", "rgb(3 6 20 / 0)")]; c.fillStyle = g[0]; c.fillRect(x, y, 26, h); c.fillStyle = g[1]; c.fillRect(x + b - 26, y, 26, h);
  }
  const liggende = (c, x, y, b, h, r, ...f) => { fyll(c, "#0b1024", x - 1.5, y - 1.5, b + 3, h + 3, r + 1); fyll(c, overgang(c, 0, y, 0, y + h, ...(f.length ? f : ["#8290bd", [0.18, "#f2f6ff"], [0.5, "#96a3c8"], [1, "#2b3560"]])), x, y, b, h, r); };
  // Motorrommet: funnet er en liste med sann for hver del som er på plass, og gang er sann når motoren går
  function motor(c, flekk, x, y, funnet, gang) {
    for (const [u, f] of [[x + 40, "#7a5240"], [x + 206, "#46568c"]]) { fyll(c, "#0b1024", u - 6, y, 12, 62); fyll(c, overgang(c, u - 5, 0, u + 5, 0, "#c0cbeb", f, "#141b36"), u - 5, y, 10, 62); fyll(c, "#9aa7cf", u - 7, y + 46, 14, 6, 2); }
    for (const u of [x + 52, x + 178]) fyll(c, overgang(c, 0, y + 116, 0, y + 150, "#59668f", "#1c2547"), u, y + 112, 22, 38, 2);
    liggende(c, x + 26, y + 58, 176, 60, 24); c.save(); c.beginPath(); c.roundRect(x + 26, y + 58, 176, 60, 24); c.clip(); for (const u of [50, 176]) fyll(c, overgang(c, 0, y + 58, 0, y + 118, "#ffb27a", "#ff7a3d", "#70280e"), x + u, y + 58, 7, 60); for (const u of [40, 64, 168, 190]) fyll(c, "rgb(20 28 60 / .4)", x + u, y + 58, 1.6, 60); c.restore();
    c.fillStyle = "#0b1024"; c.beginPath(); c.moveTo(x + 200, y + 74); c.lineTo(x + 234, y + 60); c.lineTo(x + 234, y + 116); c.lineTo(x + 200, y + 102); c.fill(); c.fillStyle = overgang(c, 0, y + 62, 0, y + 114, "#a9b6dc", "#46537f", "#141b36"); c.beginPath(); c.moveTo(x + 201, y + 76); c.lineTo(x + 232, y + 63); c.lineTo(x + 232, y + 113); c.lineTo(x + 201, y + 100); c.fill();
    if (gang) { lys(c, flekk, x + 236, y + 88, 56, "90 170 255", 0.95); lys(c, flekk, x + 238, y + 88, 24, "220 240 255", 0.9); }
    fyll(c, "#0b1024", x + 71, y + 72, 90, 32, 6); fyll(c, "#111a38", x + 73, y + 74, 86, 28, 5); funnet.forEach((d, i) => { const u = x + 73 + 43 + (i - (funnet.length - 1) / 2) * 16.5; rund(c, "#05091a", u, y + 88, 6.6); rund(c, d ? "#7dffb2" : "#33406c", u, y + 88, 5); if (d) lys(c, flekk, u, y + 88, 17, "90 255 160", 0.85); rund(c, "rgb(255 255 255 / .5)", u - 1.6, y + 86.2, 1.3); });
  }
  function lab(c, flekk, x, y) {
    fyll(c, "#0b1024", x + 164, y + 40, 72, 48, 5); fyll(c, overgang(c, 0, y + 43, 0, y + 85, "#0f3a4c", "#0a2036"), x + 167, y + 43, 66, 42, 3); for (let i = 1; i < 4; i++) fyll(c, "rgb(127 231 255 / .14)", x + 167, y + 43 + i * 10.5, 66, 0.8); const p = []; for (let i = 0; i <= 30; i++) p.push([x + 171 + i * 1.95, y + 64 - 14 * Math.sin(i * 0.42) * Math.exp(-i * 0.045)]); strek(c, "#7dffb2", 1.8, ...p); lys(c, flekk, x + 200, y + 64, 48, "90 220 220", 0.35);
    fyll(c, "#0b1024", x + 14, y + 139, 222, 9, 2); fyll(c, overgang(c, 0, y + 140, 0, y + 147, "#cbd6f2", "#6d7ba9"), x + 15, y + 140, 220, 6, 1.5); fyll(c, "#1a2346", x + 24, y + 147, 202, 8);
    for (const [u, s, f, g] of [[38, 0.82, "#7dffb2", "90 255 160"], [78, 1, "#ff9be8", "255 120 220"], [120, 0.88, "#7fe7ff", "90 210 255"]]) {   // kolber med væske
      c.save(); c.translate(x + u, y + 139); c.scale(s, s); lys(c, flekk, 0, -16, 34, g, 0.5); const form = () => { c.beginPath(); c.moveTo(-6, -66); c.lineTo(-6, -40); c.lineTo(-20, -5); c.quadraticCurveTo(-21, 0, -16, 0); c.lineTo(16, 0); c.quadraticCurveTo(21, 0, 20, -5); c.lineTo(6, -40); c.lineTo(6, -66); }; form(); c.fillStyle = "rgb(200 225 255 / .16)"; c.fill(); c.save(); form(); c.clip(); fyll(c, overgang(c, -18, 0, 18, 0, f, f + "cc", f + "77"), -24, -27, 48, 28); fyll(c, "rgb(255 255 255 / .5)", -24, -27.5, 48, 1.6); for (let i = 0; i < 5; i++) rund(c, "rgb(255 255 255 / .55)", (tilf(i + u) - 0.5) * 20, -4 - 18 * tilf(i + u + 9), 1.3); c.restore(); form(); c.strokeStyle = "rgb(225 238 255 / .8)"; c.lineWidth = 1.6; c.stroke(); strek(c, "rgb(255 255 255 / .75)", 1.8, [-3, -60], [-3, -40], [-13, -13]); fyll(c, "rgb(225 238 255 / .9)", -8, -68, 16, 3, 1.5); c.restore();
    }
    c.save(); c.translate(x + 196, y + 139); c.lineCap = "round"; for (const [f, l] of [["#0b1024", 9], ["#aab7dc", 6]]) { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); c.moveTo(-14, -3); c.lineTo(16, -3); c.moveTo(12, -4); c.quadraticCurveTo(24, -26, 4, -34); c.stroke(); } for (const [f, l] of [["#0b1024", 12], ["#eef3ff", 8.5]]) strek(c, f, l, [-9, -18], [6, -42]); strek(c, "#46537f", 6, [6.5, -43], [9.5, -48]); fyll(c, "#46537f", -18, -11, 20, 3, 1); c.restore();   // mikroskopet
  }
  function verksted(c, flekk, x, y, b, h, maane) {   // hangaren: porten, kroken og kasser
    const m = x + b / 2, bunn = y + h - 26, port = (q) => { c.beginPath(); for (const [u, v] of [[-100 - q, bunn - 34 + q], [-100 - q, y + 92], [-66 - q * 0.4, y + 56 - q], [66 + q * 0.4, y + 56 - q], [100 + q, y + 92], [100 + q, bunn - 34 + q]]) c.lineTo(m + u, v); c.closePath(); };
    port(11); c.fillStyle = "#0b1024"; c.fill(); port(9); c.fillStyle = overgang(c, m - 90, y + 50, m + 90, bunn, "#9aa8d6", "#4b5888", "#1c2546"); c.fill(); port(2); c.fillStyle = "#0b1024"; c.fill(); c.save(); port(0); c.clip(); utsikt(c, flekk, m, y + 180, 150, 5); maane(m + 78, bunn - 38, 74); c.globalCompositeOperation = "lighter"; fyll(c, overgang(c, 0, bunn - 90, 0, bunn - 34, "rgb(90 170 255 / 0)", "rgb(90 170 255 / .25)"), m - 110, bunn - 90, 220, 60); c.restore(); port(0); c.strokeStyle = "rgb(110 200 255 / .55)"; c.lineWidth = 2.5; c.stroke();
    fyll(c, "#0b1024", m - 9, y, 18, 68); fyll(c, overgang(c, m - 7, 0, m + 7, 0, "#c0cbeb", "#6d7ba9", "#2a3560"), m - 7, y, 14, 68); liggende(c, m - 32, y + 63, 64, 17, 4, "#ff9468", "#e4572e", "#7d2410"); for (const s of [-1, 1]) { strek(c, "#0b1024", 6, [m + s * 16, y + 80], [m + s * 41, y + 205]); strek(c, "#8c9ac6", 2.6, [m + s * 16, y + 80], [m + s * 41, y + 205]); }
    c.save(); c.beginPath(); c.rect(x, bunn - 5, b, 5); c.clip(); for (let u = x - 10; u < x + b; u += 16) { c.fillStyle = "#d9a53a"; c.beginPath(); c.moveTo(u + 5, bunn - 5); c.lineTo(u + 13, bunn - 5); c.lineTo(u + 8, bunn); c.lineTo(u, bunn); c.fill(); } c.restore(); c.save(); c.translate(x, bunn); c.scale(1, -1); kasse(c, 30, 0, 17); tonne(c, b - 28, 0, 13, "#2f8a86"); tonne(c, b - 57, 0, 13, "#c2314a"); c.restore();
  }
  function kran(c, x, y) {
    c.save(); c.translate(x, y + 164); c.scale(13, -13); stolpe(c, 2.4, 0, 8.3); bjelke(c, 0.4, 18.4, 7.9); vogn(c, 12, 7.9); strek(c, "#0b1024", 0.3, [12, 7.6], [12, 4.4]); strek(c, "#dbe3fa", 0.15, [12, 7.6], [12, 4.4]); c.translate(12, 2.9); c.scale(1.85, 1.85); planker(c); c.scale(1 / 1.85, 1 / 1.85); c.translate(-12, -2.9); kasse(c, 5.4, 0, 1.15); kasse(c, 7.8, 0, 1.15); kasse(c, 6.6, 2.32, 1.1); tonne(c, 16.6, 0, 0.9, "#2f8a86"); c.restore();
  }
  function bibliotek(c, flekk, x, y, sider) {   // loggboka på et skrivebord, med reol og lampe
    const FARGE = ["#c2314a", "#2f8a86", "#d9a53a", "#4a6fd0", "#8a5ad0", "#c9793f"]; fyll(c, "#0b1024", x + 128, y + 24, 98, 52, 3); fyll(c, "#4a3018", x + 130, y + 26, 94, 48, 2); fyll(c, "#1c1210", x + 133, y + 29, 88, 42); let u = x + 135; for (let i = 0; i < 13 && u < x + 214; i++) { const b = 4.5 + 4 * tilf(i + 3), h = 26 + 12 * tilf(i + 20), f = FARGE[i % 6]; fyll(c, f, u, y + 71 - h, b, h); fyll(c, "rgb(255 255 255 / .25)", u, y + 71 - h, 1.2, h); fyll(c, "rgb(0 0 0 / .35)", u + b - 1.3, y + 71 - h, 1.3, h); fyll(c, "rgb(255 240 200 / .6)", u + 1.5, y + 71 - h + 6, b - 3, 1.6); u += b + 0.6; }
    fyll(c, "#0b1024", x + 8, y + 149, 219, 16, 2); fyll(c, overgang(c, 0, y + 150, 0, y + 164, "#b27a42", "#6a421c"), x + 9, y + 150, 217, 14, 2); fyll(c, "rgb(255 225 180 / .5)", x + 9, y + 150, 217, 1.4);
    lys(c, flekk, x + 104, y + 126, 88, "255 200 120", 0.55); c.save(); c.translate(x + 104, y + 108);   // boka ligger skrått mot leseren
    for (const m of [-1, 1]) { c.save(); c.transform(1, m * 0.1, 0, 1, 0, 0); fyll(c, "#5a2414", m > 0 ? -1 : -61, -35, 62, 78, 4); fyll(c, "#d8c7a2", m > 0 ? 0 : -58, -33, 58, 74, 3); fyll(c, overgang(c, 0, 0, m * 56, 0, "#cdb98f", [0.18, "#fff6e0"], [1, "#fbeccb"]), m > 0 ? 0 : -56, -34, 56, 72, 3); for (let i = 0; i < 5; i++) if (m < 0 || i < 3) fyll(c, "#9b8a68", m > 0 ? 8 : -49, -23 + i * 11, i === 4 ? 24 : 40, 2.2, 1); if (m > 0) { rund(c, "#7fa8d8", 20, 21, 9); rund(c, "#dfe6fa", 17, 18, 4); strek(c, "#c2314a", 2, [31, 24], [39, 14]); } c.restore(); } fyll(c, "rgb(60 30 10 / .35)", -1.2, -33, 2.4, 72); fyll(c, "#c2314a", 3, 34, 5, 16); c.restore();
    c.lineCap = "round"; for (const [f, l] of [["#0b1024", 6], ["#d9a53a", 3]]) strek(c, f, l, [x + 201, y + 149], [x + 214, y + 116], [x + 190, y + 94]); c.lineCap = "butt"; c.fillStyle = "#0b1024"; c.beginPath(); c.moveTo(x + 195, y + 84); c.lineTo(x + 202, y + 99); c.lineTo(x + 175, y + 114); c.lineTo(x + 170, y + 101); c.fill(); c.fillStyle = "#e4572e"; c.beginPath(); c.moveTo(x + 194, y + 87); c.lineTo(x + 199, y + 98); c.lineTo(x + 176, y + 111); c.lineTo(x + 173, y + 102); c.fill(); lys(c, flekk, x + 176, y + 108, 20, "255 220 150", 0.9); fyll(c, "#d9a53a", x + 190, y + 146, 24, 4, 2);
  }
  // Broa: frontruta følger nesen på skipet. planet(x, y, r) tegner det som er utenfor, og kart(x, y, b, h) tegner verdenene i hologrammet.
  function bro(c, flekk, planet, kart) {
    rom(c, flekk, 962, 190, 320, 390, true); const G = 512;
    const rute = (q) => { c.beginPath(); c.moveTo(1100 - q, 238 - q); c.quadraticCurveTo(1196 + q * 0.5, 262 - q, 1262 + q * 0.7, 382); c.quadraticCurveTo(1240 + q, 430 + q * 0.5, 1210 + q * 0.6, 456 + q); c.lineTo(1100 - q, 456 + q); c.closePath(); };
    rute(10); c.fillStyle = "#0b1024"; c.fill(); rute(8); c.fillStyle = overgang(c, 1090, 230, 1240, 460, "#c0cbeb", "#6d7ba9", "#2a3560"); c.fill(); rute(1.5); c.fillStyle = "#0b1024"; c.fill();
    c.save(); rute(0); c.clip(); utsikt(c, flekk, 1180, 350, 120, 3); planet(1212, 418, 62); c.fillStyle = "rgb(200 225 255 / .07)"; c.beginPath(); c.moveTo(1100, 330); c.lineTo(1190, 238); c.lineTo(1222, 238); c.lineTo(1100, 368); c.fill();
    for (const [f, l] of [["#0b1024", 8], ["#7c8ab8", 4.6], ["#c6d1f0", 1.2]]) { strek(c, f, l, [1168, 230], [1156, 460]); strek(c, f, l, [1226, 285], [1204, 460]); } c.restore(); rute(0); c.strokeStyle = "rgb(110 200 255 / .5)"; c.lineWidth = 2; c.stroke();
    // dekket, med ei list som lyser
    fyll(c, overgang(c, 0, G - 22, 0, G, "rgb(3 6 20 / 0)", "rgb(3 6 20 / .5)"), 962, G - 22, 320, 22); fyll(c, overgang(c, 0, G, 0, 580, "#465590", "#28335f", "#161f42"), 962, G, 320, 70); fyll(c, "rgb(215 228 255 / .5)", 962, G, 320, 1.6); fyll(c, "#36c8ff", 962, G + 6, 320, 2); lys(c, flekk, 1050, G + 7, 70, "70 190 255", 0.3);
    // hologrammet av kapitlet eleven er i
    c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = overgang(c, 0, 474, 0, 290, "rgb(90 220 255 / .42)", "rgb(90 220 255 / .03)"); c.beginPath(); c.moveTo(1008, 474); c.lineTo(970, 290); c.lineTo(1082, 290); c.lineTo(1044, 474); c.fill(); c.restore();
    lys(c, flekk, 1026, 360, 74, "70 200 255", 0.45); c.strokeStyle = "rgb(127 231 255 / .4)"; c.lineWidth = 1; for (const [u, v] of [[50, 58], [32, 37]]) { c.beginPath(); c.ellipse(1026, 360, u, v, 0, 0, TAU); c.stroke(); } kart(978, 312, 96, 96);
    fyll(c, "#0b1024", 1015, 484, 22, G - 484); fyll(c, overgang(c, 1016, 0, 1036, 0, "#a3b1dc", "#4b5888", "#1a2344"), 1016.5, 484, 19, G - 484); liggende(c, 994, 474, 64, 12, 5); fyll(c, "#7fe7ff", 1006, 473.5, 40, 2.4, 1.2); lys(c, flekk, 1026, 474, 34, "90 220 255", 0.8); fyll(c, "#0b1024", 1006, G - 5, 40, 5, 2);
    // panelet foran ruta
    const pult = (q) => { c.beginPath(); c.moveTo(1160 - q, G); c.lineTo(1154 - q, 482 - q); c.lineTo(1172, 466 - q); c.lineTo(1262, 466 - q); c.lineTo(1262, G); c.closePath(); }; pult(1.6); c.fillStyle = "#0b1024"; c.fill(); pult(0); c.fillStyle = overgang(c, 0, 466, 0, G, "#9aa8d6", "#4b5888", "#1f294f"); c.fill();
    fyll(c, "#0b1024", 1166, 487, 34, 16, 2.5); fyll(c, "#0f3a4c", 1167.5, 488.5, 31, 13, 1.5); strek(c, "#7dffb2", 1.3, ...Array.from({ length: 15 }, (_, i) => [1169 + i * 2, 495 - 3.6 * Math.sin(i * 0.8)])); lys(c, flekk, 1182, 494, 26, "90 220 200", 0.4); for (let i = 0; i < 4; i++) rund(c, ["#7dffb2", "#ffcd5a", "#ff7a4d", "#7fe7ff"][i], 1172 + i * 8, 475, 2);
    // stolen til kapteinen
    fyll(c, "#0b1024", 1112, 486, 12, G - 486); fyll(c, overgang(c, 1113, 0, 1123, 0, "#a3b1dc", "#2f3b66"), 1113.5, 486, 9, G - 486); fyll(c, "#0b1024", 1099, G - 6, 38, 6, 3); fyll(c, "#6d7ba9", 1101, G - 5, 34, 2, 1);
    const O = ["#ff9a6c", "#dd4f27", "#7d2410"]; c.save(); c.translate(1104, 480); c.rotate(-0.13); fyll(c, "#0b1024", -8, -66, 17, 70, 8); fyll(c, overgang(c, -7, 0, 8, 0, ...O), -6.4, -64.4, 13.8, 67, 7); fyll(c, "#0b1024", -5, -82, 14, 19, 6); fyll(c, overgang(c, -4, 0, 8, 0, ...O), -3.5, -80.5, 11, 16, 5); fyll(c, "rgb(255 230 210 / .45)", -4, -58, 1.8, 48, 1); c.restore();
    fyll(c, "#0b1024", 1098, 473, 44, 15, 7); fyll(c, overgang(c, 0, 474, 0, 487, ...O), 1099.5, 474.5, 41, 12, 6); fyll(c, "#0b1024", 1108, 453, 32, 8, 4); fyll(c, "#8c9ac6", 1109.5, 454.5, 29, 5, 2.5); fyll(c, "#0b1024", 1121, 460, 5, 14); fyll(c, "#7fe7ff", 1130, 453.6, 6, 2.2, 1);
  }

  window.DRAAPE_INTERIOR = { fast, hall, hangar, gulv, blokk, hylle, stolpe, bjelke, vogn, griper, last, rom, motor, lab, verksted, kran, bibliotek, bro, stripe };
})();
