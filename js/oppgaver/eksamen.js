// Tidligere eksamener i Fysikk 2 (fysikklab.no/oppgaver/eksamen): banken med enkeltoppgaver under hele sett og flervalgsdrill.
// Lastes etter motoren, eksamen-f2.js og side.js. Hele sett og flervalgsdrillen styres av tidligere.js, og prøvene av prove.js (oppgaver/prove).
//
// Eleven filtrerer på kapittel, oppgavetype og del, og åpner én oppgave om gangen. Oppgaven vises med visOppgave
// fra side.js: regnesvar sjekkes med en gang, og forklaringer vurderes mot rettemanualen.
// Adressen ?o=id.frø (frø i base 36) gir samme oppgave med samme tall. Svarene lagres bare i nettleseren.
(function () {
  "use strict";
  const rot = document.getElementById("eks-bank");
  if (!rot || typeof OPPG === "undefined" || !window.OPPG_SIDE) return;
  const O = OPPG, S = OPPG_SIDE, esc = S.esc;
  const lagre = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bare denne økta */ } };
  const hent = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const TYPER = { flervalg: "Flervalg", regning: "Regning", forklaring: "Forklar og drøft", data: "Forsøksdata", programmering: "Programmering" };
  const FILTER = "fl-eksamen-filter";
  const maler = O.eksamensoppgaver();
  const kapitler = [...new Set(O.temaer.filter((t) => t.fag === "f2").map((t) => t.kapittel))].filter((k) => maler.some((m) => m.eksamen.kap.includes(k)));
  // Poengene til en oppgave (de samme for alle tall)
  // Kildene: oppgaver laget for fysikklab.no ("egen") og tidligere eksamener (kilde i eksamen-udir.js)
  const kildeAv = (m) => m.eksamen.kilde || "egen";
  const KILDER = [["egen", "Laget for fysikklab.no"], ...new Map(maler.filter((m) => m.eksamen.kilde).map((m) => [m.eksamen.kilde, m.eksamen.kildenavn]))];
  const poeng = new Map(maler.map((m) => { try { return [m.id, O.lag(m.id, 1).deler.reduce((a, d) => a + S.delPoeng(d), 0)]; } catch (e) { return [m.id, 0]; } }));

  rot.innerHTML = `<h2 id="eks-bank-h">Enkeltoppgaver</h2>
    <p>Øv på én eksamensoppgave om gangen. Regnesvarene sjekkes med en gang, og forklaringene vurderer du selv mot rettemanualen. Hver gang du trykker «Nye tall», får du nye verdier.</p>
    <form class="opg-kontroller eks-filter" aria-label="Filtrer oppgavene">
      <label>Kapittel <select id="eks-kap"><option value="">Alle kapitler</option>${kapitler.map((k) => `<option>${esc(k)}</option>`).join("")}</select></label>
      <label>Type <select id="eks-type"><option value="">Alle typer</option>${Object.entries(TYPER).map(([id, n]) => `<option value="${id}">${n}</option>`).join("")}</select></label>
      <label>Kilde <select id="eks-kilde"><option value="">Alle kilder</option>${KILDER.map(([id, n]) => `<option value="${id}">${esc(n)}</option>`).join("")}</select></label>
      <label>Del <select id="eks-del"><option value="">Begge deler</option><option value="1">Del 1 (uten hjelpemidler)</option><option value="2">Del 2 (med hjelpemidler)</option></select></label>
    </form>
    <div id="eks-her"></div>
    <p class="jk-dempet" id="eks-antall" aria-live="polite"></p>
    <ul class="eks-liste" aria-labelledby="eks-bank-h"></ul>`;
  const $ = (s) => rot.querySelector(s);
  const kapSel = $("#eks-kap"), typeSel = $("#eks-type"), delSel = $("#eks-del"), kildeSel = $("#eks-kilde"), her = $("#eks-her");
  const f = hent(FILTER) || {};
  kapSel.value = f.kap || ""; typeSel.value = f.type || ""; delSel.value = f.del || ""; kildeSel.value = f.kilde || "";
  if (kildeSel.selectedIndex < 0) kildeSel.value = "";

  function liste() {
    lagre(FILTER, { kap: kapSel.value, type: typeSel.value, del: delSel.value, kilde: kildeSel.value });
    const valgt = maler.filter((m) => (!kapSel.value || m.eksamen.kap.includes(kapSel.value)) && (!typeSel.value || m.eksamen.typer.includes(typeSel.value))
      && (!delSel.value || String(m.eksamen.del) === delSel.value) && (!kildeSel.value || kildeAv(m) === kildeSel.value))
      .sort((a, b) => KILDER.findIndex(([k]) => k === kildeAv(a)) - KILDER.findIndex(([k]) => k === kildeAv(b))
        || (a.eksamen.nr || 0) - (b.eksamen.nr || 0) || a.eksamen.del - b.eksamen.del || kapitler.indexOf(a.eksamen.kap[0]) - kapitler.indexOf(b.eksamen.kap[0]));
    $("#eks-antall").textContent = valgt.length ? `${valgt.length} ${valgt.length === 1 ? "oppgave" : "oppgaver"}` : "Ingen oppgaver passer med filteret.";
    $(".eks-liste").innerHTML = valgt.map((m) => `<li><button type="button" class="eks-kort" data-id="${esc(m.id)}">
        <span class="eks-tittel">${esc(m.tittel)}</span>
        <span class="eks-info">${m.eksamen.flervalg ? "Alle kapitler" : esc(m.eksamen.kap.join(" + "))}</span>
        <span class="eks-merker"><span class="opg-niva">Del ${m.eksamen.del}</span><span class="opg-niva">${S.poengTekst(poeng.get(m.id))} poeng</span>${m.eksamen.typer.filter((t) => t !== "regning").map((t) => `<span class="eks-type">${TYPER[t]}</span>`).join("")}</span>
      </button></li>`).join("");
    for (const b of rot.querySelectorAll(".eks-kort")) b.onclick = () => { vis(b.dataset.id, O.nyttFro()); her.scrollIntoView({ behavior: "smooth", block: "start" }); };
  }

  // Én oppgave øverst i banken, med knapper for nye tall og for å lukke
  function vis(id, fro) {
    const m = O.hentMal(id);
    if (!m || !m.eksamen) return;
    const o = O.lag(id, fro, "regne"), N = `fl-eksamen-o-${id}.${fro.toString(36)}`;
    const lagret = hent(N) || {};
    const boks = document.createElement("div");
    boks.className = "eks-apen";
    boks.innerHTML = `<p class="knapper">${m.eksamen.kilde ? "" : '<button type="button" class="knapp" id="eks-nye">Nye tall</button> '}<button type="button" class="knapp lys" id="eks-lukk">Tilbake til oversikten</button>
      <a class="knapp lys" href="../opplegg/formelsamling" target="_blank" rel="noopener">Formelsamlingen</a></p>
      <p class="jk-dempet">${m.eksamen.del === 1 ? "Del 1: løs oppgaven uten hjelpemidler." : "Del 2: du kan bruke formelsamling og kalkulator."} ${S.konstanter}</p>${m.eksamen.kilde ? `<p class="jk-dempet eks-kilde">Kilde: ${esc(m.eksamen.kildenavn)} i Fysikk 2 (REA3039), oppgave ${m.eksamen.nr}, Utdanningsdirektoratet. Figurene er tegnet på nytt, og løsningsforslaget og rettemanualen er laget for fysikklab.no.</p>` : ""}`;
    boks.append(S.visOppgave(o, { losning: true, lagret, endret(j, t) { const a = hent(N) || {}; a[j] = t; lagre(N, a); } }));
    const temaer = m.eksamen.temaer.map((t) => S.tema(t)).filter(Boolean);
    if (temaer.length) {
      const p = document.createElement("p");
      p.className = "jk-dempet";
      p.innerHTML = "Øv mer på temaene: " + temaer.map((t) => `<a href="${esc(t.id)}">${esc(t.navn.toLowerCase())}</a>`).join(" · ");
      boks.append(p);
    }
    her.replaceChildren(boks);
    if ($("#eks-nye")) $("#eks-nye").onclick = () => vis(id, O.nyttFro());
    $("#eks-lukk").onclick = () => { her.replaceChildren(); const u = new URL(location.href); u.searchParams.delete("o"); history.replaceState(null, "", u); };
    const u = new URL(location.href);
    u.searchParams.set("o", `${id}.${fro.toString(36)}`);
    history.replaceState(null, "", u);
  }

  kapSel.onchange = typeSel.onchange = delSel.onchange = kildeSel.onchange = liste;
  liste();
  const [id, fro] = (new URLSearchParams(location.search).get("o") || "").split(".");
  if (O.hentMal(id) && O.hentMal(id).eksamen && parseInt(fro, 36) > 0) { vis(id, parseInt(fro, 36)); if (!new URLSearchParams(location.search).get("k")) rot.scrollIntoView(); }
})();
