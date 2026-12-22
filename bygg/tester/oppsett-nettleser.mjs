// Oppsettet av Udir-settene på utskriften (A4), bred skjerm og mobil:
//   ingen figur ligger oppå tekst, kode eller alternativer, ingen figur er kuttet, og ingenting er bredere enn siden.
// Formelsamlingen: rotstreken går over brøkene, ikke gjennom telleren.
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";

const b = await nettleser();
// Kjøres i siden. deler er CSS-velgeren for deloppgavene.
function maal(deler) {
  const ut = [], navn = (e) => (e.closest("section, .opg")?.querySelector("h2, h3")?.textContent || "").trim().slice(0, 30) + " «" + e.textContent.trim().replace(/\s+/g, " ").slice(0, 45) + "»";
  const krysser = (a, c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1;
  for (const li of document.querySelectorAll(deler)) {
    for (const fig of li.querySelectorAll(":scope > figure")) {
      const f = fig.querySelector("svg").getBoundingClientRect();
      for (const e of li.querySelectorAll(":scope > :not(figure)")) {
        const bokser = [];
        if (e.querySelector("pre, table, svg, button")) bokser.push(...[...e.querySelectorAll("pre, table, svg, button")].map((x) => x.getBoundingClientRect()));
        else { const r = document.createRange(); r.selectNodeContents(e); bokser.push(...r.getClientRects()); }
        if (e.matches("table")) bokser.push(e.getBoundingClientRect());
        if (bokser.some((x) => x.width && x.height && krysser(f, x))) { ut.push(`figuren ligger oppå ${e.className || e.tagName}: ${navn(li)}`); break; }
      }
    }
    if (li.scrollWidth > li.clientWidth + 2) ut.push(`bredere enn siden (${li.scrollWidth} > ${li.clientWidth}): ${navn(li)}`);
  }
  for (const svg of document.querySelectorAll("svg.opg-fig")) {
    const v = svg.viewBox.baseVal, x = svg.getBBox();
    // Figurene får tegne litt utenfor rammen (overflow: visible), men mer enn 6 enheter kan treffe teksten ved siden av
    const over = Math.max(v.x - x.x, v.y - x.y, x.x + x.width - v.x - v.width, x.y + x.height - v.y - v.height);
    if (over > 6) ut.push(`figuren er kuttet med ${over.toFixed(0)} av ${v.width}×${v.height}: ${svg.getAttribute("aria-label").slice(0, 70)}`);
  }
  // Flervalg: figurer opp til 340 brede står til høyre, bredere står mellom spørsmålet og alternativene. Over et rutenett: 120.
  for (const f of document.querySelectorAll(".opg-delfigur")) {
    const alt = f.parentElement.querySelector(":scope > .altliste, :scope > .opg-alternativer"), svg = f.querySelector("svg");
    if (!alt || !svg) continue;
    const b = svg.viewBox.baseVal.width, grense = alt.classList.contains("rutenett") ? 120 : 340;
    if (f.classList.contains("ved") !== b <= grense) ut.push(`figuren på ${b} står ${b <= grense ? "ikke " : ""}til høyre: ${svg.getAttribute("aria-label").slice(0, 70)}`);
  }
  return ut;
}
const meld = (sted, feil) => { sjekk(!feil.length, `${sted}: ${feil.length} feil`); for (const f of new Set(feil)) console.log(`    ${sted}: ${f}`); };

const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } }); await rute(ctx);
const p = await ctx.newPage(); p.on("dialog", (d) => d.accept());
await p.goto(ADR + "/oppgaver/eksamen"); await p.waitForSelector(".eks-settliste");
const antall = await p.locator(".eks-settliste li").count();
sjekk(antall >= 7, `fant ${antall} sett`);
for (let i = 0; i < antall; i++) {
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.goto(ADR + "/oppgaver/eksamen"); await p.waitForSelector(".eks-settliste");
  const li = p.locator(".eks-settliste li").nth(i), navn = await li.locator("strong").textContent();
  await li.locator(".knapp").first().click(); await p.waitForSelector("#hd-skriv");
  await p.evaluate(() => { window.__ut = []; OPPG_SIDE.skriv = (h) => window.__ut.push(h); });
  await p.click("#hd-skriv"); await p.click("#hd-skriv-los"); await p.waitForFunction(() => window.__ut.length >= 2);
  const ark = await p.evaluate(() => window.__ut);
  for (const [k, html] of ark.entries()) {
    const q = await ctx.newPage(); await q.setViewportSize({ width: 673, height: 1000 });   // A4 uten margene: 178 mm
    await q.emulateMedia({ media: "print" }); await q.setContent(html);
    meld(`${navn}, ${k ? "løsning" : "prøve"} på papir`, await q.evaluate(maal, "ol.deler > li")); await q.close();
  }
  if (await p.locator("#hd-start").count()) await p.click("#hd-start");
  await p.waitForSelector("li.opg-del");
  for (const [w, sted] of [[1280, "bred skjerm"], [390, "mobil"]]) {
    await p.setViewportSize({ width: w, height: 900 }); await p.waitForTimeout(150);
    meld(`${navn}, ${sted}`, await p.evaluate(maal, "li.opg-del"));
  }
}

await p.setViewportSize({ width: 1280, height: 900 });
await p.goto(ADR + "/opplegg/formelsamling"); await p.waitForSelector(".fm-f .rot");
const rot = await p.evaluate(() => [...document.querySelectorAll(".rot")].filter((r) => r.querySelector(".br")).map((r) => ({
  tekst: r.textContent, over: r.getBoundingClientRect().top - r.querySelector(".br").getBoundingClientRect().top })));
sjekk(rot.length >= 3, `fant ${rot.length} røtter med brøk i formelsamlingen`);
for (const r of rot) sjekk(r.over <= 0, `formelsamlingen: rotstreken går gjennom brøken ${r.tekst}`);
await b.close();
slutt("oppsett-nettleser");
