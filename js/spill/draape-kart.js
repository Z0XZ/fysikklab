// Siste dråpe: stjernekartet (der brettene velges) og rommene i Nordlys.
//
// Slik utvides spillet:
//   Ny verden:   én linje i VERDENER i draape-lager.js, brettene i draape-fysikk.js og én linje i STEDER her.
//   Nytt kapittel: én linje i KAPITLER her, med et midtpunkt. Kartet blir så bredt som kapitlene krever.
// Kartet har ingen rute: Eleven velger rekkefølgen selv, så linjene går fra midten av kapitlet og ut til hvert sted. PAR er steder som hører sammen.
//   Nytt rom:    én linje i ROM her, med en tegning og hva som skjer når eleven går inn. Er skipet fullt, økes FLATE.skip.b.
// Kartet er 768 enheter høyt og fyller høyden på skjermen. Det rulles mot høyre, ett kapittel om gangen. Rommene er i en flate på 1366 × 768.
// Lerretet tegner bildene, og knappene og navnene er vanlig HTML oppå, så kartet virker med tastatur og skjermleser.
(function () {
  "use strict";
  const TAU = Math.PI * 2, L = window.DRAAPE_LAGER, FLATE = { kart: { h: 768 }, skip: { b: 1366, h: 768 } };

  // x er der kapitlet begynner, og midt er stedet linjene går ut fra (en id i STEDER, «nordlys» eller «fyret»). ukjent er plassen til verdener som ikke er laget ennå: [x, y, r].
  const KAPITLER = [
    { navn: "Få Nordlys til å fly", under: "Fysikk 1", x: 0, midt: "maanen" },
    { navn: "Leter etter Sørlys", under: "Fysikk 2 – prøv deg gjerne", x: 1250, midt: "nordlys", fag: "Fysikk 2" },
    { navn: "Tenn Fyret", under: "Fysikk 1", x: 2500, midt: "fyret" },
    { navn: "Send signalet", under: "Fysikk 2 – prøv deg gjerne", x: 3750, midt: "ringen", fag: "Fysikk 2" },
  ];
  const NORDLYS = [{ x: 425, y: 195 }, { x: 1875, y: 290 }];   // før og etter at skipet er reparert

  const FYRET = { x: 3110, y: 330, r: 88 };   // lyser når de tre verdenene i kapittel 3 er klare

  // type er tegningen (se KLODE og SAER). Bonusbrettene er ikke en verden på kartet: Hvert av dem har sin egen plass, med id-en til brettet.
  const STEDER = {
    maanen: { x: 640, y: 355, r: 82, type: "maane" }, gruva: { x: 190, y: 235, r: 60, type: "gruve" }, stormen: { x: 205, y: 470, r: 58, type: "storm" },
    rommet: { x: 890, y: 215, r: 54, type: "stasjon" }, isen: { x: 930, y: 480, r: 52, type: "isen" }, frost: { x: 1078, y: 345, r: 48, type: "frost" },
    magnet: { x: 1500, y: 235, r: 56, type: "magnet" }, planet: { x: 2235, y: 235, r: 60, type: "rust" }, vrak: { x: 2300, y: 475, r: 56, type: "vrak" },
    kraft: { x: 2715, y: 235, r: 60, type: "kraft" }, skred: { x: 2745, y: 480, r: 58, type: "skred" }, stjerna: { x: 3480, y: 330, r: 58, type: "stjerne" },
    ringen: { x: 4310, y: 340, r: 80, type: "ring" }, mork: { x: 3965, y: 445, r: 56, type: "mork" }, rela: { x: 4665, y: 250, r: 58, type: "rela" },
    ekstra1: { x: 425, y: 490, r: 36, type: "maane", bonus: true }, ekstra2: { x: 1610, y: 490, r: 38, type: "nordlys", bonus: true }, ekstra3: { x: 2010, y: 495, r: 38, type: "is", bonus: true },
  };
  const PAR = [["isen", "frost"]];   // begge krever smeltebrenneren
  // Fargene til klodene: lys side, midten, skyggesiden og gløden. Overflata males av klode() i draape-landskap.js, og fargene her vises til den er klar.
  const KLODE = {
    maane: ["#e6eafc", "#8d94bd", "#1f2447", "150 170 230"], gruve: ["#e8b074", "#8a5428", "#26120a", "255 160 80"], storm: ["#ffeaa8", "#c39a3e", "#3d2c10", "255 220 110"],
    magnet: ["#b8ffe2", "#279a74", "#06281e", "80 255 180"], rust: ["#ffc79a", "#c0603f", "#3a1530", "255 130 110"], is: ["#dff4ff", "#4a8ac0", "#122250", "110 180 255"],
    isen: ["#f4fcff", "#8cc4e4", "#1c4468", "160 220 255"], vrak: ["#7ab0b4", "#1f5a66", "#04141c", "80 210 220"], frost: ["#fff6c0", "#c8b45a", "#1c3050", "240 225 130"],
    nordlys: ["#d6ffe8", "#5c9c84", "#12302a", "110 255 190"], kraft: ["#c8b8a0", "#5a5468", "#141428", "255 190 110"], skred: ["#fff0e8", "#b0705c", "#3a1a2a", "255 180 150"],
  };

  const FOTO = ["vrakplanet", "sorlys-mork", "sorlys-lys", "stjerne-gul", "ringen", "morkestasjonen", "fyret-mork", "fyret-lys"];

  function lag(o) {   // o: { T, BANER, beste, aapnet, H (hangaren), krana(), velg(bane), gaa(modus), bane() }
    const { T, BANER, beste, H } = o, R = H.regler, G = T.tegner, { flekk, tilf } = G, $ = (id) => document.getElementById(id), brett = (v) => BANER.filter((b) => b.verden === v);
    const lerret = document.createElement("canvas"); let c = G.c, k = 1, ox = 0, oy = 0, nokkel = "", mot = null, tid = 0, himmel = null, forst = true;
    const LA = window.DRAAPE_LANDSKAP, IN = window.DRAAPE_INTERIOR, malte = {}, venter = [];   // malte: bildene av klodene. venter: de som skal males, én i hvert bilde, så kartet vises med en gang
    const skip = { x: 0, y: 0, v: 0, fart: 0 }, flate = $("rs-meny"), nl = () => NORDLYS[R.flyr() ? 1 : 0];
    const stedAv = (b) => { const id = String(b.id).replace(/^ny-/, ""); return b.uke || b.fritt || b.egen ? null : STEDER[b.verden] ? b.verden : STEDER[id] ? id : null; };
    const kapAv = (x) => KAPITLER.reduce((a, q, i) => (q.x <= x ? i : a), 0), iKap = (i) => BANER.filter((b) => STEDER[stedAv(b)] && kapAv(STEDER[stedAv(b)].x) === i), apent = (id) => (STEDER[id].bonus ? !R.stengt(BANER.find((b) => b.id === id)) : R.verdenApen(id));

    // ---------- Tegnehjelp (i enheter på flaten, y nedover) ----------
    const enhet = () => c.setTransform(T.px * k, 0, 0, T.px * k, ox * T.px, oy * T.px);
    const lys = (x, y, r, f, a = 1) => { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = a; c.drawImage(flekk(f), x - r, y - r, 2 * r, 2 * r); c.restore(); };
    const boks = (x, y, b, h, r, f, s, l = 1) => { c.beginPath(); c.roundRect(x, y, b, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = l; c.stroke(); } };
    const laas = (x, y, s, f = "#dbe3fa") => { c.strokeStyle = f; c.lineWidth = s * 0.28; c.beginPath(); c.arc(x, y - s * 0.15, s * 0.42, Math.PI, 0); c.stroke(); boks(x - s * 0.65, y - s * 0.15, s * 1.3, s, s * 0.18, f); };
    // Dråpen med utseendet fra hangaren. Tegnes rett på skjermen, for figuren hører til tegningen av spillet.
    function draapen(x, y, m, vinkel, gass) { T.forskyv = 0; T.kam = { x: 0, y: 0, h: T.h / (m * k) }; const [a, b] = T.tilBane(ox + x * k, oy + y * k); G.skip(a, b - 4, vinkel, gass ? "vis" : false); enhet(); }

    function klode(x, y, r, type, dim, uten) {   // uten: uten stasjonen i bane rundt
      const P = KLODE[type]; lys(x, y, r * 1.9, P[3], dim ? 0.18 : 0.5); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const g = c.createRadialGradient(x - r * 0.45, y - r * 0.5, r * 0.1, x, y, r * 1.15); g.addColorStop(0, P[0]); g.addColorStop(0.5, P[1]); g.addColorStop(1, P[2]); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      const N = r > 100 ? 640 : 320, id = type + N; if (malte[id]) { c.imageSmoothingQuality = "high"; c.drawImage(malte[id], x - r, y - r, 2 * r, 2 * r); } else if (!venter.some((q) => q.id === id)) venter.push({ id, type, N });
      if (dim) { c.fillStyle = "rgb(8 12 30 / .52)"; c.fillRect(x - r, y - r, 2 * r, 2 * r); } c.restore();
      if (type === "magnet") { c.strokeStyle = `rgb(120 255 200 / ${dim ? 0.3 : 0.5})`; c.lineWidth = 1.5; for (const q of [1.35, 1.75]) for (const m of [-1, 1]) { c.beginPath(); c.ellipse(x + m * r * q * 0.52, y, r * q * 0.52, r * q * 0.8, 0, 0, TAU); c.stroke(); } }
if (type === "rust" && !uten) bane(x, y, r, dim);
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
    // Planeten med sørlys rundt polen og Sørlys foran, begge fra Blender. Skipet er mørkt til verdenen er klar.
    function vrak(x, y, r, dim) {
      const f = LA.foto("vrakplanet"), s = LA.foto(R.verdenKlar("vrak") ? "sorlys-lys" : "sorlys-mork"), q = r * 1.16; if (!f) { klode(x, y, r, "vrak", dim); return; } lys(x, y, r * 1.9, KLODE.vrak[3], dim ? 0.18 : 0.42); c.save(); c.imageSmoothingQuality = "high"; c.drawImage(f, x - q, y - q, 2 * q, 2 * q); if (dim) { c.fillStyle = "rgb(8 12 30 / .5)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
      if (s) { const h = r * 1.5; c.translate(x + r * 0.72, y + r * 0.42); c.rotate(0.95); if (dim) c.globalAlpha = 0.6; c.drawImage(s, -h / 4, -h / 2, h / 2, h); } c.restore();
    }
    // Bildene fra Blender til kapittel 3 og 4. Til de er lastet, vises en enkel tegning.
    const bildet = (id, x, y, r, dim) => { const f = LA.foto(id); if (!f) return false; c.save(); c.imageSmoothingQuality = "high"; const h = r * 2, b = (h * f.naturalWidth) / f.naturalHeight; if (dim) c.filter = "brightness(.5)"; c.drawImage(f, x - b / 2, y - h / 2, b, h); c.restore(); return true; };
    const SAER = {
      vrak, stasjon,
      stjerne(x, y, r, dim) { lys(x, y, r * 2.6, "255 190 100", dim ? 0.3 : 0.75); if (bildet("stjerne-gul", x, y, r, dim)) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "#fffef2"); g.addColorStop(0.7, "#ffe9a0"); g.addColorStop(1, "#ffb648"); c.globalAlpha = dim ? 0.5 : 1; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; },
      ring(x, y, r, dim) { lys(x, y, r * 1.8, "110 160 255", dim ? 0.2 : 0.45); if (bildet("ringen", x, y, r * 1.12, dim)) return; c.save(); c.translate(x, y); if (dim) c.globalAlpha = 0.55; for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + 0.3; c.strokeStyle = "#7684b2"; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * Math.cos(a), r * Math.sin(a)); c.stroke(); } for (const [f, b] of [["#0b1024", 0.24], ["#5d6a96", 0.2], ["#dbe3fa", 0.06]]) { c.strokeStyle = f; c.lineWidth = r * b; c.beginPath(); c.arc(0, 0, r * 0.9, 0, TAU); c.stroke(); } c.fillStyle = "#8c97bd"; c.beginPath(); c.arc(0, 0, r * 0.2, 0, TAU); c.fill(); c.restore(); },
      mork(x, y, r, dim) { lys(x, y, r * 2, "140 80 255", dim ? 0.2 : 0.5); if (bildet("morkestasjonen", x, y, r * 1.1, dim)) return; c.save(); if (dim) c.globalAlpha = 0.55; c.beginPath(); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) * TAU) / 8; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); const g = c.createLinearGradient(x - r, y - r, x + r, y + r); g.addColorStop(0, "#4a5190"); g.addColorStop(1, "#12163a"); c.fillStyle = g; c.fill(); c.strokeStyle = "#8f86e0"; c.lineWidth = 3; c.stroke(); boks(x - r * 0.4, y - r * 0.32, r * 0.8, r * 0.64, 5, "#0a0c22", "#b48cff", 3); c.restore(); lys(x, y, r * 0.8, "160 90 255", dim ? 0.3 : 1); },
      // Simulatoren: stjernene slik de ser ut fra et skip nær lysfarten, samlet framover og blåere
      rela(x, y, r, dim) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "#070c24"; c.fill(); c.clip(); lys(x, y, r * 1.1, "120 170 255", dim ? 0.4 : 1); c.globalAlpha = dim ? 0.45 : 1; for (let i = 0; i < 70; i++) { const a = tilf(i) * TAU, q = 0.16 + 0.84 * tilf(i + 80) ** 0.8, l = 0.05 + 0.3 * q * tilf(i + 160); c.strokeStyle = q < 0.45 ? "#a8c8ff" : q < 0.75 ? "#ffffff" : "#ffb8a0"; c.lineWidth = 0.7 + 2 * q * tilf(i + 240); c.beginPath(); c.moveTo(x + r * q * Math.cos(a), y + r * q * Math.sin(a)); c.lineTo(x + r * (q + l) * Math.cos(a), y + r * (q + l) * Math.sin(a)); c.stroke(); } c.restore(); c.strokeStyle = dim ? "#4a5683" : "#aab6d8"; c.lineWidth = 5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = "#0b1024"; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r + 3, 0, TAU); c.stroke(); },
    };
    // Fyret står på en liten asteroide. Når det lyser, går strålene ut til begge sider og helt bort til Ringen.
    function fyret() {
      const { x, y, r } = FYRET, paa = R.fyret(), ty = y - r * 0.63; if (paa) for (const [a, l, b] of [[-0.035, 1500, 120], [Math.PI + 0.16, 820, 80]]) { c.save(); c.globalCompositeOperation = "lighter"; c.translate(x, ty); c.rotate(a); const g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, "rgb(255 236 170 / .5)"); g.addColorStop(1, "rgb(255 236 170 / 0)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, -5); c.lineTo(l, -b); c.lineTo(l, b); c.lineTo(0, 5); c.fill(); c.restore(); }
      lys(x, y, r * 2, "110 150 255", 0.35); if (!bildet(paa ? "fyret-lys" : "fyret-mork", x, y, r * 1.15, false)) { const flate = (p, f) => { c.beginPath(); p.forEach(([a, b]) => c.lineTo(x + a * r, y + b * r)); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 2.5; c.stroke(); }; flate([[-0.7, 0.62], [-0.3, 0.45], [0.35, 0.47], [0.72, 0.64], [0.4, 0.95], [-0.35, 0.98]], "#6d6a80"); flate([[-0.2, 0.5], [-0.12, -0.5], [0.12, -0.5], [0.2, 0.5]], "#e8ecfa"); for (const q of [-0.3, 0.1]) flate([[-0.14, q], [0.14, q], [0.17, q + 0.2], [-0.17, q + 0.2]], "#ff6a3d"); flate([[-0.1, -0.5], [-0.1, -0.74], [0.1, -0.74], [0.1, -0.5]], paa ? "#fff6d0" : "#20294f"); flate([[-0.14, -0.74], [0, -0.9], [0.14, -0.74]], "#ff6a3d"); }
      if (paa) { lys(x, ty, r * 1.1, "255 226 150", 1); lys(x, ty, r * 0.4, "255 250 230", 1); }
    }
    // Skipet som svarte på signalet
    function svaret() { const x = 4700, y = 520; lys(x, y, 70, "120 230 255", 0.7); c.save(); c.translate(x, y); c.rotate(-0.25); window.DRAAPE_INTRO.ukjent(c, 34); c.restore(); for (const [d, a] of [[0, 1], [13, 1], [26, 1]]) lys(x - 62 - d, y + 14, 9, "150 240 255", a); c.fillStyle = "#c8f6ff"; for (const d of [0, 13, 26]) c.fillRect(x - 64 - d, y + 12, 4, 4); c.fillRect(x - 108, y + 12, 16, 4); }
    const sted = (p, dim) => (SAER[p.type] ? SAER[p.type](p.x, p.y, p.r, dim) : klode(p.x, p.y, p.r, p.type, dim));
    // ---------- Stjernekartet ----------
    function stjernehimmel(u = 0.5) {   // samme himmel som på Romstasjonen. u er hvor langt kartet er rullet (0–1), og himmelen flytter seg litt med.
      if (himmel?.b !== T.b || himmel.h !== T.h) himmel = { b: T.b, h: T.h, k: LA.himmel({ rom: true, topp: "#050a1c", midt: "#0b1738", bunn: "#1a1440", sky: "#3f62d0", taake: "#8a5ad0" }, T.b, T.h, flekk) };
      c.setTransform(T.px, 0, 0, T.px, 0, 0); c.drawImage(himmel.k, -T.b * 0.25 * u, 0, T.b * 1.25, T.h); c.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { c.globalAlpha = 0.4 + 0.6 * tilf(i + 4); c.beginPath(); c.arc((((tilf(i) - (u - 0.5) * (0.5 + tilf(i + 60))) % 1) + 1) % 1 * T.b, tilf(i + 500) * T.h, 0.5 + 1.1 * tilf(i + 900) ** 3, 0, TAU); c.fill(); } c.globalAlpha = 1; enhet();
    }
    // Linjene går fra midten av hvert kapittel og ut til stedene i det. De er gule til de åpne stedene.
    function linjer() {
      c.lineWidth = 2; c.lineCap = "round";
      const linje = (p, q, r, s, lys_, prikker) => { const d = Math.hypot(q.x - p.x, q.y - p.y), ux = (q.x - p.x) / d, uy = (q.y - p.y) / d; if (d <= r + s || !synlig(Math.min(p.x, q.x), Math.max(p.x, q.x))) return; c.setLineDash(prikker); c.strokeStyle = lys_ ? "rgb(255 209 102 / .6)" : "rgb(150 170 220 / .36)"; c.beginPath(); c.moveTo(p.x + ux * r, p.y + uy * r); c.lineTo(q.x - ux * s, q.y - uy * s); c.stroke(); };
      KAPITLER.forEach((q, i) => {
        const M = q.midt === "nordlys" ? NORDLYS[1] : q.midt === "fyret" ? FYRET : STEDER[q.midt]; if (!M) return;
        for (const [id, p] of Object.entries(STEDER)) if (p !== M && kapAv(p.x) === i) linje(M, p, (M.r || 95) + 16, p.r + 14, apent(id), [3, 9]);
        if (q.midt === "nordlys" && !R.flyr() && synlig(M.x, M.x)) { c.setLineDash([5, 7]); c.strokeStyle = "rgb(150 170 220 / .5)"; c.beginPath(); c.ellipse(M.x, M.y, 100, 36, 0, 0, TAU); c.stroke(); }   // plassen Nordlys får når skipet er reparert
      });
      for (const [a, b] of PAR) linje(STEDER[a], STEDER[b], STEDER[a].r + 8, STEDER[b].r + 8, apent(a) && apent(b), []);
      c.setLineDash([]); c.lineCap = "butt";
    }
    const synlig = (a, b) => (b + 160) * k + ox > 0 && (a - 160) * k + ox < T.b;
    function tegnKart() {
      stjernehimmel(Math.min(1, Math.max(0, -ox / Math.max(1, bredde * k - T.b))));
      for (const [x, y, r, f, a] of [[340, 270, 430, "40 190 160", 0.16], [900, 190, 480, "70 110 255", 0.18], [1560, 560, 480, "60 220 170", 0.13], [2020, 230, 460, "210 90 110", 0.14], [2400, 520, 420, "60 170 200", 0.16], [2720, 260, 440, "230 150 70", 0.14], [2760, 520, 380, "230 110 110", 0.13], [3480, 330, 460, "255 180 80", 0.14], [3980, 470, 460, "140 80 240", 0.17], [4660, 260, 480, "80 120 255", 0.18]]) if (synlig(x - r, x + r)) lys(x, y, r, f, a);
      linjer();
      if (synlig(FYRET.x - 850, FYRET.x + 1500)) fyret(); if (R.signal() && synlig(4700, 4700)) svaret();
      const N = nl(); if (synlig(N.x, N.x)) { lys(N.x, N.y, 190, "90 160 255", 0.45); c.save(); c.translate(N.x, N.y); c.scale(1.75, -1.75); window.DRAAPE_INTRO.nordlys({ c, flekk }, 0, 0, 0.08, { tid: 1, motor: R.flyr() ? 1 : 0, lys: 0.9, hull: !R.verdenKlar("gruva"), luke: 1 }); c.restore(); }
      for (const [id, p] of Object.entries(STEDER)) { if (!synlig(p.x, p.x)) continue; const apen = apent(id); sted(p, !apen); if (!apen && (p.bonus || !brett(id).some((b) => !R.stengt(b)))) laas(p.x, p.y, p.bonus ? 14 : 20); }
      for (const [x, y, r] of KAPITLER.flatMap((q) => q.ukjent || [])) { if (!synlig(x, x)) continue; c.setLineDash([5, 7]); c.strokeStyle = "rgb(150 170 220 / .55)"; c.lineWidth = 2; c.fillStyle = "rgb(20 28 60 / .6)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.setLineDash([]); c.fillStyle = "#aebce6"; c.font = "700 30px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", x, y + 2); }
    }
    const byggStengt = () => (R.ukeStengt() && !o.egne() && !o.aapnet.includes("alt") ? "Klar «Rett ned» først" : "");
    // Der Dråpen venter ved et sted
    const ved = (v) => { const p = STEDER[v]; return p ? [p.x + p.r + 34, p.y - p.r * 0.75] : [nl().x + 128, nl().y - 26]; };
    function flytt(dt, rolig) {
      const [x, y] = ved(mot), dx = x - skip.x, dy = y - skip.y, d = Math.hypot(dx, dy);
      if (rolig || d < 1 || forst) { forst = false; skip.x = x; skip.y = y; skip.fart = 0; } else { const f = Math.min(d, Math.min(520, 60 + d * 3) * dt); skip.x += (dx / d) * f; skip.y += (dy / d) * f; skip.fart = d; }
      const vil = skip.fart > 45 ? (Math.atan2(dx, -dy) * 180) / Math.PI : 0, a = ((vil - skip.v + 540) % 360) - 180; skip.v += a * Math.min(1, dt * 9);
    }

    // ---------- Rommene i Nordlys. inn() er det som skjer når eleven går inn. Uten inn er rommet stengt. ----------
    const deler = () => { const d = R.deler().filter((q) => q.kapittel === (R.flyr() ? 2 : 1)), n = d.filter((q) => q.funnet).length; return !R.flyr() ? `${n} av ${d.length} deler er funnet` : R.motte() ? "Sørlys er funnet" : ["magnet", "planet"].every(R.verdenKlar) ? "Klar for å finne Sørlys" : "Nordlys kan fly!"; };
    const motortekst = () => { const paa = o.motorPaa(), k = R.motorKlar(), n = L.MOTOR.filter((m) => !R.romStengt(m) && !o.beste[m.id]).length; return k > paa ? "Motoren kan startes!" : n ? `${n} ${n > 1 ? "deler" : "del"} kan stilles inn` : paa ? (paa > 1 ? "Full kraft" : "Motoren går") : deler(); };
    // Før motoren er startet, er det bare nødlys i skipet. Etterpå kommer lysene på, ett rom om gangen.
    let vekket = null; const VEKK = ["motor", "lab", "hangar", "krana", "logg", "broa"], vekk = (rolig) => { vekket = rolig ? null : tid + 0.6; };
    function morke(rolig) {
      const paa = o.motorPaa() > 0; if (paa && vekket === null) return; let igjen = 0;
      for (const r of ROM) { const u = paa ? tid - vekket - VEKK.indexOf(r.id) * 0.55 : -1, m = u < 0 ? 1 : u < 0.35 ? (Math.sin(u * 60) > 0 ? 0.7 : 0.15) : Math.max(0, 0.3 - (u - 0.35) * 1.2); igjen += m; if (!m) continue; c.save(); (r.form || (() => { c.beginPath(); c.roundRect(r.x, r.y, r.b, r.h, 14); }))(); c.clip(); c.fillStyle = `rgb(5 8 26 / ${0.46 * m})`; c.fillRect(r.x, r.y, r.b, r.h); const x = r.x + 22, y = r.y + 58; lys(x, y, 60, "255 70 40", 0.55 * m * (rolig ? 1 : 0.8 + 0.2 * Math.sin(tid * 1.8 + r.x))); boks(x - 7, y - 4, 14, 8, 3, "#ff8a6a"); c.restore(); }
      if (paa && !igjen) vekket = null;
    }
    // Omrisset av broa, regnet fra øverste venstre hjørne. Både tegningen og den gule markeringen bruker det.
    const BROA = [["moveTo", 14, 1], ["quadraticCurveTo", 218, 15, 320, 192], ["quadraticCurveTo", 218, 375, 14, 389], ["quadraticCurveTo", 0, 389, 0, 375], ["lineTo", 0, 15], ["quadraticCurveTo", 0, 1, 14, 1]];
    const ROM = [
      { id: "motor", navn: "Motorrommet", x: 92, y: 200, b: 250, h: 175, under: motortekst, inn: () => o.motor(), tegn(x, y) {
        IN.motor(c, flekk, x, y, R.deler().slice(0, 6).map((d) => d.funnet), o.motorPaa() > 0); } },
      { id: "lab", navn: "Laboratoriet", x: 92, y: 392, b: 250, h: 180, under: () => `${R.undersokt()} av ${L.PROVER.length} prøver${R.oktIdag() ? "" : ` · trening ◆ +${L.LONN}`}`, inn: () => o.lab(), tegn(x, y) { IN.lab(c, flekk, x, y); } },
      { id: "hangar", navn: "Hangaren", x: 360, y: 185, b: 330, h: 395, under: () => `◆ ${R.saldo()} å bruke`, inn: () => H.hangar(), tegn(x, y, b, h) { IN.verksted(c, flekk, x, y, b, h, (u, v, r) => klode(u, v, r, "maane")); }, etter: () => draapen(525, 432, 24, 0, false) },
      { id: "krana", navn: "Krana", x: 708, y: 178, b: 235, h: 190, under: () => (L.KRAN.every((k) => R.kranStengt(k)) ? "Klar Månen først" : `★ ${R.kranstjerner()}/${3 * L.KRAN.length}`), inn: () => o.krana(), tegn(x, y) { IN.kran(c, x, y); } },
      { id: "logg", navn: "Loggboka", x: 708, y: 386, b: 235, h: 190, under: () => `${R.logg().length} av ${L.LOGG.length} sider`, inn: () => H.logg(), tegn(x, y) { IN.bibliotek(c, flekk, x, y); } },
      { id: "broa", navn: "Broa", x: 962, y: 190, b: 320, h: 390, under: () => "Til stjernekartet", inn: () => o.gaa("meny"),
        form() { c.beginPath(); for (const [n, ...q] of BROA) c[n](...q.map((v, i) => v + (i % 2 ? 190 : 962))); c.closePath(); }, omriss: BROA.map(([n, ...q]) => `${n[0] === "q" ? "Q" : n[0] === "m" ? "M" : "L"}${q.join(" ")}`).join("") + "Z",
        tegn() {
          const i = R.flyr() ? 1 : 0, x0 = KAPITLER[i].x, her = Object.entries(STEDER).filter(([, p]) => kapAv(p.x) === i);
          IN.bro(c, flekk, (x, y, r) => klode(x, y, r, i ? "rust" : "maane", false, true), (x, y, b, h) => { for (const [id, p] of her) sted({ ...p, x: x + (b * (p.x - x0 - 190)) / 900, y: y + (h * (p.y - 215)) / 270, r: p.r * 0.14 }, !apent(id)); if (i) lys(x + b * 0.48, y + h * 0.28, 12, "150 220 255", 1); });
        } },
    ];
    function tegnSkip() {
      stjernehimmel(); lys(1090, 150, 420, "70 110 255", 0.2); klode(1190, 700, 210, "maane"); c.lineJoin = "round"; const gr = (x0, y0, x1, y1, ...f) => { const g = c.createLinearGradient(x0, y0, x1, y1); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };
      for (const m of [-1, 1]) {   // finnene og dysene
        c.beginPath(); c.moveTo(110, 388 + m * 200); c.lineTo(40, 388 + m * 300); c.lineTo(190, 388 + m * 300); c.lineTo(330, 388 + m * 210); c.closePath(); c.fillStyle = m < 0 ? gr(60, 88, 260, 190, "#7ea9f2", "#2c5fb8", "#17357a") : gr(60, 590, 200, 690, "#2c5fb8", "#0f2352"); c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 3; c.stroke(); c.strokeStyle = "rgb(200 222 255 / .3)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(140, 388 + m * 210); c.lineTo(84, 388 + m * 292); c.moveTo(206, 388 + m * 210); c.lineTo(140, 388 + m * 292); c.stroke();
        const y = 388 + m * 108; c.beginPath(); c.moveTo(58, y - 34); c.lineTo(8, y - 54); c.lineTo(8, y + 54); c.lineTo(58, y + 34); c.closePath(); c.fillStyle = gr(0, y - 54, 0, y + 54, "#a9b6dc", "#46537f", "#10172f"); c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 3; c.stroke(); for (const x of [20, 34]) { c.strokeStyle = "rgb(8 12 30 / .45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 48); c.lineTo(x, y + 48); c.stroke(); } if (R.flyr()) lys(4, y, 90, "90 170 255", 0.8);
      }
      const skrog = () => { c.beginPath(); c.moveTo(60, 175); c.lineTo(930, 150); c.quadraticCurveTo(1200, 175, 1318, 380); c.quadraticCurveTo(1200, 590, 930, 625); c.lineTo(60, 600); c.quadraticCurveTo(30, 390, 60, 175); c.closePath(); }; skrog(); c.fillStyle = gr(0, 150, 0, 625, "#ffffff", "#cdd7ef", "#8f9cc0", "#5b6790", "#2f3a61"); c.fill();
      c.save(); c.clip(); for (let i = 0; i < 22; i++) { const x = 40 + i * 60; c.fillStyle = `rgb(12 18 44 / ${0.07 * tilf(i + 30)})`; c.fillRect(x, 140, 60, 495); c.fillStyle = "rgb(12 18 44 / .26)"; c.fillRect(x, 140, 1.4, 495); c.fillStyle = "rgb(255 255 255 / .22)"; c.fillRect(x + 1.4, 140, 1, 495); for (const y of [166, 183, 592, 612]) { c.fillStyle = "rgb(12 18 44 / .35)"; c.beginPath(); c.arc(x + 8, y, 1.5, 0, TAU); c.arc(x + 52, y, 1.5, 0, TAU); c.fill(); } }
      c.fillStyle = gr(40, 0, 1250, 0, "#1fd39a", "#36e0ff", "#5a7bff", "#b45aff"); c.fillRect(0, 584, 1330, 5); c.restore(); skrog(); c.strokeStyle = "#0b1024"; c.lineWidth = 4; c.stroke();
      for (const r of ROM) {
        const { x, y, b, h } = r, form = r.form || (() => { c.beginPath(); c.roundRect(x, y, b, h, 14); }); form(); c.strokeStyle = gr(0, y, 0, y + h, "#5b6790", "#e9effc"); c.lineWidth = 9; c.stroke(); c.fillStyle = "#16224a"; c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 5; c.stroke();
        c.save(); form(); c.clip(); if (!r.form) IN.rom(c, flekk, x, y, b, h); r.tegn(x, y, b, h); c.restore();
      }
      if (!R.verdenKlar("gruva")) { lys(205, 185, 70, "255 130 60", 0.8); c.fillStyle = "#070a16"; c.beginPath(); for (let i = 0; i < 11; i++) { const a = (i * TAU) / 11, r = i % 2 ? 13 : 24; c.lineTo(205 + r * Math.cos(a), 182 + r * Math.sin(a) * 0.6); } c.fill(); }
      else { boks(170, 172, 72, 20, 5, "#d5dcef", "#0b1024", 2.5); c.fillStyle = "#0b1024"; for (const x of [177, 235]) for (const y of [177, 187]) c.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); }   // titanplata
    }

    // ---------- Bildet. Alt som står stille, tegnes én gang og kopieres. ----------
    // Kartet fyller høyden og er så bredt at det siste kapitlet kan stå helt til venstre. Rommene skal få plass på skjermen.
    let bredde = 0; const utsnitt = () => flate.clientWidth / k, maks = () => flate.scrollWidth - flate.clientWidth;
    function maal(kart) {
      const f = FLATE.skip, passer = Math.min(T.b / f.b, T.h / f.h), e = $(kart ? "rs-baner" : "rs-rom"), for_ = kart && +e.style.getPropertyValue("--k"), venstre = flate.scrollLeft;
      k = kart ? Math.max(0.62, flate.clientHeight / FLATE.kart.h) : passer >= 0.7 ? passer : Math.max(0.75, Math.min(1, T.h / f.h)); if (e.style.getPropertyValue("--k") !== String(k)) e.style.setProperty("--k", k);
      if (kart) { const siste = KAPITLER.at(-1), b = Math.round(Math.max(siste.x + T.b / k, ...(siste.ukjent || []).map(([x, , r]) => x + r + 90), ...Object.values(STEDER).map((q) => q.x + q.r + 110))); if (b !== bredde) { bredde = b; e.style.setProperty("--b", b); } if (for_ && for_ !== k) { flate.scrollLeft = (venstre * k) / for_; til = null; } }
      const r = e.getBoundingClientRect(), s = T.lerret.getBoundingClientRect(); ox = r.left - s.left; oy = r.top - s.top;
    }

    // ---------- Rullingen. Den går i takt med tegningen, så klodene og knappene følger hverandre. ----------
    let til = null, naa = 0, tempo = 7, vist = -1;   // til: dit kartet er på vei (piksler)
    const rull = (x, t = 7) => { if (til === null) naa = flate.scrollLeft; til = Math.max(0, Math.min(x, maks())); tempo = t; };
    function rullVidere(dt, rolig) {
      if (til !== null) { naa += (til - naa) * (rolig ? 1 : 1 - Math.exp(-dt * tempo)); if (Math.abs(til - naa) < 0.6) { naa = til; til = null; } flate.scrollLeft = naa; }
      const x = flate.scrollLeft, n = x >= maks() - 3 ? KAPITLER.length - 1 : kapAv(x / k + utsnitt() / 2); $("rs-kart-v").hidden = x < 4; $("rs-kart-h").hidden = x >= maks() - 3;
      if (n !== vist) { vist = n; $("rs-kap").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-current", i === n)); visAntall(n); }
    }
    // Ett steg: til resten av kapitlet hvis det ikke får plass på skjermen, ellers til neste kapittel
    function steg(r) {
      const p = (til ?? flate.scrollLeft) / k, b = utsnitt(), langt = Math.max(b - 100, b * 0.7);
      if (r < 0) { rull(Math.max(KAPITLER.findLast((q) => q.x < p - 10)?.x ?? 0, p - langt) * k); return; }
      const n = KAPITLER.find((q) => q.x > p + 10)?.x ?? bredde; rull((n - b > p + 60 ? Math.min(p + langt, n - b + (n < bredde ? 70 : 0)) : n) * k);
    }
    function tegn(dt, modus, rolig) {
      const kart = modus === "meny" || modus === "skole"; tid += dt; if (modus === "meny" || modus === "skip") maal(kart); if (modus === "meny") { rullVidere(dt, rolig); ox = -flate.scrollLeft; }
      const ny = venter.shift(); if (ny) { malte[ny.id] = LA.klode(ny.type, KLODE[ny.type][3].split(" ").map(Number), ny.N); nokkel = ""; }
      const n = [kart, k, ox, oy, T.b, T.h, T.px, BANER.map((b) => (R.stengt(b) ? 0 : beste[b.id] ? 2 : 1)).join(""), R.deler().map((d) => +d.funnet).join(""), o.motorPaa(), R.flyr(), R.verdenKlar("vrak"), R.fyret(), R.signal(), ...FOTO.map((f) => !!LA.foto(f))].join();
      if (n !== nokkel) { nokkel = n; lerret.width = T.lerret.width; lerret.height = T.lerret.height; c = lerret.getContext("2d"); (kart ? tegnKart : tegnSkip)(); c = G.c; }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.drawImage(lerret, 0, 0); enhet();
      if (kart) { flytt(dt, rolig); if (synlig(skip.x, skip.x)) draapen(skip.x, skip.y + (rolig ? 0 : 3 * Math.sin(tid * 1.7)), 4.6, skip.v, skip.fart > 45); }
      else { for (const r of ROM) r.etter?.(); morke(rolig); }
      const m = kart ? T.b / 2 / k - ox / k : FLATE.skip.b / 2, v = c.createRadialGradient(m, 384, 420, m, 384, Math.max(900, T.b / k * 0.62)); v.addColorStop(0, "rgb(2 4 14 / 0)"); v.addColorStop(1, "rgb(2 4 14 / .6)"); c.setTransform(T.px * k, 0, 0, T.px * k, ox * T.px, oy * T.px); c.fillStyle = v; c.fillRect(-ox / k, -oy / k, T.b / k, T.h / k);
    }

    // ---------- Knappene og navnene ----------
    const antall = (st) => (st || []).filter(Boolean).length, pos = (x, y, r) => `style="--x:${Math.round(x)};--y:${Math.round(y)}${r ? `;--r:${r}` : ""}"`, tall = (x) => Sim.komma(x, 1);
    function node(b, x, y, neste) {
      const g = beste[b.id], st = R.stengt(b), i = BANER.indexOf(b), nr = STEDER[b.id]?.bonus ? 0 : brett(b.verden).indexOf(b) + 1, n = antall(g?.st), om = st || (g ? `${b.mek ? "" : `${tall(g.t)} s · ${tall(g.brukt)} s gass · `}${g.kry || 0}/3 krystaller${R.gull(b.id) ? " · Gullring!" : R.prove(b.id) ? " · regneprøven er bestått" : " · regneprøven gjenstår"}` : "Ikke klart ennå"), okt = st.startsWith("Ta økt") && !R.oktIdag(b.verden);
      return `<div class="rs-node${neste || okt ? " neste" : ""}${R.gull(b.id) ? " gull" : R.solv(b.id) ? " solv" : ""}" ${pos(x, y)}><button type="button" ${okt ? `data-okt="${b.verden}"` : `data-i="${i}"`} aria-label="${nr ? `${L.VERDEN[b.verden].navn} ${nr}` : "Bonusbrett"}: ${b.navn}. ${g ? `${n} av 3 stjerner. ` : ""}${om}"${st && !okt ? " disabled" : ""}>${nr || "✦"}</button>${st ? "" : `<span class="rs-st" aria-hidden="true">${[0, 1, 2].map((q) => (g?.st[q] ? "★" : "<i>★</i>")).join("")}</span>${g ? `<span class="rs-kb${g.kry === 3 ? " alle" : ""}" aria-hidden="true">◆${g.kry || 0}</span>` : ""}`}<span class="rs-lapp${neste && !R.stjerner() && !o.aapnet.length && !i ? " vis" : ""}" aria-hidden="true"><b>${b.navn}</b>${neste && !R.stjerner() && !o.aapnet.length && !i ? "Begynn her" : om}</span></div>`;
    }
    const visAntall = (i) => { const alle = iKap(i); H.visAntall(alle.length ? { navn: `Kapittel ${i + 1}`, alle } : null); }, fag = (id) => { const f = KAPITLER[kapAv(STEDER[id].x)].fag; return f ? `<span class="rs-fag">${f}</span> ` : ""; };
    function visKart() {
      const N = nl(); let ut = `<button type="button" class="rs-nordlys" data-nordlys="1" ${pos(N.x, N.y)}><span class="rs-navn"><b>Nordlys</b><small>${deler()}</small></span></button>`;
      const linje = (id, tekst, las) => { const q = $(id); q.querySelector("small").textContent = las || tekst; q.disabled = !!las; };
      { const u = DRAAPE_UKE.uke(), g = beste[u.id], las = R.ukeStengt(); linje("rs-ukens", `Uke ${u.nr} · ${g ? `${[0, 1, 2].map((i) => (g.st[i] ? "★" : "☆")).join("")} ${Sim.komma(L.sumUke(g), 2)} s` : "Nytt: ◆ +3"}`, las); $("rs-ukens").title = `Uke ${u.nr}: ${DRAAPE_UKE.navn(u)}`; }
      { const g = R.frie(); linje("rs-frie", g.klart ? `${g.klart} klart · beste rekke ${g.best}` : "◆ +1 for hvert", R.frieStengt()); }
      linje("rs-egne", o.beryktet() ? "Du har fått en belønning!" : "Lag brett og del dem", byggStengt()); $("rs-egne").classList.toggle("nytt", !!o.beryktet());
      const stjernerI = (alle) => alle.reduce((a, b) => a + antall(beste[b.id]?.st), 0);
      $("rs-kap").innerHTML = KAPITLER.map((q, i) => { const alle = iKap(i); return `<button type="button" data-kap="${i}"><b><i>${i + 1}</i> ${q.navn}</b><small>${q.under}${alle.length ? ` · ★ ${stjernerI(alle)}/${3 * alle.length}` : ""}</small></button>`; }).join(""); vist = -1;
      for (const v of L.VERDENER) {
        const p = STEDER[v.id], alle = brett(v.id), apen = R.verdenApen(v.id), synlige = apen ? alle : alle.filter((b) => !R.stengt(b)), neste = alle.find((b) => !R.stengt(b) && !beste[b.id]);
        if (!p) {   // bonusbrettene
          for (const b of alle) { const q = STEDER[b.id], st = R.stengt(b), g = beste[b.id]; ut += `<div role="group" aria-label="${b.navn}, bonusbrett" data-sted="${b.id}"><div class="rs-klode" ${pos(q.x, q.y, q.r)}><span class="rs-navn${st ? " tett" : ""}"><b>${b.navn}</b><small>${fag(b.id)}Bonusbrett</small><small class="gul">${st || `★ ${antall(g?.st)}/3 <span class="rs-kr">◆ ${g?.kry || 0}/3</span>`}</small></span></div>${st ? "" : node(b, q.x, q.y + q.r * 1.12, b === neste)}</div>`; }
          continue;
        }
        const navn = `<b>${v.navn}</b><small>${fag(v.id)}${v.om}</small>${apen ? `<small class="gul">★ ${stjernerI(alle)}/${3 * alle.length} <span class="rs-kr">◆ ${alle.reduce((a, b) => a + (beste[b.id]?.kry || 0), 0)}/${3 * alle.length}</span></small>` : H.laas(v)}${R.manglerUtstyr(v).map((u) => `<small>Utstyr: ${u.navn.toLowerCase()}</small>`).join("")}`;
        const nr = synlige.map((b, i) => { const a = Math.PI * (0.5 - 0.29 * (i - (synlige.length - 1) / 2)); return node(b, p.x + Math.cos(a) * p.r * 1.12, p.y + Math.sin(a) * p.r * 1.12, b === neste); }).join("");
        ut += `<div role="group" aria-label="${v.navn}" data-sted="${v.id}">${apen ? (H.nesteOkt(v) && !R.oktIdag(v.id) ? `<button type="button" class="rs-klode rs-laas" data-okt="${v.id}" ${pos(p.x, p.y, p.r)}><span class="rs-navn">${navn}<small class="gul">${H.nesteOkt(v)}</small></span></button>` : `<div class="rs-klode" ${pos(p.x, p.y, p.r)}><span class="rs-navn">${navn}${H.nesteOkt(v) ? `<small>${H.nesteOkt(v)}</small>` : ""}</span></div>`) : `<button type="button" class="rs-klode rs-laas" data-verden="${v.id}" ${pos(p.x, p.y, p.r)}><span class="rs-navn${synlige.length ? "" : " tett"}">${navn}</span></button>`}${nr}</div>`;
      }
      if (!R.flyr()) ut += `<span class="rs-navn fri" ${pos(NORDLYS[1].x, NORDLYS[1].y + 42)}><small>Hit flyr Nordlys når skipet er reparert</small></span>`;
      { const d = R.deler().filter((q) => q.kapittel === 3), n = d.filter((q) => q.funnet).length, m = R.deler().filter((q) => q.kapittel === 4 && q.funnet).length; ut += `<div class="rs-klode" ${pos(FYRET.x, FYRET.y, FYRET.r)}><span class="rs-navn"><b>Fyret</b><small>${R.signal() ? "Noen har svart!" : R.fyret() ? (m ? `Lyser · signalet: ${m} av 3` : "Lyser i mørket") : `${n} av ${d.length} deler er klare`}</small></span></div>`; }
      if (R.signal()) ut += `<span class="rs-navn fri" ${pos(4700, 560)}><small>Skipet som svarte</small></span>`;
      for (const [x, y, r] of KAPITLER.flatMap((q) => q.ukjent || [])) ut += `<div class="rs-klode" ${pos(x, y, r)}><span class="rs-navn tett"><b>Ukjent</b><small>Ikke kartlagt ennå</small></span></div>`;
      $("rs-baner").innerHTML = ut; H.visStatus();
      const lagret = o.sist(); mot = STEDER[lagret] ? lagret : lagret || !R.stjerner() ? null : stedAv(BANER.find((b) => !R.stengt(b) && !beste[b.id]) || BANER[0]);
    }
    function visSkip() {
      $("rs-rom").innerHTML = ROM.map((r) => `<button type="button" class="rs-ett-rom${r.form ? " broa" : ""}" data-rom="${r.id}" style="--x:${r.x};--y:${r.y};--b:${r.b};--h:${r.h}"${r.inn ? "" : " disabled"}>${r.omriss ? `<svg viewBox="0 0 ${r.b} ${r.h}" aria-hidden="true"><path d="${r.omriss}"/></svg>` : ""}<b>${r.navn}</b><small>${r.under()}</small></button>`).join(""); H.visStatus();
    }
    // Kartet åpnes i kapitlet der eleven var sist. Gir knappen som skal ha fokus: neste brett i det kapitlet hvis det finnes.
    function finnFram() {
      maal(true); const p = STEDER[mot] || nl(), i = kapAv(p.x), x = KAPITLER[i].x, b = utsnitt(), n = KAPITLER[i + 1]?.x ?? bredde; til = null;
      flate.scrollLeft = (p.x + 130 > x + b ? Math.max(x, Math.min(p.x - b / 2, n - b + 70)) : x) * k; flate.scrollTop = p.y * k - flate.clientHeight / 2;
      const her = (e) => { const q = STEDER[e.closest("[data-sted]")?.dataset.sted]; return q && kapAv(q.x) === i; }, alle = (s) => [...$("rs-baner").querySelectorAll(s)]; return alle(".neste button").find(her) || alle("[data-i]:not(:disabled)").find(her) || alle("[data-i]")[0];
    }
    const husk = (b) => { const v = stedAv(b); if (v) o.husk(v); };
    const hvor = (e) => { const v = e.target.closest?.("[data-sted]")?.dataset.sted; if (v) mot = v; };
    $("rs-baner").addEventListener("pointerover", hvor); $("rs-baner").addEventListener("focusin", hvor);
    const trykk = (e) => { const b = e.target.closest("button"), d = b?.dataset; if (!d) return; if (d.nordlys) o.gaa("skip"); else if (d.uke) o.velg(DRAAPE_UKE.bane()); else if (d.bygg) o.bygg(); else if (d.fritt) o.fritt(); else if (d.verden || d.okt) H.skole(d.verden || d.okt); else if (d.i) o.velg(BANER[+d.i]); };
    $("rs-baner").addEventListener("click", trykk); $("rs-rad").addEventListener("click", trykk);
    $("rs-kap").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) rull(KAPITLER[+b.dataset.kap].x * k); });
    $("rs-kart-v").addEventListener("click", () => steg(-1)); $("rs-kart-h").addEventListener("click", () => steg(1));
    // Hjulet ruller sidelengs. Er vinduet så lavt at kartet er høyere enn det, ruller hjulet opp og ned som vanlig.
    flate.addEventListener("wheel", (e) => { if (e.ctrlKey) return; const ned = Math.abs(e.deltaY) > Math.abs(e.deltaX); if (ned && !e.shiftKey && flate.scrollHeight > flate.clientHeight + 2) return; e.preventDefault(); rull((til ?? flate.scrollLeft) + (ned ? e.deltaY : e.deltaX) * (e.deltaMode ? 32 : 1.3), 16); }, { passive: false });
    // Kartet kan også dras med musa, og da skal ikke knappen under musa trykkes
    let drag = null, dratt = false;
    flate.addEventListener("pointerdown", (e) => { dratt = false; if (e.pointerType === "mouse" && e.button === 0) drag = [e.clientX, flate.scrollLeft, e.clientY, flate.scrollTop]; });
    addEventListener("pointermove", (e) => { if (!drag) return; if (!e.buttons) { drag = null; flate.classList.remove("drar"); return; } if (!dratt && Math.abs(e.clientX - drag[0]) < 7) return; dratt = true; til = null; flate.classList.add("drar"); flate.scrollLeft = drag[1] - (e.clientX - drag[0]); flate.scrollTop = drag[3] - (e.clientY - drag[2]); });
    addEventListener("pointerup", () => { drag = null; flate.classList.remove("drar"); });
    flate.addEventListener("click", (e) => { if (dratt) { e.stopPropagation(); e.preventDefault(); dratt = false; } }, true);
    flate.addEventListener("touchstart", () => { til = null; }, { passive: true });
    { const q = $("rs-ikon").getContext("2d"); q.setTransform(1.36, 0, 0, -1.36, 80, 34); window.DRAAPE_INTRO.nordlys({ c: q, flekk }, 0, 0, 0.08, { tid: 1, motor: 0, lys: 0.9, hull: false, luke: 1 }); }
    $("rs-rom").addEventListener("click", (e) => { const r = ROM.find((q) => q.id === e.target.closest("button")?.dataset.rom); r?.inn?.(); });
    return { tegn, visKart, visSkip, finnFram, steg, husk, vekk, ROM };
  }
  window.DRAAPE_KART = { lag, STEDER, KAPITLER, FLATE };
})();
