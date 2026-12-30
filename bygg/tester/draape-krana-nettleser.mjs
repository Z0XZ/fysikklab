// Krana i Siste dråpe i Chrome: åpning, panelet, å styre for hånd, stjerner, krystaller og veien inn og ut.
import fs from "fs";
import path from "path";
import { nettleser, rute, ADR, ROT, sjekk, slutt } from "./felles.mjs";
const BARE = process.argv.slice(2), b = await nettleser(), S = process.env.S, fasit = path.join(ROT, "bygg/tester/draape-krana-fasit.mjs"), REGN = fs.existsSync(fasit) ? (await import(fasit)).REGN : null;
async function maskin(inn = {}, sok = "", viewport = { width: 1366, height: 768 }) {
  const ctx = await b.newContext({ viewport }); await rute(ctx); await ctx.route("https://**", (r) => r.abort()); const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
  await p.goto(ADR + "/spill/siste-draape" + sok); await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-intro": 1, "fl-draape-laer": 1, "fl-draape-sett": Object.fromEntries("storm1 storm2 magnet1 magnet2 ekstra2 vrak1 vrak2 is1 is2 uke".split(" ").map((x) => [x, 1])), ...inn }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const bilde = (p, n) => S && p.screenshot({ path: `${S}/k-${n}.png` }), modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus), g = { st: [true, false, false], t: 60, brukt: 60, kry: 0 }, MAANEN = { ned: g, fjell: g, sjakt: g, grotte: g };
const inn = async (p) => { await p.locator("#rs-ombord").click(); await p.locator('[data-rom="krana"]').click(); }, ferdig = (p) => p.waitForFunction(() => DRAAPE_SPILL.KR.s.svar && !document.getElementById("rs-krana-ny").hidden, null, { timeout: 50000 }), svar = (p) => p.textContent("#rs-krana-svar");
const ALT = !BARE.length || BARE.includes("generelt");   // node draape-krana-nettleser.mjs kran9 kran10 prøver bare de løftene, og generelt alt annet
await Promise.all([
  ALT && (async () => {   // en ny elev ser hva som mangler, og kommer ut igjen
    const p = await maskin(); await inn(p); sjekk(await modus(p) === "krana" && /stengt/.test(await p.textContent("#rs-krana-om")) && await p.locator("#rs-krana-skjema").isHidden(), "et stengt løft kan startes"); await p.waitForTimeout(200); await bilde(p, "stengt");
    await p.keyboard.press("ArrowUp"); sjekk(await p.evaluate(() => DRAAPE_SPILL.KR.s.fase === "klar"), "tastene virker på et stengt løft"); await p.keyboard.press("Escape"); sjekk(await modus(p) === "skip", "Escape går ikke ut av krana");
  })(),
  ALT && (async () => {   // det første løftet, for hånd og med regning
    const p = await maskin({ "fl-draape": MAANEN }); await inn(p); sjekk(await p.locator("#rs-loft .stengt").count() === 13, "bare ett løft skal være åpent");
    await p.fill("#rs-krana-verdi", "tull"); await p.keyboard.press("Enter"); sjekk(/regnestykke/.test(await p.textContent("#rs-krana-leses")), "tull godtas"); await p.fill("#rs-krana-verdi", "9 + 9"); sjekk(/= 18/.test(await p.textContent("#rs-krana-leses")), "regnestykket vises ikke"); await p.keyboard.press("Enter"); await ferdig(p); sjekk(/Vaieren røk/.test(await svar(p)), "for stor akselerasjon: " + await svar(p)); await bilde(p, "roket");
    await p.keyboard.press("Enter"); sjekk(await p.evaluate(() => DRAAPE_SPILL.KR.s.fase === "klar" && document.activeElement.id === "rs-krana-verdi"), "Enter gir ikke ny last"); await p.keyboard.down("ArrowUp"); await p.waitForTimeout(900); sjekk(await p.evaluate(() => DRAAPE_SPILL.KR.s.fase === "hold" && DRAAPE_SPILL.KR.s.verdi > 0.2), "pil opp styrer ikke"); await bilde(p, "hold"); await p.keyboard.up("ArrowUp"); sjekk(await p.evaluate(() => DRAAPE_SPILL.KR.s.fase !== "hold"), "krana slipper ikke");
    await ferdig(p); await p.locator("#rs-krana-ny").click(); const k = await p.locator("#rs-krana-hold").boundingBox(); await p.mouse.move(k.x + 40, k.y + 10); await p.mouse.down(); await p.waitForTimeout(300); sjekk(await p.evaluate(() => DRAAPE_SPILL.KR.s.fase === "hold"), "knappen virker ikke med musa"); await p.mouse.up();
    await ferdig(p); await p.keyboard.press("Enter"); await p.fill("#rs-krana-verdi", String(await p.evaluate(() => DRAAPE_SPILL.KR.s.p.a * 0.45)).replace(".", ",")); await p.keyboard.press("Enter"); await ferdig(p); sjekk(/slo i luka/.test(await svar(p)), "en for sen kasse slår ikke i luka: " + await svar(p)); await bilde(p, "slo");
    // Alt annet enn krana er som før: stjernene her åpner ingen verden
    sjekk(await p.evaluate(() => DRAAPE_SPILL.H.regler.stjerner()) === 4, "stjernene på brettene er endret");
  })(),
  ...(REGN ? Object.keys(REGN).filter((id) => !BARE.length || BARE.includes(id)) : []).map(async (id) => {   // riktig regning to ganger gir tre stjerner
    const p = await maskin({}, "?aapne=krana"); sjekk(/åpnet krana/.test(await p.textContent("#rs-status")), "lærerlenken står ikke"); await inn(p); await p.locator(`#rs-loft [data-id="${id}"]`).click(); await p.waitForTimeout(250); await bilde(p, id + "-klar");
    for (let n = 1; n <= 2; n++) {
      const v = REGN[id][0](await p.evaluate(() => DRAAPE_SPILL.KR.s.p)); await p.fill("#rs-krana-verdi", String(Number(v.toPrecision(3))).replace(".", ",")); await p.keyboard.press("Enter"); await p.waitForTimeout(id === "kran1" ? 1500 : 2600); if (n === 1) await bilde(p, id + "-midt"); await ferdig(p); sjekk(/Presist/.test(await svar(p)), `${id}: riktig svar ga «${await svar(p)}»`); await p.waitForTimeout(500); if (n === 1) await bilde(p, id + "-ferdig"); await p.keyboard.press("Enter");
    }
    const r = await p.evaluate(() => [DRAAPE_SPILL.H.regler.kranstjerner(), DRAAPE_SPILL.H.regler.saldo(), DRAAPE_SPILL.H.regler.stjerner()]); sjekk(r.join() === "3,3,0", `${id}: stjerner, krystaller og brettstjerner er ${r}`);
    if (id === "kran2") { await p.locator("#rs-krana-ut").click(); sjekk(/3\/42/.test(await p.textContent('[data-rom="krana"]')), "stjernene står ikke på rommet"); await p.locator('[data-rom="motor"]').click(); await p.locator("#rs-motor-liste").click(); sjekk(/Løftet om bord/.test(await p.textContent("#rs-deler")), "loggboka vet ikke at plata er om bord"); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); sjekk(await p.evaluate(() => DRAAPE_SPILL.H.regler.kranstjerner()) === 3, "stjernene ble ikke lagret"); }
  }),
  ALT && (async () => {   // panelet får plass på PC uten å rulles, og siden virker på mobil
    const p = await maskin({}, "?aapne=krana"); await inn(p); for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720], [1024, 768]]) { await p.setViewportSize({ width: w, height: h }); for (const id of ["kran1", "kran4", "kran5", "kran7", "kran8", "kran9", "kran11", "kran13"]) { await p.locator(`#rs-loft [data-id="${id}"]`).click(); await p.waitForTimeout(80); const u = await p.evaluate(() => { const r = document.getElementById("rs-krana-hold").getBoundingClientRect(); return Math.round(r.bottom - innerHeight); }); sjekk(u <= 0, `${id} på ${w} × ${h}: knappen er ${u} px utenfor`); } await p.waitForTimeout(150); await bilde(p, `${w}x${h}`); }
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(250); await bilde(p, "mobil"); sjekk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "siden er for bred på mobil");
  })(),
]);
await b.close(); slutt("draape-krana-nettleser");
