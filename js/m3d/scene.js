// Felles for 3D-modellene: scene med lys og kamera, dreiing med mus og piltaster, etiketter, piler og hjelpefunksjoner.
// Modellene bruker z opp (som i Blender og i formlene). v(x, y, z) gjør om til three.js, som har y opp.
import * as THREE from "./three/three.module.min.js";
import { OrbitControls } from "./three/OrbitControls.js";
import { GLTFLoader } from "./three/GLTFLoader.js";
import { RoomEnvironment } from "./three/RoomEnvironment.js";
export { THREE };

export const FARGE = { fart: 0x2f7fe6, felt: 0x12a08f, kraft: 0xf08020, normal: 0x8a4fd0, leder: 0xc9743a, pluss: 0xc8352c, minus: 0x2a63c4, graa: 0x8b93a1, efelt: 0xd23f6b };
export const v = (x, y, z) => new THREE.Vector3(x, z, -y);
export const $ = (id) => document.getElementById(id);
export const tall = (x, d) => (Number.isFinite(x) ? x.toFixed(d).replace(/^-(?=0(\.0*)?$)/, "").replace(".", ",").replace("-", "−") : "–");
export const rolig = matchMedia("(prefers-reduced-motion: reduce)");
export const RAD = Math.PI / 180;
export const klem = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u));
const OPP = new THREE.Vector3(0, 1, 0), HER = new URL(".", import.meta.url).href;

const laster = new GLTFLoader(), lagret = {};
export const hentModell = (navn) => (lagret[navn] ??= laster.loadAsync(`${HER}modeller/${navn}.glb`).then((g) => g.scene));
export const hentBilde = async (navn) => { const t = await new THREE.TextureLoader().loadAsync(`${HER}modeller/${navn}`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export const stoff = (farge, mer = {}) => new THREE.MeshStandardMaterial({ color: farge, roughness: .45, metalness: .05, ...mer });
export const lysstoff = (farge, mer = {}) => stoff(farge, { emissive: farge, emissiveIntensity: .25, ...mer });

// Pil fra et punkt i en retning. sett(fra, retning, lengde) flytter den. Er lengden nesten null, skjules den.
export function pil(farge, tykk = .045) {
  const g = new THREE.Group(), m = lysstoff(farge);
  const skaft = new THREE.Mesh(new THREE.CylinderGeometry(tykk, tykk, 1, 20), m), hode = new THREE.Mesh(new THREE.ConeGeometry(tykk * 2.6, tykk * 6, 28), m);
  g.spiss = new THREE.Object3D(); g.add(skaft, hode, g.spiss); g.stoff = m;
  g.sett = (fra, retning, lengde = retning.length()) => {
    g.visible = lengde > .02;
    if (!g.visible) return g;
    const h = Math.min(tykk * 6, lengde * .6), s = lengde - h;
    skaft.scale.y = s; skaft.position.y = s / 2;
    hode.scale.setScalar(h / (tykk * 6)); hode.position.y = s + h / 2;
    g.spiss.position.y = lengde + tykk * 4.5;
    g.position.copy(fra); g.quaternion.setFromUnitVectors(OPP, retning.clone().normalize());
    return g;
  };
  return g;
}
export function stav(fra, til, r, m, r2 = r) {
  const d = til.clone().sub(fra), o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, d.length(), 28), m);
  o.position.copy(fra).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(OPP, d.normalize());
  return o;
}
export const kule = (r, m, sted) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 28), m); if (sted) o.position.copy(sted); return o; };
export const punkt = (p) => { const o = new THREE.Object3D(); o.position.copy(p); return o; };
// Rør gjennom punktene. lukket: ring
export function ror(punkter, r, m, lukket = false, biter = 0) {
  return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(punkter, lukket), biter || Math.max(8, punkter.length), r, 10, lukket), m);
}
// Ring rundt aksen a, med pilspisser som viser retningen (mot klokka sett fra spissen av a)
export function ring(r, tykk, m, spisser = 3, forskyv = .6) {
  const g = new THREE.Group(), t = new THREE.Mesh(new THREE.TorusGeometry(r, tykk, 10, 128), m);
  t.rotation.x = Math.PI / 2; g.add(t); g.spisser = new THREE.Group(); g.add(g.spisser);
  for (let k = 0; k < spisser; k++) { const a = forskyv + 2 * Math.PI * k / spisser, o = new THREE.Mesh(new THREE.ConeGeometry(tykk * 3.6, tykk * 12, 18), m); o.position.copy(v(r * Math.cos(a), r * Math.sin(a), 0)); o.quaternion.setFromUnitVectors(OPP, v(-Math.sin(a), Math.cos(a), 0)); g.spisser.add(o); }
  return g;
}
export const retning = (o) => { o.updateWorldMatrix(true, false); return new THREE.Vector3(0, 1, 0).transformDirection(o.matrixWorld); };
// Fjerner alt i en gruppe og frigjør minnet på skjermkortet
export function toem(g) { for (const o of [...g.children]) { o.traverse((q) => { q.geometry?.dispose(); }); g.remove(o); } }

