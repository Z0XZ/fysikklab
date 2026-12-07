// Joulekalenderen: påmelding, lukene, innlevering av svar og poengtavlen. Serverkallene ligger i jk-api.js.
(function () {
  const app = document.getElementById("jk-app");
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const TEST = new URLSearchParams(location.search).has("test");
  const FAGNAVN = { F1: "Fysikk 1", F2: "Fysikk 2", TEST: "Test" };
  const BOKST = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const lagre = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* privat vindu */ } };
  const hent = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  let klasser = [];                  // alle klassene som er logget inn i denne nettleseren: { kode, fag, lagnavn, skole }
  let valgt = {};                    // fag → koden til klassen som leverer i det faget (når det er flere)
  // Skole, navn og e-post fra forrige påmelding, så de slipper å skrives på nytt
  let forrige = {};
  try { forrige = JSON.parse(hent("jk-laerer") || "{}"); } catch (e) { forrige = {}; }
  let fag = hent("jk-fag") || "F1";
  const iFag = () => klasser.filter((k) => k.fag === fag);
  const klasse = () => { const k = iFag(); return k.find((x) => x.kode === valgt[fag]) || k[0] || null; };
  function lagreKlasser() { lagre("jk-koder", JSON.stringify(klasser.map((k) => k.kode))); lagre("jk-valgt", JSON.stringify(valgt)); }
  function leggTil(k) { klasser = klasser.filter((x) => x.kode !== k.kode).concat(k); valgt[k.fag] = k.kode; lagreKlasser(); }
  let kal = null, aapen = null;      // kalenderdata og nummeret på luka som vises
  let stat = null;                   // hvordan alle klassene svarte på lukene der fristen er ute (jk_statistikk)

  // ---------- Tall og datoer ----------
  const datoF = new Intl.DateTimeFormat("nb-NO", { timeZone: "Europe/Oslo", weekday: "long", day: "numeric", month: "long" });
  const klF = new Intl.DateTimeFormat("nb-NO", { timeZone: "Europe/Oslo", hour: "2-digit", minute: "2-digit" });
  const dato = (t) => datoF.format(new Date(t));
  const datoKl = (t) => dato(t) + " kl. " + klF.format(new Date(t)).replace(":", ".");

  function tall(x) {
    if (x == null || !isFinite(x)) return "";
    const a = Math.abs(x);
    if (a !== 0 && (a < 1e-3 || a >= 1e7)) {
      const n = Math.floor(Math.log10(a)), m = x / 10 ** n;
      return tall(Number(m.toPrecision(4))) + "·10<sup>" + String(n).replace("-", "−") + "</sup>";
    }
    return new Intl.NumberFormat("nb-NO", { maximumSignificantDigits: 10 }).format(x).replace("-", "−");
  }
  const poengT = (p) => new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 1 }).format(p);

  // Leser 3,58 · 3.58 · 86 400 · 3,2e5 · 3,2·10^5 · 3,2*10^-5 · 10^5
  function lesTall(s) {
    const t = s.trim().replace(/[\s  ]/g, "").replace(/[−–]/g, "-").replace(/,/g, ".").replace(/[{}]/g, "");
    if (!t) return null;
    let m = t.match(/^([-+]?(?:\d+\.?\d*|\.\d+))(?:[eE]([-+]?\d+)|[·*×xX⋅]10\^\(?([-+]?\d+)\)?)?$/);
    if (m) return Number(m[1] + "e" + (m[2] ?? m[3] ?? "0"));
    m = t.match(/^([-+]?)10\^\(?([-+]?\d+)\)?$/);
    return m ? Number(m[1] + "1e" + m[2]) : NaN;
  }

  // Antall gjeldende siffer som [minst, flest], som jk_siffer i databasen. «1300» gir [4, 4] og «1,3·10^3» gir [2, 2].
  function siffer(s) {
    const t = String(s ?? "").replace(/[\s  ]/g, "").replace(/,/g, ".");
    if (/^[-+−–]?10\^/.test(t)) return [1, 1];
    const m = t.match(/^[-+−–]?(\d+\.?\d*|\.\d+)/);
    if (!m) return null;
    if (m[1].includes(".")) { const d = m[1].replace(".", "").replace(/^0+/, ""); return d ? [d.length, d.length] : null; }
    const d = m[1].replace(/^0+/, "");
    return d ? [d.length, d.length] : null;
  }
  const sifferTekst = (n) => n[0] === n[1] ? `${n[0]} gjeldende siffer` : `${n[0]}–${n[1]} gjeldende siffer`;
  // Fasiten avrundet til n gjeldende siffer, med tierpotens når nullene ellers ville vært tvetydige
  function avrundet(x, n) {
    const s = x.toPrecision(n);
    const m = s.match(/^(-?[\d.]+)e([-+]\d+)$/);
    if (m) return m[1].replace(".", ",") + "·10<sup>" + String(Number(m[2])).replace("-", "−") + "</sup>";
    return s.replace(".", ",").replace("-", "−");
  }

  // ---------- Meldinger ----------
  function melding(tekst, type) {
    const m = $("jk-melding");
    m.textContent = tekst; m.className = "jk-melding" + (type ? " " + type : ""); m.hidden = !tekst;
  }

  // ---------- Klassen ----------
  function visKlasse(nyKode) {
    const b = $("jk-klasse");
    const ny = nyKode && klasser.find((k) => k.kode === nyKode);
    const skjema = `
      <div class="jk-to">
        <form id="jk-inn" class="jk-skjema">
          <h2>${klasser.length ? "Logg inn med en kode" : "Har klassen en kode?"}</h2>
          <label>Klassekode <input name="kode" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE-FGHJK" required></label>
          <button class="knapp" type="submit">Logg inn</button>
        </form>
        <form id="jk-pamelding" class="jk-skjema">
          <h2>${klasser.length ? "Meld på en klasse til" : "Meld på klassen"}</h2>
          <label>Fag <select name="fag" required>
            <option value="F1">Fysikk 1</option><option value="F2">Fysikk 2</option>${TEST ? '<option value="TEST">Test</option>' : ""}
          </select></label>
          <label>Lagnavn (vises på poengtavlen) <input name="lagnavn" maxlength="40" required></label>
          <label>Skole <input name="skole" maxlength="80" autocomplete="organization" required></label>
          <label>Navnet ditt <input name="laerer" maxlength="80" autocomplete="name" required></label>
          <label>E-post <input name="epost" type="email" maxlength="120" autocomplete="email" required></label>
          <label class="jk-avkryss"><input type="checkbox" name="ok" required> Jeg har lest <a href="#personvern">personvernet</a> nederst på siden.</label>
          <button class="knapp" type="submit">Meld på</button>
        </form>
      </div>`;
    b.innerHTML = `
      ${ny ? `<div class="jk-ny-kode"><p>${esc(ny.lagnavn)} er påmeldt i ${FAGNAVN[ny.fag]}. Klassekoden er</p><p class="jk-kode">${esc(ny.kode)}</p>
        <p>Skriv ned koden. Du trenger den for å levere svar fra en annen datamaskin eller nettleser. Den er lagret i denne nettleseren.</p>
        ${ny.godkjent === false ? `<p><strong>Klassen må godkjennes før du ser oppgavene.</strong> Påmeldingene godkjennes for hånd, så elever ikke kan melde seg på selv og se oppgavene på forhånd. Når klassen er godkjent, ser du oppgavene her når du er logget inn.</p>` : ""}
        <p>Ikke del koden med elevene. Med koden kan man se oppgavene før timen.</p></div>` : ""}
      ${klasser.length ? `<div class="jk-innlogget"><h2>Klassene dine</h2><ul>${klasser.map((k) => `<li>
        <span><strong>${esc(k.lagnavn)}</strong> · ${esc(k.skole)} · ${FAGNAVN[k.fag]}</span>
        <span class="jk-dempet">Kode <code>${esc(k.kode)}</code>${k.godkjent === false ? " · venter på godkjenning" : ""}</span>
        <button type="button" class="knapp lys liten" data-ut="${esc(k.kode)}" aria-label="Logg ut ${esc(k.lagnavn)}">Logg ut</button></li>`).join("")}</ul>
        <details class="jk-flere"><summary>Legg til en klasse til</summary>${skjema}</details></div>` : skjema}`;
    for (const k of b.querySelectorAll("[data-ut]")) k.onclick = () => {
      klasser = klasser.filter((x) => x.kode !== k.dataset.ut); lagreKlasser();
      if (!klasser.length) { forrige = {}; lagre("jk-laerer", null); } visKlasse(); visHvem(); lastKalender();
    };
    const p = $("jk-pamelding");
    p.fag.value = fag in FAGNAVN && (fag !== "TEST" || TEST) ? fag : "F1";
    const sist = klasser[klasser.length - 1] || {};   // klasser logget inn med kode har også navn og e-post
    for (const n of ["skole", "laerer", "epost"]) { const v = forrige[n] || sist[n]; if (v) p[n].value = v; }
    const ferdig = (k, nyKode) => { leggTil(k); visKlasse(nyKode); melding(""); velgFag(k.fag); };
    $("jk-inn").onsubmit = async (e) => {
      e.preventDefault();
      const knapp = e.target.querySelector("button");
      knapp.disabled = true;
      try { ferdig(await JK_API.klasse(e.target.kode.value)); }
      catch (err) { melding(err.message, "feil"); knapp.disabled = false; }
    };
    p.onsubmit = async (e) => {
      e.preventDefault();
      const knapp = p.querySelector("button[type=submit]");
      knapp.disabled = true;
      try {
        const k = await JK_API.meldPa({ fag: p.fag.value, lagnavn: p.lagnavn.value, skole: p.skole.value, laerer: p.laerer.value, epost: p.epost.value });
        forrige = { skole: p.skole.value.trim(), laerer: p.laerer.value.trim(), epost: p.epost.value.trim() };
        lagre("jk-laerer", JSON.stringify(forrige));
        ferdig(k, k.kode);
      } catch (err) { melding(err.message, "feil"); knapp.disabled = false; }
    };
  }

  // Har du flere klasser i samme fag, velger du her hvem som leverer
  function visHvem() {
    const ut = $("jk-hvem"), k = iFag();
    if (k.length < 2) { ut.hidden = true; ut.innerHTML = ""; return; }
    ut.hidden = false;
    ut.innerHTML = `<label>Klasse <select>${k.map((x) => `<option value="${esc(x.kode)}"${x === klasse() ? " selected" : ""}>${esc(x.lagnavn)}</option>`).join("")}</select></label>
      <span class="jk-dempet">Svarene du leverer, gjelder klassen som er valgt her.</span>`;
    ut.querySelector("select").onchange = (e) => { valgt[fag] = e.target.value; lagreKlasser(); melding(""); lastKalender(); };
  }

  // ---------- Faner ----------
  function velgFag(f) {
    fag = f; lagre("jk-fag", f); aapen = null;
    for (const k of app.querySelectorAll("[data-fag]")) k.setAttribute("aria-selected", String(k.dataset.fag === f));
    visHvem(); lastKalender();
  }

  // ---------- Kalenderen ----------
  async function lastKalender() {
    const fagNa = fag;
    $("jk-luker").setAttribute("aria-busy", "true");
    try {
      const [k, t] = await Promise.all([JK_API.kalender(fag, klasse()?.kode), JK_API.poengtavle(fag)]);
      if (fagNa !== fag) return;
      kal = k;
      // Statistikken er et tillegg: feiler den (for eksempel før jk_statistikk er lagt inn), vises siden uten den
      stat = k.luker.some((l) => l.status === "ferdig") ? await JK_API.statistikk(fag).catch(() => null) : null;
      if (fagNa !== fag) return;
      const kl = klasse();   // er klassen blitt godkjent siden siden ble lastet?
      if (kl && k.tilgang && (k.tilgang === "godkjent") !== (kl.godkjent !== false)) { kl.godkjent = k.tilgang === "godkjent"; visKlasse(); }
      visLuker(); visLuke(); visTavle(t);
    } catch (err) { melding(err.message, "feil"); }
    $("jk-luker").removeAttribute("aria-busy");
  }

  function lukeStatus(l) {
    if (l.status === "stengt") return { kl: "stengt", tekst: "Åpner " + dato(l.aapner) };
    const n = l.oppgaver.length, lev = l.oppgaver.filter((o) => o.svar).length;
    if (l.status === "aapen") {
      const merke = kal.tilgang === "venter" ? "Venter på godkjenning" : klasse() && n ? (lev === n ? "Levert ✓" : lev ? `Levert ${lev} av ${n}` : "Ikke levert") : "";
      return { kl: lev === n && n ? "levert" : "aapen", tekst: "Åpen til " + datoKl(l.frist), merke };
    }
    // innlevering: 1 innleveringspoeng når klassen leverte luka (fra jk_kalender, null uten klassekode)
    const inn = l.innlevering != null && l.oppgaver.length ? 1 : 0;
    const sum = l.oppgaver.reduce((s, o) => s + (o.poeng || 0), 0) + (l.innlevering || 0), maks = l.oppgaver.reduce((s, o) => s + Number(o.maks), 0) + inn;
    return { kl: "ferdig", tekst: "Fasit er klar", merke: klasse() ? `${poengT(sum)} av ${poengT(maks)} poeng` : "" };
  }

  function visLuker() {
    const ut = $("jk-luker");
    if (!kal.luker.length) { ut.innerHTML = `<p class="jk-dempet">Lukene for ${FAGNAVN[fag]} er ikke lagt inn ennå.</p>`; return; }
    ut.innerHTML = kal.luker.map((l) => {
      const s = lukeStatus(l);
      return `<button type="button" class="jk-rute ${s.kl}${aapen === l.nr ? " valgt" : ""}" data-nr="${l.nr}" ${l.status === "stengt" ? "disabled" : ""}
        aria-pressed="${aapen === l.nr}">
        <span class="jk-nr">${l.nr}</span>
        <span class="jk-tittel">${esc(l.tittel) || (l.status === "stengt" ? "Ikke åpnet" : "Luke " + l.nr)}</span>
        <span class="jk-status">${s.tekst}</span>
        ${s.merke ? `<span class="jk-merke">${s.merke}</span>` : ""}
      </button>`;
    }).join("");
    for (const r of ut.querySelectorAll(".jk-rute")) r.onclick = () => {
      aapen = aapen === Number(r.dataset.nr) ? null : Number(r.dataset.nr);
      visLuker(); visLuke();
      if (aapen) $("jk-luke").scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }

  // ---------- Én luke ----------
  function svarTekst(o, s) {
    if (!s) return "<em>ikke levert</em>";
    if (o.type === "tall") return (s.tekst ? esc(s.tekst) : tall(s.verdi)) + (o.enhet ? " " + esc(o.enhet) : "");
    if (o.type === "flervalg" || o.type === "enkeltvalg") return s.valgt.length ? s.valgt.slice().sort().join(", ") : "ingen valgt";
    return s.rekkefolge.join(" → ");
  }
  // Forklarer trekket når svaret har feil antall gjeldende siffer (samme regel som jk_poeng)
  // Forklarer trekket for gjeldende siffer (samme regler som jk_poeng i Supabase)
  function sifferMerknad(o) {
    if (o.type !== "tall" || !o.svar || !o.siffer || !o.siffer.length || !o.poeng || o.poeng >= o.maks) return "";
    const n = siffer(o.svar.tekst || o.svar.verdi), x = Number(o.svar.verdi), f = o.fasit.verdi;
    const krav = o.siffer.length === 1 ? String(o.siffer[0]) : o.siffer.slice(0, -1).join(", ") + " eller " + o.siffer.at(-1);
    const en = poengT(o.maks / 10), merk = (t) => ` <span class="jk-dempet">(${t})</span>`;
    const kf = kjentFeil(o);
    if (kf && o.poeng === Math.round(o.maks * kf.poeng / 10 * 10) / 10 - (o.siffer.includes(kf.i) ? 0 : o.maks / 10)) {
      return o.siffer.includes(kf.i) ? "" : merk(`${sifferTekst([kf.i, kf.i])} i stedet for ${krav}. Det gir ${en} poeng i trekk.`);
    }
    if (!n || !x || !f) return merk(`ukjent antall gjeldende siffer. Det gir ${poengT(o.maks / 5)} poeng i trekk.`);
    const rett = (i) => Math.abs(x - Number(f.toPrecision(i))) <= Math.abs(f) * 1e-9 || (i >= 7 && Math.abs(x - f) <= Math.abs(f) * 1e-6);
    let i = n[0];
    for (let k = n[0]; k <= n[1]; k++) if (o.siffer.includes(k)) i = k;   // velg tolkningen med godkjent antall siffer
    const ok = o.siffer.includes(i);
    if (ok && rett(i)) return "";
    if (rett(i)) return merk(`riktig verdi, men ${sifferTekst([i, i])} i stedet for ${krav}. Det gir ${en} poeng i trekk.`);
    if (ok) return merk(`svaret er ikke fasiten riktig avrundet. Det gir ${en} poeng i trekk i tillegg til avviket.`);
    return merk(`svaret har ${sifferTekst([i, i])} i stedet for ${krav}, og det er ikke fasiten riktig avrundet. Det gir ${poengT(o.maks / 5)} poeng i trekk i tillegg til avviket.`);
  }
  // Den kjente feilen svaret stemmer med, og antallet siffer som ga treffet (samme regel som jk_poeng i Supabase)
  function kjentFeil(o) {
    if (o.type !== "tall" || !o.svar || !o.kjente_feil || !o.kjente_feil.length) return null;
    const n = siffer(o.svar.tekst || o.svar.verdi), x = Number(o.svar.verdi);
    if (!n || !x) return null;
    for (let i = Math.max(2, n[0]); i <= n[1]; i++) {
      const k = o.kjente_feil.find((e) => e.verdi && Math.abs(x - e.verdi) <= 0.5 * 10 ** (Math.floor(Math.log10(Math.abs(x))) - i + 1) + Math.abs(e.verdi) * 1e-6);
      if (k) return { ...k, i };
    }
    return null;
  }
  function feilMerknad(o, egen) {
    const k = egen && o.poeng < o.maks ? kjentFeil(o) : null;
    return k ? `<p class="jk-feilmerknad"><strong>Mulig feil:</strong> Svaret deres stemmer med det man får ved ${esc(k.tekst)}.</p>` : "";
  }
  // «Slik svarte klassene»: fordelingen på alternativene, eller full pott og kjente feil for tallsvar.
  // Vises først når minst 3 klasser har levert, så ingen kan regne seg fram til hva én annen klasse svarte.
  function statistikk(o, egen) {
    const s = stat && stat.oppgaver && stat.oppgaver[o.id];
    if (!s || s.levert < 3) return "";
    const pst = (n) => Math.round((100 * n) / s.levert);
    const rad = (navn, n, rett, deres) => `<li${rett ? ' class="rett"' : ""}><span class="jk-stat-navn">${navn}${deres ? ' <span class="jk-stat-dere">dere</span>' : ""}</span>
      <span class="jk-stat-bar" aria-hidden="true"><span style="width:${pst(n)}%"></span></span><span class="jk-stat-tall">${n} <span class="jk-dempet">(${pst(n)} %)</span></span></li>`;
    let rader = "";
    if (o.type === "enkeltvalg" || o.type === "flervalg") {
      rader = o.alternativer.map((a, i) => rad(BOKST[i], (s.valg && s.valg[BOKST[i]]) || 0, o.fasit.riktige.includes(BOKST[i]), egen && o.svar && o.svar.valgt.includes(BOKST[i]))).join("");
    } else if (o.type === "tall") {
      const kf = egen && o.poeng < o.maks ? kjentFeil(o) : null;
      rader = rad("Full pott", s.fullt, true, egen && o.svar && o.poeng >= o.maks)
        + (o.kjente_feil || []).map((k, i) => (s.kjente && s.kjente[i] ? rad("Ved " + esc(k.tekst), s.kjente[i], false, kf && kf.verdi === k.verdi) : "")).join("")
        + (s.andre ? rad("Andre svar", s.andre, false, egen && o.svar && o.poeng < o.maks && !kf) : "");
    } else {
      rader = rad("Full pott", s.fullt, true) + (s.levert > s.fullt ? rad("Ikke full pott", s.levert - s.fullt, false) : "");
    }
    return `<div class="jk-stat"><p class="jk-stat-topp"><strong>Slik svarte klassene</strong> <span class="jk-dempet">${s.levert} klasser leverte, snitt ${poengT(s.snitt)} av ${poengT(o.maks)} poeng</span></p>
      <ul>${rader}</ul></div>`;
  }
  function fasitTekst(o) {
    if (o.type === "tall" && o.siffer && o.siffer.length && o.fasit.verdi) {
      const e = o.enhet ? " " + esc(o.enhet) : "";
      return avrundet(o.fasit.verdi, Math.max(...o.siffer)) + e + ` <span class="jk-dempet">(uavrundet ${tall(Number(o.fasit.verdi.toPrecision(5)))}${e})</span>`;
    }
    if (o.type === "tall") return tall(o.fasit.verdi) + (o.enhet ? " " + esc(o.enhet) : "");
    if (o.type === "flervalg") return o.fasit.riktige.join(", ");
    if (o.type === "enkeltvalg") return `${o.fasit.riktige[0]} <span class="jk-dempet">(${esc(o.alternativer[BOKST.indexOf(o.fasit.riktige[0])] || "")})</span>`;
    return o.fasit.rekkefolge.join(" → ");
  }

  // Quizspørsmål (enkeltvalg) heter «Spørsmål n», andre deler «Del n»
  const delNavn = (o) => `${o.type === "enkeltvalg" ? "Spørsmål" : "Del"} ${o.del}${o.tekst ? ": " + esc(o.tekst) : ""}`;

  function delSkjema(o, kanSvare) {
    const dis = kanSvare ? "" : "disabled";
    const s = o.svar;
    if (o.type === "tall") {
      const verdi = s ? (s.tekst || String(s.verdi).replace(".", ",")) : "";
      return `<div class="jk-tallfelt"><input type="text" inputmode="decimal" autocomplete="off" data-id="${o.id}" value="${esc(verdi)}" ${dis}
        aria-label="Svar på del ${o.del}${o.enhet ? " i " + esc(o.enhet) : ""}"> <span>${esc(o.enhet)}</span></div>
        <p class="jk-tolkning" data-for="${o.id}" aria-live="polite"></p>
        ${kanSvare ? `<p class="jk-dempet jk-hint">Svar med riktig antall gjeldende siffer. Du kan bruke tierpotenser, for eksempel 2,4·10^5.</p>` : ""}`;
    }
    if (o.type === "enkeltvalg") {
      return `<ul class="jk-valg jk-valg-liste">${o.alternativer.map((a, i) => `<li><label><input type="radio" name="jk-ev-${o.id}" data-id="${o.id}" value="${BOKST[i]}"
        ${s && s.valgt.includes(BOKST[i]) ? "checked" : ""} ${dis}> <b>${BOKST[i]}</b> ${esc(a)}</label></li>`).join("")}</ul>`;
    }
    if (o.type === "flervalg") {
      return `<ul class="jk-valg">${o.alternativer.map((a, i) => `<li><label><input type="checkbox" data-id="${o.id}" value="${BOKST[i]}"
        ${s && s.valgt.includes(BOKST[i]) ? "checked" : ""} ${dis}> <b>${BOKST[i]}</b> ${esc(a)}</label></li>`).join("")}</ul>`;
    }
    const rek = s ? s.rekkefolge : o.alternativer.map((_, i) => BOKST[i]);
    return `<ol class="jk-rangering" data-id="${o.id}">${rek.map((b) => `<li data-b="${b}"><span><b>${b}</b> ${esc(o.alternativer[BOKST.indexOf(b)])}</span>
      <span class="jk-pil"><button type="button" class="knapp lys liten" data-opp ${dis} aria-label="Flytt ${b} opp">↑</button><button type="button" class="knapp lys liten" data-ned ${dis} aria-label="Flytt ${b} ned">↓</button></span></li>`).join("")}</ol>`;
  }

  function visLuke() {
    const ut = $("jk-luke");
    const l = kal && kal.luker.find((x) => x.nr === aapen);
    if (!l || l.status === "stengt") { ut.hidden = true; ut.innerHTML = ""; return; }
    ut.hidden = false;
    const egen = Boolean(klasse()), kanSvare = egen && l.status === "aapen";
    const bilder = l.bilder.map((b, i) => `<a href="${esc(b)}" target="_blank" rel="noopener"><img src="${esc(b)}" alt="Oppgaveteksten til luke ${l.nr}${l.bilder.length > 1 ? ", side " + (i + 1) : ""}" loading="lazy"></a>`).join("");
    let html = `<h2>Luke ${l.nr}${l.tittel ? ": " + esc(l.tittel) : ""}</h2>
      <p class="jk-dempet">${l.status === "aapen" ? "Frist " + datoKl(l.frist) + ". Svaret kan endres fram til fristen." : "Fristen var " + datoKl(l.frist) + "."}</p>
      ${(l.innhold || l.bilder.length) && window.JK_UTSKRIFT ? `<p class="jk-utskrift"><button type="button" class="knapp lys liten" id="jk-pdf">Skriv ut / lagre som PDF</button>
        <span class="jk-dempet">${l.oppgaver.some((o) => o.type === "enkeltvalg") ? "Spørsmålene med avkrysningsbokser, til å dele ut i timen." : "Ett A4-ark med oppgaven og en svarlinje, til å dele ut i timen."}</span></p>` : ""}
      ${l.innhold ? (l.status === "ferdig" ? `<details class="jk-oppgavetekst"><summary>Vis oppgaveteksten</summary><div class="jk-innhold">${l.innhold}</div></details>` : `<div class="jk-innhold">${l.innhold}</div>`) : ""}
      ${bilder ? `<div class="jk-bilder">${bilder}</div>` : ""}`;
    // innhold er HTML som bare kan skrives i databasen av deg (via Supabase-dashbordet), så den settes inn som den er

    if (l.status === "ferdig") {
      html += `<div class="jk-fasit">${l.oppgaver.map((o) => `<div class="jk-del">
        <h3>${delNavn(o)}</h3>
        <dl><dt>Fasit</dt><dd>${fasitTekst(o)}</dd>
        ${egen ? `<dt>Svaret deres</dt><dd>${svarTekst(o, o.svar)}</dd><dt>Poeng</dt><dd>${poengT(o.poeng || 0)} av ${poengT(o.maks)}${sifferMerknad(o)}</dd>` : ""}</dl>
        ${o.type !== "tall" ? `<ul class="jk-alt">${o.alternativer.map((a, i) => `<li><b>${BOKST[i]}</b> ${esc(a)}</li>`).join("")}</ul>` : ""}
        ${feilMerknad(o, egen)}${o.forklaring ? `<p class="jk-forklaring">${esc(o.forklaring)}</p>` : ""}${statistikk(o, egen)}</div>`).join("")}
        ${egen && l.innlevering != null ? `<p class="jk-dempet">Innleveringspoeng: ${l.innlevering} av 1${l.innlevering ? "" : " (luka ble ikke levert)"}.</p>` : ""}</div>`;
      // losning er HTML fra databasen (bare du kan skrive den), og sendes først når fristen er ute
      if (l.losning) html += `<details class="jk-losning" open><summary>Løsningsforslag</summary><div class="jk-innhold">${l.losning}</div></details>`;
      ut.innerHTML = html + evalSkjema(l); koblePdf(l); kobleEval(l); return;
    }

    // Mens luka er åpen, får bare godkjente klasser oppgavene (se jk_kalender i Supabase)
    if (kal.tilgang && kal.tilgang !== "godkjent" && !l.innhold && !l.oppgaver.length && !l.bilder.length) {
      ut.innerHTML = html + `<p class="jk-merknad">${kal.tilgang === "venter"
        ? "Klassen venter på godkjenning. Påmeldingene godkjennes for hånd, og oppgavene vises her når klassen er godkjent."
        : klasser.length ? `Oppgavene vises bare for lærere med en godkjent klasse i ${FAGNAVN[fag]}. Logg inn med klassekoden eller meld på en klasse øverst på siden.`
        : "Oppgavene vises bare for lærere med en påmeldt klasse, så elevene ikke kan se dem før timen. Logg inn med klassekoden eller meld på klassen øverst på siden."}
        Når fristen er ute, kan alle se oppgavene og fasiten.</p>`;
      return;
    }
    const merk = egen ? "" : !klasser.length ? "Logg inn med klassekoden eller meld på klassen for å levere svar."
      : `Ingen av klassene dine er påmeldt i ${FAGNAVN[fag]}. Meld på en klasse eller logg inn med koden øverst på siden.`;
    html += `<form id="jk-svarskjema" class="jk-svar" novalidate>
      ${merk ? `<p class="jk-merknad">${merk}</p>` : ""}
      ${l.oppgaver.map((o) => `<fieldset class="jk-del"><legend>${delNavn(o)}</legend>
        ${o.type === "flervalg" ? '<p class="jk-dempet">Velg alle som er riktige. Hvert galt valg trekker poeng.</p>' : ""}
        ${o.type === "enkeltvalg" ? '<p class="jk-dempet">Velg ett alternativ.</p>' : ""}
        ${o.type === "rangering" ? '<p class="jk-dempet">Flytt alternativene i riktig rekkefølge.</p>' : ""}
        ${delSkjema(o, kanSvare)}
        ${o.levert ? `<p class="jk-levert">Levert ${datoKl(o.levert)}</p>` : ""}</fieldset>`).join("")}
      ${kanSvare ? '<button class="knapp" type="submit">Lever svar</button>' : ""}
    </form>`;
    ut.innerHTML = html + evalSkjema(l);
    koblePdf(l); kobleEval(l);

    const skjema = $("jk-svarskjema");
    for (const inp of skjema.querySelectorAll(".jk-tallfelt input")) {
      const vis = () => {
        const p = skjema.querySelector(`.jk-tolkning[data-for="${inp.dataset.id}"]`), x = lesTall(inp.value);
        const n = x === null || isNaN(x) ? null : siffer(inp.value);
        p.innerHTML = x === null ? "" : isNaN(x) ? "Skriv bare tallet, for eksempel 3,58 eller 2,4·10^5."
          : "Leses som " + tall(x) + (n ? ", " + sifferTekst(n) : "") + ".";
        p.classList.toggle("feil", x !== null && isNaN(x));
      };
      inp.addEventListener("input", vis); vis();
    }
    for (const ol of skjema.querySelectorAll(".jk-rangering")) ol.addEventListener("click", (e) => {
      const k = e.target.closest("button"); if (!k) return;
      const li = k.closest("li");
      if (k.hasAttribute("data-opp") && li.previousElementSibling) li.parentNode.insertBefore(li, li.previousElementSibling);
      if (k.hasAttribute("data-ned") && li.nextElementSibling) li.parentNode.insertBefore(li.nextElementSibling, li);
      k.focus();
    });
    if (kanSvare) skjema.onsubmit = (e) => { e.preventDefault(); lever(l, skjema); };
  }

  // ---------- Lærerens evaluering av luka ----------
  // Vises for godkjente klasser når de har levert noe, eller når fristen er ute. Bare du ser svarene (jk_oversikt_evaluering).
  const VANSKELIG = ["For lett", "Passe", "For vanskelig"];
  const TID = ["Under 20 min", "20–45 min", "45–90 min", "Mer enn 90 min"];
  function evalSkjema(l) {
    const kl = klasse();
    if (!kl || kal.tilgang !== "godkjent" || !(l.status === "ferdig" || l.oppgaver.some((o) => o.levert))) return "";
    const e = l.evaluering || {};
    const radio = (navn, liste, verdi) => liste.map((t, i) => `<label><input type="radio" name="${navn}" value="${i + 1}"${verdi === i + 1 ? " checked" : ""}> ${t}</label>`).join("");
    // I omvendt rekkefølge: CSS-en snur dem (row-reverse), så «denne og alle til venstre» blir gule
    const stjerner = [5, 4, 3, 2, 1].map((n) => `<label title="${n} av 5"><input type="radio" name="jk-ev-likte" value="${n}"${e.likte === n ? " checked" : ""}><span aria-hidden="true">★</span><span class="jk-vh">${n} av 5</span></label>`).join("");
    return `<details class="jk-eval"${l.evaluering ? "" : " open"}><summary>Evaluer luka <span class="jk-dempet">${l.evaluering ? "– takk, evalueringen er sendt. Du kan endre den." : "– tar et halvt minutt"}</span></summary>
      <form id="jk-evalskjema" novalidate>
        <p class="jk-dempet">Bare den som lager kalenderen, ser evalueringene. De brukes til å gjøre lukene bedre. Alle feltene er valgfrie.</p>
        <fieldset><legend>Vanskelighetsgrad for klassen</legend><div class="jk-eval-valg">${radio("jk-ev-vanskelig", VANSKELIG, e.vanskelig)}</div></fieldset>
        <fieldset><legend>Hvor godt likte klassen luka?</legend><div class="jk-stjerner">${stjerner}</div></fieldset>
        <fieldset><legend>Tid klassen brukte</legend><div class="jk-eval-valg">${radio("jk-ev-tid", TID, e.tid)}</div></fieldset>
        <label class="jk-eval-kommentar">Kommentar (for eksempel uklar tekst, feil eller gode idéer)
          <textarea name="kommentar" rows="3" maxlength="1000">${esc(e.kommentar || "")}</textarea></label>
        <p><button class="knapp lys liten" type="submit">${l.evaluering ? "Oppdater evalueringen" : "Send evaluering"}</button> <span class="jk-eval-status jk-dempet" role="status"></span></p>
      </form></details>`;
  }
  function kobleEval(l) {
    const f = $("jk-evalskjema");
    if (!f) return;
    f.oninput = () => { f.querySelector(".jk-eval-status").textContent = ""; };
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const tall = (navn) => { const x = f.querySelector(`input[name="${navn}"]:checked`); return x ? Number(x.value) : null; };
      const e = { vanskelig: tall("jk-ev-vanskelig"), likte: tall("jk-ev-likte"), tid: tall("jk-ev-tid"), kommentar: f.kommentar.value.trim() };
      const st = f.querySelector(".jk-eval-status"), knapp = f.querySelector("button");
      if (e.vanskelig == null && e.likte == null && e.tid == null && !e.kommentar) { st.textContent = "Fyll inn minst ett av feltene."; return; }
      knapp.disabled = true; st.textContent = "Sender …";
      try {
        const r = await JK_API.evaluer(klasse().kode, l.nr, e);
        l.evaluering = { ...e, endret: r.endret };
        st.textContent = "Takk! Evalueringen er lagret.";
        knapp.textContent = "Oppdater evalueringen";
        f.closest("details").querySelector("summary .jk-dempet").textContent = "– takk, evalueringen er sendt. Du kan endre den.";
      } catch (err) { st.textContent = err.message; }
      knapp.disabled = false;
    };
  }

  // Knappen for utskrift (js/jk-utskrift.js)
  function koblePdf(l) {
    const k = $("jk-pdf");
    if (k) k.onclick = () => JK_UTSKRIFT.skrivUt(l, FAGNAVN[fag], kal.aar, datoKl(l.frist));
  }

  async function lever(l, skjema) {
    const svar = [];
    for (const o of l.oppgaver) {
      if (o.type === "tall") {
        const inp = skjema.querySelector(`.jk-tallfelt input[data-id="${o.id}"]`), x = lesTall(inp.value);
        if (x === null) continue;
        if (isNaN(x)) { melding(`Del ${o.del}: Skriv bare tallet, uten enhet.`, "feil"); inp.focus(); return; }
        svar.push({ oppgave: o.id, svar: { verdi: x, tekst: inp.value.trim() } });
      } else if (o.type === "flervalg") {
        const valgt = [...skjema.querySelectorAll(`input[type=checkbox][data-id="${o.id}"]:checked`)].map((c) => c.value);
        if (valgt.length || o.svar) svar.push({ oppgave: o.id, svar: { valgt } });
      } else if (o.type === "enkeltvalg") {
        const valgt = [...skjema.querySelectorAll(`input[type=radio][data-id="${o.id}"]:checked`)].map((c) => c.value);
        if (valgt.length) svar.push({ oppgave: o.id, svar: { valgt } });
      } else {
        svar.push({ oppgave: o.id, svar: { rekkefolge: [...skjema.querySelectorAll(`.jk-rangering[data-id="${o.id}"] li`)].map((li) => li.dataset.b) } });
      }
    }
    if (!svar.length) { melding("Fyll inn minst ett svar før du leverer.", "feil"); return; }
    const knapp = skjema.querySelector("button[type=submit]");
    knapp.disabled = true;
    try {
      const r = await JK_API.sendSvar(klasse().kode, svar);
      melding(`Svaret på luke ${l.nr} er levert (${r.lagret} ${r.lagret === 1 ? "del" : "deler"}). Det siste dere leverer før fristen, er det som teller.`, "ok");
      await lastKalender();
    } catch (err) { melding(err.message, "feil"); knapp.disabled = false; }
  }

  // ---------- Poengtavlen ----------
  function visTavle(t) {
    const ut = $("jk-tavle");
    if (!t.klasser.length) { ut.innerHTML = `<p class="jk-dempet">Ingen klasser er påmeldt i ${FAGNAVN[fag]} ennå.</p>`; return; }
    const nr = kal.luker.map((l) => l.nr);
    let plass = 0, forrige = null;
    // Diplom når fristen er ute for alle lukene (bare for klassene som er logget inn her)
    const ferdig = window.JK_UTSKRIFT && nr.length > 0 && t.ferdige.length === nr.length, diplomer = [];
    const rader = t.klasser.map((k, i) => {
      if (k.sum !== forrige) { plass = i + 1; forrige = k.sum; }
      const egen = iFag().some((x) => x.lagnavn === k.lagnavn);
      if (egen && ferdig) diplomer.push({ lagnavn: k.lagnavn, skole: k.skole, plass, delt: t.klasser.filter((x) => x.sum === k.sum).length > 1,
        antall: t.klasser.length, sum: k.sum, maks: t.maks, fagnavn: FAGNAVN[fag], aar: kal.aar,
        // k.luker har bare lukene klassen leverte noe på. Luker uten oppgaver telles ikke.
        levert: Object.keys(k.luker).length, luker: kal.luker.filter((l) => l.oppgaver.length).length });
      const celler = nr.map((n) => k.luker[n] != null ? poengT(k.luker[n]) : k.levert.includes(n) ? '<span title="Levert">✓</span>' : "–");
      return `<tr${egen ? ' class="egen"' : ""}><td>${t.ferdige.length ? plass : ""}</td><th scope="row">${esc(k.lagnavn)}</th><td class="jk-skole">${esc(k.skole)}</td>
        ${celler.map((c) => `<td>${c}</td>`).join("")}<td><strong>${poengT(k.sum)}</strong></td></tr>`;
    }).join("");
    ut.innerHTML = `<p class="jk-dempet">${t.klasser.length} ${t.klasser.length === 1 ? "klasse" : "klasser"} med i ${FAGNAVN[fag]}.
      ${t.ferdige.length ? `Poeng fra ${t.ferdige.length === 1 ? "luke " + t.ferdige[0] : "lukene " + t.ferdige.join(", ")} (maks ${poengT(t.maks)}).` : "Poengene kommer når fristen for de første lukene er ute."}
      ✓ betyr levert. Hver levert luke gir 1 innleveringspoeng, og det er med i tallene.</p>
      <div class="tabell-ramme"><table class="sim-tabell jk-tabell"><thead><tr><th>Plass</th><th>Lag</th><th>Skole</th>
      ${nr.map((n) => `<th>${n}</th>`).join("")}<th>Sum</th></tr></thead><tbody>${rader}</tbody></table></div>
      ${diplomer.length ? `<div class="jk-diplom"><p><strong>Alle lukene er ferdige.</strong> Skriv ut et diplom til klassen:</p>
        <p>${diplomer.map((d, i) => `<button type="button" class="knapp lys liten" data-diplom="${i}">Diplom for ${esc(d.lagnavn)}</button>`).join(" ")}</p></div>` : ""}`;
    for (const b of ut.querySelectorAll("[data-diplom]")) b.onclick = () => JK_UTSKRIFT.skrivUtDiplom(diplomer[Number(b.dataset.diplom)]);
  }

  // ---------- Start ----------
  async function start() {
    if (!JK_API.klar) { melding("Joulekalenderen er ikke koblet til serveren ennå.", "feil"); return; }
    const faner = app.querySelector(".jk-faner");
    if (TEST) faner.insertAdjacentHTML("beforeend", '<button type="button" role="tab" data-fag="TEST">Test</button>');
    else if (fag === "TEST") fag = "F1";
    for (const k of app.querySelectorAll("[data-fag]")) k.onclick = () => velgFag(k.dataset.fag);
    // Hent klassene som er lagret i nettleseren. Koder som ikke finnes lenger, fjernes.
    let koder = [];
    try { koder = JSON.parse(hent("jk-koder") || "[]"); valgt = JSON.parse(hent("jk-valgt") || "{}"); } catch (e) { koder = []; }
    if (hent("jk-kode")) { koder.push(hent("jk-kode")); lagre("jk-kode", null); }   // fra da siden bare husket én klasse
    const svar = await Promise.all([...new Set(koder)].map((k) => JK_API.klasse(k).catch((e) => (/Fant ingen/.test(e.message) ? null : (melding(e.message, "feil"), { kode: k, ukjent: true })))));
    klasser = svar.filter((k) => k && !k.ukjent);
    lagre("jk-koder", JSON.stringify(svar.filter(Boolean).map((k) => k.kode)));   // ved nettfeil beholdes koden til neste gang
    if (klasser.length && !klasser.some((k) => k.fag === fag)) fag = klasser[0].fag;
    visKlasse();
    velgFag(fag);
  }
  start();
})();
