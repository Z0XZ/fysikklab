// Siste dråpe i Chrome: brettbyggeren (forme, angre, prøve, dele, åpne lenken på en annen maskin) og spøkelset med sekundene foran eller bak.
import { createRequire } from "module"; import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";
const E = createRequire(import.meta.url)("../../js/spill/draape-egne.js"), S = process.env.S, b = await nettleser();
async function ny(adr, lager = {}, vindu = { width: 1366, height: 768 }) {
  const x = await b.newContext({ viewport: vindu }); await rute(x); await x.route("https://**", (r) => r.abort()); await x.addInitScript((l) => { for (const k in l) if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-laer": 1, "fl-draape-intro": 1, ...lager });
  const p = await x.newPage(); p.setDefaultTimeout(9000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message)); await p.goto(`${ADR}/spill/siste-draape${adr}`); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus), venter = (p, m) => p.waitForFunction((m) => DRAAPE_SPILL.modus === m, m, { timeout: 40000 }), bilde = (p, n) => S && p.screenshot({ path: `${S}/bygg-${n}.png` });
const lagret = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("fl-draape-egne")));

// Uten et eneste klart brett er brettbyggeren stengt
{ const p = await ny(""); sjekk(await p.locator("[data-bygg]").isDisabled(), "brettbyggeren er åpen før «Rett ned» er klart"); await p.context().close(); }

// Å bygge (går samtidig med flygingen under)
const bygging = (async () => {
const p = await ny("?aapne=alt"); await p.locator("[data-bygg]").click(); sjekk((await modus(p)) === "bygg", "knappen på kartet åpner ikke brettbyggeren"); await p.waitForTimeout(400);
const brett = () => p.evaluate(() => JSON.parse(JSON.stringify(DRAAPE_SPILL.BY.valgt.brett))), pkt = (x, y) => p.evaluate(([x, y]) => { const T = DRAAPE_SPILL.T, b = DRAAPE_SPILL.BY.valgt.brett; return [T.X(x), T.Y(y - b.h[b.mal / 10])]; }, [x, y]);
const dra = async (fra, til) => { await p.mouse.move(...await pkt(...fra)); await p.mouse.down(); const a = await pkt(...fra), c = await pkt(...til); for (let i = 1; i <= 8; i++) await p.mouse.move(a[0] + ((c[0] - a[0]) * i) / 8, a[1] + ((c[1] - a[1]) * i) / 8); await p.mouse.up(); await p.waitForTimeout(60); };
let f = await brett(); await dra([110, E.hoyde(f, 110)], [110, E.hoyde(f, 110) + 30]); let e = await brett(); sjekk(e.h[11] > f.h[11] + 20, `bakken ble ikke dratt opp: ${f.h[11]} → ${e.h[11]}`);
await p.locator("[data-b=angre]").click(); sjekk(JSON.stringify(await brett()) === JSON.stringify(f), "Angre ga ikke det gamle brettet"); await dra(f.kry[1], [f.kry[1][0] + 10, f.kry[1][1] + 25]); e = await brett(); sjekk(Math.abs(e.kry[1][0] - f.kry[1][0] - 10) <= 2 && e.kry[1][1] > f.kry[1][1] + 15, "krystallen fulgte ikke musa");
await p.keyboard.press("Control+z"); sjekk(JSON.stringify(await brett()) === JSON.stringify(f), "Ctrl + Z virker ikke");
await p.locator("[data-s=g]").fill("2.5"); await p.locator("[data-s=staar]").uncheck(); await p.locator("[data-s=vx]").fill("9"); e = await brett(); sjekk(e.g === 2.5 && !e.staar && e.v[0] === 9, `skyverne: ${e.g} ${e.staar} ${e.v}`); sjekk(await p.locator("[data-b=del]").count() === 0, "brettet kan deles før det er klart"); await bilde(p, 1);
const hoyde = await p.evaluate(() => { const q = document.getElementById("rs-bygg"); return q.scrollHeight - q.clientHeight; }); sjekk(hoyde <= 0, `panelet er ${hoyde} px for høyt på 1366 × 768`);
await p.locator("[data-b=navn]").click(); sjekk(E.navn(await brett()).length > 5, "navnet"); await p.locator("[data-b=nytt]").click(); sjekk((await lagret(p)).mine.length === 2, "nytt brett ble ikke lagret"); await p.locator("[data-b=slett]").click(); sjekk((await lagret(p)).mine.length === 2, "slettet uten å spørre"); await p.locator("[data-b=slett]").click(); sjekk((await lagret(p)).mine.length === 1, "brettet ble ikke slettet");
await p.keyboard.press("Escape"); sjekk((await modus(p)) === "meny", "Escape går ikke til kartet"); await p.context().close();
})();

