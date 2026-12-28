// Satellittbaner rundt den roterende jorda, sporet på bakken, og hvorfor en geostasjonær satellitt må gå over ekvator.
import { THREE, FARGE, v, $, RAD, tall, stoff, lysstoff, stav, punkt, hentBilde, lagScene, kontroller, startknapp, skriv } from "./scene.js";
const GM = 3.986004e14, RE = 6.371e6, DOGN = 86164.1, RJ = .62;      // jorda har radius 0,62 lengdeenheter
export const BANER = { iss: [420, 51.6], polar: [800, 98.6], gps: [20180, 55], geo: [35786, 0] };
const tusen = (x) => Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, " ");

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [1.6, -2.4, 1.15], avstand: 5, lys: 1.1 }), rom = new THREE.Group(), jord = new THREE.Group(); S.scene.add(rom); rom.add(jord);
  jord.add(new THREE.Mesh(new THREE.SphereGeometry(RJ, 80, 56), new THREE.MeshStandardMaterial({ map: await hentBilde("jord.jpg"), roughness: .75 }))); rom.add(stav(v(0, 0, -RJ - .35), v(0, 0, RJ + .35), .01, stoff(FARGE.graa)));
  const ekv = new THREE.Mesh(new THREE.TorusGeometry(RJ * 1.003, .005, 6, 128), new THREE.MeshBasicMaterial({ color: 0xffffff })); ekv.rotation.x = Math.PI / 2; jord.add(ekv);
  const bane = new THREE.Mesh(new THREE.TorusGeometry(1, .005, 6, 200), stoff(FARGE.graa)), bg = new THREE.Group(); bane.rotation.x = Math.PI / 2; bg.add(bane); rom.add(bg);
  const sat = new THREE.Group(), kasse = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .5), stoff(0xd9a83c, { metalness: .5, roughness: .4 })); sat.add(kasse); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.9, .4, .05), stoff(0x2c5aa8, { roughness: .3 })); p.position.x = s * .75; sat.add(p); } rom.add(sat);
  const lodd = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, 1, 8), lysstoff(FARGE.kraft)), fot = new THREE.Mesh(new THREE.SphereGeometry(.03, 16, 12), lysstoff(FARGE.kraft)); rom.add(lodd, fot);
  const N = 2400, spor = new THREE.InstancedMesh(new THREE.SphereGeometry(.0085, 8, 6), lysstoff(FARGE.kraft), N), Mx = new THREE.Matrix4(); spor.count = 0; spor.frustumCulled = false; jord.add(spor);
  S.etikett("satellitt", punktPaa(sat, v(0, 0, 1)), "navn smaa"); function punktPaa(o, p) { const q = punkt(p); o.add(q); return q; }
  let t = 0, n = 0, sist = -1e9; const r = { S };
  // Satellitten etter t sekunder. Banen er en sirkel som heller i grader mot ekvatorplanet.
  const verdier = () => { const h = +$("sb-h").value * 1000, i = +$("sb-i").value * RAD, R = RE + h, T = 2 * Math.PI * Math.sqrt(R ** 3 / GM); return { h, i, R, T, v: Math.sqrt(GM / R) }; };
  const sted = (d, t) => { const u = 2 * Math.PI * t / d.T; return v(Math.cos(u), Math.sin(u) * Math.cos(d.i), Math.sin(u) * Math.sin(d.i)); };
  const jordvinkel = (t) => 2 * Math.PI * t / DOGN;
  r.under = (t) => { const e = sted(verdier(), t).applyAxisAngle(new THREE.Vector3(0, 1, 0), -jordvinkel(t)); return [Math.asin(e.y) / RAD, Math.atan2(-e.z, e.x) / RAD]; };
  const vis = () => {
    const d = verdier(), e = sted(d, t), rf = RJ * d.R / RE; jord.rotation.y = jordvinkel(t); rom.rotation.y = $("sb-folg").checked ? -jordvinkel(t) : 0;
    bg.rotation.x = -d.i; bg.scale.setScalar(1); bane.scale.set(rf, rf, 1); bg.visible = !$("sb-folg").checked; sat.position.copy(e).multiplyScalar(rf); sat.scale.setScalar(.05 + .05 * rf); sat.lookAt(rom.localToWorld(v(0, 0, 0))); fot.position.copy(e).multiplyScalar(RJ * 1.01); lodd.position.copy(e).multiplyScalar((rf + RJ) / 2); lodd.scale.y = rf - RJ; lodd.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e);
    S.avstand(Math.max(4.6, rf * 4.15 + .4)); Object.assign(r, d); skriv("sb-v", `${tall(d.v / 1000, 2)} km/s`); const T = Math.round(d.T / 60); skriv("sb-t", `${Math.floor(T / 60)} h ${T % 60} min`); skriv("sb-r", `${tusen(d.R / 1000)} km`); skriv("sb-antall", tall(DOGN / d.T, 2)); const [b, l] = r.under(t); skriv("sb-under", `${tall(Math.abs(b), 0)}° ${b >= 0 ? "nord" : "sør"}, ${tall(Math.abs(l), 0)}° ${l >= 0 ? "øst" : "vest"}`); S.tegn();
  };
  const steg = (dt) => { const d = verdier(), ds = Math.min(d.T, DOGN) / 160, til = t + dt; while (sist + ds <= til) { sist = sist < 0 ? 0 : sist + ds; const e = sted(d, sist).applyAxisAngle(new THREE.Vector3(0, 1, 0), -jordvinkel(sist)).multiplyScalar(RJ * 1.006); spor.setMatrixAt(n % N, Mx.makeTranslation(e)); n++; } spor.count = $("sb-spor").checked ? Math.min(n, N) : 0; spor.instanceMatrix.needsUpdate = true; t = til; };
  r.steg = (dt) => { steg(dt); vis(); };
  const oppdater = kontroller(lerret, (id) => {
    if (id === "sb-type" || !id) { const b = BANER[$("sb-type").value]; if (b) { $("sb-h").value = b[0]; $("sb-i").value = b[1]; return oppdater({ target: { id: "sett" } }); } }
    if (id === "sb-h" || id === "sb-i") $("sb-type").value = "egen";
    if (id !== "sb-folg" && id !== "sb-spor" && id !== "sb-fart") { t = 0; n = 0; sist = -1e9; steg(verdier().T * .13); } steg(0); vis();
  }, { "sb-h": (x) => `${tusen(x)} km`, "sb-i": (x) => `${tall(x, 1)}°`, "sb-fart": (x) => `${tall(x, 1)} timer per sekund` });
  const gaar = startknapp("sb-start", S); S.animert = (dt) => { if (!gaar.paa) return false; r.steg(dt * 3600 * +$("sb-fart").value); return true; };
  oppdater();
  return r;
}
