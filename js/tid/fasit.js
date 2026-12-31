// Fasiten til de store stoppene, vist bak «Fasit»-knappen. Riktig forklaring og hvorfor de to andre ikke passer, hentes fra stoppet selv (forklar.riktig og feil).
//   gjett   nummeret på riktig alternativ i «Gjett først» (0 er det første)
//   se      det eleven skal finne i steg 2
//   regn    utregningen. Er oppgaven laget av elevens egne tall, er dette en funksjon som får notatene (st)
"use strict";
(() => {
  const tab = (hode, rader) => `<table><thead><tr>${hode.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rader.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`, k = (x, n) => TM.komma(x, n);
  TM.fasit = {
    1610: {
      se: `<p>Så mange stjerner kan du finne ved siden av Jupiter:</p>${tab(["Januar 1610", "Øst", "Vest"], [["7.", 2, 1], ["8.", 1, 3], ["9.", "skyer", ""], ["10.", 2, 0], ["11.", 2, 0], ["12.", 1, 1], ["13.", 1, 3], ["14.", "skyer", ""], ["15.", 0, 4], ["16.", 1, 2], ["17.", 1, 1]])}<p>Dra i bildet for å se lenger ut til sidene. Du må ha notert til og med 11. januar for å gå videre.</p>`,
      regn: "<p>Den ytterste månen er lengst ute i øst rundt 8. januar og lengst ute i vest rundt 16. januar. Det er omtrent 8 døgn, og det er en halv runde. Hele runden tar omtrent 2 · 8 = 16 døgn. Dagens verdi er <b>16,7 døgn</b>. Alt mellom 15 og 18,5 godtas.</p>",
    },
    1638: {
      gjett: 1,
      se: `<p>Mål hele renna, og minst to kortere strekninger. Én av dem må være på 4 alen eller mindre. Uten målefeil blir vannet slik:</p>${tab(["Strekning", "1 alen løftet", "2 alen løftet"], [["12 alen", "98 g", "69 g"], ["6 alen", "69 g", "49 g"], ["3 alen", "49 g", "35 g"]])}<p>En firedel av strekningen tar halve tida.</p>`,
      regn(st) {
        const h = [1, 2].find((q) => st && st.m && st.m[q] && st.m[q][12] && st.m[q][12].length); if (!h) return "<p>Vi skal finne akselerasjonen langs renna. Tida er vannmengden delt på 20 g/s. Strekningen langs renna er 12 · 0,583 m = 7,00 m. Akselerasjonen er a = 2s / t². Uten målefeil blir den <b>0,58 m/s²</b> når enden er løftet 1 alen, og <b>1,17 m/s²</b> når den er løftet 2 alen.</p>";
        const l = st.m[h][12], m = l.reduce((a, b) => a + b, 0) / l.length, t = m / 20; return `<p>Vi skal finne akselerasjonen langs renna, så s er lengden kula ruller. Høyden trengs ikke.</p><p>Med tallene dine: t = ${k(m, 0)} g / 20 g/s = ${k(t, 2)} s, og s = 12 · 0,583 m = 7,00 m.</p><p>a = 2s / t² = 2 · 7,00 m / (${k(t, 2)} s)² = <b>${k(2 * 12 * .583 / t ** 2, 2)} m/s²</b></p>`;
      },
    },
    1687: {
      gjett: 1,
      se: `<p>Du trenger eplet på ett sekund og månen på ett minutt.</p>${tab(["", "Tid", "Fall"], [["Eplet", "½ sekund", "1,23 m"], ["Eplet", "1 sekund", "4,90 m"], ["Månen", "1 sekund", "1,35 mm"], ["Månen", "1 minutt", "4,87 m"], ["Månen", "1 time", "17,5 km"]])}`,
      regn: "<p>T = 27,3 · 24 · 3600 s = 2,36 · 10⁶ s</p><p>a = 4π²r / T² = 4π² · 3,84 · 10⁸ m / (2,36 · 10⁶ s)² = 2,72 · 10⁻³ m/s² = <b>2,72 mm/s²</b></p>",
    },
    1801: {
      gjett: 1,
      se: `${tab(["Sperre", "I skyggen ser du"], [["Ingen", "striper, og midten er lys"], ["Venstre kant", "ingen striper, bare litt lys"], ["Høyre kant", "ingen striper, bare litt lys"]])}<p>Avstanden mellom to lyse striper når skjermen står 1,0 m bak strimmelen, er omtrent 0,66 mm uten glass, 0,77 mm med rødt glass og 0,56 mm med blått. Den øker når skjermen flyttes lenger bort. Du trenger to målinger.</p>`,
      regn(st) {
        const m = st && st.maal && st.maal.length ? st.maal.find((q) => q[1] === "hvit") || st.maal[0] : null; if (!m) return "<p>Bruk λ = d · Δx / L. Her er d = 0,847 mm, Δx er avstanden mellom to lyse striper, og L er avstanden til skjermen. Uten målefeil blir svaret rundt <b>560 nm</b> uten glass, <b>650 nm</b> med rødt glass og <b>470 nm</b> med blått.</p>";
        return `<p>Med tallene dine: λ = d · Δx / L = 0,847 · 10⁻³ m · ${k(m[2], 2)} · 10⁻³ m / ${k(m[0] / 1000, 1)} m = <b>${k(25.4 / 30 * Number(m[2].toFixed(2)) / m[0] * 1e6, 0)} nm</b></p>`;
      },
    },
    1831: {
      gjett: 1,
      se: tab(["Det du gjør", "Viseren"], [["Strømmen slås på", "høyre"], ["Strømmen står på", "i ro"], ["Strømmen slås av", "venstre"], ["Nordenden føres inn", "høyre"], ["Magneten ligger stille inni", "i ro"], ["Nordenden trekkes ut", "venstre"], ["Sørenden føres inn", "venstre"], ["Sørenden trekkes ut", "høyre"]]),
      regn: "<p>ε = N · ΔΦ / Δt = 90 · 3,0 · 10⁻⁵ Wb / 0,15 s = 0,018 V = <b>18 mV</b></p>",
    },
    1845: {
      gjett: 0,
      se: `<p>Mål etter 20 fall for alle tre, og minst én gang underveis med de tunge loddene.</p>${tab(["Antall fall", "Tunge lodd", "Lette lodd", "Uten lodd"], [[5, "0,08 °C", "0,03 °C", "0,00 °C"], [10, "0,16 °C", "0,06 °C", "0,00 °C"], [15, "0,24 °C", "0,09 °C", "0,01 °C"], [20, "0,32 °C", "0,12 °C", "0,01 °C"]])}`,
      regn: "<p>Arbeidet er W = mgh · 20 = 26,3 kg · 9,81 m/s² · 1,60 m · 20 = 8256 J.</p><p>c = W / (m · ΔT) = 8256 J / (6,32 kg · 0,313 K) = <b>4170 J/(kg·K)</b></p>",
    },
    1903: {
      gjett: 2,
      se: `<p>Uten strøm lyser siden som vender mot katoden. Det må noteres. Mål så minst fire ringer, og bruk begge spenningene. Birkeland målte:</p>${tab(["Strøm", "Ring ved 1800 V", "Ring ved 2400 V"], [["10 A", "73°", "88°"], ["20 A", "68°", "72°"], ["30 A", "63°", "66°"]])}<p>Alt innenfor 4° godtas.</p>`,
      regn: "<p>Farten: eU = ½mv² gir v = √(2eU / m) = √(2 · 1,60 · 10⁻¹⁹ C · 1800 V / 9,11 · 10⁻³¹ kg) = 2,51 · 10⁷ m/s</p><p>Magnetkraften er sentripetalkraften: evB = mv² / r</p><p>r = mv / (eB) = 9,11 · 10⁻³¹ kg · 2,51 · 10⁷ m/s / (1,60 · 10⁻¹⁹ C · 0,16 T) = 8,9 · 10⁻⁴ m = <b>0,89 mm</b></p>",
    },
    1905: {
      gjett: 1,
      se: `${tab(["Farge", "Frekvens", "Stoppspenning"], [["Grønt 546 nm", "5,49 · 10¹⁴ Hz", "0,47 V"], ["Blåfiolett 434 nm", "6,91 · 10¹⁴ Hz", "1,02 V"], ["Fiolett 405 nm", "7,41 · 10¹⁴ Hz", "1,22 V"], ["Ultrafiolett 365 nm", "8,21 · 10¹⁴ Hz", "1,59 V"], ["Ultrafiolett 313 nm", "9,59 · 10¹⁴ Hz", "2,13 V"], ["Ultrafiolett 254 nm", "11,83 · 10¹⁴ Hz", "3,04 V"]])}<p>Halvt lys gir samme stoppspenning. Du trenger minst tre farger, og én av dem med både helt og halvt lys.</p>`,
      regn(st) {
        const f = (r) => Number((2.998e8 / r[0] / 1e5).toFixed(2)), H = ((st && st.r) || []).filter((r) => r[1] === 1), a = H[0], b = H[H.length - 1]; if (H.length < 2) return "<p>Stigningen er h/e = ΔU / Δf. Med første og siste farge: h = 1,60 · 10⁻¹⁹ C · (3,04 − 0,47) V / ((11,83 − 5,49) · 10¹⁴ Hz) = <b>6,49 · 10⁻³⁴ Js</b></p>";
        return `<p>Med tallene dine: h = e · ΔU / Δf = 1,60 · 10⁻¹⁹ C · (${k(b[2], 2)} − ${k(a[2], 2)}) V / ((${k(f(b), 2)} − ${k(f(a), 2)}) · 10¹⁴ Hz) = <b>${k(1.6 * (b[2] - a[2]) / (f(b) - f(a)) * 10, 2)} · 10⁻³⁴ Js</b></p>`;
      },
    },
    1911: {
      gjett: 1,
      se: `<p>Tell ved minst fem vinkler. Minst én må være 45° eller mindre, og minst én 120° eller mer. Blinkene kommer tilfeldig, så tallene dine blir litt annerledes.</p>${tab(["Vinkel", "Blink per minutt"], [["150°", 6], ["135°", 8], ["120°", 9], ["105°", 13], ["75°", 38], ["60°", 86], ["45°", 260], ["30°", 1414]])}`,
      regn: "<p>Kjernen er 3 · 10⁻¹² cm / 10⁻⁸ cm = 3 · 10⁻⁴ av atomradien.</p><p>r = 3 · 10⁻⁴ · 100 m = 0,03 m = <b>3 cm</b></p>",
    },
    1919: {
      gjett: 0,
      se: `<p>Dra pila til midten av det oransje bildet. Du trenger minst fem stjerner. I artikkelen står det:</p>${tab(["Stjerne", "Flyttet utover"], [[3, "1,02″"], [2, "0,97″"], [4, "0,84″"], [5, "0,54″"], [6, "0,56″"], [10, "0,32″"], [11, "0,20″"]])}`,
      regn: "<p>α = 4GM / (c²r) = 4 · 6,67 · 10⁻¹¹ · 1,99 · 10³⁰ / ((3,00 · 10⁸)² · 6,96 · 10⁸) = 8,48 · 10⁻⁶ radianer</p><p>I buesekunder: 8,48 · 10⁻⁶ · 180/π · 3600 = <b>1,75″</b></p>",
    },
    1938: {
      gjett: 2,
      se: `<p>Mål alle skålene. Hahn og Strassmann fikk:</p>${tab(["Skål", "I", "II", "III"], [["Ekte radium", "67,6", "25", "11"], ["Stoffet fra uranet", 81, 72, 81]])}<p>Radium samler seg i de første krystallene. Stoffet fra uranet er jevnt fordelt, akkurat som barium. Svaret er <b>barium</b>.</p><p>Del så kjernen minst tre ganger. Ett av forsøkene må være med krypton, for 92 − 56 = 36. Ett må være med høyst 10 protoner i den minste biten.</p>${tab(["Minste bit", "Største bit", "Energi"], [["helium (2)", "thorium (90)", "11 MeV"], ["neon (10)", "bly (82)", "63 MeV"], ["krypton (36)", "barium (56)", "190 MeV"]])}`,
      regn: "<p>Før: 235,0439 u + 1,0087 u = 236,0526 u</p><p>Etter: 140,9144 u + 91,9262 u + 3 · 1,0087 u = 235,8667 u</p><p>Forskjellen er 0,1859 u.</p><p>E = 0,1859 · 931,5 MeV = <b>173 MeV</b></p>",
    },
    1967: {
      gjett: 2,
      se: `<p>Rusket er et svakt, ujevnt utslag. Det ligger 52 minutter foran den store, jevne radiokilden på hvert papir:</p>${tab(["Dato", "Klokka"], [["13. august", "21.53"], ["25. august", "21.06"], ["8. september", "20.11"]])}<p>Det kommer 3,9 minutter tidligere for hvert døgn. La så penna gå fortere. Strekene passer når det er <b>1,33 s</b> mellom dem og de ligger over pulsene.</p>`,
      regn: "<p>s = c · t = 3,00 · 10⁸ m/s · 0,016 s = 4,8 · 10⁶ m = <b>4800 km</b></p>",
    },
    1989: {
      gjett: 2,
      se: "<p>Stripene begynner å vises etter noen hundre treff, og du kan måle etter 3000. Det er <b>1,4 mm</b> mellom to lyse striper, uansett om det kommer 200, 1000 eller 5000 elektroner i sekundet. Du må måle med to ulike antall i sekundet. «× 100» får det til å gå fort.</p>",
      regn: "<p>p = √(2meU) = √(2 · 9,11 · 10⁻³¹ kg · 1,60 · 10⁻¹⁹ C · 50 000 V) = 1,21 · 10⁻²² kg·m/s</p><p>λ = h / p = 6,63 · 10⁻³⁴ Js / 1,21 · 10⁻²² kg·m/s = 5,5 · 10⁻¹² m = <b>5,5 pm</b></p><p>Regnet relativistisk blir det 5,4 pm. Det godtas også.</p>",
    },
    2015: {
      gjett: 0,
      se: `<p>Speilvend Livingston, og flytt kurven omtrent <b>7 ms</b>. LIGO fant 6,9 ms. Mål så frekvensen minst tre steder, både tidlig og sent:</p>${tab(["Topper ved", "Frekvens"], [["0,337 s og 0,362 s", "40 Hz"], ["0,362 s og 0,383 s", "49 Hz"], ["0,383 s og 0,402 s", "53 Hz"], ["0,402 s og 0,414 s", "80 Hz"], ["0,414 s og 0,423 s", "114 Hz"], ["0,423 s og 0,428 s", "204 Hz"]])}`,
      regn: "<p>Massen som ble borte: 36 + 29 − 62 = 3 solmasser = 3 · 1,99 · 10³⁰ kg = 5,97 · 10³⁰ kg</p><p>E = mc² = 5,97 · 10³⁰ kg · (3,00 · 10⁸ m/s)² = <b>5,4 · 10⁴⁷ J</b></p>",
    },
  };
})();
