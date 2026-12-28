// Likestrømsmotor: kreftene på sidene av spolen, dreiemomentet og hva kommutatoren gjør.
import { THREE, FARGE, v, $, RAD, tall, stoff, pil, stav, ror, punkt, hentModell, lagScene, kontroller, startknapp, skriv } from "./scene.js";
const W = 1.0, LY = .85, B_ = .08, L_ = .05;      // halve bredden og halve lengden i figuren. I virkeligheten: 8,0 cm bred og sider på 5,0 cm

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [.95, -3.0, 1.7], avstand: 11, midt: v(0, -.15, -.15) }), g = await hentModell("generator"), stativ = new THREE.Group();
  for (const o of [...g.children]) if (!o.name.startsWith("rotor")) stativ.add(o.clone());
  S.scene.add(stativ);
  const kobber = stoff(FARGE.leder, { metalness: .7, roughness: .32 }), metall = stoff(0x9aa3b0, { metalness: .8, roughness: .35 }), rotor = new THREE.Group(); S.scene.add(rotor);
  // Rotoren dreier om y-aksen. Spolen ligger i xy-planet når vinkelen er 90° (normalen langs z).
  rotor.add(stav(v(0, -1.95, 0), v(0, 1.75, 0), .045, metall));
  for (let k = 0; k < 5; k++) { const e = (k - 2) * .06, h = (x, y) => v(x, y, e); rotor.add(ror([h(-W, -LY + .1), h(-W, LY - .1), h(-W + .1, LY), h(W - .1, LY), h(W, LY - .1), h(W, -LY + .1), h(W - .1, -LY), h(-W + .1, -LY)], .027, kobber, true, 200)); }
  // Kommutatoren: to halve ringer på akselen, og to børster som står stille
  const halv = (a) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .32, 32, 1, true, a + .12, Math.PI - .24), stoff(FARGE.leder, { metalness: .7, roughness: .3, side: THREE.DoubleSide })); o.rotation.x = Math.PI / 2; o.position.copy(v(0, -1.5, 0)); return o; };
  const h1 = halv(0), h2 = halv(Math.PI), ringer = [-1.4, -1.6].map((y) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .1, 32), kobber); o.rotation.x = Math.PI / 2; o.position.copy(v(0, y, 0)); return o; });
  rotor.add(h1, h2, ...ringer); for (const s of [-1, 1]) rotor.add(ror([v(s * .3, -LY, 0), v(s * .24, -1.1, 0), v(s * .19, -1.36, 0)], .022, kobber));
  const kull = stoff(0x30343c, { roughness: .8 }), borst = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.BoxGeometry(.18, .16, .16), kull); o.position.copy(v(0, -1.5, s * .29)); S.scene.add(o); return o; }), led = [ror([v(0, -1.5, .36), v(0, -1.7, .75), v(-.5, -2.0, .9), v(-1.2, -2.1, .7)], .025, stoff(0xc8352c)), ror([v(0, -1.5, -.36), v(0, -1.7, -.7), v(.5, -2.0, -.9), v(1.2, -2.1, -.9)], .025, stoff(0x2a2f38))]; S.scene.add(...led);
  const n = pil(FARGE.normal, .035), F = [pil(FARGE.kraft, .06), pil(FARGE.kraft, .06)], I = [pil(FARGE.fart, .045), pil(FARGE.fart, .045)]; S.scene.add(n, ...F, ...I);
  for (const y of [-.6, .6]) for (const z of [-.6, 0, .6]) S.scene.add(pil(FARGE.felt, .012).sett(v(-1.12, y, z), v(1, 0, 0), 2.3));
  const nord = punkt(v(-1.8, 0, 1.02)), syd = punkt(v(1.8, 0, 1.02)); S.scene.add(nord, syd);
  S.etikett("N", nord, "pol"); S.etikett("S", syd, "pol"); F.forEach((f) => S.etikett("<i>F</i>", f.spiss, "kraft")); I.forEach((f) => S.etikett("<i>I</i>", f.spiss, "fart")); const en = S.etikett("<i>n</i>", n.spiss, "normal");

  let a = 60 * RAD, w = 0; const r = { S, piler: F, strom: I };      // a er vinkelen mellom normalen og feltet (x-aksen)
  const verdier = () => {
    const N = +$("mo-n").value, B = +$("mo-b").value, Str = +$("mo-i").value, komm = $("mo-komm").value === "ja";
    // Med kommutator snur strømmen i spolen hver gang normalen passerer feltretningen
    const c = komm ? Math.sign(Math.sin(a)) || 1 : 1, Fs = N * B * Str * L_ * c;
    return { N, B, Str, c, komm, F: Fs, M: -Fs * B_ * Math.sin(a) };
  };
  const vis = () => {
    const d = verdier(), A = v(Math.cos(a), 0, Math.sin(a)), X = v(Math.sin(a), 0, -Math.cos(a));      // normalen, og retningen fra akselen til side 1
    rotor.rotation.z = a - Math.PI / 2; h1.visible = h2.visible = d.komm; ringer.forEach((o) => { o.visible = !d.komm; }); borst.forEach((o, k) => o.position.copy(v(0, d.komm ? -1.5 : -1.4 - .2 * k, (k ? 1 : -1) * .29)));
    n.sett(v(0, 0, 0), A, $("mo-normal").checked ? 1.35 : 0); en.style.display = $("mo-normal").checked ? "" : "none";
    [1, -1].forEach((s, k) => {      // side 1 har strøm langs +y når c·I > 0. Kraften er I × B = y × x = −z
      const p = X.clone().multiplyScalar(s * W), st = d.Str * d.c * s, y = Math.sign(st) || 1, f = -d.F * s;
      I[k].sett(p.clone().add(v(0, -y * .45, 0)).add(X.clone().multiplyScalar(s * .09)), v(0, y, 0), st ? .9 : 0);
      F[k].sett(p, v(0, 0, Math.sign(f) || 1), $("mo-kraft").checked && f ? .25 + Math.min(1.25, Math.abs(f) * 1.2) : 0);
    });
    skriv("mo-f", `${tall(Math.abs(d.F), 2)} N`); skriv("mo-m", `${tall(Math.abs(d.M) * 1000, 1)} mN m`); skriv("mo-vinkel", `${Math.round((((a / RAD) % 360) + 360) % 360)}°`); skriv("mo-omd", `${tall(Math.abs(w) / (2 * Math.PI), 1)} per s`); Object.assign(r, d, { a, w }); S.tegn();
  };
  const oppdater = kontroller(lerret, (id) => { if (!id || id === "mo-alfa") { a = +$("mo-alfa").value * RAD; w = 0; } vis(); }, { "mo-i": (x) => `${tall(x, 1)} A`, "mo-b": (x) => `${tall(x, 2)} T`, "mo-n": (x) => `${x}`, "mo-alfa": (x) => `${x}°` });
  const gaar = startknapp("mo-start", S, false, ["Slipp spolen", "Hold fast"]);
  // Sakte film: treghetsmomentet og friksjonen er valgt slik at bevegelsen er lett å følge
  r.steg = (dt) => { for (let i = 0; i < 10; i++) { const h = dt / 10; w += (verdier().M / .004 - 1.1 * w) * h; a += w * h; } };
  S.animert = (dt) => { if (!gaar.paa) { if (w) { w = 0; vis(); } return false; } r.steg(dt); $("mo-alfa").value = Math.round((((a / RAD) % 360) + 360) % 360); skriv("mo-alfa-ut", `${$("mo-alfa").value}°`); vis(); return true; };
  r.sett = (g) => { a = g * RAD; w = 0; vis(); }; oppdater();
  return r;
}
