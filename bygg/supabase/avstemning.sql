-- Avstemning i klassen på fysikklab.no/avstemning: læreren viser et spørsmål på tavla, elevene svarer anonymt på mobilen.
-- Lim inn hele fila i SQL Editor i Supabase (samme prosjekt som joulekalenderen) og trykk Run. Fila kan kjøres på nytt.
--
-- Sikkerhet: Nettsiden får ikke lese tabellene direkte, bare kalle funksjonene fl_ny_okt, fl_styr, fl_status, fl_bli_med, fl_stem,
-- fl_stem_tall og fl_resultat. Elevene har ingen navn, bare en tilfeldig id fra nettleseren. Bare læreren (med den hemmelige nøkkelen
-- fra fl_ny_okt) kan styre en økt og se resultatene. Økter slettes automatisk etter ett døgn.

create table if not exists fl_okter (
  id uuid primary key default gen_random_uuid(),
  kode text unique not null,                    -- 5 tegn som elevene skriver inn
  hemmelig uuid not null default gen_random_uuid(),   -- bare lærerens nettleser har denne
  test text check (test ~ '^begrep-[a-z0-9-]{1,40}$'),   -- begrepstesten, eller null for egne spørsmål
  spm int not null default 0 check (spm between 0 and 99),   -- spørsmålet som vises (fra 0)
  antall int not null default 4 check (antall between 2 and 6),   -- antall alternativer
  runde int not null default 1 check (runde between 1 and 2),
  aapen boolean not null default false,         -- tar imot svar
  fasit text check (fasit ~ '^[A-F]$'),         -- riktig svar, settes når læreren viser det
  opprettet timestamptz not null default now(),
  endret timestamptz not null default now()
);

create table if not exists fl_stemmer (
  okt_id uuid not null references fl_okter on delete cascade,
  spm int not null,
  runde int not null,
  elev uuid not null,
  valg text not null check (valg ~ '^[A-F]$'),
  levert timestamptz not null default now(),
  primary key (okt_id, spm, runde, elev)
);

-- Venterom (fra 7.12.2026): før læreren starter, ser elevene ingen spørsmål og kan ikke svare.
-- Økter som fantes da kolonnen kom, regnes som startet. Nye økter starter i venterommet.
alter table fl_okter add column if not exists startet boolean not null default true;
alter table fl_okter alter column startet set default false;

-- Elevene som er med i en økt (bare en tilfeldig id), så læreren ser hvor mange som har koblet seg på.
-- Elever kan bli med når som helst, også etter at læreren har startet.
create table if not exists fl_deltakere (
  okt_id uuid not null references fl_okter on delete cascade,
  elev uuid not null,
  kom timestamptz not null default now(),
  primary key (okt_id, elev)
);

-- Regnespørsmål (fra 8.12.2026): en økt kan bruke et oppgavesett fra oppgavegeneratoren (fysikklab.no/oppgaver).
-- sett er settkoden fra lenken (mal-id og frø), så alle nettleserne lager de samme oppgavene. Hver deloppgave er ett
-- spørsmål. Elevene svarer med en bokstav (flervalg) eller et tall (tekst, maks 40 tegn), som læreren sorterer i nettleseren.
-- fasit 'T' betyr at riktig svar på et regnespørsmål vises.
alter table fl_okter add column if not exists sett text check (sett ~ '^[A-Za-z0-9_-]+$' and char_length(sett) <= 4000);
alter table fl_okter drop constraint if exists fl_okter_spm_check;
alter table fl_okter add constraint fl_okter_spm_check check (spm between 0 and 199);
alter table fl_okter drop constraint if exists fl_okter_fasit_check;
alter table fl_okter add constraint fl_okter_fasit_check check (fasit ~ '^[A-FT]$');
alter table fl_stemmer alter column valg drop not null;
alter table fl_stemmer add column if not exists tall text check (char_length(tall) between 1 and 40);
alter table fl_stemmer drop constraint if exists fl_stemmer_valg_eller_tall;
alter table fl_stemmer add constraint fl_stemmer_valg_eller_tall check (valg is not null or tall is not null);

alter table fl_okter enable row level security;
alter table fl_stemmer enable row level security;
alter table fl_deltakere enable row level security;

-- Tilstanden elevene ser (uten hemmelig nøkkel)
create or replace function fl_tilstand(o fl_okter) returns json language sql stable as $$
  select json_build_object('kode', o.kode, 'test', o.test, 'spm', o.spm, 'antall', o.antall, 'runde', o.runde,
    'aapen', o.aapen, 'fasit', o.fasit, 'startet', o.startet, 'endret', o.endret, 'sett', o.sett)
