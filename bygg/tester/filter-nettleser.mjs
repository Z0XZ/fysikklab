// Fagfilteret (Fysikk 1 / Fysikk 2) på Simuleringer, spilloversikten og Oppdrag, og at valget følger med mellom sidene.
// Det som skal vises, regnes ut fra data-fag i HTML-en og fra fag i oppdrag.js, så testen trenger ikke endres
// når et spill eller oppdrag kommer til.
import { lastOppdrag, sjekk, slutt, nettleser, rute, ADR } from "./felles.mjs";

const { LISTE } = lastOppdrag();
const b = await nettleser();
const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
await rute(ctx);
const p = await ctx.newPage(); const feil = [];
p.on("pageerror", (e) => feil.push(e.message)); p.on("console", (m) => m.type() === "error" && feil.push(m.text()));
const lik = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Kortene i en liste: { tittel, fag, vist }
const kortI = (sel) => p.$$eval(sel, (li) => li.map((l) => ({ tittel: l.querySelector(".sim-kort-tittel").textContent, fag: l.dataset.fag || "", vist: !l.hidden && !l.closest("[hidden]") })));
async function sjekkSide(adr, sel, navn) {
  await p.goto(`${ADR}${adr}?fag=alle`); await p.waitForTimeout(300);
  const alle = await kortI(sel);
  sjekk(alle.length > 0 && alle.every((k) => k.vist), `${navn}: ikke alle kortene vises uten filter`);
  sjekk(alle.every((k) => ["f1", "f2", "begge"].includes(k.fag)), `${navn}: kort uten data-fag: ${alle.filter((k) => !["f1", "f2", "begge"].includes(k.fag)).map((k) => k.tittel)}`);
  for (const fag of ["f1", "f2"]) {
    await p.click(`.filter [data-fag="${fag}"]`); await p.waitForTimeout(80);
    const vist = (await kortI(sel)).filter((k) => k.vist).map((k) => k.tittel);
    const ventet = alle.filter((k) => k.fag === fag || k.fag === "begge").map((k) => k.tittel);
    sjekk(lik(vist, ventet), `${navn} med ${fag}: viser ${vist}, ventet ${ventet}`);
    sjekk(p.url().includes(`fag=${fag}`), `${navn}: ${fag} står ikke i adressen`);
  }
  await p.click('.filter [data-fag=""]'); await p.waitForTimeout(80);
  return alle.length;
}
const nSim = await sjekkSide("/simuleringer", '.tema-blokk[data-kategori] .sim-kort-liste > li', "Simuleringer (spillblokken)");
const nSpill = await sjekkSide("/spill/", ".sim-kort-liste > li", "Spilloversikten");
sjekk(nSim === nSpill, `spillblokken på Simuleringer har ${nSim} kort, spilloversikten ${nSpill}`);

// Oppdrag: kortene er knapper med faget som tekst
const oppdrag = () => p.$$eval("#op-liste [data-id]", (k) => k.filter((x) => !x.hidden).map((x) => x.dataset.id));
await p.goto(`${ADR}/spill/oppdrag?fag=alle`); await p.waitForTimeout(300);
sjekk(lik(await oppdrag(), LISTE.map((o) => o.id)), "Oppdrag: ikke alle vises uten filter");
for (const [fag, navn] of [["f1", "Fysikk 1"], ["f2", "Fysikk 2"]]) {
  await p.click(`.filter [data-fag="${fag}"]`); await p.waitForTimeout(80);
  sjekk(lik(await oppdrag(), LISTE.filter((o) => o.fag === navn).map((o) => o.id)), `Oppdrag med ${fag}: viser ${await oppdrag()}`);
}
// Valget følger med: Fysikk 2 på Oppdrag → spilloversikten og Simuleringer
await p.goto(`${ADR}/spill/`); await p.waitForTimeout(200);
sjekk(await p.$eval('.filter [data-fag="f2"]', (k) => k.getAttribute("aria-pressed") === "true"), "fagvalget fulgte ikke med fra Oppdrag til spilloversikten");
await p.goto(`${ADR}/simuleringer`); await p.waitForTimeout(200);
sjekk(await p.$eval('.filter [data-fag="f2"]', (k) => k.getAttribute("aria-pressed") === "true"), "fagvalget fulgte ikke med til Simuleringer");
// Menyvalget øverst styrer også Oppdrag
await p.goto(`${ADR}/spill/oppdrag`); await p.waitForTimeout(200);
await p.selectOption("#fag-valg", "f1"); await p.waitForTimeout(80);
sjekk(lik(await oppdrag(), LISTE.filter((o) => o.fag === "Fysikk 1").map((o) => o.id)), "Oppdrag følger ikke fagvalget i menyen");
console.log(`  ${nSpill} spill og ${LISTE.length} oppdrag`);
sjekk(feil.length === 0, "feil i nettleseren:\n    " + feil.join("\n    "));
await b.close();
slutt("filter-nettleser");
