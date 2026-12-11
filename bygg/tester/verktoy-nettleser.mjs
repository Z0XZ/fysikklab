// Verktøyene i menyen (js/verktoy.js): søket i hele nettstedet, «Vis for klassen» (QR-kode og adresse) og
// innstillinger i adressen: på hver simulering endres alle kontrollene, og lenken fra «Vis for klassen» skal
// gi nøyaktig de samme verdiene og utdataene når den åpnes på nytt.
import fs from "fs";
import path from "path";
import { ROT, sjekk, slutt, nettleser, rute, ADR } from "./felles.mjs";

const b = await nettleser();
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await rute(ctx);
const p = await ctx.newPage();
const feil = [];
p.on("pageerror", (e) => feil.push(p.url().replace(ADR, "") + ": " + e.message));

// ---------- Søk ----------
await p.goto(`${ADR}/sim/bakkestot`);
await p.keyboard.press("/");
await p.waitForSelector("#fl-sok-felt");
const treff = async (q) => { await p.fill("#fl-sok-felt", q); await p.waitForTimeout(150); return p.locator(".fl-treff li:not(.fl-tom)").allTextContents(); };
for (const [q, maa] of [["induksjon", /induksjon/i], ["skrått kast", /kast/i], ["python", /python/i], ["fotoelektrisk", /fotoelektrisk/i], ["årsplan", /årsplan/i]]) {
  const t = await treff(q);
  sjekk(t.length > 0 && maa.test(t[0]), `søket «${q}» gir ${t.length} treff, først «${(t[0] || "").replace(/\s+/g, " ").slice(0, 60)}»`);
}
sjekk((await treff("xyzzy")).length === 0 && (await p.textContent(".fl-tom")).includes("Ingen treff"), "søket «xyzzy» gir treff eller ingen «Ingen treff»");
await treff("induksjon");
await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter");
await p.waitForURL((u) => !u.pathname.endsWith("/bakkestot"));
sjekk(/induksjon/i.test(await p.title()), `Enter i søket gikk til «${await p.title()}»`);

// ---------- Vis for klassen ----------
await p.goto(`${ADR}/sim/bakkestot`);
await p.evaluate(() => { const e = document.getElementById("hoyde"); e.value = "0.45"; e.dispatchEvent(new Event("input", { bubbles: true })); });
await p.click("#vis-knapp");
await p.waitForSelector(".fl-qr");
sjekk(/fysikklab\.no\/sim\/bakkestot/.test(await p.textContent(".fl-adresse")), `adressen i «Vis for klassen» er «${await p.textContent(".fl-adresse")}»`);
sjekk(await p.locator(".fl-innst").isVisible(), "valget for innstillinger vises ikke i «Vis for klassen»");
const qr = await p.evaluate(async () => {
  if (!("BarcodeDetector" in window)) return null;
  const svg = document.querySelector(".fl-qr");
  const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  await img.decode();
  const c = document.createElement("canvas"); c.width = c.height = 600; c.getContext("2d").drawImage(img, 0, 0, 600, 600);
  return (await new BarcodeDetector({ formats: ["qr_code"] }).detect(c)).map((x) => x.rawValue).join(", ");
});
if (qr !== null) sjekk(/bakkestot/.test(qr), `QR-koden inneholder «${qr}»`);
await p.keyboard.press("Escape");

// ---------- Innstillinger i adressen på alle simuleringene ----------
const sider = fs.readdirSync(path.join(ROT, "sim")).filter((x) => x.endsWith(".html"));
let like = 0, uten = 0;
for (const f of sider) {
  const navn = f.replace(/\.html$/, "");
  await p.goto(`${ADR}/sim/${navn}`); await p.waitForTimeout(250);
  const endret = await p.evaluate(() => {
    const radioer = new Set(); let n = 0;
    for (const el of document.querySelectorAll("figure.sim input, figure.sim select")) {
      if (el.disabled) continue;
      if (el.type === "range" || el.type === "number") {
        const min = Number(el.min || 0), max = Number(el.max || 100), st = el.step === "any" ? 0 : Number(el.step || 1);
        const v = Number(el.value); let ny = v + (max - min) * 0.3; if (ny > max) ny = v - (max - min) * 0.3;
        if (st) ny = min + Math.round((ny - min) / st) * st;
        el.value = String(Number(ny.toPrecision(10)));
      } else if (el.tagName === "SELECT" && el.options.length > 1) el.selectedIndex = (el.selectedIndex + 1) % el.options.length;
      else if (el.type === "checkbox") el.checked = !el.checked;
      else if (el.type === "radio" && el.name && !radioer.has(el.name)) {
        radioer.add(el.name);
        const alle = [...document.querySelectorAll(`figure.sim input[type=radio][name="${el.name}"]`)];
        const i = alle.findIndex((x) => x.checked); alle[(i + 1) % alle.length].checked = true;
        alle[(i + 1) % alle.length].dispatchEvent(new Event("change", { bubbles: true }));
        n++; continue;
      } else continue;
      el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); n++;
    }
    return n;
  });
  if (!endret) { uten++; continue; }
  await p.waitForTimeout(200);
  const bilde = () => p.evaluate(() => JSON.stringify({
    v: [...document.querySelectorAll("figure.sim input, figure.sim select")].map((e) => (e.type === "checkbox" || e.type === "radio" ? e.checked : e.value)),
    o: [...document.querySelectorAll("figure.sim output")].map((e) => e.textContent),
  }));
  const foer = await bilde();
  const lenke = new URL(await p.evaluate(() => FL_VERKTOY.lenke(true)));
  await p.goto(`${ADR}/sim/${navn}${lenke.search}`); await p.waitForTimeout(450);
  const etter = await bilde();
  if (foer === etter) like++;
  else {
    const a = JSON.parse(foer), c = JSON.parse(etter);
    const dv = a.v.map((x, i) => (x !== c.v[i] ? `${i}: ${x}≠${c.v[i]}` : null)).filter(Boolean);
    const dout = a.o.map((x, i) => (x !== c.o[i] ? `${x}≠${c.o[i]}` : null)).filter(Boolean);
    sjekk(false, `${navn}: innstillingene fra lenken ${lenke.search.slice(0, 60)} gir andre verdier [${dv.join(" ")}] eller utdata [${dout.slice(0, 3).join(" ")}]`);
  }
}
console.log(`  ${sider.length} simuleringer: ${like} gjenskapt fra lenken, ${uten} uten kontroller`);

sjekk(feil.length === 0, "feil i konsollen: " + feil.slice(0, 10).join(" | "));
await b.close();
slutt("verktoy-nettleser");
