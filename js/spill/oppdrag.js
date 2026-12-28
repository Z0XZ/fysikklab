// Oppdrag (fysikklab.no/spill/oppdrag): en historie der hvert riktig svar åpner neste steg.
// Spilles alene i nettleseren, uten server. Tallene er nye hver gang. Hjelpefunksjonene (tallformat, lesTall,
// trekker) kommer fra js/spill/treff-brett.js.
//
// Poeng: Eleven starter med 100. Feil svar koster 10, et hint 10 og å vise løsningen 25. Svaret godtas når det er
// høyst 2 % fra riktig svar. Eleven får ikke vite om svaret var for stort eller for lite, så det lønner seg ikke å gjette.
//
// Hvert oppdrag har sin egen adresse: spill/oppdrag?oppdrag=hytta starter «Mørkt på hytta» uten å vise lista.
// tema er temaet på temasidene (bygg/temasider.py) og i årsplanen. Flere temaer skilles med |.
const OPPDRAG = (() => {
  "use strict";
  const { k, t3, vit, tall, sif, grad } = typeof TREFF !== "undefined" ? TREFF : require("./treff-brett.js");
  const g = 9.81, G = 6.67e-11, ME = 5.97e24, RE = 6.37e6, e = 1.60e-19, mp = 1.67e-27;
  const CIS = 2100, LS = 334e3, CV = 4180, HGASS = 46e6;   // Vintertur: is, smeltevarme, vann og brennverdien til gassen
  // Den nye planeten og Stjernas liv: konstantene i formelsamlingen (bygg/formelsamling.py)
  const SIG = 5.67e-8, WIEN = 2.9e-3, U = 1.66e-27, CL = 3.0e8, RSOL = 6.96e8, MSOL = 1.99e30, LSOL = 3.83e26, AAR = 3.16e7;
  const MH = 1.007825, MHE = 4.002603, DH = 4 * MH - MHE;   // atommasser (u) og massedefekten i 4 ¹H → ⁴He
  // Den nye planeten: stjernas effekt, innstrålingen, likevektstemperaturen og bakketemperaturen (ettlagsmodellen)
  const lum = (p) => 4 * Math.PI * (p.R * RSOL) ** 2 * SIG * p.T ** 4;
  const innst = (p) => lum(p) / (4 * Math.PI * (p.r * 1e11) ** 2);
  const tLik = (p) => ((innst(p) * (1 - p.al)) / (4 * SIG)) ** 0.25;
  const tBakke = (p) => tLik(p) * (2 / (2 - p.f)) ** 0.25;
  // Stjernas liv: effekten oppgis med tre gjeldende siffer
  const lStjerne = (p) => p.a * 10 ** p.e;
  const eReak = DH * U * CL * CL;
  const hPerSek = (p) => (lStjerne(p) / eReak) * 4 * MH * U;

  const LISTE = [
    {
      id: "heisen", fag: "Fysikk 1", tema: "Krefter", navn: "Heisen som stoppet",
      kort: "Newtons lover, fritt fall og bremsing. Du sitter fast i en heis og må regne deg ut.",
      gen: (r) => ({ m: r.heltall(600, 1200, 50), a: r.tall(0.8, 2, 1), a2: r.tall(2.5, 4, 1), hf: r.tall(1.5, 4, 1), s: r.tall(0.5, 1.5, 1) }),
      intro: (p) => `Det er kveld i et høyhus. Du er på vei ned med heisen da lyset blinker og heisen stopper mellom to etasjer. Displayet viser: «Last: ${sif(p.m)} kg (heis og passasjerer). Kontrollsystemet starter på nytt. Svar på spørsmålene for å godkjenne omstarten.»`,
      steg: [
        { tekst: () => "Heisen henger i ro i vaieren. Hvor stor er snorkraften i vaieren?", symbol: "S", enhet: "N", fasit: (p) => p.m * g,
          losning: (p) => ["Heisen er i ro, så summen av kreftene er null: S = mg.", `S = ${sif(p.m)} kg · 9,81 m/s² = ${t3(p.m * g)} N`], etter: () => "Displayet blinker grønt: «Vaieren er i orden.»" },
        { tekst: (p) => `Motoren starter, og heisen får akselerasjonen ${sif(p.a)} m/s² oppover. Hvor stor er snorkraften nå?`, symbol: "S", enhet: "N", fasit: (p) => p.m * (g + p.a),
          losning: (p) => ["Newtons andre lov med positiv retning oppover: S − mg = ma, så S = m(g + a).", `S = ${sif(p.m)} kg · (9,81 + ${sif(p.a)}) m/s² = ${t3(p.m * (g + p.a))} N`], etter: () => "Heisen rykker oppover, men så slår motoren seg av igjen." },
        { tekst: (p) => `Vaieren tåler en snorkraft på høyst ${t3(Math.round((p.m * (g + p.a2)) / 100) * 100, 4)} N. Hvor stor kan akselerasjonen oppover høyst være?`, symbol: "a", enhet: "m/s²",
          fasit: (p) => (Math.round((p.m * (g + p.a2)) / 100) * 100) / p.m - g,
          losning: (p) => { const S = Math.round((p.m * (g + p.a2)) / 100) * 100; return ["S − mg = ma gir a = S/m − g.", `a = ${t3(S, 4)} N / ${sif(p.m)} kg − 9,81 m/s² = ${t3(S / p.m - g)} m/s²`]; },
          etter: () => "Kontrollsystemet lagrer grensen. Plutselig hører du et smell. Heisen faller!" },
        { tekst: (p) => `Heisen faller fritt ${sif(p.hf)} m før nødbremsen griper. Hvor stor fart har heisen da? Se bort fra luftmotstand.`, symbol: "v", enhet: "m/s", fasit: (p) => Math.sqrt(2 * g * p.hf),
          losning: (p) => ["Fritt fall fra ro: v² = 2gh, så v = √(2gh).", `v = √(2 · 9,81 m/s² · ${sif(p.hf)} m) = ${t3(Math.sqrt(2 * g * p.hf))} m/s`], etter: () => "Nødbremsen skriker mot skinnene." },
        { tekst: (p) => `Nødbremsen stopper heisen på en strekning på ${sif(p.s)} m, med konstant akselerasjon. Hvor stor kraft må bremsen gi (oppover) på heisen?`, symbol: "F", enhet: "N",
          fasit: (p) => p.m * (g + (2 * g * p.hf) / (2 * p.s)),
          losning: (p) => { const a = (g * p.hf) / p.s; return ["Bremseakselerasjonen: v² = 2as, så a = v²/(2s).", `a = ${t3(2 * g * p.hf)} m²/s² / (2 · ${sif(p.s)} m) = ${t3(a)} m/s² (oppover)`, "Newtons andre lov: F − mg = ma, så F = m(g + a).", `F = ${sif(p.m)} kg · (9,81 + ${t3(a)}) m/s² = ${t3(p.m * (g + a))} N`]; },
          etter: () => "Heisen står stille. Displayet viser «Omstart godkjent». Heisen glir rolig ned til første etasje, og dørene åpner seg." },
      ],
    },
    {
      id: "hytta", fag: "Fysikk 1", tema: "Elektrisitet", navn: "Mørkt på hytta",
      kort: "Strøm, spenning, resistans og effekt. Strømmen er borte, og du har bare et 12 V-batteri.",
      gen: (r) => ({ P: r.heltall(15, 40, 5), n: r.heltall(2, 4), Q: r.heltall(40, 100, 5), Rl: r.tall(0.2, 0.9, 1) }),
      intro: (p) => `Du er på en hytte på fjellet. Det er vinter, og strømmen er borte. I boden finner du et fulladet 12 V-batteri og noen lamper merket «${sif(p.P)} W, 12,0 V». Du må regne ut om batteriet holder til i morgen.`,
      steg: [
        { tekst: (p) => `Hvor stor strøm går gjennom én lampe når den er koblet til 12,0 V?`, symbol: "I", enhet: "A", fasit: (p) => p.P / 12,
          losning: (p) => ["Effekten er P = UI, så I = P/U.", `I = ${sif(p.P)} W / 12,0 V = ${t3(p.P / 12)} A`], etter: () => "Den første lampa lyser opp kjøkkenet." },
        { tekst: () => "Hvor stor resistans har lampa når den lyser?", symbol: "R", enhet: "Ω", fasit: (p) => 144 / p.P,
          losning: (p) => ["Ohms lov: R = U/I. Eller R = U²/P.", `R = (12,0 V)² / ${sif(p.P)} W = ${t3(144 / p.P)} Ω`], etter: () => "Du finner flere lamper." },
        { tekst: (p) => `Du kobler ${p.n} lamper i parallell til batteriet. Hvor stor strøm går ut av batteriet?`, symbol: "I", enhet: "A", fasit: (p) => (p.n * p.P) / 12,
          losning: (p) => ["I en parallellkobling får hver lampe 12,0 V, og strømmene legges sammen.", `I = ${p.n} · ${t3(p.P / 12)} A = ${t3((p.n * p.P) / 12)} A`], etter: () => "Hele stua er lys." },
        { tekst: (p) => `Batteriet har kapasiteten ${sif(p.Q)} Ah (ampere-timer). Hvor mange timer kan de ${p.n} lampene lyse før batteriet er tomt? Regn med at spenningen holder seg på 12,0 V.`, symbol: "t", enhet: "h", fasit: (p) => p.Q / ((p.n * p.P) / 12),
          losning: (p) => ["Kapasiteten er ladningen Q = It, så t = Q/I.", `t = ${sif(p.Q)} Ah / ${t3((p.n * p.P) / 12)} A = ${t3(p.Q / ((p.n * p.P) / 12))} h`], etter: () => "Det holder til i morgen. Men du vil ha lys ute i vedskjulet også." },
        { tekst: (p) => `Du kobler én lampe til batteriet med en lang skjøteledning. Ledningen har resistansen ${sif(p.Rl)} Ω og kobles i serie med lampa. Hvor stor effekt får lampa nå? Regn resistansen i lampa som konstant.`, symbol: "P", enhet: "W",
          fasit: (p) => { const R = 144 / p.P, I = 12 / (R + p.Rl); return I * I * R; },
          losning: (p) => { const R = 144 / p.P, I = 12 / (R + p.Rl); return [`I en seriekobling legges resistansene sammen: R<sub>tot</sub> = ${t3(R)} Ω + ${sif(p.Rl)} Ω = ${t3(R + p.Rl)} Ω.`, `Strømmen er I = U/R<sub>tot</sub> = 12,0 V / ${t3(R + p.Rl)} Ω = ${t3(I)} A.`, `Effekten i lampa er P = RI² = ${t3(R)} Ω · (${t3(I)} A)² = ${t3(I * I * R)} W`]; },
          etter: () => "Lampa i vedskjulet lyser litt svakere, men det holder. Du fyrer i ovnen og venter på morgenen." },
      ],
    },
    {
      id: "vintertur", fag: "Fysikk 1", tema: "Termofysikk", navn: "Vintertur",
      kort: "Varmekapasitet, smeltevarme og virkningsgrad. Du må smelte snø til drikkevann, og gassen må vare hele turen.",
      gen: (r) => {
        const p = { m: r.tall(1, 2.5, 1), Ts: -r.heltall(10, 25), eta: r.heltall(40, 60) };
        const dag = (1000 * p.m * (CIS * -p.Ts + LS + CV * 100)) / ((p.eta / 100) * HGASS);
        return 230 - 3 * dag >= 30 ? p : null;
      },
      intro: (p) => `Du er på en tre dager lang skitur på fjellet. Det finnes ikke rennende vann, så hver dag må du smelte ${sif(p.m)} kg snø og koke vannet. Snøen holder ${grad(p.Ts)} °C. Du har en gassbrenner og én gassboks med 230 g gass. Holder gassen hele turen? Bruk c<sub>is</sub> = 2,10 kJ/(kg·K), smeltevarmen 334 kJ/kg, c<sub>vann</sub> = 4,18 kJ/(kg·K) og brennverdien 46,0 MJ/kg for gassen.`,
      steg: [
        { tekst: (p) => `Hvor mye energi trengs for å varme ${sif(p.m)} kg snø fra ${grad(p.Ts)} °C til 0 °C?`, symbol: "Q₁", enhet: "kJ", fasit: (p) => (p.m * CIS * -p.Ts) / 1000,
          losning: (p) => ["Snøen er is, så bruk Q = mcΔT med varmekapasiteten til is.", `Q₁ = ${sif(p.m)} kg · 2,10 kJ/(kg·K) · ${grad(-p.Ts)} K = ${t3((p.m * CIS * -p.Ts) / 1000)} kJ`], etter: () => "Snøen i kjelen begynner å bli våt i kantene." },
        { tekst: () => "Hvor mye energi trengs for å smelte snøen når den holder 0 °C?", symbol: "Q₂", enhet: "kJ", fasit: (p) => (p.m * LS) / 1000,
          losning: (p) => ["Når snøen smelter, er temperaturen konstant. Energien er Q = mL<sub>s</sub>.", `Q₂ = ${sif(p.m)} kg · 334 kJ/kg = ${t3((p.m * LS) / 1000)} kJ`], etter: () => "Kjelen er full av iskaldt vann." },
        { tekst: () => "Hvor mye energi trengs for å varme smeltevannet fra 0 °C til 100 °C?", symbol: "Q₃", enhet: "kJ", fasit: (p) => (p.m * CV * 100) / 1000,
          losning: (p) => ["Nå er det vann, så bruk Q = mcΔT med varmekapasiteten til vann.", `Q₃ = ${sif(p.m)} kg · 4,18 kJ/(kg·K) · 100 K = ${t3((p.m * CV * 100) / 1000)} kJ`], etter: () => "Vannet koker. Middagen er reddet, men hvor mye gass gikk med?" },
        { tekst: (p) => `Bare ${sif(p.eta)} % av energien fra gassen går til snøen og vannet. Resten varmer lufta rundt. Hvor mye gass går med per dag?`, symbol: "m", enhet: "g",
          fasit: (p) => (1000 * p.m * (CIS * -p.Ts + LS + CV * 100)) / ((p.eta / 100) * HGASS),
          losning: (p) => { const Q = p.m * (CIS * -p.Ts + LS + CV * 100); return ["Legg sammen Q₁, Q₂ og Q₃. Gassen må gi energien Q/η, og massen er energien delt på brennverdien.", `Q = ${t3(Q / 1000)} kJ, og gassen må gi ${t3(Q / 1000)} kJ / ${sif(p.eta / 100)} = ${t3(Q / (p.eta / 100) / 1e6)} MJ`, `m = ${t3(Q / (p.eta / 100) / 1e6)} MJ / 46,0 MJ/kg = ${t3(Q / (p.eta / 100) / HGASS)} kg = ${t3((1000 * Q) / ((p.eta / 100) * HGASS))} g`]; },
          etter: () => "Du rister på gassboksen. Det skvulper fortsatt." },
        { tekst: () => "Du smelter like mye snø hver dag. Hvor mye gass er igjen i boksen etter tre dager?", symbol: "m", enhet: "g",
          fasit: (p) => 230 - (3 * 1000 * p.m * (CIS * -p.Ts + LS + CV * 100)) / ((p.eta / 100) * HGASS),
          losning: (p) => { const dag = (1000 * p.m * (CIS * -p.Ts + LS + CV * 100)) / ((p.eta / 100) * HGASS); return ["Gassforbruket på tre dager er tre ganger forbruket per dag. Trekk det fra det du hadde da turen startet.", `Forbruk: 3 · ${t3(dag)} g = ${t3(3 * dag)} g`, `Igjen: 230 g − ${t3(3 * dag)} g = ${t3(230 - 3 * dag)} g`]; },
          etter: () => "Gassen holder. Den siste kvelden koker du kakao av det siste vannet og ser nordlyset danse over fjellet." },
      ],
    },
    {
      id: "nyplanet", fag: "Fysikk 1", tema: "Stråling og klima", navn: "Den nye planeten",
      kort: "Wiens lov, Stefan–Boltzmanns lov og strålingsbalanse. Et teleskop har funnet en planet rundt en fjern stjerne. Kan det finnes flytende vann der?",
      gen: (r) => {
        const p = { T: r.heltall(3500, 7500, 100), R: r.tall(0.5, 2, 2), r: r.tall(0.3, 3, 2), al: r.tall(0.2, 0.4, 2), f: r.tall(0.6, 0.9, 2) };
        const Ts = tBakke(p);
        return Ts >= 200 && Ts <= 420 ? p : null;
      },
      intro: (p) => `Et romteleskop har funnet en planet rundt en fjern stjerne. Stjerna har radius ${sif(p.R)} ganger solradien (solradien er 6,96 · 10⁸ m), og planeten går i bane ${sif(p.r)} · 10¹¹ m fra stjerna. Planeten har albedo ${sif(p.al)} og en atmosfære som tar opp ${sif(100 * p.f)} % av varmestrålingen fra bakken. Kan det finnes flytende vann der? Bruk σ = 5,67 · 10⁻⁸ W/(m²·K⁴) og Wiens konstant a = 2,90 · 10⁻³ K·m.`,
      steg: [
        { tekst: (p) => `Spekteret fra stjerna viser at overflatetemperaturen er ${sif(p.T)} K. Ved hvilken bølgelengde stråler stjerna sterkest?`, symbol: "λ", enhet: "nm", fasit: (p) => (WIEN / p.T) * 1e9,
          losning: (p) => ["Wiens forskyvningslov: λ<sub>topp</sub> = a/T.", `λ = 2,90 · 10⁻³ K·m / ${sif(p.T)} K = ${vit(WIEN / p.T)} m = ${t3((WIEN / p.T) * 1e9)} nm`],
          etter: (p) => ((WIEN / p.T) * 1e9 > 600 ? "Toppen ligger i rødt eller infrarødt lys. Stjerna er kaldere enn sola." : (WIEN / p.T) * 1e9 > 480 ? "Toppen ligger i synlig lys, ikke langt fra sola." : "Toppen ligger i blått lys. Stjerna er varmere enn sola.") },
        { tekst: () => "Hvor stor effekt stråler stjerna ut?", symbol: "L", enhet: "W", fasit: (p) => lum(p),
          losning: (p) => ["Stjerna stråler fra hele overflaten: L = 4πR²σT⁴.", `R = ${sif(p.R)} · 6,96 · 10⁸ m = ${vit(p.R * RSOL)} m`, `L = 4π · (${vit(p.R * RSOL)} m)² · 5,67 · 10⁻⁸ W/(m²·K⁴) · (${sif(p.T)} K)⁴ = ${vit(lum(p))} W`],
          etter: (p) => `Det er ${t3(lum(p) / LSOL)} ganger så mye som sola (3,83 · 10²⁶ W).` },
        { tekst: () => "Hvor stor er innstrålingen ved planeten?", symbol: "S", enhet: "W/m²", fasit: (p) => innst(p),
          losning: (p) => ["Strålingen fordeler seg på en kuleflate med radius lik avstanden til planeten: S = L/(4πr²).", `S = ${vit(lum(p))} W / (4π · (${sif(p.r)} · 10¹¹ m)²) = ${t3(innst(p))} W/m²`],
          etter: (p) => `Jorda får 1361 W/m². Denne planeten får ${t3(innst(p) / 1361)} ganger så mye.` },
        { tekst: () => "Hvilken temperatur ville planeten fått uten atmosfære?", symbol: "T", enhet: "K", fasit: (p) => tLik(p),
          losning: (p) => ["Strålingsbalanse: (1 − α)S·πR² = σT⁴·4πR², så T = ((1 − α)S/(4σ))^(1/4).", `T = ((1 − ${sif(p.al)}) · ${t3(innst(p))} W/m² / (4 · 5,67 · 10⁻⁸ W/(m²·K⁴)))^(1/4) = ${t3(tLik(p))} K`],
          etter: (p) => `Det er ${k(tLik(p) - 273)} °C. Men planeten har atmosfære.` },
        { tekst: () => "Bruk ettlagsmodellen. Hvilken temperatur får bakken?", symbol: "T", enhet: "K", fasit: (p) => tBakke(p),
          losning: (p) => ["I ettlagsmodellen er T<sub>s</sub>⁴ = T<sub>e</sub>⁴ · 2/(2 − f), der T<sub>e</sub> er temperaturen uten atmosfære.", `T<sub>s</sub> = ${t3(tLik(p))} K · (2/(2 − ${sif(p.f)}))^(1/4) = ${t3(tBakke(p))} K`],
          etter: (p) => { const T = tBakke(p), C = k(T - 273); return T < 273 ? `Bakken holder ${C} °C. Planeten er dekket av is, men kanskje finnes det et hav under isen.` : T < 373 ? `Bakken holder ${C} °C. Det kan finnes flytende vann! Teleskopet blir rettet mot planeten for å lete etter vanndamp i atmosfæren.` : `Bakken holder ${C} °C. Vannet har kokt bort. Teleskopet leter videre etter en planet lenger ut.`; } },
      ],
    },
    {
      id: "stjernasliv", fag: "Fysikk 1", tema: "Kjerner og stjerner", navn: "Stjernas liv",
      kort: "Fusjon, massedefekt og E = mc². Hvor mye hydrogen brenner en stjerne, og hvor lenge kan den lyse?",
      gen: (r) => {
        const p = { M: r.tall(0.8, 2.5, 1) }, x = LSOL * p.M ** 3.5;
        p.e = Math.floor(Math.log10(x)); p.a = Math.round((10 * x) / 10 ** p.e) / 10;
        if (p.a >= 10) { p.a = 1; p.e++; }
        return p;
      },
      intro: (p) => `En stjerne har massen ${sif(p.M)} ganger solmassen (solmassen er 1,99 · 10³⁰ kg) og stråler ut effekten ${vit(lStjerne(p))} W. All energien kommer fra at fire hydrogenkjerner blir til én heliumkjerne i kjernen av stjerna, 4 ¹H → ⁴He. Atommassene er m(¹H) = 1,007825 u og m(⁴He) = 4,002603 u. Bruk 1 u = 1,66 · 10⁻²⁷ kg.`,
      steg: [
        { tekst: () => "Hvor mye energi frigjøres når én heliumkjerne dannes?", symbol: "E", enhet: "J", fasit: () => eReak,
          losning: () => ["Massedefekten er massen før minus massen etter: Δm = 4m(¹H) − m(⁴He). Energien er E = Δm·c².", `Δm = 4 · 1,007825 u − 4,002603 u = ${k(DH, 6)} u = ${vit(DH * U)} kg`, `E = ${vit(DH * U)} kg · (3,00 · 10⁸ m/s)² = ${vit(eReak)} J`],
          etter: () => `Det er ${t3((DH / (4 * MH)) * 100)} % av massen til hydrogenet. Resten blir helium.` },
        { tekst: () => "Hvor mange heliumkjerner dannes hvert sekund?", symbol: "N", enhet: "per sekund", fasit: (p) => lStjerne(p) / eReak,
          losning: (p) => ["Effekten er energien per sekund. Del på energien fra én reaksjon.", `N = ${vit(lStjerne(p))} W / ${vit(eReak)} J = ${vit(lStjerne(p) / eReak)} per sekund`],
          etter: () => "Det er et svimlende tall, men stjerna er enorm." },
        { tekst: () => "Hvor mange kilogram hydrogen bruker stjerna hvert sekund?", symbol: "m", enhet: "kg", fasit: (p) => hPerSek(p),
          losning: (p) => ["Hver reaksjon bruker fire ¹H. Gang antallet reaksjoner med massen av fire hydrogenatomer.", `m = ${vit(lStjerne(p) / eReak)} · 4 · 1,007825 · 1,66 · 10⁻²⁷ kg = ${vit(hPerSek(p))} kg`],
          etter: () => "Det meste av dette blir helium. Bare en liten del blir til energi." },
        { tekst: () => "Hvor mye masse mister stjerna hvert sekund fordi den stråler ut energi?", symbol: "Δm", enhet: "kg", fasit: (p) => lStjerne(p) / (CL * CL),
          losning: (p) => ["Energien som stråles ut på ett sekund, svarer til massen Δm = E/c².", `Δm = ${vit(lStjerne(p))} J / (3,00 · 10⁸ m/s)² = ${vit(lStjerne(p) / (CL * CL))} kg`],
          etter: (p) => `Det er ${t3((100 * lStjerne(p)) / (CL * CL) / hPerSek(p))} % av hydrogenet som brukes hvert sekund.` },
        { tekst: () => "Stjerna lyser som nå til den har brukt hydrogen som svarer til 10 % av massen sin. Hvor mange år tar det? Bruk 1 år = 3,16 · 10⁷ s.", symbol: "t", enhet: "år",
          fasit: (p) => (0.1 * p.M * MSOL) / hPerSek(p) / AAR,
          losning: (p) => ["Tiden er mengden hydrogen som kan brukes, delt på forbruket per sekund.", `Hydrogen som kan brukes: 0,1 · ${sif(p.M)} · 1,99 · 10³⁰ kg = ${vit(0.1 * p.M * MSOL)} kg`, `t = ${vit(0.1 * p.M * MSOL)} kg / ${vit(hPerSek(p))} kg/s = ${vit((0.1 * p.M * MSOL) / hPerSek(p))} s = ${vit((0.1 * p.M * MSOL) / hPerSek(p) / AAR)} år`],
          etter: (p) => { const t = (0.1 * p.M * MSOL) / hPerSek(p) / AAR; return `Sola lever omtrent 10 milliarder år på samme måte. Denne stjerna har ${t3(t / 1e9)} milliarder år.${p.M > 1.05 ? " Tunge stjerner lever kortere, fordi de brenner mye raskere." : p.M < 0.95 ? " Lette stjerner lever lenger, fordi de brenner mye saktere." : ""}`; } },
      ],
    },
    {
      id: "romskipet", fag: "Fysikk 2", tema: "Gravitasjon", navn: "Motorstans i bane",
      kort: "Gravitasjon, sirkelbevegelse og energi. Romskipet har motorstans, og dere må komme hjem.",
      gen: (r) => ({ h: r.heltall(300, 900, 10), m: r.heltall(2000, 9000, 100), h2: r.heltall(150, 250, 10) }),
      intro: (p) => `Romskipet ditt har massen ${sif(p.m)} kg og går i sirkelbane ${sif(p.h)} km over jorda. Hovedmotoren har stoppet, og navigasjonsdatamaskinen har mistet dataene sine. Du må regne ut alt på nytt. Jorda har massen 5,97 · 10²⁴ kg og radien 6,37 · 10⁶ m.`,
      steg: [
        { tekst: () => "Hvor stor er gravitasjonsfeltstyrken (tyngdeakselerasjonen) der romskipet er?", symbol: "g", enhet: "N/kg", fasit: (p) => (G * ME) / (RE + 1000 * p.h) ** 2,
          losning: (p) => { const r = RE + 1000 * p.h; return [`Avstanden fra sentrum av jorda er r = ${vit(r)} m.`, `g = GM/r² = 6,67 · 10⁻¹¹ · 5,97 · 10²⁴ / (${vit(r)})² N/kg = ${t3((G * ME) / r ** 2)} N/kg`]; }, etter: () => "Datamaskinen godtar tallet. Dere er fortsatt i fritt fall rundt jorda." },
        { tekst: () => "Hvor stor fart har romskipet i banen?", symbol: "v", enhet: "m/s", fasit: (p) => Math.sqrt((G * ME) / (RE + 1000 * p.h)),
          losning: (p) => ["Gravitasjonskraften er sentripetalkraften: GMm/r² = mv²/r, så v = √(GM/r).", `v = ${t3(Math.sqrt((G * ME) / (RE + 1000 * p.h)))} m/s`], etter: () => "Bakkekontrollen svarer: «Vi kan bare snakke med dere når dere er rett over oss.»" },
        { tekst: () => "Dere er rett over bakkestasjonen nå. Hvor mange minutter går det til dere er rett over den igjen? Se bort fra at jorda roterer.", symbol: "T", enhet: "min",
          fasit: (p) => (2 * Math.PI * (RE + 1000 * p.h)) / Math.sqrt((G * ME) / (RE + 1000 * p.h)) / 60,
          losning: (p) => { const r = RE + 1000 * p.h, v = Math.sqrt((G * ME) / r); return ["Omløpstiden er T = 2πr/v.", `T = 2π · ${vit(r)} m / ${t3(v)} m/s = ${t3((2 * Math.PI * r) / v, 4)} s = ${t3((2 * Math.PI * r) / v / 60)} min`]; }, etter: () => "Neste kontakt er avtalt. Bakkekontrollen ber om energien til skipet." },
        { tekst: () => "Hvor stor er den mekaniske energien til romskipet (kinetisk energi pluss potensiell energi E<sub>p</sub> = −GMm/r)? Svaret blir negativt.", symbol: "E", enhet: "J",
          fasit: (p) => (-G * ME * p.m) / (2 * (RE + 1000 * p.h)),
          losning: (p) => { const r = RE + 1000 * p.h; return ["E<sub>k</sub> = ½mv² = GMm/(2r) og E<sub>p</sub> = −GMm/r, så E = −GMm/(2r).", `E = −6,67 · 10⁻¹¹ · 5,97 · 10²⁴ · ${sif(p.m)} / (2 · ${vit(r)}) J = ${tall((-G * ME * p.m) / (2 * r))} J`]; }, etter: (p) => `For å begynne nedstigningen må dere først over i en lavere sirkelbane, ${sif(p.h2)} km over jorda.` },
        { tekst: (p) => `Hvor mye mekanisk energi må bremserakettene fjerne for at romskipet skal gå i en sirkelbane ${sif(p.h2)} km over jorda?`, symbol: "ΔE", enhet: "J",
          fasit: (p) => ((G * ME * p.m) / 2) * (1 / (RE + 1000 * p.h2) - 1 / (RE + 1000 * p.h)),
          losning: (p) => { const r1 = RE + 1000 * p.h, r2 = RE + 1000 * p.h2; return ["Den mekaniske energien i en sirkelbane er E = −GMm/(2r).", `Energien som må fjernes er E₁ − E₂ = (GMm/2)(1/r₂ − 1/r₁) = ${tall(((G * ME * p.m) / 2) * (1 / r2 - 1 / r1))} J.`, "Legg merke til at farten blir større i den lavere banen, selv om dere har bremset."]; },
          etter: () => "Bremserakettene tenner. Romskipet glir ned i den lavere banen, og bakkekontrollen jubler. Dere er på vei hjem." },
      ],
    },
    {
      id: "akseleratoren", fag: "Fysikk 2", tema: "Elektriske felt og krefter|Magnetiske felt og krefter", navn: "Protonstrålen",
      kort: "Elektriske og magnetiske felt. Partikkelakseleratoren må kalibreres før forsøket starter.",
      gen: (r) => ({ U: r.heltall(1000, 5000, 100), d: r.tall(2, 5, 1), B: r.heltall(50, 200, 10) }),
      intro: (p) => `Du er sommerstudent ved et forskningslaboratorium. Kalibreringsfilene til en liten protonakselerator er slettet, og forsøket skal starte om en time. Mellom akselerasjonsplatene er spenningen ${sif(p.U)} V, og platene står ${sif(p.d)} cm fra hverandre. Bruk e = 1,60 · 10⁻¹⁹ C og m<sub>p</sub> = 1,67 · 10⁻²⁷ kg.`,
      steg: [
        { tekst: () => "Hvor sterkt er det elektriske feltet mellom platene?", symbol: "E", enhet: "V/m", fasit: (p) => p.U / (p.d / 100),
          losning: (p) => ["Feltet mellom parallelle plater er E = U/d.", `E = ${sif(p.U)} V / ${sif(p.d / 100)} m = ${t3(p.U / (p.d / 100))} V/m`], etter: () => "Feltmåleren viser samme verdi. Neste fil: kraften på protonene." },
        { tekst: () => "Hvor stor kraft virker på et proton mellom platene?", symbol: "F", enhet: "N", fasit: (p) => (e * p.U) / (p.d / 100),
          losning: (p) => ["F = eE.", `F = 1,60 · 10⁻¹⁹ C · ${t3(p.U / (p.d / 100))} V/m = ${tall((e * p.U) / (p.d / 100))} N`], etter: () => "Protonkilden er klar." },
        { tekst: () => "Protonene starter i ro ved den positive plata. Hvor stor fart har de når de kommer ut gjennom hullet i den negative plata?", symbol: "v", enhet: "m/s", fasit: (p) => Math.sqrt((2 * e * p.U) / mp),
          losning: (p) => ["Arbeidet fra feltet blir kinetisk energi: eU = ½mv², så v = √(2eU/m).", `v = √(2 · 1,60 · 10⁻¹⁹ C · ${sif(p.U)} V / 1,67 · 10⁻²⁷ kg) = ${tall(Math.sqrt((2 * e * p.U) / mp))} m/s`], etter: (p) => `Strålen går videre inn i et magnetfelt på ${sif(p.B)} mT, vinkelrett på farten.` },
        { tekst: () => "Hvor stor radius får banen til protonene i magnetfeltet? Svar i centimeter.", symbol: "r", enhet: "cm", fasit: (p) => (100 * mp * Math.sqrt((2 * e * p.U) / mp)) / (e * (p.B / 1000)),
          losning: (p) => { const v = Math.sqrt((2 * e * p.U) / mp), r = (mp * v) / (e * (p.B / 1000)); return ["Magnetkraften er sentripetalkraften: evB = mv²/r, så r = mv/(eB).", `r = 1,67 · 10⁻²⁷ kg · ${tall(v)} m/s / (1,60 · 10⁻¹⁹ C · ${sif(p.B / 1000)} T) = ${t3(r)} m = ${t3(100 * r)} cm`]; },
          etter: () => "Detektoren flyttes på plass. Til slutt trenger dere tiden protonene bruker i magnetfeltet." },
        { tekst: () => "Protonene går en halv runde i magnetfeltet før de treffer detektoren. Hvor lang tid bruker de? Svar i mikrosekunder (µs).", symbol: "t", enhet: "µs", fasit: (p) => ((Math.PI * mp) / (e * (p.B / 1000))) * 1e6,
          losning: (p) => ["En halv runde er πr lang, så t = πr/v = πm/(eB). Tiden avhenger ikke av farten!", `t = π · 1,67 · 10⁻²⁷ kg / (1,60 · 10⁻¹⁹ C · ${sif(p.B / 1000)} T) = ${tall((Math.PI * mp) / (e * (p.B / 1000)))} s = ${t3(((Math.PI * mp) / (e * (p.B / 1000))) * 1e6)} µs`],
          etter: () => "Alle kalibreringene er godkjent. Forsøket starter på minuttet, og forskerne lurer på hvordan du klarte det så fort." },
      ],
    },
  ];

  // Poeng
  const FEIL = 10, HINT = 10, VIS = 25, GRENSE = 0.02;
  const stjerner = (poeng) => (poeng >= 90 ? 3 : poeng >= 60 ? 2 : 1);
  const riktig = (svar, fasit) => Math.abs(svar - fasit) <= GRENSE * Math.abs(fasit);
  return { LISTE, FEIL, HINT, VIS, GRENSE, stjerner, riktig };
})();
if (typeof module !== "undefined") module.exports = OPPDRAG;

