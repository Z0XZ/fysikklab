// Siste dråpe: tegningene til verdenene i kapittel 3 og 4. Tilstanden kommer fra draape-verdener.js og endres aldri her.
//
// Hver mekanisme har noen av disse funksjonene. s er skipet, o er det samme som T.tegn får:
//   bak(s, o)    bak fjellet            foran(s, o)  foran fjellet og bak skipet
//   over(s, o)   foran skipet           hud(s, o)    bokser over hele bildet
//   alt(s, o)    tegner hele bildet selv
// Alt tegnes i piksler. X, Y og M gjør om fra meter.
(function () {
  "use strict";
  const TAU = Math.PI * 2, RAD = Math.PI / 180, F = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const GUL = "#ffd166", IS = "#7fe7ff", GR = "#7dffb2", OR = "#ffa566", RO = "#ffb0a6", KANT = "#0b1024";

  function lag({ t, c, flekk, L, D, X, Y, skjerm, skip, tilf, hent }) {
    const M = (m) => (m * t.h) / t.kam.h, B = () => t.b - t.forskyv, f = () => Math.max(0.62, Math.min(1.25, t.h / 900));   // f: størrelsen på bokser og skrift
    const lys = (x, y, r, farge, a = 1) => { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= a; c.drawImage(flekk(farge), x - r, y - r, 2 * r, 2 * r); c.restore(); };
    const skriv = (tekst, x, y, farge = "#fff", s = 20, just = "center", vekt = 650) => { c.font = `${vekt} ${Math.max(12, s)}px ${F}`; c.textAlign = just; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = Math.max(12, s) * 0.24; c.strokeStyle = "rgb(4 7 20 / .85)"; c.strokeText(tekst, x, y); c.fillStyle = farge; c.fillText(tekst, x, y); };
    const linje = (p, farge, b = 3, d = []) => { c.strokeStyle = farge; c.lineWidth = b; c.setLineDash(d); c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.setLineDash([]); };
    const flate = (p, fyll, strek, b = 2) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); if (fyll) { c.fillStyle = fyll; c.fill(); } if (strek) { c.strokeStyle = strek; c.lineWidth = b; c.stroke(); } };
    const boks = (x, y, b, h, r, fyll, strek, w = 2) => { c.beginPath(); c.roundRect(x, y, b, h, r); if (fyll) { c.fillStyle = fyll; c.fill(); } if (strek) { c.strokeStyle = strek; c.lineWidth = w; c.stroke(); } };
    const grad = (x0, y0, x1, y1, ...farger) => { const g = c.createLinearGradient(x0, y0, x1, y1); farger.forEach((q, i) => g.addColorStop(i / (farger.length - 1), q)); return g; };
    const pil = (x, y, dx, dy, farge, b = 4) => { const l = Math.hypot(dx, dy); if (l < 3) return; const u = dx / l, v = dy / l, h = Math.min(l, b * 3); linje([[x, y], [x + dx - h * u, y + dy - h * v]], farge, b); flate([[x + dx, y + dy], [x + dx - h * u - h * 0.55 * v, y + dy - h * v + h * 0.55 * u], [x + dx - h * u + h * 0.55 * v, y + dy - h * v - h * 0.55 * u]], farge); };
    const maal = (x0, y0, x1, y1, farge = GUL) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, n = [(-(y1 - y0) / l) * 7, ((x1 - x0) / l) * 7]; linje([[x0, y0], [x1, y1]], farge, 2); for (const [x, y] of [[x0, y0], [x1, y1]]) linje([[x - n[0], y - n[1]], [x + n[0], y + n[1]]], farge, 2); };
    const striper = (x, y, b, h, steg) => { c.save(); c.beginPath(); c.rect(x, y, b, h); c.clip(); c.fillStyle = "#ffcd4a"; c.fillRect(x, y, b, h); c.fillStyle = "#1a1c2c"; for (let i = -h; i < b + h; i += steg * 2) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + steg, y + h); c.lineTo(x + i + steg + h, y); c.lineTo(x + i + h, y); c.fill(); } c.restore(); c.strokeStyle = KANT; c.lineWidth = 2; c.strokeRect(x, y, b, h); };
    const tavle = (x, y, b, h, tittel) => { if (x < 60) t.tavle = y; boks(x, y, b, h, 12 * f(), "rgb(7 13 38 / .92)", "rgb(127 231 255 / .5)", 1.5); if (tittel) skriv(tittel, x + 14 * f(), y + 20 * f(), IS, 16 * f(), "left", 700); };
    const krystall = (x, y, s = 1) => { const b = 8 * s * Math.cos(t.tid * 1.7 + x); lys(x, y, 32 * s, "90 225 255", 0.8); flate([[x, y - 14 * s], [x - 8 * s, y], [x, y + 14 * s], [x + b, y]], "#4fb8ef"); flate([[x, y - 14 * s], [x + b, y], [x, y + 14 * s], [x + 8 * s, y]], "#a8f2ff"); };
    // Dråpen i piksler: s piksler per meter, og kx er hvor mye kortere den er i lengderetningen (lengdekontraksjon)
    const skipPx = (x, y, s, vinkel, gass, kx = 1) => { const kam = t.kam; t.kam = { x: 0, y: 0, h: t.h / s }; skip((x - B() / 2) / s, -(y - t.h / 2) / s - D.TYNGDEPUNKT, vinkel, gass && "vis", false, kx); t.kam = kam; skjerm(); };
    const rolig = () => hent().o.rolig, luft = () => (hent().o.pause ? 18 : 66) * f();   // under boksene er det plass til knappene når tida går

    // ---------- Kretsene i Kraftstasjonen ----------
    const symbol = { batteri(x, y, q) { c.fillStyle = "#0b1a3e"; c.fillRect(x - 10 * q, y - 9 * q, 20 * q, 18 * q); linje([[x - 20 * q, y - 6 * q], [x + 20 * q, y - 6 * q]], GUL, 3 * q); linje([[x - 10 * q, y + 7 * q], [x + 10 * q, y + 7 * q]], GUL, 6 * q); skriv("ε", x + 30 * q, y, GUL, 17 * q); }, res(x, y, q, navn, farge, side = 1) { boks(x - 9 * q, y - 24 * q, 18 * q, 48 * q, 3, "#0b1a3e", farge, 2.5 * q); skriv(navn, x + 17 * q * side, y, farge, 16 * q, side > 0 ? "left" : "right"); }, motor(x, y, q) { c.beginPath(); c.arc(x, y, 19 * q, 0, TAU); c.fillStyle = "#0b1a3e"; c.fill(); c.strokeStyle = GR; c.lineWidth = 2.5 * q; c.stroke(); skriv("M", x, y, GR, 18 * q); } };
    function strommen(p, fart, q) {   // prikkene går rundt i kretsen samme vei som strømmen
      const l = p.slice(1).map((a, i) => Math.hypot(a[0] - p[i][0], a[1] - p[i][1])), sum = l.reduce((a, b) => a + b, 0); for (let d = (t.tid * 60 * fart) % (34 * q); d < sum; d += 34 * q) { let i = 0, r = d; while (r > l[i]) r -= l[i++]; const u = r / l[i]; lys(p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u, 9 * q, "255 190 90", 1); }
    }
    function krets(s, lamper) {
      const q = f(), m = s.m, paa = m.R !== undefined && m.fase === "gaar" && !m.stopp, b = (lamper ? 330 : 270) * q, h = 270 * q, x = !lamper && hent().o.pause ? B() - b - 18 * q : 18 * q, y = t.h - h - luft(); tavle(x, y, b, h, lamper ? "Lysene og heisen i parallell" : "Kretsen til heisen");
      const a = x + 50 * q, z = x + b - 78 * q, m1 = x + 158 * q, topp = y + 56 * q, bunn = y + h - 30 * q; linje([[a, topp], [z, topp], [z, bunn], [a, bunn], [a, topp]], "#d9b45a", 2.5 * q); if (lamper) linje([[m1, topp], [m1, bunn]], "#d9b45a", 2.5 * q);
      if (!rolig() && (paa || lamper)) { if (lamper) strommen([[m1, topp], [m1, bunn], [a, bunn], [a, topp], [m1, topp]], 0.7, q); if (paa) strommen([[a, topp], [z, topp], [z, bunn], [a, bunn], [a, topp]], 1.3, q); }
      symbol.batteri(a, bunn - 46 * q, q); symbol.res(a, topp + 46 * q, q, "Rᵢ", "#ffd9a0"); if (lamper) { symbol.res(m1, (topp + bunn) / 2, q, "Rʟ", "#ffe9a8"); lys(m1, (topp + bunn) / 2, 50 * q, "255 230 150", 0.6); }
      symbol.res(z, topp + 34 * q, q, m.R === undefined || m.R === 0 ? "R = ?" : `${m.R.toFixed(m.R < 10 ? 2 : 1).replace(".", ",")} Ω`, GR); symbol.res(z, topp + 92 * q, q, "Rₘ", "#cfd8f3"); symbol.motor(z, bunn - 30 * q, q);
    }
    // Skinnene og plattforma i heisen. Den får farge av hvordan det går.
    const sjakt = (y0, y1, b) => { for (const m of [-1, 1]) { linje([[X(m * b), Y(y0)], [X(m * b), Y(y1)]], KANT, M(1.3)); linje([[X(m * b), Y(y0)], [X(m * b), Y(y1)]], "#7d8cb4", M(0.6)); for (let y = y0 + 3; y < y1; y += 6) { c.fillStyle = "#39425f"; c.fillRect(X(m * b) - M(0.9), Y(y) - M(0.25), M(1.8), M(0.5)); } } };
    const plate = (y, nod) => { const x0 = X(-14), b = X(14) - x0; boks(x0, Y(y), b, M(2.1), 4, grad(0, Y(y), 0, Y(y - 2.1), "#c6d0ea", "#56628a"), KANT, 2); striper(x0 + 2, Y(y), b - 4, M(0.8), M(1.2)); for (const m of [-1, 1]) lys(X(m * 13.4), Y(y), M(5), nod === "brems" ? "255 80 70" : nod === "svak" ? "120 170 255" : "255 210 110", 0.9); };
    const kabel = (y, topp) => { linje([[X(0), Y(topp)], [X(0), Y(y + 10.5)]], KANT, M(0.7)); linje([[X(0), Y(topp)], [X(0), Y(y + 10.5)]], "#c3cce4", M(0.3)); for (const m of [-1, 1]) linje([[X(0), Y(y + 10.5)], [X(m * 13), Y(y + 0.3)]], "#c3cce4", M(0.22)); };

    const heis = {
      skjul: (p) => p.start,
      bak(s) {
        // Hallen: vinduer, rør og to generatorer mellom sjakta og porten
        const g = grad(0, Y(30), 0, Y(0), "rgb(255 190 100 / .10)", "rgb(255 190 100 / .02)"); c.fillStyle = g; c.fillRect(X(-24), Y(30), X(60) - X(-24), Y(0) - Y(30));
        for (const y of [27.4, 25.6]) { linje([[X(-24), Y(y)], [X(58), Y(y)]], KANT, M(1.1)); linje([[X(-24), Y(y)], [X(58), Y(y)]], y > 26 ? "#a9683a" : "#4f7f8c", M(0.7)); }
        for (const x of [26, 43]) {
          const y = 0; boks(X(x - 6.5), Y(y + 11), M(13), M(11), M(1.6), grad(X(x - 6.5), 0, X(x + 6.5), 0, "#20305c", "#5470ac", "#1a264a"), KANT, 2); boks(X(x - 7.4), Y(y + 1.6), M(14.8), M(1.6), 3, "#2d3859", KANT, 2);
          c.beginPath(); c.arc(X(x), Y(y + 6), M(3.7), 0, TAU); c.fillStyle = "#0d1738"; c.fill(); c.strokeStyle = "#8c9ac6"; c.lineWidth = M(0.4); c.stroke(); c.save(); c.translate(X(x), Y(y + 6)); c.rotate(rolig() ? 0 : t.tid * 5); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); flate([[0, 0], [M(0.7), -M(3.1)], [-M(0.7), -M(3.1)]], "#c98a5a"); } c.restore(); lys(X(x), Y(y + 6), M(6), "255 170 80", 0.35); boks(X(x - 5.4), Y(y + 12.6), M(3), M(1.6), 2, "#ffb648", KANT, 1.5);
        }
        for (const x of [-12, 12, 34, 52]) { linje([[X(x), Y(30)], [X(x), Y(23.5)]], KANT, 2); lys(X(x), Y(23), M(9), "255 214 140", 0.5); c.fillStyle = "#fff2cc"; c.beginPath(); c.arc(X(x), Y(23), M(0.7), 0, TAU); c.fill(); }
        c.fillStyle = "rgb(3 6 18 / .45)"; c.fillRect(X(-17), Y(0), M(34), M(46)); for (let y = -8; y > -46; y -= 9) for (const m of [-1, 1]) lys(X(m * 16), Y(y), M(4), "255 190 110", 0.5); sjakt(-46, 28, 15.4);
      },
      foran(s) {
        const m = s.m, y = m.y; if (m.fase !== "oppe" || s.status === "staar") kabel(y, 29); c.beginPath(); c.arc(X(0), Y(28.4), M(2), 0, TAU); c.fillStyle = "#56628a"; c.fill(); c.strokeStyle = KANT; c.lineWidth = M(0.4); c.stroke(); plate(y, m.nod);
        const [a, b] = D.HEIS.x, h = D.HEIS.port, ned = h * m.port, rod = m.port < 0.999, rx = X((a + b) / 2);   // porten kommer ned fra berget
        if (ned < h) { c.save(); c.beginPath(); c.rect(X(a) - 2, Y(h + 0.5), X(b) - X(a) + 4, M(h + 0.5)); c.clip(); boks(X(a), Y(ned + h), X(b) - X(a), M(h), 3, grad(X(a), 0, X(b), 0, "#9aa6c8", "#3b4568"), KANT, 2); for (let y2 = ned + 4; y2 < h + 1; y2 += 4) linje([[X(a), Y(y2)], [X(b), Y(y2)]], "rgb(11 16 36 / .45)", 2); striper(X(a), Y(ned + 1.6), X(b) - X(a), M(1.6), M(1)); c.restore(); }
        boks(rx - M(4), Y(h + 2.6), M(8), M(2.6), 3, "#2d3859", KANT, 2); lys(rx, Y(h + 1.3), M(6), rod ? "255 90 80" : "110 255 160", 1); c.fillStyle = rod ? "#ff8a7a" : "#b8ffd4"; c.beginPath(); c.arc(rx, Y(h + 1.3), M(0.8), 0, TAU); c.fill();
      },
      hud(s, o) { if (s.m.fase !== "oppe") krets(s, false); },
    };
    const plattform = {
      skjul: () => true,
      bak() { c.fillStyle = "rgb(3 6 18 / .5)"; c.fillRect(X(-17), Y(0), M(34), M(44)); for (let y = -6; y > -42; y -= 9) for (const m of [-1, 1]) lys(X(m * 16), Y(y), M(4), "255 190 110", 0.45); sjakt(-42, 0, 15.6); },
      foran(s) {
        const m = s.m, y = m.y, oppe = m.fase === "oppe"; c.save(); c.beginPath(); c.rect(X(-17), Y(0) - M(3), M(34), M(48)); c.clip(); for (const x of [-9, 9]) { linje([[X(x), Y(y - 2)], [X(x), Y(-44)]], KANT, M(1.7)); linje([[X(x), Y(y - 2)], [X(x), Y(-44)]], "#8c97bd", M(1)); } c.restore(); plate(y, m.fase === "venter" ? "" : m.nod);
        if (oppe) lys(X(0), Y(0), M(22), "125 255 178", 0.35);
        for (const x of [-21, 21]) { linje([[X(x), Y(0)], [X(x), Y(5.6)]], KANT, M(0.9)); linje([[X(x), Y(0)], [X(x), Y(5.6)]], "#d9dfef", M(0.45)); lys(X(x), Y(6), M(7), "255 235 170", 1); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = grad(0, Y(6), 0, Y(60), "rgb(255 230 160 / .26)", "rgb(255 230 160 / 0)"); flate([[X(x), Y(6)], [X(x - 7), Y(60)], [X(x + 7), Y(60)]], c.fillStyle); c.restore(); }
      },
      hud(s) { if (s.m.fase !== "oppe" && s.status !== "landet") krets(s, true); },
    };

    // ---------- Stjerna ----------
    const SOL = { gul: ["255 214 130", "#fffef2", "#ffe9a0", "#ffb648"], blaa: ["165 200 255", "#ffffff", "#dce9ff", "#8fb8ff"] };
    let drivstein = null;
    function stjerne(x, y, r, [g, ...farger]) {
      lys(x, y, r * 3.2, g, 0.8); lys(x, y, r * 1.9, g, 0.9); for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14 + 0.3 * tilf(i), l = r * (0.98 + 0.05 * Math.sin(t.tid * 0.5 + i * 2)); lys(x + l * Math.cos(a), y + l * Math.sin(a), r * (0.34 + 0.2 * tilf(i + 5)), g, 0.5); }
      const bilde = L.foto(farger[2] === "#8fb8ff" ? "stjerne-blaa" : "stjerne-gul"); if (bilde) { c.save(); c.translate(x, y); if (!rolig()) c.rotate(t.tid * 0.01); c.imageSmoothingQuality = "high"; c.drawImage(bilde, -r * 1.02, -r * 1.02, 2.04 * r, 2.04 * r); c.restore(); return; }
      const q = c.createRadialGradient(x, y, 0, x, y, r); farger.forEach((k, i) => q.addColorStop([0, 0.7, 1][i], k)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = q; c.fill();
    }
    const skjold = {
      bak(s) {
        const { bane } = hent(), sol = bane.midt ? SOL.blaa : SOL.gul, x0 = X(-60), x1 = X(bane.midt ? 222 : 168), felt = D.lysfelt(bane, s.t).map(([a, b]) => [X(a), X(b)]); c.fillStyle = "rgb(1 3 12 / .5)"; for (const [a, b] of [[x0, felt[0][0]], ...(bane.midt ? [[felt[0][1], felt[1][0]]] : []), [felt[felt.length - 1][1], x1]]) c.fillRect(a, 0, b - a, t.h);
        c.save(); c.globalCompositeOperation = "lighter"; for (const [a, b] of [...felt, [-9999, x0], [x1, 9999]]) { const p = Math.max(-20, a), q = Math.min(t.b + 20, b); if (q <= p) continue; c.fillStyle = grad(0, 0, 0, t.h, `rgb(${sol[0]} / .36)`, `rgb(${sol[0]} / .17)`); c.fillRect(p, 0, q - p, t.h); for (let i = 0; i < 7; i++) { const u = (tilf(i + 80) + (rolig() ? 0 : t.tid * 0.006 * (1 + (i % 3)))) % 1; c.fillStyle = `rgb(${sol[0]} / .06)`; c.fillRect(a + (b - a) * u * 0.94, 0, (b - a) * 0.06, t.h); } } c.restore();
        const r = t.h * 0.3; stjerne(B() * 0.42 - t.kam.x * 0.5, -r * 0.52, r, sol);
        if (bane.midt) {   // steinen i midten driver
          if (drivstein?.b !== bane.id) { const p = Array.from({ length: 26 }, (_, i) => { const v = (i * TAU) / 26, u = 1 + 0.05 * Math.sin(3 * v + 2) + 0.05 * Math.sin(5 * v), k = (a, n) => Math.sign(a) * Math.abs(a) ** n; return [bane.midt / 2 * k(Math.cos(v), 0.55), 11 * u * k(Math.sin(v), 0.8)]; }), sti = new Path2D(); p.forEach(([x, y], i) => (i ? sti.lineTo(x, y) : sti.moveTo(x, y))); sti.closePath(); drivstein = { b: bane.id, sti, kant: p, ...L.brett({ ...bane, id: "drivstein", terreng: [p], plasser: [] }, hent().P, [sti], null) }; }
        }
      },
      foran(s) {
        const { bane, P } = hent(); if (!bane.midt || !drivstein) return; const x = D.midten(bane, s.t) + bane.midt / 2, u = drivstein.utsnitt; c.save(); c.translate(X(x), Y(38)); c.scale(M(1), -M(1)); c.save(); c.scale(1, -1); c.drawImage(drivstein.fjell, u[0], -u[3], u[1] - u[0], u[3] - u[2]); c.restore(); c.strokeStyle = P.kant; c.lineWidth = 0.4; c.globalAlpha = 0.55; c.stroke(drivstein.sti); c.restore();
        pil(X(x) - M(6), Y(38), M(12), 0, RO, 4 * f());
      },
      over(s) {   // skjoldet er en plate på siden som vender mot stjerna
        if (s.status === "krasj") return; const u = Math.max(0, Math.min(1.2, (s.m.T - 20) / 400)), x = X(s.x), y = Y(s.y + D.TYNGDEPUNKT), a = M(5), h = M(4.5), farge = u < 0.05 ? "#cfd8f3" : `rgb(${Math.round(205 + 50 * Math.min(1, u * 2))} ${Math.round(216 - 130 * u)} ${Math.round(240 - 200 * Math.min(1, u * 1.3))})`;
        for (const m of [-1, 1]) linje([[x + m * M(2.6), y - M(2)], [x + m * M(3.2), y - h]], "#8c9ac6", M(0.3)); c.beginPath(); c.moveTo(x - a, y - h + M(1)); c.quadraticCurveTo(x, y - h - M(1), x + a, y - h + M(1)); c.lineCap = "round"; c.strokeStyle = KANT; c.lineWidth = M(1.15); c.stroke(); c.strokeStyle = farge; c.lineWidth = M(0.75); c.stroke(); if (u > 0.15) lys(x, y - h, M(9), "255 120 60", Math.min(1, u) * 0.8);
      },
      hud(s, o) {
        const { bane } = hent(); if (!bane.midt || !(o.pause || s.t < 0.02)) return; const q = f(), b = 350 * q, h = 215 * q, x = 18 * q, y = t.h - h - luft(), lam = bane.tall.lam / 1000, T = 2900 / lam, u0 = x + 24 * q, y0 = y + h - 32 * q, W = b - 44 * q, H = h - 76 * q, pl = (l) => 1 / (l ** 5 * (Math.exp((4.965 * lam) / l) - 1)), mx = pl(lam), ux = (l) => u0 + (W * l) / 1.6; tavle(x, y, b, h, "Spekteret til stjerna");
        c.globalAlpha = 0.45; c.fillStyle = grad(ux(0.38), 0, ux(0.75), 0, "#7a4dff", "#3d7bff", "#35d8a0", "#ffe34d", "#ff9a2e", "#ff3b2e"); c.fillRect(ux(0.38), y0 - H, ux(0.75) - ux(0.38), H); c.globalAlpha = 1; const p = []; for (let i = 8; i <= 160; i++) p.push([ux(i / 100), y0 - (H * 0.94 * pl(i / 100)) / mx]); linje(p, "#fff", 2.6 * q); linje([[u0, y0 - H], [u0, y0], [u0 + W, y0]], "#8c9ac6", 2);
        linje([[ux(lam), y0], [ux(lam), y0 - H]], GUL, 2, [6, 5]); skriv(`${bane.tall.lam} nm`, ux(lam) + 9 * q, y0 - H + 2, GUL, 15 * q, "left"); for (const l of [500, 1000]) skriv(l, ux(l / 1000), y0 + 15 * q, "#cfd8f3", 13 * q); skriv("λ / nm", u0 + W - 14 * q, y0 + 15 * q, "#cfd8f3", 13 * q); void T;
      },
    };

    // ---------- Skredfjellet ----------
    function kjelke(x, y, v, r = 1) { c.save(); c.translate(X(x), Y(y)); c.rotate(v * RAD); c.scale(r, 1); const m = M(1); c.lineCap = "round"; for (const [k, b] of [[KANT, 0.75], ["#ff9a4d", 0.42]]) { c.strokeStyle = k; c.lineWidth = b * m; c.beginPath(); c.moveTo(-5 * m, -0.35 * m); c.lineTo(4.4 * m, -0.35 * m); c.quadraticCurveTo(5.8 * m, -0.4 * m, 6 * m, -1.9 * m); c.moveTo(-4.4 * m, -1.25 * m); c.lineTo(4 * m, -1.25 * m); for (const q of [-3.4, 0, 3]) { c.moveTo(q * m, -0.4 * m); c.lineTo(q * m, -1.25 * m); } c.stroke(); } c.restore(); }
    const dekke = (p, f1, f2) => { const q = p.map(([x, y]) => [X(x), Y(y)]); c.lineCap = "butt"; linje(q.map(([x, y]) => [x, y + M(0.5)]), f2, M(1.5)); linje(q.map(([x, y]) => [x, y + M(0.1)]), f1, M(0.55)); c.lineCap = "round"; };
    const grus = (x0, x1) => { for (let i = 0; i < 150; i++) { const x = X(x0 + (x1 - x0) * tilf(i + 3)), r = M(0.22 + 0.36 * tilf(i + 9)), y = Y(0) + M(0.9 * tilf(i + 77)); c.fillStyle = ["#c9a27a", "#8c6a4e", "#e4c6a0"][i % 3]; c.beginPath(); c.ellipse(x, y, r * 1.3, r, i, 0, TAU); c.fill(); } };
    const sno = (m) => { if (rolig()) return; c.fillStyle = "rgb(255 255 255 / .75)"; for (let i = 0; i < 70; i++) { const u = (tilf(i) + t.tid * (0.03 + 0.03 * tilf(i + 50))) % 1, v = (tilf(i + 100) - t.tid * 0.02 * (1 + tilf(i + 7)) + 5) % 1; c.globalAlpha = 0.25 + 0.5 * tilf(i + 31); c.beginPath(); c.arc((1 - v) * t.b * 1.1, u * t.h, (0.8 + 1.8 * tilf(i + 21)) * m, 0, TAU); c.fill(); } c.globalAlpha = 1; };
    const langs = (d, h, a, retning) => [retning * d * Math.cos(a * RAD) + (retning < 0 ? h : -h) * Math.sin(a * RAD), d * Math.sin(a * RAD) + h * Math.cos(a * RAD)];
    // Avstander langs bakken, så eleven ser hvor langt det er
    const stikker = (L0, a, retning) => { for (let d = 10; d <= L0; d += 10) { const [x, y] = langs(d, 0, a, retning), [x2, y2] = langs(d, 2.2, a, retning), [x3, y3] = langs(d, -3.4, a, retning); linje([[X(x), Y(y)], [X(x2), Y(y2)]], "#ff6a4d", M(0.28)); skriv(`${d} m`, X(x3), Y(y3), "#dfe9ff", 14 * f()); } };
    const slipp = {
      foran(s) {
        const { bane } = hent(), { a, topp, stup } = D.RAMPE, A = [-topp * Math.cos(a * RAD), topp * Math.sin(a * RAD)], d = bane.tall.D; dekke([A, [0, 0]], "#f6fcff", "#8fd0ee"); grus(0.6, stup - 0.4); stikker(topp - 1, a, -1);
        for (const [b, k] of [[1.5, "rgb(125 255 178 / .35)"], [0.5, GR]]) { c.fillStyle = k; c.fillRect(X(d - b), Y(0.15), M(2 * b), M(1)); } linje([[X(d), Y(0)], [X(d), Y(7)]], "#d9dfef", M(0.25)); flate([[X(d), Y(7)], [X(d + 3.4), Y(6)], [X(d), Y(5)]], GR); lys(X(d), Y(0.5), M(5), "125 255 178", 0.5 + 0.3 * Math.sin(t.tid * 4)); skriv("Merket", X(d), Y(-3), GR, 16 * f());
        skriv("Stup", X(stup + 9), Y(-5), RO, 16 * f()); const m = s.m; if (s.status !== "krasj" && m.fase !== "utfor") { const v = a * Math.max(0, Math.min(1, 0.5 - m.q / 6)), n = [Math.sin(v * RAD), Math.cos(v * RAD)]; kjelke(s.x - 5.2 * n[0], s.y + 4 - 5.2 * n[1], v); }
      },
      over: () => sno(1),
    };
    const skyv = {
      foran(s) {
        const { a, L: l } = D.BAKKE, C = [l * Math.cos(a * RAD), l * Math.sin(a * RAD)]; dekke([[-22, 0], [0, 0], C, [C[0] + 36, C[1]]], "#ffffff", "#c9d8ea"); stikker(l, a, 1);
        const nx = X(C[0] + 32); for (let i = 0; i <= 5; i++) linje([[nx, Y(C[1] + i * 2)], [nx + M(3), Y(C[1] + i * 2)]], "#ffcd5a", 2); for (let i = 0; i <= 3; i++) linje([[nx + M(i), Y(C[1])], [nx + M(i), Y(C[1] + 10)]], "#ffcd5a", 2); linje([[nx, Y(C[1])], [nx, Y(C[1] + 11)]], "#d9dfef", M(0.4)); lys(X(C[0]), Y(C[1]), M(5), "255 205 90", 0.7);
        if (s.status !== "krasj") { const q = s.m.q, u = Math.max(0, Math.min(1, (q - l + 3) / 6)), v = a * (1 - u), n = [-Math.sin(v * RAD), Math.cos(v * RAD)]; kjelke(s.x - 5.2 * n[0], s.y + 4 - 5.2 * n[1], -v); }
      },
      over: () => sno(1.2),
    };

    // ---------- Mørkestasjonen ----------
    const farge = (nm) => { const g = [[300, 120, 70, 255], [400, 130, 60, 255], [450, 50, 90, 255], [490, 30, 220, 230], [530, 60, 240, 90], [580, 250, 235, 60], [610, 255, 150, 40], [660, 255, 60, 45], [700, 220, 30, 30]], i = Math.min(g.length - 2, Math.max(0, g.findIndex((q) => q[0] > nm) - 1)), u = Math.max(0, Math.min(1, (nm - g[i][0]) / (g[i + 1][0] - g[i][0]))); return [1, 2, 3].map((k) => Math.round(g[i][k] + (g[i + 1][k] - g[i][k]) * u)).join(" "); };
    const strale = (x0, y0, x1, y1, k, b0, b1, a1 = 1) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, n = [-(y1 - y0) / l, (x1 - x0) / l]; c.save(); c.globalCompositeOperation = "lighter"; for (const [q, a] of [[2.4, 0.18], [1, 0.45], [0.4, 0.5]]) flate([[x0 + n[0] * b0 * q, y0 + n[1] * b0 * q], [x1 + n[0] * b1 * q, y1 + n[1] * b1 * q], [x1 - n[0] * b1 * q, y1 - n[1] * b1 * q], [x0 - n[0] * b0 * q, y0 - n[1] * b0 * q]], `rgb(${k} / ${a * a1})`); c.restore(); lys(x1, y1, M(6), k, 0.9 * a1); };
    const PLATE = [88, 72];   // x for låsen og alarmen
    const laas = {
      bak() {
        c.fillStyle = "rgb(3 4 16 / .3)"; c.fillRect(0, 0, t.b, t.h); const a = Math.floor(t.tilBane(0, 0)[0] / 18) * 18, b = t.tilBane(t.b, 0)[0]; for (let x = a; x < b; x += 18) { linje([[X(x), Y(22)], [X(x), Y(-22)]], "rgb(140 150 230 / .16)", M(1.1)); if ((((x / 18) % 3) + 3) % 3 === 1) lys(X(x + 9), Y(20), M(9), "150 120 255", 0.45); }
      },
      foran(s) {
        const { bane } = hent(), m = s.m, q = bane.tall, a = t.tilBane(0, 0)[0], b = t.tilBane(t.b, 0)[0];
        for (const [y0, y1] of [[27, 22], [-22, -27]]) { c.fillStyle = grad(0, Y(y0), 0, Y(y1), "#59639a", "#2a315c"); c.fillRect(0, Y(y0), t.b, M(y0 - y1)); linje([[0, Y(y0 > 0 ? 22 : -22)], [t.b, Y(y0 > 0 ? 22 : -22)]], "#aab4e6", M(0.35)); for (let x = Math.floor(a / 14) * 14; x < b; x += 14) { linje([[X(x), Y(y0)], [X(x), Y(y1)]], "#1a2048", M(0.35)); c.fillStyle = "#1a2048"; c.beginPath(); c.arc(X(x + 7), Y((y0 + y1) / 2), M(0.5), 0, TAU); c.fill(); } }
        const px = X(D.DOR), w = M(4.4), d = 20 * m.dor; for (const k of [1, -1]) { const topp = k > 0 ? Y(22) : Y(-d), h = M(22 - d); boks(px, topp, w, h, 3, grad(px, 0, px + w, 0, "#aab6d8", "#46507c"), KANT, 2); striper(px, k > 0 ? Y(d) - M(1.6) : Y(-d), w, M(1.6), M(1)); } lys(px + w / 2, Y(0), M(12), m.dor ? "110 255 160" : "255 90 80", 0.4);
        const plater = [[PLATE[0], "Lås: " + q.metall, "#e8d6b0"], ...(bane.alarm ? [[PLATE[1], "Alarm: " + q.alarm, "#d6dbe6"]] : [])]; for (const [x, navn, k] of plater) { boks(X(x - 3), Y(22), M(6), M(1.7), 3, k, KANT, 2); skriv(navn, X(x), Y(24.6), "#ffe9c0", 15 * f()); }
        if (m.lam && m.dor < 1 && s.status !== "krasj") { const k = farge(m.lam), x0 = X(s.x + 4), y0 = Y(s.y + D.TYNGDEPUNKT), a1 = m.P > D.LAMPE.P ? 1 : 0.75; for (const [x] of plater) strale(x0, y0, X(x), Y(20.4), k, M(0.35), M(1.5), a1 * (1 - m.dor)); if (m.alarm) lys(X(PLATE[1]), Y(19), M(16 + 4 * Math.sin(t.tid * 12)), "255 60 50", 0.9); }
      },
      hud(s, o) {
        const { bane } = hent(), m = s.m, q = f(), b = 330 * q, h = 196 * q, x = 18 * q, y = t.h - h - luft(); if (!m.lam || m.dor >= 1) { if (!o.pause || m.lam) return; const w = 390 * q, x0 = x + 22 * q, W = w - 44 * q, h2 = 92 * q, yy = t.h - h2 - 18 * q, ux = (l) => x0 + (W * (l - 300)) / 400; tavle(x, yy, w, h2, "Lampa på Dråpen");
          c.fillStyle = grad(x0, 0, x0 + W, 0, "#4b3f78", "#5a3fb0", "#6a35ff", "#2f63ff", "#19c8c0", "#38dd55", "#e8ea3a", "#ff9a2e", "#ff3b2e", "#c01818"); c.beginPath(); c.roundRect(x0, yy + 38 * q, W, 22 * q, 4); c.fill(); for (const l of [300, 400, 500, 600, 700]) skriv(l, ux(l), yy + 74 * q, "#cfd8f3", 13 * q); skriv("nm", x0 + W, yy + 20 * q, "#cfd8f3", 13 * q, "right"); if (o.verdi >= 300 && o.verdi <= 700) { linje([[ux(o.verdi), yy + 32 * q], [ux(o.verdi), yy + 65 * q]], "#fff", 3); } return; }
        tavle(x, y, b, h, "Inne i låsen"); const kx = x + 60 * q, ax = x + b - 60 * q, t0 = y + 48 * q, n = y + h - 48 * q; boks(kx - 22 * q, t0 - 10 * q, ax - kx + 44 * q, n - t0 + 20 * q, 14 * q, "rgb(120 170 255 / .10)", "#7f9bdc", 2); boks(kx - 5 * q, t0, 10 * q, n - t0, 2, "#e8d6b0"); boks(ax - 4 * q, t0 + 6 * q, 8 * q, n - t0 - 12 * q, 2, "#aab6d8"); linje([[kx, n], [kx, y + h - 20 * q], [ax, y + h - 20 * q], [ax, n - 6 * q]], GUL, 2); boks((kx + ax) / 2 - 38 * q, y + h - 34 * q, 76 * q, 27 * q, 5, "#0b1a3e", GUL, 2); skriv(`${bane.tall.U.toFixed(2).replace(".", ",")} V`, (kx + ax) / 2, y + h - 20 * q, GUL, 14 * q);
        const k = farge(m.lam); for (let i = 0; i < 4; i++) { const u = (t.tid * 0.7 + i / 4) % 1, yy = t0 + 14 * q + i * 20 * q, x1 = kx + 90 * q; if (u < 0.45) { const p = u / 0.45, sx = x1 - (x1 - kx) * p, sy = yy - 26 * q * (1 - p); c.strokeStyle = `rgb(${k})`; c.lineWidth = 2.5 * q; c.beginPath(); for (let j = 0; j <= 16; j++) { const w = sx + j * 1.7 * q, z = sy - j * 0.6 * q + 4 * q * Math.sin(j * 1.1); j ? c.lineTo(w, z) : c.moveTo(w, z); } c.stroke(); lys(sx, sy, 12 * q, k, 0.7); }
          else if (m.los) { const p = (u - 0.45) / 0.55, l = ax - kx - 10 * q, ex = kx + 6 * q + (m.I ? l * p : l * 0.62 * 4 * p * (1 - p)); lys(ex, yy, 13 * q, "120 230 255", 1); c.fillStyle = "#bff2ff"; c.beginPath(); c.arc(ex, yy, 5 * q, 0, TAU); c.fill(); linje([[ex - 2.5 * q, yy], [ex + 2.5 * q, yy]], "#0b1a3e", 1.5 * q); } }
      },
    };

    // ---------- Ringen ----------
    const hjul = {
      alt(s) {
        const { bane } = hent(), q = bane.tall, m = s.m, cx = X(0), cy = Y(q.r), R = M(q.r), rot = m.plass / q.r, d = (v) => [cx + R * Math.sin(v), cy + R * Math.cos(v)];   // v er vinkelen fra bunnen, mot høyre
        c.save(); c.beginPath(); c.arc(cx, cy, R + M(9), 0, TAU); c.clip(); c.fillStyle = "rgb(20 34 84 / .35)"; c.fillRect(0, 0, t.b, t.h);
        for (let i = 0; i < 8; i++) { const v = rot + (i * TAU) / 8 + 0.2, [x, y] = d(v); linje([[cx, cy], [x, y]], KANT, M(5)); linje([[cx, cy], [x, y]], "#3d4a7c", M(3.8)); linje([[cx, cy], [x, y]], "#5f6fa6", M(1)); } c.restore();
        for (const [k, b, o] of [[KANT, 12.6, 5.8], ["#2f3a66", 11.8, 5.8], ["#55639a", 3.4, 2.4], ["#c6d0ea", 1, 0.5]]) { c.strokeStyle = k; c.lineWidth = M(b); c.beginPath(); c.arc(cx, cy, R + M(o), 0, TAU); c.stroke(); }
        const midt = Math.atan2(t.kam.x, q.r - t.kam.y), bredde = (M(1) && (t.b / M(1)) / q.r) * 0.62 + 0.1, steg = 12 / q.r; for (let i = Math.floor((midt - bredde - rot) / steg); i * steg + rot < midt + bredde; i++) { const v = i * steg + rot, [x, y] = d(v); c.save(); c.translate(x, y); c.rotate(-v); boks(-M(2.4), M(4.8), M(4.8), M(1.6), 3, i % 3 ? "#ffe29a" : "#7fe7ff"); c.fillStyle = "#8c97bd"; c.fillRect(-M(0.25), 0, M(0.5), M(3.6)); c.restore(); if (i % 2) lys(x, y + M(5.6), M(5), i % 3 ? "255 226 154" : "127 231 255", 0.7); }
        // Landingsplassen er en del av golvet
        const pv = (q.bue + m.plass) / q.r, w = D.HJUL.halv / q.r; for (const [k, b, o] of [[KANT, 2.2, 0.3], ["#ffcd5a", 1.4, 0.3]]) { c.strokeStyle = k; c.lineWidth = M(b); c.lineCap = "butt"; c.beginPath(); c.arc(cx, cy, R + M(o), TAU / 4 - pv - w, TAU / 4 - pv + w); c.stroke(); } for (let i = -4; i <= 4; i += 2) { c.strokeStyle = "#1a1c2c"; c.lineWidth = M(1.2); const u = pv + (i / 5) * w; c.beginPath(); c.arc(cx, cy, R + M(0.3), TAU / 4 - u - w * 0.1, TAU / 4 - u + w * 0.1); c.stroke(); }
        c.lineCap = "round"; for (const u of [-w, w]) { const [x, y] = d(pv + u); lys(x, y, M(7), "255 205 90", 0.7 + 0.3 * Math.sin(t.tid * 4)); }
        linje([[X(q.x0 - 4), Y(q.d + D.TYNGDEPUNKT)], [X(q.X), Y(q.d + D.TYNGDEPUNKT)]], "rgb(125 255 178 / .4)", 2, [9, 8]);
      },
      hud(s) {   // hele ringen i liten målestokk
        const { bane } = hent(), z = bane.tall, q = f(), r = 74 * q, x = 18 * q + r + 20 * q, y = t.h - r - 20 * q - luft(), m = s.m, rot = m.plass / z.r, d = (v, k = 1) => [x + k * r * Math.sin(v), y + k * r * Math.cos(v)]; tavle(18 * q, y - r - 44 * q, 2 * r + 40 * q, 2 * r + 64 * q, "Hele ringen");
        for (let i = 0; i < 6; i++) linje([[x, y], d(rot + (i * TAU) / 6 + 0.2)], "#5f6fa6", 4 * q); c.strokeStyle = "#aab6d8"; c.lineWidth = 8 * q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); const pv = (z.bue + m.plass) / z.r; c.strokeStyle = GUL; c.lineWidth = 9 * q; c.beginPath(); c.arc(x, y, r, TAU / 4 - pv - 0.09, TAU / 4 - pv + 0.09); c.stroke(); const R = Math.min(0.97, Math.hypot(s.x, s.y - z.r) / z.r), v = Math.atan2(s.x, z.r - s.y); lys(...d(v, R), 14 * q, "255 150 90", 1); c.fillStyle = "#fff"; c.beginPath(); c.arc(...d(v, R), 3.5 * q, 0, TAU); c.fill();
      },
    };
    const loop = {
      foran(s) {
        const { bane } = hent(), r = bane.tall.r, m = s.m, cx = X(0), cy = Y(r), R = M(r), a = D.SKINNE, last = Math.min(1, m.N / bane.tall.N), varm = m.brakk ? "#ff6a5a" : "#aab6d8";
        for (const x of [-38, -26, -14, 14, 26, 38, 50]) { linje([[X(x), Y(-0.6)], [X(x), Y(-5)]], KANT, M(1.5)); linje([[X(x), Y(-0.6)], [X(x), Y(-5)]], "#4a5683", M(0.9)); } for (const k of [-1, 1]) { linje([[cx + k * R * 0.94, cy - R * 0.34], [cx + k * (R + M(7)), Y(-5)]], KANT, M(1.5)); linje([[cx + k * R * 0.94, cy - R * 0.34], [cx + k * (R + M(7)), Y(-5)]], "#4a5683", M(0.9)); }
        for (const [k, b] of [[KANT, 2], [varm, 1.2], ["#4a5683", 0.35]]) { c.lineCap = "round"; linje([[X(-a.inn - 6), Y(-0.6)], [X(a.ut), Y(-0.6)]], k, M(b)); c.strokeStyle = k; c.lineWidth = M(b); c.beginPath(); c.arc(cx, cy, R + M(0.6), 0, TAU); c.stroke(); }
        if (m.fase === "venter" || m.fase === "motor") for (let d = 10; d <= a.inn; d += 10) { const x = X(-a.inn + d); linje([[x, Y(-0.6)], [x, Y(-2.6)]], OR, 2.5); skriv(`${d} m`, x, Y(-7.4), "#ffd9b8", 14 * f()); }
        if (m.sted && last > 0.05) { const [x, y] = m.sted, n = [-Math.sin(m.v_), Math.cos(m.v_)]; if (s.status === "flyr" && m.fase !== "faller") { lys(X(x), Y(y), M(5), m.N > bane.tall.N ? "255 80 60" : "140 200 255", 0.3 + 0.6 * last); for (const k of [-2.2, 2.2]) { const p = [x + k * Math.cos(m.v_), y + k * Math.sin(m.v_)]; linje([[X(p[0]), Y(p[1])], [X(p[0] + 1.2 * n[0]), Y(p[1] + 1.2 * n[1])]], "#ff9a4d", M(0.6)); } } }
        if (m.brakk) for (let i = 0; i < 5; i++) { const v = i * 0.05 - 0.1; linje([[cx + (R - M(0.6)) * Math.sin(v), cy + (R - M(0.6)) * Math.cos(v)], [cx + (R + M(1.8)) * Math.sin(v + 0.03), cy + (R + M(1.8)) * Math.cos(v + 0.03)]], "#1a0808", M(0.3)); }
      },
    };

    // ---------- Nær lysfarten ----------
    const gam = (b) => 1 / Math.sqrt(1 - b * b), komma = (x, n) => x.toFixed(n).replace(".", ",");
    const fartsstjerner = (y0, y1, n, fart, retning = 1) => { const W = t.b; c.save(); c.beginPath(); c.rect(0, y0, W, y1 - y0); c.clip(); for (let i = 0; i < 110; i++) { const v = 60 + 900 * tilf(i + 60) * fart, x = (((tilf(i + n) * (W + 300) - retning * (rolig() ? 0 : t.tid) * v) % (W + 300)) + W + 300) % (W + 300) - 150, y = y0 + (y1 - y0) * tilf(i + 200 + n), l = (2 + 150 * tilf(i + 400) * fart) * retning, u = retning > 0 ? x / W : 1 - x / W, k = fart > 0.1 ? (u > 0.55 ? "150 195 255" : u < 0.35 ? "255 170 140" : "240 240 255") : "240 240 255"; linje([[x, y], [x + l, y]], `rgb(${k} / ${0.15 + 0.5 * tilf(i + 7)})`, 1 + 1.4 * tilf(i + 31)); } c.restore(); };
    const delt = (a, b) => { const q = f(); c.fillStyle = "rgb(3 5 16 / .5)"; c.fillRect(0, 0, t.b, t.h); linje([[0, t.h * 0.54], [t.b, t.h * 0.54]], "rgb(127 231 255 / .55)", 2); skriv(a, 20 * q, t.h * 0.155, IS, 21 * q, "left", 700); skriv(b, 20 * q, t.h * 0.575, IS, 21 * q, "left", 700); };
    const stasjon = (x, y, s, kx, speil) => { const q = L.romstasjon(); lys(x, y, 90 * s, "110 160 255", 0.35); c.save(); c.translate(x, y); c.scale(speil ? -s * kx : s * kx, s); c.imageSmoothingQuality = "high"; c.drawImage(q.k, q.u[0], -q.u[3], q.u[1] - q.u[0], q.u[3] - q.u[2]); c.restore(); };
    const klokke = (x, y, r, del, tekst, k = "#fff") => { lys(x, y, r * 1.7, "120 190 255", 0.3); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "#0d1738"; c.fill(); c.strokeStyle = k; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; linje([[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9]], "#8c9ac6", 1.5); } const a = del * TAU - TAU / 4; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r * 0.74, -TAU / 4, a); c.fillStyle = k; c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1; linje([[x, y], [x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74]], k, 3); skriv(tekst, x, y + r + 15 * f(), k, 16 * f()); };
    const pakke = (x, y, igjen) => { const q = f(), k = igjen > 0 ? "120 255 170" : "255 90 80"; lys(x, y, 40 * q, k, 0.8); boks(x - 11 * q, y - 10 * q, 22 * q, 20 * q, 4, igjen > 0 ? "#eafff2" : "#7a6a6a", KANT, 2); linje([[x - 5 * q, y], [x + 5 * q, y]], "#e23b3b", 4 * q); linje([[x, y - 5 * q], [x, y + 5 * q]], "#e23b3b", 4 * q); };
    const myon = (x, y, kx) => { lys(x, y, 46 * f(), "190 140 255", 1); c.save(); c.translate(x, y); c.scale(kx, 1); c.beginPath(); c.arc(0, 0, 13 * f(), 0, TAU); c.fillStyle = "#e6d2ff"; c.fill(); c.strokeStyle = KANT; c.lineWidth = 2; c.stroke(); c.restore(); skriv("μ", x, y, "#4a2a8a", 16 * f()); };
    const reise = {
      himmel: true,
      alt(s) {
        const { bane } = hent(), q = bane.tall, m = s.m, k = f(), W = B(), H = t.h, u = m.u, g = m.beta ? gam(m.beta) : 1, a = W * 0.12, b = W * 0.88, e1 = q.myon ? " μs" : " min", y1 = H * 0.33, y2 = H * 0.8, x = a + (b - a) * (0.05 + 0.9 * u), skala = q.myon ? 60 : 60, igjen = m.om ? 1 - (u * m.om) / q.tau : 1;
        delt(q.myon ? "Sett fra bakken" : "Sett fra stasjonene", q.myon ? "Sett fra myonet" : "Sett fra skipet"); fartsstjerner(H * 0.54, H, 5, m.beta && s.status === "flyr" ? 0.8 : 0.02);
        const ender = (y, x0, x1, kx) => { if (q.myon) { for (const [xx, tekst, farge2] of [[x0, "Høyt i atmosfæren", "160 200 255"], [x1, "Bakken", "150 220 140"]]) { lys(xx, y, 90 * k, farge2, 0.35); linje([[xx, y - 74 * k], [xx, y + 74 * k]], `rgb(${farge2})`, 6 * k * kx + 2); skriv(tekst, xx, y - 92 * k, `rgb(${farge2})`, 16 * k); } } else { stasjon(x0, y, 1.05 * k, kx, true); stasjon(x1, y, 1.05 * k, kx); } };
        ender(y1, a, b, 1); for (const [i, p] of bane.krystaller.entries()) if (!s.krystaller[i]) krystall(a + (b - a) * (0.05 + 0.9 * p[0] / 100), y1, k); if (q.myon) myon(x, y1, 1 / g); else { skipPx(x, y1, 8.5 * k, 90, false, 1 / g); pakke(x, y1 + 62 * k, igjen); }
        maal(a + (b - a) * 0.05, y1 + 92 * k, a + (b - a) * 0.95, y1 + 92 * k); skriv(`${komma(q.D, 1)} ${q.myon ? "km" : "lysminutter"}`, (a + b) / 2, y1 + 108 * k, GUL, 17 * k); if (m.beta) { pil(x + 48 * k, y1, 74 * k, 0, GR, 4 * k); }
        for (const xx of [a - 52 * k, b + 52 * k]) klokke(xx, y1 - 112 * k, 24 * k, ((u * (m.T || 0)) / skala) % 1, komma(u * (m.T || 0), 1) + e1); klokke(x, y1 - 92 * k, 24 * k, ((u * (m.om || 0)) / skala) % 1, komma(u * (m.om || 0), 1) + e1, igjen > 0 ? GR : "#ff9b8a");
        // Fra skipet er det stasjonene som kommer, og avstanden mellom dem er kortere
        const l = ((b - a) * 0.9) / g, sx = W * 0.22, x0 = sx - u * l, x1 = x0 + l; ender(y2, x0 - 40 * k / g, x1 + 40 * k / g, 1 / g); if (q.myon) myon(sx, y2, 1); else { skipPx(sx, y2, 8.5 * k, 90, false); pakke(sx, y2 + 62 * k, igjen); }
        if (m.beta) { maal(x0, y2 + 92 * k, x1, y2 + 92 * k); skriv(`${komma(q.D / g, 1)} ${q.myon ? "km" : "lysminutter"}`, (x0 + x1) / 2, y2 + 108 * k, GUL, 17 * k); if (u < 0.9) pil(x1 - 50 * k, y2 - 60 * k, -80 * k, 0, GR, 4 * k); } klokke(sx, y2 - 92 * k, 24 * k, ((u * (m.om || 0)) / skala) % 1, komma(u * (m.om || 0), 1) + e1, igjen > 0 ? GR : "#ff9b8a");
      },
    };
    const lang = (x, y, l, h, vei) => { c.save(); c.translate(x + l / 2, y); if (vei < 0) c.scale(-1, 1); const a = -l / 2; c.fillStyle = grad(a, 0, a - h * 1.6, 0, "rgb(200 235 255 / .9)", "rgb(80 140 255 / 0)"); flate([[a, -h * 0.3], [a - h * 1.6, 0], [a, h * 0.3]], c.fillStyle); c.fillStyle = grad(0, -h / 2, 0, h / 2, "#f6f8ff", "#a4b0d2", "#3f4a72"); c.beginPath(); c.moveTo(a, -h * 0.42); c.lineTo(a + l * 0.82, -h * 0.42); c.quadraticCurveTo(a + l * 0.96, -h * 0.3, a + l, 0); c.quadraticCurveTo(a + l * 0.96, h * 0.3, a + l * 0.82, h * 0.42); c.lineTo(a, h * 0.42); c.closePath(); c.fill(); c.strokeStyle = KANT; c.lineWidth = 3; c.stroke(); c.fillStyle = "#ff8a3d"; c.fillRect(a + l * 0.02, h * 0.08, l * 0.82, h * 0.1); for (let i = 0; i < 9; i++) { c.fillStyle = "#39a9e8"; c.beginPath(); c.ellipse(a + l * (0.1 + 0.085 * i), -h * 0.12, l * 0.016, h * 0.085, 0, 0, TAU); c.fill(); } c.restore(); };
    const tunnel = (x, y, b, h, p1, p2) => { const w = h * 0.26; boks(x, y - h / 2 - w, b, w, 5, grad(0, y - h / 2 - w, 0, y - h / 2, "#aab6d8", "#46507c"), KANT, 2); boks(x, y + h / 2, b, w, 5, grad(0, y + h / 2, 0, y + h / 2 + w, "#8c97bd", "#2f3862"), KANT, 2); c.fillStyle = "rgb(110 150 255 / .12)"; c.fillRect(x, y - h / 2, b, h); for (let i = 1; i < 6; i++) lys(x + (b * i) / 6, y - h / 2, 22, "255 226 154", 0.8); for (const [q, a] of [[x, p1], [x + b, p2]]) { const l = Math.max(4, (h / 2) * a); striper(q - 7, y - h / 2, 14, l, 6); striper(q - 7, y + h / 2 - l, 14, l, 6); lys(q, y - h / 2 - w - 12, 20, a > 0.9 ? "255 90 80" : "90 255 150", 1); } };
    const sluse = {
      himmel: true,
      alt(s) {
        const { bane } = hent(), q = bane.tall, m = s.m, k = f(), W = B(), H = t.h, g = m.g || 1, beta = m.beta || 0, u1 = Math.min(1, m.u), u2 = Math.max(0, m.u - 1), y1 = H * 0.33, y2 = H * 0.78, h = 64 * k, px = (W * 0.42) / q.L, midt = W / 2, vei = q.vei, inne = m.u > 1, lukk = (d) => Math.max(0, Math.min(1, 1.6 - Math.abs(d) / 0.022));
        delt("Sett fra slusa", "Sett fra skipet"); fartsstjerner(H * 0.54, H, 25, inne && s.status === "flyr" ? 0.8 : 0.02, vei);
        // Sett fra slusa: Skipet er kortere, og begge portene lukkes samtidig midt i turen
        const l1 = (q.L / g) * px, S1 = q.S * px, x1 = midt + vei * (u1 - 0.5) * W * 1.15, stopp = m.g && !m.plass && m.u >= 0.5, p = m.g ? lukk(u1 - 0.5) : 0; lang(x1 - l1 / 2, y1, l1, h, vei); tunnel(midt - S1 / 2, y1, S1, h * 1.5, p, p); if (stopp) for (const d of [-1, 1]) lys(midt + d * S1 / 2, y1, 70 * k, "255 80 60", 1);
        if (!m.g) { skriv("Venstre port", midt - S1 / 2, y1 - h * 1.5, "#cfd8f3", 15 * k); skriv("Høyre port", midt + S1 / 2, y1 - h * 1.5, "#cfd8f3", 15 * k); }
        maal(midt - S1 / 2, y1 + h * 1.4, midt + S1 / 2, y1 + h * 1.4); skriv(`Slusa: ${q.S} m`, midt, y1 + h * 1.4 + 17 * k, GUL, 17 * k); if (m.g && !inne) { maal(x1 - l1 / 2, y1 - h * 1.35, x1 + l1 / 2, y1 - h * 1.35, GR); skriv(`Skipet: ${komma(q.L / g, 0)} m`, Math.max(80, Math.min(W - 80, x1)), y1 - h * 1.35 - 15 * k, GR, 17 * k); }
        bane.krystaller.forEach(([x], i) => { if (s.krystaller[i]) return; if (i < 2) krystall(i ? midt + vei * W * 0.44 : midt - vei * W * 0.115, i ? y1 + h : y1, k); });
        // Sett fra skipet: Slusa kommer imot, og den fremste porten lukkes først
        const l2 = q.L * px, S2 = (q.S / g) * px, skift = ((g * beta * beta * q.S) / 2) * px, r = W * 0.62, sx = midt + vei * (0.5 - u2) * 2 * r, pf = m.g && inne ? Math.max(0, Math.min(1, 1.6 - Math.abs(vei * (sx - midt) - skift) / (r * 0.05))) : 0, pb = m.g && inne ? Math.max(0, Math.min(1, 1.6 - Math.abs(vei * (sx - midt) + skift) / (r * 0.05))) : 0;
        lang(midt - l2 / 2, y2, l2, h, vei); maal(midt - l2 / 2, y2 + h * 1.4, midt + l2 / 2, y2 + h * 1.4, GR); skriv(`Skipet: ${q.L} m`, midt, y2 + h * 1.4 + 17 * k, GR, 17 * k); if (inne) { tunnel(sx - S2 / 2, y2, S2, h * 1.5, vei > 0 ? pb : pf, vei > 0 ? pf : pb); if (Math.abs(sx - W / 2) < W / 2 + S2 / 2) skriv(`Slusa: ${komma(q.S / g, 0)} m`, Math.max(80, Math.min(W - 80, sx)), y2 - h * 1.35, GUL, 17 * k); if (!s.krystaller[2]) krystall(sx + vei * -0.2 * r * 0, y2 - h * 0, k * 0.9); } else skriv(m.g ? "Kommer etterpå" : "Slusa kommer imot når du har startet", midt, y2 - h, "#cfd8f3", 17 * k);
      },
    };
    // ---------- Egne brett: lyset og kjelken ----------
    const tillegg = {
      bak() {
        const l = hent().bane.tillegg.lys; if (!l) return; const a = X(l.x0), b = X(l.x1), st = 0.14 + 0.22 * Math.min(1, l.E / 5e5); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = grad(0, 0, 0, t.h, `rgb(255 214 120 / ${st})`, `rgb(255 214 120 / ${st * 0.55})`); c.fillRect(a, 0, b - a, t.h);
        for (let i = 0; i < 7; i++) { const u = (tilf(i + 80) + (rolig() ? 0 : t.tid * 0.006 * (1 + (i % 3)))) % 1; c.fillStyle = "rgb(255 224 150 / .07)"; c.fillRect(a + (b - a) * u * 0.92, 0, (b - a) * 0.08, t.h); } c.restore();
      },
      foran(s) {
        const { bane } = hent(), { lys: l, kjelke: K } = bane.tillegg;
        if (l) {   // bakken er lys der stjerna skinner på den
          const p = bane.terreng[0].filter(([x, y]) => x > l.x0 && x < l.x1 && y > -200).map(([x, y]) => [X(x), Y(y) + M(0.3)]); if (p.length > 1) { c.save(); c.globalCompositeOperation = "lighter"; linje(p, "rgb(255 220 140 / .5)", M(1)); c.restore(); }
          for (const x of [l.x0, l.x1]) linje([[X(x), 0], [X(x), Y(bane.terreng[0].reduce((q, r) => (Math.abs(r[0] - x) < Math.abs(q[0] - x) ? r : q))[1])]], "rgb(255 209 102 / .75)", 2, [10, 8]); skriv(`☀ ${l.E / 1000} kW/m²`, X((l.x0 + l.x1) / 2), 96 * f(), GUL, 16 * f());
        }
        if (!K) return; const r = K.r, kant = K.x1 + r * (K.flat - 6), ende = K.x1 + r * K.flat, y = K.y1; dekke([[K.x0 - r * 5, K.y0], [K.x0, K.y0], [K.x1, y], [kant, y]], "#f6fcff", "#8fd0ee");
        for (const [w, k] of [[1.1, KANT], [0.6, "#8c9ac6"]]) linje([[X(kant - r * 3), Y(y - 0.6)], [X(ende), Y(y - 0.6)]], k, M(w)); linje([[X(kant), Y(y - 5)], [X(ende - r * 1.5), Y(y - 1)]], "#8c9ac6", M(0.5)); linje([[X(ende), Y(y - 1)], [X(ende), Y(y + 1)]], OR, M(0.8));
        for (let d = 10; d < K.L - 1; d += 10) { const u = d / K.L, x = K.x1 + (K.x0 - K.x1) * u, h = y + (K.y0 - y) * u, a = K.a * RAD, nx = r * Math.sin(a), ny = Math.cos(a); linje([[X(x), Y(h)], [X(x + 2 * nx), Y(h + 2 * ny)]], "#ff6a4d", M(0.28)); if (K.L < 90 || d % 20 === 0) skriv(`${d} m`, X(x - 4.6 * nx), Y(h - 4.6 * ny), "#dfe9ff", 13 * f()); }
        const m = s.m; if (s.status === "krasj" && m.fase !== "fri") return; if (m.fase === "fri") { kjelke(ende - r * 6, y, 0); return; } const v = K.r * K.a * Math.max(0, Math.min(1, 0.5 - m.q / 6)); kjelke(s.x - 5.2 * Math.sin(v * RAD), s.y + 4 - 5.2 * Math.cos(v * RAD), v, r);
      },
      over(s) { if (hent().bane.tillegg.lys) skjold.over(s); },
    };
    return { heis, plattform, skjold, slipp, skyv, laas, hjul, loop, reise, sluse, tillegg };
  }
  window.DRAAPE_VERDENER_TEGNING = lag;
})();
