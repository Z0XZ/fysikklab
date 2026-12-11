// «Meld fra om feil» (js/verktoy.js) mot bygg/supabase/meldinger.sql i PGlite: tom tekst, sending fra en simulering
// med endrede innstillinger (adressen tas med), mobil i mørk modus med e-post, fella for roboter, melding når SQL-en
// ikke er kjørt, avstemningssiden (som har jk-api.js fra før), og SQL-reglene (lesetilgang, type, lengde, grense i timen).
import fs from "fs";
import path from "path";
import { ROT, sjekk, slutt, nettleser, rute, ADR, database } from "./felles.mjs";

const db = await database(["meldinger.sql"]);
await db.exec(fs.readFileSync(path.join(ROT, "bygg/supabase/meldinger.sql"), "utf8"));   // fila kan kjøres to ganger
let mangler = false;
const b = await nettleser();
const feil = [];
async function side(vp, mork) {
  const ctx = await b.newContext({ viewport: vp, colorScheme: mork ? "dark" : "light" });
  await rute(ctx, db, { mangler: () => mangler });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => feil.push(e.message));
  return p;
}
const melding = (p) => p.locator(".fl-meld-melding").textContent();
const ferdig = (p) => p.waitForFunction(() => !/Sender/.test(document.querySelector(".fl-meld-melding").textContent) && document.querySelector(".fl-meld-melding").textContent.trim() !== "");
const rader = async () => (await db.query("select type, side, adresse, tekst, kontakt from fl_meldinger order by id")).rows;

// 1) En simulering med endrede innstillinger
const p = await side({ width: 1280, height: 900 });
await p.goto(`${ADR}/sim/heis`);
sjekk(await p.locator("#meld-lenke").count() === 1, "lenken «Meld fra om feil» mangler i bunnteksten");
const glider = p.locator(".sim-styring input[type=range]").first();
if (await glider.count()) await glider.fill(String(await glider.getAttribute("max")));
await p.click("#meld-lenke");
sjekk(await p.locator("dialog.fl-meld[open]").count() === 1, "dialogen åpnes ikke");
await p.click(".fl-meld-skjema [type=submit]");
sjekk((await melding(p)) === "Skriv litt om hva som er galt.", "tom tekst gir ikke beskjed");
await p.fill("#fl-meld-tekst", "Vekta viser feil når heisen bremser nedover.");
await p.check('input[value="virker-ikke"]');
await p.click(".fl-meld-skjema [type=submit]"); await ferdig(p);
sjekk((await melding(p)) === "Takk! Meldingen er sendt.", `etter sending: «${await melding(p)}»`);
let r = await rader();
sjekk(r.length === 1 && r[0].type === "virker-ikke" && r[0].tekst.startsWith("Vekta") && r[0].adresse.includes("/sim/heis") && !r[0].kontakt, `meldingen i databasen: ${JSON.stringify(r[0])}`);
sjekk(r[0] && r[0].adresse.includes("?"), "innstillingene i simuleringen kom ikke med i adressen");

// 2) Oppgavesiden på mobil i mørk modus, med e-post
const m = await side({ width: 390, height: 844 }, true);
await m.goto(`${ADR}/oppgaver/`);
await m.evaluate(() => document.querySelector("#meld-lenke").scrollIntoView());
await m.click("#meld-lenke");
await m.check('input[value="fysikk"]');
await m.fill("#fl-meld-tekst", "Fasiten på oppgave 2 ser feil ut.");
await m.fill("#fl-meld-kontakt", "laerer@example.com");
await m.click(".fl-meld-skjema [type=submit]"); await ferdig(m);
r = await rader();
sjekk(r.length === 2 && r[1].type === "fysikk" && r[1].kontakt === "laerer@example.com", `meldingen med e-post: ${JSON.stringify(r[1])}`);
sjekk(await m.evaluate(() => document.querySelector("dialog.fl-meld").getBoundingClientRect().width <= 390), "dialogen er bredere enn mobilskjermen");

// 3) Fella for roboter: eleven ser «Takk», men ingenting lagres
await m.fill("#fl-meld-tekst", "spam spam spam");
await m.evaluate(() => { document.querySelector('[name="nettside"]').value = "http://spam"; });
await m.click(".fl-meld-skjema [type=submit]");
sjekk((await melding(m)) === "Takk! Meldingen er sendt." && (await rader()).length === 2, "fella for roboter lagret meldingen eller ga ikke «Takk»");

// 4) SQL-en er ikke kjørt
mangler = true;
await m.evaluate(() => { document.querySelector('[name="nettside"]').value = ""; });
await m.fill("#fl-meld-tekst", "En melding til.");
await m.click(".fl-meld-skjema [type=submit]"); await ferdig(m);
sjekk((await melding(m)) === "Skjemaet er ikke slått på ennå. Prøv igjen senere.", `uten SQL: «${await melding(m)}»`);
mangler = false;

// 5) Avstemningssiden har jk-api.js fra før
const a = await side({ width: 1280, height: 900 });
await a.goto(`${ADR}/avstemning/laerer`);
await a.click("#meld-lenke");
await a.fill("#fl-meld-tekst", "Test fra avstemningen.");
await a.click(".fl-meld-skjema [type=submit]"); await ferdig(a);
sjekk((await melding(a)) === "Takk! Meldingen er sendt.", `fra avstemningen: «${await melding(a)}»`);
sjekk(await a.evaluate(() => document.querySelectorAll('script[src*="jk-api.js"]').length) === 1, "jk-api.js er lastet to ganger på avstemningssiden");

// 6) SQL-reglene
await db.exec("set role anon");
const avvist = (q) => db.query(q).then(() => false, () => true);
sjekk(await avvist("select * from fl_meldinger"), "anon kan lese meldingene");
sjekk(await avvist("select fl_meld_feil('x', 'a', 'b', 'hei hei', '')"), "ugyldig type ble godtatt");
sjekk(await avvist("select fl_meld_feil('annet', 'a', 'b', 'hei', '')"), "for kort tekst ble godtatt");
let n = 0;
try { for (; n < 70; n++) await db.query(`select fl_meld_feil('annet', 'a', 'b', 'melding nr ${n}', null)`); } catch (e) { /* grensen */ }
await db.exec("reset role");
const iTimen = Number((await db.query("select count(*) as n from fl_meldinger")).rows[0].n);
sjekk(iTimen === 60, `grensen i timen: ${iTimen} meldinger lagret, ventet 60`);

sjekk(feil.length === 0, "feil i konsollen: " + feil.join(" | "));
await b.close();
slutt("meld-nettleser");
