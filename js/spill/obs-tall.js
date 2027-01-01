// Tallene i «Det stengte observatoriet»: hver gruppe får sine egne fra et frø (st.fro), og nye når de har prøvd feil tre ganger (st.omg). Ingen skjerm her, så testene kan kjøre fila i Node (bygg/tester/obs.mjs).
// Tallene er valgt slik at de vanligste feilene gir tydelig andre svar enn det riktige.
"use strict";
const OBS_TALL = (() => {
  const g = 9.81, GK = 6.67e-11, e = 1.60e-19, me = 9.11e-31, h = 6.63e-34, c = 3.00e8, u = 1.66e-27, JORD = { M: 5.97e24, R: 6.371e6 }, rad = Math.PI / 180;
  // Tilfeldige tall som blir like hver gang for samme frø (mulberry32)
  function terning(...n) { let a = 2166136261; for (const x of n) a = Math.imul(a ^ x, 16777619) + 0x9e3779b9 | 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const velg = (r, l) => l[Math.floor(r() * l.length)], fra = (r, a, b, s = 1) => +(a + s * Math.floor(r() * (Math.round((b - a) / s) + 1))).toFixed(6), bland = (r, l) => { const k = [...l]; for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [k[i], k[j]] = [k[j], k[i]]; } return k; };
  // Nye tall etter feil: ny(r) gir tallene, og de skal ikke ligne på de forrige. svar(x) er det de skal fram til
  function rekke(st, salt, gaate, ny, svar, skille = .04) { const n = (st.omg && st.omg[gaate]) || 0; let f = null; for (let i = 0; i <= n; i++) { const r = terning(st.fro, salt, i); let x, k = 0; do x = ny(r); while (f !== null && k++ < 200 && Math.abs(svar(x) / svar(f) - 1) < skille); f = x; } return f; }
  // Et utvalg av n fra en samling, som er godt nok etter ok(l), og ikke det samme som sist
  function utvalg(st, salt, gaate, liste, antall, ok) { const n = (st.omg && st.omg[gaate]) || 0; let f = null; for (let i = 0; i <= n; i++) { const r = terning(st.fro, salt, i); let x; do x = bland(r, liste).slice(0, antall); while (!ok(x) || (f && x.filter((q) => f.includes(q)).length > antall - 2)); f = x; } return f; }

  // ---------- 1 Verkstedet ----------
  const KRAFT = { sving: "venstre", kastopp: "ned", kasttopp: "ned", satellitt: "venstre", hjulbunn: "opp", hjulside: "hoyre", fallskjerm: "null", looptopp: "ned", bakketopp: "ned", puck: "null", pendel: "opp", kastned: "ned" };
  const PLATER = [[2.3, .55], [2.7, .80], [3.0, .40], [3.3, .65], [3.7, .45], [4.0, .75]], KANON = { h: 1.10, s1: 4.0 };   // x og y fra munningen til platene, og hvor høyt munningen er over sanda
  const LOOP = { R: .20 }, kastfart = (x, y, v) => Math.sqrt(g * x * x / (2 * Math.cos(v * rad) ** 2 * (x * Math.tan(v * rad) - y)));
  function verkstedet(st) {
    const kraft = utvalg(st, 101, "kraft", Object.keys(KRAFT), 4, (l) => new Set(l.map((k) => KRAFT[k])).size >= 3 && l.filter((k) => KRAFT[k] === "null").length <= 1);
    const k = fra(terning(st.fro, 102, 0), 82, 100, 1), kast = rekke(st, 103, "kast", (r) => { const i = Math.floor(r() * 6), v = velg(r, [35, 40, 45]), [x, y] = PLATER[i], V = kastfart(x, y, v); return { i, x, y, vinkel: v, V, s: V / k * 100 }; }, (x) => x.s, .05);
    const v1 = k * KANON.s1 / 100; Object.assign(kast, { k, v1, x1: v1 * Math.sqrt(2 * KANON.h / g) });
    const reg = rekke(st, 104, "regulator", (r) => { const L = velg(r, [.24, .26, .28, .30, .32, .34]), a = velg(r, [35, 40, 50, 55, 60]), w = Math.sqrt(g / (L * Math.cos(a * rad))); return { L, a, w, rpm: w * 30 / Math.PI }; }, (x) => x.rpm, .05);
    const loop = rekke(st, 105, "loop", (r) => { const m = velg(r, [.12, .15, .18, .20, .24]), f = fra(r, .5, 2.2, .1), N = Math.round(f * m * g * 10) / 10, v2 = (N + m * g) * LOOP.R / m; return { m, N, v2, R: LOOP.R, h: 2 * LOOP.R + v2 / (2 * g) }; }, (x) => x.h, .04);
    return { kraft: kraft.map((n) => ({ n, svar: KRAFT[n] })), kast, reg, loop };
  }

  // ---------- 2 Kuppelen ----------
  // Måner: banens store halvakse i mill. km og omløpstid i døgn. Planeter: masse i kg (NASA Planetary Fact Sheet)
  const MAANER = [["Io", "Jupiter", .4218, 1.769, 1.898e27], ["Europa", "Jupiter", .6711, 3.551, 1.898e27], ["Ganymedes", "Jupiter", 1.0704, 7.155, 1.898e27], ["Callisto", "Jupiter", 1.8827, 16.689, 1.898e27], ["Rhea", "Saturn", .5270, 4.518, 5.68e26], ["Titan", "Saturn", 1.2219, 15.945, 5.68e26], ["Titania", "Uranus", .4363, 8.706, 8.68e25], ["Oberon", "Uranus", .5835, 13.463, 8.68e25], ["Triton", "Neptun", .3548, 5.877, 1.02e26]];
  const SMAA = [["Ceres", 4.60, 2.768], ["Juno", 4.36, 2.670], ["Vesta", 3.63, 2.362], ["Lutetia", 3.80, 2.435], ["Mathilde", 4.31, 2.647], ["Eros", 1.76, 1.458]];
  const KLODER = { Merkur: { M: 3.30e23, R: 2.440e6 }, Venus: { M: 4.87e24, R: 6.052e6 }, Jorda: JORD, Månen: { M: 7.3e22, R: 1.738e6 }, Mars: { M: 6.42e23, R: 3.396e6 } };
  const baneT = (r, M) => 2 * Math.PI * Math.sqrt(r ** 3 / (GK * M)), hoydeAv = (T) => (GK * JORD.M * T * T / (4 * Math.PI ** 2)) ** (1 / 3) - JORD.R;
  const ravnT = (st) => rekke(st, 205, "ravn", (r) => fra(r, 96.5, 110, .5), (x) => x, .02);   // perioden i minutter
  function kuppelen(st) {
    const maane = rekke(st, 201, "plater", (r) => { const [navn, planet, a, T, M] = velg(r, MAANER); return { navn, planet, r: a, T, M, fase: fra(r, .1, .9, .1) }; }, (x) => x.M * (1 + x.r * 1e-3), 1e-5);
    const smaa = rekke(st, 202, "maskin", (r) => { const [navn, T, a] = velg(r, SMAA); return { navn, T, a, r: T ** (2 / 3) }; }, (x) => x.r, .01);
    const kanon = rekke(st, 203, "kanon", (r) => { const k = velg(r, Object.keys(KLODER)), K = KLODER[k], H = Math.round(K.R / 1e3 * fra(r, .15, .45, .05) / 50) * 50; return { klode: k, ...K, h: H, v: Math.sqrt(GK * K.M / (K.R + H * 1e3)) }; }, (x) => x.v, .05);
    const sonde = rekke(st, 204, "sonde", (r) => { const k = velg(r, ["Merkur", "Månen", "Mars"]), K = KLODER[k], f = fra(r, .5, 1.6, .1), v = Math.round(Math.sqrt(2 * GK * K.M / K.R * f / (1 + f)) / 10) * 10, rm = 1 / (1 / K.R - v * v / (2 * GK * K.M)); return { klode: k, ...K, v, rmaks: rm, h: (rm - K.R) / 1e3, unnslipp: Math.sqrt(2 * GK * K.M / K.R) }; }, (x) => x.h, .05);
    const T = ravnT(st), q = terning(st.fro, 206, (st.omg && st.omg.ravn) || 0), start = 20 * 3600 + fra(q, 0, 3000, 10), skygge = fra(q, 1900, 2050, 10);   // sekunder etter midnatt, og hvor lenge Ravn er i jordskyggen
    return { maane, smaa, kanon, sonde, ravn: { T, h: hoydeAv(T * 60) / 1e3, logg: [0, 1, 2].map((i) => [start + i * T * 60, start + i * T * 60 + skygge]) } };
  }

  // ---------- 3 Magnetkjelleren ----------
  const ISOTOPER = [["bor", 10, 11], ["neon", 20, 22], ["magnesium", 24, 26], ["klor", 35, 37], ["argon", 36, 40], ["kalium", 39, 41], ["kobber", 63, 65]];
  // Ringen sett rett forfra, og hvilken vei strømmen går
  const LENZ = { utOker: "med", utMinker: "mot", innOker: "mot", innMinker: "med", inneIFeltet: "ingen", utAvInn: "med", innIUt: "med", nordMot: "mot", nordBort: "med", stille: "ingen", innIInn: "mot" };
  function magnetkjelleren(st) {
    const olje = rekke(st, 301, "olje", (r) => { const n = bland(r, [2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), d = velg(r, [4.0, 5.0, 6.0]), draaper = n.map((k) => { let m, U; do { m = fra(r, 2.2, 5.8, .1); U = Math.round(m * 1e-15 * g * d * 1e-3 / (k * e)); } while (Math.abs(m * 1e-15 * g * d * 1e-3 / (U * e) / k - 1) > .006 || U < 60); return { m, U, n: k }; }); return { d, draaper, kode: n.join("") }; }, (x) => Number(x.kode), .02);
    const vekt = rekke(st, 302, "vekt", (r) => { const B = fra(r, 62, 148, 2), L = velg(r, [4.0, 5.0, 6.0, 8.0]), m0 = fra(r, 160, 190, .5); return { B, L, m0 }; }, (x) => x.B, .08);
    const gen = rekke(st, 303, "generator", (r) => { let x; do { const A = velg(r, [.020, .024, .030, .036]), f = velg(r, [25, 50]), U = velg(r, [24, 36, 48, 60]); x = { A, f, U, N: U / (vekt.B * 1e-3 * A * 2 * Math.PI * f) }; } while (x.N < 25 || x.N > 260); return x; }, (x) => x.N, .06);
    const ror = rekke(st, 304, "ror", (r) => { const U = fra(r, 150, 300, 10), R = fra(r, 3.0, 5.5, .5), k = velg(r, [.65, .70, .78, .82]), v = Math.sqrt(2 * e * U / me), B = me * v / (e * R * 1e-2); return { U, R, k, v, B, I: B * 1e3 / k }; }, (x) => x.I, .05);
    const spek = rekke(st, 305, "spek", (r) => { const [stoff, a, b] = velg(r, ISOTOPER), B1 = velg(r, [.10, .15, .20]), v = fra(r, 4, 9, 1) * 1e4, E = v * B1, B2 = Math.round(b * u * v / (e * fra(r, .110, .140, .005)) * 1000) / 1000, D = (A) => 2 * A * u * v / (e * B2); return { stoff, a, b, B1, E, v, B2, da: D(a), db: D(b), kode: `${a}${b}` }; }, (x) => Number(x.kode), .001);
    const lenz = utvalg(st, 306, "lenz", Object.keys(LENZ), 4, (l) => new Set(l.map((k) => LENZ[k])).size === 3).map((n) => ({ n, svar: LENZ[n] }));
    return { olje, vekt, gen, ror, spek, lenz };
  }

  // ---------- 4 Lysrommet ----------
  const METALLER = [["cesium", 2.1], ["kalium", 2.3], ["kalsium", 2.9], ["magnesium", 3.68], ["aluminium", 4.08], ["sink", 4.3]];
  const STRIPER = { elektroner: 1, enSpalte: 0, detektor: 0, fotoner: 1, laser: 1, kuler: 0, c60: 1, detektorAv: 1, faa: 0, helium: 1 };
  function lysrommet(st) {
    const gitter = rekke(st, 401, "gitter", (r) => { let x; do { const l = velg(r, [445, 488, 515, 532, 561, 594, 633, 650]), N = velg(r, [300, 500, 600]), L = 1.20, n = velg(r, [1, 2]), d = 1e-3 / N, s = n * l * 1e-9 / d; x = { l, N, L, n, d, s, v: Math.asin(s) / rad, x: L * Math.tan(Math.asin(Math.min(.99, s))) }; } while (x.s > .62 || x.s < .28 || x.x > 1.0); return x; }, (x) => x.l, .03);
    const foto = rekke(st, 402, "foto", (r) => { const [navn, W] = velg(r, METALLER); let l, U; do { l = velg(r, [200, 220, 240, 254, 280, 300, 320, 365, 405, 436]); U = h * c / (l * 1e-9) / e - W; } while (U < .45 || U > 2.6); return { navn, W, l, U }; }, (x) => x.W, .03);
    const elektron = rekke(st, 403, "elektron", (r) => { const l = fra(r, .100, .200, .005); return { l, U: h * h / (2 * me * e * (l * 1e-9) ** 2) }; }, (x) => x.U, .08);
    const spalter = utvalg(st, 404, "spalter", Object.keys(STRIPER), 6, (l) => { const n = l.filter((k) => STRIPER[k]).length; return n >= 2 && n <= 4; }).map((n) => ({ n, svar: STRIPER[n] }));
    const teller = rekke(st, 405, "teller", (r) => { const P = fra(r, 1.2, 9.6, .2), eta = fra(r, 15, 60, 5), E = h * c / (gitter.l * 1e-9); return { P, eta, E, n: eta / 100 * P * 1e-15 / E }; }, (x) => x.n, .06);
    return { gitter, foto, elektron, spalter, teller };
  }

  // ---------- 5 Klokketårnet ----------
  const gamma = (b) => 1 / Math.sqrt(1 - b * b);
  const PAASTANDER = { lysfart: 1, samtidig: 1, masse: 0, fri: 1, saktest: 0, kortere: 1, paatvers: 0, naertjord: 1, gps: 1, fortere: 0, heis: 1, lysboy: 1, egen: 1, legeme: 0 };
  const MORSE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", Æ: ".-.-", Ø: "---.", Å: ".--.-" };
  function klokketaarnet(st) {
    const myon = rekke(st, 501, "myon", (r) => { const b = velg(r, [.950, .960, .970, .980, .985, .990, .992, .994, .995]); return { b, g: gamma(b), t: 2.20 * gamma(b) }; }, (x) => x.t, .05);
    const klokka = rekke(st, 502, "klokka", (r) => { const b = velg(r, [.55, .60, .65, .70, .75, .80, .85, .90, .95]), N = fra(r, 400, 900, 50); return { b, N, g: gamma(b), n: N / gamma(b) }; }, (x) => x.n, .04);
    const tog = rekke(st, 503, "tog", (r) => { const L0 = fra(r, 120, 240, 10), L = Math.round(L0 * fra(r, .40, .85, .05)); return { L0, L, b: Math.sqrt(1 - (L / L0) ** 2) }; }, (x) => x.b, .03);
    const paastander = utvalg(st, 504, "paastander", Object.keys(PAASTANDER), 5, (l) => { const n = l.filter((k) => PAASTANDER[k]).length; return n >= 2 && n <= 3; }).map((n) => ({ n, svar: PAASTANDER[n] }));
    const T = ((st.m && st.m.dogn) || 204) / 2, H = Math.round(hoydeAv(T * 60) / 1e4) * 10, r = JORD.R + H * 1e3, v2 = GK * JORD.M / r, sr = -v2 / (2 * c * c) * 86400e6, gr = GK * JORD.M / (c * c) * (1 / JORD.R - 1 / r) * 86400e6;
    const ORD = ["LYTTER", "VINTER", "STJERNE", "NORDLYS", "HJEMME", "VERDEN"], ord = ORD[(Math.floor(terning(st.fro, 506, 0)() * 6) + ((st.omg && st.omg.signal) || 0)) % 6];
    return { myon, klokka, tog, paastander, ravn: { T, h: H, r, v: Math.sqrt(v2), sr, gr, sum: sr + gr }, ord };
  }
  return { g, GK, e, me, h, c, u, JORD, KLODER, KRAFT, PLATER, KANON, LOOP, kastfart, MAANER, SMAA, baneT, ravnT, ISOTOPER, LENZ, METALLER, STRIPER, PAASTANDER, MORSE, gamma, terning, velg, bland, verkstedet, kuppelen, magnetkjelleren, lysrommet, klokketaarnet };
})();
if (typeof module !== "undefined") module.exports = OBS_TALL;
