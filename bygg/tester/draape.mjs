// Brettene i kapittel 3 og 4 (mek) har egne regler og testes i draape-verdener.mjs.
// Siste dråpe (js/spill/draape-fysikk.js): formlene i grafen stemmer med spillet, og stjernene og krystallene er mulige å få.
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { ROT, sjekk, slutt } from "./felles.mjs";
const D = createRequire(import.meta.url)(path.join(ROT, "js/spill/draape-fysikk.js"));
const { SKIP, DT } = D, BANER = D.BANER.filter((b) => !b.mek), [ned, fjell, sjakt, grotte] = BANER, VIS = !!process.env.VIS;
const naer = (a, b, tol, hva) => sjekk(Math.abs(a - b) <= tol, `${hva}: ${a}, ventet ${b} (± ${tol})`);
const ro = { venstre: false, hoyre: false, gass: false };
// Flyr til styr(s) gir null, eller til skipet har landet eller krasjet
function fly(bane, s, styr, maks = 90) {
  while (s.t < maks && s.status !== "landet" && s.status !== "krasj") { const c = styr(s); if (!c) break; D.steg(bane, s, c); }
  return s;
}
const resultat = (bane, s) => { if (VIS) console.log(bane.id, s.status, s.grunn, "t", s.t.toFixed(2), "brukt", s.brukt.toFixed(2), D.stjerner(bane, s).map((x) => (x ? "★" : "☆")).join(""), s.nedslag); return D.stjerner(bane, s).filter(Boolean).length; };
const to = (x) => Number(x.toPrecision(2)), tre = (x) => Number(x.toPrecision(3));

// Skipet passer på start- og landingsplassene, og starter ikke inne i fjellet
for (const b of BANER) for (const p of [b.start, ...b.plasser.map((q) => ({ x: (q.x0 + q.x1) / 2, y: q.y + 0.01 }))]) {
  sjekk(!D.punkter({ ...p, y: p.y + 0.01, vinkel: 0 }).some(([x, y]) => b.terreng.some((t) => D.inni(t, x, y))), `${b.id}: skipet står inne i terrenget i (${p.x}, ${p.y})`);
}

// En enkel autopilot som flyr mot (x, y) med myk fart, for å se at banene går an å fly med tastene
function pilot(bane, veipunkter, { fartY = 7, fartX = 14, hell = 40 } = {}) {
  let i = 0;
  return (s) => {
    const [mx, my, naerNok] = veipunkter[i], dx = mx - s.x, dy = my - s.y;
    if (i < veipunkter.length - 1 && Math.hypot(dx, dy) < naerNok) i++;
    const vx = Math.max(-fartX, Math.min(fartX, dx * 0.35)), ned = Math.min(fartY, 1.5 + 0.18 * s.y), vy = Math.max(-ned, Math.min(fartY, dy * 0.4));
    const ax = (vx - s.vx) * 0.9, ay = (vy - s.vy) * 1.2 + bane.g, onsket = Math.max(-hell, Math.min(hell, (Math.atan2(ax, Math.max(0.8, ay)) * 180) / Math.PI));
    return { venstre: s.vinkel > onsket + 2, hoyre: s.vinkel < onsket - 2, gass: hell > 40 && Math.abs(onsket) > 30 ? Math.abs(s.vinkel - onsket) < 12 : ay > 1.6 || (s.gass && ay > 1.3) };
  };
}
for (const [b, vp] of [[ned, [[0, -1, 0]]], [fjell, [[107, 60, 12], [107, -1, 0]]], [sjakt, [[0, 66, 5], [35, 72, 9], [62, 72, 9], [106, 45, 12], [106, -1, 0]]], [grotte, [[2, 34, 6], [28, 42, 8], [58, 46, 9], [82, 38, 9], [106, 6, 9], [128, 20, 8], [150, 34, 9], [172, 32, 9], [194, 14, 8], [194, -1, 0]]]]) {
  const s = fly(b, D.ny(b), pilot(b, vp, b === fjell ? { hell: 66 } : {})), n = resultat(b, s);
  sjekk(s.status === "landet", `${b.id}: autopiloten ${s.status} (${s.grunn}) i x = ${s.x.toFixed(0)}, y = ${s.y.toFixed(0)}`);
  sjekk(n < 3, `${b.id}: forsiktig flyging uten å regne gir tre stjerner`);
}

