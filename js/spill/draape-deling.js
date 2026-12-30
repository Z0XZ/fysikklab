// Siste dråpe: teller forsøk og tid, og lar eleven dele framgangen med læreren med en kode (bygg/supabase/draape-klasse.sql via JK_API.rpc).
//
// Alt telles først bare i nettleseren (fl-draape-tall). Det som sendes:
//   1. Har eleven laget en kode, sendes et sammendrag uten navn. Læreren henter det på laerer/siste-draape (js/draape-klasse.js).
//   2. For alle sendes antall forsøk per brett, som legges rett til en sum. Åpner læreren brett med en kode, telles ingenting i summen.
// Formatet på sammendraget står i lagData og leses av les() i js/draape-klasse.js. Endres det, må v økes og begge filene endres. Et nytt felt som kan mangle, går bra uten.
// inn er antall brett som er hentet inn med lagringskoden fra en annen maskin. Læreren trenger det for å forstå brett med stjerner, men uten forsøk.
(function () {
  "use strict";
  const LAGER = "fl-draape-tall", TEGN = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", DAGER = 60, PAUSE = 60;   // sekunder uten taster eller mus før tida slutter å telle
  const heltall = (x) => (Number.isFinite(x) && x > 0 ? Math.min(99999999, Math.round(x)) : 0), obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
  const visKode = (k) => (k ? `${k.slice(0, 4)}-${k.slice(4)}` : "");

  // Sammendraget til læreren. t er tellingen, og resten kommer fra reglene. Bare små bokstaver, tall og tegn, for serveren godtar ikke annet.
  function lagData(t, R, beste, h, BANER, KRAN) {
    const b = {}, antall = (st) => (st || []).filter(Boolean).length;
    for (const q of BANER) { const n = t.b[q.id], g = beste[q.id]; if (n || g) b[q.id] = [...[0, 1, 2, 3, 4, 5].map((i) => heltall(n?.[i])), antall(g?.st), g?.kry || 0, beste["ny-" + q.id] ? 1 : 0]; }
    const f = R.frie();
    return { v: 1, b, m: t.m, sek: heltall(t.sek), dager: Object.fromEntries(Object.entries(t.dager).sort().slice(-DAGER).map(([d, n]) => [d, heltall(n)])), okter: h.okter, trening: h.trening, frie: [f.klart, Math.round(f.best)], kran: R.kranstjerner(), kranmaks: 3 * KRAN.length, ...(t.inn ? { inn: heltall(t.inn) } : {}) };
  }

  // o: { R, beste, h, BANER, KRAN, aapnet, sett(modus), ut(), idag() }
  function lag(o) {
    const { $, hent, lagre } = Sim, l = obj(hent(LAGER, null)), rpc = (n, d) => (typeof JK_API !== "undefined" ? JK_API.rpc(n, d) : Promise.reject(new Error("Får ikke kontakt med serveren.")));
    // b: { brett: [avsluttede forsøk, klart, sekunder, forsøk før det første klarte, prøver, beståtte prøver] }. m: { oppgavemal: [prøvd, bommet, løst] }. ko: det som skal legges til summen for alle.
    const t = { b: obj(l.b), m: obj(l.m), sek: +l.sek || 0, dager: obj(l.dager), ko: obj(l.ko), inn: heltall(l.inn), kode: /^[A-HJ-KM-NP-Z2-9]{8}$/.test(l.kode) ? l.kode : "", hemmelig: l.hemmelig || "", endret: !!l.endret, sendt: +l.sendt || 0 };
    let sistRort = performance.now(), sistLagret = 0, sistForsok = -1e9, sender = false, forste = false;
    const skriv = () => { sistLagret = performance.now(); lagre(LAGER, t); };
    for (const e of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"]) addEventListener(e, () => { sistRort = performance.now(); }, { passive: true });
    const post = (id) => (t.b[id] = Array.isArray(t.b[id]) ? t.b[id] : [0, 0, 0, 0, 0, 0]), kjent = new Set(o.BANER.map((b) => b.id));

    // Kalles for hvert bilde. bane er brettet eleven flyr eller regner på, ellers null.
    function tikk(dt, bane) {
      const naa = performance.now(); if (naa - sistRort < PAUSE * 1000 && dt < 2) { const d = o.idag(); t.sek += dt; t.dager[d] = (+t.dager[d] || 0) + dt; const id = bane && (bane.prove || bane.id); if (!bane?.fritt && kjent.has(id)) post(id)[2] += dt; }
      if (naa - sistLagret > 10000) { if (t.kode && naa - sistRort < 20000) t.endret = true; skriv(); if (naa - sistForsok > 90000) sendAlt(); }
    }
    // Et forsøk er ferdig. Kalles før resultatet lagres, så det går an å se om brettet er klart for første gang.
    function resultat(bane, klart) {
      const id = bane.prove || bane.id; if (bane.fritt || bane.uke || bane.egen || !kjent.has(id)) return; const n = post(id);
      if (bane.prove) { n[4]++; if (klart) n[5]++; }
      else {
        const ny = !n[0] && !o.beste[id], forst = klart && !o.beste[id]; n[0]++; if (klart) { n[1]++; if (forst) n[3] = n[0]; }
        if (!o.aapnet.length) { const k = (t.ko[id] = t.ko[id] || [0, 0, 0, 0]); if (k[0] < 900) { k[0]++; if (klart) k[1]++; if (ny) k[2] = 1; if (forst) k[3] = 1; } }
      }
      t.endret = true; skriv(); if (performance.now() - sistForsok > 15000) setTimeout(sendAlt, 1000);   // resultatet er lagret da
    }
    // Oppgavene i øktene. hva: 0 prøvd, 1 bommet, 2 løst
    function oppgave(mal, hva) { const n = (t.m[mal] = Array.isArray(t.m[mal]) ? t.m[mal] : [0, 0, 0]); n[hva]++; t.endret = true; skriv(); }

    // Eleven har hentet inn n nye brett med lagringskoden
    function hentet(n) { if (!n) return; t.inn += n; t.endret = true; skriv(); }

    async function send() {
      const d = lagData(t, o.R, o.beste, o.h, o.BANER, o.KRAN); t.endret = false;
      try { await rpc("fl_draape_send", { p_kode: t.kode, p_hemmelig: t.hemmelig, p_data: d }); t.sendt = Date.now(); } catch (e) { t.endret = true; throw e; } finally { skriv(); }
    }
    async function sendAlt() {
      if (sender) return; sender = true; sistForsok = performance.now();
      try {
        if (t.kode && t.endret) await send();
        const ko = t.ko; if (Object.keys(ko).length) { t.ko = {}; try { await rpc("fl_draape_tell", { p_tall: ko }); } catch { for (const id in ko) t.ko[id] = ko[id].map((x, i) => (i < 2 ? Math.min(999, x + (t.ko[id]?.[i] || 0)) : Math.max(x, t.ko[id]?.[i] || 0))); } skriv(); }
      } catch { /* prøves igjen senere */ } finally { sender = false; vis(); }
    }
    document.addEventListener("visibilitychange", () => { if (document.hidden) { skriv(); if (t.kode && t.endret || Object.keys(t.ko).length) sendAlt(); } });
    addEventListener("pagehide", skriv);

    // ---------- Panelet «Del med læreren» ----------
    const tilfeldig = (n) => crypto.getRandomValues(new Uint8Array(n)), nyKode = () => { let k = ""; while (k.length < 8) { const x = tilfeldig(1)[0]; if (x < 248) k += TEGN[x % 31]; } return k; };
    const uuid = () => { const b = tilfeldig(16); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join(""); };
    let svar = "", venter = false;
    function vis() {
      const e = $("rs-deling-inn"); if (!e || $("rs-deling").hidden) return;
      e.innerHTML = t.kode
        ? `<p>Gi denne koden til læreren din:</p><p class="rs-delekode" id="rs-delekode">${visKode(t.kode)}</p><div class="rs-rad"><button type="button" class="rs-knapp" data-d="kopier">Kopier koden</button><button type="button" class="rs-knapp lys" data-d="ut">${forste ? "Start spillet" : "Til kartet"}</button></div>
           <p class="rs-dempet">${t.sendt ? `Sist sendt ${new Date(t.sendt).toLocaleString("nb-NO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}. ` : ""}Tallene oppdateres av seg selv når du spiller, så du trenger bare å gi koden én gang. Bytter du maskin, lager du en ny kode der.</p>`
        : `<p>Du kan la læreren din se hvor langt du har kommet, så hen vet hva dere bør jobbe med. Det er frivillig.</p><div class="rs-rad"><button type="button" class="rs-knapp" data-d="lag"${venter ? " disabled" : ""}>Lag en kode</button><button type="button" class="rs-knapp lys" data-d="ut">${forste ? "Spill uten å dele" : "Til kartet"}</button></div>`;
      e.innerHTML += `<p class="rs-leses" role="status">${svar}</p><h3>Dette ser læreren</h3><ul><li>hvilke brett du har prøvd og klart, og hvor mange forsøk og hvor lang tid du brukte</li><li>stjerner, krystaller og regneprøver</li><li>hvilke typer oppgaver du bommet på i øktene</li><li>hvor mye du har spilt hver dag</li><li>hvor mange brett du har hentet inn med en lagringskode</li></ul><p class="rs-dempet">Navnet ditt sendes ikke. Læreren må vite hvem som har hvilken kode, så gi den bare til læreren. Tallene slettes når du slutter å dele, eller når du ikke har spilt på 200 dager.</p>${t.kode ? `<button type="button" class="rs-lenke" data-d="slutt">Slutt å dele, og slett tallene</button>` : ""}`;
    }
    function apne(foer) { forste = !!foer; svar = ""; o.sett("deling"); vis(); $("rs-deling").scrollTop = 0; $("rs-deling-tittel").focus({ preventScroll: true }); if (t.kode && t.endret) sendAlt(); }
    $("rs-deling").addEventListener("click", async (h) => {
      const d = h.target.closest("[data-d]")?.dataset.d; if (!d || venter) return;
      if (d === "ut") { o.ut(forste); return; }
      if (d === "kopier") { try { await navigator.clipboard.writeText(visKode(t.kode)); svar = "Koden er kopiert."; } catch { svar = "Skriv av koden, eller marker den og kopier."; } }
      if (d === "lag") {
        venter = true; svar = "Lager koden …"; vis(); t.kode = nyKode(); t.hemmelig = uuid();
        try { await send(); svar = "Koden er klar."; } catch (e) { t.kode = t.hemmelig = ""; skriv(); svar = `Koden ble ikke laget. ${/schema cache/.test(e.message) ? "Delingen er ikke satt opp på serveren ennå." : "Sjekk nettet, og prøv igjen."}`; } venter = false;
      }
      if (d === "slutt") {
        venter = true; try { await rpc("fl_draape_slett", { p_kode: t.kode, p_hemmelig: t.hemmelig }); t.kode = t.hemmelig = ""; t.sendt = 0; skriv(); svar = "Tallene er slettet hos læreren. Spillet ditt er som før."; } catch { svar = "Fikk ikke slettet tallene. Sjekk nettet, og prøv igjen."; } venter = false;
      }
      vis();
    });
    if (t.kode && t.endret || Object.keys(t.ko).length) setTimeout(sendAlt, 3000);
    return { tikk, resultat, oppgave, hentet, apne, sendAlt, t, get kode() { return t.kode; } };
  }
  const API = { lag, lagData, visKode, TEGN };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else window.DRAAPE_DELING = API;
})();
