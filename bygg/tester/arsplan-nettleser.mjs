// Årsplanen (laerer/arsplan): ukene i kalenderen, feriene, tilpasning, uke- og månedsvisning, elevlenken og lenkene til ressursene.
// Lagrede planer: «Lagre planen», navn og meldinger per uke, elevlenken, redigeringslenken og sletting mot bygg/supabase/arsplan.sql i PGlite.
// Klokka står fast på fredag 11. desember 2026 (uke 50), så «denne uken» er den samme hver gang.
import fs from "node:fs";
import path from "node:path";
import { ROT, sjekk, slutt, nettleser, rute, ADR, database } from "./felles.mjs";

const db = await database(["arsplan.sql"]);
const b = await nettleser();
const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
await rute(ctx, db);
const p = await ctx.newPage(); const feil = [];
p.on("pageerror", (e) => feil.push(e.message)); p.on("console", (m) => m.type() === "error" && feil.push(m.text()));
await p.clock.setFixedTime(new Date("2026-12-11T10:00:00"));
const vent = () => p.waitForTimeout(60);
const tekst = (sel) => p.$$eval(sel, (e) => e.map((x) => x.textContent.replace(/\s+/g, " ").trim()));
const data = JSON.parse(fs.readFileSync(path.join(ROT, "laerer/arsplan.html"), "utf8").match(/id="arsplan-data">(.*?)<\/script>/s)[1]);

// Alle ressursene i dataene finnes
for (const f of ["f1", "f2"]) for (const e of data[f]) for (const r of e.ressurser)
  sjekk(fs.existsSync(path.join(ROT, r.h + ".html")), `${f} ${e.navn}: ${r.h} finnes ikke`);
sjekk(data.f1.filter((e) => e.type === "tema").every((e) => e.km.length > 0), "et tema i Fysikk 1 mangler kompetansemål");
sjekk(data.f2.filter((e) => e.type === "tema").every((e) => e.km.length > 0), "et tema i Fysikk 2 mangler kompetansemål");

await p.goto(`${ADR}/laerer/arsplan?fag=f1`); await vent();

// Hele året: alle enhetene, standardferiene for 2026–27 (høst 40, jul 52 og 53, vinter 8, påske 12)
const enheter = await tekst(".ap-enhet .ap-navn");
sjekk(JSON.stringify(enheter) === JSON.stringify(data.f1.map((e) => e.navn)), `Fysikk 1: enhetene er ${enheter}`);
const ferie = await tekst(".ap-ferie, .ap-fri .ap-uketittel");
sjekk(ferie.length === 5 && ["40", "52", "53", "8", "12"].every((u) => ferie.some((t) => t.startsWith(`Uke ${u} `))), `feriene er ${ferie}`);
// Skoleukene: uke 34–53 og 1–25 uten feriene = 20 + 25 − 5 = 40, alle med en enhet
const skoleuker = await p.$$eval(".ap-uke:not(.ap-fri)", (e) => e.length);
sjekk(skoleuker === 40, `${skoleuker} skoleuker, ventet 40`);
sjekk((await tekst(".ap-enhet.ap-naa .ap-navn"))[0] === "Bevegelsesmengde og støt", "uke 50 er ikke Bevegelsesmengde og støt med start i uke 34");
// Lenkene på siden peker på filer som finnes
for (const h of await p.$$eval(".ap-ress a", (a) => a.map((x) => x.getAttribute("href"))))
  sjekk(h.startsWith("../") && fs.existsSync(path.join(ROT, h.slice(3) + ".html")), `død lenke ${h}`);

// Start i uke 33 som Kraft: da er uke 50 halvårsvurdering
await p.click(".ap-tilpass summary");
await p.fill('[data-ap-felt="start"]', "33"); await p.press('[data-ap-felt="start"]', "Enter"); await vent();
sjekk((await tekst(".ap-enhet.ap-naa .ap-navn"))[0] === "Halvårsvurdering", "med start i uke 33 er uke 50 ikke halvårsvurdering");
sjekk(p.url().includes("start=33"), "startuka står ikke i adressen");
sjekk(await p.$eval(".ap-tilpass", (d) => d.open), "Tilpass planen lukket seg etter en endring");

