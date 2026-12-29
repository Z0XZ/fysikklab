// Siste dråpe: brettbyggeren. Eleven drar i bakken, skipet, landingsplassen og krystallene, prøver brettet og deler det med en lenke.
// Formatet, grensene og lenken er i draape-egne.js. Alt lagres i fl-draape-egne i nettleseren, for seg selv: egne brett gir ikke stjerner eller krystaller i resten av spillet.
(function () {
  "use strict";
  const E = window.DRAAPE_EGNE, D = window.DRAAPE, LAGER = "fl-draape-egne", MAKS_MINE = 12, MAKS_HENTET = 20;
  // o: { T, el, modus(), sett(modus), velg(bane), meny() }
  function lag(o) {
    const { $, komma, hent, lagre } = Sim, { T } = o, G = T.tegner, lag_ = hent(LAGER, null) || {}, ok = (e) => e && typeof e.id === "string" && e.brett;
    // mine: { id, brett, beste: { t, brukt, spor }, tatt: [bool × 3] }. hentet: { id, brett, krav, beste (byggerens tur), min: { st, t, brukt, kry, spor } }
    const L = { mine: (Array.isArray(lag_.mine) ? lag_.mine : []).filter(ok), hentet: (Array.isArray(lag_.hentet) ? lag_.hentet : []).filter(ok) }; for (const e of [...L.mine, ...L.hentet]) e.brett = E.rett(e.brett);
    const lagreL = () => lagre(LAGER, L), finn = (id) => L.mine.find((e) => e.id === id) || L.hentet.find((e) => e.id === id), erMin = (e) => L.mine.includes(e), sumT = (f) => f.t + f.brukt;
    let valgt = null, vist = null, s = null, drar = null, over = null, angre = [], slett = false;
    const bane = (e) => E.bane(e.brett, e.krav || (e.beste && E.kravFra(e.beste)), e.id);
    const vis = (lett) => { vist = bane(valgt); s = D.ny(vist); T.settBane(vist, lett); };

    // ---------- Endringer. Endres noe annet enn navnet og fargene, må brettet klares på nytt. ----------
    const minne = () => JSON.stringify({ brett: valgt.brett, beste: valgt.beste, tatt: valgt.tatt });
    function husk() { angre.push(minne()); if (angre.length > 40) angre.shift(); }
    function endre(f, lett) { const for_ = E.kjerne(valgt.brett), b = JSON.parse(JSON.stringify(valgt.brett)); f(b); valgt.brett = E.rett(b); if (E.kjerne(valgt.brett) !== for_) { delete valgt.beste; valgt.tatt = [false, false, false]; } vis(lett); if (!lett) { lagreL(); panel(); } }
    function angreEn() { const x = angre.pop(); if (!x || !valgt || !erMin(valgt)) return; delete valgt.beste; Object.assign(valgt, JSON.parse(x)); vis(); lagreL(); panel(); }
    function nyttBrett(brett) { if (L.mine.length >= MAKS_MINE) return; const e = { id: "egen-" + Date.now().toString(36), brett, tatt: [false, false, false] }; L.mine.push(e); lagreL(); velgBrett(e); }
    function velgBrett(e) { valgt = e; angre = []; slett = false; vis(); panel(); }

    // ---------- Panelet ----------
    const knapp = (id, tekst, lys, av) => `<button type="button" class="rs-knapp${lys ? " lys" : ""}" data-b="${id}"${av ? " disabled" : ""}>${tekst}</button>`;
    const skyver = (id, navn, v, a, b, steg, enhet, n = 0) => `<label class="rs-skyver"><span>${navn}</span><b>${komma(v, n)} ${enhet}</b><input type="range" data-s="${id}" data-n="${n}" data-e="${enhet}" min="${a}" max="${b}" step="${steg}" value="${v}"></label>`;
    const brikke = (e) => `<button type="button" data-id="${e.id}" aria-pressed="${e === valgt}">${E.navn(e.brett)}${erMin(e) ? (e.beste && !E.mangler(e) ? " <b>✓</b>" : "") : e.min ? ` <b class="rs-st">${"★".repeat(e.min.st.filter(Boolean).length)}</b>` : ""}</button>`;
    const kravTekst = (k) => `høyst ${komma(k.drivstoff, 1)} s med gass og høyst ${komma(k.tid, 1)} s i alt`;
    function panel() {
      const e = valgt, b = e.brett, min = erMin(e), m = min ? E.mangler(e) : "", fokus = document.activeElement?.dataset?.b;
      let ut = `<div class="rs-rad rs-hode"><h2 id="rs-bygg-tittel" tabindex="-1">Brettbyggeren</h2><button type="button" class="rs-lenke" data-b="ut">Til kartet</button></div>
        <h3>Mine brett</h3><div class="rs-valg">${L.mine.map(brikke).join("")}<button type="button" data-b="nytt"${L.mine.length >= MAKS_MINE ? " disabled" : ""}>+ Nytt brett</button></div>${L.hentet.length ? `<h3>Brett fra andre</h3><div class="rs-valg">${L.hentet.map(brikke).join("")}</div>` : ""}<hr>`;
      if (min) ut += `<div class="rs-rad rs-hode"><h3 class="rs-bygg-navn">${E.navn(b)}</h3><button type="button" class="rs-lenke" data-b="navn">Bytt navn</button><button type="button" class="rs-lenke" data-b="angre"${angre.length ? "" : " disabled"}>Angre</button></div>
        <p class="rs-dempet">Dra i bakken for å forme den. Skipet, plassen med gule lys og krystallene kan også dras.</p>
        ${skyver("g", "Tyngdeakselerasjon", b.g, 0.8, 4, 0.1, "m/s²", 1)}${skyver("tank", "Drivstoff i tanken", b.tank, 5, 60, 1, "s")}
        <label class="rs-auto"><input type="checkbox" data-s="staar"${b.staar ? " checked" : ""}> Skipet starter på bakken</label>
        ${b.staar ? "" : skyver("vx", "Startfart mot høyre", b.v[0], -40, 40, 1, "m/s") + skyver("vy", "Startfart oppover", b.v[1], -40, 20, 1, "m/s")}
        <div class="rs-valg" role="group" aria-label="Farger">${E.FARGER.map(([n], i) => `<button type="button" data-farge="${i}" aria-pressed="${i === b.farge}">${n}</button>`).join("")}</div>
        <div class="rs-rad">${knapp("fly", "Prøv brettet")}${m ? "" : knapp("del", "Kopier lenken", true)}</div>
        <p id="rs-bygg-svar" class="rs-dempet" aria-live="polite">${m ? `Før du kan dele brettet, må du klare det selv. Du mangler ${m}. Krystallene kan tas i flere turer.` : `Brettet kan deles! Stjernene krever ${kravTekst(E.kravFra(e.beste))}. Flyr du bedre, blir kravene strengere.`}</p>`;
      else ut += `<h3 class="rs-bygg-navn">${E.navn(b)}</h3><p>${vist.intro}</p><p class="rs-dempet">Stjernene krever ${kravTekst(e.krav)}. ${e.min ? `Ditt beste er ${komma(e.min.brukt, 1)} s med gass og ${komma(e.min.t, 1)} s i alt.` : "Du flyr mot spøkelset til den som laget brettet."}</p>
        <div class="rs-rad">${knapp("fly", "Fly brettet")}${knapp("kopi", "Lag din egen versjon", true, L.mine.length >= MAKS_MINE)}</div><p id="rs-bygg-svar" class="rs-dempet" aria-live="polite"></p>`;
      ut += `<button type="button" class="rs-lenke" data-b="slett">${slett ? "Trykk en gang til for å slette" : "Slett brettet"}</button><p class="rs-dempet">Brettene ligger bare i denne nettleseren. Lenken inneholder hele brettet, så ta vare på den hvis du skal bytte maskin.</p>`;
      $("rs-bygg").innerHTML = ut; if (fokus) $("rs-bygg").querySelector(`[data-b="${fokus}"]`)?.focus({ preventScroll: true });
    }
    function apne(id) { const e = finn(id) || (valgt && finn(valgt.id)) || L.mine[0] || L.hentet[0]; o.sett("bygg"); if (e) velgBrett(e); else nyttBrett(E.nytt()); $("rs-bygg").scrollTop = 0; $("rs-bygg-tittel").focus({ preventScroll: true }); }
    function del() {
      const l = `${location.origin}${location.pathname.replace(/\.html$/, "")}?brett=${E.lenke(valgt)}`, svar = $("rs-bygg-svar"), vis_ = (t) => { svar.innerHTML = `${t}<textarea rows="3" readonly aria-label="Lenken til brettet"></textarea>`; const f = svar.querySelector("textarea"); f.value = l; return f; };
      const f = vis_("Lenken er kopiert. Lim den inn i en melding til noen i klassen."); (navigator.clipboard?.writeText(l) || Promise.reject()).catch(() => { svar.firstChild.textContent = "Merk lenken og trykk Ctrl + C for å kopiere den."; f.select(); });
    }
    const GJOR = { ut: () => o.meny(), nytt: () => nyttBrett(E.nytt()), angre: angreEn, fly: () => o.velg(bane(valgt)), del, kopi: () => nyttBrett(E.rett(valgt.brett)),
      navn() { husk(); const n = E.nytt(); endre((b) => { b.navn = n.navn; }); },
      slett() { if (!slett) { slett = true; panel(); return; } for (const k of ["mine", "hentet"]) L[k] = L[k].filter((e) => e !== valgt); lagreL(); const e = L.mine[0] || L.hentet[0]; if (e) velgBrett(e); else nyttBrett(E.nytt()); } };
    $("rs-bygg").addEventListener("click", (h) => {
      const b = h.target.closest("button"); if (!b) return; if (b.dataset.b !== "slett") slett = false;
      if (b.dataset.b) GJOR[b.dataset.b](); else if (b.dataset.id) { const id = b.dataset.id; velgBrett(finn(id)); $("rs-bygg").querySelector(`[data-id="${id}"]`).focus({ preventScroll: true }); } else if (b.dataset.farge) { husk(); endre((x) => { x.farge = +b.dataset.farge; }); $("rs-bygg").querySelector(`[data-farge="${b.dataset.farge}"]`).focus({ preventScroll: true }); }
    });
    // Skyverne: verdien følger med mens eleven drar, og brettet tegnes på nytt når hen slipper
    const settVerdi = { g: (b, v) => { b.g = v; }, tank: (b, v) => { b.tank = v; }, vx: (b, v) => { b.v[0] = v; }, vy: (b, v) => { b.v[1] = v; }, staar: (b, v) => { b.staar = v; if (!v) b.start[1] += 45; } };
    let iSkyver = false;
    $("rs-bygg").addEventListener("input", (h) => { const f = h.target, k = f.dataset.s; if (!k || f.type !== "range") return; if (!iSkyver) { husk(); iSkyver = true; } f.parentElement.querySelector("b").textContent = `${komma(+f.value, +f.dataset.n)} ${f.dataset.e}`; if (k === "vx" || k === "vy") { valgt.brett.v[k === "vx" ? 0 : 1] = +f.value; s.vx = valgt.brett.v[0]; s.vy = valgt.brett.v[1]; } });
    $("rs-bygg").addEventListener("change", (h) => { const f = h.target, k = f.dataset.s; if (!k) return; if (!iSkyver) husk(); iSkyver = false; if (k === "vx" || k === "vy") { delete valgt.beste; valgt.tatt = [false, false, false]; } endre((b) => settVerdi[k](b, f.type === "checkbox" ? f.checked : +f.value)); $("rs-bygg").querySelector(`[data-s="${k}"]`)?.focus({ preventScroll: true }); });

    // ---------- Å dra i bildet ----------
    const h0 = () => valgt.brett.h[valgt.brett.mal / E.STEG];
    function kamera() { const b = T.b - T.forskyv, h = Math.max(182, (E.BREDDE + 20) / (b / T.h)); T.kam = { x: E.BREDDE / 2, y: 74 + (h - 182) * 0.25 - h0(), h }; }
    const haandtak = () => { const b = valgt.brett; return [["start", b.start[0], b.start[1] + 4, 8], ["mal", b.mal, b.h[b.mal / E.STEG] - 1, 9], ...b.kry.map(([x, y], i) => [`k${i}`, x, y, 6])]; };
    const punkt = (e) => { const r = o.el.getBoundingClientRect(), [x, y] = T.tilBane(e.clientX - r.left, e.clientY - r.top); return [x, y + h0()]; };
    const treff = ([x, y]) => haandtak().map(([id, a, c, r]) => [id, Math.hypot(x - a, y - c) / r]).filter((q) => q[1] < 1).sort((a, b) => a[1] - b[1])[0]?.[0] || (x > -6 && x < E.BREDDE + 6 && Math.abs(y - E.hoyde(valgt.brett, x)) < 26 || (x > 0 && x < E.BREDDE && y < E.hoyde(valgt.brett, x)) ? "bakke" : null);
    const aktiv = () => o.modus() === "bygg" && valgt && erMin(valgt);
    function flytt(p) {
      const [x, y] = p, { hva, sist, dx, dy } = drar;
      if (hva === "bakke") { const n = Math.max(1, Math.ceil(Math.abs(x - sist[0]) / 4)); endre((b) => { for (let i = 1; i <= n; i++) E.form(b, sist[0] + ((x - sist[0]) * i) / n, sist[1] + ((y - sist[1]) * i) / n); }, true); drar.sist = p; return; }
      endre((b) => { if (hva === "start") { b.start = [x - dx, y - dy]; } else if (hva === "mal") b.mal = x - dx; else b.kry[+hva[1]] = [x - dx, y - dy]; }, true);
    }
    o.el.addEventListener("pointerdown", (e) => {
      if (!aktiv()) return; const p = punkt(e), hva = treff(p); if (!hva) return; e.preventDefault(); const h = haandtak().find((q) => q[0] === hva), b = valgt.brett, y = hva === "start" ? b.start[1] : h?.[2];
      husk(); drar = { hva, sist: p, dx: h ? p[0] - h[1] : 0, dy: h ? p[1] - y : 0, for_: minne() }; o.el.setPointerCapture(e.pointerId); if (hva === "bakke") flytt(p);
    });
    o.el.addEventListener("pointermove", (e) => { if (!aktiv()) { if (over) { over = null; o.el.style.cursor = ""; } return; } if (drar) flytt(punkt(e)); else { over = treff(punkt(e)); o.el.style.cursor = !over ? "" : over === "bakke" ? "ns-resize" : "grab"; } });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) o.el.addEventListener(n, () => { if (!drar) return; if (minne() === drar.for_) angre.pop(); drar = null; vis(); lagreL(); panel(); });
    document.addEventListener("keydown", (e) => { if (aktiv() && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey && e.target.type !== "text") { e.preventDefault(); angreEn(); } });

    function bilde(rolig) {
      if (!valgt) return; kamera(); T.tegn({ s, rolig }); if (!erMin(valgt)) return; const { c, skjerm } = G, b = valgt.brett, h = h0(); skjerm(); c.lineWidth = 2; c.textAlign = "center"; c.textBaseline = "alphabetic";
      const skala = T.X(1) - T.X(0), tekst = (t, x, y) => { c.font = `700 ${Math.max(12, Math.min(17, T.h / 54))}px system-ui, sans-serif`; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgb(5 8 22 / .85)"; c.strokeText(t, x, y); c.fillStyle = "#e8f4ff"; c.fillText(t, x, y); };
      for (const [id, x, y, r] of haandtak()) { const a = drar?.hva === id || (!drar && over === id); c.strokeStyle = a ? "#ffd166" : "rgb(127 231 255 / .55)"; c.lineWidth = a ? 3 : 1.6; c.setLineDash(a ? [] : [5, 5]); c.beginPath(); c.arc(T.X(x), T.Y(y - h), r * skala, 0, 7); c.stroke(); c.setLineDash([]); }
      tekst("Start", T.X(b.start[0]), T.Y(b.start[1] - h + 14)); tekst("Landing", T.X(b.mal), T.Y(5));
      const [vx, vy] = b.v, v = Math.hypot(vx, vy); if (v > 0.5) { const x = T.X(b.start[0]), y = T.Y(b.start[1] - h + 4), L_ = (8 + v * 0.9) * skala, ux = vx / v, uy = -vy / v, ex = x + ux * L_, ey = y + uy * L_; c.strokeStyle = c.fillStyle = "#7dffb2"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(ex - 8 * ux, ey - 8 * uy); c.stroke(); c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 13 * ux - 7 * uy, ey - 13 * uy + 7 * ux); c.lineTo(ex - 13 * ux + 7 * uy, ey - 13 * uy - 7 * ux); c.fill(); tekst("v", ex + 14 * ux, ey + 14 * uy + 5); }
    }

    // ---------- Flygingen ----------
    // Spøkelset: ens eget beste, eller den som laget brettet hvis den turen var raskere
    function spokelse(id) { const e = finn(id); if (!e) return null; const f = erMin(e) ? e.beste : e.min && e.min.t <= e.beste.t ? e.min : e.beste; return f?.spor && { spor: f.spor, navn: erMin(e) || f === e.min ? "Ditt beste" : "Byggeren" }; }
    const stjerner = (n) => `<div class="rs-stjerner" role="img" aria-label="${n.filter(Boolean).length} av 3 stjerner">${n.map((x, i) => `<span class="${x ? "paa" : ""}" style="animation-delay:${0.15 + 0.22 * i}s">★</span>`).join("")}</div>`;
    function resultat(ba, s, spor) {
      const e = finn(ba.id), st = D.stjerner(ba, s), kry = s.krystaller.filter(Boolean).length, tur = { t: s.t, brukt: s.brukt, spor }, rad = (n, v, k) => `<span>${n}</span><b>${v}</b><span>${k}</span>`, ja = (x) => (x ? "✓" : "–"); if (!e) return "<h2>Landet!</h2>";
      if (erMin(e)) {
        const forst = !e.beste, bedre = forst || sumT(tur) < sumT(e.beste); if (bedre) e.beste = tur; e.tatt = s.krystaller.map((x, i) => x || !!e.tatt?.[i]); lagreL(); const m = E.mangler(e), k = E.kravFra(e.beste); ba.krav = k;
        return `<h2>${forst ? "Brettet kan klares!" : bedre ? "Ny rekord!" : "Landet!"}</h2><div class="rs-krav">${rad("Drivstoff", `${komma(s.brukt, 1)} s`, `kravet er ${komma(k.drivstoff, 1)} s`)}${rad("Tid", `${komma(s.t, 1)} s`, `kravet er ${komma(k.tid, 1)} s`)}${rad("Krystaller", `${kry} av 3`, e.tatt.every(Boolean) ? "✓ alle er tatt" : `${e.tatt.filter(Boolean).length} er tatt til sammen`)}</div>`
          + `<p>${m ? `Du mangler ${m} før brettet kan deles.` : "Brettet kan deles. Du finner lenken i brettbyggeren."}</p>${bedre ? "<p>Kravene til stjernene er satt litt over denne turen.</p>" : ""}<button type="button" class="rs-knapp${m ? " lys" : ""}" id="rs-til-bygg">Til brettbyggeren</button>`;
      }
      const g = e.min, n = st.filter(Boolean).length, gn = g ? g.st.filter(Boolean).length : -1, ny = n > gn || (n === gn && s.t < g.t); if (ny) e.min = { ...tur, st, kry: Math.max(kry, g?.kry || 0) }; else g.kry = Math.max(kry, g.kry); lagreL();
      return `${stjerner(st)}<h2>${s.t < e.beste.t ? "Raskere enn byggeren!" : ny && g ? "Ny rekord!" : "Landet!"}</h2><div class="rs-krav">${rad("Drivstoff", `${komma(s.brukt, 1)} s`, `${ja(st[1])} høyst ${komma(ba.krav.drivstoff, 1)} s`)}${rad("Tid", `${komma(s.t, 1)} s`, `${ja(st[2])} høyst ${komma(ba.krav.tid, 1)} s`)}${rad("Krystaller", `${kry} av 3`, kry === 3 ? "✓ alle" : `best: ${e.min.kry}`)}</div><button type="button" class="rs-knapp lys" id="rs-til-bygg">Til brettbyggeren</button>`;
    }
    // Et brett fra en lenke. Gir banen, eller null når lenken er ødelagt.
    function hentLenke(tekst) {
      const q = E.lesLenke(tekst); if (!q) return null; const id = "egen-" + q.nokkel; let e = L.hentet.find((x) => x.id === id) || L.mine.find((x) => x.beste && JSON.stringify(x.brett) === JSON.stringify(q.brett));
      if (!e) { e = { id, brett: q.brett, krav: q.krav, beste: q.beste }; L.hentet.push(e); if (L.hentet.length > MAKS_HENTET) L.hentet.shift(); lagreL(); } valgt = e; return bane(e);
    }
    return { apne, bilde, spokelse, resultat, hentLenke, L, antall: () => L.mine.length + L.hentet.length, get valgt() { return valgt; } };
  }
  window.DRAAPE_BYGG = { lag };
})();
