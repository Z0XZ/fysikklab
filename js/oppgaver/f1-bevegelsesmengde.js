// Oppgavemaler i Fysikk 1: bevegelsesmengde, impuls og støt. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;

  // ---------- Bevegelsesmengde og impuls ----------
  mal({ id: "im1", tema: "impuls", tittel: "Bevegelsesmengde", nivaa: 1, lag(r) {
    const [ting, m, vk] = r.velg([
      ["En bil", r.heltall(900, 1900, "kg", 10), r.tall(30, 99, 2, "km/h")],
      ["En syklist med sykkel", r.tall(60, 99, 2, "kg"), r.tall(15, 40, 2, "km/h")],
      ["En lastebil", r.tall(10, 40, 2, "tonn"), r.tall(30, 90, 2, "km/h")]]);
    const mk = m.enhet === "tonn" ? m * 1000 : Number(m), p = mk * (vk / 3.6);
    return {
      tekst: `${ting} har massen ${m} og kjører med farten ${vk}.`,
      deler: [{ sp: "Finn bevegelsesmengden.", symbol: "p", svar: p, enhet: "kg m/s", sif: 2,
        losning: [`v = ${vk.t}/3,6 m/s = ${T(vk / 3.6, 3)} m/s${m.enhet === "tonn" ? ` og m = ${T(mk, 2)} kg` : ""}`, `p = mv = ${T(mk, 2)} kg · ${T(vk / 3.6, 3)} m/s = ${ME(p, 2, "kg m/s")}`],
        feil: [[mk * vk, "Regn om farten fra km/h til m/s."], ...(m.enhet === "tonn" ? [[m * (vk / 3.6), "Regn om tonn til kg: 1 tonn = 1000 kg."]] : [])] }],
    };
  } });

  mal({ id: "im2", tema: "impuls", tittel: "Ball mot vegg", nivaa: 2, lag(r) {
    const m = r.tall(50, 600, 3, "g"), v1 = r.tall(5.0, 25, 2, "m/s"), v2 = r.tall(0.4 * v1, 0.9 * v1, 2, "m/s"), dt = r.tall(5.0, 40, 2, "ms");
    const dp = (m / 1000) * (v1 + v2), F = dp / (dt / 1000);
    return {
      tekst: `En ball med masse ${m} treffer en vegg vinkelrett med farten ${v1} og spretter rett tilbake med farten ${v2}. Ballen er i kontakt med veggen i ${dt}.`,
      deler: [
        { sp: "Finn tallverdien til endringen i bevegelsesmengden til ballen.", symbol: "|Δp|", svar: dp, enhet: "kg m/s", sif: 2,
          hint: "Velg en positiv retning. Farten etter støtet har motsatt fortegn av farten før.",
          losning: [`Positiv retning mot veggen: v₁ = ${v1.t} m/s og v₂ = −${v2.t} m/s`, `Δp = m(v₂ − v₁) = ${T(m / 1000, 2)} kg · (−${v2.t} − ${v1.t}) m/s = −${T(dp, 2)} kg m/s, altså |Δp| = ${ME(dp, 2, "kg m/s")}`],
          feil: [[(m / 1000) * (v1 - v2), "Ballen snur. Fartene har motsatt retning, så tallverdiene legges sammen."], [m * (v1 + v2), "Regn om gram til kilogram."]] },
        { sp: "Hvor stor er den gjennomsnittlige kraften fra veggen på ballen?", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`FΔt = Δp gir F = ${T(dp, 3)} kg m/s / ${T(dt / 1000, 2)} s = ${ME(F, 2, "N")}`],
          feil: [[dp / dt, "Regn om millisekunder til sekunder."], [((m / 1000) * (v1 - v2)) / (dt / 1000), "Ballen snur, så endringen i bevegelsesmengde er m(v₁ + v₂) i tallverdi."]] },
      ],
    };
  } });

  mal({ id: "im3", tema: "impuls", tittel: "Impuls fra en kraft som varierer", nivaa: 2, lag(r) {
    const F = r.tall(100, 900, 3, "N"), t1 = r.tall(1.0, 5.0, 2, "ms"), t2 = r.tall(1.0, 5.0, 2, "ms"), m = r.tall(50, 450, 3, "g");
    const I = 0.5 * F * ((t1 + t2) / 1000), v = I / (m / 1000);
    return {
      tekst: `En ball med masse ${m} ligger i ro og blir sparket. Kraften fra foten øker jevnt fra 0 til ${F} på ${t1}, og avtar så jevnt til 0 på ${t2}.`,
      deler: [
        { sp: "Finn impulsen fra foten på ballen.", symbol: "I", svar: I, enhet: "N s", sif: 2,
          hint: "Impulsen er arealet under F,t-grafen. Her er grafen en trekant.",
          losning: [`F,t-grafen er en trekant med grunnlinje ${T(t1 + t2, 2)} ms = ${T((t1 + t2) / 1000, 2)} s og høyde ${F}.`, `I = ½ · ${F.t} N · ${T((t1 + t2) / 1000, 2)} s = ${ME(I, 2, "N s")}`],
          feil: [[F * ((t1 + t2) / 1000), `Kraften er ikke ${F} hele tiden. Arealet av en trekant er ½ · grunnlinje · høyde.`], [0.5 * F * (t1 + t2), "Regn om millisekunder til sekunder."]] },
        { sp: "Hvor stor fart får ballen?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`I = Δp = mv − 0 gir v = I/m = ${T(I, 3)} N s / ${T(m / 1000, 2)} kg = ${ME(v, 2, "m/s")}`],
          feil: [[I / m, "Regn om gram til kilogram."]] },
      ],
    };
  } });

  mal({ id: "im4", tema: "impuls", tittel: "Kollisjonspute", nivaa: 2, lag(r) {
    const m = r.tall(50, 90, 2, "kg"), vk = r.tall(30, 80, 2, "km/h"), dt = r.tall(0.050, 0.20, 2, "s");
    const v = vk / 3.6, F = (m * v) / dt;
    return {
      tekst: `En person med masse ${m} sitter i en bil som kolliderer i ${vk}. Kollisjonsputen bremser personen til ro på ${dt}.`,
      deler: [
        { sp: "Finn den gjennomsnittlige kraften på personen.", symbol: "F", svar: F, enhet: "N", sif: 2,
          losning: [`v = ${T(v, 3)} m/s. Δp = mv = ${m.t} kg · ${T(v, 3)} m/s = ${T(m * v, 3)} kg m/s`, `F = Δp/Δt = ${T(m * v, 3)} / ${dt.t} N = ${ME(F, 2, "N")}`],
          feil: [[(m * vk) / dt, "Regn om farten fra km/h til m/s."], [m * v * dt, "F = Δp/Δt. Del på tiden."]] },
        { sp: "Hvorfor gir kollisjonsputen mindre skader?",
          valg: ["Den gjør tiden bremsingen tar lengre, så kraften blir mindre", "Den gjør endringen i bevegelsesmengde mindre", "Den tar opp impulsen, så personen ikke får noen impuls", "Den gjør at personen får mindre fart før kollisjonen"],
          forklaring: "Endringen i bevegelsesmengde er den samme, men den skjer over lengre tid. Da blir kraften FΔt = Δp mindre." },
      ],
    };
  } });

  // ---------- Støt ----------
  mal({ id: "st1", tema: "stot", tittel: "Vogner som henger sammen", nivaa: 1, lag(r) {
    const mA = r.tall(0.50, 3.0, 2, "kg"), mB = r.tall(0.50, 3.0, 2, "kg"), vA = r.tall(0.50, 3.0, 2, "m/s");
    r.krev(Math.abs(mA - mB) > 0.2);
    const v = (mA * vA) / (mA + mB), tap = 0.5 * mA * vA * vA - 0.5 * (mA + mB) * v * v;
    return {
      tekst: `Vogn A med masse ${mA} ruller med farten ${vA} og treffer vogn B med masse ${mB}, som står i ro. Vognene henger sammen etter støtet. Se bort fra friksjon.`,
      deler: [
        { sp: "Finn farten til vognene etter støtet.", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Bevegelsesmengden er bevart.",
          losning: [`Bevaring av bevegelsesmengde: m<sub>A</sub>v<sub>A</sub> = (m<sub>A</sub> + m<sub>B</sub>)v`, `v = ${mA.t} · ${vA.t} / (${mA.t} + ${mB.t}) m/s = ${ME(v, 2, "m/s")}`],
          feil: [[vA / 2, "Farten blir bare halvparten når massene er like store."], [(mA * vA) / mB, "Etter støtet beveger begge vognene seg. Del på m<sub>A</sub> + m<sub>B</sub>."]] },
        { sp: "Hvor mye kinetisk energi går tapt i støtet?", symbol: "ΔE<sub>k</sub>", svar: tap, enhet: "J", sif: 2,
          losning: [`Før: ½ · ${mA.t} · ${vA.t}² = ${T(0.5 * mA * vA * vA, 3)} J. Etter: ½ · ${T(mA + mB, 2)} · ${T(v, 3)}² = ${T(0.5 * (mA + mB) * v * v, 3)} J`, `Tapt: ${ME(tap, 2, "J")}`],
          feil: [[0.5 * mA * vA * vA, "Det er energien før støtet. Trekk fra energien etter."], [0.5 * (mA + mB) * v * v, "Det er energien etter støtet. Hvor mye gikk tapt?"]] },
      ],
    };
  } });

  mal({ id: "st2", tema: "stot", tittel: "Kollisjon mot hverandre", nivaa: 2, lag(r) {
    const mA = r.tall(0.50, 3.0, 2, "kg"), mB = r.tall(0.50, 3.0, 2, "kg"), vA = r.tall(0.50, 3.0, 2, "m/s"), vB = r.tall(0.50, 3.0, 2, "m/s");
    const v = (mA * vA - mB * vB) / (mA + mB);
    r.krev(Math.abs(v) > 0.1);
    return {
      tekst: `Vogn A med masse ${mA} ruller mot høyre med farten ${vA}. Vogn B med masse ${mB} ruller mot venstre med farten ${vB}. Vognene kolliderer og henger sammen. Bruk mot høyre som positiv retning.`,
      deler: [
        { sp: "Finn farten til vognene etter støtet, med fortegn.", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Farten til B er negativ fordi den ruller mot venstre.",
          losning: [`m<sub>A</sub>v<sub>A</sub> + m<sub>B</sub>v<sub>B</sub> = (m<sub>A</sub> + m<sub>B</sub>)v med v<sub>B</sub> = −${vB.t} m/s`, `v = (${mA.t} · ${vA.t} − ${mB.t} · ${vB.t}) / (${mA.t} + ${mB.t}) m/s = ${ME(v, 2, "m/s")}`],
          feil: [[(mA * vA + mB * vB) / (mA + mB), "B ruller mot venstre, så farten til B er negativ."]] },
        { sp: "Hvilken vei ruller vognene etter støtet?", valg: v > 0 ? ["Mot høyre", "Mot venstre", "De står i ro"] : ["Mot venstre", "Mot høyre", "De står i ro"],
          forklaring: v > 0 ? "Farten er positiv, altså mot høyre. A hadde størst bevegelsesmengde." : "Farten er negativ, altså mot venstre. B hadde størst bevegelsesmengde." },
      ],
    };
  } });

  mal({ id: "st3", tema: "stot", tittel: "Rekyl", nivaa: 2, lag(r) {
    const [tekst, M, m, v, hvem] = r.velg([
      ["En jente står i ro på et skateboard og kaster en medisinball rett fram", r.tall(40, 70, 2, "kg"), r.tall(2.0, 5.0, 2, "kg"), r.tall(3.0, 8.0, 2, "m/s"), "jenta (med skateboard)"],
      ["En kanon står i ro på glatt is og skyter en kule vannrett", r.tall(200, 900, 3, "kg"), r.tall(2.0, 9.0, 2, "kg"), r.tall(100, 300, 3, "m/s"), "kanonen"],
      ["En astronaut svever i ro i romstasjonen og kaster en verktøykasse", r.tall(80, 120, 2, "kg"), r.tall(2.0, 8.0, 2, "kg"), r.tall(1.0, 5.0, 2, "m/s"), "astronauten"]]);
    const V = (m * v) / M;
    return {
      tekst: `${tekst}. Massen til ${hvem} er ${M}, og massen til det som kastes, er ${m}. Det får farten ${v}. Se bort fra friksjon.`,
      deler: [{ sp: `Hvor stor fart får ${hvem}?`, symbol: "V", svar: V, enhet: "m/s", sif: 2,
        hint: "Bevegelsesmengden er null før, så den er null etterpå også.",
        losning: [`Før: p = 0. Etter: MV + mv = 0, så V = −mv/M`, `|V| = ${m.t} · ${v.t} / ${M.t} m/s = ${ME(V, 2, "m/s")}, motsatt vei`],
        feil: [[(M * v) / m, "Du har byttet om massene: MV = mv gir V = mv/M."], [Number(v), "Begge får like stor bevegelsesmengde, ikke like stor fart."]] }],
    };
  } });

  mal({ id: "st4", tema: "stot", tittel: "Elastisk eller uelastisk?", nivaa: 3, lag(r) {
    const mA = r.tall(1.0, 3.0, 2, "kg"), mB = r.tall(0.30, 0.9 * mA, 2, "kg"), vA = r.tall(1.0, 4.0, 2, "m/s");
    const elastisk = r.tilf() < 0.5;
    const fEl = (mA - mB) / (mA + mB), fC = mA / (mA + mB);
    const vA2 = r.fast(OPPG.rund(vA * (elastisk ? fEl : fEl + (fC - fEl) * (0.35 + 0.4 * r.tilf())), 2), 2, "m/s");
    r.krev(vA2 > 0.05 && !vA2.t.includes("·"));
    const vB2 = (mA * (vA - vA2)) / mB;
    const Ef = 0.5 * mA * vA * vA, Ee = 0.5 * mA * vA2 * vA2 + 0.5 * mB * vB2 * vB2, rel = Ee / Ef;
    r.krev(elastisk ? Math.abs(rel - 1) < 0.03 : rel < 0.92);
    return {
      tekst: `Vogn A med masse ${mA} ruller med farten ${vA} og treffer vogn B med masse ${mB}, som står i ro. Etter støtet ruller A videre i samme retning med farten ${vA2}. Se bort fra friksjon.`,
      deler: [
        { sp: "Finn farten til B etter støtet.", symbol: "v<sub>B</sub>", svar: vB2, enhet: "m/s", sif: 2,
          losning: [`m<sub>A</sub>v<sub>A</sub> = m<sub>A</sub>v<sub>A</sub>' + m<sub>B</sub>v<sub>B</sub>'`, `v<sub>B</sub>' = ${mA.t} · (${vA.t} − ${vA2.t}) / ${mB.t} m/s = ${ME(vB2, 2, "m/s")}`],
          feil: [[(mA * vA) / mB, "A har fortsatt bevegelsesmengde etter støtet. Trekk den fra."], [(mA * (vA + vA2)) / mB, "A ruller videre i samme retning, så farten etter er positiv."]] },
        { sp: "Finn den samlede kinetiske energien etter støtet.", symbol: "E<sub>k</sub>'", svar: Ee, enhet: "J", sif: 2,
          losning: [`E<sub>k</sub>' = ½ · ${mA.t} · ${vA2.t}² + ½ · ${mB.t} · ${T(vB2, 3)}² = ${ME(Ee, 2, "J")}`, `Før støtet: E<sub>k</sub> = ½ · ${mA.t} · ${vA.t}² = ${T(Ef, 3)} J`],
          feil: [[0.5 * mB * vB2 * vB2, "Husk at A også har kinetisk energi etter støtet."], [0.5 * (mA + mB) * vB2 * vB2, "Regn ut energien til hver vogn med sin egen fart."]] },
        { sp: "Er støtet elastisk?", valg: elastisk ? ["Ja, den kinetiske energien er (omtrent) bevart", "Nei, noe av den kinetiske energien er borte"] : ["Nei, noe av den kinetiske energien er borte", "Ja, den kinetiske energien er (omtrent) bevart"],
          forklaring: `Før: ${T(Ef, 3)} J. Etter: ${T(Ee, 3)} J. ${elastisk ? "Forskjellen skyldes bare avrunding, så støtet er elastisk." : `${T(100 * (1 - rel), 2)} % av den kinetiske energien er borte, så støtet er uelastisk.`}` },
      ],
    };
  } });

  mal({ id: "st5", tema: "stot", tittel: "Ballistisk pendel", nivaa: 3, lag(r, K) {
    const m = r.tall(5.0, 30, 2, "g"), M = r.tall(1.0, 5.0, 2, "kg"), v = r.tall(150, 400, 3, "m/s");
    const mk = m / 1000, V = (mk * v) / (mk + M), h = (V * V) / (2 * K.g);
    return {
      tekst: `En kule med masse ${m} skytes vannrett inn i en trekloss med masse ${M}, som henger i en snor. Kula har farten ${v} og blir sittende fast i klossen.`,
      deler: [
        { sp: "Finn farten til klossen (med kula) rett etter støtet.", symbol: "V", svar: V, enhet: "m/s", sif: 2,
          hint: "I selve støtet er bevegelsesmengden bevart.",
          losning: [`mv = (m + M)V gir V = mv/(m + M)`, `V = ${T(mk, 2)} kg · ${v.t} m/s / ${T(mk + M, 3)} kg = ${ME(V, 2, "m/s")}`],
          feil: [[(m * v) / (m + M), "Regn om gram til kilogram."], [v * Math.sqrt(mk / (mk + M)), "Kinetisk energi er ikke bevart i støtet. Bruk bevaring av bevegelsesmengde."]] },
        { sp: "Hvor høyt svinger klossen opp?", symbol: "h", svar: h, enhet: "m", sif: 2,
          hint: "Etter støtet er den mekaniske energien bevart.",
          losning: [`½(m + M)V² = (m + M)gh gir h = V²/(2g) = ${T(V, 3)}² / (2 · 9,81) m = ${ME(h, 2, "m")} = ${T(h * 100, 2)} cm`],
          feil: [[(v * v) / (2 * K.g), "Bruk farten til klossen etter støtet, ikke farten til kula."], [(V * V) / K.g, "Husk 2-tallet: h = V²/(2g)."]] },
      ],
    };
  } });
})();
