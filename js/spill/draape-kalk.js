// Siste dråpe: kalkulatoren i regnepanelet, i krana og i øktene. Den bruker de samme regnereglene som tallfeltene (regn i draape.js) og henter
// ingen tall fra skipet, så eleven må selv velge formel. «Ans» er det forrige svaret, og de siste regnestykkene kan hentes fram igjen.
(function () {
  "use strict";
  // [det som står på tasten, det som settes inn, det skjermleseren sier]
  const TASTER = [
    ["7"], ["8"], ["9"], ["÷", "/", "delt på"], ["("], [")"],
    ["4"], ["5"], ["6"], ["×", "·", "ganger"], ["√", "√(", "kvadratrot"], ["x²", "²", "i andre"],
    ["1"], ["2"], ["3"], ["−", "−", "minus"], ["sin", "sin("], ["sin⁻¹", "sin⁻¹(", "invers sinus"],
    ["0"], [","], ["Ans", "Ans", "forrige svar"], ["+", "+", "pluss"], ["cos", "cos("], ["cos⁻¹", "cos⁻¹(", "invers cosinus"],
    ["C", null, "tøm"], ["⌫", null, "slett ett tegn"], ["=", null, "regn ut"], ["tan", "tan("], ["tan⁻¹", "tan⁻¹(", "invers tangens"],
  ];
  const ANTALL = 3; let ans = 0, siste = [];   // felles for alle kalkulatorene i spillet
  // Et tall slik det kan skrives i feltene: 12,345 eller 6,67·10^-11
  function tekst(v, sif = 6) {
    if (!v) return "0"; const a = Math.abs(v); let [m, e] = v.toExponential(sif - 1).split("e"); if (a >= 1e-3 && a < 1e6) return String(Number(v.toPrecision(sif))).replace(".", ",").replace("-", "−");
    return `${String(Number(m)).replace(".", ",").replace("-", "−")}·10^${Number(e)}`;
  }
  // o: { regn(tekst), sett(tekst) } sett legger svaret i tallfeltet. Uten sett vises ikke den knappen.
  function lag(vert, o) {
    vert.classList.add("rs-kalk"); vert.innerHTML = `<summary>Kalkulator</summary><input class="rs-kalk-felt" inputmode="text" autocomplete="off" spellcheck="false" aria-label="Regnestykke. Vinkler er i grader."><output class="rs-kalk-svar" aria-live="polite"></output>
      <div class="rs-kalk-taster">${TASTER.map(([t, , navn], i) => `<button type="button" data-k="${i}"${navn ? ` aria-label="${navn}"` : ""}${t === "=" ? ' class="er"' : ""}>${t}</button>`).join("")}</div>${o.sett ? `<button type="button" class="rs-knapp lys" data-sett disabled>Sett svaret inn i feltet</button>` : ""}<div class="rs-kalk-siste"></div>`;
    const felt = vert.querySelector("input"), svar = vert.querySelector("output"), inn = vert.querySelector("[data-sett]"), liste = vert.querySelector(".rs-kalk-siste"), fin = matchMedia("(pointer: fine)");
    const regn = () => o.regn(felt.value.replace(/ans/gi, () => { const [m, e] = ans.toExponential(12).split("e"); return `(${m}*10^(${Number(e)}))`; }));
    function vis() { const v = regn(), ok = !isNaN(v); svar.textContent = ok ? `= ${tekst(v)}` : felt.value.trim() ? "…" : ""; if (inn) inn.disabled = !ok; return v; }
    const visListe = () => { liste.replaceChildren(...siste.map(([t, v]) => { const k = document.createElement("button"); k.type = "button"; k.textContent = `${t} = ${tekst(v)}`; k.title = "Hent fram regnestykket"; k.onclick = () => { felt.value = t; vis(); if (fin.matches) felt.focus(); }; return k; })); };
    function er() { const v = regn(); if (isNaN(v)) { if (felt.value.trim()) svar.textContent = "Kan ikke regne ut dette. Se etter parenteser."; return NaN; } const t = felt.value.trim(); if (!/ans/i.test(t)) siste = [[t, v], ...siste.filter((q) => q[0] !== t)].slice(0, ANTALL); ans = v; visListe(); return v; }
    function trykk(i) {
      const [t, ny] = TASTER[i];
      if (t === "C") felt.value = ""; else if (t === "=") { const v = er(); if (!isNaN(v)) { felt.value = "Ans"; felt.setSelectionRange(3, 3); } else return; }
      else if (t === "⌫") { const a = felt.selectionStart, b = felt.selectionEnd, for_ = felt.value.slice(0, a), n = a !== b ? 0 : (for_.match(/(sin⁻¹|cos⁻¹|tan⁻¹|sin|cos|tan|√)\($|Ans$/) || [for_.slice(-1)])[0].length; felt.setRangeText("", a - n, b, "end"); }
      else felt.setRangeText(ny === undefined ? t : ny, felt.selectionStart, felt.selectionEnd, "end");
      if (fin.matches) felt.focus(); vis();
    }
    vert.querySelector(".rs-kalk-taster").addEventListener("click", (e) => { const k = e.target.closest("[data-k]"); if (k) trykk(+k.dataset.k); });
    felt.addEventListener("input", vis); felt.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); trykk(TASTER.findIndex(([t]) => t === "=")); } });
    if (inn) inn.onclick = () => { const v = er(); if (!isNaN(v)) o.sett(tekst(v, 4)); };
    vert.addEventListener("toggle", () => { if (vert.open) { visListe(); vis(); if (fin.matches) felt.focus({ preventScroll: true }); vert.scrollIntoView({ block: "nearest" }); } });
  }
  const API = { lag, tekst }; window.DRAAPE_KALK = API;
})();