// Én uke mer til Krefter: fyll-enheten til slutt får én uke mindre
const fyll = () => p.$$eval(".ap-enhet.ap-fyll .ap-uke:not(.ap-fri)", (e) => e.length);
const foer = await fyll();
const i = data.f1.findIndex((e) => e.navn === "Krefter");
await p.fill(`[data-ap-uker="${i}"]`, String(data.f1[i].uker + 1)); await p.press(`[data-ap-uker="${i}"]`, "Enter"); await vent();
sjekk(await fyll() === foer - 1, `fyll-enheten har ${await fyll()} uker, ventet ${foer - 1}`);
sjekk(/[?&]u=[\d,]+/.test(p.url()), "ukeantallene står ikke i adressen");
// For mange uker: advarsel
await p.fill('[data-ap-felt="slutt"]', "18"); await p.press('[data-ap-felt="slutt"]', "Enter"); await vent();
sjekk((await tekst(".jk-merknad")).some((t) => t.includes("får ikke plass")), "ingen advarsel når planen ikke får plass");
// Egne ferier
await p.fill('[data-ap-felt="slutt"]', "25"); await p.press('[data-ap-felt="slutt"]', "Enter"); await vent();
await p.fill('[data-ap-felt="ferie"]', "41, 52, 53, 9, 12"); await p.press('[data-ap-felt="ferie"]', "Enter"); await vent();
sjekk(p.url().includes("ferie=41,52,53,9,12"), "ferieukene står ikke i adressen");
sjekk((await tekst(".ap-ferie, .ap-fri .ap-uketittel")).some((t) => t.startsWith("Uke 41 ")), "uke 41 er ikke ferie");

// Innstillingene huskes
await p.goto(`${ADR}/laerer/arsplan`); await vent();
sjekk(p.url().includes("start=33") && p.url().includes("ferie=41"), `innstillingene ble ikke husket: ${p.url()}`);

// Denne uken og denne måneden
await p.click('[data-ap-vis="uke"]'); await vent();
sjekk((await tekst(".ap-uke .ap-uketittel")).length === 1 && (await tekst(".ap-merke"))[0] === "Denne uken", "ukevisningen viser ikke én uke merket «Denne uken»");
sjekk((await tekst(".ap-nav strong"))[0] === "Uke 50", "ukevisningen viser ikke uke 50");
await p.click('[data-ap-flytt="1"]'); await vent();
sjekk((await tekst(".ap-nav strong"))[0] === "Uke 51", "neste uke er ikke uke 51");
await p.click('[data-ap-vis="maned"]'); await vent();
sjekk((await tekst(".ap-nav strong"))[0] === "Desember 2026", "månedsvisningen viser ikke desember 2026");
const des = await tekst(".ap-uke .ap-uketittel, .ap-ferie");
sjekk(["49", "50", "51", "52", "53"].every((u) => des.some((t) => t.startsWith(`Uke ${u} `))) && des.length === 5, `desember har ukene ${des}`);

// Elevlenken: uten innstillinger og lærernotater
await p.click('[data-ap-vis="uke"]'); await vent();
await p.click("[data-ap-del]"); await vent();
const lenke = await p.$eval("[data-ap-lenke]", (e) => e.value);
sjekk(lenke.includes("elev=1") && lenke.includes("vis=uke") && lenke.includes("start=33") && lenke.includes("aar=2026"), `elevlenken er ${lenke}`);
const e = await ctx.newPage(); e.on("pageerror", (x) => feil.push(x.message));
await e.clock.setFixedTime(new Date("2026-12-11T10:00:00"));
await e.goto(lenke); await e.waitForTimeout(100);
sjekk(!(await e.$(".ap-tilpass")) && !(await e.$("[data-ap-del]")), "elevvisningen har innstillinger eller delknapp");
sjekk(await e.$eval(".tekst.arsplan-laerer", (x) => x.hidden), "teksten til læreren vises for elevene");
sjekk(!(await e.$eval("#arsplan", (x) => x.textContent)).includes("Kraft"), "elevvisningen nevner Kraft (lærernotat)");
sjekk((await e.$$eval(".ap-uke:not(.ap-fri)", (x) => x.length)) === 1, "elevlenken med vis=uke viser ikke én uke");
await e.goto(lenke.replace("vis=uke", "vis=aar")); await e.waitForTimeout(100);
sjekk(!(await e.$(".ap-notat")), "elevvisningen viser forslag til vurdering");

// Fysikk 2: eksamensperioden lenker til eksamensøvingen
await p.click('[data-ap-vis="aar"]'); await vent();
await p.click('[data-ap-fag="f2"]'); await vent();
const f2 = await tekst(".ap-enhet .ap-navn");
sjekk(JSON.stringify(f2) === JSON.stringify(data.f2.map((x) => x.navn)), `Fysikk 2: enhetene er ${f2}`);
sjekk(await p.$$eval(".ap-enhet.ap-eksamen a", (a) => a.some((x) => x.getAttribute("href") === "../oppgaver/eksamen")), "eksamensperioden lenker ikke til tidligere eksamener");
sjekk(await p.$eval("#fag-valg", (s) => s.value) === "f2", "fagvalget i menyen fulgte ikke med");

