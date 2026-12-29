-- Siste dråpe på fysikklab.no (spill/siste-draape): framgangen elevene velger å dele med læreren, og telling av hvilke brett som er vanskelige.
-- Lim inn hele fila i SQL Editor i Supabase (samme prosjekt som resten) og trykk Run. Fila kan kjøres på nytt.
--
-- Slik virker det:
--   1. En elev som vil dele framgangen, får en tilfeldig kode på åtte tegn og gir den til læreren. Spillet sender tall fra nettleseren til eleven, og
--      læreren henter dem med koden på laerer/siste-draape. Den som har koden, kan bare lese. For å endre eller slette trengs den hemmelige nøkkelen,
--      som bare ligger i nettleseren til eleven.
--   2. For alle som spiller, telles antall forsøk og hvor mange som har klart hvert brett. Tallene legges rett til en sum, så ingen elev kan skilles ut.
--
-- Personvern: Det lagres ingen navn, IP-adresser eller nettleserinformasjon. Navnene læreren skriver, lagres bare i nettleseren til læreren.
-- Eleven kan slette tallene sine når som helst. Ellers slettes de når det ikke er spilt på 200 dager.
--
-- Tallene kommer fra nettleseren til eleven og er ikke juksesikre. De egner seg til å se hva som er vanskelig, ikke til vurdering.

create table if not exists fl_draape_elever (
  kode text primary key check (kode ~ '^[A-HJ-KM-NP-Z2-9]{8}$'),
  hemmelig uuid not null,
  data jsonb not null,
  laget timestamptz not null default now(),
  sist timestamptz not null default now()
);
create index if not exists fl_draape_elever_sist on fl_draape_elever (sist);
create table if not exists fl_draape_vanskegrad (
  brett text primary key check (brett ~ '^[a-z]{2,8}[0-9]?$'),
  forsok bigint not null default 0,
  klart bigint not null default 0,
  elever bigint not null default 0,          -- elever som har prøvd
  elever_klart bigint not null default 0     -- elever som har klart brettet
);
alter table fl_draape_elever enable row level security;
alter table fl_draape_vanskegrad enable row level security;
revoke all on fl_draape_elever from anon, authenticated;
revoke all on fl_draape_vanskegrad from anon, authenticated;

-- Eleven sender tallene sine. Første gang registreres koden. Dataene kan bare inneholde små bokstaver, tall og tegnene i JSON, så ingen kan sende tekst eller navn.
create or replace function fl_draape_send(p_kode text, p_hemmelig uuid, p_data jsonb) returns boolean
language plpgsql volatile security definer set search_path = public as $$
declare
  eier uuid;
begin
  if p_kode is null or p_kode !~ '^[A-HJ-KM-NP-Z2-9]{8}$' or p_hemmelig is null then raise exception 'Ugyldig kode.'; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 9000 or p_data::text !~ '^[]a-z0-9{}[":,. -]*$' then raise exception 'Ugyldige tall.'; end if;
  select hemmelig into eier from fl_draape_elever where kode = p_kode for update;
  if found then
    if eier <> p_hemmelig then raise exception 'Koden er i bruk.'; end if;
    update fl_draape_elever set data = p_data, sist = now() where kode = p_kode;
    return true;
  end if;
  if (select count(*) from fl_draape_elever where laget > now() - interval '1 hour') >= 2000 then raise exception 'Det er laget veldig mange koder den siste timen. Prøv igjen litt senere.'; end if;
  delete from fl_draape_elever where sist < now() - interval '200 days';
  insert into fl_draape_elever (kode, hemmelig, data) values (p_kode, p_hemmelig, p_data);
  return true;
end $$;

-- Eleven slutter å dele, og tallene slettes med en gang
create or replace function fl_draape_slett(p_kode text, p_hemmelig uuid) returns boolean
language plpgsql volatile security definer set search_path = public as $$
begin
  delete from fl_draape_elever where kode = p_kode and hemmelig = p_hemmelig;
  return found;
end $$;

-- Læreren henter tallene for kodene sine: { kode: { data, sist } }. Koder som ikke finnes, er ikke med.
create or replace function fl_draape_klasse(p_koder text[]) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(array_length(p_koder, 1), 0) > 150 then raise exception 'For mange koder på en gang.'; end if;
  return coalesce((select jsonb_object_agg(kode, jsonb_build_object('data', data, 'sist', sist)) from fl_draape_elever where kode = any(p_koder)), '{}'::jsonb);
end $$;

-- Legger til i summene for alle: { brett: [forsøk, klart, ny elev (0/1), klart for første gang (0/1)] }
create or replace function fl_draape_tell(p_tall jsonb) returns void
language plpgsql volatile security definer set search_path = public as $$
declare
  r record;
  n int[];
begin
  if p_tall is null or jsonb_typeof(p_tall) <> 'object' or length(p_tall::text) > 2000 then raise exception 'Ugyldige tall.'; end if;
  for r in select key, value from jsonb_each(p_tall) order by key loop
    if r.key !~ '^[a-z]{2,8}[0-9]?$' or r.value::text !~ '^\[[0-9]{1,3}, [0-9]{1,3}, [01], [01]\]$' then raise exception 'Ugyldige tall.'; end if;
    n := array(select x::int from jsonb_array_elements_text(r.value) x);
    if n[2] > n[1] or n[4] > n[2] then raise exception 'Ugyldige tall.'; end if;
    if not exists (select 1 from fl_draape_vanskegrad where brett = r.key) and (select count(*) from fl_draape_vanskegrad) >= 100 then continue; end if;
    insert into fl_draape_vanskegrad as v (brett, forsok, klart, elever, elever_klart) values (r.key, n[1], n[2], n[3], n[4])
      on conflict (brett) do update set forsok = v.forsok + excluded.forsok, klart = v.klart + excluded.klart, elever = v.elever + excluded.elever, elever_klart = v.elever_klart + excluded.elever_klart;
  end loop;
end $$;

-- Summene for alle elever: { brett: [forsøk, klart, elever, elever som har klart det] }. Brett færre enn 10 har prøvd, er ikke med.
create or replace function fl_draape_vansker() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(brett, jsonb_build_array(forsok, klart, elever, elever_klart)), '{}'::jsonb) from fl_draape_vanskegrad where elever >= 10
$$;

revoke all on function fl_draape_send(text, uuid, jsonb) from public, anon, authenticated;
revoke all on function fl_draape_slett(text, uuid) from public, anon, authenticated;
revoke all on function fl_draape_klasse(text[]) from public, anon, authenticated;
revoke all on function fl_draape_tell(jsonb) from public, anon, authenticated;
revoke all on function fl_draape_vansker() from public, anon, authenticated;
grant execute on function fl_draape_send(text, uuid, jsonb) to anon, authenticated;
grant execute on function fl_draape_slett(text, uuid) to anon, authenticated;
grant execute on function fl_draape_klasse(text[]) to anon, authenticated;
grant execute on function fl_draape_tell(jsonb) to anon, authenticated;
grant execute on function fl_draape_vansker() to anon, authenticated;

-- Oversikt (kjør i SQL Editor):
--   select brett, forsok, elever, elever_klart, round(100.0 * elever_klart / nullif(elever, 0)) as prosent_klart from fl_draape_vanskegrad order by prosent_klart;
--   select count(*) as elever_som_deler, max(sist) as sist from fl_draape_elever;
