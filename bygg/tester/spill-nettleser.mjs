// Spillsidene i Chrome: alle brettene i øvemodus, en konkurranserunde mot PGlite med spill.sql, lagring på topplisten
// og mobilbredde. Animasjonene spoles fram med en falsk klokke, så testen går fort.
// Kjør én side: node spill-nettleser.mjs spektrallampa
import { lastSpill, spillsider, sjekk, slutt, database, nettleser, rute, ADR } from "./felles.mjs";

const TREFF = lastSpill();
const bare = process.argv[2];
const db = await database();
const b = await nettleser();
const feil = [];

// «Riktig svar: λ = 446 nm» eller «B₁ = 1,2 · 10⁻³ T inn i skjermen (⊗), B₂ = …» → tall (med fortegn for retning)
const TALL = /(−?[\d,]+(?: · 10[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)?)/;
function lesFasit(tekst) {
  const del = tekst.replace(/^Riktig svar:\s*/, "");
  return del.split(", ").filter((x) => x.includes(" = ")).map((x) => {
    const v = TREFF.lesTall(x.split(" = ")[1].split(" eller ")[0].match(TALL)[1]);
    return x.includes("inn i skjermen") ? -v : v;
  });
}
async function svar(p, T, verdier) {
  if (!T.deler) { await p.fill("#tr-svar", TREFF.tall(verdier[0], 6).replace(/\s/g, "")); return; }
  for (const [i, v] of verdier.entries()) {
    await p.fill(`#tr-del-${i}`, TREFF.tall(Math.abs(v), 6).replace(/\s/g, ""));
    if (T.deler[i].retning) await p.selectOption(`#tr-ret-${i}`, v < 0 ? "-1" : "1");
  }
}
async function skyt(p) { await p.click("#tr-skyt"); await p.waitForTimeout(150); await p.clock.runFor(4500); await p.waitForTimeout(50); }

for (const { side, baner, lager } of spillsider().filter((s) => !bare || s.side === bare)) {
  const ctx = await b.newContext({ viewport: { width: 1200, height: 1000 } });
  await rute(ctx, db);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => feil.push(`${side}: ${e.message}`));
  p.on("console", (m) => m.type() === "error" && feil.push(`${side}: ${m.text()}`));
  await p.clock.install();
  await p.goto(`${ADR}/spill/${side}`); await p.waitForTimeout(300);
  let n = 0;
  // Øv: et bom først, så fasit fra løsningsforslaget, som skal gi treff
  for (const bane of baner) {
    if (baner.length > 1) { await p.click(`[data-bane="${bane}"]`); await p.waitForTimeout(100); }
    for (const type of TREFF.BANER[bane].brett) {
      const T = TREFF.TYPER[type];
      await p.selectOption("#tr-type", type); await p.waitForTimeout(80);
      // Teoriboksen vises bare på brett med info, og med riktig innhold
      const infoSynlig = await p.isVisible("#tr-info");
      sjekk(infoSynlig === !!T.info, `${side}/${type}: teoriboksen er ${infoSynlig ? "synlig" : "skjult"}`);
      if (T.info) sjekk((await p.innerHTML("#tr-info-innhold")) === T.info, `${side}/${type}: feil innhold i teoriboksen`);
      await svar(p, T, T.deler ? T.deler.map(() => 1) : [1]); await skyt(p);
      const fasit = lesFasit(await p.textContent("#tr-los-innhold strong"));
      await p.click("#tr-igjen"); await p.waitForTimeout(50);
      await svar(p, T, fasit); await skyt(p);
      const res = await p.textContent("#tr-resultat");
      sjekk(res.startsWith("Treff!"), `${side}/${type}: fasit fra løsningsforslaget ga «${res.slice(0, 80)}»`);
      sjekk(!/undefined|NaN/.test(res + (await p.textContent("#tr-oppg"))), `${side}/${type}: undefined eller NaN i teksten`);
      n++;
    }
  }
  // Konkurranse i den siste banen: riktig på alle brettene
  const bane = baner.at(-1);
  if (baner.length > 1) await p.click(`[data-bane="${bane}"]`);
  await p.click('[data-modus="konk"]'); await p.click("#tr-start"); await p.waitForTimeout(500);
  const antall = TREFF.BANER[bane].brett.length;
  for (let i = 0; i < antall; i++) {
    const runde = await p.evaluate((L) => JSON.parse(localStorage.getItem(L)), lager);
    const br = runde.brett[i], T = TREFF.TYPER[br.type];
    await svar(p, T, [].concat(T.fasit(br.p))); await p.click("#tr-skyt"); await p.waitForTimeout(400); await p.clock.runFor(4500); await p.waitForTimeout(50);
    sjekk((await p.textContent("#tr-resultat")).startsWith("Treff!"), `${side}: konkurranse, brett ${i + 1} (${br.type}) ga ikke treff`);
    await p.click("#tr-neste"); await p.waitForTimeout(150);
  }
  const sum = await p.textContent("#tr-slutt-sum");
  sjekk(sum.includes(`${100 * antall}`), `${side}: sluttsummen «${sum}», ventet ${100 * antall}`);
  await p.fill("#tr-navn", "Testelev"); await p.fill("#tr-skole", "Testskolen"); await p.fill("#tr-gruppe", side);
  await p.click("#tr-lagre button[type=submit]"); await p.waitForTimeout(600);
  sjekk(/topplisten/.test(await p.textContent("#tr-lagre-melding")), `${side}: lagring: «${await p.textContent("#tr-lagre-melding")}»`);
  sjekk((await p.textContent("#tr-tl")).includes("Testelev"), `${side}: Testelev står ikke på topplisten`);
  // Mobil
  const m = await b.newContext({ viewport: { width: 390, height: 844 } }); await rute(m, db);
  const pm = await m.newPage(); pm.on("pageerror", (e) => feil.push(`${side} (mobil): ${e.message}`));
  await pm.goto(`${ADR}/spill/${side}`); await pm.waitForTimeout(300);
  const bredde = await pm.evaluate(() => document.documentElement.scrollWidth);
  sjekk(bredde <= 390, `${side}: siden er ${bredde} px bred på mobil`);
  console.log(`  ${side}: ${n} brett i øvemodus, konkurranse med ${antall} brett`);
  await ctx.close(); await m.close();
}
sjekk(feil.length === 0, "feil i nettleseren:\n    " + feil.join("\n    "));
await b.close();
slutt("spill-nettleser");
