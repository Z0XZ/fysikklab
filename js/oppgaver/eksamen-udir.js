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
  // Brøk og kvadratrot settes som MathML, så rottegnet strekker seg over hele brøken (som i LaTeX).
  // Argumentene er HTML som ellers i oppgavene: <i>kursiv</i>, <sub>, <sup>, ², ³, √2 og √(…). Nestede br/rot går fint.
  const PLASS = "\u0001";
  function mml(html) {
    const indre = [];
    let s = html.replace(/<math[^>]*>([\s\S]*?)<\/math>/g, (_, x) => `${PLASS}${indre.push(x) - 1}${PLASS}`)
      .replace(/&nbsp;/g, " ").replace(/&lt;/g, "<\u0002").replace(/&gt;/g, ">\u0002");
    let i = 0;
    const atomer = [];
    let mellomrom = false;
    const erOp = (a) => a && a.op;
    const legg = (a) => {
      if (mellomrom && !a.op && atomer.length && !erOp(atomer[atomer.length - 1])) atomer.push({ xml: '<mspace width="0.17em"/>', op: true });
      mellomrom = false; atomer.push(a);
    };
    const skript = (type, x) => {
      const f = atomer.pop() || { xml: "<mrow/>" };
      if (type === "sup" && f.sub) atomer.push({ xml: `<msubsup>${f.base}${f.sub}${x}</msubsup>` });
      else if (type === "sub") atomer.push({ xml: `<msub>${f.xml}${x}</msub>`, base: f.xml, sub: x });
      else atomer.push({ xml: `<msup>${f.xml}${x}</msup>` });
    };
    const tegn = (c, kursiv) => (/[A-Za-z]/.test(c) ? (kursiv ? `<mi>${c}</mi>` : `<mi mathvariant="normal">${c}</mi>`)
      : /[ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ]/.test(c) ? `<mi mathvariant="normal">${c}</mi>` : `<mi>${c}</mi>`);
    // Innholdet i en parentes, til den avsluttende parentesen
    const gruppe = (fra) => {
      let d = 0;
      for (let j = fra; j < s.length; j++) { if (s[j] === "(") d++; else if (s[j] === ")" && --d === 0) return j; }
      return s.length;
    };
    while (i < s.length) {
      const r = s.slice(i);
      let m;
      if ((m = r.match(new RegExp(`^${PLASS}(\\d+)${PLASS}`)))) { legg({ xml: `<mrow>${indre[+m[1]]}</mrow>` }); i += m[0].length; }
      else if ((m = r.match(/^<i>([^<]*)<\/i>/))) { for (const c of m[1]) if (c !== " ") legg({ xml: tegn(c, true) }); i += m[0].length; }
      else if ((m = r.match(/^<(sub|sup)>(.*?)<\/\1>/))) { skript(m[1], `<mrow>${mml(m[2])}</mrow>`); i += m[0].length; }
      else if ((m = r.match(/^[²³]/))) { skript("sup", `<mn>${m[0] === "²" ? 2 : 3}</mn>`); i += 1; }
      else if (r[0] === "√") {
        if (r[1] === "(") { const slutt = gruppe(i + 1); legg({ xml: `<msqrt>${mml(s.slice(i + 2, slutt))}</msqrt>` }); i = slutt + 1; }
        else { const n = r.slice(1).match(/^(\d+(?:[.,]\d+)?|<i>[^<]*<\/i>|[A-Za-zα-ω])/); legg({ xml: `<msqrt>${n ? mml(n[0]) : ""}</msqrt>` }); i += 1 + (n ? n[0].length : 0); }
      }
      else if ((m = r.match(/^\d+(?:,\d+)?/))) { legg({ xml: `<mn>${m[0]}</mn>` }); i += m[0].length; }
      else if ((m = r.match(/^[A-Za-z]{2,}/))) { legg({ xml: `<mi>${m[0]}</mi>` }); i += m[0].length; }
      else if (r[0] === " ") { mellomrom = true; i++; }
      else if ((m = r.match(/^[<>]\u0002/))) { legg({ xml: `<mo>${m[0][0] === "<" ? "&lt;" : "&gt;"}</mo>`, op: true }); i += 2; }
      else if (/^[+\-−·×=≈()\/,;:]/.test(r)) { const c = r[0] === "-" ? "−" : r[0]; legg({ xml: `<mo>${c}</mo>`, op: !"()".includes(c) }); i++; }
      else if (r[0] === "½") { legg({ xml: "<mfrac><mn>1</mn><mn>2</mn></mfrac>" }); i++; }
      else if (r[0] === "<") { const slutt = s.indexOf(">", i); i = slutt < 0 ? s.length : slutt + 1; }
      else { legg({ xml: tegn(r[0], false) }); i++; }
    }
    return atomer.map((a) => a.xml).join("");
  }
  const br = (a, b) => `<math displaystyle="true"><mfrac><mrow>${mml(a)}</mrow><mrow>${mml(b)}</mrow></mfrac></math>`;
  const rot = (x) => `<math displaystyle="true"><msqrt>${mml(x)}</msqrt></math>`;
  // Kode med linjenumre, sitat og tabell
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
