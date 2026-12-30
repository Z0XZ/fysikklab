// Felles hjelpefunksjoner for testene i bygg/tester (se README.md der).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

export const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);

// Laster spillmotoren og alle brettfilene i js/spill/ i Node. Gir TREFF med alle TYPER og BANER.
export function lastSpill() {
  const TREFF = require(path.join(ROT, "js/spill/treff-brett.js"));
  require(path.join(ROT, "js/spill/figurer.js"));
  for (const f of fs.readdirSync(path.join(ROT, "js/spill")).sort())
    if (f.endsWith("-brett.js") && f !== "treff-brett.js") require(path.join(ROT, "js/spill", f));
  return TREFF;
}
export const lastOppdrag = () => require(path.join(ROT, "js/spill/oppdrag.js"));

// Spillsidene med motoren fra Treff målet, og banene på hver side (fra data-baner i HTML-en)
export function spillsider() {
  const ut = [];
  for (const f of fs.readdirSync(path.join(ROT, "spill")).sort()) {
    const s = fs.readFileSync(path.join(ROT, "spill", f), "utf8");
    if (!s.includes('id="treff"')) continue;
    const m = s.match(/data-baner="([^"]+)"/);
    ut.push({ side: f.replace(/\.html$/, ""), baner: (m ? m[1] : "f1,f2").split(","), lager: (s.match(/data-lager="([^"]+)"/) || [, "fl-treff-runde"])[1] });
  }
  return ut;
}

// Teller feil og skriver dem ut. slutt() avslutter med feilkode hvis noe gikk galt.
let antallFeil = 0;
export function sjekk(ok, melding) {
  if (!ok) { antallFeil++; if (antallFeil <= (process.env.VIS ? 1e6 : 40)) console.log("  FEIL:", melding); }
  return ok;
}
export function slutt(navn) {
  console.log(antallFeil ? `${navn}: ${antallFeil} feil` : `${navn}: OK`);
  process.exit(antallFeil ? 1 : 0);
}

// Kjører f på alle i lista, høyst n samtidig, så maskinen henger med
export async function puljer(liste, f, n = 8) { const igjen = liste.map((x, i) => [x, i]); await Promise.all(Array.from({ length: n }, async () => { while (igjen.length) { const q = igjen.shift(); try { await f(...q); } catch (e) { sjekk(false, `${q[0]}: stoppet: ${String(e.message).split("\n")[0]}`); } } })); }

// Databasen: PGlite med SQL-filene i bygg/supabase (standard spill.sql), som i Supabase (rollene anon og authenticated)
export async function database(filer = ["spill.sql"]) {
  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite();
  await db.exec("create role anon; create role authenticated;");
  for (const f of filer) await db.exec(fs.readFileSync(path.join(ROT, "bygg/supabase", f), "utf8"));
  return db;
}

// Chrome via playwright-core. Stien kan settes med miljøvariabelen CHROME.
export const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export async function nettleser() {
  const { chromium } = await import("playwright-core");
  return chromium.launch({ executablePath: CHROME });
}
// Sender sidene fra repoet (adresser uten .html, som på fysikklab.no) og Supabase-kallene til PGlite.
// Objekter (ikke lister) sendes som jsonb, og parametere som heter noe i UUID, som uuid (som i Supabase).
// valg.adr: en annen adresse enn ADR, når siden ikke skal tro at den kjører på din egen maskin.
// valg.mangler(): gir 404 som når SQL-en ikke er kjørt i Supabase.
const UUID = new Set(["p_hemmelig", "p_elev"]);
export async function rute(ctx, db, valg = {}) {
  await ctx.route((valg.adr || ADR) + "/**", async (route) => {
    const u = new URL(route.request().url()); let sti = ROT + decodeURIComponent(u.pathname);
    if (sti.endsWith("/")) sti += "index.html";
    if (!fs.existsSync(sti) && fs.existsSync(sti + ".html")) sti += ".html";
    if (!fs.existsSync(sti) || fs.statSync(sti).isDirectory()) return route.fulfill({ status: 404, body: "" });
    const typer = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", json: "application/json", png: "image/png", xml: "text/xml", csv: "text/csv" };
    await route.fulfill({ status: 200, contentType: (typer[sti.split(".").pop()] || "application/octet-stream") + "; charset=utf-8", body: fs.readFileSync(sti) });
  });
  if (!db) { await ctx.route("https://*.supabase.co/**", (route) => route.abort()); return; }   // testene skal aldri nå den ekte databasen
  await ctx.route("https://*.supabase.co/rest/v1/rpc/**", async (route) => {
    const navn = route.request().url().split("/rpc/")[1], data = JSON.parse(route.request().postData() || "{}");
    if (valg.mangler && valg.mangler()) return route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ message: `Could not find the function public.${navn} in the schema cache` }) });
    const nokler = Object.keys(data);
    const erObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);   // lister sendes som Postgres-lister
    const arg = nokler.map((k, i) => `${k} => $${i + 1}${erObj(data[k]) ? "::jsonb" : UUID.has(k) ? "::uuid" : ""}`).join(", ");
    try {
      await db.exec("set role anon");
      const r = (await db.query(`select ${navn}(${arg}) as r`, nokler.map((k) => (erObj(data[k]) ? JSON.stringify(data[k]) : data[k])))).rows[0].r;
      await db.exec("reset role");
      await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(r) });
    } catch (e) {
      await db.exec("reset role");
      await route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ message: e.message }) });
    }
  });
}
export const ADR = "http://localhost:8765";
