// Siste dråpe: hvem som får åpne brett. Brukes av spillet (draape.js) og av lærersiden (js/draape-klasse.js). SQL: bygg/supabase/draape-nokkel.sql.
//
//   ?kode=K7M2P4     en kode læreren har laget. Serveren svarer med hva den åpner, og når den går ut.
//   ?aapne=alt       virker på localhost, og på nettsiden for den som er logget inn med lærernøkkelen. Da hentes også fasiten fra serveren.
//
// Nøkkelen ligger i nettleseren til læreren (fl-draape-nokkel) og sjekkes på serveren hver gang. Fasiten lagres aldri i nettleseren.
// Spillet kjører hos eleven, så den som kan programmere, kan åpne brett likevel. Fasiten er det bare serveren som kan gi ut.
(function () {
  "use strict";
  const LAGER = "fl-draape-nokkel", KODE = /^[A-HJ-KM-NP-Z2-9]{6}$/, lokalt = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const les = (l) => { try { return l.getItem(LAGER) || ""; } catch { return ""; } }, fjern = () => { for (const l of [localStorage, sessionStorage]) try { l.removeItem(LAGER); } catch { /* lagring er slått av */ } };
  const rpc = (n, d) => (typeof JK_API !== "undefined" ? JK_API.rpc(n, d) : Promise.reject(new Error("Får ikke kontakt med serveren.")));
  const feiltekst = (e) => (/schema cache/.test(e.message) ? "Dette er ikke satt opp på serveren ennå." : /Får ikke kontakt|\(feil 5/.test(e.message) ? "Får ikke kontakt med serveren. Sjekk nettet, og prøv igjen." : e.message);
  const N = {
    lokalt, rpc, feiltekst,
    get nokkel() { return les(localStorage) || les(sessionStorage); },
    // Gir true når nøkkelen er riktig. husk: også etter at nettleseren er lukket
    async inn(nokkel, husk) { const n = nokkel.toUpperCase().replace(/[^A-Z0-9]/g, ""); if (!n || !(await rpc("fl_draape_inn", { p_nokkel: n }))) return false; fjern(); (husk ? localStorage : sessionStorage).setItem(LAGER, n); return true; },
    ut: fjern,
    dato: (t) => new Date(new Date(t) - 1000).toLocaleDateString("nb-NO", { day: "numeric", month: "long" }),   // koden går ut ved midnatt, så dette er den siste dagen
  };

  // Hva som er åpent: { aapne, til, laerer, melding }. Et svar med en gang når serveren ikke trengs, ellers et løfte.
  function tilgang() {
    const p = new URLSearchParams(location.search), aapne = p.get("aapne") || "", kode = (p.get("kode") || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (kode) {
      if (!KODE.test(kode)) return { aapne: "", melding: "Koden i lenken er ikke riktig. Be læreren om å få den på nytt." };
      return rpc("fl_draape_kode", { p_kode: kode }).then((r) => (r ? { aapne: r.aapne, til: r.til } : { aapne: "", melding: "Koden virker ikke lenger. Be læreren om en ny lenke." }));
    }
    if (!aapne || lokalt) return { aapne };
    const nei = { aapne: "", melding: "Denne lenken åpner ikke brett lenger. Be læreren om en lenke med kode." }; if (!N.nokkel) return nei;
    return rpc("fl_draape_inn", { p_nokkel: N.nokkel }).then((ok) => { if (ok) return { aapne, laerer: true }; fjern(); return { aapne: "", melding: "Lærernøkkelen virker ikke lenger. Logg inn på nytt på lærersiden." }; });
  }

  // Starter spillet når det er klart hva som er åpent. Uten kontakt med serveren kan eleven prøve igjen eller spille uten.
  N.start = function (spill) {
    const t = tilgang(); if (!(t instanceof Promise)) { spill(t); return; }
    const e = document.createElement("div"); e.className = "rs-venter"; e.setAttribute("role", "status"); e.textContent = "Åpner brettene …"; document.getElementById("rs").append(e);
    t.then((q) => { e.remove(); spill(q); if (q.laerer && q.aapne.toLowerCase().split(",").includes("alt")) N.fasit(); }, (f) => {
      e.innerHTML = `<p></p><div class="rs-rad"><button type="button" class="rs-knapp">Prøv igjen</button><button type="button" class="rs-knapp lys">Spill uten</button></div>`; e.firstChild.textContent = feiltekst(f);
      const [igjen, uten] = e.querySelectorAll("button"); igjen.onclick = () => { e.remove(); N.start(spill); }; uten.onclick = () => { e.remove(); spill({ aapne: "" }); }; igjen.focus();
    });
  };

  // Fasiten er noen få moduler som henter hverandre. De får hver sin midlertidige adresse, og ingenting lagres.
  N.fasit = async function () {
    const si = (t) => { N.svar = t; const s = document.getElementById("rs-laerer-svar"); if (s) s.textContent = t; };
    try {
      const r = await rpc("fl_draape_fasit_hent", { p_nokkel: N.nokkel }); if (!r) { si("Fasiten er ikke lastet opp ennå."); return false; }
      const filer = JSON.parse(r.tekst), adr = {}, lag = (f) => (adr[f] = adr[f] || URL.createObjectURL(new Blob([filer[f].replace(/from "\.\/([\w-]+\.mjs)"/g, (_, g) => `from "${lag(g)}"`)], { type: "text/javascript" })));
      await import(lag("spillfasit.mjs")); for (const f in adr) URL.revokeObjectURL(adr[f]); return true;
    } catch (e) { si(`Fikk ikke hentet fasiten. ${feiltekst(e)}`); return false; }
  };
  document.addEventListener("click", (h) => { if (!h.target.closest?.("#rs-logg-ut")) return; fjern(); location.href = location.pathname; });   // knappen på kartet
  window.DRAAPE_NOKKEL = N;
})();