// Et brett rett ned: klare det med utregning, dele lenken, og åpne den på en annen maskin
const enkelt = E.rett({ navn: [3, 7], farge: 1, g: 2, tank: 20, staar: false, start: [120, 120], v: [0, -8], mal: 120, h: Array.from({ length: E.N }, (_, i) => 12 + 2 * Math.abs(i - 12)), kry: [[120, 100], [120, 75], [120, 45]] }), h = enkelt.start[1] - enkelt.h[12], motor = (1000 * 2 * h + 500 * 64) / 4500 + 0.05;
// Den trege turen stopper 27 m over plassen og faller så på nytt: to steg i planen
const TREG = [motor + 15, (2000 * 27.1) / 4500 + 0.05], fly = async (p, ...v) => { await p.keyboard.press("f"); if (await p.locator("#rs-plan-tom").isVisible()) await p.locator("#rs-plan-tom").click(); for (const [i, x] of v.entries()) { if (i) await p.locator("#rs-legg-til").click(); await p.selectOption("#rs-program", "landing"); await p.fill("#rs-verdi", x.toFixed(2).replace(".", ",")); } await p.locator("#rs-kjor").click(); sjekk((await modus(p)) === "kjorer", `programmet startet ikke: ${await p.textContent("#rs-leses")}`); };
const q = await ny("?aapne=alt", { "fl-draape-egne": { mine: [{ id: "egen-test", brett: enkelt, tatt: [false, false, false] }], hentet: [] } }); await q.locator("[data-bygg]").click(); sjekk(/å lande og 3 krystaller/.test(await q.textContent("#rs-bygg-svar")), "det står ikke hva som mangler");
await q.locator("[data-b=fly]").click(); sjekk((await modus(q)) === "klar", "Prøv brettet"); sjekk(await q.locator("#rs-bygg-knapp").isVisible() && await q.locator("#rs-prove-knapp").isHidden(), "feil knapper på et eget brett"); await fly(q, ...TREG); await venter(q, "slutt"); await q.waitForSelector("#rs-slutt:not([hidden])"); sjekk(/Brettet kan klares!/.test(await q.textContent("#rs-slutt")) && /kan deles/.test(await q.textContent("#rs-slutt")), `sluttkortet: ${await q.textContent("#rs-slutt-innhold")}`); await bilde(q, 2);
// Raskere tur nummer to: spøkelset henger etter, og HUD-en sier hvor mange sekunder skipet er foran
await q.keyboard.press("r"); await fly(q, motor); await q.waitForTimeout(7300); const foran = await q.textContent("#rs-foran"); sjekk(/foran/.test(foran), `skipet skal være foran spøkelset: «${foran}»`); await bilde(q, 3); await venter(q, "slutt"); await q.waitForSelector("#rs-slutt:not([hidden])"); sjekk(/Ny rekord/.test(await q.textContent("#rs-slutt")), "den raskere turen ble ikke rekord");
sjekk((await q.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("fl-draape") || "{}")).length)) === 0, "egne brett havnet blant de vanlige resultatene"); await q.locator("#rs-til-bygg").click(); await q.locator("[data-b=del]").click(); const lenke = await q.inputValue("#rs-bygg-svar textarea"); sjekk(E.lesLenke(lenke) && lenke.includes("/spill/siste-draape?brett=EB1."), `lenken: ${lenke.slice(0, 90)}`); await bilde(q, 4);
await q.locator("[data-s=g]").fill("2.1"); sjekk(await q.locator("[data-b=del]").count() === 0, "et endret brett kan deles uten å klares på nytt"); await q.context().close();

const r = await ny(lenke.slice(lenke.indexOf("?"))); sjekk((await modus(r)) === "klar", `lenken åpnet ${await modus(r)}`); sjekk((await r.textContent("#rs-hud-bane")) === E.navn(enkelt), "feil brett"); await fly(r, ...TREG); await r.waitForTimeout(8500); sjekk(/bak/.test(await r.textContent("#rs-foran")), `skipet skal være bak byggeren: «${await r.textContent("#rs-foran")}»`); await bilde(r, 5); await venter(r, "slutt"); await r.waitForSelector("#rs-slutt:not([hidden])"); await bilde(r, 6);
sjekk(await r.locator("#rs-slutt .rs-stjerner").count() === 1, "stjernene mangler på et delt brett"); await r.keyboard.press("m"); sjekk((await modus(r)) === "meny" && await r.locator("[data-bygg]").isEnabled(), "brettbyggeren er stengt for den som har fått et brett"); await r.reload(); await r.waitForFunction(() => window.DRAAPE_SPILL); sjekk((await lagret(r)).hentet.length === 1, "brettet ble hentet to ganger"); await r.context().close();
{ const x = await ny("?brett=EB1.tull.abc"); sjekk((await modus(x)) === "meny" && await x.locator("#rs-delt-feil").isVisible(), "ødelagt lenke gir ingen beskjed"); await x.context().close(); }
await bygging; await b.close(); slutt("draape-bygg-nettleser");
