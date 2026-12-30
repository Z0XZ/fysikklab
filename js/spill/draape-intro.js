// Siste dråpe: introen som spilles første gang noen åpner spillet, avslutningen når Nordlys er reparert (HJEM), og tegningen av moderskipet Nordlys.
// Fire scener på én tidslinje: reisen, treffet, Dråpen kobler fra, og månen. Den siste scenen er det første brettet, så spillet begynner der introen slutter.
// En ny scene er en ny linje i SCENER og en gren i tegn(). HJEM er slutten på Fysikk 1 og SORLYS slutten på Fysikk 2. FYRET og SIGNALET er sluttene på kapittel 3 og 4.
// Introfilmen (film/draape-intro.mp4, laget med bygg/blender/film_intro.py) vises i stedet for de tre første scenene, «Nordlys flyr» (film/draape-hjem.mp4, film_hjem.py) i stedet for scenene i HJEM, og sluttfilmen (film/draape-sorlys.mp4, film_sorlys.py) i stedet for scenene i SORLYS. Sluttene på kapittel 3 og 4 er film/draape-fyret.mp4 (film_fyret.py) og film/draape-signalet.mp4 (film_signalet.py). Kommer filmen ikke fram, eller vil eleven ha lite bevegelse, brukes scenene her.
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const SCENER = [
    { fra: 0, tekst: "Nordlys er på vei hjem etter tre år i rommet." },
    { fra: 6, tekst: "En meteoritt slår hull i skroget. Nesten alt drivstoffet lekker ut." },
    { fra: 13, tekst: "Bare det lille landingsfartøyet Dråpen kan fly. Du er piloten." },
    { fra: 20, tekst: "På månen under dere ligger et gammelt lager. Tanken din er nesten tom, så hver dråpe teller. Samle så mange stjerner og krystaller du kan." },
  ];
  const HJEM = [
    { fra: 0, tekst: "Plata tetter hullet. Pumpa og den nye tanken er på plass, og Dråpen er om bord." },
    { fra: 6.5, tekst: "Motoren starter. Nordlys kan fly igjen, takket være deg." },
    { fra: 13.5, tekst: "På vei hjem fanger radioen opp tre korte pip og ett ord: «Sørlys»." },
  ];
  const SORLYS = [
    { fra: 0, tekst: "Lysene om bord i Sørlys er tent igjen, vindu etter vindu." },
    { fra: 6.5, tekst: "Nordlys legger seg ved siden av. Mannskapet på Sørlys har ikke sett et annet skip på fjorten år." },
    { fra: 14.5, tekst: "Nå setter vi kursen hjem, to skip side om side. Dråpen flyr først. Takk for turen, pilot." },
  ];
  const FYRET = [
    { fra: 0, tekst: "Kabelen er trukket, og festene er boret. Fyret står klart på toppen av fjellet." },
    { fra: 6, tekst: "I kveld er det kokkens tur til å bestemme. Først et klikk. Så feier en lang stripe av lys ut mellom stjernene." },
    { fra: 14, tekst: "Nå kan alle som er der ute, finne en vei." },
  ];
  const SIGNALET = [
    { fra: 0, tekst: "Fyret sender alltid den samme beskjeden. Tre korte, én lang." },
    { fra: 7, tekst: "Selv lyset bruker lang tid der ute. Så, tidlig en morgen, kommer det et svar." },
    { fra: 14.5, tekst: "Det er ikke et skip vi kjenner. Men de har sett lyset, og de er på vei hit." },
  ];
  const TITTEL = new Map([[FYRET, "Fyret <span>er tent</span>"], [SIGNALET, "Noen <span>svarer</span>"], [SCENER, "Siste <span>dråpe</span>"], [HJEM, "Nordlys <span>flyr!</span>"], [SORLYS, "Sørlys <span>svarer</span>"]]);
  const VIDEO = new Map([[FYRET, ["draape-fyret", "Animasjon: Dråpen lander ved et mørkt fyrtårn på en fjelltopp. En astronaut med kokkelue drar ned en stor bryter. Lykta tennes, og lysstrålen feier over fjellene og ut i rommet. Teksten som leses, står i bildet."]], [SIGNALET, ["draape-signalet", "Animasjon: Fyret blinker tre korte og én lang ut i rommet. Langt borte svarer et grønnblått lys med det samme signalet, og et rundt, ukjent skip kommer fram fra mørket. Teksten som leses, står i bildet."]], [SCENER, ["draape-intro", "Animasjon: Romskipet Nordlys blir truffet av en meteoritt, og det lille landingsfartøyet Dråpen flyr mot månen. Teksten som leses, står i bildet."],], [HJEM, ["draape-hjem", "Animasjon: Titanplata sveises fast på Nordlys, og Dråpen kommer om bord med det siste drivstoffet. Motoren tenner, og Nordlys flyr. Til slutt fanger radioen opp tre pip og ordet Sørlys. Teksten som leses, står i bildet."]], [SORLYS, ["draape-sorlys", "Animasjon: Lysene tennes i romskipet Sørlys. Mannskapene fra Sørlys og Nordlys møtes i rommet, og de to skipene flyr hjem sammen med Dråpen først. Teksten som leses, står i bildet."]]]);
  const mykt = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

  // Nordlys sett fra siden, 100 m langt med nesa mot høyre og sentrum i (0, 0). Tegnes i meter med y oppover.
  // o: { tid, motor (0–1), lys (0–1), hull (sann når skroget er skadet), luke (0–1) }
  function nordlys({ c, flekk }, x, y, vinkel, o) {
    c.save(); c.translate(x, y); c.rotate(vinkel); c.lineJoin = "round"; const boks = (a, b, l, h, r) => { c.beginPath(); c.roundRect(a, b, l, h, r); };
    if (o.motor > 0) { c.globalCompositeOperation = "lighter"; for (const m of [-6.5, 6.5]) { const L = (30 + 3 * Math.sin(o.tid * 31 + m)) * o.motor, g = c.createLinearGradient(-51, 0, -51 - L, 0); g.addColorStop(0, "rgb(190 235 255 / .95)"); g.addColorStop(0.3, "rgb(80 160 255 / .6)"); g.addColorStop(1, "rgb(60 100 255 / 0)"); c.fillStyle = g; c.beginPath(); c.moveTo(-51, m + 2.8); c.quadraticCurveTo(-60, m + 3.4, -51 - L, m); c.quadraticCurveTo(-60, m - 3.4, -51, m - 2.8); c.fill(); c.globalAlpha = 0.7 * o.motor; c.drawImage(flekk("90 160 255"), -66, m - 14, 28, 28); c.globalAlpha = 1; } c.globalCompositeOperation = "source-over"; }
    const S = o.sorlys, metall = (a, b) => { const g = c.createLinearGradient(0, b, 0, a); (S ? ["#fff2e4", "#c0a592", "#4e3c40"] : ["#f4f7ff", "#a9b4d2", "#3c4566"]).forEach((f, i) => g.addColorStop([0, 0.4, 1][i], f)); return g; };
    if (S) for (const m of [-1, 1]) { c.strokeStyle = "#2b3048"; c.lineWidth = 1; c.beginPath(); c.moveTo(27, m * 8); c.lineTo(27, m * 37); c.stroke(); c.fillStyle = "#16264f"; c.fillRect(20.5, m * 27 - 10, 13, 20); c.strokeStyle = "#a4916f"; c.lineWidth = 0.4; c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(20.5, m * 27 - 10 + 4 * i); c.lineTo(33.5, m * 27 - 10 + 4 * i); } for (const x of [20.5, 24.8, 29.2, 33.5]) { c.moveTo(x, m * 27 - 10); c.lineTo(x, m * 27 + 10); } c.stroke(); }   // solvingene
    c.strokeStyle = "#0b1024"; c.lineWidth = 0.6;
    for (const m of [-6.5, 6.5]) { c.fillStyle = "#3a4262"; c.beginPath(); c.moveTo(-44, m + 2); c.lineTo(-51, m + 3.4); c.lineTo(-51, m - 3.4); c.lineTo(-44, m - 2); c.fill(); c.stroke(); }
    c.fillStyle = S ? "#a83a28" : "#2c5fb8"; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(-40, m * 9); c.lineTo(-47, m * 21); c.lineTo(-33, m * 21); c.lineTo(-20, m * 10); c.fill(); c.stroke(); }   // finnene
    c.fillStyle = metall(-11.5, 11.5); c.beginPath(); c.moveTo(-45, 10); c.lineTo(18, 11.5); c.quadraticCurveTo(42, 10, 51, 0); c.quadraticCurveTo(42, -10, 18, -11.5); c.lineTo(-45, -10); c.quadraticCurveTo(-48, 0, -45, 10); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); const n = c.createLinearGradient(-45, 0, 40, 0); for (const [i, f] of (S ? ["#ffb45a", "#ff5a5a", "#ff5ab4", "#b45aff"] : ["#1fd39a", "#36e0ff", "#5a7bff", "#b45aff"]).entries()) n.addColorStop(i / 3, f); c.fillStyle = n; if (S) c.globalAlpha = 0.12 + 0.88 * o.lys; c.fillRect(-50, -5.6, 105, 1.8); c.globalAlpha = 1; c.fillStyle = "rgb(10 15 35 / .22)"; for (const a of [-30, -12, 8, 26]) c.fillRect(a, -13, 0.35, 26); c.restore();
    c.fillStyle = "#6e7a9c"; boks(-16, 11, 24, 4.5, 2); c.fill(); c.stroke();   // broa
    for (let i = 0; i < 6; i++) { c.fillStyle = `rgb(255 225 150 / ${0.12 + 0.88 * o.lys})`; c.fillRect(-13.5 + i * 3.4, 12.4, 2.2, 1.6); }
    for (let i = 0; i < 15; i++) { c.fillStyle = `rgb(255 225 150 / ${0.12 + 0.88 * o.lys * (i % 4 === 3 ? 0.3 : 1)})`; c.beginPath(); c.arc(-39 + i * 4.6, 3.4, 0.95, 0, TAU); c.fill(); }
    c.fillStyle = "#123064"; c.beginPath(); c.moveTo(36, 5.8); c.quadraticCurveTo(43, 4, 46.5, 0.6); c.lineTo(35, 1); c.closePath(); c.fill(); c.stroke();
    c.save(); c.scale(1, -1); c.fillStyle = "#1b2550"; c.font = "800 italic 5.2px system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(S ? "SØRLYS" : "NORDLYS", 8, 0.6); c.restore();
    c.fillStyle = "#080d1e"; boks(-15, -11.7, 20, 5, 0.8); c.fill(); c.stroke(); c.fillStyle = "#ffcd5a"; for (const m of [-15, 5 - 1]) c.fillRect(m, -11.7, 1, 1);   // luka til hangaren
    c.fillStyle = "#525c7c"; const L = 10 * (1 - (o.luke || 0)); c.fillRect(-15, -11.6, L, 4.8); c.fillRect(5 - L, -11.6, L, 4.8);
    if (o.hull) { c.fillStyle = "#070a16"; c.beginPath(); for (let i = 0; i < 11; i++) { const a = (i * TAU) / 11, r = i % 2 ? 1.9 : 3.3; c.lineTo(-24 + r * Math.cos(a), 6.4 + r * Math.sin(a)); } c.fill(); c.lineWidth = 0.4; c.strokeStyle = "#ff8a4a"; c.stroke(); }
    c.restore();
  }

  // o: { T (tegningen), start(), ferdig(), full() }. start() kalles fra siste scene, ferdig() når introen hoppes over.
  function lag(o) {
    const { T } = o, G = T.tegner, { c, flekk } = G, $ = (id) => document.getElementById(id); let t = 0, vist = -1, truffet = false, rolig = false, film = SCENER;
    const scene = () => film.reduce((n, s, i) => (t >= s.fra ? i : n), 0);
    function vis() { const n = scene(), siste = film.length - 1, slutt = film !== SCENER; if (n === vist) return; vist = n; const e = $("rs-intro-tekst"); e.textContent = film[n].tekst; e.style.animation = "none"; void e.offsetWidth; e.style.animation = ""; $("rs-intro-tittel").hidden = n < siste; $("rs-intro-tittel").innerHTML = TITTEL.get(film); $("rs-intro-videre").innerHTML = n < siste ? "Videre <kbd>mellomrom</kbd>" : `${slutt ? "Til stjernekartet" : "Start oppdraget"} <kbd>mellomrom</kbd>`; $("rs-intro-hopp").hidden = slutt && n === siste; $("rs-intro-hopp").textContent = n < siste ? "Hopp over" : "Til menyen"; }
    function begynn(r, navn) { film = { hjem: HJEM, sorlys: SORLYS, fyret: FYRET, signalet: SIGNALET }[navn] || SCENER; t = 0; vist = -1; truffet = false; rolig = r; velgVideo(); visFilm(!r && VIDEO.has(film) && !virkerIkke[VIDEO.get(film)[0]]); T.partikler = []; T.ringer = []; T.rist = T.glimt = 0; T.forskyv = 0; vis(); if (iFilm) { $("rs-film-spill").focus({ preventScroll: true }); spill(); } else $("rs-intro-videre").focus({ preventScroll: true }); }
    // Filmen. Nettleseren lar den ofte ikke starte med lyd før eleven har trykket. Da står plakaten og venter på knappen.
    const video = $("rs-film-video"); let iFilm = false, lastet = "draape-intro"; const virkerIkke = {};
    function velgVideo() { const [id, om] = VIDEO.get(film) || []; if (!id || id === lastet) return; lastet = id; const q = video.querySelector("source"), sti = q.src.replace(/[^/]*$/, ""); q.src = `${sti}${id}.mp4`; video.poster = `${sti}${id}.webp`; video.setAttribute("aria-label", om); video.load(); }
    function visFilm(paa) { iFilm = paa; $("rs-film").hidden = !paa; $("rs-intro").classList.toggle("bak-film", paa); if (!paa) video.pause(); else if (video.readyState) video.currentTime = 0; }
    const spill = () => { const p = video.play(); if (p) p.catch(() => {}); };
    const veksle = () => { if (!iFilm) return; if (video.paused) { if (video.currentTime < 0.1) o.full(); spill(); } else video.pause(); };
    function etterFilm() { if (!iFilm) return; visFilm(false); t = film[film.length - 1].fra; vis(); $("rs-intro-videre").focus({ preventScroll: true }); }
    for (const n of ["play", "pause"]) video.addEventListener(n, () => { $("rs-film-spill").classList.toggle("spiller", !video.paused); $("rs-film-spill").setAttribute("aria-label", video.paused ? "Spill av filmen" : "Sett filmen på pause"); });
    video.addEventListener("ended", etterFilm); $("rs-film-spill").onclick = veksle; $("rs-film-hopp").onclick = etterFilm;
    video.querySelector("source").addEventListener("error", () => { virkerIkke[lastet] = true; if (iFilm) { visFilm(false); t = 0; $("rs-intro-videre").focus({ preventScroll: true }); } });
    $("rs-film-lyd").onclick = () => { video.muted = !video.muted; $("rs-film-lyd").textContent = video.muted ? "Lyd på" : "Lyd av"; };
    const stopp = () => { if (iFilm) visFilm(false); };
    const videre = (tast) => { if (iFilm) { if (tast === "ArrowRight") etterFilm(); else veksle(); return; } const n = scene(); if (n === film.length - 1) { (film === SCENER ? o.start : o.ferdig)(); return; } t = film[n + 1].fra; if (film !== SCENER || n + 1 !== 1) { T.partikler = []; T.ringer = []; } vis(); };
    $("rs-intro-videre").onclick = videre; $("rs-intro-hopp").onclick = o.ferdig;

    function tegn(dt, s) {
      if (iFilm) return;
      if (film === HJEM) { tegnHjem(dt); return; } if (film === SORLYS) { tegnSorlys(dt); return; } if (film === FYRET || film === SIGNALET) { tegnFyret(dt); return; }
      // Med redusert bevegelse står bildene stille, og eleven går videre selv
      if (!rolig) t = Math.min(t + dt, 60); vis(); const n = scene(), q = rolig ? [3, 9, 17, 30][n] : t;
      if (n === SCENER.length - 1) {   // det første brettet, med kameraet på vei ned mot skipet
        const u = mykt(20, 27, q); T.kam = { x: 0, y: 150 - 78 * u, h: 80 + 92 * u }; T.tegn({ s, rolig: true, gass: false }); svart(1 - mykt(20, 21.2, q)); return;
      }
      G.skjerm(); const g = c.createLinearGradient(0, 0, T.b, T.h); g.addColorStop(0, "#030612"); g.addColorStop(0.6, "#0a1433"); g.addColorStop(1, "#1a1846"); c.fillStyle = g; c.fillRect(0, 0, T.b, T.h);
      c.globalCompositeOperation = "lighter"; for (const [x, y, r, f, a] of [[0.2, 0.2, 0.7, "40 200 150", 0.16], [0.42, 0.1, 0.6, "60 120 255", 0.2], [0.85, 0.75, 0.8, "150 70 220", 0.2]]) { const R = r * T.h; c.globalAlpha = a; c.drawImage(flekk(f), x * T.b - q * 3 - 1.6 * R, y * T.h - R, 3.2 * R, 2 * R); }
      const fart = q < 7.4 ? q : 7.4 + (q - 7.4) * 0.15; for (let i = 0; i < 170; i++) { const z = 0.25 + 0.75 * G.tilf(i + 7), x = (((G.tilf(i) * T.b * 1.1 - fart * 34 * z) % (T.b * 1.1)) + T.b * 1.1) % (T.b * 1.1); c.globalAlpha = 0.35 + 0.6 * z; c.fillStyle = "#fff"; c.fillRect(x, G.tilf(i + 300) * T.h, (q < 7.4 ? 1 + 5 * z : 1.6) * z, 1.6 * z); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      maane(T.b * 0.87, T.h * (1.02 - 0.09 * mykt(0, 20, q)), T.h * (0.34 + 0.12 * mykt(8, 20, q)));
      // Kameraet: rolig ved siden av skipet, så nærmere når Dråpen kobler fra
      const naer = mykt(13, 15, q); T.kam = { x: 6 - 7 * naer + (1 - mykt(0, 5, q)) * 26, y: 4 - 25 * naer, h: Math.max(105 - 43 * naer, (108 * T.h) / T.b) }; if (T.rist > 0 && !rolig) { T.kam.x += (Math.random() - 0.5) * 6 * T.rist ** 2; T.kam.y += (Math.random() - 0.5) * 6 * T.rist ** 2; }
      G.iMeter(); const skadet = q >= 7.4, lys = !skadet ? 1 : q < 10 ? (Math.sin(q * 37) > 0 ? 0.7 : 0.1) : 0.25, helling = -0.05 * mykt(7.4, 13, q), dy = -2.5 * mykt(7.4, 13, q);
      if (skadet && n === 1 && !rolig && !truffet) { truffet = true; T.rist = 1; T.glimt = 1; T.ringer.push({ x: -24, y: 6, t: 0 }); for (let i = 0; i < 110; i++) { const a = Math.random() * TAU, v = 5 + 32 * Math.random() ** 2; T.partikkel({ x: -24, y: 7, vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v, liv: 0.6 + 1.4 * Math.random(), r: 1 + 1.6 * Math.random(), brems: 0.8, type: i % 5 ? "ild" : "vrak", vinkel: a, spinn: 8 }); } }
      if (skadet && !rolig) for (let i = 0; i < Math.round(dt * 95 * (1 - 0.75 * mykt(9, 18, q)) + Math.random()); i++) T.partikkel({ x: -24, y: 7 + dy, vx: -3 + 5 * (Math.random() - 0.5), vy: 11 + 9 * Math.random(), liv: 1.6 + 1.8 * Math.random(), r: 0.6 + 0.9 * Math.random(), brems: 0.35, type: "gull" });   // drivstoffet
      const D = q >= 14, ned = D ? mykt(14.3, 16.6, q) : 0, bort = mykt(16.4, 20, q);
      if (D && ned < 1) G.skip(-5 + 0.2 * ned, -13 + dy - 13 * ned, 0, false);
      G.iMeter(); nordlys(G, 0, dy, helling, { tid: q, motor: skadet ? 0 : 1, lys, hull: skadet, luke: mykt(13, 14.3, q) });
      if (D && ned >= 1) G.skip(-5 + 38 * bort ** 2, -26 + dy - 9 * Math.sin(bort * 2.2) - 12 * bort ** 2, 60 * mykt(16.6, 17.6, q), "vis");
      if (q < 7.4 && q > 6.2) { const u = (q - 6.2) / 1.2, x = 62 - 86 * u, y = 70 - 63 * u; G.iMeter(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 16; i++) { c.globalAlpha = 0.6 * (1 - i / 16); const r = 6 - 0.3 * i; c.drawImage(flekk(i < 5 ? "255 220 150" : "255 120 50"), x + i * 2 - r, y + i * 1.46 - r, 2 * r, 2 * r); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.fillStyle = "#6b5a55"; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9 + u * 5, r = 1.7 + 0.8 * G.tilf(i + 3); c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.fill(); }
      G.partikler(); G.skjerm(); if (T.glimt > 0) { c.fillStyle = `rgb(255 236 200 / ${0.6 * T.glimt})`; c.fillRect(0, 0, T.b, T.h); }
      svart(Math.max(1 - mykt(0, 1.2, q), mykt(19.2, 20, q)));
    }
    // Dråpen legger til, motoren starter, og Nordlys drar. Til slutt kommer signalet fra Sørlys.
    function tegnHjem(dt) {
      if (!rolig) t = Math.min(t + dt, 60); vis(); const n = scene(), q = rolig ? [5, 10, 18][n] : t, paa = mykt(6.5, 8, q), inn = mykt(0.5, 4.5, q), vei = q < 7 ? 0 : (q - 7) ** 2 * 0.9 - Math.max(0, q - 14) ** 2 * 0.9;
      G.skjerm(); const g = c.createLinearGradient(0, 0, T.b, T.h); g.addColorStop(0, "#040818"); g.addColorStop(0.6, "#0d1c44"); g.addColorStop(1, "#2a1c50"); c.fillStyle = g; c.fillRect(0, 0, T.b, T.h);
      c.globalCompositeOperation = "lighter"; for (const [x, y, r, f, a] of [[0.25, 0.2, 0.8, "40 220 160", 0.22], [0.55, 0.1, 0.7, "60 140 255", 0.24], [0.85, 0.7, 0.8, "190 90 220", 0.2]]) { const R = r * T.h; c.globalAlpha = a; c.drawImage(flekk(f), x * T.b - 1.6 * R, y * T.h - R, 3.2 * R, 2 * R); }
      const fart = mykt(7, 13, q); for (let i = 0; i < 170; i++) { const z = 0.25 + 0.75 * G.tilf(i + 7), B = T.b * 1.1, x = (((G.tilf(i) * B - (q * 6 + vei * 9) * z) % B) + B) % B; c.globalAlpha = 0.35 + 0.6 * z; c.fillStyle = "#fff"; c.fillRect(x, G.tilf(i + 300) * T.h, (1.6 + 26 * fart * z) * z, 1.6 * z); } c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      maane(T.b * 0.16 - vei * 5, T.h * 0.92, T.h * 0.36);
      const h = Math.max(62 + 50 * mykt(5, 8, q), ((62 + 58 * mykt(5, 8, q)) * T.h) / T.b); T.kam = { x: 4 - 10 * (1 - mykt(4, 7, q)) - 16 * mykt(8, 13, q), y: -14 + 6 * mykt(4, 8, q) - 9 * mykt(13.5, 15.5, q), h }; if (paa > 0 && q < 8.5 && !rolig) T.kam.y += 0.5 * Math.sin(q * 60) * (1 - mykt(7, 8.5, q));
      G.iMeter(); if (inn < 1) G.skip(-5, -45 + 32 * inn, 0, inn < 0.85 ? "vis" : false);
      G.iMeter(); nordlys(G, 0, 0, 0.05 * mykt(8, 12, q), { tid: q, motor: paa, lys: 0.25 + 0.75 * mykt(4.5, 6.5, q), hull: false, luke: 1 - mykt(4.7, 6, q) });
      c.save(); c.rotate(0.05 * mykt(8, 12, q)); c.fillStyle = "#e6ecfb"; c.strokeStyle = "#0b1024"; c.lineWidth = 0.4; c.beginPath(); c.roundRect(-28.5, 3.8, 9, 5.4, 0.7); c.fill(); c.stroke(); c.fillStyle = "#59648a"; for (const a of [-27.4, -20.6]) for (const b of [4.9, 8.1]) c.fillRect(a - 0.35, b - 0.35, 0.7, 0.7); c.restore();   // titanplata
      if (n === 2) { G.skjerm(); const x = T.b * 0.86, y = T.h * 0.2; c.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) { const u = rolig ? 0.25 + i * 0.25 : ((q - 13.5) * 0.45 - i * 0.16) % 1; if (u <= 0) continue; c.globalAlpha = (1 - u) * 0.8; c.strokeStyle = "#ffd166"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, T.h * 0.13 * u, 0, TAU); c.stroke(); } c.globalAlpha = 1; c.drawImage(flekk("255 215 130"), x - 14, y - 14, 28, 28); c.globalCompositeOperation = "source-over"; }
      svart(1 - mykt(0, 1.2, q));
    }
    // Sørlys ligger foran planeten, Nordlys kommer inn ved siden av, og skipene drar hjem med Dråpen først. Vises når filmen ikke kan spilles, eller eleven vil ha lite bevegelse.
    function tegnSorlys(dt) {
      if (!rolig) t = Math.min(t + dt, 60); vis(); const n = scene(), q = rolig ? [6, 13.5, 19][n] : t, inn = mykt(6.5, 11, q), ut = mykt(14.5, 16.5, q), vei = Math.max(0, q - 15.5) ** 2 * 1.1;
      G.skjerm(); const g = c.createLinearGradient(0, 0, T.b, T.h); g.addColorStop(0, "#020810"); g.addColorStop(1, "#0b2a3a"); c.fillStyle = g; c.fillRect(0, 0, T.b, T.h); for (let i = 0; i < 170; i++) { const z = 0.25 + 0.75 * G.tilf(i + 7), B = T.b * 1.1, x = (((G.tilf(i) * B - (q * 4 + vei * 6) * z) % B) + B) % B; c.globalAlpha = 0.35 + 0.6 * z; c.fillStyle = "#fff"; c.fillRect(x, G.tilf(i + 300) * T.h, (1.6 + 22 * mykt(15.5, 20, q) * z) * z, 1.6 * z); } c.globalAlpha = 1;
      const f = DRAAPE_LANDSKAP.foto("vrakplanet"), r = T.h * 0.62, px = T.b * 0.24 - vei * 6, py = T.h * 0.98; if (f) c.drawImage(f, px - r, py - r, 2 * r, 2 * r); else maane(px, py, r * 0.86);
      T.kam = { x: 6 - 8 * inn, y: -14 * inn, h: Math.max(96 + 34 * inn, ((116 + 34 * inn) * T.h) / T.b) }; G.iMeter();
      nordlys(G, 6 - 4 * ut, 18 * inn, 0, { tid: q, motor: ut, lys: Math.min(1, mykt(0.8, 5.5, q) * (q < 5 && Math.sin(q * 23) > 0.6 ? 0.5 : 1)), luke: 0, sorlys: true }); G.iMeter(); if (inn > 0) nordlys(G, -150 + 142 * inn, -27, 0, { tid: q + 2, motor: inn < 1 ? 1 - inn : ut, lys: 1, luke: 0 });
      if (ut > 0) { G.iMeter(); G.skip(-20 + 92 * ut, -4, 90, "vis"); } svart(1 - mykt(0, 1.2, q));
    }
    // Fyret: mørkt, så tent med to stråler som går rundt. I SIGNALET blinker det tre korte og én lang, og så kommer svaret og skipet.
    const SIGNAL = [[0, 0.28], [0.62, 0.9], [1.24, 1.52], [1.9, 3.05]], paaNaa = (u) => u >= 0 && SIGNAL.some(([a, b]) => u % 4.4 >= a && u % 4.4 < b);
    function tegnFyret(dt) {
      if (!rolig) t = Math.min(t + dt, 60); vis(); const n = scene(), S = film === SIGNALET, q = rolig ? (S ? [2, 10, 22] : [3, 12, 18])[n] : t, fjern = S ? mykt(7, 9.5, q) : mykt(14, 17, q), tent = S ? rolig || paaNaa(q - 1) : q > 8, glo = S ? +tent : mykt(8, 10, q);
      G.skjerm(); const g = c.createLinearGradient(0, 0, 0, T.h); g.addColorStop(0, "#03060f"); g.addColorStop(1, "#101c40"); c.fillStyle = g; c.fillRect(0, 0, T.b, T.h); c.fillStyle = "#fff"; for (let i = 0; i < 170; i++) { c.globalAlpha = 0.3 + 0.6 * G.tilf(i + 7); c.fillRect(G.tilf(i) * T.b, G.tilf(i + 300) * T.h, 1.7, 1.7); } c.globalAlpha = 1;
      const H = T.h * (0.8 - 0.62 * fjern), x = T.b * (0.5 - 0.22 * fjern), y = T.h * (0.5 - 0.14 * fjern), ly = y - 0.265 * H, glod = (a, b, r, f, s) => { c.globalAlpha = s; c.drawImage(flekk(f), a - r, b - r, 2 * r, 2 * r); c.globalAlpha = 1; };
      c.save(); c.globalCompositeOperation = "lighter"; if (glo > 0) for (const m of [0, Math.PI]) { const v = (S ? -0.12 : 0.5 * (q - 8)) + m, z = Math.cos(v), l = T.b * Math.abs(z) + 1, r = Math.sign(z) * l, h = l * 0.09 + 6, k = c.createLinearGradient(x, 0, x + r, 0); k.addColorStop(0, `rgb(255 236 170 / ${0.55 * glo})`); k.addColorStop(1, "rgb(255 236 170 / 0)"); c.fillStyle = k; c.beginPath(); c.moveTo(x, ly - 4); c.lineTo(x + r, ly - h - l * 0.05); c.lineTo(x + r, ly + h - l * 0.05); c.lineTo(x, ly + 4); c.fill(); } c.restore();
      const f = DRAAPE_LANDSKAP.foto(tent ? "fyret-lys" : "fyret-mork"); if (f) c.drawImage(f, x - H / 2, y - H / 2, H, H); c.save(); c.globalCompositeOperation = "lighter"; if (glo > 0) { glod(x, ly, H * 0.36, "255 226 150", 0.9 * glo); glod(x, ly, H * 0.13, "255 250 230", glo); }
      if (S && q > 8) { const sx = T.b * 0.8, sy = T.h * 0.3, naer = mykt(14.5, 21, q), r = T.h * (0.004 + 0.13 * naer); if (rolig || paaNaa(q - 10) || naer > 0.3) glod(sx, sy, T.h * (0.07 + 0.2 * naer), "120 235 225", 0.95); c.globalCompositeOperation = "source-over";
        if (naer > 0) { c.globalAlpha = Math.min(1, 3 * naer); c.translate(sx, sy); ukjent(c, r * 2, mykt(16, 21, q)); c.globalAlpha = 1; } }
      c.restore(); svart(1 - mykt(0, 1.2, q));
    }
    const svart = (a) => { if (a > 0.003 && !rolig) { G.skjerm(); c.fillStyle = `rgb(2 4 12 / ${a})`; c.fillRect(0, 0, T.b, T.h); } };
    function maane(x, y, r) {
      c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const g = c.createRadialGradient(x - r * 0.45, y - r * 0.5, r * 0.1, x, y, r * 1.15); g.addColorStop(0, "#e2e6fa"); g.addColorStop(0.5, "#8d94bd"); g.addColorStop(1, "#1f2447"); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
      for (let i = 0; i < 22; i++) { const a = G.tilf(i + 11) * TAU, d = Math.sqrt(G.tilf(i + 50)) * 0.92, q = (0.03 + 0.1 * G.tilf(i + 90) ** 2) * r, kx = x + Math.cos(a) * d * r, ky = y + Math.sin(a) * d * r; c.fillStyle = "rgb(30 35 75 / .28)"; c.beginPath(); c.ellipse(kx, ky, q, q * 0.8, 0, 0, TAU); c.fill(); c.strokeStyle = "rgb(255 255 255 / .16)"; c.lineWidth = Math.max(1, q * 0.13); c.beginPath(); c.ellipse(kx, ky, q, q * 0.8, 0, 0.3, 2.7); c.stroke(); } c.restore();
    }
    return { begynn, videre, tegn, stopp, get iFilm() { return iFilm; }, get scene() { return scene(); } };
  }
  // Skipet ingen kjenner, slik det er i filmen «signalet»: eggformet, med løse buer rundt skroget. Baugen peker mot venstre. r er halve lengden, og lys går fra 0 til 1.
  function ukjent(c, r, lys = 1) {
    const s = r / 30, bue = (m) => { c.beginPath(); c.moveTo(-17 * s, m * 9.2 * s); c.bezierCurveTo(-9 * s, m * 15.5 * s, 18 * s, m * 15.5 * s, 27 * s, m * 9.2 * s); c.lineCap = "round"; c.lineWidth = 2.6 * s; c.strokeStyle = "#0b1024"; c.stroke(); c.lineWidth = 1.8 * s; c.strokeStyle = "#1c7f8c"; c.stroke(); };
    c.save(); bue(-1); bue(1);
    const skrog = new Path2D(); skrog.moveTo(-30 * s, 0); skrog.bezierCurveTo(-29 * s, -7 * s, -14 * s, -9.8 * s, -2 * s, -9.8 * s); skrog.bezierCurveTo(12 * s, -9.8 * s, 26 * s, -7 * s, 28 * s, 0); skrog.bezierCurveTo(26 * s, 7 * s, 12 * s, 9.8 * s, -2 * s, 9.8 * s); skrog.bezierCurveTo(-14 * s, 9.8 * s, -29 * s, 7 * s, -30 * s, 0);
    const g = c.createLinearGradient(0, -10 * s, 0, 10 * s); g.addColorStop(0, "#e4f3f5"); g.addColorStop(0.5, "#9fbcc4"); g.addColorStop(1, "#2b4854"); c.fillStyle = g; c.fill(skrog);
    c.save(); c.clip(skrog); c.strokeStyle = "#14606c"; c.lineWidth = 0.9 * s; for (const x of [-15, -5, 9]) { c.beginPath(); c.ellipse(x * s, 0, 2.4 * s, 10 * s, 0, Math.PI / 2, 1.5 * Math.PI); c.stroke(); } c.restore();
    c.strokeStyle = "#0b1024"; c.lineWidth = Math.max(0.8, 0.7 * s); c.stroke(skrog);
    for (let i = 0; i < 9; i++) { c.fillStyle = i >= 9 * (1 - lys) ? "#d8fff2" : "#1b3440"; c.beginPath(); c.arc((-11 + 3.4 * i) * s, 0.5 * s, 1.05 * s, 0, TAU); c.fill(); }
    c.fillStyle = lys > 0.5 ? "#e8fffa" : "#5f8f96"; c.beginPath(); c.arc(-28.5 * s, 0, 2.4 * s, 0, TAU); c.fill(); c.restore();
  }
  window.DRAAPE_INTRO = { lag, nordlys, ukjent, SCENER, HJEM, SORLYS, FYRET, SIGNALET };
})();
