// Lag prøve (fysikklab.no/oppgaver/prove): heldagsprøve i Fysikk 1 og Fysikk 2 og eksamensøving i Fysikk 2.
// Lastes etter motoren, malene, side.js, begrep.js, eksamen-f2.js og eksamenssettene fra Udir (udir-*.js).
// «Heldagsprøve» og «Eksamen» er bare forhåndsvalg av de samme innstillingene: fag, kapitler, varighet,
// hjelpemidler i del 1 og hvilke kilder oppgavene hentes fra.
//
// Del 1 har flervalg (begrepsspørsmål og flervalg fra tidligere eksamener) og korte oppgaver (banken og deloppgaver
// fra oppgave 2 på tidligere eksamener). Med «bare kalkulator» kommer også korte regneoppgaver fra generatoren.
// Del 2 har sammensatte oppgaver (banken og tidligere eksamener) og lengre oppgaver fra generatoren.
// Forklar-deler rettes med egenvurdering: eleven krysser av punktene i rettemanualen etter levering.
// Prøvemodus: ingen fasit underveis. Del 2 vises når del 1 er levert, og poeng og løsningsforslag når hele prøven er levert.
//
// En prøve ligger i lenken (k) som vanlig tekst, så lenken og QR-koden blir korte:
//   p~fag~innst~tittel~min1~min2~kapitler~del1~del2
// innst er forhåndsvalget (h eller e), hjelpemidlene i del 1 (i = ingen, k = bare kalkulator) og flagg:
// u = tidligere eksamener, b = banken, c = vis klokke. min1 og min2 er minuttene for hver del.
// tittel er tom for standardtittelen og ellers base64url. kapitler er numrene i kapitler(fag), skilt med punktum.
// En oppgave fra generatoren er «mal.frø» (frø i base 36, «.f» for flervalg), et begrepsspørsmål er «!test.nr.frø»
// (frøet stokker alternativene), og en del av en tidligere eksamensoppgave er «@mal.bokstav» (for eksempel
// «@h2023-1.c» for flervalg 1c eller «@h2023-2.b» for oppgave 2b). Oppgavene i en del er skilt med _.
// Eldre lenker (h2~… fra heldagssiden og e2~… fra eksamenssiden) virker fortsatt.
// Oppsettet kan få fag, kapitler og tittel i adressen (?fag=f1&kap=Krefter|Energi&tittel=…), som årsplanen bruker.
// Svarene lagres bare i nettleseren (localStorage), under en nøkkel laget fra hele lenken.
(function () {
  "use strict";
  if (typeof OPPG === "undefined" || !window.OPPG_SIDE) return;
  const app = document.getElementById("opg-app");
  const SIDE = "prove";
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
    if (x.u) return lagEnhet(x);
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
    return { type: "oppg", eks: !!eks, kap, kapAlle: eks ? eks.kap : [kap], tema: eks ? o.mal.tittel : t ? t.navn : "", x, o, tekst: o.tekst, figur: S.udirFigur(o).figur, data: o.data, deler: S.udirFigur(o).deler };
  }
  // ---------- Deler av tidligere eksamensoppgaver ----------
  // Flervalgsoppgavene (oppgave 1) og oppgave 2 deles opp etter bokstaven: 1c, 2a (med a1 og a2) osv. En deloppgave som
  // bygger på en annen, følger med den (AVHENGER: H2023 1d viser til 1c).
  const AVHENGER = { "h2023-1": { d: "c" } };
  const enhetCache = new Map();
  function enheter(m) {
    if (enhetCache.has(m.id)) return enhetCache.get(m.id);
    let ut = [];
    try {
      const o = O.lag(m.id, 1, "regne"), dep = AVHENGER[m.id] || {}, grupper = new Map();
      o.deler.forEach((d, j) => {
        const g = dep[(d.bokstav || "a")[0]] || (d.bokstav || "a")[0];
        if (!grupper.has(g)) grupper.set(g, []);
        grupper.get(g).push(j);
      });
      ut = [...grupper].map(([g, js]) => ({ id: m.id, g, js, flervalg: !!m.eksamen.flervalg,
        kap: [...new Set(js.map((j) => o.deler[j].kap).filter(Boolean))], poeng: js.reduce((s, j) => s + S.delPoeng(o.deler[j]), 0) }));
    } catch (e) { /* malen kan ikke lages */ }
    enhetCache.set(m.id, ut);
    return ut;
  }
  function lagEnhet(x) {
    const m = O.hentMal(x.u), e = m && m.eksamen && m.eksamen.kilde && enheter(m).find((y) => y.g === x.g);
    if (!e) return null;
    const o = O.lag(m.id, 1, "regne");
    const deler = e.js.map((j) => ({ ...o.deler[j], bokstav: e.js.length > 1 ? o.deler[j].bokstav : "" }));
    const kapAlle = e.kap.length ? e.kap : m.eksamen.kap, bokst = [...new Set(e.js.map((j) => (o.deler[j].bokstav || "")[0]))];
    return { type: "oppg", eks: true, enhet: true, flervalg: e.flervalg, kap: kapAlle[0], kapAlle, x, o: { ...o, deler },
      nrTekst: bokst.map((b) => m.eksamen.nr + b).join(" og "), tema: `${m.eksamen.kildenavn}, oppgave ${bokst.map((b) => m.eksamen.nr + b).join(" og ")}`,
      tekst: "", figur: "", data: "", deler };
  }
  // Kilden til en oppgave fra en tidligere eksamen
  function kildeHtml(pk) {
    const e = pk.o && pk.o.mal.eksamen;
    if (!e || !e.kilde) return "";
    return `<p class="jk-dempet eks-kilde">Kilde: ${esc(e.kildenavn)} i Fysikk 2 (REA3039), oppgave ${pk.nrTekst || e.nr}, Utdanningsdirektoratet. Figurene er tegnet på nytt, og løsningsforslaget er laget for fysikklab.no.</p>`;
  }
  // Kapitlene til en oppgave (en eksamensoppgave kan ha flere), og kapittelet poengene i en deloppgave telles i
  const kapNavn = (pk) => (pk.o && pk.o.mal.eksamen && pk.o.mal.eksamen.flervalg && !pk.enhet ? "Alle kapitler" : (pk.kapAlle || [pk.kap]).join(" + "));
  const delKap = (pk, d) => d.kap || pk.kap;

  // ---------- Prøven i lenken ----------
  const kodPunkt = (x) => (x.u ? `@${x.u}.${x.g}` : x.b ? `!${x.b}.${x.i}.${x.fro.toString(36)}` : `${x.id}.${x.fro.toString(36)}${x.type === "flervalg" ? ".f" : ""}`);
  // Standardtittelen følger forhåndsvalget. Eldre heldagslenker (h2) hadde «Øvingsprøve i …».
  const standardTittel = (fag, forvalg, ver) => (ver === "h2" ? `Øvingsprøve i ${FAGNAVN[fag]}` : forvalg === "e" && fag === "f2" ? "Eksamensøving i Fysikk 2" : `Heldagsprøve i ${FAGNAVN[fag]}`);
  const b64 = (t) => btoa(unescape(encodeURIComponent(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const fraB64 = (t) => decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/"))));
  // p: { fag, forvalg, hjelp, udir, bank, klokke, tittel, m1, m2, kap, d1, d2 }
  function kod(p) {
    const t = !p.tittel || p.tittel === standardTittel(p.fag, p.forvalg) || p.tittel === standardTittel(p.fag, p.forvalg, p.ver) ? "" : b64(p.tittel);
    const kap = p.kap.map((k) => kapitler(p.fag).indexOf(k)).filter((i) => i >= 0);
    const innst = (p.forvalg === "e" ? "e" : "h") + (p.hjelp === "k" ? "k" : "i") + (p.udir ? "u" : "") + (p.bank ? "b" : "") + (p.klokke ? "c" : "");
    return ["p", p.fag, innst, t, p.m1, p.m2, kap.join("."), p.d1.map(kodPunkt).join("_"), p.d2.map(kodPunkt).join("_")].join("~");
  }
  function lesPunkt(s) {
    if (s.startsWith("@")) {
      const i = s.lastIndexOf("."), x = { u: s.slice(1, i), g: s.slice(i + 1) };
      const m = O.hentMal(x.u);
      return m && enheter(m).some((e) => e.g === x.g) ? x : null;
    }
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
      const deler = k.split("~"), ver = deler[0];
      const liste = (d) => (d || "").split("_").filter(Boolean).map(lesPunkt).filter(Boolean);
      const tid = (t) => Math.max(0, Math.min(600, Number(t) || 0));
      let p;
      if (ver === "p") {
        const [, fag, innst = "", tittel, m1, m2, kap, d1, d2] = deler;
        if (!FAGNAVN[fag]) return null;
        p = { ver, fag, forvalg: innst[0] === "e" ? "e" : "h", hjelp: innst[1] === "k" ? "k" : "i", udir: innst.includes("u"), bank: innst.includes("b"), klokke: innst.includes("c"),
          tittel, m1: tid(m1), m2: tid(m2), kap, d1: liste(d1), d2: liste(d2) };
      } else if (ver === "h2" || ver === "e2") {
        // Eldre lenker: tidene var klokketidene (0 uten klokke)
        const [, fag, tittel, t1, t2, kap, d1, d2] = deler;
        if (!FAGNAVN[fag] || (ver === "e2" && fag !== "f2")) return null;
        const eks = ver === "e2", l1 = liste(d1), l2 = liste(d2);
        p = { ver, fag, forvalg: eks ? "e" : "h", hjelp: eks ? "i" : "k", udir: eks, bank: eks, klokke: tid(t1) + tid(t2) > 0, tittel,
          m1: tid(t1) || (l1.length ? (eks ? 120 : 5 * l1.length) : 0), m2: tid(t2) || (l2.length ? (eks ? 180 : 120) : 0), kap, d1: l1, d2: l2 };
      } else return null;
      const alle = kapitler(p.fag);
      p.tittel = p.tittel ? fraB64(p.tittel) : standardTittel(p.fag, p.forvalg, ver);
      p.kap = (p.kap || "").split(".").map((i) => alle[Number(i)]).filter(Boolean);
      // Tidene som vises på klokka (0 = ingen klokke)
      p.t1 = p.klokke ? p.m1 : 0; p.t2 = p.klokke ? p.m2 : 0;
      return p.d1.length || p.d2.length ? p : null;
    } catch (e) { return null; }
  }
  // Nøkkelen til svarene: en enkel hash av hele lenken. Eldre lenker beholder nøkkelen fra siden de ble laget på.
  function nokkel(k) {
    let h = 0x811c9dc5;
    for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    const side = k.startsWith("h2~") ? "heldag" : k.startsWith("e2~") ? "eksamen" : SIDE;
    return "fl-" + side + "-" + (h >>> 0).toString(36) + "-" + k.length;
  }

  // ---------- Trekk en prøve ----------
  // Omfanget følger tiden, omtrent 6 minutter per poeng, som på eksamen i Fysikk 2 (20 poeng på 2 timer i del 1 og
  // 30 poeng på 3 timer i del 2).
  // Del 1: flervalg (½ poeng og 3 minutter hver, høyst 20) fra begrepstestene og tidligere eksamener, og korte oppgaver i
  //   resten av tiden: korte oppgaver fra banken og deloppgaver fra oppgave 2 på tidligere eksamener. Tallene i dem kan
  //   regnes for hånd. Med «bare kalkulator» fylles det på med korte regneoppgaver fra generatoren (som flervalg),
  //   ellers med flere flervalg.
  // Del 2: sammensatte oppgaver (banken og tidligere eksamener) til omtrent tre firedeler av poengene, og resten fra
  //   generatoren (nivå 2 og 3, nye tall). Uten sammensatte oppgaver som passer, kommer alt fra generatoren.
  // En sammensatt oppgave er bare med når alle kapitlene den bruker, er krysset av.
  const MIN_PER_POENG = 6, MIN_PER_FLERVALG = 3, MAKS_FLERVALG = 20, ANDEL_SAMMENSATT = 0.75, MAKS_N2 = 15;
  const omfang = (m1, m2) => {
    const nF = Math.min(MAKS_FLERVALG, Math.round(m1 / MIN_PER_POENG));
    return { nF, poengKort: Math.max(0, Math.round((m1 - MIN_PER_FLERVALG * nF) / MIN_PER_POENG)), poeng2: Math.round(m2 / MIN_PER_POENG) };
  };
  // Varigheter å velge mellom: [minutter i alt, navn, del 1, del 2]. 5 timer er delt som eksamen i Fysikk 2 (2 + 3 timer).
  const VARIGHETER = [[45, "45 minutter (skoletime)", 15, 30], [90, "90 minutter (dobbelttime)", 30, 60], [120, "2 timer (halvdagsprøve)", 40, 80],
    [180, "3 timer", 60, 120], [240, "4 timer", 80, 160], [300, "5 timer (som eksamen)", 120, 180]];
  const poeng2 = (x) => { try { const o = O.lag(x.id, x.fro, x.type); return o ? o.deler.reduce((s, d) => s + vektFor(d, 2), 0) : 0; } catch (e) { return 0; } };
  const poengAv = (id) => { try { return O.lag(id, 1, "regne").deler.reduce((s, d) => s + S.delPoeng(d), 0); } catch (e) { return 0; } };
  const tidligere = () => O.eksamensoppgaver().filter((m) => m.eksamen.kilde);
  const banken = () => O.eksamensoppgaver().filter((m) => !m.eksamen.kilde);
  // Velger fra lista etter tur, slik at kapitlene blir mest mulig ulike
  function spredt(liste) {
    const ut = [], brukt = new Set(), rest = liste.slice(), alle = new Set(liste.map((y) => y.kap)).size;
    while (rest.length) {
      const i = Math.max(0, rest.findIndex((y) => !brukt.has(y.kap)));
      const [y] = rest.splice(i, 1);
      if (brukt.size >= alle) brukt.clear();
      brukt.add(y.kap); ut.push(y);
    }
    return ut;
  }
  // Flervalg i kapitlene: begrepsspørsmål og (med u) flervalg fra tidligere eksamener, som { x, kap, w } per kapittel
  function flervalgPool(fag, kap, medBegrep, medUdir) {
    const iKap = (ks) => ks.length && ks.every((k) => kap.includes(k));
    const b = new Map(kap.map((k) => [k, medBegrep ? tilfeldig(begrepIKap(fag, k)).map((q) => ({ x: { b: q.s, i: q.i, fro: O.nyttFro() }, kap: q.kap, w: 0.5 })) : []]));
    const u = new Map(kap.map((k) => [k, []]));
    if (medUdir && fag === "f2") for (const m of tidligere().filter((m) => m.eksamen.flervalg)) for (const e of enheter(m)) if (iKap(e.kap)) u.get(e.kap[0]).push({ x: { u: e.id, g: e.g }, kap: e.kap[0], w: e.poeng });
    for (const [k, l] of u) u.set(k, tilfeldig(l));
    return { b, u };
  }
  // Trekker fra poolene etter tur: ett kapittel om gangen, og annenhver runde begrepsspørsmål eller eksamensflervalg først
  function trekkFlervalg(pool, kap, maal, ut) {
    let sum = 0;
    const kapF = kap.filter((k) => pool.b.get(k).length || pool.u.get(k).length);
    for (let i = 0; sum < maal - 0.01 && kapF.length && i < 4000; i++) {
      const k = kapF[i % kapF.length], forst = Math.floor(i / kapF.length) % 2 ? pool.u : pool.b, annen = forst === pool.u ? pool.b : pool.u;
      const y = forst.get(k).shift() || annen.get(k).shift();
      if (y) { ut.push(y); sum += y.w; }
      if (![...pool.b.values(), ...pool.u.values()].some((l) => l.length)) break;
    }
    return sum;
  }
  // v: { fag, kap, m1, m2, hjelp, udir, bank }
  function trekk(v) {
    const { fag, kap } = v, rekk = (k) => kapitler(fag).indexOf(k), f2 = fag === "f2";
    const iKap = (ks) => ks.length && ks.every((k) => kap.includes(k));
    const { nF, poengKort, poeng2: maal2 } = omfang(v.m1, v.m2);
    const kapR = kap.filter((k) => k !== MAALING && malerIKap(fag, k).length);
    const d1 = [], d2 = [], brukt = new Set();
    if (v.m1 > 0) {
      const pool = flervalgPool(fag, kap, true, v.udir), fv = [], korte = [];
      trekkFlervalg(pool, kap, nF * 0.5, fv);
      // Korte oppgaver som kan regnes for hånd: banken (del 1) og deloppgaver fra oppgave 2 på tidligere eksamener
      const kand = [];
      if (f2 && v.bank) for (const m of banken().filter((m) => m.eksamen.del === 1 && iKap(m.eksamen.kap))) kand.push({ x: { id: m.id, fro: O.nyttFro(), type: "regne" }, kap: m.eksamen.kap[0], w: poengAv(m.id) });
      if (f2 && v.udir) for (const m of tidligere().filter((m) => m.eksamen.nr === 2)) for (const e of enheter(m)) if (iKap(e.kap)) kand.push({ x: { u: e.id, g: e.g }, kap: e.kap[0], w: e.poeng });
      let sumK = 0;
      for (const y of spredt(tilfeldig(kand))) {
        if (sumK >= poengKort - 0.5) break;
        if (!y.w || (sumK && sumK + y.w > poengKort + 1.5)) continue;
        korte.push(y); sumK += y.w;
      }
      if (v.hjelp === "k" && sumK < poengKort - 0.25 && kapR.length) {
        // Korte regneoppgaver fra generatoren som flervalg (nivå 1, helst med én eller to deler)
        const kort = (m) => { try { return O.lag(m.id, 1, "flervalg").deler.length <= 2; } catch (e) { return false; } };
        const r1 = new Map(kapR.map((k) => { const m = malerIKap(fag, k), en = m.filter((x) => x.nivaa === 1); return [k, tilfeldig(en.length ? en : m.filter((x) => x.nivaa <= 2))]; }));
        for (let i = 0; sumK < poengKort - 0.25 && i < 300; i++) {
          const k = kapR[i % kapR.length], l = r1.get(k);
          const m = l.find((x) => !brukt.has(x.id) && kort(x)) || l.find((x) => !brukt.has(x.id));
          if (!m) continue;
          const x = { id: m.id, fro: O.nyttFro(), type: "flervalg" }, w = 0.5 * O.lag(x.id, x.fro, "flervalg").deler.length;
          brukt.add(m.id); korte.push({ x, kap: k, w }); sumK += w;
        }
      }
      // Ellers flere flervalg i den tiden som er igjen
      if (sumK < poengKort - 0.25) trekkFlervalg(pool, kap, poengKort - sumK, fv);
      fv.sort((a, b) => rekk(a.kap) - rekk(b.kap) || (a.x.b ? 0 : 1) - (b.x.b ? 0 : 1));
      korte.sort((a, b) => rekk(a.kap) - rekk(b.kap));
      d1.push(...fv.map((y) => y.x), ...korte.map((y) => y.x));
    }
    if (v.m2 > 0) {
      const valgt = [], kand = [];
      if (f2 && v.bank) for (const m of banken().filter((m) => m.eksamen.del === 2 && iKap(m.eksamen.kap))) { const x = { id: m.id, fro: O.nyttFro(), type: "regne" }; kand.push({ x, kap: m.eksamen.kap[0], w: poeng2(x) }); }
      if (f2 && v.udir) for (const m of tidligere().filter((m) => m.eksamen.del === 2 && iKap(m.eksamen.kap))) { const x = { id: m.id, fro: 1, type: "regne" }; kand.push({ x, kap: m.eksamen.kap[0], w: poeng2(x) }); }
      const grense = kapR.length ? maal2 * ANDEL_SAMMENSATT : maal2;
      let sum = 0;
      for (const y of spredt(tilfeldig(kand))) {
        if (sum >= grense - 1) break;
        if (!y.w || (sum && sum + y.w > grense + 3)) continue;
        valgt.push(y); sum += y.w;
      }
      // Resten fra generatoren: kapitlene etter tur, helst fra ulike temaer. En oppgave som gjør del 2 mer enn
      // 2 poeng for lang, hoppes over (en kortere oppgave kan passe bedre).
      const r2 = new Map(kapR.map((k) => { const m = malerIKap(fag, k), to = m.filter((x) => x.nivaa >= 2); return [k, tilfeldig(to.length ? to : m)]; }));
      const temaBrukt = new Set(), forStor = new Set();
      for (let i = 0; sum < maal2 - 1 && valgt.length < MAKS_N2 && i < 300 && kapR.length; i++) {
        const k = kapR[i % kapR.length], l = r2.get(k);
        const ok = (x) => !brukt.has(x.id) && !forStor.has(x.id);
        const m = l.find((x) => ok(x) && !temaBrukt.has(x.tema)) || l.find(ok) || (i > 150 ? l[Math.floor(Math.random() * l.length)] : null);
        if (!m) continue;
        const x = { id: m.id, fro: O.nyttFro(), type: "regne" }, w = poeng2(x);
        if (!w || (valgt.length && sum + w > maal2 + 2)) { forStor.add(m.id); continue; }
        brukt.add(m.id); temaBrukt.add(m.tema); sum += w;
        valgt.push({ x, kap: k });
      }
      valgt.sort((a, b) => rekk(a.kap) - rekk(b.kap));
      d2.push(...valgt.map((y) => y.x));
    }
    return { d1, d2 };
  }
  // Hele settet fra en tidligere eksamen, med de originale oppgavene og oppgavenumrene
  function originalSett(kilde, med1, med2) {
    const l = (del) => tidligere().filter((m) => m.eksamen.kilde === kilde && m.eksamen.del === del).sort((a, b) => a.eksamen.nr - b.eksamen.nr)
      .map((m) => ({ id: m.id, fro: 1, type: "regne" }));
    return { d1: med1 ? l(1) : [], d2: med2 ? l(2) : [] };
  }
  const kilder = () => new Map(tidligere().map((m) => [m.eksamen.kilde, m.eksamen.kildenavn]));
  // Lenken til et helt tidligere eksamenssett (brukes på fysikklab.no/oppgaver/eksamen)
  function kodSett(kilde, med1, med2) {
    const { d1, d2 } = originalSett(kilde, med1, med2);
    return kod({ fag: "f2", forvalg: "e", hjelp: "i", udir: true, bank: true, klokke: true, tittel: `${kilder().get(kilde)} i Fysikk 2`,
      m1: med1 ? 120 : 0, m2: med2 ? 180 : 0, kap: kapitler("f2"), d1, d2 });
  }
  const nyttTrekk = (p) => trekk({ fag: p.fag, kap: p.kap, m1: p.m1, m2: p.m2, hjelp: p.hjelp, udir: p.udir, bank: p.bank });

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
  //   begrepsspørsmål    et nytt flervalgsspørsmål fra samme kapittel (som ikke var med i prøven)
  //   tidligere eksamen  oppgaver fra generatoren i temaene den bygger på (nye tall), og en annen eksamensoppgave
  //                      om et av de samme temaene (tallene i tidligere eksamener er faste)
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
    // Det som allerede er med i prøven eller øvingen, kommer ikke igjen
    const brukt = new Set([...p.d1, ...p.d2].map((x) => (x.u ? `@${x.u}.${x.g}` : x.b ? `!${x.b}.${x.i}` : x.id)));
    const ut = [];
    for (const { pk, alt } of svake) {
      if (ut.length >= MAKS_OVING) break;
      if (pk.type === "begrep" || pk.flervalg) {
        // Et nytt flervalgsspørsmål fra samme kapittel: begrepsspørsmål, og flervalg fra tidligere eksamener hvis de er med
        const pool = flervalgPool(p.fag, [pk.kap], true, p.udir);
        const ny = tilfeldig([...pool.b.get(pk.kap), ...pool.u.get(pk.kap)]).find((y) => !brukt.has(y.x.u ? `@${y.x.u}.${y.x.g}` : `!${y.x.b}.${y.x.i}`));
        if (!ny) continue;
        brukt.add(ny.x.u ? `@${ny.x.u}.${ny.x.g}` : `!${ny.x.b}.${ny.x.i}`);
        ut.push({ x: ny.x, kap: pk.kap, grunn: `Nytt flervalgsspørsmål om ${pk.kap.toLowerCase()}` });
      } else if (pk.eks) {
        const m = pk.o.mal, fast = !!m.eksamen.kilde;
        // Temaene oppgaven (eller delen av den) bygger på
        const temaer = m.eksamen.temaer.filter((t) => S.tema(t) && (pk.kapAlle || []).includes(S.tema(t).kapittel));
        const tem = temaer.length ? temaer : m.eksamen.temaer;
        if (!fast) ut.push({ x: { id: m.id, fro: O.nyttFro(), type: "regne" }, kap: pk.kap, grunn: "Samme oppgave som i prøven, med nye tall" });
        for (const g of tilfeldig(O.maler().filter((x) => tem.includes(x.tema) && x.nivaa >= 2 && !brukt.has(x.id))).slice(0, fast ? 2 : 1)) {
          brukt.add(g.id);
          ut.push({ x: { id: g.id, fro: O.nyttFro(), type: "regne" }, kap: S.tema(g.tema).kapittel, grunn: `Øv mer på ${S.tema(g.tema).navn.toLowerCase()} (nye tall)` });
        }
        if (fast) {
          const annen = tilfeldig(O.eksamensoppgaver().filter((x) => !x.eksamen.flervalg && x.eksamen.nr !== 2 && x.id !== m.id && !brukt.has(x.id)
            && x.eksamen.kap.every((k) => p.kap.includes(k)) && x.eksamen.temaer.some((t) => tem.includes(t))))[0];
          if (annen) {
            brukt.add(annen.id);
            ut.push({ x: { id: annen.id, fro: annen.eksamen.kilde ? 1 : O.nyttFro(), type: "regne" }, kap: annen.eksamen.kap[0], grunn: "En annen eksamensoppgave om det samme" });
          }
        }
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
  // Alternativer som er figurer, står i et rutenett på 2 × 2 i full størrelse, ellers ett alternativ per linje
  function altHtml(d) {
    const bilder = !!S.rutenett(d);
    if (S.harKolonner(d)) return `<table class="alttabell"><thead><tr><th></th>${d.kolonner.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${d.alternativer.map((a, i) => `<tr><td class="alt-b">${BOKSTAV[i]}</td>${a.tekst.split(" · ").map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    return `<div class="altliste${bilder ? " rutenett" : ""}">${d.alternativer.map((a, i) => `<div class="alt"><span class="alt-b">${BOKSTAV[i]}</span>${bilder ? "" : "&nbsp;&nbsp;"}${a.tekst}</div>`).join("")}</div>`;
  }
  function oppgaveHtml(p, nr, medPlass, visPoeng) {
    return `<section class="opg${p.eks && (p.o.mal.eksamen.del === 2 || p.o.mal.eksamen.kilde) ? " eks" : ""}"><div class="opg-intro"><h3>Oppgave ${nr}${p.eks ? ` <span>${poengTekst(p.deler.reduce((a, d) => a + vekt(d), 0))} poeng</span>` : ""}</h3>
      ${kildeHtml(p)}${p.figur ? `<figure>${p.figur}</figure>` : ""}${p.tekst ? `<p>${p.tekst}</p>` : ""}${p.data || ""}</div>
      <ol class="deler">${p.deler.map((d) => `<li>${S.delHtml(d, `<p>${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}${visPoeng ? ` <span class="poeng">${pTekst(d)}</span>` : ""}</p>`)}${d.alternativer ? altHtml(d) : medPlass ? `<div class="plass" style="height:${10 + 8 * vekt(d)}mm"></div>` : ""}</li>`).join("")}</ol></section>`;
  }
  function oppgaveark(prove, d1, d2) {
    const t = prove.tittel || "Øvingsprøve";
    return S.utskrift(t, `<div class="topp"><h1>${esc(t)}</h1><span>Navn: ______________________</span></div>
      <p class="info">${FAGNAVN[prove.fag]} · ${esc(kapTekst(prove))}</p>
      ${d1.length ? `<h2>${delenavnFor(1, prove)}${prove.t1 ? ` (${prove.t1} min)` : ""}</h2>
      <p class="info">${prove.hjelp === "k" ? "Du kan bruke kalkulator, men ikke formelsamling." : "Ingen hjelpemidler er tillatt."} Flervalgsoppgavene har ett riktig svar, som gir ½ poeng. Poengene står ved hver deloppgave. Del 1 har ${poengTekst(maks(d1))} poeng.</p>
      ${d1.map((p, i) => oppgaveHtml(p, p.nr || i + 1, true, true)).join("")}` : ""}
      ${d2.length ? `<div class="${d1.length ? "ny-side" : ""}"><h2>Del 2 – med hjelpemidler${prove.t2 ? ` (${prove.t2} min)` : ""}</h2>
      <p class="info">Du kan bruke formelsamling og kalkulator. ${S.konstanter} Vis utregningene, og svar med riktig antall gjeldende siffer og enhet. Poengene står ved hver deloppgave. Del 2 har ${poengTekst(maks(d2))} poeng.</p>
      ${d2.map((p, i) => oppgaveHtml(p, p.nr || i + 1, true, true)).join("")}</div>` : ""}
      <p class="bunn">Laget med fysikklab.no/oppgaver/${SIDE}</p>`);
  }
  function losningHtml(p, nr) {
    return `<section class="opg${p.eks && (p.o.mal.eksamen.del === 2 || p.o.mal.eksamen.kilde) ? " eks" : ""}"><div class="opg-intro"><h3>Oppgave ${nr} <span>${esc(kapNavn(p))}${p.tema ? " · " + esc(p.tema) : ""}</span></h3>
      ${kildeHtml(p)}${p.figur ? `<figure>${p.figur}</figure>` : ""}${p.tekst ? `<p>${p.tekst}</p>` : ""}${p.data || ""}</div>
      <ol class="deler">${p.deler.map((d) => `<li class="losning">${S.delHtml(d, `<p>${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}</p>`)}${p.type === "begrep" ? begrepSvar(d) : S.svarTekst(d, true)}</li>`).join("")}</ol></section>`;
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
      <p class="info">${esc(kapTekst(prove))}. Del 1: ${poengTekst(maks(d1))} poeng. Del 2: ${poengTekst(maks(d2))} poeng. Flervalg gir ½ poeng. Regnedeler fra oppgavegeneratoren gir poeng etter arbeidsmengden, og eksamensoppgavene har poengene sine. Poengene står ved hver deloppgave. Forklaringer rettes etter punktene i rettemanualen. Riktig verdi med for få gjeldende siffer gir halve poengene.</p>
      ${tabell}
      ${d1.length ? `<h2>Del 1</h2>${d1.map((p, i) => losningHtml(p, p.nr || i + 1)).join("")}` : ""}
      ${d2.length ? `<div class="${d1.length ? "ny-side" : ""}"><h2>Del 2</h2>${d2.map((p, i) => losningHtml(p, p.nr || i + 1)).join("")}</div>` : ""}`);
  }

  // ---------- Oppsettet ----------
  const VALG = "fl-prove-valg";
  const delenavnFor = (del, p) => (del === 1 ? (p && p.hjelp === "k" ? "Del 1 – kalkulator, ikke formelsamling" : "Del 1 – uten hjelpemidler") : "Del 2 – med hjelpemidler");
  const FORVALG = [["h", "Heldagsprøve"], ["e", "Eksamen i Fysikk 2"]];
  const FORVALG_TEKST = {
    h: "Velg fag, kapitlene dere har hatt og hvor lang prøven skal være. Del 1 har flervalg og korte oppgaver, og del 2 har lengre oppgaver.",
    e: "Som eksamen i Fysikk 2: del 1 på 2 timer uten hjelpemidler og del 2 på 3 timer med hjelpemidler. Alle kapitlene er krysset av. Fjern kapitler dere ikke har hatt ennå.",
  };
  function oppsett(forvalgFraAdresse) {
    const gammel = hent("fl-heldag-valg") || {};   // valgene fra den gamle heldagssiden
    const v = { forvalg: "h", fag: (window.Fag && window.Fag.hent && FAGNAVN[window.Fag.hent()]) ? window.Fag.hent() : "f2", kap: { f1: [], f2: [] },
      varighet: 180, t1: 60, t2: 120, klokke: true, hjelp: "i", udir: true, bank: true,
      ...(gammel.kap ? { fag: gammel.fag, kap: gammel.kap } : {}), ...(hent(VALG) || {}) };
    if (forvalgFraAdresse) v.forvalg = forvalgFraAdresse;
    if (!FAGNAVN[v.fag]) v.fag = "f2";
    v.kap = { f1: [], f2: [], ...v.kap };
    // Fra årsplanen (laerer/arsplan): ?forvalg=heldag&fag=f1&kap=Krefter|Energi&tittel=Heldagsprøve
    const fraPlan = new URLSearchParams(location.search);
    if (fraPlan.get("kap") && FAGNAVN[fraPlan.get("fag")]) {
      v.fag = fraPlan.get("fag");
      v.kap = { ...v.kap, [v.fag]: fraPlan.get("kap").split("|").filter((k) => kapitler(v.fag).includes(k)) };
      if (fraPlan.get("tittel")) v.tittel = fraPlan.get("tittel").slice(0, 80);
    }
    const antEks = (k) => O.eksamensoppgaver().filter((m) => m.eksamen.kap.includes(k) && !m.eksamen.flervalg).length;
    app.innerHTML = `<section class="opg-steg" aria-labelledby="hd-s1"><h2 id="hd-s1"><span class="opg-stegnr">1</span> Velg prøve og fag</h2>
        <p class="opg-fagvalg" role="group" aria-label="Type prøve">${FORVALG.map(([id, navn]) => `<button type="button" class="filter-knapp" data-forvalg="${id}">${navn}</button>`).join("")}</p>
        <p class="jk-dempet" id="hd-forvalgtekst"></p>
        <p class="opg-fagvalg" role="group" aria-label="Fag" id="hd-fagvalg">${Object.keys(FAGNAVN).map((f) => `<button type="button" class="filter-knapp ${f}" data-fagvalg="${f}">${FAGNAVN[f]}</button>`).join("")}</p>
      </section>
      <section class="opg-steg" aria-labelledby="hd-s2"><h2 id="hd-s2"><span class="opg-stegnr">2</span> Kryss av kapitlene</h2>
        ${Object.keys(FAGNAVN).map((f) => `<fieldset class="hd-kapitler" data-velgfag="${f}"><legend class="hopp">Kapitler i ${FAGNAVN[f]}</legend>${kapitler(f).map((k) => {
          const nb = begrepIKap(f, k).length, nm = malerIKap(f, k).length, ne = f === "f2" ? antEks(k) : 0;
          if (!nb && !nm) return "";
          const info = [nb ? `${nb} begrepsspørsmål` : "", nm ? `${nm} oppgavetyper` : "bare del 1", ne ? `${ne} eksamensoppgaver` : ""].filter(Boolean).join(" · ");
          return `<label><input type="checkbox" data-kap="${esc(k)}"${v.kap[f].includes(k) ? " checked" : ""}> <span>${esc(k)}<small>${info}</small></span></label>`;
        }).join("")}
        <p class="hd-alle"><button type="button" class="opg-lenkeknapp" data-alle="1">Velg alle</button> <button type="button" class="opg-lenkeknapp" data-alle="0">Fjern alle</button></p></fieldset>`).join("")}
      </section>
      <section class="opg-steg" aria-labelledby="hd-s3"><h2 id="hd-s3"><span class="opg-stegnr">3</span> Lag prøven</h2>
        <div class="opg-innst">
          <label>Varighet <select id="hd-varighet">${VARIGHETER.map(([m, navn]) => `<option value="${m}">${navn}</option>`).join("")}<option value="egen">Velg minuttene selv</option></select></label>
          <label data-egen>Del 1: minutter <input type="number" id="hd-t1" min="0" max="300" step="5" value="${v.t1}"></label>
          <label data-egen>Del 2: minutter <input type="number" id="hd-t2" min="0" max="300" step="5" value="${v.t2}"></label>
          <label>Hjelpemidler i del 1 <select id="hd-hjelp"><option value="i">Ingen hjelpemidler</option><option value="k">Bare kalkulator</option></select></label>
          <fieldset class="opg-bred hd-kilder" id="hd-kilder"><legend>Oppgavene i Fysikk 2</legend>
            <label class="opg-avkrysning"><input type="checkbox" id="hd-udir"${v.udir ? " checked" : ""}> Oppgaver fra tidligere eksamener (Udir)</label>
            <label class="opg-avkrysning"><input type="checkbox" id="hd-bank"${v.bank ? " checked" : ""}> Sammensatte oppgaver laget for fysikklab.no</label>
            <small class="jk-dempet">Del 2 får alltid også oppgaver fra oppgavegeneratoren, med nye tall.</small></fieldset>
          <label class="opg-avkrysning"><input type="checkbox" id="hd-klokke"${v.klokke === false ? "" : " checked"}> Vis klokke</label>
          <label class="opg-bred">Tittel <input type="text" id="hd-tittel" maxlength="80"></label>
          <button type="button" class="knapp" id="hd-lag">Lag prøven</button>
        </div>
        <p class="jk-dempet" id="hd-omfang" aria-live="polite"></p>
        <p class="opg-melding" id="hd-melding" role="status"></p>
      </section>`;
    let fag = v.fag, forvalg = v.forvalg === "e" ? "e" : "h", kapFoerEks = null;
    const tittelFelt = $("#hd-tittel"), varighet = $("#hd-varighet"), hjelp = $("#hd-hjelp");
    varighet.value = String(v.varighet); if (varighet.selectedIndex < 0) varighet.value = "180";
    hjelp.value = v.hjelp === "k" ? "k" : "i";
    tittelFelt.value = v.tittel || standardTittel(fag, forvalg);
    const kapBokser = (f) => [...app.querySelectorAll(`[data-velgfag="${f}"] [data-kap]`)];
    function visFag(f) {
      if (tittelFelt.value === standardTittel(fag, forvalg)) tittelFelt.value = standardTittel(f, forvalg);
      fag = f;
      for (const k of app.querySelectorAll("[data-fagvalg]")) k.setAttribute("aria-pressed", String(k.dataset.fagvalg === fag));
      for (const d of app.querySelectorAll("[data-velgfag]")) d.hidden = d.dataset.velgfag !== fag;
      $("#hd-kilder").hidden = fag !== "f2";
      visOmfang();
    }
    function visForvalg(fv, forste) {
      const gammelTittel = standardTittel(fag, forvalg);
      if (!forste && fv === "e" && forvalg !== "e") {
        kapFoerEks = kapBokser("f2").map((b) => b.checked);
        for (const b of kapBokser("f2")) b.checked = true;
        varighet.value = "300"; hjelp.value = "i"; $("#hd-udir").checked = $("#hd-bank").checked = true;
      }
      if (!forste && fv === "h" && forvalg === "e") {
        if (kapFoerEks) kapBokser("f2").forEach((b, i) => (b.checked = kapFoerEks[i]));
        if (varighet.value === "300") varighet.value = "180";
      }
      if (forste && fv === "e" && !kapBokser("f2").some((b) => b.checked)) for (const b of kapBokser("f2")) b.checked = true;
      forvalg = fv;
      if (tittelFelt.value === gammelTittel) tittelFelt.value = standardTittel(fv === "e" ? "f2" : fag, fv);
      for (const k of app.querySelectorAll("[data-forvalg]")) k.setAttribute("aria-pressed", String(k.dataset.forvalg === fv));
      $("#hd-forvalgtekst").textContent = FORVALG_TEKST[fv];
      $("#hd-fagvalg").hidden = fv === "e";
      visFag(fv === "e" ? "f2" : fag);
    }
    for (const k of app.querySelectorAll("[data-forvalg]")) k.onclick = () => visForvalg(k.dataset.forvalg);
    for (const k of app.querySelectorAll("[data-fagvalg]")) k.onclick = () => visFag(k.dataset.fagvalg);
    for (const k of app.querySelectorAll("[data-alle]")) k.onclick = () => { for (const b of k.closest("fieldset").querySelectorAll("[data-kap]")) b.checked = k.dataset.alle === "1"; visOmfang(); };
    for (const b of app.querySelectorAll("[data-kap]")) b.onchange = () => visOmfang();
    const tall = (id, lo, hi, std) => { const n = Number($(id).value); return Number.isFinite(n) && $(id).value !== "" ? Math.max(lo, Math.min(hi, Math.round(n))) : std; };
    // Tiden for hver del: fra varigheten som er valgt, eller fra feltene når brukeren velger minuttene selv
    function tider() {
      const fast = VARIGHETER.find(([m]) => String(m) === varighet.value);
      return fast ? { t1: fast[2], t2: fast[3] } : { t1: tall("#hd-t1", 0, 300, 60), t2: tall("#hd-t2", 0, 300, 120) };
    }
    const valgteKap = () => kapBokser(fag).filter((b) => b.checked).map((b) => b.dataset.kap);
    function visOmfang() {
      const egen = varighet.value === "egen";
      for (const l of app.querySelectorAll("[data-egen]")) l.hidden = !egen;
      const { t1, t2 } = tider(), o = omfang(t1, t2), kap = valgteKap(), f2 = fag === "f2";
      if (!egen) { $("#hd-t1").value = t1; $("#hd-t2").value = t2; }
      if (!kap.length) { $("#hd-omfang").textContent = "Kryss av minst ett kapittel."; return; }
      const iKap = (m) => m.eksamen.kap.every((k) => kap.includes(k));
      const udir = f2 && $("#hd-udir").checked, bank = f2 && $("#hd-bank").checked;
      const n2 = O.eksamensoppgaver().filter((m) => m.eksamen.del === 2 && iKap(m) && (m.eksamen.kilde ? udir : bank)).length;
      const deler = [];
      if (t1) deler.push(`Del 1: ${t1} minutter, omtrent ${o.nF} flervalg og korte oppgaver til omtrent ${o.poengKort} poeng`);
      if (t2) deler.push(`Del 2: ${t2} minutter, omtrent ${o.poeng2} poeng${f2 && (udir || bank) ? ` (${n2} sammensatte oppgaver passer med kapitlene${n2 ? ", resten fra oppgavegeneratoren" : ", så alt kommer fra oppgavegeneratoren"})` : ""}`);
      $("#hd-omfang").textContent = deler.length ? deler.join(". ") + ". Omfanget følger tiden." : "Velg minst 5 minutter.";
    }
    varighet.onchange = visOmfang;
    $("#hd-t1").oninput = $("#hd-t2").oninput = visOmfang;
    $("#hd-udir").onchange = $("#hd-bank").onchange = visOmfang;
    // ?forvalg=eksamen i adressen gir alle valgene for eksamen, som når knappen trykkes
    visForvalg(forvalgFraAdresse ? "h" : forvalg, true);
    if (forvalgFraAdresse === "e") visForvalg("e");
    if (forvalgFraAdresse === "h" && varighet.value === "300") { varighet.value = "180"; visOmfang(); }
    $("#hd-lag").onclick = () => {
      const kap = valgteKap(), { t1, t2 } = tider(), klokke = $("#hd-klokke").checked;
      const valg = { forvalg, fag, hjelp: hjelp.value, udir: $("#hd-udir").checked, bank: $("#hd-bank").checked, klokke };
      const alleKap = { f1: [], f2: [], ...v.kap }; alleKap[fag] = kap;
      lagre(VALG, { ...valg, kap: alleKap, varighet: varighet.value === "egen" ? "egen" : Number(varighet.value), t1, t2 });
      const m = $("#hd-melding");
      m.className = "opg-melding feil";
      if (!kap.length) { m.textContent = "Kryss av minst ett kapittel."; return; }
      if (!t1 && !t2) { m.textContent = "Prøven må vare minst 5 minutter."; return; }
      const { d1, d2 } = trekk({ ...valg, kap, m1: t1, m2: t2 });
      if (!d1.length && !d2.length) { m.textContent = "Fant ingen oppgaver i kapitlene du har valgt."; return; }
      m.textContent = ""; m.className = "opg-melding";
      const tittel = tittelFelt.value.trim() || standardTittel(fag, forvalg);
      history.pushState(null, "", "?k=" + kod({ ...valg, tittel, m1: t1, m2: t2, kap, d1, d2 }) + "&l=1");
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
    const delenavn = (del) => delenavnFor(del, p);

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
      return `<ul class="hd-fakta">${del(delenavnFor(1, p), d1, p.t1)}${del("Del 2 – med formelsamling og kalkulator", d2, p.t2)}<li><strong>Kapitler:</strong> ${esc(kapTekst(p))}</li></ul>`;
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
        <p class="jk-dempet"><a href="${SIDE}">Lag din egen prøve</a></p>`;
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
        const { d1: n1, d2: n2 } = nyttTrekk(p);
        history.replaceState(null, "", "?k=" + kod({ ...p, tittel: pk0nr ? standardTittel(p.fag, p.forvalg) : p.tittel, d1: n1, d2: n2 }) + "&l=1");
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
      const forklar = liste.some((pk) => pk.deler.some((d) => d.forklar));
      const hjelp1 = `${p.hjelp === "k" ? "Du kan bruke kalkulator, men ikke formelsamling." : "Ingen hjelpemidler: ikke kalkulator og ikke formelsamling. Tallene er valgt så du kan regne for hånd."} Velg ett svar på flervalgsoppgavene.${liste.some((pk) => pk.deler.some((d) => !d.alternativer)) ? " Regnesvar skriver du med enhet." : ""}${forklar ? " Forklaringer skriver du i tekstfeltet eller på papir, og du vurderer dem selv etter levering." : ""} Du kan endre svarene til du leverer.`;
      app.innerHTML = `<div class="hd-linje" role="region" aria-label="Status for prøven">
          <span class="hd-del">${delenavn(del)}</span>
          <span class="hd-klokke" aria-live="off"></span>
          <span class="hd-besvart" aria-live="polite"></span>
          <button type="button" class="knapp liten" id="hd-lever">${del === 1 && d2.length ? "Lever del 1" : "Lever prøven"}</button>
        </div>
        ${del === 2 ? `<p class="jk-dempet hd-hjelp">Skriv tallet med komma eller punktum (store og små tall som 3,1 · 10^4 eller 3,1e4), og velg enhet. ${forklar ? "Forklaringer og programmer skriver du i tekstfeltet eller på papir. Du vurderer dem selv etter levering. " : ""}${S.konstanter}</p>` : `<p class="jk-dempet hd-hjelp">${hjelp1}</p>`}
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
          ${kildeHtml(pk)}${S.tekstHtml(pk)}
          <ol class="opg-deler"></ol>`;
        const ol = el.querySelector(".opg-deler");
        pk.deler.forEach((d, j) => {
          const nk = nokkelDel(del, i, j), lagret = t.svar[nk];
          const li = document.createElement("li");
          li.className = "opg-del";
          const id = `hd-${del}-${i}-${j}`;
          li.innerHTML = `${S.delHtml(d, `<p class="opg-sp">${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp} <span class="hd-delpoeng">${pTekst(d)}</span></p>`)}` + (d.forklar
            ? `<label class="hopp" for="${id}">Svaret ditt</label><textarea id="${id}" class="opg-tekstsvar" rows="${/program/i.test(d.sp) ? 8 : 4}" placeholder="Skriv svaret ditt her, eller på papir." spellcheck="false"></textarea>`
            : d.alternativer
            ? `<div class="opg-alternativer${S.altKlasse(d)}" role="radiogroup" aria-label="Svaralternativer">${S.altHode(d)}${d.alternativer.map((a, n) => `<button type="button" class="opg-alt" role="radio" aria-checked="${lagret === n}" data-i="${n}"><span class="opg-alt-b">${BOKSTAV[n]}</span> <span class="opg-alt-t">${S.altTekst(d, a)}</span></button>`).join("")}</div>`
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
          ${kildeHtml(pk)}${S.tekstHtml(pk)}
          <ol class="opg-deler">${pk.deler.map((d, j) => {
            const s = v[j], svar = t.svar[nokkelDel(nr, i, j)];
            const sp = `${S.delHtml(d, `<p class="opg-sp">${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp} <span class="hd-delpoeng">${poengTekst(s.poeng)} av ${poengTekst(vekt(d))} p</span></p>`)}`;
            if (d.forklar) {
              const nk = nokkelDel(nr, i, j), tekst = svar && String(svar.tekst || "").trim();
              return `<li class="opg-del ${s.status === "tom" ? "feil" : s.status}">${sp}
                <div class="hd-svar">Ditt svar: ${tekst ? `<div class="hd-tekstsvar">${esc(svar.tekst)}</div>` : "<em>ikke skrevet her</em>"}</div>
                <details class="hd-losning" open><summary>Løsningsforslag</summary><div class="opg-losning"><ol>${(d.losning || []).map((x) => `<li>${x}</li>`).join("")}</ol></div></details>
                <div class="hd-vurder" data-vurder="${nk}">${S.punktListe(d, svar && svar.kryss, "v-" + nk)}</div>
                <p class="opg-melding">${s.melding}</p></li>`;
            }
            const alt = d.alternativer ? `<div class="opg-alternativer${S.altKlasse(d)}">${S.altHode(d)}${d.alternativer.map((a, n) => `<div class="opg-alt${a.riktig ? " riktig" : n === svar ? " feil" : ""}"><span class="opg-alt-b">${BOKSTAV[n]}</span> <span class="opg-alt-t">${S.altTekst(d, a)}</span>${n === svar ? ' <span class="hd-ditt">ditt svar</span>' : ""}</div>`).join("")}</div>`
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
        const { d1: n1, d2: n2 } = nyttTrekk(p);
        history.pushState(null, "", "?k=" + kod({ ...p, tittel: pk0nr ? standardTittel(p.fag, p.forvalg) : p.tittel, d1: n1, d2: n2 }));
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
        } else if (y.x.u) {
          const pk = lagPunkt(y.x);
          o = { ...pk.o, mal: { ...pk.o.mal, tittel: pk.tema }, deler: pk.deler };
        } else o = O.lag(y.x.id, y.x.fro, "regne");
        antall += o.deler.length;
        const egen = {};
        o.deler.forEach((_, j) => { if (t.ov.svar[i + "-" + j]) egen[j] = t.ov.svar[i + "-" + j]; });
        const grunn = document.createElement("p");
        grunn.className = "hd-grunn"; grunn.textContent = y.grunn;
        her.append(grunn);
        if (o.mal.eksamen && o.mal.eksamen.kilde) grunn.insertAdjacentHTML("afterend", kildeHtml(y.x.u ? lagPunkt(y.x) : { o }));
        her.append(S.visOppgave(o, {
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
    if (p) prove(k, p, q.get("l") === "1");
    else { document.title = "Lag prøve – fysikklab.no"; oppsett({ eksamen: "e", heldag: "h" }[q.get("forvalg")] || null); }
  }
  // Brukes av siden med tidligere eksamener (fysikklab.no/oppgaver/eksamen)
  window.OPPG_PROVE = { kodSett, kilder, flervalgPool, lagPunkt, kildeHtml, kapitler, enheter };
  if (!app || app.dataset.modus !== "prove") return;
  window.addEventListener("popstate", start);
  start();
})();
