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
//
// Prøver: læreren kan låse vurderingene i planen til en uke (&las=6-50) og legge inn egne prøver
// (&prove=navn~uke~fra~til, til = -1 for en prøve midt i et tema). Hele prøveuka går til prøven. Er prøven låst
// (en låst vurdering, eller en egen prøve med pensum til og med et tema), får temaene foran den flere eller færre uker,
// så pensum er ferdig uka før. En prøve midt i et tema tar bare uka si, og resten skyves.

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

  // Prøver: låste vurderinger { enhet: uke } og egne prøver [{ n: navn, u: uke, f: fra (enhet), t: til (enhet, -1 = midt i et tema) }]
  const kanLases = (f, i) => !!DATA[f][i] && (DATA[f][i].type === "vurdering" || DATA[f][i].type === "eksamen");
  const erTema = (f, i) => !!DATA[f][i] && DATA[f][i].type === "tema";
  const forsteTema = (f) => DATA[f].findIndex((e) => e.type === "tema");
  function rensLas(f, o) {
    const ut = {};
    if (o && typeof o === "object") for (const [i, u] of Object.entries(o)) if (kanLases(f, +i) && heltall(u, 1, 53, null)) ut[+i] = +u;
    return ut;
  }
  function rensProver(f, l) {
    if (!Array.isArray(l)) return [];
    return l.slice(0, 12).filter((x) => x && typeof x === "object").map((x) => ({
      n: String(x.n || "Prøve").replace(/[~|]/g, "").slice(0, 40) || "Prøve",
      u: heltall(x.u, 1, 53, null),
      f: erTema(f, +x.f) ? +x.f : forsteTema(f),
      t: erTema(f, +x.t) ? +x.t : -1,
    }));
  }
  const lesLas = (t) => Object.fromEntries((t || "").split(",").map((x) => x.split("-")).filter((x) => x.length === 2));
  const lesProver = (t) => (t || "").split("|").filter(Boolean).map((x) => { const [n, u, f, tt] = x.split("~"); return { n, u, f, t: tt }; });
  v.las = { f1: {}, f2: {} };
  v.prover = { f1: [], f2: [] };
  if (param.has("las")) v.las[v.fag] = rensLas(v.fag, lesLas(param.get("las")));
  else if (!elev && lagret.las) for (const f of ["f1", "f2"]) v.las[f] = rensLas(f, lagret.las[f]);
  if (param.has("prove")) v.prover[v.fag] = rensProver(v.fag, lesProver(param.get("prove")));
  else if (!elev && lagret.prover) for (const f of ["f1", "f2"]) v.prover[f] = rensProver(f, lagret.prover[f]);

  // Innstillingene til en lagret plan
  function brukInnst(fag, o) {
    v.fag = fag;
    v.aar = heltall(o.aar, 2020, 2100, standardAar());
    v.start = heltall(o.start, 30, 40, 34);
    v.slutt = heltall(o.slutt, 18, 27, 25);
    v.ferie = Array.isArray(o.ferie) ? o.ferie.filter((u) => Number.isInteger(u) && u >= 1 && u <= 53) : null;
    v.uker = { f1: null, f2: null };
    if (Array.isArray(o.u) && o.u.length === DATA[fag].length && o.u.every((n) => Number.isInteger(n) && n >= 0 && n <= 20)) v.uker[fag] = o.u;
    v.las = { f1: {}, f2: {}, [fag]: rensLas(fag, o.l) };
    v.prover = { f1: [], f2: [], [fag]: rensProver(fag, o.p) };
  }
  const innst = () => ({ aar: v.aar, start: v.start, slutt: v.slutt, ferie: v.ferie, u: erStandardUker(v.fag) ? null : ukeantall(v.fag),
    l: Object.keys(v.las[v.fag]).length ? v.las[v.fag] : null, p: v.prover[v.fag].length ? v.prover[v.fag] : null });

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
    try { localStorage.setItem(NOKKEL, JSON.stringify({ fag: v.fag, aar: v.aar, start: v.start, slutt: v.slutt, ferie: v.ferie, uker: v.uker, las: v.las, prover: v.prover })); } catch (e) { /* ingen lagring */ }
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
    const las = Object.entries(v.las[v.fag]);
    if (las.length) p.set("las", las.map(([i, u]) => `${i}-${u}`).join(","));
    if (v.prover[v.fag].length) p.set("prove", v.prover[v.fag].map((x) => [x.n, x.u || "", x.f, x.t].join("~")).join("|"));
    if (v.vis !== "aar") p.set("vis", v.vis);
    if (forElev || elev) p.set("elev", "1");
    return location.pathname + "?" + p.toString().replace(/%2C/g, ",");
  }

  // ---------- Planen: enhetene plassert på ukene ----------
  // Låste prøver deler planen i bolker. I hver bolk får temaene flere eller færre uker (i forhold til ukeantallene),
  // så prøven havner i uka den er låst til. Oppstart, vurderinger og egne prøver beholder ukene sine. Et tema får minst én uke.
  function lagPlan() {
    const f = v.fag, enheter = DATA[f], antall = ukeantall(f);
    const fri = new Set(ferie());
    const uker = [];                     // { m (mandag), uke, ferie, enhet, nr, av, prove }
    let m = mandag(v.aar, v.start);
    const slutt = mandag(v.aar + 1, v.slutt);
    while (m <= slutt) { uker.push({ m, uke: isoUke(m).uke }); m = new Date(m.getTime() + 7 * DAG); }
    const skole = uker.filter((u) => !(u.ferie = fri.has(u.uke)));
    const varsler = [];
    const ikkeLedig = (u) => (fri.has(u) ? "ferie" : uker.some((x) => x.uke === u) ? "allerede satt av til en annen prøve" : "utenfor skoleåret");

    // Prøver midt i et tema tar bare uka si
    const ledige = skole.slice();
    v.prover[f].forEach((p, k) => {
      if (p.t !== -1 || !p.u) return;
      const u = ledige.find((x) => x.uke === p.u);
      if (!u) { varsler.push(`${p.n} i uke ${p.u}: uka er ${ikkeLedig(p.u)}.`); return; }
      u.prove = Object.assign({ k }, p);
      ledige.splice(ledige.indexOf(u), 1);
    });

    // Rekkefølgen: enhetene, med egne prøver rett etter temaet pensum går til og med
    const rekke = [];
    enheter.forEach((e, i) => {
      rekke.push({ i, n: antall[i], las: v.las[f][i] || null, navn: e.navn });
      v.prover[f].map((p, k) => ({ p, k })).filter((x) => x.p.t === i && x.p.u).sort((a, b) => a.p.u - b.p.u)
        .forEach((x) => rekke.push({ prove: Object.assign({ k: x.k }, x.p), n: 1, las: x.p.u, navn: x.p.n }));
    });
    const brukt = rekke.map((r) => r.n);
    const skalerbar = (j) => rekke[j].i !== undefined && enheter[rekke[j].i].type === "tema" && rekke[j].n > 0;
    function fordel(js, maal) {   // største rest, minst én uke hver
      const sum = js.reduce((a, j) => a + rekke[j].n, 0);
      const eksakt = js.map((j) => (rekke[j].n * maal) / sum);
      const n = eksakt.map((x) => Math.max(1, Math.floor(x)));
      let diff = maal - n.reduce((a, b) => a + b, 0);
      const q = js.map((_, x) => x);
      while (diff > 0) { q.sort((a, b) => eksakt[b] - n[b] - (eksakt[a] - n[a])); n[q[0]]++; diff--; }
      while (diff < 0) { const k = q.filter((x) => n[x] > 1).sort((a, b) => n[b] - eksakt[b] - (n[a] - eksakt[a]))[0]; n[k]--; diff++; }
      js.forEach((j, x) => (brukt[j] = n[x]));
    }
    let pos = 0, start = 0;
    rekke.forEach((r, k) => {
      if (!r.las || r.n === 0) return;
      const a = ledige.findIndex((x) => x.uke === r.las);
      if (a < 0) { varsler.push(`${r.navn} er låst til uke ${r.las}, men uka er ${ikkeLedig(r.las)}.`); return; }
      const bolk = []; for (let j = start; j < k; j++) bolk.push(j);
      const tid = a - pos;
      const skal = bolk.filter(skalerbar);
      const fast = bolk.filter((j) => !skalerbar(j)).reduce((s2, j) => s2 + rekke[j].n, 0);
      const minst = fast + skal.length;
      if (tid < minst) {
        varsler.push(`For lite tid før ${r.navn} i uke ${r.las}: Det som kommer før, trenger minst ${minst} ${minst === 1 ? "uke" : "uker"}, men det er bare ${tid} ${tid === 1 ? "skoleuke" : "skoleuker"}. Flytt prøven, eller sett 0 uker på noe av det som kommer før.`);
        return;
      }
      if (skal.length) fordel(skal, tid - fast);
      else if (tid > fast) r.foran = tid - fast;   // ingen temaer å strekke: ledige uker før prøven
      pos = a + r.n; start = k + 1;
    });
    // Fyll-enheten (til slutt) får resten av ukene
    const iFyll = rekke.findIndex((r) => r.i !== undefined && enheter[r.i].type === "fyll");
    if (iFyll >= 0) {
      const andre = rekke.reduce((s2, r, k) => s2 + (k === iFyll ? 0 : brukt[k] + (r.foran || 0)), 0);
      brukt[iFyll] = Math.max(0, ledige.length - andre);
    }
    let j = 0;
    const plass = enheter.map(() => []);
    const nEnhet = enheter.map(() => 0);
    rekke.forEach((r, k) => {
      j += r.foran || 0;
      const mine = ledige.slice(j, j + brukt[k]);
      j += brukt[k];
      if (r.prove) {
        mine.forEach((u) => { u.prove = r.prove; });
        if (!mine.length) varsler.push(`${r.navn} får ikke plass før uke ${v.slutt}.`);
      } else { plass[r.i] = mine; nEnhet[r.i] = brukt[k]; }
    });
    plass.forEach((liste, i) => liste.forEach((u, k) => Object.assign(u, { enhet: i, nr: k, av: liste.length })));
    const utenfor = enheter.map((e, i) => i).filter((i) => nEnhet[i] > 0 && plass[i].length < nEnhet[i] && enheter[i].type !== "fyll");
    return { uker, plass, utenfor, n: nEnhet, varsler };
  }

  // Pensum for en prøve: temaene fra og med «fra» til og med «til». En prøve midt i et tema går til temaet uka før.
  function pensum(plan, u) {
    const p = u.prove;
    let til = p.t, midt = false;
    if (til === -1) {
      const foer = plan.uker.slice(0, plan.uker.indexOf(u)).reverse().find((x) => x.enhet !== undefined && erTema(v.fag, x.enhet));
      til = foer ? foer.enhet : -1; midt = true;
    }
    const liste = [];
    for (let i = p.f; i <= til; i++) if (erTema(v.fag, i)) liste.push(i);
    return { liste, midt };
  }
  function pensumTekst(liste, midt) {
    if (!liste.length) return "";
    const navn = (i) => DATA[v.fag][i].navn;
    const siste = midt ? `deler av ${navn(liste[liste.length - 1])}` : navn(liste[liste.length - 1]);
    if (liste.length === 1) return midt ? siste[0].toUpperCase() + siste.slice(1) : siste;
    if (liste.length === 2) return `${navn(liste[0])} og ${siste}`;
    return `${navn(liste[0])} til og med ${siste} (${liste.length} temaer)`;
  }
  function proveLenke(liste, tittel) {
    const kap = [...new Set(liste.flatMap((i) => DATA[v.fag][i].pk || []))];
    if (!kap.length) return "";
    const q = new URLSearchParams({ forvalg: "heldag", fag: v.fag, kap: kap.join("|"), tittel });
    return ` <a href="../oppgaver/prove?${q.toString()}">${elev ? "Øv til prøven" : "Lag prøven eller øv til den"}</a>`;
  }
  function proveBlokk(plan, u) {
    const { liste, midt } = pensum(plan, u);
    const t = pensumTekst(liste, midt);
    return `<p class="ap-pensum">${t ? `Pensum: ${esc(t)}.` : ""}${proveLenke(liste, u.prove.n)}</p>`;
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
  const iDagMerke = (u) => (erIDag(u) ? ' <span class="ap-merke">Denne uken</span>' : "");
  // Ferie, prøve og ledig uke, inne i et tema (li) eller mellom to enheter (div)
  function spesialUke(u, plan, inni) {
    const tittel = `Uke ${u.uke} <span class="ap-dato">${ukeDatoer(u.m)}</span>`;
    let klasse, innhold;
    if (u.ferie) { klasse = "ap-fri"; innhold = `<p class="ap-uketittel">${tittel} · Ferie${iDagMerke(u)}</p>`; }
    else if (u.prove) { klasse = "ap-proveuke"; innhold = `<p class="ap-uketittel">${tittel} · <span class="ap-provenavn">${esc(u.prove.n)}</span>${iDagMerke(u)}</p>${proveBlokk(plan, u)}${melding(u)}`; }
    else { klasse = "ap-fri"; innhold = `<p class="ap-uketittel">${tittel} · Ledig uke${iDagMerke(u)}</p>`; }
    return inni ? `<li class="ap-uke ${klasse}${erIDag(u) ? " ap-naa" : ""}">${innhold}</li>` : `<div class="ap-ekstra ${klasse === "ap-proveuke" ? "ap-proveboks" : "ap-ferie"}${erIDag(u) ? " ap-naa" : ""}">${innhold}</div>`;
  }
  const ukerTekst = (liste) => (liste.length === 1 ? `Uke ${liste[0].uke}` : `Uke ${liste[0].uke}–${liste[liste.length - 1].uke}`);

  // Viser ukene i utvalget, gruppert etter enhet. Ferie mellom to enheter får egen rad.
  function tegnUker(utvalg, plan, aapen) {
    const ut = [];
    let gruppe = null;
    const lukk = () => { if (gruppe) { ut.push(enhetBoks(gruppe, plan, aapen)); gruppe = null; } };
    utvalg.forEach((u, k) => {
      if (u.ferie || u.prove || u.enhet === undefined) {
        const neste = utvalg.slice(k + 1).find((x) => !x.ferie && !x.prove && x.enhet !== undefined);
        if (gruppe && neste && neste.enhet === gruppe.enhet) { gruppe.rader.push(spesialUke(u, plan, true)); return; }
        lukk();
        ut.push(spesialUke(u, plan, false));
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
    const kap = (!elev && e.kap ? ` · kapittel ${e.kap} i Kraft` : "") + (!elev && v.las[v.fag][g.enhet] ? ` · låst til uke ${v.las[v.fag][g.enhet]}` : "");
    const km = e.km.length ? `<p class="ap-km-tittel">Kompetansemål: Eleven skal kunne</p><ul class="ap-km">${e.km.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
    let tekst = e.tekst ? `<p>${esc(e.tekst)}</p>` : "";
    if (e.type === "vurdering" && e.dekker) {
      const liste = e.dekker.filter((i) => plan.plass[i].length);
      tekst += `<p class="ap-pensum">Pensum: ${esc(pensumTekst(liste, false))}.${proveLenke(liste, e.navn)}</p>`;
    }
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
    const rader = DATA[v.fag].map((e, i) => `<tr><td>${esc(e.navn)}</td><td>${e.type === "fyll" ? '<span class="ap-dato">resten</span>' : `<input type="number" min="0" max="20" value="${antall[i]}" data-ap-uker="${i}" aria-label="Uker til ${esc(e.navn)}">`}</td><td${plan.n[i] !== antall[i] && e.type !== "fyll" ? ' class="ap-tilpasset"' : ""}>${plan.n[i]}${plan.n[i] !== antall[i] && e.type !== "fyll" ? " (tilpasset)" : ""}</td><td class="ap-dato">${e.type === "fyll" ? "" : e.uker}</td></tr>`).join("");
    const temaValg = (valgt, medMidt) => (medMidt ? `<option value="-1"${valgt === -1 ? " selected" : ""}>midt i et tema (flytter ikke planen)</option>` : "")
      + DATA[v.fag].map((e, i) => (e.type === "tema" ? `<option value="${i}"${valgt === i ? " selected" : ""}>${esc(e.navn)}</option>` : "")).join("");
    const lasRader = DATA[v.fag].map((e, i) => (kanLases(v.fag, i) ? `<tr><td>${esc(e.navn)}</td><td><input type="number" min="1" max="53" value="${v.las[v.fag][i] || ""}" placeholder="–" data-ap-las="${i}" aria-label="Lås ${esc(e.navn)} til uke"></td><td class="ap-dato">${plan.plass[i].length ? ukerTekst(plan.plass[i]) : "ikke med"}</td></tr>` : "")).join("");
    const proveRader = v.prover[v.fag].map((p, k) => `<tr>
      <td><input type="text" maxlength="40" value="${esc(p.n)}" data-ap-pf="n" data-k="${k}" aria-label="Navn på prøven"></td>
      <td><input type="number" min="1" max="53" value="${p.u || ""}" placeholder="uke" data-ap-pf="u" data-k="${k}" aria-label="Uke"></td>
      <td><select data-ap-pf="f" data-k="${k}" aria-label="Pensum fra">${temaValg(p.f, false)}</select></td>
      <td><select data-ap-pf="t" data-k="${k}" aria-label="Pensum til og med">${temaValg(p.t, true)}</select></td>
      <td><button type="button" class="ap-lenkeknapp" data-ap-pslett="${k}">Fjern</button></td></tr>`).join("");
    return `<details class="ap-tilpass"><summary>Tilpass planen</summary>
      <div class="ap-felt">
        <label>Skoleår <select data-ap-felt="aar">${aar.sort().map((a) => `<option value="${a}"${a === v.aar ? " selected" : ""}>${a}–${String(a + 1).slice(2)}</option>`).join("")}</select></label>
        <label>Første skoleuke <input type="number" min="30" max="40" value="${v.start}" data-ap-felt="start"></label>
        <label>Siste skoleuke <input type="number" min="18" max="27" value="${v.slutt}" data-ap-felt="slutt"></label>
        <label class="ap-bred">Ferieuker <input type="text" value="${ferie().join(", ")}" data-ap-felt="ferie" inputmode="numeric"></label>
      </div>
      <p class="ap-dato">Forslaget er høstferie i uke 40, jul, vinterferie i uke 8 og påske (${standardFerie(v.aar).join(", ")}). Skriv ukenumrene med komma mellom.</p>
      <div class="ap-rull"><table class="ap-tabell"><thead><tr><th>Tema</th><th>Uker</th><th>I planen</th><th>Forslag</th></tr></thead><tbody>${rader}</tbody></table></div>
      <p><button type="button" class="knapp liten lys" data-ap-nullstill>Tilbake til forslaget</button> <span class="ap-dato">(ukene og feriene, ikke prøvene)</span></p>
      <h3 class="ap-h3">Prøver</h3>
      <p class="ap-dato">Hele prøveuka er satt av til prøven. Låser du en vurdering til en uke, eller gir en egen prøve pensum «til og med» et tema, får temaene før prøven flere eller færre uker, så pensum er ferdig uka før. En prøve «midt i et tema» tar bare uka si, og resten av planen skyves en uke.</p>
      <div class="ap-rull"><table class="ap-tabell"><thead><tr><th>Vurdering i planen</th><th>Lås til uke</th><th>I planen nå</th></tr></thead><tbody>${lasRader}</tbody></table></div>
      ${proveRader ? `<div class="ap-rull"><table class="ap-tabell ap-prover"><thead><tr><th>Egen prøve</th><th>Uke</th><th>Pensum fra</th><th>Til og med</th><th></th></tr></thead><tbody>${proveRader}</tbody></table></div>` : ""}
      <p><button type="button" class="knapp liten lys" data-ap-pny>+ Legg til prøve</button></p>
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
    const meldinger = plan.varsler.slice();
    if (plan.utenfor.length) meldinger.push(`Planen får ikke plass før uke ${v.slutt}: ${plan.utenfor.map((i) => DATA[v.fag][i].navn).join(", ")} mangler uker. Endre antall uker per tema eller siste skoleuke.`);
    const advarsel = meldinger.length && !elev ? meldinger.map((t) => `<p class="jk-merknad">${esc(t)}</p>`).join("") : "";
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
    else if (b.hasAttribute("data-ap-pny")) { v.prover[v.fag].push({ n: "Kapittelprøve", u: null, f: forsteTema(v.fag), t: -1 }); endre(); }
    else if (b.dataset.apPslett !== undefined) { v.prover[v.fag].splice(+b.dataset.apPslett, 1); endre(); }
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
    } else if (t.dataset.apLas !== undefined) {
      const u = heltall(t.value, 1, 53, null);
      if (u) v.las[v.fag][+t.dataset.apLas] = u; else delete v.las[v.fag][+t.dataset.apLas];
    } else if (t.dataset.apPf) {
      const p = v.prover[v.fag][+t.dataset.k], felt = t.dataset.apPf;
      if (felt === "n") p.n = t.value.replace(/[~|]/g, "").trim().slice(0, 40) || "Prøve";
      else if (felt === "u") p.u = heltall(t.value, 1, 53, null);
      else p[felt] = +t.value;
      if (p.t !== -1 && p.t < p.f) p.f = p.t;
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
