// Polspenning og indre resistans: Et batteri med ems ε og indre resistans r er koblet til en ytre motstand R.
// Strømmen er I = ε/(R + r), og polspenningen U = ε − rI = RI. Målingene av U mot I ligger på en rett linje med
// konstantledd ε og stigningstall −r. Effekten i den ytre motstanden, P = I²R, er størst når R = r.
// Måleinstrumentene viser to desimaler for U og tre for I, og har en liten tilfeldig feil (±0,5 % av avlesningen).

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("pl-krets");
  if (!el) return;
  const krets = Sim.lerret(el, tegn), graf = Sim.lerret($("pl-graf"), tegn);

  const BATTERI = {
    aa: { navn: "AA-batteri", e: 1.5, r: 0.25 },
    flatt: { navn: "flatt batteri", e: 4.5, r: 1.2 },
    ni: { navn: "brukt 9 V-batteri", e: 8.6, r: 3.5 },
    ukjent: { navn: "ukjent batteri", e: 0, r: 0 },
  };
  let b, R, maalinger = [], fase = 0, v = { u: 0, i: 0 };
  const R_fra = (u) => 0.1 * Math.pow(1000, u);   // 0,1 Ω til 100 Ω

  function nyttUkjent() {
    BATTERI.ukjent.e = Math.round((1.5 + Math.random() * 10.5) * 10) / 10;
    BATTERI.ukjent.r = Math.round((0.3 + Math.random() * 4.7) * 10) / 10;
  }
  function les() {
    b = BATTERI[$("pl-batteri").value];
    R = R_fra(Number($("pl-r").value));
    R = R < 1 ? Math.round(R * 100) / 100 : R < 10 ? Math.round(R * 10) / 10 : Math.round(R);
    $("pl-r-ut").textContent = komma(R, R < 1 ? 2 : R < 10 ? 1 : 0) + " Ω";
  }
  const I = () => b.e / (R + b.r);
  const støy = () => 1 + (Math.random() - 0.5) * 0.01;
  function avlest() {
    const i = I(), u = b.e - b.r * i;
    return { u: Math.round(u * støy() * 100) / 100, i: Math.round(i * støy() * 1000) / 1000 };
  }

  // Minste kvadraters metode for U = a + kI
  function linje() {
    const n = maalinger.length;
    if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const m of maalinger) { sx += m.i; sy += m.u; sxx += m.i * m.i; sxy += m.i * m.u; }
    const d = n * sxx - sx * sx;
    if (Math.abs(d) < 1e-12) return null;
    const k = (n * sxy - sx * sy) / d, a = (sy - k * sx) / n;
    return { a, k };
  }

  function oppdater() {
    les();
    const i = I(), P = i * i * R;
    v = avlest();
    $("pl-u").textContent = komma(v.u, 2) + " V";
    $("pl-i").textContent = komma(v.i, 3) + " A";
    $("pl-p").textContent = Sim.tall(P, 3) + " W";
    const lin = linje();
    $("pl-e-fit").textContent = lin ? komma(lin.a, 2) + " V" : "–";
    $("pl-r-fit").textContent = lin ? komma(-lin.k, 2) + " Ω" : "–";
    $("pl-fasit").textContent = $("pl-batteri").value === "ukjent" && !$("pl-vis").checked ? "skjult" : `ε = ${komma(b.e, 2)} V, r = ${komma(b.r, 2)} Ω`;
    tabell();
    tegn();
  }
  function tabell() {
    const tb = $("pl-tabell");
    tb.innerHTML = maalinger.map((m, k) => `<tr><td>${k + 1}</td><td>${komma(m.R, m.R < 1 ? 2 : 1)}</td><td>${komma(m.u, 2)}</td><td>${komma(m.i, 3)}</td><td>${komma(m.u * m.i, 3)}</td></tr>`).join("") ||
      '<tr><td colspan="5">Ingen målinger ennå. Velg R og trykk «Lagre målingen».</td></tr>';
  }

  // ---------- Tegning ----------
  // fs(px): skriftstørrelsen i figurens koordinater, minst 11 px på skjermen
  let fs = (p) => p;
  function instrument(c, x, y, bokstav, verdi, f) {
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, 20, 0, 2 * Math.PI); c.fill(); c.stroke();
    c.fillStyle = f.blekk; c.font = "700 " + Math.min(21, fs(16)) + "px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(bokstav, x, y + 1);
    c.font = fs(13) + "px " + Sim.MONO; c.fillStyle = f.f1; c.textAlign = bokstav === "V" ? "right" : "center";
    if (bokstav === "V") {   // tallet står over voltmeteret, med bakgrunn så ledningen ikke går gjennom det
      const w = c.measureText(verdi).width, ty = y - 24 - fs(13) * 0.7;
      c.fillStyle = f.flate; c.fillRect(634 - w - 3, ty - fs(13) * 0.65, w + 6, fs(13) * 1.3); c.fillStyle = f.f1; c.fillText(verdi, 634, ty);
    } else c.fillText(verdi, x, y + 23 + fs(13));
  }
  function tegnKrets() {
    const l = krets, c = l.ctx, f = l.f, B = l.b, Hh = l.h;
    l.tom();
    const sk = Math.min(B / 640, Hh / 300), ox = (B - 640 * sk) / 2, oy = (Hh - 300 * sk) / 2, smal = sk < 0.8;
    fs = (p) => Math.max(p, 11.5 / sk);
    c.save(); c.translate(ox, oy); c.scale(sk, sk);
    // Ledningene: rektangel med batteriet til venstre, motstanden til høyre og amperemeteret øverst
    const xv = 110, xh = 520, yt = 70, yb = 240;
    c.strokeStyle = f.blekk; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(xv, yt); c.lineTo(xh, yt); c.lineTo(xh, yb); c.lineTo(xv, yb); c.closePath(); c.stroke();
    // Batteriet med indre resistans i en stiplet boks
    c.fillStyle = f.papir; c.fillRect(xv - 40, 105, 80, 100);
    c.strokeStyle = f.dempet; c.setLineDash([5, 4]); c.lineWidth = 1.5; c.strokeRect(xv - 40, 100, 80, 110); c.setLineDash([]);
    c.strokeStyle = f.blekk; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(xv, 100); c.lineTo(xv, 118); c.moveTo(xv - 18, 118); c.lineTo(xv + 18, 118); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.moveTo(xv - 9, 128); c.lineTo(xv + 9, 128); c.stroke();
    c.lineWidth = 2.5; c.beginPath(); c.moveTo(xv, 128); c.lineTo(xv, 145); c.stroke();
    c.fillStyle = f.flate; c.fillRect(xv - 8, 145, 16, 40); c.strokeRect(xv - 8, 145, 16, 40);
    c.beginPath(); c.moveTo(xv, 185); c.lineTo(xv, 210); c.stroke();
    // På små skjermer står tallene til høyre for batteriet, der det er plass til større skrift
    const bx = smal ? xv + 50 : xv - 46;
    c.fillStyle = f.dempet; c.font = fs(13) + "px " + Sim.SANS; c.textAlign = smal ? "left" : "right"; c.textBaseline = "middle";
    const skjult = $("pl-batteri").value === "ukjent" && !$("pl-vis").checked;
    c.fillText("ε" + (skjult ? "" : " = " + komma(b.e, 1) + " V"), bx, 123);
    c.fillText("r" + (skjult ? "" : " = " + komma(b.r, 2) + " Ω"), bx, 165);
    if (smal) c.fillText(b.navn, xv - 40, yb + 24); else c.fillText(b.navn, xv - 46, 222);
    c.fillStyle = f.f1; c.font = "700 " + fs(14) + "px " + Sim.SANS; c.textAlign = "left"; c.fillText("+", xv + 22, 112);
    // Ytre motstand (variabel)
    c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2.5;
    c.fillRect(xh - 14, 120, 28, 70); c.strokeRect(xh - 14, 120, 28, 70);
    c.beginPath(); c.moveTo(xh - 30, 200); c.lineTo(xh + 30, 110); c.stroke();
    c.beginPath(); c.moveTo(xh + 30, 110); c.lineTo(xh + 18, 113); c.lineTo(xh + 26, 121); c.closePath(); c.fillStyle = f.blekk; c.fill();
    c.fillStyle = f.dempet; c.font = fs(13) + "px " + Sim.SANS; c.textAlign = "right"; c.fillText("R = " + komma(R, R < 1 ? 2 : R < 10 ? 1 : 0) + " Ω", xh - 36, 160);
    // Voltmeteret er koblet parallelt med R, altså over polene på batteriet
    const xV = 605;
    c.strokeStyle = f.blekk; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(xh, yt); c.lineTo(xV, yt); c.lineTo(xV, yb); c.lineTo(xh, yb); c.stroke();
    c.fillStyle = f.blekk; for (const y of [yt, yb]) { c.beginPath(); c.arc(xh, y, 3.5, 0, 2 * Math.PI); c.fill(); }
    instrument(c, xV, 155, "V", komma(v.u, 2) + " V", f);
    instrument(c, 330, yt + 0.01, "A", komma(v.i, 3) + " A", f);
    // Elektroner som flytter seg (motsatt av strømretningen), farten øker med strømmen
    const vfart = Math.min(160, I() * 60), omkrets = 2 * (xh - xv + yb - yt);
    c.fillStyle = f.f2;
    for (let k = 0; k < 28; k++) {
      let s = (k / 28 * omkrets + fase * vfart) % omkrets;
      // Elektronene går fra minuspolen (nederst) rundt mot plusspolen: mot klokka i figuren
      s = omkrets - s;
      let x, y;
      const L1 = xh - xv, L2 = yb - yt;
      if (s < L1) { x = xv + s; y = yt; } else if (s < L1 + L2) { x = xh; y = yt + s - L1; } else if (s < 2 * L1 + L2) { x = xh - (s - L1 - L2); y = yb; } else { x = xv; y = yb - (s - 2 * L1 - L2); }
      if (x === xv && y > 95 && y < 215) continue;
      if (x === xh && y > 115 && y < 195) continue;
      c.beginPath(); c.arc(x, y, 3.2, 0, 2 * Math.PI); c.fill();
    }
    c.restore();
  }

  function tegnGraf() {
    const l = graf, c = l.ctx, f = l.f;
    l.tom();
    const imaks = Math.max(0.1, ...maalinger.map((m) => m.i)) * 1.15, umaks = Math.max(0.5, b.e, ...maalinger.map((m) => m.u)) * 1.15;
    const { px, py } = Sim.akser(l, { x: [0, imaks], y: [0, umaks], xTekst: "I / A", yTekst: "U / V" });
    const lin = linje();
    if (lin) {
      const i1 = Math.min(imaks, lin.k < 0 ? -lin.a / lin.k : imaks);
      c.strokeStyle = f.dempet; c.lineWidth = 1.5; c.setLineDash([6, 4]);
      c.beginPath(); c.moveTo(px(0), py(lin.a)); c.lineTo(px(i1), py(lin.a + lin.k * i1)); c.stroke(); c.setLineDash([]);
    }
    c.fillStyle = f.f1;
    for (const m of maalinger) { c.beginPath(); c.arc(px(m.i), py(m.u), 4.5, 0, 2 * Math.PI); c.fill(); }
  }
  function tegn() { if (!b) return; if (krets.b) tegnKrets(); if (graf.b) tegnGraf(); }

  $("pl-r").addEventListener("input", oppdater);
  $("pl-vis").addEventListener("input", oppdater);
  $("pl-batteri").addEventListener("input", () => { maalinger = []; oppdater(); });
  $("pl-lagre").addEventListener("click", () => { maalinger.push({ R, u: v.u, i: v.i }); oppdater(); });
  $("pl-tom").addEventListener("click", () => { maalinger = []; oppdater(); });
  $("pl-ny").addEventListener("click", () => { nyttUkjent(); $("pl-batteri").value = "ukjent"; $("pl-vis").checked = false; maalinger = []; oppdater(); });
  $("pl-kopier").addEventListener("click", () => Sim.kopier("R (Ω)\tU (V)\tI (A)\n" + maalinger.map((m) => [m.R, m.u, m.i].map((x) => komma(x, 3)).join("\t")).join("\n"), $("pl-kopier")));

  // Elektronene beveger seg hele tiden
  let forrige = null, synlig = true, kjorer = false;
  new IntersectionObserver(([x]) => { synlig = x.isIntersecting; if (synlig && !kjorer) { kjorer = true; forrige = null; requestAnimationFrame(bilde); } }).observe(el);
  function bilde(t) {
    if (!synlig) { kjorer = false; return; }
    if (forrige !== null) fase += Math.min(0.05, (t - forrige) / 1000);
    forrige = t;
    if (krets.b && b) tegnKrets();
    requestAnimationFrame(bilde);
  }
  nyttUkjent();
  oppdater();
})();
