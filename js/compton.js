// Comptonspredning. Et foton med bølgelengden λ treffer et elektron i ro. Fra bevaring av energi og bevegelsesmengde:
// λ' − λ = λ_C(1 − cos θ), der λ_C = h/(mc) = 2,426 pm. Elektronet får E_k = hc/λ − hc/λ', og retningen φ er gitt ved
// cot φ = (1 + λ_C/λ)·tan(θ/2). Alle energier er i keV, og bølgelengder i pm: hc = 1239,84 keV·pm.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("ct-scene");
  if (!el) return;
  const LC = 2.4263, HC = 1239.84, MC2 = 511.0, H = 6.626e-34, C = 2.998e8;
  let lam, th, lam2, E, E2, Ek, phi, beta, t = 0, punkt = [];
  const ls = Sim.lerret(el, tegnScene), lv = Sim.lerret($("ct-vektor"), tegnVektor), lg = Sim.lerret($("ct-graf"), tegnGraf);
  function les() {
    lam = Sim.verdi("ct-lam", (x) => komma(x) + " pm"); th = Sim.verdi("ct-th", (x) => komma(x) + "°") * Math.PI / 180;
    lam2 = lam + LC * (1 - Math.cos(th)); E = HC / lam; E2 = HC / lam2; Ek = E - E2;
    phi = th < 1e-9 ? Math.PI / 2 : Math.atan2(1, (1 + LC / lam) * Math.tan(th / 2)); beta = Math.sqrt(1 - 1 / (1 + Ek / MC2) ** 2);
  }
  const T = 3.2;
  function steg(dt) { t = Math.min(T, t + dt); tegnScene(); return t < T; }
  const nullstill = () => { t = 0; tegnScene(); };
  const avspiller = Sim.avspiller({ knapp: $("ct-start"), steg, nullstill, lerret: el, tekster: { klar: "Send et foton", ferdig: "Send et til" } });

  // Bølgelengden på skjermen: riktig rekkefølge, men endringen er forstørret 4 ganger så den synes
  const pxB = (l) => 7 + l * 0.2;
  function pakke(c, x, y, vx, vy, bl, farge) {
    const n = 90, len = Math.max(46, bl * 4.5); c.strokeStyle = farge; c.lineWidth = 2.4; c.beginPath();
    for (let i = 0; i <= n; i++) { const s = -len * i / n, a = 11 * Math.sin(2 * Math.PI * s / bl) * Math.sin(Math.PI * i / n), px = x + vx * s - vy * a, py = y + vy * s + vx * a; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke();
  }
  function tegnScene() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f, b = ls.b, h = ls.h; ls.tom();
    const cx = b * 0.44, cy = h * 0.52, r = Math.min(b * 0.4, h * 0.4), v = (b * 0.44 + 40) / 1.3, ta = 1.3;
    // Retningene
    c.strokeStyle = f["rute-sterk"]; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(0, cy); c.lineTo(b, cy); c.stroke(); c.setLineDash([]);
    const ux = Math.cos(th), uy = -Math.sin(th), ex = Math.cos(phi), ey = Math.sin(phi);
    c.globalAlpha = 0.5; c.strokeStyle = f.f1; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + ux * r * 1.5, cy + uy * r * 1.5); c.stroke(); c.strokeStyle = f.f2; if (th > 0.001) { c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + ex * r * 1.5, cy + ey * r * 1.5); c.stroke(); } c.globalAlpha = 1;
    // Vinklene
    const ra = Math.min(38, r * 0.4); c.lineWidth = 1.8; c.strokeStyle = f.f1; c.beginPath(); c.arc(cx, cy, ra, -th, 0); c.stroke(); if (th > 0.001) { c.strokeStyle = f.f2; c.beginPath(); c.arc(cx, cy, ra * 0.8, 0, phi); c.stroke(); }
    c.font = "italic 15px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = f.f1; if (th > 0.2) c.fillText("θ", cx + (ra + 13) * Math.cos(th / 2), cy - (ra + 13) * Math.sin(th / 2)); c.fillStyle = f.f2; if (phi > 0.3 && th > 0.001) c.fillText("φ", cx + (ra * 0.8 + 13) * Math.cos(phi / 2), cy + (ra * 0.8 + 13) * Math.sin(phi / 2));
    // Detektoren på en sirkel rundt elektronet
    c.save(); c.translate(cx + ux * r * 1.02, cy + uy * r * 1.02); c.rotate(-th); c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2; c.beginPath(); c.rect(0, -13, 16, 26); c.fill(); c.stroke(); c.restore();
    if (t < ta) { pakke(c, cx - (ta - t) * v, cy, 1, 0, pxB(lam), f.f1); c.fillStyle = f.f2; c.beginPath(); c.arc(cx, cy, 8, 0, 7); c.fill(); }
    else {
      const s = (t - ta) * v; if (s < r) { c.save(); pakke(c, cx + ux * s, cy + uy * s, ux, uy, pxB(lam + (lam2 - lam) * 4), f.f1); c.restore(); }
      else { c.fillStyle = f.f1; c.globalAlpha = 0.5; c.beginPath(); c.arc(cx + ux * (r + 8), cy + uy * (r + 8), 20, 0, 7); c.fill(); c.globalAlpha = 1; }
      const se = Math.min(s * Math.max(0.12, beta), r * 1.35); c.fillStyle = f.f2; c.beginPath(); c.arc(cx + ex * se, cy + ey * se, 8, 0, 7); c.fill();
    }
    c.font = "13px " + Sim.SANS; c.textBaseline = "top"; c.textAlign = "left"; c.fillStyle = f.f1; c.fillText("Inn: λ = " + komma(lam, 1) + " pm", 8, 6); c.fillText("Ut: λ′ = " + komma(lam2, 1) + " pm", 8, 25);
    c.fillStyle = f.f2; c.textBaseline = "bottom"; c.fillText("Elektron: " + Sim.tall(Ek, 2) + " keV", 8, h - 6);
  }
  function tegnVektor() {
    if (!lv.b) return;
    const c = lv.ctx, f = lv.f, b = lv.b, h = lv.h; lv.tom();
    // p i keV/c: fotonet inn E, ut E2 i retningen θ. Elektronet får resten.
    const px = E - E2 * Math.cos(th), py = -E2 * Math.sin(th), ut = [E2 * Math.cos(th), E2 * Math.sin(th)];
    const xmin = Math.min(0, ut[0]), xmaks = Math.max(E, ut[0]), hoy = Math.max(ut[1], E * 0.25), sk = Math.min((b - 90) / (xmaks - xmin), (h - 74) / hoy), x0 = (b - (xmaks - xmin) * sk) / 2 - xmin * sk, y0 = h - 34;
    c.font = "600 13px " + Sim.SANS;
    Tegn.pil(c, x0, y0, x0 + E * sk, y0, f.blekk, 3); Tegn.pil(c, x0, y0, x0 + ut[0] * sk, y0 - ut[1] * sk, f.f1, 3); if (Ek > 1e-6) Tegn.pil(c, x0 + ut[0] * sk, y0 - ut[1] * sk, x0 + E * sk, y0, f.f2, 3);
    c.textAlign = "center"; c.textBaseline = "top"; c.fillStyle = f.blekk; Sim.hold(lv, "foton inn: h/λ", x0 + E * sk / 2, y0 + 9);
    if (th > 0.35) { c.fillStyle = f.f1; c.textAlign = ut[0] > 0 ? "right" : "left"; c.textBaseline = "bottom"; const mx = x0 + ut[0] * sk * 0.55, my = y0 - ut[1] * sk * 0.55; if (th < 2.75) Sim.hold(lv, "h/λ′", mx + (ut[0] > 0 ? -9 : -34), my - 2); c.fillStyle = f.f2; c.textAlign = "left"; if (th < 2.75) Sim.hold(lv, "elektron", x0 + (ut[0] + (E - ut[0]) * 0.42) * sk + 10, y0 - ut[1] * sk * 0.58 - 4); }
    c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "top"; c.fillText("Bevegelsesmengden er bevart", 8, 6);
  }
  // Rett linje gjennom origo
  const stigning = () => { let a = 0, b = 0; for (const [x, y] of punkt) { a += x * y; b += x * x; } return b > 0 ? a / b : NaN; };
  function tegnGraf() {
    if (!lg.b) return;
    const c = lg.ctx, f = lg.f; lg.tom();
    const { px, py } = Sim.akser(lg, { x: [0, 2], y: [0, 5.5], xTekst: "1 − cos θ", yTekst: "Δλ / pm", xSteg: 0.5 });
    const a = stigning(); if (punkt.length > 1 && isFinite(a)) { c.strokeStyle = f.f1; c.lineWidth = 2; c.beginPath(); c.moveTo(px(0), py(0)); c.lineTo(px(2), py(2 * a)); c.stroke(); }
    c.fillStyle = f.f2; for (const [x, y] of punkt) { c.beginPath(); c.arc(px(x), py(Math.max(0, y)), 4.5, 0, 7); c.fill(); }
    c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(px(1 - Math.cos(th)), py(0)); c.lineTo(px(1 - Math.cos(th)), py(5.5)); c.stroke(); c.setLineDash([]);
  }
  function tall() {
    $("ct-dl").textContent = Sim.tall(lam2 - lam, 3) + " pm"; $("ct-e").textContent = Sim.tall(E, 3) + " keV"; $("ct-e2").textContent = Sim.tall(E2, 3) + " keV"; $("ct-ek").textContent = Sim.tall(Ek, 3) + " keV";
    $("ct-phi").textContent = th < 0.001 ? "–" : komma(phi * 180 / Math.PI, 1) + "°"; $("ct-v").textContent = komma(beta, 3) + "c";
    const a = stigning(); $("ct-a").textContent = punkt.length > 1 && isFinite(a) ? komma(a, 2) + " pm" : "mål flere vinkler"; $("ct-ant").textContent = komma(punkt.length);
  }
  const tegn = () => { tegnScene(); tegnVektor(); tegnGraf(); tall(); };
  for (const id of ["ct-lam", "ct-th"]) $(id).addEventListener("input", () => { avspiller.stopp(); t = 0; les(); tegn(); });
  $("ct-lagre").addEventListener("click", () => { const g = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); punkt.push([1 - Math.cos(th), lam2 - lam + 0.1 * g]); tegnGraf(); tall(); });
  $("ct-slett").addEventListener("click", () => { punkt = []; avspiller.stopp(); nullstill(); tegnGraf(); tall(); });
  les(); tegn();
})();
