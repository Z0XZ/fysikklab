// Siste dråpe: frie oppdrag. De tar aldri slutt: Eleven får nye tall hver gang, fra et av brettene hen har klart, og tastene er av. Oppdragene er regneprøvene
// i draape-prove.js med en annen ramme, så en ny regneprøve blir også et fritt oppdrag når id-en settes inn i NIVA. Ingen DOM. Kjøres i Node av bygg/tester/draape-frie.mjs.
//
// Alt riktig gir ett krystall og én til på rekka. Bommer eleven, begynner rekka på nytt. Jo lengre rekke, jo vanskeligere oppdrag.
// { rekke, id, fro, paa, sist } ligger i nettleseren (fl-draape-frie). paa er sann mens oppdraget flys, så det teller som bom å gå ut midt i.
// Antallet eleven har klart, og den beste rekka, ligger sammen med brettene som «frie» (se draape-lager.js), så de følger med i lagringskoden.
(function () {
  "use strict";
  const node = typeof module !== "undefined" && module.exports, P = node ? require("./draape-prove.js") : window.DRAAPE_PROVE;
  const NIVA = [
    ["ned", "sjakt", "gruve1", "storm1", "rom1", "magnet1", "bane1", "vrak1", "is1", "skred1", "mork1", "rela1"],            // ett steg
    ["fjell", "gruve2", "storm2", "rom2", "magnet2", "ekstra1", "is2", "kald1", "kraft1", "skred2", "ringen2", "mork2", "rela2"],                  // flere steg, eller en formel mer
    ["grotte", "ekstra2", "bane2", "ekstra3", "vrak2", "kald2", "kraft2", "stjerne1", "stjerne2", "ringen1"],                                 // det vanskeligste
  ];
  const KRAV = [0, 2, 5];   // så mange på rad før hvert nivå
  const FARGER = { ned: ["ned", "sjakt", "ekstra2", "fjell"], fjell: ["fjell", "ekstra1", "ned"], sjakt: ["sjakt", "ned"] };
  const nivaa = (rekke) => KRAV.filter((k) => rekke >= k).length;   // 1, 2 eller 3
  function rens(g) { const q = g && typeof g === "object" ? g : {}; return { rekke: Number.isInteger(q.rekke) && q.rekke > 0 ? q.rekke : 0, id: P.PROVER[q.id] ? q.id : "", fro: q.fro > 0 ? Math.floor(q.fro) : 0, paa: !!q.paa, sist: Array.isArray(q.sist) ? q.sist.filter((x) => P.PROVER[x]).slice(0, 2) : [] }; }
  function trekning(fro) { let q = fro >>> 0; return () => { q = (q + 0x6d2b79f5) >>> 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }
  // Id-en til det neste oppdraget. klare er brettene eleven har klart. På nivå 3 er også nivå 2 med. Er det for få på nivået til å variere, tas det nærmeste under, og så over.
  function velg(rekke, klare, sist = [], tilf = Math.random) {
    const n = nivaa(rekke), paa = (...i) => i.flatMap((x) => NIVA[x - 1] || []).filter((id) => klare.includes(id));
    const lag = [n === 3 ? paa(2, 3) : paa(n), ...(n > 1 ? [paa(n - 1), paa(1)] : []), paa(1, 2, 3)], uten = (x) => lag.map((q) => q.filter((id) => !x.includes(id))).find((q) => q.length), q = uten(sist) || uten(sist.slice(0, 1)) || uten([]) || [];   // helst ingen av de to siste
    return q[Math.floor(tilf() * q.length)] || "";
  }
  // Oppdraget eleven skal ha nå. Det samme kommer igjen til det er fløyet, så det ikke går an å bytte seg til et lettere.
  function neste(g, klare, tilf = Math.random) {
    const q = rens(g); if (q.paa) Object.assign(q, { rekke: 0, id: "", paa: false });
    if (!q.id || !q.fro || !klare.includes(q.id)) { q.id = velg(q.rekke, klare, q.sist, tilf); q.fro = 1 + Math.floor(tilf() * 2e9); q.sist = [q.id, ...q.sist].slice(0, 2); }
    return q;
  }
  const ferdig = (g, ok) => ({ ...rens(g), rekke: ok ? rens(g).rekke + 1 : 0, id: "", fro: 0, paa: false });
  function bane(id, fro) { const r = trekning(fro), farge = FARGER[id]?.[fro % FARGER[id].length], b = P.bane(id, r); return { ...b, ...(farge ? { palett: farge } : {}), id: "fritt", fritt: true, navn: b.navn.replace("Regneprøve", "Fritt oppdrag") }; }
  const API = { NIVA, KRAV, nivaa, rens, velg, neste, ferdig, bane };
  if (node) module.exports = API; else window.DRAAPE_FRIE = API;
})();
