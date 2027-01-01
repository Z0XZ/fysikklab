// Rommene i «Det låste laboratoriet» i 3D. Flatene og lyset er bakt i Blender (bygg/blender/laas3d.py, laas_tavle3d.py, laas_moerke3d.py, laas_bly3d.py og laas_maskin3d.py), så her tegnes bare ferdige bilder på flatene. Lastes av laas.js.
// Mål er i meter med z opp, som i Blender: x mot høyre, y inn i rommet, fra døra og bort. Retningen 0 ser mot skrivebordet, og øker mot høyre.
import * as THREE from "../m3d/three/three.module.min.js";
const V = (x, y, z) => new THREE.Vector3(x, z, -y), klem = (x, a, b) => Math.max(a, Math.min(b, x)), myk = (u) => u * u * (3 - 2 * u), OYE = 1.62, FOV = 56, RUTE = .1, KROPP = .2, SNU = Math.PI * 2;
const vinkel = (a) => a - SNU * Math.round(a / SNU);

// Rommet (LAAS.rom → tre) kan i tillegg til det Kontoret bruker, ha:
//   filer      bildene til hvert lag: "navn", eller ["med strøm", "uten strøm"]. Med to bilder kan lyset slås av, og da følger ei lommelykt musa.
//              Med tre bilder, ["hvitt", "rødt", "uv"], er vis(st).lys "hvitt", "roedt" eller "uv", og vis(st).lykt er null, "roed", "groenn" eller "blaa"
//   lysnavn    { navn: 0 | 1 }: to bilder per lag som er to slags lys, og ikke av og på. vis(st).lys er ett av navnene, og resten virker som med tre bilder
//   flater     { navn: node }: blanke ark (D.flater i rom3d.json) der vis(st).flater[navn] legger tegninger. lyser: de som bare synes i UV-lyset. Tegningen ganges med arket, så den får lyset i rommet
//   glans      [{ p, str }]: lysflekker rundt lamper. vis(st).glans gir [styrke, farge] for hver. vis(st).farger { node: farge } gir noder en egen farge
//   hoyde      hvor høyt det er under taket
//   plansjer   { p, b, h, vri }: flater der vis(st).plansjer legger tegninger ([nøkkel, tegn(g, b, h)])
//   skyv       { node: [x, y, z] }: hvor langt noden flyttes når vis(st).skyv[node] er sann
//   snurrer    { node: runder per sekund } rundt x-aksen når strømmen er på, og vis(st).visere { node: grader } for viserne på veggen foran
//   lystid     sekundene det tar å gå fra det ene lyset til det andre (0,5 hvis den ikke står)
//   rom        [x0, y0, x1, y1] for veggene, og mur: hvor høyt murstein eller fliser går, og om de er på alle veggene
// o: { mappe, rolig, rom (se LAAS.rom), alt, pek(id, punkt), velg(id), brukt(), tomt("tak" | "vegg" | "mur"), matte(id) }
export async function start(boks, o) {
  const R = o.rom, lett = innerWidth < 900 || (navigator.deviceMemory || 8) < 4;   // små skjermer og svake maskiner får bilder i halv størrelse
  const c = document.createElement("canvas"); c.tabIndex = 0; c.setAttribute("role", "application"); c.setAttribute("aria-label", o.alt); const tegner = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: "high-performance" });
  const FILER = (R.filer || ["3d-skall", "3d-ting", "3d-aapent"]).map((q) => [q].flat()), VEGG = R.rom || [-4.05, -5.55, 4.05, 1.62], MUR = R.mur || [1.05, false];
  const bilde = async (n, str) => { const b = await (await fetch(`${o.mappe}${n}.webp`)).blob(), t = new THREE.Texture(await createImageBitmap(b, { imageOrientation: "flipY", ...(lett ? { resizeWidth: str, resizeHeight: str } : {}) })); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, tegner.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
  const D = await (await fetch(o.mappe + "rom3d.json")).json(), [bin, ...lagene] = await Promise.all([fetch(o.mappe + "rom3d.bin").then((r) => r.arrayBuffer()), ...FILER.map((q, i) => Promise.all(q.map((n, k) => bilde(n, i === 2 || k ? 1024 : 2048))))]), bilder = lagene.map((q) => q[0]);
  tegner.setPixelRatio(Math.min(devicePixelRatio || 1, lett ? 1.25 : 1.75)); tegner.setClearColor(0x07080a); const S = new THREE.Scene(), kam = new THREE.PerspectiveCamera(FOV, 16 / 9, .05, 30); boks.append(c);

  // ---------- Flatene ----------
  // Med to bilder per lag: Lommelykta viser det lyse bildet der den peker, så skyggene er ekte uten at nettleseren regner lys
  const lys = { paa: { value: 1 }, sikte: { value: new THREE.Vector3(0, 0, -1) }, hode: { value: new THREE.Vector3() } };
  // Med tre bilder per lag: Fargelykta viser bare den ene fargen i det hvite bildet, slik et filter gjør
  const LYSNR = R.lysnavn || { roedt: 0, hvitt: 1, uv: 2 }, FILTER = { roed: [[1, 0, 0], [1, .05, .03]], groenn: [[0, 1, 0], [.05, 1, .12]], blaa: [[0, 0, 1], [.14, .30, 1]] }, tre = FILER[0].length === 3 || !!R.lysnavn, KJEGLE = "float a = length(d), k = dot(d / a, sikte), m = (smoothstep(.935, .985, k) + smoothstep(.80, .96, k) * .12) / (1. + .02 * a * a) * step(.5, dot(filt, vec3(1.)));", farget = { vekt: { value: new THREE.Vector3(1, 0, 0) }, filt: { value: new THREE.Vector3() }, vist: { value: new THREE.Vector3() }, sikte: lys.sikte, hode: lys.hode }, STED = "varying vec2 u; varying vec3 p; void main() { u = uv; vec4 q = modelMatrix * vec4(position, 1.); p = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }";
  const trelag = (q, f) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...farget, h: { value: q[0] }, r: { value: q[1] }, uf: { value: q[2] || q[1] }, farge: { value: new THREE.Vector3(...f) } }, vertexShader: STED, fragmentShader: `uniform sampler2D h, r, uf; uniform vec3 vekt, filt, vist, sikte, hode, farge; varying vec2 u; varying vec3 p;
      void main() { vec3 H = texture2D(h, u).rgb, d = p - hode, B = texture2D(r, u).rgb * vekt.x + H * vekt.y + texture2D(uf, u).rgb * vekt.z; ${KJEGLE} gl_FragColor = vec4((B * (1. - .97 * min(m, 1.)) + dot(H, filt) * m * 1.25 * vist) * farge, 1.);
#include <colorspace_fragment>
 }` });
  // Et ark ganges med det som ligger under. En tegning som lyser, legges til i stedet, men bare i UV-lyset
  const arkstoff = (t, lyser) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: lyser ? THREE.AdditiveBlending : THREE.MultiplyBlending, premultipliedAlpha: !lyser, uniforms: { ...farget, t: { value: t } }, vertexShader: STED, fragmentShader: `uniform sampler2D t; uniform vec3 vekt, filt, sikte, hode; varying vec2 u; varying vec3 p;
      void main() { vec3 T = texture2D(t, u).rgb, d = p - hode; ${KJEGLE} gl_FragColor = vec4(${lyser ? "T * vekt.z" : "mix(T, vec3(dot(T, filt)), .97 * min(m * 3., 1.))"}, 1.);
#include <colorspace_fragment>
 }` });
  const lag = (q, f) => { if (tre) return trelag(q, f); if (q.length < 2) { const m = new THREE.MeshBasicMaterial({ map: q[0], side: THREE.DoubleSide }); m.color.setRGB(...f); return m; }
    return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...lys, a: { value: q[0] }, b: { value: q[1] }, farge: { value: new THREE.Vector3(...f) } }, vertexShader: "varying vec2 u; varying vec3 p; void main() { u = uv; vec4 q = modelMatrix * vec4(position, 1.); p = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }", fragmentShader: `uniform sampler2D a, b; uniform float paa; uniform vec3 sikte, hode, farge; varying vec2 u; varying vec3 p;
      void main() { vec3 A = texture2D(a, u).rgb, B = texture2D(b, u).rgb, d = p - hode; float r = length(d), k = dot(d / r, sikte), m = (smoothstep(.945, .992, k) * .85 + smoothstep(.80, .97, k) * .13) / (1. + .035 * r * r); gl_FragColor = vec4(mix(B + A * m * vec3(1., .95, .84), A, paa) * farge, 1.);
#include <colorspace_fragment>
 }` }); };
  const kanSlaas = FILER.some((q) => q.length > 1), stoff = lagene.map((q) => lag(q, [1, 1, 1])), lyst = lagene.map((q) => lag(q, [1.75, 1.6, 1.3])), N = {}, hengsel = {}, eier = {};
  for (const [id, q] of Object.entries(R.steder)) for (const n of q.noder) eier[n] = id;
  for (const q of D.noder) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Uint16Array(bin, q.p, q.antall * 4), 4), 3, 0, true)); g.setAttribute("uv", new THREE.BufferAttribute(new Uint16Array(bin, q.t, q.antall * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, q.i, q.flater), 1));
    const m = new THREE.Mesh(g, stoff[q.lag]), f = D.fra, t = D.til, h = D.hengsler[q.n] || [0, 0, 0], G = new THREE.Group(); m.position.copy(V(f[0] - h[0], t[1] - h[1], f[2] - h[2])); m.scale.set(t[0] - f[0], t[2] - f[2], t[1] - f[1]); m.userData = q; G.position.copy(V(...h)); G.add(m); S.add(G); N[q.n] = G; G.nett = m; if (D.hengsler[q.n]) hengsel[q.n] = G;
  }
  // Arkene som tegnes i nettleseren, i samme rekkefølge som i Blender: nede til venstre, nede til høyre, oppe til høyre, oppe til venstre
  const flater = Object.fromEntries(Object.entries(R.flater || {}).map(([n, eier]) => { const h = D.flater[n].map((q) => V(...q)), g = new THREE.BufferGeometry(), b = h[0].distanceTo(h[1]), H = h[0].distanceTo(h[3]), ut_ = new THREE.Vector3().crossVectors(h[1].clone().sub(h[0]), h[3].clone().sub(h[0])).normalize().multiplyScalar(.002); g.setAttribute("position", new THREE.Float32BufferAttribute(h.flatMap((q) => q.clone().add(ut_).toArray()), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const m = new THREE.Mesh(g, arkstoff(null, (R.lyser || []).includes(n))); m.visible = false; m.renderOrder = 1; S.add(m); return [n, { m, b, H, eier }]; }));
  // Bildene i rammene. Det fjerde henger på rammen som svinger ut
  const laster = new THREE.TextureLoader(), motiv = {}, ark = (D.ark || []).map((p, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.37, .47), new THREE.MeshBasicMaterial()); if (i === 3) { const h = D.hengsler.bilde4, G = new THREE.Group(); G.position.copy(V(...h)); m.position.copy(V(p[0] - h[0], p[1] - h[1], p[2])); G.add(m); S.add(G); m.hengsel = G; } else { m.position.copy(V(...p)); S.add(m); } return m; });
  const hent = (id) => (motiv[id] ||= (() => { const t = laster.load(`${o.mappe}motiv-${id}.webp`, () => { nytt = true; }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })());
  // Lyset rundt pærene, og fra gangen bak døra
  const skinn = (trinn) => { const k = document.createElement("canvas"); k.width = k.height = 128; const g = k.getContext("2d"), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [u, a] of trinn) r.addColorStop(u, `rgba(255,200,125,${a})`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; }, glans = skinn([[0, 1], [.25, .35], [1, 0]]), gangskinn = skinn([[0, .75], [.35, .55], [.7, .22], [1, .04]]);
  const lyspunkt = (p, str, farge = 0xffffff) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glans, color: farge, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .55 })); s.scale.setScalar(str); s.position.copy(V(...p)); S.add(s); return s; }, taklys = D.lamper.map((p, i) => lyspunkt(p, i < 2 || kanSlaas ? .75 : .42)), lyktlys = D.lykt && lyspunkt(D.lykt, .5), skaplys = D.skaplampe && lyspunkt(D.skaplampe, .3, 0x33ff66);
  const glanser = (R.glans || []).map((q) => lyspunkt(q.p, q.str)), egne = {};
  const gang = !D.hengsler.dor ? { visible: false } : new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ map: gangskinn, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .8 })); if (D.hengsler.dor) { gang.position.copy(V(D.hengsler.dor[0] - .47, D.hengsler.dor[1] - .02, 1.0)); gang.scale.set(.63, .8, 1); S.add(gang); }
  // Tegninger som legges på flater i rommet, og ting som glir eller snurrer
  const plansjer = (R.plansjer || []).map((q) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(q.b, q.h), new THREE.MeshBasicMaterial({ transparent: true })); m.position.copy(V(...q.p)); m.rotation.y = (q.vri || 0) * Math.PI / 180; m.visible = false; m.q = q; S.add(m); return m; }), ferdige = {}, skyver = Object.fromEntries(Object.entries(R.skyv || {}).map(([n, v]) => [n, { v, na: 0, til: 0, fra: N[n].position.clone() }]));
  const arket = ([id, tegn], q) => (ferdige[id] ||= (() => { const k = document.createElement("canvas"), b = klem(q.b * 1500, 256, lett ? 900 : 1500); k.width = Math.round(b); k.height = Math.round(b * q.H / q.b); const g = k.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, k.width, k.height); tegn(g, k.width, k.height); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })());
  const plansje = ([id, tegn], q) => (ferdige[id] ||= (() => { const k = document.createElement("canvas"); k.width = Math.round(q.b * 1000); k.height = Math.round(q.h * 1000); tegn(k.getContext("2d"), k.width, k.height); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })());

  // ---------- Hvor man kan gå ----------
  const [gx0, gy0, gx1, gy1] = R.gulv, nx = Math.round((gx1 - gx0) / RUTE) + 1, ny = Math.round((gy1 - gy0) / RUTE) + 1, fri = new Uint8Array(nx * ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = gx0 + i * RUTE, y = gy0 + j * RUTE; fri[j * nx + i] = R.hinder.every((h) => (h.length === 3 ? Math.hypot(x - h[0], y - h[1]) > h[2] + KROPP : x < h[0] - KROPP || x > h[2] + KROPP || y < h[1] - KROPP || y > h[3] + KROPP)) ? 1 : 0; }
  const kan = (x, y) => { const i = Math.round((x - gx0) / RUTE), j = Math.round((y - gy0) / RUTE); return i >= 0 && j >= 0 && i < nx && j < ny && !!fri[j * nx + i]; }, rett = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .01); for (let k = 0; k <= n; k++) if (!kan(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)) return false; return true; };
  const naermest = (x, y) => { let b = null, d = 1e9; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (fri[j * nx + i]) { const q = Math.hypot(gx0 + i * RUTE - x, gy0 + j * RUTE - y); if (q < d) { d = q; b = [gx0 + i * RUTE, gy0 + j * RUTE]; } } return b; };
  // Korteste vei rundt tingene (bredde først med åtte retninger), rettet ut til slutt
  function vei(a, b) {
    if (!kan(...a)) a = naermest(...a); if (!kan(...b)) b = naermest(...b); if (rett(a, b)) return [a, b]; const ix = (p) => Math.round((p[1] - gy0) / RUTE) * nx + Math.round((p[0] - gx0) / RUTE), s = ix(a), m = ix(b); if (s === m) return [a, b]; const L = new Float32Array(nx * ny).fill(1e9), fra = new Int32Array(nx * ny).fill(-1), ko = [[], []]; L[s] = 0; let aapne = [s];
    while (aapne.length) { aapne.sort((p, q) => L[p] - L[q]); const neste = []; for (const k of aapne) for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) { const i = k % nx + di, j = Math.floor(k / nx) + dj, n = j * nx + i; if (i < 0 || j < 0 || i >= nx || j >= ny || !fri[n] || (di && dj && (!fri[k + di] || !fri[k + dj * nx]))) continue; const l = L[k] + Math.hypot(di, dj); if (l < L[n] - 1e-4) { L[n] = l; fra[n] = k; neste.push(n); } } aapne = [...new Set(neste)]; }
    if (L[m] > 1e8) return [a, b]; const p = [b]; for (let k = m; k !== s; k = fra[k]) p.unshift([gx0 + k % nx * RUTE, gy0 + Math.floor(k / nx) * RUTE]); p[0] = a; const ut = [p[0]]; let i = 0; while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !rett(p[i], p[j])) j--; ut.push(p[j]); i = j; } return ut;
  }

  // ---------- Kameraet ----------
  const P = { x: R.start[0], y: R.start[1], r: R.start[2], h: -.08 }, taster = {}; let nytt = true, gang_ = null, dykk = null, dybde = 0, paa = null, fokus = null, aktiv = true, svinger = [], roerer = [], forste = true, slutt = false, fart = 0;
  const mot = (x, y, z, fx = P.x, fy = P.y) => ({ r: Math.atan2(x - fx, y - fy), h: Math.atan2(z - OYE, Math.hypot(x - fx, y - fy)) }), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), pA = new THREE.Vector3(), M = new THREE.Matrix4(), OPP = new THREE.Vector3(0, 1, 0);
  function stillKamera() {
    pA.copy(V(P.x, P.y, OYE)); qA.setFromEuler(new THREE.Euler(P.h, -P.r, 0, "YXZ")); let fov = FOV;
    if (dybde > 0 && dykk) { const k = D.kamera[dykk], u = myk(dybde), til = V(...k.slice(0, 3)); M.lookAt(til, V(...k.slice(3, 6)), OPP); qB.setFromRotationMatrix(M); pA.lerp(til, u); qA.slerp(qB, u); fov += (2 * Math.atan(18 / k[6] / (16 / 9)) * 180 / Math.PI - FOV) * u; }
    kam.position.copy(pA); kam.quaternion.copy(qA); if (Math.abs(kam.fov - fov) > .01) { kam.fov = fov; kam.updateProjectionMatrix(); }
  }
  // Går til (x, y) og ender med å se mot et punkt. Gir et løfte som er ferdig når man er framme
  function gaaTil(x, y, se, maksTid = 1.25) {
    if (gang_) gang_.ferdig(false); const p = vei([P.x, P.y], [x, y]), l = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), L = l.reduce((a, b) => a + b, 0), e = p[p.length - 1], ende = se ? mot(...se, ...e) : { r: L > .3 ? Math.atan2(e[0] - p[p.length - 2][0], e[1] - p[p.length - 2][1]) : P.r, h: P.h * .5 }; if (!se && Math.abs(vinkel(ende.r - P.r)) > .9) ende.r = P.r;
    return new Promise((ok) => { const f = (naadd) => { if (gang_ && gang_.ferdig === f) gang_ = null; ok(naadd); }; if (o.rolig || (L < .02 && Math.abs(vinkel(ende.r - P.r)) < .02 && Math.abs(ende.h - P.h) < .02)) { P.x = e[0]; P.y = e[1]; P.r = ende.r; P.h = ende.h; nytt = true; f(true); return; } gang_ = { p, l, L, t: 0, T: klem(Math.max(L / 3.4, Math.abs(vinkel(ende.r - P.r)) / 3.2), .22, maksTid), r0: P.r, h0: P.h, dr: vinkel(ende.r - P.r), dh: ende.h - P.h, ferdig: f }; });
  }
  function flytt(dx, dy) { const x = P.x + dx, y = P.y + dy; if (kan(x, y)) { P.x = x; P.y = y; } else if (kan(x, P.y)) P.x = x; else if (kan(P.x, y)) P.y = y; else if (!kan(P.x, P.y)) [P.x, P.y] = naermest(P.x, P.y); }

  // ---------- Peke, dra og klikke ----------
  const straale = new THREE.Raycaster(), W = new THREE.Vector2(), bokser = [], hjemme = {}; for (const [id, q] of Object.entries(R.steder)) for (const [n, b] of [...(q.bokser ? q.bokser.map((b) => [null, b]) : q.noder.map((n) => D.noder.find((k) => k.n === n)).filter(Boolean).map((k) => [k.n, k.boks])), ...(q.tillegg || []).map((b) => [null, b])]) { const B = new THREE.Box3().setFromPoints([V(...b.slice(0, 3)), V(...b.slice(3))]); bokser.push([id, B]); if (n) hjemme[n] = [B, B.clone()]; } for (const b of R.stenger) bokser.push([null, new THREE.Box3().setFromPoints([V(...b.slice(0, 3)), V(...b.slice(3))])]);
  function treff(e) { stillKamera(); kam.updateMatrixWorld(); const r = c.getBoundingClientRect(); W.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); straale.setFromCamera(W, kam); const u = straale.ray; let d = 1e9, id = null, q = new THREE.Vector3(); for (const [n, b] of bokser) if (u.intersectBox(b, q)) { const k = q.distanceTo(u.origin); if (k < d) { d = k; id = n; } } let gulv = null; if (u.direction.y < -.02) { const t = -u.origin.y / u.direction.y; if (t < d) { gulv = [u.origin.x + u.direction.x * t, -(u.origin.z + u.direction.z * t)]; id = null; if (gulv[0] < VEGG[0] - .05 || gulv[0] > VEGG[2] + .05 || gulv[1] > VEGG[3] + .13 || gulv[1] < VEGG[1] - .15) gulv = null; } }
    // Traff strålen bare taket eller en vegg? Murstein er det nederst foran og bak
    let tomt = null; if (!id && !gulv) { const k = (r, p, a, b) => (r > 0 ? (b - p) / r : r < 0 ? (a - p) / r : 1e9), tx = k(u.direction.x, u.origin.x, VEGG[0], VEGG[2]), ty = k(u.direction.z, u.origin.z, -VEGG[3], -VEGG[1]), tz = k(u.direction.y, u.origin.y, -1, R.hoyde || 3.05); tomt = tz < Math.min(tx, ty) ? "tak" : (ty < tx || MUR[1]) && u.origin.y + u.direction.y * Math.min(tx, ty) < MUR[0] ? "mur" : "vegg"; }
    return { id, gulv, tomt, mot: u.direction.clone() }; }
  const merke = new THREE.Mesh(new THREE.RingGeometry(.15, .19, 40), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: .75, depthWrite: false })); merke.rotation.x = -Math.PI / 2; merke.visible = false; S.add(merke);
  function pek(id) { if (paa === id) return; for (const [n, G] of Object.entries(N)) if (eier[n] && (eier[n] === id || eier[n] === paa)) G.nett.material = egne[n] || (eier[n] === id ? lyst : stoff)[G.nett.userData.lag]; paa = id; nytt = true; }
  let drar = null, mus = null, musplass = null, siktet = false;   // siktet: lommelykta følger musa, og ikke blikket
  c.addEventListener("pointerdown", (e) => { if (!aktiv || e.button) return; try { c.setPointerCapture(e.pointerId); } catch { /* pekeren er alt sluppet */ } drar = { x: e.clientX, y: e.clientY, r: P.r, h: P.h, langt: false, touch: e.pointerType === "touch" }; });
  c.addEventListener("pointermove", (e) => { if (!aktiv) return; const k = c.getBoundingClientRect(); musplass = new THREE.Vector2((e.clientX - k.left) / k.width * 2 - 1, 1 - (e.clientY - k.top) / k.height * 2); if (drar) { const dx = e.clientX - drar.x, dy = e.clientY - drar.y; if (!drar.langt && Math.hypot(dx, dy) > (drar.touch ? 9 : 5)) { drar.langt = true; if (gang_) gang_.ferdig(false); drar.r = P.r; drar.h = P.h; drar.x = e.clientX; drar.y = e.clientY; merke.visible = false; c.style.cursor = "grabbing"; o.brukt(); return; } if (drar.langt) { const k = kam.fov * Math.PI / 180 / c.clientHeight * 1.25; P.r = drar.r - dx * k; P.h = klem(drar.h + dy * k, -1.1, .8); nytt = true; } } else mus = e; });
  c.addEventListener("pointerup", (e) => { if (!drar) return; const d = drar; drar = null; c.style.cursor = ""; if (d.langt || !aktiv) return; const t = treff(e); if (t.id) o.velg(t.id); else if (t.gulv) { o.brukt(); gaaTil(...t.gulv, null, 1.6).then((naadd) => { if (naadd) for (const [n, m] of Object.entries(R.matter || {})) if (P.x > m[0] && P.y > m[1] && P.x < m[2] && P.y < m[3]) o.matte(n); }); } else if (t.tomt) o.tomt(t.tomt); });
  c.addEventListener("pointercancel", () => { drar = null; }); c.addEventListener("pointerleave", () => { mus = musplass = null; if (!drar) { pek(fokus); merke.visible = false; nytt = true; } }); c.addEventListener("wheel", (e) => { if (!aktiv) return; e.preventDefault(); fart = klem(fart - e.deltaY * .012, -3, 3); o.brukt(); }, { passive: false });
  const NED = { ArrowUp: "fram", w: "fram", W: "fram", ArrowDown: "bak", s: "bak", S: "bak", ArrowLeft: "venstre", ArrowRight: "hoyre", a: "sideV", A: "sideV", d: "sideH", D: "sideH" };

  // ---------- Hva som vises ----------
  // t: { skjult: [noder], aapne: { node: true }, motiv: [id] }, og i rom der strømmen kan slås av: lys, visere, skyv, plansjer og skaplampe
  let lysTil = 1, roterer = false, vektTil = [1, 0, 0]; const visere = {}
  function vis(t) {
    for (const [n, q] of Object.entries(R.aapner)) { const G = N[n], U = N[q.til], ja = !!t.aapne[n]; if (ja && !G.aapen && !forste && !q.straks && !o.rolig) svinger.push({ G, U, q, t: 0 }); else if (!svinger.some((k) => k.G === G)) { G.visible = !ja; U.visible = ja; if (n === "bilde4") { const h = D.hengsler.bilde4; ark[3].hengsel.rotation.y = ja ? q.vinkel * Math.PI / 180 : 0; ark[3].hengsel.position.copy(V(h[0], h[1] - (ja ? .02 : 0), h[2])); } } G.aapen = ja; }
    for (const n of Object.keys(N)) if (!R.aapner[n] && !Object.values(R.aapner).some((q) => q.til === n)) N[n].visible = !t.skjult.includes(n); (t.motiv || []).forEach((id, i) => { ark[i].material.map = hent(id); ark[i].material.needsUpdate = true; }); gang.visible = !!t.aapne.dor && !svinger.some((k) => k.q.til === "dor_ut"); 
    if (tre) { vektTil = [0, 1, 2].map((i) => (i === LYSNR[t.lys] ? 1 : 0)); if (forste || o.rolig) farget.vekt.value.set(...vektTil); const F = FILTER[t.lykt] || [[0, 0, 0], [0, 0, 0]]; farget.filt.value.set(...F[0]); farget.vist.value.set(...F[1]); roterer = true;
      for (const [n, q] of Object.entries(flater)) { const f = t.flater[n]; q.m.visible = !!f && (!q.eier || N[q.eier].visible); q.naa = null; if (f) q.m.material.uniforms.t.value = arket(f, q); } glanser.forEach((q, i) => { const [a, f] = t.glans[i] || [0]; q.til = a; if (forste || o.rolig) q.material.opacity = a; if (f) q.material.color.set(f); });
      for (const [n, f] of Object.entries(t.farger || {})) { if (f) { egne[n] ||= new THREE.MeshBasicMaterial(); egne[n].color.set(f); N[n].nett.material = egne[n]; } else if (egne[n]) { delete egne[n]; N[n].nett.material = stoff[N[n].nett.userData.lag]; } }
    } else if (t.lys !== undefined) { lysTil = t.lys ? 1 : 0; if (forste || o.rolig) lys.paa.value = lysTil; roterer = !!t.lys; }
    for (const [n, q] of Object.entries(skyver)) { q.til = Number((t.skyv && t.skyv[n]) || 0); if (forste || o.rolig) q.na = q.til; } for (const [n, a] of Object.entries(t.visere || {})) { const q = (visere[n] ||= { na: a }); q.til = a; if (forste || o.rolig) q.na = a; }
    if (skaplys) skaplys.visible = !!t.skaplampe; plansjer.forEach((m, i) => { const q = (t.plansjer || [])[i]; m.visible = !!q; if (q) { m.material.map = plansje(q, m.q); m.material.needsUpdate = true; } }); forste = false; nytt = true;
  }
  // Lyset som går på, viserne som slår ut, bolten som glir og vifta som snurrer
  const vp = new THREE.Vector3();
  function strom(dt) {
    if (tre) ["x", "y", "z"].forEach((k, i) => { const v = farget.vekt.value, d = vektTil[i] - v[k]; if (d) { v[k] = Math.abs(d) < .01 ? vektTil[i] : v[k] + Math.sign(d) * Math.min(Math.abs(d), dt / (R.lystid || .5)); nytt = true; } }); for (const { til = 0, material: m } of tre ? glanser : []) if (m.opacity !== til) { m.opacity += klem(til - m.opacity, -dt / (R.lystid || .5), dt / (R.lystid || .5)); nytt = true; }
    if (lys.paa.value !== lysTil) { lys.paa.value = klem(lys.paa.value + (lysTil > lys.paa.value ? 1 : -1) * dt / .6, 0, 1); nytt = true; }
    for (const [n, q] of Object.entries(skyver)) { if (q.na !== q.til) { q.na = q.til > q.na ? Math.min(q.til, q.na + dt / .35) : Math.max(q.til, q.na - dt / .35); nytt = true; } const u = myk(q.na); N[n].position.copy(q.fra).add(vp.copy(V(...q.v)).multiplyScalar(u)); }
    for (const [n, q] of Object.entries(visere)) { if (Math.abs(q.na - q.til) > .05) { q.na += (q.til - q.na) * Math.min(1, dt * 5); nytt = true; } N[n].rotation.z = -q.na * Math.PI / 180; }
    if (roterer && !o.rolig) for (const [n, f] of Object.entries(R.snurrer || {}).filter(([n]) => N[n])) { N[n].rotation.x = (N[n].rotation.x + f * SNU * dt) % SNU; vp.copy(N[n].position).project(kam); if (vp.z < 1 && Math.abs(vp.x) < 1.15 && Math.abs(vp.y) < 1.2) nytt = true; }
  }
  // Rommet kan flytte en node selv, for hvert bilde: d er veien fra plassen sin i meter, og v er grader om hengselet, rundt aksen «x», «y» eller «z». hoyde strekker den nedover. Arkene på noden følger med
  const AKSER = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 0, -1), z: new THREE.Vector3(0, 1, 0) };
  function flyttNode(n, d = [0, 0, 0], akse = "z", v = 0, hoyde = 1) {
    const G = N[n], k = [...d, akse, v, hoyde].join(); if (!G || G.flyttet === k) return; G.flyttet = k; const h = V(...(D.hengsler[n] || [0, 0, 0])), til = h.clone().add(V(...d)); G.position.copy(til); G.quaternion.setFromAxisAngle(AKSER[akse], v * Math.PI / 180); G.scale.y = hoyde;
    for (const q of Object.values(flater)) if (q.eier === n) { q.m.quaternion.copy(G.quaternion); q.m.position.copy(til).sub(h.clone().applyQuaternion(G.quaternion)); } if (hjemme[n]) hjemme[n][0].copy(hjemme[n][1]).translate(V(...d)); nytt = true;
  }
  // Tegner ett ark på nytt uten å røre resten av rommet. Brukes til det som skifter hele tida
  function nyFlate(n, [id, tegn]) {
    const q = flater[n]; if (q.naa === id) return; q.naa = id; if (!q.egen) { const k = document.createElement("canvas"), b = klem(q.b * 900, 200, lett ? 420 : 640); k.width = Math.round(b); k.height = Math.round(b * q.H / q.b); q.egen = new THREE.CanvasTexture(k); q.egen.colorSpace = THREE.SRGBColorSpace; q.egen.anisotropy = 4; }
    const k = q.egen.image, g = k.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#fff"; g.fillRect(0, 0, k.width, k.height); tegn(g, k.width, k.height); q.egen.needsUpdate = true; q.m.material.uniforms.t.value = q.egen; q.m.visible = true; nytt = true;
  }
  // Tingen rører litt på seg når den blir undersøkt: snurr (en hel runde), vugg (fram og tilbake på foten) eller nykk (ut og inn igjen, i meter)
  function roer(id) {
    const q = R.steder[id], k = q.roer; if (!k || o.rolig || roerer.some((p) => p.id === id)) return; const noder = (k.noder || q.noder).filter((n) => N[n]), b = new THREE.Box3(); for (const n of noder) { const h = D.noder.find((p) => p.n === n).boks; b.union(new THREE.Box3().setFromPoints([V(...h.slice(0, 3)), V(...h.slice(3))])); }
    const c0 = b.getCenter(new THREE.Vector3()); if (k.slag === "vugg") c0.y = b.min.y; roerer.push({ id, k, c0, G: noder.map((n) => N[n]), t: 0, T: { snurr: 2.2, vugg: .8, nykk: .7 }[k.slag] }); nytt = true;
  }
  const AKSE = { snurr: new THREE.Vector3(0, 1, 0), vugg: new THREE.Vector3(0, 0, 1) }, arm = new THREE.Vector3();
  function roerSeg(dt) { for (const p of roerer) { p.t = Math.min(1, p.t + dt / p.T); const u = p.t, s = p.k.slag; for (const G of p.G) if (s === "nykk") { const m = u < 1 ? Math.sin(Math.PI * myk(u)) : 0; G.position.copy(V(...p.k.ut.map((q) => q * m))); } else { const a = u >= 1 ? 0 : s === "snurr" ? SNU * myk(u) : .07 * Math.sin(u * 14) * (1 - u); G.quaternion.setFromAxisAngle(AKSE[s], a); arm.copy(p.c0).applyQuaternion(G.quaternion); G.position.copy(p.c0).sub(arm); } } roerer = roerer.filter((p) => p.t < 1); nytt = true; }

  const maal = new THREE.Vector3();
  const punkt = (id) => { const q = R.steder[id], b = new THREE.Box3(); for (const [n, k] of bokser) if (n === id) b.union(k); b.getCenter(maal); if (q.lapp) maal.copy(V(...q.lapp)); else maal.y = b.max.y; maal.project(kam); return maal.z > 1 ? null : [(maal.x + 1) / 2, (1 - maal.y) / 2]; };

  const ut = {
    lerret: c, vis, roer, flytt: flyttNode, flate: nyFlate, pek(id) { fokus = id; pek(id); }, seMot(id) { const q = R.steder[id]; gaaTil(P.x, P.y, q.se, .6); },
    // Går bort til tingen. Løftet gir false hvis eleven gjorde noe annet underveis
    gaa: (id) => { const q = R.steder[id]; return gaaTil(...q.staa, q.se); }, dykk(id) { dykk = D.kamera[id] ? id : null; if (o.rolig) dybde = dykk ? 1 : 0; },
    tast(e, ned) { const k = NED[e.key]; if (!k) return false; if (ned && gang_) gang_.ferdig(false); taster[k] = ned; if (ned) o.brukt(); return true; }, knapp(k, ned) { if (ned && gang_) gang_.ferdig(false); taster[k] = ned; if (ned) o.brukt(); }, slipp() { for (const k of Object.keys(taster)) taster[k] = false; },
    aktiv(ja) { aktiv = ja; ut.vil = ja ? 0 : 1; if (ja && o.rolig) { dybde = 0; dykk = null; } if (!ja) { pek(null); fokus = null; merke.visible = false; ut.slipp(); mus = null; } nytt = true; }, stoerrelse() { const b = boks.clientWidth, h = boks.clientHeight; if (!b) return; tegner.setSize(b, h, false); kam.aspect = b / h; kam.updateProjectionMatrix(); nytt = true; }, vil: 0,
    tegn(dt, skjult) {
      if (slutt) return false; const v = vinkel;
      if (gang_) { const g = gang_; g.t += dt; const u = myk(Math.min(1, g.t / g.T)); let s = u * g.L, i = 0; while (i < g.l.length - 1 && s > g.l[i]) s -= g.l[i++]; const k = g.l[i] ? Math.min(1, s / g.l[i]) : 1; P.x = g.p[i][0] + (g.p[i + 1][0] - g.p[i][0]) * k; P.y = g.p[i][1] + (g.p[i + 1][1] - g.p[i][1]) * k; const w = myk(Math.min(1, g.t / g.T * 1.15)); P.r = g.r0 + g.dr * w; P.h = g.h0 + g.dh * w; nytt = true; if (g.t >= g.T) g.ferdig(true); }
      else if (aktiv) { const fr = (taster.fram ? 1 : 0) - (taster.bak ? 1 : 0), si = (taster.sideH ? 1 : 0) - (taster.sideV ? 1 : 0), sn = (taster.hoyre ? 1 : 0) - (taster.venstre ? 1 : 0); if (sn) { P.r = v(P.r + sn * 1.7 * dt); nytt = true; } const f = fr * 2.1 + fart; fart *= Math.exp(-6 * dt); if (Math.abs(fart) < .05) fart = 0; if (Math.abs(f) > .02 || si) { flytt((Math.sin(P.r) * f + Math.cos(P.r) * si * 1.7) * dt, (Math.cos(P.r) * f - Math.sin(P.r) * si * 1.7) * dt); nytt = true; } }
      if (!o.rolig && dykk) { const m = ut.vil && dykk ? 1 : 0; if (dybde !== m) { dybde = klem(dybde + (m ? 1 : -1) * dt / .38, 0, 1); nytt = true; if (!dybde) dykk = null; } }
      if (!skjult) strom(dt); if (!skjult && roerer.length) roerSeg(dt);
      if (!skjult && svinger.length) { for (const k of svinger) { k.t = Math.min(1, k.t + dt / (k.q.tid || .9)); const u = myk(k.t); if (k.q.vinkel) k.G.rotation.y = k.q.vinkel * Math.PI / 180 * u; if (k.q.flytt) k.G.position.copy(V(k.q.flytt[0] * u, k.q.flytt[1] * u, 0)); if (k.q.til === "bilde4_ut") ark[3].hengsel.rotation.y = k.G.rotation.y; k.G.visible = true; k.U.visible = false; if (k.t >= 1) { k.G.visible = false; k.U.visible = true; k.G.rotation.y = 0; if (k.q.flytt) k.G.position.set(0, 0, 0); if (k.q.til === "dor_ut") gang.visible = true; } } svinger = svinger.filter((k) => k.t < 1); nytt = true; }
      if (aktiv && !drar && !gang_ && mus) { const t = treff(mus); if (kanSlaas) { lys.sikte.value.copy(t.mot); siktet = true; nytt = true; } pek(t.id || fokus); const p = t.gulv && kan(...t.gulv) ? t.gulv : null; if (merke.visible !== !!p) nytt = true; merke.visible = !!p; if (p) { merke.position.copy(V(p[0], p[1], .022)); nytt = true; } c.style.cursor = t.id || p ? "pointer" : "grab"; mus = null; }
      if (!nytt || skjult) return false; nytt = false; stillKamera(); if (kanSlaas) { if (!siktet || drar || gang_ || !aktiv) { kam.getWorldDirection(lys.sikte.value); siktet = false; } lys.hode.value.copy(kam.position); const p = lys.paa.value; for (const q of taklys) q.material.opacity = .55 * p; if (lyktlys) lyktlys.material.opacity = .5 - .4 * p; for (const m of plansjer) m.material.color.setScalar(.12 + .88 * p); } tegner.render(S, kam); o.pek(paa && aktiv && !drar ? paa : null, paa ? punkt(paa) : null); return true;   // true når det ble tegnet et nytt bilde
    },
    stopp() { slutt = true; for (const G of Object.values(N)) G.nett.geometry.dispose(); for (const q of Object.values(flater)) { q.m.geometry.dispose(); q.m.material.dispose(); if (q.egen) q.egen.dispose(); } [...lagene.flat(), ...Object.values(ferdige), glans, gangskinn, ...Object.values(motiv)].forEach((t) => t.dispose()); tegner.dispose(); if (tegner.forceContextLoss) tegner.forceContextLoss(); c.remove(); },
    // Hvor det pekes: strålen fra øyet gjennom musa, midten av bildet når musa er borte, eller rett mot tingen som er valgt med Tab
    sikt() { stillKamera(); kam.updateMatrixWorld(); const m = new THREE.Vector3(); if (fokus) m.copy(V(...R.steder[fokus].se)).sub(kam.position).normalize(); else { straale.setFromCamera(musplass || new THREE.Vector2(), kam); m.copy(straale.ray.direction); } return { fra: [P.x, P.y, OYE], mot: [m.x, -m.z, m.y] }; },
    // Til testene
    maal: () => ({ x: P.x, y: P.y, r: vinkel(P.r), h: P.h, gaar: !!gang_, paa, dybde, svinger: svinger.length, lys: tre ? farget.vekt.value.toArray() : lys.paa.value, lykt: farget.filt.value.toArray(), flater: Object.keys(flater).filter((n) => flater[n].m.visible), roerer: roerer.length, flyttet: Object.fromEntries(Object.keys(N).filter((n) => N[n].flyttet).map((n) => [n, N[n].flyttet])), synlig: Object.keys(N).filter((n) => N[n].visible) }), still(x, y, r, h = 0) { Object.assign(P, { x, y, r, h }); nytt = true; }, vei, kan,
    // Et punkt på skjermen der tingen kan klikkes på, og hvor mange av 1500 punkter som treffer den
    synlig(id) { const r = c.getBoundingClientRect(), P_ = []; for (let j = 0; j < 30; j++) for (let i = 0; i < 50; i++) { const p = [(i + .5) / 50, (j + .5) / 30]; if (treff({ clientX: r.left + p[0] * r.width, clientY: r.top + p[1] * r.height }).id === id) P_.push(p); } const m = [0, 1].map((k) => P_.reduce((s, p) => s + p[k], 0) / P_.length), d = (p) => Math.hypot(p[0] - m[0], p[1] - m[1]) - P_.filter((q) => Math.abs(q[0] - p[0]) < .03 && Math.abs(q[1] - p[1]) < .05).length;   // helst et punkt med tingen rundt på alle kanter
      return [P_.sort((a, b) => d(a) - d(b))[0] || null, P_.length]; },
    punkt: (id) => { stillKamera(); kam.updateMatrixWorld(); const q = new THREE.Vector3(...V(...R.steder[id].se).toArray()).project(kam); return [(q.x + 1) / 2, (1 - q.y) / 2]; }, tall: () => tegner.info.render,
  };
  ut.stoerrelse(); return ut;
}
