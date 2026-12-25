// Del 1: Elektron i en uendelig dyp brønn (boks) med bredden L. λ = 2L/n, p = h/λ og E_n = n²h²/(8mL²).
// ψ_n = √(2/L)·sin(nπx/L). Posisjonen trekkes tilfeldig etter |ψ|².
// Del 2: En plan elektronbølge med energien E treffer en barriere med høyden V og bredden a. ψ og ψ' er kontinuerlige i kantene.
// Løsningen regnes bakover fra den overførte bølgen, og gir sannsynligheten T = 1/|A|² når den overførte har amplituden 1.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  if (!$("kb1-scene")) return;
  const HC = 1239.84, E1NM = 0.376030, K1 = 5.12317;   // hc i eV·nm, h²/(8mₑ) i eV·nm², √(2mₑ·1 eV)/ħ i nm⁻¹

  // ---------- Del 1 ----------
  let L, n, vis, treff = [], sisteX = null;
  const l1 = Sim.lerret($("kb1-scene"), tegnBoks);
  const En = (k) => E1NM * k * k / (L * L);
  function les1() {
    L = Sim.verdi("kb1-l", (x) => komma(x, 2) + " nm"); n = Sim.verdi("kb1-n", (x) => komma(x)); vis = $("kb1-vis").value;
  }
  function maal(antall) {
    for (let i = 0; i < antall && treff.length < 20000; i++) { let x; do x = Math.random(); while (Math.random() > Math.sin(n * Math.PI * x) ** 2); treff.push(x); sisteX = x; }
    tegnBoks(); tall1();
  }
  function tegnBoks() {
    if (!l1.b) return;
    const c = l1.ctx, f = l1.f, b = l1.b, h = l1.h; l1.tom();
    // Energinivåene til venstre
    const xa = b < 480 ? 46 : 62, xe = b * 0.34, y0 = h - 30, y1 = 34, ey = (k) => y0 - (y0 - y1) * k * k / 36, tx = xe + 6;
    c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(xa, y1 - 12); c.lineTo(xa, y0); c.lineTo(xe, y0); c.stroke();
    c.font = "12px " + Sim.SANS; c.textBaseline = "middle";
    for (let k = 1; k <= 6; k++) {
      c.strokeStyle = k === n ? f.f1 : f["rute-sterk"]; c.lineWidth = k === n ? 3.5 : 2; c.beginPath(); c.moveTo(xa + 4, ey(k)); c.lineTo(xe - 4, ey(k)); c.stroke();
      if (k > 1 || h > 200) { c.fillStyle = k === n ? f.f1 : f.dempet; c.textAlign = "right"; c.fillText(Sim.tall(En(k), 3), xa - 6, ey(k) - (k === 1 ? 2 : 0)); }
      if (k > 2 || h > 260) { c.textAlign = "left"; c.fillText("n = " + k, tx - 4, ey(k)); }
    }
    c.fillStyle = f.dempet; c.textAlign = "left"; c.textBaseline = "top"; c.fillText("E / eV", 6, 4); c.textAlign = "center"; c.textBaseline = "bottom"; c.fillText("energinivåer", (xa + xe) / 2, h - 8);
    if (n > 1) Tegn.pil(c, xa + (xe - xa) * 0.72, ey(n), xa + (xe - xa) * 0.72, ey(n - 1), f.f2, 2);
    // Boksen til høyre
    const bx0 = b * 0.49, bx1 = b - 26, m = (y0 + y1) / 2, px = (x) => bx0 + x * (bx1 - bx0);
    c.fillStyle = f["rute-sterk"]; c.fillRect(bx0 - 10, y1 - 14, 10, y0 - y1 + 14); c.fillRect(bx1, y1 - 14, 10, y0 - y1 + 14);
    const psi = vis === "psi", amp = (y0 - y1) * (psi ? 0.42 : 0.8), bunn = psi ? m : y0;
    // Målingene som søyler
    if (treff.length) {
      const N = 48, s = new Array(N).fill(0); for (const x of treff) s[Math.min(N - 1, Math.floor(x * N))]++;
      const sk = treff.length < 60 ? (y0 - y1) * 0.05 : (y0 - y1) * 0.8 * N / (2 * treff.length); c.fillStyle = f.f2; c.globalAlpha = 0.4;
      s.forEach((v, i) => { const hh = Math.min(y0 - y1 + 10, v * sk); c.fillRect(px(i / N) + 0.5, y0 - hh, (bx1 - bx0) / N - 1, hh); }); c.globalAlpha = 1;
    }
    c.strokeStyle = f.rute; c.lineWidth = 1; c.beginPath(); c.moveTo(bx0, bunn); c.lineTo(bx1, bunn); c.stroke();
    const kurve = (fn, farge, br, st) => { c.strokeStyle = farge; c.lineWidth = br; c.setLineDash(st || []); c.beginPath(); for (let i = 0; i <= 240; i++) { const y = bunn - amp * fn(Math.sin(n * Math.PI * i / 240)); i ? c.lineTo(px(i / 240), y) : c.moveTo(px(0), y); } c.stroke(); c.setLineDash([]); };
    if (psi) { kurve((s) => -s, f["rute-sterk"], 1.5, [5, 4]); kurve((s) => s, f.f1, 3); } else kurve((s) => s * s, f.f1, 3);
    if (sisteX !== null) { c.fillStyle = f.f2; c.beginPath(); c.arc(px(sisteX), y0, 6, 0, 7); c.fill(); }
    c.fillStyle = f.blekk; c.font = "13px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "top"; c.fillText(psi ? "bølgefunksjonen ψ" : "sannsynligheten |ψ|²", (bx0 + bx1) / 2, 4);
    c.fillStyle = f.dempet; c.textBaseline = "bottom"; c.font = "12px " + Sim.SANS; c.fillText("0", bx0, h - 8); Sim.hold(l1, komma(L, 2) + " nm", bx1, h - 8);
  }
  function tall1() {
    $("kb1-e").textContent = Sim.tall(En(n), 3) + " eV"; $("kb1-lam").textContent = Sim.tall(2 * L / n, 3) + " nm"; $("kb1-p").textContent = Sim.tall(6.626e-34 * n / (2 * L * 1e-9), 3) + " kg m/s";
    $("kb1-foton").textContent = n > 1 ? Sim.tall(HC / (En(n) - En(n - 1)), 3) + " nm" : "laveste nivå"; $("kb1-ant").textContent = komma(treff.length);
  }
  const ny1 = () => { treff = []; sisteX = null; les1(); tegnBoks(); tall1(); };
  for (const id of ["kb1-l", "kb1-n"]) $(id).addEventListener("input", ny1);
  $("kb1-vis").addEventListener("input", () => { les1(); tegnBoks(); });
  $("kb1-maal").addEventListener("click", () => maal(1)); $("kb1-maal1000").addEventListener("click", () => maal(1000)); $("kb1-nullstill").addEventListener("click", ny1);
  ny1();

  // ---------- Del 2 ----------
  let E, V, a, sann, S, fase = 0, inn = 0, gjennom = 0;
  const l2 = Sim.lerret($("kb2-scene"), tegnBarriere), lg = Sim.lerret($("kb2-graf"), tegnT);
  // Løsningen: returnerer psi(x) som [re, im] med innkommende amplitude 1, og sannsynligheten T
  function los(E, V, a) {
    const k = K1 * Math.sqrt(E), q2 = V - E, q = K1 * Math.sqrt(Math.abs(q2));
    const CS = (y) => (Math.abs(q2) < 1e-9 ? [1, y] : q2 > 0 ? [Math.cosh(q * y), Math.sinh(q * y) / q] : [Math.cos(q * y), Math.sin(q * y) / q]);
    // ψ(a) = 1 og ψ'(a) = ik. Inne i barrieren er ψ(x) = C(y) + ik·S(y) med y = x − a.
    const [C0, S0] = CS(-a), dC = (q2 > 0 ? q * q : -q * q) * S0;   // C' = ±q²·S, S' = C
    // ψ0 = C0 + ik·S0 og ψ0' = dC + ik·C0. A = (ψ0 + ψ0'/(ik))/2, B = (ψ0 − ψ0'/(ik))/2
    const A = [C0, (k * S0 - dC / k) / 2], B = [0, (k * S0 + dC / k) / 2], n2 = A[0] ** 2 + A[1] ** 2, del = ([r, i]) => [(r * A[0] + i * A[1]) / n2, (i * A[0] - r * A[1]) / n2];
    const Bn = del(B), t = del([1, 0]);
    const psi = (x) => {
      if (x < 0) { const c = Math.cos(k * x), s = Math.sin(k * x); return [c + Bn[0] * c + Bn[1] * s, s + Bn[1] * c - Bn[0] * s]; }
      if (x <= a) { const [C, Sx] = CS(x - a); return del([C, k * Sx]); }
      const c = Math.cos(k * (x - a)), s = Math.sin(k * (x - a)); return [t[0] * c - t[1] * s, t[1] * c + t[0] * s];
    };
    return { T: 1 / n2, psi, k, q };
  }
  function les2() {
    E = Sim.verdi("kb2-e", (x) => komma(x, 1) + " eV"); V = Sim.verdi("kb2-v", (x) => komma(x, 1) + " eV"); a = Sim.verdi("kb2-a", (x) => komma(x, 2) + " nm"); sann = $("kb2-vis").value === "sann"; S = los(E, V, a);
  }
  const X0 = -1.6, X1 = 2.6;
  function tegnBarriere() {
    if (!l2.b) return;
    const c = l2.ctx, f = l2.f, b = l2.b, h = l2.h; l2.tom();
    const v = b < 480 ? 34 : 44, px = (x) => v + (x - X0) / (X1 - X0) * (b - v - 10), y0 = h - 26, sk = (y0 - 40) / 10.5, py = (e) => y0 - e * sk;
    c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(v, 22); c.lineTo(v, y0); c.lineTo(b - 6, y0); c.stroke();
    c.font = "11px " + Sim.MONO; c.fillStyle = f.dempet; c.textAlign = "right"; c.textBaseline = "middle"; for (const e of [0, 2, 4, 6, 8, 10]) c.fillText(e, v - 6, py(e));
    c.font = "12px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "top"; c.fillText("energi / eV", 6, 4);
    // Barrieren
    c.fillStyle = f.dempet; c.globalAlpha = 0.28; c.fillRect(px(0), py(V), px(a) - px(0), y0 - py(V)); c.globalAlpha = 1; c.strokeStyle = f.dempet; c.lineWidth = 2; if (V > 0) c.strokeRect(px(0), py(V), px(a) - px(0), y0 - py(V));
    // Energien til elektronet og bølgen rundt den
    c.strokeStyle = f["rute-sterk"]; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(v, py(E)); c.lineTo(b - 6, py(E)); c.stroke(); c.setLineDash([]);
    const amp = Math.min(h * 0.085, 26), co = Math.cos(fase), si = Math.sin(fase), n = 700, del = [[X0, 0, f.f1], [0, a, f.blekk], [a, X1, f.f2]];
    c.save(); c.beginPath(); c.rect(v, 0, b, y0); c.clip();
    for (const [u, w, farge] of del) {
      const pkt = []; for (let i = 0, m = Math.max(12, Math.round(n * (w - u) / (X1 - X0))); i <= m; i++) { const x = u + (w - u) * i / m, [r, im] = S.psi(Math.min(Math.max(x, u + 1e-9), w - 1e-9)); pkt.push([px(x), py(E) - amp * (sann ? r * r + im * im : r * co + im * si)]); }
      if (sann) { c.fillStyle = farge; c.globalAlpha = 0.25; c.beginPath(); c.moveTo(pkt[0][0], py(E)); for (const p of pkt) c.lineTo(...p); c.lineTo(pkt[pkt.length - 1][0], py(E)); c.fill(); c.globalAlpha = 1; }
      c.strokeStyle = farge; c.lineWidth = 2.6; c.beginPath(); pkt.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke();
    }
    c.restore();
    c.font = "13px " + Sim.SANS; c.fillStyle = f.dempet; c.textAlign = "center"; c.textBaseline = "top"; if (V > 0) Sim.hold(l2, "barriere", px(a / 2), 4);
    c.textBaseline = "bottom"; c.fillStyle = f.f1; Sim.hold(l2, b < 480 ? "inn og tilbake" : "innkommende og reflektert", (px(X0) + px(0)) / 2, h - 5); c.fillStyle = f.f2; Sim.hold(l2, "gjennom", (px(a) + b) / 2, h - 5);
  }
  function tegnT() {
    if (!lg.b) return;
    const c = lg.ctx, f = lg.f; lg.tom();
    const { px, py } = Sim.akser(lg, { x: [0, 1], y: [0, 1], xTekst: "bredde a / nm", yTekst: "T", yMerke: (v) => komma(v * 100) + " %" });
    c.strokeStyle = f.f2; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i <= 200; i++) { const T = los(E, V, i / 200).T; i ? c.lineTo(px(i / 200), py(T)) : c.moveTo(px(0), py(T)); } c.stroke();
    c.fillStyle = f.blekk; c.beginPath(); c.arc(px(a), py(S.T), 5, 0, 7); c.fill();
  }
  function tall2() {
    $("kb2-t").textContent = S.T * 100 < 1e-3 ? Sim.tall(S.T * 100, 2) + " %" : Sim.tall(S.T * 100, 3) + " %";
    $("kb2-dybde").textContent = E < V ? Sim.tall(1 / S.q, 2) + " nm" : "E ≥ V"; $("kb2-lam").textContent = Sim.tall(2 * Math.PI / S.k, 3) + " nm";
    $("kb2-ant").textContent = inn ? komma(gjennom) + " av " + komma(inn) : "–";
  }
  const tegn2 = () => { tegnBarriere(); tegnT(); tall2(); };
  Sim.avspiller({ knapp: $("kb2-start"), lerret: $("kb2-scene"), steg(dt) { fase += dt * 3.2; tegnBarriere(); return true; } });
  for (const id of ["kb2-e", "kb2-v", "kb2-a"]) $(id).addEventListener("input", () => { inn = gjennom = 0; les2(); tegn2(); });
  $("kb2-vis").addEventListener("input", () => { les2(); tegn2(); });
  $("kb2-send").addEventListener("click", () => { for (let i = 0; i < 1000; i++) if (Math.random() < S.T) gjennom++; inn += 1000; tall2(); });
  les2(); tegn2();
})();
