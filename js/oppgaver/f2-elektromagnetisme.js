// Oppgavemaler i Fysikk 2: elektriske felt, magnetiske felt og elektromagnetisk induksjon. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const FIG = OPPG_FIGUR;
  const RAD = Math.PI / 180;
  const sin = (v) => Math.sin(v * RAD), cos = (v) => Math.cos(v * RAD);
  const KE = "8,99 · 10⁹ N m²/C²", E_TXT = "1,60 · 10⁻¹⁹ C", ME_TXT = "9,109 · 10⁻³¹ kg", KM = "2,00 · 10⁻⁷ T m/A";

  // ---------- Coulombs lov og punktladninger ----------
  mal({ id: "co1", tema: "coulomb", tittel: "Kraft mellom to ladninger", nivaa: 1, lag(r, K) {
    const q1 = r.tall(1.0, 9.9, 2, "μC"), q2 = r.tall(1.0, 9.9, 2, "μC"), neg = r.tilf() < 0.5, d = r.tall(10, 99, 2, "cm");
    const F = (K.ke * q1 * 1e-6 * q2 * 1e-6) / (d / 100) ** 2;
    return {
      tekst: `To små kuler har ladningene +${q1} og ${neg ? "−" : "+"}${q2}. Avstanden mellom sentrene er ${d}.`,
      deler: [
        { sp: "Hvor stor er den elektriske kraften mellom kulene?", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`F = k<sub>e</sub>|q₁q₂|/r² = ${KE} · ${q1.t} · 10⁻⁶ C · ${q2.t} · 10⁻⁶ C / (${T(d / 100, 2)} m)² = ${ME(F, 2, "N")}`],
          feil: [[(K.ke * q1 * 1e-6 * q2 * 1e-6) / (d / 100), "Avstanden skal kvadreres: F = k<sub>e</sub>|q₁q₂|/r²."], [(K.ke * q1 * 1e-6 * q2 * 1e-6) / d ** 2, "Regn om avstanden til meter."], [(K.ke * q1 * q2) / (d / 100) ** 2, "Regn om μC til C: 1 μC = 10⁻⁶ C."]] },
        { sp: "Hvordan virker kreftene på kulene?",
          valg: neg ? ["De tiltrekker hverandre", "De frastøter hverandre", "Bare kula med størst ladning trekkes mot den andre", "Kreftene er null fordi ladningene har motsatt fortegn"]
            : ["De frastøter hverandre", "De tiltrekker hverandre", "Bare kula med minst ladning skyves bort", "Kreftene er null fordi ladningene har samme fortegn"],
          forklaring: `${neg ? "Ulike" : "Like"} ladninger ${neg ? "tiltrekker" : "frastøter"} hverandre. Kreftene på de to kulene er like store og motsatt rettet (Newtons tredje lov), selv om ladningene er ulike.` },
      ],
    };
  } });

  mal({ id: "co2", tema: "coulomb", tittel: "Felt fra en punktladning", nivaa: 1, lag(r, K) {
    const Q = r.tall(1.0, 9.9, 2, "nC"), pos = r.tilf() < 0.5, d = r.tall(1.0, 9.9, 2, "cm");
    const E = (K.ke * Q * 1e-9) / (d / 100) ** 2, F = K.e * E;
    return {
      tekst: `En liten kule har ladningen ${pos ? "+" : "−"}${Q}.`,
      deler: [
        { sp: `Hvor stor er den elektriske feltstyrken ${d} fra kula?`, symbol: "E", svar: E, enhet: "N/C", sif: 2,
          losning: [`E = k<sub>e</sub>|Q|/r² = ${KE} · ${Q.t} · 10⁻⁹ C / (${T(d / 100, 2)} m)² = ${ME(E, 2, "N/C")}`],
          feil: [[(K.ke * Q * 1e-9) / (d / 100), "Avstanden skal kvadreres: E = k<sub>e</sub>|Q|/r²."], [(K.ke * Q * 1e-9) / d ** 2, "Regn om avstanden til meter."]] },
        { sp: "Hvor stor kraft virker på et elektron i dette punktet?", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`F = eE = ${E_TXT} · ${T(E, 2)} N/C = ${ME(F, 2, "N")}`],
          feil: [[E / K.e, "E = F/q gir F = qE."]] },
        { sp: "Hvilken retning har kraften på elektronet?",
          valg: pos ? ["Inn mot kula", "Bort fra kula", "Vinkelrett på linja fra kula", "Det er ingen kraft"] : ["Bort fra kula", "Inn mot kula", "Vinkelrett på linja fra kula", "Det er ingen kraft"],
          forklaring: `Feltet peker ${pos ? "bort fra en positiv" : "inn mot en negativ"} ladning. Kraften på et elektron er motsatt rettet av feltet, altså ${pos ? "inn mot" : "bort fra"} kula.` },
      ],
    };
  } });

  mal({ id: "co3", tema: "coulomb", tittel: "Felt fra to ladninger", nivaa: 2, lag(r, K) {
    const q1 = r.tall(1.0, 9.9, 2, "μC"), q2 = r.tall(1.0, 9.9, 2, "μC"), neg = r.tilf() < 0.5;
    const a = r.tall(5.0, 50, 2, "cm"), b = r.tall(5.0, 50, 2, "cm");
    const E1 = (K.ke * q1 * 1e-6) / (a / 100) ** 2, E2 = (K.ke * q2 * 1e-6) / (b / 100) ** 2;
    const Ex = neg ? E1 + E2 : E1 - E2; // positiv: mot Q₂
    if (!neg) r.krev(Math.abs(Ex) > 0.15 * Math.max(E1, E2));
    const E = Math.abs(Ex), motQ2 = Ex > 0;
    const l1 = `Q₁ = +${q1.t} μC`, l2 = `Q₂ = ${neg ? "−" : "+"}${q2.t} μC`;
    return {
      tekst: `To punktladninger Q₁ = +${q1} og Q₂ = ${neg ? "−" : "+"}${q2} ligger på en rett linje. Punktet P ligger på linja mellom dem, ${a} fra Q₁ og ${b} fra Q₂.`,
      figur: FIG.ladninger({ q1: l1, q2: l2, p: a / (a + b) }),
      deler: [
        { sp: "Hvor stor er den elektriske feltstyrken i P?", symbol: "E", svar: E, enhet: "N/C", sif: 2,
          hint: "Finn feltet fra hver ladning for seg, og tenk på retningene før du legger sammen.",
          losning: [`E₁ = k<sub>e</sub>Q₁/a² = ${KE} · ${q1.t} · 10⁻⁶ C / (${T(a / 100, 2)} m)² = ${T(E1, 3)} N/C, bort fra Q₁ (mot Q₂)`,
            `E₂ = k<sub>e</sub>|Q₂|/b² = ${T(E2, 3)} N/C, ${neg ? "inn mot Q₂" : "bort fra Q₂ (mot Q₁)"}`,
            neg ? `Feltene peker samme vei: E = E₁ + E₂ = ${ME(E, 2, "N/C")}` : `Feltene peker hver sin vei: E = |E₁ − E₂| = ${ME(E, 2, "N/C")}`],
          feil: [neg ? [Math.abs(E1 - E2), "Mellom en positiv og en negativ ladning peker begge feltene samme vei, mot den negative ladningen. Legg dem sammen."]
            : [E1 + E2, "Mellom to positive ladninger peker feltene hver sin vei. Trekk det minste fra det største."],
            [(K.ke * (q1 + q2) * 1e-6) / ((a + b) / 200) ** 2, "Regn ut feltet fra hver ladning med sin egen avstand."]] },
        { sp: "Hvilken retning har feltet i P?",
          valg: motQ2 ? ["Mot Q₂", "Mot Q₁", "Vinkelrett på linja", "Feltet er null"] : ["Mot Q₁", "Mot Q₂", "Vinkelrett på linja", "Feltet er null"],
          forklaring: neg ? "Begge feltene peker fra den positive mot den negative ladningen, altså mot Q₂." : `Det sterkeste feltet bestemmer retningen. Her er ${motQ2 ? "E₁ størst, så feltet peker bort fra Q₁, mot Q₂" : "E₂ størst, så feltet peker bort fra Q₂, mot Q₁"}.` },
      ],
    };
  } });

  mal({ id: "co4", tema: "coulomb", tittel: "Alfapartikkel mot en gullkjerne", nivaa: 3, lag(r, K) {
    const Ek = r.tall(2.0, 9.9, 2, "MeV"), EkJ = Ek * 1e6 * K.e, rmin = (K.ke * 2 * 79 * K.e ** 2) / EkJ;
    return {
      tekst: `En alfapartikkel (ladning +2e) med kinetisk energi ${Ek} skytes rett mot en gullkjerne (ladning +79e). Gullkjernen er mye tyngre og blir liggende i ro.`,
      deler: [
        { sp: "Hvor nær sentrum av gullkjernen kommer alfapartikkelen?", symbol: "r", svar: rmin, enhet: "m", sif: 2,
          hint: "I det nærmeste punktet står alfapartikkelen stille et øyeblikk. All kinetisk energi er da blitt elektrisk potensiell energi k<sub>e</sub>q₁q₂/r.",
          losning: [`E<sub>k</sub> = ${Ek.t} · 10⁶ eV · ${E_TXT}/eV = ${T(EkJ, 3)} J`, `k<sub>e</sub>q₁q₂/r = E<sub>k</sub> gir r = k<sub>e</sub> · 2e · 79e / E<sub>k</sub>`, `r = ${KE} · 2 · 79 · (${E_TXT})² / ${T(EkJ, 3)} J = ${ME(rmin, 2, "m")}`],
          feil: [[rmin / 2, "Ladningen til alfapartikkelen er 2e."], [(K.ke * 2 * 79 * K.e ** 2) / (Ek * 1e6), "Regn om den kinetiske energien fra eV til J."]] },
        { sp: "Hva skjer hvis alfapartikkelen har dobbelt så stor kinetisk energi?",
          valg: ["Den kommer dobbelt så nær", "Den kommer fire ganger så nær", "Den kommer √2 ganger så nær", "Den kommer like nær"],
          forklaring: "r = k<sub>e</sub>q₁q₂/E<sub>k</sub>, så dobbel energi gir halv avstand." },
      ],
    };
  } });

  // ---------- Homogene felt mellom plater ----------
  mal({ id: "hom1", tema: "homogent-felt", tittel: "Felt mellom to plater", nivaa: 1, lag(r, K) {
    const U = r.tall(100, 999, 3, "V"), d = r.tall(1.0, 9.9, 2, "cm");
    const E = U / (d / 100), F = K.e * E, a = F / K.me_kg;
    return {
      tekst: `To parallelle metallplater står ${d} fra hverandre og er koblet til en spenning på ${U}.`,
      figur: FIG.plater(),
      deler: [
        { sp: "Hvor stor er den elektriske feltstyrken mellom platene?", symbol: "E", svar: E, enhet: "V/m", sif: 2,
          losning: [`E = U/d = ${U.t} V / ${T(d / 100, 2)} m = ${ME(E, 2, "V/m")}`],
          feil: [[U / d, "Regn om avstanden til meter."], [U * (d / 100), "E = U/d."]] },
        { sp: "Hvor stor kraft virker på et elektron mellom platene?", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`F = eE = ${E_TXT} · ${T(E, 2)} V/m = ${ME(F, 2, "N")}`],
          feil: [[K.e * U, "Det er arbeidet eU når elektronet går fra den ene plata til den andre. Kraften er F = eE."]] },
        { sp: "Hvor stor akselerasjon får elektronet?", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`a = F/m = ${T(F, 2)} N / ${ME_TXT} = ${ME(a, 2, "m/s²")}`],
          feil: [[F / K.mp_kg, "Det er massen til et proton. Elektronet har masse 9,109 · 10⁻³¹ kg."]] },
        { sp: "Elektronet flyttes nærmere den ene plata. Hva skjer med kraften på det?",
          valg: ["Den er den samme", "Den blir større", "Den blir mindre", "Den skifter retning"],
          forklaring: "Feltet mellom to parallelle plater er homogent: like sterkt overalt mellom platene. Da er kraften F = eE også den samme." },
      ],
    };
  } });

  mal({ id: "hom2", tema: "homogent-felt", tittel: "Elektron akselerert fra ro", nivaa: 1, lag(r, K) {
    const U = r.tall(100, 999, 3, "V"), W = K.e * U, v = Math.sqrt((2 * W) / K.me_kg);
    return {
      tekst: `Et elektron starter i ro ved den negative plata og akselereres mot den positive plata. Spenningen mellom platene er ${U}.`,
      deler: [
        { sp: "Hvor stor kinetisk energi får elektronet?", symbol: "E<sub>k</sub>", svar: W, enhet: "J", sif: 3,
          losning: [`E<sub>k</sub> = W = eU = ${E_TXT} · ${U.t} V = ${ME(W, 3, "J")} (= ${U.t} eV)`],
          feil: [[K.e / U, "Arbeidet er W = qU. Gang ladningen med spenningen."]] },
        { sp: "Hvor stor fart får elektronet?", symbol: "v", svar: v, enhet: "m/s", sif: 3,
          losning: [`½mv² = eU gir v = √(2eU/m) = √(2 · ${T(W, 3)} J / ${ME_TXT}) = ${ME(v, 3, "m/s")}`],
          feil: [[Math.sqrt(W / K.me_kg), "½mv² = eU gir v = √(2eU/m). Husk 2-tallet."], [Math.sqrt((2 * W) / K.mp_kg), "Det er massen til et proton. Elektronet har masse 9,109 · 10⁻³¹ kg."]] },
      ],
    };
  } });

  mal({ id: "hom3", tema: "homogent-felt", tittel: "Elektron som bøyes av mellom plater", nivaa: 3, lag(r, K) {
    const v0 = r.fast(r.tall(1.0, 9.9, 2) * 1e7, 2, "m/s"), L = r.tall(2.0, 9.9, 2, "cm"), d = r.tall(1.0, 5.0, 2, "cm"), U = r.tall(10, 99, 2, "V");
    const a = (K.e * U) / (K.me_kg * (d / 100)), t = L / 100 / v0, y = 0.5 * a * t * t, vy = a * t;
    r.krev(y < d / 100 / 2 && y > 1e-4);
    return {
      tekst: `Et elektron kommer inn midt mellom to parallelle plater med farten ${v0} parallelt med platene. Platene er ${L} lange og står ${d} fra hverandre. Spenningen mellom dem er ${U}. Se bort fra tyngdekraften.`,
      figur: FIG.plater({ bane: true }),
      deler: [
        { sp: "Hvor stor akselerasjon har elektronet mellom platene?", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`E = U/d = ${U.t} V / ${T(d / 100, 2)} m = ${T(U / (d / 100), 2)} V/m`, `a = eE/m = ${E_TXT} · ${T(U / (d / 100), 2)} V/m / ${ME_TXT} = ${ME(a, 2, "m/s²")}`],
          feil: [[(K.e * U) / (K.me_kg * d), "Regn om avstanden til meter."]] },
        { sp: "Hvor lang tid er elektronet mellom platene?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "Parallelt med platene virker det ingen kraft, så farten den veien er konstant.",
          losning: [`t = L/v₀ = ${T(L / 100, 2)} m / ${v0.t} m/s = ${ME(t, 2, "s")}`],
          feil: [[L / v0, "Regn om lengden til meter."]] },
        { sp: "Hvor mye er elektronet bøyd av når det kommer ut mellom platene?", symbol: "y", svar: y, enhet: "m", sif: 2,
          losning: [`y = ½at² = ½ · ${T(a, 2)} m/s² · (${T(t, 2)} s)² = ${ME(y, 2, "m")}`],
          feil: [[a * t * t, "Elektronet starter uten fart på tvers: y = ½at²."], [a * t, "Det er farten på tvers. Avbøyningen er y = ½at²."]] },
        { sp: "Hvor stor fart på tvers av platene har elektronet når det kommer ut?", symbol: "v<sub>y</sub>", svar: vy, enhet: "m/s", sif: 2,
          losning: [`v<sub>y</sub> = at = ${T(a, 2)} m/s² · ${T(t, 2)} s = ${ME(vy, 2, "m/s")}`],
          feil: [[0.5 * a * t, "v<sub>y</sub> = at."]] },
      ],
    };
  } });

  mal({ id: "hom4", tema: "homogent-felt", tittel: "Svevende oljedråpe", nivaa: 2, lag(r, K) {
    const m = r.fast(r.tall(1.0, 4.0, 2) * 1e-15, 2, "kg"), d = r.tall(5.0, 9.9, 2, "mm"), n = r.heltall(1, 6);
    const Ueksakt = (m * K.g * (d / 1000)) / (n * K.e);
    r.krev(Ueksakt >= 100 && Ueksakt < 999);
    const U = r.fast(Number(Ueksakt.toPrecision(3)), 3, "V"), q = (m * K.g * (d / 1000)) / U;
    return {
      tekst: `I et forsøk som Millikans svever en ladd oljedråpe i ro mellom to vannrette plater. Dråpen har masse ${m}. Platene står ${d} fra hverandre, og spenningen mellom dem er ${U}. Den øverste plata er positiv.`,
      deler: [
        { sp: "Hvor stor er ladningen til dråpen (tallverdien)?", symbol: "|q|", svar: q, enhet: "C", sif: 2,
          hint: "Dråpen er i ro, så den elektriske kraften oppover er like stor som tyngden.",
          losning: [`qE = mg med E = U/d gir |q| = mgd/U`, `|q| = ${T(m, 2)} kg · 9,81 m/s² · ${T(d / 1000, 2)} m / ${U.t} V = ${ME(q, 2, "C")}`],
          feil: [[(m * K.g) / U, "Feltstyrken er E = U/d, så |q| = mgd/U."], [(m * K.g * d) / U, "Regn om avstanden til meter."], [m * K.g * U * (d / 1000), "qU/d = mg gir |q| = mgd/U."]] },
        { sp: "Hvor mange elementærladninger har dråpen?", symbol: "n", svar: n, enhet: "ingen enhet", sif: 1,
          losning: [`n = |q|/e = ${T(q, 2)} C / ${E_TXT} = ${T(q / K.e, 2)} ≈ ${n}`],
          feil: [] },
        { sp: "Har dråpen overskudd eller underskudd av elektroner?",
          valg: ["Overskudd, den er negativ", "Underskudd, den er positiv", "Den er nøytral", "Det kan vi ikke vite"],
          forklaring: "Feltet peker nedover, fra den positive plata øverst. Kraften på dråpen peker oppover, mot feltet, så dråpen er negativ." },
      ],
    };
  } });

  // ---------- Magnetisk kraft ----------
  mal({ id: "mk1", tema: "magnetisk-kraft", tittel: "Kraft på en strømførende leder", nivaa: 1, lag(r) {
    const I = r.tall(1.0, 9.9, 2, "A"), L = r.tall(10, 99, 2, "cm"), B = r.tall(10, 99, 2, "mT"), a = r.velg([20, 30, 40, 50, 60, 70, 80]);
    const F = I * (L / 100) * (B / 1000) * sin(a);
    return {
      tekst: `En rett leder med lengde ${L} fører strømmen ${I}. Den ligger i et homogent magnetfelt med flukstetthet ${B}, og lederen danner vinkelen ${a}° med feltet.`,
      deler: [
        { sp: "Hvor stor er den magnetiske kraften på lederen?", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`F = ILB sin α = ${I.t} A · ${T(L / 100, 2)} m · ${T(B / 1000, 2)} T · sin ${a}° = ${ME(F, 2, "N")}`],
          feil: [[I * (L / 100) * (B / 1000) * cos(a), "Det er komponenten av feltet vinkelrett på lederen som gir kraft: F = ILB sin α."], [I * (L / 100) * (B / 1000), "Lederen står ikke vinkelrett på feltet. Ta med sin α."], [I * L * (B / 1000) * sin(a), "Regn om lengden til meter."]] },
        { sp: "Når blir kraften null?",
          valg: ["Når lederen er parallell med feltet", "Når lederen står vinkelrett på feltet", "Når vinkelen er 45°", "Kraften kan aldri bli null"],
          forklaring: "F = ILB sin α er null når α = 0° eller 180°, altså når strømmen går langs feltlinjene." },
      ],
    };
  } });

  mal({ id: "mk2", tema: "magnetisk-kraft", tittel: "Strømvekt", nivaa: 2, lag(r, K) {
    const dm = r.tall(1.0, 9.9, 2, "g"), I = r.tall(1.0, 9.9, 2, "A"), L = r.tall(2.0, 9.9, 2, "cm");
    const B = ((dm / 1000) * K.g) / (I * (L / 100));
    return {
      tekst: `En magnet står på en vekt. En vannrett leder holdes fast i feltet mellom polene, vinkelrett på feltet. Lengden av lederen inne i feltet er ${L}. Når det går en strøm på ${I} i lederen, øker visningen på vekta med ${dm}.`,
      deler: [
        { sp: "Hvor stor er den magnetiske flukstettheten mellom polene?", symbol: "B", svar: B, enhet: "T", sif: 2,
          hint: "Lederen virker på magneten med en kraft like stor som kraften magneten virker på lederen (Newtons tredje lov).",
          losning: [`Kraften på magneten er F = Δm · g = ${T(dm / 1000, 2)} kg · 9,81 m/s² = ${T((dm / 1000) * K.g, 2)} N`, `F = ILB gir B = F/(IL) = ${T((dm / 1000) * K.g, 2)} N / (${I.t} A · ${T(L / 100, 2)} m) = ${ME(B, 2, "T")}`],
          feil: [[(dm * K.g) / (I * (L / 100)), "Regn om massen til kg."], [(dm / 1000) / (I * (L / 100)), "Kraften er tyngden av massen vekta viser: F = Δm · g."], [((dm / 1000) * K.g) / (I * L), "Regn om lengden til meter."]] },
        { sp: "Strømmen snus. Hva skjer med visningen på vekta?",
          valg: ["Den minker med like mye", "Den øker med like mye", "Den blir som uten strøm", "Den øker med dobbelt så mye"],
          forklaring: "Kraften skifter retning når strømmen snus, så den magnetiske kraften drar magneten opp i stedet for ned." },
      ],
    };
  } });

  mal({ id: "mk3", tema: "magnetisk-kraft", tittel: "Proton i et magnetfelt", nivaa: 2, lag(r, K) {
    const v = r.fast(r.tall(1.0, 9.9, 2) * 1e6, 2, "m/s"), B = r.tall(0.10, 0.99, 2, "T");
    const F = K.e * v * B, rr = (K.mp_kg * v) / (K.e * B), Tp = (2 * Math.PI * K.mp_kg) / (K.e * B);
    return {
      tekst: `Et proton kommer inn i et homogent magnetfelt med farten ${v} vinkelrett på feltet. Flukstettheten er ${B}. Protonet har masse 1,6726 · 10⁻²⁷ kg og ladning ${E_TXT}.`,
      figur: FIG.magnetbane(),
      deler: [
        { sp: "Hvor stor er den magnetiske kraften på protonet?", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`F = qvB = ${E_TXT} · ${v.t} m/s · ${B.t} T = ${ME(F, 2, "N")}`],
          feil: [[(K.e * B) / v, "F = qvB."]] },
        { sp: "Hvor stor er radien i sirkelbanen?", symbol: "r", svar: rr, enhet: "m", sif: 2,
          hint: "Den magnetiske kraften er sentripetalkraften: qvB = mv²/r.",
          losning: [`qvB = mv²/r gir r = mv/(qB) = 1,6726 · 10⁻²⁷ kg · ${v.t} m/s / (${E_TXT} · ${B.t} T) = ${ME(rr, 2, "m")}`],
          feil: [[(K.me_kg * v) / (K.e * B), "Det er massen til et elektron. Protonet har masse 1,6726 · 10⁻²⁷ kg."], [(K.mp_kg * v * v) / (K.e * B), "qvB = mv²/r gir r = mv/(qB)."]] },
        { sp: "Hvor lang tid bruker protonet på en hel runde?", symbol: "T", svar: Tp, enhet: "s", sif: 2,
          losning: [`T = 2πr/v = 2πm/(qB) = ${ME(Tp, 2, "s")}`],
          feil: [[Tp / 2, "Det er tiden for en halv runde. En hel runde er 2πr."]] },
        { sp: "Et elektron med samme fart kommer inn i feltet på samme sted. Hvordan går det?",
          valg: ["Den andre veien, i en mye mindre sirkel", "Samme vei, i en mye mindre sirkel", "Den andre veien, i en like stor sirkel", "Rett fram"],
          forklaring: "Elektronet har motsatt ladning, så kraften peker motsatt vei. Det har mye mindre masse, så r = mv/(qB) blir mye mindre." },
      ],
    };
  } });

  mal({ id: "mk4", tema: "magnetisk-kraft", tittel: "Massespektrometer", nivaa: 3, lag(r, K) {
    const [navn, A1, A2] = r.velg([["neon", 20, 22], ["klor", 35, 37], ["karbon", 12, 14], ["magnesium", 24, 26]]);
    const U = r.tall(1.0, 9.9, 2, "kV"), B = r.tall(0.10, 0.99, 2, "T");
    const rad = (A) => Math.sqrt((2 * A * K.u * U * 1000) / K.e) / B, r1 = rad(A1), r2 = rad(A2), dx = 2 * (r2 - r1);
    r.krev(r1 > 0.02 && r2 < 1.0);
    const v1 = Math.sqrt((2 * K.e * U * 1000) / (A1 * K.u));
    return {
      tekst: `Enkelt ladde ioner av ${navn}-${A1} og ${navn}-${A2} akselereres fra ro gjennom spenningen ${U}. Så kommer de inn i et magnetfelt med flukstetthet ${B} vinkelrett på farten, går en halvsirkel og treffer en detektor. Sett massen til et ion lik nukleontallet ganger u = 1,66 · 10⁻²⁷ kg.`,
      deler: [
        { sp: `Hvor stor er radien i banen til ${navn}-${A1}-ionene?`, symbol: "r", svar: r1, enhet: "m", sif: 2,
          hint: "Finn først farten fra qU = ½mv². Bruk så r = mv/(qB).",
          losning: [`m = ${A1} · 1,66 · 10⁻²⁷ kg = ${T(A1 * K.u, 3)} kg`, `qU = ½mv² gir v = √(2qU/m) = ${T(v1, 3)} m/s`, `r = mv/(qB) = ${ME(r1, 2, "m")}`],
          feil: [[Math.sqrt((A1 * K.u * U * 1000) / K.e) / B, "½mv² = qU gir v = √(2qU/m). Husk 2-tallet."], [(A1 * K.u * U * 1000) / (K.e * B), "Finn farten fra qU = ½mv² før du bruker r = mv/(qB)."]] },
        { sp: "Hvor langt fra hverandre treffer de to isotopene detektoren?", symbol: "Δx", svar: dx, enhet: "m", sif: 2,
          hint: "Ionene treffer detektoren etter en halvsirkel, altså en diameter fra der de kom inn.",
          losning: [`r₂ = ${T(r2, 3)} m for ${navn}-${A2}`, `Δx = 2r₂ − 2r₁ = 2 · (${T(r2, 3)} m − ${T(r1, 3)} m) = ${ME(dx, 2, "m")}`],
          feil: [[r2 - r1, "Ionene går en halvsirkel, så de treffer en diameter (2r) fra inngangen."]] },
      ],
    };
  } });

  mal({ id: "mk5", tema: "magnetisk-kraft", tittel: "Fartsfilter", nivaa: 2, lag(r) {
    const E = r.tall(10, 99, 2, "kV/m"), B = r.tall(10, 99, 2, "mT"), v = (E * 1000) / (B / 1000);
    return {
      tekst: `I et fartsfilter står et elektrisk felt og et magnetfelt vinkelrett på hverandre og på farten til partiklene. Den elektriske feltstyrken er ${E}, og flukstettheten er ${B}. Partikler med riktig fart går rett gjennom.`,
      deler: [
        { sp: "Hvor stor fart har partiklene som går rett gjennom?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Den elektriske og den magnetiske kraften må være like store: qE = qvB.",
          losning: [`qE = qvB gir v = E/B = ${T(E * 1000, 2)} V/m / ${T(B / 1000, 2)} T = ${ME(v, 2, "m/s")}`],
          feil: [[E / B, "Regn om til V/m og T."], [(E * 1000 * B) / 1000, "qE = qvB gir v = E/B."], [B / 1000 / (E * 1000), "qE = qvB gir v = E/B."]] },
        { sp: "Hva skjer med en partikkel som har større fart?",
          valg: ["Den bøyes av i retning av den magnetiske kraften", "Den går rett gjennom", "Den bøyes av i retning av den elektriske kraften", "Den bremses opp"],
          forklaring: "Den elektriske kraften qE er den samme, men den magnetiske kraften qvB blir større. Da vinner den magnetiske kraften." },
      ],
    };
  } });

  // ---------- Magnetfelt rundt strømførende ledere ----------
  mal({ id: "fl1", tema: "felt-rundt-leder", tittel: "Magnetfelt rundt en rett leder", nivaa: 1, lag(r, K) {
    const I = r.tall(1.0, 20, 2, "A"), d = r.tall(1.0, 9.9, 2, "cm"), Bt = r.tall(1.0, 9.9, 2, "μT");
    const B = (K.km * I) / (d / 100), d2 = (K.km * I) / (Bt * 1e-6);
    return {
      tekst: `En lang, rett leder fører strømmen ${I}.`,
      deler: [
        { sp: `Hvor stor er flukstettheten ${d} fra lederen?`, symbol: "B", svar: B, enhet: "T", sif: 2,
          losning: [`B = k<sub>m</sub>I/r = ${KM} · ${I.t} A / ${T(d / 100, 2)} m = ${ME(B, 2, "T")}`],
          feil: [[(K.km * I) / d, "Regn om avstanden til meter."], [(K.km * I) / (d / 100) ** 2, "Feltet rundt en rett leder avtar som 1/r, ikke 1/r²."]] },
        { sp: `Hvor langt fra lederen er flukstettheten ${Bt}?`, symbol: "r", svar: d2, enhet: "m", sif: 2,
          losning: [`r = k<sub>m</sub>I/B = ${KM} · ${I.t} A / ${T(Bt * 1e-6, 2)} T = ${ME(d2, 2, "m")}`],
          feil: [[(K.km * I) / Bt, "Regn om μT til T."], [Bt * 1e-6 / (K.km * I), "B = k<sub>m</sub>I/r gir r = k<sub>m</sub>I/B."]] },
        { sp: "Hvordan går feltlinjene rundt lederen?",
          valg: ["I sirkler rundt lederen", "Rett ut fra lederen", "Parallelt med lederen", "Rett inn mot lederen"],
          forklaring: "Feltlinjene er sirkler rundt lederen. Retningen finner du med høyrehåndsregelen: tommelen i strømretningen, fingrene viser feltet." },
      ],
    };
  } });

  mal({ id: "fl2", tema: "felt-rundt-leder", tittel: "To parallelle ledere", nivaa: 2, lag(r, K) {
    const I1 = r.tall(1.0, 20, 2, "A"), I2 = r.tall(1.0, 20, 2, "A"), d = r.tall(2.0, 9.9, 2, "cm"), samme = r.tilf() < 0.5;
    r.krev(Math.abs(I1 - I2) > 0.3 * Math.max(I1, I2));
    const dm = d / 100, Bm = samme ? (K.km * Math.abs(I1 - I2)) / (dm / 2) : (K.km * (I1 + I2)) / (dm / 2), FL = (K.km * I1 * I2) / dm;
    return {
      tekst: `To lange, parallelle ledere står ${d} fra hverandre. Den ene fører strømmen ${I1}, og den andre ${I2}, ${samme ? "i samme retning" : "i motsatt retning"}.`,
      deler: [
        { sp: "Hvor stor er flukstettheten midt mellom lederne?", symbol: "B", svar: Bm, enhet: "T", sif: 2,
          hint: "Bruk høyrehåndsregelen for hver leder. Peker feltene samme vei eller motsatt vei midt mellom?",
          losning: [`Fra hver leder: B = k<sub>m</sub>I/r med r = ${T(dm / 2, 2)} m`, samme ? "Med strøm i samme retning peker feltene motsatt vei midt mellom lederne." : "Med strøm i motsatt retning peker feltene samme vei midt mellom lederne.",
            `B = k<sub>m</sub>(${samme ? `${I1.t} A − ${I2.t} A` : `${I1.t} A + ${I2.t} A`})/${T(dm / 2, 2)} m = ${ME(Bm, 2, "T")}`],
          feil: [samme ? [(K.km * (I1 + I2)) / (dm / 2), "Med strøm i samme retning peker feltene motsatt vei midt mellom lederne. Trekk fra."] : [(K.km * Math.abs(I1 - I2)) / (dm / 2), "Med strøm i motsatt retning peker feltene samme vei midt mellom lederne. Legg sammen."],
            [samme ? (K.km * Math.abs(I1 - I2)) / dm : (K.km * (I1 + I2)) / dm, "Avstanden fra hver leder til midtpunktet er d/2."]] },
        { sp: "Hvor stor kraft virker på hver meter av den ene lederen?", symbol: "F/L", svar: FL, enhet: "N/m", sif: 2,
          hint: "Finn feltet fra den ene lederen der den andre er, og bruk F = ILB.",
          losning: [`Feltet fra leder 1 ved leder 2: B₁ = k<sub>m</sub>I₁/d = ${T((K.km * I1) / dm, 2)} T`, `F/L = I₂B₁ = k<sub>m</sub>I₁I₂/d = ${ME(FL, 2, "N/m")}`],
          feil: [[(K.km * I1 * I2) / (dm / 2), "Avstanden mellom lederne er d, ikke d/2."], [(K.km * I1) / dm, "Det er feltet fra den ene lederen. Kraften per meter er I₂B₁."]] },
        { sp: "Hvordan virker lederne på hverandre?",
          valg: samme ? ["De tiltrekker hverandre", "De frastøter hverandre", "De virker ikke på hverandre", "De vrir hverandre"] : ["De frastøter hverandre", "De tiltrekker hverandre", "De virker ikke på hverandre", "De vrir hverandre"],
          forklaring: `Ledere med strøm i ${samme ? "samme retning tiltrekker" : "motsatt retning frastøter"} hverandre. Det følger av høyrehåndsreglene for feltet og kraften.` },
      ],
    };
  } });

  // ---------- Induksjon ----------
  mal({ id: "in1", tema: "induksjon", tittel: "Magnetisk fluks", nivaa: 1, lag(r) {
    const B = r.tall(10, 99, 2, "mT"), rr = r.tall(2.0, 9.9, 2, "cm"), a = r.velg([20, 30, 40, 50, 60, 70]);
    const A = Math.PI * (rr / 100) ** 2, F = (B / 1000) * A * cos(a);
    return {
      tekst: `En sirkelformet ledningssløyfe med radius ${rr} står i et homogent magnetfelt med flukstetthet ${B}. Normalen til flaten danner vinkelen ${a}° med feltet.`,
      deler: [
        { sp: "Hvor stor er den magnetiske fluksen gjennom sløyfa?", symbol: "Φ", svar: F, enhet: "Wb", sif: 2,
          losning: [`A = πr² = π · (${T(rr / 100, 2)} m)² = ${T(A, 3)} m²`, `Φ = BA cos α = ${T(B / 1000, 2)} T · ${T(A, 3)} m² · cos ${a}° = ${ME(F, 2, "Wb")}`],
          feil: [[(B / 1000) * A * sin(a), "Vinkelen er mellom normalen og feltet, så Φ = BA cos α."], [(B / 1000) * A, "Flaten står ikke vinkelrett på feltet. Ta med cos α."], [(B / 1000) * Math.PI * rr ** 2 * cos(a), "Regn om radien til meter."], [(B / 1000) * 2 * Math.PI * (rr / 100) * cos(a), "Arealet av en sirkel er πr²."]] },
        { sp: "Hvordan må sløyfa stå for at fluksen skal bli størst?",
          valg: ["Med flaten vinkelrett på feltet", "Med flaten parallell med feltet", "Med normalen vinkelrett på feltet", "Det spiller ingen rolle"],
          forklaring: "Fluksen er størst når feltlinjene går rett gjennom flaten, altså når normalen er parallell med feltet (α = 0)." },
      ],
    };
  } });

  mal({ id: "in2", tema: "induksjon", tittel: "Faradays lov", nivaa: 1, lag(r) {
    const N = r.velg([100, 200, 250, 300, 400, 500]), B = r.tall(10, 99, 2, "mT"), rr = r.tall(1.0, 5.0, 2, "cm"), dt = r.tall(10, 99, 2, "ms"), R = r.tall(1.0, 9.9, 2, "Ω");
    const A = Math.PI * (rr / 100) ** 2, dPhi = (B / 1000) * A, eps = (N * dPhi) / (dt / 1000), I = eps / R;
    return {
      tekst: `En spole med ${N} vindinger og radius ${rr} står vinkelrett på et homogent magnetfelt med flukstetthet ${B}. Feltet skrus jevnt av i løpet av ${dt}. Spolen er koblet til en resistans på ${R} (resistansen i spolen er tatt med).`,
      deler: [
        { sp: "Hvor stor er den induserte spenningen i spolen?", symbol: "ε", svar: eps, enhet: "V", sif: 2,
          losning: [`ΔΦ = ΔB · A = ${T(B / 1000, 2)} T · π · (${T(rr / 100, 2)} m)² = ${T(dPhi, 3)} Wb`, `ε = NΔΦ/Δt = ${N} · ${T(dPhi, 3)} Wb / ${T(dt / 1000, 2)} s = ${ME(eps, 2, "V")}`],
          feil: [[dPhi / (dt / 1000), "Spenningen induseres i hver vinding: ε = NΔΦ/Δt."], [(N * dPhi) / dt, "Regn om ms til s."]] },
        { sp: "Hvor stor strøm går i kretsen?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = ε/R = ${T(eps, 2)} V / ${R.t} Ω = ${ME(I, 2, "A")}`],
          feil: [[eps * R, "Ohms lov: I = ε/R."]] },
        { sp: "Den induserte strømmen lager sitt eget magnetfelt inne i spolen. Hvilken retning har det?",
          valg: ["Samme retning som det ytre feltet", "Motsatt retning av det ytre feltet", "Vinkelrett på det ytre feltet", "Strømmen lager ikke noe felt"],
          forklaring: "Lenz' lov: den induserte strømmen motvirker endringen i fluks. Fluksen minker, så strømmen lager et felt i samme retning som det ytre feltet." },
      ],
    };
  } });

  mal({ id: "in3", tema: "induksjon", tittel: "Stav som skyves på skinner", nivaa: 2, lag(r) {
    const v = r.tall(1.0, 9.9, 2, "m/s"), B = r.tall(0.10, 0.99, 2, "T"), L = r.tall(10, 99, 2, "cm"), R = r.tall(1.0, 9.9, 2, "Ω");
    const eps = v * B * (L / 100), I = eps / R, F = I * (L / 100) * B, P = F * v;
    return {
      tekst: `En metallstav med lengde ${L} skyves med konstant fart ${v} langs to skinner. Skinnene er koblet sammen med en resistor på ${R}. Det er et homogent magnetfelt med flukstetthet ${B} vinkelrett på planet. Se bort fra resistansen i staven og skinnene, og fra friksjon.`,
      figur: FIG.skinner(),
      deler: [
        { sp: "Hvor stor er den induserte spenningen?", symbol: "ε", svar: eps, enhet: "V", sif: 2,
          losning: [`ε = vBL = ${v.t} m/s · ${B.t} T · ${T(L / 100, 2)} m = ${ME(eps, 2, "V")}`],
          feil: [[v * B * L, "Regn om lengden til meter."]] },
        { sp: "Hvor stor strøm går i kretsen?", symbol: "I", svar: I, enhet: "A", sif: 2,
          losning: [`I = ε/R = ${T(eps, 2)} V / ${R.t} Ω = ${ME(I, 2, "A")}`],
          feil: [[eps * R, "Ohms lov: I = ε/R."]] },
        { sp: "Hvor stor kraft må til for å holde farten konstant?", symbol: "F", svar: F, enhet: "N", sif: 2,
          hint: "Det virker en magnetisk kraft ILB på staven, og den bremser.",
          losning: [`F = ILB = ${T(I, 2)} A · ${T(L / 100, 2)} m · ${B.t} T = ${ME(F, 2, "N")}`],
          feil: [[I * L * B, "Regn om lengden til meter."]] },
        { sp: "Hvor stor effekt utvikles i resistoren?", symbol: "P", svar: P, enhet: "W", sif: 2,
          losning: [`P = εI = ${T(eps, 2)} V · ${T(I, 2)} A = ${ME(P, 2, "W")}`, "Det er like mye som effekten Fv fra kraften som skyver staven. Arbeidet blir til varme i resistoren."],
          feil: [[eps * eps * R, "P = εI = ε²/R."]] },
      ],
    };
  } });

  mal({ id: "in4", tema: "induksjon", tittel: "Indusert spenning fra Φ(t)", nivaa: 3, lag(r) {
    const a = r.tall(1.0, 9.9, 2), b = r.tall(1.0, 9.9, 2), N = r.velg([50, 100, 200, 250]), t1 = r.tall(1.0, 5.0, 2, "s");
    const eps = N * (2 * a * t1 + b) * 1e-3, snitt = N * (a * t1 + b) * 1e-3;
    return {
      tekst: `Den magnetiske fluksen gjennom hver vinding av en spole med ${N} vindinger er Φ(t) = at² + bt, der a = ${a.t} mWb/s², b = ${b.t} mWb/s og t er tiden i sekunder.`,
      deler: [
        { sp: `Hvor stor er den induserte spenningen ved t = ${t1.t} s?`, symbol: "ε", svar: eps, enhet: "V", sif: 2,
          hint: "Faradays lov: ε = −NΦ′(t). Deriver Φ(t).",
          losning: [`Φ′(t) = 2at + b`, `Φ′(${t1.t} s) = 2 · ${a.t} mWb/s² · ${t1.t} s + ${b.t} mWb/s = ${T(2 * a * t1 + b, 3)} mWb/s`, `|ε| = NΦ′ = ${N} · ${T((2 * a * t1 + b) * 1e-3, 3)} Wb/s = ${ME(eps, 2, "V")}`],
          feil: [[snitt, "Det er gjennomsnittet fra t = 0. Spenningen i et bestemt øyeblikk er ε = −NΦ′(t)."], [(2 * a * t1 + b) * 1e-3, "Spenningen induseres i hver vinding: ε = −NΦ′(t)."], [N * (a * t1 * t1 + b * t1) * 1e-3, "Det er NΦ, ikke den deriverte. ε = −NΦ′(t)."]] },
        { sp: `Hvor stor er den gjennomsnittlige induserte spenningen fra t = 0 til t = ${t1.t} s?`, symbol: "ε<sub>gj</sub>", svar: snitt, enhet: "V", sif: 2,
          losning: [`ΔΦ = Φ(${t1.t} s) − Φ(0) = ${T((a * t1 * t1 + b * t1), 3)} mWb`, `ε<sub>gj</sub> = NΔΦ/Δt = ${N} · ${T((a * t1 * t1 + b * t1) * 1e-3, 3)} Wb / ${t1.t} s = ${ME(snitt, 2, "V")}`],
          feil: [[eps, "Det er spenningen ved slutten av tidsrommet. Gjennomsnittet er NΔΦ/Δt."], [N * (a * t1 * t1 + b * t1) * 1e-3, "Del på tiden: ε<sub>gj</sub> = NΔΦ/Δt."]] },
      ],
    };
  } });

  // ---------- Generator og transformator ----------
  mal({ id: "gt1", tema: "generator-transformator", tittel: "Generator", nivaa: 2, lag(r) {
    const N = r.velg([100, 200, 250, 300, 500]), s = r.tall(5.0, 20, 2, "cm"), B = r.tall(0.10, 0.99, 2, "T"), f = r.tall(10, 60, 2, "Hz");
    const A = (s / 100) ** 2, w = 2 * Math.PI * f, em = N * w * B * A, ee = em / Math.SQRT2;
    return {
      tekst: `En generator har en kvadratisk spole med ${N} vindinger og sidekant ${s}. Spolen roterer med frekvensen ${f} i et homogent magnetfelt med flukstetthet ${B}.`,
      deler: [
        { sp: "Hvor stor er toppverdien (amplituden) av den induserte spenningen?", symbol: "ε<sub>m</sub>", svar: em, enhet: "V", sif: 2,
          hint: "ε(t) = NωBA sin ωt, så toppverdien er NωBA.",
          losning: [`ω = 2πf = 2π · ${f.t} Hz = ${T(w, 3)} s⁻¹`, `A = (${T(s / 100, 2)} m)² = ${T(A, 2)} m²`, `ε<sub>m</sub> = NωBA = ${N} · ${T(w, 3)} s⁻¹ · ${B.t} T · ${T(A, 2)} m² = ${ME(em, 2, "V")}`],
          feil: [[N * f * B * A, "Vinkelfarten er ω = 2πf."], [N * w * B * s * s, "Regn om sidekanten til meter."], [w * B * A, "Spenningen induseres i hver vinding: ε<sub>m</sub> = NωBA."]] },
        { sp: "Hvor stor er effektivverdien av spenningen?", symbol: "U<sub>e</sub>", svar: ee, enhet: "V", sif: 2,
          losning: [`U<sub>e</sub> = ε<sub>m</sub>/√2 = ${T(em, 3)} V / √2 = ${ME(ee, 2, "V")}`],
          feil: [[em / 2, "Effektivverdien er toppverdien delt på √2."], [em * Math.SQRT2, "Effektivverdien er mindre enn toppverdien: U<sub>e</sub> = U<sub>m</sub>/√2."]] },
        { sp: "Spolen roterer dobbelt så fort. Hva skjer med toppverdien av spenningen?",
          valg: ["Den blir dobbelt så stor", "Den blir den samme", "Den blir fire ganger så stor", "Den blir halvparten"],
          forklaring: "ε<sub>m</sub> = NωBA er proporsjonal med ω. Fluksen endrer seg dobbelt så raskt. Frekvensen på vekselspenningen dobles også." },
      ],
    };
  } });

  mal({ id: "gt2", tema: "generator-transformator", tittel: "Effektivverdier", nivaa: 1, lag(r) {
    const [U, sted] = r.velg([[230, "i Norge"], [120, "i USA"]]), P = r.tall(1.0, 2.5, 2, "kW");
    const Ie = (P * 1000) / U, Im = Ie * Math.SQRT2, Um = U * Math.SQRT2;
    return {
      tekst: `Nettspenningen ${sted} har effektivverdien ${U} V. En vannkoker gir effekten ${P} når den er koblet til nettet.`,
      deler: [
        { sp: "Hvor stor er toppverdien av nettspenningen?", symbol: "U<sub>m</sub>", svar: Um, enhet: "V", sif: 3,
          losning: [`U<sub>m</sub> = √2 · U<sub>e</sub> = √2 · ${U} V = ${ME(Um, 3, "V")}`],
          feil: [[U / Math.SQRT2, "Toppverdien er større enn effektivverdien: U<sub>m</sub> = √2 · U<sub>e</sub>."], [2 * U, "U<sub>m</sub> = √2 · U<sub>e</sub>."]] },
        { sp: "Hvor stor er effektivverdien av strømmen gjennom vannkokeren?", symbol: "I<sub>e</sub>", svar: Ie, enhet: "A", sif: 2,
          losning: [`P = U<sub>e</sub>I<sub>e</sub> gir I<sub>e</sub> = P/U<sub>e</sub> = ${T(P * 1000, 2)} W / ${U} V = ${ME(Ie, 2, "A")}`],
          feil: [[(P * 1000) / Um, "Effekten regnes med effektivverdiene: P = U<sub>e</sub>I<sub>e</sub>."]] },
        { sp: "Hvor stor er toppverdien av strømmen?", symbol: "I<sub>m</sub>", svar: Im, enhet: "A", sif: 2,
          losning: [`I<sub>m</sub> = √2 · I<sub>e</sub> = ${ME(Im, 2, "A")}`],
          feil: [[Ie / Math.SQRT2, "Toppverdien er større enn effektivverdien: I<sub>m</sub> = √2 · I<sub>e</sub>."]] },
      ],
    };
  } });

  mal({ id: "gt3", tema: "generator-transformator", tittel: "Transformator", nivaa: 1, lag(r) {
    const Np = r.velg([500, 800, 1000, 1200, 1500, 2000]), Ns = r.heltall(20, 99), Is = r.tall(1.0, 9.9, 2, "A"), Up = 230;
    const Us = (Up * Ns) / Np, Ip = (Is * Us) / Up;
    return {
      tekst: `En ideell transformator har ${Np} vindinger på primærsiden og ${Ns} vindinger på sekundærsiden. Primærspolen er koblet til nettspenningen ${Up} V.`,
      deler: [
        { sp: "Hvor stor er spenningen på sekundærsiden?", symbol: "U<sub>s</sub>", svar: Us, enhet: "V", sif: 3,
          losning: [`U<sub>s</sub>/U<sub>p</sub> = N<sub>s</sub>/N<sub>p</sub> gir U<sub>s</sub> = ${Up} V · ${Ns}/${Np} = ${ME(Us, 3, "V")}`],
          feil: [[(Up * Np) / Ns, "Det er færre vindinger på sekundærsiden, så spenningen blir lavere: U<sub>s</sub> = U<sub>p</sub> · N<sub>s</sub>/N<sub>p</sub>."]] },
        { sp: `En lampe på sekundærsiden trekker strømmen ${Is}. Hvor stor er strømmen på primærsiden?`, symbol: "I<sub>p</sub>", svar: Ip, enhet: "A", sif: 2,
          hint: "I en ideell transformator er effekten lik på begge sider: U<sub>p</sub>I<sub>p</sub> = U<sub>s</sub>I<sub>s</sub>.",
          losning: [`I<sub>p</sub> = U<sub>s</sub>I<sub>s</sub>/U<sub>p</sub> = ${T(Us, 3)} V · ${Is.t} A / ${Up} V = ${ME(Ip, 2, "A")}`],
          feil: [[(Is * Up) / Us, "Effekten er lik på begge sider: U<sub>p</sub>I<sub>p</sub> = U<sub>s</sub>I<sub>s</sub>. Høy spenning gir liten strøm."], [Is.v, "Strømmen er ikke lik på begge sider. Bruk U<sub>p</sub>I<sub>p</sub> = U<sub>s</sub>I<sub>s</sub>."]] },
        { sp: "Hvorfor virker ikke en transformator med likespenning?",
          valg: ["Fluksen gjennom sekundærspolen endrer seg ikke", "Likestrøm kan ikke gå gjennom en spole", "Jernkjernen leder ikke likestrøm", "Likespenning er alltid for lav"],
          forklaring: "Det induseres bare spenning når fluksen endrer seg. Likestrøm gir en konstant fluks gjennom sekundærspolen." },
      ],
    };
  } });

  mal({ id: "gt4", tema: "generator-transformator", tittel: "Tap i kraftledninger", nivaa: 2, lag(r) {
    const P = r.tall(1.0, 9.9, 2, "MW"), R = r.tall(1.0, 9.9, 2, "Ω"), U1 = 22, U2 = r.velg([132, 300, 420]);
    const I1 = (P * 1e6) / (U1 * 1e3), I2 = (P * 1e6) / (U2 * 1e3), t1 = R * I1 ** 2, t2 = R * I2 ** 2;
    return {
      tekst: `Et kraftverk sender effekten ${P} gjennom en kraftledning med resistans ${R}.`,
      deler: [
        { sp: `Hvor stort er effekttapet i ledningen når spenningen er ${U1} kV?`, symbol: "P<sub>tap</sub>", svar: t1, enhet: "W", sif: 2,
          losning: [`I = P/U = ${T(P * 1e6, 2)} W / ${T(U1 * 1e3, 2)} V = ${T(I1, 2)} A`, `P<sub>tap</sub> = RI² = ${R.t} Ω · (${T(I1, 2)} A)² = ${ME(t1, 2, "W")}`],
          feil: [[(U1 * 1e3) ** 2 / R, "U²/R bruker spenningsfallet over ledningen, ikke spenningen den sendes med. Finn strømmen I = P/U og bruk RI²."], [R * I1, "Effekttapet er P = RI²."]] },
        { sp: `Hvor stort er effekttapet når spenningen er ${U2} kV?`, symbol: "P<sub>tap</sub>", svar: t2, enhet: "W", sif: 2,
          losning: [`I = P/U = ${T(I2, 3)} A`, `P<sub>tap</sub> = RI² = ${ME(t2, 2, "W")}`, `Tapet blir (${U2}/${U1})² = ${T((U2 / U1) ** 2, 3)} ganger mindre.`],
          feil: [[t1 * (U1 / U2), "Tapet er proporsjonalt med I², så det minker med kvadratet av spenningen."]] },
      ],
    };
  } });
})();
