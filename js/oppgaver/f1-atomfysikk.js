// Oppgavemaler i Fysikk 1: fotoner, Bohrs atommodell, kjernefysikk og radioaktivt henfall. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME, rund } = OPPG;

  // Laget fra bygg/kjernedata.py (NIST og IAEA). Grunnstoffsymbolene etter protontall (0 er nøytronet).
  const SYM = ["n", "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca", "Sc", "Ti", "V", "Cr", "Mn", "Fe", "Co", "Ni", "Cu", "Zn", "Ga", "Ge", "As", "Se", "Br", "Kr", "Rb", "Sr", "Y", "Zr", "Nb", "Mo", "Tc", "Ru", "Rh", "Pd", "Ag", "Cd", "In", "Sn", "Sb", "Te", "I", "Xe", "Cs", "Ba", "La", "Ce", "Pr", "Nd", "Pm", "Sm", "Eu", "Gd", "Tb", "Dy", "Ho", "Er", "Tm", "Yb", "Lu", "Hf", "Ta", "W", "Re", "Os", "Ir", "Pt", "Au", "Hg", "Tl", "Pb", "Bi", "Po", "At", "Rn", "Fr", "Ra", "Ac", "Th", "Pa", "U", "Np", "Pu", "Am", "Cm", "Bk", "Cf", "Es", "Fm"];
  // Atommasser i u, som tekst med alle siffer
  const MASSE = {"n-1": "1,008665", "H-1": "1,007825", "H-2": "2,014102", "H-3": "3,016049", "He-3": "3,016029", "He-4": "4,002603", "Li-6": "6,015123", "Li-7": "7,016003", "Be-9": "9,012183", "C-12": "12,000000", "C-14": "14,003242", "N-14": "14,003074", "O-16": "15,994915", "Ne-20": "19,992440", "Mg-24": "23,985042", "Al-27": "26,981539", "Si-28": "27,976927", "S-32": "31,972071", "Ca-40": "39,962591", "Fe-56": "55,934936", "Ni-62": "61,928345", "Cu-63": "62,929598", "Kr-92": "91,926173", "Ba-141": "140,914403", "Pb-208": "207,976653", "U-235": "235,043930", "U-238": "238,050788"};
  // [navn, Z, A, halveringstid, gjeldende siffer, enhet, henfall]
  const HALV = [
    ["H-3", 1, 3, 12.32, 4, "år", "β⁻"],
    ["C-14", 6, 14, 5700.0, 4, "år", "β⁻"],
    ["Co-60", 27, 60, 5.271, 4, "år", "β⁻"],
    ["Sr-90", 38, 90, 28.91, 4, "år", "β⁻"],
    ["I-131", 53, 131, 8.025, 4, "døgn", "β⁻"],
    ["Cs-137", 55, 137, 30.08, 4, "år", "β⁻"],
    ["Po-210", 84, 210, 138.4, 4, "døgn", "α"],
    ["Rn-222", 86, 222, 3.824, 4, "døgn", "α"],
    ["Ra-226", 88, 226, 1600.0, 4, "år", "α"],
    ["Am-241", 95, 241, 432.6, 4, "år", "α"],
    ["Pu-239", 94, 239, 24110.0, 5, "år", "α"],
    ["U-238", 92, 238, 4470000000.0, 3, "år", "α"],
    ["K-40", 19, 40, 1250000000.0, 3, "år", "β⁻"],
    ["U-235", 92, 235, 704000000.0, 3, "år", "α"]];
  const masse = (navn) => Number(MASSE[navn].replace(",", "."));
  // Kjerne med nukleontallet over protontallet foran symbolet (stilen .nuk ligger i css/style.css og i utskriften)
  const kjerne = (Z, A) => `<span class="nuk"><span><span>${A}</span><span>${Z}</span></span>${SYM[Z]}</span>`;
  const nuklide = (Z, A) => `${SYM[Z]}-${A}`;
  // Et tall med et fast antall desimaler og desimalkomma (for masser i u)
  const des = (x, d) => x.toFixed(d).replace("-", "−").replace(".", ",");

  const omraade = (nm) => (nm < 400 ? "Ultrafiolett stråling" : nm <= 700 ? "Synlig lys" : "Infrarød stråling");
  const OMRAADER = ["Ultrafiolett stråling", "Synlig lys", "Infrarød stråling", "Røntgenstråling"];
  const valgOmraade = (nm) => [omraade(nm), ...OMRAADER.filter((o) => o !== omraade(nm))];
  const OMRAADE_FORKLARING = "Synlig lys har bølgelengder fra omtrent 400 nm til 700 nm. Kortere bølgelengder er ultrafiolett, lengre er infrarødt.";

  // ---------- Fotoner ----------
  mal({ id: "fo1", tema: "fotoner", tittel: "Frekvens og fotonenergi", nivaa: 1, lag(r, K) {
    const [farge, lam] = r.velg([["rødt", r.tall(630, 690, 3, "nm")], ["grønt", r.tall(500, 560, 3, "nm")],
      ["blått", r.tall(440, 490, 3, "nm")], ["fiolett", r.tall(400, 430, 3, "nm")]]);
    const f = K.c / (lam * 1e-9), E = K.h * f, eV = E / K.e;
    return {
      tekst: `En laser sender ut ${farge} lys med bølgelengden ${lam}.`,
      deler: [
        { sp: "Finn frekvensen til lyset.", symbol: "f", svar: f, enhet: "Hz", sif: 3,
          losning: [`c = λf gir f = c/λ = 3,00 · 10⁸ m/s / ${T(lam * 1e-9, 3)} m = ${ME(f, 3, "Hz")}`],
          feil: [[K.c / lam, "Regn om nm til m: 1 nm = 10⁻⁹ m."], [(lam * 1e-9) / K.c, "c = λf gir f = c/λ."]] },
        { sp: "Finn energien til et foton i joule.", symbol: "E", svar: E, enhet: "J", sif: 3,
          losning: [`E = hf = 6,63 · 10⁻³⁴ J s · ${T(f, 3)} Hz = ${ME(E, 3, "J")}`],
          feil: [[(K.h * K.c) / lam, "Regn om nm til m: 1 nm = 10⁻⁹ m."], [K.h / f, "E = hf."]] },
        { sp: "Finn energien til fotonet i elektronvolt.", symbol: "E", svar: eV, enhet: "eV", sif: 3,
          losning: [`E = ${T(E, 3)} J / (1,60 · 10⁻¹⁹ J/eV) = ${ME(eV, 3, "eV")}`],
          feil: [[E * K.e, "1 eV = 1,60 · 10⁻¹⁹ J, så du skal dele energien i joule på 1,60 · 10⁻¹⁹."]] },
      ],
    };
  } });

  mal({ id: "fo2", tema: "fotoner", tittel: "Bølgelengden til et foton", nivaa: 1, lag(r, K) {
    const E = r.tall(1.2, 5.0, 2, "eV");
    const lam = (K.h * K.c) / (E * K.e), nm = lam * 1e9;
    r.krev(Math.abs(nm - 400) > 15 && Math.abs(nm - 700) > 15);
    return {
      tekst: `Et foton har energien ${E}.`,
      deler: [
        { sp: "Finn bølgelengden til fotonet.", symbol: "λ", svar: lam, enhet: "m", sif: 2,
          hint: "Regn om energien til joule først: 1 eV = 1,60 · 10⁻¹⁹ J.",
          losning: [`E = ${E.t} · 1,60 · 10⁻¹⁹ J = ${T(E * K.e, 2)} J`, `E = hc/λ gir λ = hc/E = 6,63 · 10⁻³⁴ J s · 3,00 · 10⁸ m/s / ${T(E * K.e, 3)} J = ${ME(lam, 2, "m")}`],
          feil: [[(K.h * K.c) / E, "Regn om eV til J før du bruker λ = hc/E."], [(E * K.e) / (K.h * K.c), "E = hc/λ gir λ = hc/E."]] },
        { sp: "Hva slags stråling er dette?", valg: valgOmraade(nm), forklaring: OMRAADE_FORKLARING },
      ],
    };
  } });

  mal({ id: "fo3", tema: "fotoner", tittel: "Fotoner fra en laserpeker", nivaa: 2, lag(r, K) {
    const P = r.tall(1.0, 5.0, 2, "mW"), lam = r.tall(405, 690, 3, "nm");
    const E = (K.h * K.c) / (lam * 1e-9), N = (P * 1e-3) / E;
    return {
      tekst: `En laserpeker sender ut lys med bølgelengden ${lam} og effekten ${P}.`,
      deler: [
        { sp: "Finn energien til ett foton.", symbol: "E", svar: E, enhet: "J", sif: 3,
          losning: [`E = hc/λ = 6,63 · 10⁻³⁴ J s · 3,00 · 10⁸ m/s / ${T(lam * 1e-9, 3)} m = ${ME(E, 3, "J")}`],
          feil: [[(K.h * K.c) / lam, "Regn om nm til m: 1 nm = 10⁻⁹ m."]] },
        { sp: "Hvor mange fotoner sender laserpekeren ut hvert sekund?", symbol: "N", svar: N, enhet: "ingen enhet", sif: 2,
          hint: "Effekten er energien som sendes ut per sekund.",
          losning: [`På ett sekund sendes energien ${T(P * 1e-3, 2)} J ut.`, `N = ${T(P * 1e-3, 2)} J / ${T(E, 3)} J = ${T(N, 2)}`],
          feil: [[P / E, "Regn om mW til W: 1 mW = 10⁻³ W."], [E / (P * 1e-3), "Antall fotoner er energien per sekund delt på energien til ett foton."]] },
      ],
    };
  } });

  mal({ id: "fo4", tema: "fotoner", tittel: "Radiobølger og mikrobølger", nivaa: 1, lag(r, K) {
    const [tekst, f, faktor] = r.velg([
      ["En FM-radiostasjon sender på frekvensen", r.tall(88.0, 108, 3, "MHz"), 1e6],
      ["En mikrobølgeovn bruker mikrobølger med frekvensen", r.fast(2.45, 3, "GHz"), 1e9],
      ["Et trådløst nettverk bruker frekvensen", r.fast(r.velg([2.4, 5.0]), 2, "GHz"), 1e9]]);
    const fHz = f * faktor, lam = K.c / fHz, E = K.h * fHz, n = f.n;
    return {
      tekst: `${tekst} ${f}.`,
      deler: [
        { sp: "Finn bølgelengden.", symbol: "λ", svar: lam, enhet: "m", sif: n,
          losning: [`f = ${T(fHz, n)} Hz`, `λ = c/f = 3,00 · 10⁸ m/s / ${T(fHz, n)} Hz = ${ME(lam, n, "m")}`],
          feil: [[K.c / f, `Regn om ${f.enhet} til Hz.`], [fHz / K.c, "c = λf gir λ = c/f."]] },
        { sp: "Finn energien til ett foton.", symbol: "E", svar: E, enhet: "J", sif: n,
          losning: [`E = hf = 6,63 · 10⁻³⁴ J s · ${T(fHz, n)} Hz = ${ME(E, n, "J")}`],
          feil: [[K.h * f, `Regn om ${f.enhet} til Hz.`]] },
        { sp: "Sammenlignet med synlig lys har disse bølgene …",
          valg: ["lengre bølgelengde og mindre fotonenergi", "kortere bølgelengde og større fotonenergi", "lengre bølgelengde og større fotonenergi", "mindre fart i vakuum"],
          forklaring: "Alle elektromagnetiske bølger har farten c i vakuum. Lavere frekvens gir lengre bølgelengde (λ = c/f) og mindre fotonenergi (E = hf)." },
      ],
    };
  } });

  // ---------- Bohrs atommodell ----------
  // Energien i nivå n i joule, regnet med Bohrs konstant B (godta-verdien regnes med 13,6 eV)
  mal({ id: "bo1", tema: "bohr", tittel: "Energinivåer i hydrogen", nivaa: 1, lag(r, K) {
    const n = r.velg([1, 2, 3, 4, 5]);
    const EeV = -K.B_eV / (n * n), EJ = K.B / (n * n);
    return {
      tekst: `Elektronet i et hydrogenatom er i energinivået n = ${n}.`,
      deler: [
        { sp: "Finn energien til atomet i elektronvolt.", symbol: `E<sub>${n}</sub>`, svar: EeV, enhet: "eV", sif: 3,
          godta: [-K.B / (n * n) / K.e],
          losning: [`E<sub>n</sub> = −B/n² = −13,6 eV / ${n}² = ${ME(EeV, 3, "eV")}`],
          feil: n > 1 ? [[-K.B_eV / n, "Husk å kvadrere n: E<sub>n</sub> = −B/n²."]] : [] },
        { sp: "Hvor mye energi trengs for å ionisere atomet fra dette nivået? Svar i joule.", symbol: "E", svar: EJ, enhet: "J", sif: 3,
          godta: [(K.B_eV * K.e) / (n * n)],
          hint: "Når atomet er ionisert, er elektronet fritt og har energien 0.",
          losning: [`E = 0 − E<sub>${n}</sub> = B/n² = 2,18 · 10⁻¹⁸ J / ${n}² = ${ME(EJ, 3, "J")}`],
          feil: n > 1 ? [[K.B, "Det er ioniseringsenergien fra grunntilstanden. Her er elektronet i et høyere nivå."], [K.B / n, "Husk å kvadrere n."]] : [] },
      ],
    };
  } });

  mal({ id: "bo2", tema: "bohr", tittel: "Overganger i hydrogen", nivaa: 2, lag(r, K) {
    const m = r.velg([1, 2, 3]), n = m + r.velg([1, 2, 3, 4]);
    r.krev(m !== 2 || n <= 6);
    const k = 1 / (m * m) - 1 / (n * n), dE = K.B * k, lam = (K.h * K.c) / dE, nm = lam * 1e9;
    const dE2 = K.B_eV * K.e * k, lam2 = (K.h * K.c) / dE2;
    return {
      tekst: `Elektronet i et hydrogenatom går fra nivå n = ${n} til nivå n = ${m} og sender ut et foton.`,
      deler: [
        { sp: "Finn energien til fotonet.", symbol: "E", svar: dE, enhet: "J", sif: 3, godta: [dE2],
          losning: [`E = E<sub>${n}</sub> − E<sub>${m}</sub> = B(1/${m}² − 1/${n}²) = 2,18 · 10⁻¹⁸ J · ${T(k, 4)} = ${ME(dE, 3, "J")}`],
          feil: [[K.B * (1 / m - 1 / n), "Husk å kvadrere n: E<sub>n</sub> = −B/n²."], [K.B / (n * n), "Fotonenergien er forskjellen mellom de to nivåene."], [K.B / (m * m), "Fotonenergien er forskjellen mellom de to nivåene."]] },
        { sp: "Finn bølgelengden til fotonet.", symbol: "λ", svar: lam, enhet: "m", sif: 3, godta: [lam2],
          losning: [`λ = hc/E = 6,63 · 10⁻³⁴ J s · 3,00 · 10⁸ m/s / ${T(dE, 3)} J = ${ME(lam, 3, "m")}`],
          feil: [[(K.h * K.c) / (K.B * (1 / m - 1 / n)), "Husk å kvadrere n: E<sub>n</sub> = −B/n²."], [(K.h * K.c) / (K.B / (n * n)), "Fotonenergien er forskjellen mellom de to nivåene."]] },
        { sp: "I hvilken del av spekteret ligger linja?", valg: valgOmraade(nm), forklaring: `${OMRAADE_FORKLARING} Overganger ned til n = 1 gir ultrafiolett stråling, ned til n = 2 synlig lys (for n ≤ 6) og ned til n = 3 infrarød stråling.` },
      ],
    };
  } });

  mal({ id: "bo3", tema: "bohr", tittel: "Ionisering av hydrogen", nivaa: 2, lag(r, K) {
    const n = r.velg([1, 2, 3]);
    const Ei = K.B_eV / (n * n), EiJ = K.B / (n * n), lamMaks = (K.h * K.c) / EiJ, lamMaks2 = (K.h * K.c) / (Ei * K.e);
    const lam = r.tall(0.45 * lamMaks * 1e9, 0.85 * lamMaks * 1e9, 3, "nm");
    const Ef = (K.h * K.c) / (lam * 1e-9) / K.e, Ek = Ef - EiJ / K.e, Ek2 = Ef - Ei;
    return {
      tekst: `Et hydrogenatom er i nivået n = ${n}.`,
      deler: [
        { sp: "Hvor mye energi trengs for å ionisere atomet? Svar i elektronvolt.", symbol: "E", svar: Ei, enhet: "eV", sif: 3, godta: [EiJ / K.e],
          losning: [`E = 0 − E<sub>${n}</sub> = 13,6 eV / ${n}² = ${ME(Ei, 3, "eV")}`],
          feil: n > 1 ? [[K.B_eV, "Det er ioniseringsenergien fra grunntilstanden."], [K.B_eV / n, "Husk å kvadrere n."]] : [] },
        { sp: "Hva er den lengste bølgelengden et foton kan ha for å ionisere atomet?", symbol: "λ", svar: lamMaks, enhet: "m", sif: 3, godta: [lamMaks2],
          losning: [`λ = hc/E = 6,63 · 10⁻³⁴ J s · 3,00 · 10⁸ m/s / ${T(EiJ, 3)} J = ${ME(lamMaks, 3, "m")}`],
          feil: [[(K.h * K.c) / Ei, "Regn om eV til J."]] },
        { sp: `Atomet tar opp et foton med bølgelengden ${lam}. Hvor stor kinetisk energi får elektronet som blir slått løs? Svar i elektronvolt.`, symbol: "E<sub>k</sub>", svar: Ek, enhet: "eV", sif: 2, godta: [Ek2],
          losning: [`Fotonenergien er E = hc/λ = ${T(Ef * K.e, 3)} J = ${T(Ef, 3)} eV.`, `E<sub>k</sub> = ${T(Ef, 3)} eV − ${T(Ei, 3)} eV = ${ME(Ek, 2, "eV")}`],
          feil: [[Ef, "Det er energien til fotonet. Trekk fra ioniseringsenergien."]] },
      ],
    };
  } });

  mal({ id: "bo4", tema: "bohr", tittel: "Absorpsjon og emisjon", nivaa: 2, lag(r, K) {
    const n = r.velg([3, 4, 5]);
    const E = r.fast(rund(K.B_eV * (1 - 1 / (n * n)), 3), 3, "eV");
    const linjer = (n * (n - 1)) / 2;
    const k = 1 / ((n - 1) * (n - 1)) - 1 / (n * n), lam = (K.h * K.c) / (K.B * k), lam2 = (K.h * K.c) / (K.B_eV * K.e * k);
    const andre = r.stokk([2, 3, 4, 5, 6].filter((x) => x !== n)).slice(0, 3);
    return {
      tekst: `Et hydrogenatom i grunntilstanden tar opp et foton med energien ${E}.`,
      deler: [
        { sp: "Til hvilket nivå blir elektronet eksitert?", valg: [`n = ${n}`, ...andre.map((x) => `n = ${x}`)],
          forklaring: `E<sub>n</sub> − E<sub>1</sub> = 13,6 eV · (1 − 1/n²). Med n = ${n} blir det ${E.t} eV.`.replace(/<\/?sub>/g, "") },
        { sp: "Atomet faller tilbake til grunntilstanden, ett eller flere nivåer om gangen. Hvor mange ulike spektrallinjer kan det sende ut?", symbol: "antall", svar: linjer, enhet: "ingen enhet", sif: String(linjer).length,
          hint: "Tegn energinivåene og alle mulige overganger nedover.",
          losning: [`Fra n = ${n} kan elektronet hoppe til hvert av nivåene under, og videre nedover derfra.`, `Antall overganger er ${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(" + ")} = ${linjer}`],
          feil: [[n - 1, "Elektronet kan også hoppe ett og ett nivå om gangen. Tell alle mulige overganger mellom to nivåer."]] },
        { sp: "Finn den lengste bølgelengden atomet kan sende ut når det faller tilbake.", symbol: "λ", svar: lam, enhet: "m", sif: 3, godta: [lam2],
          hint: "Lengst bølgelengde betyr minst fotonenergi.",
          losning: [`Minst energi: overgangen fra n = ${n} til n = ${n - 1}. E = B(1/${n - 1}² − 1/${n}²) = ${T(K.B * k, 3)} J`, `λ = hc/E = ${ME(lam, 3, "m")}`],
          feil: [[(K.h * K.c) / (E * K.e), "Det er bølgelengden for overgangen rett ned til grunntilstanden, som gir den korteste bølgelengden."]] },
      ],
    };
  } });

  // ---------- Kjernefysikk ----------
  mal({ id: "kj1", tema: "kjernefysikk", tittel: "Protoner og nøytroner", nivaa: 1, lag(r) {
    const [Z, A] = r.velg([[2, 4], [3, 7], [6, 12], [6, 14], [7, 14], [8, 16], [19, 40], [26, 56], [27, 60], [38, 90], [53, 131], [55, 137], [82, 208], [88, 226], [92, 235], [92, 238], [94, 239]]);
    const N = A - Z, iso = A === 4 && Z === 2 ? 3 : A + r.velg([1, 2]);
    const gale = [nuklide(Z + 1, A), nuklide(Z - 1, A), nuklide(Z + 1, iso)];
    return {
      tekst: `Kjernen ${nuklide(Z, A)} har protontallet ${Z}.`,
      deler: [
        { sp: "Hvor mange nøytroner er det i kjernen?", symbol: "N", svar: N, enhet: "ingen enhet", sif: String(N).length,
          losning: [`A = Z + N gir N = A − Z = ${A} − ${Z} = ${N}`],
          feil: [[A + Z, "Nukleontallet A er protoner og nøytroner til sammen: N = A − Z."]] },
        { sp: `Hvilken av disse kjernene er en isotop av ${nuklide(Z, A)}?`, valg: [nuklide(Z, iso), ...gale],
          forklaring: `Isotoper av samme grunnstoff har like mange protoner, men ulikt antall nøytroner. Grunnstoffet bestemmes av protontallet.` },
      ],
    };
  } });

  mal({ id: "kj2", tema: "kjernefysikk", tittel: "Bindingsenergi", nivaa: 2, lag(r, K) {
    const navn = r.velg(["He-4", "Li-7", "Be-9", "C-12", "N-14", "O-16", "Ne-20", "Mg-24", "Al-27", "Si-28", "S-32", "Ca-40", "Fe-56", "Ni-62", "Cu-63", "Pb-208", "U-238"]);
    const [sym, As] = navn.split("-"), A = Number(As), Z = SYM.indexOf(sym), N = A - Z, m = masse(navn);
    const dm = Z * K.m_H + N * K.m_n - m, EJ = dm * K.u * K.c ** 2, Eb = EJ / K.e, Eb2 = dm * K.MeV_u * 1e6;
    const dmP = Z * K.m_p + N * K.m_n - m;
    return {
      tekst: `Atomet ${nuklide(Z, A)} har ${Z} protoner og atommassen ${MASSE[navn]} u. Massen til et hydrogenatom (¹H) er 1,007825 u, og massen til et nøytron er 1,008665 u.`,
      deler: [
        { sp: "Finn bindingsenergien til kjernen.", symbol: "E<sub>b</sub>", svar: Eb, enhet: "eV", sif: 3, godta: [Eb2],
          hint: "Med atommasser bruker du massen til hydrogenatomet i stedet for protonmassen. Da går elektronene opp i opp.",
          losning: [`N = ${A} − ${Z} = ${N}`, `Δm = Z · m<sub>H</sub> + N · m<sub>n</sub> − m = ${Z} · 1,007825 u + ${N} · 1,008665 u − ${MASSE[navn]} u = ${des(dm, 6)} u`,
            `E<sub>b</sub> = Δm · c² = ${des(dm, 6)} · 1,66 · 10⁻²⁷ kg · (3,00 · 10⁸ m/s)² = ${T(EJ, 3)} J = ${ME(Eb, 3, "eV")}`],
          feil: [...(Math.abs(dmP - dm) > 0.04 * dm ? [[(dmP * K.u * K.c ** 2) / K.e, "Med atommasser må du bruke massen til hydrogenatomet (1,007825 u) i stedet for protonmassen, så elektronene går opp i opp."]] : []), [(dm * K.u * K.c) / K.e, "E = mc². Lysfarten skal kvadreres."]] },
        { sp: "Finn bindingsenergien per nukleon.", symbol: "E<sub>b</sub>/A", svar: Eb / A, enhet: "eV", sif: 3, godta: [Eb2 / A],
          losning: [`E<sub>b</sub>/A = ${T(Eb / 1e6, 3)} MeV / ${A} = ${ME(Eb / A, 3, "eV")}`],
          feil: [[Eb / Z, "Del på antall nukleoner A, ikke antall protoner."], [Eb / N, "Del på antall nukleoner A, ikke antall nøytroner."]] },
        { sp: "Hvilken av disse kjernene har størst bindingsenergi per nukleon?", valg: ["Fe-56", "He-4", "U-238", "Li-7"],
          forklaring: "Bindingsenergien per nukleon er størst for kjerner rundt jern og nikkel. Derfor gir både fusjon av lette kjerner og fisjon av tunge kjerner energi." },
      ],
    };
  } });

  // Kjernereaksjoner: [tekst, før, etter, type]. Massene er atommasser, så elektronene går opp i opp.
  const REAKSJONER = [
    [`${kjerne(1, 2)} + ${kjerne(1, 3)} → ${kjerne(2, 4)} + ${kjerne(0, 1)}`, ["H-2", "H-3"], ["He-4", "n-1"], "fusjon"],
    [`${kjerne(1, 2)} + ${kjerne(1, 2)} → ${kjerne(2, 3)} + ${kjerne(0, 1)}`, ["H-2", "H-2"], ["He-3", "n-1"], "fusjon"],
    [`${kjerne(1, 2)} + ${kjerne(2, 3)} → ${kjerne(2, 4)} + ${kjerne(1, 1)}`, ["H-2", "He-3"], ["He-4", "H-1"], "fusjon"],
    [`${kjerne(3, 7)} + ${kjerne(1, 1)} → 2 ${kjerne(2, 4)}`, ["Li-7", "H-1"], ["He-4", "He-4"], "fusjon"],
    [`${kjerne(3, 6)} + ${kjerne(0, 1)} → ${kjerne(2, 4)} + ${kjerne(1, 3)}`, ["Li-6", "n-1"], ["He-4", "H-3"], "kjernereaksjon"],
    [`${kjerne(92, 235)} + ${kjerne(0, 1)} → ${kjerne(56, 141)} + ${kjerne(36, 92)} + 3 ${kjerne(0, 1)}`, ["U-235", "n-1"], ["Ba-141", "Kr-92", "n-1", "n-1", "n-1"], "fisjon"],
  ];

  mal({ id: "kj3", tema: "kjernefysikk", tittel: "Energi fra fusjon og fisjon", nivaa: 2, lag(r, K) {
    const [reak, foer, etter, type] = r.velg(REAKSJONER);
    const sum = (l) => l.reduce((s, x) => s + masse(x), 0);
    const dm = sum(foer) - sum(etter), EJ = dm * K.u * K.c ** 2, E = EJ / K.e, E2 = dm * K.MeV_u * 1e6;
    const P = r.tall(1.0, 9.9, 2, "GW"), N = (P * 1e9) / EJ, N2 = (P * 1e9) / (E2 * K.e);
    const alle = [...new Set([...foer, ...etter])];
    const dmEn = sum(foer) - sum([...new Set(etter)]);
    return {
      tekst: `Reaksjonen ${reak} er en ${type}. Massene er ${alle.map((x) => `${x === "n-1" ? "nøytron" : x}: ${MASSE[x]} u`).join(", ")}.`,
      deler: [
        { sp: "Hvor mye energi blir frigjort i én reaksjon?", symbol: "ΔE", svar: E, enhet: "eV", sif: 3, godta: [E2],
          losning: [`Δm = m<sub>før</sub> − m<sub>etter</sub> = ${des(sum(foer), 6)} u − ${des(sum(etter), 6)} u = ${des(dm, 6)} u`,
            `ΔE = Δm · c² = ${des(dm, 6)} · 1,66 · 10⁻²⁷ kg · (3,00 · 10⁸ m/s)² = ${T(EJ, 3)} J = ${ME(E, 3, "eV")}`],
          feil: [...(etter.length !== new Set(etter).size ? [[(dmEn * K.u * K.c ** 2) / K.e, "Ta med alle partiklene etter reaksjonen, også når det er flere like."]] : []),
            [(dm * K.u * K.c) / K.e, "E = mc². Lysfarten skal kvadreres."]] },
        { sp: `Hvor mange slike reaksjoner må skje hvert sekund i et kraftverk som skal gi effekten ${P}?`, symbol: "N", svar: N, enhet: "ingen enhet", sif: 2, godta: [N2],
          hint: "Effekten er energi per sekund. Bruk energien per reaksjon i joule.",
          losning: [`N = ${T(P * 1e9, 2)} J / ${T(EJ, 3)} J = ${T(N, 2)}`],
          feil: [[(P * 1e9) / E, "Bruk energien per reaksjon i joule, ikke i elektronvolt."], [P / EJ, "Regn om GW til W."]] },
      ],
    };
  } });

  // Kjernereaksjoner der én kjerne mangler: [reaksjon med X, Z, A]
  const MANGLER = [
    [`${kjerne(92, 235)} + ${kjerne(0, 1)} → ${kjerne(56, 141)} + X + 3 ${kjerne(0, 1)}`, 36, 92],
    [`${kjerne(92, 235)} + ${kjerne(0, 1)} → ${kjerne(54, 140)} + X + 2 ${kjerne(0, 1)}`, 38, 94],
    [`${kjerne(1, 2)} + ${kjerne(1, 3)} → X + ${kjerne(0, 1)}`, 2, 4],
    [`${kjerne(7, 14)} + ${kjerne(0, 1)} → X + ${kjerne(1, 1)}`, 6, 14],
    [`${kjerne(4, 9)} + ${kjerne(2, 4)} → X + ${kjerne(0, 1)}`, 6, 12],
    [`${kjerne(7, 14)} + ${kjerne(2, 4)} → X + ${kjerne(1, 1)}`, 8, 17],
    [`${kjerne(92, 238)} + ${kjerne(0, 1)} → X`, 92, 239],
    [`${kjerne(88, 226)} → X + ${kjerne(2, 4)}`, 86, 222],
  ];

  mal({ id: "kj4", tema: "kjernefysikk", tittel: "Bevaring i kjernereaksjoner", nivaa: 1, lag(r) {
    const [reak, Z, A] = r.velg(MANGLER);
    return {
      tekst: `I kjernereaksjonen ${reak} mangler kjernen X. Tallet oppe til venstre er nukleontallet, og tallet nede til venstre er protontallet (ladningstallet).`,
      deler: [
        { sp: "Finn nukleontallet til X.", symbol: "A", svar: A, enhet: "ingen enhet", sif: String(A).length,
          losning: ["Summen av nukleontallene er den samme før og etter reaksjonen.", `Det gir A = ${A}.`] },
        { sp: "Finn protontallet til X.", symbol: "Z", svar: Z, enhet: "ingen enhet", sif: String(Z).length,
          losning: ["Summen av ladningstallene er den samme før og etter reaksjonen.", `Det gir Z = ${Z}.`] },
        { sp: "Hvilket grunnstoff er X?", valg: [SYM[Z], SYM[Z - 1], SYM[Z + 1], SYM[Z + 2]],
          forklaring: `Grunnstoffet bestemmes av protontallet. Z = ${Z} er ${SYM[Z]}, så X er ${nuklide(Z, A)}.` },
      ],
    };
  } });

  // ---------- Radioaktivt henfall ----------
  const halv = (rad) => ({ navn: rad[0], Z: rad[1], A: rad[2], T: rad[3], sif: rad[4], enhet: rad[5], henfall: rad[6], tekst: `${T(rad[3], rad[4])} ${rad[5]}` });
  const KORTE = HALV.filter((x) => x[3] < 1e5).map(halv);

  mal({ id: "hf1", tema: "henfall", tittel: "Hvor mye er igjen?", nivaa: 1, lag(r) {
    const x = r.velg(KORTE), k = r.velg([2, 3, 4, 5]);
    const t = r.fast(rund(k * x.T, 3), 3, x.enhet), m0 = r.tall(10, 99, 2, "mg");
    const andel = 0.5 ** (t / x.T), m = (m0 / 1000) * andel, henf = (1 - andel) * 100;
    return {
      tekst: `${x.navn} har halveringstiden ${x.tekst}. En prøve inneholder ${m0} ${x.navn}.`,
      deler: [
        { sp: `Hvor mye ${x.navn} er igjen etter ${t}?`, symbol: "m", svar: m, enhet: "g", sif: 2, godta: [m0 / 1000 / 2 ** k],
          hint: "Finn hvor mange halveringstider som har gått.",
          losning: [`t/T = ${t.t} / ${T(x.T, x.sif)} = ${T(t / x.T, 3)}`, `m = m₀ · (1/2)<sup>t/T</sup> = ${m0.t} mg · (1/2)<sup>${T(t / x.T, 3)}</sup> = ${ME(m, 2, "g")}`],
          feil: k > 2 ? [[m0 / 1000 / (2 * k), "Mengden halveres for hver halveringstid: (1/2)<sup>t/T</sup>, ikke 1/(2 · antall halveringstider)."]] : [] },
        { sp: "Hvor stor del av kjernene har henfalt?", symbol: "andel", svar: henf, enhet: "%", sif: 3, godta: [(1 - 1 / 2 ** k) * 100],
          losning: [`Andelen som er igjen er (1/2)<sup>${T(t / x.T, 3)}</sup> = ${T(andel * 100, 3)} %, så ${T(henf, 3)} % har henfalt.`],
          feil: [[andel * 100, "Det er den delen som er igjen. Hvor mye har henfalt?"]] },
      ],
    };
  } });

  mal({ id: "hf2", tema: "henfall", tittel: "Hvor lang tid har gått?", nivaa: 2, lag(r) {
    const x = r.velg(KORTE), p = r.tall(1.0, 90, 2, "%");
    const t = (x.T * Math.log(p / 100)) / Math.log(0.5);
    const tekst = x.navn === "C-14"
      ? `I et trestykke fra en utgraving er det ${p} igjen av den C-14 som treet hadde da det døde. Halveringstiden til C-14 er ${x.tekst}.`
      : `En prøve inneholdt ${x.navn}, som har halveringstiden ${x.tekst}. Nå er det ${p} igjen av ${x.navn}-kjernene.`;
    return {
      tekst,
      deler: [
        { sp: `Hvor lang tid har gått?`, symbol: "t", svar: t, enhet: x.enhet, sif: 2,
          hint: "Bruk N = N₀ · (1/2)<sup>t/T</sup> og løs for t med logaritmer.",
          losning: [`${T(p / 100, 2)} = (1/2)<sup>t/T</sup> gir t/T = lg(${T(p / 100, 2)}) / lg(0,5) = ${T(t / x.T, 3)}`, `t = ${T(t / x.T, 3)} · ${x.tekst} = ${ME(t, 2, x.enhet)}`],
          feil: [[2 * x.T * (1 - p / 100), "Antall kjerner avtar ikke lineært med tiden. Bruk N = N₀ · (1/2)^(t/T)."]] },
      ],
    };
  } });

  mal({ id: "hf3", tema: "henfall", tittel: "Aktivitet", nivaa: 2, lag(r) {
    const x = r.velg(KORTE.filter((y) => y.T < 35));
    const A0 = r.tall(1.0, 9.9, 2, "MBq"), t = r.tall(0.5 * x.T, Math.min(5 * x.T, 99), 2, x.enhet);
    const A = A0 * 1e6 * 0.5 ** (t / x.T);
    return {
      tekst: `En prøve med ${x.navn} har aktiviteten ${A0}. Halveringstiden til ${x.navn} er ${x.tekst}.`,
      deler: [
        { sp: `Hva er aktiviteten etter ${t}?`, symbol: "A", svar: A, enhet: "Bq", sif: 2,
          hint: "Aktiviteten er proporsjonal med antall kjerner, så den halveres også for hver halveringstid.",
          losning: [`A = A₀ · (1/2)<sup>t/T</sup> = ${A0.t} MBq · (1/2)<sup>${t.t}/${T(x.T, x.sif)}</sup> = ${ME(A, 2, "Bq")}`],
          feil: [[A0 * 1e6 * 0.5 ** (x.T / t), "Eksponenten er t/T: tiden som har gått delt på halveringstiden."], [(A0 * 1e6) / (2 * (t / x.T)), "Aktiviteten halveres for hver halveringstid: (1/2)^(t/T)."]] },
        { sp: "Prøven blir eldre. Hva skjer med halveringstiden?",
          valg: ["Den er den samme", "Den blir kortere", "Den blir lengre", "Den blir halvparten for hver halveringstid"],
          forklaring: "Halveringstiden er en egenskap ved kjernen og endrer seg ikke. Det er antall kjerner og aktiviteten som blir mindre." },
      ],
    };
  } });

  mal({ id: "hf4", tema: "henfall", tittel: "Alfa- og betahenfall", nivaa: 1, lag(r) {
    const x = r.velg(HALV.filter((y) => y[1] > 1).map(halv));
    const alfa = x.henfall === "α";
    const [Zd, Ad] = alfa ? [x.Z - 2, x.A - 4] : [x.Z + 1, x.A];
    const gale = alfa ? [[x.Z - 2, x.A - 2], [x.Z + 2, x.A + 4], [x.Z, x.A - 4]] : [[x.Z - 1, x.A], [x.Z, x.A - 1], [x.Z + 1, x.A + 1]];
    return {
      tekst: `${x.navn} har protontallet ${x.Z} og er radioaktiv. Den sender ut ${alfa ? "alfastråling (α)" : "betastråling (β⁻)"}.`,
      deler: [
        { sp: "Hvilken kjerne blir dannet?", valg: [nuklide(Zd, Ad), ...gale.map(([z, a]) => nuklide(z, a))],
          forklaring: alfa ? "En alfapartikkel er en heliumkjerne med 2 protoner og 2 nøytroner. Protontallet minker med 2 og nukleontallet med 4."
            : "Ved β⁻-henfall blir et nøytron til et proton og et elektron. Protontallet øker med 1, og nukleontallet er det samme." },
        { sp: "Hvor mange nøytroner har den nye kjernen?", symbol: "N", svar: Ad - Zd, enhet: "ingen enhet", sif: String(Ad - Zd).length,
          losning: [`Den nye kjernen er ${nuklide(Zd, Ad)}, så N = ${Ad} − ${Zd} = ${Ad - Zd}`] },
      ],
    };
  } });
})();
