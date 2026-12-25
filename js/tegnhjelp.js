// Små tegnehjelpere som flere av simuleringene bruker. Lastes etter felles.js.
const Tegn = {
  // Pil fra (x0, y0) til (x1, y1). Hodet blir mindre når pila er kort.
  pil(c, x0, y0, x1, y1, farge, bredde = 3) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d < 1) return;
    const ux = (x1 - x0) / d, uy = (y1 - y0) / d, hode = Math.min(d, 5 + 2.4 * bredde), s = hode * 0.55;
    c.save();
    c.strokeStyle = c.fillStyle = farge; c.lineWidth = bredde; c.lineCap = "butt";
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * hode * 0.8, y1 - uy * hode * 0.8); c.stroke();
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * hode - uy * s, y1 - uy * hode + ux * s); c.lineTo(x1 - ux * hode + uy * s, y1 - uy * hode - ux * s); c.closePath(); c.fill();
    c.restore();
  },
  // Bred energipil der bredden viser effekten
  strom(c, x0, y0, x1, y1, farge, bredde, alfa = 0.85) {
    const d = Math.hypot(x1 - x0, y1 - y0);
    if (d < 2 || bredde < 0.3) return;
    const ux = (x1 - x0) / d, uy = (y1 - y0) / d, w = bredde / 2, hode = Math.min(d * 0.6, 7 + bredde * 0.45), hw = w + 4 + bredde * 0.12, bx = x1 - ux * hode, by = y1 - uy * hode;
    c.save(); c.globalAlpha = alfa; c.fillStyle = farge; c.beginPath();
    c.moveTo(x0 - uy * w, y0 + ux * w); c.lineTo(bx - uy * w, by + ux * w); c.lineTo(bx - uy * hw, by + ux * hw); c.lineTo(x1, y1);
    c.lineTo(bx + uy * hw, by - ux * hw); c.lineTo(bx + uy * w, by - ux * w); c.lineTo(x0 + uy * w, y0 - ux * w); c.closePath(); c.fill(); c.restore();
  },
  // Omtrentlig skjermfarge for synlig lys med bølgelengden nm. Gir [r, g, b] fra 0 til 255.
  lysRGB(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 380 || nm > 750) return [0, 0, 0];
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; } else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; } else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    const s = nm < 420 ? 0.45 + 0.55 * (nm - 380) / 40 : nm > 690 ? 0.4 + 0.6 * (750 - nm) / 60 : 1;
    return [r, g, b].map((x) => Math.round(255 * (x * s) ** 0.8));
  },
  // Blander to farger på formen #rrggbb. t = 0 gir a, og t = 1 gir b.
  bland(a, b, t) {
    const k = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = k(a), B = k(b), u = Math.max(0, Math.min(1, t));
    return "rgb(" + A.map((x, i) => Math.round(x + (B[i] - x) * u)).join(",") + ")";
  },
};
