// Ladning i et homogent magnetfelt: sirkel, spiral eller rett linje, etter vinkelen mellom fart og felt.
import { THREE, FARGE, v, $, RAD, tall, stoff, lysstoff, pil, kule, hentModell, lagScene, kontroller, startknapp, skriv } from "./scene.js";
const M = 1.673e-27, E = 1.602e-19, SKALA = 50, HOY = 2.0;      // 1 m er 50 lengdeenheter i figuren. Spiralen går fra z = −2 til z = 2

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [1.4, -2.7, 1.5], avstand: 14.2 }), hand = (await hentModell("hand-flat")).clone(true), holder = new THREE.Group();
  hand.position.copy(v(.5, .5, 0)); hand.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .62; } });
  holder.add(hand); holder.scale.setScalar(.62); S.scene.add(holder);
  let fb; for (const x of [-2.2, 0, 2.2]) for (const y of [-2.2, 0, 2.2]) { const p = pil(FARGE.felt, .016).sett(v(x, y, -2), v(0, 0, 1), 4); S.scene.add(p); if (x < 0 && y < 0) fb = p.spiss; }
  const mP = stoff(FARGE.pluss, { roughness: .3 }), mM = stoff(FARGE.minus, { roughness: .3 }), k = kule(.15, mP), fart = pil(FARGE.fart), kraft = pil(FARGE.kraft); S.scene.add(k, fart, kraft);
  S.etikett("<i>v</i>", fart.spiss, "fart"); S.etikett("<i>F</i>", kraft.spiss, "kraft"); S.etikett("<i>B</i>", fb, "felt"); const tegn = S.etikett("+", k, "ladn");
  const N = 1400, spor = new THREE.InstancedMesh(new THREE.SphereGeometry(.028, 10, 8), lysstoff(FARGE.fart), N), Mx = new THREE.Matrix4(); spor.count = 0; spor.frustumCulled = false; S.scene.add(spor);

  let q = 1, t = 0, prikk = [], sist = -1;
  // Tilstanden etter s omløp. En positiv ladning går med klokka når feltet peker mot oss.
  const tilstand = (s) => {
    const a = +$("lm-alfa").value * RAD, B = +$("lm-b").value, V = +$("lm-v").value * 1e5, r = M * V * Math.sin(a) / (E * B), T = 2 * Math.PI * M / (E * B), f = -q * 2 * Math.PI * s;
    return { r, T, h: V * Math.cos(a) * T, rad: v(Math.cos(f), Math.sin(f), 0), tan: v(-Math.sin(f), Math.cos(f), 0).multiplyScalar(-q), a, s, F: E * V * Math.sin(a) * B, V };
  };
  const vis = () => {
    const d = tilstand(t), hs = d.h * SKALA, paa = d.a > .02, skrue = hs > .02 || !paa;
    let z = -HOY + (paa ? d.s * hs : d.s * 3);
    if (skrue && z > HOY) { t = 0; prikk = []; sist = -1; return vis(); }
    const p = d.rad.clone().multiplyScalar(paa ? d.r * SKALA : 0).add(v(0, 0, skrue ? z : 0)); k.position.copy(p);
    fart.sett(p, d.tan.clone().multiplyScalar(Math.sin(d.a)).add(v(0, 0, Math.cos(d.a))), .65 + .25 * d.V / 1e5);
    kraft.sett(p, d.rad.clone().negate(), paa ? .15 + .9 * Math.sqrt(d.F / 3.2e-15) : 0);
    if (t - sist > .012) { sist = t; prikk.push(p.clone()); if (prikk.length > (skrue ? N : 84)) prikk.shift(); }
    spor.count = prikk.length; prikk.forEach((c, i) => spor.setMatrixAt(i, Mx.makeTranslation(c))); spor.instanceMatrix.needsUpdate = true;
    // Hånda: tommelen langs den delen av farten som står vinkelrett på B (motsatt for negativ ladning), fingrene langs B
    holder.visible = $("lm-hand").checked && paa;
    if (paa) { const to = d.tan.clone().multiplyScalar(q), fi = v(0, 0, 1); holder.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fi.clone().negate(), to, to.clone().cross(fi))); holder.position.copy(p); }
    skriv("lm-r", paa ? `${tall(d.r * 100, 2)} cm` : "–"); skriv("lm-t", paa ? `${tall(d.T * 1e6, 2)} µs` : "–"); skriv("lm-h", paa ? `${tall(d.h * 100, 1)} cm` : "–"); skriv("lm-f", `${tall(d.F * 1e15, 2)} · 10⁻¹⁵ N`); S.tegn();
  };
  const nytt = () => { t = 0; prikk = []; sist = -1; for (let i = 0; i < 60; i++) { t = i * .013; vis(); } };
  const oppdater = kontroller(lerret, (id) => { q = +$("lm-q").value; k.material = q > 0 ? mP : mM; tegn.textContent = q > 0 ? "+" : "−"; if (id === "lm-hand") vis(); else nytt(); }, { "lm-alfa": (x) => `${x}°`, "lm-b": (x) => `${tall(x, 2)} T`, "lm-v": (x) => `${tall(x, 1)} · 10⁵ m/s` });
  const gaar = startknapp("lm-start", S);
  S.animert = (dt) => { if (!gaar.paa) return false; t += dt / (3.2 * (.1 / +$("lm-b").value)); vis(); return true; };
  oppdater();
  return { S, tilstand, k, fart, kraft, holder };
}
