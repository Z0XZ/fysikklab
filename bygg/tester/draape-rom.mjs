// Motorrommet og laboratoriet i Siste dråpe (js/spill/draape-rom-fysikk.js): tabeller og akser er hele, riktig metode gir riktig svar med alle tall som trekkes, og vanlige feil gjør det ikke.
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { ROT, sjekk, slutt } from "./felles.mjs";
const R = createRequire(import.meta.url), F = R(path.join(ROT, "js/spill/draape-rom-fysikk.js")), L = R(path.join(ROT, "js/spill/draape-lager.js")), { BANER } = R(path.join(ROT, "js/spill/draape-fysikk.js"));
let fro = 20261229; const tilf = () => { fro = (Math.imul(fro, 1664525) + 1013904223) >>> 0; return fro / 2 ** 32; }, N = 400, k = (x, n = 0) => Number(x).toFixed(n), hel = (t) => !/undefined|NaN|null/.test(JSON.stringify(t));
// Formlene ligger bare lokalt (draape-rom-fasit.mjs er i .gitignore). Uten dem testes resten.
const fasit = path.join(ROT, "bygg/tester/draape-rom-fasit.mjs"), RETT = fs.existsSync(fasit) ? await import(fasit) : null; if (!RETT) console.log("draape-rom: hopper over formlene, for draape-rom-fasit.mjs finnes ikke her");
sjekk(L.MOTOR.map((m) => m.id).join() === Object.keys(F.MOTOR).join() && L.PROVER.map((m) => m.id).join() === Object.keys(F.LAB).join(), "listene i draape-lager.js og draape-rom-fysikk.js er ulike"); for (const m of [...L.MOTOR, ...L.PROVER]) sjekk(L.VERDEN[m.verden], `${m.id}: ukjent verden`);
{ const w = {}; new Function("window", fs.readFileSync(path.join(ROT, "js/spill/draape-punkter.js"), "utf8"))(w); const P = w.DRAAPE_PUNKTER; for (const m of L.PROVER) { const v = m.id.slice(4); sjekk(P[v] && P.hylle["hoyre-" + v] && P.hylle["nede-" + v], `${m.id}: punktene i bildet mangler`); sjekk(fs.existsSync(path.join(ROT, `film/spill/${m.id}.webp`)), `${m.id}: bildet mangler`); } }

const linje = (m) => { const n = m.length, x = m.reduce((s, q) => s + q[0], 0) / n, y = m.reduce((s, q) => s + q[1], 0) / n, a = m.reduce((s, q) => s + (q[0] - x) * (q[1] - y), 0) / m.reduce((s, q) => s + (q[0] - x) ** 2, 0); return { a, b: y - a * x }; };
for (const [id, M] of Object.entries(F.MOTOR)) {
  const treff = (RETT?.MOTOR[id] || []).map(() => 0);
  for (let i = 0; i < N; i++) {
    const p = F.trekk(M, tilf); sjekk(hel(M.tabell(p, k)) && M.sym && M.hva && /\. [A-ZÆØÅ][^.]*\?$/.test(M.sporsmal), `${id}: tabellen, spørsmålet eller størrelsen som skal finnes, mangler`); let a = 1e-6, b = 1e12; for (let j = 0; j < 120; j++) { const m = Math.sqrt(a * b); if (M.maal(p, m) < 1) a = m; else b = m; } sjekk(F.riktigMotor(id, p, a) && !F.riktigMotor(id, p, a * 1.05) && !F.riktigMotor(id, p, a * 0.94) && a > 0.01 && a < 1e5, `${id}: svaret ${a} godtas ikke`);
    (RETT?.MOTOR[id] || []).forEach((f, j) => { if (F.riktigMotor(id, p, Number(f(p).toPrecision(j ? 6 : 3)))) treff[j]++; });
  }
  if (RETT) { console.log(`${id}: riktig ${treff[0]}/${N}, feilmetoder som treffer ${treff.slice(1).join("/")}`); sjekk(treff[0] === N, `${id}: riktig metode godtas ikke alltid`); sjekk(treff.slice(1).every((n) => n <= 0.05 * N), `${id}: en feil metode godtas ofte`); }
}
for (const [id, P] of Object.entries(F.LAB)) {
  const treff = (RETT?.LAB[id] || []).map(() => 0), B = P.bryter, trinn = Math.round((B.maks - B.min) / B.steg); let utenfor = 0;
  for (let i = 0; i < N; i++) {
    const p = F.trekk(P, tilf); sjekk(hel(P.tabell(p, k)), `${id}: tabellen er ikke hel`); let m, v;
    if (P.type === "kurve") { v = B.min + B.steg * Math.floor(tilf() * (trinn + 1)); m = F.kurve(id, p, v, tilf); } else { v = B.maks; m = Array.from({ length: trinn + 1 }, (_, j) => F.maal(id, p, B.min + j * B.steg, tilf)).filter(Boolean); sjekk(m.length >= 4, `${id}: bare ${m.length} målinger er mulige`); }
    const [x, y] = P.akser(p, v), d = (a) => 0.012 * (a.maks - a.min); sjekk([x, y].every((a) => a.maks > a.min && (a.maks - a.min) / a.steg <= 12 && Math.abs((a.maks - a.min) / a.steg - Math.round((a.maks - a.min) / a.steg)) < 1e-6), `${id}: rare akser ${JSON.stringify([x, y])}`);
    if (m.some(([a, b]) => a < x.min - d(x) || a > x.maks + d(x) || b < y.min - d(y) || b > y.maks + d(y))) utenfor++;
    sjekk(F.riktigLab(id, p, P.svar(p)) && !F.riktigLab(id, p, P.svar(p) * (1 + 1.3 * F.tol(id))) && !F.riktigLab(id, p, P.svar(p) * (1 - 1.3 * F.tol(id))), `${id}: grensene er feil`); const l = linje(m); (RETT?.LAB[id] || []).forEach((f, j) => { if (F.riktigLab(id, p, f(p, m, l, v))) treff[j]++; });
    if (P.to) { const w = P.to.svar(p); sjekk(F.riktigTo(id, p, w) && F.riktigTo(id, p, w + 1.4) && !F.riktigTo(id, p, w - 1.6) && !F.riktigTo(id, p, -w) && !F.riktigTo(id, p, 0) && !F.riktigLab(id, p, P.svar(p), w + 3), `${id}: grensene for ${P.to.finn} er feil`); if (RETT) sjekk(F.riktigTo(id, p, RETT.TO[id](m)), `${id}: avlest ${P.to.finn} godtas ikke`); }
  }
  sjekk(!utenfor, `${id}: målingene havner utenfor grafen ${utenfor} av ${N} ganger`);
  if (RETT) { console.log(`${id}: riktig ${treff[0]}/${N}, feilmetoder som treffer ${treff.slice(1).join("/")}`); sjekk(treff[0] >= 0.97 * N, `${id}: riktig metode treffer bare ${treff[0]} av ${N}`); sjekk(treff.slice(1).every((n) => n <= 0.08 * N), `${id}: en feil metode godtas ofte`); }
}

