// «Det låste laboratoriet»: rammen rundt rommene. Den viser rommet, nærbildene, sekken, notatboka og hintene, og husker hvor langt gruppa er kommet.
//
// Hvert rom er sin egen fil (laas-kontoret.js, laas-tavle.js, laas-moerke.js, laas-bly.js, laas-maskin.js) som kaller LAAS.rom({…}). Siden har en boks med data-rom="id" for hvert rom.
//
//   id, navn               navnet i lagringen og overskriften
//   inn, neste             teksten på startknappen, og id-en til rommet som kommer etter
//   etter, kode            rommet som må være løst først, og koden som åpner rommet på en annen PC
//   mappe, data            undermappe i film/laas/ og bildedataene, hvis de ikke er LAAS_DATA
//   tall(st)               tallene til denne gruppa, regnet ut fra st.fro og st.omg (laas-tall.js)
//   vegger                 bildene av rommet: { bilde, alt, lykt }. Er det flere, får man knappen «Snu dere». bilde kan være en funksjon av st. lykt(st): bildet som skal vises rundt musa, når rommet er mørkt
//   felt                   det man kan klikke på: { id, navn, felt: [x, y, b, h], vegg, lag, pynt, naar(st), gaa(api) }. vegg er 0 hvis den ikke står, og lag sier hva som ligger øverst på bildet.
//                          pynt: tingen er bare der for å bli undersøkt, og får en hake når det er gjort
//   tomt                   det som står når man klikker på { tak, vegg, mur, gulv }
//   biter(st)              bilder som legges oppå rommet: [fil, felt, vegg, slag]. Er felt fire hjørner, legges bildet skrått på dem. slag: "trykk" ganges med bildet under, og "lyser" legges til
//   lysvalg(st)            i rom med farget lys: { lys, lykt }. De blir til data-lys og data-lykt på rommet, og CSS-en og filtrene i rommet gjør resten. biter får da true som tredje svar når lykta lyser
//   verktoy(st)            knapper nederst, ved siden av sekken: [{ navn, valg: [[id, tekst, valgt, tast]] }], og brukVerktoy(api, id) når en av dem blir valgt
//   tegn(api, t, dt)       kalles for hvert bilde, også når et nærbilde er åpent. api.sikt() sier hvor musa peker i rommet, og api.hud er en boks øverst til høyre. For bildene trengs kameraer: [[fra, mot, brennvidde]]
//   moerkt(st)             sann når rommet er mørkt. Da er også nærbildene mørke, bortsett fra rundt musa
//   tre                    rommet i 3D (laas3d.js): { start, gulv, hinder, stenger, matter, steder, aapner, vis(st, tall) }
//   naer                   nærbildene: { id: { navn, lag(el, api) } }. lag gir { vis(), tegn(t, dt), tast(e), lukk() }
//   ting                   sekken: { id, navn, ikon, naar(st) }
//   notat(st, tall)        det som står i notatboka (HTML)
//   gaater                 { id, navn, aapen(st), loest(st), hint: [gratis, 2, 3] }, i rekkefølge
//   regnskap(st)           flere linjer i tabellen på det siste kortet: [[tekst, verdi]]
//   fasit(st, tall)        svarene (HTML), vises bare når siden kjører på egen maskin
//   slutt(st, tall)        teksten på det siste kortet
//
// st er det som lagres: fro, omg (hvor mange ganger tallene er byttet), f (det som er funnet eller gjort), m (målinger og valg), sek, hint, naar, feil, notat.
"use strict";
const LAAS = (() => {
  const mappe = document.currentScript.src.replace(/js\/spill\/[^/]*$/, ""), rolig = matchMedia("(prefers-reduced-motion: reduce)").matches, lokalt = ["localhost", "127.0.0.1"].includes(location.hostname), BETALT = [3, 1];   // stjerner: tre uten betalte hint, to med høyst tre, ellers én
  let aapent = lokalt;   // alle rommene åpne og fasit i hintvinduet: på egen maskin, eller for en innlogget lærer (nederst)
  const klem = (x, a, b) => Math.max(a, Math.min(b, x)), komma = (x, n) => x.toFixed(n).replace(".", ","), bilde = (n) => (n.startsWith("data:") ? n : `${mappe}film/laas/${(R && R.mappe) || ""}${n}.webp`), plass = (f) => `left:${f[0] * 100}%;top:${f[1] * 100}%;width:${f[2] * 100}%;height:${f[3] * 100}%`, klokke = (s) => `${s >= 60 ? Math.floor(s / 60) + " min " : ""}${s % 60} s`;
  const ROM = [], data = () => R.data || LAAS_DATA, veggbilde = (v) => (typeof v.bilde === "function" ? v.bilde(st) : v.bilde); let R = null, st = null, naer = null, naerId = null, apen = false, ferdig = false, utloeser = null; const rot = document.getElementById("ll"), $ = (s) => rot.querySelector("#ll-" + s);

  let T3 = null, pekt = null, vil3D = true, vegg = 0, brukt3D = false; try { vil3D = localStorage.getItem("fl-laas-visning") !== "bilde"; } catch { /* uten lagring */ }

  // ---------- Lyd (av til den slås på) ----------
  let A = null, lydPaa = false, stoy = null;
  function lydStart() { try { A = A || new (window.AudioContext || window.webkitAudioContext)(); A.resume(); if (!stoy) { stoy = A.createBuffer(1, A.sampleRate * 2, A.sampleRate); const d = stoy.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++) { q = .9 * q + .1 * (Math.random() * 2 - 1); d[i] = q * 2.6; } } } catch { A = null; } }
  const tone = (f, t0, l, form = "sine", g0 = .13) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + t0; o.type = form; o.frequency.value = f; g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(A.destination); o.start(t); o.stop(t + l + .05); };
  const sus = (t0, l, g0, fart = 1) => { const k = A.createBufferSource(), g = A.createGain(), t = A.currentTime + t0; k.buffer = stoy; k.playbackRate.value = fart; g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(.001, t + l); k.connect(g).connect(A.destination); k.start(t, Math.random()); k.stop(t + l + .05); };
  const LYD = { klikk: () => tone(1100, 0, .05, "square", .04), papir: () => sus(0, .22, .25, 3), funn: () => { tone(660, 0, .2); tone(990, .09, .35); }, laas: () => { tone(190, 0, .06, "square", .10); tone(140, .10, .09, "square", .12); sus(.10, .15, .3); }, klang: () => { tone(740, 0, 1.1, "sine", .16); tone(1187, 0, .7, "sine", .09); tone(1930, 0, .4, "sine", .06); }, dunk: () => { tone(58, 0, .5, "sine", .5); sus(0, .35, .7, .6); }, rumle: () => { sus(0, 1.8, .6, .4); tone(46, 0, 1.6, "sine", .25); }, tikk: () => tone(2300, 0, .014, "square", .07), sveiv: () => tone(300 + 60 * Math.random(), 0, .04, "square", .03), feil: () => { tone(200, 0, .16, "triangle", .14); tone(150, .14, .25, "triangle", .14); }, seier: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * .13, .5, "triangle", .16)) };
  const lyd = (n) => { if (lydPaa && A) LYD[n](); };

  // ---------- Lagring ----------
  const nokkel = () => "fl-laas-" + R.id, les = () => { try { const s = JSON.parse(localStorage.getItem(nokkel())); return s && s.v === 1 ? s : null; } catch { return null; } }, lagre = () => { try { localStorage.setItem(nokkel(), JSON.stringify(st)); } catch { /* uten lagring */ } };
  const sett_ = (id) => !!st.f["u_" + id], navnet = (q, hake = " ✓") => (typeof q.navn === "function" ? q.navn(st) : q.navn) + (q.pynt && sett_(q.id) ? hake : "");   // u_…: det som er undersøkt
  const nyRunde = () => ({ v: 1, fro: 1 + Math.floor(Math.random() * 999999), omg: {}, f: {}, m: {}, sek: 0, hint: {}, naar: {}, feil: {}, notat: "" });
  const betalt = () => Object.values(st.hint).reduce((s, n) => s + Math.max(0, n - 1), 0), stjerner = () => (betalt() === 0 ? 3 : betalt() <= BETALT[0] ? 2 : 1), stjernetekst = (n) => "★".repeat(n) + "☆".repeat(3 - n);

  // ---------- Det rommene bruker ----------
  const api = {
    get st() { return st; }, get tall() { return R.tall(st); }, klem, komma, bilde, plass, skraatt: (h) => skraatt(h), lyd, lagre, rolig, klokke, get hud() { return $("hud"); }, get naerId() { return naerId; },
    // Strålen fra øyet gjennom musa: { fra, mot } i meter. På bildene regnes den ut fra kameraet bildet er tatt med
    sikt() {
      if (T3) return T3.sikt(); const [fra, til, brenn] = R.kameraer[vegg], a = document.activeElement, q = a && a.dataset.id && a.matches(":focus-visible") && R.felt.find((k) => k.id === a.dataset.id), [x, y] = q ? [q.felt[0] + q.felt[2] / 2, q.felt[1] + q.felt[3] / 2] : pekt || [.5, .5], norm = (v) => { const l = Math.hypot(...v); return v.map((k) => k / l); }, f = norm(til.map((k, i) => k - fra[i])), h = norm([f[1], -f[0], 0]), o = [h[1] * f[2], -h[0] * f[2], h[0] * f[1] - h[1] * f[0]], u = (x - .5) * 36 / brenn, w = (.5 - y) * 36 / brenn * 9 / 16; return { fra, mot: norm(f.map((k, i) => k + u * h[i] + w * o[i])) };
    },
    si(t, slag = "") { const e = $("si"); e.textContent = t; e.className = "ll-si " + slag; if (slag && !rolig) { e.animate([{ transform: "translateY(4px)", opacity: .2 }, { transform: "none", opacity: 1 }], 220); } },
    // Noe er funnet eller gjort: husk det, og når det skjedde
    sett(n, logg = false) { const ny = !st.f[n]; st.f[n] = 1; if (logg && ny && st.naar[n] === undefined) st.naar[n] = st.sek; lagre(); vis(); return ny; },
    feil(n) { st.feil[n] = (st.feil[n] || 0) + 1; lagre(); return st.feil[n]; },
    ark(html, etter, slag = "") { const d = $("ark"); d.className = "ll-ark " + slag; d.innerHTML = `<div class="ll-arkinni">${html}</div><button type="button" class="ll-kn hoved" autofocus>Lukk</button>`; d.querySelector("button.hoved").onclick = () => d.close(); d.onclose = () => { d.onclose = null; if (etter) etter(); }; d.showModal(); d.scrollTop = 0; lyd("papir"); return d; },
    naer: (id) => aapneNaer(id), roer(id) { if (T3) T3.roer(id); }, seMot(id) { if (T3) { T3.seMot(id); return; } const q = R.felt.find((k) => k.id === id); if (q && (q.vegg || 0) !== vegg) { vegg = q.vegg || 0; vis(); } }, gaaTil(id) { if (T3) T3.gaa(id); }, lukk: () => lukkNaer(), vis: () => vis(),
    rist() { if (!rolig) $("scene").animate([0, -7, 6, -5, 3, 0].map((y) => ({ transform: `translateY(${y}px)` })), 380); },
    lerret(c) { const d = devicePixelRatio || 1, r = c.getBoundingClientRect(), w = Math.round(r.width * d), h = Math.round(r.height * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height); return [g, r.width, r.height]; },
    // Et bilde midt i nærbildet, så stort som det går. Feltene i bildet blir andeler av boksen
    boks(el, navn, side = "midt") { const [b, h] = data()[navn].str, a = b / h / (16 / 9), B = a >= 1 ? 100 : a * 100, H = a >= 1 ? 100 / a : 100, d = document.createElement("div"); d.className = "ll-boks"; d.style.cssText = `width:${B}%;height:${H}%;left:${side === "midt" ? (100 - B) / 2 : 0}%;top:${side === "bunn" ? 105 - H : a < 1 ? 0 : (100 - H) / 2}%`; d.innerHTML = `<img src="${bilde(navn)}" alt="" draggable="false">`; el.append(d); return d; },
    // Et nærbilde der man kan ta ting. deler: { felt, navn, tatt(), gaa(), tom: [fil, felt] }
    stilleben(el, navn, deler) {
      const d = api.boks(el, navn), l = document.createElement("div"); d.append(l);
      const v = () => { const a = document.activeElement && l.contains(document.activeElement); l.innerHTML = deler.map((q, i) => (q.tatt && q.tatt() ? (q.tom ? `<img class="ll-bit" src="${bilde(q.tom[0])}" style="${plass(q.tom[1])}" alt="">` : "") : `<button type="button" class="ll-felt" data-i="${i}" style="${plass(q.felt)}" aria-label="${q.navn}"><span>${q.navn}</span></button>`)).join(""); l.querySelectorAll("[data-i]").forEach((b) => { if (deler[b.dataset.i].under) b.classList.add("under"); }); if (a) { const b = l.querySelector("button"); (b || $("tilbake")).focus({ preventScroll: true }); } };
      l.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) deler[b.dataset.i].gaa(); }); v(); return { vis: v };
    },
  };

  // ---------- Skjermen ----------
  function bygg() {
    rot.innerHTML = `<div class="ll-topp"><b>${R.navn}</b><span class="ll-stj" id="ll-stj"></span><button type="button" class="ll-kn" id="ll-hint">Hint <kbd>H</kbd></button><button type="button" class="ll-kn" id="ll-bokknapp" aria-expanded="true" aria-controls="ll-bok">Notatbok <kbd>N</kbd></button><button type="button" class="ll-kn" id="ll-visning" hidden>Vis som bilde</button><button type="button" class="ll-kn" id="ll-lyd" aria-pressed="false">Lyd av</button><button type="button" class="ll-kn" id="ll-full">Fullskjerm</button><button type="button" class="ll-kn" id="ll-avslutt">Avslutt</button></div>
      <div class="ll-flate"><div class="ll-venstre" id="ll-venstre"><div class="ll-scene" id="ll-scene"><div id="ll-rom"><img id="ll-vegg" src="" alt="" draggable="false"><div id="ll-lyskjegle" hidden><img src="" alt="" draggable="false"><div></div></div><div id="ll-biter"></div><div id="ll-tre" hidden><div class="ll-navnelapp" id="ll-peker" hidden></div></div><div id="ll-felter"></div><p class="ll-veiledning" id="ll-veiledning" hidden>Dra for å se dere rundt. Klikk på gulvet eller bruk piltastene for å gå.</p><button type="button" class="ll-kn" id="ll-snu">Snu dere</button><div class="ll-gaaknapper" id="ll-gaa" hidden>${[["venstre", "Se til venstre", "◀"], ["fram", "Gå fram", "▲"], ["bak", "Gå bakover", "▼"], ["hoyre", "Se til høyre", "▶"]].map(([k, n, t]) => `<button type="button" class="ll-kn" data-gaa="${k}" aria-label="${n}" tabindex="-1">${t}</button>`).join("")}</div></div><div class="ll-hud" id="ll-hud" hidden></div><section id="ll-naer" class="ll-naer" hidden><div id="ll-naerinni"></div><button type="button" class="ll-kn" id="ll-tilbake">← Tilbake <kbd>Esc</kbd></button></section></div>
      <div class="ll-nede"><div class="ll-sekk" id="ll-sekk" role="list" aria-label="Sekken"></div><div class="ll-verktoy" id="ll-verktoy" hidden></div><p class="ll-si" id="ll-si" role="status"></p></div></div>
      <aside class="ll-bok" id="ll-bok" aria-label="Notatboka"><h2>Notatboka</h2><div id="ll-notat"></div><label for="ll-egne">Regn og skriv her</label><textarea id="ll-egne" spellcheck="false" placeholder="Bruk gjerne kalkulator og papir i tillegg."></textarea></aside></div>
      <dialog id="ll-ark" class="ll-ark"></dialog>`;
    $("felter").addEventListener("click", (e) => { const b = e.target.closest("[data-id]"); if (b) velg(b.dataset.id); });
    $("verktoy").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { lyd("klikk"); R.brukVerktoy(api, b.dataset.v); } });
    $("felter").addEventListener("focusin", (e) => { if (T3 && !$("scene").dataset.gaar && e.target.dataset.id && e.target.matches(":focus-visible")) { T3.pek(e.target.dataset.id); T3.seMot(e.target.dataset.id); } }); $("felter").addEventListener("focusout", () => { if (T3) T3.pek(null); });
    $("scene").addEventListener("pointermove", (e) => { const S = $("scene"), k = S.getBoundingClientRect(); pekt = [(e.clientX - k.left) / k.width, (e.clientY - k.top) / k.height]; if (!S.classList.contains("moerkt") && !S.dataset.lykt) return; const r = S.getBoundingClientRect(); S.style.setProperty("--x", (e.clientX - r.left) / r.width * 100 + "%"); S.style.setProperty("--y", (e.clientY - r.top) / r.height * 100 + "%"); });
    $("vegg").onclick = (e) => { const r = $("vegg").getBoundingClientRect(), y = (e.clientY - r.top) / r.height; tomt(y < .15 ? "tak" : y < .53 ? "vegg" : y < .72 ? "mur" : "gulv"); }; $("snu").onclick = () => { vegg = (vegg + 1) % R.vegger.length; vis(); }; $("visning").onclick = () => { vil3D = !T3; try { localStorage.setItem("fl-laas-visning", vil3D ? "3d" : "bilde"); } catch { /* uten lagring */ } if (T3) uten3D(); else start3D(); };
    for (const b of $("gaa").children) { b.onpointerdown = (e) => { e.preventDefault(); if (T3) T3.knapp(b.dataset.gaa, true); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => { if (T3) T3.knapp(b.dataset.gaa, false); }; }
    $("tilbake").onclick = lukkNaer; $("notat").onclick = (e) => { const n = e.target.dataset.notat; if (n) R.notatknapp[n](api); }; $("hint").onclick = hint; $("avslutt").onclick = lukk; $("egne").oninput = (e) => { st.notat = e.target.value; lagre(); };
    $("bokknapp").onclick = () => { const s = rot.classList.toggle("uten-bok"); $("bokknapp").setAttribute("aria-expanded", String(!s)); stoerrelse(); }; $("lyd").onclick = () => { lydPaa = !lydPaa; if (lydPaa) { lydStart(); lyd("funn"); } $("lyd").setAttribute("aria-pressed", String(lydPaa)); $("lyd").textContent = lydPaa ? "Lyd på" : "Lyd av"; };
    const full = () => document.fullscreenElement || document.webkitFullscreenElement; if (!(rot.requestFullscreen || rot.webkitRequestFullscreen)) $("full").hidden = true; $("full").onclick = () => { if (full()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const p = (rot.requestFullscreen || rot.webkitRequestFullscreen).call(rot); if (p) p.catch(() => {}); } };
    for (const n of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(n, () => { if (apen) $("full").textContent = full() ? "Avslutt fullskjerm" : "Fullskjerm"; });
  }
  // Rommet er alltid 16:9, og så stort som det er plass til
  function stoerrelse() { if (!apen) return; const v = $("venstre"), smal = innerWidth < 900, b = v.clientWidth, h = smal ? 1e4 : v.clientHeight - v.querySelector(".ll-nede").offsetHeight - 6, B = Math.min(b, h * 16 / 9); $("scene").style.width = B + "px"; $("scene").style.height = B * 9 / 16 + "px"; $("scene").style.fontSize = Math.max(smal ? 10.5 : 12, B / 68) + "px"; if (T3) T3.stoerrelse(); else if (R.lysvalg) tegnBiter(); if (R.lysvalg && naer && naer.stoerrelse) naer.stoerrelse(); }
  // Et bilde lagt på fire hjørner (andeler av rommet): nede til venstre, nede til høyre, oppe til høyre, oppe til venstre
  function skraatt(h) {
    const W = $("scene").clientWidth, H = W * 9 / 16, [[x3, y3], [x2, y2], [x1, y1], [x0, y0]] = h.map(([x, y]) => [x * W, y * H]), dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, n = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / n, k = (dx1 * sy - sx * dy1) / n, B = 400, L = 400;
    return `left:0;top:0;width:${B}px;height:${L}px;transform-origin:0 0;transform:matrix3d(${[(x1 - x0 + g * x1) / B, (y1 - y0 + g * y1) / B, 0, g / B, (x3 - x0 + k * x3) / L, (y3 - y0 + k * y3) / L, 0, k / L, 0, 0, 1, 0, x0, y0, 0, 1].map((q) => +q.toFixed(8)).join(",")})`;
  }
  const bithtml = (l) => l.filter((q) => (q[2] || 0) === vegg).map(([n, f, , slag]) => `<img class="ll-bit ${slag || ""}" src="${bilde(n)}" style="${Array.isArray(f[0]) ? skraatt(f) : plass(f)}" alt="" draggable="false">`).join("");
  function tegnBiter() { $("biter").innerHTML = T3 ? "" : bithtml(R.biter(st, api.tall)); if (R.lysvalg) $("lyskjegle").lastChild.innerHTML = T3 || $("lyskjegle").hidden ? "" : bithtml(R.biter(st, api.tall, true)); }
  function vis() {
    if (!apen) return; const v = R.vegger[vegg]; const vb = veggbilde(v), lykt = !T3 && v.lykt && v.lykt(st), L = $("lyskjegle"); if (!$("vegg").src.endsWith(`/${vb}.webp`)) $("vegg").src = bilde(vb); L.hidden = !lykt; $("scene").classList.toggle("moerkt", !!R.moerkt && R.moerkt(st)); if (lykt && !L.firstChild.src.endsWith(`/${lykt}.webp`)) L.firstChild.src = bilde(lykt); if (R.lysvalg) { const q = R.lysvalg(st); $("scene").dataset.lys = q.lys; $("scene").dataset.lykt = q.lykt || ""; } $("vegg").alt = T3 ? "" : v.alt; $("snu").hidden = !!T3 || R.vegger.length < 2; if (T3) T3.vis(R.tre.vis(st, api.tall)); const fokus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null;
    tegnBiter(); if (R.verktoy) { const q = R.verktoy(st), a = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.v : null; $("verktoy").hidden = !q.length; $("verktoy").innerHTML = q.map((g) => `<span role="group" aria-label="${g.navn}"><b>${g.navn}</b>${g.valg.map(([id, t, ja, tast]) => `<button type="button" class="ll-kn liten" data-v="${id}" aria-pressed="${ja}"${tast ? ` title="Tast ${tast}"` : ""}>${t}</button>`).join("")}</span>`).join(""); if (a) { const b = $("verktoy").querySelector(`[data-v="${a}"]`); if (b) b.focus({ preventScroll: true }); } }
    $("felter").innerHTML = R.felt.filter((q) => (!q.naar || q.naar(st)) && (T3 || (q.vegg || 0) === vegg)).map((q) => `<button type="button" class="ll-felt" data-id="${q.id}" style="${plass(q.felt)};z-index:${q.lag === undefined ? 2 : q.lag}" aria-label="${navnet(q, ", undersøkt")}"><span>${navnet(q)}</span></button>`).join("");
    if (fokus) { const b = $("felter").querySelector(`[data-id="${fokus}"]`); if (b) b.focus({ preventScroll: true }); }
    const T = R.ting.filter((q) => q.naar(st)); $("sekk").innerHTML = T.length ? T.map((q) => `<span role="listitem" title="${q.navn}"><svg viewBox="0 0 40 40" aria-hidden="true">${q.ikon}</svg>${q.navn}</span>`).join("") : `<i role="listitem">Sekken er tom</i>`;
    $("notat").innerHTML = R.notat(st, api.tall) || "<p><i>Alt dere finner og måler, havner her.</i></p>"; $("stj").textContent = stjernetekst(stjerner()); $("stj").setAttribute("aria-label", `${stjerner()} av 3 stjerner`); if (naer && naer.vis) naer.vis();
  }

  // Noe i rommet er valgt. I 3D går vi bort til det først
  async function velg(id) {
    if (naer || $("scene").dataset.gaar) return; const q = R.felt.find((k) => k.id === id); utloeser = id; medTast = document.activeElement && document.activeElement.dataset.id === id; lyd("klikk"); if (T3) { brukt3D = true; $("veiledning").hidden = true; $("scene").dataset.gaar = "1"; const framme = await T3.gaa(id); if (!apen) return; delete $("scene").dataset.gaar; if (!framme) return; } undersoek(q);
  }
  function undersoek(q) { if (!sett_(q.id)) { st.f["u_" + q.id] = 1; lagre(); vis(); } api.roer(q.id); q.gaa(api); }
  const tomt = (slag) => { if (!naer && R.tomt) api.si(R.tomt[slag]); };

  // ---------- 3D ----------
  const kan3D = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
  let laster3D = false, medTast = false;
  async function start3D() {
    if (!R.tre || !vil3D || T3 || laster3D || !kan3D()) return; laster3D = true; $("scene").dataset.laster = "1"; $("tre").hidden = false; const boks = $("tre"); let t = null;
    try { const m = await import(mappe + "js/spill/laas3d.js"); t = await m.start(boks, { mappe: `${mappe}film/laas/${R.mappe || ""}`, rolig, rom: R.tre, alt: "Rommet i 3D. Piltastene går og snur. Tab går mellom tingene i rommet, og Enter går bort til dem.", velg, tomt, matte(id) { if (!naer && !$("ark").open && !sett_(id)) undersoek(R.felt.find((k) => k.id === id)); }, brukt() { brukt3D = true; if ($("veiledning")) $("veiledning").hidden = true; }, pek(id, p) { const e = $("peker"); if (!e) return; e.hidden = !id || !p; if (!e.hidden) { e.textContent = navnet(R.felt.find((k) => k.id === id)); e.style.left = klem(p[0], .07, .93) * 100 + "%"; e.style.top = klem(p[1], .09, .97) * 100 + "%"; } } }); } catch (e) { console.warn("3D-visningen startet ikke. Rommet vises som bilde.", e); }
    laster3D = false; if (!apen || !boks.isConnected) { if (t) t.stopp(); return; } delete $("scene").dataset.laster; if (!t) { boks.hidden = true; return; } T3 = t; $("rom").classList.add("i3d"); $("gaa").hidden = false; $("visning").hidden = false; $("visning").textContent = "Vis som bilde"; $("veiledning").hidden = brukt3D; T3.aktiv(!naer); t.lerret.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (T3 === t) uten3D(); }); vis(); if (!naer && !$("ark").open) t.lerret.focus({ preventScroll: true });
  }
  function uten3D() { const t = T3; T3 = null; if (t) t.stopp(); delete $("scene").dataset.gaar; $("tre").hidden = true; $("peker").hidden = true; $("gaa").hidden = $("veiledning").hidden = true; $("rom").classList.remove("i3d"); $("visning").textContent = "Vis i 3D"; $("visning").hidden = !kan3D(); vis(); }

  // ---------- Nærbildene ----------
  function aapneNaer(id) { if (naer) lukkNaer(true); const d = R.naer[id], el = $("naerinni").cloneNode(false); $("naerinni").replaceWith(el); if (T3) { T3.dykk(id); T3.aktiv(false); } el.innerHTML = ""; el.className = "ll-n-" + id; $("naer").hidden = false; $("naer").setAttribute("aria-label", d.navn); $("rom").inert = true; naerId = id; naerTid = performance.now(); naer = d.lag(el, api) || {}; if (naer.vis) naer.vis(); $("tilbake").focus({ preventScroll: true }); }
  function lukkNaer(stille) { if (!naer) return; if (naer.lukk) naer.lukk(); naer = naerId = null; $("naer").hidden = true; $("naerinni").innerHTML = ""; $("rom").inert = false; if (T3) T3.aktiv(true); vis(); if (T3 && stille !== true && !medTast) { T3.lerret.focus({ preventScroll: true }); } else if (stille !== true) { const b = $("felter").querySelector(`[data-id="${utloeser}"]`); if (b) b.focus({ preventScroll: true }); } }

  // ---------- Hint ----------
  const gruppekode = () => `<p class="ll-lite">Gruppekode til læreren: <b class="ll-kode">${LAAS_KODE.lag(R.id, st)}</b></p>`;
  function hint() {
    const l = R.gaater.filter((q) => q.aapen(st) && !q.loest(st)); if (!l.length) { api.ark("<h2>Hint</h2><p>Dere har funnet alt i dette rommet. Gå ut gjennom døra.</p>" + gruppekode()); return; }
    const tegn = (q) => {
      const n = q ? st.hint[q.id] || 0 : 0, d = $("ark"), inni = d.querySelector(".ll-arkinni");
      inni.innerHTML = `<h2>Hint</h2><p>Hva står dere fast på?</p><div class="ll-velg" role="group">${l.map((p) => `<button type="button" class="ll-kn" data-g="${p.id}" aria-pressed="${p === q}">${p.navn}</button>`).join("")}</div>${q ? `<ol class="ll-hintliste">${q.hint.slice(0, n).map((h) => `<li>${h}</li>`).join("")}</ol>${n < 3 ? `<button type="button" class="ll-kn" data-neste>${n ? `Vis hint ${n + 1}` : "Vis første hint (gratis)"}</button>${n ? `<p class="ll-lite">${betalt() === 0 ? "Det første hintet dere betaler for, koster én stjerne. De to neste er med i prisen." : betalt() < BETALT[0] ? `Dere kan ta ${BETALT[0] - betalt()} til uten å miste flere stjerner.` : stjerner() > 1 ? "Dette koster en stjerne til. Etter det koster ikke hint mer." : "Hint koster ikke mer nå."}</p>` : ""}` : "<p class=\"ll-lite\">Dette var det siste hintet.</p>"}` : ""}${gruppekode()}${aapent ? `<details class="ll-lokalt"><summary>Fasit (vises bare ${lokalt ? "på egen maskin" : "når du er logget inn som lærer"})</summary>${R.fasit(st, api.tall)}</details>` : ""}`;
      inni.querySelectorAll("[data-g]").forEach((b) => { b.onclick = () => tegn(l.find((p) => p.id === b.dataset.g)); }); const neste = inni.querySelector("[data-neste]"); if (neste) neste.onclick = () => { st.hint[q.id] = n + 1; lagre(); vis(); tegn(q); lyd("papir"); };
    };
    api.ark(""); tegn(l.length === 1 ? l[0] : null); $("ark").querySelector("button").focus();
  }

  // ---------- Start og slutt ----------
  let klokka = null, naerTid = 0, sist3D = 0, tregt = 0, bildeId = 0, forrige = 0; const klare = {}, igang = () => { const s = les(); return !!s && !s.f.ferdig && (s.sek > 20 || Object.keys(s.f).length > 0); };
  // Rom som er løst i denne nettleseren, eller åpnet med kode
  const FERDIG = "fl-laas-ferdig", loeste = () => { try { return JSON.parse(localStorage.getItem(FERDIG)) || {}; } catch { return {}; } }, merkLoest = (id) => { try { localStorage.setItem(FERDIG, JSON.stringify({ ...loeste(), [id]: 1 })); } catch { /* uten lagring */ } };
  const laast = (d) => { if (!d.etter || loeste()[d.etter] || aapent) return false; try { const s = JSON.parse(localStorage.getItem("fl-laas-" + d.etter)); return !(s && s.f && s.f.ferdig); } catch { return true; } };
  function loekke(t) { if (!apen) return; const dt = Math.min(.05, (t - forrige) / 1000 || 0); forrige = t; if (T3) { const ekte = Math.min(.25, (t - sist3D) / 1000 || 0); if (T3.tegn(ekte, !!naer && performance.now() - naerTid > 450) && ekte > .08) { if (++tregt === 25) api.si("Går det tregt? Velg «Vis som bilde» øverst. Gåtene er de samme."); } } sist3D = t; if (R.tegn) R.tegn(api, t / 1000, dt); if (naer && naer.tegn) naer.tegn(t / 1000, dt); bildeId = requestAnimationFrame(loekke); }
  function aapne(d, fortsett) {
    R = d; st = (fortsett && les()) || nyRunde(); apen = true; ferdig = false; naer = naerId = pekt = null; vegg = 0; T3 = null; bygg(); rot.hidden = false; document.documentElement.classList.add("ll-apen"); $("egne").value = st.notat; if (lydPaa) { $("lyd").setAttribute("aria-pressed", "true"); $("lyd").textContent = "Lyd på"; } lagre(); vis(); stoerrelse(); forrige = performance.now(); bildeId = requestAnimationFrame(loekke);
    for (const n of Object.keys(data())) if (data()[n].str && !klare[bilde(n)]) (klare[bilde(n)] = new Image()).src = bilde(n);   // så nærbildene er klare når de åpnes
    clearInterval(klokka); klokka = setInterval(() => { if (apen && !ferdig && !document.hidden) { st.sek++; if (st.sek % 5 === 0) lagre(); } }, 1000); api.si(fortsett && st.sek ? "Velkommen tilbake. Notatboka viser det dere har funnet." : R.start); $("felter").querySelector("button").focus({ preventScroll: true }); $("visning").hidden = vil3D || !R.tre || !kan3D(); if (!vil3D) $("visning").textContent = "Vis i 3D"; start3D();
  }
  function lukk() { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); lagre(); if (naer) lukkNaer(true); apen = false; clearInterval(klokka); cancelAnimationFrame(bildeId); if (T3) T3.stopp(); T3 = null; rot.hidden = true; rot.innerHTML = ""; document.documentElement.classList.remove("ll-apen"); forside(); const k = boks(R).querySelector("[data-start]"); k.focus({ preventScroll: true }); }
  api.slutt = () => {
    ferdig = true; st.f.ferdig = 1; merkLoest(R.id); if (st.naar.ferdig === undefined) st.naar.ferdig = st.sek; lagre(); lyd("seier"); const n = stjerner(), h = Object.values(st.hint).reduce((a, b) => a + b, 0), f = Object.values(st.feil).reduce((a, b) => a + b, 0);
    api.ark(`<h2>Dere kom ut!</h2><p class="ll-stjerner" aria-label="${n} av 3 stjerner">${stjernetekst(n)}</p><div class="ll-to"><div>${R.slutt(st, api.tall)}</div><div><h3>Slik gikk det</h3><table><tbody>${R.logg.filter(([k]) => st.naar[k] !== undefined).map(([k, t]) => `<tr><td>${t}</td><td>${klokke(st.naar[k])}</td></tr>`).join("")}<tr><td>Hint</td><td>${h}</td></tr><tr><td>Feil forsøk</td><td>${f}</td></tr><tr><td>Undersøkt</td><td>${R.felt.filter((q) => sett_(q.id)).length} av ${R.felt.length} ting</td></tr>${(R.regnskap ? R.regnskap(st) : []).map(([t, v]) => `<tr><td>${t}</td><td>${v}</td></tr>`).join("")}</tbody></table></div></div>${R.neste ? `<p><button type="button" class="ll-kn stor" data-neste-rom>${ROM.find((d) => d.id === R.neste).inn}</button></p>` : ""}`, null, "bred"); const k = $("ark").querySelector("[data-neste-rom]"); if (k) k.onclick = () => { const d = ROM.find((q) => q.id === R.neste); $("ark").close(); lukk(); start(d); };
  };
  // Forsiden: en boks for hvert rom, med startknapp, og en lås hvis rommet før ikke er løst
  const boks = (d) => document.querySelector(`[data-rom="${d.id}"]`), start = (d) => { const f = R; R = d; const i = igang(); if (i && !confirm("Vil dere starte på nytt? Da slettes det dere har funnet, og dere får nye tall.")) { R = f; return; } aapne(d, false); };
  function forside() { const f = R; for (const d of ROM) { R = d; const e = boks(d), l = laast(d), g = igang(), laas = e.querySelector("[data-laas]"); e.querySelector("[data-fortsett]").hidden = l || !g; e.querySelector("[data-start]").hidden = l; e.querySelector("[data-start]").textContent = g ? "Start på nytt" : d.inn; if (laas) laas.hidden = !l; } R = f; }

  // ?aapne=alt åpner alle rommene og viser fasiten for den som er logget inn på lærersiden. Nøkkelen er den samme som i Siste dråpe (draape-nokkel.js), og sjekkes på serveren
  (async () => {
    if (lokalt || new URLSearchParams(location.search).get("aapne") !== "alt") return; const p = document.createElement("p"), skript = (f) => new Promise((ja, nei) => { const s = document.createElement("script"); s.src = mappe + "js/" + f; s.onload = ja; s.onerror = () => nei(new Error("Får ikke kontakt med serveren.")); document.head.append(s); }); p.setAttribute("role", "status"); p.className = "ll-laerer"; document.querySelector("[data-rom]").before(p); p.textContent = "Åpner rommene …";
    try { await skript("jk-api.js"); await skript("spill/draape-nokkel.js"); const N = window.DRAAPE_NOKKEL; aapent = !!N.nokkel && (await N.rpc("fl_draape_inn", { p_nokkel: N.nokkel })) === true; p.textContent = aapent ? "Du er logget inn som lærer. Alle rommene er åpne, og fasiten står i hintvinduet." : "Denne lenken er bare for læreren. Logg inn på lærersiden først."; } catch (e) { p.textContent = window.DRAAPE_NOKKEL ? DRAAPE_NOKKEL.feiltekst(e) : e.message; } forside();
  })();

  document.addEventListener("keydown", (e) => {
    if (!apen || $("ark").open || e.metaKey || e.ctrlKey || e.altKey) return; const skriver = /^(TEXTAREA|INPUT)$/.test(e.target.tagName) && e.target.type !== "range"; if (skriver && e.key !== "Escape") return;
    if (e.key === "Escape") { if (skriver) e.target.blur(); else if (naer) { e.preventDefault(); lukkNaer(); } } else if (e.key === "h" || e.key === "H") hint(); else if (e.key === "n" || e.key === "N") $("bokknapp").click(); else if (R.verktoy && !e.repeat && R.verktoy(st).some((g) => g.valg.some((v) => { if (!v[3] || v[3].toLowerCase() !== e.key.toLowerCase()) return false; lyd("klikk"); R.brukVerktoy(api, v[0]); return true; }))) e.preventDefault(); else if (naer && naer.tast) naer.tast(e); else if (T3 && !naer && T3.tast(e, true)) e.preventDefault();
  });
  document.addEventListener("keyup", (e) => { if (T3) T3.tast(e, false); }); addEventListener("blur", () => { if (T3) T3.slipp(); });
  addEventListener("resize", stoerrelse);
  return {
    rom(d) {
      ROM.push(d); const e = boks(d), f = e.querySelector("[data-laas]"); forside(); e.querySelector("[data-start]").addEventListener("click", () => start(d)); e.querySelector("[data-fortsett]").addEventListener("click", () => aapne(d, true));
      if (f) f.addEventListener("submit", (q) => { q.preventDefault(); const i = f.querySelector("input"), m = f.querySelector("[role=status]"); if (i.value.replace(/\D/g, "") === d.kode) { merkLoest(d.etter); forside(); e.querySelector("[data-start]").focus(); } else m.textContent = i.value.trim() ? "Det stemmer ikke. Årstallene står på den siste siden når dere er ute av rommet før." : "Skriv de to årstallene etter hverandre."; });
    },
    api, naerbilde: () => naer, tre: () => T3, get r3d() { return R.tre.steder; }, felt: () => R.felt, stoerrelse,
  };
})();
