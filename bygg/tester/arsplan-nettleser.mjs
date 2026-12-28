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
  sjekk(fs.existsSync(path.join(ROT, r.h.split("?")[0] + ".html")), `${f} ${e.navn}: ${r.h} finnes ikke`);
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
  sjekk(h.startsWith("../") && fs.existsSync(path.join(ROT, h.slice(3).split("?")[0] + ".html")), `død lenke ${h}`);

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

// ---------- Prøver ----------
// Standardplanen for Fysikk 1 2026–27 (start uke 34, ferie 40, 52, 53, 8, 12): halvårsvurderingen er i uke 51.
const ctx4 = await b.newContext({ viewport: { width: 1200, height: 900 } }); await rute(ctx4, db);
const q = await ctx4.newPage(); q.on("pageerror", (x) => feil.push(x.message));
await q.clock.setFixedTime(new Date("2026-12-11T10:00:00"));
const uker = async () => Object.fromEntries(await q.$$eval(".ap-enhet", (d) => d.map((x) => [x.querySelector(".ap-navn").textContent, x.querySelector(".ap-uker").textContent])));
const sett = async (sel, verdi) => { await q.fill(sel, String(verdi)); await q.press(sel, "Enter"); await q.waitForTimeout(60); };
const varsler = () => q.$$eval(".jk-merknad", (e) => e.map((x) => x.textContent));
const HALV = data.f1.findIndex((x) => x.navn === "Halvårsvurdering");
const BEVM = data.f1.findIndex((x) => x.navn === "Bevegelsesmengde og støt");
const INTRO = data.f1.findIndex((x) => x.navn === "Introduksjon til fysikk");
await q.goto(`${ADR}/laerer/arsplan?fag=f1`); await q.waitForSelector(".ap-plan");
sjekk((await uker())["Halvårsvurdering"] === "Uke 51", "halvårsvurderingen er ikke i uke 51 i standardplanen");
await q.click(".ap-tilpass summary");
// Lås halvårsvurderingen til uke 50: temaene 1–5 får 14 uker i stedet for 15 (største rest: 1, 4, 4, 3, 2)
await sett(`[data-ap-las="${HALV}"]`, 50);
let u = await uker();
const ventet = { "Introduksjon til fysikk": "Uke 35", "Rettlinjet bevegelse": "Uke 36–39", "Krefter": "Uke 41–44", "Mekanisk energi": "Uke 45–47", "Bevegelsesmengde og støt": "Uke 48–49", "Halvårsvurdering": "Uke 50" };
for (const [n, t] of Object.entries(ventet)) sjekk(u[n] === t, `låst til uke 50: ${n} er ${u[n]}, ventet ${t}`);
sjekk((await q.$$eval(".ap-tilpasset", (e) => e.length)) === 1, "tabellen viser ikke at ett tema er tilpasset");
sjekk(q.url().includes(`las=${HALV}-50`), "låsen står ikke i adressen");
sjekk((await q.$eval(".ap-enhet.ap-vurdering .ap-pensum", (x) => x.textContent)).includes("Introduksjon til fysikk til og med Bevegelsesmengde og støt (5 temaer)"), "halvårsvurderingen viser ikke pensum");
// Ferie og for lite tid gir varsel
await sett(`[data-ap-las="${HALV}"]`, 40);
sjekk((await varsler()).some((t) => t.includes("uke 40") && t.includes("ferie")), "ingen varsel når prøven er låst til en ferieuke");
await sett(`[data-ap-las="${HALV}"]`, 38);
sjekk((await varsler()).some((t) => t.startsWith("For lite tid før Halvårsvurdering")), "ingen varsel når det er for lite tid");
await sett(`[data-ap-las="${HALV}"]`, 50);
sjekk((await varsler()).length === 0, `varsler etter gyldig lås: ${await varsler()}`);
// Kapittelprøve midt i Krefter i uke 43: tar uka, og temaene før halvårsvurderingen får 13 uker (1, 3, 4, 3, 2)
await q.click("[data-ap-pny]"); await q.waitForTimeout(60);
await sett('[data-ap-pf="n"][data-k="0"]', "Kapittelprøve i krefter");
await sett('[data-ap-pf="u"][data-k="0"]', 43);
u = await uker();
const ventet2 = { "Rettlinjet bevegelse": "Uke 36–38", "Krefter": "Uke 39–44", "Mekanisk energi": "Uke 45–47", "Bevegelsesmengde og støt": "Uke 48–49", "Halvårsvurdering": "Uke 50" };
for (const [n, t] of Object.entries(ventet2)) sjekk(u[n] === t, `med kapittelprøve i uke 43: ${n} er ${u[n]}, ventet ${t}`);
const krefter = await q.$$eval(".ap-enhet", (d) => d.find((x) => x.querySelector(".ap-navn").textContent === "Krefter").querySelectorAll(".ap-uke:not(.ap-fri):not(.ap-proveuke)").length);
sjekk(krefter === 4, `Krefter har ${krefter} undervisningsuker, ventet 4`);
const rad43 = await q.$eval(".ap-proveuke", (x) => ({ t: x.textContent, h: x.querySelector(".ap-pensum a").getAttribute("href") }));
sjekk(rad43.t.includes("Uke 43") && rad43.t.includes("Kapittelprøve i krefter") && rad43.t.includes("Introduksjon til fysikk til og med deler av Krefter"), `prøveuka: ${rad43.t}`);
const kap43 = new URL(rad43.h, ADR + "/laerer/").searchParams;
sjekk(kap43.get("kap") === "Målinger og usikkerhet|Rettlinjet bevegelse|Krefter" && kap43.get("fag") === "f1" && kap43.get("tittel") === "Kapittelprøve i krefter", `lenken til Lag prøve: ${rad43.h}`);
// Pensum fra Rettlinjet bevegelse
await q.selectOption('[data-ap-pf="f"][data-k="0"]', String(INTRO + 1)); await q.waitForTimeout(60);
sjekk((await q.$eval(".ap-proveuke .ap-pensum", (x) => x.textContent)).includes("Rettlinjet bevegelse og deler av Krefter"), "pensum fra Rettlinjet bevegelse vises ikke");
// Egen heldagsprøve med pensum til og med Bevegelsesmengde i uke 50, uten låst halvårsvurdering
await sett(`[data-ap-las="${HALV}"]`, "");
await q.click("[data-ap-pslett=\"0\"]"); await q.waitForTimeout(60);
await q.click("[data-ap-pny]"); await q.waitForTimeout(60);
await sett('[data-ap-pf="n"][data-k="0"]', "Heldagsprøve");
await q.selectOption('[data-ap-pf="t"][data-k="0"]', String(BEVM)); await q.waitForTimeout(60);
await sett('[data-ap-pf="u"][data-k="0"]', 50);
u = await uker();
sjekk(u["Bevegelsesmengde og støt"] === "Uke 48–49" && u["Halvårsvurdering"] === "Uke 51", `heldagsprøve i uke 50: ${JSON.stringify(u)}`);
const boks = await q.$eval(".ap-proveboks", (x) => x.textContent);
sjekk(boks.includes("Uke 50") && boks.includes("Heldagsprøve") && boks.includes("(5 temaer)"), `heldagsprøven: ${boks}`);
// Lenken til Lag prøve krysser av kapitlene
const lenkeHd = await q.$eval(".ap-proveboks .ap-pensum a", (x) => x.href);
const hd = await ctx4.newPage(); hd.on("pageerror", (x) => feil.push(x.message));
await hd.goto(lenkeHd); await hd.waitForSelector('[data-velgfag="f1"] [data-kap]');
const kryss = await hd.$$eval('[data-velgfag="f1"] [data-kap]', (b) => b.filter((x) => x.checked).map((x) => x.dataset.kap));
sjekk(JSON.stringify(kryss) === JSON.stringify(["Målinger og usikkerhet", "Rettlinjet bevegelse", "Krefter", "Energi", "Bevegelsesmengde"]), `Lag prøve krysset av ${kryss}`);
sjekk(await hd.$eval("#hd-tittel", (x) => x.value) === "Heldagsprøve", "tittelen fulgte ikke med til Lag prøve");
await hd.close();
// Elevlenken viser prøvene, men ikke varsler og låser
await q.click("[data-ap-del]");
const elevLenkeQ = await q.$eval("[data-ap-lenke]", (x) => x.value);
const eq = await ctx2.newPage(); eq.on("pageerror", (x) => feil.push(x.message));
await eq.clock.setFixedTime(new Date("2026-12-11T10:00:00"));
await eq.goto(elevLenkeQ.replace("http://localhost:8765", ADR)); await eq.waitForSelector(".ap-plan");
sjekk((await eq.$eval(".ap-proveboks", (x) => x.textContent)).includes("Heldagsprøve"), "eleven ser ikke heldagsprøven");
sjekk((await eq.$eval(".ap-proveboks a", (x) => x.textContent)) === "Øv til prøven", "eleven får ikke lenken «Øv til prøven»");
// Prøvene lagres i en lagret plan
await q.click("[data-ap-lagre]"); await q.waitForSelector(".ap-lagret");
const kodeQ = await q.$eval(".ap-kode", (x) => x.textContent);
const innstQ = (await iDb(kodeQ)).innst;
sjekk(Array.isArray(innstQ.p) && innstQ.p[0].n === "Heldagsprøve" && innstQ.p[0].u === 50 && innstQ.p[0].t === BEVM, `prøvene i den lagrede planen: ${JSON.stringify(innstQ.p)}`);
await eq.goto(`${ADR}/laerer/arsplan?plan=${kodeQ}`); await eq.waitForSelector(".ap-plan");
sjekk((await eq.$eval(".ap-proveboks", (x) => x.textContent)).includes("Uke 50"), "den lagrede planen viser ikke heldagsprøven");

sjekk(feil.length === 0, "feil i konsollen: " + feil.join(" | "));
await b.close();
slutt("arsplan-nettleser");
