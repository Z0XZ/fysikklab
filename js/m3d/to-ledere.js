// To lange, parallelle ledere: feltet fra den ene gir en kraft på den andre.
import { THREE, FARGE, v, $, tall, stoff, lysstoff, pil, stav, punkt, ring, hentModell, lagScene, kontroller, skriv } from "./scene.js";

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [-1.35, -2.2, 1.5], avstand: 13.2 }), hand = (await hentModell("hand-flat")).clone(true), holder = new THREE.Group();
  hand.position.copy(v(.5, .48, 0)); holder.add(hand); holder.scale.setScalar(.72);
  const kobber = stoff(FARGE.leder, { metalness: .7, roughness: .35 }), par = [-1, 1].map(() => { const g = new THREE.Group(); g.add(stav(v(0, 0, -1.9), v(0, 0, 1.9), .075, kobber)); g.i = pil(FARGE.fart, .055); g.f = pil(FARGE.kraft, .055); g.b = pil(FARGE.felt, .045); g.navn = punkt(v(0, 0, -2.15)); g.fm = punkt(v(0, 0, 0)); g.add(g.i, g.f, g.b, g.navn, g.fm); S.scene.add(g); return g; });
  S.scene.add(holder); const fs = lysstoff(FARGE.felt), ringer = [new THREE.Group(), new THREE.Group()]; ringer.forEach((r) => S.scene.add(r));
  par.forEach((g, k) => { S.etikett(`<i>I</i><sub>${k + 1}</sub>`, g.i.spiss, "fart"); S.etikett("<i>F</i>", g.fm, "kraft"); S.etikett(`<i>B</i><sub>${2 - k}</sub>`, g.b.spiss, "felt"); S.etikett(`leder ${k + 1}`, g.navn, "navn"); });
  for (const g of ringer) for (const z of [-1.1, 1.1]) for (const r of [.45, .9, 1.35, 1.8]) { const o = ring(r, .012, fs, 3, 1.1); o.position.copy(v(0, 0, z)); g.add(o); }

  const r = { S, par, holder };
  const oppdater = kontroller(lerret, () => {
    const I = [+$("tl-i1").value, +$("tl-i2").value], d = +$("tl-d").value / 100, X = d * 100 * .3, kilde = +$("tl-felt").value, mu = 4e-7 * Math.PI;
    const FL = mu * I[0] * I[1] / (2 * Math.PI * d);      // per meter, positiv når lederne trekker på hverandre
    par.forEach((g, k) => {
      const s = k ? 1 : -1, andre = I[1 - k], B = mu * andre / (2 * Math.PI * d);
      g.position.copy(v(s * X, 0, 0)); g.i.sett(v(0, 0, I[k] > 0 ? 1.9 : -1.9), v(0, 0, Math.sign(I[k]) || 1), Math.abs(I[k]) / 10 * .5 + (I[k] ? .3 : 0));
      const f = Math.min(1.5, Math.abs(FL) * 1000 * 1.1); g.f.sett(v(-s * Math.sign(FL) * .08, 0, 0), v(-s * Math.sign(FL) || 1, 0, 0), f ? .18 + f : 0); g.fm.visible = f > 0; g.fm.position.copy(v(-s * Math.sign(FL) * (.2 + f / 2), 0, .3));      // over pila, så de to F-ene ikke havner oppå hverandre
      // Feltet fra den andre lederen her: retningen er I × r, der r peker fra den andre lederen til denne
      g.b.sett(v(0, 0, .75), v(0, 1, 0).multiplyScalar(Math.sign(andre) * s || 1), kilde === 2 - k && andre ? .25 + Math.min(1.3, Math.abs(B) * 1e4) : 0);
    });
    ringer.forEach((g, k) => { g.visible = kilde === k + 1 && I[k] !== 0; g.position.copy(par[k].position); g.scale.set(1, I[k] < 0 ? -1 : 1, 1); g.rotation.set(I[k] < 0 ? Math.PI : 0, 0, 0); g.scale.set(1, 1, 1); });
    // Hånda på lederen som er i feltet: tommel langs strømmen, fingre langs feltet
    const m = kilde ? 2 - kilde : 1, s = m ? 1 : -1, to = v(0, 0, Math.sign(I[m]) || 1), fi = v(0, 1, 0).multiplyScalar(Math.sign(I[1 - m]) * s || 1);
    holder.visible = $("tl-hand").checked && kilde > 0 && I[0] * I[1] !== 0; holder.position.copy(par[m].position); holder.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fi.clone().negate(), to, to.clone().cross(fi)));
    skriv("tl-b", `${tall(mu * Math.abs(I[0]) / (2 * Math.PI * d) * 1e6, 0)} µT`); skriv("tl-fl", `${tall(Math.abs(FL) * 1000, 2)} mN/m`); skriv("tl-hva", FL > 0 ? "De trekker på hverandre" : FL < 0 ? "De skyver på hverandre" : "Ingen kraft"); r.FL = FL; S.tegn();
  }, { "tl-i1": (x) => `${tall(x, 0)} A`, "tl-i2": (x) => `${tall(x, 0)} A`, "tl-d": (x) => `${tall(x, 1)} cm` });
  oppdater();
  return r;
}
