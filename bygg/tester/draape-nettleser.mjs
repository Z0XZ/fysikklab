// Siste dråpe i Chrome: menyen, tastene, pausen, brennprogrammet, landing med tre stjerner, krasj, spøkelse og lagring.
import fs from "fs";
const FLAGG = () => { localStorage.setItem("fl-draape-laer", "1"); localStorage.setItem("fl-draape-sett", JSON.stringify(Object.fromEntries("storm1 storm2 magnet1 magnet2 ekstra2 vrak1 vrak2 is1 is2 kald1 kald2 uke".split(" ").map((x) => [x, 1])))); if (!localStorage.getItem("fl-draape")) localStorage.setItem("fl-draape", JSON.stringify({ "lab-gul": { st: [true, true, true], t: 75.5, brukt: 115.5, kry: 0 }, "lab-blaa": { st: [true, true, true], t: 182.5, brukt: 59, kry: 0 } })); };   // opplæringen og panelet (isen på Frostmånen er målt på forhånd) som åpner seg selv, prøves i draape-hangar-nettleser.mjs
import { nettleser, rute, ADR, sjekk, slutt, puljer } from "./felles.mjs";
const FASIT = new URL("draape-fasit.json", import.meta.url), fasit = fs.existsSync(FASIT) ? JSON.parse(fs.readFileSync(FASIT, "utf8")) : null;   // finnes bare lokalt
const b = await nettleser(), ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
await rute(ctx); await ctx.route("https://**", (r) => r.abort());
const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
await ctx.addInitScript(FLAGG); await p.goto(`${ADR}/spill/siste-draape?aapne=alt`); await p.waitForFunction(() => window.DRAAPE_SPILL);
const modus = () => p.evaluate(() => DRAAPE_SPILL.modus), s = () => p.evaluate(() => ({ ...DRAAPE_SPILL.s }));
const er = async (m, hva) => { const x = await modus(); sjekk(x === m, `${hva}: ${x}, ventet ${m}`); };
const venter = (m, tid = 30000) => p.waitForFunction((m) => DRAAPE_SPILL.modus === m, m, { timeout: tid });

// Regnestykkene i feltet
for (const [t, v] of [["900/72", 12.5], ["12,5", 12.5], ["acos(0,5)", 60], ["√(2·9,81·5)", 9.905], ["(2·3+0,5·4·5²)/7", 8], ["-2^2", -4], ["2(3+1)", 8], ["cos^-1(0,5)", 60]]) {
  const x = await p.evaluate((t) => DRAAPE_SPILL.regn(t), t); sjekk(Math.abs(x - v) < 0.01, `regnestykket ${t} ble ${x}, ventet ${v}`);
}
for (const t of ["", "abc", "2+", "alert(1)", "(3", "1/0"]) sjekk(Number.isNaN(await p.evaluate((t) => DRAAPE_SPILL.regn(t), t)), `«${t}» skal ikke kunne leses`);

// Pausen stopper tida
await er("meny", "ved start"); await p.locator('#rs-baner button[data-i="0"]').click(); await er("klar", "etter valg av bane");
await p.keyboard.down("ArrowUp"); await p.waitForTimeout(500); await er("kjorer", "etter gass"); await p.keyboard.up("ArrowUp"); await p.waitForTimeout(100);
await p.keyboard.press("Space"); await er("pause", "etter mellomrom"); const a = await s(); await p.waitForTimeout(400); const c = await s();
sjekk(a.t === c.t && a.y === c.y && a.brukt > 0.2, "tida går i pausen, eller gassen virket ikke");
// Linjalen
await p.mouse.move(300, 300); await p.mouse.down(); await p.mouse.move(500, 400); await p.mouse.up();
await p.keyboard.press("f"); await er("kjorer", "F etter pausen"); await p.keyboard.press("f"); await er("pause", "etter F"); await p.keyboard.press("Space"); await er("kjorer", "etter mellomrom igjen"); await p.locator("#rs-regn-knapp").click(); await er("pause", "etter Regn ut"); await p.keyboard.press("Space");

// Veien til kartet synes både før start og mens skipet flyr, og knappen og M gjør det samme
for (const m of ["klar", "kjorer"]) for (const hvordan of ["knappen", "M"]) {
  await p.keyboard.press("r"); if (m === "kjorer") { await p.keyboard.down("ArrowUp"); await p.waitForTimeout(150); await p.keyboard.up("ArrowUp"); } await er(m, "før kartet"); sjekk(await p.locator("#rs-kart-knapp").isVisible(), `kartknappen synes ikke i ${m}`);
  if (hvordan === "M") await p.keyboard.press("m"); else await p.locator("#rs-kart-knapp").click(); await er("meny", `${hvordan} i ${m}`); sjekk(await p.locator("#rs-kart-knapp").isHidden(), "kartknappen synes på kartet"); await p.locator('#rs-baner button[data-i="0"]').click();
}
sjekk(await p.locator("#rs-nytt-knapp").isHidden(), "På nytt synes før start"); await p.keyboard.down("ArrowUp"); await p.waitForTimeout(150); await p.keyboard.up("ArrowUp"); await p.locator("#rs-nytt-knapp").click(); await er("klar", "På nytt-knappen"); sjekk((await s()).t === 0 && await p.evaluate(() => document.activeElement.id === "rs-lerret"), "På nytt nullstiller ikke, eller lerretet mister fokus");

