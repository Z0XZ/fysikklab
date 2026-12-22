// Bohrs atommodell for hydrogen: energinivåene er E_n = −13,6 eV / n². Når elektronet hopper fra nivå m til et lavere nivå n,
// sendes det ut et foton med energien E = E_m − E_n og bølgelengden λ = hc/E, der hc = 1239,84 eV·nm.
// Et foton kan bare absorberes hvis energien passer med et hopp oppover (eller er stor nok til å ionisere atomet).
// Elektroner i høyere nivåer faller tilbake etter kort tid, til et tilfeldig lavere nivå.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("bo-niva");
  if (!el) return;
  const niv = Sim.lerret(el, tegn), spek = Sim.lerret($("bo-spekter"), tegn);

  const E1 = 13.6, HC = 1239.84, NMAKS = 6, TOL = 0.03;
  const E = (n) => -E1 / (n * n);
  const lam = (dE) => HC / dE;

  // Omtrentlig farge for en bølgelengde i nm (null utenfor det synlige området)
  function farge(l) {
    if (l < 380 || l > 750) return null;
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = (440 - l) / 60; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; }
    else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; }
    else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1;
    const s = l < 420 ? 0.3 + 0.7 * (l - 380) / 40 : l > 700 ? 0.3 + 0.7 * (750 - l) / 50 : 1;
    const c = (x) => Math.round(255 * Math.pow(x * s, 0.8));
    return `rgb(${c(r)},${c(g)},${c(b)})`;
  }
  const omraade = (l) => (l < 380 ? "ultrafiolett" : l > 750 ? "infrarødt" : "synlig lys");
  const SERIE = { 1: "Lyman", 2: "Balmer", 3: "Paschen", 4: "Brackett", 5: "Pfund" };

  let n = 1, ionisert = false, venter = 0, piler = [], fotoner = [], linjer = new Map(), siste = null, auto = false, autoKlokke = 0;
  const modus = () => $("bo-modus").value;

  // ---------- Hendelser ----------
  function hopp(fra, til, foton) {
    piler.push({ fra, til, t: 0, foton });
    if (piler.length > 6) piler.shift();
  }
  function sendUt(fra, til) {
    const dE = E(fra) - E(til), l = lam(dE);
    hopp(fra, til, true);
    fotoner.push({ l, t: 0, ut: true, y: til });
    siste = { dE, l, fra, til };
    if (modus() === "emisjon") linjer.set(`${fra}-${til}`, { l, n: til });
    n = til; venter = 0;
  }
  function eksiter(til) {
    if (ionisert) { ionisert = false; n = 1; }
    if (til <= n) return;
    hopp(n, til, false);
    n = til; venter = 0;
  }
  // Absorpsjon: fotonet kommer inn fra venstre og treffer atomet etter 0,6 s
  function sendFoton(eV) {
    fotoner.push({ l: lam(eV), eV, t: 0, ut: false });
  }
  function treff(f) {
    // I absorpsjonsmodus treffer hvert foton et nytt atom i gassen, som er i startnivået
    if (modus() === "absorpsjon") { n = Number($("bo-start").value); ionisert = false; venter = 0; }
    if (ionisert) { f.forbi = true; return; }
    const ion = -E(n);
    if (f.eV >= ion - 1e-9) {
      ionisert = true; siste = { dE: f.eV, l: f.l, fra: n, til: Infinity, kin: f.eV - ion };
      hopp(n, Infinity, false);
      if (modus() === "absorpsjon") linjer.set("ion" + n, { l: HC / ion, n, kont: true });
      return;
    }
    for (let m = n + 1; m <= NMAKS + 14; m++) {
      if (Math.abs(E(m) - E(n) - f.eV) < TOL) {
        siste = { dE: E(m) - E(n), l: lam(E(m) - E(n)), fra: n, til: m, abs: true };
        if (modus() === "absorpsjon") linjer.set(`${n}-${m}`, { l: lam(E(m) - E(n)), n });
        hopp(n, Math.min(m, NMAKS), false);
        n = Math.min(m, NMAKS); venter = 0;
        return;
      }
    }
    f.forbi = true;
  }

  function steg(dt) {
    for (const p of piler) p.t += dt;
    for (const f of fotoner) {
      const før = f.t; f.t += dt;
      if (!f.ut && før < 0.6 && f.t >= 0.6) treff(f);
    }
    fotoner = fotoner.filter((f) => f.t < (f.ut ? 1.6 : f.forbi ? 1.4 : 0.6));
    // Spontan utsending: elektronet blir i et høyere nivå omtrent et halvt sekund (i virkeligheten omtrent 10⁻⁸ s)
    if (!ionisert && n > 1) {
      venter += dt;
      if (venter > 0.7) { const til = 1 + Math.floor(Math.random() * (n - 1)); sendUt(n, til); }
    }
    if (ionisert && modus() === "emisjon") { venter += dt; if (venter > 1.2) { ionisert = false; sendUt(NMAKS, 1 + Math.floor(Math.random() * (NMAKS - 1))); } }
    if (auto) {
      autoKlokke += dt;
      if (autoKlokke > 0.55 && n === 1 && !ionisert) { autoKlokke = 0; eksiter(2 + Math.floor(Math.random() * (NMAKS - 1))); }
    }
    oppdater();
  }

  // ---------- Tegning ----------
  function tegnNiva() {
    const l = niv, c = l.ctx, f = l.f, b = l.b, h = l.h;
    l.tom();
    const topp = 28, bunn = h - 22, smal = b < 560, xa = smal ? 44 : 58, x0 = xa + (smal ? 8 : 12), x1 = Math.min(b * (smal ? 0.42 : 0.5), 460);
    const yE = (e) => topp + (0 - e) / E1 * (bunn - topp) * 0.98 + 14;
    // Energiakse
    c.strokeStyle = f.blekk; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(xa, yE(0) - 20); c.lineTo(xa, yE(-E1)); c.stroke();
    c.font = "11px " + Sim.MONO; c.fillStyle = f.dempet; c.textAlign = "right"; c.textBaseline = "middle";
    for (const e of [0, -2, -4, -6, -8, -10, -12, -13.6]) { c.fillText(komma(e, e === -13.6 ? 1 : 0), xa - 6, yE(e)); c.beginPath(); c.moveTo(xa - 3, yE(e)); c.lineTo(xa, yE(e)); c.stroke(); }
    c.textAlign = "left"; c.textBaseline = "bottom"; c.fillText("E / eV", xa - 40, yE(0) - 22);
    // Ionisert område over E = 0
    c.fillStyle = f.rute; c.fillRect(x0, yE(0) - 20, x1 - x0, 20);
    c.fillStyle = f.dempet; c.textBaseline = "middle"; c.fillText(smal ? "fritt elektron" : "fritt elektron (ionisert)", x0 + 6, yE(0) - 10);
    // Nivåene. De øverste ligger tett, så tekstene spres og får en tynn strek inn til nivået.
    const yt = Sim.spre(Array.from({ length: NMAKS }, (_, i) => yE(E(i + 1))), 13);
    for (let k = 1; k <= NMAKS; k++) {
      const y = yE(E(k));
      c.strokeStyle = k === n && !ionisert ? f.f1 : f.blekk; c.lineWidth = k === n && !ionisert ? 3 : 1.5;
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
      c.fillStyle = f.dempet; c.font = "11px " + Sim.MONO; c.textBaseline = "middle"; c.textAlign = "left";
      c.strokeStyle = f.dempet; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x1 + 2, y); c.lineTo(x1 + 11, yt[k - 1]); c.stroke();
      c.fillText(`n = ${k}${smal ? " " : "   "}${komma(E(k), 2)} eV`, x1 + 14, yt[k - 1]);
    }
    // Pilene for de siste hoppene
    piler.forEach((p, i) => {
      const x = x0 + 40 + i * (x1 - x0 - 80) / 6, a = Math.max(0.25, 1 - p.t / 6);
      const y0 = yE(E(p.fra)), y1 = p.til === Infinity ? yE(0) - 18 : yE(E(p.til));
      const ned = y1 > y0, lfar = p.foton ? farge(lam(E(p.fra) - E(p.til))) : null;
      c.globalAlpha = a; c.strokeStyle = c.fillStyle = lfar || (p.foton ? f.dempet : f.f2); c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1 + (ned ? -8 : 8)); c.stroke();
      c.beginPath(); c.moveTo(x, y1); c.lineTo(x - 5, y1 + (ned ? -10 : 10)); c.lineTo(x + 5, y1 + (ned ? -10 : 10)); c.closePath(); c.fill();
      c.globalAlpha = 1;
    });
    // Elektronet
    const ye = ionisert ? yE(0) - 10 : yE(E(n)), xe = ionisert ? x1 - 20 : x0 + 16;
    c.fillStyle = f.f2; c.beginPath(); c.arc(xe, ye, 7, 0, 2 * Math.PI); c.fill();
    c.strokeStyle = f.papir; c.lineWidth = 1.6; c.beginPath(); c.moveTo(xe - 3.5, ye); c.lineTo(xe + 3.5, ye); c.stroke();
    // Fotonene som bølgetog
    const xs = x1 + (smal ? 125 : 160), xe2 = b - 10;
    for (const p of fotoner) {
      const fc = farge(p.l) || f.dempet;
      let xm, y;
      if (p.ut) { xm = xs + (xe2 - xs) * Math.min(1, p.t / 1.6); y = yE(E(p.y)) * 0 + h * 0.45; }
      else { const u = p.t / 0.6; xm = p.forbi ? xs - 120 + (xe2 - xs + 120) * (p.t / 1.4) : b - 10 - (b - 10 - (xs - 120)) * Math.min(1, u); y = h * 0.6; }
      bolge(c, xm, y, p.l, fc);
      if (!farge(p.l)) { c.fillStyle = f.dempet; c.font = "11px " + Sim.SANS; c.textAlign = "center"; c.fillText(p.l < 380 ? "UV" : "IR", xm, y - 18); }
    }
    c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "top";
    if (smal) { c.textAlign = "right"; c.fillText(modus() === "emisjon" ? "fotoner ut →" : "← fotoner inn", b - 10, 6); }
    else c.fillText(modus() === "emisjon" ? "fotoner som sendes ut →" : "← fotoner som sendes inn", (xs + xe2) / 2, 8);
  }
  function bolge(c, xm, y, l, fc) {
    const bl = Math.max(5, Math.min(26, l / 30)), len = 70;
    c.strokeStyle = fc; c.lineWidth = 2.2; c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = xm - len / 2 + len * i / 40, env = Math.sin(Math.PI * i / 40);
      const yy = y + 8 * env * Math.sin(2 * Math.PI * (x - xm) / bl);
      i ? c.lineTo(x, yy) : c.moveTo(x, yy);
    }
    c.stroke();
  }

  // Spekteret: logaritmisk akse fra 80 nm til 2000 nm, med det synlige området i farger
  function tegnSpekter() {
    const l = spek, c = l.ctx, f = l.f, b = l.b, h = l.h;
    l.tom();
    const x0 = 20, x1 = b - 20, ya = 18, yb = h - 34, L0 = Math.log(80), L1 = Math.log(2000);
    const px = (lam) => x0 + (Math.log(lam) - L0) / (L1 - L0) * (x1 - x0);
    const abs = modus() === "absorpsjon";
    c.fillStyle = abs ? f.flate : "#0b0d12"; c.fillRect(x0, ya, x1 - x0, yb - ya);
    // Det synlige området: hele stripa i absorpsjonsspekteret, en smal stripe under i emisjonsspekteret
    for (let lm = 380; lm <= 750; lm += 1) { c.fillStyle = farge(lm); c.fillRect(px(lm), abs ? ya : yb + 1, px(lm + 1) - px(lm) + 0.6, abs ? yb - ya : 4); }
    c.strokeStyle = f["rute-sterk"]; c.lineWidth = 1; c.strokeRect(x0, ya, x1 - x0, yb - ya);
    // Ionisering absorberer alle fotoner med nok energi: et sammenhengende mørkt område på kortbølgesiden
    for (const v of linjer.values()) if (v.kont) {
      c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(x0, ya, px(v.l) - x0, yb - ya);
    }
    for (const v of linjer.values()) {
      if (v.kont || v.l < 80 || v.l > 2000) continue;
      const x = px(v.l);
      c.strokeStyle = abs ? "#000" : farge(v.l) || "#d9dde6"; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x, ya); c.lineTo(x, yb); c.stroke();
    }
    c.fillStyle = f.dempet; c.font = "11px " + Sim.MONO; c.textAlign = "center"; c.textBaseline = "top";
    for (const v of [100, 200, 400, 700, 1000, 2000]) { c.fillText(String(v), px(v), yb + 6); c.beginPath(); c.moveTo(px(v), yb); c.lineTo(px(v), yb + 3); c.stroke(); }
    c.textAlign = "right"; c.fillText("λ / nm", x1, yb + 18);
    c.textAlign = "left"; c.fillText("ultrafiolett", x0 + 4, yb + 18);
    c.textAlign = "center"; c.fillText("synlig", px(530), yb + 18);
    c.textBaseline = "bottom"; c.fillText(abs ? "absorpsjonsspekter" : "emisjonsspekter", (x0 + x1) / 2, ya - 2);
  }

  function tegn() { if (niv.b) tegnNiva(); if (spek.b) tegnSpekter(); }

  function oppdater() {
    $("bo-n").textContent = ionisert ? "ionisert" : String(n);
    $("bo-e").textContent = ionisert ? "≥ 0 eV" : komma(E(n), 2) + " eV";
    if (siste) {
      $("bo-df").textContent = komma(siste.dE, 2) + " eV";
      $("bo-l").textContent = komma(siste.l, 0) + " nm";
      $("bo-f").textContent = Sim.tall(2.99792458e8 / (siste.l * 1e-9), 3) + " Hz";
      $("bo-om").textContent = omraade(siste.l) + (siste.til !== Infinity && !siste.abs && SERIE[siste.til] ? ` (${SERIE[siste.til]})` : "");
    }
    const eV = Number($("bo-foton").value);
    $("bo-foton-ut").textContent = `${komma(eV, 2)} eV, λ = ${komma(lam(eV), 0)} nm`;
    tegn();
  }

  // ---------- Styring ----------
  for (let m = 2; m <= NMAKS; m++) $("bo-eks").insertAdjacentHTML("beforeend", `<button class="knapp lys" type="button" data-n="${m}">n = ${m}</button>`);
  $("bo-eks").addEventListener("click", (e) => { const k = e.target.closest("[data-n]"); if (k) eksiter(Number(k.dataset.n)); });
  $("bo-send").addEventListener("click", () => sendFoton(Number($("bo-foton").value)));
  $("bo-foton").addEventListener("input", oppdater);
  // Hvitt lys: fotoner med alle energier. Bare de som passer med et hopp fra startnivået, blir absorbert.
  $("bo-hvitt").addEventListener("click", () => {
    const st = Number($("bo-start").value), liste = [];
    for (let m = st + 1; m <= NMAKS; m++) liste.push(E(m) - E(st));
    liste.push(-E(st) + 0.6, -E(st) + 2.5);
    while (liste.length < 16) { const e = 0.5 + Math.random() * 14.5; if (liste.every((x) => Math.abs(x - e) > 0.1)) liste.push(e); }
    liste.sort(() => Math.random() - 0.5).forEach((e, k) => setTimeout(() => sendFoton(e), k * 350));
  });
  $("bo-auto").addEventListener("input", () => { auto = $("bo-auto").checked; });
  $("bo-tom").addEventListener("click", () => { linjer.clear(); siste = null; for (const id of ["bo-df", "bo-l", "bo-f", "bo-om"]) $(id).textContent = "–"; tegn(); });
  $("bo-grunn").addEventListener("click", () => { n = Number($("bo-start").value); ionisert = false; venter = -1e9; tegn(); oppdater(); });
  function byttModus() {
    const abs = modus() === "absorpsjon";
    for (const e of document.querySelectorAll(".bo-emisjon")) e.hidden = abs;
    for (const e of document.querySelectorAll(".bo-absorpsjon")) e.hidden = !abs;
    linjer.clear(); siste = null; ionisert = false; n = abs ? Number($("bo-start").value) : 1; auto = false; $("bo-auto").checked = false;
    for (const id of ["bo-df", "bo-l", "bo-f", "bo-om"]) $(id).textContent = "–";
    oppdater();
  }
  $("bo-modus").addEventListener("input", byttModus);
  $("bo-start").addEventListener("input", () => { n = Number($("bo-start").value); ionisert = false; oppdater(); });

  // I absorpsjonsmodus holdes elektronet i startnivået: Atomene i en gass blir truffet av nye fotoner hele tiden,
  // og et atom som har sendt ut lys igjen, er tilbake i startnivået. Derfor faller elektronet tilbake hit.
  const vanligSteg = steg;
  function stegMedModus(dt) {
    if (modus() === "absorpsjon") {
      for (const p of piler) p.t += dt;
      for (const f of fotoner) { const før = f.t; f.t += dt; if (!f.ut && før < 0.6 && f.t >= 0.6) treff(f); }
      fotoner = fotoner.filter((f) => f.t < (f.ut ? 1.6 : f.forbi ? 1.4 : 0.6));
      const start = Number($("bo-start").value);
      if (ionisert || n !== start) { venter += dt; if (venter > 1.0) { if (!ionisert) hopp(n, start, true); n = start; ionisert = false; venter = 0; } }
      oppdater();
    } else vanligSteg(dt);
  }

  let forrige = null, synlig = true, kjorer = false;
  new IntersectionObserver(([x]) => { synlig = x.isIntersecting; if (synlig && !kjorer) { kjorer = true; forrige = null; requestAnimationFrame(bilde); } }).observe(el);
  function bilde(t) {
    if (!synlig) { kjorer = false; return; }
    const dt = forrige === null ? 0 : Math.min((t - forrige) / 1000, 0.05);
    forrige = t;
    stegMedModus(dt);
    requestAnimationFrame(bilde);
  }
  byttModus();
})();
