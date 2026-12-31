// Tallene i «Det låste laboratoriet» (js/spill/laas-tall.js): riktig utregning skal alltid gi riktig kode, vanlige feil aldri, og nye tall skal være nye.
import path from "path"; import { createRequire } from "module"; import { ROT, sjekk, slutt } from "./felles.mjs";
const T = createRequire(import.meta.url)(path.join(ROT, "js/spill/laas-tall.js")), g = T.G, koder = new Set(), bolter = new Set(), sett = new Set(), moenster = {};
for (let fro = 1; fro <= 4000; fro++) for (let n = 0; n < 4; n++) {
  const m = T.maal(fro, n), t = m.tid, hvor = `frø ${fro}, omgang ${n}`; koder.add(m.kode);
  sjekk(Math.round(g * t * t / 2) === m.dybde && Math.round(5 * t * t) === m.dybde, `${hvor}: dybden ${m.dybde} m passer ikke med ${t} s`);
  sjekk((m.trekk - m.friksjon) / m.a === m.masse, `${hvor}: massen passer ikke`); sjekk(/^\d{4}$/.test(m.kode), `${hvor}: koden ${m.kode}`);
  for (const [navn, f] of [["uten ½", g * t * t], ["uten kvadrat", g * t / 2], ["fart", g * t]]) sjekk(Math.round(f) !== m.dybde, `${hvor}: ${navn} gir riktig dybde`);
  for (const [navn, f] of [["uten friksjon", m.trekk / m.a], ["friksjonen lagt til", (m.trekk + m.friksjon) / m.a], ["delt på g", m.trekk / g], ["ganget med a", (m.trekk - m.friksjon) * m.a]]) sjekk(m.a === 1 && navn === "ganget med a" || Math.round(f) !== m.masse, `${hvor}: ${navn} gir riktig masse`);
  if (n) { const f = T.maal(fro, n - 1); sjekk(f.dybde !== m.dybde && f.masse !== m.masse, `${hvor}: samme tall som før`); }
  const b = T.bolt(fro, n, m.masse); bolter.add(b.E); const h = b.E / m.masse / g, hel = Math.round(h * 100) / 100; sjekk(h > .65 && b.hoyst < 1.7, `${hvor}: høyden ${h}`); sjekk(T.slipp(hel, m.masse, b) === "aapen", `${hvor}: ${hel} m åpner ikke bolten`); sjekk(T.slipp(b.E / m.masse / 10, m.masse, b) === "aapen", `${hvor}: g = 10`);
  for (const [navn, f] of [["uten g", b.E / m.masse], ["med ½", 2 * h], ["ganget med g", b.E * g / m.masse], ["forrige tid", h / 2]]) sjekk(T.slipp(f, m.masse, b) !== "aapen", `${hvor}: ${navn} åpner bolten`);
  if (n) sjekk(T.slipp(T.bolt(fro, n - 1, m.masse).min, m.masse, b) !== "aapen", `${hvor}: høyden til forrige bolt virker`);
  const l = T.bilder(fro, n), v = l.map((q) => T.PAASTANDER[q].holder), sant = v.filter(Boolean).length; sett.add([...l].sort().join()); moenster[v.map(Number).join("")] = (moenster[v.map(Number).join("")] || 0) + 1; sjekk(new Set(l).size === 4 && sant >= 1 && sant <= 3, `${hvor}: bildene ${l}`);
  if (n) { const f = T.bilder(fro, n - 1); sjekk(f.filter((q) => !l.includes(q)).length === 2, `${hvor}: ikke to nye bilder`); sjekk(f.map((q) => T.PAASTANDER[q].holder).join() !== v.join(), `${hvor}: samme svar som før`); }
}
for (const h of T.DYBDER) sjekk(Math.abs(T.fall(T.falltid(h)) - h) < 1e-9, `fallet på ${h} m`);
sjekk(koder.size > 50, `bare ${koder.size} koder`); sjekk(Object.keys(moenster).length === 14, `bare ${Object.keys(moenster).length} svar på bildene`);
console.log(`  ${koder.size} koder, ${bolter.size} bolter, ${sett.size} utvalg av bilder`); slutt("Det låste laboratoriet, tallene");
