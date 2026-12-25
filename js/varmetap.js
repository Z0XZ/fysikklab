// Varmetap fra et hus. Huset er 10 m × 8 m med vegghøyde 2,5 m (vegger 90 m² med vinduene, tak 80 m², gulv 80 m², volum 200 m³).
// Gjennom en flate: P = U·A·ΔT. U-verdien til vegg og tak er 1/(0,5 + d/λ), der d er isolasjonstykkelsen, λ = 0,037 W/(m K),
// og 0,5 m²K/W er panel, kledning og luftlaget ved flatene. Gulvet regnes mot 5 °C i bakken.
// Lufta: P = ρ·c·V·n/3600·ΔT = 0,33·V·n·ΔT, der n er luftskiftet per time. En varmegjenvinner tar tilbake 80 %.
// Temperaturen inne: C·dT/dt = P_ovn − P_tap, med varmekapasitet C = 5 kWh/K.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("vt-scene");
  if (!el) return;
  const VEGG = 90, TAK = 80, GULV = 80, VOL = 200, TBAKKE = 5, C = 5000, TIMER = 72, FART = 4, RSE = 0.04;   // 4 timer per sekund
  const UV = { en: 5.0, to: 2.7, tre: 0.8 };
  let d, uv, av, n, gjenv, Tu, P, T = 21, tid = 0, spor = [[0, 21]], kamera, fase = 0;
  const ls = Sim.lerret(el, tegnScene), lg = Sim.lerret($("vt-graf"), tegnGraf);

  function les() {
    d = Sim.verdi("vt-d", (x) => komma(x) + " cm") / 100; av = Sim.verdi("vt-av", (x) => komma(x) + " m²"); uv = UV[$("vt-vindu").value];
    n = Sim.verdi("vt-n", (x) => komma(x, 1) + " per time"); gjenv = $("vt-gjenv").checked; kamera = $("vt-kamera").checked;
    Tu = Sim.verdi("vt-tu", (x) => komma(x) + " °C"); P = Sim.verdi("vt-p", (x) => komma(x, 1) + " kW") * 1000;
  }
  const U = () => 1 / (0.5 + d / 0.037);
  const G = () => ({ vegg: U() * (VEGG - av), tak: U() * TAK, gulv: U() * GULV, vindu: uv * av, luft: 0.33 * VOL * n * (gjenv ? 0.2 : 1) });
  const tap = (Ti) => { const g = G(); return { vegg: g.vegg * (Ti - Tu), tak: g.tak * (Ti - Tu), gulv: g.gulv * (Ti - TBAKKE), vindu: g.vindu * (Ti - Tu), luft: g.luft * (Ti - Tu) }; };
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const slutt = () => { const g = G(); return (P + (sum(g) - g.gulv) * Tu + g.gulv * TBAKKE) / sum(g); };

  function steg(dt) {
    const h = Math.min(dt * FART, TIMER - tid), g = sum(G()), Te = slutt();
    T = Te + (T - Te) * Math.exp(-g * h / C); tid += h; fase += dt;
    spor.push([tid, T]); tegn();
    return tid < TIMER - 1e-6;
  }
  const nullstill = () => { T = 21; tid = 0; spor = [[0, 21]]; tegn(); };
  const avspiller = Sim.avspiller({ knapp: $("vt-start"), steg, nullstill, lerret: el });
  const tegn = () => { tegnScene(); tegnGraf(); tall(); };

  // Varmekamera: fargen etter hvor mye varmere enn uteluften flaten er. ΔT_flate = U·(T_inne − T_ute)·0,04 m²K/W.
  const SK = ["#1b1464", "#5b1a8e", "#c2326b", "#f0752d", "#ffd24a", "#fff6c8"];
  function varmefarge(dT) { const x = Math.max(0, Math.min(0.999, dT / 6)) * (SK.length - 1), i = Math.floor(x); return Tegn.bland(SK[i], SK[i + 1], x - i); }

  function tegnScene() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f, b = ls.b, h = ls.h, t = tap(T); ls.tom();
    const bakke = h * 0.8, hb = Math.min(b * 0.44, h * 0.95), hx = b * 0.5 - hb / 2, vt = h * 0.42, topp = h * 0.17, tk = 4 + Math.min(16, d * 45) * Math.min(1, b / 600);
    if (kamera) { c.fillStyle = SK[0]; c.fillRect(0, 0, b, h); } else { c.fillStyle = "#4f93d6"; c.globalAlpha = 0.1 + 0.18 * Math.max(0, Math.min(1, (10 - Tu) / 35)); c.fillRect(0, 0, b, bakke); c.globalAlpha = 1; c.fillStyle = f["rute-sterk"]; c.fillRect(0, bakke, b, h - bakke); }
    const dT = T - Tu, kv = varmefarge(U() * dT * RSE), kvi = varmefarge(uv * dT * RSE);
    const varm = Math.max(0, Math.min(1, (T + 5) / 28));
    // Taket og veggene
    const tak = () => { c.beginPath(); c.moveTo(hx - hb * 0.06, vt); c.lineTo(hx + hb / 2, topp); c.lineTo(hx + hb * 1.06, vt); c.closePath(); };
    if (kamera) { c.fillStyle = kv; tak(); c.fill(); c.fillRect(hx, vt, hb, bakke - vt); c.strokeStyle = "#7d6bc4"; c.lineWidth = 1.5; tak(); c.stroke(); c.strokeRect(hx, vt, hb, bakke - vt); }
    else {
      c.fillStyle = f.dempet; tak(); c.fill();
      c.fillStyle = "#e7b75a"; c.fillRect(hx, vt, hb, bakke - vt);   // isolasjonen
      c.fillStyle = f.flate; c.fillRect(hx + tk, vt + tk, hb - 2 * tk, bakke - vt - 2 * tk);
      c.fillStyle = Tegn.bland("#4f93d6", "#e8602c", varm); c.globalAlpha = 0.28; c.fillRect(hx + tk, vt + tk, hb - 2 * tk, bakke - vt - 2 * tk); c.globalAlpha = 1;
      c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.strokeRect(hx, vt, hb, bakke - vt);
    }
    // Vinduet
    const vb = hb * (0.14 + 0.22 * av / 40), vh = (bakke - vt) * 0.4, vx = hx + hb * 0.72 - vb / 2, vy = vt + (bakke - vt) * 0.2;
    c.fillStyle = kamera ? kvi : "#bfe0f5"; c.fillRect(vx, vy, vb, vh); c.strokeStyle = kamera ? SK[0] : f.blekk; c.lineWidth = 2; c.strokeRect(vx, vy, vb, vh); c.beginPath(); c.moveTo(vx + vb / 2, vy); c.lineTo(vx + vb / 2, vy + vh); c.stroke();
    // Ovnen
    if (!kamera) { const ox = hx + hb * 0.16, oy = bakke - tk - 6; c.strokeStyle = P > 0 ? f.f1 : f.dempet; c.lineWidth = 3; c.strokeRect(ox, oy - 16, hb * 0.2, 14); if (P > 0) for (let i = 0; i < 3; i++) { const x = ox + hb * (0.04 + 0.06 * i), y = oy - 22; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4 * Math.sin(fase * 5 + i), y - 6, x, y - 5 - P / 900); c.stroke(); } }
    // Varmestrømmene. Bredden viser effekten.
    const farge = { ledning: f.f1, luft: f.f2, vindu: kamera ? "#8fd0ff" : "#3a78c9" }, bw = (p) => Math.min(h * 0.2, Math.abs(p) / 1000 * h * 0.05 + 1.5);
    const mork = (x) => (kamera ? "#ffffff" : x);
    const pil = (p, x0, y0, dx, dy, fg) => { const s = p < 0 ? -1 : 1; if (Math.abs(p) < 15) return; s > 0 ? Tegn.strom(c, x0, y0, x0 + dx, y0 + dy, fg, bw(p)) : Tegn.strom(c, x0 + dx, y0 + dy, x0, y0, fg, bw(p)); };
    const lp = Math.min(b * 0.12, 80), yl = vt + (bakke - vt) * 0.3, yv = vt + (bakke - vt) * 0.76;
    pil(t.tak, hx + hb * 0.5, topp + h * 0.075, 0, -h * 0.15, farge.ledning);
    pil(t.vegg, hx - 2, yv, -lp, 0, farge.ledning);
    pil(t.luft, hx - 2, yl, -lp, 0, farge.luft);
    pil(t.vindu, hx + hb + 2, vy + vh / 2, lp, 0, farge.vindu);
    pil(t.gulv, hx + hb / 2, bakke - 2, 0, h * 0.13, farge.ledning);
    c.font = "600 12px " + Sim.SANS; c.textBaseline = "middle";
    const kw = (p) => komma(p / 1000, 1) + " kW", tekst = (navn, p, x, y, just, fg) => { c.textAlign = just; c.fillStyle = mork(fg); if (b < 640) { c.textBaseline = "bottom"; c.fillText(navn, x, y); c.textBaseline = "top"; c.fillText(kw(p), x, y + 1); } else { c.textBaseline = "middle"; c.fillText(navn + " " + kw(p), x, y); } };
    const xv = hx - lp - 10, xh = hx + hb + lp + 10;
    tekst("luft", t.luft, xv, yl, "right", farge.luft); tekst("vegger", t.vegg, xv, yv, "right", farge.ledning); tekst("vinduer", t.vindu, xh, vy + vh / 2, "left", farge.vindu);
    tekst("tak", t.tak, hx + hb * 0.5 + bw(t.tak) / 2 + 20, h * 0.085, "left", farge.ledning); tekst("gulv", t.gulv, hx + hb / 2 + bw(t.gulv) / 2 + 20, bakke + h * 0.075, "left", farge.ledning);
    c.font = "600 14px " + Sim.SANS; c.textBaseline = "top"; c.textAlign = "left"; c.fillStyle = mork(f.blekk); c.fillText("Ute " + komma(Tu) + " °C", 8, 7);
    if (!kamera) { c.textAlign = "center"; c.fillText(komma(T, 1) + " °C", hx + hb * 0.3, vt + (bakke - vt) * 0.25); }
    else { const sw = Math.min(110, b * 0.26), x0 = b - sw - 10; for (let i = 0; i < sw; i++) { c.fillStyle = varmefarge(6 * i / sw); c.fillRect(x0 + i, 10, 1.5, 10); } c.strokeStyle = "#ffffff"; c.lineWidth = 1; c.strokeRect(x0, 10, sw, 10); c.fillStyle = "#ffffff"; c.font = "11px " + Sim.SANS; c.textAlign = "left"; c.fillText("ute", x0, 24); c.textAlign = "right"; c.fillText("+6 °C", x0 + sw, 24); }
  }
  function tegnGraf() {
    if (!lg.b) return;
    const c = lg.ctx, f = lg.f; lg.tom();
    const Te = slutt(), mn = Math.min(0, Tu - 5, ...spor.map((p) => p[1])), mx = Math.max(25, ...spor.map((p) => p[1]), Math.min(40, Te)) + 2, { px, py } = Sim.akser(lg, { x: [0, TIMER], y: [mn, mx], xTekst: "tid / h", yTekst: "inne / °C", xSteg: 12 });
    if (Te < mx) { c.strokeStyle = f.dempet; c.setLineDash([4, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(px(0), py(Math.max(mn, Te))); c.lineTo(px(TIMER), py(Math.max(mn, Te))); c.stroke(); c.setLineDash([]); }
    c.strokeStyle = f.f1; c.lineWidth = 2.6; c.beginPath(); spor.forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y)))); c.stroke();
    c.fillStyle = f.f1; c.beginPath(); c.arc(px(tid), py(T), 5, 0, 2 * Math.PI); c.fill();
  }
  function tall() {
    const g = G();
    $("vt-u").textContent = komma(U(), 2) + " W/(m²K)"; $("vt-g").textContent = komma(sum(g)) + " W/K"; $("vt-tap").textContent = komma(sum(tap(T)) / 1000, 2) + " kW";
    $("vt-t").textContent = komma(T, 1) + " °C"; $("vt-slutt").textContent = komma(slutt(), 1) + " °C"; $("vt-tid").textContent = komma(tid) + " h";
  }
  for (const id of ["vt-d", "vt-av", "vt-vindu", "vt-n", "vt-gjenv", "vt-kamera", "vt-tu", "vt-p"]) $(id).addEventListener("input", () => { les(); tegn(); });
  $("vt-nullstill").addEventListener("click", () => { avspiller.stopp(); nullstill(); });
  les(); tegn();
})();
