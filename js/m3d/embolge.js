// En plan elektromagnetisk bølge: E og B står vinkelrett på hverandre og på farten, og svinger i takt.
import { THREE, FARGE, v, $, RAD, tall, pil, lagScene, kontroller, startknapp, skriv } from "./scene.js";
const C = 299792458, H = 6.62607015e-34, E0 = 1.602176634e-19, N = 120, X0 = -4.2, X1 = 4.2, FART = 1.4;      // alle bølgene går like fort i figuren
// Bølgelengdene i lista, i meter
export const TYPER = { radio: [3, "3,00 m"], mikro: [.122, "12,2 cm"], ir: [10e-6, "10,0 µm"], roedt: [650e-9, "650 nm"], groent: [532e-9, "532 nm"], blaatt: [450e-9, "450 nm"], uv: [300e-9, "300 nm"], roentgen: [.1e-9, "0,100 nm"] };
// Bølgelengdene i figuren. Synlig lys og ultrafiolett har samme målestokk (4 lengdeenheter per µm). Resten får ikke plass, så de er bare tegnet i riktig rekkefølge.
export const TEGNET = { radio: 8.4, mikro: 6, ir: 4.2, roedt: 2.6, groent: 2.128, blaatt: 1.8, uv: 1.2, roentgen: .6 };
const MAAL = { radio: "I virkeligheten er radiobølgen nesten 5 millioner ganger så lang som bølgen til rødt lys.", mikro: "I virkeligheten er mikrobølgen nesten 200 000 ganger så lang som bølgen til rødt lys.", ir: "I virkeligheten er den infrarøde bølgen 15 ganger så lang som bølgen til rødt lys.", roentgen: "I virkeligheten er bølgen til rødt lys 6500 ganger så lang som røntgenbølgen." };
const pot = (x, s = 2) => { let e = Math.floor(Math.log10(x)), m = x / 10 ** e; if (+m.toFixed(s) >= 10) { m /= 10; e++; } return `${tall(m, s)} · 10${String(e).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d])}`; };

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [-1.35, -2.5, 1.15], avstand: 12.5 }), eP = [], bP = [];
  for (let i = 0; i <= N; i++) { const e = pil(FARGE.efelt, .02), b = pil(FARGE.felt, .02); eP.push(e); bP.push(b); S.scene.add(e, b); }
  const linje = (farge) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3 * 601), 3)); const o = new THREE.Line(g, new THREE.LineBasicMaterial({ color: farge })); o.frustumCulled = false; S.scene.add(o); return o; }, le = linje(FARGE.efelt), lb = linje(FARGE.felt);
  const c = pil(FARGE.fart, .05).sett(v(X0 - .35, 0, 0), v(1, 0, 0), X1 - X0 + 1.5), me = new THREE.Object3D(), mb = new THREE.Object3D(), l = pil(FARGE.graa, .02), l2 = pil(FARGE.graa, .02), ml = new THREE.Object3D(); S.scene.add(c, me, mb, l, l2, ml);
  S.etikett("<i>c</i>", c.spiss, "fart"); S.etikett("<i>E</i>", me, "efelt"); S.etikett("<i>B</i>", mb, "felt"); S.etikett("<i>λ</i>", ml, "navn");
  let gaatt = 0; const r = { S, eP, bP, c };      // gaatt: hvor langt bølgen har flyttet seg
  const vis = () => {
    const A = +$("em-e").value / 10 * 1.25, th = +$("em-pol").value * RAD, L = TEGNET[$("em-type").value], k = 2 * Math.PI / L, n = Math.max(48, Math.min(N, Math.round((X1 - X0) / L * 8))), smal = 48 / n, eh = v(0, Math.sin(th), Math.cos(th)), bh = v(0, -Math.cos(th), Math.sin(th)), visE = $("em-vise").checked, visB = $("em-visb").checked;      // E × B = x
    const s = (x) => A * Math.cos(k * (x - X0 - gaatt));
    for (let i = 0; i <= N; i++) { const x = X0 + (X1 - X0) * i / n, a = i <= n ? s(x) : 0, p = v(x, 0, 0); eP[i].sett(p, eh.clone().multiplyScalar(Math.sign(a) || 1), visE ? Math.abs(a) : 0); bP[i].sett(p, bh.clone().multiplyScalar(Math.sign(a) || 1), visB ? Math.abs(a) : 0); for (const o of [eP[i], bP[i]]) o.scale.set(smal, 1, smal); }
    for (const [o, h, paa] of [[le, eh, visE], [lb, bh, visB]]) { const p = o.geometry.attributes.position; for (let i = 0; i <= 600; i++) { const x = X0 + (X1 - X0) * i / 600, q = h.clone().multiplyScalar(s(x)).add(v(x, 0, 0)); p.setXYZ(i, q.x, q.y, q.z); } p.needsUpdate = true; o.visible = paa; }
    // Etikettene og målepila følger bølgetoppen
    const topp = X0 + gaatt % (L * Math.max(1, Math.floor((X1 - X0) / L + .01))), p = v(topp, 0, 0); me.visible = visE; mb.visible = visB; me.position.copy(p).addScaledVector(eh, A + .28); mb.position.copy(p).addScaledVector(bh, A + .28);
    const hm = -(1.25 + .45), mx = X0 + L * (Math.max(1, Math.floor((X1 - X0) / L + .01)) - .5), fra = v(mx, 0, hm); l.sett(fra, v(1, 0, 0), L / 2); l2.sett(fra, v(-1, 0, 0), L / 2); ml.position.copy(v(mx, 0, hm - .25)); r.L = L; S.tegn();
  };
  const oppdater = kontroller(lerret, () => { const lam = TYPER[$("em-type").value][0], f = C / lam, e = +$("em-e").value; skriv("em-lam", TYPER[$("em-type").value][1]); skriv("em-maal", MAAL[$("em-type").value] ? `Bølgelengden i figuren er ikke i riktig målestokk. ${MAAL[$("em-type").value]}` : "Rødt, grønt, blått og ultrafiolett er tegnet i samme målestokk, så du kan sammenligne bølgelengdene."); skriv("em-f", `${pot(f)} Hz`); skriv("em-foton", `${H * f / E0 > .01 && H * f / E0 < 1000 ? tall(H * f / E0, H * f / E0 < 10 ? 2 : 0) : H * f / E0 >= 1000 ? pot(H * f / E0) : pot(H * f / E0)} eV`); skriv("em-b0", `${tall(e / C * 1e9, 1)} nT`); vis(); }, { "em-e": (x) => `${tall(x, 1)} V/m`, "em-pol": (x) => `${x}°` });
  const gaar = startknapp("em-start", S); S.animert = (dt) => { if (!gaar.paa) return false; gaatt += dt * FART; vis(); return true; };
  oppdater();
  return r;
}
