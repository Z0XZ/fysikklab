// Brettene i kapittel 3 og 4 i Siste dråpe i Chrome: panelet får plass, riktig regning gjennom panelet gir tre stjerner, regneprøven gir gullring, og utstyret virker.
import fs from "fs"; import path from "path";
import { nettleser, rute, ADR, ROT, sjekk, slutt, puljer } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, F = { st: [true, true, true], t: 1, brukt: 1, kry: 3 };
const fil = path.join(ROT, "bygg/tester/draape-verdener-fasit.mjs"), RETT = fs.existsSync(fil) ? (await import(fil)).FASIT : null; if (!RETT) console.log("draape-verdener-nettleser: draape-verdener-fasit.mjs finnes ikke her, så brettene flys ikke ferdig");
async function maskin(lager = {}, sok = "", viewport = { width: 1366, height: 768 }) {
  const ctx = await b.newContext({ viewport }); await rute(ctx); await ctx.route("https://**", (r) => r.abort()); const p = await ctx.newPage(); p.setDefaultTimeout(12000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message)); p.on("response", (r) => r.status() >= 400 && sjekk(false, `${r.status()}: ${r.url()}`));
  await p.addInitScript((l) => { for (const k in l) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-intro": 1, "fl-draape-hjem": 1, "fl-draape-fyret": 1, "fl-draape-signalet": 1, "fl-draape-sorlys": 1, "fl-draape-laer": 1, ...lager });
  await p.goto(`${ADR}/spill/siste-draape${sok}`); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus), bilde = (p, n) => S && p.screenshot({ path: `${S}/v-${n}.png` });
const apne = async (p, id) => { const i = await p.evaluate((id) => DRAAPE.BANER.findIndex((q) => q.id === id), id); await p.evaluate((i) => document.querySelector(`#rs-baner button[data-i="${i}"]`).click(), i); await p.waitForTimeout(250); };
async function helt(p, navn) {   // panelet får plass uten å rulles, og teksten er hel
  await p.waitForTimeout(350); const [h, t] = await p.evaluate(() => { const e = document.getElementById("rs-regn"); return [e.scrollHeight - e.clientHeight, e.textContent]; }); sjekk(h <= 0, `${navn}: panelet er ${h} px for høyt`); sjekk(!/NaN|undefined|Infinity/.test(t), `${navn}: feil i panelet: ${t.match(/.{0,30}(NaN|undefined|Infinity).{0,20}/)?.[0]}`);
}
async function fly(p, id) {   // skriver hele planen og kjører den
  const plan = RETT[id].riktig(await p.evaluate(() => ({ ...DRAAPE_SPILL.bane, terreng: undefined, bakvegg: undefined })));
  for (const [i, [type, v, x]] of plan.entries()) { if (i) await p.locator("#rs-legg-til").click(); await p.selectOption("#rs-program", type); await p.fill("#rs-verdi", String(v).replace(".", ",")); if (type === "skra") await p.fill("#rs-phi", String(x).replace(".", ",")); if (type === "beta" && x !== undefined) await p.selectOption("#rs-valg", String(x)); }
  await p.evaluate(() => { document.getElementById("rs-auto").checked = false; }); await p.locator("#rs-kjor").click(); await p.waitForTimeout(100); if (await modus(p) === "pause") { sjekk(plan.at(-1)[0] === "lys", `${id}: planen startet ikke: ${await p.textContent("#rs-leses")}`); await p.locator("#rs-fortsett").click(); }
  await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 60000 }); return p.textContent("#rs-slutt");
}
const ID = "kraft1 kraft2 stjerne1 stjerne2 skred1 skred2 ringen1 ringen2 mork1 mork2 rela1 rela2".split(" "), BARE = process.argv.slice(2);   // node draape-verdener-nettleser.mjs skred1 mork1 prøver bare de brettene
await Promise.all([
  puljer(BARE.length ? BARE : ID, async (id) => {
    const p = await maskin({ "fl-draape": { [id]: { ...F, t: 9, brukt: 9, st: [true, false, false] } } }, "?aapne=alt"); await apne(p, id); if (await modus(p) === "klar") { sjekk((await p.textContent("#rs-beskjed")).length > 20 && !/undefined/.test(await p.textContent("#rs-beskjed")), `${id}: oppdraget vises ikke: ${await p.textContent("#rs-beskjed")}`); await p.keyboard.press("f"); } sjekk(await modus(p) === "pause", `${id}: panelet åpnes ikke`); await helt(p, id);
    const tall = () => p.evaluate(() => JSON.stringify(DRAAPE_SPILL.bane.tall)), for_ = await tall(); await p.evaluate(() => document.querySelector("#rs-kart-knapp").click()); await apne(p, id); await p.waitForFunction((f) => JSON.stringify(DRAAPE_SPILL.bane.tall) !== f, for_, { timeout: 5000 }).catch(() => {}); sjekk(await tall() !== for_, `${id}: tallene er ikke nye i et nytt forsøk`); if (await modus(p) === "klar") await p.keyboard.press("f"); if (!RETT) return;
    const t = await fly(p, id); sjekk(/Perfekt!|Ny rekord!/.test(t) && await p.locator("#rs-slutt .paa").count() === 3 && !/NaN|undefined/.test(t), `${id}: ${t.replace(/\s+/g, " ").slice(0, 250)}`); sjekk(id.startsWith("rela") || await p.locator("#rs-slutt svg").count() > 0, `${id}: grafen mangler`); await p.waitForTimeout(900); await bilde(p, id);
    await p.keyboard.press("n"); await p.waitForTimeout(200); sjekk(await modus(p) === "pause", `${id}: regneprøven åpnes ikke`); await helt(p, `regneprøven i ${id}`); await bilde(p, "ny-" + id); const u = await fly(p, id); sjekk(/Riktig regnet!/.test(u) && !/NaN|undefined/.test(u), `regneprøven i ${id}: ${u.replace(/\s+/g, " ").slice(0, 250)}`); await p.context().close();
  }),
  (async () => {   // utstyret: en elev uten får låne der det går, og kan kjøpe når regneprøvene er bestått
    if (BARE.length) return; const alle = "ned fjell sjakt grotte gruve1 gruve2 storm1 storm2 rom1 rom2 is1 is2".split(" "), prove = Object.fromEntries(alle.slice(0, 6).map((x) => ["ny-" + x, { ...F, kry: 0 }])), beste = { ...Object.fromEntries(alle.map((x) => [x, F])), ...prove };
    const h = { okter: { kraft: 3, skred: 3, stjerna: 3, mork: 3 }, trening: 90, kjopt: [], valgt: {} };
    const p = await maskin({ "fl-draape": { ...beste, kraft1: F, skred1: F, stjerne1: F, mork1: F }, "fl-draape-hangar": h }); await apne(p, "kraft1"); if (await modus(p) === "klar") await p.keyboard.press("f"); sjekk(await p.evaluate(() => document.getElementById("rs-verdi").readOnly), "kraft1: motstanden kan endres uten koblingsboksen"); sjekk(/Du låner en motstand/.test(await p.textContent("#rs-nytt")) && await p.locator("#rs-nytt").isVisible(), "det står ikke at motstanden er lånt"); await helt(p, "kraft1 med lånt motstand"); await bilde(p, "laan"); await p.evaluate(() => document.querySelector("#rs-kart-knapp").click());
    await apne(p, "kraft2"); if (await modus(p) === "klar") await p.keyboard.press("f"); sjekk(await p.locator("#rs-kjop-utstyr").count() === 1, "kraft2 kan spilles uten koblingsboksen"); await p.locator("#rs-kjop-utstyr").click(); sjekk(await modus(p) === "hangar", "knappen går ikke til hangaren");
    for (const id of ["kobling", "kjelke", "skjold", "uv"]) { const k = p.locator(`[data-g="utstyr"][data-v="${id}"]`); await k.click(); await p.locator("#rs-kjop-knapp").click(); sjekk(await p.evaluate((id) => DRAAPE_SPILL.H.regler.har(id), id), `${id} kan ikke kjøpes`); } await bilde(p, "utstyr"); await p.keyboard.press("Escape"); await p.evaluate(() => document.querySelector("#rs-kart-knapp")?.click()); await apne(p, "kraft1"); if (await modus(p) === "klar") await p.keyboard.press("f"); sjekk(await p.evaluate(() => !document.getElementById("rs-verdi").readOnly), "koblingsboksen virker ikke");
  })(),
]);
await b.close(); slutt("draape-verdener-nettleser");
