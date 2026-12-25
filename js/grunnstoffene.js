// Hvor kommer grunnstoffene fra? Fusjon i stjerner fram til jern og nikkel, og nøytroninnfanging videre.
// Fusjon: faste trinn med energien regnet ut fra atommassene (IAEA), Q = Δm·c².
// Nøytroninnfanging: Kjernen fanger et nøytron i gjennomsnitt hvert τ sekund, og henfaller med sin målte halveringstid. Begge er
// tilfeldige (eksponentialfordelte), og det som skjer først, avgjør neste trinn. Er neste isotop ukjent, må kjernen vente på henfall.
// Dataene ligger i nukliddata.js. Nuklider der henfallet fører ut av tabellen, er tatt bort.

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("gd-kart");
  if (!el) return;
  const LANG = 3e15, AAR = 3.156e7;   // lenger halveringstid enn 100 millioner år regnes som stabil når nøytronene er borte
  const D = { 1: [1, -1], 2: [-1, 1], 3: [-2, -2], 5: [0, -1], 6: [-1, 0] };
  const FARGE = { 1: "#3f7fd0", 2: "#c8508c", 3: "#c79212", 4: "#7a8087", 5: "#7a8087", 6: "#7a8087" };
  const N = new Map(), nk = (z, n) => z * 200 + n;
  NUKLIDDATA.forEach((s, i) => { for (const x of s.split(" ")) { const [n, m, t] = x.split(":"); N.set(nk(i + 1, +n), { z: i + 1, n: +n, m: +m, t: m === "0" ? Infinity : +t }); } });
  for (let endret = true; endret;) { endret = false; for (const [k, u] of N) { if (!D[u.m] || u.t > LANG) continue; const [dz, dn] = D[u.m]; if (!N.has(nk(u.z + dz, u.n + dn))) { N.delete(k); endret = true; } } }
  const hent = (z, n) => N.get(nk(z, n)), sym = (z) => (GRUNNSTOFFNAVN[z - 1] || ["?"])[0], navn = (z) => (GRUNNSTOFFNAVN[z - 1] || ["", "ukjent"])[1];
  const HEV = "⁰¹²³⁴⁵⁶⁷⁸⁹", hev = (a) => String(a).split("").map((x) => HEV[x]).join("");

  // [Z, N, Q i MeV, hva som skjer]
  const TRINN = [
    [1, 0, 0, "Hydrogen fra like etter Big Bang"],
    [2, 2, 26.73, "4 ¹H → ⁴He. Skjer i alle stjerner på hovedserien, rundt 15 millioner K i sola"],
    [6, 6, 7.27, "3 ⁴He → ¹²C. Skjer i røde kjemper, rundt 100 millioner K"],
    [8, 8, 7.16, "¹²C + ⁴He → ¹⁶O. Her stopper stjerner som sola"],
    [10, 10, 4.73, "¹⁶O + ⁴He → ²⁰Ne. Krever en stjerne med mer enn 8 solmasser"],
    [12, 12, 9.32, "²⁰Ne + ⁴He → ²⁴Mg. Over 1 milliard K"],
    [14, 14, 9.98, "²⁴Mg + ⁴He → ²⁸Si"],
    [16, 16, 6.95, "²⁸Si + ⁴He → ³²S. Nær 3 milliarder K, de siste dagene stjerna lever"],
    [18, 18, 6.64, "³²S + ⁴He → ³⁶Ar"], [20, 20, 7.04, "³⁶Ar + ⁴He → ⁴⁰Ca"], [22, 22, 5.13, "⁴⁰Ca + ⁴He → ⁴⁴Ti"], [24, 24, 7.70, "⁴⁴Ti + ⁴He → ⁴⁸Cr"], [26, 26, 7.94, "⁴⁸Cr + ⁴He → ⁵²Fe"],
    [28, 28, 8.00, "⁵²Fe + ⁴He → ⁵⁶Ni. Nå gir ikke fusjon mer energi, og kjernen i stjerna kollapser"],
    [27, 29, 2.13, "⁵⁶Ni → ⁵⁶Co. Beta-pluss eller elektroninnfanging, halveringstid 6,1 døgn"],
    [26, 30, 4.57, "⁵⁶Co → ⁵⁶Fe. Halveringstid 77 døgn. Jern-56 er stabilt"],
  ];
  let modus, tau, z = 1, n = 0, sti = [], tid = 0, fanget = 0, nMaks, hendelse = "", ferdig = false, ro = 0, noytroner = true, trinn = 0, Q = 0, funnet = new Set();
  const ls = Sim.lerret(el, tegnKart), lz = Sim.lerret($("gd-naer"), tegnNaer);

  const tidtekst = (s) => (!isFinite(s) ? "stabil" : s < 1e-3 ? Sim.tall(s * 1e6, 2) + " µs" : s < 1 ? Sim.tall(s * 1e3, 2) + " ms" : s < 100 ? Sim.tall(s, 2) + " s" : s < 6000 ? Sim.tall(s / 60, 2) + " min" : s < 86400 * 2 ? Sim.tall(s / 3600, 2) + " h" : s < AAR * 2 ? Sim.tall(s / 86400, 2) + " døgn" : Sim.tall(s / AAR, 2) + " år");
  function les() {
    modus = $("gd-modus").value; tau = 10 ** Sim.verdi("gd-tau", (x) => tidtekst(10 ** x)); nMaks = Sim.verdi("gd-n", (x) => komma(x));
    for (const id of ["gd-rad-tau", "gd-rad-n"]) $(id).hidden = modus === "fusjon"; $("gd-stopp").style.display = modus === "fusjon" ? "none" : "";
  }
  function nullstill() {
    ferdig = false; noytroner = true; tid = fanget = trinn = Q = ro = 0; [z, n] = modus === "fusjon" ? [1, 0] : [26, 30]; sti = [[z, n]];
    hendelse = modus === "fusjon" ? TRINN[0][3] : "Starter med jern-56"; tegn();
  }
  const eksp = (m) => -Math.log(1 - Math.random()) * m;
  function neste() {
    if (modus === "fusjon") {
      if (++trinn >= TRINN.length) { trinn = TRINN.length - 1; ferdig = true; return; }
      [z, n] = TRINN[trinn]; Q = TRINN[trinn][2]; hendelse = TRINN[trinn][3]; sti.push([z, n]); funnet.add(nk(z, n)); if (trinn === TRINN.length - 1) ferdig = true; return;
    }
    if (fanget >= nMaks) noytroner = false;
    const u = hent(z, n), v = hent(z, n + 1), kan = noytroner && v && v.m !== 5, ti = kan ? eksp(tau) : Infinity, td = u.t === Infinity || (!noytroner && u.t > LANG) ? Infinity : eksp(u.t / Math.LN2);
    if (ti === Infinity && td === Infinity) { ferdig = true; funnet.add(nk(z, n)); hendelse = "Ferdig: " + navn(z) + "-" + (z + n) + (u.t === Infinity ? ", som er stabilt" : ", med halveringstid " + tidtekst(u.t)); return; }
    if (ti < td) { tid += ti; n++; fanget++; hendelse = "Fanger et nøytron: " + navn(z) + "-" + (z + n); }
    else {
      tid += td; if (u.m === 4) { ferdig = true; hendelse = navn(z)[0].toUpperCase() + navn(z).slice(1) + "-" + (z + n) + " er så tung at kjernen deler seg i to (fisjon)"; return; }
      const [dz, dn] = D[u.m]; z += dz; n += dn; hendelse = { 1: "Beta-minus: et nøytron blir til et proton", 2: "Beta-pluss: et proton blir til et nøytron", 3: "Alfahenfall: sender ut en heliumkjerne", 5: "Sender ut et nøytron", 6: "Sender ut et proton" }[u.m];
    }
    sti.push([z, n]); const w = hent(z, n); if (w && w.t > LANG) funnet.add(nk(z, n));
  }
  function steg(dt) {
    ro += dt; const fart = modus === "fusjon" ? 1.6 : 1 / Number($("gd-fart").value);
    while (ro > fart && !ferdig) { ro -= fart; neste(); } tegn(); return !ferdig;
  }
  const avspiller = Sim.avspiller({ knapp: $("gd-start"), steg, nullstill, lerret: el });
  const tegn = () => { tegnKart(); tegnNaer(); tall(); };

  function tegnKart() {
    if (!ls.b) return;
    const c = ls.ctx, f = ls.f; ls.tom();
    const { px, py } = Sim.akser(ls, { x: [0, 165], y: [0, 102], xTekst: "nøytroner N", yTekst: "protoner Z", marg: { v: 40, o: 12 }, xSteg: 20, ySteg: 20 }), s = Math.max(1.3, px(1) - px(0)), sy = Math.max(1.3, py(0) - py(1));
    for (const u of N.values()) { c.fillStyle = u.t > LANG ? f.blekk : FARGE[u.m]; c.globalAlpha = u.t > LANG ? 1 : 0.42; c.fillRect(px(u.n) - s / 2, py(u.z) - sy / 2, s, sy); }
    c.globalAlpha = 1;
    c.strokeStyle = f.papir; c.lineWidth = 5; const vei = () => { c.beginPath(); sti.forEach(([a, b], i) => (i ? c.lineTo(px(b), py(a)) : c.moveTo(px(b), py(a)))); c.stroke(); }; c.lineJoin = "round"; vei(); c.strokeStyle = f.f1; c.lineWidth = 2.4; vei();
    c.font = "600 12px " + Sim.SANS; c.fillStyle = f.blekk; c.textAlign = "right"; c.textBaseline = "bottom";
    for (const [zz, nn, t] of [[26, 26, "Fe"], [50, 60, "Sn"], [82, 104, "Pb"], [92, 130, "U"]]) c.fillText(t, px(nn) - 12, py(zz) - 3);
    c.fillStyle = f.f1; c.strokeStyle = f.papir; c.lineWidth = 2; c.beginPath(); c.arc(px(n), py(z), 6.5, 0, 7); c.fill(); c.stroke();
  }
  function tegnNaer() {
    if (!lz.b) return;
    const c = lz.ctx, f = lz.f, b = lz.b, h = lz.h; lz.tom();
    const kol = b < 420 ? 7 : 9, a = b / kol, rad = Math.floor(h / (a * 0.78)) | 1, ch = h / rad;
    for (let r = 0; r < rad; r++) for (let k = 0; k < kol; k++) {
      const zz = z + (rad - 1) / 2 - r, nn = n + k - (kol - 1) / 2, u = zz > 0 && nn >= 0 ? hent(zz, nn) : null, x = k * a, y = r * ch; if (!u) continue;
      const st = u.t > LANG; c.fillStyle = st ? "#16213a" : FARGE[u.m]; c.globalAlpha = st ? 1 : 0.92; c.fillRect(x + 1.5, y + 1.5, a - 3, ch - 3); c.globalAlpha = 1; if (st) { c.strokeStyle = "#8b98b5"; c.lineWidth = 1; c.strokeRect(x + 2, y + 2, a - 4, ch - 4); }
      c.fillStyle = "#ffffff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "600 " + Math.min(17, a * 0.27) + "px " + Sim.SANS; c.fillText(hev(zz + nn) + sym(zz), x + a / 2, y + ch * 0.38);
      const fs = Math.max(9.2, Math.min(12, a * 0.165)); c.font = fs + "px " + Sim.SANS; const t = u.t === Infinity ? "stabil" : tidtekst(u.t).replace(/ · 10.*/, "").length < 9 ? tidtekst(u.t) : ""; if (t && c.measureText(t).width < a - 5) c.fillText(t, x + a / 2, y + ch * 0.74);
    }
    c.strokeStyle = f.papir; c.lineWidth = 7; const x = (kol - 1) / 2 * a, y = (rad - 1) / 2 * ch; c.strokeRect(x + 1, y + 1, a - 2, ch - 2); c.strokeStyle = f.f1; c.lineWidth = 4; c.strokeRect(x + 1, y + 1, a - 2, ch - 2);
  }
  function tall() {
    const u = hent(z, n); $("gd-kjerne").textContent = navn(z) + "-" + (z + n); $("gd-hl").textContent = u ? (u.t === Infinity ? "stabil" : tidtekst(u.t)) : "–"; $("gd-hendelse").textContent = hendelse;
    $("gd-tid-navn").textContent = modus === "fusjon" ? "energi frigjort i trinnet" : "tid gått"; $("gd-tid").textContent = modus === "fusjon" ? (Q ? komma(Q, 2) + " MeV" : "–") : tid ? tidtekst(tid) : "0 s";
    $("gd-ant-navn").textContent = modus === "fusjon" ? "energi per nukleon" : "nøytroner fanget"; $("gd-ant").textContent = modus === "fusjon" ? (Q ? komma(Q / (z + n), 2) + " MeV" : "–") : komma(fanget);
    const g = [...new Set([...funnet].map((k) => Math.floor(k / 200)))].sort((a, b) => a - b); $("gd-funnet").textContent = g.length ? g.length + ": " + g.map(sym).join(", ") : "ingen ennå";
    $("gd-stopp").disabled = !noytroner || ferdig;
  }
  $("gd-modus").addEventListener("input", () => { avspiller.stopp(); les(); nullstill(); });
  for (const id of ["gd-tau", "gd-n"]) $(id).addEventListener("input", () => { les(); });
  $("gd-stopp").addEventListener("click", () => { noytroner = false; tall(); });
  $("gd-steg").addEventListener("click", () => { avspiller.pause(); if (!ferdig) neste(); tegn(); });
  $("gd-nullstill").addEventListener("click", () => { avspiller.stopp(); funnet = new Set(); nullstill(); });
  les(); nullstill();
})();
