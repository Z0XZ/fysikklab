// Siste dråpe i Chrome: en ny elev løser økter og åpner en verden, handler i hangaren og flytter framgangen til en annen maskin.
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, SIDE = `${ADR}/spill/siste-draape`;
async function maskin(inn = {}, sok = "", viewport = { width: 1366, height: 768 }, film = true) {
  const lager = { "fl-draape-intro": 1, "fl-draape-laer": 1, "fl-draape-sett": Object.fromEntries("storm1 storm2 magnet1 magnet2 ekstra2 uke".split(" ").map((x) => [x, 1])), "fl-draape-hjem": 1, ...inn }, ctx = await b.newContext({ viewport }); await rute(ctx); await ctx.route("https://**", (r) => r.abort()); if (!film) await ctx.route("**/film/*.mp4", (r) => r.fulfill({ status: 404, body: "" }));
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
  await p.addInitScript(() => addEventListener("DOMContentLoaded", () => { if (window.DRAAPE_LAGER ) DRAAPE_LAGER.testfase = false; })); await p.goto(SIDE + sok); await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, lager); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); return p;
}
const bilde = (p, n) => S && p.screenshot({ path: `${S}/h-${n}.png` }), modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus);
const apne = (p) => p.locator("#rs-baner button[data-i]:not(:disabled)").count();
const g = (kry, t = 60) => ({ st: [true, false, false], t, brukt: 60, kry }), MAANEN = { ned: g(3), fjell: g(3), sjakt: g(2), grotte: g(3) };
const merk = (p, id) => p.evaluate(([id, g]) => { const b = JSON.parse(localStorage.getItem("fl-draape")); b[id] = g; localStorage.setItem("fl-draape", JSON.stringify(b)); }, [id, g(0)]);
const start = (p, v) => p.locator(`.rs-klode[data-verden="${v}"], .rs-klode[data-okt="${v}"]`).click();   // neste økt i verdenen
// Løser oppgaven på skjermen med fasiten fra motoren
async function los(p) {
  const deler = await p.evaluate(() => { const q = DRAAPE_SPILL.H.h.okt.oppg.find((x) => !x.ok); return OPPG.lag(q.id, q.fro).deler.map((d) => ({ sif: d.sif, svar: d.svar, enhet: d.enhet, alt: d.alternativer?.findIndex((a) => a.riktig) })); });
  for (const [j, d] of deler.entries()) {
    const li = p.locator(".opg-del").nth(j); if (d.alt !== undefined) { await li.locator(".opg-alt").nth(d.alt).click(); continue; }
    await li.locator(".opg-tall").fill(Number(d.svar).toExponential(d.sif - 1).replace(".", ",")); await li.locator(".opg-enhet").selectOption(d.enhet); await li.locator(".opg-svar button").click();
  }
}
await Promise.all([
  (async () => {   // introfilmen: vises første gang, kan hoppes over til siste scene, som leder inn i det første brettet
    const p = await maskin({ "fl-draape-intro": 0 }), film = () => p.locator("#rs-film").isVisible(); sjekk(await modus(p) === "intro" && await film(), "introfilmen vises ikke første gang");
    await p.keyboard.press("ArrowRight"); sjekk(!await film() && await p.locator("#rs-intro-tittel").isVisible(), "introfilmen kan ikke hoppes over"); await p.keyboard.press("Space"); sjekk(await modus(p) === "klar", "introfilmen leder ikke inn i det første brettet");
  })(),
  (async () => {   // reserven når filmen ikke kommer fram: scenene vises første gang, leder inn i det første brettet, og kan ses igjen
    const p = await maskin({ "fl-draape-intro": 0 }, "", undefined, false), utenFilm = () => p.waitForFunction(() => document.querySelector("#rs-film").hidden); await p.locator("#rs-film-spill").click(); await utenFilm(); const tekst = () => p.textContent("#rs-intro-tekst"), scener = new Set(); sjekk(await modus(p) === "intro", "introen vises ikke første gang");
    for (let i = 0; i < 4; i++) { scener.add(await tekst()); await p.waitForTimeout(300); await p.keyboard.press("Space"); } sjekk(scener.size === 4, `introen viste ${scener.size} av 4 scener`);
    sjekk(await modus(p) === "klar" && (await p.evaluate(() => DRAAPE_SPILL.s.y)) === 120, "introen går ikke over i det første brettet"); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); sjekk(await modus(p) === "meny", "introen vises to ganger");
    await p.locator("#rs-ombord").click(); await p.locator('[data-rom="logg"]').click(); await p.locator("#rs-se-intro").click(); sjekk(await modus(p) === "intro", "introen kan ikke ses igjen"); await utenFilm(); await p.waitForTimeout(6500); sjekk(/meteoritt/.test(await tekst()), "introen går ikke av seg selv"); await p.locator("#rs-intro-hopp").click(); sjekk(await modus(p) === "meny", "introen kan ikke hoppes over");
    const q = await maskin({ "fl-draape-intro": 0 }, "?aapne=rom1"); sjekk(await modus(q) === "meny", "lærerlenken skal gå rett til menyen");
  })(),
  (async () => {   // en helt ny elev
    const p = await maskin(); sjekk(await apne(p) === 1, "en ny elev skal ha ett åpent brett"); sjekk(await p.locator(".rs-laas").count() === 5, "fem verdener skal være stengt"); await bilde(p, "ny");
    await p.locator('[data-verden="gruva"]').click(); sjekk(await modus(p) === "skole" && /Du trenger 4 stjerner/.test(await p.textContent("#rs-skole-om")), "det står ikke hva som mangler"); await bilde(p, "mangler"); await p.keyboard.press("Escape"); sjekk(await modus(p) === "meny", "Escape går ikke til menyen");
  })(),
  (async () => {   // økt, brett, økt, brett, økt, kran i Romstasjonen
    const p = await maskin({ "fl-draape": MAANEN });
    for (let n = 1; n <= 3; n++) {
      await start(p, "rommet"); sjekk((await p.textContent("#rs-skole-tittel")).includes(`økt ${n} av 3`), `økt ${n}: feil tittel`); if (n === 1) await bilde(p, "okt");
      if (n === 1) {   // løsningsforslaget gir nye tall, og oppgaven teller ikke
        await p.locator('[data-g="losning"]').first().click(); sjekk(/nye tall/.test(await p.textContent("#rs-skole-knapper")), "løsningsforslaget får ingen følger"); await bilde(p, "losning"); await los(p);
        sjekk(await p.evaluate(() => !DRAAPE_SPILL.H.h.okt.oppg[0].ok), "oppgaven teller selv om løsningen er vist"); const fro = await p.evaluate(() => DRAAPE_SPILL.H.h.okt.oppg[0].fro);
        await p.locator("#rs-skole-knapper button").click(); sjekk(await p.evaluate((f) => DRAAPE_SPILL.H.h.okt.oppg[0].fro !== f, fro), "tallene er de samme");
      }
      for (let i = 0; i < 3; i++) {
        await los(p); const t = await p.textContent("#rs-skole-knapper"); sjekk(i < 2 ? /Neste oppgave/.test(t) : /Fullfør/.test(t), `økt ${n}, oppgave ${i + 1}: ${t}`);
        if (n === 1 && i === 0) { await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await start(p, "rommet"); sjekk(/1 av 3/.test(await p.textContent("#rs-steg")), "økta ble ikke husket"); continue; }
        await p.locator("#rs-skole-knapper button").click();
      }
      sjekk((n < 2 ? /«Romstasjonen» er åpen/ : n < 3 ? /Kollisjonskurs.*er åpent/ : /krana er åpent/).test(await p.textContent("#rs-skole-tittel")), `økt ${n} ble ikke ferdig`); if (n === 3) await bilde(p, "aapnet");
      await p.locator("#rs-skole-knapper button").first().click(); sjekk(await p.locator("#rs-til-trening").isDisabled(), "det går an å ta en økt til samme dag");
      if (n < 3) { await p.locator('[data-verden="stormen"]').click(); sjekk(/i morgen/.test(await p.textContent("#rs-skole-om")), "en annen verden samme dag"); await p.locator("#rs-skole-meny").click(); }
      await p.evaluate(() => { const h = JSON.parse(localStorage.getItem("fl-draape-hangar")); h.dag = "2026-01-01"; localStorage.setItem("fl-draape-hangar", JSON.stringify(h)); }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL);
      if (n === 3) break; const id = `rom${n}`; sjekk(await p.evaluate((id) => !DRAAPE_SPILL.H.regler.stengt(DRAAPE.BANER.find((b) => b.id === id)), id) && await p.locator('.rs-klode[data-okt="rommet"]').count() === 0, `økt ${n} åpner ikke ${id}, eller neste økt venter ikke på brettet`);
      await merk(p, id); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); sjekk((await p.textContent('.rs-klode[data-okt="rommet"]')).includes(n < 2 ? "Økt 2 åpner «Kollisjonskurs»" : "Økt 3 åpner løftet i krana"), `kartet sier ikke hva økt ${n + 1} åpner`); if (n < 2) { sjekk(await p.locator('.rs-node [data-okt="rommet"]').count() === 1, "det stengte brettet leder ikke til økta"); await bilde(p, "okt2-kart"); }
    }
    sjekk(await p.evaluate(() => !DRAAPE_SPILL.H.regler.kranStengt(DRAAPE_LAGER.KRAN[3])), "krana er stengt etter tre økter");
    sjekk(await apne(p) === 7, `Månen, Romstasjonen og ett bonusbrett skal være åpne, ikke ${await apne(p)}`); await bilde(p, "meny-midt");
    await p.locator("#rs-til-trening").click(); sjekk(/Dagens trening/.test(await p.textContent("#rs-skole-tittel")) && await p.locator(".opg-del").count() > 0, "treningen virker ikke");
  })(),
  (async () => {   // hangaren og lagringskoden
    const p = await maskin({ "fl-draape": MAANEN }); await p.locator("#rs-til-hangar").click(); sjekk(await modus(p) === "hangar", "hangaren åpnes ikke"); await p.waitForTimeout(300); await bilde(p, "hangar");
    const valg = (g, v) => p.locator(`#rs-varer [data-g="${g}"][data-v="${v}"]`);
    await valg("skrog", "gull").click(); sjekk(/mangler 3/.test(await p.textContent("#rs-kjop")) && await p.evaluate(() => DRAAPE_SPILL.T.utseende.skrog.id === "gull"), "det dyre skroget kan ikke prøves, eller prisen mangler"); await p.waitForTimeout(200); await bilde(p, "gull");
    await valg("pilot", "katt").click(); sjekk(await p.evaluate(() => DRAAPE_SPILL.T.utseende.skrog.id === "hvit"), "skroget som ikke er kjøpt, blir værende på"); await p.locator("#rs-kjop-knapp").click(); await valg("skrog", "blaa").click(); await p.locator("#rs-kjop-knapp").click();
    sjekk(/◆ 3 /.test(await p.textContent("#rs-saldo")), "saldoen etter to kjøp er feil: " + await p.textContent("#rs-saldo")); await p.waitForTimeout(200); await bilde(p, "katt");
    await p.locator("#rs-hangar-meny").click(); sjekk(await modus(p) === "skip", "hangaren går ikke ut i skipet"); await p.waitForTimeout(200); await bilde(p, "skip"); sjekk(await p.locator('[data-rom="krana"]').isEnabled(), "krana skal være åpen");
    await p.locator('[data-rom="motor"]').click(); sjekk(await p.locator("#rs-deler li").count() === 3 && await p.locator("#rs-deler2 li").count() === 2 && await p.locator(".rs-deler .paa").count() === 0, "delene i loggboka er feil"); await p.keyboard.press("Escape"); await p.locator('[data-rom="logg"]').click(); await p.locator("#rs-logg summary").click(); await bilde(p, "logg"); const kode = await p.inputValue("#rs-kode");
    await p.keyboard.press("Escape"); sjekk(await modus(p) === "skip", "Escape går ikke ut av loggboka"); await p.locator('[data-rom="lab"]').click(); sjekk(await modus(p) === "skole", "laboratoriet starter ikke treningen"); await p.locator("#rs-skole-meny").click(); await p.locator("#rs-ombord").click(); await p.locator('[data-rom="broa"]').click(); sjekk(await modus(p) === "meny", "broa går ikke til kartet");
    // På den andre maskinen er det bare ett brett som er klart
    const q = await maskin({ "fl-draape": { ned: g(0, 30) } }); await q.locator("#rs-ombord").click(); await q.locator('[data-rom="logg"]').click(); await q.locator("#rs-logg summary").click();
    await q.fill("#rs-kode-inn", kode.slice(0, -3)); await q.locator("#rs-kode-skjema button").click(); sjekk(/ikke fullstendig/.test(await q.textContent("#rs-kode-svar")), "en halv kode godtas");
    await q.fill("#rs-kode-inn", kode); await q.locator("#rs-kode-skjema button").click(); await q.reload(); await q.waitForFunction(() => window.DRAAPE_SPILL);
    const r = await q.evaluate(() => ({ b: JSON.parse(localStorage.getItem("fl-draape")), u: DRAAPE_SPILL.T.utseende })); sjekk(r.b.ned.t === 30 && r.b.ned.kry === 3 && r.b.grotte && r.u.pilot.id === "katt" && r.u.skrog.id === "blaa", "framgangen kom ikke med til den andre maskinen");
    await q.locator('#rs-baner button[data-i="0"]').click(); await q.keyboard.down("ArrowUp"); await q.waitForTimeout(500); await bilde(q, "fly"); await q.keyboard.up("ArrowUp"); sjekk(await modus(q) === "kjorer", "et brett uten spor fra forrige forsøk virker ikke");
  })(),
  (async () => {   // utstyret: kjøpes i hangaren, og panelet sier hva som mangler. Første gang åpnes panelet av seg selv.
    const p = await maskin({ "fl-draape": { ...MAANEN, storm1: g(0) }, "fl-draape-hangar": { okter: { stormen: 1 }, trening: 0 }, "fl-draape-sett": {} }), b = () => p.locator('#rs-baner button[data-i="6"]').click();
    await b(); sjekk(await modus(p) === "klar" && /ikke fallskjerm ennå/.test(await p.textContent("#rs-beskjed")), "spillet sier ikke at fallskjermen mangler"); await p.keyboard.press("f"); await p.fill("#rs-verdi", "100"); await p.locator("#rs-kjor").click(); sjekk(/ikke fallskjerm ennå/.test(await p.textContent("#rs-leses")) && await modus(p) === "pause", "fallskjermen virker uten å være kjøpt"); await p.waitForTimeout(200); await bilde(p, "uten-skjerm"); await p.keyboard.press("Escape"); await bilde(p, "uten-klar"); await p.keyboard.press("f");
    await p.locator("#rs-kjop-utstyr").click(); await p.locator('[data-g="utstyr"][data-v="skjerm"]').click(); sjekk(/Stormplaneten/.test(await p.textContent("#rs-kjop")), "det står ikke hva fallskjermen er til"); await p.waitForTimeout(300); await bilde(p, "utstyr"); await p.locator("#rs-kjop-knapp").click(); sjekk(/✓/.test(await p.textContent('[data-v="skjerm"]')) && /◆ 5 /.test(await p.textContent("#rs-saldo")), "fallskjermen ble ikke kjøpt"); await bilde(p, "utstyr-kjopt");
    await p.locator("#rs-hangar-meny").click(); await p.locator('[data-rom="broa"]').click(); await b(); await p.keyboard.press("f"); await p.fill("#rs-verdi", "100"); await p.locator("#rs-kjor").click(); sjekk(await p.evaluate(() => DRAAPE_SPILL.s.program?.type === "skjerm"), "den kjøpte fallskjermen virker ikke");
    const q = await maskin({ "fl-draape-sett": {} }, "?aapne=alt"); for (const i of [6, 10, 15]) { await q.locator(`#rs-baner button[data-i="${i}"]`).click(); sjekk(await modus(q) === "pause" && /kommer hit igjen med F/.test(await q.textContent("#rs-nytt")), `brett ${i + 1}: panelet åpnes ikke første gang`); if (i !== 6) { await q.waitForTimeout(300); await bilde(q, "nytt" + i); } const o = await q.evaluate(() => { const e = document.getElementById("rs-regn"); return e.scrollHeight - e.clientHeight; }); sjekk(o <= 0, `brett ${i + 1}: panelet er ${o} px for høyt`); await q.locator("#rs-fortsett").click(); sjekk(await modus(q) === "klar", "panelet lukkes ikke til start"); await q.keyboard.press("m"); await q.locator(`#rs-baner button[data-i="${i}"]`).click(); sjekk(await modus(q) === "klar", "panelet åpnes av seg selv to ganger"); await q.keyboard.press("m"); }
  })(),
  (async () => {   // opplæringen på det første brettet: hvert steg må gjøres, og den vises bare til den er tatt
    const p = await maskin({ "fl-draape-laer": 0 }), steg = () => p.evaluate(() => DRAAPE_SPILL.LA.steg), forst = () => p.locator('#rs-baner button[data-i="0"]').click(); await forst(); await p.waitForTimeout(900); sjekk(await steg() === "maal" && /stjerner.*krystaller/.test(await p.textContent("#rs-laer")), "målet vises ikke først"); await bilde(p, "laer1");
    await p.keyboard.press("ArrowUp"); sjekk(await steg() === "maal" && await modus(p) === "laer", "målet kan hoppes over med pil opp"); await p.keyboard.press("Enter"); sjekk(await steg() === "gass" && await modus(p) === "klar", "Enter går ikke videre"); await p.waitForTimeout(300); await bilde(p, "laer2");
    await p.keyboard.down("ArrowUp"); await p.waitForFunction(() => DRAAPE_SPILL.LA.steg === "fart"); await p.keyboard.up("ArrowUp"); const t = await p.evaluate(() => DRAAPE_SPILL.s.t); await p.waitForTimeout(500); await bilde(p, "laer3"); sjekk(await p.evaluate(() => DRAAPE_SPILL.s.t) === t && /høyst 3/.test(await p.textContent(".rs-maal")), "tida går mens eleven leser, eller grensen vises ikke");
    await p.locator('#rs-laer [data-svar="2"]').click(); sjekk(await steg() === "fart" && /høyst/.test(await p.textContent("#rs-laer .rs-leses")), "feil svar går videre"); await p.locator('#rs-laer [data-svar="0"]').click(); sjekk(await steg() === "regn" && await p.evaluate(() => DRAAPE_SPILL.s.t) === 0, "riktig svar går ikke til regningen"); await p.keyboard.press("ArrowUp"); sjekk(await modus(p) === "klar", "regnepanelet kan hoppes over"); await p.waitForTimeout(600); await bilde(p, "laer4");
    await p.locator("#rs-regn-knapp").click(); sjekk(await steg() === "tall" && await modus(p) === "pause", "knappen åpner ikke panelet"); await p.waitForTimeout(400); await bilde(p, "laer5"); sjekk(await p.evaluate(() => document.getElementById("rs-laer").getBoundingClientRect().right <= document.getElementById("rs-regn").getBoundingClientRect().left), "boksen ligger oppå panelet"); await p.keyboard.press("f"); sjekk(await steg() === "regn", "å lukke panelet hopper over regningen"); await p.keyboard.press("f"); await p.fill("#rs-verdi", "100"); await p.keyboard.press("Enter"); sjekk(await steg() === "" && await modus(p) === "kjorer", "opplæringen blir ikke ferdig");
    await p.keyboard.press("m"); await forst(); sjekk(await modus(p) === "klar" && await steg() === "", "opplæringen vises to ganger"); await p.keyboard.press("m"); await p.locator(".rs-om summary").click(); await bilde(p, "slik"); await p.locator("#rs-laer-igjen").click(); sjekk(await steg() === "maal", "opplæringen kan ikke tas på nytt"); await p.locator("#rs-laer [data-hopp]").click(); sjekk(await modus(p) === "klar" && await steg() === "", "opplæringen kan ikke hoppes over");
    for (const [w, h] of [[1024, 768], [390, 844]]) { await p.setViewportSize({ width: w, height: h }); await p.keyboard.press("m"); await p.evaluate(() => document.getElementById("rs-laer-igjen").click()); await p.keyboard.press("Enter"); await p.waitForTimeout(300); await bilde(p, "laer-" + w); }
  })(),
  (async () => {   // resultatkortet: beste antall krystaller, hva som mangler, og gullringen på kartet
    const p = await maskin({ "fl-draape": { ned: { ...g(3), st: [true, true, false] }, fjell: { st: [true, true, true], t: 12, brukt: 11, kry: 3 }, "ny-fjell": g(0) } }); await p.waitForTimeout(300); sjekk(await p.locator(".rs-node.gull").count() === 1 && /◆ 6.*51/.test(await p.textContent("#rs-status")), "gullringen eller summen mangler på kartet"); await bilde(p, "gull-kart"); await p.locator('#rs-baner button[data-i="0"]').click(); await p.keyboard.press("f"); await p.fill("#rs-verdi", "88,5"); await p.locator("#rs-kjor").click(); await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 30000 }); const t = await p.textContent("#rs-slutt"); sjekk(/0 av 3.*best: 3/.test(t) && /Til gullringen mangler du|Gullring!/.test(t), "kortet viser ikke beste antall krystaller: " + t.slice(0, 200)); await p.waitForTimeout(900); await bilde(p, "kort");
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
    await p.locator("#rs-ombord").click(); sjekk(/finne Sørlys/.test(await p.textContent('[data-rom="motor"]')) && /9 av 9/.test(await p.textContent('[data-rom="logg"]')), "skipet er ikke reparert når alt er klart"); await p.waitForTimeout(200); await bilde(p, "ferdig-skip");
    for (const [w, h] of [[1920, 1080], [1366, 768], [1280, 720], [1024, 768]]) {   // teksten på broa ligger inne i vinduet, ikke oppå skroget
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(200); await bilde(p, `broa-${w}`);
      const luft = await p.evaluate(() => { const f = document.getElementById("rs-rom").getBoundingClientRect(), k = f.width / 1366, r = document.querySelector('[data-rom="broa"] small').getBoundingClientRect(), x = (r.right - f.left) / k, y = (r.bottom - f.top) / k; let kant = 0; for (let t = 0; t <= 1; t += 0.001) { const u = 1 - t; if (u * u * 382 + 2 * u * t * 565 + t * t * 580 >= y) { kant = u * u * 1282 + 2 * u * t * 1180 + t * t * 962; break; } } return Math.round(kant - x); });
      sjekk(luft >= 8, `teksten på broa er ${luft} fra skroget på ${w} × ${h}`); if (S) console.log(w, luft);
    }
  })(),
  (async () => {   // Fysikk 1 er klart: den siste landingen gir en egen slutt med film, og den vises bare én gang av seg selv
    const f1 = Object.fromEntries("fjell sjakt grotte gruve1 gruve2 storm1 storm2 rom1 rom2".split(" ").map((x) => [x, g(0)])), p = await maskin({ "fl-draape": f1, "fl-draape-hjem": 0 }); sjekk(await modus(p) === "meny", "filmen kommer for tidlig");
    await p.locator('#rs-baner button[data-i="0"]').click(); await p.keyboard.press("Space"); await p.fill("#rs-verdi", "88,5"); await p.locator("#rs-skjema button").click(); await p.waitForSelector("#rs-se-slutt", { timeout: 30000 }); await p.waitForTimeout(400); await bilde(p, "f1-slutt"); await p.locator("#rs-se-slutt").click(); sjekk(await modus(p) === "intro", "avslutningen starter ikke");
    for (const [n, t] of [[1, 3000], [2, 4500], [3, 3500]]) { await p.waitForTimeout(t); await bilde(p, "hjem" + n); if (n < 3) await p.keyboard.press("Space"); } sjekk(/Sørlys/.test(await p.textContent("#rs-intro-tekst")) && /flyr/.test(await p.textContent("#rs-intro-tittel")), "feil siste scene"); await p.keyboard.press("Space"); sjekk(await modus(p) === "meny", "avslutningen går ikke til kartet"); await p.waitForTimeout(200); await bilde(p, "f1-kart");
    await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); sjekk(await modus(p) === "meny", "avslutningen vises to ganger"); await p.locator("#rs-ombord").click(); sjekk(/kan fly/.test(await p.textContent('[data-rom="motor"]')), "motorrommet vet ikke at skipet flyr"); await p.locator('[data-rom="logg"]').click(); await bilde(p, "f1-logg"); await p.locator("#rs-se-hjem").click(); sjekk(await modus(p) === "intro", "avslutningen kan ikke ses igjen"); await p.locator("#rs-intro-hopp").click();
    const q = await maskin({ "fl-draape": { ...f1, ned: g(0) }, "fl-draape-hjem": 0 }); sjekk(await modus(q) === "intro", "den som alt er ferdig, får ikke se avslutningen"); await q.keyboard.press("Escape"); sjekk(await modus(q) === "meny", "Escape går ikke ut av avslutningen");
  })(),
  (async () => {   // testfasen: flere økter samme dag
    const p = await maskin({ "fl-draape": MAANEN }); await p.evaluate(() => { DRAAPE_LAGER.testfase = true; }); for (let n = 1; n <= 2; n++) { await start(p, "gruva"); for (let i = 0; i < 3; i++) { await los(p); await p.locator("#rs-skole-knapper button").click(); } if (n === 1) { sjekk(/Fly «Ned i gruva»/.test(await p.textContent("#rs-skole-knapper")), "økta leder ikke til brettet"); await merk(p, "gruve1"); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.evaluate(() => { DRAAPE_LAGER.testfase = true; DRAAPE_SPILL.K.visKart(); }); } else await p.locator("#rs-skole-knapper button").first().click(); } sjekk(await p.evaluate(() => DRAAPE_SPILL.H.regler.stengt(DRAAPE.BANER[5]) === ""), "to økter samme dag åpner ikke «Hent lasta» i testfasen");
    await p.locator("#rs-til-trening").click(); for (let i = 0; i < 3; i++) { await los(p); await p.locator("#rs-skole-knapper button").click(); } sjekk(/I morgen/.test(await p.textContent("#rs-skole-om")), "treningen sier ikke at den kan tas igjen i morgen"); await p.locator("#rs-skole-knapper button").first().click(); sjekk(await p.locator("#rs-til-trening").isDisabled() && /Dagens trening er gjort/.test(await p.textContent("#rs-til-trening")) && !/i morgen/.test(await p.textContent("#rs-baner")), "treningen kan tas to ganger, eller den stenger øktene");
  })(),
  (async () => {   // en ny side i loggboka når den siste landingen på Månen er gjort
    const p = await maskin({ "fl-draape": { fjell: g(0), sjakt: g(0), grotte: g(0) } }); await p.locator('#rs-baner button[data-i="0"]').click(); await p.keyboard.press("Space"); await p.fill("#rs-verdi", "88,5"); await p.locator("#rs-skjema button").click();
    await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 30000 }); sjekk(/Ny side i loggboka: Månen/.test(await p.textContent("#rs-slutt")), "loggboka kommer ikke etter siste landing: " + (await p.textContent("#rs-slutt")).slice(0, 120)); await bilde(p, "ny-logg");
  })(),
]);
await b.close(); slutt("draape-hangar-nettleser");
