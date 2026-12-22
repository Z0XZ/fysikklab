// «Hent deg inn» på fysikklab.no: en repetisjonsplan per elev, bygd på oppgavegeneratoren.
// To modi, valgt med data-modus på #opg-app:
//   hent         elevsiden (oppgaver/hent-deg-inn?p=...): temaene i planen som en trapp, minitest og kvittering
//   hent-laerer  lærersiden (oppgaver/hent-deg-inn-laerer): lag en plan (lenke) og les kvitteringene fra elevene
//
// Planen ligger i lenken: p = 1~fag~planid~tittel~tema.nivå,tema.nivå,...
//   fag       f1 eller f2 (bare til lærersiden, temaene bestemmer oppgavene)
//   planid    fire tegn, laget når læreren lager lenken. Kvitteringene merkes med den.
//   tittel    URL-kodet, kan være tom
//   tema.nivå tema-id fra OPPG.temaer og startnivået (1–3)
// Eleven går gjennom nivåene i hvert tema fra startnivået og opp til det høyeste nivået som finnes.
// Tre riktige på rad (uten å se løsningsforslaget) gir neste nivå. Etter det øverste nivået kommer en minitest.
// Framdriften lagres bare i nettleseren (localStorage, nøkkel hdi:<planid>).
//
// Kvitteringen er en kode som eleven sender til læreren: HDI1.<base64url>.<sjekksum>. Innholdet:
//   planid~navn~tittel~fag~startdag~sistdag~tema.start.ferdig.antall.forsok.test,...
// der ferdig er det høyeste fullførte nivået (0 = ingen), antall er oppgaver som telte, forsok er alle oppgavene
// eleven har prøvd, og test er beste resultat på minitesten i prosent (- = ikke tatt). Dagene er dager siden 1.1.2026.
// Sjekksummen gjør at en kode som er skrevet om for hånd, blir avvist. Den er ikke en sikkerhetsmekanisme.
// IKKE endre formatet uten å øke versjonen (HDI1, p = 1~): lenker og koder er allerede delt.
(function () {
  "use strict";
  const app = document.getElementById("opg-app");
  if (!app || typeof OPPG === "undefined" || !window.OPPG_SIDE || !/^hent/.test(app.dataset.modus)) return;
  const O = OPPG, S = window.OPPG_SIDE, esc = S.esc;
  const FAGNAVN = { f1: "Fysikk 1", f2: "Fysikk 2" };
  const PAA_RAD = 3;                  // riktige på rad for å fullføre et nivå
  const TEST_OPPG = 3;                // oppgaver i minitesten
  const MESTRET = 75;                 // prosent på minitesten for å regne temaet som mestret
  const lagre = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bare denne økta */ } };
  const hent = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const tema = (id) => O.temaer.find((t) => t.id === id);
  const malerI = (tid, n) => O.maler().filter((m) => m.tema === tid && (!n || m.nivaa === n));
  const START = Date.UTC(2026, 0, 1);
  const idag = () => Math.max(0, Math.floor((Date.now() - START) / 864e5));
  const dato = (d) => new Date(START + d * 864e5).toLocaleDateString("nb-NO", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const tilfeldig = (a) => a[Math.floor(Math.random() * a.length)];

  // Nivåene i et tema fra startnivået og opp (bare nivåer som har oppgaver)
  function trapp(tid, start) {
    const niv = [...new Set(malerI(tid).map((m) => m.nivaa))].sort((a, b) => a - b);
    const t = niv.filter((n) => n >= start);
    return t.length ? t : niv.slice(-1);
  }

  // ---------- Planen i lenken ----------
  function kodPlan(p) {
    return ["1", p.fag, p.id, encodeURIComponent(p.tittel || ""), p.temaer.map((t) => `${t.id}.${t.start}`).join(",")].join("~");
  }
  function dekodPlan(s) {
    if (!s) return null;
    const [ver, fag, id, tittel, liste] = s.split("~");
    if (ver !== "1" || !/^[a-z0-9]{4}$/.test(id || "")) return null;
    let t = "";
    try { t = decodeURIComponent(tittel || ""); } catch (e) { /* ugyldig koding: uten tittel */ }
    const temaer = (liste || "").split(",").filter(Boolean).map((x) => {
      const [tid, n] = x.split(".");
      return { id: tid, start: Math.max(1, Math.min(3, Number(n) || 1)) };
    }).filter((x) => tema(x.id) && malerI(x.id).length);
    return temaer.length ? { fag: FAGNAVN[fag] ? fag : "f1", id, tittel: t, temaer } : null;
  }
  const nyId = () => Array.from({ length: 4 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]).join("");
  function planLenke(p, side) {
    const u = new URL(side, location.href);
    u.pathname = u.pathname.replace(/\.html$/, "");
    u.search = "?p=" + encodeURI(kodPlan(p)).replace(/#/g, "%23");
    if (u.protocol === "file:" || /^(localhost|127\.)/.test(u.hostname)) return "https://fysikklab.no/oppgaver/" + side.replace(/\.html$/, "") + u.search;
    return u.href;
  }

  // ---------- Kvitteringen ----------
  function sum(s) {   // FNV-1a, 32 bit, i base 36
    let h = 0x811c9dc5;
    for (const c of "fysikklab-hdi|" + s) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }
  const b64 = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const fraB64 = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
  const rens = (s) => String(s || "").replace(/[~,]/g, " ").trim().slice(0, 60);
  function kodKvittering(plan, st) {
    const t = plan.temaer.map((x) => {
      const m = st.temaer[x.id] || {};
      return [x.id, x.start, m.ferdig || 0, m.antall || 0, m.forsok || 0, m.test != null ? m.test : "-"].join(".");
    }).join(",");
    const s = [plan.id, rens(st.navn), rens(plan.tittel), plan.fag, st.start, idag(), t].join("~");
    return `HDI1.${b64(s)}.${sum(s)}`;
  }
  // Gir { ok, ... } eller { ok: false, grunn }
  function dekodKvittering(kode) {
    const [v, data, sjekksum] = kode.split(".");
    if (v !== "HDI1" || !data) return { ok: false, grunn: "ukjent format" };
    let s;
    try { s = fraB64(data); } catch (e) { return { ok: false, grunn: "koden er ødelagt" }; }
    if (sum(s) !== sjekksum) return { ok: false, grunn: "koden er endret eller ufullstendig" };
    const [id, navn, tittel, fag, start, sist, liste] = s.split("~");
    const temaer = (liste || "").split(",").filter(Boolean).map((x) => {
      const [tid, st, ferdig, antall, forsok, test] = x.split(".");
      return { id: tid, start: +st, ferdig: +ferdig, antall: +antall, forsok: +forsok, test: test === "-" ? null : +test };
    });
    return { ok: true, kode, id, navn, tittel, fag, start: +start, sist: +sist, temaer };
  }

  // ---------- Elevsiden ----------
  function elev() {
    const plan = dekodPlan(new URLSearchParams(location.search).get("p"));
    if (!plan) {
      app.innerHTML = `<div class="hdi-tom">
        <p>Denne siden trenger en lenke fra læreren din med en repetisjonsplan. Lenken ser omtrent slik ut: <code>fysikklab.no/oppgaver/hent-deg-inn?p=…</code></p>
        <p>Vil du øve på egen hånd? Velg et tema blant <a href="./">oppgavene</a>, eller <a href="prove">lag en øvingsprøve</a>.</p>
        <p class="jk-dempet">Er du lærer? <a href="hent-deg-inn-laerer">Lag en repetisjonsplan</a>.</p></div>`;
      return;
    }
    const NOKKEL = "hdi:" + plan.id;
    const st = hent(NOKKEL) || { navn: "", start: idag(), temaer: {} };
    for (const x of plan.temaer) {
      const tr = trapp(x.id, x.start);
      st.temaer[x.id] = Object.assign({ nivaa: tr[0], ferdig: 0, rad: 0, antall: 0, forsok: 0, test: null }, st.temaer[x.id]);
      if (!tr.includes(st.temaer[x.id].nivaa)) st.temaer[x.id].nivaa = tr[0];
    }
    const lagreSt = () => lagre(NOKKEL, st);
    lagreSt();
    if (plan.tittel) document.getElementById("hdi-tittel").textContent = plan.tittel;

    // Status for et tema: ferdig med trappa? mestret?
    const info = (x) => {
      const m = st.temaer[x.id], tr = trapp(x.id, x.start), topp = tr[tr.length - 1];
      const trappFerdig = m.ferdig >= topp;
      return { m, tr, topp, trappFerdig, mestret: m.test != null && m.test >= MESTRET };
    };
    const statusTekst = (x) => {
      const { m, trappFerdig, mestret } = info(x);
      if (mestret) return `Mestret · minitest ${m.test} %`;
      if (trappFerdig) return m.test != null ? `Minitest ${m.test} % · prøv igjen` : "Klar for minitesten";
      if (!m.forsok) return `Ikke startet · begynner på nivå ${m.nivaa}`;
      return `Nivå ${m.nivaa} · ${m.rad} av ${PAA_RAD} på rad`;
    };
    const trinn = (x) => {   // en liten trapp: ett trinn per nivå + minitesten
      const { m, tr, trappFerdig, mestret } = info(x);
      const t = tr.map((n) => `<span class="hdi-trinn${m.ferdig >= n ? " ferdig" : m.nivaa === n && !trappFerdig ? " her" : ""}" title="Nivå ${n}">${n}</span>`).join("");
      return t + `<span class="hdi-trinn test${mestret ? " ferdig" : trappFerdig ? " her" : ""}" title="Minitest">✓</span>`;
    };

    function oversikt() {
      const neste = plan.temaer.find((x) => !info(x).mestret);
      const antMestret = plan.temaer.filter((x) => info(x).mestret).length;
      app.innerHTML = `<div class="opg-kontroller hdi-navn">
          <label>Navnet ditt <input type="text" id="hdi-navn" maxlength="40" autocomplete="name" value="${esc(st.navn)}" placeholder="Fornavn og etternavn"></label>
          <p class="jk-dempet">Navnet står bare i kvitteringen du sender til læreren. Det lagres i nettleseren din og sendes ikke til fysikklab.no.</p>
        </div>
        <p class="hdi-oppsummering">${antMestret} av ${plan.temaer.length} temaer er mestret.${neste ? ` Fortsett med <strong>${esc(tema(neste.id).navn)}</strong>.` : " Bra jobbet! Lag en kvittering og send den til læreren."}</p>
        <ol class="hdi-temaer">${plan.temaer.map((x, i) => {
          const t = tema(x.id), { mestret } = info(x);
          return `<li class="hdi-tema${mestret ? " mestret" : ""}${x === neste ? " neste" : ""}">
            <div><strong>${esc(t.navn)}</strong><span class="jk-dempet">${esc(t.kapittel)}</span></div>
            <div class="hdi-trapp" aria-label="${esc(statusTekst(x))}">${trinn(x)}</div>
            <span class="hdi-status">${esc(statusTekst(x))}</span>
            <button type="button" class="knapp liten${x === neste ? "" : " lys"}" data-i="${i}">${info(x).m.forsok ? (mestret ? "Øv mer" : "Fortsett") : "Start"}</button>
          </li>`;
        }).join("")}</ol>
        <div class="hdi-kvittering">
          <h2>Kvittering til læreren</h2>
          <p>Når du har jobbet en stund, lager du en kvittering og sender den til læreren, for eksempel i Teams. Den viser hvor langt du har kommet i hvert tema.</p>
          <p><button type="button" class="knapp" id="hdi-lag-kode">Lag kvittering</button></p>
          <div id="hdi-kode" hidden>
            <label for="hdi-kodefelt" class="hopp">Kvitteringen</label>
            <textarea id="hdi-kodefelt" class="hdi-kodefelt" rows="3" readonly></textarea>
            <p><button type="button" class="knapp liten" id="hdi-kopier">Kopier</button> <span id="hdi-kopiert" class="jk-dempet" role="status"></span></p>
          </div>
        </div>`;
      const navn = app.querySelector("#hdi-navn");
      navn.oninput = () => { st.navn = navn.value.trim(); lagreSt(); };
      for (const b of app.querySelectorAll("[data-i]")) b.onclick = () => { const x = plan.temaer[+b.dataset.i]; info(x).trappFerdig && !info(x).mestret ? minitest(x) : ov(x); };
      app.querySelector("#hdi-lag-kode").onclick = () => {
        if (!st.navn) { navn.focus(); navn.setCustomValidity("Skriv navnet ditt først."); navn.reportValidity(); navn.oninput = () => { navn.setCustomValidity(""); st.navn = navn.value.trim(); lagreSt(); }; return; }
        const felt = app.querySelector("#hdi-kodefelt");
        felt.value = kodKvittering(plan, st);
        app.querySelector("#hdi-kode").hidden = false;
        felt.select();
      };
      app.querySelector("#hdi-kopier").onclick = async () => {
        const felt = app.querySelector("#hdi-kodefelt");
        try { await navigator.clipboard.writeText(felt.value); } catch (e) { felt.select(); document.execCommand("copy"); }
        app.querySelector("#hdi-kopiert").textContent = "Kopiert. Lim den inn i en melding til læreren.";
      };
    }

    // Et løst eksempel på nivået: en oppgave med fullt løsningsforslag
    function eksempel(tid, n) {
      const o = O.lag(tilfeldig(malerI(tid, n)).id, O.nyttFro(), "regne");
      return `<details class="hdi-eksempel"${(st.sett || {})[tid + n] ? "" : " open"}>
        <summary>Løst eksempel på nivå ${n}</summary>
        <div class="opg">${S.tekstHtml(o)}<ol class="opg-deler">${o.deler.map((d) => `<li class="opg-del">${S.delHtml(d, `<p class="opg-sp">${d.sp}</p>`)}
          <div class="opg-losning">${d.alternativer ? `<p><strong>Svar:</strong> ${(d.alternativer.find((a) => a.riktig) || {}).tekst || ""}</p><p>${d.forklaring || ""}</p>` : `<ol>${(d.losning || []).map((x) => `<li>${x}</li>`).join("")}</ol><p><strong>Svar:</strong> ${O.fasitTekst(d)}</p>`}</div></li>`).join("")}</ol></div>
      </details>`;
    }

    // Øving i ett tema: én oppgave om gangen på nivået eleven står på
    function ov(x) {
      const t = tema(x.id), m = st.temaer[x.id];
      const { tr, trappFerdig } = info(x);
      const n = m.nivaa;
      // Den pågående oppgaven overlever ny innlasting
      let p = m.paagaar && m.paagaar.nivaa === n && O.hentMal(m.paagaar.id) ? m.paagaar : null;
      if (!p) {
        const kand = malerI(x.id, n);
        const ikkeSist = kand.filter((k) => k.id !== m.sist);
        p = { id: tilfeldig(ikkeSist.length ? ikkeSist : kand).id, fro: O.nyttFro(), nivaa: n, lagret: {}, sett: false, telt: false };
        m.paagaar = p; m.sist = p.id; m.forsok++; lagreSt();
      }
      const o = O.lag(p.id, p.fro, "regne");
      const lavere = tr.filter((k) => k < n);
      app.innerHTML = `<p class="hdi-tilbake"><button type="button" class="opg-lenkeknapp" id="hdi-tilbake">← Tilbake til planen</button></p>
        <h2 class="hdi-h">${esc(t.navn)} <span class="opg-niva">Nivå ${n} · trinn ${tr.indexOf(n) + 1} av ${tr.length}</span></h2>
        <div class="hdi-rad" aria-live="polite"></div>
        ${eksempel(x.id, n)}
        <div id="hdi-oppg"></div>
        <div class="hdi-knapper">
          <button type="button" class="knapp" id="hdi-neste">Ny oppgave</button>
          ${lavere.length ? `<button type="button" class="knapp lys" id="hdi-ned">For vanskelig? Gå ned til nivå ${lavere[lavere.length - 1]}</button>` : ""}
          ${trappFerdig ? '<button type="button" class="knapp lys" id="hdi-til-test">Ta minitesten</button>' : ""}
        </div>`;
      (st.sett = st.sett || {})[x.id + n] = 1; lagreSt();
      const rad = app.querySelector(".hdi-rad");
      const visRad = (melding) => {
        rad.innerHTML = `<span class="hdi-prikker">${Array.from({ length: PAA_RAD }, (_, i) => `<span class="${i < m.rad ? "full" : ""}"></span>`).join("")}</span>
          <span>${melding || `${m.rad} av ${PAA_RAD} riktige på rad på nivå ${n}.`}</span>`;
      };
      visRad();
      const el = S.visOppgave(o, { lagret: p.lagret, endret(j, tilst) {
        p.lagret[j] = tilst;
        const alle = o.deler.every((_, k) => p.lagret[k] && p.lagret[k].status === "riktig");
        if (alle && !p.telt) {
          p.telt = true;
          if (p.sett) { m.rad = 0; visRad("Riktig, men denne teller ikke fordi du så løsningsforslaget. Ta en ny oppgave."); }
          else {
            m.rad++; m.antall++;
            if (m.rad >= PAA_RAD) return nivaaFerdig();
            visRad(`Riktig! ${m.rad} av ${PAA_RAD} på rad. Ta en ny oppgave.`);
          }
          app.querySelector("#hdi-neste").focus();
        }
        lagreSt();
      } });
      app.querySelector("#hdi-oppg").append(el);
      for (const k of el.querySelectorAll('[data-g="losning"]')) k.addEventListener("click", () => {
        if (!p.telt && !p.sett) { p.sett = true; lagreSt(); visRad("Du har sett løsningsforslaget, så denne oppgaven teller ikke. Det er helt greit å bruke det for å lære!"); }
      });
      if (p.telt && !p.sett) visRad(`Riktig! ${m.rad} av ${PAA_RAD} på rad. Ta en ny oppgave.`);
      function nivaaFerdig() {
        m.ferdig = Math.max(m.ferdig, n); m.rad = 0; delete m.paagaar;
        const nesteN = tr.find((k) => k > n);
        if (nesteN) m.nivaa = nesteN;
        lagreSt();
        rad.innerHTML = `<p class="hdi-jippi"><strong>Nivå ${n} er fullført!</strong> ${nesteN ? `Nå går du videre til nivå ${nesteN}.` : "Du har fullført alle nivåene. Ta minitesten for å vise at du kan temaet."}</p>`;
        const knapper = app.querySelector(".hdi-knapper");
        knapper.innerHTML = nesteN ? '<button type="button" class="knapp" id="hdi-videre">Gå til nivå ' + nesteN + "</button>"
          : '<button type="button" class="knapp" id="hdi-videre">Ta minitesten</button>';
        knapper.querySelector("#hdi-videre").onclick = () => (nesteN ? ov(x) : minitest(x));
        knapper.querySelector("#hdi-videre").focus();
      }
      app.querySelector("#hdi-tilbake").onclick = oversikt;
      app.querySelector("#hdi-neste").onclick = () => {
        if (!p.telt && m.rad) { m.rad = 0; }   // hopper over en oppgave: begynner på nytt med raden
        delete m.paagaar; lagreSt(); ov(x); app.querySelector(".opg-tall")?.focus();
      };
      const ned = app.querySelector("#hdi-ned");
      if (ned) ned.onclick = () => { m.nivaa = lavere[lavere.length - 1]; m.rad = 0; delete m.paagaar; lagreSt(); ov(x); };
      const tilTest = app.querySelector("#hdi-til-test");
      if (tilTest) tilTest.onclick = () => minitest(x);
      window.scrollTo({ top: app.offsetTop - 80 });
    }

    // Minitesten: tre oppgaver fra nivåene i trappa, uten løsningsforslag. Bare første svar på hver del teller.
    function minitest(x) {
      const t = tema(x.id), m = st.temaer[x.id], { tr } = info(x);
      let tst = m.paagaarTest;
      if (!tst || !tst.oppg.every((q) => O.hentMal(q.id))) {
        const niv = Array.from({ length: TEST_OPPG }, (_, i) => tr[Math.min(tr.length - 1, Math.max(0, tr.length - TEST_OPPG + i))]);
        const brukt = new Set();
        tst = { oppg: niv.map((n) => {
          const kand = malerI(x.id, n), ny = kand.filter((k) => !brukt.has(k.id));
          const id = tilfeldig(ny.length ? ny : kand).id; brukt.add(id);
          return { id, fro: O.nyttFro(), forste: {}, lagret: {} };
        }) };
        m.paagaarTest = tst; lagreSt();
      }
      const oppg = tst.oppg.map((q) => O.lag(q.id, q.fro, "regne"));
      const antDeler = oppg.reduce((a, o) => a + o.deler.length, 0);
      app.innerHTML = `<p class="hdi-tilbake"><button type="button" class="opg-lenkeknapp" id="hdi-tilbake">← Tilbake til planen</button></p>
        <h2 class="hdi-h">Minitest: ${esc(t.navn)}</h2>
        <p>${TEST_OPPG} oppgaver med nye tall. Bare <strong>det første svaret</strong> på hver deloppgave teller, så sjekk utregningen før du trykker «Sjekk». Du får se løsningsforslaget når du er ferdig. ${MESTRET} % eller mer betyr at temaet er mestret.</p>
        <div id="hdi-test" class="hdi-test"></div>
        <div class="hdi-resultat" aria-live="polite"></div>`;
      const her = app.querySelector("#hdi-test"), res = app.querySelector(".hdi-resultat");
      const besvart = () => tst.oppg.reduce((a, q) => a + Object.keys(q.forste).length, 0);
      const riktige = () => tst.oppg.reduce((a, q) => a + Object.values(q.forste).filter((s) => s === "riktig").length, 0);
      const ferdigTest = () => {
        const pst = Math.round((100 * riktige()) / antDeler);
        m.test = Math.max(m.test == null ? 0 : m.test, pst); m.sisteTest = pst;
        delete m.paagaarTest; lagreSt();
        res.innerHTML = `<h3>${riktige()} av ${antDeler} riktige: ${pst} %</h3>
          <p>${pst >= MESTRET ? "Temaet er mestret. Bra jobbet!" : `Du trenger ${MESTRET} % for å mestre temaet. Se gjennom løsningsforslagene, øv litt mer og ta testen igjen.`}${m.test > pst ? ` Det beste resultatet ditt er ${m.test} %, og det er det som står i kvitteringen.` : ""}</p>
          <p><button type="button" class="knapp" id="hdi-til-plan">Tilbake til planen</button> <button type="button" class="knapp lys" id="hdi-igjen">Ny minitest</button> <button type="button" class="knapp lys" id="hdi-mer">Øv mer i temaet</button></p>`;
        her.classList.add("ferdig");
        her.replaceChildren(...oppg.map((o, i) => S.visOppgave(o, { nr: i + 1, lagret: tst.oppg[i].lagret })));
        res.querySelector("#hdi-til-plan").onclick = oversikt;
        res.querySelector("#hdi-igjen").onclick = () => minitest(x);
        res.querySelector("#hdi-mer").onclick = () => ov(x);
      };
      oppg.forEach((o, i) => {
        const q = tst.oppg[i];
        her.append(S.visOppgave(o, { nr: i + 1, losning: false, lagret: q.lagret, endret(j, tilst) {
          if (!(j in q.forste)) q.forste[j] = tilst.status;
          q.lagret[j] = tilst; lagreSt();
          if (besvart() === antDeler) ferdigTest();
        } }));
      });
      if (besvart() === antDeler) ferdigTest();
      app.querySelector("#hdi-tilbake").onclick = oversikt;
      window.scrollTo({ top: app.offsetTop - 80 });
    }

    oversikt();
  }

  // ---------- Lærersiden ----------
  function laerer() {
    const p0 = dekodPlan(new URLSearchParams(location.search).get("p"));
    const fag0 = p0 ? p0.fag : (window.Fag && window.Fag.hent && window.Fag.hent()) === "f2" ? "f2" : "f1";
    app.innerHTML = `<section class="opg-steg">
        <h2><span class="opg-stegnr">1</span> Lag en plan</h2>
        <div class="opg-fagvalg" role="group" aria-label="Fag">${Object.entries(FAGNAVN).map(([f, n]) => `<button type="button" class="knapp liten${f === fag0 ? " aktiv" : " lys"}" data-fag="${f}">${n}</button>`).join("")}</div>
        <p>Kryss av temaene eleven skal jobbe med, og velg nivået eleven skal begynne på. Eleven får temaene i rekkefølgen under.</p>
        <div id="hdi-velg" class="opg-velg"></div>
        <div class="opg-innst">
          <label class="opg-bred">Tittel (valgfritt, eleven ser den) <input type="text" id="hdi-tittelfelt" maxlength="80" placeholder="For eksempel: Repetisjon etter halvårsprøven"></label>
          <button type="button" class="knapp" id="hdi-lag">Lag lenke</button>
          <span id="hdi-lag-melding" class="opg-melding feil" role="status"></span>
        </div>
        <div id="hdi-lenke" class="hdi-lenke" hidden>
          <p><strong>Lenke til eleven:</strong></p>
          <p><input type="text" id="hdi-lenkefelt" class="hdi-lenkefelt" readonly> <button type="button" class="knapp liten" id="hdi-kopier-lenke">Kopier</button> <a id="hdi-apne" class="knapp liten lys" target="_blank" rel="noopener">Åpne</a></p>
          <p class="jk-dempet">Planen har koden <strong id="hdi-planid"></strong>, og kvitteringene fra elevene merkes med den. Lag en ny lenke for hver elev som skal ha en egen plan. Samme lenke kan deles med flere elever.</p>
        </div>
      </section>
      <section class="opg-steg">
        <h2><span class="opg-stegnr">2</span> Les kvitteringene</h2>
        <p>Elevene lager en kvittering på siden sin og sender den til deg. Lim inn én eller flere kvitteringer (resten av teksten i meldingen gjør ikke noe). Kvitteringene lagres bare i denne nettleseren. Den nyeste kvitteringen fra hver elev i hver plan vises.</p>
        <label for="hdi-inn" class="hopp">Kvitteringer</label>
        <textarea id="hdi-inn" class="hdi-kodefelt" rows="4" placeholder="HDI1.…"></textarea>
        <p><button type="button" class="knapp" id="hdi-les">Les inn</button> <button type="button" class="knapp lys" id="hdi-tom">Fjern alle</button> <span id="hdi-lest" class="jk-dempet" role="status"></span></p>
        <div id="hdi-tabell"></div>
      </section>`;
    let fag = fag0;
    const valgt = new Map(p0 ? p0.temaer.map((x) => [x.id, x.start]) : []);
    const velg = app.querySelector("#hdi-velg");
    if (p0) app.querySelector("#hdi-tittelfelt").value = p0.tittel;
    function tegnValg() {
      const kap = [...new Set(O.temaer.filter((t) => t.fag === fag && malerI(t.id).length).map((t) => t.kapittel))];
      velg.innerHTML = kap.map((k) => `<fieldset><legend>${esc(k)}</legend>${O.temaer.filter((t) => t.fag === fag && t.kapittel === k && malerI(t.id).length).map((t) => {
        const niv = trapp(t.id, 1);
        return `<div class="hdi-valg"><label><input type="checkbox" data-tema="${t.id}"${valgt.has(t.id) ? " checked" : ""}> ${esc(t.navn)}</label>
          <select data-start="${t.id}" aria-label="Startnivå for ${esc(t.navn)}" title="Startnivå">${niv.map((n) => `<option value="${n}"${(valgt.get(t.id) || niv[0]) === n ? " selected" : ""}>nivå ${n}</option>`).join("")}</select></div>`;
      }).join("")}</fieldset>`).join("");
      for (const c of velg.querySelectorAll("[data-tema]")) c.onchange = () => { if (c.checked) valgt.set(c.dataset.tema, +velg.querySelector(`[data-start="${c.dataset.tema}"]`).value); else valgt.delete(c.dataset.tema); };
      for (const s of velg.querySelectorAll("[data-start]")) s.onchange = () => { const c = velg.querySelector(`[data-tema="${s.dataset.start}"]`); c.checked = true; valgt.set(s.dataset.start, +s.value); };
    }
    tegnValg();
    for (const b of app.querySelectorAll("[data-fag]")) b.onclick = () => {
      fag = b.dataset.fag; valgt.clear();
      for (const k of app.querySelectorAll("[data-fag]")) { k.classList.toggle("aktiv", k === b); k.classList.toggle("lys", k !== b); }
      tegnValg();
    };
    app.querySelector("#hdi-lag").onclick = () => {
      // Temaene i samme rekkefølge som i faget (fra grunnleggende til mer avansert)
      const temaer = O.temaer.filter((t) => valgt.has(t.id)).map((t) => ({ id: t.id, start: valgt.get(t.id) }));
      const melding = app.querySelector("#hdi-lag-melding");
      melding.textContent = temaer.length ? "" : "Kryss av minst ett tema.";
      if (!temaer.length) { app.querySelector("#hdi-lenke").hidden = true; return; }
      const plan = { fag, id: nyId(), tittel: app.querySelector("#hdi-tittelfelt").value.trim(), temaer };
      const lenke = planLenke(plan, "hent-deg-inn.html");
      app.querySelector("#hdi-lenkefelt").value = lenke;
      app.querySelector("#hdi-apne").href = lenke;
      app.querySelector("#hdi-planid").textContent = plan.id;
      app.querySelector("#hdi-lenke").hidden = false;
      app.querySelector("#hdi-lenkefelt").select();
    };
    app.querySelector("#hdi-kopier-lenke").onclick = async () => {
      const f = app.querySelector("#hdi-lenkefelt");
      try { await navigator.clipboard.writeText(f.value); } catch (e) { f.select(); document.execCommand("copy"); }
    };

    // Kvitteringene: lagret per plan og elev, den nyeste vinner
    const NOKKEL = "hdi-laerer";
    const lagret = () => hent(NOKKEL) || {};
    const nokkel = (k) => k.id + "|" + k.navn.toLowerCase();
    const framgang = (k) => k.temaer.reduce((a, t) => a + t.ferdig * 10 + t.antall + (t.test || 0), 0);
    function tegnTabell() {
      const alle = Object.values(lagret()).map(dekodKvittering).filter((k) => k.ok);
      const her = app.querySelector("#hdi-tabell");
      if (!alle.length) { her.innerHTML = '<p class="jk-dempet">Ingen kvitteringer ennå.</p>'; return; }
      const ider = O.temaer.map((t) => t.id).filter((id) => alle.some((k) => k.temaer.some((t) => t.id === id)));
      alle.sort((a, b) => a.id.localeCompare(b.id) || a.navn.localeCompare(b.navn, "nb"));
      const celle = (k, id) => {
        const t = k.temaer.find((x) => x.id === id);
        if (!t) return "<td></td>";
        const tr = trapp(id, t.start), topp = tr[tr.length - 1];
        const kl = t.test != null && t.test >= MESTRET ? "mestret" : t.ferdig >= topp ? "test" : t.forsok ? "jobber" : "ikke";
        const tekst = kl === "mestret" ? `Mestret (${t.test} %)` : kl === "test" ? (t.test != null ? `Test ${t.test} %` : "Klar for test")
          : kl === "jobber" ? `Nivå ${t.ferdig ? `${t.ferdig} ferdig` : `${t.start} påbegynt`}` : "Ikke startet";
        return `<td class="hdi-celle ${kl}" title="Startnivå ${t.start}. ${t.antall} oppgaver riktig av ${t.forsok} påbegynt.">${tekst}<small>${t.antall}/${t.forsok} oppg.</small></td>`;
      };
      her.innerHTML = `<div class="hdi-tabellrom"><table class="hdi-tabell">
        <thead><tr><th>Elev</th><th>Plan</th><th>Sist aktiv</th>${ider.map((id) => `<th>${esc(tema(id) ? tema(id).navn : id)}</th>`).join("")}<th></th></tr></thead>
        <tbody>${alle.map((k) => `<tr><th scope="row">${esc(k.navn)}</th><td>${esc(k.id)}${k.tittel ? `<small>${esc(k.tittel)}</small>` : ""}</td><td>${dato(k.sist)}</td>${ider.map((id) => celle(k, id)).join("")}
          <td><button type="button" class="opg-lenkeknapp" data-fjern="${esc(nokkel(k))}" aria-label="Fjern ${esc(k.navn)}">Fjern</button></td></tr>`).join("")}</tbody></table></div>
        <p class="jk-dempet">Mestret = minst ${MESTRET} % på minitesten. «Klar for test» betyr at eleven har fullført alle nivåene. Tallene under er oppgaver løst riktig uten løsningsforslag, av alle oppgavene eleven har begynt på.</p>`;
      for (const b of her.querySelectorAll("[data-fjern]")) b.onclick = () => { const l = lagret(); delete l[b.dataset.fjern]; lagre(NOKKEL, l); tegnTabell(); };
    }
    app.querySelector("#hdi-les").onclick = () => {
      const felt = app.querySelector("#hdi-inn");
      const koder = felt.value.match(/HDI1\.[A-Za-z0-9_-]+\.[a-z0-9]+/g) || [];
      const l = lagret();
      let nye = 0;
      const feil = [];
      for (const kode of koder) {
        const k = dekodKvittering(kode);
        if (!k.ok) { feil.push(k.grunn); continue; }
        const g = l[nokkel(k)] && dekodKvittering(l[nokkel(k)]);
        if (!g || !g.ok || k.sist > g.sist || (k.sist === g.sist && framgang(k) >= framgang(g))) { l[nokkel(k)] = kode; nye++; }
      }
      lagre(NOKKEL, l);
      app.querySelector("#hdi-lest").textContent = !koder.length ? "Fant ingen kvitteringer i teksten." : `${nye} lest inn.${feil.length ? ` ${feil.length} avvist (${[...new Set(feil)].join(", ")}).` : ""}`;
      if (nye) felt.value = "";
      tegnTabell();
    };
    app.querySelector("#hdi-tom").onclick = () => { if (confirm("Fjerne alle kvitteringene fra denne nettleseren?")) { lagre(NOKKEL, {}); tegnTabell(); } };
    tegnTabell();
  }

  window.OPPG_HENT = { kodPlan, dekodPlan, kodKvittering, dekodKvittering, trapp };
  if (app.dataset.modus === "hent") elev();
  else laerer();
})();
