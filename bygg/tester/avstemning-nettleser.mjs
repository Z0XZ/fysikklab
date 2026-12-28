// Avstemningen (avstemning/laerer og stem) med lærer og tre elever mot bygg/supabase/avstemning.sql i PGlite:
// venterom, sen elev, svar og endret svar, to runder, fasit, neste spørsmål, ny innlasting hos læreren, feil kode,
// egne spørsmål, regnespørsmål fra et tema (fasit og kjent feil regnet ut i elevens nettleser), lenken fra
// oppgavegeneratoren, og at elevsiden for en begrepstest ikke laster oppgaveskriptene. Sjekker også SQL-tilgangen.
import { sjekk, slutt, nettleser, rute, ADR, database } from "./felles.mjs";

const db = await database(["avstemning.sql"]);
const b = await nettleser();
const feil = [];
async function side(vp) {
  const ctx = await b.newContext({ viewport: vp });
  await rute(ctx, db);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => feil.push(e.message));
  p.on("dialog", (d) => d.accept());
  return p;
}
const tekst = async (p, sel) => ((await p.locator(sel).first().textContent()) || "").replace(/\s+/g, " ").trim();
// Venter til teksten i sel passer (avstemningen spør serveren hvert andre sekund)
async function vent(p, sel, re, melding) {
  const ok = await p.waitForFunction(([s, r]) => { const e = document.querySelector(s); return e && new RegExp(r).test(e.textContent.replace(/\s+/g, " ")); }, [sel, re.source], { timeout: 9000 }).then(() => true, () => false);
  sjekk(ok, `${melding} (${sel}: «${await tekst(p, sel).catch(() => "finnes ikke")}»)`);
  return ok;
}
const kodeI = async (p) => (await tekst(p, ".av-venterom .av-stor-kode"));

// ---------- Begrepstest med venterom ----------
const L = await side({ width: 1280, height: 900 });
await L.goto(`${ADR}/avstemning/laerer?test=begrep-straling-klima`);
await L.waitForSelector("#av-start button");
sjekk(await L.inputValue("#av-test") === "begrep-straling-klima", "testen fra adressen er ikke valgt");
await L.click("#av-start button");
await L.waitForSelector(".av-venterom .av-stor-kode");
const kode = await kodeI(L);
sjekk(/^[A-Z0-9]{4,6}$/.test(kode), `rar kode «${kode}»`);
sjekk(await L.locator(".av-sporsmal").count() === 0, "spørsmålet vises i venterommet");
const elever = [];
for (let i = 0; i < 2; i++) {
  const e = await side({ width: 390, height: 800 });
  await e.goto(`${ADR}/stem?k=${kode.toLowerCase()}`);
  elever.push(e);
}
await vent(elever[0], ".av-venter", /./, "eleven kommer ikke i venterommet");
sjekk(await elever[0].locator("[data-b]").count() === 0, "eleven har svarknapper i venterommet");
await vent(L, ".av-deltakere", /2 elever er med/, "læreren ser ikke at to elever er med");
await L.click('[data-g="start"]');
await vent(elever[0], ".av-sporsmal", /\S/, "eleven ser ikke spørsmålet etter start");
// Sen elev
const sen = await side({ width: 390, height: 800 });
await sen.goto(`${ADR}/stem?k=${kode.toLowerCase()}`);
elever.push(sen);
await vent(sen, ".av-sporsmal", /\S/, "sen elev ser ikke spørsmålet");
const valg = ["A", "D", "D"];
for (let i = 0; i < 3; i++) { await elever[i].waitForSelector(`[data-b="${valg[i]}"]`); await elever[i].click(`[data-b="${valg[i]}"]`); }
await elever[0].waitForTimeout(300);
await elever[0].click('[data-b="B"]');   // endrer svaret
await vent(elever[0], ".av-status", /B/, "endret svar vises ikke hos eleven");
await vent(L, ".av-antall", /3 av 3 har svart/, "læreren ser ikke tre svar");
sjekk(await L.locator(".av-stolpe").count() === 0, "stolpene vises før læreren viser resultatet");
await L.click('[data-g="vis"]');
await L.waitForSelector(".av-stolpe");
// Svarfordelingen i databasen: B, D, D (det endrede svaret teller, ikke det første)
const svar1 = (await db.query("select valg from fl_stemmer s join fl_okter o on o.id = s.okt_id where o.kode = $1 and s.runde = 1 order by valg", [kode])).rows.map((r) => r.valg).join("");
sjekk(svar1 === "BDD", `svarene i runde 1 er ${svar1}, ventet BDD`);
// Runde 2 og fasit
await L.click('[data-g="runde"]');
for (let i = 0; i < 3; i++) await vent(elever[i], ".av-status", /Ny runde/, `elev ${i + 1} får ikke beskjed om runde 2`);
for (let i = 0; i < 3; i++) await elever[i].click('[data-b="D"]');
await vent(L, ".av-antall", /runde 2: 3 av 3 har svart/, "læreren ser ikke tre svar i runde 2");
await L.click('[data-g="fasit"]');
await vent(elever[0], ".av-status", /riktig|Riktig|Fasit|fasit/, "eleven ser ikke fasiten");
// Neste spørsmål og ny innlasting
const forste = await tekst(L, ".av-hode span");
await L.click('[data-g="neste"]');
await vent(L, ".av-hode span", /Spørsmål 2 av/, "læreren kommer ikke til spørsmål 2");
await vent(elever[2], ".av-hode", /Spørsmål 2 av|2 av 8/, "eleven kommer ikke til spørsmål 2");
await L.reload();
await L.waitForSelector(".av-hode span");
const etter = await tekst(L, ".av-hode span");
sjekk(/Spørsmål 2 av/.test(etter), `økten fortsatte ikke på spørsmål 2 etter ny innlasting (${forste} → ${etter})`);

