// Tidsmaskinen (sim/tidsmaskinen) i Chrome: tastene, lenkene, alle de korte stoppene, og hvert store stopp spilt gjennom til regneoppgaven.
//   node tidsmaskinen-nettleser.mjs              alt
//   node tidsmaskinen-nettleser.mjs maskin 1638  bare førerplassen og stoppet 1638
//   BILDER=mappe node …                          lagrer skjermbilder underveis
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";

const bare = process.argv.slice(2), med = (n) => !bare.length || bare.includes(n), SKJERM = { pc: [1366, 650], stor: [1920, 940] };
const b = await nettleser(), jobber = [];
async function side(navn, [w, h], hash = "", valg = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, ...valg }); await rute(c); const p = await c.newPage(); p.navn = navn; p.setDefaultTimeout(9000);
  p.on("pageerror", (e) => sjekk(false, `${navn}: JavaScript-feil: ${e.message}`)); p.on("response", (r) => { if (r.status() === 404) sjekk(false, `${navn}: mangler ${r.url()}`); });
  await p.goto(`${ADR}/sim/tidsmaskinen${hash}`); await p.waitForTimeout(400); return p;
}
const bilde = (p, n) => (process.env.BILDER ? p.screenshot({ path: `${process.env.BILDER}/${p.navn}-${n}.png` }) : null);
// Ingenting skal stikke ut av skjermen, og knapper skal ikke ligge oppå hverandre
async function plass(p, hvor) {
  const m = await p.evaluate(() => {
    const ut = [], B = innerWidth, H = innerHeight, vis = [...document.querySelectorAll(".tm button, .tm input, .tm h2, .tm canvas, .tm p, .tm td")].filter((e) => e.offsetParent !== null && e.getClientRects().length);
    const rull = (e) => { for (let q = e; q && q.id !== "tm"; q = q.parentElement) if (/auto|scroll/.test(getComputedStyle(q).overflowY)) return true; return false; };
    for (const e of vis) { const r = e.getBoundingClientRect(); if (r.width && !e.matches(".tm-ved") && (r.left < -1 || r.right > B + 1 || (!rull(e) && (r.top < -1 || r.bottom > H + 1)))) ut.push(`${e.tagName}#${e.id || e.textContent.trim().slice(0, 24)} stikker ut (${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)})`); }
    const kn = vis.filter((e) => e.tagName === "BUTTON" && !e.classList.contains("tm-ved"));
    for (let i = 0; i < kn.length; i++) for (let j = i + 1; j < kn.length; j++) { const a = kn[i].getBoundingClientRect(), c = kn[j].getBoundingClientRect(); if (kn[i].contains(kn[j]) || kn[j].contains(kn[i]) || rull(kn[i]) || rull(kn[j])) continue; if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 2 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 2) ut.push(`knappene «${kn[i].textContent.trim()}» og «${kn[j].textContent.trim()}» overlapper`); }
    for (const e of document.querySelectorAll(".tm-valg, .tm-tabell, .tm-bok, .tm-intro, .tm-kort-stopp, .tm-ftabell")) if (e.offsetParent !== null && e.scrollHeight > e.clientHeight + 2) ut.push(`${e.className} må rulles (${e.scrollHeight} > ${e.clientHeight})`);
    return ut;
  });
  for (const x of m) sjekk(false, `${p.navn}, ${hvor}: ${x}`);
}
const tekst = (p, s) => p.locator(s).innerText();

// ---------- Førerplassen ----------
if (med("maskin")) jobber.push(async () => {
  const p = await side("maskin", SKJERM.pc); await p.click("#tm-aapne"); await p.waitForTimeout(300); const adr = () => new URL(p.url()).hash.slice(1);
  const store = await p.evaluate(() => TM.store.map((d) => String(d.aar))), alle = await p.evaluate(() => TL_HENDELSER.length);
  const til = async (tast) => { await p.keyboard.press(tast); await p.waitForFunction(() => !document.querySelector("#tm-start").hidden || !document.querySelector("#tm-kort").hidden || !document.querySelector("#tm-plakat").hidden, null, { timeout: 9000 }); };
  // Opp og ned går bare mellom de store stoppene
  const ned = []; for (let i = 0; i < store.length; i++) { await til("ArrowDown"); ned.push(adr()); } sjekk(JSON.stringify(ned) === JSON.stringify([...store].reverse()), `pil ned gikk til ${ned}`);
  await til("ArrowUp"); sjekk(adr() === store[1], `pil opp gikk til ${adr()}`); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(900); sjekk(!store.includes(adr()), "pil høyre stoppet ikke på en kort hendelse"); await bilde(p, "kort");
  await p.keyboard.press("ArrowLeft"); await p.waitForTimeout(900); sjekk(adr() === store[1], "pil venstre gikk ikke tilbake");
  await p.keyboard.press("Enter"); await p.waitForTimeout(150); sjekk(await p.locator("#tm-sted").isVisible(), "Enter gikk ikke ut"); await p.keyboard.press("Escape"); await p.waitForTimeout(100); sjekk(!(await p.locator("#tm-sted").isVisible()), "Esc gikk ikke tilbake");
  // Spaken: dra ned og slipp
  const r = await p.locator("#tm-over").boundingBox(), sx = r.x + r.width * .89, sy = r.y + r.height * .75; const for_ = adr(); await p.mouse.move(sx, sy); await p.mouse.down(); await p.mouse.move(sx, sy - 90, { steps: 4 }); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(1500); sjekk(adr() !== for_ && Number(adr()) > Number(for_), `spaken oppover ga ${for_} → ${adr()}`);
  await p.click("#tm-lukk"); sjekk(!(await p.locator("#tm").isVisible()), "Avslutt lukket ikke"); await p.context().close();
  sjekk(alle >= 53, "for få hendelser");
});
// Alle hendelsene med lenke: riktig årstall, tekst og plass
if (med("korte")) for (const [n, s] of Object.entries(SKJERM)) jobber.push(async () => {
  const p = await side("korte-" + n, s, "#1687"); const l = await p.evaluate(() => { const b = {}; return [...TL_HENDELSER].sort((a, c) => a.aar - c.aar).map((h) => { const k = (b[h.aar] = (b[h.aar] || 0) + 1); return [h.aar + (k > 1 ? "bcd"[k - 2] : ""), h.tittel, k === 1 && TM.store.some((d) => d.aar === h.aar)]; }); });
  for (const [hash, tittel, stor] of l) { await p.evaluate((h) => { location.hash = h; }, hash); await p.waitForTimeout(90); if (stor) sjekk(await p.locator("#tm-plakat").isVisible(), `${hash}: plakaten mangler`); else sjekk((await tekst(p, "#tm-tittel")) === tittel, `${hash}: feil tittel`); await plass(p, hash); }
  await p.context().close();
});

