// Siste dråpe: stjernekartet (der brettene velges) og rommene i Nordlys.
//
// Slik utvides spillet:
//   Ny verden:  én linje i VERDENER i draape-lager.js, brettene i draape-fysikk.js og én linje i STEDER her. Trengs det mer plass, økes FLATE.kart.b.
//   Nytt rom:   én linje i ROM her, med en tegning og hva som skjer når eleven går inn. Er skipet fullt, økes FLATE.skip.b.
// Alle mål er i en flate på 1366 × 768 som skaleres til skjermen. Er skjermen for liten, kan flaten rulles. Lerretet tegner bildene, og knappene
// og navnene er vanlig HTML oppå, så kartet virker med tastatur og skjermleser.
(function () {
  "use strict";
  const TAU = Math.PI * 2, L = window.DRAAPE_LAGER, FLATE = { kart: { b: 1366, h: 768 }, skip: { b: 1366, h: 768 } };
  const NORDLYS = { x: 560, y: 392 };

  // type er tegningen (se KLODE og stasjon). I verdener med krav til hvert brett (bonus) står brettene på hver sin klode i punkter.
  const STEDER = {
    maanen: { x: 225, y: 535, r: 74, type: "maane" }, gruva: { x: 250, y: 215, r: 58, type: "gruve" }, rommet: { x: 655, y: 145, r: 54, type: "stasjon" },
    stormen: { x: 905, y: 285, r: 64, type: "storm" }, magnet: { x: 680, y: 572, r: 50, type: "magnet" }, planet: { x: 965, y: 556, r: 60, type: "rust" },
    uke: { x: 440, y: 92, r: 34, type: "komet" },   // ukens oppdrag er ikke en verden, men har sin plass på kartet
    ekstra: { x: 1220, y: 300, r: 40, punkter: { ekstra1: [1195, 205, 40, "maane"], ekstra2: [1262, 420, 46, "nordlys"], ekstra3: [1185, 600, 38, "is"] } },
  };
  // Fargene til klodene: lys side, midten, skyggesiden og gløden. Overflata males av klode() i draape-landskap.js, og fargene her vises til den er klar.
  const KLODE = {
    maane: ["#e6eafc", "#8d94bd", "#1f2447", "150 170 230"], gruve: ["#e8b074", "#8a5428", "#26120a", "255 160 80"], storm: ["#ffeaa8", "#c39a3e", "#3d2c10", "255 220 110"],
    magnet: ["#b8ffe2", "#279a74", "#06281e", "80 255 180"], rust: ["#ffc79a", "#c0603f", "#3a1530", "255 130 110"], is: ["#dff4ff", "#4a8ac0", "#122250", "110 180 255"],
    nordlys: ["#d6ffe8", "#5c9c84", "#12302a", "110 255 190"],
  };

  function lag(o) {   // o: { T, BANER, beste, aapnet, H (hangaren), krana(), velg(bane), gaa(modus), bane() }
    const { T, BANER, beste, H } = o, R = H.regler, G = T.tegner, { flekk, tilf } = G, $ = (id) => document.getElementById(id), brett = (v) => BANER.filter((b) => b.verden === v);
    const lerret = document.createElement("canvas"); let c = G.c, k = 1, ox = 0, oy = 0, nokkel = "", mot = null, tid = 0, himmel = null;
    const LA = window.DRAAPE_LANDSKAP, malte = {}, venter = [];   // malte: bildene av klodene. venter: de som skal males, én i hvert bilde, så kartet vises med en gang
    const skip = { x: NORDLYS.x - 60, y: NORDLYS.y + 112, v: 0, fart: 0 };

    // ---------- Tegnehjelp (i enheter på flaten, y nedover) ----------
    const enhet = () => c.setTransform(T.px * k, 0, 0, T.px * k, ox * T.px, oy * T.px);
    const lys = (x, y, r, f, a = 1) => { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = a; c.drawImage(flekk(f), x - r, y - r, 2 * r, 2 * r); c.restore(); };
    const boks = (x, y, b, h, r, f, s, l = 1) => { c.beginPath(); c.roundRect(x, y, b, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = l; c.stroke(); } };
    const laas = (x, y, s, f = "#dbe3fa") => { c.strokeStyle = f; c.lineWidth = s * 0.28; c.beginPath(); c.arc(x, y - s * 0.15, s * 0.42, Math.PI, 0); c.stroke(); boks(x - s * 0.65, y - s * 0.15, s * 1.3, s, s * 0.18, f); };
    // Dråpen med utseendet fra hangaren. Tegnes rett på skjermen, for figuren hører til tegningen av spillet.
    function draapen(x, y, m, vinkel, gass) { T.forskyv = 0; T.kam = { x: 0, y: 0, h: T.h / (m * k) }; const [a, b] = T.tilBane(ox + x * k, oy + y * k); G.skip(a, b - 4, vinkel, gass ? "vis" : false); enhet(); }

    function klode(x, y, r, type, dim) {
      const P = KLODE[type]; lys(x, y, r * 1.9, P[3], dim ? 0.18 : 0.5); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const g = c.createRadialGradient(x - r * 0.45, y - r * 0.5, r * 0.1, x, y, r * 1.15); g.addColorStop(0, P[0]); g.addColorStop(0.5, P[1]); g.addColorStop(1, P[2]); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      const N = r > 100 ? 640 : 320, id = type + N; if (malte[id]) { c.imageSmoothingQuality = "high"; c.drawImage(malte[id], x - r, y - r, 2 * r, 2 * r); } else if (!venter.some((q) => q.id === id)) venter.push({ id, type, N });
      if (dim) { c.fillStyle = "rgb(8 12 30 / .52)"; c.fillRect(x - r, y - r, 2 * r, 2 * r); } c.restore();
      if (type === "magnet") { c.strokeStyle = `rgb(120 255 200 / ${dim ? 0.3 : 0.5})`; c.lineWidth = 1.5; for (const q of [1.35, 1.75]) for (const m of [-1, 1]) { c.beginPath(); c.ellipse(x + m * r * q * 0.52, y, r * q * 0.52, r * q * 0.8, 0, 0, TAU); c.stroke(); } }
if (type === "rust") bane(x, y, r, dim);
    }
    // Den lille stasjonen går i bane rundt planeten. Halve banen er skjult bak den.
    function bane(x, y, r, dim) {
      c.save(); c.translate(x, y); c.rotate(-0.35); c.strokeStyle = `rgb(255 205 150 / ${dim ? 0.35 : 0.75})`; c.lineWidth = 1.6; c.setLineDash([5, 5]); c.beginPath(); c.ellipse(0, 0, r * 1.55, r * 0.42, 0, -0.42, Math.PI + 0.42); c.stroke(); c.setLineDash([]);
      const q = LA.banestasjon(), m = 0.055 * r, a = 0.62; c.translate(r * 1.55 * Math.cos(a), r * 0.42 * Math.sin(a)); c.rotate(0.6); if (dim) c.globalAlpha = 0.6; c.drawImage(q.k, q.u[0] * m, -q.u[3] * m, (q.u[1] - q.u[0]) * m, (q.u[3] - q.u[2]) * m); c.restore();
    }
    // Romstasjonen fra brettene, med en port på hver side og solceller på lange armer
    function stasjon(x, y, r, dim) {
      const q = LA.romstasjon(), m = r / 74; lys(x, y, r * 1.8, "110 160 255", 0.45); c.save(); c.translate(x, y); c.rotate(-0.14); c.scale(m, m); c.imageSmoothingQuality = "high";
      for (const s of [-1, 1]) for (const v of [-30, 30]) {
        boks(s > 0 ? 40 : -128, v - 1.6, 88, 3.2, 1, "#8c97b8"); const a = s > 0 ? 66 : -126, g = c.createLinearGradient(a, v - 15, a + 60, v + 15); g.addColorStop(0, "#5a92ee"); g.addColorStop(0.5, "#234a9c"); g.addColorStop(1, "#101f4c"); boks(a, v - 15, 60, 30, 2, g, "#0b1024", 2);
        c.strokeStyle = "rgb(190 215 255 / .5)"; c.lineWidth = 1; c.beginPath(); for (let i = 1; i < 6; i++) { c.moveTo(a + i * 10, v - 15); c.lineTo(a + i * 10, v + 15); } c.moveTo(a, v); c.lineTo(a + 60, v); c.stroke();
      }
      for (const s of [1, -1]) { c.save(); c.scale(s, 1); c.beginPath(); c.rect(-61, -60, 61.5, 120); c.clip(); c.drawImage(q.k, -56 + q.u[0], -q.u[3], q.u[1] - q.u[0], q.u[3] - q.u[2]); c.restore(); }
      const g = c.createLinearGradient(-50, -48, 50, 48); g.addColorStop(0.3, "rgb(6 10 32 / 0)"); g.addColorStop(1, "rgb(6 10 32 / .6)"); boks(-56, -48, 112, 96, 6, g); if (dim) for (const [a, d, e, h] of [[-56, -48, 112, 96], [-126, -45, 60, 30], [-126, 15, 60, 30], [66, -45, 60, 30], [66, 15, 60, 30]]) boks(a, d, e, h, 4, "rgb(8 12 30 / .45)"); c.restore();
    }
    function komet(x, y, r, dim) {
      c.save(); if (dim) c.globalAlpha = 0.45; c.globalCompositeOperation = "lighter"; for (const [b, l, f] of [[1, 4.6, "90 190 255"], [0.6, 3.6, "190 235 255"]]) { const g = c.createLinearGradient(x, y, x + l * r, y - l * r * 0.32); g.addColorStop(0, `rgb(${f} / .6)`); g.addColorStop(1, `rgb(${f} / 0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x - 0.2 * r, y - b * r * 0.7); c.lineTo(x + l * r, y - l * r * 0.32); c.lineTo(x + 0.2 * r, y + b * r * 0.7); c.fill(); }
      c.restore(); klode(x, y, r * 0.72, "is", dim);
    }
    const sted = (p, dim) => (p.type === "stasjon" ? stasjon(p.x, p.y, p.r, dim) : klode(p.x, p.y, p.r, p.type, dim));
    const kurve = (p) => [(NORDLYS.x + p.x) / 2 + (p.y - NORDLYS.y) * 0.25, (NORDLYS.y + p.y) / 2 - (p.x - NORDLYS.x) * 0.15];
    function rute(p, farge, l, forskyv = 0) { c.strokeStyle = farge; c.lineWidth = l; c.setLineDash([3, 9]); c.lineDashOffset = forskyv; c.lineCap = "round"; c.beginPath(); c.moveTo(NORDLYS.x, NORDLYS.y); c.quadraticCurveTo(...kurve(p), p.x, p.y); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = "butt"; }
    function rommet_(...farger) {   // himmelen fyller hele skjermen, ikke bare flaten
      c.setTransform(T.px, 0, 0, T.px, 0, 0); const g = c.createLinearGradient(0, 0, T.b, T.h); farger.forEach((f, i) => g.addColorStop(i / 2, f)); c.fillStyle = g; c.fillRect(0, 0, T.b, T.h);
      for (let i = 0; i < 260; i++) { c.globalAlpha = 0.25 + 0.7 * tilf(i + 4); c.fillStyle = "#fff"; c.beginPath(); c.arc(tilf(i) * T.b, tilf(i + 500) * T.h, 0.4 + 1.3 * tilf(i + 900) ** 3, 0, TAU); c.fill(); } c.globalAlpha = 1; enhet();
    }

    // ---------- Stjernekartet ----------
    function stjernehimmel() {   // samme himmel som på Romstasjonen
      if (himmel?.b !== T.b || himmel.h !== T.h) himmel = { b: T.b, h: T.h, k: LA.himmel({ rom: true, topp: "#050a1c", midt: "#0b1738", bunn: "#1a1440", sky: "#3f62d0", taake: "#8a5ad0" }, T.b, T.h, flekk) };
      c.setTransform(T.px, 0, 0, T.px, 0, 0); c.drawImage(himmel.k, -T.b * 0.125, 0, T.b * 1.25, T.h); c.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.4 + 0.6 * tilf(i + 4); c.beginPath(); c.arc(tilf(i) * T.b, tilf(i + 500) * T.h, 0.5 + 1.1 * tilf(i + 900) ** 3, 0, TAU); c.fill(); } c.globalAlpha = 1; enhet();
    }
    function tegnKart() {
      stjernehimmel(); lys(340, 270, 430, "40 190 160", 0.16); lys(850, 190, 480, "70 110 255", 0.2); lys(1090, 610, 420, "170 70 220", 0.2);
      c.strokeStyle = "rgb(127 231 255 / .07)"; c.lineWidth = 1; for (let r = 170; r < FLATE.kart.b * 0.65; r += 130) { c.beginPath(); c.ellipse(NORDLYS.x, NORDLYS.y, r, r * 0.6, 0, 0, TAU); c.stroke(); }
      for (const v of L.VERDENER) { const p = STEDER[v.id]; if (!p.punkter) rute(p, R.verdenApen(v.id) ? "rgb(255 209 102 / .9)" : "rgb(150 170 220 / .4)", 2.5); }
      lys(NORDLYS.x, NORDLYS.y, 200, "90 160 255", 0.45); c.save(); c.translate(NORDLYS.x, NORDLYS.y); c.scale(1.75, -1.75); window.DRAAPE_INTRO.nordlys({ c, flekk }, 0, 0, 0.08, { tid: 1, motor: R.flyr() ? 1 : 0, lys: 0.9, hull: !R.verdenKlar("gruva"), luke: 1 }); c.restore();
      { const p = STEDER.uke; komet(p.x, p.y, p.r, !!R.ukeStengt()); }
      for (const v of L.VERDENER) {
        const p = STEDER[v.id]; if (!p.punkter) { const apen = R.verdenApen(v.id); sted(p, !apen); if (!apen && !brett(v.id).some((b) => !R.stengt(b))) laas(p.x, p.y, 20); continue; }
        for (const b of brett(v.id)) { const [x, y, r, type] = p.punkter[b.id]; if (!R.stengt(b)) { klode(x, y, r, type); continue; } c.setLineDash([5, 7]); c.strokeStyle = "rgb(150 170 220 / .55)"; c.lineWidth = 2; c.fillStyle = "rgb(20 28 60 / .6)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]); }
      }
    }
    // Der Dråpen venter ved et sted
    const ved = (v) => { const p = STEDER[v]; return p ? [p.x + p.r + 34, p.y - p.r * 0.75] : [NORDLYS.x - 60, NORDLYS.y + 112]; };
    function flytt(dt, rolig) {
      const [x, y] = ved(mot), dx = x - skip.x, dy = y - skip.y, d = Math.hypot(dx, dy);
      if (rolig || d < 1) { skip.x = x; skip.y = y; skip.fart = 0; } else { const f = Math.min(d, Math.min(520, 60 + d * 3) * dt); skip.x += (dx / d) * f; skip.y += (dy / d) * f; skip.fart = d; }
      const vil = skip.fart > 45 ? (Math.atan2(dx, -dy) * 180) / Math.PI : 0, a = ((vil - skip.v + 540) % 360) - 180; skip.v += a * Math.min(1, dt * 9);
    }

    // ---------- Rommene i Nordlys. inn() er det som skjer når eleven går inn. Uten inn er rommet stengt. ----------
    const deler = () => { const d = R.deler().filter((q) => q.kapittel === (R.flyr() ? 2 : 1)), n = d.filter((q) => q.funnet).length; return !R.flyr() ? `${n} av ${d.length} deler er funnet` : n < d.length ? "Nordlys kan fly!" : "Klar for å finne Sørlys"; };
    const ROM = [
      { id: "motor", navn: "Motorrommet", x: 92, y: 200, b: 250, h: 175, under: deler, inn: () => H.logg("deler"), tegn(x, y) {
        const alle = R.deler(); for (const m of [0, 1]) { const u = x + 72 + m * 106; boks(u - 38, y + 58, 76, 46, 10, "#59648a", "#0b1024", 3); c.fillStyle = "#39415f"; c.beginPath(); c.moveTo(u - 14, y + 104); c.lineTo(u + 14, y + 104); c.lineTo(u + 24, y + 130); c.lineTo(u - 24, y + 130); c.fill(); if (R.flyr()) lys(u, y + 134, 40, "90 170 255", 0.9); }
        alle.forEach((d, i) => { const u = x + 73 + i * 26; c.fillStyle = d.funnet ? "#7dffb2" : "#2a3354"; c.strokeStyle = "#0b1024"; c.lineWidth = 2; c.beginPath(); c.arc(u, y + 81, 7, 0, TAU); c.fill(); c.stroke(); if (d.funnet) lys(u, y + 81, 18, "90 255 160", 0.8); }); } },
      { id: "lab", navn: "Laboratoriet", x: 92, y: 392, b: 250, h: 180, under: () => (R.oktIdag() ? R.gjort() : `Dagens trening: ◆ +${L.LONN}`), inn: () => H.skole(""), tegn(x, y) {
        for (const [i, f] of ["#7dffb2", "#ff9be8", "#7fe7ff"].entries()) { const u = x + 70 + i * 52; c.fillStyle = f; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(u - 7, y + 66); c.lineTo(u + 7, y + 66); c.lineTo(u + 7, y + 100); c.lineTo(u + 21, y + 152); c.lineTo(u - 21, y + 152); c.lineTo(u - 7, y + 100); c.fill(); c.globalAlpha = 1; lys(u, y + 138, 36, "190 230 255", 0.5); } } },
      { id: "hangar", navn: "Hangaren", x: 360, y: 185, b: 330, h: 395, under: () => `◆ ${R.saldo()} å bruke`, inn: () => H.hangar(), tegn(x, y, b) { const m = x + b / 2; c.fillStyle = "#525c7c"; c.fillRect(m - 7, y, 14, 70); c.fillRect(m - 30, y + 65, 60, 16); c.strokeStyle = "#0b1024"; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(m + s * 14, y + 78); c.lineTo(m + s * 40, y + 205); c.stroke(); } lys(m, y + 235, 170, "120 160 255", 0.6); }, etter: () => draapen(525, 432, 24, 0, false) },
      { id: "krana", navn: "Krana", x: 708, y: 178, b: 235, h: 190, under: () => (L.KRAN.every((k) => R.kranStengt(k)) ? "Klar Månen først" : `★ ${R.kranstjerner()}/${3 * L.KRAN.length}`), inn: () => o.krana(), tegn(x, y) { c.strokeStyle = "#8a7440"; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 42, y + 168); c.lineTo(x + 42, y + 56); c.lineTo(x + 182, y + 56); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(x + 160, y + 56); c.lineTo(x + 160, y + 108); c.stroke(); boks(x + 137, y + 108, 46, 38, 4, "#7a5630", "#2a1606", 3); } },
      { id: "logg", navn: "Loggboka", x: 708, y: 386, b: 235, h: 190, under: () => `${R.logg().length} av ${L.LOGG.length} sider`, inn: () => H.logg(), tegn(x, y) { for (const m of [-1, 1]) { c.save(); c.translate(x + 117, y + 102); c.transform(1, m * 0.12, 0, 1, 0, 0); boks(m > 0 ? 0 : -62, -38, 62, 80, 4, "#fff4dc", "#5a3a1a", 3); c.fillStyle = "#b8a98a"; for (let i = 0; i < 5; i++) c.fillRect(m > 0 ? 9 : -53, -25 + i * 12, 44, 3); c.restore(); } } },
      { id: "broa", navn: "Broa", x: 962, y: 190, b: 320, h: 390, under: () => "Til stjernekartet", inn: () => o.gaa("meny"),
        form() { c.beginPath(); c.moveTo(962, 190); c.quadraticCurveTo(1180, 205, 1282, 382); c.quadraticCurveTo(1180, 565, 962, 580); c.closePath(); },
        tegn() { c.fillStyle = "#0a1434"; c.fillRect(962, 190, 320, 390); for (let i = 0; i < 60; i++) { c.fillStyle = "rgb(255 255 255 / .7)"; c.fillRect(962 + 320 * tilf(i + 2), 190 + 390 * tilf(i + 99), 1.6, 1.6); } for (const v of L.VERDENER) { const p = STEDER[v.id]; if (!p.punkter) sted({ ...p, x: 975 + p.x * 0.235, y: 248 + p.y * 0.36, r: p.r * 0.36 }, !R.verdenApen(v.id)); } c.fillStyle = "#2b3860"; c.fillRect(962, 520, 330, 70); } },
    ];
    function tegnSkip() {
      rommet_("#050a1c", "#0b1838", "#171238"); lys(1090, 150, 420, "70 110 255", 0.2); klode(1190, 700, 210, "maane"); c.lineJoin = "round";
      c.fillStyle = "#2c5fb8"; c.strokeStyle = "#0b1024"; c.lineWidth = 5; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(110, 388 + m * 200); c.lineTo(40, 388 + m * 300); c.lineTo(190, 388 + m * 300); c.lineTo(330, 388 + m * 210); c.fill(); c.stroke(); }
      c.beginPath(); c.moveTo(60, 175); c.lineTo(930, 150); c.quadraticCurveTo(1200, 175, 1318, 380); c.quadraticCurveTo(1200, 590, 930, 625); c.lineTo(60, 600); c.quadraticCurveTo(30, 390, 60, 175); c.closePath(); const g = c.createLinearGradient(0, 150, 0, 625); g.addColorStop(0, "#eef2ff"); g.addColorStop(0.5, "#9aa6c8"); g.addColorStop(1, "#414b6d"); c.fillStyle = g; c.fill(); c.lineWidth = 7; c.stroke();
      for (const r of ROM) {
        const { x, y, b, h } = r, form = r.form || (() => { c.beginPath(); c.roundRect(x, y, b, h, 14); }); form(); c.fillStyle = r.inn ? "#16224a" : "#0c1328"; c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 5; c.stroke();
        c.save(); form(); c.clip(); if (r.inn) lys(x + b / 2, y, b * 0.6, "150 185 255", 0.5); if (!r.form) { c.fillStyle = r.inn ? "#2b3860" : "#182040"; c.fillRect(x, y + h - 26, b, 26); } r.tegn(x, y, b, h); c.restore();
      }
      if (!R.verdenKlar("gruva")) { lys(205, 185, 70, "255 130 60", 0.8); c.fillStyle = "#070a16"; c.beginPath(); for (let i = 0; i < 11; i++) { const a = (i * TAU) / 11, r = i % 2 ? 13 : 24; c.lineTo(205 + r * Math.cos(a), 182 + r * Math.sin(a) * 0.6); } c.fill(); }
      else { boks(170, 172, 72, 20, 5, "#d5dcef", "#0b1024", 2.5); c.fillStyle = "#0b1024"; for (const x of [177, 235]) for (const y of [177, 187]) c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }   // titanplata
    }

    // ---------- Bildet. Alt som står stille, tegnes én gang og kopieres. ----------
    function maal(flate, id) {
      const f = FLATE[flate], passer = Math.min(T.b / f.b, T.h / f.h); k = passer >= 0.7 ? passer : Math.max(0.75, Math.min(1, T.h / f.h));
      const e = $(id); if (e.style.getPropertyValue("--k") !== String(k)) e.style.setProperty("--k", k); const r = e.getBoundingClientRect(), s = T.lerret.getBoundingClientRect(); ox = r.left - s.left; oy = r.top - s.top;
    }
    function tegn(dt, modus, rolig) {
      const kart = modus === "meny" || modus === "skole"; tid += dt; if (modus === "meny" || modus === "skip") maal(kart ? "kart" : "skip", kart ? "rs-baner" : "rs-rom");
      const ny = venter.shift(); if (ny) { malte[ny.id] = LA.klode(ny.type, KLODE[ny.type][3].split(" ").map(Number), ny.N); nokkel = ""; }
      const n = [kart, k, ox, oy, T.b, T.h, T.px, BANER.map((b) => (R.stengt(b) ? 0 : beste[b.id] ? 2 : 1)).join(""), R.deler().map((d) => +d.funnet).join(""), R.ukeStengt()].join();
      if (n !== nokkel) { nokkel = n; lerret.width = T.lerret.width; lerret.height = T.lerret.height; c = lerret.getContext("2d"); (kart ? tegnKart : tegnSkip)(); c = G.c; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.drawImage(lerret, 0, 0); enhet();
      if (kart) { flytt(dt, rolig); const p = STEDER[mot]; if (p && !p.punkter && mot !== "uke" && !rolig) rute(p, "rgb(255 236 170 / .9)", 3, -tid * 30); draapen(skip.x, skip.y + (rolig ? 0 : 3 * Math.sin(tid * 1.7)), 4.6, skip.v, skip.fart > 45); }
      else for (const r of ROM) r.etter?.();
      const v = c.createRadialGradient(FLATE.kart.b / 2, 384, 420, FLATE.kart.b / 2, 384, 900); v.addColorStop(0, "rgb(2 4 14 / 0)"); v.addColorStop(1, "rgb(2 4 14 / .6)"); c.setTransform(T.px * k, 0, 0, T.px * k, ox * T.px, oy * T.px); c.fillStyle = v; c.fillRect(-ox / k, -oy / k, T.b / k, T.h / k);
    }

    // ---------- Knappene og navnene ----------
    const antall = (st) => (st || []).filter(Boolean).length, pos = (x, y, r) => `style="--x:${Math.round(x)};--y:${Math.round(y)}${r ? `;--r:${r}` : ""}"`, tall = (x) => Sim.komma(x, 1);
    function node(b, x, y, neste) {
      const g = beste[b.id], st = R.stengt(b), i = BANER.indexOf(b), n = antall(g?.st), om = st || (g ? `${tall(g.t)} s · ${tall(g.brukt)} s gass · ${g.kry || 0}/3 krystaller${R.gull(b.id) ? " · Gullring!" : R.prove(b.id) ? " · regneprøven er bestått" : " · regneprøven gjenstår"}` : "Ikke klart ennå"), okt = st.startsWith("Ta økt") && !R.oktIdag(b.verden);
      return `<div class="rs-node${neste || okt ? " neste" : ""}${R.gull(b.id) ? " gull" : R.solv(b.id) ? " solv" : ""}" ${pos(x, y)}><button type="button" ${okt ? `data-okt="${b.verden}"` : `data-i="${i}"`} aria-label="${i + 1}. ${b.navn}. ${g ? `${n} av 3 stjerner. ` : ""}${om}"${st && !okt ? " disabled" : ""}>${st && b.verden === "ekstra" ? "?" : i + 1}</button>${st ? "" : `<span class="rs-st" aria-hidden="true">${[0, 1, 2].map((q) => (g?.st[q] ? "★" : "<i>★</i>")).join("")}</span>${g ? `<span class="rs-kb${g.kry === 3 ? " alle" : ""}" aria-hidden="true">◆${g.kry || 0}</span>` : ""}`}<span class="rs-lapp" aria-hidden="true"><b>${b.navn}</b>${neste && !R.stjerner() && !o.aapnet.length && !i ? "Begynn her" : om}</span></div>`;
    }
    function visKart() {
      let ut = `<button type="button" class="rs-nordlys" id="rs-ombord" ${pos(NORDLYS.x, NORDLYS.y)}><span class="rs-navn"><b>Nordlys</b><small>Gå om bord</small></span></button>`;
      { const u = DRAAPE_UKE.uke(), p = STEDER.uke, g = beste[u.id], las = R.ukeStengt(), under = las || (g ? `${[0, 1, 2].map((i) => (g.st[i] ? "★" : "☆")).join("")} ${Sim.komma(L.sumUke(g), 2)} s` : "Nytt: ◆ +3");
        ut += `<div data-sted="uke"><button type="button" class="rs-klode rs-uke" data-uke="1" ${pos(p.x, p.y, p.r)}${las ? " disabled" : ""}><span class="rs-navn tett"><b>Ukens oppdrag</b><small>Uke ${u.nr}: ${DRAAPE_UKE.navn(u)}</small><small class="gul">${under}</small></span></button></div>`; }
      for (const v of L.VERDENER) {
        const p = STEDER[v.id], alle = brett(v.id), apen = R.verdenApen(v.id), synlige = apen ? alle : alle.filter((b) => !R.stengt(b)), neste = alle.find((b) => !R.stengt(b) && !beste[b.id]);
        if (p.punkter) { ut += `<div role="group" aria-label="${v.navn}" data-sted="${v.id}"><div class="rs-navn fri" ${pos(1262, 305)}><b>${v.navn}</b><small>${v.om}</small></div>${alle.map((b) => node(b, p.punkter[b.id][0], p.punkter[b.id][1], b === neste)).join("")}</div>`; continue; }
        const navn = `<b>${v.navn}</b><small>${v.om}${v.fag === "f2" ? " · Fysikk 2" : ""}</small>${apen ? `<small class="gul">★ ${alle.reduce((a, b) => a + antall(beste[b.id]?.st), 0)}/${3 * alle.length} <span class="rs-kr">◆ ${alle.reduce((a, b) => a + (beste[b.id]?.kry || 0), 0)}/${3 * alle.length}</span></small>` : H.laas(v)}`;
        const nr = synlige.map((b, i) => { const a = Math.PI * (0.5 - 0.29 * (i - (synlige.length - 1) / 2)); return node(b, p.x + Math.cos(a) * p.r * 1.12, p.y + Math.sin(a) * p.r * 1.12, b === neste); }).join("");
        ut += `<div role="group" aria-label="${v.navn}" data-sted="${v.id}">${apen ? (H.nesteOkt(v) && !R.oktIdag(v.id) ? `<button type="button" class="rs-klode rs-laas" data-okt="${v.id}" ${pos(p.x, p.y, p.r)}><span class="rs-navn">${navn}<small class="gul">${H.nesteOkt(v)}</small></span></button>` : `<div class="rs-klode" ${pos(p.x, p.y, p.r)}><span class="rs-navn">${navn}${H.nesteOkt(v) ? `<small>${H.nesteOkt(v)}</small>` : ""}</span></div>`) : `<button type="button" class="rs-klode rs-laas" data-verden="${v.id}" ${pos(p.x, p.y, p.r)}><span class="rs-navn${synlige.length ? "" : " tett"}">${navn}</span></button>`}${nr}</div>`;
      }
      $("rs-baner").innerHTML = ut; $("rs-ombord").onclick = () => o.gaa("skip"); H.visStatus();
      mot = beste[o.bane().id] || o.bane() !== BANER[0] ? (o.bane().uke ? "uke" : o.bane().verden) : null;
    }
    function visSkip() {
      $("rs-rom").innerHTML = ROM.map((r) => `<button type="button" class="rs-ett-rom${r.form ? " broa" : ""}" data-rom="${r.id}" style="--x:${r.x};--y:${r.y};--b:${r.b};--h:${r.h}"${r.inn ? "" : " disabled"}><b>${r.navn}</b><small>${r.under()}</small></button>`).join(""); H.visStatus();
    }
    // Er kartet større enn skjermen, rulles det til stedet der eleven var sist
    function finnFram() { maal("kart", "rs-baner"); const m = $("rs-meny"), p = STEDER[mot] || NORDLYS; m.scrollLeft = p.x * k - m.clientWidth / 2; m.scrollTop = p.y * k - m.clientHeight / 2; }
    const hvor = (e) => { const v = e.target.closest?.("[data-sted]")?.dataset.sted; if (v) mot = v; };
    $("rs-baner").addEventListener("pointerover", hvor); $("rs-baner").addEventListener("focusin", hvor);
    $("rs-baner").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b?.dataset.uke) o.velg(DRAAPE_UKE.bane()); else if (b?.dataset.verden || b?.dataset.okt) H.skole(b.dataset.verden || b.dataset.okt); else if (b?.dataset.i) o.velg(BANER[+b.dataset.i]); });
    $("rs-rom").addEventListener("click", (e) => { const r = ROM.find((q) => q.id === e.target.closest("button")?.dataset.rom); r?.inn?.(); });
    return { tegn, visKart, visSkip, finnFram, ROM };
  }
  window.DRAAPE_KART = { lag, STEDER, FLATE };
})();
