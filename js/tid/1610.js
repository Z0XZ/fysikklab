// 1610: Galilei ser Jupiters måner. Månene er regnet ut for hver kveld (bygg/maaner.py), og eleven noterer dem i kikkerten.
"use strict";
TM.stopp((() => {
  const J = TID.jupiter, komma = (x, n) => TM.komma(x, n), klem = (a, b, c) => TM.klem(a, b, c), FEM = -J.jupiterflytt[1];
  let st = null, skift = -FEM, notat = [];   // skift: hvor langt en fjern stjerne flytter seg per døgn i forhold til Jupiter (negativt = mot øst)
  // Det som er synlig: Månene nær Jupiter drukner i gjenskinnet, og to som står tett, ser ut som én.
  function synlige(k) {
    const n = J.netter[k]; if (n.sky) return [];
    const l = n.m.map((q, i) => ({ x: q[0], y: q[1], v: klem((Math.abs(q[0]) - 1.26) / .08, 0, 1) * J.lys[i] })).filter((q) => q.v > .05).sort((a, b) => a.x - b.x), u = [];
    for (const q of l) { const s = u[u.length - 1]; if (s && q.x - s.x < .33) { const w = s.v + q.v; s.x = (s.x * s.v + q.x * q.v) / w; s.y = (s.y * s.v + q.y * q.v) / w; s.v = Math.min(1.25, w * .8); } else u.push({ ...q }); }
    return u;
  }
  const stjerne = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 12; i++) { const a = Math.PI * i / 6, q = i % 2 ? r * .42 : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); };

  function lag(el) {
    el.innerHTML = `<div class="tm-linse"><p class="tm-naar" id="t10-natt"></p><canvas id="t10-felt" tabindex="0" role="img" aria-label="Synsfeltet i kikkerten. Piltastene flytter kikkerten."></canvas><p class="tm-raad" id="t10-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><canvas id="t10-bok" role="img" aria-label="Notatene dine kveld for kveld"></canvas><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t10-neste">Neste kveld</button><button type="button" class="tm-kn" id="t10-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button><label id="t10-gl" hidden><input type="checkbox" id="t10-gal"> Vis hva Galilei noterte</label></div></div>`;
    const $ = (s) => el.querySelector("#t10-" + s), FE = $("felt"); let natt = Math.min(st.sett, J.netter.length - 1), flytt = [0, 0], fd = null, G = {};
    function tegnFelt(t) {
      const [g, W, H] = TM.lerret(FE); if (!W) return; const R = Math.min(W, H) / 2 - 6, k = R / 7.5, cx = W / 2, cy = H / 2, rolig = TM.rolig; G = { R, k, cx, cy };
      g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = "#070b16"; g.fillRect(0, 0, W, H);
      if (J.netter[natt].sky) for (let i = 0; i < 34; i++) { const x = cx + ((i * .381966 * 2.8 * R + (rolig ? 0 : t * 9) * (1 + i % 3 * .3)) % (2.8 * R)) - 1.4 * R, y = cy + Math.sin(i * 2.4) * R * .95, r = R * (.62 + .22 * Math.sin(i * 5)), s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, "rgba(88,97,116,.21)"); s.addColorStop(1, "rgba(92,102,122,0)"); g.fillStyle = s; g.fillRect(0, 0, W, H); }
      else {
        const jx = cx - flytt[0] * k, jy = cy + flytt[1] * k, sj = .35 * (rolig ? 0 : Math.sin(t * 7.3) + Math.sin(t * 11.7));
        g.globalCompositeOperation = "lighter"; const lys = (x, y, r, s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([a, f]) => q.addColorStop(a, f)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
        lys(jx, jy, k * 2.4, [[0, "rgba(255,232,190,.75)"], [.22, "rgba(255,220,165,.36)"], [.5, "rgba(170,160,220,.10)"], [1, "rgba(80,90,190,0)"]]); lys(jx + sj * .4, jy, k * .46, [[0, "#fff6e2"], [.72, "#ffe9bf"], [.88, "rgba(255,190,120,.7)"], [1, "rgba(150,120,255,0)"]]);
        for (const m of synlige(natt)) {
          const x = jx + m.x * k + sj, y = jy - m.y * k, b = m.v * (rolig ? 1 : .93 + .07 * Math.sin(t * 9 + m.x * 5));
          lys(x, y, k * .31 * (.8 + .35 * m.v), [[0, `rgba(255,252,244,${Math.min(1, b * 1.25)})`], [.3, `rgba(255,246,226,${Math.min(1, .95 * b)})`], [.45, `rgba(255,235,205,${.4 * b})`], [1, "rgba(130,150,255,0)"]]);
          if (notat[natt].some((q) => Math.abs(q - m.x) < .05)) { g.globalCompositeOperation = "source-over"; g.strokeStyle = "#e3b566"; g.lineWidth = 2; g.beginPath(); g.arc(x - sj, y, Math.max(9, k * .30), 0, 7); g.stroke(); g.globalCompositeOperation = "lighter"; }
        }
        g.globalCompositeOperation = "source-over";
      }
      const v = g.createRadialGradient(cx, cy, R * .72, cx, cy, R); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.92)"); g.fillStyle = v; g.fillRect(0, 0, W, H); g.restore();
      g.fillStyle = "#a99a7b"; g.font = Math.max(14, W * .017) + "px " + Sim.SANS; g.textAlign = "center"; g.textBaseline = "middle"; if (cx - R > 34) { g.fillText("øst", cx - R - 18, cy); g.fillText("vest", cx + R + 20, cy); } else { g.fillText("øst", cx - R + 20, cy + R * .55); g.fillText("vest", cx + R - 22, cy + R * .55); }
    }
    const settFlytt = (a, b) => { flytt = [klem(a, -7.5, 7.5), klem(b, -4, 4)]; };
    FE.addEventListener("pointerdown", (e) => { fd = { x: e.clientX, y: e.clientY, f: [...flytt], l: 0 }; FE.setPointerCapture(e.pointerId); });
    FE.addEventListener("pointermove", (e) => { if (!fd) return; const a = e.clientX - fd.x, b = e.clientY - fd.y; fd.l = Math.max(fd.l, Math.hypot(a, b)); if (fd.l > 4) settFlytt(fd.f[0] - a / G.k, fd.f[1] + b / G.k); });
    FE.addEventListener("pointerup", (e) => {
      if (fd && fd.l <= 4) {
        const r = FE.getBoundingClientRect(), x = e.clientX - r.left - G.cx, y = e.clientY - r.top - G.cy; let b = null, l = Math.max(18, G.k * .6);
        if (Math.hypot(x, y) < G.R) for (const m of synlige(natt)) { const d = Math.hypot(x - (m.x - flytt[0]) * G.k, y - (flytt[1] - m.y) * G.k); if (d < l) { l = d; b = m; } }
        if (b) { const i = notat[natt].findIndex((q) => Math.abs(q - b.x) < .05); if (i < 0) notat[natt].push(b.x); else notat[natt].splice(i, 1); TM.lagre(); etterNotat(); }
      }
      fd = null;
    });
    FE.addEventListener("pointercancel", () => { fd = null; });
    function etterNotat() {
      const n = J.netter[natt], a = notat[natt].length, alle = synlige(natt).length, siste = natt === J.netter.length - 1;
      $("raad").textContent = n.sky ? "Skyer. Galilei måtte også vente til neste kveld."
        : !a ? (natt ? "" : "Synsfeltet er smalt. Dra i bildet for å lete til begge sider. ") + "Klikk på stjernene du ser, så havner de i notatboka."
        : natt === 1 && a === alle ? "Du fant fire. Galilei noterte bare de tre på vestsiden denne kvelden. Den fjerde sto langt ute i øst, utenfor synsfeltet når Jupiter er i midten."
        : a < alle ? `Du har notert ${a}. Har du lett langt nok ut på begge sider?` : n.etter || `Du har notert ${a === 1 ? "den ene som er synlig." : `alle ${["", "", "to", "tre", "fire"][a]} som er synlige.`}`;
      $("neste").disabled = siste || (!n.sky && !a); $("neste").textContent = siste ? "Siste kveld" : "Neste kveld"; $("hvorfor").hidden = !(st.sett >= 4 && notat[4].length); $("gl").hidden = st.sett < 1; tegnBok();
    }
    function tegnBok() {
      const [g, W, H] = TM.lerret($("bok")); if (!W) return; const n = J.netter.length, h = (H - 26) / n, vis = $("gal").checked, x0 = Math.max(62, W * .10), cx = x0 + (W - x0 - 8) / 2, k = (W - x0 - 14) / 2 / 12, f = Math.min(Math.max(16, W * .026), h * .5); g.clearRect(0, 0, W, H); g.textBaseline = "middle";
      g.fillStyle = "#7a5c30"; g.font = `14px ${Sim.SANS}`; g.textAlign = "left"; g.fillText("øst", x0 + 2, 11); g.textAlign = "right"; g.fillText("vest", W - 6, 11);
      J.netter.forEach((q, i) => {
        const y = 22 + h * (i + .5); if (i === natt) { g.fillStyle = "#c9a45a55"; g.fillRect(0, y - h / 2 + 1, W, h - 2); }
        g.textAlign = "left"; g.font = `italic ${f}px Georgia`; g.fillStyle = i <= st.sett ? "#3a2714" : "#3a271466"; g.fillText(q.dag + ". jan.", 4, y); if (i > st.sett) return;
        if (q.sky) { g.textAlign = "center"; g.fillText("skyer", cx, y); return; }
        const to = vis && q.gal && (i < st.sett || notat[i].length > 0), ya = to ? y - h * .17 : y; g.strokeStyle = "#3a271433"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + 4, ya); g.lineTo(W - 8, ya); g.stroke();
        g.strokeStyle = "#3a2714"; g.lineWidth = 1.6; g.fillStyle = "#efe2c2"; g.beginPath(); g.arc(cx, ya, Math.min(6, h * .17), 0, 7); g.fill(); g.stroke(); g.fillStyle = "#3a2714"; notat[i].forEach((x) => stjerne(g, cx + x * k, ya, Math.min(7, h * .20)));
        if (to) { const yb = y + h * .27; g.fillStyle = "#a33a1c"; g.strokeStyle = "#a33a1c"; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, yb, Math.min(4.5, h * .12), 0, 7); g.stroke(); q.gal.forEach((x) => stjerne(g, cx + x * k, yb, Math.min(5.5, h * .15))); }
      });
    }
    function visNatt() { const n = J.netter[natt]; if (natt > st.sett) { st.sett = natt; TM.lagre(); } flytt = [0, 0]; $("natt").textContent = `${n.dag}. januar 1610${n.sky ? "" : ", " + n.naar}`; etterNotat(); }
    $("neste").addEventListener("click", () => { natt++; visNatt(); FE.focus({ preventScroll: true }); }); $("gal").addEventListener("change", tegnBok);
    $("bok").addEventListener("click", (e) => { const r = $("bok").getBoundingClientRect(), i = Math.floor((e.clientY - r.top - 22) / ((r.height - 26) / J.netter.length)); if (i >= 0 && i <= st.sett) { natt = i; visNatt(); } });
    return { vis() { visNatt(); FE.focus({ preventScroll: true }); }, tegn: tegnFelt, pass: tegnBok, tast(e) { const d = { ArrowLeft: [-.6, 0], ArrowRight: [.6, 0], ArrowUp: [0, .6], ArrowDown: [0, -.6] }[e.key]; if (d && !/INPUT/.test(e.target.tagName)) { e.preventDefault(); settFlytt(flytt[0] + d[0], flytt[1] + d[1]); } } };
  }

  function tegnForklar(g, W, H, i, test) {
    const n = J.netter.length, topp = 30, bunn = i === 2 ? H * .27 : 8, h = (H - topp - bunn) / n, x0 = 80, vv = (t) => topp + h * (t - 7 + .5), him = i === 1; g.textBaseline = "middle"; g.font = `${Math.max(15, W * .0125)}px ${Sim.SANS}`;
    let cx = x0 + (W - x0 - 10) / 2, k = (W - x0 - 26) / 2 / 12, sum = 0; const jp = J.netter.map((q, j) => (sum -= j ? J.jupiterflytt[j] : 0)); if (him) { k = (W - x0 - 26) / (sum + 24); cx = x0 + 13 + 12 * k; }
    g.fillStyle = "#c3b69b"; g.textAlign = "left"; g.fillText("← øst", x0, 14); g.textAlign = "right"; g.fillText("vest →", W - 6, 14);
    if (i === 2) J.farger.forEach((f, m) => { g.strokeStyle = f; g.lineWidth = 2; g.beginPath(); J.kurve.forEach((q) => { const y = vv(q.t); if (y >= topp && y <= H - bunn) g.lineTo(cx + q.x[m] * k, y); }); g.stroke(); });
    let treff = 0, alle = 0; const f0 = notat[0];
    J.netter.forEach((q, j) => {
      const y = vv(q.dag), jx = cx + (him ? jp[j] : 0) * k; g.fillStyle = "#c3b69b"; g.textAlign = "left"; g.fillText(q.dag + ". jan.", 6, y - (q.sky ? 8 : 0)); if (q.sky) { g.fillStyle = "#93a0b2"; g.fillText("skyer", 6, y + 9); }
      if (i !== 2) { g.strokeStyle = "#ffffff18"; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.lineTo(W - 6, y); g.stroke(); } g.fillStyle = "#ffdf9e"; g.beginPath(); g.arc(jx, y, 7, 0, 7); g.fill();
      if (i === 0) { g.strokeStyle = "#ff9d76"; g.lineWidth = 2; f0.forEach((x) => { const s = x + skift * (q.dag - 7); if (Math.abs(s) < 12) { g.beginPath(); g.arc(cx + s * k, y, 10, 0, 7); g.stroke(); } }); if (j && !q.sky) notat[j].forEach((x) => { alle++; if (f0.some((z) => Math.abs(z + skift * (q.dag - 7) - x) < .45)) treff++; }); }
      g.fillStyle = "#fff"; notat[j].forEach((x) => { g.beginPath(); g.arc(jx + x * k, y, 4.5, 0, 7); g.fill(); });
    });
    if (him) { g.strokeStyle = "#ffdf9e88"; g.setLineDash([5, 5]); g.beginPath(); J.netter.forEach((q, j) => g.lineTo(cx + jp[j] * k, vv(q.dag))); g.stroke(); g.setLineDash([]); g.fillStyle = "#ffdf9e"; g.textAlign = "left"; g.fillText("Jupiter", cx + jp[7] * k + 14, vv(14)); }
    if (i === 2) {
      const y = H - bunn / 2 + 8, e = Math.min(.30, bunn / 2 / (12 * k) * .86), q = J.netter[Math.max(...notat.map((z, j) => (z.length ? j : 0)))]; g.fillStyle = "#c3b69b"; g.textAlign = "left"; g.fillText(`Banene på skrå ovenfra, ${q.dag}. januar`, 6, H - bunn + 10);
      J.radier.forEach((r, m) => { g.strokeStyle = J.farger[m] + "99"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, y, r * k, r * k * e, 0, 0, 7); g.stroke(); }); g.fillStyle = "#ffdf9e"; g.beginPath(); g.arc(cx, y, 8, 0, 7); g.fill();
      q.m.forEach((p, m) => { g.fillStyle = J.farger[m]; g.beginPath(); g.arc(cx + p[0] * k, y + p[2] * k * e, 6, 0, 7); g.fill(); }); g.textAlign = "right"; let x = W - 6; J.navn.map((s, j) => [s, j]).reverse().forEach(([s, j]) => { g.fillStyle = J.farger[j]; g.fillText(s, x, H - bunn + 10); x -= g.measureText(s).width + 14; });
    }
    if (i === 0 && test.querySelector("output")) { test.querySelector("output").textContent = `${komma(Math.abs(skift))}′ mot ${skift < 0 ? "øst" : "vest"}`; test.querySelector(".treff").innerHTML = `Ringene viser hvor stjernene fra 7. januar skulle ha vært. De treffer <b>${treff} av ${alle}</b> stjerner de andre kveldene.`; }
  }

  return {
    aar: 1610, navn: "Galilei og Jupiter", fag: "Fysikk 2", hvor: "Padova, 7. januar, en time etter solnedgang", topp: "Padova, januar 1610", bilde: "hage", knapp: "Se i kikkerten",
    ved: () => { const m = TID.merker.hage; return [(m.okular[0] + m.linse[0]) / 2, (m.okular[1] + m.linse[1]) / 2, .19]; },
    intro: `<p>De fleste lærde mente at alt på himmelen går rundt jorda. Kopernikus hadde i 1543 foreslått at jorda går rundt sola, men få trodde på det.</p><p>En innvending var: Hvis jorda farer av gårde rundt sola, hvordan kan månen følge med?</p><p>I hagen står en kikkert som Galilei har laget selv. Det klare lyset høyt på himmelen, like over månen, er Jupiter.</p>`,
    lag(el, s) { st = s; st.sett = st.sett || 0; st.notat = st.notat || J.netter.map(() => []); notat = st.notat; return lag(el); },
    forklar: {
      sp: "Hva kan forklare notatene dine?", riktig: 2, aria: "Notatene dine sammen med forklaringen du prøver", tegn: tegnForklar,
      valg: [
        { t: "Små stjerner langt bak", u: "De står stille, og det er Jupiter som flytter seg foran dem.", hjelp: () => `<label>Så langt flytter stjernene seg i forhold til Jupiter per døgn: <b><output></output></b><input type="range" min="-8" max="8" step="0.1" value="${skift}"></label><p class="tm-lite">Beregningene for januar 1610 sier at Jupiter gikk omtrent 5′ mot vest per døgn. Da skulle stjernene bak ha flyttet seg like langt mot øst.</p><p class="treff"></p>`, etter: (t, tegn) => t.querySelector("input").addEventListener("input", (e) => { skift = Number(e.target.value); tegn(); }), feil: "Se på avstandene mellom stjernene. De endrer seg fra kveld til kveld. Det kan ikke skje hvis alle står stille." },
        { t: "De går rundt jorda", u: "Slik månen vår gjør, og slik nesten alle trodde at alt gjorde.", hjelp: () => `<p>Her er de samme notatene, men nå er Jupiter tegnet der den sto på himmelen hver kveld.</p><p class="tm-lite">Jupiter flyttet seg over ${Math.round(-J.jupiterflytt.reduce((a, b) => a + b, 0))}′ mot vest fra 7. til 17. januar.</p>`, feil: "Se på hvor de er i forhold til Jupiter. De følger med Jupiter hver eneste kveld, og svinger fram og tilbake rundt den. Ingenting på bildet holder seg rundt jorda." },
        { t: "De går rundt Jupiter", u: "Vi ser banene fra siden.", hjelp: () => `<p>Hver kurve er en måne som går i bane rundt Jupiter. Vi ser banen fra siden, så månen svinger fram og tilbake.</p><p class="tm-lite">Kurvene er regnet ut med dagens tall for månene.</p>` },
      ],
    },
    slutt: () => ({
      betyr: `<p>Stjernene er måner som går rundt Jupiter. Altså går ikke alt på himmelen rundt jorda.</p><p>Månene svarte også på innvendingen: Jupiter flytter seg og beholder fire måner. Da kan jorda flytte seg og beholde sin ene.</p><blockquote>… nå ser vi ikke bare én planet som går rundt en annen, men fire som går rundt Jupiter, slik månen går rundt jorda.</blockquote><p class="tm-lite">Galilei i Sidereus Nuncius, mars 1610. Forkortet og oversatt fra den engelske utgaven fra 1880.</p><p>Observasjonene beviste ikke at jorda går rundt sola. De viste at en planet kan ha sine egne måner, og at Kopernikus kunne ha rett.</p>`,
      regn: { tittel: "Regn selv: Hvor lang tid bruker den ytterste månen?", sp: "<p>Finn den ytterste månen i notatene. Når er den lengst ute i øst, og når er den lengst ute i vest?</p>", navn: "Omløpstid:", enhet: "døgn", sjekk: (v) => (v >= 15 && v <= 18.5 ? "Det stemmer godt. Den bruker 16,7 døgn. Månen heter Callisto i dag." : v >= 7 && v <= 9.3 ? "Fra lengst i øst til lengst i vest er bare halve runden." : "Ikke helt. Tell døgnene fra den er lengst ute i øst til den er lengst ute i vest. Hvor stor del av runden er det?") },
      videre: [["opplegg/jupiters-maner", "Jupiters måner og Keplers tredje lov", "Bruk månene til å finne massen til Jupiter"], ["sim/satellittbaner", "Simulering: Satellittbaner"]],
    }),
    aerlig: ["Månene står der de sto over Padova hver kveld, regnet ut med dagens tall.", "Synsfeltet er 15′, omtrent halvparten av månens bredde, omtrent som i kikkertene til Galilei.", "Linja er tegnet vannrett. På himmelen sto den på skrå.", "Gjenskinnet er forenklet: Måner nærmere enn omtrent 0,9′ fra kanten av Jupiter er skjult.", "Kildene er ikke enige om han sto i hagen eller ved et vindu. Hagen og husene er funnet på."],
    kilder: [["https://www.gutenberg.org/ebooks/46036", "Galilei: The Sidereal Messenger (1610, oversatt av E. S. Carlos 1880)", "Notatene hans kveld for kveld, og sitatet"], ["https://arxiv.org/abs/1206.4244", "Bernieri: Learning from Galileo’s errors (2012)", "Hva kikkerten kunne skille"], ["https://arxiv.org/abs/2503.12543", "Longhin: gjennomgang av observasjonene (2025)", "Tidspunktene og hvilke måner han så"], ["https://catalogue.museogalileo.it/object/GalileosTelescope.html", "Museo Galileo: Galileis kikkert", "Lengden, kledningen og synsfeltet"], ["", "Meeus: Astronomical Algorithms, kapittel 44", "Formlene for hvor månene sto"]],
  };
})());
