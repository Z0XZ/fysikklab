// Tallene i «Det låste laboratoriet»: hver gruppe får sine egne fra et frø, og nye når de har prøvd feil for mange ganger. Ingen skjerm her, så testene kan kjøre fila i Node (bygg/tester/laas.mjs).
"use strict";
const LAAS_TALL = (() => {
  const G = 9.81;
  // Tilfeldige tall som blir like hver gang for samme frø (mulberry32)
  function terning(...n) { let a = 2166136261; for (const x of n) a = Math.imul(a ^ x, 16777619) + 0x9e3779b9 | 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const velg = (r, l) => l[Math.floor(r() * l.length)];
  // Fallet i brønnen: stålkule, 5 cm, med luftmotstand. K er farten den ville endt på
  const K = (() => { const d = .05, m = 7850 * Math.PI / 6 * d ** 3, k = .5 * 1.2 * .47 * Math.PI / 4 * d * d; return Math.sqrt(m * G / k); })();
  const falltid = (h) => K / G * Math.acosh(Math.exp(h * G / K ** 2)), fall = (t) => K ** 2 / G * Math.log(Math.cosh(G * t / K));
  // Dybder der både 9,81 og 10 m/s² gir riktig hele meter. 19 m er ikke med: Da er tida nesten 2 s, og den gale formelen s = gt gir samme svar som ½gt²
  const DYBDER = [11, 12, 13, 14, 15, 16, 18];
  const VOGNER = []; for (let m = 11; m <= 19; m++) for (const a of [1, 1.5, 2, 2.5]) for (let R = 5; R <= 9; R++) { const F = m * a + R; if (F <= 45 && Number.isInteger(F)) VOGNER.push({ masse: m, a, friksjon: R, trekk: F }); }

  function maal(fro, n) {
    let ut = null, forrige = n ? maal(fro, n - 1) : null; const r = terning(fro, 11, n);
    do { const d = velg(r, DYBDER), m = velg(r, [11, 12, 13, 14, 15, 16, 17, 18, 19]), v = velg(r, VOGNER.filter((q) => q.masse === m)); ut = { dybde: d, tid: Math.round(falltid(d) * 100) / 100, ...v, kode: `${d}${m}` }; } while (forrige && (forrige.dybde === ut.dybde || forrige.masse === ut.masse) || ut.dybde === ut.masse);
    return ut;
  }
  // Bolten i døra trenger E, og knekker ved E · 1,1. Høyden skal være mellom 0,65 og 1,5 m
  function bolt(fro, n, masse) {
    const l = []; for (let E = 100; E <= 220; E += 10) { const h = E / masse / G; if (h > .65 && h < 1.5) l.push(E); }
    let E = velg(terning(fro, 23, 0, masse), l); for (let i = 1; i <= n; i++) E = velg(terning(fro, 23, i, masse), l.filter((q) => Math.abs(q - E) >= 20 && (E < q * .97 || E > Math.round(q * 1.1)))); return { E, maks: Math.round(E * 1.1), min: E / masse / G, hoyst: Math.round(E * 1.1) / masse / G };
  }
  const slipp = (h, masse, b) => { const E = masse * G * h; return E < b.E * .98 ? "lite" : E > b.maks ? "mye" : "aapen"; };   // to prosent slingringsmonn, for avrunding til hele centimeter og for dem som bruker 10 m/s²

  // Påstandene på bildene. holder: den har en god kilde
  const PAASTANDER = {
    eplefall: { t: "Newton så et eple falle og tenkte på tyngdekraften.", holder: true }, halley: { t: "Halley betalte for å få trykt boka til Newton.", holder: true }, husarrest: { t: "Galilei satt i husarrest da den siste boka hans kom ut.", holder: true }, vann: { t: "Galilei målte tid med vann som rant ned i et glass.", holder: true },
    eplehode: { t: "Newton fikk et eple i hodet.", holder: false }, kikkert: { t: "Galilei fant opp kikkerten.", holder: false }, taarn: { t: "Galilei slapp ulike kuler fra tårnet i Pisa foran studentene.", holder: false }, dommer: { t: "Galilei sa «og likevel beveger den seg» til dommerne.", holder: false },
  };
  // Fire av de åtte, og mellom én og tre av dem holder. Etter feil byttes to av dem
  function bilder(fro, n) {
    const ok = (l) => { const h = l.filter((q) => PAASTANDER[q].holder).length; return h >= 1 && h <= 3; }, alle = Object.keys(PAASTANDER); let l, r = terning(fro, 37, 0);
    do { l = alle.map((q) => [r(), q]).sort((a, b) => a[0] - b[0]).slice(0, 4).map((q) => q[1]); } while (!ok(l));
    for (let i = 1; i <= n; i++) { r = terning(fro, 37, i); let ny; do { const a = Math.floor(r() * 4), b = (a + 1 + Math.floor(r() * 3)) % 4, rest = alle.filter((q) => !l.includes(q)), c = velg(r, rest), d = velg(r, rest.filter((q) => q !== c)); ny = [...l]; ny[a] = c; ny[b] = d; } while (!ok(ny) || ny.every((q, k) => PAASTANDER[q].holder === PAASTANDER[l[k]].holder)); l = ny; }
    return l;
  }
  return { G, maal, bolt, slipp, bilder, PAASTANDER, falltid, fall, DYBDER, VOGNER, terning, velg };
})();
if (typeof module !== "undefined") module.exports = LAAS_TALL;
