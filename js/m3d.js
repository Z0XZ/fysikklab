// Laster 3D-modellen på siden. Lerretet har data-m3="navn", og modellen ligger i js/m3d/navn.js.
// Alt ligger på fysikklab.no (three.js er kopiert til js/m3d/three/), så ingenting hentes fra andre nettsteder.
(function () {
  const rot = new URL("m3d/", document.currentScript.src).href;
  const feil = (c, e) => {
    console.error(e);
    const p = document.createElement("p"); p.className = "m3-feil";
    p.textContent = "Nettleseren får ikke vist 3D-modellen. Prøv en annen nettleser, eller slå på maskinvareakselerasjon i innstillingene.";
    c.after(p); c.hidden = true;
  };
  window.M3 = {};      // brukes av testene
  for (const c of document.querySelectorAll("canvas[data-m3]")) {
    import(rot + c.dataset.m3 + ".js").then((m) => m.start(c)).then((r) => { M3[c.dataset.m3] = r || {}; c.dataset.klar = "1"; }).catch((e) => feil(c, e));
  }
})();
