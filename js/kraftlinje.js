// Del 1: Kraftlinje. Effekten P sendes inn på en linje med spenningen U. Strømmen er I = P/U, og tapet er RI² = R(P/U)².
// Linja regnes som to ledere av aluminium (fram og tilbake), så R = ρ·2ℓ/A. Transformatorene er ideelle.
// Blir RI større enn U, kan ikke linja overføre effekten.
// Del 2: Ideell transformator. U_s/U_p = N_s/N_p og U_p·I_p = U_s·I_s. Med likespenning på primærsiden er fluksen konstant, og U_s = 0.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  if (!$("kl-scene")) return;
  const RHO = 2.65e-8, UGEN = 10e3, UHUS = 230;
  const TRINN = [230, 1000, 10e3, 22e3, 66e3, 132e3, 300e3, 420e3];
  const VALG = { hytte: { p: 4, l: 0, a: 50, u: 0 }, bygd: { p: 6.7, l: 1.5, a: 100, u: 3 }, by: { p: 8.7, l: 2.2, a: 800, u: 6 } };
  const effekt = (p) => (p >= 1e9 ? Sim.tall(p / 1e9, 3) + " GW" : p >= 1e6 ? Sim.tall(p / 1e6, 3) + " MW" : p >= 1e3 ? Sim.tall(p / 1e3, 3) + " kW" : Sim.tall(p, 3) + " W");
  const volt = (u) => (u >= 1e3 ? komma(u / 1e3) + " kV" : komma(u) + " V");
  const amp = (i) => (i >= 1e4 ? Sim.tall(i / 1e3, 3) + " kA" : Sim.tall(i, 3) + " A");
  const rund2 = (x) => Number(x.toPrecision(2));
  let P, U, l, A, R, I, tap, andel;
  const ls = Sim.lerret($("kl-scene"), tegnScene), lg = Sim.lerret($("kl-graf"), tegnGraf);

  function les() {
    P = rund2(10 ** Sim.verdi("kl-p", (x) => effekt(rund2(10 ** x))));
    l = rund2(10 ** Sim.verdi("kl-l", (x) => komma(rund2(10 ** x), 10 ** x < 9.95 ? 1 : 0) + " km")) * 1000;
    A = Sim.verdi("kl-a", (x) => komma(x) + " mm²") * 1e-6;
    U = TRINN[Sim.verdi("kl-u", (x) => volt(TRINN[x]))];
    R = RHO * 2 * l / A; I = P / U; tap = R * I * I; andel = tap / P;
  }
  function tall() {
    const ok = andel < 1;
    $("kl-r").textContent = Sim.tall(R, 3) + " Ω";
    $("kl-i").textContent = amp(I);
    $("kl-tap").textContent = ok ? effekt(tap) : "umulig";
    $("kl-andel").textContent = ok ? Sim.tall(andel * 100, 3) + " %" : "over 100 %";
    $("kl-fram").textContent = ok ? effekt(P - tap) : "–";
    $("kl-omsetning").textContent = "1 : " + Sim.tall(U / UGEN, 2);
    $("kl-melding").textContent = ok ? "" : "Så stor strøm kan ikke gå i denne linja: Spenningsfallet RI ville vært større enn spenningen. Velg høyere spenning, kortere linje eller tykkere ledning.";
  }

  function trafo(c, f, x, y, s, storHoyre) {
    // Jernkjerne med to spoler. Spolen på høyspentsiden har flest vindinger.
    c.strokeStyle = f.dempet; c.lineWidth = s * 0.16; c.strokeRect(x - s * 0.42, y - s * 0.42, s * 0.84, s * 0.84);
    const spole = (xx, n, farge) => { c.strokeStyle = farge; c.lineWidth = 2; for (let i = 0; i < n; i++) { const yy = y + s * 0.6 * ((i + 0.5) / n - 0.5); c.beginPath(); c.moveTo(xx - s * 0.15, yy + 2); c.lineTo(xx + s * 0.15, yy - 2); c.stroke(); } };
    spole(x - s * 0.42, storHoyre ? 3 : 7, f.f1); spole(x + s * 0.42, storHoyre ? 7 : 3, f.f1);
  }
  function tegnScene() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f, b = ls.b, h = ls.h, ok = andel < 1;
    ls.tom();
    const bakke = h * 0.72, y = h * 0.4, s = Math.min(b * 0.085, h * 0.2), xk = b * 0.075, x1 = b * 0.215, x2 = b * 0.785, xb = b * 0.925;
    c.fillStyle = f.rute; c.fillRect(0, bakke, b, 2);
    // Effekten som et bånd. Tapet stiger opp fra linja som varme.
    const w = h * 0.16, wf = ok ? w * (1 - andel) : 0;
    c.fillStyle = f.f2; c.globalAlpha = 0.28;
    c.fillRect(xk, y - w / 2, x1 - xk, w);
    c.beginPath(); c.moveTo(x1, y - w / 2); c.lineTo(x2, y - (ok ? wf : 0) / 2); c.lineTo(x2, y + (ok ? wf : 0) / 2); c.lineTo(x1, y + w / 2); c.fill();
    c.fillRect(x2, y - wf / 2, xb - x2, wf); c.globalAlpha = 1;
    const glo = Math.min(1, ok ? andel * 2.2 : 1);
    for (let i = 0; i < 4; i++) {
      const x = x1 + (x2 - x1) * (i + 0.75) / 4.5, u = Math.min(1, ok ? andel * 1.6 : 1);
      if (u < 0.004) break;
      Tegn.strom(c, x, y - w * 0.55, x, y - w * 0.55 - h * (0.05 + 0.12 * Math.sqrt(u)), f.f1, 2 + 13 * Math.sqrt(u), 0.75);
    }
    // Master og ledning
    const n = b < 480 ? 2 : 4, topp = h * 0.27, m = [];
    for (let i = 0; i < n; i++) m.push(x1 + s + (x2 - x1 - 2 * s) * (i + 0.5) / n);
    c.strokeStyle = f.dempet; c.lineWidth = 2;
    for (const x of m) { const r = s * 0.24; c.beginPath(); c.moveTo(x - r, bakke); c.lineTo(x, topp); c.lineTo(x + r, bakke); c.moveTo(x - r * 1.5, y); c.lineTo(x + r * 1.5, y); c.moveTo(x - r * 0.62, h * 0.55); c.lineTo(x + r * 0.62, h * 0.55); c.stroke(); }
    c.strokeStyle = glo > 0.03 ? f.f1 : f.blekk; c.lineWidth = 2 + 2.5 * glo;
    const pk = [x1 + s * 0.6, ...m, x2 - s * 0.6];
    c.beginPath(); c.moveTo(pk[0], y); for (let i = 1; i < pk.length; i++) c.quadraticCurveTo((pk[i - 1] + pk[i]) / 2, y + h * 0.05, pk[i], y); c.stroke();
    c.strokeStyle = f.blekk; c.lineWidth = 2; c.beginPath(); c.moveTo(xk, y); c.lineTo(x1 - s * 0.6, y); c.moveTo(x2 + s * 0.6, y); c.lineTo(xb, y); c.stroke();
    trafo(c, f, x1, y, s, U >= UGEN); trafo(c, f, x2, y, s, false);
    // Kraftverket (demning og vann) og husene
    c.fillStyle = f.f2; c.globalAlpha = 0.5; c.fillRect(0, h * 0.44, xk - s * 0.1, bakke - h * 0.44); c.globalAlpha = 1;
    c.fillStyle = f.dempet; c.beginPath(); c.moveTo(xk - s * 0.15, h * 0.36); c.lineTo(xk + s * 0.1, h * 0.36); c.lineTo(xk + s * 0.42, bakke); c.lineTo(xk - s * 0.15, bakke); c.fill();
    const lys = ok ? 1 - andel : 0;
    for (const [dx, sk] of b < 480 ? [[0, 1]] : [[-0.42, 0.8], [0.4, 1]]) {
      const hx = xb + dx * s, r = s * 0.36 * sk, tk = bakke - r * 1.5;
      c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 1.8;
      c.beginPath(); c.rect(hx - r, tk, 2 * r, r * 1.5); c.fill(); c.stroke();
      c.fillStyle = f.dempet; c.beginPath(); c.moveTo(hx - r * 1.25, tk); c.lineTo(hx, tk - r); c.lineTo(hx + r * 1.25, tk); c.fill();
      c.fillStyle = "#ffcf3a"; c.globalAlpha = 0.1 + 0.9 * lys; c.fillRect(hx - r * 0.5, tk + r * 0.4, r, r * 0.6); c.globalAlpha = 1; c.strokeRect(hx - r * 0.5, tk + r * 0.4, r, r * 0.6);
    }
    // Tekst
    c.font = "12px " + Sim.SANS; c.textBaseline = "top"; c.fillStyle = f.dempet; c.textAlign = "center";
    const smal = b < 480, yt = bakke + 8;
    Sim.hold(ls, "kraftverk", xk, yt); if (!smal) { c.fillText("transformator", x1, yt); c.fillText("transformator", x2, yt); }
    Sim.hold(ls, $("kl-hvem").selectedOptions[0].dataset.navn, xb, yt);
    c.fillStyle = f.blekk; c.font = "600 13px " + Sim.SANS;
    Sim.hold(ls, "10 kV", xk, yt + 17); Sim.hold(ls, "230 V", xb, yt + 17);
    c.fillText("U = " + volt(U), b / 2, yt + 2); c.fillText("I = " + amp(I), b / 2, yt + 20);
    c.textBaseline = "top"; c.fillStyle = f.f2; c.textAlign = "left"; c.fillText("Inn: " + effekt(P), 8, 6);
    c.textAlign = "right"; c.fillText(ok ? "Fram: " + effekt(P - tap) : "Fram: ingenting", b - 8, 6);
    c.fillStyle = f.f1; c.textAlign = "center"; c.fillText(ok ? "Tap: " + (andel < 0.001 ? "under 0,1" : Sim.tall(andel * 100, 2)) + " %" : "Går ikke", b / 2, smal ? 24 : 6);
  }
  function tegnGraf() {
    if (!lg.b) return;
    const c = lg.ctx, f = lg.f; lg.tom();
    const { px, py } = Sim.akser(lg, { x: [100, 1e6], y: [0, 100], logX: true, xMerke: (v) => volt(v).replace("1000 kV", "1 MV"), yMerke: (v) => komma(v), yTekst: "tap / %", marg: { h: 28 } });
    c.font = "11px " + Sim.MONO; c.fillStyle = f.dempet; c.textAlign = "right"; c.textBaseline = "top"; c.fillText("spenning U", px(1e6) - 4, 24);
    c.strokeStyle = f.f1; c.lineWidth = 2.5; c.beginPath(); let start = true;
    for (let i = 0; i <= 400; i++) { const u = 10 ** (2 + 4 * i / 400), a = R * P / (u * u) * 100; if (a > 100) continue; if (start) { c.moveTo(px(Math.sqrt(R * P)), py(100)); start = false; } c.lineTo(px(u), py(a)); }
    c.stroke();
    const ug = Math.sqrt(R * P);
    if (ug > 100) { c.fillStyle = f.dempet; c.globalAlpha = 0.14; c.fillRect(px(100), py(100), px(Math.min(1e6, ug)) - px(100), py(0) - py(100)); c.globalAlpha = 1; if (px(ug) - px(100) > 90) { c.font = "12px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("umulig", (px(100) + px(ug)) / 2, py(50)); } }
    c.fillStyle = f.blekk; c.beginPath(); c.arc(px(U), py(Math.min(100, andel * 100)), 5.5, 0, 2 * Math.PI); c.fill();
  }
  const tegn = () => { tegnScene(); tegnGraf(); tall(); };
  for (const id of ["kl-p", "kl-l", "kl-a", "kl-u"]) $(id).addEventListener("input", () => { les(); tegn(); });
  $("kl-hvem").addEventListener("change", () => { const v = VALG[$("kl-hvem").value];
    // Verdiene blir også standardverdier, så «Vis for klassen» tar med de glidebryterne som er endret etter valget
    for (const k of ["p", "l", "a", "u"]) { const e = $("kl-" + k); e.defaultValue = v[k]; e.value = v[k]; }
    les(); tegn();
  });
  les(); tegn();

  // ---------- Del 2: transformatoren ----------
  let up, np, ns, last, like, tid = 0;
  const lt = Sim.lerret($("tr-scene"), tegnTrafo), lk = Sim.lerret($("tr-graf"), tegnKurver);
  function lesT() {
    up = Sim.verdi("tr-u", (x) => komma(x) + " V"); np = Sim.verdi("tr-np", (x) => komma(x)); ns = Sim.verdi("tr-ns", (x) => komma(x));
    last = Sim.verdi("tr-r", (x) => komma(x) + " Ω"); like = $("tr-type").value === "like";
  }
  const us = () => (like ? 0 : up * ns / np);
  const av = Sim.avspiller({ knapp: $("tr-start"), lerret: $("tr-scene"), steg(dt) { tid += dt * 0.4; tegnTrafo(); tegnKurver(); return true; } });
  function tegnTrafo() {
    if (!lt.b) return;
    const c = lt.ctx, f = lt.f, b = lt.b, h = lt.h; lt.tom();
    const cx = b / 2, cy = h * 0.52, kb = Math.min(b * 0.36, h * 0.95), kh = h * 0.7, t = Math.min(kb, kh) * 0.17, xv = cx - kb / 2, xh = cx + kb / 2;
    c.strokeStyle = f["rute-sterk"]; c.lineWidth = t; c.lineJoin = "round"; c.strokeRect(xv, cy - kh / 2, kb, kh);
    // Fluksen i kjernen
    const fl = like ? 1 : Math.sin(2 * Math.PI * tid + 0.5);
    c.strokeStyle = f.f2; c.lineWidth = 1 + 4 * Math.abs(fl); c.globalAlpha = 0.25 + 0.7 * Math.abs(fl); c.strokeRect(xv, cy - kh / 2, kb, kh); c.globalAlpha = 1;
    if (Math.abs(fl) > 0.1) { const d = 26 * Math.sign(fl); Tegn.pil(c, cx - d, cy - kh / 2, cx + d, cy - kh / 2, f.f2, 3); Tegn.pil(c, cx + d, cy + kh / 2, cx - d, cy + kh / 2, f.f2, 3); }
    // Spolene: opptil 24 streker, i samme forhold som vindingstallene
    const skala = 22 / Math.max(np, ns), hs = kh * 0.62;
    const spole = (x, n, farge, ut) => {
      const a = Math.max(2, Math.round(n * skala)), hh = Math.max(8, hs * a / 22); c.strokeStyle = farge; c.lineWidth = 2.2;
      for (let i = 0; i < a; i++) { const y = cy + hh * ((i + 0.5) / a - 0.5); c.beginPath(); c.moveTo(x - t * 0.85, y + 2.5); c.lineTo(x + t * 0.85, y - 2.5); c.stroke(); }
      const ex = ut < 0 ? Math.max(16, b * 0.1) : Math.min(b - 16, b * 0.9);
      c.lineWidth = 2; c.beginPath(); c.moveTo(x + ut * t * 0.85, cy - hh / 2); c.lineTo(ex, cy - hh / 2 - 6); c.moveTo(x + ut * t * 0.85, cy + hh / 2); c.lineTo(ex, cy + hh / 2 + 6); c.moveTo(ex, cy - hh / 2 - 6); c.lineTo(ex, cy + hh / 2 + 6); c.stroke();
      return ex;
    };
    const e1 = spole(xv, np, f.blekk, -1), e2 = spole(xh, ns, f.f1, 1);
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2; c.beginPath(); c.arc(e1, cy, 12, 0, 2 * Math.PI); c.fill(); c.stroke();
    c.beginPath(); if (like) { c.moveTo(e1 - 6, cy - 3); c.lineTo(e1 + 6, cy - 3); c.moveTo(e1 - 6, cy + 3); c.lineTo(e1 + 6, cy + 3); } else { c.moveTo(e1 - 7, cy); c.quadraticCurveTo(e1 - 3.5, cy - 9, e1, cy); c.quadraticCurveTo(e1 + 3.5, cy + 9, e1 + 7, cy); } c.stroke();
    const Pn = us() ** 2 / last; c.fillStyle = "#ffcf3a"; c.globalAlpha = Pn > 0 ? Math.min(1, 0.15 + Math.sqrt(Pn / 100) * (like ? 0 : Math.abs(Math.cos(2 * Math.PI * tid + 0.5)))) : 0.05; c.beginPath(); c.arc(e2, cy, 12, 0, 2 * Math.PI); c.fill(); c.globalAlpha = 1; c.stroke();
    c.beginPath(); c.moveTo(e2 - 8, cy - 8); c.lineTo(e2 + 8, cy + 8); c.moveTo(e2 + 8, cy - 8); c.lineTo(e2 - 8, cy + 8); c.stroke();
    c.font = "13px " + Sim.SANS; c.textBaseline = "top"; c.fillStyle = f.blekk; c.textAlign = "left"; c.fillText("Primær: " + komma(np) + " vindinger", 8, 5);
    c.textAlign = "right"; c.fillStyle = f.f1; c.fillText(b < 420 ? "Sekundær: " + komma(ns) : "Sekundær: " + komma(ns) + " vindinger", b - 8, 5);
    c.textAlign = "center"; c.fillStyle = f.f2; c.textBaseline = "middle"; c.fillText(like ? "fast fluks" : "fluks Φ", cx, cy);
  }
  function tegnKurver() {
    if (!lk.b) return;
    const c = lk.ctx, f = lk.f; lk.tom();
    const r2 = Math.SQRT2, y = Math.max(up, us(), 1) * (like ? 1.3 : r2 * 1.15), T = 40;
    const { px, py } = Sim.akser(lk, { x: [0, T], y: [-y, y], xTekst: "t / ms", yTekst: "U / V", marg: { v: 56 } });
    const kurve = (a, farge, dc) => { c.strokeStyle = farge; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= 300; i++) { const x = T * i / 300, v = dc ? a : a * r2 * Math.cos(2 * Math.PI * x / 20); i ? c.lineTo(px(x), py(v)) : c.moveTo(px(x), py(v)); } c.stroke(); };
    kurve(up, f.blekk, like); kurve(us(), f.f1, like);
  }
  function tallT() {
    const u = us(), i = u / last;
    $("tr-us").textContent = Sim.tall(u, 3) + " V"; $("tr-is").textContent = Sim.tall(i, 3) + " A";
    $("tr-ip").textContent = like ? "ikke gitt av N" : Sim.tall(i * u / up, 3) + " A"; $("tr-p").textContent = Sim.tall(u * i, 3) + " W";
    $("tr-melding").textContent = like ? "Med likespenning er fluksen konstant, så det induseres ingen spenning i sekundærspolen. Strømmen i primærspolen er bare begrenset av resistansen i spolen, og den kan bli så stor at spolen brenner opp." : "";
  }
  for (const id of ["tr-u", "tr-np", "tr-ns", "tr-r", "tr-type"]) $(id).addEventListener("input", () => { lesT(); tegnTrafo(); tegnKurver(); tallT(); });
  lesT(); tegnTrafo(); tegnKurver(); tallT();
})();
