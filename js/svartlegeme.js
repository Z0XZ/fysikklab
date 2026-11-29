// Stråling fra et svart legeme: Plancks strålingslov gir utstrålt effekt per flate og per bølgelengde,
// M_λ = ε · 2πhc² / λ⁵ / (e^(hc/λkT) − 1). Toppen ligger ved λ_maks = b/T (Wiens forskyvningslov), og hele
// arealet under kurven er M = εσT⁴ (Stefan–Boltzmanns lov). ε er emissiviteten (1 for et svart legeme).
// Fargen regnes ut fra spekteret med CIE-fargefunksjonene (analytisk tilnærming av Wyman, Sloan og Shirley, 2013).

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("sl-graf");
  if (!el) return;
  const l = Sim.lerret(el, tegn);

  const H = 6.62607015e-34, C = 2.99792458e8, KB = 1.380649e-23, SIGMA = 5.670374e-8, WIEN = 2.897772e-3;
  // Utstrålt effekt per m² og per µm bølgelengde, λ i µm
  function M(lumy, T, eps) {
    const lm = lumy * 1e-6, x = H * C / (lm * KB * T);
    if (x > 700) return 0;
    return eps * 2 * Math.PI * H * C * C / Math.pow(lm, 5) / Math.expm1(x) * 1e-6;
  }
  const FORHAAND = {
    menneske: { navn: "menneskehud", T: 310 }, jorda: { navn: "jordoverflaten", T: 288 }, kokeplate: { navn: "glødende kokeplate", T: 1000 },
    lampe: { navn: "glødelampe", T: 2700 }, betelgeuse: { navn: "Betelgeuse", T: 3600 }, sola: { navn: "sola", T: 5772 },
    sirius: { navn: "Sirius", T: 9940 }, rigel: { navn: "Rigel", T: 12100 },
  };

  // CIE 1931-fargefunksjonene, tilnærmet med stykkevise gaussfunksjoner (λ i nm)
  const g = (x, m, s1, s2) => { const t = (x - m) / (x < m ? s1 : s2); return Math.exp(-0.5 * t * t); };
  const xb = (x) => 1.056 * g(x, 599.8, 37.9, 31.0) + 0.362 * g(x, 442.0, 16.0, 26.7) - 0.065 * g(x, 501.1, 20.4, 26.2);
  const yb = (x) => 0.821 * g(x, 568.8, 46.9, 40.5) + 0.286 * g(x, 530.9, 16.3, 31.1);
  const zb = (x) => 1.217 * g(x, 437.0, 11.8, 36.0) + 0.681 * g(x, 459.0, 26.0, 13.8);
  function fargeFra(T) {
    let X = 0, Y = 0, Z = 0;
    for (let n = 380; n <= 780; n += 5) { const m = M(n / 1000, T, 1); X += m * xb(n); Y += m * yb(n); Z += m * zb(n); }
    let r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z, gg = -0.9689 * X + 1.8758 * Y + 0.0415 * Z, b = 0.0557 * X - 0.2040 * Y + 1.0570 * Z;
    const mx = Math.max(r, gg, b);
    if (!(mx > 0)) return "rgb(0,0,0)";
    const k = (v) => { v = Math.max(0, v / mx); v = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.round(255 * v); };
    return `rgb(${k(r)},${k(gg)},${k(b)})`;
  }
  function andelSynlig(T) {
    let s = 0;
    for (let n = 380; n < 750; n += 1) s += M((n + 0.5) / 1000, T, 1) * 0.001;
    return s / (SIGMA * Math.pow(T, 4));
  }
  // Glidebryteren er logaritmisk fra 100 K til 15 000 K
  const T_fra = (u) => 100 * Math.pow(150, u);
  const u_fra = (T) => Math.log(T / 100) / Math.log(150);

  let T, eps, T2;
  function les() {
    const v = $("sl-forh").value;
    T = v ? FORHAAND[v].T : Math.round(T_fra(Number($("sl-t").value)) / 10) * 10;
    eps = Number($("sl-eps").value);
    T2 = $("sl-sml").value ? FORHAAND[$("sl-sml").value].T : null;
    $("sl-t-ut").textContent = Sim.tall(T, 4).replace(/,0+$/, "") + " K";
    $("sl-eps-ut").textContent = komma(eps, 2);
  }

  function lamTekst(um) { return um < 1 ? komma(um * 1000, 0) + " nm" : Sim.tall(um, 3) + " µm"; }
  function oppdater() {
    les();
    const lmax = WIEN / T * 1e6;
    $("sl-lmax").textContent = lamTekst(lmax);
    $("sl-m").textContent = Sim.tall(eps * SIGMA * Math.pow(T, 4), 3) + " W/m²";
    $("sl-andel").textContent = komma(100 * andelSynlig(T), T < 1500 ? 3 : 1) + " %";
    $("sl-c").textContent = T - 273.15 >= 1000 ? Sim.tall(T - 273.15, 4) + " °C" : komma(T - 273.15, 0) + " °C";
    const fv = $("sl-farge");
    if (T < 800) { fv.style.background = "transparent"; fv.textContent = "gløder ikke synlig"; }
    else { fv.style.background = fargeFra(T); fv.textContent = ""; }
    tegn();
  }

  function tegn() {
    if (T === undefined || !l.b) return;
    const c = l.ctx, f = l.f, logX = $("sl-log").checked;
    l.tom();
    const Ts = [T].concat(T2 ? [T2] : []), Tmin = Math.min(...Ts), Tmax = Math.max(...Ts);
    const xMin = logX ? 0.1 : 0, xMax = logX ? 100 : Sim.steglengde(6 * WIEN / Tmin * 1e6, 1) * Math.ceil(6 * WIEN / Tmin * 1e6 / Sim.steglengde(6 * WIEN / Tmin * 1e6, 1));
    const topp = (TT, e) => M(WIEN / TT * 1e6, TT, e);
    const ymax = Math.max(topp(T, eps), T2 ? topp(T2, 1) : 0) * 1.12;
    // Enheten på andreaksen velges så tallene blir pene
    const pot = Math.floor(Math.log10(ymax) / 3) * 3, sk = Math.pow(10, pot);
    const enhet = pot === 0 ? "W/(m² µm)" : pot === 3 ? "kW/(m² µm)" : pot === 6 ? "MW/(m² µm)" : `10^${pot} W/(m² µm)`;
    const { px, py } = Sim.akser(l, { x: [xMin, xMax], y: [0, ymax / sk], logX, xTekst: "λ / µm", yTekst: "Mλ / " + enhet, marg: { v: 50 } });
    // Det synlige området
    if (0.38 >= xMin && 0.38 <= xMax) {
      const x1 = Math.min(0.75, xMax);
      for (let n = 380; n < x1 * 1000; n += 2) {
        const fc = spektralfarge(n);
        c.fillStyle = fc; c.globalAlpha = 0.35; c.fillRect(px(n / 1000), py(ymax / sk), Math.max(1, px((n + 2) / 1000) - px(n / 1000) + 0.5), py(0) - py(ymax / sk)); c.globalAlpha = 1;
      }
    }
    const kurve = (TT, e, farge, strek) => {
      c.strokeStyle = farge; c.lineWidth = strek ? 1.8 : 2.8; c.setLineDash(strek ? [6, 4] : []);
      c.beginPath();
      for (let i = 0; i <= 600; i++) {
        const x = logX ? xMin * Math.pow(xMax / xMin, i / 600) : xMin + (xMax - xMin) * Math.max(i, 0.2) / 600;
        const y = M(x, TT, e) / sk;
        i ? c.lineTo(px(x), py(Math.min(y, ymax / sk * 1.2))) : c.moveTo(px(x), py(Math.min(y, ymax / sk * 1.2)));
      }
      c.stroke(); c.setLineDash([]);
    };
    if (T2) kurve(T2, 1, f.dempet, true);
    kurve(T, eps, f.f1, false);
    // Toppen (Wien)
    const lm = WIEN / T * 1e6;
    if (lm >= xMin && lm <= xMax) {
      c.strokeStyle = f.f1; c.setLineDash([2, 3]); c.lineWidth = 1;
      c.beginPath(); c.moveTo(px(lm), py(0)); c.lineTo(px(lm), py(topp(T, eps) / sk)); c.stroke(); c.setLineDash([]);
      c.fillStyle = f.f1; c.font = "12px " + Sim.MONO; c.textAlign = "left"; c.textBaseline = "bottom";
      c.fillText("λmaks = " + lamTekst(lm), px(lm) + 6, py(topp(T, eps) / sk) - 2);
    }
    if (T2) {
      const n2 = FORHAAND[$("sl-sml").value].navn;
      c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "top";
      c.fillText(`stiplet: ${n2}, ${Sim.tall(T2, 4)} K (ε = 1)`, l.b - 16, 24);
    }
  }
  function spektralfarge(n) {
    let r = 0, gg = 0, b = 0;
    if (n < 440) { r = (440 - n) / 60; b = 1; } else if (n < 490) { gg = (n - 440) / 50; b = 1; } else if (n < 510) { gg = 1; b = (510 - n) / 20; }
    else if (n < 580) { r = (n - 510) / 70; gg = 1; } else if (n < 645) { r = 1; gg = (645 - n) / 65; } else r = 1;
    return `rgb(${Math.round(255 * r)},${Math.round(255 * gg)},${Math.round(255 * b)})`;
  }

  $("sl-forh").addEventListener("input", () => { const v = $("sl-forh").value; if (v) $("sl-t").value = u_fra(FORHAAND[v].T); oppdater(); });
  $("sl-t").addEventListener("input", () => { $("sl-forh").value = ""; oppdater(); });
  for (const id of ["sl-eps", "sl-sml", "sl-log"]) $(id).addEventListener("input", oppdater);
  $("sl-forh").value = "sola"; $("sl-t").value = u_fra(5772);
  oppdater();
})();