// Mobil: ingen vannrett rulling
await p.setViewportSize({ width: 375, height: 800 }); await vent();
for (const d of await p.$$(".ap-enhet")) await d.evaluate((x) => { x.open = true; });
sjekk(await p.evaluate(() => document.documentElement.scrollWidth <= 376), "siden er bredere enn mobilskjermen");

// ---------- Lagrede planer ----------
// Databasen: anon kan ikke lese tabellen, feil nøkkel og ugyldige meldinger avvises
const sql = async (q, a = [], rolle = "anon") => { await db.exec(`set role ${rolle}`); try { return (await db.query(q, a)).rows; } finally { await db.exec("reset role"); } };
const avvist = async (q, a) => { try { await sql(q, a); return false; } catch (e) { return true; } };
const ny = (await sql("select fl_arsplan_lagre('f2', 'test', '{}'::jsonb, '{}'::jsonb) as r"))[0].r;
sjekk(/^[A-HJ-NP-Z2-9]{6}$/.test(ny.kode) && ny.nokkel.length === 64, `ny plan: ${JSON.stringify(ny)}`);
sjekk(await avvist("select * from fl_arsplaner"), "anon kan lese tabellen");
sjekk(await avvist("select fl_arsplan_oppdater($1, 'feil', 'x', '{}'::jsonb, '{}'::jsonb)", [ny.kode]), "feil nøkkel ble godtatt");
sjekk(await avvist("select fl_arsplan_slett($1, 'feil')", [ny.kode]), "slett med feil nøkkel ble godtatt");
sjekk(await avvist("select fl_arsplan_oppdater($1, $2, 'x', '{}'::jsonb, $3::jsonb)", [ny.kode, ny.nokkel, JSON.stringify({ "2026-50": "x".repeat(401) })]), "for lang melding ble godtatt");
sjekk(await avvist("select fl_arsplan_oppdater($1, $2, 'x', '{}'::jsonb, $3::jsonb)", [ny.kode, ny.nokkel, JSON.stringify({ "uke 50": "x" })]), "ugyldig uke i meldingene ble godtatt");
sjekk(await avvist("select fl_arsplan_lagre('f3', '', '{}'::jsonb, '{}'::jsonb)"), "ukjent fag ble godtatt");
sjekk(await avvist("select fl_arsplan_hent('ZZZZZZ')"), "ukjent kode ga ikke feil");
const iDb = async (kode) => (await sql("select navn, innst, notater from fl_arsplaner where kode = $1", [kode], "postgres"))[0];

// Læreren lagrer planen
await p.setViewportSize({ width: 1200, height: 900 });
await p.goto(`${ADR}/laerer/arsplan?fag=f1`); await vent();
await p.click(".ap-tilpass summary");
await p.fill('[data-ap-felt="slutt"]', "24"); await p.press('[data-ap-felt="slutt"]', "Enter"); await vent();
await p.click("[data-ap-lagre]"); await p.waitForSelector(".ap-lagret");
const kode = await p.$eval(".ap-kode", (e) => e.textContent);
sjekk(p.url().endsWith(`?plan=${kode}`), `adressen etter lagring er ${p.url()}`);
let rad = await iDb(kode);
sjekk(rad && rad.innst.start === 33 && rad.innst.slutt === 24 && rad.innst.ferie.join() === "41,52,53,9,12", `innstillingene på serveren: ${JSON.stringify(rad && rad.innst)}`);
const redig = await p.$eval("[data-ap-redig]", (e) => e.value);
sjekk(redig.includes(`?plan=${kode}#n=`), `redigeringslenken er ${redig}`);
// Navn og melding til elevene i uke 50 lagres av seg selv
await p.fill("[data-ap-navn]", "2STA"); await p.press("[data-ap-navn]", "Tab");
await p.click('[data-ap-meld="2026-50"]'); await vent();
await p.fill('[data-ap-meldtekst="2026-50"]', "Prøve torsdag i kapittel 1–5");
await p.click('[data-ap-meldlagre="2026-50"]');
await p.waitForFunction(() => document.querySelector("[data-ap-status]").textContent === "Lagret", null, { timeout: 5000 }).catch(() => {});
rad = await iDb(kode);
sjekk(rad.navn === "2STA" && rad.notater["2026-50"] === "Prøve torsdag i kapittel 1–5", `navn og melding på serveren: ${JSON.stringify(rad)}`);
// Endring etter at elevlenken er delt
await p.click("[data-ap-del]");
const elevlenke = await p.$eval("[data-ap-lenke]", (e) => e.value);
sjekk(elevlenke.endsWith(`?plan=${kode}&elev=1`), `elevlenken er ${elevlenke}`);
await p.fill('[data-ap-felt="slutt"]', "25"); await p.press('[data-ap-felt="slutt"]', "Enter");
await p.waitForFunction(() => document.querySelector("[data-ap-status]").textContent === "Lagret", null, { timeout: 5000 }).catch(() => {});
sjekk((await iDb(kode)).innst.slutt === 25, "endringen etter deling ble ikke lagret");

