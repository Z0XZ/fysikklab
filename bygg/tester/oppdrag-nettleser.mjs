// Oppdrag i Chrome. Math.random får et fast frø, så samme oppdrag kan spilles to ganger med de samme tallene:
// Første gang svarer testen feil og ser løsningen på hvert steg (det skal koste poeng). Andre gang svarer den med
// løsningene, og da skal alle stegene være riktige første gang og gi 100 poeng og tre stjerner.
import { lastOppdrag, sjekk, slutt, nettleser, rute, ADR } from "./felles.mjs";

const { LISTE } = lastOppdrag();
const b = await nettleser();
const ctx = await b.newContext({ viewport: { width: 1200, height: 1000 } });
await rute(ctx);
await ctx.addInitScript(() => {
  window.__fro = (s) => { let a = s >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
});
const p = await ctx.newPage(); const feil = [];
p.on("pageerror", (e) => feil.push(e.message)); p.on("console", (m) => m.type() === "error" && feil.push(m.text()));
await p.goto(`${ADR}/spill/oppdrag?fag=alle`); await p.waitForTimeout(300);
const kort = await p.$$eval("#op-liste [data-id]", (k) => k.map((x) => x.dataset.id));
sjekk(JSON.stringify(kort) === JSON.stringify(LISTE.map((o) => o.id)), `lista på siden (${kort}) er ikke den samme som i oppdrag.js`);
const TALL = /= (−?[\d,]+(?: · 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)/;

for (const o of LISTE) {
  // Første gang: feil, feil, vis løsningen
  await p.evaluate(() => window.__fro(2026)); await p.click(`[data-id="${o.id}"]`); await p.waitForTimeout(100);
  const losninger = [];
  for (let i = 0; i < o.steg.length; i++) {
    for (let k = 0; k < 2; k++) { await p.fill("#op-svar", "1"); await p.click("#op-sjekk"); await p.waitForTimeout(30); }
    await p.click("#op-vis"); await p.waitForTimeout(30);
    const m = (await p.textContent("#op-melding")).match(TALL);
    if (!sjekk(m, `${o.id} steg ${i + 1}: fant ikke tallet i løsningen`)) break;
    losninger.push(m[1]);
    sjekk(!/undefined|NaN/.test((await p.textContent("#op-spill"))), `${o.id} steg ${i + 1}: undefined eller NaN på siden`);
    await p.click("#op-neste"); await p.waitForTimeout(30);
  }
  sjekk((await p.textContent("#op-slutt-tekst")).includes("0 poeng"), `${o.id}: feil svar og løsninger skulle gi 0 poeng`);
  await p.click("#op-tilbake2"); await p.waitForTimeout(50);
  // Andre gang: samme tall, riktige svar
  await p.evaluate(() => window.__fro(2026)); await p.click(`[data-id="${o.id}"]`); await p.waitForTimeout(100);
  for (const [i, v] of losninger.entries()) {
    await p.fill("#op-svar", v); await p.click("#op-sjekk"); await p.waitForTimeout(30);
    sjekk((await p.textContent("#op-melding")).startsWith("Riktig!"), `${o.id} steg ${i + 1}: svaret ${v} fra løsningen ble ikke godtatt`);
    await p.click("#op-neste"); await p.waitForTimeout(30);
  }
  const s = await p.textContent("#op-slutt-tekst");
  sjekk(s.includes("100 poeng") && s.includes("★★★"), `${o.id}: riktige svar ga «${s}»`);
  console.log(`  ${o.id}: ${losninger.length} steg`);
  await p.click("#op-tilbake2"); await p.waitForTimeout(50);
}
const m = await b.newContext({ viewport: { width: 390, height: 844 } }); await rute(m);
const pm = await m.newPage(); pm.on("pageerror", (e) => feil.push("mobil: " + e.message));
await pm.goto(`${ADR}/spill/oppdrag`); await pm.waitForTimeout(200);
await pm.click("#op-liste [data-id]"); await pm.waitForTimeout(100);
const bredde = await pm.evaluate(() => document.documentElement.scrollWidth);
sjekk(bredde <= 390, `oppdrag er ${bredde} px bred på mobil`);
sjekk(feil.length === 0, "feil i nettleseren:\n    " + feil.join("\n    "));
await b.close();
slutt("oppdrag-nettleser");
