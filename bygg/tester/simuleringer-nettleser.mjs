// Oversikten over simuleringene: alle sidene i sim/ er med, lista er kort på PC, hele kortene vises med tema eller søk,
// 3D-lenkene virker, og temaene står i samme rekkefølge som på fagsidene.
import fs from "fs";
import path from "path";
import { ROT, ADR, nettleser, rute, sjekk, slutt } from "./felles.mjs";

const LAERER = ["figurgenerator", "kretstegner"];   // står på Til læreren
const les = (s) => fs.readFileSync(path.join(ROT, s), "utf8"), side = les("simuleringer.html");
const lenker = [...side.matchAll(/<a class="sim-kort[^"]*" href="sim\/([^"]+)"/g)].map((m) => m[1]);
for (const f of fs.readdirSync(path.join(ROT, "sim")).filter((x) => x.endsWith(".html")).map((x) => x.slice(0, -5)))
  sjekk(LAERER.includes(f) || lenker.filter((l) => l === f).length === 1 || /http-equiv="refresh"|noindex/.test(les(`sim/${f}.html`)), `sim/${f} står ${lenker.filter((l) => l === f).length} ganger på oversikten`);
const temaer = [...side.matchAll(/<h2><a href="tema\/([^"]+)"/g)].map((m) => m[1]);
sjekk(JSON.stringify(temaer) === JSON.stringify(["fysikk-1.html", "fysikk-2.html"].flatMap((f) => [...les(f).matchAll(/href="tema\/([^"]+)"/g)].map((m) => m[1]))), "temaene står ikke i samme rekkefølge som på fagsidene");

const b = await nettleser(), feil = [];
const ny = async (viewport) => { const c = await b.newContext({ viewport }); await rute(c); const p = await c.newPage(); p.on("pageerror", (e) => feil.push(e.message)); return p; };
const p = await ny({ width: 1366, height: 768 });
const synlige = () => p.$$eval(".sim-kort-liste > li", (l) => l.filter((x) => !x.hidden && !x.closest("[hidden]")).length);
await p.goto(`${ADR}/simuleringer?fag=alle`); await p.waitForSelector(".filter");
const skjermer = await p.evaluate(() => document.documentElement.scrollHeight / innerHeight), alle = await synlige();
sjekk(skjermer < 6, `siden er ${skjermer.toFixed(1)} skjermer lang på PC`);
sjekk(!(await p.locator(".sim-kort-tekst > span:nth-child(2)").first().isVisible()), "beskrivelsene vises i den kompakte lista");
await p.click('.filter [data-fag="f2"]');
// Kort som hører til begge fagene, blir stående under temaet sitt i Fysikk 1
sjekk(!(await p.locator('a[href="sim/vognstot"]').isVisible()) && (await p.locator('a[href="sim/luftmotstand"]').isVisible()) && (await p.locator('a[href="sim/satellittbaner"]').isVisible()) && (await synlige()) < alle, "faget filtrerer ikke");
await p.click('.filter [data-tema="gravitasjon"]');
sjekk(await p.locator('a[href="sim/satellittbaner"] .sim-kort-tekst > span:nth-child(2)').isVisible() && await p.locator('a[href="sim/3d-satellittbane"] .sim-kort-tekst > span:nth-child(2)').isVisible(), "hele kortene vises ikke når et tema er valgt");
await p.click('.filter [data-tema=""]'); await p.fill("#filter-sok", "stå stille over Norge");
sjekk((await synlige()) === 1, "søket finner ikke teksten på et 3D-kort");
await p.fill("#filter-sok", ""); await p.click('.filter [data-fag=""]');
for (const h of await p.$$eval(".sim-3d", (l) => l.map((a) => a.getAttribute("href")))) {
  await p.goto(`${ADR}/simuleringer`); const a = p.locator(`.sim-3d[href="${h}"]`); await a.click({ timeout: 3000 }).catch(() => sjekk(false, `3D-lenken til ${h} kan ikke klikkes`));
  sjekk(p.url().endsWith(h), `3D-lenken gikk til ${p.url()}, ikke ${h}`);
}
await p.goto(`${ADR}/simuleringer?tema=fysikkspill`); await p.waitForURL(/\/spill\/$/, { timeout: 5000 }).catch(() => sjekk(false, "den gamle lenken til spillene virker ikke"));
for (const [w, h] of [[1920, 1080], [1366, 768], [1000, 800], [820, 1100], [390, 844]]) {
  const q = await ny({ width: w, height: h });
  for (const s of ["", "?tema=magnetiske-felt-og-krefter"]) {
    await q.goto(`${ADR}/simuleringer${s}`); await q.waitForSelector(".filter");
    const r = await q.evaluate(() => ({ bred: document.documentElement.scrollWidth - innerWidth, kutt: [...document.querySelectorAll(".sim-kort-liste > li:not([hidden])")].filter((l) => l.scrollWidth > l.clientWidth + 1 && getComputedStyle(l).display !== "contents").map((l) => l.textContent.slice(0, 30)) }));
    sjekk(r.bred <= 0 && !r.kutt.length, `${w} px ${s}: for bredt (${r.bred} px) ${r.kutt}`);
  }
}
sjekk(!feil.length, "feil i nettleseren: " + feil.join(" | "));
console.log(`  ${lenker.length} simuleringer, ${skjermer.toFixed(1)} skjermer på PC`);
await b.close();
slutt("simuleringer-nettleser");
