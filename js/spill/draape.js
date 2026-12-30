// Siste dråpe (fysikklab.no/spill/siste-draape): spilløkka, menyen, styringen og fysikkpausen.
// Fysikken og banene er i draape-fysikk.js, tegningen i draape-tegning.js, reglene for opplåsing og krystaller i draape-lager.js, kartet og
// rommene i draape-kart.js, krana i draape-krana.js, og hangaren, loggboka og oppgaveøktene i draape-hangar.js. Beste forsøk lagres bare i nettleseren, men kan flyttes med lagringskoden.
DRAAPE_NOKKEL.start((tilgang) => {   // tilgang: det læreren har åpnet (se draape-nokkel.js)
  const D = DRAAPE, { SKIP, BANER } = D, { $, komma, hent, lagre } = Sim;
  const app = $("rs"), el = $("rs-lerret"), T = DRAAPE_TEGNING.lag(el), LAGER = "fl-draape", rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let beste = hent(LAGER, {});   // { baneid: { st: [bool, bool, bool], t, brukt, kry, spor: [t, x, y, vinkel, …] } }
  if (!beste || typeof beste !== "object") beste = {};
  for (const b of [...BANER, ...DRAAPE_LAGER.KRAN]) { const g = beste[b.id]; if (g) g.st = DRAAPE_LAGER.stjerner(b, g); }   // kravene kan ha endret seg siden sist
  let bane = BANER[0], s = D.ny(bane), modus = "meny";   // intro, meny (stjernekartet), skip (rommene i Nordlys), krana, hangar, logg, skole, laer (opplæringen, tida står), klar, kjorer, pause, slutt
  let spokT = 0, spokNr = 0;   // tida i spøkelsets tur da det var der skipet er nå
  let spor = [], logg = null, linjal = null, akk = 0, slutttid = 0, krasjer = 0, bom = 0, bomPaa = "", tegnet = false;
  let plan = [], valgt = 0, kjores = false, fri = 0, styrt = false;   // flyplanen (se under), og hvor lenge skipet har fløyet uten program siden forrige steg
  const trykk = { venstre: false, hoyre: false, gass: false }, slipp = () => { for (const k in trykk) trykk[k] = false; };
  // Det læreren har åpnet: alt, eller id-ene til verdener og brett med komma mellom. Gjelder bare til siden lukkes.
  const aapnet = tilgang.aapne.toLowerCase().split(",").filter((x) => x === "alt" || x === "krana" || ["uke", "motor", "lab", "frie"].includes(x) || DRAAPE_LAGER.KRAN.some((k) => k.id === x) || DRAAPE_LAGER.VERDEN[x]?.okter || BANER.some((b) => b.id === x));
  const H = DRAAPE_HANGAR.lag({ velg: (b) => velg(b), T, BANER, beste, aapnet, tilgang, lagreBeste: () => lagre(LAGER, beste), sett: (m) => sett(m), meny: () => meny(), skip: () => gaa("skip"), intro: () => intro(), film: (n) => film(n), oppgave: (mal, hva) => DE.oppgave(mal, hva), hentet: (n) => DE.hentet(n) }), R = H.regler;
  const DE = DRAAPE_DELING.lag({ R, beste, h: H.h, BANER, KRAN: DRAAPE_LAGER.KRAN, aapnet, idag: () => DRAAPE_LAGER.idag(), sett: (m) => sett(m), ut: (forste) => (forste ? begynn() : meny()) });   // tellingen, og koden til læreren
  const radius = () => Math.hypot(s.x, s.y + D.TYNGDEPUNKT);   // avstanden til sentrum av planeten
  const antall = (st) => (st || []).filter(Boolean).length;
  // Brettene i kapittel 3 og 4 har en mekanisme i tillegg til skipet (draape-verdener.js). mek() er funksjonene til den på dette brettet, eller null. Lyset og kjelken på egne brett (bane.tillegg) virker på samme måte.
  // Den grønne streken på drivstoffmåleren: { maks, vis }, eller null når ingen stjerne gjelder drivstoff. Et eget brett har ikke krav før den som lagde det, har klart det.
  const gasskrav = () => (bane.mek ? D.MEK[bane.mek].gasskrav?.(bane, s) || null : bane.krav.drivstoff < bane.tank ? { maks: bane.krav.drivstoff, vis: true } : null);
  const mek = () => (bane.mek ? D.MEK[bane.mek] : bane.tillegg ? D.TILLEGG : null), egne = () => (bane.tillegg ? s.program?.type === "slipp" : mek()?.sett) && !["skra", "vent", "landing", "fart"].includes(s.program?.type);   // egne: programmet styres av mekanismen, og tastene avbryter det ikke
  const nyttSvar = (type) => (bane.mek ? mek().svar.includes(type) : type === "varm" && D.harTrekk(bane));   // tallene er nye i hvert forsøk, så dette steget må regnes ut på nytt

  // ---------- Lyd (av til den slås på) ----------
  let lyd = null;
  function lagLyd() {
    try {
      const A = new (window.AudioContext || window.webkitAudioContext)(), buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); let q = 0;
      for (let i = 0; i < d.length; i++) { q = 0.93 * q + 0.07 * (Math.random() * 2 - 1); d[i] = q * 3.2; }
      const kilde = A.createBufferSource(), styrke = A.createGain(); kilde.buffer = buf; kilde.loop = true; styrke.gain.value = 0; kilde.connect(styrke).connect(A.destination); kilde.start();
      const tone = (f, nar, lengde, type = "sine", g0 = 0.13) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + nar; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(0.001, t + lengde); o.connect(g).connect(A.destination); o.start(t); o.stop(t + lengde + 0.05); };
      return { A, motor: (paa) => styrke.gain.setTargetAtTime(paa ? 0.4 : 0, A.currentTime, 0.05), plukk: () => { tone(880, 0, 0.25); tone(1319, 0.07, 0.4); },
        landet: (n) => [392, 523, 659, 784].slice(0, n + 1).forEach((f, i) => tone(f, i * 0.13, 0.5, "triangle", 0.18)),
        smell() { const k = A.createBufferSource(), g = A.createGain(); k.buffer = buf; k.playbackRate.value = 0.6; g.gain.setValueAtTime(1, A.currentTime); g.gain.exponentialRampToValueAtTime(0.001, A.currentTime + 1.3); k.connect(g).connect(A.destination); k.start(); k.stop(A.currentTime + 1.4); tone(55, 0, 0.8, "sine", 0.4); } };
    } catch { return null; }
  }
  const medLyd = (f) => { if (lyd && $("rs-lyd").checked) f(lyd); };
  $("rs-lyd").addEventListener("change", () => { if ($("rs-lyd").checked) { lyd = lyd || lagLyd(); lyd?.A.resume(); medLyd((x) => x.plukk()); } else lyd?.motor(false); });

  // ---------- Fullskjerm. Hele siden går i fullskjerm. Uten støtte (iPhone) fyller spillet vinduet. ----------
  const rot = document.documentElement, kanFull = !!(rot.requestFullscreen || rot.webkitRequestFullscreen), erFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const full = () => { if (!erFull() && kanFull) try { Promise.resolve((rot.requestFullscreen || rot.webkitRequestFullscreen).call(rot)).catch(() => {}); } catch { /* fyller vinduet */ } };
  const veksleFull = () => { if (erFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else full(); };
  const visFull = () => { $("rs-full").hidden = !kanFull; $("rs-full").textContent = erFull() ? "Avslutt fullskjerm" : "Fullskjerm"; };
  for (const n of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(n, () => { visFull(); if (!erFull()) pause(); });
  $("rs-full").addEventListener("click", veksleFull); visFull();

  // ---------- Tilstandene ----------
  const fokus = () => el.focus({ preventScroll: true });
  function sett(m) {
    modus = m; app.dataset.modus = m; if (m === "klar" || m === "meny") nytt = false;
    if (m === "kjorer" && bane.fritt) { const g = DRAAPE_FRIE.rens(hent(FRIE, {})); if (!g.paa) lagre(FRIE, { ...g, paa: true }); }
    $("rs-intro").hidden = m !== "intro"; $("rs-meny").hidden = m !== "meny"; $("rs-skip").hidden = m !== "skip"; $("rs-topp").hidden = m !== "meny" && m !== "skip"; $("rs-logg").hidden = m !== "logg"; $("rs-hangar").hidden = m !== "hangar"; $("rs-krana").hidden = m !== "krana"; $("rs-bygg").hidden = m !== "bygg"; $("rs-motor").hidden = m !== "motor"; $("rs-lab").hidden = m !== "lab"; $("rs-motor-vekk").hidden = true; $("rs-bygg-knapp").hidden = !bane.egen || (m !== "klar" && m !== "kjorer"); if (m !== "bygg") el.style.cursor = ""; $("rs-skole").hidden = m !== "skole"; $("rs-deling").hidden = m !== "deling"; $("rs-regn").hidden = m !== "pause"; if (m !== "slutt") $("rs-slutt").hidden = true; $("rs-regn-knapp").hidden = $("rs-kart-knapp").hidden = m !== "klar" && m !== "kjorer"; if (bane.kun && m === "kjorer") $("rs-regn-knapp").hidden = true; $("rs-nytt-knapp").hidden = m !== "kjorer"; $("rs-prove-knapp").hidden = m !== "klar" || !kanProves(); if (!$("rs-prove-knapp").hidden) $("rs-prove-knapp").firstChild.textContent = R.prove(bane.id) ? "Regneprøve ✓ " : "Regneprøve ";
    if (m !== "intro") I.stopp();
    T.forskyv = bredde();
    if (m !== "kjorer") { slipp(); medLyd((x) => x.motor(false)); }
    if (m !== "pause") linjal = null;
    beskjed(m === "klar" && bane.prove ? `${bane.intro}\nTastene er av ${bane.fritt ? "på frie oppdrag" : "i regneprøven"}. Trykk F og regn ut.` : m === "klar" && !LA.steg ? (bane.verden !== "maanen" || bane.uke ? `${bane.intro}\n${bane.kun ? "Tastene er av på dette brettet. Trykk F og regn ut." : utenUtstyr() || TIPS[bane.program]}` : (beste[bane.id] || krasjer >= 2 ? "" : `${bane.intro}\n`) + (matchMedia("(pointer: coarse)").matches ? "Trykk på skjermen for å starte" : krasjer >= 2 ? "↑ gass   ·   Vanskelig? Trykk F og regn ut når motoren må starte" : "↑ gass   ·   ← → roter   ·   F stopper tida, så du kan regne")) : "");
    if (m === "klar" && !bane.prove && !LA.steg && ventende().length && !matchMedia("(pointer: coarse)").matches) beskjed(`${$("rs-beskjed").textContent}\nEnter kjører planen din igjen, og F åpner den.`);
    tegnet = false;
  }
  // Slik bruker man det som bare finnes i fysikkpausen
  const TIPS = { skjerm: "Fallskjerm: Trykk F mens du faller, og skriv inn hvor stor den skal være.", ladning: "Endre ladningen: Trykk F, og skriv inn hvor stor den skal være.", fart: "Få nøyaktig fart: Trykk F, og skriv inn farten.", banefart: "Få nøyaktig banefart: Trykk F, og skriv inn farten.", skra: "Nøyaktig flyging: Trykk F, og skriv inn helling og tid for hvert steg.", landing: "Nøyaktig bremsing: Trykk F, og skriv inn når motoren skal starte.", tid: "Nøyaktig løft: Trykk F, og skriv inn hvor lenge motoren skal gå.", motstand: "Slå på bremsen: Trykk F, og skriv inn hvor stor resistansen skal være.", heis: "Sett inn motstanden: Trykk F, og skriv inn hvor stor resistansen skal være.", plattform: "Sett inn motstanden: Trykk F, og skriv inn hvor stor resistansen skal være.", lys: "Slå på lampa: Trykk F, og skriv inn bølgelengden.", varm: "Smelte isen: Trykk F, og skriv inn hvor lenge motoren skal varme.", vent: "Nøyaktig flyging: Trykk F, og velg hvor lenge skipet skal fly uten motor før du bremser." };
  // Introen: første gang spillet åpnes, og fra loggboka i hangaren
  const I = DRAAPE_INTRO.lag({ T, start: () => (R.stjerner() ? meny() : velg(BANER[0])), ferdig: () => gaa("meny"), full: () => full() });
  const LA = DRAAPE_LAER.lag({ sett: (m) => sett(m), omstart: () => omstart() });   // opplæringen på det første brettet
  function intro() { bane = BANER[0]; T.settBane(bane); nullstill(); lagre("fl-draape-intro", 1); sett("intro"); I.begynn(rolig); }
  // Avslutningen på første del, når Nordlys er reparert. Vises av seg selv neste gang eleven kommer til kartet, og fra loggboka.
  // Det samme gjelder de andre sluttfilmene. sorlys er slutten på Fysikk 2, og fyret og signalet er sluttene på kapittel 3 og 4. Rekkefølgen er den filmene vises i.
  const SLUTTER = { sorlys: ["fl-draape-sorlys", () => R.motte(), "Se sluttfilmen"], hjem: ["fl-draape-hjem", () => R.flyr(), "Se Nordlys fly"], fyret: ["fl-draape-fyret", () => R.fyret(), "Se Fyret bli tent"], signalet: ["fl-draape-signalet", () => R.signal(), "Se svaret"] };
  function film(navn) { nullstill(); lagre(SLUTTER[navn][0], 1); if (navn === "hjem") lagre("fl-draape-sted", "nordlys"); sett("intro"); I.begynn(rolig, navn); }
  const filmTil = (side) => (side === "signal" ? "signalet" : side);   // filmen som hører til en side i loggboka
  const K = DRAAPE_KART.lag({ T, BANER, beste, aapnet, H, sist: () => hent("fl-draape-sted", ""), husk: (v) => lagre("fl-draape-sted", v), gaa: (m) => gaa(m), krana: () => { nullstill(); KR.apne(); }, motor: () => { nullstill(); RO.apneMotor(); }, lab: () => { nullstill(); RO.apneLab(); }, motorPaa: () => hent("fl-draape-motor", 0), bygg: () => bygg(), fritt: () => { full(); fritt(); }, beryktet: () => !!BR.nytt, egne: () => BY.antall(), velg: (b) => { full(); velg(b); } }), KART = ["meny", "skip", "logg", "skole", "deling"];
  const KR = DRAAPE_KRANA.lag({ T, R, beste, regn, rolig, lagreBeste: () => lagre(LAGER, beste), sett: (m) => sett(m), ut: () => gaa("skip"), medLyd });
  const RO = DRAAPE_ROM.lag({ T, R, beste, regn, rolig, lagreBeste: () => lagre(LAGER, beste), lagreH: H.lagre, sett: (m) => sett(m), ut: () => gaa("skip"), vekk: () => { K.vekk(rolig); gaa("skip"); }, skole: () => H.skole(""), deler: () => H.logg("deler"), medLyd, motor: () => hent("fl-draape-motor", 0), settMotor: (n) => lagre("fl-draape-motor", n) });   // motorrommet og laboratoriet
  const BR = DRAAPE_BERYKTET.lag({ R, lagreBeste: () => lagre(LAGER, beste), endret: () => { if (modus === "bygg") BY.oppdatert(); else if (modus === "meny" && BR.nytt) K.visKart(); } });   // tellingen av brettene elevene deler
  const BY = DRAAPE_BYGG.lag({ laast: R.byggStengt, BR, T, el, modus: () => modus, sett: (m) => sett(m), velg: (b) => { full(); velg(b); }, meny: () => gaa("meny") });   // brettbyggeren
  function bygg(id) { LA.avbryt(); nullstill(); BY.apne(id); }
  // Til stjernekartet eller rommene i Nordlys
  function gaa(m) { LA.avbryt(); nullstill(); if (m === "skip") K.visSkip(); else K.visKart(); sett(m); (m === "meny" ? K.finnFram() : $("rs-rom").querySelector("[data-rom=hangar]")).focus({ preventScroll: true, focusVisible: false }); }
  const PANEL = { pause: "rs-regn", hangar: "rs-hangar", krana: "rs-krana", bygg: "rs-bygg", motor: "rs-motor-panel", lab: "rs-lab-panel" };
  const meny = () => { const n = Object.keys(SLUTTER).find((k) => SLUTTER[k][1]() && !hent(SLUTTER[k][0], 0)); if (n) film(n); else gaa("meny"); };
  const bredde = () => (T.b > 700 && PANEL[modus] ? $(PANEL[modus]).offsetWidth : 0);   // plassen panelet tar
  const beskjed = (t) => { $("rs-beskjed").textContent = t; };
  function nullstill() { kjores = false; fri = 0; styrt = false; if (bane.mek) bane.laant = !!bane.utstyr && !R.har(bane.utstyr, bane); D.nyIs(bane); s = D.ny(bane); spor = []; logg = null; akk = 0; T.partikler = []; T.ringer = []; T.rist = 0; spokT = 0; $("rs-graf").innerHTML = ""; }
  function velg(b) { if (b !== bane) { krasjer = 0; fart.tider = []; fart.for_ = 0; if (T.kvalitet < 1) { T.kvalitet = Math.min(1, T.kvalitet / 0.8); T.tilpass(); } } bane = b; K.husk(b); T.settBane(b); nullstill(); $("rs-program").innerHTML = b.typer.map((x) => `<option value="${x}">${PROGRAM[x]}</option>`).join(""); hentPlan(); LA.avbryt(); omstart(); const [x0, x1, y0, y1] = b.felt; T.kam = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, h: (y1 - y0) * 1.15 };
    if (b === BANER[0] && !beste[b.id] && !aapnet.length && LA.trengs()) LA.begynn();
    else if ((NYTT[b.program] || b.mek || ukjent(b)) && !b.prove) { const sett_ = hent("fl-draape-sett", {}) || {}, n = b.uke ? "uke" : b.id; if (!sett_[n] && !beste[b.id]) { sett_[n] = 1; lagre("fl-draape-sett", sett_); nytt = true; pause(); } }   // første gang åpnes panelet av seg selv
  }
  // Isen på Frostmånen: det eleven har målt i laboratoriet, og prøven som mangler for isen w (eller for noe av isen på brettet b)
  const maalt = (is) => R.maalt(D.stoff(bane, is).prove), ukjent = (b) => b.plasser.some((p) => p.is?.stoff && !R.maalt(D.STOFF[p.is.stoff].prove));
  const isNaa = () => { const p = bane.varme ? bane.plasser.filter((q) => q.is && !s.hull.includes(q)) : []; return p.find((q) => Math.abs(q.y - s.y) < 0.1) || p[0]; };
  // Regneprøven til et brett: nye tall hver gang, og skipet styres bare fra regnepanelet, som åpnes med en gang
  const kanProves = () => !bane.uke && !bane.egen && !bane.prove && !!beste[bane.id];
  function prov(id) { velg(DRAAPE_PROVE.bane(id)); pause(); }
  const bareRegning = () => !!(bane.prove || bane.kun);   // tastene er av, og skipet følger bare det som er regnet ut
  // Frie oppdrag: regneprøvene i en annen ramme (draape-frie.js). Oppdraget ligger klart til det er fløyet.
  const FRIE = "fl-draape-frie", IGJEN = $("rs-igjen").firstChild.textContent;
  function fritt() { const g = DRAAPE_FRIE.neste(hent(FRIE, {}), R.frieBrett()); lagre(FRIE, g); velg(DRAAPE_FRIE.bane(g.id, g.fro)); pause(); }
  const igjen = () => (bane.fritt ? fritt() : bane.prove ? prov(bane.prove) : omstart());
  function omstart() { nullstill(); for (const d of $("rs-regn").querySelectorAll("details:not(.rs-kalk)")) d.open = false; for (const q of plan) if (nyttSvar(q.type)) { q.v = ""; if (mek()?.valg) q.phi = ""; } planFraStart(); sett("klar"); fokus(); }
  function kjor() { if (modus === "klar" && LA.steg === "regn") return; if (modus === "klar" && bareRegning() && !s.program) { pause(); return; } if (modus === "klar" || modus === "pause") { sett("kjorer"); fokus(); } }
  function pause() { if (modus === "kjorer" || modus === "klar") { if (modus === "klar" && document.hidden) return; LA.panel(true); const fly = modus === "kjorer"; sett("pause"); if (fly) nesteTomme(); else velgSteg(valgt); } }
  function veksle() { if (modus === "kjorer" || modus === "klar") pause(); else if (modus === "pause") { if (s.t === 0 && !s.program && !(logg && (bareRegning() || s.R || bane.mek))) { LA.panel(false); sett("klar"); } else kjor(); fokus(); } }

  const STILLE = ["kort", "kjelkestopp", "glei", "medisin", "myon", "portsluse"];   // forsøk som ikke lykkes, men der skipet er helt
  const GRUNN = {
    startplass: () => "Skipet kom ned på startplassen igjen uten å nå målet.",
    fart: (n) => `Du traff bakken i <b>${komma(n.vy, 1)} m/s</b>. Grensen er ${SKIP.maksFart} m/s.`, side: (n) => `Du gled <b>${komma(n.vx, 1)} m/s</b> sidelengs. Grensen er ${SKIP.maksSide} m/s.`,
    vinkel: (n) => `Skipet hellet <b>${komma(n.vinkel, 0)}°</b>. Grensen er ${SKIP.maksVinkel}°.`, fjell: () => (bane.planet ? "Du traff planeten." : bane.verden === "rommet" ? "Du traff en asteroide." : "Du traff fjellet."),
    lastfart: (n) => `Lasta traff plata i <b>${komma(n.vy, 1)} m/s</b>. Grensen er ${SKIP.maksFart} m/s.`, lastside: (n) => `Lasta svingte <b>${komma(n.vx, 1)} m/s</b> sidelengs. Grensen er ${SKIP.maksSide} m/s.`, last: () => "Lasta traff fjellet.",
    port: (n) => `Modulen traff stasjonen i <b>${komma(n.vy, 1)} m/s</b>. Grensen er ${SKIP.maksFart} m/s.`, kobling: (n) => `Du traff modulen i <b>${komma(n.vy, 1)} m/s</b>, og koblingen røk. Grensen er ${D.KOBLING} m/s.`, koblingside: () => "Du gled for fort sidelengs da du traff modulen.",
    modul: () => "Du traff utenfor koblingen. Treff den midt på, med nesa først.", modulborte: () => "Modulen drev forbi deg.", korridor: () => `Du forlot området mellom ${bane.korridor[0]} m og ${bane.korridor[1]} m fra sentrum.`, borte: () => "Du forsvant ut i rommet.",
    skinner: () => "Du traff utenfor skinnene. Fly inn midt mellom dem, med nesa først.", dokk: (n) => `Du kom inn i dokken i <b>${komma(n.vy, 1)} m/s</b>. Grensen er ${SKIP.maksFart} m/s.`, strom: (n) => `Sørlys fikk <b>${komma(n.strom / 1000, 1)} kJ</b> og trenger ${bane.skinner.E / 1000} kJ.`,
    portheis: () => "Du fløy inn i porten før den var åpen.", varme: () => "Skjoldet ble brent opp, og skipet tålte ikke varmen.", stup: () => "Kjelken stoppet ikke før stupet.", kjelkestopp: () => `Kjelken stoppet <b>${komma(bane.tillegg.kjelke.flat - s.m.q, 1)} m</b> før hoppkanten.`, kort: () => `Kjelken stoppet <b>${komma(-s.m.feil, 1)} m</b> før merket. Grensen er 8 m.`, glei: () => (bane.mek === "loop" ? "Skipet kom ikke rundt loopen og gled tilbake." : `Kjelken snudde etter <b>${komma(s.m.snur, 1)} m</b> og gled ned igjen.`), nett: (n) => `Kjelken kom opp i <b>${komma(n.vy, 1)} m/s</b> og gikk gjennom nettet. Nettet tåler ${D.BAKKE.kjede} m/s.`,
    golv: (n) => `Golvet og skipet hadde <b>${komma(n.vx, 1)} m/s</b> forskjell i fart. Grensen er ${komma(D.HJUL.ett, 1)} m/s.`, slapp: () => `Skipet slapp skinna ved ${komma(s.m.slapp, 0)}° i loopen.`, dor: () => "Døra var ikke åpen da du kom fram.", dorstrom: () => "Døra var stengt. Det gikk aldri noen strøm i låsen.",
    medisin: () => `Turen tok <b>${komma(s.m.om, 1)} min</b> om bord. Medisinen holder i ${komma(bane.tall.tau, 1)} min.`, myon: () => "Myonet nådde ikke bakken før det gikk i stykker.", portsluse: () => `Sett fra slusa var skipet <b>${komma(bane.tall.L / s.m.g, 0)} m</b> langt. Slusa er ${bane.tall.S} m, så porten traff skipet.`,
  };
  // Hva som mangler for å få gullringen rundt brettet på kartet
  function gullring() {
    const r = kanProves() && !R.prove(bane.id) ? `<button type="button" class="rs-knapp lys" id="rs-til-prove">Ta regneprøven <kbd>N</kbd></button>` : "";
    const g = beste[bane.id], n = 3 - antall(g.st), k = 3 - g.kry; if (R.gull(bane.id)) return `<p class="rs-gull">Gullring! Du har alle stjernene og krystallene, og regneprøven er bestått.</p>`;
    if (R.solv(bane.id)) return `<p>Sølvring! Regneprøven gjør den til gull.</p>${r}`;
    return `<p>Til gullringen mangler du ${[n && `${n} ${n > 1 ? "stjerner" : "stjerne"}`, k && `${k} ${k > 1 ? "krystaller" : "krystall"}`, !R.prove(bane.id) && "regneprøven"].filter(Boolean).join(", ").replace(/, ([^,]*)$/, " og $1")}.</p>${r}`;
  }
  const kravTabell = () => {
    if (bane.mek) return `<div class="rs-krav">${mekRader()}</div>`;
    const v = s.nedslag?.vy, rad = (navn, x, krav, bra) => `<span>${navn}</span><b>${x}</b><span>${bra ? "✓" : "–"} ${krav}</span>`;
    return `<div class="rs-krav">${rad("Drivstoff", `${komma(s.brukt, 2)} s`, `høyst ${komma(bane.krav.drivstoff, 2)} s`, s.brukt <= bane.krav.drivstoff)}${rad("Tid", `${komma(s.t, 2)} s`, `høyst ${komma(bane.krav.tid, 2)} s`, s.t <= bane.krav.tid)}${bane.minst ? rad("Fart", `${komma(v, 2)} m/s`, `minst ${komma(bane.minst, 1)} m/s`, v >= bane.minst - 0.02) : ""}</div>`;
  };
  const mekRader = () => mek().resultat(bane, s).map((r) => `<span>${r.navn}</span><b>${r.verdi}</b><span>${r.ok ? "✓" : "–"} ${r.krav}</span>`).join("");
  // Resultatet av et fritt oppdrag, også når skipet krasjet
  function frittSvar(landet) {
    const ok = landet && DRAAPE_PROVE.bestaar(bane, s), for_ = DRAAPE_FRIE.rens(hent(FRIE, {})).rekke, g = DRAAPE_FRIE.ferdig(hent(FRIE, {}), ok), best = R.frie().best; lagre(FRIE, g);
    if (!ok) return `${landet ? `<h2>Nesten!</h2><p>Skipet kom fram, men ikke presist nok.</p>${kravTabell()}` : ""}<p>${for_ > 1 ? `Rekka stoppet på ${for_}. ` : ""}${landet ? "Se på grafen, og ta et nytt oppdrag." : "Neste oppdrag får nye tall."}</p>`;
    R.frittKlart(g.rekke); lagre(LAGER, beste); const opp = DRAAPE_FRIE.nivaa(g.rekke) > DRAAPE_FRIE.nivaa(for_);
    return `<h2>Riktig regnet!</h2>${kravTabell()}<p class="rs-gull">◆ +1 · ${g.rekke} på rad${g.rekke > best && best ? ". Ny rekord!" : ""}</p><p>${opp ? "Nå blir oppdragene vanskeligere. " : ""}Du har klart ${R.frie().klart} ${R.frie().klart > 1 ? "frie" : "fritt"} oppdrag.</p>`;
  }
  // Resultatet av en regneprøve som ikke krasjet
  function proveSvar(for_) {
    const ok = DRAAPE_PROVE.bestaar(bane, s), id = bane.prove; if (ok) { beste["ny-" + id] = { st: [true, true, true], t: 1, brukt: 1, kry: 0 }; lagre(LAGER, beste); }
    const krav = kravTabell();
    if (!ok) return `<h2>Nesten!</h2><p>Skipet kom fram, men ikke presist nok. Se på grafen, og prøv igjen med nye tall.</p>${krav}`;
    const nye = DRAAPE_LAGER.DRAKTER.filter((d) => d.ringer > for_ && d.ringer <= R.gullringer()), d = nye[nye.length - 1], neste = DRAAPE_LAGER.DRAKTER.find((q) => q.ringer > R.gullringer()), org = beste[id] || { st: [], kry: 0 };
    return `<h2>Riktig regnet!</h2>${krav}${R.gull(id) ? `<p class="rs-gull">Gullring! Du har ${R.gullringer()} av ${BANER.length}.</p>` : `<p>Regneprøven er bestått. Til gullringen mangler du ${[antall(org.st) < 3 && `${3 - antall(org.st)} ★`, org.kry < 3 && `${3 - org.kry} ◆`].filter(Boolean).join(" og ")} på brettet.</p>`}${d ? draktKort(d) : R.gull(id) && neste ? `<p>Neste drakt til Dråpen kommer ved ${neste.ringer} gullringer.</p>` : ""}`;
  }
  const draktKort = (d) => `<div class="rs-ny-logg"><h3>Ny drakt til Dråpen: ${d.navn}</h3><button type="button" class="rs-knapp" id="rs-ta-drakt" data-id="${d.id}">Ta den på</button></div>`;

  const nyDrakt = (for_) => { const d = DRAAPE_LAGER.DRAKTER.filter((q) => q.ringer > for_ && q.ringer <= R.gullringer()).pop(); return d ? draktKort(d) : ""; };
  // Tips etter flere bom på rad. En regneprøve får nye tall hver gang, så der hjelper hintet og grafen mer.
  const bomNokkel = () => (bane.fritt ? "fritt" : bane.id), tipsNaa = () => (bane.prove || bomPaa !== bomNokkel() ? [] : (DRAAPE_TIPS.TIPS[bane.id] || []).slice(0, DRAAPE_TIPS.antall(bom)));
  function tipsKort() {
    if (bom < 2 || bane.uke || bane.egen) return ""; if (bane.prove) return `<p class="rs-tips"><b>Tips:</b> Hintet i regnepanelet er åpnet for deg. Sammenlikn også svaret ditt med grafen under.</p>`;
    const t = tipsNaa(); return t.length ? `<p class="rs-tips"><b>Tips ${t.length} av 3:</b> ${t.at(-1)}${bom >= 6 ? " Du kan også ta et annet brett og komme tilbake senere." : ""}</p>` : "";
  }
  function slutt() {
    const ringer = R.gullringer(), sider = R.logg().map((l) => l.id), landet = s.status === "landet", st = D.stjerner(bane, s), kry = s.krystaller.filter(Boolean).length, g = beste[bane.id], dt = bane.tillegg || 0, tid = s.t - dt, greidd = landet && (!bane.prove || DRAAPE_PROVE.bestaar(bane, s)); let topp = "";
    if (bomPaa !== bomNokkel()) { bomPaa = bomNokkel(); bom = 0; } bom = greidd ? 0 : bom + 1; DE.resultat(bane, greidd);
    spor.push(+s.t.toFixed(3), +s.x.toFixed(2), +s.y.toFixed(2), +s.vinkel.toFixed(1));
    if (landet && bane.fritt) { krasjer = 0; T.jubel(s); topp = frittSvar(true); medLyd((x) => x.landet(DRAAPE_PROVE.bestaar(bane, s) ? 3 : 0)); }
    else if (landet && bane.prove) { krasjer = 0; T.jubel(s); topp = proveSvar(ringer); medLyd((x) => x.landet(DRAAPE_PROVE.bestaar(bane, s) ? 3 : 0)); }
    else if (landet && bane.egen) { krasjer = 0; T.jubel(s); medLyd((x) => x.landet(antall(st))); topp = BY.resultat(bane, s, spor); }
    else if (landet) {
      krasjer = 0; T.jubel(s); medLyd((x) => x.landet(antall(st)));
      // Tallene er nye i hvert forsøk på brettene med en mekanisme. Der lagres hvor stor del av hvert krav som er brukt, så høyst 1 gir stjerna.
      const del = bane.mek && mek().resultat(bane, s).map((r) => Math.min(99, Math.max(0.0001, r.ok ? Math.min(1, r.del) : Math.max(1.001, r.del))));
      if (del) { const flere = !g || antall(st) > antall(g.st) || (antall(st) === antall(g.st) && del[0] + del[1] < g.t + g.brukt); beste[bane.id] = { ...(flere ? { st, brukt: del[0], t: del[1] } : g), kry: Math.max(kry, g?.kry || 0) }; }
      const ny = del ? !!g && antall(st) > antall(g.st) : bane.uke ? DRAAPE_LAGER.bedre({ st, t: s.t, brukt: s.brukt }, g, true) : !g || antall(st) > antall(g.st) || (antall(st) === antall(g.st) && tid < g.t);
      if (del) { /* lagret over */ } else if (ny) beste[bane.id] = { st, t: tid, brukt: s.brukt - dt, kry: bane.uke ? antall(st) : Math.max(kry, g?.kry || 0), spor }; else if (!bane.uke) g.kry = Math.max(kry, g.kry || 0);
      if (bane.uke) for (const id of R.uker()) if (id !== bane.id) delete beste[id].spor;   // bare denne ukas flyging trengs til spøkelset
      lagre(LAGER, beste); const n = bane.uke ? 2 : 1, ok = (x) => (x ? "✓" : "–");
      topp = `<div class="rs-stjerner" role="img" aria-label="${antall(st)} av 3 stjerner">${st.map((x, i) => `<span class="${x ? "paa" : ""}" style="animation-delay:${0.15 + 0.22 * i}s">★</span>`).join("")}</div><h2>${ny && g ? "Ny rekord!" : bane.fram && antall(st) < 3 ? bane.fram : antall(st) === 3 ? (bane.maal === "land" && !bane.mek ? "Perfekt landing!" : "Perfekt!") : { land: "Landet!", lever: "Levert!", koble: "Koblet på!", ring: "Framme!", runde: "Én runde!", strom: "Sørlys har strøm!" }[bane.maal]}</h2>`
        + `<div class="rs-krav">${bane.mek ? mekRader() : `<span>Drivstoff</span><b>${komma(s.brukt, n)} s</b><span>${ok(st[1])} høyst ${komma(bane.krav.drivstoff, n)} s</span><span>Tid</span><b>${komma(s.t, n)} s</b><span>${ok(st[2])} høyst ${komma(bane.krav.tid, n)} s</span>`}${bane.uke ? `<span>Resultat</span><b>${komma(DRAAPE_LAGER.sumUke(s), 2)} s</b><span>${ny ? "gass + tid" : `best: ${komma(DRAAPE_LAGER.sumUke(g), 2)} s`}</span>` : `<span>Krystaller</span><b>${kry} av 3</b><span>${kry === 3 ? "✓ alle" : beste[bane.id].kry > kry ? `best: ${beste[bane.id].kry}` : `– mangler ${3 - kry}`}</span>`}</div>${bane.uke ? "" : gullring() + nyDrakt(ringer)}${bane.uke ? `<p>Lavest resultat er best. Alle har de samme tallene denne uka.</p><button type="button" class="rs-knapp lys" id="rs-del-uke">Kopier resultatet</button>` : ""}` + R.logg().filter((l) => !sider.includes(l.id)).map((l) => `<div class="rs-ny-logg"><h3>Ny side i loggboka: ${l.tittel}</h3><p>${l.tekst}</p>${SLUTTER[filmTil(l.id)] ? `<button type="button" class="rs-knapp" data-film="${filmTil(l.id)}">${SLUTTER[filmTil(l.id)][2]}</button>` : ""}</div>`).join("");
    } else { if (bane.egen) BY.krasj(bane.id); krasjer++; if (!["startplass", ...STILLE].includes(s.grunn)) { T.smell(s); medLyd((x) => x.smell()); } topp = `<h2>${s.grunn === "strom" ? "For lite energi" : ["startplass", "kort", "kjelkestopp"].includes(s.grunn) ? "For kort" : s.grunn === "glei" ? "Tilbake igjen" : ["medisin", "myon"].includes(s.grunn) ? "For sent" : s.grunn === "portsluse" ? "Ikke plass" : "Krasj!"}</h2><p>${GRUNN[s.grunn](s.nedslag || {})}</p>${bane.fritt ? frittSvar(false) : bane.prove ? "<p>Neste forsøk får nye tall.</p>" : ""}`; }
    $("rs-slutt-innhold").innerHTML = topp + (greidd ? "" : tipsKort()); if ($("rs-del-uke")) $("rs-del-uke").onclick = () => { const g = beste[bane.id], t = `Siste dråpe, uke ${bane.uke}: ${[0, 1, 2].map((i) => (g.st[i] ? "★" : "☆")).join("")} ${komma(DRAAPE_LAGER.sumUke(g), 2)} s`; (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => { $("rs-del-uke").textContent = "Kopiert"; }, () => { $("rs-del-uke").textContent = t; }); };
    if ($("rs-til-prove")) $("rs-til-prove").onclick = () => prov(bane.id);
    if ($("rs-til-bygg")) $("rs-til-bygg").onclick = () => bygg(bane.id);
    if ($("rs-ta-drakt")) $("rs-ta-drakt").onclick = (e) => { H.taPaa(e.target.dataset.id); e.target.textContent = "Dråpen har den på"; e.target.disabled = true; };
    for (const b of $("rs-slutt-innhold").querySelectorAll("[data-film]")) b.onclick = () => film(b.dataset.film); $("rs-graf-slutt").innerHTML = graf();
    const n = etter(), tilKart = landet && !n && !bane.uke && !bane.prove && !bane.egen, videre = landet && (!!n || tilKart), maal = tilKart && R.nesteMaal();   // siste brett i en verden: vis veien videre på kartet
    if (maal) $("rs-slutt-innhold").insertAdjacentHTML("beforeend", `<p class="rs-gull">${maal}</p>`);
    $("rs-neste").hidden = !videre; $("rs-neste").firstChild.textContent = tilKart ? "Til kartet " : "Neste brett "; $("rs-til-meny").hidden = tilKart; $("rs-igjen").classList.toggle("lys", videre); $("rs-igjen").firstChild.textContent = bane.fritt ? "Neste oppdrag " : IGJEN;
    slutttid = performance.now(); sett("slutt");
  }

  // ---------- Løkka ----------
  const MED_PROGRAM = ["landing", "tid", "skra", "vent"];
  // Det grafen sammenlikner med formelen: [vannrett akse, loddrett akse]
  function maal(type) {
    const t = s.t - logg.t0; if (type === "ladning" && bane.sone.B) return [s.x, s.y + D.TYNGDEPUNKT];
    return [type === "fart" && bane.skinner ? s.x : t, logg.vannrett ? s.x : type === "motstand" && !bane.skinner.E ? (s.status === "landet" ? s.nedslag.vy : -s.vy) : type === "skjerm" ? (s.status === "landet" ? s.nedslag.vy : -s.vy) : type === "fart" ? s.vx : type === "banefart" ? radius() : D.hoyde(s)];
  }
  let forrige = 0;
  // Klarer ikke maskinen rundt 40 bilder i sekundet, prøves litt lavere oppløsning. Hjelper det ikke, er farten begrenset av noe annet (nettlesere går ofte
  // ned til 30 bilder i sekundet på batteri). Da går oppløsningen opp igjen og blir der. Ellers går den opp ett trinn på hvert nye brett.
  const fart = { tider: [], for_: 0, laast: false };
  function passFarten(ekte) {
    fart.tider.push(ekte); if (fart.tider.length < 90) return; const midt = fart.tider.sort((a, c) => a - c)[45]; fart.tider = [];
    if (fart.for_) { if (midt > fart.for_ * 0.9) { fart.laast = true; T.kvalitet = Math.min(1, T.kvalitet / 0.8); T.tilpass(); } fart.for_ = 0; }
    else if (!fart.laast && midt > 0.026 && T.kvalitet > 0.55) { fart.for_ = midt; T.kvalitet *= 0.8; T.tilpass(); }
  }
  function bilde(naa) {
    requestAnimationFrame(bilde);
    const ekte = forrige ? (naa - forrige) / 1000 : 0, dt = Math.min(ekte, 0.05); forrige = naa;
    if (document.hidden || !T.b) return;
    DE.tikk(ekte, ["klar", "kjorer", "pause", "slutt"].includes(modus) ? bane : null);
    if (modus === "kjorer" && ekte < 0.3) passFarten(ekte);
    if (modus === "kjorer") {
      if (trykk.venstre || trykk.hoyre || trykk.gass) styrt = true;
      if (s.program && !egne() && (trykk.venstre || trykk.hoyre || trykk.gass)) { s.program = null; kjores = false; if (logg) logg.avbrutt = true; }
      if (logg && ["ladning", "motstand", "banefart", "fart"].includes(logg.type) && (trykk.venstre || trykk.hoyre || trykk.gass)) logg.avbrutt = true;
      const for_ = s.krystaller.slice(); akk += dt * (mek()?.tempo?.(bane, s) || 1);   // turen med heisen vises fortere
      while (akk >= D.DT && modus === "kjorer") {
        const steg = s.program; akk -= D.DT; D.steg(bane, s, trykk); if (!steg) fri += D.DT;
        if (!spor.length || s.t - spor[spor.length - 4] >= 1 / 15) spor.push(+s.t.toFixed(3), +s.x.toFixed(2), +s.y.toFixed(2), +s.vinkel.toFixed(1));
        if (logg && !logg.ferdig && !logg.avbrutt) {
          const over = s.status === "landet" || s.status === "krasj";
          if ((s.t - logg.siste >= Math.min(0.8, logg.b.slutt / 24) || over || (!s.program && MED_PROGRAM.includes(logg.type))) && s.t - logg.t0 <= logg.b.slutt + 1e-6) { logg.siste = s.t; logg.punkter.push(maal(logg.type)); }
          // Etter «full gass i t sekunder» følges skipet til det snur
          if (over || (!s.program && (["landing", "skra", "vent"].includes(logg.type) || s.t - logg.t0 >= logg.b.slutt))) { logg.ferdig = true; logg.ende = { ...s }; $("rs-graf").innerHTML = graf(); }
        }
        // I en regneprøve er tastene av. Står skipet på startplassen igjen etter at planen er brukt opp, er forsøket over.
        if (bane.prove && !bane.mek && !steg && s.status === "staar" && s.brukt > 0 && fri > 1.5) { s.status = "krasj"; s.grunn = "startplass"; }
        if (s.status === "landet" || s.status === "krasj") slutt();
        else if (steg && !s.program) {
          const h = kjores ? startNeste() : ""; if (h === true) continue;
          if (steg.type === "varm" && s.status === "staar" && bane.plasser.some((p) => p.is && Math.abs(p.y - s.y) < 0.1)) { akk = 0; kjores = false; pause(); $("rs-leses").textContent = `Isen fikk ${Sim.tall(s.kald / 1e6, 3)} MJ. Det var ikke nok, og rilla frøs igjen. Regn på nytt, og varm lenger.`; }
          else if (h) { akk = 0; pause(); velgSteg(plan.findIndex(venter)); $("rs-leses").textContent = h; }
          else if (AUTO.includes(steg.type) && $("rs-auto").checked) { akk = 0; pause(); }
        }
      }
      s.krystaller.forEach((x, i) => { if (x && !for_[i]) { T.plukk(...bane.krystaller[i]); medLyd((q) => q.plukk()); } });
      if (modus === "kjorer") { medLyd((x) => x.motor(s.gass)); if (s.gass) T.motor(s, dt); else if (s.varmer) T.motor({ ...s, y: s.y + 0.3 }, dt); LA.gass(s); if (s.falt && T.sistFalt !== s.falt) { T.sistFalt = s.falt; T.isfall(s.falt.x, s.falt.y, s.falt.stoff); } }
    }
    const gaatt = (naa - slutttid) / 1000;
    if (modus === "slutt" && $("rs-slutt").hidden && gaatt > (s.status === "krasj" ? 1.1 : 0.7)) $("rs-slutt").hidden = false;
    if (modus !== "pause") T.oppdater(modus === "slutt" && s.status === "krasj" && gaatt < 0.7 && !rolig ? dt * 0.35 : dt);   // sakte film rett etter krasjet
    if (modus === "intro") { I.tegn(dt, s); return; }
    if (KART.includes(modus)) { K.tegn(dt, modus, rolig); return; }
    if (modus === "hangar") { T.forskyv = bredde(); T.hangar(H.brenner()); return; }
    if (modus === "krana") { T.forskyv = bredde(); KR.bilde(dt); return; }
    if (modus === "motor" || modus === "lab") { T.forskyv = 0; RO.tegn(dt); return; }
    if (modus === "bygg") { T.forskyv = bredde(); BY.bilde(rolig); return; }
    if (modus === "slutt") { const e = $("rs-slutt"), vil = e.hidden || T.b <= 900 ? 0 : T.b - e.offsetLeft; T.forskyv += (vil - T.forskyv) * (rolig ? 1 : 1 - Math.exp(-dt * 6)); }   // kortet ligger til høyre, og bildet flytter seg så skipet synes ved siden av
    const ro = kamera(dt);
    if (modus === "pause" && ro && tegnet) return;   // tida står stille, og ingenting har endret seg
    tegn(); hud(); tegnet = ro;
  }
  function kamera(dt) {
    const [x0, x1, y0, y1] = bane.felt, forhold = (T.b - T.forskyv) / T.h, hele = Math.max((y1 - y0) * 1.12, (x1 - x0) / forhold); let m;
    if (modus === "klar" || modus === "pause" || (bane.hele && modus !== "slutt")) { const x = (x0 + x1) / 2, y = (y0 + y1) / 2 + (hele - (y1 - y0)) * 0.12, ut = bane.planet && s.status === "flyr" ? 2.2 * Math.max(Math.abs(s.x - x) / forhold, Math.abs(s.y - y)) : 0; m = { x, y, h: Math.max(hele, ut) }; }   // rundt en planet kan banen gå langt ut, og da zoomer kameraet ut
    else { const h = Math.max(58, Math.min(Math.min(hele, 118), 54 + 0.62 * Math.max(0, s.y))) * (bane.hele ? 1.3 : 1) * (modus === "slutt" ? 0.82 : 1); m = { x: s.x + s.vx * 0.55, y: Math.max(y0 + h / 2, s.y + 4 + s.vy * 0.35), h }; }
    const f = rolig ? 1 : 1 - Math.exp(-dt * (modus === "kjorer" ? 2.6 : 4.5)); let av = 0;
    for (const q of ["x", "y", "h"]) { T.kam[q] += (m[q] - T.kam[q]) * f; av = Math.max(av, Math.abs(m[q] - T.kam[q])); }
    return av < 0.05;
  }
  function vedSpor(p, t) {
    if (!p || p.length < 8 || p.length % 4 || t > p[p.length - 4]) return null;
    let a = 0, b = p.length / 4 - 1; while (b - a > 1) { const m = (a + b) >> 1; if (p[m * 4] <= t) a = m; else b = m; }
    const u = Math.max(0, Math.min(1, (t - p[a * 4]) / (p[b * 4] - p[a * 4] || 1))), g = (i) => p[a * 4 + i] + (p[b * 4 + i] - p[a * 4 + i]) * u; return [g(1), g(2), Math.abs(p[a * 4 + 3] - p[b * 4 + 3]) > 180 ? p[b * 4 + 3] : g(3)];
  }
  // Spøkelset: turen skipet flyr mot, stedet det er nå, og sporet fra de siste to sekundene
  const mot = () => (bane.mek ? null : bane.egen ? BY.spokelse(bane.id) : beste[bane.id]?.spor && { spor: beste[bane.id].spor, navn: "Ditt beste" });
  function spokelse() { if (modus !== "kjorer" || !$("rs-spok").checked) return null; const m = mot(), p = m && vedSpor(m.spor, s.t); return p && { p, navn: m.navn, sti: Array.from({ length: 13 }, (_, i) => vedSpor(m.spor, Math.max(0, s.t - (12 - i) / 6))) }; }
  // Hvor mange sekunder skipet er foran (negativt) eller bak spøkelset: finner når spøkelset var nærmest stedet skipet er nå
  function bak() {
    const m = mot(); if (!m || !$("rs-spok").checked || !(s.t > 0.3)) return null; const siste = m.spor[m.spor.length - 4], fra = Math.max(0, spokT - 0.5); let best = 1e9, t = spokT;
    for (let u = fra; u <= Math.min(siste, fra + 5); u += 0.05) { const p = vedSpor(m.spor, u); if (!p) break; const d = Math.hypot(p[0] - s.x, p[1] - s.y); if (d < best + 0.03) { best = Math.min(d, best); t = u; } }
    spokT = t; return best < 45 ? s.t - t : null;
  }
  DRAAPE_LANDSKAP.vedFoto = () => { tegnet = false; };   // et bilde som kom mens tida sto stille, skal også synes
  function tegn() {
    const pa = modus === "pause", type = $("rs-program").value, v = regn($("rs-verdi").value), phi = regn($("rs-phi").value), heller = pa && !s.program && type === "skra" && Math.abs(phi) <= 180, merker = [];
    if (s.program?.type === "landing") merker.push([s.program.verdi, `Motoren starter i ${komma(s.program.verdi, 1)} m`]); else if (pa && type === "landing" && v > 0 && v < 400) merker.push([v, `Motoren starter i ${komma(v, 1)} m`]);
    const fy = s.last?.festet ? s.last.vy : s.vy, lav = modus === "kjorer" && !bane.kun && !(bane.mek && s.status !== "flyr") && ["land", "lever"].includes(bane.maal) && D.hoyde(s) < 45 && fy < -0.5 && !merker.length;
    const vis = pa && !s.program && mek()?.vis?.(bane, s, type, v);   // kjelken vises der eleven vil slippe den
    T.tegn({ verdi: v, s: vis || (heller ? { ...s, vinkel: phi } : s), pause: pa, rolig, linjal, merker, gass: pa && (s.gass || s.program?.fase === "brenn"), spok: spokelse(),
      lapp: lav ? [`${komma(-fy, 1)} m/s`, -fy <= SKIP.maksFart ? "#7dffb2" : "#ff9b8a"] : null });
  }
  let varslet = false;
  function hud() {
    const skriv = (i, t, trygg) => { const e = $(i); if (e.textContent !== t) e.textContent = t; if (trygg !== undefined) { e.classList.toggle("trygg", trygg); e.classList.toggle("farlig", !trygg); } };
    skriv("rs-hud-bane", bane.navn); skriv("rs-t", `${komma(s.t, 1)} s`); skriv("rs-kry", s.krystaller.map((x) => (x ? "◆" : "◇")).join(""));
    if (modus !== "kjorer") { if (modus === "klar") skriv("rs-foran", ""); } else if (spokNr++ % 8 === 0) { const d = bak(), e = $("rs-foran"); skriv("rs-foran", d === null ? "" : Math.abs(d) < 0.1 ? "likt med spøkelset" : `${komma(Math.abs(d), 1)} s ${d < 0 ? "foran" : "bak"}`); e.classList.toggle("bak", d > 0.1); }
    const ms = (v) => `${komma(Math.abs(v), 1)} m/s`, tre = (a, b, c) => [["retning", "vy", a], ["side", "vx", b], ["hoyde", "h", c]].forEach(([n, v, [navn, verdi, trygg, maks]]) => { skriv("rs-" + n, navn); skriv("rs-" + v, verdi, trygg); if (v !== "h") skriv(`rs-${v}-maks`, maks ? `høyst ${maks}` : ""); }), y = s.y + D.TYNGDEPUNKT;
    const mh = mek()?.hud(bane, s);
    if (mh) tre(...mh); else if (bane.maal === "strom") tre(["Fart", ms(s.vx), s.paa ? s.vx <= SKIP.maksFart : true, SKIP.maksFart], ["Spenning", `${komma(D.spenning(bane, s), 0)} V`, true], ["Energi", `${komma(s.strom / 1000, 0)} av ${bane.skinner.E / 1000} kJ`]);
    else if (bane.maal === "koble") tre(["Mot modulen", ms(s.vx - (s.modul.festet ? 0 : s.modul.vx)), (s.modul.festet ? s.vx <= SKIP.maksFart + 0.01 : s.vx - s.modul.vx <= D.KOBLING), s.modul.festet ? SKIP.maksFart : D.KOBLING], ["På tvers", ms(s.vy), Math.abs(s.vy) <= SKIP.maksSide, SKIP.maksSide], s.modul.festet ? ["Til porten", `${komma(Math.max(0, bane.port - s.modul.x - D.MODUL), 0)} m`] : ["Til modulen", `${komma(Math.max(0, s.modul.x - D.MODUL - s.x - 4), 0)} m`]);
    else if (bane.maal === "ring" || bane.maal === "runde") {
      const m = bane.stasjon ? D.stasjon(bane, s.t) : { ...bane.ring, vx: 0, vy: 0 }, fart = ["Fart", ms(Math.hypot(s.vx, s.vy)), true];
      if (bane.maal === "runde") tre(fart, ["Fra sentrum", `${komma(radius(), 0)} m`, true], ["Runden", `${komma(Math.max(0, (100 * s.runde) / (bane.grader || 360)), 0)} %`]);
      else { const v = Math.hypot(s.vx - m.vx, s.vy - m.vy); tre(bane.stasjon ? ["Fra sentrum", `${komma(radius(), 0)} m`, true] : fart, [bane.stasjon ? "Fart mot stasjonen" : "Fart mot ringen", ms(v), ...(bane.ring?.fart ? [true] : [v <= SKIP.maksFart, SKIP.maksFart])], ["Avstand", `${komma(Math.hypot(s.x - m.x, y - m.y), 0)} m`]); }
    } else { const q = s.last?.festet ? s.last : s; tre([q.vy > 0.05 ? "Opp" : "Ned", ms(q.vy), -q.vy <= SKIP.maksFart, SKIP.maksFart], ["Sidelengs", ms(q.vx), Math.abs(q.vx) <= SKIP.maksSide, SKIP.maksSide], bane.tillegg?.lys ? ["Høyde og skjold", `${komma(D.hoyde(s), 0)} m · ${komma(s.m.T, 0)} °C`] : [q === s ? "Høyde" : "Lasthøyde", `${komma(D.hoyde(s), 0)} m`]); }
    // Én beskjed om gangen, og den viktigste sist
    const fri = modus === "kjorer" && !bane.prove; let sier = bane.mek && modus === "kjorer" ? mek().sier(bane, s) : null;
    if (fri && bane.skinner) sier = (!s.R && s.status === "flyr" && (bane.skinner.E ? !s.paa && s.x > 20 : s.y < bane.skinner.y1 + 45) ? "F: velg resistansen" : s.paa && s.vx < 0.15 && !s.gass ? "Skipet står nesten stille. Gi gass, eller trykk R" : "");
    if (fri && bane.varme) sier = (s.status === "staar" && !s.program ? mangler("varm") || "F: varm opp isen" : "");
    if (fri && bane.last && !bane.last.festet) sier = (!s.last.festet && s.t > 0 && s.status === "staar" && bane.plasser.some((p) => p.mal && s.x > p.x0 && s.x < p.x1) ? "Hent lasta først" : "");
    if (modus === "kjorer" && bane.program === "skjerm") sier = (!s.program && s.status === "flyr" && s.vy < -2 && s.y > 4 && !hindring("skjerm") ? "F: åpne fallskjermen" : "");
    if (bane.tillegg && modus === "kjorer") sier = D.TILLEGG.sier(bane, s) || sier;
    if (fri && s.status !== "landet" && s.status !== "krasj") {
      const [x0, x1, , y1] = bane.felt, ro = s.status === "staar" || Math.hypot(s.vx, s.vy) < 0.5;
      if (s.brukt >= bane.tank - 1e-6) sier = ro ? "Tanken er tom. Trykk R for å prøve igjen" : "Tanken er tom"; else if (!bane.hele && (s.x < x0 - 45 || s.x > x1 + 45 || s.y > y1 + 45)) sier = "Du er på vei ut av brettet. Snu!";
      else if (varslet) sier ??= "";
    }
    if (sier !== null) skriv("rs-beskjed", sier); varslet = !!sier;
    const d = D.igjen(bane, s); skriv("rs-d", `${komma(d, 1)} s`); $("rs-stolpe").style.width = (100 * d) / bane.tank + "%"; const gk = gasskrav(), g = $("rs-grense"); g.hidden = !gk?.vis; if (gk?.vis) { g.style.left = 100 * (1 - gk.maks / bane.tank) + "%"; g.classList.toggle("over", s.brukt > gk.maks + 1e-4); } skriv("rs-gasskrav", !gk ? "uten krav" : gk.vis ? "" : "regn ut kravet"); $("rs-gasskrav").hidden = !!gk?.vis; $("rs-stolpe").closest(".rs-tank").hidden = bane.tank === 1; $("rs-stolpe").closest(".rs-tank").classList.toggle("lav", d < 0.25 * bane.tank);
  }

  // ---------- Fysikkpausen ----------
  // Regner ut et regnestykke: + − · * / : ( ) ^ ² √ sin cos tan asin acos atan (grader). Gir NaN hvis det ikke kan leses.
  function regn(tekst) {
    const t = String(tekst).toLowerCase().replace(/(\d),(\d)/g, "$1.$2").replace(/[·×]/g, "*").replace(/:/g, "/").replace(/−/g, "-").replace(/²/g, "^2").replace(/°/g, "").replace(/√/g, "sqrt").replace(/(sin|cos|tan)(\^-1|⁻¹)/g, "a$1"); let i = 0;
    const F = { sqrt: Math.sqrt, sin: (x) => Math.sin((x * Math.PI) / 180), cos: (x) => Math.cos((x * Math.PI) / 180), tan: (x) => Math.tan((x * Math.PI) / 180), asin: (x) => (Math.asin(x) * 180) / Math.PI, acos: (x) => (Math.acos(x) * 180) / Math.PI, atan: (x) => (Math.atan(x) * 180) / Math.PI };
    const luft = () => { while (t[i] === " ") i++; }, ta = (c) => { luft(); if (t[i] === c) { i++; return true; } return false; };
    const sum = () => { let v = ledd(); for (;;) { if (ta("+")) v += ledd(); else if (ta("-")) v -= ledd(); else return v; } };
    const ledd = () => { let v = fortegn(); for (;;) { if (ta("*")) v *= fortegn(); else if (ta("/")) v /= fortegn(); else { luft(); if (/[(a-z]/.test(t[i] || "")) v *= potens(); else return v; } } };
    const fortegn = () => (ta("-") ? -fortegn() : potens());
    const potens = () => { let v = atom(); while (ta("^")) v = v ** fortegn(); return v; };
    const atom = () => { if (ta("(")) { const v = sum(); if (!ta(")")) throw 0; return v; } luft(); let m = t.slice(i).match(/^\d+(\.\d*)?|^\.\d+/); if (m) { i += m[0].length; return Number(m[0]); } m = t.slice(i).match(/^(sqrt|asin|acos|atan|sin|cos|tan)/); if (!m) throw 0; i += m[0].length; return F[m[0]](atom()); };
    try { const v = sum(); luft(); return i === t.length && isFinite(v) ? v : NaN; } catch { return NaN; }
  }
  const ENHET = { landing: "m", tid: "s", skjerm: "m²", fart: "m/s", ladning: "C", banefart: "m/s", skra: "s", vent: "s", motstand: "Ω", varm: "s", heis: "Ω", plattform: "Ω", slipp: "m", skyv: "m", lys: "nm", beta: "c" };
  const PROGRAM = { landing: "Start motoren i høyden", tid: "Full gass rett opp i", skjerm: "Åpne fallskjerm med areal", fart: "Gi skipet farten mot høyre", ladning: "Sett ladningen til", banefart: "Gi skipet farten rundt planeten", skra: "Full gass med helling", vent: "Fly uten motor i", motstand: "Sett resistansen til", varm: "Varm opp isen i", heis: "Sett inn motstanden", plattform: "Sett inn motstanden", slipp: "Slipp kjelken i avstanden", skyv: "Ha motoren på i", lys: "Lys med bølgelengden", beta: "Fly med farten" };
  const STRAKS = ["ladning", "motstand", "plattform", "lys"], AUTO = ["tid", "skra", "vent", "banefart", "varm", "heis"];   // STRAKS virker med en gang, uten at tida går.   // etter disse kan tida stoppe av seg selv, så neste steg kan regnes ut
  const OM = { landing: "Skipet faller fritt til føttene (eller lasta) er i denne høyden. Da går motoren for fullt til farten er null.", tid: "Skipet står rett, og motoren går for fullt i så mange sekunder.",
    skjerm: "Fallskjermen åpner seg nå. Du kutter den hvis du tar over styringen. Luftmotstanden på selve skipet er ikke regnet med når skjermen er åpen.", fart: "Skipet snur seg, og motoren går til farten er akkurat denne, rett mot høyre.", ladning: "Skipet får denne ladningen. Motoren går ikke, og du kan styre som før.", banefart: "Motoren går til skipet har denne farten på tvers av retningen inn mot planeten, med klokka.",
    motstand: "Kretsen under skipet får denne resistansen. Strømmen går bare når ledningen beveger seg i magnetfeltet. Du kan endre den så ofte du vil.", varm: "Motoren sender varmen ned i isen uten å løfte skipet, og bruker like mye drivstoff som med full gass. Blir ikke hele rilla smeltet, fryser den igjen med en gang.",
    skra: "Skipet heller så mange grader fra loddlinja, og motoren går for fullt så lenge. Mot høyre er positivt og mot venstre negativt: −90° bremser et skip som flyr mot høyre.", vent: "Motoren er av, og skipet flyr videre så lenge. Bruk det til å treffe rett tidspunkt for neste steg.",
    heis: "Kretsen får denne motstanden i serie, og heisen starter med en gang.", plattform: "Kretsen får denne motstanden i serie med heismotoren, og plattforma starter. Tida på skipet står stille til du fortsetter.", slipp: "Kjelken settes så langt oppe i isbakken, målt langs bakken, og slippes uten fart.", skyv: "Motoren går for fullt så langt, målt langs veien skipet følger, og slås så av.",
    lys: "Lampa på skipet får denne bølgelengden. Effekten er den samme uansett bølgelengde.", beta: "Simulatoren gir skipet denne farten med en gang. 1c er lysfarten." };
  const HINT = { landing: "<p>Motoren må ta bort all den mekaniske energien skipet har nå. Arbeidet F · s er lik mgh + ½mv².</p>",
    skra: "<p>Del kreftene i to retninger: ma<sub>x</sub> = F sin φ og ma<sub>y</sub> = F cos φ − mg. Bruk så bevegelseslikningene i hver retning. Skal du bremse, finner du først hvor lang tid det tar å miste farten.</p>", vent: "<p>Uten motor virker bare de andre kreftene. Med bare tyngde følger skipet en kastebane.</p>", tid: "<p>Først er kraftsummen F − mg, og skipet får farten v = at. Så virker bare tyngden, og skipet stiger v²/(2g) til.</p>",
    motstand: "<p>Når ledningen beveger seg i feltet, blir det indusert en spenning ε = vBL. Den gir en strøm I = ε/R, og da virker den magnetiske kraften BIL mot bevegelsen. Når farten er konstant, er den like stor som tyngden mg.</p>", varm: "<p>Isen må først varmes opp til smeltepunktet (0 °C for vann), og det krever cmΔT. Så skal den smelte, og det krever lm. Motoren gir energien Pt.</p>",
    skjerm: "<p>Når farten er konstant, er luftmotstanden like stor som tyngden: ½ρCAv² = mg.</p>", fart: "<p>Bevegelsesmengden er bevart når skipet kobler seg på modulen: m₁v₁ + m₂v₂ = (m₁ + m₂)v. Fart mot venstre er negativ.</p>", banefart: "<p>I en sirkelbane er gravitasjonskraften den eneste kraften: γMm/r² = mv²/r.</p>" };
  const SKINNE = { fart: "<p>Energien er bevart: Det Sørlys får, er forskjellen mellom bevegelsesenergien skipet har når det kommer inn på skinnene, og den det har ved dokken.</p>", motstand: "<p>Bremsekraften er BIL = B²L²v/R, og den blir mindre når farten synker. Newtons 2. lov gir at farten endrer seg med Δv = −(B²L²/(mR)) · vΔt i hvert korte tidsrom. Men vΔt er strekningen skipet flytter seg. Hva gir det for hele strekningen?</p>" };
  const hint = (type) => (bane.mek && bane.hint && nyttSvar(type) ? bane.hint : bane.egen && type === "ladning" && bane.sone.B ? "<p>Den magnetiske kraften qvB står vinkelrett på farten. Flyr skipet vannrett mot høyre, virker den rett oppover. Skipet flyr rett fram når den er like stor som tyngden mg.</p>" : bane.skinner?.E && SKINNE[type] ? SKINNE[type] : bane.hint && type === bane.program ? bane.hint : type === "ladning" ? (bane.sone.E ? "<p>Skipet flyr rett fram når den elektriske kraften qE er like stor som tyngden mg.</p>" : "<p>Den magnetiske kraften qvB står vinkelrett på farten og gir sirkelbevegelse: qvB = mv²/r.</p>") : type === "banefart" && motStasjon() ? `<p>Energien er bevart, og vr er like stor nærmest og lengst unna planeten. Sett opp begge likningene for r₁ = der du er, og r₂ = ${bane.stasjon.r} m.</p>` : HINT[type]) + (s.last?.festet && type === "landing" ? "<p>Husk at motoren skyver på både skipet og lasta.</p>" : "");
  const motStasjon = () => !!bane.stasjon && Math.abs(radius() - bane.stasjon.r) > 30;
  // Utstyret som må kjøpes i hangaren, og det som står i panelet på brett der det trengs
  const mangler = (type) => { const m = bane.utstyr && DRAAPE_LAGER.vare("utstyr", bane.utstyr), u = DRAAPE_LAGER.vare("utstyr", type) || (m?.maa.includes(bane.id) && m); return u && !R.har(u.id, bane) ? `Skipet har ikke ${u.navn.toLowerCase()} ennå. Prisen i hangaren er ${u.pris} krystaller${R.prover() < u.prover ? ` og ${u.prover} ${u.prover > 1 ? "beståtte regneprøver" : "bestått regneprøve"}` : ""}.` : ""; };
  // Det som står når brettet starter uten utstyret
  const utenUtstyr = () => { const u = R.manglerUtstyr(bane)[0]; return u ? `${mangler(u.id)} ${u.maa?.includes(bane.id) ? "Uten kan du ikke klare brettet." : "Uten går det an å komme fram, men ikke å få alle stjernene."}` : ""; };
  let nytt = false;   // panelet åpnet seg selv
  const NYTT = { skjerm: "Fallskjermen styrer du herfra. Åpne den mens skipet faller.", ladning: "Her endrer du ladningen til skipet, så ofte du vil. Den måles i coulomb (C).", motstand: "Her velger du resistansen i kretsen under skipet. Uten den går det ingen strøm, og da bremser ikke magnetfeltet.", varm: "Skipet står på isen. Her bestemmer du hvor lenge motoren skal varme den.",
    heis: "Heisen har batteriet og motoren, men mangler en motstand. Her setter du den inn. Tallene er nye i hvert forsøk.", plattform: "Plattforma starter når du setter inn motstanden. Regn ut landingen først. Batteriet er nytt i hvert forsøk.", slipp: "Kjelken følger bakken. Du bestemmer bare hvor den slippes. Is og grus er ny i hvert forsøk.", skyv: "Skipet følger veien av seg selv. Du bestemmer hvor langt motoren er på. Tallene er nye i hvert forsøk.",
    lys: "Lampa på skipet lyser på metallplata over døra. Du velger bølgelengden. Tallene er nye i hvert forsøk.", beta: "Du er i simulatoren om bord på Nordlys, og her er farten nær lysfarten. Tallene er nye i hvert forsøk." };
  const MEKNYTT = { skjold: "Skjoldet blir varmere hele tida i lyset. Stjerna er ny i hvert forsøk.", hjul: "Skipet står stille, og ringen går rundt. Den er ny i hvert forsøk." }, nyttTekst = (type) => (bane.tillegg && type === "slipp" ? "Skipet står på en kjelke. Du bestemmer hvor langt oppe i isbakken den slippes, og fra hoppkanten flyr du som vanlig." : NYTT[type]) || MEKNYTT[bane.mek];
  const utlaan = () => (bane.laant ? { kobling: "Du låner en motstand som ikke kan endres.", skjold: "Du låner et tynnere skjold.", uv: "Du låner ei lampe med tre bølgelengder." }[bane.utstyr] || "" : "");
  function hindring(type, verdi, verdi2 = 90) {
    if (mangler(type)) return mangler(type);
    if (type === "motstand") return "";
    const mh = mek()?.hindring?.(bane, s, type, verdi); if (typeof mh === "string") return mh;
    if (type === "varm") return s.status === "staar" && bane.plasser.some((p) => p.is && Math.abs(p.y - s.y) < 0.1) ? "" : kjores ? "" : "Skipet må stå på isen.";
    if (type !== "tid" && type !== "skra" && s.status === "staar") return "Skipet står på bakken. Ta av først.";
    if (type === "fart" && s.paa) return "Skipet er på skinnene. Bruk gassen, eller fly uten motor."; if (type === "skra" && s.paa && Math.abs(Math.abs(verdi2) - 90) > 0.5) return "Skipet er på skinnene, så hellingen må være 90° eller −90°.";
    if (type !== "vent" && s.modul?.festet) return "Skipet er koblet til modulen.";
    if (type === "ladning" && bane.sone.E && !D.iSone(bane, s.x)) return "Skipet er utenfor feltet.";
    if (type === "ladning" && bane.sone.B && !bane.egen && (s.vx < 1 || s.x > bane.sone.x0)) return "Sett ladningen før skipet er inne i magnetfeltet, mens det flyr mot høyre.";
    if (type === "skjerm") return s.vy > -0.5 ? "Skipet må falle når fallskjermen åpnes." : D.vind(bane, s.y) ? `Her blåser det for mye. Vent til skipet er ${bane.egen ? "lavere" : "nede i dalen"}.` : "";
    if (type === "landing" && s.last?.festet && Math.abs(s.last.vx - s.vx) > 0.3) return "Lasta svinger for mye. Vent til den henger rolig.";
    if (type === "landing" && s.vy > 0.01 && verdi >= D.hoyde(s)) return `Skipet er på vei opp og har ikke nådd ${komma(verdi, 1)} m ennå. Fly uten motor til det er høyere, eller velg en lavere høyde.`;
    if (type === "landing" && D.hoyde(s) <= 0) return "Skipet er lavere enn landingsplassen.";
    return "";
  }
  let hintet = "";   // hintet åpnes av seg selv én gang etter hver bom
  function visPanel() {
    const type = $("rs-program").value, mal = bane.plasser.find((p) => p.mal);
    $("rs-sporsmal").textContent = s.t === 0 || (bane.mek && nyttSvar(type)) || (["skjerm", "ladning", "fart"].includes(type) && !hindring(type)) ? bane.sporsmal : "Hva må motoren gjøre nå? Dra på bildet for å måle avstander.";
    const y = s.y + D.TYNGDEPUNKT, n = s.t > 0 ? 2 : 1, loddrett = `${komma(Math.abs(s.vy), n)} m/s${Math.abs(s.vy) < 0.05 ? "" : s.vy < 0 ? " ned" : " opp"}`, mr = mek()?.rader(bane, s) || null, bareMek = mr && !mr.vanlig, rad = bareMek ? [...(mr.rader || mr)] : [...(mr?.rader || []), [s.last?.festet ? "Masse med last, m" : "Masse, m", `${D.masse(s)} kg`], ["Skyvekraft, F", `${SKIP.F} N`]]; if (mr?.vanlig) rad.splice(-2, 2, ["Masse og skyvekraft", `${D.masse(s)} kg og ${SKIP.F} N`]);
    if (bane.g && !bareMek) rad.push(["Tyngdeakselerasjon, g", `${komma(bane.g, 2)} m/s²`]);
    if (bane.last) rad.push(s.last.festet ? ["Snordrag nå, S", `${Sim.tall(D.snordrag(bane, s, s.gass), 3)} N`] : ["Massen til lasta", `${s.last.m} kg`]);
    if (bane.luft) rad.push(["Tetthet til lufta, ρ", `${komma(bane.luft, 1)} kg/m³`], ["Formfaktor for skjermen, C", komma(D.LUFT.skjerm, 1)], ["C · A for skipet", `${D.LUFT.skip} m²`]);
    if (bane.vind) rad.push(["Vind her", `${komma(Math.abs(D.vind(bane, y)), 0)} m/s`]);
    if (bane.modul) rad.push(["Massen til modulen, m₂", `${s.modul.m} kg`], ["Farten til modulen, v₂", `${komma(s.modul.vx, 1)} m/s`]);
    if (bane.sone) rad.push(["Ladning nå, q", `${Sim.tall(s.q, 3)} C`], bane.sone.E ? ["Elektrisk feltstyrke, E", `${bane.sone.E} N/C`] : ["Magnetisk flukstetthet, B", `${bane.sone.B} T`]);
    if (bane.skinner) { const q = bane.skinner; rad.push(["Magnetisk flukstetthet, B", `${komma(q.B, 1)} T`], ["Avstand mellom skinnene, L", `${q.L} m`], ["Resistans nå, R", s.R ? `${Sim.tall(s.R, 3)} Ω` : "ingen strøm"]);
      if (q.E) rad.push(["Fart, v", `${komma(Math.abs(s.vx), n)} m/s`], [s.paa ? "Til dokken" : "Lengden på skinnene, s", `${komma(q.x1 - (s.paa ? s.x : q.x0), n)} m`], ["Energien Sørlys trenger", `${q.E / 1000} kJ`]); else if (s.y > q.y1 && s.t === 0) rad.push(["Høyden til feltet", `${q.y1} m`]); else rad.push(["Spenning nå, ε", `${komma(D.spenning(bane, s), 0)} V`]); }
    if (bane.varme) { const w = isNaa(), q = w && D.stoff(bane, w.is), u = q?.prove && (maalt(w.is) || {}), egen = (x, n, e) => (x === undefined ? '<b class="rs-ukjent">ukjent</b>' : `${komma(x, n)} ${e} <small>målt</small>`); if (w) rad.push(...(w.is.m ? [[u ? `Massen til den ${{ so2: "gule", ch4: "blå" }[w.is.stoff]} isen, m` : "Isen i rilla, m", `${w.is.m} kg`]] : [["Volumet av isen i rilla, V", `${komma(w.is.V, 2)} m³`], ["Tettheten til is, ρ", `${w.is.rho} kg/m³`]]), ["Temperaturen i isen", `${komma(w.is.T, 0)} °C`], [u ? "Varmekapasiteten, c" : "Varmekapasiteten til is, c", `${Sim.tall(q.c, 2)} J/(kg·K)`], ...(u ? [["Smeltepunktet", egen(u.Ts, 1, "°C")], ["Smeltevarmen, l", egen(u.l, 0, "kJ/kg")]] : [["Smeltevarmen, l", "334 kJ/kg"]]), ["Effekten til motoren, P", `${bane.varme.P / 1e6} MW`]); }
    if (bane.planet) rad.push(["Massen til planeten, M", "3,00 · 10¹⁴ kg"], ["Gravitasjonskonstanten, γ", "6,67 · 10⁻¹¹ Nm²/kg²"], ["Avstand til sentrum, r", `${komma(radius(), n)} m`], ["Fart, v", `${komma(Math.hypot(s.vx, s.vy), n)} m/s`]);
    else if (!bane.skinner?.E && !bareMek) {
      if (bane.g) rad.push([s.last?.festet ? "Lastas høyde over plata, h" : "Høyde over plassen, h", `${komma(D.hoyde(s), n)} m`]);
      const sidelengs = (v) => !(bane.prove || bane.varme || bane.mek) || Math.abs(v) > 0.05; // i regneprøvene og på isen sløyfes nullene, så panelet får plass
      if (!bane.varme || Math.abs(s.vy) > 0.05) rad.push(["Fart loddrett", loddrett]);
      if (sidelengs(s.vx)) rad.push(["Fart vannrett", `${komma(Math.abs(s.vx), n)} m/s`]);
      if (mal && sidelengs((mal.x0 + mal.x1) / 2 - s.x)) rad.push(["Vannrett til plassen", `${komma(Math.abs((mal.x0 + mal.x1) / 2 - s.x), n)} m`]);
    }
    $("rs-verdier").innerHTML = rad.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("");
    const uten = mangler(type); nytt = nytt && !!nyttTekst(type) && s.t === 0; const laan = s.t === 0 && !uten ? utlaan() : ""; $("rs-nytt").hidden = !uten && !nytt && !laan; $("rs-om-program").hidden = !!uten || nytt || !!laan; $("rs-nytt").innerHTML = uten ? `<p>${uten} Du har ${R.saldo()} krystaller.</p><button type="button" class="rs-knapp" id="rs-kjop-utstyr">Til hangaren</button>` : !nytt && laan ? `<p>${laan} Eget utstyr får du i hangaren.</p>` : rad.length > 11 ? `<p>${(nyttTekst(type) || "").replace(/ [^.]* nytt? i hvert forsøk\.$/, "")} ${utlaan()}</p>` : `<p>${nyttTekst(type) || ""} ${utlaan()} Du kommer hit igjen med <kbd>F</kbd>.</p>`;
    if (bane.prove && s.t === 0) { $("rs-nytt").hidden = false; $("rs-nytt").innerHTML = `<p>${bane.intro}</p>${bane.mek ? "" : `<p class="rs-dempet">Krav: høyst ${komma(bane.krav.drivstoff, 1)} s gass og ${komma(bane.krav.tid, 1)} s.</p>`}`; $("rs-om-program").hidden = true; }
    // Stoffet i isen må undersøkes før det går an å regne
    $("rs-verdier").parentElement.classList.toggle("tett", !!isNaa()?.is.stoff || rad.length > (bane.mek ? 8 : 9));
    { const vg = mek()?.valg && type === "beta" ? mek().valg : null, fast = bane.laant && type === bane.program && mek().fast?.(bane), e = $("rs-verdi"); $("rs-valg-felt").hidden = !vg; if (vg) { $("rs-valg-navn").textContent = vg.navn; $("rs-valg").innerHTML = `<option value="">Velg</option>` + vg.ut.map((x, i) => `<option value="${i}">${x}</option>`).join(""); $("rs-valg").value = plan[valgt].phi; } e.readOnly = !!fast; if (fast && s.t === 0 && !plan[valgt].v) { e.value = plan[valgt].v = komma(fast, 1); lesVerdi(); } } const w = uten ? undefined : isNaa(); if (w?.is.stoff && !maalt(w.is)) {
      $("rs-nytt").hidden = false; $("rs-nytt").innerHTML = `<p>Undersøk en prøve av ${{ so2: "den gule", ch4: "den blå" }[w.is.stoff]} isen i laboratoriet først.</p><button type="button" class="rs-knapp" id="rs-til-prove-lab">Til laboratoriet</button>`; $("rs-om-program").hidden = true; $("rs-sporsmal").textContent = "";
      $("rs-til-prove-lab").onclick = () => { const id = D.stoff(bane, w.is).prove; nullstill(); RO.apneLab(); if (!R.romStengt(DRAAPE_LAGER.PROVER.find((q) => q.id === id))) RO.velgProve(id); };
    }
    if (uten) $("rs-kjop-utstyr").onclick = () => { nullstill(); H.hangar(); };
    visPlan(); $("rs-phi-felt").hidden = type !== "skra"; if (bane.prove) $("rs-auto").checked = true; $("rs-auto").parentElement.hidden = !(AUTO.includes(type) || ventende().some((q) => AUTO.includes(q.type))) || !!bane.prove; $("rs-enhet").textContent = ENHET[type]; $("rs-om-program").textContent = OM[type]; $("rs-hint").innerHTML = tipsNaa().map((t, i) => `<p><b>Tips ${i + 1}:</b> ${t}</p>`).join("") + hint(type); if (bom >= 2 && bomPaa === bomNokkel() && s.t === 0 && hintet !== bomPaa + bom) { hintet = bomPaa + bom; $("rs-hint").parentElement.open = true; } tegnet = false;
  }
  const MAKS = { landing: 1000, tid: 60, skra: 60, vent: 60, skjerm: 3000, fart: 60, ladning: 60, banefart: 60, motstand: 1000, varm: 60, heis: 1000, plattform: 1000, slipp: 100, skyv: 100, lys: 3000, beta: 1000 };
  const maks = (type) => (type === "ladning" && bane.maksQ) || (type === "slipp" && bane.tillegg && 400) || MAKS[type];
  // Leser ett steg i planen: { ok, t (det som står under feltet), v, phi }
  function lesSteg({ type, v: tekst, phi: helling }) {
    tekst = tekst.trim(); const v = regn(tekst), phi = type === "skra" ? regn(helling) : 0; let t = "", ok = false;
    if (!tekst) t = ""; else if (isNaN(v)) t = "Skriv et tall eller et regnestykke, for eksempel 12,5 eller 900/72."; else if (type === "skra" && !(Math.abs(phi) <= 180)) t = "Skriv også inn hellingen, fra −180° til 180°."; else if (!(v > 0)) t = "Verdien må være større enn 0."; else if (type === "beta" && v >= 1) t = "Ingenting med masse kan gå så fort som lyset. Farten må være mindre enn 1c."; else if (v > maks(type)) t = type === "ladning" && bane.maksQ ? `Batteriet gir høyst ${bane.maksQ} C.` : `Så stor verdi går ikke. Prøv under ${MAKS[type]} ${ENHET[type]}.`;
    else { ok = true; if (!/^[\d.,]+$/.test(tekst)) t = `= ${Sim.tall(v, type === "beta" ? 7 : 4)} ${ENHET[type]}`; if (type === "beta" && mek()?.valg) { if (helling === "") { ok = false; t = "Svar også på hvilken port som lukkes først."; } else return { ok, t, v, phi: +helling }; } }
    return { ok, t, v, phi };
  }
  const lesVerdi = () => { const q = lesSteg(plan[valgt]); $("rs-leses").textContent = q.t; tegnet = false; return q.ok; };

  // ---------- Flyplanen ----------
  // Stegene kjøres etter hverandre uten at tida stopper. { type, v, phi } er teksten eleven skrev, og gjort er satt når steget har startet i denne flygingen.
  // Skjemaet viser alltid steget valgt. Planen blir liggende når skipet starter på nytt, så eleven kan endre ett tall og prøve igjen.
  const PLANER = "fl-draape-planer", MAKS_STEG = 15, nyttSteg = (type, v = "", phi = "") => ({ type, v, phi, gjort: false, fri: null }), venter = (q) => !q.gjort && !!q.v.trim(), ventende = () => plan.filter(venter);
  function hentPlan() { const g = !bane.prove && (hent(PLANER, {}) || {})[bane.id]; plan = (Array.isArray(g) ? g : []).filter((q) => Array.isArray(q) && bane.typer.includes(q[0])).map((q) => nyttSteg(q[0], String(q[1] ?? ""), String(q[2] ?? ""))); if (!plan.length) plan = [nyttSteg(bane.program)]; velgSteg(0); }
  function lagrePlan() { if (bane.prove) return; const g = hent(PLANER, {}) || {}, alle = plan.filter(iPlanen).map((q) => [q.type, q.v.slice(0, 80), q.phi.slice(0, 80)]); for (const id in g) if (bane.uke && id !== bane.id && /^u\d/.test(id)) delete g[id]; if (alle.length) g[bane.id] = alle; else delete g[bane.id]; lagre(PLANER, g); }
  const iPlanen = (q) => !!q.v.trim() || (plan.length > 1 && nyttSvar(q.type));   // varmesteget står tomt når isen er ny
  function planFraStart() { const q = plan[valgt], fulle = plan.filter(iPlanen); if (fulle.length) plan = fulle; for (const x of plan) x.gjort = false; velgSteg(Math.max(0, plan.indexOf(q))); }
  function velgSteg(i) { valgt = Math.max(0, Math.min(plan.length - 1, i)); const q = plan[valgt]; $("rs-program").value = q.type; $("rs-verdi").value = q.v; $("rs-phi").value = q.phi; lesVerdi(); if (modus === "pause") visPanel(); else visPlan(); }
  // Når tida stopper underveis: neste steg som venter, eller et tomt steg til slutt
  function nesteTomme() { let i = plan.findIndex((q) => !q.gjort); if (i < 0) { plan.push(nyttSteg(plan[plan.length - 1].type)); i = plan.length - 1; } velgSteg(i); }
  function leggTil() { if (plan.length >= MAKS_STEG) return; const i = Math.max(valgt, plan.findLastIndex((q) => q.gjort)) + 1; plan.splice(i, 0, nyttSteg(plan[valgt].type)); velgSteg(i); $("rs-program").focus(); }
  function visPlan() {
    const flere = plan.length > 1, n = ventende().length, type = plan[valgt].type, steg = (q) => { const { v, phi, ok } = lesSteg(q), tall = (x) => DRAAPE_KALK.tekst(x, 4); return `${q.type === "skra" ? "Full gass" : PROGRAM[q.type]} <b>${!ok ? "…" : `${q.type === "skra" ? `${tall(phi)}° i ` : ""}${tall(v)} ${ENHET[q.type]}`}</b>`; };
    $("rs-plan-boks").hidden = !flere; $("rs-hva").textContent = flere ? `Steg ${valgt + 1}: Hva skal skipet gjøre?` : "Hva skal skipet gjøre?"; $("rs-legg-til").hidden = bane.typer.length < 2; $("rs-legg-til").disabled = plan.length >= MAKS_STEG;
    $("rs-kjor").textContent = n > 1 ? "Kjør planen" : { heis: "Start heisen", plattform: "Start plattforma", slipp: "Slipp kjelken", lys: "Slå på lampa", beta: "Start simulatoren", skjerm: "Åpne fallskjermen", ladning: "Sett ladningen", motstand: "Sett resistansen", varm: "Varm opp isen" }[type] || "Kjør programmet";
    $("rs-plan").innerHTML = flere ? plan.map((q, i) => `<li class="${q.gjort ? "gjort" : ""}"><button type="button" data-steg="${i}" aria-pressed="${i === valgt}"><span>${q.gjort ? '<span aria-label="kjørt">✓</span>' : i + 1}</span> ${steg(q)}</button><button type="button" data-fjern="${i}" aria-label="Fjern steg ${i + 1}">×</button></li>`).join("") : "";
    const hull = plan.findIndex((q) => q.fri); $("rs-plan-hull").hidden = !flere || hull < 0; if (hull >= 0) $("rs-plan-hull").textContent = `Før steg ${hull + 1} fløy skipet ${komma(plan[hull].fri.t, 1)} s ${plan[hull].fri.styrt ? "med tastene" : "uten motor"}. Det er ikke med i planen.`;
  }
  // Starter neste steg som venter. Gir true når det kjører, "" når planen er ferdig, og en melding når steget ikke går an.
  function startNeste() {
    for (;;) {
      const i = plan.findIndex(venter); if (i < 0) { kjores = false; return ""; }
      const q = plan[i], { v: verdi, phi } = lesSteg(q), { type } = q, h = hindring(type, verdi, phi); if (h) { kjores = false; return plan.length > 1 ? `Steg ${i + 1}: ${h}` : h; }
      q.gjort = true; q.fri = s.t > 0 && fri > 0.02 ? { t: fri, styrt } : null; fri = 0; styrt = false; valgt = i;
      if (!(type === "vent" && STRAKS.includes(logg?.type) && !logg.ferdig)) logg = { type, verdi, t0: s.t, siste: s.t, b: D.beregn(bane, s, type, verdi, phi), x0: s.x, vannrett: type === "skra" && Math.abs(Math.sin((phi * Math.PI) / 180)) > 0.7 };
      if (!logg.punkter) logg.punkter = [maal(type)];
      $("rs-graf").innerHTML = ""; D.sett(s, type, verdi, bane, phi); if (!STRAKS.includes(type)) return true;
    }
  }
  function kjorPlan() {
    if (!ventende().length) { if (plan[valgt].v.trim()) plan[valgt].gjort = false; else { $("rs-leses").textContent = hindring(plan[valgt].type) || "Skriv inn det du har regnet ut."; $("rs-verdi").focus(); return; } }
    const feil = plan.findIndex((q) => venter(q) && !lesSteg(q).ok); if (feil >= 0) { if (modus === "klar") pause(); velgSteg(feil); $(plan[feil].type === "skra" && !isNaN(regn(plan[feil].v)) && isNaN(regn(plan[feil].phi)) ? "rs-phi" : "rs-verdi").focus(); return; }
    const q = plan[plan.findIndex(venter)], h = hindring(q.type, lesSteg(q).v); if (h) { if (modus === "klar") pause(); velgSteg(plan.indexOf(q)); $("rs-leses").textContent = h; return; }
    plan = plan.filter((x) => x.gjort || x.v.trim()); lagrePlan(); if (LA.steg) LA.ferdig();
    kjores = true; const svar = startNeste(); if (svar === true) { kjor(); return; }
    if (modus === "klar") pause(); if (svar) { velgSteg(plan.findIndex(venter)); $("rs-leses").textContent = svar; return; }
    nesteTomme(); $("rs-leses").textContent = bane.mek ? `${mek().svarTekst(bane, s)} Fly videre, eller velg neste steg.` : `${s.R ? `Resistansen er ${Sim.tall(s.R, 3)} Ω` : `Ladningen er ${Sim.tall(s.q, 3)} C`}. Fly videre, eller velg neste steg.`; $("rs-fortsett").focus();   // tida står fortsatt stille
  }
  const endret = () => { const q = plan[valgt]; Object.assign(q, { type: $("rs-program").value, v: $("rs-verdi").value, phi: $("rs-phi").value, gjort: false }); lesVerdi(); };
  $("rs-program").addEventListener("change", () => { endret(); visPanel(); });
  for (const i of ["rs-verdi", "rs-phi"]) $(i).addEventListener("input", () => { endret(); visPlan(); });
  $("rs-valg").addEventListener("change", () => { plan[valgt].phi = $("rs-phi").value = $("rs-valg").value; plan[valgt].gjort = false; lesVerdi(); visPlan(); });
  $("rs-legg-til").addEventListener("click", leggTil);
  $("rs-plan").addEventListener("click", (e) => { const k = e.target.closest("button"); if (!k) return; if (k.dataset.steg) { velgSteg(+k.dataset.steg); $("rs-verdi").focus(); return; } const i = +k.dataset.fjern; plan.splice(i, 1); lagrePlan(); velgSteg(valgt > i ? valgt - 1 : valgt); });
  $("rs-plan-tom").addEventListener("click", () => { plan = [nyttSteg(bane.program)]; lagrePlan(); velgSteg(0); });
  $("rs-skjema").addEventListener("submit", (e) => { e.preventDefault(); kjorPlan(); });
  DRAAPE_KALK.lag($("rs-kalk"), { regn, sett: (t) => { $("rs-verdi").value = t; endret(); visPlan(); $("rs-verdi").focus(); } });
  DRAAPE_KALK.lag($("rs-krana-kalk"), { regn, sett: (t) => { $("rs-krana-verdi").value = t; $("rs-krana-verdi").dispatchEvent(new Event("input")); $("rs-krana-verdi").focus(); } });
  DRAAPE_KALK.lag($("rs-skole-kalk"), { regn });
  for (const [k, f] of [["rs-motor-kalk", "rs-motor-verdi"], ["rs-lab-kalk", "rs-lab-svar-inn"]]) DRAAPE_KALK.lag($(k), { regn, sett: (t) => { $(f).value = t; $(f).dispatchEvent(new Event("input")); $(f).focus(); } });
  // Beregnet og faktisk bevegelse i samme graf
  function graf() {
    if (bane.mek || (bane.tillegg && logg?.type === "slipp")) return mekGraf();
    if (!logg || !logg.ferdig || logg.avbrutt || (logg.b.deler && !logg.b.deler.length)) return "";
    const { b, punkter, type, ende: e, verdi } = logg, side = !!logg.vannrett, sirkel = !!b.sted, N = 60, skinne = type === "fart" && !!bane.skinner, tSlutt = type === "fart" || type === "skjerm" || type === "motstand" ? Math.max(0.5, e.t - logg.t0) : b.slutt;
    if (type === "motstand" && bane.skinner.E) return "";
    const fra = (t) => { if (skinne) { const q = bane.skinner, x = punkter[0][0] + ((e.x - punkter[0][0]) * t) / tSlutt; return [x, Math.max(0, verdi - (e.R ? (((q.B * q.L) ** 2 / e.R) * Math.max(0, x - q.x0)) / SKIP.m : 0))]; } if (b.sted) return b.sted(t); if (type === "skjerm" || type === "motstand") return [t, b.fart]; if (type === "fart") return [t, b.felles]; if (type === "banefart") return [t, b.radius(t)]; const q = D.ved(b, t); return [t, side ? q.x : q.y]; };
    const linje = Array.from({ length: N + 1 }, (_, i) => fra((tSlutt * i) / N)), alle = [...linje, ...punkter].map((p) => p[1]), y0 = Math.min(0, ...alle), y1 = Math.max(...alle) * 1.08 || 1, x1 = sirkel || skinne ? Math.max(...[...linje, ...punkter].map((p) => p[0])) * 1.05 : tSlutt, x0 = sirkel ? Math.min(0, ...[...linje, ...punkter].map((p) => p[0])) : 0;
    const [navnY, navnX, omY] = sirkel ? ["y / m", "x / m", "Banen"] : skinne ? ["v / (m/s)", "x / m", "Fart mot strekning"] : side ? ["x / m", "t / s", "Strekning sidelengs mot tid"] : { skjerm: ["v / (m/s)", "t / s", "Fart mot tid"], motstand: ["v / (m/s)", "t / s", "Fart mot tid"], fart: ["v / (m/s)", "t / s", "Fart mot tid"], banefart: ["r / m", "t / s", "Avstand til sentrum mot tid"] }[type] || ["h / m", "t / s", "Høyde mot tid"];
    const B = 360, H = 190, v = 40, n = 34, X = (t) => v + ((t - x0) / (x1 - x0)) * (B - v - 12), Y = (y) => H - n - ((y - y0) / (y1 - y0)) * (H - n - 24), st = Sim.steglengde(x1 - x0, 4), sy = Sim.steglengde(y1 - y0, 4), R = 'stroke="rgb(140 165 220 / .25)"'; let g = "";
    for (let t = Math.ceil(x0 / st) * st; t <= x1 + 1e-9; t += st) g += `<path d="M${X(t).toFixed(1)} ${Y(y0)}V24" ${R}/><text x="${X(t).toFixed(1)}" y="${H - n + 16}" text-anchor="middle">${komma(t, st < 1 ? 1 : 0)}</text>`;
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) g += `<path d="M${v} ${Y(y).toFixed(1)}H${B - 12}" ${R}/><text x="${v - 6}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${komma(y, sy < 1 ? 1 : 0)}</text>`;
    const svg = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${omY}: kurven fra formelen og punkter fra skipet">${g}<text x="4" y="14">${navnY}</text><text x="${B - 12}" y="${H - 3}" text-anchor="end">${navnX}</text><polyline points="${linje.map(([t, y]) => `${X(t).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}" fill="none" stroke="#7fe7ff" stroke-width="2.5"/>${punkter.map(([t, y]) => `<circle cx="${X(t).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="3" fill="#ffd166"/>`).join("")}<path d="M${B - 178} 10h18" stroke="#7fe7ff" stroke-width="2.5"/><text x="${B - 155}" y="14">formelen</text><circle cx="${B - 82}" cy="10" r="3" fill="#ffd166"/><text x="${B - 74}" y="14">skipet</text></svg>`;
    const siste = punkter[punkter.length - 1];
    if (side) return kort(svg, `Formelen gir at skipet flytter seg ${komma(Math.abs(b.x - logg.x0), 1)} m sidelengs på ${komma(b.slutt, 2)} s. Skipet flyttet seg ${komma(Math.abs(e.x - logg.x0), 1)} m${e.status === "krasj" ? " før det krasjet" : ""}.`);
    if (type === "skra" || type === "vent") return kort(svg, `Formelen gir høyden ${komma(b.hoyde, 1)} m etter ${komma(b.slutt, 2)} s. Skipet var i ${komma(siste[1], 1)} m${e.status === "krasj" ? " da det krasjet" : ""}.`);
    if (type === "skjerm") return kort(svg, `Formelen gir den konstante farten ${komma(b.fart, 2)} m/s med ${Sim.tall(verdi, 3)} m². Skipet hadde ${komma(e.nedslag?.vy ?? -e.vy, 2)} m/s til slutt.`);
    if (type === "motstand") return kort(svg, `Formelen gir den konstante farten ${komma(b.fart, 2)} m/s med ${Sim.tall(verdi, 3)} Ω. Skipet hadde ${komma(e.nedslag?.vy ?? -e.vy, 2)} m/s til slutt.`);
    if (skinne) return kort(svg, e.strom ? `Farten synker like mye for hver meter på skinnene. Sørlys fikk ${komma(e.strom / 1000, 1)} kJ.` : "Skipet ga ikke fra seg energi. Er resistansen valgt, og kom skipet inn på skinnene?");
    if (type === "fart") return kort(svg, `Formelen gir at skipet og modulen får farten ${komma(b.felles, 2)} m/s. ${e.stot ? `Etter støtet hadde de ${komma(e.stot.felles, 2)} m/s.` : "Skipet koblet seg ikke på modulen."}`);
    if (type === "banefart") return kort(svg, Math.abs(b.andre - b.r) < 1 ? `Formelen gir en sirkelbane med radius ${komma(b.r, 0)} m.` : isFinite(b.andre) ? `Formelen gir en bane mellom ${komma(Math.min(b.r, b.andre), 0)} m og ${komma(Math.max(b.r, b.andre), 0)} m fra sentrum.` : "Med denne farten slipper skipet unna planeten.");
    if (sirkel) return kort(svg, `Formelen gir en sirkelbue med radius ${komma(b.r, 1)} m.`);
    if (b.loddrett) return kort(svg, b.fart ? `Formelen gir ${komma(b.fart, 1)} m/s i bakken.${e.nedslag ? ` Skipet hadde ${komma(e.nedslag.vy, 1)} m/s.` : ""}` : `Formelen gir at skipet snur ${komma(b.hoyde, 1)} m over plassen.`);
    if (type === "ladning") return kort(svg, `Formelen gir at skipet er ${komma(b.hoyde, 1)} m over plassen når det forlater feltet. ${s.status === "krasj" && siste[0] < 0.94 * b.slutt ? "Skipet krasjet før det." : `Skipet var ${komma(siste[1], 1)} m over.`}`);
    const tekst = type === "landing" ? (b.fart > 0 ? `Formelen gir ${komma(b.fart, 1)} m/s i bakken.${e.nedslag ? ` ${e.last?.festet ? "Lasta" : "Skipet"} hadde ${komma(e.nedslag.vy, 1)} m/s.` : ""}` : `Formelen gir at skipet stopper ${komma(b.hoyde, 1)} m over plassen. Det stoppet ${komma(Math.max(0, D.hoyde(e)), 1)} m over.`)
      : `Formelen gir at skipet snur ${komma(b.hoyde, 1)} m over plassen.${e.status === "krasj" ? "" : ` Det snudde ${komma(D.hoyde(e), 1)} m over.`}`;
    return kort(svg, tekst);
  }
  // Grafen fra mekanismen: målingene fra forsøket, og en grense. Den viser hva som skjedde, men ikke hva svaret skulle vært.
  function mekGraf() {
    const g = s.m && mek().graf(bane, s); if (!g) return ""; if (g.bareTekst) return `<div class="rs-graf"><h3>Hva skjedde?</h3><p>${g.bareTekst}</p></div>`;
    const { punkter: p, vannrett: vr, loddrett: lr } = g, x0 = Math.min(0, ...p.map((q) => q[0])), x1 = Math.max(...p.map((q) => q[0]), lr ? lr[0] : 0) * 1.05 || 1, y0 = Math.min(0, ...p.map((q) => q[1])), y1 = Math.max(...p.map((q) => q[1]), vr ? vr[0] : 0) * 1.12 || 1;
    const B = 360, H = 190, v = 44, n = 34, X = (t) => v + ((t - x0) / (x1 - x0)) * (B - v - 12), Y = (y) => H - n - ((y - y0) / (y1 - y0)) * (H - n - 24), st = Sim.steglengde(x1 - x0, 4), sy = Sim.steglengde(y1 - y0, 4), ds = (d) => (d < 0.1 ? 2 : d < 1 ? 1 : 0), R = 'stroke="rgb(140 165 220 / .25)"', G = 'stroke="#ff9b8a" stroke-width="1.6" stroke-dasharray="6 4"'; let ut = "";
    for (let t = Math.ceil(x0 / st) * st; t <= x1 + 1e-9; t += st) ut += `<path d="M${X(t).toFixed(1)} ${Y(y0)}V24" ${R}/><text x="${X(t).toFixed(1)}" y="${H - n + 16}" text-anchor="middle">${komma(t, ds(st))}</text>`;
    for (let y = Math.ceil(y0 / sy) * sy; y <= y1; y += sy) ut += `<path d="M${v} ${Y(y).toFixed(1)}H${B - 12}" ${R}/><text x="${v - 6}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${komma(y, ds(sy))}</text>`;
    if (vr) ut += `<path d="M${v} ${Y(vr[0]).toFixed(1)}H${B - 12}" ${G}/><text x="${v + 6}" y="${(Y(vr[0]) - 5).toFixed(1)}" fill="#ffb3a6">${vr[1]}</text>`;
    if (lr) { const x = X(lr[0]), venstre = x > B * 0.55; ut += `<path d="M${x.toFixed(1)} 24V${Y(y0)}" ${G}/><text x="${(x + (venstre ? -6 : 6)).toFixed(1)}" y="${H - n - 8}" text-anchor="${venstre ? "end" : "start"}" fill="#ffb3a6">${lr[1]}</text>`; }
    ut += g.linje ? `<polyline points="${p.map(([t, y]) => `${X(t).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}" fill="none" stroke="#ffd166" stroke-width="2.5"/>` : p.map(([t, y]) => `<circle cx="${X(t).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="3" fill="#ffd166"/>`).join("");
    return `<div class="rs-graf"><h3>Hva skjedde?</h3><svg viewBox="0 0 ${B} ${H}" role="img" aria-label="${g.tittel}">${ut}<text x="4" y="14">${g.y}</text><text x="${B - 12}" y="${H - 3}" text-anchor="end">${g.x}</text></svg><p>${g.tekst}</p></div>`;
  }
  const kort = (svg, tekst) => `<div class="rs-graf"><h3>Stemte fysikken?</h3>${svg}<p>${tekst}</p></div>`;

  // ---------- Styring ----------
  const TAST = { ArrowLeft: "venstre", a: "venstre", ArrowRight: "hoyre", d: "hoyre", ArrowUp: "gass", w: "gass" }, navn = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  function bruk(t, ned) { if (bareRegning()) { if (ned && modus === "klar") pause(); return; } if (ned && (modus === "klar" || modus === "pause")) kjor(); trykk[t] = ned && modus === "kjorer"; }
  function etter() { if (bane.egen) return BY.neste(bane.id); if (bane.uke || bane.prove) return null; const b = BANER[BANER.indexOf(bane) + 1]; return b && !R.stengt(b) ? b : null; }   // det neste brettet, hvis det er åpent
  const neste = () => { const b = etter(); if (b && b.egen) BY.gaaTil(b.id); if (b) velg(b); else meny(); };
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = navn(e), t = TAST[k], felt = e.target.closest?.("input:not([type=checkbox]), select"), paaKnapp = e.target.closest?.("button, a, summary, input");
    if (k === "Escape") { if (modus === "kjorer") pause(); else if (modus === "pause") veksle(); else if (modus === "krana") KR.ut(); else if (modus === "motor" || modus === "lab") RO.tilbake(); else if (modus === "hangar" || modus === "logg") H.ut(); else if (["intro", "skip", "skole", "bygg", "deling"].includes(modus)) meny(); return; }
    if (modus === "intro") { if ((k === " " || k === "Enter" || k === "ArrowRight") && !e.repeat && !(paaKnapp && k !== "ArrowRight")) { e.preventDefault(); I.videre(k); } return; }
    if (modus === "krana") { KR.tast(e, k, felt, paaKnapp); return; }
    if (modus === "meny" && !felt && (k === "ArrowRight" || k === "ArrowLeft")) { e.preventDefault(); if (!e.repeat) K.steg(k === "ArrowRight" ? 1 : -1); return; }
    if (felt || modus === "hangar" || ["bygg", "motor", "lab"].includes(modus) || KART.includes(modus)) return;
    if (t) { e.preventDefault(); if (!e.repeat) bruk(t, true); }
    else if (k === " ") { if (paaKnapp && modus !== "kjorer") return; e.preventDefault(); if (!e.repeat) veksle(); }
    else if (e.repeat) return;
    else if (k === "r") { if (modus !== "slutt" || performance.now() - slutttid > 250) igjen(); }
    else if (k === "n") { if (kanProves() && (modus === "klar" || (modus === "slutt" && !$("rs-slutt").hidden))) prov(bane.id); }
    else if (k === "m") meny();
    else if (k === "b") { if (bane.egen) bygg(bane.id); }
    else if (k === "f") { if (!e.repeat) veksle(); }
    else if (k === "h") veksleFull();
    else if (k === "Enter" && !paaKnapp && modus === "klar" && !bane.prove && !LA.steg && ventende().length) { e.preventDefault(); kjorPlan(); }
    else if (k === "Enter" && !paaKnapp && modus === "slutt" && !$("rs-slutt").hidden) { e.preventDefault(); if ($("rs-neste").hidden) igjen(); else neste(); }
  });
  document.addEventListener("keyup", (e) => { if (modus === "krana") KR.tastOpp(navn(e)); const t = TAST[navn(e)]; if (t) trykk[t] = false; });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pause(); if (I.iFilm) $("rs-film-video").pause(); } });
  window.addEventListener("blur", () => { if (modus === "kjorer") pause(); if (modus === "krana") KR.tastOpp(); });
  $("rs-neste").addEventListener("click", neste); $("rs-kart-knapp").addEventListener("click", () => meny()); $("rs-nytt-knapp").addEventListener("click", igjen); $("rs-igjen").addEventListener("click", igjen); $("rs-prove-knapp").addEventListener("click", () => prov(bane.id)); $("rs-bygg-knapp").addEventListener("click", () => bygg(bane.id)); for (const i of ["rs-fortsett", "rs-regn-knapp"]) $(i).addEventListener("click", veksle);
  $("rs-laer-igjen").addEventListener("click", () => { velg(BANER[0]); LA.begynn(); });
  for (const i of ["rs-til-meny", "rs-pause-meny"]) $(i).addEventListener("click", meny);
  for (const b of document.querySelectorAll(".rs-taster button")) {
    const t = b.dataset.tast; if (t === "pause") { b.addEventListener("click", veksle); continue; }
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); bruk(t, true); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, () => { trykk[t] = false; });
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  // Linjalen i pausen. På berøringsskjerm starter et trykk på bildet banen.
  let drar = false; const punkt = (e) => { const r = el.getBoundingClientRect(); return T.tilBane(e.clientX - r.left, e.clientY - r.top); };
  el.addEventListener("pointerdown", (e) => { if (modus === "klar" && e.pointerType === "touch") { kjor(); return; } if (modus !== "pause") return; const p = punkt(e); linjal = [p, p]; drar = true; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (drar && linjal) { linjal[1] = punkt(e); tegnet = false; } });
  for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => { drar = false; });

  new ResizeObserver(() => { T.tilpass(); T.forskyv = bredde(); tegnet = false; }).observe(el);
  window.DRAAPE_SPILL = { get kvalitet() { return T.kvalitet; }, LA, get bane() { return bane; }, get s() { return s; }, get modus() { return modus; }, get T() { return T; }, get plan() { return plan; }, regn, H, I, K, KR, BY, BR, RO, DE };   // brukes av testen
  T.settBane(bane); T.tilpass(); const delt = new URLSearchParams(location.search).get("brett"), deltBane = delt && BY.hentLenke(delt), deltV = new URLSearchParams(location.search).get("verden"), nyVerden = deltV && BY.hentVerden(deltV);   // et brett eller en verden noen har delt
  const begynn = () => (hent("fl-draape-intro", 0) || R.stjerner() || aapnet.length ? meny() : intro()), del = new URLSearchParams(location.search).has("del");   // ?del=1 er lenken læreren gir når elevene skal dele
  $("rs-del").onclick = () => DE.apne(); $("rs-deling-meny").onclick = () => begynn();
  if (deltBane) velg(deltBane); else if (nyVerden) { nullstill(); BY.apneVerden(nyVerden); } else if (del) DE.apne(!hent("fl-draape-intro", 0) && !R.stjerner()); else begynn();
  if ((delt && !deltBane) || (deltV && !nyVerden)) { $("rs-status").insertAdjacentHTML("beforeend", `<span class="rs-aapnet" id="rs-delt-feil">Lenken er ødelagt. Be om å få den på nytt.</span>`); }
  if (Object.keys(BR.M).length) setTimeout(() => BR.oppdater(), 1500);   // er noen av brettene til eleven blitt beryktet siden sist?
  requestAnimationFrame(bilde);
});
