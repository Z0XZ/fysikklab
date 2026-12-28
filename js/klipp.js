// Filmklippene i «Hva skjer nå?»: Klippet stanser rett før noe skjer, og resten vises når spørsmålet er besvart.
//   <figure class="bt-klipp" data-stopp="3.3"><video src="…" poster="…" muted playsinline preload="metadata" aria-label="…"></video></figure>
// KLIPP.koble(fig, { laast }) legger på knappene og gir { spill, resten, laasOpp, pause }. laast: «Se hva som skjer» er skjult til laasOpp().
// Brukes av js/begrepstest.js og av læreren i js/avstemning.js.
(function () {
  const HVIS = "Klippet kan ikke spilles av i denne nettleseren.";
  function koble(fig, { laast = true } = {}) {
    if (fig.klipp) return fig.klipp;
    const v = fig.querySelector("video"), stopp = Number(fig.dataset.stopp), rad = document.createElement("div");
    v.controls = false; v.muted = true; rad.className = "bt-klipp-knapper";
    const lag = (t, lys) => { const k = document.createElement("button"); k.type = "button"; k.className = "knapp" + (lys ? " lys" : ""); k.textContent = t; rad.append(k); return k; };
    const a = lag("Spill klippet"), b = lag("Se hva som skjer", true); b.hidden = laast; fig.append(rad);
    let grense = null, nr = 0;
    // Stanser på stopptiden. Det kan bli ett bilde for mye, og det synes ikke, for da står alt stille i klippet. Er det mer (skjult fane), spoler vi tilbake.
    const stans = () => { v.pause(); if (v.currentTime - grense > .08) v.currentTime = grense; grense = null; };
    const vakt = (n) => { if (n !== nr || grense == null) return; if (v.currentTime >= grense - .01) return stans(); if (!v.paused) requestAnimationFrame(() => vakt(n)); };
    const kjor = async (fra, til) => {
      nr++; grense = til; if (Math.abs(v.currentTime - fra) > .1) v.currentTime = fra;
      try { await v.play(); vakt(nr); } catch (e) { if (e.name !== "AbortError") { a.disabled = b.disabled = true; a.textContent = HVIS; } }
    };
    // Reserve når fanen er skjult og requestAnimationFrame står
    v.addEventListener("timeupdate", () => { if (grense != null && v.currentTime >= grense) stans(); });
    const o = {
      spill: () => { a.textContent = "Spill på nytt"; return kjor(0, stopp); },
      resten: () => kjor(stopp, null),
      laasOpp: () => { b.hidden = false; }, laas: () => { b.hidden = true; nr++; grense = null; v.pause(); v.currentTime = 0; },
      pause: () => { nr++; grense = null; v.pause(); },
    };
    a.addEventListener("click", o.spill); b.addEventListener("click", o.resten); v.addEventListener("click", o.spill);
    return (fig.klipp = o);
  }
  window.KLIPP = { koble };
})();
