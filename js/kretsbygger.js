// Kretsbygger: Komponentene ligger på kantene mellom punktene i et rutenett.
// Kretsen løses med nodeanalyse: Kirchhoffs strømlov i hvert punkt gir et likningssystem G·V = I.
// Ledninger og amperemetre har resistans 0,001 Ω. Et batteri er en ems ε i serie med en indre resistans r,
// regnet om til en strømkilde ε/r parallelt med r (Nortons ekvivalent). Lyspærene har fast resistans.
// Hvert punkt har en svært liten lekkasje (10⁻⁹ S) til jord, så punkter som ikke er koblet til noe, ikke gir
// et singulært likningssystem. Voltmeteret er ideelt og måler potensialforskjellen mellom to punkter.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("kb-krets");
  if (!el) return;
  const l = Sim.lerret(el, tegn);

  const KOL = 8, RAD = 5, AV = 110, MARG = 60, W = MARG * 2 + AV * (KOL - 1), H = MARG * 2 + AV * (RAD - 1);
  const RLEDNING = 0.001, LEKK = 1e-9, PNOM = 3.6;
  const TYPER = {
    ledning: { navn: "ledning" }, motstand: { navn: "motstand", verdi: 10, min: 1, maks: 100, enhet: "Ω" },
    lampe: { navn: "lyspære", verdi: 10, min: 2, maks: 50, enhet: "Ω" }, batteri: { navn: "batteri", verdi: 6, min: 1, maks: 12, enhet: "V", r: 0.2 },
    bryter: { navn: "bryter" }, ampere: { navn: "amperemeter" },
  };
  let K = new Map(), V = [], I = new Map(), verktoy = "ledning", valgt = null, vm = { a: null, b: null, venter: null }, fase = 0;

  const nod = (i, j) => j * KOL + i;
  const ende = (key) => { const [o, i, j] = key.split(":"); const a = [Number(i), Number(j)], b = o === "h" ? [a[0] + 1, a[1]] : [a[0], a[1] + 1]; return [a, b]; };
  const pos = ([i, j]) => [MARG + i * AV, MARG + j * AV];

  // ---------- Løsning ----------
  function los() {
    const n = KOL * RAD, G = Array.from({ length: n }, () => new Float64Array(n)), b = new Float64Array(n);
    for (let k = 0; k < n; k++) G[k][k] += LEKK;
    const leggTil = (a, c, g) => { G[a][a] += g; G[c][c] += g; G[a][c] -= g; G[c][a] -= g; };
    for (const [key, k] of K) {
      const [pa, pb] = ende(key), a = nod(...pa), c = nod(...pb);
      if (k.type === "bryter" && !k.lukket) continue;
      if (k.type === "batteri") {
        // Plusspolen er i a, eller i c hvis batteriet er snudd
        const pl = k.snudd ? c : a, mi = k.snudd ? a : c, r = TYPER.batteri.r;
        leggTil(pl, mi, 1 / r); b[pl] += k.verdi / r; b[mi] -= k.verdi / r;
      } else leggTil(a, c, 1 / (k.type === "motstand" || k.type === "lampe" ? k.verdi : RLEDNING));
    }
    // Gauss-eliminasjon med delvis pivotering
    for (let col = 0; col < n; col++) {
      let p = col; for (let r = col + 1; r < n; r++) if (Math.abs(G[r][col]) > Math.abs(G[p][col])) p = r;
      [G[col], G[p]] = [G[p], G[col]]; [b[col], b[p]] = [b[p], b[col]];
      for (let r = col + 1; r < n; r++) { const f = G[r][col] / G[col][col]; if (!f) continue; for (let c = col; c < n; c++) G[r][c] -= f * G[col][c]; b[r] -= f * b[col]; }
    }
    V = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let c = r + 1; c < n; c++) s -= G[r][c] * V[c]; V[r] = s / G[r][r]; }
    // Strøm fra a til b gjennom hver komponent
    I = new Map();
    for (const [key, k] of K) {
      const [pa, pb] = ende(key), a = nod(...pa), c = nod(...pb);
      if (k.type === "bryter" && !k.lukket) { I.set(key, 0); continue; }
      if (k.type === "batteri") {
        const pl = k.snudd ? c : a, mi = k.snudd ? a : c, ut = (k.verdi - (V[pl] - V[mi])) / TYPER.batteri.r;   // strøm ut av plusspolen
        // I er strømmen fra a til b gjennom komponenten. Strøm ut av plusspolen i a betyr strøm fra b til a inne i batteriet.
        I.set(key, k.snudd ? ut : -ut);
      } else I.set(key, (V[a] - V[c]) / (k.type === "motstand" || k.type === "lampe" ? k.verdi : RLEDNING));
    }
  }
  // Spenning over komponenten (a minus b) og effekt
  function maal(key) {
    const k = K.get(key), [pa, pb] = ende(key), U = V[nod(...pa)] - V[nod(...pb)], i = I.get(key) || 0;
    return { U, i, P: k.type === "batteri" ? Math.abs(i) * k.verdi : U * i };
  }

  // ---------- Tegning ----------
  let sk = 1, ox = 0, oy = 0;
  function potFarge(v, vmin, vmaks) {
    const u = vmaks - vmin < 1e-6 ? 0.5 : (v - vmin) / (vmaks - vmin);
    return `rgb(${Math.round(40 + 200 * u)},${Math.round(90 + 40 * Math.sin(Math.PI * u))},${Math.round(220 - 190 * u)})`;
  }
  function tegnKomp(c, f, key, k, farge) {
    const [pa, pb] = ende(key), [x0, y0] = pos(pa), [x1, y1] = pos(pb), L = Math.hypot(x1 - x0, y1 - y0);
    c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
    const m = L / 2;
    c.strokeStyle = farge; c.lineWidth = 3; c.lineCap = "round";
    const linje = (a, b) => { c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 0); c.stroke(); };
    c.font = "13px " + Sim.MONO; c.fillStyle = f.blekk; c.textAlign = "center";
    if (k.type === "ledning") linje(0, L);
    else if (k.type === "motstand") {
      linje(0, m - 22); linje(m + 22, L);
      c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2.2; c.fillRect(m - 22, -9, 44, 18); c.strokeRect(m - 22, -9, 44, 18);
      c.save(); c.translate(m, -18); c.rotate(-Math.atan2(y1 - y0, x1 - x0)); c.fillStyle = f.blekk; c.textBaseline = "middle"; c.fillText(komma(k.verdi, 0) + " Ω", y1 !== y0 ? 26 : 0, y1 !== y0 ? 18 : -2); c.restore();
    } else if (k.type === "lampe") {
      linje(0, m - 15); linje(m + 15, L);
      const { P } = maal(key), lys = Math.max(0, Math.min(1, P / PNOM));
      if (lys > 0.01) { const g = c.createRadialGradient(m, 0, 2, m, 0, 40); g.addColorStop(0, `rgba(255,220,90,${0.9 * lys})`); g.addColorStop(1, "rgba(255,220,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(m, 0, 40, 0, 2 * Math.PI); c.fill(); }
      c.fillStyle = lys > 0.01 ? `rgba(255,230,120,${0.3 + 0.7 * lys})` : f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2.2;
      c.beginPath(); c.arc(m, 0, 15, 0, 2 * Math.PI); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(m - 10, -10); c.lineTo(m + 10, 10); c.moveTo(m + 10, -10); c.lineTo(m - 10, 10); c.stroke();
    } else if (k.type === "batteri") {
      // Lang plate er plusspolen. Plusspolen ligger mot a, eller mot b hvis batteriet er snudd.
      linje(0, m - 6); linje(m + 6, L);
      const s = k.snudd ? -1 : 1;
      c.strokeStyle = f.blekk; c.lineWidth = 3; c.beginPath(); c.moveTo(m - 6 * s, -20); c.lineTo(m - 6 * s, 20); c.stroke();
      c.lineWidth = 6; c.beginPath(); c.moveTo(m + 6 * s, -10); c.lineTo(m + 6 * s, 10); c.stroke();
      c.save(); c.translate(m, 0); c.rotate(-Math.atan2(y1 - y0, x1 - x0));
      c.fillStyle = f.f1; c.font = "700 15px " + Sim.SANS; c.textBaseline = "middle";
      const [dx, dy] = y1 !== y0 ? [0, -16 * s] : [-16 * s, 0];
      c.fillText("+", dx + (y1 !== y0 ? 20 : 0), dy + (y1 !== y0 ? 0 : -20));
      c.fillStyle = f.blekk; c.font = "13px " + Sim.MONO; c.fillText(komma(k.verdi, 1) + " V", y1 !== y0 ? -38 : 0, y1 !== y0 ? 0 : 30);
      c.restore();
    } else if (k.type === "bryter") {
      linje(0, m - 20); linje(m + 20, L);
      c.fillStyle = f.blekk; c.beginPath(); c.arc(m - 20, 0, 4, 0, 2 * Math.PI); c.arc(m + 20, 0, 4, 0, 2 * Math.PI); c.fill();
      c.strokeStyle = f.blekk; c.lineWidth = 3; c.beginPath(); c.moveTo(m - 20, 0); c.lineTo(m + 18, k.lukket ? 0 : -20); c.stroke();
    } else if (k.type === "ampere") {
      linje(0, m - 16); linje(m + 16, L);
      c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2.2; c.beginPath(); c.arc(m, 0, 16, 0, 2 * Math.PI); c.fill(); c.stroke();
      c.save(); c.translate(m, 0); c.rotate(-Math.atan2(y1 - y0, x1 - x0));
      c.fillStyle = f.blekk; c.font = "700 14px " + Sim.SANS; c.textBaseline = "middle"; c.fillText("A", 0, 1);
      c.fillStyle = f.f1; c.font = "13px " + Sim.MONO; c.fillText(komma(Math.abs(I.get(key) || 0), 3) + " A", y1 !== y0 ? 52 : 0, y1 !== y0 ? 0 : 30);
      c.restore();
    }
    if (key === valgt) { c.strokeStyle = f.f1; c.lineWidth = 2; c.setLineDash([5, 4]); c.strokeRect(6, -26, L - 12, 52); c.setLineDash([]); }
    c.restore();
  }
  function tegn() {
    if (!l.b) return;
    const c = l.ctx, f = l.f;
    l.tom();
    sk = Math.min(l.b / W, l.h / H); ox = (l.b - W * sk) / 2; oy = (l.h - H * sk) / 2;
    c.save(); c.translate(ox, oy); c.scale(sk, sk);
    // Punktene
    c.fillStyle = f["rute-sterk"];
    for (let j = 0; j < RAD; j++) for (let i = 0; i < KOL; i++) { const [x, y] = pos([i, j]); c.beginPath(); c.arc(x, y, 3.5, 0, 2 * Math.PI); c.fill(); }
    const brukte = [...new Set([...K.keys()].flatMap((k) => ende(k).map((p) => nod(...p))))];
    const vs = brukte.map((k) => V[k]), vmin = Math.min(...vs), vmaks = Math.max(...vs), pot = $("kb-pot").checked;
    for (const [key, k] of K) {
      const [pa, pb] = ende(key), vm2 = (V[nod(...pa)] + V[nod(...pb)]) / 2;
      tegnKomp(c, f, key, k, pot && k.type === "ledning" ? potFarge(vm2, vmin, vmaks) : f.blekk);
    }
    // Strømmen som prikker (positiv strømretning, eller elektroner motsatt vei)
    const el2 = $("kb-elektron").checked;
    c.fillStyle = el2 ? f.f2 : f.f1;
    for (const [key] of K) {
      const i = I.get(key) || 0; if (Math.abs(i) < 1e-3) continue;
      const [pa, pb] = ende(key), [x0, y0] = pos(pa), [x1, y1] = pos(pb);
      const retning = (i > 0 ? 1 : -1) * (el2 ? -1 : 1), s = ((fase * Math.min(5, Math.abs(i)) * 40) % 22 + 22) % 22;
      for (let d = s; d < AV; d += 22) { const u = retning > 0 ? d / AV : 1 - d / AV; c.beginPath(); c.arc(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 3, 0, 2 * Math.PI); c.fill(); }
    }
    // Voltmeteret
    for (const p of [vm.a, vm.b, vm.venter]) if (p) { const [x, y] = pos(p); c.strokeStyle = f.f2; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 9, 0, 2 * Math.PI); c.stroke(); }
    if (vm.a && vm.b) {
      const [x0, y0] = pos(vm.a), [x1, y1] = pos(vm.b), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      c.strokeStyle = f.f2; c.setLineDash([6, 5]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]);
      c.fillStyle = f.flate; c.strokeStyle = f.f2; c.lineWidth = 2; c.beginPath(); c.arc(mx, my, 16, 0, 2 * Math.PI); c.fill(); c.stroke();
      c.fillStyle = f.f2; c.font = "700 14px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("V", mx, my + 1);
    }
    c.restore();
  }

  // ---------- Tall og panel ----------
  function oppdater() {
    los();
    const k = valgt && K.get(valgt);
    $("kb-valgt").textContent = k ? TYPER[k.type].navn : "ingen (velg «Velg og endre» og trykk på en komponent)";
    if (k) {
      const m = maal(valgt);
      $("kb-u").textContent = komma(Math.abs(m.U), 2) + " V";
      $("kb-i").textContent = komma(Math.abs(m.i), 3) + " A";
      $("kb-p").textContent = k.type === "ledning" || k.type === "ampere" || k.type === "bryter" ? "–" : komma(Math.abs(m.P), 2) + " W";
    } else for (const id of ["kb-u", "kb-i", "kb-p"]) $(id).textContent = "–";
    $("kb-vm").textContent = vm.a && vm.b ? komma(V[nod(...vm.a)] - V[nod(...vm.b)], 2) + " V" : "trykk på to punkter";
    // Endre verdien til valgt komponent
    const harVerdi = k && TYPER[k.type].verdi !== undefined;
    $("kb-endre").hidden = !harVerdi;
    $("kb-snu").hidden = !(k && k.type === "batteri");
    $("kb-slett").hidden = !k;
    if (harVerdi) {
      const t = TYPER[k.type], s = $("kb-verdi");
      s.min = t.min; s.max = t.maks; s.step = k.type === "batteri" ? 0.5 : 1; s.value = k.verdi;
      $("kb-verdi-ut").textContent = komma(k.verdi, k.type === "batteri" ? 1 : 0) + " " + t.enhet;
      $("kb-verdi-navn").textContent = k.type === "batteri" ? "Ems ε" : "Resistans R";
    }
    // Kortslutning
    let maks = 0; for (const [key, kk] of K) if (kk.type === "batteri") maks = Math.max(maks, Math.abs(I.get(key) || 0));
    $("kb-varsel").hidden = maks < 8;
    tegn();
  }

  // ---------- Peker ----------
  function iVerden(e) { const [X, Y] = Sim.punkt(el, e); return [(X - ox) / sk, (Y - oy) / sk]; }
  function kantVed(x, y) {
    let best = null, d = 26;
    for (let j = 0; j < RAD; j++) for (let i = 0; i < KOL; i++) {
      for (const o of ["h", "v"]) {
        if ((o === "h" && i === KOL - 1) || (o === "v" && j === RAD - 1)) continue;
        const key = `${o}:${i}:${j}`, [pa, pb] = ende(key), [x0, y0] = pos(pa), [x1, y1] = pos(pb);
        const u = Math.max(0.15, Math.min(0.85, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / (AV * AV)));
        const a = Math.hypot(x - (x0 + (x1 - x0) * u), y - (y0 + (y1 - y0) * u));
        if (a < d) { d = a; best = key; }
      }
    }
    return best;
  }
  function punktVed(x, y) {
    let best = null, d = 30;
    for (let j = 0; j < RAD; j++) for (let i = 0; i < KOL; i++) { const [px, py] = pos([i, j]), a = Math.hypot(px - x, py - y); if (a < d) { d = a; best = [i, j]; } }
    return best;
  }
  el.addEventListener("click", (e) => {
    const [x, y] = iVerden(e);
    if (verktoy === "voltmeter") {
      const p = punktVed(x, y); if (!p) return;
      if (!vm.venter) { vm.venter = p; vm.a = vm.b = null; } else { vm.a = vm.venter; vm.b = p; vm.venter = null; }
      oppdater(); return;
    }
    const key = kantVed(x, y); if (!key) return;
    const k = K.get(key);
    if (verktoy === "velg") { valgt = k ? key : null; if (k && k.type === "bryter") k.lukket = !k.lukket; }
    else if (verktoy === "viske") { K.delete(key); if (valgt === key) valgt = null; }
    else if (k && k.type === verktoy && verktoy === "bryter") k.lukket = !k.lukket;
    else { K.set(key, { type: verktoy, verdi: TYPER[verktoy].verdi, lukket: true, snudd: false }); valgt = key; }
    oppdater();
  });

  // ---------- Ferdige kretser ----------
  const FERDIG = {
    serie: [["v:1:1", "batteri", 6], ["h:1:1", "ledning"], ["h:2:1", "lampe", 10], ["h:3:1", "ledning"], ["h:4:1", "lampe", 10], ["h:5:1", "ledning"], ["v:6:1", "ledning"], ["h:5:2", "ledning"], ["h:4:2", "ledning"], ["h:3:2", "ampere"], ["h:2:2", "ledning"], ["h:1:2", "ledning"]],
    parallell: [["v:1:1", "batteri", 6], ["h:1:1", "ampere"], ["h:2:1", "ledning"], ["h:3:1", "ledning"], ["h:4:1", "ledning"], ["v:3:1", "lampe", 10], ["v:5:1", "lampe", 10], ["h:1:2", "ledning"], ["h:2:2", "ledning"], ["h:3:2", "ledning"], ["h:4:2", "ledning"]],
    blandet: [["v:1:1", "batteri", 9], ["h:1:1", "ledning"], ["h:2:1", "motstand", 20], ["h:3:1", "ledning"], ["v:4:1", "lampe", 10], ["h:4:1", "ledning"], ["h:5:1", "bryter"], ["v:6:1", "lampe", 10], ["h:1:2", "ledning"], ["h:2:2", "ampere"], ["h:3:2", "ledning"], ["h:4:2", "ledning"], ["h:5:2", "ledning"]],
    tom: [],
  };
  function lastInn(navn) {
    K = new Map(); valgt = null; vm = { a: null, b: null, venter: null };
    for (const [key, type, verdi] of FERDIG[navn]) K.set(key, { type, verdi: verdi ?? TYPER[type].verdi, lukket: true, snudd: false });
    oppdater();
  }

  for (const b of document.querySelectorAll("#kb-verktoy [data-v]")) b.addEventListener("click", () => {
    verktoy = b.dataset.v;
    for (const x of document.querySelectorAll("#kb-verktoy [data-v]")) x.setAttribute("aria-pressed", String(x === b));
    if (verktoy !== "voltmeter") vm.venter = null;
    oppdater();
  });
  $("kb-verdi").addEventListener("input", () => { const k = valgt && K.get(valgt); if (k) { k.verdi = Number($("kb-verdi").value); oppdater(); } });
  $("kb-snu").addEventListener("click", () => { const k = K.get(valgt); if (k) { k.snudd = !k.snudd; oppdater(); } });
  $("kb-slett").addEventListener("click", () => { K.delete(valgt); valgt = null; oppdater(); });
  $("kb-ferdig").addEventListener("input", () => lastInn($("kb-ferdig").value));
  $("kb-pot").addEventListener("input", tegn);
  $("kb-elektron").addEventListener("input", tegn);

  let forrige = null, synlig = true, kjorer = false;
  new IntersectionObserver(([x]) => { synlig = x.isIntersecting; if (synlig && !kjorer) { kjorer = true; forrige = null; requestAnimationFrame(loop); } }).observe(el);
  function loop(t) {
    if (!synlig) { kjorer = false; return; }
    if (forrige !== null) fase += Math.min(0.05, (t - forrige) / 1000);
    forrige = t; tegn(); requestAnimationFrame(loop);
  }
  lastInn("serie");
})();
