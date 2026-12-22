// Kretsbygger: Komponentene ligger på kantene mellom punktene i et rutenett.
// Kretsen løses med nodeanalyse: Kirchhoffs strømlov i hvert punkt gir et likningssystem G·V = I.
// Ledninger og amperemetre har resistans 10⁻⁵ Ω. Et batteri er en ems ε i serie med en indre resistans r,
// regnet om til en strømkilde ε/r parallelt med r (Nortons ekvivalent). Lyspærene har fast resistans.
// I hver del av kretsen som henger sammen, settes potensialet i ett punkt til null. Punkter som ikke er koblet til noe,
// får potensial null. Da har likningssystemet alltid én løsning.
// Voltmetrene er ideelle (uendelig resistans) og påvirker ikke kretsen. Hvert voltmeter viser V(+) − V(−), der den
// røde ledningen er +. Voltmeteret tegnes midt i en rute ved siden av, så det aldri dekker komponentene.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("kb-krets");
  if (!el) return;
  const l = Sim.lerret(el, tegn);

  const KOL = 8, RAD = 5, AV = 110, MARG = 60, W = MARG * 2 + AV * (KOL - 1), H = MARG * 2 + AV * (RAD - 1);
  const RLEDNING = 1e-5, PNOM = 3.6;
  const TYPER = {
    ledning: { navn: "ledning" }, motstand: { navn: "motstand", verdi: 10, min: 1, maks: 100, enhet: "Ω" },
    lampe: { navn: "lyspære", verdi: 10, min: 2, maks: 50, enhet: "Ω" }, batteri: { navn: "batteri", verdi: 6, min: 1, maks: 12, enhet: "V", r: 0.2 },
    bryter: { navn: "bryter" }, ampere: { navn: "amperemeter" },
  };
  let K = new Map(), V = [], I = new Map(), verktoy = "ledning", valgt = null, VM = [], vmValgt = null, venter = null, fase = 0;

  const nod = (i, j) => j * KOL + i;
  const ende = (key) => { const [o, i, j] = key.split(":"); const a = [Number(i), Number(j)], b = o === "h" ? [a[0] + 1, a[1]] : [a[0], a[1] + 1]; return [a, b]; };
  const pos = ([i, j]) => [MARG + i * AV, MARG + j * AV];

  // ---------- Løsning ----------
  function los() {
    const n = KOL * RAD, G = Array.from({ length: n }, () => new Float64Array(n)), b = new Float64Array(n);
    // Punktene som henger sammen (åpne brytere teller ikke), med union–find
    const forelder = Array.from({ length: n }, (_, k) => k), rot = (k) => (forelder[k] === k ? k : (forelder[k] = rot(forelder[k])));
    for (const [key, k] of K) { if (k.type === "bryter" && !k.lukket) continue; const [pa, pb] = ende(key); forelder[rot(nod(...pa))] = rot(nod(...pb)); }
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
    // Referansepunkt: Ett punkt i hver sammenhengende del får V = 0. Likningen for det punktet byttes ut med V = 0.
    const ref = new Set();
    for (let k = 0; k < n; k++) ref.add(rot(k));
    for (const k of ref) { G[k].fill(0); G[k][k] = 1; b[k] = 0; }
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
  // Skriftstørrelsen i kretsens koordinater. På små skjermer er kretsen krympet, og teksten holdes på minst 11 px.
  const fs = (p) => Math.max(p, 11 / sk), ekstra = () => fs(13) - 13;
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
    c.font = fs(13) + "px " + Sim.MONO; c.fillStyle = f.blekk; c.textAlign = "center";
    if (k.type === "ledning") linje(0, L);
    else if (k.type === "motstand") {
      linje(0, m - 22); linje(m + 22, L);
      c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2.2; c.fillRect(m - 22, -9, 44, 18); c.strokeRect(m - 22, -9, 44, 18);
      c.save(); c.translate(m, -18); c.rotate(-Math.atan2(y1 - y0, x1 - x0)); c.fillStyle = f.blekk; c.textBaseline = "middle"; c.fillText(komma(k.verdi, 0) + " Ω", y1 !== y0 ? 26 + 1.2 * ekstra() : 0, y1 !== y0 ? 18 : -2 - ekstra() / 2); c.restore();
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
      c.fillStyle = f.f1; c.font = "700 " + fs(15) + "px " + Sim.SANS; c.textBaseline = "middle";
      const [dx, dy] = y1 !== y0 ? [0, -16 * s] : [-16 * s, 0];
      c.fillText("+", dx + (y1 !== y0 ? 20 : 0), dy + (y1 !== y0 ? 0 : -20));
      c.fillStyle = f.blekk; c.font = fs(13) + "px " + Sim.MONO; { const venstre = pa[0] > 0 || sk > 0.8;   // ved venstre kant på mobil står tallet til høyre for batteriet
        c.fillText(komma(k.verdi, 1) + " V", y1 !== y0 ? (venstre ? -38 - 1.6 * ekstra() : 50 + 1.6 * ekstra()) : 0, y1 !== y0 ? 0 : 30 + ekstra() / 2); }
      c.restore();
    } else if (k.type === "bryter") {
      linje(0, m - 20); linje(m + 20, L);
      c.fillStyle = f.blekk; c.beginPath(); c.arc(m - 20, 0, 4, 0, 2 * Math.PI); c.arc(m + 20, 0, 4, 0, 2 * Math.PI); c.fill();
      c.strokeStyle = f.blekk; c.lineWidth = 3; c.beginPath(); c.moveTo(m - 20, 0); c.lineTo(m + 18, k.lukket ? 0 : -20); c.stroke();
    } else if (k.type === "ampere") {
      linje(0, m - 16); linje(m + 16, L);
      c.fillStyle = f.flate; c.strokeStyle = f.blekk; c.lineWidth = 2.2; c.beginPath(); c.arc(m, 0, 16, 0, 2 * Math.PI); c.fill(); c.stroke();
      c.save(); c.translate(m, 0); c.rotate(-Math.atan2(y1 - y0, x1 - x0));
      c.fillStyle = f.blekk; c.font = "700 " + Math.min(22, fs(14)) + "px " + Sim.SANS; c.textBaseline = "middle"; c.fillText("A", 0, 1);
      c.fillStyle = f.f1; c.font = fs(13) + "px " + Sim.MONO; c.fillText(komma(Math.abs(I.get(key) || 0), 3) + " A", y1 !== y0 ? 52 + 2.1 * ekstra() : 0, y1 !== y0 ? 0 : 30 + ekstra() / 2);
      c.restore();
    }
    if (key === valgt) { c.strokeStyle = f.f1; c.lineWidth = 2; c.setLineDash([5, 4]); c.strokeRect(6, -26, L - 12, 52); c.setLineDash([]); }
    c.restore();
  }
  // ---------- Voltmetre ----------
  const celleSentrum = ([ci, cj]) => [MARG + (ci + 0.5) * AV, MARG + (cj + 0.5) * AV];
  const lesVm = (m) => V[nod(...m.a)] - V[nod(...m.b)];
  function vmBoks(m) {
    const [x, y] = celleSentrum(m.celle), VB = Math.min(104, 78 + 2.5 * ekstra()), VH = 30 + ekstra() / 2;
    return { x: x - VB / 2, y: y - VH / 2, w: VB, h: VH, cx: x, cy: y }; }
  function tegnVoltmetre(c, f) {
    VM.forEach((m, k) => {
      const bx = vmBoks(m);
      for (const [p, farge] of [[m.a, "#d2452b"], [m.b, f.blekk]]) {
        const [x, y] = pos(p);
        c.strokeStyle = farge; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y); c.lineTo(bx.cx + (p === m.a ? -14 : 14), bx.cy); c.stroke();
        c.fillStyle = farge; c.beginPath(); c.arc(x, y, 4.5, 0, 2 * Math.PI); c.fill();
      }
      c.fillStyle = f.flate; c.strokeStyle = k === vmValgt ? f.f1 : f.f2; c.lineWidth = k === vmValgt ? 3 : 2;
      c.beginPath(); c.roundRect ? c.roundRect(bx.x, bx.y, bx.w, bx.h, 6) : c.rect(bx.x, bx.y, bx.w, bx.h); c.fill(); c.stroke();
      c.fillStyle = f.f2; c.font = "700 " + Math.min(22, fs(12)) + "px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText("V", bx.x + 6, bx.cy + 1);
      c.fillStyle = f.blekk; c.font = fs(13) + "px " + Sim.MONO; c.textAlign = "right"; c.fillText(komma(lesVm(m), 2), bx.x + bx.w - 6, bx.cy + 1);
    });
  }
  // Velg ruta voltmeteret skal stå i: en ledig rute ved siden av målepunktene, helst på utsiden av kretsen
  function velgCelle(kandidater) {
    const opptatt = new Set(VM.map((m) => m.celle.join(","))), gyldig = ([ci, cj]) => ci >= 0 && cj >= 0 && ci < KOL - 1 && cj < RAD - 1 && !opptatt.has(ci + "," + cj);
    let sx = 0, sy = 0, n = 0; for (const key of K.keys()) { const [pa, pb] = ende(key).map(pos); sx += pa[0] + pb[0]; sy += pa[1] + pb[1]; n += 2; }
    const midt = n ? [sx / n, sy / n] : [W / 2, H / 2];
    const ok = kandidater.filter(gyldig);
    if (!ok.length) return null;
    ok.sort((p, q) => { const a = celleSentrum(p), b = celleSentrum(q); return Math.hypot(b[0] - midt[0], b[1] - midt[1]) - Math.hypot(a[0] - midt[0], a[1] - midt[1]); });
    return ok[0];
  }
  function leggTilVm(a, b, kandidater) {
    const celle = velgCelle(kandidater);
    if (!celle) return false;
    // Den røde ledningen (+) kobles til punktet med høyest potensial, så voltmeteret viser en positiv spenning
    if (V[nod(...a)] < V[nod(...b)]) [a, b] = [b, a];
    VM.push({ a, b, celle }); vmValgt = VM.length - 1;
    return true;
  }
  function vmVed(x, y) { return VM.findIndex((m) => { const b = vmBoks(m); return x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 4 && y <= b.y + b.h + 4; }); }

  function tegn() {
    if (!l.b) return;
    const c = l.ctx, f = l.f;
    l.tom();
    // På små skjermer kuttes noe av den tomme margen rundt rutenettet
    const kutt = l.b < 560 ? 70 : 0;
    sk = Math.min(l.b / (W - kutt), l.h / (H - kutt)); ox = (l.b - W * sk) / 2; oy = (l.h - H * sk) / 2;
    c.save(); c.translate(ox, oy); c.scale(sk, sk);
    // Punktene
    c.fillStyle = f["rute-sterk"];
    for (let j = 0; j < RAD; j++) for (let i = 0; i < KOL; i++) { const [x, y] = pos([i, j]); c.beginPath(); c.arc(x, y, 3.5, 0, 2 * Math.PI); c.fill(); }
    const brukte = [...new Set([...K.keys()].flatMap((k) => ende(k).map((p) => nod(...p))))];
    const vs = brukte.map((k) => V[k]), vmin = Math.min(...vs), vmaks = Math.max(...vs), pot = $("kb-pot").checked;
    tegnVoltmetre(c, f);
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
    // Punktet som venter på å bli koblet til et voltmeter
    if (venter) { const [x, y] = pos(venter); c.strokeStyle = f.f2; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 10, 0, 2 * Math.PI); c.stroke(); }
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
    } else if (vmValgt !== null && VM[vmValgt]) {
      $("kb-valgt").textContent = "voltmeter";
      $("kb-u").textContent = komma(lesVm(VM[vmValgt]), 2) + " V";
      $("kb-i").textContent = "0 A (ideelt voltmeter)";
      $("kb-p").textContent = "–";
    } else for (const id of ["kb-u", "kb-i", "kb-p"]) $(id).textContent = "–";
    const mv = vmValgt !== null && VM[vmValgt] ? VM[vmValgt] : VM[VM.length - 1];
    $("kb-vm").textContent = venter ? "trykk på punktet den svarte ledningen skal kobles til" : mv ? komma(lesVm(mv), 2) + " V" : "velg Voltmeter og trykk på en komponent";
    // Endre verdien til valgt komponent
    const harVerdi = k && TYPER[k.type].verdi !== undefined;
    $("kb-endre").hidden = !harVerdi;
    $("kb-snu").hidden = !(k && k.type === "batteri");
    $("kb-slett").hidden = !k && vmValgt === null;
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
    const [x, y] = iVerden(e), vi = vmVed(x, y);
    // Trykk på et voltmeter: velg det (eller fjern det med viskelæret)
    if (vi >= 0 && verktoy !== "voltmeter") {
      if (verktoy === "viske") { VM.splice(vi, 1); vmValgt = null; } else { vmValgt = vi; valgt = null; }
      oppdater(); return;
    }
    if (verktoy === "voltmeter") {
      if (vi >= 0) { vmValgt = vi; oppdater(); return; }
      const p = punktVed(x, y);
      if (p) {
        // To punkter: rød ledning til det første, svart til det andre
        if (!venter) { venter = p; oppdater(); return; }
        if (p[0] !== venter[0] || p[1] !== venter[1]) {
          const mx = (venter[0] + p[0]) / 2, my = (venter[1] + p[1]) / 2, kand = [];
          for (let cj = 0; cj < RAD - 1; cj++) for (let ci = 0; ci < KOL - 1; ci++) kand.push([ci, cj]);
          kand.sort((u, v) => Math.hypot(u[0] + 0.5 - mx, u[1] + 0.5 - my) - Math.hypot(v[0] + 0.5 - mx, v[1] + 0.5 - my));
          const a = venter;
          venter = null;
          if (!leggTilVm(a, p, kand.slice(0, 4))) $("kb-vm").textContent = "ingen ledig plass til voltmeteret der";
          // leggTilVm snur ledningene etter potensialet, men her bestemmer eleven selv hvor den røde ledningen er
          else { const m = VM[VM.length - 1]; m.a = a; m.b = p; }
        } else venter = null;
        oppdater(); return;
      }
      // Trykk på en komponent: voltmeteret kobles over den
      const key = kantVed(x, y);
      venter = null;
      if (key && K.has(key)) {
        const [pa, pb] = ende(key), [o, i, j] = key.split(":").map((v, k) => (k ? Number(v) : v));
        const kand = o === "h" ? [[i, j - 1], [i, j]] : [[i - 1, j], [i, j]];
        if (!leggTilVm(pa, pb, kand)) $("kb-vm").textContent = "ingen ledig plass til voltmeteret ved siden av komponenten";
      }
      oppdater(); return;
    }
    const key = kantVed(x, y); if (!key) return;
    const k = K.get(key);
    vmValgt = null;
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
    K = new Map(); valgt = null; VM = []; vmValgt = null; venter = null;
    for (const [key, type, verdi] of FERDIG[navn]) K.set(key, { type, verdi: verdi ?? TYPER[type].verdi, lukket: true, snudd: false });
    los();
    // Seriekoblingen starter med et voltmeter over den første lyspæra
    if (navn === "serie") leggTilVm([2, 1], [3, 1], [[2, 0], [2, 1]]);
    vmValgt = null;
    oppdater();
  }

  for (const b of document.querySelectorAll("#kb-verktoy [data-v]")) b.addEventListener("click", () => {
    verktoy = b.dataset.v;
    for (const x of document.querySelectorAll("#kb-verktoy [data-v]")) x.setAttribute("aria-pressed", String(x === b));
    if (verktoy !== "voltmeter") venter = null;
    oppdater();
  });
  $("kb-verdi").addEventListener("input", () => { const k = valgt && K.get(valgt); if (k) { k.verdi = Number($("kb-verdi").value); oppdater(); } });
  $("kb-snu").addEventListener("click", () => { const k = K.get(valgt); if (k) { k.snudd = !k.snudd; oppdater(); } });
  $("kb-slett").addEventListener("click", () => {
    if (vmValgt !== null) { VM.splice(vmValgt, 1); vmValgt = null; } else { K.delete(valgt); valgt = null; }
    oppdater();
  });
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
