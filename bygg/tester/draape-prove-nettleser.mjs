// Regneprøvene og draktene i Siste dråpe i Chrome: alle prøvene fløyet gjennom regnepanelet, nye tall, tastene av, gullringen, og draktene i hangaren.
import { nettleser, rute, ADR, sjekk, slutt, puljer } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, F = { st: [true, true, true], t: 5, brukt: 0, kry: 3 }, G = { ...F, t: 1, brukt: 1, kry: 0 };
const ALLE = "ned fjell sjakt grotte gruve1 gruve2 storm1 storm2 rom1 rom2 magnet1 magnet2 bane1 bane2 ekstra1 ekstra2 ekstra3 vrak1 vrak2 is1 is2 kald1 kald2".split(" "), MEK = "kraft1 kraft2 stjerne1 stjerne2 skred1 skred2 ringen1 ringen2 mork1 mork2 rela1 rela2".split(" ");   // MEK prøves i draape-verdener-nettleser.mjs
const BARE = process.argv.slice(2);   // node draape-prove-nettleser.mjs is1 is2 prøver bare de brettene
async function maskin(beste, viewport = { width: 1366, height: 768 }) {
  const ctx = await b.newContext({ viewport }); await rute(ctx); await ctx.route("https://**", (r) => r.abort()); const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
  await p.goto(ADR + "/spill/siste-draape"); await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-intro": 1, "fl-draape-hjem": 1, "fl-draape-fyret": 1, "fl-draape-signalet": 1, "fl-draape-sorlys": 1, "fl-draape-laer": 1, "fl-draape": beste }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const bilde = (p, n) => S && p.screenshot({ path: `${S}/p-${n}.png` }), modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus), apne = async (p, id) => { await p.locator(`#rs-baner button[data-i="${ALLE.indexOf(id)}"]`).click(); sjekk(await modus(p) === "klar", `${id}: brettet åpnes ikke`); };
async function fly(p, id) {   // riktig svar med tre gjeldende siffer
  const plan = await p.evaluate(() => { const b = DRAAPE_SPILL.bane; return DRAAPE_PROVE.avrund(DRAAPE_PROVE.PROVER[b.prove].fly({ ...b, terreng: [] })); });
  for (const [i, [type, v, phi]] of plan.entries()) {
    if (i) await p.waitForFunction(() => DRAAPE_SPILL.modus === "pause", null, { timeout: 30000 }); await p.selectOption("#rs-program", type); if (phi !== undefined) await p.fill("#rs-phi", String(phi)); await p.fill("#rs-verdi", String(v).replace(".", ",")); await p.locator("#rs-kjor").click();
  }
  if (["ladning", "motstand"].includes(plan.at(-1)[0])) await p.locator("#rs-fortsett").click(); else if (plan.at(-1)[0] !== "landing" && await modus(p) === "pause") await p.locator("#rs-fortsett").click();
  for (let i = 0; i < 3; i++) { await p.waitForFunction(() => ["slutt", "pause"].includes(DRAAPE_SPILL.modus), null, { timeout: 45000 }); if (await modus(p) === "slutt") break; await p.locator("#rs-fortsett").click(); }
  await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 45000 });
}
const MAALT = { "lab-gul": { ...F, t: 75.5, brukt: 115.5, kry: 0 }, "lab-blaa": { ...F, t: 182.5, brukt: 59, kry: 0 } };   // isen på Frostmånen er undersøkt
const alle = (gull) => ({ ...MAALT, ...Object.fromEntries([...ALLE, ...MEK].flatMap((x) => (MEK.includes(x) ? [[x, { ...F, t: 1, brukt: 1 }], ...(gull.includes(x) ? [["ny-" + x, G]] : [])] : gull.includes(x) ? [[x, F], ["ny-" + x, G]] : [[x, F]]))) });
await Promise.all([
  puljer(BARE.length ? BARE : ALLE, async (id) => {
    const p = await maskin(alle([])); await apne(p, id); await p.keyboard.press("n"); sjekk(await modus(p) === "pause" && /Krav: høyst/.test(await p.textContent("#rs-nytt")), `${id}: prøven åpner ikke panelet`); await p.waitForTimeout(350); await bilde(p, id);
    const o = await p.evaluate(() => { const e = document.getElementById("rs-regn"); return [e.scrollHeight - e.clientHeight, e.textContent]; }); sjekk(o[0] <= 0, `${id}: panelet er ${o[0]} px for høyt`); sjekk(!/NaN|undefined|Infinity/.test(o[1]), `${id}: feil i panelet`);
    await fly(p, id); const t = await p.textContent("#rs-slutt"); sjekk(/Riktig regnet!.*Gullring! Du har 1 av 35/.test(t) && /Ny drakt til Dråpen: Tavla/.test(t) && !/NaN|undefined/.test(t), `${id}: ${t.slice(0, 250)}`); if (["ned", "storm1", "magnet2"].includes(id)) { await p.waitForTimeout(500); await bilde(p, id + "-slutt"); }
    if (id === "ned") { await p.locator("#rs-ta-drakt").click(); sjekk(await p.evaluate(() => DRAAPE_SPILL.T.utseende.drakt.id === "tavla"), "drakten kan ikke tas på"); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); sjekk(await p.locator(".rs-node.gull").count() === 1 && await p.locator(".rs-node.solv").count() === 34 && await p.evaluate(() => DRAAPE_SPILL.T.utseende.drakt.id === "tavla"), "gullringen eller drakten ble ikke lagret"); }
  }),
  (async () => {   // tastene er av, tallene er nye etter hvert forsøk, og prøven finnes bare på brett som er klart
    const p = await maskin({}); await p.locator('#rs-baner button[data-i="0"]').click(); sjekk(await p.locator("#rs-prove-knapp").isHidden(), "prøven er åpen før brettet er klart"); await p.keyboard.press("n"); sjekk(await modus(p) === "klar", "N virker før brettet er klart");
    const q = await maskin({ ned: { ...F, brukt: 60, kry: 1 } }), tall = () => q.evaluate(() => JSON.stringify([DRAAPE_SPILL.bane.g, DRAAPE_SPILL.bane.start])); await apne(q, "ned"); await q.waitForTimeout(300); await bilde(q, "klar"); await q.locator("#rs-prove-knapp").click(); const sett = new Set([await tall()]); await q.locator("#rs-fortsett").click(); sjekk(await modus(q) === "klar", "panelet kan ikke lukkes"); await q.keyboard.press("ArrowUp"); sjekk(await modus(q) === "pause" && await q.evaluate(() => DRAAPE_SPILL.s.brukt === 0), "pil opp starter motoren i prøven");
    for (let i = 0; i < 4; i++) { await q.keyboard.press("Escape"); await q.keyboard.press("r"); sett.add(await tall()); } sjekk(sett.size >= 4, "R gir ikke nye tall"); await q.fill("#rs-verdi", "3"); await q.locator("#rs-kjor").click(); await q.keyboard.down("ArrowUp"); await q.waitForSelector("#rs-slutt:not([hidden])", { timeout: 30000 }); await q.keyboard.up("ArrowUp"); sjekk(/Krasj.*nye tall/.test(await q.textContent("#rs-slutt")), "feil svar, eller tastene, reddet skipet"); await q.locator("#rs-igjen").click(); sjekk(await modus(q) === "pause", "nytt forsøk åpner ikke panelet");
    await fly(q, "ned"); sjekk(/Til gullringen mangler du 1 ★ og 2 ◆/.test(await q.textContent("#rs-slutt")), "det står ikke hva som mangler: " + (await q.textContent("#rs-slutt")).slice(0, 200));
  })(),
  (async () => {   // brettet er klart uten at isen er undersøkt: prøven viser veien til laboratoriet, og panelet får plass
    const p = await maskin({ ...alle([]), "lab-gul": undefined, "lab-blaa": undefined }); await apne(p, "kald2"); await p.keyboard.press("n"); await p.waitForTimeout(350); await bilde(p, "umaalt"); sjekk(await p.locator("#rs-til-prove-lab").count() === 1, "prøven viser ikke veien til laboratoriet"); const h = await p.evaluate(() => { const e = document.getElementById("rs-regn"); return e.scrollHeight - e.clientHeight; }); sjekk(h <= 0, `panelet er ${h} px for høyt når isen ikke er undersøkt`);
  })(),
  (async () => {   // draktene i hangaren
    const p = await maskin(alle([...ALLE, ...MEK])); sjekk(/◎ 15\/15/.test(await p.textContent("#rs-status")) && /35 gullringer/.test(await p.getAttribute("#rs-antall", "title")), "antall gullringer mangler"); await p.waitForTimeout(300); await bilde(p, "kart-gull"); await p.locator("#rs-til-hangar").click();
    for (const d of await p.evaluate(() => DRAAPE_LAGER.DRAKTER.map((q) => q.id))) { await p.locator(`[data-g="drakt"][data-v="${d}"]`).click(); sjekk(await p.evaluate((d) => DRAAPE_SPILL.T.utseende.drakt?.id === d && !!DRAAPE_DRAKTER[d], d), `drakten ${d} kan ikke tas på`); await p.waitForTimeout(250); await bilde(p, "drakt-" + d); }
    await p.locator('[data-g="skrog"][data-v="hvit"]').click(); sjekk(await p.evaluate(() => DRAAPE_SPILL.T.utseende.drakt === null), "drakten kan ikke tas av"); await p.locator('[data-g="drakt"][data-v="hull"]').click(); await p.keyboard.press("Escape"); await p.locator('[data-rom="broa"]').click(); await apne(p, "ned"); await p.keyboard.down("ArrowUp"); await p.waitForTimeout(700); await bilde(p, "hull-flyr"); await p.keyboard.up("ArrowUp");
    const q = await maskin(alle(["ned"])); await q.locator("#rs-til-hangar").click(); await q.locator('[data-g="drakt"][data-v="lava"]').click(); sjekk(/får du når du har 4 gullringer/.test(await q.textContent("#rs-kjop")) && await q.locator("#rs-kjop-knapp").count() === 0, "en stengt drakt kan kjøpes, eller kravet mangler"); await q.waitForTimeout(200); await bilde(q, "stengt"); await q.locator("#rs-hangar-meny").click(); sjekk(await q.evaluate(() => DRAAPE_SPILL.T.utseende.drakt === null), "en stengt drakt blir på");
  })(),
]);
await b.close(); slutt("draape-prove-nettleser");
