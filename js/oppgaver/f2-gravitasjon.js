// Oppgavemaler i Fysikk 2: gravitasjon, satellitter, energi i gravitasjonsfelt og generell relativitet. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;

  // Data fra formelsamlingen
  const JORDA = { navn: "Jorda", M: 5.97e24, R: 6.37e6 };
  const KLODER = [
    { navn: "Månen", pa: "på Månen", M: 7.35e22, R: 1.74e6 },
    { navn: "Mars", pa: "på Mars", M: 6.42e23, R: 3.39e6 },
    { navn: "Jupiter", pa: "på «overflaten» av Jupiter (toppen av skylaget)", M: 1.90e27, R: 6.99e7 },
  ];
  const SOLA = { M: 1.99e30, P: 3.83e26 };
  const AU = 1.50e11;
  const DOGN = 86400, AAR = 365.25 * DOGN;
  // Fire Jupiter-måner: baneradius i m og omløpstid i døgn (som i opplegget om Jupiters måner)
  const JUPITERMANER = [["Io", 4.217e8, 1.769], ["Europa", 6.711e8, 3.551], ["Ganymedes", 1.0704e9, 7.155], ["Callisto", 1.8827e9, 16.689]];
  const v3 = (x) => T(x, 3);

  // ---------- Gravitasjonsloven ----------
  mal({ id: "gl1", tema: "gravitasjonsloven", tittel: "Gravitasjonskraft på en satellitt", nivaa: 1, lag(r, K) {
    const m = r.tall(100, 999, 3, "kg"), h = r.heltall(250, 990, "km", 10);
    const R = JORDA.R + h * 1e3, F = (K.G * JORDA.M * m) / R ** 2, g = (K.G * JORDA.M) / R ** 2;
    return {
      tekst: `En satellitt med masse ${m} går i bane ${h} over jordoverflaten. Jorda har masse ${T(JORDA.M, 3)} kg og radius ${T(JORDA.R, 3)} m.`,
      deler: [
        { sp: "Hvor stor er gravitasjonskraften fra Jorda på satellitten?", symbol: "G", svar: F, enhet: "N", sif: 3,
          hint: "Avstanden i gravitasjonsloven er fra sentrum av Jorda, ikke fra overflaten.",
          losning: [`r = R + h = ${T(JORDA.R, 3)} m + ${T(h * 1e3, 3)} m = ${v3(R)} m`, `G = γMm/r² = 6,67 · 10⁻¹¹ N m²/kg² · ${T(JORDA.M, 3)} kg · ${m.t} kg / (${v3(R)} m)² = ${ME(F, 3, "N")}`],
          feil: [[(K.G * JORDA.M * m) / (h * 1e3) ** 2, "Avstanden r er fra sentrum av Jorda: r = R + h."], [m * K.g, "Tyngdeakselerasjonen er mindre enn 9,81 m/s² i den høyden. Bruk gravitasjonsloven."]] },
        { sp: "Hvor stor er gravitasjonsfeltstyrken (tyngdeakselerasjonen) i denne høyden?", symbol: "g", svar: g, enhet: "m/s²", sif: 3,
          losning: [`g = γM/r² = G/m = ${ME(g, 3, "m/s²")}`],
          feil: [[K.g, "Det er verdien ved jordoverflaten. Feltet blir svakere med avstanden."], [(K.G * JORDA.M) / R, "g = γM/r². Du har glemt å kvadrere r."]] },
      ],
    };
  } });

  mal({ id: "gl2", tema: "gravitasjonsloven", tittel: "Tyngdeakselerasjon på andre kloder", nivaa: 1, lag(r, K) {
    const k = r.velg(KLODER), m = r.tall(60, 99, 2, "kg");
    const g = (K.G * k.M) / k.R ** 2, G = m * g;
    return {
      tekst: `${k.navn} har masse ${T(k.M, 3)} kg og radius ${T(k.R, 3)} m. En astronaut med masse ${m} (med drakt) er ${k.pa}.`,
      deler: [
        { sp: `Hvor stor er tyngdeakselerasjonen ${k.pa}?`, symbol: "g", svar: g, enhet: "m/s²", sif: 3,
          losning: [`g = γM/R² = 6,67 · 10⁻¹¹ N m²/kg² · ${T(k.M, 3)} kg / (${T(k.R, 3)} m)² = ${ME(g, 3, "m/s²")}`],
          feil: [[(K.G * k.M) / k.R, "g = γM/R². Du har glemt å kvadrere radien."], [(K.G * k.M) / (2 * k.R) ** 2, "R er radien, ikke diameteren."]] },
        { sp: "Hvor stor er tyngden til astronauten der?", symbol: "G", svar: G, enhet: "N", sif: 2,
          losning: [`G = mg = ${m.t} kg · ${T(g, 3)} m/s² = ${ME(G, 2, "N")}`],
          feil: [[m * K.g, "Det er tyngden på Jorda. Bruk tyngdeakselerasjonen der astronauten er."], [m.v, "Massen er den samme overalt, men tyngden G = mg avhenger av hvor du er."]] },
        { sp: "Hva skjer med massen til astronauten på reisen?",
          valg: ["Den er den samme", "Den blir mindre der tyngdeakselerasjonen er mindre", "Den blir null ute i rommet", "Den blir større der tyngdeakselerasjonen er større"],
          forklaring: "Massen er en egenskap ved astronauten og er den samme overalt. Det er tyngden G = mg som endrer seg." },
      ],
    };
  } });

  mal({ id: "gl3", tema: "gravitasjonsloven", tittel: "Der feltene fra to kloder opphever hverandre", nivaa: 3, lag(r, K) {
    const M = r.fast(r.tall(1.0, 9.9, 2) * 1e24, 2, "kg"), m = r.fast(r.tall(1.0, 9.9, 2) * 1e22, 2, "kg"), d = r.fast(r.tall(1.0, 9.9, 2) * 1e8, 2, "m");
    const q = Math.sqrt(m / M), x = d / (1 + q);
    return {
      tekst: `En planet med masse ${M} har en måne med masse ${m}. Avstanden mellom sentrene er ${d}. Et romskip er på linja mellom planeten og månen.`,
      deler: [
        { sp: "Hvor langt fra sentrum av planeten er gravitasjonsfeltet fra planeten og månen like sterkt (så feltene opphever hverandre)?", symbol: "x", svar: x, enhet: "m", sif: 2,
          hint: "Sett γM/x² = γm/(d − x) og løs for x. Ta kvadratroten på begge sider.",
          losning: [`γM/x² = γm/(d − x)² gir (d − x)/x = √(m/M) = ${T(q, 3)}`, `x = d/(1 + √(m/M)) = ${T(d, 2)} m / ${T(1 + q, 3)} = ${ME(x, 2, "m")}`],
          feil: [[d / 2, "Feltene er ikke like sterke midt mellom, fordi planeten har mye større masse enn månen."], [d - x, "Det er avstanden fra månen. Spørsmålet gjelder avstanden fra planeten."], [d / (1 + m / M), "Du har glemt kvadratroten: (d − x)/x = √(m/M)."]] },
        { sp: "Romskipet er nærmere planeten enn dette punktet. Hvilken vei peker gravitasjonsfeltet der?",
          valg: ["Mot planeten", "Mot månen", "Det er null", "Vinkelrett på linja"],
          forklaring: "Nærmere planeten er feltet fra planeten sterkest, så summen peker mot planeten." },
      ],
    };
  } });

  mal({ id: "gl4", tema: "gravitasjonsloven", tittel: "Masse og massetetthet fra tyngdeakselerasjonen", nivaa: 2, lag(r, K) {
    const g = r.tall(2.0, 15, 2, "m/s²"), R = r.fast(r.tall(2.0, 9.9, 2) * 1e6, 2, "m");
    const M = (g * R ** 2) / K.G, rho = M / ((4 / 3) * Math.PI * R ** 3);
    return {
      tekst: `Tyngdeakselerasjonen ved overflaten av en planet er ${g}. Planeten har radius ${R}.`,
      deler: [
        { sp: "Hvor stor masse har planeten?", symbol: "M", svar: M, enhet: "kg", sif: 2,
          losning: [`g = γM/R² gir M = gR²/γ = ${g.t} m/s² · (${R.t} m)² / 6,67 · 10⁻¹¹ N m²/kg² = ${ME(M, 2, "kg")}`],
          feil: [[(g * R) / K.G, "Du har glemt å kvadrere radien: M = gR²/γ."], [(K.G * R ** 2) / g, "Løs g = γM/R² for M: M = gR²/γ."]] },
        { sp: "Hvor stor er den gjennomsnittlige massetettheten til planeten?", symbol: "ρ", svar: rho, enhet: "kg/m³", sif: 2,
          losning: [`V = 4/3 πR³ = ${T((4 / 3) * Math.PI * R ** 3, 2)} m³`, `ρ = M/V = ${ME(rho, 2, "kg/m³")}`],
          feil: [[M / R ** 3, "Volumet av en kule er V = 4/3 πR³."], [M / (4 * Math.PI * R ** 2), "4πR² er overflaten. Volumet er V = 4/3 πR³."]] },
      ],
    };
  } });

  // ---------- Satellitter og planetbaner ----------
  mal({ id: "sa1", tema: "satellitter", tittel: "Fart og omløpstid for en satellitt", nivaa: 1, lag(r, K) {
    const h = r.heltall(250, 990, "km", 10);
    const R = JORDA.R + h * 1e3, v = Math.sqrt((K.G * JORDA.M) / R), Tp = (2 * Math.PI * R) / v;
    return {
      tekst: `En satellitt går i sirkelbane ${h} over jordoverflaten. Jorda har masse ${T(JORDA.M, 3)} kg og radius ${T(JORDA.R, 3)} m.`,
      deler: [
        { sp: "Hvor stor fart har satellitten?", symbol: "v", svar: v / 1000, enhet: "km/s", sif: 3,
          hint: "Gravitasjonskraften er sentripetalkraften: γMm/r² = mv²/r.",
          losning: [`r = R + h = ${v3(R)} m`, `γMm/r² = mv²/r gir v = √(γM/r) = √(6,67 · 10⁻¹¹ N m²/kg² · ${T(JORDA.M, 3)} kg / ${v3(R)} m) = ${T(v, 3)} m/s = ${ME(v / 1000, 3, "km/s")}`],
          feil: [[Math.sqrt((K.G * JORDA.M) / (h * 1e3)) / 1000, "Baneradien r er fra sentrum av Jorda: r = R + h."], [Math.sqrt((2 * K.G * JORDA.M) / R) / 1000, "Det er unnslipningsfarten. I sirkelbane er v = √(γM/r)."]] },
        { sp: "Hvor lang er omløpstiden?", symbol: "T", svar: Tp / 60, enhet: "min", sif: 3,
          losning: [`T = 2πr/v = 2π · ${v3(R)} m / ${T(v, 3)} m/s = ${T(Tp, 3)} s = ${ME(Tp / 60, 3, "min")}`],
          feil: [[(2 * Math.PI * h * 1e3) / v / 60, "Omkretsen av banen er 2πr med r = R + h."], [(Math.PI * R) / v / 60, "Omkretsen av banen er 2πr."]] },
      ],
    };
  } });

  mal({ id: "sa2", tema: "satellitter", tittel: "Høyden fra omløpstiden", nivaa: 2, lag(r, K) {
    const Th = r.tall(2.0, 20, 2, "h");
    const Ts = Th * 3600, R = Math.cbrt((K.G * JORDA.M * Ts ** 2) / (4 * Math.PI ** 2)), h = R - JORDA.R, v = (2 * Math.PI * R) / Ts;
    return {
      tekst: `En satellitt går i sirkelbane rundt Jorda med omløpstiden ${Th}. Jorda har masse ${T(JORDA.M, 3)} kg og radius ${T(JORDA.R, 3)} m.`,
      deler: [
        { sp: "Hvor høyt over jordoverflaten går satellitten?", symbol: "h", svar: h, enhet: "m", sif: 2,
          hint: "Bruk γMm/r² = mv²/r med v = 2πr/T, eller Keplers tredje lov: T²/r³ = 4π²/(γM).",
          losning: [`T = ${Th.t} h = ${T(Ts, 2)} s`, `T²/r³ = 4π²/(γM) gir r = ∛(γMT²/(4π²)) = ${T(R, 3)} m`, `h = r − R = ${ME(h, 2, "m")}`],
          feil: [[R, "Det er baneradien fra sentrum av Jorda. Trekk fra jordradien."], [Math.cbrt((K.G * JORDA.M * Th ** 2) / (4 * Math.PI ** 2)) - JORDA.R, "Regn om omløpstiden til sekunder."]] },
        { sp: "Hvor stor fart har satellitten?", symbol: "v", svar: v / 1000, enhet: "km/s", sif: 2,
          losning: [`v = 2πr/T = 2π · ${T(R, 3)} m / ${T(Ts, 2)} s = ${ME(v / 1000, 2, "km/s")}`],
          feil: [[(2 * Math.PI * h) / Ts / 1000, "Omkretsen av banen er 2πr med r fra sentrum av Jorda."]] },
        { sp: "En geostasjonær satellitt står hele tiden over det samme stedet på ekvator. Hvilken omløpstid har den?",
          valg: ["Ett døgn", "12 timer", "90 minutter", "Ett år"],
          forklaring: "Satellitten må gå rundt like fort som Jorda roterer, altså én gang per døgn (mer nøyaktig 23 h 56 min)." },
      ],
    };
  } });

  mal({ id: "sa3", tema: "satellitter", tittel: "Massen til en planet fra en månebane", nivaa: 2, lag(r, K) {
    let navn, a, Td, sifA, tekst;
    if (r.tilf() < 0.5) {
      [navn, a, Td] = r.velg(JUPITERMANER); sifA = 3;
      tekst = `Jupiter-månen ${navn} går i en tilnærmet sirkelbane med radius ${T(a, 4)} m rundt Jupiter. Omløpstiden er ${T(Td, 4)} døgn.`;
    } else {
      a = r.tall(1.0, 9.9, 2) * 1e8; Td = r.tall(1.0, 9.9, 2).v; sifA = 2; navn = "månen";
      tekst = `Astronomer har funnet en måne som går rundt en fjern planet. Banen er tilnærmet en sirkel med radius ${T(a, 2)} m, og omløpstiden er ${T(Td, 2)} døgn.`;
    }
    const Ts = Td * DOGN, M = (4 * Math.PI ** 2 * a ** 3) / (K.G * Ts ** 2);
    return {
      tekst,
      deler: [
        { sp: "Hvor stor masse har planeten?", symbol: "M", svar: M, enhet: "kg", sif: sifA,
          hint: "Gravitasjonskraften fra planeten er sentripetalkraften på månen. Massen til månen faller bort.",
          losning: [`T = ${T(Td, sifA + (sifA === 3 ? 1 : 0))} døgn · 86 400 s/døgn = ${T(Ts, sifA)} s`, "γMm/r² = m · 4π²r/T² gir M = 4π²r³/(γT²)", `M = 4π² · (${T(a, sifA + (sifA === 3 ? 1 : 0))} m)³ / (6,67 · 10⁻¹¹ N m²/kg² · (${T(Ts, sifA)} s)²) = ${ME(M, sifA, "kg")}`],
          feil: [[(4 * Math.PI ** 2 * a ** 3) / (K.G * Td ** 2), "Regn om omløpstiden til sekunder."], [a ** 3 / (K.G * Ts ** 2), "Du har glemt 4π²: M = 4π²r³/(γT²)."], [(4 * Math.PI ** 2 * a ** 2) / (K.G * Ts ** 2), "Baneradien skal opphøyes i tredje: M = 4π²r³/(γT²)."]] },
        { sp: "Hva trenger du å vite om månen for å finne massen til planeten på denne måten?",
          valg: ["Bare baneradien og omløpstiden", "Massen til månen i tillegg", "Radien til månen i tillegg", "Tyngdeakselerasjonen på månen i tillegg"],
          forklaring: "Massen til månen står på begge sider av γMm/r² = m · 4π²r/T² og faller bort." },
      ],
    };
  } });

  mal({ id: "sa4", tema: "satellitter", tittel: "Keplers tredje lov for planeter", nivaa: 2, lag(r, K) {
    const k = r.tall(1.5, 9.9, 2), Tp = k ** 1.5, a = k * AU, v = Math.sqrt((K.G * SOLA.M) / a);
    return {
      tekst: `En dvergplanet går i en tilnærmet sirkelbane rundt Sola, ${k.t} ganger så langt fra Sola som Jorda. Jorda bruker ett år på en runde, og avstanden mellom Jorda og Sola er ${T(AU, 3)} m. Sola har masse ${T(SOLA.M, 3)} kg.`,
      deler: [
        { sp: "Hvor lang er omløpstiden til dvergplaneten?", symbol: "T", svar: Tp, enhet: "år", sif: 2,
          hint: "Keplers tredje lov: T²/r³ er den samme for alle planetene.",
          losning: [`T²/r³ er lik for dvergplaneten og Jorda: (T/1 år)² = (r/r<sub>J</sub>)³ = ${k.t}³`, `T = ${k.t}<sup>3/2</sup> år = ${ME(Tp, 2, "år")}`],
          feil: [[k.v, "Omløpstiden er ikke proporsjonal med avstanden. Bruk Keplers tredje lov: T² ∝ r³."], [k ** 2, "Keplers tredje lov sier T² ∝ r³, så T ∝ r<sup>3/2</sup>."], [k ** 3, "T² ∝ r³. Husk å ta kvadratroten."]] },
        { sp: "Hvor stor fart har dvergplaneten i banen?", symbol: "v", svar: v / 1000, enhet: "km/s", sif: 2,
          losning: [`r = ${k.t} · ${T(AU, 3)} m = ${T(a, 2)} m`, `v = √(γM/r) = √(6,67 · 10⁻¹¹ N m²/kg² · ${T(SOLA.M, 3)} kg / ${T(a, 2)} m) = ${ME(v / 1000, 2, "km/s")}`],
          feil: [[Math.sqrt((K.G * SOLA.M) / AU) / 1000, "Det er farten til Jorda. Bruk avstanden til dvergplaneten."], [Math.sqrt((2 * K.G * SOLA.M) / a) / 1000, "Det er unnslipningsfarten. I sirkelbane er v = √(γM/r)."]] },
      ],
    };
  } });

  mal({ id: "sa5", tema: "satellitter", tittel: "Vektløs i romstasjonen", nivaa: 1, lag(r, K) {
    const h = r.heltall(350, 450, "km", 10), m = r.tall(55, 99, 2, "kg");
    const R = JORDA.R + h * 1e3, andel = (JORDA.R / R) ** 2, G = (K.G * JORDA.M * m) / R ** 2;
    return {
      tekst: `Den internasjonale romstasjonen ISS går i bane omtrent ${h} over jordoverflaten. En astronaut om bord har masse ${m}. Jorda har masse ${T(JORDA.M, 3)} kg og radius ${T(JORDA.R, 3)} m.`,
      deler: [
        { sp: "Hvor mange prosent av tyngdeakselerasjonen ved jordoverflaten er gravitasjonsfeltstyrken der ISS er?", symbol: "g/g₀", svar: andel * 100, enhet: "%", sif: 2,
          hint: "g = γM/r². Sammenlign r = R + h med r = R.",
          losning: [`g/g₀ = (R/(R + h))² = (${T(JORDA.R, 3)} m / ${T(R, 3)} m)² = ${T(andel, 3)} = ${ME(andel * 100, 2, "%")}`],
          feil: [[(JORDA.R / R) * 100, "Feltet avtar med kvadratet av avstanden fra sentrum: g ∝ 1/r²."]] },
        { sp: "Hvor stor er gravitasjonskraften på astronauten?", symbol: "G", svar: G, enhet: "N", sif: 2,
          losning: [`G = γMm/r² = ${ME(G, 2, "N")}`],
          feil: [[m * K.g, "Tyngdeakselerasjonen er litt mindre i den høyden. Bruk g = γM/r²."]] },
        { sp: "Hvorfor svever astronautene vektløst inne i ISS?",
          valg: ["De faller fritt sammen med romstasjonen", "Det er ingen gravitasjon så høyt oppe", "Gravitasjonen fra Månen opphever gravitasjonen fra Jorda", "Det er vakuum utenfor romstasjonen"],
          forklaring: "Gravitasjonen er nesten like sterk som på bakken, men astronautene og stasjonen faller fritt rundt Jorda med samme akselerasjon. Ingenting presser mot føttene." },
      ],
    };
  } });

  // ---------- Energi i gravitasjonsfelt ----------
  mal({ id: "ge1", tema: "gravitasjonsenergi", tittel: "Unnslipningsfart", nivaa: 1, lag(r, K) {
    const M = r.fast(r.tall(1.0, 9.9, 2) * 1e24, 2, "kg"), R = r.fast(r.tall(2.0, 9.9, 2) * 1e6, 2, "m");
    const v = Math.sqrt((2 * K.G * M) / R);
    return {
      tekst: `En planet har masse ${M} og radius ${R}. Planeten har ingen atmosfære.`,
      deler: [
        { sp: "Hvor stor er unnslipningsfarten fra overflaten?", symbol: "v", svar: v / 1000, enhet: "km/s", sif: 2,
          hint: "Med unnslipningsfarten er den mekaniske energien akkurat null: ½mv² − γMm/R = 0.",
          losning: [`½mv² − γMm/R = 0 gir v = √(2γM/R) = √(2 · 6,67 · 10⁻¹¹ N m²/kg² · ${M.t} kg / ${R.t} m) = ${T(v, 2)} m/s = ${ME(v / 1000, 2, "km/s")}`],
          feil: [[Math.sqrt((K.G * M) / R) / 1000, "Det er farten i en sirkelbane like over overflaten. For å unnslippe trengs v = √(2γM/R)."], [Math.sqrt((2 * K.G * M) / R ** 2) / 1000, "Den potensielle energien er −γMm/R, med R i første potens."]] },
        { sp: "Avhenger unnslipningsfarten av massen til romsonden?",
          valg: ["Nei", "Ja, en tung sonde trenger større fart", "Ja, en tung sonde trenger mindre fart", "Ja, men bare på planeter med atmosfære"],
          forklaring: "Massen m står i begge leddene i ½mv² = γMm/R og faller bort. En tung sonde trenger mer energi, men samme fart." },
      ],
    };
  } });

  mal({ id: "ge2", tema: "gravitasjonsenergi", tittel: "Rakett skutt loddrett opp", nivaa: 2, lag(r, K) {
    const v0 = r.tall(3.0, 9.0, 2, "km/s");
    const GM = K.G * JORDA.M, rmax = 1 / (1 / JORDA.R - (v0 * 1000) ** 2 / (2 * GM)), h = rmax - JORDA.R;
    return {
      tekst: `En rakett skytes loddrett opp fra jordoverflaten. Når motoren stopper, har den farten ${v0}. Se bort fra luftmotstand, jordrotasjonen og høyden raketten har når motoren stopper. Jorda har masse ${T(JORDA.M, 3)} kg og radius ${T(JORDA.R, 3)} m.`,
      deler: [
        { sp: "Hvor høyt over jordoverflaten kommer raketten?", symbol: "h", svar: h, enhet: "m", sif: 2,
          hint: "Så høyt oppe er ikke g konstant. Bruk bevaring av mekanisk energi med Ep = −γMm/r.",
          losning: [`½mv₀² − γMm/R = −γMm/r`, `1/r = 1/R − v₀²/(2γM) = ${T(1 / rmax, 3)} m⁻¹, så r = ${T(rmax, 3)} m`, `h = r − R = ${ME(h, 2, "m")}`],
          feil: [[(v0 * 1000) ** 2 / (2 * K.g), "mgh gjelder bare når g er konstant. Så høyt oppe må du bruke Ep = −γMm/r."], [rmax, "Det er avstanden fra sentrum av Jorda. Trekk fra jordradien."]] },
      ],
    };
  } });

  mal({ id: "ge3", tema: "gravitasjonsenergi", tittel: "Energi for å sende opp en satellitt", nivaa: 2, lag(r, K) {
    const m = r.tall(100, 999, 3, "kg"), h = r.heltall(400, 990, "km", 10);
    const GM = K.G * JORDA.M, R = JORDA.R + h * 1e3;
    const dEp = GM * m * (1 / JORDA.R - 1 / R), Ek = (GM * m) / (2 * R), E = dEp + Ek;
    return {
      tekst: `En satellitt med masse ${m} skal settes i sirkelbane ${h} over jordoverflaten. Jorda har masse ${T(JORDA.M, 3)} kg og radius ${T(JORDA.R, 3)} m. Se bort fra jordrotasjonen og luftmotstand.`,
      deler: [
        { sp: "Hvor mye øker den potensielle energien til satellitten?", symbol: "ΔE<sub>p</sub>", svar: dEp, enhet: "J", sif: 3,
          losning: [`ΔE<sub>p</sub> = −γMm/r − (−γMm/R) = γMm(1/R − 1/r)`, `= 6,67 · 10⁻¹¹ N m²/kg² · ${T(JORDA.M, 3)} kg · ${m.t} kg · (1/${T(JORDA.R, 3)} m − 1/${T(R, 3)} m) = ${ME(dEp, 3, "J")}`],
          feil: [[m * K.g * h * 1e3, "mgh gjelder bare når g er konstant. Bruk Ep = −γMm/r."], [(GM * m) / R, "Det er tallverdien av den potensielle energien i banen. Endringen er γMm(1/R − 1/r)."]] },
        { sp: "Hvor stor kinetisk energi har satellitten i banen?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "J", sif: 3,
          losning: [`v² = γM/r, så E<sub>k</sub> = ½mv² = γMm/(2r) = ${ME(Ek, 3, "J")}`],
          feil: [[(GM * m) / R, "E<sub>k</sub> = ½mv² = γMm/(2r). Husk ½."]] },
        { sp: "Hvor mye energi må tilføres i alt?", symbol: "E", svar: E, enhet: "J", sif: 3,
          losning: [`E = ΔE<sub>p</sub> + E<sub>k</sub> = ${ME(E, 3, "J")}`],
          feil: [[dEp, "Satellitten må også ha fart i banen. Legg til den kinetiske energien."], [Ek, "Satellitten må også løftes opp. Legg til økningen i potensiell energi."]] },
      ],
    };
  } });

  mal({ id: "ge4", tema: "gravitasjonsenergi", tittel: "Fra en lav til en høy bane", nivaa: 3, lag(r, K) {
    const m = r.tall(100, 999, 3, "kg"), r1 = r.fast(r.tall(6.70, 9.99, 3) * 1e6, 3, "m"), r2 = r.fast(r.tall(1.00, 4.50, 3) * 1e7, 3, "m");
    const GM = K.G * JORDA.M, E1 = -(GM * m) / (2 * r1), E2 = -(GM * m) / (2 * r2), dE = E2 - E1;
    return {
      tekst: `En satellitt med masse ${m} går i sirkelbane rundt Jorda med baneradius ${r1}. Den skal flyttes til en sirkelbane med baneradius ${r2}. Jorda har masse ${T(JORDA.M, 3)} kg.`,
      deler: [
        { sp: "Hvor mye energi må tilføres?", symbol: "ΔE", svar: dE, enhet: "J", sif: 3,
          hint: "I en sirkelbane er E = E<sub>k</sub> + E<sub>p</sub> = γMm/(2r) − γMm/r = −γMm/(2r).",
          losning: [`I sirkelbane er E = −γMm/(2r)`, `ΔE = γMm/2 · (1/r₁ − 1/r₂) = ½ · 6,67 · 10⁻¹¹ N m²/kg² · ${T(JORDA.M, 3)} kg · ${m.t} kg · (1/${r1.t} m − 1/${r2.t} m) = ${ME(dE, 3, "J")}`],
          feil: [[2 * dE, "Det er bare endringen i potensiell energi. Den kinetiske energien blir mindre i den høye banen: E = −γMm/(2r)."], [-dE, "Energien øker når satellitten flyttes utover, så svaret er positivt."]] },
        { sp: "Hva skjer med farten når satellitten har kommet i den høye banen?",
          valg: ["Den er blitt mindre", "Den er blitt større", "Den er den samme", "Den er blitt null"],
          forklaring: "I sirkelbane er v = √(γM/r). Større baneradius gir mindre fart, selv om vi tilførte energi." },
      ],
    };
  } });

  // ---------- Generell relativitet ----------
  mal({ id: "gre1", tema: "generell-relativitet", tittel: "Schwarzschild-radius", nivaa: 1, lag(r, K) {
    const k = r.tall(3.0, 99, 2), M = k * SOLA.M, rs = (2 * K.G * M) / K.c ** 2;
    return {
      tekst: `Et sort hull har massen ${k.t} solmasser. Sola har masse ${T(SOLA.M, 3)} kg.`,
      deler: [
        { sp: "Hvor stor er Schwarzschild-radien (radien til hendelseshorisonten)?", symbol: "r<sub>s</sub>", svar: rs, enhet: "m", sif: 2,
          losning: [`M = ${k.t} · ${T(SOLA.M, 3)} kg = ${T(M, 2)} kg`, `r<sub>s</sub> = 2γM/c² = 2 · 6,67 · 10⁻¹¹ N m²/kg² · ${T(M, 2)} kg / (3,00 · 10⁸ m/s)² = ${ME(rs, 2, "m")}`],
          feil: [[(K.G * M) / K.c ** 2, "r<sub>s</sub> = 2γM/c². Du har glemt 2-tallet."], [(2 * K.G * M) / K.c, "Lysfarten skal kvadreres: r<sub>s</sub> = 2γM/c²."], [(2 * K.G * SOLA.M) / K.c ** 2, "Det er Schwarzschild-radien til én solmasse."]] },
        { sp: "Hva skjer med lys som sendes ut innenfor hendelseshorisonten?",
          valg: ["Det kan ikke komme ut", "Det kommer ut, men med mindre fart enn c", "Det kommer ut hvis det sendes rett utover", "Det kommer ut, men med lavere frekvens"],
          forklaring: "Innenfor hendelseshorisonten fører alle baner innover. Ikke engang lys kommer ut. Lys som sendes ut like utenfor, kommer ut med lavere frekvens (gravitasjonell rødforskyvning)." },
      ],
    };
  } });

  mal({ id: "gre2", tema: "generell-relativitet", tittel: "Klokkene i GPS-satellittene", nivaa: 3, lag(r, K) {
    const rb = r.fast(r.tall(1.50, 4.20, 3) * 1e7, 3, "m");
    const GM = K.G * JORDA.M, v2 = GM / rb;
    const tv = (v2 / (2 * K.c ** 2)) * DOGN * 1e6, tg = (GM / K.c ** 2) * (1 / JORDA.R - 1 / rb) * DOGN * 1e6, netto = tg - tv;
    return {
      tekst: `En navigasjonssatellitt går i sirkelbane med baneradius ${rb}. Jorda har masse ${T(JORDA.M, 3)} kg og radius ${T(JORDA.R, 3)} m. Sett fra en klokke på bakken gjør farten at satellittklokka går saktere med brøkdelen v²/(2c²) (spesiell relativitet). Den svakere gravitasjonen gjør at den går fortere med brøkdelen (γM/c²)(1/R − 1/r) (generell relativitet). Se bort fra jordrotasjonen.`,
      deler: [
        { sp: "Hvor mye går satellittklokka for sakte per døgn på grunn av farten?", symbol: "Δt<sub>v</sub>", svar: tv / 1e6, enhet: "s", sif: 2,
          losning: [`v² = γM/r = ${T(v2, 3)} m²/s²`, `v²/(2c²) = ${T(v2 / (2 * K.c ** 2), 3)}`, `Per døgn: ${T(v2 / (2 * K.c ** 2), 3)} · 86 400 s = ${ME(tv / 1e6, 2, "s")}`],
          feil: [[(2 * tv) / 1e6, "Brøkdelen er v²/(2c²). Husk 2-tallet i nevneren."], [v2 / (2 * K.c ** 2), "Det er brøkdelen. Gang med antall sekunder i et døgn."]] },
        { sp: "Hvor mye går satellittklokka for fort per døgn på grunn av gravitasjonen?", symbol: "Δt<sub>g</sub>", svar: tg / 1e6, enhet: "s", sif: 2,
          losning: [`(γM/c²)(1/R − 1/r) = ${T(tg / 1e6 / DOGN, 3)}`, `Per døgn: ${ME(tg / 1e6, 2, "s")}`],
          feil: [[((GM / K.c ** 2) / JORDA.R) * DOGN, "Gravitasjonen er svakere oppe hos satellitten, men ikke null. Bruk 1/R − 1/r."], [((GM / K.c ** 2) / rb) * DOGN, "Det er forskjellen mellom bakken og satellitten som teller: 1/R − 1/r."]] },
        { sp: "Hvor mye går satellittklokka feil i alt per døgn?", symbol: "Δt", svar: netto / 1e6, enhet: "s", sif: 2,
          losning: [`Δt = Δt<sub>g</sub> − Δt<sub>v</sub> = ${T(tg, 3)} μs − ${T(tv, 3)} μs = ${ME(netto / 1e6, 2, "s")} for fort`, "Uten korreksjon ville posisjonen fra GPS blitt feil med flere kilometer per døgn."],
          feil: [[(tg + tv) / 1e6, "Effektene virker hver sin vei: farten gjør at klokka går saktere, og gravitasjonen at den går fortere."]] },
      ],
    };
  } });

  mal({ id: "gre3", tema: "generell-relativitet", tittel: "Klokke på et fjell", nivaa: 2, lag(r, K) {
    const h = r.tall(1.0, 8.8, 2, "km"), aar = r.velg([1, 10, 50]);
    const dt = ((K.g * h * 1000) / K.c ** 2) * AAR * aar;
    return {
      tekst: `Ei atomklokke står på toppen av et fjell, ${h} over ei like atomklokke ved havnivå. Nær jordoverflaten går en klokke som står høyden h høyere, fortere med brøkdelen gh/c².`,
      deler: [
        { sp: `Hvor mye har klokka på fjellet gått foran etter ${aar === 1 ? "ett år" : aar + " år"}?`, symbol: "Δt", svar: dt, enhet: "s", sif: 2,
          losning: [`gh/c² = 9,81 m/s² · ${T(h * 1000, 2)} m / (3,00 · 10⁸ m/s)² = ${T((K.g * h * 1000) / K.c ** 2, 2)}`, `Ett år er 365,25 · 86 400 s = ${T(AAR, 3)} s`, `Δt = ${T((K.g * h * 1000) / K.c ** 2, 2)} · ${aar === 1 ? "" : aar + " · "}${T(AAR, 3)} s = ${ME(dt, 2, "s")}`],
          feil: [[((K.g * h) / K.c ** 2) * AAR * aar, "Regn om høyden til meter."], [((K.g * h * 1000) / K.c) * AAR * aar, "Lysfarten skal kvadreres: gh/c²."]] },
        { sp: "Hvilken klokke går fortest?",
          valg: ["Klokka på fjellet", "Klokka ved havnivå", "De går like fort", "Det avhenger av om klokkene beveger seg"],
          forklaring: "Klokker går saktere dypere nede i et gravitasjonsfelt. Klokka på fjellet er høyere oppe og går fortest. Begge står i ro på jordoverflaten, så fartseffekten er (nesten) lik." },
      ],
    };
  } });
})();
