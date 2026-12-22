// Figurene i spillene på mobil og bred skjerm, i Chrome: Alle brettene med nye tall fire ganger, i startbildet,
// midt i animasjonen og etter svaret. Teksten skal ikke være kuttet, for liten eller ligge oppå annen tekst.
// Spillene og skjermene kjøres samtidig. Animasjonene spoles fram med en falsk klokke. VIS=1 viser alle feilene.
import { ADR, lastSpill, nettleser, rute, sjekk, slutt, spillsider } from "./felles.mjs";
import { fang, les, SKJERMER, MIN_PX } from "./lerrettekst.mjs";

const TREFF = lastSpill(), b = await nettleser(), funn = new Map();
let antall = 0;
async function spill(navn, valg, { side, baner }) {
  const ctx = await b.newContext(valg);
  await rute(ctx);
  await ctx.route("https://**", (r) => r.abort());
  await ctx.addInitScript(fang);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => sjekk(false, `${side} (${navn}): ${e.message}`));
  await p.clock.install();
  await p.goto(`${ADR}/spill/${side}`); await p.waitForTimeout(300);
  for (const bane of baner) {
    if (baner.length > 1) await p.click(`[data-bane="${bane}"]`);
    for (const type of TREFF.BANER[bane].brett) {
      const T = TREFF.TYPER[type];
      await p.selectOption("#tr-type", type);
      for (let i = 0; i < 4; i++) {
        await p.click("#tr-nye"); await p.waitForTimeout(40);
        // Samme feil med andre tall meldes bare én gang
        const se = async (naar) => { for (const x of await p.evaluate(les, MIN_PX)) { const k = `${side}/${type} (${navn}, ${naar}): ${x}`; funn.set(k.replace(/[\d,]+/g, "#"), k); } antall++; };
        await se("start");
        const v = i % 2 ? "300" : "2";
        if (T.deler) for (const j of T.deler.keys()) await p.fill(`#tr-del-${j}`, v); else await p.fill("#tr-svar", v);
        await p.click("#tr-skyt"); await p.waitForTimeout(40);
        await p.clock.runFor(1800); await se("under");
        await p.clock.runFor(4500); await se("etter svaret");
      }
    }
  }
  await ctx.close();
}
await Promise.all(Object.entries(SKJERMER).flatMap(([navn, valg]) => spillsider().map((s) => spill(navn, valg, s))));
await b.close();
for (const x of funn.values()) sjekk(false, x);
sjekk(antall > 100, `bare ${antall} bilder ble lest`);
slutt(`spillfigurer-nettleser: ${antall} bilder`);
