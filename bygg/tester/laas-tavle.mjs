// Tallene til Tavlerommet i «Det låste laboratoriet» (js/spill/laas-tavle-tall.js): riktig utregning gir alltid riktig svar, vanlige feil aldri, og nye tall er nye.
import path from "path"; import { createRequire } from "module"; import { ROT, sjekk, slutt } from "./felles.mjs";
const T = createRequire(import.meta.url)(path.join(ROT, "js/spill/laas-tavle-tall.js")), sikringer = {}, veier = new Set(), laaser = new Set(), koblinger = new Set(), grad = 180 / Math.PI; let minst = 999, mest = 0, navnbytte = 0;
for (let fro = 1; fro <= 1500; fro++) for (let n = 0; n < 4; n++) {
  const hvor = `frø ${fro}, omgang ${n}`, l = T.last(fro, n), I = (3 * l.lampe + l.ovn + l.vifte) / 110; sikringer[l.sikring] = (sikringer[l.sikring] || 0) + 1;
  sjekk(Math.abs(I - l.I) < 1e-9 && T.SIKRINGER.find((s) => s >= I) === l.sikring, `${hvor}: sikringen`); for (const [navn, P, U] of [["én lampe", l.lampe + l.ovn + l.vifte, 110], ["bare ovnen", l.ovn, 110], ["uten lampene", l.ovn + l.vifte, 110], ["230 V", 3 * l.lampe + l.ovn + l.vifte, 230]]) sjekk(T.SIKRINGER.find((s) => s >= P / U) !== l.sikring, `${hvor}: ${navn} gir riktig sikring`);
  if (n) { const f = T.last(fro, n - 1); sjekk(f.sikring !== l.sikring && f.lampe === l.lampe, `${hvor}: samme sikring som før`); }
  // Kompasset: Nåla svinger mye foran ledningen og lite i alle andre kolonner
  const v = T.vei(fro, n); veier.add(v.join("")); if (n) { const f = T.vei(fro, n - 1); sjekk(v.every((k, r) => k !== f[r]), `${hvor}: en rad er lik som før`); }
  if (fro % 5 === 0) for (let r = 0; r < 4; r++) for (let k = 1; k <= 6; k++) { const a = Math.abs(T.naal(v, l.I, r, k)) * grad; if (k === v[r]) minst = Math.min(minst, a); else mest = Math.max(mest, a); }
  const b = T.bord(fro, n); sjekk(new Set(b.navn).size === 4 && [...b.navn].sort().join() === [...b.tegn].sort().join(), `${hvor}: bordet`); sjekk(b.navn.filter((q, i) => q === b.tegn[i]).length < 2, `${hvor}: for mange rett overfor`); if (n) { const f = T.bord(fro, n - 1).navn, like = f.filter((q) => b.navn.includes(q)).length; sjekk(like === 2, `${hvor}: ${4 - like} nye navn`); navnbytte++; }
  // Låsen: Av alle de 17 koblingene er det bare én som trekker bolten uten å brenne spolen
  const m = T.laas(fro, n), q = m.laas, ut = T.koblinger(...m.motstander).filter(([, R]) => T.trekker(12 / (R + q.Rs), q) === "aapen"); laaser.add(m.motstander.join("-") + "|" + q.Rs + "|" + q.kobling); koblinger.add(q.kobling);
  sjekk(ut.length === 1 && Math.abs(ut[0][1] - q.R) < 1e-9 && ["A", "B", "C"].every((x) => ut[0][0].includes(x)), `${hvor}: ${ut.map((x) => x[0])} åpner låsen, ikke bare ${q.kobling}`); sjekk(Math.abs(12 / q.I - q.Rs - q.R) < .04 * (q.R + q.Rs), `${hvor}: R = U/I treffer ikke`); if (n) { const f = T.laas(fro, n - 1); sjekk(f.motstander.join() === m.motstander.join() && T.trekker(12 / (f.laas.R + q.Rs), q) !== "aapen", `${hvor}: den forrige koblingen virker`); }
}
sjekk(minst > 40 && mest < 37 && minst > mest + 5, `nåla: minst ${minst.toFixed(0)}° foran ledningen, mest ${mest.toFixed(0)}° ellers`);
// Uten strøm peker nåla mot nord
sjekk(Math.abs(T.naal([1, 3, 2, 4], 0, 1, 3)) < 1e-9, "nåla uten strøm");
// Brettet gir samme resistans som regningen
const R = [10, 15, 30], om = (d) => T.resistans(d, R), naer = (a, b, t) => sjekk(a === b || Math.abs(a - b) < 1e-9, `${t}: ${a}, ikke ${b}`);
naer(om({}), Infinity, "tomt brett"); naer(om({ v00: "b", v10: "b", v20: "b" }), 0, "bare bøyler"); naer(om({ v00: "A", v10: "B", v20: "C" }), 55, "serie"); naer(om({ v00: "A", v10: "b", v20: "b", v01: "B", v11: "b", v21: "b" }), 6, "to i parallell"); naer(om({ v00: "A", l10: "b", v10: "B", v11: "C", l20: "b", v20: "b" }), 20, "A + (B ∥ C)"); naer(om({ v00: "A", v10: "b", v20: "b", v01: "B", v11: "C", v21: "b" }), 1 / (1 / 10 + 1 / 45), "(B + C) ∥ A"); naer(om({ v00: "A", v11: "B", v20: "C" }), Infinity, "brudd"); naer(om({ v00: "A", v10: "b", v20: "b", l10: "B" }), 10, "en motstand som ikke er med i kretsen"); naer(om({ v00: "A", l10: "B", l11: "C", v11: "b", v21: "b" }), 1 / (1 / 25), "motstand i en omvei");
sjekk(Object.keys(sikringer).length >= 3 && veier.size > 200 && laaser.size > 300 && koblinger.size === 6, `lite variasjon: ${JSON.stringify(sikringer)}, ${veier.size} veier, ${laaser.size} låser, ${koblinger.size} koblinger`);
console.log(`  sikringer ${JSON.stringify(sikringer)}, ${veier.size} veier, ${laaser.size} låser. Nåla: over ${minst.toFixed(0)}° foran ledningen, under ${mest.toFixed(0)}° ellers`); slutt("Tavlerommet, tallene");
