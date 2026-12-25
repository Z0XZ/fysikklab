// Drivhuseffekten foton for foton. Solfotonene tas opp av bakken eller reflekteres (albedo). Bakken sender ut infrarøde
// fotoner med bølgelengder etter Plancks strålingslov. I atmosfæren kan de tas opp av CO₂ og vanndamp og sendes ut igjen,
// like ofte opp som ned.
// Den optiske dybden τ avhenger av bølgetallet ν: Rundt 667 cm⁻¹ (15 µm) avtar den eksponentielt ut fra midten av CO₂-båndet.
// Derfor vokser virkningen av CO₂ med logaritmen til mengden (enkel modell etter D. J. Wilson og J. Gea-Banacloche, Am. J. Phys. 80, 2012).
// En stråle som bare går opp og ned i et lag som sprer den jevnt, slipper gjennom med sannsynligheten 1/(1 + τ/2).
// Konstantene er valgt så 420 ppm gir 15 °C, og så en dobling av CO₂ gir et strålingspådriv på 3,8 W/m².

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("df-scene");
  if (!el) return;
  const SIGMA = 5.67e-8, S0 = 1361, T0 = 288, DNU = 5, C = 16;   // C: varmekapasitet i modelltid (W·s/(m²K))
  let co2, h2o, alb, kobling, T = 288, fot = [], gnist = [], solTil = 0, irTil = 0, nIr = 0, nUt = 0, siste = null;
  const ls = Sim.lerret(el, tegnScene), lg = Sim.lerret($("df-graf"), tegnGraf);

  const damp = (t) => (kobling ? 1.07 ** Math.max(-60, Math.min(40, t - T0)) : 1);
  const tauC = (nu) => co2 / 420 * 2000 * Math.exp(-Math.abs(nu - 667) / 8.5);
  const tauV = (nu, t) => h2o * (damp(t) * 60 * (Math.exp(-nu / 75) + Math.exp(-Math.abs(nu - 1595) / 45)) + 0.5);
  const tau = (nu, t) => tauC(nu) + tauV(nu, t);
  // Utstrålt effekt per areal og bølgetall (W/m² per cm⁻¹)
  function planck(nu, t) { const x = nu * 100; return 2 * Math.PI * 6.626e-34 * 2.998e8 ** 2 * x ** 3 / (Math.exp(6.626e-34 * 2.998e8 * x / (1.381e-23 * t)) - 1) * 100; }
  function ut(t) { let s = 0; for (let nu = 50; nu < 3000; nu += DNU) s += planck(nu, t) / (1 + tau(nu, t) / 2) * DNU; return s; }
  const inn = () => S0 * (1 - alb) / 4;
  function likevekt() { let lo = 150, hi = 420; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (ut(m) < inn()) lo = m; else hi = m; } return (lo + hi) / 2; }

  function les() {
    co2 = Sim.verdi("df-co2", (x) => komma(x) + " ppm"); h2o = Sim.verdi("df-h2o", (x) => komma(x) + " %") / 100; alb = Sim.verdi("df-alb", (x) => komma(x, 2)); kobling = $("df-kobling").checked;
    siste = likevekt();
  }
  function trekkNu() { for (let i = 0; i < 500; i++) { const nu = 50 + Math.random() * 2200; if (Math.random() * planck(1.96 * T, T) * 1.02 < planck(nu, T)) return nu; } return 600; }

  function steg(dt) {
    T += (inn() - ut(T)) / C * dt;
    solTil += dt * S0 / 4 / 40; irTil += dt * SIGMA * T ** 4 / 40;
    while (solTil > 1) { solTil--; const refl = Math.random() < alb; fot.push({ sol: 1, x: 0.05 + Math.random() * 0.8, y: 1, vx: 0.07, vy: -0.42, refl, snu: Math.random() < 0.7 ? 0.62 : 0 }); }
    while (irTil > 1) { irTil--; const nu = trekkNu(); fot.push({ nu, x: 0.05 + Math.random() * 0.9, y: 0.001, vx: (Math.random() - 0.5) * 0.2, vy: 0.36 }); }
    for (const p of fot) {
      if (p.sol) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.refl && p.vy < 0 && p.y <= p.snu) { p.vy = 0.42; p.y = p.snu; } if (p.y <= 0 && !p.refl) p.dod = 1; if (p.y > 1.02) p.dod = 1; continue; }
      let igjen = 0.36 * dt, t = tau(p.nu, T);
      for (let i = 0; i < 60 && igjen > 0 && !p.dod; i++) {
        const fri = -Math.log(1 - Math.random()) / Math.max(1e-9, t), d = Math.min(fri, igjen);
        p.y += Math.sign(p.vy) * d; p.x += p.vx * d / 0.36; igjen -= d;
        if (p.y <= 0) p.dod = 1; else if (p.y >= 1) { p.y = 1; p.dod = 1; nUt++; }
        else if (fri < d + 1e-12) {
          if (gnist.length < 60 && i < 1) gnist.push({ x: p.x, y: p.y, t: 0.5, co2: Math.random() < tauC(p.nu) / t });
          p.vy = (Math.random() < 0.5 ? -1 : 1) * 0.36; p.vx = (Math.random() - 0.5) * 0.3; p.tatt = 1;
        }
      }
      if (igjen > 0 && t > 200) p.dod = 1;   // midt i et bånd kommer fotonet ingen vei, og ender i bakken
      if (p.x < 0.01 || p.x > 0.99) p.vx = -p.vx;
    }
    for (const p of fot) if (p.dod && !p.sol) nIr++;
    fot = fot.filter((p) => !p.dod);
    for (const g of gnist) g.t -= dt; gnist = gnist.filter((g) => g.t > 0);
    tegn(); return true;
  }
  const avspiller = Sim.avspiller({ knapp: $("df-start"), steg, lerret: el });
  const nullstill = () => { avspiller.stopp(); T = 288; fot = []; gnist = []; nIr = nUt = 0; tegn(); };
  const tegn = () => { tegnScene(); tegnGraf(); tall(); };

  // Faste plasser for gassmolekylene, tettest nederst
  const MOL = Array.from({ length: 90 }, (_, i) => { const a = (i * 0.61803) % 1, u = (i * 0.41421 + 0.13) % 1; return { x: 0.02 + 0.96 * a, y: 0.05 + 0.85 * u ** 1.5, v: i * 1.7 }; });
  function bolge(c, x, y, vx, vy, lengde, farge, bl) {
    const d = Math.hypot(vx, vy) || 1, ux = vx / d, uy = vy / d; c.strokeStyle = farge; c.lineWidth = 2; c.beginPath();
    for (let i = 0; i <= 40; i++) { const s = -lengde * i / 40, a = 3.4 * Math.sin(s / bl * 2 * Math.PI) * Math.sin(Math.PI * i / 40); const px = x + ux * s - uy * a, py = y + uy * s + ux * a; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.stroke(); c.fillStyle = farge; c.beginPath(); c.arc(x, y, 2.4, 0, 2 * Math.PI); c.fill();
  }
  function tegnScene() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f, b = ls.b, h = ls.h; ls.tom();
    const bk = h * 0.87, topp = h * 0.12, yy = (y) => bk - y * (bk - topp), g = c.createLinearGradient(0, 0, 0, bk);
    g.addColorStop(0, "#070d1f"); g.addColorStop(0.16, "#12284f"); g.addColorStop(1, "#4f86bd"); c.fillStyle = g; c.fillRect(0, 0, b, bk);
    const isdel = Math.max(0, Math.min(1, (alb - 0.1) / 0.6)); c.fillStyle = Tegn.bland("#3f7a4c", "#eef4fa", isdel); c.fillRect(0, bk, b, h - bk);
    // Skyer
    c.fillStyle = "#ffffff"; c.globalAlpha = 0.16 + 0.35 * isdel; for (const [x, s] of [[0.2, 1], [0.55, 1.3], [0.83, 0.9]]) for (const [dx, dy, r] of [[-1, 0, 0.8], [0, -0.35, 1.05], [1, 0, 0.85]]) { c.beginPath(); c.ellipse(b * x + dx * h * 0.05 * s, yy(0.6) + dy * h * 0.04, h * 0.055 * r * s, h * 0.032 * r * s, 0, 0, 2 * Math.PI); c.fill(); }
    c.globalAlpha = 1;
    // Molekylene: antallet følger mengden av hver gass
    const nc = Math.round(Math.min(34, 3 + 11 * Math.log2(1 + co2 / 280))) * (co2 > 0), nv = Math.round(Math.min(40, 22 * h2o * damp(T))), s = Math.max(2.4, h * 0.0085);
    MOL.forEach((m, i) => {
      const x = m.x * b, y = yy(m.y), er = i % 2 === 0 ? i / 2 < nc : (i - 1) / 2 < nv; if (!er) return;
      if (i % 2 === 0) { const ux = Math.cos(m.v), uy = Math.sin(m.v); c.fillStyle = "#ff8f7a"; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * ux * s * 1.7, y + k * uy * s * 1.7, s, 0, 7); c.fill(); } c.fillStyle = "#23262e"; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
      else { c.fillStyle = "#e8f2ff"; for (const k of [-0.9, 0.9]) { c.beginPath(); c.arc(x + s * 1.35 * Math.cos(m.v + k), y + s * 1.35 * Math.sin(m.v + k), s * 0.62, 0, 7); c.fill(); } c.fillStyle = "#6bb7ff"; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
    });
    for (const g of gnist) { c.strokeStyle = g.co2 ? "#ffb3a3" : "#a9d6ff"; c.globalAlpha = g.t * 2; c.lineWidth = 2; c.beginPath(); c.arc(g.x * b, yy(g.y), 5 + 14 * (0.5 - g.t), 0, 7); c.stroke(); } c.globalAlpha = 1;
    for (const p of fot) { const x = p.x * b, y = yy(p.y); if (p.sol) bolge(c, x, y, p.vx * b, -p.vy * (bk - topp), 26, "#ffe04d", 6); else bolge(c, x, y, p.vx * b * 0.6, -p.vy * (bk - topp), 34, p.tatt ? "#ff7a5c" : "#ffb08a", 17); }
    c.fillStyle = "#ffffff"; c.font = "600 12px " + Sim.SANS; c.textBaseline = "top"; c.textAlign = "left"; c.fillText("Inn " + komma(inn()) + " W/m²", 8, 6); c.textAlign = "right"; c.fillText("Ut " + komma(ut(T)) + " W/m²", b - 8, 6);
    c.font = "600 15px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = isdel > 0.45 ? "#16213a" : "#ffffff"; c.fillText("Bakken: " + komma(T - 273.15, 1) + " °C", b / 2, (bk + h) / 2);
  }
  function tegnGraf() {
    if (!lg.b) return;
    const c = lg.ctx, f = lg.f; lg.tom();
    // Effekt per bølgelengde: B_λ = B_ν · dν/dλ, med ν = 10⁴/λ når λ er i µm
    const per = (l, t) => planck(1e4 / l, t) * 1e4 / (l * l), n = 260, L = (i) => 4 + 36 * i / n;
    let ym = 0; for (let i = 0; i <= n; i++) ym = Math.max(ym, per(L(i), T));
    const { px, py } = Sim.akser(lg, { x: [4, 40], y: [0, ym * 1.28], yTekst: "W/m² per µm", xSteg: 4 });
    c.font = "11px " + Sim.MONO; c.fillStyle = f.dempet; c.textAlign = "right"; c.textBaseline = "top"; c.fillText("bølgelengde / µm", px(40) - 4, 24);
    const flate = (fn) => { c.beginPath(); c.moveTo(px(4), py(0)); for (let i = 0; i <= n; i++) c.lineTo(px(L(i)), py(fn(L(i)))); c.lineTo(px(40), py(0)); c.closePath(); };
    c.fillStyle = f.f1; c.globalAlpha = 0.2; flate((l) => per(l, T)); c.fill(); c.globalAlpha = 1;
    c.fillStyle = f.flate; flate((l) => per(l, T) / (1 + tau(1e4 / l, T) / 2)); c.fill(); c.fillStyle = f.f2; c.globalAlpha = 0.45; c.fill(); c.globalAlpha = 1;
    c.strokeStyle = f.f1; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= n; i++) { const l = L(i); i ? c.lineTo(px(l), py(per(l, T))) : c.moveTo(px(l), py(per(l, T))); } c.stroke();
    c.font = "600 12px " + Sim.SANS; c.fillStyle = f.blekk; c.textAlign = "center"; c.textBaseline = "bottom";
    if (co2 > 0) c.fillText("CO₂", px(15), py(per(14, T)) - 9);
    if (h2o > 0.05) { c.textAlign = "right"; c.fillText("H₂O", px(7.2), py(per(7.4, T)) - 6); c.textAlign = "center"; c.fillText("H₂O", px(29), py(per(28, T)) - 8); }
  }
  function tall() {
    $("df-t").textContent = komma(T - 273.15, 1) + " °C"; $("df-like").textContent = siste > 400 ? "over 100 °C" : komma(siste - 273.15, 1) + " °C";
    $("df-netto").textContent = komma(inn() - ut(T), 1) + " W/m²"; $("df-bakke").textContent = komma(SIGMA * T ** 4) + " W/m²";
    $("df-andel").textContent = komma(ut(T) / (SIGMA * T ** 4) * 100) + " %"; $("df-telling").textContent = nIr ? komma(nUt) + " av " + komma(nIr) : "–";
  }
  for (const id of ["df-co2", "df-h2o", "df-alb", "df-kobling"]) $(id).addEventListener("input", () => { les(); nIr = nUt = 0; tegn(); });
  $("df-nullstill").addEventListener("click", nullstill);
  les(); tegn();
})();
