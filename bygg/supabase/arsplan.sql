-- Lagrede årsplaner på fysikklab.no/laerer/arsplan (js/arsplan.js), uten innlogging.
-- Lim inn hele fila i SQL Editor i Supabase (samme prosjekt som avstemningen og spillene) og trykk Run. Fila kan kjøres på nytt.
--
-- Slik virker det:
--   «Lagre planen» gir en kode (6 tegn) og en hemmelig nøkkel. Elevlenken har bare koden (?plan=K7X2QM) og kan bare lese.
--   Redigeringslenken har også nøkkelen (#n=…, etter # så den ikke sendes til serveren som en del av adressen).
--   Med nøkkelen kan læreren endre eller slette planen. Nøkkelen lagres bare som SHA-256 i databasen.
--   En plan er innstillingene (skoleår, start- og sluttuke, ferier, uker per tema), et valgfritt navn og meldinger til elevene per uke.
--   Det lagres ingen IP-adresse, e-post eller konto. Siden ber lærerne om å ikke skrive personopplysninger i navn og meldinger.
--
-- Sikkerhet: Nettsiden kan bare kalle funksjonene fl_arsplan_*. Tabellen kan ikke leses direkte.
-- Alle kan lese en plan de har koden til, så planene skal ikke inneholde noe hemmelig.

create table if not exists fl_arsplaner (
  kode text primary key check (kode ~ '^[A-HJ-NP-Z2-9]{6}$'),
  nokkel_hash text not null,
  fag text not null check (fag in ('f1', 'f2')),
  navn text not null default '' check (char_length(navn) <= 60),
  innst jsonb not null default '{}'::jsonb,       -- { aar, start, slutt, ferie: [uker] | null, u: [uker per tema] | null }
  notater jsonb not null default '{}'::jsonb,     -- { "2026-50": "Prøve torsdag", … } (ISO-år og uke)
  laget timestamptz not null default now(),
  endret timestamptz not null default now(),
  hentet timestamptz not null default now()       -- sist noen åpnet planen (oppdateres høyst én gang i døgnet)
);

alter table fl_arsplaner enable row level security;

-- Sjekker innholdet før det lagres
create or replace function fl_arsplan_sjekk(p_fag text, p_navn text, p_innst jsonb, p_notater jsonb)
returns void
language plpgsql immutable set search_path = public as $$
declare
  k text; v jsonb;
begin
  if p_fag is null or p_fag not in ('f1', 'f2') then raise exception 'Ukjent fag.'; end if;
  if char_length(coalesce(p_navn, '')) > 60 then raise exception 'Navnet kan ha høyst 60 tegn.'; end if;
  if p_innst is null or jsonb_typeof(p_innst) <> 'object' or char_length(p_innst::text) > 2000 then raise exception 'Ugyldige innstillinger.'; end if;
  if p_notater is null or jsonb_typeof(p_notater) <> 'object' or char_length(p_notater::text) > 30000 then raise exception 'For mange eller for lange meldinger.'; end if;
  if (select count(*) from jsonb_object_keys(p_notater)) > 60 then raise exception 'Planen kan ha høyst 60 meldinger.'; end if;
  for k, v in select * from jsonb_each(p_notater) loop
    if k !~ '^20[0-9]{2}-[0-9]{1,2}$' then raise exception 'Ugyldig uke i meldingene.'; end if;
    if jsonb_typeof(v) <> 'string' or char_length(v #>> '{}') > 400 then raise exception 'En melding kan ha høyst 400 tegn.'; end if;
  end loop;
end $$;

create or replace function fl_arsplan_hash(p_nokkel text)
returns text
language sql immutable set search_path = public as $$
  select encode(sha256(convert_to(coalesce(p_nokkel, ''), 'UTF8')), 'hex')
$$;

-- Ny plan: gir { kode, nokkel }
create or replace function fl_arsplan_lagre(p_fag text, p_navn text, p_innst jsonb, p_notater jsonb)
returns json
language plpgsql volatile security definer set search_path = public as $$
declare
  tegn constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  k text; n text; i int;
begin
  perform fl_arsplan_sjekk(p_fag, p_navn, p_innst, p_notater);
  -- Vern mot søppel: høyst 300 nye planer i timen til sammen
  if (select count(*) from fl_arsplaner where laget > now() - interval '1 hour') >= 300 then
    raise exception 'Det er lagret mange planer den siste timen. Prøv igjen litt senere.';
  end if;
  loop
    k := '';
    for i in 1..6 loop k := k || substr(tegn, 1 + floor(random() * 32)::int, 1); end loop;
    exit when not exists (select 1 from fl_arsplaner where kode = k);
  end loop;
  n := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into fl_arsplaner (kode, nokkel_hash, fag, navn, innst, notater)
  values (k, fl_arsplan_hash(n), p_fag, btrim(coalesce(p_navn, '')), p_innst, p_notater);
  return json_build_object('kode', k, 'nokkel', n);
end $$;

-- Les en plan (elever og lærer): { fag, navn, innst, notater, endret }
create or replace function fl_arsplan_hent(p_kode text)
returns json
language plpgsql volatile security definer set search_path = public as $$
declare
  r fl_arsplaner;
begin
  select * into r from fl_arsplaner where kode = upper(btrim(coalesce(p_kode, '')));
  if not found then raise exception 'Fant ingen plan med koden %.', upper(btrim(coalesce(p_kode, ''))); end if;
  if r.hentet < now() - interval '1 day' then update fl_arsplaner set hentet = now() where kode = r.kode; end if;
  return json_build_object('fag', r.fag, 'navn', r.navn, 'innst', r.innst, 'notater', r.notater, 'endret', r.endret);
end $$;

-- Endre en plan (krever nøkkelen). Faget kan ikke endres.
create or replace function fl_arsplan_oppdater(p_kode text, p_nokkel text, p_navn text, p_innst jsonb, p_notater jsonb)
returns json
language plpgsql volatile security definer set search_path = public as $$
declare
  r fl_arsplaner;
begin
  select * into r from fl_arsplaner where kode = upper(btrim(coalesce(p_kode, '')));
  if not found or r.nokkel_hash <> fl_arsplan_hash(p_nokkel) then
    raise exception 'Fant ikke planen, eller redigeringsnøkkelen er feil.';
  end if;
  perform fl_arsplan_sjekk(r.fag, p_navn, p_innst, p_notater);
  update fl_arsplaner set navn = btrim(coalesce(p_navn, '')), innst = p_innst, notater = p_notater, endret = now()
  where kode = r.kode;
  return json_build_object('endret', now());
end $$;

-- Slett en plan (krever nøkkelen)
create or replace function fl_arsplan_slett(p_kode text, p_nokkel text)
returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  delete from fl_arsplaner where kode = upper(btrim(coalesce(p_kode, ''))) and nokkel_hash = fl_arsplan_hash(p_nokkel);
  if not found then raise exception 'Fant ikke planen, eller redigeringsnøkkelen er feil.'; end if;
end $$;

revoke all on fl_arsplaner from anon, authenticated;
revoke all on function fl_arsplan_sjekk(text, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function fl_arsplan_hash(text) from public, anon, authenticated;
revoke all on function fl_arsplan_lagre(text, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function fl_arsplan_hent(text) from public, anon, authenticated;
revoke all on function fl_arsplan_oppdater(text, text, text, jsonb, jsonb) from public, anon, authenticated;
revoke all on function fl_arsplan_slett(text, text) from public, anon, authenticated;
grant execute on function fl_arsplan_lagre(text, text, jsonb, jsonb) to anon, authenticated;
grant execute on function fl_arsplan_hent(text) to anon, authenticated;
grant execute on function fl_arsplan_oppdater(text, text, text, jsonb, jsonb) to anon, authenticated;
grant execute on function fl_arsplan_slett(text, text) to anon, authenticated;

-- Oversikt (kjør i SQL Editor):
--   select kode, fag, navn, laget, endret, hentet, jsonb_array_length(coalesce(innst->'u', '[]')) as tilpasset, (select count(*) from jsonb_object_keys(notater)) as meldinger from fl_arsplaner order by endret desc;
-- Rydd bort planer ingen har åpnet på to år:
--   delete from fl_arsplaner where hentet < now() - interval '2 years';
