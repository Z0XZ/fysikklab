// Små figurer til oppgavegeneratoren (js/oppgaver/motor.js). Hver funksjon gir en SVG som tekst.
// Figurene tegnes med currentColor, så de følger lys og mørk modus på siden og blir svarte på utskrift.
(function () {
  "use strict";
  const r1 = (x) => Math.round(x * 10) / 10;
  const rad = (v) => (v * Math.PI) / 180;
  const FONT = 'font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="14" fill="currentColor"';

  function svg(b, h, innhold, tekst) {
    return `<svg class="opg-fig" viewBox="0 0 ${b} ${h}" width="${b}" height="${h}" role="img" aria-label="${tekst}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${innhold}</svg>`;
  }
  const tekst = (x, y, t, anker = "middle", ekstra = "") =>
    `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${anker}" dominant-baseline="middle" stroke="none" ${FONT} ${ekstra}>${t}</text>`;
  // Pil fra (x1, y1) til (x2, y2)
  function pil(x1, y1, x2, y2, tykk = 2.2) {
    const v = Math.atan2(y2 - y1, x2 - x1), l = 10, b = 5;
    const bx = x2 - l * Math.cos(v), by = y2 - l * Math.sin(v);
    const p = [[x2, y2], [bx + b * Math.sin(v), by - b * Math.cos(v)], [bx - b * Math.sin(v), by + b * Math.cos(v)]];
    return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(bx)}" y2="${r1(by)}" stroke-width="${tykk}"/>` +
      `<polygon points="${p.map((q) => q.map(r1).join(",")).join(" ")}" fill="currentColor" stroke="none"/>`;
  }
  const kloss = (b, h, etikett = "") =>
    `<rect x="${-b / 2}" y="${-h / 2}" width="${b}" height="${h}" rx="2" fill="currentColor" fill-opacity=".09"/>` + (etikett ? tekst(0, 1, etikett) : "");

  // Kloss på et skråplan med helningsvinkel vinkel (grader). pil: "opp" (en kraft F oppover langs planet) eller ingen.
  function skraaplan({ vinkel, pil: retning = "", etikett = "m" }) {
    const a = rad(Math.max(8, Math.min(55, vinkel)));
    const B = [300, 175], L = Math.min(250, 140 / Math.tan(a));
    const A = [B[0] - L, B[1]], C = [B[0] - L, B[1] - L * Math.tan(a)];
    const u = [Math.cos(a), Math.sin(a)], n = [Math.sin(a), -Math.cos(a)];
    const len = L / Math.cos(a), P = [C[0] + u[0] * 0.45 * len + n[0] * 16, C[1] + u[1] * 0.45 * len + n[1] * 16];
    let s = `<polygon points="${[A, B, C].map((q) => q.map(r1).join(",")).join(" ")}" fill="currentColor" fill-opacity=".04"/>`;
    s += `<line x1="10" y1="${B[1]}" x2="330" y2="${B[1]}" stroke-width="1"/>`;
    const r = 40, E = [B[0] - r * Math.cos(a), B[1] - r * Math.sin(a)];
    s += `<path d="M${B[0] - r} ${B[1]} A${r} ${r} 0 0 1 ${r1(E[0])} ${r1(E[1])}" stroke-width="1.2"/>`;
    s += tekst(B[0] - (r + 16) * Math.cos(a / 2), B[1] - (r + 16) * Math.sin(a / 2), `${vinkel}°`);
    s += `<g transform="translate(${r1(P[0])} ${r1(P[1])}) rotate(${r1((a * 180) / Math.PI)})">${kloss(52, 32)}</g>`;
    s += tekst(P[0], P[1] + 1, etikett, "middle", 'font-style="italic"');
    if (retning === "opp") {
      const s0 = [P[0] - u[0] * 30, P[1] - u[1] * 30], s1 = [P[0] - u[0] * 85, P[1] - u[1] * 85];
      s += pil(s0[0], s0[1], s1[0], s1[1]);
      s += tekst(s1[0] + n[0] * 14, s1[1] + n[1] * 14 - 4, "F", "middle", 'font-style="italic"');
    }
    return svg(340, 200, s, `Kloss på et skråplan med helningsvinkel ${vinkel} grader`);
  }

  // Kloss på et vannrett underlag som trekkes med en snor. vinkel er vinkelen mellom snora og underlaget.
  function trekk({ vinkel = 0, etikett = "m", skyv = false }) {
    const a = rad(vinkel);
    let s = `<line x1="20" y1="150" x2="330" y2="150" stroke-width="1.2"/>`;
    for (let x = 30; x < 330; x += 16) s += `<line x1="${x}" y1="150" x2="${x - 8}" y2="158" stroke-width=".8"/>`;
    if (skyv) {
      // Kraften skyver skrått nedover mot klossen fra venstre
      s += `<g transform="translate(200 128)">${kloss(84, 44)}</g>` + tekst(200, 129, etikett, "middle", 'font-style="italic"');
      const x1 = 158, y1 = 112, l = 115, x0 = x1 - l * Math.cos(a), y0 = y1 - l * Math.sin(a);
      s += pil(x0, y0, x1, y1);
      s += tekst(x0 - 6, y0 - 8, "F", "end", 'font-style="italic"');
      s += `<line x1="${x1}" y1="${y1}" x2="${x1 - 95}" y2="${y1}" stroke-width="1" stroke-dasharray="4 4"/>`;
      const r = 48, E = [x1 - r * Math.cos(a), y1 - r * Math.sin(a)];
      s += `<path d="M${x1 - r} ${y1} A${r} ${r} 0 0 1 ${r1(E[0])} ${r1(E[1])}" stroke-width="1.2"/>`;
      s += tekst(x1 - (r + 18) * Math.cos(a / 2), y1 - (r + 18) * Math.sin(a / 2), `${vinkel}°`);
      return svg(340, 175, s, `Kloss som skyves med en kraft som danner ${vinkel} grader med underlaget, skrått nedover`);
    }
    s += `<g transform="translate(120 128)">${kloss(84, 44)}</g>` + tekst(120, 129, etikett, "middle", 'font-style="italic"');
    const x0 = 162, y0 = 128, l = 120, x1 = x0 + l * Math.cos(a), y1 = y0 - l * Math.sin(a);
    s += pil(x0, y0, x1, y1);
    s += tekst(x1 + 10 * Math.cos(a) + 4, y1 - 10 * Math.sin(a) - 6, "F", "start", 'font-style="italic"');
    if (vinkel > 0) {
      s += `<line x1="${x0}" y1="${y0}" x2="${x0 + 95}" y2="${y0}" stroke-width="1" stroke-dasharray="4 4"/>`;
      const r = 48, E = [x0 + r * Math.cos(a), y0 - r * Math.sin(a)];
      s += `<path d="M${x0 + r} ${y0} A${r} ${r} 0 0 0 ${r1(E[0])} ${r1(E[1])}" stroke-width="1.2"/>`;
      s += tekst(x0 + (r + 18) * Math.cos(a / 2), y0 - (r + 18) * Math.sin(a / 2), `${vinkel}°`);
    }
    return svg(340, 175, s, vinkel > 0 ? `Kloss som trekkes med en snor som danner ${vinkel} grader med underlaget` : "Kloss som trekkes vannrett");
  }

  // Kloss på et bord, med en snor over en trinse til et lodd som henger fritt
  function trinse({ m1 = "m₁", m2 = "m₂" } = {}) {
    let s = `<rect x="20" y="92" width="225" height="10" fill="currentColor" fill-opacity=".09"/>`;
    s += `<line x1="40" y1="102" x2="40" y2="190"/><line x1="225" y1="102" x2="225" y2="190"/>`;
    s += `<g transform="translate(110 72)">${kloss(70, 40)}</g>` + tekst(110, 73, m1, "middle", 'font-style="italic"');
    s += `<line x1="245" y1="97" x2="262" y2="80" stroke-width="1.4"/>`;
    s += `<circle cx="262" cy="80" r="14" fill="currentColor" fill-opacity=".06"/><circle cx="262" cy="80" r="2" fill="currentColor"/>`;
    s += `<line x1="145" y1="66" x2="262" y2="66" stroke-width="1.4"/><line x1="276" y1="80" x2="276" y2="140" stroke-width="1.4"/>`;
    s += `<g transform="translate(276 158)">${kloss(36, 36)}</g>` + tekst(276, 159, m2, "middle", 'font-style="italic"');
    return svg(320, 200, s, "Kloss på et bord med en snor over en trinse til et lodd som henger fritt");
  }

  // Bane der en vogn eller kule starter i høyden h1 og passerer et punkt i høyden h2 (h2 = 0 er bunnen)
  function bakke({ h1, h2, e1 = "h₁", e2 = "h₂" }) {
    const maks = Math.max(h1, h2), y = (h) => 175 - (h / maks) * 135;
    const Y1 = y(h1), Y2 = y(h2);
    let s = `<line x1="10" y1="175" x2="330" y2="175" stroke-width="1"/>`;
    s += `<path d="M40 ${r1(Y1)} C 95 ${r1(Y1)}, 105 172, 160 172 S 250 ${r1(Y2)}, 290 ${r1(Y2)}" stroke-width="2"/>`;
    s += `<circle cx="40" cy="${r1(Y1 - 9)}" r="8" fill="currentColor" fill-opacity=".25"/>`;
    s += `<line x1="22" y1="175" x2="22" y2="${r1(Y1)}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst(14, (175 + Y1) / 2, e1, "end", 'font-style="italic"');
    if (h2 > 0) {
      s += `<circle cx="290" cy="${r1(Y2)}" r="3" fill="currentColor"/>`;
      s += `<line x1="306" y1="175" x2="306" y2="${r1(Y2)}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst(314, (175 + Y2) / 2, e2, "start", 'font-style="italic"');
    }
    return svg(340, 190, s, "Bane med startpunkt i en høyde og et punkt lenger fram");
  }

  // To lodd som henger i hver sin ende av en snor over en trinse (Atwoods maskin)
  function atwood({ m1 = "m₁", m2 = "m₂" } = {}) {
    let s = `<line x1="110" y1="12" x2="190" y2="12" stroke-width="2.5"/><line x1="150" y1="12" x2="150" y2="36" stroke-width="1.4"/>`;
    s += `<circle cx="150" cy="50" r="22" fill="currentColor" fill-opacity=".06"/><circle cx="150" cy="50" r="2.5" fill="currentColor"/>`;
    s += `<line x1="128" y1="50" x2="128" y2="150" stroke-width="1.4"/><line x1="172" y1="50" x2="172" y2="110" stroke-width="1.4"/>`;
    s += `<g transform="translate(128 170)">${kloss(42, 40)}</g>` + tekst(128, 171, m1, "middle", 'font-style="italic"');
    s += `<g transform="translate(172 126)">${kloss(34, 32)}</g>` + tekst(172, 127, m2, "middle", 'font-style="italic"');
    return svg(300, 200, s, "To lodd som henger i hver sin ende av en snor over en trinse");
  }

  // Graf med rutenett, for eksempel en v,t-graf. punkter: [[x, y], ...]. Verdiene bør ligge på rutenettet.
  function graf({ punkter, xMaks, yMaks, xSteg = 1, ySteg = 1, xEtikett = "t / s", yEtikett = "v / (m/s)", tekst: aria = "Graf" }) {
    const X0 = 56, Y0 = 200, B = 300, H = 170;
    const px = (x) => X0 + (x / xMaks) * B, py = (y) => Y0 - (y / yMaks) * H;
    let s = "";
    const hvertX = Math.ceil(xMaks / xSteg / 12), hvertY = Math.ceil(yMaks / ySteg / 10);
    for (let i = 1; i * xSteg <= xMaks + 1e-9; i++) {
      const x = px(i * xSteg);
      s += `<line x1="${r1(x)}" y1="${Y0}" x2="${r1(x)}" y2="${Y0 - H}" stroke-width=".6" stroke-opacity=".3"/>`;
      if (i % hvertX === 0) s += tekst(x, Y0 + 13, String(i * xSteg).replace(".", ","), "middle", 'font-size="11"');
    }
    for (let i = 1; i * ySteg <= yMaks + 1e-9; i++) {
      const y = py(i * ySteg);
      s += `<line x1="${X0}" y1="${r1(y)}" x2="${X0 + B}" y2="${r1(y)}" stroke-width=".6" stroke-opacity=".3"/>`;
      if (i % hvertY === 0) s += tekst(X0 - 6, y, String(i * ySteg).replace(".", ","), "end", 'font-size="11"');
    }
    s += tekst(X0 - 6, Y0 + 11, "0", "end", 'font-size="11"');
    s += pil(X0, Y0, X0 + B + 16, Y0, 1.4) + pil(X0, Y0, X0, Y0 - H - 16, 1.4);
    s += tekst(X0 + B + 14, Y0 - 12, xEtikett, "end", 'font-size="12"') + tekst(X0 + 8, Y0 - H - 14, yEtikett, "start", 'font-size="12"');
    s += `<polyline points="${punkter.map(([x, y]) => `${r1(px(x))},${r1(py(y))}`).join(" ")}" stroke-width="2.6"/>`;
    return svg(380, 222, s, aria);
  }

  // ---------- Elektriske kretser ----------
  const ledning = (x1, y1, x2, y2) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`;
  // Resistor (rektangel) med midtpunkt (x, y), liggende eller stående, og etikett
  function motstand(x, y, liggende, etikett, side = "") {
    const b = liggende ? 44 : 16, h = liggende ? 16 : 44;
    let s = `<rect x="${r1(x - b / 2)}" y="${r1(y - h / 2)}" width="${b}" height="${h}" fill="currentColor" fill-opacity=".06"/>`;
    if (etikett) s += liggende ? tekst(x, y - 20, etikett) : side === "v" ? tekst(x - 14, y, etikett, "end") : tekst(x + 14, y, etikett, "start");
    return s;
  }
  // Spenningskilde på en loddrett ledning ved (x, y). Den lange streken er plusspolen (øverst).
  function kilde(x, y, etikett) {
    return `<line x1="${x - 15}" y1="${y - 5}" x2="${x + 15}" y2="${y - 5}" stroke-width="2"/>` +
      `<line x1="${x - 8}" y1="${y + 5}" x2="${x + 8}" y2="${y + 5}" stroke-width="4.5"/>` + tekst(x - 22, y, etikett, "end");
  }
  // Loddrett ledning fra y1 til y2 med noe (en resistor eller en kilde) midt på, som tar opp hull piksler
  const loddrettMed = (x, y1, y2, ym, hull) => ledning(x, y1, x, ym - hull / 2) + ledning(x, ym + hull / 2, x, y2);

  // type: "serie" (to eller tre resistorer), "parallell" (to eller tre greiner), "blandet" (R₁ i serie med R₂ ∥ R₃)
  // eller "indre" (kilde med indre resistans Rᵢ og en ytre resistor R). Verdiene står i oppgaveteksten.
  function krets({ type, n = 2 }) {
    const R = ["R₁", "R₂", "R₃"], ems = "ε";
    let s = "", b, aria;
    const Y1 = 30, Y2 = 170, XK = 50, YK = (Y1 + Y2) / 2;
    const prikk = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="currentColor"/>`;
    if (type === "serie") {
      const xs = [125, 205], XH = 275;
      s += loddrettMed(XK, Y1, Y2, YK, 10) + kilde(XK, YK, ems);
      s += ledning(XK, Y1, xs[0] - 22, Y1) + motstand(xs[0], Y1, true, R[0]) + ledning(xs[0] + 22, Y1, xs[1] - 22, Y1) + motstand(xs[1], Y1, true, R[1]) + ledning(xs[1] + 22, Y1, XH, Y1);
      s += n > 2 ? loddrettMed(XH, Y1, Y2, YK, 44) + motstand(XH, YK, false, R[2]) : ledning(XH, Y1, XH, Y2);
      s += ledning(XH, Y2, XK, Y2);
      b = n > 2 ? 315 : 295;
      aria = `Seriekobling av ${n} resistorer med en spenningskilde`;
    } else if (type === "parallell") {
      const xs = n > 2 ? [135, 205, 275] : [145, 235];
      b = xs[xs.length - 1] + 40;
      s += loddrettMed(XK, Y1, Y2, YK, 10) + kilde(XK, YK, ems);
      s += ledning(XK, Y1, xs[xs.length - 1], Y1) + ledning(XK, Y2, xs[xs.length - 1], Y2);
      xs.forEach((x, i) => { s += loddrettMed(x, Y1, Y2, YK, 44) + motstand(x, YK, false, R[i]); });
      xs.slice(0, -1).forEach((x) => { s += prikk(x, Y1) + prikk(x, Y2); });
      aria = `Parallellkobling av ${n} resistorer med en spenningskilde`;
    } else if (type === "blandet") {
      const x1 = 125, xs = [205, 275];
      b = 315;
      s += loddrettMed(XK, Y1, Y2, YK, 10) + kilde(XK, YK, ems);
      s += ledning(XK, Y1, x1 - 22, Y1) + motstand(x1, Y1, true, R[0]) + ledning(x1 + 22, Y1, xs[1], Y1) + ledning(XK, Y2, xs[1], Y2);
      xs.forEach((x, i) => { s += loddrettMed(x, Y1, Y2, YK, 44) + motstand(x, YK, false, R[i + 1]); });
      s += prikk(xs[0], Y1) + prikk(xs[0], Y2);
      aria = "Krets der R₁ er koblet i serie med R₂ og R₃, som er koblet i parallell";
    } else {
      // Kilde med indre resistans (inne i en stiplet boks) og en ytre resistor
      const XB = 80, yk = 72, yr = 124, XH = 220;
      s += `<rect x="20" y="46" width="90" height="108" rx="6" stroke-width="1" stroke-dasharray="5 4"/>`;
      s += ledning(XB, Y1, XB, yk - 5) + kilde(XB, yk, ems) + ledning(XB, yk + 5, XB, yr - 22) + motstand(XB, yr, false, "Rᵢ", "v") + ledning(XB, yr + 22, XB, Y2);
      s += ledning(XB, Y1, XH, Y1) + loddrettMed(XH, Y1, Y2, YK, 44) + motstand(XH, YK, false, "R") + ledning(XH, Y2, XB, Y2);
      s += tekst(26, 58, "batteri", "start", 'font-size="11"');
      b = 255;
      aria = "Spenningskilde med indre resistans koblet til en ytre resistor";
    }
    return svg(b, 190, s, aria);
  }

  window.OPPG_FIGUR = { skraaplan, trekk, trinse, bakke, atwood, graf, krets };
})();
