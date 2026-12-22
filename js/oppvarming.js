// Oppvarmingskurve og blandingsforsøk for vann.
// Tilstanden regnes ut fra energien per kg, h, målt fra is ved 0 °C:
//   is:            h = c_is · T                     (h < 0)
//   is og vann:    0 ≤ h ≤ L_s, T = 0 °C, andel smeltet = h / L_s
//   vann:          h = L_s + c_v · T                (0 °C < T < 100 °C)
//   vann og damp:  T = 100 °C, andel fordampet = (h − L_s − 100 c_v) / L_f
//   damp:          h = L_s + 100 c_v + L_f + c_d · (T − 100)
// Del 1: All energien fra kokeplaten går til vannet (ingen varmetap), og dampen holdes igjen i beholderen.
// Del 2: To mengder blandes uten varmetap. Total energi er bevart, så h_blanding = (m₁h₁ + m₂h₂)/(m₁ + m₂).

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("ov-figur");
  if (!el) return;
  const fig = Sim.lerret(el, tegn), graf = Sim.lerret($("ov-graf"), tegn);

  const C_IS = 2100, C_V = 4180, C_D = 2000, LS = 3.34e5, LF = 2.26e6;
  const H100 = LS + 100 * C_V;
  function tilstand(h) {
    if (h < 0) return { T: h / C_IS, is: 1, vann: 0, damp: 0, fase: "is" };
    if (h <= LS) return { T: 0, is: 1 - h / LS, vann: h / LS, damp: 0, fase: "is smelter" };
    if (h < H100) return { T: (h - LS) / C_V, is: 0, vann: 1, damp: 0, fase: "vann" };
    if (h <= H100 + LF) { const d = (h - H100) / LF; return { T: 100, is: 0, vann: 1 - d, damp: d, fase: "vannet koker" }; }
    return { T: 100 + (h - H100 - LF) / C_D, is: 0, vann: 0, damp: 1, fase: "damp" };
  }
  const hFra = (T, erIs) => (erIs ? C_IS * Math.min(0, T) : T <= 100 ? LS + C_V * T : H100 + LF + C_D * (T - 100));

  // ---------- Del 1 ----------
  let m, P, T0, h, t, hist, tmaks;
  function nullstill() {
    avspiller.stopp();
    m = Number($("ov-m").value); P = Number($("ov-p").value); T0 = Number($("ov-t0").value);
    $("ov-m-ut").textContent = komma(m, 2) + " kg"; $("ov-p-ut").textContent = komma(P, 0) + " W"; $("ov-t0-ut").textContent = komma(T0, 0) + " °C";
    h = hFra(T0, true); t = 0; hist = [[0, T0]];
    tmaks = m * (H100 + LF + C_D * 20 - h) / P;   // til dampen er 20 °C over kokepunktet
    oppdater();
  }
  function steg(dt) {
    const fart = Number($("ov-tempo").value);
    let rest = Math.min(dt * fart, tmaks - t);
    while (rest > 1e-9) { const d = Math.min(rest, tmaks / 2000); t += d; h += P * d / m; rest -= d; hist.push([t, tilstand(h).T]); }
    oppdater();
    return t < tmaks - 1e-9;
  }
  const avspiller = Sim.avspiller({ knapp: $("ov-start"), steg, nullstill, lerret: el });

  function oppdater() {
    const s = tilstand(h);
    $("ov-t").textContent = komma(t, 0) + " s";
    $("ov-temp").textContent = komma(s.T, 1) + " °C";
    $("ov-q").textContent = Sim.tall(P * t / 1000, 3) + " kJ";
    $("ov-fase").textContent = s.fase;
    $("ov-andel").textContent = `is ${komma(100 * s.is, 0)} %, vann ${komma(100 * s.vann, 0)} %, damp ${komma(100 * s.damp, 0)} %`;
    tegn();
  }

  function tegnFigur() {
    const l = fig, c = l.ctx, f = l.f, B = l.b, Hh = l.h;
    l.tom();
    const s = tilstand(h), sk = Math.min(B / 360, Hh / 300), ox = (B - 360 * sk) / 2;
    c.save(); c.translate(ox, 0); c.scale(sk, sk);
    // Kokeplata gløder mer når effekten er stor
    const glod = Math.min(1, P / 2000);
    c.fillStyle = `rgba(${200 + 55 * glod},${80 - 40 * glod},20,${0.35 + 0.6 * glod})`; c.fillRect(70, 262, 170, 14);
    c.fillStyle = f.dempet; c.fillRect(60, 276, 190, 12);
    // Beholderen (lukket med lokk, så dampen holdes igjen)
    const bx = 85, by = 60, bb = 140, bh = 200;
    c.fillStyle = "rgba(240,240,240," + (0.25 * s.damp) + ")"; c.fillRect(bx, by, bb, bh);
    const nivå = by + bh - bh * 0.55 * (s.vann + s.is * 0.9);
    c.fillStyle = "rgba(70,140,220,0.55)"; c.fillRect(bx, nivå, bb, by + bh - nivå);
    // Isbiter
    const antall = Math.ceil(s.is * 9);
    c.fillStyle = "rgba(225,240,250,0.95)"; c.strokeStyle = "#8fb6d0"; c.lineWidth = 1.5;
    for (let k = 0; k < antall; k++) {
      const x = bx + 12 + (k % 3) * 42, y = by + bh - 40 - Math.floor(k / 3) * 34, st = 32 * Math.sqrt(Math.min(1, s.is * 9 - k));
      c.fillRect(x, y + (32 - st), st, st); c.strokeRect(x, y + (32 - st), st, st);
    }
    // Bobler når vannet koker
    if (s.fase === "vannet koker") {
      c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 1.5;
      for (let k = 0; k < 14; k++) { const x = bx + 10 + ((k * 37) % (bb - 20)), y = by + bh - ((t * 40 + k * 23) % (by + bh - nivå)); c.beginPath(); c.arc(x, y, 3 + (k % 3), 0, 2 * Math.PI); c.stroke(); }
    }
    c.strokeStyle = f.blekk; c.lineWidth = 3;
    c.beginPath(); c.moveTo(bx, by); c.lineTo(bx, by + bh); c.lineTo(bx + bb, by + bh); c.lineTo(bx + bb, by); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(bx - 6, by - 3); c.lineTo(bx + bb + 6, by - 3); c.stroke();
    // Termometeret
    const tx = 285, ty0 = 40, ty1 = 250, Tmin = -40, Tmax = 130, yT = (T) => ty1 - (Math.max(Tmin, Math.min(Tmax, T)) - Tmin) / (Tmax - Tmin) * (ty1 - ty0);
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.fillRect(tx - 7, ty0, 14, ty1 - ty0); c.strokeRect(tx - 7, ty0, 14, ty1 - ty0);
    c.fillStyle = f.f1; c.fillRect(tx - 4, yT(s.T), 8, ty1 - yT(s.T)); c.beginPath(); c.arc(tx, ty1 + 10, 12, 0, 2 * Math.PI); c.fill();
    c.fillStyle = f.dempet; c.font = Math.max(11, Math.min(15, 10.5 / sk)) + "px " + Sim.MONO; c.textAlign = "left"; c.textBaseline = "middle";
    for (const T of [-40, 0, 50, 100]) { c.fillText(Sim.komma(T) + " °C", tx + 12, yT(T)); c.beginPath(); c.moveTo(tx + 7, yT(T)); c.lineTo(tx + 10, yT(T)); c.strokeStyle = f.dempet; c.stroke(); }
    c.restore();
  }
  function tegnGraf() {
    const l = graf, c = l.ctx, f = l.f;
    l.tom();
    const ymin = Math.min(-10, Math.floor(T0 / 10) * 10 - 10);
    const { px, py } = Sim.akser(l, { x: [0, tmaks], y: [ymin, 130], xTekst: "t / s", yTekst: "T / °C" });
    c.strokeStyle = f.f1; c.lineWidth = 2.5; c.beginPath();
    hist.forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y))));
    c.stroke();
  }
  function tegn() { if (h === undefined) return; if (fig.b) tegnFigur(); if (graf.b) tegnGraf(); }

  for (const id of ["ov-m", "ov-p", "ov-t0"]) $(id).addEventListener("input", nullstill);
  $("ov-null").addEventListener("click", nullstill);

  // ---------- Del 2: blanding ----------
  function bland() {
    const erIs = $("bl-stoff").value === "is";
    $("bl-t2").min = erIs ? -30 : 0; $("bl-t2").max = erIs ? 0 : 100;
    const m1 = Number($("bl-m1").value), T1 = Number($("bl-t1").value), m2 = Number($("bl-m2").value), T2 = Number($("bl-t2").value);
    $("bl-m1-ut").textContent = komma(m1, 2) + " kg"; $("bl-t1-ut").textContent = komma(T1, 0) + " °C";
    $("bl-m2-ut").textContent = komma(m2, 2) + " kg"; $("bl-t2-ut").textContent = komma(T2, 0) + " °C";
    const h1 = hFra(T1, false), h2 = hFra(T2, erIs), s = tilstand((m1 * h1 + m2 * h2) / (m1 + m2));
    $("bl-t").textContent = komma(s.T, 1) + " °C";
    $("bl-fase").textContent = s.is > 0 ? `${komma(s.is * (m1 + m2), 3)} kg is er ikke smeltet` : "bare vann";
    // Energien det varme vannet gir fra seg, er m₁c_v(T₁ − T)
    $("bl-q").textContent = Sim.tall(m1 * C_V * (T1 - s.T) / 1000, 3) + " kJ";
  }
  for (const id of ["bl-m1", "bl-t1", "bl-m2", "bl-t2", "bl-stoff"]) $(id).addEventListener("input", bland);
  bland();
  nullstill();
})();
