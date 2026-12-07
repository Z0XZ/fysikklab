// Oppgavemaler i Fysikk 1: arbeid, mekanisk energi, effekt og virkningsgrad. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const FIG = OPPG_FIGUR;
  const rad = (v) => (v * Math.PI) / 180;
  const sin = (v) => Math.sin(rad(v)), cos = (v) => Math.cos(rad(v));
  const RADIANER = "Sjekk at kalkulatoren regner i grader, ikke radianer.";

  // ---------- Arbeid ----------
  mal({ id: "ar1", tema: "arbeid", tittel: "Arbeid med kraft på skrå", nivaa: 1, lag(r) {
    const F = r.tall(20, 99, 2, "N"), s = r.tall(10, 99, 2, "m"), v = r.heltall(15, 45, "°", 5);
    const W = F * s * cos(v);
    return {
      tekst: `Du trekker en kjelke ${s} bortover vannrett snø. Snora danner vinkelen ${v} med bakken, og kraften fra snora er ${F}.`,
      figur: FIG.trekk({ vinkel: Number(v), etikett: "" }),
      deler: [{ sp: "Hvor stort arbeid gjør snorkraften på kjelken?", symbol: "W", svar: W, enhet: "J", sif: 2,
        hint: "W = Fs cos α, der α er vinkelen mellom kraften og forflytningen.",
        losning: [`W = Fs cos α = ${F} · ${s} · cos ${v} = ${ME(W, 2, "J")}`],
        feil: [[F * s, "Bare komponenten av kraften langs forflytningen gjør arbeid: W = Fs cos α."], [F * s * sin(v), "Komponenten langs bakken er F cos α. Du har brukt sin."], [F * s * Math.cos(v), RADIANER]] }],
    };
  } });

  mal({ id: "ar2", tema: "arbeid", tittel: "Arbeidet fra friksjonen", nivaa: 2, lag(r, K) {
    const m = r.tall(10, 60, 2, "kg"), mu = r.tall(0.20, 0.60, 2), s = r.tall(2.0, 15, 2, "m");
    const W = -mu * m * K.g * s;
    return {
      tekst: `En kasse med masse ${m} skyves ${s} bortover et vannrett gulv. Friksjonstallet er ${mu}.`,
      deler: [{ sp: "Hvor stort arbeid gjør friksjonskraften på kassen?", symbol: "W<sub>R</sub>", svar: W, enhet: "J", sif: 2,
        hint: "Friksjonskraften peker motsatt vei av bevegelsen. Hva betyr det for fortegnet?",
        losning: [`R = μmg = ${mu} · ${m} · 9,81 m/s² = ${T(mu * m * K.g, 3)} N`, `Friksjonen peker motsatt vei av forflytningen (α = 180°): W<sub>R</sub> = −Rs`, `W<sub>R</sub> = −${T(mu * m * K.g, 3)} N · ${s} = ${ME(W, 2, "J")}`],
        feil: [[-W, "Friksjonskraften peker motsatt vei av bevegelsen, så arbeidet den gjør er negativt."], [-mu * m * s, "R = μmg. Husk g."]] }],
    };
  } });

  mal({ id: "ar3", tema: "arbeid", tittel: "Tyngdens arbeid på skråplan", nivaa: 2, lag(r, K) {
    const m = r.tall(1.0, 10, 2, "kg"), s = r.tall(1.0, 8.0, 2, "m"), v = r.heltall(15, 45, "°");
    const W = m * K.g * s * sin(v);
    return {
      tekst: `En kloss med masse ${m} glir ${s} ned et skråplan med helningsvinkelen ${v}.`,
      figur: FIG.skraaplan({ vinkel: Number(v) }),
      deler: [{ sp: "Hvor stort arbeid gjør tyngdekraften på klossen?", symbol: "W<sub>G</sub>", svar: W, enhet: "J", sif: 2,
        hint: "Bruk komponenten av tyngden langs planet, eller høydeforskjellen h = s sin α.",
        losning: [`Komponenten av tyngden langs planet er mg sin α, og den peker samme vei som forflytningen.`, `W<sub>G</sub> = mg sin α · s = ${m} · 9,81 m/s² · sin ${v} · ${s} = ${ME(W, 2, "J")}`, `(Det er det samme som mgh med h = s sin α.)`],
        feil: [[m * K.g * s, "Bare komponenten av tyngden langs planet gjør arbeid."], [m * K.g * s * cos(v), "Komponenten langs planet er mg sin α. Du har brukt cos."], [m * K.g * s * Math.sin(v), RADIANER]] }],
    };
  } });

  mal({ id: "ar4", tema: "arbeid", tittel: "Arbeid og kinetisk energi", nivaa: 2, lag(r) {
    const m = r.tall(1.0, 20, 2, "kg"), F = r.tall(5.0, 50, 2, "N"), s = r.tall(1.0, 10, 2, "m");
    const W = F * s, v = Math.sqrt((2 * W) / m);
    return {
      tekst: `En vogn med masse ${m} står i ro på et vannrett underlag. En konstant kraftsum på ${F} virker på vognen i bevegelsesretningen mens den ruller ${s}.`,
      deler: [
        { sp: "Hvor stort arbeid gjør kraftsummen?", symbol: "W", svar: W, enhet: "J", sif: 2,
          losning: [`W = Fs = ${F} · ${s} = ${ME(W, 2, "J")}`] },
        { sp: "Finn farten til vognen etterpå.", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Arbeidet fra kraftsummen er lik endringen i kinetisk energi.",
          losning: [`W<sub>ΣF</sub> = ΔE<sub>k</sub> = ½mv² − 0`, `v = √(2W/m) = √(2 · ${T(W, 3)} J / ${m}) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt(W / m), "Husk ½ i E<sub>k</sub> = ½mv²."], [(2 * W) / m, "Husk kvadratroten."]] },
      ],
    };
  } });

  mal({ id: "ar5", tema: "arbeid", tittel: "Arbeid ved løft", nivaa: 1, lag(r, K) {
    const m = r.tall(5.0, 30, 2, "kg"), h = r.tall(0.50, 2.5, 2, "m");
    const W = m * K.g * h;
    return {
      tekst: `Du løfter en sekk med masse ${m} rett opp ${h} med konstant fart.`,
      deler: [
        { sp: "Hvor stort arbeid gjør du på sekken?", symbol: "W", svar: W, enhet: "J", sif: 2,
          hint: "Med konstant fart er kraften fra deg like stor som tyngden.",
          losning: [`Konstant fart: F = mg = ${T(m * K.g, 3)} N, rettet samme vei som forflytningen.`, `W = Fs = ${T(m * K.g, 3)} N · ${h.t} m = ${ME(W, 2, "J")}`],
          feil: [[m * h, "Kraften er mg. Husk g."]] },
        { sp: "Hvor stort arbeid gjør tyngdekraften på sekken?", symbol: "W<sub>G</sub>", svar: -W, enhet: "J", sif: 2,
          losning: [`Tyngden peker nedover, motsatt vei av forflytningen: W<sub>G</sub> = −mgh = ${ME(-W, 2, "J")}`],
          feil: [[W, "Tyngden peker motsatt vei av forflytningen, så arbeidet er negativt."]] },
      ],
    };
  } });

  mal({ id: "ar6", tema: "arbeid", tittel: "Bremsearbeid", nivaa: 2, lag(r) {
    const m = r.heltall(900, 1900, "kg", 10), vk = r.tall(40, 99, 2, "km/h"), s = r.tall(20, 80, 2, "m");
    const v = vk / 3.6, Ek = 0.5 * m * v * v, F = Ek / s;
    return {
      tekst: `En bil med masse ${m} kjører i ${vk} og bremser til stillstand på en strekning på ${s}.`,
      deler: [
        { sp: "Hvor stort arbeid gjør bremsekraften på bilen?", symbol: "W", svar: -Ek, enhet: "J", sif: 2,
          hint: "Arbeidet fra kraftsummen er lik endringen i kinetisk energi.",
          losning: [`v₀ = ${T(v, 3)} m/s. E<sub>k0</sub> = ½mv₀² = ½ · ${m} · ${T(v, 3)}² = ${T(Ek, 3)} J`, `W = ΔE<sub>k</sub> = 0 − ${T(Ek, 3)} J = ${ME(-Ek, 2, "J")}`],
          feil: [[Ek, "Bremsekraften peker motsatt vei av bevegelsen, så arbeidet er negativt."], [-0.5 * m * vk * vk, "Regn om farten fra km/h til m/s."], [-m * v * v, "Husk ½ i E<sub>k</sub> = ½mv²."]] },
        { sp: "Hvor stor er bremsekraften (i gjennomsnitt)?", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`|W| = Fs gir F = ${T(Ek, 3)} J / ${s.t} m = ${ME(F, 2, "N")}`],
          feil: [[Ek, "Det er arbeidet. Kraften er arbeidet delt på strekningen."]] },
      ],
    };
  } });

  // ---------- Mekanisk energi ----------
  mal({ id: "me1", tema: "mekanisk-energi", tittel: "Berg-og-dal-bane", nivaa: 1, lag(r, K) {
    const h1 = r.tall(10, 60, 2, "m"), h2 = r.tall(2.0, 0.7 * h1, 2, "m");
    const v = Math.sqrt(2 * K.g * (h1 - h2));
    return {
      tekst: `En vogn i en berg-og-dal-bane starter fra ro i høyden h₁ = ${h1} over bakken. Se bort fra friksjon og luftmotstand.`,
      figur: FIG.bakke({ h1: Number(h1), h2: Number(h2) }),
      deler: [{ sp: `Finn farten til vognen når den er i høyden h₂ = ${h2}.`, symbol: "v", svar: v, enhet: "m/s", sif: 2,
        hint: "Den mekaniske energien er bevart: mgh₁ = ½mv² + mgh₂.",
        losning: [`Bevaring av mekanisk energi: mgh₁ = ½mv² + mgh₂. Massen forsvinner.`, `v = √(2g(h₁ − h₂)) = √(2 · 9,81 m/s² · ${T(h1 - h2, 2)} m) = ${ME(v, 2, "m/s")}`],
        feil: [[Math.sqrt(2 * K.g * h1), "Vognen er i høyden h₂, ikke nede på bakken."], [Math.sqrt(K.g * (h1 - h2)), "Husk ½ i E<sub>k</sub> = ½mv²."], [2 * K.g * (h1 - h2), "Husk kvadratroten."]] }],
    };
  } });

  mal({ id: "me2", tema: "mekanisk-energi", tittel: "Kast fra en høyde", nivaa: 2, lag(r, K) {
    const h = r.tall(5.0, 40, 2, "m"), v0 = r.tall(5.0, 20, 2, "m/s");
    const retning = r.velg(["rett opp", "vannrett", "skrått oppover", "skrått nedover"]);
    const v = Math.sqrt(v0 * v0 + 2 * K.g * h);
    return {
      tekst: `En ball kastes ${retning} med farten ${v0} fra toppen av et tak ${h} over bakken. Se bort fra luftmotstand.`,
      deler: [{ sp: "Hvor stor fart har ballen når den treffer bakken?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
        hint: "Bruk energibevaring. Spiller retningen på kastet noen rolle?",
        losning: [`½mv₀² + mgh = ½mv². Massen forsvinner, og retningen spiller ingen rolle.`, `v = √(v₀² + 2gh) = √((${v0})² + 2 · 9,81 m/s² · ${h}) = ${ME(v, 2, "m/s")}`],
        feil: [[Math.sqrt(2 * K.g * h), "Husk startfarten. Ballen har kinetisk energi allerede når den kastes."], [v0 + Math.sqrt(2 * K.g * h), "Det er energiene som legges sammen, ikke fartene."]] }],
    };
  } });

  mal({ id: "me3", tema: "mekanisk-energi", tittel: "Energitap i en akebakke", nivaa: 2, lag(r, K) {
    const m = r.tall(20, 90, 2, "kg"), h = r.tall(5.0, 30, 2, "m"), vmaks = Math.sqrt(2 * K.g * h);
    const v = r.tall(0.4 * vmaks, 0.85 * vmaks, 2, "m/s");
    const Ep = m * K.g * h, Ek = 0.5 * m * v * v, tap = Ep - Ek, andel = (100 * tap) / Ep;
    return {
      tekst: `Et barn og en akebrett har til sammen massen ${m}. De starter fra ro på toppen av en bakke som er ${h} høy, og har farten ${v} nederst.`,
      deler: [
        { sp: "Hvor mye mekanisk energi går tapt på vei ned?", symbol: "ΔE", svar: tap, enhet: "J", sif: 2,
          hint: "Sammenlign den mekaniske energien på toppen og nederst.",
          losning: [`Øverst: E = mgh = ${m} · 9,81 m/s² · ${h} = ${T(Ep, 3)} J`, `Nederst: E = ½mv² = ½ · ${m} · (${v})² = ${T(Ek, 3)} J`, `Tapt: ${T(Ep, 3)} J − ${T(Ek, 3)} J = ${ME(tap, 2, "J")}`],
          feil: [[Ek, "Det er den kinetiske energien nederst. Hvor mye energi hadde de på toppen?"], [Ep, "Det er energien på toppen. Trekk fra energien nederst."], [Ep - m * v * v, "Husk ½ i E<sub>k</sub> = ½mv²."]] },
        { sp: "Hvor stor del av den mekaniske energien gikk tapt?", symbol: "andel", svar: andel, enhet: "%", sif: 2,
          losning: [`${T(tap, 3)} J / ${T(Ep, 3)} J = ${T(andel / 100, 2)} = ${ME(andel, 2, "%")}`],
          feil: [[(100 * Ek) / Ep, "Det er andelen som er igjen som kinetisk energi."]] },
      ],
    };
  } });

  mal({ id: "me4", tema: "mekanisk-energi", tittel: "Fjærkanon", nivaa: 3, lag(r, K) {
    const k = r.tall(100, 900, 3, "N/m"), x = r.tall(2.0, 9.0, 2, "cm"), m = r.tall(10, 99, 2, "g");
    const E = 0.5 * k * (x / 100) ** 2, h = E / ((m / 1000) * K.g);
    r.krev(h > 0.2 && h < 30);
    return {
      tekst: `En fjær med fjærstivheten ${k} trykkes sammen ${x}. Fjæra skyter en kule med masse ${m} rett opp. Se bort fra luftmotstand, og regn høyden fra stedet der kula forlater fjæra.`,
      deler: [{ sp: "Hvor høyt kommer kula?", symbol: "h", svar: h, enhet: "m", sif: 2,
        hint: "Fjærenergien ½kx² blir til potensiell energi mgh. Regn om til SI-enheter først.",
        losning: [`x = ${T(x / 100, 2)} m og m = ${T(m / 1000, 2)} kg`, `Fjærenergi: ½kx² = ½ · ${k} · (${T(x / 100, 2)} m)² = ${T(E, 3)} J`, `½kx² = mgh gir h = ${T(E, 3)} J / (${T(m / 1000, 2)} kg · 9,81 m/s²) = ${ME(h, 2, "m")}`],
        feil: [[(0.5 * k * x * x) / ((m / 1000) * K.g), "Regn om centimeter til meter før du regner."], [E / (m * K.g), "Regn om gram til kilogram."], [(k * (x / 100) ** 2) / ((m / 1000) * K.g), "Fjærenergien er ½kx². Husk ½."], [(0.5 * k * (x / 100)) / ((m / 1000) * K.g), "Fjærenergien er ½kx². Husk kvadratet."]] }],
    };
  } });

  mal({ id: "me5", tema: "mekanisk-energi", tittel: "Pendel", nivaa: 3, lag(r, K) {
    const L = r.tall(0.50, 3.0, 2, "m"), v = r.heltall(20, 70, "°", 5);
    const h = L * (1 - cos(v)), vb = Math.sqrt(2 * K.g * h);
    return {
      tekst: `En pendel består av et lodd i en snor som er ${L} lang. Loddet trekkes ut til snora danner ${v} med loddlinja, og slippes. Se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor mye høyere enn det laveste punktet er loddet når det slippes?", symbol: "h", svar: h, enhet: "m", sif: 2,
          hint: "Tegn figur. Loddet er L cos θ under festepunktet når det slippes.",
          losning: [`Loddet er L cos θ under festepunktet, og nederst er det L under.`, `h = L − L cos θ = ${L.t} m · (1 − cos ${v}) = ${ME(h, 2, "m")}`],
          feil: [[L * cos(v), "Det er hvor langt under festepunktet loddet er. Høyden over bunnen er L − L cos θ."], [L * sin(v), "Høyden er L(1 − cos θ)."], [L * (1 - Math.cos(v)), RADIANER]] },
        { sp: "Finn farten til loddet i det laveste punktet.", symbol: "v", svar: vb, enhet: "m/s", sif: 2,
          losning: [`mgh = ½mv² gir v = √(2gh) = √(2 · 9,81 · ${T(h, 3)}) = ${ME(vb, 2, "m/s")}`],
          feil: [[Math.sqrt(2 * K.g * L), "Høydeforskjellen er L(1 − cos θ), ikke L."], [Math.sqrt(K.g * h), "Husk ½ i E<sub>k</sub> = ½mv²."]] },
      ],
    };
  } });

  mal({ id: "me6", tema: "mekanisk-energi", tittel: "Sprettball", nivaa: 2, lag(r, K) {
    const h1 = r.tall(1.0, 3.0, 2, "m"), h2 = r.tall(0.4 * h1, 0.85 * h1, 2, "m");
    const v = Math.sqrt(2 * K.g * h1), tap = 100 * (1 - h2 / h1);
    return {
      tekst: `En ball slippes fra ${h1} over gulvet. Etter sprettet når den opp til ${h2}. Se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor stor fart har ballen rett før den treffer gulvet?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`mgh₁ = ½mv² gir v = √(2gh₁) = √(2 · 9,81 · ${h1.t}) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt(K.g * h1), "Husk 2-tallet: v = √(2gh)."], [Math.sqrt(2 * K.g * h2), "Bruk høyden ballen slippes fra."]] },
        { sp: "Hvor stor del av den mekaniske energien går tapt i sprettet?", symbol: "andel", svar: tap, enhet: "%", sif: 2,
          hint: "Den mekaniske energien er mgh i toppunktene. Massen forsvinner.",
          losning: [`Før: mgh₁. Etter: mgh₂. Andel tapt: (h₁ − h₂)/h₁ = (${h1.t} − ${h2.t})/${h1.t} = ${ME(tap, 2, "%")}`],
          feil: [[(100 * h2) / h1, "Det er andelen som er igjen. Hvor mye gikk tapt?"]] },
      ],
    };
  } });

  mal({ id: "me7", tema: "mekanisk-energi", tittel: "Vogn mot fjær", nivaa: 2, lag(r) {
    const m = r.tall(0.50, 3.0, 2, "kg"), v = r.tall(0.50, 3.0, 2, "m/s"), k = r.tall(100, 900, 3, "N/m");
    const x = v * Math.sqrt(m / k);
    return {
      tekst: `En vogn med masse ${m} ruller med farten ${v} rett mot en fjær med fjærstivheten ${k}. Se bort fra friksjon.`,
      deler: [{ sp: "Hvor mye blir fjæra trykt sammen på det meste?", symbol: "x", svar: x, enhet: "m", sif: 2,
        hint: "All den kinetiske energien blir til fjærenergi når vogna stopper.",
        losning: [`½mv² = ½kx² gir x = v√(m/k)`, `x = ${v.t} · √(${m.t}/${k.t}) m = ${ME(x, 2, "m")} = ${T(x * 100, 2)} cm`],
        feil: [[(m * v * v) / k, "Husk kvadratroten: x² = mv²/k."], [(m * v) / k, "Bruk energibevaring: ½mv² = ½kx²."]] }],
    };
  } });

  mal({ id: "me8", tema: "mekanisk-energi", tittel: "Akebrett ned bakke og bortover", nivaa: 3, lag(r) {
    const h = r.tall(3.0, 15, 2, "m"), mu = r.tall(0.050, 0.20, 2), m = r.tall(20, 80, 2, "kg");
    const s = h / mu;
    return {
      tekst: `Et akebrett med barn (til sammen ${m}) starter fra ro og sklir ned en bakke som er ${h} høy. Se bort fra friksjon i bakken. Nederst sklir akebrettet bortover flat snø, der friksjonstallet er ${mu}.`,
      deler: [{ sp: "Hvor langt sklir akebrettet bortover den flate snøen før det stopper?", symbol: "s", svar: s, enhet: "m", sif: 2,
        hint: "All den potensielle energien på toppen går tapt til friksjonsarbeid på den flate delen.",
        losning: [`Energien på toppen, mgh, går til friksjonsarbeid μmg · s på den flate delen.`, `mgh = μmgs gir s = h/μ = ${h.t} / ${mu} = ${ME(s, 2, "m")} (massen forsvinner)`],
        feil: [[h * mu, "mgh = μmgs gir s = h/μ."], [h / (mu * 9.81), "g forsvinner også: mgh = μmgs."]] }],
    };
  } });

  // ---------- Effekt og virkningsgrad ----------
  mal({ id: "ef1", tema: "effekt", tittel: "Effekt ved løft", nivaa: 1, lag(r, K) {
    const m = r.tall(100, 990, 3, "kg"), h = r.tall(5.0, 30, 2, "m"), t = r.tall(5.0, 60, 2, "s");
    const W = m * K.g * h, P = W / t;
    return {
      tekst: `En kran løfter en last med masse ${m} rett opp ${h} med konstant fart. Løftet tar ${t}.`,
      deler: [{ sp: "Hvor stor effekt yter kranen på lasten?", symbol: "P", svar: P, enhet: "W", sif: 2,
        hint: "Effekt er arbeid per tid.",
        losning: [`Arbeidet: W = mgh = ${m} · 9,81 m/s² · ${h} = ${T(W, 3)} J`, `P = W/t = ${T(W, 3)} J / ${t} = ${ME(P, 2, "W")}`],
        feil: [[W, "Det er arbeidet. Effekt er arbeid per tid."], [(m * h) / t, "Kraften som trengs er mg. Husk g."]] }],
    };
  } });

  mal({ id: "ef2", tema: "effekt", tittel: "Virkningsgrad for en motor", nivaa: 2, lag(r, K) {
    const m = r.tall(20, 99, 2, "kg"), h = r.tall(2.0, 15, 2, "m"), t = r.tall(5.0, 30, 2, "s");
    const eta0 = 0.35 + 0.55 * r.tilf();
    const Pk = r.fast(OPPG.rund((m * K.g * h) / (eta0 * t) / 1000, 2), 2, "kW");
    r.krev(Pk >= 0.1 && !Pk.t.includes("·"));
    const nyttig = m * K.g * h, tilfort = Pk * 1000 * t, eta = (100 * nyttig) / tilfort;
    r.krev(eta > 20 && eta < 95);
    return {
      tekst: `En elektrisk motor løfter en kasse med masse ${m} opp ${h} på ${t}. Motoren får tilført effekten ${Pk}.`,
      deler: [{ sp: "Finn virkningsgraden til motoren.", symbol: "η", svar: eta, enhet: "%", sif: 2,
        hint: "Virkningsgrad = nyttig energi / tilført energi.",
        losning: [`Nyttig energi: mgh = ${m} · 9,81 m/s² · ${h} = ${T(nyttig, 3)} J`, `Tilført energi: Pt = ${T(Pk * 1000, 2)} W · ${t} = ${T(tilfort, 3)} J`, `η = ${T(nyttig, 3)} J / ${T(tilfort, 3)} J = ${T(eta / 100, 2)} = ${ME(eta, 2, "%")}`],
        feil: [[(100 * tilfort) / nyttig, "Du har byttet om. Virkningsgraden er nyttig energi delt på tilført energi, og den er mindre enn 1."], [(100 * nyttig) / (Pk * 1000), "Tilført energi er effekt ganger tid."]] }],
    };
  } });

  mal({ id: "ef3", tema: "effekt", tittel: "Effekt ved konstant fart", nivaa: 2, lag(r) {
    const vk = r.tall(50, 99, 2, "km/h"), F = r.tall(300, 990, 3, "N");
    const P = F * (vk / 3.6);
    return {
      tekst: `En bil kjører med konstant fart ${vk} på en vannrett vei. Den samlede motstanden fra luft og rulling er ${F}.`,
      deler: [{ sp: "Hvor stor effekt må motoren levere til hjulene?", symbol: "P", svar: P, enhet: "W", sif: 2,
        hint: "Konstant fart: drivkraften er like stor som motstanden. P = Fv.",
        losning: [`Konstant fart: drivkraften er F = ${F}.`, `v = ${vk.t}/3,6 m/s = ${T(vk / 3.6, 3)} m/s`, `P = Fv = ${F.t} N · ${T(vk / 3.6, 3)} m/s = ${ME(P, 2, "W")}`],
        feil: [[F * vk, "Regn om farten fra km/h til m/s."]] }],
    };
  } });
  mal({ id: "ef4", tema: "effekt", tittel: "Energi i kilowattimer", nivaa: 1, lag(r) {
    const P = r.heltall(500, 2000, "W", 100), t = r.tall(2.0, 9.0, 2, "h");
    const W = P * t;
    return {
      tekst: `En varmeovn med effekten ${P} står på i ${t}.`,
      deler: [{ sp: "Hvor mye energi bruker ovnen?", symbol: "W", svar: W, enhet: "Wh", sif: 2,
        hint: "W = Pt. Med effekten i kW og tiden i timer får du energien i kWh.",
        losning: [`W = Pt = ${T(P / 1000, 2)} kW · ${t.t} h = ${ME(W, 2, "Wh")} = ${T(W * 3600, 2)} J`],
        feil: [[P / t, "Energi er effekt ganger tid, W = Pt."]] }],
    };
  } });

  mal({ id: "ef5", tema: "effekt", tittel: "Heismotor", nivaa: 2, lag(r, K) {
    const m = r.heltall(400, 990, "kg", 10), v = r.tall(0.50, 2.5, 2, "m/s"), eta = r.heltall(60, 90, "%");
    const P = m * K.g * v, Pinn = P / (eta / 100);
    return {
      tekst: `En heis med masse ${m} (med passasjerer) kjører oppover med konstant fart ${v}. Motoren har virkningsgraden ${eta}.`,
      deler: [
        { sp: "Hvor stor effekt må motoren levere til heisen?", symbol: "P", svar: P, enhet: "W", sif: 2,
          hint: "Konstant fart: kraften er like stor som tyngden. P = Fv.",
          losning: [`F = mg = ${T(m * K.g, 3)} N`, `P = Fv = ${T(m * K.g, 3)} N · ${v.t} m/s = ${ME(P, 2, "W")}`],
          feil: [[m * v, "Kraften er mg. Husk g."]] },
        { sp: "Hvor stor effekt må tilføres motoren?", symbol: "P<sub>inn</sub>", svar: Pinn, enhet: "W", sif: 2,
          losning: [`η = P/P<sub>inn</sub> gir P<sub>inn</sub> = P/η = ${T(P, 3)} W / ${T(eta / 100, 2)} = ${ME(Pinn, 2, "W")}`],
          feil: [[P * (eta / 100), "Tilført effekt er større enn nyttig effekt: P<sub>inn</sub> = P/η."]] },
      ],
    };
  } });

  mal({ id: "ef6", tema: "effekt", tittel: "Toppfart med luftmotstand", nivaa: 3, lag(r) {
    const P = r.tall(30, 90, 2, "kW"), k = r.tall(0.30, 0.60, 2, "kg/m");
    const v = Math.cbrt((P * 1000) / k);
    return {
      tekst: `En bil kan levere effekten ${P} til hjulene. Ved høy fart er luftmotstanden L = kv², med k = ${k}. Se bort fra andre krefter som bremser bilen.`,
      deler: [{ sp: "Finn toppfarten til bilen.", symbol: "v", svar: v, enhet: "m/s", sif: 2,
        hint: "Ved toppfarten er drivkraften like stor som luftmotstanden, og P = Fv.",
        losning: [`Ved toppfarten: F = L = kv², og P = Fv = kv³`, `v = ∛(P/k) = ∛(${T(P * 1000, 2)} W / ${k.t}) = ${ME(v, 2, "m/s")} (${T(v * 3.6, 2)} km/h)`],
        feil: [[Math.sqrt((P * 1000) / k), "P = Fv = kv³. Det er tredjeroten."], [Math.cbrt(P / k), "Regn om kW til W."]] }],
    };
  } });
})();
