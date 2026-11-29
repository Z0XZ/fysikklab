// Rutherfords spredningsforsøk: Alfapartikler (ladning 2e) skytes mot en tynn metallfolie.
// Rutherfords modell: all positiv ladning Ze sitter i en liten kjerne. Kraften er Coulombkraften F = k·2e·Ze/r²,
// og spredningsvinkelen for treffparameter b er θ = 2 arctan(d/(2b)), der d = k·2Ze²/E er minste avstand ved sentralt støt.
// Thomsons modell: den positive ladningen er jevnt fordelt i hele atomet (radius R), med elektronene inni.
// Utenfor et nøytralt atom er feltet null. Inne er kraften k·2Ze²·r/R³ (elektronene er så lette at de ikke bøyer av alfapartikkelen).
// Enheter: avstand i fm, energi i MeV, k e² = 1,44 MeV·fm. Atomradius for gull: R = 0,144 nm = 1,44 · 10⁵ fm.
// Statistikk: Hver alfapartikkel passerer N atomlag. I Rutherfords modell bestemmes vinkelen av det nærmeste atomet,
// med treffparameter b_min fra P(b_min > b) = (1 − b²/R²)^N ≈ e^(−N b²/R²). I Thomsons modell legges mange små,
// tilfeldige avbøyninger sammen (tilfeldig vandring), så vinkelen blir normalfordelt med ⟨θ²⟩ = N·⟨θ²⟩ for ett atom.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("ru-bilde");
  if (!el) return;
  const bilde = Sim.lerret(el, tegn), hist = Sim.lerret($("ru-hist"), tegn);

  const KE2 = 1.44, R_ATOM = 1.44e5;
  const MAAL = { gull: { navn: "gull", Z: 79 }, solv: { navn: "sølv", Z: 47 }, aluminium: { navn: "aluminium", Z: 13 } };
  let baner = [], tid = 0, telling = null;

  const modell = () => $("ru-modell").value;
  const E = () => Number($("ru-e").value);
  const Z = () => MAAL[$("ru-maal").value].Z;
  const dmin = () => 2 * Z() * KE2 / E();   // fm
  const omraade = () => ($("ru-zoom").value === "kjerne" ? 600 : 3.6e5);   // bredden av utsnittet i fm

  // Kraft per masse er ikke nødvendig: vi regner banen i (x, y) med «akselerasjon» a = F/(2E) · v₀², tid i enheter der v₀ = 1.
  function kraft(x, y) {
    const r = Math.hypot(x, y), K = 2 * Z() * KE2;
    let F;
    if (modell() === "rutherford") F = r < R_ATOM ? K / Math.max(r * r, 1) : 0;
    else F = r < R_ATOM ? K * r / (R_ATOM ** 3) : 0;
    return [F * x / Math.max(r, 1e-9), F * y / Math.max(r, 1e-9)];
  }
  // Banen for én alfapartikkel med treffparameter b. Med v₀ = 1 og masse m er mv₀²/2 = E, så a = F/m = F/(2E).
  function regnBane(b, bredde) {
    let x = -bredde * 0.55, y = b, vx = 1, vy = 0;
    const pts = [[x, y]], ds = bredde / 1500;
    for (let i = 0; i < 6000; i++) {
      const r = Math.hypot(x, y), h = ds * Math.min(1, Math.max(0.02, r / (bredde * 0.05)));
      const [fx, fy] = kraft(x, y), ax = fx / (2 * E()), ay = fy / (2 * E());
      vx += ax * h; vy += ay * h; x += vx * h; y += vy * h;
      if (i % 4 === 0) pts.push([x, y]);
      if (Math.abs(x) > bredde * 0.6 || Math.abs(y) > bredde * 0.6) break;
    }
    pts.push([x, y]);
    return { pts, vinkel: Math.atan2(vy, vx) };
  }
  function skytEn() {
    const B = omraade(), forhold = bilde.b ? bilde.h / bilde.b : 0.4, b = (Math.random() - 0.5) * B * forhold * 0.95;
    baner.push({ ...regnBane(b, B), t: 0 });
    if (baner.length > 40) baner.shift();
  }

  // ---------- Statistikk ----------
  function thetaKvadratEttAtom() {
    // ⟨θ²⟩ for én passering i Thomsons modell, med b jevnt fordelt over atomets tverrsnitt (impulstilnærmingen)
    let s = 0, n = 0;
    for (let k = 0; k < 200; k++) {
      const b = R_ATOM * Math.sqrt((k + 0.5) / 200);
      const L = Math.sqrt(R_ATOM * R_ATOM - b * b); let I = 0;
      // ∫ F_perp dx over den rette linja gjennom kula: F_perp = K b / R³ inne i kula
      I = 2 * Z() * KE2 * b / R_ATOM ** 3 * 2 * L;
      const th = I / (2 * E());
      s += th * th; n++;
    }
    return s / n;
  }
  function skytMange(antall) {
    const N = Number($("ru-lag").value), bins = new Array(18).fill(0);
    let over90 = 0;
    if (modell() === "rutherford") {
      for (let i = 0; i < antall; i++) {
        const b = R_ATOM * Math.sqrt(-Math.log(1 - Math.random()) / N);
        const th = 2 * Math.atan(dmin() / (2 * b)) * 180 / Math.PI;
        bins[Math.min(17, Math.floor(th / 10))]++; if (th > 90) over90++;
      }
    } else {
      const s = Math.sqrt(N * thetaKvadratEttAtom() / 2);
      for (let i = 0; i < antall; i++) {
        let u = 0; while (!u) u = Math.random();
        const g1 = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()), g2 = Math.sqrt(-2 * Math.log(u)) * Math.sin(2 * Math.PI * Math.random());
        const th = Math.min(180, Math.hypot(g1, g2) * s * 180 / Math.PI);
        bins[Math.min(17, Math.floor(th / 10))]++; if (th > 90) over90++;
      }
    }
    telling = { bins, antall, over90, modell: modell() };
    $("ru-over90").textContent = `${over90} av ${antall.toLocaleString("nb-NO")}`;
    $("ru-andel").textContent = over90 ? "1 av " + Math.round(antall / over90).toLocaleString("nb-NO") : "ingen";
    tegn();
  }

  // ---------- Tegning ----------
  function tegnBilde() {
    const l = bilde, c = l.ctx, f = l.f;
    l.tom();
    const B = omraade(), sk = l.b / B, cx = l.b / 2, cy = l.h / 2;
    const X = (x) => cx + x * sk, Y = (y) => cy - y * sk;
    // Atomet: Thomsons modell som jevnt ladd kule, Rutherfords som liten kjerne
    if (modell() === "thomson") {
      c.fillStyle = f.f1; c.globalAlpha = 0.13; c.beginPath(); c.arc(cx, cy, R_ATOM * sk, 0, 2 * Math.PI); c.fill(); c.globalAlpha = 1;
      if (R_ATOM * sk < l.b) { c.strokeStyle = f.f1; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.arc(cx, cy, R_ATOM * sk, 0, 2 * Math.PI); c.stroke(); c.setLineDash([]); }
    } else {
      // Kjernen i gull har radius omtrent 7 fm
      const rk = Math.max(3, 7 * sk);
      c.fillStyle = f.f1; c.beginPath(); c.arc(cx, cy, rk, 0, 2 * Math.PI); c.fill();
      if (R_ATOM * sk < l.b) { c.strokeStyle = f.dempet; c.lineWidth = 1; c.setLineDash([4, 4]); c.beginPath(); c.arc(cx, cy, R_ATOM * sk, 0, 2 * Math.PI); c.stroke(); c.setLineDash([]); }
    }
    // Banene tegnes fram litt etter litt
    for (const bn of baner) {
      const n = Math.min(bn.pts.length, Math.floor(bn.t * 220));
      c.strokeStyle = f.f2; c.lineWidth = 1.6; c.globalAlpha = 0.8; c.beginPath();
      for (let i = 0; i < n; i++) { const [x, y] = bn.pts[i]; i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)); }
      c.stroke(); c.globalAlpha = 1;
      if (n > 0 && n < bn.pts.length) { const [x, y] = bn.pts[n - 1]; c.fillStyle = f.f2; c.beginPath(); c.arc(X(x), Y(y), 4, 0, 2 * Math.PI); c.fill(); }
    }
    // Målestokk
    const ms = Sim.steglengde(B / 4, 1);
    c.strokeStyle = f.blekk; c.fillStyle = f.blekk; c.lineWidth = 2; c.font = "12px " + Sim.MONO; c.textAlign = "center"; c.textBaseline = "bottom";
    c.beginPath(); c.moveTo(16, l.h - 14); c.lineTo(16 + ms * sk, l.h - 14); c.stroke();
    c.fillText(ms >= 1e4 ? komma(ms / 1e6, 2) + " nm" : komma(ms, 0) + " fm", 16 + ms * sk / 2, l.h - 18);
    c.textAlign = "left"; c.textBaseline = "top"; c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS;
    c.fillText(modell() === "thomson" ? "Thomson: positiv ladning jevnt fordelt i hele atomet" : "Rutherford: all positiv ladning i en liten kjerne", 10, 8);
  }
  function tegnHist() {
    const l = hist, c = l.ctx, f = l.f;
    l.tom();
    const { px, py } = Sim.akser(l, { x: [0, 180], y: [0, 7], xTekst: "spredningsvinkel θ / °", yTekst: "lg(antall)", xSteg: 30, ySteg: 1, marg: { v: 40 } });
    if (!telling) return;
    c.fillStyle = telling.modell === "rutherford" ? f.f1 : f.f2;
    telling.bins.forEach((n, i) => {
      if (!n) return;
      const y = Math.max(0.12, Math.log10(n));
      c.fillRect(px(i * 10) + 1, py(y), px(10) - px(0) - 2, py(0) - py(y));
      c.fillStyle = f.blekk; c.font = "10px " + Sim.MONO; c.textAlign = "center"; c.textBaseline = "bottom";
      c.fillText(String(n), px(i * 10 + 5), py(y) - 2);
      c.fillStyle = telling.modell === "rutherford" ? f.f1 : f.f2;
    });
  }
  function tegn() { if (bilde.b) tegnBilde(); if (hist.b) tegnHist(); }

  function oppdater() {
    $("ru-e-ut").textContent = komma(E(), 1) + " MeV";
    $("ru-lag-ut").textContent = $("ru-lag").value;
    $("ru-d").textContent = komma(dmin(), 1) + " fm";
    tegn();
  }

  for (const id of ["ru-modell", "ru-e", "ru-maal", "ru-zoom"]) $(id).addEventListener("input", () => { baner = []; telling = null; $("ru-over90").textContent = $("ru-andel").textContent = "–"; oppdater(); });
  $("ru-lag").addEventListener("input", () => { telling = null; $("ru-over90").textContent = $("ru-andel").textContent = "–"; oppdater(); });
  $("ru-en").addEventListener("click", skytEn);
  $("ru-ti").addEventListener("click", () => { for (let k = 0; k < 10; k++) setTimeout(skytEn, k * 120); });
  $("ru-mange").addEventListener("click", () => skytMange(1e6));
  $("ru-tom").addEventListener("click", () => { baner = []; tegn(); });

  let forrige = null, synlig = true, kjorer = false;
  new IntersectionObserver(([x]) => { synlig = x.isIntersecting; if (synlig && !kjorer) { kjorer = true; forrige = null; requestAnimationFrame(loop); } }).observe(el);
  function loop(t) {
    if (!synlig) { kjorer = false; return; }
    const dt = forrige === null ? 0 : Math.min(0.05, (t - forrige) / 1000); forrige = t;
    for (const b of baner) b.t += dt;
    if (bilde.b) tegnBilde();
    requestAnimationFrame(loop);
  }
  oppdater();
})();