// ---------- Filmklipp: står på tavla, ikke på mobilen, og resten kan ikke vises før svaret ----------
{
  const K = await side({ width: 1366, height: 768 });
  await K.goto(`${ADR}/avstemning/laerer?test=begrep-hva-skjer-naa`);
  await K.waitForSelector("#av-start button"); await K.click("#av-start button"); await K.waitForSelector(".av-venterom .av-stor-kode");
  const k = await kodeI(K), e = await side({ width: 390, height: 800 });
  await e.goto(`${ADR}/stem?k=${k.toLowerCase()}`); await K.click('[data-g="start"]');
  await K.waitForSelector(".av-klipp video"); const rest = K.getByRole("button", { name: "Se hva som skjer" });
  sjekk(await rest.isHidden(), "resten av klippet kan vises før svaret");
  await K.evaluate(() => { document.querySelector(".av-klipp video").merke = 1; });
  await vent(e, ".av-sporsmal", /kula/, "eleven ser ikke spørsmålet til klippet"); sjekk(await e.locator("video").count() === 0, "klippet vises på mobilen");
  await e.click('[data-b="B"]'); await vent(K, ".av-antall", /1 av 1 har svart/, "læreren ser ikke svaret på klippet");
  await K.click('[data-g="fullskjerm"]'); await K.waitForFunction(() => document.fullscreenElement);
  await K.click('[data-g="vis"]'); sjekk(await K.evaluate(() => document.querySelector(".av-klipp video").merke === 1), "klippet lastes på nytt når siden tegnes");
  await K.click('[data-g="fasit"]'); await K.waitForSelector(".av-forklaring"); sjekk(await rest.isVisible(), "resten av klippet kan ikke vises etter svaret");
  sjekk(await K.evaluate(() => !!document.fullscreenElement), "fullskjermen lukkes når siden tegnes på nytt");
  await K.click('[data-g="neste"]'); await vent(K, ".av-hode span", /Spørsmål 2 av 5/, "neste klipp kommer ikke"); sjekk(await rest.isHidden(), "resten av neste klipp vises for tidlig");
}

// ---------- Egne spørsmål og feil kode ----------
const L2 = await side({ width: 1280, height: 900 });
await L2.goto(`${ADR}/avstemning/laerer`);
await L2.waitForSelector("#av-start button");
await L2.selectOption("#av-test", "");
await L2.selectOption("#av-antall", "3");
await L2.click("#av-start button");
await L2.waitForSelector(".av-venterom .av-stor-kode");
const kode2 = await kodeI(L2);
await L2.click('[data-g="start"]');
const e2 = await side({ width: 390, height: 800 });
await e2.goto(`${ADR}/avstemning/`);
await e2.fill("#av-kode", "zzzzz"); await e2.click("#av-bli-med button");
await vent(e2, "#av-melding", /\S/, "feil kode gir ingen melding");
await e2.fill("#av-kode", kode2.toLowerCase()); await e2.click("#av-bli-med button");
await e2.waitForSelector("[data-b]");
sjekk(await e2.locator("[data-b]").count() === 3, `egne spørsmål med 3 alternativer gir ${await e2.locator("[data-b]").count()} knapper`);
await e2.click('[data-b="C"]');
await vent(L2, ".av-antall", /1 av 1 har svart/, "læreren ser ikke svaret på eget spørsmål");

