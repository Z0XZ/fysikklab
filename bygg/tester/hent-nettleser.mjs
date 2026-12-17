// «Hent deg inn» (oppgaver/hent-deg-inn og oppgaver/hent-deg-inn-laerer) i Chrome:
//   1. Læreren lager en plan med to temaer og startnivå, og lenken har riktig innhold
//   2. Eleven: løst eksempel, tre riktige på rad gir neste nivå, alle nivåene gir minitest, 100 % gir «Mestret»
//   3. Løsningsforslaget gjør at oppgaven ikke teller, og «Ny oppgave» nullstiller raden
//   4. Framdriften overlever ny innlasting
//   5. Kvitteringen leses inn på lærersiden, en endret kode avvises, og en nyere kvittering erstatter den gamle
//   6. Siden uten plan og en ugyldig plan gir en forklaring, ikke en feil
import { sjekk, slutt, nettleser, rute, ADR } from "./felles.mjs";

const b = await nettleser();
const feil = [];
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await rute(ctx);
const p = await ctx.newPage();
p.on("pageerror", (e) => feil.push(p.url().slice(0, 70) + ": " + e.message));
p.on("dialog", (d) => d.accept());
const tekst = async (sel) => ((await p.textContent(sel)) || "").replace(/\s+/g, " ").trim();

// 1. Læreren lager planen
await p.goto(`${ADR}/oppgaver/hent-deg-inn-laerer`);
await p.click('[data-fag="f1"]');
await p.click("#hdi-lag");
sjekk((await tekst("#hdi-lag-melding")).includes("minst ett tema"), "lærer: melding uten temaer");
await p.selectOption('[data-start="bevegelseslikningene"]', "2");
await p.check('[data-tema="impuls"]');
await p.fill("#hdi-tittelfelt", "Repetisjon etter prøven");
await p.click("#hdi-lag");
const lenke = await p.inputValue("#hdi-lenkefelt");
const planKode = new URL(lenke).searchParams.get("p");
const [, fag, planId, tittel, liste] = planKode.split("~");
sjekk(fag === "f1" && /^[a-z0-9]{4}$/.test(planId), "lenke: fag og planid " + planKode);
sjekk(decodeURIComponent(tittel) === "Repetisjon etter prøven", "lenke: tittel " + tittel);
sjekk(liste === "bevegelseslikningene.2,impuls.1", "lenke: temaene i fagets rekkefølge med startnivå: " + liste);
sjekk(!/[A-ZÆØÅ][a-zæøå]+ [A-ZÆØÅ]/.test(lenke.replace(/Repetisjon.*?(~|$)/, "")), "lenke: ingen navn");

// 2. Eleven
const elevAdr = `${ADR}/oppgaver/hent-deg-inn?p=${encodeURIComponent(planKode)}`;
await p.goto(elevAdr);
sjekk((await tekst("h1")) === "Repetisjon etter prøven", "elev: tittelen fra planen");
sjekk((await p.locator(".hdi-tema").count()) === 2, "elev: to temaer");
await p.fill("#hdi-navn", "Test Elev");
await p.click('.hdi-tema [data-i="0"]');
sjekk(await p.isVisible(".hdi-eksempel[open] .opg-losning"), "elev: løst eksempel vises åpent første gang");
sjekk((await tekst(".hdi-h .opg-niva")).startsWith("Nivå 2 ·"), "elev: begynner på startnivået 2");

const tilstand = () => p.evaluate((id) => JSON.parse(localStorage.getItem("hdi:" + id)), planId);
const fasitFor = (o) => p.evaluate((o) => OPPG.lag(o.id, o.fro, "regne").deler.map((d) => (d.alternativer ? { valg: d.alternativer.findIndex((a) => a.riktig) } : { t: OPPG.tall(d.svar, d.sif), enhet: d.enhet })), o);
async function svarRiktig(beholder, o) {
  const f = await fasitFor(o);
  const deler = p.locator(`${beholder} .opg-del`);
  for (let j = 0; j < f.length; j++) {
    const d = deler.nth(j);
    if (f[j].valg !== undefined) { await d.locator(".opg-alt").nth(f[j].valg).click(); continue; }
    await d.locator(".opg-tall").fill(f[j].t);
    await d.locator(".opg-enhet").selectOption(f[j].enhet);
    await d.locator("button[type=submit]").click();
  }
}
async function losNa(tid) {
  const st = await tilstand();
  await svarRiktig("#hdi-oppg", st.temaer[tid].paagaar);
}

