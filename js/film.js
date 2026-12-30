// Filmene på simuleringssidene: knappene for språk og kapitler. Filmdelen skrives av bygg/blender/film_side.py.
(function () {
  "use strict";
  for (const ramme of document.querySelectorAll("figure.film")) {
    const film = ramme.querySelector("video"), kilde = film.querySelector("source"), spraak = ramme.querySelectorAll("[data-film]");
    const spill = () => { const p = film.play(); if (p) p.catch(() => {}); };
    // Kapitlene: hver knapp hopper til sin del og spiller derfra
    ramme.querySelectorAll("[data-tid]").forEach((k) => k.addEventListener("click", () => {
      const hopp = () => { film.currentTime = Number(k.dataset.tid); };
      if (film.readyState > 0) hopp(); else film.addEventListener("loadedmetadata", hopp, { once: true });
      spill();
    }));
    // Språket: bytter fil og fortsetter på samme sted
    spraak.forEach((k) => k.addEventListener("click", () => {
      if (k.getAttribute("aria-pressed") === "true") return;
      const v = k.dataset.film, tid = film.currentTime, spilte = !film.paused, startet = film.readyState > 0;
      spraak.forEach((x) => { const pa = x === k; x.setAttribute("aria-pressed", pa); x.classList.toggle("lys", !pa); });
      ramme.parentElement.querySelectorAll("[data-film-tekst]").forEach((x) => { x.hidden = x.dataset.filmTekst !== v; });
      kilde.src = kilde.dataset[v]; film.poster = kilde.dataset[v].replace(".mp4", ".webp"); film.load();
      if (!startet) return;
      film.addEventListener("loadedmetadata", () => { film.currentTime = tid; }, { once: true });
      if (spilte) spill(); else film.preload = "metadata";
    }));
  }
})();
