// Frie oppdrag i Siste dråpe i Chrome: radaren på kartet, riktig svar, rekka, bom, å gå ut midt i, og loggboka.
import { nettleser, rute, ADR, sjekk, slutt, puljer } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, g = { st: [true, false, false], t: 60, brukt: 60, kry: 0 }, M = { ned: g, fjell: g, sjakt: g, grotte: g }, K = "[data-fritt]", MAALT = { "lab-gul": { ...g, t: 75.5, brukt: 115.5 }, "lab-blaa": { ...g, t: 182.5, brukt: 59 } };
async function maskin(beste, frie = {}, sok = "", viewport = { width: 1366, height: 768 }) {
  const ctx = await b.newContext({ viewport }); await rute(ctx); await ctx.route("https://**", (r) => r.abort()); const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
  await p.goto(ADR + "/spill/siste-draape" + sok); await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-intro": 1, "fl-draape-laer": 1, "fl-draape-hjem": 1, "fl-draape-fyret": 1, "fl-draape-signalet": 1, "fl-draape-sorlys": 1, "fl-draape": beste, "fl-draape-frie": frie }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const bilde = (p, n) => S && p.screenshot({ path: `${S}/fri-${n}.png` }), modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus), lagret = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("fl-draape-frie"))), saldo = (p) => p.evaluate(() => DRAAPE_SPILL.H.regler.saldo());
async function fly(p) {
  const plan = await p.evaluate(() => { const b = DRAAPE_SPILL.bane; return DRAAPE_PROVE.avrund(DRAAPE_PROVE.PROVER[b.prove].fly({ ...b, terreng: [] })); });
  for (const [i, [type, v, phi]] of plan.entries()) { if (i) await p.waitForFunction(() => DRAAPE_SPILL.modus === "pause", null, { timeout: 30000 }); await p.selectOption("#rs-program", type); if (phi !== undefined) await p.fill("#rs-phi", String(phi)); await p.fill("#rs-verdi", String(v).replace(".", ",")); await p.locator("#rs-kjor").click(); }
  if (["ladning", "motstand"].includes(plan.at(-1)[0])) await p.locator("#rs-fortsett").click();
  for (let i = 0; i < 3; i++) { await p.waitForFunction(() => ["slutt", "pause"].includes(DRAAPE_SPILL.modus), null, { timeout: 45000 }); if (await modus(p) === "slutt") break; await p.locator("#rs-fortsett").click(); } await p.waitForSelector("#rs-slutt:not([hidden])");
}
await Promise.all([
  (async () => {   // stengt før Månen er klar, og åpen med lenken fra læreren
    const p = await maskin({ ned: g }); sjekk(await p.locator(K).isDisabled() && /Klar Månen først/.test(await p.textContent(K)), "frie oppdrag skal være stengt"); const q = await maskin({}, {}, "?aapne=frie"); sjekk(await q.locator(K).isEnabled() && /frie oppdrag/.test(await q.textContent("#rs-status")), "lærerlenken"); await q.locator(K).click(); sjekk(await modus(q) === "pause", "oppdraget åpnes ikke med lærerlenken");
  })(),
  (async () => {   // tre på rad, så bom
    const p = await maskin(M); await p.waitForTimeout(500); await bilde(p, "kart"); await p.locator(K).click(); sjekk(await modus(p) === "pause" && /^Fritt oppdrag/.test(await p.textContent("#rs-hud-bane")), "oppdraget starter ikke"); await bilde(p, "panel");
    const en = await lagret(p); await p.keyboard.press("Escape"); await p.keyboard.press("m"); await p.locator(K).click(); const to = await lagret(p); sjekk(en.id === to.id && en.fro === to.fro, "oppdraget kan byttes uten å fly");
    for (let n = 1; n <= 3; n++) { await fly(p); const t = await p.textContent("#rs-slutt"); sjekk(/Riktig regnet!/.test(t) && t.includes(`${n} på rad`) && /Neste oppdrag/.test(t) && !/NaN|undefined|Gullring/.test(t) && await saldo(p) === n, `oppdrag ${n}: ${t.slice(0, 200)}`); sjekk(/vanskeligere/.test(t) === (n === 2), "nivået"); if (n === 2) { await p.waitForTimeout(500); await bilde(p, "slutt"); } await p.waitForTimeout(300); await p.keyboard.press("r"); sjekk(await modus(p) === "pause" && (await p.locator("#rs-verdi").inputValue()) === "", "R gir ikke et nytt oppdrag"); }
    await p.fill("#rs-verdi", "0,1"); await p.locator("#rs-kjor").click(); for (let i = 0; i < 4; i++) { await p.waitForFunction(() => ["slutt", "pause"].includes(DRAAPE_SPILL.modus), null, { timeout: 45000 }); if (await modus(p) === "slutt") break; await p.locator("#rs-fortsett").click(); }
    await p.waitForSelector("#rs-slutt:not([hidden])"); const t = await p.textContent("#rs-slutt"); sjekk(/Rekka stoppet på 3/.test(t) && (await lagret(p)).rekke === 0 && await saldo(p) === 3, "bom: " + t.slice(0, 200)); await p.waitForTimeout(500); await bilde(p, "bom");
    await p.locator("#rs-til-meny").click(); sjekk(/3 klart · beste rekke 3/.test(await p.textContent(K)), "kartet viser ikke resultatet"); await p.locator('#rs-baner button[data-i="0"]').click(); await p.keyboard.press("ArrowUp"); await p.waitForFunction(() => DRAAPE_SPILL.modus === "slutt", null, { timeout: 40000 }); await p.waitForSelector("#rs-slutt:not([hidden])"); sjekk(/Prøv igjen/.test(await p.textContent("#rs-igjen")), "knappen heter fortsatt «Neste oppdrag»");
    await p.locator("#rs-til-meny").click(); await p.locator("#rs-ombord").click(); await p.locator('[data-rom="logg"]').click(); sjekk(/3 klart\. Beste rekke: 3/.test(await p.textContent("#rs-uker")), "loggboka"); await bilde(p, "logg");
  })(),
  (async () => {   // for kort gass fra en startplass: skipet blir stående, og da er forsøket over
    const p = await maskin(M, { rekke: 2, id: "sjakt", fro: 3, sist: [] }); await p.locator(K).click(); await p.fill("#rs-verdi", "0,1"); await p.locator("#rs-kjor").click(); await p.waitForFunction(() => DRAAPE_SPILL.modus === "pause" && DRAAPE_SPILL.s.t > 0); await p.locator("#rs-fortsett").click(); await p.waitForSelector("#rs-slutt:not([hidden])"); sjekk(/For kort.*startplassen igjen.*Rekka stoppet på 2/.test(await p.textContent("#rs-slutt")), "skipet blir stående på startplassen"); await bilde(p, "startplass");
  })(),
  (async () => {   // å laste siden på nytt midt i et oppdrag er bom
    const p = await maskin(M, { rekke: 4, id: "ned", fro: 77, sist: [] }); await p.locator(K).click(); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.locator(K).click(); sjekk((await lagret(p)).rekke === 4 && (await lagret(p)).fro === 77, "rekka er borte uten at noe er fløyet"); await p.fill("#rs-verdi", "30"); await p.locator("#rs-kjor").click(); await p.waitForTimeout(200); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.locator(K).click(); sjekk((await lagret(p)).rekke === 0, "rekka reddes ved å laste siden på nytt");
  })(),
  // Hvert slags oppdrag, fløyet i spillet. Panelet skal få plass.
  puljer(["fjell", "gruve2", "storm2", "rom2", "magnet2", "bane2", "ekstra2", "vrak2", "is2", "kald2"], async (id) => {
    const p = await maskin({ ...M, ...MAALT, [id]: g }, { rekke: 1, id, fro: 12345, sist: [] }); await p.locator(K).click(); sjekk(await p.evaluate(() => DRAAPE_SPILL.bane.prove) === id, `${id}: feil oppdrag`); await p.waitForTimeout(350); const h = await p.evaluate(() => { const e = document.getElementById("rs-regn"); return e.scrollHeight - e.clientHeight; }); sjekk(h <= 0, `${id}: panelet er ${h} px for høyt`); await fly(p); sjekk(/Riktig regnet!.*2 på rad/.test(await p.textContent("#rs-slutt")), `${id}: ${(await p.textContent("#rs-slutt")).slice(0, 200)}`);
  }),
]);
await b.close(); slutt("draape-frie-nettleser");
