// Små figurer til oppgavegeneratoren (js/oppgaver/motor.js). Hver funksjon gir en SVG som tekst.
// Omriss, piler og tekst tegnes med currentColor, så de følger lys og mørk modus på siden og blir svarte på utskrift.
// Flatene har faste farger etter hva de viser: fyll("kloss"), fyll("bakke") og så videre. Fargene er lyse, så teksten
// oppå kan leses, og omrisset gjør at figurene også virker i svart-hvitt. Mørk modus har egne farger i css/style.css (--fig-…).
(function () {
  "use strict";
  const r1 = (x) => Math.round(x * 10) / 10;
  const rad = (v) => (v * Math.PI) / 180;
  const FONT = 'font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif" font-size="14" fill="currentColor"';

  const FARGE = {
    kloss: "#f6b27e", kule: "#f7cf5e", hode: "#f3d3b8", vogn: "#a8cbee", vogn2: "#7fa9d6", bakke: "#dbe7c6", bord: "#e6cda6",
    planet: "#a5d1bd", maane: "#d5d8de", vann: "#b7dcf3", metall: "#aeb9c6", metall2: "#e3e8ee", pluss: "#f5a39a", minus: "#9fc6f2",
    nord: "#f0857b", syd: "#8fbcee", felt: "#d9e9fb", felt2: "#eef5fd", areal: "#bcd6f5", kurve: "#1d5fae", motstand: "#fbe6a8",
  };
  const fyll = (navn) => `fill="var(--fig-${navn}, ${FARGE[navn]})"`;
  const strek = (navn) => `stroke="var(--fig-${navn}, ${FARGE[navn]})"`;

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
    `<rect x="${-b / 2}" y="${-h / 2}" width="${b}" height="${h}" rx="2" ${fyll("kloss")}/>` + (etikett ? tekst(0, 1, etikett) : "");

  // Kloss på et skråplan med helningsvinkel vinkel (grader). pil: "opp" (en kraft F oppover langs planet) eller ingen.
  function skraaplan({ vinkel, pil: retning = "", etikett = "m" }) {
    const a = rad(Math.max(8, Math.min(55, vinkel)));
    const B = [300, 175], L = Math.min(250, 140 / Math.tan(a));
    const A = [B[0] - L, B[1]], C = [B[0] - L, B[1] - L * Math.tan(a)];
    const u = [Math.cos(a), Math.sin(a)], n = [Math.sin(a), -Math.cos(a)];
    const len = L / Math.cos(a), P = [C[0] + u[0] * 0.45 * len + n[0] * 16, C[1] + u[1] * 0.45 * len + n[1] * 16];
    let s = `<polygon points="${[A, B, C].map((q) => q.map(r1).join(",")).join(" ")}" ${fyll("bakke")}/>`;
    s += `<line x1="10" y1="${B[1]}" x2="330" y2="${B[1]}" stroke-width="1"/>`;
    const r = 40, E = [B[0] - r * Math.cos(a), B[1] - r * Math.sin(a)];
    s += `<path d="M${B[0] - r} ${B[1]} A${r} ${r} 0 0 1 ${r1(E[0])} ${r1(E[1])}" stroke-width="1.2"/>`;
    s += tekst(B[0] - (r + 16) * Math.cos(a / 2), B[1] - (r + 16) * Math.sin(a / 2), `${vinkel}°`);
    s += `<g transform="translate(${r1(P[0])} ${r1(P[1])}) rotate(${r1((a * 180) / Math.PI)})">${kloss(52, 32)}</g>`;
    s += tekst(P[0], P[1] + 1, etikett, "middle", 'font-style="italic"');
    if (retning === "vannrett") {
      // Vannrett kraft som holder klossen, fra høyre mot klossen
      s += pil(P[0] + 95, P[1], P[0] + 34, P[1]);
      s += tekst(P[0] + 100, P[1] - 12, "F", "middle", 'font-style="italic"');
    }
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
    let s = `<rect x="20" y="92" width="225" height="10" ${fyll("bord")}/>`;
    s += `<line x1="40" y1="102" x2="40" y2="190"/><line x1="225" y1="102" x2="225" y2="190"/>`;
    s += `<g transform="translate(110 72)">${kloss(70, 40)}</g>` + tekst(110, 73, m1, "middle", 'font-style="italic"');
    s += `<line x1="245" y1="97" x2="262" y2="80" stroke-width="1.4"/>`;
    s += `<circle cx="262" cy="80" r="14" ${fyll("metall2")}/><circle cx="262" cy="80" r="2" fill="currentColor"/>`;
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
    s += `<circle cx="40" cy="${r1(Y1 - 9)}" r="8" ${fyll("kule")}/>`;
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
    s += `<circle cx="150" cy="50" r="22" ${fyll("metall2")}/><circle cx="150" cy="50" r="2.5" fill="currentColor"/>`;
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
    s += `<polyline points="${punkter.map(([x, y]) => `${r1(px(x))},${r1(py(y))}`).join(" ")}" ${strek("kurve")} stroke-width="2.6"/>`;
    return svg(380, 222, s, aria);
  }

  // ---------- Elektriske kretser ----------
  const ledning = (x1, y1, x2, y2) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`;
  // Resistor (rektangel) med midtpunkt (x, y), liggende eller stående, og etikett
  function motstand(x, y, liggende, etikett, side = "") {
    const b = liggende ? 44 : 16, h = liggende ? 16 : 44;
    let s = `<rect x="${r1(x - b / 2)}" y="${r1(y - h / 2)}" width="${b}" height="${h}" ${fyll("motstand")}/>`;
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


  // ---------- Fysikk 2: kast, snorer og sirkelbevegelse ----------
  // Bue rundt (cx, cy) fra vinkel v1 til v2 (radianer, skjermretning med y nedover, v2 > v1)
  const bue = (cx, cy, r, v1, v2) =>
    `<path d="M${r1(cx + r * Math.cos(v1))} ${r1(cy + r * Math.sin(v1))} A${r} ${r} 0 0 1 ${r1(cx + r * Math.cos(v2))} ${r1(cy + r * Math.sin(v2))}" stroke-width="1.2"/>`;
  const stiplet = (x1, y1, x2, y2) => `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke-width="1" stroke-dasharray="4 4"/>`;
  const tak = (x1, x2, y) => {
    let s = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke-width="2"/>`;
    for (let x = x1 + 6; x < x2; x += 12) s += `<line x1="${x}" y1="${y}" x2="${x + 8}" y2="${y - 8}" stroke-width=".8"/>`;
    return s;
  };
  const kule = (x, y, r = 9, ekstra = "") => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" ${fyll("kule")} ${ekstra}/>`;

  // Lodd som henger i to snorer festet i taket. a og b er vinklene mellom snorene og taket (grader).
  function snorer({ a, b, etikett = "m" }) {
    const A = rad(a), B = rad(b), cot = (v) => 1 / Math.tan(v);
    const d = Math.min(110, 250 / (cot(A) + cot(B))), W = d * (cot(A) + cot(B));
    const x1 = 180 - W / 2, x2 = 180 + W / 2, Y = 24, K = [x1 + d * cot(A), Y + d];
    let s = tak(30, 330, Y);
    s += `<line x1="${r1(x1)}" y1="${Y}" x2="${r1(K[0])}" y2="${r1(K[1])}"/><line x1="${r1(x2)}" y1="${Y}" x2="${r1(K[0])}" y2="${r1(K[1])}"/>`;
    s += `<line x1="${r1(K[0])}" y1="${r1(K[1])}" x2="${r1(K[0])}" y2="${r1(K[1] + 30)}"/>`;
    s += `<g transform="translate(${r1(K[0])} ${r1(K[1] + 48)})">${kloss(40, 36)}</g>` + tekst(K[0], K[1] + 49, etikett, "middle", 'font-style="italic"');
    // Etiketten står inne i vinkelen, men aldri oppi taket
    const ety = (v) => Y + Math.max(12, 50 * Math.sin(v / 2));
    s += bue(x1, Y, 34, 0, A) + tekst(x1 + 50 * Math.cos(A / 2) + 6, ety(A), `${a}°`);
    s += bue(x2, Y, 34, Math.PI - B, Math.PI) + tekst(x2 - 50 * Math.cos(B / 2) - 6, ety(B), `${b}°`);
    return svg(360, r1(K[1] + 80), s, `Lodd som henger i to snorer. Snorene danner ${a} og ${b} grader med taket`);
  }

  // Kast med startvinkel vinkel (grader) fra bakken (h = false) eller fra en høyde (h = true)
  function kast({ vinkel = 0, h = false }) {
    const a = rad(vinkel), hn = h ? 0.6 : 0, sa = Math.sin(a), ca = Math.cos(a);
    const tl = sa + Math.sqrt(sa * sa + 2 * hn), xl = ca * tl, ymaks = hn + (sa * sa) / 2;
    const sk = Math.min(265 / xl, 140 / ymaks), X0 = 62, Y0 = 185;
    const P = (t) => [X0 + sk * ca * t, Y0 - sk * (hn + sa * t - t * t / 2)];
    let s = `<line x1="10" y1="${Y0}" x2="340" y2="${Y0}" stroke-width="1.2"/>`;
    const start = P(0);
    if (h) {
      s += `<rect x="36" y="${r1(start[1])}" width="${X0 - 36}" height="${r1(Y0 - start[1])}" ${fyll("bord")}/>`;
      s += `<line x1="24" y1="${r1(start[1])}" x2="24" y2="${Y0}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst(18, (start[1] + Y0) / 2, "h", "end", 'font-style="italic"');
    }
    const pk = []; for (let i = 0; i <= 40; i++) pk.push(P((tl * i) / 40));
    s += `<polyline points="${pk.map((q) => q.map(r1).join(",")).join(" ")}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
    s += kule(start[0], start[1] - 7, 7);
    const L = 62, E = [start[0] + L * ca, start[1] - 7 - L * sa];
    s += pil(start[0], start[1] - 7, E[0], E[1]) + tekst(E[0] + 8, E[1] - 8, "v₀", "start", 'font-style="italic"');
    if (vinkel > 0) {
      s += stiplet(start[0], start[1] - 7, start[0] + 70, start[1] - 7);
      s += `<path d="M${r1(start[0] + 40)} ${r1(start[1] - 7)} A40 40 0 0 0 ${r1(start[0] + 40 * ca)} ${r1(start[1] - 7 - 40 * sa)}" stroke-width="1.2"/>`;
      s += tekst(start[0] + 58 * Math.cos(a / 2) + 6, start[1] - 7 - 58 * Math.sin(a / 2) + 2, `${vinkel}°`, "start");
    }
    return svg(350, 200, s, vinkel > 0 ? `Skrått kast med startvinkel ${vinkel} grader${h ? " fra en høyde h" : ""}` : "Vannrett kast fra en høyde h");
  }

  // Loddrett sirkel: type "bane" (vogn i en loop), "snor" (kule i en snor) eller "botte" (bøtte i en snor)
  function loop({ type = "bane" }) {
    const C = [175, 100], R = 70;
    let s = "";
    if (type === "bane") {
      s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" stroke-width="2.2"/><line x1="15" y1="${C[1] + R}" x2="335" y2="${C[1] + R}" stroke-width="2.2"/>`;
      s += `<rect x="${C[0] - 16}" y="${C[1] - R + 3}" width="32" height="16" rx="3" ${fyll("vogn")}/>`;
    } else {
      s += `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" stroke-width="1" stroke-dasharray="4 4"/><circle cx="${C[0]}" cy="${C[1]}" r="3" fill="currentColor"/>`;
      s += `<line x1="${C[0]}" y1="${C[1]}" x2="${C[0]}" y2="${C[1] - R + 8}" stroke-width="1.4"/>`;
      s += type === "botte" ? `<path d="M${C[0] - 13} ${C[1] - R + 8} L${C[0] + 13} ${C[1] - R + 8} L${C[0] + 9} ${C[1] - R - 12} L${C[0] - 9} ${C[1] - R - 12} Z" ${fyll("vann")}/>` : kule(C[0], C[1] - R);
    }
    s += `<line x1="${C[0]}" y1="${C[1]}" x2="${C[0] + R}" y2="${C[1]}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst(C[0] + R / 2, C[1] - 10, "r", "middle", 'font-style="italic"');
    const aria = { bane: "Vogn på toppen av en loop med radius r", snor: "Kule som svinges i en loddrett sirkel i en snor med lengde r", botte: "Bøtte som svinges i en loddrett sirkel med radius r" }[type];
    return svg(350, 195, s, aria);
  }

  // Bil på toppen av en bakketopp formet som en sirkelbue
  function bakketopp() {
    let s = `<path d="M15 110 A260 260 0 0 1 335 110" stroke-width="2.2"/>`;
    s += `<rect x="153" y="31" width="44" height="16" rx="4" ${fyll("vogn")}/><circle cx="163" cy="49" r="5" fill="currentColor"/><circle cx="187" cy="49" r="5" fill="currentColor"/>`;
    s += stiplet(175, 60, 175, 125) + tekst(183, 85, "r", "start", 'font-style="italic"') + tekst(183, 103, "(mot sentrum)", "start", 'font-size="11"');
    return svg(350, 130, s, "Bil på toppen av en bakketopp som er formet som en sirkelbue med radius r");
  }

  // Tverrsnitt av en dosert sving med helningsvinkel vinkel. Sentrum av svingen er til venstre.
  function dosert({ vinkel, etikett = `${vinkel}°` }) {
    const a = rad(Math.max(5, Math.min(40, vinkel))), Y = 170, X0 = 70, L = 250;
    const E = [X0 + L * Math.cos(a), Y - L * Math.sin(a)], M = [X0 + 0.55 * L * Math.cos(a), Y - 0.55 * L * Math.sin(a)];
    let s = `<line x1="10" y1="${Y}" x2="340" y2="${Y}" stroke-width="1"/>`;
    s += `<polygon points="${X0},${Y} ${r1(E[0])},${r1(E[1])} ${r1(E[0])},${Y}" ${fyll("bakke")}/>`;
    s += `<line x1="${X0}" y1="${Y}" x2="${r1(E[0])}" y2="${r1(E[1])}" stroke-width="2.2"/>`;
    s += `<g transform="translate(${r1(M[0] + 15 * Math.sin(a))} ${r1(M[1] - 15 * Math.cos(a))}) rotate(${r1(-vinkel)})">${kloss(56, 26)}</g>`;
    s += bue(X0, Y, 46, -a, 0) + tekst(X0 + 62 * Math.cos(a / 2), Y - 62 * Math.sin(a / 2), etikett);
    s += pil(60, 60, 15, 60, 1.6) + tekst(64, 60, "mot sentrum", "start", 'font-size="12"');
    return svg(350, 190, s, `Tverrsnitt av en dosert sving med helningsvinkel ${etikett.replace("°", " grader")}. Sentrum av svingen er til venstre`);
  }

  // Kjeglependel: kule i en snor med lengde L som går i en vannrett sirkel. vinkel er vinkelen med loddlinja.
  function kjegle({ vinkel }) {
    const a = rad(vinkel), L = 150, P = [175, 22], K = [P[0] + L * Math.sin(a), P[1] + L * Math.cos(a)];
    let s = tak(110, 240, P[1]);
    s += `<ellipse cx="${P[0]}" cy="${r1(K[1])}" rx="${r1(K[0] - P[0])}" ry="${r1((K[0] - P[0]) * 0.22)}" stroke-width="1" stroke-dasharray="4 4"/>`;
    s += stiplet(P[0], P[1], P[0], K[1]) + stiplet(P[0], K[1], K[0], K[1]) + tekst((P[0] + K[0]) / 2, K[1] + 14, "r", "middle", 'font-style="italic"');
    s += `<line x1="${P[0]}" y1="${P[1]}" x2="${r1(K[0])}" y2="${r1(K[1])}" stroke-width="1.4"/>` + kule(K[0], K[1], 10);
    s += tekst((P[0] + K[0]) / 2 + 12, (P[1] + K[1]) / 2 - 6, "L", "start", 'font-style="italic"');
    s += bue(P[0], P[1], 40, Math.PI / 2 - a, Math.PI / 2) + tekst(P[0] + 54 * Math.sin(a / 2), P[1] + 54 * Math.cos(a / 2), `${vinkel}°`);
    return svg(350, r1(K[1] + 50), s, `Kjeglependel: kule i en snor med lengde L som går i en vannrett sirkel. Snora danner ${vinkel} grader med loddlinja`);
  }

  // Pendel som slippes fra vinkelen vinkel med loddlinja og passerer bunnen
  function pendel({ vinkel }) {
    const a = rad(vinkel), L = 140, P = [175, 22], K = [P[0] - L * Math.sin(a), P[1] + L * Math.cos(a)];
    let s = tak(120, 230, P[1]);
    s += `<line x1="${P[0]}" y1="${P[1]}" x2="${r1(K[0])}" y2="${r1(K[1])}" stroke-width="1.2" stroke-dasharray="4 4"/>` + `<circle cx="${r1(K[0])}" cy="${r1(K[1])}" r="10" stroke-dasharray="3 3"/>`;
    s += `<line x1="${P[0]}" y1="${P[1]}" x2="${P[0]}" y2="${P[1] + L}" stroke-width="1.4"/>` + kule(P[0], P[1] + L, 10);
    s += tekst(P[0] + 8, P[1] + L / 2, "L", "start", 'font-style="italic"');
    s += bue(P[0], P[1], 40, Math.PI / 2, Math.PI / 2 + a) + tekst(P[0] - 54 * Math.sin(a / 2), P[1] + 54 * Math.cos(a / 2), `${vinkel}°`);
    return svg(350, P[1] + L + 22, s, `Pendel med lengde L som slippes fra ${vinkel} grader med loddlinja og svinger gjennom bunnen`);
  }


  // ---------- Fysikk 2: elektriske og magnetiske felt ----------
  // To parallelle plater med homogent felt (+ øverst). bane: et elektron som kommer inn fra venstre og bøyes mot plussplata.
  function plater({ bane = false } = {}) {
    const X1 = 70, X2 = 290, Y1 = 40, Y2 = 150;
    let s = `<rect x="${X1}" y="${Y1 - 8}" width="${X2 - X1}" height="8" ${fyll("pluss")}/><rect x="${X1}" y="${Y2}" width="${X2 - X1}" height="8" ${fyll("minus")}/>`;
    s += tekst(X2 + 14, Y1 - 4, "+", "middle", 'font-size="18"') + tekst(X2 + 14, Y2 + 4, "−", "middle", 'font-size="18"');
    for (let x = X1 + 25; x < X2; x += 45) s += pil(x, Y1 + 6, x, Y2 - 6, 1) ;
    s += tekst(X1 + 20 - 14, (Y1 + Y2) / 2 - 22, "E", "end", 'font-style="italic"');
    const xd = bane ? X2 + 34 : X1 - 22;
    s += `<line x1="${xd}" y1="${Y1}" x2="${xd}" y2="${Y2}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst(bane ? xd + 6 : xd - 6, (Y1 + Y2) / 2 + 12, "d", bane ? "start" : "end", 'font-style="italic"');
    if (bane) {
      const ym = (Y1 + Y2) / 2 + 20, pk = [];
      for (let i = 0; i <= 30; i++) { const x = X1 + ((X2 - X1) * i) / 30; pk.push([x, ym - 38 * (i / 30) ** 2]); }
      pk.push([X2 + 22, ym - 38 - 2 * 38 * (22 / (X2 - X1))]);
      s += `<polyline points="${[[X1 - 50, ym], ...pk].map((q) => q.map(r1).join(",")).join(" ")}" stroke-width="1.3" stroke-dasharray="5 4"/>`;
      s += kule(X1 - 50, ym, 6) + pil(X1 - 42, ym, X1 - 8, ym, 1.6) + tekst(X1 - 30, ym + 16, "v₀", "middle", 'font-style="italic"');
      s += `<line x1="${X1}" y1="${Y2 + 24}" x2="${X2}" y2="${Y2 + 24}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst((X1 + X2) / 2, Y2 + 36, "L", "middle", 'font-style="italic"');
    } else s += tekst(X2 + 30, (Y1 + Y2) / 2, "U", "start", 'font-style="italic"');
    return svg(360, bane ? 200 : 175, s, bane ? "Elektron som kommer inn vannrett mellom to ladde plater og bøyes av mot plussplata" : "To parallelle plater med spenningen U og avstanden d. Feltet peker fra plussplata mot minusplata");
  }

  // To punktladninger på en linje og punktet P mellom dem. p er hvor langt P ligger fra Q₁ (andel av avstanden).
  // Står fortegnet i etiketten, får ladningen farge etter det
  const ladet = (q) => (/[−-]/.test(q) ? "minus" : q.includes("+") ? "pluss" : "kule");
  function ladninger({ q1 = "Q₁", q2 = "Q₂", p = 0.5 }) {
    const X1 = 50, X2 = 300, Y = 70, xp = X1 + p * (X2 - X1);
    let s = `<line x1="${X1}" y1="${Y}" x2="${X2}" y2="${Y}" stroke-width="1" stroke-dasharray="4 4"/>`;
    s += `<circle cx="${X1}" cy="${Y}" r="13" ${fyll(ladet(q1))}/><circle cx="${X2}" cy="${Y}" r="13" ${fyll(ladet(q2))}/>`;
    s += tekst(X1, Y - 28, q1) + tekst(X2, Y - 28, q2) + `<circle cx="${r1(xp)}" cy="${Y}" r="3.5" fill="currentColor"/>` + tekst(xp, Y - 18, "P", "middle", 'font-style="italic"');
    return svg(350, 100, s, "To punktladninger på en linje med punktet P mellom dem");
  }

  // Metallstav som skyves langs to skinner i et magnetfelt inn i arket. Skinnene er koblet sammen med en resistor.
  function skinner() {
    const Y1 = 40, Y2 = 150, X0 = 50, XS = 220;
    let s = "";
    for (let x = 85; x < 330; x += 40) for (const y of [62, 128]) s += `<g stroke-width="1" stroke-opacity=".55"><line x1="${x - 5}" y1="${y - 5}" x2="${x + 5}" y2="${y + 5}"/><line x1="${x - 5}" y1="${y + 5}" x2="${x + 5}" y2="${y - 5}"/></g>`;
    s += `<line x1="${X0}" y1="${Y1}" x2="335" y2="${Y1}" stroke-width="2"/><line x1="${X0}" y1="${Y2}" x2="335" y2="${Y2}" stroke-width="2"/>`;
    s += ledning(X0, Y1, X0, 73) + `<rect x="${X0 - 8}" y="73" width="16" height="44" ${fyll("motstand")}/>` + ledning(X0, 117, X0, Y2) + tekst(X0 - 14, 95, "R", "end", 'font-style="italic"');
    s += `<rect x="${XS - 5}" y="${Y1 - 10}" width="10" height="${Y2 - Y1 + 20}" ${fyll("metall")}/>`;
    s += pil(XS + 10, 95, XS + 60, 95) + tekst(XS + 66, 95, "v", "start", 'font-style="italic"');
    s += `<line x1="${XS - 22}" y1="${Y1}" x2="${XS - 22}" y2="${Y2}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst(XS - 28, 75, "L", "end", 'font-style="italic"');
    s += tekst(330, 20, "B inn i arket", "end", 'font-size="12"');
    return svg(350, 175, s, "Metallstav med lengde L som skyves med farten v langs to skinner i et magnetfelt som peker inn i arket. Skinnene er koblet sammen med en resistor R");
  }

  // Ladd partikkel som kommer inn i et magnetfelt (inn i arket) og går i en halvsirkel
  function magnetbane() {
    let s = `<rect x="120" y="10" width="220" height="190" ${fyll("felt")} stroke-width="1"/>`;
    for (let x = 140; x < 340; x += 32) for (let y = 28; y < 200; y += 32) s += `<g stroke-width="1" stroke-opacity=".55"><line x1="${x - 4}" y1="${y - 4}" x2="${x + 4}" y2="${y + 4}"/><line x1="${x - 4}" y1="${y + 4}" x2="${x + 4}" y2="${y - 4}"/></g>`;
    const Y = 180, R = 75, C = [120, Y - R];
    s += kule(40, Y, 6) + pil(48, Y, 110, Y, 1.8) + tekst(78, Y + 14, "v", "middle", 'font-style="italic"');
    s += `<path d="M120 ${Y} A${R} ${R} 0 0 0 120 ${Y - 2 * R}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    s += `<line x1="${C[0]}" y1="${C[1]}" x2="${C[0] + R * 0.71}" y2="${C[1] + R * 0.71}" stroke-width="1" stroke-dasharray="3 3"/>` + tekst(C[0] + 30, C[1] + 40, "r", "start", 'font-style="italic"');
    s += tekst(335, 220, "B inn i arket", "end", 'font-size="12"');
    return svg(350, 230, s, "Ladd partikkel som kommer inn i et magnetfelt som peker inn i arket, og går i en halvsirkel med radius r");
  }

  // Byggesteinene, til figurer som bare brukes i én oppgave (for eksempel i eksamensoppgavene)
  const deler = { svg, tekst, pil, kule, ledning, stiplet, r1, fyll, strek };
  window.OPPG_FIGUR = { deler, skraaplan, trekk, trinse, bakke, atwood, graf, krets, snorer, kast, loop, bakketopp, dosert, kjegle, pendel, plater, ladninger, skinner, magnetbane };
})();
