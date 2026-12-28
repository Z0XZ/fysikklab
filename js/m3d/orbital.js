// Hydrogenatomet: hver prikk er ett tenkt sted elektronet kan bli funnet. Prikkene trekkes etter |ψ|².
import { THREE, FARGE, v, $, tall, stoff, kule, lagScene, kontroller, skriv, toem, visKontroll } from "./scene.js";
const A0 = 52.918;      // bohrradien i pm
// Radialdelen R(r) (r i bohrradier, uten faktor foran) og vinkeldelen Y i kvadrat med største verdi 1
export const ORB = {
  "1s": { n: 1, R: (r) => Math.exp(-r), Y: () => 1, maks: 12 }, "2s": { n: 2, R: (r) => (2 - r) * Math.exp(-r / 2), Y: () => 1, maks: 22 },
  "2p": { n: 2, R: (r) => r * Math.exp(-r / 2), Y: (x, y, z) => z * z, maks: 22 }, "3s": { n: 3, R: (r) => (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3), Y: () => 1, maks: 36 },
  "3p": { n: 3, R: (r) => r * (6 - r) * Math.exp(-r / 3), Y: (x, y, z) => z * z, maks: 36 }, "3d": { n: 3, R: (r) => r * r * Math.exp(-r / 3), Y: (x, y, z) => ((3 * z * z - 1) / 2) ** 2, maks: 36 }, "3dxy": { n: 3, R: (r) => r * r * Math.exp(-r / 3), Y: (x, y) => 4 * x * x * y * y, maks: 36 },
};
// Flatene der sannsynligheten er null: kuleskall (radius i bohrradier), kjegler rundt aksen (vinkel fra aksen) og plan (normalvektor)
export const NULL = { "1s": {}, "2s": { skall: [2] }, "2p": { plan: [[0, 0, 1]] }, "3s": { skall: [(9 - 3 * Math.sqrt(3)) / 2, (9 + 3 * Math.sqrt(3)) / 2] }, "3p": { skall: [6], plan: [[0, 0, 1]] }, "3d": { kjegle: [Math.acos(1 / Math.sqrt(3))] }, "3dxy": { plan: [[1, 0, 0], [0, 1, 0]] } };
export const radial = (o, r) => (r * o.R(r)) ** 2;
// Fordelingen av avstanden til kjernen: kumulativ tabell. Gir sannsynlighet innenfor r, og den mest sannsynlige avstanden.
export function tabell(o, n = 4000) { const h = o.maks / n, F = [0]; let s = 0, topp = 0, rt = 0; for (let i = 1; i <= n; i++) { const p = radial(o, (i - .5) * h); s += p; F.push(s); if (p > topp) { topp = p; rt = (i - .5) * h; } } return { F: F.map((x) => x / s), h, rt }; }

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [1.3, -2.7, 1.1], avstand: 13 }), MAKS = 40000, pos = new Float32Array(3 * MAKS), styrke = new Float32Array(4 * MAKS).fill(1), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(styrke, 4));
  const lager = document.createElement("canvas"); lager.width = lager.height = 64; const x = lager.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "#fff"); gr.addColorStop(.55, "#fff"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const m = new THREE.PointsMaterial({ color: 0x1f66c9, size: .05, map: new THREE.CanvasTexture(lager), transparent: true, opacity: .9, depthWrite: false, vertexColors: true }), sky = new THREE.Points(geo, m); sky.frustumCulled = false;
  // Prikker tett ved kameraet skal ikke fylle skjermen
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <logdepthbuf_vertex>", `gl_PointSize = min(gl_PointSize, ${(7 * Math.min(2, devicePixelRatio || 1)).toFixed(1)});\n#include <logdepthbuf_vertex>`); };
  const kj = kule(.055, stoff(FARGE.pluss, { emissive: FARGE.pluss, emissiveIntensity: .5 })), bohr = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 8, 160), new THREE.MeshBasicMaterial({ color: FARGE.kraft })); bohr.rotation.x = Math.PI / 2; const mb = new THREE.Object3D(); const tomt = new THREE.Group(), ts = new THREE.MeshBasicMaterial({ color: FARGE.kraft, transparent: true, opacity: .2, side: THREE.DoubleSide, depthWrite: false }); S.scene.add(sky, kj, bohr, mb, tomt); S.etikett("Bohrs bane", mb, "kraft smaa");
  S.foerBilde.push(() => m.color.set(S.mork() ? 0x7db4ff : 0x1f66c9));
  let form = "", T; const r = { S };
  const trekk = (navn, n, visning) => {
    const o = ORB[navn]; T = tabell(o); let s = 1234567; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, mal = 2.7 / skala(navn);
    for (let i = 0; i < n;) {
      const u = rnd(); let a = 0, b = T.F.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (T.F[c] < u) a = c; else b = c; } const R = (a + rnd()) * T.h;
      let X, Y, Z; do { Z = 2 * rnd() - 1; const f = 2 * Math.PI * rnd(), q = Math.sqrt(1 - Z * Z); X = q * Math.cos(f); Y = q * Math.sin(f); } while (rnd() > o.Y(X, Y, Z));
      if (visning === "snitt" && Math.abs(Y * R * mal) > .16) continue;      // bare en tynn skive gjennom kjernen
      let st = 1; if (visning === "bit") { if (X > 0 && Y < 0) continue; const flate = Math.min(X > 0 ? Math.abs(Y) : 9, Y < 0 ? Math.abs(X) : 9) * R * mal; st = flate < .2 ? 1 : .3; }      // en firedel er skåret bort, og prikkene i snittflatene er tydeligst
      styrke[4 * i + 3] = st;
      pos[3 * i] = X * R * mal; pos[3 * i + 1] = Z * R * mal; pos[3 * i + 2] = -Y * R * mal; i++;
    }
    geo.setDrawRange(0, n); geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  };
  const skala = (navn) => ($("ho-skala").value === "lik" ? 24 : { 1: 4.2, 2: 12, 3: 23 }[ORB[navn].n]);      // antall bohrradier fra kjernen til kanten av figuren
  // Tegner flatene der elektronet aldri blir funnet
  const byggTomt = (navn, mal, kant) => {
    toem(tomt); const o = NULL[navn], legg = (g) => { const q = new THREE.Mesh(g, ts); tomt.add(q); return q; };
    for (const a of o.skall || []) legg(new THREE.SphereGeometry(a * mal, 64, 40));
    for (const n of o.plan || []) legg(new THREE.CircleGeometry(kant, 72)).quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), v(...n));
    for (const a of o.kjegle || []) for (const s of [1, -1]) { const h = kant * Math.cos(a), q = legg(new THREE.ConeGeometry(kant * Math.sin(a), h, 72, 1, true)); q.position.copy(v(0, 0, s * h / 2)); if (s > 0) q.rotation.x = Math.PI; }
  };
  const LANGT = 30, NAER = .5, avst = (x) => NAER * (LANGT / NAER) ** (x / 100);      // glideren går i like store forhold
  const oppdater = kontroller(lerret, () => {
    const navn = $("ho-type").value, n = Math.round(+$("ho-n").value), visning = $("ho-visning").value, o = ORB[navn], f = [navn, n, visning, $("ho-skala").value].join(), mal = 2.7 / skala(navn); if (f !== form) { form = f; trekk(navn, n, visning); byggTomt(navn, mal, 2.7); }
    tomt.visible = $("ho-tomt").checked; visKontroll(navn !== "1s", "ho-tomt");
    const D = avst(+$("ho-zoom").value); S.avstand(D); kj.scale.setScalar(Math.min(1, D / 13)); m.size = (visning === "bit" ? .075 : .05) * Math.min(1, D / 13) ** .5; $("ho-zoom-ut").textContent = `${tall(D / mal * A0, 0).replace(/\B(?=(\d{3})+$)/, " ")} pm`;      // kjernen er like liten på skjermen uansett hvor nær vi er
    bohr.visible = $("ho-bohr").checked; bohr.scale.setScalar(o.n * o.n * mal); bohr.scale.z = 1; mb.position.copy(v(o.n * o.n * mal * .72, -o.n * o.n * mal * .72, 0)); mb.visible = bohr.visible;
    const R = +$("ho-r").value / A0, i = R / T.h, F = i >= T.F.length - 1 ? 1 : T.F[Math.floor(i)] + (i % 1) * (T.F[Math.floor(i) + 1] - T.F[Math.floor(i)]);
    skriv("ho-en", `${tall(-13.6 / o.n ** 2, 2)} eV`); skriv("ho-rt", `${tall(T.rt * A0, 0)} pm`); skriv("ho-rb", `${tall(o.n ** 2 * A0, 0)} pm`); skriv("ho-inni", `${tall(F * 100, 0)} %`); r.T = T; r.pos = pos; r.inni = F; r.mal = mal; r.D = D; r.tomt = tomt; S.tegn();
  }, { "ho-n": (x) => String(x).replace(/\B(?=(\d{3})+$)/, " "), "ho-r": (x) => `${x} pm` });
  oppdater();
  return r;
}