// Tre riktige på rad på nivå 2 → nivå 3
for (let i = 0; i < 3; i++) {
  await losNa("bevegelseslikningene");
  if (i < 2) {
    sjekk((await tekst(".hdi-rad")).includes(`${i + 1} av 3 på rad`), `elev: ${i + 1} av 3 på rad: ` + (await tekst(".hdi-rad")));
    await p.click("#hdi-neste");
  }
}
sjekk((await tekst(".hdi-rad")).includes("Nivå 2 er fullført"), "elev: nivå 2 fullført");
let st = await tilstand();
sjekk(st.temaer.bevegelseslikningene.ferdig === 2 && st.temaer.bevegelseslikningene.nivaa === 3, "elev: tilstanden etter nivå 2");
await p.click("#hdi-videre");
sjekk((await tekst(".hdi-h .opg-niva")).startsWith("Nivå 3 ·"), "elev: nivå 3");
sjekk(await p.isVisible("#hdi-ned"), "elev: knappen for å gå ned et nivå");

// 3. Løsningsforslaget: oppgaven teller ikke. «Ny oppgave» etter en riktig nullstiller ikke, hopp over gjør det.
await losNa("bevegelseslikningene");
sjekk((await tilstand()).temaer.bevegelseslikningene.rad === 1, "elev: 1 på rad på nivå 3");
await p.click("#hdi-neste");
await p.locator('#hdi-oppg [data-g="losning"]').first().click();
await losNa("bevegelseslikningene");
st = await tilstand();
sjekk(st.temaer.bevegelseslikningene.rad === 0, "elev: løsningsforslaget nullstiller raden");
sjekk((await tekst(".hdi-rad")).includes("teller ikke"), "elev: melding om at oppgaven ikke teller");
await p.click("#hdi-neste");
await losNa("bevegelseslikningene");
await p.click("#hdi-neste");
await p.click("#hdi-neste");   // hopper over en oppgave
sjekk((await tilstand()).temaer.bevegelseslikningene.rad === 0, "elev: å hoppe over nullstiller raden");

// 4. Ny innlasting midt i en oppgave: samme oppgave og samme svar
await losNa("bevegelseslikningene");
const forRad = (await tilstand()).temaer.bevegelseslikningene.rad;
await p.goto(elevAdr);
sjekk((await p.inputValue("#hdi-navn")) === "Test Elev", "innlasting: navnet");
sjekk((await tekst(".hdi-tema.neste")).includes("1 av 3 på rad") || forRad !== 1, "innlasting: status i oversikten " + (await tekst(".hdi-tema.neste")));
await p.click('.hdi-tema [data-i="0"]');
await p.click("#hdi-neste");
for (let i = 0; i < 2; i++) { await losNa("bevegelseslikningene"); if (i < 1) await p.click("#hdi-neste"); }
sjekk((await tekst(".hdi-rad")).includes("Nivå 3 er fullført"), "elev: nivå 3 fullført " + (await tekst(".hdi-rad")));

// Minitesten
await p.click("#hdi-videre");
sjekk((await tekst("h2.hdi-h")).startsWith("Minitest"), "test: minitesten");
sjekk((await p.locator('#hdi-test [data-g="losning"]').count()) === 0, "test: uten løsningsforslag");
sjekk(!(await p.locator('#hdi-test [data-g="hint"]').first().isVisible().catch(() => false)), "test: uten hint");
st = await tilstand();
const test = st.temaer.bevegelseslikningene.paagaarTest.oppg;
sjekk(test.length === 3, "test: tre oppgaver");
const deler = p.locator("#hdi-test .opg-del");
let k = 0;
for (const o of test) {
  const f = await fasitFor(o);
  for (const x of f) {
    const d = deler.nth(k++);
    if (x.valg !== undefined) {   // flervalg: første del feil
      const n = await d.locator(".opg-alt").count();
      if (k === 1) await d.locator(".opg-alt").nth((x.valg + 1) % n).click();
      await d.locator(".opg-alt").nth(x.valg).click();
      continue;
    }
    await d.locator(".opg-tall").fill(k === 1 ? "1" : x.t);   // første del feil
    await d.locator(".opg-enhet").selectOption(x.enhet);
    await d.locator("button[type=submit]").click();
    if (k === 1) {   // rettet etterpå, men bare første svar teller
      await d.locator(".opg-tall").fill(x.t);
      await d.locator("button[type=submit]").click();
    }
  }
}
await p.waitForSelector(".hdi-resultat h3");
const forventet = Math.round((100 * (k - 1)) / k);
sjekk((await tekst(".hdi-resultat h3")).includes(`${forventet} %`), `test: ${forventet} % (første svar teller): ` + (await tekst(".hdi-resultat h3")));
sjekk((await p.locator('#hdi-test [data-g="losning"]').count()) > 0, "test: løsningsforslaget vises etterpå");
st = await tilstand();
sjekk(st.temaer.bevegelseslikningene.test === forventet, "test: resultatet lagret");
await p.click("#hdi-til-plan");
const mestret = forventet >= 75;
sjekk((await p.locator(".hdi-tema.mestret").count()) === (mestret ? 1 : 0), "plan: mestret-merket");