// Regn ut, kjør programmet og land med tre stjerner
await p.keyboard.press("r"); await er("klar", "etter R"); await p.keyboard.press("Space"); await er("pause", "regn først");
await p.fill("#rs-verdi", "tull"); await p.locator("#rs-kjor").click(); await er("pause", "ugyldig verdi skal ikke starte");
const [[, ned]] = fasit?.ned || [[0, 0]];
if (ned) {
  await p.fill("#rs-verdi", `${ned * 2}/2`); sjekk(/= \d/.test(await p.textContent("#rs-leses")), "svaret på regnestykket vises ikke");
  await p.locator("#rs-kjor").click(); await er("kjorer", "etter Kjør programmet"); await venter("slutt");
  sjekk((await s()).status === "landet", "programmet landet ikke skipet"); await p.waitForSelector("#rs-slutt:not([hidden])");
  sjekk(await p.locator("#rs-slutt .paa").count() === 3, "utregningen ga ikke tre stjerner"); sjekk(/Formelen gir/.test(await p.textContent("#rs-graf-slutt")), "grafen mangler etter landing");
  sjekk((await p.evaluate(() => JSON.parse(localStorage.getItem("fl-draape")).ned.spor.length)) > 100, "beste forsøk ble ikke lagret");
  await p.keyboard.press("Enter"); await er("klar", "neste bane"); await p.waitForTimeout(150); sjekk((await p.textContent("#rs-hud-bane")) === "Over fjellet", "Enter ga ikke neste bane");
}

