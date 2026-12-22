// Oppgavegeneratoren på fysikklab.no/oppgaver: sidene. Motoren og malene er lastet før (motor.js, f1-*.js).
// Tre modi, valgt med data-modus på #opg-app:
//   ov      temasidene: én oppgave om gangen med nye tall, valg av oppgavetype, nivå og svarform
//   laerer  generatoren: velg oppgaver, se settet, skriv ut oppgaver og løsningsforslag, del en lenke
//   sett    elevsiden for et delt sett (oppgaver/sett?k=...)
//   prove   lag prøve (heldagsprøve og eksamen): styres av js/oppgaver/prove.js, som bruker hjelpefunksjonene i OPPG_SIDE
//   tidligere  tidligere eksamener: styres av js/oppgaver/tidligere.js og eksamen.js
// Et sett ligger i lenken (k), kodet med OPPG.kodSett i motor.js. Variant 1 bruker frøet, variant n bruker bland(frø, n).
(function () {
  "use strict";
  const app = document.getElementById("opg-app");
  if (!app || typeof OPPG === "undefined") return;
  const O = OPPG;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const tema = (id) => O.temaer.find((t) => t.id === id);
  const FAGNAVN = { f1: "Fysikk 1", f2: "Fysikk 2" };
  const malerI = (tid) => O.maler().filter((m) => m.tema === tid);
  const BOKSTAV = "ABCDEFGH";
  const lagre = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bare denne økta */ } };
  const hent = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const variantFro = (fro, v) => (v > 1 ? O.bland(fro, v) : fro);
  const variantNavn = (v, n) => (n <= 2 ? BOKSTAV[v - 1] : String(v));

  // ---------- Sett i lenken ----------
  const kod = O.kodSett, dekod = O.dekodSett;
  function settLenke(k, side) {
    const u = new URL(side, location.href);
    u.search = "?k=" + k;
    u.pathname = u.pathname.replace(/\.html$/, "");
    if (u.protocol === "file:" || /^(localhost|127\.)/.test(u.hostname)) return "https://fysikklab.no/oppgaver/" + side.replace(/\.html$/, "") + u.search;
    return u.href;
  }

  // ---------- Én oppgave på nettet ----------
  const ENHET_VALG = '<option value="">enhet</option>' + O.ENHETER.map((e) => `<option value="${esc(e)}">${e === "ingen enhet" ? "(ingen enhet)" : esc(e)}</option>`).join("");
  const PREFIKS_VALG = O.PREFIKSER.map((p) => `<option value="${p}">${p || "–"}</option>`).join("");
  let teller = 0;

  // Viser oppgaven o i et element. valg: { nr, losning (vis knappen), lagret: { delnr: tilstand }, endret(delnr, tilstand) }
  function visOppgave(o, valg = {}) {
    o = udirFigur(o);
    const el = document.createElement("article");
    el.className = "opg";
    const t = tema(o.mal.tema);
        // Uten tema og nivå (for eksempel et begrepsspørsmål i heldagsprøven) vises bare tittelen
    const eks = o.mal.eksamen;
    const hode = [t ? esc(t.navn) : "", esc(o.mal.tittel), eks ? esc(eks.kap.join(" + ")) : ""].filter(Boolean).join(" · ");
    const merke = eks ? `<span class="opg-niva">${poengTekst(o.deler.reduce((a, d) => a + delPoeng(d), 0))} poeng</span>`
      : o.mal.nivaa ? `<span class="opg-niva" title="Nivå ${o.mal.nivaa} av 3">Nivå ${o.mal.nivaa}</span>` : "";
    el.innerHTML = `<p class="opg-hode"><span>${valg.nr ? `<strong>Oppgave ${valg.nr}</strong> · ` : ""}${hode}</span>${merke}</p>
      ${tekstHtml(o)}
      <ol class="opg-deler"></ol>`;
    const liste = el.querySelector(".opg-deler");
    o.deler.forEach((d, j) => {
      const id = "opg" + ++teller;
      const li = document.createElement("li");
      li.className = "opg-del";
      const flervalg = !!d.alternativer;
      if (d.forklar) { li.innerHTML = forklarHtml(d, id, eks); liste.append(li); forklarDel(li, d, j, valg); return; }
      li.innerHTML = `${delHtml(d, `<p class="opg-sp">${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}${eks ? ` <span class="hd-delpoeng">(${poengTekst(delPoeng(d))} p)</span>` : ""}</p>`)}
        ${flervalg ? `<div class="opg-alternativer${altKlasse(d)}" role="group" aria-label="Svaralternativer">${altHode(d)}${d.alternativer.map((a, i) => `<button type="button" class="opg-alt" data-i="${i}"><span class="opg-alt-b">${BOKSTAV[i]}</span> <span class="opg-alt-t">${altTekst(d, a)}</span></button>`).join("")}</div>`
        : `<form class="opg-svar" novalidate>
            <label for="${id}" class="opg-sym">${d.symbol} =</label>
            <input id="${id}" class="opg-tall" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="${id}-m">
            <select class="opg-prefiks" aria-label="Prefiks" title="Prefiks">${PREFIKS_VALG}</select>
            <select class="opg-enhet" aria-label="Enhet" title="Enhet">${ENHET_VALG}</select>
            <button type="submit" class="knapp liten">Sjekk</button>
          </form>`}
        <p class="opg-melding" id="${id}-m" role="status" aria-live="polite"></p>
        <p class="opg-hjelp">${d.hint ? '<button type="button" class="opg-lenkeknapp" data-g="hint">Vis hint</button>' : ""}${valg.losning !== false && !d.valg ? '<button type="button" class="opg-lenkeknapp" data-g="losning">Vis løsningsforslag</button>' : ""}${valg.losning !== false && d.valg && d.forklaring ? '<button type="button" class="opg-lenkeknapp" data-g="losning">Vis forklaring</button>' : ""}</p>
        ${d.hint ? `<p class="opg-hint" hidden><strong>Hint:</strong> ${d.hint}</p>` : ""}
        <div class="opg-losning" hidden>${d.valg ? `<p>${d.forklaring || ""}</p>` : `<ol>${(d.losning || []).map((s) => `<li>${s}</li>`).join("")}</ol><p><strong>Svar:</strong> ${O.fasitTekst(d)}</p>`}</div>`;
      liste.append(li);
      const melding = li.querySelector(".opg-melding");
      const vis = (status, tekst) => {
        li.classList.remove("riktig", "feil", "delvis", "ugyldig");
        if (status) li.classList.add(status);
        // Meldingene kommer fra malene og motoren (aldri fra det eleven skriver), og kan ha <sub> og <sup>
        melding.innerHTML = tekst || "";
      };
      for (const k of li.querySelectorAll("[data-g]")) k.onclick = () => {
        const mål = li.querySelector(k.dataset.g === "hint" ? ".opg-hint" : ".opg-losning");
        mål.hidden = !mål.hidden;
        k.setAttribute("aria-expanded", String(!mål.hidden));
      };
      const lagret = valg.lagret && valg.lagret[j];
      if (flervalg) {
        const knapper = [...li.querySelectorAll(".opg-alt")];
        const velg = (i, stille) => {
          const a = d.alternativer[i];
          knapper[i].classList.add(a.riktig ? "riktig" : "feil");
          if (a.riktig) knapper.forEach((b) => (b.disabled = true));
          vis(a.riktig ? "riktig" : "feil", a.riktig ? (d.valg && d.forklaring ? "Riktig! " + d.forklaring : "Riktig!") : (a.melding || "Ikke riktig. Prøv igjen."));
          if (!stille && valg.endret) valg.endret(j, { status: a.riktig ? "riktig" : "feil", valgt: [...(lagret?.valgt || []), i] });
        };
        knapper.forEach((b, i) => (b.onclick = () => velg(i)));
        if (lagret && lagret.valgt) lagret.valgt.forEach((i) => d.alternativer[i] && velg(i, true));
      } else {
        const f = li.querySelector("form");
        const inn = () => ({ tekst: f.querySelector(".opg-tall").value, prefiks: f.querySelector(".opg-prefiks").value, enhet: f.querySelector(".opg-enhet").value });
        let forsok = 0;
        const sjekk = (stille) => {
          const s = O.sjekk(d, inn());
          vis(s.status, s.melding);
          if (s.status === "feil" && ++forsok >= 2 && d.hint && !stille) li.querySelector(".opg-hint").hidden = false;
          if (!stille && valg.endret && s.status !== "ugyldig") valg.endret(j, { status: s.status, ...inn() });
        };
        f.onsubmit = (e) => { e.preventDefault(); sjekk(false); };
        if (lagret && lagret.tekst !== undefined) {
          f.querySelector(".opg-tall").value = lagret.tekst;
          f.querySelector(".opg-prefiks").value = lagret.prefiks || "";
          f.querySelector(".opg-enhet").value = lagret.enhet || "";
          sjekk(true);
        }
      }
    });
    return el;
  }

  // Oppgaveteksten med figur og eventuell datatabell (o.data), og teksten foran en deloppgave (d.ingress)
  const tekstHtml = (o) => (o.tekst || o.figur || o.data ? `<div class="opg-tekst">${o.figur ? `<figure class="opg-figur">${o.figur}</figure>` : ""}${o.tekst ? `<p>${o.tekst}</p>` : ""}${o.data || ""}</div>` : "");
  // Ingressen kan inneholde blokker (kode, sitat), så den står i en div. d.figur er en figur til deloppgaven.
  const ingressHtml = (d) => (d.ingress ? `<div class="opg-ingress">${d.ingress}</div>` : "") + (d.figur ? `<figure class="opg-figur opg-delfigur">${d.figur}</figure>` : "");
  // Flervalg settes opp som på Udirs eksamener: spørsmålsteksten, så figur og programkode, og til slutt alternativene.
  // Tekst og sitater i ingressen blir stående foran spørsmålet, for spørsmålet kan vise til dem («se utklippet over»).
  const blokkEtter = (d) => !!(d.alternativer && d.ingress && /^\s*<(svg|figure|pre|div|table)/.test(d.ingress));
  // Alternativer som alle er figurer, står i et rutenett på 2 × 2 med store figurer (klassen legges til opg-alternativer)
  const rutenett = (d) => (d.alternativer && d.alternativer.length && d.alternativer.every((a) => /<svg/.test(a.tekst)) ? " rutenett" : "");
  // Svar i to deler (d.kolonner er overskriftene, delene er skilt med « · ») står i en tabell som hos Udir
  const kolonneDeler = (d, a) => {
    if (!d.kolonner) return null;
    const x = a.tekst.split(" · ");
    return x.length === d.kolonner.length ? x : null;
  };
  const harKolonner = (d) => !!(d.alternativer && d.kolonner && d.alternativer.every((a) => kolonneDeler(d, a)));
  const altKlasse = (d) => rutenett(d) || (harKolonner(d) ? " kolonner" : "");
  const altTekst = (d, a) => (harKolonner(d) ? kolonneDeler(d, a).map((x, k) => `<span class="opg-kol"><span class="hopp">${d.kolonner[k]}: </span>${x}</span>`).join("") : a.tekst);
  const altHode = (d) => (harKolonner(d) ? `<div class="opg-kolhode" aria-hidden="true"><span class="opg-alt-b">A</span> <span class="opg-alt-t">${d.kolonner.map((h) => `<span class="opg-kol">${h}</span>`).join("")}</span></div>` : "");
  // En liten figur står til høyre for spørsmålet og alternativene, som hos Udir. De bredeste (over 340) blir for små der og står mellom dem.
  // Er alternativene figurer, trenger de hele bredden. Da står bare en ganske liten figur til høyre for spørsmålet.
  const vedSiden = (d) => {
    if (!d.alternativer || !d.figur) return false;
    const b = d.figur.match(/^\s*<svg[^>]*?\swidth="(\d+(?:\.\d+)?)"/);
    return !!b && +b[1] <= (rutenett(d) ? 120 : 340);
  };
  // En oppgave med bare ett flervalgsspørsmål: figuren til oppgaven flyttes ned mellom spørsmålet og alternativene,
  // som på Udirs eksamener. Har oppgaven flere deloppgaver, hører figuren til alle og blir stående øverst.
  function udirFigur(o) {
    const d = o.deler.length === 1 && o.deler[0];
    if (!o.figur || !d || !d.alternativer || d.figur) return o;
    return { ...o, figur: "", deler: [{ ...d, figur: o.figur }] };
  }
  function delHtml(d, sp) {
    if (!d.alternativer) return ingressHtml(d) + sp;
    const ingress = d.ingress ? `<div class="opg-ingress${blokkEtter(d) ? " blokk" : ""}">${d.ingress}</div>` : "";
    if (vedSiden(d)) return `<figure class="opg-figur opg-delfigur ved">${d.figur}</figure>` + (blokkEtter(d) ? sp + ingress : ingress + sp);
    const figur = d.figur ? `<figure class="opg-figur opg-delfigur">${d.figur}</figure>` : "";
    return blokkEtter(d) ? sp + figur + ingress : ingress + sp + figur;
  }

  // ---------- Forklar, vis at og programmering: egenvurdering ----------
  // Eleven skriver svaret, åpner løsningsforslaget og krysser av for punktene i rettemanualen som svaret har med.
  const poengTekst = (p) => String(Math.round(p * 100) / 100).replace(".", ",");
  const punktSum = (d) => d.punkter.reduce((a, [, p]) => a + p, 0);
  // Poengene for en del: oppgitt i malen, ellers summen av punktene (forklar) eller 1
  const delPoeng = (d) => (d.poeng != null ? d.poeng : d.forklar ? punktSum(d) : 1);
  // Andelen av poengene eleven har krysset av for (0–1)
  const kryssAndel = (d, kryss) => (kryss || []).reduce((a, i) => a + (d.punkter[i] ? d.punkter[i][1] : 0), 0) / Math.max(1e-9, punktSum(d));
  function punktListe(d, kryss, navn) {
    return `<fieldset class="opg-punkter"><legend>Kryss av for det svaret ditt har med</legend>${d.punkter.map(([tekst, p], i) =>
      `<label><input type="checkbox" name="${navn}" value="${i}"${(kryss || []).includes(i) ? " checked" : ""}> <span>${tekst} <small>(${poengTekst(p)} p)</small></span></label>`).join("")}</fieldset>`;
  }
  function forklarHtml(d, id, eks) {
    return `${delHtml(d, `<p class="opg-sp">${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}${eks ? ` <span class="hd-delpoeng">(${poengTekst(delPoeng(d))} p)</span>` : ""}</p>`)}
      <label class="hopp" for="${id}">Svaret ditt</label>
      <textarea id="${id}" class="opg-tekstsvar" rows="4" placeholder="Skriv svaret ditt her. Det lagres bare i nettleseren." spellcheck="false"></textarea>
      <p class="opg-hjelp"><button type="button" class="knapp liten lys" data-g="vurder">Se løsningsforslaget og vurder svaret</button></p>
      <div class="opg-vurdering" hidden>
        <div class="opg-losning"><ol>${(d.losning || []).map((x) => `<li>${x}</li>`).join("")}</ol></div>
        ${punktListe(d, [], id + "-p")}
        <p class="opg-melding" role="status" aria-live="polite"></p>
      </div>`;
  }
  function forklarDel(li, d, j, valg) {
    const felt = li.querySelector("textarea"), boks = li.querySelector(".opg-vurdering"), melding = li.querySelector(".opg-melding");
    const lagret = (valg.lagret && valg.lagret[j]) || {};
    let status = lagret.status || "";
    felt.value = lagret.tekst || "";
    if (valg.losning === false) li.querySelector("[data-g=vurder]").hidden = true;
    const kryss = () => [...li.querySelectorAll(".opg-punkter input:checked")].map((x) => Number(x.value));
    const vis = (stille) => {
      const a = kryssAndel(d, kryss()), p = a * delPoeng(d);
      status = a >= 0.999 ? "riktig" : a > 0 ? "delvis" : "feil";
      li.classList.remove("riktig", "feil", "delvis");
      li.classList.add(status);
      melding.textContent = `${poengTekst(p)} av ${poengTekst(delPoeng(d))} poeng etter din egen vurdering.`;
      if (!stille && valg.endret) valg.endret(j, { status, tekst: felt.value, kryss: kryss(), vurdert: true });
    };
    const apne = () => { boks.hidden = false; li.querySelector("[data-g=vurder]").setAttribute("aria-expanded", "true"); };
    li.querySelector("[data-g=vurder]").onclick = () => { if (boks.hidden) { apne(); vis(false); } else boks.hidden = true; };
    for (const x of li.querySelectorAll(".opg-punkter input")) x.onchange = () => vis(false);
    felt.addEventListener("input", () => { if (valg.endret) valg.endret(j, { status: boks.hidden ? "" : status, tekst: felt.value, kryss: kryss(), vurdert: !boks.hidden }); });
    if (lagret.vurdert) { for (const i of lagret.kryss || []) { const x = li.querySelector(`.opg-punkter input[value="${i}"]`); if (x) x.checked = true; } apne(); vis(true); }
  }

  // ---------- Temasidene: øv ----------
  function ov() {
    const t = tema(app.dataset.tema);
    const maler = malerI(t.id);
    const p = new URLSearchParams(location.search);
    app.innerHTML = `<form class="opg-kontroller" aria-label="Velg oppgave">
        <label>Oppgave <select id="opg-mal"><option value="">Tilfeldig i temaet</option>${maler.map((m) => `<option value="${m.id}">${esc(m.tittel)} (nivå ${m.nivaa})</option>`).join("")}</select></label>
        <label>Nivå <select id="opg-nivaa"><option value="">Alle</option><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
        <label class="opg-avkrysning"><input type="checkbox" id="opg-flervalg"> Vis svaralternativer</label>
        <button type="submit" class="knapp">Ny oppgave</button>
      </form>
      <div id="opg-her"></div>`;
    const her = app.querySelector("#opg-her"), velgMal = app.querySelector("#opg-mal"), velgNiva = app.querySelector("#opg-nivaa"), fv = app.querySelector("#opg-flervalg");
    let forrige = null;
    function ny(id, fro) {
      if (!id) {
        let kand = maler.filter((m) => !velgNiva.value || String(m.nivaa) === velgNiva.value);
        if (!kand.length) kand = maler;
        if (kand.length > 1) kand = kand.filter((m) => m.id !== forrige);
        id = kand[Math.floor(Math.random() * kand.length)].id;
      }
      forrige = id;
      fro = fro || O.nyttFro();
      const o = O.lag(id, fro, fv.checked ? "flervalg" : "regne");
      her.replaceChildren(visOppgave(o));
      const u = new URL(location.href);
      u.searchParams.set("o", `${id}.${fro.toString(36)}${fv.checked ? ".f" : ""}`);
      history.replaceState(null, "", u);
    }
    app.querySelector("form").onsubmit = (e) => { e.preventDefault(); ny(velgMal.value); her.querySelector("input, .opg-alt")?.focus(); };
    velgMal.onchange = () => ny(velgMal.value);
    fv.onchange = () => { const [id, f] = (new URL(location.href).searchParams.get("o") || "").split("."); ny(id, parseInt(f, 36)); };
    const [id, fro, f] = (p.get("o") || "").split(".");
    if (O.hentMal(id) && O.hentMal(id).tema === t.id && parseInt(fro, 36) > 0) { fv.checked = f === "f"; ny(id, parseInt(fro, 36)); }
    else ny("");
  }

  // ---------- Utskrift ----------
  const UTSKRIFT_CSS = `@page { size: A4; margin: 16mm 16mm 18mm; }
    body { font: 10.5pt/1.45 Charter, "Iowan Old Style", Georgia, serif; color: #000; margin: 0; }
    h1 { font-size: 17pt; margin: 0 0 2mm; } h2 { font-size: 13pt; margin: 6mm 0 2mm; }
    .topp { display: flex; justify-content: space-between; gap: 8mm; align-items: baseline; border-bottom: 1px solid #000; padding-bottom: 2mm; margin-bottom: 4mm; }
    .topp span { font-family: system-ui, sans-serif; font-size: 9pt; }
    .info { font-family: system-ui, sans-serif; font-size: 9pt; color: #333; margin: 0 0 4mm; }
    .opg { break-inside: avoid; margin: 0 0 5mm; display: flow-root; }
    .opg h3 { font-size: 11pt; margin: 0 0 1mm; font-family: system-ui, sans-serif; }
    .opg h3 span { font-weight: normal; color: #444; font-size: 9pt; }
    .opg p { margin: 0 0 1.5mm; }
    figure { float: right; width: 62mm; margin: 0 0 2mm 5mm; }
    figure svg { width: 100%; height: auto; color: #000; }
    ol.deler { margin: 1mm 0 0; padding: 0; list-style: none; }
    ol.deler > li { margin: 0 0 2mm; } ol.deler > li:has(> .altliste, > .alttabell) { margin-bottom: 10mm; }
    .alt { display: block; margin: 0.6mm 0 0 6mm; }
    .plass { height: 18mm; }
    .poeng { font-family: system-ui, sans-serif; font-size: 8.5pt; color: #444; white-space: nowrap; }
    .svar { margin-top: 1mm; }
    .losning ol { margin: 0.5mm 0 1mm 5mm; padding-left: 4mm; }
    .losning li { margin: 0; }
    .losning li:has(mfrac) { margin: 1mm 0; }
    table { border-collapse: collapse; font-family: system-ui, sans-serif; font-size: 8.5pt; width: 100%; }
    th, td { border: 1px solid #999; padding: 1mm 1.5mm; text-align: left; vertical-align: top; }
    table.opg-data { width: auto; margin: 1mm 0 2mm; } table.opg-data td { text-align: right; }
    pre { font: 8pt/1.35 ui-monospace, Menlo, Consolas, monospace; white-space: pre-wrap; margin: 1mm 0; padding: 1.5mm 2mm; border: 1px solid #bbb; }
    .opg-ingress { margin: 1mm 0; } .opg-ingress > svg:only-of-type { display: block; } .opg-delfigur { float: none; width: auto; margin: 1mm 0; } .opg-delfigur svg { width: auto; max-width: 100mm; max-height: 60mm; }
    math { font-family: "STIX Two Math", "Cambria Math", "Latin Modern Math", math; font-size: 1.1em; } .kn { color: #777; margin-right: 2mm; } blockquote { margin: 1mm 0 1mm 4mm; padding-left: 2mm; border-left: 2px solid #999; }
    .alt svg { width: 22mm; height: auto; vertical-align: middle; }
    .altliste { margin: 1mm 0 0; break-inside: avoid; } .opg-ingress.blokk { clear: both; } .opg-fig { overflow: visible; } .ved ~ .opg-ingress blockquote { display: flow-root; } .altliste .alt { display: flex; gap: 3mm; align-items: baseline; margin: 0.6mm 0 0 6mm; }
    .altliste.rutenett { clear: both; display: grid; grid-template-columns: 1fr 1fr; gap: 4mm 8mm; margin: 2mm 0 0 6mm; }
    .altliste.rutenett .alt { display: flex; align-items: flex-start; gap: 2.5mm; margin: 0; }
    .altliste.rutenett .alt-b { font-weight: 700; } .altliste.rutenett .alt-t { flex: 1; } .altliste.rutenett .alt svg { width: 100%; max-width: 72mm; max-height: 46mm; height: auto; vertical-align: top; }
    ol.deler > li { display: flow-root; } .opg-delfigur.ved { float: right; margin: 0 0 2mm 6mm; } .opg-delfigur.ved svg { max-width: 62mm; max-height: 52mm; } .opg-delfigur.ved:has(~ .rutenett) svg { max-width: 32mm; }
    .altliste .alt:has(math) { margin-top: 3mm; }
    table.alttabell { width: auto; margin: 1.5mm 0 0 6mm; font: inherit; break-inside: avoid; }
    .alttabell th, .alttabell td { border: 0; border-bottom: 0.6pt solid #888; padding: 1mm 7mm 1mm 0; text-align: left; vertical-align: middle; }
    .alttabell th { font-weight: normal; vertical-align: bottom; max-width: 62mm; } .alttabell td.alt-b { padding-right: 4mm; }
    .opg-merknad { display: block; font-size: 9pt; font-style: italic; color: #333; margin-top: 1mm; } ul.punkter { margin: 0.5mm 0 1mm 5mm; padding-left: 4mm; }
    .opg.eks { break-inside: auto; } .opg h3, h2, .opg-ingress { break-after: avoid; } ol.deler > li > p:not(:last-child) { break-after: avoid; }
    ol.deler > li { break-inside: avoid; } .opg-intro { display: flow-root; break-inside: avoid; break-after: avoid; } .opg-delfigur { break-inside: avoid; break-after: avoid; }
    .ny-side { break-before: page; }
    .nuk { white-space: nowrap; } .nuk > span { display: inline-flex; flex-direction: column; align-items: flex-end; vertical-align: 0.42em; font-size: 0.68em; line-height: 1.05; margin-right: 0.08em; }
    .bunn { font-family: system-ui, sans-serif; font-size: 8pt; color: #555; margin-top: 4mm; }`;
  function utskrift(tittel, kropp) {
    return `<!doctype html><html lang="nb"><head><meta charset="utf-8"><title>${esc(tittel)}</title><style>${UTSKRIFT_CSS}</style></head><body>${kropp}</body></html>`;
  }
  function skriv(html) {
    const ramme = document.createElement("iframe");
    ramme.setAttribute("aria-hidden", "true");
    ramme.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    document.body.append(ramme);
    const gammel = document.title;
    ramme.onload = () => {
      const w = ramme.contentWindow;
      w.addEventListener("afterprint", () => { document.title = gammel; setTimeout(() => ramme.remove(), 1000); });
      setTimeout(() => { document.title = w.document.title; w.focus(); w.print(); setTimeout(() => { document.title = gammel; }, 3000); }, 300);
    };
    ramme.srcdoc = html;
  }
  const lagVariant = (sett, v) => sett.oppg.map((x) => O.lag(x.id, variantFro(x.fro, v), x.type));
  const konstanter = "Bruk g = 9,81 m/s² og se bort fra luftmotstand hvis ikke noe annet står.";

  function oppgaveark(sett) {
    const deler = [];
    for (let v = 1; v <= sett.varianter; v++) {
      const vn = sett.varianter > 1 ? `Variant ${variantNavn(v, sett.varianter)}` : "";
      const oppg = lagVariant(sett, v).map((o, i) => `<section class="opg"><h3>Oppgave ${i + 1}</h3>
        ${o.figur ? `<figure>${o.figur}</figure>` : ""}<p>${o.tekst}</p>
        <ol class="deler">${o.deler.map((d) => `<li><p>${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}</p>${d.alternativer ? d.alternativer.map((a, i) => `<span class="alt">${BOKSTAV[i]}&nbsp;&nbsp;${a.tekst}</span>`).join("") : '<div class="plass"></div>'}</li>`).join("")}</ol></section>`).join("");
      deler.push(`<div class="${v > 1 ? "ny-side" : ""}"><div class="topp"><h1>${esc(sett.tittel || "Oppgaver")}</h1><span>${vn ? `<strong>${vn}</strong> · ` : ""}Navn: ______________________</span></div>
        <p class="info">${konstanter} Svar med riktig antall gjeldende siffer og enhet.</p>${oppg}<p class="bunn">Laget med fysikklab.no/oppgaver</p></div>`);
    }
    return utskrift(sett.tittel || "Oppgaver", deler.join(""));
  }
  function losningsark(sett) {
    const deler = [];
    const alle = [];
    for (let v = 1; v <= sett.varianter; v++) {
      const vn = sett.varianter > 1 ? `Variant ${variantNavn(v, sett.varianter)}` : "";
      const liste = lagVariant(sett, v);
      alle.push(liste);
      const oppg = liste.map((o, i) => `<section class="opg"><h3>Oppgave ${i + 1} <span>${esc(tema(o.mal.tema)?.navn || "")} · ${esc(o.mal.tittel)} · nivå ${o.mal.nivaa}</span></h3>
        ${o.figur ? `<figure>${o.figur}</figure>` : ""}<p>${o.tekst}</p>
        <ol class="deler">${o.deler.map((d) => `<li class="losning"><p>${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}</p>${svarTekst(d, true)}</li>`).join("")}</ol></section>`).join("");
      deler.push(`<div class="${v > 1 ? "ny-side" : ""}"><div class="topp"><h1>Løsningsforslag: ${esc(sett.tittel || "Oppgaver")}</h1><span>${vn ? `<strong>${vn}</strong>` : ""}</span></div>${oppg}</div>`);
    }
    if (sett.varianter > 1) {
      const kol = alle[0].flatMap((o, i) => o.deler.map((d) => `${i + 1}${d.bokstav}`));
      const rader = alle.map((liste, v) => `<tr><th>${variantNavn(v + 1, sett.varianter)}</th>${liste.flatMap((o) => o.deler.map((d) => `<td>${kortSvar(d)}</td>`)).join("")}</tr>`).join("");
      deler.push(`<div class="ny-side"><div class="topp"><h1>Svaroversikt: ${esc(sett.tittel || "Oppgaver")}</h1><span>${sett.varianter} varianter</span></div>
        <table><thead><tr><th>Variant</th>${kol.map((k) => `<th>${k}</th>`).join("")}</tr></thead><tbody>${rader}</tbody></table></div>`);
    }
    return utskrift("Løsningsforslag – " + (sett.tittel || "Oppgaver"), deler.join(""));
  }
  function kortSvar(d) {
    if (d.alternativer) {
      const i = d.alternativer.findIndex((a) => a.riktig);
      return d.valg ? `${BOKSTAV[i]}` : `${BOKSTAV[i]} (${d.alternativer[i].tekst})`;
    }
    return O.medEnhet(d.svar, d.sif, d.enhet);
  }
  function svarTekst(d, medLosning) {
    if (d.forklar) {
      return `<ol>${(d.losning || []).map((x) => `<li>${x}</li>`).join("")}</ol><p class="svar"><strong>Rettemanual:</strong></p><ul class="punkter">${d.punkter.map(([t, p]) => `<li>${t} (${poengTekst(p)} p)</li>`).join("")}</ul>`;
    }
    if (d.alternativer) {
      const i = d.alternativer.findIndex((a) => a.riktig);
      return `<p class="svar"><strong>Riktig svar: ${BOKSTAV[i]}</strong> (${d.alternativer[i].tekst})${d.forklaring ? ". " + d.forklaring : ""}</p>${medLosning && d.losning ? `<ol>${d.losning.map((s) => `<li>${s}</li>`).join("")}</ol>` : ""}`;
    }
    return `${medLosning ? `<ol>${(d.losning || []).map((s) => `<li>${s}</li>`).join("")}</ol>` : ""}<p class="svar"><strong>Svar: ${O.fasitTekst(d)}</strong></p>`;
  }

  // ---------- Lærerens generator ----------
  function laerer() {
    const p = new URLSearchParams(location.search);
    const fra = p.get("k") ? dekod(p.get("k")) : null;
    const startTema = p.get("tema");
    // Ett fag vises om gangen. Valgte oppgaver i det andre faget blir med i settet.
    const fagListe = [...new Set(O.temaer.map((t) => t.fag))];
    const kapitler = (f) => [...new Set(O.temaer.filter((t) => t.fag === f).map((t) => t.kapittel))];
    app.innerHTML = `<section class="opg-steg" aria-labelledby="opg-s1"><h2 id="opg-s1"><span class="opg-stegnr">1</span> Velg oppgaver</h2>
        <p class="opg-fagvalg" role="group" aria-label="Fag">${fagListe.map((f) => `<button type="button" class="filter-knapp ${f}" data-fagvalg="${f}">${FAGNAVN[f]}</button>`).join("")}</p>
        ${fagListe.map((f) => `<div class="opg-velg" data-velgfag="${f}">${kapitler(f).map((k) => `<fieldset><legend>${esc(k)}</legend>${O.temaer.filter((t) => t.fag === f && t.kapittel === k).map((t) => `
          <div class="opg-temavalg"><p><label><input type="checkbox" data-tema="${t.id}"> ${esc(t.navn)}</label> <button type="button" class="opg-visliste" aria-expanded="false" aria-controls="opg-typer-${t.id}" aria-label="${malerI(t.id).length} typer i ${esc(t.navn)}">${malerI(t.id).length} typer</button></p>
            <ul id="opg-typer-${t.id}" hidden>${malerI(t.id).map((m) => `<li><label><input type="checkbox" data-mal="${m.id}" data-i-tema="${t.id}"> ${esc(m.tittel)} <span class="opg-niva">Nivå ${m.nivaa}</span></label></li>`).join("")}</ul></div>`).join("")}</fieldset>`).join("")}</div>`).join("")}
        <div class="opg-innst">
          <label>Antall oppgaver <input type="number" id="opg-antall" min="1" max="30" value="6"></label>
          <label>Nivå <select id="opg-nivaa"><option value="">Alle</option><option value="1">Bare nivå 1</option><option value="2">Nivå 1 og 2</option><option value="3">Nivå 2 og 3</option></select></label>
          <label>Svarform <select id="opg-form"><option value="regne">Eleven regner og skriver svaret</option><option value="flervalg">Flervalg (A–D)</option><option value="blandet">Blandet</option></select></label>
          <button type="button" class="knapp" id="opg-lag">Lag oppgavesett</button>
        </div>
        <p class="opg-melding" id="opg-lag-melding" role="status"></p>
      </section>
      <section class="opg-steg" id="opg-s2" aria-labelledby="opg-s2t" hidden><h2 id="opg-s2t"><span class="opg-stegnr">2</span> Settet</h2>
        <p class="jk-dempet">Bytt ut oppgaver du ikke vil ha, eller trekk nye tall. Fasiten står under hver oppgave.</p>
        <ol class="opg-settliste" id="opg-liste"></ol>
        <p><button type="button" class="knapp lys liten" id="opg-en-til">Legg til en oppgave</button></p>
      </section>
      <section class="opg-steg" id="opg-s3" aria-labelledby="opg-s3t" hidden><h2 id="opg-s3t"><span class="opg-stegnr">3</span> Bruk settet</h2>
        <div class="opg-innst">
          <label class="opg-bred">Tittel <input type="text" id="opg-tittel" maxlength="80" value="Oppgaver i Fysikk 1"></label>
          <label>Varianter <input type="number" id="opg-varianter" min="1" max="40" value="1"></label>
          <label class="opg-avkrysning"><input type="checkbox" id="opg-losning" checked> Elevene kan se løsningsforslaget på nettet</label>
        </div>
        <p class="jk-dempet" id="opg-variant-tekst"></p>
        <div class="opg-bruk">
          <div><h3>Skriv ut</h3><p class="knapper"><button type="button" class="knapp" id="opg-skriv-oppg">Oppgaveark</button><button type="button" class="knapp lys" id="opg-skriv-los">Løsningsforslag</button></p></div>
          <div><h3>Del med elevene</h3>
            <div class="opg-del-lenke"><div class="opg-qr" id="opg-qr"></div><div>
              <p class="opg-lenketekst"><a id="opg-lenke" href="#" target="_blank" rel="noopener"></a></p>
              <p class="knapper"><button type="button" class="knapp" id="opg-kopier">Kopier lenken</button></p>
              <p class="jk-dempet">Lenken til denne siden lagrer også settet, så du kan bokmerke den og fortsette senere.</p>
            </div></div>
          </div>
          <div><h3>Klasseavstemning</h3>
            <p class="jk-dempet">Vis oppgavene på tavla én deloppgave om gangen. Elevene svarer på mobilen, og du ser svarene samlet: riktige svar, vanlige feil og andre svar. Alle får de samme tallene.</p>
            <p class="knapper"><a class="knapp lys" id="opg-avstemning" href="../avstemning/laerer">Start en avstemning med settet</a></p>
          </div>
        </div>
      </section>`;
    const $ = (s) => app.querySelector(s);
    const malBokser = [...app.querySelectorAll("[data-mal]")], temaBokser = [...app.querySelectorAll("[data-tema]")];
    let sett = { tittel: "Oppgaver i Fysikk 1", losning: true, varianter: 1, oppg: [] };

    // Knappen «N typer» viser og skjuler oppgavetypene i temaet
    const apneTema = (knapp, apen) => { knapp.setAttribute("aria-expanded", String(apen)); knapp.closest(".opg-temavalg").querySelector("ul").hidden = !apen; };
    for (const k of app.querySelectorAll(".opg-visliste")) k.onclick = () => apneTema(k, k.getAttribute("aria-expanded") !== "true");

    let fag = null;
    function visFag(f) {
      const forrige = fag;
      fag = fagListe.includes(f) ? f : fagListe[0];
      for (const k of app.querySelectorAll("[data-fagvalg]")) k.setAttribute("aria-pressed", String(k.dataset.fagvalg === fag));
      for (const d of app.querySelectorAll("[data-velgfag]")) d.hidden = d.dataset.velgfag !== fag;
      // Standardtittelen følger faget så lenge læreren ikke har skrevet sin egen
      const t = $("#opg-tittel");
      if (forrige && t.value === `Oppgaver i ${FAGNAVN[forrige]}`) t.value = `Oppgaver i ${FAGNAVN[fag]}`;
    }
    for (const k of app.querySelectorAll("[data-fagvalg]")) k.onclick = () => visFag(k.dataset.fagvalg);

    function oppdaterTema() {
      for (const tb of temaBokser) {
        const b = malBokser.filter((m) => m.dataset.iTema === tb.dataset.tema), n = b.filter((m) => m.checked).length;
        tb.checked = n === b.length; tb.indeterminate = n > 0 && n < b.length;
      }
    }
    for (const tb of temaBokser) tb.onchange = () => { malBokser.filter((m) => m.dataset.iTema === tb.dataset.tema).forEach((m) => (m.checked = tb.checked)); oppdaterTema(); };
    for (const mb of malBokser) mb.onchange = oppdaterTema;
    // Klikk på avkrysningsboksen i <summary> skal ikke åpne og lukke listen
    for (const l of app.querySelectorAll("summary label")) l.onclick = (e) => e.stopPropagation();

    const nivaOk = (m) => { const n = $("#opg-nivaa").value; return !n || (n === "1" ? m.nivaa === 1 : n === "2" ? m.nivaa <= 2 : m.nivaa >= 2); };
    const typeFor = () => { const f = $("#opg-form").value; return f === "blandet" ? (Math.random() < 0.5 ? "flervalg" : "regne") : f; };
    function valgte() { return malBokser.filter((m) => m.checked).map((m) => O.hentMal(m.dataset.mal)).filter(nivaOk); }
    function trekk(antall, unntatt = []) {
      const maler = valgte();
      if (!maler.length) return null;
      const perTema = new Map();
      for (const m of maler) { if (!perTema.has(m.tema)) perTema.set(m.tema, []); perTema.get(m.tema).push(m); }
      const temaer = [...perTema.keys()], ut = [], brukt = new Set(unntatt);
      for (const l of perTema.values()) l.sort(() => Math.random() - 0.5);
      for (let i = 0; ut.length < antall && i < antall * 20; i++) {
        const l = perTema.get(temaer[i % temaer.length]);
        const m = l.find((x) => !brukt.has(x.id)) || l[Math.floor(Math.random() * l.length)];
        brukt.add(m.id);
        ut.push({ id: m.id, fro: O.nyttFro(), type: typeFor() });
      }
      return ut;
    }

    function tegnListe() {
      const liste = $("#opg-liste");
      liste.replaceChildren();
      sett.oppg.forEach((x, i) => {
        const o = O.lag(x.id, x.fro, x.type);
        const li = document.createElement("li");
        li.className = "opg-settpunkt";
        li.innerHTML = `<div class="opg-forhand">
            <p class="opg-hode"><span><strong>Oppgave ${i + 1}</strong> · ${esc(tema(o.mal.tema)?.navn || "")} · ${esc(o.mal.tittel)}</span><span class="opg-niva">Nivå ${o.mal.nivaa}</span></p>
            <div class="opg-tekst">${o.figur ? `<figure class="opg-figur">${o.figur}</figure>` : ""}<p>${o.tekst}</p></div>
            <ol class="opg-deler">${o.deler.map((d) => `<li><p class="opg-sp">${d.bokstav ? `<strong>${d.bokstav})</strong> ` : ""}${d.sp}</p>${d.alternativer ? `<p class="opg-altliste">${d.alternativer.map((a, j) => `<span>${BOKSTAV[j]}: ${a.tekst}</span>`).join("")}</p>` : ""}<p class="opg-fasit">${kortFasit(d)}</p></li>`).join("")}</ol>
          </div>
          <p class="opg-handlinger">
            <button type="button" class="knapp lys liten" data-g="tall">Nye tall</button>
            <button type="button" class="knapp lys liten" data-g="bytt">Bytt oppgave</button>
            <button type="button" class="knapp lys liten" data-g="form">${x.type === "flervalg" ? "Gjør til regneoppgave" : "Gjør til flervalg"}</button>
            <button type="button" class="knapp lys liten" data-g="opp" ${i === 0 ? "disabled" : ""} aria-label="Flytt opp">↑</button>
            <button type="button" class="knapp lys liten" data-g="ned" ${i === sett.oppg.length - 1 ? "disabled" : ""} aria-label="Flytt ned">↓</button>
            <button type="button" class="knapp lys liten" data-g="fjern">Fjern</button>
          </p>`;
        for (const k of li.querySelectorAll("[data-g]")) k.onclick = () => {
          const g = k.dataset.g;
          if (g === "tall") x.fro = O.nyttFro();
          if (g === "form") x.type = x.type === "flervalg" ? "regne" : "flervalg";
          if (g === "fjern") sett.oppg.splice(i, 1);
          if (g === "opp") [sett.oppg[i - 1], sett.oppg[i]] = [sett.oppg[i], sett.oppg[i - 1]];
          if (g === "ned") [sett.oppg[i + 1], sett.oppg[i]] = [sett.oppg[i], sett.oppg[i + 1]];
          if (g === "bytt") {
            const andre = malerI(o.mal.tema).filter((m) => m.id !== x.id && !sett.oppg.some((y) => y.id === m.id));
            const kand = andre.length ? andre : malerI(o.mal.tema).filter((m) => m.id !== x.id);
            if (kand.length) { x.id = kand[Math.floor(Math.random() * kand.length)].id; x.fro = O.nyttFro(); }
            else x.fro = O.nyttFro();
          }
          oppdater();
        };
        liste.append(li);
      });
    }
    function kortFasit(d) {
      if (d.alternativer) { const i = d.alternativer.findIndex((a) => a.riktig); return `Fasit: ${BOKSTAV[i]}${d.valg ? ` (${d.alternativer[i].tekst})` : ""}`; }
      return `Fasit: ${O.fasitTekst(d)} <span class="jk-dempet">(${d.sif} gjeldende siffer)</span>`;
    }
    async function oppdater() {
      sett.tittel = $("#opg-tittel").value.trim();
      sett.varianter = Math.max(1, Math.min(40, Number($("#opg-varianter").value) || 1));
      sett.losning = $("#opg-losning").checked;
      const har = sett.oppg.length > 0;
      $("#opg-s2").hidden = $("#opg-s3").hidden = !har;
      tegnListe();
      const vt = sett.varianter === 1 ? "Alle får de samme tallene." : sett.varianter === 2 ? "Utskriften får variant A og B med ulike tall. Når du deler lenken, får hver elev A eller B." : `Utskriften får ${sett.varianter} varianter med ulike tall, og løsningsforslaget en svaroversikt. Når du deler lenken, får hver elev en tilfeldig variant, eller velger den selv (for eksempel nummeret sitt på klasselista).`;
      $("#opg-variant-tekst").textContent = vt;
      const u = new URL(location.href);
      u.search = har ? "?k=" + kod(sett) : "";
      history.replaceState(null, "", u);
      if (!har) return;
      $("#opg-avstemning").href = "../avstemning/laerer?sett=" + kod(sett);
      const lenke = settLenke(kod(sett), "sett.html");
      const a = $("#opg-lenke");
      const lokal = location.protocol === "file:" || /^(localhost|127\.)/.test(location.hostname);
      a.href = lokal ? "sett.html?k=" + kod(sett) : lenke;
      a.textContent = lenke.replace(/^https?:\/\//, "");
      try {
        await FL_VERKTOY.lastQR();
        $("#opg-qr").innerHTML = FL_VERKTOY.qrSvg(lenke);
      } catch (e) { $("#opg-qr").textContent = ""; }
    }
    $("#opg-lag").onclick = () => {
      const n = Math.max(1, Math.min(30, Number($("#opg-antall").value) || 6));
      const ut = trekk(n);
      const m = $("#opg-lag-melding");
      if (!ut) { m.textContent = "Velg minst én oppgavetype (med nivået du har valgt)."; m.className = "opg-melding feil"; return; }
      m.textContent = ""; m.className = "opg-melding";
      sett.oppg = ut;
      oppdater();
      $("#opg-s2").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    $("#opg-en-til").onclick = () => {
      const ut = trekk(1, sett.oppg.map((x) => x.id));
      if (!ut) { $("#opg-s1").scrollIntoView({ behavior: "smooth" }); return; }
      sett.oppg.push(...ut); oppdater();
    };
    for (const s of ["#opg-tittel", "#opg-varianter", "#opg-losning"]) $(s).addEventListener("change", oppdater);
    $("#opg-tittel").addEventListener("input", () => { clearTimeout($("#opg-tittel")._t); $("#opg-tittel")._t = setTimeout(oppdater, 400); });
    $("#opg-skriv-oppg").onclick = () => skriv(oppgaveark(sett));
    $("#opg-skriv-los").onclick = () => skriv(losningsark(sett));
    $("#opg-kopier").onclick = async () => {
      const k = $("#opg-kopier");
      try { await navigator.clipboard.writeText(settLenke(kod(sett), "sett.html")); k.textContent = "Kopiert!"; }
      catch (e) { k.textContent = "Marker lenken og kopier den"; }
      setTimeout(() => (k.textContent = "Kopier lenken"), 2000);
    };

    // Start: fra et lagret sett, et tema i adressen, eller ingenting valgt
    const globalt = window.Fag && window.Fag.hent();
    visFag(fra && fra.oppg.length ? tema(O.hentMal(fra.oppg[0].id)?.tema)?.fag : tema(startTema) ? tema(startTema).fag : globalt);
    $("#opg-tittel").value = `Oppgaver i ${FAGNAVN[fag]}`;
    sett.tittel = $("#opg-tittel").value;
    if (fra && fra.oppg.length) {
      sett = fra;
      $("#opg-tittel").value = fra.tittel; $("#opg-varianter").value = fra.varianter; $("#opg-losning").checked = fra.losning;
      const brukt = new Set(fra.oppg.map((x) => x.id));
      malBokser.forEach((m) => (m.checked = brukt.has(m.dataset.mal)));
      oppdaterTema();
      oppdater();
    } else if (tema(startTema)) {
      malBokser.forEach((m) => (m.checked = m.dataset.iTema === startTema));
      oppdaterTema();
      apneTema(app.querySelector(`[aria-controls="opg-typer-${startTema}"]`), true);
      $("#opg-tittel").value = "Oppgaver: " + tema(startTema).navn.toLowerCase();
    }
  }

  // ---------- Elevsiden for et delt sett ----------
  function settSide() {
    const k = new URLSearchParams(location.search).get("k");
    const sett = k && dekod(k);
    if (!sett || !sett.oppg.length) {
      app.innerHTML = `<p class="jk-melding feil">Fant ikke oppgavesettet. Sjekk at du har fått med hele lenken fra læreren.</p><p><a href="./">Se alle oppgavene</a></p>`;
      return;
    }
    if (sett.tittel) { document.getElementById("opg-sett-tittel").textContent = sett.tittel; document.title = sett.tittel + " – fysikklab.no"; }
    const nokkel = "fl-oppg-" + k.slice(0, 120);
    const lagret = hent(nokkel) || {};
    let v = Number(lagret.variant) || 0;
    if (!(v >= 1 && v <= sett.varianter)) v = 1 + Math.floor(Math.random() * sett.varianter);
    function tegn() {
      const tilstand = (hent(nokkel) || {})["v" + v] || {};
      lagre(nokkel, { ...(hent(nokkel) || {}), variant: v });
      const liste = lagVariant(sett, v);
      const antallDeler = liste.reduce((s, o) => s + o.deler.length, 0);
      app.innerHTML = `<div class="opg-sett-topp">
          <p class="jk-dempet">${liste.length} ${liste.length === 1 ? "oppgave" : "oppgaver"}. ${konstanter}</p>
          ${sett.varianter > 1 ? `<label class="opg-variant">Variant <select id="opg-variant">${Array.from({ length: sett.varianter }, (_, i) => `<option value="${i + 1}"${i + 1 === v ? " selected" : ""}>${variantNavn(i + 1, sett.varianter)}</option>`).join("")}</select></label>` : ""}
          <p class="opg-fremdrift" aria-live="polite"><span class="opg-fremdrift-tekst"></span><span class="opg-fremdrift-linje"><span></span></span></p>
        </div>
        <div class="opg-sett"></div>`;
      const her = app.querySelector(".opg-sett");
      const fremdrift = () => {
        const t = (hent(nokkel) || {})["v" + v] || {};
        const n = Object.values(t).filter((x) => x.status === "riktig").length;
        app.querySelector(".opg-fremdrift-tekst").textContent = `${n} av ${antallDeler} deloppgaver riktig`;
        app.querySelector(".opg-fremdrift-linje span").style.width = (100 * n) / antallDeler + "%";
      };
      liste.forEach((o, i) => {
        const egen = {};
        o.deler.forEach((_, j) => { if (tilstand[i + "-" + j]) egen[j] = tilstand[i + "-" + j]; });
        her.append(visOppgave(o, {
          nr: i + 1, losning: sett.losning, lagret: egen,
          endret(j, t) {
            const alt = hent(nokkel) || {}, vv = alt["v" + v] || {};
            vv[i + "-" + j] = t; alt["v" + v] = vv; lagre(nokkel, alt); fremdrift();
          },
        }));
      });
      fremdrift();
      const vs = app.querySelector("#opg-variant");
      if (vs) vs.onchange = () => { v = Number(vs.value); tegn(); };
    }
    tegn();
  }

  // Til prøvene (js/oppgaver/prove.js) og tidligere eksamener, som bruker samme utskrift og løsningsforslag
  window.OPPG_SIDE = { tekstHtml, ingressHtml, delHtml, rutenett, altKlasse, altTekst, altHode, harKolonner, kolonneDeler, udirFigur, delPoeng, kryssAndel, punktListe, poengTekst, esc, tema, visOppgave, utskrift, skriv, svarTekst, konstanter, settLenke, ENHET_VALG, PREFIKS_VALG, BOKSTAV };

  if (app.dataset.modus === "ov") ov();
  else if (app.dataset.modus === "laerer") laerer();
  else if (app.dataset.modus === "sett") settSide();
})();
