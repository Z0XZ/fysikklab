// Rom 1 i «Det låste laboratoriet»: Kontoret til lektor Falk. Åtte gåter: brevet, lappen i to deler, bildene, skuffen, brønnen, vogna, skapet og heisen.
// Rammen rundt er laas.js, tallene er i laas-tall.js, og bildene og feltene (laas-data.js) er laget av bygg/laas.py.
"use strict";
(() => {
  const T = LAAS_TALL, D = LAAS_DATA, rom = D.rom, { G } = T, komma = LAAS.api.komma, HMAKS = 1.8, SKINNER = 1.35, V0 = .4;
  const bild = Object.fromEntries(["vogn", "kasse"].map((n) => { const i = new Image(); i.src = LAAS.api.bilde(n); return [n, i]; }));
  const tall = (st) => { const m = T.maal(st.fro, st.omg.maal || 0); return { ...m, bolt: T.bolt(st.fro, st.omg.bolt || 0, m.masse), bilder: T.bilder(st.fro, st.omg.bilder || 0) }; };
  const F = (st, n) => !!st.f[n], beggeLapper = (st) => F(st, "lapp1") && F(st, "lapp2");

  // ---------- Tekstene ----------
  const BREV = `<p>Til dere som finner dette.</p><p>Døra gikk i lås. Beklager, den er laget for å holde andre ute. Jeg har reist, og maskinen min ligger i deler. Den første delen er i skapet.</p><p>Koden har jeg skrevet på en lapp og revet i to. Den ene halvdelen er i det jeg har på meg når det regner. Den andre ligger der Galilei og Newton står side om side.</p><p>Mål først, tenk så, og skru til slutt.</p><p class="ll-navn">Falk</p>`;
  const BOKER = [
    ["Formler", `<table class="ll-formler"><tbody><tr><td>Fart</td><td><i>v</i> = <i>v</i><sub>0</sub> + <i>at</i></td></tr><tr><td>Strekning</td><td><i>s</i> = <i>v</i><sub>0</sub><i>t</i> + ½<i>at</i>²</td></tr><tr><td>Uten tid</td><td><i>v</i>² − <i>v</i><sub>0</sub>² = 2<i>as</i></td></tr><tr><td>Newtons andre lov</td><td>Σ<i>F</i> = <i>ma</i></td></tr><tr><td>Tyngdekraft</td><td><i>G</i> = <i>mg</i></td></tr><tr><td>Friksjon</td><td><i>R</i> = <i>μN</i></td></tr><tr><td>Arbeid</td><td><i>W</i> = <i>Fs</i> cos <i>α</i></td></tr><tr><td>Kinetisk energi</td><td><i>E</i><sub>k</sub> = ½<i>mv</i>²</td></tr><tr><td>Potensiell energi</td><td><i>E</i><sub>p</sub> = <i>mgh</i></td></tr><tr><td>Effekt</td><td><i>P</i> = <i>W</i>/<i>t</i></td></tr></tbody></table>`, "Alle formlene gjelder. Dere trenger ikke alle."],
    ["Stukeley: Minner om Newton", "<p>15. april 1726 drakk William Stukeley te med Isaac Newton under noen epletrær. Newton var en gammel mann. Han fortalte at han hadde sittet i de samme tankene en gang før, og at det var et eple som falt, som satte dem i gang. Hvorfor faller eplet alltid rett ned mot jorda, og ikke til siden eller oppover?</p>", "Stukeley skrev dette ned selv. Han nevner ikke hvor eplet traff."],
    ["Galilei: Boka fra 1638", "<p>Galilei lot en kule trille i en renne på skrå. For å måle tida brukte han et stort kar med vann. Fra karet rant en tynn stråle ned i et lite glass så lenge kula trillet. Så veide han vannet. Dobbelt så mye vann betydde dobbelt så lang tid.</p>", "Galilei beskriver dette selv, i sin egen bok."],
    ["Newton: Boka fra 1687", "<p><b>Første lov.</b> Når summen av kreftene på en ting er null, ligger den i ro eller fortsetter med samme fart rett fram.</p><p><b>Andre lov.</b> Når summen av kreftene ikke er null, får tingen en akselerasjon: Σ<i>F</i> = <i>ma</i>.</p><p><b>Tredje lov.</b> Når en ting virker på en annen med en kraft, virker den andre tilbake med en like stor kraft i motsatt retning.</p>", "Lovene er skrevet med dagens ord og symboler. Se også på trykkeåret."],
    ["Viviani: Galileis liv", "<p>Vincenzo Viviani var assistenten til Galilei de siste årene av livet hans. I 1654 skrev han livshistorien til læreren sin. Der står det at den unge Galilei slapp kuler av ulik masse fra tårnet i Pisa, mens lærere og studenter så på.</p>", "Dette skulle ha skjedd over seksti år før Viviani skrev det. Ingen andre fra den tida nevner det, og mange historikere tviler."],
    ["Halley: Brev og regnskap", "<p>I 1686 skulle Royal Society trykke den store boka til Newton. Men de hadde brukt opp pengene på en bok om fisk, og den solgte dårlig. Edmond Halley, som var ansatt der, tok regningen for Newtons bok av egen lomme.</p>", "Dette er godt kjent fra Royal Societys egne papirer."],
    ["Kikkerten: Fra 1608", "<p>I oktober 1608 søkte brillemakeren Hans Lipperhey fra Middelburg om patent på et rør med linser som gjorde fjerne ting større. Året etter fikk Galilei høre om røret. Han bygde sitt eget, gjorde det mye bedre og rettet det mot himmelen.</p>", "Myndighetene i Haag behandlet søknaden. Galilei skrev selv at han hadde hørt om røret."],
    ["Rettssaken: Roma 1633", "<p>I juni 1633 måtte Galilei avsverge at jorda beveger seg. Straffen ble husarrest resten av livet. Fem år senere, i 1638, kom den siste boka hans ut i Leiden.</p><p>Mange forteller at han mumlet «og likevel beveger den seg» da han reiste seg.</p>", "Ordene står ikke i papirene fra rettssaken. De ble først trykt i 1757, mer enn hundre år etter."],
  ];

  // ---------- Grafen fra vogna ----------
  // til: hvor langt i tid hver av de to kurvene er tegnet
  const tidFor = (t, slag) => (slag === "rolig" ? SKINNER / V0 : Math.sqrt(2 * SKINNER / t.a));
  function graf(t, til, tittel = "") {
    const X = (q) => 46 + q * 84, Y = (v) => 246 - v * 76; let s = "";
    for (let i = 0; i <= 35; i++) s += `<path d="M${X(i / 10)} ${Y(3)}V${Y(0)}" class="${i % 5 ? "f" : "g"}"/>`; for (let i = 0; i <= 30; i++) s += `<path d="M${X(0)} ${Y(i / 10)}H${X(3.5)}" class="${i % 5 ? "f" : "g"}"/>`;
    for (let i = 0; i <= 7; i++) s += `<text x="${X(i / 2)}" y="262" text-anchor="middle">${komma(i / 2, 1)}</text>`; for (let i = 0; i <= 6; i++) s += `<text x="40" y="${Y(i / 2) + 4}" text-anchor="end">${komma(i / 2, 1)}</text>`;
    s += `<path d="M${X(0)} ${Y(3)}V${Y(0)}H${X(3.5)}" class="a"/><text x="${X(3.5)}" y="277" text-anchor="end">tid (s)</text><text x="8" y="11">fart (m/s)</text>`;
    if (til.rolig) s += `<path d="M${X(0)} ${Y(V0)}H${X(til.rolig)}" class="r"/><text x="${X(2.55)}" y="${Y(V0) - 7}" class="rt">rolig fart</text>`; if (til.fullt) { const q = til.fullt; s += `<path d="M${X(0)} ${Y(0)}L${X(q)} ${Y(t.a * q)}" class="u"/>`; if (q > .6) s += `<text x="${X(q) + 7}" y="${Y(t.a * q) + 4}" class="ut">fullt trekk</text>`; }
    return `<svg class="ll-graf" viewBox="0 0 350 282" role="img" aria-label="${tittel || "Papirstrimmelen: farten til vogna mot tida"}">${s}</svg>`;
  }
  const ferdigTil = (st, t) => ({ rolig: st.m.rolig ? tidFor(t, "rolig") : 0, fullt: st.m.fullt ? tidFor(t, "fullt") : 0 });
  const visGraf = (api) => api.ark(`<h2>Papirstrimmelen</h2>${graf(api.tall, ferdigTil(api.st, api.tall))}<p>Hver liten rute er 0,1 s og 0,1 m/s.</p>`, null, "bred");

  // ---------- Nærbildene ----------
  const styr = (el, html, slag = "") => { const d = document.createElement("div"); d.className = "ll-styr " + slag; d.innerHTML = html; el.append(d); return d; };
  const lapp = (n, api) => { api.sett(n); if (beggeLapper(api.st)) { api.sett("lapp", true); api.lyd("funn"); api.ark(`<h2>Lappen er hel</h2><div class="ll-lapper"><p>Først det dype …</p><p>… så det tunge.</p></div><p>Koden til skapet er altså to tall etter hverandre. Lappen ligger i notatboka.</p>`); } else { api.lyd("papir"); api.ark(`<h2>En halv lapp</h2><div class="ll-lapper"><p>${n === "lapp1" ? "Først det dype …" : "… så det tunge."}</p></div><p>${n === "lapp1" ? "Den er revet av i enden." : "Den er revet av i starten."} Den andre halvdelen må ligge et annet sted.</p>`); } };
  const midt = (f) => [f[0] + f[2] / 2, f[1] + f[3] / 2];

  const naer = {
    frakk: { navn: "Frakken", lag: (el, api) => api.stilleben(el, "frakk", [{ felt: D.frakk.lapp, navn: "Lappen i lomma", tatt: () => F(api.st, "lapp1"), gaa: () => lapp("lapp1", api), tom: ["tom-frakk-lapp", D.tomt.frakk.lapp] }, { felt: [.354, .622, .084, .163], navn: "Den andre lomma", gaa: () => api.si("Lommelo og en gammel bussbillett.") }]) },
    hylle: { navn: "Bokhylla", lag: (el, api) => api.stilleben(el, "hylle", [{ felt: [D.hylle.lapp[0], D.hylle.lapp[1], D.hylle.lapp[2], .078], navn: "Lappen mellom bøkene", tatt: () => F(api.st, "lapp2"), gaa: () => lapp("lapp2", api), tom: ["tom-hylle-lapp", D.tomt.hylle.lapp] },
      ...BOKER.map(([t, tekst, note], i) => ({ felt: D.hylle["bok" + i], navn: t, gaa: () => { api.st.f["bok" + i] = 1; api.lagre(); api.ark(`<h2>${t}</h2>${tekst}<p class="ll-note">${note}</p>`, null, "pergament"); } })), ...[[[0, 0, 1, .078], "Hylla over", "Gamle lærebøker i alle fag. Dere rister i noen av dem, men ingenting faller ut.", true], [[0, .835, 1, .165], "Hyllene under", "Rettebøker og tidsskrifter. De står så tett at det ikke er plass til noe mellom dem."], [[0, .395, .053, .315], "Det løse heftet", "Forsiden sier «Viktig!». Alle sidene er blanke."], [[.797, .43, .05, .28], "Bokstøtta", "En tung vinkel av jern som holder bøkene oppe. Ikke noe mer."]].map(([felt, navn, tekst, under]) => ({ felt, navn, under, gaa: () => api.si(tekst) }))]) },
    skuff: { navn: "Skuffen", lag: (el, api) => api.stilleben(el, "skuff", [{ felt: D.skuff.kule_, navn: "Stålkula", tatt: () => F(api.st, "kule"), gaa: () => { api.sett("kule", true); api.lyd("klang"); api.si("Dere tok stålkula. Den er tung og glatt.", "bra"); }, tom: ["tom-skuff-kule", D.tomt.skuff.kule] },
      { felt: D.skuff.kort, navn: "Kortet", gaa: () => { api.sett("kort"); api.ark(`<h2>Falks kort</h2><p>Tyngdeakselerasjonen her nede er 9,81 m/s². Stål bryr seg nesten ikke om lufta.</p>`, null, "pergament"); } }]) },

    bilder: { navn: "De fire bildene", lag(el, api) {
      const d = document.createElement("div"); d.className = "ll-vegg"; el.append(d); const sv = () => (api.st.m.bryter = api.st.m.bryter || {});
      const tegn = () => { const b = api.tall.bilder, ute = F(api.st, "bilder"); d.innerHTML = `<p class="ll-skilt">En påstand holder når en god kilde støtter den.</p><div class="ll-rammer">${b.map((q, i) => `<div class="ll-ramme${ute && i === 3 ? " ute" : ""}"><div class="ll-bakvegg">${ute && i === 3 && !F(api.st, "nokkel") ? `<button type="button" class="ll-nokkel" aria-label="Nøkkelen bak bildet"><svg viewBox="0 0 40 40">${NOKKEL}</svg></button>` : ""}</div><div class="ll-bildet"><img src="${api.bilde("motiv-" + q)}" alt=""></div><p id="ll-p${i}">${T.PAASTANDER[q].t}</p><div role="group" aria-labelledby="ll-p${i}"><button type="button" class="ll-kn" data-b="${q}" data-v="1" aria-pressed="false">Holder</button><button type="button" class="ll-kn" data-b="${q}" data-v="0" aria-pressed="false">Holder ikke</button></div></div>`).join("")}</div><button type="button" class="ll-kn hoved stor" id="ll-spak">Dra i spaken</button>`; merk(); };
      const merk = () => { d.querySelectorAll("[data-b]").forEach((k) => { k.setAttribute("aria-pressed", String(sv()[k.dataset.b] === +k.dataset.v)); k.disabled = F(api.st, "bilder"); }); d.querySelector("#ll-spak").disabled = F(api.st, "bilder"); };
      d.onclick = (e) => {
        const k = e.target.closest("button"); if (!k) return;
        if (k.dataset.b) { sv()[k.dataset.b] = +k.dataset.v; api.lagre(); merk(); api.lyd("klikk"); return; }
        if (k.classList.contains("ll-nokkel")) { api.sett("nokkel", true); api.lyd("funn"); api.si("Dere tok nøkkelen. Den er liten, omtrent som til en skuff.", "bra"); tegn(); document.getElementById("ll-tilbake").focus(); return; }
        const b = api.tall.bilder; if (b.some((q) => sv()[q] === undefined)) { api.lyd("feil"); api.si("Spaken står fast. Alle fire bryterne må være stilt."); return; }
        if (b.every((q) => !!sv()[q] === T.PAASTANDER[q].holder)) { api.sett("bilder"); api.lyd("laas"); api.si("Klikk! Bildet til høyre svinger ut fra veggen. Det henger noe bak.", "bra"); tegn(); d.querySelector(".ll-nokkel").focus(); return; }
        api.feil("bilder"); api.lyd("feil"); api.st.m.bfeil = (api.st.m.bfeil || 0) + 1;
        if (api.st.m.bfeil < 2) { api.si("Spaken spretter tilbake. Minst én bryter står feil. Etter neste feil byttes to av bildene.", "feil"); api.lagre(); return; }
        api.st.m.bfeil = 0; api.st.omg.bilder = (api.st.omg.bilder || 0) + 1; api.lagre(); api.vis(); tegn(); api.lyd("rumle"); api.si("Spaken spretter tilbake, og to av bildene ruller bort. To andre kommer fram.", "feil");
      };
      tegn(); return {};
    } },

    bronn: { navn: "Brønnen", lag(el, api) {
      const b = api.boks(el, "bronn"), c = document.createElement("canvas"), W = D.bronn, k0 = W.k0, k2 = W.k9, k20 = W.k14; c.className = "ll-over"; b.append(c); const s = styr(el, "", "ll-hjorne");
      // Hvor kula er på bildet når den er d meter under magneten: sett i perspektiv, regnet ut fra tre punkter
      const q = (9 * k0[1] + k20[1] - 10 * k2[1]) / (20 * (k2[1] - k20[1])), P = (d, i) => { const B = (k2[i] * (1 + 2 * q) - k0[i]) / 2; return (k0[i] + B * d) / (1 + q * d); };
      let fase = F(api.st, "kulepaa") ? "henger" : "tom", t0 = 0, klang = false, dybde = 0, opp = 0, tid = api.st.m.tid || 0;
      const knapper = () => { s.innerHTML = fase === "tom" ? (F(api.st, "kule") ? `<p>Strømmen er på, men magneten holder ingenting.</p><button type="button" class="ll-kn hoved" data-k="fest">Fest stålkula på magneten</button>` : `<p>En elektromagnet henger over brønnen. Strømmen er på, men den holder ingenting.</p>`) : `<p>Klokka starter når magneten slipper, og stopper når kula treffer plata på bunnen.</p><div class="ll-rad"><button type="button" class="ll-kn hoved" data-k="slipp"${fase === "henger" ? "" : " disabled"}>Slå av strømmen</button><button type="button" class="ll-kn" data-k="opp"${fase === "nede" ? "" : " disabled"}>Send kula opp igjen</button></div>`; };
      s.onclick = (e) => { const k = e.target.dataset.k; if (k === "fest") { fase = "henger"; api.sett("kulepaa"); api.lyd("klang"); api.si("Kula sitter fast på magneten."); knapper(); s.querySelector("button").focus(); } else if (k === "slipp") { fase = "faller"; t0 = performance.now() / 1000; klang = false; tid = 0; dybde = api.tall.dybde; api.lyd("laas"); api.si("Kula faller …"); knapper(); } else if (k === "opp") { fase = "opp"; opp = 0; api.si("Plata i bunnen løfter kula opp igjen."); knapper(); } };
      knapper();
      const nede = () => { fase = "nede"; const t = api.tall; tid = t.tid; api.st.m.tid = t.tid; api.sett("tid", true); api.si(`Klokka stoppet på ${komma(t.tid, 2)} s.`, "bra"); const fok = s.contains(document.activeElement) || document.activeElement === document.body; knapper(); if (fok) s.querySelector('[data-k="opp"]').focus(); };
      return { maal: () => ({ fase, tid }), tegn(t, dt) {
        const [g, w, h] = api.lerret(c); let d = 0;
        if (fase === "faller") { const u = performance.now() / 1000 - t0; d = Math.min(T.fall(u), dybde); if (u >= T.falltid(dybde) + dybde / 343 && !klang) { klang = true; api.lyd("klang"); nede(); } tid = fase === "faller" ? Math.min(u, T.falltid(dybde)) : tid; } else if (fase === "opp") { opp += dt / 1.1; d = 20 * (1 - Math.min(1, opp)) ** 2; if (opp >= 1) { fase = "henger"; knapper(); s.querySelector("button").focus({ preventScroll: true }); } } else if (fase === "nede") d = 99;
        if (fase !== "tom" && d < 25) {
          g.save(); if (d > .62) { g.beginPath(); for (let i = 0; i < 24; i++) g.lineTo(W["o" + i][0] * w, W["o" + i][1] * h); g.closePath(); g.clip(); }
          const x = P(d, 0) * w, y = P(d, 1) * h, r = (W.r0[0] - k0[0]) * w / (1 + q * d), m = g.createRadialGradient(x - r * .35, y - r * .4, r * .08, x, y, r), lys = 1 / (1 + (Math.max(0, d - .5) / 1.6) ** 2), f = (a) => `rgb(${a.map((v) => Math.round(v * lys)).join(" ")})`;
          m.addColorStop(0, f([250, 246, 238])); m.addColorStop(.35, f([150, 150, 152])); m.addColorStop(.8, f([58, 58, 62])); m.addColorStop(1, f([30, 30, 34])); g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
        }
        const [fx, fy, fb, fh] = W.tid; g.fillStyle = "#ffb347"; g.font = `700 ${fh * h * .86}px ui-monospace, Menlo, Consolas, monospace`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(komma(tid, 2) + " s", (fx + fb / 2) * w, (fy + fh * .54) * h);
      } };
    } },

    vogn: { navn: "Vogna", lag(el, api) {
      const b = api.boks(el, "bane", "bunn"), c = document.createElement("canvas"), W = D.bane, S = D.vogn, m1 = W.meter[0] - W.vogn[0]; c.className = "ll-over"; b.append(c); const p = document.createElement("div"); p.className = "ll-strimmel"; el.append(p);
      const s = styr(el, `<p>Ei kasse er boltet til vogna. Motoren drar i vogna gjennom ei fjærvekt, og en penn tegner farten på en strimmel. Vogna veier nesten ingenting.</p><div class="ll-rad"><button type="button" class="ll-kn hoved" data-k="rolig">Rolig fart</button><button type="button" class="ll-kn hoved" data-k="fullt">Fullt trekk</button><button type="button" class="ll-kn" data-k="graf">Stor graf</button></div>`, "ll-oppe");
      let slag = null, u = 0, x = 0, vent = 0, vist = "", sist = 0; const krefter = () => (slag === "rolig" ? api.tall.friksjon : slag === "fullt" ? api.tall.trekk : 0), til = () => { const q = ferdigTil(api.st, api.tall); if (slag) q[slag] = Math.min(u, tidFor(api.tall, slag)); return q; };
      const strimmel = () => { const n = graf(api.tall, til()); if (n !== vist) { vist = n; p.innerHTML = n; } }, laas = () => s.querySelectorAll('[data-k="rolig"], [data-k="fullt"]').forEach((k) => { k.disabled = !!slag || x > 0; });
      s.onclick = (e) => { const k = e.target.dataset.k; if (k === "graf") { visGraf(api); return; } if (!k || slag || x > 0) return; slag = k; u = 0; api.lyd("rumle"); api.si(k === "rolig" ? "Motoren holder farten jevn …" : "Motoren drar alt den kan …"); laas(); };
      strimmel();
      return { vis: strimmel, maal: () => ({ slag, x }), tegn(t, dt) {
        if (slag) { u += dt; x = Math.min(SKINNER, slag === "rolig" ? V0 * u : .5 * api.tall.a * u * u); strimmel(); if (x >= SKINNER) { const k = slag, kraft = krefter(); api.st.m[k] = 1; slag = null; vent = 1.6; api.lyd("dunk"); api.rist(); const begge = api.st.m.rolig && api.st.m.fullt; if (begge && !F(api.st, "kassefri")) { api.st.f.kassefri = 1; } if (begge) api.sett("vogn", true); else { api.lagre(); api.vis(); } api.si(`Fjærvekta viste ${kraft} N hele veien.${begge ? " Boltene som holder kassa, løsner." : ""}`, "bra"); } } else if (vent > 0) vent -= dt; else if (x > 0) { x = Math.max(0, x - 1.6 * dt); if (x === 0) laas(); }
        const [g, w, h] = api.lerret(c), vx = (W.vogn[0] + x * m1) * w, skala = m1 / (S.meter[0] - S.midt[0]) / 2 * w, bh = skala * S.str[1] / S.str[0];   // skala: bredden av vognbildet på skjermen. S.meter er en halv meter fra midten
        g.strokeStyle = "#c9a56b"; g.lineWidth = Math.max(1.5, w * .0032); g.beginPath(); g.moveTo((W.snor[0] + x * m1) * w, W.snor[1] * h); g.lineTo(W.motor[0] * w, W.motor[1] * h); g.stroke();
        if (bild.vogn.complete && bild.vogn.naturalWidth) g.drawImage(bild.vogn, vx - S.midt[0] * skala, W.vogn[1] * h - S.midt[1] * bh, skala, bh);
        // Fjærvekta vist stort over vogna
        const fx = vx + .56 * m1 * w, fy = W.snor[1] * h, B = w * .085, H = w * .036, kraft = slag ? krefter() : vent > 0 ? sist : 0; if (slag) sist = kraft;
        g.fillStyle = "#1d150c"; g.strokeStyle = "#e3b566"; g.lineWidth = 2; g.beginPath(); g.roundRect(fx - B / 2, fy - H * 2.1, B, H, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(fx, fy - H * 1.1); g.lineTo(fx, fy - H * .35); g.stroke(); g.fillStyle = "#ffe9c2"; g.font = `700 ${H * .66}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${kraft} N`, fx, fy - H * 1.57);
      } };
    } },

    skap: { navn: "Skapet", lag(el, api) {
      if (F(api.st, "apent")) return aapent(el, api);
      const b = api.boks(el, "skap"), W = D.skap, st = api.st; st.m.kode = st.m.kode || [0, 0, 0, 0]; const d = document.createElement("div"); b.append(d);
      d.innerHTML = [0, 1, 2, 3].map((i) => { const f = W["hjul" + i]; return `<button type="button" class="ll-pil" tabindex="-1" aria-hidden="true" data-i="${i}" data-d="1" style="left:${f[0] * 100}%;width:${f[2] * 100}%;top:${(f[1] - .085) * 100}%">▲</button><div class="ll-hjul" role="spinbutton" tabindex="0" aria-label="Tallhjul ${i + 1} av 4" aria-valuemin="0" aria-valuemax="9" data-i="${i}" style="${api.plass(f)}"></div><button type="button" class="ll-pil" tabindex="-1" aria-hidden="true" data-i="${i}" data-d="-1" style="left:${f[0] * 100}%;width:${f[2] * 100}%;top:${(f[1] + f[3] + .012) * 100}%">▼</button>`; }).join("") + `<button type="button" class="ll-felt ll-ratt" id="ll-ratt" style="${api.plass(W.ratt)}" aria-label="Drei på rattet"><span>Drei på rattet</span></button>`;
      styr(el, "<p>Skapet har fire tallhjul. Still dem med pilene, og drei på rattet.</p>", "ll-hjorne ll-smal");
      const hjul = [...d.querySelectorAll(".ll-hjul")], sett = (i, v) => { st.m.kode[i] = (v + 10) % 10; api.lagre(); api.lyd("klikk"); merk(); }, merk = () => hjul.forEach((q, i) => { q.textContent = st.m.kode[i]; q.setAttribute("aria-valuenow", st.m.kode[i]); });
      d.addEventListener("click", (e) => { const k = e.target.closest("button"); if (!k) return; if (k.dataset.d) { sett(+k.dataset.i, st.m.kode[k.dataset.i] + +k.dataset.d); hjul[k.dataset.i].focus({ preventScroll: true }); } else proev(); });
      d.addEventListener("wheel", (e) => { const k = e.target.closest(".ll-hjul"); if (k) { e.preventDefault(); if (Math.abs(e.deltaY) > 3) sett(+k.dataset.i, st.m.kode[k.dataset.i] + (e.deltaY > 0 ? -1 : 1)); } }, { passive: false });
      d.addEventListener("keydown", (e) => { const k = e.target.closest(".ll-hjul"); if (!k) return; const i = +k.dataset.i; if (e.key === "ArrowUp") sett(i, st.m.kode[i] + 1); else if (e.key === "ArrowDown") sett(i, st.m.kode[i] - 1); else if (e.key === "ArrowLeft" || e.key === "ArrowRight") hjul[api.klem(i + (e.key === "ArrowRight" ? 1 : -1), 0, 3)].focus(); else if (/^\d$/.test(e.key)) { sett(i, +e.key); if (i < 3) hjul[i + 1].focus(); } else if (e.key === "Enter") proev(); else return; e.preventDefault(); });
      function proev() {
        if (st.m.kode.join("") === api.tall.kode) { api.lyd("laas"); api.sett("apent", true); api.naer("skap"); api.si("Klonk! Døra til skapet går opp.", "bra"); return; }
        api.feil("kode"); st.m.kfeil = (st.m.kfeil || 0) + 1; api.lyd("feil"); document.getElementById("ll-ratt").animate([0, 16, -10, 0].map((r) => ({ transform: `rotate(${r}deg)` })), 300); const igjen = 3 - st.m.kfeil;
        if (igjen > 0) { api.lagre(); api.si(`Rattet slår tilbake. Feil kode. ${igjen === 1 ? "Ett forsøk" : "To forsøk"} igjen før låsen nullstiller seg.`, "feil"); return; }
        st.m = { ...st.m, kfeil: 0, tid: 0, rolig: 0, fullt: 0, kode: [0, 0, 0, 0] }; st.omg.maal = (st.omg.maal || 0) + 1; api.lagre(); api.vis(); merk(); api.lyd("rumle"); api.rist();
        api.ark("<h2>Låsen nullstiller seg</h2><p>Det rumler i veggene. Ny sand renner i kassa på vogna, og plata nede i brønnen flytter seg.</p><p>De gamle målingene gjelder ikke lenger. Mål på nytt.</p>"); api.si("Dybden og massen er endret. Mål begge på nytt.", "feil");
      }
      merk(); return {};
    } },

    heis: { navn: "Heisen", lag(el, api) {
      const b = api.boks(el, "heis", "venstre"), c = document.createElement("canvas"), W = D.heis, K = D.kasse, m1 = W.plate[1] - W.meter[1], st = api.st; b.classList.add("ll-heisboks"); c.className = "ll-over"; b.append(c); const s = styr(el, "", "ll-side");
      let h = 0, faller = false, v = 0, ned = 0, stopp = 0;
      const panel = () => { const q = api.tall.bolt; s.innerHTML = `<div class="ll-merkelapp"><p>Bolten går ut ved ${q.E} J.</p><p>Over ${q.maks} J knekker den.</p></div><p>Plata i gulvet er koblet til bolten i døra. All energien fra kassa går til bolten.</p><label for="ll-h">Høyden over plata: <output id="ll-hv">0,00</output> m</label><input type="range" id="ll-h" min="0" max="${HMAKS}" step="0.01" value="${h}"><div class="ll-rad"><button type="button" class="ll-kn liten" data-d="-0.1">− 10 cm</button><button type="button" class="ll-kn liten" data-d="-0.01">− 1 cm</button><button type="button" class="ll-kn liten" data-d="0.01">+ 1 cm</button><button type="button" class="ll-kn liten" data-d="0.1">+ 10 cm</button></div><button type="button" class="ll-kn hoved stor" data-k="slipp">Slipp kassa</button>`; s.querySelector("input").oninput = (e) => { sett(+e.target.value); }; vis(); };
      const vis = () => { s.querySelector("#ll-hv").textContent = komma(h, 2); s.querySelector("input").value = h; }, sett = (x) => { if (faller) return; const n = Math.round(api.klem(x, 0, HMAKS) * 100) / 100; if (n !== h) api.lyd("sveiv"); h = n; vis(); };
      s.onclick = (e) => { const k = e.target.dataset; if (k.d) sett(h + +k.d); else if (k.k === "slipp" && !faller) { if (h < .05) { api.si("Kassa står nesten på plata. Sveiv den opp først."); return; } faller = true; ned = h; v = 0; api.si("Kassa faller …"); s.querySelectorAll("button, input").forEach((q) => { q.disabled = true; }); } };
      panel();
      const treff = () => {
        const u = T.slipp(ned, api.tall.masse, api.tall.bolt); api.lyd("dunk"); api.rist(); faller = false; h = 0;
        if (u === "aapen") { api.sett("dor", true); api.lyd("laas"); stopp = 1.1; api.si("Bolten går ut med et smell. Døra er åpen!", "bra"); return; }
        api.feil("bolt"); st.m.hfeil = (st.m.hfeil || 0) + (u === "mye" ? 2 : 1); let t = "Bolten gikk et stykke ut, men gled tilbake. Kassa traff med for lite energi.";
        if (st.m.hfeil >= 2) { st.m.hfeil = 0; st.omg.bolt = (st.omg.bolt || 0) + 1; t = u === "mye" ? "Krakk! Kassa traff med for mye energi, og bolten knakk. En ny bolt glir på plass, med et annet tall på." : "Igjen for lite energi, og nå satte bolten seg fast. En ny bolt glir på plass, med et annet tall på."; }
        api.lagre(); api.vis(); panel(); api.si(t, "feil"); s.querySelector("input").focus({ preventScroll: true });
      };
      return { maal: () => ({ h, faller }), tegn(t, dt) {
        if (faller) { v += G * dt; h = Math.max(0, h - v * dt); vis(); if (h === 0) treff(); } if (stopp > 0) { stopp -= dt; if (stopp <= 0) { api.lukk(); api.si("Døra står åpen. Gå gjennom.", "bra"); return; } }
        const [g, w, hh] = api.lerret(c), b_ = .76 * m1 * hh, x = W.plate[0] * w, y = (W.plate[1] - h * m1) * hh, topp = y - (K.bunn[1] - K.topp[1]) * b_; g.strokeStyle = "#b08a4f"; g.lineWidth = Math.max(2, w * .008); g.beginPath(); g.moveTo(x, W.tau[1] * hh); g.lineTo(x, topp + 3); g.stroke();
        if (bild.kasse.complete && bild.kasse.naturalWidth) g.drawImage(bild.kasse, x - b_ / 2, y - K.bunn[1] * b_, b_, b_); g.strokeStyle = "#ff5a3c"; g.lineWidth = 2; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(x + b_ * .3, y); g.lineTo((W.stav[0] + .02) * w, y); g.stroke(); g.setLineDash([]);
      } };
    } },
  };
  // Skapet når det er åpnet
  function aapent(el, api) {
    const ting = (n, flagg, navn, tekst, etter) => ({ felt: D["skap-aapent"][n], navn, tatt: () => F(api.st, flagg), gaa: () => { api.sett(flagg); api.lyd("funn"); api.si(tekst, "bra"); if (etter) etter(); }, tom: ["tom-skap-" + n, D.tomt.skap[n]] });
    return api.stilleben(el, "skap-aapent", [ting("hjul", "hjul", "Svinghjulet", "Et svinghjul av messing. Dette må være den første delen av Falks maskin."), ting("sveiv", "sveiv", "Sveiva", "Ei sveiv. Noe i rommet mangler ei sveiv."), ting("lapp", "merkelapp", "Merkelappen", "Merkelappen gjelder bolten i døra.", () => { const q = api.tall.bolt; api.ark(`<h2>Merkelappen</h2><p>Bolten i døra går ut ved ${q.E} J.</p><p>Over ${q.maks} J knekker den.</p>`, null, "pergament"); })]);
  }

  // ---------- Sekken ----------
  const s = 'fill="none" stroke="#e3b566" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"', NOKKEL = `<g ${s}><circle cx="12" cy="20" r="7"/><path d="M19 20H35V27M29 20V25"/></g>`;
  const ting = [
    { id: "lapp", navn: "Lapp", naar: (st) => F(st, "lapp1") || F(st, "lapp2"), ikon: `<path d="M8 6H32V28L27 34H8Z" fill="#f3e8cd"/><path d="M12 14H27M12 20H27M12 26H21" stroke="#7a6136" stroke-width="2"/>` },
    { id: "nokkel", navn: "Nøkkel", naar: (st) => F(st, "nokkel") && !F(st, "skuff"), ikon: NOKKEL },
    { id: "kule", navn: "Stålkule", naar: (st) => F(st, "kule") && !F(st, "kulepaa"), ikon: '<circle cx="20" cy="20" r="13" fill="#8c8f96"/><circle cx="15.5" cy="15" r="4" fill="#eef1f5"/>' },
    { id: "hjul", navn: "Svinghjul", naar: (st) => F(st, "hjul"), ikon: `<g ${s}><circle cx="20" cy="20" r="14"/><circle cx="20" cy="20" r="2"/><path d="M20 6V34M8 13L32 27M8 27L32 13"/></g>` },
    { id: "sveiv", navn: "Sveiv", naar: (st) => F(st, "sveiv") && !F(st, "sveivpaa"), ikon: `<path d="M7 30H27V12" ${s}/><circle cx="27" cy="9" r="4" fill="#b9772f"/>` },
  ];

  // ---------- Det som bare er til å lete i ----------
  // id: [navn, hvor man går, teksten, mer]. Nodene heter som i laas3d.py. Tre av tingene skjuler en smålapp fra Falk. De hjelper, men trengs ikke, og hjørnet av dem er synlig i 3D
  const SMAA = {
    smaa1: "Kassa ble altfor tung da jeg regnet i går. Jeg hadde glemt at noe av trekket går med til friksjonen.",
    smaa2: "Klokka ved brønnen er god nok. Brønnen er alltid et helt antall meter dyp, så jeg runder av til slutt.",
    smaa3: "Samme energi og lettere kasse: Da må den slippes fra større høyde. Finn massen først, og sveiv etterpå.",
  };
  const smaa = (n, foerst, etter) => (a) => { if (F(a.st, n)) { a.si(etter); return; } a.sett(n); a.lyd("funn"); a.si(`${foerst} Den er festet i notatboka.`, "bra"); a.ark(`<h2>En smålapp fra Falk</h2><p>${foerst}</p><p>«${SMAA[n]}»</p>`, null, "pergament"); };
  const ut = (...m) => ({ slag: "nykk", ut: m }), PYNT = {
    bord: ["Skrivebordet", [-.3, .2], "Blekkflekker og merker etter kaffekopper. Dere kjenner under bordplata også. Ingenting.", { lag: 0, bokser: [[-1.17, .64, .775, .69, 1.46, .83], [-1.13, .70, 0, .65, 1.46, .775]] }],
    lampe: ["Skrivebordslampa", [-.8, .2], "Dere løfter på foten. Ingenting under."],
    bordbok: ["Bøkene på bordet", [.25, .2], "Karakterbøker fra lenge før dere begynte på skolen. Dere legger dem tilbake.", { roer: ut(0, 0, .03) }],
    skuff_v1: ["Øverste skuff til venstre", [-.85, -.2], "Penner, binders og en linjal som er brukket på midten.", { roer: ut(0, -.05, 0) }],
    skuff_v2: ["Midterste skuff til venstre", [-.85, -.2], "Tom. Noen har skrapt «mål først» i bunnen med en spiker.", { roer: ut(0, -.05, 0) }],
    skuff_v3: ["Nederste skuff til venstre", [-.85, -.25], smaa("smaa2", "En lapp sitter i klem i skuffen.", "Bare tomme konvolutter igjen i skuffen."), { ekstra: ["smaa2"], roer: ut(0, -.05, 0) }],
    skuff_h2: ["Midterste skuff til høyre", [.4, -.2], "En pose drops som har grodd sammen til én stor drops. Dere lar den ligge.", { lag: 3, roer: ut(0, -.05, 0) }],
    skuff_h3: ["Nederste skuff til høyre", [.4, -.2], "Et nøste med hyssing og noen lyspærer som er gått.", { lag: 3, roer: ut(0, -.05, 0) }],
    globus: ["Globusen", [-1.5, .2], "Dere snurrer på globusen. Den knirker, men det er ingenting gjemt i den.", { ekstra: ["globuskule"], roer: { slag: "snurr", noder: ["globuskule"] } }],
    taklampe1: ["Taklampa", [-.1, -1.6], "Den henger for høyt til at dere når den. Det ligger ingenting i skjermen."],
    stav: ["Målestaven", [3.3, -.2], "Staven viser høyden over plata i gulvet, i meter.", { lag: 3 }],
    taklampe2: ["Lampa over teppet", [-.1, -2.4], "Pæra surrer litt. Ellers er det en helt vanlig lampe."],
    teppe: ["Teppet", [.1, -1.75], "Dere løfter på teppet. Under er det støv og gulvplanker.", { bokser: [], lapp: [.1, -3.15, .1] }],
    tavle: ["Tavla", [.15, -3.75], "Falk har tegnet en maskin: et stort hjul med seks eiker, ei reim, et lite hjul og en boks. Tegningen har ingen tall."],
    skjenk: ["Skjenken", [.15, -4.3], "Dere kjenner bak og under. Bare hybelkaniner.", { lag: 0, bokser: [[-.65, -5.58, 0, .95, -5.11, .82], [-.7, -5.58, .82, 1, -5.08, .86]] }],
    skjenk1: ["Venstre dør i skjenken", [.68, -4.2], "Kopper og en kaffekanne. Dere ser oppi kanna. Den er tom.", { roer: ut(0, .04, 0) }],
    skjenk2: ["Midterste dør i skjenken", [.15, -4.2], "Ei kasse med kritt, sortert etter lengde.", { roer: ut(0, .04, 0) }],
    skjenk3: ["Høyre dør i skjenken", [-.38, -4.2], "Tre pakker kjeks. Den ene er åpnet, og det er lenge siden.", { roer: ut(0, .04, 0) }],
    smaaglobus: ["Den lille globusen", [.7, -4.4], "Den snurrer lettere enn den store. Dere finner Norge, men ingen spor etter Falk.", { ekstra: ["smaakule"], roer: { slag: "snurr", noder: ["smaakule"] } }],
    flasker: ["Flaskene", [.1, -4.4], "Tre tomme flasker. Blåser dere over tuten, gir de hver sin tone.", { roer: { slag: "vugg" } }],
    skjenkbok: ["Bøkene på skjenken", [-.42, -4.4], "Fire kokebøker. Falk har rettet «1 kg» til «masse: 1 kg» på alle sidene.", { roer: ut(0, 0, .03) }],
    paraply: ["Paraplyene", [1.4, -4.4], "To paraplyer. Dere åpner begge. Ingenting faller ut.", { roer: { slag: "vugg" } }],
    stol: ["Lenestolen", [2.3, -3.9], smaa("smaa1", "Dere løfter på puta. Under den ligger en krøllete lapp.", "Stolen er god å sitte i, men det er ikke mer under puta."), { ekstra: ["smaa1"] }],
    kasse1: ["Den store trekassa", [-3.2, -4.2], "Den øverste kassa står i veien. Gjennom sprekken ser dere bare treull."],
    kasse2: ["Den øverste trekassa", [-3.2, -4.2], "Treull. Dere leter helt til bunns, og finner mer treull.", { roer: ut(0, 0, .03) }],
    kasse3: ["Den lille trekassa", [-2.65, -4.2], smaa("smaa3", "En lapp er klemt fast under lokket.", "Under lokket er det bare treull."), { ekstra: ["smaa3"], roer: ut(0, 0, .03) }],
  };
  const pyntfelt = Object.entries(PYNT).map(([id, [navn, , tekst, q = {}]]) => ({ id, navn, pynt: true, felt: D.steder[id][1], vegg: D.steder[id][0], lag: q.lag === undefined ? 1 : q.lag, gaa: (a) => (typeof tekst === "function" ? tekst(a) : a.si(tekst)) }));
  const pyntsteder = Object.fromEntries(Object.entries(PYNT).map(([id, [, staa, , q = {}]]) => [id, { noder: [id, ...(q.ekstra || [])], staa, se: D.steder[id][2], ...(q.bokser && { bokser: q.bokser }), ...(q.lapp && { lapp: q.lapp }), ...(q.roer && { roer: q.roer }) }]));

  // ---------- Rommet ----------
  const aapneSkuff = (api) => { if (F(api.st, "skuff")) { api.naer("skuff"); return; } if (!F(api.st, "nokkel")) { api.lyd("feil"); api.si("Denne skuffen er låst. Den har et lite nøkkelhull."); return; } api.sett("skuff"); api.lyd("laas"); api.naer("skuff"); api.si("Nøkkelen passer. Skuffen glir opp.", "bra"); };
  const heis = (api) => {
    const st = api.st; if (F(st, "dor")) { api.si("Bolten er ute, og døra er åpen."); return; }
    if (!F(st, "sveiv") && !F(st, "sveivpaa")) { api.si("Ei talje med krok, og ei plate i gulvet som er koblet til bolten i døra. Sveiva til taljen mangler."); return; }
    if (!F(st, "kassefri")) { api.si("Sveiva passer. Kassa på vogna kunne hengt i kroken, men den er boltet fast. Boltene løsner når motoren har kjørt begge måtene."); return; }
    api.sett("sveivpaa"); api.naer("heis"); api.si("Kassa henger i kroken, og sveiva sitter i taljen.");
  };
  const viktig = [
    { id: "hylle", navn: "Bokhylla", felt: [rom.hylle[0] + .004, .305, .172, .23], gaa: (a) => a.naer("hylle") },
    { id: "bronn", navn: "Brønnen", felt: [.052, .44, .262, .43], lag: 3, gaa: (a) => a.naer("bronn") },
    { id: "frakk", navn: "Frakken", felt: D.bak.frakk, vegg: 1, gaa: (a) => a.naer("frakk") },
    { id: "bilder", navn: "De fire bildene", felt: rom.bilder, gaa: (a) => a.naer("bilder") },
    { id: "brev", navn: "Brevet", felt: [rom.brev[0] - .006, rom.brev[1] - .012, rom.brev[2] + .012, rom.brev[3] + .02], gaa: (a) => { const ny = a.sett("brev"); a.ark(BREV, () => { if (ny) a.si("Brevet er skrevet inn i notatboka. Hva har man på seg når det regner?"); }, "pergament"); } },
    { id: "skuff", navn: "Øverste skuff til høyre", felt: rom.skuff, gaa: aapneSkuff },
    { id: "ur", navn: "Klokka", felt: D.bak.ur, vegg: 1, gaa: (a) => { a.sett("ur"); a.si("Klokka har stoppet. Den står på 16.38."); } },
    { id: "skap", navn: "Skapet", felt: rom.skap, gaa: (a) => a.naer("skap") },
    { id: "dor", navn: "Døra", felt: [rom.dor[0], rom.dor[1], .086, rom.dor[3]], gaa: (a) => { if (F(a.st, "dor")) { a.lyd("laas"); a.slutt(); } else { a.lyd("feil"); a.si("Døra er låst med en tung bolt. En arm går fra bolten til ei plate i gulvet, under taljen."); } } },
    { id: "heis", navn: "Taljen", felt: [.822, rom.heis[1], .075, .648], gaa: heis },
    { id: "vogn", navn: "Vogna", felt: rom.vogn, gaa: (a) => { if (F(a.st, "sveivpaa")) a.si("Vogna er tom. Kassa henger i taljen."); else a.naer("vogn"); } },
  ];

  // ---------- Rommet i 3D ----------
  // Meter, x mot høyre og y inn mot skrivebordet. staa: hvor man går når tingen er valgt, se: punktet man ser mot, noder: det som lyser opp (navnene i laas3d.py)
  const bx = -2.5, by = -.12, tre = {
    start: [.1, -3.65, 0], gulv: [-3.8, -5.35, 3.8, 1.45],
    hinder: [[-3.85, 1.3, -2.25, 1.8], [-1.72, 1.28, .3], [bx, by, .72], [-1.73, -.72, -1.27, -.32], [-1.2, .62, .72, 1.6], [1.2, .9, 2.04, 1.8], [.38, -1, 1.55, -.45], [2.88, -.92, 3.25, -.52], [2.9, .35, .27], [3.35, .6, 3.5, .7], [-.72, -5.6, 1.02, -5.05], [2.6, -5.3, 3.6, -4.2], [-3.85, -5.6, -2.45, -4.9], [1.4, -5.36, .14]],
    stenger: [],   // bokser man ikke kan se gjennom, men som ikke er noe å klikke på
    matter: { teppe: [-1.25, -4.1, 1.45, -2.2] },   // ligger på gulvet: man går på dem, og ser på dem første gang
    steder: {
      ...pyntsteder,
      hylle: { noder: ["hylle", "lapp2"], staa: [-3.0, .85], se: [-3.05, 1.5, 1.5], bokser: [[-3.85, 1.34, 0, -2.25, 1.7, 2.26]] },
      bronn: { noder: ["bronn", "kule"], staa: [-2.0, -1.45], se: [-2.4, -.1, .75], lapp: [bx, by, 1.68], bokser: [[bx - .7, by - .7, 0, bx + .7, by + .7, .52], [bx - .72, by - .06, 0, bx - .6, by + .06, 1.55], [bx + .6, by - .06, 0, bx + .72, by + .06, 1.55], [bx - .8, by - .06, 1.5, bx + .8, by + .06, 1.65], [bx - .12, by - .12, 1.1, bx + .12, by + .12, 1.5], [-1.72, -.71, 0, -1.28, -.33, .84]] },
      bilder: { noder: ["bilder", "bilde4", "bilde4_ut"], staa: [-.1, .35], se: [-.05, 1.65, 1.72], bokser: [[-1.12, 1.58, 1.33, 1.12, 1.72, 2.08]] },
      brev: { noder: ["brev"], staa: [-.3, .35], se: [-.26, .89, .83], lapp: [-.26, 1.0, .9], bokser: [[-.45, .66, .80, -.07, 1.12, .88]] },
      skuff: { noder: ["skuff", "skuff_ut"], staa: [.4, -.25], se: [.40, .69, .72], bokser: [[.17, .60, .54, .63, .70, .75]] },
      skap: { noder: ["skapkropp", "skapdor", "skapdor_ut", "hjul", "sveiv", "merkelapp"], staa: [1.6, .15], se: [1.62, 1.0, .66], bokser: [[1.2, .88, 0, 2.04, 1.6, 1.14]] },
      dor: { noder: ["dor", "dor_ut", "karm"], staa: [2.3, -.15], se: [2.75, 1.6, 1.2], bokser: [[2.28, 1.5, 0, 3.44, 1.75, 2.24]] },
      heis: { noder: ["heis", "krok", "kasseheis"], staa: [2.1, -1.55], se: [2.95, .6, 1.2], lapp: [2.95, .35, 1.75], bokser: [[2.6, .06, 0, 3.2, .64, .12], [2.78, .22, .1, 3.04, .48, 2.8], [3.8, .2, .8, 4.05, .5, 1.25]] },
      vogn: { noder: ["vogn", "vogn_tom", "last", "skinner", "snor"], staa: [1.3, -1.95], se: [1.4, -.72, .42], lapp: [1.2, -.72, .8], bokser: [[.4, -1, 0, 1.2, -.44, .76], [.28, -1.04, 0, 3.05, -.4, .1], [1.2, -.78, .16, 2.95, -.66, .3], [2.9, -.92, 0, 3.25, -.52, .38]] },
      frakk: { noder: ["frakk", "lapp1"], staa: [1.9, -4.05], se: [1.9, -5.45, 1.42], bokser: [[1.58, -5.62, .8, 2.22, -5.38, 2.05]] },
      ur: { noder: ["ur"], staa: [-1.5, -4.05], se: [-1.55, -5.5, 1.9], bokser: [[-1.82, -5.62, 1.42, -1.28, -5.42, 2.4]] },
    },
    // Det som svinger eller glir når det åpnes. straks: skjer mens nærbildet dekker rommet
    aapner: { skuff: { til: "skuff_ut", flytt: [0, -.36], tid: .5 }, bilde4: { til: "bilde4_ut", vinkel: -62, straks: true }, skapdor: { til: "skapdor_ut", vinkel: -108, straks: true }, dor: { til: "dor_ut", vinkel: 68, tid: 1.3 } },
    vis: (st, t) => { const s = [], b = (n, ja) => { if (!ja) s.push(n); }, tom = F(st, "sveivpaa"); b("lapp1", !F(st, "lapp1")); b("lapp2", !F(st, "lapp2")); b("kule", F(st, "kulepaa")); b("vogn", !tom); b("last", !tom); b("vogn_tom", tom); b("kasseheis", tom); b("krok", !tom); b("hjul", F(st, "apent") && !F(st, "hjul")); b("sveiv", F(st, "apent") && !F(st, "sveiv")); b("merkelapp", F(st, "apent") && !F(st, "merkelapp")); for (const n of Object.keys(SMAA)) b(n, !F(st, n)); return { skjult: s, motiv: t.bilder, aapne: { skuff: F(st, "skuff"), bilde4: F(st, "bilder"), skapdor: F(st, "apent"), dor: F(st, "dor") } }; },
  };

  // Tab går rundt i rommet med klokka fra skrivebordet, så rekkefølgen ikke røper hva som er viktig
  const rundt = (q) => { const [x, y] = tre.steder[q.id].se, a = Math.atan2(x + .3, y + 1.9); return a < 0 ? a + 2 * Math.PI : a; }, felt = [...viktig, ...pyntfelt].sort((a, b) => rundt(a) - rundt(b));

  LAAS.rom({
    id: "kontoret", navn: "Kontoret", inn: "Gå inn på kontoret", neste: "tavlerommet", vegger: [{ bilde: "rom", alt: "Kontoret til lektor Falk: bokhylle, brønn med elektromagnet, fire bilder, skrivebord, skap, dør, talje og ei vogn på skinner." }, { bilde: "bak", alt: "Den andre veggen i kontoret: en frakk på knagg, ei krittavle, en skjenk, en veggklokke, en lenestol og noen kasser." }],
    tomt: { tak: "Mørke bjelker og litt spindelvev.", vegg: "Bare en vegg. Det høres ikke hult ut når dere banker.", mur: "Murstein. Ingen av dem er løse.", gulv: "Gulvplankene ligger fast." }, tall, felt, naer, ting, tre,
    start: "Døra smalt igjen bak dere, og bolten gikk i lås. Se dere rundt. Det ligger noe på skrivebordet.",
    biter: (st, t) => {
      const l = t.bilder.map((q, i) => [`motiv-${q}`, rom["ark" + i]]).filter((q, i) => i < 3 || !F(st, "bilder")), b = (n, ja) => { if (ja) l.push(["bit-" + n, D.biter[n]]); };
      b("bilde4", F(st, "bilder")); b("skuff", F(st, "skuff")); if (F(st, "lapp1")) l.push(["bit-lapp1", D.biter.lapp1, 1]); b("lapp2", F(st, "lapp2")); b("kule", F(st, "kulepaa")); b("skap", F(st, "apent")); b("vogn", F(st, "sveivpaa")); b("dor", F(st, "dor")); return l;
    },
    notat(st, t) {
      const h = []; if (F(st, "brev") && !beggeLapper(st)) h.push("<p><b>Brevet:</b> Koden er revet i to. Den ene delen er i det Falk har på seg når det regner. Den andre er der Galilei og Newton står side om side.</p>");
      if (F(st, "lapp1") || F(st, "lapp2")) h.push(`<p><b>Lappen:</b> «${F(st, "lapp1") ? "Først det dype …" : "?"}» «${F(st, "lapp2") ? "… så det tunge." : "?"}»</p>`); if (F(st, "ur")) h.push("<p><b>Klokka</b> har stoppet på 16.38.</p>");
      if (F(st, "kort")) h.push("<p><b>Kortet:</b> <i>g</i> = 9,81 m/s²</p>"); if (st.m.tid) h.push(`<p><b>Brønnen:</b> Kula falt i ${komma(t.tid, 2)} s.</p>`);
      if (st.m.rolig || st.m.fullt) h.push(`<p><b>Vogna:</b> ${[st.m.rolig ? `Fjærvekta viste ${t.friksjon} N ved rolig fart` : "", st.m.fullt ? `${st.m.rolig ? "" : "Fjærvekta viste "}${t.trekk} N ved fullt trekk` : ""].filter(Boolean).join(" og ")}. <button type="button" class="ll-kn liten" data-notat="graf">Se grafen</button></p>`);
      if (F(st, "hjul")) h.push("<p><b>Svinghjulet</b> er den første delen av maskinen.</p>"); const smaa_ = Object.keys(SMAA).filter((n) => F(st, n)); if (smaa_.length) h.push(`<p><b>Falks smålapper:</b> ${smaa_.map((n) => `«${SMAA[n]}»`).join(" ")}</p>`); if (F(st, "merkelapp") || F(st, "sveivpaa")) h.push(`<p><b>Bolten i døra</b> går ut ved ${t.bolt.E} J. Over ${t.bolt.maks} J knekker den.</p>`); return h.join("");
    },
    notatknapp: { graf: visGraf },
    gaater: [
      { id: "brev", navn: "Hvor vi skal begynne", aapen: () => true, loest: (st) => F(st, "brev"), hint: ["Det ligger noe på skrivebordet.", "Se under den grønne lampa.", "Klikk på papiret på skrivebordet, og les det nøye."] },
      { id: "lapp", navn: "Lappen", aapen: (st) => F(st, "brev"), loest: beggeLapper, hint: ["Lappen er revet i to. De to delene ligger på hvert sitt sted.", "Hva har man på seg når det regner? Og hvor står bøker side om side?", "Se i lomma til frakken, og mellom bøkene til Galilei og Newton i hylla."] },
      { id: "bilder", navn: "De fire bildene", aapen: () => true, loest: (st) => F(st, "nokkel"), hint: ["Noen kjente historier er bedre enn kildene sine.", "Hvem fortalte historien, og hvor lenge etterpå?", "Finn boka i hylla som handler om det hvert bilde viser. Notatet nederst i boka sier hvor god kilden er."] },
      { id: "skuff", navn: "Skuffen", aapen: () => true, loest: (st) => F(st, "kule"), hint: ["En av skuffene har nøkkelhull.", "Dere mangler en nøkkel. Hva i rommet kan skjule noe?", "Nøkkelen er bak et av bildene på veggen. Still bryterne under bildene riktig."] },
      { id: "bronn", navn: "Brønnen", aapen: (st) => F(st, "kule"), loest: (st) => F(st, "apent"), hint: ["Kula starter i ro. Hva slags bevegelse er det?", "Dere vet akselerasjonen og tida. Hvilken bevegelseslikning har strekning, akselerasjon og tid?", "Bruk <i>s</i> = ½<i>at</i>², der <i>a</i> er tyngdeakselerasjonen på kortet. Rund av til hele meter."] },
      { id: "vogn", navn: "Vogna", aapen: () => true, loest: (st) => F(st, "apent"), hint: ["Kjør begge måtene før dere regner. Hva er forskjellen på de to grafene?", "Når farten er jevn, er kreftene like store. Hva sier det om friksjonen?", "Finn akselerasjonen fra stigningen til grafen. Bruk så at trekk − friksjon = <i>ma</i>."] },
      { id: "kode", navn: "Koden til skapet", aapen: beggeLapper, loest: (st) => F(st, "apent"), hint: ["Hva i rommet er dypt? Hva er tungt?", "Dere trenger to målinger: hvor dyp brønnen er, og hvor stor masse kassa har.", "Først dybden i hele meter, så massen i hele kilogram. To sifre hver."] },
      { id: "heis", navn: "Bolten i døra", aapen: (st) => F(st, "apent"), loest: (st) => F(st, "dor"), hint: ["Hvilken energi har kassa når den henger høyt?", "Den energien skal bli så stor som det står på merkelappen i skapet. Massen har dere alt regnet ut.", "Bruk <i>E</i> = <i>mgh</i>, og løs for <i>h</i>. Sveiva i skapet passer i taljen."] },
    ],
    logg: [["lapp", "Lappen hel"], ["nokkel", "Nøkkelen funnet"], ["kule", "Stålkula funnet"], ["tid", "Målt i brønnen"], ["vogn", "Målt med vogna"], ["apent", "Skapet åpnet"], ["dor", "Døra åpnet"]],
    regnskap: (st) => [["Falks smålapper", `${Object.keys(SMAA).filter((n) => F(st, n)).length} av ${Object.keys(SMAA).length}`]],
    fasit: (st, t) => `<ul><li>Bildene: ${t.bilder.map((q) => (T.PAASTANDER[q].holder ? "holder" : "holder ikke")).join(", ")}</li><li>Brønnen: ½ · 9,81 · ${komma(t.tid, 2)}² = ${komma(.5 * G * t.tid ** 2, 1)} m, altså ${t.dybde}</li><li>Vogna: (${t.trekk} − ${t.friksjon}) / ${komma(t.a, 1)} = ${t.masse} kg</li><li>Koden: ${t.kode}</li><li>Heisen: ${t.bolt.E} / (${t.masse} · 9,81) = ${komma(t.bolt.min, 2)} m, høyst ${komma(t.bolt.hoyst, 2)} m</li></ul>`,
    slutt: (st, t) => `<p>På svinghjulet er to årstall risset inn: 1638 og 1687. Skriv dem ned. Falk har nok en grunn til det.</p><h3>Fysikken dere brukte</h3><ul><li><b>Brønnen:</b> Fritt fall fra ro. <i>s</i> = ½<i>gt</i>² ga ${t.dybde} m.</li><li><b>Vogna:</b> Ved jevn fart var trekket lik friksjonen. Ved fullt trekk var Σ<i>F</i> = <i>ma</i>, og det ga ${t.masse} kg.</li><li><b>Bolten:</b> Energien <i>mgh</i> måtte være minst ${t.bolt.E} J.</li></ul><p>Bak døra går en trapp ned til neste rom, Tavlerommet. Der er det mørkt.</p>`,
  });
})();
