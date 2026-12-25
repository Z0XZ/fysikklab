// Varmepumpe mot panelovn. Varmebehovet til huset er G·(T_inne − T_ute).
// En ideell varmepumpe har effektfaktoren T_varm/(T_varm − T_kald) med temperaturene i kelvin. Ekte pumper når omtrent
// 45 % av dette, og det tallet brukes her. T_varm er temperaturen på varmen pumpa leverer (gulvvarme, luft eller radiatorer),
// og T_kald er temperaturen i uteluften eller i borehullet. Energibevaring: Q_varm = Q_kald + W.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("vp-scene");
  if (!el) return;
  const ANDEL = 0.45, TBERG = 5, K0 = 273.15, DOGN = 10;   // ett døgn varer 10 sekunder
  let Tu, Ti, Ta, G, kilde, pris, Q, cop, ideell, W, tid = 0, kWhP = 0, kWhO = 0, fase = 0;
  const ls = Sim.lerret(el, tegnScene), lg = Sim.lerret($("vp-graf"), tegnGraf);

  const kald = (tu) => (kilde === "berg" ? TBERG : tu);
  const copVed = (tu) => (ANDEL * (Ta + K0)) / (Ta - kald(tu));
  function les() {
    Tu = Sim.verdi("vp-tu", (x) => komma(x) + " °C"); Ti = Sim.verdi("vp-ti", (x) => komma(x) + " °C"); Ta = Sim.verdi("vp-ta", (x) => komma(x) + " °C");
    G = Sim.verdi("vp-g", (x) => komma(x) + " W/K"); pris = Sim.verdi("vp-pris", (x) => komma(x, 2) + " kr/kWh"); kilde = $("vp-kilde").value;
    Q = Math.max(0, G * (Ti - Tu)); cop = copVed(Tu); ideell = cop / ANDEL; W = Q / cop;
  }
  function steg(dt) {
    const h = dt / DOGN * 24; tid += h; kWhP += W * h / 1000; kWhO += Q * h / 1000; fase += dt;
    tegnScene(); tall(); return true;
  }
  const avspiller = Sim.avspiller({ knapp: $("vp-start"), steg, lerret: el });
  const nullstill = () => { avspiller.stopp(); tid = kWhP = kWhO = 0; tegn(); };
  const tegn = () => { tegnScene(); tegnGraf(); tall(); };
  const kW = (w) => Sim.tall(w / 1000, 3) + " kW";

  function tegnScene() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f, b = ls.b, h = ls.h; ls.tom();
    const bakke = h * 0.86, hx = b * 0.6, hb = b * 0.36, vt = h * 0.36, mork = f.papir < "#888888";
    // Luft og bakke
    const kulde = Math.max(0, Math.min(1, (10 - Tu) / 35));
    c.fillStyle = "#4f93d6"; c.globalAlpha = 0.1 + 0.2 * kulde; c.fillRect(0, 0, b, bakke); c.globalAlpha = 1;
    c.fillStyle = f["rute-sterk"]; c.fillRect(0, bakke, b, h - bakke);
    if (Tu <= 0) { c.fillStyle = mork ? "#cfe0f2" : "#ffffff"; c.fillRect(0, bakke - 3, b, 6); }
    // Huset
    c.fillStyle = f.flate; c.fillRect(hx, vt, hb, bakke - vt);
    c.fillStyle = f.f1; c.globalAlpha = 0.07 + 0.12 * Math.max(0, (Ti - 15) / 10); c.fillRect(hx, vt, hb, bakke - vt); c.globalAlpha = 1;
    c.strokeStyle = f.blekk; c.lineWidth = 5; c.strokeRect(hx, vt, hb, bakke - vt);
    c.fillStyle = f.dempet; c.beginPath(); c.moveTo(hx - b * 0.025, vt); c.lineTo(hx + hb / 2, h * 0.14); c.lineTo(hx + hb + b * 0.025, vt); c.closePath(); c.fill();
    // Varmen huset taper, ut av høyre vegg
    // Kretsen: fordamper ute, kompressor øverst, kondensator inne, ventil nederst
    const xl = b * 0.33, xr = hx + hb * 0.3, yo = h * 0.5, yn = h * 0.76, s = Math.min(b * 0.03, 17), skala = Math.min(h * 0.2, b * 0.11) / 9000;
    if (kilde === "berg") { c.strokeStyle = f.f2; c.lineWidth = 3; c.beginPath(); c.moveTo(xl - 8, yn - 6); c.lineTo(xl - 8, h - 6); c.lineTo(xl + 8, h - 6); c.lineTo(xl + 8, yn - 6); c.stroke(); }
    c.lineWidth = 4; c.lineJoin = "round";
    c.strokeStyle = f.f1; c.beginPath(); c.moveTo((xl + xr) / 2, yo); c.lineTo(xr, yo); c.lineTo(xr, yn); c.lineTo((xl + xr) / 2, yn); c.stroke();
    c.strokeStyle = f.f2; c.beginPath(); c.moveTo((xl + xr) / 2, yn); c.lineTo(xl, yn); c.lineTo(xl, yo); c.lineTo((xl + xr) / 2, yo); c.stroke();
    const sikk = (x, farge) => { c.strokeStyle = farge; c.lineWidth = 3; c.beginPath(); const n = 6, a = yo + (yn - yo) * 0.2, e = yn - (yn - yo) * 0.2; c.moveTo(x, a); for (let i = 0; i < n; i++) c.lineTo(x + (i % 2 ? -1 : 1) * s * 0.7, a + (e - a) * (i + 0.5) / n); c.lineTo(x, e); c.stroke(); };
    c.fillStyle = f.flate; for (const x of [xl, xr]) c.fillRect(x - s, yo + (yn - yo) * 0.14, 2 * s, (yn - yo) * 0.72);
    sikk(xl, f.f2); sikk(xr, f.f1);
    // Prikkene er arbeidsmediet
    const br = xr - xl, ho = yn - yo, om = 2 * (br + ho);
    for (let i = 0; i < 16; i++) { const q = (i / 16 * om + fase * 60) % om, p = q < br ? [xl + q, yo] : q < br + ho ? [xr, yo + q - br] : q < 2 * br + ho ? [xr - (q - br - ho), yn] : [xl, yn - (q - 2 * br - ho)]; c.fillStyle = f.blekk; c.beginPath(); c.arc(p[0], p[1], 2.6, 0, 2 * Math.PI); c.fill(); }
    const xm = (xl + xr) / 2; c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2;
    c.beginPath(); c.arc(xm, yo, s, 0, 2 * Math.PI); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(xm - s * 0.7, yn - s * 0.6); c.lineTo(xm + s * 0.7, yn + s * 0.6); c.lineTo(xm + s * 0.7, yn - s * 0.6); c.lineTo(xm - s * 0.7, yn + s * 0.6); c.closePath(); c.fill(); c.stroke();
    // Energistrømmene. Bredden viser effekten.
    const ym = (yo + yn) / 2, bw = (w) => Math.min(h * 0.24, Math.max(1.5, w * skala));
    Tegn.strom(c, b * 0.05, ym, xl - s - 3, ym, f.f2, bw(Q - W)); Tegn.strom(c, xm, h * 0.13, xm, yo - s - 3, f.blekk, bw(W), 0.8);
    Tegn.strom(c, xr + s + 3, ym, Math.min(hx + hb - 8, xr + s + 3 + b * 0.16), ym, f.f1, bw(Q));
    // Tekst
    c.font = "600 13px " + Sim.SANS; c.textBaseline = "top"; c.textAlign = "left"; c.fillStyle = f.blekk; c.fillText("Ute " + komma(Tu) + " °C", 8, 7);
    c.textAlign = "center"; c.fillText("Inne " + komma(Ti) + " °C", hx + hb * 0.62, vt + 9);
    c.fillStyle = f.f2; c.textAlign = "left"; c.textBaseline = "bottom"; Sim.hold(ls, b < 480 ? kW(Q - W) : "Varme utenfra " + kW(Q - W), b * 0.03, ym - bw(Q - W) / 2 - 8);
    c.fillStyle = f.blekk; c.textAlign = "center"; c.fillText(b < 480 ? "Strøm " + kW(W) : "Elektrisk energi " + kW(W), xm - (b < 480 ? 6 : 0), h * 0.13 - 3 + (b < 480 ? 0 : 0));
    c.fillStyle = f.f1; c.textAlign = "center"; c.textBaseline = "bottom"; Sim.hold(ls, b < 480 ? kW(Q) : "Varme inn " + kW(Q), hx + hb * 0.66, bakke - 8);
    c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS;
    if (b > 520) { c.textBaseline = "middle"; c.textAlign = "right"; c.fillText("kompressor", xm - s - 6, yo - 11); c.textBaseline = "top"; c.textAlign = "center"; c.fillText("ventil", xm, yn + s + 1); if (kilde === "berg") { c.textAlign = "left"; c.fillStyle = f.blekk; c.textBaseline = "middle"; c.fillText("borehull 5 °C", xl + 16, (bakke + h) / 2); } }
  }

  function tegnGraf() {
    if (!lg.b) return;
    const c = lg.ctx, f = lg.f; lg.tom();
    const maks = G * (Ti + 25) / 1000, { px, py } = Sim.akser(lg, { x: [-25, 15], y: [0, maks * 1.12], yTekst: "elektrisk effekt / kW", xSteg: 5 });
    c.font = "11px " + Sim.MONO; c.fillStyle = f.dempet; c.textAlign = "right"; c.textBaseline = "top"; c.fillText("utetemperatur / °C", px(15) - 4, 24);
    const strek = (fn, farge, st) => { c.strokeStyle = farge; c.lineWidth = 2.5; c.setLineDash(st); c.beginPath(); for (let i = 0; i <= 160; i++) { const t = -25 + i / 4, y = fn(t) / 1000; i ? c.lineTo(px(t), py(y)) : c.moveTo(px(t), py(y)); } c.stroke(); c.setLineDash([]); };
    const q = (t) => Math.max(0, G * (Ti - t));
    strek(q, f.dempet, [6, 4]); strek((t) => q(t) / copVed(t), f.f1, []);
    c.strokeStyle = f["rute-sterk"]; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px(Tu), py(Q / 1000)); c.lineTo(px(Tu), py(W / 1000)); c.stroke();
    c.fillStyle = f.dempet; c.beginPath(); c.arc(px(Tu), py(Q / 1000), 5, 0, 2 * Math.PI); c.fill(); c.fillStyle = f.f1; c.beginPath(); c.arc(px(Tu), py(W / 1000), 5, 0, 2 * Math.PI); c.fill();
  }
  function tall() {
    $("vp-q").textContent = kW(Q); $("vp-cop").textContent = komma(cop, 1); $("vp-ideell").textContent = komma(ideell, 1); $("vp-w").textContent = kW(W);
    $("vp-tid").textContent = komma(tid / 24, 1) + " døgn"; $("vp-kwhp").textContent = komma(kWhP) + " kWh"; $("vp-kwho").textContent = komma(kWhO) + " kWh";
    $("vp-spart").textContent = komma((kWhO - kWhP) * pris) + " kr";
  }
  for (const id of ["vp-tu", "vp-ti", "vp-ta", "vp-g", "vp-kilde", "vp-pris"]) $(id).addEventListener("input", () => { les(); tegn(); });
  $("vp-nullstill").addEventListener("click", nullstill);
  les(); tegn();
})();
