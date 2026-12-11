// Konkurransen i fysikkspillene: bygg/supabase/spill.sql mot brettene i js/spill/.
// 1. Serveren og nettleseren skal regne ut samme fasit og gi samme poeng for alle brettene i alle banene.
// 2. En hel runde i hver bane som anon: start, svar, lagre, toppliste, og at anon ikke kan lese fasit eller tabellen.
// 3. Fila skal kunne kjøres to ganger, og en gammel tabell med færre baner skal oppgraderes.
import { PGlite } from "@electric-sql/pglite";
import fs from "fs";
import path from "path";
import { ROT, lastSpill, sjekk, slutt } from "./felles.mjs";

const TREFF = lastSpill();
const N = Number(process.env.ANTALL || 150);   // trekninger per brett
const SQL = fs.readFileSync(path.join(ROT, "bygg/supabase/spill.sql"), "utf8");
const db = new PGlite();
await db.exec("create role anon; create role authenticated;");
await db.exec("create table fl_treff_runder (id uuid primary key default gen_random_uuid(), bane text not null check (bane in ('f1', 'f2')), brett jsonb not null, svar jsonb not null default '[]', poeng int not null default 0, startet timestamptz not null default now(), ferdig timestamptz, navn text, skole text, gruppe text, lagret timestamptz, skjult boolean not null default false)");
await db.exec(SQL); await db.exec(SQL);
const q = async (s, p = []) => (await db.query(s, p)).rows[0].r;
const feilmelding = async (s, p = []) => { try { await q(s, p); return null; } catch (e) { return e.message; } };

// Banene i spill.sql skal være de samme som i JS
const iSql = [...SQL.matchAll(/when '([a-z0-9]+)' then array\[([^\]]+)\]/g)].map((m) => [m[1], m[2].replace(/['\s]/g, "").split(",")]);
sjekk(iSql.length === Object.keys(TREFF.BANER).length, `spill.sql har ${iSql.length} baner, JS har ${Object.keys(TREFF.BANER).length}`);
for (const [bane, brett] of iSql) sjekk(JSON.stringify(brett) === JSON.stringify(TREFF.BANER[bane]?.brett), `banen ${bane} har ulike brett i spill.sql og JS`);

// 1. Fasit og poeng
let n = 0;
for (const [bane, def] of Object.entries(TREFF.BANER)) for (const type of def.brett) for (let i = 0; i < N; i++) {
  const b = await q("select fl_treff_brett($1) as r", [type]); n++;
  const T = TREFF.TYPER[type], js = [].concat(T.fasit(b.p));
  if (!sjekk(js.length === b.fasit.length && js.every((x, j) => Math.abs(x - b.fasit[j]) <= 1e-9 * Math.abs(x)), `fasit ${bane}/${type}: server ${JSON.stringify(b.fasit)}, JS ${JSON.stringify(js)}, p=${JSON.stringify(b.p)}`)) break;
  sjekk(!/undefined|NaN|Infinity/.test(T.tekst(b.p) + T.losning(b.p).join(" ") + T.utfall(b.p, js[0] * 1.1)), `tekst med undefined/NaN i ${type}`);
  if (T.deler) continue;
  for (const x of [0.97, 1, 1.004, 1.02, 1.06]) {
    const sv = js[0] * x, ps = await q("select fl_treff_poeng($1, $2::jsonb) as r", [sv, JSON.stringify(b.fasit)]);
    sjekk(ps === TREFF.poeng(sv, js), `poeng ${type} ved ${x}: server ${ps}, JS ${TREFF.poeng(sv, js)}`);
  }
}
console.log(`  ${n} brett sammenliknet`);

// 2. En runde i hver bane som anon, med riktig svar på alle brett unntatt ett (3 % feil)
await db.exec("set role anon");
for (const bane of Object.keys(TREFF.BANER)) {
  const st = await q("select fl_treff_start($1) as r", [bane]);
  sjekk(!JSON.stringify(st.brett).includes("fasit"), `fasit sendes til nettleseren i ${bane}`);
  let sum = 0, forventet = 0;
  for (const [i, b] of st.brett.entries()) {
    const T = TREFF.TYPER[b.type], f = T.fasit(b.p);
    if (T.deler) {
      sjekk(await feilmelding("select fl_treff_svar($1::uuid, $2, $3) as r", [st.runde, i, 1]), `${b.type}: enkeltsvar på et brett med flere svar ble godtatt`);
      const sv = f.map((x, j) => (j === 0 ? x * 1.03 : x)), r = await q("select fl_treff_svarliste($1::uuid, $2, $3::float8[]) as r", [st.runde, i, sv]);
      sjekk(r.poeng === TREFF.poengDeler(sv, f), `${b.type}: poeng for flere svar`); sum = r.sum; forventet += TREFF.poengDeler(sv, f);
    } else {
      const sv = [].concat(f)[0] * (i === 1 ? 1.03 : 1), r = await q("select fl_treff_svar($1::uuid, $2, $3) as r", [st.runde, i, sv]);
      sum = r.sum; forventet += TREFF.poeng(sv, f);
    }
  }
  sjekk(sum === forventet, `${bane}: summen ble ${sum}, ventet ${forventet}`);
  sjekk(await feilmelding("select fl_treff_svar($1::uuid, 0, 1) as r", [st.runde]), `${bane}: samme brett kunne besvares to ganger`);
  const lagret = await q("select fl_treff_lagre($1::uuid, ' Testelev ', 'Testskolen', ' 2STA ') as r", [st.runde]);
  sjekk(lagret.plass === 1, `${bane}: lagring ga ${JSON.stringify(lagret)}`);
  const tl = await q("select fl_treff_toppliste($1, 'uke', '2sta') as r", [bane]);
  sjekk(tl.length === 1 && tl[0].navn === "Testelev" && tl[0].poeng === sum, `${bane}: topplisten ${JSON.stringify(tl)}`);
  sjekk(await feilmelding("select fl_treff_lagre($1::uuid, 'X', null, null) as r", [st.runde]), `${bane}: runden kunne lagres to ganger`);
}
const uferdig = await q("select fl_treff_start('f1') as r");
sjekk(await feilmelding("select fl_treff_svar($1::uuid, 1, 1) as r", [uferdig.runde]), "brett kunne hoppes over");
sjekk(await feilmelding("select fl_treff_lagre($1::uuid, 'Ola', null, null) as r", [uferdig.runde]), "uferdig runde kunne lagres");
sjekk(await feilmelding("select fl_treff_start('finnesikke') as r"), "ukjent bane ble godtatt");
sjekk((await feilmelding("select * from fl_treff_runder")) !== null, "anon kan lese tabellen fl_treff_runder");
sjekk((await feilmelding("select fl_treff_brett('ballong')")) !== null, "anon kan kalle fl_treff_brett (og se fasit)");
slutt("spill-sql");