$$;

-- Ny økt. p_test er en begrepstest (for eksempel begrep-energi) eller null for egne spørsmål på tavla.
-- p_sett er et oppgavesett fra oppgavegeneratoren (da er p_test null).
drop function if exists fl_ny_okt(text, int);
create or replace function fl_ny_okt(p_test text, p_antall int default 4, p_sett text default null) returns json
language plpgsql volatile security definer set search_path = public as $$
declare
  a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   -- uten 0/O og 1/I
  k text; b bytea; i int; o fl_okter;
begin
  delete from fl_okter where opprettet < now() - interval '1 day';
  if (select count(*) from fl_okter where opprettet > now() - interval '10 minutes') > 300 then
    raise exception 'Det er startet veldig mange avstemninger akkurat nå. Prøv igjen om litt.';
  end if;
  if p_test is not null and p_test !~ '^begrep-[a-z0-9-]{1,40}$' then raise exception 'Ukjent begrepstest.'; end if;
  if p_sett is not null and (p_sett !~ '^[A-Za-z0-9_-]+$' or char_length(p_sett) > 4000) then raise exception 'Ugyldig oppgavesett.'; end if;
  loop
    b := uuid_send(gen_random_uuid()); k := '';
    foreach i in array array[0, 1, 2, 3, 4] loop k := k || substr(a, 1 + get_byte(b, i) % 32, 1); end loop;
    exit when not exists (select 1 from fl_okter where kode = k);
  end loop;
  insert into fl_okter (kode, test, sett, antall) values (k, p_test, p_sett, greatest(2, least(6, coalesce(p_antall, 4)))) returning * into o;
  return json_build_object('kode', o.kode, 'hemmelig', o.hemmelig, 'tilstand', fl_tilstand(o));
end $$;

-- Læreren endrer tilstanden: p_tilstand = {"startet": true, "spm": 2, "antall": 4, "runde": 1, "aapen": true, "fasit": null}.
-- Felt som mangler, blir som før. "fasit": null fjerner fasiten.
create or replace function fl_styr(p_kode text, p_hemmelig uuid, p_tilstand jsonb) returns json
language plpgsql volatile security definer set search_path = public as $$
declare o fl_okter;
begin
  select * into o from fl_okter where kode = upper(btrim(p_kode)) and hemmelig = p_hemmelig and opprettet > now() - interval '1 day';
  if not found then raise exception 'Avstemningen finnes ikke lenger. Start en ny.'; end if;
  begin
    update fl_okter set
      spm = coalesce((p_tilstand->>'spm')::int, spm),
      antall = coalesce((p_tilstand->>'antall')::int, antall),
      runde = coalesce((p_tilstand->>'runde')::int, runde),
      aapen = coalesce((p_tilstand->>'aapen')::boolean, aapen),
      startet = coalesce((p_tilstand->>'startet')::boolean, startet),
      fasit = case when p_tilstand ? 'fasit' then p_tilstand->>'fasit' else fasit end,
      endret = now()
    where id = o.id returning * into o;
  exception when others then raise exception 'Ugyldig tilstand.';
  end;
  return fl_tilstand(o);
end $$;

-- En elev kobler seg på, før eller etter at læreren har startet. Gir samme tilstand som fl_status.
create or replace function fl_bli_med(p_kode text, p_elev uuid) returns json
language plpgsql volatile security definer set search_path = public as $$
declare o fl_okter;
begin
  select * into o from fl_okter where kode = upper(btrim(p_kode)) and opprettet > now() - interval '1 day';
  if not found then raise exception 'Fant ingen avstemning med koden %. Sjekk koden på tavla.', upper(btrim(p_kode)); end if;
  if not exists (select 1 from fl_deltakere where okt_id = o.id and elev = p_elev) then
    if (select count(*) from fl_deltakere where okt_id = o.id) >= 500 then raise exception 'Avstemningen er full.'; end if;
    insert into fl_deltakere (okt_id, elev) values (o.id, p_elev) on conflict do nothing;
  end if;
  return fl_tilstand(o);
end $$;

-- Det elevene henter hvert par sekund
create or replace function fl_status(p_kode text) returns json
language plpgsql stable security definer set search_path = public as $$
declare o fl_okter;
begin
  select * into o from fl_okter where kode = upper(btrim(p_kode)) and opprettet > now() - interval '1 day';
  if not found then raise exception 'Fant ingen avstemning med koden %. Sjekk koden på tavla.', upper(btrim(p_kode)); end if;
  return fl_tilstand(o);
end $$;