// Krystallene kan nås: skipet får plass der de henger
for (const b of BANER) for (const [x, y] of b.krystaller) sjekk(!D.punkter({ x, y: y - D.TYNGDEPUNKT, vinkel: 0 }).some(([u, v]) => b.terreng.some((t) => D.inni(t, u, v))), `${b.id}: krystallen i (${x}, ${y}) sitter for nær fjellet`);

// Den som skal levere en last, har ikke løst oppdraget ved å lande uten den
{ const b = BANER.find((q) => q.id === "gruve2"), s = D.ny(b), p = b.plasser.find((q) => q.mal); Object.assign(s, { status: "flyr", x: (p.x0 + p.x1) / 2, y: 0.2, vx: 0, vy: -1 }); for (let i = 0; i < 400 && s.status === "flyr"; i++) D.steg(b, s, {}); sjekk(s.status === "staar", `gruve2: landing uten lasta gir ${s.status}`); }
// Alle krystallene går an å få. draape-flyginger.json er tasteopptak som datamaskinen har søkt seg fram til: v, h og g er venstre, høyre og gass,
// - er ingen taster, og tallet er antall 1/60 s. !program:verdi:helling er et program fra regnepanelet. Endres en bane, må den kanskje søkes på nytt.
const les = (fil) => { const f = path.join(ROT, "bygg/tester", fil); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null; }, per = Math.round(1 / 60 / DT);
const opptak = les("draape-flyginger.json");
for (const b of BANER) {
  const s = D.ny(b);
  for (const [, type, verdi, phi, k, n] of (opptak[b.id] || "").matchAll(/!([a-z]+):([\d.]+)(?::(-?[\d.]+))?|([vhg]+|-)(\d+)/g)) if (type) { D.sett(s, type, +verdi, b, +(phi || 0)); fly(b, s, (q) => (q.program ? ro : null)); } else for (let i = 0; i < n * per && s.status !== "landet" && s.status !== "krasj"; i++) D.steg(b, s, { venstre: k.includes("v"), hoyre: k.includes("h"), gass: k.includes("g") });
  fly(b, s, () => ro); resultat(b, s); sjekk(s.status === "landet" && s.krystaller.every(Boolean), `${b.id}: opptaket gir ${s.status} ${s.grunn || ""} og ${s.krystaller.filter(Boolean).length} krystaller`);
}

// Riktig regning gir tre stjerner på alle banene. Planene er fasit og ligger bare lokalt (repoet er offentlig): [[program, verdi, helling], ...]
const fasit = les("draape-fasit.json");
if (!fasit) console.log("draape: draape-fasit.json finnes ikke her, så stjernene er ikke sjekket");
else for (const b of BANER) {
  const kjor = (plan) => { const s = D.ny(b); for (const [type, v, phi] of plan) { D.sett(s, type, v, b, phi); fly(b, s, (q) => (q.program ? ro : null)); } return fly(b, s, () => ro); }, s = kjor(fasit[b.id]), n = resultat(b, s);
  sjekk(n === 3, `${b.id}: planen gir ${s.status} ${s.grunn}, ${n} stjerner, ${s.t.toFixed(2)} s og ${s.brukt.toFixed(2)} s gass`);
  // Grensene er stramme: høyst 10 % eller 0,6 s over planen
  sjekk(b.krav.tid - s.t < Math.max(0.6, 0.1 * s.t) && b.krav.drivstoff - s.brukt < Math.max(0.6, 0.1 * s.brukt), `${b.id}: grensene er for romslige (${s.t.toFixed(2)} s og ${s.brukt.toFixed(2)} s gass)`);
}

