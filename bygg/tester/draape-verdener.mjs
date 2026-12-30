// Siste dråpe: brettene i kapittel 3 og 4 (js/spill/draape-verdener.js). Tallene er hele, riktig regning med tre siffer gir tre stjerner med alle tall som trekkes,
// vanlige feil gjør det ikke, alle krystallene går an å få i én landing, og skipet kan komme fram uten utstyret der det kan lånes.
import fs from "fs"; import path from "path"; import { createRequire } from "module"; import { ROT, sjekk, slutt } from "./felles.mjs";
const R = createRequire(import.meta.url), hent = (f) => R(path.join(ROT, "js/spill", f)), D = hent("draape-fysikk.js"), P = hent("draape-prove.js"), L = hent("draape-lager.js"), VIS = !!process.env.VIS, N = +(process.env.N || 120), NYE = D.BANER.filter((b) => b.mek);
// Formlene ligger bare lokalt (draape-verdener-fasit.mjs er i .gitignore). Uten dem testes resten.
const fil = path.join(ROT, "bygg/tester/draape-verdener-fasit.mjs"), RETT = fs.existsSync(fil) ? (await import(fil)).FASIT : null; if (!RETT) console.log("draape-verdener: hopper over formlene, for draape-verdener-fasit.mjs finnes ikke her");
let fro = 7; const tilf = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647; };
sjekk(NYE.length === 12 && D.BANER.slice(-12).every((b) => b.mek), "de nye brettene skal stå sist"); for (const b of NYE) sjekk(D.MEK[b.mek] && L.VERDEN[b.verden] && b.fram && b.hint && b.intro && b.krystaller.length === 3 && b.typer.includes(b.program) && (!b.utstyr || L.vare("utstyr", b.utstyr)), `${b.id}: noe mangler`);
const BARE = process.argv.slice(2);   // node draape-verdener.mjs kraft1 skred1 prøver bare de brettene
const slutten = (s) => s.status === "landet" || s.status === "krasj";
// Kjører planen som i spillet: steg for steg, og til skipet er framme
function kjor(b, plan, maks = 110) {
  const s = D.ny(b), M = D.MEK[b.mek]; let i = 0;
  for (let n = 0; n < maks * 240 && !slutten(s); n++) {
    while (!s.program && i < plan.length && !slutten(s)) { const [t, v, phi] = plan[i++], h = M.hindring?.(b, s, t, v); if (h) return Object.assign(s, { status: "hindret", grunn: h }); if (v > 0) D.sett(s, t, v, b, phi || 0); }
    D.steg(b, s, {});
  }
  return s;
}
const stj = (b, s) => D.stjerner(b, s).filter(Boolean).length, hel = (x) => !/undefined|NaN|null|Infinity/.test(JSON.stringify(x));
for (const org of NYE) for (const vid of [false, true]) {
  if (BARE.length && !BARE.includes(org.id)) continue;
  const M = D.MEK[org.mek], ulike = new Set(), tell = {}, F = RETT?.[org.id]; let rett = 0, gammel = 0, for_ = null, kry = 0;
  for (let i = 0; i < N; i++) {
    const b = vid ? P.bane(org.id, tilf) : (D.nyIs(org, tilf), Object.assign(org, { laant: false })), start = D.ny(b), r = M.rader(b, start); ulike.add(JSON.stringify(b.tall));
    sjekk(hel(b.tall) && hel(r) && hel(M.hud?.(b, start) || []) && !/NaN|undefined/.test(M.sier?.(b, start) || ""), `${b.id}: panelet er ikke helt: ${JSON.stringify(r)}`); if (!F) continue;
    const plan = F.riktig(b), s = kjor(b, plan), n = stj(b, s); if (n === 3) rett++; else if (VIS) console.log(b.id, JSON.stringify(plan), s.status, s.grunn, JSON.stringify(s.status === "landet" && M.resultat(b, s)), JSON.stringify(b.tall));
    if (s.status === "landet") { const g = M.resultat(b, s); sjekk(g.length === 2 && hel(g) && g.every((x) => x.ok === x.del <= 1 + 1e-9), `${b.id}: resultatet ${JSON.stringify(g)}`); const gr = M.graf(b, s); sjekk(gr && hel({ ...gr, vannrett: 0, loddrett: 0 }), `${b.id}: grafen`);
      // Den grønne streken på drivstoffmåleren skal høre til en stjerne, og ligge der kravet ligger
      const gk = M.gasskrav?.(b, s), rad = g.find((x) => /^(Drivstoff|Bremset)/.test(x.navn)); sjekk(!!gk === !!rad, `${b.id}: ${rad ? "mangler streken for drivstoff" : "har en strek uten krav"}`); if (gk) sjekk(gk.vis && gk.maks > 0 && gk.maks < b.tank && Math.abs(Math.max(0.01, s.brukt / gk.maks) - rad.del) < 0.01, `${b.id}: streken står på ${gk.maks} s, men kravet er ${rad.krav}`); }
    for (const [navn, f] of F.feil) { const p = f(b); if (!p) continue; const q = kjor(b, p); tell[navn] = tell[navn] || [0, 0]; tell[navn][1]++; if (stj(b, q) === 3) tell[navn][0]++; }
    if (for_ && stj(b, kjor(b, for_)) === 3) gammel++; for_ = plan;
    if (!vid && F.krystaller !== null) { const q = kjor(b, (F.krystaller || F.riktig)(b)); if (q.status === "landet" && q.krystaller.every(Boolean)) kry++; else if (VIS) console.log(b.id, "krystaller", q.status, q.grunn, q.krystaller.map(Number).join(""), q.x.toFixed(1), q.y.toFixed(1)); }
  }
  sjekk(ulike.size > Math.min(0.5 * N, 50), `${org.id}: bare ${ulike.size} ulike av ${N}`); if (!F) continue;
  console.log(`${vid ? "ny-" : ""}${org.id}: tre stjerner ${rett}/${N}, forrige svar ${gammel}, ${vid ? "" : `alle krystaller ${kry}, `}${Object.entries(tell).map(([k, [a, n]]) => `${k} ${a}/${n}`).join(", ")}`);
  sjekk(rett === N, `${org.id}${vid ? " (regneprøven)" : ""}: riktig regning gir bare tre stjerner ${rett} av ${N} ganger`); sjekk(gammel <= (vid ? 0.4 : 0.05) * N + 2, `${org.id}: forrige svar gir tre stjerner ${gammel} ganger`); sjekk(vid || kry >= 0.9 * N, `${org.id}: alle krystallene bare ${kry} av ${N} ganger`);
  for (const [k, [a, n]] of Object.entries(tell)) sjekk(a <= Math.max(1, 0.05 * n), `${org.id}: «${k}» gir tre stjerner ${a} av ${n} ganger`);
}
export { kjor, stj };
// Uten eget utstyr: brettet kan klares der utstyret lånes, men aldri med alle stjernene
if (RETT) for (const org of NYE.filter((b) => (!BARE.length || BARE.includes(b.id)) && b.utstyr && !L.vare("utstyr", b.utstyr).maa.includes(b.id))) {
  let klart = 0, alle = 0; const M = D.MEK[org.mek], b = { ...org, laant: true }; for (let i = 0; i < 40; i++) { D.nyIs(b, tilf); const riktig = RETT[org.id].riktig(b), plan = org.id === "mork1" ? [["lys", 300], ["vent", 2], ["skra", b.tall.v / 4.5, -90], ["vent", 14], ["skra", 1, 90]] : org.id === "stjerne1" ? [["fart", b.tall.v / 0.7], ["vent", (b.ring.x - (b.tall.v / 0.7) ** 2 / 4.5) / (b.tall.v / 0.7)], ["skra", b.tall.v / 0.7 / 4.5, -90]] : riktig.map((q) => (M.fast && q[0] === b.program ? [q[0], M.fast(b)] : q)), s = kjor(b, plan); if (s.status === "landet") klart++; else if (VIS) console.log(b.id, "lånt", s.status, s.grunn, JSON.stringify(b.tall)); if (stj(b, s) > 1 + (org.id === "kraft1")) alle++; }
  console.log(`${org.id} med lånt utstyr: klart ${klart}/40, for mange stjerner ${alle}`); sjekk(klart >= 36 && !alle, `${org.id}: lånt utstyr gir klart ${klart} av 40 og for mange stjerner ${alle} ganger`);
}
slutt("draape-verdener");
