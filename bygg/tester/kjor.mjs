// Kjører alle testene for fysikklab.no. Se README.md.
//   node kjor.mjs           alt (tar et par minutter)
//   node kjor.mjs --rask    uten nettlesertestene (under ett minutt)
import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { ROT, CHROME } from "./felles.mjs";

const HER = path.join(ROT, "bygg/tester");
const rask = process.argv.includes("--rask");
if (!fs.existsSync(path.join(HER, "node_modules/@electric-sql/pglite"))) {
  console.log("Mangler pakkene. Kjør først: cd bygg/tester && npm install"); process.exit(1);
}
const chrome = fs.existsSync(CHROME);

function kjor(navn, kommando, args, sjekkUt) {
  const t0 = Date.now();
  const r = spawnSync(kommando, args, { cwd: HER, encoding: "utf8", maxBuffer: 50e6 });
  const ut = (r.stdout || "") + (r.stderr || "");
  const ok = r.status === 0 && (!sjekkUt || sjekkUt(ut));
  console.log(`${ok ? "✓" : "✗"} ${navn} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (!ok) console.log(ut.split("\n").map((l) => "    " + l).join("\n"));
  return ok;
}
const steg = [
  // Bygger siden to ganger. Andre gang skal ingenting endres (ellers er byggingen ikke stabil).
  ["Bygging (to ganger, andre gang 0 endret)", () => kjor("Bygging 1", "python3", [path.join(ROT, "bygg/bygg.py")]) && kjor("Bygging 2: 0 endret", "python3", [path.join(ROT, "bygg/bygg.py")], (ut) => / 0 endret/.test(ut))],
  ["Lenker og sitemap", () => kjor("Lenker og sitemap", "python3", ["lenker.py"])],
  ["Konkurransen: spill.sql mot brettene", () => kjor("Konkurransen: spill.sql mot brettene", "node", ["spill-sql.mjs"])],
  ["Spørringen som sjekker SQL-filene", () => kjor("Spørringen som sjekker SQL-filene", "node", ["sql-sjekk.mjs"])],
  ["Det låste laboratoriet: tallene", () => kjor("Det låste laboratoriet: tallene", "node", ["laas.mjs"])],
  ["Tavlerommet: tallene", () => kjor("Tavlerommet: tallene", "node", ["laas-tavle.mjs"])],
  ["Mørkerommet: tallene", () => kjor("Mørkerommet: tallene", "node", ["laas-moerke.mjs"])],
  ["Blyrommet: tallene", () => kjor("Blyrommet: tallene", "node", ["laas-bly.mjs"])],
  ["Maskinen: tallene", () => kjor("Maskinen: tallene", "node", ["laas-maskin.mjs"])],
  ["Det stengte observatoriet: tallene", () => kjor("Det stengte observatoriet: tallene", "node", ["obs.mjs"])],
  ["Det låste laboratoriet: gruppekoden", () => kjor("Det låste laboratoriet: gruppekoden", "node", ["laas-kode.mjs"])],
  ["Siste dråpe: formlene mot spillet", () => kjor("Siste dråpe: formlene mot spillet", "node", ["draape.mjs"])],
  ["Siste dråpe: opplåsing, krystaller og lagringskode", () => kjor("Siste dråpe: opplåsing, krystaller og lagringskode", "node", ["draape-lager.mjs"])],
  ["Siste dråpe: krana", () => kjor("Siste dråpe: krana", "node", ["draape-krana.mjs"])],
  ["Siste dråpe: ukens oppdrag", () => kjor("Siste dråpe: ukens oppdrag", "node", ["draape-uke.mjs"])],
  ["Siste dråpe: brettene i kapittel 3 og 4", () => kjor("Siste dråpe: brettene i kapittel 3 og 4", "node", ["draape-verdener.mjs"])],
  ["Siste dråpe: regneprøvene", () => kjor("Siste dråpe: regneprøvene", "node", ["draape-prove.mjs"])],
  ["Vanlige feil gir ikke poeng", () => kjor("Vanlige feil gir ikke poeng", "node", ["feilmetoder.mjs"])],
  ["Oppgavegeneratoren, banken og Udir-settene", () => kjor("Oppgavegeneratoren, banken og Udir-settene", "node", ["oppgaver.mjs"])],
];
if (!rask && chrome) steg.push(
  ["Spillsidene i Chrome", () => kjor("Spillsidene i Chrome", "node", ["spill-nettleser.mjs"])],
  ["Siste dråpe i Chrome", () => kjor("Siste dråpe i Chrome", "node", ["draape-nettleser.mjs"])],
  ["Siste dråpe: hangaren og øktene i Chrome", () => kjor("Siste dråpe: hangaren og øktene i Chrome", "node", ["draape-hangar-nettleser.mjs"])],
  ["Siste dråpe: å fly ut av brettene i Chrome", () => kjor("Siste dråpe: å fly ut av brettene i Chrome", "node", ["draape-kant-nettleser.mjs"])],
  ["Siste dråpe: stjernekartet i Chrome", () => kjor("Siste dråpe: stjernekartet i Chrome", "node", ["draape-kart-nettleser.mjs"])],
  ["Siste dråpe: den første timen", () => kjor("Siste dråpe: den første timen", "node", ["draape-forste-nettleser.mjs"])],
  ["Siste dråpe: tips, deling og klasseoversikt", () => kjor("Siste dråpe: tips, deling og klasseoversikt", "node", ["draape-deling.mjs"])],
  ["Siste dråpe: krana i Chrome", () => kjor("Siste dråpe: krana i Chrome", "node", ["draape-krana-nettleser.mjs"])],
  ["Siste dråpe: ukens oppdrag i Chrome", () => kjor("Siste dråpe: ukens oppdrag i Chrome", "node", ["draape-uke-nettleser.mjs"])],
  ["Siste dråpe: flyplanen og kalkulatoren i Chrome", () => kjor("Siste dråpe: flyplanen og kalkulatoren i Chrome", "node", ["draape-plan-nettleser.mjs"])],
  ["Siste dråpe: brettene i kapittel 3 og 4 i Chrome", () => kjor("Siste dråpe: brettene i kapittel 3 og 4 i Chrome", "node", ["draape-verdener-nettleser.mjs"])],
  ["Siste dråpe: regneprøvene og draktene i Chrome", () => kjor("Siste dråpe: regneprøvene og draktene i Chrome", "node", ["draape-prove-nettleser.mjs"])],
  ["Oppdrag i Chrome", () => kjor("Oppdrag i Chrome", "node", ["oppdrag-nettleser.mjs"])],
  ["Temasidene, fagsidene og lenker rett til et oppdrag i Chrome", () => kjor("Temasidene, fagsidene og lenker rett til et oppdrag i Chrome", "node", ["temasider-nettleser.mjs"])],
  ["Menyen, bunnlenkene og forsiden i Chrome", () => kjor("Menyen, bunnlenkene og forsiden i Chrome", "node", ["meny-nettleser.mjs"])],
  ["Oversikten over simuleringene i Chrome", () => kjor("Oversikten over simuleringene i Chrome", "node", ["simuleringer-nettleser.mjs"])],
  ["Fagfilteret i Chrome", () => kjor("Fagfilteret i Chrome", "node", ["filter-nettleser.mjs"])],
  ["Årsplanen i Chrome", () => kjor("Årsplanen i Chrome", "node", ["arsplan-nettleser.mjs"])],
  ["Avstemningen i Chrome", () => kjor("Avstemningen i Chrome", "node", ["avstemning-nettleser.mjs"])],
  ["Meld fra om feil i Chrome", () => kjor("Meld fra om feil i Chrome", "node", ["meld-nettleser.mjs"])],
  ["Hent deg inn i Chrome", () => kjor("Hent deg inn i Chrome", "node", ["hent-nettleser.mjs"])],
  ["Lag prøve og tidligere eksamener i Chrome", () => kjor("Lag prøve og tidligere eksamener i Chrome", "node", ["prove-nettleser.mjs"])],
  ["Oppsettet av Udir-settene på skjerm og papir", () => kjor("Oppsettet av Udir-settene på skjerm og papir", "node", ["oppsett-nettleser.mjs"])],
  ["Tidsmaskinen i Chrome", () => kjor("Tidsmaskinen i Chrome", "node", ["tidsmaskinen-nettleser.mjs"])],
  ["Det låste laboratoriet i Chrome", () => kjor("Det låste laboratoriet i Chrome", "node", ["laas-nettleser.mjs"])],
  ["Tavlerommet i Chrome", () => kjor("Tavlerommet i Chrome", "node", ["laas-tavle-nettleser.mjs"])],
  ["Mørkerommet i Chrome", () => kjor("Mørkerommet i Chrome", "node", ["laas-moerke-nettleser.mjs"])],
  ["Blyrommet i Chrome", () => kjor("Blyrommet i Chrome", "node", ["laas-bly-nettleser.mjs"])],
  ["Maskinen i Chrome", () => kjor("Maskinen i Chrome", "node", ["laas-maskin-nettleser.mjs"])],
  ["Det stengte observatoriet i Chrome", () => kjor("Det stengte observatoriet i Chrome", "node", ["obs-nettleser.mjs"])],
  ["Lærersidene til escape-rommene", () => kjor("Lærersidene til escape-rommene", "node", ["laas-laerer-nettleser.mjs"])],
  ["Søk, Vis for klassen og innstillinger i Chrome", () => kjor("Søk, Vis for klassen og innstillinger i Chrome", "node", ["verktoy-nettleser.mjs"])],
  ["Tekst i figurene og sidebredde på mobil i Chrome", () => kjor("Tekst i figurene og sidebredde på mobil i Chrome", "node", ["mobil-nettleser.mjs"])],
  ["Figur, kontroller og fullskjerm på PC og projektor i Chrome", () => kjor("Figur, kontroller og fullskjerm på PC og projektor i Chrome", "node", ["klasserom-nettleser.mjs"])],
  ["Tekst i spillfigurene på mobil i Chrome", () => kjor("Tekst i spillfigurene på mobil i Chrome", "node", ["spillfigurer-nettleser.mjs"])],
  ["Tallene i simuleringene mot løsningsforslagene i Chrome", () => kjor("Tallene i simuleringene mot løsningsforslagene i Chrome", "node", ["simfasit-nettleser.mjs"])],
  ["Forsøkssidene med måletabell i Chrome", () => kjor("Forsøkssidene med måletabell i Chrome", "node", ["forsok-nettleser.mjs"])],
  ["3D-modellene i Chrome", () => kjor("3D-modellene i Chrome", "node", ["m3d-nettleser.mjs"])],
);
const feilet = steg.filter(([, f]) => !f()).map(([n]) => n);
if (!rask && !chrome) console.log(`(Hoppet over nettlesertestene: fant ikke Chrome på ${CHROME}. Sett CHROME=sti.)`);
if (rask) console.log("(Hoppet over nettlesertestene med --rask.)");
console.log(feilet.length ? `\n${feilet.length} av ${steg.length} feilet: ${feilet.join(", ")}` : `\nAlle ${steg.length} testene er OK.`);
process.exit(feilet.length ? 1 : 0);
