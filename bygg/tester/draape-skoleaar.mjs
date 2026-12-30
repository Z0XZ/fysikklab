// Siste dråpe: et skoleår med tenkte elever. Reglene er de ekte fra js/spill/draape-lager.js, men tidsbruken og hvor flinke elevene er, er anslag (MIN og ELEVER).
// node draape-skoleaar.mjs [antall elever av hver type] [tidsfaktor] [f1 eller f2] [variant 0–2] skriver ut tabellen. Det er ikke en test av spillet, men viser hvor lenge innholdet varer og hvor det stopper opp.
import path from "path";
import { createRequire } from "module";
import { ROT } from "./felles.mjs";
const R = createRequire(import.meta.url), L = R(path.join(ROT, "js/spill/draape-lager.js")), { BANER } = R(path.join(ROT, "js/spill/draape-fysikk.js")), U = R(path.join(ROT, "js/spill/draape-uke.js"));
const N = +process.argv[2] || 60, FAKTOR = +process.argv[3] || 1;

// Klokka i spillet
const Ekte = Date; let naa = 0;
globalThis.Date = class extends Ekte { constructor(...a) { super(...(a.length ? a : [naa])); } static now() { return naa; } };
const DAG = 864e5, START = Ekte.UTC(2026, 7, 17, 12), DAGER = 306;   // 17. august til 18. juni

// Anslag i minutter. brett: å lande første gang. stjerne og kry: å hente det som mangler. prove: regneprøven. okt: tre oppgaver. loft og presis: krana.
const MIN = { brett: 7, stjerne: 5, kry: 4, prove: 7, okt: 10, loft: 4, presis: 5, motor: 4, lab: 6, uke: 7, kjop: 0.5 };
// flink: sjansen for at et forsøk på noe vanskelig lykkes. vil: hvor mye av det valgfrie (stjerner, krystaller, prøver) eleven bryr seg om.
const ELEVER = {
  "Ivrig": { flink: 0.7, vil: 1 }, "Vanlig": { flink: 0.5, vil: 0.7 }, "Gjør bare det nødvendige": { flink: 0.35, vil: 0.3 },
};
const MONSTRE = {   // minutter dag d (0 er en mandag)
  "90 min hver dag": () => 90,
  "25 min på skoledager": (d) => (d % 7 < 5 ? 25 : 0),
  "Én time i uka": (d) => (d % 7 === 2 ? 60 : 0),
  "To uker på, fem uker av": (d) => (d % 49 < 14 ? 45 : 0),
};
function frø(s) { return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; }

