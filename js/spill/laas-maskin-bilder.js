// Alt som er trykt, skrevet eller fotografert i Maskinen i «Det låste laboratoriet»: brevene, arbeidstegningen, lysbildene, skiltene, skalaene, kalenderen og skyggen bak glasset.
// Hver funksjon gir en tegning (g, b, h) => … på et lerret, slik som i laas-moerke-bilder.js. Hvitt i tegningen er papiret, for den ganges med et blankt ark i rommet.
"use strict";
const LAAS_MASKIN_BILDER = (() => {
  const T = LAAS_MASKIN_TALL, { paa, skriv, rund, strek, flate, SV, HAAND, REN, TAU } = LAAS_MOERKE_BILDER.pensel, farge = LAAS_MOERKE_BILDER.farge, komma = (x, n) => x.toFixed(n).replace(".", ","), rute = (g, x, y, b, h, f) => { g.fillStyle = f; g.fillRect(x, y, b, h); }, midt = { a: "center" }, fet = { a: "center", fet: true }, ROED = "#b01c10", MESSING = "#e6c078", rad = Math.PI / 180, klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const sirkel = (g, x, y, r, b, f, ry = r) => { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.stroke(); }, ramme = (g, x, y, b, h, r, tykk, f, fyll) => { g.beginPath(); g.roundRect(x, y, b, h, r); if (fyll) { g.fillStyle = fyll; g.fill(); } if (tykk) { g.strokeStyle = f; g.lineWidth = tykk; g.stroke(); } };
  const pil = (g, x0, y0, x1, y1, f, w = 16, h = 46) => { const a = Math.atan2(y1 - y0, x1 - x0), p = (v) => [x1 - h * Math.cos(a + v), y1 - h * Math.sin(a + v)]; strek(g, [[x0, y0], [x1 - h * .8 * Math.cos(a), y1 - h * .8 * Math.sin(a)]], w, f); flate(g, [[x1, y1], p(-.5), p(.5)], f); };
  const skilt = (b, f = MESSING) => (tegn) => paa(b, (g, H) => { rute(g, 0, 0, b, H, f); ramme(g, 16, 16, b - 32, H - 32, 26, 8, SV); tegn(g, H); }), hand = (l, x, y, s, dy, maks) => paa(l.bredde, (g) => l.forEach(([t, r], i) => t && skriv(g, t, x, y + dy * i, s, { f: r ? ROED : SV, font: HAAND, fet: true, maks })));
  const arket = (b, l) => Object.assign(l, { bredde: b });

  // ---------- Brevene ----------
  const BREV = arket(1000, [["Så dere kom helt hit."], [], ["Dette er maskinen. Den er ikke farlig,"], ["men den er kresen."], [], ["De fire delene hører hjemme i Hjertet."], ["Sett dem slik energien går.", 1], [], ["Bildene på lysbordet skal i ringen, med"], ["det eldste først. Fire av dem hører ikke"], ["til. Årstallene har dere samlet selv.", 1], [], ["Til slutt må dere fortelle maskinen"], ["hvor mange døgn jeg har vært borte."], ["Det vet dere vel nå?"], [], ["Vi ses snart. Falk"]]);
  const HILSEN = arket(1000, [["Takk for at dere fikk meg hjem."], [], ["Jeg har aldri vært i fortida. Dit vet"], ["ingen veien. Men framover går det. Er"], ["farten stor nok, hopper man rett over"], ["noen uker. Noen måtte være her og"], ["starte maskinen igjen. Derfor låste"], ["jeg døra."], [], ["Kaffen er visst blitt kald.   Falk"]]);

  // ---------- Lysbildene: 1000 × 1000, uten forklaring ----------
  const LB = "#1e2c3e", HL = "#ece2c4", DM = "#788ca0", BL = "#6eb4e6";
  const LYSBILDE = {
    renne(g) {   // en kule på skrå, og vann som renner ned i et glass
      strek(g, [[90, 300], [800, 700]], 40, "#b0743c"); for (const [a, b] of [[[120, 330], [120, 860]], [[780, 700], [780, 860]]]) strek(g, [a, b], 26, "#82542c"); strek(g, [[60, 866], [940, 866]], 10, DM);
      [0, .0625, .25, .5625, 1].forEach((u, k) => { const x = 130 + 610 * u, y = 272 + 344 * u; if (k === 4) rund(g, x, y, 34, "#d6aa4a"); sirkel(g, x, y, 31, 7, "#d6aa4a"); }); flate(g, [[690, 130], [930, 130], [900, 330], [720, 330]], "#966234"); strek(g, [[810, 330], [810, 590]], 8, BL); rute(g, 784, 556, 52, 40, BL); strek(g, [[770, 500], [782, 600], [838, 600], [850, 500]], 7, HL);
    },
    maane(g) {   // jorda og månen trekker like hardt på hverandre
      sirkel(g, 490, 530, 480, 6, DM, 350); rund(g, 260, 530, 130, "#4678be"); for (const [x, y, a, b] of [[225, 485, 45, 45], [300, 580, 50, 40], [317, 455, 32, 25]]) rund(g, x, y, a, "#5a965a", b); rund(g, 845, 515, 45, "#ceccc4"); rund(g, 838, 502, 12, "#aaa8a0"); pil(g, 400, 530, 580, 530, "#f06e46"); pil(g, 790, 516, 610, 516, "#f06e46");
    },
    kompass(g) {   // en ledning over et kompass, og nåla svinger
      rund(g, 500, 600, 270, "#cec8b4"); sirkel(g, 500, 600, 256, 28, "#c49646"); for (let k = 0; k < 16; k++) { const a = k * TAU / 16; strek(g, [[500 + 212 * Math.sin(a), 600 - 212 * Math.cos(a)], [500 + 236 * Math.sin(a), 600 - 236 * Math.cos(a)]], 7, "#322e28"); }
      const a = 58 * rad, P = (k, q) => [500 + 200 * k * Math.sin(a) + q * Math.cos(a), 600 - 200 * k * Math.cos(a) + q * Math.sin(a)]; flate(g, [P(1, 0), P(0, 26), P(0, -26)], "#c83228"); flate(g, [P(-1, 0), P(0, 26), P(0, -26)], "#3c465a"); strek(g, [[500, 60], [500, 960]], 26, "#d6783c"); rute(g, 430, 60, 140, 130, "#786e5a"); rute(g, 430, 60, 70, 130, "#be3c2c");
    },
    ohm(g) {   // en rett linje: strøm mot spenning
      pil(g, 170, 850, 170, 110, HL, 12); pil(g, 170, 850, 910, 850, HL, 12); strek(g, [[170, 850], [800, 250]], 12, "#f0aa46"); for (let k = 1; k < 6; k++) rund(g, 170 + 126 * k, 850 - 120 * k, 20, "#f05a3c"); skriv(g, "I", 215, 165, 100, { f: HL, font: "Georgia, serif" }); skriv(g, "U", 745, 925, 100, { f: HL, font: "Georgia, serif" });
    },
    spekter(g) {   // flamme, prisme og linjer
      rute(g, 110, 640, 60, 240, "#96969c"); rute(g, 70, 870, 140, 40, "#96969c"); flate(g, [[140, 380], [196, 560], [168, 640], [112, 640], [84, 560]], "#fabe3c"); flate(g, [[140, 480], [164, 580], [140, 640], [116, 580]], "#fff0be"); strek(g, [[150, 540], [430, 500]], 12, "#ffdc82"); flate(g, [[480, 330], [610, 600], [350, 600]], "#96bed6");
      const l = [460, 497, 554, 610, 670]; l.forEach((q, i) => strek(g, [[540, 500], [866, 300 + 95 * i]], 8, farge(q))); rute(g, 866, 220, 74, 560, "#0c0c0e"); l.forEach((q, i) => rute(g, 866, 292 + 95 * i, 74, 16, farge(q)));
    },
    plate(g) {   // en svertet plate med skyggen av et kors
      rute(g, 0, 0, 1000, 1000, "#cec8b4"); g.save(); g.translate(500, 500); const q = g.createRadialGradient(0, 0, 150, 0, 0, 450); [[0, 1], [.4, .93], [.65, .55], [.85, .14], [1, 0]].forEach(([u, a]) => q.addColorStop(u, `rgba(24,24,28,${a})`)); g.fillStyle = q; g.fillRect(-500, -500, 1000, 1000); const k = g.getTransform().a; g.shadowColor = "#b4ae9c"; g.shadowBlur = 22 * k; g.shadowOffsetX = 3000 * k; g.fillStyle = "#000"; g.fillRect(-3040, -230, 80, 460); g.fillRect(-3190, -100, 380, 80); g.restore(); g.strokeStyle = "#5a6068"; g.lineWidth = 14; g.strokeRect(60, 60, 880, 880);
    },
    gull(g) {   // alfapartikler forbi en gullkjerne. Banene er regnet ut
      const s = 2.1 * LAAS_BLY_TALL.RUTE; for (const q of [-3.1, -2.2, -1.35, -.6, .12, .9, 1.7, 2.6, 3.4]) strek(g, LAAS_BLY_TALL.bane(q).P.filter(([x, y]) => Math.abs(x * s) < 620 && Math.abs(y * s) < 620).map(([x, y]) => [520 + x * s, 500 + y * s]), 8, "#fac85a"); rund(g, 520, 500, 30, "#e0aa28"); sirkel(g, 520, 500, 28, 6, "#fff0c8");
    },
    niva(g) {   // energinivåer i hydrogen, med ett hopp og ett foton
      const Y = (n) => 860 - 700 * (1 - 1 / n ** 2); for (let n = 1; n < 7; n++) strek(g, [[130, Y(n)], [690, Y(n)]], n < 3 ? 12 : 8, HL); sirkel(g, 400, Y(3) - 34, 22, 6, BL); pil(g, 400, Y(3), 400, Y(2) - 8, "#f05a3c", 14); const y = (Y(3) + Y(2)) / 2, p = []; for (let i = 0; i < 110; i++) p.push([470 + 3.6 * i, y + 30 * Math.sin(i * .38)]); strek(g, p, 12, farge(656)); flate(g, [[925, y], [868, y - 34], [868, y + 34]], farge(656));
    },
    jupiter(g) { rund(g, 500, 500, 100, "#debe96"); for (const y of [450, 530]) rute(g, 414, y, 172, 16, "#b0805a"); for (const [x, y] of [[150, 8], [300, -6], [720, 5], [860, -8]]) rund(g, x, 500 + y, 15, HL); },
    farger(g) { rute(g, 0, 0, 1000, 1000, "#0c1219"); g.globalCompositeOperation = "lighter"; for (const [x, y, f] of [[500, 370, "#eb0000"], [390, 580, "#00eb00"], [610, 580, "#0000eb"]]) rund(g, x, y, 230, f); g.globalCompositeOperation = "source-over"; },   // tre lyskastere som overlapper
    polonium(g) {   // malm i ei gryte, og en glødende rest i ei skål
      g.fillStyle = "#60626a"; g.beginPath(); g.arc(335, 555, 225, 0, Math.PI); g.fill(); for (const [x, y, q, f] of [[210, 520, 52, "#423a2c"], [310, 496, 64, "#322e26"], [430, 515, 58, "#4a3e28"]]) rund(g, x, y, q, f, q * .7); strek(g, [[560, 380], [250, 520]], 22, "#b0743c"); rute(g, 95, 535, 480, 35, "#82848a"); pil(g, 610, 640, 740, 640, HL);
      const q = g.createRadialGradient(855, 645, 10, 855, 645, 170); q.addColorStop(0, "rgba(120,210,255,.95)"); q.addColorStop(1, "rgba(120,210,255,0)"); g.fillStyle = q; g.fillRect(660, 460, 340, 360); g.fillStyle = "#c8c8c4"; g.beginPath(); g.ellipse(855, 650, 95, 90, 0, 0, Math.PI); g.fill(); rund(g, 855, 642, 35, "#bef0ff", 14);
    },
    kloyving(g) {   // en kjerne deler seg i to, og nøytroner flyr ut
      const r = T.terning(3, 5, 7), kjerne = (x, y, R, n) => { for (let i = 0; i < n; i++) { const w = 2.39996 * i, k = R * Math.sqrt(i / n), X = x + k * Math.cos(w), Y = y + k * Math.sin(w); rund(g, X, Y, 24, "#141820"); rund(g, X, Y, 21, r() < .4 ? "#ce4638" : "#6e96c4"); } };
      kjerne(210, 500, 128, 60); pil(g, 380, 500, 520, 500, HL); kjerne(700, 300, 92, 32); kjerne(720, 720, 84, 27); for (const [x, y] of [[890, 480], [930, 560], [850, 570]]) rund(g, x, y, 20, "#6e96c4");
    },
  };
  // Det man ser på bildene, uten å røpe hvem eller når
  const SER = { renne: "ei kule som triller ned ei renne, og vann som renner ned i et glass", maane: "jorda og månen, med like lange piler mot hverandre", kompass: "ei kompassnål som svinger under en ledning", ohm: "en graf med strøm og spenning, og ei rett linje", spekter: "lyset fra en flamme gjennom et prisme, med fargede linjer", plate: "ei svertet plate med skyggen av et kors", gull: "baner som bøyer av rundt et lite punkt", niva: "vannrette streker, et elektron som hopper ned, og en lysbølge", jupiter: "en stor planet med fire små prikker på rad", farger: "rødt, grønt og blått lys som overlapper", polonium: "malm i ei gryte, og en rest som gløder i ei skål", kloyving: "en stor klump av små kuler som deler seg i to, og tre små kuler som flyr ut" };
  const lysbilde = (n) => paa(1000, (g) => { rute(g, 0, 0, 1000, 1000, LB); LYSBILDE[n](g); });
  // Et bilde i ringen er rundt. slukket: maskinen går, men dette bildet er ikke tent ennå. Uten bilde er glasset svart
  const spor = (n, slukket) => paa(1000, (g) => { g.save(); g.beginPath(); g.arc(500, 500, 498, 0, TAU); g.clip(); if (n) { rute(g, 0, 0, 1000, 1000, LB); g.save(); g.translate(80, 80); g.scale(.84, .84); LYSBILDE[n](g); g.restore(); if (slukket) rute(g, 0, 0, 1000, 1000, "rgba(8,10,14,.82)"); } else { const q = g.createRadialGradient(380, 340, 40, 500, 500, 500); q.addColorStop(0, "#3a4048"); q.addColorStop(1, "#14161a"); rute(g, 0, 0, 1000, 1000, q); } g.restore(); });
  const merke = (ja) => paa(200, (g) => { rund(g, 100, 100, 99, ja ? "#d8281a" : "#5a4a30"); if (ja) { sirkel(g, 100, 100, 72, 12, "#ffe9d8"); rund(g, 100, 100, 30, "#ffe9d8"); } });

  // ---------- Skiltene ----------
  const TO = { stilling: ["stillings-", "energi"], bevegelse: ["bevegelses-", "energi"], elektrisk: ["elektrisk", "energi"], straaling: ["strålings-", "energi"], kjerne: ["kjerne-", "energi"], indre: ["indre", "energi"], lyd: ["lyd-", "energi"], kjemisk: ["kjemisk", "energi"] };
  const energi = (n) => paa(420, (g, H) => { rute(g, 0, 0, 420, H, n ? MESSING : "#1a1714"); ramme(g, 14, 14, 392, H - 28, 30, 8, n ? SV : "#c0924a"); if (n) TO[n].forEach((t, i) => skriv(g, t, 210, H / 2 + (i - .5) * 74, 64, { ...fet, maks: 368 })); }), brettplass = paa(420, (g, H) => rute(g, 0, 0, 420, H, "#241c14"));
  const skala = paa(200, (g) => { for (let k = 0; k < 201; k += 5) { const y = 2050 - 10 * k; strek(g, [[200, y], [200 - (k % 50 ? k % 10 ? 36 : 60 : 90), y]], k % 10 ? 4 : 7, SV); if (k % 20 === 0) skriv(g, komma(k / 100, 1), 98, y, 48, { fet: true, a: "right" }); } skriv(g, "m", 70, 2002, 50, fet); });
  const hoyde = paa(200, (g) => { for (let k = 0; k < 41; k++) { const y = 850 - 20 * k; strek(g, [[0, y], [k % 10 ? k % 5 ? 34 : 60 : 90, y]], k % 5 ? 3 : 6, SV); if (k % 10 === 0) skriv(g, String(k), 102, y, 50, { fet: true }); } skriv(g, "cm", 140, 750, 44, fet); });
  const proeve = (q) => hand(arket(700, [[`Prøvelodd ${komma(q.mp, 1)} kg`], [`fra ${komma(q.hp, 2)} m:`], [`hjulet fikk ${q.e} J`, 1], [], [`Nå: ${q.m} kg`], ["Hjulet må ha"], [`${q.E} J`, 1], ["ved start"]]), 60, 105, 78, 94, 610);
  const spoleskilt = (q) => skilt(1000)((g) => [["Tid før start", `${komma(q.t, 1)} min`], ["Vann ved start", `${q.b} °C`], ["Vann fra springen", `${q.a} °C`]].forEach(([a, b], i) => { skriv(g, a, 60, 120 + 160 * i, 66); skriv(g, b, 940, 120 + 160 * i, 80, { fet: true, a: "right" }); }));
  const vannglass = (L) => paa(240, (g, H) => { const Y = (q) => 960 - 225 * q; rute(g, 0, 0, 240, H, "#dbe2e4"); if (L > 0) { rute(g, 0, Y(L), 240, H, "#4fa0d8"); rute(g, 0, Y(L) - 4, 240, 8, "#f2fbff"); } for (let k = 0; k < 41; k++) { strek(g, [[240, Y(k / 10)], [240 - (k % 10 ? k % 5 ? 44 : 74 : 110), Y(k / 10)]], k % 5 ? 3 : 6, "#101214"); if (k % 10 === 0) skriv(g, String(k / 10), 112, Y(k / 10) - (k ? 0 : 14), 62, { fet: true, a: "right" }); } });
  const termometer = (t) => paa(220, (g) => { const Y = (q) => 760 - 7 * q; ramme(g, 86, 40, 48, 750, 24, 5, "#3c3c3c", "#fafafa"); rund(g, 110, 794, 44, "#be281e"); rute(g, 98, Y(t), 24, 790 - Y(t), "#be281e"); for (let k = 0; k < 101; k += 10) { strek(g, [[140, Y(k)], [164, Y(k)]], 5, "#141414"); skriv(g, String(k), 168, Y(k), 28, { maks: 48 }); } });
  // Viserne på måleinstrumentene. u går fra 0 til 1
  const viser = (u) => paa(200, (g) => { const a = (215 - 250 * Math.max(0, Math.min(1.02, u))) * rad, p = (r) => [100 + r * Math.cos(a), 100 - r * Math.sin(a)]; strek(g, [p(-14), p(66)], 5, "#a01810"); rund(g, 100, 100, 9, SV); });
  const skinneskilt = (q) => paa(1000, (g, H) => { g.strokeStyle = "#a8322a"; g.lineWidth = 10; g.strokeRect(14, 14, 972, H - 28); ["Lampevogna er skjør som et egg.", `Klinka griper ved ${komma(q.v, 2)} m/s.`, "Skinna er uten friksjon."].forEach((t, i) => skriv(g, t, 500, 100 + 110 * i, 62, { a: "center", fet: i === 1, maks: 920 })); });
  const ringskilt = (q) => skilt(900)((g) => ["ÅRSRINGEN", "Eldst ved merket.", `Så ${q.retning > 0 ? "mot" : "med"} klokka.`].forEach((t, i) => skriv(g, t, 450, 120 + 110 * i, 72, { a: "center", fet: i !== 1 })));
  const FASTE = ["Pumpa går før spolen får strøm.", "Spolen har strøm før hjulet kobles inn."], regellinjer = (q) => [...FASTE, ...q.regler.map(T.regeltekst)];
  const regler = (q) => skilt(1300)((g) => { skriv(g, "FØR DERE DRAR I SPAKEN", 650, 130, 74, fet); regellinjer(q).forEach((t, i) => { rund(g, 108, 300 + 170 * i, 18, SV); skriv(g, t, 165, 300 + 170 * i, 60, { maks: 1090 }); }); });
  const lapp = (t, s = 84) => paa(400, (g, H) => skriv(g, t, 200, H * .54, s, { ...fet, maks: 370 }));
  const kalender = (d, hint) => paa(800, (g) => { rute(g, 0, 0, 800, 210, "#b43c34"); skriv(g, T.MND[d.mnd].toUpperCase(), 400, 112, 110, { ...fet, f: "#fffaf0", maks: 720 }); skriv(g, String(d.dag), 400, 520, 500, fet); skriv(g, "Hit rev Falk", 400, hint ? 800 : 870, 58, { a: "center", font: HAAND, f: ROED, fet: true }); if (hint) skriv(g, "Tell nettene, ikke dagene.", 400, 905, 58, { a: "center", font: HAAND, f: "#1f4a86", fet: true, maks: 740 }); });
  const dato = (d) => paa(1000, (g, H) => { rute(g, 0, 0, 1000, H, "#1c1c1e"); for (const [x, b] of [[40, 310], [380, 580]]) ramme(g, x, 50, b, H - 100, 18, 5, "#7a6a48", "#38383a"); skriv(g, String(d.dag), 195, H / 2 + 6, 240, { ...fet, f: "#f0e2be" }); skriv(g, T.MND[d.mnd].slice(0, 3).toUpperCase(), 670, H / 2 + 6, 230, { ...fet, f: "#f0e2be", maks: 540 }); });

  // ---------- Arbeidstegningen: hva som henger sammen med hva ----------
  const tegning = paa(2000, (g, H) => {
    const h = "#d6e4f0", T_ = (x, y, t, s = 50) => skriv(g, t, x, y, s, { f: h, font: HAAND, a: "center", fet: true, maks: 860 }), ring = (x, y, r) => sirkel(g, x, y, r, 7, h), stjerne = (x, y, r0, r1, n) => { for (let k = 0; k < n; k++) { const a = k * TAU / n; strek(g, [[x + r0 * Math.cos(a), y + r0 * Math.sin(a)], [x + r1 * Math.cos(a), y + r1 * Math.sin(a)]], 6, h); } }, bue = (x, y, rx, ry, a, b) => { g.strokeStyle = h; g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, rx, ry, 0, a * rad, b * rad); g.stroke(); };
    rute(g, 0, 0, 2000, H, "#1c3e68"); for (let x = 0; x < 2000; x += 60) rute(g, x, 0, 2, H, "#264c7a"); for (let y = 0; y < H; y += 60) rute(g, 0, y, 2000, 2, "#264c7a"); g.strokeStyle = h; g.lineWidth = 6; g.strokeRect(24, 24, 1952, H - 48); g.lineWidth = 7;
    g.strokeRect(90, 210, 100, 120); strek(g, [[140, 330], [140, 400]], 4, h); pil(g, 140, 420, 140, 540, h, 8, 34); T_(196, 620, "loddet faller"); pil(g, 240, 330, 340, 330, h, 10, 38); ring(500, 330, 130); ring(500, 330, 22); stjerne(500, 330, 22, 126, 6); T_(500, 520, "hjulet"); pil(g, 660, 330, 760, 330, h, 10, 38);
    for (let k = 0; k < 7; k++) sirkel(g, 830 + 34 * k, 330, 30, 6, h, 100); T_(940, 520, "spolen"); pil(g, 1090, 330, 1190, 330, h, 10, 38); ring(1290, 330, 60); stjerne(1290, 330, 72, 100, 8); bue(1430, 330, 100, 160, -52, 52); bue(1492, 330, 100, 160, 128, 232); T_(1400, 560, "lampa og linsa"); pil(g, 1560, 330, 1650, 330, h, 10, 38); ring(1810, 330, 130); ring(1810, 330, 90); T_(1810, 520, "porten");
    ramme(g, 420, 740, 120, 180, 24, 7, h); g.strokeRect(456, 780, 48, 100); T_(480, 980, "kapselen"); pil(g, 580, 830, 690, 830, h, 10, 38); for (let k = 0; k < 4; k++) strek(g, [...Array(21).keys()].map((i) => [740 + 60 * k + 14 * Math.sin(i * .35), 760 + 7 * i]), 6, h); T_(830, 980, "holder porten varm"); T_(1500, 800, "Alt går fra venstre mot høyre.", 62); T_(1500, 890, "Ingenting blir borte. Noe blir varme.", 62);
  });

  // ---------- Vinduet i porten ----------
  // Riflet glass: Hver rille viser litt mer enn sin egen bredde, så skyggen brytes opp. lys går fra 0 til 1, og arm er hvor høyt hånda er løftet (0 til 1)
  let skygge = null; const vindu = (lys, arm = 0) => paa(1000, (g, H) => {   // glasset er rundt, og utenfor er arket hvitt
    g.save(); g.beginPath(); g.arc(500, H / 2, 494, 0, TAU); g.clip();
    if (lys < 1) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "#46525a"); q.addColorStop(1, "#262d33"); rute(g, 0, 0, 1000, H, q); }
    if (lys > 0) {
      skygge ||= document.createElement("canvas"); skygge.width = skygge.height = 250; const s = skygge.getContext("2d"), f = s.createRadialGradient(125, 120, 10, 125, 120, 170); f.addColorStop(0, "#fff6d8"); f.addColorStop(.55, "#f6dfa6"); f.addColorStop(1, "#a88850"); s.fillStyle = f; s.fillRect(0, 0, 250, 250); s.scale(.25, .25); s.lineCap = s.lineJoin = "round"; s.shadowBlur = 6; s.shadowColor = s.fillStyle = s.strokeStyle = "rgba(46,34,20,.92)"; const vei = (p, w) => { s.lineWidth = w; s.beginPath(); p.forEach((q, i) => s[i ? "lineTo" : "moveTo"](...q)); s.stroke(); }, el = (x, y, a, b) => { s.beginPath(); s.ellipse(x, y, a, b, 0, 0, TAU); s.fill(); };
      el(500, 330, 70, 80); el(500, 287, 140, 25); s.beginPath(); s.ellipse(500, 287, 80, 112, 0, Math.PI, TAU); s.fill(); s.fillRect(472, 380, 56, 90); s.beginPath(); for (const [i, q] of [[450, 430], [550, 430], [660, 490], [690, 760], [720, 1000], [280, 1000], [310, 760], [340, 490]].entries()) s[i ? "lineTo" : "moveTo"](...q); s.fill(); vei([[355, 525], [278, 740], [304, 900]], 62);
      const v = (70 - 150 * arm) * rad, u = v - (20 + 40 * arm) * rad, A = [645, 525], B = [A[0] + 190 * Math.cos(v), A[1] + 190 * Math.sin(v)], C = [B[0] + 175 * Math.cos(u), B[1] + 175 * Math.sin(u)]; vei([A, B, C], 54); el(...C, 38, 42);
      g.save(); g.globalAlpha = lys; for (let k = 0; k < 20; k++) { const m = 50 * k + 25; g.drawImage(skygge, klem(m - 41.5, 0, 905) / 4, 0, 95 / 4, 250, 50 * k, 0, 50.5, H); } g.restore();
    }
    for (let k = 0; k < 20; k++) { const q = g.createLinearGradient(50 * k, 0, 50 * k + 50, 0); q.addColorStop(0, "rgba(0,0,0,.30)"); q.addColorStop(.5, "rgba(0,0,0,0)"); q.addColorStop(1, "rgba(0,0,0,.30)"); rute(g, 50 * k, 0, 50.5, H, q); } g.restore();
  });
  return { BREV, brev: hand(BREV, 74, 110, 50, 74, 870), HILSEN, hilsen: hand(HILSEN, 74, 100, 51, 76, 870), LYSBILDE, SER, lysbilde, spor, merke, energi, brettplass, skala, hoyde, proeve, spoleskilt, vannglass, termometer, viser, skinneskilt, ringskilt, regellinjer, regler, lapp, kalender, dato, tegning, vindu };
})();
