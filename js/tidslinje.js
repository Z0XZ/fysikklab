// Fysikkens historie: en tidslinje du kan dra og zoome i. Hendelsene står i tidslinje-data.js, og fagområdene og animasjonene i tidslinje-anim.js.
// Klikk på en hendelse for å se forklaring, en liten animasjon og lenker til simuleringer og opplegg.
// Styring: dra for å flytte, musehjul eller to fingre for å zoome, piltastene for forrige og neste hendelse.

const TL_EPOKER = [[-400, 500, "Antikken"], [1543, 1700, "Den vitenskapelige revolusjonen"], [1700, 1900, "Klassisk fysikk"], [1900, 2035, "Moderne fysikk"]];
const TL_MIN = -400, TL_MAKS = 2035;

(function () {
  const $ = Sim.$;
  const el = $("tl-linje");
  if (!el) return;
  const alle = TL_HENDELSER.map((h, i) => ({ ...h, id: i })).sort((a, b) => a.aar - b.aar);
  let valgt = alle.findIndex((h) => h.aar === 1687);
  let sentrum = 1780, ppa = 1;           // sentrum i år, piksler per år
  let synlige = alle, bokser = [];
  const filter = { kat: new Set(Object.keys(TL_KAT)), niva: "" };
  const l = Sim.lerret(el, tegn);

  // ---------- Filtre ----------
  // Kategoriboksene har id (tl-kat-<kategori>), så valget kommer med i lenken fra «Vis for klassen»
  const fk = $("tl-kat");
  fk.innerHTML = Object.entries(TL_KAT).map(([k, [n, c]]) => `<label class="tl-chip"><input type="checkbox" id="tl-kat-${k}" value="${k}" checked><span style="--c:${c}">${n}</span></label>`).join("");
  fk.addEventListener("change", (e) => { const v = e.target.value; e.target.checked ? filter.kat.add(v) : filter.kat.delete(v); oppdaterFilter(); });
  $("tl-niva").addEventListener("change", (e) => { filter.niva = e.target.value; oppdaterFilter(); });
  function oppdaterFilter() {
    synlige = alle.filter((h) => filter.kat.has(h.kat) && (!filter.niva || (filter.niva === "ingen" ? !h.niva.length : h.niva.includes(filter.niva))));
    $("tl-antall").textContent = `${synlige.length} av ${alle.length} hendelser`;
    fyllListe();
    if (!synlige.includes(alle[valgt]) && synlige.length) velg(alle.indexOf(synlige[0]), true);
    tegn();
  }
  function fyllListe() {
    $("tl-hopp").innerHTML = synlige.map((h) => `<option value="${alle.indexOf(h)}">${tlAar(h)}: ${h.tittel}</option>`).join("");
    $("tl-hopp").value = String(valgt);
  }
  $("tl-hopp").addEventListener("change", (e) => velg(Number(e.target.value), true));

  // ---------- Skala ----------
  const minPpa = () => (l.b - 40) / (TL_MAKS - TL_MIN);
  const xAv = (aar) => l.b / 2 + (aar - sentrum) * ppa;
  function begrens() {
    ppa = Math.max(minPpa(), Math.min(80, ppa));
    const halv = l.b / 2 / ppa;
    sentrum = Math.max(TL_MIN + halv - 20 / ppa, Math.min(TL_MAKS - halv + 20 / ppa, sentrum));
    if (TL_MAKS - TL_MIN < 2 * halv) sentrum = (TL_MIN + TL_MAKS) / 2;
  }
  let startet = false;
  function startVisning() { if (startet || !l.b) return; startet = true; ppa = l.b / 340; sentrum = 1835; begrens(); }   // 1665–2005: Newton til venstre, og alt fra 1900 til 1980 får plass

  // ---------- Tegning av tidslinjen ----------
  function steg(spenn) { for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (spenn / s <= 12) return s; return 2000; }
  function tegn() {
    if (!l.b) return;
    startVisning(); begrens();
    const c = l.ctx, f = l.f, B = l.b, H = l.h, akseY = H - 34;
    l.tom();
    // Epoker
    c.font = "11px " + Sim.MONO; c.textBaseline = "top";
    TL_EPOKER.forEach(([a, b, n], i) => {
      const x0 = Math.max(0, xAv(a)), x1 = Math.min(B, xAv(b));
      if (x1 <= x0) return;
      c.fillStyle = f.rute; c.globalAlpha = i % 2 ? 0.55 : 0.3; c.fillRect(x0, akseY, x1 - x0, 34); c.globalAlpha = 1;
      c.fillStyle = f.dempet; c.textAlign = "left";
      if (x1 - x0 > c.measureText(n).width + 10) c.fillText(n, x0 + 5, akseY + 19);
    });
    // Akse og årstall
    c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, akseY); c.lineTo(B, akseY); c.stroke();
    const a0 = sentrum - B / 2 / ppa, a1 = sentrum + B / 2 / ppa, s = steg(a1 - a0);
    c.fillStyle = f.dempet; c.textAlign = "center"; c.lineWidth = 1;
    for (let a = Math.ceil(a0 / s) * s; a <= a1; a += s) {
      const x = xAv(a); c.strokeStyle = f["rute-sterk"]; c.beginPath(); c.moveTo(x, akseY); c.lineTo(x, akseY + 5); c.stroke();
      c.fillText(a < 0 ? -a + " f.Kr." : String(a), x, akseY + 6);
    }
    // Hendelser i rader, så tekstene ikke kolliderer
    c.font = "600 12px " + Sim.SANS; c.textBaseline = "middle";
    const radH = 24, rader = Math.max(1, Math.floor((akseY - 16) / radH)), slutt = new Array(rader).fill(-1e9);
    bokser = [];
    for (const h of synlige) {
      const x = xAv(h.aar); if (x < -200 || x > B + 200) continue;
      const tekst = h.tittel.length > 30 ? h.tittel.slice(0, 29) + "…" : h.tittel, w = c.measureText(tekst).width + 16;
      let r = slutt.findIndex((e) => e < x - 4);
      const plass = r >= 0;
      if (!plass) r = slutt.indexOf(Math.min(...slutt));
      const y = akseY - 18 - r * radH;
      if (plass) slutt[r] = x + w;
      bokser.push({ h, x, y, w, plass, tekst });
    }
    for (const b of bokser) {
      const [, farge] = TL_KAT[b.h.kat], erValgt = alle.indexOf(b.h) === valgt;
      c.strokeStyle = farge; c.globalAlpha = erValgt ? 1 : 0.5; c.lineWidth = erValgt ? 2 : 1;
      c.beginPath(); c.moveTo(b.x, akseY); c.lineTo(b.x, b.y); c.stroke(); c.globalAlpha = 1;
      c.fillStyle = farge; c.beginPath(); c.arc(b.x, akseY, erValgt ? 6 : 4, 0, 2 * Math.PI); c.fill();
      if (!b.plass) continue;
      c.fillStyle = erValgt ? farge : f.flate; c.strokeStyle = farge; c.lineWidth = erValgt ? 2 : 1.2;
      c.beginPath(); c.roundRect(b.x, b.y - 10, b.w, 20, 4); c.fill(); c.stroke();
      c.fillStyle = erValgt ? "#fff" : f.blekk; c.textAlign = "left"; c.fillText(b.tekst, b.x + 8, b.y + 1);
    }
    c.fillStyle = f.dempet; c.font = "11px " + Sim.MONO; c.textAlign = "right"; c.textBaseline = "top";
    c.fillText("Dra for å flytte · zoom med hjulet eller to fingre", B - 8, 6);
  }

  // ---------- Dra, zoom og klikk ----------
  const pekere = new Map(); let start = null, flyttet = 0, pinch = null;
  el.addEventListener("pointerdown", (e) => {
    el.setPointerCapture(e.pointerId); pekere.set(e.pointerId, Sim.punkt(el, e));
    if (pekere.size === 1) { start = { x: Sim.punkt(el, e)[0], sentrum }; flyttet = 0; }
    if (pekere.size === 2) { const [p, q] = [...pekere.values()]; pinch = { d: Math.hypot(p[0] - q[0], p[1] - q[1]), ppa, sentrum, mx: (p[0] + q[0]) / 2 }; }
  });
  el.addEventListener("pointermove", (e) => {
    if (!pekere.has(e.pointerId)) return;
    pekere.set(e.pointerId, Sim.punkt(el, e));
    if (pekere.size === 2 && pinch) {
      const [p, q] = [...pekere.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      const aarMidt = pinch.sentrum + (pinch.mx - l.b / 2) / pinch.ppa;
      ppa = pinch.ppa * d / pinch.d; begrens(); sentrum = aarMidt - (pinch.mx - l.b / 2) / ppa; flyttet = 99; tegn(); return;
    }
    if (start) { const dx = Sim.punkt(el, e)[0] - start.x; flyttet = Math.max(flyttet, Math.abs(dx)); sentrum = start.sentrum - dx / ppa; tegn(); }
  });
  const slipp = (e) => {
    const p = Sim.punkt(el, e);
    if (pekere.size === 1 && flyttet < 5) klikk(p[0], p[1]);
    pekere.delete(e.pointerId); if (pekere.size < 2) pinch = null; if (!pekere.size) start = null;
  };
  el.addEventListener("pointerup", slipp);
  el.addEventListener("pointercancel", (e) => { pekere.delete(e.pointerId); start = null; pinch = null; });
  el.addEventListener("wheel", (e) => {
    e.preventDefault();
    const [mx] = Sim.punkt(el, e), aar = sentrum + (mx - l.b / 2) / ppa;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { sentrum += e.deltaX / ppa; tegn(); return; }
    ppa *= Math.exp(-e.deltaY * 0.0015); begrens(); sentrum = aar - (mx - l.b / 2) / ppa; tegn();
  }, { passive: false });
  function klikk(x, y) {
    let best = null, bd = 1e9;
    for (const b of bokser) {
      if (b.plass && x >= b.x && x <= b.x + b.w && Math.abs(y - b.y) <= 11) { best = b; bd = 0; break; }
      const d = Math.hypot(x - b.x, y - (l.h - 34)); if (d < 14 && d < bd) { best = b; bd = d; }
    }
    if (best) velg(alle.indexOf(best.h), false);
  }
  el.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); naboer(e.key === "ArrowRight" ? 1 : -1); }
    if (e.key === "+" || e.key === "=") { zoom(1.4); } if (e.key === "-") { zoom(1 / 1.4); }
  });
  function zoom(k) { ppa *= k; begrens(); tegn(); }
  $("tl-inn").addEventListener("click", () => zoom(1.6));
  $("tl-ut").addEventListener("click", () => zoom(1 / 1.6));
  $("tl-alt").addEventListener("click", () => { ppa = minPpa(); begrens(); tegn(); });
  $("tl-forrige").addEventListener("click", () => naboer(-1));
  $("tl-neste").addEventListener("click", () => naboer(1));
  function naboer(d) {
    const i = synlige.indexOf(alle[valgt]); const j = Math.max(0, Math.min(synlige.length - 1, (i < 0 ? 0 : i + d)));
    if (synlige[j]) velg(alle.indexOf(synlige[j]), true);
  }

  // ---------- Valgt hendelse ----------
  let glid = null;
  function velg(i, sentrer) {
    valgt = i; const h = alle[i];
    $("tl-hopp").value = String(i);
    const [katNavn, farge] = TL_KAT[h.kat];
    const niva = h.niva.length ? h.niva.map((n) => (n === "f1" ? "Fysikk 1" : "Fysikk 2")).join(" og ") : "Utenfor pensum";
    $("tl-tittel").textContent = h.tittel;
    $("tl-meta").textContent = `${tlAar(h)} · ${h.hvem}`;
    $("tl-merker").innerHTML = `<span class="tl-merke" style="--c:${farge}">${katNavn}</span><span class="tl-merke tl-niva">${niva}</span>`;
    $("tl-tekst").textContent = h.tekst;
    $("tl-lenker").innerHTML = h.lenker.length
      ? h.lenker.map(([href, t]) => `<li><a href="${href.startsWith("http") ? href : "../" + href}"${href.startsWith("http") ? ' rel="noopener"' : ""}>${t}</a></li>`).join("")
      : '<li class="tl-ingen">Ingen ressurser på fysikklab.no til denne hendelsen ennå.</li>';
    animStart = performance.now();
    const x = xAv(h.aar);
    if (startet && (sentrer || x < 60 || x > l.b - 220)) {
      const fra = sentrum, til = h.aar + (l.b * 0.15) / ppa, t0 = performance.now();
      cancelAnimationFrame(glid);
      const gå = (n) => { const u = Math.min(1, (n - t0) / 350), e = u * (2 - u); sentrum = fra + (til - fra) * e; tegn(); if (u < 1) glid = requestAnimationFrame(gå); };
      glid = requestAnimationFrame(gå);
    } else tegn();
  }

  // ---------- Animasjonene ----------
  const la = Sim.lerret($("tl-anim"), () => {});
  let animStart = performance.now(), synlig = true;
  new IntersectionObserver(([e]) => { synlig = e.isIntersecting; }).observe($("tl-anim"));
  function loop(n) {
    requestAnimationFrame(loop);
    if (!synlig || !la.b) return;
    const c = la.ctx, f = la.f;
    la.tom();
    const fn = ANIM[alle[valgt].anim] || ANIM.straaling;
    c.save(); fn(c, la.b, la.h, (n - animStart) / 1000, f, TL_KAT[alle[valgt].kat][1]); c.restore();
  }
  requestAnimationFrame(loop);

  oppdaterFilter();
  velg(valgt, false);
})();
