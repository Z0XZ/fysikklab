// 1911: gullfolien. Eleven dreier mikroskopet, teller lysblink i mørket og finner ut hvordan ladningen er fordelt i atomet.
"use strict";
TM.stopp((() => {
  // Tellingene for gull i tabell II hos Geiger og Marsden (1913): vinkel og antall blink. SK gjør dem om til blink per minutt her.
  const GM = [[150, 33.1], [135, 43.0], [120, 51.9], [105, 69.5], [75, 211], [60, 477], [45, 1435], [30, 7800]], SK = 6 / 33.1, V = GM.map((q) => q[0]), RATE = Object.fromEntries(GM.map(([v, n]) => [v, n * SK]));
  const SMAL = 20, smal = (v) => v <= 45, MINUTT = 12;   // under 60° slipper blenderen gjennom en tjuedel av strålen. Ett minutt tar 12 sekunder
  const klem = (a, b, c) => TM.klem(a, b, c); let st = null;
  const poisson = (m) => { if (m > 60) { const u = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); return Math.max(0, Math.round(m + Math.sqrt(m) * u)); } let L = Math.exp(-m), k = 0, p = 1; do { k++; p *= Math.random(); } while (p > L); return k - 1; };
  const maalt = () => V.filter((v) => st.n[v]).map((v) => { const q = st.n[v], f = smal(v) ? SMAL : 1; return [v, q.ant / q.min * f, Math.sqrt(Math.max(1, q.ant)) / q.min * f]; });
  const nok = () => { const v = maalt().map((q) => q[0]); return v.length >= 5 && Math.min(...v) <= 45 && Math.max(...v) >= 120; };

  function lag(el) {
    el.innerHTML = `<div class="tm-venstre"><canvas id="t11-boks" role="img" aria-label="Boksen sett ovenfra. Dra i mikroskopet, eller bruk pil venstre og høyre, for å velge vinkel."></canvas></div>
      <div class="t11-midt"><canvas id="t11-oye" role="img" aria-label="Skjermen sett i mikroskopet. Trykk for hvert blink."></canvas><div class="tm-linje"><button type="button" class="tm-kn" id="t11-ned" aria-label="Mindre vinkel">−</button><b id="t11-v"></b><button type="button" class="tm-kn" id="t11-opp" aria-label="Større vinkel">+</button></div>
      <button type="button" class="tm-kn hoved stor" id="t11-go"></button><button type="button" class="tm-kn" id="t11-auto"></button><p class="tm-raad" id="t11-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t11-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t11-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div>`;
    const $ = (s) => el.querySelector("#t11-" + s), C1 = $("boks"), C2 = $("oye"); let v = 60, vist = 60, kjor = null, blink = [], talt = 0, drar = false, prikk = [], spor = [], tapp = 0, B = { x: 0, y: 0, s: 1 };
    const raad = (t) => { $("raad").textContent = t; }, rate = (a) => RATE[a] / (smal(a) ? SMAL : 1);
    function knapp() {
      const selv = kjor && !kjor.auto; $("v").textContent = `${v}°`; $("go").textContent = selv ? `Blink! (${talt})` : "Tell i ett minutt"; $("go").classList.toggle("rod", !!selv); $("go").disabled = !!(kjor && kjor.auto); $("auto").disabled = !!kjor || !st.selv; $("auto").textContent = st.selv ? "La en teller gå i 10 minutter" : "Teller (tell selv først)";
      $("ned").disabled = !!kjor || v === 30; $("opp").disabled = !!kjor || v === 150;
    }
    function tabell() {
      $("tab").innerHTML = `<table><thead><tr><th>Vinkel</th><th>Talt</th><th>Blink per minutt</th></tr></thead><tbody>${V.map((a) => { const q = st.n[a], r = q && q.ant / q.min * (smal(a) ? SMAL : 1); return `<tr${a === v ? ' class="na"' : ""}><td>${a}°</td><td>${q ? `${q.ant} <small>på ${q.min} min${smal(a) ? " · 20" : ""}</small>` : ""}</td><td>${q ? `<b>${r >= 100 ? Math.round(r).toLocaleString("nb-NO") : TM.komma(r, 1)}</b>` : ""}</td></tr>`; }).join("")}</tbody></table>`; $("hvorfor").hidden = !nok();
    }
    function velg(a) { if (kjor) return; a = V.reduce((x, y) => (Math.abs(y - a) < Math.abs(x - a) ? y : x)); if (a === v) return; v = a; blink = []; knapp(); tabell(); raad(smal(v) ? "Her kommer det for mange. Blenderen slipper gjennom en tjuedel av strålen, og vi ganger med 20." : v >= 105 ? "Hit kommer bare alfapartikler som er kastet bakover av folien." : "Trykk på knappen når øynene dine er klare."); }
    function start(auto) {
      if (kjor) return; const min = auto ? 10 : 1, tid = auto ? 5 : MINUTT, n = poisson(rate(v) * min); kjor = { auto, min, tid, t0: performance.now(), n, tider: Array.from({ length: n }, () => Math.random() * (tid - .3) + .1).sort((a, b) => a - b), i: 0 }; talt = 0; knapp();
      raad(auto ? "Telleren går." : "Trykk på knappen, mellomrom eller i mikroskopet for hvert blink.");
    }
    function ferdig() {
      const k = kjor; kjor = null; const ant = k.auto ? k.n : talt;
      if (!k.auto && Math.abs(ant - k.n) > Math.max(2, .3 * k.n)) { raad(rate(v) > 45 ? `Du telte ${ant}, men det kom ${k.n}. Så mange klarer ikke øyet å telle. ${st.selv ? "Bruk telleren her." : "Tell selv ved en større vinkel først."}` : `Du telte ${ant}, men det kom ${k.n}. Målingen er ikke notert. Prøv igjen.`); knapp(); return; }
      const q = st.n[v] = st.n[v] || { ant: 0, min: 0 }; q.ant += ant; q.min += k.min; if (!k.auto) st.selv = true; TM.lagre(); knapp(); tabell(); const m = maalt().map((x) => x[0]);
      raad(nok() ? "Notert. Nå har du nok til å lete etter en forklaring. Du kan også måle flere vinkler." : !k.auto && m.length < 2 ? `Notert: ${ant} blink. Nå kan du la en teller gjøre resten. Velg en ny vinkel.` : Math.max(...m) < 120 ? "Notert. Går det an at noen blir kastet nesten rett tilbake? Prøv en vinkel over 90°." : Math.min(...m) > 45 ? "Notert. Hvor mange kommer ved små vinkler, som 30° og 45°?" : "Notert. Ta med minst fem vinkler.");
    }
    const tell = () => { talt++; tapp = performance.now(); knapp(); }, trykk = () => { if (!kjor) start(false); else if (!kjor.auto) tell(); };
    function tegn(t, dt) {
      vist += (v - vist) * Math.min(1, dt * 9); const naa = performance.now();
      if (kjor) { const q = (naa - kjor.t0) / 1000; while (kjor.i < kjor.n && kjor.tider[kjor.i] <= q) { kjor.i++; if (blink.length < 60) { const r = Math.sqrt(Math.random()) * .86, a = Math.random() * 6.283; blink.push([r * Math.cos(a), r * Math.sin(a), naa, .75 + Math.random() * .5]); } if (spor.length < 10) spor.push(naa); } if (q >= kjor.tid) ferdig(); }
      blink = blink.filter((b) => naa - b[2] < 320); spor = spor.filter((s) => naa - s < 350); boksen(naa, dt); oyet(naa);
    }
    function boksen(naa, dt) {
      const [g, W, H] = TM.lerret(C1); if (!W) return; g.clearRect(0, 0, W, H); const s = Math.min(W, H), x0 = (W - s) / 2, y0 = (H - s) / 2, b = TM.bilde("boks"), m = TM.bilde("mikro"), M = TID.merker.boks, cx = x0 + M.c[0] * s, cy = y0 + M.c[1] * s, cm = (M.r[0] - M.c[0]) * s / 1.6, a = vist * Math.PI / 180; B = { x: cx, y: cy, s };
      g.save(); g.beginPath(); g.roundRect(x0, y0, s, s, 12); g.clip(); if (TM.klar(b)) g.drawImage(b, x0, y0, s, s);
      // Alfapartiklene: nesten alle går rett gjennom
      if (!TM.rolig) { if (prikk.length < (smal(v) ? 5 : 34)) prikk.push([-2.05 + Math.random() * 6, (Math.random() - .5) * .34]); for (const p of prikk) p[0] += dt * 9; prikk = prikk.filter((p) => p[0] < 3.9); }
      g.fillStyle = "rgba(255,236,160,.10)"; g.beginPath(); g.moveTo(cx - 2.0 * cm, cy - .05 * cm); g.lineTo(cx + 4 * cm, cy - .26 * cm); g.lineTo(cx + 4 * cm, cy + .26 * cm); g.lineTo(cx - 2.0 * cm, cy + .05 * cm); g.fill(); g.fillStyle = "#ffe9a8"; for (const [x, y] of prikk) { g.beginPath(); g.arc(cx + x * cm, cy + y * (x + 2.4) / 4 * cm, Math.max(1.1, s * .0022), 0, 7); g.fill(); }
      for (const q of spor) { const f = 1 - (naa - q) / 350; g.strokeStyle = `rgba(150,255,170,${f * .9})`; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 1.6 * cm * Math.cos(a), cy - 1.6 * cm * Math.sin(a)); g.stroke(); }
      if (TM.klar(m)) { g.save(); g.translate(cx, cy); g.rotate(-a); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = s * .02; g.drawImage(m, -M.c[0] * s, -M.c[1] * s, s, s); g.restore(); }
      const px = klem(s * .028, 12, 20), R = 5.05 * cm; g.strokeStyle = "#ffd27a"; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 1.15 * cm, -a, 0); g.stroke(); TM.merke(g, `${v}°`, cx + 1.65 * cm * Math.cos(a / 2) + (v > 100 ? .15 * cm : 0), cy - 1.55 * cm * Math.sin(a / 2) - (v < 50 ? px * -.1 : 0), px * 1.1, "#ffd27a");
      TM.merke(g, "kilden i bly", cx - 3.0 * cm, cy + .95 * cm, px); TM.merke(g, "gullfolie", cx, cy + 1.05 * cm, px); TM.merke(g, "de fleste går rett fram", cx + 2.0 * cm, cy + 1.95 * cm, px * .92); if (!kjor) TM.merke(g, "Dra i mikroskopet", klem(cx + R * 1.12 * Math.cos(a), x0 + px * 6, x0 + s - px * 6), Math.max(y0 + px * 1.2, cy - R * 1.12 * Math.sin(a) + (Math.sin(a) > .8 ? 0 : -px * 2.2)), px, "#ffd27a"); g.restore();
    }
    function oyet(naa) {
      const [g, W, H] = TM.lerret(C2); if (!W) return; g.clearRect(0, 0, W, H); const R = Math.min(W, H) / 2 - 4, cx = W / 2, cy = H / 2; g.fillStyle = "#000"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.save(); g.clip(); const q = g.createRadialGradient(cx, cy, 0, cx, cy, R); q.addColorStop(0, kjor ? "#0a1610" : "#0c1a22"); q.addColorStop(1, "#020403"); g.fillStyle = q; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      for (const [x, y, t0, s] of blink) { const f = 1 - (naa - t0) / 320, r = R * .085 * s, e = g.createRadialGradient(cx + x * R, cy + y * R, 0, cx + x * R, cy + y * R, r); e.addColorStop(0, `rgba(235,255,235,${f})`); e.addColorStop(.25, `rgba(150,255,165,${f * .85})`); e.addColorStop(1, "rgba(80,220,110,0)"); g.fillStyle = e; g.beginPath(); g.arc(cx + x * R, cy + y * R, r, 0, 7); g.fill(); } g.restore();
      g.strokeStyle = naa - tapp < 120 ? "#ffd27a" : "#6f5324"; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
      if (kjor) { g.strokeStyle = "#ffd27a"; g.beginPath(); g.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, (naa - kjor.t0) / 1000 / kjor.tid)); g.stroke(); } else { g.fillStyle = "#c3b69b"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${klem(R * .13, 13, 20)}px ${Sim.SANS}`; g.fillText("i mikroskopet", cx, cy); }
    }
    const vinkel = (e) => { const r = C1.getBoundingClientRect(), x = e.clientX - r.left - B.x, y = B.y - (e.clientY - r.top); return [Math.abs(Math.atan2(Math.abs(y) < 1 ? 1 : y, x)) * 180 / Math.PI, Math.hypot(x, y)]; };
    C1.addEventListener("pointerdown", (e) => { const [a, r] = vinkel(e); if (kjor || r < B.s * .08) return; drar = true; C1.setPointerCapture(e.pointerId); velg(a); }); C1.addEventListener("pointermove", (e) => { if (drar) velg(vinkel(e)[0]); }); for (const n of ["pointerup", "pointercancel"]) C1.addEventListener(n, () => { drar = false; });
    C2.addEventListener("pointerdown", () => { if (kjor && !kjor.auto) tell(); }); let ned = 0; $("go").addEventListener("pointerdown", (e) => { if (e.button === 0) { ned = performance.now(); trykk(); } }); $("go").addEventListener("click", () => { if (performance.now() - ned > 700) trykk(); });
    $("auto").addEventListener("click", () => start(true)); const hopp = (d) => velg(V[klem(V.indexOf(v) - d, 0, V.length - 1)]); $("ned").addEventListener("click", () => hopp(-1)); $("opp").addEventListener("click", () => hopp(1));
    return {
      vis() { knapp(); tabell(); if (!maalt().length) raad("Drei mikroskopet til en stor vinkel, for eksempel 120°. Tell så blinkene i ett minutt. Et minutt varer 12 sekunder her."); }, tegn, maal: () => (kjor ? kjor.n : null),
      tast(e) { const annen = e.target.closest && e.target.closest("button") && e.target.id !== "t11-go"; if ((e.key === " " || e.key === "Enter") && !annen) { e.preventDefault(); if (!e.repeat) trykk(); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); hopp(1); } else if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); hopp(-1); } },
    };
  }

  const sin4 = (v) => Math.sin(v * Math.PI / 360) ** 4;
  function modell(i) {
    const m = maalt(), r = m.reduce((a, b) => (Math.abs(b[0] - 75) < Math.abs(a[0] - 75) ? b : a)), A = r[1] * sin4(r[0]);
    return [() => r[1], (v) => A / sin4(v), (v) => 1.6e9 * Math.exp(-((v / .87) ** 2))][i];   // spredt ladning: mange små støt, mest sannsynlige vinkel 0,87° i en gullfolie (Rutherford 1911)
  }
  // Banene til alfapartikler mot ett atom, regnet ut steg for steg for hver modell
  function baner(g, x, y, w, h, i) {
    const cx = x + w * .5, cy = y + h * .52, R = h * .36; g.save(); g.beginPath(); g.roundRect(x, y, w, h, 10); g.fillStyle = "#0b121c"; g.fill(); g.strokeStyle = "#ffffff26"; g.lineWidth = 1; g.stroke(); g.clip();
    g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = i === 0 ? "#6d5a3c" : i === 2 ? "#7a2f3a99" : "#ffffff0d"; g.fill(); if (i !== 0) { g.setLineDash([4, 5]); g.strokeStyle = "#ffffff44"; g.stroke(); g.setLineDash([]); } if (i === 1) { g.fillStyle = "#ff6a5c"; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill(); }
    if (i === 2) { g.fillStyle = "#7fd1ff"; for (const [a, b] of [[.3, .2], [-.5, .4], [.1, -.6], [-.2, -.15], [.62, -.25], [-.65, -.3], [.35, .68]]) { g.beginPath(); g.arc(cx + a * R, cy + b * R, 2.5, 0, 7); g.fill(); } }
    g.strokeStyle = "#ffe08a"; g.lineWidth = 1.6; const X = w / 2 / R + .1;
    for (const b of [-1.15, -.8, -.5, -.28, -.09, .02, .05, .17, .38, .65, .95]) { let px = -X, py = b, vx = 1, vy = 0; g.beginPath(); g.moveTo(cx + px * R, cy - py * R); for (let k = 0; k < 2200 && Math.abs(px) <= X && Math.abs(py) < 2; k++) { const r = Math.hypot(px, py), d = .004; if (i === 0) { if (r <= 1 && px * vx + py * vy < 0) { const n = (px * vx + py * vy) / r / r; vx -= 2 * n * px; vy -= 2 * n * py; } } else { const a = i === 1 ? .032 / Math.max(r, .01) ** 3 * (r < 1 ? 1 - r ** 3 : 0) : r < 1 ? .07 : 0; vx += a * px * d; vy += a * py * d; } px += vx * d; py += vy * d; g.lineTo(cx + px * R, cy - py * R); } g.stroke(); }
    const fs = klem(h * .07, 12, 17); g.fillStyle = "#0b121cdd"; g.fillRect(x, y + h - fs * 1.7, w, fs * 1.7); g.fillStyle = "#c3b69b"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `${fs}px ${Sim.SANS}`; g.fillText("ett atom, ikke i målestokk", x + 10, y + h - fs * .82); g.restore();
  }
  function tegnForklar(g, W, H, i, test) {
    const L = (n) => Math.log10(Math.max(1e-3, n)), { X, Y, x0, y0, x1, y1 } = TM.akser(g, W, H, { x: [0, 30, 60, 90, 120, 150], y: [0, 1, 2, 3, 4], xm: 160, ym: 4.6, y0v: -.3, xn: "vinkel", yn: "blink per minutt (hvert merke er ti ganger så mye)", xf: (v) => `${v}°`, yf: (v) => (10 ** v).toLocaleString("nb-NO"), venstre: 78 }); let treff = 0, alle = 0;
    if (i !== null) { const f = modell(i); g.save(); g.beginPath(); g.rect(x0, y1, x1 - x0, y0 - y1); g.clip(); g.strokeStyle = "#ffcf7a"; g.lineWidth = 2.5; g.beginPath(); for (let v = .5; v <= 160; v += i === 2 && v < 8 ? .1 : 1) g.lineTo(X(v), Y(L(f(v)))); g.stroke(); g.restore(); for (const [v, n] of maalt()) { alle++; const k = n / f(v); if (k < 1.45 && k > .69) treff++; } }
    for (const [v, n, e] of maalt()) { g.strokeStyle = "#7fd1ff"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(v), Y(L(n + e))); g.lineTo(X(v), Y(L(Math.max(.3, n - e)))); g.stroke(); g.fillStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(X(v), Y(L(n)), 6, 0, 7); g.fill(); g.stroke(); }
    if (i !== null) { const w = (x1 - x0) * .52, h = Math.min((y0 - y1) * .5, w * .62); baner(g, x1 - w, y1 + 2, w, h, i); }
    const u = test.querySelector(".treff"); if (u) u.innerHTML = `Forklaringen treffer <b>${treff} av ${alle}</b> målinger.`;
  }

  return {
    aar: 1911, navn: "Gullfolien", fag: "Atomfysikk", hvor: "Rutherford finner atomkjernen", topp: "Rutherfords laboratorium", bilde: "manchester", knapp: "Gå til boksen",
    intro: `<p>Hvordan ser et atom ut inni? J.J. Thomson hadde funnet elektronet i 1897. Han tenkte seg atomet som en kule der den positive ladningen var jevnt fordelt, med elektronene inni.</p><p>I Manchester sender Hans Geiger og Ernest Marsden alfapartikler mot en tynn gullfolie. Alfapartiklene er tunge og har stor fart. Hver gang en av dem treffer en skjerm av sinksulfid, kommer det et svakt lysblink. Blinkene må telles med øyet, i et mørkt rom.</p>`,
    gjett: { sp: "Gjett først: Hva skjer med alfapartiklene når de treffer gullfolien?", valg: ["Alle går omtrent rett gjennom", "Noen få blir kastet tilbake", "De fleste blir kastet tilbake"] },
    lag(el, s) { st = s; st.n = st.n || {}; return lag(el); },
    forklar: {
      sp: "Hvordan er atomet bygd?", riktig: 1, aria: "Graf med tellingene dine og kurven til forklaringen du prøver", tegn: tegnForklar,
      valg: [
        { t: "Atomene er harde kuler", u: "Alfapartiklene spretter av, og like mange går i alle retninger.", hjelp: () => '<p class="treff"></p>', feil: "Se på de små vinklene. Der kommer det mange ganger flere enn ved de store. Og de fleste går rett gjennom folien." },
        { t: "Ladningen er samlet i en liten kjerne", u: "De fleste treffer ikke. De få som kommer nær kjernen, bøyes mye.", hjelp: () => '<p class="treff"></p><p>Kurven er k / sin⁴(θ/2). Den fant Rutherford fra Coulombs lov.</p>' },
        { t: "Ladningen er spredt i hele atomet", u: "Hvert atom gir bare et lite dytt. Store vinkler krever mange dytt samme vei.", hjelp: () => '<p class="treff"></p><p>Kurven stuper helt til venstre, før 5°.</p>', feil: "Denne forklaringen gir ingen blink ved store vinkler. Du talte noen." },
      ],
    },
    slutt(s) {
      const m = maalt(), a = m[0], b = m[m.length - 1];
      return {
        betyr: `<p>Du fant ${Math.round(b[1]).toLocaleString("nb-NO")} blink per minutt ved ${b[0]}°, og ${TM.komma(a[1], 1)} ved ${a[0]}°. Det blir færre når vinkelen øker, men de forsvinner aldri helt.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 1 ? "Du gjettet riktig: Noen få blir kastet tilbake." : "Du gjettet noe annet. Noen få blir kastet tilbake."} Rutherford skrev at omtrent 1 av 20 000 ble bøyd av rundt 90° i en gullfolie som var 0,00004 cm tykk.</p>`}<blockquote>Det virker rimelig å anta at avbøyning gjennom en stor vinkel skyldes ett enkelt møte med et atom.</blockquote><p class="tm-lite">Rutherford i 1911, vår oversettelse.</p><p>Da må atomet ha et svært sterkt elektrisk felt i midten. Rutherford regnet ut hvordan antallet skulle endre seg med vinkelen. I 1913 hadde Geiger og Marsden talt over 100 000 blink, og regnestykket stemte.</p><p>Rutherford visste ikke om ladningen i midten var positiv eller negativ. Tellingene blir de samme.</p>`,
        regn: { tittel: "Regn selv: Hvor liten er kjernen?", sp: "<p>I 1913 skrev Geiger og Marsden at ladningen i midten måtte ligge innenfor en radius på 3 · 10⁻¹² cm. Radien til hele atomet er omtrent 10⁻⁸ cm. Tenk deg at atomet er så stort som en rund stadion med radius 100 m. Hvor stor radius får kjernen da?</p>", navn: "r =", enhet: "cm", sjekk: (v) => { const naer = (x) => Math.abs(v / x - 1) < .03; return naer(3) ? "Det stemmer. Som en liten ball midt på en stadion. I dag vet vi at gullkjernen er enda mindre, omtrent 7 · 10⁻¹³ cm. Da blir radien 0,7 cm." : naer(.03) ? "Du har svart i meter. Gjør det om til centimeter." : naer(6) ? "Du har regnet ut diameteren. Vi spør om radien." : "Ikke helt. Finn først hvor stor del av atomradien kjernen er: 3 · 10⁻¹² delt på 10⁻⁸. Gang med radien til stadion."; } },
        videre: [["sim/bohr-spekter", "Simulering: Bohrs atommodell og spektre"], ["sim/3d-hydrogenatomet", "3D-modell: Hydrogenatomet"], ["sim/radioaktivt-henfall", "Simulering: Radioaktivt henfall"]],
      };
    },
    aerlig: ["Hvor mye antallet endrer seg med vinkelen, er fra tabellen til Geiger og Marsden for gull. Tabellen er trykt i 1913. Funnet av de første som ble kastet tilbake, er fra 1909, og forklaringen fra 1911.", "Vi har valgt at det kommer 6 blink per minutt ved 150°. Hvor mange det kom i virkeligheten, var avhengig av kilden og avstandene.", "Et minutt varer 12 sekunder her. De brukte flere uker på målingene.", "Telleren du kan bruke, fantes ikke i forsøket. De telte alt med øyet. De skrev at de ikke kunne telle sikkert over 90 eller under 5 blink per minutt.", "Boksen var lukket og tømt for luft. Lokket er tatt av her. Avstandene til kilden og skjermen er riktige, men formen og rommet er delvis funnet på."],
    kilder: [["https://www.chemteam.info/Chem-History/GeigerMarsden-1913/GeigerMarsden-1913.html", "Geiger og Marsden: The Laws of Deflexion of α Particles through Large Angles (1913)", "Apparatet, tabellen for gull og hvor mange blink de kunne telle"], ["https://www.chemteam.info/Chem-History/Rutherford-1911/Rutherford-1911.html", "Rutherford: The Scattering of α and β Particles by Matter and the Structure of the Atom (1911)", "Forklaringen, sitatet og tallet 1 av 20 000"], ["https://www.chemteam.info/Chem-History/GM-1909.html", "Geiger og Marsden: On a Diffuse Reflection of the α-Particles (1909)", "De første alfapartiklene som ble kastet tilbake"]],
  };
})());
