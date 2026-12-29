// Ukens oppdrag i Chrome: kometen på kartet, de fem typene fløyet gjennom pausepanelet, resultatet, krystallene, ny uke og loggboka.
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, g = { st: [true, false, false], t: 60, brukt: 60, kry: 0 };
async function maskin(dato, inn = {}, sok = "") {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 }, timezoneId: "Europe/Oslo", permissions: ["clipboard-read", "clipboard-write"] }); await rute(ctx); await ctx.route("https://**", (r) => r.abort()); const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
  await p.clock.setFixedTime(new Date(dato)); await p.goto(ADR + "/spill/siste-draape" + sok); await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-intro": 1, "fl-draape-laer": 1, "fl-draape-sett": Object.fromEntries("storm1 storm2 magnet1 magnet2 ekstra2 vrak1 vrak2 is1 is2 uke".split(" ").map((x) => [x, 1])), ...inn }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const bilde = (p, n) => S && p.screenshot({ path: `${S}/u-${n}.png` }), modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus), K = "[data-uke]";
await Promise.all([
  (async () => {
    const p = await maskin("2026-12-23T12:00:00"); sjekk(await p.locator(K).isDisabled() && /Rett ned/.test(await p.textContent(K)), "ukens oppdrag skal være stengt for en ny elev");
    const q = await maskin("2026-12-23T12:00:00", {}, "?aapne=uke"); sjekk(await q.locator(K).isEnabled() && /ukens oppdrag/.test(await q.textContent("#rs-status")), "lærerlenken åpner ikke ukens oppdrag");
  })(),
  ...["2026-12-23", "2026-12-30", "2027-01-06", "2027-01-13", "2027-01-20"].map(async (dag, i) => {
    const p = await maskin(dag + "T12:00:00", { "fl-draape": { ned: g } }); if (!i) { await p.waitForTimeout(300); await bilde(p, "kart"); } await p.locator(K).click(); sjekk(await modus(p) === "klar", `${dag}: oppdraget starter ikke`);
    const plan = await p.evaluate(() => { const b = DRAAPE_UKE.bane(); return DRAAPE_UKE.TYPER.find((t) => t.navn === b.navn).fly({ ...b, terreng: [] }); }), navn = await p.textContent("#rs-hud-bane"); await p.waitForTimeout(400); await bilde(p, "klar" + i);
    for (const [j, [type, v, phi]] of plan.entries()) {
      if (j === 0) await p.keyboard.press("Space"); await p.waitForFunction(() => DRAAPE_SPILL.modus === "pause", null, { timeout: 30000 }); await p.locator("#rs-program").selectOption(type); if (phi !== undefined) await p.fill("#rs-phi", String(phi)); await p.fill("#rs-verdi", String(Number(v.toPrecision(3)))); if (j === 0) { await p.waitForTimeout(150); await bilde(p, "pause" + i); sjekk(!/NaN|undefined/.test(await p.textContent("#rs-regn")), navn + ": panelet"); } await p.locator("#rs-kjor").click();
    }
    await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 60000 }); const t = await p.textContent("#rs-slutt"); sjekk(await p.locator("#rs-slutt .rs-stjerner .paa").count() === 3 && /Resultat/.test(t) && !/Krystaller|NaN/.test(t), `${navn}: ${t.slice(0, 160)}`); sjekk(await p.locator("#rs-neste").isHidden(), "«Neste bane» skal ikke vises"); await p.waitForTimeout(600); await bilde(p, "slutt" + i);
    await p.locator("#rs-del-uke").click(); await p.waitForTimeout(100); sjekk(/^Siste dråpe, uke \d+: ★★★ \d+,\d\d s$/.test(await p.evaluate(() => navigator.clipboard.readText())), "resultatet ble ikke kopiert"); await p.locator("#rs-til-meny").click(); sjekk(/★★★/.test(await p.textContent(K)) && await p.evaluate(() => DRAAPE_SPILL.H.regler.saldo()) === 3, `${navn}: stjernene eller krystallene mangler på kartet`);
    if (i) return;
    // Et dårligere forsøk ødelegger ikke resultatet, og neste uke er det et nytt oppdrag
    const for_ = await p.textContent(K); await p.locator(K).click(); await p.keyboard.press("ArrowUp"); await p.waitForFunction(() => DRAAPE_SPILL.modus === "slutt", null, { timeout: 30000 }); await p.waitForSelector("#rs-slutt:not([hidden])"); sjekk(await p.locator("#rs-del-uke").count() === 0, "resultatet kan kopieres etter et krasj"); await p.locator("#rs-til-meny").click(); sjekk(await p.textContent(K) === for_, "krasjet endret resultatet");
    await p.clock.setFixedTime(new Date("2026-12-28T08:00:00")); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); sjekk(/Uke 53/.test(await p.textContent(K)) && /Nytt/.test(await p.textContent(K)), "det kommer ikke et nytt oppdrag mandag"); await p.locator("#rs-ombord").click(); await p.locator('[data-rom="logg"]').click(); sjekk(/Uke 52 \(2026\)/.test(await p.textContent("#rs-uker")), "loggboka husker ikke uka");
  }),
]);
await b.close(); slutt("draape-uke-nettleser");
