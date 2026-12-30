// Siste dråpe, krana: fysikken i løftene. Ingen tegning og ingen DOM. Kjøres også i Node av bygg/tester/draape-krana.mjs.
//
// Hvert løft har én størrelse eleven bestemmer: ved å holde inne og slippe, eller ved å skrive inn det som er regnet ut. Tallene er nye hver gang,
// så et svar som virket sist, virker ikke nå. Bevegelsen regnes steg for steg. Ingen formel for svaret avgjør om lasta kommer fram.
//
// Nytt løft: én linje i KRAN i draape-lager.js, ett objekt i LOFT her, og en tegning i draape-krana.js.
//   trekk(r)      gir tallene. r(a, b, steg) trekker et tall. Gir null hvis tallene ikke passer, og da trekkes det på nytt.
//   start(s)      setter lasta på plass.   hold(s, dt) er det som skjer mens eleven holder inne.   slipp(s) når eleven slipper.
//   sett(s, v)    starter med verdien eleven skrev inn.   steg(s, dt) er bevegelsen etterpå. Den avslutter med ferdig(s, …).
(function () {
  "use strict";
  const DT = 1 / 480, BANE = 10, LUKE = 2.1;   // BANE er strekningen vogna har til å få fart, og LUKE er hvor langt under målet midten av kassa er når den slår i luka
  const runde = (x, n) => Number(x.toPrecision(n));
  // feil er hvor mye lasta bommer i prosent av strekningen. presis og grov er grensene. avvik ≤ 1 er en presis levering.
  function ferdig(s, grunn, feil = Infinity, presis = 1, grov = 1) { s.fase = "ferdig"; s.svar = { ok: !grunn && Math.abs(feil) <= grov, grunn: grunn || (Math.abs(feil) <= grov ? "" : feil < 0 ? "kort" : "langt"), feil, avvik: grunn || Math.abs(feil) > grov ? null : Math.abs(feil) / presis }; }

  // ---------- Bevegelsene løftene er satt sammen av ----------
  function pendel(s, dt) {   // lasta i en stram vaier. Runge–Kutta av fjerde orden.
    const { g, L } = s.p, f = (a) => (-g / L) * Math.sin(a), a = s.a, w = s.w, k1 = f(a), k2 = f(a + (dt / 2) * w), k3 = f(a + (dt / 2) * w + (dt * dt * k1) / 4), k4 = f(a + dt * w + (dt * dt * k2) / 2);
    s.a = a + dt * w + (dt * dt * (k1 + k2 + k3)) / 6; s.w = w + (dt * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; heng(s);
  }
  const heng = (s) => { s.lx = s.x + s.p.L * Math.sin(s.a); s.ly = s.vy0 - s.p.L * Math.cos(s.a); };
  function vogn(s, dt) {   // vogna får fart mot høyre. Svingdemperen holder lasta rett under så lenge.
    if (s.maal) s.v = Math.min(s.maal, s.v + ((s.maal * s.maal) / (2 * (BANE - 1.5))) * dt); s.x += s.v * dt; s.lx = s.x;
  }
  const skli = (s, dt) => { const a = s.p.mu * s.p.g; if (s.v <= a * dt) { s.lx += (s.v * s.v) / (2 * a); s.v = 0; return true; } s.lx += s.v * dt - (a * dt * dt) / 2; s.v -= a * dt; return false; };
  const trekkOpp = (s, dt) => { s.verdi = Math.min(s.p.L * 0.95, s.verdi + 1.1 * dt); s.a = -Math.acos(1 - s.verdi / s.p.L); heng(s); };   // vinsjen drar lasta bakover og opp
  const kjorVogn = { hold(s, dt) { s.v = Math.min(9, s.v + 2.2 * dt); s.verdi = s.v; vogn(s, dt); }, sett(s, v) { s.maal = v; s.verdi = v; s.fase = "gaar"; }, slipp(s) { s.fase = "gaar"; } };
  const heis = { hold: trekkOpp, sett(s, v) { s.maal = v; s.fase = "opp"; }, slipp(s) { s.fase = "gaar"; } };
  // Den innskrevne høyden: vinsjen går raskt opp dit og slipper
  const opp = (s, dt) => { if (s.fase !== "opp") return false; s.verdi = Math.min(s.maal, s.verdi + 3 * dt); s.a = -Math.acos(1 - s.verdi / s.p.L); heng(s); if (s.verdi >= s.maal) s.fase = "gaar"; return true; };
  const bunn = (s, dt) => { const for_ = s.a; pendel(s, dt); if (for_ < 0 && s.a >= 0) { s.a = 0; heng(s); return true; } return false; };

  const LOFT = {
    kran1: {   // S − mg = ma
      enhet: "m/s²", maks: 30,
      trekk(r) { const p = { m: r(200, 600, 10), g: r(3, 9, 0.1), h: r(10, 14, 0.5) }, a = r(1.3, 3.6, 0.01); p.S = runde(p.m * (p.g + a), 3); p.a = p.S / p.m - p.g; p.T = runde(1.32 * Math.sqrt((2 * p.h) / p.a), 2); return p; },
      start(s) { s.ly = 0; s.kraft = 0; }, hold(s, dt) { if (!s.lukket) s.verdi += 0.7 * dt; this.steg(s, dt); }, slipp(s) { s.fase = "gaar"; }, sett(s, v) { s.verdi = v; s.fase = "gaar"; },
      // Etter tiden T er luka lukket. Kassa går videre opp til den slår i luka, løsner og faller. Er den for treg til det, blir den hengende.
      steg(s, dt) {
        const { m, g, S, h, T, a } = s.p; if (s.slo) { s.v -= g * dt; s.ly += s.v * dt; if (s.ly <= 0) { s.ly = 0; ferdig(s, "slo"); } return; } if (s.roket) { s.v -= g * dt; s.ly += s.v * dt; if (s.ly <= 0) { s.ly = 0; ferdig(s, "roket"); } return; }
        s.kraft = m * (g + s.verdi); if (s.kraft > S * 1.01) { s.roket = true; return; }
        s.ly += s.v * dt + (s.verdi * dt * dt) / 2; s.v += s.verdi * dt;
        if (!s.lukket && s.ly >= h) { s.ly = h; ferdig(s, "", 100 * Math.max(0, s.t / Math.sqrt((2 * h) / a) - 1), 3, 100); } else if (s.t > T) { s.lukket = true; if (s.ly >= h - LUKE) { s.ly = Math.min(s.ly, h); s.slo = true; s.v *= -0.25; } else if (s.t > T + 3) { s.v = 0; ferdig(s, "stengt"); } }
      },
    },
    kran2: {   // ½mv² = mgh
      enhet: "m/s", maks: 30, ...kjorVogn,
      trekk(r) { const p = { m: r(150, 600, 10), g: r(3, 7, 0.1), L: r(7, 10, 0.5), h: r(1.2, 4, 0.1) }, v = Math.sqrt(2 * p.g * p.h); return v > 2.8 && v < 6.3 && p.h < 0.5 * p.L ? p : null; },
      start(s) { s.x = -BANE; s.vy0 = 12; heng(s); },
      steg(s, dt) {
        if (s.x < 0) { vogn(s, dt); if (s.x >= 0) { s.x = 0; s.w = s.v / s.p.L; s.stopp = true; heng(s); } if (s.v <= 0) ferdig(s, "stille"); return; }
        const w = s.w; pendel(s, dt); if (s.a > 1.5) { ferdig(s, "tak"); return; }
        if (w > 0 && s.w <= 0) { s.topp = s.ly - (s.vy0 - s.p.L); ferdig(s, "", 100 * (s.topp / s.p.h - 1), 4.5, 15); }
      },
    },
    kran3: {   // ½mv² = μmgs
      enhet: "m/s", maks: 30, ...kjorVogn,
      trekk(r) { const p = { m: r(150, 600, 10), g: r(3, 9, 0.1), mu: r(0.15, 0.4, 0.01), s: r(5, 12, 0.1) }, v = Math.sqrt(2 * p.mu * p.g * p.s); return v > 2.8 && v < 6.3 ? p : null; },
      start(s) { s.x = s.lx = -BANE; s.ly = 0; },
      steg(s, dt) {
        if (!s.sluppet) { vogn(s, dt); if (s.x >= 0) { s.x = s.lx = 0; s.sluppet = true; } if (s.v <= 0) ferdig(s, "stille"); return; }
        s.x = Math.min(0, s.x); if (s.lx > 16.4) ferdig(s, "vegg"); else if (skli(s, dt)) ferdig(s, "", 100 * (s.lx / s.p.s - 1), 4.5, 14);
      },
    },
    kran4: {   // mgh = ½mv², så felles fart etter støtet, så friksjonen
      enhet: "m", ...heis,
      trekk(r) { const p = { m: r(300, 800, 10), M: r(200, 600, 10), g: r(3, 9, 0.1), mu: r(0.12, 0.35, 0.01), s: r(3, 9, 0.1), L: 10 }, h = ((p.m + p.M) / p.m) ** 2 * p.mu * p.s; p.maks = 9; return h > 2 && h < 6 && Math.abs(p.m / p.M - 1) > 0.1 ? p : null; },
      start(s) { s.x = 0; s.vy0 = s.p.L; heng(s); s.tx = 0; },
      steg(s, dt) {
        if (opp(s, dt)) return; if (s.verdi <= 0) { ferdig(s, "stille"); return; }
        if (!s.traff) { if (bunn(s, dt)) { s.traff = true; s.v = (s.p.m * s.w * s.p.L) / (s.p.m + s.p.M); s.tx0 = s.lx; } return; }
        const stopp = skli(s, dt); s.tx = s.lx; if (s.tx > 14) ferdig(s, "vegg"); else if (stopp) ferdig(s, "", 100 * (s.tx / s.p.s - 1), 4.5, 14);
      },
    },
    kran5: {   // kast med akselerasjonen g − qE/m
      enhet: "m", maks: 13.9,
      trekk(r) { const p = { m: r(100, 400, 10), g: r(4, 9, 0.1), q: r(0.5, 3, 0.1), E: r(200, 900, 10), v: r(3, 6, 0.1), h: r(5, 9, 0.1) }, a = p.g - (p.q * p.E) / p.m, x = p.v * Math.sqrt((2 * p.h) / a); return a > 0.3 * p.g && a < 0.72 * p.g && x > 5 && x < 12.5 ? p : null; },
      start(s) { s.x = s.lx = -14; s.ly = s.p.h; s.verdi = 14; }, hold(s, dt) { this.kjor(s, dt); }, slipp(s) { s.v = s.p.v; s.sluppet = true; s.fase = "gaar"; }, sett(s, v) { s.maal = v; s.fase = "gaar"; },
      kjor(s, dt) { s.x += s.p.v * dt; if (s.maal && s.x >= -s.maal) { s.x = -s.maal; s.sluppet = true; s.v = s.p.v; } s.lx = s.x; s.verdi = Math.max(0, -s.x); if (s.x >= 0 && !s.sluppet) this.slipp(s); if (s.sluppet) s.fra = s.x; },
      steg(s, dt) {
        if (!s.sluppet) { this.kjor(s, dt); return; } if (s.fra === undefined) s.fra = s.lx; s.x = Math.min(3, s.x + s.p.v * dt);
        const a = s.p.g - (s.p.q * s.p.E) / s.p.m; s.lx += s.v * dt; s.ly += s.w * dt - (a * dt * dt) / 2; s.w -= a * dt;
        if (s.ly <= 0) { const u = s.ly / s.w; s.lx -= s.v * u; s.ly = 0; ferdig(s, "", (100 * s.lx) / (s.lx - s.fra), 5, 13); }
      },
    },
    kran6: {   // mgh = ½mv² og vannrett kast
      enhet: "m", ...heis,
      trekk(r) { const p = { m: r(150, 600, 10), g: r(3, 9, 0.1), L: 8, H: r(3, 6, 0.1), x: r(6, 13, 0.1) }, h = (p.x * p.x) / (4 * p.H); p.maks = 7.5; return h > 2 && h < 5.5 && Math.abs(h / p.H - 1) > 0.12 && Math.abs(p.L / p.H - 1) > 0.12 ? p : null; },
      start(s) { s.x = 0; s.vy0 = s.p.H + s.p.L; heng(s); },
      steg(s, dt) {
        if (opp(s, dt)) return; if (s.verdi <= 0) { ferdig(s, "stille"); return; }
        if (!s.sluppet) { if (bunn(s, dt)) { s.sluppet = true; s.v = s.w * s.p.L; s.w = 0; } return; }
        s.lx += s.v * dt; s.ly += s.w * dt - (s.p.g * dt * dt) / 2; s.w -= s.p.g * dt; if (s.ly <= 0) { s.lx -= (s.v * s.ly) / s.w; s.ly = 0; ferdig(s, "", 100 * (s.lx / s.p.x - 1), 3.5, 10); }
      },
    },
  };

  Object.assign(LOFT, {
    kran7: {   // mgh = ½mv², og så ε = NBLv når spolen går inn i magnetfeltet
      enhet: "m", hold(s, dt) { s.verdi = Math.min(s.p.maks, s.verdi + 1.5 * dt); s.ly = s.verdi; }, slipp(s) { s.fase = "gaar"; }, sett(s, v) { s.maal = v; s.fase = "opp"; },
      trekk(r) { const p = { m: r(100, 400, 10), g: r(3, 9, 0.1), n: r(10, 60, 5), B: r(0.2, 1.5, 0.05), L: r(0.6, 1.6, 0.1), U: r(20, 400, 5) }, v = p.U / (p.n * p.B * p.L), h = (v * v) / (2 * p.g); p.maks = 9; return h > 2 && h < 7.5 && v > 3 && Math.abs(p.n * p.B * p.L - 2 * p.g) > 3 ? p : null; },
      start(s) { s.ly = 0; },   // (0, 0) er der underkanten av spolen er ved kanten av feltet
      steg(s, dt) {
        if (s.fase === "opp") { s.verdi = Math.min(s.maal, s.verdi + 4 * dt); s.ly = s.verdi; if (s.verdi >= s.maal) s.fase = "gaar"; return; }
        if (s.verdi <= 0) { ferdig(s, "stille"); return; }
        const y = s.ly; s.ly += s.w * dt - (s.p.g * dt * dt) / 2; s.w -= s.p.g * dt;
        if (s.ly <= 0) { s.v = Math.sqrt(2 * s.p.g * s.verdi); s.U = s.p.n * s.p.B * s.p.L * s.v; s.ly = Math.min(y, 0); ferdig(s, "", 100 * (s.U / s.p.U - 1), 2.5, 9); }
      },
    },
    kran8: {   // c₁m₁T = m₂(c₂ΔT + l)
      enhet: "°C", maks: 900, hold(s, dt) { s.verdi = Math.min(900, s.verdi + 110 * dt); }, slipp(s) { s.fase = "gaar"; }, sett(s, v) { s.maal = v; s.fase = "opp"; },
      trekk(r) { const p = { m1: r(100, 500, 10), c1: [450, 900, 390][r(0, 2, 1)], m2: r(20, 90, 1), T: -r(10, 80, 1) }, T1 = (p.m2 * (2100 * -p.T + 334000)) / (p.m1 * p.c1); return T1 > 90 && T1 < 620 && (p.c1 !== 900 || T1 < 560) ? p : null; },
      start(s) { s.ly = 6; s.dyp = 0; },
      steg(s, dt) {   // loddet senkes ned på isen og synker etter hvert som den smelter
        if (s.fase === "opp") { s.verdi = Math.min(s.maal, s.verdi + 260 * dt); if (s.verdi >= s.maal) s.fase = "gaar"; return; }
        if (s.verdi <= 0) { ferdig(s, "stille"); return; } if (s.ly > 0) { s.ly = Math.max(0, s.ly - 3.2 * dt); return; }
        const kan = (s.p.m1 * s.p.c1 * s.verdi) / (s.p.m2 * (2100 * -s.p.T + 334000)); s.dyp = Math.min(Math.min(kan, 1.25), s.dyp + 0.45 * dt); s.kald = 1 - s.dyp / kan;
        if (s.dyp >= Math.min(kan, 1.25)) ferdig(s, "", 100 * (kan - 1), 2.5, 9);
      },
    },
  });
  // Løftene fra kapittel 3 og 4
  const SIGMA = 5.67e-8, H_P = 6.63e-34, M_E = 9.11e-31, Q_E = 1.6e-19, C_NS = 0.3, NS = 9;   // C_NS er lysfarten i meter per nanosekund, og NS er hvor mange nanosekunder det går per sekund i løftet med pionene
  const still = (fart) => ({ hold(s, dt) { s.verdi = Math.min(maks(s), s.verdi + fart * dt); }, slipp(s) { s.fase = "gaar"; }, sett(s, v) { s.maal = v; s.fase = "opp"; } });
  // Den innskrevne verdien stilles inn raskt først. Gir sann så lenge det pågår.
  const stiller = (s, dt, fart) => { if (s.fase !== "opp") return false; s.verdi = Math.min(s.maal, s.verdi + fart * dt); if (s.verdi >= s.maal) s.fase = "gaar"; return true; };
  Object.assign(LOFT, {
    kran9: {   // ηUI = mgv, og v = h/t der t er tiden vogna bruker
      enhet: "A", maks: 90, ...still(11),
      trekk(r) { const p = { m: r(200, 600, 10), g: r(3, 9, 0.1), h: r(8, 11, 0.5), U: r(110, 400, 10), eta: r(0.55, 0.88, 0.01), d: r(7, 12, 0.5), u: r(1.1, 2.4, 0.1) }, I = (p.m * p.g * p.h * p.u) / (p.d * p.eta * p.U); return I > 6 && I < 75 && Math.abs(p.d - p.h) > 0.9 ? p : null; },
      start(s) { s.ly = 0; s.x = -s.p.d; },
      steg(s, dt) {
        if (stiller(s, dt, 45)) return; if (s.verdi <= 0) { ferdig(s, "stille"); return; } const { m, g, h, U, eta, u } = s.p;
        s.v = (eta * U * s.verdi) / (m * g); s.ly += s.v * dt; s.x += u * dt; if (s.ly > h + 2.4) ferdig(s, "tak"); else if (s.x >= 0) { s.x = 0; ferdig(s, "", 100 * (s.ly / h - 1), 4, 12); }
      },
    },
    kran10: {   // ½v² = gs(sin α + μ cos α)
      enhet: "m/s", maks: 30, ...kjorVogn,
      trekk(r) { const p = { m: r(150, 600, 10), g: r(3, 9, 0.1), al: r(10, 28, 1), mu: r(0.12, 0.38, 0.01), s: r(4, 9, 0.1) }, a = (p.al * Math.PI) / 180, v = Math.sqrt(2 * p.g * p.s * (Math.sin(a) + p.mu * Math.cos(a))); return v > 2.8 && v < 7.4 ? p : null; },
      start(s) { s.x = s.lx = -BANE; s.ly = 0; s.l = 0; },
      langs(s) { const al = (s.p.al * Math.PI) / 180; s.a = al * Math.min(1, s.l / 1.2); s.lx = s.l * Math.cos(al) - 0.8 * Math.sin(s.a); s.ly = s.l * Math.sin(al) - 0.8 + 0.8 * Math.cos(s.a); },
      steg(s, dt) {
        if (!s.sluppet) { vogn(s, dt); if (s.x >= 0) { s.x = s.lx = 0; s.sluppet = true; } if (s.v <= 0) ferdig(s, "stille"); return; }
        s.x = Math.min(0, s.x); const al = (s.p.al * Math.PI) / 180, a = s.p.g * (Math.sin(al) + s.p.mu * Math.cos(al)), stopp = s.v <= a * dt; if (stopp) { s.l += (s.v * s.v) / (2 * a); s.v = 0; } else { s.l += s.v * dt - (a * dt * dt) / 2; s.v -= a * dt; }
        this.langs(s); if (s.l > 1.3 * s.p.s + 0.6) ferdig(s, "topp"); else if (stopp) ferdig(s, "", 100 * (s.l / s.p.s - 1), 4.5, 13);
      },
    },
    kran11: {   // P = σAT⁴, der A er overflaten av tråden, πdl
      enhet: "K", maks: 3600, ...still(420),
      trekk(r) { const p = { P: r(300, 2500, 10), l: r(20, 90, 1), d: r(0.2, 1.2, 0.05) }, T = (p.P / (SIGMA * Math.PI * p.d * 1e-3 * p.l * 1e-2)) ** 0.25; return T > 1700 && T < 3100 ? p : null; },
      start(s) { s.ly = 5; s.P = 0; },
      steg(s, dt) {   // tråden varmes opp og senkes ned i lykta, der effekten måles
        if (stiller(s, dt, 1100)) return; if (s.verdi < 400) { ferdig(s, "stille"); return; } if (s.ly > 0) { s.ly = Math.max(0, s.ly - 2.6 * dt); return; }
        const P = SIGMA * Math.PI * s.p.d * 1e-3 * s.p.l * 1e-2 * s.verdi ** 4; s.maalt = (s.maalt || 0) + dt; s.P = P * Math.min(1, s.maalt / 0.7); if (s.maalt > 1.1) ferdig(s, "", 100 * (P / s.p.P - 1), 5, 15);
      },
    },
    kran12: {   // vaieren står skrått: S cos θ = mg og S sin θ = mω²r
      enhet: "runder/min", maks: 25, ...still(1.5),
      trekk(r) { const p = { m: r(150, 600, 10), g: r(3, 9, 0.1), L: r(6, 9, 0.5), r: r(3.6, 7.5, 0.1) }, q = p.r / p.L, h = Math.sqrt(Math.max(0, p.L ** 2 - p.r ** 2)); return q > 0.6 && q < 0.86 && Math.abs(h / p.r - 1) > 0.08 ? p : null; },
      start(s) { s.vy0 = s.p.L; s.a = 0.2; s.fi = 0; this.sted(s); }, sted(s) { s.r = s.p.L * Math.sin(s.a); s.lx = s.r * Math.cos(s.fi); s.ly = s.vy0 - s.p.L * Math.cos(s.a); },
      hold(s, dt) { s.verdi = Math.min(25, s.verdi + 1.5 * dt); s.fi += ((s.verdi * Math.PI) / 30) * dt; this.sted(s); },
      steg(s, dt) {   // vinkelen til vaieren følger av kreftene på lasta. En demper roer den ned.
        const inn = stiller(s, dt, 7), om = (s.verdi * Math.PI) / 30, { g, L } = s.p; s.fi += om * dt; const aks = om * om * Math.sin(s.a) * Math.cos(s.a) - (g / L) * Math.sin(s.a) - 1.7 * Math.max(0.5, om * Math.sin(s.a)) * s.w; s.w += aks * dt; s.a += s.w * dt; const lav = s.a <= 0.06; if (lav) { s.a = 0.06; s.w = 0; } this.sted(s); if (inn) return;   // litt skeivt henger den alltid, så den kan svinge ut
        s.ro = lav || (Math.abs(s.w) < 0.005 && Math.abs(aks) < 0.005) ? (s.ro || 0) + dt : 0; if (s.verdi <= 0) { ferdig(s, "stille"); return; }
        if ((s.ro > 0.8 || s.t > 40) && Math.cos(s.fi) > 0.9998) { s.r = L * Math.sin(s.a); ferdig(s, "", 100 * (s.r / s.p.r - 1), 4, 12); }
      },
    },
    kran13: {   // eU = p²/2m og λ = h/p, og så d sin α = λ
      enhet: "V", maks: 9900, ...still(1100),
      trekk(r) { const p = { d: r(120, 240, 1), D: r(20, 40, 1), y: r(2, 7, 0.1) }, l = p.d * 1e-12 * Math.sin(Math.atan(p.y / p.D)), U = H_P ** 2 / (2 * M_E * Q_E * l * l); return U > 1500 && U < 8500 ? p : null; },
      start(s) { s.ly = 0; s.r = 0; },
      steg(s, dt) {
        if (stiller(s, dt, 3800)) return; if (s.verdi < 200) { ferdig(s, "stille"); return; }
        const fart = Math.sqrt((2 * Q_E * s.verdi) / M_E), bolge = H_P / (M_E * fart), sin = bolge / (s.p.d * 1e-12); s.bolge = bolge; s.r = sin < 1 ? s.p.D * Math.tan(Math.asin(sin)) : 99; s.skutt = (s.skutt || 0) + dt; if (s.skutt > 2.2) ferdig(s, "", 100 * (s.r / s.p.y - 1), 2.2, 8);
      },
    },
    kran14: {   // v · t = s, der t = t₀/√(1 − v²/c²)
      enhet: "c", maks: 0.99, hold(s, dt) { s.verdi = Math.min(0.985, s.verdi + (s.verdi < 0.6 ? 0.3 : 0.05) * dt); }, slipp(s) { s.fase = "gaar"; }, sett(s, v) { s.verdi = v; s.fase = "gaar"; },
      trekk(r) { const pi = r(0, 1, 1), p = { pi, t0: pi ? 26 : 12.4, s: pi ? r(7, 19, 0.1) : r(3.6, 9, 0.1) }, b = 1 / Math.sqrt(1 + ((C_NS * p.t0) / p.s) ** 2); return b > 0.66 && b < 0.93 ? p : null; },
      start(s) { s.lx = 0; s.ly = 0; s.lab = 0; s.egen = 0; },
      steg(s, dt) {   // to klokker: den i hallen og den som følger partikkelen
        const d = NS * dt; s.lab += d; s.egen += d * Math.sqrt(1 - s.verdi ** 2); s.lx += s.verdi * C_NS * d; if (s.verdi < 0.02) ferdig(s, "stille"); else if (s.egen >= s.p.t0 || s.lx > 1.7 * s.p.s) ferdig(s, "", 100 * (s.lx / s.p.s - 1), 3.5, 11);
      },
    },
  });
  function trekk(id, tilf = Math.random) { const r = (a, b, steg) => Number((a + steg * Math.floor(tilf() * (Math.round((b - a) / steg) + 1))).toFixed(4)); for (;;) { const p = LOFT[id].trekk(r); if (p) return p; } }
  // fase: klar, hold (eleven holder inne), opp (vinsjen går), gaar og ferdig. verdi er det eleven bestemmer. (lx, ly) er lasta, x er vogna.
  function ny(id, p) { const s = { id, p, fase: "klar", t: 0, x: 0, v: 0, a: 0, w: 0, lx: 0, ly: 0, verdi: 0, maal: 0, svar: null }; LOFT[id].start(s); return s; }
  function steg(s, dt = DT) { if (s.fase === "klar" || s.fase === "ferdig") return; s.t += dt; if (s.fase === "hold" && !LOFT[s.id].hold(s, dt)) { if (s.x >= 0 && ["kran2", "kran3", "kran10"].includes(s.id)) { s.x -= s.v * dt; s.lx = s.x; s.fase = "gaar"; } } else if (s.fase !== "hold") LOFT[s.id].steg(s, dt); }
  const hold = (s) => { if (s.fase === "klar") s.fase = "hold"; }, slipp = (s) => { if (s.fase === "hold") LOFT[s.id].slipp(s); }, sett = (s, v) => { if (s.fase === "klar") LOFT[s.id].sett(s, v); };
  const maks = (s) => s.p.maks || LOFT[s.id].maks;
  // Etter en bom: kassa spretter litt på gulvet, lasta svinger videre til den faller til ro, eller faller ned i avgrunnen
  function etter(s, dt) { if (s.id === "kran1" && s.svar.grunn && s.svar.grunn !== "stengt") { if (s.ly <= 0 && s.v < 0) s.v = s.v < -0.6 ? -0.28 * s.v : 0; if (s.v || s.ly > 0) { s.v -= s.p.g * dt; s.ly = Math.max(0, s.ly + s.v * dt); } } else if (s.id === "kran2" && !s.svar.ok && s.x >= 0) { pendel(s, dt); s.w *= 1 - 0.25 * dt; } else if (s.id === "kran6" && !s.svar.ok && s.sluppet && s.ly > -30) { s.lx += s.v * dt; s.w -= s.p.g * dt; s.ly += s.w * dt; } else if (s.id === "kran10" && !s.svar.ok && s.l > 0 && s.svar.grunn !== "stille") { const al = (s.p.al * Math.PI) / 180, a = s.p.g * (Math.sin(al) - s.p.mu * Math.cos(al)); if (a > 0) { s.v -= a * dt; s.l = Math.max(0, s.l + s.v * dt); LOFT.kran10.langs(s); } } else if (s.id === "kran12" && !s.svar.ok) { s.fi += ((s.verdi * Math.PI) / 30) * dt; LOFT.kran12.sted(s); } }
  const API = { DT, BANE, etter, LOFT, trekk, ny, steg, hold, slipp, sett, maks };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_KRAN = API;
})();
