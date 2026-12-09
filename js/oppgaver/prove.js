// Øv til heldagsprøve (fysikklab.no/oppgaver/heldag) og eksamensøving i Fysikk 2 (fysikklab.no/oppgaver/eksamen).
// Lastes etter motoren, malene, side.js og begrep.js (og eksamen-f2.js på eksamenssiden). data-modus på #opg-app velger siden.
//
// Eksamensøvingen (data-modus="eksamen") bruker de samme delene, men oppgavene i del 1 og del 2 er eksamensoppgavene
// i eksamen-f2.js (OPPG.eksamensoppgaver) med poeng per deloppgave. Del 1 er uten hjelpemidler: begrepsspørsmål og korte
// oppgaver fra banken. Forklar-deler rettes med egenvurdering: eleven krysser av punktene i rettemanualen etter levering.
// Lenken har formatet e2~f2~tittel~tid1~tid2~kapitler~del1~del2.
//
// Del 1 har spørsmål fra begrepstestene (OPPG.begrep) og korte regneoppgaver på nivå 1 som flervalg.
// Del 2 har lengre oppgaver på nivå 2 og 3 der eleven skriver svaret med enhet.
// Prøvemodus: ingen fasit underveis. Del 2 vises når del 1 er levert, og poeng og løsningsforslag når hele prøven er levert.
//
// En prøve ligger i lenken (k) som vanlig tekst, så lenken og QR-koden blir korte:
//   h2~fag~tittel~tid1~tid2~kapitler~del1~del2
// tittel er tom for standardtittelen og ellers base64url. kapitler er numrene i kapitler(fag), skilt med punktum.
// En oppgave fra generatoren er «mal.frø» (frø i base 36, «.f» for flervalg), et begrepsspørsmål er «!test.nr.frø»
// (frøet stokker alternativene). Oppgavene i en del er skilt med _.
// Svarene lagres bare i nettleseren (localStorage), under en nøkkel laget fra hele lenken.
(function () {
  "use strict";
  const app = document.getElementById("opg-app");
  if (!app || !["heldag", "eksamen"].includes(app.dataset.modus) || typeof OPPG === "undefined" || !window.OPPG_SIDE) return;
  const EKS = app.dataset.modus === "eksamen";
  const SIDE = EKS ? "eksamen" : "heldag", VER = EKS ? "e2" : "h2";
  const O = OPPG, S = OPPG_SIDE, esc = S.esc, BOKSTAV = S.BOKSTAV;
  const FAGNAVN = { f1: "Fysikk 1", f2: "Fysikk 2" };
  const MAALING = "Målinger og usikkerhet";   // bare begrepsspørsmål, bare i del 1
  const lagre = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bare denne økta */ } };
  const hent = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const $ = (s) => app.querySelector(s);
  const poengTekst = (p) => String(p).replace(".", ",");

  // ---------- Kapitler og oppgaver ----------
  const kapitler = (fag) => [MAALING, ...new Set(O.temaer.filter((t) => t.fag === fag).map((t) => t.kapittel))];
  const malerIKap = (fag, kap) => O.maler().filter((m) => { const t = S.tema(m.tema); return t && t.fag === fag && t.kapittel === kap; });
  const begrepIKap = (fag, kap) => O.begrep.filter((b) => b.kap === kap && (b.fag === fag || kap === MAALING));

  // Stokking med fast frø (alternativene i et begrepsspørsmål)
  function rng(fro) {
    let a = fro >>> 0 || 1;
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function stokk(liste, fro) {
    const r = rng(fro), l = liste.slice();
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    return l;
  }
  const tilfeldig = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  // Én oppgave i prøven, ferdig laget: { type: "begrep" | "oppg", kap, deler: [...] } der hver del har
  // alternativer ([{ tekst, riktig, melding }]) eller er en regnedel fra motoren
  function lagPunkt(x) {
    if (x.b) {
      const q = O.begrep.find((b) => b.s === x.b && b.i === x.i);
      if (!q) return null;
      let alt = q.alt.map(([tekst, hvorfor], i) => ({ tekst, melding: hvorfor, riktig: i === q.r }));
      if (!alt.every((a) => /^[\d−-]/.test(a.tekst))) alt = stokk(alt, x.fro);   // tall står i stigende rekkefølge
      return { type: "begrep", kap: q.kap, x, tekst: "", deler: [{ sp: q.sp, alternativer: alt, forklaring: q.f, bokstav: "" }] };
    }
    const o = O.lag(x.id, x.fro, x.type);
    if (!o) return null;
    const t = S.tema(o.mal.tema), eks = o.mal.eksamen;
    const kap = eks ? eks.kap[0] : t ? t.kapittel : "";
    return { type: "oppg", eks: !!eks, kap, kapAlle: eks ? eks.kap : [kap], tema: eks ? o.mal.tittel : t ? t.navn : "", x, o, tekst: o.tekst, figur: o.figur, data: o.data, deler: o.deler };
  }
  // Kapitlene til en oppgave (en eksamensoppgave kan ha flere), og kapittelet poengene i en deloppgave telles i
  const kapNavn = (pk) => (pk.o && pk.o.mal.eksamen && pk.o.mal.eksamen.flervalg ? "Alle kapitler" : (pk.kapAlle || [pk.kap]).join(" + "));
  const delKap = (pk, d) => d.kap || pk.kap;

  // ---------- Prøven i lenken ----------
  const kodPunkt = (x) => (x.b ? `!${x.b}.${x.i}.${x.fro.toString(36)}` : `${x.id}.${x.fro.toString(36)}${x.type === "flervalg" ? ".f" : ""}`);
  const standardTittel = (fag) => (EKS ? "Eksamensøving i Fysikk 2" : `Øvingsprøve i ${FAGNAVN[fag]}`);
  const b64 = (t) => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const fraB64 = (t) => decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/"))));
  function kod(p) {
    const t = !p.tittel || p.tittel === standardTittel(p.fag) ? "" : b64(p.tittel);
    const kap = p.kap.map((k) => kapitler(p.fag).indexOf(k)).filter((i) => i >= 0);
    return [VER, p.fag, t, p.t1, p.t2, kap.join("."), p.d1.map(kodPunkt).join("_"), p.d2.map(kodPunkt).join("_")].join("~");
  }
  function lesPunkt(s) {
    if (s.startsWith("!")) {
      const [b, i, fro] = s.slice(1).split(".");
      const x = { b, i: Number(i), fro: parseInt(fro, 36) };
      return O.begrep.some((q) => q.s === b && q.i === x.i) && x.fro > 0 ? x : null;
    }
    const [id, fro, f] = s.split(".");
    const x = { id, fro: parseInt(fro, 36), type: f === "f" ? "flervalg" : "regne" };
    return O.hentMal(id) && x.fro > 0 ? x : null;
  }
  function dekod(k) {
    try {
      const [ver, fag, tittel, t1, t2, kap, d1, d2] = k.split("~");
      if (ver !== VER || !FAGNAVN[fag]) return null;
      const liste = (d) => (d || "").split("_").filter(Boolean).map(lesPunkt).filter(Boolean);
      const tid = (t) => Math.max(0, Math.min(600, Number(t) || 0));
      const alle = kapitler(fag);
      const p = { fag, tittel: tittel ? fraB64(tittel) : standardTittel(fag), t1: tid(t1), t2: tid(t2),
        kap: (kap || "").split(".").map((i) => alle[Number(i)]).filter(Boolean), d1: liste(d1), d2: liste(d2) };
      return p.d1.length || p.d2.length ? p : null;
    } catch (e) { return null; }
  }
  // Nøkkelen til svarene: en enkel hash av hele lenken
  function nokkel(k) {
    let h = 0x811c9dc5;
    for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return "fl-" + SIDE + "-" + (h >>> 0).toString(36) + "-" + k.length;
  }

  // ---------- Trekk en prøve ----------
  // Del 1: omtrent to tredeler begrepsspørsmål og resten korte regneoppgaver (nivå 1, helst med én eller to deler).
  // Del 2: oppgaver på nivå 2 og 3, fordelt på kapitlene og helst fra ulike temaer.
  // Omfanget følger tiden: i del 1 omtrent 5 minutter per oppgave, i del 2 omtrent 6 minutter per poeng
  // (det gir 12 oppgaver på 60 minutter og om lag 20 poeng på 120 minutter, som før).
  const MIN_PER_OPPG1 = 5, MIN_PER_POENG2 = 6, MAKS_N1 = 30, MAKS_N2 = 15;
  const omfang = (t1, t2) => ({ n1: Math.min(MAKS_N1, Math.round(t1 / MIN_PER_OPPG1)), poeng2: Math.round(t2 / MIN_PER_POENG2) });
  // Varigheter å velge mellom: [minutter i alt, navn, del 1, del 2]. 5 timer er delt som eksamen i Fysikk 2 (2 + 3 timer).
  const VARIGHETER = [[45, "45 minutter (skoletime)", 15, 30], [90, "90 minutter (dobbelttime)", 30, 60], [120, "2 timer (halvdagsprøve)", 40, 80],
    [180, "3 timer", 60, 120], [240, "4 timer", 80, 160], [300, "5 timer (som eksamen)", 120, 180]];
  const poeng2 = (x) => { try { const o = O.lag(x.id, x.fro, x.type); return o ? o.deler.reduce((s, d) => s + vektFor(d, 2), 0) : 0; } catch (e) { return 0; } };
  function trekk(fag, kap, n1, maal2) {
    const rekkefolge = (k) => kapitler(fag).indexOf(k);
    const kapR = kap.filter((k) => k !== MAALING && malerIKap(fag, k).length);
    const bPool = new Map(kap.map((k) => [k, tilfeldig(begrepIKap(fag, k))]));
    const r1Pool = new Map(kapR.map((k) => { const m = malerIKap(fag, k); const en = m.filter((x) => x.nivaa === 1); return [k, tilfeldig(en.length ? en : m.filter((x) => x.nivaa <= 2))]; }));
    const r2Pool = new Map(kapR.map((k) => { const m = malerIKap(fag, k); const to = m.filter((x) => x.nivaa >= 2); return [k, tilfeldig(to.length ? to : m)]; }));
    const antB = [...bPool.values()].reduce((s, l) => s + l.length, 0);
    let nR = kapR.length ? Math.round(n1 / 3) : 0;
    let nB = Math.min(antB, n1 - nR);
    nR = kapR.length ? n1 - nB : 0;
    const d1 = [], d2 = [], brukt = new Set();
    // Begrepsspørsmål: én fra hvert kapittel om gangen
    const bKap = kap.filter((k) => bPool.get(k).length);
    for (let i = 0; d1.length < nB && i < nB * 20 && bKap.length; i++) {
      const q = bPool.get(bKap[i % bKap.length]).shift();
      if (q) d1.push({ x: { b: q.s, i: q.i, fro: O.nyttFro() }, kap: q.kap });
    }
    // Korte regneoppgaver i del 1
    const kort = (m) => { try { return O.lag(m.id, 1, "flervalg").deler.length <= 2; } catch (e) { return false; } };
    for (let i = 0, n = 0; n < nR && i < nR * 30; i++) {
      const k = kapR[i % kapR.length], l = r1Pool.get(k);
      const m = l.find((x) => !brukt.has(x.id) && kort(x)) || l.find((x) => !brukt.has(x.id)) || l[0];
      if (!m) continue;
      brukt.add(m.id); n++;
      d1.push({ x: { id: m.id, fro: O.nyttFro(), type: "flervalg" }, kap: k });
    }
    d1.sort((a, b) => rekkefolge(a.kap) - rekkefolge(b.kap) || (a.x.b ? 0 : 1) - (b.x.b ? 0 : 1));
    // Del 2: oppgaver fra kapitlene etter tur til poengsummen er nær målet. En oppgave som gjør prøven
    // mer enn 2 poeng for lang, hoppes over (en kortere oppgave kan passe bedre).
    let sum2 = 0;
    const temaBrukt = new Set(), forStor = new Set();
    for (let i = 0; maal2 > 0 && sum2 < maal2 - 1 && d2.length < MAKS_N2 && i < 300 && kapR.length; i++) {
      const k = kapR[i % kapR.length], l = r2Pool.get(k);
      const ok = (x) => !brukt.has(x.id) && !forStor.has(x.id);
      const m = l.find((x) => ok(x) && !temaBrukt.has(x.tema)) || l.find(ok) || (i > 150 ? l[Math.floor(Math.random() * l.length)] : null);
      if (!m) continue;
      const x = { id: m.id, fro: O.nyttFro(), type: "regne" }, w = poeng2(x);
      if (!w) { forStor.add(m.id); continue; }
      if (d2.length && sum2 + w > maal2 + 2) { forStor.add(m.id); continue; }
      brukt.add(m.id); temaBrukt.add(m.tema); sum2 += w;
      d2.push({ x, kap: k });
    }
    d2.sort((a, b) => rekkefolge(a.kap) - rekkefolge(b.kap));
    return { d1: d1.map((y) => y.x), d2: d2.map((y) => y.x) };
  }

  // ---------- Trekk et eksamenssett i Fysikk 2 ----------
  // Del 1 (2 timer, uten hjelpemidler): 20 begrepsspørsmål (½ p) og 3 korte oppgaver fra banken (del: 1).
  // Del 2 (3 timer): sammensatte oppgaver fra banken (del: 2) til omtrent 34 poeng, helst fra ulike kapitler.
  // En oppgave er bare med når alle kapitlene den bruker, er krysset av. Er banken for liten, fylles del 2
  // med oppgaver på nivå 2 og 3 fra generatoren.
  const EKS_TID = { t1: 120, t2: 180 }, EKS_BEGREP = 20, EKS_KORTE = 3, EKS_POENG2 = 34;
  // Oppgavene i banken som kan trekkes. Flervalgssettene fra tidligere eksamener og oppgave 2 derfra (lange del 1-oppgaver)
  // er bare med når hele eksamenen tas.
  const bankFor = (kap, del) => O.eksamensoppgaver().filter((m) => m.eksamen.del === del && !m.eksamen.flervalg && !(del === 1 && m.eksamen.kilde)
    && m.eksamen.kap.every((k) => kap.includes(k)));
  // Tidligere eksamener i banken: { kilde: navn }, og oppgavene i en av dem
  const kilder = () => new Map(O.eksamensoppgaver().filter((m) => m.eksamen.kilde).map((m) => [m.eksamen.kilde, m.eksamen.kildenavn]));
  function originalSett(kilde, med1, med2) {
    const l = (del) => O.eksamensoppgaver().filter((m) => m.eksamen.kilde === kilde && m.eksamen.del === del).sort((a, b) => a.eksamen.nr - b.eksamen.nr)
      .map((m) => ({ id: m.id, fro: 1, type: "regne" }));
    return { d1: med1 ? l(1) : [], d2: med2 ? l(2) : [] };
  }
  function trekkEksamen(kap, med1, med2) {
    const fag = "f2", rekk = (k) => kapitler(fag).indexOf(k);
    const d1 = [], d2 = [];
    // Velger oppgaver fra lista etter tur, slik at førstekapitlene blir mest mulig ulike
    const spredt = (liste) => {
      const ut = [], brukt = new Set(), rest = liste.slice();
      while (rest.length) {
        const i = Math.max(0, rest.findIndex((m) => !brukt.has(m.eksamen.kap[0])));
        const [m] = rest.splice(i, 1);
        if (brukt.size >= new Set(liste.map((x) => x.eksamen.kap[0])).size) brukt.clear();
        brukt.add(m.eksamen.kap[0]); ut.push(m);
      }
      return ut;
    };
    if (med1) {
      const bKap = kap.filter((k) => begrepIKap(fag, k).length), pool = new Map(bKap.map((k) => [k, tilfeldig(begrepIKap(fag, k))]));
      const b = [];
      for (let i = 0; b.length < EKS_BEGREP && i < EKS_BEGREP * 20 && bKap.length; i++) {
        const q = pool.get(bKap[i % bKap.length]).shift();
        if (q) b.push({ x: { b: q.s, i: q.i, fro: O.nyttFro() }, kap: q.kap });
      }
      b.sort((x, y) => rekk(x.kap) - rekk(y.kap));
      const korte = spredt(tilfeldig(bankFor(kap, 1))).slice(0, EKS_KORTE).sort((x, y) => rekk(x.eksamen.kap[0]) - rekk(y.eksamen.kap[0]));
      d1.push(...b.map((y) => y.x), ...korte.map((m) => ({ id: m.id, fro: O.nyttFro(), type: "regne" })));
    }
    if (med2) {
      let sum = 0;
      const valgt = [];
      for (const m of spredt(tilfeldig(bankFor(kap, 2)))) {
        if (sum >= EKS_POENG2 - 2) break;
        const x = { id: m.id, fro: O.nyttFro(), type: "regne" }, w = poeng2(x);
        if (!w || (valgt.length && sum + w > EKS_POENG2 + 4)) continue;
        valgt.push({ x, kap: m.eksamen.kap[0] }); sum += w;
      }
      // For lite i banken: fyll på med lengre oppgaver fra generatoren
      if (sum < EKS_POENG2 - 4) {
        const kapR = kap.filter((k) => k !== MAALING && malerIKap(fag, k).length);
        const pool = new Map(kapR.map((k) => [k, tilfeldig(malerIKap(fag, k).filter((m) => m.nivaa >= 2))]));
        for (let i = 0; sum < EKS_POENG2 - 2 && i < 200 && kapR.length; i++) {
          const k = kapR[i % kapR.length], m = pool.get(k).shift();
          if (!m) continue;
          const x = { id: m.id, fro: O.nyttFro(), type: "regne" }, w = poeng2(x);
          if (w) { valgt.push({ x, kap: k }); sum += w; }
        }
      }
      valgt.sort((a, b) => rekk(a.kap) - rekk(b.kap));
      d2.push(...valgt.map((y) => y.x));
    }
    return { d1, d2 };
  }
  const nyttTrekk = (p, d1, d2) => (EKS ? trekkEksamen(p.kap, d1.length > 0, d2.length > 0) : trekk(p.fag, p.kap, p.d1.length, maks(d2)));

  // ---------- Poeng ----------
  // Poengene skal speile arbeidsmengden. Som på eksamen i Fysikk 2 gir hvert flervalgsspørsmål ½ poeng (hele del 1
  // og deler med faste svar i del 2). En regnedel i del 2 gir like mange poeng som trinnene i løsningsforslaget (1–3).
  // Riktig verdi med for få gjeldende siffer gir halve poengene.
  const nokkelDel = (del, i, j) => `${del}-${i}-${j}`;
  // Eksamensoppgavene har poengene i malen (d.poeng), og en forklar-del uten poeng gir summen av punktene i rettemanualen.
  const vektFor = (d, del) => (d.poeng != null || d.forklar ? S.delPoeng(d) : d.alternativer ? 0.5 : del === 2 ? Math.max(1, Math.min(3, (d.losning || []).length)) : 1);
  const vekt = (d) => d.vekt || 1;
  const pTekst = (d) => `(${poengTekst(vekt(d))} p)`;
  function vurder(d, svar) {
    const r = vurder1(d, svar);
    return { ...r, poeng: r.poeng * vekt(d) };
  }
  function vurder1(d, svar) {
    // Forklar-deler: poengene er andelen av punktene i rettemanualen som eleven har krysset av for etter levering
    if (d.forklar) {
      if (svar && svar.vurdert) {
        const a = S.kryssAndel(d, svar.kryss);
        return { status: a >= 0.999 ? "riktig" : a > 0 ? "delvis" : "feil", poeng: a, melding: "Etter din egen vurdering." };
      }
      return svar && String(svar.tekst || "").trim()
        ? { status: "vurder", poeng: 0, melding: "Ikke vurdert ennå. Les løsningsforslaget og kryss av for det svaret ditt har med." }
        : { status: "tom", poeng: 0, melding: "Ikke besvart her. Skrev du svaret på papir, kan du krysse av for det svaret har med." };
    }
    if (d.alternativer) {
      if (svar === undefined || svar === null) return { status: "tom", poeng: 0, melding: "Ikke besvart." };
      const a = d.alternativer[svar];
      if (!a) return { status: "tom", poeng: 0, melding: "Ikke besvart." };
      return a.riktig ? { status: "riktig", poeng: 1, melding: "Riktig." } : { status: "feil", poeng: 0, melding: a.melding || "Ikke riktig." };
    }
    if (!svar || !String(svar.tekst || "").trim()) return { status: "tom", poeng: 0, melding: "Ikke besvart." };
    const s = O.sjekk(d, svar);
    const poeng = s.status === "riktig" ? 1 : s.status === "delvis" ? 0.5 : 0;
    const melding = s.status === "feil" && /Prøv igjen\.?$/.test(s.melding) ? s.melding.replace(/\s*Prøv igjen\.?$/, "") || "Ikke riktig." : s.melding;
    return { status: s.status === "ugyldig" ? "feil" : s.status, poeng, melding };
  }
  const maks = (punkter) => punkter.reduce((s, p) => s + p.deler.reduce((a, d) => a + vekt(d), 0), 0);
  const antallDeler = (punkter) => punkter.reduce((s, p) => s + p.deler.length, 0);

  // ---------- Tilpasset øving etter prøven ----------
  // For hver oppgave med tapte poeng:
  //   regneoppgave       samme oppgave med nye tall, og en enklere oppgave i samme tema først hvis alt var feil
  //   begrepsspørsmål    et nytt begrepsspørsmål fra samme kapittel (som ikke var med i prøven)
  // Svakeste kapittel først. Høyst 12 oppgaver.
  const MAKS_OVING = 12;
  function svakheter(d1, d2, svar) {
    const ut = [];
    for (const [nr, liste] of [[1, d1], [2, d2]]) liste.forEach((pk, i) => {
      const v = pk.deler.map((d, j) => vurder(d, svar[nokkelDel(nr, i, j)]));
      const mulig = pk.deler.reduce((s, d) => s + vekt(d), 0), fikk = v.reduce((s, x) => s + x.poeng, 0);
      if (fikk < mulig) ut.push({ pk, tapt: mulig - fikk, alt: fikk === 0 });
    });
    return ut;
  }
  function kapAndel(d1, d2, svar) {
    const m = new Map();
    for (const [nr, liste] of [[1, d1], [2, d2]]) liste.forEach((pk, i) => {
      pk.deler.forEach((d, j) => {
        const kk = delKap(pk, d), k = m.get(kk) || [0, 0];
        k[0] += vurder(d, svar[nokkelDel(nr, i, j)]).poeng; k[1] += vekt(d);
        m.set(kk, k);
      });
    });
    return m;
  }
  function lagOving(p, d1, d2, svar) {
    const andel = kapAndel(d1, d2, svar);
    const a = (k) => { const x = andel.get(k); return x ? x[0] / x[1] : 1; };
    const svake = svakheter(d1, d2, svar).sort((x, y) => a(x.pk.kap) - a(y.pk.kap) || y.tapt - x.tapt);
    const bruktB = new Set(p.d1.filter((x) => x.b).map((x) => x.b + "." + x.i));
    const ut = [];
    for (const { pk, alt } of svake) {
      if (ut.length >= MAKS_OVING) break;
      if (pk.type === "begrep") {
        const ny = tilfeldig(begrepIKap(p.fag, pk.kap).filter((b) => !bruktB.has(b.s + "." + b.i)))[0];
        if (!ny) continue;
        bruktB.add(ny.s + "." + ny.i);
        ut.push({ x: { b: ny.s, i: ny.i, fro: O.nyttFro() }, kap: pk.kap, grunn: `Nytt begrepsspørsmål om ${pk.kap.toLowerCase()}` });
      } else if (pk.eks) {
        // Samme eksamensoppgave med nye tall, og en oppgave fra generatoren i et av temaene den bygger på
        const m = pk.o.mal;
        ut.push({ x: { id: m.id, fro: O.nyttFro(), type: "regne" }, kap: pk.kap, grunn: "Samme oppgave som i prøven, med nye tall" });
        const g = tilfeldig(O.maler().filter((x) => m.eksamen.temaer.includes(x.tema) && x.nivaa >= 2))[0];
        if (g) ut.push({ x: { id: g.id, fro: O.nyttFro(), type: "regne" }, kap: S.tema(g.tema).kapittel, grunn: `Øv mer på ${S.tema(g.tema).navn.toLowerCase()}` });
      } else {
        const m = pk.o.mal;
        if (alt && m.nivaa > 1) {
          const lett = tilfeldig(O.maler().filter((x) => x.tema === m.tema && x.nivaa < m.nivaa))[0];
          if (lett) ut.push({ x: { id: lett.id, fro: O.nyttFro(), type: "regne" }, kap: pk.kap, grunn: `Enklere oppgave i samme tema (${pk.tema.toLowerCase()})` });
        }
        ut.push({ x: { id: m.id, fro: O.nyttFro(), type: "regne" }, kap: pk.kap, grunn: "Samme oppgave som i prøven, med nye tall" });
      }
    }
    return ut.slice(0, MAKS_OVING);
  }
  // Videre øving for kapitler under 75 %: temasidene der det ble tapt poeng, og begrepstesten for kapittelet
  function videre(p, d1, d2, svar) {
    const andel = kapAndel(d1, d2, svar);
    const svake = svakheter(d1, d2, svar);
    return [...andel].filter(([, [pp, mm]]) => pp / mm < 0.75)
      .sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])
      .map(([k]) => {
        const temaer = [...new Map(svake.filter((s) => s.pk.type === "oppg" && s.pk.kapAlle.includes(k)).flatMap((s) => (s.pk.eks
          ? s.pk.o.mal.eksamen.temaer.filter((id) => S.tema(id) && S.tema(id).kapittel === k).map((id) => [id, S.tema(id).navn])
          : [[s.pk.o.mal.tema, s.pk.tema]]))).entries()];
        const tester = [...new Set(begrepIKap(p.fag, k).map((b) => b.s))];
        const lenker = [...temaer.map(([id, navn]) => `<a href="${esc(id)}">Oppgaver: ${esc(navn.toLowerCase())}</a>`),
          ...tester.map((t) => `<a href="../opplegg/begrep-${esc(t)}">Begrepstesten</a>`)];
        return `<li><strong>${esc(k)}</strong>${lenker.length ? ": " + lenker.join(" · ") : ""}</li>`;
      }).join("");
  }

  // ---------- Utskrift ----------
  const kapTekst = (p) => p.kap.join(", ");
  function oppgaveHtml(p, nr, medPlass, visPoeng) {
    return `<section class="opg${p.eks && (p.o.mal.eksamen.del === 2 || p.o.mal.eksamen.kilde) ? " eks" : ""}"><h3>Oppgave ${nr}${p.eks ? ` <span>${poengTekst(p.deler.reduce((a, d) => a + vekt(d), 0))} poeng</span>` : ""}</h3>
      ${p.figur ? `<figure>${p.figur}</figure>` : ""}${p.tekst ? `<p>${p.tekst}</p>` : ""}${p.data || ""}
      <ol class="deler">${p.deler.map((d) => `<li>${S.ingressHtml(d)}<p>${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}${visPoeng ? ` <span class="poeng">${pTekst(d)}</span>` : ""}</p>${d.alternativer ? d.alternativer.map((a, i) => `<span class="alt">${BOKSTAV[i]}&nbsp;&nbsp;${a.tekst}</span>`).join("") : medPlass ? `<div class="plass" style="height:${10 + 8 * vekt(d)}mm"></div>` : ""}</li>`).join("")}</ol></section>`;
  }
  function oppgaveark(prove, d1, d2) {
    const t = prove.tittel || "Øvingsprøve";
    return S.utskrift(t, `<div class="topp"><h1>${esc(t)}</h1><span>Navn: ______________________</span></div>
      <p class="info">${FAGNAVN[prove.fag]} · ${esc(kapTekst(prove))}</p>
      ${d1.length ? `<h2>${delenavnFor(1)}${prove.t1 ? ` (${prove.t1} min)` : ""}</h2>
      <p class="info">${EKS ? "Ingen hjelpemidler er tillatt. Flervalgsoppgavene har ett riktig svar, som gir ½ poeng. Poengene står ved hver deloppgave." : "Du kan bruke kalkulator, men ikke formelsamling. Velg ett svar på hver oppgave. Hvert riktig svar gir ½ poeng."} Del 1 har ${poengTekst(maks(d1))} poeng.</p>
      ${d1.map((p, i) => oppgaveHtml(p, p.nr || i + 1, EKS, EKS)).join("")}` : ""}
      ${d2.length ? `<div class="${d1.length ? "ny-side" : ""}"><h2>Del 2 – med hjelpemidler${prove.t2 ? ` (${prove.t2} min)` : ""}</h2>
      <p class="info">Du kan bruke formelsamling og kalkulator. ${S.konstanter} Vis utregningene, og svar med riktig antall gjeldende siffer og enhet. Poengene står ved hver deloppgave. Del 2 har ${poengTekst(maks(d2))} poeng.</p>
      ${d2.map((p, i) => oppgaveHtml(p, p.nr || i + 1, true, true)).join("")}</div>` : ""}
      <p class="bunn">Laget med fysikklab.no/oppgaver/${SIDE}</p>`);
  }
  function losningHtml(p, nr) {
    return `<section class="opg${p.eks && (p.o.mal.eksamen.del === 2 || p.o.mal.eksamen.kilde) ? " eks" : ""}"><h3>Oppgave ${nr} <span>${esc(kapNavn(p))}${p.tema ? " · " + esc(p.tema) : ""}</span></h3>
      ${p.figur ? `<figure>${p.figur}</figure>` : ""}${p.tekst ? `<p>${p.tekst}</p>` : ""}${p.data || ""}
      <ol class="deler">${p.deler.map((d) => `<li class="losning">${S.ingressHtml(d)}<p>${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}</p>${p.type === "begrep" ? begrepSvar(d) : S.svarTekst(d, true)}</li>`).join("")}</ol></section>`;
  }
  // Begrepsspørsmål: alternativet slutter med punktum, så det står ikke i parentes som i svarTekst
  function begrepSvar(d) {
    const i = d.alternativer.findIndex((a) => a.riktig);
    return `<p class="svar"><strong>Riktig svar: ${BOKSTAV[i]}.</strong> ${d.forklaring || ""}</p>`;
  }
  function losningsark(prove, d1, d2) {
    const t = prove.tittel || "Øvingsprøve";
    const fv = d1.flatMap((p, i) => p.deler.filter((d) => d.alternativer).map((d) => [i + 1, d]));
    const tabell = fv.length ? `<table><thead><tr><th>Del 1</th>${fv.map(([n, d]) => `<th>${n}${d.bokstav}</th>`).join("")}</tr></thead>
      <tbody><tr><th>Svar</th>${fv.map(([, d]) => `<td>${BOKSTAV[d.alternativer.findIndex((a) => a.riktig)]}</td>`).join("")}</tr></tbody></table>` : "";
    return S.utskrift("Løsningsforslag – " + t, `<div class="topp"><h1>Løsningsforslag: ${esc(t)}</h1><span>${FAGNAVN[prove.fag]}</span></div>
      <p class="info">${esc(kapTekst(prove))}. ${EKS ? `Del 1: ${poengTekst(maks(d1))} poeng, ½ poeng per flervalgsoppgave. Del 2: ${poengTekst(maks(d2))} poeng. Poengene står ved hver deloppgave. Forklaringer rettes etter punktene i rettemanualen.` : `Del 1: ½ poeng per riktig svar, ${poengTekst(maks(d1))} poeng. Del 2: poeng etter arbeidsmengde (står ved hver deloppgave), ${poengTekst(maks(d2))} poeng.`} Riktig verdi med for få gjeldende siffer gir halve poengene.</p>
      ${tabell}
      ${d1.length ? `<h2>Del 1</h2>${d1.map((p, i) => losningHtml(p, p.nr || i + 1)).join("")}` : ""}
      ${d2.length ? `<div class="${d1.length ? "ny-side" : ""}"><h2>Del 2</h2>${d2.map((p, i) => losningHtml(p, p.nr || i + 1)).join("")}</div>` : ""}`);
  }

  // ---------- Oppsettet ----------
  const VALG = "fl-" + SIDE + "-valg";
  const delenavnFor = (del) => (del === 1 ? (EKS ? "Del 1 – uten hjelpemidler" : "Del 1 – uten formelsamling") : "Del 2 – med hjelpemidler");
  function oppsett(fra) {
    const v = { fag: (window.Fag && window.Fag.hent && FAGNAVN[window.Fag.hent()]) ? window.Fag.hent() : "f2", kap: { f1: [], f2: [] }, varighet: 180, t1: 60, t2: 120, klokke: true, ...(hent(VALG) || {}), ...(fra || {}) };
    if (!FAGNAVN[v.fag]) v.fag = "f2";
    v.kap = { f1: [], f2: [], ...v.kap };
    app.innerHTML = `<section class="opg-steg" aria-labelledby="hd-s1"><h2 id="hd-s1"><span class="opg-stegnr">1</span> Velg fag og kapitler</h2>
        <p class="opg-fagvalg" role="group" aria-label="Fag">${Object.keys(FAGNAVN).map((f) => `<button type="button" class="filter-knapp ${f}" data-fagvalg="${f}">${FAGNAVN[f]}</button>`).join("")}</p>
        <p class="jk-dempet">Kryss av kapitlene dere har hatt.</p>
        ${Object.keys(FAGNAVN).map((f) => `<fieldset class="hd-kapitler" data-velgfag="${f}"><legend class="hopp">Kapitler i ${FAGNAVN[f]}</legend>${kapitler(f).map((k) => {
          const nb = begrepIKap(f, k).length, nm = malerIKap(f, k).length;
          if (!nb && !nm) return "";
          const info = [nb ? `${nb} begrepsspørsmål` : "", nm ? `${nm} oppgavetyper` : "bare del 1"].filter(Boolean).join(" · ");
          return `<label><input type="checkbox" data-kap="${esc(k)}"${v.kap[f].includes(k) ? " checked" : ""}> <span>${esc(k)}<small>${info}</small></span></label>`;
        }).join("")}
        <p class="hd-alle"><button type="button" class="opg-lenkeknapp" data-alle="1">Velg alle</button> <button type="button" class="opg-lenkeknapp" data-alle="0">Fjern alle</button></p></fieldset>`).join("")}
      </section>
      <section class="opg-steg" aria-labelledby="hd-s2"><h2 id="hd-s2"><span class="opg-stegnr">2</span> Lag prøven</h2>
        <div class="opg-innst">
          <label>Varighet <select id="hd-varighet">${VARIGHETER.map(([m, navn]) => `<option value="${m}"${Number(v.varighet) === m ? " selected" : ""}>${navn}</option>`).join("")}<option value="egen"${v.varighet === "egen" ? " selected" : ""}>Velg minuttene selv</option></select></label>
          <label data-egen>Del 1: minutter <input type="number" id="hd-t1" min="0" max="300" step="5" value="${v.t1}"></label>
          <label data-egen>Del 2: minutter <input type="number" id="hd-t2" min="0" max="300" step="5" value="${v.t2}"></label>
          <label class="opg-avkrysning"><input type="checkbox" id="hd-klokke"${v.klokke === false ? "" : " checked"}> Vis klokke</label>
          <label class="opg-bred">Tittel <input type="text" id="hd-tittel" maxlength="80"></label>
          <button type="button" class="knapp" id="hd-lag">Lag prøven</button>
        </div>
        <p class="jk-dempet" id="hd-omfang" aria-live="polite"></p>
        <p class="opg-melding" id="hd-melding" role="status"></p>
      </section>`;
    let fag = v.fag;
    const tittelFelt = $("#hd-tittel");
    const standard = standardTittel;
    tittelFelt.value = v.tittel || standard(fag);
    function visFag(f) {
      if (tittelFelt.value === standard(fag)) tittelFelt.value = standard(f);
      fag = f;
      for (const k of app.querySelectorAll("[data-fagvalg]")) k.setAttribute("aria-pressed", String(k.dataset.fagvalg === fag));
      for (const d of app.querySelectorAll("[data-velgfag]")) d.hidden = d.dataset.velgfag !== fag;
    }
    for (const k of app.querySelectorAll("[data-fagvalg]")) k.onclick = () => visFag(k.dataset.fagvalg);
    for (const k of app.querySelectorAll("[data-alle]")) k.onclick = () => { for (const b of k.closest("fieldset").querySelectorAll("[data-kap]")) b.checked = k.dataset.alle === "1"; };
    visFag(fag);
    const tall = (id, lo, hi, std) => { const n = Number($(id).value); return Number.isFinite(n) && $(id).value !== "" ? Math.max(lo, Math.min(hi, Math.round(n))) : std; };
    // Tiden for hver del: fra varigheten som er valgt, eller fra feltene når brukeren velger minuttene selv
    const varighet = $("#hd-varighet");
    function tider() {
      const fast = VARIGHETER.find(([m]) => String(m) === varighet.value);
      return fast ? { t1: fast[2], t2: fast[3] } : { t1: tall("#hd-t1", 0, 300, 60), t2: tall("#hd-t2", 0, 300, 120) };
    }
    function visOmfang() {
      const egen = varighet.value === "egen";
      for (const l of app.querySelectorAll("[data-egen]")) l.hidden = !egen;
      const { t1, t2 } = tider(), o = omfang(t1, t2);
      if (!egen) { $("#hd-t1").value = t1; $("#hd-t2").value = t2; }
      const deler = [];
      if (o.n1) deler.push(`Del 1: ${t1} minutter, ${o.n1} ${o.n1 === 1 ? "oppgave" : "oppgaver"}`);
      if (o.poeng2) deler.push(`Del 2: ${t2} minutter, omtrent ${o.poeng2} poeng`);
      $("#hd-omfang").textContent = deler.length ? deler.join(". ") + ". Antallet oppgaver følger tiden." : "Velg minst 5 minutter.";
    }
    varighet.onchange = visOmfang;
    $("#hd-t1").oninput = $("#hd-t2").oninput = visOmfang;
    visOmfang();
    $("#hd-lag").onclick = () => {
      const kap = [...app.querySelectorAll(`[data-velgfag="${fag}"] [data-kap]:checked`)].map((b) => b.dataset.kap);
      const { t1, t2 } = tider(), { n1, poeng2: maal2 } = omfang(t1, t2), klokke = $("#hd-klokke").checked;
      const valgt = { f1: [], f2: [], ...v.kap }; valgt[fag] = kap;
      lagre(VALG, { fag, kap: valgt, varighet: varighet.value === "egen" ? "egen" : Number(varighet.value), t1, t2, klokke });
      const m = $("#hd-melding");
      m.className = "opg-melding feil";
      if (!kap.length) { m.textContent = "Kryss av minst ett kapittel."; return; }
      if (!n1 && !maal2) { m.textContent = "Prøven må vare minst 5 minutter."; return; }
      const { d1, d2 } = trekk(fag, kap, n1, maal2);
      if (!d1.length && !d2.length) { m.textContent = "Fant ingen oppgaver i kapitlene du har valgt."; return; }
      m.textContent = ""; m.className = "opg-melding";
      const tittel = tittelFelt.value.trim() || standard(fag);
      const k = kod({ fag, tittel, t1: klokke ? t1 : 0, t2: klokke ? t2 : 0, kap, d1, d2 });
      history.pushState(null, "", "?k=" + k + "&l=1");
      start();
      window.scrollTo({ top: app.offsetTop - 80, behavior: "smooth" });
    };
  }

  // ---------- Oppsettet på eksamenssiden ----------
  const EKS_DELER = [["begge", "Hele eksamen: del 1 (2 timer) og del 2 (3 timer)"], ["1", "Bare del 1 (2 timer, uten hjelpemidler)"], ["2", "Bare del 2 (3 timer, med hjelpemidler)"]];
  function oppsettEksamen() {
    const fag = "f2", alle = kapitler(fag);
    const v = { kap: alle, deler: "begge", klokke: true, sett: "", ...(hent(VALG) || {}) };
    const tidligere = [...kilder()];
    app.innerHTML = `<section class="opg-steg" aria-labelledby="hd-s1"><h2 id="hd-s1"><span class="opg-stegnr">1</span> Velg kapitler</h2>
        <p class="jk-dempet">Alle kapitlene er med på eksamen. Fjern krysset for kapitler dere ikke har hatt ennå.</p>
        <fieldset class="hd-kapitler"><legend class="hopp">Kapitler i Fysikk 2</legend>${alle.map((k) => {
          const nb = begrepIKap(fag, k).length, ne = O.eksamensoppgaver().filter((m) => m.eksamen.kap.includes(k)).length;
          if (!nb && !ne) return "";
          const info = [nb ? `${nb} begrepsspørsmål` : "", ne ? `${ne} eksamensoppgaver` : "bare del 1"].filter(Boolean).join(" · ");
          return `<label><input type="checkbox" data-kap="${esc(k)}"${v.kap.includes(k) ? " checked" : ""}> <span>${esc(k)}<small>${info}</small></span></label>`;
        }).join("")}
        <p class="hd-alle"><button type="button" class="opg-lenkeknapp" data-alle="1">Velg alle</button> <button type="button" class="opg-lenkeknapp" data-alle="0">Fjern alle</button></p></fieldset>
      </section>
      <section class="opg-steg" aria-labelledby="hd-s2"><h2 id="hd-s2"><span class="opg-stegnr">2</span> Lag settet</h2>
        <div class="opg-innst">
          <label>Sett <select id="hd-sett"><option value="">Blandet sett fra banken</option>${tidligere.map(([id, navn]) => `<option value="${id}"${v.sett === id ? " selected" : ""}>${esc(navn)} (hele settet)</option>`).join("")}</select></label>
          <label>Omfang <select id="hd-deler">${EKS_DELER.map(([id, navn]) => `<option value="${id}"${v.deler === id ? " selected" : ""}>${navn}</option>`).join("")}</select></label>
          <label class="opg-avkrysning"><input type="checkbox" id="hd-klokke"${v.klokke === false ? "" : " checked"}> Vis klokke</label>
          <label class="opg-bred">Tittel <input type="text" id="hd-tittel" maxlength="80"></label>
          <button type="button" class="knapp" id="hd-lag">Lag eksamenssettet</button>
        </div>
        <p class="jk-dempet" id="hd-omfang" aria-live="polite"></p>
        <p class="opg-melding" id="hd-melding" role="status"></p>
      </section>`;
    const tittelFelt = $("#hd-tittel");
    tittelFelt.value = v.tittel || standardTittel(fag);
    const valgte = () => [...app.querySelectorAll("[data-kap]:checked")].map((b) => b.dataset.kap);
    function visOmfang() {
      const kap = valgte(), n1 = bankFor(kap, 1).length, n2 = bankFor(kap, 2).length, d = $("#hd-deler").value, sett = $("#hd-sett").value;
      app.querySelector(".hd-kapitler").closest("section").hidden = !!sett;
      if (sett) { $("#hd-omfang").textContent = `${kilder().get(sett)} med de originale oppgavene og oppgavenumrene. Del 1: 2 timer uten hjelpemidler. Del 2: 3 timer.`; return; }
      const tekst = [];
      if (d !== "2") tekst.push(`Del 1: ${EKS_BEGREP} flervalgsoppgaver og ${Math.min(EKS_KORTE, n1)} korte oppgaver uten hjelpemidler (${n1} i banken passer med kapitlene).`);
      if (d !== "1") tekst.push(`Del 2: sammensatte oppgaver til omtrent ${EKS_POENG2} poeng (${n2} i banken passer med kapitlene${n2 < 4 ? ", så noen oppgaver kommer fra oppgavegeneratoren" : ""}).`);
      $("#hd-omfang").textContent = kap.length ? tekst.join(" ") : "Kryss av minst ett kapittel.";
    }
    for (const b of app.querySelectorAll("[data-kap]")) b.onchange = visOmfang;
    $("#hd-deler").onchange = $("#hd-sett").onchange = visOmfang;
    for (const k of app.querySelectorAll("[data-alle]")) k.onclick = () => { for (const b of app.querySelectorAll("[data-kap]")) b.checked = k.dataset.alle === "1"; visOmfang(); };
    visOmfang();
    $("#hd-lag").onclick = () => {
      const kap = valgte(), deler = $("#hd-deler").value, klokke = $("#hd-klokke").checked, sett = $("#hd-sett").value;
      lagre(VALG, { kap, deler, klokke, sett });
      const m = $("#hd-melding");
      m.className = "opg-melding feil";
      if (!kap.length && !sett) { m.textContent = "Kryss av minst ett kapittel."; return; }
      const med1 = deler !== "2", med2 = deler !== "1";
      const { d1, d2 } = sett ? originalSett(sett, med1, med2) : trekkEksamen(kap, med1, med2);
      if (!d1.length && !d2.length) { m.textContent = "Fant ingen oppgaver i kapitlene du har valgt."; return; }
      m.textContent = ""; m.className = "opg-melding";
      const egen = tittelFelt.value.trim();
      const tittel = sett && (!egen || egen === standardTittel(fag)) ? `${kilder().get(sett)} i Fysikk 2` : egen || standardTittel(fag);
      const k = kod({ fag, tittel, t1: klokke && med1 ? EKS_TID.t1 : 0, t2: klokke && med2 ? EKS_TID.t2 : 0, kap: sett ? alle : kap, d1, d2 });
      history.pushState(null, "", "?k=" + k + "&l=1");
      start();
      window.scrollTo({ top: app.offsetTop - 80, behavior: "smooth" });
    };
  }

  // ---------- Prøven ----------
  let klokke = null;
  function prove(k, p, laerer) {
    const N = nokkel(k);
    const d1 = p.d1.map(lagPunkt).filter(Boolean), d2 = p.d2.map(lagPunkt).filter(Boolean);
    for (const [del, liste] of [[1, d1], [2, d2]]) for (const pk of liste) for (const d of pk.deler) d.vekt = vektFor(d, del);
    // En hel tidligere eksamen beholder oppgavenumrene fra eksamenssettet
    const fra = new Set([...d1, ...d2].map((pk) => (pk.o && pk.o.mal.eksamen && pk.o.mal.eksamen.kilde) || ""));
    if (fra.size === 1 && [...fra][0]) for (const pk of [...d1, ...d2]) pk.nr = pk.o.mal.eksamen.nr;
    const pk0nr = fra.size === 1 && !![...fra][0];   // et helt sett: nye oppgaver blir et blandet sett med standardtittel
    const tilstand = () => hent(N) || { fase: "start", svar: {} };
    const sett = (t) => lagre(N, t);
    if (p.tittel) document.title = p.tittel + " – fysikklab.no";
    const delenavn = delenavnFor;

    function tegn() {
      clearInterval(klokke);
      const t = tilstand();
      if (t.fase === "del1" && !d1.length) { t.fase = "del2"; t.start2 = t.start2 || Date.now(); sett(t); }
      if (t.fase === "start") return t.fase === "start" && laerer ? tegnLaerer() : tegnStart();
      if (t.fase === "pause") return tegnPause();
      if (t.fase === "del1") return tegnDel(1, d1);
      if (t.fase === "del2") return tegnDel(2, d2);
      if (t.fase === "oving" && t.ov) return tegnOving();
      return tegnResultat();
    }

    function oversiktHtml() {
      const del = (navn, liste, tid) => liste.length ? `<li><strong>${navn}:</strong> ${liste.length} ${liste.length === 1 ? "oppgave" : "oppgaver"}, ${poengTekst(maks(liste))} poeng${tid ? `, ${tid} minutter` : ""}</li>` : "";
      return `<ul class="hd-fakta">${del(EKS ? "Del 1 – uten hjelpemidler" : "Del 1 – kalkulator, men ikke formelsamling", d1, p.t1)}${del("Del 2 – med formelsamling og kalkulator", d2, p.t2)}<li><strong>Kapitler:</strong> ${esc(kapTekst(p))}</li></ul>`;
    }
    function startKnapp() {
      const t = tilstand();
      t.fase = d1.length ? "del1" : "del2";
      t[d1.length ? "start1" : "start2"] = Date.now();
      sett(t); tegn(); window.scrollTo({ top: app.offsetTop - 80 });
    }

    // Eleven åpner en delt lenke
    function tegnStart() {
      app.innerHTML = `<div class="hd-boks"><h2>${esc(p.tittel || "Øvingsprøve")}</h2><p class="jk-dempet">${FAGNAVN[p.fag]}</p>${oversiktHtml()}
        <p>Du får ingen fasit underveis. Når du leverer del 1, kommer del 2. Når du leverer hele prøven, får du poeng og løsningsforslag. Svarene lagres i nettleseren, så du kan laste siden på nytt uten å miste dem.</p>
        <p class="knapper"><button type="button" class="knapp" id="hd-start">Start ${d1.length ? "del 1" : "prøven"}</button> <button type="button" class="knapp lys" id="hd-skriv">Skriv ut prøven</button></p></div>
        <p class="jk-dempet"><a href="${SIDE}">${EKS ? "Lag et nytt eksamenssett" : "Lag din egen prøve"}</a></p>`;
      $("#hd-start").onclick = startKnapp;
      $("#hd-skriv").onclick = () => S.skriv(oppgaveark(p, d1, d2));
    }

    // Rett etter at prøven er laget (og med &l=1 i adressen): utskrift, deling og start
    function tegnLaerer() {
      const lenke = S.settLenke(k, SIDE + ".html");
      const liste = (l, del) => l.map((x, i) => `<li><span class="hd-nr">${del}.${i + 1}</span><span>${esc(kapNavn(x))} · ${x.type === "begrep" ? "Begrepsspørsmål" : x.eks ? esc(x.tema) : esc(x.tema) + " · " + esc(x.o.mal.tittel)}</span>${x.type === "begrep" ? "" : x.eks ? `<span class="opg-niva">${poengTekst(x.deler.reduce((a, d) => a + vekt(d), 0))} p</span>` : `<span class="opg-niva">Nivå ${x.o.mal.nivaa}</span>`}</li>`).join("");
      app.innerHTML = `<div class="hd-boks"><h2>${esc(p.tittel || "Øvingsprøve")}</h2><p class="jk-dempet">${FAGNAVN[p.fag]}</p>${oversiktHtml()}
          <p class="knapper"><button type="button" class="knapp" id="hd-start">Start prøven</button> <button type="button" class="knapp lys" id="hd-ny">Trekk nye oppgaver</button> <a class="knapp lys" href="${SIDE}">Endre valgene</a></p></div>
        <div class="opg-bruk hd-bruk">
          <div><h3>Skriv ut</h3><p class="knapper"><button type="button" class="knapp" id="hd-skriv">Prøven</button><button type="button" class="knapp lys" id="hd-skriv-los">Løsningsforslag</button></p>
            <h3 class="hd-h3">Oppgavene</h3><ol class="hd-liste">${liste(d1, 1)}${liste(d2, 2)}</ol></div>
          <div><h3>Del med elevene</h3>
            <div class="opg-del-lenke"><div class="opg-qr" id="hd-qr"></div><div>
              <p class="opg-lenketekst"><a id="hd-lenke" href="?k=${k}" target="_blank" rel="noopener">${esc(lenke.replace(/^https?:\/\//, ""))}</a></p>
              <p class="knapper"><button type="button" class="knapp" id="hd-kopier">Kopier lenken</button></p>
              <p class="jk-dempet">Alle som åpner lenken, får de samme oppgavene. Elevene ser fasit først når de har levert. Lenken er ikke låst, så bruk utskrift hvis prøven skal telle.</p>
            </div></div></div>
        </div>`;
      $("#hd-start").onclick = startKnapp;
      $("#hd-ny").onclick = () => {
        const { d1: n1, d2: n2 } = nyttTrekk(p, d1, d2);
        history.replaceState(null, "", "?k=" + kod({ ...p, tittel: pk0nr ? standardTittel(p.fag) : p.tittel, d1: n1, d2: n2 }) + "&l=1");
        start();
      };
      $("#hd-skriv").onclick = () => S.skriv(oppgaveark(p, d1, d2));
      $("#hd-skriv-los").onclick = () => S.skriv(losningsark(p, d1, d2));
      $("#hd-kopier").onclick = async () => {
        const b = $("#hd-kopier");
        try { await navigator.clipboard.writeText(lenke); b.textContent = "Kopiert!"; } catch (e) { b.textContent = "Marker lenken og kopier den"; }
        setTimeout(() => (b.textContent = "Kopier lenken"), 2000);
      };
      if (window.FL_VERKTOY) FL_VERKTOY.lastQR().then(() => { $("#hd-qr").innerHTML = FL_VERKTOY.qrSvg(lenke); }).catch(() => {});
    }

    function tegnPause() {
      app.innerHTML = `<div class="hd-boks"><h2>Del 1 er levert</h2>
        <p>Del 2 har ${d2.length} ${d2.length === 1 ? "oppgave" : "oppgaver"} og ${poengTekst(maks(d2))} poeng${p.t2 ? `. Du har ${p.t2} minutter` : ""}. Nå kan du bruke formelsamling og kalkulator.</p>
        <p class="jk-dempet">Du ser resultatet av del 1 når du har levert hele prøven.</p>
        <p class="knapper"><button type="button" class="knapp" id="hd-start2">Start del 2</button> <a class="knapp lys" href="../opplegg/formelsamling" target="_blank" rel="noopener">Formelsamlingen</a></p></div>`;
      $("#hd-start2").onclick = () => { const t = tilstand(); t.fase = "del2"; t.start2 = Date.now(); sett(t); tegn(); window.scrollTo({ top: app.offsetTop - 80 }); };
    }

    // Én del: alle oppgavene, en linje med klokke og levering øverst
    function tegnDel(del, liste) {
      const t = tilstand();
      const start = t["start" + del] || Date.now();
      const min = del === 1 ? p.t1 : p.t2;
      const hjelp1 = EKS ? "Ingen hjelpemidler: ikke kalkulator og ikke formelsamling. Tallene er valgt så du kan regne for hånd. Velg ett svar på flervalgsoppgavene. Regnesvar skriver du med enhet, og forklaringer i tekstfeltet (eller på papir). Du kan endre svarene til du leverer."
        : "Du kan bruke kalkulator, men ikke formelsamling. Velg ett svar på hver oppgave. Du kan endre svaret til du leverer.";
      app.innerHTML = `<div class="hd-linje" role="region" aria-label="Status for prøven">
          <span class="hd-del">${delenavn(del)}</span>
          <span class="hd-klokke" aria-live="off"></span>
          <span class="hd-besvart" aria-live="polite"></span>
          <button type="button" class="knapp liten" id="hd-lever">${del === 1 && d2.length ? "Lever del 1" : "Lever prøven"}</button>
        </div>
        ${del === 2 ? `<p class="jk-dempet hd-hjelp">Skriv tallet med komma eller punktum (store og små tall som 3,1 · 10^4 eller 3,1e4), og velg enhet. ${EKS ? "Forklaringer og programmer skriver du i tekstfeltet eller på papir. Du vurderer dem selv etter levering. " : ""}${S.konstanter}</p>` : `<p class="jk-dempet hd-hjelp">${hjelp1}</p>`}
        <div class="hd-oppgaver"></div>`;
      const her = $(".hd-oppgaver");
      const antall = antallDeler(liste);
      const besvart = () => {
        const s = tilstand().svar;
        let n = 0;
        liste.forEach((pk, i) => pk.deler.forEach((d, j) => { const v = s[nokkelDel(del, i, j)]; if (d.alternativer ? v !== undefined && v !== null : v && String(v.tekst || "").trim()) n++; }));
        return n;
      };
      const visBesvart = () => { $(".hd-besvart").textContent = `${besvart()} av ${antall} besvart`; };
      const lagreSvar = (nk, verdi) => { const tt = tilstand(); tt.svar[nk] = verdi; sett(tt); visBesvart(); };
      liste.forEach((pk, i) => {
        const el = document.createElement("article");
        el.className = "opg";
        el.innerHTML = `<p class="opg-hode"><span><strong>Oppgave ${pk.nr || i + 1}</strong> · ${esc(kapNavn(pk))}</span>${pk.eks ? `<span class="opg-niva">${poengTekst(pk.deler.reduce((a, d) => a + vekt(d), 0))} poeng</span>` : ""}</p>
          ${S.tekstHtml(pk)}
          <ol class="opg-deler"></ol>`;
        const ol = el.querySelector(".opg-deler");
        pk.deler.forEach((d, j) => {
          const nk = nokkelDel(del, i, j), lagret = t.svar[nk];
          const li = document.createElement("li");
          li.className = "opg-del";
          const id = `hd-${del}-${i}-${j}`;
          li.innerHTML = `${S.ingressHtml(d)}<p class="opg-sp">${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}${del === 2 || EKS ? ` <span class="hd-delpoeng">${pTekst(d)}</span>` : ""}</p>` + (d.forklar
            ? `<label class="hopp" for="${id}">Svaret ditt</label><textarea id="${id}" class="opg-tekstsvar" rows="${/program/i.test(d.sp) ? 8 : 4}" placeholder="Skriv svaret ditt her, eller på papir." spellcheck="false"></textarea>`
            : d.alternativer
            ? `<div class="opg-alternativer" role="radiogroup" aria-label="Svaralternativer">${d.alternativer.map((a, n) => `<button type="button" class="opg-alt" role="radio" aria-checked="${lagret === n}" data-i="${n}"><span class="opg-alt-b">${BOKSTAV[n]}</span> <span class="opg-alt-t">${a.tekst}</span></button>`).join("")}</div>`
            : `<div class="opg-svar"><label for="${id}" class="opg-sym">${d.symbol} =</label>
                <input id="${id}" class="opg-tall" inputmode="decimal" autocomplete="off" spellcheck="false">
                <select class="opg-prefiks" aria-label="Prefiks" title="Prefiks">${S.PREFIKS_VALG}</select>
                <select class="opg-enhet" aria-label="Enhet" title="Enhet">${S.ENHET_VALG}</select></div>`);
          ol.append(li);
          if (d.forklar) {
            const felt = li.querySelector("textarea");
            felt.value = (lagret && lagret.tekst) || "";
            felt.addEventListener("input", () => lagreSvar(nk, { tekst: felt.value }));
          } else if (d.alternativer) {
            const knapper = [...li.querySelectorAll(".opg-alt")];
            knapper.forEach((b, n) => (b.onclick = () => { knapper.forEach((x) => x.setAttribute("aria-checked", String(x === b))); lagreSvar(nk, n); }));
          } else {
            const f = li.querySelector(".opg-svar");
            const inn = () => ({ tekst: f.querySelector(".opg-tall").value, prefiks: f.querySelector(".opg-prefiks").value, enhet: f.querySelector(".opg-enhet").value });
            if (lagret) { f.querySelector(".opg-tall").value = lagret.tekst || ""; f.querySelector(".opg-prefiks").value = lagret.prefiks || ""; f.querySelector(".opg-enhet").value = lagret.enhet || ""; }
            f.addEventListener("input", () => lagreSvar(nk, inn()));
            f.addEventListener("change", () => lagreSvar(nk, inn()));
            f.querySelector(".opg-tall").addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
          }
        });
        her.append(el);
      });
      visBesvart();
      const ur = $(".hd-klokke");
      const mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
      const tikk = () => {
        const brukt = (Date.now() - start) / 1000;
        if (!min) { ur.textContent = "Tid brukt " + mm(brukt); return; }
        const igjen = min * 60 - brukt;
        ur.textContent = igjen > 0 ? mm(igjen) + " igjen" : "Tiden er ute";
        ur.classList.toggle("ute", igjen <= 0);
        ur.classList.toggle("snart", igjen > 0 && igjen <= 300);
      };
      tikk(); klokke = setInterval(tikk, 1000);
      $("#hd-lever").onclick = () => {
        const mangler = antall - besvart();
        if (mangler > 0 && !confirm(`Du har ${mangler} ${mangler === 1 ? "deloppgave" : "deloppgaver"} uten svar. Vil du levere likevel?`)) return;
        const tt = tilstand();
        tt["slutt" + del] = Date.now();
        tt.fase = del === 1 && d2.length ? "pause" : "ferdig";
        sett(tt); tegn(); window.scrollTo({ top: app.offsetTop - 80 });
      };
    }

    // Resultatet: poeng, poeng per kapittel og alle oppgavene med svar og løsningsforslag
    function tegnResultat() {
      const t = tilstand();
      const del = (nr, liste) => liste.map((pk, i) => ({ pk, i, v: pk.deler.map((d, j) => vurder(d, t.svar[nokkelDel(nr, i, j)])) }));
      const r1 = del(1, d1), r2 = del(2, d2);
      const sum = (r) => r.reduce((s, x) => s + x.v.reduce((a, b) => a + b.poeng, 0), 0);
      const p1 = sum(r1), p2 = sum(r2), m1 = maks(d1), m2 = maks(d2);
      const prosent = Math.round((100 * (p1 + p2)) / Math.max(1, m1 + m2));
      const perKap = kapAndel(d1, d2, t.svar);
      const ikkeVurdert = [...r1, ...r2].reduce((n, x) => n + x.v.filter((s) => s.status === "vurder").length, 0);
      const tid = (a, b) => (a && b ? Math.round((b - a) / 60000) + " min" : "");
      const harSvake = p1 + p2 < m1 + m2;
      const lenkerVidere = harSvake ? videre(p, d1, d2, t.svar) : "";
      const kapRader = [...perKap].sort((a, b) => kapitler(p.fag).indexOf(a[0]) - kapitler(p.fag).indexOf(b[0]))
        .map(([k, [pp, mm]]) => `<tr><th scope="row">${esc(k)}</th><td>${poengTekst(pp)} av ${poengTekst(mm)}</td><td><span class="hd-stolpe"><span style="width:${(100 * pp) / mm}%"></span></span></td></tr>`).join("");
      const oppgaver = (nr, r) => r.map(({ pk, i, v }) => `<article class="opg hd-rettet">
          <p class="opg-hode"><span><strong>Oppgave ${pk.nr || i + 1}</strong> · ${esc(kapNavn(pk))}${pk.tema ? " · " + esc(pk.tema) : ""}</span><span class="hd-poeng">${poengTekst(v.reduce((a, b) => a + b.poeng, 0))} av ${poengTekst(pk.deler.reduce((a, d) => a + vekt(d), 0))} p</span></p>
          ${S.tekstHtml(pk)}
          <ol class="opg-deler">${pk.deler.map((d, j) => {
            const s = v[j], svar = t.svar[nokkelDel(nr, i, j)];
            const sp = `${S.ingressHtml(d)}<p class="opg-sp">${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp} <span class="hd-delpoeng">${poengTekst(s.poeng)} av ${poengTekst(vekt(d))} p</span></p>`;
            if (d.forklar) {
              const nk = nokkelDel(nr, i, j), tekst = svar && String(svar.tekst || "").trim();
              return `<li class="opg-del ${s.status === "tom" ? "feil" : s.status}">${sp}
                <div class="hd-svar">Ditt svar: ${tekst ? `<div class="hd-tekstsvar">${esc(svar.tekst)}</div>` : "<em>ikke skrevet her</em>"}</div>
                <details class="hd-losning" open><summary>Løsningsforslag</summary><div class="opg-losning"><ol>${(d.losning || []).map((x) => `<li>${x}</li>`).join("")}</ol></div></details>
                <div class="hd-vurder" data-vurder="${nk}">${S.punktListe(d, svar && svar.kryss, "v-" + nk)}</div>
                <p class="opg-melding">${s.melding}</p></li>`;
            }
            const alt = d.alternativer ? `<div class="opg-alternativer">${d.alternativer.map((a, n) => `<div class="opg-alt${a.riktig ? " riktig" : n === svar ? " feil" : ""}"><span class="opg-alt-b">${BOKSTAV[n]}</span> <span class="opg-alt-t">${a.tekst}</span>${n === svar ? ' <span class="hd-ditt">ditt svar</span>' : ""}</div>`).join("")}</div>`
              : `<p class="hd-svar">Ditt svar: ${svar && String(svar.tekst || "").trim() ? `<strong>${esc(svar.tekst)} ${esc((svar.prefiks || "") + (svar.enhet && svar.enhet !== "ingen enhet" ? svar.enhet : ""))}</strong>` : "<em>ikke besvart</em>"} · Fasit: <strong>${O.fasitTekst(d)}</strong></p>`;
            const forklaring = d.alternativer ? (d.forklaring ? `<p>${d.forklaring}</p>` : d.losning ? `<ol>${d.losning.map((x) => `<li>${x}</li>`).join("")}</ol>` : "")
              : `<ol>${(d.losning || []).map((x) => `<li>${x}</li>`).join("")}</ol>`;
            return `<li class="opg-del ${s.status === "tom" ? "feil" : s.status}">${sp}${alt}
              <p class="opg-melding">${s.status === "riktig" ? "Riktig." : s.melding}</p>
              ${forklaring ? `<details class="hd-losning"${s.status === "riktig" ? "" : " open"}><summary>${d.alternativer && d.forklaring ? "Forklaring" : "Løsningsforslag"}</summary><div class="opg-losning">${forklaring}</div></details>` : ""}</li>`;
          }).join("")}</ol></article>`).join("");
      app.innerHTML = `<div class="hd-boks hd-resultat"><h2>Resultat: ${poengTekst(p1 + p2)} av ${poengTekst(m1 + m2)} poeng (${prosent} %)</h2>
          <ul class="hd-fakta">${d1.length ? `<li><strong>Del 1:</strong> ${poengTekst(p1)} av ${poengTekst(m1)} poeng${tid(t.start1, t.slutt1) ? ` · ${tid(t.start1, t.slutt1)}` : ""}</li>` : ""}${d2.length ? `<li><strong>Del 2:</strong> ${poengTekst(p2)} av ${poengTekst(m2)} poeng${tid(t.start2, t.slutt2) ? ` · ${tid(t.start2, t.slutt2)}` : ""}</li>` : ""}</ul>
          ${ikkeVurdert ? `<p class="hd-ikke-vurdert"><strong>${ikkeVurdert} ${ikkeVurdert === 1 ? "deloppgave venter" : "deloppgaver venter"} på din vurdering.</strong> Les løsningsforslaget under hver av dem, og kryss av for punktene svaret ditt har med. Poengsummen oppdateres når du krysser av.</p>` : ""}
          <table class="hd-kap"><caption>Poeng per kapittel</caption><tbody>${kapRader}</tbody></table>
          ${harSvake ? `<div class="hd-videre"><h3>Øv på det du ikke fikk til</h3>
            <p>Du får oppgaver som ligner dem du mistet poeng på, med svar med en gang, hint og løsningsforslag.</p>
            <p class="knapper"><button type="button" class="knapp" id="hd-ov">${t.ov ? "Fortsett øvingen" : "Lag øvingsoppgaver"}</button></p>
            ${lenkerVidere ? `<p class="jk-dempet">Mer å øve på i kapitlene der du fikk under 75 %:</p><ul class="hd-lenker">${lenkerVidere}</ul>` : ""}</div>`
            : `<div class="hd-videre"><h3>Alt riktig!</h3><p>Prøv en ny prøve, eller ta med flere kapitler.</p></div>`}
          <p class="knapper"><button type="button" class="knapp${harSvake ? " lys" : ""}" id="hd-ny">Ny prøve fra de samme kapitlene</button> <button type="button" class="knapp lys" id="hd-igjen">Ta den samme prøven på nytt</button> <button type="button" class="knapp lys" id="hd-skriv-los">Skriv ut løsningsforslag</button></p></div>
        ${d1.length ? `<h2 class="hd-delhode">Del 1</h2>${oppgaver(1, r1)}` : ""}
        ${d2.length ? `<h2 class="hd-delhode">Del 2</h2>${oppgaver(2, r2)}` : ""}`;
      $("#hd-ny").onclick = () => {
        const { d1: n1, d2: n2 } = nyttTrekk(p, d1, d2);
        history.pushState(null, "", "?k=" + kod({ ...p, tittel: pk0nr ? standardTittel(p.fag) : p.tittel, d1: n1, d2: n2 }));
        start(); window.scrollTo({ top: app.offsetTop - 80 });
      };
      $("#hd-igjen").onclick = () => { if (confirm("Vil du slette svarene og ta den samme prøven på nytt?")) { lagre(N, { fase: "start", svar: {} }); tegn(); window.scrollTo({ top: app.offsetTop - 80 }); } };
      $("#hd-skriv-los").onclick = () => S.skriv(losningsark(p, d1, d2));
      // Egenvurdering: lagre kryssene og tegn resultatet på nytt på samme sted
      for (const x of app.querySelectorAll("[data-vurder] input")) x.onchange = () => {
        const boks = x.closest("[data-vurder]"), nk = boks.dataset.vurder, verdi = x.value;
        const tt = tilstand();
        tt.svar[nk] = { ...(tt.svar[nk] || {}), kryss: [...boks.querySelectorAll("input:checked")].map((y) => Number(y.value)), vurdert: true };
        sett(tt);
        const y = window.scrollY;
        tegn();
        window.scrollTo(0, y);
        const ny = app.querySelector(`[data-vurder="${nk}"] input[value="${verdi}"]`);
        if (ny) ny.focus({ preventScroll: true });
      };
      if ($("#hd-ov")) $("#hd-ov").onclick = () => {
        const tt = tilstand();
        if (!tt.ov) tt.ov = { liste: lagOving(p, d1, d2, tt.svar).map((y) => ({ k: kodPunkt(y.x), kap: y.kap, grunn: y.grunn })), svar: {} };
        tt.fase = "oving"; sett(tt); tegn(); window.scrollTo({ top: app.offsetTop - 80 });
      };
    }

    // Tilpasset øving: oppgavene vises som i oppgavegeneratoren, med svar med en gang
    function tegnOving() {
      const t = tilstand();
      const liste = t.ov.liste.map((y) => ({ ...y, x: lesPunkt(y.k) })).filter((y) => y.x);
      app.innerHTML = `<div class="hd-boks"><h2>Øv på det du ikke fikk til</h2>
          <p>${liste.length ? `${liste.length} oppgaver som ligner dem du mistet poeng på. Svaret sjekkes med en gang, og du kan se hint og løsningsforslag.` : "Fant ingen nye oppgaver å øve på. Prøv en ny prøve fra de samme kapitlene."}</p>
          <p class="opg-fremdrift" aria-live="polite"><span class="opg-fremdrift-tekst"></span><span class="opg-fremdrift-linje"><span></span></span></p>
          <p class="knapper"><button type="button" class="knapp lys" id="hd-tilbake">Tilbake til resultatet</button> <button type="button" class="knapp lys" id="hd-nye">Nye øvingsoppgaver</button></p></div>
        <div class="hd-oving"></div>`;
      const her = $(".hd-oving");
      let antall = 0;
      const fremdrift = () => {
        const n = Object.values(tilstand().ov.svar).filter((x) => x.status === "riktig").length;
        $(".opg-fremdrift-tekst").textContent = `${n} av ${antall} deloppgaver riktig`;
        $(".opg-fremdrift-linje span").style.width = (100 * n) / Math.max(1, antall) + "%";
      };
      liste.forEach((y, i) => {
        let o;
        if (y.x.b) {
          const pk = lagPunkt(y.x);
          o = { mal: { tema: null, tittel: "Begrepsspørsmål · " + pk.kap, nivaa: 0 }, tekst: "", figur: "", deler: pk.deler.map((d) => ({ ...d, valg: true })) };
        } else o = O.lag(y.x.id, y.x.fro, "regne");
        antall += o.deler.length;
        const egen = {};
        o.deler.forEach((_, j) => { if (t.ov.svar[i + "-" + j]) egen[j] = t.ov.svar[i + "-" + j]; });
        const grunn = document.createElement("p");
        grunn.className = "hd-grunn"; grunn.textContent = y.grunn;
        her.append(grunn, S.visOppgave(o, {
          nr: i + 1, losning: true, lagret: egen,
          endret(j, st) { const tt = tilstand(); tt.ov.svar[i + "-" + j] = st; sett(tt); fremdrift(); },
        }));
      });
      fremdrift();
      $("#hd-tilbake").onclick = () => { const tt = tilstand(); tt.fase = "ferdig"; sett(tt); tegn(); window.scrollTo({ top: app.offsetTop - 80 }); };
      $("#hd-nye").onclick = () => {
        const tt = tilstand();
        tt.ov = { liste: lagOving(p, d1, d2, tt.svar).map((z) => ({ k: kodPunkt(z.x), kap: z.kap, grunn: z.grunn })), svar: {} };
        sett(tt); tegn(); window.scrollTo({ top: app.offsetTop - 80 });
      };
    }
    tegn();
  }

  function start() {
    clearInterval(klokke);
    const q = new URLSearchParams(location.search);
    const k = q.get("k");
    const p = k && dekod(k);
    if (k && !p) {
      app.innerHTML = `<p class="jk-melding feil">Fant ikke prøven. Sjekk at du har fått med hele lenken.</p><p><a href="${SIDE}">Lag en ny prøve</a></p>`;
      return;
    }
    // På eksamenssiden vises banken med enkeltoppgaver bare når det ikke er et sett i lenken
    const bank = document.getElementById("eks-bank");
    if (bank) bank.hidden = !!p;
    if (p) prove(k, p, q.get("l") === "1");
    else if (EKS) { document.title = "Eksamensøving i Fysikk 2 – fysikklab.no"; oppsettEksamen(); }
    else { document.title = "Øv til heldagsprøve – fysikklab.no"; oppsett(); }
  }
  window.addEventListener("popstate", start);
  start();
})();
