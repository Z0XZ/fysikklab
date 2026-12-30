// Siste dråpe (fysikklab.no/spill/siste-draape): fysikken og banene, uten tegning. Kjøres også i Node av bygg/tester/draape.mjs.
//
// Alt er i SI-enheter. Skipet har konstant masse, og motoren gir enten full skyvekraft eller ingenting. Mellom hvert steg er
// kreftene konstante, så bevegelseslikningene for konstant akselerasjon gir eksakt bevegelse. Brennprogrammene starter og stopper
// nøyaktig der de skal, midt i et steg hvis det trengs. Derfor stemmer det eleven regner ut for hånd, med det som skjer i spillet.
//
// Skipet: (x, y) er punktet midt mellom føttene, vinkel er hellingen fra loddlinja i grader (positiv mot høyre).
// Høyden h er høyden til føttene (eller lasta) over landingsplassen, som ligger i y = 0 på alle banene med landingsplass.
//
// Månebanene har bare konstante krefter. I de andre verdenene kommer tau, luft, felt og gravitasjon fra en planet i tillegg. Der
// endrer kreftene seg underveis, og bevegelsen regnes ut numerisk med Heuns metode og steg på 1/240 s (flyttNumerisk).
(function () {
  "use strict";
  const RAD = Math.PI / 180;
  const SKIP = { m: 1000, F: 4500, rot: 130, maksFart: 3, maksSide: 2, maksVinkel: 12 };
  const DT = 1 / 240;
  const TAU_LENGDE = 14, LAST = 1.5;                    // tauet (m) og halve høyden til lasta (m)
  const LUFT = { skip: 0.5 * 20, skjerm: 1.5 };         // C · A for skipet (m²) og C for fallskjermen
  const MODUL = 10, KOBLING = 15, GAMMA = 6.67e-11;     // halve lengden til modulen (m), største fart når skipet kobler seg på (m/s), gravitasjonskonstanten
  // Punkter på skipet som kan treffe terrenget [til høyre, opp] når skipet står rett. Skipet er 8 m høyt og 7 m bredt.
  const TYNGDEPUNKT = 4, PUNKTER = [[-3.4, 0], [3.4, 0], [-2.6, 4], [2.6, 4], [-1.5, 7], [1.5, 7], [0, 8]];

  // terreng: mangekanter av fjell. plasser: flater det går an å stå på, { x0, x1, y, mal: landingsplassen, start: der skipet står }.
  // krav: grensene for stjernene, drivstoff (sekunder med full gass) og tid (s)
  const BANER = [
    { id: "ned", navn: "Rett ned", g: 1.62, start: { x: 0, y: 120, vx: 0, vy: -20 }, tank: 16, krav: { drivstoff: 7.7, tid: 9.5 },
      felt: [-105, 105, -14, 138], program: "landing", krystaller: [[6.5, 86], [9, 55], [6.5, 25]],
      terreng: [[[-400, -60], [-400, 70], [-150, 62], [-112, 48], [-92, 30], [-70, 26], [-52, 10], [-34, 8], [-14, 0], [14, 0], [30, 6], [47, 5], [66, 21], [84, 19], [104, 42], [140, 55], [400, 66], [400, -60]]],
      plasser: [{ x0: -14, x1: 14, y: 0, mal: true }],
      intro: "Du faller mot månen med 20 m/s. Brems, men ikke for tidlig: Hvert sekund med gass koster drivstoff.",
      sporsmal: "Hvor høyt over landingsplassen må motoren starte for at skipet akkurat skal stoppe ved bakken?" },
    { id: "fjell", navn: "Over fjellet", g: 1.62, start: { x: 0, y: 80, vx: 30, vy: 0 }, tank: 22, krav: { drivstoff: 11.3, tid: 12.9 },
      felt: [-45, 180, -14, 128], program: "skra", krystaller: [[58, 90.5], [113.5, 60], [100.5, 32]],
      terreng: [[[-400, -60], [-400, 40], [-60, 38], [-30, 30], [-8, 34], [14, 31], [30, 46], [44, 51], [55, 58], [64, 47], [74, 40], [82, 14], [93, 0], [121, 0], [130, 7], [146, 9], [160, 20], [190, 27], [400, 60], [400, -60]]],
      plasser: [{ x0: 93, x1: 121, y: 0, mal: true }],
      intro: "Du kommer inn i 30 m/s. Landingsplassen ligger 107 m foran deg, rett bak fjellet. Du må bremse uten å miste høyde.",
      sporsmal: "Skipet må miste 30 m/s sidelengs. Hvilken helling gir kortest bremsetid, hvor lenge må motoren gå, og hvor mye synker skipet imens?",
      hint: "<p>Den vannrette delen av skyvekraften, F sin φ, bremser skipet. Den loddrette delen, F cos φ, holder igjen mot tyngden. Finn akselerasjonen vannrett først, og så tida det tar å miste farten.</p><p>Når farten er mot høyre, må skipet helle mot venstre. Da er hellingen negativ.</p>" },
    { id: "sjakt", navn: "Opp av sjakta", g: 1.62, start: { x: 0, y: 0, vx: 0, vy: 0 }, tank: 26, krav: { drivstoff: 11.2, tid: 21.5 },
      felt: [-35, 170, -14, 124], program: "skra", krystaller: [[0, 40], [36, 76], [84, 42]],
      bakvegg: [[-60, -10], [-60, 150], [48, 150], [52, 96], [47, 57], [30, -10]],
      terreng: [
        [[-400, -60], [-400, 260], [-90, 260], [-60, 150], [-22, 112], [-19, 84], [-23, 60], [-18, 30], [-20, 0], [20, 0], [18, 24], [21, 44], [19, 62], [34, 60], [47, 57], [56, 34], [64, 12], [78, 0], [128, 0], [138, 10], [156, 16], [172, 40], [400, 60], [400, -60]],
        [[-22, 112], [-60, 150], [-90, 260], [30, 260], [44, 150], [55, 112], [50, 96], [36, 91], [20, 94], [12, 106], [0, 110], [-12, 108]],
      ],
      plasser: [{ x0: -14, x1: 14, y: 0, start: true }, { x0: 92, x1: 120, y: 0, mal: true }],
      intro: "Du står på bunnen av en gammel gruvesjakt. Eneste vei ut er tunnelen i fjellveggen til høyre. Flyr du for høyt, treffer du taket.",
      sporsmal: "Del turen i biter med konstant akselerasjon. Hvilken fart trenger du for å komme opp til tunnelen, og hvor mye fart sidelengs må du ha der?" },
    { id: "grotte", navn: "Krystallgrotta", g: 1.62, start: { x: 0, y: 0, vx: 0, vy: 0 }, tank: 34, krav: { drivstoff: 13.5, tid: 21.3 },
      felt: [-30, 235, -30, 92], program: "skra", krystaller: [[58, 52], [108, 8], [150, 36]],
      bakvegg: [[-200, -100], [-200, 200], [400, 200], [400, -100]],
      terreng: [
        [[-400, -90], [-400, 40], [-40, 40], [-24, 22], [-20, 0], [18, 0], [28, 10], [42, 24], [58, 30], [74, 25], [87, 8], [100, -8], [116, -12], [130, -4], [143, 14], [156, 18], [168, 9], [176, 0], [212, 0], [224, 16], [240, 24], [500, 40], [500, -90]],
        [[-400, 40], [-400, 260], [500, 260], [500, 40], [240, 24], [226, 40], [212, 50], [190, 56], [170, 64], [150, 62], [134, 45], [118, 38], [102, 46], [86, 64], [62, 78], [40, 74], [14, 66], [-12, 62], [-30, 48], [-40, 40]],
      ],
      plasser: [{ x0: -14, x1: 14, y: 0, start: true }, { x0: 180, x1: 208, y: 0, mal: true }],
      intro: "Trangt, mørkt og fullt av krystaller. Finn veien gjennom grotta.",
      sporsmal: "Uten motor følger skipet en kastebane. Hvor mange kast trenger du for å komme gjennom grotta, og med hvilken fart må hvert av dem starte?" },

    // ---------- Gruva: last i tau ----------
    { id: "gruve1", verden: "gruva", navn: "Ned i gruva", g: 1.62, start: { x: 0, y: 121.5, vx: 0, vy: -12 }, tank: 20, krav: { drivstoff: 10, tid: 12.4 },
      felt: [-70, 70, -14, 138], program: "landing", typer: ["landing", "skra", "vent"], maal: "lever", last: { m: 400, festet: true }, krystaller: [[-7, 92], [7, 60], [-5, 32]],
      bakvegg: [[-60, -10], [-60, 330], [60, 330], [60, -10]],
      terreng: [[[-400, -60], [-400, 330], [-34, 330], [-30, 200], [-25, 150], [-21, 120], [-25, 90], [-21, 60], [-23, 30], [-20, 0], [20, 0], [22, 28], [20, 58], [25, 92], [22, 122], [26, 150], [32, 200], [36, 330], [400, 330], [400, -60]]],
      plasser: [{ x0: -14, x1: 14, y: 0, mal: true }],
      intro: "Du har 400 kg last i et tau. Sett den forsiktig ned på plata. Lasta svinger når du svinger.",
      sporsmal: "Hvor høyt over plata må lasta være når motoren starter, for at den skal stoppe akkurat ved plata?" },
    { id: "gruve2", verden: "gruva", navn: "Hent lasta", g: 1.62, start: { x: 0, y: 0, vx: 0, vy: 0 }, tank: 40, krav: { drivstoff: 13.7, tid: 28 },
      felt: [-35, 205, -14, 112], program: "skra", typer: ["skra", "vent", "landing"], maal: "lever", last: { m: 400, x: 74, y: 17.5 }, krystaller: [[38, 58], [113, 76], [153, 48]],
      bakvegg: [[-200, -40], [-200, 200], [400, 200], [400, -40]],
      terreng: [
        [[-400, -60], [-400, 90], [-60, 80], [-34, 50], [-24, 20], [-20, 0], [20, 0], [30, 8], [44, 13], [58, 16], [90, 16], [99, 28], [109, 40], [119, 40], [129, 22], [137, 0], [171, 0], [182, 14], [200, 40], [230, 90], [400, 100], [400, -60]],
        [[-400, 90], [-400, 260], [500, 260], [500, 100], [400, 100], [230, 90], [205, 94], [170, 106], [130, 100], [90, 94], [50, 100], [10, 94], [-30, 92], [-60, 80]],
      ],
      plasser: [{ x0: -14, x1: 14, y: 0, start: true }, { x0: 61, x1: 87, y: 16, last: true }, { x0: 140, x1: 168, y: 0, mal: true }],
      intro: "Fly over lasta så tauet fester seg, løft den over ryggen og sett den på plata med gule lys.",
      sporsmal: "Hvilken startfart gir en kastebane som ender rett over lasta? Hva blir akselerasjonen når 400 kg henger i tauet?" },

    // ---------- Stormplaneten: luftmotstand og vind ----------
    { id: "storm1", verden: "stormen", navn: "Tykk luft", g: 2.5, luft: 2, start: { x: 0, y: 150, vx: 0, vy: -15 }, tank: 12, krav: { drivstoff: 0.2, tid: 11.5 },
      felt: [-105, 105, -14, 165], program: "skjerm", typer: ["skjerm", "vent", "skra"], krystaller: [[7, 118], [12, 82], [7, 44]],
      terreng: [[[-400, -60], [-400, 90], [-150, 74], [-112, 52], [-92, 36], [-70, 24], [-50, 13], [-32, 9], [-14, 0], [14, 0], [32, 7], [50, 9], [66, 24], [86, 27], [106, 50], [140, 66], [400, 84], [400, -60]]],
      plasser: [{ x0: -14, x1: 14, y: 0, mal: true }],
      intro: "Her er det luft! Skipet faller med omtrent konstant fart. Med fallskjerm trenger du nesten ikke drivstoff.",
      sporsmal: "Hvor stor må fallskjermen være for at skipet skal falle med konstant fart rett under 3 m/s? Hvor lenge kan du vente med å åpne den?" },
    { id: "storm2", verden: "stormen", navn: "Sidevind", g: 2.5, luft: 2, start: { x: 0, y: 0, vx: 0, vy: 0 }, tank: 34, krav: { drivstoff: 16, tid: 18.5 }, vind: [{ y: 42, vx: -11 }],
      felt: [-45, 200, -14, 130], program: "skjerm", typer: ["skjerm", "vent", "skra"], krystaller: [[26, 66], [92, 84], [150, 36]],
      terreng: [[[-400, -60], [-400, 80], [-70, 60], [-44, 34], [-26, 8], [-20, 0], [20, 0], [32, 12], [46, 34], [60, 40], [72, 50], [84, 44], [96, 40], [108, 22], [122, 8], [134, 0], [166, 0], [178, 10], [190, 30], [215, 44], [400, 70], [400, -60]]],
      plasser: [{ x0: -14, x1: 14, y: 0, start: true }, { x0: 136, x1: 164, y: 0, mal: true }],
      intro: "Over 42 m blåser det 11 m/s mot deg. Nede i dalene er det vindstille, og der kan du bruke fallskjermen.",
      sporsmal: "Hvor stor er kraften fra vinden, og hvordan må skipet helle mot den? Hvor stor må fallskjermen være for å lande trygt i dalen?" },

    // ---------- Romstasjonen: bevegelsesmengde og støt ----------
    { id: "rom1", verden: "rommet", navn: "Dyttet", g: 0, start: { x: 0, y: -4, vx: 0, vy: 0, vinkel: 90 }, tank: 16, krav: { drivstoff: 2.1, tid: 22 },
      felt: [-30, 185, -58, 58], program: "fart", typer: ["fart", "vent", "skra"], maal: "koble", hele: true, modul: { x: 95, m: 2000, vx: 0 }, port: 140, krystaller: [[20, -14], [42, 13], [64, -9]],
      terreng: [[[34, 44], [46, 38], [58, 43], [60, 54], [48, 62], [36, 57]], [[36, -44], [47, -36], [60, -39], [64, -50], [52, -60], [39, -55]], [[-22, 28], [-12, 24], [-6, 32], [-12, 41], [-23, 38]]],
      plasser: [],
      intro: "Ingen tyngde her. Modulen på 2000 kg skal inn i stasjonen. Koble deg på bakfra og dytt den, men ikke for fort.",
      sporsmal: "Modulen står stille. Hvor fort må skipet gå for at skipet og modulen sammen skal få farten 3 m/s?" },
    { id: "rom2", verden: "rommet", navn: "Kollisjonskurs", g: 0, start: { x: 0, y: -44, vx: 0, vy: 0, vinkel: 90 }, tank: 20, krav: { drivstoff: 3.4, tid: 28.5 },
      felt: [-30, 230, -68, 62], program: "fart", typer: ["fart", "vent", "skra"], maal: "koble", hele: true, modul: { x: 165, m: 1500, vx: -2 }, port: 185, krystaller: [[14, -28], [30, -2], [54, 13]],
      terreng: [[[50, -16], [61, -13], [74, -17], [78, -26], [72, -36], [58, -38], [48, -28]], [[36, 40], [50, 33], [64, 37], [68, 50], [54, 60], [38, 54]], [[-24, 26], [-14, 22], [-6, 30], [-12, 40], [-24, 37]], [[84, -48], [96, -42], [106, -50], [98, -62], [86, -60]]],
      plasser: [],
      intro: "Modulen på 1500 kg driver mot deg i 2 m/s. Snu den og dytt den inn i stasjonen.",
      sporsmal: "Modulen kommer mot deg i 2 m/s. Hvor fort må skipet gå for at de sammen skal få farten 3 m/s mot stasjonen? Hvordan kommer du deg inn på linja?" },

    // ---------- Magnethula: elektriske og magnetiske felt ----------
    { id: "magnet1", verden: "magnet", navn: "Svevefeltet", g: 1.62, start: { x: 0, y: 40, vx: 15, vy: 0 }, q: 2, tank: 16, krav: { drivstoff: 6.3, tid: 19 },
      felt: [-30, 225, -14, 104], program: "ladning", typer: ["ladning", "vent", "skra", "landing"], sone: { x0: -20, x1: 138, E: 400 }, krystaller: [[42, 52], [82, 36], [122, 54]],
      bakvegg: [[-200, -40], [-200, 200], [400, 200], [400, -40]],
      terreng: [
        [[-400, -60], [-400, 30], [-60, 26], [0, 24], [36, 29], [70, 21], [100, 28], [138, 22], [150, 10], [158, 0], [206, 0], [216, 14], [240, 40], [400, 60], [400, -60]],
        [[-400, 72], [-400, 260], [400, 260], [400, 60], [240, 40], [236, 72], [220, 92], [170, 98], [140, 74], [100, 68], [70, 73], [40, 67], [0, 72], [-60, 68]],
      ],
      plasser: [{ x0: 165, x1: 201, y: 0, mal: true }],
      intro: "Skipet er elektrisk ladd, og feltet i tunnelen virker rett oppover. Med riktig ladning svever du gjennom uten å bruke drivstoff.",
      sporsmal: "Hvor stor må ladningen være for at skipet skal fly rett fram gjennom feltet uten motor? Når må du begynne å bremse?" },
    { id: "magnet2", verden: "magnet", navn: "Halvsirkelen", g: 0, start: { x: 0, y: -4, vx: 12, vy: 0, vinkel: 90 }, q: 2, tank: 16, krav: { drivstoff: 2.2, tid: 18.3 },
      felt: [-40, 150, -26, 88], program: "ladning", typer: ["ladning", "vent", "skra"], maal: "ring", hele: true, sone: { x0: 60, x1: 400, B: 50 }, ring: { x: 0, y: 60 }, krystaller: [[38, 9], [100, 26], [44, 53]],
      bakvegg: [[-200, -100], [-200, 200], [400, 200], [400, -100]],
      terreng: [
        [[-400, -90], [-400, 200], [-50, 200], [-36, 82], [-30, 60], [-34, 30], [-32, 0], [-26, -18], [0, -21], [40, -18], [90, -22], [120, -14], [134, 10], [130, 36], [136, 60], [122, 78], [90, 83], [50, 79], [10, 84], [-36, 82], [-50, 200], [400, 200], [400, -90]],
        [[-34, 38], [-10, 40], [20, 38], [46, 34], [54, 30], [46, 25], [20, 23], [-10, 21], [-32, 22]],
      ],
      plasser: [],
      intro: "Ingen tyngde her. Magnetfeltet peker inn i skjermen og bøyer banen til et ladd skip. Stopp i ringen i det øverste rommet.",
      sporsmal: "Hvor stor ladning gir en sirkelbane med radius 30 m i magnetfeltet, så skipet kommer rett mot ringen?", radius: 30 },

    // ---------- Bane rundt planeten: gravitasjon ----------
    { id: "bane1", verden: "planet", navn: "Én runde", g: 0, planet: { M: 3e14, R: 45 }, start: { x: 0, y: 81, vx: 12, vy: 0, vinkel: 90 }, tank: 24, krav: { drivstoff: 0.8, tid: 35 }, korridor: [80, 90],
      felt: [-122, 122, -112, 112], program: "banefart", typer: ["banefart", "vent"], maal: "runde", hele: true, krystaller: [[92.5, 0], [0, -77.5], [-92.5, 0]],
      terreng: [], plasser: [],
      intro: "Skipet går for sakte og faller mot planeten. Få det inn i en sirkelbane, og fly én hel runde med klokka mellom de stiplede linjene.",
      sporsmal: "Hvor fort må skipet gå for å holde seg i en sirkelbane i denne avstanden?" },
    { id: "bane2", verden: "planet", navn: "Stevnemøtet", g: 0, planet: { M: 3e14, R: 45 }, start: { x: 0, y: 71, vx: Math.sqrt((GAMMA * 3e14) / 75), vy: 0, vinkel: 90 }, tank: 24, krav: { drivstoff: 0.5, tid: 18 },
      felt: [-145, 145, -132, 132], program: "banefart", typer: ["banefart", "vent"], maal: "ring", hele: true, stasjon: { r: 115, fra: 75 }, krystaller: [[84, 26], [66, -66], [-20, -100]],
      terreng: [], plasser: [],
      intro: "Du går i bane 75 m fra sentrum. Stasjonen går i bane 115 m fra sentrum. Møt den med nesten samme fart.",
      sporsmal: "Hvilken fart må skipet få for at banen skal nå akkurat ut til stasjonen, 115 m fra sentrum? Når må du gi gass for å møte den der?" },

    // ---------- Bonusbrettene: åpnes med krystaller (js/spill/draape-lager.js). Nye brett må stå sist, for fjellene bruker en felles tallrekke ----------
    { id: "ekstra1", verden: "ekstra", navn: "Månehoppet", g: 1.62, start: { x: 0, y: 0, vx: 0, vy: 0 }, tank: 15, krav: { drivstoff: 12.3, tid: 22.7 },
      felt: [-35, 265, -14, 128], program: "skra", typer: ["skra", "vent", "landing"], krystaller: [[52, 48], [115, 74], [180, 50]],
      terreng: [[[-400, -60], [-400, 60], [-70, 44], [-44, 24], [-20, 0], [20, 0], [34, 6], [50, 16], [66, 30], [80, 46], [90, 40], [104, 24], [116, 20], [130, 32], [144, 50], [154, 42], [168, 24], [184, 12], [200, 6], [212, 0], [248, 0], [262, 14], [284, 34], [400, 60], [400, -60]]],
      plasser: [{ x0: -14, x1: 14, y: 0, start: true }, { x0: 216, x1: 244, y: 0, mal: true }],
      intro: "Det er 230 m til den neste plassen, og tanken er liten. Hopp over begge toppene.",
      sporsmal: "Hvilken fart og retning gir en kastebane som når helt fram? Hvor lenge må motoren gå for å gi skipet den farten?" },
    { id: "ekstra2", verden: "ekstra", navn: "Uten motor", g: 1.62, start: { x: 0, y: 130, vx: 0, vy: 0 }, q: 0, maksQ: 12, tank: 8, krav: { drivstoff: 0.2, tid: 16 },
      felt: [-105, 105, -14, 146], program: "ladning", typer: ["ladning", "vent", "skra"], sone: { x0: -200, x1: 200, E: 400 }, krystaller: [[6, 100], [-6, 66], [6, 32]],
      terreng: [[[-400, -60], [-400, 80], [-150, 66], [-110, 50], [-90, 28], [-68, 22], [-48, 9], [-32, 7], [-14, 0], [14, 0], [32, 5], [48, 8], [66, 24], [88, 28], [108, 46], [142, 60], [400, 78], [400, -60]]],
      plasser: [{ x0: -14, x1: 14, y: 0, mal: true }],
      intro: "Tanken er nesten tom, men feltet virker rett oppover, og batteriet kan gi skipet en ladning på opptil 12 C.",
      sporsmal: "Hvor høyt over plassen må du gi skipet 12 C for at den elektriske kraften skal stoppe det akkurat ved bakken? Hvor lenge faller skipet før det?",
      hint: "<p>Når skipet starter i ro og stopper ved bakken, er arbeidet fra den elektriske kraften like stort som tapet av potensiell energi: qE · s = mgh.</p>" },
    { id: "ekstra3", verden: "ekstra", navn: "Innover", g: 0, planet: { M: 3e14, R: 45 }, start: { x: 0, y: 111, vx: Math.sqrt((GAMMA * 3e14) / 115), vy: 0, vinkel: 90 }, tank: 24, krav: { drivstoff: 0.4, tid: 19.9 },
      felt: [-145, 145, -132, 132], program: "banefart", typer: ["banefart", "vent"], maal: "ring", hele: true, stasjon: { r: 75, fra: -94 }, krystaller: [[100, 27], [69, -58], [19, -82]],
      terreng: [], plasser: [],
      intro: "Nå er det du som er ytterst, 115 m fra sentrum. Stasjonen går fortere enn deg, i bane 75 m fra sentrum. Møt den der.",
      sporsmal: "Hvilken fart må skipet ha for at banen skal gå akkurat inn til 75 m fra sentrum? Hvor langt bak deg må stasjonen være når du endrer farten?" },
  ];
  // ---------- Vraket: induksjon ----------
  // skinner: Skipet har en ledning som glir langs to skinner med avstanden L i et magnetfelt B. Eleven velger resistansen R i kretsen.
  // I sjakta står skinnene loddrett og virker når føttene er under y1. Ved Sørlys er de vannrette fra x0 til dokken i x1, og E er energien Sørlys trenger (J).
  BANER.push(
    { id: "vrak1", verden: "vrak", navn: "Magnetbremsen", g: 1.9, start: { x: 0, y: 165, vx: 0, vy: -10 }, tank: 12, krav: { drivstoff: 0.2, tid: 18.8 }, skinner: { y1: 62, B: 1.5, L: 32 },
      felt: [-75, 75, -14, 182], program: "motstand", typer: ["motstand", "vent", "skra"], krystaller: [[8, 128], [-7, 84], [7, 30]],
      bakvegg: [[-60, -10], [-60, 330], [60, 330], [60, -10]],
      terreng: [[[-400, -60], [-400, 330], [-44, 330], [-38, 240], [-31, 190], [-26, 150], [-23, 118], [-25, 90], [-19, 66], [-18.5, 34], [-18, 0], [18, 0], [18.5, 34], [19, 66], [24, 88], [22, 120], [27, 152], [32, 188], [39, 242], [45, 330], [400, 330], [400, -60]]],
      plasser: [{ x0: -14, x1: 14, y: 0, mal: true }],
      intro: "Nederst i sjakta er det et magnetfelt og to skinner. Ledningen under skipet lukker kretsen, og strømmen bremser deg uten drivstoff.",
      sporsmal: "Hvor stor må resistansen være for at skipet skal falle med konstant fart rett under 3 m/s i magnetfeltet?" },
    { id: "vrak2", verden: "vrak", navn: "Strøm til Sørlys", g: 0, start: { x: 0, y: -4, vx: 0, vy: 0, vinkel: 90 }, tank: 16, krav: { drivstoff: 2.85, tid: 21.5 }, skinner: { x0: 80, x1: 160, B: 2, L: 15, E: 70000 },
      felt: [-30, 215, -62, 62], program: "fart", typer: ["fart", "motstand", "vent", "skra"], maal: "strom", hele: true, krystaller: [[20, -14], [46, 11], [67, 9]],
      terreng: [[[14, 34], [27, 29], [39, 34], [41, 45], [29, 53], [17, 48]], [[20, -46], [31, -40], [44, -44], [48, -54], [36, -62], [23, -58]], [[-24, 18], [-14, 14], [-7, 22], [-13, 31], [-24, 29]]],
      plasser: [],
      intro: "Sørlys har ingen strøm. Fly inn mellom skinnene, så blir bevegelsesenergien til skipet til elektrisk energi. Sørlys trenger 70 kJ.",
      sporsmal: "Hvor fort må skipet gå inn på skinnene for å gi fra seg 70 kJ og ha farten 2,5 m/s ved dokken? Hvor stor må resistansen være for at farten skal synke akkurat så mye på 80 m?" },
    // ---------- Isplaneten: varme ----------
    // is: ei rille med is rundt plata holder skipet oppe. m er massen i rilla (eller V og rho), og T er temperaturen. Motoren smelter den med effekten P.
    { id: "is1", verden: "isen", navn: "Gjennom isen", g: 1.4, start: { x: 0, y: 72, vx: 0, vy: 0 }, tank: 26, krav: { drivstoff: 10.8, tid: 19.2 }, varme: { P: 4e7, c: 2100, l: 334000 },
      felt: [-80, 80, -14, 112], program: "varm", typer: ["varm", "landing", "vent", "skra"], krystaller: [[7, 54], [-8, 34], [7, 14]],
      bakvegg: [[-200, -40], [-200, 66], [200, 66], [200, -40]],
      terreng: [
        [[-400, -60], [-400, 40], [-90, 34], [-62, 25], [-40, 11], [-26, 4], [-18, 0], [18, 0], [28, 5], [42, 13], [60, 24], [88, 36], [400, 40], [400, -60]],
        [[-400, 40], [-400, 84], [-96, 86], [-60, 79], [-34, 74], [-14, 72], [-14, 65], [-24, 61], [-44, 55], [-66, 46], [-90, 34]],
        [[400, 40], [88, 36], [66, 47], [42, 56], [24, 61], [14, 65], [14, 72], [36, 75], [62, 82], [98, 85], [400, 84]],
      ],
      plasser: [{ x0: -14, x1: 14, y: 72, start: true, is: { m: 600, T: -50 } }, { x0: -14, x1: 14, y: 0, mal: true }],
      intro: "Under isen ligger ei varm hule. Vend varmen fra motoren ned mot isen, smelt rilla rundt plata og fall gjennom.",
      sporsmal: "Hvor lenge må motoren varme for å smelte 600 kg is som er −50 °C? Hvor høyt over plassen må du så begynne å bremse?" },
    { id: "is2", verden: "isen", navn: "To lag is", g: 1.4, start: { x: 0, y: 112, vx: 0, vy: 0 }, tank: 44, krav: { drivstoff: 21.8, tid: 37 }, varme: { P: 4e7, c: 2100, l: 334000 },
      felt: [-45, 125, -14, 146], program: "varm", typer: ["varm", "skra", "landing", "vent"], krystaller: [[-8, 92], [34, 78], [54, 20]],
      bakvegg: [[-200, -40], [-200, 106], [300, 106], [300, -40]],
      terreng: [
        [[-400, -60], [-400, 74], [-60, 74], [-42, 58], [-30, 44], [-14, 36], [2, 31], [18, 29], [34, 32], [46, 38], [46, 31], [36, 26], [31, 16], [38, 5], [44, 0], [76, 0], [84, 7], [91, 17], [85, 27], [74, 31], [74, 38], [92, 42], [106, 52], [118, 64], [134, 74], [400, 76], [400, -60]],
        [[-400, 74], [-400, 126], [-70, 124], [-40, 117], [-14, 112], [-14, 105], [-28, 101], [-46, 90], [-60, 74]],
        [[400, 76], [134, 74], [120, 88], [100, 99], [74, 106], [48, 105], [26, 102], [14, 105], [14, 112], [34, 116], [66, 121], [110, 126], [400, 128]],
      ],
      plasser: [{ x0: -14, x1: 14, y: 112, start: true, is: { V: 0.45, rho: 920, T: -80 } }, { x0: 46, x1: 74, y: 38, is: { V: 0.62, rho: 920, T: -25 } }, { x0: 46, x1: 74, y: 0, mal: true }],
      intro: "To lag is, og det nederste ligger 60 m lenger til høyre, 38 m over landingsplassen. Smelt det første, fly gjennom hula, land på det andre og smelt det også.",
      sporsmal: "Hvor lenge må motoren varme for å smelte isen under deg? Finn massen fra volumet og tettheten først." },

    // ---------- Frostmånen: is av andre stoffer ----------
    // stoff viser til STOFF. trekk gir grensene for massen og temperaturen, som er nye i hvert forsøk (se nyIs). m og T her er bare utgangspunktet.
    { id: "kald1", verden: "frost", navn: "Gul is", g: 1.2, start: { x: 0, y: 128, vx: 0, vy: -6 }, tank: 17, krav: { drivstoff: 12, tid: 26.2 }, varme: { P: 4e7 },
      felt: [-85, 85, -14, 146], program: "landing", typer: ["landing", "varm", "vent", "skra"], krystaller: [[16, 100], [-8, 44], [8, 18]],
      bakvegg: [[-200, -40], [-200, 58], [200, 58], [200, -40]],
      terreng: [
        [[-400, -60], [-400, 34], [-92, 30], [-70, 21], [-52, 12], [-34, 6], [-18, 0], [18, 0], [30, 4], [44, 9], [58, 19], [78, 26], [96, 34], [400, 36], [400, -60]],
        [[-400, 34], [-400, 128], [-96, 124], [-74, 108], [-58, 90], [-40, 80], [-26, 68], [-14, 64], [-14, 57], [-22, 52], [-38, 49], [-58, 44], [-78, 37], [-92, 30]],
        [[400, 36], [96, 34], [80, 42], [60, 48], [40, 51], [24, 53], [14, 57], [14, 64], [30, 70], [46, 84], [62, 92], [80, 112], [100, 126], [400, 130]],
      ],
      plasser: [{ x0: -14, x1: 14, y: 64, is: { stoff: "so2", m: 1000, T: -140, trekk: { m: [600, 1400, 10], T: [-190, -110, 1] } } }, { x0: -14, x1: 14, y: 0, mal: true }],
      intro: "Den gule isen er ikke vann. Land på den, og smelt deg ned i hula. Isen er ny i hvert forsøk.",
      sporsmal: "I hvilken høyde må motoren starte for å lande på isen? Hvor lenge må den varme isen?" },
    { id: "kald2", verden: "frost", navn: "Gul og blå is", g: 1.2, start: { x: 0, y: 118, vx: 0, vy: 0 }, tank: 30, krav: { drivstoff: 21.2, tid: 36.6 }, varme: { P: 4e7 },
      felt: [-122, 56, -14, 152], program: "varm", typer: ["varm", "landing", "skra", "vent"], krystaller: [[8, 97], [-24, 48], [-68, 22]],
      bakvegg: [[-300, -40], [-300, 112], [200, 112], [200, -40]],
      terreng: [
        [[-400, -60], [-400, 70], [-134, 68], [-120, 52], [-108, 34], [-98, 16], [-84, 5], [-74, 0], [-42, 0], [-30, 6], [-12, 9], [8, 13], [24, 24], [32, 40], [30, 54], [24, 62], [14, 67], [14, 74], [22, 79], [27, 90], [24, 102], [14, 111], [14, 118], [34, 123], [58, 128], [90, 132], [400, 136], [400, -60]],
        [[-400, 70], [-400, 134], [-110, 131], [-70, 126], [-38, 122], [-14, 118], [-14, 111], [-23, 104], [-27, 92], [-23, 80], [-14, 74], [-14, 67], [-26, 66], [-46, 68], [-70, 74], [-96, 76], [-118, 74], [-134, 68]],
      ],
      plasser: [{ x0: -14, x1: 14, y: 118, start: true, is: { stoff: "so2", m: 900, T: -170, trekk: { m: [600, 1300, 10], T: [-190, -140, 1] } } }, { x0: -14, x1: 14, y: 74, is: { stoff: "ch4", m: 1800, T: -203, trekk: { m: [1200, 2600, 10], T: [-210, -196, 1] } } }, { x0: -72, x1: -44, y: 0, mal: true }],
      intro: "Gul is øverst, og blå is 44 m lenger ned. Plassen ligger 58 m til venstre. Isen er ny i hvert forsøk.",
      sporsmal: "Hvor lenge må motoren varme isen under deg? Den gule og den blå isen er ulike stoffer." },
  );
  // Stoffene på Frostmånen (avrundede verdier): varmekapasitet, smeltevarme og smeltepunkt. Eleven måler de to siste i laboratoriet (prove). Målingene
  // kan være noen prosent feil, så rilla løsner når den har fått 90 % av energien. For mye varme koster bare drivstoff.
  const NOK = 0.985, STOFF = {
    so2: { navn: "gul is", kjemi: "svoveldioksid", c: 1000, l: 115500, Ts: -75.5, nok: 0.9, prove: "lab-gul" },
    ch4: { navn: "blå is", kjemi: "metan", c: 2500, l: 59000, Ts: -182.5, nok: 0.9, prove: "lab-blaa" },
  };
  // Energien som må til for å smelte rilla: først varmes isen til smeltepunktet, så smelter den
  const stoff = (bane, is) => STOFF[is.stoff] || { c: bane.varme.c, l: bane.varme.l, Ts: 0, nok: NOK };   // vann har litt slingringsmonn, så tre siffer holder
  const ismasse = (is) => is.m || is.V * is.rho, smeltevarme = (bane, is) => { const q = stoff(bane, is); return ismasse(is) * (q.c * (q.Ts - is.T) + q.l); };
  // Ny is til et nytt forsøk. Grensene for drivstoff, tid og tanken følger med energien som trengs. tillegg er sekundene de har flyttet seg, og det trekkes
  // fra før resultatet lagres, så det alltid kan sammenliknes med krav0.
  const harTrekk = (bane) => !!bane.mek || bane.plasser.some((p) => p.is?.trekk);
  function nyIs(bane, tilf = Math.random) {
    if (bane.mek) { if (!bane.prove || !bane.tall) API.nyeTall(bane, tilf); return; }
    if (!harTrekk(bane)) return; bane.krav0 = bane.krav0 || bane.krav; bane.tank0 = bane.tank0 || bane.tank; bane.tillegg = 0; const velg = ([a, b, steg]) => a + steg * Math.floor(tilf() * (Math.round((b - a) / steg) + 1));
    for (const { is } of bane.plasser) if (is?.trekk) { is.fra = is.fra || { ...is }; is.m = velg(is.trekk.m); is.T = velg(is.trekk.T); bane.tillegg += (smeltevarme(bane, is) - smeltevarme(bane, is.fra)) / bane.varme.P; }
    bane.krav = { drivstoff: bane.krav0.drivstoff + bane.tillegg, tid: bane.krav0.tid + bane.tillegg }; bane.tank = bane.tank0 + bane.tillegg;
  }
  // Planetene er mangekanter med ujevn overflate
  for (const b of BANER) if (b.planet) b.terreng = [Array.from({ length: 90 }, (_, i) => { const v = (i * 4 * Math.PI) / 180, r = b.planet.R + 0.9 * Math.sin(5 * v) + 0.6 * Math.sin(13 * v + 1); return [r * Math.cos(v), r * Math.sin(v)]; })];

  // Røffere fjell: lange kanter deles opp og forskyves litt, likt hver gang. Kantene ved landingsplassene er urørt.
  // Tegningen og kollisjonene bruker de samme punktene.
  let fro = 7;
  const tilf = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647 - 0.5; };
  for (const b of BANER) if (!b.verden) Object.assign(b, { verden: "maanen", typer: ["landing", "tid", "skra", "vent"] });
  for (const b of BANER) if (!b.maal) b.maal = "land";
  for (const b of BANER) b.terreng = b.terreng.map((poly) => poly.flatMap((p, i) => {
    const q = poly[(i + 1) % poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.min(24, Math.floor(L / 4));
    if (n < 2 || (p[1] === 0 && q[1] === 0) || b.plasser.some((w) => p[1] === w.y && q[1] === w.y) || Math.max(Math.abs(p[0]), Math.abs(q[0])) > 399) return [p];
    const ut = [p], nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L;
    for (let k = 1; k < n; k++) { const d = tilf() * 1.7; ut.push([p[0] + ((q[0] - p[0]) * k) / n + nx * d, p[1] + ((q[1] - p[1]) * k) / n + ny * d]); }
    return ut;
  }));

  function inni(poly, x, y) {
    let r = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  // Hjørnene til skipet i banen. Skipet roterer om tyngdepunktet.
  const punkter = (s) => {
    const c = Math.cos(s.vinkel * RAD), n = Math.sin(s.vinkel * RAD);
    return PUNKTER.map(([a, b]) => [s.x + a * c + (b - TYNGDEPUNKT) * n, s.y + TYNGDEPUNKT - a * n + (b - TYNGDEPUNKT) * c]);
  };

  // status: "flyr", "staar" (på startplassen), "landet" eller "krasj"
  function ny(bane) {
    const p = bane.start, staar = bane.plasser.some((q) => q.start);
    const s = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, vinkel: p.vinkel || 0, t: 0, brukt: 0, gass: false, status: staar ? "staar" : "flyr", program: null, grunn: "", krystaller: bane.krystaller.map(() => false) };
    const l = bane.last, m = bane.modul;
    if (l) s.last = l.festet ? { x: s.x, y: s.y + TYNGDEPUNKT - TAU_LENGDE, vx: s.vx, vy: s.vy, m: l.m, festet: true } : { x: l.x, y: l.y, vx: 0, vy: 0, m: l.m, festet: false };
    if (m) s.modul = { x: m.x, vx: m.vx, m: m.m, festet: false };
    if (bane.q !== undefined) s.q = bane.q;
    if (bane.varme) { s.hull = []; s.smeltet = 0; }   // plasser som er smeltet bort, og energien isen har fått nå
    if (bane.skinner?.E) { s.strom = 0; s.paa = false; }   // energien Sørlys har fått, og om skipet er på skinnene
    if (bane.planet) s.runde = 0;   // grader rundt planeten, med klokka
    MEK(bane)?.ny(bane, s);
    return s;
  }
  // Massen motoren skyver på, og høyden til det som skal settes ned
  const masse = (s) => SKIP.m + (s.last?.festet ? s.last.m : 0) + (s.modul?.festet ? s.modul.m : 0);
  // Så langt ut kommer skipet før det er borte: [x0, x1, y0, y1]
  const grenser = ({ felt: [x0, x1, y0, y1] }) => [x0 - 130, x1 + 130, y0 - 130, y1 + 160];
  const hoyde = (s) => (s.last?.festet ? s.last.y - LAST : s.y);
  const vind = (bane, y) => (bane.vind || []).reduce((v, w) => (y >= w.y ? w.vx : v), 0);
  const MEK = (bane) => (bane.mek ? API.MEK[bane.mek] : bane.tillegg ? API.TILLEGG : null);   // mekanismen på brettene i draape-verdener.js, eller lyset og kjelken på et eget brett
  const plasser = (bane, s) => (bane.mek && MEK(bane).plasser ? MEK(bane).plasser(bane, s) : s.hull?.length ? bane.plasser.filter((p) => !s.hull.includes(p)) : bane.plasser);
  // Ledningen på skinnene: k er B²L²/R, så bremsekraften er kv, og spenningen er vBL
  const iFelt = (bane, s) => !!bane.skinner && (bane.skinner.E ? s.paa : s.y <= bane.skinner.y1), demp = (bane, s) => (s.R && iFelt(bane, s) ? (bane.skinner.B * bane.skinner.L) ** 2 / Math.max(s.R, 0.02) : 0);
  const spenning = (bane, s) => (iFelt(bane, s) ? bane.skinner.B * bane.skinner.L * Math.abs(bane.skinner.E ? s.vx : s.vy) : 0);
  const iSone = (bane, x) => !!bane.sone && x >= bane.sone.x0 && x <= bane.sone.x1;
  // Stasjonen i bane rundt planeten: sted og fart ved tida t
  function stasjon(bane, t) {
    const { r, fra } = bane.stasjon, w = Math.sqrt((GAMMA * bane.planet.M) / r ** 3), v = fra * RAD + w * t;
    return { x: r * Math.sin(v), y: r * Math.cos(v), vx: w * r * Math.cos(v), vy: -w * r * Math.sin(v) };
  }
  // Kreftene på skipet utenom motoren, tauet og underlaget: [[navn, Fx, Fy], ...] i newton
  function krefter(bane, s) {
    const { m } = SKIP, ut = [], y = s.y + TYNGDEPUNKT;
    if (bane.planet) { const r = Math.hypot(s.x, y), G = (GAMMA * bane.planet.M * m) / (r * r); ut.push(["G", (-G * s.x) / r, (-G * y) / r]); }
    else if (bane.g) ut.push(["G", 0, -m * bane.g]);
    if (bane.luft) {
      const u = s.vx - vind(bane, y), v = Math.hypot(u, s.vy), k = 0.5 * bane.luft * (s.program?.type === "skjerm" ? LUFT.skjerm * s.program.verdi : LUFT.skip);
      ut.push(["L", -k * v * u, -k * v * s.vy]);
    }
    const k = demp(bane, s); if (k) ut.push(bane.skinner.E ? ["Fm", -k * s.vx, 0] : ["Fm", 0, -k * s.vy]);
    if (s.q && iSone(bane, s.x)) { const { E, B } = bane.sone; if (E) ut.push(["Fe", 0, s.q * E]); if (B) ut.push(["Fm", -s.q * B * s.vy, s.q * B * s.vx]); }
    return ut;
  }
  const FASTE = (bane) => !bane.last && !bane.luft && !bane.sone && !bane.planet && !bane.modul && !bane.skinner;   // bare konstante krefter
  function aks(bane, s, gass) {
    let ax = gass ? (SKIP.F * Math.sin(s.vinkel * RAD)) / SKIP.m : 0, ay = gass ? (SKIP.F * Math.cos(s.vinkel * RAD)) / SKIP.m : 0;
    for (const [, x, y] of krefter(bane, s)) { ax += x / SKIP.m; ay += y / SKIP.m; }
    return [ax, ay];
  }
  // Snordraget (N) i et stramt tau: begge ender skal ha samme akselerasjon langs tauet når sirkelbevegelsen er regnet med
  function snordrag(bane, s, gass) {
    const l = s.last; if (!l?.festet) return 0;
    const dx = l.x - s.x, dy = l.y - s.y - TYNGDEPUNKT, d = Math.hypot(dx, dy); if (d < TAU_LENGDE - 1e-3) return 0;
    const ux = dx / d, uy = dy / d, vx = l.vx - s.vx, vy = l.vy - s.vy; if (vx * ux + vy * uy < -1e-6) return 0;
    const [ax, ay] = aks(bane, s, gass), langs = -ax * ux + (-bane.g - ay) * uy;   // relativ akselerasjon langs tauet uten snordrag
    return Math.max(0, (langs + (vx * vx + vy * vy) / d) / (1 / SKIP.m + 1 / l.m));
  }
  const igjen = (bane, s) => Math.max(0, bane.tank - s.brukt);

  // Kreftene er konstante i tiden tau
  function flytt(bane, s, tau, gass) {
    if (tau <= 0) return;
    if (gass) tau = Math.min(tau, igjen(bane, s) || tau);
    if (!FASTE(bane)) return flyttNumerisk(bane, s, tau, gass);
    const a = gass ? SKIP.F / SKIP.m : 0, ax = a * Math.sin(s.vinkel * RAD), ay = a * Math.cos(s.vinkel * RAD) - bane.g;
    s.x += s.vx * tau + 0.5 * ax * tau * tau; s.y += s.vy * tau + 0.5 * ay * tau * tau;
    s.vx += ax * tau; s.vy += ay * tau; s.t += tau;
    if (gass) s.brukt = Math.min(bane.tank, s.brukt + tau);
    s.gass = gass;
  }

  function flyttNumerisk(bane, s, tau, gass) {
    if (gass) s.brukt = Math.min(bane.tank, s.brukt + tau);
    s.gass = gass; s.t += tau;
    const l = s.last, m = s.modul;
    if (m) m.x += m.vx * tau;
    if (m?.festet) {   // skipet og modulen henger sammen og går på skinner
      const a = gass ? SKIP.F / masse(s) : 0; m.x += 0.5 * a * tau * tau; m.vx += a * tau; s.vx = m.vx; s.vy = 0; s.x = m.x - MODUL - 4; return;
    }
    if (s.paa) {   // på skinnene: skyvekraften og bremsekraften kv gir en eksakt løsning. Det skipet mister av energi, får Sørlys.
      const F = gass ? SKIP.F * Math.sign(Math.sin(s.vinkel * RAD)) : 0, k = demp(bane, s) / SKIP.m, a = F / SKIP.m, v = s.vx, e = Math.exp(-k * tau), u = k ? a / k : 0, dx = k ? u * tau + ((v - u) * (1 - e)) / k : v * tau + 0.5 * a * tau * tau;
      s.vx = k ? u + (v - u) * e : v + a * tau; s.vy = 0; s.x += dx; s.strom = k ? s.strom + 0.5 * SKIP.m * (v * v - s.vx * s.vx) + F * dx : s.strom; return;
    }
    const v0 = [s.vx, s.vy], [ax, ay] = aks(bane, s, gass);
    if (l?.festet) {
      const S = snordrag(bane, s, gass), dx = l.x - s.x, dy = l.y - s.y - TYNGDEPUNKT, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
      const a = [ax + (S * ux) / SKIP.m, ay + (S * uy) / SKIP.m, (-S * ux) / l.m, -bane.g - (S * uy) / l.m];
      s.x += s.vx * tau + 0.5 * a[0] * tau * tau; s.y += s.vy * tau + 0.5 * a[1] * tau * tau; l.x += l.vx * tau + 0.5 * a[2] * tau * tau; l.y += l.vy * tau + 0.5 * a[3] * tau * tau;
      s.vx += a[0] * tau; s.vy += a[1] * tau; l.vx += a[2] * tau; l.vy += a[3] * tau;
      const w = bane.plasser.find((p) => l.x > p.x0 && l.x < p.x1 && l.y - LAST <= p.y && l.y - LAST > p.y - 2);
      if (w && w.last) { l.y = w.y + LAST; if (l.vy < 0) l.vy = 0; l.vx *= Math.exp(-6 * tau); }   // lasta står fortsatt på hylla
      // Tauet kan ikke bli lengre: retter opp stedene og tar bort farten fra hverandre
      const ex = l.x - s.x, ey = l.y - s.y - TYNGDEPUNKT, e = Math.hypot(ex, ey);
      if (e > TAU_LENGDE) {
        const nx = ex / e, ny = ey / e, M = SKIP.m + l.m, for_ = e - TAU_LENGDE, v = (l.vx - s.vx) * nx + (l.vy - s.vy) * ny;
        s.x += (nx * for_ * l.m) / M; s.y += (ny * for_ * l.m) / M; l.x -= (nx * for_ * SKIP.m) / M; l.y -= (ny * for_ * SKIP.m) / M;
        if (v > 0) { s.vx += (nx * v * l.m) / M; s.vy += (ny * v * l.m) / M; l.vx -= (nx * v * SKIP.m) / M; l.vy -= (ny * v * SKIP.m) / M; }
      }
      return;
    }
    const vinkel0 = Math.atan2(s.x, s.y + TYNGDEPUNKT);
    s.x += s.vx * tau + 0.5 * ax * tau * tau; s.y += s.vy * tau + 0.5 * ay * tau * tau; s.vx += ax * tau; s.vy += ay * tau;
    const [bx, by] = aks(bane, s, gass);
    s.vx = v0[0] + 0.5 * (ax + bx) * tau; s.vy = v0[1] + 0.5 * (ay + by) * tau;
    if (bane.planet) { let d = Math.atan2(s.x, s.y + TYNGDEPUNKT) - vinkel0; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; s.runde += d / RAD; }
  }
  // Retning og tid for motoren når skipet skal få en bestemt fart: rett mot høyre ("fart"), eller på tvers av retningen inn mot planeten med klokka
  // ("banefart"). Gravitasjonen virker også mens motoren går, så retningen finnes ved å prøve og rette noen ganger.
  function finnBrenning(bane, s, type, verdi) {
    const vil = (q) => { if (type === "fart") return [verdi, 0]; const y = q.y + TYNGDEPUNKT, r = Math.hypot(q.x, y); return [(verdi * y) / r, (-verdi * q.x) / r]; };
    const w = vil(s); let dx = w[0] - s.vx, dy = w[1] - s.vy, ut;
    for (let i = 0; i < 12; i++) {
      const L = Math.hypot(dx, dy); ut = { vinkel: L > 1e-9 ? Math.atan2(dx, dy) / RAD : s.vinkel, tid: (L * SKIP.m) / SKIP.F };
      if (!bane.planet) break;
      const q = { ...s, vinkel: ut.vinkel, brukt: -1e9, program: null }, n = Math.max(1, Math.ceil(ut.tid / DT)); for (let j = 0; j < n; j++) flyttNumerisk(bane, q, ut.tid / n, true);
      const e = vil(q); dx += e[0] - q.vx; dy += e[1] - q.vy;
    }
    return ut;
  }

  // Starter et brennprogram: { type: "landing", verdi: høyde } eller { type: "tid", verdi: sekunder }.
  // Vinkelen stilles mens tida står stille.
  // "skjerm" (areal) faller med fallskjerm til skipet lander eller noen styrer, "ladning" (C) setter bare ladningen, og "fart" og "banefart" (m/s) gir skipet den farten.
  // "skra" gir full gass med hellingen phi i verdi sekunder, og "vent" lar skipet fly uten motor i verdi sekunder.
  function sett(s, type, verdi, bane, phi = 0) {
    if (bane && MEK(bane)?.sett?.(bane, s, type, verdi, phi)) return;
    if (type === "skra") { s.program = { type, verdi, fase: "brenn", igjen: verdi, phi }; s.vinkel = phi; return; }
    if (type === "vent") { s.program = { type, verdi, fase: "fri", igjen: verdi }; return; }
    if (type === "ladning") { s.q = verdi; s.program = null; return; }
    if (type === "motstand") { s.R = verdi; s.program = null; return; }
    if (type === "varm") { s.program = { type, verdi, fase: "brenn", igjen: verdi }; s.vinkel = 0; s.smeltet = 0; return; }
    if (type === "skjerm") { s.program = { type, verdi, fase: "skjerm" }; s.vinkel = 0; return; }
    if (type === "fart" || type === "banefart") { const b = finnBrenning(bane, s, type, verdi); s.program = { type, verdi, fase: "brenn", igjen: b.tid }; s.vinkel = b.vinkel; return; }
    s.program = { type, verdi, fase: type === "landing" ? "vent" : "brenn", igjen: verdi };
    s.vinkel = 0;
  }
  const ferdig = (s) => { if (s.program.type === "fart") s.vinkel = 90;   // nesa peker framover igjen
    s.program.fase = "ferdig"; s.sisteProgram = s.program; s.program = null; };

  function krystallene(bane, s) {
    bane.krystaller.forEach(([x, y], i) => { if (!s.krystaller[i] && (Math.hypot(s.x - x, s.y + TYNGDEPUNKT - y) < 6 || (s.last?.festet && Math.hypot(s.last.x - x, s.last.y - y) < 4))) s.krystaller[i] = true; });
  }
  // Ett steg på DT sekunder. styring: { venstre, hoyre, gass }
  function steg(bane, s, styring) {
    if (s.status === "landet" || s.status === "krasj") return s;
    const m = MEK(bane); if (!m) return flySteg(bane, s, styring);
    if (m.steg?.(bane, s, styring)) return s;
    flySteg(bane, s, styring); m.etter?.(bane, s); return s;
  }
  function flySteg(bane, s, styring) {
    let gass = !!styring.gass && igjen(bane, s) > 0, rest = DT;
    const p = s.program, full = igjen(bane, s) > 0;
    if (p?.type === "varm") {   // motoren varmer nedover uten å løfte. Smelter ikke hele rilla, fryser den igjen.
      const w = bane.plasser.find((q) => q.is && !s.hull.includes(q) && s.status === "staar" && Math.abs(s.y - q.y) < 0.1 && s.x > q.x0 && s.x < q.x1), Q = w && stoff(bane, w.is).nok * smeltevarme(bane, w.is) - s.smeltet, tau = Math.min(p.igjen, rest, igjen(bane, s), w ? Q / bane.varme.P : Infinity);
      if (w) { s.t += tau; s.smeltet += tau * bane.varme.P; s.brukt = Math.min(bane.tank, s.brukt + tau); if (tau >= Q / bane.varme.P - 1e-12) { s.hull = [...s.hull, w]; s.status = "flyr"; p.gjennom = true; s.smeltet = 0; s.falt = { t: s.t, x: s.x, y: s.y, stoff: w.is.stoff }; } }
      else if (s.status === "flyr" && !p.gjennom) { flytt(bane, s, rest, false); s.varmer = false; krystallene(bane, s); kontakt(bane, s); return s; }   // de siste centimeterne ned til isen
      else if (s.status === "flyr") { flytt(bane, s, tau, false); s.brukt = Math.min(bane.tank, s.brukt + tau); }
      rest -= tau; p.igjen -= tau; s.gass = false; s.varmer = true;
      if (p.igjen <= 1e-9 || !(igjen(bane, s) > 0) || (!w && s.status !== "flyr")) { s.varmer = false; if (s.status === "staar") { s.kald = s.smeltet; s.smeltet = 0; } ferdig(s); }
      if (s.status === "staar") { s.t += rest; return s; }
      if (rest > 0) { flytt(bane, s, rest, false); if (s.program) { s.brukt = Math.min(bane.tank, s.brukt + rest); p.igjen -= rest; } } krystallene(bane, s); kontakt(bane, s); return s;
    }
    if (s.status === "staar") {
      const opp = (gass && !p) || (p && (p.type === "tid" || p.type === "skra") && full);
      if (!opp) { s.gass = false; s.t += DT; return s; }
      s.status = "flyr"; s.vinkel = p?.phi || 0;
    }
    if (p) {
      const ay = SKIP.F / masse(s) - bane.g;
      gass = false;
      if (p.type === "landing") {
        if (p.fase === "vent") {
          if (hoyde(s) <= p.verdi) p.fase = "brenn";
          else {   // Når føttene til høyden midt i dette steget?
            const d = hoyde(s) - p.verdi, v = -s.vy, tau = (-v + Math.sqrt(v * v + 2 * bane.g * d)) / bane.g;
            if (tau < rest) { flytt(bane, s, tau, false); rest -= tau; p.fase = "brenn"; }
          }
        }
        if (p.fase === "brenn") {
          const tau = Math.max(0, -s.vy / ay);
          if (tau < rest || !full) { flytt(bane, s, Math.min(tau, rest), full); rest -= Math.min(tau, rest); if (s.program) ferdig(s); }
          else gass = true;
        }
      } else if (p.type === "vent") {
        if (p.igjen <= rest) { flytt(bane, s, p.igjen, false); rest -= p.igjen; ferdig(s); } else p.igjen -= rest;
      } else if (p.type === "skra" || p.type === "tid" || p.type === "fart" || p.type === "banefart") {
        if (p.igjen <= rest || !full) { const tau = Math.min(p.igjen, rest); flytt(bane, s, tau, full); rest -= tau; ferdig(s); }
        else { gass = true; p.igjen -= rest; }
      }
    } else if (s.paa) s.vinkel = 90;
    else {
      const d = s.modul?.festet ? 0 : (styring.hoyre ? 1 : 0) - (styring.venstre ? 1 : 0);
      s.vinkel += d * SKIP.rot * DT;
      if (s.vinkel > 180) s.vinkel -= 360; else if (s.vinkel < -180) s.vinkel += 360;
    }
    flytt(bane, s, rest, gass);
    krystallene(bane, s);
    if (bane.skinner?.E && kontaktSkinner(bane, s)) return s;
    if (s.last && kontaktLast(bane, s)) return s;
    if (s.modul && kontaktModul(bane, s)) return s;
    if (bane.ring || bane.stasjon) {
      const m = bane.ring ? { ...bane.ring, vx: 0, vy: 0 } : stasjon(bane, s.t), v = Math.hypot(s.vx - m.vx, s.vy - m.vy), d = Math.hypot(s.x - m.x, s.y + TYNGDEPUNKT - m.y);
      if (d < (bane.ring?.r || 9) && v <= (bane.ring?.fart || SKIP.maksFart)) { Object.assign(s, { status: "landet", gass: false, nedslag: { vy: v, vx: 0, vinkel: 0 } }); return s; }
    }
    if (bane.korridor) { const q = Math.hypot(s.x, s.y + TYNGDEPUNKT); if (q < bane.korridor[0] || q > bane.korridor[1]) { s.nedslag = {}; krasj(s, "korridor"); return s; } }
    if (bane.maal === "runde" && s.runde >= (bane.grader || 360)) { Object.assign(s, { status: "landet", gass: false }); return s; }
    kontakt(bane, s);
    return s;
  }

  // Lasta: fester seg når skipet er nær nok, og er levert når den settes rolig ned på landingsplassen
  function kontaktLast(bane, s) {
    const l = s.last;
    if (!l.festet) { if (Math.hypot(s.x - l.x, s.y + TYNGDEPUNKT - l.y) < TAU_LENGDE) l.festet = true; return false; }
    const bunn = l.y - LAST, p = bane.plasser.find((q) => q.mal && l.x > q.x0 && l.x < q.x1 && bunn <= q.y);
    if (p) {
      s.nedslag = { vy: -l.vy, vx: Math.abs(l.vx), vinkel: 0 };
      if (-l.vy > SKIP.maksFart) krasj(s, "lastfart"); else if (Math.abs(l.vx) > SKIP.maksSide) krasj(s, "lastside"); else { l.y = p.y + LAST; Object.assign(s, { status: "landet", gass: false }); if (s.program) ferdig(s); }
      return true;
    }
    if (bane.plasser.some((q) => q.last && l.x > q.x0 - 1 && l.x < q.x1 + 1 && Math.abs(bunn - q.y) < 0.6)) return false;
    if ([[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].some(([a, b]) => bane.terreng.some((t) => inni(t, l.x + a, l.y + b)))) { s.nedslag = { vy: -l.vy, vx: Math.abs(l.vx) }; krasj(s, "last"); return true; }
    return false;
  }
  // Modulen: skipet kobler seg på med nesa bakfra i et fullstendig uelastisk støt. Så skal modulen inn i porten på stasjonen.
  function kontaktModul(bane, s) {
    const m = s.modul;
    if (m.festet) {
      if (m.x + MODUL < bane.port) return false;
      s.nedslag = { vy: m.vx, vx: 0, vinkel: 0 }; if (m.vx > SKIP.maksFart + 1e-6) krasj(s, "port"); else Object.assign(s, { status: "landet", gass: false }); return true;
    }
    if (m.x - MODUL < -20) { s.nedslag = {}; krasj(s, "modulborte"); return true; }
    const k = punkter(s), [nx, ny] = k[k.length - 1];
    if (nx >= m.x - MODUL && nx < m.x - MODUL + 3 && Math.abs(ny) < 2.6 && Math.abs(s.vinkel - 90) <= SKIP.maksVinkel && s.vx > m.vx) {
      const v = s.vx - m.vx; s.nedslag = { vy: v, vx: Math.abs(s.vy) };
      if (v > KOBLING) krasj(s, "kobling"); else if (Math.abs(s.vy) > SKIP.maksSide) krasj(s, "koblingside");
      else { if (s.program) ferdig(s); s.stot = { skip: s.vx, modul: m.vx }; m.vx = (SKIP.m * s.vx + m.m * m.vx) / (SKIP.m + m.m); s.stot.felles = m.vx; Object.assign(m, { festet: true }); Object.assign(s, { vx: m.vx, vy: 0, vinkel: 90, x: m.x - MODUL - 4, y: -TYNGDEPUNKT }); return false; }
      return true;
    }
    if (k.some(([x, y]) => (Math.abs(x - m.x) < MODUL && Math.abs(y) < 4.6) || (x > bane.port && Math.abs(y) < 48))) { s.nedslag = {}; krasj(s, "modul"); return true; }
    return false;
  }
  // Skinnene ved Sørlys: skipet må komme inn på linja, og i dokken må farten være lav og Sørlys ha fått nok energi
  function kontaktSkinner(bane, s) {
    const { x0, x1, L, E } = bane.skinner, y = s.y + TYNGDEPUNKT;
    if (s.paa) {
      if (s.x < x0) { s.paa = false; return false; }
      if (s.x < x1) return false; s.x = x1; s.nedslag = { vy: s.vx, vx: 0, vinkel: 0, strom: s.strom };
      if (s.vx > SKIP.maksFart + 1e-6) krasj(s, "dokk"); else if (s.strom < NOK * E) krasj(s, "strom"); else { Object.assign(s, { status: "landet", gass: false }); if (s.program) ferdig(s); }
      return true;
    }
    if (s.x >= x0 && s.x < x0 + 4 && Math.abs(y) <= 3 && s.vx > 0) {
      s.nedslag = { vy: s.vx, vx: Math.abs(s.vy) }; if (Math.abs(s.vy) > SKIP.maksSide || Math.abs(s.vinkel - 90) > SKIP.maksVinkel) { krasj(s, "skinner"); return true; }
      Object.assign(s, { paa: true, y: -TYNGDEPUNKT, vy: 0, vinkel: 90, inn: { t: s.t, v: s.vx } }); return false;
    }
    if ((s.x >= x0 + 4 && Math.abs(y) < L / 2) || punkter(s).some(([a, b]) => (a > x0 - 1 && a < x1 + 8 && Math.abs(Math.abs(b) - L / 2) < 1) || (a > x1 + 4 && Math.abs(b) < 20))) { s.nedslag = {}; krasj(s, "skinner"); return true; }
    return false;
  }
  function kontakt(bane, s) {
    const k = punkter(s), [v, h] = k;
    for (const p of plasser(bane, s)) {
      if (Math.min(v[1], h[1]) > p.y || Math.min(v[1], h[1]) < p.y - 3 || v[0] < p.x0 || h[0] > p.x1) continue;
      const ned = (p.vy || 0) - s.vy;   // farten mot plassen, som kan være på vei opp (plattforma)
      if (ned < 0) return;   // letter: en fot kan være litt under kanten når skipet heller
      s.nedslag = { vy: ned, vx: Math.abs(s.vx), vinkel: Math.abs(s.vinkel) };
      if (-s.vy > SKIP.maksFart) return krasj(s, "fart");
      if (Math.abs(s.vx) > SKIP.maksSide) return krasj(s, "side");
      if (Math.abs(s.vinkel) > SKIP.maksVinkel) return krasj(s, "vinkel");
      Object.assign(s, { y: p.y, vx: 0, vy: 0, vinkel: 0, gass: false, status: p.mal && (!s.last || s.last.festet) ? "landet" : "staar" });   // uten lasta er oppdraget ikke løst
      if (s.program && (p.mal || s.program.type !== "varm")) ferdig(s);
      return;
    }
    // Et ladd skip stopper like over bakken og ville steget igjen. Landingsbeina når de siste desimeterne.
    if (bane.maksQ && !s.gass && Math.abs(s.vy) < 0.4 && Math.abs(s.vx) <= SKIP.maksSide && Math.abs(s.vinkel) <= SKIP.maksVinkel) {
      const p = bane.plasser.find((q) => q.mal && v[0] >= q.x0 && h[0] <= q.x1 && s.y >= q.y && s.y < q.y + 0.6);
      if (p) { s.nedslag = { vy: Math.max(0, -s.vy), vx: Math.abs(s.vx), vinkel: Math.abs(s.vinkel) }; Object.assign(s, { y: p.y, vx: 0, vy: 0, vinkel: 0, status: "landet" }); if (s.program) ferdig(s); return; }
    }
    if (k.some(([x, y]) => bane.terreng.some((t) => inni(t, x, y)))) { s.nedslag = { vy: -s.vy, vx: Math.abs(s.vx) }; return krasj(s, "fjell"); }
    const [a0, a1, b0, b1] = grenser(bane); if (s.x < a0 || s.x > a1 || s.y > b1 || (!bane.g && s.y < b0)) krasj(s, "borte");
  }
  function krasj(s, grunn) { s.status = "krasj"; s.grunn = grunn; s.gass = false; if (s.program) ferdig(s); }

  // Stjernene: landet, lite drivstoff og kort tid
  const stjerner = (bane, s) => (s.status === "landet" && bane.mek ? [true, ...MEK(bane).resultat(bane, s).map((r) => r.ok)] : s.status === "landet" ? [true, s.brukt <= bane.krav.drivstoff, s.t <= bane.krav.tid] : [false, false, false]);

  // --- Det eleven regner ut for hånd ---
  // Bevegelsen formlene gir med verdien eleven har satt inn: [{ til, x0, y0, vx, vy, ax, ay }, ...] der til er sluttiden til hver del
  function beregn(bane, s, type, verdi, phi = 0) {
    s = { ...s };   // formlene brukes etterpå, når skipet har flydd videre
    const { F } = SKIP, m = masse(s), g = bane.g, a = F / m, deler = [], h0 = hoyde(s);
    if (bane.egen && ((type === "ladning" && bane.sone.B) || ((bane.luft || bane.sone) && ["landing", "tid", "ladning"].includes(type) && (bane.luft || s.q)))) return { deler, slutt: verdi, hoyde: h0 };   // på egne brett kan flere krefter virke samtidig, og da finnes det ingen enkel formel
    let n = { x: s.x, y: h0, vx: s.vx, vy: s.vy }, t = 0;
    const del = (tid, ax, ay) => {
      if (!(tid > 0)) return;
      deler.push({ fra: t, til: t + tid, ...n, ax, ay }); t += tid;
      n = { x: n.x + n.vx * tid + 0.5 * ax * tid * tid, y: n.y + n.vy * tid + 0.5 * ay * tid * tid, vx: n.vx + ax * tid, vy: n.vy + ay * tid };
    };
    if (type === "landing") {
      if (h0 > verdi) del((s.vy + Math.sqrt(s.vy * s.vy + 2 * g * (h0 - verdi))) / g, 0, -g);
      const v = Math.max(0, -n.vy), ay = a - g, rest = v * v - 2 * ay * n.y;
      del(rest > 0 ? (v - Math.sqrt(rest)) / ay : v / ay, 0, ay);
      return { deler, slutt: t, fart: rest > 0 ? Math.sqrt(rest) : 0, hoyde: rest > 0 ? 0 : n.y };
    }
    if (type === "skra" || type === "vent") { if (FASTE(bane)) del(verdi, type === "vent" ? 0 : a * Math.sin(phi * RAD), type === "vent" ? -g : a * Math.cos(phi * RAD) - g); return { deler, slutt: verdi, hoyde: n.y, x: n.x }; }
    if (type === "skjerm") { const fart = Math.sqrt((2 * m * g) / (bane.luft * LUFT.skjerm * verdi)); return { slutt: Math.min(60, s.y / fart + 2), fart }; }
    if (type === "fart" && !s.modul) return { slutt: 60, felles: verdi };
    if (type === "fart") { const v = (m * verdi + s.modul.m * s.modul.vx) / (m + s.modul.m); return { slutt: 60, felles: v }; }
    if (type === "banefart") { const r = Math.hypot(s.x, s.y + TYNGDEPUNKT), k = GAMMA * bane.planet.M, A = 1 / (2 / r - (verdi * verdi) / k); 
      // Keplers likning gir avstanden mot tid. For svært store farter (ingen lukket bane) brukes energien steg for steg.
      const e = 1 - r / A, w = Math.sqrt(k / Math.abs(A) ** 3), radius = A > 0 ? (t) => { let E = w * t; for (let i = 0; i < 40; i++) E -= (E - e * Math.sin(E) - w * t) / (1 - e * Math.cos(E)); return A * (1 - e * Math.cos(E)); } : (t) => { let q = r, n = 400, d = t / n, u = 0; for (let i = 0; i < n; i++) { u += ((r * verdi) ** 2 / q ** 3 - k / q ** 2) * d; q += u * d; } return q; };
      return { slutt: Math.min(40, A > 0 ? 2 * Math.PI * Math.sqrt(A ** 3 / k) : 40), r, andre: A > 0 ? 2 * A - r : Infinity, radius }; }
    if (type === "varm" || type === "slipp" || bane.mek && !["skra", "vent", "landing"].includes(type)) return { deler: [], slutt: verdi };
    if (type === "motstand") {   // bremsing med kraften kv: farten går mot mg/k (eller mot null uten tyngde)
      const k = (bane.skinner.B * bane.skinner.L) ** 2 / verdi / m, u = bane.skinner.E ? 0 : g / k, { x0, x1, y1 } = bane.skinner;
      if (bane.skinner.E) { const v = s.vx, fra = s.paa ? s.x : x0, n = Math.max(0, v - k * (x1 - fra)); return { slutt: 60, fart: n, k }; }
      return { slutt: 60, fart: u, k, y1 };
    }
    if (type === "ladning" && bane.sone.B) {   // rett fram til feltet, så en sirkelbue med r = mv/(qB) til skipet er ute av feltet igjen
      const v = Math.hypot(s.vx, s.vy), r = (m * v) / (verdi * bane.sone.B), y0 = s.y + TYNGDEPUNKT, tid = s.x < bane.sone.x0 ? (bane.sone.x0 - s.x) / s.vx : 0, x = s.x + s.vx * tid, y = y0 + s.vy * tid, b0 = Math.atan2(s.vy, s.vx), sted = (t) => { if (t <= tid) return [s.x + s.vx * t, y0 + s.vy * t]; const b = b0 + ((t - tid) * v) / r; return [x + r * (Math.sin(b) - Math.sin(b0)), y - r * (Math.cos(b) - Math.cos(b0))]; };
      let slutt = tid + (Math.PI * r) / v; for (let t = tid + 0.05; t < slutt; t += 0.02) if (sted(t)[0] < bane.sone.x0) { slutt = t; break; }
      return { slutt, r, sted };
    }
    if (type === "ladning" && Math.abs(s.vx) < 0.5) {   // rett ned eller opp i feltet: til skipet snur eller treffer bakken
      const ay = (verdi * bane.sone.E) / m - g, rot = s.vy * s.vy - 2 * ay * h0, treffer = rot >= 0 && (ay <= 0 || s.vy < 0);
      del(treffer ? (Math.abs(ay) < 1e-9 ? h0 / -s.vy : (-s.vy - Math.sqrt(rot)) / ay) : Math.abs(s.vy / ay), 0, ay);
      return { deler, slutt: t, loddrett: true, fart: treffer ? Math.sqrt(rot) : 0, hoyde: treffer ? 0 : n.y };
    }
    if (type === "ladning") { del(Math.max(0, (bane.sone.x1 - s.x) / s.vx), 0, (verdi * bane.sone.E) / m - g); return { deler, slutt: t, hoyde: n.y }; }
    del(verdi, 0, a - g); del(Math.max(0, n.vy) / g, 0, -g);
    return { deler, slutt: t, hoyde: n.y };
  }
  function ved(b, t) {
    const d = b.deler.find((q) => t <= q.til) || b.deler[b.deler.length - 1];
    if (!d) return null;
    const u = Math.min(t, d.til) - d.fra;
    return { x: d.x + d.vx * u + 0.5 * d.ax * u * u, y: d.y + d.vy * u + 0.5 * d.ay * u * u, vx: d.vx + d.ax * u, vy: d.vy + d.ay * u };
  }

  const API = { grenser, SKIP, BANER, DT, TYNGDEPUNKT, TAU_LENGDE, LAST, LUFT, MODUL, KOBLING, GAMMA, masse, hoyde, vind, iSone, stasjon, krefter, snordrag, plasser, spenning, demp, iFelt, STOFF, stoff, harTrekk, nyIs, ismasse, smeltevarme, aks, ny, steg, sett, igjen, stjerner, beregn, ved, punkter, inni, krystallene };
  (typeof module !== "undefined" && module.exports ? require("./draape-verdener.js") : window.DRAAPE_VERDENER)(API, { krasj, ferdig });   // kapittel 3 og 4
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE = API;
})();
