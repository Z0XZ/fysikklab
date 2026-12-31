// Tallene til Tavlerommet i «Det låste laboratoriet»: effektene, ledningen i veggen, navnene, motstandene og låsen. Ingen skjerm her, så testene kan kjøre fila i Node (bygg/tester/laas-tavle.mjs).
"use strict";
const LAAS_TAVLE_TALL = (() => {
  const { terning, velg } = typeof LAAS_TALL === "undefined" ? require("./laas-tall.js") : LAAS_TALL;
  const U = 110, SIKRINGER = [4, 6, 10, 16, 20], sikringFor = (I) => SIKRINGER.find((s) => s >= I) || 0;

  // ---------- Sikringen: tre like lamper, en ovn og ei vifte ----------
  // Bare utvalg der de vanlige feilene gir en annen sikring: å telle én lampe, bare ovnen, å glemme lampene, og å bruke 230 V. Strømmen er høyst 13,5 A, for sterkere strøm får kompasset til å svinge i flere kolonner enn den rette
  const LASTER = []; for (const lampe of [25, 40, 60, 75, 100]) for (let ovn = 220; ovn <= 1540; ovn += 110) for (const vifte of [55, 110, 165, 220]) {
    const P = 3 * lampe + ovn + vifte, I = P / U, s = sikringFor(I); if (I > 13.5 || SIKRINGER.some((q) => Math.abs(q - I) < .35)) continue;
    if ([(lampe + ovn + vifte) / U, ovn / U, (ovn + vifte) / U, P / 230].every((q) => sikringFor(q) !== s)) LASTER.push({ lampe, ovn, vifte, P, I, sikring: s });
  }
  // Etter feil går ovnen og vifta over på et annet trinn. Lampene er de samme, og en annen sikring passer
  function last(fro, n) { let l = velg(terning(fro, 101, 0), LASTER.filter((q) => LASTER.some((p) => p.lampe === q.lampe && p.sikring !== q.sikring))); for (let i = 1; i <= n; i++) { const f = l; l = velg(terning(fro, 101, i), LASTER.filter((q) => q.lampe === f.lampe && q.sikring !== f.sikring)); } return l; }

  // ---------- Ledningen bak flisene ----------
  const VEIER = []; for (let k = 0; k < 6 ** 4; k++) { const v = [0, 1, 2, 3].map((i) => Math.floor(k / 6 ** i) % 6 + 1); if (v.slice(1).every((c, i) => c !== v[i] && Math.abs(c - v[i]) <= 3) && new Set(v).size >= 3) VEIER.push(v); }
  function vei(fro, n) { let v = velg(terning(fro, 211, 0), VEIER); for (let i = 1; i <= n; i++) { const f = v; v = velg(terning(fro, 211, i), VEIER.filter((q) => q.every((c, k) => c !== f[k]))); } return v; }
  // Feltet fra ledningen der kompasset står, i mikrotesla. Ledningen er delt i rette stykker, og hvert stykke gir sitt bidrag (Biot og Savarts lov).
  // Rutene er 0,4 m. x går mot høyre langs veggen, y ut fra veggen og z opp. Loddrett går ledningen rett bak flisene. Når den skifter kolonne, går den dypere inne i veggen
  const RUTE = .4, AVSTAND = .05, DYP = .35, JORD = 15;
  function stykke(p, a, b, I) { const r = (u, v) => u.map((q, i) => q - v[i]), l = (u) => Math.hypot(...u), kryss = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], r1 = r(p, a), r2 = r(p, b), L = r(b, a), k = kryss(L, r1), k2 = k.reduce((s, q) => s + q * q, 0); if (k2 < 1e-12) return [0, 0, 0]; const f = .1 * I * (L.reduce((s, q, i) => s + q * (r1[i] / l(r1) - r2[i] / l(r2)), 0)) / k2; return k.map((q) => q * f); }
  function ledning(v) { const X = (c) => (c - 3.5) * RUTE, p = [[X(v[0]), 0, 4 * RUTE + 1.5]]; for (let r = 0; r < 4; r++) { const z = (3 - r) * RUTE; if (r === 3) p.push([X(v[3]), 0, -.6]); else p.push([X(v[r]), 0, z], [X(v[r]), -DYP, z], [X(v[r + 1]), -DYP, z], [X(v[r + 1]), 0, z]); } return p; }
  // Kompasset står midt i rad r (0 øverst), ved kolonne x (kan være mellom to). Gir vinkelen fra nord (inn i veggen), i radianer. Pluss er mot høyre
  function naal(v, I, r, x) { const p = [(x - 3.5) * RUTE, AVSTAND, (3 - r + .5) * RUTE], l = ledning(v); let bx = 0, by = 0; for (let i = 1; i < l.length; i++) { const b = stykke(p, l[i - 1], l[i], I); bx += b[0]; by += b[1]; } return Math.atan2(bx, JORD - by); }

  // ---------- Koblingsbordet ----------
  const NAVN = ["galvani", "volta", "orsted", "ampere", "ohm", "faraday", "joule", "hammerfest"];
  const stokk = (r, l) => l.map((q) => [r(), q]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  // navn: de fire til venstre. tegn: tegningene til høyre, i en annen rekkefølge. Etter feil byttes to av navnene
  function bord(fro, n) {
    let r = terning(fro, 307, 0), l = stokk(r, NAVN).slice(0, 4); const til = (r, l) => { let t; do t = stokk(r, l); while (t.filter((q, i) => q === l[i]).length > 1); return t; }; let t = til(r, l);
    for (let i = 1; i <= n; i++) { r = terning(fro, 307, i); const nye = stokk(r, NAVN.filter((q) => !l.includes(q))), bytt = stokk(r, [0, 1, 2, 3]).slice(0, 2); l = l.map((q, k) => (bytt.includes(k) ? nye[bytt.indexOf(k)] : q)); t = til(r, l); }
    return { navn: l, tegn: t };
  }

  // ---------- Motstandene og låsen ----------
  const E = 12, VERDIER = [5, 6, 8, 10, 12, 15, 20, 24, 30, 40], par = (...a) => 1 / a.reduce((s, x) => s + 1 / x, 0);
  // Alle de 17 måtene å koble én, to eller tre av motstandene på
  function koblinger(a, b, c) {
    const n = { A: a, B: b, C: c }, k = [["A", a], ["B", b], ["C", c], ["A + B", a + b], ["A + C", a + c], ["B + C", b + c], ["A ∥ B", par(a, b)], ["A ∥ C", par(a, c)], ["B ∥ C", par(b, c)], ["A + B + C", a + b + c], ["A ∥ B ∥ C", par(a, b, c)]];
    for (const [x, y, z] of [["A", "B", "C"], ["B", "A", "C"], ["C", "A", "B"]]) k.push([`${x} + (${y} ∥ ${z})`, n[x] + par(n[y], n[z])], [`(${y} + ${z}) ∥ ${x}`, par(n[y] + n[z], n[x])]); return k;
  }
  const rund = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n, SETT = [];
  // Låser der bare én kobling gir nok strøm uten å brenne spolen, og der alle tre motstandene trengs
  for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) for (let k = j + 1; k < 10; k++) {
    const t = [VERDIER[i], VERDIER[j], VERDIER[k]], K = koblinger(...t), l = [];
    for (const [navn, R] of K) if (navn.includes("(")) for (let Rs = 3; Rs <= 15; Rs++) { const ekte = E / (R + Rs), I = rund(ekte), maks = rund(I * 1.1); if (I < .25 || I > 1 || ekte < I * .995 || ekte > I * 1.04 || ekte > maks * .97) continue; if (K.every(([m, q]) => m === navn || E / (q + Rs) < I * .97 || E / (q + Rs) > maks * 1.02)) l.push({ kobling: navn, R, Rs, I, maks }); }
    if (new Set(l.map((q) => q.kobling)).size >= 2) SETT.push({ t, l });
  }
  // A, B og C er de tre i tilfeldig rekkefølge. Etter feil trengs en annen kobling
  function laas(fro, n) {
    const r = terning(fro, 401, 0), s = velg(r, SETT), abc = stokk(r, s.t), bytt = (q) => { const m = q.kobling.replace(/[ABC]/g, (b) => "ABC"[abc.indexOf(s.t["ABC".indexOf(b)])]); return { ...q, kobling: m.replace(/([ABC]) (.) ([ABC])\)/, (h, x, o, y) => (x < y ? h : `${y} ${o} ${x})`)) }; }; let q = velg(r, s.l); for (let i = 1; i <= n; i++) { const f = q; q = velg(terning(fro, 401, i), s.l.filter((p) => p.kobling !== f.kobling)); }
    return { motstander: abc, laas: bytt(q) };
  }
  const trekker = (I, q) => (I < q.I * .98 ? "lite" : I > q.maks ? "mye" : "aapen");

  // Lyspæra følger ikke Ohms lov: Resistansen øker når den blir varm
  const paere = (u) => 1.1 * Math.sqrt(u / 12);

  // Koblingsbrettet: fire ganger tre klemmer. Skinnene knytter sammen klemmene helt til venstre og helt til høyre. En del ligger mellom to naboklemmer.
  // Plassene: v00 … v22 vannrett (kolonne, rad) og l10 … l21 loddrett. deler: { plass: "A" | "B" | "C" | "b" }, der b er en bøyle uten resistans
  const PLASSER = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) PLASSER.push({ id: `v${i}${j}`, a: [i, j], b: [i + 1, j] }); for (let i = 1; i < 3; i++) for (let j = 0; j < 2; j++) PLASSER.push({ id: `l${i}${j}`, a: [i, j], b: [i, j + 1] });
  // Resistansen mellom skinnene: Infinity når kretsen er åpen, 0 når en bøyle går rett over
  function resistans(deler, R) {
    const rot = [...Array(12).keys()], finn = (k) => { while (rot[k] !== k) k = rot[k]; return k; }, slaa = (a, b) => { rot[finn(a)] = finn(b); }, nr = ([i, j]) => i * 3 + j; [1, 2].forEach((j) => { slaa(j, 0); slaa(9 + j, 9); });
    for (const p of PLASSER) if (deler[p.id] === "b") slaa(nr(p.a), nr(p.b)); const s = finn(0), t = finn(9); if (s === t) return 0;
    const kanter = PLASSER.filter((p) => deler[p.id] && deler[p.id] !== "b").map((p) => [finn(nr(p.a)), finn(nr(p.b)), 1 / R["ABC".indexOf(deler[p.id])]]).filter(([a, b]) => a !== b), naadd = new Set([s]); for (let ny = true; ny;) { ny = false; for (const [a, b] of kanter) if (naadd.has(a) !== naadd.has(b)) { naadd.add(a); naadd.add(b); ny = true; } } if (!naadd.has(t)) return Infinity;
    // Spenningen er 1 i s og 0 i t. Resten finnes med Gauss-eliminasjon
    const u = [...naadd].filter((k) => k !== s && k !== t), n = u.length, M = u.map(() => Array(n + 1).fill(0)); for (const [a, b, g] of kanter) for (const [p, q] of [[a, b], [b, a]]) { const i = u.indexOf(p); if (i < 0) continue; M[i][i] += g; if (q === s) M[i][n] += g; else if (q !== t) M[i][u.indexOf(q)] -= g; }
    for (let i = 0; i < n; i++) { let m = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[m][i])) m = k; [M[i], M[m]] = [M[m], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let q = i; q <= n; q++) M[k][q] -= f * M[i][q]; } }
    const V = (k) => (k === s ? 1 : k === t ? 0 : M[u.indexOf(k)][n] / M[u.indexOf(k)][u.indexOf(k)]); let I = 0; for (const [a, b, g] of kanter) if (a === s || b === s) I += g * (1 - V(a === s ? b : a)); return 1 / I;
  }
  return { U, E, SIKRINGER, sikringFor, LASTER, last, VEIER, vei, naal, ledning, NAVN, bord, SETT, koblinger, laas, trekker, paere, PLASSER, resistans, RUTE, AVSTAND, JORD };
})();
if (typeof module !== "undefined") module.exports = LAAS_TAVLE_TALL;
