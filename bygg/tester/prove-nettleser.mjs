// «Lag prøve» og «Tidligere eksamener» (oppgaver/prove, oppgaver/eksamen) i Chrome:
//   1. Heldagsprøve i Fysikk 1 der eleven svarer riktig på alt (fasiten regnes ut i siden) → full pott og «Alt riktig!»
//   2. Samme prøve med feil på annenhver oppgave → øving på det eleven ikke fikk til, som overlever ny innlasting
//   3. Heldag i Fysikk 2 med tre kapitler, eksamensforvalget (5 timer, alle kapitler) og utskrift med kilder
//   4. Gamle lenker (h2~ og e2~) og /oppgaver/heldag sender videre
//   5. Alle Udir-settene: poengsummen i oversikten, figurer, riktige svar i oppgave 1 gir poengene, og tabellen per kapittel
//   6. Flervalgsdrillen og banken på «Tidligere eksamener»
import { sjekk, slutt, nettleser, rute, ADR } from "./felles.mjs";

const POENG_UDIR = { "våren 2026": 50, "høsten 2025": 48, "våren 2025": 51, "høsten 2024": 50, "våren 2024": 50, "høsten 2023": 50, "våren 2023": 50 };
const b = await nettleser();
const feil = [];
async function side() {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await rute(ctx);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => feil.push(p.url().slice(0, 60) + ": " + e.message));
  p.on("dialog", (d) => d.accept());
  return p;
}
const tekst = async (p, sel) => ((await p.textContent(sel)) || "").replace(/\s+/g, " ").trim();
const poengAv = (t) => { const m = t.match(/([\d,]+) av ([\d,]+) poeng/); return m ? [Number(m[1].replace(",", ".")), Number(m[2].replace(",", "."))] : null; };

// Fasit for alle deler i prøven i lenken k, regnet i siden: [del 1, del 2], per oppgave en liste med deler
const fasit = (p, k) => p.evaluate((k) => {
  const [, , , , , , , d1, d2] = k.split("~");
  const del = (d) => (d || "").split("_").filter(Boolean).map((x) => {
    if (x.startsWith("!")) { const [s, i] = x.slice(1).split("."); const q = OPPG.begrep.find((y) => y.s === s && y.i === Number(i)); return [{ begrep: q.alt[q.r][0] }]; }
    const [id, fro, f] = x.split(".");
    const o = OPPG.lag(id, parseInt(fro, 36), f === "f" ? "flervalg" : "regne");
    return o.deler.map((d) => (d.alternativer ? { valg: d.alternativer.findIndex((a) => a.riktig) } : { t: OPPG.tall(d.svar, d.sif), enhet: d.enhet }));
  });
  return [del(d1), del(d2)];
}, k);
async function svar(p, f, alleRiktig) {
  const opp = p.locator(".hd-oppgaver > .opg");
  for (let i = 0; i < f.length; i++) for (let j = 0; j < f[i].length; j++) {
    const d = opp.nth(i).locator(".opg-del").nth(j), x = f[i][j], galt = !alleRiktig && i % 2 === 0;
    const knapper = d.locator(".opg-alt");
    if (x.begrep !== undefined) {
      const tekster = await knapper.allTextContents();
      let n = tekster.findIndex((t) => t.slice(1).trim() === x.begrep);
      if (galt) n = (n + 1) % tekster.length;
      await knapper.nth(n).click();
    } else if (x.valg !== undefined) await knapper.nth(galt ? (x.valg + 1) % (await knapper.count()) : x.valg).click();
    else { await d.locator(".opg-tall").fill(galt ? "1" : x.t); await d.locator(".opg-enhet").selectOption(x.enhet); }
  }
}
async function heldagF1(p, alleRiktig) {
  await p.goto(`${ADR}/oppgaver/prove?forvalg=heldag`);
  await p.click('[data-fagvalg="f1"]'); await p.click('[data-velgfag="f1"] [data-alle="0"]');
  for (const kap of ["Krefter", "Energi", "Elektrisitet"]) await p.check(`[data-velgfag="f1"] [data-kap="${kap}"]`);
  await p.selectOption("#hd-varighet", "90"); await p.selectOption("#hd-hjelp", "k");
  await p.click("#hd-lag"); await p.waitForSelector("#hd-start");
  const k = new URL(p.url()).searchParams.get("k");
  const [f1, f2] = await fasit(p, k);
  await p.click("#hd-start"); await svar(p, f1, alleRiktig);
  await p.click("#hd-lever"); await p.click("#hd-start2"); await svar(p, f2, alleRiktig);
  await p.click("#hd-lever"); await p.waitForSelector(".hd-resultat");
  return poengAv(await tekst(p, ".hd-resultat h2"));
}

