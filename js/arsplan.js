// Årsplanen på laerer/arsplan: plasserer temaene fra bygg/arsplan.py i kalenderen og viser ressursene for hver uke.
//
// Dataene (enhetene med veiledende ukeantall, kompetansemål og ressurser) står som JSON i #arsplan-data.
// Læreren velger skoleår, første og siste skoleuke, ferieuker og antall uker per tema. Valgene lagres i
// localStorage og står i adressen (?fag=f1&aar=2026&start=34&slutt=25&ferie=40,52,53,8,13&u=1,1,4,…&vis=uke),
// så en lenke viser samme plan. Med &elev=1 skjules innstillingene og lærernotatene (forslag til vurdering, Kraft-kapitler).
// vis=uke og vis=maned viser alltid uka eller måneden i dag, så en elevlenke kan ligge fast i læringsplattformen.
// Ukene er ISO-uker. Ferieukene er bare ukenummer: uker fra startuka og ut året hører til høsten, resten til våren.
//
// Lagrede planer (bygg/supabase/arsplan.sql, via JK_API.rpc i js/jk-api.js): «Lagre planen» gir en kode og en hemmelig nøkkel.
//   ?plan=KODE           leser planen fra serveren (elevene ser alltid siste versjon)
//   ?plan=KODE#n=NØKKEL  redigeringslenken. Nøkkelen huskes i nettleseren (fysikklab-arsplaner), og endringer lagres
//                        på serveren av seg selv. Med nøkkelen kan læreren også skrive en melding til elevene per uke.
// Uten nøkkel (eller med &elev=1) vises planen som for elevene.

