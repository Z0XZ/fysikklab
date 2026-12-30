// Regneprøvene i Siste dråpe (js/spill/draape-prove.js): alle brettene har en, riktig svar med tre siffer består alltid, og vanlige feil og gjetting gjør det ikke.
import path from "path";
import { createRequire } from "module";
import { ROT, sjekk, slutt } from "./felles.mjs";
const R = createRequire(import.meta.url), hent = (f) => R(path.join(ROT, "js/spill", f)), P = hent("draape-prove.js"), D = hent("draape-fysikk.js"), N = +(process.env.N || 60), VIS = process.env.VIS;
let fro = 3; const tilf = () => { fro = (Math.imul(fro, 1664525) + 1013904223) >>> 0; return fro / 2 ** 32; };
sjekk(D.BANER.every((b) => P.PROVER[b.id]) && Object.keys(P.PROVER).length === D.BANER.length, "ikke alle brettene har en regneprøve");
const BARE = process.argv.slice(2);   // node draape-prove.mjs ned fjell prøver bare de brettene
for (const org of D.BANER) {
  if (org.mek || BARE.length && !BARE.includes(org.id)) continue;   // mek: draape-verdener.mjs
  const tider = []; let feil = 0, for_ = null, gjettet = 0; const ulike = new Set();
  for (let i = 0; i < N; i++) {
    const t0 = performance.now(), b = P.bane(org.id, tilf); tider.push(performance.now() - t0); const T = P.PROVER[org.id], plan = P.avrund(T.fly({ ...b, terreng: [] })), s = P.fly(b, plan), hva = `${org.id} (${b.intro})`;
    sjekk(P.bestaar(b, s), `${hva}: ${JSON.stringify(plan)} gir ${s.status} ${s.grunn} ${s.t.toFixed(2)}/${b.krav.tid} s og ${s.brukt.toFixed(2)}/${b.krav.drivstoff} s gass`);
    sjekk(b.typer.includes(b.program) && !/NaN|undefined/.test(b.intro + b.sporsmal) && b.verden === org.verden && b.id === "ny-" + org.id, `${hva}: teksten eller programmet`); ulike.add(JSON.stringify([b.g, b.start, b.luft, b.last, b.modul, b.sone, b.ring, b.stasjon, b.skinner, b.varme, b.plasser]));
    sjekk(!D.punkter({ ...b.start, vinkel: b.start.vinkel || 0, y: b.start.y + 0.01 }).some(([x, y]) => b.terreng.some((t) => D.inni(t, x, y))), `${hva}: starter i fjellet`);
    // 15 % feil i én av verdiene (40 % for fallskjermen, der farten kan være fra 2,6 til 3,0 m/s), og svaret fra forrige forsøk
    for (const j of plan.keys()) for (const f of plan[j][0] === "skjerm" ? [0.6, 1.4] : [0.85, 1.15]) { const q = plan.map((p) => [...p]); q[j][1] *= f; if (b.maksQ && q[j][0] === "ladning") continue; if (P.bestaar(b, P.fly({ ...b, terreng: [] }, q))) { feil++; if (VIS) console.log(b.intro, JSON.stringify(q)); } }
    if (for_ && P.bestaar(b, P.fly({ ...b, terreng: [] }, for_))) gjettet++; for_ = plan;
  }
  sjekk(ulike.size > N * 0.4, `${org.id}: bare ${ulike.size} ulike av ${N}`); const tregest = tider.sort((x, y) => x - y)[Math.floor(N * 0.9)];   // ni av ti er raskere: en enkelt topp skyldes at maskinen er opptatt
  sjekk(feil === 0, `${org.id}: 15 % feil besto ${feil} ganger`); sjekk(gjettet <= N * 0.3, `${org.id}: forrige svar besto ${gjettet} av ${N} ganger`); sjekk(tregest < 600, `${org.id}: tok ${tregest.toFixed(0)} ms å lage`);
  if (VIS) { const b = P.bane(org.id, tilf); console.log(org.id, `${tregest.toFixed(0)} ms, feil ${feil}, gjettet ${gjettet}, ulike ${ulike.size}`, JSON.stringify(P.avrund(P.PROVER[org.id].fly({ ...b, terreng: [] }))), b.krav, b.intro); }
}
slutt("draape-prove");
