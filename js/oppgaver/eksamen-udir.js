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
  const FIG = OPPG_FIGUR, { svg, tekst: txt, pil, kule, stiplet, fyll, strek } = FIG.deler;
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
  // Formler settes som MathML, så rottegn og parenteser strekker seg over hele brøken (som i LaTeX).
  // Argumentene er HTML som ellers i oppgavene: <i>kursiv</i>, <sub>, <sup>, ², ³, ½, √2, √(…) og (…).
  // br, rot og fm kan nestes: ferdige <math>-biter byttes ut med plassholdere (\u0001nr\u0001) mens resten tolkes.
  const FUNK = /^(sin|cos|tan|ln|lg)$/;
  function mml(html) {
    const ferdig = [];
    const s = html.replace(/<math[^>]*>([\s\S]*?)<\/math>/g, (_, x) => `\u0001${ferdig.push(x) - 1}\u0001`)
      .replace(/&nbsp;/g, " ").replace(/&lt;/g, "\u0002").replace(/&gt;/g, "\u0003");
    return tolk(s, ferdig);
  }
  function tolk(s, ferdig) {
    const ut = [];   // { xml, op } der op er tegn som har sin egen luft, og { base, sub } for x med senket skrift
    let i = 0, luft = false;
    const legg = (xml, op = false) => {
      const forrige = ut[ut.length - 1];
      if (forrige && !op && !forrige.op && (luft || forrige.funk)) ut.push({ xml: '<mspace width="0.17em"/>', op: true });
      luft = false;
      ut.push({ xml, op });
    };
    const skript = (tag, x) => {
      const f = ut.pop() || { xml: "<mrow></mrow>" };
      if (tag === "sub") ut.push({ xml: `<msub>${f.xml}${x}</msub>`, base: f.xml, sub: x });
      else ut.push({ xml: f.sub ? `<msubsup>${f.base}${f.sub}${x}</msubsup>` : `<msup>${f.xml}${x}</msup>` });
    };
    const bokstav = (c, kursiv) => (kursiv || /[α-ω]/.test(c) ? `<mi>${c}</mi>` : `<mi mathvariant="normal">${c}</mi>`);
    // Posisjonen til parentesen som avslutter den i posisjon fra (-1 hvis den mangler)
    const slutt = (fra) => {
      for (let j = fra, d = 0; j < s.length; j++) { if (s[j] === "(") d++; else if (s[j] === ")" && --d === 0) return j; }
      return -1;
    };
    while (i < s.length) {
      const r = s.slice(i), ta = (re) => { const m = r.match(re); if (m) i += m[0].length; return m; };
      const e = r[0] === "(" ? slutt(i) : r.startsWith("√(") ? slutt(i + 1) : -1;
      let m;
      if (e > 0) {
        const rot = r[0] === "√", inni = tolk(s.slice(i + (rot ? 2 : 1), e), ferdig);
        legg(rot ? `<msqrt>${inni}</msqrt>` : `<mrow><mo>(</mo>${inni}<mo>)</mo></mrow>`); i = e + 1;
      }
      else if ((m = ta(/^\u0001(\d+)\u0001/))) legg(`<mrow>${ferdig[+m[1]]}</mrow>`);
      else if ((m = ta(/^<i>([^<]*)<\/i>/))) for (const c of m[1].replace(/ /g, "")) legg(bokstav(c, true));
      else if ((m = ta(/^<(sub|sup)>(.*?)<\/\1>/))) skript(m[1], `<mrow>${tolk(m[2], ferdig)}</mrow>`);
      else if ((m = ta(/^[²³]/))) skript("sup", `<mn>${m[0] === "²" ? 2 : 3}</mn>`);
      else if ((m = ta(/^√(\d+(?:,\d+)?|<i>[^<]<\/i>|[α-ω])/))) legg(`<msqrt>${tolk(m[1], ferdig)}</msqrt>`);
      else if ((m = ta(/^\d+(?:,\d+)?°?/))) legg(`<mn>${m[0]}</mn>`);
      else if (ta(/^½/)) legg("<mfrac><mn>1</mn><mn>2</mn></mfrac>");
      else if ((m = ta(/^[A-Za-zæøåÆØÅ]{2,}/))) { legg(`<mi>${m[0]}</mi>`); ut[ut.length - 1].funk = FUNK.test(m[0]); }
      else if (ta(/^ +/)) luft = true;
      else if ((m = ta(/^[\u0002\u0003]/))) legg(`<mo>${m[0] === "\u0002" ? "&lt;" : "&gt;"}</mo>`, true);
      else if ((m = ta(/^[+\-−·×=≈≤≥()/,;:]/))) legg(`<mo>${m[0] === "-" ? "−" : m[0]}</mo>`, true);
      else if (!ta(/^<[^>]*>/)) { legg(bokstav(r[0], false)); i++; }
    }
    return ut.map((a) => a.xml).join("");
  }
  const fm = (x) => `<math displaystyle="true">${mml(x)}</math>`;
  const br = (a, b) => `<math displaystyle="true"><mfrac><mrow>${mml(a)}</mrow><mrow>${mml(b)}</mrow></mfrac></math>`;
  const rot = (x) => `<math displaystyle="true"><msqrt>${mml(x)}</msqrt></math>`;
  // Har ett av svaralternativene en formel i MathML, settes hele formelen (også «N =») og de andre rene formlene likt.
  // Alternativer med ord («positiv», «ut av papirplanet») blir stående som tekst.
  const renFormel = (x) => !/<(code|svg)/.test(x) && !/[æøå]|[a-z]{3,}/i.test(x.replace(/<math[\s\S]*?<\/math>|<(i|sub)>[^<]*<\/\1>|&[lg]t;|<[^>]*>|\b(sin|cos|tan)\b/g, " "));
  const formelValg = (d) => (d.valg && d.valg.some((v) => v.includes("<math"))
    ? { ...d, valg: d.valg.map((v) => (d.kolonner ? v.split(" · ") : [v]).map((x) => (renFormel(x) ? fm(x) : x)).join(" · ")) } : d);
  // Kode med linjenumre, sitat og tabell
  const kode = (linjer) => `<pre class="opg-kode"><code>${linjer.map((l, i) => `<span class="kn">${String(i + 1).padStart(2)}</span>${l}`).join("\n")}</code></pre>`;
  const sitat = (hvem, t) => `<blockquote class="opg-sitat"><p><strong>${hvem}</strong></p><p>${t}</p></blockquote>`;
  const tabell = (hode, rader) => `<table class="opg-data"><thead><tr>${hode.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rader.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const linje = (x1, y1, x2, y2, ekstra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${ekstra}/>`;
  const kryss = (x, y, r = 5) => `<g stroke-width="1" stroke-opacity=".6">${linje(x - r, y - r, x + r, y + r)}${linje(x - r, y + r, x + r, y - r)}</g>`;
  const ladning = (x, y, fortegn) => `<circle cx="${x}" cy="${y}" r="9" ${fyll(fortegn === "+" ? "pluss" : "minus")}/>${txt(x, y + 1, fortegn, "middle", 'font-weight="700"')}`;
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
      eksamen: { ...eks, kilde: sett, kildenavn: SETT[sett], nr }, lag: () => { const o = def.lag(); return { ...o, deler: o.deler.map((d) => OPPG_MATTE.del(formelValg(d))) }; } });
  }
  window.OPPG_UDIR = { KAP, SETT, br, rot, fm, kode, sitat, tabell, linje, kryss, ladning, kraftrute, udir, svg, txt, pil, kule, stiplet, fyll, strek };
})();
