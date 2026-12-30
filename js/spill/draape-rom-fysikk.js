// Siste dråpe: fysikken i motorrommet og laboratoriet i Nordlys. Ingen tegning og ingen DOM. Kjøres også i Node av bygg/tester/draape-rom.mjs.
//
// Motorrommet: hver skipsdel eleven har funnet, skal stilles inn med ett tall. maal(p, v) regner ut det som skjer med verdien v, delt på det som skal skje,
// så 1 er riktig. Tallene er nye hver gang. sym og hva er størrelsen eleven skal finne, og det siste spørsmålet i sporsmal blir uthevet.
// Laboratoriet: hver verden gir en prøve med en ukjent størrelse. Eleven måler, tegner en linje eller leser av grafen, og regner ut størrelsen.
//   type "punkt"  punkt(p, x) gir én måling [X, Y] når bryteren står på x.   type "kurve"  kurve(p, x) gir { T, y(t) } for hele forløpet.
//   trekk(r)      trekker tallene. r(a, b, steg). Gir null hvis tallene ikke passer, og da trekkes det på nytt.   svar(p) er den ukjente størrelsen.
//   to            en ukjent størrelse til fra samme forsøk: { finn, enhet, n, tol (i enheten), svar }. Den spørres det om først.
// Ny del eller prøve: én linje i MOTOR eller PROVER i draape-lager.js, ett objekt her, og en tegning i draape-rom.js.
(function () {
  "use strict";
  const PI = Math.PI, G = 6.67e-11, QE = 1.6e-19, HEV = 0.414;   // Plancks konstant i eV per 10¹⁴ Hz
  const TOL = 0.025, LABTOL = 0.05;
  const trekker = (tilf) => (a, b, steg) => Number((a + steg * Math.floor(tilf() * (Math.round((b - a) / steg) + 1))).toPrecision(12));
  function trekk(L, tilf = Math.random) { const r = trekker(tilf); for (let i = 0; i < 500; i++) { const p = L.trekk(r); if (p) return p; } throw new Error("fant ingen tall"); }

  // k(x, desimaler) og t(x, siffer) skriver tall
  const MOTOR = {
    mot1: {
      navn: "Titanplata", kort: "Kraften fra boltene", sym: "F", hva: "kraften fra hver bolt", enhet: "N", sporsmal: "Den runde titanplata dekker et hull i skroget og er festet med bolter langs kanten. Lufta i skipet presser plata utover, og utenfor er det vakuum. Hvor stor kraft må hver bolt holde med?",
      hint: "Trykk er kraft delt på areal. Finn først kraften på hele plata. Pass på hva som er diameter, og hva som er radius.", lav: "Boltene holder ikke. Det hveser langs kanten av plata.", hoy: "Boltene er strammet for hardt, og plata bøyer seg.", ok: "Plata er helt tett.",
      tabell: (p, k) => [["Trykket i skipet, p", `${k(p.p, 1)} kPa`], ["Diameteren til plata, d", `${k(p.d, 1)} cm`], ["Antall bolter", p.n]],
      trekk: (r) => ({ p: r(70, 101, 0.5), d: r(42, 95, 0.5), n: r(6, 16, 2) }), maal: (p, v) => (p.n * v) / (p.p * 1000 * PI * (p.d / 200) ** 2),
    },
    mot2: {
      navn: "Pumpa", kort: "Hydrogen per minutt", sym: "P", hva: "effekten pumpa får tilført", enhet: "W", sporsmal: "Motoren varmer opp hydrogen og sender det ut bak. Pumpa løfter hydrogenet opp til motoren, men en del av energien går tapt. Hvor stor effekt må pumpa få tilført?",
      hint: "Hvor mye energi trengs for å løfte det som pumpes på ett minutt? Bare en del av energien pumpa får, går til å løfte.", lav: "Det kommer for lite hydrogen fram.", hoy: "Det kommer for mye hydrogen, og ventilen slår ut.", ok: "Hydrogenet strømmer jevnt.",
      tabell: (p, k) => [["Hydrogen per minutt", `${p.m} kg`], ["Høyden, h", `${k(p.h, 2)} m`], ["Tyngdeakselerasjon om bord, g", `${k(p.g, 2)} m/s²`], ["Virkningsgrad", `${p.n} %`]],
      trekk: (r) => ({ m: r(300, 900, 10), h: r(2.5, 6, 0.05), g: r(3, 9, 0.05), n: r(41, 79, 1) }), maal: (p, v) => ((p.n / 100) * v * 60) / (p.g * p.h) / p.m,
    },
    mot3: {
      navn: "Tanken", kort: "Fart", sym: "m", hva: "massen til drivstoffet", enhet: "kg", sporsmal: "Når Nordlys skal manøvrere, brukes små hjelpemotorer som brenner vanlig drivstoff. Skipet skal fra ro opp i farten du ser under. Hvor mye drivstoff må hjelpemotorene brenne?",
      hint: "Hvor stor kinetisk energi skal skipet få? Bare en del av energien i drivstoffet blir til kinetisk energi i skipet.", lav: "Hjelpemotorene slukner før Nordlys har nok fart.", hoy: "Nordlys får for stor fart.", ok: "Mengden er riktig, og ventilen er åpen.",
      tabell: (p, k) => [["Massen til Nordlys", `${p.M} tonn`], ["Farten, v", `${k(p.v, 1)} m/s`], ["Energi i drivstoffet", `${k(p.H, 1)} MJ/kg`], ["Virkningsgrad", `${k(p.n, 1)} %`]],
      trekk: (r) => ({ M: r(410, 890, 10), v: r(25, 60, 0.5), H: r(38, 46, 0.5), n: r(12, 28, 0.5) }), maal: (p, v) => (Math.sqrt((2 * (p.n / 100) * p.H * 1e6 * v) / (p.M * 1000)) / p.v) ** 2,
    },
    mot4: {
      navn: "Spolen", kort: "Magnetfeltet", sym: "B", hva: "den magnetiske flukstettheten", enhet: "T", sporsmal: "Ionene i flammen skal gå i sirkel i magnetfeltet, så de ikke treffer glasset. Hvor sterkt må feltet være?",
      hint: "Hvilken kraft holder ionene i sirkelbanen? Farten står vinkelrett på feltet. Husk enhetene.", lav: "Sirkelen blir for stor, og ionene treffer glasset.", hoy: "Sirkelen blir for liten, og flammen kveles.", ok: "Flammen holder seg midt i glasset.",
      tabell: (p, k) => [["Massen til ett ion", `${k(p.m, 2)} · 10⁻²⁶ kg`], ["Ladningen", "1,60 · 10⁻¹⁹ C"], ["Farten, v", `${k(p.v, 2)} · 10⁵ m/s`], ["Radien, r", `${k(p.r, 1)} cm`]],
      trekk: (r) => ({ m: r(2, 7, 0.01), v: r(1.2, 4, 0.01), r: r(12, 30, 0.1) }), maal: (p, v) => p.r / 100 / ((p.m * 1e-26 * p.v * 1e5) / (QE * v)),
    },
    mot5: {   // fra sirkelbanen til den totale energien 0
      navn: "Drivstoffet", kort: "Energien skipet får", sym: "m", hva: "massen til fusjonsdrivstoffet", enhet: "g", sporsmal: "Nordlys går i sirkelbane rundt planeten og skal helt ut av gravitasjonsfeltet. Fusjonen i motoren gir energien, og hydrogen sendes ut bak og gir skyvkraften. Hvor mange gram fusjonsdrivstoff trengs det minst?",
      hint: "I sirkelbanen har skipet både kinetisk og potensiell energi. Hvor stor er den totale energien der, og hvor stor må den minst være for at skipet skal slippe helt unna?", lav: "Banen blir lengre, men Nordlys kommer tilbake til planeten.", hoy: "Nordlys slipper unna, men bruker for mye drivstoff.", ok: (p) => `Nordlys slipper akkurat unna. Med hydrogen og oksygen måtte du hatt omtrent ${Number(((G * p.M * 1e23 * p.m * 1000) / (2 * p.r * 1e6) / 13e6 / 1000).toPrecision(2))} tonn for å få like mye energi.`,
      tabell: (p, k) => [["Massen til planeten, M", `${k(p.M, 2)} · 10²³ kg`], ["Radien til banen, r", `${k(p.r, 2)} · 10⁶ m`], ["Massen til Nordlys", `${p.m} tonn`], ["Energi til skipet fra 1 g fusjonsdrivstoff", `${k(p.H, 1)} GJ`], ["Gravitasjonskonstanten, γ", "6,67 · 10⁻¹¹ Nm²/kg²"]],
      trekk: (r) => ({ M: r(1.2, 8, 0.01), r: r(3, 8, 0.01), m: r(410, 890, 10), H: r(12, 38, 0.5) }), maal: (p, v) => (v * p.H * 1e9) / ((G * p.M * 1e23 * p.m * 1000) / (2 * p.r * 1e6)),
    },
    mot6: {
      navn: "Generatoren", kort: "Spenning", sym: "f", hva: "omdreiningene per sekund", enhet: "Hz", sporsmal: "Spolen i generatoren roterer i et magnetfelt. Hvor fort må den rotere for at den største spenningen blir riktig?",
      hint: "Fluksen gjennom spolen varierer som en cosinusfunksjon. Den induserte spenningen er størst når fluksen endrer seg raskest. Hva er vinkelfarten når du vet omdreiningene per sekund?", lav: "Spenningen er for lav, og lampene blinker svakt.", hoy: "Spenningen er for høy, og sikringen går.", ok: "Spenningen er riktig.",
      tabell: (p, k) => [["Antall vindinger, N", p.N], ["Spolen er kvadratisk, side", `${k(p.s, 1)} cm`], ["Magnetisk flukstetthet, B", `${k(p.B, 3)} T`], ["Største spenning", `${p.U} V`]],
      trekk(r) { const p = { N: r(60, 200, 10), s: r(12, 30, 0.5), B: r(0.05, 0.3, 0.005), U: r(200, 325, 5) }, f = p.U / (p.N * p.B * (p.s / 100) ** 2) / (2 * PI); return f > 8 && f < 60 ? p : null; }, maal: (p, v) => (p.N * p.B * (p.s / 100) ** 2 * 2 * PI * v) / p.U,
    },
  };

  // Isen fra Frostmånen: smeltepunktet og smeltevarmen er de samme for alle (STOFF i draape-fysikk.js), men massen og starttemperaturen er nye. cv er
  // varmekapasiteten til væska, og topp er temperaturen der forsøket stopper, før den koker.
  const STOFF = (typeof module !== "undefined" && module.exports ? require("./draape-fysikk.js") : window.DRAAPE).STOFF;
  function frossen(q, navn, cv, topp, y, m, T0) {
    return {
      navn, finn: "Smeltevarmen", enhet: "kJ/kg", n: 0, to: { finn: "Smeltepunktet", enhet: "°C", n: 1, tol: 1.5, svar: () => q.Ts }, type: "kurve", linje: false, tol: 0.07,
      om: "Dette er ikke vann. Varm isen med konstant effekt, og følg temperaturen. Du trenger resultatene på Frostmånen.", hint: "Temperaturen står stille mens isen smelter. Hvilken temperatur er det? Hvor lenge varer det, og hvor mye energi får isen da?",
      bryter: { navn: "Effekt", enhet: "W", min: 100, maks: 300, steg: 10, start: 100, n: 0 }, tabell: (p, k) => [["Massen til isen, m", `${k(p.m, 3)} kg`]], akser: () => [akse("Tid", "s", 0, 600, 100, 0), akse("Temperatur", "°C", ...y, 1)],
      trekk: (r) => ({ m: r(...m, 0.005), T0: r(...T0, 1) }), svar: () => q.l / 1000,
      kurve(p, P) { const a = (p.m * q.c * (q.Ts - p.T0)) / P, b = a + (p.m * q.l) / P; return { T: Math.min(600, b + (p.m * cv * (topp - q.Ts)) / P), y: (t) => (t < a ? p.T0 + ((q.Ts - p.T0) * t) / a : t < b ? q.Ts : q.Ts + (P * (t - b)) / (p.m * cv)), a, b }; },
    };
  }
  const akse = (navn, enhet, min, maks, steg, n) => ({ navn, enhet, min, maks, steg, n });   // n er antall desimaler i avlesningen
  // Et pent høyeste tall på aksen, minst x, og avstanden mellom strekene
  function pen(x) { const e = 10 ** Math.floor(Math.log10(x / 4)), s = [1, 2, 2.5, 5, 10].map((q) => q * e).find((q) => q * 5 >= x); return [Math.ceil(x / s - 1e-9) * s, s]; }
  const LAB = {
    "lab-maanen": {
      navn: "Månestein", finn: "Tettheten til steinen", enhet: "g/cm³", n: 2, type: "punkt", linje: true, om: "Glasset med vann står på vekta. Legg i steiner, og les av volumet og massen. Vekta viser også massen til glasset og vannet.",
      hint: "Massen øker når du legger i stein, og volumet øker også. Hva forteller stigningstallet til linja?", bryter: { navn: "Steiner i glasset", enhet: "", min: 0, maks: 8, steg: 1, start: 0, n: 0 },
      tabell: () => [], akser: () => [akse("Volum", "cm³", 200, 450, 50, 0), akse("Masse", "g", 400, 1200, 200, 0)],
      trekk(r) { const p = { rho: r(2.3, 3.9, 0.01), m0: r(480, 580, 1), V0: 250, v: Array.from({ length: 8 }, () => r(14, 22, 1)) }; return [4, 8].every((n) => { const [V, m] = this.punkt(p, n); return Math.abs(m / V / p.rho - 1) > 0.12; }) ? p : null; },
      punkt(p, n) { const V = p.v.slice(0, n).reduce((a, x) => a + x, 0); return [p.V0 + V, p.m0 + p.rho * V]; }, svar: (p) => p.rho,
    },
    "lab-gruva": {
      navn: "Titanlegering", finn: "Varmekapasiteten til metallet", enhet: "J/(kg·K)", n: 0, type: "kurve", linje: true, om: "Klossen er isolert og varmes med konstant effekt. Velg effekten, og start klokka.",
      hint: "Finn hvor mye temperaturen øker på en bestemt tid. Hvor mye energi har klossen fått da?", bryter: { navn: "Effekt", enhet: "W", min: 100, maks: 300, steg: 10, start: 100, n: 0 },
      tabell: (p, k) => [["Massen til klossen, m", `${k(p.m, 2)} kg`]], akser: () => [akse("Tid", "s", 0, 120, 20, 0), akse("Temperatur", "°C", 0, 100, 20, 1)],
      trekk: (r) => ({ c: r(470, 620, 1), m: r(1, 1.8, 0.01), T0: r(17, 24, 0.5) }), kurve: (p, P) => ({ T: 120, y: (t) => p.T0 + (P * t) / (p.m * p.c) }), svar: (p) => p.c,
    },
    "lab-stormen": {
      navn: "Gass fra stormen", finn: "Tettheten til gassen", enhet: "kg/m³", n: 2, type: "punkt", linje: true, om: "Kulene er like store, men har ulik masse. Slipp dem i gassen. De når raskt konstant fart, og måleren viser den.",
      hint: "Når farten er konstant, er luftmotstanden like stor som tyngden: L = ½ρCAv². Hva er stigningstallet i grafen et uttrykk for?", bryter: { navn: "Massen til kula", enhet: "g", min: 10, maks: 100, steg: 5, start: 10, n: 0 },
      tabell: (p, k) => [["Tyngdeakselerasjon, g", `${k(p.g, 2)} m/s²`], ["Tverrsnittet til kula, A", `${k(p.A, 1)} cm²`], ["Formfaktor, C", "0,45"]],
      akser(p) { const [x, dx] = pen(this.punkt(p, 100)[0]), [y, dy] = pen(0.1 * p.g); return [akse("Fart i andre, v²", "m²/s²", 0, x, dx, x > 200 ? 0 : 1), akse("Tyngde, G", "N", 0, y, dy, 3)]; },
      trekk: (r) => ({ rho: r(1.5, 6, 0.01), A: r(20, 40, 0.5), g: r(3, 9, 0.05) }), punkt: (p, m) => [(2 * (m / 1000) * p.g) / (p.rho * 0.45 * p.A * 1e-4), (m / 1000) * p.g], svar: (p) => p.rho,
    },
    "lab-rommet": {
      navn: "Kabel fra stasjonen", finn: "Fjærstivheten til kabelen", enhet: "N/m", n: 0, type: "punkt", linje: true, om: "Kabelen er elastisk og følger Hookes lov. Heng på lodd, og mål hele lengden av kabelen.",
      hint: "Kabelen har en lengde også uten lodd. Hvor mye øker kraften når kabelen blir litt lengre?", bryter: { navn: "Massen til loddene", enhet: "kg", min: 1, maks: 10, steg: 0.5, start: 1, n: 1 },
      tabell: (p, k) => [["Tyngdeakselerasjon, g", `${k(p.g, 2)} m/s²`]],
      akser(p) { const m = this.punkt(p, 10)[0], [y, dy] = pen(10 * p.g); return [akse("Lengden av kabelen", "m", 0.6, m > 1.4 ? 1.8 : 1.4, 0.2, 3), akse("Tyngden av loddene", "N", 0, y, dy, 1)]; },
      trekk(r) { const p = { k: r(150, 420, 1), l0: r(0.75, 0.95, 0.005), g: r(5, 9, 0.05) }, l = this.punkt(p, 10)[0]; return l > 1.05 && l < 1.75 ? p : null; }, punkt: (p, m) => [p.l0 + (m * p.g) / p.k, m * p.g], svar: (p) => p.k,
    },
    "lab-isen": {
      navn: "Is fra Isplaneten", finn: "Smeltevarmen til isen", enhet: "kJ/kg", n: 0, type: "kurve", linje: false, om: "Isen er blandet med et ukjent stoff. Varm den med konstant effekt, og følg temperaturen.",
      hint: "Hva skjer med energien mens temperaturen står stille? Les av når det begynner og slutter.", bryter: { navn: "Effekt", enhet: "W", min: 200, maks: 800, steg: 20, start: 200, n: 0 },
      tabell: (p, k) => [["Massen til isen, m", `${k(p.m, 3)} kg`]], akser: () => [akse("Tid", "s", 0, 600, 100, 0), akse("Temperatur", "°C", -40, 60, 20, 1)],
      trekk: (r) => ({ l: r(230, 390, 1), m: r(0.2, 0.4, 0.005), T0: -r(18, 34, 1) }), svar: (p) => p.l,
      kurve(p, P) { const a = (p.m * 2100 * -p.T0) / P, b = a + (p.m * p.l * 1000) / P, y = (t) => (t < a ? p.T0 * (1 - t / a) : t < b ? 0 : (P * (t - b)) / (p.m * 4180)); return { T: Math.min(600, b + (p.m * 4180 * 55) / P), y, a, b }; },
    },
    "lab-ekstra": {
      navn: "Ukjent stein", finn: "Halveringstiden", enhet: "min", n: 1, tol: 0.08, type: "kurve", linje: false, om: "Steinen er radioaktiv. Velg avstanden til måleren, og tell. Måleren fanger også opp bakgrunnsstråling.",
      hint: "Bakgrunnsstrålingen halveres ikke. Trekk den fra før du sammenlikner to verdier.", bryter: { navn: "Avstand til steinen", enhet: "cm", min: 5, maks: 20, steg: 1, start: 20, n: 0 },
      tabell: (p) => [["Bakgrunnsstråling", `${p.b} Bq`]], akser(p, d) { const [y, dy] = pen(this.kurve(p, d).y(0) * 1.12); return [akse("Tid", "min", 0, 120, 20, 0), akse("Målt aktivitet", "Bq", 0, y, dy, 0)]; },
      trekk: (r) => ({ T: r(12, 40, 0.5), A: r(450, 900, 10), b: r(90, 160, 5) }), kurve: (p, d) => ({ T: 120, y: (t) => p.A * (10 / d) ** 2 * 2 ** (-t / p.T) + p.b }), svar: (p) => p.T,
    },
    "lab-magnet": {
      navn: "Krystall fra Magnethula", finn: "Magnetisk flukstetthet", enhet: "T", n: 3, type: "punkt", linje: true, om: "Magneten med krystallen står på vekta. Strømmen i lederen gir en kraft på magneten. Vekta viser også tyngden av magneten.",
      hint: "Kraften på magneten er like stor som kraften på lederen (Newtons 3. lov). Hva er stigningstallet i grafen et uttrykk for?", bryter: { navn: "Strømmen i lederen", enhet: "A", min: 0, maks: 10, steg: 0.5, start: 0, n: 1 },
      tabell: (p, k) => [["Lengden av lederen i feltet", `${k(p.L, 1)} cm`]], akser(p) { const [m, d] = pen(this.punkt(p, 10)[1] - p.G), a = Math.floor(p.G / d) * d; return [akse("Strøm, I", "A", 0, 10, 2, 1), akse("Vekta viser", "N", a, a + m + d, d, 3)]; },
      trekk: (r) => ({ B: r(0.12, 0.45, 0.001), L: r(5, 12, 0.1), G: r(3.2, 6.4, 0.01) }), punkt: (p, I) => [I, p.G + (p.B * I * p.L) / 100], svar: (p) => p.B,
    },
    "lab-planet": {
      navn: "Metall fra banen", finn: "Løsrivningsarbeidet", enhet: "eV", n: 2, type: "punkt", linje: true, om: "Lys treffer metallet i et vakuumrør. Velg frekvensen til lyset, og mål den største kinetiske energien til elektronene.",
      hint: "Energien til et foton deles mellom å løsrive elektronet og å gi det kinetisk energi. Hvor skjærer linja aksene, og hva betyr det?", bryter: { navn: "Frekvensen til lyset", enhet: "· 10¹⁴ Hz", min: 4, maks: 14, steg: 0.2, start: 4, n: 1 },
      tabell: () => [["Plancks konstant, h", "4,14 · 10⁻¹⁵ eVs"]], akser: () => [akse("Frekvens, f", "10¹⁴ Hz", 0, 14, 2, 1), akse("Største kinetiske energi", "eV", -4, 5, 1, 2)],
      trekk: (r) => ({ W: r(1.9, 3.8, 0.01) }), punkt: (p, f) => (HEV * f - p.W > 0.02 ? [f, HEV * f - p.W] : null), tomt: "Ingen elektroner blir løsrevet med denne frekvensen.", svar: (p) => p.W,
    },
    "lab-vrak": {
      navn: "Spole fra Sørlys", finn: "Antall vindinger i spolen", enhet: "", n: 0, type: "punkt", linje: true, om: "Vogna kjører spolen inn i magnetfeltet med konstant fart. Voltmeteret er gammelt og viser ikke 0 når spolen står stille.",
      hint: "Når spolen er på vei inn i feltet, endrer fluksen seg jevnt. Hver vinding gir like mye spenning. Hva er stigningstallet i grafen et uttrykk for?", bryter: { navn: "Farten til vogna", enhet: "m/s", min: 0.2, maks: 2, steg: 0.1, start: 0.2, n: 1 },
      tabell: (p, k) => [["Magnetisk flukstetthet, B", `${k(p.B, 3)} T`], ["Høyden av spolen", `${k(p.l, 1)} cm`]], akser(p) { const [y, d] = pen(this.punkt(p, 2)[1]); return [akse("Fart, v", "m/s", 0, 2, 0.5, 2), akse("Spenning, U", "V", 0, y, d, 2)]; },
      trekk(r) { const p = { N: r(40, 160, 1), B: r(0.1, 0.4, 0.005), l: r(5, 10, 0.1), u: 0 }; p.u = r(0.15, 0.4, 0.01) * p.N * p.B * (p.l / 100) * 2; return p; }, punkt: (p, v) => [v, (p.N * p.B * p.l * v) / 100 + p.u], svar: (p) => p.N,
    },
    "lab-gul": frossen(STOFF.so2, "Gul is", 1360, -25, [-120, -20, 20], [0.15, 0.3], [-112, -95]),
    "lab-blaa": frossen(STOFF.ch4, "Blå is", 3400, -165, [-210, -160, 10], [0.25, 0.45], [-203, -194]),
    "lab-kraft": {
      navn: "Batteri fra Kraftstasjonen", finn: "Den indre resistansen i batteriet", enhet: "Ω", n: 2, type: "punkt", linje: true, om: "Batteriet er koblet til en motstand du kan endre. Mål strømmen i kretsen og spenningen over polene på batteriet.",
      hint: "Noe av spenningen går tapt inne i batteriet når det går strøm: U = ε − Rᵢ · I. Hvor i grafen finner du Rᵢ?", bryter: { navn: "Resistansen i den ytre kretsen", enhet: "Ω", min: 2, maks: 20, steg: 0.5, start: 20, n: 1 },
      tabell: () => [], akser(p) { const [x, dx] = pen(this.punkt(p, 2)[0]), [y, dy] = pen(p.E); return [akse("Strøm, I", "A", 0, x, dx, 2), akse("Polspenning, U", "V", 0, y, dy, 2)]; },
      trekk(r) { const p = { E: r(9, 18, 0.1), Ri: r(1.2, 4, 0.01) }; return Math.abs(p.Ri - 2) > 0.15 ? p : null; }, punkt: (p, R) => { const I = p.E / (R + p.Ri); return [I, p.E - p.Ri * I]; }, svar: (p) => p.Ri,
    },
    "lab-skred": {
      navn: "Snø fra Skredfjellet", finn: "Friksjonstallet mellom kjelken og snøen", enhet: "", n: 3, type: "punkt", linje: true, om: "Vinsjen drar kjelken bortover snøen med konstant fart. Legg lodd på kjelken, og mål kraften i snora. Du vet ikke massen til kjelken.",
      hint: "Når farten er konstant, er kraften i snora like stor som friksjonen. Kjelken har også masse. Hva er stigningstallet i grafen et uttrykk for?", bryter: { navn: "Massen til loddene", enhet: "kg", min: 0, maks: 10, steg: 0.5, start: 0, n: 1 },
      tabell: (p, k) => [["Tyngdeakselerasjon, g", `${k(p.g, 2)} m/s²`]], akser(p) { const [y, dy] = pen(this.punkt(p, 10)[1]); return [akse("Massen til loddene", "kg", 0, 10, 2, 1), akse("Kraften i snora", "N", 0, y, dy, 2)]; },
      trekk: (r) => ({ my: r(0.03, 0.12, 0.001), g: r(3.2, 9, 0.05), M: r(2.5, 6, 0.1) }), punkt: (p, m) => [m, p.my * (p.M + m) * p.g], svar: (p) => p.my,
    },
    "lab-stjerna": {
      navn: "Skjoldplate fra Stjerna", finn: "Andel av strålingen plata absorberer", enhet: "%", n: 0, type: "kurve", linje: true, om: "Pæra stråler likt i alle retninger. Skjermen reflekterer ikke, og plata er isolert.",
      hint: "Hvor stor effekt treffer hver kvadratmeter i denne avstanden fra lampa? Hvor mye energi tar plata imot hvert sekund når temperaturen øker som i grafen?", bryter: { navn: "Avstand fra pæra til plata", enhet: "cm", min: 20, maks: 60, steg: 2, start: 60, n: 0 },
      tabell: (p, k) => [["Utstrålt effekt, P", `${p.P} W`], ["Plata, A og m", `${k(p.A, 0)} cm² og ${k(p.m, 3)} kg`], ["Varmekapasitet, c", `${p.c} J/(kg·K)`]],
      akser(p, d) { const [y, dy] = pen(this.kurve(p, d).y(200) - 20); return [akse("Tid", "s", 0, 200, 40, 0), akse("Temperatur", "°C", 20, 20 + y, dy, dy < 2 ? 2 : 1)]; },
      trekk: (r) => ({ a: r(35, 95, 1), P: r(400, 900, 10), A: r(80, 160, 5), m: r(0.04, 0.09, 0.005), c: r(450, 950, 10) }), kurve: (p, d) => ({ T: 200, y: (t) => 20 + ((p.a / 100) * p.P * p.A * 1e-4 * t) / (4 * PI * (d / 100) ** 2 * p.m * p.c) }), svar: (p) => p.a,
    },
    "lab-ringen": {
      navn: "Lodd fra Ringen", finn: "Massen til loddet", enhet: "kg", n: 3, type: "punkt", linje: true, om: "Loddet går i sirkel i sentrifugen, uten friksjon mot armen. En kraftmåler holder det på plass. Måleren er gammel og viser ikke 0 når loddet står stille.",
      hint: "Hvilken kraft må til for å holde loddet i sirkelbanen? Hva er stigningstallet i grafen et uttrykk for?", bryter: { navn: "Omdreininger per sekund", enhet: "Hz", min: 0.2, maks: 2, steg: 0.1, start: 0.2, n: 1 },
      tabell: (p, k) => [["Radien i sirkelen, r", `${k(p.r, 1)} cm`]], akser(p) { const q = this.punkt(p, 2), [x, dx] = pen(q[0]), [y, dy] = pen(q[1]); return [akse("Fart i andre, v²", "m²/s²", 0, x, dx, 1), akse("Kraftmåleren viser", "N", 0, y, dy, 2)]; },
      trekk(r) { const p = { m: r(0.15, 0.6, 0.001), r: r(40, 85, 0.5), S: 0 }; p.S = Number((r(0.18, 0.35, 0.01) * p.m * (4 * PI) ** 2 * (p.r / 100)).toFixed(2)); return p; }, punkt: (p, f) => { const v2 = (2 * PI * f * (p.r / 100)) ** 2; return [v2, p.S + (p.m * v2) / (p.r / 100)]; }, svar: (p) => p.m,
    },
    "lab-mork": {
      navn: "Krystall fra Mørkestasjonen", finn: "Avstanden mellom atomlagene", enhet: "pm", n: 0, type: "punkt", linje: true, om: "Elektroner blir akselerert og sendt gjennom krystallen. De treffer ett og ett, men til sammen lager de en ring på skjermen, som bølger gjør. Måleren regner ut bølgelengden λ = h/p.",
      hint: "Krystallen virker som et gitter, og ringen er maksimum av første orden. Hva er vinkelen til ringen når du vet radien og avstanden til skjermen? For små vinkler er sin θ ≈ tan θ.", bryter: { navn: "Spenningen som akselererer elektronene", enhet: "kV", min: 2, maks: 8, steg: 0.25, start: 8, n: 2 },
      tabell: () => [["Avstand fra krystallen til skjermen, L", "135 mm"]], akser: () => [akse("Bølgelengden til elektronene, λ", "pm", 0, 30, 5, 1), akse("Radien til ringen, r", "mm", 0, 35, 5, 1)],
      trekk: (r) => ({ d: r(112, 230, 1) }), punkt: (p, U) => { const l = (6.63e-34 / Math.sqrt(2 * 9.11e-31 * QE * U * 1000)) * 1e12; return [l, (135 * l) / p.d]; }, svar: (p) => p.d,
    },
    "lab-rela": {
      navn: "Lysklokke", finn: "Avstanden mellom speilene i klokka", enhet: "m", n: 2, type: "punkt", linje: true, om: "Dette er en simulering, for ingen kan kjøre en klokke så fort. I klokka går en lyspuls fra det nederste speilet til det øverste og ned igjen. Klokka kjører forbi deg, og du måler hvor lang tid turen opp og ned tar.",
      hint: "Lysfarten er den samme for alle. Hvor lang tid bruker lyset opp og ned for en som følger med klokka? Hva er γ da?", bryter: { navn: "Farten til klokka", enhet: "· c", min: 0.1, maks: 0.95, steg: 0.05, start: 0.1, n: 2 },
      tabell: () => [["Lysfarten, c", "3,00 · 10⁸ m/s"]], akser(p) { const [y, dy] = pen(this.punkt(p, 0.95)[1]); return [akse("Lorentzfaktoren, γ", "", 0, 3.5, 0.5, 2), akse("Tida opp og ned", "ns", 0, y, dy, 1)]; },
      trekk: (r) => ({ L: r(0.9, 3.2, 0.01) }), punkt: (p, b) => { const g = 1 / Math.sqrt(1 - b * b); return [g, (g * 2 * p.L) / 0.3]; }, svar: (p) => p.L,
    },
  };
  // En måling med litt støy: opptil 0,5 % av aksen
  function maal(id, p, x, tilf = Math.random) { const L = LAB[id], q = L.punkt(p, x); if (!q) return null; const [, ay] = L.akser(p, x); return [q[0], q[1] + (tilf() - 0.5) * 0.01 * (ay.maks - ay.min)]; }
  // Hele kurven som punkter [t, y]
  function kurve(id, p, x, tilf = Math.random, n = 240) { const L = LAB[id], k = L.kurve(p, x), [, ay] = L.akser(p, x); return Array.from({ length: n + 1 }, (_, i) => { const t = (k.T * i) / n, y = k.y(t); return [t, y + (tilf() - 0.5) * (id === "lab-ekstra" ? 1.5 * Math.sqrt(y) : 0.01 * (ay.maks - ay.min))]; }); }
  const tol = (id) => LAB[id].tol || LABTOL, riktigTo = (id, p, w) => !LAB[id].to || Math.abs(w - LAB[id].to.svar(p)) <= LAB[id].to.tol + 1e-9, riktigLab = (id, p, v, w) => (w === undefined || riktigTo(id, p, w)) && Math.abs(v / LAB[id].svar(p) - 1) <= tol(id) + 1e-9, riktigMotor = (id, p, v) => Math.abs(MOTOR[id].maal(p, v) - 1) <= TOL;
  const API = { MOTOR, LAB, TOL, LABTOL, trekk, maal, kurve, tol, riktigTo, riktigLab, riktigMotor };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_ROMFYSIKK = API;
})();
