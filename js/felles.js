// Felles hjelpefunksjoner for simuleringene på fysikklab.no.
// Lastes før selve simuleringen: <script src="../js/felles.js"></script>

const Sim = (() => {
  const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

  const $ = (id) => document.getElementById(id);

  // Tavlemodus (knappen står i menyen, se js/tema.js) gir større tekst. Lerretene zoomes: simuleringen tegnes
  // som om lerretet var mindre og skaleres opp, så tekst, linjer og piler i figurene blir større.
  const TEKST_ZOOM = 1.35;
  // I fullskjerm vokser teksten med skjermen, så den kan leses bakerst i rommet. Lerretet skal likevel ikke oppføre
  // seg som smalere enn 580 px når det er bredt (da bytter mange figurer til mobiloppsettet), og aldri smalere enn en
  // mobil. Derfor dempes store tekster på små lerreter.
  function tekstskala(el) {
    const tavle = document.documentElement.classList.contains("tavlemodus"), b = el.getBoundingClientRect().width;
    let z = tavle ? TEKST_ZOOM : 1;
    if (el.closest(".fullskjerm")) z = Math.max(z, Math.min(1.8, innerHeight / 620) * (tavle ? 1.15 : 1));
    return Math.max(1, Math.min(z, b >= 900 ? b / 580 : b >= 580 ? b / 420 : b / 330));
  }
  // Punktet til en peker i lerretets koordinater (de samme som l.b og l.h)
  function punkt(el, e) {
    const r = el.getBoundingClientRect(), z = tekstskala(el);
    return [(e.clientX - r.left) / z, (e.clientY - r.top) / z];
  }

  // 3.14159 → "3,14". Bruker ekte minustegn og unngår "−0,00".
  function komma(n, d = 0) {
    if (!isFinite(n)) return "–";
    if (Math.abs(n) < 0.5 * 10 ** -d) n = 0;
    return n.toFixed(d).replace(".", ",").replace("-", "−");
  }

  const HEVET = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  // Tall med et fast antall gjeldende siffer. Veldig store og små tall får tierpotens: 1,23 · 10⁻⁶
  function tall(n, siffer = 3) {
    if (n === 0 || !isFinite(n)) return komma(n);
    let e = Math.floor(Math.log10(Math.abs(n)));
    if (e >= -2 && e <= 5) return komma(n, Math.max(0, siffer - 1 - e));
    let m = n / 10 ** e;
    if (Math.abs(Number(m.toFixed(siffer - 1))) >= 10) { m /= 10; e += 1; }
    return komma(m, siffer - 1) + " · 10" + String(e).split("").map((t) => HEVET[t]).join("");
  }

  function farger() {
    const s = getComputedStyle(document.documentElement), f = {};
    for (const n of ["blekk", "dempet", "rute", "rute-sterk", "f1", "f2", "flate", "papir", "serif"]) {
      f[n] = s.getPropertyValue("--" + n).trim();
    }
    return f;
  }

  // Leser en glidebryter, nedtrekksliste eller avkrysningsboks, og skriver verdien i <output id="…-ut">.
  function verdi(id, format) {
    const el = $(id), ut = $(id + "-ut");
    const v = el.type === "checkbox" ? el.checked : el.tagName === "SELECT" ? el.value : Number(el.value);
    if (ut && format) ut.textContent = format(v);
    return v;
  }

  // Setter opp et lerret som tegnes skarpt på alle skjermer.
  // l.tegn() kalles når lerretet endrer størrelse og når fargetemaet byttes.
  function lerret(el, tegn) {
    const ctx = el.getContext("2d");
    const l = { el, ctx, b: 0, h: 0, f: farger(), tegn };
    l.tilpass = () => {
      const r = el.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, z = tekstskala(el);
      el.width = Math.round(r.width * dpr);
      el.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr * z, 0, 0, dpr * z, 0, 0);
      l.b = r.width / z; l.h = r.height / z;
      if (l.b > 0) l.tegn();
    };
    l.tom = () => ctx.clearRect(0, 0, l.b, l.h);
    new ResizeObserver(l.tilpass).observe(el);
    const forny = () => { l.f = farger(); if (l.b > 0) l.tegn(); };
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", forny);
    window.addEventListener("temaendring", forny);
    window.addEventListener("tekstendring", l.tilpass);
    return l;
  }

  // Start/pause-knapp med animasjonsløkke. steg(dt) får tiden siden forrige bilde i sekunder
  // og returnerer false når simuleringen er ferdig. Pauser når lerretet rulles ut av skjermen.
  function avspiller({ knapp, steg, nullstill, lerret: el, tekster }) {
    let tilstand = "klar", forrige = null, id = null;
    const tekst = Object.assign({ klar: "Start", kjorer: "Pause", pause: "Fortsett", ferdig: "Kjør igjen" }, tekster);
    const sett = (t) => { tilstand = t; knapp.textContent = tekst[t]; };
    function bilde(naa) {
      id = null;
      if (tilstand !== "kjorer") return;
      const dt = forrige === null ? 0 : Math.min((naa - forrige) / 1000, 0.1);
      forrige = naa;
      if (steg(dt) === false) { sett("ferdig"); return; }
      id = requestAnimationFrame(bilde);
    }
    function start() {
      if (tilstand === "ferdig" && nullstill) nullstill();
      // Er en del av lerretet utenfor skjermen, rulles det inn, så hele simuleringen synes
      if (el && !el.closest(".fullskjerm")) {
        const r = el.getBoundingClientRect();
        if ((r.top < 0 || r.bottom > innerHeight) && r.height < innerHeight) {
          const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ behavior: rolig ? "auto" : "smooth", block: "nearest" });
        }
      }
      sett("kjorer");
      forrige = null;
      id = id || requestAnimationFrame(bilde);
    }
    function pause() { if (tilstand === "kjorer") sett("pause"); }
    function stopp() { if (id) cancelAnimationFrame(id); id = null; forrige = null; sett("klar"); }
    knapp.addEventListener("click", () => (tilstand === "kjorer" ? pause() : start()));
    if (el) new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(); }).observe(el);
    return { start, pause, stopp, get kjorer() { return tilstand === "kjorer"; }, get tilstand() { return tilstand; } };
  }

  // Skriver tekst som alltid holder seg innenfor lerretet: Den flyttes sidelengs hvis den ellers ville blitt kuttet.
  function hold(l, tekst, x, y, marg = 4) {
    const c = l.ctx, q = c.measureText(tekst), v = x - q.actualBoundingBoxLeft, h = x + q.actualBoundingBoxRight;
    c.fillText(tekst, v < marg ? x + marg - v : h > l.b - marg ? x - (h - l.b + marg) : x, y);
  }

  // Navnelapper som ikke legger seg oppå hverandre. sperr() reserverer plass (for eksempel til en stjerne), og
  // sett() skriver teksten på den første av plassene [x, y, textAlign, textBaseline] der den får plass på lerretet.
  // Gir false hvis ingen av plassene er ledige. Da skrives teksten ikke.
  function lapper(l, luft = 2) {
    const c = l.ctx, opptatt = [];
    const kolliderer = (r) => opptatt.some((o) => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1]);
    return {
      sperr: (x0, y0, x1, y1) => opptatt.push([x0, y0, x1, y1]),
      sett(tekst, plasser) {
        for (const [x, y, just = "left", linje = "middle"] of plasser) {
          c.textAlign = just; c.textBaseline = linje;
          const q = c.measureText(tekst);
          const r = [x - q.actualBoundingBoxLeft - luft, y - q.actualBoundingBoxAscent - luft, x + q.actualBoundingBoxRight + luft, y + q.actualBoundingBoxDescent + luft];
          if (r[0] < 0 || r[1] < 0 || r[2] > l.b || r[3] > l.h || kolliderer(r)) continue;
          opptatt.push(r); c.fillText(tekst, x, y);
          return true;
        }
        return false;
      },
    };
  }

  // Sprer høyder (piksler) som ligger tettere enn avst, så lite som mulig. Rekkefølgen i lista beholdes.
  function spre(ys, avst) {
    const grupper = [];
    for (const [y, i] of ys.map((y, i) => [y, i]).sort((a, b) => a[0] - b[0])) {
      grupper.push({ midt: y, medl: [i] });
      while (grupper.length > 1) {
        const b = grupper[grupper.length - 1], a = grupper[grupper.length - 2], na = a.medl.length, nb = b.medl.length;
        if (b.midt - a.midt >= (avst * (na + nb)) / 2) break;
        grupper.splice(-2, 2, { midt: (a.midt * na + b.midt * nb) / (na + nb), medl: [...a.medl, ...b.medl] });
      }
    }
    const ut = [];
    for (const g of grupper) g.medl.forEach((i, k) => (ut[i] = g.midt + (k - (g.medl.length - 1) / 2) * avst));
    return ut;
  }

  function steglengde(spenn, antall = 4) {
    const r = spenn / antall, p = 10 ** Math.floor(Math.log10(r));
    return [1, 2, 5, 10].map((k) => k * p).find((s) => s >= r * 0.999);
  }
  const desimaler = (s) => Math.max(0, -Math.floor(Math.log10(s) + 1e-9));

  // Tegner akser med rutenett og returnerer px(x) og py(y).
  // o = { x: [min, maks], y: [min, maks], xTekst, yTekst, marg, logX, xMerke(v), yMerke(v), xSteg, ySteg }
  function akser(l, o) {
    const { ctx, b, h, f } = l;
    const m = Object.assign({ v: 46, h: 14, o: 20, n: 30, topp: 0 }, o.marg || {});
    const tx = o.logX ? Math.log10 : (x) => x;
    const [x0, x1] = o.x.map(tx), [y0, y1] = o.y;
    const px = (x) => m.v + (tx(x) - x0) / (x1 - x0) * (b - m.v - m.h);
    const py = (y) => h - m.n - (y - y0) / (y1 - y0) * (h - m.n - m.o - m.topp);
    ctx.save();
    ctx.font = "11px " + MONO;
    ctx.lineWidth = 1;

    const xs = [];
    let xd = 0;
    if (o.logX) {
      for (let k = Math.ceil(x0 - 1e-9); k <= x1 + 1e-9; k++) xs.push(10 ** k);
    } else {
      const s = o.xSteg || steglengde(o.x[1] - o.x[0]);
      xd = desimaler(s);
      for (let k = Math.ceil(o.x[0] / s - 1e-9); k * s <= o.x[1] + s * 1e-6; k++) xs.push(k * s);
    }
    const sy = o.ySteg || steglengde(y1 - y0), yd = desimaler(sy), ys = [];
    for (let k = Math.ceil(y0 / sy - 1e-9); k * sy <= y1 + sy * 1e-6; k++) ys.push(k * sy);

    ctx.strokeStyle = f.rute; ctx.fillStyle = f.dempet;
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (const v of xs) {
      ctx.beginPath(); ctx.moveTo(px(v), py(y0)); ctx.lineTo(px(v), py(y1)); ctx.stroke();
      ctx.fillText(o.xMerke ? o.xMerke(v) : komma(v, xd), px(v), py(y0) + 5);
    }
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (const v of ys) {
      ctx.beginPath(); ctx.moveTo(px(o.x[0]), py(v)); ctx.lineTo(px(o.x[1]), py(v)); ctx.stroke();
      ctx.fillText(o.yMerke ? o.yMerke(v) : komma(v, yd), px(o.x[0]) - 6, py(v));
    }
    ctx.strokeStyle = f.blekk; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(px(o.x[0]), py(y1)); ctx.lineTo(px(o.x[0]), py(y0)); ctx.lineTo(px(o.x[1]), py(y0)); ctx.stroke();
    if (y0 < 0 && y1 > 0) {
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px(o.x[0]), py(0)); ctx.lineTo(px(o.x[1]), py(0)); ctx.stroke();
    }
    ctx.fillStyle = f.dempet;
    if (o.xTekst) { ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(o.xTekst, px(o.x[1]), py(y0) - 4); }
    if (o.yTekst) { ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(o.yTekst, px(o.x[0]) + 6, m.topp + 2); }
    ctx.restore();
    return { px, py };
  }

  // Lokal lagring som tåler at nettleseren blokkerer den.
  function hent(nokkel, standard) {
    try { const v = localStorage.getItem(nokkel); return v === null ? standard : JSON.parse(v); } catch { return standard; }
  }
  function lagre(nokkel, verdi) {
    try { localStorage.setItem(nokkel, JSON.stringify(verdi)); } catch { /* ikke lagret */ }
  }

  // Kopierer tekst til utklippstavla og gir beskjed på knappen.
  async function kopier(tekst, knapp) {
    const gammel = knapp.textContent;
    try { await navigator.clipboard.writeText(tekst); knapp.textContent = "Kopiert!"; }
    catch { knapp.textContent = "Kunne ikke kopiere"; }
    setTimeout(() => { knapp.textContent = gammel; }, 1600);
  }

  function lastNed(tekst, filnavn, type = "text/csv") {
    const url = URL.createObjectURL(new Blob(["﻿" + tekst], { type: type + ";charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = filnavn;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Oppsett på PC, og fullskjerm ----------
  // Hver figur med lerret (figure.sim og figuren i spillene) kan stå på tre måter:
  //   flyt         alt under hverandre, som i HTML-en (mobil og smale vinduer)
  //   spalter      lerretene til venstre, og tall og styring til høyre. Brukes på PC, så eleven ser figuren og
  //                kontrollene samtidig. Overskriften står over og hjelpeteksten under.
  //   fullskjerm   som spalter, men figuren fyller skjermen (Fullscreen API, eller hele vinduet der det mangler)
  // Bredden på lerretene regnes ut slik at de får plass i høyden, og resten av bredden går til panelet.
  // Startknappen (.fs-start) ligger fast nederst i vinduet når panelet er langt. Får ikke panelet plass, blir det tettere (.tett),
  // og ligger det fortsatt kontroller bak startknappen, kommer knappen «Flere valg» over den.
  const SPALTER_FRA = 1000;   // vindusbredden (px) der spaltene begynner
  const MIN_LERRET = 620;     // lerretene blir ikke smalere enn dette i spalter, selv om de da er høyere enn vinduet
  function oppsett() {
    const IKON = {
      inn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',
      ut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/></svg>',
    };
    const rot = document.documentElement;
    const kanAPI = !!(rot.requestFullscreen || rot.webkitRequestFullscreen);
    const iFullskjerm = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    const avsluttAPI = () => (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    const tittel = () => (document.querySelector("main h1") || {}).textContent || "";
    const div = (klasse) => { const d = document.createElement("div"); d.className = klasse; return d; };
    // Lerretene tegnes på nytt med riktig tekststørrelse når oppsettet er byttet
    const tegnPaaNytt = () => window.dispatchEvent(new Event("tekstendring"));

    // Knappen for fullskjerm, og det som er felles for alle: Esc, API-et og vindusvarianten
    function fullskjermknapp(el, { inn, ut }) {
      const knapp = document.createElement("button");
      knapp.type = "button";
      knapp.className = "knapp lys fullskjerm-knapp";
      let aktiv = false, viaAPI = false;
      const vis = () => {
        knapp.innerHTML = aktiv ? IKON.ut + "Avslutt fullskjerm" : IKON.inn + "Fullskjerm";
        knapp.setAttribute("aria-pressed", String(aktiv));
        knapp.title = aktiv ? "Avslutt fullskjerm (Esc)" : "Vis i fullskjerm, for eksempel på projektoren";
      };
      vis();
      // Linje øverst i fullskjerm med navnet på siden og en knapp for å avslutte
      const topp = div("fs-topp"), navn = document.createElement("strong"), lukk = document.createElement("button");
      navn.textContent = tittel();
      lukk.type = "button"; lukk.className = "knapp lys"; lukk.innerHTML = IKON.ut + "Avslutt"; lukk.title = "Avslutt fullskjerm (Esc)";
      topp.append(navn, lukk);
      function avslutt() {
        if (!aktiv) return;
        aktiv = false; viaAPI = false;
        topp.remove();
        el.classList.remove("fullskjerm");
        rot.classList.remove("har-fullskjerm");
        ut(); vis(); tegnPaaNytt();
        el.scrollIntoView({ block: "nearest" });
        knapp.focus({ preventScroll: true });
      }
      const lukkAlt = () => { if (iFullskjerm() === el) avsluttAPI(); else avslutt(); };
      lukk.addEventListener("click", lukkAlt);
      knapp.addEventListener("click", () => {
        if (aktiv) { lukkAlt(); return; }
        aktiv = true;
        el.classList.add("fullskjerm");
        rot.classList.add("har-fullskjerm");
        inn(topp); vis(); tegnPaaNytt();
        if (kanAPI) {
          const be = el.requestFullscreen || el.webkitRequestFullscreen;
          try { Promise.resolve(be.call(el)).catch(() => {}); } catch (e) { /* bruker vindusvarianten */ }
        }
      });
      const endret = () => { if (iFullskjerm() === el) viaAPI = true; else if (aktiv && viaAPI) avslutt(); };
      document.addEventListener("fullscreenchange", endret);
      document.addEventListener("webkitfullscreenchange", endret);
      // Esc i vindusvarianten (i ekte fullskjerm håndterer nettleseren Esc selv)
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && aktiv && !viaAPI) avslutt(); });
      return { knapp, lukkAlt, get aktiv() { return aktiv; } };
    }

    function figur(fig) {
      const spill = fig.classList.contains("treff-spill");
      let rad = [...fig.querySelectorAll(".sim-knapper")].find((r) => !r.hidden);
      if (spill) rad = fig.querySelector(".treff-topp");
      else if (!rad) { rad = div("sim-knapper"); (fig.querySelector(".sim-styring") || fig).append(rad); }
      const barn = [...fig.children];
      // Raden med startknappen flyttes ut av .sim-styring i panelet, så den kan ligge fast nederst i hele panelet
      const start = fig.querySelector(".sim-styring .sim-knapper .knapp:not(.lys)")?.closest(".sim-knapper"), startHjem = start && start.parentElement, startEtter = start && start.nextSibling;
      if (start) start.classList.add("fs-start");
      const harLerret = (b) => b.matches("canvas") || !!b.querySelector("canvas");
      // Tidslinja trenger hele bredden og står alltid i flyt utenom fullskjerm
      const kanSpalter = !fig.querySelector(".forhold-tidslinje");
      let modus = "flyt", over = null, venstre = null, hoyre = null, under = null;
      const ro = new ResizeObserver(() => fest());
      const mer = document.createElement("button");
      mer.type = "button"; mer.className = "fs-mer"; mer.textContent = "Flere valg"; mer.hidden = true;
      // Hvor mange piksler kontrollene nederst i panelet ligger bak startknappen
      function skjult() {
        if (!start || !hoyre || !hoyre.contains(start)) return 0;
        const k = [...hoyre.querySelectorAll("input, select, button")].filter((e) => !start.contains(e) && e.getClientRects().length);
        return Math.max(0, ...k.map((e) => e.getBoundingClientRect().bottom)) - start.getBoundingClientRect().top;
      }
      const visMer = () => { mer.hidden = skjult() <= 4; };
      mer.addEventListener("click", () => (modus === "fullskjerm" ? hoyre : window).scrollBy({ top: skjult() + 12, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
      window.addEventListener("scroll", visMer, { passive: true });

      function ordne(ny, topp) {
        if (ny === modus && !topp) return;
        // Tilbake til rekkefølgen i HTML-en
        if (start) startHjem.insertBefore(start, startEtter);
        for (const b of barn) fig.append(b);
        for (const d of [over, venstre, hoyre, under]) d?.remove();
        over = venstre = hoyre = under = null;
        fig.classList.remove("spalter", "tett"); mer.remove();
        for (const p of ["--fs-b", "--fs-p", "width", "margin-left"]) fig.style.removeProperty(p);
        modus = ny;
        if (modus === "flyt") return;
        venstre = div("fs-lerret"); hoyre = div("fs-panel");
        if (modus === "spalter") { fig.classList.add("spalter"); over = div("fs-over"); under = div("fs-under"); }
        if (topp) hoyre.append(topp);
        let forst = true;
        for (const b of barn) {
          if (harLerret(b)) venstre.append(b);
          else if (over && forst && b.matches("h2, .del-inngang")) { over.append(b); continue; }
          else if (under && b.matches("figcaption")) under.append(b);
          else hoyre.append(b);
          forst = false;
        }
        if (start) { barn.find((b) => b.contains(startHjem)).after(start); start.prepend(mer); }
        hoyre.addEventListener("scroll", visMer, { passive: true });
        fig.append(...[over, venstre, hoyre, under].filter((d) => d && (d.childElementCount || d === venstre || d === hoyre)));
        fordel();
        ro.disconnect(); ro.observe(hoyre);
      }

      const hoydeVenstre = () => {
        const s = [...venstre.children].filter((x) => x.getClientRects().length);
        return s.length ? s[s.length - 1].getBoundingClientRect().bottom - s[0].getBoundingClientRect().top : 0;
      };
      function fordel() {
        if (modus === "flyt" || !fig.getClientRects().length) return;
        fig.classList.remove("tett");
        const full = modus === "fullskjerm", rem = parseFloat(getComputedStyle(rot).fontSize);
        const W = full ? innerWidth : Math.min(rot.clientWidth - 3 * rem, 1600), H = innerHeight - (full ? 2 : 1.5) * rem, luft = full ? 2 * rem : 0;
        const staaende = full && innerWidth <= innerHeight;   // stående skjerm: panelet under
        fig.classList.toggle("fs-stabel", staaende);
        const maks = staaende ? W - luft : W - 19 * rem - luft, mal = staaende ? 0.58 * innerHeight : H;
        const sett = (b) => { fig.style.setProperty("--fs-b", b + "px"); fig.style.setProperty("--fs-p", Math.min(W - b - luft, 36 * rem) + "px"); return hoydeVenstre(); };
        // Tabeller som er for brede for panelet, flyttes under lerretene
        for (const t of barn.filter((b) => b.matches(".tabell-ramme"))) if (t.parentElement === venstre) hoyre.append(t);
        let b = maks;
        const finn = () => {
          b = maks;
          if (sett(maks) <= mal) return;
          let lo = full ? 200 : Math.min(maks, MIN_LERRET * (rot.classList.contains("tavlemodus") ? 1.2 : 1)), hi = maks;
          for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (sett(m) <= mal) lo = m; else hi = m; }
          b = Math.floor(lo);
          // Lerreter med fast høyde blir ikke lavere av å bli smalere. Da beholder de hele bredden.
          if (sett(b) > mal && sett(maks) < 1.1 * sett(b)) b = maks;
          sett(b);
        };
        finn();
        const brede = [...hoyre.querySelectorAll(":scope > .tabell-ramme")].filter((t) => t.scrollWidth > t.clientWidth + 1);
        if (brede.length) { venstre.append(...brede); finn(); }
        // Er panelet lengre enn vinduet, får det plass til to kolonner med kontroller, hvis lerretet fortsatt blir stort nok
        if (!staaende && W - b - luft < 30 * rem) {
          const styring = hoyre.querySelector(".sim-styring"), smal = Math.floor(W - 30 * rem - luft);
          const lang = styring && styring.getBoundingClientRect().bottom - hoyre.getBoundingClientRect().top + hoyre.scrollTop > innerHeight;
          if (lang && smal >= MIN_LERRET) { b = smal; sett(b); }
        }
        if (!full) {
          const bredde = b + Math.min(W - b, 36 * rem), plass = fig.parentElement.getBoundingClientRect(), stil = getComputedStyle(fig.parentElement);
          const pv = parseFloat(stil.paddingLeft), innhold = plass.width - pv - parseFloat(stil.paddingRight);
          fig.style.width = bredde + "px";
          fig.style.marginLeft = (innhold - bredde) / 2 + "px";
        }
        fest();
      }
      // Panelet følger med når siden rulles, hvis hele panelet får plass i vinduet
      // Panelet kan vokse etter at siden er lastet. Derfor kan det bli tettere her, men det blir bare romsligere igjen i fordel().
      function fest() {
        if (!hoyre) return;
        const full = modus === "fullskjerm", topp = full ? 0 : fig.getBoundingClientRect().top + (over ? over.offsetHeight : 0) + scrollY;
        if (!fig.classList.contains("fs-stabel") && topp + hoyre.scrollHeight > innerHeight + 2) fig.classList.add("tett");
        if (!full) hoyre.classList.toggle("fast", hoyre.scrollHeight < innerHeight);
        visMer();
      }

      const fs = fullskjermknapp(fig, { inn: (topp) => ordne("fullskjerm", topp), ut: () => { modus = "byttes"; velg(); } });
      const velg = () => { if (!fs.aktiv) ordne(kanSpalter && rot.clientWidth >= SPALTER_FRA ? "spalter" : "flyt"); };
      rad.append(fs.knapp);

      velg();
      const paaNytt = () => { velg(); if (fs.aktiv) tegnPaaNytt(); else fordel(); };   // i fullskjerm avhenger tekststørrelsen av høyden
      window.addEventListener("resize", paaNytt);
      window.addEventListener("load", fordel);
      window.addEventListener("tekstendring", fordel);
      // Figurer som var skjult (spillene), får bredden når de vises. Skjules figuren i fullskjerm, avsluttes fullskjermen.
      new MutationObserver(() => { if (fig.hidden) { if (fs.aktiv) fs.lukkAlt(); } else fordel(); }).observe(fig, { attributes: true, attributeFilter: ["hidden"] });
    }

    // Sider uten lerret (figurgeneratoren, kretstegneren, enhetsøvingen og oppdragene): hele verktøyet fyller skjermen og kan rulles
    function enkel(el) {
      const fs = fullskjermknapp(el, { inn: (topp) => el.prepend(topp), ut: () => {} });
      const rad = el.querySelector(".sim-knapper, .oppdrag-topp");
      if (rad) rad.append(fs.knapp); else { const r = div("fs-rad"); r.append(fs.knapp); el.before(r); }
      el.classList.add("fs-enkel");
      new MutationObserver(() => { if (el.hidden && fs.aktiv) fs.lukkAlt(); }).observe(el, { attributes: true, attributeFilter: ["hidden"] });
    }

    for (const fig of document.querySelectorAll(".sim-side figure.sim, .treff-spill")) {
      if (fig.querySelector("canvas")) figur(fig);
      else if (document.querySelectorAll(".sim-side figure.sim").length === 1) enkel(fig);
    }
    for (const app of document.querySelectorAll(".sim-side .fg-app, .oppdrag-spill")) enkel(app);
  }
  // Skriptet står nederst på sidene, så figurene finnes allerede. Da er oppsettet klart før siden vises.
  oppsett();

  // ---------- Innholdsliste på forsøkssidene ----------
  // <nav class="innholdsliste" hidden><p class="innholdsliste-tittel">Innhold</p><ol></ol></nav> i <aside class="forsok-info">
  // fylles med alle h2 på siden. data-tid="10 min" på en h2 vises som tidsbruk ved siden av lenken.
  // Løsningsforslaget (details.fasit) kommer sist og åpnes når man trykker på lenken.
  function innholdsliste() {
    const nav = document.querySelector(".innholdsliste");
    if (!nav) return;
    const ol = nav.querySelector("ol");
    const slug = (t) => t.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/æ/g, "ae").replace(/ø/g, "o").replace(/å/g, "a").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const brukt = new Set([...document.querySelectorAll("[id]")].map((e) => e.id));
    const unik = (t) => { let id = slug(t) || "del", n = 2; while (brukt.has(id)) id = slug(t) + "-" + n++; brukt.add(id); return id; };
    const punkter = [...document.querySelectorAll("main h2")].filter((h) => !h.closest(".forsok-info")).map((h) => {
      if (!h.id) h.id = unik(h.textContent.trim());
      return { id: h.id, tekst: h.textContent.trim(), tid: h.dataset.tid || "" };
    });
    const fasit = document.querySelector("details.fasit");
    if (fasit) {
      if (!fasit.id) fasit.id = unik("losningsforslag");
      punkter.push({ id: fasit.id, tekst: "Løsningsforslag og tips til læreren", tid: "", fasit: true });
    }
    if (!punkter.length) return;
    ol.innerHTML = punkter.map((p) => `<li><a href="#${p.id}"${p.fasit ? " data-fasit" : ""}>${p.tekst}</a>${p.tid ? `<span class="tid">${p.tid}</span>` : ""}</li>`).join("");
    ol.addEventListener("click", (e) => { if (e.target.closest("[data-fasit]")) fasit.open = true; });
    if (location.hash === "#" + fasit?.id) fasit.open = true;
    nav.hidden = false;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", innholdsliste);
  else innholdsliste();

  return { MONO, SANS, $, komma, tall, farger, verdi, lerret, avspiller, akser, steglengde, hent, lagre, kopier, lastNed, tekstskala, punkt, hold, lapper, spre };
})();
