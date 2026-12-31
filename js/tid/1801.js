// 1801: Youngs strimmel i solstrålen. Mønsteret bak strimmelen regnes ut med Fresnels integraler, én bølge fra hver kant.
"use strict";
TM.stopp((() => {
  const A = 25.4 / 30, D1 = 2000, HALV = 1.5;   // strimmelens bredde (1/30 tomme) og avstanden fra hullet, i mm. Bildet viser 1,5 mm til hver side
  const GLASS = { hvit: ["Uten glass", null], rod: ["Rødt glass", 650], blaa: ["Blått glass", 470] }, SPERRE = { ingen: "Ingen sperre", venstre: "Venstre kant sperret", hoyre: "Høyre kant sperret" }, klem = (a, b, c) => TM.klem(a, b, c); let st = null;
  // Fresnels integraler i en tabell
  const TAB = (() => { const n = 6000, h = .005, C = new Float32Array(n + 1), S = new Float32Array(n + 1); for (let i = 0; i < n; i++) { const t = (i + .5) * h, u = Math.PI / 2 * t * t; C[i + 1] = C[i] + Math.cos(u) * h; S[i + 1] = S[i] + Math.sin(u) * h; } return (x) => { const q = Math.min(n - 1, Math.abs(x) / h), i = Math.floor(q), f = q - i, s = Math.sign(x); return [s * (C[i] + f * (C[i + 1] - C[i])), s * (S[i] + f * (S[i + 1] - S[i]))]; }; })();
  // Lysstyrken i punktet x på skjermen. slag: "bolge" legger sammen bølgene, "sum" legger sammen lyset fra hver kant uten interferens
  function styrke(x, L, lam, sperre, slag) {
    let I = 0; for (const o of [-.06, 0, .06]) { const X = (x + o * L / D1) * D1 / (D1 + L), k = Math.sqrt(2 * (D1 + L) / (lam * 1e-6 * D1 * L)), a = TAB((-A / 2 - X) * k), b = TAB((A / 2 - X) * k), v = sperre === "venstre" ? [0, 0] : [a[0] + .5, a[1] + .5], h = sperre === "hoyre" ? [0, 0] : [.5 - b[0], .5 - b[1]]; I += slag === "sum" ? Math.min(1, (v[0] ** 2 + v[1] ** 2 + h[0] ** 2 + h[1] ** 2) / 2) : ((v[0] + h[0]) ** 2 + (v[1] + h[1]) ** 2) / 2; } return I / 3;
  }
  const gs = (x, m, a, b) => Math.exp(-.5 * ((x - m) / (x < m ? a : b)) ** 2);   // øyets følsomhet, tilnærmet
  const farge = (l) => { const X = 1.056 * gs(l, 599.8, 37.9, 31) + .362 * gs(l, 442, 16, 26.7) - .065 * gs(l, 501.1, 20.4, 26.2), Y = .821 * gs(l, 568.8, 46.9, 40.5) + .286 * gs(l, 530.9, 16.3, 31.1), Z = 1.217 * gs(l, 437, 11.8, 36) + .681 * gs(l, 459, 26, 13.8); return [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z]; };
  const BL = Array.from({ length: 19 }, (_, i) => 420 + 15 * i).map((l) => [l, farge(l)]), HV = [0, 1, 2].map((k) => BL.reduce((s, q) => s + q[1][k], 0)), minne = {};
  function moenster(L, glass, sperre, slag = "bolge") {   // ett bilde med 600 piksler
    const nk = [L, glass, sperre, slag].join(); if (minne[nk]) return minne[nk]; const n = 600, c = document.createElement("canvas"); c.width = n; c.height = 1; const g = c.getContext("2d"), d = g.createImageData(n, 1), skygge = A / 2 * (D1 + L) / D1;
    for (let i = 0; i < n; i++) {
      const x = (i + .5) / n * 2 * HALV - HALV; let f;
      if (slag === "rett") { const lys = Math.abs(x) > skygge && !(sperre === "venstre" && x < 0) && !(sperre === "hoyre" && x > 0) ? 1 : 0; f = [lys, lys, lys]; }
      else if (glass === "hvit") { f = [0, 0, 0]; for (const [l, q] of BL) { const I = styrke(x, L, l, sperre, slag); for (let k = 0; k < 3; k++) f[k] += I * q[k] / HV[k]; } } else { const I = styrke(x, L, GLASS[glass][1], sperre, slag); f = glass === "rod" ? [I, I * .10, I * .05] : [I * .10, I * .34, I]; }
      for (let k = 0; k < 3; k++) d.data[4 * i + k] = 255 * klem(f[k] * .92, 0, 1) ** (1 / 2.2); d.data[4 * i + 3] = 255;
    }
    g.putImageData(d, 0, 0); return (minne[nk] = c);
  }
  const lamEff = (glass) => GLASS[glass][1] || 562, avst = (L, glass) => lamEff(glass) * 1e-6 * L / A;
  const nok = () => Object.keys(SPERRE).every((k) => k in st.svar) && st.maal.length >= 2;

  function lag(el) {
    el.innerHTML = `<canvas id="t01-bord" role="img" aria-label="Bordet i det mørke rommet. Dra i skjermen for å endre avstanden."></canvas>
      <div class="t01-nede"><div class="t01-venstre"><canvas id="t01-skjerm" role="img" aria-label="Det du ser på skjermen, forstørret. Dra i de to merkene for å måle."></canvas>
      <div class="tm-linje"><span role="group" aria-label="Sperre"><button type="button" class="tm-kn" data-sp="ingen">Ingen sperre</button> <button type="button" class="tm-kn" data-sp="venstre">Sperr venstre kant</button> <button type="button" class="tm-kn" data-sp="hoyre">Sperr høyre kant</button></span></div>
      <div class="tm-linje"><span role="group" aria-label="Glass"><button type="button" class="tm-kn" data-gl="hvit">Uten glass</button> <button type="button" class="tm-kn" data-gl="rod">Rødt glass</button> <button type="button" class="tm-kn" data-gl="blaa">Blått glass</button></span><button type="button" class="tm-kn" id="t01-ned" aria-label="Flytt skjermen nærmere">−</button><b id="t01-l"></b><button type="button" class="tm-kn" id="t01-opp" aria-label="Flytt skjermen lenger bort">+</button></div>
      <p class="tm-raad" id="t01-raad" role="status"></p></div>
      <div class="tm-bok"><h2>Notatboka di</h2><div class="tm-tabell" id="t01-tab"></div><div class="tm-rad"><button type="button" class="tm-kn" id="t01-noter">Noter avstanden mellom merkene</button><button type="button" class="tm-kn hoved" id="t01-hvorfor" data-steg="3" hidden>Hva kan forklare dette?</button></div></div></div>`;
    const $ = (s) => el.querySelector("#t01-" + s), C1 = $("bord"), C2 = $("skjerm"); let L = 500, vist = 500, sp = "ingen", gl = "hvit", merker = [-.62, .62], drar = null, V = {}, blink = 0;
    const raad = (t) => { $("raad").textContent = t; };
    function knapp() { el.querySelectorAll("[data-sp]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sp === sp))); el.querySelectorAll("[data-gl]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gl === gl))); $("l").textContent = `${TM.komma(L / 1000, 1)} m`; $("ned").disabled = L <= 300; $("opp").disabled = L >= 1600; $("noter").disabled = sp !== "ingen"; }
    function tabell() {
      $("tab").innerHTML = `<table><thead><tr><th colspan="2">Er det striper inne i skyggen?</th></tr></thead><tbody>${Object.entries(SPERRE).map(([k, n]) => `<tr${k === sp ? ' class="na"' : ""}><td>${n}</td><td>${k in st.svar ? `<b>${st.svar[k] ? "ja" : "nei"}</b>` : k === sp ? '<button type="button" class="tm-kn liten" data-svar="1">Ja</button> <button type="button" class="tm-kn liten" data-svar="0">Nei</button>' : ""}</td></tr>`).join("")}</tbody></table>
        <table><thead><tr><th>Avstand til skjermen</th><th>Lys</th><th>Mellom to lyse striper</th></tr></thead><tbody>${[0, 1, 2].map((i) => { const m = st.maal[i]; return `<tr>${m ? `<td>${TM.komma(m[0] / 1000, 1)} m</td><td>${{ hvit: "hvitt", rod: "rødt", blaa: "blått" }[m[1]]}</td><td><b>${TM.komma(m[2], 2)} mm</b></td>` : "<td>&nbsp;</td><td></td><td></td>"}</tr>`; }).join("")}</tbody></table>`; $("hvorfor").hidden = !nok();
    }
    const neste = () => { raad(nok() ? "Nå har du nok til å lete etter en forklaring." : !("ingen" in st.svar) ? "Se på skyggen av strimmelen. Er den helt mørk, eller er det striper i den?" : !("venstre" in st.svar) || !("hoyre" in st.svar) ? "Sperr for lyset ved den ene kanten av strimmelen. Hva skjer med stripene i skyggen?" : st.maal.length < 1 ? "Ta bort sperren. Dra merkene til midten av to lyse striper ved siden av hverandre, og noter avstanden." : "Notert. Flytt skjermen eller bytt glass, og mål en gang til."); };
    function sett(f) { f(); knapp(); tabell(); neste(); }
    function noter() {
      const d = Math.abs(merker[1] - merker[0]), v = avst(L, gl); if (L > 1000) { raad("Så langt bak er det bare én lys stripe i skyggen. Flytt skjermen nærmere."); return; } if (Math.abs(d / v - 1) > .11 || Math.abs(merker[0]) > v * 1.15 || Math.abs(merker[1]) > v * 1.15) { raad("Merkene står ikke midt på to lyse striper ved siden av hverandre inne i skyggen. Prøv igjen."); return; }
      st.maal = st.maal.filter((m) => !(m[0] === L && m[1] === gl)); st.maal.unshift([L, gl, Math.round(d * 1000) / 1000]); st.maal = st.maal.slice(0, 3); TM.lagre(); tabell(); neste();
    }
    function tegn(t, dt) { vist += (L - vist) * Math.min(1, dt * 10); blink = t; bordet(); skjermen(); }
    function bordet() {
      const [g, W, H] = TM.lerret(C1); if (!W) return; const b = TM.bilde("youngbord"), w = Math.max(W, H * 2400 / 760), h = w * 760 / 2400, m = TID.merker.youngbord, x0 = (W - w) / 2, y0 = klem(H * .5 - m.kort[1] * h, H - h, 0), P = (k) => [x0 + m[k][0] * w, y0 + m[k][1] * h]; g.fillStyle = "#07090d"; g.fillRect(0, 0, W, H); if (TM.klar(b)) g.drawImage(b, x0, y0, w, h);
      const p = (vist / 1000 - .2) / 1.4, [a0, b0] = P("s0"), [a1, b1] = P("s1"), sx = a0 + (a1 - a0) * p, sy = b0 + (b1 - b0) * p, [hx, hy] = P("hull"), [kx, ky] = P("kort"), px = klem(w * .011, 13, 21), pm = (P("h")[1] - ky) / -.1; V = { sx, a0, a1, y: sy, r: pm * .16 };
      const lys = gl === "hvit" ? "255,240,205" : gl === "rod" ? "255,90,60" : "110,160,255", kj = (x) => .0035 + .020 * (x - hx) / (a1 - hx); g.globalCompositeOperation = "lighter"; const st_ = (x, y, f) => { const u = g.createLinearGradient(hx, 0, sx, 0); u.addColorStop(0, `rgba(${lys},.75)`); u.addColorStop(1, `rgba(${lys},.28)`); g.fillStyle = u; g.beginPath(); g.moveTo(hx, hy - kj(hx) * pm); g.lineTo(sx, sy - kj(sx) * pm); g.lineTo(sx, sy + kj(sx) * pm); g.lineTo(hx, hy + kj(hx) * pm); g.fill(); }; st_(); g.globalCompositeOperation = "source-over";
      const sprite = (n, x, y) => { const q = TID.merker[n], bi = TM.bilde(n), sk = pm * .1 / (q.u[1] - q.m[1]); if (TM.klar(bi)) g.drawImage(bi, x - q.m[0] * sk, y - q.m[1] * sk, sk, sk); }; if (sp !== "ingen") { const [qx, qy] = P("sperre"); sprite("sperre", qx, qy + (sp === "hoyre" ? .012 * pm : -.012 * pm)); } sprite("skjerm", sx, sy);
      g.fillStyle = `rgba(${lys},.9)`; g.beginPath(); g.ellipse(sx - 1, sy, Math.max(2, kj(sx) * pm * .28), kj(sx) * pm, 0, 0, 7); g.fill();
      TM.merke(g, "nålestikk i vinduslemmen", Math.max(px * 6.6, hx + px * 2), hy - px * 2.6, px); TM.merke(g, "papirstrimmel, 0,85 mm bred", kx, ky - .13 * pm - px, px); TM.merke(g, "Dra i skjermen", sx, sy + .30 * pm + px * .4 > H - px ? sy - .13 * pm - px : sy + .30 * pm, px, "#ffd27a");
    }
    function skjermen() {
      const [g, W, H] = TM.lerret(C2); if (!W) return; const X = (x) => W / 2 + x / HALV * W / 2, bunn = H - 26, L_ = Math.round(vist / 20) * 20; g.fillStyle = "#07090d"; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.drawImage(moenster(L_, gl, sp), 0, 0, 600, 1, 0, 0, W, bunn);
      const sk = A / 2 * (D1 + vist) / D1; g.strokeStyle = "#ffd27a"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(-sk), 9); g.lineTo(X(sk), 9); g.stroke(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * sk), 3); g.lineTo(X(s * sk), 15); g.stroke(); } TM.merke(g, "skyggen av strimmelen", W / 2, 24, 13);
      g.fillStyle = "#c3b69b"; g.font = `600 13px ${Sim.SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#c3b69b"; g.lineWidth = 1; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(X(i / 10), bunn); g.lineTo(X(i / 10), bunn + (i % 5 ? 4 : 8)); g.stroke(); if (i % 5 === 0) g.fillText(`${TM.komma(Math.abs(i / 10), 1)}${i === 0 ? " mm" : ""}`, X(i / 10), bunn + 17); }
      if (sp === "ingen") { merker.forEach((m) => { g.strokeStyle = "#ff5a45"; g.lineWidth = 2; g.beginPath(); g.moveTo(X(m), 36); g.lineTo(X(m), bunn); g.stroke(); g.fillStyle = "#ff5a45"; g.beginPath(); g.moveTo(X(m) - 9, bunn); g.lineTo(X(m) + 9, bunn); g.lineTo(X(m), bunn - 13); g.fill(); }); const d = Math.abs(merker[1] - merker[0]); TM.merke(g, `${TM.komma(d, 2)} mm`, X((merker[0] + merker[1]) / 2), bunn - 14, 14, "#ffb0a4"); }
    }
    const px2 = (e) => { const r = C2.getBoundingClientRect(); return ((e.clientX - r.left) / r.width * 2 - 1) * HALV; }; let hvem = 0;
    C2.addEventListener("pointerdown", (e) => { if (sp !== "ingen") return; const x = px2(e); hvem = Math.abs(x - merker[0]) < Math.abs(x - merker[1]) ? 0 : 1; drar = "merke"; C2.setPointerCapture(e.pointerId); merker[hvem] = klem(x, -HALV, HALV); }); C2.addEventListener("pointermove", (e) => { if (drar === "merke") merker[hvem] = klem(px2(e), -HALV, HALV); });
    const flytt = (x) => { const v = klem(Math.round((200 + 1400 * (x - V.a0) / (V.a1 - V.a0)) / 100) * 100, 300, 1600); if (v !== L) sett(() => { L = v; }); };
    C1.addEventListener("pointerdown", (e) => { const r = C1.getBoundingClientRect(), x = e.clientX - r.left; if (Math.abs(x - V.sx) > Math.max(40, V.r)) return; drar = "skjerm"; C1.setPointerCapture(e.pointerId); }); C1.addEventListener("pointermove", (e) => { if (drar === "skjerm") flytt(e.clientX - C1.getBoundingClientRect().left); }); for (const c of [C1, C2]) for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { drar = null; });
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.sp) sett(() => { sp = b.dataset.sp; }); else if (b.dataset.gl) sett(() => { gl = b.dataset.gl; }); else if (b.dataset.svar) { const v = Number(b.dataset.svar), rett = sp === "ingen" ? 1 : 0; if (v === rett) sett(() => { st.svar[sp] = v; TM.lagre(); }); else raad("Se en gang til inne i skyggen, mellom de gule strekene. Stripene utenfor teller ikke."); } });
    $("ned").addEventListener("click", () => sett(() => { L = Math.max(300, L - 100); })); $("opp").addEventListener("click", () => sett(() => { L = Math.min(1600, L + 100); })); $("noter").addEventListener("click", noter);
    return {
      vis() { knapp(); tabell(); neste(); }, tegn, maal: () => [avst(L, gl), HALV],
      tast(e) { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); if (sp === "ingen") merker[hvem] = klem(merker[hvem] + k * (e.shiftKey ? .05 : .005), -HALV, HALV); } else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); hvem = 1 - hvem; } else if (e.key === "Enter" && !(e.target.closest && e.target.closest("button")) && sp === "ingen") { e.preventDefault(); noter(); } },
    };
  }

  function tegnForklar(g, W, H, i) {
    const str = klem(W * .017, 14, 20), kol = [0, 1].map((k) => 12 + k * (W / 2 - 2)), b = W / 2 - 26, rh = (H - 40) / 3; g.textBaseline = "middle"; g.font = `700 ${str}px ${Sim.SANS}`; g.textAlign = "center"; g.fillStyle = "#ffd27a"; g.fillText("Du så", kol[0] + b / 2, 16); g.fillText("Forklaringen sier", kol[1] + b / 2, 16); g.imageSmoothingEnabled = true;
    Object.entries(SPERRE).forEach(([k, n], r) => { const y = 36 + r * rh, h = rh - str * 2.1, sk = A / 2 * 1.25; for (const c of [0, 1]) { if (c && i === null) { g.strokeStyle = "#ffffff33"; g.strokeRect(kol[1], y, b, h); continue; } g.drawImage(moenster(500, "hvit", k, c ? ["rett", "sum", "bolge"][i] : "bolge"), 0, 0, 600, 1, kol[c], y, b, h); g.strokeStyle = "#ffd27a"; g.lineWidth = 1.5; for (const s of [-1, 1]) { const x = kol[c] + b / 2 + s * sk / HALV * b / 2; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + h + 7); g.stroke(); } } g.fillStyle = "#f4ead6"; g.font = `600 ${str}px ${Sim.SANS}`; g.fillText(n, W / 2, y + h + str * 1.05); });
  }

  return {
    aar: 1801, navn: "Skyggen med striper", fag: "Fysikk 2", hvor: "Young ser lys som slukker lys", topp: "Youngs mørke rom", bilde: "youngrom", knapp: "Gå til strimmelen",
    intro: `<p>Hva er lys? Isaac Newton mente at lys er små partikler. Christiaan Huygens mente at det er bølger. De fleste holdt med Newton.</p><p>Legen Thomas Young tenker på vannbølger og lyd. To bølger som møtes, kan forsterke hverandre eller slukke hverandre. I 1801 foreslår han at lys gjør det samme.</p><p>Etterpå finner han et enkelt bevis. Han stikker hull i et papir foran vinduet med en nål. I den tynne solstrålen setter han en papirstrimmel på høykant. Den er en tretidels tomme bred, under én millimeter.</p>`,
    gjett: { sp: "Gjett først: Hvordan ser det ut midt i skyggen bak strimmelen?", valg: ["Mørkest i midten", "Lyst i midten", "Like mørkt over alt"] },
    lag(el, s) { st = s; st.svar = st.svar || {}; st.maal = st.maal || []; return lag(el); },
    forklar: {
      sp: "Hva er lys?", riktig: 2, aria: "Bildene du så i de tre forsøkene, ved siden av det forklaringen sier", tegn: tegnForklar,
      valg: [
        { t: "Partikler som går rett fram", u: "Da er skyggen like bred som strimmelen, og helt mørk.", hjelp: () => "<p>Sammenlign skyggen i den øverste raden.</p>", feil: "Skyggen var ikke helt mørk. Det kom lys inn i den fra kantene." },
        { t: "Partikler som bøyes av kantene", u: "Hver kant sender litt lys inn i skyggen. Med begge kantene åpne får vi summen.", hjelp: () => "<p>Sammenlign skyggen i den øverste raden.</p>", feil: "Summen av lyset fra to kanter gir jevnt lys, uten striper. Du så striper." },
        { t: "Bølger", u: "Bølgene fra de to kantene forsterker hverandre noen steder og slukker hverandre andre steder.", hjelp: () => "<p>Sperrer vi den ene kanten, er det ingen bølge å møte.</p>" },
      ],
    },
    slutt(s) {
      const m = s.maal.find((q) => q[1] === "hvit") || s.maal[0], lam = A * m[2] / m[0] * 1e6, d2 = TM.komma(m[2], 2), svar = A * Number(m[2].toFixed(2)) / m[0] * 1e6;
      return {
        betyr: `<p>Når du sperret den ene kanten, ble stripene borte. Lyset fra den andre kanten kom fram som før. Stripene må altså komme av at lyset fra begge kantene møtes.</p>${s.gjett === null ? "" : `<p>${Number(s.gjett) === 1 ? "Du gjettet riktig: Midten av skyggen er lys." : "Du gjettet noe annet. Midten av skyggen er lys."} Dit er veien like lang fra begge kantene, så bølgene kommer i takt.</p>`}<blockquote>… fargede striper oppstår ved interferens mellom to deler av lyset.</blockquote><p class="tm-lite">Young for Royal Society 24. november 1803, vår oversettelse.</p><p>Der veiene er en halv bølgelengde forskjellige, blir det mørkt. Partikler kan ikke slukke hverandre på den måten. Over hundre år senere viste det seg at lys også har partikkelegenskaper.</p>`,
        regn: { tittel: "Regn selv: Hvor lang er bølgen?", sp: `<p>Med ${{ hvit: "hvitt", rod: "rødt", blaa: "blått" }[m[1]]} lys målte du ${d2} mm mellom to lyse striper da skjermen sto ${TM.komma(m[0] / 1000, 1)} m bak strimmelen. De to kantene er 0,847 mm fra hverandre, og virker som to spalter. Finn bølgelengden.</p>`, navn: "λ =", enhet: "nm", sjekk: (v) => { const naer = (x) => Math.abs(v / x - 1) < .02; return naer(svar) || naer(lam) ? `Det stemmer. ${m[1] === "hvit" ? "Øyet ser gulgrønt lys best, og det er rundt 560 nm. " : ""}Young regnet om stripene fra tre av forsøkene til 645 nm for det sterkeste lyset, og Newtons målinger på tynne hinner til 569 nm.` : naer(svar / 1e6) || naer(svar / 1e3) || naer(svar / 1e9) ? "Tallene er riktige, men sjekk enheten. Svaret skal være i nanometer." : naer(svar / 2) || naer(svar * 2) ? "Svaret er feil med en faktor 2. Avstanden er fra midten av én lys stripe til midten av den neste." : "Ikke helt. Bruk λ = d · Δx / L, der d er avstanden mellom kantene, Δx avstanden mellom stripene og L avstanden til skjermen."; } },
        videre: [["sim/dobbeltspalte", "Simulering: Dobbeltspalte med én partikkel om gangen"], ["opplegg/laser-dobbeltspalte", "Forsøk: Bølgelengden til laserlys med dobbeltspalte"]],
      };
    },
    aerlig: ["Young la fram ideen om interferens i 1801. Forsøket med strimmelen fortalte han om i november 1803. I bøker blir det ofte byttet ut med to spalter, som han også beskrev.", "Hullet i vinduslemmen, speilet utenfor, strimmelen på en tretidels tomme og sperren er slik han skrev. Avstandene er våre valg. Han oppga dem ikke for dette forsøket.", "Fargede glass er vårt tillegg. De gjør det lettere å se at rødt og blått har ulik bølgelengde.", "Mønsteret er regnet ut med bølgelæren til Fresnel, som kom senere. Bildet er forstørret omtrent 50–100 ganger.", "Rommet og stativene er funnet på."],
    kilder: [["https://archive.org/details/lecturescourseof02younrich", "Thomas Young: A Course of Lectures on Natural Philosophy, bind 2 (1807), side 639–643", "Foredraget fra 1803: forsøket med strimmelen, sitatet og tallene for bølgelengden"], ["https://en.wikipedia.org/wiki/Young%27s_interference_experiment", "Wikipedia: Young's interference experiment", "Bakgrunnen, og hva Newton og Huygens mente"]],
  };
})());
