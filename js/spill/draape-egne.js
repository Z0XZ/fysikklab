// Siste dråpe: brettene elevene lager selv. Formatet, lenken og kravene. Ingen tegning og ingen DOM. Kjøres også i Node av bygg/tester/draape-egne.mjs.
// Selve brettbyggeren er i draape-bygg.js.
//
// Et brett er bare tall: navnet velges fra to ordlister, så ingen kan skrive fritekst i en lenke. Alt som leses fra en lenke, går gjennom rett(), som tvinger tallene
// innenfor grensene. Endre aldri formatene, ordlistene eller fargene uten nytt versjonsnummer. Nye ord og farger kan stå sist.
//   ?brett=EB1.<data>.<sjekksum>    et brett med bare bakke, slik de første brettene var. Brukes fortsatt når brettet ikke har elementer.
//   ?brett=EB2.<data>.<sjekksum>    et brett med elementer: luft, vind, felt, is eller last, og kravet om at brettet bare skal regnes
//   ?brett=EB3.<data>.<sjekksum>    som EB2, og i tillegg lys og kjelke. Brukes bare når et av dem er på brettet.
//   ?verden=EV1.<data>.<sjekksum>   en verden: navn og to til fire brett, hvert som i EB2, men med færre punkter i spøkelset. EV2 har brettene som i EB3.
// Elementene i et brett: luft (kg/m³, 0 er av), vind [m/s, fra høyden y], felt [1 elektrisk eller 2 magnetisk, x0, x1, styrke], is [masse, temperatur, dybden ned til
// landingsplassen], last [masse, x], skjerm (fallskjermen er med), kun (tastene er av), lys [x0, x1, strålingstetthet i kW/m²] og kjelke [friksjonstall, x der isbakken
// slutter]. Et element som er av, er [0]. Isbakken er rett fra starten til dit den slutter, og så kommer en vannrett hoppkant.
// Høydene i et brett (h, start, krystaller) måles fra bunnen av tegneflaten. bane() flytter alt, så landingsplassen ligger i y = 0 som på de andre brettene.
(function () {
  "use strict";
  const D = typeof module !== "undefined" && module.exports ? require("./draape-fysikk.js") : window.DRAAPE;
  const BREDDE = 240, STEG = 10, N = BREDDE / STEG + 1, MAKS_H = 110, TOPP = 150, HALV = 14, MIN_AVSTAND = 40, SPOR_N = 60, SKINNE = 6;   // SKINNE: så langt stikker skinna ut fra hoppkanten
  const FORST = "Stjerne Støv Frost Måne Komet Skygge Sølv Rust Tåke Ekko Torden Glimmer Kobber Midnatts Vinter Drage Ulve Storm Lyn Krystall Aske Is Stein Trolle".split(" ");
  const SIST = "ryggen dalen kløfta toppen sletta juvet tindene gropa kammen porten havna spranget stupet skaret bakken hylla trappa svingen passet krona buen kanten veggen løypa".split(" ");
  const FARGER = [["Måneskinn", "ned"], ["Solnedgang", "fjell"], ["Grønt lys", "sjakt"], ["Kobber", "gruva"], ["Blå time", "ekstra1"], ["Nordlys", "ekstra2"], ["Is", "is1"], ["Rosa is", "is2"], ["Uvær", "stormen"], ["Grønn glød", "magnet"]];
  const VSIST = "riket landet øyene havet verdenen månene beltet tåka ringen skogen ødet hvelvet dypet porten sirkelen kysten".split(" "), MIN_V = 2, MAKS_V = 4;   // navnet på en verden: et ord fra FORST og ett herfra
  const klem = (x, a, b) => Math.max(a, Math.min(b, x)), hel = (x, a, b) => klem(Math.round(Number(x) || 0), a, b), navn = (b) => FORST[b.navn[0]] + SIST[b.navn[1]], vnavn = (v) => FORST[v.navn[0]] + VSIST[v.navn[1]];

  // Høyden til terrenget i x, med de flate plassene: landingen, starten og lasta
  const plasser = (b) => [b.mal, ...(b.staar && !b.kjelke?.[0] ? [b.start[0]] : []), ...(b.last?.[0] ? [b.last[1]] : [])];
  const flat = (b, x) => { const p = plasser(b).find((q) => Math.abs(x - q) <= HALV + 2); return p === undefined ? null : b.h[p / STEG]; };
  const bunn = (b) => b.h[b.mal / STEG] - (b.is?.[0] ? b.is[2] : 0);   // landingsplassen, som er y = 0 i spillet. Med is ligger den under bakken.
  // Isbakken: starten, slutten, og kanten av den vannrette delen etter den
  const bakke = (b) => { if (!b.kjelke?.[0]) return null; const x0 = b.start[0], x1 = b.kjelke[1], r = Math.sign(x1 - x0); return { x0, x1, r, kant: x1 + r * STEG, y0: b.h[x0 / STEG], y1: b.h[x1 / STEG] }; };
  function hoyde(b, x) {
    const f = flat(b, x); if (f !== null) return f; const K = bakke(b); if (K && (x - K.x0) * K.r >= 0 && (x - K.kant) * K.r <= 0) return (x - K.x1) * K.r >= 0 ? K.y1 : K.y0 + ((K.y1 - K.y0) * (x - K.x0)) / (K.x1 - K.x0); const q = klem(x, 0, BREDDE) / STEG, i = Math.min(N - 2, Math.floor(q)), u = q - i, glatt = (v) => v * v * (3 - 2 * v); let y = b.h[i] + (b.h[i + 1] - b.h[i]) * glatt(u);
    for (const p of plasser(b)) { const d = Math.abs(x - p) - HALV - 2; if (d < 8) y = b.h[p / STEG] + (y - b.h[p / STEG]) * glatt(d / 8); }   // en skråning ned til plassen
    return y;
  }
  // Høyeste punkt under skipet eller en krystall
  const under = (b, x, r = 6) => Math.max(...[-r, -r / 2, 0, r / 2, r].map((d) => hoyde(b, klem(x + d, 0, BREDDE))));

  // Tvinger alle tallene innenfor grensene. Et brett som er lovlig, kommer uendret ut.
  function rett(inn) {
    const b = { navn: [hel(inn.navn?.[0], 0, FORST.length - 1), hel(inn.navn?.[1], 0, SIST.length - 1)], farge: hel(inn.farge, 0, FARGER.length - 1), g: hel(inn.g * 10, 8, 40) / 10, tank: hel(inn.tank, 5, 60), staar: !!inn.staar };
    b.h = Array.from({ length: N }, (_, i) => hel(inn.h?.[i], 0, MAKS_H)); b.mal = hel(inn.mal / STEG, 2, N - 3) * STEG;
    let x = hel(inn.start?.[0], 6, BREDDE - 6);
    if (b.staar) { x = hel(x / STEG, 2, N - 3) * STEG; if (Math.abs(x - b.mal) < MIN_AVSTAND) x = b.mal + (x > b.mal || b.mal < 2 * STEG + MIN_AVSTAND ? 1 : -1) * MIN_AVSTAND; if (x > (N - 3) * STEG) x = b.mal - MIN_AVSTAND; }
    // Kjelken: lasta, lufta og vinden er av. Isbakken går mot landingsplassen, er høyst 45° bratt og bratt nok til at kjelken når kanten, og etter kanten er det et stup.
    const J = inn.kjelke; b.kjelke = [0];
    if (Number(J?.[0])) {
      const my = hel(J[0] * 100, 5, 40) / 100, x0 = Array.from({ length: N - 4 }, (_, i) => (i + 2) * STEG).filter((p) => Math.abs(p - b.mal) >= 80).sort((p, q) => Math.abs(p - x) - Math.abs(q - x))[0], r = Math.sign(b.mal - x0), dx = klem(hel(((J[1] - x0) * r) / STEG, 3, N) * STEG, 30, Math.abs(b.mal - x0) - 50);
      const i0 = x0 / STEG, i1 = (x0 + r * dx) / STEG, fall = Math.ceil(my * (dx + STEG + SKINNE) + 4); x = x0; b.staar = true; b.kjelke = [my, x0 + r * dx];
      b.h[i1] = klem(b.h[i1], 20, MAKS_H - fall); b.h[i0] = klem(b.h[i0], b.h[i1] + fall, Math.min(MAKS_H, b.h[i1] + dx)); b.h[i0 - r] = Math.min(b.h[i0 - r], b.h[i0]); b.h[i1 + r] = b.h[i1]; b.h[i1 + 2 * r] = Math.min(b.h[i1 + 2 * r], b.h[i1] - 15);
      for (let i = i0 + r; i !== i1; i += r) b.h[i] = Math.round(b.h[i0] + ((b.h[i1] - b.h[i0]) * (i - i0)) / (i1 - i0));
    }
    const kj = !!b.kjelke[0]; b.start = [x, 0];
    const paa = (a, v) => Number(a?.[0]) && v, L = Number(inn.luft) && !kj ? hel(inn.luft * 10, 5, 30) / 10 : 0, V = inn.vind, F = inn.felt, I = inn.is, W = inn.last;
    b.luft = L; b.vind = paa(V, L) ? [hel(V[0], -20, 20), hel(V[1], 0, TOPP)] : [0]; if (!b.vind[0]) b.vind = [0];
    if (paa(F, true)) { const t = hel(F[0], 1, 2), a = hel(F[1] / STEG, 0, N - 4) * STEG, c = Math.max(a + 3 * STEG, hel(F[2] / STEG, 3, N - 1) * STEG); b.felt = [t, a, c, t === 1 ? hel(F[3] / 50, 2, 16) * 50 : hel(F[3] / 5, 2, 20) * 5]; } else b.felt = [0];
    b.is = paa(I, true) ? [hel(I[0] / 50, 4, 24) * 50, hel(I[1] / 5, -20, -1) * 5, hel(I[2], 15, 40)] : [0];
    b.last = [0]; if (paa(W, !b.is[0] && !kj)) {   // lasta står på en egen plass, og isen kan ikke bære den
      const opptatt = plasser(b), fri = Array.from({ length: N - 4 }, (_, i) => (i + 2) * STEG).filter((p) => opptatt.every((q) => Math.abs(p - q) >= MIN_AVSTAND)).sort((p, q) => Math.abs(p - W[1]) - Math.abs(q - W[1])); b.last = [hel(W[0] / 50, 2, 16) * 50, fri[0]];
    }
    b.skjerm = !!inn.skjerm && !!L; b.kun = !!inn.kun;
    const S = inn.lys; if (Array.isArray(S) && S.length > 1) { const a = hel(S[0] / STEG, 0, N - 4) * STEG; b.lys = [a, Math.max(a + 3 * STEG, hel(S[1] / STEG, 3, N - 1) * STEG), hel(S[2] / 10, 5, 50) * 10]; } else b.lys = [0];
    b.start[1] = b.staar ? b.h[x / STEG] : hel(Math.max(Number(inn.start?.[1]) || 0, Math.ceil(under(b, x)) + 15), 0, TOPP);
    b.v = b.staar ? [0, 0] : [hel(inn.v?.[0], -40, 40), hel(inn.v?.[1], -40, 20)];
    b.kry = [0, 1, 2].map((i) => { const kx = hel(inn.kry?.[i]?.[0], 6, BREDDE - 6); return [kx, hel(Math.max(Number(inn.kry?.[i]?.[1]) || 0, Math.ceil(under(b, kx, 3)) + 6), 0, TOPP + 5)]; });
    return b;
  }

  // Brettet i samme form som i draape-fysikk.js. krav: { drivstoff, tid } fra den beste flygingen til den som lagde det.
  const ru = (x) => { const s = Math.sin(x * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s) - 0.5; };
  function bane(b, krav, id = "egen") {
    const h0 = bunn(b), topp = [], pl = plasser(b), K = bakke(b), lys = b.lys.length > 1, [m, T, dybde] = b.is, is = !!m, [f, fx0, fx1, styrke] = b.felt, last = b.last[0], tx = (x, n = 1) => x.toFixed(n).replace(".", ",").replace("-", "−");
    for (let x = 0; x <= BREDDE; x += 2.5) if (flat(b, x) === null) topp.push([x, hoyde(b, x) - h0 + (x > 0 && x < BREDDE && !(K && (x - K.x0) * K.r > -8 && (x - K.kant) * K.r <= 0) && pl.every((p) => Math.abs(x - p) > HALV + 5) ? ru(x) * 1.3 : 0)]);
    for (const p of pl) for (const d of [-HALV - 2, HALV + 2]) topp.push([p + d, b.h[p / STEG] - h0]);
    topp.sort((p, q) => p[0] - q[0]); const y = [b.h[0] - h0, b.h[N - 1] - h0], ned = Math.min(-60 - h0, -60);
    if (is) {   // sjakta under isen, ned til landingsplassen
      const i = topp.findIndex((p) => p[0] >= b.mal), v = [[-14, dybde], [-14, dybde - 7], [-18, dybde - 9.5], [-20, dybde * 0.45], [-17, 0]]; topp.splice(i, 0, ...v.map(([x, q]) => [b.mal + x, q]), ...v.reverse().map(([x, q]) => [b.mal - x, q]));
      for (let j = topp.length - 1; j >= 0; j--) if (topp[j][1] === dybde && Math.abs(topp[j][0] - b.mal) < 14) topp.splice(j, 1);
    }
    const terreng = [[[-400, ned], [-400, y[0] + 14], [-60, y[0] + 10], [-22, y[0] + 4], ...topp, [BREDDE + 22, y[1] + 4], [BREDDE + 60, y[1] + 10], [640, y[1] + 14], [640, ned]]];
    const dx = b.start[0] - b.mal, rettNed = !b.staar && Math.abs(dx) <= 8 && !b.v[0] && !is && !last && !b.vind[0], hoyest = Math.max(b.start[1], ...b.h, ...b.kry.map((k) => k[1]));
    const typer = [...(K ? ["slipp"] : []), ...(rettNed ? ["landing", "tid", "skra", "vent"] : ["skra", "vent", "landing", "tid"]), ...(b.skjerm ? ["skjerm"] : []), ...(f ? ["ladning"] : []), ...(is ? ["varm"] : [])], program = rettNed && b.skjerm ? "skjerm" : typer[0], vy = b.vind[1] - h0;
    const mer = [K && `Skipet står på en kjelke øverst i en isbakke. Friksjonstallet er ${tx(b.kjelke[0], 2)}.`, lys && `En stjerne lyser med ${b.lys[2]} kW/m² i et felt som er ${b.lys[1] - b.lys[0]} m bredt.`, b.luft && `Lufta har tettheten ${tx(b.luft)} kg/m³.`, b.vind[0] && `${vy > 4 ? `Over ${tx(vy, 0)} m blåser det` : "Det blåser"} ${Math.abs(b.vind[0])} m/s mot ${b.vind[0] > 0 ? "høyre" : "venstre"}.`, f === 1 && `Det elektriske feltet er ${styrke} N/C rett oppover.`, f === 2 && `Magnetfeltet er ${styrke} T inn i skjermen.`, is && `Landingsplassen ligger ${dybde} m under isen.`, last && `Hent lasta på ${last} kg, og sett den på landingsplassen.`].filter(Boolean).join(" ");
    return { id, egen: true, verden: "egen", navn: navn(b), palett: FARGER[b.farge][1], g: b.g, tank: b.tank, start: { x: b.start[0], y: b.start[1] - h0, vx: b.v[0], vy: b.v[1] }, krav: krav || { drivstoff: b.tank, tid: 99 },
      ...(b.luft ? { luft: b.luft } : {}), ...(b.vind[0] ? { vind: [{ y: vy, vx: b.vind[0] }] } : {}), ...(f ? { q: 0, sone: { x0: fx0, x1: fx1, [f === 1 ? "E" : "B"]: styrke }, ...(f === 1 ? { maksQ: 20 } : {}) } : {}),
      ...(is ? { varme: { P: 4e7, c: 2100, l: 334000 }, bakvegg: [[b.mal - 22, -4], [b.mal - 22, dybde - 4], [b.mal + 22, dybde - 4], [b.mal + 22, -4]] } : {}), ...(last ? { last: { m: last, x: b.last[1], y: b.h[b.last[1] / STEG] - h0 + D.LAST } } : {}), ...(b.kun ? { kun: true } : {}),
      ...(K || lys ? { tillegg: { ...(lys ? { lys: { x0: b.lys[0], x1: b.lys[1], E: b.lys[2] * 1000 } } : {}), ...(K ? { kjelke: { ...K, y0: K.y0 - h0, y1: K.y1 - h0, my: b.kjelke[0], a: (Math.atan((K.y0 - K.y1) / Math.abs(K.x1 - K.x0)) * 180) / Math.PI, L: Math.hypot(K.x1 - K.x0, K.y0 - K.y1), flat: STEG + SKINNE } } : {}) } } : {}),
      ...(K ? { hint: "<p>Finn først farten skipet trenger når det forlater hoppkanten. Friksjonen gjør et arbeid både i bakken og på den vannrette delen, og normalkraften er ikke like stor de to stedene.</p>" } : {}),
      felt: [-12, BREDDE + 12, Math.min(0, ...b.h.map((q) => q - h0)) - 14, Math.max(hoyest - h0 + 16, 100)], maal: last ? "lever" : "land", program, typer, krystaller: b.kry.map(([x, q]) => [x, q - h0]), terreng,
      plasser: [...(b.staar && !K ? [{ x0: b.start[0] - HALV, x1: b.start[0] + HALV, y: b.start[1] - h0, start: true }] : []), ...(last ? [{ x0: b.last[1] - HALV, x1: b.last[1] + HALV, y: b.h[b.last[1] / STEG] - h0, last: true }] : []), ...(is ? [{ x0: b.mal - HALV, x1: b.mal + HALV, y: dybde, is: { m, T } }] : []), { x0: b.mal - HALV, x1: b.mal + HALV, y: 0, mal: true }],
      intro: `${K ? "Du starter i en skråning" : b.staar ? "Du står på bakken" : b.v[0] || b.v[1] ? `Du starter med farten ${String(Math.hypot(...b.v).toFixed(1)).replace(".", ",")} m/s` : "Du starter i ro i lufta"}. Tyngdeakselerasjonen er ${b.g.toFixed(1).replace(".", ",")} m/s².${mer ? " " + mer : ""}`,
      sporsmal: K ? `Hvilken fart må skipet ha fra hoppkanten? Hvor langt oppe i isbakken må kjelken slippes da?${lys ? " Tåler skjoldet turen gjennom lyset?" : ""}` : is ? "Hvor lenge må motoren varme for å smelte isen? Hvor høyt over plassen må du så begynne å bremse?" : last ? "Motoren skyver på både skipet og lasta når tauet er stramt. Hvor stor blir akselerasjonen da?" : program === "skjerm" ? "Hvor stor må fallskjermen være for at skipet skal falle med konstant fart rett under 3 m/s?" : lys ? "Hvor lenge tåler skjoldet lyset? Hvor fort må skipet fly gjennom det da?" : f === 1 ? "Hvilken ladning gjør den elektriske kraften like stor som tyngden?" : f === 2 ? "Hvilken ladning og fart gjør den magnetiske kraften like stor som tyngden?" : rettNed ? "Hvor høyt over landingsplassen må motoren starte for at skipet akkurat skal stoppe ved bakken?" : "Del turen i biter med konstant akselerasjon. Hvor lenge må motoren gå i hver bit, og med hvilken helling?" };
  }

  // Kravene til stjernene: litt slakkere enn den beste flygingen til den som lagde brettet, så begge kan nås i samme tur
  const kravFra = (f) => ({ drivstoff: Math.ceil((f.brukt * 1.04 + 0.1) * 10 - 1e-9) / 10, tid: Math.ceil((f.t * 1.04 + 0.2) * 10 - 1e-9) / 10 });
  // Et brett kan deles når den som lagde det, har landet, og har tatt alle krystallene (gjerne i flere turer)
  const mangler = (e) => { const n = 3 - (e.tatt || []).filter(Boolean).length; return [!e.beste && "å lande", n && `${n} ${n > 1 ? "krystaller" : "krystall"}`].filter(Boolean).join(" og "); };

  // ---------- Lenken ----------
  const ALFA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const tilTekst = (b) => { let ut = ""; for (let i = 0; i < b.length; i += 3) { const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0), k = Math.min(4, b.length - i + 1); for (let j = 0; j < k; j++) ut += ALFA[(n >> (18 - 6 * j)) & 63]; } return ut; };
  const fraTekst = (t) => { const ut = []; for (let i = 0; i < t.length; i += 4) { let n = 0; const k = Math.min(4, t.length - i); for (let j = 0; j < 4; j++) n = (n << 6) | (j < k ? ALFA.indexOf(t[i + j]) : 0); for (let j = 0; j < k - 1; j++) ut.push((n >> (16 - 8 * j)) & 255); } return ut; };
  const sum = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
  // Spøkelset: flygingen som 60 punkter med like lang tid mellom
  function ved(p, t) { let a = 0, b = p.length / 4 - 1; while (b - a > 1) { const m = (a + b) >> 1; if (p[m * 4] <= t) a = m; else b = m; } const u = klem((t - p[a * 4]) / (p[b * 4] - p[a * 4] || 1), 0, 1), v = p[b * 4 + 3] - p[a * 4 + 3]; return [1, 2].map((i) => p[a * 4 + i] + (p[b * 4 + i] - p[a * 4 + i]) * u).concat(p[a * 4 + 3] + (Math.abs(v) > 180 ? 0 : v * u)); }
  const nyere = (b) => b.lys.length > 1 || !!b.kjelke[0];
  // Brettet og den beste turen som bytes. n er antall biter i spøkelset. e: { brett, beste: { t, brukt, spor } }
  const enkelt = (b) => !b.luft && !b.felt[0] && !b.is[0] && !b.last[0] && !b.kun && b.farge < 8 && !nyere(b);   // går i det gamle formatet
  const nivaa = (b) => (enkelt(b) ? 1 : nyere(b) ? 3 : 2);   // EB1, EB2 eller EB3
  function tilBytes(e, niva, n) {
    const b = rett(e.brett), k = kravFra(e.beste), h0 = bunn(b), T = e.beste.t, ut = [b.navn[0], b.navn[1], b.farge, Math.round(b.g * 10), b.tank, b.staar ? 1 : 0, b.start[0], b.start[1], b.v[0] + 64, b.v[1] + 64, b.mal, ...b.h, ...b.kry.flat()], to = (x) => { const q = hel(x, 0, 65535); ut.push(q >> 8, q & 255); };
    if (niva > 1) { const [w, wy = 0] = b.vind, [f, x0 = 0, x1 = 0, st = 0] = b.felt, [im, iT = 0, id = 0] = b.is, [lm, lx = 0] = b.last; ut.push(Math.round(b.luft * 10), w + 64, wy, f, x0, x1, f === 1 ? st / 10 : st, im / 10, -iT, id, lm / 10, lx, (b.skjerm ? 1 : 0) + (b.kun ? 2 : 0), n); }
    if (niva > 2) { const [a, c = 0, E = 0] = b.lys, [my, xe = 0] = b.kjelke; ut.push(a, c, E / 10, Math.round(my * 100), xe); }
    to(k.drivstoff * 10); to(k.tid * 10); to(T * 100); to(e.beste.brukt * 100);
    for (let i = 0; i <= n; i++) { const [x, y, v] = ved(e.beste.spor, (T * i) / n), a = hel((x + 80) * 10, 0, 4095), c = hel((y + h0 + 40) * 10, 0, 4095); ut.push(a >> 4, ((a & 15) << 4) | (c >> 8), c & 255, hel((((v % 360) + 360) % 360) / 1.5, 0, 239)); }
    return ut;
  }
  // Leser et brett fra byte nummer i. Gir { brett, krav, beste, i } eller null. Tall utenfor grensene kommer ikke fra brettbyggeren og avvises.
  function fraBytes(d, i, niva) {
    const hode = d.slice(i, (i += 11)), h = d.slice(i, (i += N)), kry = [0, 1, 2].map(() => [d[i++], d[i++]]), to = () => { const q = d[i] * 256 + d[i + 1]; i += 2; return q; }; let n = SPOR_N;
    const inn = { navn: [hode[0], hode[1]], farge: hode[2], g: hode[3] / 10, tank: hode[4], staar: hode[5] === 1, start: [hode[6], hode[7]], v: [hode[8] - 64, hode[9] - 64], mal: hode[10], h, kry };
    if (niva > 1) { const [l, w, wy, f, x0, x1, st, im, iT, id, lm, lx, merker, k] = d.slice(i, (i += 14)); Object.assign(inn, { luft: l / 10, vind: w === 64 ? [0] : [w - 64, wy], felt: f ? [f, x0, x1, f === 1 ? st * 10 : st] : [0], is: im ? [im * 10, -iT, id] : [0], last: lm ? [lm * 10, lx] : [0], skjerm: !!(merker & 1), kun: !!(merker & 2) }); n = k; }
    if (niva > 2) { const [a, c, E, my, xe] = d.slice(i, (i += 5)); Object.assign(inn, { lys: E ? [a, c, E * 10] : [0], kjelke: my ? [my / 100, xe] : [0] }); }
    if (!(n >= 20 && n <= SPOR_N) || d.length < i + 8 + 4 * (n + 1)) return null; const b = rett(inn); if (JSON.stringify(b) !== JSON.stringify({ ...b, ...inn })) return null;
    const krav = { drivstoff: to() / 10, tid: to() / 10 }, T = to() / 100, brukt = to() / 100, h0 = bunn(b), spor = []; if (!(T > 0.5 && T < 300 && krav.tid >= T && krav.drivstoff >= brukt - 0.01)) return null;
    for (let j = 0; j <= n; j++) { const v = d[i + 3] * 1.5; spor.push(+((T * j) / n).toFixed(3), (d[i] * 16 + (d[i + 1] >> 4)) / 10 - 80, ((d[i + 1] & 15) * 256 + d[i + 2]) / 10 - 40 - h0, v > 180 ? v - 360 : v); i += 4; }
    return { brett: b, krav, beste: { t: T, brukt, spor }, i };
  }
  const pakk = (type, ut) => { const t = tilTekst(ut); return `${type}.${t}.${sum(t)}`; };
  function pakkUt(tekst, navn_, typer) { const m = String(tekst || "").trim().match(/^(?:.*[?&](\w+)=)?(E[BV]\d)\.([A-Za-z0-9_-]{40,1700})\.([a-z0-9]{1,8})$/); return m && (!m[1] || m[1] === navn_) && typer.includes(m[2]) && sum(m[3]) === m[4] ? { type: m[2], d: fraTekst(m[3]), nokkel: m[4] } : null; }
  const lenke = (e) => { const n = nivaa(rett(e.brett)); return pakk(`EB${n}`, tilBytes(e, n, SPOR_N)); };
  // Gir { brett, krav, beste: { t, brukt, spor }, nokkel } eller null når lenken er ødelagt
  function lesLenke(tekst) { const m = pakkUt(tekst, "brett", ["EB1", "EB2", "EB3"]), q = m && fraBytes(m.d, 0, +m.type[2]); return q && q.i === m.d.length ? { brett: q.brett, krav: q.krav, beste: q.beste, nokkel: m.nokkel } : null; }
  // En verden: v er { navn: [i, j] }, og liste er brettene som i lenke()
  const vlenke = (v, liste) => { const n = liste.some((e) => nyere(rett(e.brett))) ? 3 : 2; return pakk(`EV${n - 1}`, [v.navn[0], v.navn[1], liste.length, ...liste.flatMap((e) => tilBytes(e, n, 40))]); };
  function lesVlenke(tekst) {
    const m = pakkUt(tekst, "verden", ["EV1", "EV2"]); if (!m) return null; const [a, b, n] = m.d, brett = []; let i = 3; if (!(a < FORST.length && b < VSIST.length && n >= MIN_V && n <= MAKS_V)) return null;
    for (let j = 0; j < n; j++) { const q = fraBytes(m.d, i, +m.type[2] + 1); if (!q) return null; i = q.i; brett.push({ brett: q.brett, krav: q.krav, beste: q.beste }); } return i === m.d.length ? { navn: [a, b], brett, nokkel: m.nokkel } : null;
  }

  // ---------- Nye brett ----------
  // Et ferdig utgangspunkt, så eleven starter med noe som kan flys: rolige bakker, start til venstre og landing til høyre
  function nytt(r = Math.random) {
    const a = r() * 6, c = r() * 6, h = Array.from({ length: N }, (_, i) => 22 + 13 * Math.sin(i / 3.1 + a) + 7 * Math.sin(i / 1.3 + c)), start = 20 + STEG * Math.floor(r() * 4), mal = 170 + STEG * Math.floor(r() * 5);
    return rett({ navn: [Math.floor(r() * FORST.length), Math.floor(r() * SIST.length)], farge: Math.floor(r() * FARGER.length), g: 1.6, tank: 30, staar: true, start: [start, 0], v: [0, 0], mal, h, kry: [0.28, 0.52, 0.76].map((u) => [start + (mal - start) * u, 60 + 25 * Math.sin(Math.PI * u)]) });
  }
  // Drar terrenget til høyden y i x. Punktene ved siden av følger litt med.
  function form(b, x, y, bred = 1) { const i = x / STEG; for (let j = 0; j < N; j++) { const u = Math.max(0, 1 - Math.abs(j - i) / (0.6 + bred)); if (u > 0) b.h[j] = klem(b.h[j] + (y - b.h[j]) * Math.min(1, u * 1.25), 0, MAKS_H); } return b; }

  // Gjelder en endring bare utseendet, er flygingen fortsatt gyldig
  const kjerne = (b) => JSON.stringify({ ...b, navn: 0, farge: 0 });
  // Nøkkelen til brettet i tellingen av beryktede brett (draape-beryktet.js): den samme for alle som har brettet, uansett navn, farger og krav.
  // Rekkefølgen må aldri endres. Et nytt element legges til på slutten, og bare når det er i bruk.
  function nokkel(brett) {
    const b = rett(brett), t = JSON.stringify([Math.round(b.g * 10), b.tank, b.staar ? 1 : 0, b.start, b.v, b.mal, b.h, b.kry, Math.round(b.luft * 10), b.vind, b.felt, b.is, b.last, b.skjerm ? 1 : 0, b.kun ? 1 : 0, ...(nyere(b) ? [b.lys, b.kjelke] : [])]);
    return [0, 1, 2, 3].map((n) => { let h = 2166136261; for (const c of `${n}|${t}|${n * 7919}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0).toString(16).padStart(8, "0"); }).join("");
  }
  const nyttVnavn = (r = Math.random) => [Math.floor(r() * FORST.length), Math.floor(r() * VSIST.length)];
  const API = { BREDDE, STEG, N, HALV, MAKS_H, TOPP, FORST, SIST, VSIST, FARGER, MIN_V, MAKS_V, navn, vnavn, nyttVnavn, hoyde, bakke, nyere, bunn, rett, bane, kravFra, mangler, enkelt, lenke, lesLenke, vlenke, lesVlenke, nytt, form, kjerne, nokkel };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_EGNE = API;
})();
