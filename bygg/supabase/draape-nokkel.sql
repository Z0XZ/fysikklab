-- Siste dråpe på fysikklab.no (spill/siste-draape): lærernøkkelen, fasiten og kodene som åpner brett for en klasse.
-- Lim inn hele fila i SQL Editor i Supabase (samme prosjekt som resten) og trykk Run. Fila kan kjøres på nytt.
--
-- Slik virker det:
--   1. Lærernøkkelen lages med «python3 bygg/laerernokkel.py ny» og ligger i nøkkelringen på Mac-en. Her lagres bare et kontrolltall (SHA-256), som
--      ikke kan regnes tilbake til nøkkelen. Skriptet gir linja som legger det inn.
--   2. Fasiten lastes opp med «python3 bygg/laerernokkel.py fasit» og sendes bare ut når nøkkelen er riktig. Den ligger ikke i repoet.
--   3. Den som har nøkkelen, lager koder på laerer/siste-draape. En kode åpner bestemte brett til den går ut. Koden gir aldri fasiten.
--
-- Nøkkelen er tilfeldig og har 28 tegn (138 bit), så den kan ikke gjettes. Kodene er korte og kan deles fritt.

create table if not exists fl_draape_laerer (
  hash text primary key check (hash ~ '^[0-9a-f]{64}$'),
  laget timestamptz not null default now()
);
create table if not exists fl_draape_fasit (
  id int primary key default 1 check (id = 1),
  tekst text not null,
  endret timestamptz not null default now()
);
create table if not exists fl_draape_koder (
  kode text primary key check (kode ~ '^[A-HJ-KM-NP-Z2-9]{6}$'),
  aapne text not null,
  til timestamptz not null,
  laget timestamptz not null default now()
);
alter table fl_draape_laerer enable row level security;
alter table fl_draape_fasit enable row level security;
alter table fl_draape_koder enable row level security;
revoke all on fl_draape_laerer from anon, authenticated;
revoke all on fl_draape_fasit from anon, authenticated;
revoke all on fl_draape_koder from anon, authenticated;

-- Er nøkkelen riktig? Små bokstaver, mellomrom og bindestreker spiller ingen rolle.
create or replace function fl_draape_laerer_ok(p_nokkel text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from fl_draape_laerer where hash = encode(sha256(convert_to(upper(regexp_replace(coalesce(p_nokkel, ''), '[^A-Za-z0-9]', '', 'g')), 'UTF8')), 'hex'))
$$;

create or replace function fl_draape_inn(p_nokkel text) returns boolean
language sql stable security definer set search_path = public as $$
  select fl_draape_laerer_ok(p_nokkel)
$$;

-- Fasiten: { tekst, endret }, eller null når den ikke er lastet opp
create or replace function fl_draape_fasit_hent(p_nokkel text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not fl_draape_laerer_ok(p_nokkel) then raise exception 'Nøkkelen er ikke riktig.'; end if;
  return (select jsonb_build_object('tekst', tekst, 'endret', endret) from fl_draape_fasit where id = 1);
end $$;

create or replace function fl_draape_fasit_lagre(p_nokkel text, p_tekst text) returns timestamptz
language plpgsql volatile security definer set search_path = public as $$
begin
  if not fl_draape_laerer_ok(p_nokkel) then raise exception 'Nøkkelen er ikke riktig.'; end if;
  if p_tekst is null or length(p_tekst) not between 100 and 400000 then raise exception 'Fasiten er tom eller for stor.'; end if;
  insert into fl_draape_fasit (id, tekst) values (1, p_tekst) on conflict (id) do update set tekst = excluded.tekst, endret = now();
  return now();
end $$;

-- Ny kode som åpner brettene i p_aapne (id-er med komma mellom) i p_dager dager: { kode, aapne, til }
create or replace function fl_draape_kode_lag(p_nokkel text, p_aapne text, p_dager int) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  tegn constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  k text;
  slutt timestamptz;
  b bytea;
begin
  if not fl_draape_laerer_ok(p_nokkel) then raise exception 'Nøkkelen er ikke riktig.'; end if;
  if p_aapne is null or length(p_aapne) > 400 or p_aapne !~ '^[a-z0-9]{2,12}(,[a-z0-9]{2,12})*$' then raise exception 'Velg minst ett brett.'; end if;
  if p_dager is null or p_dager not between 1 and 300 then raise exception 'Koden kan vare fra 1 til 300 dager.'; end if;
  delete from fl_draape_koder where til < now() - interval '30 days';
  -- til midnatt norsk tid, så koden varer hele den siste dagen
  slutt := (date_trunc('day', now() at time zone 'Europe/Oslo') + make_interval(days => p_dager)) at time zone 'Europe/Oslo';
  loop
    b := decode(replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), 'hex');
    select string_agg(substr(tegn, 1 + (get_byte(b, i) + 256 * get_byte(b, i + 16)) % 31, 1), '' order by i) into k from generate_series(0, 5) i;
    exit when not exists (select 1 from fl_draape_koder where kode = k);
  end loop;
  insert into fl_draape_koder (kode, aapne, til) values (k, p_aapne, slutt);
  return jsonb_build_object('kode', k, 'aapne', p_aapne, 'til', slutt);
end $$;

-- Det koden åpner: { aapne, til }, eller null når koden ikke finnes eller har gått ut
create or replace function fl_draape_kode(p_kode text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('aapne', aapne, 'til', til) from fl_draape_koder where kode = upper(btrim(coalesce(p_kode, ''))) and til > now()
$$;

-- Kodene som virker nå, de nyeste først
create or replace function fl_draape_kodene(p_nokkel text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not fl_draape_laerer_ok(p_nokkel) then raise exception 'Nøkkelen er ikke riktig.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('kode', kode, 'aapne', aapne, 'til', til) order by laget desc) from fl_draape_koder where til > now()), '[]'::jsonb);
end $$;

create or replace function fl_draape_kode_slett(p_nokkel text, p_kode text) returns boolean
language plpgsql volatile security definer set search_path = public as $$
begin
  if not fl_draape_laerer_ok(p_nokkel) then raise exception 'Nøkkelen er ikke riktig.'; end if;
  delete from fl_draape_koder where kode = p_kode;
  return found;
end $$;

revoke all on function fl_draape_laerer_ok(text) from public, anon, authenticated;
revoke all on function fl_draape_inn(text) from public, anon, authenticated;
revoke all on function fl_draape_fasit_hent(text) from public, anon, authenticated;
revoke all on function fl_draape_fasit_lagre(text, text) from public, anon, authenticated;
revoke all on function fl_draape_kode_lag(text, text, int) from public, anon, authenticated;
revoke all on function fl_draape_kode(text) from public, anon, authenticated;
revoke all on function fl_draape_kodene(text) from public, anon, authenticated;
revoke all on function fl_draape_kode_slett(text, text) from public, anon, authenticated;
grant execute on function fl_draape_inn(text) to anon, authenticated;
grant execute on function fl_draape_fasit_hent(text) to anon, authenticated;
grant execute on function fl_draape_fasit_lagre(text, text) to anon, authenticated;
grant execute on function fl_draape_kode_lag(text, text, int) to anon, authenticated;
grant execute on function fl_draape_kode(text) to anon, authenticated;
grant execute on function fl_draape_kodene(text) to anon, authenticated;
grant execute on function fl_draape_kode_slett(text, text) to anon, authenticated;
