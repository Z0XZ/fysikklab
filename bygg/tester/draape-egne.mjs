// Siste dråpe: brettene elevene lager selv. Lenken må gi nøyaktig samme brett tilbake, ødelagte og fiklede lenker må avvises, og alle lovlige brett må kunne startes.
import { createRequire } from "module";
import { sjekk, slutt } from "./felles.mjs";
const require = createRequire(import.meta.url), E = require("../../js/spill/draape-egne.js"), D = require("../../js/spill/draape-fysikk.js"), U = require("../../js/spill/draape-uke.js");
let q = 11; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, tall = (a, b) => a + (b - a) * r();
const vilt = () => E.rett({ navn: [tall(0, 24), tall(0, 24)], farge: tall(0, 8), g: tall(0, 5), tank: tall(0, 70), staar: r() < 0.5, start: [tall(-20, 260), tall(-20, 200)], v: [tall(-60, 60), tall(-60, 60)], mal: tall(-20, 260), h: Array.from({ length: E.N }, () => tall(-20, 140)), kry: [0, 1, 2].map(() => [tall(-20, 260), tall(-20, 200)]) });
const spor = (n) => Array.from({ length: n }, (_, i) => [i * 0.07, 20 + i * 0.4, 30 + 20 * Math.sin(i / 40), i % 90]).flat();
for (let i = 0; i < 400; i++) {
  const b = i % 4 ? vilt() : E.nytt(r); sjekk(JSON.stringify(E.rett(b)) === JSON.stringify(b), `rett() endrer et lovlig brett: ${JSON.stringify(b)}`);
  const e = { brett: b, beste: { t: 0.07 * 299, brukt: 7.31, spor: spor(300) } }, l = E.lenke(e), u = E.lesLenke(l); sjekk(u && JSON.stringify(u.brett) === JSON.stringify(b), `lenken ga ikke samme brett: ${l.slice(0, 80)}`); if (!u) continue;
  sjekk(l.length < 480 && /^[\w.-]+$/.test(l), `lenken er ${l.length} tegn`); sjekk(u.krav.tid >= e.beste.t && u.krav.drivstoff >= e.beste.brukt && Math.abs(u.beste.t - e.beste.t) < 0.011, "krav eller tid ble feil");
  const h0 = b.h[b.mal / E.STEG]; for (const k of [0, 30, 60]) { const t = u.beste.spor[4 * k], j = Math.round(t / 0.07); sjekk(Math.abs(u.beste.spor[4 * k + 1] - (20 + j * 0.4)) < 0.3 && (30 + 20 * Math.sin(j / 40) + h0 + 40 > 409 || Math.abs(u.beste.spor[4 * k + 2] - (30 + 20 * Math.sin(j / 40))) < 0.6), `spøkelset er feil ved ${t} s`); }
  const ba = E.bane(b), s = D.ny(ba); sjekk(s.status === (b.staar ? "staar" : "flyr"), "feil status ved start"); D.steg(ba, s, {}); sjekk(s.status !== "krasj", `krasjer ved start: ${JSON.stringify(b)}`);
  sjekk(ba.krystaller.every(([x, y]) => !ba.terreng.some((p) => D.inni(p, x, y - 3))), "krystall inne i fjellet"); sjekk(ba.plasser.every((p) => !D.punkter({ x: (p.x0 + p.x1) / 2, y: p.y + 0.01, vinkel: 0 }).some(([x, y]) => D.inni(ba.terreng[0], x, y))), "plassen er ikke fri"); sjekk(!/NaN|undefined/.test(JSON.stringify(ba)), "NaN i brettet");
}
// Ødelagte og fiklede lenker
const god = E.lenke({ brett: E.nytt(r), beste: { t: 20, brukt: 5, spor: spor(300) } }), sum = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
sjekk(E.lesLenke("https://fysikklab.no/spill/siste-draape?brett=" + god), "hele adressen skal kunne limes inn"); for (const t of ["", null, "EB1.", god.slice(0, -1), god.slice(0, 60), god.replace("EB1", "EB2"), "<script>", "EB1.AAAA.abc", god.replace(/\.(.)/, (m, c) => "." + (c === "B" ? "C" : "B"))]) sjekk(E.lesLenke(t) === null, `skulle vært avvist: ${String(t).slice(0, 40)}`);
for (let i = 0; i < 300; i++) { const d = god.split(".")[1].split(""); for (let j = 0; j < 4; j++) d[Math.floor(r() * 60)] = "AZaz09-_"[Math.floor(r() * 8)]; const t = d.join(""), u = E.lesLenke(`EB1.${t}.${sum(t)}`); sjekk(!u || JSON.stringify(E.rett(u.brett)) === JSON.stringify(u.brett), "fiklet lenke slapp gjennom med ulovlige tall"); }
// Det eleven regner ut, stemmer på egne brett også: rett ned, og motoren i riktig høyde
{ const b = E.rett({ ...E.nytt(r), staar: false, g: 2, mal: 120, start: [120, 140], v: [0, -10] }), ba = E.bane(b), h = ba.start.y, s0 = (1000 * 2 * h + 0.5 * 1000 * 100) / 4500, s = U.fly(ba, [["landing", s0 + 0.02]]); sjekk(ba.program === "landing" && s.status === "landet" && s.nedslag.vy < 0.5, `rett ned: ${s.status} ${s.grunn} ${s.nedslag?.vy}`); }
sjekk(E.mangler({}) === "å lande og 3 krystaller" && E.mangler({ beste: {}, tatt: [1, 1, 0] }) === "1 krystall" && E.mangler({ beste: {}, tatt: [1, 1, 1] }) === "", "feil tekst om hva som mangler");
sjekk(new Set(E.FORST).size === 24 && new Set(E.SIST).size === 24, "ordlistene"); slutt("draape-egne");
