// Ladning ved gnidning og influens: Gni en stav med en duk, og lad en elektrostatisk pendel ved berøring eller influens.
// Modellen er kvalitativ. Hver gjenstand har positive ioner (+) som står fast, og elektroner (−).
// I isolatorene (stavene, dukene og isopor) er hvert elektron bundet til sitt sted. Det kan bare forskyves litt
// (polarisering), og overskuddselektroner blir liggende der de havnet. I lederen (kula av aluminiumsfolie) beveger
// elektronene seg fritt inne i kula, drevet av kreftene fra alle ladningene (Coulombs lov). De positive ionene i lederen
// regnes som en jevnt ladd kule. Ved kontakt går et elektron over når det havner der potensialet er høyere, altså når
// energien blir lavere. Fingeren kobler kula til jorda (V = 0). Potensialet til den ledende kula er
// V = V_ytre(sentrum) + k_i·Q/R (eksakt for en kule). Krefter mellom ladningene i den ledende kula regnes med en mindre
// konstant k_i, så forskyvningen av elektronene blir synlig. Ett symbol står for svært mange ekte ladninger.

(function () {
  const $ = Sim.$;
  const el = $("gni");
  if (!el) return;
  const l = Sim.lerret(el, tegn);

  const W = 1000, H = 600, BORD = 560;
  const K = 1.2e6, KI = K / 3, EPS = 10, EPS2 = EPS * EPS;
  const G = 7600, M = 0.6, L = 300, R = 52, DEMPING = 2.2, MU = 0.17;
  const PIVOT = { x: 700, y: 40 }, STANG = 930;
  const MAKS = 16, GNI_STREKNING = 38, FLYTID = 0.28, KONTAKT_DT = 1 / 30;
  const STAV_B = 320, STAV_H = 36, DUK_B = 150, DUK_H = 70;
  const STAV_HVILE = { x: 180, y: 340 }, DUK_HVILE = { x: 215, y: 488 };

  const STAVER = {
    ebonitt: { navn: "Ebonittstav", duk: "skinn", far: true, farge: "#3b3633", kant: "#1d1a18" },
    glass: { navn: "Glasstav", duk: "silke", far: false, farge: "rgba(150,195,220,0.45)", kant: "#6f9bb4" },
    pleksi: { navn: "Pleksiglasstav", duk: "silke", far: false, farge: "rgba(205,222,232,0.5)", kant: "#8ea6b5" },
  };
  const DUKER = { skinn: { navn: "Skinnduk", farge: "#9a6b43", kant: "#6b4529" }, silke: { navn: "Silkeduk", farge: "#eee4cf", kant: "#b8a682" } };

  // ---------- Gjenstandene ----------
  // ioner og plasser (der overskuddselektroner kan ligge) er i lokale koordinater. Hvert elektron har ion (indeks)
  // eller plass (indeks). I lederen er elektronene frie, og x, y er posisjonen deres. Et bundet elektron ligger oppå
  // ionet sitt i beregningene, så et nøytralt par ikke er en dipol. Det tegnes forskjøvet med av, så begge synes.
  function isolator(type, ioner, plasser, av) {
    return { type, x: 0, y: 0, ioner, plasser, av, leder: false, el: ioner.map((p, i) => ({ ion: i, plass: -1, x: p.x, y: p.y })) };
  }
  function lagStav() {
    const ioner = [], plasser = [];
    for (let k = 0; k < 10; k++) {
      const x = -80 + 25 * k;
      ioner.push({ x, y: -9 }, { x, y: 9 });
      plasser.push({ x: x + 4, y: 0 }, { x: x + 16.5, y: -9 }, { x: x + 16.5, y: 9 });
    }
    const o = isolator("stav", ioner, plasser, 8);
    o.b = STAV_B; o.h = STAV_H; o.x = STAV_HVILE.x; o.y = STAV_HVILE.y;
    return o;
  }
  function lagDuk() {
    const ioner = [], plasser = [];
    for (let k = 0; k < 5; k++) {
      const x = -56 + 28 * k;
      ioner.push({ x, y: -20 }, { x, y: 0 }, { x, y: 20 });
      plasser.push({ x: x + 17, y: -10 }, { x: x + 17, y: 10 }, { x: x + 4, y: -29 }, { x: x + 4, y: 29 });
    }
    const o = isolator("duk", ioner, plasser, 8);
    o.b = DUK_B; o.h = DUK_H; o.x = DUK_HVILE.x; o.y = DUK_HVILE.y;
    return o;
  }
  const KULESTEDER = [{ x: 0, y: 0 }];
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; KULESTEDER.push({ x: 18 * Math.cos(a), y: 18 * Math.sin(a) }); }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r = i % 2 ? 31 : 36; KULESTEDER.push({ x: r * Math.cos(a), y: r * Math.sin(a) }); }
  function lagKule(leder) {
    const plasser = [];
    for (let i = 0; i < 24; i++) { const a = (i + 0.5) * Math.PI / 12; plasser.push({ x: 45 * Math.cos(a), y: 45 * Math.sin(a) }); }
    const o = isolator("kule", KULESTEDER.map((p) => ({ ...p })), plasser, 7);
    o.leder = leder; o.theta = 0; o.omega = 0;
    if (leder) for (const e of o.el) { e.ion = -1; e.x += 3; }
    plasser.length = leder ? 0 : plasser.length;
    plasserKule(o);
    return o;
  }
  function plasserKule(k) { k.x = PIVOT.x + L * Math.sin(k.theta); k.y = PIVOT.y + L * Math.cos(k.theta); }

  let stav, duk, kule, valgStav = "ebonitt", finger = false, visKraft = false;
  let gniAkk = 0, forrigeRel = null, kontaktKlokke = 0, flygere = [], tween = null, dras = null, F = { x: 0, y: 0 };

  const netto = (o) => o.ioner.length - o.el.length;       // i elementærladninger
  const hjem = (o, e) => (e.ion >= 0 ? o.ioner[e.ion] : o.plasser[e.plass]);
  const harEl = (o, i) => o.el.some((e) => e.ion === i);
  const opptatt = (o, j) => o.el.some((e) => e.plass === j);
  const iVerden = (o, p) => ({ x: o.x + p.x, y: o.y + p.y });

  // ---------- Felt og potensial ----------
  // Ladningene i staven og duken (i verdenskoordinater) og deres felt
  function ytreLadninger() {
    const q = [];
    for (const o of [stav, duk]) {
      for (const p of o.ioner) q.push(o.x + p.x, o.y + p.y, 1, null);
      for (const e of o.el) q.push(o.x + e.x, o.y + e.y, -1, e);
    }
    return q;
  }
  function E(q, px, py) {
    let ex = 0, ey = 0;
    for (let i = 0; i < q.length; i += 4) {
      const dx = px - q[i], dy = py - q[i + 1], r2 = dx * dx + dy * dy + EPS2, f = K * q[i + 2] / (r2 * Math.sqrt(r2));
      ex += f * dx; ey += f * dy;
    }
    return [ex, ey];
  }
  function Vytre(px, py, unntatt) {
    let v = 0;
    for (const o of [stav, duk]) {
      for (const p of o.ioner) v += K / Math.sqrt((o.x + p.x - px) ** 2 + (o.y + p.y - py) ** 2 + EPS2);
      for (const e of o.el) if (e !== unntatt) v -= K / Math.sqrt((o.x + e.x - px) ** 2 + (o.y + e.y - py) ** 2 + EPS2);
    }
    return v;
  }
  // Potensialet fra kula. Den ledende kula regnes som en punktladning i sentrum, isoporkula ladning for ladning.
  function Vkule(px, py, unntatt) {
    if (kule.leder) return K * netto(kule) / Math.max(R, Math.hypot(px - kule.x, py - kule.y));
    let v = 0;
    for (const p of kule.ioner) v += K / Math.sqrt((kule.x + p.x - px) ** 2 + (kule.y + p.y - py) ** 2 + EPS2);
    for (const e of kule.el) if (e !== unntatt) v -= K / Math.sqrt((kule.x + e.x - px) ** 2 + (kule.y + e.y - py) ** 2 + EPS2);
    return v;
  }
  const V = (px, py, unntatt) => Vytre(px, py, unntatt) + Vkule(px, py, unntatt);
  // Potensialet til den ledende kula når ladningen er Q + dq (dq = ±½ gir energien ved å flytte ett elektron)
  const Vleder = (dq, unntatt) => Vytre(kule.x, kule.y, unntatt) + KI * (netto(kule) + dq) / R;

  // ---------- Flytte elektroner ----------
  function nærmeste(liste, p, maks = Infinity) {
    let best = null, d = maks;
    for (const x of liste) { const a = Math.hypot(x.p.x - p.x, x.p.y - p.y); if (a < d) { d = a; best = x; } }
    return best;
  }
  // Elektroner i gjenstanden o med verdensposisjon. hvilke: "overskudd", "bundet" eller "alle"
  function elektroner(o, hvilke = "alle") {
    return o.el.filter((e) => hvilke === "alle" || (hvilke === "overskudd") === (e.ion < 0)).map((e) => ({ e, p: iVerden(o, e) }));
  }
  function hull(o) { return o.ioner.map((p, i) => ({ i, p: iVerden(o, p) })).filter((h) => !harEl(o, h.i)); }
  function ledigePlasser(o) { return o.plasser.map((p, j) => ({ j, p: iVerden(o, p) })).filter((x) => !opptatt(o, x.j)); }
  function fjern(o, e) { o.el.splice(o.el.indexOf(e), 1); }
  // Legger et elektron i o nær punktet p (verden). fra er der elektronet kommer fra, så det kan tegnes mens det flyr.
  function plassFor(o, p) {
    if (o.leder) return { leder: true };
    const h = nærmeste(hull(o), p, 34);
    if (h) return { ion: h.i, p: h.p };
    const s = nærmeste(ledigePlasser(o), p, 90);
    return s ? { plass: s.j, p: s.p } : null;
  }
  function legg(o, p, fra, plass = plassFor(o, p)) {
    if (!plass) return false;
    let e;
    if (plass.leder) {
      let x = p.x - o.x, y = p.y - o.y; const r = Math.hypot(x, y), m = R - 5;
      if (r > m) { x *= m / r; y *= m / r; }
      e = { ion: -1, plass: -1, x, y };
    } else {
      e = { ion: plass.ion ?? -1, plass: plass.plass ?? -1, x: 0, y: 0 };
      const h = hjem(o, e); e.x = h.x; e.y = h.y;
    }
    e.fly = { x: fra.x, y: fra.y, t: 0 };
    o.el.push(e);
    return true;
  }

  // Gnidning: ett elektron går fra giveren til mottakeren der duken og staven møtes
  function gni(p) {
    const st = STAVER[valgStav], fra = st.far ? duk : stav, til = st.far ? stav : duk;
    if (Math.abs(netto(stav)) >= MAKS) return;
    const kandidat = nærmeste(elektroner(fra), p, 90);
    if (!kandidat) return;
    const plass = plassFor(til, p);
    if (!plass) return;
    fjern(fra, kandidat.e);
    legg(til, p, kandidat.p, plass);
  }

  // Kontakt mellom kula og staven eller duken i punktet cp
  function kontakt(o, cp) {
    // a) Et overskuddselektron i o nær kontaktpunktet går over til kula
    const a = nærmeste(elektroner(o, "overskudd"), cp, 45);
    if (a) {
      const vFra = V(a.p.x, a.p.y, a.e);
      if (kule.leder) {
        if (Vleder(-0.5, a.e) > vFra) { fjern(o, a.e); legg(kule, cp, a.p); return; }
      } else {
        const plass = plassFor(kule, cp);
        if (plass && V(plass.p.x, plass.p.y, a.e) > vFra) { fjern(o, a.e); legg(kule, cp, a.p, plass); return; }
      }
    }
    // b) Et elektron fra kula går over til et ion i o som mangler elektronet sitt
    const h = nærmeste(hull(o), cp, 45);
    if (h) {
      const b = kule.leder ? nærmeste(elektroner(kule), cp) : nærmeste(elektroner(kule), cp, 16);
      if (!b) return;
      const vFra = kule.leder ? Vleder(0.5, b.e) : V(b.p.x, b.p.y, b.e);
      if (V(h.p.x, h.p.y, b.e) > vFra) { fjern(kule, b.e); legg(o, h.p, b.p, { ion: h.i }); }
    }
  }

  // Fingeren kobler kula til jorda. Elektroner går til eller fra jorda til potensialet er (nesten) null.
  function jord() {
    const cp = { x: kule.x + R, y: kule.y }, tupp = { x: cp.x + 70, y: cp.y };
    const tilJord = (b) => { fjern(kule, b.e); flygere.push({ x0: b.p.x, y0: b.p.y, x1: tupp.x, y1: tupp.y, t: 0 }); };
    if (kule.leder) {
      if (Vleder(0.5) < 0 && kule.el.length) tilJord(nærmeste(elektroner(kule), cp));
      else if (Vleder(-0.5) > 0) legg(kule, cp, tupp);
      return;
    }
    // Isopor leder dårlig: Bare overskuddsladning helt ved fingeren går til eller fra jorda.
    const ov = nærmeste(elektroner(kule, "overskudd"), cp, 18);
    if (ov && V(ov.p.x, ov.p.y, ov.e) < 0.02 * K) return tilJord(ov);
    const h = nærmeste(hull(kule), cp, 18);
    if (h && V(h.p.x, h.p.y) > -0.02 * K) legg(kule, h.p, tupp, { ion: h.i });
  }

  // ---------- Bevegelse ----------
  function nærmestePunkt(o, c) {
    return { x: Math.max(o.x - o.b / 2, Math.min(o.x + o.b / 2, c.x)), y: Math.max(o.y - o.h / 2, Math.min(o.y + o.h / 2, c.y)) };
  }
  // Kula kan ikke gå gjennom staven eller duken. Den skyves unna, og klarer den ikke det, skyves gjenstanden.
  function kollisjon(o) {
    for (let n = 0; n < 3; n++) {
      const q = nærmestePunkt(o, kule), dx = kule.x - q.x, dy = kule.y - q.y, d = Math.hypot(dx, dy);
      if (d >= R) return;
      let nx, ny;
      if (d > 1e-6) { nx = dx / d; ny = dy / d; } else { const a = Math.hypot(kule.x - o.x, kule.y - o.y) || 1; nx = (kule.x - o.x) / a; ny = (kule.y - o.y) / a; }
      const mx = q.x + nx * R, my = q.y + ny * R;
      const th = Math.max(-1.3, Math.min(0.6, Math.atan2(mx - PIVOT.x, my - PIVOT.y)));
      if (Math.abs(th - kule.theta) > 1e-9) {
        if ((th - kule.theta) * kule.omega < 0) kule.omega = 0;
        kule.theta = th; plasserKule(kule);
      }
      const q2 = nærmestePunkt(o, kule), d2 = Math.hypot(kule.x - q2.x, kule.y - q2.y);
      if (d2 < R - 0.5) { o.x -= nx * (R - d2); o.y -= ny * (R - d2); begrens(o); }
    }
  }
  function berører(o) { const q = nærmestePunkt(o, kule); return Math.hypot(kule.x - q.x, kule.y - q.y) <= R + 1.5 ? q : null; }
  function begrens(o) {
    o.x = Math.max(o.b / 2, Math.min(W - o.b / 2, o.x));
    o.y = Math.max(o.h / 2, Math.min(BORD - o.h / 2, o.y));
  }

  function fysikk(dt) {
    const q = ytreLadninger(), N = kule.ioner.length;
    if (kule.leder) {
      const es = kule.el, R3 = R * R * R;
      for (const e of es) {
        const [ex, ey] = E(q, kule.x + e.x, kule.y + e.y);
        let fx = -ex - KI * N * e.x / R3, fy = -ey - KI * N * e.y / R3;
        for (const f of es) {
          if (f === e) continue;
          const dx = e.x - f.x, dy = e.y - f.y, r2 = dx * dx + dy * dy + EPS2, s = KI / (r2 * Math.sqrt(r2));
          fx += s * dx; fy += s * dy;
        }
        let sx = MU * fx * dt, sy = MU * fy * dt; const s = Math.hypot(sx, sy);
        if (s > 3) { sx *= 3 / s; sy *= 3 / s; }
        e.nx = e.x + sx; e.ny = e.y + sy;
      }
      for (const e of es) {
        let r = Math.hypot(e.nx, e.ny); const m = R - 5;
        e.x = r > m ? e.nx * m / r : e.nx; e.y = r > m ? e.ny * m / r : e.ny;
      }
    } else {
      // Polarisering: hvert elektron forskyves litt mot (eller bort fra) ladningene utenfor
      for (const e of kule.el) {
        const h = hjem(kule, e), [ex, ey] = E(q, kule.x + h.x, kule.y + h.y);
        let sx = -ex * 0.0017, sy = -ey * 0.0017; const s = Math.hypot(sx, sy);
        if (s > 5) { sx *= 5 / s; sy *= 5 / s; }
        e.x = h.x + sx; e.y = h.y + sy;
      }
    }
    // Den elektriske kraften på kula
    let fx = 0, fy = 0;
    if (kule.leder) { const [ex, ey] = E(q, kule.x, kule.y); fx += N * ex; fy += N * ey; }
    else for (const p of kule.ioner) { const [ex, ey] = E(q, kule.x + p.x, kule.y + p.y); fx += ex; fy += ey; }
    for (const e of kule.el) { const [ex, ey] = E(q, kule.x + e.x, kule.y + e.y); fx -= ex; fy -= ey; }
    F = { x: fx, y: fy };
    // Pendelen: tangentiell akselerasjon langs banen
    const ft = fx * Math.cos(kule.theta) - fy * Math.sin(kule.theta);
    kule.omega += ((ft / M - G * Math.sin(kule.theta)) / L - DEMPING * kule.omega) * dt;
    if (finger) kule.omega = 0;   // fingeren holder kula
    kule.theta += kule.omega * dt;
    if (kule.theta > 0.6) { kule.theta = 0.6; kule.omega = Math.min(0, kule.omega); }
    if (kule.theta < -1.3) { kule.theta = -1.3; kule.omega = Math.max(0, kule.omega); }
    plasserKule(kule);
    kollisjon(stav); kollisjon(duk);
  }

  function steg(dt) {
    // Automatisk bevegelse (knappene)
    if (tween) {
      const seg = tween.punkter[tween.i];
      tween.t += dt;
      const u = Math.min(1, tween.t / seg.T), s = u * u * (3 - 2 * u);
      tween.obj.x = tween.fra.x + (seg.x - tween.fra.x) * s; tween.obj.y = tween.fra.y + (seg.y - tween.fra.y) * s;
      if (u >= 1) {
        tween.i++; tween.t = 0; tween.fra = { x: tween.obj.x, y: tween.obj.y };
        if (tween.i >= tween.punkter.length) { tween = null; knapper(); }
      }
    }
    // Gnidning: duken må overlappe staven og bevege seg i forhold til den
    const ox = Math.min(stav.x + stav.b / 2, duk.x + duk.b / 2) - Math.max(stav.x - stav.b / 2, duk.x - duk.b / 2);
    const oy = Math.min(stav.y + stav.h / 2, duk.y + duk.h / 2) - Math.max(stav.y - stav.h / 2, duk.y - duk.h / 2);
    const rel = { x: duk.x - stav.x, y: duk.y - stav.y };
    if (ox > 4 && oy > 4 && forrigeRel) {
      gniAkk += Math.hypot(rel.x - forrigeRel.x, rel.y - forrigeRel.y);
      const p = { x: Math.max(stav.x - stav.b / 2, duk.x - duk.b / 2) + ox / 2, y: stav.y };
      while (gniAkk >= GNI_STREKNING) { gniAkk -= GNI_STREKNING; gni(p); }
    } else gniAkk = 0;
    forrigeRel = rel;

    const n = 4;
    for (let i = 0; i < n; i++) fysikk(dt / n);

    // Kontakt og jording skjer i faste tidssteg
    kontaktKlokke += dt;
    while (kontaktKlokke >= KONTAKT_DT) {
      kontaktKlokke -= KONTAKT_DT;
      for (const o of [stav, duk]) { const cp = berører(o); if (cp) kontakt(o, cp); }
      if (finger) jord();
    }
    for (const o of [stav, duk, kule]) for (const e of o.el) if (e.fly && (e.fly.t += dt) >= FLYTID) delete e.fly;
    flygere = flygere.filter((f) => (f.t += dt) < FLYTID * 1.6);
    oppdaterTall();
  }

  // ---------- Tegning ----------
  let sk = 1, ox0 = 0, oy0 = 0;
  function tilVerden(e) { const [X, Y] = Sim.punkt(el, e); return { x: (X - ox0) / sk, y: (Y - oy0) / sk }; }

  function pluss(c, x, y, f) {
    c.lineCap = "round";
    c.strokeStyle = f.papir; c.lineWidth = 4.5;
    c.beginPath(); c.moveTo(x - 4.5, y); c.lineTo(x + 4.5, y); c.moveTo(x, y - 4.5); c.lineTo(x, y + 4.5); c.stroke();
    c.strokeStyle = f.f1; c.lineWidth = 2.2; c.stroke();
  }
  function minus(c, x, y, f) {
    c.fillStyle = f.f2; c.strokeStyle = f.papir; c.lineWidth = 1.4;
    c.beginPath(); c.arc(x, y, 5, 0, 2 * Math.PI); c.fill(); c.stroke();
    c.strokeStyle = f.papir; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(x - 2.6, y); c.lineTo(x + 2.6, y); c.stroke();
  }
  function ladninger(c, o, f) {
    for (const p of o.ioner) pluss(c, o.x + p.x, o.y + p.y, f);
    for (const e of o.el) {
      let x = o.x + e.x + (e.ion >= 0 ? o.av : 0), y = o.y + e.y;
      if (e.fly) { const u = Math.min(1, e.fly.t / FLYTID), s = u * u * (3 - 2 * u); x = e.fly.x + (x - e.fly.x) * s; y = e.fly.y + (y - e.fly.y) * s; }
      minus(c, x, y, f);
    }
  }
  function avrundet(c, x, y, b, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, b, h, r) : c.rect(x, y, b, h); }
  const skrift = (px) => Math.max(px, 11 / sk);

  function tegn() {
    if (!stav || !l.b) return;
    const c = l.ctx, f = l.f;
    l.tom();
    sk = Math.min(l.b / W, l.h / H); ox0 = (l.b - W * sk) / 2; oy0 = (l.h - H * sk) / 2;
    c.save(); c.translate(ox0, oy0); c.scale(sk, sk);

    // Bordet og stativet
    c.strokeStyle = f["rute-sterk"]; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, BORD); c.lineTo(W, BORD); c.stroke();
    c.strokeStyle = f.dempet; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(STANG, BORD); c.lineTo(STANG, PIVOT.y); c.lineTo(PIVOT.x - 10, PIVOT.y); c.stroke();
    c.lineWidth = 8; c.beginPath(); c.moveTo(STANG - 40, BORD - 4); c.lineTo(STANG + 40, BORD - 4); c.stroke();
    // Tråden og kula
    c.strokeStyle = f.dempet; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(PIVOT.x, PIVOT.y); c.lineTo(kule.x - R * Math.sin(kule.theta), kule.y - R * Math.cos(kule.theta)); c.stroke();
    const gr = c.createRadialGradient(kule.x - 14, kule.y - 14, 4, kule.x, kule.y, R);
    if (kule.leder) { gr.addColorStop(0, "#f1f3f6"); gr.addColorStop(1, "#a9b0ba"); } else { gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#dcdad3"); }
    c.fillStyle = gr; c.strokeStyle = kule.leder ? "#7d8590" : "#b5b2a8"; c.lineWidth = 1.5;
    c.beginPath(); c.arc(kule.x, kule.y, R, 0, 2 * Math.PI); c.fill(); c.stroke();
    c.fillStyle = f.dempet; c.font = skrift(17) + "px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "middle";
    c.fillText(kule.leder ? "kule av aluminiumsfolie (leder)" : "kule av isopor (isolator)", PIVOT.x - 14, PIVOT.y + 24);

    // Fingeren
    if (finger) {
      const x0 = kule.x + R - 1, y0 = kule.y;
      c.fillStyle = "#e7bf9c"; c.strokeStyle = "#a9785a"; c.lineWidth = 1.5;
      avrundet(c, x0, y0 - 13, W - x0 + 20, 26, 13); c.fill(); c.stroke();
      c.fillStyle = f.dempet; c.font = skrift(15) + "px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "top";
      c.fillText("finger, kobler til jorda", W - 6, y0 + 18);
    }

    // Staven: håndtaket er skravert
    const st = STAVER[valgStav], du = DUKER[st.duk];
    const sx = stav.x - stav.b / 2, sy = stav.y - stav.h / 2;
    c.fillStyle = st.farge; c.strokeStyle = st.kant; c.lineWidth = 2;
    avrundet(c, sx, sy, stav.b, stav.h, 8); c.fill(); c.stroke();
    c.save(); avrundet(c, sx, sy, 62, stav.h, 8); c.clip();
    c.strokeStyle = valgStav === "ebonitt" ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.15)"; c.lineWidth = 2;
    for (let x = sx - 40; x < sx + 70; x += 9) { c.beginPath(); c.moveTo(x, sy + stav.h); c.lineTo(x + stav.h, sy); c.stroke(); }
    c.restore();
    ladninger(c, stav, f);
    c.fillStyle = f.dempet; c.font = skrift(17) + "px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "top";
    c.fillText(st.navn + " (hold i håndtaket)", sx, sy + stav.h + 6);

    // Duken
    const dx = duk.x - duk.b / 2, dy = duk.y - duk.h / 2;
    c.fillStyle = du.farge; c.strokeStyle = du.kant; c.lineWidth = 2;
    avrundet(c, dx, dy, duk.b, duk.h, 12); c.fill(); c.stroke();
    ladninger(c, duk, f);
    c.fillStyle = f.dempet; c.textAlign = "left"; c.textBaseline = "top";
    c.fillText(du.navn, dx, dy + duk.h + 6);

    ladninger(c, kule, f);
    // Elektroner på vei til jorda
    for (const g of flygere) {
      const u = Math.min(1, g.t / FLYTID);
      c.globalAlpha = Math.max(0, 1 - Math.max(0, g.t / FLYTID - 1) / 0.6);
      minus(c, g.x0 + (g.x1 - g.x0) * u, g.y0 + (g.y1 - g.y0) * u, f);
      c.globalAlpha = 1;
    }
    // Kraften på kula
    if (visKraft) {
      // Pila starter på kanten av kula, så den ikke dekker ladningene
      const Fm = Math.hypot(F.x, F.y), lengde = Math.min(160, Fm * 0.05);
      if (lengde > 8) {
        const ux = F.x / Fm, uy = F.y / Fm, x0 = kule.x + ux * (R + 4), y0 = kule.y + uy * (R + 4);
        const x1 = x0 + ux * (lengde + 12), y1 = y0 + uy * (lengde + 12);
        c.strokeStyle = f.blekk; c.fillStyle = f.blekk; c.lineWidth = 3.5;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * 10, y1 - uy * 10); c.stroke();
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * 16 - uy * 8, y1 - uy * 16 + ux * 8); c.lineTo(x1 - ux * 16 + uy * 8, y1 - uy * 16 - ux * 8); c.closePath(); c.fill();
        c.font = "italic " + skrift(20) + "px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("F", x1 + ux * 14 - uy * 14, y1 + uy * 14 + ux * 14);
      }
    }
    c.restore();
  }

  // ---------- Tall og knapper ----------
  const elektron = (n) => (n === 1 ? "1 elektron" : n + " elektroner");
  const tekst = (n) => (n === 0 ? "nøytral" : n > 0 ? `positiv, ${elektron(n)} for lite` : `negativ, ${elektron(-n)} for mye`);
  const sist = {};
  function settTall(id, t) { if (sist[id] !== t) { sist[id] = t; $(id).textContent = t; } }
  function oppdaterTall() {
    settTall("gi-stav", tekst(netto(stav)));
    settTall("gi-duk", tekst(netto(duk)));
    settTall("gi-kule", tekst(netto(kule)));
  }
  function knapper() {
    $("gi-gni").disabled = !!tween;
    $("gi-nær").disabled = $("gi-bort").disabled = !!tween;
    $("gi-finger").textContent = finger ? "Ta bort fingeren" : "Ta på kula med fingeren";
    $("gi-finger").setAttribute("aria-pressed", String(finger));
  }
  function animer(obj, punkter) { tween = { obj, punkter, i: 0, t: 0, fra: { x: obj.x, y: obj.y } }; knapper(); }

  function nyStav() {
    valgStav = $("gi-stavvalg").value;
    stav = lagStav(); duk = lagDuk(); tween = null; forrigeRel = null; gniAkk = 0;
    knapper();
  }
  function nyKule() {
    kule = lagKule($("gi-kulevalg").value === "folie"); flygere = [];
    // La elektronene i lederen finne plassen sin før kula vises
    if (kule.leder) for (let i = 0; i < 200; i++) fysikk(1 / 120);
  }

  $("gi-stavvalg").addEventListener("input", nyStav);
  $("gi-kulevalg").addEventListener("input", nyKule);
  $("gi-kraft").addEventListener("input", () => { visKraft = $("gi-kraft").checked; });
  $("gi-gni").addEventListener("click", () => {
    const y = stav.y, x0 = stav.x + 60, x1 = stav.x + 130, pkt = [{ x: x0, y, T: 0.45 }];
    for (let i = 0; i < 8; i++) pkt.push({ x: i % 2 ? x0 : x1, y, T: 0.2 });
    pkt.push({ x: DUK_HVILE.x, y: DUK_HVILE.y, T: 0.5 });
    animer(duk, pkt);
  });
  $("gi-nær").addEventListener("click", () => animer(stav, [{ x: kule.x - R - 70 - stav.b / 2, y: PIVOT.y + L, T: 0.8 }]));
  $("gi-bort").addEventListener("click", () => animer(stav, [{ x: STAV_HVILE.x, y: STAV_HVILE.y, T: 0.45 }]));
  $("gi-finger").addEventListener("click", () => { finger = !finger; knapper(); });
  $("gi-nullstill").addEventListener("click", () => { finger = false; nyStav(); nyKule(); });

  // Dra staven og duken med musa eller fingeren
  el.addEventListener("pointerdown", (e) => {
    const p = tilVerden(e), m = 8 / sk;
    const treff = [duk, stav].find((o) => Math.abs(p.x - o.x) <= o.b / 2 + m && Math.abs(p.y - o.y) <= o.h / 2 + m);
    if (!treff) return;
    if (tween && tween.obj === treff) { tween = null; knapper(); }
    dras = { o: treff, dx: p.x - treff.x, dy: p.y - treff.y };
    el.setPointerCapture(e.pointerId);
    el.classList.add("drar");
    e.preventDefault();
  });
  el.addEventListener("pointermove", (e) => {
    const p = tilVerden(e), m = 8 / sk;
    if (!dras) {
      const over = [duk, stav].some((o) => Math.abs(p.x - o.x) <= o.b / 2 + m && Math.abs(p.y - o.y) <= o.h / 2 + m);
      el.style.cursor = over ? "grab" : "";
      return;
    }
    dras.o.x = p.x - dras.dx; dras.o.y = p.y - dras.dy; begrens(dras.o);
  });
  const slipp = () => { dras = null; el.classList.remove("drar"); };
  el.addEventListener("pointerup", slipp);
  el.addEventListener("pointercancel", slipp);

  // Animasjonsløkka går så lenge lerretet er synlig
  let synlig = true, kjorer = false, forrige = null;
  new IntersectionObserver(([x]) => { synlig = x.isIntersecting; if (synlig) start(); }).observe(el);
  function bilde(naa) {
    if (!synlig) { kjorer = false; return; }
    const dt = forrige === null ? 0 : Math.min((naa - forrige) / 1000, 1 / 30);
    forrige = naa;
    if (dt > 0) steg(dt);
    tegn();
    requestAnimationFrame(bilde);
  }
  function start() { if (kjorer) return; kjorer = true; forrige = null; requestAnimationFrame(bilde); }

  nyStav(); nyKule();
  oppdaterTall();
  start();
})();