// Kreftene i de andre verdenene
{
  const B = Object.fromEntries(BANER.map((b) => [b.id, b])), til = (b, s, f) => fly(b, s, (q) => (f(q) ? null : ro)); let b, s;
  // Sirkelbuen i magnetfeltet og ellipsen rundt planeten i grafen følger skipet
  b = B.magnet2; for (const q0 of [7, 9.5]) { s = D.ny(b); const g = D.beregn(b, s, "ladning", q0); D.sett(s, "ladning", q0, b); let verst = 0; til(b, s, (q) => { const [x, y] = g.sted(q.t); if (q.t <= g.slutt) verst = Math.max(verst, Math.hypot(x - q.x, y - q.y - D.TYNGDEPUNKT)); return q.t >= g.slutt; }); naer(verst, 0, 0.15, `magnet2 med ${q0} C: største avvik (m)`); }
  b = { ...B.bane1, korridor: null }; s = D.ny(b); s.vx = 17; { const g = D.beregn(b, s, "banefart", 17); let verst = 0; til(b, s, (q) => { verst = Math.max(verst, Math.abs(g.radius(q.t) - Math.hypot(q.x, q.y + D.TYNGDEPUNKT))); return q.t > 30; }); naer(verst, 0, 0.05, "ellipsen rundt planeten: største avvik (m)"); }
  // Bevegelsesmengden er bevart i støtet, og energien i banen og i pendelen
  b = B.rom1; s = D.ny(b); D.sett(s, "fart", 6, b); til(b, s, (q) => q.stot); naer(s.stot.felles * 3000, 6000, 1e-6, "bevegelsesmengden i støtet");
  b = B.bane2; s = D.ny(b); const E = (q) => (q.vx ** 2 + q.vy ** 2) / 2 - (D.GAMMA * 3e14) / Math.hypot(q.x, q.y + D.TYNGDEPUNKT), e0 = E(s); til(b, s, (q) => q.t > 60); naer(E(s) / e0, 1, 1e-4, "energien etter to runder");
  b = { ...B.gruve1, terreng: [], plasser: [], g: 0 }; s = D.ny(b); s.vx = s.vy = 0; s.last.vy = 0; s.last.vx = 5; const K = (q) => 500 * (q.vx ** 2 + q.vy ** 2) + 200 * (q.last.vx ** 2 + q.last.vy ** 2), k0 = K(s); til(b, s, (q) => q.t > 10); naer(K(s) / k0, 1, 0.01, "energien til lasta i tauet"); naer(1000 * s.vx + 400 * s.last.vx, 2000, 0.01, "bevegelsesmengden til skipet og lasta");
  b = { ...B.storm1, terreng: [], plasser: [], felt: [-100, 100, -5000, 200] }; s = D.ny(b); til(b, s, (q) => q.t > 20); naer(-s.vy, Math.sqrt(2500 / 10), 0.01, "terminalfarten til skipet");
  // Magnetbremsen: farten går mot mgR/(BL)², og på skinnene er farten avhengig av strekningen: Δv = −(BL)²s/(mR). Energien skipet mister, er den Sørlys får.
  b = { ...B.vrak1, terreng: [], plasser: [], felt: [-100, 100, -5000, 200] }; for (const R of [2, 3.6]) { s = D.ny(b); D.sett(s, "motstand", R, b); til(b, s, (q) => q.t > 40); naer(-s.vy, (1000 * b.g * R) / (b.skinner.B * b.skinner.L) ** 2, 0.01, `farten i magnetbremsen med ${R} ohm`); }
  s = D.ny(b); til(b, s, (q) => q.y < 0); naer(-s.vy, Math.sqrt(100 + 2 * b.g * 165), 0.05, "uten resistans bremser ikke feltet");
  b = B.vrak2; s = D.ny(b); D.sett(s, "motstand", 12, b); D.sett(s, "fart", 14, b); til(b, s, (q) => q.status !== "flyr"); naer(s.vx, 14 - (30 ** 2 * 80) / (1000 * 12), 0.01, "farten ved dokken"); naer(s.strom, 500 * (14 ** 2 - s.vx ** 2), 20, "energien til Sørlys");
  // Frostmånen: ny is i hvert forsøk, og kravene følger med. Riktig svar gir tre stjerner med all is som trekkes, også med målinger som er 8 % feil. Den som
  // regner som om isen var vann, får det ikke, og det gjør heller ikke svaret fra forrige forsøk. Resultatet som lagres, kan sammenliknes med krav0.
  for (const id of ["kald1", "kald2"]) {
    const org = B[id], b = { ...org, plasser: org.plasser.map((p) => ({ ...p, is: p.is && { ...p.is } })) }, plan = fasit?.[id], isen = b.plasser.filter((p) => p.is), P = b.varme.P; let vann = 0, gammel = 0, for_ = null; const n = 40, ulike = new Set();
    sjekk(isen.every((p) => D.smeltevarme(b, p.is) / P > 2.5), `${id}: isen smelter for fort`); sjekk(!D.harTrekk(B.is1), "isen på Isplaneten skal være den samme hver gang");
    for (let i = 0; i < n; i++) {
      D.nyIs(b); ulike.add(isen.map((p) => `${p.is.m} ${p.is.T}`).join()); const tider = isen.map((p) => D.smeltevarme(b, p.is) / P), prov = (t) => { let k = 0, over = 0; const s = D.ny(b); for (const [type, v, phi] of plan) { if (type === "varm") over = t[k] - tider[k]; D.sett(s, type, type === "varm" ? t[k++] : type === "vent" && over ? Math.max(0.2, v - over) : v, b, phi); if (type === "vent") over = 0; fly(b, s, (q) => (q.program ? ro : null)); } fly(b, s, () => ro); return s; };
      sjekk(isen.every((p) => p.is.T < D.STOFF[p.is.stoff].Ts - 10) && b.tank > b.krav.drivstoff + 3, `${id}: rare tall ${[...ulike].at(-1)}`); if (!plan) continue;
      for (const f of [1, 0.92, 1.08]) { const s = prov(tider.map((t) => tre(t * f))); sjekk(D.stjerner(b, s).every(Boolean), `${id} (${[...ulike].at(-1)}): ${f} av varmetida gir ${s.status} ${s.grunn}, ${s.t.toFixed(2)}/${b.krav.tid.toFixed(2)} s og ${s.brukt.toFixed(2)}/${b.krav.drivstoff.toFixed(2)} s`); if (f === 1) sjekk(s.brukt - b.tillegg <= b.krav0.drivstoff && s.t - b.tillegg <= b.krav0.tid && s.brukt > b.tillegg, `${id}: resultatet kan ikke lagres`); }
      if (D.stjerner(b, prov(isen.map((p) => (p.is.m * (2100 * -p.is.T + 334000)) / P))).every(Boolean)) vann++; if (for_ && D.stjerner(b, prov(for_)).every(Boolean)) gammel++; for_ = tider;
    }
    sjekk(ulike.size > 0.8 * n && !vann && gammel < 0.5 * n, `${id}: ${ulike.size} ulike av ${n}, vann ga tre stjerner ${vann} ganger, og forrige svar ${gammel} ganger`);
  }
  // Isen: tida er (cmΔT + lm)/P, og motoren løfter ikke skipet
  for (const id of ["is1", "is2"]) { b = B[id]; const is = b.plasser[0].is, m = is.m || is.V * is.rho, t = (m * (2100 * -is.T + 334000)) / 4e7; s = D.ny(b); D.sett(s, "varm", 0.95 * t, b); til(b, s, (q) => !q.program); sjekk(s.status === "staar" && s.smeltet === 0, `${id}: isen smeltet på for kort tid`); s = D.ny(b); D.sett(s, "varm", 1.2 * t, b); til(b, s, (q) => q.status === "flyr"); naer(s.t, t, 0.02 * t, `${id}: smeltetida`); }
}