-- En elev svarer. Spørsmålet og runden må være de som vises nå, og avstemningen må være åpen. Et nytt svar erstatter det forrige.
create or replace function fl_stem(p_kode text, p_elev uuid, p_spm int, p_runde int, p_valg text) returns json
language plpgsql volatile security definer set search_path = public as $$
declare o fl_okter;
begin
  select * into o from fl_okter where kode = upper(btrim(p_kode)) and opprettet > now() - interval '1 day';
  if not found then raise exception 'Fant ingen avstemning med denne koden.'; end if;
  if not o.startet or not o.aapen or o.spm <> p_spm or o.runde <> p_runde then raise exception 'Avstemningen for dette spørsmålet er stengt.'; end if;
  if p_valg !~ '^[A-F]$' or position(p_valg in left('ABCDEF', o.antall)) = 0 then raise exception 'Ugyldig svar.'; end if;
  insert into fl_stemmer (okt_id, spm, runde, elev, valg) values (o.id, o.spm, o.runde, p_elev, p_valg)
  on conflict (okt_id, spm, runde, elev) do update set valg = excluded.valg, tall = null, levert = now();
  return json_build_object('valg', p_valg, 'spm', o.spm, 'runde', o.runde);
end $$;

-- En elev svarer med et tall på et regnespørsmål. Teksten lagres som eleven skrev den, og læreren tolker den.
create or replace function fl_stem_tall(p_kode text, p_elev uuid, p_spm int, p_runde int, p_tall text) returns json
language plpgsql volatile security definer set search_path = public as $$
declare o fl_okter; t text := btrim(coalesce(p_tall, ''));
begin
  select * into o from fl_okter where kode = upper(btrim(p_kode)) and opprettet > now() - interval '1 day';
  if not found then raise exception 'Fant ingen avstemning med denne koden.'; end if;
  if not o.startet or not o.aapen or o.spm <> p_spm or o.runde <> p_runde then raise exception 'Avstemningen for dette spørsmålet er stengt.'; end if;
  if o.sett is null then raise exception 'Denne avstemningen har ikke regnespørsmål.'; end if;
  if char_length(t) not between 1 and 40 then raise exception 'Skriv et tall (høyst 40 tegn).'; end if;
  insert into fl_stemmer (okt_id, spm, runde, elev, valg, tall) values (o.id, o.spm, o.runde, p_elev, null, t)
  on conflict (okt_id, spm, runde, elev) do update set tall = excluded.tall, valg = null, levert = now();
  return json_build_object('tall', t, 'spm', o.spm, 'runde', o.runde);
end $$;

-- Resultatet for spørsmålet som vises: antall svar per alternativ i hver runde. Bare for læreren.
create or replace function fl_resultat(p_kode text, p_hemmelig uuid) returns json
language plpgsql stable security definer set search_path = public as $$
declare o fl_okter;
begin
  select * into o from fl_okter where kode = upper(btrim(p_kode)) and hemmelig = p_hemmelig;
  if not found then raise exception 'Avstemningen finnes ikke lenger. Start en ny.'; end if;
  return json_build_object(
    'tilstand', fl_tilstand(o),
    'runder', coalesce((select json_object_agg(runde, fordeling) from (
      select runde, json_object_agg(valg, n) as fordeling from (
        select runde, valg, count(*) as n from fl_stemmer where okt_id = o.id and spm = o.spm and valg is not null group by runde, valg) t
      group by runde) r), '{}'::json),
    'tall', coalesce((select json_object_agg(runde, svar) from (
      select runde, json_agg(tall order by levert) as svar from fl_stemmer where okt_id = o.id and spm = o.spm and tall is not null
      group by runde) r), '{}'::json),
    'elever', (select count(*) from (select elev from fl_deltakere where okt_id = o.id
                union select elev from fl_stemmer where okt_id = o.id) e)
  );
end $$;

revoke all on fl_okter, fl_stemmer, fl_deltakere from anon, authenticated;
revoke all on function fl_tilstand(fl_okter) from public, anon, authenticated;
revoke all on function fl_ny_okt(text, int, text), fl_styr(text, uuid, jsonb), fl_status(text), fl_bli_med(text, uuid), fl_stem(text, uuid, int, int, text),
  fl_stem_tall(text, uuid, int, int, text), fl_resultat(text, uuid) from public;
grant execute on function fl_ny_okt(text, int, text), fl_styr(text, uuid, jsonb), fl_status(text), fl_bli_med(text, uuid), fl_stem(text, uuid, int, int, text),
  fl_stem_tall(text, uuid, int, int, text), fl_resultat(text, uuid) to anon, authenticated;
