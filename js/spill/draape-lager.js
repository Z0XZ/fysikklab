// Siste dråpe: framgangen gjennom skoleåret. Hva som er åpent, hva krystallene kan brukes til, historien og lagringskoden.
// Ingen tegning og ingen DOM her. Kjøres også i Node av bygg/tester/draape-lager.mjs.
//
// Verdener: Månen er åpen fra start. De andre åpnes i valgfri rekkefølge når eleven har nok stjerner. Oppgavene er fordelt mellom brettene: Økt 1 med
// oppgaver fra oppgavegeneratoren åpner det første brettet, økt 2 det andre og økt 3 løftet i krana, og brettet må være klart før neste økt.
// Bare én økt teller per dag, så spillet varer og øvingen blir spredt ut over tid.
// I testfasen kan eleven ta så mange økter hen vil for å åpne verdener, men treningen går fortsatt bare én gang per dag. Sett TESTFASE til false når spillet publiseres.
// Krystaller: 3 på hvert brett (høyeste antall i én landing teller) og 2 for hver økt. De brukes i hangaren, til utseende og til utstyr (UTSTYR). Bonusbrettene åpnes av
// krystallene som er funnet på brettene, og de blir ikke stengt når krystallene brukes opp.
// Krana: ett løft for hver verden, som åpnes når alle brettene i verdenen er klart. Stjernene fra krana gir ett krystall hver, men teller ikke når
// verdener og bonusbrett åpnes.
// Ukens oppdrag (draape-uke.js): åpnes når det første brettet er klart. Én stjerne gir ett krystall. Resultatet for uke 52 i 2026 har id-en u26-52.
// Sølvring: alle tre stjernene og alle tre krystallene på et brett. De kan tas i hver sin runde.
// Gullring: sølvring og bestått regneprøve (draape-prove.js). Prøven åpnes når brettet er klart, og ligger som et eget brett med id-en ny-<id>.
// Drakter: hele utseendet til skipet. De kan ikke kjøpes, men åpnes av antall gullringer (DRAKTER).
// Læreren kan åpne alt eller noe med en lenke: ?aapne=alt, ?aapne=rommet, ?aapne=krana, ?aapne=uke eller ?aapne=rom1,gruva. Det gjelder til siden lukkes.
(function () {
  "use strict";
  const TESTFASE = true;
  const OKTER = 3, PER_OKT = 3, LONN = 2;
  const STJERNEKRAV = [4, 7, 10, 13, 16];   // stjerner for å åpne den første, andre, tredje … verdenen
  const BONUSKRAV = { ekstra1: 9, ekstra2: 18, ekstra3: 27 };   // krystaller funnet på brettene
  // Malene fra oppgavegeneratoren i hver økt. Endres en mal-id her, må den finnes i js/oppgaver/f1-*.js eller f2-*.js.
  const VERDENER = [
    { id: "maanen", navn: "Månen", om: "Newtons 2. lov og energi", fag: "f1" },
    { id: "gruva", navn: "Gruva", om: "Snordrag", fag: "f1", okter: [["nl1", "nl4", "bev1"], ["nl2", "nl5", "nl8"], ["nl3", "nl6", "nl7"]] },
    { id: "stormen", navn: "Stormplaneten", om: "Luftmotstand", fag: "f1", okter: [["nl4", "bev4", "op1"], ["lu1", "lu2", "fr7"], ["lu1", "ef6", "lu2"]] },
    { id: "rommet", navn: "Romstasjonen", om: "Bevegelsesmengde", fag: "f1", okter: [["im1", "st1", "im2"], ["st2", "st3", "im4"], ["st4", "st5", "st2"]] },
    { id: "magnet", navn: "Magnethula", om: "Elektriske og magnetiske felt", fag: "f2", okter: [["hom1", "hom2", "mk1"], ["hom4", "mk3", "mk5"], ["hom3", "mk4", "mk3"]] },
    { id: "planet", navn: "Rundt planeten", om: "Gravitasjon", fag: "f2", okter: [["gl1", "gl2", "sa1"], ["sa2", "sa3", "ge2"], ["ge3", "ge4", "sa3"]] },
    { id: "ekstra", navn: "Ukjent område", om: "Finn krystaller på brettene" },
  ];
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
      { id: "is", navn: "Isflamme", pris: 8, f: ["150 240 255", "90 210 255", "200 250 255", "255 255 255"] }, { id: "regnbue", navn: "Regnbue", pris: 15, f: null } ] },
    { id: "pilot", navn: "I vinduet", valg: [
      { id: "ingen", navn: "Bare glass", pris: 0 }, { id: "astronaut", navn: "Astronaut", pris: 2 }, { id: "katt", navn: "Katt", pris: 5 }, { id: "and", navn: "Badeand", pris: 5 },
      { id: "vesen", navn: "Romvesen", pris: 7 }, { id: "robot", navn: "Robot", pris: 7 } ] },
    { id: "pynt", navn: "Pynt", valg: [
      { id: "ingen", navn: "Ingen", pris: 0 }, { id: "flagg", navn: "Norsk flagg", pris: 3 }, { id: "stjerne", navn: "Stjerne", pris: 3 }, { id: "lyn", navn: "Lyn", pris: 4 },
      { id: "tenner", navn: "Haitenner", pris: 6 }, { id: "krone", navn: "Krone", pris: 12 } ] },
  ];
  // Utstyr: id er programmet i regnepanelet (se draape.js). Alle brettene kan klares uten, men ikke med alle stjernene. Læreren åpner utstyret
  // sammen med verdenen, og ukens oppdrag har alltid utstyret med, så alle konkurrerer likt.
  const UTSTYR = [
    { id: "skjerm", navn: "Fallskjerm", pris: 8, om: "Trengs for alle stjernene på Stormplaneten." },
    { id: "ladning", navn: "Batteri", pris: 10, om: "Endrer ladningen til skipet. Trengs for alle stjernene i Magnethula og på «Uten motor»." },
  ];
  // Drakter: ringer er antall gullringer som trengs. Tegningene er i draape-drakter.js. Ti brett og ett bonusbrett er Fysikk 1, så 11 kan nås uten Fysikk 2.
  const DRAKTER = [
    { id: "tavla", navn: "Tavla", ringer: 1 }, { id: "frost", navn: "Frost", ringer: 2 }, { id: "lava", navn: "Lava", ringer: 4 }, { id: "krets", navn: "Kretskort", ringer: 6 },
    { id: "nordlys", navn: "Nordlys", ringer: 8 }, { id: "galakse", navn: "Galakse", ringer: 11 }, { id: "supernova", navn: "Supernova", ringer: 14 }, { id: "hull", navn: "Svart hull", ringer: 17 },
  ];
  const vare = (gruppe, id) => (gruppe === "utstyr" ? UTSTYR : gruppe === "drakt" ? DRAKTER : VARER.find((g) => g.id === gruppe)?.valg)?.find((v) => v.id === id);

  // ---------- Historien: én side i loggboka for hver verden der alle brettene er klart ----------
  const LOGG = [
    { id: "start", tittel: "Dag 1", tekst: "En meteoritt slo hull i Nordlys, og nesten alt drivstoffet lakk ut i rommet. Mannskapet er trygt, men skipet kommer ingen vei. Det eneste som kan fly, er det lille landingsfartøyet Dråpen. Det er du som er pilot. På månen under oss ligger et gammelt lager." },
    { id: "maanen", tittel: "Månen", tekst: "Lageret var nesten tomt. Innerst sto en radio som fortsatt virket, og den fanget opp signaler fra fem steder. I Gruva, på Stormplaneten og på Romstasjonen finnes det vi trenger for å få Nordlys til å fly. De to andre signalene er svakere og kommer lenger utefra." },
    { id: "gruva", tittel: "Gruva", tekst: "Plata du hentet, er av titan. Den dekker hullet i Nordlys med god margin. På baksiden har noen risset inn en pil og ordet «hjem». Ingen her om bord har gjort det." },
    { id: "stormen", tittel: "Stormplaneten", tekst: "I dalen, der det er vindstille, sto en værstasjon med en pumpe som passer til tanken vår. Loggen i stasjonen var ført hver dag i elleve år. Siste linje: «Fikk napp på radioen. Drar nå.»" },
    { id: "rommet", tittel: "Romstasjonen", tekst: "Modulene er på plass, og stasjonen har strøm igjen. Som takk fikk vi en ny tank. Den er tom, men den er tett. Stasjonen kjente igjen pila fra plata: Den er merket til et skip som het Sørlys." },
    { id: "hjem", tittel: "Nordlys flyr", tekst: "Plata er sveiset fast, pumpa går, og tanken er på plass. Vi tømte det gamle lageret på månen for det siste drivstoffet, og det holder akkurat til å komme hjem. Nordlys er reddet, og det er din fortjeneste. Men i natt fanget radioen opp noe nytt, svakt og langt ute: tre korte pip og ordet «Sørlys». Skal vi lete etter dem, må motoren tåle mer, og tanken må være full." },
    { id: "magnet", tittel: "Magnethula", tekst: "Dypt i hula lå en spole som holder flammen i motoren på plass uten at noe smelter. Ved siden av sto spor etter et landingsfartøy. Det er like stort som Dråpen." },
    { id: "planet", tittel: "Rundt planeten", tekst: "Stasjonen i den ytre banen hadde drivstoff nok til å fylle tanken. Den så Sørlys for siste gang i samme bane, på vei utover. Banen er enkel å regne ut for den som kan det." },
    { id: "slutt", tittel: "På sporet av Sørlys", tekst: "Motoren tåler å gå for fullt, tanken er full, og vi vet hvilken bane Sørlys fulgte. Vi stemte over det ved frokosten, og alle rakte opp hånda. I kveld svarte radioen for første gang på anropet vårt: «Hører dere. Vi venter.» Mannskapet ser på deg." },
  ];

  // Det Nordlys trenger. Verdenene i Fysikk 1 gir det som må til for å fly (første del av historien), og de i Fysikk 2 det som må til for å lete etter
  // Sørlys (andre del). En elev som bare har Fysikk 1, får altså en hel historie. Hver del er funnet når alle brettene i verdenen er klart.
  const DELER = [["gruva", "Titanplate til hullet i skroget"], ["stormen", "Pumpe til drivstoffet"], ["rommet", "Ny tank"], ["magnet", "Spole til motoren"], ["planet", "Full tank med drivstoff"]];

  // Løftene i krana. Resultatet ligger sammen med brettene i { id: { st, t, brukt, kry } }, så lagringskoden er den samme: brukt er avviket
  // (1 er grensen for en presis levering), og t er 1 delt på det høyeste antallet presise leveringer på rad.
  const KRAN = [
    { id: "kran1", verden: "maanen", navn: "Tungt løft" }, { id: "kran2", verden: "gruva", navn: "Opp på hylla" }, { id: "kran3", verden: "stormen", navn: "Under taket" },
    { id: "kran4", verden: "rommet", navn: "Rivningskula" }, { id: "kran5", verden: "magnet", navn: "Feltsjakta" }, { id: "kran6", verden: "planet", navn: "Over avgrunnen" },
  ].map((k) => ({ ...k, krav: { drivstoff: 1, tid: 0.5 } }));

  // Ukene: kry er antall stjerner den uka, for kravene regnes ikke ut på nytt senere. Resultatet er gass + tid, og lavest er best.
  const erUke = (id) => /^u\d\d-\d\d$/.test(id), sumUke = (g) => (Math.round(100 * g.t) + Math.round(100 * g.brukt)) / 100;

  const tom = () => ({ okter: {}, trening: 0, dag: "", kjopt: [], valgt: {}, okt: null });
  const heltall = (x, maks) => (Number.isInteger(x) && x >= 0 ? Math.min(x, maks) : 0);
  // Retter opp det som er lagret, så resten av spillet kan stole på det
  function rens(h) {
    const ut = tom(); if (!h || typeof h !== "object") return ut;
    for (const v of VERDENER) if (v.okter && h.okter?.[v.id]) ut.okter[v.id] = heltall(h.okter[v.id], OKTER);
    ut.trening = heltall(h.trening, 999); ut.dag = /^\d{4}-\d\d-\d\d$/.test(h.dag) ? h.dag : "";
    if (Array.isArray(h.kjopt)) ut.kjopt = [...new Set(h.kjopt)].filter((k) => typeof k === "string" && vare(...k.split("."))?.pris > 0);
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
    R.brukt = () => h.kjopt.reduce((a, k) => a + (vare(...k.split("."))?.pris || 0), 0);
    R.kranstjerner = () => KRAN.reduce((a, k) => a + (beste[k.id]?.st || []).filter(Boolean).length, 0);
    R.uker = () => Object.keys(beste).filter(erUke).sort().reverse();
    R.ukestjerner = () => R.uker().reduce((a, id) => a + (beste[id].kry || 0), 0);
    R.ukeStengt = () => (alt || aapnet.includes("uke") || beste.ned ? "" : "Klar «Rett ned» først");
    R.saldo = () => Math.max(0, R.funnet() + R.kranstjerner() + R.ukestjerner() + LONN * R.antallOkter() - R.brukt());
    const gjort = (v) => h.okter[v] || 0;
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
      return manglerOkt(b) ? `Ta økt ${gjort(b.verden) + 1} av ${OKTER}` : "";
    };
    const manglerOkt = (b) => !!VERDEN[b.verden].okter && gjort(b.verden) < Math.min(OKTER, i(b.verden).indexOf(b) + 1);
    // Verdenen har en økt eleven kan ta nå eller senere. Har læreren åpnet verdenen, trengs ingen.
    R.harOkt = (v) => !!VERDEN[v]?.okter && gjort(v) < OKTER && !alt && !aapnet.includes(v);
    R.oktGir = (v) => { const b = i(v)[gjort(v)]; return b ? `«${b.navn}»` : "løftet i krana"; };   // det neste økta åpner
    // Utstyr eleven eier eller låner. Drivstoffstjerna på et slikt brett går ikke an å få uten, så den som har den, har brukt utstyret før det kostet noe.
    R.har = (id, b) => alt || !!b?.uke || !!b?.prove || h.kjopt.includes(`utstyr.${id}`) || (b && (aapnet.includes(b.verden) || aapnet.includes(b.id))) || BANER.some((q) => q.program === id && beste[q.id]?.st?.[1]);
    R.solv = (id) => (beste[id]?.st || []).filter(Boolean).length === 3 && beste[id].kry === 3;
    R.prove = (id) => !!beste["ny-" + id];   // regneprøven er bestått
    R.gull = (id) => R.solv(id) && R.prove(id);
    R.gullringer = () => BANER.filter((b) => R.gull(b.id)).length;
    R.kranStengt = (k) => (alt || ["krana", k.id, k.verden].some((x) => aapnet.includes(x)) || beste[k.id] ? "" : !R.verdenKlar(k.verden) ? `Klar alle brettene først: ${VERDEN[k.verden].navn}` : VERDEN[k.verden].okter && gjort(k.verden) < OKTER ? `Ta økt ${gjort(k.verden) + 1} av ${OKTER} først: ${VERDEN[k.verden].navn}` : "");
    // Lasta kom fram. avvik ≤ 1 er en presis levering, og rekke er antall presise leveringer på rad med denne
    R.levert = (id, avvik, rekke) => { const g = beste[id] || { t: 1, brukt: 99, kry: 0 }; g.brukt = Math.min(g.brukt, avvik); g.t = Math.min(g.t, 1 / Math.max(1, rekke)); g.st = stjerner(KRAN[0], g); beste[id] = g; };
    R.oktIdag = (v) => h.dag === idag() && !(v && API.testfase);   // v er verdenen økta gjelder, tom for dagens trening
    R.gjort = () => (API.testfase ? "Dagens trening er gjort" : "Dagens økt er gjort");
    // Hvorfor en økt ikke kan startes nå, eller ""
    R.oktHindring = (v) => {
      if (R.oktIdag(v)) return `${R.gjort()}. Du kan ta en ny i morgen.`;
      if (!v) return "";
      if (gjort(v)) { const q = i(v), b = q[Math.min(gjort(v), q.length) - 1]; return beste[b.id] ? "" : `Klar «${b.navn}» først.`; }
      return R.stjerner() < R.stjernekrav() ? `Du trenger ${R.stjernekrav()} stjerner og har ${R.stjerner()}.` : "";
    };
    // Malene i neste økt: verdenens egne, eller en blanding fra det som er åpnet (trening)
    R.neste = (v, tilf = Math.random) => {
      if (v) return VERDEN[v].okter[Math.min(OKTER - 1, h.okter[v] || 0)].slice();
      const kilde = VERDENER.filter((q) => q.okter && egen(q.id)), alle = [...new Set((kilde.length ? kilde : [VERDEN.gruva]).flatMap((q) => q.okter.slice(0, gjort(q.id) || 1).flat()))], ut = [];
      while (ut.length < PER_OKT) ut.push(...alle.splice(Math.floor(tilf() * alle.length), 1)); return ut;
    };
    R.fullfor = (v) => { if (v) h.okter[v] = Math.min(OKTER, (h.okter[v] || 0) + 1); else h.trening++; if (!v || !API.testfase) h.dag = idag(); h.okt = null; };
    R.eier = (g, id) => (g === "utstyr" ? R.har(id) : g === "drakt" ? R.gullringer() >= (vare(g, id)?.ringer ?? Infinity) : !vare(g, id).pris || h.kjopt.includes(`${g}.${id}`));
    R.kjop = (g, id) => { if (R.eier(g, id)) return true; if (!(vare(g, id).pris <= R.saldo())) return false; h.kjopt.push(`${g}.${id}`); return true; };
    R.utseende = () => ({ ...Object.fromEntries(VARER.map((g) => [g.id, vare(g.id, h.valgt[g.id]) || g.valg[0]])), drakt: R.eier("drakt", h.valgt.drakt) ? vare("drakt", h.valgt.drakt) : null });
    R.flyr = () => VERDENER.every((v) => v.fag !== "f1" || R.verdenKlar(v.id));   // Nordlys er reparert
    R.deler = () => DELER.map(([v, navn]) => ({ verden: v, navn, kapittel: VERDEN[v].fag === "f1" ? 1 : 2, funnet: R.verdenKlar(v), ombord: !!beste[KRAN.find((k) => k.verden === v).id] }));
    R.logg = () => LOGG.filter((l) => l.id === "start" || (l.id === "hjem" ? R.flyr() : l.id === "slutt" ? VERDENER.every((v) => v.id === "ekstra" || R.verdenKlar(v.id)) : R.verdenKlar(l.id)));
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
      const [id, t, brukt, kry] = x.split("."), uke = erUke(id), prove = id.startsWith("ny-") && BANER.some((q) => "ny-" + q.id === id), bane = [...BANER, ...KRAN].find((q) => q.id === id), g = { t: t / 1e4, brukt: brukt / 1e4, kry: Math.min(3, heltall(+kry, 3)) };
      if ((bane || prove || (uke && g.kry)) && g.t > 0 && g.brukt >= 0) beste[id] = { ...g, st: prove ? [true, true, true] : uke ? [true, g.kry > 1, g.kry > 2] : stjerner(bane, g) };
    }
    const okter = par(o); for (const k in okter) okter[k] = +okter[k];
    return { ok: true, beste, h: rens({ okter, trening: +trening, dag, kjopt: kjopt.split(",").filter(Boolean), valgt: par(valgt) }) };
  }
  const stjerner = (bane, g) => [true, g.brukt <= bane.krav.drivstoff + 1e-4, g.t <= bane.krav.tid + 1e-4];
  const bedre = (a, b, uke) => { const n = (x) => x.st.filter(Boolean).length; return !b || n(a) > n(b) || (n(a) === n(b) && (uke ? sumUke(a) < sumUke(b) : a.t < b.t - 1e-4)); };
  // Legger framgangen i koden sammen med den som er her. Det beste fra begge beholdes, så ingenting går tapt.
  function slaaSammen(beste, h, inn) {
    for (const [id, g] of Object.entries(inn.beste)) { const e = beste[id], kry = Math.max(g.kry, e?.kry || 0); if (bedre(g, e, erUke(id))) beste[id] = { ...g, kry }; else e.kry = kry; }
    for (const [v, n] of Object.entries(inn.h.okter)) h.okter[v] = Math.max(n, h.okter[v] || 0);
    h.trening = Math.max(h.trening, inn.h.trening); if (inn.h.dag > h.dag) h.dag = inn.h.dag;
    h.kjopt = [...new Set([...h.kjopt, ...inn.h.kjopt])]; Object.assign(h.valgt, inn.h.valgt);
  }

  const API = { testfase: TESTFASE, OKTER, PER_OKT, LONN, STJERNEKRAV, BONUSKRAV, VERDENER, VERDEN, VARER, UTSTYR, DRAKTER, LOGG, DELER, KRAN, erUke, sumUke, vare, tom, rens, idag, lag, kode, lesKode, stjerner, bedre, slaaSammen };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_LAGER = API;
})();
