// Siste dråpe: motorrommet og laboratoriet. Bildene er fra Blender (bygg/blender/spill_rom.py), og alt som beveger seg, tegnes oppå dem her.
// Fysikken og tekstene er i draape-rom-fysikk.js, reglene i draape-lager.js, og punktene i bildene i draape-punkter.js (laget av spill_rom.sh).
(function () {
  "use strict";
  const F = window.DRAAPE_ROMFYSIKK, L = window.DRAAPE_LAGER, PKT = window.DRAAPE_PUNKTER, B = 1600, H = 900, TAU = Math.PI * 2, MONO = "ui-monospace, Menlo, Consolas, monospace", SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), glatt = (u) => { u = klem(u); return u * u * (3 - 2 * u); }, komma = (x, n = 0) => Sim.komma(x, n), tall = (x, n = 3) => Sim.tall(x, n);
  // Delene i motorrommet: verden, punktet i bildet, og utsnittet som viser delen (andel av bildet)
  const DEL = {
    mot1: { p: "plata", r: [0.062, 0.232, 0.2, 0.47] }, mot2: { p: "pumpa", r: [0.004, 0.55, 0.215, 0.835] }, mot3: { p: "tanken", r: [0.83, 0.2, 0.99, 0.8] },
    mot4: { p: "spolen", r: [0.442, 0.305, 0.665, 0.615] }, mot5: { p: "drivstoff", r: [0.655, 0.645, 0.829, 0.87] }, mot6: { p: "generator", r: [0.25, 0.66, 0.415, 0.89] },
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
    function mal() { if (rom !== "motor" || !id) return [0.5, 0.5, 1]; const [u, v] = PKT.motor[DEL[id].p]; return [u, v, 1.55]; }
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
      const X = F.MOTOR[id]; $("rs-motor-navn").textContent = X.navn; $("rs-motor-sporsmal").textContent = X.sporsmal; $("rs-motor-verdier").innerHTML = tabell(X.tabell(p, komma)); $("rs-motor-hva").textContent = X.hva; $("rs-motor-enhet").textContent = X.enhet; $("rs-motor-verdi").value = ""; $("rs-motor-leses").textContent = ""; $("rs-motor-hint").textContent = X.hint;
      $("rs-motor-skjema").hidden = false; $("rs-motor-ny").hidden = true;
    }
    function provDel() {
      const v = lesTall("rs-motor-verdi", "rs-motor-leses"), X = F.MOTOR[id]; if (!v) { if (!$("rs-motor-verdi").value.trim()) $("rs-motor-leses").textContent = "Skriv inn det du har regnet ut."; $("rs-motor-verdi").focus(); return; }
      q = X.maal(p, v); const ok = F.riktigMotor(id, p, v), ny = !beste[id]; svart = ok ? "ok" : q < 1 ? "lav" : "hoy";
      if (ok) { R.stiltInn(id); o.lagreBeste(); o.medLyd((x) => x.landet(3)); kort("rs-motor-svar", "presis", "Riktig stilt inn!", `${X.ok}${ny ? " Du fikk ett krystall." : ""}${R.motorKlar() > o.motor() ? " Nå kan motoren startes." : ""}`); $("rs-motor-skjema").hidden = $("rs-motor-nye").hidden = true; $("rs-motor-verdier").classList.remove("nye"); $("rs-motor-ny").hidden = false; $("rs-motor-ny").focus({ preventScroll: true }); $("rs-motor-ut-del").focus({ preventScroll: true }); }
      else { o.medLyd((x) => x.smell()); kort("rs-motor-svar", "", q < 1 ? "For lite" : "For mye", `Du stilte inn ${tall(v, 3)} ${X.enhet}. ${X[svart]}`); nyeTall(true); $("rs-motor-nye").scrollIntoView({ block: "nearest" }); $("rs-motor-verdi").focus({ preventScroll: true }); }
    }
    let vist = 0;   // viseren på måleren kommer etter
    const tilRommet = () => { id = null; visMotor(); $("rs-motor-tittel").focus({ preventScroll: true }); };
    function startMotor() { const til = R.motorKlar(); start = { t: 0, fra: o.motor(), til }; o.settMotor(til); o.medLyd((x) => x.motor(true)); visMotor(); if (rolig) start.t = 99; }
    function ferdigStart() { const { til, fra } = start; start = null; o.medLyd((x) => { x.motor(false); x.landet(3); }); visMotor(); $("rs-motor-om").textContent = til > 1 ? "Full kraft! Nå er Nordlys raskere enn noen gang." : "Motoren går! Lysene i skipet kommer på igjen, og i hangaren ligger en ny flamme til Dråpen."; $("rs-motor-vekk").hidden = fra > 0; if (!fra) $("rs-motor-vekk").focus({ preventScroll: true }); }

    // Måleren og en liten animasjon for hver del, på en gjennomsiktig skjerm over delen
    function holo(X, x, y) {
      const b = 330, h = 210; const [f_, h_] = flate(), v0 = -U.x / U.s, o0 = -U.y / U.s; x = klem(x - b / 2, v0 + 10, v0 + f_ / U.s - b - 10); y = klem(y, o0 + 10, o0 + h_ / U.s - h - 10); c.save(); c.translate(x, y); c.fillStyle = "rgb(5 20 38 / .84)"; c.strokeStyle = "rgb(127 231 255 / .75)"; c.lineWidth = 2; c.beginPath(); c.roundRect(0, 0, b, h, 12); c.fill(); c.stroke();
      const u = 0.5 * vist, f = svart === "ok" ? "#7dffb2" : svart ? "#ffb35a" : "#7fe7ff", x0 = 24, w = b - 48; c.font = `600 17px ${SANS}`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#b4bfda"; c.fillText(X.kort, x0, 156);
      c.fillStyle = "rgb(140 165 220 / .25)"; c.beginPath(); c.roundRect(x0, 178, w, 14, 7); c.fill(); c.fillStyle = "rgb(125 255 178 / .75)"; c.fillRect(x0 + w * 0.47, 176, w * 0.06, 18); if (vist > 0.01) { const m = x0 + w * klem(u, 0.01, 0.99); c.fillStyle = f; c.beginPath(); c.moveTo(m, 180); c.lineTo(m - 8, 171); c.lineTo(m + 8, 171); c.fill(); c.fillRect(m - 2, 176, 4, 20); }
      c.beginPath(); c.rect(4, 4, b - 8, 140); c.clip(); c.lineCap = "round"; HOLO[id](vist, f, b); c.restore();
    }
    const HOLO = {
      mot1(u, f, b) { const m = b / 2; for (let i = 0; i < 9; i++) { const y = 22 + i * 13; T_pil(40 + 8 * Math.sin(tid * 4 + i), y, 62, y, "#ff9b6a"); } const bul = u && u < 0.97 ? 14 : u > 1.03 ? -12 : 0; strek("#c7d2ee", 9, ...Array.from({ length: 13 }, (_, i) => [m - 20 + bul * Math.sin((i / 12) * Math.PI), 20 + i * 9])); for (const y of [30, 60, 90, 120]) T_pil(m + 90, y, m + 90 - 62 * klem(u, 0.02, 1.6), y, f); if (u && u < 0.97) for (let i = 0; i < 12; i++) { const k = (tid * 1.8 + i / 12) % 1; rund(`rgb(220 240 255 / ${0.8 * (1 - k)})`, m - 10 + 110 * k, (i % 2 ? 16 : 134) + (i % 5 - 2) * 9 * k, 3 + 5 * k); } },
      mot2(u, f, b) { c.strokeStyle = "#8f9dca"; c.lineWidth = 3; c.strokeRect(b / 2 - 70, 24, 140, 110); const h = 100 * klem(u / 2, 0, 1); c.fillStyle = "rgb(255 180 80 / .55)"; c.fillRect(b / 2 - 68, 132 - h, 136, h); c.setLineDash([7, 6]); strek("#7dffb2", 2.5, [b / 2 - 84, 82], [b / 2 + 84, 82]); c.setLineDash([]); if (u) for (let i = 0; i < 7; i++) { const k = (tid * (0.6 + u) + i / 7) % 1; rund("#ffc46a", b / 2 - 130 + 60 * k, 30, 5); } },
      mot3(u, f, b) { const k = (tid * 90 * Math.sqrt(u || 0)) % 60; for (let i = -1; i < 7; i++) for (let j = 0; j < 4; j++) rund("rgb(200 220 255 / .7)", i * 60 - k + 60 * ((j * 0.37) % 1), 25 + j * 33, 1.8); c.save(); c.translate(b / 2, 75); c.fillStyle = "#dfe7fb"; c.beginPath(); c.moveTo(70, 0); c.quadraticCurveTo(40, -24, -50, -20); c.lineTo(-50, 20); c.quadraticCurveTo(40, 24, 70, 0); c.fill(); rund("#1b5a86", 34, 0, 9); const l = 90 * Math.sqrt(u || 0) * (0.9 + 0.1 * Math.sin(tid * 40)); if (l > 2) { c.fillStyle = "rgb(120 190 255 / .85)"; c.beginPath(); c.moveTo(-50, -12); c.lineTo(-50 - l, 0); c.lineTo(-50, 12); c.fill(); } c.restore(); },
      mot4(u, f, b) { const m = b / 2, y = 77, R0 = 34, r = u ? klem(R0 / u, 9, 200) : 200; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const a = 27 + i * 34.5, d = 24 + j * 35, l = 2.5 + 3 * klem(u / 1.5); strek("rgb(160 190 255 / .5)", 2, [a - l, d - l], [a + l, d + l]); strek("rgb(160 190 255 / .5)", 2, [a - l, d + l], [a + l, d - l]); } c.strokeStyle = "rgb(230 240 255 / .7)"; c.lineWidth = 4; c.beginPath(); c.arc(m, y, 60, 0, TAU); c.stroke(); c.setLineDash([5, 6]); c.strokeStyle = "#7dffb2"; c.lineWidth = 2; c.beginPath(); c.arc(m, y, R0, 0, TAU); c.stroke(); c.setLineDash([]);
        if (r <= 60) { c.strokeStyle = f; c.lineWidth = 3; c.beginPath(); c.arc(m, y, r, 0, TAU); c.stroke(); for (let i = 0; i < 3; i++) { const a = -tid * 3.2 + (i * TAU) / 3; rund("#fff", m + r * Math.cos(a), y + r * Math.sin(a), 5); } } else { c.save(); c.beginPath(); c.arc(m, y, 59, 0, TAU); c.clip(); c.strokeStyle = "#ffb35a"; c.lineWidth = 3; c.beginPath(); c.arc(m, y + r - 5, r, 0, TAU); c.stroke(); c.restore(); if (u) for (const s of [-1, 1]) rund(`rgb(255 160 70 / ${0.5 + 0.4 * Math.sin(tid * 20)})`, m + s * 56, y + 18, 8); } },
      mot5(u, f, b) { rund("#c0603f", 50, 78, 34); rund("rgb(255 220 180 / .25)", 40, 66, 16); const e = u * u, maks = e >= 0.98 ? 400 : 36 / (1 - Math.min(0.98, e)) + 14, k = (tid * 0.35) % 1; if (!u) return; strek(f, 2, [86, 78], [Math.min(b, 50 + maks), 78]); let x; if (e >= 0.98) x = 86 + (b - 60) * k ** (e > 1.05 ? 1 : 0.6); else { const w = maks - 36; x = 86 + w * (1 - (2 * k - 1) ** 2); } rund("#fff", x, 78, 7); lys(x, 78, 26, "150 210 255", 0.9); if (e < 0.98) strek("#ffb35a", 3, [50 + maks, 58], [50 + maks, 98]); },
      mot6(u, f, b) { for (const y of [32, 122]) { c.setLineDash([7, 6]); strek("#7dffb2", 2, [20, y], [b - 20, y]); } c.setLineDash([]); const n = 2.2 * (u || 0); strek(f, 3.5, ...Array.from({ length: 141 }, (_, i) => [20 + (i * (b - 40)) / 140, 77 - klem(45 * (u || 0), 0, 72) * Math.sin((i / 140) * TAU * n + tid * 5)])); },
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
      if (id) { vist += (Math.min(q, 2) - vist) * (rolig ? 1 : 1 - Math.exp(-dt * 3)); const [x, y] = px(DEL[id].p), r = DEL[id].r, over = r[1] * H - 222; holo(F.MOTOR[id], x + (id === "mot1" ? 330 : id === "mot3" ? -300 : id === "mot2" ? 330 : 0), id === "mot1" || id === "mot3" ? y - 105 : id === "mot4" ? r[3] * H + 8 : over); }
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
      ut += `<text x="${(V[0] + V[2]) / 2}" y="${GH - 8}" text-anchor="middle" class="navn">${x.navn} (${x.enhet})</text><text transform="translate(13 ${(V[1] + V[3]) / 2}) rotate(-90)" text-anchor="middle" class="navn">${y.navn} (${y.enhet})</text>`;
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
