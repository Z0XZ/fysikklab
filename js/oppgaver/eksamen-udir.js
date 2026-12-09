// Tidligere eksamener i Fysikk 2 (REA3039) fra Utdanningsdirektoratet, til øving på fysikklab.no/oppgaver/eksamen.
// Oppgaveteksten er gjengitt fra eksamenssettene, med kilde. Figurene er tegnet på nytt for fysikklab.no, og
// løsningsforslagene og rettemanualene er skrevet for fysikklab.no (de er ikke Udirs sensorveiledning).
// Poengene på oppgave 2 og i del 2 følger eksamenssettet. Fordelingen på deloppgavene er fysikklab.no sin.
// Settene fra 2023 og 2024 har ikke poeng. Der er fordelingen fysikklab.no sin (oppgave 2: 10 p, del 2: 30 p).
// Hvert flervalgsspørsmål i oppgave 1 gir ½ poeng.
//
// Id-en til en oppgave er «v2025-3» (sett og oppgavenummer). IKKE endre id-ene: de står i delte lenker.
// Hver bit under er en egen funksjon, så fila kan bygges opp sett for sett.
(function () {
  "use strict";
  const { mal } = OPPG;
  const FIG = OPPG_FIGUR, { svg, tekst: txt, pil, kule, stiplet } = FIG.deler;
  const KAP = {
    to: "Bevegelse i to dimensjoner", sirkel: "Sirkelbevegelse", grav: "Gravitasjon", rel: "Spesiell relativitetsteori",
    el: "Elektriske felt", mag: "Magnetiske felt", ind: "Elektromagnetisk induksjon", kvant: "Kvantefysikk",
  };
  const SETT = {
    v2026: "Eksamen våren 2026",
    h2025: "Eksamen høsten 2025",
    v2025: "Eksamen våren 2025",
    h2024: "Eksamen høsten 2024",
    v2024: "Eksamen våren 2024",
    h2023: "Eksamen høsten 2023",
    v2023: "Eksamen våren 2023",
  };
  // Brøk, kvadratrot og kode med linjenumre
  const br = (a, b) => `<span class="brok"><span>${a}</span><span>${b}</span></span>`;
  const rot = (x) => `<span class="rot">√<span>${x}</span></span>`;
  const kode = (linjer) => `<pre class="opg-kode"><code>${linjer.map((l, i) => `<span class="kn">${String(i + 1).padStart(2)}</span>${l}`).join("\n")}</code></pre>`;
  const sitat = (hvem, t) => `<blockquote class="opg-sitat"><p><strong>${hvem}</strong></p><p>${t}</p></blockquote>`;
  const tabell = (hode, rader) => `<table class="opg-data"><thead><tr>${hode.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rader.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const linje = (x1, y1, x2, y2, ekstra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ekstra}/>`;
  const kryss = (x, y, r = 5) => `<g stroke-width="1" stroke-opacity=".6">${linje(x - r, y - r, x + r, y + r)}${linje(x - r, y + r, x + r, y - r)}</g>`;
  const ladning = (x, y, fortegn) => `<circle cx="${x}" cy="${y}" r="9" fill="currentColor" fill-opacity=".12"/>${txt(x, y + 1, fortegn, "middle", 'font-weight="700"')}`;
  // Et rutenett med en kraftfigur: piler fra midten, gitt i ruter [dx, dy] (y oppover)
  function kraftrute(piler, navn) {
    let s = "";
    for (let i = 0; i <= 10; i++) s += linje(5 + 9 * i, 5, 5 + 9 * i, 95, 'stroke-width=".5" stroke-opacity=".35"') + linje(5, 5 + 9 * i, 95, 5 + 9 * i, 'stroke-width=".5" stroke-opacity=".35"');
    for (const [dx, dy] of piler) s += pil(50, 50, 50 + 9 * dx, 50 - 9 * dy, 1.8);
    return svg(100, 100, s + `<circle cx="50" cy="50" r="3.5" fill="currentColor"/>`, navn);
  }
  // Tidligere eksamensoppgave: sett, oppgavenummer, del, kapitler, typer og temaer i oppgavegeneratoren
  function udir(sett, nr, eks, def) {
    mal({ id: `${sett}-${nr}`, tittel: `${SETT[sett]}, oppgave ${nr}${def.tittel ? ": " + def.tittel : ""}`,
      eksamen: { ...eks, kilde: sett, kildenavn: SETT[sett], nr }, lag: () => def.lag() });
  }
  window.OPPG_UDIR = { KAP, SETT, br, rot, kode, sitat, tabell, linje, kryss, ladning, kraftrute, udir, svg, txt, pil, kule, stiplet };
})();
