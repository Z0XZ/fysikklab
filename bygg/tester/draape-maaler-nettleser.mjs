// Drivstoffmåleren i Siste dråpe på alle brettene: den grønne streken står inne i stolpen der drivstoffet gir en stjerne, og ellers står det hvorfor den mangler.
import { ADR, nettleser, rute, sjekk, slutt } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, SENERE = ["kraft2", "stjerne1", "stjerne2"], INGEN = ["skred2", "ringen1", "ringen2", "mork2"], SKJULT = ["skred1", "rela1", "rela2"];
const LAGER = Object.fromEntries("intro laer hjem sorlys fyret signalet".split(" ").map((k) => ["fl-draape-" + k, "1"]));
const maal = (p) => p.evaluate(() => {
  const $ = (i) => document.getElementById(i), R = (e) => e.getBoundingClientRect(), g = $("rs-grense"), st = R(g.parentElement), a = R(g), bokser = [...document.querySelectorAll(".rs-hud > *")].filter((e) => R(e).width && getComputedStyle(e).opacity !== "0").map(R);
  const pa = $("rs-regn"), under = !pa.hidden && R(g.closest(".rs-tank")).right > R(pa).left; return { under, id: DRAAPE_SPILL.bane.id, skjult: g.closest(".rs-tank").hidden, strek: !g.hidden, plass: (a.left + a.width / 2 - st.left) / st.width, tekst: $("rs-gasskrav").hidden ? "" : $("rs-gasskrav").textContent, oppaa: bokser.some((x, i) => bokser.slice(i + 1).some((y) => Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1)), rader: new Set(bokser.map((x) => Math.round(x.top))).size };
});
const alle = [];
await Promise.all([[1366, 768], [1920, 1080], [1024, 768]].map(async ([w, h]) => {
  const x = await b.newContext({ viewport: { width: w, height: h } }); await rute(x); await x.route("https://**", (r) => r.abort()); await x.addInitScript((l) => { for (const k in l) localStorage.setItem(k, l[k]); }, LAGER);
  const p = await x.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message)); await p.goto(`${ADR}/spill/siste-draape?aapne=alt`); await p.waitForFunction(() => window.DRAAPE_SPILL?.modus === "meny");
  const n = await p.evaluate(() => DRAAPE.BANER.length);
  for (let i = 0; i < n; i++) {
    await p.evaluate((j) => document.querySelector(`#rs-baner button[data-i="${j}"]`).click(), i); await p.waitForFunction(() => DRAAPE_SPILL.modus !== "meny"); await p.waitForTimeout(400); const r = await maal(p), hva = `${r.id} på ${w} × ${h}`; alle.push(r.id);
    if (S) await p.screenshot({ path: `${S}/m-${w}-${r.id}.png` });
    sjekk(r.skjult === SKJULT.includes(r.id), `${hva}: måleren er ${r.skjult ? "borte" : "synlig"}`); sjekk(!r.oppaa, `${hva}: boksene øverst ligger oppå hverandre`); sjekk(r.skjult || !r.under, `${hva}: måleren ligger under regnepanelet`);
    if (!r.skjult) { const vent = INGEN.includes(r.id) ? "uten krav" : SENERE.includes(r.id) ? "regn ut kravet" : ""; sjekk(r.tekst === vent && r.strek === !vent, `${hva}: står «${r.tekst}», strek: ${r.strek}`); if (r.strek) sjekk(r.plass > 0.02 && r.plass < 0.999, `${hva}: streken står på ${r.plass}`); }
    await p.keyboard.press("m"); await p.waitForFunction(() => DRAAPE_SPILL.modus === "meny");
  }
}));
sjekk(new Set(alle).size === 35 && alle.length === 105, `prøvde ${alle.length} brett`);
await b.close(); slutt("draape-maaler-nettleser");
