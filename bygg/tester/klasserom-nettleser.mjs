// Simuleringene og spillene slik de brukes i klasserommet, i Chrome: elev-PC og projektor, med og uten tavlemodus.
//   side         figuren og kontrollene synes samtidig: hele det første lerretet og startknappen er i vinduet når
//                figuren er rullet til toppen. Toppmenyen er på én linje, og siden kan ikke rulles sidelengs.
//   fullskjerm   knappen finnes, lerretene, panelet og startknappen er innenfor skjermen, og teksten i figuren er
//                stor nok. Etterpå, i et smalt vindu, står alt i samme rekkefølge som i HTML-en.
//   begge        tekst i figurene ligger ikke oppå annen tekst og er ikke kuttet.
// Visningene kjøres samtidig, så testen tar rundt ett minutt.
//   SIDER=gps,hr-diagram sjekker bare noen sider. VIS=pc,projektor-full velger visninger.
import fs from "fs";
import path from "path";
import { ROT, ADR, nettleser, rute, sjekk, slutt } from "./felles.mjs";
import { fang, les, MIN_PX } from "./lerrettekst.mjs";

const VISNINGER = {
  "pc": { b: 1366, h: 650 },
  "pc-tavle": { b: 1366, h: 650, tavle: true },
  "pc-tavle-full": { b: 1366, h: 768, tavle: true, full: true, utenAPI: true },   // vindusvarianten, der nettleseren ikke gir ekte fullskjerm
  "projektor-full": { b: 1920, h: 1080, full: true, minTekst: 14 },   // median i px
};
const UNNTAK = { "sim/tidslinje": "tidslinja er bredere enn skjermen og dras sidelengs" };
const UTEN_FIGUR = ["spill/index"];
const bare = process.env.SIDER?.split(","), vis = process.env.VIS?.split(",");
const sider = ["sim", "spill"].flatMap((m) => fs.readdirSync(path.join(ROT, m)).filter((f) => f.endsWith(".html") && !["siste-draape.html", "tidsmaskinen.html", "det-laaste-laboratoriet.html", "det-stengte-observatoriet.html"].includes(f)).map((f) => `${m}/${f.slice(0, -5)}`))   // Disse tre fyller alltid hele vinduet og har egne tester
  .filter((s) => !UTEN_FIGUR.includes(s) && (!bare || bare.some((b) => s.includes(b))));

// Rekkefølgen på alt i figurene, uten fullskjermknappen
const rekkefolge = () => [...document.querySelectorAll(".sim-side figure.sim, .treff-spill")].map((f) => [...f.children].filter((x) => !x.matches(".sim-knapper")).map((x) => x.tagName + "." + (x.id || x.className.replace(/ ?(mange|fs-start|fast)/g, ""))).join(" ")).join(" | ");

