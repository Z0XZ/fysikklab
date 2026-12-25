// Simuleringene gir de samme tallene som løsningsforslagene på siden. Hver linje: side, innstillinger (id: verdi), forventede tall (id: tekst).
// klikk kjøres etter innstillingene. Nye simuleringer med tall i fasiten bør få en linje her.
import { sjekk, slutt, nettleser, rute, ADR } from "./felles.mjs";
const T = [
  ["stav-paa-skinner", {}, { "sts-tall-e": "0,400 V", "sts-tall-i": "1,00 A", "sts-tall-fm": "0,400 N", "sts-tall-p": "0,400 W" }],
  ["kraftlinje", {}, { "kl-i": "227 A", "kl-andel": "17,5 %", "tr-us": "12,0 V", "tr-is": "2,00 A", "tr-ip": "0,104 A", "tr-p": "24,0 W" }],
  ["kraftlinje", { "kl-u": 4 }, { "kl-i": "75,8 A", "kl-andel": "1,95 %" }],
  ["kraftlinje", { "kl-hvem": "hytte" }, { "kl-r": "1,06 Ω", "kl-i": "43,5 A", "kl-tap": "2,00 kW", "kl-andel": "20,0 %" }],
  ["kraftlinje", { "kl-hvem": "by" }, { "kl-r": "10,6 Ω", "kl-tap": "29,4 MW" }],
  ["kraftlinje", { "kl-hvem": "by", "kl-u": 7 }, { "kl-tap": "15,0 MW" }],
  ["kraftlinje", { "kl-hvem": "hytte", "kl-u": 0, "kl-a": 225 }, { "kl-andel": "4,45 %" }],
  ["partikkel-i-boks", { "kb1-l": 0.1, "kb1-n": 1 }, { "kb1-e": "37,6 eV" }],
  ["partikkel-i-boks", { "kb1-l": 0.1, "kb1-n": 2 }, { "kb1-e": "150 eV", "kb1-foton": "11,0 nm" }],
  ["partikkel-i-boks", { "kb2-a": 0.3 }, { "kb1-e": "1,50 eV", "kb2-t": "4,85 %" }],
  ["partikkel-i-boks", { "kb2-a": 0.4 }, { "kb2-t": "1,16 %" }],
  ["comptonspredning", { "ct-th": 90 }, { "ct-dl": "2,43 pm", "ct-e": "17,5 keV", "ct-e2": "16,9 keV", "ct-ek": "0,577 keV", "ct-phi": "44,0°" }],
  ["comptonspredning", { "ct-th": 180, "ct-lam": 20 }, { "ct-dl": "4,85 pm" }],
  ["varmepumpe", {}, { "vp-q": "3,15 kW", "vp-cop": "4,0", "vp-w": "0,795 kW" }],
  ["varmepumpe", { "vp-tu": -20 }, { "vp-q": "6,15 kW", "vp-cop": "2,5" }],
  ["varmepumpe", { "vp-tu": 10 }, { "vp-q": "1,65 kW", "vp-cop": "5,5" }],
  ["varmepumpe", { "vp-ta": 60 }, { "vp-cop": "2,5" }],
  ["varmepumpe", { "vp-tu": -20, "vp-kilde": "berg" }, { "vp-cop": "4,6" }],
  ["varmetap-hus", {}, { "vt-tap": "4,00 kW", "vt-slutt": "−8,1 °C" }],
  ["varmetap-hus", { "vt-d": 0 }, { "vt-tap": "14,56 kW" }],
  ["varmetap-hus", { "vt-d": 30 }, { "vt-tap": "3,39 kW" }],
  ["varmetap-hus", { "vt-vindu": "tre" }, { "vt-tap": "2,82 kW" }],
  ["varmetap-hus", { "vt-gjenv": true }, { "vt-tap": "3,18 kW" }],
  ["drivhuseffekten", {}, { "df-like": "14,9 °C", "df-andel": "61 %" }],
  ["drivhuseffekten", { "df-co2": 0, "df-h2o": 0 }, { "df-like": "−18,6 °C" }],
  ["drivhuseffekten", { "df-co2": 210 }, { "df-like": "13,8 °C" }],
  ["drivhuseffekten", { "df-co2": 840 }, { "df-like": "16,0 °C" }],
  ["drivhuseffekten", { "df-co2": 1600 }, { "df-like": "17,1 °C" }],
  ["drivhuseffekten", { "df-co2": 840, "df-kobling": true }, { "df-like": "16,7 °C" }],
  ["spektre", { "sp-mal": 656.3 }, { "sp-e": "1,89 eV" }],
  ["spektre", { "sp-mal": 486.1 }, { "sp-e": "2,55 eV" }],
];
const PROVER = ["H", "Na", "Hg", "He", "Ne", "Li,Na", "He,Ne", "Sr,Mg", "H", "H,He", "H,Na,Mg,Ca", "Ca,Na,Mg"];
const b = await nettleser(), ctx = await b.newContext({ viewport: { width: 1200, height: 900 } });
await rute(ctx);
const sett = (p, o) => p.evaluate((o) => { for (const [id, v] of Object.entries(o)) { const e = document.getElementById(id); if (e.type === "checkbox") e.checked = v; else e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); } }, o);
async function side(navn) { const p = await ctx.newPage(); p.on("pageerror", (e) => sjekk(false, `${navn}: ${e.message}`)); await p.goto(`${ADR}/sim/${navn}`); return p; }
const linje = async ([navn, o, vent]) => {
  const p = await side(navn); await sett(p, o);
  for (const [id, v] of Object.entries(vent)) { const er = (await p.textContent("#" + id)).trim(); sjekk(er === v, `${navn} ${JSON.stringify(o)}: ${id} er «${er}», løsningsforslaget sier «${v}»`); }
  await p.close();
};
for (let i = 0; i < T.length; i += 6) await Promise.all(T.slice(i, i + 6).map(linje));

