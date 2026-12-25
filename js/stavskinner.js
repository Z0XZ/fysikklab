// Stav på skinner. En ledende stav glir uten friksjon på to skinner i et homogent magnetfelt B vinkelrett på planet.
// ε = BLv, I = ε/R, og magnetkraften F_m = BIL = (B²L²/R)·v = kv er alltid rettet mot bevegelsen (Lenz' lov).
// Hele forløpet regnes ut på forhånd med den eksakte løsningen av m·v' = F − kv, så grafen har faste akser.
// Resistansen i skinnene og staven er null, og feltet fra selve strømmen er ikke tatt med.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("sts-scene");
  if (!el) return;
  const BANE = 2.0, START = 0.15, TMAKS = 8, SAKTE = 0.5;
  let maate, B, L, R, m, v0, F, ut, aapen, kurve = [], T = 1, t = 0;
  const ls = Sim.lerret(el, tegnScene);
  const lg = Sim.lerret($("sts-graf"), tegnGraf);

  function les() {
    maate = $("sts-maate").value;
    B = Sim.verdi("sts-b", (x) => komma(x, 1) + " T");
    L = Sim.verdi("sts-l", (x) => komma(x, 2) + " m");
    R = Sim.verdi("sts-r", (x) => komma(x, 1) + " Ω");
    m = Sim.verdi("sts-m", (x) => komma(x, 2) + " kg");
    v0 = Sim.verdi("sts-v", (x) => komma(x, 1) + " m/s");
    F = Sim.verdi("sts-f", (x) => komma(x, 1) + " N");
    ut = $("sts-ut").checked; aapen = $("sts-aapen").checked;
    $("sts-rad-v").hidden = maate === "kraft"; $("sts-rad-f").hidden = maate !== "kraft";
    $("sts-v-navn").textContent = maate === "jevn" ? "Fart v" : "Startfart v₀";
    const g = $("sts-type").value;
    for (const li of document.querySelectorAll("[data-sts]")) li.hidden = !li.dataset.sts.split(" ").includes(g) || (li.dataset.sts === "fart" && !(vEnd() > 0));
    regn();
  }
  const k = () => (aapen ? 0 : (B * L) ** 2 / R);
  const vEnd = () => (maate === "kraft" && !aapen ? F / k() : 0);

  // Lager lista med {t, x, v, W, Ek, Q}. W er arbeidet fra trekkraften, og Q er varmen i motstanden.
  function regn() {
    const K = k(), dt = 0.002;
    let x = START, v = maate === "kraft" ? 0 : v0, tt = 0, W = 0;
    const E0 = 0.5 * m * v * v;
    kurve = [];
    const legg = () => kurve.push({ t: tt, x, v, W, Ek: 0.5 * m * v * v, Q: maate === "jevn" ? W : W + E0 - 0.5 * m * v * v });
    legg();
    while (tt < TMAKS && x < BANE) {
      let vn = v, dx = v * dt;
      if (maate === "kraft") { if (K > 0) { const ve = F / K, q = Math.exp(-K * dt / m); vn = ve + (v - ve) * q; dx = ve * dt + (v - ve) * (1 - q) * m / K; } else { vn = v + F / m * dt; dx = (v + vn) / 2 * dt; } W += F * dx; }
      else if (maate === "slipp" && K > 0) { const q = Math.exp(-K * dt / m); vn = v * q; dx = v * (1 - q) * m / K; }
      else if (maate === "jevn") W += K * v * dx;
      x += dx; v = vn; tt += dt; legg();
      if (maate === "slipp" && v < 0.005 * v0) break;
    }
    T = tt;
  }
  const naa = () => kurve[Math.min(kurve.length - 1, Math.round(t / 0.002))];

  function steg(dt) {
    t = Math.min(T, t + dt * SAKTE);
    tegn();
    return t < T - 1e-9;
  }
  const nullstill = () => { t = 0; tegn(); };
  const avspiller = Sim.avspiller({ knapp: $("sts-start"), steg, nullstill, lerret: el });
  function tegn() { tegnScene(); tegnGraf(); tall(); }

  let fase = 0, forrigeX = 0;
  function tegnScene() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f, b = ls.b, h = ls.h, s = naa(), K = k();
    ls.tom();
    const x0 = Math.max(56, b * 0.12), x1 = b - 16, cy = h * 0.53, gap = (L / 0.6) * h * 0.52, yo = cy - gap / 2, yn = cy + gap / 2;
    const sx = (x) => x0 + (x / (BANE + 0.1)) * (x1 - x0), xs = sx(s.x);
    // Feltet: kryss inn i planet, prikker ut av planet. Tettheten øker med B.
    const av = Math.max(17, Math.min(b, 700) * 0.062 / Math.sqrt(B / 0.8));
    c.strokeStyle = f.dempet; c.fillStyle = f.dempet; c.lineWidth = 1.2; c.globalAlpha = 0.55;
    for (let y = 26 + av / 2; y < h - 8; y += av) for (let x = x0 + av / 2; x < x1; x += av) {
      c.beginPath();
      if (ut) { c.arc(x, y, 1.8, 0, 2 * Math.PI); c.fill(); } else { c.moveTo(x - 3, y - 3); c.lineTo(x + 3, y + 3); c.moveTo(x + 3, y - 3); c.lineTo(x - 3, y + 3); c.stroke(); }
    }
    c.globalAlpha = 1;
    // Arealet som fluksen går gjennom
    c.fillStyle = f.f2; c.globalAlpha = 0.09; c.fillRect(x0, yo, xs - x0, gap); c.globalAlpha = 1;
    // Skinnene, motstanden og bryteren
    c.strokeStyle = f.blekk; c.lineWidth = 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(x0, yo); c.lineTo(x1, yo); c.moveTo(x0, yn); c.lineTo(x1, yn); c.stroke();
    const I = aapen ? 0 : B * L * s.v / R, P = R * I * I, rh = Math.min(gap * 0.6, 46), rm = cy + gap * 0.08;
    c.lineWidth = 3; c.beginPath(); c.moveTo(x0, yn); c.lineTo(x0, rm + rh / 2);
    c.moveTo(x0, rm - rh / 2); if (aapen) { c.lineTo(x0, rm - rh / 2 - 2); c.moveTo(x0, yo); c.lineTo(x0 + 11, yo + Math.max(8, (gap - rh) * 0.36)); } else c.lineTo(x0, yo); c.stroke();
    c.fillStyle = f.flate; c.fillRect(x0 - 9, rm - rh / 2, 18, rh);
    c.fillStyle = f.f1; c.globalAlpha = Math.min(0.9, P / 2); c.fillRect(x0 - 9, rm - rh / 2, 18, rh); c.globalAlpha = 1;
    c.lineWidth = 2; c.strokeRect(x0 - 9, rm - rh / 2, 18, rh);
    c.fillStyle = f.blekk; c.font = "italic 15px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "middle"; c.fillText("R", x0 - 15, rm);
    // Strømmen: prikker rundt i kretsen. Feltet inn i planet og bevegelse mot høyre gir strøm oppover i staven.
    if (I > 0) {
      fase += (s.x < forrigeX ? 0 : 1) * Math.min(3.2, 0.4 + I * 1.1); const om = 2 * (xs - x0) + 2 * gap, ant = Math.max(6, Math.round(om / 34));
      c.fillStyle = f.f1;
      for (let i = 0; i < ant; i++) {
        let q = ((i / ant) * om + (ut ? -fase : fase)) % om; if (q < 0) q += om;
        const w = xs - x0, p = q < gap ? [xs, yn - q] : q < gap + w ? [xs - (q - gap), yo] : q < 2 * gap + w ? [x0, yo + q - gap - w] : [x0 + q - 2 * gap - w, yn];
        if (p[0] === x0 && Math.abs(p[1] - rm) < rh / 2) continue;
        c.beginPath(); c.arc(p[0], p[1], 3.4, 0, 2 * Math.PI); c.fill();
      }
    }
    forrigeX = s.x;
    // Staven
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2;
    c.beginPath(); c.rect(xs - 5, yo - 10, 10, gap + 20); c.fill(); c.stroke();
    if (I > 0) { c.fillStyle = f.f1; const r = ut ? 1 : -1; for (const d of [-0.28, 0, 0.28]) { c.beginPath(); c.moveTo(xs - 4, cy + d * gap - 3 * r); c.lineTo(xs + 4, cy + d * gap - 3 * r); c.lineTo(xs, cy + d * gap + 5 * r); c.fill(); } }
    // Kreftene. Den lengste pila i forløpet er en fast del av bredden.
    const Fm = K * s.v, Ft = maate === "kraft" ? F : maate === "jevn" ? Fm : 0, maks = Math.max(maate === "kraft" ? F : 0, K * Math.max(...[0, kurve.length - 1].map((i) => kurve[i].v)), 1e-9);
    const lp = Math.min(b * 0.17, 120), y = cy;
    c.font = "600 13px " + Sim.SANS; c.textBaseline = "bottom";
    if (Fm > 0.005 * maks) { Tegn.pil(c, xs - 6, y, xs - 6 - Math.max(8, lp * Fm / maks), y, f.f2, 4); c.fillStyle = f.f2; c.textAlign = "right"; Sim.hold(ls, "Fₘ = " + Sim.tall(Fm, 2) + " N", xs - 12, y - 9, 6); }
    if (Ft > 0) { Tegn.pil(c, xs + 6, y, xs + 6 + Math.max(8, lp * Ft / maks), y, f.f1, 4); c.fillStyle = f.f1; c.textAlign = "left"; c.textBaseline = "top"; Sim.hold(ls, "F = " + Sim.tall(Ft, 2) + " N", xs + 12, y + 9, 6); }
    c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "top";
    c.fillText(ut ? "B peker ut av planet" : "B peker inn i planet", 8, 6);
    if (b > 420) { c.textAlign = "right"; c.fillText("Halv fart", b - 8, 6); }
  }

  function tegnGraf() {
    if (!lg.b) return;
    const c = lg.ctx, f = lg.f, g = $("sts-type").value;
    lg.tom();
    const strek = (fn, farge, stiplet) => {
      for (const del of [0, 1]) {
        c.strokeStyle = farge; c.lineWidth = del ? 2.6 : 1.2; c.globalAlpha = del ? 1 : 0.45; c.setLineDash(stiplet ? [6, 4] : []); c.beginPath();
        const n = 240, slutt = del ? t : T;
        for (let i = 0; i <= n; i++) { const p = kurve[Math.min(kurve.length - 1, Math.round(slutt * i / n / 0.002))]; i ? c.lineTo(ak.px(p.t), ak.py(fn(p))) : c.moveTo(ak.px(p.t), ak.py(fn(p))); }
        c.stroke();
      }
      c.setLineDash([]); c.globalAlpha = 1; const p = naa(); c.fillStyle = farge; c.beginPath(); c.arc(ak.px(p.t), ak.py(fn(p)), 4.5, 0, 2 * Math.PI); c.fill();
    };
    const I = (p) => (aapen ? 0 : B * L * p.v / R), topp = (fn) => Math.max(...kurve.filter((_, i) => i % 10 === 0 || i === kurve.length - 1).map(fn));
    const fn = { fart: (p) => p.v, strom: I }[g];
    const ym = g === "energi" ? Math.max(topp((p) => p.W), topp((p) => p.Ek), topp((p) => p.Q)) : Math.max(topp(fn), g === "fart" ? Math.min(vEnd(), 3 * topp(fn)) : 0);
    const ak = Sim.akser(lg, { x: [0, T], y: [0, Math.max(ym, 1e-3) * 1.15], xTekst: "t / s", yTekst: { fart: "v / (m/s)", strom: "I / A", energi: "E / J" }[g], marg: { v: 52 } });
    if (g === "energi") {
      if (maate !== "slipp") strek((p) => p.W, f.dempet, true);
      strek((p) => p.Ek, f.f2); strek((p) => p.Q, f.f1);
    } else {
      if (g === "fart" && vEnd() > 0 && vEnd() < ym * 1.15) { c.strokeStyle = f.dempet; c.setLineDash([3, 4]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(ak.px(0), ak.py(vEnd())); c.lineTo(ak.px(T), ak.py(vEnd())); c.stroke(); c.setLineDash([]); }
      strek(fn, g === "fart" ? f.f2 : f.f1);
    }
  }

  function tall() {
    const s = naa(), e = B * L * s.v, I = aapen ? 0 : e / R;
    $("sts-tall-v").textContent = Sim.tall(s.v, 3) + " m/s";
    $("sts-tall-e").textContent = Sim.tall(e, 3) + " V";
    $("sts-tall-i").textContent = Sim.tall(I, 3) + " A";
    $("sts-tall-fm").textContent = Sim.tall(B * I * L, 3) + " N";
    $("sts-tall-p").textContent = Sim.tall(R * I * I, 3) + " W";
    $("sts-tall-q").textContent = Sim.tall(s.Q, 3) + " J";
  }

  for (const id of ["sts-maate", "sts-b", "sts-l", "sts-r", "sts-m", "sts-v", "sts-f", "sts-ut", "sts-aapen"]) $(id).addEventListener("input", () => { avspiller.stopp(); t = 0; les(); tegn(); });
  $("sts-type").addEventListener("input", () => { les(); tegn(); });
  $("sts-nullstill").addEventListener("click", () => { avspiller.stopp(); nullstill(); });
  les(); tegn();
})();