function elev(type, monster, fag, tilf, uendelig, enOkt) {
  const beste = {}, h = L.tom(), r = L.lag(BANER, beste, h), e = ELEVER[type], tatt = {}, sum = {}, dato = {}, minne = {};
  const mine = BANER.filter((b) => fag === "f2" || (L.VERDEN[b.verden].fag === "f1") || b.id === "ekstra1" || b.id === "ekstra3"), verdener = L.VERDENER.filter((v) => v.okter && (fag === "f2" || v.fag === "f1")), iFag = (q) => fag === "f2" || L.VERDEN[q.verden].fag !== "f2";
  const bryr = (id) => (minne[id] ??= tilf() < e.vil), tid = (n) => MIN[n] * FAKTOR * Math.exp(0.45 * (tilf() + tilf() + tilf() - 1.5) * 1.6);
  const bruker = (b, u) => b.typer.includes(u) || b.utstyr === u, kanStjerner = (b) => (L.UTSTYR.some((u) => bruker(b, u.id) && !r.har(u.id, b)) ? 2 : 3);
  if (enOkt) { const hindring = r.oktHindring, full = r.fullfor, i = () => h.dag === L.idag(); r.oktHindring = (v) => (i() ? "i morgen" : hindring(v)); r.fullfor = (v) => { full(v); h.dag = L.idag(); }; }   // regelen som var planlagt før 29.12.2026
  let rekke = 0, frie = 0;
  let brukt = 0, tomDag = null, ventDager = 0, dager = 0, sisteNytt = 0, ventMin = 0, tomMin = 0; const grunn = {};
  // Det neste eleven gjør, i den rekkefølgen de fleste vil velge. Gir null når det ikke er noe nytt å gjøre.
  function neste() {
    const ut = (navn, f) => ({ navn, f }), L1 = (b) => ut("brett", () => { beste[b.id] = { st: [true, tilf() < e.flink * 0.4 && kanStjerner(b) === 3, tilf() < e.flink * 0.6], t: 1, brukt: 1, kry: Math.floor(tilf() * 3) }; });
    const nytt = mine.find((b) => !beste[b.id] && !r.stengt(b) && !L.UTSTYR.some((u) => u.maa?.includes(b.id) && !r.har(u.id, b))); if (nytt) return L1(nytt);
    // Utstyr som et åpent brett trenger, kjøpes når det er råd
    const trengs = L.UTSTYR.filter((u) => !r.har(u.id) && mine.some((b) => bruker(b, u.id) && r.verdenApen(b.verden))); for (const u of trengs) if (r.kjop("utstyr", u.id)) return ut("kjop", () => {});
    const okt = verdener.filter((v) => r.harOkt(v.id) && !r.oktHindring(v.id)).sort((a, b) => r.verdenApen(b.id) - r.verdenApen(a.id))[0]; if (okt) return ut("okt", () => r.fullfor(okt.id));
    const k = L.KRAN.find((q) => iFag(q) && !beste[q.id] && !r.kranStengt(q)); if (k) return ut("loft", () => r.levert(k.id, tilf() < e.flink ? 0.8 : 3, 1));
    const m = L.MOTOR.find((q) => iFag(q) && !beste[q.id] && !r.romStengt(q)); if (m) return ut("motor", () => { if (tilf() < e.flink) r.stiltInn(m.id); });
    const p = L.PROVER.find((q) => iFag(q) && !beste[q.id] && !r.romStengt(q) && (q.forst || bryr(q.id))); if (p) return ut("lab", () => { if (tilf() < e.flink + 0.1) r.undersok(p.id, 5, 3); });
    const u = U.uke(new Ekte(naa)).id; if (beste.ned && !beste[u] && bryr("uke" + u)) return ut("uke", () => { const n = 1 + (tilf() < e.flink) + (tilf() < e.flink); beste[u] = { st: [true, n > 1, n > 2], t: 1, brukt: 1, kry: n }; });
    // Mangler stjerner til neste verden eller krystaller til utstyr: da må også den som gjør minst, forbedre seg
    const mangler = verdener.some((v) => r.harOkt(v.id) && !r.verdenApen(v.id)) || trengs.length > 0, vil = (id) => mangler || bryr(id);
    for (const b of mine) { const g = beste[b.id]; if (!g) continue; const n = g.st.filter(Boolean).length;
      if (n < kanStjerner(b) && vil("s" + b.id)) return ut("stjerne", () => { if (tilf() < e.flink) g.st[g.st[2] ? 1 : 2] = true; });
      if (g.kry < 3 && vil("k" + b.id)) return ut("kry", () => { if (tilf() < e.flink + 0.2) g.kry++; }); }
    const pr = mine.find((b) => beste[b.id] && !r.prove(b.id) && (trengs.some((x) => r.prover() < x.prover) || bryr("p" + b.id))); if (pr) return ut("prove", () => { if (tilf() < e.flink) beste["ny-" + pr.id] = { st: [true, true, true], t: 1, brukt: 1, kry: 0 }; });
    const kp = L.KRAN.find((q) => iFag(q) && beste[q.id] && beste[q.id].st.filter(Boolean).length < 3 && vil(q.id)); if (kp) return ut("presis", () => { if (tilf() < e.flink ** 1.5) r.levert(kp.id, 0.8, 2); });
    return null;
  }
  // Det finnes mer eleven vil ha, men bare en ny dag hjelper: en økt som er sperret av datoen, eller krystaller til utstyr når alt annet er gjort
  const venter = () => (verdener.some((v) => r.harOkt(v.id) && /i morgen/.test(r.oktHindring(v.id))) ? "okt" : L.UTSTYR.find((u) => !r.har(u.id) && mine.some((b) => bruker(b, u.id) && r.verdenApen(b.verden)))?.id || "");
  for (let d = 0; d < DAGER; d++) {
    const har = MONSTRE[monster](d); if (!har) continue; naa = START + d * DAG; dager++; let igjen = har, venta = false;
    while (igjen > 0) {
      const q = neste();
      if (q) { const t = tid(q.navn); q.f(); brukt += t; igjen -= t; sum[q.navn] = (sum[q.navn] || 0) + t; sisteNytt = d; }
      else if (uendelig && !r.frieStengt() && (venter() || tilf() < 0.8)) { const t = tid("uke"); rekke = tilf() < e.flink ? rekke + 1 : 0; if (rekke) r.frittKlart(rekke); frie++; brukt += t; igjen -= t; sum.frie = (sum.frie || 0) + t; }
      else if (!r.oktIdag()) { const t = tid("okt"); r.fullfor(""); brukt += t; igjen -= t; sum.trening = (sum.trening || 0) + t; }
      else { const hva = venter(); if (hva) { venta = true; grunn[hva] = (grunn[hva] || 0) + 1; ventMin += igjen; } else { tomDag ??= { d, brukt }; tomMin += igjen; } break; }
      const merk = (n, x) => { if (x && !dato[n]) dato[n] = { d, t: brukt }; }; merk("apen1", h.okter && Object.keys(h.okter).length); merk("flyr", r.flyr()); merk("motte", r.motte()); merk("alle", mine.every((b) => beste[b.id])); for (const x of L.UTSTYR) merk(x.id, r.har(x.id));
    }
    ventDager += venta;
  }
  return { frie, grunn, dato, tomDag, ventDager, dager, brukt, sum, ventMin, tomMin, saldo: r.saldo(), funnet: r.funnet(), gull: r.gullringer() };
}
const median = (a) => { const s = a.map((x) => x ?? Infinity).sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; }, dag = (x) => (x === undefined || x === Infinity ? "aldri" : `dag ${x + 1}`), t = (m) => (m === Infinity || m === undefined ? "–" : (m / 60).toFixed(1).replace(".", ",") + " t");
export function kjor(fag, enOkt, uendelig) {
  const ut = [];
  for (const type in ELEVER) for (const monster in MONSTRE) {
    const a = Array.from({ length: N }, (_, i) => elev(type, monster, fag, frø(1000 * i + type.length * 7 + monster.length), uendelig, enOkt)), d = (n, k) => median(a.map((x) => x.dato[n]?.[k]));
    ut.push({ elev: type, spiller: monster, "1. verden": dag(d("apen1", "d")), "Nordlys flyr": `${dag(d("flyr", "d"))} (${t(d("flyr", "t"))})`, "alle brett": `${dag(d("alle", "d"))} (${t(d("alle", "t"))})`, "tomt": `${dag(median(a.map((x) => x.tomDag?.d)))} (${t(median(a.map((x) => x.tomDag?.brukt)))})`, "dager med venting": `${median(a.map((x) => x.ventDager))} av ${a[0].dager}`, "venter på": Object.entries(a.reduce((o, x) => { for (const k in x.grunn) o[k] = (o[k] || 0) + x.grunn[k] / N; return o; }, {})).map(([k, n]) => `${k} ${n.toFixed(0)}`).join(", "), "frie oppdrag": uendelig ? median(a.map((x) => x.frie)) : 0, "timer i året": t(median(a.map((x) => x.brukt))) });
  }
  return ut;
}
const VARIANTER = [["én økt per dag i alt (forkastet)", true, false], ["så mange økter man vil, uten frie oppdrag", false, false], ["reglene i spillet, med frie oppdrag", false, true]];
if (process.argv[1].endsWith("draape-skoleaar.mjs")) for (const fag of process.argv[4] ? [process.argv[4]] : ["f1", "f2"]) for (const [navn, enOkt, u] of process.argv[5] ? [VARIANTER[process.argv[5]]] : VARIANTER) { console.log(`\n${fag === "f1" ? "Bare Fysikk 1" : "Fysikk 1 og 2"}: ${navn}`); for (const x of kjor(fag, enOkt, u)) console.log(Object.entries(x).map(([k, v], i) => (i < 2 ? v : `${k}: ${v}`)).join(" | ")); }
