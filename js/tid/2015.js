// 2015: LIGO. Eleven legger de to virkelige målingene oppå hverandre, finner tidsforskjellen og måler hvordan frekvensen øker.
"use strict";
TM.stopp((() => {
  // TID.ligo: målingene fra Hanford (H) og Livingston (L), i enheter på 10⁻²¹. Livingston fikk signalet 6,9 ms først, og er speilvendt på grunn av hvordan armene peker.
  const T0 = .285, T1 = .440, TOPP = [.3372, .3622, .3828, .4018, .4143, .4231, .4280], BUNN = [.3496, .3732, .3922, .4075, .4192, .4258, .4302], klem = (a, b, c) => TM.klem(a, b, c); let st = null, midt = null;
  const D = () => TID.ligo, tid = (i) => D().t0 + i * D().dt, verdi = (l, t) => { const q = (t - D().t0) / D().dt, i = klem(Math.floor(q), 0, l.length - 2); return l[i] + (l[i + 1] - l[i]) * klem(q - i, 0, 1); };
  function middel() { if (midt) return midt; const r = D().H.map((h, i) => (h - verdi(D().L, tid(i) - .0069)) / 2), k = [0, .146, .5, .854, 1, .854, .5, .146, 0]; return (midt = r.map((_, i) => k.reduce((s, w, j) => s + w * r[klem(i + j - 4, 0, r.length - 1)], 0) / 4)); }
  const nok = () => st.dt && st.f.length >= 3 && Math.min(...st.f.map((q) => q[1])) < 60 && Math.max(...st.f.map((q) => q[1])) > 100;

  function lag(el) {
    el.innerHTML = `<canvas id="t15-graf" role="img" aria-label="Målingene fra de to detektorene. Dra i den blå kurven, eller i merkene."></canvas>
      <div class="t15-nede"><div class="t15-styr"><div class="tm-linje" id="t15-a"><label for="t15-dt">Flytt Livingston</label><input type="range" id="t15-dt" min="0" max="15" step="0.1"><b id="t15-ms"></b><button type="button" class="tm-kn" id="t15-snu">Speilvend Livingston</button></div>
      <div class="tm-linje"><button type="button" class="tm-kn hoved" id="t15-noter"></button></div><p class="tm-raad" id="t15-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t15-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t15-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div></div>`;
    const $ = (s) => el.querySelector("#t15-" + s), C = $("graf"); let ms = 0, snu = false, m = [.3372, .372], hvem = 1, drar = null, V = {}, x0 = 0, ms0 = 0;
    const raad = (t) => { $("raad").textContent = t; };
    function vis_() {
      $("a").hidden = !!st.dt; $("dt").value = ms; $("ms").textContent = `${TM.komma(ms, 1)} ms`; $("snu").setAttribute("aria-pressed", String(snu)); $("noter").textContent = st.dt ? "Noter frekvensen" : "Kurvene passer nå";
      const f = [...st.f].sort((a, b) => a[0] - b[0]); $("tab").innerHTML = `<table><tbody><tr><td>Tid mellom detektorene</td><td>${st.dt ? `<b>${TM.komma(st.dt, 1)} ms</b>` : ""}</td></tr></tbody></table><table><thead><tr><th>Tidspunkt</th><th>Tid mellom to topper</th><th>Frekvens</th></tr></thead><tbody>${Array.from({ length: Math.max(3, f.length) }, (_, i) => f[i] ? `<tr><td>${TM.komma(f[i][0], 3)} s</td><td>${TM.komma(1000 / f[i][1], 1)} ms</td><td><b>${Math.round(f[i][1])} Hz</b></td></tr>` : "<tr><td>&nbsp;</td><td></td><td></td></tr>").join("")}</tbody></table>`; $("hvorfor").hidden = !nok();
    }
    function noter() {
      if (!st.dt) {
        if (!snu || Math.abs(ms - 7.1) > .95) { raad(!snu ? "Kurvene passer ikke. Se på de store utslagene mot slutten. Når den ene går opp, går den andre ned. Hva kan du gjøre?" : "Ikke helt. Flytt den blå kurven til de store bølgene ligger oppå hverandre."); return; }
        st.dt = Math.round(ms * 10) / 10; TM.lagre(); vis_(); raad("Notert. De to kurvene viser det samme signalet. Den hvite kurven er middelverdien. Dra de røde merkene til to topper etter hverandre, og noter frekvensen."); return;
      }
      const [a, b] = [...m].sort((q, r) => q - r), treff = [TOPP, BUNN].some((l) => l.some((t, i) => i && Math.abs(a - l[i - 1]) < Math.max(.001, .12 * (t - l[i - 1])) && Math.abs(b - t) < Math.max(.001, .12 * (t - l[i - 1]))));
      if (!treff) { raad("Merkene må stå midt på to topper etter hverandre på den hvite kurven, eller to bunner. Hopp over de små hakkene."); return; }
      const t = Math.round((a + b) / 2 * 1e4) / 1e4, f = 1 / (b - a); st.f = st.f.filter((q) => Math.abs(q[0] - t) > .003); st.f.push([t, Math.round(f * 10) / 10]); st.f.sort((q, r) => q[0] - r[0]); if (st.f.length > 5) st.f.splice(2, 1); TM.lagre(); vis_();
      raad(nok() ? "Notert. Nå har du nok til å lete etter en forklaring." : t < .39 ? "Notert. Mål også lenger ute, der bølgene er størst." : "Notert. Mål på et annet sted også, både tidlig og sent i signalet.");
    }
    function tegn() {
      const [g, W, H] = TM.lerret(C); if (!W) return; const L = 14, R = W - 14, px = klem(W * .011, 13, 20), top = H * .13, bunn = H - px * 2.4, X = (t) => L + (R - L) * (t - T0) / (T1 - T0), y0 = (top + bunn) / 2, k = (bunn - top) / 2.55, Y = (v) => y0 - v * k; V = { X, L, R, inv: (x) => T0 + (x - L) / (R - L) * (T1 - T0), pr: (R - L) / (T1 - T0) }; g.fillStyle = "#060a12"; g.fillRect(0, 0, W, H);
      g.font = `600 ${px}px ${Sim.SANS}`; g.textBaseline = "middle"; g.textAlign = "center"; for (let i = 0; i <= 14; i++) { const t = .29 + .01 * i, x = X(t); g.strokeStyle = i % 5 === 1 ? "#ffffff2b" : "#ffffff12"; g.lineWidth = 1; g.beginPath(); g.moveTo(x, top - 6); g.lineTo(x, bunn); g.stroke(); if (i % 2 === 1 || W > 1100) { g.fillStyle = "#c3b69b"; g.fillText(TM.komma(t, 2), x, bunn + px * 1.1); } } g.textAlign = "right"; g.fillStyle = "#f4ead6"; g.fillText("tid (s)", R, bunn - px * .9); g.strokeStyle = "#ffffff2b"; g.beginPath(); g.moveTo(L, y0); g.lineTo(R, y0); g.stroke();
      const kurve = (f, farge, b) => { g.strokeStyle = farge; g.lineWidth = b; g.lineJoin = "round"; g.beginPath(); for (let x = L; x <= R; x += 1.5) g.lineTo(x, Y(f(V.inv(x)))); g.stroke(); }, f = st.dt; kurve((t) => verdi(D().H, t), f ? "#ffa64d66" : "#ffa64d", f ? 1.5 : 2.2); const dt = (f ? st.dt : ms) / 1000, s = f || snu ? -1 : 1; kurve((t) => s * verdi(D().L, t - dt), f ? "#5fb8ff66" : "#5fb8ff", f ? 1.5 : 2.2);
      if (f) { kurve((t) => verdi(middel(), t), "#ffffff", 3); m.forEach((q) => { g.strokeStyle = g.fillStyle = "#ff5a45"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(q), top); g.lineTo(X(q), bunn); g.stroke(); g.beginPath(); g.arc(X(q), bunn - 4, px * .6, 0, 7); g.fill(); }); const d = Math.abs(m[1] - m[0]); TM.merke(g, `${TM.komma(d * 1000, 1)} ms, ${d > .001 ? Math.round(1 / d) : "–"} Hz`, klem(X((m[0] + m[1]) / 2), px * 7, W - px * 7), top + px * .6, px, "#ffb0a4"); }
      g.textAlign = "left"; g.fillStyle = "#ffa64d"; g.fillText("Hanford", L + 4, top + px * .6); g.fillStyle = "#5fb8ff"; g.fillText(`Livingston${f || snu ? ", speilvendt" : ""}${dt ? `, flyttet ${TM.komma(dt * 1000, 1)} ms` : ""}`, L + 4 + px * 5.2, top + px * .6); g.fillStyle = "#c3b69b"; if (W > 600) g.fillText("Tida er regnet fra 14. september 2015 kl. 09.50.45 UTC", L + 4, bunn - px * .9);
    }
    const xy = (e) => e.clientX - C.getBoundingClientRect().left;
    C.addEventListener("pointerdown", (e) => { const x = xy(e); C.setPointerCapture(e.pointerId); if (st.dt) { hvem = Math.abs(x - V.X(m[0])) < Math.abs(x - V.X(m[1])) ? 0 : 1; drar = "merke"; m[hvem] = klem(V.inv(x), T0, T1); } else { drar = "kurve"; x0 = x; ms0 = ms; } });
    C.addEventListener("pointermove", (e) => { if (drar === "merke") m[hvem] = klem(V.inv(xy(e)), T0, T1); else if (drar === "kurve") { ms = Math.round(klem(ms0 + (xy(e) - x0) / V.pr * 1000, 0, 15) * 10) / 10; vis_(); } }); for (const n of ["pointerup", "pointercancel"]) C.addEventListener(n, () => { drar = null; });
    $("dt").addEventListener("input", () => { ms = Number($("dt").value); vis_(); }); $("snu").addEventListener("click", () => { snu = !snu; vis_(); }); $("noter").addEventListener("click", noter);
    return {
      vis() { vis_(); if (!st.f.length) raad(st.dt ? "Dra de røde merkene til to topper etter hverandre på den hvite kurven, og noter frekvensen." : "To detektorer målte noe samtidig. Er det det samme? Dra i den blå kurven, og prøv å få den til å passe med den oransje."); }, tegn, maal: () => [V.X, TOPP],
      tast(e) { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key], kn = e.target.closest && e.target.closest("button, input"); if (k && !(e.target.id === "t15-dt")) { e.preventDefault(); if (st.dt) m[hvem] = klem(m[hvem] + k * (e.shiftKey ? .005 : .0005), T0, T1); else { ms = Math.round(klem(ms + k * .1, 0, 15) * 10) / 10; vis_(); } } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !kn) { e.preventDefault(); hvem = 1 - hvem; } else if (e.key === "Enter" && !kn) { e.preventDefault(); noter(); } },
    };
  }

  // Frekvensen til to masser som går i spiral mot hverandre, laveste orden: f = 134 Hz · (1,21/Mc)^(5/8) · t^(−3/8). Mc er «chirp-massen» i solmasser, t tida som er igjen
  const spiral = (Mc, t) => 134 * (1.21 / Mc) ** .625 * Math.max(1e-6, .4275 - t) ** -.375;
  function tegnForklar(g, W, H, i, test) {
    if (i === 1) {
      const str = klem(W * .018, 15, 21), rad = [["Med lysfarten", .01, "10 ms", "#ffcf7a"], ["Du målte", st.dt / 1000, `${TM.komma(st.dt, 1)} ms`, "#7fd1ff"], ["Bølger gjennom jorda", 353, "omtrent 6 minutter", "#c98a6a"], ["Lyd gjennom lufta", 8800, "over 2 timer", "#c98a6a"]], X = (t) => 20 + (W - 40) * (Math.log10(t) + 3) / 7.6; g.textBaseline = "middle"; g.textAlign = "left"; g.font = `700 ${str}px ${Sim.SANS}`; g.fillStyle = "#ffd27a"; g.fillText("Så lang tid tar det mellom detektorene, 3000 km", 20, 20);
      rad.forEach(([n, t, s, f], r) => { const y = 56 + r * (H - 90) / 4, h = (H - 90) / 4 * .42; g.font = `600 ${str}px ${Sim.SANS}`; g.fillStyle = "#f4ead6"; g.fillText(n, 20, y + str * .5); g.fillStyle = f; g.fillRect(20, y + str * 1.3, X(t) - 20, h); g.fillText(s, X(t) + 10 > W - str * 9 ? 20 + str * 9 : X(t) + 10, X(t) + 10 > W - str * 9 ? y + str * .5 : y + str * 1.3 + h / 2); }); g.fillStyle = "#c3b69b"; g.textAlign = "right"; g.fillText("Søylene er i logaritmisk skala", W - 16, H - 14); return;
    }
    const { X, Y, x0, y1, str } = TM.akser(g, W, H, { x: [.32, .34, .36, .38, .4, .42], y: [0, 100, 200, 300, 400], x0v: .31, xm: .44, y0v: 0, ym: 440, xn: "tid (s)", yn: "frekvens (Hz)", xf: (v) => TM.komma(v, 2) }); let treff = 0;
    if (i !== null) { const Mc = i === 2 ? 30 : 1.22; g.save(); g.beginPath(); g.rect(x0, y1, W, Y(0) - y1); g.clip(); g.strokeStyle = "#ffcf7a"; g.lineWidth = 2.5; g.beginPath(); for (let t = .31; t < .4274; t += .0003) g.lineTo(X(t), Y(spiral(Mc, t))); g.stroke(); g.restore(); for (const [t, f] of st.f) if (Math.abs(f / spiral(Mc, t) - 1) < .27) treff++; g.fillStyle = "#c3b69b"; g.textAlign = "left"; g.fillText(i === 2 ? "sorte hull på 36 og 29 solmasser" : "nøytronstjerner på 1,4 solmasser", x0 + 14, y1 + str); }
    for (const [t, f] of st.f) { g.fillStyle = "#fff"; g.strokeStyle = "#7fd1ff"; g.lineWidth = 3; g.beginPath(); g.arc(X(t), Y(f), 6, 0, 7); g.fill(); g.stroke(); }
    const u = test.querySelector(".treff"); if (u && i !== null) u.innerHTML = `Kurven går nær <b>${treff} av ${st.f.length}</b> målinger.`;
  }

  return {
    aar: 2015, navn: "Sorte hull som smelter sammen", fag: "Fysikk 2", hvor: "LIGO hører et skjelv i rommet", topp: "LIGO i Hanford, 14. september", bilde: "ligo", knapp: "Se på signalet",
    intro: `<p>I 1916 regner Einstein seg fram til at masser som akselererer, kan lage bølger i selve rommet. Han skjønner at de må være uhyre svake.</p><p>Nesten hundre år senere står to detektorer klare i USA, 3000 km fra hverandre. Hver av dem har to armer på 4 km. Laserlys går fram og tilbake i armene. Hvis en bølge passerer, blir den ene armen litt lengre mens den andre blir litt kortere.</p><p>14. september 2015 kommer det et kort signal i begge to. Det varer i 0,2 sekunder. Er det støy, eller er det en bølge?</p>`,
    gjett: { sp: "Gjett først: Hvor mye endret en arm på 4 km seg?", valg: ["Mye mindre enn et proton", "Omtrent som et atom", "Omtrent som tykkelsen på et hårstrå"] },
    lag(el, s) { st = s; st.f = st.f || []; return lag(el); },
    forklar: {
      sp: "Hva lagde signalet?", riktig: 2, aria: "Graf med frekvensene du målte og kurven til forklaringen du prøver", tegn: tegnForklar,
      valg: [
        { t: "To nøytronstjerner", u: "De går rundt hverandre stadig fortere til de kolliderer. Hver av dem er litt tyngre enn sola.", hjelp: () => '<p class="treff"></p>', feil: "Så lette stjerner ville hatt mye høyere frekvens enn du målte." },
        { t: "En forstyrrelse på jorda", u: "Et jordskjelv eller et brak som nådde begge detektorene.", hjelp: () => "<p>Sammenlign tida du fant, med tida ulike bølger trenger.</p>", feil: "Noe som går gjennom jorda eller lufta, kan ikke komme fram på noen få millisekunder." },
        { t: "To sorte hull", u: "De er omtrent 30 ganger tyngre enn sola, og går rundt hverandre stadig fortere til de smelter sammen.", hjelp: () => '<p class="treff"></p>' },
      ],
    },
    slutt(s) {
      const f = st.f.map((q) => q[1]);
      return {
        betyr: `<p>De to detektorene så det samme, med ${TM.komma(st.dt, 1)} ms mellom. LIGO fant 6,9 ms. Det er mindre enn de 10 ms lyset trenger, så signalet kan ha gått med lysfarten på skrå gjennom jorda.</p><p>Du målte at frekvensen økte fra ${Math.round(Math.min(...f))} til ${Math.round(Math.max(...f))} Hz. Rett før slutten gikk de to massene rundt hverandre 75 ganger i sekundet, bare 350 km fra hverandre. Bare sorte hull er både tunge nok og små nok til det.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 0 ? "Du gjettet riktig: " : "Du gjettet på mer. "}Lengdeforskjellen mellom armene endret seg med omtrent 4 · 10⁻¹⁸ m. Det er rundt 1/400 av bredden til et proton.</p>`}<p>Signalet kom fra over en milliard lysår unna. Det ble kunngjort 11. februar 2016, og var første gang noen målte gravitasjonsbølger direkte.</p>`,
        regn: { tittel: "Regn selv: Hvor mye energi ble sendt ut?", sp: "<p>De sorte hullene hadde massene 36 og 29 solmasser. Det nye sorte hullet fikk 62 solmasser. Resten ble til energi i gravitasjonsbølgene. En solmasse er 1,99 · 10³⁰ kg. Bruk E = mc².</p>", navn: "E =", enhet: "· 10⁴⁷ J", sjekk: (v) => { const naer = (x) => Math.abs(v / x - 1) < .02; return naer(5.37) ? "Det stemmer. Det meste ble sendt ut på en brøkdel av et sekund. På det meste var effekten 3,6 · 10⁴⁹ W. Sola sender ut 3,8 · 10²⁶ W." : naer(1.79) ? "Det er energien fra én solmasse. Hvor mange solmasser ble borte?" : naer(5.37e47) ? "Riktig tall, men tierpotensen står alt bak feltet. Skriv bare tallet foran." : "Ikke helt. Finn først hvor mange solmasser som ble borte: 36 + 29 − 62. Gjør om til kilo, og bruk E = mc²."; } },
        videre: [["opplegg/generell-relativitet", "Økt: Generell relativitetsteori"], ["sim/lysavboyning", "Simulering: Lys som bøyes av tyngdekraften"]],
      };
    },
    aerlig: ["Kurvene er de virkelige målingene. LIGO har filtrert bort støy under 35 Hz og over 350 Hz. Vi har brukt hver fjerde verdi.", "Den hvite kurven er middelverdien av de to, jevnet ut litt.", "Livingston må speilvendes fordi armene der peker andre veier enn i Hanford.", "Kurvene i steg 3 er en enkel tilnærming som ikke gjelder helt på slutten. LIGO sammenlignet med nøyaktige beregninger.", "Tidene for bølger gjennom jorda og lufta er regnet med 8,5 km/s og 340 m/s.", "Massene har en usikkerhet på rundt 4 solmasser hver. Frekvensene er slik vi måler dem her. De er litt lavere enn ved kilden, fordi universet utvider seg.", "Landskapet og bygningene er en forenklet modell. Klokka var nesten tre om natta i Hanford da signalet kom."],
    kilder: [["https://arxiv.org/abs/1602.03837", "Abbott m.fl.: Observation of Gravitational Waves from a Binary Black Hole Merger (2016)", "Tidspunktet, tidsforskjellen, massene, avstanden og hvorfor det må være sorte hull"], ["https://gwosc.org/events/GW150914/", "Gravitational Wave Open Science Center: GW150914", "Målingene fra Hanford og Livingston (figur 1, åpne data fra LIGO, Virgo og KAGRA)"]],
  };
})());
