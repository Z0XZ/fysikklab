// Resistans: Del 1 er en ledning med R = ρL/A, der A = πd²/4. Resistivitetene er typiske verdier ved 20 °C.
// Del 2 er U–I-karakteristikken til tre komponenter:
//  - motstand: I = U/R med R = 100 Ω (ohmsk, rett linje)
//  - glødelampe (6 V, 0,3 A): resistansen øker når glødetråden blir varm. Modell: R(U) = 2 Ω + 18 Ω · (|U|/6 V)^0,8
//  - rød lysdiode: I = I_s (e^(U/(n·V_T)) − 1) med n = 2 og V_T = 25,85 mV, der I_s er valgt slik at I = 20 mA ved 2,0 V.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("rs-ledning");
  if (!el) return;
  const led = Sim.lerret(el, tegn), graf = Sim.lerret($("rs-graf"), tegn);

  const RHO = { solv: 1.59e-8, kobber: 1.68e-8, aluminium: 2.65e-8, wolfram: 5.60e-8, jern: 9.71e-8, konstantan: 4.9e-7, nikrom: 1.10e-6 };
  const FARGE = { solv: "#c9ccd2", kobber: "#c8743a", aluminium: "#aab2bb", wolfram: "#8d8f96", jern: "#7b7f86", konstantan: "#b08d57", nikrom: "#9a9ca3" };
  const VT = 0.02585, NDIODE = 2, IS = 0.02 / Math.expm1(2.0 / (NDIODE * VT));
  const KOMP = {
    motstand: { navn: "motstand, 100 Ω", I: (U) => U / 100, umin: -6, umaks: 6 },
    lampe: { navn: "glødelampe, 6 V / 0,3 A", I: (U) => U / (2 + 18 * Math.pow(Math.abs(U) / 6, 0.8)), umin: -6, umaks: 6 },
    diode: { navn: "rød lysdiode", I: (U) => IS * Math.expm1(U / (NDIODE * VT)), umin: -3, umaks: 2.2 },
  };
  let punkter = [];

  // ---------- Del 1: ledningen ----------
  function ledning() {
    const m = $("rs-mat").value, L = Number($("rs-l").value), d = Number($("rs-d").value) / 1000;
    const A = Math.PI * d * d / 4, R = RHO[m] * L / A;
    $("rs-l-ut").textContent = komma(L, 1) + " m";
    $("rs-d-ut").textContent = komma(d * 1000, 2) + " mm";
    $("rs-rho").textContent = Sim.tall(RHO[m], 3) + " Ω m";
    $("rs-a").textContent = Sim.tall(A * 1e6, 3) + " mm²";
    $("rs-r").textContent = Sim.tall(R, 3) + " Ω";
    return { m, L, d, R };
  }
  function tegnLedning() {
    const l = led, c = l.ctx, f = l.f;
    l.tom();
    const { m, L, d, R } = ledning();
    const x0 = 30, xmaks = l.b - 30, len = (xmaks - x0) * L / 10, y = l.h * 0.45, tykk = Math.max(2, d * 1000 * 14);
    c.strokeStyle = FARGE[m]; c.lineWidth = tykk; c.lineCap = "round";
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + len, y); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = Math.max(1, tykk * 0.25);
    c.beginPath(); c.moveTo(x0, y - tykk * 0.2); c.lineTo(x0 + len, y - tykk * 0.2); c.stroke();
    // Målestokk
    c.strokeStyle = f.dempet; c.lineWidth = 1; c.lineCap = "butt"; c.fillStyle = f.dempet; c.font = "11px " + Sim.MONO; c.textAlign = "center"; c.textBaseline = "top";
    const yS = l.h - 22;
    c.beginPath(); c.moveTo(x0, yS); c.lineTo(xmaks, yS); c.stroke();
    for (let k = 0; k <= 10; k++) { const x = x0 + (xmaks - x0) * k / 10; c.beginPath(); c.moveTo(x, yS - 4); c.lineTo(x, yS + 4); c.stroke(); if (k % 2 === 0) c.fillText(k + " m", x, yS + 6); }
    c.textAlign = "left"; c.textBaseline = "bottom"; c.fillStyle = f.blekk; c.font = "13px " + Sim.SANS;
    c.fillText(`R = ${Sim.tall(R, 3)} Ω`, x0, y - tykk / 2 - 8);
  }

  // ---------- Del 2: U–I-karakteristikk ----------
  function komp() { return KOMP[$("rs-komp").value]; }
  function settUOmraade() {
    const k = komp(), u = $("rs-u");
    u.min = k.umin; u.max = k.umaks; u.step = k === KOMP.diode ? 0.01 : 0.05;
    if (Number(u.value) > k.umaks || Number(u.value) < k.umin) u.value = 0;
  }
  function maal() {
    const k = komp(), U = Number($("rs-u").value), I = k.I(U);
    $("rs-u-ut").textContent = komma(U, 2) + " V";
    const forMye = Math.abs(I) > 0.04 && k === KOMP.diode;
    $("rs-i").textContent = forMye ? "over 40 mA: lysdioden ødelegges" : komma(I * 1000, 1) + " mA";
    $("rs-ru").textContent = Math.abs(I) < 1e-6 ? "svært stor" : Sim.tall(U / I, 3) + " Ω";
    return { U, I };
  }
  function tegnGraf() {
    const l = graf, c = l.ctx, f = l.f, k = komp();
    l.tom();
    const imaks = k === KOMP.diode ? 40 : k === KOMP.lampe ? 350 : 70;
    const { px, py } = Sim.akser(l, { x: [k.umin, k.umaks], y: [-imaks, imaks], xTekst: "U / V", yTekst: "I / mA" });
    c.fillStyle = f.f1;
    for (const p of punkter) if (Math.abs(p.I * 1000) <= imaks) { c.beginPath(); c.arc(px(p.U), py(p.I * 1000), 3.5, 0, 2 * Math.PI); c.fill(); }
    const { U, I } = maal();
    if (Math.abs(I * 1000) <= imaks) { c.strokeStyle = f.blekk; c.lineWidth = 2; c.beginPath(); c.arc(px(U), py(I * 1000), 7, 0, 2 * Math.PI); c.stroke(); }
    c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "top"; c.fillText(k.navn, l.b - 16, 6);
  }
  function tegn() { if (led.b) tegnLedning(); if (graf.b) tegnGraf(); }

  for (const id of ["rs-mat", "rs-l", "rs-d"]) $(id).addEventListener("input", tegn);
  $("rs-u").addEventListener("input", tegn);
  $("rs-komp").addEventListener("input", () => { punkter = []; settUOmraade(); tegn(); });
  $("rs-lagre").addEventListener("click", () => { punkter.push(maal()); tegn(); });
  $("rs-sveip").addEventListener("click", () => {
    const k = komp(); punkter = [];
    const n = 40;
    for (let i = 0; i <= n; i++) { const U = k.umin + (k.umaks - k.umin) * i / n; punkter.push({ U, I: k.I(U) }); }
    // Lysdioden endrer seg raskt nær terskelspenningen, så der måles det tettere
    if (k === KOMP.diode) for (let U = 1.7; U <= 2.2; U += 0.02) punkter.push({ U, I: k.I(U) });
    tegn();
  });
  $("rs-tom").addEventListener("click", () => { punkter = []; tegn(); });
  settUOmraade();
  tegn();
})();
