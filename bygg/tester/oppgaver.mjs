// Oppgavegeneratoren, eksamensbanken, Udir-settene og begrepsspørsmålene i Node (uten nettleser).
//   node oppgaver.mjs            (ANTALL=60 frø per mal, kan settes med miljøvariabelen ANTALL)
// For hver mal og hvert frø: ingen undefined/NaN i teksten, fasiten (og godta) godtas av sjekk(), hver kjent feil gir
// sin egen melding, og alle deler har løsning. I flervalg er nøyaktig ett alternativ riktig, og alle er ulike.
// Udir-settene har poengsummene under (som i originalene; 2023–2024 har vår fordeling). Endres en sum med vilje, endre tallet her.
//
// To kjente feil kan gi samme avrundede tall. Da får eleven meldingen til den første, og den andre «skygges».
// Det er greit når det skjer av og til (for eksempel sin og cos ved 45°). Testen feiler bare når en feil skygges
// for alle frøene, for da vises meldingen aldri. KJENT er slike tilfeller som er latt stå fordi en rettelse
// ville endret svaralternativene i flervalg i lenker som allerede er delt (alternativene stokkes ut fra feil-lista).
import fs from "fs";
import path from "path";
import vm from "vm";
import { ROT, sjekk, slutt } from "./felles.mjs";

const N = Number(process.env.ANTALL || 60);
const KJENT = new Set([
  "bev6 del 2|Farten øker underveis. Bruk s = v₀t + ½at².",        // v·t = v₀t + at² (samme som «Husk ½»)
  "va3 del 1|Den antideriverte til x² er x³/3.",                   // (ax² + b)x = ax³ + bx
  "tl1 del 1|Sjekk fortegnene: hva er tilført gassen, og hva gir den fra seg?",
]);
const skygge = new Map();   // "mal del|melding" → antall frø der meldingen ble skygget
const POENG_UDIR = { v2023: 50, h2023: 50, v2024: 50, h2024: 50, v2025: 51, h2025: 48, v2026: 50 };

// Skriptene i samme rekkefølge som på sidene (SKRIPT og EKSAMEN_SKRIPT i bygg/oppgaver.py), uten side.js
const py = fs.readFileSync(path.join(ROT, "bygg/oppgaver.py"), "utf8");
const skript = py.match(/^SKRIPT = "([^"]+)"/m)[1].split(",").filter((s) => !s.endsWith("/side.js"));
const eksamen = [...py.match(/^EKSAMEN_SKRIPT = .*\[(.*)\]\)/m)[1].matchAll(/"([^"]+)"/g)].map((m) => "oppgaver/" + m[1]);
const ctx = { console, Math, Number, String, Array, Object, JSON, Set, Map, Error, RegExp, Date, parseInt, parseFloat, isFinite, btoa, atob, escape, unescape, encodeURIComponent, decodeURIComponent };
ctx.window = ctx; vm.createContext(ctx);
for (const f of [...skript, ...eksamen, "oppgaver/begrep.js"]) vm.runInContext(fs.readFileSync(path.join(ROT, "js", f), "utf8"), ctx, { filename: f });
const O = ctx.OPPG;
const temaIder = new Set(O.temaer.map((t) => t.id));
let antallFeil = 0;
const feil = (ok, m) => { if (!ok) antallFeil++; return sjekk(ok, m); };