(function () {
  const rot = document.getElementById("arsplan");
  const kilde = document.getElementById("arsplan-data");
  if (!rot || !kilde) return;
  const DATA = JSON.parse(kilde.textContent);
  const NOKKEL = "fysikklab-arsplan";
  const FAGNAVN = { f1: "Fysikk 1", f2: "Fysikk 2" };
  const MND = ["jan.", "feb.", "mars", "apr.", "mai", "juni", "juli", "aug.", "sep.", "okt.", "nov.", "des."];
  const MND_LANG = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"];
  const MIDT = ["Simulering", "Forsøk", "Økt", "Opplegg", "Programmering", "Oppgaver"];
  const DAG = 864e5;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---------- Kalender ----------
  const utc = (a, m, d) => new Date(Date.UTC(a, m, d));
  function isoUke(dato) {
    const d = utc(dato.getUTCFullYear(), dato.getUTCMonth(), dato.getUTCDate());
    const dag = (d.getUTCDay() + 6) % 7;            // mandag = 0
    d.setUTCDate(d.getUTCDate() - dag + 3);          // torsdag i samme uke
    const aar = d.getUTCFullYear();
    return { aar, uke: 1 + Math.floor((d - utc(aar, 0, 1)) / DAG / 7) };
  }
  function mandag(aar, uke) {
    const jan4 = utc(aar, 0, 4);
    return new Date(jan4.getTime() + ((uke - 1) * 7 - (jan4.getUTCDay() + 6) % 7) * DAG);
  }
  function paaske(aar) {   // påskedag (gregoriansk, «anonym» algoritme)
    const a = aar % 19, b = Math.floor(aar / 100), c = aar % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mnd = Math.floor((h + l - 7 * m + 114) / 31), dag = ((h + l - 7 * m + 114) % 31) + 1;
    return utc(aar, mnd - 1, dag);
  }
  function standardFerie(aar) {
    const jul = [isoUke(utc(aar, 11, 24)).uke, isoUke(utc(aar, 11, 31)).uke];
    const paaskeuke = isoUke(new Date(paaske(aar + 1).getTime() - 3 * DAG)).uke;   // uka med skjærtorsdag
    return [...new Set([40, ...jul, 8, paaskeuke])];
  }
  const iDag = new Date();
  const iDagUtc = utc(iDag.getFullYear(), iDag.getMonth(), iDag.getDate());
  const standardAar = () => (iDag.getMonth() >= 6 ? iDag.getFullYear() : iDag.getFullYear() - 1);
  const datoTekst = (d) => `${d.getUTCDate()}. ${MND[d.getUTCMonth()]}`;
  function ukeDatoer(m) {
    const f = new Date(m.getTime() + 4 * DAG);
    return m.getUTCMonth() === f.getUTCMonth() ? `${m.getUTCDate()}.–${datoTekst(f)}` : `${datoTekst(m)}–${datoTekst(f)}`;
  }

  // ---------- Innstillinger ----------
  const param = new URLSearchParams(location.search);
  let elev = param.get("elev") === "1";
  // Lagret plan på serveren: { kode, nokkel (null for elever), navn, notater: { "2026-50": "…" } }, ellers null
  let lp = null;
  const MINE = "fysikklab-arsplaner";   // lærerens lagrede planer i denne nettleseren: { KODE: { n, navn, fag } }
  let mine = {};
  try { mine = JSON.parse(localStorage.getItem(MINE)) || {}; } catch (e) { /* ingen lagring */ }
  const lagreMine = () => { try { localStorage.setItem(MINE, JSON.stringify(mine)); } catch (e) { /* ingen lagring */ } };
  const api = typeof JK_API !== "undefined" && JK_API.klar ? JK_API : null;
  let lagret = {};
  try { lagret = JSON.parse(localStorage.getItem(NOKKEL)) || {}; } catch (e) { /* ingen lagring */ }
  const tallListe = (t) => (t || "").split(/[^0-9]+/).filter(Boolean).map(Number);
  const heltall = (v, min, maks, std) => (Number.isInteger(+v) && v !== null && v !== "" && +v >= min && +v <= maks ? +v : std);
  const kilde_ = (n) => (param.has(n) ? param.get(n) : elev ? null : lagret[n]);

  const fagFraSide = () => (window.Fag && window.Fag.hent()) || "";
  const v = {
    fag: ["f1", "f2"].includes(param.get("fag")) ? param.get("fag") : fagFraSide() || (["f1", "f2"].includes(lagret.fag) ? lagret.fag : "f1"),
    aar: heltall(kilde_("aar"), 2020, 2100, standardAar()),
    start: heltall(kilde_("start"), 30, 40, 34),
    slutt: heltall(kilde_("slutt"), 18, 27, 25),
    ferie: null,                       // null = standardferiene for skoleåret
    uker: { f1: null, f2: null },      // null = de veiledende ukeantallene
    vis: ["aar", "uke", "maned"].includes(param.get("vis")) ? param.get("vis") : "aar",
    flytt: 0,                          // antall uker/måneder fram eller tilbake i uke- og månedsvisningen
  };
  const ferieKilde = kilde_("ferie");
  if (ferieKilde !== null && ferieKilde !== undefined) v.ferie = tallListe(Array.isArray(ferieKilde) ? ferieKilde.join(",") : ferieKilde).filter((u) => u >= 1 && u <= 53);
  if (param.has("u")) v.uker[v.fag] = tallListe(param.get("u"));
  else if (!elev && lagret.uker) for (const f of ["f1", "f2"]) if (Array.isArray(lagret.uker[f])) v.uker[f] = lagret.uker[f];
  for (const f of ["f1", "f2"]) if (v.uker[f] && (v.uker[f].length !== DATA[f].length || v.uker[f].some((n) => n > 20))) v.uker[f] = null;

  // Innstillingene til en lagret plan
  function brukInnst(fag, o) {
    v.fag = fag;
    v.aar = heltall(o.aar, 2020, 2100, standardAar());
    v.start = heltall(o.start, 30, 40, 34);
    v.slutt = heltall(o.slutt, 18, 27, 25);
    v.ferie = Array.isArray(o.ferie) ? o.ferie.filter((u) => Number.isInteger(u) && u >= 1 && u <= 53) : null;
    v.uker = { f1: null, f2: null };
    if (Array.isArray(o.u) && o.u.length === DATA[fag].length && o.u.every((n) => Number.isInteger(n) && n >= 0 && n <= 20)) v.uker[fag] = o.u;
  }
  const innst = () => ({ aar: v.aar, start: v.start, slutt: v.slutt, ferie: v.ferie, u: erStandardUker(v.fag) ? null : ukeantall(v.fag) });

  const ferie = () => v.ferie || standardFerie(v.aar);
  const ukeantall = (f) => v.uker[f] || DATA[f].map((e) => e.uker);
  const erStandardUker = (f) => !v.uker[f] || v.uker[f].every((n, i) => n === DATA[f][i].uker);

  // Lagring: en lagret plan lagres på serveren (litt etter siste endring), ellers i nettleseren
  let status = "", tidtaker = null;
  function visStatus(t) { status = t; const el = rot.querySelector("[data-ap-status]"); if (el) el.textContent = t; }
  function lagreServer() {
    clearTimeout(tidtaker);
    visStatus("Lagrer …");
    tidtaker = setTimeout(async () => {
      try {
        await api.rpc("fl_arsplan_oppdater", { p_kode: lp.kode, p_nokkel: lp.nokkel, p_navn: lp.navn, p_innst: innst(), p_notater: lp.notater });
        visStatus("Lagret");
      } catch (e) { visStatus("Ikke lagret: " + e.message); }
    }, 700);
  }
  function lagre(endret) {
    if (lp) { if (lp.nokkel && endret) lagreServer(); return; }
    if (elev) return;
    try { localStorage.setItem(NOKKEL, JSON.stringify({ fag: v.fag, aar: v.aar, start: v.start, slutt: v.slutt, ferie: v.ferie, uker: v.uker })); } catch (e) { /* ingen lagring */ }
  }
  function adresse(forElev) {
    const p = new URLSearchParams();
    if (lp) {
      p.set("plan", lp.kode);
      if (v.vis !== "aar") p.set("vis", v.vis);
      if (forElev || (elev && lp.nokkel)) p.set("elev", "1");
      return location.pathname + "?" + p.toString();
    }
    p.set("fag", v.fag);
    if (forElev || v.aar !== standardAar()) p.set("aar", v.aar);
    if (v.start !== 34) p.set("start", v.start);
    if (v.slutt !== 25) p.set("slutt", v.slutt);
    if (v.ferie) p.set("ferie", v.ferie.join(","));
    if (!erStandardUker(v.fag)) p.set("u", ukeantall(v.fag).join(","));
    if (v.vis !== "aar") p.set("vis", v.vis);
    if (forElev || elev) p.set("elev", "1");
    return location.pathname + "?" + p.toString().replace(/%2C/g, ",");
  }

  // ---------- Planen: enhetene plassert på ukene ----------
  function lagPlan() {
    const enheter = DATA[v.fag];
    const antall = ukeantall(v.fag);
    const fri = new Set(ferie());
    const uker = [];                     // { m (mandag), uke, ferie, enhet, nr, av }
    let m = mandag(v.aar, v.start);
    const slutt = mandag(v.aar + 1, v.slutt);
    while (m <= slutt) { uker.push({ m, uke: isoUke(m).uke }); m = new Date(m.getTime() + 7 * DAG); }
    const skole = uker.filter((u) => !(u.ferie = fri.has(u.uke)));
    // Fyll-enheten (til slutt) får resten av ukene
    const fast = antall.reduce((s, n, i) => s + (enheter[i].type === "fyll" ? 0 : n), 0);
    const n = antall.map((a, i) => (enheter[i].type === "fyll" ? Math.max(0, skole.length - fast) : a));
    let j = 0;
    const plass = enheter.map((e, i) => {
      const mine = skole.slice(j, j + n[i]);
      mine.forEach((u, k) => Object.assign(u, { enhet: i, nr: k, av: mine.length }));
      j += n[i];
      return mine;
    });
    const utenfor = enheter.map((e, i) => i).filter((i) => n[i] > 0 && plass[i].length < n[i] && enheter[i].type !== "fyll");
    return { uker, plass, utenfor, n };
  }

  // Ressursene den gitte uka i enheten: forsøk, simuleringer og oppgaver fordeles på ukene,
  // repetisjon, begrepstest og spill kommer siste uke. Vurdering og eksamen viser repetisjonen fra temaene de dekker.
  function ressurser(i, nr, av) {
    const e = DATA[v.fag][i];
    if (e.type !== "tema") {
      const egne = e.ressurser.slice();
      for (const d of e.dekker || []) for (const r of DATA[v.fag][d].ressurser) if (r.type === "Repetisjon" || r.type === "Begrepstest") egne.push(r);
      return egne;
    }
    if (av <= 1) return e.ressurser;
    const ut = [];
    for (const typ of MIDT) {
      const liste = e.ressurser.filter((r) => r.type === typ);
      liste.forEach((r, k) => { if (Math.floor((k * av) / liste.length) === nr) ut.push(r); });
    }
    if (nr === av - 1) ut.push(...e.ressurser.filter((r) => !MIDT.includes(r.type)));
    return ut;
  }

  // ---------- Tegning ----------
  const ressursListe = (liste) => (liste.length ? `<ul class="ap-ress">${liste.map((r) => `<li><a href="../${esc(r.h)}">${esc(r.t)}</a> <span class="km-type">${esc(r.type)}</span></li>`).join("")}</ul>` : "");
  const ukeIDag = isoUke(iDagUtc);
  const erIDag = (u) => u.uke === ukeIDag.uke && Math.abs(u.m - iDagUtc) < 7 * DAG;

  function ukeRad(u) {
    const e = DATA[v.fag][u.enhet];
    const tittel = `Uke ${u.uke} <span class="ap-dato">${ukeDatoer(u.m)}</span>${erIDag(u) ? ' <span class="ap-merke">Denne uken</span>' : ""}`;
    let notat = "";
    if (!elev && e.vurdering && u.nr === u.av - 1) notat = `<p class="ap-notat">Forslag: vurdering av ${esc(e.vurdering)} i Kraft.</p>`;
    return `<li class="ap-uke${erIDag(u) ? " ap-naa" : ""}"><p class="ap-uketittel">${tittel}</p>${melding(u)}${notat}${ressursListe(ressurser(u.enhet, u.nr, u.av))}</li>`;
  }
  // Meldingen til elevene denne uka (bare i lagrede planer). Læreren med nøkkelen kan skrive og endre den.
  const ukeNokkel = (u) => `${isoUke(u.m).aar}-${u.uke}`;
  let skriver = null;   // uka læreren skriver melding til nå
  function melding(u) {
    if (!lp) return "";
    const k = ukeNokkel(u), t = lp.notater[k] || "";
    const vis = t ? `<p class="ap-melding">${esc(t)}</p>` : "";
    if (elev || !lp.nokkel) return vis;
    if (skriver === k) return `<div class="ap-meldfelt"><textarea maxlength="400" rows="2" data-ap-meldtekst="${k}" aria-label="Melding til elevene uke ${u.uke}">${esc(t)}</textarea>
      <button type="button" class="knapp liten" data-ap-meldlagre="${k}">Lagre meldingen</button> <button type="button" class="knapp liten lys" data-ap-meld="">Avbryt</button></div>`;
    return `${vis}<button type="button" class="ap-lenkeknapp" data-ap-meld="${k}">${t ? "Endre meldingen" : "+ Melding til elevene"}</button>`;
  }
  const ferieRad = (u) => `<li class="ap-uke ap-fri${erIDag(u) ? " ap-naa" : ""}"><p class="ap-uketittel">Uke ${u.uke} <span class="ap-dato">${ukeDatoer(u.m)}</span> · Ferie${erIDag(u) ? ' <span class="ap-merke">Denne uken</span>' : ""}</p></li>`;
  const ukerTekst = (liste) => (liste.length === 1 ? `Uke ${liste[0].uke}` : `Uke ${liste[0].uke}–${liste[liste.length - 1].uke}`);

  // Viser ukene i utvalget, gruppert etter enhet. Ferie mellom to enheter får egen rad.
  function tegnUker(utvalg, plan, aapen) {
    const ut = [];
    let gruppe = null;
    const lukk = () => { if (gruppe) { ut.push(enhetBoks(gruppe, plan, aapen)); gruppe = null; } };
    utvalg.forEach((u, k) => {
      if (u.ferie || u.enhet === undefined) {
        const neste = utvalg.slice(k + 1).find((x) => !x.ferie && x.enhet !== undefined);
        if (gruppe && neste && neste.enhet === gruppe.enhet) { gruppe.rader.push(ferieRad(u)); return; }
        lukk();
        ut.push(`<div class="ap-ferie">${u.ferie ? `Uke ${u.uke} <span class="ap-dato">${ukeDatoer(u.m)}</span> · Ferie` : `Uke ${u.uke} · Ikke med i planen`}${erIDag(u) ? ' <span class="ap-merke">Denne uken</span>' : ""}</div>`);
        return;
      }
      if (!gruppe || gruppe.enhet !== u.enhet) { lukk(); gruppe = { enhet: u.enhet, uker: [], rader: [] }; }
      gruppe.uker.push(u); gruppe.rader.push(ukeRad(u));
    });
    lukk();
    return ut.join("");
  }
  function enhetBoks(g, plan, aapen) {
    const e = DATA[v.fag][g.enhet];
    const hele = plan.plass[g.enhet];
    const naa = hele.some(erIDag);
    const omfang = `${hele.length} ${hele.length === 1 ? "uke" : "uker"}`;
    const kap = !elev && e.kap ? ` · kapittel ${e.kap} i Kraft` : "";
    const km = e.km.length ? `<p class="ap-km-tittel">Kompetansemål: Eleven skal kunne</p><ul class="ap-km">${e.km.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
    const tekst = e.tekst ? `<p>${esc(e.tekst)}</p>` : "";
    return `<details class="ap-enhet ap-${e.type}${naa ? " ap-naa" : ""}"${aapen || naa ? " open" : ""}>
      <summary><span class="ap-uker">${ukerTekst(hele)}</span> <span class="ap-navn">${esc(e.navn)}</span> <span class="ap-omfang">${omfang}${kap}</span></summary>
      <div class="ap-innhold">${tekst}${km}<ul class="ap-ukeliste">${g.rader.join("")}</ul></div></details>`;
  }

  function knapp(tekst, data, trykket, ekstra) {
    return `<button type="button" class="filter-knapp${ekstra ? " " + ekstra : ""}" ${data} aria-pressed="${trykket}">${tekst}</button>`;
  }
  function kontroller() {
    const fag = elev || lp ? `<span class="filter-etikett">Fag</span> <strong>${FAGNAVN[v.fag]}</strong>`
      : `<span class="filter-etikett">Fag</span>${knapp("Fysikk 1", 'data-ap-fag="f1"', v.fag === "f1", "f1")}${knapp("Fysikk 2", 'data-ap-fag="f2"', v.fag === "f2", "f2")}`;
    const vis = `<span class="filter-etikett">Vis</span>${knapp("Hele året", 'data-ap-vis="aar"', v.vis === "aar")}${knapp("Denne uken", 'data-ap-vis="uke"', v.vis === "uke")}${knapp("Denne måneden", 'data-ap-vis="maned"', v.vis === "maned")}`;
    const hva = v.vis === "uke" ? "viser alltid uka i dag" : v.vis === "maned" ? "viser alltid måneden i dag" : "hele året";
    const lagreKnapp = !lp && api ? ' <button type="button" class="knapp liten lys" data-ap-lagre>Lagre planen</button>' : "";
    const verktoy = elev ? "" : `<div class="filter-rad"><button type="button" class="knapp liten" data-ap-del>Del med elevene</button>${lagreKnapp} <button type="button" class="knapp liten lys" data-ap-utskrift>Skriv ut</button></div>
      <div class="ap-del" hidden><label>Lenke til elevene (${hva}${lp ? ", alltid med siste versjon av planen" : ""}): <input type="text" readonly class="filter-sok" data-ap-lenke></label> <span class="filter-antall" data-ap-kopiert></span>
      ${lp ? "" : `<p class="ap-dato">Lenken viser planen slik den er nå. ${api ? "Lagre planen først hvis elevene skal se endringene du gjør senere, og for å skrive meldinger til elevene." : ""}</p>`}</div>`;
    return `<div class="filter ap-kontroll"><div class="filter-rad">${fag}</div><div class="filter-rad">${vis}</div>${verktoy}</div>${lagretPanel()}`;
  }
  // Lærerens panel for en lagret plan (kode, navn, redigeringslenke) eller listen over planene i denne nettleseren
  let nyLagret = false;
  function lagretPanel() {
    if (elev) return "";
    if (!lp) {
      const koder = Object.keys(mine);
      if (!koder.length) return "";
      return `<div class="ap-mine"><span class="filter-etikett">Dine planer</span> ${koder.map((k) => `<a href="?plan=${k}">${esc(mine[k].navn || k)}</a> <span class="ap-dato">${FAGNAVN[mine[k].fag] || ""}</span>`).join(" · ")}</div>`;
    }
    const redig = `${location.origin}${location.pathname}?plan=${lp.kode}#n=${lp.nokkel}`;
    return `<div class="ap-lagret${nyLagret ? " ap-ny" : ""}">
      <div class="filter-rad"><span class="filter-etikett">Plan</span> <strong class="ap-kode">${lp.kode}</strong>
        <label class="ap-navnfelt">Navn <input type="text" maxlength="60" value="${esc(lp.navn)}" placeholder="for eksempel 2STA" data-ap-navn></label>
        <span class="filter-antall" data-ap-status>${esc(status)}</span></div>
      <p class="ap-dato">${nyLagret ? "<strong>Planen er lagret.</strong> " : ""}Endringer lagres av seg selv. Ta vare på redigeringslenken, for eksempel som bokmerke. Uten den kan ingen endre planen fra en annen maskin. Ikke del den med elevene, og ikke skriv personopplysninger i planen.</p>
      <label class="ap-dato">Redigeringslenke (bare for deg): <input type="text" readonly class="filter-sok" value="${esc(redig)}" data-ap-redig></label>
      <p class="ap-dato"><a href="?fag=${v.fag}">Ny plan eller dine andre planer</a> · <a href="${esc(adresse(true))}">Se som elev</a> · <button type="button" class="ap-lenkeknapp" data-ap-slett>Slett planen</button></p>
    </div>`;
  }
  function tilpass(plan) {
    if (elev) return "";
    const aar = [standardAar() - 1, standardAar(), standardAar() + 1];
    if (!aar.includes(v.aar)) aar.push(v.aar);
    const antall = ukeantall(v.fag);
    const rader = DATA[v.fag].map((e, i) => `<tr><td>${esc(e.navn)}</td><td>${e.type === "fyll" ? `<span class="ap-dato">resten (${plan.n[i]})</span>` : `<input type="number" min="0" max="20" value="${antall[i]}" data-ap-uker="${i}" aria-label="Uker til ${esc(e.navn)}">`}</td><td class="ap-dato">${e.type === "fyll" ? "" : e.uker}</td></tr>`).join("");
    return `<details class="ap-tilpass"><summary>Tilpass planen</summary>
      <div class="ap-felt">
        <label>Skoleår <select data-ap-felt="aar">${aar.sort().map((a) => `<option value="${a}"${a === v.aar ? " selected" : ""}>${a}–${String(a + 1).slice(2)}</option>`).join("")}</select></label>
        <label>Første skoleuke <input type="number" min="30" max="40" value="${v.start}" data-ap-felt="start"></label>
        <label>Siste skoleuke <input type="number" min="18" max="27" value="${v.slutt}" data-ap-felt="slutt"></label>
        <label class="ap-bred">Ferieuker <input type="text" value="${ferie().join(", ")}" data-ap-felt="ferie" inputmode="numeric"></label>
      </div>
      <p class="ap-dato">Forslaget er høstferie i uke 40, jul, vinterferie i uke 8 og påske (${standardFerie(v.aar).join(", ")}). Skriv ukenumrene med komma mellom.</p>
      <table class="ap-tabell"><thead><tr><th>Tema</th><th>Uker</th><th>Forslag</th></tr></thead><tbody>${rader}</tbody></table>
      <p><button type="button" class="knapp liten lys" data-ap-nullstill>Tilbake til forslaget</button></p>
    </details>`;
  }

  function tegn() {
    const plan = lagPlan();
    let innhold, overskrift = "";
    if (v.vis === "aar") {
      innhold = tegnUker(plan.uker, plan, false);
    } else {
      // Finn uka (eller måneden) i dag, flyttet fram eller tilbake
      const forste = plan.uker[0], siste = plan.uker[plan.uker.length - 1];
      let utvalg, nav;
      if (v.vis === "uke") {
        let k = plan.uker.findIndex(erIDag);
        let merknad = "";
        if (k < 0) { k = iDagUtc < forste.m ? 0 : plan.uker.length - 1; merknad = iDagUtc < forste.m ? " (skoleåret har ikke begynt)" : " (skoleåret er slutt)"; }
        k = Math.min(plan.uker.length - 1, Math.max(0, k + v.flytt));
        utvalg = [plan.uker[k]];
        // Er det ferie, vis også neste skoleuke
        if (plan.uker[k].ferie) { const n = plan.uker.slice(k + 1).find((u) => !u.ferie); if (n) utvalg.push(n); }
        nav = `Uke ${plan.uker[k].uke}${v.flytt === 0 ? merknad : ""}`;
      } else {
        const ref = iDagUtc < forste.m ? forste.m : iDagUtc > siste.m ? siste.m : iDagUtc;
        const d = utc(ref.getUTCFullYear(), ref.getUTCMonth() + v.flytt, 1);
        const torsdag = (u) => new Date(u.m.getTime() + 3 * DAG);
        utvalg = plan.uker.filter((u) => torsdag(u).getUTCMonth() === d.getUTCMonth() && torsdag(u).getUTCFullYear() === d.getUTCFullYear());
        nav = `${MND_LANG[d.getUTCMonth()][0].toUpperCase() + MND_LANG[d.getUTCMonth()].slice(1)} ${d.getUTCFullYear()}`;
      }
      overskrift = `<div class="ap-nav"><button type="button" class="knapp liten lys" data-ap-flytt="-1" aria-label="Forrige">‹</button> <strong>${nav}</strong> <button type="button" class="knapp liten lys" data-ap-flytt="1" aria-label="Neste">›</button>${v.flytt ? ' <button type="button" class="knapp liten lys" data-ap-flytt="0">I dag</button>' : ""}</div>`;
      innhold = utvalg.length ? tegnUker(utvalg, plan, true) : '<p class="ap-dato">Ingen skoleuker i denne måneden.</p>';
    }
    const advarsel = plan.utenfor.length
      ? `<p class="jk-merknad">Planen får ikke plass før uke ${v.slutt}: ${plan.utenfor.map((i) => esc(DATA[v.fag][i].navn)).join(", ")} mangler uker. Endre antall uker per tema eller siste skoleuke.</p>` : "";
    const aapne = rot.querySelector(".ap-tilpass") && rot.querySelector(".ap-tilpass").open;
    const navn = lp && lp.navn ? ` · ${esc(lp.navn)}` : "";
    rot.innerHTML = `${kontroller()}${tilpass(plan)}<h2 class="ap-tittel">${FAGNAVN[v.fag]} ${v.aar}–${String(v.aar + 1).slice(2)}${navn}</h2>${overskrift}${advarsel}<div class="ap-plan">${innhold}</div>`;
    if (aapne) rot.querySelector(".ap-tilpass").open = true;
    if (!elev || lp) history.replaceState(null, "", adresse(false));
    const felt = skriver && rot.querySelector(`[data-ap-meldtekst="${skriver}"]`);
    if (felt) felt.focus();
  }
  // Tegner på nytt og lagrer (endret = innstillingene eller meldingene er endret)
  function endre() { tegn(); lagre(true); }

  // ---------- Hendelser ----------
  rot.addEventListener("click", (h) => {
    const b = h.target.closest("button");
    if (!b) return;
    if (b.dataset.apFag) { v.fag = b.dataset.apFag; if (window.Fag) window.Fag.sett(v.fag); endre(); }
    else if (b.dataset.apVis) { v.vis = b.dataset.apVis; v.flytt = 0; tegn(); }
    else if (b.dataset.apFlytt !== undefined) { const n = +b.dataset.apFlytt; v.flytt = n === 0 ? 0 : v.flytt + n; tegn(); }
    else if (b.hasAttribute("data-ap-nullstill")) { v.ferie = null; v.uker[v.fag] = null; v.start = 34; v.slutt = 25; endre(); }
    else if (b.dataset.apMeld !== undefined) { skriver = b.dataset.apMeld || null; tegn(); }
    else if (b.dataset.apMeldlagre) {
      const k = b.dataset.apMeldlagre, t = rot.querySelector(`[data-ap-meldtekst="${k}"]`).value.trim().slice(0, 400);
      if (t) lp.notater[k] = t; else delete lp.notater[k];
      skriver = null; endre();
    }
    else if (b.hasAttribute("data-ap-lagre")) lagreNy(b);
    else if (b.hasAttribute("data-ap-slett")) slett();
    else if (b.hasAttribute("data-ap-utskrift")) { for (const d of rot.querySelectorAll(".ap-enhet")) d.open = true; window.print(); }
    else if (b.hasAttribute("data-ap-del")) {
      const boks = rot.querySelector(".ap-del"), felt = rot.querySelector("[data-ap-lenke]");
      felt.value = location.origin + adresse(true);
      lagre(false);
      boks.hidden = false; felt.select();
      const melding = rot.querySelector("[data-ap-kopiert]");
      if (navigator.clipboard) navigator.clipboard.writeText(felt.value).then(() => { melding.textContent = "Kopiert."; }, () => { melding.textContent = "Kopier lenken."; });
    }
  });
  rot.addEventListener("change", (h) => {
    const t = h.target;
    if (t.dataset.apFelt === "aar") { v.aar = +t.value; v.ferie = null; }
    else if (t.dataset.apFelt === "start") v.start = heltall(t.value, 30, 40, v.start);
    else if (t.dataset.apFelt === "slutt") v.slutt = heltall(t.value, 18, 27, v.slutt);
    else if (t.dataset.apFelt === "ferie") {
      const ny = tallListe(t.value).filter((u) => u >= 1 && u <= 53);
      v.ferie = ny.join() === standardFerie(v.aar).join() ? null : ny;
    } else if (t.dataset.apUker !== undefined) {
      const liste = ukeantall(v.fag).slice();
      liste[+t.dataset.apUker] = heltall(t.value, 0, 20, liste[+t.dataset.apUker]);
      v.uker[v.fag] = liste;
    } else if (t.hasAttribute("data-ap-navn")) {
      lp.navn = t.value.trim().slice(0, 60);
      mine[lp.kode] = Object.assign(mine[lp.kode] || {}, { navn: lp.navn }); lagreMine();
    } else return;
    endre();
  });
  rot.addEventListener("focusin", (h) => { if (h.target.matches("[data-ap-redig], [data-ap-lenke]")) h.target.select(); });
  window.addEventListener("fagendring", () => {
    const f = fagFraSide();
    if (!lp && f && f !== v.fag) { v.fag = f; endre(); }
  });

  // ---------- Lagre, hente og slette på serveren ----------
  async function lagreNy(knapp) {
    knapp.disabled = true; knapp.textContent = "Lagrer …";
    try {
      const d = await api.rpc("fl_arsplan_lagre", { p_fag: v.fag, p_navn: "", p_innst: innst(), p_notater: {} });
      lp = { kode: d.kode, nokkel: d.nokkel, navn: "", notater: {} };
      mine[d.kode] = { n: d.nokkel, navn: "", fag: v.fag }; lagreMine();
      nyLagret = true; status = "Lagret";
      tegn();
    } catch (e) {
      knapp.disabled = false; knapp.textContent = "Lagre planen";
      alert("Planen ble ikke lagret: " + e.message);
    }
  }
  async function slett() {
    if (!confirm(`Slette planen ${lp.kode}${lp.navn ? " (" + lp.navn + ")" : ""}? Elevlenken slutter å virke.`)) return;
    try {
      await api.rpc("fl_arsplan_slett", { p_kode: lp.kode, p_nokkel: lp.nokkel });
      delete mine[lp.kode]; lagreMine();
      location.href = location.pathname + "?fag=" + v.fag;
    } catch (e) { alert("Planen ble ikke slettet: " + e.message); }
  }
  function visForElev() {
    if (!elev) return;
    for (const el of document.querySelectorAll(".arsplan-laerer")) el.hidden = true;
    for (const el of document.querySelectorAll(".arsplan-elev")) el.hidden = false;
  }

  const kode = (param.get("plan") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (kode) {
    const n = new URLSearchParams(location.hash.slice(1)).get("n");
    if (n) { mine[kode] = Object.assign(mine[kode] || {}, { n }); lagreMine(); history.replaceState(null, "", location.pathname + location.search); }
    rot.innerHTML = '<p class="ap-dato">Henter planen …</p>';
    (api ? api.rpc("fl_arsplan_hent", { p_kode: kode }) : Promise.reject(new Error("Får ikke kontakt med serveren.")))
      .then((d) => {
        brukInnst(d.fag, d.innst || {});
        const nokkel = (mine[kode] && mine[kode].n) || null;
        lp = { kode, nokkel, navn: d.navn || "", notater: d.notater || {} };
        if (!nokkel) elev = true;
        else { mine[kode] = Object.assign(mine[kode], { navn: lp.navn, fag: d.fag }); lagreMine(); }
        if (window.Fag && window.Fag.hent() !== d.fag) window.Fag.sett(d.fag);
        visForElev(); tegn();
      })
      .catch((e) => {
        rot.innerHTML = `<p class="jk-merknad">${esc(e.message)}</p><p><a href="${location.pathname}">Gå til den veiledende årsplanen</a></p>`;
      });
  } else {
    visForElev(); tegn(); lagre(false);
  }
})();
