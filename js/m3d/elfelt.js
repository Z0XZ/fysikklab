// Det elektriske feltet rundt to punktladninger: feltlinjer og ekvipotensialflater i rommet, og feltet i et punkt P.
import { THREE, FARGE, v, $, tall, stoff, lysstoff, pil, kule, punkt, lagScene, kontroller, skriv, toem } from "./scene.js";
const KE = 8.988e9, SK = .5;      // 1 cm er 0,5 lengdeenheter

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [-.5, -2.7, 1.0], avstand: 14.5 }), linjer = new THREE.Group(), flater = new THREE.Group(), fs = lysstoff(FARGE.efelt, { emissiveIntensity: .3 });
  const farge = (q) => (q > 0 ? FARGE.pluss : q < 0 ? FARGE.minus : FARGE.graa), kuler = [0, 1].map(() => kule(.24, stoff(FARGE.graa, { roughness: .3 }))), P = kule(.075, stoff(0x1b2230)), E1 = pil(FARGE.graa, .03), E2 = pil(FARGE.graa, .03), E = pil(FARGE.kraft, .05), pm = punkt(v(0, 0, 0)); S.scene.add(linjer, flater, ...kuler, P, E1, E2, E, pm);
  const tegn = kuler.map((k) => S.etikett("+", k, "ladn")); S.etikett("P", pm, "navn"); S.etikett("<i>E</i><sub>1</sub>", E1.spiss, "navn"); S.etikett("<i>E</i><sub>2</sub>", E2.spiss, "navn"); S.etikett("<i>E</i>", E.spiss, "kraft");
  // I planet gjennom ladningene (x, ρ), i cm og nC. Feltet har samme form i alle plan gjennom aksen.
  const feltet = (x, r, q, a) => { let ex = 0, er = 0, V = 0; q.forEach((Q, i) => { const dx = x - (i ? a : -a), d = Math.hypot(dx, r); ex += Q * dx / d ** 3; er += Q * r / d ** 3; V += Q / d; }); return [ex, er, V]; };
  function feltlinje(x, r, s, q, a) {
    const ut = [[x, r]], h = .06, u = (x, r) => { const [b, c] = feltet(x, r, q, a), l = Math.hypot(b, c) || 1; return [s * b / l, s * c / l]; };
    for (let i = 0; i < 400; i++) { const k = u(x, r), m = u(x + h / 2 * k[0], r + h / 2 * k[1]); x += h * m[0]; r += h * m[1]; if (i % 2) ut.push([x, r]); if (Math.hypot(x - a, r) < .42 && q[1] || Math.hypot(x + a, r) < .42 && q[0]) { if (i > 6) break; } if (Math.hypot(x, r) > 8) break; }
    return ut;
  }
  function bygg(q, a, medLinjer, medFlater) {
    toem(linjer); toem(flater); const stor = Math.max(Math.abs(q[0]), Math.abs(q[1])); if (!stor) return;
    if (medLinjer) q.forEach((Q, i) => {
      // Linjene starter på den største ladningen (eller på begge hvis de har samme fortegn). Antallet følger ladningen.
      if (!Q || (q[0] * q[1] < 0 && (Math.abs(Q) < stor || (Math.abs(q[0]) === Math.abs(q[1]) && Q < 0)))) return;
      const n = Math.max(1, Math.round(5 * Math.abs(Q) / 3)) + 2, s = Math.sign(Q), kj = new THREE.ConeGeometry(.065, .2, 14);
      for (let k = 0; k < n; k++) {      // like store romvinkler mellom kjeglene linjene starter i
        const c = 1 - 2 * (k + .5) / n, th = Math.acos(c), l = feltlinje((i ? a : -a) + .45 * c, .45 * Math.sin(th), s, q, a); if (l.length < 4) continue;
        const kurve = new THREE.CatmullRomCurve3(l.map(([x, r]) => v(x * SK, 0, r * SK))), geo = new THREE.TubeGeometry(kurve, Math.min(120, l.length), .014, 7), m = Math.max(4, Math.round(9 * Math.sin(th)));
        for (let j = 0; j < m; j++) { const g = new THREE.Group(); g.add(new THREE.Mesh(geo, fs)); const o = new THREE.Mesh(kj, fs), u = l.length > 60 ? .3 : .5; o.position.copy(kurve.getPointAt(u)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), kurve.getTangentAt(u).multiplyScalar(s)); g.add(o); g.rotation.x = 2 * Math.PI * (j + (k % 2) / 2) / m; linjer.add(g); }
      }
    });
    if (medFlater) for (const [i, Q] of q.entries()) for (const d of [.8, 1.5]) {      // flater som krysser aksen utenfor hver ladning
      if (!Q) continue;
      const s0 = i ? 1 : -1, x0 = s0 * (a + d); let x = x0, r = 1e-4; const l = [[x, 0]], h = .05, u = (x, r) => { const [b, c] = feltet(x, Math.max(r, 1e-5), q, a), l = Math.hypot(b, c) || 1; return [-s0 * Math.sign(Q) * c / l, s0 * Math.sign(Q) * b / l]; };
      const V0 = feltet(x0, 1e-4, q, a)[2];
      for (let k = 0; k < 900; k++) { const p = u(x, r), m = u(x + h / 2 * p[0], r + h / 2 * p[1]); x += h * m[0]; r += h * m[1]; const [b, c, V] = feltet(x, r, q, a), l2 = b * b + c * c || 1; x += (V - V0) * b / l2; r += (V - V0) * c / l2; if (r <= 0) { l.push([x, 0]); break; } l.push([x, r]); if (Math.hypot(x, r) > 9) break; }
      if (l.at(-1)[1] !== 0) continue;
      const geo = new THREE.LatheGeometry(l.map(([x, r]) => new THREE.Vector2(r * SK, x * SK)), 64), o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: farge(V0), transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false, roughness: .4 })); o.rotation.z = -Math.PI / 2; flater.add(o);
    }
  }
  let form = ""; const r = { S, feltet };
  const oppdater = kontroller(lerret, () => {
    const q = [+$("ef-q1").value, +$("ef-q2").value], a = +$("ef-d").value / 2, L = $("ef-linjer").checked, Fl = $("ef-flater").checked, f = JSON.stringify([q, a, L, Fl]); if (f !== form) { form = f; bygg(q, a, L, Fl); }
    kuler.forEach((k, i) => { k.position.copy(v((i ? a : -a) * SK, 0, 0)); k.material.color.set(farge(q[i])); k.scale.setScalar(.7 + .13 * Math.abs(q[i])); tegn[i].textContent = q[i] > 0 ? "+" : q[i] < 0 ? "−" : "0"; });
    const paa = $("ef-p").checked, x = +$("ef-x").value, z = +$("ef-z").value, d = [Math.hypot(x + a, z), Math.hypot(x - a, z)], p = v(x * SK, 0, z * SK), e = [0, 1].map((i) => { const k = KE * q[i] * 1e-9 / (d[i] * 1e-2) ** 2; return [k * (x - (i ? a : -a)) / d[i], k * z / d[i]]; }), sum = [e[0][0] + e[1][0], e[0][1] + e[1][1]], naer = Math.min(...d) < .5;
    P.visible = pm.visible = paa; P.position.copy(p); pm.position.copy(p).add(v(-.22, 0, -.2)); const sk = (k) => (k ? .15 + Math.min(2.2, k / 16000) : 0), sett = (o, [ex, ez]) => { const k = Math.hypot(ex, ez); o.sett(p, k ? v(ex / k, 0, ez / k) : v(1, 0, 0), paa && !naer ? sk(k) : 0); };
    sett(E1, e[0]); sett(E2, e[1]); sett(E, sum); const st = Math.hypot(...sum); r.E = st; r.sum = sum;
    skriv("ef-e1", paa && !naer ? `${tall(Math.hypot(...e[0]) / 1000, 1)} kN/C` : "–"); skriv("ef-e2", paa && !naer ? `${tall(Math.hypot(...e[1]) / 1000, 1)} kN/C` : "–"); skriv("ef-e", paa && !naer ? `${tall(st / 1000, 1)} kN/C` : "–"); skriv("ef-v", paa && !naer ? `${tall(KE * (q[0] * 1e-9 / (d[0] * 1e-2) + q[1] * 1e-9 / (d[1] * 1e-2)), 0)} V` : "–"); S.tegn();
  }, { "ef-q1": (x) => `${tall(x, 0)} nC`, "ef-q2": (x) => `${tall(x, 0)} nC`, "ef-d": (x) => `${tall(x, 1)} cm`, "ef-x": (x) => `${tall(x, 1)} cm`, "ef-z": (x) => `${tall(x, 1)} cm` });
  oppdater();
  return r;
}
