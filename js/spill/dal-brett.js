// Berg-og-dal-banen (fysikklab.no/spill/berg-og-dalbane): brettene.
//
// Samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Fila legger brettene til i TREFF.TYPER
// og banene «dal1» (Fysikk 1) og «dal2» (Fysikk 2) i TREFF.BANER. Eleven regner ut én størrelse i banen
// (starthøyde, radius, friksjonstall …), og vogna kjører sporet med energibevaring. Normalkraften følges
// i buene: blir den negativ, letter vogna fra skinnene.
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3 } = TREFF;
  const g = 9.81, RAD = Math.PI / 180;
  const AV = -0.03;   // vogna letter når normalkraften blir mindre enn −0,03 g (litt slingringsmonn for avrunding)

  // ------------------------------------------------------------ Sporet
  const linje = (x0, y0, x1, y1, tap = 0) => ({ t: "l", x0, y0, x1, y1, tap });
  // Bue med sentrum (cx, cy) fra vinkel a0 til a1 (radianer). a1 > a0: mot klokka.
  const bue = (cx, cy, r, a0, a1, tap = 0) => ({ t: "b", cx, cy, r, a0, a1, tap });
  // Parabel y = H − (x − xc)²/(2r) fra x0 til x1: formen til en kasteparabel, med krumningsradius r på toppen
  const parabel = (xc, H, r, x0, x1, tap = 0) => ({ t: "p", xc, H, r, x0, x1, tap });
  function punkter(segs) {
    const plengde = (s) => { let L = 0; for (let i = 0; i < 400; i++) { const a = s.x0 + ((s.x1 - s.x0) * i) / 400, b = s.x0 + ((s.x1 - s.x0) * (i + 1)) / 400; L += Math.hypot(b - a, ((a - s.xc) ** 2 - (b - s.xc) ** 2) / (2 * s.r)); } return L; };
    const lengde = (s) => (s.t === "l" ? Math.hypot(s.x1 - s.x0, s.y1 - s.y0) : s.t === "p" ? plengde(s) : s.r * Math.abs(s.a1 - s.a0));
    const tot = segs.reduce((a, s) => a + lengde(s), 0), ds = tot / 4000, ut = [];
    for (const s of segs) {
      const n = Math.max(1, Math.ceil(lengde(s) / ds));
      for (let i = ut.length ? 1 : 0; i <= n; i++) {
        const u = i / n;
        if (s.t === "p") {
          const x = s.x0 + u * (s.x1 - s.x0), k1 = -(x - s.xc) / s.r, n1 = Math.hypot(1, k1);
          ut.push({ x, y: s.H - (x - s.xc) ** 2 / (2 * s.r), tx: 1 / n1, ty: k1 / n1, kap: -1 / (s.r * n1 ** 3), tap: s.tap, bue: true });
        } else if (s.t === "l") {
          const L = lengde(s), tx = (s.x1 - s.x0) / L, ty = (s.y1 - s.y0) / L;
          ut.push({ x: s.x0 + u * (s.x1 - s.x0), y: s.y0 + u * (s.y1 - s.y0), tx, ty, kap: 0, tap: s.tap, bue: false });
        } else {
          const a = s.a0 + u * (s.a1 - s.a0), ret = Math.sign(s.a1 - s.a0);
          ut.push({ x: s.cx + s.r * Math.cos(a), y: s.cy + s.r * Math.sin(a), tx: -Math.sin(a) * ret, ty: Math.cos(a) * ret, kap: ret / s.r, tap: s.tap, bue: true });
        }
      }
    }
    return ut;
  }
  // Kjører vogna langs sporet med startfarten v0. Gir bilder { t, x, y, v, vinkel, gk } og hvordan det endte.
  // Letter vogna, følger den en kasteparabel til den treffer sporet igjen. Der mister den farten vinkelrett
  // på sporet og kjører videre med farten langs sporet (eller blir stående hvis den farten peker bakover).
  function kjor(segs, v0) {
    const P = punkter(segs), bilder = [];
    const bilde = (t, q, v, gk) => bilder.push({ t, x: q.x, y: q.y, v, vinkel: Math.atan2(q.ty, q.tx), gk, nx: -q.ty, ny: q.tx });
    // Avstand fra (x, y) til sporet, med fortegn: positiv på den siden vogna kjører
    const naermest = (x, y) => {
      let best = 0, bd = Infinity;
      for (let j = 0; j < P.length; j++) { const e = (P[j].x - x) ** 2 + (P[j].y - y) ** 2; if (e < bd) { bd = e; best = j; } }
      const q = P[best];
      return { j: best, s: (x - q.x) * -q.ty + (y - q.y) * q.tx };
    };
    function flukt(q, v, t) {
      let x = q.x, y = q.y, vx = v * q.tx, vy = v * q.ty;
      for (let n = 0; n < 4000; n++) {
        const dt = 0.005, xn = x + vx * dt, yn = y + vy * dt - 0.5 * g * dt * dt, vyn = vy - g * dt;
        const na = naermest(xn, yn);
        if (n > 2 && na.s <= 0) {
          // Treffer sporet: behold bare farten langs sporet
          const sp = P[na.j], vt = vx * sp.tx + vyn * sp.ty;
          t += dt;
          if (na.j >= P.length - 1) { bilde(t, sp, 0, 0); return { t, stopp: true }; }
          bilde(t, sp, Math.abs(vt), 0);
          if (vt < 0) { rullTilbake(na.j, 0, t, -vt); return { t, stopp: true }; }
          return { t, j: na.j, v: vt };
        }
        if (yn <= 0) { t += dt; bilder.push({ t, x: xn, y: 0, v: 0, vinkel: 0, gk: 0, nx: 0, ny: 1 }); return { t, stopp: true }; }
        x = xn; y = yn; vy = vyn; t += dt;
        const V = Math.hypot(vx, vy);
        // Vogna holder samme side ut mot sporet som før den lettet, så den ikke hopper på skjermen
        bilder.push({ t, x, y, v: V, vinkel: Math.atan2(vy, vx), gk: 0, nx: -vy / V, ny: vx / V });
      }
      return { t, stopp: true };
    }
    // Vogna kommer ikke lenger enn til punktet i. Peker tyngden bakover sterkere enn friksjonen bremser,
    // triller den tilbake langs sporet til den stopper eller er tilbake ved starten.
    // w0: farten bakover når vogna lander bakoverrettet etter et fall
    function rullTilbake(i, v, t, w0) {
      const p = P[i], q = P[Math.min(i + 1, P.length - 1)], snu = { x: p.x, y: p.y };
      let w = w0 || 0;
      if (!w0) {
        const a = g * Math.max(q.ty, 0) + q.tap;            // retardasjon den siste biten opp
        if (a > 0) t += v / a;                               // tiden til den står stille
        if (g * q.ty <= q.tap + 1e-9) { bilde(t, p, 0, p.tx); return snu; }   // flatt nok til at den blir stående
        bilde(t, p, 0, p.tx);
      }
      for (let j = i; j > 0; j--) {
        const a0 = P[j], b0 = P[j - 1], ds = Math.hypot(b0.x - a0.x, b0.y - a0.y);
        const w2 = w * w - 2 * g * (b0.y - a0.y) - 2 * a0.tap * ds;
        if (w2 <= 0) break;
        const wn = Math.sqrt(w2);
        t += ds / ((w + wn) / 2); w = wn;
        bilde(t, b0, w, b0.tx + (w * w * b0.kap) / g);
      }
      return snu;
    }
    let v = v0, t = 0, status = "ferdig", i = 0, letter = 0, snu = null;
    bilde(0, P[0], v, P[0].tx);   // normalkraft/mg på en rett strekning: cos(helning)
    while (i < P.length - 1) {
      const p = P[i], q = P[i + 1], dsi = Math.hypot(q.x - p.x, q.y - p.y);
      const v2 = v * v - 2 * g * (q.y - p.y) - 2 * q.tap * dsi;
      if (v2 <= 0) { status = "stopp"; snu = rullTilbake(i, v, t); break; }
      const vn = Math.sqrt(v2);
      t += dsi / ((v + vn) / 2); v = vn;
      const gk = q.tx + (v * v * q.kap) / g;   // N/(mg) = n_y + v²κ/g, der n = (−t_y, t_x) og n_y = t_x
      if (q.bue && gk < AV && letter < 20) {
        bilde(t, q, v, gk); status = "av"; letter++;
        const fl = flukt(q, v, t);
        t = fl.t;
        if (fl.stopp) { const sist = bilder[bilder.length - 1]; bilder.push({ ...sist, t: sist.t + 0.6, v: 0 }); return { bilder, status, v: 0 }; }
        i = fl.j; v = fl.v;
        continue;
      }
      bilde(t, q, v, gk); i++;
    }
    const sist = bilder[bilder.length - 1];
    if (status === "stopp") bilder.push({ ...sist, t: sist.t + 0.6, v: 0 });
    return { bilder, status, v, snu };
  }
  function ved(bilder, t) {
    let i = 0;
    while (i < bilder.length - 1 && bilder[i + 1].t <= t) i++;
    return bilder[i];
  }

  // ------------------------------------------------------------ Tegning
  function tegnSpor(d, segs) {
    const { c, f, X, Y } = d, P = punkter(segs);
    // Stolper under de rette delene
    c.strokeStyle = f.rute; c.lineWidth = 1.5; c.setLineDash([]);
    let sist = -1e9;
    for (const q of P) if (!q.bue && q.y > 0.5 && X(q.x) - sist > 22) { sist = X(q.x); c.beginPath(); c.moveTo(X(q.x), Y(q.y)); c.lineTo(X(q.x), Y(0)); c.stroke(); }
    c.strokeStyle = f.blekk; c.lineWidth = 3; c.beginPath();
    P.forEach((q, i) => (i ? c.lineTo(X(q.x), Y(q.y)) : c.moveTo(X(q.x), Y(q.y))));
    c.stroke();
  }
  function vogn(d, b) {
    const { c, f, X, Y, s } = d, w = Math.max(2.6 * s, 22), h = Math.max(1.1 * s, 10);
    c.save(); c.translate(X(b.x) + b.nx * (h / 2 + 2), Y(b.y) - b.ny * (h / 2 + 2)); c.rotate(-b.vinkel);
    c.fillStyle = f.f1; c.strokeStyle = f.blekk; c.lineWidth = 1.2;
    c.fillRect(-w / 2, -h / 2, w, h); c.strokeRect(-w / 2, -h / 2, w, h);
    c.fillStyle = f.blekk; for (const u of [-0.3, 0.3]) { c.beginPath(); c.arc(u * w, h / 2, 2.5, 0, 2 * Math.PI); c.fill(); }
    c.restore();
  }
  function maaler(d, b, gmaaler) {
    const tekst = `${k(b.v, 1)} m/s` + (gmaaler ? `   ${k(b.gk, 2)} g` : "");
    d.tekst(12, 16, tekst, "left", d.f.blekk, 14);
  }
  // Scene for brett som bruker sporet: bygg(p, svar) → { segs, v0, pynt(d), gmaaler }
  function sporScene(oppsett) {
    const kj = kjor(oppsett.segs, oppsett.v0 || 0), B = kj.bilder;
    let x0 = Infinity, x1 = -Infinity, y1 = 0;
    for (const q of punkter(oppsett.segs)) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
    for (const b of B) { x1 = Math.max(x1, Math.min(b.x, x1 + 20)); }
    const pad = 0.05 * (x1 - x0);
    return {
      omr: { x0: x0 - pad - (oppsett.venstre || 0), x1: x1 + pad, y0: 0, y1: Math.max(y1 * 1.2, (x1 - x0) / 4) }, T: B[B.length - 1].t,
      tegn(d, t, foer) {
        d.bakke();
        tegnSpor(d, oppsett.segs);
        if (oppsett.pynt) oppsett.pynt(d);
        const b = ved(B, t);
        vogn(d, b);
        if (!foer) maaler(d, b, oppsett.gmaaler);   // før skuddet ville måleren vist startfarten (svaret på katapulten)
      },
    };
  }

  // ------------------------------------------------------------ Brettene
  const NYE = {
    // ---------------------------------------------------------------- Fysikk 1
    topp: {
      navn: "Over toppen",
      gen: (r) => ({ h1: r.heltall(10, 40), v1: r.tall(3, 12, 1) }),
      fasit: (p) => p.h1 + (p.v1 * p.v1) / (2 * g),
      symbol: "h₀", enhet: "m",
      skisse: (p) => 1.25 * p.h1,   // startbildet skal ikke vise riktig høyde
      tekst: (p) => `Du designer en berg-og-dal-bane. Vogna starter i ro på toppen av den første bakken og triller ned uten friksjon. Den neste bakken er ${p.h1} m høy, og vogna skal passere toppen av den med farten ${k(p.v1, 1)} m/s. Hvor høy må den første bakken være?`,
      losning: (p) => ["Mekanisk energi er bevart: mgh₀ = mgh₁ + ½mv₁², så h₀ = h₁ + v₁²/(2g).", `h₀ = ${p.h1} m + (${k(p.v1, 1)} m/s)² / (2 · 9,81 m/s²) = ${t3(NYE.topp.fasit(p))} m`],
      scene(p, h0) {
        const { h1 } = p, a = 1.2 * h0, x2 = a + 8, x3 = x2 + h1, x4 = x3 + 6;
        return sporScene({
          segs: [linje(0, h0, a, 0), linje(a, 0, x2, 0), linje(x2, 0, x3, h1), linje(x3, h1, x4, h1), linje(x4, h1, x4 + h1, 0), linje(x4 + h1, 0, x4 + h1 + 12, 0)],
          pynt(d) { d.strek(x4 + 4, 0, x4 + 4, h1, `${h1} m`); d.tekst(d.X((x3 + x4) / 2), d.Y(h1) - 30, `mål: ${k(p.v1, 1)} m/s`, "center", d.f.f2, 12); d.strek(-2, 0, -2, h0, "h₀"); },
        });
      },
      utfall(p, h0) {
        const v2 = 2 * g * (h0 - p.h1);
        if (v2 <= 0) return `Vogna kom ikke over toppen. Den snudde ${t3(p.h1 - h0, 2)} m under toppen.`;
        if (TREFF.avvik(h0, NYE.topp.fasit(p)) <= 0.005) return `Vogna passerte toppen med ${k(Math.sqrt(v2), 1)} m/s, akkurat som planlagt.`;
        return `Vogna passerte toppen med farten ${k(Math.sqrt(v2), 1)} m/s. Målet var ${k(p.v1, 1)} m/s.`;
      },
    },
    bremsespor: {
      navn: "Bremsestrekningen",
      gen: (r) => { const p = { H: r.heltall(15, 50), L: r.heltall(20, 80) }; return p.H / p.L >= 0.2 && p.H / p.L <= 1 ? p : null; },
      fasit: (p) => p.H / p.L,
      symbol: "μ", enhet: "",
      tekst: (p) => `Vogna starter i ro ${p.H} m over bakken og triller ned uten friksjon. Så kommer den inn på en vannrett bremsestrekning som er ${p.L} m lang, der bremsene gir friksjon. Vogna skal stoppe akkurat ved enden. Hvor stort må friksjonstallet μ være?`,
      losning: (p) => ["Hele den potensielle energien skal gå med til friksjonsarbeidet: mgH = μmgL.", `Massen og g faller bort: μ = H/L = ${p.H} m / ${p.L} m = ${t3(NYE.bremsespor.fasit(p))}`],
      scene(p, mu) {
        const { H, L } = p, a = 1.2 * H, xb = a + 5;
        return sporScene({
          segs: [linje(0, H, a, 0), linje(a, 0, xb, 0), linje(xb, 0, xb + L, 0, mu * g)],
          pynt(d) {
            const { c, f, X, Y } = d;
            c.save(); c.globalAlpha = 0.18; c.fillStyle = f.f2; c.fillRect(X(xb), Y(0) - 14, X(xb + L) - X(xb), 14); c.restore();
            c.fillStyle = f.blekk; c.fillRect(X(xb + L), Y(0) - 22, 6, 22);
            d.strek(xb, 0, xb + L, 0, `bremsestrekning ${L} m`); d.strek(-2, 0, -2, H, `${H} m`);
          },
        });
      },
      utfall(p, mu) {
        const s = p.H / mu;
        if (TREFF.avvik(mu, NYE.bremsespor.fasit(p)) <= 0.005) return "Vogna stoppet akkurat ved enden av bremsestrekningen.";
        if (s > p.L) return `Vogna traff bufferen med farten ${k(Math.sqrt(2 * g * (p.H - mu * p.L)), 1)} m/s.`;
        return `Vogna stoppet ${t3(p.L - s, 2)} m før enden av bremsestrekningen.`;
      },
    },
    friksjon: {
      navn: "Friksjon i sporet",
      gen: (r) => {
        const p = { m: r.heltall(300, 800, 50), F: r.heltall(100, 600, 10), h1: r.heltall(10, 30), L: r.heltall(80, 250, 10) };
        const h0 = p.h1 + (p.F * p.L) / (p.m * g);
        return p.L - Math.sqrt(2.44) * (h0 + p.h1) >= 10 ? p : null;
      },
      fasit: (p) => p.h1 + (p.F * p.L) / (p.m * g),
      symbol: "h₀", enhet: "m",
      skisse: (p) => 1.25 * p.h1,
      tekst: (p) => `En vogn med massen ${p.m} kg starter i ro. Fra starten til toppen av neste bakke er sporet ${p.L} m langt, og friksjonen bremser vogna med en konstant kraft på ${p.F} N hele veien. Toppen av bakken er ${p.h1} m over bakken. Vogna skal akkurat så vidt komme opp på toppen. Hvor høyt må vogna starte?`,
      losning: (p) => ["Den potensielle energien i starten går til potensiell energi på toppen og til friksjonsarbeid: mgh₀ = mgh₁ + FL.", "Det gir h₀ = h₁ + FL/(mg).", `h₀ = ${p.h1} m + ${p.F} N · ${p.L} m / (${p.m} kg · 9,81 m/s²) = ${t3(NYE.friksjon.fasit(p))} m`],
      // Sporet er L langt fra starten til toppen uansett h₀. Startbakken går a vannrett, og det rette stykket b blir
      // det som er igjen. Ingen mål i figuren avhenger av riktig svar. (gen sikrer b ≥ 10 m når h₀ er riktig.)
      spor(p, h0) {
        const a = 1.2 * p.h1, c = 1.2 * p.h1, b = Math.max(1, p.L - Math.hypot(a, h0) - Math.hypot(c, p.h1)), tap = p.F / p.m;
        const x2 = a + b, x3 = x2 + c, x4 = x3 + 5;
        return { lengde: Math.hypot(a, h0) + b + Math.hypot(c, p.h1), segs: [linje(0, h0, a, 0, tap), linje(a, 0, x2, 0, tap), linje(x2, 0, x3, p.h1, tap), linje(x3, p.h1, x4, p.h1, tap), linje(x4, p.h1, x4 + c, 0, tap), linje(x4 + c, 0, x4 + c + 8, 0, tap)], x3, x4 };
      },
      scene(p, h0) {
        const sp = NYE.friksjon.spor(p, h0);
        return sporScene({ segs: sp.segs, pynt(d) { d.strek(sp.x4 + 3, 0, sp.x4 + 3, p.h1, `${p.h1} m`); d.strek(-2, 0, -2, h0, "h₀"); d.tekst(d.X(sp.x3), d.Y(p.h1) - 30, "toppen", "center", d.f.f2, 12); } });
      },
      utfall(p, h0) {
        if (TREFF.avvik(h0, NYE.friksjon.fasit(p)) <= 0.005) return "Vogna kom akkurat så vidt opp på toppen.";
        const sp = NYE.friksjon.spor(p, h0), kj = kjor(sp.segs, 0);
        const forbi = kj.bilder.some((b) => b.x > sp.x3 + 0.1);
        if (!forbi) { const y = (kj.snu || kj.bilder[kj.bilder.length - 1]).y; return y < 0.05 ? "Vogna stoppet før den kom til bakken." : `Vogna stoppet ${t3(p.h1 - y, 2)} m under toppen og trillet tilbake.`; }
        const v2 = 2 * g * (h0 - p.h1) - 2 * (p.F / p.m) * sp.lengde;
        return `Vogna kom over toppen med farten ${k(Math.sqrt(Math.max(v2, 0)), 1)} m/s. Den skulle akkurat så vidt komme opp.`;
      },
    },
    katapult: {
      navn: "Katapulten",
      gen: (r) => ({ m: r.heltall(200, 600, 50), x: r.tall(1, 3, 1), h: r.heltall(15, 50) }),
      fasit: (p) => (2 * p.m * g * p.h) / (p.x * p.x) / 1000,
      symbol: "k", enhet: "kN/m",
      tekst: (p) => `En vogn med massen ${p.m} kg skytes ut av en fjær som er trykket sammen ${k(p.x, 1)} m. Så kjører vogna rett opp i et tårn som er ${p.h} m høyt. Den skal akkurat så vidt komme opp på toppen av tårnet. Hvor stor må fjærkonstanten være? Se bort fra friksjon.`,
      info:
        "<p><strong>Fjærkraft.</strong> Jo mer du trykker sammen (eller strekker) en fjær, jo hardere skyver den tilbake. For de fleste fjærer er kraften proporsjonal med sammentrykningen <i>x</i>: <strong><i>F</i> = <i>kx</i></strong> (Hookes lov). Fjærkonstanten <i>k</i> måles i N/m og forteller hvor stiv fjæra er. En fjær med <i>k</i> = 2000 N/m trenger en kraft på 2000 N for å trykkes sammen 1 m.</p>" +
        "<p><strong>Fjærenergi.</strong> Arbeidet du gjør når du trykker sammen fjæra, lagres som elastisk potensiell energi. Kraften vokser jevnt fra 0 til <i>kx</i>, så arbeidet er arealet av trekanten under <i>F</i>–<i>x</i>-grafen: <strong><i>E</i><sub>p</sub> = ½<i>kx</i>²</strong>. Når fjæra slippes, blir denne energien til bevegelsesenergi, som igjen kan bli potensiell energi i tyngdefeltet.</p>" +
        "<p>Legg merke til kvadratet: trykker du fjæra dobbelt så langt sammen, lagrer den fire ganger så mye energi.</p>",
      losning: (p) => ["Fjærenergien blir potensiell energi på toppen: ½kx² = mgh, så k = 2mgh/x².", `k = 2 · ${p.m} kg · 9,81 m/s² · ${p.h} m / (${k(p.x, 1)} m)² = ${t3(NYE.katapult.fasit(p) * 1000)} N/m = ${t3(NYE.katapult.fasit(p))} kN/m`],
      scene(p, kk) {
        const v0 = p.x * Math.sqrt((kk * 1000) / p.m), b = p.h / Math.tan(70 * RAD), x1 = 8 + b, x2 = x1 + 6;
        return sporScene({
          segs: [linje(0, 0, 8, 0), linje(8, 0, x1, p.h), linje(x1, p.h, x2, p.h), linje(x2, p.h, x2 + b, 0), linje(x2 + b, 0, x2 + b + 8, 0)], v0, venstre: 4,
          pynt(d) { d.fjaer(-3.5, -1.5, 0); d.strek(x2 + b + 2, 0, x2 + b + 2, p.h, `${p.h} m`); },
        });
      },
      utfall(p, kk) {
        const v2 = (kk * 1000 * p.x * p.x) / p.m - 2 * g * p.h;
        if (TREFF.avvik(kk, NYE.katapult.fasit(p)) <= 0.005) return "Vogna kom akkurat så vidt opp på toppen av tårnet.";
        if (v2 < 0) return `Vogna snudde ${t3(-v2 / (2 * g), 2)} m under toppen av tårnet.`;
        return `Vogna kom over toppen av tårnet med farten ${k(Math.sqrt(v2), 1)} m/s. Den skulle akkurat så vidt komme opp.`;
      },
    },
    heis: {
      navn: "Kjettingheisen",
      gen: (r) => ({ m: r.heltall(400, 1200, 50), h: r.heltall(20, 60), t: r.heltall(10, 40) }),
      fasit: (p) => (p.m * g * p.h) / p.t / 1000,
      symbol: "P", enhet: "kW",
      tekst: (p) => `Kjettingheisen drar en vogn med massen ${p.m} kg opp en bakke som er ${p.h} m høy, med konstant fart. Turen opp skal ta ${p.t} s. Hvor stor effekt må motoren gi? Se bort fra friksjon.`,
      losning: (p) => ["Motoren gjør arbeidet W = mgh (økningen i potensiell energi). Effekten er P = W/t = mgh/t.", `P = ${p.m} kg · 9,81 m/s² · ${p.h} m / ${p.t} s = ${t3(NYE.heis.fasit(p) * 1000)} W = ${t3(NYE.heis.fasit(p))} kW`],
      scene(p, P) {
        const th = 35 * RAD, L = p.h / Math.sin(th), b = p.h / Math.tan(th), tid = (p.m * g * p.h) / (P * 1000), slutt = Math.min(tid, 3 * p.t), u = L / tid;
        const segs = [linje(-6, 0, 0, 0), linje(0, 0, b, p.h), linje(b, p.h, b + 8, p.h)];
        return {
          omr: { x0: -8, x1: b + 10, y0: 0, y1: Math.max(p.h * 1.25, (b + 18) / 4) }, T: slutt,
          tegn(d, t) {
            d.bakke(); tegnSpor(d, segs);
            d.strek(b + 4, 0, b + 4, p.h, `${p.h} m`);
            const s = Math.min(u * t, L), x = s * Math.cos(th), y = s * Math.sin(th);
            vogn(d, { x, y, vinkel: th, nx: -Math.sin(th), ny: Math.cos(th) });
            d.tekst(12, 16, `t = ${k(t, 1)} s   (mål: ${p.t} s)`, "left", d.f.blekk, 14);
          },
        };
      },
      utfall(p, P) {
        const tid = (p.m * g * p.h) / (P * 1000);
        if (TREFF.avvik(P, NYE.heis.fasit(p)) <= 0.005) return `Vogna kom opp på ${k(tid, 1)} s, akkurat som planlagt.`;
        return `Vogna brukte ${k(tid, 1)} s opp. Målet var ${p.t} s.`;
      },
    },
    // ---------------------------------------------------------------- Fysikk 2
    loop: {
      navn: "Loopen",
      gen: (r) => ({ r: r.heltall(5, 15), n: r.tall(0.5, 2, 1) }),
      fasit: (p) => 2 * p.r + ((p.n + 1) * p.r) / 2,
      symbol: "h₀", enhet: "m",
      skisse: (p) => 2.5 * p.r,   // lavere enn alle riktige svar
      tekst: (p) => `Vogna starter i ro og triller ned i en loop med radius ${p.r} m, uten friksjon. På toppen av loopen skal passasjerene kjenne en normalkraft fra setet som er ${k(p.n, 1)} ganger tyngden sin (${k(p.n, 1)} g). Hvor høyt over bunnen av loopen må vogna starte?`,
      losning: (p) => ["På toppen virker både tyngden og normalkraften nedover, mot sentrum: mg + N = mv²/r. Med N = n · mg blir v² = (n + 1)gr.", "Energibevaring fra starten til toppen (høyden 2r): mgh₀ = mg · 2r + ½mv², så h₀ = 2r + (n + 1)r/2.",
        `h₀ = 2 · ${p.r} m + (${k(p.n, 1)} + 1) · ${p.r} m / 2 = ${t3(NYE.loop.fasit(p))} m`],
      scene(p, h0) {
        const r = p.r, a = 1.2 * h0, xl = a + 6;
        return sporScene({
          segs: [linje(0, h0, a, 0), linje(a, 0, xl, 0), bue(xl, r, r, -Math.PI / 2, 1.5 * Math.PI), linje(xl, 0, xl + 3 * r + 6, 0)], gmaaler: true,
          pynt(d) { d.strek(xl, r, xl + r, r, `r = ${r} m`); d.tekst(d.X(xl), d.Y(2 * r) - 16, `mål: ${k(p.n, 1)} g`, "center", d.f.f2, 12); d.strek(-2, 0, -2, h0, "h₀"); },
        });
      },
      utfall(p, h0) {
        const r = p.r, N = (2 * (h0 - 2 * r)) / r - 1;
        if (h0 <= r) return "Vogna kom ikke høyere enn halvveis opp i loopen og trillet tilbake.";
        if (N < AV) return "Farten ble for liten, og vogna falt av loopen før den kom til toppen.";
        if (TREFF.avvik(h0, NYE.loop.fasit(p)) <= 0.005) return `På toppen kjente passasjerene ${k(N, 2)} g, akkurat som planlagt.`;
        return `På toppen av loopen kjente passasjerene ${k(N, 2)} g. Målet var ${k(p.n, 1)} g.`;
      },
    },
    dump: {
      navn: "Dumpa",
      gen: (r) => ({ h: r.heltall(15, 50), n: r.tall(3, 5, 1) }),
      fasit: (p) => (2 * p.h) / (p.n - 1),
      symbol: "r", enhet: "m",
      skisse: (p) => 1.2 * p.h,   // større enn alle riktige svar
      tekst: (p) => `Vogna starter i ro ${p.h} m over bunnen av en dump og triller ned uten friksjon. Bunnen av dumpa er formet som en sirkelbue. Passasjerene skal ikke kjenne mer enn ${k(p.n, 1)} g, altså skal normalkraften fra setet være høyst ${k(p.n, 1)} ganger tyngden. Hvor liten kan radien i bunnen av dumpa være?`,
      losning: (p) => ["Farten i bunnen: ½mv² = mgh, så v² = 2gh.", "I bunnen er N − mg = mv²/r. Med N = n · mg blir (n − 1)g = 2gh/r, så r = 2h/(n − 1).", `r = 2 · ${p.h} m / (${k(p.n, 1)} − 1) = ${t3(NYE.dump.fasit(p))} m`],
      scene(p, r) {
        const h = p.h, fi = Math.acos(Math.max(0.5, 1 - (0.3 * h) / r)), Py = r * (1 - Math.cos(fi)), Px = r * Math.sin(fi);
        const l1 = (h - Py) / Math.sin(fi), h2 = 0.55 * h, l2 = (h2 - Py) / Math.sin(fi);
        const S = [-Px - l1 * Math.cos(fi), h], E = [Px + l2 * Math.cos(fi), h2];
        return sporScene({
          segs: [linje(S[0], S[1], -Px, Py), bue(0, r, r, -Math.PI / 2 - fi, -Math.PI / 2 + fi), linje(Px, Py, E[0], E[1]), linje(E[0], E[1], E[0] + 10, h2)], gmaaler: true,
          pynt(d) { d.strek(S[0] - 2, 0, S[0] - 2, h, `${h} m`); d.tekst(d.X(0), d.Y(0) + 14, `grense: ${k(p.n, 1)} g`, "center", d.f.f2, 12); },
        });
      },
      utfall(p, r) {
        const gb = 1 + (2 * p.h) / r;
        if (TREFF.avvik(r, NYE.dump.fasit(p)) <= 0.005) return `I bunnen kjente passasjerene ${k(gb, 2)} g, akkurat på grensen.`;
        if (gb > p.n) return `I bunnen kjente passasjerene ${k(gb, 2)} g. Det er mer enn grensen på ${k(p.n, 1)} g.`;
        return `I bunnen kjente passasjerene ${k(gb, 2)} g. Det er under grensen på ${k(p.n, 1)} g, men radien er større enn den trenger å være.`;
      },
    },
    vektlos: {
      navn: "Vektløs på toppen",
      gen: (r) => ({ H: r.heltall(10, 30), r: r.heltall(10, 40) }),
      fasit: (p) => p.H + p.r / 2,
      symbol: "h₀", enhet: "m",
      skisse: (p) => p.H + 3,   // lavere enn alle riktige svar
      tekst: (p) => `Toppen av en bakke ligger ${p.H} m over bakken. Akkurat på toppen krummer sporet som en sirkel med radius ${p.r} m. Passasjerene skal kjenne seg vektløse akkurat på toppen. Vogna starter i ro og triller uten friksjon. Hvor høyt må vogna starte?`,
      losning: (p) => ["Vektløs betyr at normalkraften er null. Da er tyngden alene sentripetalkraften: mg = mv²/r, så v² = gr.", "Energibevaring: mgh₀ = mgH + ½mv² = mgH + ½mgr, så h₀ = H + r/2.", `h₀ = ${p.H} m + ${p.r} m / 2 = ${t3(NYE.vektlos.fasit(p))} m`],
      scene(p, h0) {
        // Toppen er en parabel med krumningsradius r på toppen og helning 35° i endene, og rette bakker inn og ut
        const { H, r } = p, X = r * Math.tan(35 * RAD), Qy = H - (X * X) / (2 * r), b = Qy / Math.tan(35 * RAD);
        const a = 1.2 * h0, x0 = a + 6, xc = x0 + b + X, slutt = xc + X + b;
        return sporScene({
          segs: [linje(0, h0, a, 0), linje(a, 0, x0, 0), linje(x0, 0, xc - X, Qy), parabel(xc, H, r, xc - X, xc + X), linje(xc + X, Qy, slutt, 0), linje(slutt, 0, slutt + 12, 0)], gmaaler: true,
          pynt(d) { d.strek(slutt + 4, 0, slutt + 4, H, `${H} m`); d.tekst(d.X(xc), d.Y(H) - 30, "mål: 0 g", "center", d.f.f2, 12); d.strek(-2, 0, -2, h0, "h₀"); },
        });
      },
      utfall(p, h0) {
        if (h0 <= p.H) return "Vogna kom ikke over toppen.";
        const N = 1 - (2 * (h0 - p.H)) / p.r;
        if (N < AV) return "Farten var for stor, og vogna lettet fra skinnene på toppen.";
        if (Math.abs(N) <= -AV || TREFF.avvik(h0, NYE.vektlos.fasit(p)) <= 0.005) return "Passasjerene var vektløse på toppen.";
        return `Passasjerene kjente ${k(N, 2)} g på toppen. De skulle vært vektløse (0 g).`;
      },
    },
    dosert: {
      navn: "Dosert sving",
      gen: (r) => {
        const p = { v: r.heltall(40, 100, 5), r: r.heltall(20, 100, 5) };
        const th = Math.atan((p.v / 3.6) ** 2 / (g * p.r)) / RAD;
        return th >= 10 && th <= 60 ? p : null;
      },
      fasit: (p) => Math.atan((p.v / 3.6) ** 2 / (g * p.r)) / RAD,
      symbol: "θ", enhet: "°",
      skisse: () => 30,
      tekst: (p) => `Vogna kjører gjennom en sving med radius ${p.r} m med farten ${p.v} km/h. Sporet skal doseres (helle innover i svingen) slik at passasjerene verken blir presset utover eller innover i setet. Hvor stor må doseringsvinkelen θ være?`,
      losning: (p) => {
        const v = p.v / 3.6;
        return [`Farten er ${p.v} km/h = ${t3(v)} m/s.`, "Uten sidekrefter virker bare tyngden og normalkraften fra sporet. Den vannrette komponenten av normalkraften er sentripetalkraften: N sin θ = mv²/r, og den loddrette bærer tyngden: N cos θ = mg.", "Vi deler likningene: tan θ = v²/(gr).", `θ = tan⁻¹((${t3(v)} m/s)² / (9,81 m/s² · ${p.r} m)) = ${t3(NYE.dosert.fasit(p))}°`];
      },
      scene(p, th) {
        const a = (p.v / 3.6) ** 2 / p.r, alfa = Math.atan(a / g), tr = th * RAD, T = 2;
        return {
          omr: { x0: -7, x1: 7, y0: 0, y1: 6.5 }, T,
          tegn(d, t, foer) {
            const { c, f, X, Y } = d;
            d.bakke();
            // Sporet i snitt: heller opp mot høyre (utsiden av svingen). Sentrum av svingen er til venstre.
            const cx = 0, cy = 1.5, L = 4.5, ux = Math.cos(tr), uy = Math.sin(tr);
            c.strokeStyle = f.blekk; c.lineWidth = 4; c.beginPath(); c.moveTo(X(cx - L * ux), Y(cy - L * uy)); c.lineTo(X(cx + L * ux), Y(cy + L * uy)); c.stroke();
            c.strokeStyle = f.rute; c.lineWidth = 1.5; for (const u of [-0.8, 0, 0.8]) { c.beginPath(); c.moveTo(X(cx + u * L * ux), Y(cy + u * L * uy)); c.lineTo(X(cx + u * L * ux), Y(0)); c.stroke(); }
            // Vogna
            const h = 1.6, w = 2.4, nx = -uy, ny = ux;
            c.save(); c.translate(X(cx + (nx * h) / 2), Y(cy + (ny * h) / 2)); c.rotate(-tr);
            c.fillStyle = f.f1; c.strokeStyle = f.blekk; c.lineWidth = 1.2; const s = d.s;
            c.fillRect((-w / 2) * s, (-h / 2) * s, w * s, h * s); c.strokeRect((-w / 2) * s, (-h / 2) * s, w * s, h * s); c.restore();
            // Normalen til setet (stiplet) og loddet som viser hvilken vei passasjerene presses
            const px = cx + nx * h * 0.95, py = cy + ny * h * 0.95;
            d.linje(px, py, px - nx * 1.4, py - ny * 1.4, true);
            const u = Math.min(1, t / T), vinkel = alfa * (1 - Math.exp(-3 * u * T) * Math.cos(7 * u * T));
            const lx = px + 1.3 * Math.sin(vinkel), ly = py - 1.3 * Math.cos(vinkel);
            c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(px), Y(py)); c.lineTo(X(lx), Y(ly)); c.stroke();
            c.fillStyle = f.f2; c.beginPath(); c.arc(X(lx), Y(ly), 5, 0, 2 * Math.PI); c.fill();
            d.tekst(X(-6.5), Y(5.8), "← sentrum av svingen", "left", f.dempet, 12);
            d.tekst(X(6.5), Y(5.8), foer ? "θ = ?" : `θ = ${t3(th)}°`, "right", f.blekk, 13);
          },
        };
      },
      utfall(p, th) {
        const a = (p.v / 3.6) ** 2 / p.r, sid = (a / g) * Math.cos(th * RAD) - Math.sin(th * RAD);
        if (TREFF.avvik(th, NYE.dosert.fasit(p)) <= 0.005 || Math.abs(sid) < 0.005) return "Passasjerene ble verken presset utover eller innover. Loddet henger rett mot setet.";
        return `Passasjerene ble presset ${sid > 0 ? "utover" : "innover"} i svingen med en sidekraft på ${k(Math.abs(sid), 2)} ganger tyngden.`;
      },
    },
  };
  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = def; }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.dal1 = { navn: "Fysikk 1: Energi og friksjon", brett: ["topp", "bremsespor", "friksjon", "katapult", "heis"] };
  BANER.dal2 = { navn: "Fysikk 2: Sirkelbevegelse", brett: ["loop", "dump", "vektlos", "dosert"] };
  TREFF.kjor = kjor;
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js"));
