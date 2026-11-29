// Kretstegner: Tegn koblingsskjemaer til oppgaver og prøver, og lagre dem som SVG eller PNG.
// Lerretet er 1000 × 625 enheter med rutenett på 25. y går nedover som i SVG.
// Komponenter og ledninger går mellom to punkter a og b. Symbolet ligger midt mellom punktene, og resten er ledning.
// Knutepunkter tegnes automatisk der tre eller flere ledningsender møtes, eller der en ende treffer midt på en ledning.
// Symbolene følger vanlig europeisk skikk (IEC 60617): motstand som rektangel, lyspære som sirkel med kryss.

(function () {
  const app = document.getElementById("kt-app");
  if (!app) return;
  const $ = (id) => document.getElementById(id);
  const svg = $("kt-svg"), innhold = $("kt-innhold"), valgLag = $("kt-valg"), panel = $("kt-egenskaper"), status = $("kt-status");
  const NOKKEL = "kt-krets", RUTE = 25, FONT = "Times New Roman, Times, serif", BLAA = "#1a73e8";

  const f = (x) => Math.round(x * 100) / 100;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const kopi = (o) => JSON.parse(JSON.stringify(o));
  const lik = (p, q) => Math.abs(p[0] - q[0]) < 0.5 && Math.abs(p[1] - q[1]) < 0.5;

  // ---------- Tekst med senket og hevet skrift (som i figurgeneratoren) ----------
  const GRESK = { alpha: "α", beta: "β", gamma: "γ", delta: "δ", Delta: "Δ", epsilon: "ε", varepsilon: "ε", eta: "η", theta: "θ", lambda: "λ", mu: "μ", pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", omega: "ω", Omega: "Ω", cdot: "·", deg: "°", approx: "≈", times: "×", infty: "∞" };
  function tolk(s) {
    s = String(s || "").replace(/\\([A-Za-z]+)/g, (m, n) => GRESK[n] || m);
    const deler = []; let i = 0, buf = "", k = true;
    const ut = (niv, t) => { if (t) deler.push({ niv, t, k: k && /[A-Za-zα-ωΑ-Ω]/.test(t) && !/^[ΩΔ°]/.test(t) }); };
    while (i < s.length) {
      const ch = s[i];
      if (ch === "*") { ut(0, buf); buf = ""; k = !k; i++; }
      else if ((ch === "_" || ch === "^") && i + 1 < s.length) {
        ut(0, buf); buf = "";
        const niv = ch === "_" ? -1 : 1; let t;
        if (s[i + 1] === "{") { const j = s.indexOf("}", i + 2); t = j < 0 ? s.slice(i + 2) : s.slice(i + 2, j); i = j < 0 ? s.length : j + 1; }
        else { t = s[i + 1]; i += 2; }
        // Senket skrift (R_1) settes rett, hevet skrift følger resten
        deler.push({ niv, t, k: niv > 0 && k });
      } else {
        // Tall, mellomrom, likhetstegn og enheter skrives rett, bokstaver i symboler kursiv
        buf += ch; i++;
      }
    }
    ut(0, buf);
    // Del vanlig tekst i symbol (kursiv) og resten (rett): «R = 10 Ω» gir kursiv R og rett « = 10 Ω»
    const ut2 = [];
    for (const d of deler) {
      if (d.niv !== 0) { ut2.push(d); continue; }
      const m = d.t.match(/^([A-Za-zα-ωεθλμπρστφω]+)?([\s\S]*)$/);
      if (m[1] && /^[A-Za-zα-ω]{1,2}$/.test(m[1])) { ut2.push({ niv: 0, t: m[1], k: true }); if (m[2]) ut2.push({ niv: 0, t: m[2], k: false }); }
      else ut2.push({ niv: 0, t: d.t, k: false });
    }
    return ut2;
  }
  const maaler = document.createElement("canvas").getContext("2d");
  function maal(deler, S) {
    let W = 0;
    for (const d of deler) { d.S = d.niv ? S * 0.68 : S; maaler.font = (d.k ? "italic " : "") + d.S + "px " + FONT; d.w = maaler.measureText(d.t).width; W += d.w; }
    return W;
  }
  const tekstBredde = (s, S) => maal(tolk(s), S);
  function tekstSVG(s, x, y, S = 20, anker = "midt") {
    const deler = tolk(s); if (!deler.length) return "";
    const W = maal(deler, S), x0 = anker === "venstre" ? x : anker === "hoyre" ? x - W : x - W / 2, base = y + S * 0.33;
    let ts = "", forrige = 0;
    for (const d of deler) { const off = d.niv < 0 ? S * 0.3 : d.niv > 0 ? -S * 0.4 : 0; ts += `<tspan dy="${f(off - forrige)}" font-size="${f(d.S)}" font-style="${d.k ? "italic" : "normal"}">${esc(d.t)}</tspan>`; forrige = off; }
    return `<text x="${f(x0)}" y="${f(base)}" font-family="${FONT}" font-size="${S}" fill="#000000">${ts}</text>`;
  }

  // ---------- Komponentene ----------
  // h er halve lengden av symbolet langs ledningen, d er hvor langt etiketten skal stå fra ledningen.
  const T = {
    ledning: { navn: "Ledning", h: 0, d: 14, etikett: false },
    motstand: { navn: "Motstand", h: 30, d: 22, std: "R" },
    reostat: { navn: "Variabel motstand", h: 30, d: 28, std: "R" },
    lampe: { navn: "Lyspære", h: 16, d: 24, std: "" },
    batteri: { navn: "Batteri (celle)", h: 7, d: 34, std: "", retning: true, pm: true },
    batterier: { navn: "Batteri med flere celler", h: 21, d: 34, std: "", retning: true, pm: true },
    likspenning: { navn: "Spenningskilde", h: 18, d: 28, std: "", retning: true, pm: true },
    veksel: { navn: "Vekselspenningskilde", h: 18, d: 28, std: "" },
    bryter: { navn: "Bryter", h: 22, d: 28, std: "", bryter: true },
    ampere: { navn: "Amperemeter", h: 16, d: 24, std: "" },
    volt: { navn: "Voltmeter", h: 16, d: 24, std: "" },
    diode: { navn: "Diode", h: 12, d: 22, std: "", retning: true },
    lysdiode: { navn: "Lysdiode", h: 12, d: 30, std: "", retning: true },
    kondensator: { navn: "Kondensator", h: 7, d: 26, std: "C" },
    spole: { navn: "Spole", h: 28, d: 20, std: "L" },
    sikring: { navn: "Sikring", h: 24, d: 18, std: "" },
    motor: { navn: "Motor", h: 18, d: 28, std: "" },
    spenningspil: { navn: "Spenningspil", h: 0, d: 16, std: "U", retning: true },
    knute: { navn: "Knutepunkt", punkt: true },
    klemme: { navn: "Tilkoblingspunkt", punkt: true, std: "A" },
    strompil: { navn: "Strømpil", punkt: true, std: "I" },
    tekst: { navn: "Tekst", punkt: true, std: "Tekst" },
  };

  function symbol(e, lw) {
    const L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]), m = L / 2, t = T[e.type], h = Math.min(t.h, m);
    const s = `stroke="#000" stroke-width="${lw}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    const ledn = t.h && L > 2 * h ? `<path d="M0 0H${f(m - h)}M${f(m + h)} 0H${f(L)}" ${s}/>` : "";
    const sn = e.snudd ? -1 : 1;
    let k = "";
    switch (e.type) {
      case "ledning": k = `<path d="M0 0H${f(L)}" ${s}/>`; break;
      case "motstand": k = `<rect x="${f(m - 30)}" y="-10" width="60" height="20" ${s} fill="#fff"/>`; break;
      case "reostat": k = `<rect x="${f(m - 30)}" y="-10" width="60" height="20" ${s} fill="#fff"/><path d="M${f(m - 26)} 20L${f(m + 22)} -16" ${s}/><path d="M${f(m + 27)} -20L${f(m + 15)} -17L${f(m + 22)} -9Z" fill="#000"/>`; break;
      case "lampe": k = `<circle cx="${f(m)}" cy="0" r="16" ${s} fill="#fff"/><path d="M${f(m - 11.3)} -11.3L${f(m + 11.3)} 11.3M${f(m - 11.3)} 11.3L${f(m + 11.3)} -11.3" ${s}/>`; break;
      case "batteri": k = `<path d="M${f(m - 7 * sn)} -20V20" ${s}/><path d="M${f(m + 7 * sn)} -10V10" stroke="#000" stroke-width="${lw * 2.6}"/>`; break;
      case "batterier": k = `<path d="M${f(m - 21 * sn)} -20V20M${f(m + 7 * sn)} -20V20" ${s}/><path d="M${f(m - 7 * sn)} -10V10M${f(m + 21 * sn)} -10V10" stroke="#000" stroke-width="${lw * 2.6}"/><path d="M${f(m - 7 * sn)} 0H${f(m + 7 * sn)}" ${s} stroke-dasharray="3 3"/>`; break;
      case "likspenning": k = `<circle cx="${f(m)}" cy="0" r="18" ${s} fill="#fff"/><path d="M${f(m - 18)} 0H${f(m + 18)}" ${s}/>`; break;
      case "veksel": k = `<circle cx="${f(m)}" cy="0" r="18" ${s} fill="#fff"/><path d="M${f(m - 11)} 0C${f(m - 8)} -12 ${f(m - 3)} -12 ${f(m)} 0S${f(m + 8)} 12 ${f(m + 11)} 0" ${s}/>`; break;
      case "bryter": {
        const ende = e.apen ? `${f(m + 17)} -19` : `${f(m + 22)} -3`;
        k = `<path d="M${f(m - 22)} 0L${ende}" ${s}/><circle cx="${f(m - 22)}" cy="0" r="3.2" ${s} fill="#fff"/><circle cx="${f(m + 22)}" cy="0" r="3.2" ${s} fill="#fff"/>`; break;
      }
      case "ampere": case "volt": case "motor": k = `<circle cx="${f(m)}" cy="0" r="${e.type === "motor" ? 18 : 16}" ${s} fill="#fff"/>`; break;
      case "diode": case "lysdiode": {
        k = `<path d="M${f(m - 12 * sn)} -12L${f(m - 12 * sn)} 12L${f(m + 12 * sn)} 0Z" fill="#000" stroke="#000" stroke-width="${lw}" stroke-linejoin="round"/><path d="M${f(m + 12 * sn)} -12V12" ${s}/>`;
        if (e.type === "lysdiode") {
          const pil = (x0, y0) => `<path d="M${f(x0)} ${f(y0)}L${f(x0 + 9)} ${f(y0 - 11)}" ${s}/><path d="M${f(x0 + 11)} ${f(y0 - 14)}L${f(x0 + 3)} ${f(y0 - 10)}L${f(x0 + 9)} ${f(y0 - 5)}Z" fill="#000"/>`;
          k += pil(m - 3, -15) + pil(m + 6, -11);
        }
        break;
      }
      case "kondensator": k = `<path d="M${f(m - 7)} -20V20M${f(m + 7)} -20V20" ${s}/>`; break;
      case "spole": k = `<path d="M${f(m - 28)} 0A7 7 0 0 1 ${f(m - 14)} 0A7 7 0 0 1 ${f(m)} 0A7 7 0 0 1 ${f(m + 14)} 0A7 7 0 0 1 ${f(m + 28)} 0" ${s}/>`; break;
      case "sikring": k = `<rect x="${f(m - 24)}" y="-7" width="48" height="14" ${s} fill="#fff"/><path d="M${f(m - 24)} 0H${f(m + 24)}" ${s}/>`; break;
      case "spenningspil": k = `<path d="M0 0H${f(L - 10)}" ${s}/><path d="M${f(L)} 0L${f(L - 13)} -5.5L${f(L - 13)} 5.5Z" fill="#000"/>`; break;
    }
    return ledn + k;
  }
  // Bokstaven i måleinstrumenter og motor skrives alltid rett opp
  const BOKSTAV = { ampere: "A", volt: "V", motor: "M" };

  function etikettPos(e, S) {
    const t = T[e.type], dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], L = Math.hypot(dx, dy) || 1;
    const nx = dy / L * (e.side || -1) * -1, ny = -dx / L * (e.side || -1) * -1;   // normal mot venstre for a→b, ganget med side
    const mx = (e.a[0] + e.b[0]) / 2, my = (e.a[1] + e.b[1]) / 2;
    // Vannrett normal (loddrett komponent): teksten forankres i siden, så den ikke går inn i symbolet
    if (Math.abs(nx) > 0.7) return { x: mx + nx * (t.d - 4), y: my, anker: nx > 0 ? "venstre" : "hoyre" };
    return { x: mx + nx * (t.d + S * 0.2), y: my + ny * (t.d + S * 0.25), anker: "midt" };
  }

  function elementSVG(e, red, lw) {
    const t = T[e.type];
    let ut = "";
    if (!t.punkt) {
      const vinkel = Math.atan2(e.b[1] - e.a[1], e.b[0] - e.a[0]) * 180 / Math.PI;
      ut += `<g transform="translate(${f(e.a[0])} ${f(e.a[1])}) rotate(${f(vinkel)})">${symbol(e, lw)}${red ? `<path d="M0 0H${f(Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]))}" stroke="transparent" stroke-width="26" fill="none"/>` : ""}</g>`;
      const mx = (e.a[0] + e.b[0]) / 2, my = (e.a[1] + e.b[1]) / 2;
      if (BOKSTAV[e.type]) ut += tekstSVG(BOKSTAV[e.type], mx, my, 19).replace(/font-style="italic"/g, 'font-style="normal"');
      if (t.pm && e.pm !== false) {
        // Pluss ved den lange plata. For spenningskilden: pluss ved a, minus ved b (eller motsatt hvis snudd)
        const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        // Tegnene settes på motsatt side av etiketten, litt utenfor platene
        const sn = e.snudd ? -1 : 1, avst = e.type === "batterier" ? 27 : e.type === "likspenning" ? 27 : 13, s = e.side || -1;
        const nx = s * uy, ny = -s * ux, ut2 = e.type === "likspenning" ? 10 : 28;
        const pp = [mx - ux * avst * sn + nx * ut2, my - uy * avst * sn + ny * ut2], pm = [mx + ux * avst * sn + nx * ut2, my + uy * avst * sn + ny * ut2];
        ut += tekstSVG("+", pp[0], pp[1], 18) + tekstSVG("−", pm[0], pm[1], 18);
      }
      if (t.etikett !== false && e.etikett) { const S = e.str || 20, p = etikettPos(e, S); ut += tekstSVG(e.etikett, p.x, p.y, S, p.anker); }
    } else {
      const [x, y] = e.p, S = e.str || 20;
      if (e.type === "knute") ut += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(lw * 2.4)}" fill="#000"/>`;
      if (e.type === "klemme") { ut += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#fff" stroke="#000" stroke-width="${lw}"/>`; if (e.etikett) ut += tekstSVG(e.etikett, x + (e.side === 1 ? 12 : -12), y - 14, S, e.side === 1 ? "venstre" : "hoyre"); }
      if (e.type === "strompil") {
        const v = (e.vinkel || 0) * Math.PI / 180, ux = Math.cos(v), uy = Math.sin(v), nx = -uy, ny = ux;
        ut += `<path d="M${f(x + ux * 8)} ${f(y + uy * 8)}L${f(x - ux * 8 + nx * 6)} ${f(y - uy * 8 + ny * 6)}L${f(x - ux * 8 - nx * 6)} ${f(y - uy * 8 - ny * 6)}Z" fill="#000"/>`;
        // Etiketten står over en vannrett pil og til høyre for en loddrett (side = 1 gir motsatt side), uansett pilretning
        if (e.etikett) {
          const sd = e.side === 1 ? 1 : -1, loddrett = Math.abs(uy) > 0.7;
          const px = loddrett ? x - sd * 14 : x, py = loddrett ? y : y + sd * 20;
          ut += tekstSVG(e.etikett, px, py, S, loddrett ? (px > x ? "venstre" : "hoyre") : "midt");
        }
      }
      if (e.type === "tekst") ut += tekstSVG(e.tekst || "", x, y, S, "midt");
      if (red) ut += `<circle cx="${f(x)}" cy="${f(y)}" r="14" fill="transparent"/>`;
    }
    return red ? `<g data-id="${e.id}" style="cursor:move">${ut}</g>` : ut;
  }

  // Automatiske knutepunkter
  function knutepunkter() {
    const ender = [], ledninger = [];
    for (const e of krets.el) {
      if (T[e.type].punkt || e.type === "spenningspil") continue;
      ender.push(e.a, e.b);
      if (e.type === "ledning") ledninger.push(e);
    }
    const teller = new Map(), nokkel = (p) => Math.round(p[0]) + "," + Math.round(p[1]);
    for (const p of ender) teller.set(nokkel(p), (teller.get(nokkel(p)) || 0) + 1);
    // En ende som treffer midt på en ledning, gir et T-kryss
    for (const p of ender) for (const w of ledninger) {
      if (lik(p, w.a) || lik(p, w.b)) continue;
      const dx = w.b[0] - w.a[0], dy = w.b[1] - w.a[1], L2 = dx * dx + dy * dy, u = ((p[0] - w.a[0]) * dx + (p[1] - w.a[1]) * dy) / L2;
      if (u <= 0.001 || u >= 0.999) continue;
      if (Math.hypot(w.a[0] + u * dx - p[0], w.a[1] + u * dy - p[1]) < 0.5) teller.set(nokkel(p), (teller.get(nokkel(p)) || 0) + 2);
    }
    return [...teller].filter(([, n]) => n >= 3).map(([k]) => k.split(",").map(Number));
  }

  // ---------- Tilstand ----------
  let krets = { el: [], neste: 1 }, valgt = null, verktoy = "velg", drag = null, hist = [], hpos = -1;
  const lw = () => Number($("kt-lw").value) || 2;
  const finn = (id) => krets.el.find((e) => e.id === id);
  const fest = (v) => ($("kt-fest").checked ? Math.round(v / RUTE) * RUTE : Math.round(v));

  function tegnAlt() {
    const w = lw();
    let s = krets.el.map((e) => elementSVG(e, true, w)).join("");
    if ($("kt-auto").checked) s += knutepunkter().map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${f(w * 2.4)}" fill="#000" pointer-events="none"/>`).join("");
    innhold.innerHTML = s;
    $("kt-rutenett").setAttribute("visibility", $("kt-vis-rutenett").checked ? "visible" : "hidden");
    tegnValg();
  }
  function tegnValg() {
    const e = finn(valgt);
    let s = "";
    if (drag && drag.ny) { const n = drag.ny; s += `<g opacity="0.6">${elementSVG(n, false, lw())}</g>`; }
    if (e) {
      if (T[e.type].punkt) s += `<circle cx="${e.p[0]}" cy="${e.p[1]}" r="16" fill="none" stroke="${BLAA}" stroke-dasharray="4 3" stroke-width="1.5"/>`;
      else {
        s += `<path d="M${e.a[0]} ${e.a[1]}L${e.b[0]} ${e.b[1]}" stroke="${BLAA}" stroke-width="1.5" stroke-dasharray="4 3" fill="none" pointer-events="none"/>`;
        for (const h of ["a", "b"]) s += `<circle data-h="${h}" cx="${e[h][0]}" cy="${e[h][1]}" r="7" fill="#ffffff" stroke="${BLAA}" stroke-width="2" style="cursor:crosshair"/>`;
      }
    }
    valgLag.innerHTML = s;
  }

  // ---------- Historikk og lagring ----------
  function lagre() {
    const s = JSON.stringify(krets);
    if (hist[hpos] !== s) { hist = hist.slice(0, hpos + 1); hist.push(s); if (hist.length > 100) hist.shift(); hpos = hist.length - 1; }
    try { localStorage.setItem(NOKKEL, s); } catch (err) { /* lagring er ikke viktig */ }
    oppdaterAngre();
  }
  function oppdaterAngre() { $("kt-angre").disabled = hpos <= 0; $("kt-gjorom").disabled = hpos >= hist.length - 1; }
  function lastInn(s) { krets = JSON.parse(s); if (!finn(valgt)) valgt = null; tegnAlt(); visPanel(); oppdaterAngre(); try { localStorage.setItem(NOKKEL, s); } catch (err) { /* */ } }
  const angre = () => { if (hpos > 0) { hpos--; lastInn(hist[hpos]); } };
  const gjorOm = () => { if (hpos < hist.length - 1) { hpos++; lastInn(hist[hpos]); } };
  $("kt-angre").addEventListener("click", angre);
  $("kt-gjorom").addEventListener("click", gjorOm);

  // ---------- Panel ----------
  function visPanel() {
    const e = finn(valgt);
    if (!e && krets.mal && malApen && MALER[krets.mal.k]) { visMalPanel(); return; }
    if (!e) {
      panel.innerHTML = (krets.mal && MALER[krets.mal.k] && verktoy === "velg" ? `<div class="fg-knapperad" style="margin:0 0 .8rem"><button type="button" class="knapp liten" data-mal="apne">Endre tallene i malen</button></div>` : "") + `<h3>${verktoy === "velg" ? "Ingen ting valgt" : T[verktoy].navn}</h3>` + (verktoy === "velg"
        ? `<p>Klikk på noe i kretsen for å endre det, eller velg en komponent fra listen og tegn den.</p>`
        : T[verktoy].punkt ? `<p>Klikk der du vil sette den.</p>` : `<p>Dra fra et punkt til et annet i rutenettet. ${verktoy === "ledning" ? "" : "Et klikk gir en komponent med standard lengde."} Hold inne Shift for å tegne på skrå.</p>`) +
        `<p class="fg-hjelp"><strong>Hurtigtaster:</strong> Delete sletter, piltastene flytter, R roterer, Ctrl/Cmd + D dupliserer, Ctrl/Cmd + Z angrer og Esc går tilbake til «Velg».</p>`;
      return;
    }
    const t = T[e.type];
    let h = `<h3>${t.navn}</h3>`;
    if (e.type === "tekst") h += `<label for="kt-f-tekst">Tekst<input id="kt-f-tekst" data-k="tekst" type="text" value="${esc(e.tekst || "")}" autocomplete="off" spellcheck="false"></label>`;
    else if (t.etikett !== false && e.type !== "knute") h += `<label for="kt-f-etikett">Etikett<input id="kt-f-etikett" data-k="etikett" type="text" value="${esc(e.etikett || "")}" autocomplete="off" spellcheck="false"></label><span class="fg-hjelp">R_1 gir R₁, \\varepsilon gir ε, \\Omega gir Ω. For eksempel R_1 = 10 \\Omega.</span>`;
    if (e.type !== "knute" && e.type !== "ledning") h += `<label for="kt-f-str">Skriftstørrelse<input id="kt-f-str" data-k="str" type="number" min="10" max="40" step="1" value="${e.str || 20}"></label>`;
    if (t.bryter) h += `<label class="avkrysning" for="kt-f-apen"><input id="kt-f-apen" data-k="apen" type="checkbox"${e.apen ? " checked" : ""}>Åpen bryter</label>`;
    if (t.pm) h += `<label class="avkrysning" for="kt-f-pm"><input id="kt-f-pm" data-k="pm" type="checkbox"${e.pm !== false ? " checked" : ""}>Vis + og −</label>`;
    const knapper = [];
    if (t.etikett !== false && e.type !== "knute" && e.type !== "tekst") knapper.push(["side", "Etiketten på andre siden"]);
    if (t.retning) knapper.push(["snu", "Snu retningen"]);
    if (!t.punkt || e.type === "strompil") knapper.push(["roter", "Roter 90°"]);
    if (e.type === "strompil") knapper.push(["snu", "Snu retningen"]);
    knapper.push(["dupliser", "Dupliser"], ["slett", "Slett"]);
    h += `<div class="fg-knapperad">${knapper.map(([k, n]) => `<button type="button" class="knapp liten lys" data-gjor="${k}">${n}</button>`).join("")}</div>`;
    panel.innerHTML = h;
  }
  panel.addEventListener("input", (ev) => {
    const e = finn(valgt), k = ev.target.dataset.k; if (!e || !k) return;

    if (ev.target.type === "checkbox") e[k] = ev.target.checked;
    else if (ev.target.type === "number") { const v = Number(ev.target.value); if (v > 0) e[k] = v; }
    else e[k] = ev.target.value;
    tegnAlt();
  });
  panel.addEventListener("change", lagre);
  panel.addEventListener("click", (ev) => { const b = ev.target.closest("[data-gjor]"); if (b) gjor(b.dataset.gjor); });

  function roter(e) {
    if (T[e.type].punkt) { e.vinkel = ((e.vinkel || 0) + 90) % 360; return; }
    const mx = fest((e.a[0] + e.b[0]) / 2), my = fest((e.a[1] + e.b[1]) / 2);
    for (const k of ["a", "b"]) { const dx = e[k][0] - mx, dy = e[k][1] - my; e[k] = [mx - dy, my + dx]; }
  }
  function gjor(hva) {
    const e = finn(valgt); if (!e) return;
    if (hva === "slett") { krets.el = krets.el.filter((x) => x !== e); valgt = null; }
    else if (hva === "dupliser") { const n = kopi(e); n.id = krets.neste++; if (n.p) n.p = [n.p[0] + 50, n.p[1] + 50]; else { n.a = [n.a[0] + 50, n.a[1] + 50]; n.b = [n.b[0] + 50, n.b[1] + 50]; } krets.el.push(n); valgt = n.id; }
    else if (hva === "snu") { if (e.type === "strompil") e.vinkel = ((e.vinkel || 0) + 180) % 360; else { e.snudd = !e.snudd; if (e.type === "spenningspil") { [e.a, e.b] = [e.b, e.a]; e.snudd = false; } } }
    else if (hva === "side") e.side = (e.side || -1) * -1;
    else if (hva === "roter") roter(e);
    lagre(); tegnAlt(); visPanel();
  }

  // ---------- Peker ----------
  function svgPunkt(ev) { const m = svg.getScreenCTM().inverse(), q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [q.x, q.y]; }
  // Med låsing blir linjene vannrette eller loddrette (Shift gir fri vinkel)
  function laas(a, b, ev) {
    if (ev.shiftKey || !$("kt-rett").checked) return b;
    return Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]) ? [b[0], a[1]] : [a[0], b[1]];
  }
  svg.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0) return;
    const p = svgPunkt(ev), q = [fest(p[0]), fest(p[1])];
    if (verktoy !== "velg") {
      const t = T[verktoy];
      if (t.punkt) {
        const n = { id: krets.neste++, type: verktoy, p: q, etikett: t.std || "", side: -1 };
        if (verktoy === "tekst") n.tekst = "Tekst";
        krets.el.push(n); valgt = n.id; lagre(); tegnAlt(); visPanel();
        return;
      }
      drag = { modus: "ny", ny: { id: 0, type: verktoy, a: q, b: q, etikett: t.std || "", side: -1 } };
      svg.setPointerCapture(ev.pointerId); tegnValg(); ev.preventDefault();
      return;
    }
    const hd = ev.target.closest("[data-h]");
    if (hd && finn(valgt)) drag = { modus: "h", h: hd.dataset.h, endret: false };
    else {
      const g = ev.target.closest("[data-id]");
      if (g) { malApen = false; valgt = +g.dataset.id; drag = { modus: "flytt", start: q, orig: kopi(finn(valgt)), endret: false }; }
      else { valgt = null; drag = null; }
      visPanel();
    }
    if (drag) svg.setPointerCapture(ev.pointerId);
    tegnAlt(); ev.preventDefault();
  });
  svg.addEventListener("pointermove", (ev) => {
    if (!drag) return;
    const p = svgPunkt(ev), q = [fest(p[0]), fest(p[1])];
    if (drag.modus === "ny") { drag.ny.b = laas(drag.ny.a, q, ev); tegnValg(); return; }
    const e = finn(valgt); if (!e) return;
    if (drag.modus === "h") { const andre = drag.h === "a" ? "b" : "a"; const nyP = laas(e[andre], q, ev); if (!lik(nyP, e[drag.h])) { e[drag.h] = nyP; drag.endret = true; tegnAlt(); } return; }
    const dx = q[0] - drag.start[0], dy = q[1] - drag.start[1];
    if (e.p) e.p = [drag.orig.p[0] + dx, drag.orig.p[1] + dy];
    else { e.a = [drag.orig.a[0] + dx, drag.orig.a[1] + dy]; e.b = [drag.orig.b[0] + dx, drag.orig.b[1] + dy]; }
    drag.endret = dx !== 0 || dy !== 0;
    tegnAlt();
  });
  function slipp() {
    if (!drag) return;
    if (drag.modus === "ny") {
      const n = drag.ny;
      if (lik(n.a, n.b)) { if (n.type === "ledning" || n.type === "spenningspil") { drag = null; tegnValg(); return; } n.b = [n.a[0] + 100, n.a[1]]; }
      n.id = krets.neste++; krets.el.push(n); valgt = n.id; drag = null; lagre(); tegnAlt(); visPanel();
      return;
    }
    const endret = drag.endret; drag = null;
    if (endret) lagre();
    tegnAlt();
  }
  svg.addEventListener("pointerup", slipp);
  svg.addEventListener("pointercancel", slipp);

  document.addEventListener("keydown", (ev) => {
    const iFelt = ev.target.closest("input, textarea, select");
    const mod = ev.ctrlKey || ev.metaKey;
    if (mod && ev.key.toLowerCase() === "z" && !iFelt) { ev.preventDefault(); ev.shiftKey ? gjorOm() : angre(); return; }
    if (iFelt || !app.contains(document.activeElement) && document.activeElement !== document.body) return;
    const e = finn(valgt);
    if (ev.key === "Escape") { velgVerktoy("velg"); valgt = null; tegnAlt(); visPanel(); return; }
    if (!e) return;
    if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); gjor("slett"); }
    else if (mod && ev.key.toLowerCase() === "d") { ev.preventDefault(); gjor("dupliser"); }
    else if (ev.key === "r" || ev.key === "R") gjor("roter");
    else if (ev.key.startsWith("Arrow")) {
      ev.preventDefault();
      const s = ev.shiftKey ? 5 : RUTE, d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[ev.key];
      if (e.p) e.p = [e.p[0] + d[0], e.p[1] + d[1]]; else { e.a = [e.a[0] + d[0], e.a[1] + d[1]]; e.b = [e.b[0] + d[0], e.b[1] + d[1]]; }
      lagre(); tegnAlt();
    }
  });

  function velgVerktoy(v) {
    verktoy = v;
    for (const b of app.querySelectorAll("[data-ny]")) b.setAttribute("aria-pressed", String(b.dataset.ny === v));
    svg.style.cursor = v === "velg" ? "" : "crosshair";
    status.textContent = v === "velg" ? "" : T[v].punkt ? `Klikk for å sette inn: ${T[v].navn.toLowerCase()}.` : `Tegn: ${T[v].navn.toLowerCase()}. Dra fra punkt til punkt.`;
    if (v !== "velg") valgt = null;
    tegnAlt(); visPanel();
  }
  for (const b of app.querySelectorAll("[data-ny]")) b.addEventListener("click", () => velgVerktoy(b.dataset.ny));

  // ---------- Maler ----------
  // En mal har en liste med tall (param) og en funksjon el(v, L) som lager elementene. L(symbol) gir etiketten:
  // «R_1 = 4,0 Ω» hvis verdien skal vises, ellers bare «R_1». regn(v) gir størrelsene elevene kan regne ut
  // (strømmer og det måleinstrumentene viser). Som i figurgeneratoren velger læreren hvilke verdier som står i figuren.
  const k = (type, a, b, etikett = "", x = {}) => Object.assign({ type, a, b, etikett, side: -1 }, x);
  const lin = (...pts) => pts.slice(1).map((p, i) => k("ledning", pts[i], p));
  const pil = (p, vinkel, etikett, side = -1) => ({ type: "strompil", p, vinkel, etikett, side });
  const P = (k2, navn, std, enhet, sym, step = 0.5) => ({ k: k2, navn, std, enhet, sym, step });
  const komma = (x) => String(x).replace(".", ",").replace("-", "−");
  // Beregnede verdier med tre gjeldende siffer
  const tre = (x) => { if (!isFinite(x)) return "–"; const a = Math.abs(x); return komma(a >= 100 ? Math.round(x) : Number(x.toPrecision(3)).toFixed(Math.max(0, 2 - Math.floor(Math.log10(a || 1))))); };
  const pilVinkel = (I, v) => (I < 0 ? (v + 180) % 360 : v);
  const MALER = {
    serie: { navn: "To motstander i serie", param: [P("e", "Ems ε", 12, "V", "\\varepsilon"), P("R1", "R₁", 4, "Ω", "R_1"), P("R2", "R₂", 8, "Ω", "R_2")],
      regn: (v) => { const I = v.e / (v.R1 + v.R2); return [["I", I, "A"], ["U_1", I * v.R1, "V"], ["U_2", I * v.R2, "V"]]; },
      el: (v, L) => [
        k("batteri", [200, 250], [200, 350], L("\\varepsilon"), { side: 1 }), ...lin([200, 250], [200, 200], [275, 200]), k("motstand", [275, 200], [375, 200], L("R_1")),
        ...lin([375, 200], [450, 200]), k("motstand", [450, 200], [550, 200], L("R_2")), ...lin([550, 200], [625, 200], [625, 400], [475, 400]),
        k("ampere", [475, 400], [375, 400], L("I"), { side: 1 }), ...lin([375, 400], [200, 400], [200, 350])] },
    serie3: { navn: "Tre motstander i serie, med voltmeter", param: [P("e", "Ems ε", 9, "V", "\\varepsilon"), P("R1", "R₁", 10, "Ω", "R_1"), P("R2", "R₂", 20, "Ω", "R_2"), P("R3", "R₃", 30, "Ω", "R_3")],
      regn: (v) => { const I = v.e / (v.R1 + v.R2 + v.R3); return [["I", I, "A"], ["U_2", I * v.R2, "V"]]; },
      el: (v, L) => [
        k("batteri", [175, 250], [175, 350], L("\\varepsilon"), { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("motstand", [225, 200], [325, 200], L("R_1"), { side: 1 }),
        ...lin([325, 200], [375, 200]), k("motstand", [375, 200], [475, 200], L("R_2"), { side: 1 }), ...lin([475, 200], [525, 200]), k("motstand", [525, 200], [625, 200], L("R_3"), { side: 1 }),
        ...lin([625, 200], [675, 200], [675, 400], [475, 400]), k("ampere", [475, 400], [375, 400], L("I"), { side: 1 }), ...lin([375, 400], [175, 400], [175, 350]),
        ...lin([375, 200], [375, 125], [400, 125]), k("volt", [400, 125], [450, 125], L("U_2")), ...lin([450, 125], [475, 125], [475, 200])] },
    parallell: { navn: "To motstander i parallell", param: [P("e", "Ems ε", 12, "V", "\\varepsilon"), P("R1", "R₁", 6, "Ω", "R_1"), P("R2", "R₂", 12, "Ω", "R_2"), { k: "piler", navn: "Strømpiler i greinene", av: true, std: true }],
      regn: (v) => { const I1 = v.e / v.R1, I2 = v.e / v.R2; return [["I", I1 + I2, "A"], ["I_1", I1, "A"], ["I_2", I2, "A"]]; },
      el: (v, L) => [
        k("batteri", [200, 250], [200, 350], L("\\varepsilon"), { side: 1 }), ...lin([200, 250], [200, 200], [250, 200]), k("ampere", [250, 200], [350, 200], L("I")),
        ...lin([350, 200], [450, 200], [600, 200]), k("motstand", [450, 225], [450, 375], L("R_1"), { side: 1 }), k("motstand", [600, 225], [600, 375], L("R_2"), { side: -1 }),
        ...lin([450, 200], [450, 225]), ...lin([600, 200], [600, 225]), ...lin([450, 375], [450, 400]), ...lin([600, 375], [600, 400]),
        ...lin([600, 400], [450, 400], [200, 400], [200, 350]),
        ...(v.piler ? [pil([450, 237], 90, L("I_1"), 1), pil([600, 237], 90, L("I_2"), -1)] : [])] },
    parallell3: { navn: "Tre motstander i parallell", param: [P("e", "Ems ε", 6, "V", "\\varepsilon"), P("R1", "R₁", 10, "Ω", "R_1"), P("R2", "R₂", 20, "Ω", "R_2"), P("R3", "R₃", 30, "Ω", "R_3"), { k: "piler", navn: "Strømpiler i greinene", av: true, std: true }],
      regn: (v) => { const I1 = v.e / v.R1, I2 = v.e / v.R2, I3 = v.e / v.R3; return [["I", I1 + I2 + I3, "A"], ["I_1", I1, "A"], ["I_2", I2, "A"], ["I_3", I3, "A"]]; },
      el: (v, L) => [
        k("batteri", [175, 250], [175, 350], L("\\varepsilon"), { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("ampere", [225, 200], [325, 200], L("I")),
        ...lin([325, 200], [400, 200], [525, 200], [650, 200]),
        ...[[400, "R_1"], [525, "R_2"], [650, "R_3"]].flatMap(([x, s]) => [...lin([x, 200], [x, 225]), k("motstand", [x, 225], [x, 375], L(s), { side: -1 }), ...lin([x, 375], [x, 400])]),
        ...lin([650, 400], [525, 400], [400, 400], [175, 400], [175, 350]),
        ...(v.piler ? [pil([400, 237], 90, L("I_1"), 1), pil([525, 237], 90, L("I_2"), 1), pil([650, 237], 90, L("I_3"), 1)] : [])] },
    blandet: { navn: "Serie og parallell (R₁ i serie med R₂ ∥ R₃)", param: [P("e", "Ems ε", 12, "V", "\\varepsilon"), P("R1", "R₁", 4, "Ω", "R_1"), P("R2", "R₂", 6, "Ω", "R_2"), P("R3", "R₃", 12, "Ω", "R_3"), { k: "piler", navn: "Strømpiler i greinene", av: true, std: true }],
      regn: (v) => { const Rp = v.R2 * v.R3 / (v.R2 + v.R3), I = v.e / (v.R1 + Rp), U = I * Rp; return [["I", I, "A"], ["I_2", U / v.R2, "A"], ["I_3", U / v.R3, "A"], ["U_1", I * v.R1, "V"]]; },
      el: (v, L) => [
        k("batteri", [175, 250], [175, 350], L("\\varepsilon"), { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("motstand", [225, 200], [325, 200], L("R_1")),
        ...lin([325, 200], [450, 200], [600, 200]), ...lin([450, 200], [450, 225]), k("motstand", [450, 225], [450, 375], L("R_2"), { side: 1 }), ...lin([450, 375], [450, 400]),
        ...lin([600, 200], [600, 225]), k("motstand", [600, 225], [600, 375], L("R_3"), { side: -1 }), ...lin([600, 375], [600, 400]),
        ...lin([600, 400], [450, 400], [375, 400]), k("ampere", [375, 400], [275, 400], L("I"), { side: 1 }), ...lin([275, 400], [175, 400], [175, 350]),
        ...(v.piler ? [pil([450, 237], 90, L("I_2"), 1), pil([600, 237], 90, L("I_3"), -1)] : [])] },
    deler: { navn: "Spenningsdeler med voltmeter", param: [P("e", "Spenning U₀", 9, "V", "U_0"), P("R1", "R₁", 100, "Ω", "R_1", 10), P("R2", "R₂", 50, "Ω", "R_2", 10)],
      regn: (v) => { const I = v.e / (v.R1 + v.R2); return [["I", I, "A"], ["U_2", I * v.R2, "V"]]; },
      el: (v, L) => [
        k("batteri", [200, 250], [200, 350], L("U_0"), { side: 1 }), ...lin([200, 250], [200, 175], [450, 175]), k("motstand", [450, 175], [450, 275], L("R_1"), { side: 1 }),
        k("motstand", [450, 275], [450, 375], L("R_2"), { side: 1 }), ...lin([450, 375], [450, 425], [200, 425], [200, 350]),
        ...lin([450, 275], [600, 275]), k("volt", [600, 275], [600, 425], L("U_2"), { side: -1 }), ...lin([600, 425], [450, 425])] },
    polspenning: { navn: "Batteri med indre resistans", param: [P("e", "Ems ε", 4.5, "V", "\\varepsilon"), P("r", "Indre resistans r", 1.5, "Ω", "r", 0.1), P("R", "Ytre resistans R", 7.5, "Ω", "R")],
      regn: (v) => { const I = v.e / (v.R + v.r); return [["I", I, "A"], ["U", I * v.R, "V"]]; },
      el: (v, L) => [
        k("batteri", [200, 225], [200, 275], L("\\varepsilon"), { side: 1 }), k("motstand", [200, 275], [200, 375], L("r"), { side: 1 }),
        ...lin([200, 225], [200, 175], [300, 175], [400, 175]), k("ampere", [400, 175], [500, 175], L("I")), ...lin([500, 175], [600, 175]),
        k("reostat", [600, 175], [600, 425], L("R"), { side: -1 }), ...lin([600, 425], [300, 425], [200, 425], [200, 375]),
        ...lin([300, 175], [300, 250]), k("volt", [300, 250], [300, 350], L("U"), { side: -1 }), ...lin([300, 350], [300, 425])] },
    wheatstone: { navn: "Wheatstones bro", param: [P("e", "Ems ε", 10, "V", "\\varepsilon"), P("R1", "R₁", 100, "Ω", "R_1", 10), P("R2", "R₂", 200, "Ω", "R_2", 10), P("R3", "R₃", 150, "Ω", "R_3", 10), P("R4", "R₄", 150, "Ω", "R_4", 10)],
      // Voltmeteret måler V_A − V_B, der A er punktet mellom R₁ og R₂, og B punktet mellom R₃ og R₄
      regn: (v) => { const VA = v.e * v.R2 / (v.R1 + v.R2), VB = v.e * v.R4 / (v.R3 + v.R4); return [["U", VA - VB, "V"], ["I_1", v.e / (v.R1 + v.R2), "A"], ["I_3", v.e / (v.R3 + v.R4), "A"]]; },
      el: (v, L) => [
        k("batteri", [175, 250], [175, 350], L("\\varepsilon"), { side: 1 }), ...lin([175, 250], [175, 150], [350, 150], [550, 150]), ...lin([175, 350], [175, 450], [350, 450], [550, 450]),
        ...lin([350, 150], [350, 175]), k("motstand", [350, 175], [350, 275], L("R_1"), { side: 1 }), ...lin([350, 275], [350, 325]), k("motstand", [350, 325], [350, 425], L("R_2"), { side: 1 }), ...lin([350, 425], [350, 450]),
        ...lin([550, 150], [550, 175]), k("motstand", [550, 175], [550, 275], L("R_3"), { side: -1 }), ...lin([550, 275], [550, 325]), k("motstand", [550, 325], [550, 425], L("R_4"), { side: -1 }), ...lin([550, 425], [550, 450]),
        ...lin([350, 300], [400, 300]), k("volt", [400, 300], [500, 300], L("U")), ...lin([500, 300], [550, 300]),
        { type: "tekst", p: [328, 285], tekst: "A" }, { type: "tekst", p: [572, 285], tekst: "B" }] },
    led: { navn: "Lysdiode med formotstand", param: [P("e", "Ems ε", 5, "V", "\\varepsilon"), P("R", "Formotstand R", 150, "Ω", "R", 10), P("Ud", "Spenning over lysdioden", 2, "V", "U_D", 0.1)],
      regn: (v) => [["I", (v.e - v.Ud) / v.R, "A"]],
      el: (v, L) => [
        k("batteri", [200, 250], [200, 350], L("\\varepsilon"), { side: 1 }), ...lin([200, 250], [200, 200], [275, 200]), k("motstand", [275, 200], [400, 200], L("R")),
        ...lin([400, 200], [475, 200]), k("lysdiode", [475, 200], [575, 200], L("U_D"), { side: 1 }), ...lin([575, 200], [625, 200], [625, 400], [475, 400]),
        k("ampere", [475, 400], [375, 400], L("I"), { side: 1 }), ...lin([375, 400], [200, 400], [200, 350])] },
    tobatt: { navn: "To batterier i serie", param: [P("e1", "Ems ε₁", 1.5, "V", "\\varepsilon_1", 0.1), P("e2", "Ems ε₂", 1.5, "V", "\\varepsilon_2", 0.1), P("R", "R", 6, "Ω", "R")],
      regn: (v) => [["I", (v.e1 + v.e2) / v.R, "A"]],
      el: (v, L) => [
        ...lin([175, 150], [175, 175]), k("batteri", [175, 175], [175, 250], L("\\varepsilon_1"), { side: 1 }), ...lin([175, 250], [175, 275]),
        k("batteri", [175, 275], [175, 350], L("\\varepsilon_2"), { side: 1 }), ...lin([175, 350], [175, 425]),
        ...lin([175, 150], [575, 150], [575, 225]), k("motstand", [575, 225], [575, 350], L("R"), { side: -1 }), ...lin([575, 350], [575, 425], [425, 425]),
        k("ampere", [425, 425], [325, 425], L("I"), { side: 1 }), ...lin([325, 425], [175, 425])] },
    kirchhoff: { navn: "To spenningskilder (Kirchhoffs lover)", param: [P("e1", "Ems ε₁", 12, "V", "\\varepsilon_1"), P("e2", "Ems ε₂", 6, "V", "\\varepsilon_2"), P("R1", "R₁", 4, "Ω", "R_1"), P("R2", "R₂", 2, "Ω", "R_2"), P("R3", "R₃", 6, "Ω", "R_3"), { k: "piler", navn: "Strømpiler", av: true, std: true }],
      // Potensialet i knutepunktet øverst, med nedre ledning som null: V = (ε₁/R₁ + ε₂/R₂) / (1/R₁ + 1/R₂ + 1/R₃)
      regn: (v) => { const V = (v.e1 / v.R1 + v.e2 / v.R2) / (1 / v.R1 + 1 / v.R2 + 1 / v.R3); return [["I_1", (v.e1 - V) / v.R1, "A"], ["I_2", (v.e2 - V) / v.R2, "A"], ["I_3", V / v.R3, "A"]]; },
      el: (v, L, r) => [
        k("batteri", [175, 250], [175, 350], L("\\varepsilon_1"), { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("motstand", [225, 200], [350, 200], L("R_1")), ...lin([350, 200], [400, 200]),
        ...lin([400, 200], [450, 200]), k("motstand", [450, 200], [575, 200], L("R_2")), ...lin([575, 200], [625, 200], [625, 250]),
        k("batteri", [625, 250], [625, 350], L("\\varepsilon_2"), { side: -1 }), ...lin([625, 350], [625, 425], [400, 425], [175, 425], [175, 350]),
        ...lin([400, 200], [400, 250]), k("motstand", [400, 250], [400, 375], L("R_3"), { side: -1 }), ...lin([400, 375], [400, 425]),
        ...(v.piler ? [pil([175, 225], pilVinkel(r.I_1, 270), L("I_1"), 1), pil([625, 225], pilVinkel(r.I_2, 270), L("I_2"), -1), pil([400, 225], pilVinkel(r.I_3, 90), L("I_3"), 1)] : [])] },
    ui: { navn: "Måling av U og I for en lyspære", el: () => [
      k("batterier", [175, 250], [175, 375], "", { side: 1 }), ...lin([175, 250], [175, 175], [250, 175]), k("reostat", [250, 175], [375, 175]),
      ...lin([375, 175], [450, 175]), k("lampe", [450, 175], [575, 175]), ...lin([575, 175], [650, 175], [650, 300]),
      k("ampere", [650, 300], [650, 425], "", { side: 1 }), ...lin([650, 425], [175, 425], [175, 375]),
      ...lin([450, 175], [450, 75], [475, 75]), k("volt", [475, 75], [550, 75]), ...lin([550, 75], [575, 75], [575, 175])] },
    lyspaerer: { navn: "Lyspærer i serie og parallell med bryter", el: () => [
      k("batteri", [175, 250], [175, 350], "", { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("lampe", [225, 200], [325, 200], "A"),
      ...lin([325, 200], [450, 200], [600, 200]), k("lampe", [450, 200], [450, 400], "B", { side: 1 }), k("lampe", [600, 200], [600, 400], "C", { side: -1 }),
      k("bryter", [450, 400], [350, 400], "S", { side: 1, apen: true }), ...lin([600, 400], [450, 400]), ...lin([350, 400], [175, 400], [175, 350])] },
    rc: { navn: "Kondensator som lades gjennom en motstand", el: () => [
      k("batteri", [200, 250], [200, 350], "\\varepsilon", { side: 1 }), ...lin([200, 250], [200, 200], [250, 200]), k("bryter", [250, 200], [350, 200], "S", { apen: true }),
      ...lin([350, 200], [400, 200]), k("motstand", [400, 200], [525, 200], "R"), ...lin([525, 200], [600, 200], [600, 250]),
      k("kondensator", [600, 250], [600, 350], "C", { side: -1 }), ...lin([600, 350], [600, 400], [200, 400], [200, 350])] },
    tom: { navn: "Tomt ark", el: () => [] },
  };
  for (const [nk, m] of Object.entries(MALER)) $("kt-mal").insertAdjacentHTML("beforeend", `<option value="${nk}">${m.navn}${m.param ? " (med tall)" : ""}</option>`);

  // Bygg kretsen fra malen og tallene i krets.mal
  function byggMal() {
    const m = MALER[krets.mal.k], v = krets.mal.v, vis = krets.mal.vis;
    const r = {}, enheter = {}, verdier = {};
    for (const [sym, x, enh] of m.regn ? m.regn(v) : []) { r[sym] = x; verdier[sym] = tre(Math.abs(x)); enheter[sym] = enh; }
    for (const p of m.param || []) if (p.sym) { verdier[p.sym] = komma(v[p.k]); enheter[p.sym] = p.enhet; }
    const L = (sym) => (vis[sym] && verdier[sym] !== undefined ? `${sym} = ${verdier[sym]} ${enheter[sym]}` : sym);
    krets.el = m.el(v, L, r).map((e, i) => Object.assign(e, { id: i + 1 }));
    krets.neste = krets.el.length + 1;
  }
  let malApen = false;
  function brukMal(nk) {
    const m = MALER[nk];
    if (m.param) {
      const v = {}, vis = {};
      for (const p of m.param) { v[p.k] = p.std; if (p.sym) vis[p.sym] = true; }
      for (const [sym] of m.regn ? m.regn(v) : []) vis[sym] = false;
      krets = { el: [], neste: 1, mal: { k: nk, v, vis } };
      byggMal(); malApen = true;
    } else { krets = { el: m.el().map((e, i) => Object.assign(e, { id: i + 1 })), neste: 1000 }; malApen = false; }
    valgt = null; lagre(); tegnAlt(); visPanel();
  }
  const symHTML = (s) => s.replace("\\varepsilon", "ε").replace(/_(\w+)/, "<sub>$1</sub>").replace(/^([A-Za-zε])/, "<i>$1</i>");
  function visMalPanel() {
    const m = MALER[krets.mal.k], { v, vis } = krets.mal;
    let h = `<h3>${m.navn}</h3><p>Skriv inn tallene fra oppgaven. Strømmene og det måleinstrumentene viser, regnes ut.</p>`;
    for (const p of m.param) {
      const id = "kt-m-" + p.k;
      h += p.av ? `<label class="avkrysning" for="${id}"><input id="${id}" data-m="${p.k}" type="checkbox"${v[p.k] ? " checked" : ""}>${p.navn}</label>`
        : `<label for="${id}">${p.navn} (${p.enhet})<input id="${id}" data-m="${p.k}" type="number" step="${p.step}" min="0" value="${v[p.k]}"></label>`;
    }
    const gitt = m.param.filter((p) => p.sym).map((p) => p.sym), beregnet = m.regn(v);
    h += `<h4 class="fg-under">Tallverdier i figuren</h4><p class="fg-hjelp">Kryss av for verdiene som skal stå i figuren. Det elevene skal regne ut, lar du stå uten kryss.</p>`;
    h += `<div class="fg-visliste">${gitt.map((s) => `<label class="avkrysning"><input type="checkbox" data-vis="${esc(s)}"${vis[s] ? " checked" : ""}><span>${symHTML(s)}</span></label>`).join("")}</div>`;
    h += `<p class="fg-hjelp" style="margin-top:.6rem">Utregnet:</p><div class="fg-visliste">${beregnet.map(([s, x, enh]) => `<label class="avkrysning" title="${esc(tre(Math.abs(x)) + " " + enh)}"><input type="checkbox" data-vis="${esc(s)}"${vis[s] ? " checked" : ""}><span>${symHTML(s)}</span></label>`).join("")}</div>`;
    h += `<p class="fg-hjelp">${beregnet.map(([s, x, enh]) => `${symHTML(s)} = ${tre(Math.abs(x))} ${enh}`).join(", ")}</p>`;
    h += `<p class="fg-hjelp">Endringer du har gjort for hånd i kretsen, forsvinner når du endrer tallene her.</p><div class="fg-knapperad"><button type="button" class="knapp liten" data-mal="ferdig">Ferdig</button></div>`;
    panel.innerHTML = h;
  }
  panel.addEventListener("input", (ev) => {
    if (!krets.mal || !malApen) return;
    const t = ev.target;
    if (t.dataset.m) { const p = MALER[krets.mal.k].param.find((q) => q.k === t.dataset.m); if (p.av) krets.mal.v[p.k] = t.checked; else { const x = Number(t.value); if (!(x > 0)) return; krets.mal.v[p.k] = x; } }
    else if (t.dataset.vis) krets.mal.vis[t.dataset.vis] = t.checked;
    else return;
    byggMal(); tegnAlt(); lagre();
    // Oppdater bare listen over utregnede verdier, så feltet beholder fokus
    const hj = panel.querySelectorAll(".fg-hjelp"); const m = MALER[krets.mal.k];
    if (hj[2]) hj[2].innerHTML = m.regn(krets.mal.v).map(([s, x, enh]) => `${symHTML(s)} = ${tre(Math.abs(x))} ${enh}`).join(", ");
  });
  panel.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mal]"); if (!b) return;
    if (b.dataset.mal === "ferdig") { malApen = false; visPanel(); }
    if (b.dataset.mal === "apne") { malApen = true; valgt = null; tegnAlt(); visPanel(); }
  });
  $("kt-mal").addEventListener("change", (ev) => {
    const v = ev.target.value; ev.target.value = "";
    if (!v) return;
    if (krets.el.length && !confirm("Erstatte kretsen du har nå med malen? Du kan angre etterpå.")) return;
    brukMal(v);
  });
  $("kt-tom").addEventListener("click", () => { if (!krets.el.length || confirm("Slette hele kretsen? Du kan angre etterpå.")) brukMal("tom"); });
  for (const id of ["kt-vis-rutenett", "kt-auto", "kt-lw"]) $(id).addEventListener("change", tegnAlt);

  // ---------- Eksport ----------
  function eksportSVG() {
    const w = lw();
    let kropp = krets.el.map((e) => elementSVG(e, false, w)).join("");
    if ($("kt-auto").checked) kropp += knutepunkter().map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${f(w * 2.4)}" fill="#000"/>`).join("");
    const tmp = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    tmp.setAttribute("style", "position:absolute;left:-10000px;top:0;width:1000px;height:625px;visibility:hidden");
    tmp.innerHTML = `<g>${kropp}</g>`;
    document.body.appendChild(tmp);
    let bb; try { bb = tmp.firstChild.getBBox(); } finally { tmp.remove(); }
    if (!bb || !bb.width) return null;
    const m = 10, x = Math.floor(bb.x - m), y = Math.floor(bb.y - m), W = Math.ceil(bb.width + 2 * m), H = Math.ceil(bb.height + 2 * m);
    const bak = $("kt-hvit").checked ? `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="#ffffff"/>` : "";
    return { tekst: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${W} ${H}">${bak}${kropp}</svg>`, w: W, h: H };
  }
  function lastNed(blob, navn) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = navn;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function lagPNG() {
    return new Promise((ok, feil) => {
      const s = eksportSVG(); if (!s) { feil(new Error("tom")); return; }
      const sk = Number($("kt-pngskala").value) || 3, img = new Image();
      img.onload = () => { const c = document.createElement("canvas"); c.width = Math.round(s.w * sk); c.height = Math.round(s.h * sk); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); c.toBlob((b) => (b ? ok(b) : feil(new Error("png"))), "image/png"); };
      img.onerror = () => feil(new Error("bilde"));
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s.tekst);
    });
  }
  $("kt-last-svg").addEventListener("click", () => { const s = eksportSVG(); if (!s) { status.textContent = "Kretsen er tom."; return; } lastNed(new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + s.tekst], { type: "image/svg+xml" }), "krets.svg"); });
  $("kt-last-png").addEventListener("click", () => lagPNG().then((b) => lastNed(b, "krets.png")).catch(() => { status.textContent = "Klarte ikke å lage PNG. Er kretsen tom?"; }));
  $("kt-kopier").addEventListener("click", () => {
    if (!navigator.clipboard || !window.ClipboardItem) { status.textContent = "Nettleseren kan ikke kopiere bilder. Last ned PNG i stedet."; return; }
    navigator.clipboard.write([new ClipboardItem({ "image/png": lagPNG() })])
      .then(() => { status.textContent = "Bildet er kopiert. Lim det inn i Word, OneNote, PowerPoint eller et annet program."; })
      .catch(() => { status.textContent = "Kopieringen ble stoppet av nettleseren. Last ned PNG i stedet."; });
  });
  $("kt-lagre").addEventListener("click", () => lastNed(new Blob([JSON.stringify(krets, null, 1)], { type: "application/json" }), "krets.json"));
  $("kt-apne").addEventListener("click", () => $("kt-fil").click());
  $("kt-fil").addEventListener("change", (ev) => {
    const fil = ev.target.files[0]; if (!fil) return;
    fil.text().then((t) => {
      const d = JSON.parse(t);
      if (!d || !Array.isArray(d.el) || d.el.some((e) => !T[e.type])) throw new Error("format");
      krets = d; valgt = null; lagre(); tegnAlt(); visPanel(); status.textContent = "Åpnet " + fil.name + ".";
    }).catch(() => { status.textContent = "Filen er ikke en krets fra kretstegneren."; });
    ev.target.value = "";
  });

  // ---------- Start ----------
  let lagret = null;
  try { lagret = localStorage.getItem(NOKKEL); } catch (err) { /* */ }
  try {
    const d = lagret && JSON.parse(lagret);
    if (d && Array.isArray(d.el) && d.el.every((e) => T[e.type])) { krets = d; lagre(); tegnAlt(); visPanel(); }
    else throw new Error("ingen");
  } catch (err) { brukMal("serie"); }
  velgVerktoy("velg");
})();
