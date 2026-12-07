// Oppgavemaler i Fysikk 2: bevegelse og krefter i to dimensjoner, og sirkelbevegelse. Se js/oppgaver/motor.js.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const FIG = OPPG_FIGUR;
  const RAD = Math.PI / 180, grader = (x) => x / RAD;
  const sin = (v) => Math.sin(v * RAD), cos = (v) => Math.cos(v * RAD), tan = (v) => Math.tan(v * RAD);
  const vinkler = (fra, til, steg = 5) => Array.from({ length: Math.floor((til - fra) / steg) + 1 }, (_, i) => fra + i * steg);
  const RADIANER = "Kalkulatoren står i radianer. Still den til grader.";

  // ---------- Krefter i to dimensjoner ----------
  mal({ id: "k2d1", tema: "krefter-2d", tittel: "Kraftsum og akselerasjon i planet", nivaa: 1, lag(r, K) {
    const F1 = r.tall(2.0, 20, 2, "N"), F2 = r.tall(2.0, 20, 2, "N"), m = r.tall(0.50, 5.0, 2, "kg");
    r.krev(Math.abs(F1 - F2) > 0.15 * F1);
    const F = Math.hypot(F1, F2), v = grader(Math.atan(F2 / F1)), a = F / m;
    return {
      tekst: `En puck med masse ${m} ligger på glatt is. To personer drar i den med vannrette krefter: F₁ = ${F1} mot øst og F₂ = ${F2} mot nord. Se bort fra friksjon.`,
      deler: [
        { sp: "Hvor stor er kraftsummen på pucken?", symbol: "ΣF", svar: F, enhet: "N", sif: 2,
          losning: [`Kreftene står vinkelrett på hverandre: ΣF = √(F₁² + F₂²) = √((${F1.t} N)² + (${F2.t} N)²) = ${ME(F, 2, "N")}`],
          feil: [[F1 + F2, "Kreftene har ulik retning, så du kan ikke legge sammen tallverdiene. Bruk Pytagoras."], [Math.abs(F1 - F2), "Kreftene står vinkelrett på hverandre. Bruk Pytagoras."]] },
        { sp: "Hvor stor vinkel danner kraftsummen med østretningen?", symbol: "α", svar: v, enhet: "°", sif: 2,
          losning: [`tan α = F₂/F₁ = ${F2.t}/${F1.t} gir α = ${T(v, 2)}° nord for øst`],
          feil: [[90 - v, "Det er vinkelen med nordretningen. tan α = F₂/F₁ gir vinkelen med F₁ (øst)."], [Math.atan(F2 / F1), RADIANER]] },
        { sp: "Hvor stor akselerasjon får pucken?", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`a = ΣF/m = ${T(F, 3)} N / ${m.t} kg = ${ME(a, 2, "m/s²")}`, "Akselerasjonen har samme retning som kraftsummen."],
          feil: [[(F1 + F2) / m, "Kraftsummen er ikke F₁ + F₂ når kreftene har ulik retning."]] },
      ],
    };
  } });

  mal({ id: "k2d2", tema: "krefter-2d", tittel: "To krefter med vinkel mellom", nivaa: 2, lag(r) {
    const F1 = r.tall(10, 50, 2, "N"), F2 = r.tall(10, 50, 2, "N"), th = r.velg(vinkler(30, 150, 10).filter((x) => x !== 90));
    const Fx = F1 + F2 * cos(th), Fy = F2 * sin(th), F = Math.hypot(Fx, Fy);
    let v = grader(Math.atan2(Fy, Fx));
    return {
      tekst: `To krefter virker på det samme punktet. F₁ = ${F1} peker langs x-aksen, og F₂ = ${F2} danner vinkelen ${th}° med F₁.`,
      deler: [
        { sp: "Hvor stor er kraftsummen?", symbol: "ΣF", svar: F, enhet: "N", sif: 2,
          hint: "Dekomponer F₂ i en x-komponent og en y-komponent, og legg sammen komponentene.",
          losning: [`ΣF<sub>x</sub> = F₁ + F₂ cos ${th}° = ${F1.t} N + ${F2.t} N · cos ${th}° = ${T(Fx, 3)} N`, `ΣF<sub>y</sub> = F₂ sin ${th}° = ${T(Fy, 3)} N`, `ΣF = √(ΣF<sub>x</sub>² + ΣF<sub>y</sub>²) = ${ME(F, 2, "N")}`],
          feil: [[F1 + F2, "Kreftene har ulik retning. Legg sammen komponentene."], [Math.hypot(F1, F2), "Pytagoras gjelder bare når kreftene står vinkelrett på hverandre. Dekomponer F₂."], [Math.hypot(F1 + F2 * sin(th), F2 * cos(th)), "Du har byttet om sin og cos. Komponenten langs F₁ er F₂ cos θ."]] },
        { sp: "Hvor stor vinkel danner kraftsummen med F₁?", symbol: "α", svar: v, enhet: "°", sif: 2,
          losning: [`tan α = ΣF<sub>y</sub>/ΣF<sub>x</sub> = ${T(Fy, 3)}/${T(Fx, 3)} gir α = ${T(v, 2)}°`, ...(Fx < 0 ? ["ΣF<sub>x</sub> er negativ, så vinkelen er større enn 90°: legg til 180° til det kalkulatoren gir."] : [])],
          feil: [...(Fx < 0 ? [[v - 180, "ΣF<sub>x</sub> er negativ, så kraftsummen peker bakover. Vinkelen er større enn 90°."]] : []), [th / 2, "Kraftsummen ligger bare midt mellom kreftene når de er like store."]] },
      ],
    };
  } });

  mal({ id: "k2d3", tema: "krefter-2d", tittel: "Lodd i to snorer", nivaa: 2, lag(r, K) {
    const m = r.tall(1.0, 20, 2, "kg"), a = r.velg(vinkler(25, 65)), b = r.velg(vinkler(25, 65));
    r.krev(Math.abs(a - b) >= 10);
    const G = m * K.g, S1 = (G * cos(b)) / sin(a + b), S2 = (G * cos(a)) / sin(a + b);
    return {
      tekst: `Et lodd med masse ${m} henger i ro i to snorer som er festet i taket. Den venstre snora danner ${a}° med taket, og den høyre danner ${b}° med taket.`,
      figur: FIG.snorer({ a, b }),
      deler: [
        { sp: "Finn snorkraften i den venstre snora.", symbol: "S₁", svar: S1, enhet: "N", sif: 2,
          hint: "Loddet er i ro: kraftsummen er null både vannrett og loddrett.",
          losning: [`Vannrett: S₁ cos ${a}° = S₂ cos ${b}°`, `Loddrett: S₁ sin ${a}° + S₂ sin ${b}° = mg = ${T(G, 3)} N`, `Løser vi likningene, får vi S₁ = mg cos ${b}° / sin(${a}° + ${b}°) = ${ME(S1, 2, "N")}`],
          feil: [[G / (2 * sin(a)), "Snorene bærer ikke like mye hver når vinklene er ulike. Sett opp likninger for kraftsummen vannrett og loddrett."], [S2, "Det er kraften i den høyre snora."], [G / 2, "Snorene er skrå. Bare den loddrette komponenten av snorkreftene holder loddet oppe."]] },
        { sp: "Finn snorkraften i den høyre snora.", symbol: "S₂", svar: S2, enhet: "N", sif: 2,
          losning: [`S₂ = S₁ cos ${a}° / cos ${b}° = ${ME(S2, 2, "N")}`],
          feil: [[G / (2 * sin(b)), "Snorene bærer ikke like mye hver når vinklene er ulike."], [S1, "Det er kraften i den venstre snora."]] },
        { sp: "Hvilken snor har størst snorkraft?",
          valg: [a > b ? "Den venstre, som er brattest" : "Den høyre, som er brattest", a > b ? "Den høyre, som er slakest" : "Den venstre, som er slakest", "De er like store", "Det avhenger av massen til loddet"],
          forklaring: "Den bratteste snora tar mest av tyngden. Vannrett må komponentene være like store, og den slake snora har en stor vannrett komponent selv med liten snorkraft." },
      ],
    };
  } });

  mal({ id: "k2d4", tema: "krefter-2d", tittel: "Lampe på en vaier", nivaa: 2, lag(r, K) {
    const m = r.tall(2.0, 20, 2, "kg"), th = r.velg([5, 8, 10, 12, 15, 20, 25, 30]);
    const S = (m * K.g) / (2 * sin(th));
    return {
      tekst: `En gatelampe med masse ${m} henger midt på en vaier mellom to stolper. På hver side danner vaieren vinkelen ${th}° med vannrett.`,
      figur: FIG.snorer({ a: th, b: th, etikett: "m" }),
      deler: [
        { sp: "Hvor stor er snorkraften i vaieren?", symbol: "S", svar: S, enhet: "N", sif: 2,
          losning: [`Loddrett: 2S sin ${th}° = mg`, `S = mg/(2 sin ${th}°) = ${T(m * K.g, 3)} N / (2 · sin ${th}°) = ${ME(S, 2, "N")}`],
          feil: [[(m * K.g) / (2 * cos(th)), "Det er den loddrette komponenten som holder lampa oppe. Med vinkelen mot vannrett er den S sin θ."], [(m * K.g) / sin(th), "Begge sidene av vaieren holder lampa oppe: 2S sin θ = mg."], [(m * K.g) / 2, "Vaieren er nesten vannrett, så snorkraften må være mye større enn halve tyngden."]] },
        { sp: "Vaieren strammes, så vinkelen blir mindre. Hva skjer med snorkraften?",
          valg: ["Den blir større", "Den blir mindre", "Den blir den samme", "Den blir null"],
          forklaring: "S = mg/(2 sin θ). Når θ blir mindre, blir sin θ mindre, og snorkraften større. En helt vannrett vaier er umulig." },
      ],
    };
  } });

  mal({ id: "k2d5", tema: "krefter-2d", tittel: "Kloss holdt av en vannrett kraft", nivaa: 3, lag(r, K) {
    const m = r.tall(1.0, 10, 2, "kg"), v = r.velg(vinkler(15, 45));
    const G = m * K.g, F = G * tan(v), N = G / cos(v);
    return {
      tekst: `En kloss med masse ${m} ligger på et glatt skråplan med helningsvinkel ${v}°. Klossen holdes i ro av en vannrett kraft F. Se bort fra friksjon.`,
      figur: FIG.skraaplan({ vinkel: v, pil: "vannrett" }),
      deler: [
        { sp: "Hvor stor må kraften F være?", symbol: "F", svar: F, enhet: "N", sif: 2,
          hint: "Dekomponer både tyngden og F langs skråplanet.",
          losning: [`Langs planet: F cos ${v}° = mg sin ${v}°`, `F = mg tan ${v}° = ${T(G, 3)} N · tan ${v}° = ${ME(F, 2, "N")}`],
          feil: [[G * sin(v), "F er vannrett, ikke langs planet. Bare komponenten F cos α virker langs planet."], [G / tan(v), "F = mg tan α."], [G * cos(v), "Langs planet er tyngdekomponenten mg sin α, og komponenten av F er F cos α."]] },
        { sp: "Hvor stor er normalkraften fra skråplanet?", symbol: "N", svar: N, enhet: "N", sif: 2,
          losning: [`Vinkelrett på planet: N = mg cos ${v}° + F sin ${v}° = mg / cos ${v}° = ${ME(N, 2, "N")}`],
          feil: [[G * cos(v), "F har også en komponent inn mot planet: N = mg cos α + F sin α."], [G, "Normalkraften er vinkelrett på planet, ikke loddrett."]] },
      ],
    };
  } });

  // ---------- Arbeid fra en kraft som varierer ----------
  mal({ id: "va1", tema: "variabel-kraft", tittel: "Arbeid fra en F,x-graf", nivaa: 1, lag(r) {
    const x1 = r.velg([1, 2, 3]), x2 = x1 + r.velg([1, 2, 3]), F1 = r.velg([10, 20, 30, 40, 50]), m = r.tall(1.0, 9.0, 2, "kg");
    const W = 0.5 * F1 * x1 + F1 * (x2 - x1), v = Math.sqrt((2 * W) / m);
    return {
      tekst: `En vogn med masse ${m} står i ro på et vannrett underlag. Den blir dratt av en kraft i fartsretningen, og grafen viser kraften som funksjon av posisjonen. Se bort fra friksjon.`,
      figur: FIG.graf({ punkter: [[0, 0], [x1, F1], [x2, F1]], xMaks: 6, yMaks: F1 + 10, xSteg: 1, ySteg: 10, xEtikett: "x / m", yEtikett: "F / N",
        tekst: `F,x-graf: kraften øker jevnt fra 0 til ${F1} N fra x = 0 til ${x1} m, og er ${F1} N fram til x = ${x2} m.` }),
      deler: [
        { sp: `Hvor stort arbeid gjør kraften fra x = 0 til x = ${x2} m?`, symbol: "W", svar: W, enhet: "J", sif: 2,
          hint: "Arbeidet er arealet under F,x-grafen. Del arealet i en trekant og et rektangel.",
          losning: [`Trekant: ½ · ${x1} m · ${F1} N = ${T(0.5 * F1 * x1, 2)} J`, `Rektangel: ${x2 - x1} m · ${F1} N = ${T(F1 * (x2 - x1), 2)} J`, `W = ${ME(W, 2, "J")}`],
          feil: [[F1 * x2, `Kraften er ikke ${F1} N hele veien. Arealet av trekanten er ½ · grunnlinje · høyde.`], [0.5 * F1 * x2, "Grafen er ikke en trekant hele veien."]] },
        { sp: `Hvor stor fart har vogna i x = ${x2} m?`, symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`W = ½mv² gir v = √(2W/m) = √(2 · ${T(W, 2)} J / ${m.t} kg) = ${ME(v, 2, "m/s")}`],
          feil: [[W / m, "W = ½mv², så v = √(2W/m)."], [Math.sqrt(W / m), "W = ½mv², så v = √(2W/m)."]] },
      ],
    };
  } });

  mal({ id: "va2", tema: "variabel-kraft", tittel: "Arbeid mot en fjærkraft", nivaa: 1, lag(r) {
    const k = r.tall(100, 900, 3, "N/m"), x = r.tall(5.0, 30, 2, "cm");
    const xm = x / 100, W = 0.5 * k * xm * xm, W2 = 0.5 * k * 3 * xm * xm;
    return {
      tekst: `En fjær har fjærstivheten ${k}. Kraften som trengs for å strekke fjæra, er F = kx.`,
      deler: [
        { sp: `Hvor stort arbeid trengs for å strekke fjæra ${x} fra likevekt?`, symbol: "W", svar: W, enhet: "J", sif: 2,
          hint: "F,x-grafen er en rett linje gjennom origo. Arbeidet er arealet under den.",
          losning: [`W = ∫₀<sup>x</sup> kx dx = ½kx² = ½ · ${k.t} N/m · (${T(xm, 2)} m)² = ${ME(W, 2, "J")}`],
          feil: [[k * xm * xm, "Kraften øker fra 0 til kx, så arbeidet er arealet av en trekant: ½kx²."], [0.5 * k * x * x, "Regn om cm til m."]] },
        { sp: `Hvor stort ekstra arbeid trengs for å strekke fjæra videre til ${T(2 * x, 2)} cm?`, symbol: "W", svar: W2, enhet: "J", sif: 2,
          losning: [`W = ½k(x₂² − x₁²) = ½ · ${k.t} N/m · ((${T(2 * xm, 2)} m)² − (${T(xm, 2)} m)²) = ${ME(W2, 2, "J")}`],
          feil: [[W, "Kraften er større nå, så det andre stykket krever mer arbeid enn det første."], [4 * W, "Det er hele arbeidet fra likevekt. Trekk fra arbeidet på det første stykket."]] },
      ],
    };
  } });

  mal({ id: "va3", tema: "variabel-kraft", tittel: "Arbeid som integral", nivaa: 2, lag(r) {
    const a = r.tall(1.0, 9.0, 2), b = r.tall(1.0, 20, 2), x1 = r.tall(1.0, 5.0, 2, "m");
    const W = (a * x1 ** 3) / 3 + b * x1;
    return {
      tekst: `En kraft virker langs x-aksen og varierer med posisjonen: F(x) = ${a.t}x² + ${b.t}, der F er i newton og x i meter.`,
      deler: [
        { sp: `Hvor stort arbeid gjør kraften fra x = 0 til x = ${x1}?`, symbol: "W", svar: W, enhet: "J", sif: 2,
          losning: [`W = ∫₀<sup>${x1.t}</sup> (${a.t}x² + ${b.t}) dx = [${a.t}x³/3 + ${b.t}x]₀<sup>${x1.t}</sup>`, `W = ${a.t} · ${x1.t}³/3 + ${b.t} · ${x1.t} = ${ME(W, 2, "J")}`],
          feil: [[(a * x1 * x1 + b) * x1, "Kraften er ikke konstant. Integrer F(x) fra 0 til x."], [a * x1 ** 3 + b * x1, "Den antideriverte til x² er x³/3."]] },
      ],
    };
  } });

  // ---------- Kast ----------
  mal({ id: "ka1", tema: "kast", tittel: "Vannrett kast", nivaa: 1, lag(r, K) {
    const [tekst, h, v0] = r.velg([
      ["En kule triller ut over kanten av et bord", r.tall(0.70, 1.2, 2, "m"), r.tall(1.0, 4.0, 2, "m/s")],
      ["En stein kastes vannrett ut fra toppen av en klippe", r.tall(5.0, 40, 2, "m"), r.tall(5.0, 20, 2, "m/s")]]);
    const t = Math.sqrt((2 * h) / K.g), s = v0 * t, vy = K.g * t, v = Math.hypot(v0, vy);
    return {
      tekst: `${tekst} med farten ${v0}. Høyden over bakken er ${h}. Se bort fra luftmotstand.`,
      figur: FIG.kast({ vinkel: 0, h: true }),
      deler: [
        { sp: "Hvor lang tid tar det før den treffer bakken?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "Loddrett er startfarten null.",
          losning: [`Loddrett: h = ½gt² gir t = √(2h/g) = √(2 · ${h.t} m / 9,81 m/s²) = ${ME(t, 2, "s")}`],
          feil: [[(2 * h) / K.g, "h = ½gt² gir t = √(2h/g)."], [Math.sqrt(h / K.g), "h = ½gt² gir t = √(2h/g)."], [h / v0, "Den vannrette farten påvirker ikke falltiden."]] },
        { sp: "Hvor langt fra kanten treffer den bakken?", symbol: "x", svar: s, enhet: "m", sif: 2,
          losning: [`Vannrett er farten konstant: x = v₀t = ${v0.t} m/s · ${T(t, 3)} s = ${ME(s, 2, "m")}`],
          feil: [[0.5 * K.g * t * t, "Det er fallhøyden. Vannrett er farten konstant, x = v₀t."]] },
        { sp: "Hvor stor er farten når den treffer bakken?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`v<sub>y</sub> = gt = 9,81 m/s² · ${T(t, 3)} s = ${T(vy, 3)} m/s`, `v = √(v₀² + v<sub>y</sub>²) = ${ME(v, 2, "m/s")}`],
          feil: [[v0 + vy, "Fartskomponentene står vinkelrett på hverandre. Bruk Pytagoras."], [vy, "Det er bare den loddrette komponenten. Ta med den vannrette farten også."]] },
      ],
    };
  } });

  mal({ id: "ka2", tema: "kast", tittel: "Skrått kast fra bakken", nivaa: 2, lag(r, K) {
    const v0 = r.tall(10, 30, 2, "m/s"), a = r.velg(vinkler(20, 70).filter((x) => x !== 45));
    const vx = v0 * cos(a), vy = v0 * sin(a), t = (2 * vy) / K.g, H = (vy * vy) / (2 * K.g), L = vx * t;
    return {
      tekst: `En ball sparkes fra bakken med farten ${v0} i vinkelen ${a}° med bakken. Se bort fra luftmotstand.`,
      figur: FIG.kast({ vinkel: a }),
      deler: [
        { sp: "Hvor høyt kommer ballen?", symbol: "h", svar: H, enhet: "m", sif: 2,
          hint: "På toppen er den loddrette farten null.",
          losning: [`v<sub>0y</sub> = v₀ sin ${a}° = ${T(vy, 3)} m/s`, `På toppen er v<sub>y</sub> = 0: h = v<sub>0y</sub>²/(2g) = ${ME(H, 2, "m")}`],
          feil: [[(vx * vx) / (2 * K.g), "Du har byttet om sin og cos. Den loddrette startfarten er v₀ sin α."], [(v0 * v0) / (2 * K.g), "Bruk bare den loddrette komponenten av startfarten."]] },
        { sp: "Hvor lenge er ballen i lufta?", symbol: "t", svar: t, enhet: "s", sif: 2,
          losning: [`y = v<sub>0y</sub>t − ½gt² = 0 gir t = 2v<sub>0y</sub>/g = 2 · ${T(vy, 3)} m/s / 9,81 m/s² = ${ME(t, 2, "s")}`],
          feil: [[vy / K.g, "Det er tiden opp til toppen. Ballen bruker like lang tid ned igjen."], [(2 * vx) / K.g, "Du har byttet om sin og cos."]] },
        { sp: "Hvor langt unna lander ballen?", symbol: "x", svar: L, enhet: "m", sif: 2,
          losning: [`v<sub>0x</sub> = v₀ cos ${a}° = ${T(vx, 3)} m/s`, `x = v<sub>0x</sub>t = ${T(vx, 3)} m/s · ${T(t, 3)} s = ${ME(L, 2, "m")}`],
          feil: [[v0 * t, "Bruk den vannrette komponenten av startfarten: v₀ cos α."], [vy * t, "Du har brukt den loddrette farten. Vannrett er farten v₀ cos α."]] },
      ],
    };
  } });

  mal({ id: "ka3", tema: "kast", tittel: "Skrått kast fra en høyde", nivaa: 3, lag(r, K) {
    const v0 = r.tall(8.0, 25, 2, "m/s"), a = r.velg(vinkler(20, 60)), h = r.tall(5.0, 30, 2, "m");
    const vx = v0 * cos(a), vy = v0 * sin(a), t = (vy + Math.sqrt(vy * vy + 2 * K.g * h)) / K.g, L = vx * t, v = Math.sqrt(v0 * v0 + 2 * K.g * h);
    return {
      tekst: `En stein kastes fra toppen av en klippe som er ${h} høy. Startfarten er ${v0} i vinkelen ${a}° over vannrett. Bakken nedenfor er vannrett. Se bort fra luftmotstand.`,
      figur: FIG.kast({ vinkel: a, h: true }),
      deler: [
        { sp: "Hvor lang tid tar det før steinen treffer bakken?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "Sett y = −h (eller origo i bakken og y = 0), og løs andregradslikningen.",
          losning: [`Origo i kastpunktet og y-aksen oppover: −${h.t} = ${T(vy, 3)}t − ½ · 9,81t²`, `Den positive løsningen er t = ${ME(t, 2, "s")}`],
          feil: [[(2 * vy) / K.g, `Det er tiden til steinen er tilbake i samme høyde som kastpunktet. Den skal enda ${h} ned.`], [Math.sqrt((2 * h) / K.g), "Steinen har en loddrett startfart oppover. Ta med v₀ sin α."]] },
        { sp: "Hvor langt fra foten av klippen treffer steinen bakken?", symbol: "x", svar: L, enhet: "m", sif: 2,
          losning: [`x = v₀ cos ${a}° · t = ${T(vx, 3)} m/s · ${T(t, 3)} s = ${ME(L, 2, "m")}`],
          feil: [[v0 * t, "Bruk den vannrette komponenten av startfarten: v₀ cos α."]] },
        { sp: "Hvor stor er farten når steinen treffer bakken?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Bevaring av mekanisk energi gir svaret raskest.",
          losning: [`½mv² = ½mv₀² + mgh gir v = √(v₀² + 2gh) = √((${v0.t} m/s)² + 2 · 9,81 m/s² · ${h.t} m) = ${ME(v, 2, "m/s")}`],
          feil: [[v0 + Math.sqrt(2 * K.g * h), "Energiene legges sammen, ikke fartene: v = √(v₀² + 2gh)."], [Math.sqrt(2 * K.g * h), "Ta med startfarten: v = √(v₀² + 2gh)."]] },
      ],
    };
  } });

  mal({ id: "ka4", tema: "kast", tittel: "Treff målet", nivaa: 2, lag(r, K) {
    const h = r.tall(3.0, 12, 2, "m"), s = r.tall(3.0, 15, 2, "m");
    const t = Math.sqrt((2 * h) / K.g), v0 = s / t;
    return {
      tekst: `Du kaster en ball vannrett ut av et vindu ${h} over bakken. Ballen skal lande i en bøtte som står ${s} fra veggen. Se bort fra luftmotstand og størrelsen på bøtta.`,
      figur: FIG.kast({ vinkel: 0, h: true }),
      deler: [
        { sp: "Hvor stor må startfarten være?", symbol: "v₀", svar: v0, enhet: "m/s", sif: 2,
          hint: "Finn først falltiden.",
          losning: [`Falltid: t = √(2h/g) = √(2 · ${h.t} m / 9,81 m/s²) = ${T(t, 3)} s`, `v₀ = x/t = ${s.t} m / ${T(t, 3)} s = ${ME(v0, 2, "m/s")}`],
          feil: [[s * t, "x = v₀t gir v₀ = x/t."], [s / ((2 * h) / K.g), "Falltiden er t = √(2h/g)."], [s / Math.sqrt(h / K.g), "Falltiden er t = √(2h/g)."]] },
        { sp: "Du kaster med dobbelt så stor fart. Hva skjer med falltiden?",
          valg: ["Den blir den samme", "Den blir halvparten", "Den blir dobbelt så lang", "Den blir en firedel"],
          forklaring: "Den loddrette bevegelsen er uavhengig av den vannrette farten. Falltiden er √(2h/g) uansett, men ballen lander dobbelt så langt unna." },
      ],
    };
  } });

  mal({ id: "ka5", tema: "kast", tittel: "På toppen av banen", nivaa: 1, lag(r, K) {
    const v0 = r.tall(8.0, 30, 2, "m/s"), a = r.velg(vinkler(25, 70).filter((x) => x !== 45));
    const vt = v0 * cos(a), t = (v0 * sin(a)) / K.g;
    return {
      tekst: `En ball kastes med farten ${v0} i vinkelen ${a}° over vannrett. Se bort fra luftmotstand.`,
      figur: FIG.kast({ vinkel: a }),
      deler: [
        { sp: "Hvor stor er farten på toppen av banen?", symbol: "v", svar: vt, enhet: "m/s", sif: 2,
          losning: [`På toppen er v<sub>y</sub> = 0, mens v<sub>x</sub> er den samme hele tiden.`, `v = v₀ cos ${a}° = ${ME(vt, 2, "m/s")}`],
          feil: [[v0 * sin(a), "Du har byttet om sin og cos. Det er den vannrette komponenten som er igjen på toppen."], [v0, "Den loddrette delen av farten er borte på toppen."]] },
        { sp: "Hva er akselerasjonen på toppen av banen?",
          valg: ["9,81 m/s² loddrett nedover", "Null", "9,81 m/s² i fartsretningen", "Mindre enn 9,81 m/s² loddrett nedover"],
          forklaring: "Uten luftmotstand er tyngden den eneste kraften, så akselerasjonen er g nedover hele tiden, også på toppen." },
        { sp: "Hvor lang tid tar det før ballen er på toppen?", symbol: "t", svar: t, enhet: "s", sif: 2,
          losning: [`v<sub>y</sub> = v₀ sin ${a}° − gt = 0 gir t = ${T(v0 * sin(a), 3)} m/s / 9,81 m/s² = ${ME(t, 2, "s")}`],
          feil: [[(v0 * cos(a)) / K.g, "Du har byttet om sin og cos."], [v0 / K.g, "Bruk den loddrette komponenten av startfarten."]] },
      ],
    };
  } });

  mal({ id: "ka6", tema: "kast", tittel: "Posisjon og fart underveis", nivaa: 2, lag(r, K) {
    const v0 = r.tall(10, 30, 2, "m/s"), a = r.velg(vinkler(25, 65).filter((x) => x !== 45));
    const vx = v0 * cos(a), vy0 = v0 * sin(a), tl = (2 * vy0) / K.g;
    const t = r.tall(0.15 * tl, 0.85 * tl, 2, "s");
    const x = vx * t, y = vy0 * t - 0.5 * K.g * t * t, vy = vy0 - K.g * t, v = Math.hypot(vx, vy);
    r.krev(Math.abs(vy) > 0.15 * vx);
    return {
      tekst: `En ball kastes fra bakken med farten ${v0} i vinkelen ${a}° over vannrett. Se bort fra luftmotstand. Se på ballen ${t} etter kastet.`,
      deler: [
        { sp: "Hvor langt har ballen kommet vannrett?", symbol: "x", svar: x, enhet: "m", sif: 2,
          losning: [`x = v₀ cos ${a}° · t = ${T(vx, 3)} m/s · ${t.t} s = ${ME(x, 2, "m")}`],
          feil: [[v0 * t, "Bruk den vannrette komponenten av startfarten."], [vy0 * t, "Du har byttet om sin og cos."]] },
        { sp: "Hvor høyt over bakken er ballen?", symbol: "y", svar: y, enhet: "m", sif: 2,
          losning: [`y = v₀ sin ${a}° · t − ½gt² = ${T(vy0, 3)} m/s · ${t.t} s − ½ · 9,81 m/s² · (${t.t} s)² = ${ME(y, 2, "m")}`],
          feil: [[vy0 * t + 0.5 * K.g * t * t, "Tyngdeakselerasjonen peker nedover: y = v<sub>0y</sub>t − ½gt²."], [vy0 * t, "Ta med akselerasjonen: y = v<sub>0y</sub>t − ½gt²."]] },
        { sp: "Hvor stor er farten til ballen?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`v<sub>x</sub> = ${T(vx, 3)} m/s og v<sub>y</sub> = v<sub>0y</sub> − gt = ${T(vy, 3)} m/s`, `v = √(v<sub>x</sub>² + v<sub>y</sub>²) = ${ME(v, 2, "m/s")}`],
          feil: [[v0, "Farten endrer seg underveis. Regn ut v<sub>y</sub> = v<sub>0y</sub> − gt."], [Math.hypot(vx, vy0 + K.g * t), "Tyngdeakselerasjonen peker nedover: v<sub>y</sub> = v<sub>0y</sub> − gt."]] },
      ],
    };
  } });

  // ---------- Fart og akselerasjon som vektorer ----------
  mal({ id: "bv1", tema: "bevegelsesvektorer", tittel: "Forflytning og gjennomsnittsfart", nivaa: 1, lag(r) {
    const a = r.tall(2.0, 9.0, 2, "km"), b = r.tall(2.0, 9.0, 2, "km"), t = r.tall(0.50, 2.0, 2, "h");
    r.krev(Math.abs(a - b) > 0.5);
    const s = Math.hypot(a, b), vf = s / t, vb = (a + b) / t;
    return {
      tekst: `En båt kjører ${a} rett nordover og deretter ${b} rett østover. Hele turen tar ${t}.`,
      deler: [
        { sp: "Hvor stor er forflytningen til båten?", symbol: "|Δr|", svar: s * 1000, enhet: "m", sif: 2,
          losning: [`Forflytningen går rett fra start til mål: |Δr| = √(${a.t}² + ${b.t}²) km = ${ME(s * 1000, 2, "m")}`],
          feil: [[(a + b) * 1000, "Det er strekningen båten har kjørt. Forflytningen er avstanden rett fra start til mål."]] },
        { sp: "Hvor stor er gjennomsnittsfarten (som vektor)?", symbol: "|v̄|", svar: vf, enhet: "km/h", sif: 2,
          losning: [`v̄ = Δr/Δt, så |v̄| = ${T(s, 3)} km / ${t.t} h = ${ME(vf, 2, "km/h")}`],
          feil: [[vb, "Det er strekningen delt på tiden. Gjennomsnittsfarten som vektor bruker forflytningen."]] },
        { sp: "Hvor stor er gjennomsnittlig banefart (strekning delt på tid)?", symbol: "v̄", svar: vb, enhet: "km/h", sif: 2,
          losning: [`Strekningen er ${a.t} km + ${b.t} km = ${T(a + b, 2)} km. v̄ = ${T(a + b, 2)} km / ${t.t} h = ${ME(vb, 2, "km/h")}`],
          feil: [[vf, "Det er forflytningen delt på tiden. Her skal du bruke hele strekningen."]] },
      ],
    };
  } });

  mal({ id: "bv2", tema: "bevegelsesvektorer", tittel: "Akselerasjon når farten skifter retning", nivaa: 2, lag(r) {
    const v1 = r.tall(10, 30, 2, "m/s"), v2 = r.tall(10, 30, 2, "m/s"), dt = r.tall(3.0, 12, 2, "s");
    const dv = Math.hypot(v1, v2), a = dv / dt;
    return {
      tekst: `En bil kjører østover med farten ${v1}. ${dt} senere kjører den nordover med farten ${v2}.`,
      deler: [
        { sp: "Hvor stor er endringen i fart (som vektor)?", symbol: "|Δv|", svar: dv, enhet: "m/s", sif: 2,
          hint: "Δv = v₂ − v₁. Tegn vektorene: v₂ og −v₁ står vinkelrett på hverandre.",
          losning: [`Δv = v₂ − v₁, der v₁ peker mot øst og v₂ mot nord.`, `|Δv| = √(v₁² + v₂²) = √((${v1.t} m/s)² + (${v2.t} m/s)²) = ${ME(dv, 2, "m/s")}`],
          feil: [[Math.abs(v2 - v1), "Fartsretningen har også endret seg. Trekk vektorene fra hverandre: |Δv| = √(v₁² + v₂²)."], [v1 + v2, "Bruk Pytagoras, siden vektorene står vinkelrett på hverandre."]] },
        { sp: "Hvor stor er gjennomsnittsakselerasjonen?", symbol: "|ā|", svar: a, enhet: "m/s²", sif: 2,
          losning: [`|ā| = |Δv|/Δt = ${T(dv, 3)} m/s / ${dt.t} s = ${ME(a, 2, "m/s²")}`],
          feil: [[Math.abs(v2 - v1) / dt, "Fartsretningen har også endret seg, så endringen i fart er større enn forskjellen i tallverdi."]] },
        { sp: "En bil kjører gjennom en sving med konstant banefart. Har bilen akselerasjon?",
          valg: ["Ja, fordi fartsretningen endrer seg", "Nei, fordi banefarten er konstant", "Bare hvis svingen er dosert", "Bare hvis bilen bremser"],
          forklaring: "Akselerasjon er endring i fartsvektoren. Når retningen endrer seg, er det akselerasjon selv om banefarten er konstant." },
      ],
    };
  } });

  mal({ id: "bv3", tema: "bevegelsesvektorer", tittel: "Båt over en elv", nivaa: 2, lag(r) {
    const b = r.tall(20, 95, 2, "m"), u = r.tall(1.0, 5.0, 2, "m/s"), w = r.tall(0.50, 3.0, 2, "m/s");
    const v = Math.hypot(u, w), t = b / u, d = w * t;
    return {
      tekst: `En elv er ${b} bred og renner med farten ${w}. En båt kjører med farten ${u} i forhold til vannet, med baugen rett over elva.`,
      deler: [
        { sp: "Hvor stor er farten til båten i forhold til land?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`Fartene står vinkelrett på hverandre: v = √(${u.t}² + ${w.t}²) m/s = ${ME(v, 2, "m/s")}`],
          feil: [[u + w, "Fartene står vinkelrett på hverandre. Bruk Pytagoras."]] },
        { sp: "Hvor lang tid tar det å krysse elva?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "Bare fartskomponenten tvers over elva bringer båten over.",
          losning: [`Tvers over elva er farten ${u.t} m/s: t = ${b.t} m / ${u.t} m/s = ${ME(t, 2, "s")}`],
          feil: [[b / v, "Bare den delen av farten som går tvers over elva, bringer båten over. Strømmen fører båten nedover."]] },
        { sp: "Hvor langt nedover elva driver båten mens den krysser?", symbol: "s", svar: d, enhet: "m", sif: 2,
          losning: [`s = ${w.t} m/s · ${T(t, 3)} s = ${ME(d, 2, "m")}`],
          feil: [[(w * b) / v, "Bruk tiden det tar å krysse: t = bredde / farten tvers over elva."]] },
      ],
    };
  } });

  // Ledd i et polynom med fortegn: «− 1,5t²» eller «+ 4,0t»
  const ledd = (k, n, s, forst = false) => {
    const tekst = `${T(Math.abs(k), n)}${s}`;
    return forst ? (k < 0 ? "−" : "") + tekst : (k < 0 ? " − " : " + ") + tekst;
  };

  mal({ id: "bv4", tema: "bevegelsesvektorer", tittel: "Fart og akselerasjon fra posisjonsvektoren", nivaa: 2, lag(r) {
    const p = r.tall(1.0, 5.0, 2), q = r.tall(0.50, 4.0, 2) * r.velg([1, -1]), c = r.tall(1.0, 9.0, 2), t1 = r.tall(1.0, 4.0, 2, "s");
    const vx = p, vy = 2 * q * t1 + c, v = Math.hypot(vx, vy), a = 2 * Math.abs(q);
    r.krev(Math.abs(vy) > 0.3);
    const rt = `r⃗(t) = [${ledd(p, 2, "t", true)}, ${ledd(q, 2, "t²", true)}${ledd(c, 2, "t")}]`;
    return {
      tekst: `Posisjonen til en gjenstand er gitt ved ${rt}, der r er i meter og t i sekunder.`,
      deler: [
        { sp: `Hvor stor er farten ved t = ${t1}?`, symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Farten er den deriverte av posisjonsvektoren: v⃗(t) = r⃗′(t).",
          losning: [`v⃗(t) = r⃗′(t) = [${T(p, 2)}, ${ledd(2 * q, 2, "t", true)}${ledd(c, 2, "")}]`, `v⃗(${t1.t}) = [${T(vx, 2)}, ${T(vy, 3)}] m/s`, `v = √(${T(vx, 2)}² + ${T(vy, 3)}²) m/s = ${ME(v, 2, "m/s")}`],
          feil: [[Math.hypot(p, q * t1 + c), "Den deriverte av t² er 2t."], [Math.hypot(p * t1, q * t1 * t1 + c * t1), "Det er posisjonen. Farten er den deriverte av posisjonen."]] },
        { sp: "Hvor stor er akselerasjonen?", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`a⃗(t) = v⃗′(t) = [0, ${T(2 * q, 2)}] m/s², så a = ${ME(a, 2, "m/s²")}`, "Akselerasjonen er konstant."],
          feil: [[Math.abs(q), "Den deriverte av 2qt er 2q, så akselerasjonen er 2 · |q|."]] },
      ],
    };
  } });

  // ---------- Jevn sirkelbevegelse ----------
  mal({ id: "si1", tema: "sirkelbevegelse", tittel: "Karusell", nivaa: 1, lag(r) {
    const R = r.tall(2.0, 8.0, 2, "m"), T0 = r.tall(4.0, 15, 2, "s");
    const v = (2 * Math.PI * R) / T0, a = (v * v) / R, w = (2 * Math.PI) / T0;
    return {
      tekst: `Et barn sitter i en karusell ${R} fra sentrum. Karusellen går rundt én gang på ${T0}.`,
      deler: [
        { sp: "Hvor stor fart har barnet?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`v = 2πr/T = 2π · ${R.t} m / ${T0.t} s = ${ME(v, 2, "m/s")}`],
          feil: [[(Math.PI * R) / T0, "Omkretsen er 2πr."], [R / T0, "På én omløpstid går barnet hele omkretsen, 2πr."]] },
        { sp: "Hvor stor er sentripetalakselerasjonen?", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`a = v²/r = (${T(v, 3)} m/s)² / ${R.t} m = ${ME(a, 2, "m/s²")}`, `Eller a = 4π²r/T².`],
          feil: [[v / R, "a = v²/r. Farten skal kvadreres."], [v * v * R, "a = v²/r. Del på radien."]] },
        { sp: "Hvor stor er vinkelfarten?", symbol: "ω", svar: w, enhet: "rad/s", sif: 2,
          losning: [`ω = 2π/T = 2π / ${T0.t} s = ${ME(w, 2, "rad/s")}`, `Eller ω = v/r.`],
          feil: [[360 / T0, "Vinkelfarten måles i radianer per sekund. En hel runde er 2π rad."], [1 / T0, "Det er frekvensen (runder per sekund). En runde er 2π rad."]] },
      ],
    };
  } });

  mal({ id: "si2", tema: "sirkelbevegelse", tittel: "Sentrifuge", nivaa: 1, lag(r, K) {
    const R = r.tall(5.0, 15, 2, "cm"), n = r.tall(1.0, 9.0, 2);
    const T0 = 60 / (n * 1000), a = (4 * Math.PI ** 2 * (R / 100)) / (T0 * T0), ganger = a / K.g;
    return {
      tekst: `En sentrifuge går rundt ${T(n * 1000, 2)} ganger per minutt. Et prøverør står ${R} fra aksen.`,
      deler: [
        { sp: "Hvor stor er sentripetalakselerasjonen til prøverøret?", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Finn omløpstiden først.",
          losning: [`T = 60 s / ${T(n * 1000, 2)} = ${T(T0, 3)} s`, `a = 4π²r/T² = 4π² · ${T(R / 100, 2)} m / (${T(T0, 3)} s)² = ${ME(a, 2, "m/s²")}`],
          feil: [[(4 * Math.PI ** 2 * R) / (T0 * T0), "Regn om cm til m."], [a * 3600, "Omløpstiden er 60 s delt på antall runder per minutt."]] },
        { sp: "Hvor mange ganger tyngdeakselerasjonen er dette?", symbol: "a/g", svar: ganger, enhet: "ingen enhet", sif: 2,
          losning: [`a/g = ${T(a, 3)} m/s² / 9,81 m/s² = ${T(ganger, 2)}`],
          feil: [[a, "Del akselerasjonen på g = 9,81 m/s²."]] },
      ],
    };
  } });

  mal({ id: "si3", tema: "sirkelbevegelse", tittel: "Jordrotasjonen", nivaa: 1, lag(r) {
    const [sted, bredde] = r.velg([["et sted på ekvator", 0], ["Stavanger, på 59° nordlig bredde,", 59], ["Trondheim, på 63° nordlig bredde,", 63], ["Tromsø, på 70° nordlig bredde,", 70], ["et sted på 30° nordlig bredde", 30]]);
    const R = 6.37e6, rr = R * cos(bredde), T0 = 24 * 3600, v = (2 * Math.PI * rr) / T0, a = (v * v) / rr;
    return {
      tekst: `Jorda har radius ${T(R, 3)} m. Regn med at den roterer én gang rundt sin egen akse på 24,0 timer. Se på ${sted}.`,
      deler: [
        { sp: "Hvor stor fart har stedet på grunn av jordrotasjonen?", symbol: "v", svar: v, enhet: "m/s", sif: 3,
          hint: bredde ? "Stedet går i en sirkel rundt jordaksen med radius r = R cos(bredde)." : "Stedet går i en sirkel med radius lik jordradien.",
          losning: [...(bredde ? [`r = R cos ${bredde}° = ${T(rr, 3)} m`] : []), `v = 2πr/T = 2π · ${T(rr, 3)} m / ${T(T0, 3)} s = ${ME(v, 3, "m/s")}`],
          feil: [...(bredde ? [[(2 * Math.PI * R) / T0, "Stedet går i en sirkel rundt jordaksen, med radius R cos(bredde)."], [(2 * Math.PI * R * sin(bredde)) / T0, "Radien er R cos(bredde), ikke R sin(bredde)."]] : []), [(2 * Math.PI * rr) / 24, "Regn om timer til sekunder."]] },
        { sp: "Hvor stor er sentripetalakselerasjonen?", symbol: "a", svar: a, enhet: "m/s²", sif: 3,
          losning: [`a = v²/r = (${T(v, 3)} m/s)² / ${T(rr, 3)} m = ${ME(a, 3, "m/s²")}`],
          feil: [[v / rr, "a = v²/r."]] },
      ],
    };
  } });

  mal({ id: "si4", tema: "sirkelbevegelse", tittel: "Kule i snor på et bord", nivaa: 1, lag(r) {
    const m = r.tall(0.10, 0.90, 2, "kg"), R = r.tall(0.30, 1.5, 2, "m"), T0 = r.tall(0.50, 3.0, 2, "s");
    const S = (m * 4 * Math.PI ** 2 * R) / (T0 * T0);
    r.krev(S * 3 < 95 && S > 0.5);
    const Smax = r.tall(1.5 * S, 3 * S, 2, "N"), Tmin = 2 * Math.PI * Math.sqrt((m * R) / Smax);
    return {
      tekst: `En kule med masse ${m} er festet i en snor og går i en vannrett sirkel med radius ${R} på et glatt bord. Den går rundt én gang på ${T0}.`,
      deler: [
        { sp: "Hvor stor er snorkraften?", symbol: "S", svar: S, enhet: "N", sif: 2,
          losning: [`Snorkraften er kraftsummen inn mot sentrum: S = m · 4π²r/T² = ${m.t} kg · 4π² · ${R.t} m / (${T0.t} s)² = ${ME(S, 2, "N")}`],
          feil: [[(m * 2 * Math.PI * R) / T0, "Det er m · v. Snorkraften er mv²/r = m · 4π²r/T²."], [(m * 4 * Math.PI ** 2 * R) / T0, "Omløpstiden skal kvadreres."]] },
        { sp: `Snora ryker hvis snorkraften blir større enn ${Smax}. Hva er den korteste omløpstiden kula kan ha?`, symbol: "T", svar: Tmin, enhet: "s", sif: 2,
          losning: [`S = 4π²mr/T² gir T = 2π√(mr/S) = 2π√(${m.t} kg · ${R.t} m / ${Smax.t} N) = ${ME(Tmin, 2, "s")}`],
          feil: [[2 * Math.PI * ((m * R) / Smax), "Husk kvadratroten: T = 2π√(mr/S)."]] },
        { sp: "Snora ryker. Hvordan beveger kula seg etterpå?",
          valg: ["Rett fram langs tangenten til sirkelen", "Rett ut fra sentrum", "Inn mot sentrum", "Videre i den samme sirkelen"],
          forklaring: "Uten snorkraft er kraftsummen null, så kula fortsetter med konstant fart i den retningen den hadde, langs tangenten." },
      ],
    };
  } });

  mal({ id: "si5", tema: "sirkelbevegelse", tittel: "Sykkelhjul", nivaa: 1, lag(r) {
    const R = r.tall(0.30, 0.40, 2, "m"), vk = r.tall(10, 40, 2, "km/h");
    const v = vk / 3.6, w = v / R, T0 = (2 * Math.PI) / w;
    return {
      tekst: `En sykkel kjører med farten ${vk}. Hjulene har radius ${R} og ruller uten å gli.`,
      deler: [
        { sp: "Hvor stor er vinkelfarten til hjulene?", symbol: "ω", svar: w, enhet: "rad/s", sif: 2,
          hint: "Når hjulet ruller uten å gli, går et punkt på kanten med farten v i forhold til navet.",
          losning: [`v = ${vk.t}/3,6 m/s = ${T(v, 3)} m/s`, `ω = v/r = ${T(v, 3)} m/s / ${R.t} m = ${ME(w, 2, "rad/s")}`],
          feil: [[vk / R, "Regn om km/h til m/s."], [v * R, "v = ωr gir ω = v/r."]] },
        { sp: "Hvor lang tid bruker et hjul på én omdreining?", symbol: "T", svar: T0, enhet: "s", sif: 2,
          losning: [`T = 2π/ω = 2π / ${T(w, 3)} rad/s = ${ME(T0, 2, "s")}`],
          feil: [[1 / w, "En omdreining er 2π rad: T = 2π/ω."]] },
      ],
    };
  } });

  // ---------- Svinger og kjeglependel ----------
  mal({ id: "sv1", tema: "sving", tittel: "Største fart i en flat sving", nivaa: 1, lag(r, K) {
    const R = r.tall(20, 95, 2, "m"), mu = r.tall(0.30, 0.90, 2);
    const v = Math.sqrt(mu * K.g * R);
    return {
      tekst: `En bil kjører gjennom en flat sving med radius ${R}. Friksjonstallet mellom dekkene og vegen er ${mu.t}.`,
      deler: [
        { sp: "Hvor stor er den største farten bilen kan ha uten å skli?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`Friksjonen gir sentripetalkraften: μmg = mv²/r`, `v = √(μgr) = √(${mu.t} · 9,81 m/s² · ${R.t} m) = ${ME(v, 2, "m/s")} = ${T(v * 3.6, 2)} km/h`],
          feil: [[mu * K.g * R, "Husk kvadratroten: v = √(μgr)."], [Math.sqrt((K.g * R) / mu), "μmg = mv²/r gir v² = μgr."]] },
        { sp: "Hvilken kraft er sentripetalkraften på bilen?",
          valg: ["Den statiske friksjonskraften fra vegen", "Tyngdekraften", "Normalkraften", "Sentrifugalkraften"],
          forklaring: "Sentripetalkraften er ikke en egen kraft, men kraftsummen inn mot sentrum. I en flat sving er det friksjonen fra vegen som peker inn mot sentrum. Dekkene glir ikke, så friksjonen er statisk." },
      ],
    };
  } });

  mal({ id: "sv2", tema: "sving", tittel: "Minste friksjonstall", nivaa: 1, lag(r, K) {
    const vk = r.tall(30, 90, 2, "km/h"), R = r.tall(20, 95, 2, "m");
    const v = vk / 3.6, mu = (v * v) / (R * K.g);
    r.krev(mu > 0.1 && mu < 1.2);
    return {
      tekst: `En bil kjører med farten ${vk} gjennom en flat sving med radius ${R}.`,
      deler: [
        { sp: "Hvor stort må friksjonstallet minst være for at bilen ikke skal skli?", symbol: "μ", svar: mu, enhet: "ingen enhet", sif: 2,
          losning: [`v = ${T(v, 3)} m/s. μmg = mv²/r gir μ = v²/(rg) = (${T(v, 3)} m/s)² / (${R.t} m · 9,81 m/s²) = ${T(mu, 2)}`],
          feil: [[(vk * vk) / (R * K.g), "Regn om km/h til m/s."], [v / (R * K.g), "μ = v²/(rg). Farten skal kvadreres."]] },
      ],
    };
  } });

  mal({ id: "sv3", tema: "sving", tittel: "Dosert sving uten friksjon", nivaa: 2, lag(r, K) {
    const R = r.tall(100, 500, 3, "m"), vk = r.tall(50, 99, 2, "km/h"), m = r.tall(1.0, 2.0, 2, "tonn");
    const v = vk / 3.6, th = grader(Math.atan((v * v) / (R * K.g))), N = (m * 1000 * K.g) / cos(th);
    return {
      tekst: `En sving med radius ${R} skal doseres slik at en bil som kjører i ${vk}, ikke trenger friksjon for å komme rundt. Bilen har massen ${m}.`,
      figur: FIG.dosert({ vinkel: Math.round(th), etikett: "θ" }),
      deler: [
        { sp: "Hvor stor må doseringsvinkelen θ være?", symbol: "θ", svar: th, enhet: "°", sif: 2,
          hint: "Uten friksjon er det normalkraften som gir kraftsummen inn mot sentrum.",
          losning: [`Loddrett: N cos θ = mg. Inn mot sentrum: N sin θ = mv²/r.`, `tan θ = v²/(rg) = (${T(v, 3)} m/s)² / (${R.t} m · 9,81 m/s²) gir θ = ${T(th, 2)}°`],
          feil: [[90 - th, "tan θ = v²/(rg), ikke rg/v²."], [grader(Math.atan((vk * vk) / (R * K.g))), "Regn om km/h til m/s."], [Math.atan((v * v) / (R * K.g)), RADIANER]] },
        { sp: "Hvor stor er normalkraften på bilen?", symbol: "N", svar: N, enhet: "N", sif: 2,
          losning: [`N = mg/cos θ = ${T(m * 1000 * K.g, 3)} N / cos ${T(th, 3)}° = ${ME(N, 2, "N")}`],
          feil: [[m * 1000 * K.g * cos(th), "Her er N cos θ = mg, så N = mg/cos θ. Det er ikke som på et skråplan der klossen sklir."], [m * 1000 * K.g, "Normalkraften står vinkelrett på vegbanen og er større enn mg."]] },
      ],
    };
  } });

  mal({ id: "sv4", tema: "sving", tittel: "Riktig fart i en dosert sving", nivaa: 2, lag(r, K) {
    const th = r.velg(vinkler(8, 30, 2)), R = r.tall(100, 500, 3, "m");
    const v = Math.sqrt(K.g * R * tan(th));
    return {
      tekst: `En sving har radius ${R} og er dosert med vinkelen ${th}°. Vegen er glatt (is), så det er ingen friksjon.`,
      figur: FIG.dosert({ vinkel: th }),
      deler: [
        { sp: "Hvilken fart må bilene ha for å komme rundt svingen?", symbol: "v", svar: v, enhet: "m/s", sif: 3,
          losning: [`tan θ = v²/(rg) gir v = √(gr tan θ) = √(9,81 m/s² · ${R.t} m · tan ${th}°) = ${ME(v, 3, "m/s")} = ${T(v * 3.6, 3)} km/h`],
          feil: [[Math.sqrt(K.g * R * sin(th)), "Med N cos θ = mg og N sin θ = mv²/r blir v² = gr tan θ."], [Math.sqrt((K.g * R) / tan(th)), "tan θ = v²/(rg) gir v² = gr tan θ."], [K.g * R * tan(th), "Husk kvadratroten."]] },
        { sp: "En bil kjører saktere enn denne farten. Hva skjer på isen?",
          valg: ["Den sklir nedover mot innsiden av svingen", "Den sklir oppover mot utsiden av svingen", "Den kommer rundt uten problemer", "Den stopper"],
          forklaring: "Ved lavere fart er den vannrette komponenten av normalkraften større enn det som trengs for sirkelbevegelsen, så bilen sklir nedover mot sentrum." },
      ],
    };
  } });

  mal({ id: "sv5", tema: "sving", tittel: "Kjeglependel", nivaa: 2, lag(r, K) {
    const m = r.tall(0.10, 2.0, 2, "kg"), L = r.tall(0.50, 2.0, 2, "m"), th = r.velg(vinkler(15, 60));
    const S = (m * K.g) / cos(th), R = L * sin(th), v = Math.sqrt(K.g * R * tan(th)), T0 = (2 * Math.PI * R) / v;
    return {
      tekst: `En kule med masse ${m} henger i en snor med lengde ${L}. Kula går i en vannrett sirkel, og snora danner vinkelen ${th}° med loddlinja.`,
      figur: FIG.kjegle({ vinkel: th }),
      deler: [
        { sp: "Hvor stor er snorkraften?", symbol: "S", svar: S, enhet: "N", sif: 2,
          losning: [`Loddrett er kraftsummen null: S cos ${th}° = mg`, `S = mg/cos ${th}° = ${T(m * K.g, 3)} N / cos ${th}° = ${ME(S, 2, "N")}`],
          feil: [[m * K.g * cos(th), "Den loddrette komponenten av snorkraften, S cos θ, er lik mg. Da blir S = mg/cos θ."], [(m * K.g) / sin(th), "Vinkelen er målt fra loddlinja, så den loddrette komponenten er S cos θ."]] },
        { sp: "Hvor stor er farten til kula?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Radien i sirkelen er r = L sin θ. Den vannrette komponenten av snorkraften gir sentripetalkraften.",
          losning: [`r = L sin ${th}° = ${T(R, 3)} m`, `S sin θ = mv²/r og S cos θ = mg gir v² = gr tan θ`, `v = √(9,81 m/s² · ${T(R, 3)} m · tan ${th}°) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt(K.g * L * tan(th)), "Radien i sirkelen er L sin θ, ikke L."], [Math.sqrt(K.g * R / tan(th)), "v² = gr tan θ."]] },
        { sp: "Hvor lang er omløpstiden?", symbol: "T", svar: T0, enhet: "s", sif: 2,
          losning: [`T = 2πr/v = 2π · ${T(R, 3)} m / ${T(v, 3)} m/s = ${ME(T0, 2, "s")}`],
          feil: [[(2 * Math.PI * L) / v, "Radien i sirkelen er L sin θ."], [2 * Math.PI * Math.sqrt(L / K.g), "Det er svingetiden til en vanlig pendel ved små utslag. Bruk T = 2πr/v."]] },
      ],
    };
  } });

  mal({ id: "sv6", tema: "sving", tittel: "Fly i sving", nivaa: 2, lag(r, K) {
    const vk = r.tall(200, 900, 3, "km/h"), th = r.velg(vinkler(15, 45));
    const v = vk / 3.6, R = (v * v) / (K.g * tan(th)), T0 = (2 * Math.PI * R) / v;
    return {
      tekst: `Et fly flyr med farten ${vk} i en vannrett sirkel. Vingene heller ${th}° med vannrett, og løftekraften står vinkelrett på vingene.`,
      deler: [
        { sp: "Hvor stor er radien i sirkelen?", symbol: "r", svar: R, enhet: "m", sif: 3,
          hint: "Løftekraften har en loddrett komponent som bærer flyet, og en vannrett komponent mot sentrum.",
          losning: [`L cos θ = mg og L sin θ = mv²/r gir tan θ = v²/(rg)`, `r = v²/(g tan θ) = (${T(v, 3)} m/s)² / (9,81 m/s² · tan ${th}°) = ${ME(R, 3, "m")}`],
          feil: [[(v * v * tan(th)) / K.g, "tan θ = v²/(rg) gir r = v²/(g tan θ)."], [(vk * vk) / (K.g * tan(th)), "Regn om km/h til m/s."], [(v * v) / (K.g * sin(th)), "Del likningene på hverandre: tan θ = v²/(rg)."]] },
        { sp: "Hvor lang tid bruker flyet på en hel sirkel?", symbol: "T", svar: T0, enhet: "s", sif: 3,
          losning: [`T = 2πr/v = 2π · ${T(R, 3)} m / ${T(v, 3)} m/s = ${ME(T0, 3, "s")}`],
          feil: [[R / v, "En hel sirkel er 2πr lang."]] },
      ],
    };
  } });

  // ---------- Loddrett sirkelbevegelse ----------
  mal({ id: "ls1", tema: "loddrett-sirkel", tittel: "Vogn på toppen av en loop", nivaa: 2, lag(r, K) {
    const m = r.tall(200, 900, 3, "kg"), R = r.tall(5.0, 15, 2, "m");
    const vmin = Math.sqrt(K.g * R), v = r.tall(1.15 * vmin, 1.8 * vmin, 2, "m/s");
    const N = m * ((v * v) / R - K.g);
    return {
      tekst: `En vogn med passasjerer har massen ${m} og kjører gjennom en loop med radius ${R} i en berg-og-dal-bane. På toppen av loopen er farten ${v}. Vogna er inne i loopen, så banen er over vogna på toppen.`,
      figur: FIG.loop({ type: "bane" }),
      deler: [
        { sp: "Hvor stor er normalkraften fra banen på vogna på toppen?", symbol: "N", svar: N, enhet: "N", sif: 2,
          hint: "På toppen peker både tyngden og normalkraften nedover, mot sentrum.",
          losning: [`Mot sentrum (nedover): N + mg = mv²/r`, `N = m(v²/r − g) = ${m.t} kg · ((${v.t} m/s)² / ${R.t} m − 9,81 m/s²) = ${ME(N, 2, "N")}`],
          feil: [[m * ((v * v) / R + K.g), "På toppen peker normalkraften nedover, mot sentrum, sammen med tyngden: N + mg = mv²/r."], [(m * v * v) / R, "Ta med tyngden. Den peker også mot sentrum på toppen."]] },
        { sp: "Hva er den minste farten vogna kan ha på toppen uten å miste kontakten med banen?", symbol: "v", svar: vmin, enhet: "m/s", sif: 2,
          losning: [`Den minste farten har vi når N = 0: mg = mv²/r gir v = √(gr) = √(9,81 m/s² · ${R.t} m) = ${ME(vmin, 2, "m/s")}`],
          feil: [[K.g * R, "Husk kvadratroten: v = √(gr)."], [Math.sqrt(2 * K.g * R), "Når N = 0 er mg = mv²/r, så v = √(gr)."]] },
      ],
    };
  } });

  mal({ id: "ls2", tema: "loddrett-sirkel", tittel: "Bil over en bakketopp", nivaa: 2, lag(r, K) {
    const m = r.tall(1.0, 2.0, 2, "tonn"), R = r.tall(20, 95, 2, "m");
    const vmax = Math.sqrt(K.g * R), vk = r.tall(0.4 * vmax * 3.6, 0.9 * vmax * 3.6, 2, "km/h");
    const v = vk / 3.6, N = m * 1000 * (K.g - (v * v) / R);
    return {
      tekst: `En bil med masse ${m} kjører over en bakketopp med farten ${vk}. Toppen er formet som en sirkelbue med radius ${R}.`,
      figur: FIG.bakketopp(),
      deler: [
        { sp: "Hvor stor er normalkraften på bilen på toppen?", symbol: "N", svar: N, enhet: "N", sif: 2,
          losning: [`v = ${T(v, 3)} m/s. Mot sentrum (nedover): mg − N = mv²/r`, `N = m(g − v²/r) = ${T(m * 1000, 2)} kg · (9,81 m/s² − (${T(v, 3)} m/s)² / ${R.t} m) = ${ME(N, 2, "N")}`],
          feil: [[m * 1000 * (K.g + (v * v) / R), "På toppen av en bakke peker normalkraften bort fra sentrum: mg − N = mv²/r."], [m * 1000 * K.g, "Bilen er i sirkelbevegelse, så kraftsummen er ikke null."], [m * 1000 * (K.g - (vk * vk) / R), "Regn om km/h til m/s."]] },
        { sp: "Ved hvilken fart blir bilen vektløs på toppen?", symbol: "v", svar: vmax, enhet: "m/s", sif: 2,
          losning: [`Vektløs: N = 0, så mg = mv²/r og v = √(gr) = √(9,81 m/s² · ${R.t} m) = ${ME(vmax, 2, "m/s")} = ${T(vmax * 3.6, 2)} km/h`],
          feil: [[K.g * R, "Husk kvadratroten."]] },
      ],
    };
  } });

  mal({ id: "ls3", tema: "loddrett-sirkel", tittel: "Bøtte som svinges", nivaa: 1, lag(r, K) {
    const R = r.tall(0.60, 1.2, 2, "m");
    const v = Math.sqrt(K.g * R), T0 = 2 * Math.PI * Math.sqrt(R / K.g);
    return {
      tekst: `Du svinger en bøtte med vann i en loddrett sirkel. Avstanden fra skulderen til vannet i bøtta er ${R}.`,
      figur: FIG.loop({ type: "botte" }),
      deler: [
        { sp: "Hvor stor må farten på toppen minst være for at vannet ikke skal renne ut?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`Ved den minste farten er tyngden alene nok til sentripetalkraften: mg = mv²/r`, `v = √(gr) = √(9,81 m/s² · ${R.t} m) = ${ME(v, 2, "m/s")}`],
          feil: [[K.g * R, "Husk kvadratroten."], [Math.sqrt(2 * K.g * R), "Ved minste fart er mg = mv²/r."]] },
        { sp: "Regn med at farten er den samme hele veien rundt. Hva er den lengste omløpstiden du kan ha?", symbol: "T", svar: T0, enhet: "s", sif: 2,
          losning: [`T = 2πr/v = 2π · ${R.t} m / ${T(v, 3)} m/s = ${ME(T0, 2, "s")}`],
          feil: [[R / v, "En runde er 2πr lang."]] },
        { sp: "Hvilke krefter virker på vannet på toppen når farten er akkurat den minste?",
          valg: ["Bare tyngdekraften", "Tyngdekraften og en kraft fra bøtta oppover", "Tyngdekraften og sentripetalkraften", "Ingen krefter"],
          forklaring: "Ved den minste farten er normalkraften fra bøtta null. Tyngden alene gir kraftsummen mot sentrum. Sentripetalkraften er ikke en egen kraft, men navnet på kraftsummen inn mot sentrum." },
      ],
    };
  } });

  mal({ id: "ls4", tema: "loddrett-sirkel", tittel: "Pendel i bunnen", nivaa: 2, lag(r, K) {
    const m = r.tall(0.10, 2.0, 2, "kg"), L = r.tall(0.50, 2.0, 2, "m"), th = r.velg(vinkler(20, 80, 10));
    const h = L * (1 - cos(th)), v = Math.sqrt(2 * K.g * h), S = m * K.g + (m * v * v) / L;
    return {
      tekst: `En kule med masse ${m} henger i en snor med lengde ${L}. Kula trekkes ut til snora danner ${th}° med loddlinja, og slippes. Se bort fra luftmotstand.`,
      figur: FIG.pendel({ vinkel: th }),
      deler: [
        { sp: "Hvor stor fart har kula i bunnen?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          hint: "Finn hvor mye høyere kula er når den slippes, og bruk bevaring av mekanisk energi.",
          losning: [`Høydeforskjell: h = L(1 − cos ${th}°) = ${T(h, 3)} m`, `mgh = ½mv² gir v = √(2gh) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt(2 * K.g * L), "Kula faller ikke hele snorlengden. Høydeforskjellen er L(1 − cos θ)."], [Math.sqrt(2 * K.g * L * cos(th)), "Høydeforskjellen er L(1 − cos θ)."]] },
        { sp: "Hvor stor er snorkraften når kula passerer bunnen?", symbol: "S", svar: S, enhet: "N", sif: 2,
          losning: [`Mot sentrum (oppover): S − mg = mv²/L`, `S = mg + mv²/L = ${T(m * K.g, 3)} N + ${m.t} kg · (${T(v, 3)} m/s)² / ${L.t} m = ${ME(S, 2, "N")}`],
          feil: [[m * K.g, "Kula er i sirkelbevegelse, så snorkraften må være større enn tyngden."], [(m * v * v) / L, "S − mg = mv²/L, så S = mg + mv²/L."], [m * K.g - (m * v * v) / L, "I bunnen er sentrum over kula, så S − mg = mv²/L."]] },
      ],
    };
  } });

  mal({ id: "ls5", tema: "loddrett-sirkel", tittel: "Loop fra en høyde", nivaa: 3, lag(r, K) {
    const R = r.tall(3.0, 10, 2, "m"), h = r.tall(2.7 * R, 4 * R, 2, "m"), m = r.tall(200, 900, 3, "kg");
    const v = Math.sqrt(2 * K.g * (h - 2 * R)), N = m * ((v * v) / R - K.g), hmin = 2.5 * R;
    return {
      tekst: `En vogn med masse ${m} starter i ro i høyden ${h} over bunnen av en loop med radius ${R}. Se bort fra friksjon og luftmotstand.`,
      figur: FIG.loop({ type: "bane" }),
      deler: [
        { sp: "Hvor stor fart har vogna på toppen av loopen?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`Toppen av loopen er 2r = ${T(2 * R, 2)} m over bunnen.`, `mgh = mg · 2r + ½mv² gir v = √(2g(h − 2r)) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt(2 * K.g * h), "Toppen av loopen er 2r over bunnen. Vogna har bare tapt høyden h − 2r."], [Math.sqrt(2 * K.g * (h - R)), "Toppen av loopen er 2r over bunnen, ikke r."]] },
        { sp: "Hvor stor er normalkraften på vogna på toppen?", symbol: "N", svar: N, enhet: "N", sif: 2,
          losning: [`N + mg = mv²/r gir N = m(v²/r − g) = ${ME(N, 2, "N")}`],
          feil: [[m * ((v * v) / R + K.g), "På toppen peker normalkraften nedover sammen med tyngden: N + mg = mv²/r."]] },
        { sp: "Hva er den minste starthøyden vogna kan ha for å komme rundt loopen?", symbol: "h", svar: hmin, enhet: "m", sif: 2,
          hint: "På toppen må farten minst være √(gr).",
          losning: [`Minste fart på toppen: v² = gr`, `mgh = mg · 2r + ½m · gr gir h = 2,5r = ${ME(hmin, 2, "m")}`],
          feil: [[2 * R, "Vogna må ha fart på toppen, ellers faller den ned. Farten må minst være √(gr)."], [3 * R, "Med v² = gr på toppen blir h = 2r + r/2 = 2,5r."]] },
      ],
    };
  } });

  mal({ id: "ls6", tema: "loddrett-sirkel", tittel: "Snorkraft på toppen og i bunnen", nivaa: 2, lag(r, K) {
    const m = r.tall(0.10, 0.90, 2, "kg"), R = r.tall(0.40, 1.2, 2, "m");
    const vmin = Math.sqrt(K.g * R), vt = r.tall(1.2 * vmin, 2 * vmin, 2, "m/s");
    const St = m * ((vt * vt) / R - K.g), vb = Math.sqrt(vt * vt + 4 * K.g * R), Sb = m * ((vb * vb) / R + K.g);
    return {
      tekst: `En kule med masse ${m} svinges i en loddrett sirkel i en snor med lengde ${R}. På toppen er farten ${vt}. Se bort fra luftmotstand.`,
      figur: FIG.loop({ type: "snor" }),
      deler: [
        { sp: "Hvor stor er snorkraften på toppen?", symbol: "S", svar: St, enhet: "N", sif: 2,
          losning: [`S + mg = mv²/r gir S = m(v²/r − g) = ${m.t} kg · ((${vt.t} m/s)² / ${R.t} m − 9,81 m/s²) = ${ME(St, 2, "N")}`],
          feil: [[m * ((vt * vt) / R + K.g), "På toppen peker både snorkraften og tyngden nedover, mot sentrum."]] },
        { sp: "Hvor stor er farten i bunnen?", symbol: "v", svar: vb, enhet: "m/s", sif: 2,
          losning: [`Bunnen er 2r lavere: ½mv<sub>b</sub>² = ½mv<sub>t</sub>² + mg · 2r`, `v<sub>b</sub> = √(v<sub>t</sub>² + 4gr) = ${ME(vb, 2, "m/s")}`],
          feil: [[vt, "Kula får mer fart på vei ned. Bruk bevaring av mekanisk energi."], [Math.sqrt(vt * vt + 2 * K.g * R), "Høydeforskjellen mellom toppen og bunnen er 2r."]] },
        { sp: "Hvor stor er snorkraften i bunnen?", symbol: "S", svar: Sb, enhet: "N", sif: 2,
          losning: [`S − mg = mv²/r gir S = m(v²/r + g) = ${ME(Sb, 2, "N")}`],
          feil: [[m * ((vb * vb) / R - K.g), "I bunnen peker snorkraften oppover mot sentrum og tyngden nedover: S − mg = mv²/r."]] },
      ],
    };
  } });

  mal({ id: "ls7", tema: "loddrett-sirkel", tittel: "Matematisk pendel", nivaa: 1, lag(r, K) {
    const L = r.tall(0.20, 2.0, 2, "m"), T1 = r.tall(1.0, 3.0, 2, "s");
    const T0 = 2 * Math.PI * Math.sqrt(L / K.g), L1 = K.g * (T1 / (2 * Math.PI)) ** 2;
    return {
      tekst: `En pendel består av et lite lodd i en lett snor. Utslagene er små.`,
      deler: [
        { sp: `Hvor stor er svingetiden når snora er ${L} lang?`, symbol: "T", svar: T0, enhet: "s", sif: 2,
          losning: [`T = 2π√(l/g) = 2π√(${L.t} m / 9,81 m/s²) = ${ME(T0, 2, "s")}`],
          feil: [[2 * Math.PI * Math.sqrt(K.g / L), "T = 2π√(l/g): lengden står over brøkstreken."], [2 * Math.PI * (L / K.g), "Husk kvadratroten."]] },
        { sp: `Hvor lang må snora være for at svingetiden skal bli ${T1}?`, symbol: "l", svar: L1, enhet: "m", sif: 2,
          losning: [`T = 2π√(l/g) gir l = g(T/2π)² = 9,81 m/s² · (${T1.t} s / 2π)² = ${ME(L1, 2, "m")}`],
          feil: [[K.g * (T1 / (2 * Math.PI)), "Løs for l: kvadrer begge sider, l = g(T/2π)²."]] },
        { sp: "Loddet byttes med et som er dobbelt så tungt. Hva skjer med svingetiden?",
          valg: ["Den blir den samme", "Den blir dobbelt så lang", "Den blir halvparten", "Den blir √2 ganger så lang"],
          forklaring: "Svingetiden T = 2π√(l/g) avhenger ikke av massen." },
      ],
    };
  } });
})();
