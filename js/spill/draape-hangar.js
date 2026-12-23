// Siste dråpe: hangaren (utseende), loggboka (historien, delene og lagringskoden) og øktene med oppgaver som åpner nye verdener.
// Reglene er i draape-lager.js. Oppgavene lages av oppgavegeneratoren (js/oppgaver/motor.js) og vises med OPPG_SIDE (side.js).
(function () {
  "use strict";
  const L = window.DRAAPE_LAGER, LAGER = "fl-draape-hangar";
  // o: { T (tegningen), BANER, beste, aapnet, lagreBeste, sett(modus), meny(), skip(), intro() }
  function lag(o) {
    const { $, hent, lagre } = Sim, h = L.rens(hent(LAGER, null)), R = L.lag(o.BANER, o.beste, h, o.aapnet), lagreH = () => lagre(LAGER, h);
    const krystall = (n) => `<span class="rs-kr">◆ ${n}</span>`;
    let prov = null;   // { gruppe, id } når eleven ser på noe som ikke er kjøpt
    const kle = () => { Object.assign(o.T.utseende, R.utseende()); if (prov) o.T.utseende[prov.gruppe] = L.vare(prov.gruppe, prov.id); };
    kle();

    // ---------- Kartet: det som står under en stengt verden, og linja øverst ----------
    function laas(v) {
      const n = h.okter[v.id] || 0, krav = R.stjernekrav(), har = R.stjerner();
      return har < krav && !n ? `<small class="gul">Krever ${krav} stjerner</small>` : `<span class="rs-prikker" role="img" aria-label="${n} av ${L.OKTER} økter er gjort">${Array.from({ length: L.OKTER }, (_, i) => `<i${i < n ? ' class="paa"' : ""}></i>`).join("")}</span><small class="gul">${har < krav ? `Krever ${krav} stjerner` : R.oktIdag(v.id) ? "Ny økt i morgen" : `Ta økt ${n + 1} av ${L.OKTER}`}</small>`;
    }
    function visStatus() {
      const navn = o.aapnet.includes("alt") ? "alle brettene" : o.aapnet.map((x) => (x === "krana" ? "krana" : x === "uke" ? "ukens oppdrag" : L.VERDEN[x]?.navn || L.KRAN.find((k) => k.id === x)?.navn) || o.BANER.find((b) => b.id === x).navn).join(", ");
      $("rs-status").innerHTML = `<span class="rs-tall"><b>★ ${R.stjerner()}</b> stjerner</span><button type="button" class="rs-knapp" id="rs-til-hangar">Hangaren ${krystall(R.saldo())}</button>`
        + `<button type="button" class="rs-knapp lys" id="rs-til-trening"${R.oktIdag() ? " disabled" : ""}>${R.oktIdag() ? R.gjort() : `Dagens trening ${krystall("+" + L.LONN)}`}</button>${navn ? `<span class="rs-aapnet">Læreren har åpnet ${navn}. Det gjelder til du lukker siden.</span>` : ""}`;
      $("rs-til-hangar").onclick = hangar; $("rs-til-trening").onclick = () => skole("");
    }

    // ---------- Hangaren ----------
    function hangar() { prov = null; kle(); visHangar(); o.sett("hangar"); $("rs-hangar").scrollTop = 0; $("rs-hangar-tittel").focus({ preventScroll: true }); }
    const prove = (f, id) => { const s = [].concat(id === "regnbue" || !f ? ["#ff5a5a", "#ffe95a", "#5fdc7a", "#4aa8ff", "#a57aff"] : f).map((x) => (x[0] === "#" ? x : `rgb(${x})`)); return `<i class="rs-prove" style="background:${s.length > 1 ? `linear-gradient(135deg, ${s.join(", ")})` : s[0]}"></i>`; };
    function visHangar() {
      const na = R.utseende();
      $("rs-saldo").innerHTML = `${krystall(R.saldo())} å bruke`;
      $("rs-varer").innerHTML = L.VARER.map((g) => `<div role="group" aria-label="${g.navn}"><h3>${g.navn}</h3><div class="rs-valg">${g.valg.map((v) => {
        const eier = R.eier(g.id, v.id), paa = prov?.gruppe === g.id ? prov.id === v.id : na[g.id].id === v.id;
        return `<button type="button" data-g="${g.id}" data-v="${v.id}" aria-pressed="${paa}">${"f" in v ? prove(v.f, v.id) : ""}${v.navn}${eier ? "" : ` <span class="rs-kr">◆ ${v.pris}</span>`}</button>`;
      }).join("")}</div></div>`).join("");
      const v = prov && L.vare(prov.gruppe, prov.id), mangler = v ? v.pris - R.saldo() : 0;
      $("rs-kjop").innerHTML = !v ? "" : mangler > 0 ? `<p>${v.navn} koster ${v.pris} krystaller. Du mangler ${mangler}.</p>` : `<button type="button" class="rs-knapp" id="rs-kjop-knapp">Kjøp «${v.navn}» for ${v.pris} krystaller</button>`;
      if (v && mangler <= 0) $("rs-kjop-knapp").onclick = () => { if (R.kjop(prov.gruppe, prov.id)) { h.valgt[prov.gruppe] = prov.id; prov = null; lagreH(); kle(); visHangar(); } };
    }
    // Loggboka. hvor = "deler" går rett til lista over delene.
    function visLogg() {
      $("rs-sider").innerHTML = R.logg().map((l) => `<h3>${l.tittel}</h3><p>${l.tekst}</p>`).join("");
      const punkt = (d) => `<li class="${d.funnet ? "paa" : ""}"><b>${d.navn}</b> <small>${d.ombord ? "Løftet om bord med krana" : d.funnet ? "Funnet. Løft den om bord med krana." : `Klar alle brettene: ${L.VERDEN[d.verden].navn}`}</small></li>`, del = (n) => R.deler().filter((d) => d.kapittel === n).map(punkt).join("");
      $("rs-deler").innerHTML = del(1); $("rs-deler2").innerHTML = del(2); $("rs-se-hjem").hidden = !R.flyr();
      const uker = R.uker(); $("rs-uker").innerHTML = uker.length ? `<h3>Ukens oppdrag</h3><ul>${uker.map((id) => `<li>Uke ${+id.slice(4)} (20${id.slice(1, 3)}): <b>${"★".repeat(o.beste[id].kry)}</b> ${Sim.komma(L.sumUke(o.beste[id]), 2)} s</li>`).join("")}</ul>` : "";
      $("rs-kode").value = L.kode(o.beste, h); $("rs-kode-svar").textContent = "";
    }
    function logg(hvor) { visLogg(); o.sett("logg"); $("rs-logg").scrollTop = 0; (hvor === "deler" ? $("rs-deler-tittel") : $("rs-logg-tittel")).focus({ preventScroll: hvor !== "deler" }); }
    $("rs-varer").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; const { g, v } = b.dataset;
      if (R.eier(g, v)) { h.valgt[g] = v; prov = null; lagreH(); } else prov = { gruppe: g, id: v };
      kle(); visHangar(); $("rs-varer").querySelector(`[data-g="${g}"][data-v="${v}"]`).focus({ preventScroll: true });
    });
    const ut = () => { prov = null; kle(); o.skip(); };
    $("rs-hangar-meny").onclick = $("rs-logg-meny").onclick = ut;
    const melding = (t) => { $("rs-kode-svar").textContent = t; };
    $("rs-kopier").onclick = () => { const f = $("rs-kode"); f.select(); (navigator.clipboard?.writeText(f.value) || Promise.reject()).then(() => melding("Koden er kopiert. Lim den inn i et dokument eller en e-post til deg selv."), () => melding("Trykk Ctrl + C for å kopiere koden.")); };
    $("rs-kode-skjema").addEventListener("submit", (e) => {
      e.preventDefault(); const inn = L.lesKode($("rs-kode-inn").value, o.BANER); if (!inn.ok) { melding(inn.grunn); return; }
      L.slaaSammen(o.beste, h, inn); lagreH(); o.lagreBeste(); prov = null; kle(); visLogg(); $("rs-kode-inn").value = ""; melding("Framgangen er hentet inn. Det beste fra begge maskinene er tatt vare på.");
    });

    // ---------- Øktene med oppgaver. v er verdenen som skal åpnes, eller "" for dagens trening ----------
    let verden = "";
    const nr = () => h.okt.oppg.findIndex((q) => !q.ok);
    function skole(v) {
      if (v && R.verdenApen(v) && (h.okter[v] || 0) >= L.OKTER) return;
      verden = v; $("rs-skole-tittel").textContent = v ? `Åpne «${L.VERDEN[v].navn}»: økt ${Math.min(L.OKTER, (h.okter[v] || 0) + 1)} av ${L.OKTER}` : "Dagens trening";
      const hinder = R.oktHindring(v); o.sett("skole"); $("rs-skole").scrollTop = 0; $("rs-skole-tittel").focus({ preventScroll: true });
      if (hinder) { $("rs-skole-om").textContent = `${hinder}${R.oktIdag(v) ? "" : " Fly flere brett, eller slå dine egne tider."}`; $("rs-steg").innerHTML = $("opg-app").innerHTML = $("rs-skole-knapper").innerHTML = ""; return; }
      $("rs-skole-om").textContent = `Løs ${L.PER_OKT} oppgaver. Du får ${L.LONN} krystaller når økta er ferdig. Se gjerne på hint. Ser du på løsningsforslaget, får du samme oppgave med nye tall.${v || L.testfase ? "" : " Treningen teller som dagens økt. Vil du heller åpne en ny verden, velger du den på kartet."}`;
      if (!h.okt || h.okt.verden !== v || h.okt.oppg.some((q) => !OPPG.hentMal(q.id)) || nr() < 0) { h.okt = { verden: v, oppg: R.neste(v).map((id) => ({ id, fro: OPPG.nyttFro(), ok: false })) }; lagreH(); }
      oppgave();
    }
    const steg = () => { $("rs-steg").innerHTML = h.okt.oppg.map((q, i) => `<i class="${q.ok ? "paa" : i === nr() ? "naa" : ""}"></i>`).join("") + `<span>${h.okt.oppg.filter((q) => q.ok).length} av ${h.okt.oppg.length} oppgaver er løst</span>`; };
    const knapper = (...k) => { $("rs-skole-knapper").innerHTML = ""; for (const [tekst, f, lys] of k) { const b = document.createElement("button"); b.type = "button"; b.className = "rs-knapp" + (lys ? " lys" : ""); b.textContent = tekst; b.onclick = f; $("rs-skole-knapper").append(b); } };
    function oppgave() {
      const i = nr(), q = h.okt.oppg[i], opg = OPPG.lag(q.id, q.fro), riktige = new Set(); let teller = true; steg();
      const nyeTall = () => { q.fro = OPPG.nyttFro(); lagreH(); oppgave(); };
      const stopp = (hvorfor) => { if (!teller || q.ok) return; teller = false; knapper([`${hvorfor} Prøv med nye tall`, nyeTall]); };
      const kort = OPPG_SIDE.visOppgave(opg, { nr: i + 1, losning: true, endret(j, t) {
        if (t.status === "riktig") riktige.add(j); else if (opg.deler[j].valg) stopp("Feil valg.");
        if (!teller || q.ok || riktige.size < opg.deler.length) return;
        q.ok = true; lagreH(); steg(); if (nr() >= 0) knapper(["Neste oppgave", oppgave]); else knapper(["Fullfør økta", ferdig]);
        $("rs-skole-knapper").firstChild.focus();
      } });
      kort.addEventListener("click", (e) => { const li = e.target.closest('[data-g="losning"]')?.closest(".opg-del"); if (li && !riktige.has([...li.parentNode.children].indexOf(li))) stopp("Du har sett løsningen."); });
      $("opg-app").replaceChildren(kort); knapper(["Bytt til andre tall", nyeTall, true]); $("rs-skole").scrollTop = 0; kort.querySelector(".opg-tall, .opg-alt")?.focus({ preventScroll: true });
    }
    function ferdig() {
      const v = verden; R.fullfor(v); lagreH(); const n = v && h.okter[v], apnet = v && n >= L.OKTER, forst = apnet && o.BANER.find((b) => b.verden === v);
      $("rs-skole-tittel").textContent = apnet ? `«${L.VERDEN[v].navn}» er åpen!` : "Økta er ferdig!"; $("rs-steg").innerHTML = "";
      $("rs-skole-om").textContent = `Du fikk ${L.LONN} krystaller.${apnet ? ` Første brett er «${forst.navn}».` : v ? ` ${n} av ${L.OKTER} økter er gjort. ${L.testfase ? "Du kan ta neste med en gang." : "Du kan ta neste i morgen. Fly mens du venter: Kan du få flere stjerner?"}` : " I morgen kan du ta en ny."}`;
      $("opg-app").innerHTML = ""; knapper(["Til kartet", o.meny], ["Til hangaren", hangar, true]); $("rs-skole-tittel").focus();
    }
    $("rs-se-intro").onclick = o.intro; $("rs-se-hjem").onclick = o.hjem; if (L.testfase) $("rs-takt").textContent = "så mange økter du vil mens spillet testes";
    $("rs-skole-meny").onclick = o.meny;
    return { regler: R, h, laas, visStatus, hangar, logg, skole, ut, brenner: () => prov?.gruppe === "flamme" || Math.sin(o.T.tid * 0.9) > 0.1 };
  }
  window.DRAAPE_HANGAR = { lag };
})();
