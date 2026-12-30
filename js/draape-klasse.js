// Lærersiden for Siste dråpe (laerer/siste-draape): klasseoversikten, brettoversikten og lenkene som åpner brett.
// Elevene lager en kode i spillet (js/spill/draape-deling.js), og tallene hentes med fl_draape_klasse (bygg/supabase/draape-klasse.sql).
// Navnene læreren skriver, ligger bare i denne nettleseren (fl-draape-klasser) og sendes aldri. Alt som kommer fra serveren, gjøres om til tall før det vises.
(function () {
  "use strict";
  const NODE = typeof module !== "undefined" && module.exports, L = NODE ? require("./spill/draape-lager.js") : window.DRAAPE_LAGER, { BANER } = NODE ? require("./spill/draape-fysikk.js") : window.DRAAPE;
  // Hva hvert brett handler om, og hvor på siden elevene kan lese mer
  const OM = {
    ned: "Kraftsum og akselerasjon loddrett, arbeid og energi", fjell: "Skyvekraften delt i komponenter, konstant akselerasjon", sjakt: "Bevegelse loddrett og vannrett med konstant akselerasjon", grotte: "Skrått kast",
    gruve1: "Newtons 2. lov med to legemer og snordrag", gruve2: "Snordrag, samlet masse og kast", storm1: "Terminalfart og luftmotstand", storm2: "Luftmotstand og kraft fra vind",
    rom1: "Bevaring av bevegelsesmengde, uelastisk støt", rom2: "Bevegelsesmengde med fortegn", is1: "Varmekapasitet, smeltevarme og effekt", is2: "Tetthet, smelting i to steg", kald1: "Smelting av et ukjent stoff, målt i laboratoriet", kald2: "To stoffer med ulikt smeltepunkt",
    magnet1: "Likevekt mellom elektrisk kraft og tyngde", magnet2: "Ladd partikkel i sirkelbane i magnetfelt", bane1: "Fart i sirkelbane", bane2: "Energibevaring i gravitasjonsfelt, elliptisk bane", vrak1: "Induksjon og magnetisk bremsing", vrak2: "Induksjon og energi når farten endres",
    ekstra1: "Skrått kast over 230 m", ekstra2: "Arbeid i elektrisk felt", ekstra3: "Elliptisk bane innover",
    kraft1: "Effekt i en krets med indre resistans og motor", kraft2: "Polspenning og parallellkobling", skred1: "Skråplan med friksjon, bremselengde", skred2: "Arbeid og energi på skråplan med friksjon", stjerne1: "Strålingstetthet, oppvarming og effekt", stjerne2: "Wiens forskyvningslov og strålingstetthet",
    ringen1: "Sirkelbevegelse og kunstig tyngde", ringen2: "Vertikal sirkelbevegelse og energibevaring", mork1: "Fotoelektrisk effekt og antall fotoner", mork2: "Løsrivningsarbeid og grensebølgelengde", rela1: "Tidsforlengelse", rela2: "Lengdekontraksjon og samtidighet",
  };
  const SIDE = { maanen: ["krefter", "Krefter"], gruva: ["krefter", "Krefter"], stormen: ["krefter", "Krefter"], rommet: ["bevegelsesmengde-og-stot", "Bevegelsesmengde og støt"], isen: ["termofysikk", "Termofysikk"], frost: ["termofysikk", "Termofysikk"], magnet: ["elektriske-felt-og-krefter", "Elektriske felt og krefter"], planet: ["gravitasjon", "Gravitasjon"], vrak: ["elektromagnetisk-induksjon", "Elektromagnetisk induksjon"], kraft: ["elektrisitet", "Elektrisitet"], skred: ["krefter", "Krefter"], stjerna: ["straling-og-klima", "Stråling og klima"], ringen: ["sirkelbevegelse", "Sirkelbevegelse"], mork: ["kvantefysikk", "Kvantefysikk"], rela: ["spesiell-relativitetsteori", "Spesiell relativitetsteori"], ekstra1: ["bevegelse-og-krefter-i-to-dimensjoner", "Bevegelse i to dimensjoner"], ekstra2: ["elektriske-felt-og-krefter", "Elektriske felt og krefter"], ekstra3: ["gravitasjon", "Gravitasjon"], magnet2: ["magnetiske-felt-og-krefter", "Magnetiske felt og krefter"], fjell: ["bevegelse-og-krefter-i-to-dimensjoner", "Bevegelse i to dimensjoner"], sjakt: ["bevegelse-og-krefter-i-to-dimensjoner", "Bevegelse i to dimensjoner"], grotte: ["bevegelse-og-krefter-i-to-dimensjoner", "Bevegelse i to dimensjoner"] };
  // Omtrent hvor lenge et par bruker på å lande første gang, i minutter. Anslag etter hvor mange steg turen har. Resten tar 10 minutter.
  const MIN = { kraft1: 25, kraft2: 25, stjerne1: 25, stjerne2: 25, skred1: 15, skred2: 15, ringen1: 25, ringen2: 15, mork1: 15, mork2: 15, rela1: 15, rela2: 15, fjell: 15, storm1: 15, rom2: 15, is1: 15, kald1: 15, magnet2: 15, bane2: 15, vrak2: 15, ekstra2: 15, ekstra3: 15, sjakt: 25, grotte: 25, gruve2: 25, storm2: 25, is2: 25, kald2: 25, magnet1: 25, ekstra1: 25 };
  const REKKE = ["maanen", "gruva", "stormen", "rommet", "isen", "frost", "kraft", "skred", "stjerna", "magnet", "planet", "vrak", "ringen", "mork", "rela", "ekstra"], ORDNET = REKKE.flatMap((v) => BANER.filter((b) => b.verden === v));

  // ---------- Kodene. Én elev per linje: navn og kode i valgfri rekkefølge, med eller uten bindestrek. ----------
  const KODE = /(^|[\s,;:|()])([A-HJ-KM-NP-Z2-9]{4})[-– ]?([A-HJ-KM-NP-Z2-9]{4})(?=$|[\s,;:.|()])/;
  function lesListe(tekst) {
    const elever = [], feil = [], sett = new Set();
    for (const linje of String(tekst).split(/\n/)) {
      const r = linje.trim(); if (!r) continue;
      // Med små bokstaver kan et navn på åtte bokstaver likne en kode. Derfor prøves koden slik den er skrevet først, og så med bindestrek eller tall i.
      let m = r.match(KODE); if (!m) { const s = r.toUpperCase().match(KODE); if (s && (/[-–2-9]/.test(s[0]) || s[0].trim().length === r.length)) m = s; }
      if (!m) { feil.push(r); continue; }
      const kode = m[2] + m[3]; if (sett.has(kode)) continue; sett.add(kode);
      const navn = (r.slice(0, m.index) + " " + r.slice(m.index + m[0].length)).replace(/[\s,;:|()]+/g, " ").replace(/^[-– ]+|[-– ]+$/g, "").slice(0, 60); elever.push({ navn, kode });
    }
    return { elever, feil };
  }

  // ---------- Tallene. Alt fra serveren er ukjent innhold til det har vært gjennom her. ----------
  const tall = (x, maks = 1e8) => (typeof x === "number" && Number.isFinite(x) && x > 0 ? Math.min(maks, Math.round(x)) : 0), obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  function les(data, sist) {
    const d = obj(data), brett = {}, mal = {}, dager = {};
    for (const b of BANER) { const n = obj(d.b)[b.id]; if (Array.isArray(n)) brett[b.id] = { forsok: tall(n[0]), klart: tall(n[1]), sek: tall(n[2]), foer: tall(n[3]), prover: tall(n[4]), bestatt: tall(n[5]), st: tall(n[6], 3), kry: tall(n[7], 3), prove: !!n[8] }; }
    for (const [id, n] of Object.entries(obj(d.m)).slice(0, 200)) if (/^[a-z]{1,8}\d{0,3}$/.test(id) && Array.isArray(n)) mal[id] = [tall(n[0]), tall(n[1]), tall(n[2])];
    for (const [dag, n] of Object.entries(obj(d.dager)).slice(0, 100)) if (/^\d{4}-\d\d-\d\d$/.test(dag)) dager[dag] = tall(n, 86400);
    const alle = Object.values(brett), t = Date.parse(sist);
    return { brett, mal, dager, sek: tall(d.sek), inn: tall(d.inn, 999), okter: Object.values(obj(d.okter)).reduce((a, n) => a + tall(n, 9), 0) + tall(d.trening, 999), frie: tall(d.frie?.[0], 99999), sist: Number.isFinite(t) ? t : 0,
      antall: alle.filter((x) => x.st).length, stjerner: alle.reduce((a, x) => a + x.st, 0), kry: alle.reduce((a, x) => a + x.kry, 0), prover: alle.filter((x) => x.prove).length };
  }
  const idag = (n = 0) => { const d = new Date(); d.setDate(d.getDate() - n); return L.idag(d); };
  const uka = (e) => Object.entries(e.dager).reduce((a, [d, n]) => a + (d > idag(7) ? n : 0), 0);
  // Brettet eleven står fast på: minst 5 forsøk uten å klare det. Er det flere, det med flest forsøk.
  const fast = (e) => ORDNET.filter((b) => e.brett[b.id] && !e.brett[b.id].st && e.brett[b.id].forsok >= 5).sort((a, b) => e.brett[b.id].forsok - e.brett[a.id].forsok)[0] || null;
  // Tall det er verdt å spørre eleven om. Lagringen ligger hos eleven og kan endres, men det finnes også vanlige forklaringer, så dette er bare et hint.
  //   uten:  stjerner på brett der spillet aldri har talt en landing. Hver landing telles, også med lenke fra læreren.
  //   kode:  det samme, men brettene er hentet inn med lagringskoden. Vanlig når eleven har byttet maskin.
  //   raskt: tre stjerner, og all tid på brettet (lesing, regning og alle forsøk) er knapt nok til flygingen. Tida er brettets tidskrav + 5 s, eller 15 s der brettet ikke har et slikt krav.
  const MANGE = 3, KNAPT = (b) => (b.mek ? 15 : (b.krav0 || b.krav).tid + 5);
  function uvanlig(e) {
    const ut = [], uten = ORDNET.filter((b) => e.brett[b.id]?.st && !e.brett[b.id].klart), raskt = ORDNET.filter((b) => { const n = e.brett[b.id]; return n?.st === 3 && n.klart && n.foer && n.sek < KNAPT(b); });
    if (raskt.length >= MANGE) ut.push({ type: "raskt", brett: raskt });
    if (uten.length >= MANGE) ut.push({ type: e.inn >= uten.length ? "kode" : "uten", brett: uten, st: uten.reduce((a, b) => a + e.brett[b.id].st, 0) });
    return ut;
  }
  const median = (l) => { const s = [...l].sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0; };
  // Ett tall per brett for hele klassen. foer er forsøkene til og med det første som gikk bra. Elever som ikke har klart det, teller med alle forsøkene sine.
  function perBrett(elever, alle = {}) {
    return ORDNET.map((b) => {
      const x = elever.map((e) => e.brett[b.id]).filter((n) => n && (n.forsok || n.st)), klart = x.filter((n) => n.st), f = x.map((n) => (n.st ? n.foer : n.forsok)).filter(Boolean), a = Array.isArray(alle[b.id]) ? alle[b.id].map((n) => tall(n, 1e12)) : null;
      return { b, provd: x.length, klart: klart.length, forsok: median(f), min: median(x.map((n) => n.sek).filter(Boolean)) / 60, fast: x.filter((n) => !n.st && n.forsok >= 5).length, prove: klart.filter((n) => n.prove).length, alle: a && a[2] >= 10 ? Math.min(100, Math.round((100 * a[3]) / a[2])) : null };
    });
  }
  // Det klassen strever mest med: brett minst tre har prøvd (to i en liten gruppe), der flere står fast eller trenger mange forsøk
  function vanskeligst(elever, alle) { const n = elever.length < 8 ? 2 : 3; return perBrett(elever, alle).filter((r) => r.provd >= n && (r.klart < r.provd || r.forsok >= 4)).map((r) => ({ ...r, poeng: (1 - r.klart / r.provd) * 10 + Math.min(15, r.forsok) })).filter((r) => r.poeng >= 4).sort((a, b) => b.poeng - a.poeng).slice(0, 3); }
  function perMal(elever) { const ut = {}; for (const e of elever) for (const [id, n] of Object.entries(e.mal)) { const u = (ut[id] = ut[id] || { id, provd: 0, bom: 0, elever: 0 }); u.provd += n[0]; u.bom += Math.min(n[0], n[1]); if (n[0]) u.elever++; } return Object.values(ut).filter((u) => u.provd >= 3).sort((a, b) => b.bom / b.provd - a.bom / a.provd); }

  const API = { OM, SIDE, ORDNET, lesListe, les, fast, uvanlig, perBrett, vanskeligst, perMal, median };
  if (NODE) { module.exports = API; return; }

  // ---------- Siden ----------
  const { $, hent, lagre, komma } = Sim, LAGER = "fl-draape-klasser", esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const lagret = obj(hent(LAGER, null)), klasser = (Array.isArray(lagret.klasser) ? lagret.klasser : []).filter((k) => k && Array.isArray(k.elever)).map((k) => ({ navn: String(k.navn || "Klassen"), elever: k.elever.filter((e) => /^[A-HJ-KM-NP-Z2-9]{8}$/.test(e?.kode)).map((e) => ({ navn: String(e.navn || ""), kode: e.kode })) }));
  if (!klasser.length) klasser.push({ navn: "Klassen min", elever: [] });
  let valgt = Math.min(tall(lagret.valgt), klasser.length - 1), svar = {}, alle = {}, skjul = false, sorter = "navn", hentet = 0, runde = 0;
  const skriv = () => lagre(LAGER, { klasser, valgt }), K = () => klasser[valgt], visKode = (k) => `${k.slice(0, 4)}-${k.slice(4)}`;
  const melding = (t, type = "") => { const e = $("dk-melding"); e.hidden = !t; e.className = "jk-melding" + (type ? " " + type : ""); e.textContent = t; };
  const tid = (sek) => { const m = Math.round(sek / 60); return m < 1 ? (sek > 0 ? "< 1 min" : "–") : m < 60 ? `${m} min` : `${Math.floor(m / 60)} t ${m % 60} min`; };
  const naar = (t) => { if (!t) return "–"; const d = L.idag(new Date(t)); return d === idag() ? "i dag" : d === idag(1) ? "i går" : new Date(t).toLocaleDateString("nb-NO", { day: "numeric", month: "short" }); };
  const kopier = async (tekst, knapp) => { try { await navigator.clipboard.writeText(tekst); const for_ = knapp.textContent; knapp.textContent = "Kopiert"; setTimeout(() => { knapp.textContent = for_; }, 1500); } catch { prompt("Kopier teksten:", tekst); } };
  const navnet = (e, i) => (skjul || !e.navn ? `Elev ${i + 1}` : e.navn);

  async function oppdater() {
    const nr = ++runde, koder = K().elever.map((e) => e.kode); vis(); if (!koder.length) return; $("dk-hent").disabled = true; melding("Henter tallene …");
    try {
      const ny = {}; for (let i = 0; i < koder.length; i += 100) { const r = obj(await JK_API.rpc("fl_draape_klasse", { p_koder: koder.slice(i, i + 100) })); for (const k in r) ny[k] = les(r[k]?.data, r[k]?.sist); }
      const v = obj(await JK_API.rpc("fl_draape_vansker", {}).catch(() => ({}))); if (nr !== runde) return; svar = ny; alle = v; hentet = Date.now(); melding("");
    } catch (e) { if (nr !== runde) return; melding(/schema cache/.test(e.message) ? "Klasseoversikten er ikke satt opp på serveren ennå (bygg/supabase/draape-klasse.sql)." : e.message, "feil"); }
    $("dk-hent").disabled = false; vis();
  }

  function visValg() { $("dk-klasse").innerHTML = klasser.map((k, i) => `<option value="${i}"${i === valgt ? " selected" : ""}>${esc(k.navn)} (${k.elever.length})</option>`).join(""); }
  const lenkeSide = (b) => { const s = SIDE[b.id] || SIDE[b.verden]; return `<a href="../tema/${s[0]}">${s[1]}</a>`; };
  function vis() {
    visValg(); const liste = K().elever.map((e, i) => ({ ...e, i, d: svar[e.kode] || null })), med = liste.filter((e) => e.d).map((e) => e.d); $("dk-oversikt").hidden = !liste.length; $("dk-tom").hidden = !!liste.length; $("dk-tid").textContent = hentet ? `Hentet kl. ${new Date(hentet).toLocaleTimeString("nb-NO", { hour: "2-digit", minute: "2-digit" })}` : "";
    if (!liste.length) return;
    // Kort oppsummert
    const boks = (t, u) => `<div><b>${t}</b><span>${u}</span></div>`, aktive = med.filter((e) => uka(e)).length;
    $("dk-tall").innerHTML = boks(`${aktive} av ${liste.length}`, "har spilt de siste sju dagene") + boks(tid(median(med.map((e) => e.sek))), "spilletid (median)") + boks(`${komma(median(med.map((e) => e.antall)), 0)} av ${BANER.length}`, "brett klart (median)") + boks(`${med.filter((e) => fast(e)).length}`, "står fast på et brett");
    // Det vanskeligste
    const v = vanskeligst(med, alle); $("dk-vansker").innerHTML = v.length ? v.map((r) => `<li><strong>${esc(r.b.navn)}</strong> (${L.VERDEN[r.b.verden].navn}): ${r.klart} av ${r.provd} har klart det${r.forsok ? `, vanligvis etter ${komma(r.forsok, r.forsok % 1 ? 1 : 0)} forsøk` : ""}.${r.fast ? ` ${r.fast} står fast.` : ""}<br><span class="dempet">${OM[r.b.id]}. Se ${lenkeSide(r.b)}.</span></li>`).join("") : `<li>${med.length ? "Ingen brett skiller seg ut ennå." : "Ingen tall ennå."}</li>`;
    // Elevene
    const fastTall = (e) => { const f = e.d && fast(e.d); return f ? e.d.brett[f.id].forsok : e.d ? 0 : -1; };
    const ord = { navn: (a, b) => navnet(a, a.i).localeCompare(navnet(b, b.i), "nb", { numeric: true }), klart: (a, b) => (b.d?.antall ?? -1) - (a.d?.antall ?? -1), tid: (a, b) => (b.d?.sek ?? -1) - (a.d?.sek ?? -1), sist: (a, b) => (b.d?.sist ?? 0) - (a.d?.sist ?? 0), fast: (a, b) => fastTall(b) - fastTall(a) }[sorter]; liste.sort(ord);
    $("dk-elever").innerHTML = liste.map((e) => { const d = e.d, f = d && fast(d); return `<tr><th scope="row">${esc(navnet(e, e.i))}</th>${d ? `<td>${d.sek || d.antall ? naar(d.sist) : "ikke ennå"}</td><td>${tid(d.sek)}</td><td>${tid(uka(d))}</td><td>${d.antall}</td><td>${d.stjerner}</td><td>${d.prover}</td><td>${d.okter}</td><td>${f ? `${esc(f.navn)} (${d.brett[f.id].forsok} forsøk)` : ""}</td>` : `<td colspan="8" class="dempet">${hentet ? "Fant ingen tall. Sjekk koden, eller be eleven lage en ny." : ""}</td>`}</tr>`; }).join("");
    // Uvanlige tall. Lukket fra start, så det ikke havner på projektoren.
    const rare = liste.map((e) => ({ e, u: e.d ? uvanlig(e.d) : [] })).filter((x) => x.u.length), navneliste = (l) => l.slice(0, 5).join(", ") + (l.length > 5 ? ` og ${l.length - 5} til` : "");
    const FORKLAR = { raskt: (q, d) => `Tre stjerner på ${q.brett.length} brett der tida knapt rekker til flygingen: ${navneliste(q.brett.map((b) => `${b.navn} (${d.brett[b.id].sek} s)`))}.`, uten: (q) => `${q.st} stjerner på ${q.brett.length} brett der spillet ikke har talt noen landing: ${navneliste(q.brett.map((b) => b.navn))}.`, kode: (q) => `${q.brett.length} brett er hentet inn med en lagringskode: ${navneliste(q.brett.map((b) => b.navn))}.` };
    $("dk-uvanlig").hidden = !rare.length; $("dk-uvanlig-antall").textContent = rare.length === 1 ? "1 elev" : `${rare.length} elever`; $("dk-uvanlig-liste").innerHTML = rare.map(({ e, u }) => `<li><strong>${esc(navnet(e, e.i))}</strong><ul>${u.map((q) => `<li>${esc(FORKLAR[q.type](q, e.d))}</li>`).join("")}</ul></li>`).join("");
    // Rutenettet: elever × brett
    const celle = (e, b) => { const n = e.d?.brett[b.id], hva = !n || (!n.forsok && !n.st) ? "ikke prøvd" : n.st ? `klart, ${n.st} av 3 stjerner${n.foer ? `, forsøk nr. ${n.foer}` : ""}${n.prove ? ", regneprøven bestått" : ""}` : `${n.forsok} forsøk, ikke klart`, k = !n || (!n.forsok && !n.st) ? "" : n.st ? "klart" : n.forsok >= 5 ? "fast" : "provd"; return `<td class="${k}" title="${esc(`${navnet(e, e.i)}, ${b.navn}: ${hva}`)}"><span aria-hidden="true">${k === "klart" ? `${n.st}★${n.prove ? "✓" : ""}` : k ? n.forsok : "·"}</span><span class="skjult-tekst">${hva}</span></td>`; };
    $("dk-rute").innerHTML = `<thead><tr><th scope="col">Elev</th>${ORDNET.map((b) => `<th scope="col"><span>${esc(b.navn)}</span></th>`).join("")}</tr></thead><tbody>${liste.map((e) => `<tr><th scope="row">${esc(navnet(e, e.i))}</th>${ORDNET.map((b) => celle(e, b)).join("")}</tr>`).join("")}</tbody>`;
    // Brettene
    const r = perBrett(med, alle).filter((q) => q.provd), harAlle = r.some((q) => q.alle !== null);
    $("dk-brett").innerHTML = `<thead><tr><th scope="col">Brett</th><th scope="col">Tema</th><th scope="col">Har prøvd</th><th scope="col">Har klart</th><th scope="col">Forsøk (median)</th><th scope="col">Tid (median)</th><th scope="col">Regneprøven</th>${harAlle ? `<th scope="col">Alle elever som har klart det</th>` : ""}</tr></thead><tbody>${r.map((q) => `<tr><th scope="row">${esc(q.b.navn)}</th><td>${OM[q.b.id]}</td><td>${q.provd}</td><td>${q.klart}</td><td>${q.forsok ? komma(q.forsok, q.forsok % 1 ? 1 : 0) : "–"}</td><td>${tid(q.min * 60)}</td><td>${q.prove}</td>${harAlle ? `<td>${q.alle === null ? "–" : `${q.alle} %`}</td>` : ""}</tr>`).join("") || `<tr><td colspan="7">Ingen har prøvd et brett ennå.</td></tr>`}</tbody>`;
    const m = perMal(med); $("dk-maler").innerHTML = m.length ? `<thead><tr><th scope="col">Oppgavetype</th><th scope="col">Elever</th><th scope="col">Oppgaver</th><th scope="col">Med feil underveis</th></tr></thead><tbody>${m.map((u) => { const q = OPPG.hentMal(u.id); return q ? `<tr><th scope="row"><a href="../oppgaver/${q.tema}">${esc(q.tittel)}</a></th><td>${u.elever}</td><td>${u.provd}</td><td>${Math.round((100 * u.bom) / u.provd)} %</td></tr>` : ""; }).join("")}</tbody>` : `<tbody><tr><td>Ingen har løst nok oppgaver ennå.</td></tr></tbody>`;
  }

  // Legge til, fjerne og bytte klasse
  $("dk-skjema").addEventListener("submit", (e) => {
    e.preventDefault(); const r = lesListe($("dk-koder").value), har = new Map(K().elever.map((x) => [x.kode, x])); let nye = 0;
    for (const x of r.elever) if (har.has(x.kode)) { if (x.navn) har.get(x.kode).navn = x.navn; } else { K().elever.push(x); nye++; }
    skriv(); $("dk-koder").value = r.feil.join("\n"); $("dk-koder-svar").textContent = `${nye === 1 ? "1 elev er lagt til." : `${nye} elever er lagt til.`}${r.feil.length ? ` Fant ingen kode i ${r.feil.length === 1 ? "linja" : `de ${r.feil.length} linjene`} som står igjen.` : ""}`; if (r.elever.length) oppdater();
  });
  $("dk-klasse").addEventListener("change", (e) => { valgt = +e.target.value; svar = {}; hentet = 0; skriv(); visRediger(); oppdater(); });
  $("dk-ny").addEventListener("click", () => { const n = prompt("Hva heter klassen?", "Ny klasse"); if (!n?.trim()) return; klasser.push({ navn: n.trim().slice(0, 40), elever: [] }); valgt = klasser.length - 1; svar = {}; hentet = 0; skriv(); visRediger(); vis(); });
  $("dk-hent").addEventListener("click", oppdater);
  $("dk-skjul").addEventListener("change", (e) => { skjul = e.target.checked; vis(); });
  $("dk-sorter").addEventListener("change", (e) => { sorter = e.target.value; vis(); });
  function visRediger() { $("dk-klassenavn").value = K().navn; $("dk-liste").innerHTML = K().elever.map((e, i) => `<li><label class="skjult-tekst" for="dk-n${i}">Navn på elev ${i + 1}</label><input id="dk-n${i}" data-n="${i}" value="${esc(e.navn)}" placeholder="Elev ${i + 1}" maxlength="60"> <code>${visKode(e.kode)}</code> <button type="button" class="knapp lys liten" data-fjern="${i}">Fjern</button></li>`).join(""); }
  $("dk-rediger").addEventListener("toggle", visRediger);
  $("dk-klassenavn").addEventListener("change", (e) => { K().navn = e.target.value.trim().slice(0, 40) || "Klassen min"; skriv(); visValg(); });
  $("dk-liste").addEventListener("change", (e) => { const n = e.target.dataset.n; if (n !== undefined) { K().elever[+n].navn = e.target.value.trim(); skriv(); vis(); } });
  $("dk-liste").addEventListener("click", (e) => { const n = e.target.dataset.fjern; if (n === undefined) return; K().elever.splice(+n, 1); skriv(); visRediger(); vis(); });
  $("dk-kopi-liste").addEventListener("click", (e) => kopier(K().elever.map((x) => `${x.navn} ${visKode(x.kode)}`.trim()).join("\n"), e.target));
  $("dk-slett").addEventListener("click", () => { if (!confirm(`Fjerne «${K().navn}» fra denne nettleseren? Elevene beholder spillet og kodene sine.`)) return; klasser.splice(valgt, 1); if (!klasser.length) klasser.push({ navn: "Klassen min", elever: [] }); valgt = 0; svar = {}; hentet = 0; skriv(); visRediger(); oppdater(); });
  $("dk-kopi-tabell").addEventListener("click", (e) => { const rad = (c) => c.map((x) => String(x).replace(/^([=+@-])/, "'$1").replace(/[\t\n]/g, " ")).join("\t"); kopier([rad(["Elev", "Sist spilt", "Minutter", "Minutter siste 7 dager", "Brett klart", "Stjerner", "Regneprøver", "Økter", ...ORDNET.map((b) => b.navn)]), ...K().elever.map((x, i) => { const d = svar[x.kode]; return rad([navnet(x, i), ...(d ? [L.idag(new Date(d.sist)), Math.round(d.sek / 60), Math.round(uka(d) / 60), d.antall, d.stjerner, d.prover, d.okter, ...ORDNET.map((b) => { const n = d.brett[b.id]; return !n || (!n.forsok && !n.st) ? "" : n.st ? `${n.st} stjerner` : `${n.forsok} forsøk`; })] : [])]); })].join("\n"), e.target); });

  // ---------- Brettoversikten og lenkene ----------
  const adresse = (q) => `${/^https?:/.test(location.protocol) && !/fysikklab\.no$/.test(location.hostname) ? location.origin : "https://fysikklab.no"}/spill/siste-draape${q}`;
  $("dk-verdener").insertAdjacentHTML("beforeend", REKKE.map((id) => { const v = L.VERDEN[id]; return `<tbody><tr class="dk-verden"><th colspan="5" scope="colgroup">${v.navn}${v.fag ? ` · Fysikk ${v.fag === "f1" ? 1 : 2}` : ""}</th></tr>${BANER.filter((b) => b.verden === id).map((b) => { const u = L.UTSTYR.filter((x) => b.typer.includes(x.id)).map((x) => x.navn.toLowerCase()); return `<tr><td><label><input type="checkbox" value="${b.id}" data-verden="${id}"> ${esc(b.navn)}</label></td><td>${OM[b.id]}</td><td>${lenkeSide(b)}</td><td>${MIN[b.id] || 10} min</td><td>${u.join(", ")}</td></tr>`; }).join("")}</tbody>`; }).join(""));
  // Lenkene lages på serveren og krever lærernøkkelen (js/spill/draape-nokkel.js)
  const N = window.DRAAPE_NOKKEL, ANNET = { krana: "krana", motor: "motorrommet", lab: "laboratoriet", frie: "frie oppdrag", uke: "ukens oppdrag", alt: "hele spillet" };
  const navnPaa = (id) => ANNET[id] || L.VERDEN[id]?.navn || BANER.find((b) => b.id === id)?.navn || id, lenkeTil = (k) => adresse(`?kode=${k}`), si = (t) => { $("dk-inn-svar").textContent = t; };
  let lenker = [];
  function valgtNaa() {
    const annet = [...$("dk-annet").querySelectorAll("input:checked")].map((x) => x.value); if (annet.includes("alt")) return ["alt"];
    const v = [...$("dk-verdener").querySelectorAll("input:checked")], ut = [];
    for (const id of REKKE) { const her = v.filter((x) => x.dataset.verden === id).map((x) => x.value), n = BANER.filter((b) => b.verden === id).length; if (her.length === n && L.VERDEN[id].okter) ut.push(id); else ut.push(...her); }
    return [...ut, ...annet];
  }
  function visLenke() { const ut = valgtNaa(); $("dk-valgt").textContent = ut.length ? `Åpner ${ut.map(navnPaa).join(", ")}.` : "Kryss av for det du vil åpne."; $("dk-lag").disabled = !ut.length; $("dk-lenke").value = ""; $("dk-kopi-lenke").disabled = true; }
  function visLenker() { $("dk-lenkene").innerHTML = lenker.map((q, i) => `<li><code>${esc(q.kode)}</code> ${esc(q.aapne.split(",").map(navnPaa).join(", "))} <span class="dempet">til og med ${esc(N.dato(q.til))}</span> <button type="button" class="knapp lys liten" data-kopier="${i}">Kopier</button> <button type="button" class="knapp lys liten" data-slett="${i}">Slett</button></li>`).join("") || `<li class="dempet">Ingen</li>`; }
  async function visInne() {
    const inne = !!N.nokkel; $("dk-inn").hidden = inne; $("dk-inne").hidden = !inne; for (const x of $("dk-verdener").querySelectorAll("input")) x.disabled = !inne; if (!inne) return;
    try { lenker = await N.rpc("fl_draape_kodene", { p_nokkel: N.nokkel }); visLenker(); } catch (e) { if (/ikke riktig/.test(e.message)) { N.ut(); visInne(); si("Lærernøkkelen virker ikke lenger. Logg inn med den nye."); } else si(N.feiltekst(e)); }
  }
  $("dk-inn").addEventListener("submit", async (e) => { e.preventDefault(); si("Sjekker nøkkelen …"); try { const ok = await N.inn($("dk-nokkel").value, $("dk-husk").checked); si(ok ? "" : "Nøkkelen er ikke riktig."); if (ok) { $("dk-nokkel").value = ""; visInne(); } } catch (f) { si(N.feiltekst(f)); } });
  $("dk-ut").addEventListener("click", () => { N.ut(); lenker = []; visInne(); si("Du er logget ut."); });
  $("dk-lag").addEventListener("click", async () => { $("dk-lag").disabled = true; si(""); try { const q = await N.rpc("fl_draape_kode_lag", { p_nokkel: N.nokkel, p_aapne: valgtNaa().join(","), p_dager: +$("dk-varer").value }); lenker.unshift(q); visLenker(); $("dk-lenke").value = lenkeTil(q.kode); $("dk-kopi-lenke").disabled = false; } catch (e) { si(N.feiltekst(e)); } $("dk-lag").disabled = !valgtNaa().length; });
  $("dk-lenkene").addEventListener("click", async (e) => { const d = e.target.dataset, q = lenker[d.kopier ?? d.slett]; if (!q) return; if (d.kopier !== undefined) { kopier(lenkeTil(q.kode), e.target); return; } if (!confirm(`Slette koden ${q.kode}? Da slutter lenken å virke med en gang.`)) return; try { await N.rpc("fl_draape_kode_slett", { p_nokkel: N.nokkel, p_kode: q.kode }); lenker = lenker.filter((x) => x !== q); visLenker(); } catch (f) { si(N.feiltekst(f)); } });
  for (const id of ["dk-verdener", "dk-annet"]) $(id).addEventListener("change", visLenke); $("dk-kopi-lenke").addEventListener("click", (e) => kopier($("dk-lenke").value, e.target)); visLenke(); visInne();
  $("dk-dele-lenke").value = adresse("?del=1"); $("dk-kopi-dele").addEventListener("click", (e) => kopier($("dk-dele-lenke").value, e.target));
  visRediger(); oppdater();
})();
