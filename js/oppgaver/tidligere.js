// Tidligere eksamener i Fysikk 2 (fysikklab.no/oppgaver/eksamen): hele eksamenssett og flervalgsdrill.
// Lastes etter prove.js (OPPG_PROVE). Banken med enkeltoppgaver lenger ned på siden styres av eksamen.js.
//
// Hele sett åpnes på fysikklab.no/oppgaver/prove med de originale oppgavene og oppgavenumrene.
// Flervalgsdrillen trekker flervalg fra tidligere eksamener og begrepstestene i kapitlene eleven velger. Svaret sjekkes
// med en gang, og det første svaret teller. Ingenting lagres utenom valgene.
(function () {
  "use strict";
  const rot = document.getElementById("eks-tidligere");
  if (!rot || typeof OPPG === "undefined" || !window.OPPG_SIDE || !window.OPPG_PROVE) return;
  // Eldre lenker til eksamenssett (?k=e2~…) er flyttet til fysikklab.no/oppgaver/prove
  if (new URLSearchParams(location.search).get("k")) { location.replace("prove" + location.search); return; }
  const O = OPPG, S = OPPG_SIDE, P = OPPG_PROVE, esc = S.esc;
  const lagre = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bare denne økta */ } };
  const hent = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const tilfeldig = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const VALG = "fl-drill-valg";
  const kapitler = P.kapitler("f2");
  const KILDER = [["begge", "Tidligere eksamener og begrepstester"], ["udir", "Bare tidligere eksamener"], ["begrep", "Bare begrepstester"]];
  const ANTALL = [10, 20, 40];

  const sett = [...P.kilder()];
  rot.innerHTML = `<section class="opg-steg" aria-labelledby="eks-sett-h"><h2 id="eks-sett-h">Hele eksamenssett</h2>
      <p>Ta en hel eksamen på tid, med de originale oppgavene og oppgavenumrene. Del 1 er 2 timer uten hjelpemidler, og del 2 er 3 timer. Du får poeng og løsningsforslag når du har levert. Lærere kan skrive ut settet med løsningsforslag eller dele lenken.</p>
      <ul class="eks-settliste">${sett.map(([id, navn]) => `<li><strong>${esc(navn)}</strong>
        <span class="knapper"><a class="knapp liten" href="prove?k=${P.kodSett(id, true, true)}&amp;l=1">Hele eksamen</a> <a class="knapp liten lys" href="prove?k=${P.kodSett(id, true, false)}&amp;l=1">Del 1</a> <a class="knapp liten lys" href="prove?k=${P.kodSett(id, false, true)}&amp;l=1">Del 2</a></span></li>`).join("")}</ul>
      <p class="jk-dempet">Vil du heller ha et blandet sett fra flere eksamener? <a href="prove?forvalg=eksamen">Lag et eksamenssett</a>.</p>
    </section>
    <section class="opg-steg" aria-labelledby="eks-drill-h"><h2 id="eks-drill-h">Øv på flervalg</h2>
      <p>Flervalgsoppgaver fra tidligere eksamener og begrepstestene. Du får svaret med en gang og kan prøve igjen, men det første svaret teller.</p>
      <fieldset class="hd-kapitler"><legend class="hopp">Kapitler</legend>${kapitler.map((k) => {
        const n = P.flervalgPool("f2", [k], true, true), nb = n.b.get(k).length, nu = n.u.get(k).length;
        if (!nb && !nu) return "";
        return `<label><input type="checkbox" data-kap="${esc(k)}"> <span>${esc(k)}<small>${[nu ? `${nu} fra eksamener` : "", nb ? `${nb} begrepsspørsmål` : ""].filter(Boolean).join(" · ")}</small></span></label>`;
      }).join("")}
      <p class="hd-alle"><button type="button" class="opg-lenkeknapp" data-alle="1">Velg alle</button> <button type="button" class="opg-lenkeknapp" data-alle="0">Fjern alle</button></p></fieldset>
      <div class="opg-innst">
        <label>Spørsmål fra <select id="dr-kilde">${KILDER.map(([id, n]) => `<option value="${id}">${n}</option>`).join("")}</select></label>
        <label>Antall <select id="dr-antall">${ANTALL.map((n) => `<option value="${n}">${n}</option>`).join("")}<option value="0">Alle</option></select></label>
        <button type="button" class="knapp" id="dr-start">Start</button>
      </div>
      <p class="opg-melding" id="dr-melding" role="status"></p>
      <div id="dr-her"></div>
    </section>`;
  const $ = (s) => rot.querySelector(s);
  const v = { kap: kapitler, kilde: "begge", antall: 20, ...(hent(VALG) || {}) };
  for (const b of rot.querySelectorAll("[data-kap]")) b.checked = v.kap.includes(b.dataset.kap);
  $("#dr-kilde").value = v.kilde; if ($("#dr-kilde").selectedIndex < 0) $("#dr-kilde").value = "begge";
  $("#dr-antall").value = String(v.antall); if ($("#dr-antall").selectedIndex < 0) $("#dr-antall").value = "20";
  for (const k of rot.querySelectorAll("[data-alle]")) k.onclick = () => { for (const b of rot.querySelectorAll("[data-kap]")) b.checked = k.dataset.alle === "1"; };

  // Ett spørsmål (eller to som hører sammen) som en oppgave i visOppgave
  function somOppgave(pk) {
    if (pk.type === "begrep") return { mal: { tema: null, tittel: "Begrepsspørsmål · " + pk.kap, nivaa: 0 }, tekst: "", figur: "", deler: pk.deler.map((d) => ({ ...d, valg: true })) };
    return { mal: { tema: null, tittel: pk.kap, nivaa: 0 }, tekst: "", figur: "", deler: pk.deler };
  }
  function trekk() {
    const kap = [...rot.querySelectorAll("[data-kap]:checked")].map((b) => b.dataset.kap), kilde = $("#dr-kilde").value, antall = Number($("#dr-antall").value);
    lagre(VALG, { kap, kilde, antall });
    const pool = P.flervalgPool("f2", kap, kilde !== "udir", kilde !== "begrep");
    let alle = tilfeldig([...pool.b.values(), ...pool.u.values()].flat());
    if (antall) {
      // Fordelt på kapitlene: ett fra hvert kapittel om gangen
      const per = new Map(kap.map((k) => [k, alle.filter((y) => y.kap === k)])), ut = [];
      for (let i = 0; ut.length < antall && [...per.values()].some((l) => l.length); i++) { const l = per.get(kap[i % kap.length]); if (l && l.length) ut.push(l.shift()); }
      alle = ut;
    }
    return { kap, liste: alle.map((y) => y.x) };
  }
  function vis(liste) {
    const her = $("#dr-her"), res = liste.map(() => ({}));
    const punkter = liste.map((x) => P.lagPunkt(x)).filter(Boolean);
    let antall = 0;
    her.innerHTML = `<p class="opg-fremdrift" aria-live="polite"><span class="opg-fremdrift-tekst"></span><span class="opg-fremdrift-linje"><span></span></span></p><div class="dr-liste"></div><div class="dr-slutt"></div>`;
    const ol = her.querySelector(".dr-liste");
    function oppdater() {
      const svart = res.reduce((n, r) => n + Object.keys(r).length, 0), riktig = res.reduce((n, r) => n + Object.values(r).filter(Boolean).length, 0);
      her.querySelector(".opg-fremdrift-tekst").textContent = `${riktig} riktige på første forsøk av ${svart} besvart (${antall} i alt)`;
      her.querySelector(".opg-fremdrift-linje span").style.width = (100 * svart) / Math.max(1, antall) + "%";
      const slutt = her.querySelector(".dr-slutt");
      if (svart < antall) { slutt.innerHTML = ""; return; }
      const perKap = new Map();
      punkter.forEach((pk, i) => pk.deler.forEach((_, j) => { const k = perKap.get(pk.kap) || [0, 0]; k[0] += res[i][j] ? 1 : 0; k[1]++; perKap.set(pk.kap, k); }));
      const gale = liste.filter((_, i) => Object.values(res[i]).some((r) => !r));
      slutt.innerHTML = `<div class="hd-boks"><h3>Ferdig: ${riktig} av ${antall} riktige på første forsøk</h3>
        <table class="hd-kap"><caption>Per kapittel</caption><tbody>${[...perKap].sort((a, b) => kapitler.indexOf(a[0]) - kapitler.indexOf(b[0])).map(([k, [r, n]]) => `<tr><th scope="row">${esc(k)}</th><td>${r} av ${n}</td><td><span class="hd-stolpe"><span style="width:${(100 * r) / n}%"></span></span></td></tr>`).join("")}</tbody></table>
        <p class="knapper">${gale.length ? '<button type="button" class="knapp" id="dr-gale">Ta de gale på nytt</button> ' : ""}<button type="button" class="knapp lys" id="dr-ny">Nye spørsmål</button></p></div>`;
      if (gale.length) slutt.querySelector("#dr-gale").onclick = () => { vis(gale); her.scrollIntoView({ behavior: "smooth", block: "start" }); };
      slutt.querySelector("#dr-ny").onclick = () => start();
    }
    punkter.forEach((pk, i) => {
      const o = somOppgave(pk);
      antall += o.deler.length;
      const kilde = document.createElement("div");
      kilde.innerHTML = P.kildeHtml(pk);
      ol.append(...kilde.childNodes, S.visOppgave(o, {
        nr: i + 1, losning: true,
        endret(j, st) {
          if (j in res[i] || !st.valgt || !st.valgt.length) return;
          const d = o.deler[j], a = d.alternativer && d.alternativer[st.valgt[0]];
          res[i][j] = !!(a && a.riktig);
          oppdater();
        },
      }));
    });
    oppdater();
  }
  function start() {
    const m = $("#dr-melding");
    const { kap, liste } = trekk();
    m.className = "opg-melding feil";
    if (!kap.length) { m.textContent = "Kryss av minst ett kapittel."; return; }
    if (!liste.length) { m.textContent = "Fant ingen flervalgsoppgaver i kapitlene du har valgt."; return; }
    m.textContent = ""; m.className = "opg-melding";
    vis(liste);
    $("#dr-her").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("#dr-start").onclick = start;
})();
