// Siste dråpe: krana i Nordlys. Løfter delene om bord. Panelet, styringen og tegningen. Fysikken er i draape-krana-fysikk.js, og reglene
// for åpning og stjerner er i draape-lager.js (KRAN).
(function () {
  "use strict";
  const K = window.DRAAPE_KRAN, L = window.DRAAPE_LAGER, I = window.DRAAPE_INTERIOR, TAU = Math.PI * 2, SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const N = 0.8;   // halve høyden til lasta. (lx, ly) er midten av lasta, så gulv og hyller ligger N lavere.

  // Teksten til hvert løft. tabell gir [navn, verdi]. svar er det som står når lasta ikke kommer fram.
  const T_ = (x, n = 1) => Sim.komma(x, n), KG = (x) => `${x} kg`, G = (p) => ["Tyngdeakselerasjon, g", `${T_(p.g)} m/s²`];
  const TEKST = {
    kran1: { last: "kassa", om: "Lagerkassa fra Månen skal opp på dekket. Luka lukker seg, så løft fort. Men trekker du for hardt, ryker vaieren.", hva: "Akselerasjonen oppover", hold: "Hold inne: trekk hardere og hardere", vis: (v) => `Akselerasjon ${T_(v)} m/s²`,
      tabell: (p) => [["Massen til kassa, m", KG(p.m)], G(p), ["Vaieren tåler, S", `${Sim.tall(p.S, 3)} N`], ["Høyden, h", `${T_(p.h)} m`], ["Luka lukkes etter", `${T_(p.T)} s`]],
      hint: "Hvilke krefter virker på kassa? Kraftsummen er S − mg. Bruk Newtons 2. lov, og finn akselerasjonen når snordraget er så stort som vaieren tåler.",
      svar: { roket: "Vaieren røk. Snordraget ble større enn den tåler.", slo: "Luka lukket seg før kassa var oppe. Kassa slo i luka og løsnet fra vaieren.", stengt: "Luka lukket seg lenge før kassa var oppe.", ok: "Kassa er oppe, men vaieren tåler mer. Løftet kan gå fortere." }, felt: () => [-11, 11, -2.4, 17.5] },
    kran2: { last: "plata", om: "Titanplata skal opp på hylla. Vogna stopper brått mot bufferen, og plata svinger opp. Griperen tar den der den snur, hvis høyden er riktig.", hva: "Farten til vogna", hold: "Hold inne: gi vogna fart. Slipp når farten er riktig", vis: (v) => `Fart ${T_(v)} m/s`,
      tabell: (p) => [["Massen til plata, m", KG(p.m)], G(p), ["Høyden opp til hylla, h", `${T_(p.h)} m`], ["Lengden på vaieren, L", `${T_(p.L)} m`]],
      hint: "Når vogna stopper, har plata fortsatt farten sin. Den mekaniske energien er bevart mens den svinger. Hvor er farten null?",
      svar: { kort: "Plata snudde for lavt og nådde ikke hylla.", langt: "Plata svingte for høyt, og griperen bommet.", tak: "Plata svingte helt opp i taket.", stille: "Vogna kom ikke i gang.", ok: "Griperen fikk så vidt tak i plata." }, felt: () => [-12.6, 12.4, -1.6, 13.4] },
    kran3: { last: "pumpa", om: "Pumpa skal inn under det lave taket, der krana ikke kommer til. Krana slipper den i fart ved den gule streken, og den sklir resten av veien.", hva: "Farten når krana slipper", hold: "Hold inne: gi vogna fart. Slipp når farten er riktig", vis: (v) => `Fart ${T_(v)} m/s`,
      tabell: (p) => [["Massen til pumpa, m", KG(p.m)], G(p), ["Friksjonstallet, μ", T_(p.mu, 2)], ["Strekningen til merket, s", `${T_(p.s)} m`]],
      hint: "Friksjonen μmg er den eneste kraften som bremser. Arbeidet den gjør, er like stort som bevegelsesenergien pumpa hadde.",
      svar: { stille: "Vogna kom ikke i gang.", vegg: "Pumpa smalt i veggen.", ok: "Pumpa står på plata, men ikke midt på." }, m: (s) => (s.svar.feil / 100) * s.p.s, felt: () => [-12.6, 18.2, -2.4, 9] },
    kran4: { last: "tanken", om: "Den nye tanken har ingen krok, så krana må dytte den på plass. Dra kula bakover og slipp den. Magneten i kula fester seg i tanken, vaieren kobles fra, og de sklir sammen til merket.", hva: "Høyden kula slippes fra, over laveste punkt", hold: "Hold inne: dra kula opp. Slipp når høyden er riktig", vis: (v) => `Høyde ${T_(v)} m`,
      tabell: (p) => [["Massen til kula, m₁", KG(p.m)], ["Massen til tanken, m₂", KG(p.M)], G(p), ["Friksjonstallet, μ", T_(p.mu, 2)], ["Strekningen til merket, s", `${T_(p.s)} m`]],
      hint: "Del opp i tre: Mens kula svinger, er mekanisk energi bevart. I støtet er bevegelsesmengden bevart, men ikke energien. Etterpå gjør friksjonen arbeid. Begynn gjerne bakfra.",
      svar: { stille: "Kula ble ikke løftet.", vegg: "Tanken smalt i veggen.", ok: "Tanken står på plata, men ikke midt på." }, m: (s) => (s.svar.feil / 100) * s.p.s, felt: () => [-11, 17.6, -2.8, 11.4] },
    kran5: { last: "spolen", om: "Spolen er ladd og skal slippes i farta, ned i luka. I hele sjakta er det et elektrisk felt som skyver den oppover mens den faller.", hva: "Vannrett avstand til luka når spolen slippes", hold: "Hold inne: kjør vogna. Slipp for å slippe spolen", vis: (v) => `Til luka ${T_(v)} m`,
      tabell: (p) => [["Massen til spolen, m", KG(p.m)], ["Ladningen, q", `${T_(p.q)} C`], ["Elektrisk feltstyrke, E", `${p.E} N/C`], G(p), ["Farten til vogna, v", `${T_(p.v)} m/s`], ["Fallhøyden, h", `${T_(p.h)} m`]],
      hint: "Loddrett virker tyngden mg nedover og den elektriske kraften qE oppover. Finn akselerasjonen, og så falltiden. Vannrett er farten konstant.",
      svar: { ok: "Spolen kom ned i luka, men skrapte borti kanten." }, m: (s) => s.lx, felt: () => [-15.6, 5, -2.4, 11.6] },
    kran6: { last: "tønna", om: "Drivstoffet skal over avgrunnen, dit krana ikke når. Dra tønna bakover og slipp den. Vaieren kobles fra i det laveste punktet, og tønna flyr resten av veien.", hva: "Høyden tønna slippes fra, over laveste punkt", hold: "Hold inne: dra tønna opp. Slipp når høyden er riktig", vis: (v) => `Høyde ${T_(v)} m`,
      tabell: (p) => [["Massen til tønna, m", KG(p.m)], G(p), ["Lengden på vaieren, L", `${T_(p.L)} m`], ["Fallet ned til plattformen, H", `${T_(p.H)} m`], ["Vannrett til plattformen, x", `${T_(p.x)} m`]],
      hint: "Farten i det laveste punktet kommer fra energibevaring. Derfra er det et vannrett kast: konstant fart bortover og fritt fall nedover.",
      svar: { stille: "Tønna ble ikke løftet.", ok: "Tønna landet på plattformen, men ikke midt på." }, m: (s) => (s.svar.feil / 100) * s.p.x, felt: (p) => [-9.5, 16.5, -3, p.H + p.L + 1.4] },
    kran7: { last: "spolen", om: "Generatoren til Sørlys skal prøves. Slipp spolen fra riktig høyde, så spenningen blir akkurat stor nok idet den går inn i magnetfeltet. Da måler voltmeteret.", hva: "Høyden over kanten av feltet", hold: "Hold inne: løft spolen. Slipp når høyden er riktig", vis: (v) => `Høyde ${T_(v)} m`,
      tabell: (p) => [["Massen til spolen, m", KG(p.m)], G(p), ["Antall vindinger, N", p.n], ["Magnetisk flukstetthet, B", `${T_(p.B, 2)} T`], ["Bredden på spolen, L", `${T_(p.L)} m`], ["Spenningen som trengs, ε", `${p.U} V`]],
      hint: "Bare den nederste kanten av spolen er i feltet når den går inn. Hvor stor spenning blir indusert i én vinding, og i N vindinger? Finn farten først, og så høyden.",
      svar: { stille: "Spolen ble ikke løftet.", kort: "Spenningen ble for lav.", langt: "Spenningen ble for høy, og sikringen gikk.", ok: "Spenningen var nesten riktig." }, felt: () => [-9, 9, -4.6, 13.4] },
    kran8: { last: "loddet", om: "Is har tettet røret til vanntanken. Varm opp loddet og senk det ned, så smelter det akkurat all isen. All varmen går til isen, og både loddet og vannet er 0 °C til slutt.", hva: "Temperaturen til loddet", hold: "Hold inne: varm opp. Slipp når temperaturen er riktig", vis: (v) => `${T_(v, 0)} °C`,
      tabell: (p) => [["Massen til loddet, m₁", KG(p.m1)], [`Varmekapasiteten til ${{ 450: "stål", 900: "aluminium", 390: "kopper" }[p.c1]}, c₁`, `${p.c1} J/(kg·K)`], ["Massen til isen, m₂", KG(p.m2)], ["Temperaturen i isen", `${T_(p.T, 0)} °C`], ["Varmekapasiteten til is, c₂", "2100 J/(kg·K)"], ["Smeltevarmen, l", "334 kJ/kg"]],
      hint: "Isen må først varmes opp til 0 °C, og så må den smelte. Hvor mye energi trengs til sammen? Loddet gir fra seg like mye når det kjøles ned til 0 °C.",
      svar: { stille: "Loddet ble ikke varmet opp.", kort: "Loddet ble kaldt før all isen hadde smeltet.", langt: "Loddet var for varmt. Isen smeltet, men vannet begynte å koke.", ok: "Røret er åpent, men temperaturen var ikke helt riktig." }, felt: () => [-9, 9, -4.6, 11.4] },
    kran9: { last: "batteriet", om: "Batteriet til Fyret skal opp på dekket, og der kommer truckene fort. Still inn strømmen i motoren, så batteriet er i høyde med dekket akkurat når trucken er framme. Motoren løfter med jevn fart.", hva: "Strømmen i motoren", hold: "Hold inne: øk strømmen. Slipp for å starte", vis: (v) => `Strøm ${T_(v)} A`,
      tabell: (p) => [["Massen til batteriet, m", KG(p.m)], G(p), ["Høyden opp til dekket, h", `${T_(p.h)} m`], ["Spenningen over motoren, U", `${p.U} V`], ["Virkningsgraden til motoren, η", `${T_(100 * p.eta, 0)} %`], ["Avstanden trucken kjører", `${T_(p.d)} m`], ["Farten til trucken", `${T_(p.u)} m/s`]],
      hint: "Hvor lang tid bruker trucken, og hvilken fart må batteriet da ha? Finn effekten som trengs for å løfte det med den farten. Motoren får effekten UI, men bare en del av den går til løftet.",
      svar: { stille: "Motoren fikk ikke strøm.", kort: "Batteriet var ikke oppe da trucken kom. Strømmen var for liten.", langt: "Batteriet var forbi dekket da trucken kom. Strømmen var for stor.", tak: "Batteriet gikk helt opp til sperren under krana. Strømmen var altfor stor.", ok: "Trucken fikk tak i batteriet, men det var ikke helt i høyde med dekket." }, felt: (p) => [-p.d - 6.2, 7.5, -2.4, p.h + 5.6] },
    kran10: { last: "festet", om: "Bergfestet til Fyret skal opp rampa. Krana slipper det i fart der rampa begynner, og det sklir resten av veien. Ved merket står en sperre som holder det fast.", hva: "Farten når krana slipper", hold: "Hold inne: gi vogna fart. Slipp når farten er riktig", vis: (v) => `Fart ${T_(v)} m/s`,
      tabell: (p) => [["Massen til festet, m", KG(p.m)], G(p), ["Vinkelen til rampa, α", `${p.al}°`], ["Friksjonstallet, μ", T_(p.mu, 2)], ["Strekningen langs rampa, s", `${T_(p.s)} m`]],
      hint: "To krefter bremser på vei oppover: en del av tyngden og friksjonen. Normalkraften er mindre enn mg når underlaget er skrått. Finn akselerasjonen, eller bruk arbeid og energi.",
      svar: { stille: "Vogna kom ikke i gang.", topp: "Festet fór over toppen av rampa.", ok: "Sperren holder festet, men det står ikke midt på merket." }, m: (s) => s.l - s.p.s, felt: (p) => [-12.6, Math.max(9.5, p.s * 1.25 + 2.4), -2.8, 9.4] },
    kran11: { last: "glødetråden", om: "Glødetråden til Fyret skal prøves før den settes i lykta. Varm den opp så den stråler med akkurat den effekten linsene er laget for. Tråden er tynn og rund, og den stråler som et svart legeme.", hva: "Temperaturen i glødetråden", hold: "Hold inne: varm opp. Slipp når temperaturen er riktig", vis: (v) => `${T_(v, 0)} K`,
      tabell: (p) => [["Utstrålt effekt som trengs, P", `${p.P} W`], ["Lengden på tråden, l", `${p.l} cm`], ["Diameteren på tråden, d", `${T_(p.d, 2)} mm`], ["Stefan–Boltzmann-konstanten, σ", "5,67 · 10<sup>−8</sup> W/(m²K⁴)"]],
      hint: "Tråden er en lang, tynn sylinder. Hvor stor er overflaten på siden av den? Bruk Stefan–Boltzmanns lov etterpå. Effekten vokser med T⁴, så ta med tre gjeldende siffer.",
      svar: { stille: "Tråden ble ikke varm nok til å lyse.", kort: "Tråden var for kald, så lyset ble for svakt.", langt: "Tråden var for varm. Lyset ble så sterkt at sikringen gikk.", ok: "Lyset er nesten så sterkt som det skal være." }, felt: () => [-9, 9, -3.2, 12.6] },
    kran12: { last: "lugaren", om: "Lugaren skal inn i Ringen fra siden. Krana går rundt og rundt, så lugaren svinger ut i en sirkel. Griperen tar den når sirkelen er akkurat stor nok.", hva: "Hvor fort krana går rundt", hold: "Hold inne: la krana gå fortere rundt. Slipp når farten er riktig", vis: (v) => `${T_(v)} runder/min`,
      tabell: (p) => [["Massen til lugaren, m", KG(p.m)], G(p), ["Lengden på vaieren, L", `${T_(p.L)} m`], ["Radien i sirkelen, r", `${T_(p.r)} m`]],
      hint: "Vaieren står skrått. Snordraget holder lasta oppe og gir samtidig sentripetalakselerasjonen. Tegn kreftene, finn vinkelen til vaieren, og så rundetida. Husk at svaret skal være i runder per minutt.",
      svar: { stille: "Krana sto stille.", ok: "Griperen fikk så vidt tak i lugaren." }, m: (s) => (s.svar.feil / 100) * s.p.r, felt: (p) => [-Math.max(8, p.r + 2.4), Math.max(8, p.r + 2.4), -1.4, p.L + 3.6] },
    kran13: { last: "elektronrøret", om: "Med elektronrøret skal vi se etter sprekker i laseren. Prøv det først: Elektronene går gjennom et tynt krystall, og bølgeegenskapene deres lager en ring på skjermen. Ringen skal treffe merket.", hva: "Spenningen som gir elektronene fart", hold: "Hold inne: øk spenningen. Slipp når den er riktig", vis: (v) => `${T_(v, 0)} V`,
      tabell: (p) => [["Avstanden mellom atomlagene, d", `${p.d} pm`], ["Fra krystallet til skjermen", `${p.D} cm`], ["Radien ringen skal ha", `${T_(p.y)} cm`], ["Bølgene forsterker hverandre når", "d sin α = λ"]],
      hint: "Radien og avstanden til skjermen gir vinkelen, og vinkelen gir bølgelengden. Hvilken bevegelsesmengde har et elektron med den bølgelengden? Finn den kinetiske energien, og så spenningen.",
      svar: { stille: "Elektronene fikk nesten ingen fart.", kort: "Ringen ble for liten. Spenningen var for høy, så bølgelengden ble for kort.", langt: "Ringen ble for stor. Spenningen var for lav, så bølgelengden ble for lang.", ok: "Ringen treffer nesten merket." }, felt: () => [-10.5, 10.5, -4.4, 9.4] },
    kran14: { last: "detektoren", om: "Detektoren skal prøves med ekte partikler som lever svært kort. Gi dem akkurat så stor fart at de i snitt rekker fram før de går i stykker. Bevegelsen vises ni nanosekunder per sekund.", hva: "Farten til partiklene, som en del av lysfarten c", hold: "Hold inne: øk farten. Slipp for å skyte ut partiklene", vis: (v) => `${T_(v, 3)} c`,
      tabell: (p) => [["Partikkel", p.pi ? "pion, π⁺" : "kaon, K⁺"], ["Levetid i snitt når den er i ro, t₀", `${T_(p.t0)} ns`], ["Avstanden til detektoren, s", `${T_(p.s)} m`], ["Lysfarten, c", "3,00 · 10<sup>8</sup> m/s"]],
      hint: "Partiklene lever t₀ målt med sin egen klokke. Hvor lenge lever de målt i hallen, når farten er v? Sett det inn i s = vt, og løs for v. Det er enklest å regne med v/c.",
      svar: { stille: "Partiklene kom ikke av gårde.", ok: "Detektoren så partiklene, men de fleste gikk i stykker litt for tidlig eller for sent." }, m: (s) => (s.svar.feil / 100) * s.p.s, felt: (p) => [-3.6, p.s + 3.4, -2.6 - p.s * 0.12, Math.max(6.7, p.s * 0.6)] },
  };

  function lag(o) {   // o: { T, R, beste, regn, rolig, lagreBeste(), sett(modus), ut(), medLyd(f) }
    const { T, R, beste } = o, { c, flekk, iMeter, skjerm, partikler, tilf } = T.tegner, $ = (id) => document.getElementById(id), rekke = {};
    let id = "kran1", s = K.ny(id, K.trekk(id)), igjen = 0, vist = false, etterpaa = 0, luke = 4, slo = false, stov = false;   // luke: halve åpningen i luka i det første løftet
    const kran = () => L.KRAN.find((k) => k.id === id), stengt = () => R.kranStengt(kran());

    // ---------- Panelet ----------
    function visLoft() {
      $("rs-loft").innerHTML = L.KRAN.map((k, i) => { const st = beste[k.id]?.st || [], n = st.filter(Boolean).length, las = R.kranStengt(k); return `<button type="button" data-id="${k.id}" class="${las ? "stengt" : ""}" aria-pressed="${k.id === id}" aria-label="${i + 1}. ${k.navn}. ${las || `${n} av 3 stjerner`}">${i + 1}<small aria-hidden="true">${las ? "stengt" : [0, 1, 2].map((q) => (st[q] ? "★" : "<i>★</i>")).join("")}</small></button>`; }).join("");
    }
    function visPanel() {
      const X = TEKST[id], las = stengt(), klar = s.fase === "klar", over = s.fase === "ferdig"; visLoft();
      $("rs-krana-navn").textContent = kran().navn; $("rs-krana-om").textContent = las ? `Dette løftet er stengt. ${las}.` : X.om;
      $("rs-krana-verdier").innerHTML = las ? "" : X.tabell(s.p).map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("");
      $("rs-krana-skjema").hidden = las || over; $("rs-krana-ny").hidden = las || !over; for (const d of $("rs-krana").querySelectorAll("details")) d.hidden = !!las;
      $("rs-krana-hva").textContent = X.hva; $("rs-krana-enhet").textContent = K.LOFT[id].enhet; $("rs-krana-hint").innerHTML = `<p>${X.hint}</p>`; $("rs-krana-hold").innerHTML = `${X.hold} <kbd>↑</kbd>`;
      for (const e of $("rs-krana-skjema").querySelectorAll("input, [type=submit]")) e.disabled = !klar; $("rs-krana-svar").innerHTML = over ? svar() : "";
    }
    function svar() {
      const X = TEKST[id], { ok, avvik, grunn } = s.svar, presis = ok && avvik <= 1, d = X.m?.(s), navn = X.last[0].toUpperCase() + X.last.slice(1);
      const hvorfor = X.svar[grunn] || (d !== undefined ? `${navn} kom ${T_(Math.abs(d), 1)} m for ${grunn === "langt" ? "langt" : "kort"}.` : ""), n = rekke[id] || 0;
      return `<div class="rs-svar ${presis ? "presis" : ok ? "ok" : ""}"><b>${presis ? "Presist!" : ok ? "Levert!" : "Ikke levert"}</b><p>${presis ? (n > 1 ? `${n} presise leveringer på rad.` : "Én til på rad gir tre stjerner.") : ok ? X.svar.ok : hvorfor}</p></div>`;
    }
    function ny() {
      s = K.ny(id, K.trekk(id)); igjen = 0; vist = false; luke = 4; slo = stov = false; T.partikler = []; T.ringer = []; $("rs-krana-verdi").value = ""; $("rs-krana-leses").textContent = ""; $("rs-krana-hold").classList.remove("nede"); visPanel();
    }
    const fokus = () => ($("rs-krana-skjema").hidden ? $("rs-krana-tittel") : $("rs-krana-verdi")).focus({ preventScroll: true });
    const bryt = () => { if (s.fase !== "klar" && s.fase !== "ferdig") rekke[id] = 0; };   // den som avbryter et løft, begynner på nytt med å få to på rad
    function velg(x) { bryt(); id = x; for (const d of $("rs-krana").querySelectorAll("details")) d.open = false; ny(); }
    function apne() { const neste = L.KRAN.find((k) => !R.kranStengt(k) && !beste[k.id]); o.sett("krana"); velg((neste || kran()).id); $("rs-krana").scrollTop = 0; fokus(); }
    function ut() { bryt(); s = K.ny(id, s.p); o.ut(); }
    function lesVerdi() {
      const t = $("rs-krana-verdi").value.trim(), v = o.regn(t), m = K.maks(s), e = K.LOFT[id].enhet, f = (x) => { $("rs-krana-leses").textContent = x; };
      if (!t) return f(""), 0; if (isNaN(v)) return f("Skriv et tall eller et regnestykke, for eksempel 2,5 eller 900/72."), 0; if (!(v > 0)) return f("Verdien må være større enn 0."), 0;
      if (v > m) return f(m < 1 ? `Farten må være under ${T_(m, 2)} ${e}.` : `Krana klarer høyst ${T_(m, m % 1 ? 1 : 0)} ${e}.`), 0; f(/^[\d.,]+$/.test(t) ? "" : `= ${Sim.tall(v, 3)} ${e}`); return v;
    }
    function hold() { if (s.fase !== "klar" || stengt()) return; K.hold(s); $("rs-krana-hold").classList.add("nede"); visPanel(); $("rs-krana-hold").focus({ preventScroll: true }); }
    function slipp() { K.slipp(s); $("rs-krana-hold").classList.remove("nede"); }
    function ferdig() {
      const { ok, avvik } = s.svar, presis = ok && avvik <= 1; rekke[id] = presis ? (rekke[id] || 0) + 1 : 0; vist = true; etterpaa = 0; $("rs-krana-hold").classList.remove("nede");
      if (ok) { R.levert(id, avvik, rekke[id]); o.lagreBeste(); if (presis && !o.rolig) for (let i = 0; i < 60; i++) { const a = Math.PI * (0.2 + 0.6 * Math.random()), v = 3 + 6 * Math.random(); T.partikkel({ x: s.lx + (Math.random() - 0.5) * 1.5, y: s.ly + 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, liv: 0.8 + 0.9 * Math.random(), r: 0.14 + 0.14 * Math.random(), g: 8, brems: 0.5, type: i % 3 ? "gull" : "is" }); } o.medLyd((x) => x.landet(beste[id].st.filter(Boolean).length)); } else o.medLyd((x) => x.smell());
      visPanel(); $("rs-krana-ny").focus({ preventScroll: true }); $("rs-krana-ny").scrollIntoView({ block: "nearest" });
    }
    $("rs-loft").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { velg(b.dataset.id); fokus(); } });
    $("rs-krana-verdi").addEventListener("input", lesVerdi); $("rs-krana-ny").onclick = () => { ny(); fokus(); }; $("rs-krana-ut").onclick = ut;
    $("rs-krana-skjema").addEventListener("submit", (e) => { e.preventDefault(); if (s.fase !== "klar") return; const v = lesVerdi(); if (v) { K.sett(s, v); visPanel(); $("rs-krana-hold").focus({ preventScroll: true }); } else { if (!$("rs-krana-verdi").value.trim()) $("rs-krana-leses").textContent = "Skriv inn det du har regnet ut, eller styr for hånd."; $("rs-krana-verdi").focus(); } });
    const H = $("rs-krana-hold"); H.addEventListener("pointerdown", (e) => { e.preventDefault(); H.setPointerCapture(e.pointerId); hold(); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) H.addEventListener(n, slipp); H.addEventListener("contextmenu", (e) => e.preventDefault());
    // Tastene: pil opp (alltid), eller mellomrom når eleven ikke skriver
    function tast(e, k, felt, knapp) { if (k !== "ArrowUp" && (k !== " " || felt || (knapp && knapp !== H))) return; e.preventDefault(); if (!e.repeat) hold(); }
    const tastOpp = (k) => { if (!k || k === "ArrowUp" || k === " ") slipp(); };

    // ---------- Tegningen (i meter, y oppover) ----------
    const boks = (x, y, b, h, r, f, l = 0.12) => { c.beginPath(); c.roundRect(x, y, b, h, r); c.fillStyle = f; c.fill(); if (l) { c.strokeStyle = "#0b1024"; c.lineWidth = l; c.stroke(); } };
    const lys = (x, y, r, f, a = 1) => { c.globalCompositeOperation = "lighter"; c.globalAlpha = a; c.drawImage(flekk(f), x - r, y - r, 2 * r, 2 * r); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; };
    const strek = (f, l, ...p) => { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    const bakgrunn = I.fast(), gulv = (...a) => I.gulv(c, ...a), hylle = (...a) => I.hylle(c, ...a), bjelke = (...a) => I.bjelke(c, ...a), vogn = (x, y) => { I.vogn(c, x, y); lys(x, y - 0.1, 1.4, "255 160 80", 0.4); };
    const str = () => Math.max(12, Math.min(20, T.h / 48));
    function skriv(t, x, y, f = "#f3f6ff", just = "center") { skjerm(); c.font = `650 ${str()}px ${SANS}`; c.textAlign = just; c.textBaseline = "middle"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgb(5 8 22 / .85)"; const w = c.measureText(t).width, m = just === "center" ? w / 2 : 0, u = Math.max(6 + m, Math.min(T.b - T.forskyv - 6 - w + m, T.X(x))), v = T.Y(y); c.strokeText(t, u, v); c.fillStyle = f; c.fillText(t, u, v); iMeter(); }
    function mal(x0, y0, x1, y1, t) {   // mållinje med tekst
      const f = "#7fe7ff", loddrett = x0 === x1, q = 0.3; c.setLineDash([]); strek(f, 0.07, [x0, y0], [x1, y1]); for (const [x, y] of [[x0, y0], [x1, y1]]) strek(f, 0.07, loddrett ? [x - q, y] : [x, y - q], loddrett ? [x + q, y] : [x, y + q]);
      if (loddrett) skriv(t, x0 + 0.45, (y0 + y1) / 2, f, "left"); else skriv(t, (x0 + x1) / 2, y0 - 0.75, f);
    }
    function maalplate(x, y, halv) {   // plata lasta skal stå på, med et lyst felt i midten
      c.fillStyle = "#ffcd5a"; c.fillRect(x - halv, y - 0.16, 2 * halv, 0.16); c.fillStyle = "#7dffb2"; c.fillRect(x - halv * 0.33, y - 0.16, halv * 0.66, 0.16); const p = 0.35 + 0.25 * Math.sin(T.tid * 4); for (const m of [-1, 1]) lys(x + m * halv, y, 1.1, "255 205 90", p + 0.2);
      c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, y, 0, y + 4); g.addColorStop(0, "rgb(125 255 178 / .22)"); g.addColorStop(1, "rgb(125 255 178 / 0)"); c.fillStyle = g; c.fillRect(x - halv, y, 2 * halv, 4); c.globalCompositeOperation = "source-over";
    }
    // Hallen er et ferdig bilde for hvert løft. Kameraet står stille, så det males bare på nytt når løftet eller skjermen endres.
    function hall(felt) {
      iMeter(); const [a, y1] = T.tilBane(0, 0), [b, y0] = T.tilBane(T.b, T.h); bakgrunn(c, [id, T.kam.x, T.kam.y, T.kam.h, T.forskyv, s.p.x, s.p.H, !!window.DRAAPE_LANDSKAP.foto("kran")].join(), (d) => { I.hall(d, flekk, [a, b, y0, y1], felt, +id.slice(4)); FAST[id]?.(d, s.p, felt); });
    }
    function vaier(x0, y0, x1, y1, farge = "#dbe3fa") { strek("#0b1024", 0.2, [x0, y0], [x1, y1]); strek(farge, 0.11, [x0, y0], [x1, y1]); }
    function last(hva, x, y, a = 0) { c.save(); c.translate(x, y); c.rotate(a); I.last(c, flekk, hva, T.tid); c.restore(); }   // midten i (x, y), dreid med vinkelen a
    const krok = (s, r = N) => [s.lx - r * Math.sin(s.a), s.ly + r * Math.cos(s.a)];   // der vaieren er festet på lasta
    const tau = (s, farge) => vaier(s.x, s.vy0, ...krok(s), farge);
    const stolpe = (...a) => I.stolpe(c, ...a);

    // Gulv og vegger som står stille. De males sammen med hallen.
    const FAST = {
      kran1: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -N), kran2: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -1),
      kran3(d, p, [x0, x1]) { I.gulv(d, x0 - 20, x1 + 20, -N); I.blokk(d, 1.6, 2, x1 + 20, 40, "bunn"); I.blokk(d, 17.5, -N, 40, 60); },
      kran4(d, p, [x0, x1]) { I.gulv(d, x0 - 20, x1 + 20, -N); I.blokk(d, 17, -N, 40, 60); },
      kran7(d, p, [x0, x1]) { I.gulv(d, x0 - 20, x1 + 20, -3.6); }, kran8(d, p, [x0, x1]) { I.gulv(d, x0 - 20, x1 + 20, -3.2); },
      kran9: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -N), kran10: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -N), kran11: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -1.6),
      kran12: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -1), kran13: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -3.4), kran14: (d, p, [x0, x1]) => I.gulv(d, x0 - 20, x1 + 20, -1.6),
      kran6(d, p, [x0]) { I.gulv(d, x0 - 20, 0.8, p.H - N, 60); I.gulv(d, p.x - Math.max(1.2, p.x * 0.1) - 0.4, p.x + 60, -N); },
    };
    const SCENE = {
      kran1(s, [x0, x1], dt) {
        const { h, S, T: Tl } = s.p, dekk = h - N, u = s.fase === "klar" ? 0 : Math.min(1, s.t / Tl), falt = s.slo || s.roket;
        // Luka: nesten igjen ved tiden T, og så smeller den igjen. Står kassa i åpningen, stopper lukene mot sidene av den.
        if (s.fase === "klar") luke = 4; else if (!s.lukket && !s.svar) luke = 4 - 2.4 * u; else luke = Math.max(Math.abs(s.ly - (h - 1.15)) < N + 0.1 && s.ly < h ? 1.05 : 0, luke - (s.lukket ? 11 : 5) * dt); const aapen = luke; mal(-3.2, -N, -3.2, dekk, `h = ${T_(h)} m`); bjelke(x0 - 20, x1 + 20, 16); vogn(0, 16);
        const f = s.kraft / S, sk = f > 0.8 && !o.rolig && s.fase !== "ferdig" ? 0.05 * Math.sin(T.tid * 90) : 0; if (!falt) vaier(0, 15.9, sk, s.ly + N, f > 0.93 ? "#ff6a4a" : f > 0.8 ? "#ffb35a" : "#dbe3fa"); else { vaier(0, 15.9, 0.4 * Math.sin(T.tid * 5), Math.max(12.6, dekk + 0.6)); vaier(0, s.ly + N, 0.35, s.ly + N + 0.5); }
        const topp = s.slo ? h - 2.1 : h, vri = falt ? 0.16 * Math.min(1, Math.max(0, topp - s.ly) / 1.5) * Math.min(1, s.ly / 1.5) : 0; last("kran1", 0, s.ly, vri);
        if (s.slo && !slo) { slo = true; o.medLyd((x) => x.smell()); if (!o.rolig) for (let i = 0; i < 34; i++) { const m = i % 2 ? 1 : -1; T.partikkel({ x: m * 1.1 * Math.random(), y: dekk - 0.6, vx: m * (1 + 6 * Math.random()), vy: -3 * Math.random(), liv: 0.3 + 0.5 * Math.random(), r: 0.1 + 0.08 * Math.random(), g: 8, type: i % 3 ? "ild" : "gull" }); } }
        if (falt && s.svar && !stov) { stov = true; if (!o.rolig) for (let i = 0; i < 26; i++) { const m = i % 2 ? 1 : -1; T.partikkel({ x: m * (0.6 + 0.6 * Math.random()), y: -N + 0.15, vx: m * (1 + 4 * Math.random()), vy: 0.4 + 1.2 * Math.random(), liv: 0.7 + 0.8 * Math.random(), r: 0.3, type: "royk", brems: 1.6 }); } }
        for (const m of [-1, 1]) { const a = m > 0 ? 4 : x0 - 20, b = m > 0 ? x1 + 20 : -4; hylle(a, dekk - 0.7, b - a, 0.7); const d = m > 0 ? aapen : -4; boks(d, dekk - 0.5, 4 - aapen, 0.3, 0.05, "#ffcd5a"); strek("#2a3356", 0.1, ...[0, 1].map((i) => [m * (aapen + 0.12), dekk - 0.45 + 0.2 * i])); }   // luka i dekket
        for (const m of [-1, 1]) lys(m * 4, dekk + 0.2, 1.2, u > 0.65 ? "255 90 70" : "125 255 178", 0.5 + 0.4 * Math.sin(T.tid * (4 + 10 * u)));
        return [4.6, s.ly, "left"];
      },
      kran2(s, [x0, x1]) {
        const { L: l, h } = s.p, y0 = s.vy0 - l, xh = l * Math.sin(Math.acos(1 - h / l)), y = y0 + h - N; bjelke(x0 - 20, 1.6, s.vy0); boks(1.2, s.vy0 - 0.5, 0.7, 2, 0.1, "#b3263f"); c.fillStyle = "rgb(255 170 170 / .45)"; c.fillRect(1.27, s.vy0 - 0.4, 0.12, 1.8); vogn(s.x, s.vy0);
        stolpe(xh + 2.5, -1, y - 0.4); hylle(xh - 0.6, y - 0.4, x1 + 20 - xh, 0.4); strek("rgb(127 231 255 / .35)", 0.05, [x0 - 20, y0 - N], [xh + 1, y0 - N]); mal(xh - 1.1, y0 - N, xh - 1.1, y, `h = ${T_(h)} m`);
        const ok = s.svar?.ok, g = ok ? 0 : 0.8 + 0.2 * Math.sin(T.tid * 3), n = ok ? Math.min(1, etterpaa * 1.6) : 0, lx = s.lx + 1.3 * n, ly = s.ly + (y0 + h - s.ly) * n; if (!n) tau(s); else vaier(0, s.vy0, 0.4 * Math.sin(T.tid * 3), s.vy0 - l + 1.5); last("kran2", lx, ly, s.a * (1 - n));
        const gx = ok ? lx : xh, gy = (ok ? ly : y0 + h) + N + 0.4; vaier(gx, gy + 0.3, gx, gy + 14, "#7d89ad"); I.griper(c, gx, gy, g);
        return [s.x, s.vy0 + 2.1];
      },
      kran3(s, [x0, x1]) {
        const m = s.p.s, halv = m * 0.14, y = 6.5; bjelke(x0 - 20, 0.6, y); vogn(s.x, y); strek("#ffcd5a", 0.14, [0, -N], [0, 1.6]);
        maalplate(m, -N, halv); mal(0, -N - 0.95, m, -N - 0.95, `s = ${T_(m)} m`); if (!s.sluppet) vaier(s.x, y - 0.1, s.lx, s.ly + N); else vaier(s.x, y - 0.1, s.x, y - 1.6); last("kran3", s.lx, s.ly);
        if (s.sluppet && s.v > 0.5 && Math.random() < 0.6) T.partikkel({ x: s.lx - 1, y: -N + 0.05, vx: -s.v * 0.4 * Math.random(), vy: 1.6 * Math.random(), liv: 0.35, r: 0.12, g: 5, type: "ild" }); return [s.x, y + 2.1];
      },
      kran4(s, [x0, x1]) {
        const m = s.p.s, halv = m * 0.14, tx = 1.9 + s.tx; bjelke(x0 - 20, 17, s.vy0); vogn(0, s.vy0); maalplate(1.9 + m, -N, halv); mal(1.9, -N - 0.95, 1.9 + m, -N - 0.95, `s = ${T_(m)} m`); strek("rgb(127 231 255 / .35)", 0.05, [-11, 0], [0, 0]);
        if (s.verdi > 0.2 && !s.traff) { strek("rgb(127 231 255 / .6)", 0.06, [s.lx, s.ly], [s.lx, 0]); } if (!s.traff) tau(s); else vaier(0, s.vy0, 0.4 * Math.sin(T.tid * 3), 2.4);
        last("kran4", tx, 0); last("kula", s.lx, s.ly, s.traff ? 0 : s.a); if (s.traff && s.v > 0.5 && Math.random() < 0.6) T.partikkel({ x: tx - 1, y: -N + 0.05, vx: -s.v * 0.4 * Math.random(), vy: 1.6 * Math.random(), liv: 0.35, r: 0.12, g: 5, type: "ild" }); return s.traff ? null : [s.lx, s.ly + 1.7];
      },
      kran5(s, [x0, x1]) {
        const { h } = s.p, aapning = 1.5, y = h + 1.6; c.fillStyle = "rgb(80 255 180 / .05)"; c.fillRect(x0 - 20, -N, x1 - x0 + 40, h); c.strokeStyle = "rgb(120 255 200 / .4)"; c.lineWidth = 0.07;
        for (let x = Math.floor(x0 - 6); x < x1 + 6; x += 2) for (let q = 0, n = Math.floor(h / 2.3); q < n; q++) { const v = -N + (((q * (h - 0.9)) / n + T.tid * 1.1 + Math.abs(x % 4) * 0.4) % (h - 0.9)); c.beginPath(); c.moveTo(x, v); c.lineTo(x, v + 0.9); c.moveTo(x - 0.17, v + 0.62); c.lineTo(x, v + 0.9); c.lineTo(x + 0.17, v + 0.62); c.stroke(); } skriv("E", x0 + 1, h * 0.5, "#9dffd8");
        gulv(x0 - 20, -aapning, -N); gulv(aapning, x1 + 20, -N); c.fillStyle = "#03060f"; c.fillRect(-aapning, -N - 6, 2 * aapning, 6); lys(0, -N - 1, 1.6, "125 255 178", 0.5 + 0.2 * Math.sin(T.tid * 4)); for (const m of [-1, 1]) boks(m * aapning - 0.12, -N - 0.6, 0.24, 0.6, 0.04, "#ffcd5a", 0);
        mal(3, -N, 3, h - N, `h = ${T_(h)} m`); bjelke(x0 - 20, x1 + 20, y); vogn(s.x, y); if (!s.sluppet) vaier(s.x, y - 0.1, s.lx, s.ly + N); const ned = s.svar?.ok ? -Math.min(1.7, 3 * etterpaa) : 0; last("kran5", s.lx, s.ly + ned); return [s.x, y + 2.1];
      },
      kran6(s, [x0]) {
        const { H: fall, x: m } = s.p, halv = Math.max(1.2, m * 0.1), y = fall - N; maalplate(m, -N, halv); bjelke(x0 - 20, 3, s.vy0); vogn(0, s.vy0); mal(0, -N - 1.1, m, -N - 1.1, `x = ${T_(m)} m`); mal(1.6, -N, 1.6, y, `H = ${T_(fall)} m`);
        strek("rgb(127 231 255 / .35)", 0.05, [-9, fall], [0, fall]); if (s.verdi > 0.2 && !s.sluppet) strek("rgb(127 231 255 / .6)", 0.06, [s.lx, s.ly], [s.lx, fall]); if (!s.sluppet) tau(s); else vaier(0, s.vy0, 0.4 * Math.sin(T.tid * 3), s.vy0 - 5); last("kran6", s.lx, s.ly, s.sluppet ? 0 : s.a); return s.sluppet ? null : [s.lx, s.ly + 1.7];
      },
      kran7(s, [x0, x1]) {   // spolen faller ned i feltet, som går inn i skjermen fra magnetpolen bak
        const fri = s.fase === "gaar" || s.fase === "ferdig", inne = s.svar ? 2.7 * (1 - Math.exp(-2.4 * etterpaa)) : 0, y = s.ly + N - inne, u = s.svar?.ok ? 1 : s.svar && s.svar.grunn !== "stille" ? 0.6 : 0, puls = u * Math.max(0, 1 - etterpaa / 2.5);
        boks(-3.5, -3.6, 7, 3.6, 0.1, "#28407a"); c.fillStyle = "rgb(120 170 255 / .12)"; c.fillRect(-3.4, -3.6, 6.8, 3.6); c.strokeStyle = "rgb(165 200 255 / .65)"; c.lineWidth = 0.08; for (let a = -2.8; a < 3; a += 1.12) for (let b = -3; b < -0.2; b += 1.05) { c.beginPath(); c.moveTo(a - 0.2, b - 0.2); c.lineTo(a + 0.2, b + 0.2); c.moveTo(a - 0.2, b + 0.2); c.lineTo(a + 0.2, b - 0.2); c.stroke(); }
        c.setLineDash([0.4, 0.3]); strek("#a5c8ff", 0.08, [-5.6, 0], [3.4, 0]); c.setLineDash([]); for (const m of [-1, 1]) { boks(m > 0 ? 3.4 : -4.8, -3.6, 1.4, 3.6, 0.12, "#46537f"); boks(m > 0 ? 3.4 : -4.8, -0.35, 1.4, 0.35, 0.05, "#c7d2ee"); } skriv("B", -5.4, -1.8, "#a5c8ff");
        bjelke(x0 - 20, x1 + 20, 11.4); vogn(0, 11.4); if (!fri) vaier(0, 11.3, 0, y + N + 0.1); else vaier(0, 11.3, 0.3 * Math.sin(T.tid * 3), 10); if (s.verdi > 0.15) mal(-1.9, 0, -1.9, s.fase === "ferdig" ? s.verdi : s.ly, "");
        // Ledningen til voltmeteret følger spolen
        c.strokeStyle = "#e4572e"; c.lineWidth = 0.09; c.beginPath(); c.moveTo(0.8, y); c.quadraticCurveTo(4.5, Math.min(y, 1) - 1.5, 6.1, 1.6); c.stroke(); boks(5.1, -3.6, 3, 5.6, 0.2, "#2a3356"); boks(5.4, -0.1, 2.4, 1.8, 0.12, "#eef3ff"); const vis = s.svar && s.U ? s.U : 0, vi = Math.PI * (0.9 - 0.8 * Math.min(1, vis / (s.p.U * 1.6))); strek("#7dffb2", 0.12, [6.6 + 0.85 * Math.cos(Math.PI * 0.4), 0.15 + 0.85 * Math.sin(Math.PI * 0.4)], [6.6 + 1.2 * Math.cos(Math.PI * 0.4), 0.15 + 1.2 * Math.sin(Math.PI * 0.4)]); strek("#b3263f", 0.09, [6.6, 0.15], [6.6 + 1.15 * Math.cos(vi), 0.15 + 1.15 * Math.sin(vi)]); skriv(s.svar && s.U ? `${Sim.tall(s.U, 3)} V` : "0 V", 6.6, -0.9);
        for (let i = 0; i < 3; i++) lys(5.8 + i * 0.8, -2.3, 0.9, u ? "255 214 120" : "90 110 160", u ? 0.9 : 0.25); last("kran7", 0, y); if (puls) lys(0, y - N, 2.6, "120 210 255", puls); return fri ? null : [2, y, "left"];
      },
      kran8(s, [x0, x1]) {   // loddet smelter seg ned gjennom isen i røret
        const H = 2.6, d = Math.min(1, s.dyp) * H, y = s.ly + N - d, varm = s.verdi * (s.dyp ? Math.max(0, s.kald ?? 1) : 1), u = Math.min(1, varm / 620), bunn = -H, over = s.dyp > 1;
        bjelke(x0 - 20, x1 + 20, 9.8); vogn(0, 9.8); vaier(0, 9.7, 0, y + N);
        for (const m of [-1, 1]) boks(m > 0 ? 1.35 : -1.75, bunn - 0.6, 0.4, H + 1.5, 0.05, "#6d7ba9"); c.fillStyle = "#0b1024"; c.fillRect(-1.35, bunn - 0.6, 2.7, 0.6); const g = c.createLinearGradient(-1.35, 0, 1.35, 0); g.addColorStop(0, "#d9f3ff"); g.addColorStop(0.5, "#8fcdee"); g.addColorStop(1, "#5aa2d2");
        c.fillStyle = "rgb(60 140 220 / .75)"; c.fillRect(-1.35, -d, 2.7, d); c.fillStyle = g; c.fillRect(-1.35, bunn, 2.7, H - d); strek("rgb(255 255 255 / .6)", 0.06, [-0.9, bunn + 0.2], [-0.5, bunn + (H - d) * 0.5], [-0.9, bunn + (H - d) * 0.85]); mal(-2.6, bunn, -2.6, 0, ""); skriv(s.dyp >= 0.97 ? "smeltet" : "is", -3.1, -H / 2, "#bfe9ff");
        // Ovnen: glør rundt loddet mens det varmes
        if (s.ly > 5.9 && s.verdi > 0) for (const m of [-1, 1]) for (let i = 0; i < 4; i++) { boks(m * 1.55 - 0.12, y - 0.75 + i * 0.42, 0.24, 0.24, 0.06, "#ff7a3d", 0.04); lys(m * 1.55, y - 0.63 + i * 0.42, 0.6, "255 120 50", 0.4 + 0.5 * u); }
        last("kran8", 0, y); c.save(); c.globalAlpha = Math.min(0.85, u * 1.25); boks(-0.95, y - N, 1.9, 1.35, 0.12, `rgb(255 ${Math.round(70 + 150 * u)} ${Math.round(30 + 70 * u)})`, 0); c.restore(); if (u > 0.05) lys(0, y - 0.15, 2.4, "255 130 50", 0.75 * u);
        if ((s.fase === "gaar" && s.dyp > 0 || over && s.fase === "ferdig" && etterpaa < 3) && Math.random() < 0.5) T.partikkel({ x: (Math.random() - 0.5) * 2.4, y: 0.1, vx: (Math.random() - 0.5) * 0.6, vy: 1.4 + 1.5 * Math.random(), liv: 1 + Math.random(), r: 0.22, type: "royk", brems: 0.6 });
        return s.ly > 0 ? [1.9, y, "left"] : null;
      },
      kran9(s, [x0, x1]) {   // trucken kommer på dekket, og batteriet kommer opp gjennom åpningen
        const { h, d } = s.p, dekk = h - N, topp = h + 4.2, vx = s.x - 2.75, ok = s.svar?.ok, y = ok ? s.ly + (h - s.ly) * Math.min(1, etterpaa * 2) : s.ly; bjelke(x0 - 20, x1 + 20, topp); vogn(0, topp); boks(-0.5, topp - 0.95, 1, 0.55, 0.08, "#b3263f"); if (!ok) vaier(0, topp - 0.9, 0, y + N); else vaier(0, topp - 0.9, 0.3 * Math.sin(T.tid * 3), y + N + 0.7);
        for (const m of [-1, 1]) { const a = m > 0 ? 1.45 : x0 - 20, b = m > 0 ? x1 + 20 : -1.45; hylle(a, dekk - 0.7, b - a, 0.7); lys(m * 1.45, dekk + 0.15, 1, "125 255 178", 0.5 + 0.3 * Math.sin(T.tid * 4)); } mal(2.6, -N, 2.6, dekk, `h = ${T_(h)} m`); mal(-2.75 - d, dekk - 1.3, -2.75, dekk - 1.3, `${T_(d)} m`);
        c.save(); c.translate(vx, dekk); for (const u of [-1.5, 0.1]) { c.beginPath(); c.arc(u, 0.34, 0.34, 0, TAU); c.fillStyle = "#0b1024"; c.fill(); c.beginPath(); c.arc(u, 0.34, 0.15, 0, TAU); c.fillStyle = "#9aa7cf"; c.fill(); } boks(-2.2, 0.35, 2.9, 0.95, 0.16, "#e4a92e"); boks(-1.9, 1.25, 1.4, 1.25, 0.16, "#2a3356"); boks(-1.72, 1.5, 0.95, 0.8, 0.1, "#7fe7ff", 0.05); boks(0.7, 0.05, 0.16, 2.3, 0.04, "#46537f", 0.06); boks(0.8, 0.02, 2.1, 0.13, 0.03, "#c7d2ee", 0.05); c.restore(); lys(vx + 0.5, dekk + 1, 1.6, "255 225 150", 0.45);
        // Motoren og amperemeteret nede på gulvet
        boks(3.9, -N, 3, 2.5, 0.2, "#2a3356"); boks(4.2, 0.05, 2.4, 1.35, 0.12, "#eef3ff"); const u = s.fase === "gaar" || ok ? s.verdi : s.fase === "ferdig" ? 0 : s.verdi, a = Math.PI * (0.88 - 0.76 * Math.min(1, u / 90)); strek("#b3263f", 0.09, [5.4, 0.2], [5.4 + 1.02 * Math.cos(a), 0.2 + 1.02 * Math.sin(a)]); skriv(`${T_(u)} A`, 5.4, -0.42);
        last("kran9", 0, y); return s.ly > 0 || s.fase === "gaar" ? null : [-1.6, 0.1, "right"];
      },
      kran10(s, [x0, x1]) {   // rampa, med merket og sperren tegnet langs skråplanet
        const p = s.p, al = (p.al * Math.PI) / 180, l = 1.3 * p.s + 0.6, C = Math.cos(al), S = Math.sin(al), y = 7.2, halv = p.s * 0.13; bjelke(x0 - 20, 0.6, y); vogn(s.x, y);
        c.beginPath(); c.moveTo(0, -N); c.lineTo(l * C, -N + l * S); c.lineTo(l * C, -N); c.closePath(); const g = c.createLinearGradient(0, l * S, 0, -N); g.addColorStop(0, "#5a6998"); g.addColorStop(1, "#1f2a50"); c.fillStyle = g; c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 0.12; c.stroke(); for (let q = 1.6; q < l * C - 0.3; q += 1.6) strek("rgb(8 14 36 / .5)", 0.14, [q, -N], [q, -N + (q * S) / C]);
        c.save(); c.translate(0, -N); c.rotate(al); c.fillStyle = "#c7d2ee"; c.fillRect(0, -0.12, l, 0.12); maalplate(p.s, 0, halv); if (s.svar?.ok) boks(s.l - 1.35, 0, 0.2, 0.7, 0.05, "#e4572e", 0.06); strek("#7fe7ff", 0.07, [0, -0.62], [p.s, -0.62]); for (const q of [0, p.s]) strek("#7fe7ff", 0.07, [q, -0.92], [q, -0.32]); c.restore();
        skriv(`s = ${T_(p.s)} m`, Math.max(2.4, 0.62 * p.s * C), -N - 1.05, "#7fe7ff"); c.strokeStyle = "#ffd166"; c.lineWidth = 0.08; c.beginPath(); c.arc(0, -N, 2.6, 0, al); c.stroke(); skriv(`α = ${p.al}°`, -2.9, -N - 1.05, "#ffd166", "left"); strek("#ffcd5a", 0.14, [0, -N], [0, 1.6]);
        if (!s.sluppet) vaier(s.x, y - 0.1, s.lx, s.ly + N); else vaier(s.x, y - 0.1, s.x, y - 1.6); last("kran10", s.lx, s.ly, s.a); if (s.sluppet && s.v > 0.5 && Math.random() < 0.5) T.partikkel({ x: s.lx - 0.9 * C, y: s.ly - N, vx: -s.v * 0.4 * Math.random(), vy: 1.4 * Math.random(), liv: 0.35, r: 0.12, g: 5, type: "ild" }); return [s.x, y + 2.1];
      },
      kran11(s, [x0, x1]) {   // glødetråden senkes ned mellom linsene i lykta til Fyret
        const y = s.ly + 0.9, u = Math.min(1.3, (s.verdi / 2600) ** 4), av = s.svar?.grunn === "langt" ? 0 : 1, ned = s.svar ? av : 0, rel = s.p.P ? s.P / s.p.P : 0; bjelke(x0 - 20, x1 + 20, 11.2); vogn(0, 11.2); vaier(0, 11.1, 0, y + 1.4);
        boks(-2.3, -1.6, 4.6, 0.8, 0.12, "#46537f"); for (const m of [-1, 1]) { strek("#0b1024", 0.3, [m * 2.1, -0.8], [m * 2.1, 3.6]); strek("#8f9dca", 0.17, [m * 2.1, -0.8], [m * 2.1, 3.6]); } lys(0, y, 1.6 + 2.6 * u, "255 200 110", Math.min(0.9, u) * av);
        for (const m of [-1, 1]) { c.save(); c.translate(m * 1.45, 0.9); c.scale(0.3, 1); for (const r of [1.5, 1.1, 0.7, 0.32]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = `rgb(190 230 255 / ${0.13 + 0.12 * ned * Math.min(1, u)})`; c.fill(); c.strokeStyle = "rgb(220 240 255 / .7)"; c.lineWidth = 0.09; c.stroke(); } c.restore(); }
        if (ned && s.maalt) for (const m of [-1, 1]) { const g = c.createLinearGradient(m * 1.6, 0, m * 9, 0); g.addColorStop(0, `rgb(255 225 150 / ${0.4 * Math.min(1, etterpaa * 2)})`); g.addColorStop(1, "rgb(255 225 150 / 0)"); c.fillStyle = g; c.beginPath(); c.moveTo(m * 1.6, -0.3); c.lineTo(m * 14, -1); c.lineTo(m * 14, 2.8); c.lineTo(m * 1.6, 2.1); c.fill(); }
        last("kran11", 0, y); const f = u > 0.02 ? `rgb(255 ${Math.round(90 + 150 * Math.min(1, u))} ${Math.round(30 + 190 * Math.min(1, u))})` : "#6b5a52"; c.strokeStyle = av || !s.svar ? f : "#3a3230"; c.lineWidth = 0.085; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(-0.42 + 0.014 * i, y - 0.12 + 0.17 * Math.sin(i * 0.9)); c.stroke(); if (av) lys(0, y - 0.12, 0.9, "255 190 90", Math.min(1, u * 1.3));
        boks(4.2, -1.6, 3.4, 3.3, 0.2, "#2a3356"); boks(4.55, -0.2, 2.7, 1.6, 0.12, "#eef3ff"); const vi = (q) => Math.PI * (0.9 - 0.8 * Math.min(1, q / 1.6)), r = (q, a, b) => [[5.9 + a * Math.cos(vi(q)), a * Math.sin(vi(q))], [5.9 + b * Math.cos(vi(q)), b * Math.sin(vi(q))]]; strek("#1f9d63", 0.14, ...r(1, 0.9, 1.25)); strek("#b3263f", 0.09, [5.9, 0], r(rel, 0, 1.15)[1]); skriv(s.P ? `${Sim.tall(s.P, 3)} W` : "0 W", 5.9, -0.9); return s.ly > 4.9 ? [1.3, y, "left"] : null;
      },
      kran12(s, [x0, x1]) {   // lasta går i en sirkel som ses skrått fra siden
        const { L: l, r } = s.p, yr = s.vy0 - Math.sqrt(l * l - r * r), ok = s.svar?.ok, bak = Math.sin(s.fi) > 0, R = l * Math.sin(s.a), q = 0.16; bjelke(x0 - 20, x1 + 20, s.vy0 + 0.5);
        const tegn = () => { const dy = bak ? 0.14 * R * Math.sin(s.fi) * q * 6 : 0.14 * R * Math.sin(s.fi) * q * 6, k = 1 - 0.12 * Math.sin(s.fi), X = s.lx, Y = s.ly + dy; vaier(0, s.vy0 + 0.2, X, Y + N * k); c.save(); c.translate(X, Y); c.scale(k, k); I.last(c, flekk, "kran12", T.tid); c.restore(); };
        const ring = (a, b, f, w, stiplet) => { c.save(); c.translate(0, b); c.scale(1, q); c.beginPath(); c.arc(0, 0, a, 0, TAU); c.restore(); c.setLineDash(stiplet ? [0.4, 0.3] : []); c.strokeStyle = f; c.lineWidth = w; c.stroke(); c.setLineDash([]); }; ring(r, yr, "rgb(125 255 178 / .75)", 0.08, true); if (R > 0.5 && s.fase !== "klar") ring(R, s.ly, "rgb(255 209 102 / .45)", 0.06);
        boks(-0.75, s.vy0 - 0.1, 1.5, 0.7, 0.14, "#e4572e"); for (let i = -1; i < 2; i++) { const a = s.fi + i * 1.1, z = Math.cos(a); if (Math.sin(a) < 0) boks(0.62 * z - 0.05, s.vy0 + 0.02, 0.1, 0.44, 0.02, "#ffe3a0", 0); } const g = ok ? 0 : 0.8 + 0.2 * Math.sin(T.tid * 3), gx = r, gy = yr + N + 0.4;
        if (bak && !ok) tegn(); vaier(gx, gy + 0.3, gx, gy + 14, "#7d89ad"); I.griper(c, gx, gy, g); if (!bak || ok) tegn(); mal(0, yr - 1.35, r, yr - 1.35, `r = ${T_(r)} m`); strek("rgb(127 231 255 / .3)", 0.05, [0, yr - 1.35], [0, s.vy0]); return s.svar ? null : [0, s.vy0 + 1.9];
      },
      kran13(s, [x0, x1]) {   // røret sett fra siden, og skjermen sett forfra til høyre
        const k = 6 / s.p.D, y0 = 1.6, X0 = -3, X1 = 3, yM = s.p.y * k, rr = Math.min(3.2, (s.r || 0) * k), paa = s.skutt ? Math.min(1, s.skutt / 1.6) : 0; bjelke(x0 - 20, x1 + 20, 7.6); vogn(-5.6, 7.6); vaier(-5.6, 7.5, -5.6, y0 + 1.1);
        c.beginPath(); c.moveTo(-5.2, y0 - 0.55); c.lineTo(-3.4, y0 - 0.55); c.quadraticCurveTo(-1, y0 - 1, X1 + 0.3, y0 - 2.9); c.lineTo(X1 + 0.3, y0 + 2.9); c.quadraticCurveTo(-1, y0 + 1, -3.4, y0 + 0.55); c.lineTo(-5.2, y0 + 0.55); c.closePath(); c.fillStyle = "rgb(150 215 255 / .10)"; c.fill(); c.strokeStyle = "rgb(190 230 255 / .6)"; c.lineWidth = 0.1; c.stroke(); for (const m of [-4.4, 2.4]) { boks(m - 0.5, -3.4, 1, m < 0 ? y0 + 2.7 : 1.7, 0.1, "#28335c"); }
        boks(X1 + 0.1, y0 - 2.75, 0.22, 5.5, 0.05, "#1c4a3c", 0.05); boks(X0 - 0.06, y0 - 0.45, 0.12, 0.9, 0.03, "#ffcd5a", 0.04); mal(X0, y0 - 3.55, X1, y0 - 3.55, `${s.p.D} cm`); for (const m of [-1, 1]) strek("#7dffb2", 0.12, [X1 + 0.1, y0 + m * yM], [X1 + 0.62, y0 + m * yM]);
        if (paa) { c.globalCompositeOperation = "lighter"; strek("rgb(120 225 255 / .7)", 0.09, [-5, y0], [X0, y0]); for (const m of [-1, 0, 1]) strek(`rgb(120 225 255 / ${m ? 0.5 : 0.35})`, 0.08, [X0, y0], [X1, y0 + m * rr]); c.globalCompositeOperation = "source-over"; for (let i = 0; i < 9; i++) { const u = (T.tid * 1.3 + i / 9) % 1, m = (i % 3) - 1; lys(X0 + (X1 - X0) * u, y0 + m * rr * u, 0.3, "150 235 255", 0.9); } for (const m of [-1, 0, 1]) lys(X1, y0 + m * rr, 0.6, "125 255 190", paa); }
        c.fillStyle = "#0b1024"; c.beginPath(); c.arc(7.1, y0, 2.95, 0, TAU); c.fill(); c.fillStyle = "#123a30"; c.beginPath(); c.arc(7.1, y0, 2.8, 0, TAU); c.fill(); c.save(); c.beginPath(); c.arc(7.1, y0, 2.8, 0, TAU); c.clip(); if (paa) { for (const [b, a] of [[0.5, 0.16], [0.28, 0.3], [0.1, 0.85]]) { c.strokeStyle = `rgb(150 255 200 / ${a * paa})`; c.lineWidth = b; c.beginPath(); c.arc(7.1, y0, rr, 0, TAU); c.stroke(); } lys(7.1, y0, 0.8, "170 255 210", paa); } c.restore(); c.setLineDash([0.22, 0.2]); c.strokeStyle = "#ffd166"; c.lineWidth = 0.07; c.beginPath(); c.arc(7.1, y0, yM, 0, TAU); c.stroke(); c.setLineDash([]);
        skriv("skjermen sett forfra", 7.1, y0 - 3.55, "#c7d2ee"); skriv(`skal være ${T_(s.p.y)} cm`, 7.1, y0 + 3.45, "#ffd166"); last("kran13", -5.6, y0); return [-5.6, y0 + 2.2];
      },
      kran14(s, [x0, x1]) {   // partikkelen går i røret, og de to klokkene står under
        const m = s.p.s, k = Math.max(1, m / 9), y = 0.9, over = s.fase === "ferdig", lever = !over || (s.svar.grunn === "stille" && etterpaa < 0); boks(-2, y - 0.42 * k, m + 4.6, 0.84 * k, 0.4 * k, "rgb(120 190 255 / .13)", 0.05); for (let q = 1.6; q < m - 0.8; q += 2.4) { boks(q - 0.3, y - 0.6 * k, 0.6, 1.2 * k, 0.1, "#46537f"); boks(q - 0.12, y - 0.6 * k, 0.24, 1.2 * k, 0.04, "#e4572e", 0); }
        boks(-3.2, y - 0.9 * k, 2.6, 1.8 * k, 0.25, "#2a3356"); lys(-0.6, y, 0.9 * k, "255 190 90", 0.6); mal(0, -1.75 - 0.25 * k, m, -1.75 - 0.25 * k, `s = ${T_(m)} m`); vaier(m, 40, m, y + N * k); c.save(); c.translate(m, y); c.scale(k, k); I.last(c, flekk, "kran14", T.tid); c.restore(); if (s.svar?.ok) lys(m, y, 2.4 * k, "125 255 190", Math.max(0.35, 1 - etterpaa / 2));
        if (s.fase === "gaar") { for (let i = 0; i < 7; i++) if (s.lx - i * 0.16 * k > -0.5) lys(s.lx - i * 0.16 * k, y, (0.75 - 0.08 * i) * k, "255 215 130", 0.95 - 0.13 * i); } if (over && s.svar.grunn !== "stille" && etterpaa < 1.6) { const u = etterpaa / 1.6; for (const [a, f] of [[0.5, "120 220 255"], [2.4, "255 170 120"], [-1.2, "200 160 255"]]) lys(s.lx + Math.cos(a) * u * 3 * k, y + Math.sin(a) * u * 3 * k, 0.5 * k, f, 1 - u); lys(s.lx, y, 1.6 * k * (1 - u) + 0.2, "255 240 200", 1 - u); }
        if (over && s.svar.grunn !== "stille") { c.setLineDash([0.25 * k, 0.2 * k]); strek("#ffd166", 0.07 * k, [s.lx, y - 1.5 * k], [s.lx, y + 1.5 * k]); c.setLineDash([]); } const ur = (X, Y, andel, f) => { c.beginPath(); c.arc(X, Y, 0.62 * k, 0, TAU); c.fillStyle = "#0b1024"; c.fill(); c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, 0.52 * k, Math.PI / 2, Math.PI / 2 - TAU * Math.min(0.9999, andel), true); c.closePath(); c.fillStyle = f; c.fill(); }, yu = y + 2.6 * k;
        ur(0.2, yu, s.lab / 80, "#7fe7ff"); skriv(`klokka i hallen: ${T_(s.lab)} ns`, 0.2 + 0.95 * k, yu, "#7fe7ff", "left"); ur(0.2, yu + 1.5 * k, s.egen / s.p.t0, "#ffd166"); skriv(`klokka til partikkelen: ${T_(Math.min(s.egen, s.p.t0))} ns`, 0.2 + 0.95 * k, yu + 1.5 * k, "#ffd166", "left"); return s.fase === "gaar" || over ? null : [-1.9, y + 1.5 * k];
      },
    };
    function bilde(dt) {
      if (!T.b) return; const las = stengt();
      if (s.fase !== "klar") { igjen += dt; while (igjen >= K.DT) { igjen -= K.DT; if (s.fase === "ferdig") K.etter(s, K.DT); else K.steg(s); } } if (s.fase === "ferdig") { etterpaa += dt; if (!vist) ferdig(); }
      // Kameraet: hele løftet i plassen ved siden av panelet (på mobil: over panelet)
      const f = TEKST[id].felt(s.p), h = T.b > 700 ? T.h : T.h * 0.45, k = Math.min((T.b - T.forskyv) / (f[1] - f[0]), h / (f[3] - f[2])); T.kam = { x: (f[0] + f[1]) / 2, y: (f[2] + f[3]) / 2 - (T.h - h) / (2 * k), h: T.h / k };
      if (T.b > 700) T.kam.y = Math.min(T.kam.y, f[2] + T.kam.h / 2 + 2);   // gulvet blir nederst når skjermen er høy
      c.globalAlpha = 1; hall([f[0], f[1], T.kam.y - T.kam.h / 2, T.kam.y + T.kam.h / 2]); const merke = SCENE[id](s, f, dt); partikler(); iMeter();
      if (merke && !las && s.fase !== "ferdig" && (s.fase !== "klar" || id === "kran5")) skriv(TEKST[id].vis(s.verdi), merke[0], merke[1], "#ffd166", merke[2]);
      skjerm(); if (las) { c.fillStyle = "rgb(4 7 20 / .72)"; c.fillRect(0, 0, T.b, T.h); }
      const v = c.createRadialGradient(T.b / 2, T.h / 2, T.h * 0.4, T.b / 2, T.h / 2, Math.hypot(T.b, T.h) * 0.6); v.addColorStop(0, "rgb(2 4 14 / 0)"); v.addColorStop(1, "rgb(2 4 14 / .6)"); c.fillStyle = v; c.fillRect(0, 0, T.b, T.h);
    }
    return { apne, ut, bilde, tast, tastOpp, velg, get s() { return s; }, get id() { return id; } };
  }
  window.DRAAPE_KRANA = { lag, TEKST };
})();
