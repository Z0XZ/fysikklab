// Jordas magnetfelt som en dipol i sentrum av jorda, og hva et kompass viser på ulike steder.
import { THREE, FARGE, v, $, RAD, tall, stoff, lysstoff, pil, stav, punkt, hentBilde, lagScene, kontroller, skriv } from "./scene.js";
const RJ = 1.25, B0 = 29.7, PB = 80.8 * RAD, PL = -72.8 * RAD;      // µT ved magnetisk ekvator, og den geomagnetiske polen i nord (IGRF 2025)
const sted = (b, l) => v(Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)), POL = sted(PB, PL);
// Feltet på overflata i retningen e (enhetsvektor). Dipolmomentet peker fra den geomagnetiske polen i nord mot sentrum.
export const feltPaa = (e) => { const m = POL.clone().negate(); return e.clone().multiplyScalar(3 * m.dot(e)).sub(m).multiplyScalar(B0); };

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [1.1, -2.4, .9], avstand: 13, lys: 1.15 }), jord = new THREE.Group(), felt = new THREE.Group(), fs = lysstoff(FARGE.felt);
  const kl = new THREE.Mesh(new THREE.SphereGeometry(RJ, 96, 64), new THREE.MeshStandardMaterial({ map: await hentBilde("jord.jpg"), roughness: .75, transparent: true })); jord.add(kl, felt); S.scene.add(jord);      // midten av kartet (0° øst) ligger langs +x
  const akse = stav(v(0, 0, -RJ - .55), v(0, 0, RJ + .55), .016, stoff(FARGE.graa)), nordpol = punkt(v(0, 0, RJ + .75)), mp = POL.clone().multiplyScalar(RJ + .42), makse = stav(POL.clone().multiplyScalar(-RJ - .3), POL.clone().multiplyScalar(RJ + .3), .022, stoff(FARGE.pluss)), mpunkt = punkt(mp.clone().add(v(.12, -.3, .05))), mag = new THREE.Group();
  mag.add(stav(v(0, 0, 0), v(0, 0, .62), .17, stoff(FARGE.minus)), stav(v(0, 0, -.62), v(0, 0, 0), .17, stoff(FARGE.pluss))); mag.quaternion.setFromUnitVectors(v(0, 0, 1), POL); jord.add(akse, nordpol, makse, mpunkt, mag);
  const ms = punkt(POL.clone().multiplyScalar(.36)), mn = punkt(POL.clone().multiplyScalar(-.36)); jord.add(ms, mn);
  S.etikett("nordpolen", nordpol, "navn"); S.etikett("magnetisk sørpol", mpunkt, "navn"); const eS = S.etikett("S", ms, "pol"), eN = S.etikett("N", mn, "pol");
  // Feltlinjene til en dipol: r = L cos²λ. Utenfor jorda går de fra sør til nord.
  const kj = new THREE.ConeGeometry(.05, .17, 14), q = new THREE.Quaternion().setFromUnitVectors(v(0, 0, 1), POL); felt.quaternion.copy(q);
  for (const L of [1.35, 1.9, 2.9]) { const l0 = Math.acos(Math.sqrt(1 / L)), P = []; for (let i = 0; i <= 80; i++) { const l = -l0 + 2 * l0 * i / 80, r = RJ * L * Math.cos(l) ** 2; P.push(v(r * Math.cos(l), 0, r * Math.sin(l))); } const c = new THREE.CatmullRomCurve3(P), g = new THREE.TubeGeometry(c, 90, .013, 7); for (let k = 0; k < 10; k++) { const o = new THREE.Group(); o.add(new THREE.Mesh(g, fs)); for (const u of [.2, .5, .8]) { const p = new THREE.Mesh(kj, fs); p.position.copy(c.getPointAt(u)); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.getTangentAt(u)); o.add(p); } o.rotation.y = 2 * Math.PI * (k + L) / 10; felt.add(o); } }
  const naal = pil(FARGE.kraft, .04), H = pil(FARGE.fart, .03), V = pil(FARGE.graa, .03), flis = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .02, 40), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .55, roughness: .4 })); jord.add(naal, H, V, flis);
  S.etikett("<i>B</i>", naal.spiss, "kraft"); S.etikett("vannrett del", H.spiss, "fart smaa"); S.etikett("loddrett del", V.spiss, "navn smaa");
  const r = { S };
  const oppdater = kontroller(lerret, () => {
    const b = +$("jf-b").value * RAD, l = +$("jf-l").value * RAD, e = sted(b, l), B = feltPaa(e), Bv = -B.dot(e), h = B.clone().addScaledVector(e, Bv), Bh = h.length(), nord = v(0, 0, 1).addScaledVector(e, -Math.sin(b)), st = B.length(), inne = $("jf-magnet").checked;
    felt.visible = $("jf-felt").checked; kl.material.opacity = inne ? .35 : 1; kl.material.depthWrite = !inne; mag.visible = ms.visible = mn.visible = inne;
    const p = e.clone().multiplyScalar(RJ + .02); flis.position.copy(p); flis.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e); const sk = (x) => x / 60 * 1.15, komp = $("jf-komp").checked, s0 = p.clone().addScaledVector(e, .04);
    // Pila går inn i jorda når feltet peker nedover. Da tegner vi den slik at spissen ligger i målepunktet.
    const inn = Bv > 0, a = (r) => (inn ? s0.clone().addScaledVector(r, -1) : s0); naal.sett(a(B.clone().multiplyScalar(sk(1))), B, sk(st)); H.sett(a(B.clone().multiplyScalar(sk(1))), h.lengthSq() ? h : nord, komp ? sk(Bh) : 0); V.sett(a(B.clone().multiplyScalar(sk(1))), e.clone().multiplyScalar(inn ? -1 : 1), komp ? sk(Math.abs(Bv)) : 0);
    const I = Math.atan2(Bv, Bh) / RAD; Object.assign(r, { I, st, Bh, Bv });
    skriv("jf-st", `${tall(st, 0)} µT`); skriv("jf-h", `${tall(Bh, 0)} µT`); skriv("jf-i", `${tall(Math.abs(I), 0)}° ${I >= 0 ? "ned" : "opp"}`); skriv("jf-v", `${tall(Math.abs(Bv), 0)} µT`); S.tegn();
  }, { "jf-b": (x) => (x < 0 ? `${-x}° sør` : `${x}° nord`), "jf-l": (x) => (x < 0 ? `${-x}° vest` : `${x}° øst`) });
  $("jf-hit").addEventListener("click", () => { const b = +$("jf-b").value * RAD, l = (+$("jf-l").value + 35) * RAD; S.synsvinkel([Math.cos(b * .5) * Math.cos(l), Math.cos(b * .5) * Math.sin(l), Math.sin(b * .5)]); });
  oppdater();
  return r;
}
