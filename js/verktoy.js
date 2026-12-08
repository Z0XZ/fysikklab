// Verktøy i toppmenyen på alle sider. Lastes av js/tema.js, så sidene ikke trenger egne script-linjer.
//  - Søk i hele nettstedet. Indeksen sok.json lages av bygg/indeks.py.
//  - Vis for klassen: stor QR-kode og kort adresse til siden, for projektoren. På simuleringene kan innstillingene
//    (glidebrytere, valg og avkrysninger med id i figure.sim) tas med i lenken, for eksempel ?hoyde=0.45&masse-a=1.
//  - Innstillinger i adressen settes når siden lastes, så alle som åpner lenken, ser samme oppsett.
(function () {
  const ROT = window.FL_ROT || new URL("../", document.currentScript ? document.currentScript.src : location.href).href;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const IKON = {
    // Kalkulator: oppgavegeneratoren
    oppgaver: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 6.5h8v3H8z"/><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" stroke-width="2.4"/></svg>',
    sok: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
    qr: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2.5v2.5H14zM18 18h2v2h-2zM14 19.5h2M19 14v2.5"/></svg>',
  };
  // Parametre i adressen som andre skript leser, og som derfor ikke kan være navnet på en kontroll
  const RESERVERT = new Set(["fag", "test", "k"]);
  // Parametre som følger med lenken uendret (filtrene på oversiktssidene, testvisning). fag følger ikke med: hver bruker har sitt eget fagvalg.
  const BEHOLD = ["tema", "type", "test", "k", "o"];
  const UTDANNINGSVALG = /\/utdanningsvalg\//.test(location.pathname);

  // ---------- Innstillingene i simuleringene ----------
  function felter() {
    const ut = [];
    for (const el of document.querySelectorAll("figure.sim input, figure.sim select")) {
      if (el.type === "radio" ? !el.name : !el.id) continue;
      if (["button", "submit", "reset", "file", "hidden", "password"].includes(el.type)) continue;
      if (RESERVERT.has(el.type === "radio" ? el.name : el.id)) continue;
      ut.push(el);
    }
    return ut;
  }
  const standard = (el) => el.tagName === "SELECT"
    ? ([...el.options].find((o) => o.defaultSelected) || el.options[0] || {}).value
    : el.type === "checkbox" || el.type === "radio" ? el.defaultChecked : el.defaultValue;
  function innstillinger() {
    const p = new URLSearchParams();
    for (const el of felter()) {
      if (el.type === "radio") { if (el.checked && !el.defaultChecked) p.set(el.name, el.value); continue; }
      if (el.type === "checkbox") { if (el.checked !== el.defaultChecked) p.set(el.id, el.checked ? "1" : "0"); continue; }
      if (el.value !== standard(el)) p.set(el.id, el.value);
    }
    return p;
  }
  // Inntil tre runder: et valg (for eksempel et ferdig oppsett) kan endre andre kontroller, eller en glidebryter kan
  // sette valget tilbake til «eget oppsett». Hver runde setter bare kontrollene som ikke har verdien fra adressen.
  function settInnstillinger() {
    const p = new URLSearchParams(location.search);
    if (![...p.keys()].some((k) => !RESERVERT.has(k))) return;
    for (let runde = 0; runde < 3; runde++) if (!settEnRunde(p)) break;
  }
  function settEnRunde(p) {
    let endret = false;
    for (const el of felter()) {
      const navn = el.type === "radio" ? el.name : el.id;
      if (!p.has(navn)) continue;
      const v = p.get(navn);
      if (el.type === "radio") { if (el.value !== v || el.checked) continue; el.checked = true; }
      else if (el.type === "checkbox") { const på = v === "1" || v === "true"; if (el.checked === på) continue; el.checked = på; }
      else if (el.tagName === "SELECT") { if (![...el.options].some((o) => o.value === v)) continue; el.value = v; }
      else { if (el.value === v) continue; el.value = v; }   // glidebrytere og tallfelt holder selv verdien innenfor min og max
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      endret = true;
    }
    return endret;
  }

  // ---------- Felles dialog ----------
  function dialog(klasse, tittel) {
    const d = document.createElement("dialog");
    d.className = "fl-dialog " + klasse;
    d.setAttribute("aria-label", tittel);
    d.innerHTML = `<button type="button" class="fl-lukk" aria-label="Lukk">×</button>`;
    d.querySelector(".fl-lukk").onclick = () => d.close();
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });   // klikk utenfor
    document.body.append(d);
    return d;
  }

  // ---------- Vis for klassen ----------
  let qrLastet = null;
  function lastQR() {
    if (window.qrcode) return Promise.resolve();
    return qrLastet ||= new Promise((ok, feil) => {
      const s = document.createElement("script");
      s.src = ROT + "js/vendor/qrcode/qrcode.js";
      s.onload = ok; s.onerror = () => feil(new Error("Fikk ikke lastet QR-koden."));
      document.head.append(s);
    });
  }
  // QR-koden som SVG med hele moduler, så den blir skarp i alle størrelser
  function qrSvg(tekst) {
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
    const q = qrcode(0, "M");
    q.addData(tekst); q.make();
    const n = q.getModuleCount(), m = 4;
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    return `<svg class="fl-qr" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR-kode til siden"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }
  // Adressen uten https:// og .html, slik den er lettest å skrive av tavla
  function kortAdresse(url) {
    const u = new URL(url);
    let s = u.host + decodeURIComponent(u.pathname).replace(/\.html$/, "").replace(/\/index$/, "/");
    if (s.endsWith("/") && u.pathname !== "/") s = s.slice(0, -1);
    return s + (u.search ? decodeURIComponent(u.search) : "");
  }
  function lenke(medInnst) {
    const u = new URL(location.href);
    u.hash = "";
    u.pathname = u.pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
    const p = new URLSearchParams();
    const kontroller = new Set(felter().map((el) => (el.type === "radio" ? el.name : el.id)));
    for (const k of BEHOLD) if (u.searchParams.has(k) && !kontroller.has(k)) p.set(k, u.searchParams.get(k));
    if (medInnst) for (const [k, v] of innstillinger()) p.set(k, v);
    u.search = p.toString();
    // Lokalt (file:// eller localhost) vises adressen på fysikklab.no, så QR-koden kan testes
    if (u.protocol === "file:" || /^(localhost|127\.)/.test(u.hostname)) {
      const sti = u.pathname.slice(new URL(ROT).pathname.length);
      return "https://fysikklab.no/" + sti + u.search;
    }
    return u.href;
  }
  let visD = null;
  async function visForKlassen() {
    if (!visD) {
      visD = dialog("fl-vis", "Vis for klassen");
      visD.insertAdjacentHTML("beforeend", `<div class="fl-vis-innhold">
        <div class="fl-qr-ramme"></div>
        <div class="fl-vis-tekst">
          <p class="fl-vis-tittel"></p>
          <p class="fl-adresse"></p>
          <label class="fl-innst" hidden><input type="checkbox" checked> Ta med innstillingene i simuleringen</label>
          <p class="fl-vis-knapper"><button type="button" class="knapp lys liten fl-kopier">Kopier lenken</button> <span class="fl-kopiert" role="status"></span></p>
          <p class="fl-hint">Elevene skanner koden med kameraet på mobilen, eller skriver adressen.</p>
        </div></div>`);
      visD.querySelector(".fl-innst input").onchange = () => tegnVis();
      visD.querySelector(".fl-kopier").onclick = async () => {
        const st = visD.querySelector(".fl-kopiert");
        try { await navigator.clipboard.writeText(visD.dataset.url); st.textContent = "Kopiert!"; }
        catch (e) { st.textContent = visD.dataset.url; }
        setTimeout(() => { st.textContent = ""; }, 2500);
      };
    }
    const harInnst = [...innstillinger().keys()].length > 0;
    visD.querySelector(".fl-innst").hidden = !harInnst;
    visD.querySelector(".fl-vis-tittel").textContent = (document.querySelector("main h1") || document.querySelector("title") || {}).textContent || "";
    visD.showModal();
    try { await lastQR(); tegnVis(); }
    catch (e) { visD.querySelector(".fl-qr-ramme").textContent = e.message; }
  }
  function tegnVis() {
    const boks = visD.querySelector(".fl-innst");
    const url = lenke(!boks.hidden && boks.querySelector("input").checked);
    visD.dataset.url = url;
    // Linjeskift bare etter / ? og &, ikke midt i et ord
    visD.querySelector(".fl-adresse").innerHTML = esc(kortAdresse(url)).replace(/([/?]|&amp;)/g, "$1<wbr>");
    if (window.qrcode) visD.querySelector(".fl-qr-ramme").innerHTML = qrSvg(url);
  }

  // ---------- Søk ----------
  let indeks = null, sokD = null;
  const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9æøå]+/g, " ").trim();
  async function hentIndeks() {
    if (indeks) return indeks;
    const r = await fetch(ROT + "sok.json");
    if (!r.ok) throw new Error("Fant ikke søkeindeksen.");
    const d = await r.json();
    indeks = d.map((s) => ({ ...s, n: { t: norm(s.t), d: norm(s.d), s: norm(s.s + " " + s.tema), k: norm(s.k) } }));
    return indeks;
  }
  function poeng(side, ord) {
    let sum = 0;
    for (const o of ord) {
      let p = 0;
      const ord_ = (felt) => (" " + felt).includes(" " + o);   // ordet starter med søket
      if (ord_(side.n.t)) p += 10; else if (side.n.t.includes(o)) p += 6;
      if (ord_(side.n.s)) p += 4;
      if (ord_(side.n.k)) p += 3; else if (side.n.k.includes(o)) p += 1.5;
      if (ord_(side.n.d)) p += 2; else if (side.n.d.includes(o)) p += 1;
      if (!p) return 0;   // alle ordene må finnes
      sum += p;
    }
    const fag = window.Fag && window.Fag.hent();
    if (fag && side.f === fag.toUpperCase()) sum *= 1.15;
    return sum;
  }
  function visTreff() {
    const inp = sokD.querySelector("input"), ut = sokD.querySelector(".fl-treff");
    const ord = norm(inp.value).split(" ").filter((o) => o.length >= 2);
    if (!ord.length) { ut.innerHTML = `<li class="fl-tom">Skriv for eksempel «induksjon», «skrått kast» eller «python».</li>`; return; }
    const treff = indeks.map((s) => [poeng(s, ord), s]).filter(([p]) => p > 0).sort((a, b) => b[0] - a[0]).slice(0, 25);
    ut.innerHTML = treff.length ? treff.map(([, s], i) => `<li><a href="${esc(ROT + s.u)}"${i === 0 ? ' class="valgt"' : ""}>
        <span class="fl-treff-topp"><strong>${esc(s.t)}</strong><span class="fl-merke">${esc(s.s)}${s.f ? " · " + (s.f === "F1" ? "Fysikk 1" : "Fysikk 2") : ""}</span></span>
        <span class="fl-treff-tekst">${esc(s.d)}</span></a></li>`).join("")
      : `<li class="fl-tom">Ingen treff på «${esc(inp.value)}».</li>`;
  }
  async function apneSok() {
    if (!sokD) {
      sokD = dialog("fl-sok", "Søk på fysikklab.no");
      sokD.insertAdjacentHTML("beforeend", `<form role="search" class="fl-sok-skjema"><label class="fl-vh" for="fl-sok-felt">Søk på fysikklab.no</label>
        <input id="fl-sok-felt" type="search" placeholder="Søk i simuleringer, opplegg, begrepstester …" autocomplete="off" spellcheck="false"></form>
        <ul class="fl-treff" aria-live="polite"></ul>`);
      const inp = sokD.querySelector("input");
      inp.addEventListener("input", () => indeks && visTreff());
      sokD.querySelector("form").onsubmit = (e) => { e.preventDefault(); const a = sokD.querySelector(".fl-treff a.valgt"); if (a) location.href = a.href; };
      inp.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault();
        const a = [...sokD.querySelectorAll(".fl-treff a")]; if (!a.length) return;
        let i = a.findIndex((x) => x.classList.contains("valgt"));
        a.forEach((x) => x.classList.remove("valgt"));
        i = (i + (e.key === "ArrowDown" ? 1 : -1) + a.length) % a.length;
        a[i].classList.add("valgt"); a[i].scrollIntoView({ block: "nearest" });
      });
    }
    sokD.showModal();
    const inp = sokD.querySelector("input");
    inp.focus(); inp.select();
    try { await hentIndeks(); visTreff(); }
    catch (e) { sokD.querySelector(".fl-treff").innerHTML = `<li class="fl-tom">${esc(e.message)}</li>`; }
  }

  // ---------- Meld fra om feil (lenken i bunnteksten, funksjonen fl_meld_feil i Supabase) ----------
  const MELD_TYPER = [
    ["fysikk", "Feil i fysikken, et svar eller en fasit"],
    ["tekst", "Skrivefeil eller uklar tekst"],
    ["virker-ikke", "Noe virker ikke"],
    ["forslag", "Forslag til forbedring"],
    ["annet", "Annet"],
  ];
  let apiLastet = null;
  function lastApi() {
    if (typeof JK_API !== "undefined") return Promise.resolve();
    return apiLastet ||= new Promise((ok, feil) => {
      const s = document.createElement("script");
      s.src = ROT + "js/jk-api.js";
      s.onload = ok; s.onerror = () => { apiLastet = null; feil(new Error("Får ikke kontakt med serveren. Sjekk nettforbindelsen og prøv igjen.")); };
      document.head.append(s);
    });
  }
  // Hele adressen med innstillingene i simuleringen og oppgavesettet, men uten #, der det kan ligge nøkler
  function meldAdresse() {
    const u = new URL(location.href);
    u.hash = "";
    try { for (const [k, v] of innstillinger()) u.searchParams.set(k, v); } catch (e) { /* siden har ingen innstillinger */ }
    return u.href.slice(0, 5000);
  }
  function sideTittel() {
    const h1 = document.querySelector("main h1, h1");
    return ((h1 && h1.textContent) || document.title.replace(/\s+–\s+fysikklab\.no$/, "") || location.pathname).trim().slice(0, 200);
  }
  let meldD = null;
  function apneMeld(e) {
    if (e) e.preventDefault();
    if (!meldD) {
      meldD = dialog("fl-meld", "Meld fra om feil");
      meldD.insertAdjacentHTML("beforeend", `<form class="fl-meld-skjema" novalidate>
        <h2>Meld fra om feil</h2>
        <p class="fl-meld-side">Gjelder: <strong></strong></p>
        <fieldset><legend>Hva gjelder det?</legend>
          ${MELD_TYPER.map(([v, t], i) => `<label><input type="radio" name="fl-meld-type" value="${v}"${i === 0 ? " checked" : ""}> ${t}</label>`).join("")}
        </fieldset>
        <label for="fl-meld-tekst">Hva er galt?</label>
        <textarea id="fl-meld-tekst" rows="5" maxlength="2000" required placeholder="For eksempel: Fasiten på oppgave 3b ser feil ut. Jeg får 4,2 m/s."></textarea>
        <label for="fl-meld-kontakt">E-post <span class="fl-meld-valgfritt">(valgfritt, bare hvis du vil ha svar)</span></label>
        <input id="fl-meld-kontakt" type="email" maxlength="200" autocomplete="email">
        <label class="fl-meld-felle" aria-hidden="true">Ikke fyll ut <input name="nettside" tabindex="-1" autocomplete="off"></label>
        <p class="fl-meld-info">Adressen til siden og innstillingene du har valgt, sendes med, så feilen kan finnes igjen. Ingenting annet lagres. Elever trenger ikke skrive navn eller e-post.</p>
        <p class="fl-meld-melding" role="status"></p>
        <div class="fl-meld-knapper"><button type="submit" class="knapp">Send</button></div>
      </form>`);
      const f = meldD.querySelector("form");
      f.addEventListener("submit", async (ev) => {
        ev.preventDefault();
        const ut = f.querySelector(".fl-meld-melding"), send = f.querySelector('[type="submit"]');
        const tekst = f.querySelector("#fl-meld-tekst").value.trim();
        ut.className = "fl-meld-melding";
        if (f.nettside.value) { ut.textContent = "Takk! Meldingen er sendt."; return; }   // fella for roboter
        if (tekst.length < 5) { ut.textContent = "Skriv litt om hva som er galt."; ut.classList.add("feil"); f.querySelector("#fl-meld-tekst").focus(); return; }
        send.disabled = true; ut.textContent = "Sender …";
        try {
          await lastApi();
          await JK_API.rpc("fl_meld_feil", {
            p_type: f.querySelector('[name="fl-meld-type"]:checked').value,
            p_side: sideTittel(), p_adresse: meldAdresse(), p_tekst: tekst,
            p_kontakt: f.querySelector("#fl-meld-kontakt").value.trim() || null,
          });
          f.querySelector("#fl-meld-tekst").value = "";
          ut.textContent = "Takk! Meldingen er sendt.";
          ut.classList.add("ok");
        } catch (err) {
          ut.textContent = /fl_meld_feil|schema cache|404/.test(err.message) ? "Skjemaet er ikke slått på ennå. Prøv igjen senere." : err.message;
          ut.classList.add("feil");
        } finally { send.disabled = false; }
      });
    }
    meldD.querySelector(".fl-meld-side strong").textContent = sideTittel();
    const ut = meldD.querySelector(".fl-meld-melding");
    ut.textContent = ""; ut.className = "fl-meld-melding";
    meldD.showModal();
    meldD.querySelector("#fl-meld-tekst").focus();
  }
  function leggTilMeldLenke() {
    const bunn = document.querySelector(".bunn .ramme > span");
    if (!bunn || document.getElementById("meld-lenke")) return;
    const a = document.createElement("a");
    a.id = "meld-lenke"; a.href = "#"; a.textContent = "Meld fra om feil";
    a.onclick = apneMeld;
    bunn.append(" · ", a);
  }

  // ---------- Knappene i toppmenyen ----------
  function knapp(id, klasse, ikon, tekst, gjør) {
    const k = document.createElement("button");
    k.type = "button"; k.id = id; k.className = "tema-knapp verktoy-knapp " + klasse;
    k.innerHTML = ikon; k.title = tekst; k.setAttribute("aria-label", tekst);
    k.onclick = gjør;
    return k;
  }
  function start() {
    const tema = document.getElementById("tema-knapp");
    if (tema && !document.getElementById("sok-knapp")) {
      const foran = document.getElementById("tavle-knapp") || tema;
      if (!UTDANNINGSVALG) {
        // Oppgavegeneratoren som et ikon (en lenke, ikke en knapp)
        const a = document.createElement("a");
        a.id = "oppgaver-knapp"; a.className = "tema-knapp verktoy-knapp oppgaver-knapp";
        a.href = ROT + "oppgaver/"; a.innerHTML = IKON.oppgaver;
        a.title = "Oppgaver med nye tall hver gang"; a.setAttribute("aria-label", "Oppgaver med nye tall hver gang");
        if (/\/oppgaver\//.test(location.pathname)) a.setAttribute("aria-current", "page");
        foran.before(a);
      }
      if (!UTDANNINGSVALG) foran.before(knapp("sok-knapp", "sok-knapp", IKON.sok, "Søk på fysikklab.no (/)", apneSok));
      foran.before(knapp("vis-knapp", "vis-knapp", IKON.qr, "Vis for klassen: QR-kode og kort adresse til siden", visForKlassen));
      // «/» eller Ctrl/Cmd + K åpner søket
      if (!UTDANNINGSVALG) document.addEventListener("keydown", (e) => {
        const iFelt = e.target.closest && e.target.closest("input, textarea, select, [contenteditable]");
        if ((e.key === "/" && !iFelt && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
          e.preventDefault(); apneSok();
        }
      });
    }
    leggTilMeldLenke();
    // Innstillingene settes når simuleringen har startet
    if (document.readyState === "complete") setTimeout(settInnstillinger, 0);
    else window.addEventListener("load", () => setTimeout(settInnstillinger, 0));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();

  window.FL_VERKTOY = { innstillinger, lenke, kortAdresse, qrSvg, lastQR };
})();