// Scenen. blikk: retningen kameraet står i. avstand: hvor langt unna. midt: punktet vi ser på.
export function lagScene(lerret, { blikk, avstand, midt = v(0, 0, 0), fov = 28, lys = 1 }) {
  const ramme = lerret.parentElement, tegner = new THREE.WebGLRenderer({ canvas: lerret, antialias: true, alpha: true });
  tegner.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(fov, 2, .1, 200), pm = new THREE.PMREMGenerator(tegner);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42 * lys;
  const sol = new THREE.DirectionalLight(0xffffff, 1.7 * lys); scene.add(sol);

  const styring = new OrbitControls(kamera, lerret);
  styring.enableZoom = styring.enablePan = false; styring.enableDamping = !rolig.matches; styring.dampingFactor = .12; styring.target.copy(midt);
  lerret.style.touchAction = "pan-y";      // loddrett draing ruller fortsatt siden på berøringsskjerm
  lerret.tabIndex = 0;

  const S = { scene, kamera, styring, tegner, sol, foerBilde: [], animert: () => false }, etiketter = [], p = new THREE.Vector3();
  S.etikett = (tekst, objekt, klasse = "") => { const e = document.createElement("span"); e.className = `m3-etikett ${klasse}`; e.innerHTML = tekst; ramme.append(e); etiketter.push({ e, objekt }); S.tegn(); return e; };
  let trengs = true, synlig = false, sist = 0, flytt = null, gaar = false;
  S.tegn = () => { trengs = true; };
  // Sant når siden er mørk (lys tekst). Tegner på nytt når temaet skifter.
  S.mork = () => +getComputedStyle(ramme).color.match(/\d+/)[0] > 128;
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", S.tegn); new MutationObserver(S.tegn).observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  const smal = () => Math.max(1, 1.7 / kamera.aspect);      // smal skjerm: lenger unna
  S.avstand = (a) => { if (Math.abs(a - avstand) < 1e-3) return; avstand = a; const r = kamera.position.clone().sub(midt).normalize(); plasser(r); trengs = true; };
  const plasser = (r) => { kamera.position.copy(midt).addScaledVector(r, avstand * smal()); kamera.lookAt(midt); };
  S.synsvinkel = (b, straks) => {
    const til = v(...b).normalize(), fra = kamera.position.clone().sub(midt).normalize();
    if (straks || rolig.matches) { flytt = null; plasser(til); styring.update(); trengs = true; return; }
    // Kulekoordinater, så himmelretningen alltid er opp
    const a = new THREE.Spherical().setFromVector3(fra), c = new THREE.Spherical().setFromVector3(til); let d = c.theta - a.theta; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
    flytt = { a, d, phi: c.phi - a.phi, t: 0 }; trengs = true;
  };
  styring.addEventListener("change", S.tegn); styring.addEventListener("start", () => { flytt = null; });
  lerret.addEventListener("keydown", (h) => {
    const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[h.key];
    if (!s) return;
    h.preventDefault(); flytt = null;
    const k = new THREE.Spherical().setFromVector3(kamera.position.clone().sub(midt));
    k.theta += s[0] * .12; k.phi = klem(k.phi + s[1] * .12, .02, Math.PI - .02);
    kamera.position.setFromSpherical(k).add(midt); kamera.lookAt(midt); trengs = true;
  });
  const knapper = ramme.querySelectorAll("[data-vinkel]");
  knapper.forEach((k) => k.addEventListener("click", () => S.synsvinkel(k.dataset.vinkel.split(",").map(Number))));

  plasser(v(...blikk).normalize());
  const maal = () => {
    const b = lerret.clientWidth, h = lerret.clientHeight;
    if (!b || !h) return;
    const r = kamera.position.clone().sub(midt).normalize();
    tegner.setPixelRatio(Math.min(2, devicePixelRatio || 1)); tegner.setSize(b, h, false);
    kamera.aspect = b / h; kamera.updateProjectionMatrix(); plasser(r); trengs = true;
  };
  new ResizeObserver(maal).observe(lerret); maal();

  function bilde(naa) {
    if (!synlig) { gaar = false; return; }
    requestAnimationFrame(bilde);
    const dt = sist ? Math.min(.05, (naa - sist) / 1000) : 0; sist = naa;
    if (flytt) {
      flytt.t = Math.min(1, flytt.t + dt / .8);
      const u = flytt.t * flytt.t * (3 - 2 * flytt.t); plasser(new THREE.Vector3().setFromSphericalCoords(1, klem(flytt.a.phi + flytt.phi * u, .001, Math.PI - .001), flytt.a.theta + flytt.d * u));
      if (flytt.t >= 1) flytt = null;
      trengs = true;
    }
    styring.update();
    if (S.animert(dt)) trengs = true;
    if (!trengs) return;
    trengs = false; S.foerBilde.forEach((f) => f());
    sol.position.copy(S.solFast || kamera.position); if (!S.solFast) sol.position.add(v(-3, 0, 5));
    scene.updateMatrixWorld(); tegner.render(scene, kamera);
    for (const { e, objekt } of etiketter) {
      let vis = true;
      for (let o = objekt; o; o = o.parent) vis &&= o.visible;
      if (vis) { objekt.getWorldPosition(p).project(kamera); vis = p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05; }
      e.hidden = !vis;
      if (vis) { e.style.left = `${(p.x + 1) * 50}%`; e.style.top = `${(1 - p.y) * 50}%`; }
    }
  }
  new IntersectionObserver((l) => { synlig = l[l.length - 1].isIntersecting; if (synlig && !gaar) { gaar = true; sist = 0; requestAnimationFrame(bilde); } }).observe(lerret);
  return S;
}

