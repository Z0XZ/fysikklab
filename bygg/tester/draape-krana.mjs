// Krana i Siste dråpe (js/spill/draape-krana-fysikk.js): riktig regning gir presis levering med alle tall som kan trekkes, og vanlige feil gjør det ikke.
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { ROT, sjekk, slutt } from "./felles.mjs";
const R = createRequire(import.meta.url), K = R(path.join(ROT, "js/spill/draape-krana-fysikk.js")), L = R(path.join(ROT, "js/spill/draape-lager.js")), { BANER } = R(path.join(ROT, "js/spill/draape-fysikk.js"));
let fro = 20261223; const tilf = () => { fro = (Math.imul(fro, 1664525) + 1013904223) >>> 0; return fro / 2 ** 32; };
// Formlene ligger bare lokalt (draape-krana-fasit.mjs er i .gitignore). Uten dem testes bare reglene.
const fasit = path.join(ROT, "bygg/tester/draape-krana-fasit.mjs"), REGN = fs.existsSync(fasit) ? (await import(fasit)).REGN : null;
if (!REGN) console.log("draape-krana: hopper over formlene, for draape-krana-fasit.mjs finnes ikke her");
function kjor(id, p, v) { const s = K.ny(id, p); K.sett(s, v); for (let i = 0; i < 60 / K.DT && s.fase !== "ferdig"; i++) K.steg(s); sjekk(s.fase === "ferdig", `${id} blir aldri ferdig`); return s; }
const N = 400;
if (REGN) for (const k of L.KRAN) {
  const [rett, ...feil] = REGN[k.id], treff = feil.map(() => 0); let verst = 0, verst2 = 0, lengst = 0;
  for (let i = 0; i < N; i++) {
    const p = K.trekk(k.id, tilf), v = rett(p), s = kjor(k.id, p, Number(v.toPrecision(3))), s2 = kjor(k.id, p, Number(v.toPrecision(2)));
    sjekk(v > 0 && v < K.maks(s), `${k.id}: svaret ${v} går ikke an å skrive inn`); sjekk(s.svar.avvik !== null && s.svar.avvik <= 1, `${k.id}: riktig svar ga ${JSON.stringify(s.svar)} med ${JSON.stringify(p)}`);
    verst = Math.max(verst, s.svar.avvik ?? 99); lengst = Math.max(lengst, s.t); if (!(s2.svar.avvik <= 1) || s2.svar.avvik === null) verst2++;
    feil.forEach((f, j) => { const u = f(p); if (u <= 0 || u > K.maks(s)) return; const q = kjor(k.id, p, u).svar.avvik; if (q !== null && q <= 1) treff[j]++; });
  }
  console.log(`${k.id}: verste avvik ${verst.toFixed(2)}, to siffer bommer ${verst2}/${N}, feilmetoder som treffer ${treff.join("/")}, lengst ${lengst.toFixed(1)} s`);
  sjekk(treff.every((n) => n <= 0.05 * N), `${k.id}: en feil metode gir ofte presis levering`);
}
// Det første løftet: er kassa for sen, slår den i den lukkede luka, løsner og faller ned på gulvet, der den blir liggende
for (let i = 0; i < 100; i++) {
  const p = K.trekk("kran1", tilf); for (const f of [0.02, 0.3, 0.45, 0.52]) { const s = K.ny("kran1", p); K.sett(s, p.a * f); let topp = 0; while (s.fase !== "ferdig" && s.t < 60) { K.steg(s); if (s.t > p.T) topp = Math.max(topp, s.ly); } const slo = s.svar.grunn === "slo"; for (let j = 0; j < 4 / K.DT; j++) K.etter(s, K.DT); sjekk(!s.svar.ok && topp < p.h && (slo ? s.ly === 0 && s.v === 0 : s.svar.grunn === "stengt" && f === 0.02), `kran1 med ${f} av akselerasjonen: ${JSON.stringify([s.svar, topp, s.ly, p])}`); }
}
// For hånd: å holde inne en stund og slippe gir samme bevegelse som å skrive inn verdien (unntatt det første løftet, der kraften øker litt etter litt)
if (REGN) for (const id of ["kran2", "kran3", "kran4", "kran5", "kran6"]) for (let i = 0; i < 40; i++) {
  const p = K.trekk(id, tilf), s = K.ny(id, p), v = REGN[id][0](p); K.hold(s); for (let j = 0; j < 40 / K.DT && s.fase !== "ferdig"; j++) { if (s.fase === "hold" && (id === "kran5" ? s.verdi <= v : s.verdi >= v)) K.slipp(s); K.steg(s); }
  sjekk(s.svar?.avvik !== null && s.svar?.avvik <= 1.1, `${id} for hånd: ${JSON.stringify(s.svar)}`);
}
// Holdes knappen inne hele veien, blir løftet likevel ferdig
for (const { id } of L.KRAN) { const s = K.ny(id, K.trekk(id, tilf)); K.hold(s); for (let j = 0; j < 30 / K.DT && s.fase !== "ferdig"; j++) { if (j > 20 / K.DT) K.slipp(s); K.steg(s); } sjekk(s.fase === "ferdig" && s.svar, `${id}: holdt inne hele veien`); }

// Reglene: åpning, stjerner, krystaller og lagringskoden
const beste = {}, h = L.tom(), r = L.lag(BANER, beste, h); sjekk(L.KRAN.every((k) => r.kranStengt(k)), "krana skal være stengt for en ny elev");
for (const id of ["ned", "fjell", "sjakt", "grotte"]) beste[id] = { st: [true, false, false], t: 50, brukt: 50, kry: 0 };
sjekk(L.KRAN.filter((k) => !r.kranStengt(k)).map((k) => k.id).join() === "kran1", "Månen skal åpne det første løftet"); const for_ = [r.stjerner(), r.stjernekrav()];
r.levert("kran1", 3.2, 0); sjekk(r.kranstjerner() === 1, "levert skal gi én stjerne"); r.levert("kran1", 0.4, 1); sjekk(r.kranstjerner() === 2, "presis skal gi to"); r.levert("kran1", 0.8, 2); r.levert("kran1", 5, 0); sjekk(r.kranstjerner() === 3 && r.saldo() === 3, "to presise på rad skal gi tre stjerner og tre krystaller");
sjekk(r.stjerner() === for_[0] && r.stjernekrav() === for_[1] && r.funnet() === 0, "stjernene fra krana skal ikke åpne verdener");
const inn = L.lesKode(L.kode(beste, h), BANER); sjekk(inn.ok && inn.beste.kran1.st.every(Boolean) && inn.beste.kran1.t === 0.5, "krana kom ikke med i lagringskoden");
sjekk(!L.lag(BANER, {}, L.tom(), ["krana"]).kranStengt(L.KRAN[5]) && !L.lag(BANER, {}, L.tom(), ["gruva"]).kranStengt(L.KRAN[1]), "lærerlenken åpner ikke krana");
slutt("draape-krana");
