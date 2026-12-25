// Hvilket grunnstoff er det? Linjespektre fra lamper og stjerner.
// Bølgelengdene (nm, i luft) er fra NIST Handbook of Basic Atomic Spectroscopic Data, hentet 25.12.2026. Bare de sterkeste
// linjene fra nøytrale atomer er med, og for Mg, Ca og Sr også de sterkeste fra ionet. Styrkene (0–1) er omtrentlige.
// Bohrs formel: 1/λ = R·Z²(1/n₁² − 1/n₂²). Bølgelengden regnes om til luft med brytningsindeksen 1,00028.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("sp-scene");
  if (!el) return;
  const L0 = 380, L1 = 720;
  const STOFF = {
    H: ["hydrogen", [[656.3, 1], [486.1, 0.8], [434.0, 0.55], [410.2, 0.4], [397.0, 0.25], [388.9, 0.2]]],
    He: ["helium", [[587.6, 1], [667.8, 0.7], [447.1, 0.7], [501.6, 0.6], [388.9, 0.7], [706.5, 0.5], [471.3, 0.35], [492.2, 0.35], [402.6, 0.35], [438.8, 0.2], [412.1, 0.2], [504.8, 0.2]]],
    Li: ["litium", [[670.8, 1], [610.4, 0.7], [460.3, 0.45], [497.2, 0.2], [413.3, 0.2]]],
    Ne: ["neon", [[540.1, 0.6], [585.2, 0.9], [588.2, 0.6], [603.0, 0.6], [607.4, 0.7], [614.3, 0.8], [616.4, 0.6], [621.7, 0.6], [626.6, 0.7], [633.4, 0.7], [638.3, 0.8], [640.2, 1], [650.7, 0.8], [692.9, 0.7], [703.2, 0.8]]],
    Na: ["natrium", [[589.0, 1], [589.6, 0.9], [568.8, 0.35], [568.3, 0.25], [616.1, 0.25], [615.4, 0.2], [498.3, 0.25]]],
    Mg: ["magnesium", [[518.4, 1], [517.3, 0.8], [516.7, 0.6], [383.8, 0.8], [383.2, 0.6], [448.1, 0.4], [457.1, 0.25], [571.1, 0.2]]],
    Ca: ["kalsium", [[393.4, 1], [396.8, 0.9], [422.7, 0.9], [445.5, 0.5], [558.9, 0.45], [610.3, 0.4], [612.2, 0.55], [616.2, 0.6], [643.9, 0.65], [646.3, 0.5], [649.4, 0.45]]],
    Sr: ["strontium", [[460.7, 1], [407.8, 0.9], [421.6, 0.7], [640.8, 0.7], [650.4, 0.6], [496.2, 0.45], [548.1, 0.45], [481.2, 0.35], [687.8, 0.4], [707.0, 0.5]]],
    Hg: ["kvikksølv", [[435.8, 1], [546.1, 1], [404.7, 0.7], [577.0, 0.7], [579.1, 0.7], [434.7, 0.25], [708.2, 0.2]]],
  };
  // [type, grunnstoffer, beskrivelse]. Rekkefølgen er fast, så lærere kan vise til prøvenummeret.
  const PROVER = [
    ["lampe", ["H"], "en gasslampe"], ["lampe", ["Na"], "en gul gatelykt"], ["lampe", ["Hg"], "en lampe fra et gammelt lysrør"], ["lampe", ["He"], "en gasslampe"],
    ["lampe", ["Ne"], "et rødt lysskilt"], ["lampe", ["Li", "Na"], "salt i en gassflamme"], ["lampe", ["He", "Ne"], "gassen i en laser"], ["lampe", ["Sr", "Mg"], "fyrverkeri"],
    ["stjerne", ["H"], "en hvit stjerne"], ["stjerne", ["H", "He"], "en svært varm, blå stjerne"], ["stjerne", ["H", "Na", "Mg", "Ca"], "en gul stjerne"], ["stjerne", ["Ca", "Na", "Mg"], "en kjølig, oransje stjerne"],
  ];
  let nr, mal, valgt = [], bohr, sjekket = false;
  const ls = Sim.lerret(el, tegn);
  const linjer = (stoffer) => stoffer.flatMap((s) => STOFF[s][1].map(([l, i]) => ({ l, i, s })));
  function bohrLinjer(Z) { const ut = []; for (let a = 1; a < 7; a++) for (let b = a + 1; b < 13; b++) { const l = 1e7 / (109677.6 * Z * Z * (1 / a / a - 1 / b / b)) / 1.00028; if (l >= L0 && l <= L1) ut.push({ l, i: 1 }); } return ut; }
  function les() {
    nr = Sim.verdi("sp-nr", (x) => komma(x)); mal = Sim.verdi("sp-mal", (x) => komma(x, 1) + " nm"); bohr = $("sp-bohr").checked;
    valgt = Object.keys(STOFF).filter((s) => $("sp-" + s).checked);
  }
  const px = (l) => 10 + (l - L0) / (L1 - L0) * (ls.b - 20);
  function stripe(y, h, lin, stjerne) {
    const c = ls.ctx, b = ls.b; c.fillStyle = "#05070c"; c.fillRect(10, y, b - 20, h);
    if (stjerne) for (let x = 10; x < b - 10; x++) { const l = L0 + (x - 10) / (b - 20) * (L1 - L0); c.fillStyle = "rgb(" + Tegn.lysRGB(l).map((v) => Math.round(v * 0.92)) + ")"; c.fillRect(x, y, 1.6, h); }
    c.save(); c.beginPath(); c.rect(10, y, b - 20, h); c.clip();
    for (const { l, i } of lin) {
      const x = px(l), w = 1.4 + 1.6 * i;
      if (stjerne) { c.globalAlpha = 0.35 + 0.6 * i; c.fillStyle = "#05070c"; c.fillRect(x - w / 2, y, w, h); }
      else { const [r, g, bl] = Tegn.lysRGB(Math.max(388, l)).map((v) => Math.min(255, v + 40)); c.globalAlpha = 0.22 * i; c.fillStyle = `rgb(${r},${g},${bl})`; c.fillRect(x - w * 2.2, y, w * 4.4, h); c.globalAlpha = 0.35 + 0.65 * i; c.fillRect(x - w / 2, y, w, h); }
    }
    c.restore(); c.globalAlpha = 1;
  }
  function tegn() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f, b = ls.b, h = ls.h, [type, stoffer, hva] = PROVER[nr - 1], stjerne = type === "stjerne"; ls.tom();
    const vis3 = bohr, ant = vis3 ? 3 : 2, tekst = 22, ned = 40, hs = (h - ned - ant * tekst - 4) / (ant + 0.35);
    c.font = "600 13px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "middle";
    let y = tekst; c.fillStyle = f.blekk; c.fillText("Prøve " + nr + ": " + hva, 10, tekst / 2);
    const fasit = linjer(stoffer); stripe(y, hs * 1.35, fasit, stjerne); const y1 = y + hs * 1.35;
    // Linjer som ikke er forklart av valget, markeres når eleven sjekker svaret
    if (sjekket) { const mine = linjer(valgt); c.fillStyle = f.f1; for (const p of fasit) if (!mine.some((m) => Math.abs(m.l - p.l) < 0.3)) { const x = px(p.l); c.beginPath(); c.moveTo(x, y1 - 1); c.lineTo(x - 5, y1 + 7); c.lineTo(x + 5, y1 + 7); c.fill(); } }
    y = y1 + tekst; c.fillStyle = f.blekk; c.fillText(valgt.length ? (b < 480 ? "Valgt: " + valgt.join(", ") : "Grunnstoffene du har valgt: " + valgt.map((s) => STOFF[s][0]).join(", ")) : "Velg grunnstoffer for å sammenligne", 10, y - tekst / 2 + 2); stripe(y, hs, linjer(valgt), false); y += hs;
    if (vis3) {
      const Z = valgt.length === 1 && valgt[0] === "He" ? 2 : 1; y += tekst; c.fillStyle = f.blekk; c.fillText(b < 480 ? "Bohr, Z = " + Z : "Det Bohrs formel gir for Z = " + Z + (Z === 2 ? " (helium)" : " (hydrogen)"), 10, y - tekst / 2 + 1); stripe(y, hs, bohrLinjer(Z), false); y += hs;
    }
    // Skala og målelinje
    c.font = "11px " + Sim.MONO; c.fillStyle = f.dempet; c.strokeStyle = f.dempet; c.lineWidth = 1; c.textAlign = "center"; c.textBaseline = "top";
    for (let l = 400; l <= 700; l += 20) { c.beginPath(); c.moveTo(px(l), y + 1); c.lineTo(px(l), y + (l % 50 ? 4 : 7)); c.stroke(); if (l % 100 === 0) c.fillText(l + " nm", px(l), y + 9); }
    const x = px(mal); c.strokeStyle = f.papir; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, tekst); c.lineTo(x, y); c.stroke(); c.strokeStyle = f.f1; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, tekst - 2); c.lineTo(x, y + 3); c.stroke();
    c.fillStyle = f.f1; c.font = "600 12px " + Sim.SANS; c.textBaseline = "bottom"; Sim.hold(ls, komma(mal, 1) + " nm", x, h - 1);
  }
  function tall() { $("sp-lam").textContent = komma(mal, 1) + " nm"; $("sp-e").textContent = komma(1239.84 / mal, 2) + " eV"; $("sp-type").textContent = PROVER[nr - 1][0] === "stjerne" ? "absorpsjon" : "emisjon"; }
  const melding = (t) => { $("sp-melding").textContent = t; };
  const alt = () => { les(); tegn(); tall(); };
  $("sp-nr").addEventListener("input", () => { sjekket = false; for (const s in STOFF) $("sp-" + s).checked = false; melding(""); alt(); });
  for (const id of ["sp-mal", "sp-bohr"]) $(id).addEventListener("input", alt);
  for (const s in STOFF) $("sp-" + s).addEventListener("input", () => { sjekket = false; melding(""); alt(); });
  $("sp-sjekk").addEventListener("click", () => {
    const f = PROVER[nr - 1][1], mangler = f.filter((s) => !valgt.includes(s)).length, feil = valgt.filter((s) => !f.includes(s)); sjekket = true; tegn();
    if (!valgt.length) melding("Velg ett eller flere grunnstoffer først.");
    else if (!mangler && !feil.length) melding("Riktig! Prøven inneholder " + f.map((s) => STOFF[s][0]).join(", ").replace(/, ([^,]*)$/, " og $1") + ".");
    else melding((feil.length ? "Noen av linjene til " + feil.map((s) => STOFF[s][0]).join(" og ") + " finnes ikke i prøven. " : "") + (mangler ? "Linjene med trekant under er ikke forklart ennå." : ""));
  });
  // Dra i figuren for å flytte målelinja
  let drar = false; const flytt = (e) => { const [x] = Sim.punkt(el, e); $("sp-mal").value = Math.max(L0, Math.min(L1, L0 + (x - 10) / (ls.b - 20) * (L1 - L0))); alt(); };
  el.addEventListener("pointerdown", (e) => { drar = true; el.setPointerCapture(e.pointerId); flytt(e); }); el.addEventListener("pointermove", (e) => { if (drar) flytt(e); });
  for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, () => { drar = false; });
  alt();
})();
