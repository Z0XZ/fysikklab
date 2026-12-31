// 1967: den første pulsaren. Eleven finner det samme rusket på tre papirremser, og måler så tida mellom pulsene i den trykte målingen fra 11. desember 1967.
"use strict";
TM.stopp((() => {
  // Dagene er tre av toppene i figur 2b hos Hewish m.fl. (1968). Klokkeslettet er regnet ut fra 14.01.00 UT 11. desember og 23 t 56 min 4 s mellom hver gang, som i artikkelen.
  // Radiokilden 3C 409 kommer 52 minutter etter. Forstyrrelsene, i timer UT, er funnet på.
  const DAG = [["13. august", 120, [20.4, 22.42]], ["25. august", 108, [20.02, 22.7]], ["8. september", 94, [21.72, 22.35]]].map(([navn, n, forst]) => ({ navn, n, t: 14 + 1 / 60 + n * (24 - 23 - 56 / 60 - 4 / 3600), forst }));
  const FRA = 19.6, TIL = 23.1, P0 = 1.3295, FASE = .019;   // perioden og fasen i den digitaliserte kurven (TID.bell: 0 er papirets kant, tida er i sekunder)
  const klem = (a, b, c) => TM.klem(a, b, c), kl = (t) => { const m = Math.round(t * 60); return `${Math.floor(m / 60)}.${String(m % 60).padStart(2, "0")}`; }, funnet = () => DAG.filter((_, i) => st.r[i]).length; let st = null;
  const nok = () => funnet() === 3 && st.P;
  const stoy = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x) - .5; };
  // Utslaget på papiret ved klokkeslettet t, i andeler av høyden på remsa
  function utslag(d, k, j, t) {
    let v = stoy(j, k) * .035 + Math.sin(j * .05 + k) * .008; const kilde = d.t + 52 / 60, q = (t - kilde) * 60; v += .62 * Math.exp(-((q / 3.3) ** 2)) * (1 + .10 * stoy(j, k + 9));
    for (const f of d.forst) { const s = Math.abs(t - f) * 60; if (s < 3.6) v += (.35 + .9 * Math.abs(stoy(j, k + 3))) * (stoy(j, k + 5) > -.12 ? 1 : .05) * (1 - s / 5); }
    const r = Math.abs(t - d.t) * 60; if (r < 2.1) v += (.06 + .30 * Math.abs(stoy(j, k + 7))) * (1 - (r / 2.3) ** 4); return v;
  }

  function lag(el) {
    el.innerHTML = `<canvas id="t67-papir" role="img" aria-label="Papiret fra skriveren. Klikk på et utslag, eller bruk piltastene og Enter."></canvas>
      <div class="t67-nede"><div class="t67-styr"><div class="tm-linje" id="t67-a"><label for="t67-p">Avstand mellom strekene</label><input type="range" id="t67-p" min="0.5" max="3" step="0.01"><b id="t67-ps"></b></div>
      <div class="tm-linje"><button type="button" class="tm-kn" id="t67-bytt"></button><button type="button" class="tm-kn hoved" id="t67-noter">Strekene passer</button></div><p class="tm-raad" id="t67-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t67-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t67-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div></div>`;
    const $ = (s) => el.querySelector("#t67-" + s), C = $("papir"); let raskt = funnet() === 3, P = st.P || 2.2, f0 = 49.5, drar = null, V = null, peker = null;
    const raad = (t) => { $("raad").textContent = t; };
    function vis_() {
      const ferdig = funnet() === 3; $("a").hidden = $("noter").hidden = !raskt; $("bytt").hidden = !ferdig; $("bytt").textContent = raskt ? "Se på de tre papirene igjen" : "La penna gå fortere"; $("p").value = P; $("ps").textContent = `${TM.komma(P, 2)} s`;
      $("tab").innerHTML = `<table><thead><tr><th>Dato</th><th>Klokka</th><th>Tidligere per døgn</th></tr></thead><tbody>${DAG.map((d, i) => `<tr><td>${d.navn}</td><td>${st.r[i] ? `<b>${kl(st.r[i])}</b>` : "<i>ikke funnet</i>"}</td><td>${i && st.r[i] && st.r[i - 1] ? `${TM.komma((st.r[i - 1] - st.r[i]) * 60 / (DAG[i - 1].n - d.n), 1)} min` : ""}</td></tr>`).join("")}</tbody></table><table><tbody><tr><td>Tid mellom to pulser</td><td>${st.P ? `<b>${TM.komma(st.P, 2)} s</b>` : ""}</td></tr></tbody></table>`; $("hvorfor").hidden = !nok();
    }
    function proev(i, t) {
      const d = DAG[i], min = (x) => Math.abs(t - x) * 60; if (st.r[i]) { raad(`Rusket fra ${d.navn} er alt notert.`); return; }
      if (min(d.t) < 5) { st.r[i] = d.t; TM.lagre(); vis_(); const n = funnet(); raad(n === 1 ? `Notert: rusk klokka ${kl(d.t)}. Er det der på de andre dagene også?` : n === 2 ? "Notert. Se på klokkeslettene. Hvor tror du det ligger på det siste papiret?" : "Rusket kommer nesten 4 minutter tidligere for hvert døgn. Det gjør stjernene også. La penna gå fortere, så ser du hva rusket er."); }
      else if (min(d.t + 52 / 60) < 8) raad("Dette er en vanlig radiokilde. Den stiger og synker jevnt når jorda dreier antennen forbi. Let etter noe som ikke likner."); else if (d.forst.some((f) => min(f) < 6)) raad("Dette er en forstyrrelse fra jorda. Den gir kraftige, hakkete utslag. Let etter noe svakere."); else raad("Her er det bare støy fra mottakeren.");
    }
    function noter() {
      if (!raskt) return; const midt = 50, k = Math.round((midt - FASE) / P0), naer = f0 + Math.round((midt - f0) / P) * P, feil = Math.abs(naer - (FASE + P0 * Math.round((naer - FASE) / P0)));
      if (Math.abs(P / P0 - 1) < .0135) { if (feil > .26) { raad("Avstanden ser riktig ut, men strekene ligger ved siden av pulsene. Dra dem sidelengs på papiret."); return; } st.P = Math.round(P * 100) / 100; TM.lagre(); vis_(); raad(nok() ? "Notert. Pulsene kommer helt jevnt, men noen er sterke og andre nesten borte. Hva kan sende ut noe slikt?" : "Notert."); return; }
      raad(Math.abs(P / P0 - 2) < .04 ? "Strekene treffer annenhver puls. Se på de små utslagene mellom dem." : Math.abs(P / P0 - .5) < .02 ? "Annenhver strek treffer ingenting. Gjør avstanden større." : k && Math.abs(P / P0 - 1) < .06 ? "Nesten. Strekene kommer ut av takt mot kantene. Juster litt til." : "Strekene passer ikke. Begynn med de to store pulsene ved siden av hverandre, og se om resten følger.");
    }
    function papir(g, x, y, w, h, rute) { g.fillStyle = "#efe6cf"; g.fillRect(x, y, w, h); g.strokeStyle = "#c98f6a55"; g.lineWidth = 1; g.beginPath(); for (let q = x; q <= x + w; q += rute) { g.moveTo(q, y); g.lineTo(q, y + h); } for (let q = y; q <= y + h; q += rute) { g.moveTo(x, q); g.lineTo(x + w, q); } g.stroke(); }
    function tegn() {
      const [g, W, H] = TM.lerret(C); if (!W) return; const px = klem(W * .0115, 13, 20), topp = Math.max(46, H * .13); g.fillStyle = "#060a12"; g.fillRect(0, 0, W, H); g.textBaseline = "middle"; const L = 12, R = W - 12;
      if (!raskt) {
        const h = (H - topp - px * 2.2) / 3, X = (t) => L + (R - L) * (t - FRA) / (TIL - FRA); V = { X, topp, h, inv: (x) => FRA + (x - L) / (R - L) * (TIL - FRA) };
        DAG.forEach((d, i) => {
          const y = topp + i * h, b = y + h * .84; papir(g, L, y, R - L, h - 7, h / 6); g.strokeStyle = "#1c2f66"; g.lineWidth = 1.5; g.lineJoin = "round"; g.beginPath(); const n = Math.round(clampN(R - L)); for (let j = 0; j <= n; j++) { const t = FRA + (TIL - FRA) * j / n; g.lineTo(X(t), b - klem(utslag(d, i, j, t), -.05, 1.05) * h * .70); } g.stroke();
          g.font = `700 ${px}px ${Sim.SANS}`; g.textAlign = "left"; g.fillStyle = "#efe6cfdd"; g.fillRect(L + 6, y + 5, g.measureText(d.navn).width + 10, px * 1.5); g.fillStyle = "#3a2714"; g.fillText(d.navn, L + 11, y + 5 + px * .8);
          if (st.r[i]) { g.strokeStyle = "#c8321c"; g.lineWidth = 3; g.beginPath(); g.ellipse(X(d.t), b - h * .11, Math.max(13, (R - L) * .013), h * .24, 0, 0, 7); g.stroke(); g.fillStyle = "#a82612"; g.textAlign = "center"; g.fillText(`kl. ${kl(d.t)}`, X(d.t), b - h * .48); }
        });
        g.font = `600 ${px}px ${Sim.SANS}`; g.textAlign = "center"; g.fillStyle = "#c3b69b"; for (const t of [20, 20.5, 21, 21.5, 22, 22.5, 23]) { g.fillText(kl(t), X(t), H - px * 1.05); g.strokeStyle = "#3a271433"; g.beginPath(); g.moveTo(X(t), topp); g.lineTo(X(t), topp + 3 * h - 7); g.stroke(); }
        if (peker) { const i = klem(peker[0], 0, 2); g.strokeStyle = "#c8321c"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(peker[1]), topp + i * h); g.lineTo(X(peker[1]), topp + i * h + h - 7); g.stroke(); }
        return;
      }
      const D = TID.bell, t0 = D.t0, t1 = D.t0 + D.dt * (D.v.length - 1), X = (t) => L + (R - L) * (t - t0) / (t1 - t0), bunn = H - px * 2.4, y0 = topp + (bunn - topp) * .24, k = (bunn - topp) * .60 / 14; V = { X, pr: (R - L) / (t1 - t0), FASE, P0 }; papir(g, L, topp, R - L, bunn - topp, (R - L) / 27);
      for (let t = f0 - Math.ceil((f0 - t0) / P) * P; t <= t1; t += P) { if (t < t0) continue; g.strokeStyle = "#d8402888"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), topp + px * 2); g.lineTo(X(t), bunn); g.stroke(); }
      g.strokeStyle = "#1c2f66"; g.lineWidth = 2.4; g.lineJoin = "round"; g.beginPath(); D.v.forEach((v, i) => g.lineTo(X(t0 + i * D.dt), y0 + v * k)); g.stroke();
      g.font = `600 ${px}px ${Sim.SANS}`; g.fillStyle = "#3a2714"; g.textAlign = "left"; g.fillText("Måling 11. desember 1967. Pulsene går nedover.", L + 10, topp + px); g.textAlign = "center"; g.fillStyle = "#c3b69b"; for (let s = 0; s <= 25; s += 5) g.fillText(`${s} s`, X(37 + s), bunn + px * 1.1);
    }
    const clampN = (w) => klem(w, 500, 1500), xy = (e) => { const r = C.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    C.addEventListener("pointerdown", (e) => { if (!V) return; const [x, y] = xy(e); if (raskt) { drar = [x, f0]; C.setPointerCapture(e.pointerId); } else { const i = Math.floor((y - V.topp) / V.h); if (i >= 0 && i < 3) { peker = null; proev(i, V.inv(x)); } } });
    C.addEventListener("pointermove", (e) => { if (drar && raskt) { f0 = drar[1] + (xy(e)[0] - drar[0]) / V.pr; f0 -= Math.round((f0 - 49.5) / P) * P; } }); for (const n of ["pointerup", "pointercancel"]) C.addEventListener(n, () => { drar = null; });
    $("p").addEventListener("input", () => { P = Number($("p").value); vis_(); }); $("noter").addEventListener("click", noter);
    $("bytt").addEventListener("click", () => { raskt = !raskt; vis_(); raad(raskt ? "Her går papiret så fort at du ser hvert sekund. Rusket er en rekke pulser. Still inn strekene så de passer med alle pulsene." : "Sett ring rundt rusket på alle tre."); });
    return {
      vis() { vis_(); if (!funnet()) raad("Bell gikk gjennom 30 meter slikt papir hver dag. Finn det lille rusket som verken likner en radiokilde eller en forstyrrelse. Klikk på det på alle tre papirene."); else if (raskt && !st.P) raad("Still inn strekene så de passer med alle pulsene."); }, tegn, maal: () => ({ ...V, f0, DAG }),
      tast(e) {
        const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key], o = { ArrowUp: 1, ArrowDown: -1 }[e.key], annen = e.target.closest && e.target.closest("button, input"); if (!k && !o && e.key !== "Enter") return; if (annen && (e.key === "Enter" || e.target.id === "t67-p")) return; e.preventDefault();
        if (raskt) { if (k) f0 += k * .03; else if (o) { P = klem(Math.round((P + o * .01) * 100) / 100, .5, 3); vis_(); } else noter(); } else { if (!peker) peker = [0, 21]; else if (k) peker[1] = klem(peker[1] + k * (e.shiftKey ? .2 : .03), FRA, TIL); else if (o) peker[0] = klem(peker[0] - o, 0, 2); else proev(peker[0], peker[1]); }
      },
    };
  }

  function tegnForklar(g, W, H, i, test) {
    const str = klem(W * .018, 15, 21), u = test.querySelector(".treff");
    if (i === 1) {
      // Perioden slik den ville endret seg med en sender på en planet som jorda: P · v/c, med 29,8 km/s
      const { X, Y, x0, y1 } = TM.akser(g, W, H, { x: [0, 90, 180, 270, 360], y: [-100, 0, 100], xm: 370, ym: 160, y0v: -160, xn: "døgn", yn: "endring i tida mellom pulsene (milliondels sekund)", venstre: 74 }); g.strokeStyle = "#ffcf7a"; g.lineWidth = 2.5; g.setLineDash([9, 7]); g.beginPath(); for (let d = 0; d <= 366; d += 2) g.lineTo(X(d), Y(133 * Math.sin(2 * Math.PI * d / 365.25))); g.stroke(); g.setLineDash([]);
      g.strokeStyle = "#7fd1ff"; g.lineWidth = 6; g.beginPath(); g.moveTo(X(30), Y(0)); g.lineTo(X(55), Y(0)); g.stroke(); g.font = `600 ${str}px ${Sim.SANS}`; g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#ffcf7a"; g.fillText("sender på en planet som jorda", X(150), Y(118)); g.fillStyle = "#7fd1ff"; g.fillText("målt i 25 døgn: ingen endring", X(60), Y(-16)); g.textAlign = "left"; return;
    }
    if (i === 2) {
      const rad = [["Sola", 4.64, "4,6 s", 0], ["Jorda", .0425, "0,04 s", 0], ["Målt: høyst så lenge varer pulsen", .016, "0,016 s", 1], ["En stjerne på 20 km", 6.7e-5, "0,00007 s", 2]], X = (t) => 20 + (W - 40) * klem((Math.log10(t) + 5) / 6.4, .02, 1); g.textBaseline = "middle"; g.textAlign = "left"; g.font = `700 ${str}px ${Sim.SANS}`; g.fillStyle = "#ffd27a"; g.fillText("Så lang tid bruker lyset på å krysse kilden", 20, 20); const h = (H - 100) / 4;
      g.strokeStyle = "#7fd1ff"; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(X(.016), 44); g.lineTo(X(.016), H - 40); g.stroke(); g.setLineDash([]);
      rad.forEach(([n, t, s, f], r) => { const y = 54 + r * h; g.font = `600 ${str}px ${Sim.SANS}`; g.fillStyle = "#05070b"; g.fillRect(18, y, g.measureText(`${n}: ${s}`).width + 6, str * 1.25); g.fillStyle = "#f4ead6"; g.fillText(`${n}: ${s}`, 20, y + str * .6); g.fillStyle = ["#c98a6a", "#7fd1ff", "#8fe0a6"][f]; g.fillRect(20, y + str * 1.4, X(t) - 20, h * .42); }); g.fillStyle = "#c3b69b"; g.textAlign = "right"; g.fillText("Søylene er i logaritmisk skala", W - 16, H - 16); return;
    }
    const { X, Y, str: s2 } = TM.akser(g, W, H, { x: [0, 5, 10, 15, 20, 25], y: [20, 20.5, 21, 21.5, 22, 22.5], xm: 28, ym: 22.6, y0v: 19.8, xn: "døgn etter 13. august", yn: "klokkeslett", yf: kl, venstre: 74 });
    if (i !== null) { let treff = 0; g.strokeStyle = "#ffcf7a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(0), Y(st.r[0])); g.lineTo(X(27), Y(st.r[0])); g.stroke(); DAG.forEach((d, k) => { if (Math.abs(st.r[k] - st.r[0]) < .1) treff++; }); g.fillStyle = "#ffcf7a"; g.font = `600 ${s2}px ${Sim.SANS}`; g.textAlign = "left"; g.fillText("noe som følger klokka", X(12), Y(st.r[0]) - s2); g.strokeStyle = "#7fd1ff88"; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(X(0), Y(DAG[0].t)); g.lineTo(X(27), Y(DAG[0].t - 27 * 3.93 / 60)); g.stroke(); g.setLineDash([]); g.fillStyle = "#7fd1ff"; g.fillText("stjernene", X(14), Y(DAG[0].t - 14 * 3.93 / 60) - s2 * .9); if (u) u.innerHTML = `Linja treffer <b>${treff} av 3</b> dager.`; }
    DAG.forEach((d, k) => { if (!st.r[k]) return; g.fillStyle = "#fff"; g.strokeStyle = "#7fd1ff"; g.lineWidth = 3; g.beginPath(); g.arc(X(120 - d.n), Y(st.r[k]), 6, 0, 7); g.fill(); g.stroke(); });
  }

  return {
    aar: 1967, navn: "Signalet som tikker", fag: "Fysikk 1", hvor: "Jocelyn Bell finner noe rart på papiret", topp: "Antennefeltet ved Cambridge", bilde: "radiofelt", knapp: "Se på papiret", ved: () => [...TID.merker.radiofelt.hytte, .055],
    intro: `<p>Mange stjerner skifter lysstyrke, men det går langsomt. De bruker gjerne timer eller dager. Ingen venter at en stjerne skal tikke som ei klokke.</p><p>Ved Cambridge har omtrent fem personer og noen sommerstudenter bygd en antenne av over tusen stolper og 190 km ledning. Studenten Jocelyn Bell skal bruke den til å finne fjerne galakser som sender ut radiobølger. Antennen peker fast, og himmelen dreier forbi.</p><p>Fire skrivere tegner signalet på papir, 30 meter hver dag. Bell leser alt selv. Noen ganger er det et lite rusk der som ikke likner noe hun kjenner.</p>`,
    gjett: { sp: "Gjett først: Rusket viser seg å være pulser. Hvor jevnt kommer de?", valg: ["Omtrent som hjerteslag", "Som et armbåndsur, noen sekunder feil per døgn", "Enda bedre, noen sekunder feil per år"] },
    lag(el, s) { st = s; st.r = st.r || {}; return lag(el); },
    forklar: {
      sp: "Hva sender ut pulsene?", riktig: 2, aria: "Figur som sammenligner målingene med forklaringen du prøver", tegn: tegnForklar,
      valg: [
        { t: "Noe på jorda", u: "En radar, en satellitt eller en maskin i nærheten forstyrrer antennen.", hjelp: () => '<p class="treff"></p>', feil: "Noe på jorda følger klokka vår. Rusket kom nesten 4 minutter tidligere for hvert døgn, akkurat som stjernene." },
        { t: "Små grønne menn", u: "En sivilisasjon på en planet ved en annen stjerne sender signaler.", hjelp: () => "<p>En planet går rundt stjerna si. Når den kommer mot oss, kommer pulsene tettere. Når den går fra oss, kommer de sjeldnere.</p>", feil: "Pulsene kom like tett hele tida, så senderen står ikke på en planet som går rundt noe. Rett før jul fant Bell dessuten et signal til, et helt annet sted på himmelen." },
        { t: "En ørliten stjerne som snurrer", u: "Den sender ut en stråle av radiobølger, som et fyrtårn. Vi får en puls for hver runde.", hjelp: () => "<p>Er kilden stor, kommer signalet fra den nærmeste siden før signalet fra den fjerneste. Da blir pulsen trukket ut i tid.</p>" },
      ],
    },
    slutt(s) {
      return {
        betyr: `<p>Du fant ${TM.komma(st.P, 2)} s mellom pulsene. Forskerne kom til 1,3372795 s. De skrev at tida var den samme med en nøyaktighet på minst 1 til 10 millioner.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 2 ? "Du gjettet riktig: " : "Du gjettet på mindre jevnt. "}En klokke som er så jevn, går noen sekunder feil på et år.</p>`}<p>Noe som gjentar seg så nøyaktig, må ha stor masse. Noe som sender så korte pulser, må være lite. I 1968 var det to forslag: en hvit dverg eller en nøytronstjerne. Så fant andre en pulsar som blinket 11 ganger i sekundet. Det var for fort for en hvit dverg. Pulsarene er nøytronstjerner, omtrent 15 km brede.</p><blockquote>Her prøvde jeg å få en doktorgrad ut av en ny teknikk, og så måtte noen tåpelige små grønne menn velge akkurat min antenne og min frekvens for å snakke med oss.</blockquote><p class="tm-lite">Jocelyn Bell Burnell i 1977, vår oversettelse.</p><p>Veilederen hennes, Antony Hewish, fikk nobelprisen i 1974 for oppdagelsen, sammen med Martin Ryle. Bell var ikke med. Selv har hun sagt at hun ikke er opprørt over det.</p>`,
        regn: { tittel: "Regn selv: Hvor stor kan kilden være?", sp: "<p>På én bestemt frekvens varer hver puls høyst 0,016 s. Da kan ikke lyset bruke lengre tid enn det på å gå fra den ene siden av kilden til den andre. Radiobølger går med lysfarten, 3,00 · 10⁸ m/s. Hvor bred kan kilden høyst være?</p>", navn: "s =", enhet: "km", sjekk: (v) => { const naer = (x) => Math.abs(v / x - 1) < .02; return naer(4800) ? "Det stemmer, og det er samme tall som i artikkelen fra 1968. Jorda er 12 700 km bred. Sola er over hundre ganger bredere enn jorda." : naer(4.8e6) ? "Du har svart i meter. Gjør det om til kilometer." : naer(4.012e5) || naer(3.99e5) ? "Du har brukt tida mellom to pulser. Bruk tida én puls varer." : naer(4.8) ? "Du mangler en faktor tusen. Regn ut svaret i meter først." : "Ikke helt. Bruk strekning = fart · tid."; } },
        videre: [["sim/hr-diagram", "Simulering: HR-diagrammet"], ["tema/kjerner-og-stjerner", "Tema: Kjerner og stjerner"], ["sim/spektre", "Simulering: Spektre"]],
      };
    },
    aerlig: ["Den raske kurven er lest av fra figur 1a i artikkelen fra 1968. Et trykt merke dekker litt av pulsen ved 3 s, så høyre side av den er tegnet inn av oss.", "Tida på figuren kan leses av med omtrent 1 % feil. Derfor får du 1,33 s og ikke 1,34 s.", "De tre papirremsene er tegnet av oss. Dagene er tre av toppene i artikkelen, og klokkeslettene er regnet ut fra tallene der. Radiokilden er 3C 409. Forstyrrelsene er funnet på.", "I virkeligheten var rusket borte mange av dagene. Bell så de første pulsene 28. november, etter flere uker med bare støy.", "Den stiplede kurven for en planet er regnet ut for en planet som går med samme fart som jorda. Målingen er rettet for jordas egen bevegelse.", "Antennen hadde 16 rader og var 470 m lang. Her er den mindre, og hytta er funnet på."],
    kilder: [["https://doi.org/10.1038/217709a0", "Hewish, Bell, Pilkington, Scott og Collins: Observation of a Rapidly Pulsating Radio Source (1968)", "Målekurven, dagene, perioden, hvor lenge pulsene varer og hvor stor kilden kan være"], ["https://bigear.org/CSMO/HTML/CS01/cs01p16.htm", "Jocelyn Bell Burnell: Little Green Men, White Dwarfs or Pulsars? (1977)", "Hvordan det skjedde, antennen, papiret, sitatet og det hun sier om nobelprisen"], ["https://www.cam.ac.uk/stories/journeysofdiscovery-pulsars", "University of Cambridge: Journeys of discovery", "Datoene i 1967, og størrelsen på en pulsar"], ["https://history.aip.org/exhibits/mod/pulsar/pulsar1/02.html", "American Institute of Physics: A Pulsar Discovery", "Hvorfor det ikke kunne være hvite dverger"], ["https://www.nobelprize.org/prizes/physics/1974/summary/", "Nobelprize.org: Fysikkprisen 1974", "Hvem som fikk prisen"]],
  };
})());
