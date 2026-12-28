// En strømkrets som landskap: høyden er potensialet. Batteriet løfter ladningene, og de mister energi på vei ned gjennom motstandene.
// Hver kule er 1 C, og tallet på kuler som passerer per sekund, er strømmen i ampere. Der kretsen deler seg, går hver kule til én av grenene.
// Motstandene er like tykke, og bredden er omvendt proporsjonal med resistansen (R = ρl/A), så den brede slipper gjennom flest ladninger.
import { THREE, FARGE, v, $, tall, stoff, lysstoff, kule, stav, punkt, lagScene, kontroller, startknapp, skriv, toem } from "./scene.js";
const X = 2.7, Y = 1.35, HF = .2, AVST = .4, BREDDE = 1.4;      // hjørnene i kretsen, høyden per volt, avstanden mellom kulene og bredden når R er 1 Ω

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [.75, -2.7, 1.55], avstand: 12.5, midt: v(0, 0, .75) }), bygg = new THREE.Group(), N = 160, ku = new THREE.InstancedMesh(new THREE.SphereGeometry(.085, 20, 14), lysstoff(FARGE.fart), N), Mx = new THREE.Matrix4(); ku.frustumCulled = false;
  const gulv = new THREE.Mesh(new THREE.BoxGeometry(2 * X + 1.4, .06, 2 * Y + 1.4), stoff(0x8f98a8, { roughness: .9, transparent: true, opacity: .35 })); gulv.position.copy(v(0, 0, -.05)); S.scene.add(gulv, bygg, ku);
  const ledning = stoff(0xaab2bf, { metalness: .4, roughness: .4 }), m1 = stoff(0xe07b39), m2 = stoff(0x8a4fd0), bat = stoff(0x2b8f6b), soyle = stoff(0x9aa3b0, { transparent: true, opacity: .45 }), P = [punkt(v(0, 0, 0)), punkt(v(0, 0, 0)), punkt(v(0, 0, 0))]; S.scene.add(...P);
  const eU = S.etikett("", P[0], "navn"), e1 = S.etikett("", P[1], "kraft"), e2 = S.etikett("", P[2], "normal"); let deler = [], q = 0; const r = { S };      // q: hvor mange kuler som har gått ut av batteriet
  // En bit av banen: fra a til b, med bredde etter hva den er
  const bit = (a, b, m, tykk) => { const o = stav(a, b, tykk, m); bygg.add(o); for (const q of [a, b]) bygg.add(kule(tykk, m, q)); };
  const stolpe = (x, y, h) => { if (h > .12) bygg.add(stav(v(x, y, 0), v(x, y, h - .05), .025, soyle)); };
  // Flat bakke fra a til b. Oversiden er like høy som oversiden av ledningen
  const bakke = (a, b, m, bredde) => { const d = b.clone().sub(a), side = d.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), o = new THREE.Mesh(new THREE.BoxGeometry(d.length(), .1, bredde), m); o.position.copy(a).addScaledVector(d, .5); d.normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(d, side.clone().cross(d), side)); bygg.add(o); };
  r.bredde = (R) => BREDDE / R; const ned = (a, b, m, R) => bakke(a, b, m, r.bredde(R));
  const oppdater = kontroller(lerret, () => {
    const U = +$("kl-u").value, R1 = +$("kl-r1").value, R2 = +$("kl-r2").value, serie = $("kl-type").value === "serie", H = U * HF, d = {};
    if (serie) { d.I = U / (R1 + R2); d.U1 = d.I * R1; d.U2 = d.I * R2; d.I1 = d.I2 = d.I; } else { d.U1 = d.U2 = U; d.I1 = U / R1; d.I2 = U / R2; d.I = d.I1 + d.I2; }
    d.P = U * d.I; Object.assign(r, d); toem(bygg);
    const A = v(-X, -Y, 0), A1 = v(-X, -.6, 0), B1 = v(-X, .6, H), B = v(-X, Y, H); bit(A, A1, ledning, .05); bit(B1, B, ledning, .05); bakke(A1, B1, bat, .45); stolpe(-X, Y, H); let veier;
    if (serie) {
      const h = d.U2 * HF, C = [v(-1.1, Y, H), v(1.1, Y, h), v(X, Y, h), v(X, .8, h), v(X, -.8, 0), v(X, -Y, 0)]; bit(B, C[0], ledning, .05); ned(C[0], C[1], m1, R1); bit(C[1], C[2], ledning, .05); bit(C[2], C[3], ledning, .05); ned(C[3], C[4], m2, R2); bit(C[4], C[5], ledning, .05); bit(C[5], A, ledning, .05); stolpe(-1.1, Y, H); stolpe(1.1, Y, h); stolpe(X, Y, h); stolpe(X, .8, h);
      veier = [[[A, A1, B1, B, ...C, A], 0]]; P[1].position.copy(v(.5, Y, H + .55)); P[2].position.copy(v(X + 1.15, 0, h / 2 + .4));
    } else {
      const C = v(.2, Y, H), D = v(X, Y, H), c0 = v(.2, -Y, 0), d0 = v(X, -Y, 0); bit(B, C, ledning, .05); bit(C, D, ledning, .05); bit(d0, c0, ledning, .05); bit(c0, A, ledning, .05); const g = (x, m, R) => { bit(v(x, Y, H), v(x, .8, H), ledning, .05); ned(v(x, .8, H), v(x, -.8, 0), m, R); bit(v(x, -.8, 0), v(x, -Y, 0), ledning, .05); stolpe(x, Y, H); stolpe(x, .8, H); }; g(.2, m1, R1); g(X, m2, R2);
      veier = [[[c0, A, A1, B1, B, C], 0], [[C, v(.2, .8, H), v(.2, -.8, 0), c0], 1], [[C, D, v(X, .8, H), v(X, -.8, 0), d0, c0], 2]]; P[1].position.copy(v(.2, Y, H + .78)); P[2].position.copy(v(X, Y, H + .78));
    }
    P[0].position.copy(v(-X - .85, 0, H / 2 + .3));      // ved siden av bakkene, så kulene synes
    const to = (navn, u, i) => `${navn}${tall(u, 1)} V<br><span class="fart">${tall(i, 2)} A</span>`; eU.innerHTML = to("", U, d.I); e1.innerHTML = to("<i>R</i><sub>1</sub>: ", d.U1, d.I1); e2.innerHTML = to("<i>R</i><sub>2</sub>: ", d.U2, d.I2);
    deler = veier.map(([p, k]) => { const l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + p[i].distanceTo(p[i - 1])); return { p, l, L: l.at(-1), k, m: Math.round(l.at(-1) / AVST) }; });
    skriv("kl-i", `${tall(d.I, 2)} A`); skriv("kl-i1", `${tall(d.I1, 2)} A`); skriv("kl-i2", `${tall(d.I2, 2)} A`); skriv("kl-u1", `${tall(d.U1, 1)} V`); skriv("kl-u2", `${tall(d.U2, 1)} V`); skriv("kl-p", `${tall(d.P, 1)} W`); vis();
  }, { "kl-u": (x) => `${tall(x, 1)} V`, "kl-r1": (x) => `${tall(x, 0)} Ω`, "kl-r2": (x) => `${tall(x, 0)} Ω` });
  // Hvilken gren kule nummer n tar: fordelt jevnt, så andelen i gren 1 er I₁/I
  r.gren = (n) => { const f = r.I1 / r.I; return Math.floor((n + 1) * f + 1e-9) > Math.floor(n * f + 1e-9) ? 1 : 2; };
  function vis() {
    let n = 0; const hel = Math.floor(q), del = q - hel;
    for (const d of deler) for (let i = 0; i < d.m && n < N; i++) {
      if (d.k && r.gren(hel - deler[0].m - i) !== d.k) continue;      // kula gikk inn i den andre grenen
      const u = (i + del) * d.L / d.m; let j = 1; while (j < d.l.length - 1 && d.l[j] < u) j++;
      const w = (u - d.l[j - 1]) / (d.l[j] - d.l[j - 1] || 1), p = d.p[j - 1].clone().lerp(d.p[j], w); p.y += .15; ku.setMatrixAt(n++, Mx.makeTranslation(p));
    }
    ku.count = n; ku.instanceMatrix.needsUpdate = true; S.tegn();
  }
  const gaar = startknapp("kl-start", S); S.animert = (dt) => { if (!gaar.paa) return false; q += dt * r.I; vis(); return true; };      // 1 A er én kule per sekund
  oppdater();
  return r;
}