// Spekterprøvene: riktig svar godtas, og svaret fra neste prøve gjør det ikke
{
  const p = await side("spektre");
  for (let nr = 1; nr <= 12; nr++) for (const [svar, ok] of [[PROVER[nr - 1], true], [PROVER[nr % 12], false]]) {
    await sett(p, { "sp-nr": nr }); await sett(p, Object.fromEntries(svar.split(",").map((s) => ["sp-" + s, true]))); await p.click("#sp-sjekk");
    sjekk((await p.textContent("#sp-melding")).startsWith("Riktig") === ok, `spektre: prøve ${nr} med ${svar}`);
  }
  await p.close();
}
// Nuklidekartet: 141 raske nøytroner gir gull-197, 182 gir uran-238, og langsom innfanging kommer aldri forbi vismut og polonium
await Promise.all([[-3, 141, /gull-197/, 4], [-3, 182, /uran-238/, 4], [9, 250, /bly-20[6-9]|vismut-209|gull-197/, 2]].map(async ([tau, n, vent, ganger]) => {
  const p = await side("grunnstoffene"); let treff = 0, siste = "";
  for (let k = 0; k < ganger; k++) {
    await sett(p, { "gd-modus": "fusjon" }); await sett(p, { "gd-tau": tau, "gd-n": n }); await sett(p, { "gd-modus": "noytron" });
    siste = await p.evaluate(() => { const h = document.getElementById("gd-hendelse"), s = document.getElementById("gd-steg"); for (let i = 0; i < 900 && !/^Ferdig|fisjon/.test(h.textContent); i++) s.click(); return h.textContent; });
    if (vent.test(siste)) treff++;
  }
  sjekk(treff >= ganger - 1, `grunnstoffene: 10^${tau} s og ${n} nøytroner ga ${treff} av ${ganger} som ventet (siste: ${siste})`);
  await p.close();
}));
// Fusjonen ender i jern-56
{ const p = await side("grunnstoffene"); for (let i = 0; i < 20; i++) await p.click("#gd-steg"); sjekk((await p.textContent("#gd-kjerne")) === "jern-56", "grunnstoffene: fusjonen ender ikke i jern-56"); await p.close(); }
await b.close();
slutt("Tallene i simuleringene mot løsningsforslagene");
