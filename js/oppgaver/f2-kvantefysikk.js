// Oppgavemaler i Fysikk 2: kvantefysikk. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const RAD = Math.PI / 180, cos = (v) => Math.cos(v * RAD);
  const H = "6,63 · 10⁻³⁴ J s", E_TXT = "1,60 · 10⁻¹⁹ C", ME_TXT = "9,109 · 10⁻³¹ kg", C = "3,00 · 10⁸ m/s";
  // Løsrivningsarbeid i eV fra tabellen i formelsamlingen (metaller med én verdi)
  const METALLER = [["cesium", 1.95], ["rubidium", 2.26], ["kalium", 2.29], ["natrium", 2.75], ["kalsium", 2.87], ["magnesium", 3.66]];
  const STOR = (s) => s[0].toUpperCase() + s.slice(1);

  // ---------- Fotoelektrisk effekt ----------
  mal({ id: "fe1", tema: "fotoelektrisk-effekt", tittel: "Kinetisk energi og bremsespenning", nivaa: 1, lag(r, K) {
    const [navn, W] = r.velg(METALLER), lam = r.heltall(200, 450, "nm", 5);
    const Ef = (K.h * K.c) / (lam * 1e-9) / K.e, Ek = Ef - W;
    r.krev(Ek > 0.3);
    return {
      tekst: `En plate av ${navn} belyses med ultrafiolett lys med bølgelengde ${lam}. Løsrivningsarbeidet for ${navn} er ${T(W, 3)} eV.`,
      deler: [
        { sp: "Hvor stor energi har hvert foton?", symbol: "E<sub>f</sub>", svar: Ef, enhet: "eV", sif: 3,
          losning: [`E<sub>f</sub> = hc/λ = ${H} · ${C} / ${T(lam * 1e-9, 3)} m = ${T(Ef * K.e, 3)} J`, `I elektronvolt: ${T(Ef * K.e, 3)} J / ${E_TXT}/eV = ${ME(Ef, 3, "eV")}`],
          feil: [[(K.h * K.c) / lam / K.e, "Regn om nanometer til meter."], [Ef * K.e * K.e, "Del på 1,60 · 10⁻¹⁹ J/eV for å gå fra joule til elektronvolt."]] },
        { sp: "Hvor stor er den største kinetiske energien til elektronene som slipper løs?", symbol: "E<sub>k,maks</sub>", svar: Ek, enhet: "eV", sif: 2,
          losning: [`E<sub>k,maks</sub> = hf − W = ${T(Ef, 3)} eV − ${T(W, 3)} eV = ${ME(Ek, 2, "eV")}`],
          feil: [[Ef, "Elektronet bruker energien W på å slippe løs. Trekk fra løsrivningsarbeidet."], [Ef + W, "E<sub>k,maks</sub> = hf − W. Trekk fra løsrivningsarbeidet."]] },
        { sp: "Hvor stor bremsespenning trengs for å stoppe alle elektronene?", symbol: "U<sub>b</sub>", svar: Ek, enhet: "V", sif: 2,
          losning: [`eU<sub>b</sub> = E<sub>k,maks</sub>, så U<sub>b</sub> = ${T(Ek, 2)} eV / e = ${ME(Ek, 2, "V")}`],
          feil: [[Ek * K.e, "Med energien i eV er spenningen i volt det samme tallet: eU<sub>b</sub> = E<sub>k,maks</sub>."]] },
        { sp: "Lyset blir dobbelt så sterkt, med samme bølgelengde. Hva skjer?",
          valg: ["Det slipper løs dobbelt så mange elektroner med samme største energi", "Elektronene får dobbelt så stor største energi", "Bremsespenningen dobles", "Ingenting endrer seg"],
          forklaring: "Hvert elektron får energien fra ett foton. Sterkere lys betyr flere fotoner, ikke mer energi per foton. Da blir det flere elektroner, men E<sub>k,maks</sub> = hf − W er den samme." },
      ],
    };
  } });

  mal({ id: "fe2", tema: "fotoelektrisk-effekt", tittel: "Grensefrekvens og grensebølgelengde", nivaa: 1, lag(r, K) {
    const [navn, W] = r.velg(METALLER), lam = r.heltall(400, 700, "nm", 10);
    const f0 = (W * K.e) / K.h, l0 = K.c / f0, los = lam * 1e-9 < l0;
    r.krev(Math.abs(lam * 1e-9 - l0) > 15e-9);
    return {
      tekst: `Løsrivningsarbeidet for ${navn} er ${T(W, 3)} eV.`,
      deler: [
        { sp: `Hva er den laveste frekvensen lys kan ha og fortsatt slå løs elektroner fra ${navn}?`, symbol: "f<sub>0</sub>", svar: f0, enhet: "Hz", sif: 3,
          losning: [`W = ${T(W, 3)} eV · ${E_TXT}/eV = ${T(W * K.e, 3)} J`, `hf₀ = W gir f₀ = W/h = ${T(W * K.e, 3)} J / ${H} = ${ME(f0, 3, "Hz")}`],
          feil: [[W / K.h, "Regn om løsrivningsarbeidet til joule før du deler på h."], [K.h / (W * K.e), "hf₀ = W gir f₀ = W/h."]] },
        { sp: "Hva er den tilsvarende største bølgelengden?", symbol: "λ<sub>0</sub>", svar: l0, enhet: "m", sif: 3,
          losning: [`λ₀ = c/f₀ = ${C} / ${T(f0, 3)} Hz = ${ME(l0, 3, "m")}`],
          feil: [[f0 / K.c, "c = λf gir λ = c/f."]] },
        { sp: `${STOR(navn)} belyses med lys med bølgelengde ${lam}. Slipper det løs elektroner?`,
          valg: los ? ["Ja, fordi bølgelengden er kortere enn grensebølgelengden", "Nei, fordi bølgelengden er kortere enn grensebølgelengden", "Bare hvis lyset er sterkt nok", "Bare etter en stund, når nok energi er samlet opp"]
            : ["Nei, fordi bølgelengden er lengre enn grensebølgelengden", "Ja, fordi bølgelengden er lengre enn grensebølgelengden", "Ja, hvis lyset er sterkt nok", "Ja, etter en stund, når nok energi er samlet opp"],
          forklaring: `Grensebølgelengden er ${T(l0 * 1e9, 3)} nm. ${los ? "Kortere bølgelengde gir fotoner med mer energi enn W, så elektroner slipper løs." : "Lengre bølgelengde gir fotoner med mindre energi enn W. Da hjelper det ikke med sterkere lys eller lengre tid, for ett elektron får energi fra ett foton."}` },
      ],
    };
  } });

  mal({ id: "fe3", tema: "fotoelektrisk-effekt", tittel: "Plancks konstant fra bremsespenninger", nivaa: 3, lag(r, K) {
    const [navn, W] = r.velg(METALLER.filter(([n]) => ["cesium", "kalium", "natrium", "magnesium"].includes(n)));
    const f1 = r.tall(5.00, 15.0, 3) * 1e14, f2 = r.tall(5.00, 15.0, 3) * 1e14;
    r.krev(f2 - f1 >= 2.0e14);
    const U1x = (K.h * f1) / K.e - W, U2x = (K.h * f2) / K.e - W;
    r.krev(U1x > 0.15);
    const U1 = Number(U1x.toPrecision(3)), U2 = Number(U2x.toPrecision(3));
    const h = (K.e * (U2 - U1)) / (f2 - f1), Wm = (h * f1) / K.e - U1;
    const andre = r.stokk(["cesium", "kalium", "natrium", "magnesium"].filter((n) => n !== navn));
    return {
      tekst: `I et forsøk med fotoelektrisk effekt måler en elev bremsespenningen U<sub>b</sub> for to frekvenser. Med f₁ = ${T(f1, 3)} Hz er U<sub>b</sub> = ${T(U1, 3)} V. Med f₂ = ${T(f2, 3)} Hz er U<sub>b</sub> = ${T(U2, 3)} V.`,
      deler: [
        { sp: "Hvilken verdi for Plancks konstant gir målingene?", symbol: "h", svar: h, enhet: "J s", sif: 2,
          hint: "eU<sub>b</sub> = hf − W. Trekk likningene for de to frekvensene fra hverandre, så faller W bort.",
          losning: [`eU₂ − eU₁ = h(f₂ − f₁)`, `h = e(U₂ − U₁)/(f₂ − f₁) = ${E_TXT} · ${T(U2 - U1, 3)} V / ${T(f2 - f1, 3)} Hz = ${T(h, 2)} J s`],
          feil: [[(K.e * U2) / f2, "Du kan ikke bruke bare én måling, for W er ukjent. Bruk forskjellen mellom målingene."], [(U2 - U1) / (f2 - f1), "Gang med e: eU<sub>b</sub> er energien i joule."]] },
        { sp: "Hvor stort er løsrivningsarbeidet for metallet?", symbol: "W", svar: Wm, enhet: "eV", sif: 2,
          losning: [`W = hf₁ − eU₁ = ${T(h, 3)} J s · ${T(f1, 3)} Hz − ${E_TXT} · ${T(U1, 3)} V = ${T(Wm * K.e, 3)} J = ${ME(Wm, 2, "eV")}`],
          feil: [[(h * f1) / K.e, "Det er energien til fotonet. Trekk fra eU<sub>b</sub>."], [U1, "eU<sub>b</sub> er den kinetiske energien til elektronene. W = hf − eU<sub>b</sub>."]] },
        { sp: "Hvilket metall er det mest sannsynlig? Se tabellen over løsrivningsarbeid i formelsamlingen.",
          valg: [STOR(navn), ...andre.map(STOR)],
          forklaring: `${STOR(navn)} har løsrivningsarbeidet ${T(W, 3)} eV, som passer best med målingene.` },
      ],
    };
  } });

  mal({ id: "fe4", tema: "fotoelektrisk-effekt", tittel: "De raskeste fotoelektronene", nivaa: 2, lag(r, K) {
    const [navn, W] = r.velg(METALLER), lam = r.heltall(200, 450, "nm", 5);
    const Ef = (K.h * K.c) / (lam * 1e-9), Ek = Ef - W * K.e, v = Math.sqrt((2 * Ek) / K.me_kg);
    r.krev(Ek / K.e > 0.3);
    return {
      tekst: `Lys med bølgelengde ${lam} treffer en plate av ${navn}. Løsrivningsarbeidet for ${navn} er ${T(W, 3)} eV. Elektronet har masse ${ME_TXT}.`,
      deler: [
        { sp: "Hvor stor fart har de raskeste elektronene som slipper løs?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`E<sub>f</sub> = hc/λ = ${T(Ef, 3)} J`, `E<sub>k,maks</sub> = E<sub>f</sub> − W = ${T(Ef, 3)} J − ${T(W * K.e, 3)} J = ${T(Ek, 3)} J`, `½mv² = E<sub>k,maks</sub> gir v = √(2E<sub>k</sub>/m) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt((2 * Ef) / K.me_kg), "Elektronet bruker energien W på å slippe løs. Trekk fra løsrivningsarbeidet."], [Math.sqrt(Ek / K.me_kg), "½mv² = E<sub>k</sub> gir v = √(2E<sub>k</sub>/m)."]] },
        { sp: "Hvorfor har ikke alle elektronene som slipper løs, denne farten?",
          valg: ["Mange av dem mister energi på vei ut av metallet", "Fotonene har ulik energi", "Bare noen av fotonene treffer elektroner", "Elektronene har ulik masse"],
          forklaring: "Alle fotonene har samme energi, men elektroner dypere inne i metallet mister energi før de kommer ut. E<sub>k,maks</sub> gjelder elektronene som slipper løs med minst mulig tap." },
      ],
    };
  } });

  // ---------- Fotoner som partikler: bevegelsesmengde, Comptonspredning og pardanning ----------
  mal({ id: "cp1", tema: "fotoner-som-partikler", tittel: "Bevegelsesmengden til et foton", nivaa: 1, lag(r, K) {
    const lam = r.heltall(400, 700, "nm", 10), p = K.h / (lam * 1e-9), v = p / K.me_kg;
    return {
      tekst: `Et foton i synlig lys har bølgelengden ${lam}.`,
      deler: [
        { sp: "Hvor stor bevegelsesmengde har fotonet?", symbol: "p", svar: p, enhet: "kg m/s", sif: 3,
          losning: [`p = h/λ = ${H} / ${T(lam * 1e-9, 3)} m = ${ME(p, 3, "kg m/s")}`],
          feil: [[K.h * lam * 1e-9, "p = h/λ."], [(K.h * K.c) / (lam * 1e-9), "Det er energien hc/λ. Bevegelsesmengden er p = h/λ."], [K.h / lam, "Regn om nanometer til meter."]] },
        { sp: "Hvor stor fart må et elektron ha for å få like stor bevegelsesmengde?", symbol: "v", svar: v, enhet: "m/s", sif: 3,
          losning: [`v = p/m = ${T(p, 3)} kg m/s / ${ME_TXT} = ${ME(v, 3, "m/s")}`],
          feil: [[p * K.me_kg, "p = mv gir v = p/m."], [p / K.mp_kg, "Det er massen til et proton. Elektronet har masse 9,109 · 10⁻³¹ kg."]] },
      ],
    };
  } });

  mal({ id: "cp2", tema: "fotoner-som-partikler", tittel: "Comptonspredning", nivaa: 2, lag(r, K) {
    const lam = r.tall(10, 99, 2, "pm"), th = r.velg([30, 45, 60, 75, 105, 120, 135, 150, 180]);
    const lc = K.h / (K.me_kg * K.c), dl = lc * (1 - cos(th)), l2 = lam * 1e-12 + dl;
    const Ek = ((K.h * K.c) / (lam * 1e-12) - (K.h * K.c) / l2) / K.e;
    return {
      tekst: `Et røntgenfoton med bølgelengde ${lam} støter mot et fritt elektron i ro. Fotonet spres med vinkelen ${th}° i forhold til den opprinnelige retningen. Elektronet har masse ${ME_TXT}.`,
      deler: [
        { sp: "Hvor mye øker bølgelengden til fotonet?", symbol: "Δλ", svar: dl, enhet: "m", sif: 2,
          losning: [`h/(m<sub>e</sub>c) = ${H} / (${ME_TXT} · ${C}) = ${T(lc, 3)} m`, `Δλ = h/(m<sub>e</sub>c) · (1 − cos ${th}°) = ${T(lc, 3)} m · ${T(1 - cos(th), 3)} = ${ME(dl, 2, "m")}`],
          feil: [[lc * (1 + cos(th)), "Δλ = h/(m<sub>e</sub>c) · (1 − cos θ)."], [lc * (1 - Math.cos(th)), "Kalkulatoren står i radianer. Still den til grader."], [lc, `Det er Comptonbølgelengden. Gang med (1 − cos ${th}°).`]] },
        { sp: "Hvor stor bølgelengde har det spredte fotonet?", symbol: "λ′", svar: l2, enhet: "m", sif: 2,
          losning: [`λ′ = λ + Δλ = ${T(lam * 1e-12, 2)} m + ${T(dl, 3)} m = ${ME(l2, 2, "m")}`],
          feil: [[lam * 1e-12 - dl, "Fotonet mister energi, så bølgelengden blir lengre: λ′ = λ + Δλ."]] },
        { sp: "Hvor stor kinetisk energi får elektronet?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "eV", sif: 2,
          hint: "Energien er bevart: elektronet får det fotonet mister.",
          losning: [`E<sub>k</sub> = hc/λ − hc/λ′ = ${T((K.h * K.c) / (lam * 1e-12), 3)} J − ${T((K.h * K.c) / l2, 3)} J = ${T(Ek * K.e, 2)} J = ${ME(Ek, 2, "eV")}`],
          feil: [[(K.h * K.c) / l2 / K.e, "Det er energien til det spredte fotonet. Elektronet får forskjellen."], [(K.h * K.c) / dl / K.e, "Energien er ikke hc/Δλ. Regn ut energien før og etter og ta forskjellen."]] },
        { sp: "Hvorfor merker vi nesten ikke comptonspredning med synlig lys?",
          valg: ["Δλ er bitte liten i forhold til bølgelengden til synlig lys", "Synlig lys består ikke av fotoner", "Synlig lys kan ikke støte mot elektroner", "Δλ er større for synlig lys, så fotonene forsvinner"],
          forklaring: "Δλ er høyst 4,9 pm uansett bølgelengde. For røntgenstråling på noen titalls pm er det en stor endring, men for synlig lys på rundt 500 nm er det bare en hundretusendel." },
      ],
    };
  } });

  mal({ id: "cp3", tema: "fotoner-som-partikler", tittel: "Kraft fra lys", nivaa: 2, lag(r, K) {
    const P = r.tall(1.0, 9.9, 2, "mW"), lam = r.velg([405, 532, 633, 650]);
    const N = (P / 1000) / ((K.h * K.c) / (lam * 1e-9)), F = P / 1000 / K.c;
    return {
      tekst: `En laser med effekt ${P} sender lys med bølgelengde ${lam} nm mot en svart flate som absorberer alt lyset.`,
      deler: [
        { sp: "Hvor mange fotoner treffer flaten per sekund?", symbol: "N", svar: N, enhet: "ingen enhet", sif: 2,
          losning: [`E<sub>f</sub> = hc/λ = ${T((K.h * K.c) / (lam * 1e-9), 3)} J`, `N = P/E<sub>f</sub> = ${T(P / 1000, 2)} W / ${T((K.h * K.c) / (lam * 1e-9), 3)} J = ${T(N, 2)} per sekund`],
          feil: [[P / ((K.h * K.c) / (lam * 1e-9)), "Regn om mW til W."], [(P / 1000) / (K.h / (lam * 1e-9)), "Del effekten på energien til ett foton, E = hc/λ."]] },
        { sp: "Hvor stor kraft virker på flaten?", symbol: "F", svar: F, enhet: "N", sif: 2,
          hint: "Kraften er bevegelsesmengden som overføres per sekund. Hvert foton har p = h/λ.",
          losning: [`F = N · h/λ = ${T(N, 3)} s⁻¹ · ${T(K.h / (lam * 1e-9), 3)} kg m/s = ${ME(F, 2, "N")}`, "Det er det samme som F = P/c."],
          feil: [[2 * F, "Lyset absorberes, så hvert foton gir fra seg bevegelsesmengden h/λ én gang. Dobbelt så mye gjelder ved refleksjon."], [P / 1000, "Kraften er bevegelsesmengde per tid: F = N · h/λ = P/c."]] },
        { sp: "Flaten byttes ut med et speil som reflekterer alt lyset rett tilbake. Hva skjer med kraften?",
          valg: ["Den blir dobbelt så stor", "Den blir den samme", "Den blir null", "Den blir halvparten"],
          forklaring: "Ved refleksjon snur bevegelsesmengden til hvert foton, så endringen er 2h/λ. Kraften blir dobbelt så stor." },
      ],
    };
  } });

  mal({ id: "cp4", tema: "fotoner-som-partikler", tittel: "Annihilasjon av elektron og positron", nivaa: 2, lag(r, K) {
    const Ek = r.tall(10, 99, 2, "keV"), mc2 = (K.me_kg * K.c ** 2) / K.e / 1000, E1 = mc2 + Ek / 2, lam = (K.h * K.c) / (E1 * 1000 * K.e);
    return {
      tekst: `Et elektron og et positron møtes med like stor fart i motsatt retning. Til sammen har de kinetisk energi ${Ek}. De annihilerer og blir til to fotoner. Elektronet og positronet har begge masse ${ME_TXT}.`,
      deler: [
        { sp: "Hvor stor energi har hvert av fotonene?", symbol: "E<sub>f</sub>", svar: E1 * 1000, enhet: "eV", sif: 3,
          hint: "E<sub>fotoner</sub> = 2mc² + E<sub>k</sub>. Bevegelsesmengden er null før, så de to fotonene får like stor energi.",
          losning: [`mc² = ${ME_TXT} · (${C})² = ${T(K.me_kg * K.c ** 2, 4)} J = ${T(mc2, 4)} keV`, `E<sub>fotoner</sub> = 2mc² + E<sub>k</sub> = ${T(2 * mc2 + Ek, 4)} keV`, `Hvert foton: ${ME(E1 * 1000, 3, "eV")}`],
          feil: [[(2 * mc2 + Ek) * 1000, "Det er energien til begge fotonene til sammen."], [mc2 * 1000, "Husk å ta med den kinetiske energien: E<sub>fotoner</sub> = 2mc² + E<sub>k</sub>."], [(mc2 + Ek) * 1000, "Den kinetiske energien deles på de to fotonene."]] },
        { sp: "Hvor stor bølgelengde har fotonene?", symbol: "λ", svar: lam, enhet: "m", sif: 3,
          losning: [`λ = hc/E = ${H} · ${C} / ${T(E1 * 1000 * K.e, 3)} J = ${ME(lam, 3, "m")}`],
          feil: [[K.h / (E1 * 1000 * K.e), "E = hc/λ gir λ = hc/E."]] },
        { sp: "Hvorfor blir det to fotoner og ikke ett?",
          valg: ["Bevegelsesmengden er null før, og ett foton har alltid bevegelsesmengde", "Det er to partikler, så det må bli to fotoner", "Ett foton kan ikke ha så mye energi", "Ladningen må være bevart"],
          forklaring: "Før annihilasjonen er den samlede bevegelsesmengden null. Ett foton har p = E/c ≠ 0, så det trengs minst to fotoner som går i motsatt retning." },
      ],
    };
  } });

  mal({ id: "cp5", tema: "fotoner-som-partikler", tittel: "Pardanning", nivaa: 2, lag(r, K) {
    const E = r.tall(1.5, 9.9, 2, "MeV"), mc2 = (K.me_kg * K.c ** 2) / K.e / 1e6, Ek = E - 2 * mc2, lmax = (K.h * K.c) / (2 * mc2 * 1e6 * K.e);
    return {
      tekst: `Et gammafoton med energi ${E} lager et elektron–positron-par nær en atomkjerne. Elektronet og positronet har begge masse ${ME_TXT}. Se bort fra energien som atomkjernen får.`,
      deler: [
        { sp: "Hvor stor kinetisk energi får elektronet og positronet til sammen?", symbol: "E<sub>k</sub>", svar: Ek * 1e6, enhet: "eV", sif: 2,
          losning: [`mc² = ${ME_TXT} · (${C})² / ${E_TXT} = ${T(mc2, 4)} MeV`, `E<sub>foton</sub> = 2mc² + E<sub>k</sub> gir E<sub>k</sub> = ${E.t} MeV − 2 · ${T(mc2, 4)} MeV = ${ME(Ek * 1e6, 2, "eV")}`],
          feil: [[(E - mc2) * 1e6, "Det lages to partikler, så hvileenergien er 2mc²."], [E * 1e6, "Mesteparten av energien kan gå med til å lage partiklene: E<sub>k</sub> = E − 2mc²."]] },
        { sp: "Hvor stor kan bølgelengden til et foton høyst være for at det skal kunne lage et elektron–positron-par?", symbol: "λ<sub>maks</sub>", svar: lmax, enhet: "m", sif: 3,
          losning: [`Fotonet må minst ha energien 2mc² = ${T(2 * mc2, 4)} MeV = ${T(2 * mc2 * 1e6 * K.e, 4)} J`, `λ<sub>maks</sub> = hc/(2mc²) = ${ME(lmax, 3, "m")}`],
          feil: [[2 * lmax, "Det trengs energi til to partikler: E ≥ 2mc²."]] },
        { sp: `Kan et foton med energi ${E.t} MeV lage et proton–antiproton-par?`,
          valg: ["Nei, det trengs minst 2 · 938 MeV ≈ 1,9 GeV", "Ja, det trengs bare 2mc² for elektroner", "Ja, hvis det er nær en tung atomkjerne", "Nei, protoner kan aldri lages av fotoner"],
          forklaring: "Hvileenergien til et proton er omtrent 938 MeV. Et proton–antiproton-par krever minst 1,9 GeV, mye mer enn fotonet har." },
      ],
    };
  } });

  // ---------- de Broglie-bølgelengde ----------
  mal({ id: "db1", tema: "de-broglie", tittel: "Bølgelengden til et elektron", nivaa: 1, lag(r, K) {
    const U = r.tall(100, 999, 3, "V"), p = Math.sqrt(2 * K.me_kg * K.e * U), lam = K.h / p;
    return {
      tekst: `Et elektron akselereres fra ro gjennom spenningen ${U}. Elektronet har masse ${ME_TXT}.`,
      deler: [
        { sp: "Hvor stor bevegelsesmengde får elektronet?", symbol: "p", svar: p, enhet: "kg m/s", sif: 3,
          hint: "eU = ½mv² = p²/(2m).",
          losning: [`E<sub>k</sub> = eU = ${T(K.e * U, 3)} J`, `p = √(2mE<sub>k</sub>) = √(2 · ${ME_TXT} · ${T(K.e * U, 3)} J) = ${ME(p, 3, "kg m/s")}`],
          feil: [[Math.sqrt(K.me_kg * K.e * U), "E<sub>k</sub> = p²/(2m) gir p = √(2mE<sub>k</sub>)."], [2 * K.me_kg * K.e * U, "Husk kvadratroten: p = √(2mE<sub>k</sub>)."]] },
        { sp: "Hvor stor er de Broglie-bølgelengden til elektronet?", symbol: "λ", svar: lam, enhet: "m", sif: 3,
          losning: [`λ = h/p = ${H} / ${T(p, 3)} kg m/s = ${ME(lam, 3, "m")}`, "Det er omtrent like mye som avstanden mellom atomene i en krystall, så elektronene gir interferens når de sendes gjennom krystaller."],
          feil: [[K.h * p, "λ = h/p."], [K.h / Math.sqrt(K.me_kg * K.e * U), "p = √(2meU). Husk 2-tallet."]] },
        { sp: "Spenningen firedobles. Hva skjer med bølgelengden?",
          valg: ["Den halveres", "Den blir en firedel", "Den dobles", "Den blir den samme"],
          forklaring: "λ = h/√(2meU). Fire ganger så stor U gir dobbelt så stor p og halv bølgelengde." },
      ],
    };
  } });

  mal({ id: "db2", tema: "de-broglie", tittel: "Ball og elektron", nivaa: 1, lag(r, K) {
    const m = r.tall(0.10, 0.99, 2, "kg"), v = r.tall(5.0, 40, 2, "m/s"), lb = K.h / (m * v), le = K.h / (K.me_kg * v);
    return {
      tekst: `En ball med masse ${m} kastes med farten ${v}.`,
      deler: [
        { sp: "Hvor stor er de Broglie-bølgelengden til ballen?", symbol: "λ", svar: lb, enhet: "m", sif: 2,
          losning: [`λ = h/(mv) = ${H} / (${m.t} kg · ${v.t} m/s) = ${ME(lb, 2, "m")}`],
          feil: [[(K.h * m) / v, "λ = h/p = h/(mv)."], [K.h / m, "Bevegelsesmengden er p = mv."]] },
        { sp: "Hvor stor er de Broglie-bølgelengden til et elektron med samme fart?", symbol: "λ", svar: le, enhet: "m", sif: 2,
          losning: [`λ = h/(m<sub>e</sub>v) = ${H} / (${ME_TXT} · ${v.t} m/s) = ${ME(le, 2, "m")}`],
          feil: [[K.h / (K.mp_kg * v), "Det er massen til et proton. Elektronet har masse 9,109 · 10⁻³¹ kg."]] },
        { sp: "Hvorfor ser vi aldri at en ball gir interferens når den går gjennom to åpninger?",
          valg: ["Bølgelengden er altfor liten til at stripene kan skilles", "Ballen har ingen bølgelengde", "Ballen går for sakte", "Åpningene er for små"],
          forklaring: `λ ≈ ${T(lb, 1)} m er mange størrelsesordener mindre enn et atom. Interferensstripene ville ligget umulig tett.` },
      ],
    };
  } });

  mal({ id: "db3", tema: "de-broglie", tittel: "Nøytroner til krystallundersøkelser", nivaa: 2, lag(r, K) {
    const lam = r.tall(0.10, 0.50, 2, "nm"), mn = K.m_n * K.u, v = K.h / (mn * lam * 1e-9), Ek = (0.5 * mn * v * v) / K.e;
    return {
      tekst: `Nøytroner brukes til å undersøke krystaller. Da bør bølgelengden være omtrent like stor som avstanden mellom atomene. Et forsøk skal bruke nøytroner med de Broglie-bølgelengde ${lam}. Nøytronet har masse ${T(mn, 4)} kg.`,
      deler: [
        { sp: "Hvor stor fart må nøytronene ha?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`λ = h/(mv) gir v = h/(mλ) = ${H} / (${T(mn, 4)} kg · ${T(lam * 1e-9, 2)} m) = ${ME(v, 2, "m/s")}`],
          feil: [[K.h / (mn * lam), "Regn om nanometer til meter."], [K.h / (K.me_kg * lam * 1e-9), "Det er massen til et elektron. Bruk massen til nøytronet."]] },
        { sp: "Hvor stor kinetisk energi har nøytronene?", symbol: "E<sub>k</sub>", svar: Ek, enhet: "eV", sif: 2,
          losning: [`E<sub>k</sub> = ½mv² = ½ · ${T(mn, 4)} kg · (${T(v, 3)} m/s)² = ${T(Ek * K.e, 2)} J = ${ME(Ek, 2, "eV")}`],
          feil: [[(mn * v * v) / K.e, "E<sub>k</sub> = ½mv². Husk ½."], [0.5 * mn * v * v, "Del på 1,60 · 10⁻¹⁹ J/eV for å regne om til elektronvolt."]] },
      ],
    };
  } });

  // ---------- Uskarphetsrelasjonene ----------
  mal({ id: "us1", tema: "uskarphet", tittel: "Elektron i et atom", nivaa: 2, lag(r, K) {
    const dx = r.tall(0.10, 0.99, 2, "nm"), dp = K.h / (4 * Math.PI * dx * 1e-9), dv = dp / K.me_kg;
    return {
      tekst: `Et elektron er stengt inne i et område med bredde ${dx}, omtrent like stort som et atom. Vi bruker bredden som uskarpheten Δx i posisjonen. Elektronet har masse ${ME_TXT}.`,
      deler: [
        { sp: "Hvor stor er den minste uskarpheten i bevegelsesmengden?", symbol: "Δp", svar: dp, enhet: "kg m/s", sif: 2,
          losning: [`Δx · Δp ≥ h/(4π) gir Δp ≥ h/(4πΔx) = ${H} / (4π · ${T(dx * 1e-9, 2)} m) = ${ME(dp, 2, "kg m/s")}`],
          feil: [[K.h / (dx * 1e-9), "Uskarphetsrelasjonen er Δx · Δp ≥ h/(4π)."], [K.h / (4 * Math.PI * dx), "Regn om nanometer til meter."], [K.h / (2 * Math.PI * dx * 1e-9), "Uskarphetsrelasjonen i formelsamlingen er Δx · Δp ≥ h/(4π)."]] },
        { sp: "Hvor stor er den minste uskarpheten i farten?", symbol: "Δv", svar: dv, enhet: "m/s", sif: 2,
          losning: [`Δv = Δp/m = ${T(dp, 2)} kg m/s / ${ME_TXT} = ${ME(dv, 2, "m/s")}`],
          feil: [[dp * K.me_kg, "Δp = mΔv gir Δv = Δp/m."]] },
        { sp: "Hva betyr det at uskarpheten i farten er så stor?",
          valg: ["Elektronet kan ikke ligge i ro i atomet", "Måleinstrumentene er for dårlige", "Elektronet beveger seg fortere enn lyset", "Elektronet har ingen fart"],
          forklaring: "Et elektron som er stengt inne i et lite område, kan ikke ha helt bestemt bevegelsesmengde. Det har alltid en viss bevegelse og en minste energi. Det følger av at elektronet er et kvanteobjekt, ikke av dårlige målinger." },
      ],
    };
  } });

  mal({ id: "us2", tema: "uskarphet", tittel: "Energi og levetid", nivaa: 2, lag(r, K) {
    const dt = r.tall(1.0, 9.9, 2, "ns"), dE = K.h / (4 * Math.PI * dt * 1e-9), df = dE / K.h;
    return {
      tekst: `Et atom i en eksitert tilstand har levetid ${dt} før det sender ut et foton. Vi bruker levetiden som uskarpheten Δt.`,
      deler: [
        { sp: "Hvor stor er den minste uskarpheten i energien til tilstanden?", symbol: "ΔE", svar: dE / K.e, enhet: "eV", sif: 2,
          losning: [`ΔE · Δt ≥ h/(4π) gir ΔE ≥ h/(4πΔt) = ${H} / (4π · ${T(dt * 1e-9, 2)} s) = ${T(dE, 2)} J`, `I elektronvolt: ${ME(dE / K.e, 2, "eV")}`],
          feil: [[K.h / (dt * 1e-9) / K.e, "Uskarphetsrelasjonen er ΔE · Δt ≥ h/(4π)."], [K.h / (4 * Math.PI * dt) / K.e, "Regn om nanosekunder til sekunder."]] },
        { sp: "Hvor stor blir uskarpheten i frekvensen til fotonet?", symbol: "Δf", svar: df, enhet: "Hz", sif: 2,
          losning: [`ΔE = hΔf gir Δf = ΔE/h = 1/(4πΔt) = ${ME(df, 2, "Hz")}`],
          feil: [[1 / (dt * 1e-9), "Δf = ΔE/h = 1/(4πΔt)."]] },
        { sp: "Hva betyr dette for spektrallinjen fra atomet?",
          valg: ["Linjen får en viss bredde", "Linjen forsvinner", "Linjen flytter seg til en annen farge", "Linjen blir helt skarp"],
          forklaring: "Tilstander med begrenset levetid har en viss uskarphet i energien. Fotonene får litt ulike frekvenser, så spektrallinjen får en naturlig bredde." },
      ],
    };
  } });

  mal({ id: "us3", tema: "uskarphet", tittel: "Uskarphet for et støvkorn", nivaa: 1, lag(r, K) {
    const m = r.tall(1.0, 9.9, 2, "μg"), dx = r.tall(1.0, 9.9, 2, "μm"), dv = K.h / (4 * Math.PI * m * 1e-9 * dx * 1e-6);
    return {
      tekst: `Et støvkorn med masse ${m} ligger på et bord. Vi kjenner posisjonen med en uskarphet på ${dx}.`,
      deler: [
        { sp: "Hvor stor er den minste uskarpheten i farten?", symbol: "Δv", svar: dv, enhet: "m/s", sif: 2,
          losning: [`Δx · mΔv ≥ h/(4π) gir Δv ≥ h/(4πmΔx) = ${H} / (4π · ${T(m * 1e-9, 2)} kg · ${T(dx * 1e-6, 2)} m) = ${ME(dv, 2, "m/s")}`],
          feil: [[K.h / (4 * Math.PI * m * 1e-6 * dx * 1e-6), "1 μg = 10⁻⁶ g = 10⁻⁹ kg."], [K.h / (m * 1e-9 * dx * 1e-6), "Uskarphetsrelasjonen er Δx · Δp ≥ h/(4π)."]] },
        { sp: "Kan vi merke denne uskarpheten?",
          valg: ["Nei, den er mye mindre enn noe vi kan måle", "Ja, støvkornet dirrer synlig", "Ja, men bare i mikroskop", "Nei, uskarphetsrelasjonen gjelder ikke for støvkorn"],
          forklaring: "Uskarphetsrelasjonen gjelder for alt, men for et støvkorn er uskarpheten i farten mange størrelsesordener for liten til å merkes. Den betyr mye bare for svært små masser, som elektroner." },
      ],
    };
  } });
})();
