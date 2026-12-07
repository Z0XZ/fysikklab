// Oppgavemaler i Fysikk 1: krefter (Newtons lover, friksjon og skråplan). Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const FIG = OPPG_FIGUR;
  const rad = (v) => (v * Math.PI) / 180;
  const sin = (v) => Math.sin(rad(v)), cos = (v) => Math.cos(rad(v)), tan = (v) => Math.tan(rad(v));
  const RADIANER = "Sjekk at kalkulatoren regner i grader, ikke radianer.";

  // ---------- Newtons lover ----------
  mal({ id: "nl1", tema: "newtons-lover", tittel: "Kraftsum og akselerasjon", nivaa: 1, lag(r) {
    const m = r.heltall(850, 1950, "kg", 10), Fk = r.tall(2.0, 6.0, 2, "kN"), R = r.tall(300, 990, 3, "N");
    const F = Fk * 1000, a = (F - R) / m;
    return {
      tekst: `En bil med masse ${m} kjører på en rett, vannrett vei. Drivkraften fra veien på bilen er ${Fk}, og den samlede motstanden fra luft og rulling er ${R}.`,
      deler: [{ sp: "Finn akselerasjonen til bilen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
        hint: "Newtons 2. lov: ΣF = ma. Motstanden virker mot bevegelsen.",
        losning: [`ΣF = F − R = ${T(F, 2)} N − ${R.t} N = ${T(F - R, 3)} N`, `a = ΣF/m = ${T(F - R, 3)} N / ${m} = ${ME(a, 2, "m/s²")}`],
        feil: [[F / m, "Husk motstanden. Det er kraftsummen som gir akselerasjonen."], [(F + R) / m, "Motstanden virker mot bevegelsen, så den skal trekkes fra."], [(Fk - R) / m, "Regn om kN til N."]] }],
    };
  } });

  mal({ id: "nl2", tema: "newtons-lover", tittel: "Snordraget i en heis", nivaa: 2, lag(r, K) {
    const m = r.heltall(400, 990, "kg", 10), a = r.tall(0.50, 2.5, 2, "m/s²");
    const [situasjon, opp] = r.velg([["kjører oppover og får større fart", true], ["kjører oppover og bremser", false],
      ["kjører nedover og får større fart", false], ["kjører nedover og bremser", true]]);
    const S = m * (opp ? K.g + a : K.g - a);
    return {
      tekst: `En heis med masse ${m} henger i en kabel. Heisen ${situasjon}. Akselerasjonen har tallverdien ${a}.`,
      deler: [
        { sp: "Hvilken retning har akselerasjonen?", valg: opp ? ["Oppover", "Nedover", "Den har ingen retning"] : ["Nedover", "Oppover", "Den har ingen retning"],
          forklaring: "Akselerasjonen peker samme vei som farten når farten øker, og motsatt vei når heisen bremser." },
        { sp: "Finn snordraget i kabelen.", symbol: "S", svar: S, enhet: "N", sif: 2,
          hint: "Velg positiv retning samme vei som akselerasjonen, og bruk ΣF = ma.",
          losning: [`Kreftene på heisen: snordraget S oppover og tyngden G = mg nedover.`,
            opp ? `Akselerasjonen er oppover: S − mg = ma, så S = m(g + a)` : `Akselerasjonen er nedover: mg − S = ma, så S = m(g − a)`,
            `S = ${m} · (9,81 ${opp ? "+" : "−"} ${a.t}) m/s² = ${ME(S, 2, "N")}`],
          feil: [[m * (opp ? K.g - a : K.g + a), opp ? "Akselerasjonen er oppover, så snordraget må være større enn tyngden." : "Akselerasjonen er nedover, så snordraget må være mindre enn tyngden."],
            [m * K.g, "Snordraget er bare lik tyngden når akselerasjonen er null."], [m * a, "Husk tyngden. Både snordraget og tyngden virker på heisen."]] },
      ],
    };
  } });

  mal({ id: "nl3", tema: "newtons-lover", tittel: "Kloss og lodd over en trinse", nivaa: 3, lag(r, K) {
    const m1 = r.tall(0.50, 3.0, 2, "kg"), m2 = r.tall(0.10, 1.5, 2, "kg");
    const a = (m2 * K.g) / (m1 + m2), S = m1 * a;
    return {
      tekst: `En kloss med masse m₁ = ${m1} ligger på et vannrett bord. En snor går fra klossen over en trinse til et lodd med masse m₂ = ${m2}, som henger fritt. Se bort fra friksjon og massen til snora og trinsa.`,
      figur: FIG.trinse(),
      deler: [
        { sp: "Finn akselerasjonen til klossene.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Se på de to klossene som ett system. Bare tyngden til loddet driver systemet.",
          losning: [`Systemet: kraften som driver er tyngden til loddet, m₂g. Den akselererer begge massene.`, `a = m₂g/(m₁ + m₂) = ${m2.t} kg · 9,81 m/s² / (${m1.t} + ${m2.t}) kg = ${ME(a, 2, "m/s²")}`],
          feil: [[K.g, "Begge klossene skal akselereres, ikke bare loddet."], [(m2 * K.g) / m1, "Kraften akselererer begge massene: del på m₁ + m₂."]] },
        { sp: "Finn snordraget.", symbol: "S", svar: S, enhet: "N", sif: 2,
          losning: [`Klossen på bordet: S = m₁a = ${m1.t} kg · ${T(a, 3)} m/s² = ${ME(S, 2, "N")}`],
          feil: [[m2 * K.g, "Snordraget er mindre enn tyngden til loddet når loddet akselererer nedover."]] },
      ],
    };
  } });

  // ---------- Friksjon ----------
  mal({ id: "fr1", tema: "friksjon", tittel: "Friksjonstall fra konstant fart", nivaa: 1, lag(r, K) {
    const m = r.tall(5.0, 40, 2, "kg"), mu0 = r.tall(0.15, 0.60, 2);
    const F = r.fast(OPPG.rund(mu0 * m * K.g, 3), 3, "N"), mu = F / (m * K.g);
    r.krev(F >= 10);
    return {
      tekst: `En kasse med masse ${m} dras bortover et vannrett gulv med konstant fart. Snora er vannrett, og kraften fra snora er ${F}.`,
      figur: FIG.trekk({ vinkel: 0 }),
      deler: [{ sp: "Finn friksjonstallet mellom kassen og gulvet.", symbol: "μ", svar: mu, enhet: "ingen enhet", sif: 2,
        hint: "Konstant fart betyr at kraftsummen er null. Friksjonen er R = μN.",
        losning: [`Konstant fart: ΣF = 0, så friksjonskraften er R = F = ${F}.`, `Normalkraften: N = mg = ${m} · 9,81 m/s² = ${T(m * K.g, 3)} N`, `μ = R/N = ${F} / ${T(m * K.g, 3)} N = ${T(mu, 2)}`],
        feil: [[F / m, "Friksjonen er R = μN = μmg. Husk g."], [(m * K.g) / F, "Friksjonstallet er R/N, ikke N/R."]] }],
    };
  } });

  mal({ id: "fr2", tema: "friksjon", tittel: "Akselerasjon med friksjon", nivaa: 2, lag(r, K) {
    const m = r.tall(2.0, 20, 2, "kg"), mu = r.tall(0.10, 0.50, 2), R = mu * m * K.g;
    const F = r.tall(Math.max(1.3 * R, 10), Math.max(3 * R, 20), 3, "N");
    const a = (F - R) / m;
    return {
      tekst: `En kloss med masse ${m} ligger på et vannrett bord. Friksjonstallet mellom klossen og bordet er ${mu}. Vi drar i klossen med en vannrett kraft på ${F}.`,
      figur: FIG.trekk({ vinkel: 0 }),
      deler: [
        { sp: "Finn friksjonskraften på klossen.", symbol: "R", svar: R, enhet: "N", sif: 2,
          losning: [`N = mg = ${m} · 9,81 m/s² = ${T(m * K.g, 3)} N`, `R = μN = ${mu} · ${T(m * K.g, 3)} N = ${ME(R, 2, "N")}`],
          feil: [[mu * m, "R = μN, og N = mg. Husk g."]] },
        { sp: "Finn akselerasjonen til klossen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`ΣF = F − R = ${F.t} N − ${T(R, 3)} N = ${T(F - R, 3)} N`, `a = ΣF/m = ${ME(a, 2, "m/s²")}`],
          feil: [[F / m, "Husk friksjonen. Det er kraftsummen som gir akselerasjonen."], [(F + R) / m, "Friksjonen virker mot bevegelsen."], [(F - mu * m) / m, "Friksjonen er R = μmg. Husk g."]] },
      ],
    };
  } });

  mal({ id: "fr3", tema: "friksjon", tittel: "Glir til stopp", nivaa: 2, lag(r, K) {
    const [ting, underlag, mu, v0] = r.velg([
      ["En curlingstein", "isen", r.tall(0.010, 0.030, 2), r.tall(1.5, 3.5, 2, "m/s")],
      ["En kasse", "gulvet", r.tall(0.20, 0.50, 2), r.tall(2.0, 6.0, 2, "m/s")],
      ["En hockeypuck", "isen", r.tall(0.040, 0.10, 2), r.tall(5.0, 15, 2, "m/s")]]);
    const a = mu * K.g, s = (v0 * v0) / (2 * a);
    return {
      tekst: `${ting} sklir bortover ${underlag} med startfarten ${v0} og stopper på grunn av friksjonen. Friksjonstallet er ${mu}.`,
      deler: [
        { sp: "Finn tallverdien til akselerasjonen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Friksjonen er den eneste kraften langs bevegelsen. Massen forsvinner fra regningen.",
          losning: [`Friksjonen er kraftsummen: R = μmg = ma`, `a = μg = ${mu} · 9,81 m/s² = ${ME(a, 2, "m/s²")}`],
          feil: [[mu, "Friksjonen er R = μmg, så a = μg. Husk g."]] },
        { sp: "Hvor langt glir den før den stopper?", symbol: "s", svar: s, enhet: "m", sif: 2,
          losning: [`v² − v₀² = 2as med v = 0 og akselerasjonen −μg: s = v₀²/(2μg)`, `s = (${v0})² / (2 · ${T(a, 3)} m/s²) = ${ME(s, 2, "m")}`],
          feil: [[(v0 * v0) / a, "Husk 2-tallet: v² − v₀² = 2as."], [v0 / a, "Det er tiden den bruker. Bruk v² − v₀² = 2as for strekningen."]] },
      ],
    };
  } });

  mal({ id: "fr4", tema: "friksjon", tittel: "Trekk i snor på skrå", nivaa: 3, lag(r, K) {
    const m = r.tall(5.0, 30, 2, "kg"), v = r.heltall(15, 40, "°", 5), mu = r.tall(0.10, 0.40, 2);
    const F = r.tall(0.4 * m * K.g, 0.9 * m * K.g, 3, "N");
    const N = m * K.g - F * sin(v), R = mu * N, a = (F * cos(v) - R) / m;
    r.krev(N > 0 && a > 0.2);
    return {
      tekst: `En kasse med masse ${m} dras bortover et vannrett gulv med en snor. Snora danner vinkelen ${v} med gulvet, og kraften fra snora er ${F}. Friksjonstallet er ${mu}.`,
      figur: FIG.trekk({ vinkel: Number(v) }),
      deler: [
        { sp: "Finn normalkraften fra gulvet på kassen.", symbol: "N", svar: N, enhet: "N", sif: 2,
          hint: "Snora drar også litt oppover. Loddrett er kraftsummen null.",
          losning: [`Dekomponer F: F<sub>x</sub> = F cos α og F<sub>y</sub> = F sin α (oppover).`, `Loddrett: N + F sin α − mg = 0, så N = mg − F sin α`, `N = ${T(m * K.g, 3)} N − ${F.t} N · sin ${v} = ${ME(N, 2, "N")}`],
          feil: [[m * K.g, "Snora drar også litt oppover, så normalkraften blir mindre enn mg."], [m * K.g + F * sin(v), "Den loddrette delen av F peker oppover. Den skal trekkes fra."], [m * K.g - F * cos(v), "Den loddrette komponenten er F sin α, ikke F cos α."]] },
        { sp: "Finn akselerasjonen til kassen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`R = μN = ${mu} · ${T(N, 3)} N = ${T(R, 3)} N`, `Vannrett: ma = F cos α − R`, `a = (${F.t} N · cos ${v} − ${T(R, 3)} N) / ${m} = ${ME(a, 2, "m/s²")}`],
          feil: [[(F * cos(v) - mu * m * K.g) / m, "Normalkraften er ikke mg her. Bruk N fra forrige deloppgave."], [(F - R) / m, "Bare den vannrette komponenten F cos α drar kassen framover."], [(F * sin(v) - R) / m, "Den vannrette komponenten er F cos α."]] },
      ],
    };
  } });

  mal({ id: "fr5", tema: "friksjon", tittel: "Trinse med friksjon", nivaa: 3, lag(r, K) {
    const m1 = r.tall(0.50, 3.0, 2, "kg"), m2 = r.tall(0.20, 1.5, 2, "kg"), mu = r.tall(0.10, 0.40, 2);
    const a = ((m2 - mu * m1) * K.g) / (m1 + m2), S = m2 * (K.g - a);
    r.krev(a > 0.3);
    return {
      tekst: `En kloss med masse m₁ = ${m1} ligger på et vannrett bord. Friksjonstallet mellom klossen og bordet er ${mu}. En snor går fra klossen over en trinse til et lodd med masse m₂ = ${m2}, som henger fritt. Se bort fra massen til snora og trinsa.`,
      figur: FIG.trinse(),
      deler: [
        { sp: "Finn akselerasjonen til klossene.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Systemet drives av tyngden til loddet og bremses av friksjonen på klossen på bordet.",
          losning: [`Friksjonen på klossen: R = μm₁g = ${T(mu * m1 * K.g, 3)} N`, `Systemet: (m₁ + m₂)a = m₂g − μm₁g`, `a = (${T(m2 * K.g, 3)} N − ${T(mu * m1 * K.g, 3)} N) / (${m1.t} + ${m2.t}) kg = ${ME(a, 2, "m/s²")}`],
          feil: [[(m2 * K.g) / (m1 + m2), "Husk friksjonen på klossen på bordet."], [((m2 - mu * m1) * K.g) / m2, "Kraftsummen akselererer begge massene: del på m₁ + m₂."], [((m2 - mu * m2) * K.g) / (m1 + m2), "Friksjonen virker på klossen på bordet: R = μm₁g."]] },
        { sp: "Finn snordraget.", symbol: "S", svar: S, enhet: "N", sif: 2,
          losning: [`Loddet: m₂g − S = m₂a, så S = m₂(g − a)`, `S = ${m2.t} kg · (9,81 − ${T(a, 3)}) m/s² = ${ME(S, 2, "N")}`],
          feil: [[m2 * K.g, "Snordraget er mindre enn tyngden til loddet når loddet akselererer nedover."], [m1 * a, "Husk friksjonen: for klossen på bordet er S − R = m₁a."]] },
      ],
    };
  } });

  // ---------- Kloss på skråplan ----------
  mal({ id: "sk1", tema: "skraaplan", tittel: "Akselerasjon uten friksjon", nivaa: 1, lag(r, K) {
    const m = r.tall(0.50, 5.0, 2, "kg"), v = r.heltall(10, 50, "°");
    const a = K.g * sin(v);
    return {
      tekst: `En kloss med masse ${m} glir ned et skråplan uten friksjon. Skråplanet har helningsvinkelen ${v}.`,
      figur: FIG.skraaplan({ vinkel: Number(v) }),
      deler: [
        { sp: "Finn akselerasjonen til klossen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Dekomponer tyngden langs planet og vinkelrett på planet.",
          losning: [`Langs planet virker bare komponenten av tyngden G<sub>x</sub> = mg sin α.`, `ma = mg sin α, så a = g sin α`, `a = 9,81 m/s² · sin ${v} = ${ME(a, 2, "m/s²")}`],
          feil: [[K.g * cos(v), "Langs planet virker komponenten mg sin α. Du har brukt cos."], [K.g * tan(v), "Bruk komponenten av tyngden langs planet, mg sin α."], [K.g, "Bare komponenten av tyngden langs planet akselererer klossen."], [K.g * Math.sin(v), RADIANER]] },
        { sp: "Hva skjer med akselerasjonen hvis klossen har dobbelt så stor masse?",
          valg: ["Den blir den samme", "Den blir dobbelt så stor", "Den blir halvparten så stor"],
          forklaring: "Både kraften langs planet (mg sin α) og tregheten (m) dobles, så a = g sin α er den samme." },
      ],
    };
  } });

  mal({ id: "sk2", tema: "skraaplan", tittel: "Kloss i ro: normalkraft og friksjon", nivaa: 1, lag(r, K) {
    const m = r.tall(1.0, 20, 2, "kg"), v = r.heltall(10, 35, "°");
    const N = m * K.g * cos(v), R = m * K.g * sin(v);
    return {
      tekst: `En kloss med masse ${m} ligger i ro på et skråplan med helningsvinkelen ${v}.`,
      figur: FIG.skraaplan({ vinkel: Number(v) }),
      deler: [
        { sp: "Finn normalkraften på klossen.", symbol: "N", svar: N, enhet: "N", sif: 2,
          losning: [`Vinkelrett på planet er kraftsummen null: N = mg cos α`, `N = ${m} · 9,81 m/s² · cos ${v} = ${ME(N, 2, "N")}`],
          feil: [[m * K.g, "Normalkraften balanserer bare komponenten av tyngden vinkelrett på planet, mg cos α."], [m * K.g * sin(v), "Vinkelrett på planet er komponenten mg cos α. Du har brukt sin."], [m * K.g * Math.cos(v), RADIANER]] },
        { sp: "Finn friksjonskraften på klossen.", symbol: "R", svar: R, enhet: "N", sif: 2,
          hint: "Klossen ligger i ro, så kraftsummen langs planet er null.",
          losning: [`Langs planet er kraftsummen null: R = mg sin α`, `R = ${m} · 9,81 m/s² · sin ${v} = ${ME(R, 2, "N")}`],
          feil: [[m * K.g * cos(v), "Langs planet er komponenten mg sin α. Du har brukt cos."], [m * K.g, "Friksjonen balanserer bare komponenten av tyngden langs planet."], [m * K.g * Math.sin(v), RADIANER]] },
      ],
    };
  } });

  mal({ id: "sk3", tema: "skraaplan", tittel: "Akselerasjon med friksjon", nivaa: 2, lag(r, K) {
    const m = r.tall(0.50, 5.0, 2, "kg"), v = r.heltall(20, 45, "°"), mu = r.tall(0.10, 0.50, 2);
    r.krev(tan(v) > mu + 0.15);
    const a = K.g * (sin(v) - mu * cos(v));
    return {
      tekst: `En kloss med masse ${m} glir ned et skråplan med helningsvinkelen ${v}. Friksjonstallet mellom klossen og planet er ${mu}.`,
      figur: FIG.skraaplan({ vinkel: Number(v) }),
      deler: [{ sp: "Finn akselerasjonen til klossen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
        hint: "Normalkraften er mg cos α, og friksjonen R = μN virker oppover langs planet.",
        losning: [`Vinkelrett på planet: N = mg cos α, så R = μmg cos α (oppover langs planet).`, `Langs planet: ma = mg sin α − μmg cos α, så a = g(sin α − μ cos α)`, `a = 9,81 m/s² · (sin ${v} − ${mu} · cos ${v}) = ${ME(a, 2, "m/s²")}`],
        feil: [[K.g * (cos(v) - mu * sin(v)), "Du har byttet om sin og cos. Langs planet er tyngdekomponenten mg sin α."], [K.g * sin(v), "Husk friksjonen."], [K.g * (sin(v) + mu * cos(v)), "Friksjonen virker mot bevegelsen, altså oppover planet."], [K.g * (sin(v) - mu), "Friksjonen er R = μN = μmg cos α."], [K.g * (Math.sin(v) - mu * Math.cos(v)), RADIANER]] }],
    };
  } });

  mal({ id: "sk4", tema: "skraaplan", tittel: "Friksjonstall fra konstant fart", nivaa: 2, lag(r) {
    const m = r.tall(0.50, 5.0, 2, "kg"), v = r.heltall(10, 35, "°");
    const mu = tan(v);
    return {
      tekst: `En kloss med masse ${m} glir ned et skråplan med konstant fart. Skråplanet har helningsvinkelen ${v}.`,
      figur: FIG.skraaplan({ vinkel: Number(v) }),
      deler: [{ sp: "Finn friksjonstallet mellom klossen og planet.", symbol: "μ", svar: mu, enhet: "ingen enhet", sif: 2,
        hint: "Konstant fart betyr at kraftsummen er null. Sett opp kreftene langs og vinkelrett på planet.",
        losning: [`Konstant fart: friksjonen balanserer tyngdekomponenten langs planet, R = mg sin α.`, `N = mg cos α`, `μ = R/N = (mg sin α)/(mg cos α) = tan α = tan ${v} = ${T(mu, 2)}`],
        feil: [[sin(v), "μ = R/N, og N er mg cos α, ikke mg."], [cos(v), "μ = R/N = (mg sin α)/(mg cos α)."], [1 / tan(v), "Du har byttet om: μ = R/N = tan α."], [Math.tan(v), RADIANER]] }],
    };
  } });

  mal({ id: "sk5", tema: "skraaplan", tittel: "Trekke opp et skråplan", nivaa: 3, lag(r, K) {
    const m = r.tall(2.0, 30, 2, "kg"), v = r.heltall(15, 40, "°"), mu = r.tall(0.10, 0.40, 2);
    const F = m * K.g * (sin(v) + mu * cos(v));
    return {
      tekst: `En kasse med masse ${m} trekkes opp et skråplan med konstant fart. Kraften F er parallell med planet. Helningsvinkelen er ${v}, og friksjonstallet er ${mu}.`,
      figur: FIG.skraaplan({ vinkel: Number(v), pil: "opp" }),
      deler: [{ sp: "Hvor stor må kraften F være?", symbol: "F", svar: F, enhet: "N", sif: 2,
        hint: "Når kassen går oppover, virker friksjonen nedover langs planet.",
        losning: [`Konstant fart: kraftsummen langs planet er null.`, `F = mg sin α + μmg cos α = mg(sin α + μ cos α)`, `F = ${m} · 9,81 m/s² · (sin ${v} + ${mu} · cos ${v}) = ${ME(F, 2, "N")}`],
        feil: [[m * K.g * sin(v), "Husk friksjonen."], [m * K.g * (sin(v) - mu * cos(v)), "Når kassen går oppover, virker friksjonen nedover langs planet. Den skal legges til."], [m * K.g * (cos(v) + mu * sin(v)), "Du har byttet om sin og cos."], [m * K.g * (Math.sin(v) + mu * Math.cos(v)), RADIANER]] }],
    };
  } });

  mal({ id: "sk6", tema: "skraaplan", tittel: "Fart nederst på skråplanet", nivaa: 3, lag(r, K) {
    const s = r.tall(1.0, 5.0, 2, "m"), v = r.heltall(20, 45, "°"), mu = r.tall(0.10, 0.40, 2);
    r.krev(tan(v) > mu + 0.15);
    const a = K.g * (sin(v) - mu * cos(v)), vs = Math.sqrt(2 * a * s);
    return {
      tekst: `En kloss starter fra ro og glir ${s} ned et skråplan med helningsvinkelen ${v}. Friksjonstallet er ${mu}.`,
      figur: FIG.skraaplan({ vinkel: Number(v) }),
      deler: [
        { sp: "Finn akselerasjonen til klossen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`a = g(sin α − μ cos α) = 9,81 m/s² · (sin ${v} − ${mu} · cos ${v}) = ${ME(a, 2, "m/s²")}`],
          feil: [[K.g * sin(v), "Husk friksjonen."], [K.g * (cos(v) - mu * sin(v)), "Du har byttet om sin og cos."], [K.g * (Math.sin(v) - mu * Math.cos(v)), RADIANER]] },
        { sp: "Finn farten til klossen nederst.", symbol: "v", svar: vs, enhet: "m/s", sif: 2,
          losning: [`v² − v₀² = 2as med v₀ = 0: v = √(2as)`, `v = √(2 · ${T(a, 3)} m/s² · ${s}) = ${ME(vs, 2, "m/s")}`],
          feil: [[Math.sqrt(2 * K.g * sin(v) * s), "Husk friksjonen."], [a * s, "Bruk v² − v₀² = 2as."], [Math.sqrt(a * s), "Husk 2-tallet: v² = 2as."]] },
      ],
    };
  } });
})();
