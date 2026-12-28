// Spolen i et homogent felt: fluks, normalvektor og effektivt areal. Modellen er den samme som i filmen om generatoren.
import { THREE, FARGE, v, $, RAD, klem, tall, pil, punkt, hentModell, lagScene, kontroller, startknapp, skriv } from "./scene.js";

export async function start(lerret) {
  const S = lagScene(lerret, { blikk: [1.5, -3.2, 1.9], avstand: 11, midt: v(0, 0, -.15) }), g = await hentModell("generator"), rotor = new THREE.Group(), pol = [];
  for (const o of [...g.children]) {
    if (o.name.startsWith("rotor")) rotor.add(o);
    else if (o.position.length() < 1e-6) { o.material = o.material.clone(); o.material.transparent = true; pol.push(o); }
  }
  g.add(rotor); S.scene.add(g);
  const flate = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.66), new THREE.MeshBasicMaterial({ color: FARGE.felt, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }));
  flate.rotation.x = -Math.PI / 2; const n = pil(FARGE.normal, .045).sett(v(0, 0, 0), v(0, 0, 1), 1.5); rotor.add(flate, n);
  for (const y of [-.55, .55]) for (const z of [-.66, -.22, .22, .66]) S.scene.add(pil(FARGE.felt, .013).sett(v(-1.12, y, z), v(1, 0, 0), 2.3));
  const nord = punkt(v(-1.8, 0, 1.02)), syd = punkt(v(1.8, 0, 1.02)), fb = punkt(v(.9, -.95, .82)); S.scene.add(nord, syd, fb);
  S.etikett("N", nord, "pol"); S.etikett("S", syd, "pol"); S.etikett("<i>n</i>", n.spiss, "normal"); S.etikett("<i>B</i>", fb, "felt");
  // Magnetpolene blir gjennomsiktige når vi ser langs feltet
  S.foerBilde.push(() => { const t = klem((Math.abs(S.kamera.position.clone().normalize().x) - .72) / .2); nord.visible = syd.visible = t < .5; pol.forEach((o) => { o.material.opacity = 1 - .9 * t; o.material.depthWrite = t < .1; }); });

  let alfa = 60;
  const vis = () => {
    const a = alfa * RAD, c = Math.cos(a), B = +$("sf-b").value, A = +$("sf-a").value * 1e-4, N = +$("sf-n").value;
    rotor.rotation.z = a - Math.PI / 2;      // α er vinkelen mellom normalvektoren og feltet
    flate.material.opacity = .06 + .5 * Math.abs(c);
    skriv("sf-areal", `${tall(Math.abs(A * c) * 1e4, 0)} cm²`); skriv("sf-fluks", `${tall(B * A * c * 1000, 2)} mWb`); skriv("sf-nfluks", `${tall(N * B * A * c * 1000, 1)} mWb`); skriv("sf-eps", `${tall(Math.abs(Math.sin(a)) * 100, 0)} %`); S.tegn();
  };
  const oppdater = kontroller(lerret, (id) => { if (!id || id === "sf-alfa") alfa = +$("sf-alfa").value; vis(); }, { "sf-alfa": (x) => `${x}°`, "sf-b": (x) => `${tall(x, 2)} T`, "sf-a": (x) => `${x} cm²`, "sf-n": (x) => `${x}` });
  const gaar = startknapp("sf-start", S, false, ["Drei spolen", "Stopp"]);
  S.animert = (dt) => { if (!gaar.paa) return false; alfa = (alfa + dt * 50) % 360; $("sf-alfa").value = Math.round(alfa); skriv("sf-alfa-ut", `${Math.round(alfa) % 360}°`); vis(); return true; };
  oppdater();
  return { S, n, sett: (a) => { $("sf-alfa").value = a; oppdater(); } };
}
