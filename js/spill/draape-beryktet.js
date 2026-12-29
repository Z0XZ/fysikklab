// Siste dråpe: beryktede brett. Teller uten navn hvor mange som har prøvd og klart brettene elevene deler (bygg/supabase/draape.sql, via JK_API.rpc i js/jk-api.js),
// og gir belønningen: en drakt og krystaller til den som laget brettet, og et merke til dem som klarer det (reglene er i draape-lager.js).
// Uten nett, eller når SQL-fila ikke er kjørt, virker spillet som før, og ingen tall vises. Det som ikke ble sendt, sendes neste gang.
(function () {
  "use strict";
  const LAGER = "fl-draape-telling", FORSOK = 3, MAKS = 300;
  function lag(o) {   // o: { R, lagreBeste(), endret() }
    const { hent, lagre } = Sim, lest = hent(LAGER, null), M = lest && typeof lest === "object" && !Array.isArray(lest) ? lest : {};
    // M[nøkkel]: { elev, n (avsluttede forsøk), klart, sendt ("p" eller "k"), hemmelig, eier, tall }. elev og hemmelig er tilfeldige koder som bare gjelder dette brettet.
    const lagreM = () => { const k = Object.keys(M); for (const x of k.filter((q) => !M[q].eier).slice(0, Math.max(0, k.length - MAKS))) delete M[x]; lagre(LAGER, M); };
    const kodeNy = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join(""); };
    const rpc = (navn, data) => (typeof JK_API !== "undefined" ? JK_API.rpc(navn, data) : Promise.reject(new Error("uten server"))), post = (k) => (M[k] = M[k] || {});
    let nytt = "";   // melding om en belønning eleven ikke har sett
    // Tar vare på tallene og gir belønningen. Gir teksten om det som er nytt.
    function motta(k, tall) {
      if (!tall) return ""; const q = post(k); q.tall = { provd: tall.provd, klart: tall.klart, beryktet: !!tall.beryktet, minst: tall.minst, grense: tall.grense }; let ut = "";
      if (q.eier && tall.fikk && o.R.beryktetLaget(k)) ut = `Et brett du har laget, er beryktet! ${o.R.beryktet().laget <= o.R.BERYKTET_MAKS ? `◆ +${o.R.BERYKTET_LONN}. ` : ""}Drakten «Lovløs» ligger i hangaren.`;
      if (q.klart && tall.beryktet && o.R.beryktetKlart(k)) ut = `Du har klart et beryktet brett!${o.R.beryktet().klart === 1 ? " Merket «Hodeskalle» ligger i hangaren." : ""}`;
      if (ut) { nytt = ut; o.lagreBeste(); } return ut;
    }
    async function send(k) {
      const q = M[k], skal = q.klart ? "k" : q.n >= FORSOK ? "p" : ""; if (q.eier || !skal || q.sendt === "k" || q.sendt === skal) return ""; q.elev = q.elev || kodeNy(); lagreM();
      const tall = await rpc("fl_draape_forsok", { p_brett: k, p_elev: q.elev, p_klart: skal === "k" }); if (!tall) return ""; q.sendt = skal; const ut = motta(k, tall); lagreM(); return ut;
    }
    const stille = (l) => l.catch(() => "");
    // Et forsøk er ferdig, med krasj eller landing. Gir meldingen om belønningen, eller "".
    function forsok(k, klart) { const q = post(k); if (q.eier) return Promise.resolve(""); q.n = (q.n || 0) + 1; if (klart) q.klart = true; lagreM(); return stille(send(k)); }
    // Eleven deler brettene sine
    function del(nokler) {
      return Promise.all(nokler.map((k) => stille((async () => { const q = post(k); q.hemmelig = q.hemmelig || kodeNy(); lagreM(); const tall = await rpc("fl_draape_del", { p_brett: k, p_hemmelig: q.hemmelig }); q.eier = !!tall.eier; q.kopi = !tall.eier; motta(k, tall); lagreM(); return ""; })()))).then(o.endret);
    }
    // Sender det som mangler, og henter nye tall for brettene eleven har laget, og de i lista
    async function oppdater(nokler = []) {
      for (const k of Object.keys(M)) if (M[k].hemmelig && M[k].eier === undefined) await del([k]); else await stille(send(k));
      const alle = [...new Set([...Object.keys(M).filter((k) => M[k].eier), ...nokler])].slice(-100); if (!alle.length) return;
      try { const r = await rpc("fl_draape_status", { p_brett: alle }); for (const k of Object.keys(r)) motta(k, r[k]); lagreM(); o.endret(); } catch { /* uten nett vises de siste tallene */ }
    }
    const beryktet = (k) => !!M[k]?.tall?.beryktet, flertall = (n) => `${n} har prøvd`;
    // Teksten om et brett. mitt: eleven har laget det
    function tekst(k, mitt) {
      const q = M[k], t = q?.tall; if (mitt && q?.kopi) return "Brettet er likt et som alt er delt, så det telles for den som delte det først."; if (!t || (mitt && !q.eier)) return ""; if (t.beryktet) return `<b>☠︎ Beryktet!</b> ${flertall(t.provd)}, og bare ${t.klart} har klart det.`;
      return !t.provd ? (mitt ? `Ingen har prøvd ferdig ennå. Brettet blir beryktet når minst ${t.minst} har prøvd og under ${t.grense} % har klart det.` : "") : `${flertall(t.provd)}, og ${t.klart} har klart det.${mitt ? ` Brettet blir beryktet når minst ${t.minst} har prøvd og under ${t.grense} % har klart det.` : ""}`;
    }
    return { forsok, del, oppdater, tekst, beryktet, get nytt() { return nytt; }, sett() { nytt = ""; }, M };
  }
  window.DRAAPE_BERYKTET = { lag };
})();
