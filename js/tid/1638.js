// 1638: Galileis kule på skråplanet. Eleven slipper kula, lar vann renne mens den ruller, og veier vannet. Kula følger a = 5/7 · g · sin v.
"use strict";
TM.stopp((() => {
  const ALEN = .583, L = 12, STROM = 20;   // en florentinsk alen i meter, lengden på renna i alen, og gram vann per sekund
  const aks = (h) => 5 / 7 * 9.81 * h / L, tid = (s, h) => Math.sqrt(2 * s * ALEN / aks(h)), DEL = { 12: "hele renna", 9: "tre firedeler", 8: "to tredeler", 6: "halve renna", 4: "en tredel", 3: "en firedel" };
  let st = null; const middel = (l) => l.reduce((a, b) => a + b, 0) / l.length, maalt = (h) => Object.entries(st.m[h]).filter(([, l]) => l.length).map(([s, l]) => [Number(s), middel(l), l]).sort((a, b) => b[0] - a[0]);
  const nok = (h) => { const m = maalt(h).map((q) => q[0]); return m.length >= 3 && m.includes(12) && m.some((s) => s <= 4); };

  function lag(el) {
    el.innerHTML = `<canvas id="t38-renne" role="img" aria-label="Renna sett fra siden. Dra i klossen for å velge hvor langt kula skal rulle."></canvas>
      <div class="tm-panel"><canvas id="t38-vekt" role="img" aria-label="Glasset med vann på vekta"></canvas>
      <div class="tm-styr"><div class="tm-linje"><span>Kula ruller</span><button type="button" class="tm-kn" id="t38-ned" aria-label="Kortere">−</button><b id="t38-s"></b><button type="button" class="tm-kn" id="t38-opp" aria-label="Lengre">+</button></div><div class="tm-linje" role="group" aria-label="Hvor høyt den ene enden er løftet"><span>Enden er løftet</span><button type="button" class="tm-kn" data-h="1">1 alen</button><button type="button" class="tm-kn" data-h="2">2 alen</button></div>
      <button type="button" class="tm-kn hoved stor" id="t38-go"></button><p class="tm-raad" id="t38-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t38-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t38-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button><button type="button" class="tm-kn" id="t38-slett" hidden>Slett siste måling</button></div></div></div>`;
    const $ = (s) => el.querySelector("#t38-" + s), C = $("renne"); let s = 12, start = null, stopp = null, vann = 0, drar = false, V = {}, bank = 0;
    const P = (k, a) => { const m = TID.merker["renne" + st.h], i = Math.min(L - 1, Math.floor(a)), f = a - i, p = m[k + i], q = m[k + (i + 1)]; return [V.x + (p[0] + (q[0] - p[0]) * f) * V.w, V.y + (p[1] + (q[1] - p[1]) * f) * V.hh]; };
    function tegn(t) {
      const [g, W, H] = TM.lerret(C); if (!W) return; const b = TM.bilde("renne" + st.h), w = W < 700 ? W : Math.max(W, H * 2400 / 920), hh = w * 920 / 2400; V = { x: (W - w) / 2, y: klem(Math.max(H / 2 - .60 * hh, 62 - (st.h === 2 ? .25 : .39) * hh), H - hh, 0), w, hh };
      g.fillStyle = "#1a130c"; g.fillRect(0, 0, W, H); if (TM.klar(b)) g.drawImage(b, V.x, V.y, w, hh);
      const px = Math.max(12, w * .0105); for (let i = 1; i <= L; i++) { const [x, y] = P("m", i); if (i % 3 === 0) TM.merke(g, String(i), x, y, px, i === s ? "#ffd27a" : "#f4ead6"); }
      const [x0, y0] = P("b", 0), [x1, y1] = P("b", 12), v = Math.atan2(y1 - y0, x1 - x0), r = w * .0072, naa = performance.now(), tt = start === null ? 0 : ((stopp || naa) - start) / 1000, framme = start !== null && tt >= tid(s, st.h), pos = start === null ? 0 : Math.min(s, .5 * aks(st.h) * tt * tt / ALEN);
      // Klossen som stanser kula
      const [kx, ky] = P("b", Math.min(12, s)); g.save(); g.translate(kx, ky); g.rotate(v); const kw = w * .012, kh = w * .021, hopp = framme && naa - bank < 160 ? 1.5 : 0; g.fillStyle = "#2c1509"; g.fillRect(r + hopp, -kh, kw, kh + 1); g.fillStyle = drar ? "#c98344" : "#9c5a2a"; g.fillRect(r + hopp, -kh, kw * .72, kh + 1); g.strokeStyle = "#ffd27a"; g.lineWidth = 1.5; g.strokeRect(r + hopp, -kh, kw, kh); g.restore();
      // Kula
      const [bx, by] = P("b", pos), cx = bx + Math.sin(v) * r * .85, cy = by - Math.cos(v) * r * .85; g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(bx, by + 1, r * 1.05, r * .3, v, 0, 7); g.fill();
      const q = g.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r); q.addColorStop(0, "#fff0c4"); q.addColorStop(.35, "#d9a24a"); q.addColorStop(1, "#6e430f"); g.fillStyle = q; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      if (framme && bank < start) bank = naa;
      // Vannstrålen
      const m = TID.merker["renne" + st.h], A = [V.x + m.tut[0] * w, V.y + m.tut[1] * hh], B = [V.x + m.glass[0] * w, V.y + m.glass[1] * hh]; if (start !== null && !stopp) { g.strokeStyle = "rgba(170,215,235,.9)"; g.lineWidth = Math.max(1.5, w * .0012); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); }
      const px2 = Math.max(13, w * .0105); TM.merke(g, "vannkar", V.x + (m.tut[0] - .012) * w, V.y + (m.tut[1] - .075) * hh, px2); if (start === null || stopp) TM.merke(g, "Dra i klossen", klem(kx, 80, W - 90), Math.max(px2 * 1.6, ky - kh - px2 * 1.4), px2, "#ffd27a");
      if (start !== null && !stopp) { vann = STROM * tt; if (tt > tid(s, st.h) + 6) slutt(naa); } tegnVekt();
    }
    const klem = TM.klem;
    function tegnVekt() {
      const [g, W, H] = TM.lerret($("vekt")); if (!W) return; g.clearRect(0, 0, W, H); const gw = Math.min(W * .40, H * .42), gh = Math.min(H * .60, gw * 1.6), x = W / 2 - gw / 2, y = H * .06, n = Math.min(1, vann / 210), renner = start !== null && !stopp;
      if (renner) { g.fillStyle = "rgba(170,215,235,.9)"; g.fillRect(W / 2 - 1.5, 0, 3, y + gh); }
      g.fillStyle = "rgba(110,185,215,.75)"; g.fillRect(x + 3, y + gh - gh * n, gw - 6, gh * n - 3); g.strokeStyle = "#dfeef2"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + gh); g.lineTo(x + gw - 2, y + gh); g.lineTo(x + gw, y); g.stroke();
      const vy = y + gh + 6; g.fillStyle = "#b98838"; g.fillRect(W / 2 - gw * .8, vy, gw * 1.6, 5); g.fillRect(W / 2 - gw * .5, vy + 5, gw, 5); g.fillStyle = "#ffe2a6"; g.textAlign = "center"; g.textBaseline = "top"; g.font = `700 ${Math.min(30, H * .17)}px ${Sim.SANS}`; g.fillText(renner ? "…" : stopp ? `${Math.round(vann)} g vann` : "0 g vann", W / 2, vy + 14);
    }
    function knapp() { $("go").textContent = start !== null && !stopp ? "Steng vannet!" : "Slipp kula og åpne vannet"; $("go").classList.toggle("rod", start !== null && !stopp); $("s").textContent = `${s} alen${DEL[s] ? ` (${DEL[s]})` : ""}`; el.querySelectorAll("[data-h]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.h) === st.h)); }
    function tabell() {
      const l = maalt(st.h), har = new Set(l.map((q) => q[0])); for (const f of [12, 3, 6]) if (!har.has(f)) l.push([f, null, []]); l.sort((a, b) => b[0] - a[0]);
      $("tab").innerHTML = `<table><thead><tr><th>Strekning</th><th>Vann</th><th>Middelverdi</th></tr></thead><tbody>${l.map(([a, m, q]) => `<tr${a === s ? ' class="na"' : ""}><td>${a} alen${DEL[a] ? ` <small>${DEL[a]}</small>` : ""}</td><td>${q.length ? q.slice(-6).map((z) => Math.round(z)).join(", ") + " g" : '<i>ikke målt</i>'}</td><td>${m === null ? "" : `<b>${TM.komma(m, q.length > 1 ? 1 : 0)} g</b>`}</td></tr>`).join("")}</tbody></table>`;
      $("hvorfor").hidden = !(nok(1) || nok(2)); $("slett").hidden = !st.sist;
    }
    const raad = (t) => { $("raad").textContent = t; };
    function velgS(a) { if (start !== null && !stopp) return; a = klem(Math.round(a), 2, 12); if (a === s && start === null) return; s = a; start = stopp = null; vann = 0; knapp(); tabell(); }
    function slutt(naar) {
      stopp = naar; const t = (stopp - start) / 1000, T = tid(s, st.h), g = Math.round(STROM * t); vann = g; knapp();
      if (t < T - .30) raad("Kula var ikke framme da du stengte. Målingen er ikke notert. Prøv igjen."); else if (t > T + .60) raad("Vannet rant for lenge etter at kula var framme. Målingen er ikke notert. Prøv igjen.");
      else {
        (st.m[st.h][s] = st.m[st.h][s] || []).push(g); st.sist = [st.h, s]; TM.lagre(); tabell(); const m = st.m[st.h], n = m[s].length;
        raad(!m[12] ? "Notert. Mål hele renna også, så har du noe å sammenlikne med." : !m[3] ? "Notert. Flytt klossen til 3 alen, en firedel av renna. Hvor mye vann tror du det blir?" : m[12] && m[3] && s === 3 && n === 1 ? "Notert. Sammenlign vannet for en firedel med vannet for hele renna. Stemte det du trodde?" : !nok(st.h) ? "Notert. Prøv en lengde til, for eksempel 6 alen." : n < 3 ? "Notert. Galilei gjentok målingene mange ganger. Prøv samme lengde igjen, og se hvor likt det blir." : "Notert. Du har nok til å lete etter en sammenheng. Prøv gjerne den andre høyden også.");
      }
    }
    let nettopp = 0; const trykk = (t) => { nettopp = performance.now(); if (start === null || stopp) { start = t; stopp = null; vann = 0; raad("Steng vannet i det øyeblikket kula treffer klossen."); knapp(); } else slutt(t); };
    $("go").addEventListener("pointerdown", (e) => { if (e.button === 0) trykk(performance.now()); }); $("go").addEventListener("click", () => { if (performance.now() - nettopp > 500) trykk(performance.now()); });
    $("ned").addEventListener("click", () => velgS(s - 1)); $("opp").addEventListener("click", () => velgS(s + 1));
    el.querySelectorAll("[data-h]").forEach((b) => b.addEventListener("click", () => { if (start !== null && !stopp) return; st.h = Number(b.dataset.h); start = stopp = null; vann = 0; TM.lagre(); knapp(); tabell(); }));
    $("slett").addEventListener("click", () => { const [h, a] = st.sist; st.m[h][a].pop(); if (!st.m[h][a].length) delete st.m[h][a]; st.sist = null; TM.lagre(); tabell(); });
    const naer = (e) => { const r = C.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, [x0] = P("b", 0), [x1] = P("b", 12), a = (x - x0) / (x1 - x0) * 12; return [a, Math.abs(y - P("b", klem(a, 0, 11.99))[1])]; };
    C.addEventListener("pointerdown", (e) => { const [a, d] = naer(e); if (d < 60 && a > 1 && a < 13.5 && !(start !== null && !stopp)) { drar = true; C.setPointerCapture(e.pointerId); velgS(a); } }); C.addEventListener("pointermove", (e) => { const [a, d] = naer(e); C.style.cursor = drar ? "grabbing" : d < 60 && a > 1 && a < 13.5 ? "ew-resize" : "default"; if (drar) velgS(a); }); C.addEventListener("pointerup", () => { drar = false; }); C.addEventListener("pointercancel", () => { drar = false; });
    return {
      vis() { knapp(); tabell(); if (!st.sist) raad("Trykk når du er klar. Vannet renner mens kula ruller, og du stenger det når kula treffer klossen. Tasten mellomrom virker også."); $("go").focus({ preventScroll: true }); }, tegn,
      tast(e) { if (e.repeat) return; const paaAnnen = e.target.closest && e.target.closest("button") && e.target.id !== "t38-go"; if ((e.key === " " || e.key === "Enter") && !paaAnnen) { e.preventDefault(); trykk(performance.now()); } else if (e.key === "ArrowLeft") { e.preventDefault(); velgS(s - 1); } else if (e.key === "ArrowRight") { e.preventDefault(); velgS(s + 1); } },
    };
  }

  const POT = [1, 2, 3];
  function tegnForklar(g, W, H, i, test) {
    const x0 = 64, y0 = H - 48, x1 = W - 20, y1 = 26, hs = [1, 2].filter((h) => st.m[h][12] && st.m[h][12].length && maalt(h).length > 1), kv = i === 1 && test.querySelector("input") && test.querySelector("input").checked, maks = 110, X = (m) => x0 + (x1 - x0) * (kv ? (m / maks) ** 2 : m / maks), Y = (s) => y0 - (y0 - y1) * s / 13;
    g.font = `${Math.max(15, W * .0125)}px ${Sim.SANS}`; g.textBaseline = "middle"; g.lineWidth = 1; for (let s = 0; s <= 12; s += 3) { g.strokeStyle = "#ffffff1f"; g.beginPath(); g.moveTo(x0, Y(s)); g.lineTo(x1, Y(s)); g.stroke(); g.fillStyle = "#c3b69b"; g.textAlign = "right"; g.fillText(s, x0 - 9, Y(s)); }
    g.textAlign = "center"; for (const m of kv ? [0, 40, 60, 80, 100] : [0, 20, 40, 60, 80, 100]) { g.strokeStyle = "#ffffff14"; g.beginPath(); g.moveTo(X(m), y0); g.lineTo(X(m), y1); g.stroke(); g.fillStyle = "#c3b69b"; g.fillText(kv ? (m * m).toLocaleString("nb-NO") : m, X(m), y0 + 15); }
    g.fillStyle = "#f4ead6"; g.textAlign = "right"; g.fillText(kv ? "vannmengden i andre (g²), altså tida i andre" : "vann (g), altså tid", x1, y0 + 36); g.textAlign = "left"; g.fillText("strekning (alen)", x0 - 50, 11);
    let treff = 0, alle = 0;
    for (const h of hs) {
      const farge = h === 1 ? "#ffcf7a" : "#7fd1ff", l = maalt(h), hel = l.find((q) => q[0] === 12)[1];
      if (i !== null) { const n = POT[i]; g.strokeStyle = farge + "cc"; g.lineWidth = 2.5; g.beginPath(); for (let j = 0; j <= 80; j++) { const s = 12 * (j / 80) ** 3; g.lineTo(X(hel * (s / 12) ** (1 / n)), Y(s)); } g.stroke(); for (const [s, m] of l) if (s !== 12) { alle++; if (Math.abs(m - hel * (s / 12) ** (1 / n)) <= 3) treff++; } }
      for (const [s, m, q] of l) { g.fillStyle = farge + "77"; q.forEach((z) => { g.beginPath(); g.arc(X(z), Y(s), 3.5, 0, 7); g.fill(); }); g.fillStyle = "#fff"; g.strokeStyle = farge; g.lineWidth = 2.5; g.beginPath(); g.arc(X(m), Y(s), 6, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = farge; g.textAlign = "left"; g.fillText(`løftet ${h} alen`, x0 + 14, y1 + 14 + 22 * hs.indexOf(h));
    }
    const u = test.querySelector(".treff"); if (u) u.innerHTML = `Kurven er lagt gjennom målingen for hele renna. Den treffer <b>${treff} av ${alle}</b> av de andre lengdene.`;
  }

  return {
    aar: 1638, navn: "Kula på skråplanet", fag: "Fysikk 1", hvor: "Galilei måler tid med vann", topp: "Galileis verksted", bilde: "verksted", knapp: "Gå til renna",
    intro: `<p>Aristoteles hadde lært at tunge ting faller fortere enn lette. Farten øker når noe faller, det visste folk. Men hvordan øker den?</p><p>Et fritt fall var for raskt til å måle. Galilei lot derfor en bronsekule rulle ned en lang renne. Den rullet sakte nok til at han rakk å måle.</p><p>Klokkene var ikke nøyaktige nok. Han lot vann renne mens kula rullet, og veide vannet etterpå. Dobbelt så mye vann betyr dobbelt så lang tid.</p><p class="tm-lite">Boka kom i 1638. Forsøkene gjorde han mange år før, mens han bodde i Padova.</p>`,
    gjett: { sp: "Gjett først: Hvor stor del av tida bruker kula på den første firedelen av renna?", valg: ["En firedel av tida", "Halve tida", "Tre firedeler av tida"] },
    lag(el, s) { st = s; st.h = st.h || 1; st.m = st.m || { 1: {}, 2: {} }; return lag(el); },
    forklar: {
      sp: "Hvordan henger strekning og tid sammen?", riktig: 1, aria: "Graf med målingene dine og kurven du prøver", tegn: tegnForklar,
      valg: [
        { t: "Farten er den samme hele veien", u: "Dobbel tid gir dobbel strekning.", hjelp: () => '<p class="treff"></p>', feil: "Se på målingene for de korte strekningene. Kula bruker lengre tid på starten enn den ville gjort med jevn fart." },
        { t: "Farten øker like mye hvert sekund", u: "Dobbel tid gir fire ganger så lang strekning.", hjelp: () => '<p class="treff"></p><label><input type="checkbox"> Vis strekningen mot kvadratet av tida</label>', etter: (t, tegn) => t.querySelector("input").addEventListener("change", tegn) },
        { t: "Farten øker mer og mer for hvert sekund", u: "Dobbel tid gir åtte ganger så lang strekning.", hjelp: () => '<p class="treff"></p>', feil: "Se på målingene for de korte strekningene. Kula kommer lenger i starten enn denne kurven sier." },
      ],
    },
    slutt(s) {
      const h = st.m[1][12] && st.m[1][12].length ? 1 : 2, m = middel(st.m[h][12]), t = m / STROM, a = 2 * 12 * ALEN / (t * t);
      return {
        betyr: `<p>Strekningen vokser med kvadratet av tida. Det betyr at farten øker like mye hvert sekund: Akselerasjonen er konstant.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 1 ? "Du gjettet riktig: Kula bruker halve tida på den første firedelen." : "Du gjettet noe annet før du målte. Kula bruker halve tida på den første firedelen."}</p>`}<blockquote>… vi fant alltid at strekningene forholdt seg til hverandre som kvadratene av tidene, og dette gjaldt for alle helninger …</blockquote><p class="tm-lite">Galilei i boka om to nye vitenskaper, 1638. Oversatt fra den engelske utgaven fra 1914.</p><p>Galilei mente at det samme gjelder for noe som faller fritt, bare med større akselerasjon. I dag skriver vi s = ½at² når kula starter fra ro.</p>`,
        regn: { tittel: "Regn selv: Hvor stor var akselerasjonen langs renna?", sp: `<p>Finn akselerasjonen kula har <strong>langs renna</strong>, i den retningen den ruller.</p><svg viewBox="0 0 300 ${h === 2 ? 102 : 86}" style="display:block;width:100%;max-width:300px" role="img" aria-label="Renna sett fra siden. Kula ruller strekningen s = 12 alen langs renna. Akselerasjonen a peker nedover langs renna."><g transform="translate(14 ${h === 2 ? 26 : 30})"><path d="M0 0L270 ${h * 22.5}" stroke="#b98a52" stroke-width="5" stroke-linecap="round"/><g transform="rotate(${Math.atan2(h * 22.5, 270) * 180 / Math.PI})"><circle cx="12" cy="-10" r="7" fill="#e3b341"/><path d="M24 -10h52m-8 -5l8 5l-8 5" fill="none" stroke="#ff8f6b" stroke-width="2.5"/><text x="82" y="-6" fill="#ff8f6b" font-size="14" font-style="italic">a</text><path d="M0 14H272M0 9v10M272 9v10" stroke="currentColor" fill="none"/><text x="136" y="30" text-anchor="middle" fill="currentColor" font-size="13">s = 12 alen langs renna</text></g></g></svg><p>Kula rullet hele renna, 12 alen, mens det rant ut ${TM.komma(m, 0)} g vann. Vannet rant med ${STROM} g per sekund. En alen er ${TM.komma(ALEN * 100, 1)} cm.</p><p class="tm-lite">Målingen er gjort med enden løftet ${h} alen. Høyden bestemmer hvor bratt renna er, men du trenger den ikke i utregningen.</p>`, navn: "a =", enhet: "m/s²", sjekk: (v) => (Math.abs(v / a - 1) < .04 ? `Det stemmer. Farten langs renna økte med ${TM.komma(v, 2)} m/s hvert sekund. Et fritt fall har 9,81 m/s².` : Math.abs(v / (a / 2) - 1) < .04 ? "Nesten. Se på formelen igjen: s = ½at². Hva skjer med tallet ½ når du løser for a?" : Math.abs(v / (a / ALEN) - 1) < .04 ? "Du har brukt strekningen i alen. Gjør den om til meter først." : Math.abs(v / (a * h / 12) - 1) < .1 ? "Du har regnet med høyden enden er løftet. Bruk strekningen kula ruller langs renna, 12 alen." : "Ikke helt. Finn først tida ut fra vannmengden, og strekningen langs renna i meter. Bruk så s = ½at².") },
        videre: [["sim/skraaplan", "Simulering: Skråplan"], ["sim/fritt-fall", "Simulering: Fritt fall"], ["opplegg/video-rulling", "Forsøk: Videoanalyse av rulling"], ["sim/linearisering", "Simulering: Linearisering"]],
      };
    },
    aerlig: ["Lengden på renna, høyden, bronsekula, vannet og vekta er slik Galilei beskrev dem. Rommet er funnet på.", "Vi har valgt at det renner 20 g vann per sekund. Galilei oppga ikke tallet.", "Vannet renner like fort hele tida her. I et ekte kar går det litt saktere når vannstanden synker.", "Kula ruller uten å gli og uten friksjon ellers. Den er tegnet større enn den var.", "Historien om at han slapp kuler fra tårnet i Pisa, står i en biografi av eleven hans, Viviani. De fleste historikere tviler på at det skjedde slik."],
    kilder: [["https://galileoandeinstein.phys.virginia.edu/tns_draft/tns_160to243.html", "Galilei: Two New Sciences, tredje dag (1638, oversatt av Crew og de Salvio 1914)", "Beskrivelsen av renna, målingene og sitatet"], ["https://mathshistory.st-andrews.ac.uk/Biographies/Galileo/", "MacTutor: Galileo Galilei", "Når han arbeidet med skråplanet, og hvordan boka ble utgitt"], ["https://uni-flensburg.de/en/working-group-physics/histolab/thematical-subsections/mechanics/galileos-inclined-plane-experiment", "Europa-Universität Flensburg: Galileis skråplan", "En kopi av renna, 6,7 m lang"], ["https://physicsworld.com/a/the-legend-of-the-leaning-tower/", "Physics World: The legend of the leaning tower (2003)", "Om historien fra Pisa"]],
  };
})());
