// Tidsmaskinen (sim/tidsmaskinen): førerplassen, kartet, de korte stoppene og rammen rundt de store stoppene.
//
// Hendelsene kommer fra tidslinje-data.js og animasjonene fra tidslinje-anim.js. Bildene, punktene i dem og måneposisjonene kommer fra
// tid/data.js, som bygg/tidsmaskin.py lager (der ligger også TM). Hvert stort stopp har sin egen fil (tid/1610.js og så videre) som kaller TM.stopp({…}):
//
//   aar, navn, hvor        årstallet, navnet på stoppet og linja under det på førerplassen
//   topp                   overskriften når du har gått ut
//   bilde                  bildet av stedet (nøkkel i TID.bilder), vist i vinduet og i steg 1
//   intro                  steg 1, «Hva trodde de da?» (HTML). gjett: { sp, valg } er et spørsmål eleven tar stilling til før forsøket
//   knapp, ved()           knappen som starter forsøket, og hvor i bildet den står: [x, y, bredde] som andeler. Uten ved() står den på kortet
//   lag(el, st)            steg 2, «Hva ser du?»: bygger forsøket i el, og gir { vis, tegn(t, dt), tast(e) }
//   forklar                steg 3, «Hva betyr det?»: { sp, valg: [{ t, u, hjelp, feil }], riktig, tegn(g, W, H, i) eller tabell(i) }
//   slutt()                { betyr, regn: { sp, enhet, sjekk }, videre } til det siste kortet
//   aerlig, kilder         hva som er forenklet, og kildene: [adresse, navn, hva den er brukt til]
//
// Tastene: ← og → går til forrige og neste hendelse, ↓ og ↑ til forrige og neste store stopp, Enter går ut.
"use strict";

