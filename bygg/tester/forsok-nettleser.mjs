// Forsøkssidene med måletabell: «Fyll inn eksempel» på alle sidene, uten feil i konsollen,
// og resultatene som står i løsningsforslaget, for forsøkene der tallene er regnet ut på forhånd.
// Til slutt usikkerheten i stigningstallet, knappen «Analyser i dataverktøyet» og sim/dataanalyse.
// Kjør: node forsok-nettleser.mjs
import fs from "fs";
import path from "path";
import { ROT, sjekk, slutt, nettleser, rute, ADR } from "./felles.mjs";

// Resultatfelt og tekst som skal stå der etter «Fyll inn eksempel» (fra løsningsforslagene).
const FORVENT = {
  "pendel-svingetid": { "pe-g": "9,78 m/s²" },
  "varmekapasitet-vannkoker": { "vk-stig": "0,408 K/s", "vk-eta": "85 %" },
  "polspenning-batteri": { "ps-ems": "4,63 V", "ps-r": "1,30 Ω", "ps-ik": "3,6 A", "ps-pmax": "4,1 W" },
  "hydrogenspekteret": { "hs-E": "13,6 eV" },
  "lys-avstand-mobil": { "la-k": "25,0 lux m²", "la-bak": "8 lux", "la-1m": "33 lux" },
  "terning-henfall": { "th-lam": "0,184 per kast", "th-T": "3,77 kast", "th-N0": "101" },
};

const sider = fs.readdirSync(path.join(ROT, "opplegg")).filter((f) => f.endsWith(".html") && /maaletabell\.js/.test(fs.readFileSync(path.join(ROT, "opplegg", f), "utf8"))).map((f) => f.replace(/\.html$/, ""));
sjekk(sider.length >= 25, `fant bare ${sider.length} sider med måletabell`);
for (const navn of Object.keys(FORVENT)) sjekk(sider.includes(navn), `${navn} mangler eller bruker ikke måletabell`);

const b = await nettleser();
const ctx = await b.newContext();
await rute(ctx);
const p = await ctx.newPage();
const feil = [];
p.on("pageerror", (e) => feil.push(p.url().replace(ADR, "") + ": " + e.message));
let antall = 0;
for (const navn of sider) {
  await p.goto(`${ADR}/opplegg/${navn}`);
  await p.evaluate(() => localStorage.clear());
  await p.reload(); await p.waitForTimeout(150);
  const knapper = p.locator('button[data-g="eks"], button:has-text("Last inn eksempeldata")');
  const n = await knapper.count();
  for (let i = 0; i < n; i++) await knapper.nth(i).click();
  await p.waitForTimeout(100);
  if (n) antall++;
  // Ingen resultatfelt skal stå tomme («–») etter eksemplet
  const tomme = await p.$$eval("figure.egne-data dd[id]", (dd) => dd.filter((d) => d.textContent.trim() === "–" || /NaN|Infinity|undefined/.test(d.textContent)).map((d) => d.id));
  if (n) sjekk(tomme.length === 0, `${navn}: tomme eller ugyldige resultater etter eksemplet: ${tomme.join(", ")}`);
  for (const [id, tekst] of Object.entries(FORVENT[navn] || {})) {
    const v = (await p.textContent(`#${id}`)).trim();
    sjekk(v === tekst, `${navn}: #${id} er «${v}», ventet «${tekst}»`);
  }
}
sjekk(antall >= 20, `bare ${antall} sider hadde «Fyll inn eksempel»`);

// ---------- Usikkerhet i stigningstallet og «Analyser i dataverktøyet» ----------
await p.goto(`${ADR}/opplegg/pendel-svingetid`);
await p.click('button[data-g="eks"]'); await p.waitForTimeout(100);
const fitTekst = await p.textContent(".maaletabell-fit");
sjekk(/Stigningstall 4,037 ± 0,013/.test(fitTekst), `pendel: linjeteksten er «${fitTekst}»`);
const [fane] = await Promise.all([ctx.waitForEvent("page"), p.click('button[data-g="analyser"]')]);
fane.on("pageerror", (e) => feil.push("dataanalyse: " + e.message));
await fane.waitForLoadState(); await fane.waitForTimeout(250);
sjekk(await fane.inputValue("#da-linje") === "origo", "dataverktøyet fikk ikke linje gjennom origo fra pendelforsøket");
sjekk((await fane.textContent("#da-a")).trim() === "4,037 ± 0,013", `dataverktøyet: a fra pendelforsøket er «${await fane.textContent("#da-a")}»`);
sjekk(!fane.url().includes("#"), "dataene ble liggende i adressen etter import");
await fane.close();

// ---------- Dataverktøyet: eksempel, linearisering, residualer og gjentatte målinger ----------
await p.goto(`${ADR}/sim/dataanalyse`);
await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
await p.click("#da-eks");
await p.selectOption("#da-tx", "x"); await p.selectOption("#da-ty", "y"); await p.selectOption("#da-linje", "fri");
sjekk((await p.textContent("#da-r2")).trim() === "0,9830", `T mot L: R² er «${await p.textContent("#da-r2")}»`);
await p.selectOption("#da-ty", "y2"); await p.selectOption("#da-linje", "origo");
sjekk((await p.textContent("#da-a")).trim() === "4,037 ± 0,013", `T² mot L: a er «${await p.textContent("#da-a")}»`);
sjekk((await p.textContent("#da-rel")).trim() === "0,3 %", `relativ usikkerhet er «${await p.textContent("#da-rel")}»`);
sjekk(await p.locator("#da-rader tr").count() === 6, "tabellen i dataverktøyet har ikke seks rader");
await p.click("#db-eks");
sjekk((await p.textContent("#db-res")).trim() === "1,555 ± 0,016", `gjentatte målinger: resultat «${await p.textContent("#db-res")}»`);
sjekk((await p.textContent("#db-s")).trim() === "0,052", `standardavvik «${await p.textContent("#db-s")}»`);
// ln av negative tall skal gi melding, ikke feil
await p.fill("#da-data", "1\t2\n2\t-1\n3\t4\n4\t5"); await p.selectOption("#da-ty", "ln");
sjekk(/Punkt 2 er ikke med/.test(await p.textContent("#da-melding")), "ingen melding om punktet som ikke kan transformeres");
sjekk(feil.length === 0, "feil i konsollen:\n  " + feil.join("\n  "));
await b.close();
console.log(`${sider.length} forsøkssider, ${antall} med eksempel`);
slutt("forsok");
