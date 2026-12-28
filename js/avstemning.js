// Avstemning i klassen (fysikklab.no/avstemning). Samme fil for lærersiden (data-rolle="laerer") og elevsiden (data-rolle="elev").
// Serveren er funksjonene fl_* i Supabase (bygg/supabase/avstemning.sql), via JK_API.rpc i js/jk-api.js.
// Spørsmålene kommer fra tre steder:
//   - begrepstestene: hentes fra sidene opplegg/begrep-*.html, så de bare finnes ett sted
//   - regneoppgaver: et oppgavesett fra oppgavegeneratoren (js/oppgaver/), lagret som settkoden (mal-id og frø), så alle
//     nettleserne lager de samme oppgavene. Hver deloppgave er ett spørsmål: flervalg (bokstav) eller tallsvar.
//     Skriptene til oppgavegeneratoren lastes bare når økta har regneoppgaver (listen står i data-oppgaveskript).
//   - egne spørsmål som læreren viser på tavla (bare bokstavene)
// Både lærer og elever spør serveren hvert par sekund om det er noe nytt (ingen sanntidskobling).
(function () {
  const app = document.getElementById("av-app");
  if (!app || typeof JK_API === "undefined") return;   // JK_API er en const i jk-api.js, ikke window.JK_API
  const LAERER = app.dataset.rolle === "laerer";
  const $ = (id) => document.getElementById(id);
  const BOKST = "ABCDEF";
  const ROT = window.FL_ROT || new URL("../", location.href).href;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const rpc = JK_API.rpc;
  const lagre = (lager, k, v) => { try { v == null ? lager.removeItem(k) : lager.setItem(k, JSON.stringify(v)); } catch (e) { /* privat vindu */ } };
  const hent = (lager, k) => { try { return JSON.parse(lager.getItem(k)); } catch (e) { return null; } };
  const GAMMEL_DB = "Regnespørsmål er ikke slått på i databasen ennå. Prøv en begrepstest, eller prøv igjen senere.";

  function melding(tekst, type) {
    const m = $("av-melding");
    m.textContent = tekst || ""; m.className = "jk-melding" + (type ? " " + type : ""); m.hidden = !tekst;
  }

  // Spørsmålene i en begrepstest: [{ tekst, alt: [...], riktig: "B", forklaring }]
  const testCache = {};
  async function hentTest(test) {
    if (!test) return null;
    if (testCache[test]) return testCache[test];
    const r = await fetch(ROT + "opplegg/" + test + ".html");
    if (!r.ok) throw new Error("Fant ikke spørsmålene.");
    const d = new DOMParser().parseFromString(await r.text(), "text/html");
    const tittel = (d.querySelector("h1") || {}).textContent || test;
    const sp = [...d.querySelectorAll(".bt-liste > .bt")].map((li) => {
      const f = li.querySelector(".bt-forklaring p");
      if (f) { const s = f.querySelector("strong"); if (s && /^Riktig svar/.test(s.textContent)) s.remove(); }
      return {
        tekst: (li.querySelector(":scope > p") || {}).innerHTML || "",
        alt: [...li.querySelectorAll(".bt-valg > li")].map((x) => x.innerHTML),
        riktig: BOKST[Number(li.dataset.riktig) - 1],
        forklaring: f ? f.innerHTML.trim() : "",
        klipp: li.querySelector(".bt-klipp"),      // filmklipp på tavla (js/klipp.js). Mobilene viser bare spørsmålet.
      };
    });
    return (testCache[test] = { tittel, sp });
  }

  // ---------- Regneoppgaver fra oppgavegeneratoren ----------
  let oppgLastes = null;
  function lastOppgaver() {
    if (window.OPPG && OPPG.maler().length) return Promise.resolve();
    if (oppgLastes) return oppgLastes;
    const filer = (app.dataset.oppgaveskript || "").split(",").map((f) => f.trim()).filter(Boolean);
    oppgLastes = filer.reduce((p, f) => p.then(() => new Promise((ok, feil) => {
      const s = document.createElement("script");
      s.src = ROT + "js/" + f;
      s.onload = ok;
      s.onerror = () => { oppgLastes = null; feil(new Error("Fant ikke oppgavene. Sjekk nettet og prøv igjen.")); };
      document.head.append(s);
    })), Promise.resolve());
    return oppgLastes;
  }
  const losning = (d) => (d.losning || []).map((l) => `<p>${l}</p>`).join("");
  // Settet som spørsmål: én per deloppgave. Tallsvar: { type: "tall", d, enh: { t, enhet, f } }, flervalg som begrepstestene.
  const settCache = {};
  async function hentSett(kode) {
    if (settCache[kode]) return settCache[kode];
    await lastOppgaver();
    const s = OPPG.dekodSett(kode);
    if (!s || !s.oppg.length) throw new Error("Fant ikke oppgavesettet.");
    const sp = [];
    s.oppg.forEach((x, i) => {
      const o = OPPG.lag(x.id, x.fro, x.type);
      const oppg = `<div class="opg-tekst av-oppg">${o.figur ? `<figure class="opg-figur">${o.figur}</figure>` : ""}<p>${o.tekst}</p></div>`;
      o.deler.forEach((d) => {
        const tekst = `${oppg}<p class="av-del"><strong>${i + 1}${d.bokstav})</strong> ${d.sp}</p>`;
        const hode = `Oppgave ${i + 1}${d.bokstav}`;
        if (d.alternativer) {
          sp.push({ type: "valg", hode, tekst, alt: d.alternativer.map((a) => a.tekst), riktig: BOKST[d.alternativer.findIndex((a) => a.riktig)],
            forklaring: d.valg ? d.forklaring : (d.svar != null ? `<p>${OPPG.fasitTekst(d)}</p>` : "") + losning(d) });
        } else {
          const enh = OPPG.medEnhetDel(d.svar, d.sif, d.enhet);
          sp.push({ type: "tall", hode, tekst, d, enh, fasit: OPPG.fasitTekst(d), forklaring: losning(d) });
        }
      });
    });
    return (settCache[kode] = { tittel: s.tittel || "Regneoppgaver", sp, regne: true });
  }
  const hentSporsmal = (t) => (t.sett ? hentSett(t.sett) : t.test ? hentTest(t.test) : Promise.resolve(null));
  const antallFor = (sp) => (sp && sp.alt ? sp.alt.length : 2);
  // Enheten eleven skal svare i, som tekst («kJ», «°», ingen)
  const enhetVis = (sp) => (sp.enh.enhet === "ingen enhet" ? "" : sp.enh.enhet);

  // Sorterer et tallsvar: riktig (innenfor 2 % eller riktig avrundet), en kjent feil (innenfor 2 %), annet eller ugyldig
  function vurder(sp, tekst) {
    const l = OPPG.lesTall(tekst);
    if (!l) return { type: "ugyldig" };
    const d = sp.d, x = l.v * sp.enh.f, maal = [d.svar, ...(d.godta || [])];
    const naer = (a, b) => Math.abs(a - b) <= 0.02 * Math.abs(b);
    if (maal.some((m) => naer(x, m) || OPPG.likt(x, m, Math.min(l.sif, d.sif)))) return { type: "riktig", sifOk: l.sif === d.sif, l };
    const i = (d.feil || []).findIndex(([v]) => naer(x, v));
    if (i >= 0) return { type: "feil", i, l };
    return { type: "annet", l };
  }
  const visTall = (sp, l) => `${OPPG.tall(l.v, l.sif)}${enhetVis(sp) ? (enhetVis(sp) === "°" ? "°" : " " + enhetVis(sp)) : ""}`;

  // Avstemningen hentes på nytt hvert intervall, men ikke mens fanen er skjult
  function hvert(ms, gjør) {
    let t = null, stoppet = false;
    const kjør = async () => { if (stoppet) return; if (!document.hidden) await gjør().catch(() => {}); t = setTimeout(kjør, ms); };
    kjør();
    return () => { stoppet = true; clearTimeout(t); };
  }

  const pst = (x, n) => (n ? Math.round((100 * x) / n) : 0);
  // Én eller to stolper (runde 1 og 2)
  const stolpeHtml = (a, n1, c, n2) => `<span class="av-stolper">
    <span class="av-stolpe${c != null ? " r1" : ""}"><span style="width:${pst(a, n1)}%"></span><em>${a} (${pst(a, n1)} %)</em></span>
    ${c != null ? `<span class="av-stolpe r2"><span style="width:${pst(c, n2)}%"></span><em>${c} (${pst(c, n2)} %)</em></span>` : ""}
  </span>`;

  // Stolper for fordelingen. r = { "1": {A: 3}, "2": {...} }
  function stolper(antall, runder, fasit, alt, visTall) {
    const r1 = runder["1"] || {}, r2 = runder["2"];
    const sum = (r) => Object.values(r || {}).reduce((a, b) => a + b, 0);
    const n1 = sum(r1), n2 = sum(r2);
    return `<ol class="av-alt">${BOKST.slice(0, antall).split("").map((b, i) => `<li class="${fasit === b ? "rett" : ""}"><span class="av-bokstav">${b}</span>
        <span class="av-alt-tekst">${alt ? alt[i] || "" : ""}</span>
        ${visTall ? stolpeHtml(r1[b] || 0, n1, r2 ? r2[b] || 0 : null, n2) : ""}</li>`).join("")}</ol>`;
  }

  // Tallsvarene samlet. Før fasiten: gruppert etter verdi. Med fasit: riktige, kjente feil, andre svar og svar som ikke kan leses.
  function tallStolper(sp, svar, medFasit) {
    const runder = [svar["1"] || [], svar["2"]].filter(Boolean);
    const to = runder.length === 2, n = runder.map((r) => r.length);
    const vurdert = runder.map((r) => r.map((s) => vurder(sp, s)));
    const tell = (f) => vurdert.map((r) => r.filter(f).length);
    const rad = (navn, ant, klasse = "") => `<li class="av-gruppe ${klasse}"><span class="av-gruppe-navn">${navn}</span>${stolpeHtml(ant[0], n[0], to ? ant[1] : null, n[1])}</li>`;
    const sisteRunde = vurdert[vurdert.length - 1];
    if (!medFasit) {
      // Gruppert etter verdien med to siffer, de vanligste først
      const nokkel = (v) => (v.type === "ugyldig" ? null : OPPG.tall(v.l.v, 2));
      const grupper = new Map();
      for (const r of vurdert) for (const v of r) { const k = nokkel(v); if (k != null) grupper.set(k, (grupper.get(k) || 0) + 1); }
      const topp = [...grupper.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k]) => k);
      const rader = topp.map((k) => rad(`${esc(k)}${enhetVis(sp) ? " " + esc(enhetVis(sp)) : ""}`, vurdert.map((r) => r.filter((v) => nokkel(v) === k).length)));
      const resten = tell((v) => v.type !== "ugyldig" && !topp.includes(nokkel(v)));
      if (resten.some((x) => x)) rader.push(rad("Andre verdier", resten));
      const ugyldig = tell((v) => v.type === "ugyldig");
      if (ugyldig.some((x) => x)) rader.push(rad("Kunne ikke leses", ugyldig, "dempet"));
      return rader.length ? `<ol class="av-alt av-tallgrupper">${rader.join("")}</ol><p class="jk-dempet av-tallmerk">Svarene er gruppert etter verdien med to gjeldende siffer.</p>` : "";
    }
    const rader = [rad(`<strong>Riktig</strong> (${sp.fasit})`, tell((v) => v.type === "riktig"), "rett")];
    const sifFeil = sisteRunde.filter((v) => v.type === "riktig" && !v.sifOk).length;
    (sp.d.feil || []).forEach(([, m], i) => {
      const ant = tell((v) => v.type === "feil" && v.i === i);
      if (ant.some((x) => x)) rader.push(rad(`<span class="av-kjent">Kjent feil:</span> ${m}`, ant));
    });
    const andre = sisteRunde.filter((v) => v.type === "annet");
    const annet = tell((v) => v.type === "annet");
    if (annet.some((x) => x)) {
      const g = new Map();
      for (const v of andre) { const k = visTall(sp, { v: v.l.v, sif: Math.min(v.l.sif, 3) }); g.set(k, (g.get(k) || 0) + 1); }
      const lapper = [...g.entries()].sort((a, b) => b[1] - a[1]).map(([k, x]) => `<span class="av-lapp">${esc(k)}${x > 1 ? ` <em>×${x}</em>` : ""}</span>`).join("");
      rader.push(rad(`Andre svar ${lapper ? `<span class="av-lapper">${lapper}</span>` : ""}`, annet));
    }
    const ugyldig = tell((v) => v.type === "ugyldig");
    if (ugyldig.some((x) => x)) rader.push(rad("Kunne ikke leses", ugyldig, "dempet"));
    return `<ol class="av-alt av-tallgrupper">${rader.join("")}</ol>`
      + (sifFeil ? `<p class="jk-dempet av-tallmerk">${sifFeil} av de riktige svarene ${to ? "i runde 2 " : ""}har ikke ${sp.d.sif} gjeldende siffer, som dataene har.</p>` : "");
  }

  // ======================= Læreren =======================
  function laerer() {
    const start = $("av-start"), okt = $("av-okt");
    let s = hent(sessionStorage, "fl-avstemning");   // { kode, hemmelig, tilstand }
    let test = null, res = { runder: {}, tall: {}, elever: 0 }, visRes = false, stopp = null, qrSvg = "";
    const valg = $("av-test"), antallValg = start.querySelector(".av-antall-valg"), temaValg = start.querySelector(".av-tema-valg");
    const p = new URLSearchParams(location.search);
    // Et sett fra oppgavegeneratoren: ?sett=...
    const fraSett = p.get("sett");
    if (fraSett && /^[A-Za-z0-9_-]{1,4000}$/.test(fraSett)) {
      const o = document.createElement("option");
      o.value = "@sett"; o.textContent = "Oppgavesettet fra oppgavegeneratoren";
      valg.querySelector('optgroup[label="Regneoppgaver"]').prepend(o);
      valg.value = "@sett";
      hentSett(fraSett).then((q) => { o.textContent = `Oppgavesett: ${q.tittel} (${q.sp.length} spørsmål)`; }).catch(() => {});
    }
    // Lenke fra en begrepstest: ?test=begrep-energi
    const fra = p.get("test");
    if (fra && [...valg.options].some((o) => o.value === fra)) valg.value = fra;
    async function fyllTemaer() {
      const sel = $("av-tema");
      if (sel.options.length) return;
      await lastOppgaver();
      const FAG = { f1: "Fysikk 1", f2: "Fysikk 2" };
      sel.innerHTML = Object.entries(FAG).map(([f, navn]) => `<optgroup label="${navn}">${OPPG.temaer.filter((t) => t.fag === f)
        .map((t) => `<option value="${esc(t.id)}">${esc(t.navn)}</option>`).join("")}</optgroup>`).join("");
    }
    const visValg = () => {
      antallValg.hidden = valg.value !== "";
      temaValg.hidden = valg.value !== "@tema";
      if (valg.value === "@tema") fyllTemaer().catch((e) => melding(e.message, "feil"));
    };
    valg.onchange = visValg;
    visValg();

    start.onsubmit = async (e) => {
      e.preventDefault();
      const knapp = start.querySelector("button"); knapp.disabled = true;
      try {
        const v = valg.value;
        let r;
        if (v === "@sett" || v === "@tema") {
          let kode = fraSett;
          if (v === "@tema") {
            await lastOppgaver();
            const tid = $("av-tema").value, tema = OPPG.temaer.find((t) => t.id === tid);
            const maler = OPPG.maler().filter((m) => m.tema === tid).sort((a, b) => a.nivaa - b.nivaa);
            kode = OPPG.kodSett({ tittel: "Regneoppgaver: " + tema.navn, losning: true, varianter: 1, oppg: maler.map((m) => ({ id: m.id, fro: OPPG.nyttFro(), type: "regne" })) });
          }
          const q = await hentSett(kode);
          r = await rpc("fl_ny_okt", { p_test: null, p_antall: antallFor(q.sp[0]), p_sett: kode })
            .catch((err) => Promise.reject(/p_sett|fl_ny_okt|sett/.test(err.message) ? new Error(GAMMEL_DB) : err));
        } else {
          const t = v || null;
          r = await rpc("fl_ny_okt", { p_test: t, p_antall: t ? (await hentTest(t)).sp[0].alt.length : Number($("av-antall").value) });
        }
        s = { kode: r.kode, hemmelig: r.hemmelig, tilstand: r.tilstand };
        lagre(sessionStorage, "fl-avstemning", s);
        melding("");
        await vis();
      } catch (err) { melding(err.message, "feil"); }
      knapp.disabled = false;
    };

    async function styr(endring) {
      try {
        s.tilstand = await rpc("fl_styr", { p_kode: s.kode, p_hemmelig: s.hemmelig, p_tilstand: endring });
        lagre(sessionStorage, "fl-avstemning", s);
        await oppdaterRes(); tegn();
      } catch (err) { melding(err.message, "feil"); }
    }
    async function oppdaterRes() {
      const r = await rpc("fl_resultat", { p_kode: s.kode, p_hemmelig: s.hemmelig });
      res = { tall: {}, ...r }; s.tilstand = r.tilstand;
    }

    async function vis() {
      start.hidden = true; okt.hidden = false;
      test = await hentSporsmal(s.tilstand);
      const url = "https://fysikklab.no/stem?k=" + s.kode;
      try { if (window.FL_VERKTOY) { await FL_VERKTOY.lastQR(); qrSvg = FL_VERKTOY.qrSvg(url); } } catch (e) { qrSvg = ""; }
      tegn();
      if (stopp) stopp();
      stopp = hvert(2000, async () => { await oppdaterRes(); tegnTall(); });
    }
    const navn = () => (test ? test.tittel.replace(/^Begrepstest: /, "") : "");

    // Venterommet: QR-kode, adresse og kode, og hvor mange som er med. Spørsmålet vises ikke før læreren starter.
    // (startet mangler i økter fra før venterommet kom, og de regnes som startet)
    function tegnVenterom() {
      const t = s.tilstand, n = test ? test.sp.length : null;
      okt.innerHTML = `<div class="av-panel av-venterom">
        <div class="av-venterom-innhold">
          <div class="av-venterom-qr">${qrSvg}</div>
          <div>
            <p class="av-venterom-tittel">${test ? esc(test.tittel) : "Egne spørsmål"}${n ? ` · ${n} spørsmål` : ""}</p>
            <p class="av-ga-til-stor">Gå til <strong>fysikklab.no/stem</strong> og skriv koden</p>
            <p class="av-stor-kode">${esc(t.kode)}</p>
            <p class="av-deltakere" aria-live="polite"></p>
          </div>
        </div>
        <div class="av-knapper">
          <button type="button" class="knapp" data-g="start">Start første spørsmål</button>
          <span class="jk-dempet">Elever som kommer senere, kan bli med etter at du har startet.${test && test.regne ? " Elevene trenger kalkulator." : ""}</span>
          <span class="av-skille"></span>
          <button type="button" class="knapp lys" data-g="fullskjerm">Fullskjerm</button>
          <button type="button" class="knapp lys" data-g="avslutt">Avslutt</button>
        </div>
      </div>`;
      tegnTall();
      kobleKnapper(t, null);
    }

    function tegn() {
      const t = s.tilstand, sp = test ? test.sp[t.spm] : null, n = test ? test.sp.length : null;
      if (t.startet === false) { tegnVenterom(); return; }
      const harR2 = t.runde === 2, tall = sp && sp.type === "tall";
      const fasitTekst = tall ? `<strong>Fasit: ${sp.fasit}</strong> <span class="jk-dempet">(${sp.d.sif} gjeldende siffer)</span>` : `<strong>Riktig svar: ${t.fasit}.</strong>`;
      okt.innerHTML = `<div class="av-panel${sp && sp.klipp ? " har-klipp" : ""}">
        <div class="av-kode-boks">
          <button type="button" class="av-qr-liten" title="Vis QR-koden stort">${qrSvg}</button>
          <div><span class="av-ga-til">Gå til <strong>fysikklab.no/stem</strong></span>
            <span class="av-kode-tekst">Kode: <strong>${esc(t.kode)}</strong></span></div>
        </div>
        <div class="av-hode">
          <span>${test ? esc(navn()) + " · " : ""}${sp && sp.hode ? esc(sp.hode) + " · " : ""}Spørsmål ${t.spm + 1}${n ? " av " + n : ""}${harR2 ? " · <strong>runde 2</strong>" : ""}</span>
          <span class="av-antall" aria-live="polite"></span>
        </div>
        ${sp ? `<div class="av-sporsmal">${sp.tekst}</div>${sp.klipp ? '<div class="av-klipp"></div>' : ""}` : `<p class="av-sporsmal av-eget">Vis spørsmålet på tavla. Elevene svarer med bokstavene.</p>`}
        ${tall ? `<p class="av-svar-i">Elevene skriver svaret som et tall${enhetVis(sp) ? ` i <strong>${esc(enhetVis(sp))}</strong>` : ""}.</p>` : ""}
        <div class="av-resultat"></div>
        ${t.fasit && sp && (sp.forklaring || tall) ? `<div class="av-forklaring">${fasitTekst} ${sp.forklaring}</div>` : ""}
        <div class="av-knapper">
          <button type="button" class="knapp" data-g="aapen">${t.aapen ? "Steng avstemningen" : "Åpne for svar"}</button>
          <button type="button" class="knapp lys" data-g="vis">${visRes ? "Skjul resultatet" : "Vis resultatet"}</button>
          ${!harR2 ? '<button type="button" class="knapp lys" data-g="runde" title="La elevene diskutere med sidemannen og stemme på nytt">Ny runde etter diskusjon</button>' : ""}
          ${sp && !t.fasit ? '<button type="button" class="knapp lys" data-g="fasit">Vis riktig svar</button>' : ""}
          ${!sp ? `<label class="av-antall-styr">Alternativer <select data-g="antall">${[2, 3, 4, 5, 6].map((x) => `<option${x === t.antall ? " selected" : ""}>${x}</option>`).join("")}</select></label>` : ""}
          <span class="av-skille"></span>
          <button type="button" class="knapp lys" data-g="forrige"${t.spm === 0 ? " disabled" : ""}>← Forrige</button>
          <button type="button" class="knapp lys" data-g="neste"${n && t.spm >= n - 1 ? " disabled" : ""}>Neste spørsmål →</button>
          <span class="av-skille"></span>
          <button type="button" class="knapp lys" data-g="fullskjerm">Fullskjerm</button>
          <button type="button" class="knapp lys" data-g="avslutt">Avslutt</button>
        </div>
      </div>`;
      if (sp && sp.klipp) tegnKlipp(t, sp);
      tegnTall();
      okt.querySelector(".av-qr-liten").onclick = storQR;
      kobleKnapper(t, sp);
    }
    // Klippet er det samme elementet hver gang siden tegnes på nytt, så det står der det sto. Resten vises når svaret vises.
    const klippVist = new Map();
    function tegnKlipp(t, sp) {
      const plass = okt.querySelector(".av-klipp");
      let k = klippVist.get(sp);
      if (!k) {
        const fig = document.importNode(sp.klipp, true), v = fig.querySelector("video");
        for (const a of ["src", "poster"]) v.setAttribute(a, new URL(sp.klipp.querySelector("video").getAttribute(a), ROT + "opplegg/").href);
        klippVist.set(sp, k = { fig, styr: KLIPP.koble(fig), fasit: null });
      }
      plass.append(k.fig);
      if (t.fasit && !k.fasit) { k.styr.laasOpp(); if (k.sett) k.styr.resten(); }
      if (!t.fasit && k.fasit) k.styr.laas();
      k.fasit = t.fasit; k.sett = true;
    }
    function kobleKnapper(t, sp) {
      for (const k of okt.querySelectorAll("[data-g]")) {
        const g = k.dataset.g;
        if (g === "antall") { k.onchange = () => styr({ antall: Number(k.value) }); continue; }
        k.onclick = () => {
          if (g === "start") { visRes = false; styr({ startet: true, spm: 0, runde: 1, aapen: true, fasit: null, ...(test ? { antall: antallFor(test.sp[0]) } : {}) }); }
          if (g === "aapen") styr({ aapen: !t.aapen });
          if (g === "vis") { visRes = !visRes; tegn(); }
          if (g === "runde") { visRes = false; styr({ runde: 2, aapen: true, fasit: null }); }
          if (g === "fasit") { visRes = true; styr({ fasit: sp.type === "tall" ? "T" : sp.riktig, aapen: false }); }
          if (g === "forrige" || g === "neste") {
            const ny = t.spm + (g === "neste" ? 1 : -1);
            visRes = false;
            styr({ spm: ny, runde: 1, aapen: true, fasit: null, ...(test ? { antall: antallFor(test.sp[ny]) } : {}) });
          }
          if (g === "fullskjerm") {
            const el = okt;      // rammen, ikke panelet: panelet tegnes på nytt ved hvert trykk, og da ville fullskjermen lukket seg
            if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
          }
          if (g === "avslutt" && confirm("Avslutte avstemningen? Elevene kan ikke svare mer.")) {
            if (document.fullscreenElement) document.exitFullscreen();
            styr({ aapen: false }); if (stopp) stopp();
            lagre(sessionStorage, "fl-avstemning", null); s = null;
            okt.hidden = true; okt.innerHTML = ""; start.hidden = false;
          }
        };
      }
    }
    function tegnTall() {
      if (!s) return;
      const t = s.tilstand, sp = test ? test.sp[t.spm] : null, tall = sp && sp.type === "tall";
      const sum = (r) => (Array.isArray(r) ? r.length : Object.values(r || {}).reduce((a, b) => a + b, 0));
      const kilde = tall ? res.tall || {} : res.runder;
      const n1 = sum(kilde["1"]), n2 = sum(kilde["2"]);
      const med = res.elever || 0;
      const d = okt.querySelector(".av-deltakere");
      if (d) d.innerHTML = med ? `<strong>${med}</strong> ${med === 1 ? "elev er med" : "elever er med"}` : "Venter på elevene …";
      const av = (n) => (med ? `${n} av ${med} har svart` : `${n} svar`);
      const el = okt.querySelector(".av-antall");
      if (el) el.innerHTML = `${t.runde === 2 ? `Runde 1: ${n1} svar · runde 2: <strong>${av(n2)}</strong>` : `<strong>${av(n1)}</strong>`}${t.aapen ? ' <span class="av-aapen">● åpen</span>' : " · stengt"}`;
      const r = okt.querySelector(".av-resultat");
      if (!r) return;
      const vis = visRes || !!t.fasit;
      r.innerHTML = (tall ? (vis ? tallStolper(sp, res.tall || {}, !!t.fasit) : "") : stolper(t.antall, res.runder, t.fasit, sp ? sp.alt : null, vis))
        + (t.runde === 2 && vis ? '<p class="av-tegnforklaring"><span class="r1"></span> før diskusjonen <span class="r2"></span> etter diskusjonen</p>' : "");
    }
    function storQR() {
      const d = document.createElement("dialog");
      d.className = "fl-dialog fl-vis";
      d.innerHTML = `<button type="button" class="fl-lukk" aria-label="Lukk">×</button><div class="fl-vis-innhold"><div class="fl-qr-ramme">${qrSvg}</div>
        <div class="fl-vis-tekst"><p class="fl-vis-tittel">Bli med i avstemningen</p><p class="fl-adresse">fysikklab.no/stem</p>
        <p class="av-stor-kode">${esc(s.kode)}</p><p class="fl-hint">Skann koden, eller gå til adressen og skriv koden.</p></div></div>`;
      d.querySelector(".fl-lukk").onclick = () => d.close();
      d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
      d.addEventListener("close", () => d.remove());
      (document.fullscreenElement || document.body).append(d);
      d.showModal();
    }

    if (s && s.kode) vis().catch(() => { lagre(sessionStorage, "fl-avstemning", null); start.hidden = false; });
    else start.hidden = false;
  }

  // ======================= Eleven =======================
  function elev() {
    const skjema = $("av-bli-med"), okt = $("av-okt");
    let elevId = hent(localStorage, "fl-elev");
    if (!elevId) {
      elevId = crypto.randomUUID ? crypto.randomUUID()
        : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
      lagre(localStorage, "fl-elev", elevId);
    }
    let kode = null, t = null, test = null, stopp = null, sendes = false;
    const utkast = {};   // det eleven har skrevet, men ikke sendt, per spørsmål og runde
    const nokkel = () => `fl-svar-${kode}-${t.spm}-${t.runde}`;

    skjema.onsubmit = (e) => { e.preventDefault(); bliMed($("av-kode").value); };
    $("av-kode").addEventListener("input", (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });

    async function bliMed(k) {
      k = String(k || "").trim().toUpperCase();
      if (k.length !== 5) { melding("Koden har 5 tegn. Se på tavla.", "feil"); return; }
      try {
        // fl_bli_med registrerer eleven, så læreren ser hvor mange som er med. Mangler funksjonen (SQL-en er ikke
        // oppdatert i Supabase), brukes fl_status, og avstemningen virker som før, bare uten venterom.
        t = await rpc("fl_bli_med", { p_kode: k, p_elev: elevId })
          .catch((e) => (/fl_bli_med/.test(e.message) ? rpc("fl_status", { p_kode: k }) : Promise.reject(e)));
        kode = k; melding("");
        history.replaceState(null, "", "?k=" + k);
        if (t.sett) okt.innerHTML = '<p class="jk-dempet">Henter oppgavene …</p>';
        skjema.hidden = true; okt.hidden = false;
        test = await hentSporsmal(t).catch((e) => { if (t.sett) melding(e.message, "feil"); return null; });
        tegn();
        if (stopp) stopp();
        stopp = hvert(2000, async () => {
          const ny = await rpc("fl_status", { p_kode: kode });
          if (ny.endret !== t.endret) { t = ny; tegn(); }
        });
      } catch (err) { melding(err.message, "feil"); skjema.hidden = false; }
    }

    function tegn() {
      if (t.startet === false) {
        okt.innerHTML = `<p class="av-hode"><span>${test ? esc(test.tittel) : "Avstemning"}</span><span class="jk-dempet">Kode ${esc(kode)}</span></p>
          <div class="av-venter"><p class="av-venter-stor">Du er med!</p><p>Vent til læreren starter. Spørsmålet kommer opp her av seg selv.${test && test.regne ? " Ha kalkulatoren klar." : ""}</p></div>`;
        return;
      }
      const sp = test ? test.sp[t.spm] : null;
      const hode = `<p class="av-hode"><span>Spørsmål ${t.spm + 1}${test ? " av " + test.sp.length : ""}${t.runde === 2 ? " · runde 2" : ""}</span><span class="jk-dempet">Kode ${esc(kode)}</span></p>
        ${sp ? `<div class="av-sporsmal">${sp.tekst}</div>${sp.klipp ? '<p class="jk-dempet">Se klippet på tavla.</p>' : ""}` : '<p class="av-sporsmal av-eget">Se spørsmålet på tavla.</p>'}`;
      if (sp && sp.type === "tall") { tegnTall(sp, hode); return; }
      const mitt = hent(sessionStorage, nokkel());
      const kan = t.aapen && !t.fasit;
      let status;
      if (t.fasit) status = mitt ? (mitt === t.fasit ? `<strong>Riktig!</strong> Du svarte ${mitt}.` : `Riktig svar er <strong>${t.fasit}</strong>. Du svarte ${mitt}.`) : `Riktig svar er <strong>${t.fasit}</strong>.`;
      else if (!t.aapen) status = mitt ? `Du svarte <strong>${mitt}</strong>. Avstemningen er stengt.` : "Venter på at læreren åpner for svar …";
      else status = mitt ? `Du svarte <strong>${mitt}</strong>. Du kan endre svaret til læreren stenger.` : t.runde === 2 ? "<strong>Ny runde!</strong> Diskuter med sidemannen og svar på nytt." : "Velg ett svar.";
      okt.innerHTML = `${hode}
        <ol class="av-velg">${BOKST.slice(0, t.antall).split("").map((b, i) => `<li><button type="button" data-b="${b}"
          class="${mitt === b ? "valgt " : ""}${t.fasit === b ? "rett" : t.fasit && mitt === b ? "feil" : ""}"${kan ? "" : " disabled"}>
          <span class="av-bokstav">${b}</span><span>${sp ? sp.alt[i] || "" : ""}</span></button></li>`).join("")}</ol>
        <p class="av-status" role="status">${status}</p>
        ${t.fasit && sp && sp.forklaring ? `<div class="av-forklaring">${sp.forklaring}</div>` : ""}`;
      for (const k of okt.querySelectorAll("[data-b]")) k.onclick = () => stem(k.dataset.b);
    }

    // Regnespørsmål: eleven skriver et tall i enheten som står ved feltet
    function tegnTall(sp, hode) {
      const mitt = hent(sessionStorage, nokkel());
      const kan = t.aapen && !t.fasit, enhet = enhetVis(sp);
      let status;
      if (t.fasit) {
        const v = mitt != null ? vurder(sp, mitt) : null;
        const fasit = `Fasit: <strong>${sp.fasit}</strong>.`;
        if (!v) status = fasit;
        else if (v.type === "riktig") status = `<strong>Riktig!</strong> Du svarte ${esc(visTall(sp, v.l))}.${v.sifOk ? "" : ` Dataene har ${sp.d.sif} gjeldende siffer, så svaret bør oppgis som ${sp.fasit.replace(/^.*? = /, "")}.`}`;
        else if (v.type === "feil") status = `Du svarte ${esc(visTall(sp, v.l))}. ${sp.d.feil[v.i][1]} ${fasit}`;
        else if (v.type === "ugyldig") status = `Svaret ditt kunne ikke leses som et tall. ${fasit}`;
        else status = `Du svarte ${esc(visTall(sp, v.l))}, som ikke er riktig. ${fasit}`;
      } else if (!t.aapen) status = mitt != null ? `Du svarte <strong>${esc(lest(sp, mitt))}</strong>. Avstemningen er stengt.` : "Venter på at læreren åpner for svar …";
      else status = mitt != null ? `Du svarte <strong>${esc(lest(sp, mitt))}</strong>. Du kan endre svaret til læreren stenger.` : t.runde === 2 ? "<strong>Ny runde!</strong> Diskuter med sidemannen og svar på nytt." : "Regn ut og skriv svaret.";
      const verdi = utkast[nokkel()] ?? mitt ?? "";
      okt.innerHTML = `${hode}
        <form class="av-tallsvar"${kan ? "" : " inert"}>
          <label for="av-tall">Svaret ditt${enhet ? ` i <strong>${esc(enhet)}</strong>` : ""}</label>
          <div class="av-tallfelt"><input id="av-tall" autocomplete="off" spellcheck="false" maxlength="40" placeholder="for eksempel 2,4 · 10^5" value="${esc(verdi)}"${kan ? "" : " disabled"}>
            ${enhet ? `<span class="av-enhet">${esc(enhet)}</span>` : ""}<button type="submit" class="knapp"${kan ? "" : " disabled"}>${mitt != null ? "Endre" : "Send"}</button></div>
          <p class="av-leses jk-dempet" aria-live="polite"></p>
        </form>
        <p class="av-status" role="status">${status}</p>
        ${t.fasit ? `<div class="av-forklaring">${sp.forklaring}</div>` : ""}`;
      const inn = $("av-tall"), leses = okt.querySelector(".av-leses");
      const oppdater = () => {
        utkast[nokkel()] = inn.value;
        leses.textContent = inn.value.trim() ? (OPPG.lesTall(inn.value) ? "Leses som " + lest(sp, inn.value) : "Skriv et tall, for eksempel 2,45 eller 3,1 · 10^4.") : "";
      };
      inn.addEventListener("input", oppdater);
      if (kan) oppdater();
      okt.querySelector(".av-tallsvar").onsubmit = (e) => {
        e.preventDefault();
        if (!OPPG.lesTall(inn.value)) { leses.textContent = "Skriv et tall, for eksempel 2,45 eller 3,1 · 10^4."; return; }
        stemTall(inn.value.trim());
      };
    }
    const lest = (sp, tekst) => { const l = OPPG.lesTall(tekst); return l ? visTall(sp, l) : tekst; };

    async function send(kall, verdi) {
      if (sendes) return;
      sendes = true;
      try {
        await kall();
        lagre(sessionStorage, nokkel(), verdi);
        delete utkast[nokkel()];
        melding("");
      } catch (err) {
        melding(err.message, "feil");
        t = await rpc("fl_status", { p_kode: kode }).catch(() => t);
      }
      sendes = false;
      tegn();
    }
    const stem = (b) => send(() => rpc("fl_stem", { p_kode: kode, p_elev: elevId, p_spm: t.spm, p_runde: t.runde, p_valg: b }), b);
    const stemTall = (x) => send(() => rpc("fl_stem_tall", { p_kode: kode, p_elev: elevId, p_spm: t.spm, p_runde: t.runde, p_tall: x }), x);

    const k = new URLSearchParams(location.search).get("k");
    skjema.hidden = false;
    if (k) { $("av-kode").value = k.toUpperCase(); bliMed(k); }
  }

  LAERER ? laerer() : elev();
})();
