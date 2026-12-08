-- «Meld fra om feil» på alle sidene på fysikklab.no: lenken i bunnteksten åpner et lite skjema (js/verktoy.js).
-- Lim inn hele fila i SQL Editor i Supabase (samme prosjekt som joulekalenderen og avstemningen) og trykk Run. Fila kan kjøres på nytt.
--
-- Sikkerhet: Nettsiden kan bare kalle funksjonen fl_meld_feil, som legger inn én melding. Ingen kan lese meldingene fra nettsiden.
-- Du leser dem i Supabase: Table Editor → fl_meldinger (eller med spørringen nederst). Det lagres ingen IP-adresse eller
-- nettleserinformasjon, bare siden, hva slags feil, teksten og eventuelt en e-postadresse som den som melder, selv skriver inn.

create table if not exists fl_meldinger (
  id bigint generated always as identity primary key,
  sendt timestamptz not null default now(),
  type text not null check (type in ('fysikk', 'tekst', 'virker-ikke', 'forslag', 'annet')),
  side text not null check (char_length(side) between 1 and 200),       -- tittelen på siden
  adresse text not null check (char_length(adresse) between 1 and 5000), -- adressen, med innstillinger og oppgavesett
  tekst text not null check (char_length(tekst) between 5 and 2000),
  kontakt text check (char_length(kontakt) <= 200),                     -- valgfritt, bare hvis den som melder vil ha svar
  ferdig boolean not null default false                                 -- kryss av i Table Editor når feilen er rettet
);

alter table fl_meldinger enable row level security;

create or replace function fl_meld_feil(p_type text, p_side text, p_adresse text, p_tekst text, p_kontakt text)
returns void
language plpgsql volatile security definer set search_path = public as $$
declare
  t text := btrim(coalesce(p_tekst, ''));
  k text := nullif(btrim(coalesce(p_kontakt, '')), '');
begin
  if p_type is null or p_type not in ('fysikk', 'tekst', 'virker-ikke', 'forslag', 'annet') then
    raise exception 'Velg hva meldingen gjelder.';
  end if;
  if char_length(t) < 5 then raise exception 'Skriv litt mer om hva som er galt.'; end if;
  if char_length(t) > 2000 then raise exception 'Meldingen er for lang. Maks 2000 tegn.'; end if;
  if k is not null and char_length(k) > 200 then raise exception 'Kontaktinformasjonen er for lang.'; end if;
  -- Vern mot søppel: maks 60 meldinger i timen til sammen
  if (select count(*) from fl_meldinger where sendt > now() - interval '1 hour') >= 60 then
    raise exception 'Det er sendt mange meldinger den siste timen. Prøv igjen litt senere.';
  end if;
  insert into fl_meldinger (type, side, adresse, tekst, kontakt)
  values (p_type, left(coalesce(nullif(btrim(p_side), ''), '(uten tittel)'), 200),
          left(coalesce(nullif(btrim(p_adresse), ''), '(ukjent)'), 5000), t, k);
end $$;

revoke all on fl_meldinger from anon, authenticated;
revoke all on function fl_meld_feil(text, text, text, text, text) from public, anon, authenticated;
grant execute on function fl_meld_feil(text, text, text, text, text) to anon, authenticated;

-- Les nye meldinger (kjør i SQL Editor):
--   select sendt, type, side, tekst, kontakt, adresse from fl_meldinger where not ferdig order by sendt desc;
