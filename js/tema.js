// Lys/mørk modus. Lastes i <head> slik at riktig tema er satt før siden tegnes.
(function () {
  const NOKKEL = "lektorbo-tema";
  const rot = document.documentElement;
  const systemMorkt = matchMedia("(prefers-color-scheme: dark)");

  function lagret() {
    try { return localStorage.getItem(NOKKEL); } catch (e) { return null; }
  }
  function lagre(tema) {
    try { localStorage.setItem(NOKKEL, tema); } catch (e) { /* valget gjelder da bare denne siden */ }
  }
  const gjeldende = () => rot.dataset.tema || (systemMorkt.matches ? "mork" : "lys");

  const start = lagret();
  if (start === "lys" || start === "mork") rot.dataset.tema = start;

  function oppdaterKnapp() {
    const knapp = document.getElementById("tema-knapp");
    if (!knapp) return;
    const tekst = gjeldende() === "mork" ? "Bytt til lys modus" : "Bytt til mørk modus";
    knapp.setAttribute("aria-label", tekst);
    knapp.title = tekst;
  }

  document.addEventListener("DOMContentLoaded", () => {
    // Årstallet i bunnteksten følger kalenderen. Det som står i HTML-en, gjelder bare uten JavaScript.
    const c = [...document.querySelectorAll("footer span")].find((e) => /^© \d{4}/.test(e.textContent)), aar = new Date().getFullYear();
    if (c && aar > 2026) c.firstChild.data = c.firstChild.data.replace(/\d{4}/, aar);
    oppdaterKnapp();
    document.getElementById("tema-knapp").addEventListener("click", () => {
      const nytt = gjeldende() === "mork" ? "lys" : "mork";
      rot.dataset.tema = nytt;
      lagre(nytt);
      oppdaterKnapp();
      window.dispatchEvent(new Event("temaendring"));
    });
  });
  systemMorkt.addEventListener("change", oppdaterKnapp);
})();

// Fagvalg: Alle, Fysikk 1 eller Fysikk 2. Valget står i nedfallsmenyen øverst på sidene det gjelder for, lagres i nettleseren og følger
// med fra side til side. Oversiktssidene (simuleringer, undervisningsopplegg og programmering, se js/filter.js)
// og kompetansemålsiden viser da bare det faget.
// Lenker med ?fag=f1, ?fag=f2 eller ?fag=alle setter valget. Uten JavaScript vises alt som før.
(function () {
  const NOKKEL = "fysikklab-fag";
  const GYLDIG = ["", "f1", "f2"];
  const hentLagret = () => { try { const v = localStorage.getItem(NOKKEL) || ""; return GYLDIG.includes(v) ? v : ""; } catch (e) { return ""; } };
  let fag = hentLagret();
  const fraAdresse = new URLSearchParams(location.search).get("fag");
  if (fraAdresse === "alle") fag = "";
  else if (GYLDIG.includes(fraAdresse) && fraAdresse) fag = fraAdresse;

  window.Fag = {
    hent: () => fag,
    navn: (f) => ({ f1: "Fysikk 1", f2: "Fysikk 2" })[f] || "Alle fag",
    sett(ny) {
      if (!GYLDIG.includes(ny) || ny === fag) return;
      fag = ny;
      try { ny ? localStorage.setItem(NOKKEL, ny) : localStorage.removeItem(NOKKEL); } catch (e) { /* gjelder bare denne siden */ }
      oppdaterSide();
      window.dispatchEvent(new Event("fagendring"));
    },
  };
  if (fraAdresse) { try { fag ? localStorage.setItem(NOKKEL, fag) : localStorage.removeItem(NOKKEL); } catch (e) { /* ingen lagring */ } }

  function oppdaterSide() {
    const valg = document.getElementById("fag-valg");
    if (valg) valg.value = fag;
    // Deler av en side som bare gjelder ett fag (for eksempel på kompetansemålsiden)
    for (const d of document.querySelectorAll("[data-fagdel]")) d.hidden = !!fag && d.dataset.fagdel !== fag;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const knapp = document.getElementById("tema-knapp");
    // Bare på sidene der valget endrer det som vises. Ellers bytter man fag i menyen.
    if (knapp && document.querySelector('script[src*="js/filter.js"], script[src*="js/arsplan.js"], script[src*="spill/oppdrag.js"], [data-fagdel]')) {
      const valg = document.createElement("select");
      valg.id = "fag-valg";
      valg.className = "fag-valg";
      valg.setAttribute("aria-label", "Vis innhold for faget");
      valg.title = "Vis innhold for faget";
      valg.innerHTML = '<option value="">Alle fag</option><option value="f1">Fysikk 1</option><option value="f2">Fysikk 2</option>';
      knapp.before(valg);
      valg.addEventListener("change", () => window.Fag.sett(valg.value));
    }
    oppdaterSide();
  });
})();