// ------------------------------------------------------------ Grensesnittet
(function () {
  "use strict";
  if (typeof document === "undefined") return;
  const $ = (id) => document.getElementById(id);
  const app = $("oppdrag");
  if (!app) return;
  const { LISTE, FEIL, HINT, VIS } = OPPDRAG;
  const { t3, tall, lesTall, trekker } = TREFF;
  const LAGER = "fl-oppdrag";
  const S = { op: null, p: null, i: 0, poeng: 100, start: 0, feil: 0, hint: false, klokke: null };

  const beste = () => Sim.hent(LAGER, {});
  const stjerneTekst = (n) => "★".repeat(n) + "☆".repeat(3 - n);
  const tid = (sek) => `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, "0")}`;

  // Fagfilter over lista, som på spilloversikten (js/filter.js). Valget er det samme som i menyen øverst (window.Fag).
  const FAGKODE = { "Fysikk 1": "f1", "Fysikk 2": "f2" };
  const fagNa = () => (window.Fag ? window.Fag.hent() : new URLSearchParams(location.search).get("fag") || "");
  function lagFilter() {
    const f = document.createElement("div");
    f.className = "filter"; f.setAttribute("role", "search"); f.setAttribute("aria-label", "Filtrer oppdragene");
    f.innerHTML = '<div class="filter-rad" role="group" aria-label="Fag"><span class="filter-etikett">Fag</span>' +
      '<button type="button" class="filter-knapp" data-fag="">Alle</button><button type="button" class="filter-knapp f1" data-fag="f1">Fysikk 1</button>' +
      '<button type="button" class="filter-knapp f2" data-fag="f2">Fysikk 2</button><span class="filter-antall" aria-live="polite"></span></div>';
    $("op-liste").before(f);
    f.addEventListener("click", (e) => {
      const k = e.target.closest("[data-fag]"); if (!k) return;
      if (window.Fag) { window.Fag.sett(k.dataset.fag); filtrer(); } else filtrer(k.dataset.fag);
    });
    window.addEventListener("fagendring", () => filtrer());
    return f;
  }
  let filterRamme = null;
  function filtrer(valgt = fagNa()) {
    for (const k of filterRamme.querySelectorAll("[data-fag]")) k.setAttribute("aria-pressed", String(k.dataset.fag === valgt));
    let vist = 0;
    for (const k of $("op-liste").querySelectorAll("[data-id]")) {
      const op = LISTE.find((o) => o.id === k.dataset.id);
      k.hidden = !!valgt && FAGKODE[op.fag] !== valgt;
      if (!k.hidden) vist++;
    }
    filterRamme.querySelector(".filter-antall").textContent = valgt ? `Viser ${vist} av ${LISTE.length}` : "";
    const q = new URLSearchParams(location.search);
    valgt ? q.set("fag", valgt) : q.delete("fag");
    const t = q.toString();
    history.replaceState(null, "", location.pathname + (t ? "?" + t : "") + location.hash);
  }

  function visListe() {
    const b = beste();
    if (!filterRamme) filterRamme = lagFilter();
    $("op-liste").innerHTML = LISTE.map((o) => {
      const r = b[o.id];
      return `<button type="button" class="oppdrag-kort" data-id="${o.id}"><span class="fag-merke">${o.fag}</span><span class="oppdrag-navn">${o.navn}</span><span>${o.kort}</span>` +
        `<span class="oppdrag-beste">${r ? `Beste: <span aria-label="${r.stjerner} av 3 stjerner">${stjerneTekst(r.stjerner)}</span> ${r.poeng} poeng, ${tid(r.sek)}` : "Ikke spilt ennå"}</span></button>`;
    }).join("");
    for (const k of $("op-liste").querySelectorAll("[data-id]")) k.addEventListener("click", () => start(k.dataset.id));
    filtrer();
  }

  function oppdaterStatus() {
    const sek = Math.round((Date.now() - S.start) / 1000);
    $("op-status").textContent = `Steg ${Math.min(S.i + 1, S.op.steg.length)} av ${S.op.steg.length} · ${S.poeng} poeng · ${tid(sek)}`;
  }
  // Adressen følger oppdraget, så lenken i adressefeltet kan deles. Uten id vises lista.
  function settAdresse(id) {
    const q = new URLSearchParams(location.search);
    id ? q.set("oppdrag", id) : q.delete("oppdrag");
    const t = q.toString();
    history.replaceState(null, "", location.pathname + (t ? "?" + t : "") + location.hash);
  }
  function start(id, rull = true) {
    S.op = LISTE.find((o) => o.id === id);
    const r = trekker();
    S.p = null;
    for (let i = 0; i < 200 && !S.p; i++) S.p = S.op.gen(r);
    S.i = 0; S.poeng = 100; S.start = Date.now();
    $("op-tittel").textContent = S.op.navn;
    $("op-intro").innerHTML = S.op.intro(S.p);
    $("op-logg").innerHTML = "";
    $("op-slutt").hidden = true; $("op-steg").hidden = false;
    $("op-liste-del").hidden = true; $("op-spill").hidden = false;
    clearInterval(S.klokke); S.klokke = setInterval(oppdaterStatus, 1000);
    settAdresse(id);
    visSteg();
    if (rull) $("op-spill").scrollIntoView({ block: "start" });
  }
  function visSteg() {
    const st = S.op.steg[S.i];
    S.feil = 0; S.hint = false;
    $("op-tekst").innerHTML = st.tekst(S.p);
    $("op-symbol").textContent = st.symbol + " =";
    $("op-enhet").textContent = st.enhet;
    $("op-svar").value = ""; $("op-svar").disabled = false; $("op-sjekk").disabled = false; $("op-leses").textContent = "";
    $("op-melding").innerHTML = ""; $("op-melding").className = "treff-resultat";
    $("op-hint").hidden = true; $("op-vis").hidden = true; $("op-neste").hidden = true; $("op-hjelp").innerHTML = "";
    oppdaterStatus();
    $("op-svar").focus({ preventScroll: true });
  }
  function trekk(n) { S.poeng = Math.max(0, S.poeng - n); oppdaterStatus(); }
  function ferdigSteg(vist) {
    const st = S.op.steg[S.i], f = st.fasit(S.p);
    $("op-svar").disabled = true; $("op-sjekk").disabled = true; $("op-hint").hidden = true; $("op-vis").hidden = true;
    $("op-melding").className = "treff-resultat " + (vist ? "nesten" : "treff");
    $("op-melding").innerHTML = `<strong>${vist ? "Her er løsningen." : "Riktig!"}</strong> ${st.symbol} = ${tall(f)} ${st.enhet}. ${st.etter(S.p)}`;
    if (vist) $("op-hjelp").innerHTML = st.losning(S.p).map((x) => `<p>${x}</p>`).join("");
    // Kort logg over stegene som er løst
    $("op-logg").insertAdjacentHTML("beforeend", `<li>${st.symbol} = ${tall(f)} ${st.enhet}${vist ? " (løsningen vist)" : ""}</li>`);
    $("op-neste").hidden = false;
    $("op-neste").textContent = S.i === S.op.steg.length - 1 ? "Fullfør oppdraget" : "Videre";
    $("op-neste").focus();
  }
  $("op-svar").addEventListener("input", () => {
    const v = lesTall($("op-svar").value), st = S.op.steg[S.i];
    $("op-leses").textContent = $("op-svar").value.trim() ? (v === null ? "Skriv et tall, for eksempel 12,5 eller 3,1 · 10^-4." : `Leses som ${tall(v, 4)} ${st.enhet}`) : "";
  });
  $("op-skjema").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const v = lesTall($("op-svar").value), st = S.op.steg[S.i];
    if (v === null) { $("op-leses").textContent = "Skriv et tall, for eksempel 12,5 eller 3,1 · 10^-4."; return; }
    if (OPPDRAG.riktig(v, st.fasit(S.p))) { ferdigSteg(false); return; }
    S.feil++; trekk(FEIL);
    $("op-melding").className = "treff-resultat bom";
    $("op-melding").innerHTML = `<strong>Ikke riktig.</strong> Systemet godtar ikke ${tall(v, 4)} ${st.enhet}. Sjekk utregningen og prøv igjen. (−${FEIL} poeng)`;
    if (S.feil >= 1 && !S.hint) $("op-hint").hidden = false;
    if (S.feil >= 2) $("op-vis").hidden = false;
    $("op-svar").select();
  });
  $("op-hint").addEventListener("click", () => {
    const st = S.op.steg[S.i];
    S.hint = true; trekk(HINT); $("op-hint").hidden = true;
    $("op-hjelp").innerHTML = `<p><strong>Hint:</strong> ${st.losning(S.p)[0]}</p>`;
    $("op-svar").focus();
  });
  $("op-vis").addEventListener("click", () => { trekk(VIS); ferdigSteg(true); });
  $("op-neste").addEventListener("click", () => {
    if (S.i < S.op.steg.length - 1) { S.i++; visSteg(); return; }
    clearInterval(S.klokke);
    const sek = Math.round((Date.now() - S.start) / 1000), n = OPPDRAG.stjerner(S.poeng);
    $("op-steg").hidden = true; $("op-slutt").hidden = false;
    $("op-status").textContent = `Fullført · ${S.poeng} poeng · ${tid(sek)}`;
    $("op-slutt-tekst").innerHTML = `<span class="oppdrag-stjerner" aria-label="${n} av 3 stjerner">${stjerneTekst(n)}</span> ${S.poeng} poeng på ${tid(sek)}.`;
    const b = beste(), gml = b[S.op.id];
    const bedre = !gml || S.poeng > gml.poeng || (S.poeng === gml.poeng && sek < gml.sek);
    if (bedre) { b[S.op.id] = { poeng: S.poeng, sek, stjerner: n }; Sim.lagre(LAGER, b); }
    $("op-slutt-rekord").textContent = bedre ? (gml ? "Ny personlig rekord!" : "Resultatet er lagret i nettleseren din.") : `Din beste: ${gml.poeng} poeng på ${tid(gml.sek)}.`;
    $("op-igjen").focus();
  });
  $("op-igjen").addEventListener("click", () => start(S.op.id));
  for (const id of ["op-tilbake", "op-tilbake2"]) $(id).addEventListener("click", () => {
    clearInterval(S.klokke);
    $("op-spill").hidden = true; $("op-liste-del").hidden = false; settAdresse(); visListe();
  });
  const fraLenke = new URLSearchParams(location.search).get("oppdrag");
  visListe();
  if (LISTE.some((o) => o.id === fraLenke)) start(fraLenke, false);
})();
