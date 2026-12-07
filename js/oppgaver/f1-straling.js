// Oppgavemaler i Fysikk 1: stråling og jordas strålingsbalanse. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  // Avstand til sola fra formelsamlingen
  const R_JORD_SOL = 1.50e11, R_JORD = 6.37e6, R_SOL = 6.96e8;
  const PLANET = [["Mars", 2.28e11], ["Jupiter", 7.79e11]];
  const omraade = (nm) => (nm < 400 ? "Ultrafiolett stråling" : nm <= 700 ? "Synlig lys" : "Infrarød stråling");
  const OMRAADER = ["Ultrafiolett stråling", "Synlig lys", "Infrarød stråling", "Røntgenstråling"];
  const valgOmraade = (nm) => [omraade(nm), ...OMRAADER.filter((o) => o !== omraade(nm))];
  const likevekt = (S, alfa, K) => (((1 - alfa) * S) / (4 * K.sigma)) ** 0.25;

  // ---------- Stråling fra legemer ----------
  mal({ id: "sw1", tema: "straling", tittel: "Wiens forskyvningslov", nivaa: 1, lag(r, K) {
    const [tekst, t, T0] = r.velg([
      (() => { const T1 = r.heltall(3000, 9900, "K", 100); return [`En stjerne har overflatetemperaturen ${T1}.`, null, T1]; })(),
      (() => { const t1 = r.heltall(700, 1200, "°C", 10); return [`Et stykke jern er glødende og har temperaturen ${t1}.`, t1, null]; })(),
      (() => { const t1 = r.tall(30, 37, 2, "°C"); return [`Huden på en person har temperaturen ${t1}.`, t1, null]; })()]);
    const Tk = t === null ? Number(T0) : t + 273, lam = K.a / Tk, nm = lam * 1e9;
    r.krev(Math.abs(nm - 400) > 15 && Math.abs(nm - 700) > 15);
    return {
      tekst: `${tekst} Regn med at den stråler som et svart legeme.`,
      deler: [
        { sp: "Ved hvilken bølgelengde stråler den mest?", symbol: "λ<sub>topp</sub>", svar: lam, enhet: "m", sif: 3,
          losning: [...(t === null ? [] : [`T = ${t.t} + 273 K = ${T(Tk, 3)} K`]), `λ<sub>topp</sub> = a/T = 2,90 · 10⁻³ K m / ${t === null ? T0.t : T(Tk, 3)} K = ${ME(lam, 3, "m")}`],
          godta: t === null ? [] : [K.a / (t + 273.15)],
          feil: [...(t === null ? [] : [[K.a / t, "Temperaturen må være i kelvin."]]), [K.a * Tk, "λ<sub>topp</sub> = a/T. Del på temperaturen."]] },
        { sp: "I hvilken del av spekteret ligger denne bølgelengden?",
          valg: valgOmraade(nm),
          forklaring: "Synlig lys har bølgelengder fra omtrent 400 nm til 700 nm. Kortere bølgelengder er ultrafiolett, lengre er infrarødt." },
      ],
    };
  } });

  mal({ id: "sw2", tema: "straling", tittel: "Temperaturen til en stjerne", nivaa: 1, lag(r, K) {
    const lam = r.tall(100, 990, 3, "nm");
    const Tk = K.a / (lam * 1e-9), lam2 = (lam * 2) / 3;
    return {
      tekst: `Spekteret til en stjerne har maksimum ved bølgelengden ${lam}. Regn med at stjernen stråler som et svart legeme.`,
      deler: [
        { sp: "Hvor høy er overflatetemperaturen til stjernen?", symbol: "T", svar: Tk, enhet: "K", sif: 3, temp: "abs",
          losning: [`λ<sub>topp</sub> = a/T gir T = a/λ<sub>topp</sub> = 2,90 · 10⁻³ K m / ${T(lam * 1e-9, 3)} m = ${ME(Tk, 3, "K")}`],
          feil: [[K.a / lam, "Regn om nm til m: 1 nm = 10⁻⁹ m."], [lam * 1e-9 / K.a, "T = a/λ<sub>topp</sub>."]] },
        { sp: `En annen stjerne er 1,5 ganger så varm. Ved hvilken bølgelengde stråler den mest?`, symbol: "λ<sub>topp</sub>", svar: lam2 * 1e-9, enhet: "m", sif: 3,
          losning: [`λ<sub>topp</sub> er omvendt proporsjonal med T: λ = ${lam.t} nm / 1,5 = ${ME(lam2 * 1e-9, 3, "m")}`],
          feil: [[lam * 1.5e-9, "Varmere legemer stråler mest ved kortere bølgelengder: λ<sub>topp</sub> = a/T."]] },
      ],
    };
  } });

  mal({ id: "sw3", tema: "straling", tittel: "Stråling fra en kokeplate", nivaa: 2, lag(r, K) {
    const d = r.tall(14, 22, 2, "cm"), t = r.heltall(200, 500, "°C", 10);
    const A = Math.PI * (d / 200) ** 2, Tk = t + 273, P = K.sigma * A * Tk ** 4;
    return {
      tekst: `En sirkelformet kokeplate har diameteren ${d} og temperaturen ${t}. Regn med at kokeplata stråler som et svart legeme, og se bare på strålingen fra oversiden.`,
      deler: [
        { sp: "Hvor stor effekt stråler kokeplata ut?", symbol: "P", svar: P, enhet: "W", sif: 2,
          hint: "Bruk temperaturen i kelvin, og regn ut arealet av sirkelen i m².",
          losning: [`A = π(d/2)² = π · (${T(d / 200, 2)} m)² = ${T(A, 3)} m²`, `T = ${t.t} + 273 K = ${T(Tk, 3)} K`, `P = σAT⁴ = 5,67 · 10⁻⁸ W/(m² K⁴) · ${T(A, 3)} m² · (${T(Tk, 3)} K)⁴ = ${ME(P, 2, "W")}`],
          godta: [K.sigma * A * (t + 273.15) ** 4],
          feil: [[K.sigma * A * t ** 4, "Temperaturen må være i kelvin."], [K.sigma * Math.PI * (d / 100) ** 2 * Tk ** 4, "Radius er halvparten av diameteren."], [K.sigma * A * Tk, "Temperaturen skal opphøyes i fjerde potens."]] },
        { sp: "Temperaturen (i kelvin) dobles. Hva skjer med den utstrålte effekten?",
          valg: ["Den blir 16 ganger så stor", "Den blir dobbelt så stor", "Den blir 4 ganger så stor", "Den blir 8 ganger så stor"],
          forklaring: "P = σAT⁴. Dobbel temperatur gir 2⁴ = 16 ganger så stor effekt." },
      ],
    };
  } });

  mal({ id: "sw4", tema: "straling", tittel: "Effekten fra sola", nivaa: 2, lag(r, K) {
    const Ts = r.heltall(5700, 5900, "K", 10);
    const A = 4 * Math.PI * R_SOL ** 2, P = K.sigma * A * Ts ** 4, I = P / (4 * Math.PI * R_JORD_SOL ** 2);
    return {
      tekst: `Sola har radius ${T(R_SOL, 3)} m og overflatetemperaturen ${Ts}. Middelavstanden fra sola til jorda er ${T(R_JORD_SOL, 3)} m. Regn med at sola stråler som et svart legeme.`,
      deler: [
        { sp: "Hvor stor effekt stråler sola ut?", symbol: "P", svar: P, enhet: "W", sif: 3,
          hint: "Overflaten til en kule er 4πR².",
          losning: [`A = 4πR² = 4π · (${T(R_SOL, 3)} m)² = ${T(A, 3)} m²`, `P = σAT⁴ = 5,67 · 10⁻⁸ W/(m² K⁴) · ${T(A, 3)} m² · (${Ts.t} K)⁴ = ${ME(P, 3, "W")}`],
          feil: [[P / 4, "Overflaten til en kule er 4πR², ikke πR²."], [K.sigma * A * Ts, "Temperaturen skal opphøyes i fjerde potens."]] },
        { sp: "Hvor stor er strålingstettheten fra sola ved jorda?", symbol: "I", svar: I, enhet: "W/m²", sif: 3,
          hint: "Effekten fordeler seg på en kuleflate med radius lik avstanden til jorda.",
          losning: [`I = P/(4πr²) = ${T(P, 3)} W / (4π · (${T(R_JORD_SOL, 3)} m)²) = ${ME(I, 3, "W/m²")}`, "Det stemmer godt med solarkonstanten, 1361 W/m²."],
          feil: [[P / (Math.PI * R_JORD_SOL ** 2), "Effekten fordeler seg på en hel kuleflate: 4πr²."], [P / (4 * Math.PI * R_JORD_SOL), "Avstanden skal kvadreres: I = P/(4πr²)."]] },
      ],
    };
  } });

  mal({ id: "sw5", tema: "straling", tittel: "Strålingstetthet fra en lampe", nivaa: 1, lag(r) {
    const P = r.tall(5.0, 99, 2, "W"), avst = r.tall(0.50, 5.0, 2, "m");
    const I = P / (4 * Math.PI * avst * avst);
    return {
      tekst: `En lampe sender ut lys med effekten ${P}. Lyset sendes likt ut i alle retninger.`,
      deler: [
        { sp: `Hvor stor er strålingstettheten i avstanden ${avst} fra lampa?`, symbol: "I", svar: I, enhet: "W/m²", sif: 2,
          losning: [`I = P/(4πr²) = ${P.t} W / (4π · (${avst.t} m)²) = ${ME(I, 2, "W/m²")}`],
          feil: [[P / (4 * Math.PI * avst), "Avstanden skal kvadreres: I = P/(4πr²)."], [P / (Math.PI * avst * avst), "Lyset fordeler seg på en hel kuleflate med areal 4πr²."]] },
        { sp: "Du går dobbelt så langt bort fra lampa. Hva skjer med strålingstettheten?",
          valg: ["Den blir en firedel", "Den blir halvparten", "Den blir en åttedel", "Den blir den samme"],
          forklaring: "I = P/(4πr²). Dobbel avstand gir fire ganger så stort areal, så strålingstettheten blir en firedel." },
      ],
    };
  } });

  mal({ id: "sw6", tema: "straling", tittel: "Solarkonstanten lenger ute", nivaa: 2, lag(r, K) {
    const [navn, avst, sif] = r.velg([...PLANET.map(([n, a]) => [n, a, 3]),
      (() => { const a = r.tall(1.1, 9.9, 2); return [`En romsonde`, a * 1e11, 2]; })()]);
    const Sp = K.S * (R_JORD_SOL / avst) ** 2;
    const hvor = navn === "En romsonde" ? `En romsonde er ${T(avst, 2)} m fra sola.` : `${navn} er i middel ${T(avst, 3)} m fra sola.`;
    return {
      tekst: `${hvor} Solarkonstanten ved jorda er ${K.S} W/m², og jorda er ${T(R_JORD_SOL, 3)} m fra sola.`,
      deler: [
        { sp: `Hvor stor er strålingstettheten fra sola ${navn === "En romsonde" ? "ved romsonden" : `ved ${navn}`}?`, symbol: "S", svar: Sp, enhet: "W/m²", sif,
          hint: "Strålingstettheten er omvendt proporsjonal med kvadratet av avstanden.",
          losning: [`S = ${K.S} W/m² · (${T(R_JORD_SOL, 3)} m / ${T(avst, sif)} m)² = ${ME(Sp, sif, "W/m²")}`],
          feil: [[K.S * (R_JORD_SOL / avst), "Strålingstettheten avtar med kvadratet av avstanden."], [K.S * (avst / R_JORD_SOL) ** 2, "Strålingstettheten blir mindre lenger ut: forholdet er (r<sub>jord</sub>/r)²."]] },
      ],
    };
  } });

  // ---------- Jordas strålingsbalanse ----------
  mal({ id: "eb1", tema: "energibalanse", tittel: "Jordas temperatur uten drivhuseffekt", nivaa: 2, lag(r, K) {
    const a1 = r.tall(0.250, 0.400, 3), a2 = r.tall(a1 - 0.050, a1 - 0.010, 3);
    const T1 = likevekt(K.S, a1, K), T2 = likevekt(K.S, a2, K);
    return {
      tekst: `Solarkonstanten er ${K.S} W/m². Regn med at jorda har albedo ${a1.t}, og at den stråler som et svart legeme uten drivhuseffekt.`,
      deler: [
        { sp: "Finn temperaturen ved jordoverflaten.", symbol: "T", svar: T1, enhet: "K", sif: 3, temp: "abs",
          hint: "Innstrålt effekt (1 − α)S · πR² er lik utstrålt effekt σT⁴ · 4πR².",
          losning: [`(1 − α)S · πR² = σT⁴ · 4πR² gir T⁴ = (1 − α)S/(4σ)`, `T = ((1 − ${a1.t}) · ${K.S} W/m² / (4 · 5,67 · 10⁻⁸ W/(m² K⁴)))<sup>1/4</sup> = ${ME(T1, 3, "K")}`],
          feil: [[likevekt(4 * K.S, a1, K), "Jorda tar imot stråling på tverrsnittet πR², men stråler ut fra hele overflaten 4πR²."], [likevekt(K.S, 0, K), "Ta med albedoen: bare (1 − α) av strålingen blir tatt opp."], [likevekt(K.S, 1 - a1, K), "Andelen som blir tatt opp, er 1 − α."]] },
        { sp: `Is og snø smelter, så albedoen blir ${a2.t}. Hva blir den nye temperaturen?`, symbol: "T", svar: T2, enhet: "K", sif: 3, temp: "abs",
          losning: [`T = ((1 − ${a2.t}) · ${K.S} W/m² / (4 · 5,67 · 10⁻⁸ W/(m² K⁴)))<sup>1/4</sup> = ${ME(T2, 3, "K")}`, "Mindre albedo betyr at jorda tar opp mer stråling, så temperaturen øker."],
          feil: [[likevekt(4 * K.S, a2, K), "Jorda tar imot stråling på tverrsnittet πR², men stråler ut fra hele overflaten 4πR²."]] },
        { sp: "Den målte middeltemperaturen ved jordoverflaten er omtrent 288 K. Hva er hovedgrunnen til at den er høyere enn det du regnet ut?",
          valg: ["Drivhusgasser i atmosfæren tar opp varmestråling fra jorda og sender noe av den tilbake", "Jorda har varme inne i seg fra da den ble dannet", "Sola stråler mer enn solarkonstanten sier", "Albedoen til jorda er egentlig mye større"],
          forklaring: "Drivhusgasser som vanndamp og CO₂ tar opp infrarød stråling fra jordoverflaten og sender noe av den tilbake. Det gir drivhuseffekten." },
      ],
    };
  } });

  mal({ id: "eb2", tema: "energibalanse", tittel: "Temperaturen på Mars", nivaa: 2, lag(r, K) {
    const alfa = r.tall(0.150, 0.300, 3), rM = 2.28e11;
    const S = K.S * (R_JORD_SOL / rM) ** 2, Tm = likevekt(S, alfa, K);
    return {
      tekst: `Mars er i middel ${T(rM, 3)} m fra sola, og jorda er ${T(R_JORD_SOL, 3)} m fra sola. Solarkonstanten ved jorda er ${K.S} W/m². Mars har albedo ${alfa.t} og nesten ingen atmosfære.`,
      deler: [
        { sp: "Hvor stor er strålingstettheten fra sola ved Mars?", symbol: "S", svar: S, enhet: "W/m²", sif: 3,
          losning: [`S = ${K.S} W/m² · (${T(R_JORD_SOL, 3)} m / ${T(rM, 3)} m)² = ${ME(S, 3, "W/m²")}`],
          feil: [[K.S * (R_JORD_SOL / rM), "Strålingstettheten avtar med kvadratet av avstanden."]] },
        { sp: "Finn middeltemperaturen ved overflaten på Mars.", symbol: "T", svar: Tm, enhet: "K", sif: 3, temp: "abs",
          hint: "Bruk strålingsbalansen (1 − α)S · πR² = σT⁴ · 4πR² med strålingstettheten ved Mars.",
          losning: [`T = ((1 − α)S/(4σ))<sup>1/4</sup> = ((1 − ${alfa.t}) · ${T(S, 3)} W/m² / (4 · 5,67 · 10⁻⁸ W/(m² K⁴)))<sup>1/4</sup> = ${ME(Tm, 3, "K")}`],
          feil: [[likevekt(K.S, alfa, K), "Bruk strålingstettheten ved Mars, ikke ved jorda."], [likevekt(4 * S, alfa, K), "Mars tar imot stråling på tverrsnittet πR², men stråler ut fra hele overflaten 4πR²."]] },
      ],
    };
  } });

  mal({ id: "eb3", tema: "energibalanse", tittel: "Effekten jorda tar opp", nivaa: 1, lag(r, K) {
    const alfa = r.tall(0.25, 0.35, 2);
    const Pinn = K.S * Math.PI * R_JORD ** 2, Popp = (1 - alfa) * Pinn, snitt = ((1 - alfa) * K.S) / 4;
    return {
      tekst: `Solarkonstanten er ${K.S} W/m², og jorda har radius ${T(R_JORD, 3)} m og albedo ${alfa.t}.`,
      deler: [
        { sp: "Hvor stor effekt fra sola tar jorda opp?", symbol: "P", svar: Popp, enhet: "W", sif: 2,
          hint: "Sett fra sola ser jorda ut som en sirkelskive med areal πR². Albedoen er den delen som blir reflektert.",
          losning: [`Effekten som treffer jorda, er S · πR² = ${K.S} W/m² · π · (${T(R_JORD, 3)} m)² = ${T(Pinn, 3)} W`, `P = (1 − α) · S · πR² = (1 − ${alfa.t}) · ${T(Pinn, 3)} W = ${ME(Popp, 2, "W")}`],
          feil: [[alfa * Pinn, "Albedoen er den delen som blir reflektert. Jorda tar opp 1 − α."], [Pinn, "Ta med albedoen: bare (1 − α) av strålingen blir tatt opp."], [4 * Popp, "Strålingen treffer tverrsnittet πR², ikke hele overflaten."]] },
        { sp: "Hvor stor er den opptatte effekten per kvadratmeter av hele jordoverflaten, i gjennomsnitt?", symbol: "I", svar: snitt, enhet: "W/m²", sif: 2,
          losning: [`I = P/(4πR²) = (1 − α)S/4 = (1 − ${alfa.t}) · ${K.S} W/m² / 4 = ${ME(snitt, 2, "W/m²")}`],
          feil: [[(1 - alfa) * K.S, "Effekten fordeler seg på hele overflaten 4πR², som er fire ganger så stor som tverrsnittet."]] },
        { sp: "Hva skjer med temperaturen på jorda hvis albedoen øker (og alt annet er likt)?",
          valg: ["Den synker", "Den øker", "Den blir den samme", "Den avhenger bare av drivhusgassene"],
          forklaring: "Større albedo betyr at mer av sollyset blir reflektert. Jorda tar opp mindre effekt, og likevektstemperaturen blir lavere." },
      ],
    };
  } });

  mal({ id: "eb4", tema: "energibalanse", tittel: "Albedo fra temperaturen", nivaa: 3, lag(r, K) {
    const S = r.tall(400, 990, 3, "W/m²"), Tk = r.heltall(200, 280, "K");
    const alfa = 1 - (4 * K.sigma * Tk ** 4) / S;
    r.krev(alfa > 0.08 && alfa < 0.8);
    return {
      tekst: `Strålingstettheten fra stjernen ved en planet uten atmosfære er ${S}. Middeltemperaturen ved overflaten er ${Tk}.`,
      deler: [
        { sp: "Hvor stor er albedoen til planeten?", symbol: "α", svar: alfa, enhet: "ingen enhet", sif: 2,
          hint: "Bruk strålingsbalansen (1 − α)S · πR² = σT⁴ · 4πR², og løs for α.",
          losning: [`(1 − α)S = 4σT⁴ gir α = 1 − 4σT⁴/S`, `α = 1 − 4 · 5,67 · 10⁻⁸ W/(m² K⁴) · (${Tk.t} K)⁴ / ${S.t} W/m² = ${T(alfa, 2)}`],
          feil: [[1 - (K.sigma * Tk ** 4) / S, "Planeten tar imot stråling på tverrsnittet πR², men stråler ut fra hele overflaten 4πR²."], [(4 * K.sigma * Tk ** 4) / S, "Det er den delen som blir tatt opp. Albedoen er den delen som blir reflektert."]] },
      ],
    };
  } });
})();
