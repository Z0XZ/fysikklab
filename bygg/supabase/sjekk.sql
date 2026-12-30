-- Hvilke av SQL-filene til fysikklab.no er kjørt i Supabase, og er det siste versjon?
-- Lim inn hele fila i SQL Editor i Supabase og trykk Run. Spørringen leser bare: den endrer ingenting og viser ingen data fra elever eller lærere.
-- Svaret er én rad per fil: OK, MANGLER (fila er ikke kjørt) eller KJØR PÅ NYTT (noe mangler eller er en eldre versjon).
-- Joulekalenderen er ikke med, for SQL-en til den ligger ikke i dette repoet.
--
-- Fila er laget av bygg/tester/sql-sjekk.mjs. Ikke endre den for hånd.
with
  funksjoner(fil, signatur, kode, anon) as (values
    ('avstemning.sql', 'fl_bli_med(text,uuid)', '6f8b586d4248e244da877afa10686fe9', true),
    ('avstemning.sql', 'fl_ny_okt(text,integer,text)', 'a5240eaf107b157a9f84c99fa17d5462', true),
    ('avstemning.sql', 'fl_resultat(text,uuid)', 'ff0a5dbffd93279924309cd90736a9dc', true),
    ('avstemning.sql', 'fl_status(text)', '464081d43cb059328d6cba003a6dc3f2', true),
    ('avstemning.sql', 'fl_stem(text,uuid,integer,integer,text)', '4f84e44a5b6112b60f20bdbee216429f', true),
    ('avstemning.sql', 'fl_stem_tall(text,uuid,integer,integer,text)', '281dc106b5efd9b9bda0af657aaf45f3', true),
    ('avstemning.sql', 'fl_styr(text,uuid,jsonb)', 'd72b10d417caef2bb0b4933bd52ba996', true),
    ('avstemning.sql', 'fl_tilstand(fl_okter)', 'b99419d6f5c96c2d329ddf460f76a384', false),
    ('meldinger.sql', 'fl_meld_feil(text,text,text,text,text)', '766bf4cff7f4fbfbb7dd8511d093940f', true),
    ('arsplan.sql', 'fl_arsplan_hash(text)', 'e227ffd45cc6c70c41a466e1ef9f5409', false),
    ('arsplan.sql', 'fl_arsplan_hent(text)', '0234ce4c686b759c7e440bfbfbd30581', true),
    ('arsplan.sql', 'fl_arsplan_lagre(text,text,jsonb,jsonb)', 'f31490cca357b239a80eadf8c9f2eef5', true),
    ('arsplan.sql', 'fl_arsplan_oppdater(text,text,text,jsonb,jsonb)', '22a4d624ec8bbad58a7d28892ab89671', true),
    ('arsplan.sql', 'fl_arsplan_sjekk(text,text,jsonb,jsonb)', 'f26fcd2d13bc8ba4d85bb9bcd695a488', false),
    ('arsplan.sql', 'fl_arsplan_slett(text,text)', 'fc75b6bdaa1ae6c8ce7fcfc788660670', true),
    ('spill.sql', 'fl_treff_brett(text)', '3f1a24695eede8745bdba1562d917541', false),
    ('spill.sql', 'fl_treff_heltall(integer,integer,integer)', 'ad7960c05948cadd0aa875850abfe2ce', false),
    ('spill.sql', 'fl_treff_lagre(uuid,text,text,text)', '5c4fab85aa136e25d5102501039ee1c3', true),
    ('spill.sql', 'fl_treff_poeng(double precision,jsonb)', '43d52b0198cedbfb8430958b7d0fff2f', false),
    ('spill.sql', 'fl_treff_start(text)', '9d539ad3d3eedbd42991bbb2ad69fc24', true),
    ('spill.sql', 'fl_treff_svar(uuid,integer,double precision)', 'adf5819c9f2299cdd43c440e3f2507f2', true),
    ('spill.sql', 'fl_treff_svarliste(uuid,integer,double precision[])', 'd01d949ef77749ffc37f3fbfde425f7e', true),
    ('spill.sql', 'fl_treff_tall(double precision,double precision,integer)', '257f6a4c080f58e34e9ef3e1f11f3340', false),
    ('spill.sql', 'fl_treff_toppliste(text,text,text)', '1f12b477df61ad7952d6c12f88a7ccbc', true),
    ('draape.sql', 'fl_draape_del(text,uuid)', '12af604c9ab1f454170a89970301d167', true),
    ('draape.sql', 'fl_draape_forsok(text,uuid,boolean)', '4e44a274180a81a460870e1e969cf1df', true),
    ('draape.sql', 'fl_draape_status(text[])', '2870f0afff857202f59b1a5dde376156', true),
    ('draape.sql', 'fl_draape_tall(text)', '49ec9ecbbc85fbc4a987e0609b12e8ed', false),
    ('draape-klasse.sql', 'fl_draape_klasse(text[])', '5146767c01081ffb46f61b8887332eeb', true),
    ('draape-klasse.sql', 'fl_draape_send(text,uuid,jsonb)', 'da5ab10ae1c4989ece95125c025d0d2a', true),
    ('draape-klasse.sql', 'fl_draape_slett(text,uuid)', '0f069c08d253ef938bfb0e941cbe3875', true),
    ('draape-klasse.sql', 'fl_draape_tell(jsonb)', 'f8b7ede66aacc4d0c3f6f18be7d8bbd3', true),
    ('draape-klasse.sql', 'fl_draape_vansker()', '032d20d70c0022feeb8ff21260f34c22', true),
    ('draape-nokkel.sql', 'fl_draape_fasit_hent(text)', 'a0d859e471ec70508b3fbf890ac05f81', true),
    ('draape-nokkel.sql', 'fl_draape_fasit_lagre(text,text)', '0e086a99c99b915756c373d551e838ac', true),
    ('draape-nokkel.sql', 'fl_draape_inn(text)', '0dd924739dc20af3c15095026e3e516d', true),
    ('draape-nokkel.sql', 'fl_draape_kode(text)', '4eec500066b0d0f2320fd467adedbdf1', true),
    ('draape-nokkel.sql', 'fl_draape_kode_lag(text,text,integer)', '5b12ee3f2726ced762900ae26c94106d', true),
    ('draape-nokkel.sql', 'fl_draape_kode_slett(text,text)', 'a78195e59aabb953e3819da0b8f5181a', true),
    ('draape-nokkel.sql', 'fl_draape_kodene(text)', '88a5fc56eaa5d557f5ae6ef94d9a7a63', true),
    ('draape-nokkel.sql', 'fl_draape_laerer_ok(text)', '71e85abb62489ea9598659cd4f2b0070', false)
  ),
  tabeller(fil, tabell, kolonner) as (values
    ('avstemning.sql', 'fl_deltakere', 'elev,kom,okt_id'),
    ('avstemning.sql', 'fl_okter', 'aapen,antall,endret,fasit,hemmelig,id,kode,opprettet,runde,sett,spm,startet,test'),
    ('avstemning.sql', 'fl_stemmer', 'elev,levert,okt_id,runde,spm,tall,valg'),
    ('meldinger.sql', 'fl_meldinger', 'adresse,ferdig,id,kontakt,sendt,side,tekst,type'),
    ('arsplan.sql', 'fl_arsplaner', 'endret,fag,hentet,innst,kode,laget,navn,nokkel_hash,notater'),
    ('spill.sql', 'fl_treff_runder', 'bane,brett,ferdig,gruppe,id,lagret,navn,poeng,skjult,skole,startet,svar'),
    ('draape.sql', 'fl_draape_brett', 'beryktet,hemmelig,id,laget'),
    ('draape.sql', 'fl_draape_forsok', 'brett,elev,klart,sist'),
    ('draape-klasse.sql', 'fl_draape_elever', 'data,hemmelig,kode,laget,sist'),
    ('draape-klasse.sql', 'fl_draape_vanskegrad', 'brett,elever,elever_klart,forsok,klart'),
    ('draape-nokkel.sql', 'fl_draape_fasit', 'endret,id,tekst'),
    ('draape-nokkel.sql', 'fl_draape_koder', 'aapne,kode,laget,til'),
    ('draape-nokkel.sql', 'fl_draape_laerer', 'hash,laget')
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
select fil, case fil when 'avstemning.sql' then 'Avstemning i klassen' when 'meldinger.sql' then 'Meld fra om feil' when 'arsplan.sql' then 'Lagrede årsplaner' when 'spill.sql' then 'Konkurranser og topplister' when 'draape.sql' then 'Beryktede brett i Siste dråpe' when 'draape-klasse.sql' then 'Klasseoversikten i Siste dråpe' when 'draape-nokkel.sql' then 'Lærernøkkel, fasit og koder i Siste dråpe' end as brukes_til,
  case when count(feil) = 0 then 'OK' when not bool_or(finnes) then 'MANGLER' else 'KJØR PÅ NYTT' end as status,
  case when bool_or(finnes) then coalesce(string_agg(feil, '; ' order by feil), '') else 'fila er ikke kjørt' end as detaljer
from funn group by fil order by fil;
