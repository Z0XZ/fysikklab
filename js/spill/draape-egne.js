// Siste dråpe: brettene elevene lager selv. Formatet, lenken og kravene. Ingen tegning og ingen DOM. Kjøres også i Node av bygg/tester/draape-egne.mjs.
// Selve brettbyggeren er i draape-bygg.js.
//
// Et brett er bare tall: navnet velges fra to ordlister, så ingen kan skrive fritekst i en lenke. Lenken er ?brett=EB1.<data>.<sjekksum>, og alt som leses fra den,
// går gjennom rett(), som tvinger tallene innenfor grensene. Endre aldri formatet, ordlistene eller fargene uten nytt versjonsnummer. Nye ord og farger kan stå sist.
// Høydene i et brett (h, start, krystaller) måles fra bunnen av tegneflaten. bane() flytter alt, så landingsplassen ligger i y = 0 som på de andre brettene.
(function () {
  "use strict";
  const D = typeof module !== "undefined" && module.exports ? require("./draape-fysikk.js") : window.DRAAPE;
  const BREDDE = 240, STEG = 10, N = BREDDE / STEG + 1, MAKS_H = 110, TOPP = 150, HALV = 14, MIN_AVSTAND = 40, SPOR_N = 60;
  const FORST = "Stjerne Støv Frost Måne Komet Skygge Sølv Rust Tåke Ekko Torden Glimmer Kobber Midnatts Vinter Drage Ulve Storm Lyn Krystall Aske Is Stein Trolle".split(" ");
  const SIST = "ryggen dalen kløfta toppen sletta juvet tindene gropa kammen porten havna spranget stupet skaret bakken hylla trappa svingen passet krona buen kanten veggen løypa".split(" ");
  const FARGER = [["Måneskinn", "ned"], ["Solnedgang", "fjell"], ["Grønt lys", "sjakt"], ["Kobber", "gruva"], ["Blå time", "ekstra1"], ["Nordlys", "ekstra2"], ["Is", "is1"], ["Rosa is", "is2"]];
  const klem = (x, a, b) => Math.max(a, Math.min(b, x)), hel = (x, a, b) => klem(Math.round(Number(x) || 0), a, b), navn = (b) => FORST[b.navn[0]] + SIST[b.navn[1]];

  // Høyden til terrenget i x, med de flate plassene
  const flat = (b, x) => (Math.abs(x - b.mal) <= HALV + 2 ? b.h[b.mal / STEG] : b.staar && Math.abs(x - b.start[0]) <= HALV + 2 ? b.h[b.start[0] / STEG] : null);
  function hoyde(b, x) {
    const f = flat(b, x); if (f !== null) return f; const q = klem(x, 0, BREDDE) / STEG, i = Math.min(N - 2, Math.floor(q)), u = q - i, glatt = (v) => v * v * (3 - 2 * v); let y = b.h[i] + (b.h[i + 1] - b.h[i]) * glatt(u);
    for (const p of b.staar ? [b.mal, b.start[0]] : [b.mal]) { const d = Math.abs(x - p) - HALV - 2; if (d < 8) y = b.h[p / STEG] + (y - b.h[p / STEG]) * glatt(d / 8); }   // en skråning ned til plassen
    return y;
  }
  // Høyeste punkt under skipet eller en krystall
  const under = (b, x, r = 6) => Math.max(...[-r, -r / 2, 0, r / 2, r].map((d) => hoyde(b, klem(x + d, 0, BREDDE))));

  // Tvinger alle tallene innenfor grensene. Et brett som er lovlig, kommer uendret ut.
  function rett(inn) {
    const b = { navn: [hel(inn.navn?.[0], 0, FORST.length - 1), hel(inn.navn?.[1], 0, SIST.length - 1)], farge: hel(inn.farge, 0, FARGER.length - 1), g: hel(inn.g * 10, 8, 40) / 10, tank: hel(inn.tank, 5, 60), staar: !!inn.staar };
    b.h = Array.from({ length: N }, (_, i) => hel(inn.h?.[i], 0, MAKS_H)); b.mal = hel(inn.mal / STEG, 2, N - 3) * STEG;
    let x = hel(inn.start?.[0], 6, BREDDE - 6);
    if (b.staar) { x = hel(x / STEG, 2, N - 3) * STEG; if (Math.abs(x - b.mal) < MIN_AVSTAND) x = b.mal + (x > b.mal || b.mal < 2 * STEG + MIN_AVSTAND ? 1 : -1) * MIN_AVSTAND; if (x > (N - 3) * STEG) x = b.mal - MIN_AVSTAND; }
    b.start = [x, 0]; b.start[1] = b.staar ? b.h[x / STEG] : hel(Math.max(Number(inn.start?.[1]) || 0, Math.ceil(under(b, x)) + 15), 0, TOPP);
    b.v = b.staar ? [0, 0] : [hel(inn.v?.[0], -40, 40), hel(inn.v?.[1], -40, 20)];
    b.kry = [0, 1, 2].map((i) => { const kx = hel(inn.kry?.[i]?.[0], 6, BREDDE - 6); return [kx, hel(Math.max(Number(inn.kry?.[i]?.[1]) || 0, Math.ceil(under(b, kx, 3)) + 6), 0, TOPP + 5)]; });
    return b;
  }

  // Brettet i samme form som i draape-fysikk.js. krav: { drivstoff, tid } fra den beste flygingen til den som lagde det.
  const ru = (x) => { const s = Math.sin(x * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
  function bane(b, krav, id = "egen") {
    const h0 = b.h[b.mal / STEG], topp = [], pl = [b.mal, ...(b.staar ? [b.start[0]] : [])];
    for (let x = 0; x <= BREDDE; x += 2.5) if (flat(b, x) === null) topp.push([x, hoyde(b, x) - h0 + (x > 0 && x < BREDDE && pl.every((p) => Math.abs(x - p) > HALV + 5) ? ru(x) * 1.3 : 0)]);
    for (const p of pl) for (const d of [-HALV - 2, HALV + 2]) topp.push([p + d, b.h[p / STEG] - h0]);
    topp.sort((p, q) => p[0] - q[0]); const y = [b.h[0] - h0, b.h[N - 1] - h0], bunn = -60 - h0;
    const terreng = [[[-400, bunn], [-400, y[0] + 14], [-60, y[0] + 10], [-22, y[0] + 4], ...topp, [BREDDE + 22, y[1] + 4], [BREDDE + 60, y[1] + 10], [640, y[1] + 14], [640, bunn]]];
    const dx = b.start[0] - b.mal, rettNed = !b.staar && Math.abs(dx) <= 8 && !b.v[0], hoyest = Math.max(b.start[1], ...b.h, ...b.kry.map((k) => k[1]));
    return { id, egen: true, verden: "egen", navn: navn(b), palett: FARGER[b.farge][1], g: b.g, tank: b.tank, start: { x: b.start[0], y: b.start[1] - h0, vx: b.v[0], vy: b.v[1] }, krav: krav || { drivstoff: b.tank, tid: 99 },
      felt: [-12, BREDDE + 12, Math.min(...b.h) - h0 - 14, Math.max(hoyest - h0 + 16, 100)], maal: "land", program: rettNed ? "landing" : "skra", typer: rettNed ? ["landing", "tid", "skra", "vent"] : ["skra", "vent", "landing", "tid"], krystaller: b.kry.map(([x, q]) => [x, q - h0]), terreng,
      plasser: [...(b.staar ? [{ x0: b.start[0] - HALV, x1: b.start[0] + HALV, y: b.start[1] - h0, start: true }] : []), { x0: b.mal - HALV, x1: b.mal + HALV, y: 0, mal: true }],
      intro: `${b.staar ? "Du står på bakken" : b.v[0] || b.v[1] ? `Du starter med farten ${String(Math.hypot(...b.v).toFixed(1)).replace(".", ",")} m/s` : "Du starter i ro i lufta"}. Tyngdeakselerasjonen er ${b.g.toFixed(1).replace(".", ",")} m/s².`,
      sporsmal: rettNed ? "Hvor høyt over landingsplassen må motoren starte for at skipet akkurat skal stoppe ved bakken?" : "Del turen i biter med konstant akselerasjon. Hvor lenge må motoren gå i hver bit, og med hvilken helling?" };
  }

  // Kravene til stjernene: litt slakkere enn den beste flygingen til den som lagde brettet, så begge kan nås i samme tur
  const kravFra = (f) => ({ drivstoff: Math.ceil((f.brukt * 1.04 + 0.1) * 10 - 1e-9) / 10, tid: Math.ceil((f.t * 1.04 + 0.2) * 10 - 1e-9) / 10 });
  // Et brett kan deles når den som lagde det, har landet, og har tatt alle krystallene (gjerne i flere turer)
  const mangler = (e) => { const n = 3 - (e.tatt || []).filter(Boolean).length; return [!e.beste && "å lande", n && `${n} ${n > 1 ? "krystaller" : "krystall"}`].filter(Boolean).join(" og "); };

  // ---------- Lenken ----------
  const ALFA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const tilTekst = (b) => { let ut = ""; for (let i = 0; i < b.length; i += 3) { const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0), k = Math.min(4, b.length - i + 1); for (let j = 0; j < k; j++) ut += ALFA[(n >> (18 - 6 * j)) & 63]; } return ut; };
  const fraTekst = (t) => { const ut = []; for (let i = 0; i < t.length; i += 4) { let n = 0; const k = Math.min(4, t.length - i); for (let j = 0; j < 4; j++) n = (n << 6) | (j < k ? ALFA.indexOf(t[i + j]) : 0); for (let j = 0; j < k - 1; j++) ut.push((n >> (16 - 8 * j)) & 255); } return ut; };
  const sum = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
  // Spøkelset: flygingen som 60 punkter med like lang tid mellom
  function ved(p, t) { let a = 0, b = p.length / 4 - 1; while (b - a > 1) { const m = (a + b) >> 1; if (p[m * 4] <= t) a = m; else b = m; } const u = klem((t - p[a * 4]) / (p[b * 4] - p[a * 4] || 1), 0, 1), v = p[b * 4 + 3] - p[a * 4 + 3]; return [1, 2].map((i) => p[a * 4 + i] + (p[b * 4 + i] - p[a * 4 + i]) * u).concat(p[a * 4 + 3] + (Math.abs(v) > 180 ? 0 : v * u)); }
  // e: { brett, beste: { t, brukt, spor } }
  function lenke(e) {
    const b = rett(e.brett), k = kravFra(e.beste), h0 = b.h[b.mal / STEG], T = e.beste.t, ut = [b.navn[0], b.navn[1], b.farge, Math.round(b.g * 10), b.tank, b.staar ? 1 : 0, b.start[0], b.start[1], b.v[0] + 64, b.v[1] + 64, b.mal, ...b.h, ...b.kry.flat()], to = (x) => { const n = hel(x, 0, 65535); ut.push(n >> 8, n & 255); };
    to(k.drivstoff * 10); to(k.tid * 10); to(T * 100); to(e.beste.brukt * 100);
    for (let i = 0; i <= SPOR_N; i++) { const [x, y, v] = ved(e.beste.spor, (T * i) / SPOR_N), a = hel((x + 80) * 10, 0, 4095), c = hel((y + h0 + 40) * 10, 0, 4095); ut.push(a >> 4, ((a & 15) << 4) | (c >> 8), c & 255, hel((((v % 360) + 360) % 360) / 1.5, 0, 239)); }
    const t = tilTekst(ut); return `EB1.${t}.${sum(t)}`;
  }
  const LENGDE = 11 + N + 6 + 8 + 4 * (SPOR_N + 1);
  // Gir { brett, krav, beste: { t, brukt, spor }, nokkel } eller null når lenken er ødelagt
  function lesLenke(tekst) {
    const m = String(tekst || "").trim().match(/^(?:.*[?&]brett=)?EB1\.([A-Za-z0-9_-]{40,800})\.([a-z0-9]{1,8})$/); if (!m || sum(m[1]) !== m[2]) return null;
    const d = fraTekst(m[1]); if (d.length !== LENGDE) return null; let i = 11; const h = d.slice(i, (i += N)), kry = [0, 1, 2].map(() => [d[i++], d[i++]]), to = () => { const n = d[i] * 256 + d[i + 1]; i += 2; return n; };
    const inn = { navn: [d[0], d[1]], farge: d[2], g: d[3] / 10, tank: d[4], staar: d[5] === 1, start: [d[6], d[7]], v: [d[8] - 64, d[9] - 64], mal: d[10], h, kry }, b = rett(inn); if (JSON.stringify(b) !== JSON.stringify({ ...b, ...inn })) return null;   // tall utenfor grensene kommer ikke fra brettbyggeren
    const krav = { drivstoff: to() / 10, tid: to() / 10 }, T = to() / 100, brukt = to() / 100, h0 = b.h[b.mal / STEG], spor = []; if (!(T > 0.5 && T < 300 && krav.tid >= T && krav.drivstoff >= brukt - 0.01)) return null;
    for (let j = 0; j <= SPOR_N; j++) { const v = d[i + 3] * 1.5; spor.push(+((T * j) / SPOR_N).toFixed(3), (d[i] * 16 + (d[i + 1] >> 4)) / 10 - 80, ((d[i + 1] & 15) * 256 + d[i + 2]) / 10 - 40 - h0, v > 180 ? v - 360 : v); i += 4; }
    return { brett: b, krav, beste: { t: T, brukt, spor }, nokkel: m[2] };
  }

  // ---------- Nye brett ----------
  // Et ferdig utgangspunkt, så eleven starter med noe som kan flys: rolige bakker, start til venstre og landing til høyre
  function nytt(r = Math.random) {
    const a = r() * 6, c = r() * 6, h = Array.from({ length: N }, (_, i) => 22 + 13 * Math.sin(i / 3.1 + a) + 7 * Math.sin(i / 1.3 + c)), start = 20 + STEG * Math.floor(r() * 4), mal = 170 + STEG * Math.floor(r() * 5);
    return rett({ navn: [Math.floor(r() * FORST.length), Math.floor(r() * SIST.length)], farge: Math.floor(r() * FARGER.length), g: 1.6, tank: 30, staar: true, start: [start, 0], v: [0, 0], mal, h, kry: [0.28, 0.52, 0.76].map((u) => [start + (mal - start) * u, 60 + 25 * Math.sin(Math.PI * u)]) });
  }
  // Drar terrenget til høyden y i x. Punktene ved siden av følger litt med.
  function form(b, x, y, bred = 1) { const i = x / STEG; for (let j = 0; j < N; j++) { const u = Math.max(0, 1 - Math.abs(j - i) / (0.6 + bred)); if (u > 0) b.h[j] = klem(b.h[j] + (y - b.h[j]) * Math.min(1, u * 1.25), 0, MAKS_H); } return b; }

  // Gjelder en endring bare utseendet, er flygingen fortsatt gyldig
  const kjerne = (b) => JSON.stringify({ ...b, navn: 0, farge: 0 });
  const API = { BREDDE, STEG, N, HALV, MAKS_H, TOPP, FORST, SIST, FARGER, navn, hoyde, rett, bane, kravFra, mangler, lenke, lesLenke, nytt, form, kjerne };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_EGNE = API;
})();
