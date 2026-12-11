// Analyser egne måledata: Elevene limer inn to kolonner, velger akser som gjør sammenhengen lineær,
// og får en tilpasset linje med usikkerhet, R² og et residualplot. I del B regnes gjennomsnitt og
// usikkerhet for gjentatte målinger. Forsøkssidene kan sende punktene hit med #x=…&y=…&linje=…&d=x;y|x;y.
// Regresjonen og formateringen med usikkerhet ligger i maaletabell.js.

(function () {
  const $ = Sim.$, komma = Sim.komma, tall = Sim.tall;
  if (!$("da-graf")) return;
  const NOKKEL = "fysikklab-dataanalyse";
  const lagret = Sim.hent(NOKKEL, {});

  // Oppdiktede tall: pendel med lengde L og svingetid T (samme som eksemplet i Pendelens svingetid)
  const EKSEMPEL = { xn: "L / m", yn: "T / s", data: "L\tT\n0,20\t0,893\n0,40\t1,270\n0,60\t1,555\n0,80\t1,799\n1,00\t2,020\n1,20\t2,193" };
  const EKSEMPEL_B = "1,52\n1,61\n1,47\n1,58\n1,55\n1,63\n1,49\n1,56\n1,60\n1,54";

  const TX = { x: [(v) => v, (n) => n], x2: [(v) => v * v, (n) => `(${n})²`], rot: [(v) => Math.sqrt(v), (n) => `√(${n})`], "1/x": [(v) => 1 / v, (n) => `1/(${n})`], "1/x2": [(v) => 1 / (v * v), (n) => `1/(${n})²`], ln: [(v) => Math.log(v), (n) => `ln(${n})`] };
  const TY = { y: TX.x, y2: TX.x2, rot: TX.rot, "1/y": TX["1/x"], ln: TX.ln };

  // Leser tall med komma eller punktum, skilt med tabulator, semikolon eller mellomrom
  function lesTabell(tekst) {
    const rader = [];
    let hode = null;
    for (const linje of tekst.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)) {
      const deler = (linje.includes("\t") || linje.includes(";") ? linje.split(/[\t;]/) : linje.split(/\s+/)).map((s) => s.trim());
      const tallene = deler.map((s) => Maaletabell.tall(s));
      if (tallene.length >= 2 && tallene[0] !== null && tallene[1] !== null) rader.push([tallene[0], tallene[1]]);
      else if (!rader.length && !hode && deler.length >= 2) hode = deler;
    }
    return { rader, hode };
  }

  const navnX = () => $("da-xn").value.trim() || lesTabell($("da-data").value).hode?.[0] || "x";
  const navnY = () => $("da-yn").value.trim() || lesTabell($("da-data").value).hode?.[1] || "y";

  let siste = null;
  function analyser() {
    const { rader } = lesTabell($("da-data").value);
    const [fx] = TX[$("da-tx").value], [fy] = TY[$("da-ty").value];
    const pkt = [], ugyldige = [];
    rader.forEach(([x, y], i) => {
      const X = fx(x), Y = fy(y);
      if (isFinite(X) && isFinite(Y)) pkt.push({ x: X, y: Y, i }); else ugyldige.push(i + 1);
    });
    const fit = Maaletabell.regresjon(pkt, $("da-linje").value === "origo");
    return { rader, pkt, fit, ugyldige };
  }

  function oppdater() {
    siste = analyser();
    const { rader, pkt, fit, ugyldige } = siste;
    const m = Maaletabell.medUsikkerhet;
    $("da-a").textContent = fit ? m(fit.a, fit.ua) : "–";
    $("da-b").textContent = fit ? ($("da-linje").value === "origo" ? "0 (gjennom origo)" : m(fit.b, fit.ub)) : "–";
    $("da-rel").textContent = fit && fit.ua !== null && fit.a !== 0 ? komma(Math.abs(fit.ua / fit.a) * 100, 1) + " %" : "–";
    $("da-r2").textContent = fit && fit.r2 !== null ? komma(fit.r2, 4) : "–";
    $("da-n").textContent = String(pkt.length);
    $("da-melding").textContent = ugyldige.length ? `Punkt ${ugyldige.join(", ")} er ikke med, fordi transformasjonen ikke går (for eksempel ln av et negativt tall eller deling på null).` : rader.length < 3 ? "Lim inn minst tre målinger med to tall på hver linje." : "";
    const [, nx] = TX[$("da-tx").value], [, ny] = TY[$("da-ty").value];
    $("da-hode").innerHTML = `<tr><th scope="col">Nr.</th><th scope="col">${navnX()}</th><th scope="col">${navnY()}</th><th scope="col">${nx(navnX())}</th><th scope="col">${ny(navnY())}</th><th scope="col">Residual</th></tr>`;
    const rest = new Map(pkt.map((p, k) => [p.i, fit ? fit.rest[k] : null]));
    $("da-rader").innerHTML = rader.map(([x, y], i) => {
      const p = pkt.find((q) => q.i === i), r = rest.get(i);
      return `<tr><th scope="row">${i + 1}</th><td>${tall(x, 4)}</td><td>${tall(y, 4)}</td><td>${p ? tall(p.x, 4) : "–"}</td><td>${p ? tall(p.y, 4) : "–"}</td><td>${r !== null && r !== undefined ? tall(r, 2) : "–"}</td></tr>`;
    }).join("");
    Sim.lagre(NOKKEL, { data: $("da-data").value, xn: $("da-xn").value, yn: $("da-yn").value, b: $("db-data").value });
    graf.tegn(); restGraf.tegn();
  }

  const graf = Sim.lerret($("da-graf"), () => {
    if (!graf.b || !siste) return;
    const { pkt, fit } = siste, c = graf.ctx, f = graf.f;
    graf.tom();
    if (pkt.length < 1) return;
    const xs = pkt.map((p) => p.x), ys = pkt.map((p) => p.y);
    const x0 = Math.min(0, ...xs), x1 = Math.max(0, ...xs) * 1.08 || 1, y0 = Math.min(0, ...ys) * 1.1, y1 = Math.max(0, ...ys) * 1.1 || 1;
    const { px, py } = Sim.akser(graf, { x: [x0, x1], y: [y0, y1], xTekst: TX[$("da-tx").value][1](navnX()), yTekst: TY[$("da-ty").value][1](navnY()) });
    if (fit) {
      c.save(); c.beginPath(); c.rect(px(x0), py(y1), px(x1) - px(x0), py(y0) - py(y1)); c.clip();
      c.strokeStyle = f.blekk; c.setLineDash([6, 4]); c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(px(x0), py(fit.a * x0 + fit.b)); c.lineTo(px(x1), py(fit.a * x1 + fit.b)); c.stroke();
      c.restore();
    }
    c.fillStyle = f.f1;
    for (const p of pkt) { c.beginPath(); c.arc(px(p.x), py(p.y), 4.5, 0, 2 * Math.PI); c.fill(); }
  });

  const restGraf = Sim.lerret($("da-rest"), () => {
    if (!restGraf.b || !siste) return;
    const { pkt, fit } = siste, c = restGraf.ctx, f = restGraf.f;
    restGraf.tom();
    if (!fit || pkt.length < 2) return;
    const xs = pkt.map((p) => p.x), maks = Math.max(...fit.rest.map(Math.abs)) * 1.3 || 1;
    const x0 = Math.min(0, ...xs), x1 = Math.max(0, ...xs) * 1.08 || 1;
    const { px, py } = Sim.akser(restGraf, { x: [x0, x1], y: [-maks, maks], xTekst: TX[$("da-tx").value][1](navnX()), yTekst: "residual" });
    c.strokeStyle = f.blekk; c.lineWidth = 1; c.beginPath(); c.moveTo(px(x0), py(0)); c.lineTo(px(x1), py(0)); c.stroke();
    c.fillStyle = f.f2;
    pkt.forEach((p, k) => { c.beginPath(); c.arc(px(p.x), py(fit.rest[k]), 4, 0, 2 * Math.PI); c.fill(); });
  });

  // Del B: gjentatte målinger av samme størrelse
  function gjentatte() {
    const v = $("db-data").value.split(/[\s;]+/).map((s) => Maaletabell.tall(s)).filter((x) => x !== null);
    const n = v.length, ut = (id, t) => ($(id).textContent = t);
    if (n < 2) { for (const id of ["db-n", "db-snitt", "db-s", "db-u", "db-halv", "db-res"]) ut(id, n === 1 && id === "db-n" ? "1" : "–"); return; }
    const snitt = v.reduce((s, x) => s + x, 0) / n;
    const s = Math.sqrt(v.reduce((t, x) => t + (x - snitt) ** 2, 0) / (n - 1));
    const u = s / Math.sqrt(n), halv = (Math.max(...v) - Math.min(...v)) / 2;
    ut("db-n", String(n));
    ut("db-snitt", tall(snitt, 4));
    ut("db-s", tall(s, 2));
    ut("db-u", tall(u, 2));
    ut("db-halv", tall(halv, 2));
    ut("db-res", Maaletabell.medUsikkerhet(snitt, u));
  }

  // Data fra en forsøksside (#x=…&y=…&linje=…&d=…)
  function fraAdresse() {
    if (!location.hash.includes("d=")) return false;
    const q = new URLSearchParams(location.hash.slice(1));
    const d = (q.get("d") || "").split("|").map((s) => s.split(";")).filter((p) => p.length === 2);
    if (!d.length) return false;
    $("da-data").value = d.map(([x, y]) => `${x.replace(".", ",")}\t${y.replace(".", ",")}`).join("\n");
    $("da-xn").value = q.get("x") || ""; $("da-yn").value = q.get("y") || "";
    $("da-tx").value = "x"; $("da-ty").value = "y";
    if (q.get("linje") === "origo" || q.get("linje") === "fri") $("da-linje").value = q.get("linje");
    history.replaceState(null, "", location.pathname + location.search);
    return true;
  }

  if (!fraAdresse()) {
    $("da-data").value = lagret.data ?? EKSEMPEL.data;
    $("da-xn").value = lagret.xn ?? EKSEMPEL.xn;
    $("da-yn").value = lagret.yn ?? EKSEMPEL.yn;
  }
  $("db-data").value = lagret.b ?? EKSEMPEL_B;

  for (const id of ["da-data", "da-xn", "da-yn", "da-tx", "da-ty", "da-linje"]) $(id).addEventListener("input", oppdater);
  $("db-data").addEventListener("input", () => { gjentatte(); oppdater(); });
  $("da-eks").addEventListener("click", () => { $("da-data").value = EKSEMPEL.data; $("da-xn").value = EKSEMPEL.xn; $("da-yn").value = EKSEMPEL.yn; $("da-tx").value = "x"; $("da-ty").value = "y"; oppdater(); });
  $("da-tom").addEventListener("click", () => { $("da-data").value = ""; $("da-xn").value = ""; $("da-yn").value = ""; oppdater(); $("da-data").focus(); });
  $("db-eks").addEventListener("click", () => { $("db-data").value = EKSEMPEL_B; gjentatte(); oppdater(); });
  gjentatte();
  oppdater();
})();