const b = await nettleser();
let antall = 0;
await Promise.all(Object.entries(VISNINGER).filter(([n]) => !vis || vis.includes(n)).map(async ([navn, v]) => {
  const ctx = await b.newContext({ viewport: { width: v.b, height: v.h } });
  await rute(ctx);
  await ctx.route("https://**", (r) => r.abort());
  await ctx.addInitScript(fang);
  if (v.tavle) await ctx.addInitScript(() => { try { localStorage.setItem("fysikklab-tavlemodus", "1"); } catch (e) { /* tom side */ } });
  if (v.utenAPI) await ctx.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(new Error("av")); });
  const igjen = [...sider];
  await Promise.all(Array.from({ length: 3 }, async () => {
    while (igjen.length) {
      const side = igjen.shift(), p = await ctx.newPage(), feil = (ok, t) => sjekk(ok, `${side} (${navn}): ${t}`);
      p.on("pageerror", (e) => feil(false, `JavaScript-feil: ${e.message}`));
      p.on("dialog", (d) => d.dismiss());
      try {
        await p.goto(`${ADR}/${side}`); await p.waitForTimeout(250);
        if (side === "spill/oppdrag") { await p.locator("#op-liste button").first().click(); await p.waitForTimeout(100); }
        const menyhoyde = await p.evaluate(() => document.querySelector(".topp").getBoundingClientRect().height);
        feil(menyhoyde < (v.tavle ? 100 : 80), `toppmenyen er ${Math.round(menyhoyde)} px høy (flere linjer?)`);
        const knapp = p.locator(".fullskjerm-knapp:visible").first();
        feil(await knapp.count() === 1, "fant ingen synlig fullskjermknapp");
        if (v.full) {
          await knapp.click();
          // Vent til siden er tegnet på nytt
          await p.waitForTimeout(300);
          await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        }
        const tekst = new Set(await p.evaluate(les, MIN_PX));
        const m = await p.evaluate((full) => {
          const fig = document.querySelector(full ? ".fullskjerm" : ".sim.spalter");
          const bredere = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          if (!fig) return { bredere, ingen: true };
          if (!full) fig.scrollIntoView({ block: "start", behavior: "instant" });
          const synlig = (x) => x.getClientRects().length, c = [...fig.querySelectorAll("canvas")].filter(synlig).map((x) => x.getBoundingClientRect());
          const start = [...fig.querySelectorAll(".sim-knapper .knapp:not(.lys)")].find(synlig), s = start && start.getBoundingClientRect(), panel = fig.querySelector(".fs-panel");
          const px = [];
          for (const [k, l] of window.__tekst) if (fig.contains(k) && synlig(k)) px.push(...l.map((x) => x.px * k.getBoundingClientRect().width / k.width));
          px.sort((a, d) => a - d);
          return { bredere, topp: fig.getBoundingClientRect().top, H: innerHeight, B: innerWidth, lerret: c.map((r) => [r.top, r.bottom, r.right]), start: s && [s.top, s.bottom], forBredt: panel ? panel.scrollWidth - panel.clientWidth : 0, median: px[px.length >> 1] };
        }, !!v.full);
        if (v.full && !m.ingen) feil(Math.abs(m.topp) < 1, `figuren begynner ${m.topp} px fra toppen av skjermen`);
        feil(m.bredere <= 1, `siden er ${m.bredere} px bredere enn skjermen`);
        const utenSpalter = ["sim/tidslinje", "sim/enheter", "sim/figurgenerator", "sim/kretstegner", "spill/oppdrag"].includes(side);
        if (m.ingen) feil(!v.full && utenSpalter, "figuren og kontrollene står ikke side om side");
        else {
          if (m.lerret.length) feil(m.lerret[0][0] >= -1 && m.lerret[0][1] <= m.H + 1, `det første lerretet går fra ${Math.round(m.lerret[0][0])} til ${Math.round(m.lerret[0][1])} px, men vinduet er ${m.H} px høyt`);
          if (v.full) feil(m.lerret.every(([, , h]) => h <= m.B + 1), "et lerret går utenfor skjermen til høyre");
          if (m.start) feil(m.start[0] >= 0 && m.start[1] <= m.H + 1, `startknappen slutter på ${Math.round(m.start[1])} px, men vinduet er ${m.H} px høyt`);
          feil(m.forBredt <= 1, `panelet er ${m.forBredt} px for smalt til innholdet`);
          if (v.minTekst && m.median && !UNNTAK[side]) feil(m.median >= v.minTekst, `teksten i figuren er bare ${m.median.toFixed(1)} px i fullskjerm`);
        }
        const gaar = await p.evaluate(() => {
          const k = [...document.querySelectorAll("main .sim .knapp, main .sim button")].find((x) => x.offsetParent && !x.disabled && /^(start|slipp|kast|kjør|send|skyt|vis livet|spill av)/i.test(x.textContent.trim()));
          if (k) k.click();
          return !!k;
        });
        if (gaar) for (let i = 0; i < 3; i++) { await p.waitForTimeout(300); for (const x of await p.evaluate(les, MIN_PX)) tekst.add(x); }
        if (!UNNTAK[side]) for (const x of [...tekst].slice(0, 6)) feil(false, x);
        if (v.full) {
          // Avslutt, gjør vinduet smalt og sammenlign med HTML-en
          await p.locator(".fs-topp button").click(); await p.waitForTimeout(150);
          feil(await p.locator(".fullskjerm").count() === 0, "fullskjermen ble ikke avsluttet");
          await p.setViewportSize({ width: 900, height: 800 }); await p.waitForTimeout(150);
          await p.waitForFunction(() => !document.querySelector(".sim.spalter"), null, { timeout: 5000 }).catch(() => {});   // 3D-sidene bruker litt tid når maskinen er opptatt
          const na = await p.evaluate(rekkefolge), html = await p.evaluate(async ([f]) => {
            const d = new DOMParser().parseFromString(await (await fetch(location.href)).text(), "text/html");
            return new Function("document", `return (${f})()`)(d);
          }, [rekkefolge.toString()]);
          feil(na === html, `rekkefølgen er endret etter fullskjerm:\n      ${na}\n      ${html}`);
        }
      } catch (e) { feil(false, e.message.split("\n")[0]); }
      await p.close(); antall++;
    }
  }));
  await ctx.close();
}));
await b.close();
slutt(`klasserom-nettleser: ${antall} sidevisninger`);
