// Fagfilmene (bygg/filmer.py): når de er skjult, finnes de bare på laerer/filmer. Der virker hver film for seg.
import fs from "fs"; import path from "path"; import { execFileSync } from "child_process"; import { nettleser, rute, ROT, ADR, sjekk, slutt } from "./felles.mjs";
const py = (k) => execFileSync("python3", ["-c", "import sys; sys.dont_write_bytecode = True; sys.path.insert(0, 'bygg'); import filmer as F, json; " + k], { cwd: ROT, encoding: "utf8" }), synlige = py("print(F.SYNLIGE)").trim() === "True", filmer = JSON.parse(py("print(json.dumps(list(F.PAA.values())))"));
const les = (f) => fs.readFileSync(path.join(ROT, f), "utf8"), alle = []; for (const m of ["", "sim", "opplegg", "tema", "laerer", "oppgaver"]) for (const f of fs.readdirSync(path.join(ROT, m))) if (f.endsWith(".html") && !(m === "laerer" && f === "filmer.html")) alle.push(path.join(m, f));
for (const f of alle) { const s = les(f).replace(/<!--film:.*?-->/g, ""), treff = /film\/(?!klipp|draape)[a-z-]+\.(mp4|webp)|#film"|id="film"|laerer\/filmer|href="filmer"/.test(s); if (!synlige) sjekk(!treff, `${f} viser eller lenker til en film`); }
for (const f of ["sok.json", "sitemap.xml", "nytt.xml"]) sjekk(!/laerer\/filmer|#film/.test(les(f)), `${f} har med filmsiden`);
// Bryteren tar alt fram igjen og bort igjen uten å endre noe annet
py(`
for s in list(F.PAA) + ['opplegg/lengdekontraksjon', 'opplegg/rekyl-vogner']:
    a = open(s + '.html', encoding='utf-8').read(); F.SYNLIGE = True; b = F.sett(a); F.SYNLIGE = False; c = F.sett(b)
    assert ('<video' in b or '#film' in b) and '<!--film:' not in b and (${synlige ? "True" : "a == c"}), s`);
const b = await nettleser(), x = await b.newContext({ viewport: { width: 1366, height: 768 } }); await rute(x); const p = await x.newPage(); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
await p.goto(ADR + "/laerer/filmer"); sjekk(await p.locator("figure.film video").count() === filmer.length && /noindex/.test(await p.locator("meta[name=robots]").getAttribute("content")) && /Testfase/.test(await p.textContent("main")), "siden til gjennomsyn");
const S = p.locator(".film-gjennomsyn"); await S.nth(2).locator('[data-film="en"]').click(); sjekk(/-en\.mp4$/.test(await S.nth(2).locator("source").getAttribute("src")) && !/-en/.test(await S.nth(1).locator("source").getAttribute("src")), "språket i én film"); await S.nth(1).locator("summary").click(); sjekk(await S.nth(1).locator('[data-film-tekst="no"]').isVisible(), "språket i én film endrer teksten til en annen");
if (process.env.S) await p.screenshot({ path: process.env.S + "/filmer.png" });
for (const w of [1366, 390]) { await p.setViewportSize({ width: w, height: 800 }); sjekk(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `for bred på ${w}`); } await b.close(); slutt("filmer-nettleser");
