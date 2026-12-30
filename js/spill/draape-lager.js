// Siste dråpe: framgangen gjennom skoleåret. Hva som er åpent, hva krystallene kan brukes til, historien og lagringskoden.
// Ingen tegning og ingen DOM her. Kjøres også i Node av bygg/tester/draape-lager.mjs.
//
// Verdener: Månen er åpen fra start. De andre åpnes i valgfri rekkefølge når eleven har nok stjerner. Oppgavene er fordelt mellom brettene: Økt 1 med
// oppgaver fra oppgavegeneratoren åpner det første brettet, økt 2 det andre og økt 3 løftet i krana, og brettet må være klart før neste økt.
// Eleven kan ta så mange økter hen vil for å åpne verdener, så ingen må vente med å spille. Bare dagens trening går én gang per dag.
// bygg/tester/draape-skoleaar.mjs viser hvor lenge innholdet varer for ulike elever, og om noen må vente. Kjør den når kravene eller prisene endres.
// Krystaller: 3 på hvert brett (høyeste antall i én landing teller) og 2 for hver økt. De brukes i hangaren, til utseende og til utstyr (UTSTYR), som også krever beståtte regneprøver. Bonusbrettene åpnes av
// krystallene som er funnet på brettene, og de blir ikke stengt når krystallene brukes opp.
// Krana: ett løft for hver verden, som åpnes når alle brettene i verdenen er klart. Stjernene fra krana gir ett krystall hver, men teller ikke når
// verdener og bonusbrett åpnes.
// Ukens oppdrag (draape-uke.js): åpnes når det første brettet er klart. Én stjerne gir ett krystall. Resultatet for uke 52 i 2026 har id-en u26-52.
// Frie oppdrag (draape-frie.js): åpnes når Månen er klar, og tar aldri slutt. Hvert riktige oppdrag gir ett krystall. De ligger samlet som «frie» sammen med
// brettene: brukt er antallet som er klart, og t er den beste rekka.
// Sølvring: alle tre stjernene og alle tre krystallene på et brett. De kan tas i hver sin runde.
// Gullring: sølvring og bestått regneprøve (draape-prove.js). Prøven åpnes når brettet er klart, og ligger som et eget brett med id-en ny-<id>.
// Drakter: hele utseendet til skipet. De kan ikke kjøpes, men åpnes av antall gullringer (DRAKTER).
// Motorrommet (MOTOR): hver skipsdel som er funnet, kan stilles inn og gir ett krystall. De tre fra Fysikk 1 starter motoren, og alle seks gir full kraft.
// Laboratoriet (PROVER): hver verden som er klar, gir en prøve å undersøke. Et riktig forsøk teller som dagens trening. Resultatene ligger sammen med brettene:
// brukt er det eleven målte, og resten er 1. Noen varer i hangaren er gaver fra rommene (gave).
// Læreren kan åpne alt eller noe med en kode (se draape-nokkel.js). Den som er logget inn med lærernøkkelen, og alle på localhost, kan skrive det rett i adressen: ?aapne=alt, ?aapne=rommet, ?aapne=krana, ?aapne=motor, ?aapne=lab, ?aapne=uke, ?aapne=frie eller ?aapne=rom1,gruva. Det gjelder til siden lukkes.
(function () {
  "use strict";
  const OKTER = 3, PER_OKT = 3, LONN = 2;
  const STJERNEKRAV = [7, 11, 15, 20, 25, 30, 35, 39, 42, 46, 50, 54, 58, 62];   // stjerner for å åpne den første, andre, tredje … verdenen, 58–73 % av det som kan være samlet da
  const BONUSKRAV = { ekstra1: 18, ekstra2: 30, ekstra3: 36 };   // krystaller funnet på brettene
  // Malene fra oppgavegeneratoren i hver økt. Endres en mal-id her, må den finnes i js/oppgaver/f1-*.js eller f2-*.js.
  const VERDENER = [
    { id: "maanen", navn: "Månen", om: "Newtons 2. lov og energi", fag: "f1" },
    { id: "gruva", navn: "Gruva", om: "Snordrag", fag: "f1", okter: [["nl1", "nl4", "bev1"], ["nl2", "nl5", "nl8"], ["nl3", "nl6", "nl7"]] },
    { id: "stormen", navn: "Stormplaneten", om: "Luftmotstand", fag: "f1", okter: [["nl4", "bev4", "op1"], ["lu1", "lu2", "fr7"], ["lu1", "ef6", "lu2"]] },
    { id: "rommet", navn: "Romstasjonen", om: "Bevegelsesmengde", fag: "f1", okter: [["im1", "st1", "im2"], ["st2", "st3", "im4"], ["st4", "st5", "st2"]] },
    { id: "magnet", navn: "Magnethula", om: "Elektriske og magnetiske felt", fag: "f2", okter: [["hom1", "hom2", "mk1"], ["hom4", "mk3", "mk5"], ["hom3", "mk4", "mk3"]] },
    { id: "planet", navn: "Rundt planeten", om: "Gravitasjon", fag: "f2", okter: [["gl1", "gl2", "sa1"], ["sa2", "sa3", "ge2"], ["ge3", "ge4", "sa3"]] },
    { id: "isen", navn: "Isplaneten", om: "Varme og smelting", fag: "f1", okter: [["vk1", "fa1", "vk2"], ["fa2", "vk3", "vk4"], ["fa1", "fa2", "tl1"]] },
    { id: "vrak", navn: "Vraket", om: "Induksjon", fag: "f2", okter: [["in1", "in2", "mk1"], ["in3", "in2", "in4"], ["in4", "in3", "in2"]] },
    { id: "frost", navn: "Frostmånen", om: "Smelting av ukjent is", fag: "f1", okter: [["fa1", "vk3", "vk2"], ["fa2", "fa1", "vk4"]] },   // to økter, for det er ikke noe løft her
    // Kapittel 3 (Fyret, Fysikk 1) og kapittel 4 (Signalet, Fysikk 2). Brettene er i draape-verdener.js. Den tredje økta i hver verden åpner løftet i krana.
    { id: "kraft", navn: "Kraftstasjonen", om: "Elektriske kretser", fag: "f1", okter: [["oh1", "kr1", "ef1"], ["ps1", "kr4", "ef5"], ["kr2", "kr5", "ps4"]] },
    { id: "skred", navn: "Skredfjellet", om: "Skråplan og friksjon", fag: "f1", okter: [["sk1", "sk3", "fr3"], ["sk4", "sk6", "fr7"], ["sk5", "sk7", "sk8"]] },
    { id: "stjerna", navn: "Stjerna", om: "Stråling", fag: "f1", okter: [["sw1", "sw2", "vk1"], ["sw3", "sw4", "sw5"], ["sw6", "eb1", "eb2"]] },
    { id: "ringen", navn: "Ringen", om: "Sirkelbevegelse", fag: "f2", okter: [["si1", "si2", "si3"], ["ls1", "ls3", "ls4"], ["ls5", "ls6", "sv4"]] },
    { id: "mork", navn: "Mørkestasjonen", om: "Kvantefysikk", fag: "f2", okter: [["fo1", "fo2", "fo3"], ["fe1", "fe2", "fe4"], ["fe3", "db1", "db2"]] },
    { id: "rela", navn: "Nær lysfarten", om: "Relativitet", fag: "f2", okter: [["sr1", "sr3", "sr4"], ["sr2", "sr1", "re5"], ["re2", "re1", "re4"]] },
    { id: "ekstra", navn: "Bonusbrettene", om: "Finn krystaller på brettene" },
  ];
  // Elementene i brettbyggeren, og brettet som åpner hvert av dem. Bakken, tyngden og starten er alltid med.
  const BYGG_AAPNES = { luft: "storm1", vind: "storm2", elek: "magnet1", mag: "magnet2", is: "is1", last: "gruve2", lys: "stjerne1", kjelke: "skred1" };
  const VERDEN = Object.fromEntries(VERDENER.map((v) => [v.id, v]));

  // ---------- Varene i hangaren. VARER er bare utseende og endrer ikke fysikken. Første valg i hver gruppe er gratis. ----------
  const VARER = [
    { id: "skrog", navn: "Skrog", valg: [
      { id: "hvit", navn: "Hvitt", pris: 0, f: ["#ffffff", "#d5dcef", "#66718f"] }, { id: "rust", navn: "Kobber", pris: 3, f: ["#ffd9b8", "#d98a55", "#6b3218"] },
      { id: "blaa", navn: "Dypblått", pris: 3, f: ["#a9cbff", "#3f6fd0", "#142a66"] }, { id: "gronn", navn: "Mosegrønt", pris: 3, f: ["#d3f0c0", "#6da65a", "#234a28"] },
      { id: "sort", navn: "Nattsort", pris: 6, f: ["#7f88a8", "#333a54", "#0d1020"] }, { id: "gull", navn: "Gull", pris: 14, f: ["#fff6c8", "#f0bf3f", "#80540c"] } ] },
    { id: "stripe", navn: "Stripe", valg: [
      { id: "oransje", navn: "Oransje", pris: 0, f: "#ff7a3d" }, { id: "rod", navn: "Rød", pris: 1, f: "#e0354b" }, { id: "gul", navn: "Gul", pris: 1, f: "#ffd23f" },
      { id: "turkis", navn: "Turkis", pris: 1, f: "#21c7c0" }, { id: "rosa", navn: "Rosa", pris: 1, f: "#ff7ac0" }, { id: "regnbue", navn: "Regnbue", pris: 6, f: ["#ff5a5a", "#ffb03a", "#ffe95a", "#5fdc7a", "#4aa8ff", "#a57aff"] } ] },
    { id: "flamme", navn: "Flamme", valg: [   // f: glød, ytterst, midten og kjernen
      { id: "oransje", navn: "Oransje", pris: 0, f: ["255 130 50", "255 100 30", "255 180 80", "255 250 225"] }, { id: "blaa", navn: "Blå", pris: 5, f: ["70 140 255", "40 90 255", "90 180 255", "230 245 255"] },
      { id: "gronn", navn: "Grønn", pris: 5, f: ["70 255 130", "20 200 90", "120 255 160", "235 255 240"] }, { id: "lilla", navn: "Lilla", pris: 5, f: ["190 90 255", "140 50 255", "210 140 255", "250 235 255"] },
      { id: "is", navn: "Isflamme", pris: 8, f: ["150 240 255", "90 210 255", "200 250 255", "255 255 255"] }, { id: "regnbue", navn: "Regnbue", pris: 15, f: null },
      { id: "plasma", navn: "Plasma", pris: 0, gave: "motor", f: ["150 110 255", "60 120 255", "190 150 255", "255 240 255"] } ] },
    { id: "pilot", navn: "I vinduet", valg: [
      { id: "ingen", navn: "Bare glass", pris: 0 }, { id: "astronaut", navn: "Astronaut", pris: 2 }, { id: "katt", navn: "Katt", pris: 5 }, { id: "and", navn: "Badeand", pris: 5 },
      { id: "vesen", navn: "Romvesen", pris: 7 }, { id: "robot", navn: "Robot", pris: 7 } ] },
    { id: "pynt", navn: "Pynt", valg: [
      { id: "ingen", navn: "Ingen", pris: 0 }, { id: "flagg", navn: "Norsk flagg", pris: 3 }, { id: "stjerne", navn: "Stjerne", pris: 3 }, { id: "lyn", navn: "Lyn", pris: 4 },
      { id: "tenner", navn: "Haitenner", pris: 6 }, { id: "krone", navn: "Krone", pris: 12 }, { id: "atom", navn: "Atom", pris: 0, gave: "lab" }, { id: "skalle", navn: "Hodeskalle", pris: 0, gave: "beryktet" } ] },
  ];
  // Utstyr: id er programmet i regnepanelet (se draape.js), og prover er antall beståtte regneprøver som trengs. Brettene i maa kan ikke klares uten.
  // De andre kan klares, men ikke med alle stjernene. Læreren åpner utstyret sammen med verdenen, og ukens oppdrag regneprøvene og egne brett har alltid
  // utstyret med. Prisen lagres i kjøpet (utstyr.skjerm.30), så en ny pris ikke endrer det eleven har igjen. Kjøp uten pris er fra før 29.12.2026
  // og kostet det som står i for_.
  const UTSTYR = [
    { id: "skjerm", navn: "Fallskjerm", pris: 30, prover: 1, for_: 8, om: "Trengs for alle stjernene på Stormplaneten." },
    { id: "varm", navn: "Smeltebrenner", pris: 40, prover: 2, maa: ["is1", "is2", "kald1", "kald2"], om: "Retter varmen fra motoren mot isen. Uten den kommer du ikke gjennom isen på Isplaneten og Frostmånen." },
    { id: "ladning", navn: "Batteri", pris: 50, prover: 3, for_: 10, om: "Endrer ladningen til skipet. Trengs for alle stjernene i Magnethula og på «Uten motor»." },
    { id: "motstand", navn: "Bremsespole", pris: 60, prover: 4, maa: ["vrak2"], om: "Gjør fart om til strøm i et magnetfelt. Trengs for alle stjernene i Vraket, og for å gi Sørlys strøm." },
    // Utstyret i kapittel 3 og 4 er knyttet til brettene (bane.utstyr) og ikke til et program. Brettene som ikke står i maa, gir skipet et enklere lån.
    { id: "kobling", navn: "Koblingsboks", pris: 45, prover: 4, maa: ["kraft2"], om: "Gir fri resistans i kretsene på Kraftstasjonen. Uten den får du bare låne én fast motstand." },
    { id: "kjelke", navn: "Kjelke", pris: 50, prover: 5, maa: ["skred2"], om: "Lar motoren skyve langs bakken på Skredfjellet. Trengs for å komme helt opp." },
    { id: "skjold", navn: "Varmeskjold", pris: 50, prover: 5, maa: ["stjerne2"], om: "Beskytter skipet mot strålingen fra Stjerna. Skjoldet du får låne, er tynnere." },
    { id: "uv", navn: "UV-lampe", pris: 60, prover: 5, maa: ["mork2"], om: "Lyser med den bølgelengden du velger. Trengs på Mørkestasjonen. Lampa du får låne, har bare tre bølgelengder." },
  ];
  const betalt = (k) => { const [g, id, pris] = k.split("."), v = vare(g, id); return +pris || v?.for_ || v?.pris || 0; };
  // Fjerner ugyldige kjøp og kjøp som står to ganger. Er utstyret kjøpt til to priser (på to maskiner), gjelder den laveste.
  function ryddKjop(liste) {
    const ut = new Map();
    for (const k of liste) { if (typeof k !== "string") continue; const [g, id, pris, mer] = k.split("."), n = `${g}.${id}`; if (!(vare(g, id)?.pris > 0) || mer !== undefined || (pris !== undefined && (g !== "utstyr" || !/^[1-9]\d{0,2}$/.test(pris)))) continue; if (!ut.has(n) || betalt(k) < betalt(ut.get(n))) ut.set(n, k); }
    return [...ut.values()];
  }
  // Drakter: ringer er antall gullringer som trengs. Tegningene er i draape-drakter.js. Tjue brett og to bonusbrett er Fysikk 1, så 22 kan nås uten Fysikk 2.
  const DRAKTER = [
    { id: "tavla", navn: "Tavla", ringer: 1 }, { id: "frost", navn: "Frost", ringer: 2 }, { id: "lava", navn: "Lava", ringer: 4 }, { id: "krets", navn: "Kretskort", ringer: 6 },
    { id: "nordlys", navn: "Nordlys", ringer: 8 }, { id: "galakse", navn: "Galakse", ringer: 11 }, { id: "supernova", navn: "Supernova", ringer: 14 }, { id: "hull", navn: "Svart hull", ringer: 17 },
    { id: "sorlys", navn: "Sørlys", ringer: 21 }, { id: "svovel", navn: "Svovelis", ringer: 23 }, { id: "fyrlys", navn: "Fyrlys", ringer: 27 }, { id: "spekter", navn: "Spekter", ringer: 31 }, { id: "rutenett", navn: "Romtid", ringer: 35 }, { id: "lovlos", navn: "Lovløs", gave: "bygger" },
  ];
  const vare = (gruppe, id) => (gruppe === "utstyr" ? UTSTYR : gruppe === "drakt" ? DRAKTER : VARER.find((g) => g.id === gruppe)?.valg)?.find((v) => v.id === id);

  // ---------- Historien: én side i loggboka for hver verden der alle brettene er klart ----------
  const LOGG = [
    { id: "start", tittel: "Dag 1", tekst: "En meteoritt slo hull i Nordlys, og nesten alt drivstoffet lakk ut i rommet. Mannskapet er trygt, men skipet kommer ingen vei. Det eneste som kan fly, er det lille landingsfartøyet Dråpen. Det er du som er pilot. På månen under oss ligger et gammelt lager." },
    { id: "maanen", tittel: "Månen", tekst: "Lageret var nesten tomt. Innerst sto en radio som fortsatt virket, og den fanget opp signaler fra flere steder. I Gruva, på Stormplaneten og på Romstasjonen finnes det vi trenger for å få Nordlys til å fly. De andre signalene er svakere og kommer lenger utefra." },
    { id: "gruva", tittel: "Gruva", tekst: "Plata du hentet, er av titan. Den dekker hullet i Nordlys med god margin. På baksiden har noen risset inn en pil og ordet «hjem». Ingen her om bord har gjort det." },
    { id: "stormen", tittel: "Stormplaneten", tekst: "I dalen, der det er vindstille, sto en værstasjon med en pumpe som passer til tanken vår. Loggen i stasjonen var ført hver dag i elleve år. Siste linje: «Fikk napp på radioen. Drar nå.»" },
    { id: "rommet", tittel: "Romstasjonen", tekst: "Modulene er på plass, og stasjonen har strøm igjen. Som takk fikk vi en ny tank. Den er tom, men den er tett. Stasjonen kjente igjen pila fra plata: Den er merket til et skip som het Sørlys." },
    { id: "isen", tittel: "Isplaneten", tekst: "Under to lag is lå det et lunt hav, og der hentet vi rent vann til hele turen. Kokken har varmet opp badstua for første gang siden meteoritten. På isen sto det tomme tønner med samme pil som på plata fra Gruva. Noen har fylt vann her før oss." },
    { id: "frost", tittel: "Frostmånen", tekst: "Den gule isen er svoveldioksid, og den blå er metan. Kokken vil ikke ha noen av dem i maten. Under det nederste laget sto en frossen kasse med prøveglass, pent merket for hånd: smeltepunkt, smeltevarme og dato. Tallene ligner på våre. På lokket er det risset inn den samme pila som på plata fra Gruva." },
    { id: "hjem", tittel: "Nordlys flyr", tekst: "Plata er sveiset fast, pumpa går, og tanken er på plass. Vi tømte det gamle lageret på månen for det siste drivstoffet, og det holder akkurat til å komme hjem. Nordlys er reddet, og det er din fortjeneste. Men i natt fanget radioen opp noe nytt, svakt og langt ute: tre korte pip og ordet «Sørlys». Skal vi lete etter dem, må motoren tåle mer, og tanken må være full." },
    { id: "magnet", tittel: "Magnethula", tekst: "Dypt i hula lå en spole som holder flammen i motoren på plass uten at noe smelter. Ved siden av sto spor etter et landingsfartøy. Det er like stort som Dråpen." },
    { id: "planet", tittel: "Rundt planeten", tekst: "Stasjonen i den ytre banen hadde drivstoff nok til å fylle tanken. Den så Sørlys for siste gang i samme bane, på vei utover. Banen er enkel å regne ut for den som kan det." },
    { id: "slutt", tittel: "På sporet av Sørlys", tekst: "Motoren tåler å gå for fullt, tanken er full, og vi vet hvilken bane Sørlys fulgte. Vi stemte over det ved frokosten, og alle rakte opp hånda. I kveld svarte radioen for første gang på anropet vårt: «Hører dere. Vi venter.» Mannskapet ser på deg." },
    { id: "vrak", tittel: "Vraket", tekst: "Vi fant Sørlys i en stille bane rundt den magnetiske planeten. Alt var mørkt. En storm på stjernen hadde slått ut strømmen, og de har klart seg med stearinlys og én radio på batteri. Med generatoren fra sjakta og energien fra farten din tentes lysene, ett etter ett. Seks mennesker sto i luka og vinket." },
    { id: "sorlys", tittel: "Sørlys svarer", tekst: "Vi spiste middag sammen i kveld, begge mannskapene rundt samme bord. De har vært ute i fjorten år. Kapteinen på Sørlys strøk hånda over plata du fant i Gruva, den som nå sitter i skroget vårt: «Jeg risset inn den pila. Jeg håpet at noen skulle følge den.» I morgen setter vi kursen hjem, to skip side om side. Dråpen flyr først." },
    // Kapittel 3 og 4. Den som bare har Fysikk 1, har ikke funnet Sørlys, så kapittel 3 kan ikke si at de er funnet.
    { id: "kraft", tittel: "Kraftstasjonen", tekst: "Skip blir borte her ute fordi ingen vet hvor de er. Derfor vil vi bygge Fyret: et lys som kan ses fra alle kanter. Det trenger strøm, og kraftstasjonen virker ennå. Batteriene var gamle, men heisen gikk, og i hallen lå kabelen ferdig kveilet." },
    { id: "skred", tittel: "Skredfjellet", tekst: "Fyret må stå på fast fjell med fri sikt til alle sider. Toppen er liten og vindfull, men berget holder. Vi boret det første festet i dag. Kjelken står igjen der oppe, for den som vil ha en fin tur ned." },
    { id: "stjerna", tittel: "Stjerna", tekst: "Målestasjonen er satt ut i skyggen av den siste asteroiden. Når det kommer en storm fra stjernen, får vi vite det flere timer før. Da kan alle skip i nærheten finne ly i tide. Skjoldet lukter fortsatt svidd." },
    { id: "fyret", tittel: "Fyret er tent", tekst: "Kabelen er trukket, festene er boret, og varselet virker. Klokka ni i kveld slo kokken på bryteren, for det var kokkens tur til å bestemme. Først et klikk, så en lang stripe av lys som feide over isen, over fjellet og ut mellom stjernene. Ingen sa noe på en stund. Nå kan alle som er der ute, finne en vei." },
    { id: "ringen", tittel: "Ringen", tekst: "Noen må passe på Fyret, og de må ha tyngde for å holde seg friske. Den gamle ringen går rundt igjen, og golvet kjennes som et golv. I lugarene lå madrassene fortsatt på plass. Vi hengte opp et bilde av hjemplaneten, og det henger rett." },
    { id: "mork", tittel: "Mørkestasjonen", tekst: "Bak den siste døra sto laseren, akkurat der tegningene viste. Med den kan Fyret gjøre mer enn å lyse: Det kan sende beskjeder. Vi skrudde på lyset i gangen før vi dro, så det ikke er mørkt for den neste som kommer." },
    { id: "rela", tittel: "Nær lysfarten", tekst: "Et signal fra Fyret bruker lang tid på å komme fram, og klokker som flyr fort, går saktere. Mannskapet har øvd i simulatoren til alle fikk det til. Nå sender Fyret riktig tid sammen med lyset, så skipene kan regne ut hvor de er." },
    { id: "signal", tittel: "Det første svaret", tekst: "I natt blinket Fyret som det pleier: tre korte, én lang. Klokka 04.12 kom det et svar. Det var ikke fra Nordlys og ikke fra noe skip vi har på lista. Tre korte, én lang, og så et navn ingen av oss har hørt før. De har sett lyset, og de er på vei hit. Kokken setter på en ekstra gryte." },
  ];

  // Det Nordlys trenger. Verdenene i Fysikk 1 gir det som må til for å fly (første del av historien), og de i Fysikk 2 det som må til for å lete etter
  // Sørlys (andre del). En elev som bare har Fysikk 1, får altså en hel historie. Hver del er funnet når alle brettene i verdenen er klart.
  const DELER = [["gruva", "Titanplate til hullet i skroget"], ["stormen", "Pumpe til drivstoffet"], ["rommet", "Ny tank"], ["magnet", "Spole til motoren"], ["planet", "Full tank med drivstoff"], ["vrak", "Generator til Sørlys"],
    ["kraft", "Strøm til Fyret", 3], ["skred", "Et trygt sted å stå", 3], ["stjerna", "Varsel om stormer", 3], ["ringen", "Et sted å bo", 4], ["mork", "Laser til signalene", 4], ["rela", "Riktig tid", 4]];   // det tredje er kapitlet, når det ikke er 1 (Fysikk 1) eller 2 (Fysikk 2)

  // Verdenene som reparerer Nordlys. Isplaneten og Frostmånen kom til senere og er frivillige, så ingen som har sett Nordlys fly, mister noe.
  const FORSTE = ["maanen", "gruva", "stormen", "rommet"];

  // Løftene i krana. Resultatet ligger sammen med brettene i { id: { st, t, brukt, kry } }, så lagringskoden er den samme: brukt er avviket
  // (1 er grensen for en presis levering), og t er 1 delt på det høyeste antallet presise leveringer på rad.
  const KRAN = [
    { id: "kran1", verden: "maanen", navn: "Tungt løft" }, { id: "kran2", verden: "gruva", navn: "Opp på hylla" }, { id: "kran3", verden: "stormen", navn: "Under taket" },
    { id: "kran4", verden: "rommet", navn: "Rivningskula" }, { id: "kran5", verden: "magnet", navn: "Feltsjakta" }, { id: "kran6", verden: "planet", navn: "Over avgrunnen" },
    { id: "kran7", verden: "vrak", navn: "Fallprøven" }, { id: "kran8", verden: "isen", navn: "Varmt lodd" },
    { id: "kran9", verden: "kraft", navn: "Motorvinsjen" }, { id: "kran10", verden: "skred", navn: "Rampa" }, { id: "kran11", verden: "stjerna", navn: "Glødetråden" },
    { id: "kran12", verden: "ringen", navn: "Karusellen" }, { id: "kran13", verden: "mork", navn: "Elektronrøret" }, { id: "kran14", verden: "rela", navn: "Partikkelstrålen" },
  ].map((k) => ({ ...k, krav: { drivstoff: 1, tid: 0.5 } }));

  const uten = { drivstoff: 1e9, tid: 1e9 };   // ingen krav, for det finnes bare ett resultat
  const MOTOR = ["gruva", "stormen", "rommet", "magnet", "planet", "vrak"].map((verden, i) => ({ id: `mot${i + 1}`, verden, krav: uten }));
  const PROVER = ["maanen", "gruva", "stormen", "rommet", "isen", "ekstra", "magnet", "planet", "vrak"].map((verden) => ({ id: `lab-${verden}`, verden, krav: uten }))
    .concat(["gul", "blaa"].map((x) => ({ id: `lab-${x}`, verden: "frost", krav: uten, forst: true })))
    .concat(["kraft", "skred", "stjerna", "ringen", "mork", "rela"].map((verden) => ({ id: `lab-${verden}`, verden, krav: uten })));   // forst: kan undersøkes med en gang verdenen er åpen, for tallene trengs på brettene
  const GAVER = { motor: "Start motoren i motorrommet", lab: "Undersøk seks prøver i laboratoriet", beryktet: "Klar et beryktet brett som noen andre har laget", bygger: "Lag et brett i brettbyggeren som blir beryktet" };
  // Beryktede brett (draape-beryktet.js) ligger sammen med brettene: by-<nøkkel> er et eleven har laget, og bk-<nøkkel> et hen har klart. nøkkel er de åtte første tegnene.
  const erBeryktet = (id) => /^b[yk]-[0-9a-f]{8}$/.test(id), BERYKTET_LONN = 2, BERYKTET_MAKS = 3;   // krystaller per brett, og hvor mange brett som gir krystaller

  // Ukene: kry er antall stjerner den uka, for kravene regnes ikke ut på nytt senere. Resultatet er gass + tid, og lavest er best.
  const erUke = (id) => /^u\d\d-\d\d$/.test(id), sumUke = (g) => (Math.round(100 * g.t) + Math.round(100 * g.brukt)) / 100;

  const tom = () => ({ okter: {}, trening: 0, dag: "", kjopt: [], valgt: {}, okt: null });
  const heltall = (x, maks) => (Number.isInteger(x) && x >= 0 ? Math.min(x, maks) : 0);
  // Retter opp det som er lagret, så resten av spillet kan stole på det
  function rens(h) {
    const ut = tom(); if (!h || typeof h !== "object") return ut;
    for (const v of VERDENER) if (v.okter && h.okter?.[v.id]) ut.okter[v.id] = heltall(h.okter[v.id], v.okter.length);
    ut.trening = heltall(h.trening, 999); ut.dag = /^\d{4}-\d\d-\d\d$/.test(h.dag) ? h.dag : "";
    if (Array.isArray(h.kjopt)) ut.kjopt = ryddKjop(h.kjopt);
    for (const g of VARER) { const v = vare(g.id, h.valgt?.[g.id]); if (v && (!v.pris || ut.kjopt.includes(`${g.id}.${v.id}`))) ut.valgt[g.id] = v.id; }
    if (vare("drakt", h.valgt?.drakt)) ut.valgt.drakt = h.valgt.drakt;
    const o = h.okt; if (o && Array.isArray(o.oppg) && o.oppg.length && o.oppg.every((q) => q && typeof q.id === "string" && q.fro > 0)) ut.okt = { verden: String(o.verden), oppg: o.oppg.map((q) => ({ id: q.id, fro: q.fro, ok: !!q.ok })) };
    return ut;
  }
  function idag(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }

  // Reglene. beste er { baneid: { st, t, brukt, kry } }, h er hangaren (se tom), aapnet er det læreren har åpnet med lenken
  function lag(BANER, beste, h, aapnet = []) {
    const R = {}, alt = aapnet.includes("alt"), i = (v) => BANER.filter((b) => b.verden === v);
    R.funnet = () => BANER.reduce((a, b) => a + (beste[b.id]?.kry || 0), 0);
    R.stjerner = () => BANER.reduce((a, b) => a + (beste[b.id]?.st || []).filter(Boolean).length, 0);
    R.antallOkter = () => Object.values(h.okter).reduce((a, n) => a + n, 0) + h.trening;
    R.brukt = () => h.kjopt.reduce((a, k) => a + betalt(k), 0);
    R.kranstjerner = () => KRAN.reduce((a, k) => a + (beste[k.id]?.st || []).filter(Boolean).length, 0);
    R.uker = () => Object.keys(beste).filter(erUke).sort().reverse();
    R.ukestjerner = () => R.uker().reduce((a, id) => a + (beste[id].kry || 0), 0);
    // Motorrommet og laboratoriet
    const provIBruk = (v) => (v === "ekstra" ? !!beste.ekstra1 : R.verdenKlar(v)), rom = (hva, q) => alt || [hva, q.id, q.verden].some((x) => aapnet.includes(x)) || !!beste[q.id];
    const labOkt = (q) => q.id.startsWith("lab-") && !q.forst && okter(q.verden) && !KRAN.some((k) => k.verden === q.verden) && gjort(q.verden) < okter(q.verden) ? `Ta økt ${okter(q.verden)} først: ${VERDEN[q.verden].navn}` : "";   // der det ikke er noe løft, åpner den siste økta prøven
    R.romStengt = (q) => (!rom(q.id.startsWith("lab-") ? "lab" : "motor", q) && !q.forst && provIBruk(q.verden) && labOkt(q) ? labOkt(q) : rom(q.id.startsWith("lab-") ? "lab" : "motor", q) || (q.forst ? R.verdenApen(q.verden) : provIBruk(q.verden)) ? "" : q.forst ? `Åpne ${VERDEN[q.verden].navn} først` : q.verden === "ekstra" ? "Klar «Månehoppet» først" : `Klar alle brettene: ${VERDEN[q.verden].navn}`);
    R.innstilt = (fag) => MOTOR.filter((q) => beste[q.id] && (!fag || VERDEN[q.verden].fag === fag)).length;
    R.motorKlar = () => (R.innstilt("f1") < 3 ? 0 : R.innstilt() < MOTOR.length ? 1 : 2);   // 1: kan startes, 2: full kraft
    R.undersokt = () => PROVER.filter((q) => beste[q.id]).length;
    R.stiltInn = (id) => { beste[id] = beste[id] || { st: [true, true, true], t: 1, brukt: 1, kry: 0 }; };
    // Gir sann når forsøket telte som dagens trening
    // w er en størrelse til fra samme forsøk (smeltepunktet). Den lagres som t uten fortegn, for t må være over 0 i koden.
    R.undersok = (id, v, w) => { beste[id] = { st: [true, true, true], t: w ? Math.abs(w) : 1, brukt: v, kry: 0 }; if (R.oktIdag()) return false; h.trening++; h.dag = idag(); return true; };
    // Det eleven selv har målt av isen på Frostmånen, eller null
    R.maalt = (id) => (beste[id] ? { Ts: -beste[id].t, l: beste[id].brukt } : null);
    R.gave = (g) => (g === "motor" ? R.motorKlar() > 0 : g === "lab" ? R.undersokt() >= 6 : R.beryktet()[g === "bygger" ? "laget" : "klart"] > 0);
    R.beryktet = () => { const n = (x) => Object.keys(beste).filter((id) => erBeryktet(id) && id.startsWith(x)).length; return { laget: n("by-"), klart: n("bk-") }; };
    const nyB = (id) => { if (beste[id]) return false; beste[id] = { st: [true, true, true], t: 1, brukt: 1, kry: 0 }; return true; };
    R.beryktetLaget = (k) => nyB("by-" + k.slice(0, 8)); R.beryktetKlart = (k) => nyB("bk-" + k.slice(0, 8)); Object.assign(R, { BERYKTET_LONN, BERYKTET_MAKS });
    R.ukeStengt = () => (alt || aapnet.includes("uke") || beste.ned ? "" : "Klar «Rett ned» først");
    // Frie oppdrag. rekke er antallet på rad med dette.
    R.frie = () => ({ klart: beste.frie?.brukt || 0, best: beste.frie ? beste.frie.t : 0 });
    R.frittKlart = (rekke) => { const g = R.frie(); beste.frie = { st: [true, true, true], t: Math.max(1, g.best, rekke), brukt: g.klart + 1, kry: 0 }; };
    R.byggStengt = (el) => { const b = BANER.find((q) => q.id === BYGG_AAPNES[el]); return !b || alt || beste[b.id] || aapnet.includes(b.id) || aapnet.includes(b.verden) ? "" : `Klar «${b.navn}» (${VERDEN[b.verden].navn}) først`; };
    R.frieStengt = () => (alt || aapnet.includes("frie") || R.verdenKlar("maanen") ? "" : "Klar Månen først");
    // Brettene oppdragene kan hentes fra. Isen på Frostmånen må være målt.
    R.frieBrett = () => BANER.filter((b) => (alt || beste[b.id] || aapnet.includes(b.id) || aapnet.includes(b.verden) || (aapnet.includes("frie") && b.verden === "maanen")) && (b.verden !== "frost" || R.maalt(b.id === "kald1" ? "lab-gul" : "lab-blaa"))).map((b) => b.id);
    R.saldo = () => Math.max(0, R.frie().klart + R.funnet() + R.kranstjerner() + R.ukestjerner() + R.innstilt() + BERYKTET_LONN * Math.min(BERYKTET_MAKS, R.beryktet().laget) + LONN * R.antallOkter() - R.brukt());
    const gjort = (v) => h.okter[v] || 0, okter = (v) => VERDEN[v]?.okter?.length || 0;
    R.okter = okter;
    const egen = (v) => v === "maanen" || v === "ekstra" || gjort(v) > 0;   // åpnet av eleven selv
    R.verdenApen = (v) => alt || aapnet.includes(v) || egen(v);
    R.verdenKlar = (v) => i(v).every((b) => beste[b.id]);
    R.stjernekrav = () => STJERNEKRAV[Math.min(STJERNEKRAV.length - 1, VERDENER.filter((v) => v.okter && egen(v.id)).length)];
    // "" når brettet er åpent, ellers hva som mangler
    R.stengt = (b) => {
      if (alt || aapnet.includes(b.id) || aapnet.includes(b.verden) || beste[b.id]) return "";
      if (BONUSKRAV[b.id]) return R.funnet() >= BONUSKRAV[b.id] ? "" : `Finn ${BONUSKRAV[b.id]} krystaller`;
      if (!egen(b.verden)) return "Verdenen er stengt";
      const q = i(b.verden), n = q.indexOf(b); if (n > 0 && !beste[q[n - 1].id]) return `Klar «${q[n - 1].navn}» først`;
      return manglerOkt(b) ? `Ta økt ${gjort(b.verden) + 1} av ${okter(b.verden)}` : "";
    };
    const manglerOkt = (b) => !!VERDEN[b.verden].okter && gjort(b.verden) < Math.min(okter(b.verden), i(b.verden).indexOf(b) + 1);
    // Verdenen har en økt eleven kan ta nå eller senere. Har læreren åpnet verdenen, trengs ingen.
    R.harOkt = (v) => gjort(v) < okter(v) && !alt && !aapnet.includes(v);
    R.oktGir = (v) => { const b = i(v)[gjort(v)]; return b ? `«${b.navn}»` : KRAN.some((k) => k.verden === v) ? "løftet i krana" : "prøven i laboratoriet"; };   // det neste økta åpner
    // Utstyr eleven eier eller låner. Drivstoffstjerna på et slikt brett går ikke an å få uten, så den som har den, har brukt utstyret før det kostet noe.
    R.har = (id, b) => alt || !!b?.uke || !!b?.prove || !!b?.egen || h.kjopt.some((k) => k.startsWith(`utstyr.${id}.`) || k === `utstyr.${id}`) || (b && (aapnet.includes(b.verden) || aapnet.includes(b.id))) || BANER.some((q) => q.program === id && beste[q.id]?.st?.[1]);
    R.prover = () => BANER.filter((b) => R.prove(b.id)).length;
    // Utstyret eleven mangler på et brett eller i en verden
    R.manglerUtstyr = (q) => UTSTYR.filter((u) => (q.typer ? [q] : i(q.id)).some((b) => (b.typer.includes(u.id) || b.utstyr === u.id) && !R.har(u.id, b)));
    R.solv = (id) => (beste[id]?.st || []).filter(Boolean).length === 3 && beste[id].kry === 3;
    R.prove = (id) => !!beste["ny-" + id];   // regneprøven er bestått
    R.gull = (id) => R.solv(id) && R.prove(id);
    R.gullringer = () => BANER.filter((b) => R.gull(b.id)).length;
    R.kranStengt = (k) => (alt || ["krana", k.id, k.verden].some((x) => aapnet.includes(x)) || beste[k.id] ? "" : !R.verdenKlar(k.verden) ? `Klar alle brettene først: ${VERDEN[k.verden].navn}` : VERDEN[k.verden].okter && gjort(k.verden) < okter(k.verden) ? `Ta økt ${gjort(k.verden) + 1} av ${okter(k.verden)} først: ${VERDEN[k.verden].navn}` : "");
    // Lasta kom fram. avvik ≤ 1 er en presis levering, og rekke er antall presise leveringer på rad med denne
    R.levert = (id, avvik, rekke) => { const g = beste[id] || { t: 1, brukt: 99, kry: 0 }; g.brukt = Math.min(g.brukt, avvik); g.t = Math.min(g.t, 1 / Math.max(1, rekke)); g.st = stjerner(KRAN[0], g); beste[id] = g; };
    R.oktIdag = (v) => !v && h.dag === idag();   // v er verdenen økta gjelder, tom for dagens trening
    R.gjort = () => "Dagens trening er gjort";
    // Hvorfor en økt ikke kan startes nå, eller ""
    R.oktHindring = (v) => {
      if (R.oktIdag(v)) return `${R.gjort()}. Du kan ta en ny i morgen.`;
      if (!v) return "";
      if (gjort(v)) { const q = i(v), b = q[Math.min(gjort(v), q.length) - 1]; return beste[b.id] ? "" : `Klar «${b.navn}» først.`; }
      return R.stjerner() < R.stjernekrav() ? `Du trenger ${R.stjernekrav()} stjerner og har ${R.stjerner()}.` : "";
    };
    // Malene i neste økt: verdenens egne, eller en blanding fra det som er åpnet (trening)
    R.neste = (v, tilf = Math.random) => {
      if (v) return VERDEN[v].okter[Math.min(okter(v) - 1, gjort(v))].slice();
      const kilde = VERDENER.filter((q) => q.okter && egen(q.id)), alle = [...new Set((kilde.length ? kilde : [VERDEN.gruva]).flatMap((q) => q.okter.slice(0, gjort(q.id) || 1).flat()))], ut = [];
      while (ut.length < PER_OKT) ut.push(...alle.splice(Math.floor(tilf() * alle.length), 1)); return ut;
    };
    // Det eleven bør gjøre nå, vist øverst på kartet. "" når det ikke er noe å si.
    R.nesteMaal = () => {
      const apne = VERDENER.filter((v) => v.id !== "ekstra" && egen(v.id)), b = apne.flatMap((v) => i(v.id)).find((q) => !R.stengt(q) && !beste[q.id] && !R.manglerUtstyr(q).length);
      if (b) return `Neste: Klar «${b.navn}»`;
      const o = apne.find((v) => v.okter && R.harOkt(v.id) && !R.oktHindring(v.id)); if (o) return `Neste: Ta økt ${gjort(o.id) + 1} på ${o.navn}, så åpner du ${R.oktGir(o.id)}`;
      const ny = VERDENER.some((v) => v.okter && !egen(v.id)), uten = VERDENER.filter((v) => v.okter && v.fag === "f1" && !egen(v.id) && !i(v.id).some((q) => R.manglerUtstyr(q).length)).map((v) => v.navn), n = R.stjernekrav() - R.stjerner(); if (ny) return n > 0 ? `${n} ${n > 1 ? "stjerner" : "stjerne"} til, så kan du åpne en ny verden. Fly et brett igjen, og regn ut når motoren må gå` : `Du kan åpne en ny verden. ${uten.length > 1 ? `${uten.slice(0, -1).join(", ")} og ${uten.at(-1)}` : uten[0] || "Velg en med hengelås"}${uten.length ? " krever ikke utstyr" : ""}`;
      const u = apne.flatMap((v) => i(v.id)).find((q) => !beste[q.id] && !R.stengt(q)); return u ? `«${u.navn}» krever utstyr fra hangaren` : "";
    };
    R.fullfor = (v) => { if (v) h.okter[v] = Math.min(okter(v), gjort(v) + 1); else { h.trening++; h.dag = idag(); } h.okt = null; };
    R.eier = (g, id) => (g === "utstyr" ? R.har(id) : g === "drakt" && !vare(g, id)?.gave ? R.gullringer() >= (vare(g, id)?.ringer ?? Infinity) : vare(g, id).gave ? R.gave(vare(g, id).gave) : !vare(g, id).pris || h.kjopt.includes(`${g}.${id}`));
    R.kjop = (g, id) => { if (R.eier(g, id)) return true; const v = vare(g, id); if (v.gave || !(v.pris <= R.saldo()) || R.prover() < (v.prover || 0)) return false; h.kjopt.push(`${g}.${id}${g === "utstyr" ? "." + v.pris : ""}`); return true; };
    R.utseende = () => ({ ...Object.fromEntries(VARER.map((g) => { const v = vare(g.id, h.valgt[g.id]); return [g.id, v && R.eier(g.id, v.id) ? v : g.valg[0]]; })), drakt: R.eier("drakt", h.valgt.drakt) ? vare("drakt", h.valgt.drakt) : null });
    R.flyr = () => FORSTE.every(R.verdenKlar);   // Nordlys er reparert
    R.motte = () => R.flyr() && ["magnet", "planet", "vrak"].every(R.verdenKlar);   // Sørlys er funnet, og Nordlys kan fly dit
    const klare = (...v) => v.every(R.verdenKlar);
    R.fyret = () => klare("kraft", "skred", "stjerna"); R.signal = () => R.fyret() && klare("ringen", "mork", "rela");   // Fyret er tent, og det første svaret har kommet
    R.deler = () => DELER.map(([v, navn, kap]) => { const loft = KRAN.find((k) => k.verden === v); return { verden: v, navn, kapittel: kap || (VERDEN[v].fag === "f1" ? 1 : 2), funnet: R.verdenKlar(v), ombord: loft ? !!beste[loft.id] : null }; });   // ombord er null når delen ikke skal løftes med krana
    R.logg = () => LOGG.filter((l) => l.id === "start" || (l.id === "hjem" ? R.flyr() : l.id === "slutt" ? R.flyr() && R.verdenKlar("magnet") && R.verdenKlar("planet") : l.id === "sorlys" ? R.motte() : l.id === "fyret" ? R.fyret() : l.id === "signal" ? R.signal() : R.verdenKlar(l.id)));
    return R;
  }

  // ---------- Lagringskoden: SD1.<base64url>.<sjekksum>. Ingen navn. Endre aldri formatet uten nytt versjonsnummer. ----------
  function sum(s) { let q = 0x811c9dc5; for (const c of "fysikklab-sd|" + s) { q ^= c.codePointAt(0); q = Math.imul(q, 0x01000193) >>> 0; } return q.toString(36); }   // FNV-1a som i hent.js
  function kode(beste, h) {
    const b = Object.entries(beste).map(([id, g]) => [id, Math.round(g.t * 1e4), Math.round(g.brukt * 1e4), g.kry || 0].join(".")).join(",");
    const s = [b, Object.entries(h.okter).map((x) => x.join(".")).join(","), h.trening, h.dag, h.kjopt.join(","), Object.entries(h.valgt).map((x) => x.join(".")).join(",")].join("~");
    return `SD1.${btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}.${sum(s)}`;
  }
  // Gir { ok, beste, h } eller { ok: false, grunn }
  function lesKode(tekst, BANER) {
    const [v, data, sjekk] = String(tekst).replace(/\s+/g, "").split("."); let s;
    if (v !== "SD1" || !data) return { ok: false, grunn: "Dette er ikke en lagringskode. Den begynner med SD1." };
    try { s = atob(data.replace(/-/g, "+").replace(/_/g, "/")); } catch { return { ok: false, grunn: "Koden er ødelagt. Kopier hele koden på nytt." }; }
    if (sum(s) !== sjekk) return { ok: false, grunn: "Koden er ikke fullstendig. Kopier hele koden på nytt." };
    const [b, o, trening, dag, kjopt, valgt] = s.split("~"), par = (x) => Object.fromEntries((x || "").split(",").filter(Boolean).map((q) => q.split("."))), beste = {};
    for (const x of b.split(",").filter(Boolean)) {
      const [id, t, brukt, kry] = x.split("."), uke = erUke(id), prove = id.startsWith("ny-") && BANER.some((q) => "ny-" + q.id === id), bane = [...BANER, ...KRAN, ...MOTOR, ...PROVER].find((q) => q.id === id), g = { t: t / 1e4, brukt: brukt / 1e4, kry: Math.min(3, heltall(+kry, 3)) };
      if (id === "frie") { if (g.t >= 1 && g.brukt >= 1) beste.frie = { st: [true, true, true], t: Math.floor(g.t), brukt: Math.floor(g.brukt), kry: 0 }; continue; }
      if ((bane || prove || erBeryktet(id) || (uke && g.kry)) && g.t > 0 && g.brukt >= 0) beste[id] = { ...g, st: prove || erBeryktet(id) ? [true, true, true] : uke ? [true, g.kry > 1, g.kry > 2] : stjerner(bane, g) };
    }
    const okter = par(o); for (const k in okter) okter[k] = +okter[k];
    return { ok: true, beste, h: rens({ okter, trening: +trening, dag, kjopt: kjopt.split(",").filter(Boolean), valgt: par(valgt) }) };
  }
  const stjerner = (bane, g) => { const k = bane.krav0 || bane.krav; return [true, g.brukt <= k.drivstoff + 1e-4, g.t <= k.tid + 1e-4]; };   // krav0: se nyIs i draape-fysikk.js
  const bedre = (a, b, uke) => { const n = (x) => x.st.filter(Boolean).length; return !b || n(a) > n(b) || (n(a) === n(b) && (uke ? sumUke(a) < sumUke(b) : a.t < b.t - 1e-4)); };
  // Legger framgangen i koden sammen med den som er her. Det beste fra begge beholdes, så ingenting går tapt.
  function slaaSammen(beste, h, inn) {
    for (const [id, g] of Object.entries(inn.beste)) { const e = beste[id]; if (id === "frie" && e) { e.t = Math.max(e.t, g.t); e.brukt = Math.max(e.brukt, g.brukt); continue; } const kry = Math.max(g.kry, e?.kry || 0); if (bedre(g, e, erUke(id))) beste[id] = { ...g, kry }; else e.kry = kry; }
    for (const [v, n] of Object.entries(inn.h.okter)) h.okter[v] = Math.max(n, h.okter[v] || 0);
    h.trening = Math.max(h.trening, inn.h.trening); if (inn.h.dag > h.dag) h.dag = inn.h.dag;
    h.kjopt = ryddKjop([...h.kjopt, ...inn.h.kjopt]); Object.assign(h.valgt, inn.h.valgt);
  }

  const API = { OKTER, PER_OKT, LONN, STJERNEKRAV, BONUSKRAV, VERDENER, VERDEN, VARER, UTSTYR, DRAKTER, LOGG, DELER, KRAN, MOTOR, PROVER, GAVER, erUke, sumUke, vare, tom, rens, idag, lag, kode, lesKode, stjerner, bedre, slaaSammen };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_LAGER = API;
})();