// Tavlemodus: større tekst på hele nettstedet, for projektor og tavle. Knappen står i menyen øverst,
// og valget huskes fra side til side. Settes i <head>, så siden tegnes riktig med en gang.
// Simuleringene (js/felles.js) lytter på «tekstendring» og zoomer lerretene, så teksten i figurene også blir større.
(function () {
  const NOKKEL = "fysikklab-tavlemodus";
  const rot = document.documentElement;
  try { if (localStorage.getItem(NOKKEL) === "1") rot.classList.add("tavlemodus"); } catch (e) { /* standard */ }
  const IKON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18M4.5 4v11h15V4M12 15v3.5M8 21l4-2.5 4 2.5"/><path d="M8 11.5l2.5-3 2 2 3-3.5"/></svg>';
  document.addEventListener("DOMContentLoaded", () => {
    const temaKnapp = document.getElementById("tema-knapp");
    if (!temaKnapp) return;
    const knapp = document.createElement("button");
    knapp.type = "button";
    knapp.id = "tavle-knapp";
    knapp.className = "tema-knapp tavle-knapp";
    knapp.innerHTML = IKON;
    const oppdater = () => {
      const på = rot.classList.contains("tavlemodus");
      knapp.setAttribute("aria-pressed", String(på));
      const tekst = på ? "Slå av tavlemodus" : "Tavlemodus: større tekst for projektor og tavle";
      knapp.setAttribute("aria-label", tekst);
      knapp.title = tekst;
    };
    oppdater();
    knapp.addEventListener("click", () => {
      const på = !rot.classList.contains("tavlemodus");
      rot.classList.toggle("tavlemodus", på);
      try { localStorage.setItem(NOKKEL, på ? "1" : "0"); } catch (e) { /* gjelder bare denne siden */ }
      oppdater();
      window.dispatchEvent(new Event("tekstendring"));
    });
    temaKnapp.before(knapp);
  });
})();

// Søk og «Vis for klassen» i toppmenyen (js/verktoy.js). Lastes herfra, så alle sidene får dem.
(function () {
  const meg = document.currentScript;
  if (!meg) return;
  window.FL_ROT = new URL("../", meg.src).href;   // rota til nettstedet, også når siden ligger i en undermappe
  const s = document.createElement("script");
  s.src = window.FL_ROT + "js/verktoy.js";
  s.defer = true;
  document.head.append(s);
})();

// «Ny»- og «Oppdatert»-merker på kortene. bygg/nytt.py setter data-ny="ÅÅÅÅ-MM-DD|Ny" på kort som peker til en
// side i endringsloggen. Merket vises i NY_DAGER dager etter datoen (samme tall som DAGER_NY i nytt.py).
(function () {
  const NY_DAGER = 30;
  document.addEventListener("DOMContentLoaded", () => {
    const naa = Date.now();
    for (const li of document.querySelectorAll("li[data-ny]")) {
      const [dato, merke] = li.dataset.ny.split("|");
      const alder = (naa - Date.parse(dato + "T00:00:00")) / 864e5;
      if (!(alder >= 0 && alder < NY_DAGER)) continue;
      const tittel = li.querySelector(".sim-kort-tittel");
      if (!tittel || tittel.querySelector(".ny-merke")) continue;
      const s = document.createElement("span");
      s.className = "ny-merke" + (merke === "Ny" ? "" : " oppdatert");
      s.textContent = merke;
      tittel.append(" ", s);
    }
  });
})();

// Innhold som bare gjelder deler av året: data-maaneder="11,12" vises bare i november og desember.
// Elementet bør ha hidden i HTML-en, så det ikke blinker fram utenfor sesongen.
// Og: en lenke til #id inne i en sammenleggbar <details> (for eksempel laerer/#spill) åpner boksen.
(function () {
  const vis = () => {
    const m = new Date().getMonth() + 1;
    for (const el of document.querySelectorAll("[data-maaneder]"))
      el.hidden = !el.dataset.maaneder.split(",").map(Number).includes(m);
  };
  const apne = () => {
    if (!location.hash) return;
    let el; try { el = document.querySelector(decodeURIComponent(location.hash)); } catch (e) { return; }
    const d = el && el.closest("details");
    if (d && !d.open) { d.open = true; el.scrollIntoView(); }
  };
  document.addEventListener("DOMContentLoaded", () => { vis(); apne(); });
  window.addEventListener("hashchange", apne);
})();
