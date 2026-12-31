// Alt som er trykt, skrevet eller fotografert i Blyrommet i «Det låste laboratoriet»: brevet, platene, nøklene, filmen, nuklidekartet, tabellene, kortene og brettet.
// Hver funksjon gir en tegning (g, b, h) => … på et lerret, slik som i laas-moerke-bilder.js. Hvitt i tegningen er papiret, for den ganges med et blankt ark i rommet.
"use strict";
const LAAS_BLY_BILDER = (() => {
  const T = LAAS_BLY_TALL, { paa, skriv, rund, strek, flate, SV, HAAND, REN, TAU } = LAAS_MOERKE_BILDER.pensel, komma = (x, n) => x.toFixed(n).replace(".", ","), rute = (g, x, y, b, h, f) => { g.fillStyle = f; g.fillRect(x, y, b, h); }, midt = { a: "center" }, fet = { a: "center", fet: true };
  const HV = { n: "n", "H-1": "¹H", "H-2": "²H", "H-3": "³H", "He-3": "³He", "He-4": "⁴He", "C-12": "¹²C", "O-16": "¹⁶O", "Ne-20": "²⁰Ne", "Mg-24": "²⁴Mg" };

  // ---------- Papirene ----------
  const BREV = [["Dere fant fargene. Godt gjort."], [], ["Her inne er det det usynlige som teller."], [], ["Jeg la tre fotoplater i hver sin skuff,"], ["pakket i svart papir. Ingen av dem har"], ["sett lys. Likevel er én av dem svertet."], ["Se på skyggen. Den er nøkkelen.", 1], [], ["Skapet ved siden av har en teller som"], ["hører det dere ikke ser. Den finner"], ["klokka jeg gjemte. Klokka åpner loggen."], [], ["Hvor lenge er det siden jeg dro?"], ["Spør prøven.", 1], [], ["Falk"]];
  const brev = paa(1000, (g) => BREV.forEach(([t, r], i) => t && skriv(g, t, 74, 110 + 74 * i, 50, { f: r ? "#b01c10" : SV, font: HAAND, fet: true, maks: 860 })));
  const logg = (q) => paa(1000, (g) => { for (let i = 0; i < 9; i++) strek(g, [[50, 142 + 72 * i], [950, 142 + 72 * i]], 3, "#a9b8d0"); [`Prøve: ${T.STOFFNAVN[q.stoff]}`, "", `Dagen jeg dro: ${q.g0} per minutt`, `Uten prøve: ${q.b} per minutt`, "", "Tell igjen når dere kommer.", "Pengeskapet vil ha antall døgn."].forEach((t, i) => t && skriv(g, t, 66, 112 + 72 * i, 54, { font: HAAND, fet: true, maks: 870 })); });
  const tabell = (g, rader, y0, dy, s) => rader.forEach(([a, b], i) => { const y = y0 + dy * i; strek(g, [[60, y + dy / 2], [840, y + dy / 2]], 3, "#8d8a80"); skriv(g, a, 70, y, s); skriv(g, b, 830, y, s, { fet: true, a: "right" }); }), stor = (t) => t[0].toUpperCase() + t.slice(1);
  const halv = paa(900, (g) => { skriv(g, "Halveringstid", 450, 84, 84, fet); tabell(g, Object.entries(T.HALV).sort((a, b) => a[1] - b[1]).map(([k, v]) => [stor(T.STOFFNAVN[k]), `${komma(v, 1)} døgn`]), 222, 122, 62); });
  const NAVN = { n: "nøytron", H: "hydrogen", He: "helium", C: "karbon", O: "oksygen", Ne: "neon", Mg: "magnesium" }, langt = (k) => { const [s, a] = k.split("-"); return a ? `${NAVN[s]}-${a}` : NAVN[s]; };
  const masser = paa(900, (g) => { skriv(g, "Atommasser", 450, 78, 84, fet); skriv(g, "1 u = 1,66 · 10⁻²⁷ kg", 450, 152, 48, midt); tabell(g, Object.entries(T.ATOM).map(([k, m]) => [langt(k), `${komma(m, 5)} u`]), 246, 96, 54); });
  const binding = paa(1300, (g) => {
    const X = (a) => 150 + 1090 * a / 240, Y = (e) => 760 - 600 * e / 9; skriv(g, "Bindingsenergi per kjernepartikkel", 690, 58, 60, fet); for (let e = 0; e < 10; e += 2) { strek(g, [[150, Y(e)], [1240, Y(e)]], 3, "#b9b6ac"); skriv(g, String(e), 132, Y(e), 42, { a: "right" }); } for (let a = 0; a < 241; a += 40) skriv(g, String(a), X(a), 802, 42, midt); skriv(g, "massetall", 690, 860, 44, midt); skriv(g, "MeV", 150, 116, 42);
    const E = {}; for (let i = 0; i < T.BIND.length; i += 2) { rund(g, X(T.BIND[i]), Y(T.BIND[i + 1] / 100), 6, "#1f4a86"); E[T.BIND[i]] = Math.max(E[T.BIND[i]] || 0, T.BIND[i + 1] / 100); } for (const [a, t, dx, dy] of [[2, "²H", 52, 0], [4, "⁴He", 74, 62], [12, "¹²C", 84, 16], [56, "⁵⁶Fe", 20, -52], [238, "²³⁸U", -34, 60]]) { rund(g, X(a), Y(E[a]), 13, "#b82a1c"); skriv(g, t, X(a) + dx, Y(E[a]) + dy, 50, midt); }
  });
  const husk = paa(800, (g, H) => { rute(g, 0, 0, 800, H, "#f5c71a"); g.strokeStyle = "#141210"; g.lineWidth = 10; g.strokeRect(26, 26, 748, H - 52); g.fillStyle = "#141210"; for (const v of [90, 210, 330]) { g.beginPath(); g.moveTo(400, 230); g.arc(400, 230, 150, (v - 30) * TAU / 360, (v + 30) * TAU / 360); g.fill(); } rund(g, 400, 230, 48, "#f5c71a"); rund(g, 400, 230, 30, "#141210"); ["Kort tid", "Lang avstand", "Bly imellom"].forEach((t, i) => skriv(g, t, 400, 500 + 115 * i, 88, fet)); skriv(g, "Kildene tas bare med tang", 400, 890, 54, { ...midt, maks: 700 }); });
  const lapp = (t, s = 66) => paa(400, (g, H) => skriv(g, t, 200, H * .54, s, { ...fet, maks: 370 })), vindu = (n) => paa(400, (g, H) => { rute(g, 0, 0, 400, H, "#1a0d06"); skriv(g, String(n).padStart(4, "0"), 200, H * .55, 118, { ...fet, f: "#ff7a26" }); });
  const eksp = paa(400, (g, H) => { rute(g, 0, 0, 400, H, "#e2a94c"); skriv(g, "· 10⁻¹² J", 200, H / 2, 82, { ...midt, maks: 370 }); });
  // Urskiver: den skjulte klokka har svart glass, så bare tallene synes
  const skive = (svart) => paa(800, (g) => { const f = svart ? "#c4a463" : SV; if (svart) rute(g, 0, 0, 800, 800, "#0b0b0c"); for (let k = 0; k < 60; k++) { const a = TAU * k / 60, r = k % 5 ? 354 : 338; strek(g, [[400 + 372 * Math.sin(a), 400 - 372 * Math.cos(a)], [400 + r * Math.sin(a), 400 - r * Math.cos(a)]], k % 5 ? 4 : 8, f); } for (let k = 1; k < 13; k++) skriv(g, String(k), 400 + 292 * Math.sin(TAU * k / 12), 404 - 292 * Math.cos(TAU * k / 12), 62, { ...fet, f }); if (!svart) { for (const [v, l, w] of [[69, 170, 24], [108, 270, 15]]) strek(g, [[400, 400], [400 + l * Math.sin(v * TAU / 360), 400 - l * Math.cos(v * TAU / 360)]], w, SV); rund(g, 400, 400, 25, SV); } });
  const modell = (n) => paa(700, (g) => {
    const x = 350, y = 380, r = 235; if (n === 0) { const q = g.createRadialGradient(x - 80, y - 90, 10, x, y, r * 1.25); q.addColorStop(0, "#f0b27c"); q.addColorStop(1, "#7a431c"); rund(g, x, y, r, q); }
    if (n === 1) { rund(g, x, y, r, "#a9503c"); rund(g, x, y, r - 6, "#f3bfa6"); for (const [a, b] of [[0, 0], [110, -80], [-110, -80], [110, 90], [-110, 90], [0, -165], [0, 170], [175, 5], [-175, 5]]) { rund(g, x + a, y + b, 24, "#285aaa"); rute(g, x + a - 13, y + b - 3, 26, 6, "#fff"); } }
    if (n === 2) { for (const v of [0, 60, 120]) { g.save(); g.translate(x, y); g.rotate(v * TAU / 360); g.strokeStyle = "#5a5a60"; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, r, 85, 0, 0, TAU); g.stroke(); rund(g, r, 0, 20, "#285aaa"); g.restore(); } rund(g, x, y, 16, "#c8281e"); }
    skriv(g, MODELLER[n], x, 700, 82, fet); skriv(g, ["en hel kule", "elektroner i en positiv deig", "en liten kjerne i midten"][n], x, 784, 48, { ...midt, maks: 640 });
  }), MODELLER = ["Dalton", "Thomson", "Rutherford"];

  // ---------- Platene og nøklene ----------
  // En nøkkel med hodet til venstre og tennene ned. k er størrelsen
  const noekkel = (g, x, y, k, tenner, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, 95 * k, 0, TAU); g.arc(x, y, 45 * k, 0, TAU, true); g.fill(); g.fillRect(x + 80 * k, y - 22 * k, 480 * k, 44 * k); tenner.forEach((n, i) => g.fillRect(x + (330 + 82 * i) * k, y, 52 * k, (30 + 42 * n) * k)); };
  const NG = { b: 1760, h: 1000, dx: 440, dy: 333 };   // fire bortover og tre nedover
  const nokler = (rad) => paa(NG.b, (g, H) => {
    rute(g, 0, 0, NG.b, H, "#2c5a5e"); rad.forEach((t, i) => { const x = NG.dx * (i % 4) + 92, y = NG.dy * Math.floor(i / 4) + 118; noekkel(g, x + 9, y + 11, .52, t, "#17393c"); const q = g.createLinearGradient(0, y - 50, 0, y + 80); const [a, b] = [["#ffe39c", "#b07a26"], ["#f4f6f8", "#858c94"], ["#f6b78a", "#a0522a"]][i % 3]; q.addColorStop(0, a); q.addColorStop(1, b); noekkel(g, x, y, .52, t, q); rund(g, x, y - 20, 9, "#e9eef0"); skriv(g, String(i + 1), x + 150, y + 142, 62, { ...fet, f: "#ffffff" }); });
  });
  // En framkalt plate er mørk der den er truffet. Skyggen av nøkkelen blir lys, og kanten er uskarp fordi steinen er stor
  const plate = (tenner) => paa(1000, (g, H) => {
    if (tenner) { g.save(); g.translate(500, H / 2); g.scale(1, .70); const q = g.createRadialGradient(0, 0, 250, 0, 0, 520); q.addColorStop(0, "#1d1b1b"); q.addColorStop(.55, "#2b2828"); q.addColorStop(.8, "rgba(60,56,54,.55)"); q.addColorStop(1, "rgba(60,56,54,0)"); g.fillStyle = q; g.fillRect(-500, -560, 1000, 1120); g.restore(); const s = g.getTransform().a; g.save(); g.shadowColor = "#ded6c0"; g.shadowBlur = 26 * s; g.shadowOffsetX = 3000 * s; noekkel(g, 235 - 3000, 350, 1, tenner, "#000"); g.restore(); }
    g.strokeStyle = "#8a908a"; g.lineWidth = 12; g.strokeRect(6, 6, 988, H - 12);
  });

  // ---------- Filmen og nuklidekartet ----------
  // Alfa er kort, tykt og rett. Beta er langt, tynt og bøyd. Rutene er like store enten det er tre eller seks av dem
  const FB = 1500, RB = 236;
  const spor = (g, r, slag, w, h) => {
    const x = w / 2, y = h / 2; let v = r() * TAU; g.fillStyle = "rgba(226,232,236,.35)"; for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h, 1.6, 1.6);
    if (slag === "a") { for (let i = 0; i < 420; i++) { const q = i / 420 * w * .37; rund(g, x + q * Math.cos(v) + (r() - .5) * 8, y + q * Math.sin(v) + (r() - .5) * 8, 1.6 + r() * 1.6, "rgba(235,240,244,.55)"); } }
    else { let X = x, Y = y; for (let i = 0; i < 900; i++) { v += (r() - .5) * .085; X += .55 * Math.cos(v); Y += .55 * Math.sin(v); if (X < 3 || Y < 3 || X > w - 3 || Y > h - 3) break; if (r() < .42) rund(g, X + (r() - .5) * 2, Y + (r() - .5) * 2, 1.25, "rgba(235,240,244,.9)"); } }
    rund(g, x, y, 4, "#ffbe46");
  };
  const film = (l, fro) => paa(FB, (g, H) => {
    const n = l.length, x0 = (FB - n * RB - 12) / 2; rute(g, x0, 0, n * RB + 12, H, "#141212"); g.fillStyle = "#fff"; for (let x = x0 + 10; x < x0 + n * RB - 4; x += 34) for (const y of [10, H - 32]) g.fillRect(x, y, 18, 22);
    [...l].forEach((s, i) => { const x = x0 + 12 + RB * i, h = H - 92, w = RB - 12; g.save(); g.translate(x, 46); g.beginPath(); g.rect(0, 0, w, h); g.clip(); rute(g, 0, 0, w, h, "#121821"); spor(g, T.terning(fro, i, 7), s, w, h); g.restore(); skriv(g, String(i + 1), x + 12, 74, 42, { fet: true, f: "#ffd27a" }); });
  });
  const filmlapp = (q) => paa(1680, (g, H) => { skriv(g, `Starter med ${q.tekst}.`, 840, H * .31, 58, { ...fet, maks: 1630 }); skriv(g, `Massetall ${q.start[1]}. ${["", "", "", "Tre", "Fire", "Fem", "Seks"][q.spor.length]} henfall på rad.`, 840, H * .74, 54, { ...midt, maks: 1630 }); });
  // Bare de stabile er merket. Farger for alfa og beta ville gjort filmen overflødig
  const KG = { b: 2000, h: 1278, x0: 176, y0: 128, r: 78, z1: 92, z0: 80, n0: 124, n1: 146 }, kartplass = (z, a) => [KG.x0 + KG.r * (a - z - KG.n0), KG.y0 + KG.r * (KG.z1 - z)];
  const kart = paa(KG.b, (g) => {
    const r = KG.r; skriv(g, "Nuklidekart", 940, 62, 72, fet); rute(g, 1600, 38, 48, 48, "#2a2a2c"); skriv(g, "stabil", 1664, 64, 46);
    for (const [k, v] of Object.entries(T.KJENT)) { const [z, a] = k.split(",").map(Number), n = a - z; if (z < KG.z0 || z > KG.z1 || n < KG.n0 || n > KG.n1) continue; const [x, y] = kartplass(z, a), s = v === "stabil"; rute(g, x, y, r, r, s ? "#2a2a2c" : z % 2 ? "#d6e4dc" : "#eadfbd"); g.strokeStyle = "#55514a"; g.lineWidth = 2; g.strokeRect(x, y, r, r); const f = s ? "#fff" : SV; skriv(g, T.SYM[z], x + r / 2, y + r * .31, 32, { ...fet, f }); skriv(g, String(a), x + r / 2, y + r * .72, 29, { ...midt, f }); }
    for (let z = KG.z0; z <= KG.z1; z++) skriv(g, `${z} ${T.SYM[z]}`, 158, KG.y0 + r * (KG.z1 - z) + r / 2, 42, { fet: true, a: "right" }); for (let n = KG.n0; n <= KG.n1; n += 2) skriv(g, String(n), KG.x0 + r * (n - KG.n0) + r / 2, 1176, 38, midt); skriv(g, "nøytroner", 1080, 1236, 46, midt);
  });

  // ---------- Brettet og kortene ----------
  const BG = { b: 1000, x0: 150, r: 90 }, FARGE = ["#ff7b6b", "#6cc4ff", "#7be08a", "#ffd24f", "#d9a2ff", "#ff9ecb"], bx = (q) => BG.x0 + BG.r * q;
  const pil = (g, [x, y], [dx, dy], l, f, t) => { const X = x + dx * l, Y = y + dy * l; strek(g, [[x, y], [X - dx * 14, Y - dy * 14]], 9, f); flate(g, [[X, Y], [X - dx * 26 - dy * 15, Y - dy * 26 + dx * 15], [X - dx * 26 + dy * 15, Y - dy * 26 - dx * 15]], f); if (t) { rund(g, ...t[0], 19, f); skriv(g, t[1], t[0][0], t[0][1] + 2, 30, { ...fet, f: "#14181c" }); } };
  // skudd: [[vei, nr], …], valgt: ruta elevene har merket, og kjerne: [rad, kolonne] når lokket er av
  const brett = (skudd, valgt, kjerne, svar) => paa(BG.b, (g) => {
    rute(g, 0, 0, 1000, 1000, "#1b2024"); rute(g, bx(0), bx(0), 720, 720, svar ? "#e9e4d6" : "#3c444b"); if (valgt) rute(g, bx(valgt[1]), bx(valgt[0]), BG.r, BG.r, "#b98a2e"); for (let i = 0; i < 9; i++) { strek(g, [[bx(i), bx(0)], [bx(i), bx(8)]], 4, "#8d949b"); strek(g, [[bx(0), bx(i)], [bx(8), bx(i)]], 4, "#8d949b"); } for (let i = 0; i < 8; i++) { skriv(g, "ABCDEFGH"[i], bx(i + .5), 32, 52, { ...fet, f: "#f0d896" }); skriv(g, String(i + 1), 32, bx(i + .5) + 2, 52, { ...fet, f: "#f0d896" }); }
    skudd.forEach(([vei, nr], i) => { const q = T.skudd(vei, nr, kjerne), f = FARGE[i % 6], inn = vei === "rad" ? [1, 0] : [0, 1], n = [-inn[1], inn[0]], p = ([x, y]) => [bx(x), bx(y)], av = q.side === "tilbake" ? 17 : 0, a = p(q.inn), u = p(q.ut); if (svar) strek(g, q.bane.map(p), 6, f); pil(g, [a[0] - inn[0] * 82 - n[0] * av, a[1] - inn[1] * 82 - n[1] * av], inn, 74, f); pil(g, [u[0] + q.retning[0] * 8 + n[0] * av, u[1] + q.retning[1] * 8 + n[1] * av], q.retning, 66, f, [av ? [u[0] + q.retning[0] * 34 + n[0] * 46, u[1] + q.retning[1] * 34 + n[1] * 46] : [u[0] + q.retning[0] * 98, u[1] + q.retning[1] * 98], String(i + 1)]); });
    if (svar) { rund(g, bx(kjerne[1] + .5), bx(kjerne[0] + .5), 17, "#8a5d00"); rund(g, bx(kjerne[1] + .5), bx(kjerne[0] + .5), 13, "#ffc93c"); }
  });
  const summen = (l) => { const n = {}; for (const k of l) n[k] = (n[k] || 0) + 1; return Object.entries(n).map(([k, a]) => (a > 1 && l.length > 2 ? Array(a).fill(HV[k]).join(" + ") : a > 1 ? `${HV[k]} + ${HV[k]}` : HV[k])).join(" + "); };
  // Teksten på et kort. brikke: den som er lagt på spørsmålstegnet
  const korttekst = (k, brikke) => { const s = brikke ? HV[brikke] : "?"; if (k === "jern") return `⁵⁶Fe + ⁵⁶Fe → ${s}`; const q = T.FUSJON[k], n = q.ut.filter((p) => p === q.mangler).length, resten = q.ut.filter((p) => p !== q.mangler); return `${summen(q.inn)} → ${resten.length ? summen(resten) + " + " : ""}${n > 1 ? n + " " : ""}${s}`; };
  const kort = (k, brikke, borte) => paa(900, (g) => { rute(g, 0, 0, 900, 300, borte ? "#8d877a" : "#fbf2d2"); g.strokeStyle = "#7a4a1c"; g.lineWidth = 9; g.beginPath(); g.roundRect(14, 14, 872, 272, 26); g.stroke(); skriv(g, korttekst(k, brikke), 450, 152, 92, { ...fet, maks: 820 }); if (borte) strek(g, [[60, 250], [840, 50]], 10, "#7a1c12"); });
  const ovnskilt = (q) => paa(1800, (g, H) => { skriv(g, "Tre av kortene gir energi. Det fjerde skal bort.", 900, H * .30, 84, { ...fet, maks: 1720 }); skriv(g, `Regn ut den reaksjonen der ${HV[T.FUSJON[q.regn].mangler]} mangler.`, 900, H * .72, 84, { ...midt, maks: 1720 }); });

  return { BREV, brev, logg, halv, masser, binding, husk, lapp, vindu, eksp, skive, modell, MODELLER, noekkel, nokler, NG, plate, spor, film, filmlapp, kart, KG, kartplass, brett, BG, FARGE, kort, korttekst, ovnskilt, HV, langt };
})();
