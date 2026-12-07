// Oppgavemaler i Fysikk 1: termofysikk. Se js/oppgaver/motor.js. Stoffdata som i formelsamlingen på fysikklab.no.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const KELVIN = "Temperaturene må være i kelvin: T = t + 273.";

  // [navn, bestemt form, c]
  const METALL = [["aluminium", "aluminiumet", 900], ["jern", "jernet", 450], ["kobber", "kobberet", 385]];
  const metallValg = (riktig) => [riktig[0], ...METALL.filter((x) => x !== riktig).map((x) => x[0])].map((n) => n[0].toUpperCase() + n.slice(1));

  // ---------- Spesifikk varmekapasitet ----------
  mal({ id: "vk1", tema: "varmekapasitet", tittel: "Energi til oppvarming", nivaa: 1, lag(r) {
    const [stoff, c, beskr] = r.velg([["vann", 4180, "vann"], ["aluminium", 900, "en aluminiumsblokk"], ["jern", 450, "en jernblokk"], ["kobber", 385, "en kobberblokk"]]);
    const m = r.tall(200, 990, 3, "g"), T1 = r.heltall(10, 25, "°C"), T2 = r.heltall(50, 95, "°C");
    const dT = T2 - T1, Q = c * (m / 1000) * dT;
    return {
      tekst: `Du varmer opp ${m} ${beskr} fra ${T1} til ${T2}. Den spesifikke varmekapasiteten til ${stoff} er ${c} J/(kg K).`,
      deler: [{ sp: "Hvor mye energi må tilføres?", symbol: "Q", svar: Q, enhet: "J", sif: 2,
        hint: "Q = cmΔT. Massen må være i kg.",
        losning: [`m = ${T(m / 1000, 3)} kg og ΔT = ${T2.t} °C − ${T1.t} °C = ${dT} K`, `Q = cmΔT = ${c} J/(kg K) · ${T(m / 1000, 3)} kg · ${dT} K = ${ME(Q, 2, "J")}`],
        feil: [[c * (m / 1000) * T2, "Bruk temperaturendringen ΔT = T₂ − T₁."], [c * (m / 1000) * (T2 + 273 - T1), "Temperaturendringen er like stor i kelvin og grader celsius. Ikke legg til 273 her."]] }],
    };
  } });

  mal({ id: "vk2", tema: "varmekapasitet", tittel: "Finn stoffet fra varmekapasiteten", nivaa: 1, lag(r) {
    const met = r.velg(METALL);
    const m = r.tall(200, 990, 3, "g"), dT = r.heltall(15, 60, "K");
    const Qk = r.fast(OPPG.rund((met[2] * (m / 1000) * dT * (0.97 + 0.06 * r.tilf())) / 1000, 2), 2, "kJ");
    r.krev(!Qk.t.includes("·"));
    const c = (Qk * 1000) / ((m / 1000) * dT);
    return {
      tekst: `En metallblokk med masse ${m} får tilført ${Qk} varme. Temperaturen i blokka stiger med ${dT}.`,
      deler: [
        { sp: "Finn den spesifikke varmekapasiteten til metallet.", symbol: "c", svar: c, enhet: "J/(kg K)", sif: 2,
          losning: [`c = Q/(mΔT) = ${T(Qk * 1000, 2)} J / (${T(m / 1000, 3)} kg · ${dT}) = ${ME(c, 2, "J/(kg K)")}`],
          feil: [[(Qk * 1000) / (m / 1000), "Husk temperaturendringen: c = Q/(mΔT)."], [Qk / ((m / 1000) * dT), "Regn om kJ til J."]] },
        { sp: "Hvilket metall er blokka laget av? Bruk tabellen i formelsamlingen.", valg: metallValg(met),
          forklaring: `Aluminium har c = 900 J/(kg K), jern 450 J/(kg K) og kobber 385 J/(kg K). Svaret ligger nærmest ${met[0]}.` },
      ],
    };
  } });

  mal({ id: "vk3", tema: "varmekapasitet", tittel: "Tiden en vannkoker bruker", nivaa: 2, lag(r, K) {
    const P = r.heltall(1500, 2400, "W", 100), V = r.tall(0.50, 1.7, 2, "L"), T1 = r.heltall(10, 20, "°C");
    const m = V * 1, Q = K.c_vann * m * (100 - T1), t = Q / P;
    return {
      tekst: `En vannkoker har effekten ${P}. Den varmer ${V} vann fra ${T1} til 100 °C. Regn med at all energien går til vannet. 1 L vann har massen 1,0 kg, og den spesifikke varmekapasiteten til vann er 4180 J/(kg K).`,
      deler: [{ sp: "Hvor lang tid tar oppvarmingen?", symbol: "t", svar: t, enhet: "s", sif: 2,
        hint: "Finn først energien vannet trenger. Effekt er energi per tid.",
        losning: [`Q = cmΔT = 4180 J/(kg K) · ${V.t} kg · ${100 - T1} K = ${T(Q, 3)} J`, `t = Q/P = ${T(Q, 3)} J / ${P} = ${ME(t, 2, "s")} (${T(t / 60, 2)} min)`],
        feil: [[P / Q, "Tiden er energi delt på effekt: t = Q/P."], [(K.c_vann * m * 100) / P, "Bruk temperaturendringen fra starttemperaturen til 100 °C."]] }],
    };
  } });

  mal({ id: "vk4", tema: "varmekapasitet", tittel: "Virkningsgrad for en vannkoker", nivaa: 2, lag(r, K) {
    const P = r.heltall(1500, 2400, "W", 100), V = r.tall(0.50, 1.7, 2, "L"), T1 = r.heltall(10, 20, "°C");
    const Q = K.c_vann * V * (100 - T1), eta0 = 0.7 + 0.25 * r.tilf();
    const tmin = r.fast(OPPG.rund(Q / (eta0 * P) / 60, 2), 2, "min");
    const eta = (100 * Q) / (P * tmin * 60);
    r.krev(eta > 55 && eta < 98);
    return {
      tekst: `En vannkoker med effekten ${P} bruker ${tmin} på å varme ${V} vann fra ${T1} til 100 °C. 1 L vann har massen 1,0 kg, og den spesifikke varmekapasiteten til vann er 4180 J/(kg K).`,
      deler: [{ sp: "Finn virkningsgraden til vannkokeren.", symbol: "η", svar: eta, enhet: "%", sif: 2,
        hint: "Nyttig energi er det vannet får. Tilført energi er effekt ganger tid.",
        losning: [`Nyttig energi: Q = cmΔT = 4180 J/(kg K) · ${V.t} kg · ${100 - T1} K = ${T(Q, 3)} J`, `Tilført energi: Pt = ${P} · ${T(tmin * 60, 2)} s = ${T(P * tmin * 60, 3)} J`, `η = ${T(Q, 3)} J / ${T(P * tmin * 60, 3)} J = ${T(eta / 100, 2)} = ${ME(eta, 2, "%")}`],
        feil: [[(100 * Q) / (P * tmin), "Regn om minutter til sekunder."], [(100 * P * tmin * 60) / Q, "Du har byttet om. Virkningsgraden er nyttig energi delt på tilført energi."]] }],
    };
  } });

  // ---------- Faseoverganger ----------
  mal({ id: "fa1", tema: "faseoverganger", tittel: "Smelting og fordamping", nivaa: 1, lag(r, K) {
    const smelt = r.tilf() < 0.5, m = r.tall(100, 990, 3, "g");
    const l = smelt ? K.l_is : K.l_vann, Q = l * (m / 1000);
    return {
      tekst: smelt ? `Du har ${m} is ved 0 °C. Den spesifikke smeltevarmen for is er 334 kJ/kg.` : `Du har ${m} vann ved 100 °C. Den spesifikke fordampingsvarmen for vann er 2,26 MJ/kg.`,
      deler: [{ sp: smelt ? "Hvor mye energi trengs for å smelte all isen?" : "Hvor mye energi trengs for å fordampe alt vannet?", symbol: "Q", svar: Q, enhet: "J", sif: 3,
        hint: "Q = lm. Temperaturen endrer seg ikke under en faseovergang.",
        losning: [`Q = lm = ${smelt ? "334 · 10³" : "2,26 · 10⁶"} J/kg · ${T(m / 1000, 3)} kg = ${ME(Q, 3, "J")}`],
        feil: [[(smelt ? K.l_vann : K.l_is) * (m / 1000), smelt ? "Bruk smeltevarmen for is, ikke fordampingsvarmen." : "Bruk fordampingsvarmen, ikke smeltevarmen."]] }],
    };
  } });

  mal({ id: "fa2", tema: "faseoverganger", tittel: "Hvor mye is smelter?", nivaa: 1, lag(r, K) {
    const Q = r.tall(20, 300, 2, "kJ");
    const m = (Q * 1000) / K.l_is;
    return {
      tekst: `Is ved 0 °C får tilført ${Q} varme. Den spesifikke smeltevarmen for is er 334 kJ/kg.`,
      deler: [{ sp: "Hvor mye is smelter?", symbol: "m", svar: m, enhet: "kg", sif: 2,
        losning: [`Q = lm gir m = Q/l = ${T(Q * 1000, 2)} J / (334 · 10³ J/kg) = ${ME(m, 2, "kg")} = ${T(m * 1000, 2)} g`],
        feil: [[K.l_is / (Q * 1000), "Du har byttet om: m = Q/l."], [(Q * 1000) / K.c_is, "Under smeltingen endres ikke temperaturen. Bruk smeltevarmen."]] }],
    };
  } });

  mal({ id: "fa3", tema: "faseoverganger", tittel: "Fra is til varmt vann", nivaa: 3, lag(r, K) {
    const m = r.tall(100, 990, 3, "g"), T1 = r.heltall(-25, -10, "°C"), T2 = r.heltall(10, 60, "°C");
    const mk = m / 1000, Q1 = K.c_is * mk * -T1, Q2 = K.l_is * mk, Q3 = K.c_vann * mk * T2, Q = Q1 + Q2 + Q3;
    return {
      tekst: `Du har ${m} is ved ${T1}. Isen varmes opp, smelter, og vannet varmes til ${T2}. Bruk c<sub>is</sub> = 2090 J/(kg K), c<sub>vann</sub> = 4180 J/(kg K) og smeltevarmen 334 kJ/kg.`,
      deler: [
        { sp: "Hvor mye energi trengs for å varme isen opp til 0 °C?", symbol: "Q₁", svar: Q1, enhet: "J", sif: 2,
          losning: [`Q₁ = c<sub>is</sub>mΔT = 2090 J/(kg K) · ${T(mk, 3)} kg · ${-T1} K = ${ME(Q1, 2, "J")}`],
          feil: [[K.c_vann * mk * -T1, "Bruk den spesifikke varmekapasiteten til is."]] },
        { sp: "Hvor mye energi trengs for å smelte isen?", symbol: "Q₂", svar: Q2, enhet: "J", sif: 3,
          losning: [`Q₂ = lm = 334 · 10³ J/kg · ${T(mk, 3)} kg = ${ME(Q2, 3, "J")}`] },
        { sp: "Hvor mye energi trengs til sammen?", symbol: "Q", svar: Q, enhet: "J", sif: 2,
          hint: "Legg sammen energien til de tre trinnene: varme isen, smelte den og varme vannet.",
          losning: [`Q₃ = c<sub>vann</sub>mΔT = 4180 J/(kg K) · ${T(mk, 3)} kg · ${T2.t} K = ${T(Q3, 3)} J`, `Q = Q₁ + Q₂ + Q₃ = ${T(Q1, 3)} J + ${T(Q2, 3)} J + ${T(Q3, 3)} J = ${ME(Q, 2, "J")}`],
          feil: [[Q2 + Q3, "Husk å varme isen opp til 0 °C først."], [Q1 + Q3, "Husk energien som trengs for å smelte isen."], [Q1 + Q2, "Husk å varme vannet fra 0 °C til slutt-temperaturen."]] },
      ],
    };
  } });

  // ---------- Blanding ----------
  mal({ id: "bl1", tema: "blanding", tittel: "Blanding av varmt og kaldt vann", nivaa: 2, lag(r) {
    const m1 = r.tall(0.20, 0.90, 2, "kg"), T1 = r.heltall(60, 90, "°C"), m2 = r.tall(0.20, 0.90, 2, "kg"), T2 = r.heltall(10, 25, "°C");
    r.krev(Math.abs(m1 - m2) > 0.1);
    const Tf = (m1 * T1 + m2 * T2) / (m1 + m2);
    return {
      tekst: `${m1} vann ved ${T1} blandes med ${m2} vann ved ${T2}. Se bort fra varmeutveksling med omgivelsene og beholderen.`,
      deler: [{ sp: "Finn temperaturen i blandingen.", symbol: "t", svar: Tf, enhet: "°C", sif: 2, temp: "abs",
        hint: "Varmen det varme vannet avgir, er lik varmen det kalde vannet mottar.",
        losning: [`Avgitt = mottatt: cm₁(t₁ − t) = cm₂(t − t₂). c forsvinner.`, `t = (m₁t₁ + m₂t₂)/(m₁ + m₂) = (${m1.t} · ${T1.t} + ${m2.t} · ${T2.t}) / (${m1.t} + ${m2.t}) °C = ${ME(Tf, 2, "°C")}`],
        feil: [[(Number(T1) + Number(T2)) / 2, "Gjennomsnittet stemmer bare når massene er like store."]] }],
    };
  } });

  mal({ id: "bl2", tema: "blanding", tittel: "Varm metallblokk i vann", nivaa: 3, lag(r, K) {
    const [navn, best, c] = r.velg(METALL);
    const mm = r.tall(100, 500, 3, "g"), Tm = r.heltall(80, 100, "°C"), mv = r.tall(200, 600, 3, "g"), Tv = r.heltall(10, 20, "°C");
    const a = c * mm, b = K.c_vann * mv, Tf = (a * Tm + b * Tv) / (a + b);
    return {
      tekst: `En blokk av ${navn} med masse ${mm} og temperatur ${Tm} slippes ned i ${mv} vann ved ${Tv}. Se bort fra varmeutveksling med omgivelsene og beholderen. Bruk c = ${c} J/(kg K) for ${navn} og 4180 J/(kg K) for vann.`,
      deler: [{ sp: "Finn temperaturen når blokka og vannet har samme temperatur.", symbol: "t", svar: Tf, enhet: "°C", sif: 2, temp: "abs",
        hint: "Varmen blokka avgir, er lik varmen vannet mottar.",
        losning: [`Avgitt = mottatt: c<sub>m</sub>m<sub>m</sub>(t<sub>m</sub> − t) = c<sub>v</sub>m<sub>v</sub>(t − t<sub>v</sub>)`, `c<sub>m</sub>m<sub>m</sub> = ${T(a / 1000, 3)} J/K og c<sub>v</sub>m<sub>v</sub> = ${T(b / 1000, 3)} J/K`, `t = (${T(a / 1000, 3)} · ${Tm.t} + ${T(b / 1000, 3)} · ${Tv.t}) / (${T(a / 1000, 3)} + ${T(b / 1000, 3)}) °C = ${ME(Tf, 2, "°C")}`],
        feil: [[(mm * Tm + mv * Tv) / (mm + mv), "Husk de spesifikke varmekapasitetene. Vann trenger mye mer energi per grad enn metallet."], [(Number(Tm) + Number(Tv)) / 2, "Gjennomsnittet stemmer ikke her. Bruk at avgitt varme er lik mottatt varme."]] }],
    };
  } });

  mal({ id: "bl3", tema: "blanding", tittel: "Finn varmekapasiteten med et forsøk", nivaa: 3, lag(r, K) {
    const met = r.velg(METALL);
    const mm = r.tall(150, 500, 3, "g"), mv = r.tall(200, 500, 3, "g"), Tv = r.tall(15.0, 20.0, 3, "°C"), Tm = r.fast(100, 3, "°C");
    const a = met[2] * mm, b = K.c_vann * mv, Tf0 = (a * Tm + b * Tv) / (a + b);
    const Tf = r.fast(Math.round(Tf0 * 10) / 10, 3, "°C");
    r.krev(Tf - Tv > 2);
    const c = (K.c_vann * mv * (Tf - Tv)) / (mm * (Tm - Tf));
    return {
      tekst: `I et forsøk varmer du en metallblokk med masse ${mm} til ${Tm} i kokende vann. Så slipper du den ned i ${mv} vann ved ${Tv}. Den felles temperaturen blir ${Tf}. Se bort fra varmeutveksling med omgivelsene og beholderen.`,
      deler: [
        { sp: "Finn den spesifikke varmekapasiteten til metallet.", symbol: "c", svar: c, enhet: "J/(kg K)", sif: 2,
          hint: "Varmen blokka avgir, er lik varmen vannet mottar. Løs for c.",
          losning: [`Vannet mottar: Q = c<sub>v</sub>m<sub>v</sub>(t − t<sub>v</sub>) = 4180 J/(kg K) · ${T(mv / 1000, 3)} kg · ${T(Tf - Tv, 2)} K = ${T(K.c_vann * (mv / 1000) * (Tf - Tv), 3)} J`, `Blokka avgir like mye: c · ${T(mm / 1000, 3)} kg · ${T(Tm - Tf, 3)} K`, `c = ${T(K.c_vann * (mv / 1000) * (Tf - Tv), 3)} J / (${T(mm / 1000, 3)} kg · ${T(Tm - Tf, 3)} K) = ${ME(c, 2, "J/(kg K)")}`],
          feil: [[(K.c_vann * mv * (Tm - Tf)) / (mm * (Tf - Tv)), "Du har byttet om temperaturendringene. Vannet varmes fra t<sub>v</sub> til t, blokka kjøles fra 100 °C til t."], [(K.c_vann * mv * (Tf - Tv)) / (mm * Tm), "Blokka kjøles fra 100 °C til den felles temperaturen. Bruk den endringen."]] },
        { sp: "Hvilket metall er det mest sannsynlig?", valg: metallValg(met),
          forklaring: `Aluminium har c = 900 J/(kg K), jern 450 J/(kg K) og kobber 385 J/(kg K). Svaret ligger nærmest ${met[0]}.` },
      ],
    };
  } });

  // ---------- Gasser og termofysikkens lover ----------
  mal({ id: "tl1", tema: "termofysikkens-lover", tittel: "Termofysikkens 1. lov", nivaa: 1, lag(r) {
    const Q = r.tall(200, 900, 3, "J"), W = r.tall(100, 800, 3, "J");
    const [tekst, q, w] = r.velg([
      [`En gass får tilført ${Q} varme og gjør samtidig et arbeid på ${W} på omgivelsene ved å utvide seg.`, Number(Q), -W],
      [`En gass blir trykt sammen, slik at omgivelsene gjør et arbeid på ${W} på gassen. Samtidig avgir gassen ${Q} varme.`, -Q, Number(W)],
      [`En gass får tilført ${Q} varme, og samtidig gjør omgivelsene et arbeid på ${W} på gassen.`, Number(Q), Number(W)]]);
    const dU = q + w;
    r.krev(Math.abs(dU) >= 100);
    return {
      tekst,
      deler: [{ sp: "Finn endringen i den indre energien til gassen.", symbol: "ΔU", svar: dU, enhet: "J", sif: 3,
        hint: "ΔU = W + Q, der W er arbeid gjort på gassen og Q er varme tilført gassen. Tenk over fortegnene.",
        losning: [`Q = ${T(q, 3)} J (${q > 0 ? "tilført" : "avgitt"}) og W = ${T(w, 3)} J (arbeid gjort ${w > 0 ? "på gassen" : "av gassen, altså negativt"}).`, `ΔU = W + Q = ${T(w, 3)} J + ${T(q, 3)} J = ${ME(dU, 3, "J")}`],
        feil: [[q - w, "Sjekk fortegnet på arbeidet. W er arbeid gjort på gassen."], [w - q, "Sjekk fortegnet på varmen. Q er varme tilført gassen."], [Q + W, "Sjekk fortegnene: hva er tilført gassen, og hva gir den fra seg?"]] }],
    };
  } });

  mal({ id: "tl2", tema: "termofysikkens-lover", tittel: "Arbeid ved konstant trykk", nivaa: 2, lag(r) {
    const p = r.tall(100, 300, 3, "kPa"), V1 = r.tall(1.0, 5.0, 2, "L"), V2 = r.tall(V1 + 0.5, V1 + 3.0, 2, "L"), Q = r.tall(500, 2000, 3, "J");
    r.krev(Q.t.indexOf("·") < 0);
    const W = -(p * 1000) * ((V2 - V1) / 1000), dU = W + Q;
    r.krev(Math.abs(dU) > 50);
    return {
      tekst: `En gass i en sylinder med et bevegelig stempel utvider seg ved konstant trykk ${p}. Volumet øker fra ${V1} til ${V2}. Samtidig får gassen tilført ${Q} varme.`,
      deler: [
        { sp: "Finn arbeidet som omgivelsene gjør på gassen.", symbol: "W", svar: W, enhet: "J", sif: 2,
          hint: "W = −pΔV. Regn om kPa til Pa og liter til m³.",
          losning: [`ΔV = ${V2.t} L − ${V1.t} L = ${T(V2 - V1, 2)} L = ${T((V2 - V1) / 1000, 2)} m³`, `W = −pΔV = −${T(p * 1000, 3)} Pa · ${T((V2 - V1) / 1000, 2)} m³ = ${ME(W, 2, "J")}`, `Arbeidet er negativt fordi gassen utvider seg og gjør arbeid på omgivelsene.`],
          feil: [[-p * 1000 * (V2 - V1), "Regn om volumet til m³: 1 L = 0,001 m³."], [-(p * (V2 - V1)) / 1000, "Regn om trykket til Pa: 1 kPa = 1000 Pa."]] },
        { sp: "Finn endringen i den indre energien til gassen.", symbol: "ΔU", svar: dU, enhet: "J", sif: 2,
          losning: [`ΔU = W + Q = ${T(W, 3)} J + ${Q.t} J = ${ME(dU, 2, "J")}`],
          feil: [[Q - W, "W er negativt her. ΔU = W + Q."]] },
      ],
    };
  } });

  mal({ id: "tl3", tema: "termofysikkens-lover", tittel: "Lukket gassmengde", nivaa: 2, lag(r) {
    const konstantV = r.tilf() < 0.5;
    const T1 = r.heltall(5, 25, "°C"), T2 = r.heltall(40, 90, "°C");
    const K1 = T1 + 273, K2 = T2 + 273, K1b = T1 + 273.15, K2b = T2 + 273.15;
    if (konstantV) {
      const p1 = r.tall(150, 300, 3, "kPa");
      const p2 = p1 * 1000 * (K2 / K1), p2b = p1 * 1000 * (K2b / K1b);
      return {
        tekst: `En lukket stålbeholder inneholder gass med trykket ${p1} ved ${T1}. Beholderen varmes opp til ${T2}. Volumet er konstant.`,
        deler: [{ sp: "Finn trykket i gassen etter oppvarmingen.", symbol: "p₂", svar: p2, enhet: "Pa", sif: 3, godta: [p2b],
          hint: "Bruk p₁V₁/T₁ = p₂V₂/T₂ med V₁ = V₂. Temperaturene må være i kelvin.",
          losning: [`T₁ = ${T1.t} + 273 = ${K1} K og T₂ = ${T2.t} + 273 = ${K2} K`, `Konstant volum: p₂ = p₁ · T₂/T₁ = ${p1} · ${K2}/${K1} = ${ME(p2, 3, "Pa")}`],
          feil: [[p1 * 1000 * (T2 / T1), KELVIN], [p1 * 1000 * (K1 / K2), "Trykket øker når temperaturen øker: p₂ = p₁ · T₂/T₁."]] }],
      };
    }
    const V1 = r.tall(1.0, 9.0, 2, "L");
    const V2 = V1 * (K2 / K1), V2b = V1 * (K2b / K1b);
    return {
      tekst: `En gass i en sylinder med et lett, bevegelig stempel har volumet ${V1} ved ${T1}. Gassen varmes opp til ${T2}. Trykket er konstant.`,
      deler: [{ sp: "Finn volumet til gassen etter oppvarmingen.", symbol: "V₂", svar: V2, enhet: "L", sif: 2, godta: [V2b],
        hint: "Bruk p₁V₁/T₁ = p₂V₂/T₂ med p₁ = p₂. Temperaturene må være i kelvin.",
        losning: [`T₁ = ${T1.t} + 273 = ${K1} K og T₂ = ${T2.t} + 273 = ${K2} K`, `Konstant trykk: V₂ = V₁ · T₂/T₁ = ${V1} · ${K2}/${K1} = ${ME(V2, 2, "L")}`],
        feil: [[V1 * (T2 / T1), KELVIN], [V1 * (K1 / K2), "Volumet øker når temperaturen øker: V₂ = V₁ · T₂/T₁."]] }],
    };
  } });

  mal({ id: "tl4", tema: "termofysikkens-lover", tittel: "Største virkningsgrad for en varmekraftmaskin", nivaa: 2, lag(r) {
    const Tv = r.heltall(200, 600, "°C", 10), Tk = r.heltall(10, 40, "°C");
    const eta = 100 * (1 - (Tk + 273) / (Tv + 273)), etab = 100 * (1 - (Tk + 273.15) / (Tv + 273.15));
    return {
      tekst: `Et kraftverk har damp med temperaturen ${Tv} på den varme siden. Kjølevannet på den kalde siden holder ${Tk}.`,
      deler: [{ sp: "Hva er den største virkningsgraden kraftverket kan ha?", symbol: "η<sub>maks</sub>", svar: eta, enhet: "%", sif: 2, godta: [etab],
        hint: "η ≤ 1 − T<sub>kald</sub>/T<sub>varm</sub>, med temperaturene i kelvin.",
        losning: [`T<sub>varm</sub> = ${Tv.t} + 273 = ${Tv + 273} K og T<sub>kald</sub> = ${Tk.t} + 273 = ${Tk + 273} K`, `η<sub>maks</sub> = 1 − ${Tk + 273}/${Tv + 273} = ${T(eta / 100, 2)} = ${ME(eta, 2, "%")}`],
        feil: [[100 * (1 - Tk / Tv), KELVIN], [(100 * (Tk + 273)) / (Tv + 273), "Det er 1 minus forholdet mellom temperaturene."]] }],
    };
  } });

  mal({ id: "tl5", tema: "termofysikkens-lover", tittel: "Største varmefaktor for en varmepumpe", nivaa: 2, lag(r) {
    const Ti = r.heltall(18, 24, "°C"), Tu = r.heltall(-15, 5, "°C");
    r.krev(Number(Tu) !== 0);
    const Kv = Ti + 273, Kk = Tu + 273, cop = Kv / (Kv - Kk), copb = (Ti + 273.15) / (Ti - Tu);
    return {
      tekst: `En varmepumpe henter varme fra uteluften ved ${Tu} og varmer opp et hus til ${Ti}.`,
      deler: [{ sp: "Hva er den største varmefaktoren (COP) varmepumpen kan ha?", symbol: "COP<sub>maks</sub>", svar: cop, enhet: "ingen enhet", sif: 2, godta: [copb],
        hint: "COP ≤ T<sub>varm</sub>/(T<sub>varm</sub> − T<sub>kald</sub>), med temperaturene i kelvin.",
        losning: [`T<sub>varm</sub> = ${Ti.t} + 273 = ${Kv} K og T<sub>kald</sub> = ${Tu.t} + 273 = ${Kk} K`, `COP<sub>maks</sub> = ${Kv}/(${Kv} − ${Kk}) = ${T(cop, 2)}`],
        feil: [[Ti / (Ti - Tu), KELVIN], [Kk / (Kv - Kk), "Det er varmefaktoren for et kjøleskap. For en varmepumpe er det T<sub>varm</sub> i telleren."]] }],
    };
  } });
})();
