// Oppdrag (fysikklab.no/spill/oppdrag): en historie der hvert riktig svar åpner neste steg.
// Spilles alene i nettleseren, uten server. Tallene er nye hver gang. Hjelpefunksjonene (tallformat, lesTall,
// trekker) kommer fra js/spill/treff-brett.js.
//
// Poeng: Eleven starter med 100. Feil svar koster 10, et hint 10 og å vise løsningen 25. Svaret godtas når det er
// høyst 2 % fra riktig svar. Eleven får ikke vite om svaret var for stort eller for lite, så det lønner seg ikke å gjette.
const OPPDRAG = (() => {
  "use strict";
  const { k, t3, vit, tall } = typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js");
  const g = 9.81, G = 6.67e-11, ME = 5.97e24, RE = 6.37e6, e = 1.60e-19, mp = 1.67e-27;

  const LISTE = [
    {
      id: "heisen", fag: "Fysikk 1", navn: "Heisen som stoppet",
      kort: "Newtons lover, fritt fall og bremsing. Du sitter fast i en heis og må regne deg ut.",
      gen: (r) => ({ m: r.heltall(600, 1200, 50), a: r.tall(0.8, 2, 1), a2: r.tall(2.5, 4, 1), hf: r.tall(1.5, 4, 1), s: r.tall(0.5, 1.5, 1) }),
      intro: (p) => `Det er kveld i et høyhus. Du er på vei ned med heisen da lyset blinker og heisen stopper mellom to etasjer. Displayet viser: «Last: ${p.m} kg (heis og passasjerer). Kontrollsystemet starter på nytt. Svar på spørsmålene for å godkjenne omstarten.»`,
      steg: [
        { tekst: () => "Heisen henger i ro i vaieren. Hvor stor er snorkraften i vaieren?", symbol: "S", enhet: "N", fasit: (p) => p.m * g,
          losning: (p) => ["Heisen er i ro, så summen av kreftene er null: S = mg.", `S = ${p.m} kg · 9,81 m/s² = ${t3(p.m * g)} N`], etter: () => "Displayet blinker grønt: «Vaieren er i orden.»" },
        { tekst: (p) => `Motoren starter, og heisen får akselerasjonen ${k(p.a, 1)} m/s² oppover. Hvor stor er snorkraften nå?`, symbol: "S", enhet: "N", fasit: (p) => p.m * (g + p.a),
          losning: (p) => ["Newtons andre lov med positiv retning oppover: S − mg = ma, så S = m(g + a).", `S = ${p.m} kg · (9,81 + ${k(p.a, 1)}) m/s² = ${t3(p.m * (g + p.a))} N`], etter: () => "Heisen rykker oppover, men så slår motoren seg av igjen." },
        { tekst: (p) => `Vaieren tåler en snorkraft på høyst ${t3(Math.round((p.m * (g + p.a2)) / 100) * 100, 4)} N. Hvor stor kan akselerasjonen oppover høyst være?`, symbol: "a", enhet: "m/s²",
          fasit: (p) => (Math.round((p.m * (g + p.a2)) / 100) * 100) / p.m - g,
          losning: (p) => { const S = Math.round((p.m * (g + p.a2)) / 100) * 100; return ["S − mg = ma gir a = S/m − g.", `a = ${t3(S, 4)} N / ${p.m} kg − 9,81 m/s² = ${t3(S / p.m - g)} m/s²`]; },
          etter: () => "Kontrollsystemet lagrer grensen. Plutselig hører du et smell. Heisen faller!" },
        { tekst: (p) => `Heisen faller fritt ${k(p.hf, 1)} m før nødbremsen griper. Hvor stor fart har heisen da? Se bort fra luftmotstand.`, symbol: "v", enhet: "m/s", fasit: (p) => Math.sqrt(2 * g * p.hf),
          losning: (p) => ["Fritt fall fra ro: v² = 2gh, så v = √(2gh).", `v = √(2 · 9,81 m/s² · ${k(p.hf, 1)} m) = ${t3(Math.sqrt(2 * g * p.hf))} m/s`], etter: () => "Nødbremsen skriker mot skinnene." },
        { tekst: (p) => `Nødbremsen stopper heisen på en strekning på ${k(p.s, 1)} m, med konstant akselerasjon. Hvor stor kraft må bremsen gi (oppover) på heisen?`, symbol: "F", enhet: "N",
          fasit: (p) => p.m * (g + (2 * g * p.hf) / (2 * p.s)),
          losning: (p) => { const a = (g * p.hf) / p.s; return ["Bremseakselerasjonen: v² = 2as, så a = v²/(2s).", `a = ${t3(2 * g * p.hf)} m²/s² / (2 · ${k(p.s, 1)} m) = ${t3(a)} m/s² (oppover)`, "Newtons andre lov: F − mg = ma, så F = m(g + a).", `F = ${p.m} kg · (9,81 + ${t3(a)}) m/s² = ${t3(p.m * (g + a))} N`]; },
          etter: () => "Heisen står stille. Displayet viser «Omstart godkjent». Heisen glir rolig ned til første etasje, og dørene åpner seg." },
      ],
    },
    {
      id: "hytta", fag: "Fysikk 1", navn: "Mørkt på hytta",
      kort: "Strøm, spenning, resistans og effekt. Strømmen er borte, og du har bare et 12 V-batteri.",
      gen: (r) => ({ P: r.heltall(15, 40, 5), n: r.heltall(2, 4), Q: r.heltall(40, 100, 5), Rl: r.tall(0.2, 0.9, 1) }),
      intro: (p) => `Du er på en hytte på fjellet. Det er vinter, og strømmen er borte. I boden finner du et fulladet 12 V-batteri og noen lamper merket «${p.P} W, 12 V». Du må regne ut om batteriet holder til i morgen.`,
      steg: [
        { tekst: (p) => `Hvor stor strøm går gjennom én lampe når den er koblet til 12 V?`, symbol: "I", enhet: "A", fasit: (p) => p.P / 12,
          losning: (p) => ["Effekten er P = UI, så I = P/U.", `I = ${p.P} W / 12 V = ${t3(p.P / 12)} A`], etter: () => "Den første lampa lyser opp kjøkkenet." },
        { tekst: () => "Hvor stor resistans har lampa når den lyser?", symbol: "R", enhet: "Ω", fasit: (p) => 144 / p.P,
          losning: (p) => ["Ohms lov: R = U/I. Eller R = U²/P.", `R = (12 V)² / ${p.P} W = ${t3(144 / p.P)} Ω`], etter: () => "Du finner flere lamper." },
        { tekst: (p) => `Du kobler ${p.n} lamper i parallell til batteriet. Hvor stor strøm går ut av batteriet?`, symbol: "I", enhet: "A", fasit: (p) => (p.n * p.P) / 12,
          losning: (p) => ["I en parallellkobling får hver lampe 12 V, og strømmene legges sammen.", `I = ${p.n} · ${t3(p.P / 12)} A = ${t3((p.n * p.P) / 12)} A`], etter: () => "Hele stua er lys." },
        { tekst: (p) => `Batteriet har kapasiteten ${p.Q} Ah (ampere-timer). Hvor mange timer kan de ${p.n} lampene lyse før batteriet er tomt? Regn med at spenningen holder seg på 12 V.`, symbol: "t", enhet: "h", fasit: (p) => p.Q / ((p.n * p.P) / 12),
          losning: (p) => ["Kapasiteten er ladningen Q = It, så t = Q/I.", `t = ${p.Q} Ah / ${t3((p.n * p.P) / 12)} A = ${t3(p.Q / ((p.n * p.P) / 12))} h`], etter: () => "Det holder til i morgen. Men du vil ha lys ute i vedskjulet også." },
        { tekst: (p) => `Du kobler én lampe til batteriet med en lang skjøteledning. Ledningen har resistansen ${k(p.Rl, 1)} Ω og kobles i serie med lampa. Hvor stor effekt får lampa nå? Regn resistansen i lampa som konstant.`, symbol: "P", enhet: "W",
          fasit: (p) => { const R = 144 / p.P, I = 12 / (R + p.Rl); return I * I * R; },
          losning: (p) => { const R = 144 / p.P, I = 12 / (R + p.Rl); return [`I en seriekobling legges resistansene sammen: R<sub>tot</sub> = ${t3(R)} Ω + ${k(p.Rl, 1)} Ω = ${t3(R + p.Rl)} Ω.`, `Strømmen er I = U/R<sub>tot</sub> = 12 V / ${t3(R + p.Rl)} Ω = ${t3(I)} A.`, `Effekten i lampa er P = RI² = ${t3(R)} Ω · (${t3(I)} A)² = ${t3(I * I * R)} W`]; },
          etter: () => "Lampa i vedskjulet lyser litt svakere, men det holder. Du fyrer i ovnen og venter på morgenen." },
      ],
    },
    {
      id: "romskipet", fag: "Fysikk 2", navn: "Motorstans i bane",
      kort: "Gravitasjon, sirkelbevegelse og energi. Romskipet har motorstans, og dere må komme hjem.",
      gen: (r) => ({ h: r.heltall(300, 900, 10), m: r.heltall(2000, 9000, 100), h2: r.heltall(150, 250, 10) }),
      intro: (p) => `Romskipet ditt har massen ${p.m} kg og går i sirkelbane ${p.h} km over jorda. Hovedmotoren har stoppet, og navigasjonsdatamaskinen har mistet dataene sine. Du må regne ut alt på nytt. Jorda har massen 5,97 · 10²⁴ kg og radien 6,37 · 10⁶ m.`,
      steg: [
        { tekst: () => "Hvor stor er gravitasjonsfeltstyrken (tyngdeakselerasjonen) der romskipet er?", symbol: "g", enhet: "N/kg", fasit: (p) => (G * ME) / (RE + 1000 * p.h) ** 2,
          losning: (p) => { const r = RE + 1000 * p.h; return [`Avstanden fra sentrum av jorda er r = ${vit(r)} m.`, `g = GM/r² = 6,67 · 10⁻¹¹ · 5,97 · 10²⁴ / (${vit(r)})² N/kg = ${t3((G * ME) / r ** 2)} N/kg`]; }, etter: () => "Datamaskinen godtar tallet. Dere er fortsatt i fritt fall rundt jorda." },
        { tekst: () => "Hvor stor fart har romskipet i banen?", symbol: "v", enhet: "m/s", fasit: (p) => Math.sqrt((G * ME) / (RE + 1000 * p.h)),
          losning: (p) => ["Gravitasjonskraften er sentripetalkraften: GMm/r² = mv²/r, så v = √(GM/r).", `v = ${t3(Math.sqrt((G * ME) / (RE + 1000 * p.h)))} m/s`], etter: () => "Bakkekontrollen svarer: «Vi kan bare snakke med dere når dere er rett over oss.»" },
        { tekst: () => "Dere er rett over bakkestasjonen nå. Hvor mange minutter går det til dere er rett over den igjen? Se bort fra at jorda roterer.", symbol: "T", enhet: "min",
          fasit: (p) => (2 * Math.PI * (RE + 1000 * p.h)) / Math.sqrt((G * ME) / (RE + 1000 * p.h)) / 60,
          losning: (p) => { const r = RE + 1000 * p.h, v = Math.sqrt((G * ME) / r); return ["Omløpstiden er T = 2πr/v.", `T = 2π · ${vit(r)} m / ${t3(v)} m/s = ${t3((2 * Math.PI * r) / v, 4)} s = ${t3((2 * Math.PI * r) / v / 60)} min`]; }, etter: () => "Neste kontakt er avtalt. Bakkekontrollen ber om energien til skipet." },
        { tekst: () => "Hvor stor er den mekaniske energien til romskipet (kinetisk energi pluss potensiell energi E<sub>p</sub> = −GMm/r)? Svaret blir negativt.", symbol: "E", enhet: "J",
          fasit: (p) => (-G * ME * p.m) / (2 * (RE + 1000 * p.h)),
          losning: (p) => { const r = RE + 1000 * p.h; return ["E<sub>k</sub> = ½mv² = GMm/(2r) og E<sub>p</sub> = −GMm/r, så E = −GMm/(2r).", `E = −6,67 · 10⁻¹¹ · 5,97 · 10²⁴ · ${p.m} / (2 · ${vit(r)}) J = ${tall((-G * ME * p.m) / (2 * r))} J`]; }, etter: (p) => `For å begynne nedstigningen må dere først over i en lavere sirkelbane, ${p.h2} km over jorda.` },
        { tekst: (p) => `Hvor mye mekanisk energi må bremserakettene fjerne for at romskipet skal gå i en sirkelbane ${p.h2} km over jorda?`, symbol: "ΔE", enhet: "J",
          fasit: (p) => ((G * ME * p.m) / 2) * (1 / (RE + 1000 * p.h2) - 1 / (RE + 1000 * p.h)),
          losning: (p) => { const r1 = RE + 1000 * p.h, r2 = RE + 1000 * p.h2; return ["Den mekaniske energien i en sirkelbane er E = −GMm/(2r).", `Energien som må fjernes er E₁ − E₂ = (GMm/2)(1/r₂ − 1/r₁) = ${tall(((G * ME * p.m) / 2) * (1 / r2 - 1 / r1))} J.`, "Legg merke til at farten blir større i den lavere banen, selv om dere har bremset."]; },
          etter: () => "Bremserakettene tenner. Romskipet glir ned i den lavere banen, og bakkekontrollen jubler. Dere er på vei hjem." },
      ],
    },
    {
      id: "akseleratoren", fag: "Fysikk 2", navn: "Protonstrålen",
      kort: "Elektriske og magnetiske felt. Partikkelakseleratoren må kalibreres før forsøket starter.",
      gen: (r) => ({ U: r.heltall(1000, 5000, 100), d: r.tall(2, 5, 1), B: r.heltall(50, 200, 10) }),
      intro: (p) => `Du er sommerstudent ved et forskningslaboratorium. Kalibreringsfilene til en liten protonakselerator er slettet, og forsøket skal starte om en time. Mellom akselerasjonsplatene er spenningen ${p.U} V, og platene står ${k(p.d, 1)} cm fra hverandre. Bruk e = 1,60 · 10⁻¹⁹ C og m<sub>p</sub> = 1,67 · 10⁻²⁷ kg.`,
      steg: [
        { tekst: () => "Hvor sterkt er det elektriske feltet mellom platene?", symbol: "E", enhet: "V/m", fasit: (p) => p.U / (p.d / 100),
          losning: (p) => ["Feltet mellom parallelle plater er E = U/d.", `E = ${p.U} V / ${k(p.d / 100, 3)} m = ${t3(p.U / (p.d / 100))} V/m`], etter: () => "Feltmåleren viser samme verdi. Neste fil: kraften på protonene." },
        { tekst: () => "Hvor stor kraft virker på et proton mellom platene?", symbol: "F", enhet: "N", fasit: (p) => (e * p.U) / (p.d / 100),
          losning: (p) => ["F = eE.", `F = 1,60 · 10⁻¹⁹ C · ${t3(p.U / (p.d / 100))} V/m = ${tall((e * p.U) / (p.d / 100))} N`], etter: () => "Protonkilden er klar." },
        { tekst: () => "Protonene starter i ro ved den positive plata. Hvor stor fart har de når de kommer ut gjennom hullet i den negative plata?", symbol: "v", enhet: "m/s", fasit: (p) => Math.sqrt((2 * e * p.U) / mp),
          losning: (p) => ["Arbeidet fra feltet blir kinetisk energi: eU = ½mv², så v = √(2eU/m).", `v = √(2 · 1,60 · 10⁻¹⁹ C · ${p.U} V / 1,67 · 10⁻²⁷ kg) = ${tall(Math.sqrt((2 * e * p.U) / mp))} m/s`], etter: (p) => `Strålen går videre inn i et magnetfelt på ${p.B} mT, vinkelrett på farten.` },
        { tekst: () => "Hvor stor radius får banen til protonene i magnetfeltet? Svar i centimeter.", symbol: "r", enhet: "cm", fasit: (p) => (100 * mp * Math.sqrt((2 * e * p.U) / mp)) / (e * (p.B / 1000)),
          losning: (p) => { const v = Math.sqrt((2 * e * p.U) / mp), r = (mp * v) / (e * (p.B / 1000)); return ["Magnetkraften er sentripetalkraften: evB = mv²/r, så r = mv/(eB).", `r = 1,67 · 10⁻²⁷ kg · ${tall(v)} m/s / (1,60 · 10⁻¹⁹ C · ${k(p.B / 1000, 3)} T) = ${t3(r)} m = ${t3(100 * r)} cm`]; },
          etter: () => "Detektoren flyttes på plass. Til slutt trenger dere tiden protonene bruker i magnetfeltet." },
        { tekst: () => "Protonene går en halv runde i magnetfeltet før de treffer detektoren. Hvor lang tid bruker de? Svar i mikrosekunder (µs).", symbol: "t", enhet: "µs", fasit: (p) => ((Math.PI * mp) / (e * (p.B / 1000))) * 1e6,
          losning: (p) => ["En halv runde er πr lang, så t = πr/v = πm/(eB). Tiden avhenger ikke av farten!", `t = π · 1,67 · 10⁻²⁷ kg / (1,60 · 10⁻¹⁹ C · ${k(p.B / 1000, 3)} T) = ${tall((Math.PI * mp) / (e * (p.B / 1000)))} s = ${t3(((Math.PI * mp) / (e * (p.B / 1000))) * 1e6)} µs`],
          etter: () => "Alle kalibreringene er godkjent. Forsøket starter på minuttet, og forskerne lurer på hvordan du klarte det så fort." },
      ],
    },
  ];

  // Poeng
  const FEIL = 10, HINT = 10, VIS = 25, GRENSE = 0.02;
  const stjerner = (poeng) => (poeng >= 90 ? 3 : poeng >= 60 ? 2 : 1);
  const riktig = (svar, fasit) => Math.abs(svar - fasit) <= GRENSE * Math.abs(fasit);
  return { LISTE, FEIL, HINT, VIS, GRENSE, stjerner, riktig };
})();
if (typeof module !== "undefined") module.exports = OPPDRAG;

