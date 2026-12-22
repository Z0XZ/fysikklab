// HR-diagrammet: lysstyrke L (i solens lysstyrker) mot overflatetemperatur T (synkende mot høyre), begge logaritmisk.
// Radius fra Stefan–Boltzmanns lov: L = 4πR²σT⁴, så R/R☉ = √(L/L☉) · (T☉/T)².
// Stjernene har omtrentlige verdier fra oppslagsverk. Utviklingsveiene er skjematiske og viser bare hovedtrekkene.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("hr-graf");
  if (!el) return;
  const l = Sim.lerret(el, tegn);

  const TSOL = 5772, WIEN = 2.898e-3;
  const STJERNER = [
    { navn: "Sola", T: 5772, L: 1 }, { navn: "Sirius A", T: 9940, L: 25 }, { navn: "Sirius B (hvit dverg)", T: 25000, L: 0.056 },
    { navn: "Vega", T: 9600, L: 40 }, { navn: "Proxima Centauri", T: 3040, L: 0.0016 }, { navn: "Barnards stjerne", T: 3200, L: 0.0035 },
    { navn: "Arcturus", T: 4290, L: 170 }, { navn: "Aldebaran", T: 3900, L: 440 }, { navn: "Betelgeuse", T: 3600, L: 1e5 },
    { navn: "Rigel", T: 12100, L: 1.2e5 },
  ];
  // Skjematiske utviklingsveier: [T, L, tekst om hva som skjer]
  const VEIER = {
    1: { navn: "1 solmasse (som sola)", tid: "omtrent 10 milliarder år", pkt: [
      [5600, 0.7, "Hovedserien: hydrogen fusjonerer til helium i kjernen."], [5772, 1, "Sola i dag, etter 4,6 milliarder år."],
      [5000, 2.5, "Hydrogenet i kjernen er brukt opp. Fusjonen fortsetter i et skall rundt kjernen."], [4500, 30, "Stjernen sveller opp og blir en rød kjempe."],
      [3300, 2500, "Rød kjempe: radius over 100 ganger sola i dag."], [4800, 50, "Helium fusjonerer til karbon og oksygen i kjernen."],
      [3200, 5000, "Ytre lag blåses av og danner en planetarisk tåke."], [100000, 3000, "Kjernen blir synlig: en svært varm hvit dverg av karbon og oksygen."],
      [30000, 0.1, "Den hvite dvergen kjøles ned. Ingen fusjon lenger."], [8000, 0.0005, "Den hvite dvergen blir kaldere og svakere i milliarder av år."]] },
    5: { navn: "5 solmasser", tid: "omtrent 100 millioner år", pkt: [
      [17000, 500, "Hovedserien: hydrogen fusjonerer til helium, mye raskere enn i sola."], [14000, 900, "Slutten av hovedserien."],
      [4500, 1500, "Rød kjempe med fusjon i et skall rundt kjernen."], [7000, 1600, "Helium fusjonerer til karbon og oksygen i kjernen."],
      [3500, 8000, "Ytre lag blåses av."], [120000, 5000, "Kjernen blir en hvit dverg."], [10000, 0.001, "Den hvite dvergen kjøles ned."]] },
    20: { navn: "20 solmasser", tid: "omtrent 10 millioner år", pkt: [
      [35000, 4e4, "Hovedserien: hydrogen fusjonerer til helium i kjernen."], [28000, 7e4, "Slutten av hovedserien."],
      [12000, 1.1e5, "Helium fusjonerer til karbon og oksygen."], [3600, 1.5e5, "Rød superkjempe. Lag på lag fusjonerer karbon, neon, oksygen og silisium, helt til kjernen er jern."],
      [3600, 1.6e5, "Jernkjernen kan ikke gi energi ved fusjon. Den kollapser, og stjernen eksploderer som supernova. Det blir igjen en nøytronstjerne eller et svart hull."]] },
  };
  let valgt = STJERNER[0], vei = null, veiT = 0;

  const RAD = (T, L) => Math.sqrt(L) * (TSOL / T) ** 2;
  const lamTekst = (T) => komma(WIEN / T * 1e9, 0) + " nm";
  function farge(T) {
    // Grov fargeskala for stjerner etter temperatur
    const s = [[2500, [255, 120, 60]], [3500, [255, 170, 100]], [5000, [255, 220, 170]], [6000, [255, 245, 230]], [8000, [230, 235, 255]], [15000, [180, 200, 255]], [40000, [150, 175, 255]]];
    for (let i = 1; i < s.length; i++) if (T <= s[i][0]) { const u = (T - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return `rgb(${s[i - 1][1].map((v, k) => Math.round(v + (s[i][1][k] - v) * u)).join(",")})`; }
    return "rgb(150,175,255)";
  }

  let X, Y;
  function akser(c, f) {
    const m = { v: l.b < 560 ? 40 : 56, h: 16, o: 18, n: l.b < 560 ? 40 : 34 };
    const lt0 = Math.log10(150000), lt1 = Math.log10(2300), ll0 = -4.5, ll1 = 6.3;
    X = (T) => m.v + (Math.log10(T) - lt0) / (lt1 - lt0) * (l.b - m.v - m.h);
    Y = (L) => l.h - m.n - (Math.log10(L) - ll0) / (ll1 - ll0) * (l.h - m.n - m.o);
    c.strokeStyle = f.rute; c.lineWidth = 1; c.fillStyle = f.dempet; c.font = "11px " + Sim.MONO;
    c.textAlign = "center"; c.textBaseline = "top";
    for (const T of [100000, 40000, 20000, 10000, 6000, 4000, 3000]) { c.beginPath(); c.moveTo(X(T), Y(10 ** ll0)); c.lineTo(X(T), Y(10 ** ll1)); c.stroke(); }
    // Tallene som ikke får plass, hoppes over. Endene og 10 000 K settes først.
    const tall = Sim.lapper(l, 3);
    for (const T of [100000, 3000, 10000, 40000, 20000, 6000, 4000]) tall.sett(T.toLocaleString("nb-NO"), [[X(T), l.h - m.n + 5, "center", "top"]]);
    c.textAlign = "right"; c.textBaseline = "middle";
    for (let e = -4; e <= 6; e++) { c.beginPath(); c.moveTo(X(150000), Y(10 ** e)); c.lineTo(X(2300), Y(10 ** e)); c.stroke(); c.fillText("10" + String(e).replace("-", "⁻").split("").map((t) => ({ 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶" }[t] || t)).join(""), m.v - 6, Y(10 ** e)); }
    c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(150000), Y(10 ** ll1)); c.lineTo(X(150000), Y(10 ** ll0)); c.lineTo(X(2300), Y(10 ** ll0)); c.stroke();
    c.textAlign = "right"; c.textBaseline = "bottom"; c.fillText("overflatetemperatur T / K", l.b - m.h, l.b < 560 ? l.h - 5 : l.h - m.n - 4);
    c.textAlign = "left"; c.textBaseline = "top"; c.fillText("lysstyrke L / L☉", m.v + 6, 2);
  }
  const radius = (s) => Math.max(4, Math.min(16, 4 + 2.2 * Math.log10(RAD(s.T, s.L) * 10)));
  // Navnene settes der det er plass: til høyre, venstre, under eller over stjernen. Plassen til stjernene, aksene og
  // de andre navnene er sperret. Stjernene får plass først, så områdene og til slutt radiene.
  function navn(c, f, radier) {
    const lapp = Sim.lapper(l), kant = X(150000), bunn = Y(10 ** -4.5), smal = l.b < 560;
    lapp.sperr(0, 0, kant + 1, l.h); lapp.sperr(0, bunn - (smal ? 0 : 20), l.b, l.h); lapp.sperr(kant, 0, kant + 125, 15);
    for (const s of STJERNER) { const r = radius(s); lapp.sperr(X(s.T) - r, Y(s.L) - r, X(s.T) + r, Y(s.L) + r); }
    c.fillStyle = f.blekk;
    for (const s of [...STJERNER].sort((a, b) => (b === valgt) - (a === valgt))) {
      const r = radius(s) + 4, x = X(s.T), y = Y(s.L);
      c.font = (s === valgt ? "600 " : "") + "12px " + Sim.SANS;
      lapp.sett(s.navn, [[x + r, y], [x - r, y, "right"], [x, y + r, "center", "top"], [x, y - r, "center", "bottom"], [x + r - 4, y + r - 2, "left", "top"], [x - r + 4, y + r - 2, "right", "top"], [x + r - 4, y - r + 2, "left", "bottom"], [x - r + 4, y - r + 2, "right", "bottom"]]);
    }
    c.fillStyle = f.f2; c.font = "600 12px " + Sim.SANS;
    lapp.sett("hovedserien", [[X(17000) + 16, Y(300)], [X(17000) - 14, Y(300), "right"], [X(22000) - 14, Y(1500), "right"], [X(7000) - 16, Y(1.5), "right"]]);
    c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS;
    for (const t of ["kjemper og superkjemper", "kjemper"]) if (lapp.sett(t, [[X(5200), Y(3e4)], [X(7000), Y(3e3), "center"], [X(2400), Y(8e3), "right"], [X(2400), Y(3e3), "right"], [X(2400), Y(30), "right"]])) break;
    lapp.sett("hvite dverger", [[X(30000), Y(0.0012)], [X(30000), Y(0.004)], [X(60000), Y(0.0012)]]);
    c.font = "11px " + Sim.SANS;
    for (const R of radier) {
      const plasser = [70000, 25000, 9000, 3000, 50000, 35000, 15000, 6000, 4000].map((T) => [T, R * R * (T / TSOL) ** 4]).filter(([, L]) => L > 10 ** -4 && L < 10 ** 5.6);
      lapp.sett(smal ? `${String(R).replace(".", ",")} R☉` : `R = ${komma(R, R < 1 ? 2 : 0)} R☉`, plasser.flatMap(([T, L]) => [[X(T) + 4, Y(L) - 2, "left", "bottom"], [X(T) - 4, Y(L) + 3, "right", "top"]]));
    }
  }

  function tegn() {
    if (!l.b) return;
    const c = l.ctx, f = l.f;
    l.tom();
    akser(c, f);
    // Linjer med konstant radius
    if ($("hr-radius").checked) {
      c.strokeStyle = f.dempet; c.setLineDash([4, 4]); c.lineWidth = 1; c.font = "11px " + Sim.SANS; c.fillStyle = f.dempet;
      for (const R of [0.01, 0.1, 1, 10, 100, 1000]) {
        c.beginPath(); let første = true;
        for (let lt = Math.log10(150000); lt >= Math.log10(2300); lt -= 0.02) {
          const T = 10 ** lt, L = R * R * (T / TSOL) ** 4;
          if (L < 10 ** -4.5 || L > 10 ** 6.3) { første = true; continue; }
          første ? c.moveTo(X(T), Y(L)) : c.lineTo(X(T), Y(L)); første = false;
        }
        c.stroke();
      }
      c.setLineDash([]);
    }
    // Hovedserien (skjematisk bånd)
    const hs = [[38000, 1e5], [30000, 3e4], [17000, 600], [9940, 25], [7400, 5], [5772, 1], [4500, 0.2], [3800, 0.04], [3000, 0.0012]];
    c.strokeStyle = f.f2; c.globalAlpha = 0.25; c.lineWidth = 22; c.lineJoin = "round"; c.lineCap = "round";
    c.beginPath(); hs.forEach(([T, L], i) => (i ? c.lineTo(X(T), Y(L)) : c.moveTo(X(T), Y(L)))); c.stroke(); c.globalAlpha = 1;
    // Stjernene
    for (const s of STJERNER) {
      const r = radius(s);
      c.fillStyle = farge(s.T); c.strokeStyle = f.blekk; c.lineWidth = s === valgt ? 2.5 : 0.8;
      c.beginPath(); c.arc(X(s.T), Y(s.L), r, 0, 2 * Math.PI); c.fill(); c.stroke();
    }
    navn(c, f, $("hr-radius").checked ? [1, 100, 0.01, 10, 0.1, 1000] : []);
    // Utviklingsveien
    if (vei) {
      const p = VEIER[vei].pkt, n = Math.min(p.length - 1, Math.floor(veiT)), u = Math.min(1, veiT - n);
      c.strokeStyle = f.f1; c.lineWidth = 2.5; c.beginPath();
      for (let i = 0; i <= n; i++) i ? c.lineTo(X(p[i][0]), Y(p[i][1])) : c.moveTo(X(p[i][0]), Y(p[i][1]));
      let T = p[n][0], L = p[n][1];
      if (n < p.length - 1) { T = 10 ** (Math.log10(p[n][0]) + (Math.log10(p[n + 1][0]) - Math.log10(p[n][0])) * u); L = 10 ** (Math.log10(p[n][1]) + (Math.log10(p[n + 1][1]) - Math.log10(p[n][1])) * u); c.lineTo(X(T), Y(L)); }
      c.stroke();
      c.fillStyle = farge(T); c.strokeStyle = f.f1; c.lineWidth = 2.5;
      c.beginPath(); c.arc(X(T), Y(L), 9, 0, 2 * Math.PI); c.fill(); c.stroke();
      $("hr-fase").textContent = p[n][2];
      vis({ navn: VEIER[vei].navn, T, L });
    }
  }

  function vis(s) {
    $("hr-navn").textContent = s.navn;
    $("hr-t").textContent = Math.round(s.T).toLocaleString("nb-NO") + " K";
    $("hr-l").textContent = Sim.tall(s.L, 2) + " L☉";
    $("hr-r").textContent = Sim.tall(RAD(s.T, s.L), 2) + " R☉";
    $("hr-lam").textContent = lamTekst(s.T);
  }

  el.addEventListener("click", (e) => {
    if (!X) return;
    const [px, py] = Sim.punkt(el, e);
    let best = null, d = 22;
    for (const s of STJERNER) { const a = Math.hypot(X(s.T) - px, Y(s.L) - py); if (a < d) { d = a; best = s; } }
    if (best) { valgt = best; vei = null; avspiller.stopp(); $("hr-fase").textContent = "–"; vis(best); tegn(); }
  });
  function steg(dt) {
    veiT += dt * 0.45;
    const ferdig = veiT >= VEIER[vei].pkt.length - 1;
    if (ferdig) veiT = VEIER[vei].pkt.length - 1;
    tegn();
    return !ferdig;
  }
  function nullstill() { veiT = 0; vei = $("hr-masse").value; $("hr-tid").textContent = VEIER[vei].tid; tegn(); }
  const avspiller = Sim.avspiller({ knapp: $("hr-start"), steg, nullstill, lerret: el, tekster: { klar: "Vis livet til stjernen", ferdig: "Vis livet på nytt" } });
  $("hr-start").addEventListener("click", () => { if (!vei) nullstill(); });
  $("hr-masse").addEventListener("input", () => { avspiller.stopp(); nullstill(); });
  $("hr-radius").addEventListener("input", tegn);
  vis(valgt);
  $("hr-tid").textContent = VEIER[$("hr-masse").value].tid;
})();
