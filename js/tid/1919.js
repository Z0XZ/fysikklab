// 1919: solformørkelsen i Sobral. Eleven måler hvor langt sju stjerner har flyttet seg mellom to fotografier. Målingene er de virkelige.
"use strict";
TM.stopp((() => {
  // Tabell I og tabellen på side 309 i artikkelen fra 1920: nummer, navn, størrelsesklasse, plass (enhet 50 bueminutter, x mot øst), og målt flytting i buesekunder
  const S = [[3, "κ² Tauri", 5.5, .348, .360, -.20, 1.00], [2, "Piazzi IV 82", 5.8, 1.079, -.328, .95, -.27], [4, "κ¹ Tauri", 4.5, .334, .472, -.11, .83], [5, "Piazzi IV 61", 6.0, -.160, -1.107, -.29, -.46], [6, "υ Tauri", 4.5, .587, 1.099, .10, .57], [10, "72 Tauri", 5.5, .860, 1.321, -.08, .35], [11, "66 Tauri", 5.5, -1.261, -.160, -.19, .16]];
  const SOL = [.446, -.263], R0 = 15.8 / 50, MM = 5.79 * Math.PI / 180 / 3600 * 1000;   // sola under formørkelsen, solradien i samme enhet, og millimeter på plata per buesekund (19 fot brennvidde)
  const klem = (a, b, c) => TM.klem(a, b, c), D = Object.fromEntries(S.map((s) => { const dx = s[3] - SOL[0], dy = s[4] - SOL[1], r = Math.hypot(dx, dy); return [s[0], { r: r / R0, u: [dx / r, dy / r] }]; })); let st = null;
  const ut = (n) => st.m[n][0] * D[n].u[0] + st.m[n][1] * D[n].u[1], maalt = () => S.filter((s) => st.m[s[0]]).map((s) => [D[s[0]].r, ut(s[0]), s[0]]), nok = () => maalt().length >= 5, kant = () => { const m = maalt(); return m.reduce((a, q) => a + q[1] / q[0], 0) / m.reduce((a, q) => a + 1 / q[0] ** 2, 0); };

  function lag(el) {
    el.innerHTML = `<div class="tm-venstre"><canvas id="t19-plate" role="img" aria-label="Fotografiet av sola under formørkelsen, med sju stjerner rundt. Trykk på en stjerne."></canvas></div>
      <div class="t19-hoyre"><div class="t19-mikro"><canvas id="t19-mikro" role="img" aria-label="Stjerna i mikroskopet på begge platene. Dra pila til midten av det oransje bildet."></canvas><div class="t19-ved"><p class="tm-naar" id="t19-navn"></p><p id="t19-tall"></p><button type="button" class="tm-kn hoved" id="t19-noter">Noter</button><button type="button" class="tm-kn" id="t19-neste">Neste stjerne</button><p class="tm-raad" id="t19-raad" role="status"></p></div></div>
      <div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t19-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t19-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div></div>`;
    const $ = (s) => el.querySelector("#t19-" + s), C1 = $("plate"), C2 = $("mikro"); let valgt = 3, pil = [0, 0], drar = false, G = {}, M = {}, bytt = 0;
    const s0 = () => S.find((s) => s[0] === valgt), raad = (t) => { $("raad").textContent = t; };
    function velg(n) { valgt = n; pil = st.m[n] ? [...st.m[n]] : [0, 0]; bytt = performance.now(); vis_(); }
    function vis_() { const s = s0(); $("navn").textContent = `Stjerne ${s[0]}: ${s[1]}`; const d = Math.hypot(...pil); $("tall").textContent = `Flytting: ${TM.komma(d, 2)}″, eller ${TM.komma(d * MM, 3)} mm på plata`; tabell(); }
    function tabell() { $("tab").innerHTML = `<table><thead><tr><th>Stjerne</th><th>Avstand fra midten av sola</th><th>Flyttet utover</th></tr></thead><tbody>${[...S].sort((a, b) => D[a[0]].r - D[b[0]].r).map((s) => `<tr${s[0] === valgt ? ' class="na"' : ""}><td><button type="button" class="tm-kn liten" data-st="${s[0]}">${s[0]}</button></td><td>${TM.komma(D[s[0]].r, 1)} solradier</td><td>${st.m[s[0]] ? `<b>${TM.komma(ut(s[0]), 2)}″</b>` : ""}</td></tr>`).join("")}</tbody></table>`; $("hvorfor").hidden = !nok(); }
    function noter() {
      const s = s0(); if (Math.hypot(pil[0] - s[5], pil[1] - s[6]) > .09) { raad(Math.hypot(...pil) < .02 ? "Dra pila fra det blå bildet til midten av det oransje." : "Pila slutter ikke midt på det oransje bildet. Prøv igjen."); return; }
      st.m[valgt] = pil.map((q) => Math.round(q * 1000) / 1000); TM.lagre(); vis_(); const n = maalt().length; raad(n === S.length ? "Alle sju er målt. Hvilken vei peker pilene?" : nok() ? "Notert. Nå har du nok til å lete etter en forklaring. Du kan også måle resten." : n === 1 ? "Notert. Pila er tegnet på plata, 1000 ganger forlenget. Mål en stjerne som er lenger unna." : "Notert. Ta neste stjerne.");
    }
    const neste = () => { const i = S.findIndex((s) => s[0] === valgt), l = [...S.slice(i + 1), ...S.slice(0, i)], q = l.find((s) => !st.m[s[0]]) || l[0]; velg(q[0]); raad("Dra pila til midten av det oransje bildet."); };
    function tegn() { platen(); mikro(); }
    function platen() {
      const [g, W, H] = TM.lerret(C1); if (!W) return; const s = Math.min(W / 3.15, H / 3.05), X = (x) => W / 2 - (x + .06) * s, Y = (y) => H / 2 - (y - .10) * s; G = { X, Y, s }; g.fillStyle = "#04060c"; g.fillRect(0, 0, W, H); const [sx, sy] = [X(SOL[0]), Y(SOL[1])], b = TM.bilde("korona"), w = 8 * R0 * s;
      if (TM.klar(b)) g.drawImage(b, sx - w / 2, sy - w / 2, w, w); g.fillStyle = "#05070e"; g.beginPath(); g.arc(sx, sy, R0 * s * .985, 0, 7); g.fill(); const px = klem(s * .075, 13, 19); TM.merke(g, "sola bak månen", sx, sy, px * .95, "#c3b69b");
      for (const q of S) {
        const x = X(q[3]), y = Y(q[4]), r = klem((8.2 - q[2]) * s * .007, 2, 6); g.fillStyle = "#fff"; g.shadowColor = "#cfe2ff"; g.shadowBlur = r * 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.shadowBlur = 0; if (q[0] === valgt) { g.strokeStyle = "#ffd27a"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r + 9, 0, 7); g.stroke(); }
        const m = st.m[q[0]]; if (m) { const k = 1000 / 3000 * s, x2 = x - m[0] * k, y2 = y - m[1] * k, v = Math.atan2(y2 - y, x2 - x); g.strokeStyle = g.fillStyle = "#ffb35c"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x2 - 7 * Math.cos(v), y2 - 7 * Math.sin(v)); g.stroke(); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 11 * Math.cos(v - .42), y2 - 11 * Math.sin(v - .42)); g.lineTo(x2 - 11 * Math.cos(v + .42), y2 - 11 * Math.sin(v + .42)); g.fill(); }
        const over = q[4] < SOL[1] ? 1 : -1; TM.merke(g, String(q[0]), x + (m ? px * 1.6 : 0), y - (m ? 0 : over * -px * 1.7), px, q[0] === valgt ? "#ffd27a" : "#f4ead6");
      }
      if (maalt().length) { g.fillStyle = "#ffb35c"; g.font = `600 ${px * .9}px ${Sim.SANS}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("Pilene er 1000 ganger forlenget", 12, H - 16); }
    }
    function mikro() {
      const [g, W, H] = TM.lerret(C2); if (!W) return; const R = Math.min(W, H) / 2 - 4, cx = W / 2, cy = H / 2, k = R / 1.75, q = s0(), o = [-(q[5] / 2), -(q[6] / 2)], X = (a) => cx - (a + o[0]) * k, Y = (a) => cy - (a + o[1]) * k; M = { X, Y, k, o, cx, cy }; g.clearRect(0, 0, W, H); g.fillStyle = "#e9e4d6"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.save(); g.clip();
      g.strokeStyle = "#8b816b44"; g.lineWidth = 1; for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(X(i / 4), cy - R); g.lineTo(X(i / 4), cy + R); g.moveTo(cx - R, Y(i / 4)); g.lineTo(cx + R, Y(i / 4)); g.stroke(); }
      const prikk = (x, y, f) => { const r = .24 * k, e = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r); e.addColorStop(0, `rgba(${f},.92)`); e.addColorStop(.55, `rgba(${f},.75)`); e.addColorStop(1, `rgba(${f},0)`); g.fillStyle = e; g.beginPath(); g.arc(X(x), Y(y), r, 0, 7); g.fill(); }; prikk(0, 0, "40,95,170"); prikk(q[5], q[6], "215,105,20");
      const fs = klem(R * .115, 12, 17), nede = q[6] > 0 ? 1 : -1; g.font = `700 ${fs}px ${Sim.SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1f4f8f"; g.fillText("juli", X(0), Y(0) + nede * (.24 * k + fs * .8)); g.fillStyle = "#9c4508"; g.fillText("29. mai", X(q[5]), Y(q[6]) - nede * (.24 * k + fs * .8));
      const [x, y] = [X(pil[0]), Y(pil[1])], L = Math.hypot(pil[0], pil[1]) * k; g.strokeStyle = g.fillStyle = "#1c1206"; g.lineWidth = 2.5; if (L > 12) { const v = Math.atan2(y - Y(0), x - X(0)); g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(x - 9 * Math.cos(v), y - 9 * Math.sin(v)); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 13 * Math.cos(v - .4), y - 13 * Math.sin(v - .4)); g.lineTo(x - 13 * Math.cos(v + .4), y - 13 * Math.sin(v + .4)); g.fill(); } else { g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); }
      g.lineWidth = 2; g.beginPath(); g.moveTo(cx - .25 * k, cy + R * .80); g.lineTo(cx + .25 * k, cy + R * .80); g.stroke(); g.fillText("0,5″", cx, cy + R * .80 - fs * .8); g.restore(); g.strokeStyle = "#6f5324"; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
    }
    const flytt = (e) => { const r = C2.getBoundingClientRect(); pil = [klem((M.cx - (e.clientX - r.left)) / M.k - M.o[0], -1.4, 1.4), klem((M.cy - (e.clientY - r.top)) / M.k - M.o[1], -1.4, 1.4)]; vis_(); };
    C2.addEventListener("pointerdown", (e) => { drar = true; C2.setPointerCapture(e.pointerId); flytt(e); }); C2.addEventListener("pointermove", (e) => { if (drar) flytt(e); }); for (const n of ["pointerup", "pointercancel"]) C2.addEventListener(n, () => { drar = false; });
    C1.addEventListener("pointerdown", (e) => { const r = C1.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, q = S.map((s) => [Math.hypot(G.X(s[3]) - x, G.Y(s[4]) - y), s[0]]).sort((a, b) => a[0] - b[0])[0]; if (q[0] < 45) { velg(q[1]); raad("Dra pila til midten av det oransje bildet."); } });
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-st]"); if (b) velg(Number(b.dataset.st)); }); $("noter").addEventListener("click", noter); $("neste").addEventListener("click", neste);
    return {
      vis() { vis_(); if (!maalt().length) raad("Du ser den samme stjerna på to plater. Dra pila fra det blå bildet til midten av det oransje, og noter."); }, tegn, maal: () => { mikro(); return { px: [M.X(s0()[5]), M.Y(s0()[6])] }; },
      tast(e) { const k = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], kn = e.target.closest && e.target.closest("button"); if (k) { e.preventDefault(); const d = e.shiftKey ? .1 : .01; pil = [klem(pil[0] + k[0] * d, -1.4, 1.4), klem(pil[1] + k[1] * d, -1.4, 1.4)]; vis_(); } else if (e.key === "Enter" && !kn) { e.preventDefault(); noter(); } else if (e.key === " " && !kn) { e.preventDefault(); neste(); } },
    };
  }

  const KANT = [1.75, .87, 0];
  function tegnForklar(g, W, H, i, test) {
    const { X, Y, x0, y1, str } = TM.akser(g, W, H, { x: [1, 2, 3, 4, 5, 6], y: [0, .5, 1, 1.5], xm: 6.4, x0v: .6, ym: 1.95, y0v: -.08, xn: "avstand fra midten av sola (solradier)", yn: "flyttet utover (buesekunder)", yf: (v) => TM.komma(v, 1) }); g.setLineDash([5, 5]); g.strokeStyle = "#ffd27a88"; g.beginPath(); g.moveTo(X(1), Y(0)); g.lineTo(X(1), y1); g.stroke(); g.setLineDash([]); g.fillStyle = "#ffd27a"; g.textAlign = "left"; g.fillText("kanten av sola", X(1) + 8, y1 + str);
    let treff = 0; const m = maalt(); if (i !== null) { g.strokeStyle = "#ffcf7a"; g.lineWidth = 2.5; g.beginPath(); for (let r = 1; r <= 6.4; r += .05) g.lineTo(X(r), Y(KANT[i] / r)); g.stroke(); for (const [r, d] of m) if (Math.abs(d - KANT[i] / r) < .17) treff++; }
    for (const [r, d, n] of m) { g.fillStyle = "#fff"; g.strokeStyle = "#7fd1ff"; g.lineWidth = 3; g.beginPath(); g.arc(X(r), Y(d), 6, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#7fd1ff"; g.textAlign = "center"; g.fillText(n, X(r), Y(d) - str * 1.1); }
    const u = test.querySelector(".treff"); if (u) u.innerHTML = `Kurven går nær <b>${treff} av ${m.length}</b> stjerner.`;
  }

  return {
    aar: 1919, navn: "Solformørkelsen", fag: "Fysikk 2", hvor: "Bøyes lyset av tyngdekraften?", topp: "Veddeløpsbanen i Sobral, 29. mai", bilde: "sobral", knapp: "Gå til platene",
    intro: `<p>Newtons gravitasjonslov hadde stått i over 200 år. I 1915 kommer Albert Einstein med en ny teori. Den sier at lys som går tett forbi sola, bøyes. Da ser stjernene bak ut til å ha flyttet seg litt utover.</p><p>Vanligvis er sola for sterk til at vi kan se stjernene ved siden av den. I dag dekker månen sola i fem minutter. Engelske astronomer har reist til Sobral i Brasil og til øya Príncipe ved Afrika for å fotografere.</p><p>I juli, når sola har flyttet seg bort, tar de bilde av de samme stjernene. Så kan platene sammenlignes.</p>`,
    gjett: { sp: "Gjett først: Kikkerten er nesten seks meter lang. Hvor langt kan en stjerne flytte seg på plata hvis Einstein har rett?", valg: ["Omtrent 0,05 mm", "Omtrent 0,5 mm", "Omtrent 5 mm"] },
    lag(el, s) { st = s; st.m = st.m || {}; return lag(el); },
    forklar: {
      sp: "Hva gjør sola med lyset?", riktig: 0, aria: "Graf med hvor langt stjernene har flyttet seg, og kurven til forklaringen du prøver", tegn: tegnForklar,
      valg: [
        { t: "Einsteins teori fra 1915", u: "Rommet og tida er krummet rundt sola. Lyset bøyes 1,75 buesekunder ved kanten.", hjelp: () => '<p class="treff"></p>' },
        { t: "Newtons gravitasjonslov", u: "Lyset faller mot sola slik annen masse gjør. Da bøyes det 0,87 buesekunder ved kanten.", hjelp: () => '<p class="treff"></p>', feil: "De fleste stjernene har flyttet seg mye mer enn denne kurven sier." },
        { t: "Lyset påvirkes ikke", u: "Da står stjernene på samme sted på begge platene.", hjelp: () => '<p class="treff"></p>', feil: "Alle stjernene har flyttet seg utover fra sola. Det er ikke tilfeldig." },
      ],
    },
    slutt(s) {
      return {
        betyr: `<p>Alle stjernene har flyttet seg bort fra sola, og mest når de er nær den. Målingene dine svarer til ${TM.komma(kant(), 2)} buesekunder ved kanten av sola. Astronomene fikk 1,98 med en usikkerhet på 0,12.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 0 ? "Du gjettet riktig: Det er bare snakk om 0,05 mm på plata." : "Du gjettet på mer. Det er bare snakk om 0,05 mm på plata."}</p>`}<blockquote>Resultatene … gir liten grunn til å tvile på at lyset bøyes nær sola, og at det bøyes så mye som Einsteins generelle relativitetsteori krever.</blockquote><p class="tm-lite">Dyson, Eddington og Davidson i 1920, vår oversettelse.</p><p>Men ikke alt stemte. En annen kikkert i Sobral ga 0,93, nær tallet fra Newtons lov. Bildene fra den var uklare, trolig fordi sola hadde varmet speilet, og astronomene la lite vekt på dem. På Príncipe var det skyer, og der ble svaret 1,61 med en usikkerhet på 0,30. Hvor sikker ville du vært?</p>`,
        regn: { tittel: "Regn selv: Hvor mye sier Einsteins teori?", sp: "<p>Lys som går forbi en masse M i avstanden r, bøyes en vinkel α = 4GM / (c²r). Svaret kommer i radianer. Sola har massen 1,99 · 10³⁰ kg og radien 6,96 · 10⁸ m. Hvor stor er vinkelen ved kanten, i buesekunder? En grad er 3600 buesekunder.</p>", navn: "α =", enhet: "″", sjekk: (v) => { const a = 4 * 6.67e-11 * 1.99e30 / (3e8 ** 2 * 6.96e8), b = a * 180 / Math.PI * 3600, naer = (x) => Math.abs(v / x - 1) < .02; return naer(b) ? "Det stemmer. Newtons lov gir halvparten." : naer(b / 2) ? "Du har fått halvparten. Det er svaret fra Newtons lov. Sjekk tallet 4 i formelen." : naer(a) ? "Det er vinkelen i radianer. Gjør den om til grader og så til buesekunder." : naer(b / 3600) ? "Det er vinkelen i grader. Gang med 3600." : "Ikke helt. Regn først ut vinkelen i radianer. Den er på under en hundretusendel."; } },
        videre: [["sim/lysavboyning", "Simulering: Lys som bøyes av tyngdekraften"], ["opplegg/generell-relativitet", "Økt: Generell relativitetsteori"], ["sim/gps", "Simulering: GPS og relativitet"]],
      };
    },
    aerlig: ["Hvor stjernene står, og hvor langt de har flyttet seg, er tallene astronomene målte med den lengste kikkerten i Sobral. De er middelverdier for sju plater.", "Astronomene la platene mot hverandre i et måleapparat og regnet ut flyttingen med mange rettelser. Her ser du begge bildene i samme felt. Stjernene er tegnet mindre enn de var på platene.", "«Newtons gravitasjonslov» forutsetter at lys tiltrekkes slik annen masse gjør. Det var det ikke enighet om.", "Koronaen, himmelen og plasseringen av utstyret er funnet på. Den firkantede kassa på 19 fot, stålrøret, speilene og veddeløpsbanen er fra artikkelen.", "Senere målinger med radioteleskoper har bekreftet Einsteins tall mye mer nøyaktig."],
    kilder: [["https://archive.org/details/philtrans06337895", "Dyson, Eddington og Davidson: A Determination of the Deflection of Light by the Sun's Gravitational Field (1920)", "Stjernene, målingene, utstyret og sitatet (side 291–298, 309 og 330–332)"], ["https://arxiv.org/abs/1912.05587", "Lemos: Shadow of the Moon and general relativity (2019)", "Oversikt over ekspedisjonene og hvordan resultatet ble tatt imot"]],
  };
})());
