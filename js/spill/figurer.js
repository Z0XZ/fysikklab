// Felles figurer for fysikkspillene Spektrallampa, Stjerneovnen og Gullhårplaneten (TREFF.fig).
// Alle funksjonene tegner med objektet d fra tegneren i js/spill/treff.js: d.X og d.Y regner om fra figurens
// koordinater til piksler, d.s er piksler per enhet, d.c er lerretet og d.f fargene fra stilarket.
(function (TREFF) {
  "use strict";
  const { k } = TREFF;

  function rute(d, x0, y0, x1, y1, fyll, strek, b = 2) {
    const { c, X, Y } = d;
    if (fyll) { c.fillStyle = fyll; c.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); }
    if (strek) { c.strokeStyle = strek; c.lineWidth = b; c.strokeRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); }
  }
  function pil(d, x0, y0, x1, y1, farge, b = 2, etikett = "", side = 1) {
    const { c, X, Y } = d, px0 = X(x0), py0 = Y(y0), px1 = X(x1), py1 = Y(y1), v = Math.atan2(py1 - py0, px1 - px0), h = 6 + b * 1.5;
    c.strokeStyle = farge; c.fillStyle = farge; c.lineWidth = b;
    c.beginPath(); c.moveTo(px0, py0); c.lineTo(px1 - h * 0.7 * Math.cos(v), py1 - h * 0.7 * Math.sin(v)); c.stroke();
    c.beginPath(); c.moveTo(px1, py1); c.lineTo(px1 - h * Math.cos(v - 0.4), py1 - h * Math.sin(v - 0.4)); c.lineTo(px1 - h * Math.cos(v + 0.4), py1 - h * Math.sin(v + 0.4)); c.closePath(); c.fill();
    if (etikett) d.tekst((px0 + px1) / 2 - side * 10 * Math.sin(v), (py0 + py1) / 2 + side * 10 * Math.cos(v), etikett, "center", farge, 12);
  }
  // Vannrett skala med målfelt [lo, hi], et merke for målet og en markør for verdien (null = ingen markør)
  function skala(d, o) {
    const { c, f, X, Y } = d, x0 = o.x0, x1 = o.x1, y = o.y;
    const xv = o.xv || ((v) => x0 + ((x1 - x0) * (Math.min(Math.max(v, o.min), o.max) - o.min)) / (o.max - o.min));
    if (o.lo !== undefined && o.lo !== null) { c.fillStyle = f.f2; c.globalAlpha = 0.25; c.fillRect(X(xv(Math.min(o.lo, o.hi))), Y(y) - 7, Math.max(3, Math.abs(X(xv(o.hi)) - X(xv(o.lo)))), 14); c.globalAlpha = 1; }
    c.strokeStyle = f.dempet; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x1), Y(y)); c.stroke();
    for (const v of o.merker || [o.min, o.max]) { c.beginPath(); c.moveTo(X(xv(v)), Y(y) - 5); c.lineTo(X(xv(v)), Y(y) + 5); c.stroke(); d.tekst(X(xv(v)), Y(y) + 15, o.fmt(v), "center", f.dempet, 11); }
    if (o.mal !== undefined && o.mal !== null) {
      c.strokeStyle = f.f2; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(xv(o.mal)), Y(y) - 9); c.lineTo(X(xv(o.mal)), Y(y) + 9); c.stroke();
      d.tekst(X(xv(o.mal)), Y(y) + ((o.merker || [1]).length ? 29 : 15), o.malTekst || o.fmt(o.mal), "center", f.f2, 11);
    }
    if (o.etikett) d.tekst(X(x0) - 8, Y(y), o.etikett, "right", f.blekk, 12);
    if (o.verdi !== null && o.verdi !== undefined && Number.isFinite(o.verdi)) {
      const px = X(xv(o.verdi)), py = Y(y) - 9;
      c.fillStyle = f.f1; c.beginPath(); c.moveTo(px, py + 1); c.lineTo(px - 6, py - 9); c.lineTo(px + 6, py - 9); c.closePath(); c.fill();
      d.tekst(px, py - 18, o.verdiTekst || o.fmt(o.verdi), "center", f.f1, 12);
    }
  }
  // Loddrett termometer i kelvin eller celsius
  function termometer(d, x, o) {
    const { c, f, X, Y, s } = d, y0 = o.y0 ?? 8, y1 = o.y1 ?? 46, w = Math.max(1.6 * s, 7), rb = w * 1.15, enhet = o.enhet || "K";
    const yv = (v) => y0 + ((y1 - y0) * (Math.min(Math.max(v, o.min), o.maks) - o.min)) / (o.maks - o.min);
    if (o.lo !== undefined && o.lo !== null) { c.fillStyle = f.f2; c.globalAlpha = 0.25; c.fillRect(X(x) - w * 1.6, Y(yv(Math.max(o.hi, o.lo))), w * 3.2, Math.max(3, Math.abs(Y(yv(o.lo)) - Y(yv(o.hi))))); c.globalAlpha = 1; }
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 1.5;
    c.beginPath(); c.roundRect(X(x) - w / 2, Y(y1) - 4, w, Y(y0) - Y(y1) + 4, w / 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(X(x), Y(y0) + rb * 0.6, rb, 0, 2 * Math.PI); c.fill(); c.stroke();
    if (o.verdi !== null && o.verdi !== undefined) {
      c.fillStyle = f.f1; c.beginPath(); c.arc(X(x), Y(y0) + rb * 0.6, rb - 2.5, 0, 2 * Math.PI); c.fill();
      c.fillRect(X(x) - w / 2 + 2.5, Y(yv(o.verdi)), w - 5, Y(y0) - Y(yv(o.verdi)) + rb * 0.4);
    }
    for (let v = Math.ceil(o.min / o.steg) * o.steg; v <= o.maks + 1e-9; v += o.steg) {
      c.strokeStyle = f.dempet; c.lineWidth = 1; c.beginPath(); c.moveTo(X(x) + w / 2, Y(yv(v))); c.lineTo(X(x) + w / 2 + 5, Y(yv(v))); c.stroke();
      d.tekst(X(x) + w / 2 + 8, Y(yv(v)), `${v}`, "left", f.dempet, 11);
    }
    for (const [v, t] of o.soner || []) {   // for eksempel frysepunktet og kokepunktet, til høyre for skalaen
      c.strokeStyle = f.dempet; c.lineWidth = 1; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(X(x) + w / 2, Y(yv(v))); c.lineTo(X(x) + w / 2 + 38, Y(yv(v))); c.stroke(); c.setLineDash([]);
      d.tekst(X(x) + w / 2 + 42, Y(yv(v)), t, "left", f.dempet, 11);
    }
    if (o.mal !== undefined && o.mal !== null) {
      c.strokeStyle = f.f2; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(x) - w * 1.6, Y(yv(o.mal))); c.lineTo(X(x) - w / 2 - 1, Y(yv(o.mal))); c.stroke();
      d.tekst(X(x) - w * 1.6 - 5, Y(yv(o.mal)), o.malTekst || `${k(o.mal)} ${enhet}`, "right", f.f2, 12);
    }
    d.tekst(X(x), Y(y1) - 16, enhet, "center", f.dempet, 11);
    if (o.verdi !== null && o.verdi !== undefined) d.tekst(X(x), Y(y0) + rb * 0.6 + rb + 14, `${k(o.verdi)} ${enhet}`, "center", f.f1, 13);
  }
  // Fargen til lys med bølgelengden l (nm). Utenfor det synlige området: grått.
  function lysfarge(l, a = 1) {
    let r = 0, g = 0, b = 0;
    if (l < 380 || l > 750) return `rgba(150, 150, 160, ${a})`;
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; }
    else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    const kant = l < 420 ? 0.3 + (0.7 * (l - 380)) / 40 : l > 700 ? 0.3 + (0.7 * (750 - l)) / 50 : 1;
    return `rgba(${Math.round(255 * r * kant)}, ${Math.round(255 * g * kant)}, ${Math.round(255 * b * kant)}, ${a})`;
  }
  // Spektrometer: logaritmisk skala fra lmin til lmaks (nm), med regnbuen i det synlige området. Gir x(l).
  function spekter(d, x0, x1, y, h, lmin = 80, lmaks = 2000) {
    const { c, f, X, Y } = d, xl = (l) => x0 + ((x1 - x0) * Math.log(Math.min(Math.max(l, lmin), lmaks) / lmin)) / Math.log(lmaks / lmin);
    c.fillStyle = "rgba(40, 40, 60, 0.85)"; c.fillRect(X(x0), Y(y + h), X(x1) - X(x0), Y(y) - Y(y + h));
    for (let l = 380; l < 750; l += 2) { c.fillStyle = lysfarge(l, 0.35); c.fillRect(X(xl(l)), Y(y + h), Math.max(1, X(xl(l + 2)) - X(xl(l))) + 0.5, Y(y) - Y(y + h)); }
    c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.strokeRect(X(x0), Y(y + h), X(x1) - X(x0), Y(y) - Y(y + h));
    // På små skjermer står enheten bare på det siste tallet, og tall som ikke får plass, hoppes over
    const merker = [100, 200, 400, 700, 1000, 2000].filter((v) => v >= lmin && v <= lmaks), siste = merker[merker.length - 1];
    const tett = X(x1) - X(x0) < 300, bredde = (l) => (tett && l !== siste ? 6.5 * String(l).length : 6.5 * String(l).length + 21);
    let ledig = -Infinity;
    for (const l of merker) {
      const x = X(xl(l));
      c.strokeStyle = f.dempet; c.lineWidth = 1; c.beginPath(); c.moveTo(x, Y(y)); c.lineTo(x, Y(y) + 5); c.stroke();
      if (l !== siste && (x - bredde(l) / 2 < ledig || x + bredde(l) / 2 + 5 > X(xl(siste)) - bredde(siste) / 2)) continue;
      ledig = x + bredde(l) / 2 + 5;
      d.tekst(x, Y(y) + 14, tett && l !== siste ? String(l) : `${l} nm`, "center", f.dempet, 11);
    }
    d.tekst(X(xl(Math.sqrt(lmin * 380))), Y(y + h) - 9, "UV", "center", f.dempet, 11);
    d.tekst(X(xl(530)), Y(y + h) - 9, "synlig", "center", f.dempet, 11);
    d.tekst(X(xl(Math.sqrt(750 * lmaks))), Y(y + h) - 9, "IR", "center", f.dempet, 11);
    return xl;
  }
  function linje(d, x, y, h, farge, b = 3) {
    const { c, X, Y } = d;
    c.strokeStyle = farge; c.lineWidth = b; c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x), Y(y + h)); c.stroke();
  }
  // Et foton som bølgete linje fra (x0, y0) mot (x1, y1), tegnet fram til andelen u av veien
  function foton(d, x0, y0, x1, y1, u, farge) {
    const { c, X, Y } = d, L = Math.hypot(X(x1) - X(x0), Y(y1) - Y(y0)), n = Math.max(2, Math.floor((L * u) / 3));
    const ux = (X(x1) - X(x0)) / L, uy = (Y(y1) - Y(y0)) / L;
    c.strokeStyle = farge; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i <= n; i++) { const t = (i / n) * L * u, a = 5 * Math.sin(t / 4); const px = X(x0) + ux * t - uy * a, py = Y(y0) + uy * t + ux * a; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  function stjerne(d, x, y, r, farge, glod = 1) {
    const { c, X, Y } = d, R = Math.max(r * d.s, 10), gr = c.createRadialGradient(X(x), Y(y), R * 0.5, X(x), Y(y), R * (1.6 + glod));
    gr.addColorStop(0, farge); gr.addColorStop(1, "rgba(255, 200, 80, 0)");
    c.fillStyle = gr; c.beginPath(); c.arc(X(x), Y(y), R * (1.6 + glod), 0, 2 * Math.PI); c.fill();
    c.fillStyle = farge; c.beginPath(); c.arc(X(x), Y(y), R, 0, 2 * Math.PI); c.fill();
  }
  // Fargen til en stjerne med overflatetemperaturen T (K): rødlig, gul, hvit eller blåhvit
  function stjernefarge(T) {
    const u = Math.min(1, Math.max(0, (T - 3000) / 9000));
    return `rgb(255, ${Math.round(150 + 105 * Math.min(1, u * 2))}, ${Math.round(80 + 175 * u)})`;
  }
  // Planet med farge etter temperaturen: is (kald), hav og land (beboelig) eller ørken (varm)
  function planet(d, x, y, r, T) {
    const { c, f, X, Y } = d, R = Math.max(r * d.s, 14), px = X(x), py = Y(y);
    const farge = T === null ? f.rute : T < 263 ? "rgb(215, 230, 245)" : T < 313 ? "rgb(70, 130, 190)" : T < 373 ? "rgb(205, 160, 90)" : "rgb(190, 90, 50)";
    c.fillStyle = farge; c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.arc(px, py, R, 0, 2 * Math.PI); c.fill(); c.stroke();
    if (T !== null && T >= 263 && T < 313) {   // kontinenter
      c.fillStyle = "rgb(90, 150, 80)"; c.beginPath(); c.ellipse(px - R * 0.3, py - R * 0.2, R * 0.35, R * 0.25, 0.5, 0, 2 * Math.PI); c.fill();
      c.beginPath(); c.ellipse(px + R * 0.35, py + R * 0.3, R * 0.25, R * 0.18, -0.3, 0, 2 * Math.PI); c.fill();
    }
  }
  // Atomkjerne med Z protoner og N nøytroner i en klump med radius omtrent R (figurenheter). Gir radien i piksler.
  function kjerne(d, x, y, Z, N, R0 = 5) {
    const { c, f, X, Y } = d, A = Z + N, rk = Math.max(2.5, Math.min(1.5 * d.s, (R0 * d.s) / (1.15 * Math.sqrt(A) + 1))), R = rk * 1.15 * Math.sqrt(A);
    let iz = 0;
    for (let i = 0; i < A; i++) {
      const v = i * 2.39996, rr = (R * Math.sqrt(i + 0.5)) / Math.sqrt(A);
      const proton = Math.floor(((i + 1) * Z) / A) > iz; if (proton) iz++;
      c.fillStyle = proton ? f.f1 : f.dempet; c.strokeStyle = f.flate; c.lineWidth = 1;
      c.beginPath(); c.arc(X(x) + rr * Math.cos(v), Y(y) + rr * Math.sin(v), rk, 0, 2 * Math.PI); c.fill(); c.stroke();
    }
    return R + rk;
  }
  function glimt(d, x, y, r, a) {
    const { c, X, Y } = d, R = Math.max(r * d.s, 8);
    const gr = c.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), R);
    gr.addColorStop(0, `rgba(255, 240, 170, ${a})`); gr.addColorStop(1, "rgba(255, 200, 80, 0)");
    c.fillStyle = gr; c.beginPath(); c.arc(X(x), Y(y), R, 0, 2 * Math.PI); c.fill();
  }
  // Logaritmisk måler for svar som kan ha mange størrelsesordener. Tegnes ikke i startbildet (u = 0), siden
  // skalaen er lagt rundt fasit. Markøren glir ut til svaret, og fasit vises når animasjonen er ferdig (u = 1).
  function logmaaler(d, o) {
    if (!(o.u > 0) || !(o.svar > 0)) return;
    const lo = o.fasit / 6, hi = o.fasit * 6, L = (v) => Math.log(v), ferdig = o.u >= 1;
    const xv = (v) => o.x0 + ((o.x1 - o.x0) * (L(Math.min(Math.max(v, lo), hi)) - L(lo))) / (L(hi) - L(lo));
    const v = Math.exp(L(lo) + (L(o.svar) - L(lo)) * o.u);
    skala(d, { x0: o.x0, x1: o.x1, y: o.y, xv, min: lo, max: hi, merker: [], fmt: o.fmt, etikett: o.etikett,
      lo: ferdig ? o.fasit * (1 - TREFF.TREFFGRENSE) : null, hi: o.fasit * (1 + TREFF.TREFFGRENSE),
      mal: ferdig ? o.fasit : null, malTekst: `riktig: ${o.fmt(o.fasit)}`,
      verdi: v, verdiTekst: ferdig ? `ditt svar: ${o.fmt(o.svar)}` : o.fmt(v) });
  }
  TREFF.fig = { rute, pil, skala, logmaaler, termometer, lysfarge, spekter, linje, foton, stjerne, stjernefarge, planet, kjerne, glimt };
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js"));
