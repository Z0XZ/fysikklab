// Siste dråpe: krana i Nordlys. Løfter delene om bord. Panelet, styringen og tegningen. Fysikken er i draape-krana-fysikk.js, og reglene
// for åpning og stjerner er i draape-lager.js (KRAN).
(function () {
  "use strict";
  const K = window.DRAAPE_KRAN, L = window.DRAAPE_LAGER, TAU = Math.PI * 2, SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const N = 0.8;   // halve høyden til lasta. (lx, ly) er midten av lasta, så gulv og hyller ligger N lavere.

  // Teksten til hvert løft. tabell gir [navn, verdi]. svar er det som står når lasta ikke kommer fram.
  const T_ = (x, n = 1) => Sim.komma(x, n), KG = (x) => `${x} kg`, G = (p) => ["Tyngdeakselerasjon, g", `${T_(p.g)} m/s²`];
  const TEKST = {
    kran1: { last: "kassa", om: "Lagerkassa fra Månen skal opp på dekket. Luka lukker seg, så løft fort. Men trekker du for hardt, ryker vaieren.", hva: "Akselerasjonen oppover", hold: "Hold inne: trekk hardere og hardere", vis: (v) => `Akselerasjon ${T_(v)} m/s²`,
      tabell: (p) => [["Massen til kassa, m", KG(p.m)], G(p), ["Vaieren tåler, S", `${Sim.tall(p.S, 3)} N`], ["Høyden, h", `${T_(p.h)} m`], ["Luka lukkes etter", `${T_(p.T)} s`]],
      hint: "Hvilke krefter virker på kassa? Kraftsummen er S − mg. Bruk Newtons 2. lov, og finn akselerasjonen når snordraget er så stort som vaieren tåler.",
      svar: { roket: "Vaieren røk. Snordraget ble større enn den tåler.", stengt: "Luka lukket seg før kassa var oppe.", ok: "Kassa er oppe, men vaieren tåler mer. Løftet kan gå fortere." }, felt: () => [-11, 11, -2.4, 17.5] },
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
  };

  function lag(o) {   // o: { T, R, beste, regn, rolig, lagreBeste(), sett(modus), ut(), medLyd(f) }
    const { T, R, beste } = o, { c, flekk, iMeter, skjerm, partikler, tilf } = T.tegner, $ = (id) => document.getElementById(id), rekke = {};
    let id = "kran1", s = K.ny(id, K.trekk(id)), igjen = 0, vist = false, etterpaa = 0;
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
      s = K.ny(id, K.trekk(id)); igjen = 0; vist = false; T.partikler = []; T.ringer = []; $("rs-krana-verdi").value = ""; $("rs-krana-leses").textContent = ""; $("rs-krana-hold").classList.remove("nede"); visPanel();
    }
    const fokus = () => ($("rs-krana-skjema").hidden ? $("rs-krana-tittel") : $("rs-krana-verdi")).focus({ preventScroll: true });
    const bryt = () => { if (s.fase !== "klar" && s.fase !== "ferdig") rekke[id] = 0; };   // den som avbryter et løft, begynner på nytt med å få to på rad
    function velg(x) { bryt(); id = x; for (const d of $("rs-krana").querySelectorAll("details")) d.open = false; ny(); }
    function apne() { const neste = L.KRAN.find((k) => !R.kranStengt(k) && !beste[k.id]); o.sett("krana"); velg((neste || kran()).id); $("rs-krana").scrollTop = 0; fokus(); }
    function ut() { bryt(); s = K.ny(id, s.p); o.ut(); }
    function lesVerdi() {
      const t = $("rs-krana-verdi").value.trim(), v = o.regn(t), m = K.maks(s), e = K.LOFT[id].enhet, f = (x) => { $("rs-krana-leses").textContent = x; };
      if (!t) return f(""), 0; if (isNaN(v)) return f("Skriv et tall eller et regnestykke, for eksempel 2,5 eller 900/72."), 0; if (!(v > 0)) return f("Verdien må være større enn 0."), 0;
      if (v > m) return f(`Krana klarer høyst ${T_(m, m % 1 ? 1 : 0)} ${e}.`), 0; f(/^[\d.,]+$/.test(t) ? "" : `= ${Sim.tall(v, 3)} ${e}`); return v;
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
    const metall = (y, h) => { const g = c.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, "#7d89ad"); g.addColorStop(0.25, "#46527c"); g.addColorStop(1, "#1d2647"); return g; };
    const str = () => Math.max(12, Math.min(20, T.h / 48));
    function skriv(t, x, y, f = "#f3f6ff", just = "center") { skjerm(); c.font = `650 ${str()}px ${SANS}`; c.textAlign = just; c.textBaseline = "middle"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgb(5 8 22 / .85)"; const w = c.measureText(t).width, m = just === "center" ? w / 2 : 0, u = Math.max(6 + m, Math.min(T.b - T.forskyv - 6 - w + m, T.X(x))), v = T.Y(y); c.strokeText(t, u, v); c.fillStyle = f; c.fillText(t, u, v); iMeter(); }
    function mal(x0, y0, x1, y1, t) {   // mållinje med tekst
      const f = "#7fe7ff", loddrett = x0 === x1, q = 0.3; c.setLineDash([]); strek(f, 0.07, [x0, y0], [x1, y1]); for (const [x, y] of [[x0, y0], [x1, y1]]) strek(f, 0.07, loddrett ? [x - q, y] : [x, y - q], loddrett ? [x + q, y] : [x, y + q]);
      if (loddrett) skriv(t, x0 + 0.45, (y0 + y1) / 2, f, "left"); else skriv(t, (x0 + x1) / 2, y0 - 0.75, f);
    }
    function gulv(x0, x1, y, dyp = 40) { boks(x0, y - dyp, x1 - x0, dyp, 0, metall(y - 5, 5), 0); c.fillStyle = "#0b1024"; c.fillRect(x0, y - 0.62, x1 - x0, 0.08); c.save(); c.beginPath(); c.rect(x0, y - 0.55, x1 - x0, 0.55); c.clip(); c.fillStyle = "#c79a35"; for (let x = Math.floor(x0 / 1.4) * 1.4; x < x1 + 1; x += 1.4) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 0.7, y); c.lineTo(x + 0.3, y - 0.55); c.lineTo(x - 0.4, y - 0.55); c.fill(); } c.restore(); }
    function maalplate(x, y, halv) {   // plata lasta skal stå på, med et lyst felt i midten
      c.fillStyle = "#ffcd5a"; c.fillRect(x - halv, y - 0.16, 2 * halv, 0.16); c.fillStyle = "#7dffb2"; c.fillRect(x - halv * 0.33, y - 0.16, halv * 0.66, 0.16); const p = 0.35 + 0.25 * Math.sin(T.tid * 4); for (const m of [-1, 1]) lys(x + m * halv, y, 1.1, "255 205 90", p + 0.2);
      c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, y, 0, y + 4); g.addColorStop(0, "rgb(125 255 178 / .22)"); g.addColorStop(1, "rgb(125 255 178 / 0)"); c.fillStyle = g; c.fillRect(x - halv, y, 2 * halv, 4); c.globalCompositeOperation = "source-over";
    }
    function hall([x0, x1, y0, y1]) {
      skjerm(); let g = c.createLinearGradient(0, 0, 0, T.h); g.addColorStop(0, "#0a1026"); g.addColorStop(1, "#26315a"); c.fillStyle = g; c.fillRect(0, 0, T.b, T.h); iMeter();
      const [a] = T.tilBane(0, 0), [b] = T.tilBane(T.b, 0), topp = y1 + 14;
      for (let x = Math.floor(a / 4) * 4; x < b; x += 4) { c.fillStyle = "rgb(140 165 220 / .055)"; for (let y = -30; y < topp; y += 5) c.fillRect(x + 0.12, y + 0.12, 3.76, 4.76); c.fillStyle = "rgb(140 165 220 / .1)"; c.fillRect(x - 0.09, -30, 0.18, topp + 30); }
      // To vinduer mot stjernene
      for (const m of [0.24, 0.66]) { const x = x0 + (x1 - x0) * m, y = y0 + (y1 - y0) * 0.6, r = (y1 - y0) * 0.13; c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "#040818"; c.fill(); c.clip(); lys(x + r * 0.5, y, r * 1.6, "70 90 220", 0.5); c.fillStyle = "#fff"; for (let i = 0; i < 22; i++) { c.globalAlpha = 0.3 + 0.7 * tilf(i); c.beginPath(); c.arc(x + (tilf(i + m * 50) - 0.5) * 2 * r, y + (tilf(i + 60 + m * 50) - 0.5) * 2 * r, 0.03 + 0.05 * tilf(i + 9), 0, TAU); c.fill(); } c.globalAlpha = 1; c.restore(); c.strokeStyle = "#59668f"; c.lineWidth = r * 0.16; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = "#0b1024"; c.lineWidth = 0.08; c.stroke(); }
      c.globalCompositeOperation = "lighter"; for (const m of [0.1, 0.5, 0.9]) { const x = x0 + (x1 - x0) * m; g = c.createLinearGradient(0, y1 + 1, 0, y0); g.addColorStop(0, "rgb(190 215 255 / .16)"); g.addColorStop(1, "rgb(190 215 255 / 0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x - 0.6, y1 + 3); c.lineTo(x + 0.6, y1 + 3); c.lineTo(x + 5, y0); c.lineTo(x - 5, y0); c.fill(); } c.globalCompositeOperation = "source-over";
    }
    // Bjelken vogna går på, og vogna. (x, y) er festet til vaieren.
    function bjelke(x0, x1, y) { boks(x0, y + 0.35, x1 - x0, 0.85, 0.05, "#d9a12c", 0.1); c.fillStyle = "rgb(60 35 5 / .35)"; c.fillRect(x0, y + 0.6, x1 - x0, 0.35); for (let x = Math.ceil(x0); x < x1; x += 2) strek("rgb(60 35 5 / .5)", 0.08, [x, y + 0.6], [x + 1, y + 0.95], [x + 2, y + 0.6]); }
    function vogn(x, y) { boks(x - 1.1, y - 0.1, 2.2, 0.75, 0.18, "#e4572e"); for (const m of [-0.7, 0.7]) { c.beginPath(); c.arc(x + m, y + 0.62, 0.24, 0, TAU); c.fillStyle = "#c3cce4"; c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 0.09; c.stroke(); } lys(x, y - 0.1, 1.4, "255 160 80", 0.5); }
    function vaier(x0, y0, x1, y1, farge = "#dbe3fa") { strek("#0b1024", 0.2, [x0, y0], [x1, y1]); strek(farge, 0.11, [x0, y0], [x1, y1]); }
    // Lasta med midten i (x, y), dreid med vinkelen a
    function last(hva, x, y, a = 0) {
      c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = "round";
      if (hva === "kran1") { boks(-N, -N, 2 * N, 2 * N, 0.1, "#c9853b"); for (const u of [-0.42, 0, 0.42]) strek("rgb(70 35 5 / .5)", 0.06, [u, -N], [u, N]); strek("#7a4a18", 0.2, [-0.68, -0.68], [0.68, 0.68]); c.strokeStyle = "#7a4a18"; c.lineWidth = 0.2; c.strokeRect(-0.68, -0.68, 1.36, 1.36); }
      else if (hva === "kran2") { const g = c.createLinearGradient(-1.4, 0, 1.4, 0); g.addColorStop(0, "#eef2ff"); g.addColorStop(0.5, "#9aa6c8"); g.addColorStop(1, "#dfe6fa"); boks(-1.3, -N, 2.6, 2 * N, 0.12, g); c.fillStyle = "#39415f"; for (const u of [-1.1, 1.1]) for (const v of [-0.6, 0.6]) { c.beginPath(); c.arc(u, v, 0.08, 0, TAU); c.fill(); } strek("#59648a", 0.12, [-0.6, 0], [0.6, 0], [0.25, 0.3]); strek("#59648a", 0.12, [0.6, 0], [0.25, -0.3]); }
      else if (hva === "kran3") { boks(-1.1, -N, 2.2, 0.3, 0.05, "#525c7c"); boks(-0.95, -0.5, 1.2, 1, 0.3, "#2fa38a"); boks(0.25, -0.3, 0.75, 0.6, 0.1, "#c3cce4"); boks(-0.6, 0.5, 0.5, 0.3, 0.05, "#c3cce4"); c.beginPath(); c.arc(-0.35, 0, 0.3, 0, TAU); c.fillStyle = "#0f3b34"; c.fill(); strek("#7dffb2", 0.07, [-0.35, 0], [-0.2, 0.16]); }
      else if (hva === "kula") { const g = c.createRadialGradient(-0.35, 0.4, 0.1, 0, 0, 1); g.addColorStop(0, "#c9d2ea"); g.addColorStop(0.5, "#59648a"); g.addColorStop(1, "#161d38"); c.beginPath(); c.arc(0, 0, N, 0, TAU); c.fillStyle = g; c.fill(); c.strokeStyle = "#0b1024"; c.lineWidth = 0.1; c.stroke(); c.save(); c.clip(); c.fillStyle = "#e4572e"; c.fillRect(0.45, -1, 1, 2); c.restore(); }
      else if (hva === "kran4") { boks(-0.95, -N, 1.9, 0.25, 0.04, "#39415f"); const g = c.createLinearGradient(0, -0.6, 0, N); g.addColorStop(0, "#5c6688"); g.addColorStop(0.7, "#eef2ff"); g.addColorStop(1, "#aab4cf"); boks(-1.05, -0.58, 2.1, 1.38, 0.6, g); c.fillStyle = "#ff7a3d"; c.fillRect(-0.5, -0.56, 0.16, 1.34); c.fillRect(0.36, -0.56, 0.16, 1.34); }
      else if (hva === "kran5") { lys(0, 0, 2.1, "90 255 190", 0.35 + 0.1 * Math.sin(T.tid * 5)); boks(-0.95, -N, 0.25, 1.6, 0.05, "#39415f"); boks(0.7, -N, 0.25, 1.6, 0.05, "#39415f"); for (let i = 0; i < 7; i++) boks(-0.7 + i * 0.2, -0.62, 0.2, 1.24, 0.09, i % 2 ? "#e08a3c" : "#ffb566", 0.05); }
      else { boks(-0.7, -N, 1.4, 1.6, 0.16, "#c2314a"); for (const v of [-0.35, 0.25]) { c.fillStyle = "#7d1a30"; c.fillRect(-0.72, v, 1.44, 0.12); } c.fillStyle = "#ffd166"; c.beginPath(); c.moveTo(0, 0.2); c.quadraticCurveTo(0.34, -0.12, 0, -0.3); c.quadraticCurveTo(-0.34, -0.12, 0, 0.2); c.fill(); }
      c.restore();
    }
    const krok = (s, r = N) => [s.lx - r * Math.sin(s.a), s.ly + r * Math.cos(s.a)];   // der vaieren er festet på lasta
    const tau = (s, farge) => vaier(s.x, s.vy0, ...krok(s), farge);
    const stolpe = (x, y0, y1) => { boks(x - 0.35, y0, 0.7, y1 - y0, 0.05, "#39466f"); };

    const SCENE = {
      kran1(s, [x0, x1]) {
        const { h, S, T: Tl } = s.p, dekk = h - N, u = s.fase === "klar" ? 0 : Math.min(1, s.t / Tl), aapen = s.svar && !s.svar.grunn ? 1.5 : 4 - 2.4 * u; gulv(x0 - 20, x1 + 20, -N); mal(-3.2, -N, -3.2, dekk, `h = ${T_(h)} m`); bjelke(x0 - 20, x1 + 20, 16); vogn(0, 16);
        const f = s.kraft / S, sk = f > 0.8 && !o.rolig && s.fase !== "ferdig" ? 0.05 * Math.sin(T.tid * 90) : 0; if (!s.roket) vaier(0, 15.9, sk, s.ly + N, f > 0.93 ? "#ff6a4a" : f > 0.8 ? "#ffb35a" : "#dbe3fa"); else { vaier(0, 15.9, 0.5 * Math.sin(T.tid * 5), 12.6); }
        last("kran1", s.svar?.grunn === "roket" ? 0.2 : 0, s.ly, s.svar?.grunn === "roket" ? 0.12 : 0);
        for (const m of [-1, 1]) { const a = m > 0 ? 4 : x0 - 20, b = m > 0 ? x1 + 20 : -4; boks(a, dekk - 0.7, b - a, 0.7, 0, metall(dekk - 0.7, 0.7)); const d = m > 0 ? aapen : -4; boks(d, dekk - 0.5, 4 - aapen, 0.3, 0.05, "#ffcd5a"); }   // luka i dekket
        for (const m of [-1, 1]) lys(m * 4, dekk + 0.2, 1.2, u > 0.65 ? "255 90 70" : "125 255 178", 0.5 + 0.4 * Math.sin(T.tid * (4 + 10 * u)));
        return [4.6, s.ly, "left"];
      },
      kran2(s, [x0, x1]) {
        const { L: l, h } = s.p, y0 = s.vy0 - l, xh = l * Math.sin(Math.acos(1 - h / l)), y = y0 + h - N; gulv(x0 - 20, x1 + 20, -1); bjelke(x0 - 20, 1.6, s.vy0); boks(1.2, s.vy0 - 0.5, 0.7, 2, 0.1, "#b3263f"); vogn(s.x, s.vy0);
        boks(xh - 0.6, y - 0.4, x1 + 20 - xh, 0.4, 0.05, metall(y - 0.4, 0.4)); stolpe(xh + 2.5, -1, y - 0.4); strek("rgb(127 231 255 / .35)", 0.05, [x0 - 20, y0 - N], [xh + 1, y0 - N]); mal(xh - 1.1, y0 - N, xh - 1.1, y, `h = ${T_(h)} m`);
        const ok = s.svar?.ok, g = ok ? 0 : 0.8 + 0.2 * Math.sin(T.tid * 3), n = ok ? Math.min(1, etterpaa * 1.6) : 0, lx = s.lx + 1.3 * n, ly = s.ly + (y0 + h - s.ly) * n; if (!n) tau(s); else vaier(0, s.vy0, 0.4 * Math.sin(T.tid * 3), s.vy0 - l + 1.5); last("kran2", lx, ly, s.a * (1 - n));
        const gx = ok ? lx : xh, gy = (ok ? ly : y0 + h) + N + 0.4; vaier(gx, gy + 0.3, gx, gy + 14, "#7d89ad"); boks(gx - 1.2, gy + g * 0.5, 2.4, 0.4, 0.1, "#e4572e"); for (const m of [-1, 1]) strek("#c3cce4", 0.2, [gx + m * 1.1, gy + g * 0.5 + 0.2], [gx + m * (1.45 + g * 0.3), gy - 0.4 + g * 0.4], [gx + m * (1.2 + g * 0.3), gy - 1 + g * 0.4]);
        return [s.x, s.vy0 + 2.1];
      },
      kran3(s, [x0, x1]) {
        const m = s.p.s, halv = m * 0.14, y = 6.5; gulv(x0 - 20, x1 + 20, -N); bjelke(x0 - 20, 0.6, y); boks(1.6, 2, x1 + 20, 40, 0.2, metall(2, 9)); c.fillStyle = "#ffcd5a"; c.fillRect(1.6, 2, x1 + 20, 0.18); boks(17.5, -N, 40, 60, 0, metall(-N, 12)); vogn(s.x, y); strek("#ffcd5a", 0.14, [0, -N], [0, 1.6]);
        maalplate(m, -N, halv); mal(0, -N - 0.95, m, -N - 0.95, `s = ${T_(m)} m`); if (!s.sluppet) vaier(s.x, y - 0.1, s.lx, s.ly + N); else vaier(s.x, y - 0.1, s.x, y - 1.6); last("kran3", s.lx, s.ly);
        if (s.sluppet && s.v > 0.5 && Math.random() < 0.6) T.partikkel({ x: s.lx - 1, y: -N + 0.05, vx: -s.v * 0.4 * Math.random(), vy: 1.6 * Math.random(), liv: 0.35, r: 0.12, g: 5, type: "ild" }); return [s.x, y + 2.1];
      },
      kran4(s, [x0, x1]) {
        const m = s.p.s, halv = m * 0.14, tx = 1.9 + s.tx; gulv(x0 - 20, x1 + 20, -N); bjelke(x0 - 20, x1 + 20, s.vy0); boks(17, -N, 40, 60, 0, metall(-N, 12)); vogn(0, s.vy0); maalplate(1.9 + m, -N, halv); mal(1.9, -N - 0.95, 1.9 + m, -N - 0.95, `s = ${T_(m)} m`); strek("rgb(127 231 255 / .35)", 0.05, [-11, 0], [0, 0]);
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
        const { H: fall, x: m } = s.p, halv = Math.max(1.2, m * 0.1), y = fall - N; gulv(x0 - 20, 0.8, y, 60); boks(m - halv - 0.4, -N - 40, 60, 40, 0, metall(-N - 5, 5), 0); maalplate(m, -N, halv); bjelke(x0 - 20, 3, s.vy0); vogn(0, s.vy0); mal(0, -N - 1.1, m, -N - 1.1, `x = ${T_(m)} m`); mal(1.6, -N, 1.6, y, `H = ${T_(fall)} m`);
        strek("rgb(127 231 255 / .35)", 0.05, [-9, fall], [0, fall]); if (s.verdi > 0.2 && !s.sluppet) strek("rgb(127 231 255 / .6)", 0.06, [s.lx, s.ly], [s.lx, fall]); if (!s.sluppet) tau(s); else vaier(0, s.vy0, 0.4 * Math.sin(T.tid * 3), s.vy0 - 5); last("kran6", s.lx, s.ly, s.sluppet ? 0 : s.a); return s.sluppet ? null : [s.lx, s.ly + 1.7];
      },
    };
    function bilde(dt) {
      if (!T.b) return; const las = stengt();
      if (s.fase !== "klar") { igjen += dt; while (igjen >= K.DT) { igjen -= K.DT; if (s.fase === "ferdig") K.etter(s, K.DT); else K.steg(s); } } if (s.fase === "ferdig") { etterpaa += dt; if (!vist) ferdig(); }
      // Kameraet: hele løftet i plassen ved siden av panelet (på mobil: over panelet)
      const f = TEKST[id].felt(s.p), h = T.b > 700 ? T.h : T.h * 0.45, k = Math.min((T.b - T.forskyv) / (f[1] - f[0]), h / (f[3] - f[2])); T.kam = { x: (f[0] + f[1]) / 2, y: (f[2] + f[3]) / 2 - (T.h - h) / (2 * k), h: T.h / k };
      if (T.b > 700) T.kam.y = Math.min(T.kam.y, f[2] + T.kam.h / 2 + 2);   // gulvet blir nederst når skjermen er høy
      c.globalAlpha = 1; hall([f[0], f[1], T.kam.y - T.kam.h / 2, T.kam.y + T.kam.h / 2]); const merke = SCENE[id](s, f); partikler(); iMeter();
      if (merke && !las && s.fase !== "ferdig" && (s.fase !== "klar" || id === "kran5")) skriv(TEKST[id].vis(s.verdi), merke[0], merke[1], "#ffd166", merke[2]);
      skjerm(); if (las) { c.fillStyle = "rgb(4 7 20 / .72)"; c.fillRect(0, 0, T.b, T.h); }
      const v = c.createRadialGradient(T.b / 2, T.h / 2, T.h * 0.4, T.b / 2, T.h / 2, Math.hypot(T.b, T.h) * 0.6); v.addColorStop(0, "rgb(2 4 14 / 0)"); v.addColorStop(1, "rgb(2 4 14 / .6)"); c.fillStyle = v; c.fillRect(0, 0, T.b, T.h);
    }
    return { apne, ut, bilde, tast, tastOpp, velg, get s() { return s; }, get id() { return id; } };
  }
  window.DRAAPE_KRANA = { lag, TEKST };
})();
