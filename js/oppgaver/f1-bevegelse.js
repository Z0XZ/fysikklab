// Oppgavemaler i Fysikk 1: rettlinjet bevegelse. Se js/oppgaver/motor.js for hvordan en mal er bygd.
(function () {
  "use strict";
  const { mal, tall: T, medEnhet: ME } = OPPG;
  const FIG = OPPG_FIGUR;
  const TO_SIFFER = "Les av verdiene i grafen, og oppgi svarene med to gjeldende siffer.";

  // ---------- Fart og gjennomsnittsfart ----------
  mal({ id: "gf1", tema: "fart", tittel: "Gjennomsnittsfart med pause", nivaa: 1, lag(r) {
    const s1 = r.tall(5.0, 25, 2, "km"), t1 = r.heltall(15, 60, "min"), tp = r.heltall(10, 30, "min");
    const s2 = r.tall(5.0, 25, 2, "km"), t2 = r.heltall(15, 60, "min");
    const v1 = (s1 * 1000) / (t1 * 60), v = ((s1 + s2) * 1000) / ((t1 + tp + t2) * 60);
    return {
      tekst: `En syklist sykler ${s1} på ${t1}. Så tar hun en pause i ${tp}, før hun sykler ${s2} på ${t2}.`,
      deler: [
        { sp: "Finn gjennomsnittsfarten på den første etappen.", symbol: "v̄₁", svar: v1, enhet: "m/s", sif: 2,
          losning: [`v̄₁ = Δs/Δt = ${T(s1 * 1000, 2)} m / ${t1 * 60} s = ${ME(v1, 2, "m/s")} (${T(v1 * 3.6, 2)} km/h)`],
          feil: [[s1 / t1, "Regn om til meter og sekunder (eller km og timer)."]] },
        { sp: "Finn gjennomsnittsfarten for hele turen, med pausen.", symbol: "v̄", svar: v, enhet: "m/s", sif: 2,
          hint: "Gjennomsnittsfart er total strekning delt på total tid.",
          losning: [`Total strekning: ${T(s1 + s2, 3)} km = ${T((s1 + s2) * 1000, 3)} m. Total tid: ${t1} + ${tp} + ${t2} = ${t1 + tp + t2} min = ${(t1 + tp + t2) * 60} s`, `v̄ = ${T((s1 + s2) * 1000, 3)} m / ${(t1 + tp + t2) * 60} s = ${ME(v, 2, "m/s")} (${T(v * 3.6, 2)} km/h)`],
          feil: [[((s1 + s2) * 1000) / ((t1 + t2) * 60), "Pausen skal også regnes med i tiden."], [(v1 + (s2 * 1000) / (t2 * 60)) / 2, "Gjennomsnittsfarten er total strekning delt på total tid, ikke gjennomsnittet av farten på etappene."]] },
      ],
    };
  } });

  mal({ id: "gf2", tema: "fart", tittel: "Samme vei fram og tilbake", nivaa: 2, lag(r) {
    const s = r.tall(20, 90, 2, "km"), v1 = r.tall(40, 99, 2, "km/h"), v2 = r.tall(40, 99, 2, "km/h");
    r.krev(Math.abs(v1 - v2) > 20);
    const v = (2 * s) / (s / v1 + s / v2);
    return {
      tekst: `En bil kjører ${s} til nabobyen med gjennomsnittsfarten ${v1}, og samme vei tilbake med gjennomsnittsfarten ${v2}.`,
      deler: [{ sp: "Finn gjennomsnittsfarten for hele turen.", symbol: "v̄", svar: v, enhet: "km/h", sif: 2,
        hint: "Finn tiden for hver vei. Bilen bruker lengst tid på den langsomme etappen.",
        losning: [`Tid dit: ${s.t} km / ${v1.t} km/h = ${T(s / v1, 3)} h. Tid tilbake: ${s.t} km / ${v2.t} km/h = ${T(s / v2, 3)} h`, `v̄ = 2 · ${s.t} km / ${T(s / v1 + s / v2, 3)} h = ${ME(v, 2, "km/h")}`],
        feil: [[(v1 + v2) / 2, "Bilen bruker lengre tid på den langsomme etappen, så gjennomsnittsfarten er ikke gjennomsnittet av de to fartene."]] }],
    };
  } });

  mal({ id: "gf3", tema: "fart", tittel: "Timer og minutter", nivaa: 1, lag(r) {
    const s = r.heltall(120, 480, "km"), h = r.heltall(1, 4, "h"), mn = r.velg([15, 20, 30, 40, 45]);
    const t = h + mn / 60, v = s / t;
    return {
      tekst: `Et tog kjører ${s} på ${h} og ${mn} min.`,
      deler: [{ sp: "Finn gjennomsnittsfarten til toget.", symbol: "v̄", svar: v, enhet: "km/h", sif: 3,
        hint: "Gjør om tiden til timer. 30 min er 0,5 h.",
        losning: [`t = ${h.t} h + ${mn}/60 h = ${T(t, 3)} h`, `v̄ = ${s.t} km / ${T(t, 3)} h = ${ME(v, 3, "km/h")} (${T(v / 3.6, 3)} m/s)`],
        feil: [[s / (h + mn / 100), `${mn} min er ${T(mn / 60, 2)} h, ikke 0,${mn} h.`]] }],
    };
  } });

  mal({ id: "gf4", tema: "fart", tittel: "To biler møtes", nivaa: 2, lag(r) {
    const d = r.tall(20, 90, 2, "km"), v1 = r.tall(50, 99, 2, "km/h"), v2 = r.tall(40, 99, 2, "km/h");
    r.krev(Math.abs(v1 - v2) > 8);
    const t = d / (v1 + v2), s1 = v1 * t;
    return {
      tekst: `To biler kjører mot hverandre på en rett vei. Når de er ${d} fra hverandre, har bil A farten ${v1} og bil B farten ${v2}. Begge holder konstant fart.`,
      deler: [
        { sp: "Hvor lang tid går det før bilene møtes?", symbol: "t", svar: t * 3600, enhet: "s", sif: 2,
          hint: "Avstanden mellom bilene minker med v₁ + v₂ per time.",
          losning: [`Avstanden minker med ${v1.t} + ${v2.t} = ${v1 + v2} km/h.`, `t = ${d.t} km / ${v1 + v2} km/h = ${T(t, 3)} h = ${T(t * 60, 2)} min`],
          feil: [[(d / v1) * 3600, "Begge bilene kjører mot hverandre. Bruk summen av fartene."], [(d / Math.abs(v1 - v2)) * 3600, "Bilene kjører mot hverandre, så fartene skal legges sammen."]] },
        { sp: "Hvor langt har bil A kjørt når de møtes?", symbol: "s<sub>A</sub>", svar: s1 * 1000, enhet: "m", sif: 2,
          losning: [`s<sub>A</sub> = v<sub>A</sub>t = ${v1.t} km/h · ${T(t, 3)} h = ${ME(s1 * 1000, 2, "m")}`],
          feil: [[(d / 2) * 1000, "Bilene har ulik fart, så de møtes ikke midt mellom."]] },
      ],
    };
  } });

  // ---------- Bevegelsesgrafer ----------
  mal({ id: "gr1", tema: "bevegelsesgrafer", tittel: "Akselerasjon og strekning fra en v,t-graf", nivaa: 1, lag(r) {
    const t1 = r.heltall(2, 6), t2 = t1 + r.heltall(2, 6), t3 = t2 + r.heltall(2, 6), v1 = r.heltall(2, 10) * 2;
    const a = v1 / t1, s = 0.5 * v1 * t1 + v1 * (t2 - t1) + 0.5 * v1 * (t3 - t2), vs = s / t3;
    const ySteg = v1 > 12 ? 4 : 2, yMaks = Math.ceil((v1 + 1) / ySteg) * ySteg;
    return {
      tekst: `Grafen viser farten til en sparkesykkel som starter fra ro. ${TO_SIFFER}`,
      figur: FIG.graf({ punkter: [[0, 0], [t1, v1], [t2, v1], [t3, 0]], xMaks: t3 + 1, yMaks, ySteg, tekst: "v,t-graf med økende, konstant og minkende fart" }),
      deler: [
        { sp: `Finn akselerasjonen de første ${t1} sekundene.`, symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Akselerasjonen er stigningstallet i v,t-grafen.",
          losning: [`a = Δv/Δt = ${v1} m/s / ${t1} s = ${ME(a, 2, "m/s²")}`],
          feil: [[t1 / v1, "Stigningstallet er Δv/Δt."]] },
        { sp: "Hvor langt kjører sparkesykkelen til sammen?", symbol: "s", svar: s, enhet: "m", sif: 2,
          hint: "Strekningen er arealet under v,t-grafen.",
          losning: [`Arealet under grafen: ½ · ${t1} · ${v1} + ${t2 - t1} · ${v1} + ½ · ${t3 - t2} · ${v1}`, `s = ${T(0.5 * v1 * t1, 3)} m + ${v1 * (t2 - t1)} m + ${T(0.5 * v1 * (t3 - t2), 3)} m = ${ME(s, 2, "m")}`],
          feil: [[v1 * t3, "Farten er ikke den samme hele tiden. Finn arealet under grafen."], [v1 * (t2 - t1), "Husk strekningen mens farten øker og minker."]] },
        { sp: "Finn gjennomsnittsfarten for hele turen.", symbol: "v̄", svar: vs, enhet: "m/s", sif: 2,
          losning: [`v̄ = s/t = ${T(s, 3)} m / ${t3} s = ${ME(vs, 2, "m/s")}`],
          feil: [[v1 / 2, "Gjennomsnittsfarten er total strekning delt på total tid."]] },
      ],
    };
  } });

  mal({ id: "gr2", tema: "bevegelsesgrafer", tittel: "Fart fra en s,t-graf", nivaa: 2, lag(r) {
    const t1 = r.heltall(2, 5), t2 = t1 + r.heltall(2, 4), t3 = t2 + r.heltall(2, 5);
    const s1 = r.heltall(2, 8) * 5, s3 = s1 + r.heltall(2, 8) * 5;
    const va = s1 / t1, vb = (s3 - s1) / (t3 - t2), vs = s3 / t3;
    r.krev(Math.abs(va - vb) > 0.5);
    return {
      tekst: `Grafen viser posisjonen til en løper. ${TO_SIFFER}`,
      figur: FIG.graf({ punkter: [[0, 0], [t1, s1], [t2, s1], [t3, s3]], xMaks: t3 + 1, yMaks: Math.ceil((s3 + 5) / 10) * 10, ySteg: 10, yEtikett: "s / m", tekst: "s,t-graf i tre deler" }),
      deler: [
        { sp: `Finn farten de første ${t1} sekundene.`, symbol: "v₁", svar: va, enhet: "m/s", sif: 2,
          hint: "Farten er stigningstallet i s,t-grafen.",
          losning: [`v₁ = Δs/Δt = ${s1} m / ${t1} s = ${ME(va, 2, "m/s")}`],
          feil: [[t1 / s1, "Stigningstallet er Δs/Δt."]] },
        { sp: `Hva gjør løperen fra t = ${t1} s til t = ${t2} s?`, valg: ["Står i ro", "Løper med konstant fart", "Løper med økende fart", "Løper tilbake"],
          forklaring: "Grafen er vannrett, så posisjonen endrer seg ikke. Farten er null." },
        { sp: "Finn farten i den siste delen.", symbol: "v₃", svar: vb, enhet: "m/s", sif: 2,
          losning: [`v₃ = (${s3} m − ${s1} m) / (${t3} s − ${t2} s) = ${ME(vb, 2, "m/s")}`],
          feil: [[s3 / t3, "Det er gjennomsnittsfarten for hele turen. Bruk bare den siste delen av grafen."], [s3 / (t3 - t2), "Bruk endringen i posisjon, Δs, i den siste delen."]] },
        { sp: "Finn gjennomsnittsfarten for hele turen.", symbol: "v̄", svar: vs, enhet: "m/s", sif: 2,
          losning: [`v̄ = ${s3} m / ${t3} s = ${ME(vs, 2, "m/s")}`],
          feil: [[(va + vb) / 2, "Gjennomsnittsfarten er total strekning delt på total tid."], [(va + 0 + vb) / 3, "Gjennomsnittsfarten er total strekning delt på total tid."]] },
      ],
    };
  } });

  mal({ id: "gr3", tema: "bevegelsesgrafer", tittel: "Bremsing i en v,t-graf", nivaa: 2, lag(r) {
    const tr = r.velg([0.5, 1, 1.5]), v0 = r.heltall(5, 12) * 2, tb = r.heltall(2, 6) + tr;
    const a = v0 / (tb - tr), sr = v0 * tr, sb = 0.5 * v0 * (tb - tr);
    return {
      tekst: `En bil kjører med konstant fart. Sjåføren ser en hindring ved t = 0, og grafen viser farten til bilen står stille. ${TO_SIFFER}`,
      figur: FIG.graf({ punkter: [[0, v0], [tr, v0], [tb, 0]], xMaks: Math.ceil(tb) + 1, yMaks: v0 + 4, ySteg: v0 + 4 > 24 ? 4 : 2, xSteg: 0.5, tekst: "v,t-graf for en bil som bremser" }),
      deler: [
        { sp: "Hvor lang er reaksjonstiden?", valg: [...new Set([tr, tb, tb - tr, tr + 0.5, tr + 1, tb + 0.5])].slice(0, 4).map((x) => `${String(x).replace(".", ",")} s`),
          forklaring: "I reaksjonstiden har bilen konstant fart. Det er den vannrette delen av grafen." },
        { sp: "Finn tallverdien til akselerasjonen mens bilen bremser.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          losning: [`a = Δv/Δt = ${v0} m/s / ${T(tb - tr, 2)} s = ${ME(a, 2, "m/s²")}`],
          feil: [[v0 / tb, "Bremsingen starter etter reaksjonstiden."]] },
        { sp: "Finn stopplengden, altså hvor langt bilen kjører fra t = 0 til den står stille.", symbol: "s", svar: sr + sb, enhet: "m", sif: 2,
          hint: "Strekningen er arealet under grafen: et rektangel og en trekant.",
          losning: [`Reaksjonslengde: ${v0} m/s · ${T(tr, 2)} s = ${T(sr, 3)} m. Bremselengde: ½ · ${v0} m/s · ${T(tb - tr, 2)} s = ${T(sb, 3)} m`, `s = ${ME(sr + sb, 2, "m")}`],
          feil: [[sb, "Husk reaksjonslengden."], [v0 * tb, "Farten er ikke konstant mens bilen bremser. Finn arealet under grafen."]] },
      ],
    };
  } });

  mal({ id: "bev6", tema: "bevegelseslikningene", tittel: "Fart og strekning med startfart", nivaa: 1, lag(r) {
    const v0 = r.tall(5.0, 20, 2, "m/s"), a = r.tall(0.50, 3.0, 2, "m/s²"), t = r.tall(3.0, 12, 2, "s");
    const v = v0 + a * t, s = v0 * t + 0.5 * a * t * t;
    return {
      tekst: `En bil har farten ${v0} og akselererer med ${a} i ${t}.`,
      deler: [
        { sp: "Finn farten etterpå.", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`v = v₀ + at = ${v0} + ${a} · ${t} = ${ME(v, 2, "m/s")}`],
          feil: [[a * t, "Husk startfarten: v = v₀ + at."]] },
        { sp: "Hvor langt kjører bilen mens den akselererer?", symbol: "s", svar: s, enhet: "m", sif: 2,
          losning: [`s = v₀t + ½at² = ${v0.t} · ${t.t} + ½ · ${a.t} · ${t.t}² = ${ME(s, 2, "m")}`],
          feil: [[v0 * t + a * t * t, "Husk ½ i ½at²."], [0.5 * a * t * t, "Husk startfarten: s = v₀t + ½at²."], [v * t, "Farten øker underveis. Bruk s = v₀t + ½at²."]] },
      ],
    };
  } });

  mal({ id: "bev7", tema: "bevegelseslikningene", tittel: "Akselerasjon fra fart og strekning", nivaa: 2, lag(r) {
    const vk0 = r.tall(60, 99, 2, "km/h"), vk = r.tall(20, 50, 2, "km/h"), s = r.tall(20, 90, 2, "m");
    const v0 = vk0 / 3.6, v = vk / 3.6, a = (v0 * v0 - v * v) / (2 * s);
    return {
      tekst: `En bil bremser jevnt fra ${vk0} til ${vk} på en strekning på ${s}.`,
      deler: [{ sp: "Finn tallverdien til akselerasjonen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
        hint: "Tiden er ikke oppgitt. Bruk v² − v₀² = 2as.",
        losning: [`v₀ = ${T(v0, 3)} m/s og v = ${T(v, 3)} m/s`, `v² − v₀² = 2as gir a = (v₀² − v²)/(2s) = (${T(v0, 3)}² − ${T(v, 3)}²) / (2 · ${s.t}) = ${ME(a, 2, "m/s²")}`],
        feil: [[((v0 - v) ** 2) / (2 * s), "Bruk v² − v₀², ikke (v − v₀)²."], [(vk0 * vk0 - vk * vk) / (2 * s), "Regn om farten fra km/h til m/s."], [(v0 * v0 - v * v) / s, "Husk 2-tallet: v² − v₀² = 2as."]] }],
    };
  } });

  mal({ id: "bev8", tema: "bevegelseslikningene", tittel: "Kast opp fra en høyde", nivaa: 3, lag(r, K) {
    const v0 = r.tall(5.0, 15, 2, "m/s"), h = r.tall(5.0, 30, 2, "m");
    const t = (v0 + Math.sqrt(v0 * v0 + 2 * K.g * h)) / K.g, v = Math.sqrt(v0 * v0 + 2 * K.g * h);
    return {
      tekst: `En ball kastes rett opp med farten ${v0} fra en balkong ${h} over bakken. Ballen faller ned forbi balkongen og treffer bakken. Se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor lang tid går det fra ballen kastes til den treffer bakken?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "Velg positiv retning opp og origo i utkastpunktet. Da er posisjonen −h når ballen treffer bakken.",
          losning: [`−h = v₀t − ½gt² gir ½gt² − v₀t − h = 0`, `t = (v₀ + √(v₀² + 2gh))/g = (${v0.t} + √(${v0.t}² + 2 · 9,81 · ${h.t}))/9,81 s = ${ME(t, 2, "s")} (den negative løsningen forkastes)`],
          feil: [[(2 * v0) / K.g, "Det er tiden tilbake til balkongen. Ballen skal enda lenger ned."], [Math.sqrt((2 * h) / K.g), "Husk startfarten oppover."]] },
        { sp: "Hvor stor fart har ballen når den treffer bakken?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`v² − v₀² = 2gh gir v = √(v₀² + 2gh) = ${ME(v, 2, "m/s")}`],
          feil: [[Math.sqrt(2 * K.g * h), "Husk startfarten. Når ballen passerer balkongen på vei ned, har den farten v₀."], [v0 + Math.sqrt(2 * K.g * h), "Det er kvadratene av fartene som henger sammen: v² = v₀² + 2gh."]] },
      ],
    };
  } });

  mal({ id: "bev9", tema: "bevegelseslikningene", tittel: "Innhenting", nivaa: 3, lag(r) {
    const vA = r.tall(10, 30, 2, "m/s"), a = r.tall(1.0, 4.0, 2, "m/s²");
    const t = (2 * vA) / a, s = vA * t;
    return {
      tekst: `Bil A kjører med konstant fart ${vA} forbi bil B, som står i ro. I samme øyeblikk starter B med konstant akselerasjon ${a} i samme retning.`,
      deler: [
        { sp: "Hvor lang tid tar det før B tar igjen A?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "Sett opp posisjonen til hver bil som funksjon av tiden, og finn når de er like.",
          losning: [`s<sub>A</sub> = v<sub>A</sub>t og s<sub>B</sub> = ½at²`, `v<sub>A</sub>t = ½at² gir t = 2v<sub>A</sub>/a = 2 · ${vA.t} / ${a.t} = ${ME(t, 2, "s")}`],
          feil: [[vA / a, "Da har B like stor fart som A, men har ikke tatt igjen A ennå."]] },
        { sp: "Hvor langt har bilene kjørt da?", symbol: "s", svar: s, enhet: "m", sif: 2,
          losning: [`s = v<sub>A</sub>t = ${vA.t} m/s · ${T(t, 3)} s = ${ME(s, 2, "m")}`],
          feil: [[0.5 * vA * t, "Bil A har konstant fart: s = v<sub>A</sub>t."]] },
        { sp: "Hvor stor fart har B når den tar igjen A?", valg: ["Dobbelt så stor som A", "Like stor som A", "Halvparten så stor som A", "Det avhenger av akselerasjonen"],
          forklaring: "Bilene har kjørt like langt på like lang tid, så gjennomsnittsfarten er lik. For B, som starter fra ro med konstant akselerasjon, er gjennomsnittsfarten halvparten av sluttfarten. Da er sluttfarten 2v<sub>A</sub>." },
      ],
    };
  } });

  // ---------- Bevegelseslikningene ----------
  mal({ id: "bev1", tema: "bevegelseslikningene", tittel: "Akselerasjon fra ro", nivaa: 1, lag(r) {
    const vk = r.tall(30, 99, 2, "km/h"), t = r.tall(4.0, 12, 2, "s");
    const v = vk / 3.6, a = v / t, s = (v / 2) * t;
    return {
      tekst: `En bil starter fra ro og har farten ${vk} etter ${t}. Regn med at akselerasjonen er konstant.`,
      deler: [
        { sp: "Finn akselerasjonen til bilen.", symbol: "a", svar: a, enhet: "m/s²", sif: 2,
          hint: "Regn om farten til m/s først. Akselerasjonen er fartsendringen per tid.",
          losning: [`v = ${vk.t}/3,6 m/s = ${T(v, 3)} m/s`, `a = Δv/Δt = ${T(v, 3)} m/s / ${t} = ${ME(a, 2, "m/s²")}`],
          feil: [[vk / t, "Husk å regne om farten fra km/h til m/s (del på 3,6)."]] },
        { sp: "Hvor langt kjører bilen på denne tiden?", symbol: "s", svar: s, enhet: "m", sif: 2,
          hint: "Med konstant akselerasjon er gjennomsnittsfarten (v₀ + v)/2.",
          losning: [`s = (v₀ + v)/2 · t = (0 + ${T(v, 3)} m/s)/2 · ${t} = ${ME(s, 2, "m")}`],
          feil: [[v * t, "Bilen har ikke farten v hele tiden. Bruk gjennomsnittsfarten (v₀ + v)/2."], [(vk / 2) * t, "Husk å regne om farten fra km/h til m/s."]] },
      ],
    };
  } });

  mal({ id: "bev2", tema: "bevegelseslikningene", tittel: "Bremsing til stopp", nivaa: 1, lag(r) {
    const vk = r.tall(40, 99, 2, "km/h"), a = r.tall(4.0, 8.0, 2, "m/s²");
    const v = vk / 3.6, t = v / a, s = (v * v) / (2 * a);
    return {
      tekst: `En bil kjører med farten ${vk} og bremser med konstant akselerasjon til den står stille. Akselerasjonen har tallverdien ${a}.`,
      deler: [
        { sp: "Hvor lang tid tar bremsingen?", symbol: "t", svar: t, enhet: "s", sif: 2,
          losning: [`v₀ = ${vk.t}/3,6 m/s = ${T(v, 3)} m/s`, `v = v₀ + at med v = 0 gir t = v₀/a = ${T(v, 3)} m/s / ${a} = ${ME(t, 2, "s")}`],
          feil: [[vk / a, "Husk å regne om farten fra km/h til m/s (del på 3,6)."]] },
        { sp: "Finn bremselengden.", symbol: "s", svar: s, enhet: "m", sif: 2,
          hint: "Bruk v² − v₀² = 2as med v = 0.",
          losning: [`v² − v₀² = 2as med v = 0 og akselerasjonen −a gir s = v₀²/(2a)`, `s = (${T(v, 3)} m/s)² / (2 · ${a}) = ${ME(s, 2, "m")}`],
          feil: [[(v * v) / a, "Husk 2-tallet: v² − v₀² = 2as."], [(vk * vk) / (2 * a), "Husk å regne om farten fra km/h til m/s."]] },
      ],
    };
  } });

  mal({ id: "bev3", tema: "bevegelseslikningene", tittel: "Reaksjonslengde og stopplengde", nivaa: 2, lag(r) {
    const vk = r.tall(50, 99, 2, "km/h"), tr = r.tall(0.50, 1.5, 2, "s"), a = r.tall(5.0, 8.0, 2, "m/s²");
    const v = vk / 3.6, sr = v * tr, sb = (v * v) / (2 * a), s = sr + sb;
    return {
      tekst: `En sjåfør kjører med farten ${vk} og ser plutselig en hindring i veien. Reaksjonstiden er ${tr}. Deretter bremser bilen med konstant akselerasjon med tallverdien ${a}.`,
      deler: [
        { sp: "Finn reaksjonslengden.", symbol: "s<sub>r</sub>", svar: sr, enhet: "m", sif: 2,
          hint: "I reaksjonstiden kjører bilen med konstant fart.",
          losning: [`v = ${vk.t}/3,6 m/s = ${T(v, 3)} m/s`, `s<sub>r</sub> = v · t = ${T(v, 3)} m/s · ${tr} = ${ME(sr, 2, "m")}`],
          feil: [[vk * tr, "Husk å regne om farten fra km/h til m/s."]] },
        { sp: "Finn stopplengden, altså hvor langt bilen kjører fra sjåføren ser hindringen til bilen står stille.", symbol: "s", svar: s, enhet: "m", sif: 2,
          losning: [`Bremselengden: s<sub>b</sub> = v²/(2a) = (${T(v, 3)} m/s)² / (2 · ${a}) = ${T(sb, 3)} m`, `Stopplengden: s = s<sub>r</sub> + s<sub>b</sub> = ${T(sr, 3)} m + ${T(sb, 3)} m = ${ME(s, 2, "m")}`],
          feil: [[sb, "Det er bremselengden. Husk å legge til reaksjonslengden."], [sr + (v * v) / a, "Husk 2-tallet i bremselengden: s = v₀²/(2a)."]] },
      ],
    };
  } });

  mal({ id: "bev4", tema: "bevegelseslikningene", tittel: "Fritt fall", nivaa: 1, lag(r, K) {
    const h = r.tall(5.0, 80, 2, "m");
    const t = Math.sqrt((2 * h) / K.g), v = K.g * t;
    return {
      tekst: `En stein slippes fra ro ${h} over bakken. Se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor lang tid tar fallet?", symbol: "t", svar: t, enhet: "s", sif: 2,
          hint: "s = v₀t + ½at² med v₀ = 0 og a = g.",
          losning: [`h = ½gt² gir t = √(2h/g)`, `t = √(2 · ${h} / 9,81 m/s²) = ${ME(t, 2, "s")}`],
          feil: [[Math.sqrt(h / K.g), "Husk ½ i s = ½gt²."], [h / K.g, "Husk at strekningen avhenger av t²."]] },
        { sp: "Hvor stor fart har steinen når den treffer bakken?", symbol: "v", svar: v, enhet: "m/s", sif: 2,
          losning: [`v = gt = 9,81 m/s² · ${T(t, 3)} s = ${ME(v, 2, "m/s")}`, `(Eller v = √(2gh).)`],
          feil: [[Math.sqrt(K.g * h), "Husk 2-tallet: v² = 2gh."], [2 * K.g * h, "Husk kvadratroten: v = √(2gh)."]] },
        { sp: "En stein med dobbelt så stor masse slippes fra samme høyde. Hvordan blir falltiden?",
          valg: ["Den blir den samme", "Den blir halvparten så lang", "Den blir dobbelt så lang", "Den blir √2 ganger så lang"],
          forklaring: "Uten luftmotstand faller alle gjenstander med samme akselerasjon g, uansett masse." },
      ],
    };
  } });

  mal({ id: "bev5", tema: "bevegelseslikningene", tittel: "Loddrett kast", nivaa: 2, lag(r, K) {
    const v0 = r.tall(5.0, 25, 2, "m/s");
    const h = (v0 * v0) / (2 * K.g), t = (2 * v0) / K.g;
    return {
      tekst: `En ball kastes rett opp med farten ${v0}. Se bort fra luftmotstand.`,
      deler: [
        { sp: "Hvor høyt over utkastpunktet kommer ballen?", symbol: "h", svar: h, enhet: "m", sif: 2,
          hint: "På toppen er farten null. Bruk v² − v₀² = 2as.",
          losning: [`På toppen er v = 0. Med positiv retning opp er a = −g.`, `0 − v₀² = −2gh gir h = v₀²/(2g) = (${v0})² / (2 · 9,81 m/s²) = ${ME(h, 2, "m")}`],
          feil: [[(v0 * v0) / K.g, "Husk 2-tallet: v² − v₀² = 2as."]] },
        { sp: "Hvor lang tid går det fra ballen kastes til den er tilbake i utkastpunktet?", symbol: "t", svar: t, enhet: "s", sif: 2,
          losning: [`Tiden opp til toppen: v = v₀ − gt = 0 gir t<sub>opp</sub> = v₀/g = ${T(v0 / K.g, 3)} s`, `Uten luftmotstand tar turen ned like lang tid: t = 2v₀/g = ${ME(t, 2, "s")}`],
          feil: [[v0 / K.g, "Det er tiden opp til toppen. Hele turen tar dobbelt så lang tid."]] },
      ],
    };
  } });
})();
