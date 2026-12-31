// Tallene til Maskinen i «Det låste laboratoriet»: drivhjulet, kjølevannet, vognene, årsringen, døgnene og startrekkefølgen. Ingen skjerm her, så testene kan kjøre fila i Node (bygg/tester/laas-maskin.mjs).
"use strict";
const LAAS_MASKIN_TALL = (() => {
  const { terning, velg } = typeof LAAS_TALL === "undefined" ? require("./laas-tall.js") : LAAS_TALL, G = 9.81, C = 4180, U = 110, alle = (l, svar, d) => l.every((f) => Math.abs(f / svar - 1) > d);   // d: hvor langt unna de vanlige feilene må ligge
  const stokk = (r, l) => l.map((q) => [r(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), rekke = (fro, salt, n, ny) => { let q = null; for (let i = 0; i <= n; i++) q = ny(terning(fro, salt, i), q); return q; };   // hver ny utgave lages ut fra den forrige, så den aldri blir den samme

  // ---------- Hjertet ----------
  // Rutene i de to rekkene, og hva som skal i de fire runde plassene
  const RUTER = ["stilling", "bevegelse", "elektrisk", "straaling", "kjerne", "indre"], PLASSER = ["hjul", "spole", "linse", "kapsel"], SKILT = { stilling: "stillingsenergi", bevegelse: "bevegelsesenergi", elektrisk: "elektrisk energi", straaling: "strålingsenergi", kjerne: "kjerneenergi", indre: "indre energi", lyd: "lydenergi", kjemisk: "kjemisk energi" };
  const hjertet = (fro, n) => ({ skilt: rekke(fro, 701, n, (r) => stokk(r, Object.keys(SKILT))) }), hjerteOk = (skilt, deler) => RUTER.every((q, i) => skilt[i] === q) && PLASSER.every((q, i) => deler[i] === q);

  // ---------- Drivhjulet ----------
  // Prøven: loddet mp fra høyden hp ga energien e i hjulet. Nå skal loddet m gi E. Låsen godtar tre prosent
  const PROEVER = []; for (const eta of [.65, .7, .75, .8, .85]) for (const [mp, hp] of [[5, 1], [8, 1], [6, 1.5], [10, .8]]) { const e = Math.round(eta * mp * G * hp), ekte = e / (mp * G * hp); for (const m of [15, 18, 20, 24]) for (let E = 120; E < 401; E += 5) { const h = E / (ekte * m * G); if (h >= .8 && h <= 1.95 && alle([E / (m * G), E * eta / (m * G), E / (eta * mp * G), hp * E / e, E / (eta * m), E / (m * G) * (2 - eta), hp, 2 * E / (eta * m * G)].filter((f) => f < 2.6), h, .045)) PROEVER.push({ mp, hp, e, m, E, eta: ekte, h }); } }
  const hjul = (fro, n) => rekke(fro, 709, n, (r, f) => velg(r, PROEVER.filter((q) => !f || (q.e !== f.e && q.E !== f.E && q.m !== f.m && Math.abs(q.h / f.h - 1) > .08)))), hjulenergi = (h, q) => q.eta * q.m * G * h, hjulsvar = (h, q) => { const u = hjulenergi(h, q) / q.E; return u < .97 ? "lite" : u > 1.03 ? "mye" : "ok"; };

  // ---------- Kjølevannet ----------
  // Strømmen I i t minutter varmer vannet fra a til b grader. Krana har merker for hver tiendels liter, og 0,1 liter feil er lov
  const KJOELING = []; for (let I = 4; I < 8.1; I += .5) for (const t of [3, 4, 5, 6]) for (const a of [8, 10, 12, 14]) for (const b of [35, 40, 45, 50]) { const Q = U * I * t * 60, m = Q / (C * (b - a)); if (m >= 1 && m <= 3.9 && [Q / (C * b), Q / (C * (a + b)), Q / t / (C * (b - a)), Q / I / (C * (b - a)), Q / 60 / (C * (b - a)), Q / I / I / (C * (b - a)), Q / (C * a)].every((f) => Math.abs(f - m) > .2)) KJOELING.push({ I, t, a, b, m }); }
  const vann = (fro, n) => rekke(fro, 719, n, (r, f) => velg(r, KJOELING.filter((q) => !f || (q.I !== f.I && q.a !== f.a && q.b !== f.b && Math.abs(q.m - f.m) > .3)))), sluttemp = (L, q) => Math.min(100, q.a + U * q.I * q.t * 60 / (C * L)), vannsvar = (L, q) => (Math.abs(L - q.m) < .1001 ? "ok" : L < q.m ? "lite" : "mye");

  // ---------- Lampevogna ----------
  // Vogn 1 slippes fra høyden h, treffer vogn 2, og de går videre sammen. Klinka griper ved farten v, og tåler tre prosent feil i den
  const STOET = []; for (const m1 of [.3, .4, .5, .6]) for (const m2 of [.3, .4, .5, .6, .75, .9]) for (const v of [.5, .6, .7, .8, .9, 1]) { const v1 = (m1 + m2) * v / m1, h = v1 * v1 / (2 * G); if (h >= .1 && h <= .4 && alle([(m1 + m2) * v * v / (2 * G * m1), v * v / (2 * G), (m2 * v / m1) ** 2 / (2 * G), ((m1 + m2) * v / m2) ** 2 / (2 * G), v1 * v1 / G, m2 * v * v / (2 * G * m1), v1 / (2 * G)], h, .12)) STOET.push({ m1, m2, v, v1, h }); }
  const vogn = (fro, n) => { const m1 = velg(terning(fro, 726, 0), [.4, .5, .6]); return rekke(fro, 727, n, (r, f) => velg(r, STOET.filter((q) => q.m1 === m1 && (!f || (q.m2 !== f.m2 && q.v !== f.v && Math.abs(q.h / f.h - 1) > .13))))); }, fellesfart = (h, q) => q.m1 * Math.sqrt(2 * G * h) / (q.m1 + q.m2), vognsvar = (h, q) => { const u = fellesfart(h, q) / q.v; return u < .97 ? "lite" : u > 1.03 ? "mye" : "ok"; };

  // ---------- Årsringen ----------
  // Tolv lysbilder. Åtte av dem hører til årstallene på de fire delene. Rute 0 er øverst, og så går det mot klokka
  const AAR = { renne: 1638, maane: 1687, kompass: 1820, ohm: 1827, spekter: 1859, plate: 1896, gull: 1911, niva: 1913, jupiter: 1610, farger: 1861, polonium: 1898, kloyving: 1938 }, EKTE = Object.keys(AAR).slice(0, 8);
  const ring = (fro, n) => ({ ...rekke(fro, 733, n, (r, f) => ({ start: f ? (f.start + 1 + Math.floor(r() * 7)) % 8 : Math.floor(r() * 8), retning: f ? -f.retning : r() < .5 ? 1 : -1 })), bord: stokk(terning(fro, 739, 0), Object.keys(AAR)) }), rutenr = (q, k) => (q.start + q.retning * k + 8) % 8, ringOk = (l, q) => EKTE.every((n, k) => l[rutenr(q, k)] === n);

  // ---------- Døgnene ----------
  // n døgn mellom to datoer i samme år. Året er ikke skuddår, og begge datoene er etter februar
  const MND = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"], LENGDE = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], dato = (d) => { let m = 0; while (d >= LENGDE[m]) d -= LENGDE[m++]; return { dag: d + 1, mnd: m }; }, DOEGN = [11, 14, 15, 19, 24, 32, 38, 40, 43, 51, 57, 64, 72, 83, 111, 139];
  const retur = (fro, dogn) => { const r = terning(fro, 743, 0), n = dogn || velg(r, DOEGN); let a, b; do { const k = 59 + Math.floor(r() * (306 - n)); a = dato(k); b = dato(k + n); } while (a.mnd === b.mnd || a.dag < 5 || (b.mnd - a.mnd) * 30 + b.dag - a.dag === n); return { n, fra: a, til: b }; };   // den som regner med tretti dager i hver måned, får feil

  // ---------- Startrekkefølgen ----------
  const BRYTERE = ["kapsel", "pumpe", "hjul", "lampe", "spole"], OK = { foer: (p, a, b) => p.indexOf(a) < p.indexOf(b), rett: (p, a, b) => p.indexOf(a) + 1 === p.indexOf(b), nr: (p, a, k) => p[k - 1] === a, ikke: (p, a, k) => p[k - 1] !== a }, FASTE = [["foer", "pumpe", "spole"], ["foer", "spole", "hjul"]], passer = (p, l) => l.every(([t, a, b]) => OK[t](p, a, b));
  const stokker = (l) => (l.length < 2 ? [l] : l.flatMap((q, i) => stokker([...l.slice(0, i), ...l.slice(i + 1)]).map((k) => [q, ...k]))), REKKER = stokker(BRYTERE).filter((p) => passer(p, FASTE)), REGLER = [...BRYTERE.flatMap((a) => BRYTERE.filter((b) => b !== a).map((b) => ["rett", a, b])), ...BRYTERE.flatMap((a) => [1, 2, 3, 4, 5].map((k) => ["nr", a, k])), ...["lampe", "kapsel"].flatMap((a) => [1, 5].map((k) => ["ikke", a, k]))];
  const REGELPAR = []; REGLER.forEach((a, i) => REGLER.slice(i + 1).forEach((b) => { const p = REKKER.filter((q) => passer(q, [a, b])); if (p.length === 1 && [a, b].every((q) => REKKER.filter((k) => passer(k, [q])).length > 1)) REGELPAR.push({ regler: [a, b], svar: p[0] }); }));
  const start = (fro, n) => rekke(fro, 751, n, (r, f) => { const l = REGELPAR.filter((q) => !f || q.svar.join() !== f.svar.join()), s = velg(r, [...new Set(l.map((q) => q.svar.join()))]); return velg(r, l.filter((q) => q.svar.join() === s)); });
  const NAVN = { kapsel: "kapselen", pumpe: "pumpa", hjul: "hjulet", lampe: "lampa", spole: "spolen" }, TALL = ["", "først", "nummer to", "nummer tre", "nummer fire", "sist"], stor = (t) => t[0].toUpperCase() + t.slice(1), regeltekst = ([t, a, b]) => `${stor(NAVN[a])} ${t === "rett" ? `kommer rett før ${NAVN[b]}` : `er ${t === "ikke" ? "ikke " : ""}${TALL[b]}`}.`;

  return { terning, G, C, U, RUTER, PLASSER, SKILT, hjertet, hjerteOk, PROEVER, hjul, hjulenergi, hjulsvar, KJOELING, vann, sluttemp, vannsvar, STOET, vogn, fellesfart, vognsvar, AAR, EKTE, ring, rutenr, ringOk, MND, LENGDE, retur, BRYTERE, FASTE, passer, REKKER, REGELPAR, start, NAVN, regeltekst, stor };
})();
if (typeof module !== "undefined") module.exports = LAAS_MASKIN_TALL;
