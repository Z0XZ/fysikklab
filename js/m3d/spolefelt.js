// Magnetfeltet fra en sirkelformet leder og fra en spole. Feltet er summen av feltene fra alle vindingene,
// regnet ut nøyaktig med elliptiske integraler, og feltlinjene følger det steg for steg.
import { THREE, FARGE, v, $, tall, stoff, lysstoff, punkt, pil, hentModell, lagScene, kontroller, skriv, toem, visKontroll } from "./scene.js";
const MU = 4e-7 * Math.PI, R = .02, SK = 40;      // spolen har radius 2,0 cm. 1 m er 40 lengdeenheter

// Komplette elliptiske integraler K og E med aritmetisk-geometrisk middel. m = k²
export function KE(m) { let a = 1, b = Math.sqrt(1 - m), s = m / 2, p = 1; for (let i = 0; i < 30 && Math.abs(a - b) > 1e-14; i++) { const c = (a - b) / 2, n = (a + b) / 2; b = Math.sqrt(a * b); a = n; p *= 2; s += p * c * c / 2; } const K = Math.PI / (2 * a); return [K, K * (1 - s)]; }
// Feltet (Bρ, Bz) i avstanden ρ fra aksen og høyden z over en sirkelformet leder med radius a og strøm 1 A
export function sloeyfe(rho, z, a = R) {
  if (rho < 1e-7) return [0, MU * a * a / (2 * (a * a + z * z) ** 1.5)];
  const q = (a + rho) ** 2 + z * z, u = (a - rho) ** 2 + z * z, [K, E] = KE(4 * a * rho / q), c = MU / (2 * Math.PI * Math.sqrt(q));
  return [c * z / rho * (-K + (a * a + rho * rho + z * z) / u * E), c * (K + (a * a - rho * rho - z * z) / u * E)];
}
export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [.9, -2.7, 1.1], avstand: 14.5 }), hb = (await hentModell("hand-spole")).clone(true); hb.scale.setScalar((R * SK + .05) / .4946); S.scene.add(hb);      // hånda er laget til en sylinder med radius 0,4946
  const spole = new THREE.Group(), felt = new THREE.Group(), kobber = stoff(FARGE.leder, { metalness: .7, roughness: .32 }), fs = lysstoff(FARGE.felt), n = punkt(v(0, 0, 0)), s = punkt(v(0, 0, 0)), pilB = pil(FARGE.felt, .06), ip = pil(FARGE.fart, .045), ip2 = pil(FARGE.fart, .045), kjerne = new THREE.Mesh(new THREE.CylinderGeometry(R * SK * .86, R * SK * .86, 1, 48), stoff(0x5a6372, { metalness: .6, roughness: .5, transparent: true, opacity: .55 }));
  S.scene.add(spole, felt, n, s, pilB, ip, ip2);
  S.etikett("N", n, "pol"); S.etikett("S", s, "pol"); S.etikett("<i>B</i>", pilB.spiss, "felt"); S.etikett("<i>I</i>", ip.spiss, "fart");
  let form = ""; const r = { S, pilB, ip, ip2, hb };
  const zer = (N, L) => Array.from({ length: N }, (_, i) => (N === 1 ? 0 : (i / (N - 1) - .5) * L));
  const B = (rho, z, zs) => { let a = 0, b = 0; for (const q of zs) { const [x, y] = sloeyfe(rho, z - q); a += x; b += y; } return [a, b]; };
  r.felt = (rho, z, N, L) => B(rho, z, zer(N, L));
  // Én feltlinje fra midtplanet og oppover, til den kommer ut til midtplanet igjen eller går ut av figuren
  function linje(rho0, zs) {
    let p = [rho0, 0]; const ut = [p], h = .0009, u = (q) => { const [a, b] = B(Math.max(q[0], 0), q[1], zs), l = Math.hypot(a, b); return [a / l, b / l]; };
    for (let i = 0; i < 700; i++) { const a = u(p), b = u([p[0] + h / 2 * a[0], p[1] + h / 2 * a[1]]), n = [p[0] + h * b[0], p[1] + h * b[1]]; if (n[1] <= 0) { const w = p[1] / (p[1] - n[1]); ut.push([p[0] + w * (n[0] - p[0]), 0]); break; } p = n; if (i % 3 === 2) ut.push(p); if (p[0] > .11 || p[1] > .085) break; }
    return ut;
  }
  function bygg(N, L) {
    toem(spole); toem(felt); const zs = zer(N, L), r0 = R * SK, tr = N === 1 ? .055 : Math.min(.05, L * SK / N * .36), P = [];
    if (N === 1) { const o = new THREE.Mesh(new THREE.TorusGeometry(r0, tr, 16, 120), kobber); o.rotation.x = Math.PI / 2; spole.add(o); }
    else { const n = 40 * N; for (let i = 0; i <= n; i++) { const a = 2 * Math.PI * i / 40; P.push(v(r0 * Math.cos(a), r0 * Math.sin(a), ((i / n) - .5) * L * SK * N / (N - 1))); } spole.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n, tr, 10), kobber)); }
    for (const rho of [.0016, .0062, .0106, .0145]) {
      const l = linje(rho, zs), hel = [...l.slice(1).reverse().map(([a, b]) => [a, -b]), ...l], lukket = l.at(-1)[1] === 0, kurve = new THREE.CatmullRomCurve3(hel.map(([a, b]) => v(a * SK, 0, b * SK))), geo = new THREE.TubeGeometry(kurve, Math.min(260, hel.length), .013, 7), kj = new THREE.ConeGeometry(.05, .17, 14);
      const m = rho < .003 ? 2 : 8; for (let k = 0; k < m; k++) {
        const g = new THREE.Group(); g.add(new THREE.Mesh(geo, fs)); g.rotation.y = 2 * Math.PI * k / m + (rho * 900);
        for (const u of lukket ? [.5, .16, .84] : [.5, .12, .88]) { const o = new THREE.Mesh(kj, fs); o.position.copy(kurve.getPointAt(u)); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), kurve.getTangentAt(u)); o.pil = 1; g.add(o); }
        felt.add(g);
      }
    }
  }
  const oppdater = kontroller(lerret, () => {
    const N = $("sm-type").value === "ring" ? 1 : +$("sm-n").value, L = N === 1 ? 0 : +$("sm-l").value / 100, I = +$("sm-i").value, op = I >= 0 ? 1 : -1; visKontroll(N > 1, "sm-n", "sm-l");
    if (form !== `${N},${L}`) { form = `${N},${L}`; bygg(N, L); }
    const midt = B(0, 0, zer(N, L))[1] * Math.abs(I), H = L * SK / 2, haand = $("sm-hand").checked && I !== 0, hz = Math.max(0, 1.05 - H); felt.visible = $("sm-felt").checked && I !== 0; felt.scale.set(1, op, 1);      // speiling i midtplanet snur alle pilene
    // Speilingen snur også rekkefølgen på flatene, men formen er symmetrisk, så bare retningen på pilene endres
    n.position.copy(v(0, 0, op * (H + .46))); s.position.copy(v(0, 0, -op * (H + .75))); n.visible = s.visible = I !== 0 && N > 1; pilB.sett(v(0, 0, op * (H + .1 + (N > 1 ? .6 : haand ? 1.6 : 0))), v(0, 0, op), I ? .5 + .7 * Math.sqrt(midt / .006) : 0);
    ip.sett(v(-.45 * op, -(R * SK + .15), N > 1 ? op * (.24 - H) : 0), v(op, 0, 0), I ? .9 : 0); ip2.sett(v(R * SK + .15, -.45 * op, N > 1 ? H - .1 : 0), v(0, op, 0), I ? .9 : 0);      // den andre pila synes ovenfra
    hb.visible = haand; hb.position.copy(v(0, 0, op * hz)); hb.quaternion.setFromEuler(new THREE.Euler(0, 0, op > 0 ? 0 : Math.PI));      // hånda griper rundt spolen med fingrene langs strømmen. Er spolen kort, flyttes hånda så strømpila synes
    skriv("sm-b", `${tall(midt * 1000, 3)} mT`); skriv("sm-lang", N > 1 ? `${tall(MU * N * Math.abs(I) / L * 1000, 3)} mT` : "–"); skriv("sm-kant", `${tall(B(0, L / 2, zer(N, L))[1] * Math.abs(I) * 1000, 3)} mT`); r.midt = midt; S.tegn();
  }, { "sm-n": (x) => `${x}`, "sm-l": (x) => `${tall(x, 1)} cm`, "sm-i": (x) => `${tall(x, 1)} A` });
  oppdater();
  return r;
}
