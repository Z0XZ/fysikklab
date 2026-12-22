// Spektrallampa (fysikklab.no/spill/spektrallampa): brettene.
//
// Samme motor som Treff målet (js/spill/treff.js og treff-brett.js). Fila legger brettene til i TREFF.TYPER
// og banen «spektrum» (Fysikk 1: Atomer og lys) i TREFF.BANER. Figurene ligger i js/spill/figurer.js (TREFF.fig).
// Eleven regner ut en bølgelengde, en energi, en frekvens eller et antall fotoner. Figuren viser energinivåene,
// elektronet som hopper, fotonet og linja det lager i et spektrometer. Startbildet (t = 0) viser bare det som
// står i oppgaven, ikke linja eleven skal finne.
// Konstantene er de samme som i formelsamlingen på siden (bygg/formelsamling.py).
//
// VIKTIG: I konkurransen trekker serveren tallene og regner ut fasit (bygg/supabase/spill.sql, fl_treff_brett).
// Endrer du gen eller fasit her, må du endre det samme der. IKKE endre id-ene. De ligger i lagrede runder.
(function (TREFF) {
  "use strict";
  const { TYPER, BANER, k, t3, vit, sif, grad } = TREFF;
  const { rute, pil, lysfarge, spekter, foton, logmaaler } = TREFF.fig;
  const H = 6.63e-34, CL = 3.0e8, E = 1.6e-19, BOHR = 2.18e-18;   // Js, m/s, C, J (= 13,6 eV)
  const BEV = BOHR / E;
  const T = 3.5;
  const OMR = { x0: 0, x1: 100, y0: 0, y1: 52 };
  const fram = (t) => Math.min(1, Math.max(0, t / T));
  const del = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
  const myk = (u) => 1 - (1 - u) ** 3;
  // Energinivåer trekkes fra hverandre, så alle vises med to desimaler (og minst tre gjeldende siffer: −0,930 eV)
  const ev = (x) => `${Math.abs(x) >= 1 ? k(x, 2) : Math.abs(x) >= 0.001 || x === 0 ? t3(x) : vit(x)} eV`;
  const nm = (x) => `${x < 1e5 ? t3(x) : vit(x)} nm`;
  const LASER = [405, 450, 520, 532, 635, 650];

  function fargenavn(l) {
    if (l < 380) return "ultrafiolett";
    if (l > 750) return "infrarødt";
    return l < 450 ? "fiolett" : l < 495 ? "blått" : l < 570 ? "grønt" : l < 590 ? "gult" : l < 620 ? "oransje" : "rødt";
  }
  // Bølgelengden (nm) til et foton med energien dE (eV)
  const lambda = (dE) => (1e9 * H * CL) / (dE * E);

  // ------------------------------------------------------------ Tegning
  // Energinivåer fra x0 til x1. niv er en liste med { E (eV), navn, vis (energien skrives ved siden av) }.
  // yE regner om fra energi til høyde i figuren.
  // Tekster som ville ligget oppå hverandre, spres litt og får en tynn strek inn til nivået sitt.
  // På små skjermer (d.B < 560) står nivåene lenger til venstre, så energiene får plass før spektrometeret.
  const smal = (d) => d.B < 560;
  const nivX = (d) => (smal(d) ? [7, 25, 16] : [12, 34, 23]);   // venstre kant, høyre kant og elektronet
  const spekX = (d) => (smal(d) ? [54, 100] : [50, 97]);
  function nivaer(d, niv, yE) {
    const { c, f, X, Y } = d, [x0, x1] = nivX(d);
    const til = (x, y, ty, r) => { if (Math.abs(ty - y) > 1.5) { c.strokeStyle = f.dempet; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + 5 * r, ty); c.stroke(); } };
    c.strokeStyle = f.dempet; c.lineWidth = 1; c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(X(x0), Y(yE(0))); c.lineTo(X(x1), Y(yE(0))); c.stroke(); c.setLineDash([]);
    const medNavn = niv.filter((n) => n.navn), medE = niv.filter((n) => n.vis);
    const yn = Sim.spre(medNavn.map((n) => Y(yE(n.E))), 12), ye = Sim.spre([Y(yE(0)), ...medE.map((n) => Y(yE(n.E)))], 13);
    til(X(x1), Y(yE(0)), ye[0], 1); d.tekst(X(x1) + 7, ye[0], "0 eV", "left", f.dempet, 11);
    for (const n of niv) {
      c.strokeStyle = n.farge || f.blekk; c.lineWidth = n.farge ? 2.5 : 2;
      if (n.stiplet) c.setLineDash([5, 4]);
      c.beginPath(); c.moveTo(X(x0), Y(yE(n.E))); c.lineTo(X(x1), Y(yE(n.E))); c.stroke(); c.setLineDash([]);
      const y = Y(yE(n.E)), tn = yn[medNavn.indexOf(n)], te = ye[1 + medE.indexOf(n)];
      if (n.navn) { til(X(x0), y, tn, -1); d.tekst(X(x0) - 7, tn, n.navn, "right", n.farge || f.dempet, 11); }
      if (n.vis) { til(X(x1), y, te, 1); d.tekst(X(x1) + 7, te, n.vis === true ? ev(n.E) : n.vis, "left", n.farge || f.blekk, 11); }
    }
  }
  // Overskriften over spektrometeret, høyt nok til at svaret får plass under den
  const spekTittel = (d, t) => { const [a, b] = spekX(d); d.tekst(d.X((a + b) / 2), Math.min(d.Y(44), d.Y(37) - 40), t, "center", d.f.dempet, 12); };
  function elektron(d, x, y) {
    const { c, f, X, Y } = d;
    c.fillStyle = f.f1; c.beginPath(); c.arc(X(x), Y(y), 5, 0, 2 * Math.PI); c.fill();
  }
  // Hydrogen: nivå n ligger i høyden 8 + 38(1 − 1/n), så de øverste nivåene ikke klumper seg sammen
  const yH = (E) => (E >= 0 ? 46 + Math.min(4, E) : 8 + 38 * (1 - Math.sqrt(Math.min(1, -E / BEV))));
  const hydrogen = (nmax, vis) => Array.from({ length: nmax }, (_, i) => ({ E: -BEV / (i + 1) ** 2, navn: `n = ${i + 1}`, vis: vis.includes(i + 1) }));
  // Ukjent atom: lineær skala fra E₁ (nederst) til 0
  const yLin = (E1) => (E) => (E >= 0 ? 46 + Math.min(4, E) : 8 + 38 * (1 + E / -E1));
  const ukjentNiv = (p, vis) => [p.E1, p.E2, p.E3, p.E4].map((x, i) => ({ E: x, navn: `E${"₁₂₃₄"[i]}`, vis: vis.includes(i + 1) }));
  // Linja i spektrometeret: elevens linje (fargen til lyset) og riktig linje (stiplet) når animasjonen er ferdig
  function linjer(d, xl, y, h, svar, fasit, u, mork = false) {
    const { c, f, X, Y } = d;
    if (u > 0 && svar > 0) {
      c.globalAlpha = u; c.strokeStyle = mork ? "rgb(20, 20, 25)" : lysfarge(svar); c.lineWidth = 4;
      c.beginPath(); c.moveTo(X(xl(svar)), Y(y)); c.lineTo(X(xl(svar)), Y(y + h)); c.stroke(); c.globalAlpha = 1;
      d.tekst(X(xl(svar)), Y(y + h) - 24, `${u >= 1 ? "ditt svar: " : ""}${nm(svar)}`, "center", f.f1, 12);
    }
    if (u >= 1) {
      c.strokeStyle = f.f2; c.lineWidth = 2; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(X(xl(fasit)), Y(y) + 2); c.lineTo(X(xl(fasit)), Y(y + h) - 2); c.stroke(); c.setLineDash([]);
      d.tekst(X(xl(fasit)), Y(y) + 30, `riktig: ${nm(fasit)}`, "center", f.f2, 12);
    }
  }
  // Spektrometer med lys bakgrunn (hvitt lys) for absorpsjonslinjer
  function lystSpekter(d, x0, x1, y, h) {
    const { c, X, Y } = d;
    c.fillStyle = "rgb(235, 235, 240)"; c.fillRect(X(x0), Y(y + h), X(x1) - X(x0), Y(y) - Y(y + h));
    const xl = spekter(d, x0, x1, y, h);
    c.globalAlpha = 0.75; c.fillStyle = "rgb(235, 235, 240)";
    c.fillRect(X(x0), Y(y + h), X(xl(380)) - X(x0), Y(y) - Y(y + h)); c.fillRect(X(xl(750)), Y(y + h), X(x1) - X(xl(750)), Y(y) - Y(y + h));
    for (let l = 380; l < 750; l += 2) { c.fillStyle = lysfarge(l, 1); c.fillRect(X(xl(l)), Y(y + h), Math.max(1, X(xl(l + 2)) - X(xl(l))) + 0.5, Y(y) - Y(y + h)); }
    c.globalAlpha = 1;
    return xl;
  }
  // Felles scene for utsending: elektronet faller fra Eo til En, fotonet går til spektrometeret
  function utsending(niv, yE, Eo, En, svar, fasit) {
    return {
      omr: OMR, T,
      tegn(d, t) {
        const u = fram(t), a = myk(del(u, 0, 0.3)), b = del(u, 0.3, 0.8), cc = del(u, 0.8, 1);
        nivaer(d, niv, yE);
        if (u > 0) pil(d, nivX(d)[2], yE(Eo), nivX(d)[2], yE(En) + 0.3, d.f.dempet, 1.5);
        elektron(d, nivX(d)[2], yE(Eo) + (yE(En) - yE(Eo)) * a);
        const xl = spekter(d, ...spekX(d), 30, 7);
        spekTittel(d, "Spektrometer");
        if (b > 0 && svar > 0) foton(d, nivX(d)[1] + 2, (yE(Eo) + yE(En)) / 2, xl(svar), 37, b, lysfarge(svar));
        linjer(d, xl, 30, 7, svar, fasit, cc);
      },
    };
  }
  function utfallLinje(svar, fasit) {
    if (TREFF.avvik(svar, fasit) <= 0.005) return `Linja traff: ${nm(fasit)}, ${fargenavn(fasit)} lys.`;
    return `Linja havnet på ${nm(svar)} (${fargenavn(svar)}). Den riktige linja ligger på ${nm(fasit)} (${fargenavn(fasit)}).`;
  }
  const nivaTekst = (p) => `E₁ = ${ev(p.E1)}, E₂ = ${ev(p.E2)}, E₃ = ${ev(p.E3)} og E₄ = ${ev(p.E4)}`;
  // Trekker fire energinivåer til et ukjent atom (eV). Samme rekkefølge på trekningene i spill.sql.
  const ukjentAtom = (r) => ({ E1: -r.tall(8, 12, 2), E2: -r.tall(3, 5, 2), E3: -r.tall(1.5, 2.5, 2), E4: -r.tall(0.8, 1.4, 2) });
  const nivaa = (p, i) => [p.E1, p.E2, p.E3, p.E4][i - 1];

  // ------------------------------------------------------------ Brettene
  const NYE = {
    hlinje: {
      navn: "Hydrogenlinja",
      gen: (r) => {
        const p = { n: r.heltall(3, 6), m: r.heltall(1, 3) };
        // Feilen «bruker bare det nederste nivået» skal gi et annet svar: m²/n² ≥ 0,06
        return p.m < p.n && p.m * p.m >= 0.06 * p.n * p.n ? p : null;
      },
      fasit: (p) => (1e9 * H * CL) / (BOHR * (1 / (p.m * p.m) - 1 / (p.n * p.n))),
      symbol: "λ", enhet: "nm",
      tekst: (p) => `Et hydrogenatom er eksitert til nivå n = ${p.n}. Elektronet hopper ned til nivå n = ${p.m} og sender ut ett foton. Hvilken bølgelengde har fotonet? Energinivåene i hydrogen er E<sub>n</sub> = −B/n² med B = 2,18 · 10⁻¹⁸ J.`,
      losning: (p) => {
        const dE = BOHR * (1 / (p.m * p.m) - 1 / (p.n * p.n));
        return ["Fotonet får energien som elektronet mister: hf = E<sub>n</sub> − E<sub>m</sub> = B(1/m² − 1/n²). Bølgelengden finner du fra hf = hc/λ.",
          `ΔE = 2,18 · 10⁻¹⁸ J · (1/${p.m}² − 1/${p.n}²) = ${vit(dE)} J`,
          `λ = hc/ΔE = 6,63 · 10⁻³⁴ Js · 3,00 · 10⁸ m/s / ${vit(dE)} J = ${vit((H * CL) / dE)} m = ${t3(NYE.hlinje.fasit(p))} nm`];
      },
      scene(p, l) {
        const niv = hydrogen(Math.max(6, p.n), [p.n, p.m]);
        return utsending(niv, yH, -BEV / (p.n * p.n), -BEV / (p.m * p.m), l, NYE.hlinje.fasit(p));
      },
      utfall: (p, l) => utfallLinje(l, NYE.hlinje.fasit(p)),
    },
    ukjent: {
      navn: "Det ukjente atomet",
      gen: (r) => {
        const p = { ...ukjentAtom(r), n: r.heltall(2, 4), m: r.heltall(1, 3) };
        if (p.m >= p.n) return null;
        const Eo = nivaa(p, p.n), En = nivaa(p, p.m), dE = Eo - En;
        // Bølgelengden skal ligge i spektrometeret, og «bruker bare det ene nivået» skal gi et annet svar
        // Med bare det nedre nivået blir avviket Eo/En, med bare det øvre |En/Eo − 2|
        return lambda(dE) <= 1900 && Eo / En >= 0.06 && Math.abs(En / Eo - 2) >= 0.06 ? p : null;
      },
      fasit: (p) => (1e9 * H * CL) / ((nivaa(p, p.n) - nivaa(p, p.m)) * E),
      symbol: "λ", enhet: "nm",
      tekst: (p) => `Spektrallampa er fylt med en gass av et ukjent stoff. Atomene har energinivåene ${nivaTekst(p)}. Et elektron hopper fra E${"₁₂₃₄"[p.n - 1]} ned til E${"₁₂₃₄"[p.m - 1]}. Hvilken bølgelengde får lyset?`,
      losning: (p) => {
        const dE = nivaa(p, p.n) - nivaa(p, p.m);
        return ["Fotonenergien er forskjellen mellom de to nivåene. Gjør om fra eV til J (1 eV = 1,60 · 10⁻¹⁹ J), og bruk λ = hc/ΔE.",
          `ΔE = ${ev(nivaa(p, p.n))} − (${ev(nivaa(p, p.m))}) = ${ev(dE)} = ${vit(dE * E)} J`,
          `λ = hc/ΔE = 6,63 · 10⁻³⁴ Js · 3,00 · 10⁸ m/s / ${vit(dE * E)} J = ${t3(NYE.ukjent.fasit(p))} nm`];
      },
      scene(p, l) {
        return utsending(ukjentNiv(p, [p.n, p.m]), yLin(p.E1), nivaa(p, p.n), nivaa(p, p.m), l, NYE.ukjent.fasit(p));
      },
      utfall: (p, l) => utfallLinje(l, NYE.ukjent.fasit(p)),
    },
    absorpsjon: {
      navn: "Den mørke linja",
      gen: (r) => {
        const p = { ...ukjentAtom(r), n: r.heltall(2, 4) };
        return Math.abs(p.E1 / nivaa(p, p.n) - 2) >= 0.06 ? p : null;   // «bruker bare det øvre nivået» skal gi et annet svar
      },
      fasit: (p) => (1e9 * H * CL) / ((nivaa(p, p.n) - p.E1) * E),
      symbol: "λ", enhet: "nm",
      tekst: (p) => `Hvitt lys sendes gjennom en kald gass av det ukjente stoffet. Alle atomene er i grunntilstanden. Energinivåene er ${nivaTekst(p)}. I spekteret bak gassen mangler noen bølgelengder. Hvor ligger den mørke linja som kommer av at elektronet blir løftet til E${"₁₂₃₄"[p.n - 1]}?`,
      losning: (p) => {
        const dE = nivaa(p, p.n) - p.E1;
        return ["Atomet tar bare opp fotoner som har akkurat den energien som trengs for å løfte elektronet fra E₁ til det øvre nivået. Den bølgelengden mangler i spekteret.",
          `ΔE = ${ev(nivaa(p, p.n))} − (${ev(p.E1)}) = ${ev(dE)} = ${vit(dE * E)} J`,
          `λ = hc/ΔE = 6,63 · 10⁻³⁴ Js · 3,00 · 10⁸ m/s / ${vit(dE * E)} J = ${t3(NYE.absorpsjon.fasit(p))} nm`];
      },
      scene(p, l) {
        const fasit = NYE.absorpsjon.fasit(p), yE = yLin(p.E1), Eo = nivaa(p, p.n);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), a = myk(del(u, 0.25, 0.5)), cc = del(u, 0.55, 1);
            nivaer(d, ukjentNiv(p, [1, p.n]), yE);
            if (u > 0) { foton(d, 0, yE(p.E1) + 2, nivX(d)[2] - 2, yE(p.E1) + 2, del(u, 0, 0.25), d.f.dempet); pil(d, nivX(d)[2], yE(p.E1), nivX(d)[2], yE(Eo) - 0.3, d.f.dempet, 1.5); }
            elektron(d, nivX(d)[2], yE(p.E1) + (yE(Eo) - yE(p.E1)) * a);
            const xl = lystSpekter(d, ...spekX(d), 30, 7);
            spekTittel(d, "Spekteret bak gassen");
            linjer(d, xl, 30, 7, l, fasit, cc, true);
          },
        };
      },
      utfall: (p, l) => utfallLinje(l, NYE.absorpsjon.fasit(p)),
    },
    ovreniva: {
      navn: "Det øvre nivået",
      gen: (r) => {
        const p = { Em: -r.tall(3, 6, 2), l: r.heltall(400, 900, 5) };
        // Svaret er |E_øvre| = |E_m| − ΔE. Feilen «svarer med ΔE» skal gi et annet svar.
        const dE = (1e9 * H * CL) / (p.l * E), x = -p.Em - dE;
        return x >= 0.4 && Math.abs(dE / x - 1) >= 0.06 ? p : null;
      },
      fasit: (p) => -p.Em - (1e9 * H * CL) / (p.l * E),
      symbol: "E", enhet: "eV",
      tekst: (p) => `I spekteret fra et ukjent stoff måler du en linje med bølgelengden ${sif(p.l)} nm. Linja kommer fra et elektron som hopper ned til et nivå med energien ${ev(p.Em)}. Hvor mye energi trengs for å ionisere atomet når elektronet er i det øvre nivået, altså før det hopper?`,
      losning: (p) => {
        const dE = (1e9 * H * CL) / (p.l * E);
        return ["Finn fotonenergien fra bølgelengden og gjør om til eV. Det øvre nivået ligger så mye høyere enn det nedre. Ioniseringsenergien er avstanden fra det øvre nivået opp til 0 eV.",
          `ΔE = hc/λ = 6,63 · 10⁻³⁴ Js · 3,00 · 10⁸ m/s / (${sif(p.l)} · 10⁻⁹ m) = ${vit(dE * E)} J = ${ev(dE)}`,
          `E<sub>øvre</sub> = ${ev(p.Em)} + ${ev(dE)} = ${ev(-NYE.ovreniva.fasit(p))}, så det trengs ${t3(NYE.ovreniva.fasit(p))} eV`];
      },
      scene(p, x) {
        const fasit = NYE.ovreniva.fasit(p), yE = (E) => (E >= 0 ? 46 + Math.min(4, E) : 8 + 38 * (1 + E / (-p.Em * 1.1)));
        const Eo = -x, ls = x > 0 && -x > p.Em ? lambda(-x - p.Em) : null;
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), a = myk(del(u, 0, 0.3)), b = del(u, 0.3, 0.8), cc = del(u, 0.8, 1), ferdig = u >= 1;
            const niv = [{ E: p.Em, navn: "nedre", vis: true }];
            if (u > 0) niv.push({ E: Math.min(Eo, 4), navn: "ditt", vis: `−${ev(x)}`, farge: d.f.f1 });
            if (ferdig) niv.push({ E: -fasit, navn: "riktig", vis: `−${ev(fasit)}`, farge: d.f.f2, stiplet: true });
            nivaer(d, niv, yE);
            if (u > 0 && ls) { pil(d, nivX(d)[2], yE(Eo), nivX(d)[2], yE(p.Em) + 0.3, d.f.dempet, 1.5); elektron(d, nivX(d)[2], yE(Eo) + (yE(p.Em) - yE(Eo)) * a); }
            const xl = spekter(d, ...spekX(d), 30, 7);
            spekTittel(d, "Spektrometer");
            d.c.strokeStyle = lysfarge(p.l); d.c.lineWidth = 4; d.c.beginPath(); d.c.moveTo(d.X(xl(p.l)), d.Y(30)); d.c.lineTo(d.X(xl(p.l)), d.Y(37)); d.c.stroke();
            d.tekst(d.X(xl(p.l)), d.Y(30) + 30, `målt: ${sif(p.l)} nm`, "center", d.f.f2, 12);
            if (ls && b > 0) foton(d, nivX(d)[1] + 2, (yE(Eo) + yE(p.Em)) / 2, xl(ls), 37, b, lysfarge(ls));
            if (ls && cc > 0) {
              d.c.globalAlpha = cc; d.c.strokeStyle = d.f.f1; d.c.lineWidth = 2; d.c.setLineDash([3, 3]);
              d.c.beginPath(); d.c.moveTo(d.X(xl(ls)), d.Y(30)); d.c.lineTo(d.X(xl(ls)), d.Y(37)); d.c.stroke(); d.c.setLineDash([]); d.c.globalAlpha = 1;
              d.tekst(d.X(xl(ls)), d.Y(37) - 24, `fra ditt nivå: ${nm(ls)}`, "center", d.f.f1, 12);
            }
          },
        };
      },
      utfall(p, x) {
        const fasit = NYE.ovreniva.fasit(p);
        if (TREFF.avvik(x, fasit) <= 0.005) return `Riktig. Det øvre nivået ligger på ${ev(-fasit)}, og hoppet gir akkurat linja på ${sif(p.l)} nm.`;
        if (-x <= p.Em) return `Med ditt svar ligger det øvre nivået ikke over det nedre, så det blir ingen linje. Riktig nivå er ${ev(-fasit)}.`;
        return `Med ditt nivå ville linja ligget på ${nm(lambda(-x - p.Em))}, ikke på ${sif(p.l)} nm.`;
      },
    },
    ionisering: {
      navn: "Løsrivelsen",
      gen: (r) => ({ n: r.heltall(2, 5) }),
      fasit: (p) => BOHR / (p.n * p.n * H),
      symbol: "f", enhet: "Hz",
      tekst: (p) => `Et hydrogenatom er i nivå n = ${p.n}. Hva er den minste frekvensen et foton kan ha for å rive elektronet løs fra atomet? Energinivåene i hydrogen er E<sub>n</sub> = −B/n² med B = 2,18 · 10⁻¹⁸ J.`,
      losning: (p) => ["For å rive løs elektronet må fotonet minst gi det energien som trengs for å komme fra nivå n opp til 0: hf = B/n².",
        `E = 2,18 · 10⁻¹⁸ J / ${p.n}² = ${vit(BOHR / (p.n * p.n))} J`,
        `f = E/h = ${vit(BOHR / (p.n * p.n))} J / 6,63 · 10⁻³⁴ Js = ${vit(NYE.ionisering.fasit(p))} Hz`],
      scene(p, fs) {
        const fasit = NYE.ionisering.fasit(p), En = -BEV / (p.n * p.n), Ef = (H * fs) / E, Eslutt = En + Ef, ls = fs > 0 ? (1e9 * CL) / fs : 500;
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), a = myk(del(u, 0.3, 0.6)), b = del(u, 0.6, 1);
            nivaer(d, hydrogen(6, [p.n]), yH);
            if (u > 0) foton(d, 0, yH(En) + 2, nivX(d)[2] - 2, yH(En) + 2, del(u, 0, 0.3), lysfarge(ls));
            let y = yH(En) + (yH(Math.min(Eslutt, 0.6)) - yH(En)) * a, x = nivX(d)[2];
            if (u >= 0.6 && Eslutt >= 0) x += 20 * b;                                   // elektronet forsvinner
            else if (u >= 0.6) y = yH(Eslutt) + (yH(En) - yH(Eslutt)) * myk(b);             // for lite energi: faller tilbake
            elektron(d, x, y);
            // På små skjermer står tekstene med fast avstand og på flere linjer
            const lite = smal(d), xt = d.X(lite ? 74 : 70), linje = (y, nr) => (lite ? d.Y(50) + 16 * nr : d.Y(y));
            const skriv = (y, nr, deler, farge) => (lite ? deler : [deler.join(" ")]).forEach((s, i) => d.tekst(xt, linje(y, nr + i), s, "center", farge, 12));
            if (u > 0) skriv(46, 0, [`Fotonet har ${ev(Ef)}${fs > 0 ? "," : ""}`, ...(fs > 0 ? [`λ = ${nm(ls)}`] : [])], d.f.f1);
            d.tekst(xt, linje(40, 2.2), `Elektronet trenger ${ev(-En)}`, "center", d.f.dempet, 12);
            if (u >= 0.6) skriv(33, 3.4, Eslutt >= 0 ? ["Elektronet ble revet løs."] : ["For lite energi.", "Elektronet blir i atomet."], Eslutt >= 0 ? d.f.blekk : d.f.f1);
            logmaaler(d, { x0: 52, x1: 94, y: 14, svar: fs, fasit, u, fmt: (v) => `${vit(v)} Hz` });
          },
        };
      },
      utfall(p, fs) {
        const fasit = NYE.ionisering.fasit(p), En = BEV / (p.n * p.n), Ef = (H * fs) / E;
        if (TREFF.avvik(fs, fasit) <= 0.005) return `Akkurat nok. Fotonet gir elektronet ${ev(En)}, som er det som trengs fra n = ${p.n}.`;
        if (Ef < En) return `Fotonet har ${ev(Ef)}, men elektronet trenger ${ev(En)}. Det blir i atomet.`;
        return `Elektronet ble revet løs, men fotonet hadde ${ev(Ef - En)} for mye. Du skulle finne den minste frekvensen.`;
      },
    },
    laser: {
      navn: "Laserpekeren",
      gen: (r) => ({ P: r.tall(1, 5, 1), l: LASER[r.heltall(0, 5)] }),
      fasit: (p) => (p.P * 1e-3 * p.l * 1e-9) / (H * CL),
      symbol: "N", enhet: "fotoner/s",
      tekst: (p) => `En laserpeker sender ut lys med bølgelengden ${sif(p.l)} nm og effekten ${sif(p.P)} mW. Hvor mange fotoner sender den ut per sekund?`,
      losning: (p) => {
        const Ef = (H * CL) / (p.l * 1e-9);
        return ["Effekten er energien per sekund. Del den på energien til ett foton, E = hc/λ. Husk å gjøre om mW til W og nm til m.",
          `E<sub>foton</sub> = 6,63 · 10⁻³⁴ Js · 3,00 · 10⁸ m/s / (${sif(p.l)} · 10⁻⁹ m) = ${vit(Ef)} J`,
          `N = P/E = ${sif(p.P)} · 10⁻³ W / ${vit(Ef)} J = ${vit(NYE.laser.fasit(p))} per sekund`];
      },
      scene(p, N) {
        const fasit = NYE.laser.fasit(p), farge = lysfarge(p.l);
        return {
          omr: OMR, T,
          tegn(d, t) {
            const u = fram(t), { c, f, X, Y } = d;
            rute(d, 6, 30, 26, 38, f.flate, f.blekk);
            d.tekst(X(16), Y(34), "Laser", "center", f.blekk, 12);
            d.tekst(X(16), Y(26), `${sif(p.l)} nm, ${sif(p.P)} mW`, "center", f.dempet, 12);
            rute(d, 80, 28, 92, 40, f.flate, f.blekk);
            d.tekst(X(86), Y(43), "Detektor", "center", f.dempet, 12);
            if (u > 0) {
              c.strokeStyle = farge; c.globalAlpha = 0.35; c.lineWidth = 3; c.beginPath(); c.moveTo(X(26), Y(34)); c.lineTo(X(80), Y(34)); c.stroke(); c.globalAlpha = 1;
              for (let i = 0; i < 12; i++) { const x = 26 + ((i * 4.5 + 60 * u) % 54); c.fillStyle = farge; c.beginPath(); c.arc(X(x), Y(34), 3.5, 0, 2 * Math.PI); c.fill(); }
              d.tekst(X(86), Y(24), `${vit(Math.max(N * myk(u), 1))} per s`, "center", f.f1, 12);
            }
            logmaaler(d, { x0: 18, x1: 92, y: 10, svar: N, fasit, u, fmt: (v) => vit(v) });
          },
        };
      },
      utfall(p, N) {
        const fasit = NYE.laser.fasit(p);
        if (TREFF.avvik(N, fasit) <= 0.005) return `Riktig. Detektoren teller ${vit(fasit)} fotoner per sekund.`;
        const x = N / fasit;
        if (x > 500 && x < 2000) return `Detektoren teller ${vit(fasit)} per sekund. Du er omtrent 1000 ganger for høyt. Har du gjort om fra mW til W?`;
        return `Detektoren teller ${vit(fasit)} fotoner per sekund, ikke ${vit(N)}.`;
      },
    },
  };
  for (const [id, def] of Object.entries(NYE)) { if (TYPER[id]) throw new Error("Brett-id-en finnes fra før: " + id); TYPER[id] = def; }
  // Samme rekkefølge som i fl_treff_start i spill.sql
  BANER.spektrum = { navn: "Fysikk 1: Atomer og lys", brett: ["hlinje", "ukjent", "absorpsjon", "ovreniva", "ionisering", "laser"] };
  if (typeof module !== "undefined") module.exports = TREFF;
})(typeof TREFF !== "undefined" ? TREFF : require("./figurer.js"));
