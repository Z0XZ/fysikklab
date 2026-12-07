// Utskrift av én luke i joulekalenderen: en A4-side med julepynt som læreren kan skrive ut eller lagre som PDF.
// Her ligger også diplomet klassene kan skrive ut når alle lukene er ferdige.
// Brukes av js/joulekalender.js. Oppgaveteksten kommer fra jk_kalender, så den finnes bare for godkjente klasser
// mens luka er åpen. Siden lages i en usynlig iframe, og nettleserens utskriftsdialog åpnes (der kan man velge «Lagre som PDF»).
// Figurene er SVG og blir vektorgrafikk i PDF-en.

(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const BOKST = "ABCDEFGHIJ";

  // ---------- Julepynt (SVG) ----------
  const SNO = `<symbol id="sno" viewBox="-12 -12 24 24"><g stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none">
    ${[0, 60, 120].map((v) => `<g transform="rotate(${v})"><path d="M0-11V11M0-7l-3-3M0-7l3-3M0 7l-3 3M0 7l3 3"/></g>`).join("")}</g></symbol>`;
  const STJERNE = `<symbol id="stjerne" viewBox="-12 -12 24 24"><path d="M0-11L2.6-3.6 10.5-3.4 4.2 1.4 6.5 9 0 4.5-6.5 9-4.2 1.4-10.5-3.4-2.6-3.6Z" fill="currentColor"/></symbol>`;
  const KRISTTORN = `<symbol id="kristtorn" viewBox="0 0 60 40">
    <path d="M30 22C22 8 10 10 4 6c2 6 0 9 4 12-4 1-5 4-4 7 6-3 11 2 26-3Z" fill="#1f6b3a"/>
    <path d="M30 22C38 8 50 10 56 6c-2 6 0 9-4 12 4 1 5 4 4 7-6-3-11 2-26-3Z" fill="#2c8a4c"/>
    <circle cx="26" cy="25" r="4.2" fill="#b3202a"/><circle cx="34" cy="25" r="4.2" fill="#c8323b"/><circle cx="30" cy="19" r="4.2" fill="#b3202a"/>
    <circle cx="28.6" cy="17.6" r="1.2" fill="#fff" opacity=".6"/></symbol>`;
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${SNO}${STJERNE}${KRISTTORN}</defs></svg>`;

  // Girlander med julekuler øverst på siden
  function girlander() {
    const kuler = [], farger = ["#b3202a", "#c9962b", "#1f6b3a", "#b3202a", "#2a5d9f", "#c9962b", "#b3202a", "#1f6b3a"];
    for (let i = 0; i < 8; i++) {
      const x = 50 + i * 100, y = 26 + (i % 2 ? 0 : 0), h = 14 + (i % 3) * 5;
      kuler.push(`<path d="M${x} ${y}v${h - 6}" stroke="#7a6a3a" stroke-width="1"/><rect x="${x - 3}" y="${y + h - 8}" width="6" height="4" rx="1" fill="#c9962b"/>
        <circle cx="${x}" cy="${y + h + 3}" r="8" fill="${farger[i]}"/><circle cx="${x - 2.6}" cy="${y + h}" r="2.2" fill="#fff" opacity=".45"/>`);
    }
    const nåler = [];
    for (let x = 4; x < 800; x += 9) {
      const y = 12 + 14 * Math.sin((x / 100) * Math.PI) ** 2;
      nåler.push(`<path d="M${x} ${y}l-5 -6M${x} ${y}l5 -6M${x} ${y}l-5 6M${x} ${y}l5 6" stroke="${x % 2 ? "#1f6b3a" : "#2c8a4c"}" stroke-width="2.2" stroke-linecap="round"/>`);
    }
    return `<svg class="ju-girlander" viewBox="0 0 800 70" aria-hidden="true">${nåler.join("")}${kuler.join("")}</svg>`;
  }

  const CSS = `
    @page { size: A4; margin: 12mm 15mm 12mm; }
    * { box-sizing: border-box; }
    :root { --rod: #b3202a; --gronn: #1f6b3a; --gull: #c9962b; --blekk: #1b1b1f; --dempet: #5b5b66; --papir: #fbf8f2;
      --serif: "Iowan Old Style", Charter, "Bitstream Charter", Cambria, Georgia, serif;
      --sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
    html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: var(--sans); font-size: 10pt; line-height: 1.4; color: var(--blekk); background: #fff; }
    .ju-girlander { display: block; width: 100%; height: auto; margin: -3mm 0 0; }
    .ju-topp { display: flex; align-items: flex-end; justify-content: space-between; gap: 6mm; border-bottom: 1.5pt solid var(--rod); padding-bottom: 2.5mm; }
    .ju-merke { font-family: var(--serif); font-size: 11pt; color: var(--rod); letter-spacing: .08em; text-transform: uppercase; font-weight: 600; }
    .ju-fag { font-size: 9.5pt; color: var(--dempet); margin-top: .5mm; }
    h1 { font-family: var(--serif); font-size: 21pt; line-height: 1.1; margin: 1mm 0 0; font-weight: 600; }
    .ju-pynt { position: relative; flex: none; width: 40mm; height: 19mm; }
    .ju-nr { position: absolute; right: 0; top: 0; width: 19mm; height: 19mm; color: var(--gull); }
    .ju-nr svg { width: 100%; height: 100%; }
    .ju-nr span { position: absolute; inset: 0; display: grid; place-items: center; padding-top: 1.2mm; font-family: var(--serif); font-size: 17pt; font-weight: 700; color: #fff; }
    .ju-frist { display: flex; flex-wrap: wrap; gap: 1mm 5mm; font-size: 9pt; color: var(--dempet); margin: 2mm 0 3mm; }
    .ju-frist b { color: var(--blekk); font-weight: 600; }
    .ju-innhold > p { margin: 0 0 1.8mm; text-align: left; hyphens: auto; }
    .ju-innhold em { font-style: italic; }
    sub, sup { font-size: 70%; line-height: 0; }
    figure { margin: 2.5mm 0; padding: 2mm; border: .6pt solid #d9d4c7; border-radius: 2mm; background: #fff; break-inside: avoid; text-align: center; }
    figure svg, figure img { width: auto; max-width: 100%; height: auto; max-height: 64mm; vertical-align: middle; }
    img { max-width: 100%; }
    .jk-to-kol { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; align-items: center; margin: 3mm 0; break-inside: avoid; }
    .jk-to-kol figure, .jk-to-kol .jk-data { margin: 0; }
    .jk-data { margin: 3mm 0; padding: 2mm 4mm 2mm; background: #f2f7f2; border-left: 2.2pt solid var(--gronn); border-radius: 0 2mm 2mm 0; break-inside: avoid; }
    .jk-data h4 { margin: 0 0 1mm; font-family: var(--serif); font-size: 11pt; color: var(--gronn); }
    .jk-data ul { margin: 0; padding-left: 4.5mm; }
    .jk-data li { margin: .6mm 0; }
    .jk-data p { margin: .8mm 0; }
    .jk-spm { margin: 3mm 0; padding: 2.5mm 4mm; background: #fbf0f0; border-left: 2.2pt solid var(--rod); border-radius: 0 2mm 2mm 0; font-weight: 600; break-inside: avoid; }
    .jk-visste { position: relative; margin: 3mm 0 0; padding: 2.5mm 4mm 2.5mm 11mm; border: .8pt dashed var(--gull); border-radius: 2mm; font-size: 9.5pt; background: var(--papir); break-inside: avoid; }
    .jk-visste::before { content: ""; position: absolute; left: 3.5mm; top: 3mm; width: 5mm; height: 5mm;
      background: var(--gull); clip-path: polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }
    .ju-svar { margin-top: 3mm; padding-top: 1mm; break-inside: avoid; }
    .ju-svar.ju-quiz { break-inside: auto; }
    .ju-linje { display: flex; align-items: flex-end; gap: 2mm; margin: 3mm 0 0; font-weight: 600; }
    .ju-linje .ju-felt { flex: 1; border-bottom: .8pt solid var(--blekk); height: 6mm; }
    .ju-linje .ju-kort { flex: 0 0 55mm; }
    .ju-del { margin-top: 2mm; break-inside: avoid; }
    pre.kode { margin: 2mm 0; padding: 2mm 3mm; background: #f5f5f5; border-radius: 1.5mm; font-size: 9pt; line-height: 1.35; break-inside: avoid; }
    .ju-del-tittel { font-weight: 600; }
    .ju-valg { list-style: none; padding: 0; margin: 1.5mm 0 0; }
    .ju-valg li { display: flex; gap: 2.5mm; margin: 1.2mm 0; }
    .ju-valg.ju-to li { margin: .5mm 0; }
    .ju-boks { flex: none; width: 3.8mm; height: 3.8mm; border: .8pt solid var(--blekk); border-radius: .6mm; margin-top: .6mm; }
    .ju-merknad { font-size: 8.5pt; color: var(--dempet); margin: 1mm 0 0; }
    .ju-bunn { display: flex; justify-content: center; align-items: center; gap: 2mm; margin-top: 4mm; font-size: 8pt; color: var(--dempet); break-inside: avoid; }
    .ju-bunn svg { width: 3.4mm; height: 3.4mm; color: #9db4c8; }
    .ju-sno { position: absolute; color: #b9cde0; }
    .ju-losning { break-before: page; }
    .ju-losning > h2 { font-family: var(--serif); font-size: 17pt; color: var(--gronn); margin: 0 0 1mm; border-bottom: 1.5pt solid var(--gronn); padding-bottom: 2mm; }
    .ju-losning h4 { font-family: var(--serif); font-size: 11.5pt; margin: 4mm 0 1mm; color: var(--blekk); break-after: avoid; }
    .ju-losning p, .ju-losning li { margin: 0 0 1.6mm; }
    .ju-losning ul { padding-left: 5mm; margin: 0 0 1.6mm; }
    .jk-likning { text-align: center; margin: 2mm 0 !important; font-family: var(--serif); font-size: 11pt; }
    .jk-svarlinje { margin: 4mm 0 2mm !important; padding: 2.5mm 4mm; background: #f2f7f2; border-left: 2.2pt solid var(--gronn); border-radius: 0 2mm 2mm 0; break-inside: avoid; }
    .jk-merk { font-size: 9pt; color: var(--dempet); }
    @media screen { body { max-width: 180mm; margin: 10mm auto; } }
  `;

  function svarDel(o, i, alle) {
    const tittel = alle.length > 1 ? `<div class="ju-del-tittel">${o.type === "enkeltvalg" ? "Spørsmål" : "Del"} ${o.del}${o.tekst ? ": " + esc(o.tekst) : ""}</div>` : "";
    if (o.type === "tall") {
      return `<div class="ju-del">${tittel}<div class="ju-linje"><span>Svar:</span><span class="ju-felt ju-kort"></span><span>${esc(o.enhet)}</span></div></div>`;
    }
    const alt = o.alternativer.map((a, i) => `<li><span class="ju-boks"></span><span><b>${BOKST[i]}</b> ${esc(a)}</span></li>`).join("");
    if (o.type === "enkeltvalg") return `<div class="ju-del">${tittel}<ul class="ju-valg ju-to">${alt}</ul></div>`;
    if (o.type === "flervalg") {
      return `<div class="ju-del">${tittel}<p class="ju-merknad">Kryss av for alle som er riktige. Hvert galt valg trekker poeng.</p><ul class="ju-valg">${alt}</ul></div>`;
    }
    return `<div class="ju-del">${tittel}<p class="ju-merknad">Sett alternativene i riktig rekkefølge.</p>
      <ul class="ju-valg">${o.alternativer.map((a, i) => `<li><span><b>${BOKST[i]}</b> ${esc(a)}</span></li>`).join("")}</ul>
      <div class="ju-linje"><span>Rekkefølge:</span><span class="ju-felt"></span></div></div>`;
  }

  function side(l, fagnavn, aar, frist) {
    const bilder = (l.bilder || []).map((b) => `<figure><img src="${esc(b)}" alt=""></figure>`).join("");
    // «Visste du at …» flyttes under svarfeltet, så oppgaven og svarfeltet kommer først på arket
    const visste = [];
    // (i quizen blir den stående i teksten, så den ikke havner alene på en egen side)
    const quiz = (l.oppgaver || []).some((o) => o.type === "enkeltvalg");
    // Tips til læreren skal ikke med på arket elevene får
    const innhold = quiz ? (l.innhold || "").replace(/<div class="jk-data jk-laerertips">[\s\S]*?<\/div>/g, "") : (l.innhold || "").replace(/<aside class="jk-visste">[\s\S]*?<\/aside>/g, (m) => { visste.push(m); return ""; });
    const snø = [[3, 1, 6], [11, 11, 4.5], [0, 13, 3.5], [16, 2, 3.5]]
      .map(([x, y, s]) => `<svg class="ju-sno" style="left:${x}mm;top:${y}mm;width:${s}mm;height:${s}mm" aria-hidden="true"><use href="#sno"/></svg>`).join("");
    return `<!doctype html><html lang="nb"><head><meta charset="utf-8">
      <title>Joulekalender ${aar} – ${esc(fagnavn)} – luke ${l.nr}</title><style>${CSS}</style></head><body>
      ${DEFS}
      ${girlander()}
      <header class="ju-topp">
        <div><div class="ju-merke">Joulekalender ${aar}</div><div class="ju-fag">${esc(fagnavn)} · fysikklab.no</div>
          <h1>${l.tittel ? esc(l.tittel) : "Luke " + l.nr}</h1></div>
        <div class="ju-pynt">${snø}<div class="ju-nr" aria-label="Luke ${l.nr}"><svg><use href="#stjerne"/></svg><span>${l.nr}</span></div></div>
      </header>
      <div class="ju-frist"><span>Frist: <b>${esc(frist)}</b></span><span>Læreren leverer klassens svar på <b>fysikklab.no/joulekalender</b></span></div>
      <main class="ju-innhold">${innhold}${bilder}</main>
      ${l.oppgaver && l.oppgaver.length ? `<section class="ju-svar${l.oppgaver.length > 3 ? " ju-quiz" : ""}">
        ${l.oppgaver.map(svarDel).join("")}
        ${l.oppgaver.some((o) => o.type === "tall") ? '<p class="ju-merknad">Husk riktig antall gjeldende siffer.</p>' : ""}
        ${l.oppgaver.some((o) => o.type === "enkeltvalg") ? '<p class="ju-merknad">Kryss av for ett alternativ på hvert spørsmål.</p>' : ""}
      </section>` : ""}
      ${visste.join("")}
      ${l.losning ? `<section class="ju-losning"><h2>Løsningsforslag</h2><div class="ju-merke" style="margin-bottom:2mm">${esc(l.tittel || "Luke " + l.nr)}</div>${l.losning}</section>` : ""}
      <footer class="ju-bunn"><svg aria-hidden="true"><use href="#sno"/></svg><span>Joulekalender ${aar} · ${esc(fagnavn)} · luke ${l.nr} · fysikklab.no/joulekalender</span><svg aria-hidden="true"><use href="#sno"/></svg></footer>
      </body></html>`;
  }

  // ---------- Diplom ----------
  // d = { lagnavn, skole, plass, delt, antall, sum, maks, levert, luker, fagnavn, aar } (levert av luker = lukene klassen leverte). Plassering står bare på diplomet for de tre beste.
  const MEDALJE = { 1: ["#d9a62e", "#f3d57a", "#a8791a"], 2: ["#9aa3ad", "#dfe4ea", "#6f7882"], 3: ["#b06a35", "#e2a676", "#7d4520"] };
  function rosett(plass) {
    const [m, lys, mork] = MEDALJE[plass] || ["#c9962b", "#f0d48a", "#9a7020"];
    const takker = [];
    for (let i = 0; i < 24; i++) {
      const v = (i * Math.PI) / 12, r = i % 2 ? 40 : 46;
      takker.push(`${(50 + r * Math.sin(v)).toFixed(1)},${(50 - r * Math.cos(v)).toFixed(1)}`);
    }
    return `<svg class="jd-rosett" viewBox="0 0 100 130" aria-hidden="true">
      <path d="M30 80 18 128l14-9 8 11 10-46Z" fill="#b3202a"/><path d="M70 80l12 48-14-9-8 11-10-46Z" fill="#8f1a22"/>
      <polygon points="${takker.join(" ")}" fill="${mork}"/>
      <circle cx="50" cy="50" r="36" fill="${m}"/><circle cx="50" cy="50" r="30" fill="none" stroke="${lys}" stroke-width="1.6"/>
      ${MEDALJE[plass] ? `<text x="50" y="62" text-anchor="middle" font-family="Iowan Old Style, Georgia, serif" font-size="34" font-weight="700" fill="#fff">${plass}</text>`
        : `<use href="#stjerne" x="28" y="28" width="44" height="44" style="color:#fff"/>`}
      <ellipse cx="38" cy="32" rx="10" ry="5" fill="#fff" opacity=".25" transform="rotate(-30 38 32)"/></svg>`;
  }
  const DIPLOM_CSS = `
    @page { size: A4 landscape; margin: 0; }
    * { box-sizing: border-box; }
    html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; font-family: var(--sans); color: var(--blekk);
      --rod: #b3202a; --gronn: #1f6b3a; --gull: #c9962b; --blekk: #1b1b1f; --dempet: #5b5b66; --papir: #fbf8f2;
      --serif: "Iowan Old Style", Charter, "Bitstream Charter", Cambria, Georgia, serif;
      --sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
    .jd { position: relative; width: 297mm; height: 210mm; overflow: hidden; background: var(--papir); }
    .jd-ramme { position: absolute; inset: 8mm; border: 2.2pt solid var(--gull); border-radius: 3mm; }
    .jd-ramme::after { content: ""; position: absolute; inset: 1.8mm; border: .7pt solid var(--gull); border-radius: 2mm; }
    .jd .ju-girlander { position: absolute; left: 8mm; right: 8mm; top: 8.5mm; width: calc(100% - 16mm); margin: 0; }
    .jd-hjorne { position: absolute; width: 30mm; height: 20mm; }
    .jd-sno { position: absolute; color: #c5d6e6; }
    .jd-innhold { position: absolute; inset: 34mm 26mm 20mm; padding-bottom: 16mm; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; }
    .jd-merke { font-family: var(--serif); font-size: 13pt; color: var(--rod); letter-spacing: .14em; text-transform: uppercase; font-weight: 600; }
    .jd-tittel { font-family: var(--serif); font-size: 46pt; line-height: 1; font-weight: 600; margin: 2mm 0 0; color: var(--gronn); letter-spacing: .02em; }
    .jd-til { margin: 5mm 0 1mm; font-size: 11pt; color: var(--dempet); }
    .jd-lag { font-family: var(--serif); font-size: 32pt; line-height: 1.1; font-weight: 700; max-width: 210mm; }
    .jd-skole { font-size: 12.5pt; color: var(--dempet); margin-top: 1.5mm; }
    .jd-midt { display: flex; align-items: center; gap: 9mm; margin-top: 5mm; }
    .jd-rosett { width: 30mm; height: 39mm; flex: none; }
    .jd-tekst { max-width: 150mm; text-align: left; font-size: 13pt; line-height: 1.45; }
    .jd-tekst strong { font-family: var(--serif); font-size: 17pt; color: var(--rod); display: block; line-height: 1.2; margin-bottom: 1mm; }
    .jd-bunn { position: absolute; left: 22mm; right: 22mm; bottom: 0; display: flex; justify-content: space-between; align-items: flex-end; font-size: 9.5pt; color: var(--dempet); }
    .jd-sign { width: 62mm; border-top: .8pt solid var(--blekk); padding-top: 1.5mm; text-align: center; }
    @media screen { body { background: #ddd; } .jd { margin: 10mm auto; box-shadow: 0 2mm 8mm rgba(0,0,0,.2); } }
  `;
  function diplom(d) {
    const plass = d.delt ? `delt ${d.plass}. plass` : `${d.plass}. plass`;
    const topp = d.plass <= 3 && d.sum > 0;
    const hoved = d.plass === 1 && topp ? (d.delt ? "Delt vinner!" : "Vinner!")
      : topp ? (plass.charAt(0).toUpperCase() + plass.slice(1)) + "!" : "Takk for innsatsen!";
    const luker = d.luker == null ? null : d.levert === d.luker && d.luker > 1 ? `alle de ${d.luker} lukene` : `${d.levert} av ${d.luker} ${d.luker === 1 ? "luke" : "luker"}`;
    const tekst = topp
      ? `${d.plass === 1 ? "Klassen vant" : "Klassen kom på " + plass + " i"} Joulekalenderen ${d.aar} i ${esc(d.fagnavn)}, blant ${d.antall} klasser, med ${d.sum} av ${d.maks} mulige poeng${luker ? ", og leverte " + luker : ""}.`
      : `Klassen var med i Joulekalenderen ${d.aar} i ${esc(d.fagnavn)} og ${luker ? "leverte " + luker + " med fysikkoppgaver" : "løste fysikkoppgaver"} gjennom desember. Det ga ${d.sum} av ${d.maks} mulige poeng.`;
    const snø = [[20, 150, 7], [262, 40, 6], [255, 160, 8], [40, 50, 5], [275, 120, 4.5], [16, 100, 4]]
      .map(([x, y, s]) => `<svg class="jd-sno" style="left:${x}mm;top:${y}mm;width:${s}mm;height:${s}mm" aria-hidden="true"><use href="#sno"/></svg>`).join("");
    const hjorne = (x, y, snu) => `<svg class="jd-hjorne" style="${x};${y};${snu ? "transform:scaleY(-1)" : ""}" aria-hidden="true"><use href="#kristtorn"/></svg>`;
    return `<!doctype html><html lang="nb"><head><meta charset="utf-8">
      <title>Diplom – ${esc(d.lagnavn)} – Joulekalender ${d.aar} ${esc(d.fagnavn)}</title><style>${DIPLOM_CSS}</style></head><body>
      ${DEFS}
      <div class="jd">
        <div class="jd-ramme"></div>
        ${girlander()}
        ${snø}
        ${hjorne("left:12mm", "bottom:12mm", true)}${hjorne("right:12mm", "bottom:12mm", true)}
        <div class="jd-innhold">
          <div class="jd-merke">Joulekalender ${d.aar} · ${esc(d.fagnavn)}</div>
          <div class="jd-tittel">Diplom</div>
          <div class="jd-til">tildeles</div>
          <div class="jd-lag">${esc(d.lagnavn)}</div>
          ${d.skole ? `<div class="jd-skole">${esc(d.skole)}</div>` : ""}
          <div class="jd-midt">${rosett(topp ? d.plass : 0)}<p class="jd-tekst"><strong>${hoved}</strong>${tekst}</p></div>
          <div class="jd-bunn"><span class="jd-sign">Lærer</span><span>fysikklab.no/joulekalender</span><span class="jd-sign">Dato</span></div>
        </div>
      </div></body></html>`;
  }

  // Lager siden i en usynlig iframe og åpner utskriftsdialogen. Tittelen blir filnavnet når man lagrer som PDF.
  function skrivUt(l, fagnavn, aar, frist) { skriv(side(l, fagnavn, aar, frist)); }
  function skrivUtDiplom(d) { skriv(diplom(d)); }
  function skriv(html) {
    const ramme = document.createElement("iframe");
    ramme.setAttribute("aria-hidden", "true");
    ramme.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    document.body.append(ramme);
    const gammelTittel = document.title;
    ramme.onload = () => {
      const w = ramme.contentWindow;
      const ferdig = () => { document.title = gammelTittel; setTimeout(() => ramme.remove(), 1000); };
      w.addEventListener("afterprint", ferdig);
      setTimeout(() => {
        document.title = w.document.title;   // Chrome bruker tittelen på siden som filnavn
        w.focus(); w.print();
        setTimeout(() => { document.title = gammelTittel; }, 3000);
      }, 250);
    };
    ramme.srcdoc = html;
  }

  window.JK_UTSKRIFT = { skrivUt, side, skrivUtDiplom, diplom };
})();
