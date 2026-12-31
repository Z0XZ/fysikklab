// 1831: Faraday oppdager induksjon. Først jernringen (29. august), så magneten i spolen (17. oktober). Viseren drives av endringen i fluksen.
"use strict";
TM.stopp((() => {
  // Det eleven kan gjøre, og hva viseren gjør da: 1 = til høyre, −1 = til venstre, 0 = i ro
  const RAD = [["paa", "ring", "Strømmen slås på", 1], ["staar", "ring", "Strømmen står på", 0], ["av", "ring", "Strømmen slås av", -1], ["Ninn", "spole", "Nordenden føres inn", 1], ["ro", "spole", "Magneten ligger stille inni", 0], ["Nut", "spole", "Nordenden trekkes ut", -1], ["Sinn", "spole", "Sørenden føres inn", -1], ["Sut", "spole", "Sørenden trekkes ut", 1]];
  const NAVN = { "-1": "← venstre", 0: "i ro", 1: "høyre →" }; let st = null;
  const klem = (a, b, c) => TM.klem(a, b, c), alt = () => RAD.every((r) => r[0] in st.svar);

  function lag(el) {
    el.innerHTML = `<div class="tm-venstre"><div class="tm-linje tm-faner" role="group" aria-label="Velg forsøk"><button type="button" class="tm-kn" data-o="ring">29. august: jernringen</button><button type="button" class="tm-kn" data-o="spole">17. oktober: magneten i spolen</button></div>
      <canvas id="t31-bord" role="img" aria-label="Bordet med spolen og galvanometeret. Dra i magneten."></canvas>
      <div class="tm-linje" id="t31-ringstyr"><button type="button" class="tm-kn hoved stor" id="t31-kontakt"></button></div>
      <div class="tm-linje" id="t31-spolestyr"><button type="button" class="tm-kn hoved" id="t31-inn"></button><span role="group" aria-label="Fart"><button type="button" class="tm-kn" data-fart="sakte">Sakte</button> <button type="button" class="tm-kn" data-fart="fort">Fort</button></span><button type="button" class="tm-kn" id="t31-snu">Snu magneten</button></div>
      <p class="tm-raad" id="t31-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><p class="tm-lite">Gjør forsøket, se på viseren, og kryss av hva den gjorde.</p><div class="tm-tabell" id="t31-tab"></div><div class="tm-rad"><button type="button" class="tm-kn hoved" id="t31-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div>`;
    const $ = (s) => el.querySelector("#t31-" + s), C = $("bord"); let pol = "N", x = 0, mal = null, fart = "fort", drar = null, sluttet = false, hast = false, strom = 0, vink = 0, vf = 0, V = {}, stille = 0, forrige = 0, siste = null;
    // x: hvor langt inn magneten er (0 = utenfor, 1 = helt inne). Fluksen gjennom spolen, fra 0 til 1:
    const fluks = (u) => { const d = 1 - u; return 1 / (1 + (d / .42) ** 4); }, F0 = fluks(0), F = (u) => (fluks(u) - F0) / (1 - F0);
    const gjort = (k) => { siste = { k, topp: 0, t: 0 }; if (!st.gjort.includes(k)) { st.gjort.push(k); TM.lagre(); } tabell(); };
    let side = 0;   // 0 når magneten sist var ute, 1 når den sist var inne
    function tegn(t, dt) {
      const o = st.oppsett; let emf = 0; const n = 6;
      for (let i = 0; i < n; i++) {
        const h = dt / n;
        if (o === "ring") { const s0 = strom; strom += ((sluttet ? 1 : 0) - strom) * Math.min(1, h / .05); emf = (strom - s0) / h * 480; }
        else {
          const f0 = F(x); if (mal !== null) { const v = fart === "fort" || hast ? 1 / .28 : 1 / 2.4; x = Math.abs(mal - x) <= v * h ? mal : x + Math.sign(mal - x) * v * h; if (x === mal) mal = null; } else if (drar) x += (drar.x - x) * Math.min(1, h * 22);
          emf = (F(x) - f0) / h * 340 * (pol === "N" ? 1 : -1);
        }
        vf += (emf - 23.3 * vink - 2.9 * vf) * h; vink = klem(vink + vf * h, -84, 84); if (Math.abs(vink) === 84) vf *= -.3;
      }
      stille = Math.abs(emf) < .5 ? stille + dt : 0;
      if (o === "spole") { if (x > .93 && side === 0) { side = 1; gjort(pol + "inn"); } if (x < .12 && side === 1) { side = 0; gjort(pol + "ut"); } if (x > .93 && stille > 1.6 && Math.abs(vink) < 2 && siste && siste.k.endsWith("inn")) gjort("ro"); }
      else if (sluttet && stille > 1.6 && Math.abs(vink) < 2 && siste && siste.k === "paa") gjort("staar");
      if (siste) { siste.t += dt; const topp = Math.max(forrige, Math.abs(vink)); if (siste.t < .9 && siste.k !== "ro" && siste.k !== "staar") { const m = Math.round(topp); if (m > (st.topp[siste.k] || 0)) { st.topp[siste.k] = m; tabell(); } } } forrige = Math.max(Math.abs(vink), forrige * Math.exp(-dt * 3));
      const [g, W, H] = TM.lerret(C); if (!W) return; const b = TM.bilde(o), w = Math.min(W, H * 2), h = w / 2; V = { x: (W - w) / 2, y: (H - h) / 2, w, h }; const m = TID.merker[o], P = (k) => [V.x + m[k][0] * w, V.y + m[k][1] * h]; g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.roundRect(V.x, V.y, w, h, 10); g.clip(); if (TM.klar(b)) g.drawImage(b, V.x, V.y, w, h); const px = Math.max(13, w * .0165);
      if (o === "spole") {
        const M = TM.bilde("magnet"), S = TM.bilde("spole-foran"), [a] = P("m0"), [c, my] = P("m1"), len = c - a, inne = (m.sp0[0] + m.sp1[0]) / 2 * w + V.x - len / 2, dx = (inne - a) * x, tyk = 2 * (my - P("mh")[1]);
        g.fillStyle = "rgba(0,0,0,.32)"; g.beginPath(); g.ellipse(a + dx + len / 2, my + tyk * 1.9, len * .52, tyk * .55, 0, 0, 7); g.fill(); if (TM.klar(M)) g.drawImage(M, V.x + dx, V.y, w, h); if (TM.klar(S)) g.drawImage(S, V.x, V.y, w, h);
        if (x > .05) { g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.strokeRect(a + dx, my - tyk / 2, len, tyk); g.setLineDash([]); }
        const hoyre = pol, venstre = pol === "N" ? "S" : "N", F2 = { N: "#ff9a8a", S: "#9cc8ff" }; TM.merke(g, hoyre, a + dx + len - px, my - tyk * 2.6 - px * .6, px * 1.1, F2[hoyre]); TM.merke(g, venstre, a + dx + px, my - tyk * 2.6 - px * .6, px * 1.1, F2[venstre]); TM.merke(g, "spole", (P("sp0")[0] + P("sp1")[0]) / 2, my + h * .15, px); V.m = [a + dx, my, len, inne - a];
      } else {
        const [ax, ay] = P("pol"), [bx, by] = P(sluttet ? "kopp" : "opp"); for (const [f, l] of [["#5b2409", w * .0055], ["#d9743a", w * .0036], ["#ffc79a", w * .0011]]) { g.strokeStyle = f; g.lineWidth = l; g.lineCap = "round"; g.beginPath(); g.moveTo(ax, ay); g.bezierCurveTo(ax - w * .07, ay + h * .02, bx - w * .06, by - h * .30, bx, by); g.stroke(); }
        const [kx, ky] = P("kopp"); V.k = [kx, ky]; TM.merke(g, sluttet ? "kontakt" : "ingen kontakt", kx, ky + h * .115, px); TM.merke(g, "batteri", ax + w * .15, ay + h * .175, px); TM.merke(g, "spole A", P("ra")[0], P("ra")[1] - h * .16, px, "#ffc79a"); TM.merke(g, "spole B", P("rb")[0], P("rb")[1] - h * .16, px);
      }
      const G0 = P("g0"), GX = P("gx"), GY = P("gy"), GS = P("gs"), v = vink * Math.PI / 180, N = (r, a, q = G0) => [q[0] + r * (Math.sin(a) * (GX[0] - G0[0]) + Math.cos(a) * (GY[0] - G0[0])), q[1] + r * (Math.sin(a) * (GX[1] - G0[1]) + Math.cos(a) * (GY[1] - G0[1]))];
      const naal = (q, f) => { const s = N(.88, v, q), b1 = N(.05, v + Math.PI / 2, q), b2 = N(.05, v - Math.PI / 2, q), e = N(.35, v + Math.PI, q); g.fillStyle = f; g.beginPath(); g.moveTo(...s); g.lineTo(...b1); g.lineTo(...e); g.lineTo(...b2); g.closePath(); g.fill(); }; naal([GS[0] + w * .004, GS[1] + h * .006], "rgba(0,0,0,.28)"); naal(G0, "#b3231a"); g.fillStyle = "#d9a441"; g.beginPath(); g.arc(...G0, w * .006, 0, 7); g.fill();
      TM.merke(g, "galvanometer", G0[0], V.y + h * .80, px); g.restore();
    }
    function tabell() {
      $("tab").innerHTML = `<table><tbody>${["ring", "spole"].map((o) => `<tr><th colspan="3">${o === "ring" ? "Jernringen" : "Magneten i spolen"}</th></tr>${RAD.filter((r) => r[1] === o).map(([k, , n]) => { const s = st.svar[k], kan = st.gjort.includes(k); return `<tr><td>${n}</td><td>${s !== undefined ? `<b>${NAVN[s]}</b>` : kan ? [-1, 0, 1].map((v) => `<button type="button" class="tm-kn liten" data-rad="${k}" data-v="${v}">${NAVN[v]}</button>`).join(" ") : "<i>ikke prøvd</i>"}</td><td>${st.topp[k] && s ? `opptil ${st.topp[k]}°` : ""}</td></tr>`; }).join("")}`).join("")}</tbody></table>`; $("hvorfor").hidden = !alt();
    }
    const raad = (t) => { $("raad").textContent = t; };
    function knapper() { const r = st.oppsett === "ring"; $("ringstyr").hidden = !r; $("spolestyr").hidden = r; el.querySelectorAll("[data-o]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.o === st.oppsett)); el.querySelectorAll("[data-fart]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fart === fart)); $("kontakt").textContent = sluttet ? "Bryt kontakten" : "Slutt kontakten"; $("inn").textContent = x > .5 || mal === 1 ? "Trekk magneten ut" : "Før magneten inn"; }
    const kontakt = () => { sluttet = !sluttet; gjort(sluttet ? "paa" : "av"); knapper(); }, inn = () => { hast = false; mal = x > .5 ? 0 : 1; knapper(); };
    function hint() { const mang = RAD.filter((r) => r[1] === st.oppsett && !(r[0] in st.svar)); raad(!mang.length ? (alt() ? "Alt er notert. Hva kan forklare det du så?" : st.oppsett === "ring" ? "Ringen er ferdig. Gå til magneten i spolen." : "Spolen er ferdig. Gå til jernringen.") : st.oppsett === "ring" ? "Spole A og spole B rører ikke hverandre. Bare jernet går gjennom begge. Slutt kontakten, vent, og bryt den igjen." : st.gjort.includes("Ninn") && st.gjort.includes("Nut") && !st.gjort.some((k) => k[0] === "S") ? "Prøv sakte og fort, og snu så magneten." : "Dra i magneten, eller bruk knappene. La den også ligge stille inne i spolen."); }
    function bytt(o) { st.oppsett = o; TM.lagre(); vink = vf = 0; siste = null; forrige = 0; if (o === "ring") { sluttet = false; strom = 0; } else { x = 0; side = 0; mal = drar = null; } knapper(); hint(); }
    el.querySelectorAll("[data-o]").forEach((b) => b.addEventListener("click", () => bytt(b.dataset.o))); el.querySelectorAll("[data-fart]").forEach((b) => b.addEventListener("click", () => { fart = b.dataset.fart; knapper(); }));
    $("kontakt").addEventListener("click", kontakt); $("inn").addEventListener("click", inn); $("snu").addEventListener("click", () => { if (x > .12) { raad("Trekk magneten ut først, så kan du snu den."); return; } pol = pol === "N" ? "S" : "N"; hint(); });
    $("tab").addEventListener("click", (e) => { const b = e.target.closest("[data-rad]"); if (!b) return; const r = RAD.find((q) => q[0] === b.dataset.rad), v = Number(b.dataset.v); if (v === r[3]) { st.svar[r[0]] = v; TM.lagre(); tabell(); hint(); } else raad(`Se en gang til på viseren: «${r[2]}».`); });
    const punkt = (e) => { const r = C.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, paa = (p) => st.oppsett === "spole" ? V.m && p[0] > V.m[0] - 15 && p[0] < V.m[0] + V.m[2] + 15 && Math.abs(p[1] - V.m[1]) < 45 : V.k && Math.hypot(p[0] - V.k[0], p[1] - V.k[1]) < 70;
    C.addEventListener("pointerdown", (e) => { const p = punkt(e); if (!paa(p)) return; if (st.oppsett === "ring") kontakt(); else { drar = { p0: p[0], x0: x, x }; mal = null; C.setPointerCapture(e.pointerId); } }); C.addEventListener("pointermove", (e) => { const p = punkt(e); C.style.cursor = drar ? "grabbing" : paa(p) ? (st.oppsett === "ring" ? "pointer" : "grab") : "default"; if (drar) { drar.x = klem(drar.x0 + (p[0] - drar.p0) / V.m[3], 0, 1); if ((drar.x > .5) !== (x > .5)) setTimeout(knapper, 200); } }); const slipp = () => { if (drar) { mal = drar.x > .5 ? 1 : 0; hast = true; } drar = null; knapper(); };   // slippes den underveis, glir den helt inn eller helt ut C.addEventListener("pointerup", slipp); C.addEventListener("pointercancel", slipp);
    return { vis() { bytt(st.oppsett); tabell(); }, tegn, tast(e) { if (st.oppsett !== "spole") return; const d = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (d !== undefined) { e.preventDefault(); hast = false; mal = d; setTimeout(knapper, 0); } } };
  }

  const SIER = [(k) => !["av", "Nut", "Sut"].includes(k), (k) => /inn$|ut$/.test(k), (k) => k !== "staar" && k !== "ro"];   // gir forklaringen utslag?
  return {
    aar: 1831, navn: "Magneten i spolen", fag: "Fysikk 2", hvor: "Faradays laboratorium i London", topp: "Royal Institution i London, 1831", bilde: "lab", knapp: "Gå til bordet",
    intro: `<p>I 1820 så Ørsted at en ledning med strøm virker på en kompassnål. Strøm lager altså magnetisme.</p><p>Da burde det gå an å snu det: Magnetisme burde lage strøm. Flere prøvde i årene etter, uten å lykkes.</p><p>På bordet står det Michael Faraday brukte: en ring av jern med to spoler, en magnet i en spole, og et galvanometer. Viseren slår ut når det går strøm gjennom galvanometeret.</p>`,
    gjett: { sp: "Gjett først: En sterk magnet ligger inne i en spole. Hva gjør viseren?", valg: ["Den slår ut og blir stående", "Den står i ro på null", "Den svinger fram og tilbake hele tida"] },
    lag(el, s) { st = s; st.oppsett = st.oppsett || "ring"; st.gjort = st.gjort || []; st.svar = st.svar || {}; st.topp = st.topp || {}; return lag(el); },
    forklar: {
      sp: "Hva er det som gir strøm?", riktig: 2,
      tabell(i) { return `<table><thead><tr><th>Det du gjorde</th><th>Du så</th><th>${i === null ? "" : "Forklaringen sier"}</th><th></th></tr></thead><tbody>${RAD.map(([k, , n]) => { const s = st.svar[k], u = s !== 0, f = i === null ? null : SIER[i](k); return `<tr${f === null ? "" : f === u ? ' class="ja"' : ' class="nei"'}><td>${n}</td><td>${u ? "utslag" : "i ro"}</td><td>${f === null ? "" : f ? "utslag" : "i ro"}</td><td>${f === null ? "" : f === u ? "✓ passer" : "✗ passer ikke"}</td></tr>`; }).join("")}</tbody></table>`; },
      valg: [
        { t: "En magnet i spolen gir strøm", u: "Så lenge det er magnetisme der, går det strøm.", feil: "Se på radene der magneten ligger stille, og der strømmen står på. Magnetismen er der, men viseren er i ro." },
        { t: "En magnet må bevege seg", u: "Det er bevegelsen som gir strøm.", feil: "Det passer for magneten i spolen. Men hva beveget seg da du slo på strømmen i jernringen?" },
        { t: "Magnetfeltet gjennom spolen må endre seg", u: "Det kan skje når en magnet flyttes, eller når en strøm slås av eller på." },
      ],
    },
    slutt: (s) => ({
      betyr: `<p>Det er endringen i magnetfeltet gjennom spolen som gir strøm. Jo fortere endringen går, desto større blir utslaget.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 1 ? "Du gjettet riktig: Viseren står på null så lenge magneten ligger stille." : "Du gjettet noe annet før du prøvde. Viseren står på null så lenge magneten ligger stille."}</p>`}<blockquote>Denne virkningen kom hver gang magneten ble ført inn eller ut …</blockquote><p class="tm-lite">Fra Faradays laboratoriedagbok, 17. oktober 1831, gjengitt av Bence Jones i 1870. Oversatt.</p><p>I dag kaller vi det induksjon, og vi skriver ε = −N · ΔΦ/Δt. Generatorene i kraftverkene bygger på det samme.</p>`,
      regn: { tittel: "Regn selv: Hvor stor er spenningen?", sp: "<p>En spole har 90 vindinger. Fluksen gjennom hver vinding øker med 3,0 · 10⁻⁵ Wb på 0,15 s når magneten føres inn.</p>", navn: "Spenning:", enhet: "mV", sjekk: (v) => (Math.abs(Math.abs(v) - 18) < .6 ? "Det stemmer. Ikke rart at det trengtes et følsomt galvanometer." : Math.abs(Math.abs(v) - .018) < .0006 ? "Tallet er riktig i volt. Hvor mange millivolt er det?" : Math.abs(Math.abs(v) - .2) < .01 ? "Husk at spolen har mange vindinger." : "Ikke helt. Bruk ε = N · ΔΦ/Δt, og gjør om til millivolt til slutt.") },
      videre: [["sim/magnet-og-spole", "Simulering: Magnet og spole"], ["sim/generator", "Simulering: Generator"], ["opplegg/faraday-lenz", "Økt: Faradays og Lenz’ lov"], ["opplegg/fallende-magnet", "Forsøk: Induksjon med fallende magnet"]],
    }),
    aerlig: ["Målene på magneten og ringen er omtrent som Faraday oppga. Rommet og flaskene er funnet på.", "Hvilken vei viseren går, avhenger av hvordan spolen er viklet og koblet. Vi har valgt én måte.", "Utslagene er større og tydeligere enn hans. Han skrev at virkningen av magneten ikke var stor.", "Han brukte åtte viklinger i spolen og prøvde mange oppsett over flere uker. Vi viser to av dem.", "Tallene i regneoppgaven er våre, ikke Faradays."],
    kilder: [["https://www.gutenberg.org/ebooks/14986", "Faraday: Experimental Researches in Electricity, bind 1", "Avsnitt 27–30 om ringen, og 34–43 om spolen og magneten"], ["https://archive.org/details/lifelettersoffar02joneiala", "Bence Jones: The Life and Letters of Faraday, bind 2 (1870)", "Datoen 17. oktober og sitatet fra dagboka"], ["https://www.rigb.org/explore-science/explore/collection/michael-faradays-ring-coil-apparatus", "Royal Institution: Faradays ring", "Datoen 29. august, og ringen slik den ser ut i dag"]],
  };
})());
