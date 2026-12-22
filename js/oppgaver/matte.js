// Matteskrift i løsningsforslagene: finner formlene i vanlig tekst og setter dem som MathML med ordentlige brøker og rottegn.
// «Newtons 2. lov gir N − mg = mv²/r, så …» blir tekst med formelen N − mg = mv²/r i matteskrift. Ord og enkeltstående
// symboler og størrelser («N avtar», «3,0 V») blir stående som tekst. Kode, tabeller, figurer og ferdig MathML røres ikke.
//
// Slik leses skråstreken:
//   uten mellomrom (mv²/r, h/(4πΔx)) er teller og nevner det som står helt inntil (og funksjoner: mg/cos α)
//   med mellomrom (2 · 0,040 m / 9,81 m/s²) er hele produktet foran telleren, og neste faktor nevneren
//   etter et tall er m/s, kg/m³ osv. enheter, og de blir ikke brøker
// Kan ikke en bit leses som en formel, blir den stående som før.
(function () {
  "use strict";
  // Bokstavgrupper som er produkter av symboler, ikke ord
  const PRODUKT = new Set(("BA BL BLv BLx BIL IL ILB IR Il IlB Lv NA NB NBA QB QU RI RQ Rm UBL eB eE eEd eU evB gR gr gt gh gd hc hf kI kQq kQ kq kqQ kv lB mT "
    + "mg mgd mgh mgr mM mR mr mv ma mc mgL mgR nd nh qB qE qEd qU qv qvB qd rm vBL vB vL vt vT Mm md eEs qEs ILd qBr eBr gT mgs gs hR kx at ev hg gx rg PT Rc mqU dt dM gH mgH Fv UI BI BIs Bs Bsv mU meU gL mL eR ax").split(" "));
  const FUNK = new Set(["sin", "cos", "tan", "ln", "lg"]);
  const ENHET1 = "(?:(?:[kMGTcmnpfdµμ])?(?:eV|Hz|Pa|Wb|Wh|[msgNJWVATCFKu])|Ω|[kM]Ω|°C|rad|min|år|dager|døgn|timer|runder|kr|c)";
  const POT = "(?:⁻?[¹²³⁴])?";
  const ENHET = new RegExp(`^(?:(?:J|V|A|kg|N|T) (?=[ms]${POT}(?![\\wæøå])))?(?:${ENHET1}${POT})(?:/h(?![\\wæøå])|(?:/| · |·)(?:${ENHET1}${POT}|\\(${ENHET1}${POT}(?: · |·| )${ENHET1}${POT}\\)))*(?![\\wæøåα-ωΔ²³⁻]|<su)`);
  const OPP = "⁰¹²³⁴⁵⁶⁷⁸⁹⁻", NED = "₀₁₂₃₄₅₆₇₈₉", BR = { "½": [1, 2], "⅓": [1, 3], "¼": [1, 4], "¾": [3, 4] };
  const RELASJON = "=≈<>≤≥";
  const xmlTegn = (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c] || c);

  // --- Tekst til biter: { t: type, v: verdi, a: start, b: slutt, mrom: mellomrom foran, sub, sup } ---
  function biter(s) {
    const ut = [];
    let i = 0, mrom = false;
    while (i < s.length) {
      const r = s.slice(i), forrige = ut[ut.length - 1];
      let m;
      const legg = (t, v, n) => { ut.push({ t, v, a: i, b: i + n, mrom }); i += n; mrom = false; };
      if ((m = r.match(/^(?: |&nbsp;|\u00a0)+/))) { mrom = true; i += m[0].length; continue; }
      // Senket og hevet skrift hører til biten foran
      const kan = forrige && !mrom && forrige.b === i && ["sym", "tall", "funk", ")", "|"].includes(forrige.t);
      if (kan && (m = r.match(/^<(sub|sup)>([^<]*)<\/\1>/)) && !forrige[m[1]]) { forrige[m[1]] = m[2]; i += m[0].length; forrige.b = i; continue; }
      if (kan && (m = r.match(new RegExp(`^[${NED}]+`))) && !forrige.sub) { forrige.sub = [...m[0]].map((c) => NED.indexOf(c)).join(""); i += m[0].length; forrige.b = i; continue; }
      if (kan && (m = r.match(new RegExp(`^[${OPP}]+`))) && !forrige.sup) { forrige.sup = [...m[0]].map((c) => (c === "⁻" ? "−" : OPP.indexOf(c))).join(""); i += m[0].length; forrige.b = i; continue; }
      const etterTall = forrige && mrom && (["tall", ")", "enhet"].includes(forrige.t) || (forrige.t === "sym" && forrige.v === "π"));
      if (etterTall && forrige.t !== "enhet" && (m = r.match(ENHET))) { legg("enhet", m[0], m[0].length); continue; }
      if ((m = r.match(/^\d{1,3}(?: \d{3})+(?!\d)(?:,\d+)?|^\d+(?:,\d+)?/))) { const x = r.slice(m[0].length).match(/^ ?(?:%|°(?!C))/); legg("tall", m[0] + (x ? x[0] : ""), m[0].length + (x ? x[0].length : 0)); continue; }
      if ((m = r.match(/^[½⅓¼¾]/))) { legg("brok", m[0], 1); continue; }
      if ((m = r.match(/^<i>([A-Za-zα-ω])<\/i>/))) { legg("sym", m[1], m[0].length); continue; }
      if ((m = r.match(/^[A-Za-zæøåÆØÅéÉ]+/))) {
        const o = m[0], glatt = !/^[-’'][A-Za-zæøå]/.test(r.slice(o.length)) && !(i > 0 && /[-\wæøå]/.test(s[i - 1]) && !mrom && forrige && forrige.t === "ord");
        if (FUNK.has(o)) legg("funk", o, o.length);
        else if (glatt && (o.length === 1 ? o !== "i" && !/[æøåÆØÅ]/.test(o) : PRODUKT.has(o))) for (const c of o) legg("sym", c, 1);
        else legg("ord", o, o.length);
        continue;
      }
      if ((m = r.match(/^Δ[A-Za-zα-ωΦ]|^[α-ω]\u0304/))) { legg("sym", m[0], 2); continue; }
      if ((m = r.match(/^[α-ωµΦΨΣΩ]/))) { legg("sym", m[0] === "µ" ? "μ" : m[0], 1); continue; }
      if ((m = r.match(/^&(lt|gt);/))) { legg("rel", m[1] === "lt" ? "<" : ">", 4); continue; }
      if ((m = r.match(/^[=≈≤≥>]|^<(?![\/a-z])/))) { legg("rel", m[0], 1); continue; }
      if ((m = r.match(/^[+−·×√/()|′]/))) { legg("()|√/′".includes(m[0]) ? m[0] : "op", m[0], 1); continue; }
      if ((m = r.match(/^<\/?[a-z][^>]*>|^&\w+;/))) { legg("ord", m[0], m[0].length); continue; }
      legg("ord", r[0], 1);
    }
    // «6,67 · 10⁻¹¹» er ett tall
    for (let k = 0; k + 2 < ut.length; k++) {
      const [a, p, b] = ut.slice(k, k + 3);
      if (a.t === "tall" && !a.sup && !a.tier && /^[\d ,]+$/.test(a.v) && p.v === "·" && b.t === "tall" && b.v === "10" && b.sup) ut.splice(k, 3, { ...a, tier: b.sup, b: b.b });
    }
    return ut;
  }

  // --- Biter til tre. Hver funksjon gir [node, neste posisjon] eller null ---
  function leser(T) {
    const pakk = (n, b) => (b.sub != null || b.sup != null ? { k: "skript", x: n, sub: b.sub, sup: b.sup } : n);
    let dybde = 0;   // antall parenteser vi er inni. Der kan faktorer ha mellomrom mellom seg: h/(4π m Δx)
    const inni = (i) => { dybde++; const e = uttrykk(i); dybde--; return e; };
    const inntil = (i) => T[i] && !T[i].mrom;
    function atom(i) {
      const b = T[i]; if (!b) return null;
      if (b.t === "tall") return [b.tier ? { k: "tall", v: b.v, tier: b.tier } : pakk({ k: "tall", v: b.v }, b), i + 1];
      if (b.t === "brok") return [{ k: "brok", a: { k: "tall", v: String(BR[b.v][0]) }, b: { k: "tall", v: String(BR[b.v][1]) }, liten: true }, i + 1];
      if (b.t === "sym") { let n = i + 1, x = pakk({ k: "sym", v: b.v }, b); if (T[n] && T[n].t === "′" && inntil(n)) { x = { k: "merke", x }; n++; } return [x, n]; }
      if (b.t === "(") { const e = inni(i + 1); if (!e || !T[e[1]] || T[e[1]].t !== ")") return null; return [pakk({ k: "par", x: e[0] }, T[e[1]]), e[1] + 1]; }
      if (b.t === "|") { const e = inni(i + 1); if (!e || !T[e[1]] || T[e[1]].t !== "|" || T[e[1]].mrom) return null; return [pakk({ k: "abs", x: e[0] }, T[e[1]]), e[1] + 1]; }
      if (b.t === "√") {
        if (!T[i + 1] || !inntil(i + 1)) return null;
        const a = atom(i + 1); if (!a) return null;
        return [{ k: "rot", x: a[0].k === "par" ? a[0].x : a[0] }, a[1]];
      }
      if (b.t === "funk") {
        const a = gruppe(i + 1, true); if (!a) return null;
        return [{ k: "funk", v: b.v, sup: b.sup, x: a[0] }, a[1]];
      }
      return null;
    }
    // Faktorer som står helt inntil hverandre. Funksjoner og enheter kan ha mellomrom foran seg.
    function gruppe(i, argument = false) {
      const x = []; let n = i;
      const a = atom(n); if (!a) return null;
      x.push(a[0]); n = a[1];
      // sin(θ/2) er hele argumentet, og «sin 2α» tar med det som står inntil
      while (T[n]) {
        if (T[n].t === "enhet") { if (argument) break; x.push({ k: "enhet", v: T[n].v }); n++; break; }
        if (argument && (x[0].k === "par" || T[n].t === "funk" || T[n].t === "(")) break;
        if (T[n].mrom && T[n].t !== "funk" && (argument || !dybde || !["sym", "("].includes(T[n].t))) break;
        if (T[n].t === "|") break;
        const b = atom(n); if (!b) break;
        x.push(b[0]); n = b[1];
      }
      return [x.length === 1 ? x[0] : { k: "prod", x }, n];
    }
    // Produkt med tette skråstreker: 2 · 40/60, ½mv²/r
    function tett(i) {
      const a = gruppe(i); if (!a) return null;
      let [x, n] = a;
      while (T[n] && T[n].t === "/" && !T[n].mrom && T[n + 1] && !T[n + 1].mrom) {
        const b = gruppe(n + 1); if (!b) break;
        x = { k: "brok", a: x, b: b[0] }; n = b[1];
      }
      return [x, n];
    }
    function ledd(i) {
      let n = i, minus = null;
      if (T[n] && (T[n].v === "−" || T[n].v === "+") && T[n].t === "op") { minus = T[n].v; n++; }
      const a = tett(n); if (!a) return null;
      let x = [a[0]]; n = a[1];
      for (;;) {
        const b = T[n]; if (!b) break;
        if (b.t === "op" && (b.v === "·" || b.v === "×")) { const c = b.v && T[n + 1] && T[n + 1].v === "−" ? ledd(n + 1) : tett(n + 1); if (!c) break; x.push({ k: "op", v: b.v }, c[0]); n = c[1]; continue; }
        if (b.t === "/" && b.mrom && T[n + 1] && T[n + 1].mrom) {
          const c = tett(n + 1); if (!c) break;
          x = [{ k: "brok", a: x.length === 1 ? x[0] : { k: "prod", x }, b: c[0], vid: true }]; n = c[1]; continue;
        }
        break;
      }
      const y = x.length === 1 ? x[0] : { k: "prod", x };
      return [minus ? { k: "fortegn", v: minus, x: y } : y, n];
    }
    function uttrykk(i) {
      const a = ledd(i); if (!a) return null;
      const x = [a[0]]; let n = a[1];
      while (T[n] && T[n].t === "op" && (T[n].v === "+" || T[n].v === "−") && T[n].mrom) {
        const b = ledd(n + 1); if (!b || b[0].k === "fortegn") break;
        x.push({ k: "op", v: T[n].v }, b[0]); n = b[1];
      }
      return [x.length === 1 ? x[0] : { k: "sum", x }, n];
    }
    // Hele formelen: a = b = c. Kan begynne med likhetstegnet når det står et ord foran («Verdi = 3 · 4 = 12»).
    function formel(i) {
      const deler = []; let n = i, rel = null;
      if (T[n] && T[n].t === "rel") { rel = T[n].v; n++; }
      for (;;) {
        const a = uttrykk(n); if (!a) break;
        deler.push({ rel, x: a[0] }); n = a[1];
        if (!T[n] || T[n].t !== "rel" || !uttrykk(n + 1)) break;
        rel = T[n].v; n++;
      }
      // «2 · 3 / 9,81 s = 0,6 s»: enheten gjelder hele brøken når det ikke er enheter i telleren
      deler.forEach((d, k) => {
        const u = d.x, siste = u.k === "brok" && u.b.k === "prod" && u.b.x[u.b.x.length - 1];
        if (!siste || siste.k !== "enhet" || har(u.a, (y) => y.k === "enhet" || (y.k === "sym" && y.v !== "π"))) return;
        const neste = deler[k + 1];
        if (neste && !har(neste.x, (y) => y.k === "enhet" && y.v === siste.v)) return;
        if (!neste && har(u.a, (y) => y.k === "sym")) return;
        const b = u.b.x.slice(0, -1);
        d.x = { k: "prod", x: [{ ...u, b: b.length === 1 ? b[0] : { k: "prod", x: b } }, siste] };
      });
      return deler.length ? [deler, n] : null;
    }
    return { formel };
  }

  // --- Tre til MathML ---
  const mo = (v, form = "infix") => `<mo form="${form}">${xmlTegn(v)}</mo>`;
  const TYNN = '<mspace width="0.17em"/>';
  const skriftXml = (v) => {
    if (/^[−-]?\d+$/.test(v)) return `<mrow>${/^[−-]/.test(v) ? mo("−", "prefix") : ""}<mn>${v.replace(/^[−-]/, "")}</mn></mrow>`;
    return /^[xyzntkirpq]$/.test(v) && /[xyznki]/.test(v) ? `<mi>${v}</mi>` : `<mtext>${xmlTegn(v)}</mtext>`;
  };
  // (g/4) · t² trenger ikke parenteser når brøken er satt opp
  const ledig = (y) => (y.k === "par" && y.x.k === "brok" ? y.x : y);
  function xml(n, flat = false) {
    switch (n.k) {
      case "tall": { const t = `<mn>${n.v.replace(/ /g, "\u00a0")}</mn>`; return n.tier ? `${t}${mo("·")}<msup><mn>10</mn>${skriftXml(n.tier)}</msup>` : t; }
      case "sym": return n.v[0] === "Δ" && n.v[1] ? `<mrow><mi mathvariant="normal">Δ</mi><mi>${n.v[1]}</mi></mrow>` : /[ΦΨΣΩπ]/.test(n.v) ? `<mi mathvariant="normal">${n.v}</mi>` : `<mi>${n.v}</mi>`;
      case "merke": return `<mrow>${xml(n.x)}<mi>′</mi></mrow>`;
      case "enhet": return `<mtext>${n.v.replace(/ /g, "\u00a0")}</mtext>`;
      case "op": return mo(n.v);
      case "skript": { const x = `<mrow>${xml(n.x, flat)}</mrow>`, a = n.sub != null && skriftXml(n.sub), b = n.sup != null && skriftXml(n.sup); return a && b ? `<msubsup>${x}${a}${b}</msubsup>` : a ? `<msub>${x}${a}</msub>` : `<msup>${x}${b}</msup>`; }
      case "par": { const h = !flat && har(n.x, (y) => (y.k === "brok" && !y.liten) || y.k === "rot") ? "" : ' stretchy="false"'; return `<mrow><mo form="prefix"${h}>(</mo>${xml(n.x, flat)}<mo form="postfix"${h}>)</mo></mrow>`; }
      case "abs": return `<mrow><mo form="prefix" stretchy="true" rspace="0.08em">|</mo>${xml(n.x, flat)}<mo form="postfix" stretchy="true" lspace="0.08em">|</mo></mrow>`;
      case "rot": return `<msqrt>${xml(n.x)}</msqrt>`;
      case "funk": { const f = `<mi>${n.v}</mi>`; return `<mrow>${n.sup != null ? `<msup>${f}${skriftXml(n.sup)}</msup>` : f}${n.x.k === "par" ? "" : TYNN}${xml(n.x, true)}</mrow>`; }
      case "brok": { if (flat && !n.liten) return `${xml(n.a, true)}<mo form="infix" lspace="0" rspace="0">/</mo>${xml(n.b, true)}`; const u = (y) => (y.k === "par" ? y.x : y); return `<mfrac><mrow>${xml(u(n.a))}</mrow><mrow>${xml(u(n.b))}</mrow></mfrac>`; }
      case "fortegn": return mo(n.v, "prefix") + xml(ledig(n.x), flat);
      case "prod": case "sum": return n.x.map(ledig).map((y, i) => (i && (y.k === "enhet" || y.k === "funk" || n.x[i - 1].k === "funk") && n.x[i - 1].k !== "op" ? TYNN : "") + xml(y, flat)).join("");
    }
    return "";
  }
  const har = (n, f) => n && typeof n === "object" && (f(n) || Object.values(n).some((y) => (Array.isArray(y) ? y.some((z) => har(z, f)) : har(y, f))));
  // Omtrentlig bredde i tegn, for å dele lange formler over flere linjer
  function bredde(n) {
    switch (n.k) {
      case "tall": return n.v.length + (n.tier ? 5 : 0);
      case "sym": case "enhet": return n.v.length;
      case "merke": return bredde(n.x);
      case "op": return 2;
      case "skript": return bredde(n.x) + 0.6 * Math.max((n.sub || "").length, (n.sup || "").length);
      case "par": case "abs": case "rot": case "fortegn": return bredde(n.x) + 1.5;
      case "funk": return 3 + bredde(n.x);
      case "brok": return n.liten ? 1 : Math.max(bredde(n.a), bredde(n.b));
      default: return n.x.reduce((s, y) => s + bredde(y), 0);
    }
  }
  const LANG = 24;
  const settMath = (x) => `<math displaystyle="true">${x}</math>`;
  // En formel blir én <math> per ledd i likhetskjeden, for nettleseren kan bare bryte linja mellom dem
  function settFormel(deler, foran, bak) {
    const ut = [];
    for (const d of deler) {
      const stk = [d.rel ? `<mo form="infix" lspace="0">${xmlTegn(d.rel)}</mo>` : ""];
      if ((d.x.k === "sum" || d.x.k === "prod") && bredde(d.x) > LANG) {
        let b = 0;
        d.x.x.map(ledig).forEach((y, i) => {
          if (y.k === "op" && b > LANG / 2) { stk.push(""); b = 0; }
          const f = d.x.x[i - 1];
          stk[stk.length - 1] += (f && f.k !== "op" && y.k !== "op" && (y.k === "enhet" || y.k === "funk" || f.k === "funk") ? TYNN : "") + xml(y); b += bredde(y);
        });
      } else stk[0] += xml(d.x);
      ut.push(...stk);
    }
    // «y = −R» holdes samlet når venstresiden er kort
    if (deler.length > 1 && ut.length > 1 && bredde(deler[0].x) <= 8 && bredde(deler[0].x) + bredde(deler[1].x) <= LANG) ut.splice(0, 2, ut[0] + ut[1].replace(' lspace="0"', ""));
    if (foran) ut[0] = `<mtext>${foran}</mtext>` + ut[0];
    if (bak) ut[ut.length - 1] += `<mtext>${bak}</mtext>`;
    return ut.map(settMath).join(" ");
  }

  function settTekst(s, logg) {
    const T = biter(s), { formel } = leser(T);
    let ut = "", pos = 0, i = 0;
    while (i < T.length) {
      const b = T[i], f = T[i - 1], limt = f && f.b === b.a && f.t === "ord" && /[\wæøå\-–]$/.test(f.v);
      const r = b.t === "ord" || b.t === "enhet" || limt || b.a < pos ? null : formel(i);
      const nyttig = r && (r[0].length > 1 || (r[0][0].rel && f && f.t === "ord") || har(r[0][0].x, (n) => (["brok", "rot"].includes(n.k) && !n.liten) || n.tier) || har(r[0][0].x, (n) => n.k === "sum" || n.k === "funk"));
      const neste = r && T[r[1]], henger = neste && !neste.mrom && neste.t === "ord" && /^[\wæøå\-–*]/.test(neste.v) || neste && (neste.t === "rel" || "/·×".includes(neste.v));
      if (!nyttig || henger || /^m\/s²?\)/.test(s.slice(b.a))) { i++; continue; }
      let a = b.a, e = T[r[1] - 1].b, foran = "", bak = "";
      if (s[a - 1] === "(" && a - 1 >= pos) { foran = "("; a--; }
      const m = s.slice(e).match(/^[.,;:)]+(?![\wæøå])/); if (m) { bak = m[0]; e += bak.length; }
      if (logg) logg.push({ kilde: s.slice(a, e), deler: r[0] });
      ut += s.slice(pos, a) + settFormel(r[0], foran, bak); pos = e;
      while (i < T.length && T[i].a < e) i++;
    }
    return ut + s.slice(pos);
  }
  const FERDIG = /(<(math|svg|pre|code|table)\b[\s\S]*?<\/\2>)/;
  function sett(html, logg) {
    if (!html || typeof html !== "string") return html;
    const d = html.split(FERDIG); let ut = "";
    for (let i = 0; i < d.length; i += 3) ut += settTekst(d[i], logg) + (d[i + 1] || "");
    return ut;
  }
  // Løsningsforslaget, forklaringen og rettemanualen i en deloppgave
  const del = (d) => ({ ...d,
    ...(d.losning && { losning: d.losning.map((x) => sett(x)) }), ...(d.forklaring && { forklaring: sett(d.forklaring) }),
    ...(d.punkter && { punkter: d.punkter.map((p) => (Array.isArray(p) ? [sett(p[0]), ...p.slice(1)] : sett(p))) }) });
  window.OPPG_MATTE = { sett, del, oppgave: (o) => ({ ...o, deler: o.deler.map(del) }) };
})();
