// 3D-modellene (sim/3d-*.html): alle laster uten feil, tallene er de samme som i løsningsforslagene, og pilene peker riktig vei.
// Retningene regnes ut her med kryssprodukt og sammenlignes med pilene i scenen. Tegner med prosessoren, så testen virker uten skjermkort.
import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { sjekk, slutt, rute, ADR, ROT, CHROME } from "./felles.mjs";
const { chromium } = createRequire(import.meta.url)("playwright-core");
const b = await chromium.launch({ executablePath: CHROME, args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
const lag = async (valg) => { const c = await b.newContext({ viewport: { width: 1366, height: 768 }, ...valg }); await rute(c); return c; };
const ro = await lag({ reducedMotion: "reduce" });
const aapne = async (ctx, navn) => {
  const p = await ctx.newPage(); p.on("pageerror", (e) => sjekk(false, `${navn}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && sjekk(false, `${navn}: ${m.text()}`));
  await p.goto(`${ADR}/sim/${navn}`); await p.waitForFunction(() => document.querySelector("canvas[data-m3]").dataset.klar, null, { timeout: 60000 }).catch(() => sjekk(false, `${navn}: modellen ble ikke lastet`));
  await p.evaluate(() => {
    window.r = Object.values(M3)[0];
    window.sett = (o) => { for (const [id, x] of Object.entries(o)) { const e = document.getElementById(id); if (e.type === "checkbox") e.checked = x; else e.value = x; e.dispatchEvent(new Event(e.type === "range" ? "input" : "change", { bubbles: true })); } };
    // Retningen til en pil i formelkoordinater (z opp), eller null når den er skjult
    window.vei = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return null; o.updateWorldMatrix(true, true); const m = o.children[0].matrixWorld.elements, l = Math.hypot(m[4], m[5], m[6]); return [m[4] / l, -m[6] / l, m[5] / l]; };
    window.kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    window.prikk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    window.lik = (a, b) => { const l = Math.hypot(...b); return !!a && prikk(a, b) / l > .999; };
  });
  return p;
};

// side, innstillinger, tall på skjermen
const DEL = process.argv[2] || "";      // «tall» eller «utseende» kjører bare den delen
const T = [
  ["3d-ladning", {}, { "lm-r": "2,09 cm", "lm-t": "0,66 µs", "lm-f": "3,20 · 10⁻¹⁵ N" }],
  ["3d-ladning", { "lm-alfa": 60 }, { "lm-r": "1,81 cm", "lm-h": "6,6 cm" }],
  ["3d-to-ledere", {}, { "tl-b": "50 µT", "tl-fl": "0,50 mN/m", "tl-hva": "De trekker på hverandre" }],
  ["3d-to-ledere", { "tl-i2": -10 }, { "tl-hva": "De skyver på hverandre" }],
  ["3d-spolefelt", {}, { "sm-b": "0,539 mT", "sm-lang": "0,628 mT" }],
  ["3d-motor", {}, { "mo-f": "0,50 N", "mo-m": "34,6 mN m" }],
  ["3d-motor", { "mo-alfa": 90 }, { "mo-m": "40,0 mN m" }],
  ["3d-spole-i-felt", {}, { "sf-fluks": "1,00 mWb", "sf-nfluks": "50,0 mWb" }],
  ["3d-jordas-magnetfelt", {}, { "jf-st": "53 µT", "jf-i": "74° ned", "jf-h": "15 µT" }],
  ["3d-elektrisk-felt", { "ef-p": true }, { "ef-e": "21,2 kN/C", "ef-v": "0 V" }],
  ["3d-elektrisk-felt", { "ef-p": true, "ef-q2": -1, "ef-d": 3, "ef-x": 5.5, "ef-z": 0 }, {}],
  ["3d-hydrogenatomet", {}, { "ho-en": "−13,60 eV", "ho-inni": "29 %" }],
  ["3d-elektromagnetisk-bolge", {}, {}],
  ["3d-kretsen", {}, { "kl-i": "1,50 A", "kl-u1": "6,0 V", "kl-u2": "3,0 V", "kl-p": "13,5 W" }],
  ["3d-kretsen", { "kl-type": "parallell" }, { "kl-i": "6,75 A", "kl-i1": "2,25 A", "kl-i2": "4,50 A" }],
  ["3d-konisk-pendel", {}, { "kp-rad": "0,50 m", "kp-v": "1,68 m/s", "kp-s": "2,27 N" }],
  ["3d-konisk-pendel", { "kp-type": "bil", "kp-alfa": 15 }, { "kp-v": "11,5 m/s", "kp-t": "27,40 s" }],
  ["3d-konisk-pendel", { "kp-type": "bil", "kp-alfa": 15, "kp-fore": "vat", "kp-kmt": 75 }, { "kp-v": "20,8 m/s", "kp-tekst": "Bilen går fortere enn farten som passer til hellingen. Friksjonen virker nedover langs veien." }],
  ["3d-konisk-pendel", { "kp-type": "bil", "kp-alfa": 15, "kp-fore": "vat", "kp-kmt": 76 }, { "kp-f": "–" }],
  ["3d-satellittbane", {}, { "sb-v": "7,66 km/s", "sb-t": "1 h 33 min", "sb-r": "6 791 km" }],
  ["3d-satellittbane", { "sb-type": "geo" }, { "sb-t": "23 h 56 min" }],
  ["3d-hoyrehand", {}, {}],
];
const med = new Set(T.map(([n]) => n));
for (const f of fs.readdirSync(path.join(ROT, "sim"))) if (f.startsWith("3d-")) sjekk(med.has(f.replace(".html", "")), `${f} mangler i tabellen T`);
if (DEL !== "utseende") for (let i = 0; i < T.length; i += 4) await Promise.all(T.slice(i, i + 4).map(async ([navn, o, vent]) => {
  const p = await aapne(ro, navn); await p.evaluate((o) => sett(o), o);
  for (const [id, v] of Object.entries(vent)) { const er = (await p.textContent("#" + id)).trim(); sjekk(er.replace(/\s/g, " ") === v, `${navn} ${JSON.stringify(o)}: ${id} er «${er}», ventet «${v}»`); }
  await p.close();
}));

// Retningene. Hver funksjon kjøres på siden og gir en liste med det som er galt.
const R = {
  "3d-hoyrehand": () => {      // 40 tilfeldige oppgaver: F = I × B, og «riktig svar» er retningen til pila
    const feil = [], navn = { opp: [0, 0, 1], ned: [0, 0, -1], hoyre: [1, 0, 0], venstre: [-1, 0, 0], mot: [0, -1, 0], fra: [0, 1, 0] };
    for (let k = 0; k < 40; k++) {
      document.getElementById("hh-ny").click(); const skjult = !vei(r.F);
      const svar = Object.keys(navn).find((n) => { sett({ "hh-svar": n }); return document.getElementById("hh-tekst").textContent.startsWith("Riktig"); }), I = vei(r.I), B = vei(r.B), F = vei(r.F);
      if (!skjult) feil.push("svaret vises før eleven har svart");
      if (!lik(F, kryss(I, B))) feil.push(`F er ikke I × B: ${I} ${B} ${F}`);
      if (!svar || !lik(F, navn[svar])) feil.push(`svaret ${svar} passer ikke med pila ${F}`);
    }
    return feil;
  },
  "3d-ladning": () => {
    const feil = [];
    for (const q of [1, -1]) for (const a of [90, 60, 25]) { sett({ "lm-q": q, "lm-alfa": a }); const F = vei(r.kraft), w = kryss(vei(r.fart), [0, 0, 1]).map((x) => q * x); if (!lik(F, w)) feil.push(`q = ${q}, ${a}°: F er ikke qv × B`); const p = r.k.position; if (prikk(F, [p.x, -p.z, 0]) >= 0) feil.push("kraften peker ikke inn mot sentrum"); }
    return feil;
  },
  "3d-to-ledere": () => {
    const feil = [];
    for (const i1 of [10, -6]) for (const i2 of [8, -10]) for (const kilde of [1, 2]) {
      sett({ "tl-i1": i1, "tl-i2": i2, "tl-felt": kilde }); const g = r.par[2 - kilde], B = vei(g.b), F = vei(g.f), I = vei(g.i), s = kilde === 1 ? 1 : -1;
      if (!lik(B, kryss([0, 0, Math.sign(kilde === 1 ? i1 : i2)], [s, 0, 0]))) feil.push(`${i1}, ${i2}: feltet fra leder ${kilde} peker feil vei`);
      if (!lik(F, kryss(I, B))) feil.push(`${i1}, ${i2}: F er ikke I × B`); if (!lik(r.par[0].f.visible && vei(r.par[0].f), vei(r.par[1].f).map((x) => -x))) feil.push("ikke kraft og motkraft");
    }
    return feil;
  },
  "3d-motor": () => {
    const feil = [];
    for (const komm of ["ja", "nei"]) for (const i of [1, -2]) for (const a of [40, 130, 220, 310]) { sett({ "mo-komm": komm, "mo-i": i, "mo-alfa": a }); for (const k of [0, 1]) if (!lik(vei(r.piler[k]), kryss(vei(r.strom[k]), [1, 0, 0]))) feil.push(`${komm} ${i} A ${a}°: F er ikke I × B`); }
    // Slipp spolen i 20 sekunder: rundt med kommutator, i ro med normalen langs feltet uten
    sett({ "mo-komm": "ja", "mo-i": 1 }); r.sett(60); r.steg(0); let a0 = 0; const gaa = () => { for (let k = 0; k < 1000; k++) r.steg(.02); sett({ "mo-kraft": true }); return r; };
    gaa(); a0 = r.a; if (Math.abs(a0) < 20) feil.push(`motoren går ikke rundt med kommutator: ${a0}`);
    sett({ "mo-komm": "nei" }); r.sett(60); gaa(); if (Math.abs(r.w) > .01 || Math.abs(Math.sin(r.a)) > .02 || Math.abs(r.a) > 7) feil.push(`uten kommutator skal spolen stoppe: vinkel ${r.a}, fart ${r.w}`);
    return feil;
  },
  "3d-spole-i-felt": () => [0, 60, 90, 135, 200, 300].filter((a) => { r.sett(a); return Math.abs(prikk(vei(r.n), [1, 0, 0]) - Math.cos(a * Math.PI / 180)) > .002; }).map((a) => `normalen står feil ved ${a}°`),
  "3d-konisk-pendel": () => {
    const feil = [], synes = (id) => document.getElementById(id).offsetParent !== null;
    for (const [type, fore, vises] of [["pendel", "ingen", ["kp-l"]], ["bil", "ingen", ["kp-r", "kp-fore"]], ["bil", "vat", ["kp-r", "kp-fore", "kp-kmt"]]]) { sett({ "kp-type": type, "kp-fore": fore }); for (const id of ["kp-l", "kp-r", "kp-fore", "kp-kmt"]) if (synes(id) !== vises.includes(id)) feil.push(`${type}, ${fore}: ${id} ${synes(id) ? "synes" : "synes ikke"}`); }
    // Med friksjon: G + N + R = ΣF, også når bilen kjører for sakte, og R skifter retning ved den ideelle farten
    sett({ "kp-type": "bil", "kp-fore": "torr", "kp-r": 50, "kp-alfa": 30 }); for (const [km, ned] of [[40, -1], [90, 1]]) { sett({ "kp-kmt": km }); const l = (o) => o.spiss.position.y - .045 * 4.5, d = [r.Gp, r.Sp, r.Rp].map((o) => vei(o).map((x) => x * l(o))), sum = [0, 1, 2].map((i) => d[0][i] + d[1][i] + d[2][i]); if (Math.abs(sum[2]) > .01 || !lik(vei(r.Fp), sum)) feil.push(`${km} km/h: G + N + R er ikke ΣF`); if (Math.sign(-d[2][2]) !== ned) feil.push(`${km} km/h: friksjonen peker feil vei`); }
    const rad = [40, 80].map((x) => { sett({ "kp-r": x }); return Math.hypot(r.bilen.x, r.bilen.z); }); if (Math.abs(rad[1] / rad[0] - 2) > .01) feil.push(`radien i figuren følger ikke glideren: ${rad}`);
    sett({ "kp-fore": "is", "kp-kmt": 120 }); if (r.holder || vei(r.Fp)) feil.push("bilen skal gli på is i 120 km/h"); sett({ "kp-fore": "ingen", "kp-r": 50 });
    for (const type of ["pendel", "bil"]) for (const a of [10, 30, 55]) { sett({ "kp-type": type, "kp-alfa": a }); const l = (o) => o.spiss.position.y - .045 * 4.5, G = vei(r.Gp), S = vei(r.Sp), F = vei(r.Fp), sum = G.map((x, i) => x * l(r.Gp) + S[i] * l(r.Sp)); if (Math.abs(sum[2]) > .01 || !lik(F, sum)) feil.push(`${type} ${a}°: G + ${type === "bil" ? "N" : "S"} er ikke ΣF`); }
    return feil;
  },
  "3d-spolefelt": () => {      // tommelen (z i håndmodellen) langs B, og fingrene foran spolen (x) langs strømmen
    const feil = [], ut = (x, y, z) => { r.hb.updateWorldMatrix(true, false); const w = r.hb.position.clone().set(x, z, -y).transformDirection(r.hb.matrixWorld); return [w.x, -w.z, w.y]; };
    for (const type of ["spole", "ring"]) for (const i of [2, -3]) { sett({ "sm-type": type, "sm-i": i }); if (!lik(vei(r.pilB), ut(0, 0, 1))) feil.push(`${type}, ${i} A: tommelen peker ikke langs B`); if (!lik(vei(r.ip), ut(1, 0, 0))) feil.push(`${type}, ${i} A: fingrene går ikke langs strømmen`); if (!lik(vei(r.pilB), kryss([1, 0, 0], vei(r.ip2)))) feil.push(`${type}, ${i} A: strømpila og B følger ikke høyrehåndsregelen`); }
    if (document.getElementById("sm-n").offsetParent) feil.push("antall vindinger synes for én sirkelformet leder");
    return feil;
  },
  "3d-elektromagnetisk-bolge": async () => {
    const feil = [], L = [], { TYPER } = await import(new URL("../js/m3d/embolge.js", location.href)); for (const t of Object.keys(TYPER)) { sett({ "em-type": t }); L.push([TYPER[t][0], r.L, t]); }
    for (let i = 1; i < L.length; i++) if (!(L[i][0] < L[i - 1][0] && L[i][1] < L[i - 1][1])) feil.push(`bølgelengden i figuren blir ikke kortere fra ${L[i - 1][2]} til ${L[i][2]}`);
    const lys = L.filter(([x]) => x < 1e-6 && x > 1e-8).map(([x, y]) => y / x); if (Math.max(...lys) / Math.min(...lys) > 1.001) feil.push("synlig lys og ultrafiolett har ikke samme målestokk");
    return feil;
  },
  "3d-kretsen": () => {      // av 1000 kuler skal andelen I₁/I gå gjennom R₁, og like motstander gir like mange
    const feil = []; for (const [a, b] of [[4, 2], [5, 5], [1, 20], [7, 3]]) { sett({ "kl-type": "parallell", "kl-r1": a, "kl-r2": b }); let n = 0; for (let i = -500; i < 500; i++) n += r.gren(i) === 1; if (Math.abs(n - 1000 * b / (a + b)) > 1.01) feil.push(`${a} og ${b} Ω: ${n} av 1000 kuler gjennom R1`); if (Math.abs(r.bredde(a) * a - r.bredde(b) * b) > 1e-9) feil.push("bredden på bakken følger ikke 1/R"); }
    return feil;
  },
  "3d-hydrogenatomet": async () => {
    const feil = [], { ORB, NULL } = await import(new URL("../js/m3d/orbital.js", location.href));
    for (const [n, o] of Object.entries(NULL)) { for (const a of o.skall || []) if (Math.abs(ORB[n].R(a)) > 1e-9) feil.push(`${n}: sannsynligheten er ikke null ved ${a} bohrradier`); for (const a of o.kjegle || []) if (ORB[n].Y(Math.sin(a), 0, Math.cos(a)) > 1e-9) feil.push(`${n}: kjeglen ligger feil`); for (const [x, y, z] of o.plan || []) if (ORB[n].Y(...(z ? [.6, .8, 0] : x ? [0, .6, .8] : [.6, 0, .8])) > 1e-9) feil.push(`${n}: planet ligger feil`); }
    const D = [100, 50, 0].map((x) => { sett({ "ho-zoom": x }); return r.S.kamera.position.length(); }); if (!(D[0] > 2 * D[1] && D[1] > 2 * D[2])) feil.push(`kameraet følger ikke avstanden: ${D}`);
    if (document.getElementById("ho-tomt").offsetParent) feil.push("1s har ingen tomme flater"); sett({ "ho-type": "2s", "ho-visning": "bit", "ho-tomt": true }); if (!r.tomt.visible || !r.tomt.children.length) feil.push("flaten i 2s vises ikke");
    for (let i = 0; i < 12000; i++) if (r.pos[3 * i] > 1e-6 && r.pos[3 * i + 2] > 1e-6) { feil.push("det er prikker i firedelen som er skåret bort"); break; }
    return feil;
  },
  "3d-satellittbane": () => {
    const feil = []; sett({ "sb-type": "geo" }); const a = r.under(0), b = r.under(40000); if (Math.abs(a[1] - b[1]) > .3 || Math.abs(b[0]) > .01) feil.push(`geostasjonær flytter seg: ${a} ${b}`);
    sett({ "sb-type": "iss" }); const d = r.under(0)[1] - r.under(r.T)[1]; if (Math.abs(d - 23.3) > .3) feil.push(`sporet flyttes ${d}° mot vest per omløp, ventet 23°`);
    return feil;
  },
};
if (DEL !== "utseende") await Promise.all(Object.entries(R).map(async ([navn, f]) => { const p = await aapne(ro, navn); for (const x of await p.evaluate(f)) sjekk(false, `${navn}: ${x}`); await p.close(); }));

// Med vanlig bevegelse, i mørk modus og på mobil: bildet er ikke tomt, siden er ikke for bred, og animasjonen går
if (DEL !== "tall") for (const [hva, valg] of [["PC", {}], ["mørk", { colorScheme: "dark" }], ["mobil", { viewport: { width: 375, height: 720 } }]]) {
  const c = await lag(valg), sider = [...med];
  for (let i = 0; i < sider.length; i += 4) await Promise.all(sider.slice(i, i + 4).map(async (navn) => {
    const p = await aapne(c, navn);
    const u = await p.evaluate(async () => {
      const l = document.querySelector("canvas[data-m3]"); l.scrollIntoView({ block: "center" }); await new Promise((k) => setTimeout(k, 900));
      r.S.tegner.render(r.S.scene, r.S.kamera); const k = document.createElement("canvas"); k.width = 90; k.height = 50; const x = k.getContext("2d"); x.drawImage(l, 0, 0, 90, 50); const d = x.getImageData(0, 0, 90, 50).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 40;
      const R = l.parentElement.getBoundingClientRect(), ute = [...document.querySelectorAll(".m3-etikett:not([hidden])")].filter((e) => { const q = e.getBoundingClientRect(); return q.width && (q.left < R.left - 1 || q.right > R.right + 1 || q.top < R.top - 1 || q.bottom > R.bottom + 1); }).map((e) => e.textContent);
      return { andel: n / 4500, bred: document.documentElement.scrollWidth - innerWidth, ute };
    });
    sjekk(u.andel > .004, `${navn} (${hva}): bildet er tomt`); sjekk(u.bred <= 0, `${navn} (${hva}): siden er ${u.bred} px for bred`); sjekk(!u.ute.length, `${navn} (${hva}): etiketter utenfor rammen: ${u.ute}`);
    await p.close();
  }));
  await c.close();
}
await b.close(); slutt("3D-modellene");
