// Siste dråpe: regneprøvene. Hvert brett som er klart, har en prøve med samme fysikk og nye tall i hvert forsøk. Tastene er av, så skipet følger bare det
// eleven skriver i regnepanelet. Prøven er frivillig, men må til for gullringen. Ingen tegning og ingen DOM. Kjøres også i Node av bygg/tester/draape-prove.mjs.
//
// Ny prøve: ett objekt i PROVER med id-en til brettet. lag(r) gir tallene og tekstene oppå brettet i fra (r(a, b, steg) trekker et tall). fly(bane) finner
// en god flyging ved å prøve seg fram i spillet, og kravene til gass og tid settes litt over den. ogsaa(bane, plan) er andre flyginger som også skal godtas.
// Gir fly null, trekkes tallene på nytt. Resultatet lagres som et eget brett med id-en ny-<id>, så lagringskoden er den samme.
(function () {
  "use strict";
  const node = typeof module !== "undefined" && module.exports, D = node ? require("./draape-fysikk.js") : window.DRAAPE, U = node ? require("./draape-uke.js") : window.DRAAPE_UKE;
  const { fly, grense, start, brems } = U, brett = (id) => D.BANER.find((b) => b.id === id), k = (x, n = 0) => x.toFixed(n).replace(".", ",").replace("-", "−");
  const SMAL = [{ x0: -7, x1: 7, y: 0, mal: true }];
  const FRI = { terreng: [], bakvegg: null }, ferdigProgram = (q) => !q.program;

  // Bremse sidelengs med 90° helling og så lande. Brukes for «Over fjellet» og, med fart oppover fra start, for «Krystallgrotta».
  function bremsOgLand(b) {
    const x = (t) => fly(b, [["vent", t], brems(b)], ferdigProgram).x, t = grense(0, 9, (u) => x(u) >= 0); if (t < 1.2 || t > 6 || t * b.start.vx < 32 || Math.abs(x(t)) > 1) return null;
    const for_ = [["vent", t], brems(b)], s = fly(b, for_, ferdigProgram); return s.status === "flyr" && s.vy < -1 && s.y > 25 ? romslig(b, s.y, for_) : null;
  }
  // Rett ned, men ikke tall der motoren må starte nesten med en gang. Da ville også for store svar bestått.
  const romslig = (b, h, for_) => { const plan = for_ ? start(b, for_) : start(b); return plan && plan[plan.length - 1][1] < h * 0.85 ? plan : null; };
  // Toppen av banen etter full gass i t sekunder
  const topp = (b, phi) => { const y0 = b.ring.y - D.TYNGDEPUNKT, uten = { ...b, ring: null, maal: "land" }, t = grense(0.3, 20, (v) => fly(uten, [["skra", v, phi]], (q) => !q.program && q.vy <= 0).y >= y0); return t; };
  // Fallskjermen som gir farten v når skipet lander
  const areal = (b, v, y = 40) => grense(20, 1500, (A) => { const s = fly({ ...b, start: { ...b.start, y } }, [["skjerm", A]]); return s.status === "landet" && s.nedslag.vy <= v; });
  // Farten som gir en bane fra der skipet er, til radien r. Stasjonen settes der skipet kommer fram når motoren starter med en gang.
  function tilRadius(b) {
    const { r } = b.stasjon, r0 = b.start.y + D.TYNGDEPUNKT, ut = r > r0, uten = { ...b, stasjon: null, maal: "land", krystaller: [] }, sirkel = Math.sqrt((D.GAMMA * b.planet.M) / r0);
    const halv = (v) => { let f = r0, s = fly(uten, [["banefart", v]], (q) => { const a = Math.hypot(q.x, q.y + D.TYNGDEPUNKT), snur = ut ? a < f - 1e-9 : a > f + 1e-9; f = a; return snur && q.t > 3; }); return { s, r: f }; };
    const v = ut ? grense(sirkel, sirkel * 1.4, (u) => halv(u).r >= r) : grense(sirkel * 0.6, sirkel, (u) => halv(u).r >= r), h = halv(v), w = Math.sqrt((D.GAMMA * b.planet.M) / r ** 3);
    b.stasjon.fra = ((Math.atan2(h.s.x, h.s.y + D.TYNGDEPUNKT) - w * h.s.t) * 180) / Math.PI; return [["banefart", v]];
  }
  const LAND = "Hvor høyt over landingsplassen må motoren starte for at skipet akkurat skal stoppe ved bakken?";
  const jevn = (g, luft) => Math.sqrt((2000 * g) / (luft * D.LUFT.skip));   // farten skipet faller med uten skjerm

  const PROVER = {
    ned: { fra: "ned", lag(r) { const g = r(1.2, 3, 0.1), h = r(75, 140, 5), v = r(8, 26, 1); return { g, start: { x: 0, y: h, vx: 0, vy: -v }, program: "landing", intro: `Du faller med ${v} m/s og er ${h} m over plassen.`, sporsmal: LAND }; }, fly: (b) => romslig(b, b.start.y) },
    fjell: { fra: "ned", lag(r) { const g = r(1.2, 2.4, 0.1), v = r(16, 28, 1), h = r(85, 130, 5), l = r(50, 130, 1); return { g, start: { x: -l, y: h, vx: v, vy: 0 }, plasser: SMAL, felt: [-l - 25, 70, -14, h + 18], program: "vent", intro: `Du kommer inn i ${v} m/s, ${h} m over bakken og ${l} m fra midten av plassen. Brems sidelengs med 90° helling mot venstre, og land.`, sporsmal: "Hvor lenge kan du vente, og hvor lenge må du bremse? Hvor høyt over plassen må motoren starte til slutt?" }; }, fly: bremsOgLand },
    sjakt: { fra: "sjakt", lag(r) { const g = r(1.2, 3, 0.1), h = r(50, 100, 1); return { ...FRI, g, plasser: [{ x0: -14, x1: 14, y: 0, start: true }], maal: "ring", ring: { x: 0, y: h + D.TYNGDEPUNKT, r: 4 }, felt: [-90, 90, -14, h + 25], program: "tid", typer: ["tid"], intro: `Skipet skal snu akkurat i ringen, ${h} m over der det står.`, sporsmal: `Hvor lenge må motoren gå rett opp for at skipet skal snu i høyden ${h} m? Husk at det stiger videre etter at motoren er av.` }; }, fly: (b) => [["tid", topp(b, 0)]] },
    grotte: { fra: "ned", lag(r) { const g = r(1.2, 2.4, 0.1), v = r(14, 24, 1), u = r(4, 12, 1), h = r(60, 100, 5), l = r(60, 140, 1); return { g, start: { x: -l, y: h, vx: v, vy: u }, plasser: SMAL, felt: [-l - 25, 70, -14, h + 50], palett: "grotte", program: "vent", intro: `Skipet er midt i et kast: ${v} m/s mot høyre og ${u} m/s oppover, ${h} m over bakken og ${l} m fra midten av plassen. Brems sidelengs med 90° helling mot venstre, og land.`, sporsmal: "Hvor lenge skal kastet vare, og hvor lenge må du bremse? Hvor høyt over plassen må motoren starte til slutt?" }; }, fly: bremsOgLand },
    gruve1: { fra: "gruve1", lag(r) { const g = r(1, 2.4, 0.1), m = r(200, 800, 50), h = r(80, 130, 5), v = r(5, 15, 1); return { g, last: { m, festet: true }, start: { x: 0, y: h + 11.5, vx: 0, vy: -v }, program: "landing", intro: `Lasta er på ${m} kg, og den henger ${h} m over plata.`, sporsmal: "Hvor høyt over plata må lasta være når motoren starter, for at den skal stoppe akkurat ved plata?" }; }, fly: (b) => romslig(b, b.start.y - 11.5) },
    gruve2: { fra: "gruve1", lag(r) { const g = r(1.2, 2.4, 0.1), m = r(200, 700, 50), h = r(35, 70, 1), y = 25; return { ...FRI, g, last: { m, festet: true }, start: { x: 0, y, vx: 0, vy: 0 }, plasser: [], maal: "ring", ring: { x: 0, y: y + h + D.TYNGDEPUNKT, r: 4 }, felt: [-90, 90, -14, y + h + 25], program: "tid", typer: ["tid"], intro: `Skipet er i ro med ${m} kg last i tauet. Løft det ${h} m rett opp, så det snur i ringen.`, sporsmal: `Hva blir akselerasjonen når motoren løfter både skipet og ${m} kg last? Hvor lenge må den gå for at skipet skal stige ${h} m til sammen?` }; }, fly: (b) => [["tid", grense(0.3, 25, (v) => fly({ ...b, ring: null, maal: "land" }, [["tid", v]], (q) => !q.program && q.vy <= 0).y >= b.ring.y - D.TYNGDEPUNKT)]] },
    storm1: { fra: "storm1", lag(r) { const g = r(2, 5, 0.1), luft = r(1, 3.2, 0.1); return { g, luft, start: { x: 0, y: 40, vx: 0, vy: -8 }, felt: [-105, 105, -14, 90], program: "skjerm", typer: ["skjerm"], minst: 2.6, intro: `Åpne fallskjermen med en gang, og land med en fart mellom 2,6 m/s og 3,0 m/s.`, sporsmal: "Hvor stort areal gir en konstant fart på 2,8 m/s?" }; }, fly: (b) => [["skjerm", areal(b, 2.8)]], ogsaa: (b) => [[["skjerm", areal(b, 2.6)]]] },
    storm2: { fra: "storm1", lag(r) { const g = r(2, 4, 0.1), luft = r(1.4, 3, 0.1), h = r(130, 190, 5), v = jevn(g, luft); return { g, luft, start: { x: 0, y: h, vx: 0, vy: -v }, felt: [-105, 105, -14, h + 18], program: "vent", typer: ["skjerm", "vent"], minst: 2.6, intro: `Skipet faller med konstant fart, ${h} m over bakken. Åpne fallskjermen 20 m over bakken, og land med en fart mellom 2,6 m/s og 3,0 m/s.`, sporsmal: "Hvor lenge skal du vente? Hvor stort areal gir en konstant fart på 2,8 m/s?" }; },
      fly: (b) => [["vent", (b.start.y - 20) / -b.start.vy], ["skjerm", areal(b, 2.8, 20)]], ogsaa: (b, [[, t]]) => [[["vent", t - 0.3], ["skjerm", areal(b, 2.6, 20)]]] },
    rom1: { fra: "rom1", lag(r) { const m = r(800, 3600, 100); return { ...FRI, modul: { x: r(88, 104, 2), m, vx: 0 }, program: "fart", typer: ["fart"], intro: `Modulen på ${m} kg står stille. Den skal inn i stasjonen med 3,0 m/s.`, sporsmal: "Hvor fort må skipet gå for at skipet og modulen sammen skal få farten 3,0 m/s?" }; }, fly: (b) => stot(b) },
    rom2: { fra: "rom1", lag(r) { const m = r(800, 2600, 100), v = r(1, 4, 0.5) * (r(0, 1, 1) ? 0.5 : -1); return { ...FRI, modul: { x: v < 0 ? r(110, 124, 2) : r(76, 88, 2), m, vx: v }, port: 150, program: "fart", typer: ["fart"], intro: `Modulen på ${m} kg driver ${v < 0 ? "mot deg" : "bort fra deg"} i ${k(Math.abs(v), Number.isInteger(v * 2) ? 1 : 2)} m/s. Den skal inn i stasjonen med 3,0 m/s.`, sporsmal: "Hvor fort må skipet gå for at skipet og modulen sammen skal få farten 3,0 m/s mot stasjonen?" }; }, fly: (b) => stot(b) },
    magnet1: { fra: "ekstra2", lag(r) { const g = r(1.2, 3, 0.1), E = r(200, 500, 10); return { g, q: 0, maksQ: undefined, sone: { x0: -200, x1: 200, E }, start: { x: 0, y: 30, vx: 0, vy: -2.5 }, felt: [-60, 60, -14, 60], palett: "ekstra2", program: "ladning", typer: ["ladning"], intro: `Skipet faller med 2,5 m/s. Gi det en ladning med en gang, så farten holder seg konstant helt ned. Feltet virker rett oppover.`, sporsmal: "Hvor stor må ladningen være for at skipet skal falle med konstant fart? Regn med tre gjeldende siffer." }; },
      fly(b) { const q = grense(1, 60, (v) => fly(b, [["ladning", v]], (z) => z.t > 1).vy >= -2.5, 26); return [["ladning", q]]; }, ogsaa: (b, [[, q]]) => [[["ladning", q * 1.012]]] },
    magnet2: { fra: "magnet2", lag(r) { const v = r(10, 16, 1), B = r(30, 70, 5), R = r(18, 32, 1); return { ...FRI, start: { x: 0, y: -4, vx: v, vy: 0, vinkel: 90 }, sone: { x0: 60, x1: 400, B }, ring: { x: 0, y: 2 * R, r: 3, fart: 99 }, felt: [-40, 150, -26, 88], radius: R, program: "ladning", typer: ["ladning"], intro: `Magnetfeltet er ${B} T og snur skipet i en halvsirkel. Fly gjennom ringen, som henger ${2 * R} m over linja du kommer inn på. Du trenger ikke å bremse.`, sporsmal: `Farten er ${v} m/s. Hvor stor ladning gir en halvsirkel som ender ${2 * R} m høyere opp?` }; },
      fly: (b) => [["ladning", grense(-60, -0.5, (q) => { const s = fly({ ...b, ring: null, maal: "land" }, [["ladning", -q]], (z) => z.vx < 0 && z.x < 50); return s.y + D.TYNGDEPUNKT >= b.ring.y; }, 22) * -1]] },
    bane1: { fra: "bane1", lag(r) { const R = r(72, 100, 1); return { start: { x: 0, y: R - D.TYNGDEPUNKT, vx: 12, vy: 0, vinkel: 90 }, korridor: [R - 4, R + 4], grader: 180, felt: [-R - 32, R + 32, -R - 27, R + 27], program: "banefart", typer: ["banefart"], intro: `Du er ${R} m fra sentrum av planeten og går for sakte. Fly en halv runde i sirkelbane.`, sporsmal: `Hvor fort må skipet gå for å holde seg i en sirkelbane ${R} m fra sentrum?` }; },
      fly(b) { const R = b.start.y + D.TYNGDEPUNKT, avvik = (v) => { const s = fly({ ...b, korridor: null }, [["banefart", v]], (z) => z.runde >= 170); return Math.hypot(s.x, s.y + D.TYNGDEPUNKT) - R; }; return [["banefart", grense(9, 24, (v) => avvik(v) >= 0)]]; } },
    bane2: { fra: "bane2", lag: (r) => mote(r(62, 80, 1), r(104, 120, 1)), fly: tilRadius },
    ekstra1: { fra: "ekstra1", lag(r) { const g = r(1.2, 2.2, 0.1), phi = r(20, 40, 5), h = r(45, 80, 1); return { ...FRI, g, phi, plasser: [{ x0: -14, x1: 14, y: 0, start: true }], maal: "ring", ring: { x: 0, y: h + D.TYNGDEPUNKT, r: 4, fart: 99 }, program: "skra", typer: ["skra"], intro: `Ta av med ${phi}° helling mot høyre. Ringen henger i toppen av banen, ${h} m høyere enn der du står. Du trenger ikke å bremse.`, sporsmal: `Hvor lenge må motoren gå med ${phi}° helling for at toppen av banen skal være ${h} m over bakken?` }; },
      fly(b) { const t = topp(b, b.phi), s = fly({ ...b, ring: null, maal: "land" }, [["skra", t, b.phi]], (q) => !q.program && q.vy <= 0); if (s.x < 30 || s.x > 260) return null; b.ring.x = Math.round(s.x); b.felt = [-40, Math.max(150, b.ring.x + 50), -14, b.ring.y + 30]; return [["skra", t, b.phi]]; } },
    ekstra2: { fra: "ekstra2", lag(r) { const g = r(1.2, 2.4, 0.1), E = r(250, 500, 10), Q = r(9, 16, 1), h = r(80, 140, 5); if ((Q * E) / 1000 < 2 * g || (Q * E) / 1000 > 5 * g) return null; return { g, maksQ: Q, sone: { x0: -200, x1: 200, E }, start: { x: 0, y: h, vx: 0, vy: 0 }, felt: [-105, 105, -14, h + 16], program: "vent", typer: ["ladning", "vent"], intro: `Skipet faller fra ro, ${h} m over plassen. Batteriet gir høyst ${Q} C, og feltet virker rett oppover.`, sporsmal: `Hvor lenge kan skipet falle før du gir det ${Q} C, så den elektriske kraften stopper det akkurat ved bakken?` }; },
      fly(b) { const Q = b.maksQ, t = grense(0, Math.sqrt((2 * b.start.y) / b.g), (v) => fly({ ...b }, [["vent", v], ["ladning", Q]], (s) => s.vy > 0).status === "krasj", 20); return t < 9.9 ? [["vent", t - 0.03], ["ladning", Q]] : null;   // over 10 s ville tre siffer blitt for grovt
      }, ogsaa: (b, [[, t], q]) => [0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14].map((d) => [["vent", t - d], q]) },
    vrak1: { fra: "vrak1", lag(r) { const g = r(1.4, 3.2, 0.1), B = r(0.8, 2.4, 0.1), L = r(28, 34, 1); return { ...FRI, g, skinner: { y1: 200, B, L }, start: { x: 0, y: 40, vx: 0, vy: -6 }, felt: [-60, 60, -14, 62], program: "motstand", typer: ["motstand"], minst: 2.6, intro: `Skipet er alt i magnetfeltet på ${k(B, 1)} T, og det er ${L} m mellom skinnene. Land med en fart mellom 2,6 m/s og 3,0 m/s.`, sporsmal: "Hvilken resistans gir en konstant fart på 2,8 m/s?" }; },
      fly: (b) => [["motstand", R_(b, 2.8)]], ogsaa: (b) => [[["motstand", R_(b, 2.62)]]] },
    vrak2: { fra: "vrak2", lag(r) { const B = r(1.2, 3, 0.1), L = r(12, 18, 1), E = r(40, 90, 5), l = r(60, 90, 5); return { ...FRI, skinner: { x0: 40, x1: 40 + l, B, L, E: E * 1000 }, felt: [-30, 105 + l, -50, 50], program: "motstand", typer: ["motstand", "fart"], intro: `Sørlys trenger ${E} kJ. Magnetfeltet er ${k(B, 1)} T, avstanden mellom skinnene er ${L} m, og de er ${l} m lange. Kom fram til dokken med 2,5 m/s.`, sporsmal: `Hvor fort må skipet gå inn på skinnene, og hvor stor må resistansen være for at farten synker til 2,5 m/s på ${l} m?` }; },
      fly(b) { const { x0, x1, B, L, E } = b.skinner, v = Math.sqrt((2 * E) / D.SKIP.m + 6.25); return [["motstand", ((B * L) ** 2 * (x1 - x0)) / (D.SKIP.m * (v - 2.5))], ["fart", v]]; } },
    is1: { fra: "is1", lag: (r) => isen(r, false), fly: smelt },
    is2: { fra: "is1", lag: (r) => isen(r, true), fly: smelt },
    // Bremsingen til plata og ned i hula er øvd på fra før. Prøven er å finne varmetida for begge slags is med egne målinger (opptil 8 % feil godtas).
    kald1: { fra: "kald1", lag: (r) => isen(r, false, "so2"), fly: smelt, ogsaa: malt },
    kald2: { fra: "kald1", lag: (r) => isen(r, false, "ch4"), fly: smelt, ogsaa: malt },
    ekstra3: { fra: "ekstra3", lag: (r) => mote(r(104, 120, 1), r(66, 82, 1)), fly: tilRadius },
  };
  // Brettene i draape-verdener.js trekker tallene selv, med større sprik enn på brettet. Her står bare teksten.
  const NYE = {
    kraft1: { typer: ["heis"], intro: "En annen heis. Få den opp før porten stenger, uten at nødbremsen slår inn." },
    kraft2: { intro: "En annen sjakt og et nytt batteri. Møt plattforma når den akkurat er oppe." },
    stjerne1: { typer: ["fart", "vent"], intro: "En annen stjerne. Kom over lysfeltet før skjoldet blir for varmt. Du trenger ikke å bremse." },
    stjerne2: { typer: ["fart", "vent"], intro: "En annen stjerne, med et annet spekter. Kom til den siste skyggen før skjoldet blir for varmt. Du trenger ikke å bremse." },
    skred1: { intro: "Ny is og ny grus. Kjelken skal stoppe på merket." }, skred2: { intro: "Ny snø og ny last. Kjelken skal så vidt komme opp." },
    ringen1: { intro: "En annen ring. Få samme fart som golvet, og land på plassen." }, ringen2: { intro: "En ny loop og ny last. Kom rundt uten å slippe skinna, og uten at den ryker." },
    mork1: { intro: "Et nytt metall i låsen. Få opp døra før du er framme." }, mork2: { intro: "To nye metaller. Åpne låsen uten at alarmen går." },
    rela1: { intro: "Et myon dannes høyt oppe i atmosfæren. Det lever 2,20 μs på sin egen klokke og skal så vidt nå bakken.", sporsmal: "Hvor stor fart må myonet ha? Skriv svaret med minst fem desimaler.", hint: "<p>Klokka til myonet går saktere enn klokkene på bakken. Uttrykk tida på bakken ved farten, og tida for myonet ved lorentzfaktoren.</p>" },
    rela2: { intro: "Et nytt skip og en ny sluse. Skipet skal akkurat få plass." },
  };
  for (const id in NYE) PROVER[id] = { fra: id, mek: true };
  function mekbane(id, tilf) { const org = brett(id), b = { ...org, ...NYE[id], krystaller: [], id: "ny-" + id, prove: id, navn: "Regneprøve: " + org.navn, laant: false, tall: null }; D.nyeTall(b, tilf); return b; }
  // Resistansen som gir den konstante farten v i magnetbremsen
  const R_ = (b, v) => ((b.skinner.B * b.skinner.L) ** 2 * v) / (D.SKIP.m * b.g);
  function malt(b, [[, t], h]) { return [0.92, 1.08].map((f) => [["varm", t * f], h]); }
  function isen(r, volum, stoff) {   // smelt rilla, fall og land. Med volum må massen regnes ut fra tettheten.
    const g = r(1.2, 2.4, 0.1), h = r(50, 80, 1), T = stoff === "so2" ? -r(100, 190, 1) : stoff ? -r(193, 220, 1) : -r(10, 90, 1), P = r(20, 60, 5), m = stoff ? r(500, 2400, 10) : r(200, 900, 10), V = r(0.2, 0.9, 0.01), is = volum ? { V, rho: 920, T } : stoff ? { stoff, m, T } : { m, T };
    return { ...FRI, g, plasser: [{ x0: -14, x1: 14, y: h, start: true, is }, { x0: -14, x1: 14, y: 0, mal: true }], start: { x: 0, y: h, vx: 0, vy: 0 }, varme: { P: P * 1e6, c: 2100, l: 334000 }, felt: [-60, 60, -14, h + 26], palett: stoff ? (stoff === "so2" ? "kald1" : "kald2") : volum ? "is2" : "is1", program: "varm", typer: ["varm", "landing"], intro: `Smelt ${stoff ? `den ${stoff === "so2" ? "gule" : "blå"} ` : ""}isen (${volum ? `${k(V, 2)} m³` : `${m} kg`}, ${k(T)} °C), fall ${h} m og land.`, sporsmal: stoff ? "Hvor lenge må motoren varme? Bruk målingene dine fra laboratoriet. Hvor høyt over plassen må du så starte bremsingen?" : "Hvor lenge må motoren varme? Hvor høyt over plassen må du så starte bremsingen?" };
  }
  function smelt(b) { const t = D.smeltevarme(b, b.plasser[0].is) / b.varme.P; if (t < (b.plasser[0].is.stoff ? 4 : 2.8) || t > 12) return null; const h = grense(0, b.start.y, (v) => { const s = fly({ ...b, start: { ...b.start, y: b.start.y - 0.01 }, plasser: [b.plasser[1]] }, [["landing", v]], (q) => !q.program); return s.status === "flyr" || (s.status === "landet" && s.nedslag.vy < 0.25); }); return [["varm", t], ["landing", h]]; }
  function stot(b) { const v = grense(3.05, 18, (u) => { const s = fly(b, [["fart", u]]); return s.status === "krasj" && ["port", "kobling"].includes(s.grunn); }, 20), svar = Math.round(v * 100) / 100; return Math.abs(v - svar) < 0.001 && svar - b.modul.vx < D.KOBLING - 0.5 ? [["fart", svar]] : null; }
  const mote = (r0, r1) => ({ start: { x: 0, y: r0 - D.TYNGDEPUNKT, vx: Math.sqrt((D.GAMMA * 3e14) / r0), vy: 0, vinkel: 90 }, stasjon: { r: r1, fra: 0 }, felt: [-145, 145, -132, 132], program: "banefart", typer: ["banefart"], intro: `Du går i bane ${r0} m fra sentrum, og stasjonen går i bane ${r1} m fra sentrum. Stasjonen er akkurat der den skal være hvis du endrer farten med en gang.`, sporsmal: `Hvilken fart må skipet få for at banen skal nå akkurat til ${r1} m fra sentrum?` });

  const tre = (x) => Number(x.toPrecision(3)), avrund = (plan) => plan.map(([t, v, ...q]) => [t, tre(v), ...q]);
  const bestaar = (b, s) => D.stjerner(b, s).every(Boolean) && (!b.minst || s.nedslag.vy >= b.minst - 0.02);   // minst: laveste fart ved landing
  // Nye tall til prøven for brettet id
  function bane(id, tilf = Math.random) {
    if (PROVER[id].mek) return mekbane(id, tilf);
    const P = PROVER[id], fra = brett(P.fra), org = brett(id), r = (a, b, steg) => Number((a + steg * Math.floor(tilf() * (Math.round((b - a) / steg) + 1))).toFixed(4));
    for (let i = 0; i < 300; i++) {
      const tall = P.lag(r); if (!tall) continue; const b = { ...fra, palett: P.fra === id ? undefined : id, ...tall, hint: org.program === tall.program ? org.hint : undefined, tank: 60, krystaller: [], id: "ny-" + id, prove: id, navn: "Regneprøve: " + org.navn, verden: org.verden };
      const uten = { ...b, terreng: [] }, plan = P.fly(uten); if (!plan) continue; b.felt = uten.felt; const n = avrund(plan), flyginger = [plan, n, ...(P.ogsaa?.(uten, plan) || []), ...n.flatMap((_, j) => [0.995, 1.005].map((f) => n.map((q, a) => (a === j && q[0] !== "ladning" ? [q[0], q[1] * f, ...q.slice(2)] : q))))].map((p, a) => fly(a === 1 ? b : uten, p));
      if (flyginger[1].status !== "landet") continue; const inne = flyginger.filter((s) => s.status === "landet"), verst = (q) => Math.max(...inne.map((s) => s[q]));
      b.krav = { drivstoff: Math.ceil(verst("brukt") * 100.3 + 5) / 100, tid: Math.ceil(verst("t") * 101 + 10) / 100 }; b.tank = Math.max(8, Math.ceil(verst("brukt") * 1.6)); return b;
    }
    throw new Error("Fant ingen tall til regneprøven " + id);
  }
  const API = { PROVER, bane, bestaar, avrund, fly };
  if (node) module.exports = API; else window.DRAAPE_PROVE = API;
})();
