// Menyen, bunnlenkene og forsiden (bygg/meny.py):
//   1. Alle sidene har den samme menyen, med riktig punkt uthevet, og lenker i bunnteksten til oversiktssidene.
//   2. Forsiden har lenke til alle temasidene.
//   3. Menyen står på én linje på PC, også med stor tekst for tavla, og ingen side kan rulles sidelengs.
//   4. Fagvalget vises bare der det endrer det som vises.
import fs from "fs";
import path from "path";
import { ROT, ADR, nettleser, rute, sjekk, slutt } from "./felles.mjs";

const MENY = ["fysikk-1", "fysikk-2", "oppgaver/", "spill/", "laerer/"], BUNN = ["simuleringer", "undervisningsopplegg", "programmering"];
const les = (s) => fs.readFileSync(path.join(ROT, s), "utf8");
let antall = 0;
for (const mappe of ["", "sim", "opplegg", "programmering", "tema", "oppgaver", "spill", "laerer", "avstemning", "joulekalender", "utdanningsvalg"])
  for (const f of fs.readdirSync(path.join(ROT, mappe)).filter((x) => x.endsWith(".html") && x !== "stem.html")) {
    const sti = path.posix.join(mappe, f), s = les(sti), rot = f === "404.html" ? "/" : mappe ? "../" : "";
    const lenker = (t) => [...(t || "").matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    const meny = s.match(/<nav aria-label="Hovedmeny">[\s\S]*?<\/nav>/)?.[0], bunn = s.match(/<nav class="bunn-lenker"[\s\S]*?<\/nav>/)?.[0];
    sjekk(JSON.stringify(lenker(meny)) === JSON.stringify(MENY.map((x) => rot + x)), `${sti}: feil meny`);
    sjekk(JSON.stringify(lenker(bunn)) === JSON.stringify(BUNN.map((x) => rot + x)), `${sti}: feil lenker i bunnteksten`);
    const aktiv = [...(meny || "").matchAll(/href="([^"]+)" aria-current/g)].map((m) => m[1].slice(rot.length));
    const fag = s.match(/<p class="brodsmuler"><a href="[^"]*fysikk-([12])"/)?.[1];
    if (["tema", "oppgaver", "spill", "laerer"].includes(mappe)) sjekk(aktiv[0] === (mappe === "tema" ? `fysikk-${fag}` : mappe + "/"), `${sti}: ${aktiv} er uthevet`);
    if (fag) sjekk(aktiv[0] === `fysikk-${fag}`, `${sti}: brødsmulene sier Fysikk ${fag}, men ${aktiv} er uthevet`);
    sjekk(aktiv.length <= 1, `${sti}: flere punkter er uthevet`);
    antall++;
  }
sjekk(antall > 300, `bare ${antall} sider ble sjekket`);
const temaer = fs.readdirSync(path.join(ROT, "tema")).map((f) => f.slice(0, -5)).sort();
sjekk(JSON.stringify([...les("index.html").matchAll(/href="tema\/([^"]+)"/g)].map((m) => m[1]).sort()) === JSON.stringify(temaer), "forsiden mangler et tema");

const b = await nettleser(), feil = [];
for (const [bredde, hoyde, tavle] of [[1920, 1080, 0], [1366, 768, 0], [1366, 768, 1], [1200, 800, 0], [1160, 800, 0], [820, 1100, 0], [390, 844, 0], [360, 740, 0]]) {
  const ctx = await b.newContext({ viewport: { width: bredde, height: hoyde } }); await rute(ctx);
  if (tavle) await ctx.addInitScript(() => localStorage.setItem("fysikklab-tavlemodus", "1"));
  const p = await ctx.newPage(); p.on("pageerror", (e) => feil.push(e.message));
  for (const side of ["", "simuleringer", "sim/heis", "oppgaver/"]) {
    await p.goto(`${ADR}/${side}`); await p.waitForSelector("#sok-knapp");
    const r = await p.evaluate(() => {
      const y = (e) => e.getBoundingClientRect(), punkter = [...document.querySelectorAll(".meny a")].map(y), logo = y(document.querySelector(".logo")), knapp = y(document.getElementById("tema-knapp"));
      return { bred: document.documentElement.scrollWidth - innerWidth, linjer: new Set(punkter.map((x) => Math.round(x.top))).size, midt: Math.abs((punkter[0].top + punkter[0].bottom) - (logo.top + logo.bottom)) / 2, knapp: Math.abs((knapp.top + knapp.bottom) - (logo.top + logo.bottom)) / 2, valg: !!document.getElementById("fag-valg") };
    });
    const hvor = `/${side} (${bredde} px${tavle ? ", tavlemodus" : ""})`;
    sjekk(r.bred <= 0, `${hvor} kan rulles sidelengs`);
    if (bredde > 1150) sjekk(r.linjer === 1 && r.midt < 12 && r.knapp < 12, `${hvor}: toppen står ikke på én linje`);
    sjekk(r.valg === ["simuleringer", "oppgaver/"].includes(side), `${hvor}: fagvalget ${r.valg ? "vises, men gjør ingenting" : "mangler"}`);
  }
  await ctx.close();
}
sjekk(!feil.length, "feil i nettleseren: " + feil.join(" | "));
await b.close();
slutt("meny-nettleser");
