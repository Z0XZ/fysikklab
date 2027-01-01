// Lærersidene til «Det låste laboratoriet» og «Det stengte observatoriet» (laerer/det-laaste-laboratoriet og laerer/det-stengte-observatoriet). Læreren skriver gruppekoden og får fasiten med tallene til den gruppa.
// Siden sier hvilket spill det gjelder: <div id="lt-rom" data-spill="laboratoriet"> eller «observatoriet».
// Fasiten og hintene kommer fra de samme filene som spillet bruker (js/spill/laas-*.js og obs-*.js), så de kan ikke bli ulike. Filene hentes først når læreren er logget inn, eller på localhost.
// Innloggingen er den samme som for Siste dråpe (js/spill/draape-nokkel.js). Koden lages og leses i js/spill/laas-kode.js. Ingenting om gruppene sendes eller lagres.
"use strict";
// Rommene kaller LAAS.rom({…}) når de lastes. Her trenger vi bare det de sier om seg selv, ikke selve spillet.
const LAAS = (() => {
  const ROM = [], TOM = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
  return { ROM, rom: (d) => ROM.push(d), tre: () => null, naerbilde: () => null, api: { klem: (x, a, b) => Math.max(a, Math.min(b, x)), komma: (x, n) => x.toFixed(n).replace(".", ","), bilde: () => TOM, plass: (f) => `left:${f[0] * 100}%;top:${f[1] * 100}%;width:${f[2] * 100}%;height:${f[3] * 100}%` } };
})();
(() => {
  const $ = (id) => document.getElementById("lt-" + id), N = window.DRAAPE_NOKKEL, mappe = document.currentScript.src.replace(/[^/]*$/, "") + "spill/";
  const OBS_ROM = ["verkstedet", "kuppelen", "magnetkjelleren", "lysrommet", "klokketaarnet"], SPILL = {
    laboratoriet: { navn: "Det låste laboratoriet", side: "det-laaste-laboratoriet", filer: ["laas-tall", "laas-data", "laas-tavle-tall", "laas-tavle-data", "laas-moerke-tall", "laas-moerke-bilder", "laas-moerke-data", "laas-bly-tall", "laas-bly-bilder", "laas-bly-data", "laas-maskin-tall", "laas-maskin-bilder", "laas-maskin-data", "laas-kontoret", "laas-tavle", "laas-moerke", "laas-bly", "laas-maskin"] },
    observatoriet: { navn: "Det stengte observatoriet", side: "det-stengte-observatoriet", filer: ["obs-tall", "obs-hjelp", ...OBS_ROM.flatMap((r) => [`obs-${r}-data`, `obs-${r}`])] },
  }, spill = $("rom").dataset.spill, FILER = SPILL[spill].filer, annet = SPILL[spill === "observatoriet" ? "laboratoriet" : "observatoriet"];
  const si = (t) => { $("inn-svar").textContent = t; }, rom = (id) => LAAS.ROM.find((r) => r.id === id), aar = (k) => `${k.slice(0, 4)} og ${k.slice(4)}`;
  // dkode er satt, så Maskinen ikke leter etter tall i lagringen på denne PC-en
  const tilstand = (k) => ({ v: 1, fro: k.fro, omg: k.omg, f: {}, m: { dogn: k.dogn, dkode: [0, 0, 0], har: {}, skilt: [], deler: [], ring: [], rekke: [] }, hint: {}, naar: {}, feil: {}, notat: "" });
  const hintene = (r) => r.gaater.map((g) => `<h4>${g.navn}</h4><ol>${g.hint.map((h) => `<li>${h}</li>`).join("")}</ol>`).join("");

  let lastet = null; const slaattOpp = [];
  const hent = () => (lastet ||= FILER.reduce((p, f) => p.then(() => new Promise((ja, nei) => { const s = document.createElement("script"); s.src = `${mappe}${f}.js`; s.onload = ja; s.onerror = () => nei(new Error("Får ikke kontakt med serveren.")); document.head.append(s); })), Promise.resolve()).catch((e) => { lastet = null; throw e; }));
  async function visInne() {
    const inne = N.lokalt || !!N.nokkel; $("inn").hidden = inne; $("inne").hidden = true; if (!inne) return; $("ut").hidden = !N.nokkel;
    si("Henter fasiten …");
    try { if (!LAAS.ROM.length) await hent(); } catch (e) { si(`${N.feiltekst(e)} Last siden på nytt for å prøve igjen.`); return; }
    if (!N.lokalt && !N.nokkel) return;   // logget ut mens filene ble hentet
    $("rom").innerHTML = LAAS.ROM.map((r) => `<details><summary>${r.navn}</summary>${r.kode ? `<p>Årstallene som åpner rommet: <strong>${aar(r.kode)}</strong></p>` : "<p>Dette rommet er åpent fra start.</p>"}${hintene(r)}</details>`).join(""); si(N.lokalt ? "Du er på egen maskin, så siden er åpen uten innlogging." : ""); $("inne").hidden = false;
  }
  function slaaOpp(tekst) {
    const k = LAAS_KODE.les(tekst), r = k && rom(k.id); if (k && !r) { $("svar").innerHTML = ""; $("feil").innerHTML = `Koden hører til «${annet.navn}». Slå den opp på <a href="${annet.side}">lærersiden til det spillet</a>.`; return; } if (!r) { $("svar").innerHTML = ""; $("feil").textContent = tekst.trim() ? "Koden stemmer ikke. Sjekk at alle tegnene er med. Koden har aldri tallene 0 og 1 eller bokstavene I, L og O." : "Skriv inn koden til gruppa."; return; }
    const st = tilstand(k), kode = tekst.toUpperCase().replace(/[\s-]/g, "").replace(/(.{4})(?=.)/g, "$1-"); $("feil").textContent = "";
    $("svar").innerHTML = `<h3>${r.navn} <span class="dempet">${kode}</span></h3>${r.fasit(st, r.tall(st))}<details><summary>Hintene i dette rommet</summary>${hintene(r)}</details>`;
    const i = slaattOpp.findIndex((q) => q.kode === kode); if (i >= 0) slaattOpp.splice(i, 1); slaattOpp.unshift({ kode, navn: r.navn }); slaattOpp.length = Math.min(12, slaattOpp.length);
    $("sist").hidden = slaattOpp.length < 2; $("sist-liste").innerHTML = slaattOpp.map((q) => `<button type="button" class="knapp lys liten" data-kode="${q.kode}">${q.navn} ${q.kode}</button>`).join(" ");
  }
  $("skjema").addEventListener("submit", (e) => { e.preventDefault(); slaaOpp($("kode").value); $("kode").select(); });
  $("sist-liste").addEventListener("click", (e) => { const b = e.target.closest("[data-kode]"); if (b) { $("kode").value = b.dataset.kode; slaaOpp(b.dataset.kode); $("kode").focus(); } });
  $("inn").addEventListener("submit", async (e) => { e.preventDefault(); si("Sjekker nøkkelen …"); try { if (await N.inn($("nokkel").value, $("husk").checked)) { $("nokkel").value = ""; await visInne(); } else si("Nøkkelen er ikke riktig."); } catch (f) { si(N.feiltekst(f)); } });
  $("ut").addEventListener("click", () => { N.ut(); $("svar").innerHTML = $("rom").innerHTML = $("sist-liste").innerHTML = ""; $("sist").hidden = true; $("kode").value = $("feil").textContent = ""; slaattOpp.length = 0; visInne(); if (!N.lokalt) si("Du er logget ut."); });
  // En nøkkel som er husket, sjekkes før noe vises
  (async () => {
    if (N.lokalt || !N.nokkel) { visInne(); return; } si("Sjekker nøkkelen …"); $("inn").hidden = true;
    try { if ((await N.rpc("fl_draape_inn", { p_nokkel: N.nokkel })) === true) { visInne(); return; } N.ut(); await visInne(); si("Lærernøkkelen virker ikke lenger. Logg inn med den nye."); } catch (e) { $("inn").hidden = false; si(N.feiltekst(e)); }
  })();
})();