const ugyldigTekst = (o) => {
  const t = JSON.stringify(o, (k, v) => (k === "mal" || k === "lag" ? undefined : v));
  const m = t.match(/.{0,40}(undefined|NaN|Infinity|\[object).{0,20}/);
  return m && m[0];
};
// Sjekker én regnedel: fasiten og godta godtas, og de kjente feilene gir meldingen sin
function regnedel(d, id) {
  for (const v of [d.svar, ...(d.godta || [])]) {
    const r = O.sjekk(d, { tekst: Number(v).toPrecision(d.sif), enhet: d.enhet, prefiks: "" });
    feil(r.status === "riktig", `${id}: fasiten ${v} ${d.enhet} godtas ikke (${r.status}: ${r.melding})`);
  }
  for (const [v, mld] of d.feil || []) {
    const r = O.sjekk(d, { tekst: Number(v).toPrecision(d.sif), enhet: d.enhet, prefiks: "" });
    feil(r.status === "feil", `${id}: feilsvaret ${v} for «${mld}» gir ${r.status} (${r.melding})`);
    if (r.status === "feil" && r.melding !== mld) { const k = `${id.replace(/#\d+/, "")}|${mld}`; skygge.set(k, (skygge.get(k) || 0) + 1); }
  }
}
function oppgave(o, id) {
  const u = ugyldigTekst(o);
  feil(!u, `${id}: ugyldig tekst: ${u}`);
  o.deler.forEach((d, j) => {
    const did = `${id} del ${d.nr || j + 1}`;
    feil(d.losning || d.forklaring || d.valg, `${did}: mangler løsning`);
    if (d.valg) {
      feil(d.valg.length >= 2 && new Set(d.valg.map(String)).size === d.valg.length, `${did}: valgene er for få eller like`);
      if (d.fast) feil(d.riktig >= 0 && d.riktig < d.valg.length, `${did}: riktig er utenfor valgene`);
    } else if (!d.forklar) regnedel(d, did);
  });
}

// 1) Generatoren
const maler = O.maler();
for (const m of maler) {
  feil(temaIder.has(m.tema), `${m.id}: ukjent tema ${m.tema}`);
  for (let fro = 1; fro <= N; fro++) {
    let o;
    try { o = O.lag(m.id, fro); } catch (e) { feil(false, `${m.id}#${fro}: lag kastet ${e.message}`); continue; }
    oppgave(o, `${m.id}#${fro}`);
  }
  // Flervalg: nøyaktig ett riktig alternativ, og ingen like
  for (let fro = 1; fro <= Math.min(N, 15); fro++) {
    let o;
    try { o = O.lag(m.id, fro, "flervalg"); } catch (e) { feil(false, `${m.id}#${fro} flervalg: lag kastet ${e.message}`); continue; }
    o.deler.forEach((d, j) => {
      if (!d.alternativer) return;
      const tekster = d.alternativer.map((a) => a.tekst);
      feil(d.alternativer.filter((a) => a.riktig).length === 1, `${m.id}#${fro} flervalg del ${j + 1}: ikke nøyaktig ett riktig alternativ`);
      feil(new Set(tekster).size === tekster.length, `${m.id}#${fro} flervalg del ${j + 1}: like alternativer ${tekster.join(" | ")}`);
    });
  }
}

// 2) Eksamensbanken (x1-*, x2-*) og 3) Udir-settene
const bank = O.eksamensoppgaver().filter((m) => /^x[12]-/.test(m.id));
const udir = O.eksamensoppgaver().filter((m) => !/^x[12]-/.test(m.id));
const poeng = (o) => o.deler.reduce((s, d) => s + (d.poeng != null ? d.poeng : d.forklar ? d.punkter.reduce((a, x) => a + (Array.isArray(x) ? x[1] : 1), 0) : 1), 0);
for (const m of bank) {
  for (const t of m.eksamen.temaer) feil(temaIder.has(t), `${m.id}: ukjent tema ${t}`);
  let p0;
  for (let fro = 1; fro <= N; fro++) {
    let o;
    try { o = O.lag(m.id, fro); } catch (e) { feil(false, `${m.id}#${fro}: lag kastet ${e.message}`); continue; }
    oppgave(o, `${m.id}#${fro}`);
    const p = poeng(o);
    if (p0 === undefined) p0 = p;
    feil(p === p0, `${m.id}#${fro}: ${p} poeng, men ${p0} med frø 1`);
  }
}
// Formlene i Udir-settene (MathML fra br, rot og fm i eksamen-udir.js): riktig nestet, riktig antall barn og ingen HTML inni
const BARN = { mfrac: 2, msub: 2, msup: 2, msubsup: 3 };
function formelfeil(x) {
  const stabel = [{ navn: "", barn: 0 }];
  for (const [, lukk, navn, tom] of x.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    if (!/^m/.test(navn)) return `<${navn}> inni formelen`;
    if (!lukk) { stabel[stabel.length - 1].barn++; if (!tom) stabel.push({ navn, barn: 0 }); continue; }
    const e = stabel.pop();
    if (e.navn !== navn) return `</${navn}> lukker <${e.navn}>`;
    if (BARN[navn] && e.barn !== BARN[navn]) return `<${navn}> har ${e.barn} barn`;
  }
  return stabel.length > 1 ? `<${stabel.pop().navn}> er ikke lukket` : /undefined|[\u0001-\u0003]/.test(x) ? "uferdig tekst" : "";
}
const U = ctx.OPPG_UDIR;
for (const [html, tekst] of [[U.rot(`√(${U.br("1", "2")})`), "12"], [U.fm(`<i>N</i> = <i>m</i>(${U.br("<i>v</i>²", "<i>R</i>")} + <i>g</i>)²`), "N=m(v2R+g)2"],
  [U.fm("<i>v</i><sub>0</sub>² &lt; √(1 + <i>x</i>) cos 30°"), "v02&lt;1+xcos30°"]]) {
  feil(!formelfeil(html), `formel: ${formelfeil(html)} i ${html}`);
  feil(html.replace(/<[^>]*>/g, "") === tekst, `formel: «${html.replace(/<[^>]*>/g, "")}», ventet «${tekst}»`);
}

// Matteskrift i løsningsforslagene (js/oppgaver/matte.js): skråstreker leses riktig, ord og enheter blir stående, og ingen tegn blir borte
const enkel = (x) => {   // brøker blir {teller|nevner} og røtter √[…]
  const stabel = [{ navn: "", barn: [] }];
  for (const [, tagg, navn, tom, tekst] of x.matchAll(/<(\/?)(\w+)[^>]*?(\/?)>|([^<]+)/g)) {
    const topp = stabel[stabel.length - 1];
    if (tekst) topp.barn.push(tekst);
    else if (tagg) { const b = stabel.pop().barn; stabel[stabel.length - 1].barn.push(navn === "mfrac" ? `{${b.join("|")}}` : navn === "msqrt" ? `√[${b.join("")}]` : b.join("")); }
    else if (!tom) stabel.push({ navn, barn: [] });
  }
  return stabel[0].barn.join("").replace(/\u00a0/g, " ");
};
for (const [inn, ut] of [
  ["N − mg = mv²/r, så N øker.", "N−mg={mv2|r}, så N øker."],
  ["v = 5,0 m/s og 3 kg/m³", "v=5,0m/s og 3 kg/m³"],
  ["a = 2 · 0,040 m / (5,0 s)² = 1 m/s²", "a={2·0,040m|(5,0s)2} =1m/s²"],
  ["v = √(2 · 3 / 1,20 · 10⁷) m/s", "v=√[{2·3|1,20·107}]m/s"],
  ["Opp og/eller ned, v-t-graf og 2,0 m", "Opp og/eller ned, v-t-graf og 2,0 m"],
  ["t = 2 · 3 / 6,0 s = 1,0 s", "t={2·3|6,0}s =1,0s"],
]) { const x = ctx.OPPG_MATTE.sett(inn), y = enkel(x); feil(y === ut, `matte: «${inn}» ble «${y}», ventet «${ut}»`); }
const TEGN = { "½": "12", "⅓": "13", "¼": "14", "¾": "34", "µ": "μ" };
const nakent = (x) => x.replace(/<(svg|pre|table)[\s\S]*?<\/\1>/g, "").replace(/<\/?[a-z][^>]*>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, "").normalize("NFKD").replace(/[½⅓¼¾µ]/g, (c) => TEGN[c]).replace(/[\s/()√\u2044]/g, "");
function matte(d, hvor) {
  for (const t of [d.forklaring, ...(d.losning || []), ...(d.punkter || []).map((p) => (Array.isArray(p) ? p[0] : p))]) {
    if (!t) continue;
    const x = ctx.OPPG_MATTE.sett(t);
    feil(nakent(x) === nakent(t), `${hvor}: matteskriften endrer teksten «${t.slice(0, 80)}»`);
    for (const [f] of x.matchAll(/<math[\s\S]*?<\/math>/g)) feil(!formelfeil(f), `${hvor}: ${formelfeil(f)} i ${f}`);
  }
}
{ // Teksten slik den er skrevet i fila, uten matteskrift
  const { oppgave: o0, del: d0 } = ctx.OPPG_MATTE;
  ctx.OPPG_MATTE.oppgave = (o) => o; ctx.OPPG_MATTE.del = (d) => d;
  for (const m of O.eksamensoppgaver()) for (let fro = 1; fro <= (m.eksamen.kilde ? 1 : 10); fro++) O.lag(m.id, fro).deler.forEach((d, j) => matte(d, `${m.id}#${fro} del ${j + 1}`));
  ctx.OPPG_MATTE.oppgave = o0; ctx.OPPG_MATTE.del = d0;
}

const sum = {};
for (const m of udir) {
  for (const t of m.eksamen.temaer) feil(temaIder.has(t), `${m.id}: ukjent tema ${t}`);
  const o = O.lag(m.id, 1);
  oppgave(o, m.id);
  for (const [f] of [o.tekst, o.data, ...o.deler.flatMap((d) => [d.sp, d.ingress, d.forklaring, ...(d.valg || []), ...(d.losning || [])])].join("\n").matchAll(/<math[\s\S]*?<\/math>/g)) feil(!formelfeil(f), `${m.id}: ${formelfeil(f)} i ${f}`);
  o.deler.forEach((d, j) => {
    if (d.kolonner) feil(d.valg.every((v) => v.split(" · ").length === d.kolonner.length), `${m.id} ${d.nr || j + 1}: alternativene passer ikke med kolonnene (skill med « · »)`);
    if (d.valg) feil(!/<table/.test(d.sp), `${m.id} ${d.nr || j + 1}: tabell med svaralternativer i spørsmålet. Bruk kolonner.`);
    if (d.forklar && d.poeng != null) {
      const s = d.punkter.reduce((a, x) => a + (Array.isArray(x) ? x[1] : 1), 0);
      feil(Math.abs(s - d.poeng) < 1e-9, `${m.id} ${d.nr || j + 1}: punktene gir ${s} p, men delen har ${d.poeng} p`);
    } else feil(d.poeng != null || d.forklar, `${m.id} ${d.nr || j + 1}: mangler poeng`);
  });
  sum[m.eksamen.kilde] = (sum[m.eksamen.kilde] || 0) + poeng(o);
}
for (const [s, p] of Object.entries(POENG_UDIR)) feil(sum[s] === p, `Udir ${s}: ${sum[s]} poeng, ventet ${p}`);
for (const s of Object.keys(sum)) feil(s in POENG_UDIR, `Udir ${s} mangler i POENG_UDIR i testen`);

// Skygget for alle frøene: meldingen vises aldri
for (const [k, n] of skygge) if (n >= N && !k.startsWith("udir")) feil(KJENT.has(k), `${k.replace("|", ": meldingen «")}» vises aldri (skygges av en annen feil med samme tall)`);
for (const k of KJENT) feil(skygge.get(k) >= N, `KJENT ${k} skygges ikke lenger. Fjern den fra KJENT.`);

// 4) Begrepsspørsmålene (del 1 i prøvene)
for (const q of O.begrep) feil(Array.isArray(q.alt) && q.alt.length >= 2 && q.r >= 0 && q.r < q.alt.length, `begrep ${q.s}.${q.i}: ugyldig fasit`);

console.log(`Skygget av og til: ${[...skygge.values()].reduce((a, b) => a + b, 0)} feilsvar i ${skygge.size} deler (ikke feil).`);
console.log(`${maler.length} maler × ${N} frø, ${bank.length} bankoppgaver, ${udir.length} Udir-oppgaver (${Object.entries(sum).map(([s, p]) => `${s} ${p} p`).join(", ")}), ${O.begrep.length} begrepsspørsmål`);
slutt("oppgaver");