// 1) Alt riktig
const p = await side();
const full = await heldagF1(p, true);
sjekk(full && full[0] === full[1] && full[1] > 0, `alt riktig gir ${full && full.join(" av ")} poeng`);
sjekk((await tekst(p, ".hd-videre")).includes("Alt riktig!"), "alt riktig gir ikke «Alt riktig!»");
// 2) Feil på annenhver oppgave og øving etterpå
const q = await side();
const halv = await heldagF1(q, false);
sjekk(halv && halv[0] > 0 && halv[0] < halv[1], `feil på annenhver gir ${halv && halv.join(" av ")} poeng`);
sjekk(await q.locator(".hd-lenker a").count() > 0, "ingen lenker til videre øving");
await q.click("#hd-ov"); await q.waitForSelector(".hd-oving");
const antOv = await q.locator(".hd-grunn").count();
sjekk(antOv > 0 && antOv <= 12, `øvingen har ${antOv} oppgaver`);
// Meldingen kommer i deloppgaven det svares på. Den første oppgaven kan ha både regnedel og flervalg.
const forste = q.locator(".hd-oving .opg").first().locator(".opg-del").first();
if (await forste.locator(".opg-alt").count()) await forste.locator(".opg-alt").first().click();
else { await forste.locator(".opg-tall").first().fill("1"); await forste.locator(".opg-enhet").first().selectOption({ index: 1 }); await forste.locator("button[type=submit]").first().click(); }
const mld = ((await forste.locator(".opg-melding").first().textContent()) || "").trim();
sjekk(mld.length > 0, "øvingsoppgaven gir ingen melding");
await q.reload(); await q.waitForSelector(".hd-oving");
sjekk((await tekst(q, ".hd-oving .opg .opg-melding")) === mld, "svaret i øvingen ble ikke husket etter ny innlasting");
await q.click("#hd-nye"); sjekk(await q.locator(".hd-grunn").count() > 0, "«Nye oppgaver» ga ingen oppgaver");
await q.click("#hd-tilbake"); await q.waitForSelector(".hd-resultat");

// 3) Heldag F2 med tre kapitler, og eksamensforvalget
await p.goto(`${ADR}/oppgaver/prove`);
await p.click('[data-forvalg="h"]'); await p.click('[data-fagvalg="f2"]'); await p.click('[data-velgfag="f2"] [data-alle="0"]');
for (const k of ["Bevegelse i to dimensjoner", "Sirkelbevegelse", "Gravitasjon"]) await p.check(`[data-velgfag="f2"] [data-kap="${k}"]`);
await p.click("#hd-lag"); await p.waitForSelector("#hd-start");
const kap = await tekst(p, ".hd-fakta");
sjekk(/Sirkelbevegelse/.test(kap) && !/Kvantefysikk/.test(kap), `heldag F2 har feil kapitler: ${kap}`);
await p.goto(`${ADR}/oppgaver/prove?forvalg=eksamen`);
await p.waitForSelector("#hd-lag");
sjekk(await p.inputValue("#hd-varighet") === "300", "eksamensforvalget gir ikke 5 timer");
sjekk(await p.$$eval('[data-velgfag="f2"] [data-kap]', (b) => b.every((x) => x.checked)), "eksamensforvalget krysser ikke av alle kapitlene");
await p.click("#hd-lag"); await p.waitForSelector("#hd-start");
await p.evaluate(() => { window.__ut = []; OPPG_SIDE.skriv = (h) => window.__ut.push(h); });
await p.click("#hd-skriv"); await p.click("#hd-skriv-los");
// Utskriftene lages asynkront, så vent til begge finnes (ellers feiler testen av og til når maskinen er travel)
await p.waitForFunction(() => window.__ut.length >= 2, null, { timeout: 15000 }).catch(() => {});
const ark = await p.evaluate(() => window.__ut);
// Løsningsforslaget er ikke alltid lengre enn prøven (oppgavene trekkes tilfeldig), så sjekk innholdet i stedet
sjekk(ark.length === 2 && ark[0].length > 1000 && ark[1].length > 1000 && !ark[0].includes("Løsningsforslag") && ark[1].includes("Løsningsforslag"),
  `utskriften av prøven og løsningen mangler (${ark.length} ark, lengder ${ark.map((a) => a.length).join(", ")})`);

// 4) Gamle lenker
const gl = await p.evaluate(() => { const q = OPPG.begrep.find((x) => x.fag === "f2"); const m = OPPG.maler().find((x) => x.tema === "kast"); return { h: `h2~f2~~60~120~1~!${q.s}.${q.i}.1~${m.id}.1`, e: `e2~f2~~120~180~1~!${q.s}.${q.i}.1~v2025-3.1` }; });
await p.goto(`${ADR}/oppgaver/heldag?k=${gl.h}&l=1`); await p.waitForSelector("#hd-start");
sjekk(p.url().includes("/oppgaver/prove"), `gammel h2-lenke havnet på ${p.url()}`);
await p.goto(`${ADR}/oppgaver/eksamen?k=${gl.e}`); await p.waitForSelector("#hd-start");
sjekk(p.url().includes("/oppgaver/prove"), `gammel e2-lenke havnet på ${p.url()}`);
await p.goto(`${ADR}/oppgaver/heldag`); await p.waitForSelector("#hd-lag");
sjekk(await p.getAttribute('[data-forvalg="h"]', "aria-pressed") === "true", "/oppgaver/heldag velger ikke heldagsprøve");

