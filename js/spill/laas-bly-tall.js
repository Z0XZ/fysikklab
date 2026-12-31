// Tallene til Blyrommet i «Det låste laboratoriet»: nøklene, klokka, kildene, jodprøven, filmen, gullkjernen og reaksjonene. Ingen skjerm her, så testene kan kjøre fila i Node (bygg/tester/laas-bly.mjs).
// Halveringstider, henfall, atommasser og bindingsenergier er fra IAEA (LiveChart), hentet 31.12.2026.
"use strict";
const LAAS_BLY_TALL = (() => {
  const { terning, velg } = typeof LAAS_TALL === "undefined" ? require("./laas-tall.js") : LAAS_TALL;
  const stokk = (r, l) => l.map((q) => [r(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), lik = (a, b) => a.join() === b.join();
  const rekke = (fro, salt, n, ny) => { let q = null; for (let i = 0; i <= n; i++) q = ny(terning(fro, salt, i), q); return q; };   // hver ny utgave lages ut fra den forrige, så den aldri blir den samme

  // ---------- Kjernene ----------
  // Alle kjente kjerner i utsnittet: { protontall: "tegn massetall …" }, med s etter de stabile
  const KART = { 78: "Pt 202 203 204 206", 79: "Au 203 204 205 206 207 209 210", 80: "Hg 204s 205 206 207 208 209 211 216", 81: "Tl 205s 206 207 208 209 210 211 212 213 214 215 216", 82: "Pb 206s 207s 208s 209 210 211 212 213 214 215 216 217 218 220", 83: "Bi 207 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223", 84: "Po 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 225 226 227", 85: "At 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229", 86: "Rn 210 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229", 87: "Fr 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233", 88: "Ra 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234", 89: "Ac 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235", 90: "Th 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236", 91: "Pa 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237", 92: "U 216 217 218 219 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238" };
  const SYM = {}, KJENT = {}; for (const [z, t] of Object.entries(KART)) { const [s, ...l] = t.split(" "); SYM[z] = s; for (const q of l) KJENT[z + "," + parseInt(q, 10)] = q.endsWith("s") ? "stabil" : "ustabil"; }
  const BIND = [2,111,3,257,4,707,6,533,7,561,9,646,10,648,11,693,12,768,13,747,14,748,15,770,16,798,17,775,18,777,19,778,20,803,21,797,22,808,23,811,24,826,25,822,26,833,27,833,28,845,29,845,30,852,31,848,32,849,33,850,34,858,36,858,35,852,37,857,36,852,38,861,40,860,39,856,41,858,40,855,42,862,43,860,44,866,46,867,45,862,46,866,47,866,48,872,49,871,50,876,51,874,52,878,53,876,54,878,55,876,54,874,56,879,57,877,58,879,59,877,58,873,60,878,61,876,62,879,64,878,63,875,65,876,64,874,66,876,67,873,68,876,69,872,71,872,70,872,72,873,73,870,74,873,76,871,75,870,74,869,76,871,77,869,78,872,80,871,79,869,81,870,78,866,80,869,82,871,83,870,84,872,86,871,85,870,84,868,86,871,87,871,88,873,89,871,90,871,91,869,92,869,94,867,93,866,92,866,94,866,95,865,96,865,97,864,98,864,96,861,98,862,99,861,100,862,101,860,102,861,104,859,103,858,102,858,104,858,105,857,106,858,108,857,110,855,107,855,109,855,106,854,108,855,110,855,111,854,112,854,114,853,113,852,112,851,114,852,115,851,116,852,117,851,118,852,119,850,120,850,122,849,124,847,121,848,123,847,120,848,122,848,124,847,125,846,126,846,127,845,126,844,128,844,129,843,130,844,131,842,132,843,133,841,130,841,134,841,135,840,136,840,137,839,138,839,139,838,136,837,140,838,141,835,142,835,143,833,145,831,146,830,148,828,144,830,149,826,150,826,152,824,154,823,153,823,154,822,155,821,156,822,157,820,158,820,160,818,159,819,156,819,158,819,160,818,161,817,162,817,163,816,164,816,165,815,162,815,164,815,166,814,167,813,168,813,170,811,169,811,168,811,170,811,171,810,172,810,173,809,174,808,176,806,175,807,176,806,177,805,178,805,179,804,180,803,181,802,182,802,184,801,186,799,185,799,187,797,188,797,189,796,190,796,192,795,191,795,193,794,192,794,194,794,195,793,196,793,198,791,197,792,196,791,198,791,199,791,200,791,201,790,202,790,204,789,203,789,205,788,206,788,207,787,208,787,232,762,235,759,238,757];   // massetall og bindingsenergi per kjernepartikkel i hundredels MeV, etter hverandre
  const navn = ([z, a]) => `${SYM[z]}-${a}`;

  // ---------- Nøklene ----------
  // Tre tenner med lengde 1 til 3, regnet fra hodet. Tolv av de 27 henger på tavla. plate: hvilken skuff den svertede plata ligger i
  const MOENSTRE = []; for (let a = 1; a < 4; a++) for (let b = 1; b < 4; b++) for (let c = 1; c < 4; c++) MOENSTRE.push([a, b, c]);
  const nokler = (fro, n) => ({ ...rekke(fro, 601, n, (r, f) => { let rad, svar; do { rad = stokk(r, MOENSTRE).slice(0, 12); svar = Math.floor(r() * 12); } while (lik(rad[svar], [...rad[svar]].reverse()) || (f && (svar === f.svar || lik(rad[svar], f.rad[f.svar])))); return { rad, svar }; }), plate: Math.floor(terning(fro, 607, 0)() * 3) });

  // ---------- Den skjulte klokka ----------
  // Hele fem minutter, og viserne minst 40 grader fra hverandre. Vinkler i grader med klokka fra 12
  const visere = (h, m) => [(30 * h + m / 2) % 360, 6 * m], mellom = (a, b) => Math.abs(((a - b + 540) % 360) - 180), KLOKKER = []; for (let h = 1; h < 13; h++) for (let m = 0; m < 60; m += 5) if (mellom(...visere(h, m)) >= 40) KLOKKER.push([h, m]);
  const kode = (h, m) => [Math.floor(h / 10), h % 10, Math.floor(m / 10), m % 10];
  const klokke = (fro, n) => { const [h, m] = rekke(fro, 613, n, (r, f) => velg(r, KLOKKER.filter((q) => !f || (q[0] !== f[0] && q[1] !== f[1])))); return { h, m, kode: kode(h, m) }; };
  // Pulser i sekundet over bakgrunnen når hullet i blyklossen er i (x, y), med midten av urskiva i origo og radius 1. Viserne er striper av radium
  const VISER = [.54, .88], stripe = (x, y, v, l) => { const a = v * Math.PI / 180, u = Math.max(.10, Math.min(l, x * Math.sin(a) - y * Math.cos(a))), d = Math.hypot(x - u * Math.sin(a), y + u * Math.cos(a)); return Math.exp(-((d / .11) ** 2)); };
  const straaling = (x, y, k) => visere(k.h, k.m).reduce((s, v, i) => s + [5.6, 4.4][i] * stripe(x, y, v, VISER[i]), 0);

  // ---------- Blyborgen ----------
  // Pulser i minuttet over bakgrunnen: uten noe, papir, 5 mm aluminium, 2 cm bly
  const KILDER = { alfa: [420, 0, 0, 0], beta: [640, 600, 6, 0], gamma: [330, 328, 300, 104], tom: [0, 0, 0, 0] }, STOPP = ["uten noe", "papir", "5 mm aluminium", "2 cm bly"], TEGN = { alfa: "α", beta: "β", gamma: "γ", tom: "tom" };
  const borg = (fro, n) => rekke(fro, 617, n, (r, f) => { let l; do l = stokk(r, Object.keys(KILDER)); while (f && l.filter((q, i) => q === f[i]).length > 1); return l; });
  const normal = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), tell = (r, snitt) => Math.max(0, Math.round(snitt + Math.sqrt(snitt) * normal(r)));   // tilfeldig variasjon, som i en ekte teller

  // ---------- Hvor lenge er det siden Falk dro? ----------
  const HALV = { "I-131": 8.0, "P-32": 14.3, "Rn-222": 3.8, "Au-198": 2.7, "Cr-51": 27.7, "Ba-140": 12.8 }, STOFFNAVN = { "I-131": "jod-131", "P-32": "fosfor-32", "Rn-222": "radon-222", "Au-198": "gull-198", "Cr-51": "krom-51", "Ba-140": "barium-140" };
  // Hjulene godtar ett døgn feil. Derfor er alle de vanlige gale svarene mer enn to døgn unna
  const HALVERING = []; for (const [s, T] of Object.entries(HALV)) for (const b of [20, 25, 30, 40]) for (const naa of [50, 60, 75, 80, 90, 100, 120, 150]) for (let n = 2; n < 6; n++) { const netto = naa * 2 ** n, d = T * n; if (netto < 800 || netto > 3200 || d < 10) continue; const g0 = netto + b, g1 = naa + b, l = Math.log2; if ([T * l(g0 / g1), T * l(netto / g1), T * 2 ** n, T * 2 ** (n - 1), T * (n - 1), T * (n + 1), T * netto / g1, 2 * T * (1 - naa / netto), T * g0 / g1, T].every((f) => Math.abs(f - d) > 2)) HALVERING.push({ stoff: s, T, b, g0, g1, n, svar: Math.round(d) }); }
  const halv = (fro, n) => rekke(fro, 619, n, (r, f) => { const l = HALVERING.filter((q) => !f || (q.stoff !== f.stoff && q.b === f.b && Math.abs(q.svar - f.svar) > 2)), s = velg(r, Object.keys(HALV).filter((k) => l.some((q) => q.stoff === k))); return velg(r, l.filter((q) => q.stoff === s)); });

  // ---------- Filmen ----------
  // Det vanligste henfallet til hver kjerne i de tre rekkene i naturen. a: alfa, b: beta
  const HENFALL = { "92,238": "a", "90,234": "b", "91,234": "b", "92,234": "a", "90,230": "a", "88,226": "a", "86,222": "a", "84,218": "a", "82,214": "b", "83,214": "b", "84,214": "a", "82,210": "b", "83,210": "b", "84,210": "a", "90,232": "a", "88,228": "b", "89,228": "b", "90,228": "a", "88,224": "a", "86,220": "a", "84,216": "a", "82,212": "b", "83,212": "b", "84,212": "a" };
  const ett = ([z, a], h) => (h === "a" ? [z - 2, a - 4] : [z + 1, a]), flere = (k, l) => [...l].reduce(ett, k);
  const START = [[84, 218, "stoffet Marie Curie oppkalte etter hjemlandet sitt"], [88, 226, "stoffet i de lysende urviserne"], [90, 232, "stoffet fra Løvøya, oppkalt etter Tor"], [92, 238, "stoffet i steinen til Becquerel"]];
  const FILMER = []; for (const [z, a, tekst] of START) { let k = [z, a], l = ""; while (HENFALL[k] && l.length < 6) { l += HENFALL[k]; k = ett(k, HENFALL[k]); const n = (h) => l.split(h).length - 1; if (l.length > 2 && n("a") !== n("b") && n("a") && n("b")) FILMER.push({ start: [z, a], tekst, spor: l, svar: k }); } }
  // De tolv skuffene: svaret, det vanlige feil gir, og kjerner i nærheten
  const film = (fro, n) => { const q = rekke(fro, 631, n, (r, f) => { const k = velg(r, FILMER.filter((p) => !f || (!lik(p.svar, f.svar) && !lik(p.start, f.start)))); const { start: s, spor, svar } = k, na = spor.split("a").length - 1, nb = spor.length - na, feil = [flere(s, [...spor].map((h) => (h === "a" ? "b" : "a"))), flere(s, spor.slice(0, -1)), [s[0] - 2 * na - nb, svar[1]], [s[0] + nb, svar[1]], [svar[0], s[1] - 2 * na], [svar[0] + 1, svar[1]], flere(s, spor.slice(0, -2))];
    const l = [svar]; for (const p of [...feil, ...stokk(r, Object.keys(KJENT).map((t) => t.split(",").map(Number)).filter(([z, a]) => Math.abs(z - svar[0]) < 4 && Math.abs(a - svar[1]) < 9))]) if (l.length < 12 && KJENT[p] && !l.some((t) => lik(t, p))) l.push(p); const skuffer = stokk(r, l); return { ...k, skuffer }; }); return { ...q, riktig: q.skuffer.findIndex((p) => lik(p, q.svar)) }; };

  // ---------- Den skjulte kjernen ----------
  // Ekte baner for alfapartikler fra polonium-210 (5,30 MeV) forbi en gullkjerne som står stille, regnet ut med Coulombs lov. En rute er 43 fm
  const E_ALFA = 5.4075 * 206 / 210, RUTE = 43, D = 1.43996 * 2 * 79 / E_ALFA, baner = {};
  const bane = (n) => (baner[n] ||= (() => { let x = -4000, y = n * RUTE, vx = 1, vy = 0; const P = [], k = D / 2, f = (X, Y) => { const r3 = Math.hypot(X, Y) ** 3; return [k * X / r3, k * Y / r3]; }; for (;;) { const r = Math.hypot(x, y), h = Math.min(.02 * r, 20); if (r > 4300 || (x < -3999 && vx < 0)) break; let a = f(x, y); vx += a[0] * h / 2; vy += a[1] * h / 2; x += vx * h; y += vy * h; a = f(x, y); vx += a[0] * h / 2; vy += a[1] * h / 2; if (r < 900) P.push([x / RUTE, y / RUTE]); } return { P, v: Math.atan2(vy, vx) }; })());
  // Skudd langs en rad (fra venstre) eller en kolonne (ovenfra). kjerne: [rad, kolonne] fra 0. Gir hvor partikkelen går inn og ut, i ruter, og retningen den ender med
  const skudd = (vei, nr, [rad, kol]) => {
    const n = vei === "rad" ? nr - rad : kol - nr, b = bane(Math.abs(n)), s = Math.sign(n) || 1, kx = kol + .5, ky = rad + .5, om = ([x, y]) => (vei === "rad" ? [kx + x, ky + s * y] : [kx - s * y, ky + x]), P = b.P.map(om), r = [Math.cos(b.v), s * Math.sin(b.v)], klem = (q) => Math.max(0, Math.min(8, q)), e = P.findLastIndex(([x, y]) => x >= 0 && x <= 8 && y >= 0 && y <= 8);
    // Ligger kjernen ytterst, kan partikkelen snu før den når brettet. Da går den ut der den kom inn
    const inn = vei === "rad" ? [0, nr + .5] : [nr + .5, 0]; return { inn, ut: e < 0 ? inn : P[e].map(klem), retning: vei === "rad" ? r : [-r[1], r[0]], vinkel: Math.abs(b.v) * 180 / Math.PI, side: n === 0 ? "tilbake" : vei === "rad" ? (n > 0 ? "nedover" : "oppover") : (n > 0 ? "mot venstre" : "mot høyre"), bane: P.filter(([x, y]) => x > -.7 && x < 8.7 && y > -.7 && y < 8.7) };
  };
  const kjerne = (fro, n) => rekke(fro, 641, n, (r, f) => { let q; do q = [Math.floor(r() * 8), Math.floor(r() * 8)]; while (f && (q[0] === f[0] || q[1] === f[1])); return q; });

  // ---------- Stjerneovnen ----------
  const U = 1.66e-27, C = 3.00e8, ATOM = { n: 1.0086649159, "H-1": 1.007825032, "H-2": 2.014101778, "H-3": 3.016049281, "He-3": 3.016029322, "He-4": 4.002603254, "C-12": 12, "O-16": 15.994914619, "Ne-20": 19.992440175, "Mg-24": 23.985041689 }, ZA = { n: [0, 1], "H-1": [1, 1], "H-2": [1, 2], "H-3": [1, 3], "He-3": [2, 3], "He-4": [2, 4], "C-12": [6, 12], "O-16": [8, 16], "Ne-20": [10, 20], "Mg-24": [12, 24] };
  // [inn, ut]. Den siste kjernen mangler på kortet
  const FUSJON = [[["H-2", "H-3"], ["He-4", "n"]], [["H-1", "H-2"], ["He-3"]], [["He-3", "He-3"], ["He-4", "H-1", "H-1"]], [["He-4", "He-4", "He-4"], ["C-12"]], [["C-12", "He-4"], ["O-16"]], [["O-16", "He-4"], ["Ne-20"]], [["C-12", "C-12"], ["Ne-20", "He-4"]], [["Ne-20", "He-4"], ["Mg-24"]]].map(([inn, ut]) => { const m = (l) => l.reduce((s, k) => s + Math.round(ATOM[k] * 1e5), 0), dm = (m(inn) - m(ut)) / 1e5; return { inn, ut, mangler: ut[ut.length - 1], dm, E: dm * U * C * C * 1e12 }; });
  const ovn = (fro, n) => { const q = rekke(fro, 643, n, (r, f) => { const regn = velg(r, [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => !f || Math.abs(FUSJON[k].E - FUSJON[f.regn].E) > .05)), l = [regn, ...stokk(r, [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => k !== regn)).slice(0, 2)]; let kort; do kort = stokk(r, [...l, "jern"]); while (f && kort.indexOf("jern") === f.kort.indexOf("jern")); return { kort, regn }; }); return { ...q, jern: q.kort.indexOf("jern"), svar: Math.round(FUSJON[q.regn].E * 100) / 100 }; };
  const energi = (siffer, q) => Math.abs(siffer[0] + siffer[1] / 10 + siffer[2] / 100 - FUSJON[q.regn].E) <= .0251;   // hjulene godtar 0,02 feil

  return { terning, KART, SYM, KJENT, BIND, navn, MOENSTRE, nokler, KLOKKER, visere, klokke, kode, straaling, KILDER, STOPP, TEGN, borg, tell, HALV, STOFFNAVN, HALVERING, halv, HENFALL, ett, flere, FILMER, film, RUTE, D, bane, skudd, kjerne, ATOM, ZA, FUSJON, ovn, energi, U, C };
})();
if (typeof module !== "undefined") module.exports = LAAS_BLY_TALL;
