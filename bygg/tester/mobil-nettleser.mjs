// Figurene og sidene på mobil og bred skjerm, i Chrome:
//   1. Tekst i lerretene ligger ikke oppå annen tekst, er ikke kuttet i kanten og er minst 9 px høy.
//      Sjekkes i startbildet og mens simuleringen går (startknappen trykkes, og flere bilder leses).
//   2. Ingen side kan rulles sidelengs på mobil.
// Mobil og bred skjerm kjøres samtidig, så testen tar under ett minutt.
// Teksten måles ved å fange opp fillText. Kjente unntak står i UNNTAK, med grunn.
//   VIS=1 viser alle feilene. SIDER=hr-diagram,millikan sjekker bare noen sider.
import fs from "fs";
import path from "path";
import { ROT, ADR, nettleser, rute, sjekk, slutt } from "./felles.mjs";
import { fang, les, SKJERMER, MIN_PX } from "./lerrettekst.mjs";

const UNNTAK = {
  "sim/tidslinje": "tidslinja er bredere enn skjermen og dras sidelengs",
};
const bare = process.env.SIDER ? process.env.SIDER.split(",") : null;
const med = (s) => !bare || bare.some((b) => s.includes(b));
const html = (mappe) => fs.readdirSync(path.join(ROT, mappe)).filter((f) => f.endsWith(".html")).map((f) => (mappe === "." ? "" : mappe + "/") + f.replace(/\.html$/, "")).filter(med).sort();
const figurer = [...html("sim"), ...html("spill")];
const andre = [".", "tema", "opplegg", "oppgaver", "avstemning", "laerer"].filter((m) => fs.existsSync(path.join(ROT, m))).flatMap(html);

const b = await nettleser();
let sjekket = 0;
async function koe(ctx, liste, antall, gjor) {
  const igjen = [...liste];
  await Promise.all(Array.from({ length: antall }, async () => {
    while (igjen.length) {
      const side = igjen.shift(), p = await ctx.newPage();
      p.on("dialog", (d) => d.dismiss());
      p.on("pageerror", (e) => sjekk(false, `${side}: JavaScript-feil: ${e.message}`));
      try { await gjor(p, side); } catch (e) { sjekk(false, `${side}: ${e.message.split("\n")[0]}`); }
      await p.close(); sjekket++;
    }
  }));
}
const rullbar = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

await Promise.all(Object.entries(SKJERMER).map(async ([navn, valg]) => {
  const ctx = await b.newContext(valg);
  await rute(ctx);
  await ctx.route("https://**", (r) => r.abort());
  await ctx.addInitScript(fang);
  await koe(ctx, figurer, 6, async (p, side) => {
    await p.goto(`${ADR}/${side}`); await p.waitForTimeout(300);
    const funn = new Map((await p.evaluate(les, MIN_PX)).map((x) => [x, "startbildet"]));
    // Start simuleringen (første synlige knapp som starter noe) og les flere bilder mens den går
    const start = await p.evaluate(() => {
      const k = [...document.querySelectorAll("main .sim .knapp, main .sim button")].find((x) => x.offsetParent && !x.disabled && /^(start|slipp|kast|kjør|send|skyt|vis livet|spill av)/i.test(x.textContent.trim()));
      if (k) k.click();
      return !!k;
    });
    if (start) for (let i = 0; i < 5; i++) {
      await p.waitForTimeout(350);
      for (const x of await p.evaluate(les, MIN_PX)) if (!funn.has(x)) funn.set(x, "mens den går");
    }
    if (!UNNTAK[side]) for (const [x, naar] of [...funn].slice(0, 6)) sjekk(false, `${side} (${navn}, ${naar}): ${x}`);
    if (navn === "mobil") { const d = await rullbar(p); sjekk(d <= 1, `${side} (mobil): siden er ${d} px bredere enn skjermen`); }
  });
  if (navn === "mobil") await koe(ctx, andre, 6, async (p, side) => {
    await p.goto(`${ADR}/${side === "programmering" ? "programmering.html" : side}`); await p.waitForTimeout(150);
    const d = await rullbar(p); sjekk(d <= 1, `${side} (mobil): siden er ${d} px bredere enn skjermen`);
  });
  await ctx.close();
}));
await b.close();
slutt(`mobil-nettleser: ${sjekket} sidevisninger`);