(function () {
  const rot = document.getElementById("tm");
  if (!rot) return;
  const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const mappe = (document.currentScript ? document.currentScript.src : location.href).replace(/js\/tid\/[^/]*$/, "");
  const lager = (() => { try { return JSON.parse(sessionStorage.getItem("fl-tid")) || {}; } catch (e) { return {}; } })();

  // ---------- Hjelpere som de store stoppene også bruker ----------
  Object.assign(TM, {
    rolig, klem,
    komma: (x, n = 1) => x.toFixed(n).replace(".", ",").replace("-", "−"),
    tall: (s) => parseFloat(String(s).replace(/\s/g, "").replace("−", "-").replace(",", ".")),
    // Notatene ligger i nettleseren til fanen lukkes
    lager: (aar, start) => (lager[aar] = Object.assign(start, lager[aar])),
    lagre() { try { sessionStorage.setItem("fl-tid", JSON.stringify(lager)); } catch (e) { /* uten lagring */ } },
    // Skarpt lerret: gir [tegneflate, bredde, høyde] i CSS-piksler
    lerret(c) {
      const d = devicePixelRatio || 1, r = c.getBoundingClientRect(), w = Math.round(r.width * d), h = Math.round(r.height * d);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); return [g, r.width, r.height];
    },
    bilde: (() => { const b = {}; return (n) => { if (!b[n]) { b[n] = new Image(); b[n].src = `${mappe}film/tid/${n}.webp`; } return b[n]; }; })(),
    klar: (b) => b.complete && b.naturalWidth > 0,
    merke(g, tekst, x, y, px = 14, farge = "#f4ead6") {
      g.font = `600 ${px}px ${Sim.SANS}`; g.textAlign = "center"; g.textBaseline = "middle"; const w = g.measureText(tekst).width + px * .9;
      g.fillStyle = "rgba(9,12,18,.82)"; g.beginPath(); g.roundRect(x - w / 2, y - px * .82, w, px * 1.64, px * .4); g.fill(); g.fillStyle = farge; g.fillText(tekst, x, y + .5);
    },
    // Akser til en graf i steg 3: { x, y: merkene, xm, ym: største verdi, x0v, y0v: minste verdi, xn, yn: navnene, xf, yf: teksten på merkene }. Gir X og Y, som gjør verdier om til piksler
    akser(g, W, H, a) {
      const x0 = a.venstre || 64, y0 = H - 52, x1 = W - 22, y1 = 34, xa = a.x0v || 0, ya = a.y0v || 0, X = (v) => x0 + (x1 - x0) * (v - xa) / (a.xm - xa), Y = (v) => y0 - (y0 - y1) * (v - ya) / (a.ym - ya), str = Math.max(15, W * .0125);
      g.font = `${str}px ${Sim.SANS}`; g.textBaseline = "middle"; g.lineWidth = 1; g.textAlign = "right";
      for (const v of a.y) { g.strokeStyle = "#ffffff1f"; g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke(); g.fillStyle = "#c3b69b"; g.fillText(a.yf ? a.yf(v) : v, x0 - 9, Y(v)); }
      g.textAlign = "center"; for (const v of a.x) { g.strokeStyle = "#ffffff14"; g.beginPath(); g.moveTo(X(v), y0); g.lineTo(X(v), y1); g.stroke(); g.fillStyle = "#c3b69b"; g.fillText(a.xf ? a.xf(v) : v, X(v), y0 + 16); }
      g.fillStyle = "#f4ead6"; g.textAlign = "right"; g.fillText(a.xn, x1, y0 + 39); g.textAlign = "left"; g.fillText(a.yn, 10, 13); return { X, Y, x0, y0, x1, y1, str };
    },
  });

  rot.innerHTML = `
    <div class="tm-scene" id="tm-scene"><canvas id="tm-vindu"></canvas><div class="tm-lag" id="tm-maskin"></div>
      <canvas id="tm-over" tabindex="0" role="application" aria-label="Tidsmaskinen. Pil venstre og høyre går til forrige og neste hendelse. Pil opp og ned går til neste og forrige store stopp. Enter går ut på et stort stopp."></canvas></div>
    <div class="tm-kort tm-kort-stopp" id="tm-kort" hidden><canvas id="tm-anim" role="img" aria-label="En liten animasjon av hendelsen"></canvas><div class="tm-kort-tekst" aria-live="polite"><p class="tm-meta" id="tm-meta"></p><h2 id="tm-tittel"></h2><p id="tm-tekst"></p><div id="tm-lenker" class="tm-lenker"></div></div></div>
    <div class="tm-plakat" id="tm-plakat" hidden aria-live="polite"><h2 id="tm-pt"></h2><p id="tm-pu"></p><button type="button" class="tm-kn hoved" id="tm-ut">Gå ut <kbd>Enter</kbd></button></div>
    <div class="tm-start" id="tm-start" hidden><h2>Hvor vil du reise?</h2><p>Dra i spaken, klikk på kartet eller bruk piltastene.</p><p class="tm-lite">På de store stoppene kan du gå ut av maskinen og gjøre forsøket selv.</p></div>
    <nav class="tm-nav" id="tm-nav" aria-label="Reis i tid"><button type="button" class="tm-kn" data-g="-1"><kbd>←</kbd> Forrige</button><button type="button" class="tm-kn" data-g="1">Neste <kbd>→</kbd></button><span></span><button type="button" class="tm-kn" data-s="-1"><kbd>↓</kbd> Forrige store stopp</button><button type="button" class="tm-kn" data-s="1">Neste store stopp <kbd>↑</kbd></button></nav>
    <div class="tm-sted" id="tm-sted" hidden><div class="tm-bak" id="tm-bak"></div><div id="tm-del" class="tm-del"></div></div>
    <header class="tm-topp" id="tm-topp"><button type="button" class="tm-kn" id="tm-lukk">Avslutt</button><b id="tm-navn"></b><ol class="tm-steg" id="tm-steg" hidden></ol><button type="button" class="tm-kn" id="tm-kildeknapp" hidden>Kilder</button><button type="button" class="tm-kn" id="tm-fasitknapp" hidden>Fasit</button><button type="button" class="tm-kn" id="tm-full">Fullskjerm</button><button type="button" class="tm-kn" id="tm-hjem" hidden>Tilbake til maskinen</button></header>
    <dialog class="tm-dialog" id="tm-dialog" aria-labelledby="tm-diatittel"></dialog>`;
  const $ = (s) => rot.querySelector(s), O = $("#tm-over"), M = TID.merker.maskin;

  // ---------- Hendelsene på kartet ----------
  TM.store.sort((a, b) => a.aar - b.aar);
  const naa = new Date().getFullYear(), PKT = TL_HENDELSER.map((h) => ({ ...h })).sort((a, b) => a.aar - b.aar);
  for (const s of TM.store) { const h = PKT.find((q) => q.aar === s.aar); if (h) h.stor = s; }
  const brukt = {};
  for (const h of PKT) { const n = brukt[h.aar] = (brukt[h.aar] || 0) + 1; h.hash = String(h.aar) + (n > 1 ? "bcd"[n - 2] : ""); }
  PKT.push({ aar: naa, naa: true, tittel: "Nå", hash: "" });
  // Kartet er omtrent i målestokk: Hver hendelse får litt plass, og resten fordeles etter hvor mange år det er mellom dem.
  // Er det over 500 år mellom to hendelser, brytes aksen med et lyn.
  const BRUDD = 500, PER_AAR = .075; let brudd = [];
  PKT.forEach((h, i) => { if (!i) { h.p = 0; return; } const f = PKT[i - 1], aar = h.aar - f.aar; h.p = f.p + (h.stor || f.stor ? 2 : 1) + (h.stor && f.stor ? .6 : 0) + (aar > BRUDD ? 7 : aar * PER_AAR); if (aar > BRUDD) brudd.push((f.p + h.p) / 2); });
  const N = PKT[PKT.length - 1].p;
  const aarstall = (h) => (h.naa ? String(h.aar) : tlAar(h));

  let pos = N, spak = 0, drar = null, maal = null, ved = PKT[PKT.length - 1], fart = 0, rull = 0, lyst = 1, peker = null, apen = false, sted = null, animStart = 0;
  const aarVed = (p) => { const i = PKT.findIndex((q) => q.p >= p); if (i <= 0) return PKT[0].aar; const a = PKT[i - 1], b = PKT[i]; return a.aar + (b.aar - a.aar) * (p - a.p) / (b.p - a.p); };
  let F = { x: 0, y: 0, w: 1, h: 1 };
  function pass() {
    const W = innerWidth, H = innerHeight, smal = W < 760 && H > W, w = Math.min(W, H * 16 / 9), h = w * 9 / 16;
    F = { x: (W - w) / 2, y: smal ? 56 : (H - h) / 2, w, h }; rot.classList.toggle("smal", smal);
    const plass = (e, x, y, b, hh) => { e.style.left = F.x + x * w + "px"; e.style.top = F.y + y * h + "px"; if (b) e.style.width = b * w + "px"; if (hh) e.style.height = hh * h + "px"; };
    for (const e of [$("#tm-vindu"), $("#tm-maskin"), O]) plass(e, 0, 0, 1, 1);
    for (const e of ["#tm-kort", "#tm-plakat", "#tm-start", "#tm-nav"]) $(e).removeAttribute("style");
    if (!smal) { plass($("#tm-kort"), .13, .085, .74, .55); plass($("#tm-start"), .25, .20, .50); plass($("#tm-nav"), .10, .918, .70); const p = $("#tm-plakat").style; p.left = F.x + w * .5 + "px"; p.bottom = H - (F.y + h * .60) + "px"; }
    else for (const [e, y] of [["#tm-kort", h + 72], ["#tm-plakat", h + 72], ["#tm-start", h + 72]]) $(e).style.top = y + "px";
    if (sted) sted.pass();
  }

  // ---------- Vinduet ----------
  const ST = Array.from({ length: 230 }, () => ({ a: Math.random() * 6.283, r: Math.random(), v: .4 + Math.random(), f: Math.random() }));
  function tegnVindu(dt) {
    const [g, W, H] = TM.lerret($("#tm-vindu")); g.fillStyle = "#04060c"; g.fillRect(0, 0, W, H);
    const cx = W * .5, cy = H * .355, f = Math.min(1.4, Math.abs(fart) / 9);
    lyst += ((ved ? 1 : 0) - lyst) * Math.min(1, dt * 4); rull += Math.sign(fart) * f * dt * 5;
    const t = g.createRadialGradient(cx, cy, 0, cx, cy, W * .34); t.addColorStop(0, `rgba(150,190,255,${.10 + .35 * Math.min(1, f)})`); t.addColorStop(.5, `rgba(70,60,160,${.08 + .2 * Math.min(1, f)})`); t.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = t; g.fillRect(0, 0, W, H);
    g.lineCap = "round";
    for (const s of ST) {
      let r = (s.r + rull * s.v * .35) % 1; if (r < 0) r++;
      const R = Math.pow(r, 2.2) * W * .36, L = 2 + R * .38 * f; g.strokeStyle = `hsla(${s.f > .7 ? 38 : 215},90%,${70 + 20 * s.f}%,${Math.min(1, r * 1.6) * .9})`; g.lineWidth = .6 + r * 2;
      g.beginPath(); g.moveTo(cx + Math.cos(s.a) * R, cy + Math.sin(s.a) * R * .72); g.lineTo(cx + Math.cos(s.a) * (R + L), cy + Math.sin(s.a) * (R + L) * .72); g.stroke();
    }
    if (ved && ved.stor) { const b = TM.bilde(ved.stor.bilde); if (TM.klar(b)) { g.globalAlpha = lyst; const w = W * .62; g.drawImage(b, cx - w / 2, H * .105, w, w * 9 / 16); g.globalAlpha = 1; } }
    else if (ved) { g.globalAlpha = lyst * .8; g.fillStyle = "#0a1220"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  // ---------- Spaken, årstallene og kartet ----------
  let kart = { x0: 0, dx: 1, y0: 0, y1: 0 };
  function tegnOver() {
    const [g, W, H] = TM.lerret(O), X = (k) => [M[k][0] * W, M[k][1] * H]; g.clearRect(0, 0, W, H);
    const S = TM.bilde("spak"), ns = TID.spaker, i = Math.round((spak + 1) / 2 * (ns - 1));
    if (TM.klar(S)) { const sw = S.naturalWidth / ns; g.drawImage(S, i * sw, 0, sw, S.naturalHeight, W * .80, H * .40, W * .185, H * .60); }
    const y = Math.abs(aarVed(pos)), hel = ved ? Math.abs(ved.aar) : y;
    [1e3, 100, 10, 1].forEach((q, k) => {
      const [a, b] = X("t" + k + "a"), [c, d] = X("t" + k + "b"), h = d - b, w = c - a, v = hel / q, r = v % 1, n = Math.floor(v);
      const nd = ved ? 0 : q === 1 ? r : Math.max(0, (r - (1 - 1 / q)) * q);
      g.save(); g.beginPath(); g.rect(a, b, w, h); g.clip(); const t = g.createLinearGradient(0, b, 0, d); t.addColorStop(0, "#0a0a0a"); t.addColorStop(.5, "#2b2721"); t.addColorStop(1, "#0a0a0a"); g.fillStyle = t; g.fillRect(a, b, w, h);
      g.fillStyle = "#ffe2a6"; g.font = `700 ${h * .86}px "SF Mono",Menlo,Consolas,monospace`; g.textAlign = "center"; g.textBaseline = "middle"; const o = klem(nd, 0, 1) * h; g.fillText(n % 10, a + w / 2, b + h * .54 - o); g.fillText((n + 1) % 10, a + w / 2, b + h * 1.54 - o); g.restore();
    });
    const [kx, ky] = X("k0"), [lx, ly] = X("k1"), kh = ly - ky, px = (p) => kx + (lx - kx) * (.03 + .94 * p / N); kart = { x0: px(0), dx: px(1) - px(0), y0: ky, y1: ly };
    g.strokeStyle = "#4d6b78"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px(0), ky + kh * .42); const lb = kh * .13; for (const b of brudd) { g.lineTo(px(b) - lb, ky + kh * .42); g.moveTo(px(b) + lb, ky + kh * .42); } g.lineTo(px(N), ky + kh * .42); g.stroke();
    g.strokeStyle = "#ffe08a"; g.lineWidth = Math.max(2, kh * .035); g.lineJoin = "round"; for (const b of brudd) { const x = px(b), y = ky + kh * .42; g.beginPath(); g.moveTo(x - lb, y); g.lineTo(x - lb * .35, y - kh * .20); g.lineTo(x + lb * .35, y + kh * .20); g.lineTo(x + lb, y); g.stroke(); }
    g.textBaseline = "alphabetic"; g.textAlign = "center"; const fs = Math.max(10, kh * .21), opptatt = [];
    const etikett = (q, farge, t) => { const x = klem(px(q.p), kx + 20, lx - 20); g.font = `600 ${fs}px ${Sim.SANS}`; const w = g.measureText(t).width / 2 + 3; if (opptatt.some(([a, b]) => x + w > a && x - w < b)) return; opptatt.push([x - w, x + w]); g.fillStyle = farge; g.fillText(t, x, ky + kh * .88); };
    for (const q of PKT) {
      const x = px(q.p);
      if (q.stor || q.naa) { g.fillStyle = q.naa ? "#7fc4d8" : "#ffd27a"; g.beginPath(); g.arc(x, ky + kh * .42, Math.max(4.5, kh * .095), 0, 7); g.fill(); }
      else { g.strokeStyle = TL_KAT[q.kat][1]; g.lineWidth = Math.max(2, W * .0016); g.beginPath(); g.moveTo(x, ky + kh * .29); g.lineTo(x, ky + kh * .55); g.stroke(); }
    }
    PKT.filter((q) => q.stor).forEach((q) => etikett(q, "#ffdf9e", q.aar < 0 ? -q.aar + " f.Kr." : String(q.aar))); etikett(PKT[PKT.length - 1], "#bfe4ee", "nå");
    for (const a of [-250, 1543, 1687, 1752, 1801, 1900, 1932, 1969, 1995, 2019]) { const q = PKT.find((z) => z.aar === a); if (q && !q.stor) etikett(q, "#93aab3", a < 0 ? -a + " f.Kr." : String(a)); }
    const x = px(pos); g.fillStyle = "#ff6b4a"; g.beginPath(); g.moveTo(x, ky + kh * .27); g.lineTo(x - kh * .10, ky + kh * .05); g.lineTo(x + kh * .10, ky + kh * .05); g.fill();
    if (peker && !drar) { const t = aarstall(peker) + (peker.naa ? "" : ": " + (peker.stor ? peker.stor.navn : peker.tittel)), s = Math.max(13, H * .021); g.font = `600 ${s}px ${Sim.SANS}`; const w = g.measureText(t).width / 2 + s; TM.merke(g, t, klem(px(peker.p), kx + w, lx - w), ky - s * .75, s); }
    if (aarVed(pos) < 0) { const [a, b] = X("t3b"); g.fillStyle = "#22160a"; g.font = `700 ${H * .020}px ${Sim.SANS}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillText("f.Kr.", a + W * .0065, b - H * .026); }
  }

  // ---------- Kortene på førerplassen ----------
  const FARGER = { blekk: "#f3ead6", dempet: "#bcb096", rute: "#2a3342", "rute-sterk": "#64748a", flate: "#0d131d", papir: "#0d131d", f1: "#ff9a62", f2: "#6fb4ff", serif: "Georgia, serif" };
  function visKort() {
    const h = ved, kort = h && !h.stor && !h.naa && apen;
    $("#tm-start").hidden = !(h && h.naa); $("#tm-plakat").hidden = !(h && h.stor); $("#tm-kort").hidden = !kort;
    const i = h ? PKT.indexOf(h) : -1;
    for (const k of $("#tm-nav").querySelectorAll("button")) k.disabled = h ? !(k.dataset.g ? PKT[i + Number(k.dataset.g)] : storNabo(h.p, Number(k.dataset.s))) : false;
    if (!h) return;
    history.replaceState(null, "", h.hash ? "#" + h.hash : location.pathname + location.search);
    if (h.stor) { $("#tm-pt").textContent = `${aarstall(h)}: ${h.stor.navn}`; $("#tm-pu").textContent = h.stor.hvor; }
    if (!kort) return;
    animStart = performance.now(); const niva = h.niva.length === 2 ? "Fysikk 1 og 2" : h.niva[0] === "f1" ? "Fysikk 1" : h.niva[0] === "f2" ? "Fysikk 2" : "Utenfor pensum";
    $("#tm-meta").textContent = `${aarstall(h)} · ${h.hvem} · ${niva}`; $("#tm-tittel").textContent = h.tittel; $("#tm-tekst").textContent = h.tekst;
    $("#tm-lenker").innerHTML = h.lenker.map(([u, t]) => { const ekstern = u.startsWith("http"); return `<a href="${ekstern ? u : "../" + u}" target="_blank" rel="noopener">${t}</a>`; }).join("");
    $("#tm-kort").scrollTop = 0;
  }
  function tegnAnim(t) {
    const [g, W, H] = TM.lerret($("#tm-anim")); if (!W) return; const z = Math.max(.8, Math.min(H / 235, W / 330));
    g.fillStyle = "#0d131d"; g.fillRect(0, 0, W, H); g.save(); g.scale(z, z); (ANIM[ved.anim] || ANIM.straaling)(g, W / z, H / z, rolig ? 1.2 : Math.max(0, t - animStart) / 1000, FARGER, TL_KAT[ved.kat][1]); g.restore();
  }

  // ---------- Reisen ----------
  const storNabo = (p, d) => { const l = PKT.filter((q) => (q.stor || q.naa) && (d < 0 ? q.p < p - .01 : q.p > p + .01)); return d < 0 ? l[l.length - 1] : l[0]; };
  function reisTil(q) { if (!q || q === ved) return; maal = q; ved = null; drar = null; visKort(); if (rolig) { pos = q.p; framme(q); } }
  function framme(q) { pos = q.p; ved = q; maal = null; fart = 0; if (rolig) spak = 0; visKort(); }
  const her = () => (maal ? maal.p : ved ? ved.p : pos);
  function steg(d) { const p = her(), l = PKT.filter((q) => (d < 0 ? q.p < p - .01 : q.p > p + .01)); reisTil(d < 0 ? l[l.length - 1] : l[0]); }
  $("#tm-nav").addEventListener("click", (e) => { const k = e.target.closest("button"); if (!k) return; k.dataset.g ? steg(Number(k.dataset.g)) : reisTil(storNabo(her(), Number(k.dataset.s))); });
  let sist = performance.now();
  function ramme(t) {
    if (!apen) return;
    const dt = Math.min(.05, (t - sist) / 1000); sist = t;
    if (!sted) {
      if (drar) { fart = spak * Math.abs(spak) * 20; if (Math.abs(fart) > .05) { if (ved) { ved = null; visKort(); } maal = null; pos = klem(pos + fart * dt, 0, N); } }
      else {
        if (!maal && !ved) maal = PKT.reduce((a, b) => (Math.abs(b.p - pos) - (b.stor ? .4 : 0) < Math.abs(a.p - pos) - (a.stor ? .4 : 0) ? b : a));
        if (maal) { const d = maal.p - pos; fart = Math.sign(d) * klem(Math.abs(d) * 4.6, 2.6, 36); const s = fart * dt; if (Math.abs(s) >= Math.abs(d) || Math.abs(d) < .01) framme(maal); else { pos += s; spak += (klem(Math.sign(fart) * Math.sqrt(Math.abs(fart) / 20), -1, 1) - spak) * Math.min(1, dt * 9); } }
        else { fart = 0; spak *= Math.max(0, 1 - dt * 8); }
      }
      tegnVindu(dt); tegnOver(); if (!$("#tm-kort").hidden) tegnAnim(t);
    } else sted.ramme(t / 1000, dt);
    requestAnimationFrame(ramme);
  }
  const punkt = (e) => { const r = O.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; }, paaSpak = (x, y, W, H) => x / W > .83 && y / H > .50;
  const kartpunkt = (x, y) => { if (y < kart.y0 - 8 || y > kart.y1 + 8) return null; const p = (x - kart.x0) / kart.dx; const b = PKT.reduce((a, q) => (Math.abs(q.p - p) - (q.stor ? .5 : 0) < Math.abs(a.p - p) - (a.stor ? .5 : 0) ? q : a)); return Math.abs(b.p - p) < 1.8 ? b : null; };
  O.addEventListener("pointerdown", (e) => { const [x, y, W, H] = punkt(e); if (paaSpak(x, y, W, H)) { drar = { y: e.clientY, s: spak }; O.setPointerCapture(e.pointerId); maal = null; if (!ved && !fart) ved = null; } else { const q = kartpunkt(x, y); if (q) { peker = null; reisTil(q); } } });
  O.addEventListener("pointermove", (e) => { const [x, y, W, H] = punkt(e); if (drar) { spak = klem(drar.s - (e.clientY - drar.y) / (H * .20), -1, 1); return; } peker = e.pointerType === "touch" ? null : kartpunkt(x, y); O.style.cursor = paaSpak(x, y, W, H) ? "grab" : peker ? "pointer" : "default"; });
  O.addEventListener("pointerup", () => { drar = null; }); O.addEventListener("pointercancel", () => { drar = null; }); O.addEventListener("pointerleave", () => { peker = null; });
  addEventListener("keydown", (e) => {
    if (!apen || e.altKey || e.ctrlKey || e.metaKey || $("#tm-dialog").open) return;
    if (sted) { if (e.key === "Escape") { e.preventDefault(); gaaInn(); } else sted.tast(e); return; }
    const k = { ArrowLeft: () => steg(-1), ArrowRight: () => steg(1), ArrowDown: () => reisTil(storNabo(her(), -1)), ArrowUp: () => reisTil(storNabo(her(), 1)) }[e.key];
    if (k) { e.preventDefault(); k(); } else if (e.key === "Enter" && ved && ved.stor && !(e.target.closest && e.target.closest("button, a"))) { e.preventDefault(); gaaUt(); }
  });

  // ---------- Et stort stopp ----------
  const STEG = ["Hva trodde de da?", "Hva ser du?", "Hva betyr det?"], steder = {};
  const kildeliste = (d) => `<ul>${d.kilder.map(([u, n, h]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener">${n}</a>` : n}. ${h}</li>`).join("")}</ul>`;
  TM.kildeliste = kildeliste;
  function bygg(d) {
    const el = document.createElement("div"); el.className = "tm-stopp tm-" + d.aar; const st = TM.lager(d.aar, { steg: 1, gjett: null, proevd: [] });
    el.innerHTML = `<section class="tm-intro tm-kort"><h2>Hva trodde de da?</h2>${d.intro}${d.gjett ? `<fieldset class="tm-gjett"><legend>${d.gjett.sp}</legend>${d.gjett.valg.map((v, i) => `<label><input type="radio" name="tm-g${d.aar}" value="${i}"${st.gjett === i ? " checked" : ""}> ${v}</label>`).join("")}</fieldset>` : ""}${d.ved ? "" : `<p><button type="button" class="tm-kn hoved" data-start>${d.knapp}</button></p>`}</section>
      ${d.ved ? `<button type="button" class="tm-ved" data-start><span class="tm-kn hoved">${d.knapp}</span></button>` : ""}
      <section class="tm-ser" hidden aria-label="Hva ser du?"></section>
      <section class="tm-forklar" hidden aria-label="Hva betyr det?"><div class="tm-valg"><h2>${d.forklar.sp}</h2><p>Prøv alle tre før du bestemmer deg.</p>${d.forklar.valg.map((v, i) => `<button type="button" class="tm-fv" data-f="${i}" aria-pressed="false"><b>${v.t}</b>${v.u}</button>`).join("")}<div class="tm-test" hidden></div><div class="tm-svar" hidden></div><p><button type="button" class="tm-kn" data-steg="2">Tilbake til forsøket</button></p></div>${d.forklar.tegn ? `<canvas role="img" aria-label="${d.forklar.aria}"></canvas>` : '<div class="tm-ftabell"></div>'}</section>
      <section class="tm-slutt tm-kort" hidden tabindex="-1"></section>`;
    const q = (s) => el.querySelector(s), fc = q(".tm-forklar canvas"); let naaSteg = 1, valgt = null;
    const o = { el, d, st, forsok: null,
      vis(n) {
        naaSteg = n; st.steg = Math.max(st.steg, n); TM.lagre(); q(".tm-intro").hidden = n !== 1; if (q(".tm-ved")) q(".tm-ved").hidden = n !== 1; q(".tm-ser").hidden = n !== 2; q(".tm-forklar").hidden = n !== 3; q(".tm-slutt").hidden = true; $("#tm-bak").classList.toggle("av", n !== 1);
        $("#tm-steg").innerHTML = STEG.map((t, i) => `<li><button type="button" data-steg="${i + 1}"${i + 1 === n ? ' aria-current="step"' : ""}${i + 1 > st.steg ? " disabled" : ""}>${i + 1} ${t}</button></li>`).join("");
        if (n === 2) { if (!o.forsok) o.forsok = d.lag(q(".tm-ser"), st, o); o.forsok.vis(); }
        if (n === 3) o.tegnForklar();
      },
      velg(i) {
        valgt = i; if (!st.proevd.includes(i)) st.proevd.push(i); TM.lagre(); el.querySelectorAll(".tm-fv").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
        const v = d.forklar.valg[i], t = q(".tm-test"); t.hidden = !v.hjelp; if (v.hjelp) { t.innerHTML = v.hjelp(); if (v.etter) v.etter(t, o.tegnForklar); }
        const s = q(".tm-svar"); s.hidden = false; const igjen = d.forklar.valg.length - st.proevd.length;
        s.innerHTML = igjen ? `<p>Du har prøvd ${st.proevd.length} av ${d.forklar.valg.length} forklaringer.</p>` : `<p>Passer denne forklaringen med alt du har notert?</p><button type="button" class="tm-kn hoved" data-velg>Ja, jeg velger denne</button><p class="tm-dom" role="status"></p>`;
        o.tegnForklar();
      },
      tegnForklar() { if (naaSteg !== 3) return; if (fc) { const [g, W, H] = TM.lerret(fc); g.clearRect(0, 0, W, H); if (W) d.forklar.tegn(g, W, H, valgt, q(".tm-test")); } else q(".tm-ftabell").innerHTML = d.forklar.tabell(valgt); },
      slutt() {
        const s = q(".tm-slutt"), x = d.slutt(st);
        s.innerHTML = `<h2>Hva betyr det?</h2><div class="tm-to"><div>${x.betyr}<h3>Er det slik det var?</h3><ul>${d.aerlig.map((a) => `<li>${a}</li>`).join("")}</ul></div><div><h3>${x.regn.tittel}</h3>${x.regn.sp}<p class="tm-regn"><label>${x.regn.navn} <input inputmode="decimal" autocomplete="off"> ${x.regn.enhet}</label> <button type="button" class="tm-kn" data-sjekk>Sjekk</button></p><p class="tm-regnsvar" role="status"></p><h3>Gå videre</h3><ul>${x.videre.map(([u, t, b]) => `<li><a href="../${u}" target="_blank" rel="noopener">${t}</a>${b ? ": " + b : ""}</li>`).join("")}</ul><h3>Kilder</h3>${kildeliste(d)}<p class="tm-rad"><button type="button" class="tm-kn hoved" data-hjem>Tilbake til maskinen</button> <button type="button" class="tm-kn" data-lukk>Se på notatene igjen</button></p></div></div>`;
        s.hidden = false; s.scrollTop = 0; s.focus({ preventScroll: true });
        const inn = s.querySelector(".tm-regn input"), sjekk = () => { const v = TM.tall(inn.value); s.querySelector(".tm-regnsvar").textContent = Number.isFinite(v) ? x.regn.sjekk(v) : "Skriv et tall."; };
        s.querySelector("[data-sjekk]").addEventListener("click", sjekk); inn.addEventListener("keydown", (e) => { if (e.key === "Enter") sjekk(); });
      },
      ramme(t, dt) { if (naaSteg === 2 && o.forsok.tegn) o.forsok.tegn(t, dt); },
      tast(e) { if (naaSteg === 2 && o.forsok.tast) o.forsok.tast(e); },
      pass() {
        const W = innerWidth, H = innerHeight, g = Math.max(W, H * 16 / 9), k = g * 9 / 16, gx = (W - g) / 2, gy = (H - k) / 2; Object.assign($("#tm-bak").style, { left: gx + "px", top: gy + "px", width: g + "px", height: k + "px" });
        if (d.ved && !rot.classList.contains("smal")) { const [x, y, b] = d.ved(), w = b * g; Object.assign(q(".tm-ved").style, { left: gx + g * x - w / 2 + "px", top: gy + k * y - w / 2 + "px", width: w + "px", height: w + "px" }); } else if (d.ved) q(".tm-ved").removeAttribute("style");
        if (o.forsok && o.forsok.pass) o.forsok.pass(); o.tegnForklar();
      },
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if ("start" in b.dataset) o.vis(2); else if (b.dataset.steg) o.vis(Number(b.dataset.steg)); else if (b.dataset.f) o.velg(Number(b.dataset.f)); else if ("hjem" in b.dataset) gaaInn(); else if ("lukk" in b.dataset) q(".tm-slutt").hidden = true;
      else if ("velg" in b.dataset) { if (valgt === d.forklar.riktig) o.slutt(); else q(".tm-dom").textContent = d.forklar.valg[valgt].feil; }
    });
    if (d.gjett) q(".tm-gjett").addEventListener("change", (e) => { st.gjett = Number(e.target.value); TM.lagre(); });
    return o;
  }
  function gaaUt() {
    const d = ved && ved.stor; if (!d) return;
    sted = steder[d.aar] || (steder[d.aar] = bygg(d)); $("#tm-del").replaceChildren(sted.el); $("#tm-sted").hidden = false; $("#tm-bak").style.backgroundImage = `url("${TM.bilde(d.bilde).src}")`;
    rot.classList.add("ute"); $("#tm-navn").textContent = d.topp; for (const k of ["#tm-hjem", "#tm-steg", "#tm-kildeknapp"]) $(k).hidden = false; $("#tm-fasitknapp").hidden = !(TM.fasit && TM.fasit[d.aar]); $("#tm-lukk").hidden = true; sted.vis(1); pass();
    const k = sted.el.querySelector("[data-start]"); if (k) k.focus({ preventScroll: true });
  }
  TM.aapent = () => sted && sted.forsok;   // forsøket som er åpent nå (brukes av testen)
  function gaaInn() { sted = null; $("#tm-sted").hidden = true; rot.classList.remove("ute"); $("#tm-navn").textContent = ""; for (const k of ["#tm-hjem", "#tm-steg", "#tm-kildeknapp", "#tm-fasitknapp"]) $(k).hidden = true; $("#tm-lukk").hidden = false; O.focus({ preventScroll: true }); }
  $("#tm-ut").addEventListener("click", gaaUt); $("#tm-hjem").addEventListener("click", gaaInn);
  $("#tm-steg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && sted) sted.vis(Number(b.dataset.steg)); });
  const dia = $("#tm-dialog");
  $("#tm-fasitknapp").addEventListener("click", () => {
    const { d, st } = sted, f = TM.fasit[d.aar], v = d.forklar.valg, r = d.forklar.riktig, del = (t, i) => `<details><summary>${t}</summary>${i}</details>`;
    dia.innerHTML = `<h2 id="tm-diatittel">Fasit: ${d.navn}</h2><p class="tm-lite">Åpne bare den delen du trenger.</p>${d.gjett && "gjett" in f ? del("Gjett først", `<p>${d.gjett.sp.replace("Gjett først: ", "")} <b>${d.gjett.valg[f.gjett]}</b></p>`) : ""}${del("Steg 2: Hva ser du?", f.se)}${del("Steg 3: Hva betyr det?", `<p>${d.forklar.sp} <b>${v[r].t}.</b> ${v[r].u}</p><ul>${v.map((q, i) => (i === r ? "" : `<li>${q.t}: Passer ikke. ${q.feil}</li>`)).join("")}</ul>`)}${del("Regneoppgaven", typeof f.regn === "function" ? f.regn(st) : f.regn)}<p><button type="button" class="tm-kn hoved">Lukk</button></p>`; dia.showModal();
  });
  $("#tm-kildeknapp").addEventListener("click", () => { const d = sted.d; dia.innerHTML = `<h2 id="tm-diatittel">Kilder: ${d.navn}</h2>${kildeliste(d)}<h3>Dette er forenklet</h3><ul>${d.aerlig.map((a) => `<li>${a}</li>`).join("")}</ul><p><button type="button" class="tm-kn hoved">Lukk</button></p>`; dia.showModal(); });
  dia.addEventListener("click", (e) => { if (e.target === dia || e.target.closest("button")) dia.close(); });

  // ---------- Åpne og lukke ----------
  const iFull = () => document.fullscreenElement || document.webkitFullscreenElement;
  if (!(rot.requestFullscreen || rot.webkitRequestFullscreen)) $("#tm-full").hidden = true;
  $("#tm-full").addEventListener("click", () => { if (iFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const p = (rot.requestFullscreen || rot.webkitRequestFullscreen).call(rot); if (p) p.catch(() => {}); } });
  document.addEventListener("fullscreenchange", () => { $("#tm-full").textContent = iFull() ? "Avslutt fullskjerm" : "Fullskjerm"; pass(); });
  function aapne(q) {
    if (!apen) { apen = true; rot.hidden = false; document.documentElement.classList.add("tm-apen"); $("#tm-maskin").style.backgroundImage = `url("${TM.bilde("maskin").src}")`; TM.bilde("spak"); TM.store.forEach((d) => TM.bilde(d.bilde)); sist = performance.now(); requestAnimationFrame(ramme); }
    if (sted) gaaInn(); if (q) framme(q); else visKort(); pass(); O.focus({ preventScroll: true });
  }
  function lukk() { if (iFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); apen = false; rot.hidden = true; document.documentElement.classList.remove("tm-apen"); history.replaceState(null, "", location.pathname + location.search); const k = document.getElementById("tm-aapne"); if (k) k.focus(); }
  $("#tm-lukk").addEventListener("click", lukk);
  const fraLenke = () => { const h = decodeURIComponent(location.hash.slice(1)); return h && PKT.find((q) => q.hash === h); };
  addEventListener("hashchange", () => { const q = fraLenke(); if (q) aapne(q); });
  addEventListener("resize", () => { if (apen) pass(); });
  document.addEventListener("click", (e) => { const k = e.target.closest("[data-tm]"); if (!k) return; e.preventDefault(); aapne(PKT.find((q) => q.hash === k.dataset.tm)); });
  // Kildene og lenkene til de store stoppene på selve siden
  const ks = document.getElementById("tm-kilder"); if (ks) ks.innerHTML = TM.store.map((d) => `<h3>${d.aar < 0 ? `${-d.aar} f.Kr.` : d.aar}: ${d.navn}</h3>${kildeliste(d)}`).join("");
  const ls = document.getElementById("tm-store"); if (ls) ls.innerHTML = TM.store.map((d) => `<li><a href="#${d.aar}" data-tm="${d.aar}">${d.aar < 0 ? `${-d.aar} f.Kr.` : d.aar}: ${d.navn}</a> <span class="dempet">${d.fag}</span></li>`).join("");
  const q0 = fraLenke(); if (q0) aapne(q0);
})();