// Reglene: hva som åpner delene og prøvene, krystallene, treningen, gavene og lagringskoden
const klar = (v) => Object.fromEntries(BANER.filter((b) => b.verden === v).map((b) => [b.id, { st: [true, false, false], t: 50, brukt: 50, kry: 0 }])), beste = {}, h = L.tom(), r = L.lag(BANER, beste, h);
sjekk([...L.MOTOR, ...L.PROVER].every((q) => r.romStengt(q)), "alt skal mangle for en ny elev"); Object.assign(beste, klar("maanen")); sjekk(L.PROVER.filter((q) => !r.romStengt(q)).map((q) => q.id).join() === "lab-maanen" && L.MOTOR.every((q) => r.romStengt(q)), "Månen skal gi én prøve og ingen deler");
sjekk(r.undersok("lab-maanen", 3.21) && r.oktIdag() && r.saldo() === L.LONN && !r.undersok("lab-maanen", 3.3) && r.saldo() === L.LONN, "forsøket skal telle som trening, men bare én gang om dagen");
for (const v of ["gruva", "stormen", "rommet"]) Object.assign(beste, klar(v)); sjekk(L.MOTOR.filter((q) => !r.romStengt(q)).length === 3 && r.motorKlar() === 0 && !r.kjop("flamme", "plasma"), "Fysikk 1 skal gi tre deler"); const for_ = r.saldo(); for (const id of ["mot1", "mot2", "mot3"]) { r.stiltInn(id); r.stiltInn(id); } sjekk(r.motorKlar() === 1 && r.saldo() === for_ + 3 && r.eier("flamme", "plasma"), "motoren, krystallene eller gaven er feil");
for (const id of ["mot4", "mot5", "mot6"]) r.stiltInn(id); sjekk(r.motorKlar() === 2, "alle seks skal gi full kraft"); for (const q of L.PROVER.slice(1, 5)) r.undersok(q.id, 0.272); sjekk(!r.eier("pynt", "atom"), "merket kommer for tidlig"); r.undersok("lab-magnet", 0.272); sjekk(r.undersokt() === 6 && r.eier("pynt", "atom"), "seks prøver gir ikke merket");
r.undersok("lab-gruva", 554); const inn = L.lesKode(L.kode(beste, h), BANER); r.undersok("lab-gul", 117.4, -75.2); { const q = L.lesKode(L.kode(beste, h), BANER), v = L.lag(BANER, q.beste, q.h).maalt("lab-gul"); sjekk(v && Math.abs(v.Ts + 75.2) < 1e-6 && Math.abs(v.l - 117.4) < 1e-6 && L.lag(BANER, {}, L.tom()).maalt("lab-gul") === null, "smeltepunktet følger ikke med i koden: " + JSON.stringify(v)); }
{ const t = L.tom(), q = L.lag(BANER, {}, t), p = L.PROVER.find((x) => x.id === "lab-gul"); sjekk(q.romStengt(p), "den gule isen er åpen for tidlig"); t.okter.frost = 1; sjekk(!q.romStengt(p) && !q.stengt(BANER.find((b) => b.id === "kald1")), "prøven skal kunne undersøkes før brettet er klart"); }
sjekk(inn.ok && inn.beste.mot6 && inn.beste["lab-gruva"].brukt === 554 && Math.abs(inn.beste["lab-magnet"].brukt - 0.272) < 0.0006, "målingene følger ikke med i koden: " + JSON.stringify(inn.beste?.["lab-magnet"]));
sjekk(!L.lag(BANER, {}, L.tom(), ["motor"]).romStengt(L.MOTOR[5]) && L.lag(BANER, {}, L.tom(), ["motor"]).romStengt(L.PROVER[1]) && !L.lag(BANER, {}, L.tom(), ["gruva"]).romStengt(L.PROVER[1]), "lærerlenken åpner feil");
slutt("draape-rom");
