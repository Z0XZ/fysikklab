// Siste dråpe i Chrome: Brettene tåler at eleven flyr feil vei. Utenfor banen vises det at skipet beveger seg, berget slutter ikke, spillet sier fra, og tom tank får en beskjed.
import { nettleser, rute, ADR, sjekk, slutt } from "./felles.mjs";
const b = await nettleser(), S = process.env.S, x = await b.newContext({ viewport: { width: 1366, height: 768 } }); await rute(x); await x.route("https://**", (r) => r.abort());
await x.addInitScript(() => { for (const k of ["fl-draape-laer", "fl-draape-intro", "fl-draape-hjem", "fl-draape-fyret", "fl-draape-signalet"]) localStorage.setItem(k, "1"); });
const ny = async () => { const p = await x.newPage(); p.setDefaultTimeout(9000); p.on("pageerror", (e) => sjekk(false, "JavaScript-feil: " + e.message)); await p.goto(`${ADR}/spill/siste-draape?aapne=alt`); await p.waitForFunction(() => window.DRAAPE_SPILL); return p; };
const forste = await ny(), alle = await forste.evaluate(() => DRAAPE.BANER.map((q) => ({ id: q.id, hele: !!q.hele, planet: !!q.planet, tak: !!q.bakvegg && q.bakvegg[0][0] <= -200 && q.bakvegg[1][1] >= 200 }))), N = 4;
await Promise.all(Array.from({ length: N }, async (_, w) => {
  const p = w ? await ny() : forste, si = () => p.textContent("#rs-beskjed"), sett = (o) => p.evaluate((o) => { const { s, bane: { felt: f } } = DRAAPE_SPILL; Object.assign(s, { status: "flyr", vx: 0, vy: 0, program: null, x: (f[0] + f[1]) / 2, y: f[3] + (o.over || 0) }, o.s || {}); if (s.m?.fase === "venter") s.m.fase = "oppe"; if (s.last?.festet) Object.assign(s.last, { x: s.x, y: s.y - 8, vx: s.vx, vy: s.vy }); }, o);
  for (let i = w; i < alle.length; i += N) {
    const q = alle[i]; await p.evaluate((i) => document.querySelector(`#rs-baner button[data-i="${i}"]`).click(), i); await p.waitForTimeout(100); await p.keyboard.press("ArrowUp"); await p.waitForTimeout(150);
    if (!q.hele && !q.tak) {
      await p.waitForTimeout(700); await sett({ over: 80, s: { vy: 14 } }); await p.waitForTimeout(700); sjekk(/på vei ut av brettet/.test(await si()), `${q.id}: spillet sier ikke fra høyt over brettet: ${await si()}`); if (S) await p.screenshot({ path: `${S}/kant-${q.id}.png` });
      // to bilder fra ulike høyder skal ikke være like i lufta over skipet, for da ser det ut som skipet står stille
      const ulikt = await p.evaluate(() => {
        const { T, s } = DRAAPE_SPILL, el = document.getElementById("rs-lerret"), k = document.createElement("canvas"); k.width = 480; k.height = 90; const c = k.getContext("2d", { willReadFrequently: true });
        const ta = (dy) => { T.kam.y += dy; T.tegn({ s, rolig: true }); c.drawImage(el, 0, el.height * 0.1, el.width * 0.5, el.height * 0.28, 0, 0, 480, 90); T.kam.y -= dy; return c.getImageData(0, 0, 480, 90).data; }, a = ta(0), b = ta(5); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 30) n++; return n;
      });
      sjekk(ulikt > 60, `${q.id}: lufta over brettet er lik når skipet har flyttet seg 5 m (${ulikt} punkter)`);
      const dekker = await p.evaluate(() => { const b_ = DRAAPE_SPILL.bane, P = { topp: "#000000", midt: "#000000", bunn: "#000000", taake: "#000000", fjell: ["#445566", "#112233"], vegg: ["#223344", "#112233"], kant: "#ffffff", lag: [] }, u = DRAAPE_LANDSKAP.brett(b_, P, b_.terreng.map(() => new Path2D()), null).ytre().utsnitt, g = DRAAPE.grenser(b_); return u[0] <= g[0] - 100 && u[1] >= g[1] + 100 && u[3] >= g[3]; });
      sjekk(dekker, `${q.id}: berget slutter før skipet er borte`);
      await sett({ over: 159.5, s: { vy: 20 } }); await p.waitForTimeout(500); sjekk(await p.evaluate(() => DRAAPE_SPILL.s.grunn) === "borte", `${q.id}: forsøket slutter ikke ved grensa`);
    } else if (q.hele && !q.tak) {   // hele banen vises: skipet er i bildet, eller en pil viser hvor det er
      await p.evaluate(() => { const { s, bane: { felt: f } } = DRAAPE_SPILL; Object.assign(s, { status: "flyr", vx: 0, vy: 0, program: null, x: (f[0] + f[1]) / 2, y: f[3] + 70 }); }); await p.waitForTimeout(1500);
      const [u, v, st] = await p.evaluate(() => { const { T, s } = DRAAPE_SPILL; return [T.X(s.x), T.Y(s.y), s.status]; }); if (S) await p.screenshot({ path: `${S}/kant-${q.id}.png` }); if (q.planet && st === "flyr") sjekk(u > 0 && u < 1366 && v > 0 && v < 768, `${q.id}: kameraet følger ikke skipet ut (${Math.round(u)}, ${Math.round(v)})`);
    }
    await p.keyboard.press("m"); await p.waitForTimeout(200);
  }
  if (w === 0) for (const [id, s, re] of [["fjell", { vy: 0 }, /^Tanken er tom$/], ["sjakt", { status: "staar" }, /Tanken er tom. Trykk R/], ["rom1", {}, /Tanken er tom. Trykk R/]]) {
    const i = alle.findIndex((q) => q.id === id); await p.evaluate((i) => document.querySelector(`#rs-baner button[data-i="${i}"]`).click(), i); await p.waitForTimeout(100); await p.keyboard.press("ArrowUp"); await p.waitForTimeout(150);
    await p.evaluate((s) => { const q = DRAAPE_SPILL; Object.assign(q.s, { vx: 0, vy: 0 }, s, { brukt: q.bane.tank }); }, s); await p.waitForTimeout(id === "fjell" ? 800 : 200); sjekk(re.test(await si()), `${id}: beskjeden om tom tank er «${await si()}»`); await p.keyboard.press("r"); await p.waitForTimeout(150); sjekk(!/tom/.test(await si()), `${id}: beskjeden blir stående etter «På nytt»`); await p.keyboard.press("m"); await p.waitForTimeout(200);
  }
}));
// Resultatkortet står til høyre på PC, og skipet er synlig ved siden av det
for (const [w, h] of [[1366, 768], [1024, 768]]) {
  const x = await b.newContext({ viewport: { width: w, height: h } }); await rute(x); await x.route("https://**", (r) => r.abort()); await x.addInitScript(() => { for (const k of ["fl-draape-laer", "fl-draape-intro", "fl-draape-hjem", "fl-draape-fyret", "fl-draape-signalet"]) localStorage.setItem(k, "1"); });
  const p = await x.newPage(); await p.goto(ADR + "/spill/siste-draape?aapne=alt"); await p.waitForFunction(() => window.DRAAPE_SPILL); await p.evaluate(() => document.querySelector(`#rs-baner button[data-i="${DRAAPE.BANER.findIndex((q) => q.id === "ned")}"]`).click());
  await p.keyboard.press("ArrowUp"); await p.waitForTimeout(200); await p.evaluate(() => Object.assign(DRAAPE_SPILL.s, { vx: 0, vy: -30 })); await p.waitForSelector("#rs-slutt:not([hidden])", { timeout: 30000 }); await p.waitForTimeout(1500);
  const [v, topp, bunn, X, Y] = await p.evaluate(() => { const r = document.querySelector("#rs-slutt").getBoundingClientRect(), { T, s } = DRAAPE_SPILL; return [r.left, r.top, r.bottom, T.X(s.x), T.Y(s.y)]; });
  sjekk(X > 30 && X < v - 30 && Y > 0 && Y < h, `${w}: resultatkortet dekker skipet (${Math.round(X)}, ${Math.round(Y)}; kortet starter på ${Math.round(v)})`); sjekk(topp >= 0 && bunn <= h, `${w}: resultatkortet går utenfor skjermen`); await x.close();
}
await b.close(); slutt("draape-kant-nettleser");
