// Radioaktivt henfall: Hver kjerne har samme sannsynlighet for å henfalle i et lite tidsrom dt, p = 1 − 2^(−dt/T),
// uansett hvor lenge den har eksistert. I gjennomsnitt er da N = N₀ · (1/2)^(t/T) igjen, og aktiviteten er A = λN med λ = ln 2 / T.
// Terningmodellen: En terning som viser seks, «henfaller» og tas ut. p = 1/6 per kast, så (5/6)^n = 1/2 gir T = ln 2 / ln(6/5) ≈ 3,8 kast.
// Halveringstidene er fra IAEA LiveChart (se bygg/kjernedata.py).

(function () {
  const $ = Sim.$, komma = Sim.komma;
  const el = $("hf-prove");
  if (!el) return;
  const prove = Sim.lerret(el, tegn), graf = Sim.lerret($("hf-graf"), tegn);

  const KILDER = {
    terning: { navn: "terningene", T: Math.log(2) / Math.log(6 / 5), enhet: "kast", diskret: true },
    rn220: { navn: "²²⁰Rn", T: 55.6, enhet: "s" },
    f18: { navn: "¹⁸F", T: 1.829, enhet: "h" },
    i131: { navn: "¹³¹I", T: 8.025, enhet: "døgn" },
    co60: { navn: "⁶⁰Co", T: 5.271, enhet: "år" },
    cs137: { navn: "¹³⁷Cs", T: 30.08, enhet: "år" },
    ra226: { navn: "²²⁶Ra", T: 1600, enhet: "år" },
    c14: { navn: "¹⁴C", T: 5700, enhet: "år" },
  };
  const ANTALL_HALV = 6;   // simuleringen stopper etter seks halveringstider

  let k, N0, kjerner, blink, t, hist, kastKlokke = 0, sisteBlink = -1e9;
  const naa = () => performance.now() / 1000;

  const tmaks = () => (k.diskret ? 25 : ANTALL_HALV * k.T);
  const igjen = () => hist[hist.length - 1][1];
  const tid = (x) => (k.diskret ? String(Math.round(x)) : Sim.tall(x, 3)) + " " + k.enhet;

  function nullstill() {
    avspiller.stopp();
    k = KILDER[$("hf-kilde").value];
    N0 = Number($("hf-antall").value);
    kjerner = new Uint8Array(N0); blink = new Float64Array(N0).fill(-1e9);
    t = 0; hist = [[0, N0]]; kastKlokke = 0;
    $("hf-steg").textContent = k.diskret ? "Kast én gang" : "Hopp fram én halveringstid";
    oppdater();
  }

  // Lar tiden gå dt (i enheten til kilden). For terningene er dt ett kast.
  function fram(dt) {
    const p = k.diskret ? 1 / 6 : 1 - Math.pow(2, -dt / k.T);
    let n = igjen();
    for (let i = 0; i < N0; i++) if (!kjerner[i] && Math.random() < p) { kjerner[i] = 1; blink[i] = sisteBlink = naa(); n--; }
    t += dt;
    hist.push([t, n]);
  }

  function steg(dtEkte) {
    const tempo = Number($("hf-tempo").value);
    if (k.diskret) {
      kastKlokke += dtEkte * tempo;
      while (kastKlokke >= 0.5 && t < tmaks() && igjen() > 0) { kastKlokke -= 0.5; fram(1); }
    } else {
      // Fire sekunder per halveringstid ved vanlig tempo, delt i små steg
      let rest = Math.min(dtEkte * tempo * k.T / 4, tmaks() - t);
      while (rest > 1e-12) { const d = Math.min(rest, k.T / 200); fram(d); rest -= d; }
    }
    oppdater();
    return t < tmaks() - 1e-9 && igjen() > 0;
  }
  const avspiller = Sim.avspiller({ knapp: $("hf-start"), steg, nullstill, lerret: el });

  function hopp() {
    avspiller.pause();
    if (k.diskret) { if (t < tmaks() && igjen() > 0) fram(1); }
    else { const slutt = Math.min(tmaks(), t + k.T); while (t < slutt - 1e-9) fram(Math.min(k.T / 200, slutt - t)); }
    oppdater();
    blinkLoop();
  }

  // Aktiviteten måles som antall henfall det siste tidsrommet W, delt på W
  function maaltAktivitet() {
    const W = k.diskret ? 3 : k.T / 5;
    if (t < W * 0.999) return null;
    let i = hist.length - 1;
    while (i > 0 && hist[i][0] > t - W + 1e-9) i--;
    return (hist[i][1] - igjen()) / (t - hist[i][0]);
  }

  function oppdater() {
    const n = igjen(), lambda = Math.log(2) / k.T;
    $("hf-t").textContent = tid(t);
    $("hf-n").textContent = String(n);
    $("hf-andel").textContent = komma(100 * n / N0, 1) + " %";
    $("hf-halv").textContent = komma(t / k.T, 2);
    $("hf-teori-n").textContent = komma(N0 * Math.pow(2, -t / k.T), 1);
    const A = maaltAktivitet();
    $("hf-a").textContent = A === null ? "–" : Sim.tall(A, 3) + " per " + (k.diskret ? "kast" : k.enhet);
    $("hf-a-teori").textContent = Sim.tall(lambda * n, 3) + " per " + (k.diskret ? "kast" : k.enhet);
    $("hf-t-ut").textContent = k.diskret ? "T ≈ 3,80 kast" : `T = ${Sim.tall(k.T, 4)} ${k.enhet}`;
    tegn();
  }

  function tegnProve() {
    const l = prove, c = l.ctx, f = l.f;
    l.tom();
    // Rutenett med omtrent samme form som lerretet
    const kol = Math.round(Math.sqrt(N0 * l.b / l.h)), rad = Math.ceil(N0 / kol);
    const rute = Math.min((l.b - 16) / kol, (l.h - 16) / rad), x0 = (l.b - kol * rute) / 2, y0 = (l.h - rad * rute) / 2;
    const r = rute * 0.36, tna = naa();
    for (let i = 0; i < N0; i++) {
      const x = x0 + (i % kol + 0.5) * rute, y = y0 + (Math.floor(i / kol) + 0.5) * rute;
      if (kjerner[i]) {
        c.strokeStyle = f["rute-sterk"]; c.lineWidth = 1;
        c.beginPath(); c.arc(x, y, r * 0.7, 0, 2 * Math.PI); c.stroke();
      } else {
        c.fillStyle = f.f1;
        if (k.diskret) { c.beginPath(); c.roundRect ? c.roundRect(x - r, y - r, 2 * r, 2 * r, r * 0.35) : c.rect(x - r, y - r, 2 * r, 2 * r); c.fill(); }
        else { c.beginPath(); c.arc(x, y, r, 0, 2 * Math.PI); c.fill(); }
      }
      // Kjerner som nettopp har henfalt, lyser opp et øyeblikk
      const alder = tna - blink[i];
      if (alder >= 0 && alder < 0.6) {
        c.strokeStyle = f.f2; c.globalAlpha = 1 - alder / 0.6; c.lineWidth = Math.max(1.5, r * 0.4);
        c.beginPath(); c.arc(x, y, r * (1 + alder * 2), 0, 2 * Math.PI); c.stroke(); c.globalAlpha = 1;
      }
    }
  }

  function tegnGraf() {
    const l = graf, c = l.ctx, f = l.f, ln = $("hf-ln").checked, tm = tmaks();
    l.tom();
    const yv = (n) => (ln ? (n > 0 ? Math.log(n) : null) : n);
    const ymaks = ln ? Math.ceil(Math.log(N0) + 0.5) : N0 * 1.05;
    const { px, py } = Sim.akser(l, { x: [0, tm], y: [0, ymaks], xTekst: "t / " + k.enhet, yTekst: ln ? "ln N" : "N (kjerner igjen)", marg: { v: 52 } });
    // Loddrette linjer ved hele halveringstider
    c.strokeStyle = f["rute-sterk"]; c.setLineDash([3, 4]); c.lineWidth = 1;
    for (let n = 1; n * k.T <= tm + 1e-9; n++) { c.beginPath(); c.moveTo(px(n * k.T), py(0)); c.lineTo(px(n * k.T), py(ymaks)); c.stroke(); }
    c.setLineDash([]);
    if ($("hf-teori").checked) {
      c.strokeStyle = f.blekk; c.lineWidth = 1.5; c.setLineDash([6, 4]); c.beginPath();
      for (let i = 0; i <= 200; i++) { const x = tm * i / 200, y = yv(N0 * Math.pow(2, -x / k.T)); if (y === null) break; i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y)); }
      c.stroke(); c.setLineDash([]);
    }
    c.strokeStyle = f.f1; c.lineWidth = 2.5; c.beginPath();
    let start = true;
    for (const [x, n] of hist) {
      const y = yv(n);
      if (y === null) break;
      if (start) { c.moveTo(px(x), py(y)); start = false; } else c.lineTo(px(x), py(y));
    }
    c.stroke();
  }

  function tegn() { if (!kjerner) return; if (prove.b) tegnProve(); if (graf.b) tegnGraf(); }

  for (const id of ["hf-kilde", "hf-antall"]) $(id).addEventListener("input", nullstill);
  for (const id of ["hf-teori", "hf-ln"]) $(id).addEventListener("input", tegn);
  $("hf-steg").addEventListener("click", hopp);
  $("hf-null").addEventListener("click", nullstill);
  // Blinkene forsvinner av seg selv også når simuleringen står i pause
  let blinker = false;
  function blinkLoop() {
    if (blinker) return;
    blinker = true;
    (function bilde() {
      if (prove.b) tegnProve();
      if (!avspiller.kjorer && naa() - sisteBlink < 0.7) requestAnimationFrame(bilde); else blinker = false;
    })();
  }
  nullstill();
})();
