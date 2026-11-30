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
  // enhet og verdinavn: størrelsen læreren kan skrive inn. beregnet: verdien regnes ut fra kretsen.
  const T = {
    ledning: { navn: "Ledning", h: 0, d: 14, etikett: false },
    motstand: { navn: "Motstand", h: 30, d: 22, std: "R", enhet: "Ω", verdinavn: "Resistans" },
    reostat: { navn: "Variabel motstand", h: 30, d: 28, std: "R", enhet: "Ω", verdinavn: "Resistans" },
    lampe: { navn: "Lyspære", h: 16, d: 24, std: "", enhet: "Ω", verdinavn: "Resistans" },
    batteri: { navn: "Batteri (celle)", h: 7, d: 34, std: "\\varepsilon", retning: true, pm: true, enhet: "V", verdinavn: "Ems", indre: true },
    batterier: { navn: "Batteri med flere celler", h: 21, d: 34, std: "\\varepsilon", retning: true, pm: true, enhet: "V", verdinavn: "Ems", indre: true },
    likspenning: { navn: "Spenningskilde", h: 18, d: 28, std: "U", retning: true, pm: true, enhet: "V", verdinavn: "Spenning", indre: true },
    veksel: { navn: "Vekselspenningskilde", h: 18, d: 28, std: "U", enhet: "V", verdinavn: "Spenning (effektivverdi)" },
    bryter: { navn: "Bryter", h: 22, d: 28, std: "", bryter: true },
    ampere: { navn: "Amperemeter", h: 16, d: 24, std: "", enhet: "A", beregnet: true },
    volt: { navn: "Voltmeter", h: 16, d: 24, std: "", enhet: "V", beregnet: true },
    diode: { navn: "Diode", h: 12, d: 22, std: "", retning: true },
    lysdiode: { navn: "Lysdiode", h: 12, d: 30, std: "", retning: true },
    kondensator: { navn: "Kondensator", h: 7, d: 26, std: "C", enhet: "µF", verdinavn: "Kapasitans" },
    spole: { navn: "Spole", h: 28, d: 20, std: "L", enhet: "H", verdinavn: "Induktans" },
    sikring: { navn: "Sikring", h: 24, d: 18, std: "", enhet: "A", verdinavn: "Merkestrøm" },
    motor: { navn: "Motor", h: 18, d: 28, std: "" },
    spenningspil: { navn: "Spenningspil", h: 0, d: 16, std: "U", retning: true, enhet: "V", verdinavn: "Spenning" },
    knute: { navn: "Knutepunkt", punkt: true },
    klemme: { navn: "Tilkoblingspunkt", punkt: true, std: "A" },
    strompil: { navn: "Strømpil", punkt: true, std: "I", enhet: "A", beregnet: true },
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
      const et = t.etikett === false ? "" : etikettTekst(e);
      if (et) { const S = e.str || 20, p = etikettPos(e, S); ut += tekstSVG(et, p.x, p.y, S, p.anker); }
    } else {
      const [x, y] = e.p, S = e.str || 20;
      if (e.type === "knute") ut += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(lw * 2.4)}" fill="#000"/>`;
      if (e.type === "klemme") { ut += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#fff" stroke="#000" stroke-width="${lw}"/>`; if (e.etikett) ut += tekstSVG(e.etikett, x + (e.side === 1 ? 12 : -12), y - 14, S, e.side === 1 ? "venstre" : "hoyre"); }
      if (e.type === "strompil") {
        // Pila snus automatisk hvis strømmen går motsatt vei (kan slås av)
        const Ip = e.folg !== false ? pilStrom(e) : null, vinkel = (e.vinkel || 0) + (Ip !== null && Ip < 0 ? 180 : 0);
        const v = vinkel * Math.PI / 180, ux = Math.cos(v), uy = Math.sin(v), nx = -uy, ny = ux;
        ut += `<path d="M${f(x + ux * 8)} ${f(y + uy * 8)}L${f(x - ux * 8 + nx * 6)} ${f(y - uy * 8 + ny * 6)}L${f(x - ux * 8 - nx * 6)} ${f(y - uy * 8 - ny * 6)}Z" fill="#000"/>`;
        // Etiketten står over en vannrett pil og til høyre for en loddrett (side = 1 gir motsatt side), uansett pilretning
        const et = etikettTekst(e).replace(/= −/, "= ");
        if (et) {
          const sd = e.side === 1 ? 1 : -1, loddrett = Math.abs(uy) > 0.7;
          const px = loddrett ? x - sd * 14 : x, py = loddrett ? y : y + sd * 20;
          ut += tekstSVG(et, px, py, S, loddrett ? (px > x ? "venstre" : "hoyre") : "midt");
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

  // ---------- Utregning av strømmer og spenninger ----------
  // Modifisert nodeanalyse: Ukjente er potensialet i hvert punkt og strømmen gjennom hver spenningskilde.
  // Ledninger, amperemetre, lukkede brytere, sikringer og spoler har resistans 10⁻⁶ Ω. Voltmetre og kondensatorer
  // leder ikke (likestrøm i likevekt). En spenningskilde med indre resistans r er en ideell kilde i serie med r.
  // Ledninger deles der en annen ende eller et knutepunkt ligger midt på dem. I hver del av kretsen som henger
  // sammen, settes potensialet i ett punkt til null.
  const LEDER = new Set(["ledning", "ampere", "bryter", "sikring", "spole"]);
  const MOTST = new Set(["motstand", "reostat", "lampe"]);
  const KILDE = new Set(["batteri", "batterier", "likspenning"]);
  const IKKE_LINEAER = { diode: "en diode", lysdiode: "en lysdiode", motor: "en motor", veksel: "en vekselspenningskilde" };
  const RLED = 1e-6;
  const tall = (v) => { const t = String(v ?? "").trim().replace(",", ".").replace("−", "-"); if (!t) return null; const x = Number(t); return isFinite(x) ? x : null; };
  let res = { ok: false, melding: "" };
  function los() {
    const deler = krets.el.filter((e) => !T[e.type].punkt && e.type !== "spenningspil");
    if (!deler.some((e) => KILDE.has(e.type))) return { ok: false, melding: "Kretsen har ingen spenningskilde, så strømmene regnes ikke ut." };
    for (const e of deler) {
      if (IKKE_LINEAER[e.type]) return { ok: false, melding: `Kretsen inneholder ${IKKE_LINEAER[e.type]}, så strømmene regnes ikke ut. Skriv inn verdiene selv med tekst.` };
      if (MOTST.has(e.type) && !(tall(e.verdi) > 0)) return { ok: false, melding: "Skriv inn resistansen til alle motstandene og lyspærene, så regnes strømmene ut." };
      if (KILDE.has(e.type) && tall(e.verdi) === null) return { ok: false, melding: "Skriv inn emsen til alle batteriene, så regnes strømmene ut." };
    }
    const nk = (p) => Math.round(p[0]) + "," + Math.round(p[1]);
    const punkter = deler.flatMap((e) => [e.a, e.b]).concat(krets.el.filter((e) => e.type === "knute").map((e) => e.p));
    const greiner = [];
    for (const e of deler) {
      if (e.type !== "ledning") { greiner.push({ e, a: e.a, b: e.b }); continue; }
      const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], L2 = dx * dx + dy * dy || 1, us = [0, 1];
      for (const p of punkter) {
        const u = ((p[0] - e.a[0]) * dx + (p[1] - e.a[1]) * dy) / L2;
        if (u > 1e-3 && u < 1 - 1e-3 && Math.hypot(e.a[0] + u * dx - p[0], e.a[1] + u * dy - p[1]) < 0.5) us.push(u);
      }
      us.sort((x, y) => x - y);
      const pt = (u) => [e.a[0] + u * dx, e.a[1] + u * dy];
      for (let i = 0; i + 1 < us.length; i++) if (us[i + 1] - us[i] > 1e-6) greiner.push({ e, a: pt(us[i]), b: pt(us[i + 1]) });
    }
    const idx = new Map(), node = (p) => { const k = nk(p); if (!idx.has(k)) idx.set(k, idx.size); return idx.get(k); };
    for (const g of greiner) { g.na = node(g.a); g.nb = node(g.b); }
    let n = idx.size;
    const kilder = [];
    for (const g of greiner) if (KILDE.has(g.e.type)) {
      // Plusspolen (den lange plata) ligger mot a, eller mot b hvis komponenten er snudd
      const pl = g.e.snudd ? g.nb : g.na, mi = g.e.snudd ? g.na : g.nb, r = Math.max(0, tall(g.e.r) || 0);
      kilder.push({ g, pl, mi, E: tall(g.e.verdi), r, inn: r > 0 ? n++ : mi });
    }
    const M = n + kilder.length, G = Array.from({ length: M }, () => new Float64Array(M)), b = new Float64Array(M);
    const forelder = Array.from({ length: n }, (_, k) => k), rot = (k) => (forelder[k] === k ? k : (forelder[k] = rot(forelder[k])));
    const knytt = (x, y) => { forelder[rot(x)] = rot(y); };
    const leggR = (x, y, R) => { const g = 1 / R; G[x][x] += g; G[y][y] += g; G[x][y] -= g; G[y][x] -= g; knytt(x, y); };
    for (const g of greiner) {
      const t = g.e.type;
      if (LEDER.has(t)) { if (!(t === "bryter" && g.e.apen)) leggR(g.na, g.nb, RLED); }
      else if (MOTST.has(t)) leggR(g.na, g.nb, tall(g.e.verdi));
    }
    kilder.forEach((k, i) => {
      const j = n + i;
      if (k.r > 0) leggR(k.inn, k.mi, k.r);
      // V(pluss) − V(inn) = ε. Strømmen j går inn i kilden ved plusspolen.
      G[k.pl][j] += 1; G[k.inn][j] -= 1; G[j][k.pl] += 1; G[j][k.inn] -= 1; b[j] = k.E; knytt(k.pl, k.inn);
    });
    const referanse = new Set(); for (let x = 0; x < n; x++) referanse.add(rot(x));
    for (const x of referanse) { G[x].fill(0); G[x][x] = 1; b[x] = 0; }
    for (let c = 0; c < M; c++) {
      let piv = c; for (let rr = c + 1; rr < M; rr++) if (Math.abs(G[rr][c]) > Math.abs(G[piv][c])) piv = rr;
      if (Math.abs(G[piv][c]) < 1e-12) return { ok: false, melding: "Kretsen kan ikke regnes ut. Er et ideelt batteri kortsluttet, eller koblet i parallell med et annet?" };
      [G[c], G[piv]] = [G[piv], G[c]]; [b[c], b[piv]] = [b[piv], b[c]];
      for (let rr = c + 1; rr < M; rr++) { const fk = G[rr][c] / G[c][c]; if (!fk) continue; for (let cc = c; cc < M; cc++) G[rr][cc] -= fk * G[c][cc]; b[rr] -= fk * b[c]; }
    }
    const x = new Float64Array(M);
    for (let rr = M - 1; rr >= 0; rr--) { let sum = b[rr]; for (let cc = rr + 1; cc < M; cc++) sum -= G[rr][cc] * x[cc]; x[rr] = sum / G[rr][rr]; }
    // Strøm fra a til b i hver grein
    let maks = 0;
    for (const g of greiner) {
      const t = g.e.type;
      if (LEDER.has(t)) g.I = t === "bryter" && g.e.apen ? 0 : (x[g.na] - x[g.nb]) / RLED;
      else if (MOTST.has(t)) g.I = (x[g.na] - x[g.nb]) / tall(g.e.verdi);
      else g.I = 0;
      maks = Math.max(maks, Math.abs(g.I));
    }
    kilder.forEach((k, i) => { const j = x[n + i]; k.g.I = k.pl === k.g.na ? j : -j; maks = Math.max(maks, Math.abs(j)); });
    if (maks > 1e4) return { ok: false, melding: "Kretsen er kortsluttet, så strømmen blir svært stor." };
    const I = new Map(), U = new Map();
    for (const g of greiner) { if (!I.has(g.e.id)) I.set(g.e.id, g.I); }
    for (const e of deler) U.set(e.id, x[idx.get(nk(e.a))] - x[idx.get(nk(e.b))]);
    return { ok: true, I, U, greiner, melding: "" };
  }
  // Strømmen i pilas retning, fra greina pila ligger på
  function pilStrom(e) {
    if (!res.ok) return null;
    const v = (e.vinkel || 0) * Math.PI / 180, ux = Math.cos(v), uy = Math.sin(v);
    for (const g of res.greiner) {
      const dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1], L = Math.hypot(dx, dy); if (!L) continue;
      const u = ((e.p[0] - g.a[0]) * dx + (e.p[1] - g.a[1]) * dy) / (L * L);
      if (u < -1e-3 || u > 1 + 1e-3 || Math.hypot(g.a[0] + u * dx - e.p[0], g.a[1] + u * dy - e.p[1]) > 1) continue;
      const prikk = (ux * dx + uy * dy) / L;
      if (Math.abs(prikk) < 0.5) continue;
      return g.I * Math.sign(prikk);
    }
    return null;
  }
  function beregn(e) {
    if (!res.ok) return null;
    if (e.type === "ampere") return res.I.has(e.id) ? Math.abs(res.I.get(e.id)) : null;
    if (e.type === "volt") return res.U.has(e.id) ? Math.abs(res.U.get(e.id)) : null;
    if (e.type === "strompil") return pilStrom(e);
    return null;
  }
  const kommaTekst = (v) => String(v).trim().replace(".", ",").replace("-", "−");
  // Tre gjeldende siffer (avrundes først, så 0,99999 blir 1,00 og ikke 1,000)
  const tre = (x) => { const a = Number(Math.abs(x).toPrecision(3)); if (a < 1e-9) return "0"; const d = Math.max(0, 2 - Math.floor(Math.log10(a))); return kommaTekst(a >= 100 ? Math.round(a) : a.toFixed(d)); };
  // Verditeksten til et element, for eksempel «10 Ω», eller null hvis den ikke finnes
  function verdiTekst(e) {
    const t = T[e.type];
    if (!t.enhet) return null;
    if (t.beregnet) { const v = beregn(e); return v === null ? null : tre(v) + " " + t.enhet; }
    if (tall(e.verdi) === null) return null;
    let s = kommaTekst(e.verdi) + " " + t.enhet;
    if (t.indre && tall(e.r) > 0) s += ", r = " + kommaTekst(e.r) + " Ω";
    return s;
  }
  function etikettTekst(e) {
    const navn = e.etikett || "";
    if (!e.vis) return navn;
    const v = verdiTekst(e);
    return v === null ? navn : navn ? `${navn} = ${v}` : v;
  }

  // ---------- Tilstand ----------
  let krets = { el: [], neste: 1 }, valgt = null, verktoy = "velg", drag = null, hist = [], hpos = -1;
  const lw = () => Number($("kt-lw").value) || 2;
  const finn = (id) => krets.el.find((e) => e.id === id);
  const fest = (v) => ($("kt-fest").checked ? Math.round(v / RUTE) * RUTE : Math.round(v));

  function tegnAlt() {
    res = los();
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
  // Symbolet som HTML, for eksempel R_1 → R<sub>1</sub>
  const symHTML = (t) => tolk(t).map((d) => (d.niv < 0 ? `<sub>${esc(d.t)}</sub>` : d.niv > 0 ? `<sup>${esc(d.t)}</sup>` : d.k ? `<i>${esc(d.t)}</i>` : esc(d.t))).join("");
  const harVerdi = (e) => T[e.type].enhet && (T[e.type].beregnet || tall(e.verdi) !== null);
  function visPanel() {
    const e = finn(valgt);
    if (!e) {
      let h = `<h3>${verktoy === "velg" ? "Tallverdier i figuren" : T[verktoy].navn}</h3>`;
      if (verktoy !== "velg") {
        h += T[verktoy].punkt ? `<p>Klikk der du vil sette den.</p>` : `<p>Dra fra et punkt til et annet i rutenettet. ${verktoy === "ledning" ? "" : "Et klikk gir en komponent med standard lengde."} Hold inne Shift for å tegne på skrå.</p>`;
      } else {
        const liste = krets.el.filter(harVerdi);
        if (liste.length) {
          h += `<p class="fg-hjelp">Kryss av for verdiene som skal stå i figuren. Det elevene skal regne ut, lar du stå uten kryss.</p><div class="kt-verdiliste">`;
          for (const x of liste) {
            const v = verdiTekst(x), navn = x.etikett ? symHTML(x.etikett) : T[x.type].navn.toLowerCase();
            h += `<label class="avkrysning"><input type="checkbox" data-vis="${x.id}"${x.vis ? " checked" : ""}><span>${navn}${v ? ` = ${esc(v.replace(/\*/g, ""))}` : " (ikke regnet ut)"}</span></label>`;
          }
          h += `</div><div class="fg-knapperad"><button type="button" class="knapp liten lys" data-alle="1">Vis alle</button><button type="button" class="knapp liten lys" data-alle="0">Skjul alle</button></div>`;
        } else h += `<p>Klikk på en komponent for å gi den navn og verdi, eller start fra en mal.</p>`;
        if (!res.ok && res.melding && krets.el.length) h += `<p class="fg-hjelp">${esc(res.melding)}</p>`;
        else if (res.ok) h += `<p class="fg-hjelp">Strømmene i amperemetre og strømpiler og spenningene i voltmetre er regnet ut fra kretsen.</p>`;
      }
      h += `<p class="fg-hjelp"><strong>Hurtigtaster:</strong> Delete sletter, piltastene flytter, R roterer, Ctrl/Cmd + D dupliserer, Ctrl/Cmd + Z angrer og Esc går tilbake til «Velg».</p>`;
      panel.innerHTML = h;
      return;
    }
    const t = T[e.type];
    let h = `<h3>${t.navn}</h3>`;
    if (e.type === "tekst") h += `<label for="kt-f-tekst">Tekst<input id="kt-f-tekst" data-k="tekst" type="text" value="${esc(e.tekst || "")}" autocomplete="off" spellcheck="false"></label>`;
    else if (t.etikett !== false && e.type !== "knute") h += `<label for="kt-f-etikett">Navn<input id="kt-f-etikett" data-k="etikett" type="text" value="${esc(e.etikett || "")}" autocomplete="off" spellcheck="false"></label><span class="fg-hjelp">R_1 gir R₁, \\varepsilon gir ε og \\Omega gir Ω.</span>`;
    if (t.enhet && !t.beregnet) h += `<label for="kt-f-verdi">${t.verdinavn} (${t.enhet})<input id="kt-f-verdi" data-k="verdi" type="text" inputmode="decimal" value="${esc(e.verdi ?? "")}" autocomplete="off"></label>`;
    if (t.indre) h += `<label for="kt-f-r">Indre resistans r (Ω)<input id="kt-f-r" data-k="r" type="text" inputmode="decimal" value="${esc(e.r ?? "")}" placeholder="0" autocomplete="off"></label>`;
    if (t.beregnet) { const v = verdiTekst(e); h += `<p>${v ? `Regnet ut: <strong>${esc(v)}</strong>` : esc(res.melding || "Verdien kan ikke regnes ut her.")}</p>`; }
    if (t.enhet) h += `<label class="avkrysning" for="kt-f-vis"><input id="kt-f-vis" data-k="vis" type="checkbox"${e.vis ? " checked" : ""}>Vis verdien i figuren</label>`;
    if (e.type === "strompil") h += `<label class="avkrysning" for="kt-f-folg"><input id="kt-f-folg" data-k="folg" type="checkbox"${e.folg !== false ? " checked" : ""}>Pila følger strømretningen</label><span class="fg-hjelp">Legg pila på en ledning eller ved siden av en komponent, så regnes strømmen ut.</span>`;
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
  // Oppdaterer de utregnede tallene i panelet uten å bygge det på nytt (så feltet beholder fokus)
  function oppdaterTallIPanel() {
    const e = finn(valgt);
    if (e && T[e.type].beregnet) { const p = panel.querySelector("p"); const v = verdiTekst(e); if (p) p.innerHTML = v ? `Regnet ut: <strong>${esc(v)}</strong>` : esc(res.melding || "Verdien kan ikke regnes ut her."); }
  }
  panel.addEventListener("input", (ev) => {
    const t = ev.target;
    if (t.dataset.vis) { const x = finn(+t.dataset.vis); if (x) { x.vis = t.checked; tegnAlt(); lagre(); } return; }
    const e = finn(valgt), k = t.dataset.k; if (!e || !k) return;
    if (t.type === "checkbox") e[k] = t.checked;
    else if (t.type === "number") { const v = Number(t.value); if (v > 0) e[k] = v; }
    else e[k] = t.value;
    // Når læreren skriver inn en verdi, vises den i figuren
    if (k === "verdi" && e.vis === undefined) { e.vis = true; const c = $("kt-f-vis"); if (c) c.checked = true; }
    tegnAlt(); oppdaterTallIPanel();
  });
  panel.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-alle]"); if (!b) return;
    for (const x of krets.el) if (harVerdi(x)) x.vis = b.dataset.alle === "1";
    tegnAlt(); lagre(); visPanel();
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
      if (g) { valgt = +g.dataset.id; drag = { modus: "flytt", start: q, orig: kopi(finn(valgt)), endret: false }; }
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
    // Tallene kan ha endret seg når noe er flyttet
    if (endret) { if (finn(valgt)) oppdaterTallIPanel(); else visPanel(); }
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
  // k(type, a, b, navn, verdi, ekstra). Gitte verdier vises fra start, utregnede (måleinstrumenter og strømpiler) ikke.
  const k = (type, a, b, etikett = "", verdi, x = {}) => Object.assign({ type, a, b, etikett, side: -1 }, verdi !== undefined && verdi !== null ? { verdi: String(verdi), vis: true } : {}, x);
  const lin = (...pts) => pts.slice(1).map((p, i) => k("ledning", pts[i], p));
  const pil = (p, vinkel, etikett, side = -1) => ({ type: "strompil", p, vinkel, etikett, side, vis: false });
  const instr = (type, a, b, etikett = "", x = {}) => Object.assign({ type, a, b, etikett, side: -1, vis: false }, x);
  const MALER = {
    serie: { navn: "To motstander i serie", el: () => [
      k("batteri", [200, 250], [200, 350], "\\varepsilon", 12, { side: 1 }), ...lin([200, 250], [200, 200], [275, 200]), k("motstand", [275, 200], [375, 200], "R_1", 4),
      ...lin([375, 200], [450, 200]), k("motstand", [450, 200], [550, 200], "R_2", 8), ...lin([550, 200], [625, 200], [625, 400], [475, 400]),
      instr("ampere", [475, 400], [375, 400], "I", { side: 1 }), ...lin([375, 400], [200, 400], [200, 350])] },
    serie3: { navn: "Tre motstander i serie, med voltmeter", el: () => [
      k("batteri", [175, 250], [175, 350], "\\varepsilon", 9, { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("motstand", [225, 200], [325, 200], "R_1", 10, { side: 1 }),
      ...lin([325, 200], [375, 200]), k("motstand", [375, 200], [475, 200], "R_2", 20, { side: 1 }), ...lin([475, 200], [525, 200]), k("motstand", [525, 200], [625, 200], "R_3", 30, { side: 1 }),
      ...lin([625, 200], [675, 200], [675, 400], [475, 400]), instr("ampere", [475, 400], [375, 400], "I", { side: 1 }), ...lin([375, 400], [175, 400], [175, 350]),
      ...lin([375, 200], [375, 125], [400, 125]), instr("volt", [400, 125], [450, 125], "U_2"), ...lin([450, 125], [475, 125], [475, 200])] },
    parallell: { navn: "To motstander i parallell", el: () => [
      k("batteri", [200, 250], [200, 350], "\\varepsilon", 12, { side: 1 }), ...lin([200, 250], [200, 200], [250, 200]), instr("ampere", [250, 200], [350, 200], "I"),
      ...lin([350, 200], [450, 200], [600, 200]), k("motstand", [450, 225], [450, 375], "R_1", 6, { side: 1 }), k("motstand", [600, 225], [600, 375], "R_2", 12, { side: -1 }),
      ...lin([450, 200], [450, 225]), ...lin([600, 200], [600, 225]), ...lin([450, 375], [450, 400]), ...lin([600, 375], [600, 400]),
      ...lin([600, 400], [450, 400], [200, 400], [200, 350]), pil([450, 237], 90, "I_1", 1), pil([600, 237], 90, "I_2", -1)] },
    parallell3: { navn: "Tre motstander i parallell", el: () => [
      k("batteri", [175, 250], [175, 350], "\\varepsilon", 6, { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), instr("ampere", [225, 200], [325, 200], "I"),
      ...lin([325, 200], [400, 200], [525, 200], [650, 200]),
      ...[[400, "R_1", 10], [525, "R_2", 20], [650, "R_3", 30]].flatMap(([x, n, v]) => [...lin([x, 200], [x, 225]), k("motstand", [x, 225], [x, 375], n, v, { side: -1 }), ...lin([x, 375], [x, 400])]),
      ...lin([650, 400], [525, 400], [400, 400], [175, 400], [175, 350]), pil([400, 237], 90, "I_1", 1), pil([525, 237], 90, "I_2", 1), pil([650, 237], 90, "I_3", 1)] },
    blandet: { navn: "Serie og parallell (R₁ i serie med R₂ ∥ R₃)", el: () => [
      k("batteri", [175, 250], [175, 350], "\\varepsilon", 12, { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("motstand", [225, 200], [325, 200], "R_1", 4),
      ...lin([325, 200], [450, 200], [600, 200]), ...lin([450, 200], [450, 225]), k("motstand", [450, 225], [450, 375], "R_2", 6, { side: 1 }), ...lin([450, 375], [450, 400]),
      ...lin([600, 200], [600, 225]), k("motstand", [600, 225], [600, 375], "R_3", 12, { side: -1 }), ...lin([600, 375], [600, 400]),
      ...lin([600, 400], [450, 400], [375, 400]), instr("ampere", [375, 400], [275, 400], "I", { side: 1 }), ...lin([275, 400], [175, 400], [175, 350]),
      pil([450, 237], 90, "I_2", 1), pil([600, 237], 90, "I_3", -1)] },
    deler: { navn: "Spenningsdeler med voltmeter", el: () => [
      k("batteri", [200, 250], [200, 350], "U_0", 9, { side: 1 }), ...lin([200, 250], [200, 175], [450, 175]), k("motstand", [450, 175], [450, 275], "R_1", 100, { side: 1 }),
      k("motstand", [450, 275], [450, 375], "R_2", 50, { side: 1 }), ...lin([450, 375], [450, 425], [200, 425], [200, 350]),
      ...lin([450, 275], [600, 275]), instr("volt", [600, 275], [600, 425], "U_2", { side: -1 }), ...lin([600, 425], [450, 425])] },
    polspenning: { navn: "Batteri med indre resistans", el: () => [
      k("batteri", [200, 225], [200, 275], "\\varepsilon", 4.5, { side: 1 }), k("motstand", [200, 275], [200, 375], "r", 1.5, { side: 1 }),
      ...lin([200, 225], [200, 175], [300, 175], [400, 175]), instr("ampere", [400, 175], [500, 175], "I"), ...lin([500, 175], [600, 175]),
      k("reostat", [600, 175], [600, 425], "R", 7.5, { side: -1 }), ...lin([600, 425], [300, 425], [200, 425], [200, 375]),
      ...lin([300, 175], [300, 250]), instr("volt", [300, 250], [300, 350], "U", { side: -1 }), ...lin([300, 350], [300, 425])] },
    wheatstone: { navn: "Wheatstones bro", el: () => [
      k("batteri", [175, 250], [175, 350], "\\varepsilon", 10, { side: 1 }), ...lin([175, 250], [175, 150], [350, 150], [550, 150]), ...lin([175, 350], [175, 450], [350, 450], [550, 450]),
      ...lin([350, 150], [350, 175]), k("motstand", [350, 175], [350, 275], "R_1", 100, { side: 1 }), ...lin([350, 275], [350, 325]), k("motstand", [350, 325], [350, 425], "R_2", 200, { side: 1 }), ...lin([350, 425], [350, 450]),
      ...lin([550, 150], [550, 175]), k("motstand", [550, 175], [550, 275], "R_3", 150, { side: -1 }), ...lin([550, 275], [550, 325]), k("motstand", [550, 325], [550, 425], "R_4", 150, { side: -1 }), ...lin([550, 425], [550, 450]),
      ...lin([350, 300], [400, 300]), instr("volt", [400, 300], [500, 300], "U"), ...lin([500, 300], [550, 300]),
      { type: "tekst", p: [328, 285], tekst: "A" }, { type: "tekst", p: [572, 285], tekst: "B" }] },
    led: { navn: "Lysdiode med formotstand", el: () => [
      k("batteri", [200, 250], [200, 350], "\\varepsilon", 5, { side: 1 }), ...lin([200, 250], [200, 200], [275, 200]), k("motstand", [275, 200], [400, 200], "R", 150),
      ...lin([400, 200], [475, 200]), k("lysdiode", [475, 200], [575, 200], "", undefined, { side: 1 }), ...lin([575, 200], [625, 200], [625, 400], [475, 400]),
      instr("ampere", [475, 400], [375, 400], "I", { side: 1 }), ...lin([375, 400], [200, 400], [200, 350])] },
    tobatt: { navn: "To batterier i serie", el: () => [
      ...lin([175, 150], [175, 175]), k("batteri", [175, 175], [175, 250], "\\varepsilon_1", 1.5, { side: 1 }), ...lin([175, 250], [175, 275]),
      k("batteri", [175, 275], [175, 350], "\\varepsilon_2", 1.5, { side: 1 }), ...lin([175, 350], [175, 425]),
      ...lin([175, 150], [575, 150], [575, 225]), k("motstand", [575, 225], [575, 350], "R", 6, { side: -1 }), ...lin([575, 350], [575, 425], [425, 425]),
      instr("ampere", [425, 425], [325, 425], "I", { side: 1 }), ...lin([325, 425], [175, 425])] },
    kirchhoff: { navn: "To spenningskilder (Kirchhoffs lover)", el: () => [
      k("batteri", [175, 250], [175, 350], "\\varepsilon_1", 12, { side: 1 }), ...lin([175, 250], [175, 200], [225, 200]), k("motstand", [225, 200], [350, 200], "R_1", 4), ...lin([350, 200], [400, 200]),
      ...lin([400, 200], [450, 200]), k("motstand", [450, 200], [575, 200], "R_2", 2), ...lin([575, 200], [625, 200], [625, 250]),
      k("batteri", [625, 250], [625, 350], "\\varepsilon_2", 6, { side: -1 }), ...lin([625, 350], [625, 425], [400, 425], [175, 425], [175, 350]),
      ...lin([400, 200], [400, 250]), k("motstand", [400, 250], [400, 375], "R_3", 6, { side: -1 }), ...lin([400, 375], [400, 425]),
      pil([175, 225], 270, "I_1", 1), pil([625, 225], 270, "I_2", -1), pil([400, 225], 90, "I_3", 1)] },
    ui: { navn: "Måling av U og I for en lyspære", el: () => [
      k("batterier", [175, 250], [175, 375], "", 6, { side: 1, vis: false }), ...lin([175, 250], [175, 175], [250, 175]), k("reostat", [250, 175], [375, 175], "", 20, { vis: false }),
      ...lin([375, 175], [450, 175]), k("lampe", [450, 175], [575, 175], "", 12, { vis: false }), ...lin([575, 175], [650, 175], [650, 300]),
      instr("ampere", [650, 300], [650, 425], "", { side: 1 }), ...lin([650, 425], [175, 425], [175, 375]),
      ...lin([450, 175], [450, 75], [475, 75]), instr("volt", [475, 75], [550, 75]), ...lin([550, 75], [575, 75], [575, 175])] },
    lyspaerer: { navn: "Lyspærer i serie og parallell med bryter", el: () => [
      k("batteri", [175, 250], [175, 350], "", 9, { side: 1, vis: false }), ...lin([175, 250], [175, 200], [225, 200]), k("lampe", [225, 200], [325, 200], "A", 10, { vis: false }),
      ...lin([325, 200], [450, 200], [600, 200]), k("lampe", [450, 200], [450, 400], "B", 10, { side: 1, vis: false }), k("lampe", [600, 200], [600, 400], "C", 10, { side: -1, vis: false }),
      k("bryter", [450, 400], [350, 400], "S", undefined, { side: 1, apen: true }), ...lin([600, 400], [450, 400]), ...lin([350, 400], [175, 400], [175, 350])] },
    rc: { navn: "Kondensator som lades gjennom en motstand", el: () => [
      k("batteri", [200, 250], [200, 350], "\\varepsilon", undefined, { side: 1 }), ...lin([200, 250], [200, 200], [250, 200]), k("bryter", [250, 200], [350, 200], "S", undefined, { apen: true }),
      ...lin([350, 200], [400, 200]), k("motstand", [400, 200], [525, 200], "R"), ...lin([525, 200], [600, 200], [600, 250]),
      k("kondensator", [600, 250], [600, 350], "C", undefined, { side: -1 }), ...lin([600, 350], [600, 400], [200, 400], [200, 350])] },
    tom: { navn: "Tomt ark", el: () => [] },
  };
  for (const [nk, m] of Object.entries(MALER)) $("kt-mal").insertAdjacentHTML("beforeend", `<option value="${nk}">${m.navn}</option>`);
  function brukMal(nk) {
    krets = { el: MALER[nk].el().map((e, i) => Object.assign(e, { id: i + 1 })), neste: 1000 };
    valgt = null; lagre(); tegnAlt(); visPanel();
  }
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
