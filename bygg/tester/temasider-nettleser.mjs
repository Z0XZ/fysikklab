// Temasidene (tema/), fagsidene (fysikk-1 og fysikk-2) og lenkene rett til et oppdrag:
//   1. Alt som står under et tema på oversiktssidene, står også på temasiden, og ingen kort står to ganger.
//   2. Alle temasidene kan nås fra fagsiden, og naboene henger sammen i samme rekkefølge.
//   3. spill/oppdrag?oppdrag=<id> starter riktig oppdrag uten å vise lista.
//   4. Gamle lenker til fysikk-1 og fysikk-2 med filter går fortsatt til simuleringene.
import fs from "fs";
import path from "path";
import { ROT, ADR, lastOppdrag, nettleser, rute, sjekk, slutt } from "./felles.mjs";

const les = (s) => fs.readFileSync(path.join(ROT, s + ".html"), "utf8");
const ren = (t) => t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
const slug = (t) => t.toLowerCase().replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-");
const { LISTE } = lastOppdrag();

// 1. Kortene på oversiktssidene
const iTema = {};
for (const side of ["simuleringer", "undervisningsopplegg", "programmering"])
  for (const blokk of les(side).replace(/<\/a><a class="sim-kort sim-3d"/g, '</a></li><li><a class="sim-kort"').split('<div class="tema-blokk"').slice(1)) {
    const h2 = ren(blokk.match(/<h2>(.*?)<\/h2>/)[1]), navn = h2.includes(" · ") ? h2.split(" · ")[1] : null;
    for (const [, attr, sti] of blokk.matchAll(/<li([^>]*)><a class="sim-kort" href="([^"]+)"/g)) {
      const egne = attr.match(/data-tema="([^"]+)"/)?.[1].split("|").filter((t) => t !== "Fysikkspill") || [];
      for (const t of new Set([...(navn ? [navn] : []), ...egne])) if (sti !== "spill/oppdrag") (iTema[t] ||= new Set()).add(sti);
    }
  }
for (const [, t, sti] of les("spill/index").matchAll(/<li[^>]*data-tema="([^"]+)"[^>]*><a class="sim-kort" href="([^"]+)"/g)) if (sti !== "oppdrag") for (const x of t.split("|")) (iTema[x] ||= new Set()).add("spill/" + sti);
const filer = fs.readdirSync(path.join(ROT, "tema")).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
sjekk(JSON.stringify(Object.keys(iTema).map(slug).sort()) === JSON.stringify(filer.sort()), "temaene på oversiktssidene er ikke de samme som i tema/");
for (const [tema, stier] of Object.entries(iTema)) {
  const s = les("tema/" + slug(tema)).split('<main id="innhold">')[1].split("</main>")[0];
  const lenker = [...s.matchAll(/<a [^>]*href="\.\.\/((?:sim|opplegg|programmering|spill|oppgaver)\/[^"]+)"/g)].map((m) => m[1]);
  for (const sti of stier) sjekk(lenker.includes(sti), `${tema}: ${sti} mangler på temasiden`);
  const dobbel = lenker.filter((l, i) => l.startsWith("oppgaver/") ? false : lenker.indexOf(l) !== i);
  sjekk(!dobbel.length, `${tema}: står to ganger: ${dobbel}`);
  sjekk((s.match(/<ol class="te-start"[\s\S]*?<\/ol>/)[0].match(/<li>/g) || []).length === 3, `${tema}: «Start her» skal ha tre steg`);
  for (const [, id] of s.matchAll(/class="te-hopp"[\s\S]*?<\/nav>/g).next().value[0].matchAll(/href="#([^"]+)"/g)) sjekk(s.includes(`id="${id}"`), `${tema}: #${id} finnes ikke`);
  for (const o of LISTE) sjekk(o.tema.split("|").includes(tema) === lenker.includes(`spill/oppdrag?oppdrag=${o.id}`), `${tema}: feil oppdrag (${o.id})`);
  sjekk(!lenker.includes("spill/oppdrag"), `${tema}: lenker til hele oppdragslista`);
}
for (const o of LISTE) for (const t of o.tema.split("|")) sjekk(iTema[t], `oppdraget ${o.id} har et ukjent tema: ${t}`);

// 2. Fagsidene og naboene
for (const [fag, antall] of [["fysikk-1", 10], ["fysikk-2", 10]]) {
  const rekke = [...les(fag).matchAll(/href="tema\/([^"]+)"/g)].map((m) => m[1]);
  sjekk(rekke.length === antall && new Set(rekke).size === antall, `${fag} har ${rekke.length} temaer`);
  rekke.forEach((t, i) => {
    const nabo = [...les("tema/" + t).match(/<nav class="te-naboer"[\s\S]*?<\/nav>/)[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const riktig = [rekke[i - 1], `../${fag}`, rekke[i + 1]].filter(Boolean);
    sjekk(JSON.stringify(nabo) === JSON.stringify(riktig), `tema/${t}: naboene er ${nabo}`);
  });
}

const b = await nettleser(), feil = [];
const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); await rute(ctx);
const p = await ctx.newPage(); p.on("pageerror", (e) => feil.push(e.message));
// 3. Rett til oppdraget
const synlig = (s) => p.locator(s).isVisible();
for (const o of LISTE) {
  await p.goto(`${ADR}/spill/oppdrag?oppdrag=${o.id}`);
  sjekk((await p.textContent("#op-tittel")) === o.navn && (await synlig("#op-spill")) && !(await synlig("#op-liste-del")), `?oppdrag=${o.id} startet ikke «${o.navn}» direkte`);
}
await p.click("#op-tilbake");
sjekk((await synlig("#op-liste-del")) && !(await synlig("#op-spill")) && !p.url().includes("oppdrag="), "«Avbryt oppdraget» viser ikke lista");
await p.click('#op-liste [data-id="hytta"]');
sjekk(p.url().includes("oppdrag=hytta"), "adressen følger ikke oppdraget fra lista");
await p.goto(`${ADR}/spill/oppdrag?oppdrag=finnesikke`);
sjekk((await synlig("#op-liste-del")) && !(await synlig("#op-spill")), "en ukjent id skal gi lista");
// 4. Gamle lenker
await p.goto(`${ADR}/fysikk-1?tema=krefter`); await p.waitForURL(/simuleringer\?fag=f1&tema=krefter/, { timeout: 5000 }).catch(() => sjekk(false, `fysikk-1?tema=krefter endte på ${p.url()}`));
// Bredden og bildene på alle sidene på PC
for (const side of ["fysikk-1", "fysikk-2", ...filer.map((f) => "tema/" + f)]) {
  await p.goto(`${ADR}/${side}`);
  const r = await p.evaluate(() => ({ bred: document.documentElement.scrollWidth - innerWidth, uten: [...document.querySelectorAll("main img:not([loading])")].filter((i) => !i.complete || !i.naturalWidth).length }));
  sjekk(r.bred <= 0, `${side} kan rulles sidelengs`); sjekk(!r.uten, `${side}: et bilde mangler`);
}
sjekk(!feil.length, "feil i nettleseren: " + feil.join(" | "));
await b.close();
slutt("temasider-nettleser");
