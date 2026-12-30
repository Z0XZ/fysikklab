// Stjernekartet i Siste dråpe: Alt er synlig i minst ett stopp, ingenting ligger oppå hverandre, og kartet kan rulles med piler, taster, hjul, mus og faner.
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, g = (n = 1, kry = 0) => ({ st: [n > 0, n > 1, n > 2], t: 60, brukt: 60, kry });
async function maskin(lager = {}, sok = "", viewport = { width: 1366, height: 768 }, valg = {}) {
  const ctx = await b.newContext({ viewport, ...valg }); await rute(ctx); await ctx.route("https://**", (r) => r.abort()); const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message));
  await p.goto(`${ADR}/spill/siste-draape${sok}`); await p.evaluate((l) => { for (const k in l) localStorage.setItem(k, JSON.stringify(l[k])); }, { "fl-draape-intro": 1, "fl-draape-laer": 1, "fl-draape-hjem": 1, "fl-draape-fyret": 1, "fl-draape-signalet": 1, ...lager }); await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.waitForTimeout(200); return p;
}
const bilde = (p, n) => S && p.screenshot({ path: `${S}/k-${n}.png` }), modus = (p) => p.evaluate(() => DRAAPE_SPILL.modus);
const kap = (p) => p.evaluate(() => [...document.querySelectorAll("#rs-kap button")].findIndex((x) => x.getAttribute("aria-current") === "true") + 1);
const x = (p) => p.evaluate(() => document.getElementById("rs-meny").scrollLeft);
// Stille betyr samme plass etter seks tegnede bilder, ikke etter en viss tid. Ellers slår testen ut når maskinen er opptatt.
async function ro(p) { await p.waitForTimeout(150); let for_ = -1; for (let i = 0; i < 40; i++) { const n = await x(p); if (n === for_) return n; for_ = n; await p.evaluate(() => new Promise((ok) => { let k = 6; const f = () => (k-- ? requestAnimationFrame(f) : ok()); f(); })); } sjekk(false, "kartet slutter ikke å rulle"); return for_; }
const FERDIG = Object.fromEntries("ned fjell sjakt grotte gruve1 gruve2 storm1 storm2 rom1 rom2".split(" ").map((id) => [id, g(3, 3)]));
const KRAN = await (async () => { const p = await maskin(); return p.evaluate(() => DRAAPE_LAGER.KRAN.map((k) => k.id)); })();

