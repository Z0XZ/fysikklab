// Oppgavemaler i Fysikk 2: spesiell relativitetsteori. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const gamma = (b) => 1 / Math.sqrt(1 - b * b);
  const AAR = 365.25 * 86400;
  const PARTIKLER = (K) => [
    { navn: "et elektron", kort: "elektronet", m: K.me_kg, mt: "9,109 · 10⁻³¹ kg" },
    { navn: "et proton", kort: "protonet", m: K.mp_kg, mt: "1,6726 · 10⁻²⁷ kg" },
  ];

  // ---------- Tid og lengde ----------
  mal({ id: "sr1", tema: "tid-og-lengde", tittel: "Lorentzfaktoren", nivaa: 1, lag(r) {
    const b = r.tall(0.500, 0.999, 3, "c"), g = gamma(b);
    const g2 = r.tall(1.10, 9.99, 3), b2 = Math.sqrt(1 - 1 / g2 ** 2);
    return {
      tekst: `Et romskip har farten ${b} i forhold til Jorda, der c er lysfarten.`,
      deler: [
        { sp: "Hvor stor er Lorentzfaktoren γ?", symbol: "γ", svar: g, enhet: "ingen enhet", sif: 3,
          losning: [`γ = 1/√(1 − v²/c²) = 1/√(1 − ${b.t}²) = ${T(g, 3)}`],
          feil: [[1 / (1 - b * b), "Husk kvadratroten: γ = 1/√(1 − v²/c²)."], [Math.sqrt(1 - b * b), "Det er 1/γ. γ er alltid minst 1."], [1 / Math.sqrt(1 - b), "Farten skal kvadreres: γ = 1/√(1 − v²/c²)."]] },
        { sp: `Et annet romskip har Lorentzfaktoren γ = ${g2.t}. Hvor stor fart har det?`, symbol: "v", svar: b2, enhet: "c", sif: 3,
          hint: "Løs γ = 1/√(1 − v²/c²) for v.",
          losning: [`1 − v²/c² = 1/γ² gir v = c √(1 − 1/γ²) = c √(1 − 1/${g2.t}²) = ${T(b2, 3)}c`],
          feil: [[1 / g2, "Løs γ = 1/√(1 − v²/c²) for v: v = c √(1 − 1/γ²)."], [Math.sqrt(1 - 1 / g2), "1 − v²/c² = 1/γ². Husk å kvadrere γ."]] },
      ],
    };
  } });

  mal({ id: "sr2", tema: "tid-og-lengde", tittel: "Myoner fra kosmisk stråling", nivaa: 2, lag(r, K) {
    const b = r.tall(0.900, 0.999, 3, "c"), t0 = 2.2e-6, g = gamma(b), t = g * t0, L = b * K.c * t;
    return {
      tekst: `Myoner dannes høyt oppe i atmosfæren når kosmisk stråling treffer luftmolekyler. Et myon i ro lever i gjennomsnitt 2,2 μs. Et myon har farten ${b} i forhold til bakken.`,
      deler: [
        { sp: "Hvor lenge lever myonet i gjennomsnitt, målt fra bakken?", symbol: "t", svar: t, enhet: "s", sif: 2,
          losning: [`γ = 1/√(1 − ${b.t}²) = ${T(g, 3)}`, `t = γt₀ = ${T(g, 3)} · 2,2 μs = ${ME(t, 2, "s")}`],
          feil: [[t0 / g, "Klokka som beveger seg (myonet), går saktere sett fra bakken. Tiden blir lengre: t = γt₀."]] },
        { sp: "Hvor langt kommer myonet i gjennomsnitt, målt fra bakken?", symbol: "s", svar: L, enhet: "m", sif: 2,
          losning: [`s = vt = ${b.t} · 3,00 · 10⁸ m/s · ${T(t, 3)} s = ${ME(L, 2, "m")}`],
          feil: [[b * K.c * t0, "Det er strekningen uten relativitet. Sett fra bakken lever myonet i tiden t = γt₀."]] },
        { sp: "Sett fra myonet lever det bare 2,2 μs. Hvordan kan det likevel nå bakken?",
          valg: ["Atmosfæren er lengdekontrahert sett fra myonet", "Myonet beveger seg fortere enn lyset sett fra seg selv", "Tiden går saktere for myonet sett fra seg selv", "Det kan ikke nå bakken sett fra myonet"],
          forklaring: "Sett fra myonet er det atmosfæren som beveger seg, og den er forkortet med faktoren γ. Begge beskrivelsene gir at myonet når bakken." },
      ],
    };
  } });

  mal({ id: "sr3", tema: "tid-og-lengde", tittel: "Romreise til en stjerne", nivaa: 2, lag(r) {
    const d = r.tall(4.0, 99, 2, "lysår"), b = r.tall(0.50, 0.99, 2, "c"), g = gamma(b);
    const t = d / b, t0 = t / g, L = d / g;
    return {
      tekst: `En stjerne er ${d} fra Jorda. Et romskip reiser dit med den konstante farten ${b}. Se bort fra tiden det bruker på å akselerere og bremse.`,
      deler: [
        { sp: "Hvor lang tid tar reisen, målt på Jorda?", symbol: "t", svar: t, enhet: "år", sif: 2,
          hint: `Lys bruker ett år på ett lysår. Med farten v = ${b.t}c tar det lengre tid.`,
          losning: [`t = s/v = ${d.t} lysår / ${b.t}c = ${ME(t, 2, "år")}`],
          feil: [[d * b, "t = s/v. Del avstanden på farten."], [d.v, `Romskipet er langsommere enn lyset, så reisen tar lengre tid enn ${d.t} år.`]] },
        { sp: "Hvor lang tid tar reisen, målt om bord i romskipet?", symbol: "t₀", svar: t0, enhet: "år", sif: 2,
          losning: [`γ = 1/√(1 − ${b.t}²) = ${T(g, 3)}`, `Klokka om bord måler egentiden: t₀ = t/γ = ${T(t, 3)} år / ${T(g, 3)} = ${ME(t0, 2, "år")}`],
          feil: [[t * g, "Klokka om bord går saktere sett fra Jorda, så de om bord måler kortere tid: t₀ = t/γ."]] },
        { sp: "Hvor lang er strekningen fra Jorda til stjerna, målt fra romskipet?", symbol: "l", svar: L, enhet: "lysår", sif: 2,
          losning: [`Sett fra romskipet er strekningen lengdekontrahert: l = l₀/γ = ${d.t} lysår / ${T(g, 3)} = ${ME(L, 2, "lysår")}`, `Kontroll: l/v = ${T(L, 3)} lysår / ${b.t}c = ${T(t0, 2)} år, som er tiden om bord.`],
          feil: [[d * g, "Lengder som beveger seg, blir kortere: l = l₀/γ."]] },
      ],
    };
  } });

  mal({ id: "sr4", tema: "tid-og-lengde", tittel: "Lengdekontraksjon av et romskip", nivaa: 1, lag(r) {
    const L0 = r.tall(100, 999, 3, "m"), b = r.tall(0.500, 0.990, 3, "c"), g = gamma(b), L = L0 / g;
    const p = r.tall(0.10, 0.90, 2), b2 = Math.sqrt(1 - p * p);
    return {
      tekst: `Et romskip er ${L0} langt målt om bord. Det passerer Jorda med farten ${b}.`,
      deler: [
        { sp: "Hvor langt er romskipet målt fra Jorda?", symbol: "l", svar: L, enhet: "m", sif: 3,
          losning: [`γ = 1/√(1 − ${b.t}²) = ${T(g, 4)}`, `l = l₀/γ = ${L0.t} m / ${T(g, 4)} = ${ME(L, 3, "m")}`],
          feil: [[L0 * g, "Lengder som beveger seg, blir kortere: l = l₀/γ."]] },
        { sp: `Hvor stor fart må romskipet ha for at lengden målt fra Jorda skal bli ${T(p * 100, 2)} % av egenlengden?`, symbol: "v", svar: b2, enhet: "c", sif: 2,
          hint: "l/l₀ = 1/γ = √(1 − v²/c²).",
          losning: [`√(1 − v²/c²) = ${p.t} gir v = c √(1 − ${p.t}²) = ${T(b2, 2)}c`],
          feil: [[1 - p, "l/l₀ = √(1 − v²/c²). Løs for v."], [Math.sqrt(1 - p), "l/l₀ = √(1 − v²/c²). Kvadrer begge sider."]] },
        { sp: "Hvordan måler astronautene om bord lengden av romskipet?",
          valg: ["Som egenlengden", "Kortere enn egenlengden", "Lengre enn egenlengden", "Det avhenger av retningen de ser"],
          forklaring: "Om bord er romskipet i ro, så de måler egenlengden l₀. Det er Jorda og alt utenfor som er forkortet sett fra dem." },
      ],
    };
  } });

  // ---------- Relativistisk bevegelsesmengde og energi ----------
  mal({ id: "re1", tema: "relativistisk-energi", tittel: "Relativistisk bevegelsesmengde", nivaa: 1, lag(r, K) {
    const P = r.velg(PARTIKLER(K)), b = r.tall(0.500, 0.990, 3, "c"), g = gamma(b), p = g * P.m * b * K.c;
    return {
      tekst: `${P.navn[0].toUpperCase() + P.navn.slice(1)} har farten ${b}. Massen er ${P.mt}.`,
      deler: [
        { sp: `Hvor stor bevegelsesmengde har ${P.kort}?`, symbol: "p", svar: p, enhet: "kg m/s", sif: 3,
          losning: [`γ = 1/√(1 − ${b.t}²) = ${T(g, 4)}`, `p = γmv = ${T(g, 4)} · ${P.mt} · ${b.t} · 3,00 · 10⁸ m/s = ${ME(p, 3, "kg m/s")}`],
          feil: [[P.m * b * K.c, "Det er den klassiske bevegelsesmengden. Ved slike farter er p = γmv."], [(P.m * b * K.c) / g, "p = γmv, og γ er større enn 1."]] },
        { sp: "Hva skjer med bevegelsesmengden når farten nærmer seg lysfarten?",
          valg: ["Den vokser uten grense", "Den nærmer seg mc", "Den nærmer seg mc²", "Den blir konstant fordi farten ikke kan øke mer"],
          forklaring: "γ vokser uten grense når v → c, og dermed også p = γmv. Derfor kan ingen kraft få en partikkel med masse opp i lysfarten." },
      ],
    };
  } });

  mal({ id: "re2", tema: "relativistisk-energi", tittel: "Kinetisk energi til et raskt elektron", nivaa: 2, lag(r, K) {
    const b = r.tall(0.500, 0.990, 3, "c"), g = gamma(b), mc2 = K.me_kg * K.c ** 2, Ek = (g - 1) * mc2;
    return {
      tekst: `Et elektron har farten ${b}. Elektronet har masse 9,109 · 10⁻³¹ kg.`,
      deler: [
        { sp: "Hvor stor kinetisk energi har elektronet?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "J", sif: 3,
          losning: [`γ = 1/√(1 − ${b.t}²) = ${T(g, 4)}`, `mc² = 9,109 · 10⁻³¹ kg · (3,00 · 10⁸ m/s)² = ${T(mc2, 4)} J`, `E<sub>k</sub> = (γ − 1)mc² = ${T(g - 1, 4)} · ${T(mc2, 4)} J = ${ME(Ek, 3, "J")}`],
          feil: [[0.5 * K.me_kg * (b * K.c) ** 2, "½mv² gjelder bare når farten er mye mindre enn lysfarten. Bruk E<sub>k</sub> = (γ − 1)mc²."], [g * mc2, "Det er den totale energien γmc². Trekk fra hvileenergien mc²."]] },
        { sp: "Hvor stor er den kinetiske energien målt i elektronvolt?", symbol: "E<sub>k</sub>", svar: Ek / K.e, enhet: "eV", sif: 3,
          losning: [`E<sub>k</sub> = ${T(Ek, 3)} J / 1,60 · 10⁻¹⁹ J/eV = ${ME(Ek / K.e, 3, "eV")}`],
          feil: [[Ek * K.e, "Del på 1,60 · 10⁻¹⁹ J/eV for å regne om fra joule til elektronvolt."]] },
      ],
    };
  } });

  mal({ id: "re3", tema: "relativistisk-energi", tittel: "Elektron akselerert gjennom en høy spenning", nivaa: 3, lag(r, K) {
    const U = r.tall(100, 999, 3, "kV"), mc2 = K.me_kg * K.c ** 2, Ek = K.e * U * 1000, g = 1 + Ek / mc2, b = Math.sqrt(1 - 1 / g ** 2);
    const bKl = Math.sqrt((2 * Ek) / K.me_kg) / K.c;
    return {
      tekst: `Et elektron akselereres fra ro gjennom spenningen ${U}. Elektronet har masse 9,109 · 10⁻³¹ kg.`,
      deler: [
        { sp: "Hvor stor blir Lorentzfaktoren til elektronet?", symbol: "γ", svar: g, enhet: "ingen enhet", sif: 3,
          hint: "Den kinetiske energien er E<sub>k</sub> = eU = (γ − 1)mc².",
          losning: [`E<sub>k</sub> = eU = 1,60 · 10⁻¹⁹ C · ${T(U * 1000, 3)} V = ${T(Ek, 3)} J`, `mc² = ${T(mc2, 4)} J`, `γ = 1 + E<sub>k</sub>/(mc²) = ${T(g, 3)}`],
          feil: [[Ek / mc2, "E<sub>k</sub> = (γ − 1)mc², så γ = 1 + E<sub>k</sub>/(mc²)."]] },
        { sp: "Hvor stor fart får elektronet?", symbol: "v", svar: b, enhet: "c", sif: 3,
          losning: [`v = c √(1 − 1/γ²) = c √(1 − 1/${T(g, 3)}²) = ${T(b, 3)}c`],
          feil: [[bKl, `½mv² = eU gir ${T(bKl, 3)}c${bKl > 1 ? ", som er større enn lysfarten" : ""}. Ved så høye energier må du bruke E<sub>k</sub> = (γ − 1)mc².`]] },
      ],
    };
  } });

  mal({ id: "re4", tema: "relativistisk-energi", tittel: "Energi og bevegelsesmengde for et proton", nivaa: 3, lag(r, K) {
    const Ek = r.tall(100, 999, 3, "MeV"), mc2 = (K.mp_kg * K.c ** 2) / K.e / 1e6, E = Ek + mc2;
    const pc = Math.sqrt(E ** 2 - mc2 ** 2), p = (pc * 1e6 * K.e) / K.c;
    // Med mc² = 938,3 MeV fra tabellen i stedet for regnet ut med c = 3,00 · 10⁸ m/s
    const mt = 938.27, Et = Ek + mt, pt = (Math.sqrt(Et ** 2 - mt ** 2) * 1e6 * K.e) / K.c;
    const pKl = Math.sqrt(2 * K.mp_kg * Ek * 1e6 * K.e);
    return {
      tekst: `Et proton i en akselerator har kinetisk energi ${Ek}. Protonet har masse 1,6726 · 10⁻²⁷ kg.`,
      deler: [
        { sp: "Hvor stor er den totale energien til protonet?", symbol: "E", svar: E * 1e6, enhet: "eV", sif: 3, godta: [Et * 1e6],
          losning: [`mc² = 1,6726 · 10⁻²⁷ kg · (3,00 · 10⁸ m/s)² = ${T(mc2 * 1e6 * K.e, 4)} J = ${T(mc2, 4)} MeV`, `E = E<sub>k</sub> + mc² = ${Ek.t} MeV + ${T(mc2, 4)} MeV = ${ME(E * 1e6, 3, "eV")}`],
          feil: [[Ek * 1e6, "Det er bare den kinetiske energien. Den totale energien er E = E<sub>k</sub> + mc²."]] },
        { sp: "Hvor stor bevegelsesmengde har protonet?", symbol: "p", svar: p, enhet: "kg m/s", sif: 3, godta: [pt],
          hint: "E² = (pc)² + (mc²)².",
          losning: [`pc = √(E² − (mc²)²) = √((${T(E, 4)} MeV)² − (${T(mc2, 4)} MeV)²) = ${T(pc, 4)} MeV`, `p = ${T(pc, 4)} · 10⁶ · 1,60 · 10⁻¹⁹ J / 3,00 · 10⁸ m/s = ${ME(p, 3, "kg m/s")}`],
          feil: [[pKl, "√(2mE<sub>k</sub>) gjelder bare når farten er liten. Bruk E² = (pc)² + (mc²)²."], [(E * 1e6 * K.e) / K.c, "E = pc gjelder bare for partikler uten masse. Bruk E² = (pc)² + (mc²)²."]] },
      ],
    };
  } });

  mal({ id: "re5", tema: "relativistisk-energi", tittel: "Masse og energi", nivaa: 1, lag(r, K) {
    const P = r.tall(1.0, 9.9, 2, "GW"), dm = (P * 1e9 * AAR) / K.c ** 2, Ps = 3.83e26, dms = Ps / K.c ** 2;
    return {
      tekst: `Et kjernekraftverk har en termisk effekt på ${P} hele året.`,
      deler: [
        { sp: "Hvor mye minker massen av brenselet i løpet av ett år?", symbol: "Δm", svar: dm, enhet: "kg", sif: 2,
          losning: [`E = Pt = ${T(P * 1e9, 2)} W · ${T(AAR, 3)} s = ${T(P * 1e9 * AAR, 2)} J`, `Δm = E/c² = ${T(P * 1e9 * AAR, 2)} J / (3,00 · 10⁸ m/s)² = ${ME(dm, 2, "kg")}`],
          feil: [[(P * 1e9 * AAR) / K.c, "Lysfarten skal kvadreres: E = mc²."], [(P * 1e9) / K.c ** 2, "Det er massen per sekund. Gang med antall sekunder i et år."]] },
        { sp: "Sola stråler ut 3,83 · 10²⁶ W. Hvor mye masse mister Sola hvert sekund på grunn av strålingen?", symbol: "Δm", svar: dms, enhet: "kg", sif: 2,
          losning: [`Δm = E/c² = 3,83 · 10²⁶ J / (3,00 · 10⁸ m/s)² = ${ME(dms, 2, "kg")}`],
          feil: [[Ps / K.c, "Lysfarten skal kvadreres: E = mc²."]] },
      ],
    };
  } });
})();