// 5. Kvitteringen
await p.click('.hdi-tema [data-i="1"]');
await losNa("impuls");
await p.click("#hdi-tilbake");
await p.click("#hdi-lag-kode");
const kode1 = await p.inputValue("#hdi-kodefelt");
sjekk(/^HDI1\.[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(kode1), "kvittering: format " + kode1);

await p.goto(`${ADR}/oppgaver/hent-deg-inn-laerer`);
const endret = kode1.replace(/\.([A-Za-z0-9_-]{5})/, (m, s) => "." + (s[0] === "A" ? "B" : "A") + s.slice(1));
await p.fill("#hdi-inn", `Hei! Her er koden min:\n${kode1}\n\nog en til: ${endret}`);
await p.click("#hdi-les");
sjekk((await tekst("#hdi-lest")).startsWith("1 lest inn") && (await tekst("#hdi-lest")).includes("1 avvist"), "lærer: én lest, én avvist: " + (await tekst("#hdi-lest")));
const rad = await tekst(".hdi-tabell tbody tr");
sjekk(rad.includes("Test Elev") && rad.includes(planId), "lærer: elev og plan i tabellen: " + rad);
sjekk(rad.includes(mestret ? `Mestret (${forventet} %)` : `Test ${forventet} %`), "lærer: testresultatet: " + rad);
sjekk(rad.includes("1/1 oppg."), "lærer: impuls 1/1: " + rad);
sjekk((await p.locator(".hdi-tabell thead th").allTextContents()).join("|").includes("Bevegelseslikningene|Bevegelsesmengde og impuls"), "lærer: temaene som kolonner");

// En nyere kvittering (mer framgang) erstatter den gamle
await p.goto(elevAdr);
await p.click('.hdi-tema [data-i="1"]');
await p.click("#hdi-neste");
await losNa("impuls");
await p.click("#hdi-tilbake");
await p.click("#hdi-lag-kode");
const kode2 = await p.inputValue("#hdi-kodefelt");
await p.goto(`${ADR}/oppgaver/hent-deg-inn-laerer`);
await p.fill("#hdi-inn", kode2);
await p.click("#hdi-les");
sjekk((await p.locator(".hdi-tabell tbody tr").count()) === 1, "lærer: fortsatt én rad");
sjekk((await tekst(".hdi-tabell tbody tr")).includes("2/2 oppg."), "lærer: den nyeste kvitteringen vises");
await p.fill("#hdi-inn", kode1);
await p.click("#hdi-les");
sjekk((await tekst(".hdi-tabell tbody tr")).includes("2/2 oppg."), "lærer: en eldre kvittering erstatter ikke den nyeste");
// Rediger planen: lenken med ?p= fyller inn valgene
await p.goto(`${ADR}/oppgaver/hent-deg-inn-laerer?p=${encodeURIComponent(planKode)}`);
sjekk(await p.isChecked('[data-tema="impuls"]') && (await p.inputValue('[data-start="bevegelseslikningene"]')) === "2", "lærer: planen fra lenken fylles inn");

// 6. Uten plan og med ugyldig plan
await p.goto(`${ADR}/oppgaver/hent-deg-inn`);
sjekk((await tekst("#opg-app")).includes("trenger en lenke"), "elev: forklaring uten plan");
await p.goto(`${ADR}/oppgaver/hent-deg-inn?p=1~f1~ab~x~finnesikke.1`);
sjekk((await tekst("#opg-app")).includes("trenger en lenke"), "elev: forklaring med ugyldig plan");

// Mobilbredde: ingen vannrett rulling på elevsiden
await p.setViewportSize({ width: 380, height: 800 });
await p.goto(elevAdr);
sjekk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "mobil: ingen vannrett rulling");

for (const f of feil) sjekk(false, "JavaScript-feil: " + f);
await b.close();
slutt("Hent deg inn i Chrome");
