// Siste dråpe: motorrommet og laboratoriet. Bildene er fra Blender (bygg/blender/spill_rom.py), og alt som beveger seg, tegnes oppå dem her.
// Fysikken og tekstene er i draape-rom-fysikk.js, reglene i draape-lager.js, og punktene i bildene i draape-punkter.js (laget av spill_rom.sh).
(function () {
  "use strict";
  const F = window.DRAAPE_ROMFYSIKK, L = window.DRAAPE_LAGER, PKT = window.DRAAPE_PUNKTER, B = 1600, H = 900, TAU = Math.PI * 2, MONO = "ui-monospace, Menlo, Consolas, monospace", SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = (u) => { u = klem(u); return u * u * (3 - 2 * u); }, komma = (x, n = 0) => Sim.komma(x, n), tall = (x, n = 3) => Sim.tall(x, n);
  // Delene i motorrommet: verden, punktet i bildet, og utsnittet som viser delen (andel av bildet).
  // om er omrisset av delen i bildets enheter (1600 × 900), og ned flytter utsnittet nedover, så skjermen får plass under delen.
  const DEL = {
    mot1: { p: "plata", r: [0.062, 0.232, 0.2, 0.47], om: "M312 305L292 345L286 387A99 99 0 1 1 312 305Z" }, mot2: { p: "pumpa", r: [0.004, 0.55, 0.215, 0.835], om: "M88 640Q90 575 125 572L142 572L142 543L190 541A40 40 0 1 1 266 556Q318 560 322 630Q320 705 275 714L125 697Q90 690 88 640Z" }, mot3: { p: "tanken", r: [0.83, 0.2, 0.99, 0.8], om: "M1316 325Q1330 285 1372 276L1490 276Q1535 290 1552 330L1546 640Q1500 684 1432 684Q1350 680 1308 628Z" },
    mot4: { p: "spolen", r: [0.442, 0.305, 0.665, 0.615], ned: 0.12, om: "M735 288L1040 288Q1062 290 1062 312L1062 528Q1060 550 1040 550L735 550Q714 548 714 528L714 312Q716 290 735 288Z" }, mot5: { p: "drivstoff", r: [0.655, 0.645, 0.829, 0.87], om: "M1078 690L1078 640Q1082 605 1096 586L1296 586Q1310 610 1312 640L1324 690L1308 766L1082 766Z" }, mot6: { p: "generator", r: [0.25, 0.66, 0.415, 0.89], om: "M432 602L634 602Q652 604 652 622L652 756Q650 776 634 776L430 776Q416 774 416 758L416 622Q418 604 432 602Z" },
  };

  function lag(o) {   // o: { T, R, beste, regn, rolig, lagreBeste(), lagreH(), sett(modus), ut(), vekk(), skole(), deler(), medLyd(f), motor() (0, 1 eller 2), settMotor(n) }
    const { T, R, beste } = o, $ = (id) => document.getElementById(id), rolig = o.rolig, c = T.tegner.c, flekk = T.tegner.flekk;
    const bilder = {};   // bildene hentes først når eleven går inn i rommet
    function bilde(id) { let b = bilder[id]; if (!b) { b = bilder[id] = new Image(); b.decoding = "async"; b.src = `${$("rs-film-video").getAttribute("poster").replace(/film\/.*$/, "")}film/spill/${id}.webp`; } return b.complete && b.naturalWidth ? b : null; }
    let rom = "motor", id = null, p = null, q = 0, tid = 0, forsok = 0, svart = null, start = null;   // q: det målte forholdet i motorrommet. start: når motoren ble startet.
    const kam = { u: 0.5, v: 0.5, z: 1 }, panel = () => $(rom === "motor" ? "rs-motor-panel" : "rs-lab-panel"), px = (n, hva = rom === "motor" ? "motor" : id ? id.slice(4) : "hylle") => { const [u, v] = PKT[hva][n]; return [u * B, v * H]; };

    // ---------- Kameraet: bildet dekker plassen ved siden av panelet ----------
    let U = { s: 1, x: 0, y: 0 };
    function rett(fri, hoy, kam_ = kam) { const s = Math.max(fri / B, hoy / H) * kam_.z, x = klem(fri / 2 - kam_.u * B * s, fri - B * s, 0), y = klem(hoy / 2 - kam_.v * H * s, hoy - H * s, 0); return { s, x, y }; }
    function flate() { const mob = T.b <= 700, w = id ? panel().offsetWidth : 0; return mob ? [T.b, id ? T.h * 0.42 : T.h] : [T.b - w, T.h]; }
    function mal() { if (rom !== "motor" || !id) return [0.5, 0.5, 1]; const [u, v] = PKT.motor[DEL[id].p]; return [u, v + (DEL[id].ned || 0), 1.55]; }
    function flytt(dt) { const m = mal(), k = rolig || !dt ? 1 : 1 - Math.exp(-dt * 5); ["u", "v", "z"].forEach((n, i) => { kam[n] += (m[i] - kam[n]) * k; }); }

    // ---------- Tegnehjelp (i bildets egne enheter, 1600 × 900) ----------
    const lys = (x, y, r, f, a = 1) => { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = klem(a); c.drawImage(flekk(f), x - r, y - r, 2 * r, 2 * r); c.restore(); };
    const strek = (f, l, ...q) => { c.strokeStyle = f; c.lineWidth = l; c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    const rund = (f, x, y, r, r2 = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, r2, 0, 0, TAU); c.fill(); };
    function skjermtekst(navn, t, f = "#7dffb2") { const [x, y] = px(navn), [x1] = px(navn + "-b"), b = 2 * (x1 - x); c.textAlign = "center"; c.textBaseline = "middle"; let s = 34; c.font = `700 ${s}px ${MONO}`; const w = c.measureText(t).width; if (w > b * 0.9) { s *= (b * 0.9) / w; c.font = `700 ${s}px ${MONO}`; } lys(x, y, b * 0.6, "90 255 170", 0.16); c.fillStyle = f; c.fillText(t, x, y + 1); }
    const skriv = (t, x, y, f = "#f3f6ff", s = 24, just = "center") => { c.font = `650 ${s}px ${SANS}`; c.textAlign = just; c.textBaseline = "middle"; c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = "rgb(4 8 22 / .85)"; c.strokeText(t, x, y); c.fillStyle = f; c.fillText(t, x, y); };
    const skygge = (a, b2, ...f) => { const g = c.createLinearGradient(a, 0, b2, 0); f.forEach((q, i) => g.addColorStop(i / (f.length - 1), q)); return g; };

    // Et bilde satt sammen av det tomme rommet og delene som er funnet. Kantene er myke, så skyggene går i ett.
    const sammen = {};
    function satt(tom, full, liste) {   // liste: utsnittene som skal være med
      const n = `${full}|${liste.map((r) => r.join()).join(";")}`; if (sammen[tom]?.n === n) return sammen[tom].k; const a = bilde(tom), b = bilde(full); if (!a || !b) return a || b; const k = document.createElement("canvas"), d = k.getContext("2d"); k.width = B; k.height = H; d.drawImage(a, 0, 0, B, H);
      for (const [u0, v0, u1, v1] of liste) {
        const x = u0 * B, y = v0 * H, w = (u1 - u0) * B, h = (v1 - v0) * H, m = document.createElement("canvas"), e = m.getContext("2d"), f = 12; m.width = w; m.height = h; e.drawImage(b, -x, -y, B, H); e.globalCompositeOperation = "destination-in";
        for (const [gx, gw] of [[true, w], [false, h]]) { const g = gx ? e.createLinearGradient(0, 0, w, 0) : e.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgb(0 0 0 / 0)"); g.addColorStop(f / gw, "#000"); g.addColorStop(1 - f / gw, "#000"); g.addColorStop(1, "rgb(0 0 0 / 0)"); e.fillStyle = g; e.fillRect(0, 0, w, h); } d.drawImage(m, x, y);
      }
      sammen[tom] = { n, k }; return k;
    }

    // ---------- Panelene ----------
    const tabell = (l) => l.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join("");
    function lesTall(felt, ut) { const t = $(felt).value.trim(), v = o.regn(t), f = (x) => { $(ut).textContent = x; }; if (!t) return f(""), 0; if (isNaN(v)) return f("Skriv et tall eller et regnestykke, for eksempel 2,5 eller 900/72."), 0; if (!(v > 0)) return f("Verdien må være større enn 0."), 0; f(/^[\d.,]+$/.test(t) ? "" : `= ${tall(v, 3)}`); return v; }
    function kort(hvor, klasse, tittel, tekst) { $(hvor).innerHTML = `<div class="rs-svar ${klasse}"><b>${tittel}</b><p>${tekst}</p></div>`; $(hvor).firstChild.scrollIntoView({ block: "nearest" }); }
    const lukkHint = () => { for (const d of panel().querySelectorAll("details")) d.open = false; };

    // ---------- Motorrommet ----------
    const F1 = L.MOTOR.filter((m) => L.VERDEN[m.verden].fag === "f1");
    function apneMotor() { rom = "motor"; id = null; start = null; Object.assign(kam, { u: 0.5, v: 0.5, z: 1 }); o.sett("motor"); visMotor(); $("rs-motor-tittel").focus({ preventScroll: true }); }
    function visMotor() {
      $("rs-motor-panel").hidden = !id; $("rs-motor").dataset.valgt = id ? "ja" : ""; const klar = R.motorKlar(), paa = o.motor(), n = R.innstilt("f1");
      $("rs-motor-om").textContent = start ? "" : paa > 1 ? "Motoren går for full kraft." : klar > paa ? "Alt er klart. Start motoren!" : paa ? `Motoren går. ${R.innstilt("f2")} av 3 deler til full kraft (Fysikk 2) er stilt inn.` : `${n} av ${F1.length} deler er stilt inn. Når alle tre er klare, kan du starte motoren.`;
      $("rs-motor-start").hidden = !!start || !!id || klar <= paa; $("rs-motor-start").textContent = klar > 1 ? "Gi full kraft" : "Start motoren";
      $("rs-motor-deler").hidden = !!id || !!start; $("rs-motor-deler").innerHTML = L.MOTOR.map((m) => { const X = F.MOTOR[m.id], las = R.romStengt(m), f2 = L.VERDEN[m.verden].fag === "f2"; return `<button type="button" class="rs-merke${beste[m.id] ? " klar" : las ? " las" : ""}" data-id="${m.id}"${las ? " disabled" : ""}><b>${las ? `${X.navn} mangler` : X.navn}</b><small>${las || (beste[m.id] ? "✓ Stilt inn" : `${f2 ? "Fysikk 2 · " : ""}Still inn: ◆ +1`)}</small></button>`; }).join(""); plasser();
    }
    function velgDel(x) { id = x; nyDel(); lukkHint(); visMotor(); $("rs-motor-verdi").focus({ preventScroll: true }); }
    // Nye tall hver gang, og alle verdiene er andre enn sist, så ingen kan prøve seg fram
    function nyeTall(vis) { const f = p, M = F.MOTOR[id]; for (let i = 0; i < 200; i++) { p = F.trekk(M); if (!vis || Object.keys(p).every((k) => p[k] !== f[k])) break; } visDel(); $("rs-motor-nye").hidden = !vis; const t = $("rs-motor-verdier"); t.classList.remove("nye"); if (vis) { void t.offsetWidth; t.classList.add("nye"); } }
    function nyDel(vis) { q = 0; vist = 0; svart = null; $("rs-motor-svar").innerHTML = ""; nyeTall(vis); }
    function visDel() {
      const X = F.MOTOR[id]; $("rs-motor-navn").textContent = X.navn; { const i = X.sporsmal.lastIndexOf(". ") + 2; $("rs-motor-sporsmal").innerHTML = `${X.sporsmal.slice(0, i)}<b>${X.sporsmal.slice(i)}</b>`; } $("rs-motor-verdier").innerHTML = tabell(X.tabell(p, komma)); $("rs-motor-hva").textContent = `Finn ${X.hva}, ${X.sym}`; $("rs-motor-enhet").textContent = X.enhet; $("rs-motor-verdi").value = ""; $("rs-motor-leses").textContent = ""; $("rs-motor-hint").textContent = X.hint;
      $("rs-motor-skjema").hidden = false; $("rs-motor-ny").hidden = true;
    }
    function provDel() {
      const v = lesTall("rs-motor-verdi", "rs-motor-leses"), X = F.MOTOR[id]; if (!v) { if (!$("rs-motor-verdi").value.trim()) $("rs-motor-leses").textContent = "Skriv inn det du har regnet ut."; $("rs-motor-verdi").focus(); return; }
      q = X.maal(p, v); stilt = v; const ok = F.riktigMotor(id, p, v), ny = !beste[id]; svart = ok ? "ok" : q < 1 ? "lav" : "hoy";
      if (ok) { R.stiltInn(id); o.lagreBeste(); o.medLyd((x) => x.landet(3)); kort("rs-motor-svar", "presis", "Riktig stilt inn!", `${typeof X.ok === "function" ? X.ok(p) : X.ok}${ny ? " Du fikk ett krystall." : ""}${R.motorKlar() > o.motor() ? " Nå kan motoren startes." : ""}`); $("rs-motor-skjema").hidden = $("rs-motor-nye").hidden = true; $("rs-motor-verdier").classList.remove("nye"); $("rs-motor-ny").hidden = false; $("rs-motor-ny").focus({ preventScroll: true }); $("rs-motor-ut-del").focus({ preventScroll: true }); }
      else { o.medLyd((x) => x.smell()); kort("rs-motor-svar", "", q < 1 ? "For lite" : "For mye", `Du stilte inn ${tall(v, 3)} ${X.enhet}. ${X[svart]}`); nyeTall(true); $("rs-motor-nye").scrollIntoView({ block: "nearest" }); $("rs-motor-verdi").focus({ preventScroll: true }); }
    }
    let vist = 0, stilt = 0;   // stilt er verdien eleven skrev inn sist. viseren på måleren kommer etter
    const tilRommet = () => { id = null; visMotor(); $("rs-motor-tittel").focus({ preventScroll: true }); };
    function startMotor() { const til = R.motorKlar(); start = { t: 0, fra: o.motor(), til }; o.settMotor(til); o.medLyd((x) => x.motor(true)); visMotor(); if (rolig) start.t = 99; }
    function ferdigStart() { const { til, fra } = start; start = null; o.medLyd((x) => { x.motor(false); x.landet(3); }); visMotor(); $("rs-motor-om").textContent = til > 1 ? "Full kraft! Nå er Nordlys raskere enn noen gang." : "Motoren går! Lysene i skipet kommer på igjen, og i hangaren ligger en ny flamme til Dråpen."; $("rs-motor-vekk").hidden = fra > 0; if (!fra) $("rs-motor-vekk").focus({ preventScroll: true }); }

    // Delen eleven stiller inn: resten av rommet blir mørkere, delen lysere, og omrisset lyser
    function marker(D, bildet) {
      const s = klem((kam.z - 1) / 0.55), om = D.sti || (D.sti = new Path2D(D.om)), ute = D.ute || (D.ute = new Path2D(`M-10 -10H${B + 10}V${H + 10}H-10Z${D.om}`)), puls = rolig ? 0.8 : 0.65 + 0.35 * Math.sin(tid * 3.4), f = svart === "ok" ? "125 255 178" : "255 209 102";
      c.save(); c.fillStyle = `rgb(3 6 18 / ${0.6 * s})`; c.fill(ute, "evenodd"); c.save(); c.clip(om); c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.4 * s; c.drawImage(bildet, 0, 0, B, H); c.restore();
      c.lineJoin = "round"; for (const [l, a] of [[16, 0.16], [9, 0.25], [3.5, 1]]) { c.strokeStyle = `rgb(${f} / ${a * s * puls})`; c.lineWidth = l; c.stroke(om); } c.restore();
    }
    // En liten animasjon for hver del, på en gjennomsiktig skjerm ved siden av delen. Måleren kommer når eleven har stilt inn noe.
    const GUL = "#ffd166", BLEK = "#cbd6f2";
    const merk = (t, x, y, f = BLEK, just = "center", s = 16) => { c.font = `650 ${s}px ${SANS}`; c.textAlign = just; c.textBaseline = "middle"; c.fillStyle = f; c.fillText(t, x, y); };
    // Størrelsen eleven skal finne: gul med spørsmålstegn, og grønn med verdien når den er riktig
    function finn(x, y, just = "center") { const X = F.MOTOR[id], ok = svart === "ok", t = ok ? `${X.sym} = ${tall(stilt, 3)} ${X.enhet}` : `${X.sym} = ?`, s = ok ? 15 : 20; c.font = `800 ${s}px ${SANS}`; const w = c.measureText(t).width + 16, x0 = just === "center" ? x - w / 2 : just === "right" ? x - w : x; c.fillStyle = ok ? "#7dffb2" : GUL; c.beginPath(); c.roundRect(x0, y - 14, w, 28, 7); c.fill(); merk(t, x0 + w / 2, y + 1, "#1b1405", "center", s); }
    function maalstrek(x0, y0, x1, y1, f = "#7fe7ff") { const l = Math.hypot(x1 - x0, y1 - y0), a = (x1 - x0) / l, b = (y1 - y0) / l; strek(f, 2, [x0, y0], [x1, y1]); for (const [x, y] of [[x0, y0], [x1, y1]]) strek(f, 2, [x - 5 * b, y + 5 * a], [x + 5 * b, y - 5 * a]); }
    function holo(X, h, x, y) {   // (x, y) er midten øverst
      const b = 340, [f_, h_] = flate(), v0 = -U.x / U.s, o0 = -U.y / U.s; x = klem(x - b / 2, v0 + 10, v0 + f_ / U.s - b - 10); y = klem(y, o0 + 10, o0 + h_ / U.s - h - 10); c.save(); c.translate(x, y); c.fillStyle = "rgb(5 20 38 / .92)"; c.strokeStyle = "rgb(127 231 255 / .75)"; c.lineWidth = 2; c.beginPath(); c.roundRect(0, 0, b, h, 12); c.fill(); c.stroke();
      const f = svart === "ok" ? "#7dffb2" : svart ? "#ffb35a" : "#7fe7ff", x0 = 24, w = b - 48; c.lineCap = "round"; c.lineJoin = "round";
      if (svart) { merk(X.kort, x0, 200, "#b4bfda", "left", 15); merk(svart === "ok" ? "riktig" : q < 1 ? "for lite" : "for mye", b - x0, 200, f, "right", 15); c.fillStyle = "rgb(140 165 220 / .25)"; c.beginPath(); c.roundRect(x0, 219, w, 12, 6); c.fill(); c.fillStyle = "rgb(125 255 178 / .75)"; c.fillRect(x0 + w * 0.47, 217, w * 0.06, 16); const m = x0 + w * klem(0.5 * vist, 0.01, 0.99); c.fillStyle = f; c.beginPath(); c.moveTo(m, 221); c.lineTo(m - 8, 212); c.lineTo(m + 8, 212); c.fill(); c.fillRect(m - 2, 217, 4, 18); }
      c.beginPath(); c.rect(4, 4, b - 8, 180); c.clip(); HOLO[id](svart ? vist : 0, f, b, p); c.restore();
    }
    // u er det målte forholdet (0 før eleven har svart), f fargen, b bredden og p tallene. Flaten er 340 × 184.
    const HOLO = {
      mot1(u, f, b, p) {   // plata forfra med boltene, og fra siden med trykket og kreftene
        const x = 74, y = 92, r = 60; rund("#6f7da6", x, y, r); rund("#aebbdc", x, y, r - 17); c.strokeStyle = "rgb(20 28 56 / .6)"; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r - 17, 0, TAU); c.stroke();
        for (let i = 0; i < p.n; i++) { const a = -Math.PI / 2 + (i * TAU) / p.n, X = x + (r - 8.5) * Math.cos(a), Y = y + (r - 8.5) * Math.sin(a); rund(i ? "#e9efff" : GUL, X, Y, i ? 4.6 : 6.5); if (!i) lys(X, Y, 20, "255 209 102", 0.6); } maalstrek(x - r, y, x + r, y, "#0b3a5a"); merk("d", x, y - 13, "#0b2a48", "center", 18); merk(`${p.n} bolter`, x, 170);
        const m = 238, bul = u && u < 0.97 ? 16 : u > 1.03 ? -10 : 0, kant = (Y) => m + bul * Math.sin(((Y - 30) / 124) * Math.PI); c.fillStyle = "#4b5a86"; c.fillRect(m - 12, 4, 10, 40); c.fillRect(m - 12, 140, 10, 44); merk("luft", 178, 22); merk("vakuum", 292, 108); for (let i = 0; i < 5; i++) { const Y = 56 + i * 18, k = rolig ? 0 : 5 * Math.sin(tid * 4 + i); T_pil(170 + k, Y, 216 + k, Y, "#ff9b6a"); } merk("p", 153, 92, "#ff9b6a", "center", 19);
        strek("#c7d2ee", 9, ...Array.from({ length: 13 }, (_, i) => [kant(30 + (i * 124) / 12), 30 + (i * 124) / 12])); for (const Y of [36, 148]) { strek("#e9efff", 5, [m - 14, Y], [m + 9, Y]); T_pil(m + 62, Y, m + 14, Y, Y < 90 ? (svart === "ok" ? "#7dffb2" : GUL) : "#93a0c6"); } finn(b - 8, 66, "right");
        if (u && u < 0.97) for (let i = 0; i < 12; i++) { const k = (tid * 1.8 + i / 12) % 1; rund(`rgb(220 240 255 / ${0.8 * (1 - k)})`, m - 6 + 95 * k, (i % 2 ? 26 : 158) + (i % 5 - 2) * 7 * k, 3 + 5 * k); }
      },
      mot2(u, f, b, p) {   // hydrogenet går fra lageret nede, gjennom pumpa og opp til motoren
        const top = 40, bunn = 146, xr = 196, fart = svart ? u : 1; c.fillStyle = "#dfe7fb"; c.beginPath(); c.roundRect(xr - 44, 8, 118, 30, 8); c.fill(); merk("motoren", xr + 15, 24, "#1b2444"); c.strokeStyle = "#8f9dca"; c.lineWidth = 3; c.strokeRect(14, 118, 62, 54); c.fillStyle = "rgb(255 180 80 / .6)"; c.fillRect(16, 132, 58, 38); merk("hydrogen", 45, 106, BLEK, "center", 14);
        const vei = [[76, bunn], [xr, bunn], [xr, top]]; strek("#55638f", 15, ...vei); strek("#1a2447", 9, ...vei); const L1 = xr - 76, L2 = bunn - top, n = 11; for (let i = 0; i < n; i++) { const k = ((rolig ? 0 : tid * 0.2 * fart) + i / n) % 1, d = k * (L1 + L2); rund("#ffc46a", d < L1 ? 76 + d : xr, d < L1 ? bunn : bunn - (d - L1), klem(4.5 * Math.sqrt(fart), 2, 6)); }
        rund("#35a093", 134, bunn, 25); rund("#0f3b3a", 134, bunn, 17); const a = rolig ? 0 : tid * 5 * fart; for (let i = 0; i < 3; i++) strek("#7fe7d8", 4, [134, bunn], [134 + 14 * Math.cos(a + (i * TAU) / 3), bunn + 14 * Math.sin(a + (i * TAU) / 3)]); finn(134, 98);
        maalstrek(228, bunn, 228, top); merk(`h = ${komma(p.h, 2)} m`, 238, 84, "#7fe7ff", "left"); merk(`${p.m} kg/min`, 238, 112, "#ffc46a", "left");
      },
      mot3(u, f, b, p) {   // skipet før og etter, med stjerner som farer forbi
        const v = Math.sqrt(u || 0), k = rolig ? 0 : (tid * 90 * v) % 60; for (let i = -1; i < 7; i++) for (let j = 0; j < 4; j++) rund("rgb(200 220 255 / .6)", i * 60 - k + 60 * ((j * 0.37) % 1), 50 + j * 28, 1.8);
        merk("fra v = 0", 24, 24, BLEK, "left"); T_pil(108, 24, 158, 24, "#7fe7ff"); merk(`til v = ${komma(p.v, 1)} m/s`, 172, 24, "#7fe7ff", "left"); c.save(); c.translate(b / 2 + 6, 92); c.scale(1.35, 1.35); c.fillStyle = "#dfe7fb"; c.beginPath(); c.moveTo(74, 0); c.quadraticCurveTo(40, -24, -50, -20); c.lineTo(-50, 20); c.quadraticCurveTo(40, 24, 74, 0); c.fill(); rund("#1b5a86", 44, 0, 8); c.fillStyle = "#8b96b8"; c.beginPath(); c.roundRect(-44, -13, 74, 26, 6); c.fill(); c.fillStyle = "#ffb03c"; c.beginPath(); c.roundRect(-41, -10, 68, 20, 4); c.fill(); const l = 60 * v * (rolig ? 1 : 0.9 + 0.1 * Math.sin(tid * 40)); if (l > 2) { c.fillStyle = "rgb(120 190 255 / .85)"; c.beginPath(); c.moveTo(-50, -12); c.lineTo(-50 - l, 0); c.lineTo(-50, 12); c.fill(); } c.restore();
        strek("#ffb03c", 2, [166, 104], [166, 142]); merk("drivstoff som brennes:", 24, 160, "#ffc46a", "left", 15); finn(196, 160, "left");
      },
      mot4(u, f, b, p) {   // tverrsnittet av glasset: feltet inn i skjermen og ett ion i sirkel
        const m = 124, y = 92, R0 = 46, r = u ? klem(R0 / u, 9, 260) : R0; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const a = 16 + i * 38, d = 26 + j * 44, l = 3 + 2.5 * klem(u / 1.5); strek("rgb(160 190 255 / .5)", 2, [a - l, d - l], [a + l, d + l]); strek("rgb(160 190 255 / .5)", 2, [a - l, d + l], [a + l, d - l]); } c.strokeStyle = "rgb(230 240 255 / .8)"; c.lineWidth = 5; c.beginPath(); c.arc(m, y, 78, 0, TAU); c.stroke(); merk("glass", 228, 32, BLEK, "left", 14); strek(BLEK, 1.5, [222, 32], [180, 38]);
        c.setLineDash([5, 6]); c.strokeStyle = "#7dffb2"; c.lineWidth = 2; c.beginPath(); c.arc(m, y, R0, 0, TAU); c.stroke(); c.setLineDash([]); strek("#7fe7ff", 2, [m, y], [m + R0 * 0.8, y - R0 * 0.6]); rund("#7fe7ff", m, y, 3); merk("r", m + 10, y - 22, "#7fe7ff", "center", 18);
        if (r <= 78) { if (svart) { c.strokeStyle = f; c.lineWidth = 3; c.beginPath(); c.arc(m, y, r, 0, TAU); c.stroke(); } const a = rolig ? 0.9 : -tid * 2.4, X = m + r * Math.cos(a), Y = y + r * Math.sin(a); rund("#ff8f6a", X, Y, 8); strek("#1b1405", 2, [X - 4, Y], [X + 4, Y]); strek("#1b1405", 2, [X, Y - 4], [X, Y + 4]); } else { c.save(); c.beginPath(); c.arc(m, y, 76, 0, TAU); c.clip(); c.strokeStyle = "#ffb35a"; c.lineWidth = 3; c.beginPath(); c.arc(m, y + r - R0, r, 0, TAU); c.stroke(); c.restore(); for (const s of [-1, 1]) { const yy = y + r - R0, d = (r * r - 76 * 76 - (r - R0) ** 2) / (2 * (r - R0)), X = Math.sqrt(Math.max(0, 76 * 76 - d * d)); rund(`rgb(255 160 70 / ${rolig ? 0.8 : 0.5 + 0.4 * Math.sin(tid * 20)})`, m + s * X, yy - (r - R0) - d, 9); } }
        merk("× felt innover", 270, 70, "#a0beff", "center", 14); finn(b - 10, 100, "right"); merk("● ion", 272, 132, "#ff8f6a", "center", 14);
      },
      mot5(u, f, b, p) {   // banen etter at motoren har gitt energien: eksentrisiteten er lik forholdet u når farten i sirkelbanen økes på ett sted
        const x = 66, y = 102, r0 = 26, e = u, V = 0.52, R = (a) => (r0 * (1 + e)) / Math.max(1e-3, 1 + e * Math.cos(a)); rund("#c0603f", x, y, 13); rund("rgb(255 220 180 / .25)", x - 4, y - 5, 5); c.setLineDash([5, 6]); c.strokeStyle = "rgb(127 231 255 / .8)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r0, 0, TAU); c.stroke(); c.setLineDash([]); strek("#7fe7ff", 2, [x, y], [x, y + r0]); merk("r", x - 7, y + r0 + 14, "#7fe7ff", "center", 17);
        // Punktene ligger med like stor tid mellom seg (Keplers 2. lov). Skipet starter til venstre for planeten, og V dreier banen så den går mot høyre.
        const pkt = (a) => [x - R(a) * Math.cos(a + V), y - R(a) * Math.sin(a + V)], q = [pkt(0)]; let a = 0; for (let i = 0; i < 900 && a < TAU; i++) { const r = R(a); if (r > 420) break; a += (0.12 * Math.sqrt(1 + e) * r0 * r0) / (r * r); q.push(pkt(a)); }
        if (svart) strek(f, 2.5, ...q); const i = rolig ? Math.floor(q.length * 0.3) : Math.floor(tid * 34) % q.length, [X, Y] = q[i]; rund("#fff", X, Y, 6); lys(X, Y, 24, "150 210 255", 0.9); if (svart) return finn(b - 12, 26, "right");
        T_pil(112, 62, 184, 44, "#7dffb2"); merk("helt ut av", 272, 28, "#7dffb2", "center", 15); merk("gravitasjonsfeltet", 262, 48, "#7dffb2", "center", 15); merk("fusjonsdrivstoff", 252, 108, "#ffc46a", "center", 15); finn(252, 138);
      },
      mot6(u, f, b, p) {   // spolen som roterer mellom magnetene, og spenningen den gir
        const v = svart ? u : 1, w = rolig ? 0.7 : tid * 2.6 * v, x = 78, y = 86, s = 36, k = Math.cos(w); c.fillStyle = "#c8203a"; c.fillRect(8, 40, 20, 92); c.fillStyle = "#2f63d8"; c.fillRect(128, 40, 20, 92); merk("N", 18, 86, "#fff"); merk("S", 138, 86, "#fff"); for (const Y of [56, 86, 116]) strek("rgb(160 190 255 / .45)", 2, [30, Y], [126, Y]); strek("#8f9dca", 3, [x, 34], [x, 138]); c.strokeStyle = "#ffb070"; c.lineWidth = 5; c.beginPath(); c.moveTo(x - s * k, y - s); c.lineTo(x + s * k, y - s); c.lineTo(x + s * k, y + s); c.lineTo(x - s * k, y + s); c.closePath(); c.stroke(); finn(x, 164);
        const x0 = 176, x1 = b - 14, Y = 96, A = 48; strek("#8f9dca", 2, [x0, Y], [x1, Y]); strek("#8f9dca", 2, [x0, 26], [x0, 166]); for (const m of [-1, 1]) { c.setLineDash([6, 6]); strek("#7dffb2", 2, [x0, Y + m * A], [x1, Y + m * A]); c.setLineDash([]); } merk(`største spenning: ${p.U} V`, x1, 16, "#7dffb2", "right", 14);
        if (svart) strek(f, 3, ...Array.from({ length: 121 }, (_, i) => [x0 + (i * (x1 - x0)) / 120, Y - klem(A * u, 0, 66) * Math.sin((i / 120) * TAU * 1.6 * u + w)]));
      },
    };
    function T_pil(x0, y0, x1, y1, f) { const d = Math.sign(x1 - x0) || 1; strek(f, 4, [x0, y0], [x1 - d * 5, y1]); c.fillStyle = f; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - d * 11, y1 - 7); c.lineTo(x1 - d * 11, y1 + 7); c.fill(); }

    function tegnMotor(dt) {
      const har = L.MOTOR.filter((m) => !R.romStengt(m)).map((m) => DEL[m.id].r), til = start ? start.til : o.motor(), fra = start ? start.fra : til, NAVN = ["motor-mork", "motor-lys", "motor-full"];
      const hent = (n) => (n === 2 ? bilde(NAVN[2]) : satt(NAVN[n] + "-tom", NAVN[n], har)), a = hent(fra), b = start && hent(til); if (!a) return; c.drawImage(a, 0, 0, B, H);
      let u = 0; if (start) { start.t += dt; const t = start.t; u = t < 1.2 ? 0 : t < 3.4 ? (Math.sin(t * 23) * Math.sin(t * 9.1) > 0.25 ? 0.75 : 0.12) * ((t - 1.2) / 2.2) + 0.1 : glatt((t - 3.4) / 1.2) * 0.9 + 0.1; if (b) { c.globalAlpha = klem(u); c.drawImage(b, 0, 0, B, H); c.globalAlpha = 1; } }
      const gang = start ? u * til : til, [g0, y0] = px("glass0"), [g1] = px("glass1");
      if (gang > 0.05) {   // flammen i glasset: små lysglimt som driver mot dysa
        const f = gang > 1.4 ? "190 130 255" : "110 190 255", s = klem(gang); lys((g0 + g1) / 2, y0, 230, f, 0.28 * s * (0.85 + 0.15 * Math.sin(tid * 7))); for (let i = 0; i < 22; i++) { const k = (tid * (0.5 + 0.3 * ((i * 0.37) % 1)) + i * 0.137) % 1, x = g1 + (g0 - g1) * k; lys(x, y0 + 26 * Math.sin(i * 2.4 + tid * 3) * Math.sin(k * Math.PI), 16, "225 240 255", 0.75 * s * Math.sin(k * Math.PI)); } lys(330, 418, 120, f, 0.5 * s); }
      // Måleren på pumpa, og nivået i tanken
      if (!R.romStengt(L.MOTOR[1])) { const [x, y] = px("maaler"), [x1] = px("maaler-r"), r = x1 - x, v = id === "mot2" ? vist : beste.mot2 ? 1 : 0, w = Math.PI * (1.25 - 0.75 * klem(v, 0, 2)) + (v ? 0.02 * Math.sin(tid * 21) : 0); c.lineCap = "butt"; c.strokeStyle = "#35b978"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r * 0.78, -Math.PI * 0.6, -Math.PI * 0.4); c.stroke(); c.lineCap = "round"; strek("#c2262f", 3.5, [x, y], [x + r * 0.75 * Math.cos(w), y - r * 0.75 * Math.sin(w)]); rund("#20283f", x, y, 4); }
      if (!R.romStengt(L.MOTOR[2])) { const [x, y] = px("tank0"), [x1, y1] = px("tank1"), n = beste.mot3 ? 0.88 : 0.3, k = Math.max(gang, 0.55); c.lineCap = "round"; strek(`rgb(255 186 80 / ${0.9 * klem(k)})`, 15, [x, y], [x + (x1 - x) * n, y + (y1 - y) * n]); lys(x + 2, y + (y1 - y) * n, 22, "255 200 110", 0.7); }
      for (const m of L.MOTOR) if (beste[m.id]) { const r = DEL[m.id].r; if (id === m.id && svart === "ok") lys(((r[0] + r[2]) / 2) * B, ((r[1] + r[3]) / 2) * H, 190, "90 255 160", 0.3 + 0.12 * Math.sin(tid * 4)); }
      if (id) { vist += (Math.min(q, 2) - vist) * (rolig ? 1 : 1 - Math.exp(-dt * 3)); const D = DEL[id], r = D.r, h = svart ? 244 : 190; marker(D, a); holo(F.MOTOR[id], h, id === "mot1" ? r[2] * B + 210 : id === "mot2" ? r[2] * B + 170 : id === "mot3" ? r[0] * B - 200 : ((r[0] + r[2]) / 2) * B, id === "mot1" || id === "mot3" ? ((r[1] + r[3]) / 2) * H - h / 2 : id === "mot4" ? r[3] * H + 10 : r[1] * H - h - 10); }
      if (start && start.t > (rolig ? 0 : 5.2)) ferdigStart();
    }

    // ---------- Laboratoriet: hylla ----------
    const X = () => F.LAB[id];
    let verdi = 0, punkter = [], kurve = null, gaar = null, linje = null, akser = null, peker = null;   // gaar: { t, T } mens det måles
    function apneLab() { rom = "lab"; id = null; Object.assign(kam, { u: 0.5, v: 0.5, z: 1 }); o.sett("lab"); visLab(); $("rs-lab-tittel").focus({ preventScroll: true }); }
    function visLab() {
      $("rs-lab-panel").hidden = !id; $("rs-lab").dataset.valgt = id ? "ja" : ""; const n = R.undersokt(), idag = R.oktIdag(); $("rs-lab-om").textContent = `${n} av ${L.PROVER.length} prøver er undersøkt.${n < 6 ? " Seks prøver gir et eget merke til Dråpen." : ""}${idag ? "" : " Et riktig forsøk teller som dagens trening."}`;
      $("rs-lab-trening").disabled = idag; $("rs-lab-trening").innerHTML = idag ? R.gjort() : `Dagens trening med oppgaver <span class="rs-kr">◆ +${L.LONN}</span>`;
      $("rs-lab-hylle").hidden = !!id; $("rs-lab-hylle").innerHTML = L.PROVER.map((m) => { const Y = F.LAB[m.id], las = R.romStengt(m), g = beste[m.id], f2 = L.VERDEN[m.verden].fag === "f2"; return `<button type="button" class="rs-prove-boks${g ? " klar" : ""}" data-id="${m.id}"${las ? " disabled" : ""}><span><b>${las ? (m.forst ? Y.navn : L.VERDEN[m.verden].navn) : Y.navn}</b><small>${las ? `${m.forst ? "Åpne verdenen først" : m.verden === "ekstra" ? "Klar det første brettet" : "Klar alle brettene"}` : g ? `✓ ${Y.to ? `${komma(-g.t, 0)} ${Y.to.enhet} · ` : ""}${komma(g.brukt, Y.n)}${Y.enhet ? " " + Y.enhet : " vindinger"}` : `${f2 ? "Fysikk 2 · " : ""}Undersøk`}</small></span></button>`; }).join(""); plasser();
    }
    const tilHylla = () => { id = null; gaar = null; visLab(); $("rs-lab-tittel").focus({ preventScroll: true }); };
    function velgProve(x) { id = x; nyProve(); lukkHint(); visLab(); visForsok(); panel().scrollTop = 0; $("rs-lab-verdi-inn").focus({ preventScroll: true }); }
    function nyProve() { p = F.trekk(X()); verdi = X().bryter.start; forsok = 0; svart = null; $("rs-lab-svar").innerHTML = ""; $("rs-lab-svar-inn").value = $("rs-lab-to-inn").value = ""; $("rs-lab-leses").textContent = ""; tom(); }
    function tom() { punkter = []; kurve = null; gaar = null; linje = null; peker = null; akser = X().akser(p, verdi); }
    function visForsok() {
      const Y = X(), b = Y.bryter; $("rs-lab-navn").textContent = Y.navn; $("rs-lab-forklaring").textContent = Y.om; $("rs-lab-verdier").innerHTML = tabell(Y.tabell(p, komma)); $("rs-lab-bryter").textContent = b.navn; const s = $("rs-lab-verdi-inn"); s.min = b.min; s.max = b.maks; s.step = b.steg; s.value = verdi; $("rs-lab-hint").textContent = Y.hint; $("rs-lab-hva").textContent = Y.finn; $("rs-lab-enhet").textContent = Y.enhet; $("rs-lab-to").hidden = !Y.to; $("rs-lab-to-hva").textContent = Y.to?.finn || ""; $("rs-lab-to-enhet").textContent = Y.to?.enhet || ""; $("rs-lab-ny").hidden = svart !== "ok"; $("rs-lab-skjema").hidden = svart === "ok"; visBryter(); visGraf();
    }
    function visBryter() { const b = X().bryter; $("rs-lab-verdi").textContent = `${komma(verdi, b.n)}${b.enhet ? " " + b.enhet : ""}`; $("rs-lab-maal").disabled = !!gaar; $("rs-lab-maal").textContent = X().type === "kurve" ? (gaar ? "Måler …" : kurve ? "Kjør på nytt" : "Start") : "Mål"; $("rs-lab-tom").hidden = X().type === "kurve"; $("rs-lab-tom").disabled = !punkter.length; }
    function maal() {
      if (gaar) return; if (X().type === "kurve") { akser = X().akser(p, verdi); linje = null; peker = null; kurve = { data: F.kurve(id, p, verdi), vis: 0, x: verdi }; gaar = { t: 0, T: 5 }; } else gaar = { t: 0, T: 0.9 };
      if (rolig) gaar.t = gaar.T; $("rs-lab-leses").textContent = ""; visBryter(); visGraf();
    }
    function maalt() {
      gaar = null; if (kurve) kurve.vis = 1; else { const q = F.maal(id, p, verdi); if (!q) $("rs-lab-leses").textContent = X().tomt; else { punkter = punkter.filter((a) => a.v !== verdi); punkter.push({ v: verdi, q }); if (punkter.length > 12) punkter.shift(); o.medLyd((x) => x.plukk()); } }
      if (X().linje && !linje && (kurve || punkter.length >= 3)) { const [x, y] = akser, a = (f, k) => k.min + f * (k.maks - k.min); linje = [[a(0.15, x), a(0.5, y)], [a(0.85, x), a(0.5, y)]]; } visBryter(); visGraf();
    }
    const nokMaalt = () => (X().type === "kurve" ? !!kurve && !gaar : punkter.length >= 4);
    function svarLab() {
      const v = lesTall("rs-lab-svar-inn", "rs-lab-leses"); if (!nokMaalt()) { $("rs-lab-leses").textContent = X().type === "kurve" ? "Gjør forsøket først." : `Mål minst fire ganger først. Du har ${punkter.length}.`; return; } if (!v) { if (!$("rs-lab-svar-inn").value.trim()) $("rs-lab-leses").textContent = "Skriv inn det du har funnet."; $("rs-lab-svar-inn").focus(); return; }
      const to = X().to; let w; if (to) { w = Number($("rs-lab-to-inn").value.replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", ".")); if (!$("rs-lab-to-inn").value.trim() || !isFinite(w)) { $("rs-lab-leses").textContent = `Skriv inn ${to.finn.toLowerCase()} også.`; $("rs-lab-to-inn").focus(); return; } }
      forsok++; if (F.riktigLab(id, p, v, w)) { svart = "ok"; const ny = !beste[id], trent = R.undersok(id, v, w), n = R.undersokt(); o.lagreBeste(); o.lagreH(); o.medLyd((x) => x.landet(3)); kort("rs-lab-svar", "presis", "Det stemmer!", `${to ? "Begge målingene er gode nok til Frostmånen, og de står nå i regnepanelet der." : `Målingen din er innenfor ${komma(100 * F.tol(id))} %.`}${ny ? " Resultatet står nå på hylla." : ""}${trent ? ` Forsøket teller som dagens trening: ◆ +${L.LONN}.` : ""}${ny && n === 6 ? " Seks prøver er undersøkt, og i hangaren ligger et nytt merke til Dråpen." : ""}`); visForsok(); $("rs-lab-ny").focus({ preventScroll: true }); return; }
      o.medLyd((x) => x.smell()); if (forsok >= 3) { kort("rs-lab-svar", "", "Det stemmer ikke", "Du får en ny prøve med andre tall. Gjør målingene på nytt."); const s = $("rs-lab-svar").innerHTML; nyProve(); $("rs-lab-svar").innerHTML = s; visForsok(); } else { kort("rs-lab-svar", "", "Det stemmer ikke", to && !F.riktigTo(id, p, w) ? "Det er smeltepunktet som er feil. Ved hvilken temperatur er grafen flat? Pass på fortegnet." : to ? "Smeltepunktet stemmer, men ikke smeltevarmen. Les av nøyaktig når den flate delen begynner og slutter." : X().linje ? "Følger linja punktene? Les av to steder på linja som ligger langt fra hverandre." : "Les av grafen en gang til. Dra musa over kurven for å se verdiene."); $("rs-lab-svar-inn").select(); }
    }

    // ---------- Grafen ----------
    const GB = 440, GH = 262, V = [58, 12, 424, 216];   // flaten til grafen: venstre, topp, høyre, bunn
    const sx = (x) => V[0] + ((x - akser[0].min) / (akser[0].maks - akser[0].min)) * (V[2] - V[0]), sy = (y) => V[3] - ((y - akser[1].min) / (akser[1].maks - akser[1].min)) * (V[3] - V[1]), ix = (u) => akser[0].min + ((u - V[0]) / (V[2] - V[0])) * (akser[0].maks - akser[0].min), iy = (v) => akser[1].min + ((V[3] - v) / (V[3] - V[1])) * (akser[1].maks - akser[1].min);
    const des = (a) => { const s = a.steg; return s >= 1 ? (s % 1 ? 1 : 0) : Math.min(3, Math.ceil(-Math.log10(s) - 1e-9) + (Math.abs(s / 10 ** Math.floor(Math.log10(s)) - 2.5) < 1e-6 ? 1 : 0)); };
    function visGraf() {
      const [x, y] = akser, n = (a) => Math.round((a.maks - a.min) / a.steg), str = (a) => Array.from({ length: n(a) + 1 }, (_, i) => a.min + i * a.steg); let ut = "";
      for (const t of str(x)) ut += `<line x1="${sx(t)}" x2="${sx(t)}" y1="${V[1]}" y2="${V[3]}" class="nett${Math.abs(t) < 1e-9 ? " null" : ""}"/><text x="${sx(t)}" y="${V[3] + 16}" text-anchor="middle">${komma(t, des(x))}</text>`; for (const t of str(y)) ut += `<line x1="${V[0]}" x2="${V[2]}" y1="${sy(t)}" y2="${sy(t)}" class="nett${Math.abs(t) < 1e-9 ? " null" : ""}"/><text x="${V[0] - 6}" y="${sy(t) + 4}" text-anchor="end">${komma(t, des(y))}</text>`;
      ut += `<text x="${(V[0] + V[2]) / 2}" y="${GH - 8}" text-anchor="middle" class="navn">${x.navn}${x.enhet ? ` (${x.enhet})` : ""}</text><text transform="translate(13 ${(V[1] + V[3]) / 2}) rotate(-90)" text-anchor="middle" class="navn">${y.navn} (${y.enhet})</text>`;
      if (kurve) { const m = Math.max(2, Math.round(kurve.data.length * kurve.vis)); ut += `<polyline class="kurve" points="${kurve.data.slice(0, m).map(([a, b]) => `${sx(a).toFixed(1)},${sy(b).toFixed(1)}`).join(" ")}"/>`; } for (const { q } of punkter) ut += `<circle class="punkt" cx="${sx(q[0])}" cy="${sy(q[1])}" r="4.5"/>`;
      if (linje) { const [[a, b], [d, e]] = linje, k = (e - b) / (d - a), y0 = b + k * (x.min - a), y1 = b + k * (x.maks - a); ut += `<g clip-path="url(#rs-lab-klipp)"><line class="linje" x1="${sx(x.min)}" y1="${sy(y0)}" x2="${sx(x.maks)}" y2="${sy(y1)}"/></g>${linje.map(([u, v], i) => `<circle class="tak" data-i="${i}" cx="${sx(u)}" cy="${sy(v)}" r="9" tabindex="0" role="button" aria-label="Endepunkt ${i + 1} på linja: ${les(u, v)}. Flytt med piltastene."/>`).join("")}`; }
      $("rs-lab-graf").innerHTML = `<defs><clipPath id="rs-lab-klipp"><rect x="${V[0]}" y="${V[1]}" width="${V[2] - V[0]}" height="${V[3] - V[1]}"/></clipPath></defs>${ut}<g id="rs-lab-peker"></g>`; visPeker(); $("rs-lab-grafhjelp").textContent = linje ? "Dra i de to rundingene så linja følger punktene. Hold musa over grafen for å lese av." : kurve ? "Hold musa over grafen for å lese av." : X().linje && X().type === "punkt" ? "Etter tre målinger får du en linje du kan legge gjennom punktene." : "";
    }
    const les = (u, v) => `(${komma(u, akser[0].n)}; ${komma(v, akser[1].n)})`;
    function visPeker() { const g = $("rs-lab-peker"); if (!g) return; if (!peker) { g.innerHTML = ""; return; } const [u, v] = peker, a = sx(u), b = sy(v), venstre = a > 300, over = b > 40; g.innerHTML = `<line x1="${a}" x2="${a}" y1="${b}" y2="${V[3]}" class="peker"/><line x1="${V[0]}" x2="${a}" y1="${b}" y2="${b}" class="peker"/><text class="les" x="${a + (venstre ? -8 : 8)}" y="${b + (over ? -9 : 18)}" text-anchor="${venstre ? "end" : "start"}">${les(u, v)}</text>`; }
    const G_ = $("rs-lab-graf"); let tak = -1; const sted = (e) => { const r = G_.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * GB, ((e.clientY - r.top) / r.height) * GH]; }, inni = (u, v) => [klem(u, V[0], V[2]), klem(v, V[1], V[3])];
    G_.addEventListener("pointerdown", (e) => { if (!linje) return; const [u, v] = sted(e), d = linje.map(([a, b]) => Math.hypot(sx(a) - u, sy(b) - v)), i = d[0] < d[1] ? 0 : 1; if (d[i] > 22) return; tak = i; G_.setPointerCapture(e.pointerId); e.preventDefault(); });
    G_.addEventListener("pointermove", (e) => { if (!akser || rom !== "lab" || !id) return; const [u, v] = inni(...sted(e)); peker = [ix(u), iy(v)]; if (tak >= 0) { const annen = sx(linje[1 - tak][0]), min = 40; const w = tak ? Math.max(u, annen + min) : Math.min(u, annen - min); linje[tak] = [ix(klem(w, V[0], V[2])), iy(v)]; peker = linje[tak].slice(); visGraf(); } else visPeker(); });
    for (const n of ["pointerup", "pointercancel"]) G_.addEventListener(n, () => { tak = -1; }); G_.addEventListener("pointerleave", () => { if (tak < 0) { peker = null; visPeker(); } });
    G_.addEventListener("keydown", (e) => { const i = e.target.dataset?.i, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (i === undefined || !d) return; e.preventDefault(); const k = e.shiftKey ? 0.05 : 0.005, a = linje[i]; a[0] = klem(a[0] + d[0] * k * (akser[0].maks - akser[0].min), akser[0].min, akser[0].maks); a[1] = klem(a[1] + d[1] * k * (akser[1].maks - akser[1].min), akser[1].min, akser[1].maks); if (linje[1][0] - linje[0][0] < 0.1 * (akser[0].maks - akser[0].min)) a[0] -= d[0] * k * (akser[0].maks - akser[0].min); peker = a.slice(); visGraf(); G_.querySelector(`[data-i="${i}"]`).focus({ preventScroll: true }); });

    // ---------- Forsøkene: det som beveger seg. u går fra 0 til 1 mens det måles. ----------
    const naa = () => (kurve ? kurve.data[Math.min(kurve.data.length - 1, Math.floor(kurve.vis * (kurve.data.length - 1)))] : null), siste = () => punkter.at(-1)?.q;
    // Fargen til lyset med frekvensen f (10¹⁴ Hz). Over 7,5 er det ultrafiolett og vises svakt lilla.
    function lysfarge(f) { const l = 2998 / f; return l > 620 ? "255 70 50" : l > 580 ? "255 190 60" : l > 500 ? "110 255 110" : l > 460 ? "80 180 255" : l > 400 ? "110 90 255" : "190 120 255"; }
    const SCENE = {
      "lab-maanen"(u) {
        const [m, y0] = px("bunn"), [, y1] = px("topp"), [k] = px("kant"), r = k - m, V0 = (n) => X().punkt(p, n)[0], lagt = verdi, h = (v) => y0 + (y1 - y0) * (v / 520), y = h(V0(lagt)); c.fillStyle = skygge(m - r, m + r, "rgb(60 140 215 / .62)", "rgb(120 200 255 / .42)", "rgb(40 110 190 / .62)"); c.beginPath(); c.moveTo(m - r, y); c.lineTo(m - r, y0); c.ellipse(m, y0, r, r * 0.2, 0, Math.PI, 0, true); c.lineTo(m + r, y); c.fill();
        for (let i = 0; i < lagt; i++) { const a = m + (i % 2 ? 1 : -1) * r * (0.42 - 0.12 * ((i * 0.6) % 1)), b = y0 - 12 - Math.floor(i / 2) * 26 - (i % 2) * 9, s = 15 + p.v[i] * 0.42; c.fillStyle = ["#8b8d97", "#777983", "#9a9ca6"][i % 3]; c.beginPath(); for (let j = 0; j < 9; j++) { const w = (j * TAU) / 9, d = s * (0.82 + 0.2 * Math.sin(i * 5 + j * 2.3)); c.lineTo(a + d * Math.cos(w), b + d * 0.78 * Math.sin(w)); } c.fill(); c.fillStyle = "rgb(255 255 255 / .22)"; c.beginPath(); c.ellipse(a - 4, b - 6, s * 0.45, s * 0.25, -0.4, 0, TAU); c.fill(); }
        c.fillStyle = "rgb(190 230 255 / .55)"; c.beginPath(); c.ellipse(m, y, r, r * 0.17, 0, 0, TAU); c.fill(); skjermtekst("skjerm", `${komma(X().punkt(p, lagt)[1] * (gaar ? 1 + 0.004 * Math.sin(tid * 50) : 1), 0)} g`);
      },
      "lab-gruva"() {
        const [m, y] = px("blokk"), [k] = px("blokk-b"), n = naa(), t = n ? n[1] : p.T0, w = k - m; if (gaar || t > 30) lys(m, y, w * 1.9, "255 90 30", klem((t - 20) / 75) * 0.75); const a = (gaar ? 0.5 : 0) * (verdi / 300); if (a) { const [x, z] = px("blokk-t"); lys(x - 66, z - 90, 70, "255 130 50", a + 0.2 + 0.1 * Math.sin(tid * 12)); }
        skjermtekst("effekt", `${verdi} W`, "#ffcd5a"); skjermtekst("skjerm", `${komma(t, 1)} °C`);
      },
      "lab-stormen"(u) {
        const [m, y0] = px("topp"), [, y1] = px("bunn"), [k] = px("kant"), r = 9 + 17 * Math.sqrt(verdi / 100), v = Math.sqrt(X().punkt(p, verdi)[0]); for (let i = 0; i < 26; i++) { const a = (tid * 0.05 * (1 + (i % 3)) + i * 0.173) % 1; lys(m + (k - m) * 0.75 * Math.sin(i * 2.1 + tid * 0.6), y1 + (y0 - y1) * a, 26, "255 170 60", 0.16 * Math.sin(a * Math.PI)); }
        const w = u === null ? 0 : klem(u * 1.08) ** 1.15, y = y0 + 20 + (y1 - y0 - 30 - r) * w; if (u !== null && u > 0.1) { const g = c.createLinearGradient(0, y - 90, 0, y); g.addColorStop(0, "rgb(255 240 200 / 0)"); g.addColorStop(1, "rgb(255 240 200 / .4)"); c.fillStyle = g; c.fillRect(m - r * 0.7, y - 90, r * 1.4, 90); } const g = c.createRadialGradient(m - r * 0.35, y - r * 0.4, 1, m, y, r); g.addColorStop(0, "#fff"); g.addColorStop(0.4, "#aab4cc"); g.addColorStop(1, "#2c3550"); rund(g, m, y, r);
        skjermtekst("skjerm", u !== null ? `${komma(v * klem(u * 5), 2)} m/s` : siste() ? `${komma(Math.sqrt(punkter.at(-1).q[0]), 2)} m/s` : "– m/s");
      },
      "lab-rommet"(u) {
        const [m, y0] = px("feste"), [, y1] = px("ned"), l = X().punkt(p, verdi)[0], l1 = X().punkt(p, 10)[0], sv = u === null ? 0 : 10 * Math.sin(u * 26) * Math.exp(-u * 4), y = y0 + (y1 - y0) * (0.36 + 0.5 * ((l - p.l0) / (l1 - p.l0))) + sv, n = Math.round(verdi * 2), h = 9; strek("#0b1024", 9, [m, y0], [m, y]); strek("#c7d2ee", 5, [m, y0], [m, y]); c.setLineDash([3, 7]); strek("rgb(70 80 120 / .8)", 5, [m, y0], [m, y]); c.setLineDash([]);
        strek("#8f9dca", 5, [m, y], [m, y + 14]); const b = 34 + verdi * 2.2, t = 26 + verdi * 6; c.fillStyle = "#0b1024"; c.beginPath(); c.roundRect(m - b - 2, y + 12, 2 * b + 4, t + 4, 7); c.fill(); c.fillStyle = skygge(m - b, m + b, "#59648a", "#e6ecfb", "#7c89b3", "#2a3356"); c.beginPath(); c.roundRect(m - b, y + 14, 2 * b, t, 6); c.fill(); skriv(`${komma(verdi, 1)} kg`, m, y + 14 + t / 2, "#fff", 22);
        c.setLineDash([6, 6]); strek("rgb(127 231 255 / .8)", 2, [m, y], [m + 150, y]); c.setLineDash([]); if (siste() && punkter.at(-1).v === verdi) skriv(`${komma(siste()[0], 3)} m`, m + 196, y - 22, "#7fe7ff", 26, "left");
      },
      "lab-gul"() { SCENE["lab-isen"]([[255, 252, 215], [214, 188, 78], "205 170 50", "250 235 150"]); }, "lab-blaa"() { SCENE["lab-isen"]([[225, 238, 255], [60, 120, 235], "50 110 230", "150 195 255"]); },
      "lab-isen"(f) {   // f: fargene til isen og væska
        const [i0, i1, v0, v1] = Array.isArray(f) ? f : [[240, 250, 255], [120, 185, 235], "80 165 235", "190 230 255"], varmt = Array.isArray(f) ? 1e9 : 40;
        const [m, y0] = px("bunn"), [, y1] = px("topp"), [k] = px("kant"), r = k - m, n = naa(), K = X().kurve(p, kurve ? kurve.x : verdi), t = n ? n[0] : 0, sm = klem((t - K.a) / (K.b - K.a)), hv = (y0 - y1) * 0.42 * sm, y = y0 - hv;
        if (sm > 0.01) { c.fillStyle = `rgb(${v0} / .5)`; c.beginPath(); c.moveTo(m - r, y); c.lineTo(m - r, y0); c.ellipse(m, y0, r, r * 0.17, 0, Math.PI, 0, true); c.lineTo(m + r, y); c.fill(); rund(`rgb(${v1} / .5)`, m, y, r, r * 0.13); }
        const s = 46 * Math.cbrt(1 - sm); if (s > 4) for (const [a, b, w] of [[-0.42, 0, 0.12], [0.44, 0, -0.1], [0, 1, 0.3], [-0.5, 1.35, -0.3], [0.52, 1.1, 0.15]]) { const x = m + a * r, z = y0 - s * 0.62 - b * s * 0.98 - hv * 0.75; c.save(); c.translate(x, z); c.rotate(w); const g = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); g.addColorStop(0, `rgb(${i0.join(" ")} / .95)`); g.addColorStop(1, `rgb(${i1.join(" ")} / .85)`); c.fillStyle = g; c.strokeStyle = "rgb(255 255 255 / .8)"; c.lineWidth = 2; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, 6); c.fill(); c.stroke(); c.restore(); }
        const [q1, q2] = px("plate"); if (gaar) lys(q1, q2 - 20, 210, "255 100 40", 0.25 + (0.5 * verdi) / X().bryter.maks); if (n && n[1] > varmt) for (let i = 0; i < 5; i++) { const a = (tid * 0.5 + i / 5) % 1; lys(m + Math.sin(i * 3 + tid) * 30, y - 130 * a, 30, "220 235 255", 0.3 * (1 - a)); } skjermtekst("effekt", `${verdi} W`, "#ffcd5a"); skjermtekst("skjerm", `${komma(n ? n[1] : p.T0, 1)} °C`);
      },
      "lab-ekstra"() {
        const [x, y] = px("stein"), [a, b] = px("ror"), n = naa(), A = n ? n[1] : X().kurve(p, verdi).y(0), ren = klem((A - p.b) / 1800, 0.05, 1); lys(x, y, 120, "120 255 90", 0.25 + 0.3 * ren + 0.05 * Math.sin(tid * 5)); if (Math.random() < 0.15 + 0.7 * ren) glimt.push({ t: 0, x: a + (Math.random() - 0.5) * 34, y: b + (Math.random() - 0.5) * 34 }); for (const g of glimt) { g.t += 0.05; lys(g.x, g.y, 34 * (1 - g.t), "220 255 190", 1 - g.t); } while (glimt[0]?.t >= 1) glimt.shift();
        c.setLineDash([7, 6]); strek("rgb(127 231 255 / .9)", 2.5, [x + 14, y - 30], [a - 4, b + 14]); c.setLineDash([]); skriv(`${verdi} cm`, (x + a) / 2 - 58, (y + b) / 2 - 18, "#7fe7ff", 26); skjermtekst("skjerm", `${komma(A, 0)} Bq`);
      },
      "lab-magnet"(u) {
        const [x0, y] = px("w0"), [x1] = px("w1"), I = verdi / 10; if (verdi) { for (let i = 0; i < 14; i++) { const k = (tid * (0.1 + 0.35 * I) + i / 14) % 1; lys(x0 + (x1 - x0) * k, y, 20 + 12 * I, "255 200 90", 0.35 + 0.55 * I); } T_pil((x0 + x1) / 2 + 175, y - 34, (x0 + x1) / 2 + 175 + 40 + 60 * I, y - 34, "#ffcd5a"); } skriv(`I = ${komma(verdi, 1)} A`, (x0 + x1) / 2 + 225, y - 66, "#ffcd5a", 26);
        const m = (x0 + x1) / 2; if (verdi) { const l = 24 + 70 * I; strek("#ff8a5a", 6, [m - 170, y + 30], [m - 170, y + 30 + l]); c.fillStyle = "#ff8a5a"; c.beginPath(); c.moveTo(m - 170, y + 46 + l); c.lineTo(m - 182, y + 26 + l); c.lineTo(m - 158, y + 26 + l); c.fill(); skriv("F", m - 198, y + 40 + l / 2, "#ff8a5a", 28); } skjermtekst("skjerm", `${komma(X().punkt(p, verdi)[1] + (gaar ? 0.002 * Math.sin(tid * 40) : 0), 2)}${gaar ? "" : ""} N`);
      },
      "lab-planet"(u) {
        const [x0, y] = px("lampe"), [x1] = px("plate"), [xr] = px("ring"), f = lysfarge(verdi), uv = 2998 / verdi < 400; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgb(${f} / ${uv ? 0.4 : 0.75})`); g.addColorStop(1, `rgb(${f} / ${uv ? 0.22 : 0.4})`); c.fillStyle = g; c.beginPath(); c.moveTo(x0, y - 13); c.lineTo(x1 - 6, y - 34); c.lineTo(x1 - 6, y + 34); c.lineTo(x0, y + 13); c.fill(); c.restore(); lys(x1 - 8, y, 70, f, 0.6); const q = X().punkt(p, verdi), E = q ? q[1] : 0;
        if (E) for (let i = 0; i < 12; i++) { const k = (tid * (0.25 + 0.55 * Math.sqrt(E)) + i / 12) % 1, b = y + ((i * 37) % 60) - 30; lys(x1 - 10 + (xr - x1 + 10) * k, b * (1 - k * 0.3) + y * k * 0.3, 13, "150 220 255", 0.95); rund("#dff4ff", x1 - 10 + (xr - x1 + 10) * k, b * (1 - k * 0.3) + y * k * 0.3, 3.5); } skriv(uv ? "ultrafiolett" : "synlig lys", (x0 + 40), y - 52, `rgb(${f})`, 22); skjermtekst("skjerm", punkter.at(-1)?.v === verdi ? `${komma(siste()[1], 2)} eV` : "– eV");
      },
      "lab-vrak"(u) {
        const [x0, y] = px("bane0"), [x1] = px("bane1"), [, ys] = px("skinne"), [f0] = px("felt0"), [f1] = px("felt1"), h = 74 + p.l * 5, w = 150, k = u === null ? 0 : klem(u), x = x0 + 30 + (x1 - x0 - 60) * k, m = ys - 40 - h / 2; for (let a = f0 + 22; a < f1; a += 40) for (let b = 502; b < ys - 30; b += 38) { strek("rgb(255 225 225 / .55)", 2.5, [a - 6, b - 6], [a + 6, b + 6]); strek("rgb(255 225 225 / .55)", 2.5, [a - 6, b + 6], [a + 6, b - 6]); }
        const inn = x + w / 2 > f0 && x - w / 2 < f0 || x + w / 2 > f1 && x - w / 2 < f1; c.fillStyle = "#0b1024"; c.beginPath(); c.roundRect(x - w / 2 - 8, ys - 32, w + 16, 22, 6); c.fill(); c.fillStyle = "#e4572e"; c.beginPath(); c.roundRect(x - w / 2 - 5, ys - 30, w + 10, 16, 5); c.fill(); for (const s of [-1, 1]) { rund("#0b1024", x + s * w * 0.36, ys - 9, 12); rund("#aab7dc", x + s * w * 0.36, ys - 9, 7); } c.lineJoin = "round"; for (let i = 4; i >= 0; i--) { c.strokeStyle = "#3a1a08"; c.lineWidth = 9; c.strokeRect(x - w / 2 + i * 3, m - h / 2 - i * 3 + 6, w, h); c.strokeStyle = ["#ffcf9a", "#e59a58", "#d08040", "#b8652e", "#9a4f22"][i]; c.lineWidth = 5; c.strokeRect(x - w / 2 + i * 3, m - h / 2 - i * 3 + 6, w, h); } if (inn && u !== null) lys(x, m, 130, "120 210 255", 0.2 + verdi * 0.3);
        T_pil(x0 + 10, m - h / 2 - 50, x0 + 40 + 60 * verdi, m - h / 2 - 50, "#7dffb2"); skriv(`${komma(verdi, 1)} m/s`, x0 + 60, m - h / 2 - 80, "#7dffb2", 26); const S = X().punkt(p, verdi)[1]; skjermtekst("skjerm", `${komma(u !== null ? (inn ? S : p.u) : siste() ? siste()[1] : p.u, 2)} V`);
      },
      "lab-kraft"() {
        const [x0, y] = px("skyv0"), [x1] = px("skyv1"), q = X().punkt(p, verdi), x = x0 + 12 + (x1 - x0 - 24) * ((verdi - 2) / 18), a = klem(q[0] / 4); lys((x0 + x) / 2, y + 66, (x - x0) / 2 + 50, "255 130 50", 0.15 + 0.5 * a);
        for (let i = 0; i < 9; i++) { const k = (tid * (0.08 + 0.4 * a) + i / 9) % 1; lys(x0 - 20 + (x - x0 + 20) * k, y + 66, 15 + 9 * a, "255 215 120", 0.45 + 0.4 * a); } c.fillStyle = "#0b1024"; c.beginPath(); c.roundRect(x - 19, y - 22, 38, 46, 7); c.fill(); c.fillStyle = skygge(x - 16, x + 16, "#c8431f", "#ff9a5c", "#c8431f"); c.beginPath(); c.roundRect(x - 16, y - 19, 32, 40, 5); c.fill(); skriv(`${komma(verdi, 1)} Ω`, x, y + 188, "#ffb27a", 26);
        const [vx, vy] = px("volt"); const d = gaar ? 0.01 * Math.sin(tid * 40) : 0, [ax, ay] = px("skjerm"); skjermtekst("skjerm", `${komma(q[0] + d, 2)} A`, "#ffcd5a"); skjermtekst("volt", `${komma(q[1] + d, 1)} V`); skriv("Strømmen i kretsen", ax + 30, ay + 118, "#ffcd5a", 21); skriv("Spenningen over polene", vx, vy - 142, "#7dffb2", 21);
      },
      "lab-skred"(u) {
        const [x0, y] = px("is0"), [x1] = px("is1"), [vx, vy] = px("vinsj"), k = u === null ? 0 : klem(u), x = x0 + 95 + (x1 - x0 - 250) * k, S = X().punkt(p, verdi)[1], n = Math.round(verdi * 2); if (gaar) for (let i = 0; i < 7; i++) lys(x - 90 - i * 13, y - 4 - 8 * Math.abs(Math.sin(tid * 9 + i * 2)), 15, "230 240 255", 0.4 * (1 - i / 7));
        strek("#0b1024", 6, [x + 84, y - 22], [vx - 24, vy - 14]); strek("#e8edfb", 3, [x + 84, y - 22], [vx - 24, vy - 14]); for (const s of [-1, 1]) strek("#59648a", 6, [x + s * 48, y - 8], [x + s * 48, y - 30]); c.lineCap = "round"; strek("#0b1024", 13, [x - 82, y - 5], [x + 70, y - 5], [x + 90, y - 22]); strek("#ff9a5c", 7, [x - 82, y - 5], [x + 70, y - 5], [x + 90, y - 22]); c.lineCap = "butt"; c.fillStyle = "#0b1024"; c.beginPath(); c.roundRect(x - 78, y - 46, 156, 20, 5); c.fill(); c.fillStyle = skygge(x - 74, x + 74, "#8a5a32", "#d9a066", "#8a5a32"); c.beginPath(); c.roundRect(x - 75, y - 43, 150, 14, 4); c.fill();
        for (let i = 0; i < n; i++) { const a = x - 52 + (i % 5) * 26, b = y - 48 - Math.floor(i / 5) * 23; c.fillStyle = "#0b1024"; c.beginPath(); c.roundRect(a - 12, b - 22, 24, 23, 4); c.fill(); c.fillStyle = skygge(a - 10, a + 10, "#6c78a2", "#e6ecfb", "#59648a"); c.beginPath(); c.roundRect(a - 10, b - 20, 20, 19, 3); c.fill(); }
        skriv(`${komma(verdi, 1)} kg lodd`, x, y - 78 - Math.ceil(n / 5) * 23, "#fff", 24); skjermtekst("skjerm", u !== null ? `${komma(S * klem(u * 6) * (1 + 0.01 * Math.sin(tid * 37)), 2)} N` : siste() ? `${komma(siste()[1], 2)} N` : "– N");
      },
      "lab-stjerna"() {
        const [x, y0] = px("lampe"), [, y] = px("plate"), [x1] = px("plate-b"), n = naa(), T = n ? n[1] : 20, b = x1 - x, s = (20 / verdi) ** 2, a = gaar ? 1 : 0.35; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, y0, 0, y); g.addColorStop(0, `rgb(255 214 130 / ${0.75 * a})`); g.addColorStop(1, `rgb(255 200 110 / ${(0.08 + 0.4 * s) * a})`); c.fillStyle = g; c.beginPath(); c.moveTo(x - 40, y0 + 5); c.lineTo(x + 40, y0 + 5); c.lineTo(x + b, y); c.lineTo(x - b, y); c.fill(); c.restore(); lys(x, y0 + 4, 120, "255 225 150", a);
        lys(x, y, b * 1.1, "255 120 40", klem((T - 20) / 60) * 0.7); const h = x + b + 14; c.setLineDash([7, 6]); strek("rgb(127 231 255 / .9)", 2.5, [h - 95, y0 + 8], [h - 95, y - 8]); c.setLineDash([]); skriv(`${verdi} cm`, h - 40, (y0 + y) / 2, "#7fe7ff", 28); skjermtekst("skjerm", `${komma(T, 1)} °C`);
      },
      "lab-ringen"(u) {
        const [x, y] = px("akse"), [x1] = px("ute"), R0 = (x1 - x) * (0.5 + 0.45 * ((p.r - 40) / 45)), v = u === null ? 0.5 : 0.5 + TAU * verdi * gaar.t, a = x + R0 * Math.cos(v), b = y + R0 * 0.19 * Math.sin(v), S = X().punkt(p, verdi)[1]; if (gaar) { c.lineWidth = 9; for (let i = 1; i < 12; i++) { const w = v - 0.09 * i * Math.min(1.6, verdi); lys(x + R0 * Math.cos(w), y + R0 * 0.19 * Math.sin(w), 30, "120 200 255", 0.5 * (1 - i / 12)); } }
        strek("#0b1024", 12, [x, y], [a, b]); strek("#c7d2ee", 7, [x, y], [a, b]); const r = 25 + 14 * p.m + 5 * Math.sin(v), g = c.createRadialGradient(a - r * 0.35, b - r * 0.4, 1, a, b, r); g.addColorStop(0, "#fff"); g.addColorStop(0.35, "#ffb27a"); g.addColorStop(1, "#8a2f12"); rund("#0b1024", a, b, r + 3); rund(g, a, b, r); rund("#59648a", x, y, 16, 11); rund("#c7d2ee", x, y - 3, 12, 8);
        skriv(`${komma(verdi, 1)} omdreininger per sekund`, x, y - 210, "#7fe7ff", 26); skjermtekst("skjerm", u !== null ? `${komma(p.S + (S - p.S) * klem(u * 6), 1)} N` : siste() ? `${komma(siste()[1], 1)} N` : `${komma(p.S, 1)} N`);
      },
      "lab-mork"(u) {
        const [k0, y] = px("kanon"), [k1] = px("krystall"), [g0] = px("glass"), [, gt] = px("glass-t"), [mx, my] = px("skjerm-m"), [mr] = px("skjerm-r"), r = X().punkt(p, verdi)[1], full = (mr - mx) * 0.92, R1 = (r / 36) * full, h = (r / 36) * (y - gt) * 0.95, paa = u !== null || punkter.at(-1)?.v === verdi, st = u === null ? 1 : klem(u * 1.3); lys(k0 + 40, y, 70, "255 170 90", 0.7);
        if (paa) { strek("rgb(140 210 255 / .85)", 3, [k0 + 40, y], [k1, y]); for (const s of [-1, 1]) strek("rgb(140 255 190 / .5)", 2.5, [k1, y], [g0, y + s * h]); strek("rgb(140 210 255 / .4)", 2, [k1, y], [g0, y]); c.save(); c.globalCompositeOperation = "lighter"; const n = Math.round(1500 * st * st); c.fillStyle = "rgb(130 255 170 / .55)"; for (let i = 0; i < n; i++) { const q = (i * 0.61803) % 1, z = (i * 0.7548776) % 1, w = TAU * q, d = i % 6 === 0 ? full * 0.1 * Math.sqrt(z) : R1 + full * 0.035 * (z + ((i * 0.5698402) % 1) - 1); c.fillRect(mx + d * Math.cos(w) - 1.6, my + d * Math.sin(w) - 1.6, 3.2, 3.2); } c.restore(); lys(mx, my, 40, "150 255 190", 0.7 * st);
          if (u === null) { strek("#ffcd5a", 3, [mx, my], [mx + R1 * 0.707, my - R1 * 0.707]); skriv(`r = ${komma(siste()[1], 1)} mm`, mx, my + full * 0.62, "#ffcd5a", 26); } } skjermtekst("skjerm", `${komma(verdi, 2)} kV`);
      },
      "lab-rela"(u) {
        const [x0, y0] = px("r0"), [x1, y1] = px("r1"), g = 1 / Math.sqrt(1 - verdi * verdi), L1 = 118, w = 2 * L1 * verdi * g, m = (y0 + y1) / 2 - 6, s = (x0 + x1) / 2 - w / 2, k = u === null ? 0 : klem(u), x = s + w * k, opp = m - L1 / 2, ned = m + L1 / 2; c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.lineCap = "round"; for (let i = 0; i < 40; i++) rund("rgb(255 255 255 / .35)", x0 + ((i * 197) % (x1 - x0)), y0 + ((i * 89) % (y1 - y0)), 1 + (i % 3) * 0.5);
        const speil = (q, a) => { c.globalAlpha = a; strek("#c7d2ee", 9, [q - 38, opp - 8], [q + 38, opp - 8]); strek("#c7d2ee", 9, [q - 38, ned + 8], [q + 38, ned + 8]); strek("rgb(127 231 255 / .5)", 2, [q - 38, opp - 8], [q - 38, ned + 8]); strek("rgb(127 231 255 / .5)", 2, [q + 38, opp - 8], [q + 38, ned + 8]); c.globalAlpha = 1; }; if (gaar || siste()) { speil(s + w / 2, 0.25); speil(s + w, 0.25); } speil(x, 1);
        const vei = [[s, ned]]; if (k > 0.5) vei.push([s + w / 2, opp]); const py = k < 0.5 ? ned - 2 * L1 * k : opp + 2 * L1 * (k - 0.5); vei.push([x, py]); if (k) strek("rgb(255 214 90 / .8)", 4, ...vei); lys(x, py, 34, "255 225 120", 1); rund("#fffbe0", x, py, 7); T_pil((x0 + x1) / 2 - 60, y1 - 62, (x0 + x1) / 2 - 20 + 90 * verdi, y1 - 62, "#7dffb2"); skriv(`v = ${komma(verdi, 2)} · c`, (x0 + x1) / 2, y1 - 92, "#7dffb2", 25);
        skriv(u !== null ? `${komma(X().punkt(p, verdi)[1] * k, 1)} ns` : punkter.at(-1)?.v === verdi ? `${komma(siste()[1], 1)} ns` : "– ns", (x0 + x1) / 2, y0 + 44, "#ffcd5a", 40); skriv("Tida opp og ned, målt av deg", (x0 + x1) / 2, y0 + 84, "#c7d2ee", 21); skriv("Simulering", x1 - 74, y1 - 24, "#8f9dca", 19); c.lineCap = "butt";
      },
    };
    const glimt = [];
    function tegnLab(dt) {
      if (!id) { const b = satt("lab-tom", "lab-full", L.PROVER.filter((m) => !R.romStengt(m)).map((m) => { const k = m.id.slice(4), [u1, v0] = PKT.hylle["hoyre-" + k], [u0, v1] = PKT.hylle["nede-" + k]; return [u0 + 0.015, v0 + 0.012, u1 - 0.01, v1 - 0.045]; })); if (b) c.drawImage(b, 0, 0, B, H); return; }
      const b = bilde(id); if (b) c.drawImage(b, 0, 0, B, H); let u = null; if (!b && !gaar) return; if (gaar) { gaar.t += dt; u = klem(gaar.t / gaar.T); if (kurve) { const v = Math.round(u * 60) / 60; if (v !== kurve.vis) { kurve.vis = v; visGraf(); } } } c.save(); SCENE[id](u); c.restore(); if (gaar && gaar.t >= gaar.T) maalt();
    }

    // ---------- Bildet ----------
    function plasser() {   // knappene over delene og prøvene
      if (id) return; const [f, h] = flate(), r = rett(f, h, { u: 0.5, v: 0.5, z: 1 }), sett = (e, x, y) => { e.style.left = `${r.x + x * r.s}px`; e.style.top = `${r.y + y * r.s}px`; };
      if (rom === "motor") for (const e of $("rs-motor-deler").children) { const d = DEL[e.dataset.id].r; sett(e, ((d[0] + d[2]) / 2) * B, e.dataset.id === "mot4" ? d[1] * H + 18 : d[3] * H - 14); } else for (const e of $("rs-lab-hylle").children) { const k = e.dataset.id.slice(4), [u1, v0] = PKT.hylle["hoyre-" + k], [u0, v1] = PKT.hylle["nede-" + k]; sett(e, u0 * B, v0 * H - 4); e.style.width = `${(u1 - u0) * B * r.s}px`; e.style.height = `${(v1 - v0) * H * r.s}px`; }
    }
    let maalt_ = "";
    function tegn(dt) {
      tid += dt; flytt(dt); const [f, h] = flate(), n = [T.b, T.h, f, rom, id].join(); if (n !== maalt_) { maalt_ = n; plasser(); if (rom !== "motor" || !id) flytt(0); } U = rett(f, h); c.setTransform(T.px, 0, 0, T.px, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; c.fillStyle = "#070c1c"; c.fillRect(0, 0, T.b, T.h); const sk = start && !rolig ? Math.min(1, start.t / 1.5) * (start.t > 3.6 ? Math.max(0, 1 - (start.t - 3.6) / 1.4) : 1) * 4 : 0;
      c.save(); c.beginPath(); c.rect(0, 0, f, h); c.clip(); c.setTransform(T.px * U.s, 0, 0, T.px * U.s, (U.x + sk * Math.sin(tid * 71)) * T.px, (U.y + sk * Math.cos(tid * 83)) * T.px); c.imageSmoothingQuality = "high"; if (rom === "motor") tegnMotor(dt); else tegnLab(dt); c.restore();
    }

    // ---------- Knappene ----------
    $("rs-motor-deler").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) velgDel(b.dataset.id); }); $("rs-lab-hylle").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) velgProve(b.dataset.id); });
    $("rs-motor-skjema").addEventListener("submit", (e) => { e.preventDefault(); provDel(); }); $("rs-motor-verdi").addEventListener("input", () => lesTall("rs-motor-verdi", "rs-motor-leses")); $("rs-motor-ny").onclick = () => { nyDel(true); $("rs-motor-verdi").focus(); }; $("rs-motor-ut-del").onclick = tilRommet; $("rs-motor-start").onclick = startMotor; $("rs-motor-vekk").onclick = () => { $("rs-motor-vekk").hidden = true; o.vekk(); }; $("rs-motor-liste").onclick = o.deler;
    $("rs-motor-ut").onclick = $("rs-lab-ut").onclick = ut; $("rs-lab-trening").onclick = o.skole; $("rs-lab-ut-prove").onclick = tilHylla; $("rs-lab-maal").onclick = maal; $("rs-lab-tom").onclick = () => { tom(); visBryter(); visGraf(); }; $("rs-lab-ny").onclick = () => { nyProve(); visForsok(); $("rs-lab-verdi-inn").focus({ preventScroll: true }); };
    $("rs-lab-verdi-inn").addEventListener("input", (e) => { if (gaar) { e.target.value = verdi; return; } verdi = Number(Number(e.target.value).toFixed(3)); if (kurve || X().type === "kurve") { kurve = null; linje = null; akser = X().akser(p, verdi); visGraf(); } $("rs-lab-leses").textContent = ""; visBryter(); });
    $("rs-lab-skjema").addEventListener("submit", (e) => { e.preventDefault(); svarLab(); }); $("rs-lab-svar-inn").addEventListener("input", () => lesTall("rs-lab-svar-inn", "rs-lab-leses"));
    function ut() { if (start) return; id = null; gaar = null; o.ut(); }
    const tilbake = () => { if (start) return; if (id) (rom === "motor" ? tilRommet : tilHylla)(); else ut(); };   // Escape
    return { apneMotor, apneLab, tegn, tilbake, velgDel, velgProve, get id() { return id; }, get p() { return p; }, get punkter() { return punkter; }, get kurve() { return kurve; }, get linje() { return linje; }, set linje(l) { linje = l; visGraf(); }, get start() { return start; } };
  }
  window.DRAAPE_ROM = { lag };
})();
