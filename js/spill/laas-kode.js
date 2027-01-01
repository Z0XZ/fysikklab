// Gruppekoden i «Det låste laboratoriet» og «Det stengte observatoriet». Den sier hvilke tall en gruppe har i rommet de er i, så læreren kan slå opp fasiten (js/laas-laerer.js). Koden står i hintvinduet (laas.js), og ingenting sendes noe sted.
//
//   LAAS_KODE.lag(id, st)    koden, for eksempel «K7M2-P4»
//   LAAS_KODE.les(kode)      { id, fro, omg, dogn }, eller null hvis koden er skrevet feil
//
// Koden er ett stort tall: rommet, frøet, døgnene (i Maskinen) eller to ganger omløpstida til Ravn i minutter (i Klokketårnet), og hvor mange ganger hver gåte har fått nye tall. Det siste tegnet er en kontroll. Den fanger alltid ett galt tegn og to nabotegn som er byttet om.
// Rekkefølgen i ROM kan ikke endres, for da betyr gamle koder noe annet. Nye rom og gåter legges til sist.
"use strict";
const LAAS_KODE = (() => {
  const TEGN = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", N = BigInt(TEGN.length), FROE = 1000000n, DOEGN = 1000n;
  const ROM = [["kontoret", ["maal", "bolt", "bilder"]], ["tavlerommet", ["last", "vei", "bord", "laas"]], ["moerkerommet", ["plakat", "foto", "forst", "lamper", "piler", "stjerner"]], ["blyrommet", ["nokler", "klokke", "borg", "halv", "film", "kjerne", "ovn"]], ["maskinen", ["hjertet", "hjul", "vann", "vogn", "ring", "start"]],
    ["verkstedet", ["kraft", "kast", "regulator", "loop"]], ["kuppelen", ["plater", "maskin", "kanon", "sonde", "ravn"]], ["magnetkjelleren", ["olje", "vekt", "generator", "ror", "spek", "lenz"]], ["lysrommet", ["gitter", "foto", "elektron", "spalter", "teller"]], ["klokketaarnet", ["myon", "klokka", "tog", "paastander", "ravnur", "signal"]]];   // de fem siste er «Det stengte observatoriet»
  const PLASS = 8n, FLERE = 7, medDogn = ["maskinen", "klokketaarnet"];   // plass 7 betyr at nummeret på rommet står i neste siffer: 7 pluss det
  const kontroll = (t) => TEGN[[...t].reduce((s, q, i) => (s + (t.length - i + 1) * TEGN.indexOf(q)) % TEGN.length, 0)];
  function lag(id, st) {
    const i = ROM.findIndex((q) => q[0] === id), l = ROM[i][1].map((k) => Math.min(63, st.omg[k] || 0)), stor = l.some((n) => n > 7), B = stor ? 64n : 8n; let n = l.reduceRight((s, k) => s * B + BigInt(k), 0n);
    n = (n * 2n + (stor ? 1n : 0n)) * DOEGN + BigInt(medDogn.includes(id) ? (st.m && st.m.dogn) || 0 : 0); n = n * FROE + BigInt(st.fro); n = i < FLERE ? n * PLASS + BigInt(i) : (n * PLASS + BigInt(i - FLERE)) * PLASS + BigInt(FLERE); let t = ""; while (n > 0n) { t = TEGN[Number(n % N)] + t; n /= N; } t = t.padStart(5, TEGN[0]); t += kontroll(t); return t.replace(/(.{4})(?=.)/g, "$1-");
  }
  function les(kode) {
    const t = String(kode).toUpperCase().replace(/[\s-]/g, ""); if (t.length < 6 || t.length > 20 || [...t].some((q) => !TEGN.includes(q)) || kontroll(t.slice(0, -1)) !== t.at(-1)) return null; let n = [...t.slice(0, -1)].reduce((s, q) => s * N + BigInt(TEGN.indexOf(q)), 0n); const ta = (m) => { const r = n % m; n /= m; return Number(r); };
    const nr = ta(PLASS), rom = ROM[nr < FLERE ? nr : FLERE + ta(PLASS)], fro = ta(FROE), dogn = ta(DOEGN), B = ta(2n) ? 64n : 8n; if (!rom || !fro) return null; const omg = Object.fromEntries(rom[1].map((k) => [k, ta(B)])); return n === 0n ? { id: rom[0], fro, omg, dogn } : null;
  }
  return { ROM, TEGN, lag, les };
})();
if (typeof module !== "undefined") module.exports = LAAS_KODE;
