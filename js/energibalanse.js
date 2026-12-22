// Jordas energibalanse med ett atmosfærelag.
// Inn: S/4 per m² i gjennomsnitt over hele kloden. Andelen α (albedo) reflekteres, resten absorberes av bakken.
// Bakken stråler σT⁴. Atmosfæren absorberer andelen f av den infrarøde strålingen fra bakken, og stråler like mye
// opp som ned: f σ Tₐ⁴ hver vei. Atmosfæren er alltid i likevekt, f σ T⁴ = 2 f σ Tₐ⁴, så Tₐ⁴ = T⁴/2.
// Bakken (med havets øverste lag) har varmekapasiteten C per m²: C dT/dt = (1 − α)S/4 + f σ Tₐ⁴ − σ T⁴
//                                                                       = (1 − α)S/4 − (1 − f/2) σ T⁴.
// Likevekt: T⁴ = (1 − α)S / (4σ(1 − f/2)). C svarer til omtrent 100 m vann, som gir en tidskonstant på noen år.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("eb-figur");
  if (!el) return;
  const fig = Sim.lerret(el, tegn), graf = Sim.lerret($("eb-graf"), tegn);

  const SIGMA = 5.670374e-8, AAR = 3.156e7, C = 1000 * 100 * 4186;   // J/(m² K)
  const FORH = {
    idag: { S: 1361, a: 0.30, f: 0.78 }, uten: { S: 1361, a: 0.30, f: 0 }, mer: { S: 1361, a: 0.30, f: 0.80 },
    sno: { S: 1361, a: 0.60, f: 0.78 }, mars: { S: 586, a: 0.25, f: 0 }, venus: { S: 2601, a: 0.76, f: 1 },
  };
  let S, a, f, T, t, hist;

  const likevekt = () => Math.pow((1 - a) * S / (4 * SIGMA * (1 - f / 2)), 0.25);
  function les() {
    S = Number($("eb-s").value); a = Number($("eb-a").value); f = Number($("eb-f").value);
    $("eb-s-ut").textContent = komma(S, 0) + " W/m²";
    $("eb-a-ut").textContent = komma(a, 2);
    $("eb-f-ut").textContent = komma(f, 2);
  }
  function strommer() {
    const inn = S / 4, refl = a * inn, abs = (1 - a) * inn, bakke = SIGMA * T ** 4, atmAbs = f * bakke, gjennom = bakke - atmAbs;
    const atm = f * SIGMA * (T ** 4 / 2);   // hver vei
    return { inn, refl, abs, bakke, atmAbs, gjennom, atm, ut: refl + gjennom + atm, netto: abs + atm - bakke };
  }

  function nullstill(start) {
    les();
    T = start === undefined ? likevekt() : start; t = 0; hist = [[0, T]];
    oppdater();
  }
  function steg(dtEkte) {
    const tempo = Number($("eb-tempo").value);
    let dt = dtEkte * tempo;   // år
    while (dt > 1e-9) {
      const h = Math.min(dt, 0.05), s = strommer();
      T += s.netto * h * AAR / C; t += h; dt -= h;
    }
    hist.push([t, T]);
    if (hist.length > 4000) hist.splice(1, 2);
    oppdater();
    return true;
  }
  const avspiller = Sim.avspiller({ knapp: $("eb-start"), steg, lerret: el, tekster: { klar: "Start tiden", ferdig: "Start tiden" } });

  const C_ = (K) => komma(K - 273.15, 1) + " °C";
  function oppdater() {
    const s = strommer(), Teq = likevekt();
    $("eb-t").textContent = komma(T, 1) + " K = " + C_(T);
    $("eb-teq").textContent = komma(Teq, 1) + " K = " + C_(Teq);
    $("eb-ubal").textContent = (s.netto >= 0 ? "+" : "") + komma(s.netto, 1) + " W/m²";
    $("eb-tid").textContent = komma(t, 1) + " år";
    tegn();
  }

  // ---------- Tegning ----------
  function pil(c, x0, y0, x1, y1, bredde, farge, tekst, f, side = 1) {
    const b = Math.max(2, bredde), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const hode = Math.min(L * 0.4, b * 1.2 + 8);
    c.strokeStyle = farge; c.fillStyle = farge; c.lineWidth = b; c.lineCap = "butt";
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - ux * hode, y1 - uy * hode); c.stroke();
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - ux * hode - uy * (b / 2 + 5), y1 - uy * hode + ux * (b / 2 + 5)); c.lineTo(x1 - ux * hode + uy * (b / 2 + 5), y1 - uy * hode - ux * (b / 2 + 5)); c.closePath(); c.fill();
    if (tekst) {
      c.fillStyle = f.blekk; c.font = "12px " + Sim.MONO; c.textAlign = side > 0 ? "left" : "right"; c.textBaseline = "middle";
      Sim.hold(fig, tekst, (x0 + x1) / 2 + side * (b / 2 + 6), (y0 + y1) / 2);
    }
  }
  function tegnFigur() {
    if (fig.b < 800) return tegnSmal();
    const l = fig, c = l.ctx, F = l.f, b = l.b, h = l.h;
    l.tom();
    const s = strommer(), sk = Math.min(0.11, 0.32 * h / 340), w = (x) => x * sk;
    const yTopp = h * 0.12, yAtm = h * 0.46, yBakke = h * 0.84;
    const SOL = "#e0a100", IR = F.f1;
    // Verdensrommet, atmosfæren og bakken
    c.fillStyle = F.f2; c.globalAlpha = 0.08 + 0.3 * f; c.fillRect(0, yAtm - h * 0.07, b, h * 0.14); c.globalAlpha = 1;
    c.fillStyle = F.dempet; c.font = "12px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "middle";
    c.fillText(`atmosfæren (absorberer ${komma(100 * f, 0)} % av IR fra bakken)`, b - 10, yAtm - h * 0.07 + 10);
    c.textAlign = "left";
    c.fillStyle = a > 0.45 ? "#e8eef2" : "#5f7d4e"; c.fillRect(0, yBakke, b, h - yBakke);
    c.fillStyle = a > 0.45 ? "#46505a" : "#ffffff"; c.fillText(`bakken: ${komma(T, 1)} K = ${C_(T)}`, 10, yBakke + (h - yBakke) / 2);
    c.fillStyle = F.dempet; c.fillText("verdensrommet", 10, 14);
    // Sollys inn og reflektert
    const xs = b * 0.16, xr = b * 0.30;
    pil(c, xs, yTopp, xs, yBakke, w(s.inn), SOL, `inn ${komma(s.inn, 0)}`, F, 1);
    pil(c, xr, yBakke - 2, xr + b * 0.03, yTopp, w(s.refl), SOL, `reflektert ${komma(s.refl, 0)}`, F, 1);
    // Infrarødt fra bakken: en del går rett ut, resten absorberes i atmosfæren
    const xb = b * 0.55, xg = b * 0.70, xn = b * 0.84;
    if (s.atmAbs > 0.5) pil(c, xb, yBakke, xb, yAtm, w(s.atmAbs), IR, `absorberes ${komma(s.atmAbs, 0)}`, F, -1);
    if (s.gjennom > 0.5) pil(c, xb + w(s.atmAbs) / 2 + w(s.gjennom) / 2 + 2, yBakke, xb + w(s.atmAbs) / 2 + w(s.gjennom) / 2 + 2, yTopp, w(s.gjennom), IR, `rett ut ${komma(s.gjennom, 0)}`, F, 1);
    c.fillStyle = a > 0.45 ? "#46505a" : "#ffffff"; c.font = "12px " + Sim.MONO; c.textAlign = "center"; c.textBaseline = "top";
    c.fillText(`bakken stråler ${komma(s.bakke, 0)}`, xb, yBakke + 4);
    // Atmosfæren stråler like mye opp og ned
    if (s.atm > 0.5) {
      pil(c, xg, yAtm, xg, yTopp, w(s.atm), IR, `${komma(s.atm, 0)}`, F, 1);
      pil(c, xn, yAtm, xn, yBakke, w(s.atm), IR, `tilbake ${komma(s.atm, 0)}`, F, 1);
    }
    // Sum ut øverst
    c.fillStyle = F.blekk; c.font = "600 12px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "top";
    c.fillText(`inn ${komma(s.inn, 0)} W/m², ut ${komma(s.ut, 0)} W/m²`, b - 10, 8);
  }
  // På mobil: navnene står på to linjer over og ved siden av pilene, og tekstene om bakken står på bakken
  function tegnSmal() {
    const l = fig, c = l.ctx, F = l.f, b = l.b, h = l.h;
    l.tom();
    const s = strommer(), sk = Math.min(0.1, 0.1 * b / 356, 0.12 * b / Math.max(s.inn, s.bakke)), w = (x) => Math.max(2, x * sk);
    const yTopp = h * 0.18, yAtm = h * 0.48, yBakke = h * 0.84, band = h * 0.07;
    const SOL = "#e0a100", IR = F.f1;
    const to = (navn, tall, x, y, just = "center") => {
      c.fillStyle = F.blekk; c.font = "11px " + Sim.SANS; c.textAlign = just; c.textBaseline = "middle";
      Sim.hold(l, navn, x, y - 7); c.font = "600 12px " + Sim.MONO; Sim.hold(l, komma(tall, 0), x, y + 7);
    };
    c.fillStyle = F.f2; c.globalAlpha = 0.08 + 0.3 * f; c.fillRect(0, yAtm - band, b, 2 * band); c.globalAlpha = 1;
    c.fillStyle = a > 0.45 ? "#e8eef2" : "#5f7d4e"; c.fillRect(0, yBakke, b, h - yBakke);
    c.fillStyle = a > 0.45 ? "#46505a" : "#ffffff"; c.font = "12px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(`bakken: ${komma(T, 1)} K = ${C_(T)}`, 10, yBakke + (h - yBakke) * 0.3);
    c.fillText(`bakken stråler ${komma(s.bakke, 0)} W/m²`, 10, yBakke + (h - yBakke) * 0.7);
    c.fillStyle = F.dempet; c.fillText("verdensrommet", 8, 12);
    c.fillStyle = F.blekk; c.font = "600 12px " + Sim.SANS; c.textAlign = "right";
    c.fillText(`inn ${komma(s.inn, 0)} W/m², ut ${komma(s.ut, 0)} W/m²`, b - 8, 12);
    const xs = b * 0.1, xr = b * 0.28, xb = b * 0.55, xg = xb + (s.atmAbs > 0.5 ? w(s.atmAbs) / 2 + 3 : 0) + w(s.gjennom) / 2, xn = b * 0.9, yn = yTopp - 17;
    pil(c, xs, yTopp, xs, yBakke, w(s.inn), SOL, "", F); to("inn", s.inn, xs, yn);
    pil(c, xr, yBakke - 2, xr, yTopp, w(s.refl), SOL, "", F); to("reflektert", s.refl, xr, yn);
    if (s.atmAbs > 0.5) { pil(c, xb, yBakke, xb, yAtm, w(s.atmAbs), IR, "", F); to("absorberes", s.atmAbs, xb - w(s.atmAbs) / 2 - 7, (yAtm + band + yBakke) / 2, "right"); }
    if (s.gjennom > 0.5) { pil(c, xg, yBakke, xg, yTopp, w(s.gjennom), IR, "", F); to("rett ut", s.gjennom, xg, yn); }
    if (s.atm > 0.5) {
      pil(c, xn, yAtm - band, xn, yTopp, w(s.atm), IR, "", F); to("opp", s.atm, xn, yn);
      pil(c, xn, yAtm + band, xn, yBakke, w(s.atm), IR, "", F); to("tilbake", s.atm, xn - w(s.atm) / 2 - 7, (yAtm + band + yBakke) / 2, "right");
    }
    c.fillStyle = F.blekk; c.font = "11px " + Sim.SANS; c.textAlign = "right"; c.textBaseline = "middle";
    c.fillText("atmosfæren", b - 8, yAtm - 7); c.fillText(`tar opp ${komma(100 * f, 0)} %`, b - 8, yAtm + 7);
  }
  function tegnGraf() {
    const l = graf, c = l.ctx, F = l.f;
    l.tom();
    const t1 = Math.max(40, t), t0 = Math.max(0, t1 - 40), Teq = likevekt();
    const ts = hist.filter(([x]) => x >= t0).map(([, y]) => y - 273.15).concat([Teq - 273.15]);
    let y0 = Math.floor(Math.min(...ts) - 2), y1 = Math.ceil(Math.max(...ts) + 2);
    const { px, py } = Sim.akser(l, { x: [t0, t1], y: [y0, y1], xTekst: "t / år", yTekst: "temperatur ved bakken / °C" });
    c.strokeStyle = F.dempet; c.setLineDash([6, 4]); c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(px(t0), py(Teq - 273.15)); c.lineTo(px(t1), py(Teq - 273.15)); c.stroke(); c.setLineDash([]);
    c.strokeStyle = F.f1; c.lineWidth = 2.5; c.beginPath();
    let første = true;
    for (const [x, y] of hist) { if (x < t0) continue; første ? c.moveTo(px(x), py(y - 273.15)) : c.lineTo(px(x), py(y - 273.15)); første = false; }
    c.stroke();
  }
  function tegn() { if (T === undefined) return; if (fig.b) tegnFigur(); if (graf.b) tegnGraf(); }

  for (const id of ["eb-s", "eb-a", "eb-f"]) $(id).addEventListener("input", () => { $("eb-forh").value = ""; les(); oppdater(); });
  $("eb-forh").addEventListener("input", () => {
    const p = FORH[$("eb-forh").value]; if (!p) return;
    $("eb-s").value = p.S; $("eb-a").value = p.a; $("eb-f").value = p.f; les(); oppdater();
  });
  $("eb-null").addEventListener("click", () => { avspiller.stopp(); nullstill(); });
  $("eb-forh").value = "idag";
  $("eb-s").value = 1361; $("eb-a").value = 0.3; $("eb-f").value = 0.78;
  nullstill();
})();
