// Ukens oppdrag i Siste dråpe (js/spill/draape-uke.js): ukenummer, samme tall hver gang, og at hver uke de neste to årene går an å løse med tre stjerner.
import path from "path";
import { createRequire } from "module";
import { ROT, sjekk, slutt } from "./felles.mjs";
const R = createRequire(import.meta.url), fil = path.join(ROT, "js/spill/draape-uke.js"), U = R(fil), D = R(path.join(ROT, "js/spill/draape-fysikk.js")), L = R(path.join(ROT, "js/spill/draape-lager.js"));
// ISO-uker, også rundt årsskiftet og ved midnatt mandag
for (const [a, m, d, id] of [[2026, 12, 23, "u26-52"], [2026, 12, 27, "u26-52"], [2026, 12, 28, "u26-53"], [2027, 1, 3, "u26-53"], [2027, 1, 4, "u27-01"], [2025, 12, 29, "u26-01"], [2027, 3, 28, "u27-12"], [2027, 3, 29, "u27-13"]]) for (const t of [0, 23]) { const u = U.uke(new Date(a, m - 1, d, t, t ? 59 : 0)); sjekk(u.id === id && L.erUke(u.id), `${d}.${m}.${a} kl. ${t}: ${u.id}, ventet ${id}`); }
// Tallene er de samme hver gang siden lastes, og den første uka er låst fast: Endres den, har noen endret trekningen
const forst = U.bane(U.uke(new Date(2026, 11, 23))); delete R.cache[R.resolve(fil)]; const igjen = R(fil).bane(U.uke(new Date(2026, 11, 23)));
sjekk(JSON.stringify([forst.g, forst.start, forst.krav, forst.navn]) === JSON.stringify([igjen.g, igjen.start, igjen.krav, igjen.navn]), "samme uke gir ulike tall");
sjekk(forst.g === 1.3 && forst.start.y === 125 && forst.start.vy === -11, `uke 52 i 2026 har fått nye tall: ${forst.g}, ${JSON.stringify(forst.start)}`);
const sett = new Set(); let tregest = 0; const antall = {};
for (let i = 0; i < 106; i++) {
  const u = U.uke(new Date(2026, 11, 23 + 7 * i)), t0 = performance.now(), b = U.bane(u), T = U.TYPER.find((x) => x.navn === b.navn), navn = `${u.id} ${b.navn}`; tregest = Math.max(tregest, performance.now() - t0); sett.add(u.id); antall[b.navn] = (antall[b.navn] || 0) + 1;
  // Den beste flygingen med tallene rundet av til tre gjeldende siffer, som en elev ville skrevet dem
  const plan = T.fly({ ...b, terreng: [] }).map(([t, v, ...r]) => [t, Number(v.toPrecision(3)), ...r]), s = U.fly(b, plan); sjekk(D.stjerner(b, s).every(Boolean), `${navn}: tre siffer gir ${s.status} ${s.grunn} ${s.t.toFixed(2)}/${b.krav.tid} s og ${s.brukt.toFixed(2)}/${b.krav.drivstoff} s gass`);
  // 5 % feil i det siste steget (eller farten) gir ikke tre stjerner. Fallskjermen er unntaket, for der er det tida som avgjør.
  if (b.program !== "skjerm") for (const f of [0.95, 1.05]) { const q = plan.map((p) => [...p]); q[q.length - 1][1] *= f; sjekk(!D.stjerner(b, U.fly({ ...b, terreng: [] }, q)).every(Boolean), `${navn}: svaret × ${f} gir også tre stjerner`); }
  sjekk(!D.punkter({ ...b.start, vinkel: b.start.vinkel || 0 }).some(([x, y]) => b.terreng.some((t) => D.inni(t, x, y))), `${navn}: starter i fjellet`); sjekk(b.intro && b.sporsmal && !/NaN|undefined/.test(b.intro), `${navn}: teksten`);
}
sjekk(sett.size === 106, "to uker har samme id"); sjekk(Object.keys(antall).length === U.TYPER.length, "ikke alle typene er med"); console.log(`draape-uke: 106 uker, tregeste ${tregest.toFixed(0)} ms`);

// Reglene: krystaller, lagringskoden og sammenslåing
const beste = { "u26-52": { st: [true, true, false], t: 11, brukt: 5.6, kry: 2 } }, h = L.tom(), r = L.lag(D.BANER, beste, h); sjekk(r.saldo() === 2 && r.funnet() === 0 && r.stjerner() === 0, "ukens oppdrag skal gi krystaller, men ikke telle for verdener og bonusbrett");
sjekk(L.lag(D.BANER, {}, h).ukeStengt() && !L.lag(D.BANER, { ned: {} }, h).ukeStengt() && !L.lag(D.BANER, {}, h, ["uke"]).ukeStengt(), "åpningen av ukens oppdrag er feil");
const inn = L.lesKode(L.kode(beste, h), D.BANER); sjekk(inn.ok && inn.beste["u26-52"].st.join() === "true,true,false" && inn.beste["u26-52"].brukt === 5.6, "uka kom ikke med i lagringskoden");
const b2 = { "u26-52": { st: [true, true, false], t: 10.9, brukt: 5.8, kry: 2 } }; L.slaaSammen(b2, L.tom(), inn); sjekk(b2["u26-52"].brukt === 5.6, "sammenslåingen skal beholde lavest gass + tid");
sjekk(L.sumUke({ t: 10.586, brukt: 5.346 }) === 15.94, "summen skal stemme med tallene på skjermen");
slutt("draape-uke");
