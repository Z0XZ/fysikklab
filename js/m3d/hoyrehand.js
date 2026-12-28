// Høyrehåndsreglene: kraft på en leder (eller ladning) i et magnetfelt, og feltet rundt en leder.
import { THREE, FARGE, v, $, rolig, stoff, lysstoff, pil, stav, punkt, ring, hentModell, lagScene, kontroller, skriv, visKontroll } from "./scene.js";

const NAVN = { opp: v(0, 0, 1), ned: v(0, 0, -1), hoyre: v(1, 0, 0), venstre: v(-1, 0, 0), mot: v(0, -1, 0), fra: v(0, 1, 0) };
const TEKST = { opp: "opp", ned: "ned", hoyre: "mot høyre", venstre: "mot venstre", mot: "mot deg", fra: "inn i skjermen" };
export const navnPaa = (r) => Object.keys(NAVN).find((k) => NAVN[k].dot(r) > .9);

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [-1.25, -2.5, 1.05], avstand: 10.8 }), [flat, grep] = await Promise.all([hentModell("hand-flat"), hentModell("hand-grip")]);
  const kobber = stoff(FARGE.leder, { metalness: .7, roughness: .35 }), A = new THREE.Group(), G = new THREE.Group();

  // Flat hånd bak lederen, som går gjennom origo. Tommel +z, fingre −x, kraft ut av håndflaten: z × (−x) = −y
  flat.position.copy(v(.98, .52, 0)); A.add(flat, stav(v(0, 0, -1.55), v(0, 0, 1.55), .06, kobber));
  const I = pil(FARGE.fart, .06).sett(v(0, 0, 1.551), v(0, 0, 1), .55), F = pil(FARGE.kraft, .06).sett(v(0, -.08, 0), v(0, -1, 0), 1.3), B = pil(FARGE.felt, .06).sett(v(-.95, .52, 0), v(-1, 0, 0), .95);
  A.add(I, F, B); for (const z of [-1.0, 1.0]) A.add(pil(FARGE.felt, .014).sett(v(1.6, 0, z), v(-1, 0, 0), 3.2));

  // Gripende hånd. Feltet går mot klokka sett fra spissen av strømpila.
  const I2 = pil(FARGE.fart, .06).sett(v(0, 0, 1.75), v(0, 0, 1), .6), fs = lysstoff(FARGE.felt), piler = [];
  G.add(grep, stav(v(0, 0, -1.8), v(0, 0, 1.8), .13, kobber), I2); G.scale.setScalar(.86);
  for (const z of [1.3, -.95]) for (const r of [.7, 1.1, 1.5]) { const o = ring(r, .016, fs); o.position.copy(v(0, 0, z)); G.add(o); piler.push(o.spisser); }
  const rb = punkt(v(1.35, 1.1, 1.3)); piler.push(rb); G.add(rb); S.scene.add(A, G);
  S.etikett("<i>I</i>", I.spiss, "fart"); S.etikett("<i>B</i>", B.spiss, "felt"); S.etikett("<i>F</i>", F.spiss, "kraft"); S.etikett("<i>I</i>", I2.spiss, "fart"); S.etikett("<i>B</i>", rb, "felt");

  // Snu strømmen: drei om fingrene (x). Snu feltet: drei om tommelen (z). Da følger kraften med av seg selv.
  const maal = new THREE.Quaternion(), fra = new THREE.Quaternion(); let u = 1, oppgave = false;
  const sett = (w) => { A.quaternion.slerpQuaternions(fra, maal, w); G.quaternion.copy(A.quaternion); };
  const drei = (q) => { fra.copy(A.quaternion); maal.copy(q); u = rolig.matches ? 1 : 0; if (u) sett(1); S.tegn(); };
  S.animert = (dt) => { if (u >= 1) return false; u = Math.min(1, u + dt / .8); sett(u * u * (3 - 2 * u)); return true; };
  const om = (akse) => maal.clone().multiply(new THREE.Quaternion().setFromAxisAngle(akse, Math.PI));
  const retn = (r) => r.clone().applyQuaternion(maal);

  const oppdater = kontroller(lerret, (id) => {
    const kraft = $("hh-regel").value === "kraft"; A.visible = kraft; G.visible = !kraft;
    flat.visible = grep.visible = $("hh-hand").checked; F.visible = $("hh-fasit").checked; piler.forEach((p) => { p.visible = $("hh-fasit").checked; });
    if (id === "hh-regel") { oppgave = false; $("hh-svar").value = ""; $("hh-hand").checked = $("hh-fasit").checked = true; return oppdater(); }
    visKontroll(kraft, "hh-snu-b", "hh-svar"); skriv("hh-hva", kraft ? "Vis kraften" : "Vis feltretningen");
    skriv("hh-i", TEKST[navnPaa(retn(v(0, 0, 1)))]); skriv("hh-b", kraft ? TEKST[navnPaa(retn(v(-1, 0, 0)))] : "i ringer rundt lederen");
    const f = navnPaa(retn(v(0, -1, 0))), svar = $("hh-svar").value; let t;
    if (kraft && svar) {
      const rett = svar === f, langs = Math.abs(NAVN[svar].dot(NAVN[f])) < .5;
      t = rett ? "Riktig! Kraften går " + TEKST[f] + "." : langs ? "Nei. Kraften står alltid vinkelrett på både strømmen og feltet." : "Nesten. Aksen er riktig, men kraften går motsatt vei. Brukte du høyre hånd?";
      if (rett) { $("hh-fasit").checked = $("hh-hand").checked = true; F.visible = flat.visible = true; oppgave = false; }
      $("hh-tekst").className = "m3-tekst " + (rett ? "rett" : "galt");
    } else {
      $("hh-tekst").className = "m3-tekst";
      t = oppgave ? (kraft ? "Hvilken vei går kraften på lederen? Bruk din egen høyre hånd, og velg svaret." : "Hvilken vei går feltet rundt lederen? Bruk din egen høyre hånd, og kryss av for hånda og feltretningen når du har bestemt deg.")
        : kraft ? "Tommelen peker i strømretningen, og fingrene viser feltretningen. Kraften på lederen går rett ut av håndflaten." : "Grip om lederen med tommelen i strømretningen. Fingrene viser hvilken vei magnetfeltet går rundt lederen.";
    }
    skriv("hh-tekst", t); S.tegn();
  });
  const snu = (akse) => { drei(om(akse)); $("hh-svar").value = ""; oppdater(); };
  $("hh-snu-i").addEventListener("click", () => snu(v(1, 0, 0))); $("hh-snu-b").addEventListener("click", () => snu(v(0, 0, 1)));
  $("hh-ny").addEventListener("click", () => {
    // en av de 24 måtene å legge strøm og felt på, men ikke den samme som nå
    const akser = Object.values(NAVN), q = new THREE.Quaternion(), velg = (l) => l[Math.floor(Math.random() * l.length)];
    do { const a = velg(akser), b = velg(akser.filter((c) => Math.abs(c.dot(a)) < .5)); q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(a, b, a.clone().cross(b))); } while (Math.abs(q.dot(maal)) > .99);
    oppgave = true; $("hh-hand").checked = $("hh-fasit").checked = false; $("hh-svar").value = ""; drei(q); S.synsvinkel([-1.25, -2.5, 1.05]); oppdater();
  });
  $("hh-nullstill").addEventListener("click", () => { oppgave = false; $("hh-hand").checked = $("hh-fasit").checked = true; $("hh-svar").value = ""; drei(new THREE.Quaternion()); S.synsvinkel([-1.25, -2.5, 1.05]); oppdater(); });
  oppdater();
  return { S, A, G, I, B, F, retn, flat, grep };
}