// ---------- De store stoppene ----------
const felles = {
  async inn(p, aar) { await bilde(p, "0"); await p.keyboard.press("Enter"); await p.waitForTimeout(150); await plass(p, "steg 1"); await bilde(p, "1"); const g = p.locator(".tm-gjett input"); if (await g.count()) await g.nth(1).check(); await p.click(`.tm-${aar} [data-start]`); await p.waitForTimeout(300); await plass(p, "steg 2"); },
  async forklar(p, riktig, regn) {
    await plass(p, "steg 2 ferdig"); await bilde(p, "2"); await p.locator(".tm-ser [data-steg='3']").click(); await p.waitForTimeout(150); const n = await p.locator(".tm-fv").count(); sjekk(n === 3, `${p.navn}: ${n} forklaringer`);
    for (let i = 0; i < n; i++) { await p.locator(".tm-fv").nth(i).click(); await p.waitForTimeout(120); await plass(p, `forklaring ${i + 1}`); await bilde(p, "3" + "abc"[i]); if (i < n - 1) sjekk(await p.locator("[data-velg]").count() === 0, `${p.navn}: kunne velge før alle var prøvd`); }
    for (let i = 0; i < n; i++) if (i !== riktig) { await p.locator(".tm-fv").nth(i).click(); await p.click("[data-velg]"); sjekk((await tekst(p, ".tm-dom")).length > 20 && !(await p.locator(".tm-slutt").isVisible()), `${p.navn}: feil forklaring ${i + 1} ble godtatt`); }
    await p.locator(".tm-fv").nth(riktig).click(); await p.click("[data-velg]"); await p.waitForTimeout(150); sjekk(await p.locator(".tm-slutt").isVisible(), `${p.navn}: siste kort kom ikke`); await plass(p, "siste kort"); await bilde(p, "4");
    sjekk(await p.locator(".tm-slutt h3", { hasText: "Kilder" }).count() === 1 && await p.locator(".tm-slutt a[href^='http']").count() >= 2, `${p.navn}: kildene mangler`);
    // Fasiten: fire deler (tre uten gjetting), riktig forklaring, og et svar som regneoppgaven godtar
    await p.click("#tm-fasitknapp"); const F = await p.evaluate(() => { const D = [...document.querySelectorAll("#tm-dialog details")], lukket = D.every((q) => !q.open); D.forEach((q) => { q.open = true; }); const b = D[D.length - 1].querySelectorAll("b"); return { n: D.length, lukket, svar: b[b.length - 1].textContent, tre: D[D.length - 2].querySelector("b").textContent, rart: /undefined|NaN/.test(document.querySelector("#tm-dialog").textContent) }; });
    sjekk(F.n >= 3 && F.lukket && !F.rart, `${p.navn}: fasiten er feil bygd (${JSON.stringify(F)})`); sjekk(F.tre.replace(/\.$/, "") === await tekst(p, `.tm-fv >> nth=${riktig} >> b`), `${p.navn}: feil forklaring i fasiten`); await bilde(p, "5"); await p.click("#tm-dialog .hoved"); const fs = F.svar.match(/^[\d,]+/)[0]; await p.fill(".tm-regn input", fs); await p.click("[data-sjekk]"); sjekk(/^Det stemmer/.test(await tekst(p, ".tm-regnsvar")), `${p.navn}: regneoppgaven godtar ikke fasitsvaret ${F.svar}`);
    for (const [v, riktigSvar, raad] of regn) { await p.fill(".tm-regn input", v); await p.click("[data-sjekk]"); const s = await tekst(p, ".tm-regnsvar"); sjekk(/^Det stemmer/.test(s) === riktigSvar, `${p.navn}: svaret ${v} ga «${s}»`); if (raad) sjekk(raad.test(s), `${p.navn}: svaret ${v} fikk feil råd: «${s}»`); }
    await p.locator(".tm-slutt [data-hjem]").click(); sjekk(await p.locator("#tm-over").isVisible(), `${p.navn}: kom ikke tilbake`);
  },
};
const STOPP = {
  async 1610(p) {
    const ventet = [3, 4, 0, 2, 2, 2, 4, 0, 4, 3, 2]; let n = 0;
    for (let i = 0; i < 11; i++) {
      if (ventet[i]) for (const dx of [0, -5.5, 11]) {   // let i midten, i øst og i vest
        const f = await p.locator("#t10-felt").boundingBox(), k = (Math.min(f.width, f.height) / 2 - 6) / 7.5, cx = f.x + f.width / 2, cy = f.y + f.height / 2; if (dx) { await p.mouse.move(cx, cy - 60); await p.mouse.down(); await p.mouse.move(cx - dx * k, cy - 60, { steps: 5 }); await p.mouse.up(); }
        const skift = dx === 0 ? 0 : dx < 0 ? -5.5 : 5.5, l = await p.evaluate(([i]) => TID.jupiter.netter[i].m.map((q) => [q[0], q[1]]), [i]);
        for (const [x, y] of l) { const sx = (x - skift) * k, tatt = await p.evaluate(([i, x]) => (JSON.parse(sessionStorage.getItem("fl-tid"))["1610"].notat || [])[i]?.some((q) => Math.abs(q - x) < .4), [i, x]); if (Math.abs(x) < 1.3 || Math.abs(sx) > 6.6 * k || tatt) continue; await p.mouse.click(cx + sx, cy - y * k); }
      }
      n = await p.evaluate((i) => JSON.parse(sessionStorage.getItem("fl-tid"))["1610"].notat[i].length, i); sjekk(Math.abs(n - ventet[i]) <= 1, `${p.navn}: kveld ${i + 7} ga ${n} stjerner`); if (i < 10) await p.click("#t10-neste");
    }
    await p.locator("#t10-gal").check(); await felles.forklar(p, 2, [["16,7", true], ["8", false], ["3", false]]);
  },
  async 1638(p) {
    const T = (s, h) => Math.sqrt(2 * s * .583 / (5 / 7 * 9.81 * h / 12));
    const maal = async (s, h, feil = 0) => { await p.locator(`[data-h="${h}"]`).click(); for (let i = 0; i < 12; i++) { const n = parseInt(await tekst(p, "#t38-s"), 10); if (n === s) break; await p.click(n > s ? "#t38-ned" : "#t38-opp"); } await p.locator("#t38-go").focus(); await p.evaluate((ms) => new Promise((r) => { const g = document.querySelector("#t38-go"), trykk = () => g.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 })); trykk(); setTimeout(() => { trykk(); r(); }, ms); }), (T(s, h) + feil) * 1000); await p.waitForTimeout(40); return tekst(p, "#t38-raad"); };
    sjekk(/ikke notert/.test(await maal(3, 1, -.6)), `${p.navn}: for tidlig ble notert`); sjekk(/ikke notert/.test(await maal(3, 2, .9)), `${p.navn}: for sent ble notert`);
    for (const s of [12, 6, 3]) sjekk(/^Notert/.test(await maal(s, 1, .05)), `${p.navn}: ${s} alen ble ikke notert`); for (const s of [12, 4]) await maal(s, 2, .03);
    const m = await p.evaluate(() => JSON.parse(sessionStorage.getItem("fl-tid"))["1638"].m); sjekk(Math.abs(m[1][3][0] / m[1][12][0] - .5) < .04, `${p.navn}: en firedel tok ${m[1][3][0]} av ${m[1][12][0]} g`);
    const t = m[1][12][0] / 20, a = 2 * 12 * .583 / t / t, k = (x) => x.toFixed(2).replace(".", ","); await felles.forklar(p, 1, [[k(a), true], [k(a / 2), false], [k(a / .583), false], [k(a / 12), false, /høyden/], ["9,81", false]]);
  },
  async 1801(p) {
    const maal = async (feil = 0) => { const [d, halv] = await p.evaluate(() => TM.aapent().maal()), r = await p.locator("#t01-skjerm").boundingBox(), X = (x) => r.x + r.width / 2 + x / halv * r.width / 2, y = r.y + r.height * .6; for (const [a, c] of [[-1.35, -1.45], [1.35, 1.45], [-1.4, 0], [1.4, d + feil]]) { await p.mouse.move(X(a), y); await p.mouse.down(); await p.mouse.move(X(c), y, { steps: 3 }); await p.mouse.up(); } await p.click("#t01-noter"); return tekst(p, "#t01-raad"); };
    await p.click("[data-svar='0']"); sjekk(/en gang til/.test(await tekst(p, "#t01-raad")), `${p.navn}: feil svar om striper ble godtatt`); await p.click("[data-svar='1']"); for (const k of ["venstre", "hoyre"]) { await p.click(`[data-sp=${k}]`); await p.waitForTimeout(80); await bilde(p, "2" + k); await p.click("[data-svar='0']"); } await p.click("[data-sp=ingen]");
    sjekk(/ikke midt på/.test(await maal(.2)), `${p.navn}: feil avstand ble notert`); await maal(); await p.click("[data-gl=rod]"); await maal(.02); await p.click("#t01-opp"); await maal(-.01);
    const m = await p.evaluate(() => JSON.parse(sessionStorage.getItem("fl-tid"))["1801"].maal); sjekk(m.length === 3 && Math.abs(m[2][2] - .332) < .03 && Math.abs(m[1][2] - .404) < .03, `${p.navn}: målingene ble ${JSON.stringify(m)}`);
    const lam = 25.4 / 30 * Number(m[2][2].toFixed(2)) / m[2][0] * 1e6; await felles.forklar(p, 2, [[String(Math.round(lam)), true], [(lam / 1e6).toExponential(2).replace("e-", "e-").replace(".", ","), false], [String(Math.round(lam / 2)), false], ["400", false]]);
  },
  async 1831(p) {
    const kryss = async (rad, riktig) => { const k = p.locator(`[data-rad="${rad}"][data-v="${riktig}"]`), feil = p.locator(`[data-rad="${rad}"][data-v="${riktig === 1 ? -1 : 1}"]`); await k.waitFor({ timeout: 6000 }); await feil.click(); sjekk(await k.count() === 1, `${p.navn}: feil avlesning av ${rad} ble godtatt`); await k.click(); };
    await p.click("#t31-kontakt"); await kryss("paa", 1); await kryss("staar", 0); await p.click("#t31-kontakt"); await kryss("av", -1); await p.click("[data-o=spole]");
    await p.click("#t31-inn"); await kryss("Ninn", 1); await kryss("ro", 0); await p.click("#t31-inn"); await kryss("Nut", -1); const fort = await p.evaluate(() => JSON.parse(sessionStorage.getItem("fl-tid"))["1831"].topp.Ninn); sjekk(fort > 25, `${p.navn}: raskt inn ga bare ${fort}°`);
    await p.click("#t31-snu"); await p.click("[data-fart=sakte]"); await p.click("#t31-inn"); await kryss("Sinn", -1); await p.waitForTimeout(900); const sakte = await p.evaluate(() => JSON.parse(sessionStorage.getItem("fl-tid"))["1831"].topp.Sinn); sjekk(sakte > 3 && sakte < fort / 2, `${p.navn}: sakte ga ${sakte}°, fort ${fort}°`);
    const m = await p.locator("#t31-bord").boundingBox(), y = m.y + m.height * .5377; await p.mouse.move(m.x + m.width * .33, y); await p.mouse.down(); await p.mouse.move(m.x + m.width * .08, y, { steps: 3 }); await p.mouse.up(); await kryss("Sut", 1);
    await felles.forklar(p, 2, [["18", true], ["0,2", false], ["0,018", false], ["-18", true]]);
  },
  async 1845(p) {
    const les = async (feil = 0) => {   // dra den røde streken til toppen av kvikksølvet, slik eleven gjør
      await p.waitForFunction(() => !document.querySelector("#t45-noter").disabled, null, { timeout: 20000 }); await p.waitForTimeout(900); const m = await p.evaluate(() => TM.aapent().maal()), r = await p.locator("#t45-term").boundingBox(), Y = (T) => r.y + r.height - 12 - (T - 13) / .4 * (r.height - 42);
      await p.mouse.move(r.x + r.width / 2, Y(13.2)); await p.mouse.down(); await p.mouse.move(r.x + r.width / 2, Y(m + feil), { steps: 3 }); await p.mouse.up(); await p.click("#t45-noter"); return tekst(p, "#t45-raad");
    };
    const slipp = async () => { await p.click("#t45-slipp"); await p.waitForFunction(() => !document.querySelector("#t45-noter").disabled, null, { timeout: 20000 }); };
    sjekk(await p.locator("#t45-slipp").isDisabled(), `${p.navn}: kunne slippe før starttemperaturen var notert`); sjekk(/ikke ved toppen/.test(await les(.05)), `${p.navn}: feil avlesning ble godtatt`);
    await les(); for (let i = 0; i < 4; i++) { await slipp(); if (i % 2) await les(); } for (const v of ["lett", "uten"]) { await p.click(`[data-v=${v}]`); await les(); for (let i = 0; i < (v === "uten" ? 1 : 4); i++) await slipp(); await les(); }
    const r = await p.evaluate(() => JSON.parse(sessionStorage.getItem("fl-tid"))["1845"].r); sjekk(Math.abs(r.tung[20] - .320) < .006 && Math.abs(r.tung[10] - .160) < .006 && Math.abs(r.lett[20] - .115) < .006 && Math.abs(r.uten[20] - .007) < .006, `${p.navn}: målingene ble ${JSON.stringify(r)}`);
    await felles.forklar(p, 0, [["4170", true], ["4,17", false], ["209", false], ["425", false], ["2090", false]]);
  },
  async 1911(p) {
    const til = async (v) => { for (let i = 0; i < 9 && parseInt(await tekst(p, "#t11-v"), 10) !== v; i++) await p.click(parseInt(await tekst(p, "#t11-v"), 10) > v ? "#t11-ned" : "#t11-opp"); };
    const tell = async (k) => { await p.evaluate(() => document.activeElement.blur()); await p.keyboard.press(" "); const n = await p.evaluate(() => TM.aapent().maal()); for (let i = 0; i < k(n); i++) await p.keyboard.press(" "); await p.waitForFunction(() => TM.aapent().maal() === null, null, { timeout: 15000 }); return tekst(p, "#t11-raad"); };
    sjekk(await p.locator("#t11-auto").isDisabled(), `${p.navn}: telleren var åpen med en gang`); await til(120); sjekk(/ikke notert/.test(await tell((n) => n + 9)), `${p.navn}: feil telling ble notert`); sjekk(/^Notert/.test(await tell((n) => n)), `${p.navn}: riktig telling ble ikke notert`);
    const b = await p.locator("#t11-boks").boundingBox(), s = Math.min(b.width, b.height), x = b.x + b.width / 2, y = b.y + b.height / 2; await p.mouse.move(x - s * .15, y - s * .26); await p.mouse.down(); await p.mouse.move(x + s * .2, y - s * .2, { steps: 4 }); await p.mouse.up(); sjekk(await tekst(p, "#t11-v") === "45°", `${p.navn}: draget ga ${await tekst(p, "#t11-v")}`);
    for (const v of [150, 120, 75, 60, 45, 30]) { await til(v); await p.click("#t11-auto"); await p.waitForFunction(() => TM.aapent().maal() === null, null, { timeout: 9000 }); }
    const n = await p.evaluate(() => JSON.parse(sessionStorage.getItem("fl-tid"))["1911"].n), r = (v) => n[v].ant / n[v].min; sjekk(Math.abs(r(60) / 86.5 - 1) < .15 && r(150) > 3.5 && r(150) < 9 && Math.abs(r(30) / 70.7 - 1) < .15, `${p.navn}: tellingene ble ${JSON.stringify(n)}`);
    await felles.forklar(p, 1, [["3", true], ["0,03", false], ["6", false], ["0,3", false]]);
  },
  async 1919(p) {
    await p.click("#t19-noter"); sjekk(/Dra pila/.test(await tekst(p, "#t19-raad")), `${p.navn}: noterte uten å måle`);
    for (let i = 0; i < 7; i++) { const m = await p.evaluate(() => TM.aapent().maal()), r = await p.locator("#t19-mikro").boundingBox(); if (i === 1) { await p.mouse.click(r.x + m.px[0] + 25, r.y + m.px[1]); await p.click("#t19-noter"); sjekk(/ikke midt på/.test(await tekst(p, "#t19-raad")), `${p.navn}: feil måling ble godtatt`); } await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x + m.px[0] + 1, r.y + m.px[1] - 1, { steps: 3 }); await p.mouse.up(); await p.click("#t19-noter"); if (i < 6) await p.click("#t19-neste"); }
    const l = await p.$$eval("#t19-tab tbody tr", (r) => r.map((q) => Number(q.cells[2].textContent.replace(",", ".").replace("″", "")))), v = [1.02, .97, .84, .54, .56, .32, .20]; sjekk(l.length === 7 && l.every((q, i) => Math.abs(q - v[i]) < .05), `${p.navn}: flyttingen ble ${l}, artikkelen har ${v}`);
    await felles.forklar(p, 0, [["1,75", true], ["0,87", false], ["0,0000085", false], ["0,00049", false]]);
  },
  async 1687(p) {
    const n = async () => { await p.click("#t87-noter"); return tekst(p, "#t87-raad"); }, slipp = async (ting, tid) => { await p.click(`[data-ting="${ting}"]`); await p.click(`[data-tid="${tid}"]`); sjekk(await p.locator("#t87-noter").isDisabled(), `${p.navn}: kunne notere før fallet`); await p.click("#t87-slipp"); for (let i = 0; i < 40 && !(await p.evaluate(() => TM.aapent().maal().ferdig)); i++) await p.waitForTimeout(80); };
    const sett = async (d = 0) => { const y = await p.evaluate(() => TM.aapent().maal().y), r = await p.locator("#t87-felt").boundingBox(); await p.mouse.move(r.x + r.width * .4, r.y + r.height * .6); await p.mouse.down(); await p.mouse.move(r.x + r.width * .4, r.y + y + d, { steps: 3 }); await p.mouse.up(); };
    await slipp("eple", 1); await sett(-40); sjekk(/ikke midt på/.test(await n()), `${p.navn}: godtok feil avlesning`); await sett(); await bilde(p, "2a"); sjekk(/Bytt til månen/.test(await n()), `${p.navn}: eplet ble ikke notert`);
    await slipp("maane", 1); await sett(); sjekk(/Hvor lenge/.test(await n()), `${p.navn}: månen 1 s ble ikke notert`); sjekk(!(await p.locator("#t87-hvorfor").isVisible()), `${p.navn}: kom videre for tidlig`); await slipp("maane", 3600); await sett(); await bilde(p, "2b"); await n(); await slipp("maane", 60); await sett(1); sjekk(/Hva ser du/.test(await n()), `${p.navn}: månen 1 min ble ikke notert`);
    const l = await p.$$eval("#t87-tab tbody tr", (r) => r.map((q) => parseFloat(q.cells[3].textContent.replace(",", ".")))); sjekk([4.9, 1.35, 4.87, 17.5].every((v, i) => Math.abs(l[i] / v - 1) < .03), `${p.navn}: fallene ble ${l}`);
    await felles.forklar(p, 1, [["2,72", true], ["2,7", true], ["0,00272", false], ["6430", false], ["0,069", false]]);
  },
  async 1905(p) {
    const n = async () => { await p.click("#t05-noter"); return tekst(p, "#t05-raad"); }, sett = (v) => p.locator("#t05-v").fill(v.toFixed(2)), alle = await p.evaluate(() => TM.aapent().maal().alle);
    const k = alle.reduce((a, q) => [a[0] + q[1], a[1] + q[2], a[2] + q[1] * q[1], a[3] + q[1] * q[2]], [0, 0, 0, 0]), st = (6 * k[3] - k[0] * k[1]) / (6 * k[2] - k[0] ** 2) * 10; sjekk(Math.abs(st / 4.124 - 1) < .02, `${p.navn}: stigningen ble ${st}, Millikan har 4,124`);
    sjekk(/fortsatt/.test(await n()), `${p.navn}: noterte for tidlig`); await bilde(p, "2a"); await sett(1.2); sjekk(/for langt/.test(await n()), `${p.navn}: godtok for høy spenning`); await sett(alle[0][2]); sjekk(/Notert/.test(await n()), `${p.navn}: ikke notert`);
    await p.click('[data-lys="0.5"]'); await sett(alle[0][2] + .01); sjekk(/ikke stoppspenningen/.test(await n()), `${p.navn}: halvt lys ble ikke notert`); await p.click('[data-lys="1"]');
    for (const i of [2, 4, 5]) { await p.click(`[data-nm="${alle[i][0]}"]`); await sett(alle[i][2] * .6); if (i === 4) { await p.waitForTimeout(500); await bilde(p, "2b"); } await sett(alle[i][2]); sjekk(/Notert/.test(await n()), `${p.navn}: farge ${i} ble ikke notert`); }
    await felles.forklar(p, 2, [["6,49", true], ["6,5", true], ["4,05", false], ["4,11", false], ["1,4", false]]);
  },
  async 1903(p) {
    const n = async () => { await p.click("#t03-noter"); return tekst(p, "#t03-raad"); }, M = () => p.evaluate(() => TM.aapent().maal()), dra = async (g) => { const r = await p.locator("#t03-kule").boundingBox(), m = await M(), q = Math.sin(g / 2 * Math.PI / 180) * m.R * .7071, x = r.x + m.cx, y = r.y + m.cy; await p.mouse.move(x + q * .5, y + q * .5); await p.mouse.down(); await p.mouse.move(x + q, y + q, { steps: 3 }); await p.mouse.up(); };
    await p.waitForTimeout(1500); await bilde(p, "2a"); sjekk(/Uten magnet/.test(await n()), `${p.navn}: 0 A ble ikke notert`); await p.click('[data-str="10"]'); await p.waitForTimeout(1500); await dra(100); sjekk(/for stor/.test(await n()), `${p.navn}: godtok for stor ring`); await dra(50); sjekk(/for liten/.test(await n()), `${p.navn}: godtok for liten ring`);
    for (const U of [1800, 2400]) for (const I of [10, 20, 30]) { await p.click(`[data-sp="${U}"]`); await p.click(`[data-str="${I}"]`); await dra((await M()).ring + (I === 20 ? 1.5 : 0)); sjekk(/^Notert/.test(await n()), `${p.navn}: ${U} V og ${I} A ble ikke notert`); if (U === 1800) sjekk(!(await p.locator("#t03-hvorfor").isVisible()), `${p.navn}: kom videre med én spenning`); }
    await p.waitForTimeout(1500); await felles.forklar(p, 2, [["0,895", true], ["0,9", true], ["0,000895", false, /meter/], ["0,633", false, /½/], ["1,27", false], ["5", false]]);
  },
  async 1938(p) {
    const skaal = async (i) => { const r = await p.locator("#t38x-felt").boundingBox(), m = await p.evaluate(() => { const q = TM.aapent().maal().boks; return [1, 2, 3].map((j) => q.P("s" + j)); }); await p.mouse.click(r.x + m[i][0], r.y + m[i][1]); }, tatt = (n) => p.waitForFunction((k) => document.querySelectorAll("#t38x-tab table:first-child b").length >= k, n, { timeout: 9000 });
    let n = 0; for (const h of ["radium", "ukjent"]) { await p.click(`[data-hva="${h}"]`); for (const i of [0, 1, 2]) { await skaal(i); if (i === 1) { await p.waitForTimeout(900); await bilde(p, "2" + h); } await tatt(++n); } } await plass(p, "etter målingene");
    await p.click('[data-svar="radium"]'); sjekk(!(await p.locator("#t38x-del").isVisible()), `${p.navn}: godtok radium`); await p.click('[data-svar="barium"]'); await p.waitForTimeout(200); await plass(p, "kjernen");
    for (const z of [2, 10, 36]) { await p.locator("#t38x-z").fill(String(z)); await p.click("#t38x-del"); if (z === 36) { await p.waitForTimeout(2900); await bilde(p, "2deling"); } await p.waitForFunction(() => !document.querySelector("#t38x-del").disabled, null, { timeout: 15000 }); sjekk(await p.locator("#t38x-hvorfor").isVisible() === (z === 36), `${p.navn}: feil tidspunkt for å gå videre (${z})`); }
    await felles.forklar(p, 2, [["173", true], ["173,2", true], ["0,186", false, /931,5/], ["2052", false, /tre/], ["1113", false], ["200", false]]);
  },
  async 1967(p) {
    const r = await p.locator("#t67-papir").boundingBox(), M = () => p.evaluate(() => { const m = TM.aapent().maal(); return m.DAG && m.h ? { topp: m.topp, h: m.h, x: m.DAG.map((d) => m.X(d.t)), k: m.DAG.map((d) => m.X(d.t + 52 / 60)), f: m.DAG.map((d) => m.X(d.forst[0])) } : { pr: m.pr, FASE: m.FASE, P0: m.P0, f0: m.f0 }; }), raad = () => tekst(p, "#t67-raad");
    const m = await M(), klikk = (x, i) => p.mouse.click(r.x + x, r.y + m.topp + m.h * (i + .6)); await klikk(m.k[0], 0); sjekk(/vanlig radiokilde/.test(await raad()), `${p.navn}: radiokilden ga feil råd`); await klikk(m.f[0], 0); sjekk(/fra jorda/.test(await raad()), `${p.navn}: forstyrrelsen ga feil råd`);
    for (const i of [0, 1, 2]) { await klikk(m.x[i], i); sjekk(/Notert|4 minutter/.test(await raad()), `${p.navn}: rusket på papir ${i + 1} ble ikke notert`); } await p.waitForTimeout(150); await plass(p, "tre papirer"); await bilde(p, "2a");
    await p.click("#t67-bytt"); await p.waitForTimeout(150); const noter = async (P) => { await p.locator("#t67-p").fill(String(P)); await p.click("#t67-noter"); return raad(); }; sjekk(/annenhver/i.test(await noter(2.66)), `${p.navn}: dobbel avstand ga feil råd`); sjekk(!/Notert/.test(await noter(1.2)), `${p.navn}: godtok 1,2 s`); await noter(1.33);
    const q = await M(), d = q.FASE + q.P0 * Math.round((q.f0 - q.FASE) / q.P0) - q.f0, y = r.y + r.height * .5, x = r.x + r.width / 2; await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + d * q.pr, y, { steps: 3 }); await p.mouse.up(); sjekk(/^Notert/.test(await noter(1.33)), `${p.navn}: strekene ble ikke godtatt: ${await raad()}`);
    await felles.forklar(p, 2, [["4800", true], ["4800000", false, /kilometer/], ["401200", false, /én puls/], ["4,8", false], ["12700", false]]);
  },
  async 1989(p) {
    const n = async () => { await p.click("#t89-noter"); return tekst(p, "#t89-raad"); }, M = () => p.evaluate(() => { const m = TM.aapent().maal(); return { fase: m.fase, D: m.D, n: m.n, a: m.X(0), b: m.X(1) }; }), til = async (k) => { for (let i = 0; i < 80 && (await M()).n < k; i++) await p.waitForTimeout(100); sjekk((await M()).n >= k, `${p.navn}: fikk aldri ${k} treff`); };
    let m0 = 1.6, m1 = 4.4; const flytt = async (a, b) => { const r = await p.locator("#t89-skjerm").boundingBox(), q = await M(), X = (x) => r.x + q.a + x * (q.b - q.a), y = r.y + r.height * .4; for (const [f, t] of [[m0, a], [m1, b]]) { await p.mouse.move(X(f), y); await p.mouse.down(); await p.mouse.move(X(t), y, { steps: 3 }); await p.mouse.up(); } m0 = a; m1 = b; };
    sjekk(/kan ikke måle/.test(await n()), `${p.navn}: noterte uten treff`); await p.click('[data-fart="10"]'); await p.click("#t89-start"); await til(100); await bilde(p, "2a"); await p.click('[data-fart="100"]'); await til(3000); await bilde(p, "2b");
    let q = await M(); await flytt(q.fase, q.fase + 2 * q.D); sjekk(/ved siden av/.test(await n()), `${p.navn}: godtok to mellomrom`); await flytt(q.fase, q.fase + q.D * 1.5); sjekk(/midt på/.test(await n()), `${p.navn}: godtok en mørk stripe`); await flytt(q.fase + .03, q.fase + q.D - .02); sjekk(/Dytter/.test(await n()), `${p.navn}: målingen ble ikke notert`); sjekk(!(await p.locator("#t89-hvorfor").isVisible()), `${p.navn}: kom videre med én måling`);
    await p.click('[data-rate="200"]'); sjekk((await M()).n === 0, `${p.navn}: skjermen ble ikke tømt`); await p.click("#t89-start"); await til(3000); q = await M(); await flytt(q.fase + q.D, q.fase + 2 * q.D); sjekk(/lete etter/.test(await n()), `${p.navn}: andre måling ble ikke notert`);
    const l = await p.$$eval("#t89-tab tbody tr", (r) => r.map((w) => parseFloat(w.cells[2].textContent.replace(",", ".")))); sjekk(l.slice(0, 2).every((w) => Math.abs(w - 1.4) < .08), `${p.navn}: avstandene ble ${l}`);
    await felles.forklar(p, 1, [["5,49", true], ["5,4", true], ["5,36", true], ["7,77", false], ["174", false], ["24,9", false], ["0,0549", false]]);
  },
  async 2015(p) {
    const n = async () => { await p.click("#t15-noter"); return tekst(p, "#t15-raad"); }, sett = (v) => p.locator("#t15-dt").fill(String(v));
    sjekk(/passer ikke/.test(await n()), `${p.navn}: godtok kurvene uten speilvending`); await sett(6.9); sjekk(/passer ikke/.test(await n()), `${p.navn}: godtok 6,9 ms uten speilvending`); await p.click("#t15-snu"); await sett(2); sjekk(/Ikke helt/.test(await n()), `${p.navn}: godtok 2 ms`); await bilde(p, "2a"); await sett(7); sjekk(/Notert/.test(await n()), `${p.navn}: 7 ms ble ikke godtatt`);
    const flytt = async (a, b) => { const r = await p.locator("#t15-graf").boundingBox(), y = r.y + r.height * .5; for (const [fra, til] of [[p.m0, a], [p.m1, b]].sort((q, w) => w[1] - q[1])) { const [x, z] = await p.evaluate(([f, t]) => { const X = TM.aapent().maal()[0]; return [X(f), X(t)]; }, [fra, til]); await p.mouse.move(r.x + x, y); await p.mouse.down(); await p.mouse.move(r.x + z, y, { steps: 3 }); await p.mouse.up(); } [p.m0, p.m1] = [a, b]; };
    p.m0 = .3372; p.m1 = .372; sjekk(/midt på to topper/.test(await n()), `${p.navn}: godtok feil topper`); const T = await p.evaluate(() => TM.aapent().maal()[1]);
    for (const i of [5, 3, 0]) { await flytt(T[i], T[i + 1]); sjekk(/Notert/.test(await n()), `${p.navn}: topp ${i} ble ikke godtatt`); }
    const f = await p.$$eval("#t15-tab table:last-child tbody tr", (r) => r.map((q) => parseFloat(q.cells[2].textContent))); sjekk(f.length === 3 && f[0] > 36 && f[0] < 45 && f[1] > 70 && f[1] < 90 && f[2] > 180 && f[2] < 230, `${p.navn}: frekvensene ble ${f}`);
    await felles.forklar(p, 2, [["5,37", true], ["5,4", true], ["1,79", false], ["0,018", false]]);
  },
};
for (const [aar, f] of Object.entries(STOPP)) if (med(aar)) for (const [n, s] of Object.entries(SKJERM)) jobber.push(async () => { const p = await side(`${aar}-${n}`, s, `#${aar}`); await felles.inn(p, aar); await f(p); await p.context().close(); });

