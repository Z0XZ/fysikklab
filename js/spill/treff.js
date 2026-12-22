// Treff målet (fysikklab.no/spill/treff-maalet) og Feltlabyrinten (spill/feltlabyrinten): spillet, animasjonen og topplisten.
// Brettene ligger i js/spill/treff-brett.js. Konkurransen går gjennom Supabase (bygg/supabase/spill.sql) via JK_API.rpc i js/jk-api.js.
//
// Øv: tallene trekkes i nettleseren. Eleven kan skyte så mange ganger hun vil, og se løsningen.
// Konkurranse: serveren trekker tallene og gir poengene. Ett skudd per brett. Til slutt kan eleven legge seg inn på topplisten.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const app = $("treff");
  if (!app) return;
  const { TYPER, BANER, k, t3 } = TREFF;
  const LAGER = app.dataset.lager || "fl-treff-runde";
  // Banene på denne siden (Treff målet: f1 og f2, Feltlabyrinten: felt)
  const SIDEBANER = (app.dataset.baner || "f1,f2").split(","), STANDARD = app.dataset.standard || "f2";

  const S = {
    bane: "f2", modus: "ov",
    brett: null,        // { type, p }
    skutt: false,       // har skutt på dette brettet (i konkurransen: svaret er sendt)
    runde: null,        // konkurransen: { runde, bane, brett: [...], svar: [{ svar, poeng, fasit }], sum }
    anim: null,
  };

  // ------------------------------------------------------------ Tegning
  const lerret = $("tr-lerret");
  const l = Sim.lerret(lerret, () => tegnScene(S.siste || null, S.sisteT || 0, S.foer));
  // Tegner i verdenskoordinater (meter). Bakken (y = 0) ligger nede, og skalaen er lik i begge retninger.
  function tegner(omr) {
    const c = l.ctx, f = l.f, B = l.b, H = l.h, m = 24;
    const s = Math.min((B - 2 * m) / (omr.x1 - omr.x0), (H - 2 * m) / (omr.y1 - omr.y0));
    const ox = m + (B - 2 * m - s * (omr.x1 - omr.x0)) / 2;
    const X = (x) => ox + (x - omr.x0) * s, Y = (y) => H - m - (y - omr.y0) * s;
    const strek = (farge, b = 1.5, stiplet = false) => { c.strokeStyle = farge; c.lineWidth = b; c.setLineDash(stiplet ? [5, 4] : []); };
    const skrevet = [];   // boksene til tekstene som er skrevet i dette bildet
    const tekst = (x, y, t, just = "center", farge = f.blekk, str = 13) => { c.fillStyle = farge; c.font = `${str}px ${Sim.SANS}`; c.textAlign = just; c.textBaseline = "middle";
      if (x <= 0 || x >= B) { c.fillText(t, x, y); return; }
      // Tekst nær kanten kuttes ikke. Den flyttes litt opp eller ned hvis den ville havnet oppå en annen.
      if (String(t).trim()) {
        const q = c.measureText(t), inn = Math.max(0, 4 - x + q.actualBoundingBoxLeft) - Math.max(0, x + q.actualBoundingBoxRight - B + 4);
        const boks = (dy) => [x + inn - q.actualBoundingBoxLeft, y + dy - q.actualBoundingBoxAscent - 1, x + inn + q.actualBoundingBoxRight, y + dy + q.actualBoundingBoxDescent + 1];
        const ledig = (r) => r[1] > 0 && r[3] < H && !skrevet.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]);
        const dy = [0, -3, 3, -6, 6, -9, 9, -12, 12, -15, 15, -18, 18, -22, 22, -26, 26, -30, 30].find((v) => ledig(boks(v))) ?? 0;
        skrevet.push(boks(dy)); y += dy;
      }
      Sim.hold(l, t, x, y);
    };
    const d = {
      s, X, Y, c, f, B, H, tekst,
      bakke(x0, x1, planet = false) {
        c.fillStyle = planet ? f["rute-sterk"] : f.rute; c.fillRect(0, Y(0), B, H - Y(0));
        strek(f.blekk, 1.5); c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(B, Y(0)); c.stroke();
        void x0; void x1;
      },
      linje(x0, y0, x1, y1, stiplet = false) { strek(f.blekk, 1.5, stiplet); c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1)); c.stroke(); c.setLineDash([]); },
      strek(x0, y0, x1, y1, etikett) {
        strek(f.dempet, 1); c.beginPath(); c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1)); c.stroke();
        const v = Math.atan2(Y(y1) - Y(y0), X(x1) - X(x0)), nx = -Math.sin(v) * 5, ny = Math.cos(v) * 5;
        for (const [x, y] of [[x0, y0], [x1, y1]]) { c.beginPath(); c.moveTo(X(x) - nx, Y(y) - ny); c.lineTo(X(x) + nx, Y(y) + ny); c.stroke(); }
        if (etikett) {
          const vertikal = Math.abs(X(x1) - X(x0)) < 2;
          tekst((X(x0) + X(x1)) / 2 + (vertikal ? 8 : 0), (Y(y0) + Y(y1)) / 2 + (vertikal ? 0 : 11), etikett, vertikal ? "left" : "center", f.dempet, 12);
        }
      },
      kule(x, y, r = 6) { c.fillStyle = f.f1; strek(f.blekk, 1.2); c.beginPath(); c.arc(X(x), Y(y) - (y <= 0.001 ? r : 0), r, 0, 2 * Math.PI); c.fill(); c.stroke(); },
      pakke(x, y) { c.fillStyle = f.f1; strek(f.blekk, 1.2); c.fillRect(X(x) - 6, Y(y) - 12, 12, 12); c.strokeRect(X(x) - 6, Y(y) - 12, 12, 12); },
      ballong(x, y, sprukket) {
        const px = X(x), py = Y(y);
        if (sprukket) {
          strek(f.f2, 2);
          for (let i = 0; i < 10; i++) { const v = (i * Math.PI) / 5; c.beginPath(); c.moveTo(px + 8 * Math.cos(v), py - 8 * Math.sin(v)); c.lineTo(px + 20 * Math.cos(v), py - 20 * Math.sin(v)); c.stroke(); }
          return;
        }
        strek(f.dempet, 1); c.beginPath(); c.moveTo(px, py + 2); c.quadraticCurveTo(px + 6, py + 20, px, py + 34); c.stroke();
        c.fillStyle = f.f2; c.beginPath(); c.ellipse(px, py - 14, 13, 16, 0, 0, 2 * Math.PI); c.fill();
      },
      stopplinje(x, etikett = "stopp") {
        strek(f.f2, 3); c.beginPath(); c.moveTo(X(x), Y(0) + 6); c.lineTo(X(x), Y(0) - 36); c.stroke();
        tekst(X(x), Y(0) - 46, etikett, "center", f.f2, 12);
      },
      bil(x, y, etikett = "") {
        const L = Math.max(4.4 * s, 34), h = L * 0.32, x1 = X(x), x0 = x1 - L, y0 = Y(y);
        c.fillStyle = f.f1; strek(f.blekk, 1.2);
        c.beginPath(); c.moveTo(x0, y0 - 6); c.lineTo(x0, y0 - h); c.lineTo(x0 + L * 0.25, y0 - h); c.lineTo(x0 + L * 0.38, y0 - h * 1.6); c.lineTo(x0 + L * 0.72, y0 - h * 1.6); c.lineTo(x0 + L * 0.85, y0 - h); c.lineTo(x1, y0 - h * 0.8); c.lineTo(x1, y0 - 6); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = f.blekk; for (const u of [0.22, 0.78]) { c.beginPath(); c.arc(x0 + L * u, y0 - 5, Math.max(4, h * 0.3), 0, 2 * Math.PI); c.fill(); }
        if (etikett) tekst(x0 + L / 2, y0 - h * 1.2, etikett, "center", f.papir, 12);
      },
      hand(x, y) { strek(f.dempet, 4); c.beginPath(); c.moveTo(X(x) - 22, Y(y) - 12); c.lineTo(X(x) - 4, Y(y) - 12); c.stroke(); },
      vogn(x, y, b) {
        const w = Math.max(b * s, 34), h = 14, x0 = X(x) - w / 2, y0 = Y(y);
        c.fillStyle = f.f2; strek(f.blekk, 1.2); c.fillRect(x0, y0 - h - 8, w, h); c.strokeRect(x0, y0 - h - 8, w, h);
        c.fillStyle = f.blekk; for (const u of [0.2, 0.8]) { c.beginPath(); c.arc(x0 + w * u, y0 - 4, 4, 0, 2 * Math.PI); c.fill(); }
      },
      kloss(x, y, b, h, vinkel = 0) {
        const w = Math.max(b * s, 18), hh = Math.max(h * s, 12);
        c.save(); c.translate(X(x), Y(y)); c.rotate((-vinkel * Math.PI) / 180);
        c.fillStyle = f.f1; strek(f.blekk, 1.2); c.fillRect(-w / 2, -hh, w, hh); c.strokeRect(-w / 2, -hh, w, hh); c.restore();
      },
      // Fjær fra x0 til x1 på nivået y. hoyde (piksler) er høyden på det fjæra skyver, så fjæra treffer midt på det.
      fjaer(x0, x1, y, hoyde = 16) {
        strek(f.blekk, 2); c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x0), Y(y) - Math.max(26, hoyde + 10)); c.stroke();
        strek(f.dempet, 1.5); c.beginPath(); const n = 8, py = Y(y) - hoyde / 2;
        for (let i = 0; i <= n; i++) { const px = X(x0) + ((X(x1) - X(x0)) * i) / n; c.lineTo(px, py + (i % 2 ? -5 : 5) * (i > 0 && i < n ? 1 : 0)); }
        c.stroke();
      },
      flagg(x, y) {
        strek(f.blekk, 1.5); c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x), Y(y) - 30); c.stroke();
        c.fillStyle = f.f2; c.beginPath(); c.moveTo(X(x), Y(y) - 30); c.lineTo(X(x) + 16, Y(y) - 25); c.lineTo(X(x), Y(y) - 20); c.closePath(); c.fill();
      },
      klippe(x0, y0, h) { c.fillStyle = f["rute-sterk"]; c.fillRect(X(x0), Y(h), X(0) - X(x0), Y(y0) - Y(h)); strek(f.blekk, 1.5); c.beginPath(); c.moveTo(X(x0), Y(h)); c.lineTo(X(0), Y(h)); c.lineTo(X(0), Y(y0)); c.stroke(); },
      fly(x, y) {
        const px = X(x), py = Y(y);
        c.fillStyle = f.blekk; c.beginPath(); c.ellipse(px, py, 22, 5, 0, 0, 2 * Math.PI); c.fill();
        c.beginPath(); c.moveTo(px - 4, py); c.lineTo(px - 12, py + 12); c.lineTo(px + 2, py); c.fill();
        c.beginPath(); c.moveTo(px - 18, py); c.lineTo(px - 24, py - 10); c.lineTo(px - 14, py); c.fill();
      },
      kast(x0, y0, vx, vy, gg, t, type = "kule") {
        // Banen fram til tiden t (eller til ballen treffer bakken)
        const tg = vy > 0 || y0 > 0 ? (vy + Math.sqrt(vy * vy + 2 * gg * y0)) / gg : 0, tt = Math.min(t, tg);
        strek(f.dempet, 1.2, true); c.beginPath();
        for (let i = 0; i <= 80; i++) { const u = (tt * i) / 80; const px = X(x0 + vx * u), py = Y(Math.max(0, y0 + vy * u - 0.5 * gg * u * u)); i ? c.lineTo(px, py) : c.moveTo(px, py); }
        c.stroke(); c.setLineDash([]);
        const x = x0 + vx * tt, y = Math.max(0, y0 + vy * tt - 0.5 * gg * tt * tt);
        if (type === "pakke") d.pakke(x, y); else d.kule(x, y);
      },
      kurv(x, y) {
        strek(f.blekk, 2); c.beginPath(); c.moveTo(X(x + 0.3), Y(y - 0.15)); c.lineTo(X(x + 0.3), Y(y + 0.9)); c.stroke();
        strek(f.dempet, 3); c.beginPath(); c.moveTo(X(x + 0.45), Y(y + 0.3)); c.lineTo(X(x + 0.45), Y(0)); c.stroke();
        strek(f.f2, 3); c.beginPath(); c.moveTo(X(x - 0.23), Y(y)); c.lineTo(X(x + 0.23), Y(y)); c.stroke();
        strek(f.dempet, 1); for (const u of [-0.2, 0, 0.2]) { c.beginPath(); c.moveTo(X(x + u), Y(y)); c.lineTo(X(x + u * 0.6), Y(y - 0.35)); c.stroke(); }
      },
      slede(x, y, skyves) {
        const w = Math.max(1.2 * s, 30), x1 = X(x) + w / 2, x0 = X(x) - w / 2, y0 = Y(y);
        c.fillStyle = f.f1; strek(f.blekk, 1.2); c.fillRect(x0, y0 - 16, w, 10); c.strokeRect(x0, y0 - 16, w, 10);
        strek(f.blekk, 2); c.beginPath(); c.moveTo(x0 - 4, y0 - 2); c.lineTo(x1 + 2, y0 - 2); c.quadraticCurveTo(x1 + 10, y0 - 2, x1 + 8, y0 - 12); c.stroke();
        if (skyves) { strek(f.f2, 2.5); c.beginPath(); c.moveTo(x0 - 34, y0 - 11); c.lineTo(x0 - 6, y0 - 11); c.stroke(); c.fillStyle = f.f2; c.beginPath(); c.moveTo(x0 - 4, y0 - 11); c.lineTo(x0 - 12, y0 - 16); c.lineTo(x0 - 12, y0 - 6); c.fill(); tekst(x0 - 24, y0 - 24, "F", "center", f.f2, 13); }
      },
    };
    return d;
  }
  // foer = true: startbildet før skuddet. Da skal scenen ikke vise noe som avslører svaret (fart, vinkel o.l.).
  function tegnScene(sc, t = 0, foer = false) {
    // Husk scenen før vi sjekker størrelsen: første gang siden lastes har lerretet ennå ikke fått størrelse,
    // og da tegnes scenen når Sim.lerret kaller tilbake etter tilpassingen.
    S.siste = sc; S.sisteT = t; S.foer = foer;
    if (!l.b) return;
    l.tom();
    if (!sc) return;
    sc.tegn(tegner(sc.omr), t, foer);
  }

  function animer(sc, ferdig) {
    if (S.anim) cancelAnimationFrame(S.anim);
    const varighet = Math.min(4, Math.max(1.2, sc.T)) * 1000;   // animasjonen tar 1,2–4 s
    let start = null;
    const bilde = (naa) => {
      if (start === null) start = naa;
      const u = Math.min(1, (naa - start) / varighet);
      tegnScene(sc, u * sc.T);
      if (u < 1) S.anim = requestAnimationFrame(bilde);
      else { S.anim = null; ferdig(); }
    };
    S.anim = requestAnimationFrame(bilde);
  }

  // ------------------------------------------------------------ Visning av et brett
  const fasitFor = (b) => TYPER[b.type].fasit(b.p);
  const forste = (f) => [].concat(f)[0];
  function visBrett(b, overskrift) {
    S.brett = b; S.skutt = false;
    const T = TYPER[b.type];
    $("tr-tittel").textContent = overskrift || T.navn;
    $("tr-oppg").innerHTML = T.tekst(b.p);
    // Kort teori til brett som bruker noe som ikke står i alle læreverk (T.info er HTML)
    const inf = info();
    inf.hidden = !T.info; inf.open = false;
    $("tr-info-innhold").innerHTML = T.info || "";
    $("tr-symbol").textContent = T.symbol + " =";
    $("tr-enhet").textContent = T.enhet;
    const inn = $("tr-svar");
    inn.value = ""; inn.disabled = false; $("tr-skyt").disabled = false; $("tr-leses").textContent = "";
    // Brett med flere svar (for eksempel to magnetfelt med styrke og retning)
    for (const id of ["tr-symbol", "tr-svar", "tr-enhet"]) $(id).hidden = !!T.deler;
    deler().innerHTML = (T.deler || []).map((d, i) =>
      `<span class="treff-del"><label class="treff-symbol" for="tr-del-${i}">${d.symbol} =</label><input id="tr-del-${i}" inputmode="decimal" spellcheck="false" aria-describedby="tr-leses"><span class="treff-enhet">${d.enhet}</span>` +
      (d.retning ? `<select id="tr-ret-${i}" aria-label="Retningen til ${d.symbol}"><option value="">velg retning</option><option value="-1">⊗ inn i skjermen</option><option value="1">⊙ ut av skjermen</option></select>` : "") + "</span>").join("");
    deler().hidden = !T.deler;
    $("tr-resultat").innerHTML = ""; $("tr-resultat").className = "treff-resultat";
    $("tr-los").hidden = true; $("tr-los").open = false;
    $("tr-igjen").hidden = true; $("tr-neste").hidden = true;
    // Startbildet: scenen uten skudd. Brett der figuren ville vist svaret (for eksempel høyden på startbakken)
    // har T.skisse(p), en verdi som ikke avhenger av svaret. Ellers tegnes scenen med riktig svar, men med foer = true.
    const start = T.skisse ? T.skisse(b.p) : T.deler ? fasitFor(b) : forste(fasitFor(b));
    tegnScene(T.scene(b.p, start, true), 0, true);   // scene(p, svar, foer): foer = startbildet
  }
  // Beholderen for svarfeltene til brett med flere deler. Lages i skjemaet hvis siden ikke har den.
  function deler() {
    let el = $("tr-deler");
    if (!el) { el = document.createElement("span"); el.id = "tr-deler"; el.className = "treff-deler"; $("tr-skjema").insertBefore(el, $("tr-skyt")); }
    return el;
  }
  // Teoriboksen lages rett under oppgaveteksten første gang den trengs
  function info() {
    let el = $("tr-info");
    if (!el) {
      el = document.createElement("details"); el.id = "tr-info"; el.className = "treff-los treff-info";
      el.innerHTML = '<summary>Litt teori</summary><div id="tr-info-innhold"></div>';
      $("tr-oppg").after(el);
    }
    return el;
  }
  const retningTekst =(x) => (x < 0 ? "inn i skjermen (⊗)" : "ut av skjermen (⊙)");
  // Leser svaret: et tall, eller en liste for brett med flere deler. Gir { svar } eller { feil }.
  function lesSvar(T) {
    if (!T.deler) {
      const v = TREFF.lesTall($("tr-svar").value);
      return v === null || v <= 0 ? { feil: "Skriv et positivt tall, for eksempel 12,5.", fokus: $("tr-svar") } : { svar: v };
    }
    const svar = [];
    for (const [i, d] of T.deler.entries()) {
      const v = TREFF.lesTall($(`tr-del-${i}`).value);
      if (v === null || v <= 0) return { feil: `Skriv et positivt tall for ${d.symbol}.`, fokus: $(`tr-del-${i}`) };
      let r = 1;
      if (d.retning) { r = Number($(`tr-ret-${i}`).value); if (!r) return { feil: `Velg retningen til ${d.symbol}.`, fokus: $(`tr-ret-${i}`) }; }
      svar.push(r * v);
    }
    return { svar };
  }
  function lasSvar(las) {
    $("tr-svar").disabled = las;
    for (const el of deler().querySelectorAll("input, select")) el.disabled = las;
  }
  function visLosning(b, fasit) {
    const T = TYPER[b.type], f = [].concat(fasit);
    const riktig = T.deler ? T.deler.map((d, i) => `${d.symbol} = ${TREFF.tall(Math.abs(f[i]))} ${d.enhet}${d.retning ? " " + retningTekst(f[i]) : ""}`).join(", ")
      : `${T.symbol} = ${f.map((x) => TREFF.tall(x)).join(" eller ")} ${T.enhet}`;
    $("tr-los-innhold").innerHTML = T.losning(b.p).map((x) => `<p>${x}</p>`).join("") + `<p><strong>Riktig svar: ${riktig}</strong></p>`;
    $("tr-los").hidden = false;
  }
  function visResultat(b, svar, fasit, pn) {
    const T = TYPER[b.type], r = $("tr-resultat");
    const prosent = (e) => `${k(e * 100, e < 0.1 ? 1 : 0)} %`;
    let treff, avvikTekst;
    if (T.deler) {
      treff = TREFF.treffDeler(svar, fasit);
      avvikTekst = T.deler.map((d, i) => (Math.sign(svar[i]) !== Math.sign(fasit[i]) ? `${d.symbol} har feil retning` : `${d.symbol} var ${prosent(TREFF.avvik(svar[i], fasit[i]))} fra riktig svar`)).join(", ") + ".";
    } else {
      const e = TREFF.avvik(svar, fasit);
      treff = e <= TREFF.TREFFGRENSE; avvikTekst = `Svaret ditt var ${prosent(e)} fra riktig svar.`;
    }
    r.className = "treff-resultat " + (treff ? "treff" : pn > 0 ? "nesten" : "bom");
    r.innerHTML = `<strong>${treff ? "Treff!" : pn > 0 ? "Nesten!" : "Bom."}</strong> ${T.utfall(b.p, svar)} ` +
      `<span class="treff-avvik">${avvikTekst} ${pn} poeng.</span>`;
  }

  // Leser svaret og viser hvordan tallet blir tolket
  $("tr-svar").addEventListener("input", () => {
    const v = TREFF.lesTall($("tr-svar").value);
    $("tr-leses").textContent = $("tr-svar").value.trim() ? (v === null ? "Skriv et tall, for eksempel 12,5 eller 3,1 · 10^2." : `Leses som ${TREFF.tall(v, 4)} ${TYPER[S.brett.type].enhet}`) : "";
  });
  $("tr-skjema").addEventListener("input", (ev) => {
    const T = S.brett && TYPER[S.brett.type];
    if (!T || !T.deler || ev.target.id === "tr-svar") return;
    $("tr-leses").textContent = "Leses som " + T.deler.map((d, i) => {
      const v = TREFF.lesTall($(`tr-del-${i}`).value);
      return `${d.symbol} = ${v === null ? "?" : TREFF.tall(v, 4)} ${d.enhet}`;
    }).join(", ");
  });

  $("tr-skjema").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (S.anim || !S.brett) return;
    const b = S.brett, T = TYPER[b.type], lest = lesSvar(T);
    if (lest.feil) { $("tr-leses").textContent = lest.feil; lest.fokus.focus(); return; }
    const svar = lest.svar;
    if (S.modus === "ov") {
      $("tr-skyt").disabled = true;
      animer(T.scene(b.p, svar), () => {
        const fasit = fasitFor(b), pn = T.deler ? TREFF.poengDeler(svar, fasit) : TREFF.poeng(svar, fasit);
        visResultat(b, svar, fasit, pn);
        S.skutt = true; $("tr-skyt").disabled = false;
        $("tr-igjen").hidden = false; $("tr-neste").hidden = false; $("tr-neste").textContent = "Nye tall";
        visLosning(b, fasit);
      });
      return;
    }
    // Konkurranse: send svaret først, så serveren har det før animasjonen
    const R = S.runde, nr = R.svar.length;
    $("tr-skyt").disabled = true; lasSvar(true);
    let res;
    try {
      res = await JK_API.rpc(T.deler ? "fl_treff_svarliste" : "fl_treff_svar", { p_runde: R.runde, p_nr: nr, p_svar: svar });
    } catch (err) {
      $("tr-leses").textContent = err.message; $("tr-skyt").disabled = false; lasSvar(false);
      return;
    }
    R.svar.push({ svar, poeng: res.poeng, fasit: res.fasit }); R.sum = res.sum; lagreRunde();
    S.skutt = true;
    oppdaterFramdrift();
    animer(T.scene(b.p, svar), () => {
      visResultat(b, svar, res.fasit, res.poeng);
      visLosning(b, res.fasit);
      $("tr-neste").hidden = false;
      $("tr-neste").textContent = res.ferdig ? "Se resultatet" : "Neste brett";
      $("tr-neste").focus();
    });
  });

  $("tr-igjen").addEventListener("click", () => { const b = S.brett; visBrett(b, TYPER[b.type].navn); $("tr-svar").focus(); });
  $("tr-neste").addEventListener("click", () => {
    if (S.modus === "ov") { nyttOvebrett(); return; }
    const R = S.runde;
    if (R.svar.length >= R.brett.length) visSlutt(); else visKonkBrett();
  });

  // ------------------------------------------------------------ Øving
  function fyllTyper() {
    $("tr-type").innerHTML = BANER[S.bane].brett.map((id, i) => `<option value="${id}">${i + 1}. ${TYPER[id].navn}</option>`).join("");
  }
  function nyttOvebrett() { visBrett(TREFF.lagBrett($("tr-type").value)); }
  $("tr-type").addEventListener("change", nyttOvebrett);
  $("tr-nye").addEventListener("click", nyttOvebrett);

  // ------------------------------------------------------------ Konkurranse
  function lagreRunde() { try { localStorage.setItem(LAGER, JSON.stringify({ ...S.runde, lagretTid: Date.now() })); } catch (e) { /* privat modus */ } }
  function hentRunde() {
    try {
      const r = JSON.parse(localStorage.getItem(LAGER) || "null");
      return r && Date.now() - r.lagretTid < 2.5 * 3600 * 1000 ? r : null;
    } catch (e) { return null; }
  }
  function oppdaterFramdrift() {
    const R = S.runde;
    $("tr-framdrift").textContent = S.modus === "konk" && R ? `Brett ${Math.min(R.svar.length + (S.skutt ? 0 : 1), R.brett.length)} av ${R.brett.length} · ${R.sum} poeng` : "";
  }
  function visKonkBrett() {
    const R = S.runde, nr = R.svar.length;
    visBrett(R.brett[nr], `${nr + 1}. ${TYPER[R.brett[nr].type].navn}`);
    oppdaterFramdrift();
    $("tr-svar").focus();
  }
  async function startKonk() {
    const knapp = $("tr-start");
    knapp.disabled = true; $("tr-konk-melding").textContent = "Starter …";
    try {
      const r = await JK_API.rpc("fl_treff_start", { p_bane: S.bane });
      S.runde = { runde: r.runde, bane: S.bane, brett: r.brett, svar: [], sum: 0 };
      lagreRunde();
      $("tr-konk-melding").textContent = "";
      visDel("spill");
      visKonkBrett();
    } catch (e) {
      $("tr-konk-melding").textContent = e.message + " (Konkurransen trenger nett. Du kan øve uten nett.)";
    }
    knapp.disabled = false;
  }
  $("tr-start").addEventListener("click", startKonk);
  $("tr-fortsett").addEventListener("click", () => { S.runde = hentRunde(); if (!S.runde) return; visDel("spill"); if (S.runde.svar.length >= S.runde.brett.length) visSlutt(); else visKonkBrett(); });

  function visSlutt() {
    const R = S.runde, maks = R.brett.length * 100;
    visDel("slutt");
    $("tr-slutt-sum").textContent = `${R.sum} av ${maks} poeng`;
    $("tr-slutt-liste").innerHTML = R.brett.map((b, i) => { const s = R.svar[i]; return `<li>${TYPER[b.type].navn}: ${s ? s.poeng : 0} poeng</li>`; }).join("");
    $("tr-lagre").hidden = R.lagret || R.sum === 0;
    $("tr-lagre-melding").textContent = R.lagret ? `Du er lagt inn på topplisten som nummer ${R.lagret}.` : R.sum === 0 ? "Du trenger minst ett poeng for å komme på topplisten." : "";
    const lagret = Sim.hent("fl-treff-navn", null);
    if (lagret) { $("tr-navn").value = lagret.navn || ""; $("tr-skole").value = lagret.skole || ""; if (!$("tr-gruppe").value) $("tr-gruppe").value = lagret.gruppe || ""; }
  }
  $("tr-lagre").addEventListener("submit", async (e) => {
    e.preventDefault();
    const R = S.runde, navn = $("tr-navn").value.trim(), skole = $("tr-skole").value.trim(), gruppe = $("tr-gruppe").value.trim();
    try {
      const r = await JK_API.rpc("fl_treff_lagre", { p_runde: R.runde, p_navn: navn, p_skole: skole, p_gruppe: gruppe });
      R.lagret = r.plass; lagreRunde();
      Sim.lagre("fl-treff-navn", { navn, skole, gruppe });
      $("tr-lagre").hidden = true;
      $("tr-lagre-melding").textContent = `Du er lagt inn på topplisten som nummer ${r.plass} av alle tider i denne banen.`;
      if (gruppe) $("tr-tl-gruppe").value = gruppe;
      visToppliste();
    } catch (err) { $("tr-lagre-melding").textContent = err.message; }
  });
  $("tr-ny-runde").addEventListener("click", () => { S.runde = null; try { localStorage.removeItem(LAGER); } catch (e) { /* */ } velgModus("konk"); });

  // ------------------------------------------------------------ Toppliste
  const tid = (sek) => `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, "0")}`;
  const vask = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  async function visToppliste() {
    const ut = $("tr-tl");
    $("tr-tl-tittel").textContent = BANER[S.bane].navn;
    ut.innerHTML = "<p class=\"treff-dempet\">Henter topplisten …</p>";
    try {
      const rader = await JK_API.rpc("fl_treff_toppliste", { p_bane: S.bane, p_periode: $("tr-tl-periode").value, p_gruppe: $("tr-tl-gruppe").value.trim() });
      ut.innerHTML = rader.length ? `<table class="treff-tabell"><thead><tr><th>#</th><th>Navn</th><th>Skole</th><th>Poeng</th><th>Tid</th><th>Dato</th></tr></thead><tbody>${rader.map((r, i) =>
        `<tr><td>${i + 1}</td><td>${vask(r.navn)}</td><td>${vask(r.skole)}</td><td>${r.poeng}</td><td>${tid(r.sek)}</td><td>${r.dato}</td></tr>`).join("")}</tbody></table>` :
        "<p class=\"treff-dempet\">Ingen på listen ennå. Bli den første!</p>";
    } catch (e) {
      ut.innerHTML = `<p class="treff-dempet">Topplisten er ikke tilgjengelig akkurat nå. (${vask(e.message)})</p>`;
    }
  }
  $("tr-tl-periode").addEventListener("change", visToppliste);
  $("tr-tl-gruppe").addEventListener("change", visToppliste);

  // ------------------------------------------------------------ Valg av bane og modus
  function visDel(del) {
    for (const [id, d] of [["tr-ov-valg", "ov"], ["tr-konk-start", "konkstart"], ["tr-spill", "spill"], ["tr-slutt", "slutt"]]) {
      $(id).hidden = !(d === del || (del === "spill" && d === "ov" && S.modus === "ov"));
    }
    if (del === "spill" || del === "ov") requestAnimationFrame(() => l.tilpass());
  }
  function velgModus(m) {
    S.modus = m;
    for (const b of app.querySelectorAll("[data-modus]")) b.setAttribute("aria-pressed", String(b.dataset.modus === m));
    if (m === "ov") { visDel("spill"); nyttOvebrett(); }
    else {
      visDel("konkstart");
      const r = hentRunde();
      $("tr-fortsett").hidden = !(r && r.bane === S.bane && !r.lagret);
      $("tr-konk-antall").textContent = `${BANER[S.bane].brett.length} brett, maks ${BANER[S.bane].brett.length * 100} poeng`;
    }
    oppdaterFramdrift();
  }
  function velgBane(b) {
    S.bane = b;
    for (const x of app.querySelectorAll("[data-bane]")) x.setAttribute("aria-pressed", String(x.dataset.bane === b));
    fyllTyper();
    velgModus(S.modus);
    visToppliste();
    const a = new URL(location.href); a.searchParams.set("bane", b); history.replaceState(null, "", a);
  }
  for (const b of app.querySelectorAll("[data-bane]")) b.addEventListener("click", () => velgBane(b.dataset.bane));
  for (const b of app.querySelectorAll("[data-modus]")) b.addEventListener("click", () => velgModus(b.dataset.modus));

  const fraAdresse = new URLSearchParams(location.search);
  if (fraAdresse.get("gruppe")) { $("tr-tl-gruppe").value = fraAdresse.get("gruppe"); $("tr-gruppe").value = fraAdresse.get("gruppe"); }
  if (fraAdresse.get("modus") === "konk") S.modus = "konk";
  velgBane(SIDEBANER.includes(fraAdresse.get("bane")) ? fraAdresse.get("bane") : STANDARD);
})();