// 5) Udir-settene
await p.goto(`${ADR}/oppgaver/eksamen`); await p.waitForSelector(".eks-settliste");
const settNavn = await p.$$eval(".eks-settliste li strong", (l) => l.map((x) => x.textContent));
sjekk(settNavn.length === Object.keys(POENG_UDIR).length, `${settNavn.length} sett på siden, ventet ${Object.keys(POENG_UDIR).length}`);
for (let i = 0; i < settNavn.length; i++) {
  const navn = settNavn[i], periode = navn.replace("Eksamen ", "");
  await p.goto(`${ADR}/oppgaver/eksamen`); await p.waitForSelector(".eks-settliste");
  await p.locator(".eks-settliste li").nth(i).locator(".knapp").first().click(); await p.waitForSelector("#hd-start");
  const fakta = await tekst(p, ".hd-fakta");
  const sum = [...fakta.matchAll(/([\d,]+) poeng/g)].reduce((s, m) => s + Number(m[1].replace(",", ".")), 0);
  sjekk(sum === POENG_UDIR[periode], `${navn}: ${sum} poeng i oversikten, ventet ${POENG_UDIR[periode]}`);
  await p.click("#hd-start");
  const id = await p.evaluate(() => new URLSearchParams(location.search).get("k").split("~")[7].split("_")[0].split(".")[0]);
  const riktig = await p.evaluate((id) => OPPG.lag(id, 1).deler.map((d) => d.alternativer.findIndex((a) => a.riktig)), id);
  const grupper = p.locator(".hd-oppgaver > article").first().locator(".opg-alternativer");
  sjekk(await grupper.count() === riktig.length, `${navn}: ${await grupper.count()} flervalg på siden, ${riktig.length} i oppgave 1`);
  for (let j = 0; j < riktig.length; j++) await grupper.nth(j).locator(".opg-alt").nth(riktig[j]).click();
  sjekk(await p.locator(".hd-oppgaver svg").count() > 0 || i > 3, `${navn}: ingen figurer i del 1`);
  await p.click("#hd-lever"); await p.click("#hd-start2");
  sjekk(await p.locator(".hd-oppgaver svg, .hd-oppgaver .opg-data").count() > 0, `${navn}: verken figurer eller tabeller i del 2`);
  await p.click("#hd-lever"); await p.waitForSelector(".hd-resultat");
  const res = poengAv(await tekst(p, ".hd-resultat h2"));
  sjekk(res && res[1] === POENG_UDIR[periode] && res[0] >= riktig.length / 2, `${navn}: resultatet er ${res && res.join(" av ")} (ventet minst ${riktig.length / 2} av ${POENG_UDIR[periode]})`);
  sjekk(await p.locator(".hd-kap tr").count() > 1, `${navn}: ingen tabell per kapittel`);
}

// 6) Flervalgsdrill og bank
await p.goto(`${ADR}/oppgaver/eksamen`); await p.waitForSelector(".eks-settliste");
await p.click('#eks-tidligere [data-alle="1"]'); await p.selectOption("#dr-kilde", "udir"); await p.selectOption("#dr-antall", "10"); await p.click("#dr-start");
await p.waitForSelector(".dr-liste .opg");
for (const g of await p.$$(".dr-liste .opg-alternativer")) { const bb = await g.$$(".opg-alt"); await bb[1].click(); }
await p.waitForSelector(".dr-slutt .hd-boks");
sjekk(await p.locator(".dr-liste .opg").count() === 10, `drillen har ${await p.locator(".dr-liste .opg").count()} spørsmål`);
sjekk(await p.locator(".dr-liste .eks-kilde").count() === 10, "drillen med bare tidligere eksamener viser ikke kilden til hvert spørsmål");
await p.goto(`${ADR}/oppgaver/eksamen`); await p.waitForSelector(".eks-kort");
await p.selectOption("#eks-kilde", "v2025");
const kort = await p.locator(".eks-kort").count();
sjekk(kort >= 5, `banken med kilde V2025 har ${kort} oppgaver`);
await p.locator(".eks-kort").nth(4).click(); await p.waitForSelector(".eks-apen .opg");
sjekk(/v2025-/.test(new URL(p.url()).searchParams.get("o") || ""), "en åpnet bankoppgave står ikke i adressen");

sjekk(feil.length === 0, "feil i konsollen: " + feil.join(" | "));
await b.close();
slutt("prove-nettleser");
