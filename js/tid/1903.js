// 1903: Birkelands terrella. Eleven styrer magneten og spenningen, ser hvor elektronene treffer kula, og måler lysringen rundt den magnetiske polen.
"use strict";
TM.stopp((() => {
  // Birkeland 1913, side 591–594: diameteren på lysringen i grader, sett fra midten av kula, for tre strømmer (A) og to spenninger (V). FELT er feltet ved polene i tesla (1600, 2400 og 2800 gauss)
  const RING = { 1800: { 10: 73, 20: 68, 30: 63 }, 2400: { 10: 88, 20: 72, 30: 66 } }, STR = [10, 20, 30], SP = [1800, 2400], FELT = (I) => .16 + .008 * (I - 10) - .0002 * (I - 10) * (I - 20), BREDDE = { 10: 11, 20: 7.5, 30: 5.5 };
  const klem = (a, b, c) => TM.klem(a, b, c), rad = Math.PI / 180, nk = (U, I) => `${U}-${I}`, maalt = () => SP.flatMap((U) => STR.filter((I) => st.r[nk(U, I)]).map((I) => [U, I, st.r[nk(U, I)]])); let st = null;
  const nok = () => { const m = maalt(); return st.null && m.length >= 4 && SP.every((U) => m.some((q) => q[0] === U)); };

  function lag(el) {
    el.innerHTML = `<div class="tm-venstre"><canvas id="t03-kule" role="img" aria-label="Kula sett rett mot den magnetiske polen. Dra i den gule sirkelen for å måle ringen."></canvas></div>
      <div class="t03-hoyre"><div class="t03-styr"><div class="tm-linje" role="group" aria-label="Strøm i magneten"><span>Strøm i magneten</span>${[0, ...STR].map((I) => `<button type="button" class="tm-kn" data-str="${I}">${I} A</button>`).join("")}</div>
      <div class="tm-linje" role="group" aria-label="Spenning"><span>Spenning</span>${SP.map((U) => `<button type="button" class="tm-kn" data-sp="${U}">${U} V</button>`).join("")}</div>
      <div class="tm-linje"><button type="button" class="tm-kn hoved" id="t03-noter"></button></div><p class="tm-raad" id="t03-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t03-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t03-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div></div>`;
    const $ = (s) => el.querySelector("#t03-" + s), C = $("kule"); let I = 0, U = 1800, grad = 110, drar = false, prikk = [], e = [], neste = 0, V = null;
    const raad = (t) => { $("raad").textContent = t; };
    function vis_() {
      el.querySelectorAll("[data-str]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.str) === I))); el.querySelectorAll("[data-sp]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.sp) === U))); $("noter").textContent = I ? "Sirkelen ligger på ringen" : "Noter det du ser"; C.style.cursor = I ? "nwse-resize" : "default";
      $("tab").innerHTML = `<table><thead><tr><th>Strøm</th>${SP.map((u) => `<th>Ring ved ${u} V</th>`).join("")}</tr></thead><tbody><tr${I ? "" : ' class="na"'}><td>0 A</td><td colspan="2">${st.null ? "ingen ring, lys på siden mot strålen" : ""}</td></tr>${STR.map((i) => `<tr${i === I ? ' class="na"' : ""}><td>${i} A</td>${SP.map((u) => `<td>${st.r[nk(u, i)] ? `<b>${st.r[nk(u, i)]}°</b>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`; $("hvorfor").hidden = !nok();
    }
    function noter() {
      if (!I) { st.null = 1; TM.lagre(); vis_(); raad(nok() ? "Notert. Nå har du nok til å lete etter en forklaring." : "Notert. Uten magnet går elektronene rett fram. Slå på strømmen i magneten, og se hva som skjer."); return; }
      const f = grad - RING[U][I]; if (Math.abs(f) > 4) { raad(`Sirkelen er for ${f > 0 ? "stor" : "liten"}. Dra den til den ligger midt på lysbåndet.`); return; }
      st.r[nk(U, I)] = Math.round(grad); TM.lagre(); vis_(); const m = maalt();
      raad(nok() ? "Notert. Hva gjør en sterkere magnet med ringen? Og hva gjør høyere spenning?" : !st.null ? "Notert. Se også hva som skjer uten strøm i magneten." : m.length === 1 ? "Notert. Prøv en annen strøm. Blir ringen større eller mindre?" : !SP.every((u) => m.some((q) => q[0] === u)) && m.length >= 2 ? "Notert. Prøv den andre spenningen også. Da får elektronene en annen fart." : "Notert. Mål minst fire ringer til sammen.");
    }
    function tegn(t, dt) {
      const [g, W, H] = TM.lerret(C); if (!W) return; dt = Math.min(dt, .05); const b = TM.bilde("terrella"), M = TID.merker.terrella, k = Math.min(W, H * 1.25), h = k * .8, x0 = (W - k) / 2, y0 = (H - h) / 2, cx = x0 + M.c[0] * k, cy = y0 + M.c[1] * h, R = (M.r[0] - M.c[0]) * k, kx = (x0 + M.kat[0] * k - cx) / R, kr = (M.kat[1] - M.kt[1]) * h / R, px = klem(k * .021, 13, 20); V = { cx, cy, R };
      g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.roundRect(x0, y0, k, h, 10); g.clip(); if (TM.klar(b)) g.drawImage(b, x0, y0, k, h);
      // Lys på belegget: uten magnet på siden mot katoden, ellers i et bånd rundt polen. Hvert treff er en prikk som slukner
      const ny = Math.min(260, prikk.length < 1500 ? 60 : 24); for (let i = 0; i < ny; i++) {
        let x, y; if (!I) { y = (Math.random() * 2 - 1) * .985; const z = Math.sqrt(1 - y * y); const u = Math.random(); x = -z * Math.cos(u * Math.PI / 2 * .98); }
        else { const a = Math.random() * 2 * Math.PI, s = RING[U][I] / 2 * (1 + .035 * Math.cos(a - 2.6)) + (Math.random() + Math.random() - 1) * BREDDE[I] * .5; if (Math.random() > .42 + .58 * (.5 + .5 * Math.cos(a - 2.6))) continue; const q = Math.sin(s * rad); x = q * Math.cos(a); y = -q * Math.sin(a); }
        prikk.push([x, y, .5 + Math.random() * .5]);
      }
      g.globalCompositeOperation = "lighter"; const rp = Math.max(1.5, R * .0135); for (const p of prikk) { p[2] -= dt * .75; g.fillStyle = `rgba(105,255,165,${Math.max(0, p[2]) * (I ? .34 : .17)})`; g.beginPath(); g.arc(cx + p[0] * R, cy + p[1] * R, rp, 0, 7); g.fill(); } prikk = prikk.filter((p) => p[2] > 0);
      // Elektronene i planet gjennom ekvator: a = −e v × B, med feltet til en liten stavmagnet, B ∝ 1/r³. Størrelsen på svingene er valgt
      neste -= dt; if (neste < 0) { neste = .035; const y = (Math.random() * 2 - 1) * kr * .9; e.push({ x: kx + .04, y, vx: 1, vy: 0, s: [], t: 0, ut: false }); } const c2 = I ? 3.1 * FELT(I) / .16 / Math.sqrt(U / 1800) : 0;
      for (const q of e) { if (!q.ut) for (let i = 0; i < 6; i++) { const r = Math.hypot(q.x, q.y), w = c2 / r ** 3 * .014, c = Math.cos(w), s = Math.sin(w); [q.vx, q.vy] = [q.vx * c - q.vy * s, q.vx * s + q.vy * c]; q.x += q.vx * .014; q.y += q.vy * .014; q.s.push([q.x, q.y]); if (r < 1 || Math.abs(q.x) > 3 || Math.abs(q.y) > 2.2) { q.ut = true; break; } } q.t += dt; if (q.ut) q.s.splice(0, 9); else if (q.s.length > 90) q.s.splice(0, q.s.length - 90); }
      e = e.filter((q) => q.s.length > 1 && q.t < 9); g.lineWidth = Math.max(1.4, k * .0022); for (const q of e) { const n = q.s.length; for (let i = 6; i < n; i += 6) { g.strokeStyle = `rgba(150,130,255,${.55 * i / n})`; g.beginPath(); for (let j = i - 6; j <= i; j++) g.lineTo(cx + q.s[j][0] * R, cy - q.s[j][1] * R); g.stroke(); } }
      g.globalCompositeOperation = "source-over";
      if (I) { const q = Math.sin(grad / 2 * rad) * R; g.strokeStyle = "#ffd27a"; g.lineWidth = 2.5; g.setLineDash([8, 7]); g.beginPath(); g.arc(cx, cy, q, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = "#ffd27a"; g.beginPath(); g.arc(cx + q * .7071, cy + q * .7071, px * .55, 0, 7); g.fill(); TM.merke(g, `${Math.round(grad)}°`, cx, cy, px * 1.3, "#ffd27a"); }
      TM.merke(g, "katoden", x0 + M.kat[0] * k + px * 3, y0 + M.kt[1] * h - px * 1.6, px); TM.merke(g, I ? "den magnetiske polen peker mot deg" : "magneten er av", cx, y0 + h - px * 1.6, px); g.restore();
    }
    const vinkel = (ev) => { const r = C.getBoundingClientRect(), q = Math.hypot(ev.clientX - r.left - V.cx, ev.clientY - r.top - V.cy) / V.R; return klem(2 * Math.asin(Math.min(1, q)) / rad, 10, 170); };
    C.addEventListener("pointerdown", (ev) => { if (!I || !V) return; drar = true; C.setPointerCapture(ev.pointerId); grad = vinkel(ev); }); C.addEventListener("pointermove", (ev) => { if (drar) grad = vinkel(ev); }); for (const n of ["pointerup", "pointercancel"]) C.addEventListener(n, () => { drar = false; });
    const bytt = (i, u) => { const for_ = I; if (i === I && u === U) return; I = i; U = u; prikk = []; e = []; vis_(); raad(!I ? "Magneten er av. Hvor lyser det på kula?" : !for_ && !maalt().length ? "Lyset samler seg i en ring. Dra den gule sirkelen til den ligger midt på lysbåndet. Tallet er vinkelen mellom to motsatte sider av ringen, sett fra midten av kula." : "Mål ringen på nytt."); };
    el.querySelectorAll("[data-str]").forEach((b) => b.addEventListener("click", () => bytt(Number(b.dataset.str), U))); el.querySelectorAll("[data-sp]").forEach((b) => b.addEventListener("click", () => bytt(I, Number(b.dataset.sp)))); $("noter").addEventListener("click", noter);
    return {
      vis() { vis_(); if (!st.null && !maalt().length) raad("Elektroner går fra katoden mot kula. Den er dekket med et stoff som lyser der de treffer. Magneten er av. Hvor lyser det?"); }, tegn, maal: () => ({ ...V, I, U, ring: I ? RING[U][I] : null }),
      tast(ev) { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key]; if (k && I) { ev.preventDefault(); grad = klem(grad + k * (ev.shiftKey ? 5 : 1), 10, 170); } else if (ev.key === "Enter" && !(ev.target.closest && ev.target.closest("button"))) { ev.preventDefault(); noter(); } },
    };
  }

  // Størmer: elektroner med bevegelsesmengde p når ned til kula der sin²θ er høyst proporsjonal med √(p/M). Konstanten er tilpasset målingene
  const xst = (U, I) => (Math.sqrt(U) / FELT(I)) ** .25;
  function modell() { const m = maalt(), k = m.reduce((s, [U, I, d]) => s + Math.sin(d / 2 * rad) * xst(U, I), 0) / m.reduce((s, [U, I]) => s + xst(U, I) ** 2, 0); return (U, I) => 2 * Math.asin(Math.min(1, k * xst(U, I))) / rad; }
  // Et elektron som følger en feltlinje inn mot polen, med en startretning som når ringen: løst steg for steg i feltet til en stavmagnet (akse z), og tegnet fra siden
  let spor = null;
  function spiral() {
    if (spor) return spor; const B = (x, y, z) => { const r2 = x * x + y * y + z * z, r5 = r2 ** 2.5; return [3 * x * z / r5, 3 * y * z / r5, (3 * z * z - r2) / r5]; }, L = 1 / Math.sin(34 * rad) ** 2, th = 72 * rad, r0 = L * Math.sin(th) ** 2; let p = [r0 * Math.sin(th), 0, r0 * Math.cos(th)]; const b = B(...p), n = Math.hypot(...b), u = b.map((q) => -q / n), c0 = Math.cos(24 * rad), s0 = Math.sin(24 * rad), cf = Math.cos(120 * rad), sf = Math.sin(120 * rad); let v = [u[0] * c0 + s0 * cf * u[2], s0 * sf, u[2] * c0 - s0 * cf * u[0]]; const w = 45, ut = [];
    for (let i = 0; i < 60000; i++) { const f = B(...p), a = Math.hypot(...f), h = Math.min(.004, .05 / (w * a)), t = f.map((q) => q * w * h / 2), c = [v[0] + v[1] * t[2] - v[2] * t[1], v[1] + v[2] * t[0] - v[0] * t[2], v[2] + v[0] * t[1] - v[1] * t[0]], s = 2 / (1 + t[0] ** 2 + t[1] ** 2 + t[2] ** 2); v = [v[0] + s * (c[1] * t[2] - c[2] * t[1]), v[1] + s * (c[2] * t[0] - c[0] * t[2]), v[2] + s * (c[0] * t[1] - c[1] * t[0])]; p = p.map((q, j) => q + v[j] * h); if (i % 3 === 0) ut.push([p[0], p[2]]); if (Math.hypot(...p) < 1 || p[2] < 0) break; }
    return (spor = ut);
  }
  function linjer(g, x, y, w, h) {
    g.save(); g.beginPath(); g.roundRect(x, y, w, h, 10); g.fillStyle = "#0b121c"; g.fill(); g.strokeStyle = "#ffffff26"; g.lineWidth = 1; g.stroke(); g.clip(); const R = Math.min(h * .36, w * .19), cx = x + w * .24, cy = y + h * .80;
    g.strokeStyle = "#6f8fc0aa"; g.lineWidth = 1.3; for (const v0 of [24, 29, 34, 40, 48]) { const L = 1 / Math.sin(v0 * rad) ** 2; for (const s of [1, -1]) { g.beginPath(); for (let a = v0; a <= 120; a += 2) { const r = L * Math.sin(a * rad) ** 2; g.lineTo(cx + s * r * Math.sin(a * rad) * R, cy - r * Math.cos(a * rad) * R); } g.stroke(); } }
    g.fillStyle = "#8f988a"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.strokeStyle = "#69ffa5"; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, cy - R * Math.cos(34 * rad), R * Math.sin(34 * rad), R * .10, 0, 0, 7); g.stroke(); g.strokeStyle = "#ffcf7a"; g.lineWidth = 1.8; g.beginPath(); spiral().forEach(([a, b]) => g.lineTo(cx + a * R, cy - b * R)); g.stroke();
    const fs = klem(h * .07, 12, 17); g.fillStyle = "#0b121cdd"; g.fillRect(x, y + h - fs * 1.8, w, fs * 1.8); g.fillStyle = "#c3b69b"; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `${fs}px ${Sim.SANS}`; g.fillText("feltlinjene og banen til ett elektron", x + 10, y + h - fs * .85); g.restore();
  }
  function tegnForklar(g, W, H, i, test) {
    const { X, Y, x0, y0, x1, y1, str } = TM.akser(g, W, H, { x: [0, 10, 20, 30], y: [0, 30, 60, 90, 120], xm: 36, ym: i === 2 ? 210 : 135, xn: "strøm i magneten (A)", yn: "bredden på ringen", yf: (v) => `${v}°` }), F = { 1800: "#7fd1ff", 2400: "#ff9f6b" }, m = maalt(); let treff = 0; g.font = `600 ${str}px ${Sim.SANS}`; g.textAlign = "left"; g.textBaseline = "middle";
    if (i !== null) { const M = modell(), f = [() => 0, (U, I) => M(U, 10) * (.55 + .045 * I), M][i]; for (const U of SP) { g.strokeStyle = F[U]; g.lineWidth = 2.5; g.beginPath(); for (let I = i === 2 ? 6 : 0; I <= 35; I++) g.lineTo(X(I), Y(f(U, I))); g.stroke(); } for (const [U, I, d] of m) if (Math.abs(d - f(U, I)) < 7) treff++; if (i === 2) { const w = (x1 - x0) * .56, h = Math.min((y0 - y1) * .46, w * .56); linjer(g, x1 - w, y1 + 2, w, h); } }
    for (const [U, I, d] of m) { g.fillStyle = "#fff"; g.strokeStyle = F[U]; g.lineWidth = 3.5; g.beginPath(); g.arc(X(I), Y(d), 6.5, 0, 7); g.fill(); g.stroke(); } SP.forEach((U, k) => { g.fillStyle = F[U]; g.fillText(`${U} V`, x0 + 12, y1 + str * (.9 + 1.5 * k)); });
    const u = test.querySelector(".treff"); if (u && i !== null) u.innerHTML = `Forklaringen treffer <b>${treff} av ${m.length}</b> målinger.`;
  }

  return {
    aar: 1903, navn: "Nordlys i en glasskasse", fag: "Fysikk 2", hvor: "Birkeland lager en liten jordklode", topp: "Birkelands laboratorium i Kristiania", bilde: "kristiania", knapp: "Se på kula", ved: () => [...TID.merker.kristiania.kula, .07],
    intro: `<p>Hva er nordlys? Forslagene er mange: en egen nordlysgass, jernstøv eller støv fra meteorer. Og hvorfor kommer det nesten bare i en ring rundt polene, og sjelden ved selve polen?</p><p>Kristian Birkeland tror at sola sender ut elektroner, og at jordas magnetfelt styrer dem. Han har frosset seg gjennom ekspedisjoner i Finnmark for å måle nordlyset. Nå vil han lage det selv.</p><p>I en glasskasse uten luft henger en kule på 8 cm med en elektromagnet inni. Den kaller han terrella, «den lille jorda». En katode sender elektroner mot den.</p>`,
    gjett: { sp: "Gjett først: Hvor treffer elektronene når kula er en magnet?", valg: ["Midt på siden som vender mot strålen", "Rett på polene", "I en ring rundt hver pol"] },
    lag(el, s) { st = s; st.r = st.r || {}; return lag(el); },
    forklar: {
      sp: "Hvorfor blir det en ring?", riktig: 2, aria: "Graf med ringene du målte og kurvene til forklaringen du prøver", tegn: tegnForklar,
      valg: [
        { t: "Polene trekker på elektronene", u: "En magnet trekker til seg spiker. Elektronene samler seg på polen på samme måte.", hjelp: () => '<p class="treff"></p>', feil: "Da ville lyset vært sterkest på selve polen. Du målte en ring med mørkt inni." },
        { t: "Magneten skyver elektronene vekk", u: "Jo sterkere magneten er, jo lenger fra polen treffer de.", hjelp: () => '<p class="treff"></p>', feil: "Da ville ringen blitt større med sterkere magnet. Dine ringer blir mindre." },
        { t: "Magnetfeltet bøyer banene", u: "Kraften står vinkelrett på farten. Elektronene går i spiral rundt feltlinjene, og de slipper bare ned nær polene.", hjelp: () => '<p class="treff"></p><p>Sterkere felt bøyer mer, og ringen blir mindre. Større fart gir slakere sving, og ringen blir større.</p>' },
      ],
    },
    slutt(s) {
      const m = maalt(), a = m[0], b = [...m].reverse().find((q) => q[0] === a[0]);
      return {
        betyr: `<p>${a[1] !== b[1] ? `Ved ${a[0]} V gikk ringen fra ${a[2]}° til ${b[2]}° da strømmen økte fra ${a[1]} til ${b[1]} A. ` : ""}Et magnetfelt gjør ingenting med farten til elektronene, men det svinger dem rundt. Bare langs feltlinjene kan de komme fram, og de linjene går ned ved polene.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 2 ? "Du gjettet riktig: " : "Du gjettet noe annet. "}De treffer i en ring rundt hver pol.</p>`}<blockquote>Disse spiralene av lys er etter min mening det mest bemerkelsesverdige jeg har oppdaget i forsøkene med terrellaen.</blockquote><p class="tm-lite">Birkeland i 1908, vår oversettelse.</p><p>Med en enda sterkere magnet fikk han en ring på 49°. Ringen med nordlys på jorda regnet han til omtrent 45°.</p><p>Birkeland hadde rett i mye. Nordlys kommer av elektroner som jordas magnetfelt styrer. Det målte forskere med raketter på 1950-tallet. Men de fleste kommer ikke rett fra sola. Satellitter har vist at de får farten sin i magnetfeltet rundt jorda.</p>`,
        regn: { tittel: "Regn selv: Hvor krapp er svingen?", sp: "<p>Et elektron starter i ro og blir akselerert av 1800 V. Ved polen på kula er magnetfeltet 0,16 T når strømmen er 10 A. Elektronet går vinkelrett på feltet der. Hvor stor radius får banen?</p><p>Elektronet har massen 9,11 · 10⁻³¹ kg og ladningen 1,60 · 10⁻¹⁹ C.</p>", navn: "r =", enhet: "mm", sjekk: (v) => { const naer = (x) => Math.abs(v / x - 1) < .025; return naer(.895) ? "Det stemmer. Banen er mye mindre enn kula på 82 mm. Derfor følger elektronet feltlinjene. I nordlyset kan radien være flere meter, men jorda er enda mye større." : naer(8.95e-4) ? "Du har svart i meter. Gjør det om til millimeter." : naer(.633) ? "Se på formelen for farten igjen: eU = ½mv². Hva skjer med tallet ½?" : naer(1.266) ? "Se på formelen for farten igjen: v² = 2eU / m." : "Ikke helt. Finn først farten fra eU = ½mv². Bruk så at magnetkraften er sentripetalkraften: evB = mv² / r."; } },
        videre: [["sim/magnetfelt-bane", "Simulering: Ladd partikkel i magnetfelt"], ["sim/3d-jordas-magnetfelt", "3D-modell: Jordas magnetfelt"], ["sim/e-over-m", "Simulering: e/m for elektronet"]],
      };
    },
    aerlig: ["Størrelsen på ringene er Birkelands egne målinger. De ble trykt i 1913, og er gjort noen år etter 1903. Vi har valgt 1903 fordi den store ekspedisjonen hans var over da.", "Hvor bredt og hvor sterkt lysbåndet er, har vi tegnet etter beskrivelsen hans. Ringene var egentlig spiraler som nesten gikk rundt.", "Svingene til elektronene i kassa er regnet ut i et forenklet felt, og størrelsen er valgt så de synes godt. Du ser bare elektroner i planet midt på kula. Spiralen i den lille figuren i steg 3 er regnet ut i det samme feltet, med svinger som er store nok til å synes.", "Kurvene i steg 3 bruker regnestykket til Carl Størmer for hvor langt fra polen elektronene kan nå. Ett tall er tilpasset målingene dine. Regnestykket forklarer ikke hvorfor det er mørkt helt inne ved polen.", "NASA skriver at bare noen av forsøkene ga en ring med mørkt inni. Andre ga en lysflekk over polen.", "Magneten i kula var ikke en enkel stavmagnet, så feltet hadde en litt annen form.", "Glasskassa er omtrent så stor som han skrev. Rommet, nordlyset i vinduet og resten av utstyret er funnet på. I bildet av rommet har kula polene oppe og nede. Når du måler, har vi snudd magneten så den ene polen peker mot deg."],
    kilder: [["https://archive.org/details/norwegianaurorap01chririch", "Birkeland: The Norwegian Aurora Polaris Expedition 1902–1903 (1908 og 1913)", "Kula, kassa, strømmen, spenningene, feltet, ringene og sitatet (side 298 og 591–599)"], ["https://pwg.gsfc.nasa.gov/Education/whpcap.html", "NASA: Polar Cap – History", "Ringen, flekken over polen, Størmers utregning og hvor elektronene kommer fra"], ["https://pwg.gsfc.nasa.gov/Education/whaur1.html", "NASA: The Aurora", "Rakettene på 1950-tallet"], ["https://hgss.copernicus.org/articles/1/13/2010/", "Egeland og Burke: Kristian Birkeland’s pioneering investigations (2010)", "Ekspedisjonene i Finnmark og forsøkene med terrellaen"], ["https://www.uio.no/english/research/research-news/apollon/articles/2017/birkeland_english.html", "Universitetet i Oslo: The king of northern lights", "Hva folk trodde om nordlyset"]],
  };
})());
