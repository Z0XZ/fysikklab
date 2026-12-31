// Tallene til Mørkerommet i «Det låste laboratoriet»: plakaten, fotografiene, forstørreren, lampene, pilene og stjernene. Ingen skjerm her, så testene kan kjøre fila i Node (bygg/tester/laas-moerke.mjs).
"use strict";
const LAAS_MOERKE_TALL = (() => {
  const { terning, velg } = typeof LAAS_TALL === "undefined" ? require("./laas-tall.js") : LAAS_TALL;
  const stokk = (r, l) => l.map((q) => [r(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), like = (a, b) => a.length === b.length && a.every((q, i) => q === b[i]), par = (l) => l.flatMap((a) => l.filter((b) => b !== a).map((b) => [a, b]));
  const rekke = (fro, salt, n, ny) => { let q = null; for (let i = 0; i <= n; i++) q = ny(terning(fro, salt, i), q); return q; };   // hver ny utgave lages ut fra den forrige, så den aldri blir den samme

  // ---------- Plakaten ----------
  // siffer: det man ser i rødt, grønt og blått lys. hjul: fargen på hvert hjul fra venstre (0 rød, 1 grønn, 2 blå). Rekkefølgen er aldri rød, grønn, blå
  const HJUL = [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  const plakat = (fro, n) => { const p = rekke(fro, 503, n, (r, f) => ({ siffer: stokk(r, [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((q) => !f || !f.siffer.includes(q))).slice(0, 3), hjul: velg(r, HJUL.filter((q) => !f || !like(q, f.hjul))) })); return { ...p, kode: p.hjul.map((k) => p.siffer[k]) }; };

  // ---------- Fotografiene ----------
  // Det eldste kamerabildet som er bevart, er fra 1826 eller 1827. Motivene under «falske» er eldre
  const EKTE = ["sol1845", "maxwell", "vega", "roentgen", "formoerkelse", "dna", "jorda"], FALSKE = ["galilei", "huygens", "newton", "galvani", "herschel"];
  const foto = (fro, n) => { const q = rekke(fro, 509, n, (r, f) => { let falske; do falske = stokk(r, FALSKE).slice(0, 2); while (f && falske.every((k) => f.falske.includes(k))); let rad; do rad = stokk(r, [...falske, ...stokk(r, EKTE).slice(0, 3)]); while (f && falske.every((k) => f.rad.indexOf(f.falske[0]) === rad.indexOf(k) || f.rad.indexOf(f.falske[1]) === rad.indexOf(k))); return { falske, rad }; }); return { rad: q.rad, falske: q.rad.map((k, i) => (q.falske.includes(k) ? i : -1)).filter((i) => i >= 0) }; };

  // ---------- Forstørreren ----------
  // Tida vokser med kvadratet av avstanden. Uret godtar ett sekund feil, så de vanlige feilene (samme tid, bare forholdet, delt i stedet for ganget) ligger lenger unna enn det
  const FORST = []; for (const t of [4, 5, 6, 8, 10, 12, 16]) for (const a of [20, 24, 25, 30, 36, 40]) for (let b = 20; b <= 60; b += 5) { const k = b / a, r = t * k * k; if (a === b || r < 3 || r > 60 || Math.abs(r - Math.round(r)) > 1e-9) continue; if ([t, t * k, t / k, t / k / k].every((f) => Math.abs(f - r) > Math.max(.15 * r, 1.5))) FORST.push({ t, a, b, svar: Math.round(r) }); }
  const forst = (fro, n) => rekke(fro, 521, n, (r, f) => velg(r, f ? FORST.filter((q) => Math.abs(q.svar - f.svar) > 2 && q.b !== f.b) : FORST));
  const belyst = (sek, cm, q) => (cm !== q.b ? "hoyde" : sek < q.svar - 1 ? "blekt" : sek > q.svar + 1 ? "svart" : "riktig");
  // Skålene står aldri i riktig rekkefølge fra venstre. 0 fremkaller, 1 stoppbad, 2 fiks, 3 vann
  const skaaler = (fro) => { const r = terning(fro, 523, 0); let l; do l = stokk(r, [0, 1, 2, 3]); while (l.filter((q, i) => q === i).length > 1 || like(l, [3, 2, 1, 0])); return l; };

  // ---------- Spektrallampene ----------
  // De sterkeste synlige linjene, i nanometer (NIST, avrundet)
  const LINJER = { H: [410, 434, 486, 656], He: [447, 471, 492, 502, 588, 668, 707], Ne: [540, 585, 640, 651, 693, 703], Na: [589, 590], Hg: [405, 436, 546, 577, 579], Cd: [468, 480, 509, 644] }, STOFF = { H: "hydrogen", He: "helium", Ne: "neon", Na: "natrium", Hg: "kvikksølv", Cd: "kadmium" };
  const lamper = (fro, n) => rekke(fro, 541, n, (r, f) => { const andre = Object.keys(LINJER).filter((q) => q !== "Hg"); if (!f) return stokk(r, ["Hg", ...stokk(r, andre).slice(0, 3)]); const ny = velg(r, andre.filter((q) => !f.includes(q))), ut = velg(r, f.filter((q) => q !== "Hg")); let l; do l = stokk(r, f.map((q) => (q === ut ? ny : q))); while (l.indexOf("Hg") === f.indexOf("Hg")); return l; });

  // ---------- Skjult skrift ----------
  const h = 6.63e-34, c = 3.00e8, B = 2.18e-18, linje = ([o, n]) => h * c / (B * (1 / n ** 2 - 1 / o ** 2)) * 1e9;   // spranget fra nivå o til nivå n, i nm
  const SYNLIG = [[3, 2], [4, 2], [5, 2], [6, 2]], USYNLIG = [[2, 1], [3, 1], [4, 3], [5, 3], [5, 4]], FEIL_NM = 4;
  const piler = (fro, n) => { const q = rekke(fro, 547, n, (r, f) => { const s = velg(r, par(SYNLIG).filter(([a, b]) => !f || !f.s.includes(a) || !f.s.includes(b))), u = velg(r, USYNLIG), hvor = velg(r, [0, 1, 2]), l = [...s]; l.splice(hvor, 0, u); return { s, l }; }); return { piler: q.l, svar: q.s.map(linje), usynlig: q.l.findIndex((p) => p[1] !== 2) }; };
  const farger = (l, q) => l.length === 2 && l.every((x, i) => Math.abs(x - q.svar[i]) <= FEIL_NM);

  // ---------- Stjerneplatene ----------
  const WIEN = 2.90e-3, topp = (T) => WIEN / (T * 1000) * 1e9, planck = (l, T) => l ** -5 / Math.expm1(1.43878e7 / (l * T));   // T i tusen kelvin i topp, i kelvin i planck. l i nm
  const stjerner = (fro, n) => { const T = rekke(fro, 557, n, (r, f) => { let l; do l = stokk(r, [3, 4, 5, 6, 7, 8, 9]).slice(0, 3); while ((l[0] < l[1] && l[1] < l[2]) || (f && l.filter((q) => f.includes(q)).length > 1)); return l; }); return { T, kode: [...T].sort((a, b) => a - b) }; };

  return { plakat, foto, EKTE, FALSKE, forst, FORST, belyst, skaaler, LINJER, STOFF, lamper, linje, piler, farger, SYNLIG, USYNLIG, stjerner, topp, planck, h, c, B, WIEN };
})();
if (typeof module !== "undefined") module.exports = LAAS_MOERKE_TALL;
