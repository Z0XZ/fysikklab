// Oppgavegeneratoren på fysikklab.no (fysikklab.no/oppgaver): motoren.
// Den lager oppgaver fra maler, formaterer tall med riktig antall gjeldende siffer og sjekker svarene til elevene.
//
// En oppgave lages fra en mal og et frø (et heltall). Samme mal og samme frø gir alltid de samme tallene,
// den samme teksten og den samme fasiten. Derfor kan et oppgavesett lagres i en lenke, og læreren kan skrive
// ut fasit til nøyaktig de oppgavene elevene får.
//
// Malene ligger i js/oppgaver/f1-*.js (Fysikk 1) og f2-*.js (Fysikk 2) og registreres med OPPG.mal({ id, tema, tittel, nivaa, lag }).
// lag(r, K) får en trekker r (se lagTrekker) og konstantene K, og gir { tekst, figur, deler }.
// Hver del er enten en regneoppgave:
//   { sp, symbol, svar, enhet, sif, losning: [...], hint, feil: [[verdi, melding], ...], godta: [...], temp }
// eller et valg med faste svar, der det første er riktig:
//   { sp, valg: ["riktig", "galt", ...], forklaring }
// eller med fast rekkefølge (tidligere eksamener): { sp, valg: ["A", "B", "C", "D"], fast: true, riktig: 2 }
// En del kan ha nr (navnet på deloppgaven, for eksempel "b1") og figur (vises før spørsmålet).
// eller en forklar-, vis at- eller programmeringsdel som eleven vurderer selv mot rettemanualen:
//   { sp, forklar: true, punkter: ["...", ["...", 0.5], ...], losning: [...] }
// Hvert punkt gir 1 poeng hvis ikke noe annet står. Alle deler kan ha poeng (brukes i eksamensøvingen).
//
// Eksamensoppgaver (js/oppgaver/eksamen-*.js) er maler med eksamen: { del, kap: [...], typer: [...], temaer: [...] }.
// De er sammensatte oppgaver uten tema og nivå. De kommer ikke med i OPPG.maler(), bare i OPPG.eksamensoppgaver().
// svar er i enheten enhet (en av ENHETER, uten prefiks). sif er antall gjeldende siffer i svaret.
// feil er svar fra kjente feil, for eksempel byttet sin og cos. De gir en egen melding, og blir svaralternativer
// i flervalg. godta er andre svar som også er riktige (for eksempel med 273,15 i stedet for 273).
// temp: "abs" når svaret er en temperatur (ikke en temperaturendring), så °C og K regnes om riktig.
//
// IKKE endre id-en til en mal som er i bruk. Lenker til oppgavesett inneholder id-ene.
(function () {
  "use strict";

  const MALER = new Map();
  const PROV_IGJEN = { provIgjen: true };

  // Konstanter som i formelsamlingen på fysikklab.no
  const K = {
    g: 9.81,
    c_vann: 4180, c_is: 2090, c_al: 900, c_jern: 450, c_kobber: 385,
    l_is: 334e3, l_vann: 2.26e6,     // smeltevarme for is og fordampingsvarme for vann
    e: 1.60e-19, h: 6.63e-34, c: 3.00e8,
    sigma: 5.67e-8, a: 2.90e-3,      // Stefan–Boltzmanns konstant og Wiens konstant
    B: 2.18e-18, B_eV: 13.6,         // Bohrs konstant
    S: 1361,                          // solarkonstanten
    u: 1.66e-27,                      // atommasseenheten
    m_p: 1.007276, m_n: 1.008665, m_H: 1.007825, m_e: 0.0005486,   // i u
    MeV_u: 931.494,                   // energien til 1 u i MeV (mer nøyaktig enn u c² med konstantene over)
    G: 6.67e-11, ke: 8.99e9, km: 2.00e-7,   // gravitasjonskonstanten (γ i formelsamlingen), Coulombkonstanten, Biot–Savart-konstanten
    me_kg: 9.109e-31, mp_kg: 1.6726e-27,    // elektronet og protonet i kg
    lysaar: 9.46e15,
  };

  // ---------- Tilfeldige tall med frø ----------
  function rng(fro) {
    let a = fro >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Blander heltall til et nytt frø
  function bland(...tall) {
    let h = 2166136261;
    for (const x of tall) {
      h = Math.imul(h ^ (x >>> 0), 16777619);
      h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    }
    return (h >>> 0) || 1;
  }
  const nyttFro = () => (Math.floor(Math.random() * 2147483646) + 1);

  // ---------- Tall ----------
  const HEVET = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  const hevet = (s) => String(s).replace(/./g, (c) => HEVET[c] || c);

  // x med n gjeldende siffer, desimalkomma og ekte minustegn. Når tallet har flere sifre foran kommaet enn
  // gjeldende siffer, brukes tierpotens, så antall siffer er entydig: 1300 har fire siffer, 1,3 · 10³ har to.
  function tall(x, n) {
    x = Number(x);
    if (!Number.isFinite(x)) return "?";
    if (Object.is(Number(x.toPrecision(n)), -0) || Number(x.toPrecision(n)) === 0) x = 0;
    // toPrecision skriver tall ned til 10⁻⁶ uten tierpotens (0,00000188). Under 0,001 bruker vi tierpotens.
    const [m, e] = (x !== 0 && Math.abs(rund(x, n)) < 1e-3 ? Number(x).toExponential(n - 1) : Number(x).toPrecision(n)).split("e");
    const mt = m.replace("-", "−").replace(".", ",");
    return e === undefined ? mt : `${mt} · 10${hevet(Number(e))}`;
  }
  // Avrundet til n gjeldende siffer (som tall)
  const rund = (x, n) => Number(Number(x).toPrecision(n));
  // Like når de er avrundet til n gjeldende siffer
  const likt = (a, b, n) => rund(a, n) === rund(b, n);
  // Nær hverandre: like etter avrunding eller under en halv prosent fra hverandre
  const naer = (a, b, n) => likt(a, b, n) || Math.abs(a - b) <= 0.005 * Math.abs(b);
  // Ligger x nær grensen der avrundingen til n siffer skifter (for eksempel 2,435)? Da kan små forskjeller i
  // utregningen gi et annet svar, så slike tall unngås i fasiten.
  function vedGrense(x, n) {
    if (x === 0) return false;
    const s = Math.abs(x) / 10 ** (Math.floor(Math.log10(Math.abs(x))) - n + 1);
    return Math.abs(s - Math.floor(s) - 0.5) < 0.04;
  }

  // ---------- Enheter ----------
  // [navn, hva den måler, faktor til enheten med faktor 1, kan ha prefiks]. °C regnes om med 273 for temperaturer.
  const ENHETER = [
    ["m", "lengde", 1, true], ["s", "tid", 1, true], ["min", "tid", 60], ["h", "tid", 3600],
    ["kg", "masse", 1], ["g", "masse", 1e-3, true],
    ["m/s", "fart", 1], ["km/s", "fart", 1000], ["km/h", "fart", 1 / 3.6], ["m/s²", "akselerasjon", 1],
    ["N", "kraft", 1, true], ["J", "energi", 1, true], ["Wh", "energi", 3600, true], ["W", "effekt", 1, true],
    ["Pa", "trykk", 1, true], ["m³", "volum", 1], ["kg/m³", "massetetthet", 1], ["kg/m", "luftmotstandsfaktor (L = kv²)", 1], ["L", "volum", 1e-3, true],
    ["K", "temperatur", 1], ["°C", "temperatur", 1],
    ["J/(kg K)", "varmekapasitet", 1, true], ["J/kg", "spesifikk varme", 1, true],
    ["N/m", "fjærstivhet", 1, true], ["kg m/s", "bevegelsesmengde", 1], ["N s", "bevegelsesmengde", 1, true], ["°", "vinkel", 1],
    ["C", "ladning", 1, true], ["A", "strøm", 1, true], ["V", "spenning", 1, true], ["Ω", "resistans", 1, true],
    ["Ω m", "resistivitet", 1], ["eV", "energi", 1.60e-19, true], ["kr", "pris", 1],
    ["Hz", "frekvens", 1, true], ["W/m²", "strålingstetthet", 1, true],
    ["u", "masse", 1.66e-27], ["døgn", "tid", 86400], ["år", "tid", 365.25 * 86400], ["Bq", "aktivitet", 1, true],
    ["rad/s", "vinkelfart", 1], ["c", "fart", 3.00e8], ["lysår", "lengde", 9.46e15],
    ["N/C", "elektrisk feltstyrke", 1, true], ["V/m", "elektrisk feltstyrke", 1, true], ["T", "magnetisk flukstetthet", 1, true],
    ["Wb", "magnetisk fluks", 1, true], ["J s", "virkning", 1], ["%", "tall", 0.01], ["ingen enhet", "tall", 1],
  ];
  const ENHET = Object.fromEntries(ENHETER.map(([navn, dim, f, p]) => [navn, { navn, dim, f, p: !!p }]));
  const PREFIKSER = [["", 1], ["G", 1e9], ["M", 1e6], ["k", 1e3], ["d", 1e-1], ["c", 1e-2], ["m", 1e-3], ["μ", 1e-6], ["n", 1e-9], ["p", 1e-12]];
  const PREFIKS = Object.fromEntries(PREFIKSER);

  function enhetTekst(s, enhet) {
    if (!enhet || enhet === "ingen enhet") return s;
    if (enhet === "°") return s + "°";
    return s + " " + enhet;
  }
  // Svaret med enhet. Store og små tall får prefiks når enheten kan ha det: 25 kJ i stedet for 2,5 · 10⁴ J.
  // Tallet, enheten med prefiks og faktoren for prefikset hver for seg: { t: "25", enhet: "kJ", f: 1000 }
  function medEnhetDel(x, n, enhet) {
    const e = ENHET[enhet];
    const s = tall(x, n);
    // Med prefiks når tallet ellers trenger tierpotens, eller er mindre enn 0,01 (2,2 mg i stedet for 0,0022 g)
    if (e && e.p && (s.includes("·") || (x !== 0 && Math.abs(rund(x, n)) < 0.01))) {
      const exp = Math.floor(Math.log10(Math.abs(rund(x, n))));
      const k0 = Math.floor(exp / 3);
      // 25 kJ, og 0,34 MJ når 340 kJ ville trengt tierpotens for å vise to siffer
      // Ikke Mm eller ks: store lengder og tider skrives med tierpotens
      const maks = { m: 1, s: 0 }[enhet] ?? 3;
      for (const k of k0 === 0 ? [] : [k0, k0 + 1].filter((k) => k <= maks)) {
        const p = { 3: "G", 2: "M", 1: "k", [-1]: "m", [-2]: "μ", [-3]: "n", [-4]: "p" }[k];
        const s2 = p && tall(x / 10 ** (3 * k), n);
        // Ikke 0,0040 pN (det finnes ikke prefiks for 10⁻¹⁵ her): da heller 4,0 · 10⁻¹⁵ N
        if (s2 && !s2.includes("·") && Math.abs(rund(x, n)) / 10 ** (3 * k) >= 0.1) return { t: s2, enhet: p + enhet, f: 10 ** (3 * k) };
      }
    }
    return { t: s, enhet, f: 1 };
  }
  function medEnhet(x, n, enhet) {
    const d = medEnhetDel(x, n, enhet);
    return enhetTekst(d.t, d.enhet);
  }
  const fasitTekst = (d) => `${d.symbol} = ${medEnhet(d.svar, d.sif, d.enhet)}`;

  // ---------- En verdi i en oppgave ----------
  // Oppfører seg som et tall i regning (valueOf) og som tekst med enhet i tekst (`${m}` gir «2,0 kg»).
  // m.t gir bare tallet: «2,0».
  class Verdi {
    constructor(v, n, enhet) { this.v = v; this.n = n; this.enhet = enhet || ""; }
    valueOf() { return this.v; }
    get t() { return tall(this.v, this.n); }
    toString() { return enhetTekst(this.t, this.enhet); }
  }

  // Trekkeren som malene bruker
  function lagTrekker(fro) {
    const tilf = rng(fro);
    const r = {
      tilf,
      // Et tall mellom min og maks med n gjeldende siffer. Tall som ville trengt tierpotens for å vise
      // antall siffer (som 1300 med to siffer), trekkes ikke.
      tall(min, maks, n, enhet) {
        for (let i = 0; i < 60; i++) {
          const x = rund(min + (maks - min) * tilf(), n);
          if (x >= min && x <= maks && x !== 0 && !tall(x, n).includes("·")) return new Verdi(x, n, enhet);
        }
        throw new Error(`Fant ikke et tall mellom ${min} og ${maks} med ${n} siffer`);
      },
      // Et heltall mellom min og maks (med steg). Antall gjeldende siffer er antall sifre.
      heltall(min, maks, enhet, steg = 1) {
        const x = min + steg * Math.floor(tilf() * (Math.floor((maks - min) / steg) + 1));
        return new Verdi(x, String(Math.abs(x)).length, enhet);
      },
      // En fast verdi med n gjeldende siffer, for eksempel en konstant fra en tabell
      fast(x, n, enhet) { return new Verdi(x, n, enhet); },
      velg(liste) { return liste[Math.floor(tilf() * liste.length)]; },
      stokk(liste) {
        const a = liste.slice();
        for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(tilf() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
        return a;
      },
      // Avbryt og trekk nye tall hvis betingelsen ikke er oppfylt (for eksempel at klossen faktisk glir)
      krev(betingelse) { if (!betingelse) throw PROV_IGJEN; },
    };
    return r;
  }

  // ---------- Malene ----------
  function mal(m) {
    if (MALER.has(m.id)) throw new Error("Mal finnes fra før: " + m.id);
    MALER.set(m.id, m);
  }

  // Sjekker at en ferdig oppgave er brukbar: endelige svar, ikke ved en avrundingsgrense, og at svarene fra
  // de kjente feilene ikke blir det samme som riktig svar etter avrunding.
  function gyldig(o) {
    for (const d of o.deler) {
      if (d.valg || d.forklar) continue;
      // Verdier fra trekkeren gjøres om til vanlige tall
      d.svar = Number(d.svar);
      if (d.godta) d.godta = d.godta.map(Number);
      if (d.feil) d.feil = d.feil.map(([v, m]) => [Number(v), m]);
      if (!Number.isFinite(d.svar) || d.svar === 0 || vedGrense(d.svar, d.sif)) return false;
      for (const g of d.godta || []) if (!likt(g, d.svar, d.sif) && vedGrense(g, d.sif)) return false;
      for (const [v] of d.feil || []) {
        if (!Number.isFinite(v)) return false;
        if (naer(v, d.svar, d.sif) || Math.abs(v - d.svar) <= 0.03 * Math.abs(d.svar)) return false;
        for (const g of d.godta || []) if (naer(v, g, d.sif)) return false;
      }
    }
    return true;
  }

  // Svaralternativer i flervalg: riktig svar, svar fra kjente feil og ellers enkle gale svar
  function alternativer(d, fro) {
    const r = lagTrekker(fro);
    // Faste alternativer (tidligere eksamener): samme rekkefølge som i originalen, d.riktig er indeksen til det riktige
    if (d.valg && d.fast) return d.valg.map((tekst, i) => ({ tekst, riktig: i === d.riktig }));
    if (d.valg) {
      return r.stokk(d.valg.map((tekst, i) => ({ tekst, riktig: i === 0 })));
    }
    const vist = new Set([medEnhet(d.svar, d.sif, d.enhet)]);
    const alt = [{ tekst: medEnhet(d.svar, d.sif, d.enhet), riktig: true }];
    const ok = (v) => Number.isFinite(v) && v !== 0 && Math.abs(v - d.svar) > 0.04 * Math.abs(d.svar)
      && alt.every((a) => a.v === undefined || Math.abs(v - a.v) > 0.04 * Math.abs(a.v));
    const leggTil = (v, melding) => {
      const t = medEnhet(v, d.sif, d.enhet);
      if (alt.length < 4 && ok(v) && !vist.has(t)) { vist.add(t); alt.push({ tekst: t, riktig: false, v, melding }); }
    };
    for (const [v, m] of r.stokk(d.feil || [])) leggTil(v, m);
    for (const f of r.stokk([2, 0.5, 1.5, 0.75, 3, 1 / 3, 1.25])) leggTil(d.svar * f);
    return r.stokk(alt);
  }

  // Lager oppgaven fra malen id og frøet. type er "regne" (eleven skriver tallet) eller "flervalg".
  function lag(id, fro, type) {
    const m = MALER.get(id);
    if (!m) return null;
    for (let i = 0; i < 400; i++) {
      const r = lagTrekker(i ? bland(fro, i) : fro);
      let o;
      try { o = m.lag(r, K); } catch (e) { if (e === PROV_IGJEN) continue; throw e; }
      if (!gyldig(o)) continue;
      o.mal = m; o.id = id; o.fro = fro; o.type = type === "flervalg" ? "flervalg" : "regne";
      o.deler.forEach((d, j) => {
        d.bokstav = d.nr || (o.deler.length > 1 ? "abcdefghijklmnopqrstuvwxyz"[j] : "");
        if (d.forklar) d.punkter = d.punkter.map((x) => (Array.isArray(x) ? x : [x, 1]));
        else if (d.valg || o.type === "flervalg") d.alternativer = alternativer(d, bland(fro, 977, j));
      });
      return o;
    }
    throw new Error("Fant ingen gyldige tall for malen " + id);
  }

  // ---------- Sjekk av svar ----------
  // Leser et tall som eleven har skrevet: 2,45  2.45  −3,1  12 340  3,1 · 10^4  3,1*10^-4  3,1e4  3,1 · 10⁴
  // Gir verdien og antall gjeldende siffer (1300 har fire, 0,050 har to).
  function lesTall(s) {
    const SUP = "⁻⁰¹²³⁴⁵⁶⁷⁸⁹";
    let t = String(s).replace(/[  ]/g, " ").trim().replace(/[−–]/g, "-");
    t = t.replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => (c === "⁻" ? "-" : SUP.indexOf(c) - 1)).join(""));
    t = t.replace(/(\d) (?=\d{3}(?!\d))/g, "$1");
    const m = t.match(/^([+-]?)\s*(\d*)(?:[.,](\d*))?\s*(?:(?:[·*×xX⋅]\s*10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?)|(?:[eE]\s*([+-]?\d+)))?$/);
    if (!m || (m[2] + (m[3] || "")) === "") return null;
    const siffer = (m[2] + (m[3] || "")).replace(/^0+/, "");
    const exp = Number(m[4] ?? m[5] ?? 0);
    const v = Number(`${m[1]}${m[2] || "0"}.${m[3] || "0"}e${exp}`);
    if (!Number.isFinite(v)) return null;
    return { v, sif: Math.max(1, siffer.length) };
  }

  // Elevens svar regnet om til enheten i fasiten. For temperaturer i °C og K prøves både 273 og 273,15.
  function omregnet(v, e, forv, temp) {
    const x = (v * e.f) / forv.f;
    if (temp === "abs" && e.navn !== forv.navn) {
      if (e.navn === "°C") return [x + 273, x + 273.15];
      if (forv.navn === "°C") return [x - 273, x - 273.15];
    }
    return [x];
  }

  // Sjekker svaret på en regnedel. inn = { tekst, prefiks, enhet }.
  // status: riktig, delvis (riktig verdi, men for få siffer), feil eller ugyldig (kan ikke sjekkes).
  function sjekk(d, inn) {
    const lest = lesTall(inn.tekst);
    if (!lest) return { status: "ugyldig", melding: "Skriv svaret som et tall, for eksempel 2,45 eller 3,1 · 10^4." };
    const e = ENHET[inn.enhet];
    if (!e) return { status: "ugyldig", melding: "Velg enhet." };
    const pf = inn.prefiks || "";
    if (pf && !e.p) return { status: "ugyldig", melding: e.navn.startsWith("kg") ? `k i kg er allerede et prefiks (kilo), så ${e.navn} kan ikke få et til. Velg «–» og bruk tierpotens hvis tallet er stort, for eksempel 2,5 · 10^4.` : `${e.navn} brukes ikke med prefiks her. Velg «–» som prefiks.` };
    const forv = ENHET[d.enhet];
    if (e.dim !== forv.dim) return { status: "feil", melding: "Enheten passer ikke til størrelsen du skal finne. Tenk over hva du regner ut." };
    const xs = omregnet(lest.v * PREFIKS[pf], e, forv, d.temp);
    const n = d.sif, maal = [d.svar, ...(d.godta || [])];
    const noen = (f) => xs.some((x) => maal.some((E) => f(x, E)));
    if (lest.sif < n) {
      if (noen((x, E) => likt(x, E, lest.sif)))
        return { status: "delvis", melding: `Verdien stemmer, men dataene i oppgaven har ${n} gjeldende siffer. Oppgi svaret med ${n} gjeldende siffer.` };
    } else if (noen((x, E) => likt(x, E, n))) {
      return { status: "riktig", melding: lest.sif > n ? `Riktig! Dataene har ${n} gjeldende siffer, så svaret bør oppgis som ${fasitTekst(d)}.` : "Riktig!" };
    }
    for (const [v, melding] of d.feil || []) if (xs.some((x) => naer(x, v, n))) return { status: "feil", melding };
    if (noen((x, E) => naer(-x, E, n))) return { status: "feil", melding: "Tallet stemmer, men sjekk fortegnet." };
    for (const k of [1e3, 1e-3, 1e6, 1e-6, 1e2, 1e-2])
      if (noen((x, E) => naer(x * k, E, n))) return { status: "feil", melding: "Sifrene ser riktige ut, men sjekk prefikset og enheten (eller omregningen av enhetene i oppgaven)." };
    if (noen((x, E) => Math.abs(x - E) <= 0.02 * Math.abs(E)))
      return { status: "feil", melding: "Nesten! Sjekk avrundingen. Ikke rund av underveis i utregningen." };
    return { status: "feil", melding: "Ikke riktig. Prøv igjen." };
  }

  // ---------- Et sett i en lenke ----------
  // Kodet med base64: versjon, om løsningsforslaget vises, antall varianter, tittel og oppgavene som mal-id og frø
  // (frø i base 36, ".f" for flervalg). Brukes av oppgavegeneratoren (oppgaver/) og avstemningen (avstemning/).
  function kodSett(sett) {
    const s = ["1", sett.losning ? 1 : 0, sett.varianter, encodeURIComponent(sett.tittel || ""),
      sett.oppg.map((o) => `${o.id}.${o.fro.toString(36)}${o.type === "flervalg" ? ".f" : ""}`).join("_")].join("~");
    return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function dekodSett(k) {
    try {
      const s = decodeURIComponent(escape(atob(k.replace(/-/g, "+").replace(/_/g, "/"))));
      const [ver, l, v, t, o] = s.split("~");
      if (ver !== "1") return null;
      const oppg = o.split("_").filter(Boolean).map((x) => {
        const [id, fro, f] = x.split(".");
        return { id, fro: parseInt(fro, 36), type: f === "f" ? "flervalg" : "regne" };
      }).filter((x) => MALER.has(x.id) && x.fro > 0);
      return { losning: l === "1", varianter: Math.max(1, Math.min(40, Number(v) || 1)), tittel: decodeURIComponent(t || ""), oppg };
    } catch (e) { return null; }
  }

  window.OPPG = {
    K, mal, lag, sjekk, lesTall, tall, rund, likt, medEnhet, medEnhetDel, fasitTekst, enhetTekst, bland, nyttFro, kodSett, dekodSett,
    ENHETER: ENHETER.map(([n]) => n), PREFIKSER: PREFIKSER.map(([p]) => p),
    maler: () => [...MALER.values()].filter((m) => !m.eksamen),
    eksamensoppgaver: () => [...MALER.values()].filter((m) => m.eksamen),
    hentMal: (id) => MALER.get(id),
    temaer: [],   // fylles av js/oppgaver/temaer.js
  };
})();
