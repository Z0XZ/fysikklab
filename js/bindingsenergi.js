// Bindingsenergi per nukleon: B = (Z·m(¹H) + N·m_n − M)·c², der M er atommassen. Med atommasser kommer elektronene med på
// begge sider. Energien som frigjøres i en kjernereaksjon, er Q = (Σm før − Σm etter)·c².
// Data: BINDINGSDATA i js/bindingsdata.js (NIST). 1 u = 931,494 MeV/c².

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("be-graf");
  if (!el || typeof BINDINGSDATA === "undefined") return;
  const l = Sim.lerret(el, tegn);

  const MH = 1.00782503223, MN = 1.00866491595, U = 931.49410242;
  const HEVET = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  const navn = (sym, a) => String(a).split("").map((t) => HEVET[t]).join("") + sym;
  const N = BINDINGSDATA.map(([z, a, sym, m, nat]) => ({ z, a, sym, m, nat, B: (z * MH + (a - z) * MN - m) * U }));
  const finn = (sym, a) => (sym === "n" ? { sym: "n", a: 1, z: 0, m: MN, B: 0 } : N.find((x) => x.sym === sym && x.a === a));

  // Reaksjoner: [symbol, A, antall]
  const REAKSJONER = {
    sol: { navn: "Fusjon i sola: 4 ¹H → ⁴He", inn: [["H", 1, 4]], ut: [["He", 4, 1]], merk: "I tillegg dannes to positroner og to nøytrinoer. Med atommasser er energien fra annihilasjon av positronene tatt med." },
    dt: { navn: "Fusjon i fusjonsreaktor: ²H + ³H → ⁴He + n", inn: [["H", 2, 1], ["H", 3, 1]], ut: [["He", 4, 1], ["n", 1, 1]] },
    he3: { navn: "Fusjon i røde kjemper: 3 ⁴He → ¹²C", inn: [["He", 4, 3]], ut: [["C", 12, 1]] },
    co: { navn: "Fusjon i store stjerner: ¹²C + ⁴He → ¹⁶O", inn: [["C", 12, 1], ["He", 4, 1]], ut: [["O", 16, 1]] },
    fisjon: { navn: "Fisjon: ²³⁵U + n → ¹⁴¹Ba + ⁹²Kr + 3n", inn: [["U", 235, 1], ["n", 1, 1]], ut: [["Ba", 141, 1], ["Kr", 92, 1], ["n", 1, 3]] },
  };
  let valgt = finn("Fe", 56), px, py;

  function reaksjon() {
    const r = REAKSJONER[$("be-reak").value];
    if (!r) return null;
    const sum = (liste, f) => liste.reduce((s, [sym, a, n]) => s + n * f(finn(sym, a)), 0);
    const mInn = sum(r.inn, (x) => x.m), mUt = sum(r.ut, (x) => x.m);
    const Q = (mInn - mUt) * U, nukleoner = sum(r.inn, (x) => x.a);
    return { r, Q, perNukleon: Q / nukleoner, Binn: sum(r.inn, (x) => x.B), But: sum(r.ut, (x) => x.B) };
  }

  function tegn() {
    if (!l.b) return;
    const c = l.ctx, f = l.f;
    l.tom();
    ({ px, py } = Sim.akser(l, { x: [0, 245], y: [0, 9.5], xTekst: "nukleontall A", yTekst: "bindingsenergi per nukleon B/A / MeV", xSteg: 20, ySteg: 1 }));
    // Jern og nikkel på toppen. Til venstre gir fusjon energi, til høyre gir fisjon energi.
    c.fillStyle = f.f1; c.globalAlpha = 0.06; c.fillRect(px(0), py(9.5), px(56) - px(0), py(0) - py(9.5)); c.globalAlpha = 1;
    c.fillStyle = f.f2; c.globalAlpha = 0.06; c.fillRect(px(56), py(9.5), px(245) - px(56), py(0) - py(9.5)); c.globalAlpha = 1;
    c.fillStyle = f.dempet; c.font = "12px " + Sim.SANS; c.textAlign = "center"; c.textBaseline = "top";
    c.fillText(l.b < 560 ? "fusjon →" : "fusjon frigjør energi →", px(28), py(l.b < 560 ? 5 : 9.3));
    c.fillText(l.b < 560 ? "← fisjon" : "← fisjon frigjør energi", px(150), py(l.b < 560 ? 5 : 9.3));
    for (const x of N) {
      c.fillStyle = x.nat ? f.f2 : "transparent"; c.strokeStyle = f.f2; c.lineWidth = 1.2;
      c.beginPath(); c.arc(px(x.a), py(x.B / x.a), 3, 0, 2 * Math.PI); x.nat ? c.fill() : c.stroke();
    }
    // Reaksjonen
    const rr = reaksjon();
    if (rr) {
      const pkt = (liste, farge) => {
        for (const [sym, a] of liste) {
          if (sym === "n") continue;
          const x = finn(sym, a); c.strokeStyle = farge; c.lineWidth = 2.5;
          c.beginPath(); c.arc(px(x.a), py(x.B / x.a), 8, 0, 2 * Math.PI); c.stroke();
          c.fillStyle = farge; c.font = "600 13px " + Sim.SANS; c.textAlign = "left"; c.textBaseline = "bottom";
          c.fillText(navn(x.sym, x.a), px(x.a) + 9, py(x.B / x.a) - 6);
        }
      };
      pkt(rr.r.inn, f.blekk); pkt(rr.r.ut, f.f1);
    }
    // Valgt nuklide
    if (valgt) {
      c.strokeStyle = f.f1; c.lineWidth = 2; c.setLineDash([3, 3]);
      c.beginPath(); c.moveTo(px(valgt.a), py(0)); c.lineTo(px(valgt.a), py(valgt.B / valgt.a)); c.lineTo(px(0), py(valgt.B / valgt.a)); c.stroke(); c.setLineDash([]);
    }
  }

  function oppdater() {
    if (valgt) {
      $("be-nuk").textContent = `${navn(valgt.sym, valgt.a)} (Z = ${valgt.z}, N = ${valgt.a - valgt.z})`;
      $("be-b").textContent = komma(valgt.B, 1) + " MeV";
      $("be-ba").textContent = komma(valgt.B / valgt.a, 3) + " MeV";
    }
    const rr = reaksjon();
    $("be-q").textContent = rr ? komma(rr.Q, 2) + " MeV" : "–";
    $("be-qn").textContent = rr ? komma(rr.perNukleon, 3) + " MeV" : "–";
    $("be-merk").textContent = rr && rr.r.merk ? rr.r.merk : "";
    tegn();
  }

  // Klikk på et punkt for å velge nukliden
  el.addEventListener("click", (e) => {
    if (!px) return;
    const [X, Y] = Sim.punkt(el, e);
    let best = null, d = 14;
    for (const x of N) { const a = Math.hypot(px(x.a) - X, py(x.B / x.a) - Y); if (a < d) { d = a; best = x; } }
    if (best) { valgt = best; $("be-sok").value = ""; oppdater(); }
  });
  $("be-sok").addEventListener("change", () => {
    const m = $("be-sok").value.trim().match(/^([A-Za-z]{1,2})\s*-?\s*(\d{1,3})$|^(\d{1,3})\s*-?\s*([A-Za-z]{1,2})$/);
    if (!m) return;
    const sym = (m[1] || m[4]), a = Number(m[2] || m[3]);
    const x = N.find((y) => y.sym.toLowerCase() === sym.toLowerCase() && y.a === a);
    if (x) { valgt = x; oppdater(); } else $("be-nuk").textContent = "finnes ikke i dataene";
  });
  $("be-reak").addEventListener("input", oppdater);
  oppdater();
})();
