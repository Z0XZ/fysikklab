// Den første timen i Siste dråpe: en elev uten noe lagret. Kartet peker på første brett, introteksten til brettene på Månen vises, og når det siste er klart,
// fører resultatkortet til kartet og sier hvilke verdener som kan åpnes uten utstyr.
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";
const b = await nettleser(), x = await b.newContext({ viewport: { width: 1366, height: 768 } }); await rute(x);
const p = await x.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
await p.goto(ADR + "/spill/siste-draape"); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.keyboard.press("Escape");
sjekk(await p.locator(".rs-lapp.vis").count() === 1 && /Begynn her/.test(await p.textContent(".rs-lapp.vis")), "kartet viser ikke hvor man begynner"); sjekk(await p.locator("#rs-til-hangar.lys").count() === 1, "hangaren er framhevet før eleven har krystaller");
// Resultatet settes direkte, for flygingen testes andre steder
const klar = { st: [true, true, true], t: 5, brukt: 5, kry: 1 }, apne = async (lager, i) => { await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-intro": 1, "fl-draape-laer": 1, "fl-draape": lager }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.locator(`#rs-baner button[data-i="${i}"]`).click(); };
await apne({ ned: klar }, 1); sjekk(/107 m foran deg.*\n.*gass/.test(await p.textContent("#rs-beskjed")), "introteksten mangler: " + await p.textContent("#rs-beskjed"));
await apne({ ned: klar, fjell: klar, sjakt: klar, grotte: klar }, 3); sjekk(!/Trangt/.test(await p.textContent("#rs-beskjed")), "introteksten vises etter at brettet er klart");
await p.keyboard.press("ArrowUp"); await p.evaluate(() => { const s = DRAAPE_SPILL.s; s.status = "landet"; }); await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 20000 }); const t = await p.textContent("#rs-slutt");
sjekk(/Gruva og Romstasjonen krever ikke utstyr/.test(t) && !/høyst 3/.test(t), "kortet viser ikke veien videre: " + t); sjekk(/Til kartet/.test(await p.textContent("#rs-neste")) && await p.locator("#rs-til-meny").isHidden(), "knappen til kartet"); await p.waitForTimeout(400); await p.keyboard.press("Enter"); sjekk(await p.evaluate(() => DRAAPE_SPILL.modus) === "meny", "Enter går ikke til kartet");
await b.close(); slutt("draape-forste-nettleser");
