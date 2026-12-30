// Lager og tester bygg/supabase/sjekk.sql: spørringen som viser hvilke av SQL-filene som er kjørt i Supabase, og om det er siste versjon.
//   node sql-sjekk.mjs           tester at spørringen passer til filene, og at den oppdager manglende og gamle versjoner
//   node sql-sjekk.mjs --skriv   lager spørringen på nytt (gjør det når en SQL-fil er endret)
// Funksjonene sammenlignes med md5 av koden, så også små endringer oppdages.
import fs from "fs";
import path from "path";
import { ROT, database, sjekk, slutt } from "./felles.mjs";

const FILER = ["avstemning.sql", "meldinger.sql", "arsplan.sql", "spill.sql", "draape.sql", "draape-klasse.sql", "draape-nokkel.sql"];
const STI = path.join(ROT, "bygg/supabase/sjekk.sql");
const HVA = { "avstemning.sql": "Avstemning i klassen", "meldinger.sql": "Meld fra om feil", "arsplan.sql": "Lagrede årsplaner", "spill.sql": "Konkurranser og topplister", "draape.sql": "Beryktede brett i Siste dråpe", "draape-klasse.sql": "Klasseoversikten i Siste dråpe", "draape-nokkel.sql": "Lærernøkkel, fasit og koder i Siste dråpe" };
const s = (x) => `'${x.replace(/'/g, "''")}'`;

const funk = [], ting = [];
for (const fil of FILER) {
  const db = await database([fil]);
  for (const r of (await db.query("select p.oid::regprocedure::text as sig, md5(replace(p.prosrc, chr(13), '')) as h, has_function_privilege('anon', p.oid, 'execute') as anon from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname like 'fl\\_%' order by 1")).rows) funk.push(`    (${s(fil)}, ${s(r.sig)}, ${s(r.h)}, ${r.anon})`);
  for (const r of (await db.query("select table_name as t, string_agg(column_name, ',' order by column_name) as k from information_schema.columns where table_schema = 'public' and table_name like 'fl\\_%' group by 1 order by 1")).rows) ting.push(`    (${s(fil)}, ${s(r.t)}, ${s(r.k)})`);
}
const SQL = `-- Hvilke av SQL-filene til fysikklab.no er kjørt i Supabase, og er det siste versjon?
-- Lim inn hele fila i SQL Editor i Supabase og trykk Run. Spørringen leser bare: den endrer ingenting og viser ingen data fra elever eller lærere.
-- Svaret er én rad per fil: OK, MANGLER (fila er ikke kjørt) eller KJØR PÅ NYTT (noe mangler eller er en eldre versjon).
-- Joulekalenderen er ikke med, for SQL-en til den ligger ikke i dette repoet.
--
-- Fila er laget av bygg/tester/sql-sjekk.mjs. Ikke endre den for hånd.
with
  funksjoner(fil, signatur, kode, anon) as (values
${funk.join(",\n")}
  ),
  tabeller(fil, tabell, kolonner) as (values
${ting.join(",\n")}
  ),
  funn as (
    select f.fil, f.signatur as navn, p.oid is not null as finnes,
      case when p.oid is null then 'mangler funksjonen ' || f.signatur
           when md5(replace(p.prosrc, chr(13), '')) <> f.kode then 'annen versjon av ' || f.signatur
           when has_function_privilege('anon', p.oid, 'execute') <> f.anon then 'feil tilgang til ' || f.signatur end as feil
    from funksjoner f left join pg_proc p on p.oid = to_regprocedure('public.' || f.signatur)
    union all
    select t.fil, t.tabell || '.' || k.kolonne, c.column_name is not null,
      case when c.column_name is null then 'mangler ' || t.tabell || '.' || k.kolonne end
    from tabeller t cross join lateral unnest(string_to_array(t.kolonner, ',')) as k(kolonne)
      left join information_schema.columns c on c.table_schema = 'public' and c.table_name = t.tabell and c.column_name = k.kolonne
    union all
    select 'spill.sql', 'banene', true, 'topplisten mangler de nyeste banene'
    where to_regclass('public.fl_treff_runder') is not null and not exists (select 1 from pg_constraint
      where conrelid = to_regclass('public.fl_treff_runder') and conname = 'fl_treff_runder_bane_check' and pg_get_constraintdef(oid) like '%straling%')
  )
select fil, case fil ${FILER.map((f) => `when ${s(f)} then ${s(HVA[f])}`).join(" ")} end as brukes_til,
  case when count(feil) = 0 then 'OK' when not bool_or(finnes) then 'MANGLER' else 'KJØR PÅ NYTT' end as status,
  case when bool_or(finnes) then coalesce(string_agg(feil, '; ' order by feil), '') else 'fila er ikke kjørt' end as detaljer
from funn group by fil order by fil;
`;
if (process.argv.includes("--skriv")) { fs.writeFileSync(STI, SQL); console.log("Skrev bygg/supabase/sjekk.sql"); }
sjekk(fs.existsSync(STI) && fs.readFileSync(STI, "utf8") === SQL, "sjekk.sql passer ikke til SQL-filene. Kjør: node sql-sjekk.mjs --skriv");

const svar = async (db) => Object.fromEntries((await db.query(SQL)).rows.map((r) => [r.fil, r]));
const alle = await database(FILER);
let r = await svar(alle);
for (const f of FILER) sjekk(r[f].status === "OK", `${f}: ${r[f].status} (${r[f].detaljer}), ventet OK`);
r = await svar(await database([]));
for (const f of FILER) sjekk(r[f].status === "MANGLER", `tom database: ${f} er ${r[f].status}, ventet MANGLER`);
// Eldre versjoner
await alle.exec("drop function fl_stem_tall(text, uuid, int, int, text); alter table fl_okter drop column sett; alter table fl_treff_runder drop constraint fl_treff_runder_bane_check; create or replace function fl_treff_brett(t text) returns jsonb language sql as $$ select '{}'::jsonb $$;");
r = await svar(alle);
for (const f of ["avstemning.sql", "spill.sql"]) sjekk(r[f].status === "KJØR PÅ NYTT", `gammel versjon: ${f} er ${r[f].status}`);
sjekk(/fl_stem_tall/.test(r["avstemning.sql"].detaljer) && /fl_okter\.sett/.test(r["avstemning.sql"].detaljer), `detaljer: ${r["avstemning.sql"].detaljer}`);
sjekk(/annen versjon av fl_treff_brett/.test(r["spill.sql"].detaljer) && /banene/.test(r["spill.sql"].detaljer), `detaljer: ${r["spill.sql"].detaljer}`);
for (const f of ["meldinger.sql", "arsplan.sql"]) sjekk(r[f].status === "OK", `${f} skal fortsatt være OK`);
// Å kjøre filene på nytt retter det
for (const f of FILER) await alle.exec(fs.readFileSync(path.join(ROT, "bygg/supabase", f), "utf8"));
r = await svar(alle);
for (const f of FILER) sjekk(r[f].status === "OK", `${f} kjørt på nytt: ${r[f].status} (${r[f].detaljer})`);
slutt("sql-sjekk");
