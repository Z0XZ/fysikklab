// 1845: Joules skovlhjul. Eleven leser av termometeret, slipper loddene, og sammenlikner tunge lodd, lette lodd og ingen lodd.
"use strict";
TM.stopp((() => {
  // Tallene er fra artikkelen fra 1850: to lodd på til sammen 26,32 kg, fallhøyde 63 tommer, 6,32 kg vann når karet er regnet med
  const HOYDE = 1.600, MASSE = { tung: 26.32, lett: 9.1, uten: 0 }, VANN = 6.316, C = 4186, ROM = .0072;   // ROM: det rommet varmet vannet på 35 minutter
  const steg = (v, n) => MASSE[v] * 9.81 * HOYDE * n / (VANN * C) + ROM * n / 20, FARGE = { tung: "#ffb35c", lett: "#7fd1ff", uten: "#c9d3c0" }, NAVN = { tung: "Tunge lodd", lett: "Lette lodd", uten: "Uten lodd" };
  let st = null; const klem = (a, b, c) => TM.klem(a, b, c), punkter = (v) => Object.entries(st.r[v]).map(([n, d]) => [Number(n), d]).sort((a, b) => a[0] - b[0]);
  const nok = () => punkter("tung").length >= 2 && 20 in st.r.tung && 20 in st.r.lett && 20 in st.r.uten;

  function lag(el) {
    el.innerHTML = `<div class="tm-venstre"><div class="tm-linje" role="group" aria-label="Velg lodd"><button type="button" class="tm-kn" data-v="tung">To lodd på 13,2 kg</button><button type="button" class="tm-kn" data-v="lett">To lodd på 4,6 kg</button><button type="button" class="tm-kn" data-v="uten">Uten lodd</button></div>
      <canvas id="t45-rom" role="img" aria-label="Loddene, hjulene og karet i kjelleren til Joule"></canvas>
      <div class="tm-linje"><button type="button" class="tm-kn hoved stor" id="t45-slipp"></button></div><p class="tm-raad" id="t45-raad" role="status"></p></div>
      <div class="t45-term"><canvas id="t45-term" role="img" aria-label="Termometeret, forstørret. Dra streken til toppen av kvikksølvet, eller bruk pil opp og ned."></canvas><button type="button" class="tm-kn hoved" id="t45-noter">Noter</button></div>
      <div class="t45-hoyre"><canvas id="t45-kar" role="img" aria-label="Nærbilde av karet. Det er skåret opp, så du ser skovlhjulet."></canvas><div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t45-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t45-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div></div>`;
    const $ = (s) => el.querySelector("#t45-" + s), C1 = $("rom"), C2 = $("term"), C3 = $("kar");
    let n = 0, igjen = 0, fase = null, t0 = 0, forst = null, sikte = 13.20, start = 13.03, vist = 13.03, vri = 0, ramme = 0, drar = false, U = 0, FE = 1, notert = -1;
    const raad = (t) => { $("raad").textContent = t; }, na = () => start + steg(st.v, n);
    function ny(v) { st.v = v; n = igjen = 0; fase = null; forst = null; notert = -1; start = 13.02 + Math.round(Math.random() * 8) * .005; TM.lagre(); knapp(); tabell(); raad("Les av temperaturen først. Dra den røde streken til toppen av kvikksølvet, og trykk på Noter."); }
    function knapp() {
      el.querySelectorAll("[data-v]").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.v === st.v)); b.disabled = !!fase; });
      const b = $("slipp"), ferdig = n >= 20 && notert === n; b.textContent = fase ? (st.v === "uten" ? "Vannet står i ro …" : `Loddene faller … ${n} av 20`) : ferdig ? "Nytt forsøk med friskt vann" : st.v === "uten" ? "Vent i 35 minutter" : n ? "Slipp loddene 5 ganger til" : "Slipp loddene 5 ganger"; b.disabled = !!fase || forst === null || (n >= 20 && !ferdig);
      $("noter").disabled = !!fase;
    }
    function tabell() {
      const rad = []; for (const [v, faste] of [["tung", [10, 20]], ["lett", [20]], ["uten", [20]]]) { const r = new Map(faste.map((k) => [k, null])); for (const [k, d] of punkter(v)) r.set(k, d); for (const [k, d] of [...r].sort((a, b) => a[0] - b[0])) rad.push(`<tr${v === st.v && k === n ? ' class="na"' : ""}><td>${NAVN[v]}</td><td>${v === "uten" ? "35 minutter" : `${k} fall`}</td><td>${d === null ? "" : `<b>${TM.komma(d, 3)} °C</b>`}</td></tr>`); }
      $("tab").innerHTML = `<table><thead><tr><th>Forsøk</th><th></th><th>Temperaturen steg</th></tr></thead><tbody>${rad.join("")}</tbody></table>`; $("hvorfor").hidden = !nok();
    }
    function noter() {
      if (fase) return; if (Math.abs(sikte - na()) > .016) { raad("Streken står ikke ved toppen av kvikksølvet. Flytt den, og prøv igjen."); return; }
      if (forst === null) { forst = sikte; notert = 0; raad(st.v === "uten" ? "Starttemperaturen er notert. La nå vannet stå like lenge som et forsøk med 20 fall." : "Starttemperaturen er notert. Slipp loddene."); }
      else if (n === 0) { forst = sikte; raad("Starttemperaturen er notert på nytt."); }
      else {
        st.r[st.v][n] = Math.round((sikte - forst) * 1000) / 1000; notert = n; TM.lagre(); const r = st.r, d = TM.komma(r[st.v][n], 3);
        raad(nok() ? "Notert. Nå har du nok til å lete etter en forklaring. Du kan også måle mer." : n < 20 ? `Notert: ${d} °C. Hvor mye tror du den har steget etter ${n + 5} fall?` : !(20 in r.tung) ? "Notert. Gjør forsøket med de tunge loddene også." : punkter("tung").length < 2 ? "Notert. Gjør forsøket en gang til, og les av underveis også." : !(20 in r.uten) ? "Notert. Kan det være rommet som varmer vannet? Mål uten lodd." : "Notert. Hva skjer om loddene er lettere? Mål med dem på 4,6 kg.");
      }
      knapp(); tabell();
    }
    function slipp() { if (fase || forst === null) return; if (n >= 20) { if (notert === n) ny(st.v); return; } igjen = st.v === "uten" ? 1 : 5; fase = "ned"; t0 = performance.now(); raad(st.v === "uten" ? "Karet står i ro. Ingen hjul snurrer." : "Loddene synker jevnt, fordi skovlene bremser i vannet. I virkeligheten tok hvert fall 26 sekunder."); knapp(); }
    function tegn(t, dt) {
      // Loddene: jevn fart ned, så sveives de opp igjen
      const naa = performance.now(), uten = st.v === "uten", NED = uten ? 3 : TM.rolig ? .6 : 1.15, OPP = uten ? 0 : .45; let s = 0;
      if (fase) {
        const q = (naa - t0) / 1000; if (fase === "ned") { s = Math.min(1, q / NED); if (s >= 1) { n = uten ? 20 : n + 1; igjen--; fase = "opp"; t0 = naa; knapp(); } } else { s = Math.max(0, 1 - q / Math.max(.01, OPP)); if (s <= 0) { if (igjen > 0) { fase = "ned"; t0 = naa; } else { fase = null; knapp(); tabell(); raad(n >= 20 ? "Les av termometeret, og trykk på Noter." : "Les av termometeret og noter, eller slipp loddene fem ganger til."); } } }
      }
      const maal = start + steg(st.v, n + (fase === "ned" ? s * (uten ? 20 : 1) : 0)); vist += (maal - vist) * Math.min(1, dt * 9);
      vri = s * HOYDE / .0254; if (fase === "ned" && !uten) ramme += dt * 15;
      rommet(s, uten); karet(uten); termometer();
    }
    function rommet(s, uten) {
      const [g, W, H] = TM.lerret(C1); if (!W) return; g.clearRect(0, 0, W, H); const w = Math.min(W, H * 1.5), h = w / 1.5, x0 = (W - w) / 2, y0 = (H - h) / 2, m = TID.merker.joule, P = (k) => [x0 + m[k][0] * w, y0 + m[k][1] * h], b = TM.bilde("joule"); if (TM.klar(b)) g.drawImage(b, x0, y0, w, h);
      const pm = (P("v2")[1] - P("v1")[1]) / HOYDE;   // piksler per meter
      for (const k of ["v", "h"]) {
        const [cx, cy] = P(k), R = P(k + "r")[0] - cx, hj = TM.bilde("hjul"), mr = TID.merker.hjul, d = R / (mr.r[0] - mr.c[0]); if (TM.klar(hj)) { g.save(); g.translate(cx, cy); g.rotate((k === "v" ? 1 : -1) * vri); g.drawImage(hj, -d / 2, -d / 2, d, d); g.restore(); }
        if (uten) continue;
        const l = st.v === "tung" ? "lodd13" : "lodd5", q = TID.merker[l], [lx, ly] = P(k + "1"), y = ly + s * HOYDE * pm + (st.v === "tung" ? 0 : .030 * pm), sk = pm / (q.m[1] - q.topp[1]), bi = TM.bilde(l); g.strokeStyle = "#d8c497"; g.lineWidth = Math.max(1, w * .0016); g.beginPath(); g.moveTo(lx, P(k + "0")[1] + .02 * pm); g.lineTo(lx, y + 1); g.stroke(); if (TM.klar(bi)) g.drawImage(bi, lx - q.topp[0] * sk, y - q.topp[1] * sk, sk, sk);
      }
      const px = Math.max(13, w * .019); TM.merke(g, uten ? "ingen lodd" : `${n} fall`, P("rull")[0], y0 + h * .055, px * 1.15, "#ffd27a");
    }
    function karet(uten) { const [g, W, H] = TM.lerret(C3), b = TM.bilde("kar"); if (!W || !TM.klar(b)) return; const a = b.naturalHeight, f = uten ? 0 : Math.floor(ramme) % 6, sk = Math.max(W / a, H / a), sw = W / sk, sh = H / sk; g.drawImage(b, f * a + (a - sw) / 2, (a - sh) * .42, sw, sh, 0, 0, W, H); TM.merke(g, "karet, skåret opp", W / 2, H - 16, 13); }
    function termometer() {
      const [g, W, H] = TM.lerret(C2); if (!W) return; g.clearRect(0, 0, W, H); const px = klem(W * .085, 13, 20), top = 30, bunn = H - 12, Y = (T) => bunn - (T - 13) / .4 * (bunn - top); U = bunn; FE = (bunn - top) / .4;
      g.fillStyle = "#101722"; g.beginPath(); g.roundRect(0, 0, W, H, 10); g.fill(); g.fillStyle = "#c3b69b"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${px}px ${Sim.SANS}`; g.fillText("Forstørret", W / 2, 15);
      const rx = W * .30, rw = W * .17; g.fillStyle = "#dfeef2"; g.fillRect(rx - rw, top - 8, rw * 2, H - top + 2); g.fillStyle = "#f7fbfb"; g.fillRect(rx - rw * .62, top - 8, rw * 1.24, H - top + 2);
      const k = g.createLinearGradient(rx - rw * .5, 0, rx + rw * .5, 0); k.addColorStop(0, "#7d868f"); k.addColorStop(.35, "#e9eef2"); k.addColorStop(1, "#6b737c"); g.fillStyle = k; const my = Y(vist); g.beginPath(); g.moveTo(rx - rw * .5, H - 6); g.lineTo(rx - rw * .5, my + 4); g.quadraticCurveTo(rx, my - 4, rx + rw * .5, my + 4); g.lineTo(rx + rw * .5, H - 6); g.fill();
      for (let i = 0; i <= 40; i++) { const T = 13 + i / 100, y = Y(T), stor = i % 5 === 0; g.strokeStyle = "#f4ead6"; g.lineWidth = stor ? 1.6 : 1; g.beginPath(); g.moveTo(rx + rw + 3, y); g.lineTo(rx + rw + (stor ? 16 : 9), y); g.stroke(); if (stor) { g.fillStyle = "#f4ead6"; g.textAlign = "left"; g.font = `600 ${px}px ${Sim.SANS}`; g.fillText(TM.komma(T, 2), rx + rw + 20, y); } }
      const sy = Y(sikte); g.strokeStyle = "#ff5a45"; g.lineWidth = 2; g.beginPath(); g.moveTo(4, sy); g.lineTo(W - 4, sy); g.stroke(); const o = sy > H - 36 ? -15 : 15; g.fillStyle = "#ff5a45"; g.beginPath(); g.roundRect(W - px * 4.7 - 4, sy + (o > 0 ? 2 : -2 - px * 1.6), px * 4.7, px * 1.6, 5); g.fill(); g.fillStyle = "#1c0803"; g.textAlign = "center"; g.font = `700 ${px * 1.08}px ${Sim.SANS}`; g.fillText(TM.komma(sikte, 3), W - px * 2.35 - 4, sy + (o > 0 ? 2.5 + px * .8 : -1.5 - px * .8));
    }
    const flytt = (e) => { const r = C2.getBoundingClientRect(); sikte = klem(Math.round((13 + (U - (e.clientY - r.top)) / FE) * 1000) / 1000, 13, 13.4); };
    C2.addEventListener("pointerdown", (e) => { drar = true; C2.setPointerCapture(e.pointerId); flytt(e); }); C2.addEventListener("pointermove", (e) => { if (drar) flytt(e); }); for (const n_ of ["pointerup", "pointercancel"]) C2.addEventListener(n_, () => { drar = false; });
    $("noter").addEventListener("click", noter); $("slipp").addEventListener("click", slipp); el.querySelectorAll("[data-v]").forEach((b) => b.addEventListener("click", () => ny(b.dataset.v)));
    return {
      vis() { ny(st.v); vist = start; }, tegn, maal: () => na(),
      tast(e) { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); sikte = klem(Math.round((sikte + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? .01 : .001)) * 1000) / 1000, 13, 13.4); } else if (e.key === "Enter" && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); noter(); } else if (e.key === " " && !(e.target.closest && e.target.closest("button"))) { e.preventDefault(); if (!e.repeat) slipp(); } },
    };
  }

  // Tre forklaringer, hver lagt gjennom ett av punktene. Så sees det om de treffer resten.
  function modell(i) {
    const rom = st.r.uten[20] || 0, p = punkter("tung"), t20 = st.r.tung[20], n1 = p[0][0], A = p[0][1] / (1 - Math.exp(-n1 / 5));
    return [(v, n) => (v === "uten" ? 0 : (t20 - rom) * MASSE[v] / MASSE.tung * n / 20) + rom * n / 20, (v, n) => (v === "uten" ? 0 : A * (1 - Math.exp(-n * MASSE[v] / MASSE.tung / 5))), (v, n) => rom * n / 20][i];
  }
  function tegnForklar(g, W, H, i, test) {
    const { X, Y, x0, y1 } = TM.akser(g, W, H, { x: [0, 5, 10, 15, 20], y: [0, .1, .2, .3], xm: 21, ym: .36, xn: "antall fall", yn: "så mye steg temperaturen (°C)", yf: (v) => TM.komma(v, 1) }); let treff = 0, alle = 0;
    if (i !== null) for (const v of ["tung", "lett", "uten"]) { const f = modell(i); g.strokeStyle = FARGE[v]; g.lineWidth = 2.5; g.beginPath(); for (let k = 0; k <= 60; k++) g.lineTo(X(k / 3), Y(f(v, k / 3))); g.stroke(); for (const [n, d] of punkter(v)) { alle++; if (Math.abs(f(v, n) - d) < .012) treff++; } }
    ["tung", "lett", "uten"].forEach((v, k) => { for (const [n, d] of punkter(v)) { g.fillStyle = "#fff"; g.strokeStyle = FARGE[v]; g.lineWidth = 3; g.beginPath(); g.arc(X(n), Y(d), 6, 0, 7); g.fill(); g.stroke(); } g.fillStyle = FARGE[v]; g.textAlign = "left"; g.fillText(NAVN[v].toLowerCase(), x0 + 14, y1 + 14 + 22 * k); });
    const u = test.querySelector(".treff"); if (u) u.innerHTML = `Forklaringen treffer <b>${treff} av ${alle}</b> målinger.`;
  }

  return {
    aar: 1845, navn: "Joules skovlhjul", fag: "Fysikk 1", hvor: "Joule lager varme med fallende lodd", topp: "Kjelleren til Joule", bilde: "kjeller", knapp: "Gå til skovlhjulet",
    intro: `<p>Hva er varme? Mange mente at varme var et usynlig stoff, kalorikum. Det kunne flytte seg fra en ting til en annen, men ikke lages eller forsvinne.</p><p>James Prescott Joule drev et bryggeri i Salford ved Manchester og gjorde forsøk på si. Han lot to blylodd falle. De dro rundt et skovlhjul i et kar med vann. I juni 1845 viste han apparatet for britiske forskere i Cambridge.</p><p>Skovlene gnir mot vannet. Blir vannet varmere? Og er det i så fall en sammenheng mellom arbeidet loddene gjør og varmen som kommer?</p>`,
    gjett: { sp: "Gjett først: To lodd på 13 kg faller 1,6 meter tjue ganger. Hvor mye varmere blir seks liter vann?", valg: ["Omtrent 0,3 grader", "Omtrent 3 grader", "Omtrent 30 grader"] },
    lag(el, s) { st = s; st.v = st.v || "tung"; st.r = st.r || { tung: {}, lett: {}, uten: {} }; return lag(el); },
    forklar: {
      sp: "Hvor kommer varmen fra?", riktig: 0, aria: "Graf med målingene dine og kurvene til forklaringen du prøver", tegn: tegnForklar,
      valg: [
        { t: "Arbeidet fra loddene blir til varme", u: "Dobbelt så mye arbeid gir dobbelt så stor temperaturstigning. Rommet gir litt i tillegg.", hjelp: () => '<p class="treff"></p>' },
        { t: "Varmen lå i skovlene og gnis ut", u: "Da blir det mindre igjen for hvert fall, og til slutt stiger ikke temperaturen mer.", hjelp: () => '<p class="treff"></p>', feil: "Se på de tunge loddene. Temperaturen steg like mye i de siste fallene som i de første." },
        { t: "Varmen kommer fra rommet", u: "Da betyr det ikke noe om loddene faller, eller hvor tunge de er.", hjelp: () => '<p class="treff"></p>', feil: "Se på målingen uten lodd. Rommet varmet vannet litt, men mye mindre enn da loddene falt." },
      ],
    },
    slutt(s) {
      const a = s.r.tung[20] - s.r.uten[20], b = s.r.lett[20] - s.r.uten[20];
      return {
        betyr: `<p>Når vi trekker fra det rommet ga, steg temperaturen ${TM.komma(a, 2)} °C med de tunge loddene og ${TM.komma(b, 2)} °C med de lette. Forholdet er ${TM.komma(a / b, 1)}. Forholdet mellom massene er 2,9. Samme arbeid gir alltid like mye varme.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 0 ? "Du gjettet riktig: Det er bare snakk om 0,3 grader." : "Du gjettet på mer. Det er bare snakk om 0,3 grader, og derfor trengte Joule så nøyaktige termometre."}</p>`}<blockquote>Varmemengden som lages når legemer gnis mot hverandre, faste eller flytende, er alltid proporsjonal med mengden av kraft som er brukt.</blockquote><p class="tm-lite">Joule i 1850, vår oversettelse. Med «mengden av kraft» mente han det vi kaller arbeid.</p><p>Joule prøvde også med kvikksølv og med støpejern mot støpejern. Han fikk nesten samme tall hver gang. Han ville også skrive at arbeidet blir gjort om til varme, men komiteen som vurderte artikkelen, ba ham stryke det.</p>`,
        regn: { tittel: "Regn selv: Hvor mye energi trengs for å varme vann?", sp: "<p>I målingene fra 1850 var loddene 26,3 kg til sammen. De falt 1,60 m, tjue ganger. Vannet og karet svarte til 6,32 kg vann, og temperaturen steg 0,313 °C på grunn av loddene. Finn den spesifikke varmekapasiteten til vann.</p>", navn: "c =", enhet: "J/(kg·K)", sjekk: (v) => { const c = 26.3 * 9.81 * 1.6 * 20 / (6.32 * .313), naer = (x) => Math.abs(v / x - 1) < .012; return naer(c) ? "Det stemmer. I dag bruker vi 4180 J/(kg·K). Joule bommet med under én prosent." : naer(c / 1000) ? "Riktig siffer, men svaret ditt er i kJ/(kg·K). Gjør det om til J/(kg·K)." : naer(c / 20) ? "Du har regnet med ett fall. Loddene falt tjue ganger." : naer(c / 9.81) ? "Du har glemt tyngdeakselerasjonen. Arbeidet er m · g · h." : naer(c / 2) || naer(c * 2) ? "Svaret er feil med en faktor 2. Massen 26,3 kg gjelder begge loddene til sammen." : "Ikke helt. Sett arbeidet fra loddene, m · g · h ganger antall fall, lik varmen c · m · ΔT i vannet."; } },
        videre: [["sim/berg-og-dal", "Simulering: Berg-og-dal-bane"], ["opplegg/energi-skraaplan", "Forsøk: Energibevaring på skråplan"]],
      };
    },
    aerlig: ["Masse, fallhøyde, 20 fall, vannmengde og temperaturstigning er fra artikkelen Joule trykte i 1850. I 1845 brukte han lettere lodd og et høyere fall, og resultatet var mindre nøyaktig.", "Joule brukte Fahrenheit. Vi har regnet om til Celsius.", "De lette loddene brukte han i noen av de andre målingene, ikke med vann. Her får du prøve dem med vann.", "Loddene faller mye fortere her enn i kjelleren, der hvert fall tok 26 sekunder. Et forsøk med 20 fall tok 35 minutter.", "Karet var lukket. Vi har skåret det opp så du ser skovlene. Rommet og formen på bordet er funnet på.", "Joule gjorde flere små rettelser, for eksempel for friksjon i hjulene. De er ikke med her."],
    kilder: [["https://archive.org/details/scientificpapers01joul", "The Scientific Papers of James Prescott Joule, bind 1 (1884)", "Foredraget i 1845, og artikkelen fra 1850 med apparatet, målingene, sitatet og fotnoten om komiteen (side 202–204 og 298–328)"], ["https://en.wikipedia.org/wiki/James_Prescott_Joule", "Wikipedia: James Prescott Joule", "Bakgrunnen hans"], ["https://en.wikipedia.org/wiki/Caloric_theory", "Wikipedia: Caloric theory", "Hva folk mente om varme før Joule"]],
  };
})());