// Formlene i grafen og spillet gir samme bevegelse, også med feil svar og fra andre tilstander
for (const [b, type, verdier, phi = 5] of [[ned, "landing", [70, 85, 100]], [{ ...ned, start: { x: 0, y: 60, vx: 0, vy: 9 } }, "landing", [30, 59]], [fjell, "skra", [2, 5], -80], [sjakt, "tid", [3, 4]], [fjell, "vent", [2]], [sjakt, "skra", [3]]]) for (const v of verdier) {
  const s = D.ny(b), g = D.beregn(b, s, type, v, type === "skra" ? phi : 0); let verst = 0; D.sett(s, type, v, b, type === "skra" ? phi : 0);
  while (s.t < g.slutt - DT && s.status === "flyr" || s.t === 0) { D.steg(b, s, ro); const q = D.ved(g, s.t); if (s.status !== "krasj" && s.status !== "landet") verst = Math.max(verst, Math.abs(q.x - s.x), Math.abs(q.y - s.y)); }
  naer(verst, 0, 1e-6, `${b.id} med ${v}: største avvik mellom formel og spill (m)`);
}
// Uten drivstoff virker ikke motoren
{ const s = D.ny(ned); s.brukt = ned.tank; D.steg(ned, s, { ...ro, gass: true }); sjekk(!s.gass && s.vy < -20, "motoren gir skyvekraft uten drivstoff"); }
slutt("draape");
