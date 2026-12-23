// Siste dråpe: opplæringen på det første brettet. Eleven må gjøre hver ting for å gå videre: se målet, gi gass, finne fartsgrensene, åpne regnepanelet og
// kjøre et tall. Vises første gang «Rett ned» åpnes, og kan tas på nytt fra «Slik virker det».
(function () {
  "use strict";
  // knapp: går videre når den trykkes. valg: et spørsmål der det første svaret er riktig. Uten dem går steget videre når eleven har gjort det (se draape.js).
  const STEG = {
    maal: { tittel: "Målet", tekst: "Land trygt. På hvert brett kan du ta <b class=\"gul\">3 stjerner ★</b> og <b class=\"is\">3 krystaller ◆</b>. Stjernene åpner nye verdener. Krystallene kjøper utstyr du trenger senere. Du kan ta dem i hver sin runde, og har du alt, får brettet en sølvring. Regner du riktig med nye tall, blir den til gull.", knapp: "Jeg er klar" },
    gass: { tittel: "Gi gass", tekst: "Hold <kbd>↑</kbd> i et halvt sekund for å starte motoren. Med <kbd>←</kbd> og <kbd>→</kbd> roterer du skipet.", mobil: "Trykk på skjermen for å starte. Hold så <b>Gass</b> i et halvt sekund. Med pilene roterer du skipet." },
    fart: { tittel: "Fartsgrensene", tekst: "Tida står stille. Se på boksen med farten øverst. Tallet er rødt når du er for rask til å lande. Hvor stor kan farten nedover høyst være når du lander?", valg: ["3 m/s", "10 m/s", "20 m/s"], feil: "Se etter «høyst» i boksen øverst." },
    regn: { tittel: "Du kan regne", tekst: "Du er tilbake i starten, og tida står stille. Du trenger ikke å gjette når motoren skal starte. Trykk på <b>Regn ut</b> til høyre, eller <kbd>F</kbd>." },
    tall: { tittel: "Kjør et tall", tekst: "Her er alt du vet om skipet. Regn ut høyden, skriv den inn og trykk «Kjør programmet». Er du usikker, kan du åpne hintet eller prøve med et tall først." },
  };
  const REKKE = Object.keys(STEG), FLAGG = "fl-draape-laer";
  // o: { sett(modus), omstart() }
  function lag(o) {
    const { $, hent, lagre } = Sim, e = $("rs-laer"); let steg = "";
    function vis(s) {
      steg = s; const q = STEG[s]; e.hidden = !q; e.dataset.steg = s; $("rs").dataset.laer = s; if (!q) { e.innerHTML = ""; return; }
      e.innerHTML = `<p class="rs-dempet">${REKKE.indexOf(s) + 1} av ${REKKE.length}</p><h2>${q.tittel}</h2><p>${(matchMedia("(pointer: coarse)").matches && q.mobil) || q.tekst}</p><div class="rs-rad">${q.knapp ? `<button type="button" class="rs-knapp" data-svar="0">${q.knapp}</button>` : ""}${(q.valg || []).map((v, i) => `<button type="button" class="rs-knapp lys" data-svar="${i}">${v}</button>`).join("")}<button type="button" class="rs-lenke" data-hopp="1">Jeg kan dette fra før</button></div><p class="rs-leses" role="status"></p>`;
      if (q.knapp) e.querySelector("button").focus({ preventScroll: true });
    }
    const ferdig = () => { lagre(FLAGG, 1); vis(""); };
    e.addEventListener("click", (h) => {
      const b = h.target.closest("button"); if (!b) return; const s = steg;
      if (b.dataset.hopp) { ferdig(); o.omstart(); }
      else if (b.dataset.svar !== "0") e.querySelector(".rs-leses").textContent = STEG[s].feil;
      else { vis(s === "maal" ? "gass" : "regn"); o.omstart(); }
    });
    return {
      get steg() { return steg; }, trengs: () => !hent(FLAGG, 0), avbryt: () => vis(""), ferdig, glem: () => lagre(FLAGG, 0),
      begynn() { vis("maal"); o.sett("laer"); },
      gass(s) { if (steg === "gass" && s.brukt >= 0.5) { vis("fart"); o.sett("laer"); } },
      panel(apent) { if (steg === "regn" && apent) vis("tall"); else if (steg === "tall" && !apent) vis("regn"); },
    };
  }
  window.DRAAPE_LAER = { lag, STEG };
})();