let nr = 0; const BARE = process.argv.slice(2), del = () => { nr++; return !BARE.length || BARE.includes(String(nr)); };   // node draape-kart-nettleser.mjs 3 5 kjører bare del 3 og 5
await Promise.all([
  ...[[1920, 1080], [1366, 768], [1280, 720], [1280, 800], [1024, 768]].flatMap(([w, h]) => ["?aapne=alt", ""].map(async (sok) => {   // oppsettet på PC-skjermer og projektorer, med alt åpent og for en ny elev
    const p = await maskin({}, sok, { width: w, height: h }), navn = `${w} × ${h}${sok ? "" : " (ny elev)"}`, sett = new Set(); let alle = [];
    for (let i = 0; i < 9; i++) {
      await ro(p); await bilde(p, `${w}x${h}${sok ? "alt" : "ny"}-${i}`);
      const r = await p.evaluate(() => {
        const R = (e) => e.getBoundingClientRect(), oppaa = (r, s) => Math.min(r.right, s.right) - Math.max(r.left, s.left) > 2 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 2, tekst = (e) => (e.closest("[data-sted]")?.dataset.sted || "") + ":" + e.textContent.slice(0, 18);
        const K = [...document.querySelectorAll("#rs-baner .rs-node button, #rs-baner .rs-node .rs-st, #rs-baner .rs-navn")], U = [...document.querySelectorAll("#rs-topp h1, .rs-status > *, #rs-kap, .rs-pil:not([hidden]), #rs-rad, .rs-bunn > *")].filter((e) => R(e).width), feil = [];
        for (const E of [K, U]) E.forEach((a, i) => E.slice(i + 1).forEach((q) => { if (oppaa(R(a), R(q))) feil.push(`${tekst(a)} × ${tekst(q)}`); }));
        for (const u of U) if (R(u).left < 0 || R(u).right > innerWidth || R(u).bottom > innerHeight || u.scrollWidth > u.clientWidth + 2 && u.id === "rs-rad") feil.push("utenfor: " + tekst(u));
        const m = document.getElementById("rs-meny"); if (m.scrollHeight > m.clientHeight) feil.push("må rulles ned");
        return { feil, alle: K.map((_, i) => i + tekst(K[i])), fri: K.map((e, i) => [e, i]).filter(([e]) => R(e).left >= 0 && R(e).right <= innerWidth && !U.some((u) => oppaa(R(e), R(u)))).map(([e, i]) => i + tekst(e)) };
      });
      sjekk(!r.feil.length, `kartet på ${navn}, stopp ${i}: ${r.feil.slice(0, 5).join("; ")}`); r.fri.forEach((q) => sett.add(q)); alle = r.alle;
      if (await p.locator("#rs-kart-h").isHidden()) break; await p.locator("#rs-kart-h").click();
    }
    const borte = alle.filter((q) => !sett.has(q)); sjekk(alle.length > 20 && !borte.length, `kartet på ${navn}: aldri helt synlig: ${borte.slice(0, 5).join("; ")}`); sjekk(await kap(p) === 4, `pilene når ikke det siste kapitlet på ${navn}`);
  })),
  del() && (async () => {   // alle måtene å rulle på
    const p = await maskin({}, "?aapne=alt"); sjekk(await kap(p) === 1 && await x(p) === 0 && await p.locator("#rs-kart-v").isHidden(), "kartet begynner ikke i kapittel 1");
    await p.keyboard.press("ArrowRight"); sjekk(Math.abs(await ro(p) - 1250) < 3 && await kap(p) === 2, "piltasten går ikke til kapittel 2"); await p.keyboard.press("ArrowLeft"); sjekk(Math.abs(await ro(p) - 0) < 3, "piltasten går ikke tilbake");
    await p.locator("[data-kap='2']").click(); await ro(p); sjekk(await kap(p) === 3, "fanen åpner ikke kapittel 3"); await p.locator("[data-kap='3']").click(); await ro(p); sjekk(await kap(p) === 4 && await p.locator("#rs-kart-h").isHidden(), "fanen åpner ikke kapittel 4"); await p.locator("[data-kap='0']").click(); await ro(p);
    await p.mouse.move(700, 620); await p.mouse.wheel(0, 300); sjekk(Math.abs(await ro(p) - 390) < 3, "hjulet ruller ikke sidelengs"); await p.mouse.wheel(-2000, 0); await ro(p);
    await p.mouse.move(1160, 270); await p.mouse.down(); await p.mouse.move(760, 280, { steps: 8 }); await p.mouse.up(); sjekk(Math.abs(await ro(p) - 400) < 3 && await modus(p) === "meny", "kartet kan ikke dras"); await p.keyboard.press("ArrowLeft"); await ro(p);
    const f = p.locator('#rs-baner button[data-i="1"]'), r = await f.boundingBox(); await p.mouse.move(r.x + 10, r.y + 10); await p.mouse.down(); await p.mouse.move(r.x - 90, r.y + 10, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(150); sjekk(await modus(p) === "meny", "et brett starter når kartet dras");
    await p.locator("#rs-lyd").focus(); await p.keyboard.press("ArrowRight"); await ro(p); sjekk(await kap(p) === 2, "piltasten virker ikke når avkryssingen har fokus");
    await p.locator('#rs-baner button[data-i="13"]').click(); sjekk(await modus(p) === "klar", "et brett kan ikke startes etter rulling"); await p.keyboard.press("m"); await p.waitForTimeout(200); sjekk(await kap(p) === 2, "kartet åpnes ikke der eleven var sist");
    await p.reload(); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.waitForTimeout(200); sjekk(await kap(p) === 2 && await p.evaluate(() => document.activeElement.closest("[data-sted]")?.dataset.sted) === "magnet", "stedet huskes ikke til neste gang");
    await p.locator("#rs-frie").click(); await p.waitForTimeout(150); await p.evaluate(() => document.querySelector("#rs-kart-knapp").click()); await p.waitForTimeout(200); sjekk(await modus(p) === "meny" && await kap(p) === 2, "frie oppdrag flytter kartet");
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(300); sjekk(await kap(p) === 2 && Math.abs(await x(p) - 1250 * 1080 / 768) < 4, "kartet flytter seg når vinduet endres");
    await p.locator("#rs-rad [data-nordlys]").click(); sjekk(await modus(p) === "skip" && await p.locator("#rs-rad").isHidden() && await p.locator("#rs-kap").isHidden(), "den faste raden vises om bord");
    for (const [w, h] of [[1920, 1080], [1366, 768]]) {   // markeringen av broa følger skroget
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250); const r = await p.locator('[data-rom="broa"]').boundingBox(), s = await p.evaluate(({ x, y, width: b, height: h }) => [[0.5, 0.5], [0.95, 0.49], [0.03, 0.95], [0.9, 0.08], [0.9, 0.92]].map(([u, v]) => !!document.elementFromPoint(x + b * u, y + h * v)?.closest('[data-rom="broa"]')), r);
      sjekk(s.join() === "true,true,true,false,false", `broa reagerer utenfor omrisset på ${w} × ${h}: ${s}`); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); sjekk(await p.evaluate(() => getComputedStyle(document.querySelector(".rs-ett-rom.broa path")).stroke !== "none" && getComputedStyle(document.querySelector(".rs-ett-rom.broa")).boxShadow === "none"), "broa markeres ikke riktig");
    }
    await p.locator('[data-rom="broa"]').click(); sjekk(await modus(p) === "meny", "broa fører ikke til stjernekartet");
  })(),
  del() && (async () => {   // Nordlys flytter seg til kapittel 2 når skipet er reparert, og kartet åpnes der etter filmen
    const p = await maskin({ "fl-draape": { ...FERDIG, ...Object.fromEntries(KRAN.map((k) => [k, g(3)])) }, "fl-draape-hjem": 0, "fl-draape-sted": "rommet" }), flyr = await p.evaluate(() => DRAAPE_SPILL.H.regler.flyr()); sjekk(flyr, "Nordlys skulle vært reparert i testen");
    await p.keyboard.press("Escape"); if (await modus(p) === "intro") await p.keyboard.press("Escape"); await p.waitForTimeout(300); await bilde(p, "kap2"); sjekk(await modus(p) === "meny" && await kap(p) === 2, `kapittel 2 åpnes ikke når Nordlys flyr (${await modus(p)}, ${await kap(p)})`);
    const r = await p.locator(".rs-nordlys").boundingBox(); sjekk(r.x > 300 && r.x < 700, "Nordlys er ikke midt i kapittel 2"); await p.locator(".rs-nordlys").click(); sjekk(await modus(p) === "skip", "Nordlys på kartet kan ikke trykkes på");
  })(),
  del() && (async () => {   // en elev som har spilt før kartet ble delt i kapitler, og bonusbrettene
    const p = await maskin({ "fl-draape": FERDIG }), t = await p.textContent('[data-sted="ekstra1"]'), u = await p.textContent('[data-sted="ekstra3"]'); sjekk(/Bonusbrett/.test(t) && await p.locator('[data-sted="ekstra1"] button[data-i="14"]').isEnabled(), "Månehoppet er ikke åpent med 30 krystaller"); sjekk(/Finn 36 krystaller/.test(u), "kravet til Innover vises ikke");
    sjekk(/10\/45/.test(await p.textContent("[data-kap='0']")) && /0\/24/.test(await p.textContent("[data-kap='1']")), "stjernene per kapittel er feil: " + await p.textContent("#rs-kap")); const q = await maskin(); sjekk(/0 av 3 deler/.test(await q.textContent(".rs-nordlys")) && await q.locator("#rs-rad button:disabled").count() === 3, "raden er ikke stengt for en ny elev");
  })(),
  del() && (async () => {   // brettene er nummerert i hver verden, Fysikk 2 er merket, og tallene øverst følger kapitlet
    const p = await maskin({ "fl-draape": FERDIG }, "?aapne=alt"), tall = (v) => p.locator(`[data-sted="${v}"] .rs-node button`).allTextContents(), antall = () => p.textContent("#rs-antall");
    for (const v of await p.evaluate(() => DRAAPE_LAGER.VERDENER.map((q) => q.id).filter((q) => q !== "ekstra"))) { const t = await tall(v); sjekk(t.length > 1 && t.every((q, i) => q === String(i + 1)), `brettene i ${v} er nummerert ${t}`); }
    sjekk((await tall("ekstra1")).join() === "✦" && /Isplaneten 2: To lag is/.test(await p.getAttribute('button[data-i="20"]', "aria-label")), "symbolet på bonusbrettet eller navnet for skjermlesere er feil");
    const f2 = await p.evaluate(() => [...document.querySelectorAll("#rs-baner .rs-fag")].map((e) => e.closest("[data-sted]").dataset.sted).sort().join()); sjekk(f2 === "ekstra2,ekstra3,magnet,mork,planet,rela,ringen,vrak", "Fysikk 2-merkene står på " + f2);
    await p.locator("[data-kap='0']").click(); await ro(p); sjekk(/Kapittel 1.*10\/45.*30\/45/.test(await antall()), "tallene for kapittel 1 er feil: " + await antall()); await p.locator("[data-kap='1']").click(); await ro(p); sjekk(/Kapittel 2.*0\/24/.test(await antall()), "tallene følger ikke kapitlet: " + await antall());
    await p.locator("[data-kap='2']").click(); await ro(p); sjekk(/Kapittel 3.*0\/18/.test(await antall()) && /10 stjerner, 30 krystaller/.test(await p.getAttribute("#rs-antall", "title")), "tallene for kapittel 3 eller hele spillet er feil: " + await antall());
  })(),
  del() && (async () => {   // mobil: alt kan nås, og kartet kan rulles med pilene
    const p = await maskin({}, "?aapne=alt", { width: 390, height: 844 }, { hasTouch: true }); let n = 0; while (await p.locator("#rs-kart-h").isVisible() && n++ < 60) { await p.locator("#rs-kart-h").click(); await ro(p); } sjekk(n > 5 && n < 60 && await kap(p) === 4, `pilene når ikke fram på mobil (${n})`);
    for (const i of [0, 14, 22, 13, 18, 24, 34]) { await p.locator(`#rs-baner button[data-i="${i}"]`).click(); sjekk(["klar", "pause"].includes(await modus(p)), `brett ${i + 1} kan ikke trykkes på mobil`); await p.evaluate(() => document.querySelector("#rs-kart-knapp").click()); await p.waitForTimeout(200); }
    const f = await p.evaluate(() => [...document.querySelectorAll("#rs-rad button b")].some((e, i, a) => i && e.getBoundingClientRect().left < a[i - 1].getBoundingClientRect().right)); sjekk(!f, "navnene i raden ligger oppå hverandre på mobil");
    const v = await maskin({}, "", { width: 1100, height: 420 }); await v.mouse.move(500, 200); await v.mouse.wheel(0, 200); await v.waitForTimeout(400); sjekk(await v.evaluate(() => document.getElementById("rs-meny").scrollTop) > 0, "i et lavt vindu ruller ikke hjulet ned"); await bilde(v, "lavt");
  })(),
]);
await b.close(); slutt("draape-kart-nettleser");