// Krasj uten å gjøre noe på bane 1 (med spøkelset fra beste forsøk)
await p.keyboard.press("m"); await er("meny", "etter M"); await p.locator('#rs-baner button[data-i="0"]').click();
await p.keyboard.press("ArrowUp"); await venter("slutt"); sjekk((await s()).status === "krasj", "fritt fall skal krasje");
if (process.env.S) { await p.waitForTimeout(450); await p.screenshot({ path: process.env.S + "/d-krasj.png" }); }
await p.waitForSelector("#rs-slutt:not([hidden])"); sjekk(/Krasj/.test(await p.textContent("#rs-slutt")), "krasjkortet mangler");
await p.keyboard.press("r"); await er("klar", "R etter krasj");
// Hele panelet får plass på en vanlig PC-skjerm, og siden ruller ikke
await p.keyboard.press("Space"); const hoyde = await p.evaluate(() => { const e = document.getElementById("rs-regn"); return e.scrollHeight - e.clientHeight; });
sjekk(hoyde <= 0, `panelet er ${hoyde} px for høyt på 1366 × 768`);
// Alle banene, samtidig i hvert sitt vindu: hele planen fra den lokale fasiten kjøres steg for steg gjennom pausepanelet. Uten fasit testes bare pausen og gassen.
const ID = await p.evaluate(() => DRAAPE.BANER.filter((b) => !b.mek).map((b) => b.id));   // brettene i kapittel 3 og 4 prøves i draape-verdener-nettleser.mjs
const BARE = process.argv.slice(2);   // node draape-nettleser.mjs is1 vrak2 flyr bare de brettene
await puljer(BARE.length ? BARE : ID, async (id) => {
  const nr = ID.indexOf(id);
  const x = await b.newContext({ viewport: { width: 1366, height: 768 } }); await x.addInitScript(FLAGG); await rute(x); await x.route("https://**", (r) => r.abort());
  const q = await x.newPage(), S = process.env.S, modus = () => q.evaluate(() => DRAAPE_SPILL.modus); q.setDefaultTimeout(40000); q.on("pageerror", (e) => sjekk(false, `${id}: JavaScript-feil: ${e.message}`)); await q.goto(`${ADR}/spill/siste-draape?aapne=alt`); await q.waitForFunction(() => window.DRAAPE_SPILL);
  await q.locator(`#rs-baner button[data-i="${nr}"]`).click(); await q.waitForTimeout(150); sjekk((await q.textContent("#rs-beskjed")).length > 20, `${id}: oppdraget vises ikke`);
  await q.keyboard.press("Space"); await q.waitForTimeout(250);
  const ren = async (hvor) => { const t = await q.evaluate(() => document.getElementById("rs-regn").textContent + document.getElementById("rs-slutt").textContent); sjekk(!/NaN|undefined|Infinity/.test(t), `${id} ${hvor}: ${t.match(/.{0,30}(NaN|undefined|Infinity).{0,20}/)?.[0]}`); sjekk(!/Vis utregningen/.test(t), `${id}: utregningen vises til elevene`); };
  await ren("i pausen");
  if (!fasit) { await q.keyboard.press("Space"); await q.keyboard.down("ArrowUp"); await q.waitForTimeout(1200); await q.keyboard.up("ArrowUp"); sjekk((await q.evaluate(() => DRAAPE_SPILL.s.brukt)) > 0.5, `${id}: gassen virker ikke`); await x.close(); return; }
  for (let [i, [type, v, phi]] of fasit[id].entries()) {
    if ((await modus()) !== "pause") { sjekk(false, `${id}: tida sto ikke stille før steg ${i + 1} (${await modus()})`); break; }
    if (type === "varm") v = await q.evaluate((v) => { const { bane, s } = DRAAPE_SPILL, p = bane.plasser.find((q) => q.is?.trekk && Math.abs(q.y - s.y) < 0.1); return p ? Math.ceil((1000 * DRAAPE.smeltevarme(bane, p.is)) / bane.varme.P) / 1000 : v; }, v);   // isen på Frostmånen er ny hver gang
    await q.selectOption("#rs-program", type); if (type === "skra") await q.fill("#rs-phi", String(phi).replace(".", ",")); await q.fill("#rs-verdi", String(v).replace(".", ","));
    if (S && i === 0) await q.screenshot({ path: `${S}/g-${id}-1.png` });
    await q.locator("#rs-kjor").click(); const feil = await q.textContent("#rs-leses"); if (type === "ladning" || type === "motstand") { sjekk(/Ladningen er|Resistansen er/.test(feil), `${id}: ${type} ble ikke satt: ${feil}`); continue; }
    sjekk((await modus()) === "kjorer", `${id}: steg ${i + 1} startet ikke: ${feil}`); await q.waitForFunction(() => ["pause", "slutt"].includes(DRAAPE_SPILL.modus) || (DRAAPE_SPILL.s.status === "staar" && !DRAAPE_SPILL.s.program)); if ((await modus()) === "kjorer") await q.keyboard.press("Space");   // på isen går tida videre til eleven stopper den
    await ren(`etter steg ${i + 1}`);
  }
  if ((await modus()) === "pause") await q.keyboard.press("Space");
  await q.waitForFunction(() => DRAAPE_SPILL.modus === "slutt"); await q.waitForSelector("#rs-slutt:not([hidden])"); if (S) { await q.waitForTimeout(1200); await q.screenshot({ path: `${S}/g-${id}-2.png` }); }
  const n = await q.locator("#rs-slutt .paa").count(); sjekk(n === 3, `${id}: planen ga ${n} stjerner i spillet: ${(await q.textContent("#rs-slutt-innhold")).slice(0, 160)}`); await ren("til slutt"); await x.close();
});
// Spillet sier hvordan fallskjermen åpnes mens skipet faller
await p.keyboard.press("m"); await p.locator('#rs-baner button[data-i="' + ID.indexOf("storm1") + '"]').click(); await p.keyboard.press("ArrowUp"); await p.waitForTimeout(600); sjekk(/åpne fallskjermen/.test(await p.textContent("#rs-beskjed")), "storm1: spillet sier ikke hvordan fallskjermen åpnes");
// Oppløsningen: Er farten låst til 30 bilder i sekundet (batterisparing), skal den ikke synke. Er maskinen treg på grunn av antall punkter, skal den det.
for (const [navn, ms, ok] of [["låst fart", () => 33, (k) => k === 1], ["treg maskin", (k) => 60 * k * k, (k) => k < 0.75], ["rask maskin", () => 16, (k) => k === 1]]) {
  const c2 = await b.newContext({ viewport: { width: 1000, height: 600 } }); await rute(c2); await c2.route("https://**", (r) => r.abort()); await c2.addInitScript(FLAGG);
  await c2.addInitScript(`{ let naa = 1000, n = 0; const ms = ${ms}; window.BILDER = () => n; window.requestAnimationFrame = (f) => setTimeout(() => { n++; naa += ms(window.DRAAPE_SPILL ? DRAAPE_SPILL.kvalitet : 1); const s = window.DRAAPE_SPILL?.s; if (s) { s.y = 90; s.x = s.vx = s.vy = 0; } f(naa); }, 0); }`);
  const q = await c2.newPage(); q.setDefaultTimeout(20000); await q.goto(`${ADR}/spill/siste-draape?aapne=alt`); await q.waitForFunction(() => window.DRAAPE_SPILL); await q.locator('#rs-baner button[data-i="0"]').click(); await q.keyboard.press("ArrowUp");
  const start = await q.evaluate(() => BILDER()); await q.waitForFunction((n) => BILDER() > n + 640, start); const k = await q.evaluate(() => DRAAPE_SPILL.kvalitet), m = await q.evaluate(() => DRAAPE_SPILL.modus);
  sjekk(m === "kjorer" && ok(k), `${navn}: oppløsningen ble ${k} (${m})`); await c2.close();
}
await b.close(); slutt("draape-nettleser");
