// Siste dråpe: ukens oppdrag. Ett brett med nye tall hver uke, likt for alle. Ingen server: Tallene trekkes med ukenummeret som frø.
// Ingen tegning og ingen DOM. Kjøres også i Node av bygg/tester/draape-uke.mjs.
//
// Ny type oppdrag: ett objekt i TYPER, sist i lista. lag(r) gir tallene og tekstene oppå et brett fra draape-fysikk.js. fly(bane) finner en god flyging
// ved å prøve seg fram i spillet, uten fjell så det går fort. Den ferdige flygingen prøves med fjell, og stjernekravene settes litt over den. Gir lag eller fly null, trekkes det på nytt.
// Endres TYPER eller trekningen midt i en uke, får elevene et annet oppdrag enn dem som alt har fløyet. Gjør det i en ferie.
(function () {
  "use strict";
  const D = typeof module !== "undefined" && module.exports ? require("./draape-fysikk.js") : window.DRAAPE, brett = (id) => D.BANER.find((b) => b.id === id), RO = { venstre: false, hoyre: false, gass: false };
  const k = (x, n = 0) => x.toFixed(n).replace(".", ",").replace("-", "−");

  // ---------- Å prøve seg fram ----------
  // Flyr planen [[program, verdi, helling], …] og så uten motor til skipet har landet eller krasjet. slutt(s) kan stoppe før.
  function fly(bane, plan, slutt = () => false) {
    const s = D.ny(bane), ferdig = () => s.status === "landet" || s.status === "krasj" || s.t > 60;
    for (const [type, v, phi] of plan) { if (ferdig()) break; D.sett(s, type, v, bane, phi); while (s.program && !ferdig()) D.steg(bane, s, RO); }
    while (!ferdig() && !slutt(s)) D.steg(bane, s, RO); return s;
  }
  // Grensen mellom lav (nei) og høy (ja) verdi
  function grense(a, b, ja, n = 17) { for (let i = 0; i < n; i++) { const m = (a + b) / 2; if (ja(m)) b = m; else a = m; } return b; }
  // Laveste høyde motoren kan starte i når skipet skal stoppe før bakken
  const start = (bane, for_ = []) => { const h = grense(0, bane.start.y, (v) => { const s = fly(bane, [...for_, ["landing", v]], (q) => !q.program); return s.status === "flyr" || (s.status === "landet" && s.nedslag.vy < 0.25); }); return [...for_, ["landing", h]]; };

  // Full gass på tvers av loddlinja til farten sidelengs er borte
  const brems = (b) => ["skra", (Math.abs(b.start.vx) * D.SKIP.m) / D.SKIP.F, b.start.vx > 0 ? -90 : 90];

  const TYPER = [
    { navn: "Ny måne", verden: "maanen", fra: "ned", palett: ["ned", "sjakt", "ekstra2", "fjell"],
      lag(r) { const g = r(1.2, 3.2, 0.1), h = r(80, 140, 5), v = r(8, 26, 1); return { g, start: { x: 0, y: h, vx: 0, vy: -v }, program: "landing", intro: `En ny måne, der tyngdeakselerasjonen er ${k(g, 1)} m/s². Du faller med ${v} m/s og er ${h} m over plassen.`, sporsmal: "Hvor høyt over landingsplassen må motoren starte for at skipet akkurat skal stoppe ved bakken?" }; },
      fly: (b) => start(b) },
    { navn: "Tung levering", verden: "gruva", fra: "gruve1", palett: ["gruva"],
      lag(r) { const g = r(1, 2.4, 0.1), m = r(200, 800, 50), h = r(80, 130, 5), v = r(5, 15, 1); return { g, last: { m, festet: true }, start: { x: 0, y: h + 11.5, vx: 0, vy: -v }, program: "landing", intro: `Ny last i tauet: ${m} kg. Sett den forsiktig ned på plata. Tyngdeakselerasjonen er ${k(g, 1)} m/s².`, sporsmal: "Hvor høyt over plata må lasta være når motoren starter, for at den skal stoppe akkurat ved plata?" }; },
      fly: (b) => start(b) },
    { navn: "Fremmed luft", verden: "stormen", fra: "storm1", palett: ["stormen"],
      lag(r) { const g = r(2, 4, 0.1), luft = r(1.4, 3, 0.1), h = r(120, 170, 5), v = r(10, 18, 1); return { g, luft, start: { x: 0, y: h, vx: 0, vy: -v }, program: "skjerm", intro: `En planet med luft vi ikke har møtt før: Tettheten er ${k(luft, 1)} kg/m³. Nesten tom tank, men du har fallskjermen.`, sporsmal: "Hvor stor må fallskjermen være for at skipet skal falle med konstant fart rett under 3 m/s? Hvor lenge kan du vente med å åpne den?" }; },
      fly(b) {   // skjermen som gir 2,8 m/s, åpnet litt før det siste øyeblikket
        const A = grense(20, 900, (v) => { const s = fly({ ...b, start: { ...b.start, y: 40 } }, [["skjerm", v]]); return s.status === "landet" && s.nedslag.vy <= 2.8; }), t = grense(0, 20, (v) => fly(b, [["vent", v], ["skjerm", A]]).status !== "landet"); return [["vent", t - 0.25], ["skjerm", A]];
      } },
    { navn: "Dytt på plass", verden: "rommet", fra: "rom1", palett: ["rommet", "ekstra3"],
      lag(r) { const m = r(800, 3000, 200), v = r(-2, 1, 0.5); return { modul: { x: r(88, 104, 2), m, vx: v }, program: "fart", intro: `En ny modul på ${m} kg ${v ? `driver ${v < 0 ? "mot deg" : "bort fra deg"} i ${k(Math.abs(v), 1)} m/s` : "står stille"}. Koble deg på bakfra og dytt den inn i stasjonen.`, sporsmal: "Hvor fort må skipet gå for at skipet og modulen sammen skal få farten 3 m/s mot stasjonen?" }; },
      fly(b) { const v = grense(3.2, 16, (u) => { const s = fly(b, [["fart", u]]); return s.status === "krasj" && ["port", "kobling"].includes(s.grunn); }), svar = Math.round(v * 10) / 10; return Math.abs(v - svar) < 0.001 ? [["fart", svar]] : null; } },
    { navn: "Med god fart", verden: "maanen", fra: "ned", palett: ["fjell", "ekstra1", "ned"],
      lag(r) { const g = r(1.2, 2.4, 0.1), v = r(18, 28, 1), h = r(80, 125, 5), l = r(60, 125, 1); return { g, start: { x: -l, y: h, vx: v, vy: 0 }, felt: [-l - 25, 70, -14, h + 18], program: "vent", intro: `Du kommer inn i ${v} m/s, ${h} m over bakken og ${l} m fra plassen. Tyngdeakselerasjonen er ${k(g, 1)} m/s².`, sporsmal: "Med 90° helling går all skyvekraften til å bremse sidelengs. Hvor lang tid tar bremsingen, hvor lang er bremsestrekningen, og hvor lenge kan du vente før du bremser?" }; },
      fly(b) { const x = (t) => fly(b, [["vent", t], brems(b)], (q) => !q.program).x, t = grense(0, 8, (u) => x(u) >= 0); if (t < 0.6 || t > 4 || Math.abs(x(t)) > 1) return null; return start(b, [["vent", t], brems(b)]); } },
  ];

  // ---------- Uka og trekningen ----------
  const DAG = 864e5, MANDAG = Date.UTC(2024, 0, 1);   // en mandag i uke 1
  function uke(d = new Date()) {   // ISO-uka: { id: "u26-52", nr, lop }. lop er antall uker siden MANDAG.
    const u = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()), lop = Math.floor((u - MANDAG) / DAG / 7), tors = new Date(MANDAG + lop * 7 * DAG + 3 * DAG), aar = tors.getUTCFullYear(), nr = 1 + Math.floor((tors - Date.UTC(aar, 0, 1)) / DAG / 7);
    return { id: `u${String(aar % 100).padStart(2, "0")}-${String(nr).padStart(2, "0")}`, nr, lop };
  }
  function trekning(fro) { let q = (fro * 2654435761) >>> 0; const neste = () => { q = (q + 0x6d2b79f5) >>> 0; let t = q; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; return (a, b, steg) => Number((a + steg * Math.floor(neste() * (Math.round((b - a) / steg) + 1))).toFixed(4)); }
  const type = (u) => { const n = TYPER.length; return TYPER[((u.lop % n) + n) % n]; }, navn = (u = uke()) => type(u).navn, husk = {};
  // Brettet for en uke, i samme form som de andre brettene
  function bane(u = uke()) {
    if (husk[u.id]) return husk[u.id]; const r = trekning(u.lop + 7), T = type(u);
    for (let i = 0; i < 400; i++) {
      const tall = T.lag(r); if (!tall) continue; const h = tall.start?.y, b = { ...brett(T.fra), ...(h ? { felt: [-105, 105, -14, h + 18] } : {}), ...tall, tank: 60, krystaller: [], id: u.id, uke: u.nr, navn: T.navn, verden: T.verden, palett: T.palett[Math.floor(u.lop / TYPER.length) % T.palett.length] };
      const plan = T.fly({ ...b, terreng: [] }), s = plan && fly(b, plan), sist = plan?.[plan.length - 1]; if (!s || s.status !== "landet" || (sist[0] === "landing" && (sist[1] > 0.75 * h || sist[1] < 8))) continue;
      // Kravet tåler at svaret er rundet av til tre gjeldende siffer, begge veier
      const alle = [s, ...(sist[0] === "landing" ? [0.995, 1.005] : [1]).map((f) => fly({ ...b, terreng: [] }, plan.map(([t, v, ...q], i) => [t, Number((i === plan.length - 1 ? v * f : v).toPrecision(3)), ...q])))].filter((q) => q.status === "landet"), verst = (n) => Math.max(...alle.map((q) => q[n]));
      b.krav = { drivstoff: Math.ceil(verst("brukt") * 100 + 5) / 100, tid: Math.ceil(verst("t") * 101 + 10) / 100 }; b.tank = Math.max(8, Math.ceil(s.brukt * 1.9)); return (husk[u.id] = b);
    }
    throw new Error("Fant ingen tall til uke " + u.id);
  }
  const API = { TYPER, uke, navn, bane, fly, grense, start, brems };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_UKE = API;
})();
