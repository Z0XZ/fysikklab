// Siste dråpe (js/spill/draape-frie.js): frie oppdrag. Trekningen, rekka, tallene og det som lagres.
import path from "path";
import { createRequire } from "module";
import { ROT, sjekk, slutt } from "./felles.mjs";
const Q = createRequire(import.meta.url), hent = (f) => Q(path.join(ROT, "js/spill", f)), F = hent("draape-frie.js"), P = hent("draape-prove.js"), L = hent("draape-lager.js"), { BANER } = hent("draape-fysikk.js");
let fro = 1; const tilf = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647; }, G = { st: [true, false, false], t: 50, brukt: 50, kry: 0 }, ALLE = BANER.map((b) => b.id), MAANEN = ["ned", "fjell", "sjakt", "grotte"];
sjekk(F.NIVA.flat().sort().join() === [...ALLE].sort().join(), "alle brettene skal ligge på ett nivå");
// Trekningen: bare brett eleven har klart, ingen like etter hverandre, og vanskeligere med lengre rekke
for (const klare of [MAANEN, ALLE, ["ned"], ["grotte"]]) for (let i = 0, sist = []; i < 400; i++) { const id = F.velg(i % 9, klare, sist, tilf); sjekk(klare.includes(id) && (klare.length < 2 || id !== sist[0]), `${klare.length} brett: trakk «${id}» etter ${sist}`); sist = [id, ...sist].slice(0, 2); }
sjekk(F.nivaa(0) === 1 && F.nivaa(2) === 2 && F.nivaa(5) === 3, "nivåene"); for (let i = 0; i < 200; i++) { sjekk(F.NIVA[0].includes(F.velg(0, ALLE, [], tilf)), "rekke 0 skal gi nivå 1"); sjekk(!F.NIVA[0].includes(F.velg(7, ALLE, [], tilf)), "rekke 7 skal ikke gi nivå 1"); }
// Oppdraget ligger klart til det er fløyet, og det er bom å gå ut midt i
{ const a = F.neste({ rekke: 3 }, ALLE, tilf), b = F.neste(a, ALLE, tilf); sjekk(a.id === b.id && a.fro === b.fro && b.rekke === 3, "oppdraget kan byttes uten å fly det"); const c = F.neste({ ...a, paa: true }, ALLE, tilf); sjekk(c.rekke === 0 && c.fro !== a.fro && !c.paa, "det går an å gå ut midt i uten å miste rekka");
  sjekk(F.ferdig(a, true).rekke === 4 && F.ferdig(a, false).rekke === 0 && !F.ferdig(a, true).id, "rekka telles feil"); for (const x of [null, 3, { rekke: -1, id: "x", fro: "a", sist: 4 }]) sjekk(F.neste(x, ["ned"], tilf).id === "ned", "ugyldig lagring"); }
// Samme frø gir samme oppdrag, og svaret med tre gjeldende siffer består
for (const id of ALLE) for (let i = 0; i < 3; i++) { const n = 1 + Math.floor(tilf() * 2e9), a = F.bane(id, n), b = F.bane(id, n), tall = (q) => JSON.stringify([q.g, q.start, q.krav, q.last, q.modul, q.varme, q.plasser, q.tall]); sjekk(tall(a) === tall(b) && a.id === "fritt" && a.prove === id && /^Fritt oppdrag: /.test(a.navn), `${id}: frøet`);
  if (a.mek) { sjekk(a.typer.includes(a.program) && a.tall && !/NaN|undefined/.test(a.intro + a.sporsmal), `${id}: tallene mangler`); continue; }   // svarene prøves i draape-verdener.mjs
  const s = P.fly(a, P.avrund(P.PROVER[id].fly({ ...a, terreng: [] }))); sjekk(s.status === "landet" && P.bestaar(a, s), `${id} med frø ${n}: riktig svar består ikke (${s.status})`); }
// Åpningen, krystallene og lagringskoden
{ const beste = Object.fromEntries(MAANEN.map((id) => [id, { ...G }])), h = L.tom(), r = L.lag(BANER, beste, h); sjekk(r.frieStengt() === "" && L.lag(BANER, { ned: G }, h).frieStengt() !== "" && L.lag(BANER, {}, h, ["frie"]).frieBrett().join() === "ned,fjell,sjakt,grotte", "åpningen"); sjekk(r.frieBrett().join() === "ned,fjell,sjakt,grotte", "brettene");
  const for_ = [r.saldo(), r.stjerner(), r.funnet()]; r.frittKlart(1); r.frittKlart(2); r.frittKlart(1); sjekk(r.saldo() === for_[0] + 3 && r.stjerner() === for_[1] && r.funnet() === for_[2] && r.frie().klart === 3 && r.frie().best === 2, "krystallene eller rekka");
  const inn = L.lesKode(L.kode(beste, h), BANER); sjekk(inn.ok && inn.beste.frie.brukt === 3 && inn.beste.frie.t === 2 && Object.keys(inn.beste).length === 5, "lagringskoden"); const her = { frie: { st: [true, true, true], t: 6, brukt: 2, kry: 0 } }; L.slaaSammen(her, L.tom(), inn); sjekk(her.frie.t === 6 && her.frie.brukt === 3, "sammenslåingen skal beholde det høyeste"); const tom = {}; L.slaaSammen(tom, L.tom(), inn); sjekk(tom.frie.brukt === 3, "koden inn på en ny maskin");
  beste.kald1 = { ...G }; sjekk(!r.frieBrett().includes("kald1"), "isen er ikke målt"); beste["lab-gul"] = { ...G }; sjekk(r.frieBrett().includes("kald1"), "isen er målt"); }
slutt("draape-frie");
