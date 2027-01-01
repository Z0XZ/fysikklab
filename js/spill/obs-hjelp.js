// Felles for de fem rommene i «Det stengte observatoriet» (spill/det-stengte-observatoriet). Rammen rundt er laas.js, den samme som i «Det låste laboratoriet».
//
//   OBS.data               settes av obs-<rom>-data.js (bygg/obs.py), og leses av OBS.verktoy(D) i rommet
//   OBS.verktoy(D)         { naerbilde, rom } for dette rommet
//     rom(q)               gjør beskrivelsen av rommet om til LAAS.rom({…}). Stedene, feltene på bildene, døra, bokhylla, brevet, smålappene og modulen lages her. Se q i et av rommene
//     naerbilde(el, api, navn, { styr, tegn, vis })   et bilde tatt rett forfra, med et lerret oppå. tegn(g, { P, m, W, H }, t, dt): P(x, z) gjør meter på veggen om til punkter på lerretet, og m er punkter per meter
//   OBS.bom(api, gaate, tekst)   et galt forsøk. Etter tre får gruppa nye tall i den gåta
//   OBS.T                  tegnehjelp
"use strict";
const OBS = (() => {
  const F = (st, n) => !!st.f[n], VEGGER = ["foran", "hoyre", "bak", "venstre"], { klem, komma } = LAAS.api, TAU = Math.PI * 2, MAKS = 3;

  // ---------- Tegnehjelp ----------
  const SV = "#1b1713", HAAND = '"Bradley Hand", "Segoe Print", "Ink Free", "Comic Sans MS", cursive', TRYKK = "Georgia, serif", REN = "Arial, Helvetica, sans-serif", TALL = '"SF Mono", Menlo, Consolas, monospace';
  const T = {
    SV, HAAND, TRYKK, REN, TALL, TAU, ROED: "#c8321f", BLAA: "#1f5fa8", GRONN: "#1d7a46", GUL: "#e0a21a", LILLA: "#7a3fa0",
    paa: (B, f) => (g, b, h) => { g.save(); g.scale(b / B, b / B); g.lineCap = g.lineJoin = "round"; g.fillStyle = g.strokeStyle = SV; f(g, B * h / b); g.restore(); },   // tegner som om arket er B bredt
    skriv(g, t, x, y, s, { f = SV, font = REN, a = "left", fet = false, kursiv = false, maks = 0 } = {}) { const sett = () => { g.font = `${kursiv ? "italic " : ""}${fet ? "700 " : ""}${s}px ${font}`; }; sett(); if (maks) { const l = g.measureText(t).width; if (l > maks) { s *= maks / l; sett(); } } g.fillStyle = f; g.textAlign = a; g.textBaseline = "middle"; g.fillText(t, x, y); },
    linjer(g, l, x, y, s, avstand, valg) { l.forEach((t, i) => t && T.skriv(g, t, x, y + avstand * i, s, valg)); },
    // Tekst som brytes, og gir høyden den tok
    avsnitt(g, t, x, y, b, s, avstand, valg = {}) { g.font = `${valg.fet ? "700 " : ""}${s}px ${valg.font || REN}`; let l = ""; const ut = []; for (const o of t.split(" ")) { if (l && g.measureText(l + " " + o).width > b) { ut.push(l); l = o; } else l = l ? l + " " + o : o; } ut.push(l); T.linjer(g, ut, x, y, s, avstand, valg); return ut.length * avstand; },
    rund(g, x, y, r, f, ry = r) { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, TAU); g.fill(); }, ring(g, x, y, r, b, f, fra = 0, til = TAU) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); g.arc(x, y, r, fra, til); g.stroke(); },
    strek(g, p, b = 2, f = SV, stiplet = null) { g.strokeStyle = f; g.lineWidth = b; g.setLineDash(stiplet || []); g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.stroke(); g.setLineDash([]); }, flate(g, p, f) { g.fillStyle = f; g.beginPath(); p.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); g.fill(); },
    boks(g, x, y, b, h, f, kant = null, bredde = 2, r = 0) { g.beginPath(); g.roundRect(x, y, b, h, r); if (f) { g.fillStyle = f; g.fill(); } if (kant) { g.strokeStyle = kant; g.lineWidth = bredde; g.stroke(); } },
    pil(g, x0, y0, x1, y1, b = 4, f = SV, hode = b * 3.2) { const a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), s = Math.sin(a); T.strek(g, [[x0, y0], [x1 - c * hode * .8, y1 - s * hode * .8]], b, f); T.flate(g, [[x1, y1], [x1 - c * hode - s * hode * .5, y1 - s * hode + c * hode * .5], [x1 - c * hode + s * hode * .5, y1 - s * hode - c * hode * .5]], f); },
    // En måleskala med tall. ant: antall små steg, hver: tall ved hvert så mange steg
    skala(g, x0, y0, x1, y1, ant, hver, tekst, { s = 20, l = 14, f = SV, side = 1 } = {}) { const L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L * side, ny = (x1 - x0) / L * side; for (let i = 0; i <= ant; i++) { const u = i / ant, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, stor = i % hver === 0, k = stor ? l : i % (hver / 2) === 0 ? l * .72 : l * .45; T.strek(g, [[x, y], [x + nx * k, y + ny * k]], stor ? 2.4 : 1.2, f); if (stor) T.skriv(g, tekst(i), x + nx * (l + s * .7), y + ny * (l + s * .7), s, { a: "center", f }); } },
    // Kurver med akser. Gir funksjonen som gjør tall om til punkter
    akser(g, x, y, b, h, [x0, x1, dx, xn], [y0, y1, dy, yn], { s = 20, des = [0, 0] } = {}) { const X = (q) => x + (q - x0) / (x1 - x0) * b, Y = (q) => y + h - (q - y0) / (y1 - y0) * h; for (let q = x0; q <= x1 + 1e-9; q += dx) { T.strek(g, [[X(q), y], [X(q), y + h]], 1, "rgba(0,0,0,.18)"); T.skriv(g, komma(q, des[0]), X(q), y + h + s, s, { a: "center" }); } for (let q = y0; q <= y1 + 1e-9; q += dy) { T.strek(g, [[x, Y(q)], [x + b, Y(q)]], 1, "rgba(0,0,0,.18)"); T.skriv(g, komma(q, des[1]), x - s * .5, Y(q), s, { a: "right" }); } T.strek(g, [[x, y], [x, y + h], [x + b, y + h]], 2.5); T.skriv(g, xn, x + b, y + h + s * 2.1, s, { a: "right", kursiv: true }); T.skriv(g, yn, x - s * .4, y - s * .9, s, { kursiv: true }); return (a, c) => [X(a), Y(c)]; },
    // Omtrentlig farge for en bølgelengde i nm
    farge(l, a = 1) { const L = [[380, 90, 0, 150], [410, 115, 0, 230], [440, 60, 40, 255], [490, 0, 217, 255], [510, 0, 255, 51], [580, 255, 242, 0], [610, 255, 128, 0], [645, 255, 13, 0], [750, 170, 0, 0]]; if (l < 380 || l > 750) return `rgba(90,80,110,${a})`; for (let i = 1; i < L.length; i++) { const p = L[i - 1], q = L[i]; if (l <= q[0]) { const u = (l - p[0]) / (q[0] - p[0]); return `rgba(${[1, 2, 3].map((k) => Math.round(p[k] + (q[k] - p[k]) * u)).join(",")},${a})`; } } return "red"; },
    gnist(n, i) { const q = Math.sin(n * 127.1 + i * 311.7) * 43758.5453; return q - Math.floor(q); },   // fast «tilfeldig» tall mellom 0 og 1
  };
  const lager = {};
  // Tegningen som bilde, til bildene av rommet og nærbildene
  function arkbilde(key, tegn, [b, h], stor = 900) { return (lager[key + stor] ||= (() => { const c = document.createElement("canvas"); c.width = Math.round(klem(b * 1500, 160, stor)); c.height = Math.max(8, Math.round(c.width * h / b)); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); tegn(g, c.width, c.height); return c.toDataURL("image/png"); })()); }

  // ---------- Knapper og tallfelt ----------
  const felt = (id, navn, enhet = "", { bredde = 5, verdi = "", tier = false, steg = "" } = {}) => `<label class="ob-felt"><span>${navn}</span><input type="text" inputmode="decimal" autocomplete="off" data-t="${id}" size="${bredde}" value="${verdi}"${steg}>${tier ? `<span>·&nbsp;10</span><input type="text" inputmode="numeric" autocomplete="off" data-t="${id}_e" size="2" class="ob-opp" aria-label="Eksponenten til ${navn}">` : ""}${enhet ? `<span>${enhet}</span>` : ""}</label>`;
  const knapp = (id, navn, slag = "") => `<button type="button" class="ll-kn ${slag}" data-k="${id}">${navn}</button>`;
  // Tallet i et felt. Komma eller punktum, og med tierpotens hvis feltet har det. null hvis det ikke er et tall
  function les(s, id) { const k = (e) => { const t = e.value.trim().replace(/\s/g, "").replace("−", "-").replace(",", "."); return t === "" || !/^-?\d*\.?\d+(e-?\d+)?$/i.test(t) ? null : Number(t); }, a = k(s.querySelector(`[data-t="${id}"]`)), e = s.querySelector(`[data-t="${id}_e"]`); if (a === null || !e) return a; const p = k(e); return e.value.trim() === "" ? a : p === null ? null : a * 10 ** p; }
  const naer = (x, fasit, rel) => x !== null && Math.abs(x / fasit - 1) <= rel;

  const klar = (st) => { st.m.bom ||= {}; return st; };
  function bom(api, g, tekst) { const st = klar(api.st), n = (st.m.bom[g] || 0) + 1; st.m.bom[g] = n % MAKS; api.feil(g); api.lyd("feil"); if (n >= MAKS) { st.omg[g] = (st.omg[g] || 0) + 1; delete st.m[g]; } api.lagre(); api.vis(); api.si(n >= MAKS ? `${tekst} Det var tredje gang, så nå er tallene nye.` : `${tekst} ${n === 1 ? "To forsøk igjen" : "Ett forsøk igjen"} før dere får nye tall.`, "feil"); return n >= MAKS; }
  const forsoek = (st, g) => `<span class="ob-bom" title="Etter tre feil får dere nye tall">${"●".repeat((klar(st).m.bom[g] || 0))}${"○".repeat(MAKS - (st.m.bom[g] || 0))}</span>`;
  const kilder = (l) => (l && l.length ? `<p class="ll-lite">Kilde: ${l.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(", ")}</p>` : "");

  // ---------- Ett rom ----------
  function verktoy(D) {
    let q = null; const lukket = Object.fromEntries(Object.entries(D.ned).map(([a, b]) => [b, a]));   // ned: { lukket: åpen }
    const aapne = (st) => ({ luke: F(st, "luke"), doer: F(st, "modul"), ...(q.aapne ? q.aapne(st) : {}) }), tatt = (st, n) => (n === "modul" ? F(st, "modul") : !!(q.tatt && q.tatt(st)[n])), vises = (st, n) => (n === "bakrom" ? F(st, "modul") : !!(q.vises && q.vises(st)[n]));
    const borte = (st, n, a = aapne(st)) => (D.ned[n] ? !!a[n] : lukket[n] ? !a[lukket[n]] : D.tas.includes(n) ? tatt(st, n) : D.ute.includes(n) ? !vises(st, n) : false);
    const arket = (n, st, t) => { const k = q.ark[n.replace(/\d+$/, "")] || q.ark[n], i = /\d+$/.exec(n), v = k && k(st, t, i ? Number(i[0]) : 0); return v ? [`${q.id}:${n}:${st.fro}:${v[0]}`, v[1]] : null; };

    function naerbilde(el, api, navn, { styr = "", tegn, vis, slag = "", peker = false } = {}) {
      const N = D.naer[navn], d = api.boks(el, "n-" + navn), ark = document.createElement("div"), c = document.createElement("canvas"), s = document.createElement("div"); d.append(ark, c); c.className = "ll-over"; s.className = "ll-styr " + slag; if (styr !== false) el.append(s);
      const v = { el, d, c, s, felt: (x, z, b, h) => [.5 + (x - b / 2 - N.x) / N.b, .5 - (z + h / 2 - N.z) / N.b * 16 / 9, b / N.b, h / N.b * 16 / 9],
        knappfelt(navn_, x, z, b, h, gaa) { const k = document.createElement("button"); k.type = "button"; k.className = "ll-felt"; k.style.cssText = api.plass(v.felt(x, z, b, h)); k.setAttribute("aria-label", navn_); k.innerHTML = `<span>${navn_}</span>`; k.onclick = gaa; d.append(k); return k; },
        nyStyr(html, kn = {}) { const a = document.activeElement, f = s.contains(a) ? a.dataset.t || a.dataset.k : null, verdier = Object.fromEntries([...s.querySelectorAll("input[data-t]")].map((e) => [e.dataset.t, e.value])); if (s.dataset.html === html) return; s.dataset.html = html; s.innerHTML = html; s.querySelectorAll("input[data-t]").forEach((e) => { if (verdier[e.dataset.t] && !e.getAttribute("value")) e.value = verdier[e.dataset.t]; }); s.hidden = !html; s.querySelectorAll("[data-k]").forEach((b) => { b.onclick = () => kn[b.dataset.k] && kn[b.dataset.k](); }); const foerste = s.querySelector("[data-k].hoved"); s.querySelectorAll("input[data-t]").forEach((e) => { e.onkeydown = (k) => { if (k.key === "Enter" && foerste) { k.preventDefault(); foerste.click(); } }; }); if (f) { const b = s.querySelector(`[data-t="${f}"],[data-k="${f}"]`); if (b) b.focus({ preventScroll: true }); } } };
      v.mus = null; if (peker) { d.style.cursor = "crosshair"; d.addEventListener("pointermove", (e) => { const r = d.getBoundingClientRect(); v.mus = [N.x + ((e.clientX - r.left) / r.width - .5) * N.b, N.z - ((e.clientY - r.top) / r.height - .5) * N.b * 9 / 16]; }); d.addEventListener("pointerdown", (e) => { const r = d.getBoundingClientRect(); v.mus = [N.x + ((e.clientX - r.left) / r.width - .5) * N.b, N.z - ((e.clientY - r.top) / r.height - .5) * N.b * 9 / 16]; }); v.tast = (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!k) return; e.preventDefault(); const s = N.b / (e.shiftKey ? 60 : 1200); v.mus = v.mus ? [v.mus[0] + k[0] * s, v.mus[1] + k[1] * s] : [N.x, N.z]; }; }
      return Object.assign(v, {
        vis() { const st = api.st, t = api.tall; ark.innerHTML = Object.entries(D.flater).filter(([n, f]) => f.naer[navn] && !borte(st, f.eier)).map(([n, f]) => { const a = arket(n, st, t); if (!a) return ""; const h = f.naer[navn], rett = Math.abs(h[0][1] - h[1][1]) < .002; return `<img class="ll-bit trykk" src="${arkbilde(a[0], a[1], f.str, 1400)}" style="${rett ? api.plass([h[3][0], h[3][1], h[1][0] - h[0][0], h[0][1] - h[3][1]]) : api.skraatt(h)}" alt="" draggable="false">`; }).join(""); if (vis) vis(v); },
        tegn(t, dt) { if (!tegn) return; const [g, W, H] = api.lerret(c); g.lineCap = g.lineJoin = "round"; tegn(g, { W, H, m: W / N.b, P: (x, z) => [(.5 + (x - N.x) / N.b) * W, (.5 - (z - N.z) / N.b * 16 / 9) * H] }, t, dt, v); },
      });
    }

    function rom(spec) {
      q = spec; const boker = q.boker || [], lapper = q.lapper || {}, steder = {}, felt_ = [], RG = D.lys;
      const faste = [
        ...(q.brev ? [{ id: "brev", navn: "Brev", noder: ["brev", "lesebord"], gaa(api) { api.sett("brev", true); api.ark(`<div class="ob-brev">${q.brev(api.st)}</div>`, null, "pergament"); } }] : []),
        ...(boker.length ? [{ id: "bokhylle", navn: "Bokhylla", noder: ["bokhylle"], gaa: (api) => api.naer("hylle") }] : []),
        ...Object.entries(lapper).map(([id, l]) => ({ id, navn: "En liten lapp", noder: [id], gaa(api) { api.sett(id); api.lyd("funn"); api.ark(`<div class="ob-brev">${l.tekst}</div>${kilder(l.kilder)}`, null, "pergament"); } })),
        ...(q.modul ? [{ id: "modulskap", navn: (st) => (F(st, "modul") ? "Tomt skap" : F(st, "luke") ? "Modulen" : "Lite stålskap"), noder: ["modulskap", "luke", "luke_ut", "modul"], gaa(api) { const st = api.st; if (F(st, "modul")) api.si("Skapet er tomt. Modulen ligger i sekken."); else if (F(st, "luke")) { api.sett("modul", true); api.lyd("funn"); api.ark(`<h2>${q.modul.navn}</h2><p class="ob-modul" aria-label="${q.modul.aar.join(" og ")}">${q.modul.aar.map((a) => `<b>${a}</b>`).join("")}</p>${q.modul.tekst}<p><b>Døra ut er åpen.</b></p>`, () => { api.lyd("laas"); api.si("Det klikker i døra ut. Den er åpen.", "bra"); api.seMot("doer"); }); } else api.si(q.modul.laast); } }] : []),
        { id: "doer", navn: "Døra ut", noder: ["doer", "doer_ut"], gaa(api) { if (F(api.st, "modul")) { api.sett("ut"); api.slutt(); } else api.si(q.doerLaast || "Låst. Lampa på døra lyser rødt. Runa skrev at dere må ha med modulen herfra."); } },
        { id: "inngang", navn: "Døra dere kom inn", noder: ["inngang"], pynt: true, gaa: (api) => api.si(q.inngang || "Den er låst bak dere. Ut må dere gjennom den andre.") },
      ], alle = [...faste, ...q.ting3d.map((k) => (k.tekst ? { pynt: true, gaa: (api) => api.si(typeof k.tekst === "function" ? k.tekst(api.st, api.tall) : k.tekst), ...k } : k))];
      const GY = [-3.15, -4.05, 3.15, 1.45];
      // Det nærmeste stedet der det er plass til å stå
      const fri = (x, y) => [...D.hinder, ...(q.hinder || [])].every(([a, b, c, d]) => x < a - .24 || x > c + .24 || y < b - .24 || y > d + .24), ledig = ([x, y]) => { x = klem(x, GY[0], GY[2]); y = klem(y, GY[1], GY[3]); for (let r = 0; r < 2.5; r += .1) for (let i = 0; i < 24; i++) { const X = klem(x + r * Math.cos(TAU * i / 24), GY[0], GY[2]), Y = klem(y + r * Math.sin(TAU * i / 24), GY[1], GY[3]); if (fri(X, Y)) return [X, Y]; } return [x, y]; };
      for (const k of alle) {
        const S = k.noder.filter((n) => D.steder[n] && !(D.ute.includes(n) && k.noder.length > 1)).map((n) => D.steder[n]); if (!S.length) { console.warn("Finnes ikke i 3D:", k.id, k.noder); continue; }
        const v = S[0][0], f = S.filter((s) => s[0] === v).map((s) => s[1]), x0 = Math.min(...f.map((s) => s[0])), y0 = Math.min(...f.map((s) => s[1])), x1 = Math.max(...f.map((s) => s[0] + s[2])), y1 = Math.max(...f.map((s) => s[1] + s[3])), b = Math.max(.026, x1 - x0), h = Math.max(.045, y1 - y0), B = S.map((s) => s[2]), K = [0, 1, 2].map((i) => Math.min(...B.map((s) => s[i]))).concat([3, 4, 5].map((i) => Math.max(...B.map((s) => s[i])))), m = [0, 1, 2].map((i) => (K[i] + K[i + 3]) / 2), bredde = v % 2 ? K[4] - K[1] : K[3] - K[0], a = k.avstand || klem(bredde * .62, K[2] > 2.0 ? 1.4 : .95, 2.3);
        const staa = [[m[0], K[1] - a], [K[0] - a, m[1]], [m[0], K[4] + a], [K[3] + a, m[1]]][v]; // En lapp kan henge mellom andre ting, så boksen som fanger klikket, stikker litt ut fra veggen
        const ut = /^smaalapp/.test(k.id) ? K.map((c, i) => c + (i === [1, 0, 4, 3][v] ? [-.06, -.06, .06, .06][v] : 0)) : null; const flat = !ut && K[5] - K[2] < .05 && Math.max(K[3] - K[0], K[4] - K[1]) < .2; // Små, flate ting på et bord får litt luft over seg å klikke i
        steder[k.id] = { noder: k.noder, ...(ut ? { bokser: [ut] } : {}), ...(flat ? { tillegg: [[K[0] - .015, K[1] - .015, K[2], K[3] + .015, K[4] + .015, K[2] + .08]] } : {}), staa: ledig(k.staa || staa), se: k.se || m.map((c, i) => (i === 2 ? klem(c, .25, 2.9) : c)), ...(k.roer ? { roer: k.roer } : {}) };
        felt_.push({ id: k.id, navn: k.navn, vegg: v, felt: [(x0 + x1 - b) / 2, (y0 + y1 - h) / 2, b, h], flate: b * h, pynt: k.pynt, naar: k.naar, gaa: k.gaa });
      }
      felt_.sort((a, b) => b.flate - a.flate).forEach((k, i) => { k.lag = 2 + i; }); felt_.sort((a, b) => a.vegg - b.vegg || a.felt[0] - b.felt[0]); { const i = felt_.findIndex((k) => k.id === "brev"); if (i > 0) felt_.unshift(...felt_.splice(i, 1)); }
      const eide = new Set(alle.flatMap((k) => k.noder)), lys = (st) => (q.lys ? q.lys(st) : RG[0]), smaa = Object.keys(lapper);
      const naerbilder = { ...q.naer }; if (boker.length) naerbilder.hylle = { navn: "Bokhylla", lag(el, api) { const N = naerbilde(el, api, "hylle", { styr: false, tegn(g, { P, m }) { boker.forEach((b, k) => { const [X, w, h] = D.bok[k], [x, y] = P(X + w / 2, 1.416 + h / 2); g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); const l = b.rygg || [b.tittel]; l.forEach((t, i) => T.skriv(g, t, 0, (i - (l.length - 1) / 2) * m * .030, m * .025, { a: "center", font: TRYKK, fet: true, f: "#f6e7c4", maks: m * h * .68 })); g.restore(); }); } }); boker.forEach((b, k) => { const [X, w, h] = D.bok[k]; N.knappfelt(b.tittel, X + w / 2, 1.416 + h / 2, w, h, () => { api.sett("bok" + k); api.ark(`<h2>${b.tittel}</h2>${b.tekst}${kilder(b.kilder)}`, null, "pergament"); }); }); return N; } };
      const tre = {
        start: q.startsted || [0, -2.6, 0], gulv: GY, hinder: [...D.hinder, ...(q.hinder || [])], stenger: Object.entries(D.steder).filter(([n]) => !eide.has(n) && !["karm", "bakrom"].includes(n) && !D.ute.includes(n)).map(([, s]) => s[2]), steder, lysnavn: Object.fromEntries(RG.map((n, i) => [n, i])), lystid: 1.2, filer: ["skall", "ting", "aapent"].map((n) => [...RG].reverse().map((l) => `3d-${n}-${l}`)),
        aapner: Object.fromEntries(Object.entries(D.ned).map(([a, b]) => [a, { til: b, ...({ doer: { vinkel: 104, tid: 1.3 }, luke: { vinkel: 112, tid: .9 } }[a] || (q.svinger || {})[a] || { straks: true }) }])), flater: Object.fromEntries(Object.entries(D.flater).filter(([n]) => q.ark[n] || q.ark[n.replace(/\d+$/, "")]).map(([n, f]) => [n, f.eier])), glans: q.glans || [], rom: [-3.4, -4.3, 3.4, 1.7], mur: q.mur || [1, true], hoyde: q.hoyde || 2.75, snurrer: q.snurrer || {}, skyv: q.skyv || {},
        vis: (st, t) => { const a = aapne(st); return { lys: lys(st), lykt: null, aapne: a, skjult: Object.keys(D.steder).filter((n) => !D.ned[n] && !lukket[n] && borte(st, n, a)), flater: Object.fromEntries(Object.keys(D.flater).filter((n) => !borte(st, D.flater[n].eier, a)).map((n) => [n, arket(n, st, t)]).filter((k) => k[1])), glans: (q.glans || []).map((g) => g.v(st)), farger: q.farger ? q.farger(st) : {} }; },
      };
      LAAS.rom({
        ...q, mappe: `obs-${q.id}/`, data: D, kameraer: D.kameraer, felt: felt_, naer: naerbilder, tre, lysvalg: (st) => ({ lys: lys(st), lykt: null }), vegger: q.vegger.map((alt, i) => ({ bilde: (st) => `${VEGGER[i]}-${lys(st)}`, alt })), slutt: q.slutt,
        ting: [...(q.sekk || []), ...(q.modul ? [{ id: "modul", navn: q.modul.navn, naar: (st) => F(st, "modul"), ikon: `<rect x="5" y="10" width="30" height="21" rx="3" fill="#b98a2f"/><path d="M12 10v21M28 10v21" stroke="#2a2418" stroke-width="2"/><rect x="14" y="16" width="12" height="9" fill="#f4ecd8"/><path d="M14 10V5M20 10V5M26 10V5" stroke="#b8643a" stroke-width="2.4"/>` }] : [])],
        biter(st) { const a = aapne(st), t = q.tall(st), l = lys(st), ut = []; for (const [n, B] of Object.entries(D.biter)) { const ja = lukket[n] ? !!a[lukket[n]] : D.tas.includes(n) ? tatt(st, n) : vises(st, n); if (ja) for (const [v, f] of B) ut.push([`b-${n}-${v}-${l}`, f, v]); } for (const [n, f] of Object.entries(D.flater)) { if (borte(st, f.eier, a)) continue; const k = arket(n, st, t); if (k) for (const [v, h] of f.v) ut.push([arkbilde(k[0], k[1], f.str, 420), h, v, "trykk"]); } return ut; },
        notat(st, t) { klar(st); const h = [], p = (navn, tekst) => h.push(`<p><b>${navn}:</b> ${tekst}</p>`); q.notat(st, t, p); if (q.modul && F(st, "modul")) p(q.modul.navn, q.modul.aar.join(" og ")); const s = smaa.filter((n) => F(st, n)); if (s.length) p("Runas smålapper", s.map((n) => `«${lapper[n].kort}»`).join(" ")); return h.join(""); },
        regnskap: (st) => [...(smaa.length ? [["Runas smålapper", `${smaa.filter((n) => F(st, n)).length} av ${smaa.length}`]] : []), ...(boker.length ? [["Bøker lest", `${boker.filter((_, k) => F(st, "bok" + k)).length} av ${boker.length}`]] : [])],
      });
    }
    return { naerbilde, rom };
  }
  // Modulen er fri: lyd, tekst og blikket mot skapet
  const frigi = (api, tekst) => { api.sett("luke", true); setTimeout(() => api.lyd("laas"), 350); api.si(tekst, "bra"); };
  return { verktoy, F, T, felt, knapp, les, naer, bom, forsoek, frigi, klar, kilder, data: null };
})();
