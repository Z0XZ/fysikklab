// Sirkelbevegelse i vannrett plan: kule i snor (konisk pendel) og bil i dosert sving. Uten friksjon danner kreftene samme trekant.
// Med friksjon velger eleven farten. R er positiv nedover langs veien, inn mot sentrum:
//   N = m(g cos α + (v²/r) sin α),  R = m((v²/r) cos α − g sin α). Bilen holder seg på veien når |R| ≤ μN.
import { THREE, FARGE, v, $, RAD, tall, stoff, pil, kule, stav, punkt, hentModell, lagScene, kontroller, startknapp, skriv, toem, visKontroll } from "./scene.js";
const G = 9.81, MAAL = .045, B = .62;      // lengdeenheter per meter i svingen, og halve bredden på veien
export const MU = { ingen: 0, torr: .8, vat: .5, sno: .2, is: .1 };
export function sving(r, al, mu, v, m = 1200) { const s = Math.sin(al), c = Math.cos(al), a = v * v / r, N = m * (G * c + a * s), R = m * (a * c - G * s); return { N, R, holder: Math.abs(R) <= mu * N }; }

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [.6, -2.8, .95], avstand: 10 }), pendel = new THREE.Group(), sving3d = new THREE.Group(), bil = new THREE.Group(), bm = await hentModell("bil"); S.scene.add(pendel, sving3d); bm.scale.multiplyScalar(1.02);
  const tak = v(0, 0, 2.35), snor = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 1, 10), stoff(0x8a8f99)), k = kule(.17, stoff(0xd9a83c, { roughness: .3 })), bane = new THREE.Mesh(new THREE.TorusGeometry(1, .01, 8, 128), stoff(FARGE.graa)), lodd = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1, 8), stoff(FARGE.graa, { transparent: true, opacity: .6 })); bane.rotation.x = Math.PI / 2;
  const feste = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .1, 40), stoff(0x4a5262)); feste.position.copy(tak).add(v(0, 0, .05)); pendel.add(snor, k, bane, lodd, feste);
  const vei = new THREE.Group(); bil.add(bm); sving3d.add(vei, bil);
  const Gp = pil(FARGE.graa, .045), Sp = pil(0xe9edf3, .045), Fp = pil(FARGE.kraft, .055), Rp = pil(FARGE.efelt, .045), Sl = pil(0xc9d0db, .025), Sv = pil(0xf5b27c, .025), fart = pil(FARGE.fart, .04), vm = punkt(v(0, 0, 0)); Sp.stoff.color.set(0x6b7485); Sp.stoff.emissive.set(0x6b7485); S.scene.add(Gp, Sp, Fp, Rp, Sl, Sv, fart, vm);
  // Kraftpilene tegnes oppå bilen og veien, ellers ligger tyngdekraften skjult under asfalten
  [Sl, Sv, Gp, Sp, Rp, Fp].forEach((o, i) => { o.stoff.depthTest = false; o.stoff.transparent = true; o.children.forEach((q) => { q.renderOrder = 5 + i; }); });
  S.etikett("<i>G</i>", Gp.spiss, "navn"); const eS = S.etikett("<i>S</i>", Sp.spiss, "navn"); S.etikett("Σ<i>F</i>", Fp.spiss, "kraft"); S.etikett("<i>R</i>", Rp.spiss, "efelt"); S.etikett("<i>v</i>", fart.spiss, "fart"); S.etikett("<i>α</i>", vm, "navn");
  let fase = -.6, form = "", glid = 0, gaar; const r = { S };      // glid: hvor langt bilen har glidd sidelengs, fra -1 (innover) til 1 (utover)
  const asfalt = stoff(0x4b515c, { roughness: .9, side: THREE.DoubleSide }), strek = stoff(0xf2f2ee, { side: THREE.DoubleSide }), gress = stoff(0x6d7f63, { roughness: 1, side: THREE.DoubleSide });
  const byggVei = (al, R) => {
    toem(vei); const c = Math.cos(al), n = Math.sin(al), l = [[R - B * c, -B * n], [R + B * c, B * n]], flate = (P, m) => { vei.add(new THREE.Mesh(new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), 160), m)); }, s = (u) => [R + u * c, u * n + .008], bunn = l[0][1] - .1;
    flate(l, asfalt); for (const u of [-B + .05, B - .07]) flate([s(u), s(u + .02)], strek); flate([l[1], [l[1][0] + .04, bunn], [Math.max(.02, l[0][0] - .04), bunn], l[0]], gress);
  };
  const vis = () => {
    const pen = $("kp-type").value === "pendel", al = +$("kp-alfa").value * RAD, m = pen ? .2 : 1200, L = +$("kp-l").value, R = pen ? L * Math.sin(al) : +$("kp-r").value, mu = pen ? 0 : MU[$("kp-fore").value], ideell = Math.sqrt(G * R * Math.tan(al));
    // Uten friksjon passer farten til vinkelen. Med friksjon velges farten med glideren
    const fartV = mu ? +$("kp-kmt").value / 3.6 : ideell, T = 2 * Math.PI * R / fartV, k0 = mu ? sving(R, al, mu, fartV, m) : { N: m * G / Math.cos(al), R: 0, holder: true }, sum = m * fartV * fartV / R, ut = Math.sign(k0.R), ok = k0.holder;
    if (ok) glid = 0; else if (!gaar.paa) glid = ut;
    pendel.visible = pen; sving3d.visible = !pen; const e = v(Math.cos(fase), Math.sin(fase), 0), f = v(-Math.sin(fase), Math.cos(fase), 0); let p, retn, g = 1.1, opp = e;
    if (pen) { const LF = 1.75 * L, rf = LF * Math.sin(al), h = LF * Math.cos(al); p = e.clone().multiplyScalar(rf).add(tak).add(v(0, 0, -h)); retn = tak.clone().sub(p).normalize(); k.position.copy(p); snor.position.copy(p).add(tak).multiplyScalar(.5); snor.scale.y = LF; snor.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), retn); bane.position.copy(v(0, 0, tak.y - h)); bane.scale.set(rf, rf, 1); lodd.position.copy(v(0, 0, tak.y - h / 2)); lodd.scale.y = h; vm.position.copy(tak).addScaledVector(e.clone().multiplyScalar(Math.sin(al / 2)).add(v(0, 0, -Math.cos(al / 2))), .7); S.avstand(10.5); }
    else {
      const RF = R * MAAL, D = 4.2 + .155 * R; S.avstand(D); if (form !== `${al},${RF}`) { form = `${al},${RF}`; byggVei(al, RF); }      // radien i figuren følger radien i svingen, og kameraet går lenger unna i en stor sving
      retn = e.clone().multiplyScalar(-Math.sin(al)).add(v(0, 0, Math.cos(al))); opp = e.clone().multiplyScalar(Math.cos(al)).add(v(0, 0, Math.sin(al)));      // normalt på veien, og oppover langs veien
      p = e.clone().multiplyScalar(RF).addScaledVector(opp, glid * (B - .16)); bil.position.copy(p); bil.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f, retn, f.clone().cross(retn)));
      g = 1.35 * D / 11.5 / Math.max(1, k0.N / (2.6 * m * G)); p = p.clone().addScaledVector(retn, .15); vm.position.copy(p).addScaledVector(retn.clone().add(v(0, 0, 1)).normalize(), .63 * g);
    }
    const tykk = pen ? 1 : (4.2 + .155 * R) / 11.5; for (const o of [Gp, Sp, Fp, Rp, Sl, Sv, fart]) o.scale.set(tykk, 1, tykk); vm.visible = ok;
    r.radius = pen ? 0 : R * MAAL; r.bilen = bil.position.clone();
    const vis1 = ok ? g / (m * G) : 0, inn = e.clone().negate(), komp = $("kp-komp").checked ? vis1 * k0.N : 0;      // glir bilen, går den ikke i sirkel, og da vises ikke kreftene
    Gp.sett(p, v(0, 0, -1), vis1 * m * G); Sp.sett(p, retn, vis1 * k0.N); Rp.sett(p, opp.clone().multiplyScalar(-ut || 1), vis1 * Math.abs(k0.R)); Fp.sett(p, inn, $("kp-sum").checked ? vis1 * sum : 0); Sl.sett(p, v(0, 0, 1), komp * Math.cos(al)); Sv.sett(p.clone().add(v(0, 0, komp * Math.cos(al))), inn, komp * Math.sin(al)); fart.sett(p, f, $("kp-fart").checked ? .86 * g / 1.1 : 0);
    eS.innerHTML = pen ? "<i>S</i>" : "<i>N</i>"; skriv("kp-hva", pen ? "snordraget S" : "normalkraften N"); const n = (x) => (x < 100 && pen ? `${tall(x, 2)} N` : `${tall(x / 1000, 1)} kN`);
    skriv("kp-v", pen ? `${tall(fartV, 2)} m/s` : `${tall(fartV, 1)} m/s`); skriv("kp-t", ok ? `${tall(T, 2)} s` : "–"); skriv("kp-s", ok ? n(k0.N) : "–"); skriv("kp-f", ok ? n(sum) : "–"); skriv("kp-rad", pen ? `${tall(R, 2)} m` : `${tall(R, 0)} m`);
    const rk = `${tall(Math.abs(k0.R) / 1000, 1)} kN`, null_ = Math.abs(k0.R) < 50; skriv("kp-frik", !ok ? "–" : null_ ? "0,0 kN" : `${rk} ${ut > 0 ? "nedover" : "oppover"}`);
    const t = $("kp-tekst"); t.hidden = !mu; t.className = `m3-tekst ${ok ? "" : "galt"}`;
    skriv("kp-tekst", ok ? (null_ ? "Farten passer til hellingen. Bilen trenger nesten ikke friksjon." : ut > 0 ? "Bilen går fortere enn farten som passer til hellingen. Friksjonen virker nedover langs veien." : "Bilen går saktere enn farten som passer til hellingen. Friksjonen virker oppover langs veien.") : `${ut > 0 ? "For fort: Bilen glir utover og oppover." : "For sakte: Bilen glir innover og nedover."} Den trenger ${rk} friksjon, men får høyst ${tall(mu * k0.N / 1000, 1)} kN.`);
    Object.assign(r, { T, fartV, kraft: k0.N, friksjon: k0.R, sum, holder: ok, ut, Gp, Sp, Fp, Rp }); S.tegn();
  };
  const oppdater = kontroller(lerret, () => { const pen = $("kp-type").value === "pendel", frik = !pen && $("kp-fore").value !== "ingen"; visKontroll(pen, "kp-l"); visKontroll(!pen, "kp-r", "kp-fore"); visKontroll(frik, "kp-kmt"); $("kp-frik").parentElement.hidden = !frik; vis(); }, { "kp-alfa": (x) => `${x}°`, "kp-l": (x) => `${tall(x, 2)} m`, "kp-r": (x) => `${x} m`, "kp-kmt": (x) => `${x} km/h` });
  gaar = startknapp("kp-start", S); S.animert = (dt) => { if (!gaar.paa) return false; if (r.holder) fase += dt * 2 * Math.PI / r.T; else if (glid !== r.ut) { const u = Math.min(.05, dt) * 1.4; glid = Math.max(-1, Math.min(1, glid + r.ut * u)); fase += dt * 2 * Math.PI / r.T * (1 - Math.abs(glid)); } else return false; vis(); return true; };
  oppdater();
  return r;
}