// Eleven (ny nettleser uten nøkkelen) ser siste versjon, navnet og meldingen, men kan ikke endre
const ctx2 = await b.newContext({ viewport: { width: 390, height: 900 } }); await rute(ctx2, db);
const e2 = await ctx2.newPage(); e2.on("pageerror", (x) => feil.push(x.message));
await e2.clock.setFixedTime(new Date("2026-12-11T10:00:00"));
await e2.goto(elevlenke.replace("&elev=1", "") + "&vis=uke"); await e2.waitForSelector(".ap-plan");
sjekk((await e2.$eval(".ap-tittel", (x) => x.textContent)).includes("2STA"), "elevvisningen viser ikke navnet på planen");
sjekk((await e2.$eval(".ap-melding", (x) => x.textContent)) === "Prøve torsdag i kapittel 1–5", "eleven ser ikke meldingen");
// Lagret: start 33, ferie i uke 41 og én uke ekstra til Krefter, så uke 50 er andre uke av Bevegelsesmengde og støt
sjekk((await e2.$eval(".ap-enhet .ap-navn", (x) => x.textContent)) === "Bevegelsesmengde og støt", "eleven ser ikke de lagrede innstillingene (uke 50)");
sjekk(Array.isArray(rad.innst.u) && rad.innst.u[i] === data.f1[i].uker + 1, "ukeantallene ble ikke lagret");
sjekk(!(await e2.$(".ap-tilpass, .ap-lagret, [data-ap-meld], [data-ap-del]")), "eleven kan endre planen");
sjekk(!(await e2.evaluate(() => localStorage.getItem("fysikklab-arsplaner"))), "elevens nettleser fikk en nøkkel");
// Redigeringslenken i en annen nettleser gir læreren tilgang, og nøkkelen forsvinner fra adressen
const ctx3 = await b.newContext({ viewport: { width: 1200, height: 900 } }); await rute(ctx3, db);
const l3 = await ctx3.newPage(); l3.on("pageerror", (x) => feil.push(x.message));
await l3.clock.setFixedTime(new Date("2026-12-11T10:00:00"));
await l3.goto(redig.replace("http://localhost:8765", ADR)); await l3.waitForSelector(".ap-lagret");
sjekk(!l3.url().includes("#n="), "nøkkelen står fortsatt i adressen");
sjekk(!!(await l3.$('[data-ap-meld="2026-50"]')), "redigeringslenken gir ikke tilgang til å skrive meldinger");
await l3.goto(`${ADR}/laerer/arsplan?fag=f1`); await l3.waitForSelector(".ap-plan");
sjekk((await l3.$eval(".ap-mine", (x) => x.textContent)).includes("2STA"), "planen står ikke under «Dine planer»");
// Ukjent kode
await e2.goto(`${ADR}/laerer/arsplan?plan=ZZZZZZ`); await e2.waitForSelector(".jk-merknad");
sjekk((await e2.$eval(".jk-merknad", (x) => x.textContent)).includes("Fant ingen plan"), "ukjent kode gir ikke en forståelig melding");
// Sletting
p.once("dialog", (d) => d.accept());
await p.click("[data-ap-slett]"); await p.waitForURL(/\?fag=f1/);
sjekk(!(await iDb(kode)), "planen ble ikke slettet");
sjekk(!(await p.evaluate((k) => (JSON.parse(localStorage.getItem("fysikklab-arsplaner")) || {})[k], kode)), "den slettede planen står fortsatt under «Dine planer»");

sjekk(feil.length === 0, "feil i konsollen: " + feil.join(" | "));
await b.close();
slutt("arsplan-nettleser");