// ---------- Mobil: ingenting bredere enn skjermen ----------
if (med("mobil")) jobber.push(async () => {
  const p = await side("mobil", [390, 780], "#1687", { hasTouch: true, isMobile: true }); const bred = async (h) => { const x = await p.evaluate(() => [...document.querySelectorAll(".tm *")].filter((e) => e.offsetParent !== null && !e.closest(".tm-steg") && !e.matches(".tm-bak") && e.getBoundingClientRect().right > innerWidth + 1).map((e) => e.className || e.tagName).slice(0, 3)); sjekk(!x.length, `mobil, ${h}: ${x} er bredere enn skjermen`); };
  await bred("kort stopp"); await bilde(p, "kort"); for (const a of await p.evaluate(() => TM.store.map((d) => d.aar))) { await p.evaluate((h) => { location.hash = h; }, String(a)); await p.waitForTimeout(150); await p.click("#tm-ut"); await p.waitForTimeout(150); await bred(a + " steg 1"); await p.locator(".tm-stopp [data-start]").click(); await p.waitForTimeout(250); await bred(a + " steg 2"); await bilde(p, a); await p.click("#tm-hjem"); } await p.context().close();
});

// Høyst fire om gangen
await Promise.all(Array.from({ length: 4 }, async () => { while (jobber.length) { const j = jobber.shift(); try { await j(); } catch (e) { sjekk(false, `stoppet: ${String(e.message).split("\n").slice(0, 3).join(" ")}`); } } }));
await b.close(); slutt("Tidsmaskinen");
