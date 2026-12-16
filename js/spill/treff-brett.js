// Treff målet (fysikklab.no/spill/treff-maalet): brettene.
//
// Hvert brett er en type med
//   gen(r)          trekker tallene (avrundet slik de vises) og returnerer p, eller null hvis tallene ikke passer
//   fasit(p)        riktig svar, eller en liste med flere riktige svar (for eksempel to vinkler)
//   tekst(p)        oppgaveteksten (HTML)
//   symbol, enhet   det eleven skal finne
//   losning(p)      løsningsforslaget, en liste med linjer (HTML)
//   scene(p, svar, foer)  animasjonen med elevens svar: { omr, T, tegn(d, t, foer) } i meter og sekunder (se js/spill/treff.js).
//                   foer = true betyr startbildet før skuddet. Det skal ikke avsløre svaret: ingen fart, vinkel, avstand
//                   eller vindusstørrelse som avhenger av riktig svar.
//   skisse(p)       (valgfri) verdien startbildet tegnes med i stedet for riktig svar, når figuren ellers ville vist svaret
//   info            (valgfri) kort teori i HTML, vises i en sammenleggbar boks under oppgaveteksten
//   utfall(p, svar) en kort tekst om hvordan det gikk, for eksempel «Ballen landet 0,8 m for kort.»
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. Testen i scratchpad sammenlikner dem.
// IKKE endre id-ene. De ligger i lagrede runder.
const TREFF = (() => {
  "use strict";
  const g = 9.81, RAD = Math.PI / 180;
  const sin = (v) => Math.sin(v * RAD), cos = (v) => Math.cos(v * RAD), tan = (v) => Math.tan(v * RAD);

  // 3.14159 → "3,14"
  const k = (x, d = 0) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace(".", ",").replace("-", "−");
  // Med tre gjeldende siffer (eller flere for store tall)
  function t3(x, n = 3) {
    if (!Number.isFinite(x)) return "–";
    if (x === 0) return "0";
    const e = Math.floor(Math.log10(Math.abs(x)));
    return k(x, Math.max(0, n - 1 - e));
  }

  // 438000 → "4,38 · 10⁵"
  const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  function vit(x, n = 3) {
    let ex = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** ex;
    if (Math.abs(Number(m.toFixed(n - 1))) >= 10) { m /= 10; ex++; }
    return `${k(m, n - 1)} · 10${ex < 0 ? "⁻" : ""}${String(Math.abs(ex)).split("").map((c) => SUP[c]).join("")}`;
  }
  // Som t3, men med tierpotens for veldig store og veldig små tall
  // Tall fra oppgaveteksten (måleverdier): minst tre gjeldende siffer, så et svar med tre gjeldende siffer alltid
  // havner innenfor 0,5 % og gir full pott. Tall med flere siffer (for eksempel 7,016003 u eller 1800 MW) vises som før.
  const desimaler = (x) => { let d = 0; while (d < 6 && Math.abs(Math.round(x * 10 ** d) - x * 10 ** d) > 1e-6 * Math.max(1, Math.abs(x) * 10 ** d)) d++; return d; };
  function sif(x, n = 3) {
    if (!Number.isFinite(x)) return "–";
    if (x === 0) return "0";
    const e = Math.floor(Math.log10(Math.abs(x)));
    return k(x, Math.max(0, n - 1 - e, desimaler(x)));
  }
  // Temperaturer i °C med minst én desimal (det er differansene som teller, og de får da tre gjeldende siffer)
  const grad = (x) => k(x, Math.max(1, desimaler(x)));
  const tall = (x, n = 3) => (Number.isFinite(x) && x !== 0 && (Math.abs(x) >= 1e6 || Math.abs(x) < 1e-3) ? vit(x, n) : t3(x, n));

  // Poeng for ett brett: 100 når svaret er innenfor 0,5 % av fasit, 0 ved 5 % eller mer, rett linje imellom.
  // Treff når avviket er høyst 2 %. Samme regel i fl_treff_poeng i spill.sql.
  function avvik(svar, fasit) {
    const f = [].concat(fasit);
    return Math.min(...f.map((x) => Math.abs(svar - x) / Math.abs(x)));
  }
  function poeng(svar, fasit) {
    const e = avvik(svar, fasit);
    if (!Number.isFinite(e)) return 0;
    if (e <= 0.005) return 100;
    if (e >= 0.05) return 0;
    return Math.round((100 * (0.05 - e)) / 0.045);
  }
  const TREFFGRENSE = 0.02;
  // Brett med flere svar (deler): fasit er én verdi per del. Poengene er snittet av delene, og det er treff når alle
  // delene er treff. Retning gis med fortegn, så feil retning gir minst 200 % avvik og 0 poeng for den delen.
  const poengDeler = (svar, fasit) => Math.round(fasit.reduce((a, f, i) => a + poeng(svar[i], f), 0) / fasit.length);
  const treffDeler = (svar, fasit) => fasit.every((f, i) => avvik(svar[i], f) <= TREFFGRENSE);

  // Bevegelse med konstant akselerasjon langs en akse
  const pos = (x0, v0, a, t) => x0 + v0 * t + 0.5 * a * t * t;

  // Kort teori om fjærer (T.info). Står ikke i alle læreverk, så brettene med fjær viser den (Fjærkanonen, Katapulten).
  const FJAERINFO =
    "<p><strong>Fjærkraft.</strong> Jo mer du trykker sammen (eller strekker) en fjær, jo hardere skyver den tilbake. For de fleste fjærer er kraften proporsjonal med sammentrykningen <i>x</i>: <strong><i>F</i> = <i>kx</i></strong> (Hookes lov). Fjærkonstanten <i>k</i> (også kalt fjærstivheten) måles i N/m og forteller hvor stiv fjæra er. En fjær med <i>k</i> = 2000 N/m trenger en kraft på 2000 N for å trykkes sammen 1 m.</p>" +
    "<p><strong>Fjærenergi.</strong> Arbeidet du gjør når du trykker sammen fjæra, lagres som elastisk potensiell energi. Kraften vokser jevnt fra 0 til <i>kx</i>, så arbeidet er arealet av trekanten under <i>F</i>–<i>x</i>-grafen: <strong><i>E</i><sub>p</sub> = ½<i>kx</i>²</strong>. Når fjæra slippes, blir denne energien til bevegelsesenergi, som igjen kan bli potensiell energi i tyngdefeltet.</p>" +
    "<p>Legg merke til kvadratet: trykker du fjæra dobbelt så langt sammen, lagrer den fire ganger så mye energi.</p>";

  const TYPER = {
    // ---------------------------------------------------------------- Fysikk 1
    ballong: {
      navn: "Ballongen",
      gen: (r) => ({ h: r.tall(5, 30, 1) }),
      fasit: (p) => Math.sqrt(2 * g * p.h),
      symbol: "v₀", enhet: "m/s",
      tekst: (p) => `En ballong henger stille ${sif(p.h)} m over bakken. Du skyter en ball rett opp fra bakken, rett under ballongen. Ballen skal akkurat nå opp til ballongen og snu der. Hvor stor startfart må ballen ha? Se bort fra luftmotstand.`,
      losning: (p) => ["I toppunktet er farten null. Bevegelseslikningen v² − v₀² = 2as med v = 0 og a = −g gir v₀ = √(2gh).", `v₀ = √(2 · 9,81 m/s² · ${sif(p.h)} m) = ${t3(TYPER.ballong.fasit(p))} m/s`],
      scene(p, v) {
        const top = (v * v) / (2 * g), H = Math.max(p.h, Math.min(top, 3 * p.h)) * 1.15;
        const T = Math.min(v / g, Math.sqrt((2 * H) / g) + 0.5);
        return {
          omr: { x0: -0.35 * H, x1: 0.35 * H, y0: 0, y1: H }, T,
          tegn(d, t) {
            d.bakke(-H, H);
            const y = pos(0, v, -g, Math.min(t, T));
            d.ballong(0, p.h, Math.abs(y - p.h) < 0.02 * p.h && t >= T);
            d.strek(0.12 * H, 0, 0.12 * H, p.h, `${sif(p.h)} m`);
            d.kule(0, y);
          },
        };
      },
      utfall: (p, v) => { const top = (v * v) / (2 * g), dy = top - p.h; return Math.abs(dy) < 0.012 * p.h ? "Ballen snudde akkurat ved ballongen." : `Ballen snudde ${t3(Math.abs(dy), 2)} m ${dy > 0 ? "over" : "under"} ballongen.`; },
    },

    brems: {
      navn: "Stopp ved streken",
      gen: (r) => { const p = { v: r.heltall(40, 110), s: r.heltall(25, 90) }, a = (p.v / 3.6) ** 2 / (2 * p.s); return a >= 1.5 && a <= 9 ? p : null; },
      fasit: (p) => (p.v / 3.6) ** 2 / (2 * p.s),
      symbol: "a", enhet: "m/s²",
      tekst: (p) => `En bil kjører med farten ${sif(p.v)} km/h. Når bilen er ${sif(p.s)} m fra en stopplinje, begynner sjåføren å bremse. Hvor stor må akselerasjonen være (regnet positiv) for at bilen skal stoppe akkurat ved linja? Regn akselerasjonen som konstant.`,
      losning: (p) => [`Farten i m/s: v₀ = ${sif(p.v)} km/h / 3,6 = ${t3(p.v / 3.6)} m/s`, "v² − v₀² = 2as med v = 0 gir a = v₀²/(2s) (størrelsen).", `a = (${t3(p.v / 3.6)} m/s)² / (2 · ${sif(p.s)} m) = ${t3(TYPER.brems.fasit(p))} m/s²`],
      scene(p, a) {
        const v0 = p.v / 3.6, stopp = (v0 * v0) / (2 * a), x1 = Math.min(Math.max(p.s, stopp), 2.5 * p.s) * 1.12 + 5;
        const T = Math.min(v0 / a, 12);
        return {
          omr: { x0: -8, x1, y0: -2, y1: Math.max(6, (x1 + 8) / 6) }, T,
          tegn(d, t) {
            d.bakke(-20, x1 + 20);
            d.stopplinje(p.s);
            d.strek(0, -1.2, p.s, -1.2, `${sif(p.s)} m`);
            d.bil(Math.min(pos(0, v0, -a, Math.min(t, T)), x1 + 10), 0);
          },
        };
      },
      utfall: (p, a) => { const v0 = p.v / 3.6, dx = (v0 * v0) / (2 * a) - p.s; return Math.abs(dx) < 0.005 * p.s ? "Bilen stoppet akkurat ved linja." : `Bilen stoppet ${t3(Math.abs(dx), 2)} m ${dx > 0 ? "etter" : "før"} linja.`; },
    },

    slipp: {
      navn: "Slipp ballen i vogna",
      gen: (r) => ({ h: r.tall(1, 5, 1), u: r.tall(1, 4, 1) }),
      fasit: (p) => p.u * Math.sqrt((2 * p.h) / g),
      symbol: "x", enhet: "m",
      skisse: (p) => 0.8 * p.h,   // startbildet skal ikke vise vogna i riktig avstand
      tekst: (p) => `Du holder en ball ${sif(p.h)} m over et gulv. En vogn kommer kjørende mot deg med konstant fart ${sif(p.u)} m/s. Ballen skal lande midt i vogna. Hvor langt unna (vannrett) må midten av vogna være når du slipper ballen? Se bort fra luftmotstand og høyden på vogna.`,
      losning: (p) => { const tf = Math.sqrt((2 * p.h) / g); return ["Falltiden finner vi fra h = ½gt²: t = √(2h/g)", `t = √(2 · ${sif(p.h)} m / 9,81 m/s²) = ${t3(tf)} s`, `Vogna må kjøre x = ut = ${sif(p.u)} m/s · ${t3(tf)} s = ${t3(TYPER.slipp.fasit(p))} m mens ballen faller.`]; },
      scene(p, x, foer) {
        const tf = Math.sqrt((2 * p.h) / g), x1 = (foer ? x : Math.max(x, p.u * tf)) * 1.2 + 1.2;
        return {
          omr: { x0: -1.5, x1, y0: 0, y1: p.h * 1.25 }, T: tf + 0.3,
          tegn(d, t) {
            d.bakke(-5, x1 + 5);
            d.hand(0, p.h);
            d.vogn(x - p.u * t, 0, 0.8);
            d.kule(0, Math.max(0.12, p.h - 0.5 * g * Math.min(t, tf) ** 2));
          },
        };
      },
      utfall: (p, x) => { const dx = x - p.u * Math.sqrt((2 * p.h) / g); return Math.abs(dx) < 0.005 * x + 0.005 ? "Ballen landet midt i vogna." : `Midten av vogna var ${t3(Math.abs(dx), 2)} m ${dx > 0 ? "for langt unna" : "for nær"} da ballen landet.`; },
    },

    innhenting: {
      navn: "Innhentingen",
      gen: (r) => { const p = { vA: r.heltall(10, 20), d: r.heltall(20, 60), L: r.heltall(150, 400, 10) }, a = TYPER.innhenting.fasit(p); return a >= 1 && a <= 8 ? p : null; },
      fasit: (p) => (2 * p.L) / ((p.L - p.d) / p.vA) ** 2,
      symbol: "a", enhet: "m/s²",
      tekst: (p) => `Bil A kjører med konstant fart ${sif(p.vA)} m/s. Akkurat når A er ${sif(p.d)} m foran bil B, starter B fra ro med konstant akselerasjon. Målstreken er ${sif(p.L)} m foran B. Hvor stor må akselerasjonen til B være for at B skal ta igjen A akkurat på målstreken?`,
      losning: (p) => { const t = (p.L - p.d) / p.vA; return [`A har ${p.L - p.d} m igjen til målstreken. Det tar t = ${p.L - p.d} m / ${sif(p.vA)} m/s = ${t3(t)} s.`, "B må kjøre L på samme tid fra ro: L = ½at², så a = 2L/t².", `a = 2 · ${sif(p.L)} m / (${t3(t)} s)² = ${t3(TYPER.innhenting.fasit(p))} m/s²`]; },
      scene(p, a) {
        const T = (p.L - p.d) / p.vA, x1 = p.L * 1.1;
        return {
          omr: { x0: -15, x1, y0: -4, y1: Math.max(10, (x1 + 15) / 7) }, T: T + 0.4,
          tegn(d, t) {
            d.bakke(-40, x1 + 40);
            d.stopplinje(p.L, "mål");
            d.bil(p.d + p.vA * t, 0, "A");
            d.bil(Math.min(0.5 * a * t * t, x1 + 30), -3, "B");
          },
        };
      },
      utfall: (p, a) => { const T = (p.L - p.d) / p.vA, dx = 0.5 * a * T * T - p.L; return Math.abs(dx) < 0.01 * p.L ? "B tok igjen A akkurat på målstreken." : dx > 0 ? `B tok igjen A for tidlig og var ${t3(dx, 2)} m foran da A kom i mål.` : `B var ${t3(-dx, 2)} m bak A da A kom i mål.`; },
    },

    fjaer: {
      navn: "Fjærkanonen",
      gen: (r) => { const p = { m: r.tall(0.1, 0.5, 2), kf: r.heltall(100, 800, 10), h: r.tall(0.2, 1.5, 2) }, x = TYPER.fjaer.fasit(p); return x >= 2 && x <= 30 ? p : null; },
      fasit: (p) => 100 * Math.sqrt((2 * p.m * g * p.h) / p.kf),
      symbol: "x", enhet: "cm",
      info: FJAERINFO,
      tekst: (p) => `En kloss med massen ${sif(p.m)} kg ligger inntil en fjær med fjærstivheten ${sif(p.kf)} N/m. Vi trykker fjæra sammen og slipper. Klossen glir bortover og opp en bakke uten friksjon. Den skal akkurat nå opp til flagget, som står ${sif(p.h)} m over startnivået. Hvor mye må fjæra trykkes sammen? Oppgi svaret i centimeter.`,
      losning: (p) => ["Energibevaring: den elastiske energien i fjæra blir potensiell energi: ½kx² = mgh", "x = √(2mgh/k)", `x = √(2 · ${sif(p.m)} kg · 9,81 m/s² · ${sif(p.h)} m / ${sif(p.kf)} N/m) = ${t3(TYPER.fjaer.fasit(p) / 100)} m = ${t3(TYPER.fjaer.fasit(p))} cm`],
      scene(p, xcm) {
        const x = xcm / 100, v = x * Math.sqrt(p.kf / p.m), topp = (v * v) / (2 * g), V = 30;   // bakken heller 30°
        const L = Math.max(p.h, Math.min(topp, 2.5 * p.h)) / sin(V) * 1.2, as = g * sin(V), Tbakke = v / as;
        const flat = 0.6;
        return {
          omr: { x0: -0.5, x1: flat + L * cos(V) + 0.2, y0: 0, y1: L * sin(V) * 1.05 + 0.2 }, T: flat / Math.max(v, 0.01) + Tbakke,
          tegn(d, t) {
            d.bakke(-1, flat);
            d.linje(flat, 0, flat + L * cos(V), L * sin(V));
            d.linje(flat + L * cos(V), L * sin(V), flat + L * cos(V), 0, true);
            // Fjæra står på bakken og går inn til venstre side av klossen (klossen er minst 18 × 12 piksler)
            const kb = Math.max(0.12 * d.s, 18) / d.s, kh = Math.max(0.08 * d.s, 12);
            d.fjaer(-0.4, -kb / 2, 0, kh);
            d.flagg(flat + p.h / tan(V), p.h);
            let sx, sy, ang = 0;
            const t1 = flat / Math.max(v, 0.01);
            if (t < t1) { sx = v * t; sy = 0; }
            else { const s = Math.min(pos(0, v, -as, t - t1), topp / sin(V)); sx = flat + s * cos(V); sy = s * sin(V); ang = V; }
            d.kloss(sx, sy, 0.12, 0.08, ang);
          },
        };
      },
      utfall: (p, xcm) => { const x = xcm / 100, topp = (p.kf * x * x) / (2 * p.m * g), dy = topp - p.h; return Math.abs(dy) < 0.012 * p.h ? "Klossen stoppet akkurat ved flagget." : `Klossen snudde ${t3(Math.abs(dy) * 100, 2)} cm ${dy > 0 ? "over" : "under"} flagget (målt loddrett).`; },
    },

    slede: {
      navn: "Sleden",
      gen: (r) => { const p = { m: r.heltall(10, 40), mu: r.tall(0.05, 0.2, 2), d: r.tall(2, 8, 1), L: r.heltall(10, 30) }; return p.L > p.d + 2 ? p : null; },
      fasit: (p) => (p.mu * p.m * g * p.L) / p.d,
      symbol: "F", enhet: "N",
      tekst: (p) => `Du skyver en slede med massen ${sif(p.m)} kg bortover et vannrett, snødekt jorde. Friksjonstallet er ${sif(p.mu)}. Du skyver med en konstant, vannrett kraft F over de første ${sif(p.d)} m og slipper. Sleden skal stoppe akkurat ved målet, ${sif(p.L)} m fra start. Hvor stor må kraften være?`,
      losning: (p) => [`Friksjonen virker hele veien: R = μmg = ${sif(p.mu)} · ${sif(p.m)} kg · 9,81 m/s² = ${t3(p.mu * p.m * g)} N`, "Sleden starter og stopper i ro, så arbeidet fra F er like stort som arbeidet fra friksjonen: Fd = RL", `F = RL/d = ${t3(p.mu * p.m * g)} N · ${sif(p.L)} m / ${sif(p.d)} m = ${t3(TYPER.slede.fasit(p))} N`],
      scene(p, F) {
        const R = p.mu * p.m * g, a1 = (F - R) / p.m, ok = a1 > 0;
        const v1 = ok ? Math.sqrt(2 * a1 * p.d) : 0, t1 = ok ? v1 / a1 : 0, a2 = p.mu * g, t2 = v1 / a2, stopp = ok ? p.d + (v1 * v1) / (2 * a2) : 0;
        const x1 = Math.min(Math.max(p.L, stopp), 2.5 * p.L) * 1.12 + 2;
        return {
          omr: { x0: -3, x1, y0: -1.5, y1: Math.max(4, (x1 + 3) / 6) }, T: ok ? Math.min(t1 + t2, 15) : 0.5,
          tegn(d, t) {
            d.bakke(-10, x1 + 10);
            d.stopplinje(p.L, "mål");
            d.strek(0, -0.8, p.d, -0.8, "skyv");
            let x;
            if (!ok) x = 0;
            else if (t < t1) x = 0.5 * a1 * t * t;
            else x = Math.min(p.d + v1 * (t - t1) - 0.5 * a2 * (t - t1) ** 2, stopp);
            d.slede(Math.min(x, x1 + 5), 0, t < t1);
          },
        };
      },
      utfall: (p, F) => { const R = p.mu * p.m * g; if (F <= R) return "Kraften var ikke større enn friksjonen, så sleden ble stående."; const dx = (F * p.d) / R - p.L; return Math.abs(dx) < 0.005 * p.L ? "Sleden stoppet akkurat ved målet." : `Sleden stoppet ${t3(Math.abs(dx), 2)} m ${dx > 0 ? "etter" : "før"} målet.`; },
    },

    // ---------------------------------------------------------------- Fysikk 2
    stup: {
      navn: "Fra stupet",
      gen: (r) => { const p = { h: r.tall(2, 20, 1), L: r.tall(3, 25, 1) }, v = TYPER.stup.fasit(p); return v >= 2 && v <= 25 ? p : null; },
      fasit: (p) => p.L * Math.sqrt(g / (2 * p.h)),
      symbol: "v₀", enhet: "m/s",
      tekst: (p) => `Du står på kanten av en klippe, ${sif(p.h)} m over et vannrett platå, og kaster en ball vannrett. Ballen skal lande på flagget, ${sif(p.L)} m fra foten av klippen (målt vannrett). Hvor stor må startfarten være? Se bort fra luftmotstand.`,
      losning: (p) => { const tf = Math.sqrt((2 * p.h) / g); return ["Loddrett: ballen faller h = ½gt², så t = √(2h/g).", `t = √(2 · ${sif(p.h)} m / 9,81 m/s²) = ${t3(tf)} s`, `Vannrett er farten konstant: v₀ = L/t = ${sif(p.L)} m / ${t3(tf)} s = ${t3(TYPER.stup.fasit(p))} m/s`]; },
      scene(p, v) {
        const tf = Math.sqrt((2 * p.h) / g), xl = v * tf, x1 = Math.min(Math.max(p.L, xl), 2.5 * p.L) * 1.15 + 1;
        return {
          omr: { x0: -0.3 * p.h - 1, x1, y0: 0, y1: p.h * 1.2 }, T: Math.min(tf, (x1 + 2) / Math.max(v, 0.01)),
          tegn(d, t) {
            d.bakke(0, x1 + 5);
            d.klippe(-0.3 * p.h - 3, 0, p.h);
            d.flagg(p.L, 0);
            d.kast(0, p.h, v, 0, g, t);
          },
        };
      },
      utfall: (p, v) => { const dx = v * Math.sqrt((2 * p.h) / g) - p.L; return Math.abs(dx) < 0.01 * p.L ? "Ballen landet på flagget." : `Ballen landet ${t3(Math.abs(dx), 2)} m for ${dx > 0 ? "langt" : "kort"}.`; },
    },

    nodpakke: {
      navn: "Nødpakken",
      gen: (r) => ({ h: r.heltall(50, 300, 10), v: r.heltall(100, 250, 5) }),
      fasit: (p) => (p.v / 3.6) * Math.sqrt((2 * p.h) / g),
      symbol: "x", enhet: "m",
      skisse: (p) => p.h,   // startbildet skal ikke vise flyet i riktig avstand
      tekst: (p) => `Et lite fly flyr vannrett med farten ${sif(p.v)} km/h, ${sif(p.h)} m over bakken. Det skal slippe en nødpakke som skal lande på et merke på bakken. Hvor langt før merket (målt vannrett) må pakken slippes? Se bort fra luftmotstand.`,
      losning: (p) => { const tf = Math.sqrt((2 * p.h) / g); return [`Falltiden: t = √(2h/g) = √(2 · ${sif(p.h)} m / 9,81 m/s²) = ${t3(tf)} s`, `Pakken har samme vannrette fart som flyet: v = ${sif(p.v)} km/h / 3,6 = ${t3(p.v / 3.6)} m/s`, `x = vt = ${t3(p.v / 3.6)} m/s · ${t3(tf)} s = ${t3(TYPER.nodpakke.fasit(p))} m`]; },
      scene(p, x, foer) {
        // Før skuddet lages vinduet bare ut fra x (skissen), ellers også ut fra hvor pakken lander
        const v = p.v / 3.6, tf = Math.sqrt((2 * p.h) / g), fasit = foer ? x : v * tf, x0 = -Math.min(Math.max(x, fasit), 2.5 * fasit) * 1.15;
        return {
          omr: { x0, x1: 0.35 * fasit + 10, y0: 0, y1: p.h * 1.2 }, T: tf,
          tegn(d, t) {
            d.bakke(x0 - 50, fasit + 50);
            d.flagg(0, 0);
            d.fly(-x + v * t, p.h);
            d.kast(-x, p.h, v, 0, g, t, "pakke");
          },
        };
      },
      utfall: (p, x) => { const dx = x - (p.v / 3.6) * Math.sqrt((2 * p.h) / g); return Math.abs(dx) < 0.005 * x + 0.5 ? "Pakken landet på merket." : `Pakken landet ${t3(Math.abs(dx), 2)} m ${dx > 0 ? "før" : "etter"} merket.`; },
    },

    flat: {
      navn: "Skrått kast",
      gen: (r) => { const p = { th: r.heltall(20, 70, 5), L: r.heltall(10, 60) }; return p.th !== 45 ? p : null; },
      fasit: (p) => Math.sqrt((g * p.L) / sin(2 * p.th)),
      symbol: "v₀", enhet: "m/s",
      skisse: (p) => Math.sqrt(10 * p.L),   // vinduet i startbildet skal ikke avhenge av riktig fart
      tekst: (p) => `Du kaster en ball fra bakken med vinkelen ${sif(p.th)}° over vannrett. Ballen skal lande på flagget, ${sif(p.L)} m unna på vannrett mark. Hvor stor må startfarten være? Se bort fra luftmotstand og høyden du kaster fra.`,
      losning: (p) => [`Flytiden: y = v₀ sin θ · t − ½gt² = 0 gir t = 2v₀ sin θ / g.`, "Kastlengden: L = v₀ cos θ · t = v₀² sin 2θ / g", `v₀ = √(gL / sin 2θ) = √(9,81 m/s² · ${sif(p.L)} m / sin ${2 * p.th}°) = ${t3(TYPER.flat.fasit(p))} m/s`],
      scene(p, v) { return kastScene(p, v, p.th, g); },
      utfall: (p, v) => landingTekst((v * v * sin(2 * p.th)) / g - p.L, p.L),
    },

    vinkel: {
      navn: "Finn vinkelen",
      gen: (r) => { const p = { v: r.heltall(12, 25), L: r.heltall(8, 60) }; return (g * p.L) / (p.v * p.v) < 0.9 && (g * p.L) / (p.v * p.v) > 0.25 ? p : null; },
      fasit: (p) => { const a = (0.5 * Math.asin((g * p.L) / (p.v * p.v))) / RAD; return [a, 90 - a]; },
      symbol: "θ", enhet: "°",
      skisse: () => 45,
      tekst: (p) => `Du kaster en ball fra bakken med farten ${sif(p.v)} m/s. Ballen skal lande på flagget, ${sif(p.L)} m unna på vannrett mark. Hvilken vinkel over vannrett må du kaste med? (Det finnes to svar. Begge gir full uttelling.) Se bort fra luftmotstand.`,
      losning: (p) => { const [a, b] = TYPER.vinkel.fasit(p); return ["Kastlengden er L = v₀² sin 2θ / g, så sin 2θ = gL/v₀².", `sin 2θ = 9,81 m/s² · ${sif(p.L)} m / (${sif(p.v)} m/s)² = ${t3((g * p.L) / (p.v * p.v))}`, `2θ = ${t3(2 * a)}° eller 180° − ${t3(2 * a)}° = ${t3(2 * b)}°, så θ = ${t3(a)}° eller θ = ${t3(b)}°`]; },
      scene(p, th) { return kastScene(p, p.v, th, g); },
      utfall: (p, th) => landingTekst((p.v * p.v * sin(2 * th)) / g - p.L, p.L),
    },

    kurv: {
      navn: "Basketkurven",
      gen: (r) => { const p = { h0: r.tall(1.8, 2.4, 1), th: r.heltall(45, 60, 5), L: r.tall(4, 7, 1) }; return p.h0 + p.L * tan(p.th) - 3.05 > 0.3 ? p : null; },
      fasit: (p) => Math.sqrt((g * p.L * p.L) / (2 * cos(p.th) ** 2 * (p.h0 + p.L * tan(p.th) - 3.05))),
      symbol: "v₀", enhet: "m/s",
      skisse: () => 9,
      tekst: (p) => `Du kaster en basketball fra høyden ${sif(p.h0)} m over gulvet, med vinkelen ${sif(p.th)}° over vannrett. Midten av kurven er 3,05 m over gulvet og ${sif(p.L)} m unna (vannrett). Hvor stor må startfarten være for at ballen skal gå midt i kurven? Se bort fra luftmotstand.`,
      losning: (p) => ["Baneformelen: y = h₀ + x tan θ − gx² / (2v₀² cos² θ)", `Med x = ${sif(p.L)} m og y = 3,05 m: v₀ = √(gL² / (2cos² θ · (h₀ + L tan θ − 3,05 m)))`, `v₀ = ${t3(TYPER.kurv.fasit(p))} m/s`],
      scene(p, v) {
        const vx = v * cos(p.th), vy = v * sin(p.th), ymaks = p.h0 + (vy * vy) / (2 * g);
        const tk = (p.L + 1.2) / vx, tg = (vy + Math.sqrt(vy * vy + 2 * g * p.h0)) / g;
        return {
          omr: { x0: -0.8, x1: p.L + 1.6, y0: 0, y1: Math.max(4, Math.min(ymaks, 10)) * 1.08 }, T: Math.min(tk, tg),
          tegn(d, t) {
            d.bakke(-3, p.L + 5);
            d.kurv(p.L, 3.05);
            d.kast(0, p.h0, vx, vy, g, t);
          },
        };
      },
      utfall: (p, v) => { const vx = v * cos(p.th), vy = v * sin(p.th), tk = p.L / vx, tg = (vy + Math.sqrt(vy * vy + 2 * g * p.h0)) / g; if (tg < tk) return "Ballen traff gulvet før den nådde fram til kurven."; const y = p.h0 + vy * tk - 0.5 * g * tk * tk, dy = y - 3.05; return Math.abs(dy) < 0.15 ? "Rett i kurven!" : `Ballen passerte ${t3(Math.abs(dy) * 100, 2)} cm ${dy > 0 ? "over" : "under"} midten av kurven.`; },
    },

    planet: {
      navn: "På en annen planet",
      gen: (r) => { const p = { s: r.tall(1, 3, 1), t: r.tall(0.6, 1.8, 2), th: r.heltall(25, 65, 5), L: r.heltall(10, 40) }; const gp = (2 * p.s) / (p.t * p.t); return p.th !== 45 && gp >= 1 && gp <= 30 ? p : null; },
      fasit: (p) => Math.sqrt((((2 * p.s) / (p.t * p.t)) * p.L) / sin(2 * p.th)),
      symbol: "v₀", enhet: "m/s",
      skisse: (p) => Math.sqrt(10 * p.L),
      tekst: (p) => `Du er på en ukjent planet uten atmosfære. Du slipper en stein fra ${sif(p.s)} m høyde, og den bruker ${sif(p.t)} s ned til bakken. Nå skal du kaste en ball fra bakken med vinkelen ${sif(p.th)}° over vannrett, slik at den lander på flagget ${sif(p.L)} m unna på vannrett mark. Hvor stor må startfarten være?`,
      losning: (p) => { const gp = (2 * p.s) / (p.t * p.t); return [`Tyngdeakselerasjonen: s = ½gt² gir g = 2s/t² = 2 · ${sif(p.s)} m / (${sif(p.t)} s)² = ${t3(gp)} m/s²`, "Kastlengden: L = v₀² sin 2θ / g", `v₀ = √(gL / sin 2θ) = √(${t3(gp)} m/s² · ${sif(p.L)} m / sin ${2 * p.th}°) = ${t3(TYPER.planet.fasit(p))} m/s`]; },
      scene(p, v) { return kastScene(p, v, p.th, (2 * p.s) / (p.t * p.t), true); },
      utfall: (p, v) => landingTekst((v * v * sin(2 * p.th)) / ((2 * p.s) / (p.t * p.t)) - p.L, p.L),
    },

    vogn: {
      navn: "Det bevegelige målet",
      gen: (r) => ({ u: r.tall(2, 6, 1), x0: r.heltall(10, 30), th: r.heltall(30, 60, 5) }),
      fasit: (p) => { const a = 2 * sin(p.th) * cos(p.th), b = -2 * p.u * sin(p.th), c = -g * p.x0; return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a); },
      symbol: "v₀", enhet: "m/s",
      skisse: (p) => Math.sqrt(10 * (p.x0 + 3 * p.u)),
      tekst: (p) => `En vogn kjører bort fra deg i en rett linje med konstant fart ${sif(p.u)} m/s. Akkurat når midten av vogna er ${sif(p.x0)} m unna, kaster du en ball fra bakken med vinkelen ${sif(p.th)}° over vannrett, rett etter vogna. Ballen skal lande midt i vogna. Hvor stor må startfarten være? Se bort fra luftmotstand og høyden på vogna.`,
      losning: (p) => ["Flytiden: t = 2v₀ sin θ / g. På den tiden må ballen komme like langt som vogna: v₀ cos θ · t = x₀ + ut.", "Innsatt: (2 sin θ cos θ)·v₀² − (2u sin θ)·v₀ − g x₀ = 0. Det er en andregradslikning i v₀.", `Den positive løsningen er v₀ = ${t3(TYPER.vogn.fasit(p))} m/s`],
      scene(p, v) {
        const vx = v * cos(p.th), vy = v * sin(p.th), tf = (2 * vy) / g, xs = Math.max(p.x0 + p.u * tf, vx * tf);
        const x1 = Math.min(xs, 3 * (p.x0 + p.u * 4)) * 1.15 + 2, ymaks = Math.min((vy * vy) / (2 * g), x1);
        return {
          omr: { x0: -2, x1, y0: 0, y1: Math.max(ymaks * 1.15, (x1 + 2) / 5) }, T: tf,
          tegn(d, t) {
            d.bakke(-5, x1 + 10);
            d.vogn(p.x0 + p.u * t, 0, 1.6);
            d.kast(0, 0, vx, vy, g, t);
          },
        };
      },
      utfall: (p, v) => { const vx = v * cos(p.th), tf = (2 * v * sin(p.th)) / g, dx = vx * tf - (p.x0 + p.u * tf); return Math.abs(dx) < 0.025 * p.x0 ? "Ballen landet midt i vogna." : `Ballen landet ${t3(Math.abs(dx), 2)} m ${dx > 0 ? "foran" : "bak"} midten av vogna.`; },
    },
  };

  // Skrått kast fra bakken på vannrett mark, med et flagg i avstanden p.L
  function kastScene(p, v, th, gg, planet = false) {
    const vx = v * cos(th), vy = v * sin(th), tf = (2 * vy) / gg, xl = vx * tf;
    const x1 = Math.min(Math.max(p.L, xl), 2.5 * p.L) * 1.12 + 2, ymaks = (vy * vy) / (2 * gg);
    return {
      omr: { x0: -2, x1, y0: 0, y1: Math.max(Math.min(ymaks, 1.5 * x1) * 1.12, (x1 + 2) / 5) }, T: Math.min(tf, (x1 + 4) / Math.max(vx, 0.01)),
      tegn(d, t) {
        d.bakke(-5, x1 + 10, planet);
        d.flagg(p.L, 0);
        d.kast(0, 0, vx, vy, gg, t);
      },
    };
  }
  function landingTekst(dx, L) {
    return Math.abs(dx) < 0.01 * L ? "Ballen landet på flagget." : `Ballen landet ${t3(Math.abs(dx), 2)} m for ${dx > 0 ? "langt" : "kort"}.`;
  }

  // Brettene i en konkurranserunde, i denne rekkefølgen (samme som i spill.sql)
  const BANER = {
    f1: { navn: "Fysikk 1: Bevegelse og energi", brett: ["ballong", "brems", "slipp", "innhenting", "fjaer", "slede"] },
    f2: { navn: "Fysikk 2: Kast", brett: ["stup", "nodpakke", "flat", "vinkel", "kurv", "planet", "vogn"] },
  };

  // Trekker tall i nettleseren (bare i øvemodus; i konkurransen trekker serveren)
  function trekker(tilf = Math.random) {
    const rund = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
    return {
      tall: (min, maks, des) => rund(min + (maks - min) * tilf(), des),
      heltall: (min, maks, steg = 1) => min + steg * Math.floor(tilf() * (Math.floor((maks - min) / steg) + 1)),
    };
  }
  function lagBrett(type, tilf) {
    const T = TYPER[type], r = trekker(tilf);
    for (let i = 0; i < 500; i++) { const p = T.gen(r); if (p) return { type, p }; }
    throw new Error("Fant ikke tall til brettet " + type);
  }

  // Leser et tall som eleven har skrevet: 2,45  2.45  12 340  3,1 · 10^4  3,1e4 (som i oppgavegeneratoren)
  function lesTall(s) {
    let t = String(s).replace(/[  ]/g, " ").trim().replace(/[−–]/g, "-");
    // Hevet eksponent: 10⁻³ → 10^-3
    t = t.replace(/10\s*([⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, x) => "10^" + x.replace("⁻", "-").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => SUP.indexOf(c)));
    t = t.replace(/(\d) (?=\d{3}(?!\d))/g, "$1");
    const m = t.match(/^([+-]?)\s*(\d*)(?:[.,](\d*))?\s*(?:(?:[·*×xX⋅]\s*10\s*\^?\s*\(?\s*([+-]?\d+)\s*\)?)|(?:[eE]\s*([+-]?\d+)))?$/);
    if (!m || (m[2] + (m[3] || "")) === "") return null;
    const v = Number(`${m[1]}${m[2] || "0"}.${m[3] || "0"}e${Number(m[4] ?? m[5] ?? 0)}`);
    return Number.isFinite(v) ? v : null;
  }

  return { sif, grad, FJAERINFO, TYPER, BANER, poeng, avvik, poengDeler, treffDeler, TREFFGRENSE, lagBrett, trekker, lesTall, k, t3, vit, tall, g };
})();
if (typeof module !== "undefined") module.exports = TREFF;