// ---------- Regnespørsmål fra et tema ----------
const L3 = await side({ width: 1280, height: 900 });
await L3.goto(`${ADR}/avstemning/laerer`);
await L3.waitForSelector("#av-start button");
await L3.selectOption("#av-test", "@tema");
await L3.waitForSelector('#av-tema option[value="satellitter"]', { state: "attached" });
await L3.selectOption("#av-tema", "satellitter");
await L3.click("#av-start button");
await L3.waitForSelector(".av-venterom .av-stor-kode");
const kode3 = await kodeI(L3);
const sett = (await db.query("select sett from fl_okter where kode = $1", [kode3])).rows[0].sett;
sjekk(sett && sett.length > 10, "oppgavesettet er ikke lagret i økten");
const re = [];
for (let i = 0; i < 3; i++) { const e = await side({ width: 390, height: 844 }); await e.goto(`${ADR}/stem?k=${kode3.toLowerCase()}`); re.push(e); }
await vent(re[2], ".av-venter", /./, "eleven kommer ikke i venterommet (regnespørsmål)");
await L3.click('[data-g="start"]');
await re[0].waitForSelector("#av-tall");
const info = await re[0].evaluate((sett) => {
  const s = OPPG.dekodSett(sett), o = OPPG.lag(s.oppg[0].id, s.oppg[0].fro, "regne"), d = o.deler[0];
  const e = OPPG.medEnhetDel(d.svar, d.sif, d.enhet);
  return { riktig: e.t, feil: d.feil && d.feil.length ? OPPG.tall(d.feil[0][0] / e.f, d.sif) : null };
}, sett);
const tallsvar = [info.riktig, info.feil || "1", "1,23e9"];
for (let i = 0; i < 3; i++) {
  await re[i].waitForSelector("#av-tall");
  await re[i].fill("#av-tall", tallsvar[i]);
  if (i === 2) sjekk(/1,23 ?· ?10/.test(await tekst(re[i], ".av-leses")), `«1,23e9» leses som «${await tekst(re[i], ".av-leses")}»`);
  await re[i].click(".av-tallsvar button");
}
await vent(L3, ".av-antall", /3 av 3 har svart/, "læreren ser ikke tre tallsvar");
await L3.click('[data-g="fasit"]');
await vent(re[0], ".av-status", /[Rr]iktig/, "eleven med riktig svar får ikke «riktig»");
await vent(re[2], ".av-status", /\S/, "eleven med galt svar får ingen melding");
sjekk(!/^Riktig/.test(await tekst(re[2], ".av-status")), "eleven med galt svar fikk «Riktig»");

// ---------- Fra oppgavegeneratoren ----------
const G = await side({ width: 1280, height: 900 });
await G.goto(`${ADR}/oppgaver/laerer?tema=induksjon`);
await G.waitForSelector("#opg-lag");
await G.click("#opg-lag");
await G.waitForSelector("#opg-avstemning");
const href = await G.getAttribute("#opg-avstemning", "href");
await G.goto(new URL(href, G.url()).href);
await G.waitForSelector("#av-start button");
sjekk(await G.inputValue("#av-test") === "@sett", "lenken fra generatoren velger ikke oppgavesettet");
await G.click("#av-start button");
await G.waitForSelector(".av-venterom .av-stor-kode");

// ---------- Begrepstest: elevsiden laster ikke oppgaveskriptene ----------
const B2 = await side({ width: 1280, height: 900 });
await B2.goto(`${ADR}/avstemning/laerer?test=begrep-energi`);
await B2.waitForSelector("#av-start button");
await B2.click("#av-start button");
await B2.waitForSelector(".av-venterom .av-stor-kode");
const k4 = await kodeI(B2);
await B2.click('[data-g="start"]');
const e4 = await side({ width: 390, height: 800 });
await e4.goto(`${ADR}/stem?k=${k4}`);
await e4.waitForSelector("[data-b]");
sjekk(await e4.locator("[data-b]").count() >= 2, "begrepstesten gir ikke svarknapper");
sjekk(await e4.evaluate(() => typeof window.OPPG) === "undefined", "elevsiden for en begrepstest laster oppgaveskriptene");

// ---------- SQL-tilgang ----------
await db.exec("set role anon");
for (const t of ["fl_okter", "fl_stemmer", "fl_deltakere"]) {
  const lest = await db.query(`select * from ${t} limit 1`).then(() => true, () => false);
  sjekk(!lest, `anon kan lese ${t}`);
}
await db.exec("reset role");

sjekk(feil.length === 0, "feil i konsollen: " + feil.join(" | "));
await b.close();
slutt("avstemning-nettleser");
