// Avstemning i klassen (fysikklab.no/avstemning). Samme fil for lærersiden (data-rolle="laerer") og elevsiden (data-rolle="elev").
// Serveren er funksjonene fl_* i Supabase (bygg/supabase/avstemning.sql), via JK_API.rpc i js/jk-api.js.
// Spørsmålene fra begrepstestene hentes fra sidene opplegg/begrep-*.html, så de bare finnes ett sted.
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
      };
    });
    return (testCache[test] = { tittel, sp });
  }

  // Avstemningen hentes på nytt hvert intervall, men ikke mens fanen er skjult
  function hvert(ms, gjør) {
    let t = null, stoppet = false;
    const kjør = async () => { if (stoppet) return; if (!document.hidden) await gjør().catch(() => {}); t = setTimeout(kjør, ms); };
    kjør();
    return () => { stoppet = true; clearTimeout(t); };
  }

  // Stolper for fordelingen. r = { "1": {A: 3}, "2": {...} }
  function stolper(antall, runder, fasit, alt, visTall) {
    const r1 = runder["1"] || {}, r2 = runder["2"];
    const sum = (r) => Object.values(r || {}).reduce((a, b) => a + b, 0);
    const n1 = sum(r1), n2 = sum(r2);
    return `<ol class="av-alt">${BOKST.slice(0, antall).split("").map((b, i) => {
      const a = r1[b] || 0, c = r2 ? r2[b] || 0 : null;
      const pst = (x, n) => (n ? Math.round((100 * x) / n) : 0);
      return `<li class="${fasit === b ? "rett" : ""}"><span class="av-bokstav">${b}</span>
        <span class="av-alt-tekst">${alt ? alt[i] || "" : ""}</span>
        ${visTall ? `<span class="av-stolper">
          <span class="av-stolpe${r2 ? " r1" : ""}"><span style="width:${pst(a, n1)}%"></span><em>${a} (${pst(a, n1)} %)</em></span>
          ${r2 ? `<span class="av-stolpe r2"><span style="width:${pst(c, n2)}%"></span><em>${c} (${pst(c, n2)} %)</em></span>` : ""}
        </span>` : ""}</li>`;
    }).join("")}</ol>`;
  }

  // ======================= Læreren =======================
  function laerer() {
    const start = $("av-start"), okt = $("av-okt");
    let s = hent(sessionStorage, "fl-avstemning");   // { kode, hemmelig, tilstand }
    let test = null, res = { runder: {}, elever: 0 }, visRes = false, stopp = null, qrSvg = "";
    const antallValg = start.querySelector(".av-antall-valg");
    $("av-test").onchange = () => { antallValg.hidden = $("av-test").value !== ""; };
    // Lenke fra en begrepstest: ?test=begrep-energi
    const fra = new URLSearchParams(location.search).get("test");
    if (fra && [...$("av-test").options].some((o) => o.value === fra)) $("av-test").value = fra;

    start.onsubmit = async (e) => {
      e.preventDefault();
      const knapp = start.querySelector("button"); knapp.disabled = true;
      try {
        const t = $("av-test").value || null;
        if (t) await hentTest(t);
        const r = await rpc("fl_ny_okt", { p_test: t, p_antall: t ? (await hentTest(t)).sp[0].alt.length : Number($("av-antall").value) });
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
      res = r; s.tilstand = r.tilstand;
    }

    async function vis() {
      start.hidden = true; okt.hidden = false;
      test = s.tilstand.test ? await hentTest(s.tilstand.test) : null;
      const url = "https://fysikklab.no/stem?k=" + s.kode;
      try { if (window.FL_VERKTOY) { await FL_VERKTOY.lastQR(); qrSvg = FL_VERKTOY.qrSvg(url); } } catch (e) { qrSvg = ""; }
      tegn();
      if (stopp) stopp();
      stopp = hvert(2000, async () => { await oppdaterRes(); tegnTall(); });
    }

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
          <span class="jk-dempet">Elever som kommer senere, kan bli med etter at du har startet.</span>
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
      const harR2 = t.runde === 2;
      okt.innerHTML = `<div class="av-panel">
        <div class="av-kode-boks">
          <button type="button" class="av-qr-liten" title="Vis QR-koden stort">${qrSvg}</button>
          <div><span class="av-ga-til">Gå til <strong>fysikklab.no/stem</strong></span>
            <span class="av-kode-tekst">Kode: <strong>${esc(t.kode)}</strong></span></div>
        </div>
        <div class="av-hode">
          <span>${test ? esc(test.tittel.replace(/^Begrepstest: /, "")) + " · " : ""}Spørsmål ${t.spm + 1}${n ? " av " + n : ""}${harR2 ? " · <strong>runde 2</strong>" : ""}</span>
          <span class="av-antall" aria-live="polite"></span>
        </div>
        ${sp ? `<div class="av-sporsmal">${sp.tekst}</div>` : `<p class="av-sporsmal av-eget">Vis spørsmålet på tavla. Elevene svarer med bokstavene.</p>`}
        <div class="av-resultat"></div>
        ${t.fasit && sp && sp.forklaring ? `<div class="av-forklaring"><strong>Riktig svar: ${t.fasit}.</strong> ${sp.forklaring}</div>` : ""}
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
      tegnTall();
      okt.querySelector(".av-qr-liten").onclick = storQR;
      kobleKnapper(t, sp);
    }
    function kobleKnapper(t, sp) {
      for (const k of okt.querySelectorAll("[data-g]")) {
        const g = k.dataset.g;
        if (g === "antall") { k.onchange = () => styr({ antall: Number(k.value) }); continue; }
        k.onclick = () => {
          if (g === "start") { visRes = false; styr({ startet: true, spm: 0, runde: 1, aapen: true, fasit: null, ...(test ? { antall: test.sp[0].alt.length } : {}) }); }
          if (g === "aapen") styr({ aapen: !t.aapen });
          if (g === "vis") { visRes = !visRes; tegn(); }
          if (g === "runde") { visRes = false; styr({ runde: 2, aapen: true, fasit: null }); }
          if (g === "fasit") { visRes = true; styr({ fasit: sp.riktig, aapen: false }); }
          if (g === "forrige" || g === "neste") {
            const ny = t.spm + (g === "neste" ? 1 : -1);
            visRes = false;
            styr({ spm: ny, runde: 1, aapen: true, fasit: null, ...(test ? { antall: test.sp[ny].alt.length } : {}) });
          }
          if (g === "fullskjerm") {
            const el = okt.querySelector(".av-panel");
            if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen();
          }
          if (g === "avslutt" && confirm("Avslutte avstemningen? Elevene kan ikke svare mer.")) {
            styr({ aapen: false }); if (stopp) stopp();
            lagre(sessionStorage, "fl-avstemning", null); s = null;
            okt.hidden = true; okt.innerHTML = ""; start.hidden = false;
          }
        };
      }
    }
    function tegnTall() {
      if (!s) return;
      const t = s.tilstand, sp = test ? test.sp[t.spm] : null;
      const r1 = res.runder["1"] || {}, r2 = res.runder["2"] || {};
      const n1 = Object.values(r1).reduce((a, b) => a + b, 0), n2 = Object.values(r2).reduce((a, b) => a + b, 0);
      const med = res.elever || 0;
      const d = okt.querySelector(".av-deltakere");
      if (d) d.innerHTML = med ? `<strong>${med}</strong> ${med === 1 ? "elev er med" : "elever er med"}` : "Venter på elevene …";
      const av = (n) => (med ? `${n} av ${med} har svart` : `${n} svar`);
      const el = okt.querySelector(".av-antall");
      if (el) el.innerHTML = `${t.runde === 2 ? `Runde 1: ${n1} svar · runde 2: <strong>${av(n2)}</strong>` : `<strong>${av(n1)}</strong>`}${t.aapen ? ' <span class="av-aapen">● åpen</span>' : " · stengt"}`;
      const r = okt.querySelector(".av-resultat");
      if (r) r.innerHTML = stolper(t.antall, res.runder, t.fasit, sp ? sp.alt : null, visRes || !!t.fasit)
        + (t.runde === 2 && (visRes || t.fasit) ? '<p class="av-tegnforklaring"><span class="r1"></span> før diskusjonen <span class="r2"></span> etter diskusjonen</p>' : "");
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
        test = t.test ? await hentTest(t.test).catch(() => null) : null;
        skjema.hidden = true; okt.hidden = false;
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
          <div class="av-venter"><p class="av-venter-stor">Du er med!</p><p>Vent til læreren starter. Spørsmålet kommer opp her av seg selv.</p></div>`;
        return;
      }
      const sp = test ? test.sp[t.spm] : null;
      const mitt = hent(sessionStorage, nokkel());
      const kan = t.aapen && !t.fasit;
      let status;
      if (t.fasit) status = mitt ? (mitt === t.fasit ? `<strong>Riktig!</strong> Du svarte ${mitt}.` : `Riktig svar er <strong>${t.fasit}</strong>. Du svarte ${mitt}.`) : `Riktig svar er <strong>${t.fasit}</strong>.`;
      else if (!t.aapen) status = mitt ? `Du svarte <strong>${mitt}</strong>. Avstemningen er stengt.` : "Venter på at læreren åpner for svar …";
      else status = mitt ? `Du svarte <strong>${mitt}</strong>. Du kan endre svaret til læreren stenger.` : t.runde === 2 ? "<strong>Ny runde!</strong> Diskuter med sidemannen og svar på nytt." : "Velg ett svar.";
      okt.innerHTML = `<p class="av-hode"><span>Spørsmål ${t.spm + 1}${test ? " av " + test.sp.length : ""}${t.runde === 2 ? " · runde 2" : ""}</span><span class="jk-dempet">Kode ${esc(kode)}</span></p>
        ${sp ? `<div class="av-sporsmal">${sp.tekst}</div>` : '<p class="av-sporsmal av-eget">Se spørsmålet på tavla.</p>'}
        <ol class="av-velg">${BOKST.slice(0, t.antall).split("").map((b, i) => `<li><button type="button" data-b="${b}"
          class="${mitt === b ? "valgt " : ""}${t.fasit === b ? "rett" : t.fasit && mitt === b ? "feil" : ""}"${kan ? "" : " disabled"}>
          <span class="av-bokstav">${b}</span><span>${sp ? sp.alt[i] || "" : ""}</span></button></li>`).join("")}</ol>
        <p class="av-status" role="status">${status}</p>
        ${t.fasit && sp && sp.forklaring ? `<div class="av-forklaring">${sp.forklaring}</div>` : ""}`;
      for (const k of okt.querySelectorAll("[data-b]")) k.onclick = () => stem(k.dataset.b);
    }

    async function stem(b) {
      if (sendes) return;
      sendes = true;
      try {
        await rpc("fl_stem", { p_kode: kode, p_elev: elevId, p_spm: t.spm, p_runde: t.runde, p_valg: b });
        lagre(sessionStorage, nokkel(), b);
        melding("");
      } catch (err) {
        melding(err.message, "feil");
        t = await rpc("fl_status", { p_kode: kode }).catch(() => t);
      }
      sendes = false;
      tegn();
    }

    const k = new URLSearchParams(location.search).get("k");
    skjema.hidden = false;
    if (k) { $("av-kode").value = k.toUpperCase(); bliMed(k); }
  }

  LAERER ? laerer() : elev();
})();