// Kobler alle kontrollene i figuren til én funksjon, og viser verdien i <output>
export function kontroller(lerret, endret, vis = {}) {
  const fig = lerret.closest("figure"), alle = [...fig.querySelectorAll(".sim-styring input, .sim-styring select")];
  const oppdater = (h) => { for (const [id, f] of Object.entries(vis)) { const u = $(id + "-ut"); if (u) u.textContent = f(+$(id).value); } endret(h?.target?.id); };
  alle.forEach((k) => k.addEventListener(k.matches("[type=range]") ? "input" : "change", oppdater));
  return oppdater;
}
// Start/stopp-knapp. Gir et objekt der .paa er sant mens animasjonen går.
export function startknapp(id, S, start = !rolig.matches, tekst = ["Start", "Stopp"]) {
  const k = $(id), o = { paa: start, sett(p) { o.paa = p; k.textContent = tekst[p ? 1 : 0]; S.tegn(); } };
  k.addEventListener("click", () => o.sett(!o.paa)); o.sett(start); return o;
}
// Skjuler kontroller som ikke gjelder akkurat nå. Tar id til kontrollen og skjuler ledeteksten med den. Panelet ordnes på nytt (js/felles.js) når noe endres, så alt får plass.
export const visKontroll = (paa, ...ider) => { let ny = false; for (const id of ider) { const e = $(id), l = e.closest("label") || e; ny ||= l.hidden === paa; l.hidden = !paa; } if (ny) requestAnimationFrame(() => window.dispatchEvent(new Event("tekstendring"))); };
export const skriv = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
