// Partikkelmodell for temperatur og varme: To gasser i en boks, skilt av en vegg.
// Molekylene er harde skiver som støter elastisk med hverandre og med veggene. Temperaturen er proporsjonal med
// den gjennomsnittlige bevegelsesenergien: Her er T = 300 K · ⟨v²⟩ / (120 px/s)².
// Den varmeledende veggen består av atomer som svinger fram og tilbake i fjærer. Molekylene på begge sider støter mot
// dem, så energi kan gå gjennom veggen uten at molekylene gjør det. I den isolerende veggen står atomene stille.
// Uten vegg blandes gassene.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("pm-boks");
  if (!el) return;
  const boks = Sim.lerret(el, tegn), graf = Sim.lerret($("pm-graf"), tegn);

  const W = 1000, H = 460, r = 6, X0 = W / 2, RV = 12, AV = 20, MV = 1.5, KV = 900, VREF = 120;
  const Tfra = (v2) => 300 * v2 / (VREF * VREF);
  let P = [], V = [], hist = [], t = 0, vegg;

  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function nullstill() {
    avspiller.stopp();
    const n = Number($("pm-n").value), Tv = Number($("pm-tv").value), Th = Number($("pm-th").value);
    vegg = $("pm-vegg").value;
    $("pm-tv-ut").textContent = Tv + " K"; $("pm-th-ut").textContent = Th + " K";
    P = []; t = 0; hist = [];
    for (const [side, T] of [[-1, Tv], [1, Th]]) {
      // I 2D er ⟨v²⟩ = 2σ² for hver fartskomponent med standardavvik σ
      const s = VREF * Math.sqrt(T / 300 / 2);
      for (let k = 0; k < n; k++) {
        let x, y, ok;
        do {
          x = side < 0 ? r + RV + Math.random() * (X0 - 2 * r - 2 * RV) : X0 + RV + r + Math.random() * (W - X0 - 2 * r - 2 * RV);
          y = r + Math.random() * (H - 2 * r);
          ok = P.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > (2.2 * r) ** 2);
        } while (!ok);
        P.push({ x, y, vx: s * gauss(), vy: s * gauss(), fra: side });
      }
      // Skaler fartene så temperaturen på denne siden blir nøyaktig den valgte
      const egne = P.filter((p) => p.fra === side), v2 = egne.reduce((a, p) => a + p.vx * p.vx + p.vy * p.vy, 0) / egne.length;
      const k = Math.sqrt(T / Tfra(v2));
      for (const p of egne) { p.vx *= k; p.vy *= k; }
    }
    P[0].merket = true;
    V = [];
    for (let y = AV / 2; y < H + AV / 2; y += AV) V.push({ y, x: 0, v: 0 });
    // Startfart til veggatomene: samme temperatur som gjennomsnittet av gassene
    // Atomene får både bevegelsesenergi og fjærenergi som svarer til gjennomsnittstemperaturen
    const sv = VREF * Math.sqrt((Tv + Th) / 2 / 300 / 2 / MV), omega = Math.sqrt(KV / MV);
    if (vegg === "leder") for (const a of V) { a.v = sv * gauss(); a.x = sv / omega * gauss(); }
    logg();
    tegn(); tall();
  }

  function temperaturer() {
    let sv = 0, nv = 0, sh = 0, nh = 0;
    for (const p of P) { const v2 = p.vx * p.vx + p.vy * p.vy; if (p.x < X0) { sv += v2; nv++; } else { sh += v2; nh++; } }
    return { v: nv ? Tfra(sv / nv) : NaN, h: nh ? Tfra(sh / nh) : NaN, nv, nh };
  }
  function logg() { const T = temperaturer(); hist.push([t, T.v, T.h]); if (hist.length > 3000) hist.splice(0, 2); }

  function flytt(dt) {
    const leder = vegg === "leder", har = vegg !== "ingen";
    for (const p of P) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < r) { p.x = r; p.vx = Math.abs(p.vx); } if (p.x > W - r) { p.x = W - r; p.vx = -Math.abs(p.vx); }
      if (p.y < r) { p.y = r; p.vy = Math.abs(p.vy); } if (p.y > H - r) { p.y = H - r; p.vy = -Math.abs(p.vy); }
    }
    // Veggatomene svinger i fjærer om likevektsstillingen
    if (leder) for (const a of V) { a.v += -KV * a.x * dt; a.x += a.v * dt; }
    // Støt mellom molekyler (like masser)
    for (let i = 0; i < P.length; i++) {
      const a = P[i];
      for (let j = i + 1; j < P.length; j++) {
        const b = P[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 >= 4 * r * r || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        const over = (2 * r - d) / 2; a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
        if (vn < 0) { a.vx += vn * nx; a.vy += vn * ny; b.vx -= vn * nx; b.vy -= vn * ny; }
      }
    }
    if (!har) return;
    // Støt med veggatomene. Massen til et veggatom er MV ganger massen til et molekyl. I den isolerende veggen er
    // atomene uendelig tunge og står stille.
    for (const p of P) {
      const k = Math.max(0, Math.min(V.length - 1, Math.round((p.y - AV / 2) / AV)));
      for (let q = k - 1; q <= k + 1; q++) {
        const a = V[q]; if (!a) continue;
        const ax = X0 + a.x, dx = p.x - ax, dy = p.y - a.y, d = Math.hypot(dx, dy);
        if (d >= r + RV || d === 0) continue;
        const nx = dx / d, ny = dy / d, vrel = (p.vx - (leder ? a.v : 0)) * nx + p.vy * ny;
        p.x = ax + nx * (r + RV); p.y = a.y + ny * (r + RV);
        if (vrel >= 0) continue;
        if (leder) {
          // Elastisk støt der veggatomet bare kan bevege seg i x-retning: effektiv masse MV/nx² i normalretningen
          const mEff = nx * nx > 1e-6 ? MV / (nx * nx) : Infinity, J = -2 * vrel / (1 + 1 / mEff);
          p.vx += J * nx; p.vy += J * ny;
          if (isFinite(mEff)) a.v -= J * nx / MV;
        } else { p.vx -= 2 * vrel * nx; p.vy -= 2 * vrel * ny; }
      }
      // Ingen molekyler slipper gjennom veggen
      if (p.fra !== undefined) {
        const side = p.x < X0 ? -1 : 1;
        if (p.side !== undefined && side !== p.side) { p.x = X0 + p.side * (RV + r); p.vx = -p.vx; }
        p.side = p.x < X0 ? -1 : 1;
      }
    }
  }

  function steg(dtEkte) {
    const tempo = Number($("pm-tempo").value), n = 6 * tempo, dt = Math.min(dtEkte, 0.05) / 6;
    for (let k = 0; k < n; k++) { flytt(dt); t += dt; }
    logg(); tall(); tegn();
    return true;
  }
  const avspiller = Sim.avspiller({ knapp: $("pm-start"), steg, lerret: el });

  function tall() {
    const T = temperaturer();
    $("pm-tv-n").textContent = isNaN(T.v) ? "–" : komma(T.v, 0) + " K";
    $("pm-th-n").textContent = isNaN(T.h) ? "–" : komma(T.h, 0) + " K";
    let s = 0; for (const p of P) s += p.vx * p.vx + p.vy * p.vy;
    $("pm-snitt").textContent = komma(Tfra(s / P.length), 0) + " K";
    $("pm-ant").textContent = `${T.nv} til venstre, ${T.nh} til høyre`;
  }

  // Farge etter fart: blå (langsom) til rød (rask)
  function fartFarge(v) {
    const u = Math.max(0, Math.min(1, v / (VREF * 2.6)));
    const r1 = Math.round(40 + 215 * u), g1 = Math.round(110 + 60 * Math.sin(Math.PI * u)), b1 = Math.round(230 - 200 * u);
    return `rgb(${r1},${g1},${b1})`;
  }
  function tegnBoks() {
    const l = boks, c = l.ctx, f = l.f;
    l.tom();
    const sk = Math.min(l.b / W, l.h / H), ox = (l.b - W * sk) / 2, oy = (l.h - H * sk) / 2;
    c.save(); c.translate(ox, oy); c.scale(sk, sk);
    c.strokeStyle = f.blekk; c.lineWidth = 3; c.strokeRect(0, 0, W, H);
    if (vegg !== "ingen") {
      c.fillStyle = vegg === "leder" ? "#b07a3c" : f.dempet;
      for (const a of V) { c.beginPath(); c.arc(X0 + a.x, a.y, RV, 0, 2 * Math.PI); c.fill(); }
    }
    for (const p of P) {
      c.fillStyle = fartFarge(Math.hypot(p.vx, p.vy));
      c.beginPath(); c.arc(p.x, p.y, r, 0, 2 * Math.PI); c.fill();
      if (p.merket) { c.strokeStyle = f.blekk; c.lineWidth = 2.5; c.beginPath(); c.arc(p.x, p.y, r + 4, 0, 2 * Math.PI); c.stroke(); }
    }
    c.restore();
  }
  function tegnGraf() {
    const l = graf, c = l.ctx, f = l.f;
    l.tom();
    const tm = Math.max(20, t), t0 = Math.max(0, tm - 60), ymax = Math.max(1100, ...hist.map((h) => Math.max(h[1] || 0, h[2] || 0)) ) * 1.05;
    const { px, py } = Sim.akser(l, { x: [t0, Math.max(t0 + 20, tm)], y: [0, ymax], xTekst: "t / s", yTekst: "T / K" });
    for (const [k, farge] of [[1, "#d2452b"], [2, "#2c6fd1"]]) {
      c.strokeStyle = farge; c.lineWidth = 2.2; c.beginPath(); let første = true;
      for (const h of hist) { if (h[0] < t0 || isNaN(h[k])) continue; første ? c.moveTo(px(h[0]), py(h[k])) : c.lineTo(px(h[0]), py(h[k])); første = false; }
      c.stroke();
    }
    c.font = "12px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "top";
    c.fillStyle = "#d2452b"; c.fillText("venstre side", l.b - 16, 6);
    c.fillStyle = "#2c6fd1"; c.fillText("høyre side", l.b - 16, 22);
  }
  function tegn() { if (!P.length) return; if (boks.b) tegnBoks(); if (graf.b) tegnGraf(); }

  for (const id of ["pm-n", "pm-tv", "pm-th", "pm-vegg"]) $(id).addEventListener("input", nullstill);
  $("pm-null").addEventListener("click", nullstill);
  $("pm-snu").addEventListener("click", () => { for (const p of P) { p.vx = -p.vx; p.vy = -p.vy; } for (const a of V) a.v = -a.v; });
  nullstill();
})();
