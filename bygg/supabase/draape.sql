-- Siste dråpe på fysikklab.no (spill/siste-draape): telling av hvor mange som har prøvd og klart brettene elevene lager selv.
-- Lim inn hele fila i SQL Editor i Supabase (samme prosjekt som joulekalenderen og avstemningen) og trykk Run. Fila kan kjøres på nytt.
--
-- Slik virker det: Når en elev kopierer lenken til brettet sitt, registreres brettet med en nøkkel som er regnet ut fra selve brettet
-- (nokkel i js/spill/draape-egne.js). Den som flyr brettet, telles når hen har klart det eller har avsluttet tre forsøk. Et brett er beryktet når
-- minst 10 har prøvd og under 30 % har klart det. Tallene i nettleseren kommer fra fl_draape_tall, så grensene står bare der.
--
-- Personvern: Det lagres ingen navn, IP-adresser eller nettleserinformasjon. p_elev er en tilfeldig kode nettleseren lager på nytt for
-- hvert brett, så det går ikke an å se at den samme eleven har prøvd to brett. Brettene selv lagres ikke, bare nøkkelen.
--
-- Tellingen er ikke juksesikker: Den som tømmer nettleseren, kan telles to ganger. Derfor er belønningen i spillet liten.

create table if not exists fl_draape_brett (
  id text primary key check (id ~ '^[0-9a-f]{32}$'),
  hemmelig uuid not null,                    -- koden til den som delte brettet først
  laget timestamptz not null default now(),
  beryktet timestamptz                       -- første gang brettet ble beryktet
);
create table if not exists fl_draape_forsok (
  brett text not null references fl_draape_brett (id) on delete cascade,
  elev uuid not null,
  klart boolean not null default false,
  sist timestamptz not null default now(),
  primary key (brett, elev)
);
create index if not exists fl_draape_forsok_sist on fl_draape_forsok (sist);
alter table fl_draape_brett enable row level security;
alter table fl_draape_forsok enable row level security;
revoke all on fl_draape_brett from anon, authenticated;
revoke all on fl_draape_forsok from anon, authenticated;

-- Tallene for ett brett. fikk er sann når brettet er eller har vært beryktet, så den som laget det, ikke mister belønningen.
create or replace function fl_draape_tall(p_brett text) returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object('provd', n, 'klart', k, 'beryktet', n >= 10 and k < 0.3 * n, 'fikk', b.beryktet is not null or (n >= 10 and k < 0.3 * n), 'minst', 10, 'grense', 30)
  from fl_draape_brett b, lateral (select count(*) as n, count(*) filter (where klart) as k from fl_draape_forsok where brett = b.id) t
  where b.id = p_brett
$$;

-- Registrerer et brett som deles. Bare den første som deler et brett, står som eier. En kopi av brettet har samme nøkkel.
create or replace function fl_draape_del(p_brett text, p_hemmelig uuid) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  if p_brett is null or p_brett !~ '^[0-9a-f]{32}$' or p_hemmelig is null then raise exception 'Ugyldig brett.'; end if;
  if not exists (select 1 from fl_draape_brett where id = p_brett) then
    if (select count(*) from fl_draape_brett where laget > now() - interval '1 hour') >= 1000 then raise exception 'Det er delt veldig mange brett den siste timen. Prøv igjen litt senere.'; end if;
    delete from fl_draape_brett b where laget < now() - interval '400 days' and not exists (select 1 from fl_draape_forsok where brett = b.id and sist > now() - interval '400 days');
    insert into fl_draape_brett (id, hemmelig) values (p_brett, p_hemmelig) on conflict do nothing;
  end if;
  return fl_draape_tall(p_brett) || jsonb_build_object('eier', (select hemmelig = p_hemmelig from fl_draape_brett where id = p_brett));
end $$;

-- En elev har prøvd eller klart et brett. Hver elev telles én gang. Gir null når brettet ikke er registrert.
-- beryktet er sann også når brettet var beryktet rett før denne eleven klarte det.
create or replace function fl_draape_forsok(p_brett text, p_elev uuid, p_klart boolean) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  foer jsonb;
  naa jsonb;
begin
  if p_elev is null or p_klart is null then raise exception 'Ugyldig forsøk.'; end if;
  perform 1 from fl_draape_brett where id = p_brett for update;
  if not found then return null; end if;
  if (select count(*) from fl_draape_forsok where sist > now() - interval '1 hour') >= 5000 then raise exception 'Det er registrert veldig mange forsøk den siste timen.'; end if;
  foer := fl_draape_tall(p_brett);
  insert into fl_draape_forsok as f (brett, elev, klart) values (p_brett, p_elev, p_klart)
    on conflict (brett, elev) do update set klart = f.klart or excluded.klart, sist = now();
  naa := fl_draape_tall(p_brett);
  if (naa ->> 'beryktet')::boolean then update fl_draape_brett set beryktet = coalesce(beryktet, now()) where id = p_brett; end if;
  return naa || jsonb_build_object('beryktet', (foer ->> 'beryktet')::boolean or (naa ->> 'beryktet')::boolean);
end $$;

-- Tallene for flere brett: { nøkkel: tall }. Brett som ikke er registrert, er ikke med.
create or replace function fl_draape_status(p_brett text[]) returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if coalesce(array_length(p_brett, 1), 0) > 100 then raise exception 'For mange brett.'; end if;
  return coalesce((select jsonb_object_agg(b.id, fl_draape_tall(b.id)) from fl_draape_brett b where b.id = any(p_brett)), '{}'::jsonb);
end $$;

revoke all on function fl_draape_tall(text) from public, anon, authenticated;
revoke all on function fl_draape_del(text, uuid) from public, anon, authenticated;
revoke all on function fl_draape_forsok(text, uuid, boolean) from public, anon, authenticated;
revoke all on function fl_draape_status(text[]) from public, anon, authenticated;
grant execute on function fl_draape_del(text, uuid) to anon, authenticated;
grant execute on function fl_draape_forsok(text, uuid, boolean) to anon, authenticated;
grant execute on function fl_draape_status(text[]) to anon, authenticated;

-- Oversikt (kjør i SQL Editor):
--   select b.laget::date, b.beryktet::date, t.* from fl_draape_brett b, lateral jsonb_to_record(fl_draape_tall(b.id)) as t(provd int, klart int) order by t.provd desc limit 50;