// ------------------------------------------------------------ Grensesnittet
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  const $ = (id) => document.getElementById(id);
  const app = $("oppdrag");
  if (!app) return;
  const { LISTE, FEIL, HINT, VIS } = OPPDRAG;
  const { t3, tall, lesTall, trekker } = TREFF;
  const LAGER = "fl-oppdrag";
  const S = { op: null, p: null, i: 0, poeng: 100, start: 0, feil: 0, hint: false, klokke: null };

  const beste = () => Sim.hent(LAGER, {});
  const stjerneTekst = (n) => "★".repeat(n) + "☆".repeat(3 - n);
  const tid = (sek) => `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, "0")}`;

  function visListe() {
    const b = beste();
    $("op-liste").innerHTML = LISTE.map((o) => {
      const r = b[o.id];
      return `<button type="button" class="oppdrag-kort" data-id="${o.id}"><span class="fag-merke">${o.fag}</span><span class="oppdrag-navn">${o.navn}</span><span>${o.kort}</span>` +
        `<span class="oppdrag-beste">${r ? `Beste: <span aria-label="${r.stjerner} av 3 stjerner">${stjerneTekst(r.stjerner)}</span> ${r.poeng} poeng, ${tid(r.sek)}` : "Ikke spilt ennå"}</span></button>`;
    }).join("");
    for (const k of $("op-liste").querySelectorAll("[data-id]")) k.addEventListener("click", () => start(k.dataset.id));
  }

  function oppdaterStatus() {
    const sek = Math.round((Date.now() - S.start) / 1000);
    $("op-status").textContent = `Steg ${Math.min(S.i + 1, S.op.steg.length)} av ${S.op.steg.length} · ${S.poeng} poeng · ${tid(sek)}`;
  }
  function start(id) {
    S.op = LISTE.find((o) => o.id === id);
    const r = trekker();
    S.p = null;
    for (let i = 0; i < 200 && !S.p; i++) S.p = S.op.gen(r);
    S.i = 0; S.poeng = 100; S.start = Date.now();
    $("op-tittel").textContent = S.op.navn;
    $("op-intro").innerHTML = S.op.intro(S.p);
    $("op-logg").innerHTML = "";
    $("op-slutt").hidden = true; $("op-steg").hidden = false;
    $("op-liste-del").hidden = true; $("op-spill").hidden = false;
    clearInterval(S.klokke); S.klokke = setInterval(oppdaterStatus, 1000);
    visSteg();
    $("op-spill").scrollIntoView({ block: "start" });
  }
  function visSteg() {
    const st = S.op.steg[S.i];
    S.feil = 0; S.hint = false;
    $("op-tekst").innerHTML = st.tekst(S.p);
    $("op-symbol").textContent = st.symbol + " =";
    $("op-enhet").textContent = st.enhet;
    $("op-svar").value = ""; $("op-svar").disabled = false; $("op-sjekk").disabled = false; $("op-leses").textContent = "";
    $("op-melding").innerHTML = ""; $("op-melding").className = "treff-resultat";
    $("op-hint").hidden = true; $("op-vis").hidden = true; $("op-neste").hidden = true; $("op-hjelp").innerHTML = "";
    oppdaterStatus();
    $("op-svar").focus();
  }
  function trekk(n) { S.poeng = Math.max(0, S.poeng - n); oppdaterStatus(); }
  function ferdigSteg(vist) {
    const st = S.op.steg[S.i], f = st.fasit(S.p);
    $("op-svar").disabled = true; $("op-sjekk").disabled = true; $("op-hint").hidden = true; $("op-vis").hidden = true;
    $("op-melding").className = "treff-resultat " + (vist ? "nesten" : "treff");
    $("op-melding").innerHTML = `<strong>${vist ? "Her er løsningen." : "Riktig!"}</strong> ${st.symbol} = ${tall(f)} ${st.enhet}. ${st.etter(S.p)}`;
    if (vist) $("op-hjelp").innerHTML = st.losning(S.p).map((x) => `<p>${x}</p>`).join("");
    // Kort logg over stegene som er løst
    $("op-logg").insertAdjacentHTML("beforeend", `<li>${st.symbol} = ${tall(f)} ${st.enhet}${vist ? " (løsningen vist)" : ""}</li>`);
    $("op-neste").hidden = false;
    $("op-neste").textContent = S.i === S.op.steg.length - 1 ? "Fullfør oppdraget" : "Videre";
    $("op-neste").focus();
  }
  $("op-svar").addEventListener("input", () => {
    const v = lesTall($("op-svar").value), st = S.op.steg[S.i];
    $("op-leses").textContent = $("op-svar").value.trim() ? (v === null ? "Skriv et tall, for eksempel 12,5 eller 3,1 · 10^-4." : `Leses som ${tall(v, 4)} ${st.enhet}`) : "";
  });
  $("op-skjema").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const v = lesTall($("op-svar").value), st = S.op.steg[S.i];
    if (v === null) { $("op-leses").textContent = "Skriv et tall, for eksempel 12,5 eller 3,1 · 10^-4."; return; }
    if (OPPDRAG.riktig(v, st.fasit(S.p))) { ferdigSteg(false); return; }
    S.feil++; trekk(FEIL);
    $("op-melding").className = "treff-resultat bom";
    $("op-melding").innerHTML = `<strong>Ikke riktig.</strong> Systemet godtar ikke ${tall(v, 4)} ${st.enhet}. Sjekk utregningen og prøv igjen. (−${FEIL} poeng)`;
    if (S.feil >= 1 && !S.hint) $("op-hint").hidden = false;
    if (S.feil >= 2) $("op-vis").hidden = false;
    $("op-svar").select();
  });
  $("op-hint").addEventListener("click", () => {
    const st = S.op.steg[S.i];
    S.hint = true; trekk(HINT); $("op-hint").hidden = true;
    $("op-hjelp").innerHTML = `<p><strong>Hint:</strong> ${st.losning(S.p)[0]}</p>`;
    $("op-svar").focus();
  });
  $("op-vis").addEventListener("click", () => { trekk(VIS); ferdigSteg(true); });
  $("op-neste").addEventListener("click", () => {
    if (S.i < S.op.steg.length - 1) { S.i++; visSteg(); return; }
    clearInterval(S.klokke);
    const sek = Math.round((Date.now() - S.start) / 1000), n = OPPDRAG.stjerner(S.poeng);
    $("op-steg").hidden = true; $("op-slutt").hidden = false;
    $("op-status").textContent = `Fullført · ${S.poeng} poeng · ${tid(sek)}`;
    $("op-slutt-tekst").innerHTML = `<span class="oppdrag-stjerner" aria-label="${n} av 3 stjerner">${stjerneTekst(n)}</span> ${S.poeng} poeng på ${tid(sek)}.`;
    const b = beste(), gml = b[S.op.id];
    const bedre = !gml || S.poeng > gml.poeng || (S.poeng === gml.poeng && sek < gml.sek);
    if (bedre) { b[S.op.id] = { poeng: S.poeng, sek, stjerner: n }; Sim.lagre(LAGER, b); }
    $("op-slutt-rekord").textContent = bedre ? (gml ? "Ny personlig rekord!" : "Resultatet er lagret i nettleseren din.") : `Din beste: ${gml.poeng} poeng på ${tid(gml.sek)}.`;
    $("op-igjen").focus();
  });
  $("op-igjen").addEventListener("click", () => start(S.op.id));
  for (const id of ["op-tilbake", "op-tilbake2"]) $(id).addEventListener("click", () => {
    clearInterval(S.klokke);
    $("op-spill").hidden = true; $("op-liste-del").hidden = false; visListe();
  });
  visListe();
})();
