// Siste dråpe i Chrome: en ny elev løser økter og åpner en verden, handler i hangaren og flytter framgangen til en annen maskin.
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, SIDE = `${ADR}/spill/siste-draape`;
async function maskin(inn = {}, sok = "", viewport = { width: 1366, height: 768 }) {
  const lager = { "fl-draape-intro": 1, ...inn }, ctx = await b.newContext({ viewport }); await rute(ctx); await ctx.route("https://**", (r) => r.abort());
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
  await p.goto(SIDE + sok); await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, lager); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const bilde = (p, n) => S && p.screenshot({ path: `${S}/h-${n}.png` }), modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus);
const apne = (p) => p.locator("#rs-baner button[data-i]:not(:disabled)").count();
const g = (kry, t = 60) => ({ st: [true, false, false], t, brukt: 60, kry }), MAANEN = { ned: g(3), fjell: g(3), sjakt: g(2), grotte: g(3) };
// Løser oppgaven på skjermen med fasiten fra motoren
async function los(p) {
  const deler = await p.evaluate(() => { const q = DRAAPE_SPILL.H.h.okt.oppg.find((x) => !x.ok); return OPPG.lag(q.id, q.fro).deler.map((d) => ({ sif: d.sif, svar: d.svar, enhet: d.enhet, alt: d.alternativer?.findIndex((a) => a.riktig) })); });
  for (const [j, d] of deler.entries()) {
    const li = p.locator(".opg-del").nth(j); if (d.alt !== undefined) { await li.locator(".opg-alt").nth(d.alt).click(); continue; }
    await li.locator(".opg-tall").fill(Number(d.svar).toExponential(d.sif - 1).replace(".", ",")); await li.locator(".opg-enhet").selectOption(d.enhet); await li.locator(".opg-svar button").click();
  }
}
await Promise.all([
  (async () => {   // introen: vises første gang, leder inn i det første brettet, og kan ses igjen
    const p = await maskin({ "fl-draape-intro": 0 }), tekst = () => p.textContent("#rs-intro-tekst"), scener = new Set(); sjekk(await modus(p) === "intro", "introen vises ikke første gang");
    for (let i = 0; i < 4; i++) { scener.add(await tekst()); await p.waitForTimeout(300); await p.keyboard.press("Space"); } sjekk(scener.size === 4, `introen viste ${scener.size} av 4 scener`);
    sjekk(await modus(p) === "klar" && (await p.evaluate(() => DRAAPE_SPILL.s.y)) === 120, "introen går ikke over i det første brettet"); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); sjekk(await modus(p) === "meny", "introen vises to ganger");
    await p.locator("#rs-ombord").click(); await p.locator('[data-rom="logg"]').click(); await p.locator("#rs-se-intro").click(); sjekk(await modus(p) === "intro", "introen kan ikke ses igjen"); await p.waitForTimeout(6500); sjekk(/meteoritt/.test(await tekst()), "introen går ikke av seg selv"); await p.locator("#rs-intro-hopp").click(); sjekk(await modus(p) === "meny", "introen kan ikke hoppes over");
    const q = await maskin({ "fl-draape-intro": 0 }, "?aapne=rom1"); sjekk(await modus(q) === "meny", "lærerlenken skal gå rett til menyen");
  })(),
  (async () => {   // en helt ny elev
    const p = await maskin(); sjekk(await apne(p) === 1, "en ny elev skal ha ett åpent brett"); sjekk(await p.locator(".rs-laas").count() === 5, "fem verdener skal være stengt"); await bilde(p, "ny");
    await p.locator('[data-verden="gruva"]').click(); sjekk(await modus(p) === "skole" && /Du trenger 4 stjerner/.test(await p.textContent("#rs-skole-om")), "det står ikke hva som mangler"); await bilde(p, "mangler"); await p.keyboard.press("Escape"); sjekk(await modus(p) === "meny", "Escape går ikke til menyen");
  })(),
  (async () => {   // tre økter åpner Romstasjonen
    const p = await maskin({ "fl-draape": MAANEN });
    for (let n = 1; n <= 3; n++) {
      await p.locator('[data-verden="rommet"]').click(); sjekk((await p.textContent("#rs-skole-tittel")).includes(`økt ${n} av 3`), `økt ${n}: feil tittel`); if (n === 1) await bilde(p, "okt");
      if (n === 1) {   // løsningsforslaget gir nye tall, og oppgaven teller ikke
        await p.locator('[data-g="losning"]').first().click(); sjekk(/nye tall/.test(await p.textContent("#rs-skole-knapper")), "løsningsforslaget får ingen følger"); await bilde(p, "losning"); await los(p);
        sjekk(await p.evaluate(() => !DRAAPE_SPILL.H.h.okt.oppg[0].ok), "oppgaven teller selv om løsningen er vist"); const fro = await p.evaluate(() => DRAAPE_SPILL.H.h.okt.oppg[0].fro);
        await p.locator("#rs-skole-knapper button").click(); sjekk(await p.evaluate((f) => DRAAPE_SPILL.H.h.okt.oppg[0].fro !== f, fro), "tallene er de samme");
      }
      for (let i = 0; i < 3; i++) {
        await los(p); const t = await p.textContent("#rs-skole-knapper"); sjekk(i < 2 ? /Neste oppgave/.test(t) : /Fullfør/.test(t), `økt ${n}, oppgave ${i + 1}: ${t}`);
        if (n === 1 && i === 0) { await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.locator('[data-verden="rommet"]').click(); sjekk(/1 av 3/.test(await p.textContent("#rs-steg")), "økta ble ikke husket"); continue; }
        await p.locator("#rs-skole-knapper button").click();
      }
      sjekk((n < 3 ? /ferdig/ : /er åpen/).test(await p.textContent("#rs-skole-tittel")), `økt ${n} ble ikke ferdig`); if (n === 3) await bilde(p, "aapnet");
      await p.locator("#rs-skole-knapper button").first().click(); sjekk(await p.locator("#rs-til-trening").isDisabled(), "det går an å ta en økt til samme dag");
      if (n < 3) { await p.locator('[data-verden="stormen"]').click(); sjekk(/i morgen/.test(await p.textContent("#rs-skole-om")), "en annen verden samme dag"); await p.locator("#rs-skole-meny").click(); }
      await p.evaluate(() => { const h = JSON.parse(localStorage.getItem("fl-draape-hangar")); h.dag = "2026-01-01"; localStorage.setItem("fl-draape-hangar", JSON.stringify(h)); }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL);
    }
    sjekk(await apne(p) === 6, `Månen, «Dyttet» og ett bonusbrett skal være åpne, ikke ${await apne(p)}`); await bilde(p, "meny-midt");
    await p.locator("#rs-til-trening").click(); sjekk(/Dagens trening/.test(await p.textContent("#rs-skole-tittel")) && await p.locator(".opg-del").count() > 0, "treningen virker ikke");
  })(),
  (async () => {   // hangaren og lagringskoden
    const p = await maskin({ "fl-draape": MAANEN }); await p.locator("#rs-til-hangar").click(); sjekk(await modus(p) === "hangar", "hangaren åpnes ikke"); await p.waitForTimeout(300); await bilde(p, "hangar");
    const valg = (g, v) => p.locator(`#rs-varer [data-g="${g}"][data-v="${v}"]`);
    await valg("skrog", "gull").click(); sjekk(/mangler 3/.test(await p.textContent("#rs-kjop")) && await p.evaluate(() => DRAAPE_SPILL.T.utseende.skrog.id === "gull"), "det dyre skroget kan ikke prøves, eller prisen mangler"); await p.waitForTimeout(200); await bilde(p, "gull");
    await valg("pilot", "katt").click(); sjekk(await p.evaluate(() => DRAAPE_SPILL.T.utseende.skrog.id === "hvit"), "skroget som ikke er kjøpt, blir værende på"); await p.locator("#rs-kjop-knapp").click(); await valg("skrog", "blaa").click(); await p.locator("#rs-kjop-knapp").click();
    sjekk(/◆ 3 /.test(await p.textContent("#rs-saldo")), "saldoen etter to kjøp er feil: " + await p.textContent("#rs-saldo")); await p.waitForTimeout(200); await bilde(p, "katt");
    await p.locator("#rs-hangar-meny").click(); sjekk(await modus(p) === "skip", "hangaren går ikke ut i skipet"); await p.waitForTimeout(200); await bilde(p, "skip"); sjekk(await p.locator('[data-rom="krana"]').isDisabled(), "krana skal være stengt");
    await p.locator('[data-rom="motor"]').click(); sjekk(await p.locator("#rs-deler li").count() === 5 && await p.locator("#rs-deler .paa").count() === 0, "delene i loggboka er feil"); await p.keyboard.press("Escape"); await p.locator('[data-rom="logg"]').click(); await p.locator("#rs-logg summary").click(); await bilde(p, "logg"); const kode = await p.inputValue("#rs-kode");
    await p.keyboard.press("Escape"); sjekk(await modus(p) === "skip", "Escape går ikke ut av loggboka"); await p.locator('[data-rom="lab"]').click(); sjekk(await modus(p) === "skole", "laboratoriet starter ikke treningen"); await p.locator("#rs-skole-meny").click(); await p.locator("#rs-ombord").click(); await p.locator('[data-rom="broa"]').click(); sjekk(await modus(p) === "meny", "broa går ikke til kartet");
    // På den andre maskinen er det bare ett brett som er klart
    const q = await maskin({ "fl-draape": { ned: g(0, 30) } }); await q.locator("#rs-ombord").click(); await q.locator('[data-rom="logg"]').click(); await q.locator("#rs-logg summary").click();
    await q.fill("#rs-kode-inn", kode.slice(0, -3)); await q.locator("#rs-kode-skjema button").click(); sjekk(/ikke fullstendig/.test(await q.textContent("#rs-kode-svar")), "en halv kode godtas");
    await q.fill("#rs-kode-inn", kode); await q.locator("#rs-kode-skjema button").click(); await q.reload(); await q.waitForFunction(() => window.DRAAPE_SPILL);
    const r = await q.evaluate(() => ({ b: JSON.parse(localStorage.getItem("fl-draape")), u: DRAAPE_SPILL.T.utseende })); sjekk(r.b.ned.t === 30 && r.b.ned.kry === 3 && r.b.grotte && r.u.pilot.id === "katt" && r.u.skrog.id === "blaa", "framgangen kom ikke med til den andre maskinen");
    await q.locator('#rs-baner button[data-i="0"]').click(); await q.keyboard.down("ArrowUp"); await q.waitForTimeout(500); await bilde(q, "fly"); await q.keyboard.up("ArrowUp"); sjekk(await modus(q) === "kjorer", "et brett uten spor fra forrige forsøk virker ikke");
  })(),
  (async () => {   // lenken fra læreren, og den største menyen på en vanlig PC-skjerm
    const p = await maskin({}, "?aapne=rom1"); sjekk(await apne(p) === 2 && /Læreren har åpnet Dyttet/.test(await p.textContent("#rs-status")), "lærerlenken til ett brett virker ikke");
    const q = await maskin({}, "?aapne=alt"); sjekk(await apne(q) === await q.evaluate(() => DRAAPE.BANER.length), "?aapne=alt åpner ikke alt"); await bilde(q, "alt"); const o = await q.evaluate(() => { const m = document.getElementById("rs-meny"); return [m.scrollWidth - m.clientWidth, m.scrollHeight - m.clientHeight]; });
    sjekk(o[0] <= 0 && o[1] <= 0, `kartet er ${o} px større enn skjermen`);
    // Kartet passer på PC-skjermer og projektorer, og navn og knapper ligger ikke oppå hverandre. På små skjermer rulles det.
    for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720], [1280, 800], [1024, 768]]) {
      await q.setViewportSize({ width: w, height: h }); await q.waitForTimeout(250); await bilde(q, `alt-${w}x${h}`);
      const feil = await q.evaluate(() => { const E = [...document.querySelectorAll("#rs-baner .rs-node button, #rs-baner .rs-node .rs-st, #rs-baner .rs-navn, #rs-topp h1, .rs-status, .rs-bunn > *")].map((e) => [e, e.getBoundingClientRect()]), ut = [], m = document.getElementById("rs-meny"); if (m.scrollWidth > m.clientWidth || m.scrollHeight > m.clientHeight) ut.push("må rulles");
        for (let i = 0; i < E.length; i++) { const [a, r] = E[i]; if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) ut.push("utenfor: " + a.textContent.slice(0, 20)); for (let j = i + 1; j < E.length; j++) { const [b, s] = E[j]; if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 2 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 2) ut.push(`${a.textContent.slice(0, 14)} × ${b.textContent.slice(0, 14)}`); } } return ut; });
      sjekk(!feil.length, `kartet på ${w} × ${h}: ${feil.slice(0, 6).join("; ")}`);
    }
    await q.setViewportSize({ width: 390, height: 844 }); await q.waitForTimeout(250); await bilde(q, "mobil"); await q.locator('#rs-baner button[data-i="13"]').click(); await q.waitForTimeout(200); sjekk(await modus(q) === "klar" && (await q.textContent("#rs-hud-bane")) === "Stevnemøtet", "kartet kan ikke rulles til et brett på mobil");
  })(),
  (async () => {   // alt er klart: Nordlys er reparert
    const p = await maskin({ "fl-draape": Object.fromEntries("ned fjell sjakt grotte gruve1 gruve2 storm1 storm2 rom1 rom2 magnet1 magnet2 bane1 bane2".split(" ").map((x) => [x, g(3)])) }); await p.waitForTimeout(300); await bilde(p, "ferdig-kart");
    await p.locator("#rs-ombord").click(); sjekk(/5 av 5/.test(await p.textContent('[data-rom="motor"]')) && /8 av 8/.test(await p.textContent('[data-rom="logg"]')), "skipet er ikke reparert når alt er klart"); await p.waitForTimeout(200); await bilde(p, "ferdig-skip");
  })(),
  (async () => {   // en ny side i loggboka når den siste landingen på Månen er gjort
    const p = await maskin({ "fl-draape": { fjell: g(0), sjakt: g(0), grotte: g(0) } }); await p.locator('#rs-baner button[data-i="0"]').click(); await p.keyboard.press("Space"); await p.fill("#rs-verdi", "88,5"); await p.locator("#rs-skjema button").click();
    await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 30000 }); sjekk(/Ny side i loggboka: Månen/.test(await p.textContent("#rs-slutt")), "loggboka kommer ikke etter siste landing: " + (await p.textContent("#rs-slutt")).slice(0, 120)); await bilde(p, "ny-logg");
  })(),
]);
await b.close(); slutt("draape-hangar-nettleser");
