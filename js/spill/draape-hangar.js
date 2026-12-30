// Siste dråpe: hangaren (utseende), loggboka (historien, delene og lagringskoden) og øktene med oppgaver som åpner nye verdener.
// Reglene er i draape-lager.js. Oppgavene lages av oppgavegeneratoren (js/oppgaver/motor.js) og vises med OPPG_SIDE (side.js).
(function () {
  "use strict";
  const L = window.DRAAPE_LAGER, LAGER = "fl-draape-hangar";
  // o: { velg(brett), T (tegningen), BANER, beste, aapnet, lagreBeste, sett(modus), meny(), skip(), intro() }
  function lag(o) {
    const { $, hent, lagre } = Sim, h = L.rens(hent(LAGER, null)), R = L.lag(o.BANER, o.beste, h, o.aapnet), lagreH = () => lagre(LAGER, h);
    const krystall = (n) => `<span class="rs-kr">◆ ${n}</span>`;
    let prov = null;   // { gruppe, id } når eleven ser på noe som ikke er kjøpt
    const kle = () => { Object.assign(o.T.utseende, R.utseende()); if (prov && ["skrog", "stripe"].includes(prov.gruppe)) o.T.utseende.drakt = null; if (prov && prov.gruppe !== "utstyr") o.T.utseende[prov.gruppe] = L.vare(prov.gruppe, prov.id); };
    kle();

    // ---------- Kartet: det som står under en stengt verden, og linja øverst ----------
    function laas(v) {
      const n = h.okter[v.id] || 0, m = R.okter(v.id), krav = R.stjernekrav(), har = R.stjerner();
      return har < krav && !n ? `<small class="gul">Krever ${krav} ★, du har ${har}</small>` : `<span class="rs-prikker" role="img" aria-label="${n} av ${m} økter er gjort">${Array.from({ length: m }, (_, i) => `<i${i < n ? ' class="paa"' : ""}></i>`).join("")}</span><small class="gul">Ta økt ${n + 1} av ${m}</small>`;
    }
    // Under en åpen verden: den neste økta og hva den åpner. Tom når brettet før ikke er klart, og når alle øktene er tatt.
    const nesteOkt = (v) => (!R.harOkt(v.id) || R.oktHindring(v.id) ? "" : `Økt ${(h.okter[v.id] || 0) + 1} åpner ${R.oktGir(v.id)}`);
    // Tallene øverst gjelder kapitlet eleven ser på: { navn, alle } eller null for hele spillet. Verdenene åpnes av stjernene i alt.
    function visAntall(k) {
      const alle = k ? k.alle : o.BANER, n = alle.length, st = alle.reduce((a, b) => a + (o.beste[b.id]?.st || []).filter(Boolean).length, 0), kry = alle.reduce((a, b) => a + (o.beste[b.id]?.kry || 0), 0);
      $("rs-antall").title = `I hele spillet: ${R.stjerner()} stjerner, ${R.funnet()} krystaller og ${R.gullringer()} gullringer`;
      $("rs-antall").innerHTML = `<span class="rs-tall">${k ? k.navn : "I alt"}</span><span class="rs-tall"><b>★ ${st}</b>/${3 * n} stjerner</span><span class="rs-tall is"><b>◆ ${kry}</b>/${3 * n} krystaller</span><span class="rs-tall"><b>◎ ${alle.filter((b) => R.gull(b.id)).length}</b>/${n}<span class="skjult-tekst"> gullringer</span></span>`;
    }
    function visStatus() {
      const navn = o.aapnet.includes("alt") ? "alle brettene" : o.aapnet.map((x) => (x === "krana" ? "krana" : x === "uke" ? "ukens oppdrag" : x === "frie" ? "frie oppdrag" : x === "motor" ? "motorrommet" : x === "lab" ? "laboratoriet" : L.VERDEN[x]?.navn || L.KRAN.find((k) => k.id === x)?.navn) || o.BANER.find((b) => b.id === x).navn).join(", ");
      $("rs-status").innerHTML = `<span class="rs-antall" id="rs-antall"></span><button type="button" class="rs-knapp${R.saldo() ? "" : " lys"}" id="rs-til-hangar">Hangaren ${krystall(`${R.saldo()} å bruke`)}</button>`
        + `<button type="button" class="rs-knapp lys" id="rs-til-trening"${R.oktIdag() ? " disabled" : ""}>${R.oktIdag() ? R.gjort() : `Dagens trening ${krystall("+" + L.LONN)}`}</button>${navn && o.tilgang.laerer ? `<span class="rs-aapnet">Logget inn som lærer. Åpent: ${navn}. <span id="rs-laerer-svar">${DRAAPE_NOKKEL.svar || ""}</span></span><button type="button" class="rs-knapp lys" id="rs-logg-ut">Logg ut</button>` : navn ? `<span class="rs-aapnet">Læreren har åpnet ${navn}. ${o.tilgang.til ? `Lenken virker til og med ${DRAAPE_NOKKEL.dato(o.tilgang.til)}.` : "Det gjelder til du lukker siden."}</span>` : o.tilgang.melding ? `<span class="rs-aapnet" id="rs-kode-feil">${o.tilgang.melding}</span>` : R.nesteMaal() ? `<span class="rs-aapnet maal">${R.nesteMaal()}</span>` : ""}`;
      visAntall(null); $("rs-til-hangar").onclick = hangar; $("rs-til-trening").onclick = () => skole("");
    }

    // ---------- Hangaren ----------
    function hangar() { prov = null; kle(); visHangar(); o.sett("hangar"); $("rs-hangar").scrollTop = 0; $("rs-hangar-tittel").focus({ preventScroll: true }); }
    const prove = (f, id) => { const s = [].concat(id === "regnbue" || !f ? ["#ff5a5a", "#ffe95a", "#5fdc7a", "#4aa8ff", "#a57aff"] : f).map((x) => (x[0] === "#" ? x : `rgb(${x})`)); return `<i class="rs-prove" style="background:${s.length > 1 ? `linear-gradient(135deg, ${s.join(", ")})` : s[0]}"></i>`; };
    const proverTekst = (n) => `${n} ${n > 1 ? "prøver" : "prøve"}`;
    function visHangar() {
      const na = R.utseende();
      $("rs-saldo").innerHTML = `${krystall(R.saldo())} å bruke`;
      $("rs-utstyr").innerHTML = `<h3>Utstyr</h3><div class="rs-valg">${L.UTSTYR.map((u) => `<button type="button" data-g="utstyr" data-v="${u.id}" aria-pressed="${prov?.gruppe === "utstyr" && prov.id === u.id}">${u.navn} ${R.har(u.id) ? "<b>✓</b>" : `${krystall(u.pris)} <small>+ ${proverTekst(u.prover)}</small>`}</button>`).join("")}</div>`;
      const ringer = R.gullringer(); $("rs-drakter").innerHTML = `<h3>Drakter <span class="rs-ringtall">◎ ${ringer} ${ringer === 1 ? "gullring" : "gullringer"}</span></h3><div class="rs-valg">${L.DRAKTER.map((d) => `<button type="button" data-g="drakt" data-v="${d.id}" aria-pressed="${prov?.gruppe === "drakt" ? prov.id === d.id : !prov && na.drakt?.id === d.id}">${d.navn}${R.eier("drakt", d.id) ? "" : d.gave ? ` <span class="rs-ringtall">Brettbyggeren</span>` : ` <span class="rs-ringtall">◎ ${d.ringer}</span>`}</button>`).join("")}</div>`;
      $("rs-varer").innerHTML = L.VARER.map((g) => `<div role="group" aria-label="${g.navn}"><h3>${g.navn}</h3><div class="rs-valg">${g.valg.map((v) => {
        const eier = R.eier(g.id, v.id), paa = prov?.gruppe === g.id ? prov.id === v.id : na[g.id].id === v.id;
        return `<button type="button" data-g="${g.id}" data-v="${v.id}" aria-pressed="${paa}">${"f" in v ? prove(v.f, v.id) : ""}${v.navn}${eier ? "" : v.gave ? ` <span class="rs-ringtall">${{ motor: "Motorrommet", lab: "Laboratoriet", beryktet: "Beryktet brett" }[v.gave]}</span>` : ` <span class="rs-kr">◆ ${v.pris}</span>`}</button>`;
      }).join("")}</div></div>`).join("");
      const v = prov && L.vare(prov.gruppe, prov.id), drakt = prov?.gruppe === "drakt", mangler = v && !drakt ? v.pris - R.saldo() : 0;
      $("rs-kjop").innerHTML = (v?.om ? `<p>${v.om}</p>` : "") + (drakt && !v.gave ? `<p>«${v.navn}» får du når du har ${v.ringer} ${v.ringer === 1 ? "gullring" : "gullringer"}. Et brett får gullring når du har alle stjernene og krystallene og har bestått regneprøven.</p>` : !v || R.eier(prov.gruppe, prov.id) ? "" : v.gave ? `<p>${L.GAVER[v.gave]}, så får du «${v.navn}».${["beryktet", "bygger"].includes(v.gave) ? " Et brett er beryktet når minst 10 har prøvd og under 30 % har klart det." : ""}</p>` : v.prover && (mangler > 0 || R.prover() < v.prover) ? `<p>Pris: ${v.pris} krystaller. Du må også ha bestått ${v.prover} ${v.prover > 1 ? "regneprøver" : "regneprøve"}.</p><p>Du har ${R.saldo()} krystaller og har bestått ${R.prover()}.${R.prover() < v.prover ? " Regneprøven til et brett åpnes når du har klart brettet." : ""}</p>` : mangler > 0 ? `<p>${v.navn} koster ${v.pris} krystaller. Du mangler ${mangler}.</p>` : `<button type="button" class="rs-knapp" id="rs-kjop-knapp">Kjøp «${v.navn}» for ${v.pris} krystaller</button>`);
      if ($("rs-kjop-knapp")) $("rs-kjop-knapp").onclick = () => { if (R.kjop(prov.gruppe, prov.id)) { if (prov.gruppe !== "utstyr") h.valgt[prov.gruppe] = prov.id; if (["skrog", "stripe"].includes(prov.gruppe)) delete h.valgt.drakt; prov = null; lagreH(); kle(); visHangar(); } };
    }
    // Loggboka. hvor = "deler" går rett til lista over delene.
    function visLogg() {
      $("rs-sider").innerHTML = R.logg().map((l) => `<h3>${l.tittel}</h3><p>${l.tekst}</p>`).join("");
      const punkt = (d) => `<li class="${d.funnet ? "paa" : ""}"><b>${d.navn}</b> <small>${d.ombord ? (d.kapittel > 2 ? "Ferdig. Delen er prøvd i krana" : "Løftet om bord med krana") : d.ombord === null && d.funnet ? "På plass" : d.funnet ? (d.kapittel > 2 ? "På plass. Prøv delen i krana" : "Funnet. Løft den om bord med krana.") : `Klar alle brettene: ${L.VERDEN[d.verden].navn}`}</small></li>`, del = (n) => R.deler().filter((d) => d.kapittel === n).map(punkt).join("");
      $("rs-deler").innerHTML = del(1); $("rs-deler2").innerHTML = del(2); $("rs-deler3").innerHTML = del(3); $("rs-deler4").innerHTML = del(4); $("rs-se-hjem").hidden = !R.flyr(); $("rs-se-sorlys").hidden = !R.motte(); $("rs-se-fyret").hidden = !R.fyret(); $("rs-se-signalet").hidden = !R.signal();
      const uker = R.uker(), fri = R.frie(); $("rs-uker").innerHTML = (fri.klart ? `<h3>Frie oppdrag</h3><p>${fri.klart} klart. Beste rekke: ${fri.best}.</p>` : "") + (uker.length ? `<h3>Ukens oppdrag</h3><ul>${uker.map((id) => `<li>Uke ${+id.slice(4)} (20${id.slice(1, 3)}): <b>${"★".repeat(o.beste[id].kry)}</b> ${Sim.komma(L.sumUke(o.beste[id]), 2)} s</li>`).join("")}</ul>` : "");
      $("rs-kode").value = L.kode(o.beste, h); $("rs-kode-svar").textContent = "";
    }
    function logg(hvor) { visLogg(); o.sett("logg"); $("rs-logg").scrollTop = 0; (hvor === "deler" ? $("rs-deler-tittel") : $("rs-logg-tittel")).focus({ preventScroll: hvor !== "deler" }); }
    for (const liste of [$("rs-utstyr"), $("rs-drakter"), $("rs-varer")]) liste.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const { g, v } = b.dataset;
      if (g !== "utstyr" && R.eier(g, v)) { if (g === "drakt" && h.valgt.drakt === v && !prov) delete h.valgt.drakt; else { h.valgt[g] = v; if (g === "skrog" || g === "stripe") delete h.valgt.drakt; } prov = null; lagreH(); } else prov = { gruppe: g, id: v };
      kle(); visHangar(); liste.querySelector(`[data-g="${g}"][data-v="${v}"]`).focus({ preventScroll: true });
    });
    const ut = () => { prov = null; kle(); o.skip(); };
    $("rs-hangar-meny").onclick = $("rs-logg-meny").onclick = ut;
    const melding = (t) => { $("rs-kode-svar").textContent = t; };
    $("rs-kopier").onclick = () => { const f = $("rs-kode"); f.select(); (navigator.clipboard?.writeText(f.value) || Promise.reject()).then(() => melding("Koden er kopiert. Lim den inn i et dokument eller en e-post til deg selv."), () => melding("Trykk Ctrl + C for å kopiere koden.")); };
    $("rs-kode-skjema").addEventListener("submit", (e) => {
      e.preventDefault(); const inn = L.lesKode($("rs-kode-inn").value, o.BANER); if (!inn.ok) { melding(inn.grunn); return; }
      const nye = o.BANER.filter((b) => inn.beste[b.id] && !o.beste[b.id]).length; L.slaaSammen(o.beste, h, inn); lagreH(); o.lagreBeste(); o.hentet?.(nye); prov = null; kle(); visLogg(); $("rs-kode-inn").value = ""; melding("Framgangen er hentet inn. Det beste fra begge maskinene er tatt vare på.");
    });

    // ---------- Øktene med oppgaver. v er verdenen som skal åpnes, eller "" for dagens trening ----------
    let verden = "";
    const nr = () => h.okt.oppg.findIndex((q) => !q.ok);
    const utstyrTekst = (v) => { const u = R.manglerUtstyr(L.VERDEN[v]); return u.length ? `Her får du bruk for ${u.map((x) => x.navn.toLowerCase()).join(" og ")} fra hangaren. ` : ""; };
    function skole(v) {
      if (v && R.verdenApen(v) && (h.okter[v] || 0) >= R.okter(v)) return;
      verden = v; $("rs-skole-tittel").textContent = v ? `${L.VERDEN[v].navn}: økt ${Math.min(R.okter(v), (h.okter[v] || 0) + 1)} av ${R.okter(v)}` : "Dagens trening";
      const hinder = R.oktHindring(v); o.sett("skole"); $("rs-skole").scrollTop = 0; $("rs-skole-tittel").focus({ preventScroll: true });
      if (hinder) { $("rs-skole-om").textContent = `${hinder}${R.oktIdag(v) ? "" : " Fly flere brett, eller slå dine egne tider."}`; $("rs-steg").innerHTML = $("opg-app").innerHTML = $("rs-skole-knapper").innerHTML = ""; return; }
      $("rs-skole-om").textContent = `${v ? `Løs ${L.PER_OKT} oppgaver, så åpner du ${R.oktGir(v)}.` : `Løs ${L.PER_OKT} oppgaver.`} Du får ${L.LONN} krystaller når økta er ferdig. ${v ? utstyrTekst(v) : ""}Se gjerne på hint. Ser du på løsningsforslaget, får du samme oppgave med nye tall.`;
      if (!h.okt || h.okt.verden !== v || h.okt.oppg.some((q) => !OPPG.hentMal(q.id)) || nr() < 0) { h.okt = { verden: v, oppg: R.neste(v).map((id) => ({ id, fro: OPPG.nyttFro(), ok: false })) }; lagreH(); }
      oppgave();
    }
    const steg = () => { $("rs-steg").innerHTML = h.okt.oppg.map((q, i) => `<i class="${q.ok ? "paa" : i === nr() ? "naa" : ""}"></i>`).join("") + `<span>${h.okt.oppg.filter((q) => q.ok).length} av ${h.okt.oppg.length} oppgaver er løst</span>`; };
    const knapper = (...k) => { $("rs-skole-knapper").innerHTML = ""; for (const [tekst, f, lys] of k) { const b = document.createElement("button"); b.type = "button"; b.className = "rs-knapp" + (lys ? " lys" : ""); b.textContent = tekst; b.onclick = f; $("rs-skole-knapper").append(b); } };
    function oppgave() {
      const i = nr(), q = h.okt.oppg[i], opg = OPPG.lag(q.id, q.fro), riktige = new Set(); let teller = true, provd = false, bommet = false; steg();
      const tell = (bom) => { if (!provd) { provd = true; o.oppgave(q.id, 0); } if (bom && !bommet) { bommet = true; o.oppgave(q.id, 1); } };   // én gang per oppgave, uansett antall forsøk
      const nyeTall = () => { q.fro = OPPG.nyttFro(); lagreH(); oppgave(); };
      const stopp = (hvorfor) => { if (!teller || q.ok) return; tell(true); teller = false; knapper([`${hvorfor} Prøv med nye tall`, nyeTall]); };
      const kort = OPPG_SIDE.visOppgave(opg, { nr: i + 1, losning: true, endret(j, t) {
        if (t.status && teller && !q.ok) tell(t.status === "feil");
        if (t.status === "riktig") riktige.add(j); else if (opg.deler[j].valg) stopp("Feil valg.");
        if (!teller || q.ok || riktige.size < opg.deler.length) return;
        q.ok = true; lagreH(); steg(); o.oppgave(q.id, 2); if (nr() >= 0) knapper(["Neste oppgave", oppgave]); else knapper(["Fullfør økta", ferdig]);
        $("rs-skole-knapper").firstChild.focus();
      } });
      kort.addEventListener("click", (e) => { const li = e.target.closest('[data-g="losning"]')?.closest(".opg-del"); if (li && !riktige.has([...li.parentNode.children].indexOf(li))) stopp("Du har sett løsningen."); });
      $("opg-app").replaceChildren(kort); knapper(["Bytt til andre tall", nyeTall, true]); $("rs-skole").scrollTop = 0; kort.querySelector(".opg-tall, .opg-alt")?.focus({ preventScroll: true });
    }
    function ferdig() {
      const v = verden, gir = v && R.oktGir(v); R.fullfor(v); lagreH(); const n = v && h.okter[v], b = v && o.BANER.filter((q) => q.verden === v)[n - 1], klar = b && !R.stengt(b);
      $("rs-skole-tittel").textContent = v ? (n === 1 ? `«${L.VERDEN[v].navn}» er åpen!` : `${gir[0].toUpperCase()}${gir.slice(1)} er åpent!`) : "Økta er ferdig!"; $("rs-steg").innerHTML = "";
      $("rs-skole-om").textContent = `Du fikk ${L.LONN} krystaller.${n === 1 ? ` Første brett er ${gir}. Når du har klart det, åpner tre nye oppgaver ${R.oktGir(v)}.` : v && n < R.okter(v) ? ` Når du har klart brettet, åpner tre nye oppgaver ${R.oktGir(v)}.` : v ? R.okter(v) < L.OKTER ? "" : L.KRAN.some((k) => k.verden === v) ? " Du finner krana om bord i Nordlys." : " Du finner laboratoriet om bord i Nordlys." : " I morgen kan du ta en ny."}`;
      $("opg-app").innerHTML = ""; knapper(["Til kartet", o.meny], klar ? [`Fly «${b.navn}»`, () => o.velg(b), true] : ["Til hangaren", hangar, true]); $("rs-skole-tittel").focus();
    }
    $("rs-se-intro").onclick = o.intro; for (const n of ["hjem", "sorlys", "fyret", "signalet"]) $("rs-se-" + n).onclick = () => o.film(n);
    $("rs-skole-meny").onclick = o.meny;
    return { taPaa(id) { h.valgt.drakt = id; lagreH(); kle(); }, regler: R, h, lagre: lagreH, laas, nesteOkt, visStatus, visAntall, hangar, logg, skole, ut, brenner: () => prov?.gruppe === "flamme" || Math.sin(o.T.tid * 0.9) > 0.1 };
  }
  window.DRAAPE_HANGAR = { lag };
})();
