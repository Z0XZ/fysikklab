// Siste dråpe: brettbyggeren. Eleven drar i bakken, skipet, landingsplassen og krystallene, prøver brettet og deler det med en lenke.
// Under «Elementer» legger hen til luft, vind, felt, is, last, lys eller en kjelke, og velger hva skipet får bruke. To til fire ferdige brett kan settes sammen til en verden med én lenke.
// Formatet, grensene og lenken er i draape-egne.js. Alt lagres i fl-draape-egne i nettleseren, for seg selv: egne brett gir ikke stjerner eller krystaller i resten av spillet.
(function () {
  "use strict";
  const E = window.DRAAPE_EGNE, D = window.DRAAPE, LAGER = "fl-draape-egne", MAKS_MINE = 12, MAKS_HENTET = 20, MAKS_VERDENER = 8;
  // o: { laast(element): "" eller hva som må klares først, BR (tellingen, draape-beryktet.js), T, el, modus(), sett(modus), velg(bane), meny() }
  function lag(o) {
    const { $, komma, hent, lagre } = Sim, { T, BR } = o, G = T.tegner, lag_ = hent(LAGER, null) || {}, ok = (e) => e && typeof e.id === "string" && e.brett;
    // mine: { id, brett, beste: { t, brukt, spor }, tatt: [bool × 3] }. hentet: { id, brett, krav, beste (byggerens tur), min: { st, t, brukt, kry, spor } }
    const L = { mine: (Array.isArray(lag_.mine) ? lag_.mine : []).filter(ok), hentet: (Array.isArray(lag_.hentet) ? lag_.hentet : []).filter(ok) }; for (const e of [...L.mine, ...L.hentet]) e.brett = E.rett(e.brett);
    // Verdener. mine: { id, navn: [i, j], brett: [id-er fra mine] }. Hentede: brettene ligger i hentet med feltet verden, så de ikke ryddes bort.
    const lister = (x, kilde) => (Array.isArray(x) ? x : []).filter((v) => v && typeof v.id === "string" && E.vnavn({ navn: v.navn || [] }).indexOf("undefined") < 0 && Array.isArray(v.brett)).map((v) => ({ id: v.id, navn: v.navn, brett: v.brett.filter((id) => kilde.some((e) => e.id === id)) }));
    L.verdener = lister(lag_.verdener, L.mine); L.hentetV = lister(lag_.hentetV, L.hentet).filter((v) => v.brett.length);
    const lagreL = () => lagre(LAGER, L), finn = (id) => L.mine.find((e) => e.id === id) || L.hentet.find((e) => e.id === id), erMin = (e) => L.mine.includes(e), sumT = (f) => f.t + f.brukt;
    let verden = null, flyr = null, fane = "bakke", valgt = null, vist = null, s = null, drar = null, over = null, angre = [], slett = false;
    const nk = (e) => E.nokkel(e.brett), ryktet = (e) => (BR.beryktet(nk(e)) ? ' <b class="rs-skalle" title="Beryktet" aria-label="Beryktet">☠︎</b>' : "");
    const bane = (e) => { const b = E.bane(e.brett, e.krav || (e.beste && E.kravFra(e.beste)), e.id), k = nk(e); if (!erMin(e) && BR.beryktet(k)) b.intro += ` Brettet er beryktet: Bare ${BR.M[k].tall.klart} av ${BR.M[k].tall.provd} har klart det.`; return b; };
    const vis = (lett) => { vist = bane(valgt); s = D.ny(vist); T.settBane(vist, lett); };

    // ---------- Endringer. Endres noe annet enn navnet og fargene, må brettet klares på nytt. ----------
    const minne = () => JSON.stringify({ brett: valgt.brett, beste: valgt.beste, tatt: valgt.tatt });
    function husk() { angre.push(minne()); if (angre.length > 40) angre.shift(); }
    function endre(f, lett) { const for_ = E.kjerne(valgt.brett), b = JSON.parse(JSON.stringify(valgt.brett)); f(b); valgt.brett = E.rett(b); if (E.kjerne(valgt.brett) !== for_) { delete valgt.beste; valgt.tatt = [false, false, false]; } vis(lett); if (!lett) { lagreL(); panel(); } }
    function angreEn() { const x = angre.pop(); if (!x || !valgt || !erMin(valgt)) return; delete valgt.beste; Object.assign(valgt, JSON.parse(x)); vis(); lagreL(); panel(); }
    function nyttBrett(brett) { if (L.mine.length >= MAKS_MINE) return; const e = { id: "egen-" + Date.now().toString(36), brett, tatt: [false, false, false] }; L.mine.push(e); lagreL(); fane = "bakke"; velgBrett(e); }
    function velgBrett(e) { valgt = e; verden = null; angre = []; slett = false; vis(); panel(); }

    // ---------- Verdener ----------
    const iVerden = (v) => v.brett.map(finn), minV = (v) => L.verdener.includes(v), delbar = (e) => e.beste && !E.mangler(e), antS = (e) => (e.min ? e.min.st.filter(Boolean).length : 0);
    function velgVerden(v) { verden = v; angre = []; slett = false; valgt = finn(v.brett[0]) || valgt || L.mine[0]; vis(); panel(); }
    function nyVerden() { if (L.verdener.length >= MAKS_VERDENER) return; const v = { id: "v" + Date.now().toString(36), navn: E.nyttVnavn(), brett: [] }; if (erMin(valgt) && delbar(valgt)) v.brett.push(valgt.id); L.verdener.push(v); lagreL(); velgVerden(v); }
    const apentI = (v, i) => minV(v) || !i || !!finn(v.brett[i - 1]).min;   // brettene i en hentet verden åpnes ett for ett
    function flyI(v, i) { const e = finn(v.brett[i]); if (!e || !apentI(v, i)) return null; flyr = { v, i }; valgt = e; return bane(e); }
    const iFlyr = (id) => (flyr && flyr.v.brett[flyr.i] === id ? flyr : null);
    // Det neste brettet i verdenen eleven flyr i. Spillet spør også bare for å vite om knappen skal vises, så ingenting endres før gaaTil().
    const neste = (id) => { const q = iFlyr(id), e = q && finn(q.v.brett[q.i + 1]); return e && apentI(q.v, q.i + 1) ? bane(e) : null; };
    function gaaTil(id) { const i = flyr ? flyr.v.brett.indexOf(id) : -1; if (i >= 0) { flyr.i = i; valgt = finn(id); } }
    function verdenTekst(id) {
      const q = iFlyr(id); if (!q) return ""; const { v, i } = q, alle = iVerden(v), n = v.brett.length; if (minV(v)) return `<p>${E.vnavn(v)}: brett ${i + 1} av ${n}.</p>`;
      return alle.every((e) => e.min) ? `<p class="rs-gull">Du har klart hele ${E.vnavn(v)}! ★ ${alle.reduce((a, e) => a + antS(e), 0)} av ${3 * n}</p>` : `<p>${E.vnavn(v)}: ${alle.filter((e) => e.min).length} av ${n} brett er klart.</p>`;
    }
    function verdenPanel() {
      const v = verden, min = minV(v), alle = iVerden(v), klare = L.mine.filter((e) => delbar(e) && !v.brett.includes(e.id)), uferdig = min && alle.filter((e) => !delbar(e)), nok = alle.length >= E.MIN_V;
      let ut = `<div class="rs-rad rs-hode"><h3 class="rs-bygg-navn">${E.vnavn(v)}</h3>${min ? '<button type="button" class="rs-lenke" data-b="vnavn">Bytt navn</button>' : ""}</div><p class="rs-dempet">${min ? `En verden har ${E.MIN_V} til ${E.MAKS_V} av dine ferdige brett. Den som får lenken, flyr dem i denne rekkefølgen.` : "Brettene åpnes ett for ett. Du flyr mot spøkelset til den som laget dem."}</p>
        <ol class="rs-vliste">${alle.map((e, i) => `<li><button type="button" data-vfly="${i}"${apentI(v, i) ? "" : " disabled"}><b>${E.navn(e.brett)}${ryktet(e)}</b> <small>${min ? (delbar(e) ? "✓ klart" : `mangler ${E.mangler(e)}`) : e.min ? `<span class="rs-st">${"★".repeat(antS(e))}</span>` : apentI(v, i) ? "Fly" : "Klar brettet før først"}</small></button>${min ? `<button type="button" data-vopp="${i}" aria-label="Flytt ${E.navn(e.brett)} opp"${i ? "" : " disabled"}>↑</button><button type="button" data-vut="${i}" aria-label="Ta ut ${E.navn(e.brett)}">×</button>` : ""}</li>`).join("")}</ol>`;
      if (min) ut += `${alle.length < E.MAKS_V ? `<h3>Legg til brett</h3>${klare.length ? `<div class="rs-valg">${klare.map((e) => `<button type="button" data-vinn="${e.id}">+ ${E.navn(e.brett)}</button>`).join("")}</div>` : '<p class="rs-dempet">Du har ingen flere ferdige brett. Et brett er ferdig når du har landet og tatt alle krystallene.</p>'}` : ""}
        <div class="rs-rad">${knapp("vdel", "Kopier lenken", false, !nok || uferdig.length)}</div>`;
      return `${ut}<p id="rs-bygg-svar" class="rs-dempet" aria-live="polite">${!min ? "" : !nok ? `Legg til minst ${E.MIN_V} brett før du deler verdenen.` : uferdig.length ? "Alle brettene må være klart før verdenen kan deles." : "Verdenen kan deles!"}</p>`;
    }

    // ---------- Panelet ----------
    // Elementene: hva som skal til for å slå på, og skyverne som hører til
    const AV = [0], EL = [
      ["luft", "Luft", (b) => b.luft, (b, p) => { b.luft = p ? 1.5 : 0; if (p) { b.skjerm = true; b.kjelke = AV; } }], ["vind", "Vind", (b) => b.vind[0], (b, p) => { if (p) b.kjelke = AV; if (p && !b.luft) b.luft = 1.5; b.vind = p ? [-6, Math.min(110, Math.max(...b.h) + 20)] : AV; }],
      ["elek", "Elektrisk felt", (b) => b.felt[0] === 1, (b, p) => { b.felt = p ? [1, 80, 160, 400] : AV; }], ["mag", "Magnetfelt", (b) => b.felt[0] === 2, (b, p) => { b.felt = p ? [2, 80, 160, 50] : AV; }],
      ["is", "Is over landingen", (b) => b.is[0], (b, p) => { b.is = p ? [600, -30, 30] : AV; if (p) b.last = AV; }], ["last", "Last i tau", (b) => b.last[0], (b, p) => { b.last = p ? [400, (b.start[0] + b.mal) / 2] : AV; if (p) { b.is = AV; b.kjelke = AV; } }],
      ["lys", "Lys fra en stjerne", (b) => b.lys.length > 1, (b, p) => { b.lys = p ? [100, 160, 250] : AV; }],
      // Kjelken trenger en bakke. Er starten lav, løftes den så det går an å gli.
      ["kjelke", "Kjelke på isbakke", (b) => b.kjelke[0], (b, p) => { if (!p) { b.kjelke = AV; return; } b.last = AV; b.luft = 0; b.vind = AV; const x = b.start[0], r = Math.sign(b.mal - x) || 1, q = E.rett({ ...b, kjelke: [0.1, x + 40 * r] }), i = q.start[0] / E.STEG, j = q.kjelke[1] / E.STEG; b.h = q.h.slice(); b.h[j] = Math.max(b.h[j], 45); b.h[i] = Math.max(b.h[i], b.h[j] + 25); b.kjelke = q.kjelke; }]];
    const utstyrListe = (b) => [b.skjerm && "fallskjerm", b.felt[0] && "batteri", b.is[0] && "smeltebrenner", b.lys.length > 1 && "varmeskjold", b.kjelke[0] && "kjelke"].filter(Boolean);
    // Elementene åpnes etter hvert som eleven klarer brettene de hører til. Et element som alt er på brettet, kan endres og fjernes.
    const stengt = ([id, , paa], b) => (paa(b) ? "" : o.laast(id));
    const laaste = (b) => { const l = EL.filter((x) => stengt(x, b)); return l.length ? `<ul class="rs-laaste" aria-label="Elementer du ikke har åpnet">${l.map((x) => `<li data-laast="${x[0]}"><b><span aria-hidden="true">🔒</span> ${x[1]}</b> <small>${stengt(x, b)}</small></li>`).join("")}</ul>` : ""; };
    function elementer(b) {
      const f = b.felt, u = utstyrListe(b), tung = b.last[0] && (1000 + b.last[0]) * b.g > 0.93 * D.SKIP.F;
      return `<div class="rs-valg" role="group" aria-label="Elementer">${EL.filter((x) => !stengt(x, b)).map(([id, n, paa]) => `<button type="button" data-el="${id}" aria-pressed="${!!paa(b)}">${n}</button>`).join("")}</div>
        ${b.luft ? skyver("luft", "Tettheten til lufta", b.luft, 0.5, 3, 0.1, "kg/m³", 1) : ""}${b.vind[0] ? skyver("vind", "Vind mot høyre", b.vind[0], -20, 20, 1, "m/s") : ""}${f[0] ? (f[0] === 1 ? skyver("felt", "Elektrisk feltstyrke", f[3], 100, 800, 50, "N/C") : skyver("felt", "Magnetisk flukstetthet", f[3], 10, 100, 5, "T")) : ""}
        ${b.is[0] ? skyver("ism", "Massen til isen", b.is[0], 200, 1200, 50, "kg") + skyver("isT", "Temperaturen i isen", b.is[1], -100, -5, 5, "°C") + skyver("isd", "Dybden under isen", b.is[2], 15, 40, 1, "m") : ""}${b.last[0] ? skyver("last", "Massen til lasta", b.last[0], 100, 800, 50, "kg") : ""}${b.lys.length > 1 ? skyver("lys", "Strålingstetthet", b.lys[2], 50, 500, 10, "kW/m²") : ""}${b.kjelke[0] ? skyver("kjelke", "Friksjonstall på isen", b.kjelke[0], 0.05, 0.4, 0.01, "", 2) : ""}
        ${tung ? '<p class="rs-leses">Motoren er for svak til å løfte så mye. Velg mindre masse eller mindre tyngdeakselerasjon.</p>' : ""}${b.vind[0] || f[0] || b.last[0] || E.nyere(b) ? `<p class="rs-dempet">Dra i ${[b.vind[0] && "vindgrensa", f[0] && "kantene på feltet", b.last[0] && "lasta", b.lys.length > 1 && "kantene på lyset", b.kjelke[0] && "begge endene av isbakken"].filter(Boolean).join(" og ")} på bildet.</p>` : ""}
        ${laaste(b)}<h3>Slik skal brettet klares</h3>${b.luft ? `<label class="rs-auto"><input type="checkbox" data-s="skjerm"${b.skjerm ? " checked" : ""}> Skipet har fallskjerm</label>` : ""}<label class="rs-auto"><input type="checkbox" data-s="kun"${b.kun ? " checked" : ""}> Bare utregning: tastene er av</label>
        <p class="rs-dempet">${u.length ? `Utstyr på brettet: ${u.join(", ")}. Alle som flyr brettet, låner det.` : "Brettet trenger ikke utstyr fra hangaren."}</p>`;
    }
    const knapp = (id, tekst, lys, av) => `<button type="button" class="rs-knapp${lys ? " lys" : ""}" data-b="${id}"${av ? " disabled" : ""}>${tekst}</button>`;
    const skyver = (id, navn, v, a, b, steg, enhet, n = 0) => `<label class="rs-skyver"><span>${navn}</span><b>${komma(v, n)} ${enhet}</b><input type="range" data-s="${id}" data-n="${n}" data-e="${enhet}" min="${a}" max="${b}" step="${steg}" value="${v}"></label>`;
    const brikke = (e) => `<button type="button" data-id="${e.id}" aria-pressed="${e === valgt && !verden}">${E.navn(e.brett)}${ryktet(e)}${erMin(e) ? (e.beste && !E.mangler(e) ? " <b>✓</b>" : "") : e.min ? ` <b class="rs-st">${"★".repeat(e.min.st.filter(Boolean).length)}</b>` : ""}</button>`;
    const lose = () => L.hentet.filter((e) => !e.verden), valgV = (l, navn, mer = "") => (l.length || mer ? `<h3>${navn}</h3><div class="rs-valg">${l.map((v) => `<button type="button" data-verden="${v.id}" aria-pressed="${v === verden}">${E.vnavn(v)}</button>`).join("")}${mer}</div>` : "");
    const kravTekst = (k) => `høyst ${komma(k.drivstoff, 1)} s med gass og høyst ${komma(k.tid, 1)} s i alt`;
    const telling = (e, mitt) => { const t = BR.tekst(nk(e), mitt); return t ? `<p class="rs-telling">${t}</p>` : ""; };
    const antEl = (b) => EL.filter(([, , paa]) => paa(b)).length;
    let lenkefelt = null, iSkyver = false;
    function panel() {
      lenkefelt = null;
      const e = valgt, b = e.brett, min = erMin(e), m = min ? E.mangler(e) : "", fokus = document.activeElement?.dataset?.b;
      let ut = `<div class="rs-rad rs-hode"><h2 id="rs-bygg-tittel" tabindex="-1">Brettbyggeren</h2><button type="button" class="rs-lenke" data-b="ut">Til kartet</button></div>
        ${BR.nytt ? `<p class="rs-gull" id="rs-belonning">${BR.nytt}</p>` : ""}<h3>Mine brett</h3><div class="rs-valg">${L.mine.map(brikke).join("")}<button type="button" data-b="nytt"${L.mine.length >= MAKS_MINE ? " disabled" : ""}>+ Nytt brett</button></div>${lose().length ? `<h3>Brett fra andre</h3><div class="rs-valg">${lose().map(brikke).join("")}</div>` : ""}${valgV(L.hentetV, "Verdener fra andre")}${L.verdener.length || L.mine.some(delbar) ? valgV(L.verdener, "Mine verdener", `<button type="button" data-b="nyv"${L.verdener.length >= MAKS_VERDENER ? " disabled" : ""}>+ Ny verden</button>`) : ""}<hr>`;
      if (verden) ut += verdenPanel(); else if (min) ut += `<div class="rs-rad rs-hode"><h3 class="rs-bygg-navn">${E.navn(b)}</h3><button type="button" class="rs-lenke" data-b="navn">Bytt navn</button><button type="button" class="rs-lenke" data-b="angre"${angre.length ? "" : " disabled"}>Angre</button></div>
        <div class="rs-faner" role="group" aria-label="Verktøy">${[["bakke", "Bakken"], ["el", `Elementer${antEl(b) ? ` (${antEl(b)})` : ""}`]].map(([id, n]) => `<button type="button" data-fane="${id}" aria-pressed="${fane === id}">${n}</button>`).join("")}</div>
        ${fane === "el" ? elementer(b) : `<p class="rs-dempet">Dra i bakken for å forme den. Skipet, plassen med gule lys og krystallene kan også dras.</p>
        ${skyver("g", "Tyngdeakselerasjon", b.g, 0.8, 4, 0.1, "m/s²", 1)}${skyver("tank", "Drivstoff i tanken", b.tank, 5, 60, 1, "s")}
        ${b.kjelke[0] ? "" : `<label class="rs-auto"><input type="checkbox" data-s="staar"${b.staar ? " checked" : ""}> Skipet starter på bakken</label>`}
        ${b.staar ? "" : skyver("vx", "Startfart mot høyre", b.v[0], -40, 40, 1, "m/s") + skyver("vy", "Startfart oppover", b.v[1], -40, 20, 1, "m/s")}
        <label class="rs-farger">Farger <select data-s="farge">${E.FARGER.map(([n], i) => `<option value="${i}"${i === b.farge ? " selected" : ""}>${n}</option>`).join("")}</select></label>`}
        <div class="rs-rad">${knapp("fly", "Prøv brettet")}${m ? "" : knapp("del", "Kopier lenken", true)}</div>
        <p id="rs-bygg-svar" class="rs-dempet" aria-live="polite">${m ? `Før du kan dele brettet, må du klare det selv. Du mangler ${m}. Krystallene kan tas i flere turer.` : `Brettet kan deles! Stjernene krever ${kravTekst(E.kravFra(e.beste))}. Flyr du bedre, blir kravene strengere.`}</p>${telling(e, true)}`;
      else ut += `<h3 class="rs-bygg-navn">${E.navn(b)}</h3><p>${vist.intro}</p><p class="rs-dempet">Stjernene krever ${kravTekst(e.krav)}. ${e.min ? `Ditt beste er ${komma(e.min.brukt, 1)} s med gass og ${komma(e.min.t, 1)} s i alt.` : "Du flyr mot spøkelset til den som laget brettet."}</p>${telling(e, false)}
        <div class="rs-rad">${knapp("fly", "Fly brettet")}${knapp("kopi", "Lag din egen versjon", true, L.mine.length >= MAKS_MINE)}</div><p id="rs-bygg-svar" class="rs-dempet" aria-live="polite"></p>`;
      ut += `<button type="button" class="rs-lenke" data-b="slett">${slett ? "Trykk en gang til for å slette" : verden ? "Slett verdenen" : "Slett brettet"}</button><p class="rs-dempet">Alt ligger bare i denne nettleseren. Lenken inneholder hele brettet eller verdenen, så ta vare på den hvis du skal bytte maskin.</p>`;
      $("rs-bygg").innerHTML = ut; if (fokus) $("rs-bygg").querySelector(`[data-b="${fokus}"]`)?.focus({ preventScroll: true });
    }
    function apne(id) { const q = iFlyr(id); if (q && [...L.verdener, ...L.hentetV].includes(q.v)) { apneVerden(q.v); return; } const e = finn(id) || (valgt && finn(valgt.id)) || L.mine[0] || L.hentet[0]; o.sett("bygg"); if (e) velgBrett(e); else nyttBrett(E.nytt()); $("rs-bygg").scrollTop = 0; $("rs-bygg-tittel").focus({ preventScroll: true }); hentTall(); }
    function apneVerden(v) { o.sett("bygg"); velgVerden(v); hentTall(); $("rs-bygg").scrollTop = 0; $("rs-bygg-tittel").focus({ preventScroll: true }); }
    // Tallene fra serveren tegner panelet på nytt. Feltet med lenken må stå, så eleven rekker å kopiere den.
    function oppdatert() {
      if (drar || iSkyver || !valgt) return; const l = lenkefelt, d = document.activeElement?.closest?.("#rs-bygg") && document.activeElement.dataset, f = d && Object.keys(d).map((k) => `[data-${k}="${d[k]}"]`).join(""); panel();
      if (l) { lenkefelt = l; $("rs-bygg-svar").replaceChildren(...l); } if (f) $("rs-bygg").querySelector(f)?.focus({ preventScroll: true });
    }
    function hentTall() { BR.oppdater([...L.mine.filter(delbar), ...L.hentet].map(nk)); }
    function del(sporr = `brett=${E.lenke(valgt)}`, hva = "brettet") {
      const l = `${location.origin}${location.pathname.replace(/\.html$/, "")}?${sporr}`, svar = $("rs-bygg-svar"), vis_ = (t) => { svar.innerHTML = `${t}<textarea rows="3" readonly aria-label="Lenken til ${hva}"></textarea>`; const f = svar.querySelector("textarea"); f.value = l; return f; };
      const f = vis_("Lenken er kopiert. Lim den inn i en melding til noen i klassen."); (navigator.clipboard?.writeText(l) || Promise.reject()).catch(() => { svar.firstChild.textContent = "Merk lenken og trykk Ctrl + C for å kopiere den."; f.select(); }); lenkefelt = [...svar.childNodes];
    }
    const GJOR = { ut: () => { BR.sett(); o.meny(); }, nytt: () => nyttBrett(E.nytt()), angre: angreEn, fly: () => { BR.sett(); flyr = null; o.velg(bane(valgt)); }, del: () => { del(); BR.del([nk(valgt)]); }, nyv: nyVerden, vnavn() { verden.navn = E.nyttVnavn(); lagreL(); panel(); }, vdel: () => { del(`verden=${E.vlenke(verden, iVerden(verden))}`, "verdenen"); BR.del(iVerden(verden).map(nk)); }, kopi: () => nyttBrett(E.rett(valgt.brett)),
      navn() { husk(); const n = E.nytt(); endre((b) => { b.navn = n.navn; }); },
      slett() { if (!slett) { slett = true; panel(); return; } if (verden) { const v = verden; for (const k of ["verdener", "hentetV"]) L[k] = L[k].filter((x) => x !== v); if (!L.verdener.includes(v)) L.hentet = L.hentet.filter((e) => e.verden !== v.id); } else for (const k of ["mine", "hentet"]) L[k] = L[k].filter((e) => e !== valgt); if (!verden) for (const v of L.verdener) v.brett = v.brett.filter((id) => id !== valgt.id); lagreL(); const e = L.mine[0] || lose()[0]; if (e) velgBrett(e); else nyttBrett(E.nytt()); } };
    const GJORV = { vfly(i) { const b = flyI(verden, +i); if (b) o.velg(b); }, vopp(i) { const l = verden.brett; l.splice(i - 1, 0, ...l.splice(i, 1)); }, vut(i) { verden.brett.splice(i, 1); }, vinn(id) { if (verden.brett.length < E.MAKS_V) verden.brett.push(id); } };
    $("rs-bygg").addEventListener("click", (h) => {
      const b = h.target.closest("button"); if (!b) return; if (b.dataset.b !== "slett") slett = false;
      if (b.dataset.b) GJOR[b.dataset.b](); else if (b.dataset.fane) { fane = b.dataset.fane; panel(); $("rs-bygg").querySelector(`[data-fane="${fane}"]`).focus({ preventScroll: true }); } else if (b.dataset.verden) velgVerden([...L.verdener, ...L.hentetV].find((v) => v.id === b.dataset.verden));
      else if (b.dataset.el) { const q = EL.find((x) => x[0] === b.dataset.el), paa = !q[2](valgt.brett); husk(); endre((x) => q[3](x, paa)); ($("rs-bygg").querySelector(`[data-el="${q[0]}"]`) || $("rs-bygg").querySelector("[data-fane=el]")).focus({ preventScroll: true }); }
      else if (Object.keys(GJORV).some((k) => k in b.dataset)) { const k = Object.keys(GJORV).find((x) => x in b.dataset); GJORV[k](b.dataset[k]); if (k !== "vfly") { lagreL(); velgVerden(verden); $("rs-bygg-tittel").focus({ preventScroll: true }); } }
      else if (b.dataset.id) { const id = b.dataset.id; velgBrett(finn(id)); $("rs-bygg").querySelector(`[data-id="${id}"]`).focus({ preventScroll: true }); }
    });
    // Skyverne: verdien følger med mens eleven drar, og brettet tegnes på nytt når hen slipper
    const settVerdi = { g: (b, v) => { b.g = v; }, tank: (b, v) => { b.tank = v; }, vx: (b, v) => { b.v[0] = v; }, vy: (b, v) => { b.v[1] = v; }, staar: (b, v) => { b.staar = v; if (!v) b.start[1] += 45; },
      farge: (b, v) => { b.farge = v; }, luft: (b, v) => { b.luft = v; }, vind: (b, v) => { b.vind[0] = v; }, felt: (b, v) => { b.felt[3] = v; }, ism: (b, v) => { b.is[0] = v; }, isT: (b, v) => { b.is[1] = v; }, isd: (b, v) => { b.is[2] = v; }, last: (b, v) => { b.last[0] = v; }, lys: (b, v) => { b.lys[2] = v; }, kjelke: (b, v) => { b.kjelke[0] = v; }, skjerm: (b, v) => { b.skjerm = v; }, kun: (b, v) => { b.kun = v; } };
    $("rs-bygg").addEventListener("input", (h) => { const f = h.target, k = f.dataset.s; if (!k || f.type !== "range") return; if (!iSkyver) { husk(); iSkyver = true; } f.parentElement.querySelector("b").textContent = `${komma(+f.value, +f.dataset.n)} ${f.dataset.e}`; if (k === "vx" || k === "vy") { valgt.brett.v[k === "vx" ? 0 : 1] = +f.value; s.vx = valgt.brett.v[0]; s.vy = valgt.brett.v[1]; } });
    $("rs-bygg").addEventListener("change", (h) => { const f = h.target, k = f.dataset.s; if (!k) return; if (!iSkyver) husk(); iSkyver = false; if (k === "vx" || k === "vy") { delete valgt.beste; valgt.tatt = [false, false, false]; } endre((b) => settVerdi[k](b, f.type === "checkbox" ? f.checked : +f.value)); $("rs-bygg").querySelector(`[data-s="${k}"]`)?.focus({ preventScroll: true }); });

    // ---------- Å dra i bildet ----------
    const h0 = () => E.bunn(valgt.brett);
    function kamera() { const b = T.b - T.forskyv, lav = Math.min(-17, h0() - 14), hele = 165 - lav, h = Math.max(hele, (E.BREDDE + 20) / (b / T.h)); T.kam = { x: E.BREDDE / 2, y: (165 + lav) / 2 + (h - hele) * 0.25 - h0(), h }; }
    const haandtak = () => { const b = valgt.brett; return [["start", b.start[0], b.start[1] + 4, 8], ["mal", b.mal, b.h[b.mal / E.STEG] - 1, 9], ...b.kry.map(([x, y], i) => [`k${i}`, x, y, 6]), ...(b.last[0] ? [["last", b.last[1], b.h[b.last[1] / E.STEG] + 1.5, 7]] : []), ...(b.felt[0] ? [["f1", b.felt[1], 134, 6], ["f2", b.felt[2], 134, 6]] : []), ...(b.lys.length > 1 ? [["l1", b.lys[0], 118, 6], ["l2", b.lys[1], 118, 6]] : []), ...(b.kjelke[0] ? [["ke", b.kjelke[1], b.h[b.kjelke[1] / E.STEG], 7]] : []), ...(b.vind[0] ? [["vind", E.BREDDE - 12, b.vind[1], 6]] : [])]; };
    const punkt = (e) => { const r = o.el.getBoundingClientRect(), [x, y] = T.tilBane(e.clientX - r.left, e.clientY - r.top); return [x, y + h0()]; };
    const treff = ([x, y]) => haandtak().map(([id, a, c, r]) => [id, Math.hypot(x - a, y - c) / r]).filter((q) => q[1] < 1).sort((a, b) => a[1] - b[1])[0]?.[0] || (x > -6 && x < E.BREDDE + 6 && Math.abs(y - E.hoyde(valgt.brett, x)) < 26 || (x > 0 && x < E.BREDDE && y < E.hoyde(valgt.brett, x)) ? "bakke" : null);
    const aktiv = () => o.modus() === "bygg" && !verden && valgt && erMin(valgt);
    function flytt(p) {
      const [x, y] = p, { hva, sist, dx, dy } = drar;
      if (hva === "bakke") { const n = Math.max(1, Math.ceil(Math.abs(x - sist[0]) / 4)); endre((b) => { for (let i = 1; i <= n; i++) E.form(b, sist[0] + ((x - sist[0]) * i) / n, sist[1] + ((y - sist[1]) * i) / n); }, true); drar.sist = p; return; }
      endre((b) => { if (hva === "start") { b.start = [x - dx, y - dy]; if (b.kjelke[0]) b.h[Math.max(2, Math.min(E.N - 3, Math.round((x - dx) / E.STEG)))] = y - dy; } else if (hva === "ke") { b.kjelke[1] = x - dx; b.h[Math.max(0, Math.min(E.N - 1, Math.round((x - dx) / E.STEG)))] = y - dy; } else if (hva === "l1") b.lys[0] = Math.min(x - dx, b.lys[1] - 30); else if (hva === "l2") b.lys[1] = Math.max(x - dx, b.lys[0] + 30); else if (hva === "mal") b.mal = x - dx; else if (hva === "last") b.last[1] = x - dx; else if (hva === "vind") b.vind[1] = y - dy; else if (hva === "f1") b.felt[1] = Math.min(x - dx, b.felt[2] - 30); else if (hva === "f2") b.felt[2] = Math.max(x - dx, b.felt[1] + 30); else b.kry[+hva[1]] = [x - dx, y - dy]; }, true);
    }
    o.el.addEventListener("pointerdown", (e) => {
      if (!aktiv()) return; const p = punkt(e), hva = treff(p); if (!hva) return; e.preventDefault(); const h = haandtak().find((q) => q[0] === hva), b = valgt.brett, y = hva === "start" ? b.start[1] : h?.[2];
      husk(); drar = { hva, sist: p, dx: h ? p[0] - h[1] : 0, dy: h ? p[1] - y : 0, for_: minne() }; o.el.setPointerCapture(e.pointerId); if (hva === "bakke") flytt(p);
    });
    o.el.addEventListener("pointermove", (e) => { if (!aktiv()) { if (over) { over = null; o.el.style.cursor = ""; } return; } if (drar) flytt(punkt(e)); else { over = treff(punkt(e)); o.el.style.cursor = !over ? "" : over === "bakke" ? "ns-resize" : "grab"; } });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) o.el.addEventListener(n, () => { if (!drar) return; if (minne() === drar.for_) angre.pop(); drar = null; vis(); lagreL(); panel(); });
    document.addEventListener("keydown", (e) => { if (aktiv() && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey && e.target.type !== "text") { e.preventDefault(); angreEn(); } });

    function bilde(rolig) {
      if (!valgt) return; kamera(); T.tegn({ s, rolig }); if (!erMin(valgt) || verden) return; const { c, skjerm } = G, b = valgt.brett, h = h0(); skjerm(); c.lineWidth = 2; c.textAlign = "center"; c.textBaseline = "alphabetic";
      const skala = T.X(1) - T.X(0), tekst = (t, x, y) => { c.font = `700 ${Math.max(12, Math.min(17, T.h / 54))}px system-ui, sans-serif`; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgb(5 8 22 / .85)"; c.strokeText(t, x, y); c.fillStyle = "#e8f4ff"; c.fillText(t, x, y); };
      for (const [id, x, y, r] of haandtak()) { const a = drar?.hva === id || (!drar && over === id); c.strokeStyle = a ? "#ffd166" : "rgb(127 231 255 / .55)"; c.lineWidth = a ? 3 : 1.6; c.setLineDash(a ? [] : [5, 5]); c.beginPath(); c.arc(T.X(x), T.Y(y - h), r * skala, 0, 7); c.stroke(); c.setLineDash([]); }
      tekst("Start", T.X(b.start[0]), T.Y(b.start[1] - h + 14)); tekst("Landing", T.X(b.mal), T.Y(5)); if (b.last[0]) tekst("Last", T.X(b.last[1]), T.Y(b.h[b.last[1] / E.STEG] - h + 10)); if (b.vind[0]) tekst(`Vind ${b.vind[0] > 0 ? "→" : "←"}`, T.X(E.BREDDE - 16), T.Y(b.vind[1] - h + 9)); if (b.felt[0]) for (const x of [b.felt[1], b.felt[2]]) tekst("↔", T.X(x), T.Y(134 - h) + 5); if (b.lys.length > 1) for (const x of b.lys.slice(0, 2)) tekst("↔", T.X(x), T.Y(118 - h) + 5);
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
          + `<p>${m ? `Du mangler ${m} før brettet kan deles.` : "Brettet kan deles. Du finner lenken i brettbyggeren."}</p>${verdenTekst(ba.id)}${bedre ? "<p>Kravene til stjernene er satt litt over denne turen.</p>" : ""}<button type="button" class="rs-knapp${m ? " lys" : ""}" id="rs-til-bygg">Til brettbyggeren</button>`;
      }
      const g = e.min, n = st.filter(Boolean).length, gn = g ? g.st.filter(Boolean).length : -1, ny = n > gn || (n === gn && s.t < g.t); if (ny) e.min = { ...tur, st, kry: Math.max(kry, g?.kry || 0) }; else g.kry = Math.max(kry, g.kry); lagreL(); const k = nk(e), svar = () => { const p = $("rs-telling"); return p?.dataset.k === k ? p : null; };
      BR.forsok(k, true).then((nytt) => { const p = svar(), t = BR.tekst(k, false); if (p) p.innerHTML = (t ? `<p class="rs-telling">${t}</p>` : "") + (nytt ? `<p class="rs-gull">${nytt}</p>` : ""); });
      return `${stjerner(st)}<h2>${s.t < e.beste.t ? "Raskere enn byggeren!" : ny && g ? "Ny rekord!" : "Landet!"}</h2><div class="rs-krav">${rad("Drivstoff", `${komma(s.brukt, 1)} s`, `${ja(st[1])} høyst ${komma(ba.krav.drivstoff, 1)} s`)}${rad("Tid", `${komma(s.t, 1)} s`, `${ja(st[2])} høyst ${komma(ba.krav.tid, 1)} s`)}${rad("Krystaller", `${kry} av 3`, kry === 3 ? "✓ alle" : `best: ${e.min.kry}`)}</div><div id="rs-telling" data-k="${k}" aria-live="polite"></div>${verdenTekst(ba.id)}<button type="button" class="rs-knapp lys" id="rs-til-bygg">Til brettbyggeren</button>`;
    }
    const krasj = (id) => { const e = finn(id); if (e && !erMin(e)) BR.forsok(nk(e), false); };
    // Et brett fra en lenke. Gir banen, eller null når lenken er ødelagt.
    function hentLenke(tekst) {
      const q = E.lesLenke(tekst); if (!q) return null; const id = "egen-" + q.nokkel; let e = L.hentet.find((x) => x.id === id) || L.mine.find((x) => x.beste && JSON.stringify(x.brett) === JSON.stringify(q.brett));
      if (!e) { e = { id, brett: q.brett, krav: q.krav, beste: q.beste }; L.hentet.push(e); if (lose().length > MAKS_HENTET) L.hentet.splice(L.hentet.indexOf(lose()[0]), 1); lagreL(); } valgt = e; return bane(e);
    }
    // En verden fra en lenke. Gir verdenen, eller null når lenken er ødelagt.
    function hentVerden(tekst) {
      const q = E.lesVlenke(tekst); if (!q) return null; const id = "v-" + q.nokkel; let v = L.hentetV.find((x) => x.id === id); if (v) return v;
      v = { id, navn: q.navn, brett: q.brett.map((e, i) => { const n = `egen-${q.nokkel}-${i}`; L.hentet.push({ id: n, verden: id, ...e }); return n; }) }; L.hentetV.push(v); if (L.hentetV.length > MAKS_VERDENER) { const ut = L.hentetV.shift(); L.hentet = L.hentet.filter((e) => e.verden !== ut.id); } lagreL(); return v;
    }
    return { apne, apneVerden, krasj, oppdatert, hentTall, neste, gaaTil, bilde, spokelse, resultat, hentLenke, hentVerden, L, antall: () => L.mine.length + L.hentet.length, get valgt() { return valgt; } };
  }
  window.DRAAPE_BYGG = { lag };
})();
