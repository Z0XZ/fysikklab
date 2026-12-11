-- Fysikkspill på fysikklab.no: konkurransen og topplisten i «Treff målet» (fysikklab.no/spill/treff-maalet)
-- «Feltlabyrinten» (spill/feltlabyrinten, banen 'felt'), «Rett i bane» (spill/rett-i-bane, banen 'bane') og
-- «Berg-og-dal-banen» (spill/berg-og-dalbane, banene 'dal1' og 'dal2'), «La det bli lys» (spill/la-det-bli-lys, banen 'strom') og
-- «Perfekt temperatur» (spill/perfekt-temperatur, banen 'varme'), «Spektrallampa» (spill/spektrallampa, banen 'spektrum'),
-- «Stjerneovnen» (spill/stjerneovnen, banen 'fusjon') og «Gullhårplaneten» (spill/gullhaarplaneten, banen 'straling').
-- Lim inn hele fila i SQL Editor i Supabase (samme prosjekt som joulekalenderen og avstemningen) og trykk Run. Fila kan kjøres på nytt.
--
-- Slik virker det: Serveren trekker tallene til alle brettene og regner ut fasit (fl_treff_brett). Nettsiden får bare tallene.
-- Eleven sender ett svar per brett (fl_treff_svar), og serveren gir poengene. Derfor kan ingen prøve seg fram eller sende inn
-- en poengsum selv. Tallene trekkes på samme måte som i js/spill/treff-brett.js, felt-brett.js, bane-brett.js, dal-brett.js,
-- strom-brett.js, varme-brett.js, spektrum-brett.js, fusjon-brett.js og straling-brett.js. Endrer du et brett der,
-- må du endre det her også.
--
-- Personvern: Det lagres ingen IP-adresse eller nettleserinformasjon. Navn, skole og gruppe er frivillige og blir bare lagret
-- når eleven selv vil stå på topplisten. Uheldige navn skjuler du i Table Editor: fl_treff_runder → kryss av i «skjult».

create table if not exists fl_treff_runder (
  id uuid primary key default gen_random_uuid(),
  bane text not null,
  brett jsonb not null,                      -- [{ type, p, fasit: [...] }, ...]
  svar jsonb not null default '[]',          -- [{ svar, poeng }, ...] i rekkefølge
  poeng int not null default 0,
  startet timestamptz not null default now(),
  ferdig timestamptz,
  navn text check (char_length(navn) <= 20),
  skole text check (char_length(skole) <= 40),
  gruppe text check (char_length(gruppe) <= 20),
  lagret timestamptz,                        -- når eleven la seg inn på topplisten
  skjult boolean not null default false      -- kryss av for å fjerne en rad fra topplisten
);
-- Gyldige baner (lagt inn på nytt, så fila virker også på en tabell fra en eldre versjon)
alter table fl_treff_runder drop constraint if exists fl_treff_runder_bane_check;
alter table fl_treff_runder add constraint fl_treff_runder_bane_check check (bane in ('f1', 'f2', 'felt', 'bane', 'dal1', 'dal2', 'strom', 'varme', 'spektrum', 'fusjon', 'straling'));
create index if not exists fl_treff_runder_liste on fl_treff_runder (bane, poeng desc) where lagret is not null;

alter table fl_treff_runder enable row level security;
revoke all on fl_treff_runder from anon, authenticated;

-- Tilfeldige tall, avrundet slik de vises på siden
create or replace function fl_treff_tall(mn float8, mx float8, des int) returns float8
language sql volatile as $$ select round((mn + (mx - mn) * random())::numeric, des)::float8 $$;
create or replace function fl_treff_heltall(mn int, mx int, steg int default 1) returns float8
language sql volatile as $$ select (mn + steg * floor(random() * (floor((mx - mn) / steg) + 1)))::float8 $$;

-- Ett brett: { type, p, fasit }. Samme regler som gen og fasit i js/spill/*-brett.js.
create or replace function fl_treff_brett(t text) returns jsonb
language plpgsql volatile as $$
declare
  g constant float8 := 9.81;
  qe constant float8 := 1.60e-19; mp constant float8 := 1.67e-27; me constant float8 := 9.11e-31; uu constant float8 := 1.66e-27;
  ioner constant float8[] := array[7, 12, 14, 16, 23, 35, 39, 40];   -- massetall, samme rekkefølge som IONER i felt-brett.js
  gk constant float8 := 6.67e-11;
  -- Jorda, Mars og månen: masse, radius og høydeområder (km) som PLANETER, HOYDE og OPP i bane-brett.js
  pm constant float8[] := array[5.97e24, 6.42e23, 7.35e22];
  pr constant float8[] := array[6.37e6, 3.39e6, 1.74e6];
  hlo constant int[] := array[200, 100, 50];
  hhi constant int[] := array[2000, 1500, 800];
  olo constant int[] := array[0, 200, 100];
  ohi constant int[] := array[0, 3000, 1500];
  -- Spektrallampa, Stjerneovnen og Gullhårplaneten: konstantene i formelsamlingen (bygg/formelsamling.py)
  hp constant float8 := 6.63e-34; lys constant float8 := 3.0e8; bohr constant float8 := 2.18e-18; sig constant float8 := 5.67e-8;
  laserl constant float8[] := array[405, 450, 520, 532, 635, 650];                                     -- LASER i spektrum-brett.js
  dmr constant float8[] := array[0.018883, 0.00351, 0.00433, 0.019703, 0.024019, 0.018622, 0.013805];   -- REAK i fusjon-brett.js
  kjz constant int[] := array[1, 1, 2, 2, 3, 3, 6, 8, 26, 28, 92, 92];                                   -- KJ i fusjon-brett.js
  kja constant int[] := array[2, 3, 3, 4, 6, 7, 12, 16, 56, 62, 235, 238];
  kjm constant float8[] := array[2.014102, 3.016049, 3.016029, 4.002603, 6.015123, 7.016003, 12.0, 15.994915, 55.934936, 61.928345, 235.04393, 238.050788];
  lv float8[];
  k1 int; k2 int;
  n int;
  a float8; b float8; c float8; x float8; y float8; z float8; w float8;
  i int := 0;
begin
  loop
    i := i + 1;
    if i > 500 then raise exception 'Fant ikke tall til brettet %', t; end if;
    case t
      when 'ballong' then
        a := fl_treff_tall(5, 30, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('h', a), 'fasit', jsonb_build_array(sqrt(2 * g * a)));
      when 'brems' then
        a := fl_treff_heltall(40, 110); b := fl_treff_heltall(25, 90);
        x := (a / 3.6) ^ 2 / (2 * b);
        if x between 1.5 and 9 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('v', a, 's', b), 'fasit', jsonb_build_array(x));
        end if;
      when 'slipp' then
        a := fl_treff_tall(1, 5, 1); b := fl_treff_tall(1, 4, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('h', a, 'u', b), 'fasit', jsonb_build_array(b * sqrt(2 * a / g)));
      when 'innhenting' then
        a := fl_treff_heltall(10, 20); b := fl_treff_heltall(20, 60); c := fl_treff_heltall(150, 400, 10);
        x := 2 * c / ((c - b) / a) ^ 2;
        if x between 1 and 8 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('vA', a, 'd', b, 'L', c), 'fasit', jsonb_build_array(x));
        end if;
      when 'fjaer' then
        a := fl_treff_tall(0.1, 0.5, 2); b := fl_treff_heltall(100, 800, 10); c := fl_treff_tall(0.2, 1.5, 2);
        x := 100 * sqrt(2 * a * g * c / b);
        if x between 2 and 30 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'kf', b, 'h', c), 'fasit', jsonb_build_array(x));
        end if;
      when 'slede' then
        a := fl_treff_heltall(10, 40); b := fl_treff_tall(0.05, 0.2, 2); c := fl_treff_tall(2, 8, 1); w := fl_treff_heltall(10, 30);
        if w > c + 2 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'mu', b, 'd', c, 'L', w), 'fasit', jsonb_build_array(b * a * g * w / c));
        end if;
      when 'stup' then
        a := fl_treff_tall(2, 20, 1); b := fl_treff_tall(3, 25, 1);
        x := b * sqrt(g / (2 * a));
        if x between 2 and 25 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('h', a, 'L', b), 'fasit', jsonb_build_array(x));
        end if;
      when 'nodpakke' then
        a := fl_treff_heltall(50, 300, 10); b := fl_treff_heltall(100, 250, 5);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('h', a, 'v', b), 'fasit', jsonb_build_array(b / 3.6 * sqrt(2 * a / g)));
      when 'flat' then
        a := fl_treff_heltall(20, 70, 5); b := fl_treff_heltall(10, 60);
        if a <> 45 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('th', a, 'L', b), 'fasit', jsonb_build_array(sqrt(g * b / sind(2 * a))));
        end if;
      when 'vinkel' then
        a := fl_treff_heltall(12, 25); b := fl_treff_heltall(8, 60);
        y := g * b / (a * a);
        if y < 0.9 and y > 0.25 then
          x := 0.5 * asind(y);
          return jsonb_build_object('type', t, 'p', jsonb_build_object('v', a, 'L', b), 'fasit', jsonb_build_array(x, 90 - x));
        end if;
      when 'kurv' then
        a := fl_treff_tall(1.8, 2.4, 1); b := fl_treff_heltall(45, 60, 5); c := fl_treff_tall(4, 7, 1);
        y := a + c * tand(b) - 3.05;
        if y > 0.3 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('h0', a, 'th', b, 'L', c), 'fasit', jsonb_build_array(sqrt(g * c * c / (2 * cosd(b) ^ 2 * y))));
        end if;
      when 'planet' then
        a := fl_treff_tall(1, 3, 1); b := fl_treff_tall(0.6, 1.8, 2); c := fl_treff_heltall(25, 65, 5); w := fl_treff_heltall(10, 40);
        z := 2 * a / (b * b);
        if c <> 45 and z between 1 and 30 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('s', a, 't', b, 'th', c, 'L', w), 'fasit', jsonb_build_array(sqrt(z * w / sind(2 * c))));
        end if;
      when 'vogn' then
        a := fl_treff_tall(2, 6, 1); b := fl_treff_heltall(10, 30); c := fl_treff_heltall(30, 60, 5);
        x := 2 * sind(c) * cosd(c); y := -2 * a * sind(c); z := -g * b;
        return jsonb_build_object('type', t, 'p', jsonb_build_object('u', a, 'x0', b, 'th', c), 'fasit', jsonb_build_array((-y + sqrt(y * y - 4 * x * z)) / (2 * x)));
      -- Feltlabyrinten. Lengder i cm (y i mm), farter som tallet foran tierpotensen, felt i mT, spenninger i V.
      when 'sving' then
        a := fl_treff_tall(2, 8, 1); b := fl_treff_heltall(8, 20);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('v', a, 'r', b), 'fasit', jsonb_build_array(1000 * mp * a * 1e5 / (qe * (b / 100))));
      when 'filter' then
        a := fl_treff_tall(2, 9, 1); b := fl_treff_heltall(20, 150, 5); c := fl_treff_tall(1, 4, 1);
        if mp * a * 1e5 / (qe * b / 1000) >= 2.5 * c / 100 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('v', a, 'B', b, 'd', c), 'fasit', jsonb_build_array(a * 1e5 * (b / 1000) * (c / 100)));
        end if;
      when 'avboy' then
        a := fl_treff_tall(1, 4, 1); b := fl_treff_heltall(4, 10); c := fl_treff_tall(2, 4, 1); w := fl_treff_heltall(3, 12);
        if w <= 4 * c then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('v', a, 'L', b, 'd', c, 'y', w),
            'fasit', jsonb_build_array(2 * (w / 1000) * me * (c / 100) * (a * 1e7) ^ 2 / (qe * (b / 100) ^ 2)));
        end if;
      when 'usving' then
        a := fl_treff_heltall(50, 300, 10); b := fl_treff_heltall(10, 30);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('B', a, 'D', b), 'fasit', jsonb_build_array(qe * (a / 1000) ^ 2 * (b / 200) ^ 2 / (2 * mp)));
      when 'kanon' then
        a := fl_treff_heltall(500, 3000, 50); b := fl_treff_heltall(4, 10); c := fl_treff_tall(2, 4, 1); w := fl_treff_heltall(3, 12);
        if w <= 4 * c then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('Ua', a, 'L', b, 'd', c, 'y', w), 'fasit', jsonb_build_array(4 * c * a * (w / 10) / (b * b)));
        end if;
      when 'masse' then
        z := fl_treff_heltall(0, 7); a := fl_treff_heltall(500, 5000, 100); b := fl_treff_heltall(10, 40);
        x := 1000 * sqrt(2 * ioner[z::int + 1] * uu * a / qe) / (b / 200);
        if x between 50 and 900 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('i', z, 'U', a, 'D', b), 'fasit', jsonb_build_array(x));
        end if;
      when 'tosving' then
        a := fl_treff_heltall(200, 5000, 50); b := fl_treff_heltall(20, 200, 5); c := fl_treff_heltall(5, 15);
        x := sqrt(2 * qe * a / mp); y := mp * x / (qe * b / 1000);
        if y between 0.05 and 0.25 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('U', a, 'B1', b, 'r2', c), 'fasit', jsonb_build_array(1000 * mp * x / (qe * c / 100)));
        end if;
      when 'begge' then
        -- Proton (0) eller elektron (1), første sving mot venstre (s = 0) eller høyre (s = 1).
        -- Fasit: B₁ og B₂ i mT med fortegn (positivt ut av skjermen). Brettet har to svar ('deler').
        n := fl_treff_heltall(0, 1)::int;
        a := case when n = 0 then fl_treff_heltall(200, 5000, 50) else fl_treff_heltall(100, 2000, 50) end;
        b := fl_treff_heltall(5, 15); c := fl_treff_heltall(5, 15); z := fl_treff_heltall(0, 1);
        y := case when n = 0 then mp else me end;          -- massen
        w := case when n = 0 then 1 else -1 end;           -- fortegnet til ladningen
        x := sqrt(2 * qe * a / y);                         -- farten
        return jsonb_build_object('type', t, 'deler', 2, 'p', jsonb_build_object('q', n, 'U', a, 'r1', b, 'r2', c, 's', z),
          'fasit', jsonb_build_array(-w * (case when z = 0 then 1 else -1 end) * 1000 * y * x / (qe * b / 100),
                                     w * (case when z = 0 then 1 else -1 end) * 1000 * y * x / (qe * c / 100)));
      -- Rett i bane. Høyder i km.
      when 'sirkel', 'kamera' then
        n := fl_treff_heltall(0, 2)::int; a := fl_treff_heltall(hlo[n + 1], hhi[n + 1], 10);
        x := pr[n + 1] + 1000 * a;
        return jsonb_build_object('type', t, 'p', jsonb_build_object('i', n, 'h', a), 'fasit', jsonb_build_array(
          case when t = 'sirkel' then sqrt(gk * pm[n + 1] / x) else 2 * pi() * sqrt(x ^ 3 / (gk * pm[n + 1])) / 60 end));
      when 'stille' then
        a := fl_treff_tall(1, 9.9, 1); b := fl_treff_tall(3, 8, 1); c := fl_treff_tall(10, 40, 1);
        x := cbrt(gk * a * 1e24 * (c * 3600) ^ 2 / (4 * pi() * pi()));
        if x >= 1.5 * b * 1e6 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('M', a, 'R', b, 'T', c), 'fasit', jsonb_build_array((x - b * 1e6) / 1000));
        end if;
      when 'opp' then
        n := fl_treff_heltall(1, 2)::int; a := fl_treff_heltall(olo[n + 1], ohi[n + 1], 50);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('i', n, 'h', a),
          'fasit', jsonb_build_array(sqrt(2 * gk * pm[n + 1] * (1 / pr[n + 1] - 1 / (pr[n + 1] + 1000 * a)))));
      when 'unnslip' then
        n := fl_treff_heltall(0, 2)::int; a := fl_treff_heltall(0, 3000, 100);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('i', n, 'h', a), 'fasit', jsonb_build_array(sqrt(2 * gk * pm[n + 1] / (pr[n + 1] + 1000 * a)) / 1000));
      when 'planetmasse' then
        a := fl_treff_tall(1.5, 9, 1); b := fl_treff_tall(1.5, 20, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('r', a, 'T', b), 'fasit', jsonb_build_array(4 * pi() * pi() * (a * 1e8) ^ 3 / (gk * (b * 86400) ^ 2)));
      -- Berg-og-dal-banen
      when 'topp' then
        a := fl_treff_heltall(10, 40); b := fl_treff_tall(3, 12, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('h1', a, 'v1', b), 'fasit', jsonb_build_array(a + b * b / (2 * g)));
      when 'bremsespor' then
        a := fl_treff_heltall(15, 50); b := fl_treff_heltall(20, 80);
        if a / b between 0.2 and 1 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('H', a, 'L', b), 'fasit', jsonb_build_array(a / b));
        end if;
      when 'friksjon' then
        a := fl_treff_heltall(300, 800, 50); b := fl_treff_heltall(100, 600, 10); c := fl_treff_heltall(10, 30); w := fl_treff_heltall(80, 250, 10);
        x := c + b * w / (a * g);
        if w - sqrt(2.44) * (x + c) >= 10 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'F', b, 'h1', c, 'L', w), 'fasit', jsonb_build_array(x));
        end if;
      when 'katapult' then
        a := fl_treff_heltall(200, 600, 50); b := fl_treff_tall(1, 3, 1); c := fl_treff_heltall(15, 50);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'x', b, 'h', c), 'fasit', jsonb_build_array(2 * a * g * c / (b * b) / 1000));
      when 'heis' then
        a := fl_treff_heltall(400, 1200, 50); b := fl_treff_heltall(20, 60); c := fl_treff_heltall(10, 40);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'h', b, 't', c), 'fasit', jsonb_build_array(a * g * b / c / 1000));
      when 'loop' then
        a := fl_treff_heltall(5, 15); b := fl_treff_tall(0.5, 2, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('r', a, 'n', b), 'fasit', jsonb_build_array(2 * a + (b + 1) * a / 2));
      when 'dump' then
        a := fl_treff_heltall(15, 50); b := fl_treff_tall(3, 5, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('h', a, 'n', b), 'fasit', jsonb_build_array(2 * a / (b - 1)));
      when 'vektlos' then
        a := fl_treff_heltall(10, 30); b := fl_treff_heltall(10, 40);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('H', a, 'r', b), 'fasit', jsonb_build_array(a + b / 2));
      when 'dosert' then
        a := fl_treff_heltall(40, 100, 5); b := fl_treff_heltall(20, 100, 5);
        x := atand((a / 3.6) ^ 2 / (g * b));
        if x between 10 and 60 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('v', a, 'r', b), 'fasit', jsonb_build_array(x));
        end if;
      -- La det bli lys (strom-brett.js)
      when 'formotstand' then
        a := (array[3.0, 4.5, 6.0, 9.0, 12.0])[fl_treff_heltall(0, 4)::int + 1]; b := fl_treff_tall(0.5, 6, 1); c := (array[9.0, 12.0, 24.0])[fl_treff_heltall(0, 2)::int + 1];
        if c >= 1.3 * a and abs(c - 2 * a) >= 0.05 * a then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('UL', a, 'P', b, 'U', c), 'fasit', jsonb_build_array((c - a) * a / b));
        end if;
      when 'parallell' then
        a := fl_treff_heltall(50, 500, 10); b := fl_treff_heltall(20, 400, 5);
        if b / a between 0.2 and 0.8 then
          x := a * b / (a - b);
          if abs(a - b - x) / x >= 0.05 then
            return jsonb_build_object('type', t, 'p', jsonb_build_object('R1', a, 'Rt', b), 'fasit', jsonb_build_array(x));
          end if;
        end if;
      when 'sikring' then
        a := (array[10, 13, 16, 20])[fl_treff_heltall(0, 3)::int + 1]; b := fl_treff_heltall(500, 2000, 100); n := fl_treff_heltall(0, 3)::int; c := fl_treff_heltall(60, 400, 10);
        x := 230 * a - b - c;
        if x between 800 and 3000 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('Is', a, 'P1', b, 'a', n, 'P2', c), 'fasit', jsonb_build_array(x));
        end if;
      when 'polspenning' then
        a := fl_treff_tall(4.5, 12, 1); b := fl_treff_tall(0.2, 1.5, 2); c := fl_treff_tall(ceil(0.6 * a * 10) / 10, floor(0.9 * a * 10) / 10, 1);
        if c < a then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('e', a, 'ri', b, 'U', c), 'fasit', jsonb_build_array(c * b / (a - c)));
        end if;
      when 'ledning' then
        a := (array[1.5, 2.5])[fl_treff_heltall(0, 1)::int + 1]; b := fl_treff_heltall(6, 16); c := fl_treff_tall(3, 9, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('A', a, 'I', b, 'dU', c), 'fasit', jsonb_build_array(c * a * 1e-6 / (2 * 1.7e-8 * b)));
      when 'stromregning' then
        a := fl_treff_heltall(500, 2500, 100); b := fl_treff_tall(0.5, 3, 2); c := fl_treff_heltall(20, 300, 10);
        x := c / (b * a / 1000);
        if x between 3 and 400 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('P', a, 'pris', b, 'B', c), 'fasit', jsonb_build_array(x));
        end if;
      -- Perfekt temperatur (varme-brett.js). c_vann = 4180, L_s = 334 000, c_is = 2100, c_stein = 840 J/(kg·K), brennverdi 46 MJ/kg
      when 'badevann' then
        a := fl_treff_heltall(30, 80); b := fl_treff_heltall(5, 15); c := fl_treff_heltall(50, 70); w := fl_treff_heltall(35, 42);
        y := (w - b) / (c - w); x := a * y;
        if abs(y * y - 1) >= 0.1 and x >= 20 and a + x <= 250 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('mk', a, 'Tk', b, 'Tv', c, 'T', w), 'fasit', jsonb_build_array(x));
        end if;
      when 'brus' then
        a := (array[0.33, 0.5, 1.5])[fl_treff_heltall(0, 2)::int + 1]; b := fl_treff_heltall(15, 30); c := fl_treff_heltall(5, 8);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'T0', b, 'T', c), 'fasit', jsonb_build_array(1000 * a * 4180 * (b - c) / (334e3 + 4180 * c)));
      when 'vannkoker' then
        a := fl_treff_tall(0.5, 1.7, 1); b := fl_treff_heltall(5, 20); c := fl_treff_heltall(1800, 3000, 200); w := fl_treff_heltall(75, 95);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'T0', b, 'P', c, 'eta', w), 'fasit', jsonb_build_array(a * 4180 * (100 - b) / ((w / 100) * c)));
      when 'sauna' then
        a := fl_treff_heltall(10, 40); b := fl_treff_heltall(15, 25); c := fl_treff_heltall(150, 350, 10); w := fl_treff_tall(4.5, 9, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'T0', b, 'T1', c, 'P', w), 'fasit', jsonb_build_array(a * 840 * (c - b) / (w * 1000) / 60));
      when 'snosmelting' then
        a := fl_treff_tall(0.5, 3, 1); b := -fl_treff_heltall(20, 35); c := fl_treff_heltall(30, 60);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a, 'Ts', b, 'eta', c), 'fasit', jsonb_build_array(1000 * a * (2100 * -b + 334e3 + 4180 * 100) / ((c / 100) * 46e6)));
      when 'varmepumpe' then
        a := fl_treff_heltall(10000, 25000, 500); b := fl_treff_tall(2.5, 4.5, 1); c := fl_treff_tall(0.8, 2.5, 2);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('Q', a, 'COP', b, 'pris', c), 'fasit', jsonb_build_array(a * (1 - 1 / b) * c));
      -- Spektrallampa (spektrum-brett.js). Energinivåene til det ukjente atomet i eV.
      when 'hlinje' then
        a := fl_treff_heltall(3, 6); b := fl_treff_heltall(1, 3);
        if b < a and b * b >= 0.06 * a * a then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('n', a, 'm', b), 'fasit', jsonb_build_array(1e9 * hp * lys / (bohr * (1 / (b * b) - 1 / (a * a)))));
        end if;
      when 'ukjent' then
        lv := array[-fl_treff_tall(8, 12, 2), -fl_treff_tall(3, 5, 2), -fl_treff_tall(1.5, 2.5, 2), -fl_treff_tall(0.8, 1.4, 2)];
        k1 := fl_treff_heltall(2, 4)::int; k2 := fl_treff_heltall(1, 3)::int;
        if k2 < k1 then
          x := 1e9 * hp * lys / ((lv[k1] - lv[k2]) * qe);
          if x <= 1900 and lv[k1] / lv[k2] >= 0.06 and abs(lv[k2] / lv[k1] - 2) >= 0.06 then
            return jsonb_build_object('type', t, 'p', jsonb_build_object('E1', lv[1], 'E2', lv[2], 'E3', lv[3], 'E4', lv[4], 'n', k1, 'm', k2), 'fasit', jsonb_build_array(x));
          end if;
        end if;
      when 'absorpsjon' then
        lv := array[-fl_treff_tall(8, 12, 2), -fl_treff_tall(3, 5, 2), -fl_treff_tall(1.5, 2.5, 2), -fl_treff_tall(0.8, 1.4, 2)];
        k1 := fl_treff_heltall(2, 4)::int;
        if abs(lv[1] / lv[k1] - 2) >= 0.06 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('E1', lv[1], 'E2', lv[2], 'E3', lv[3], 'E4', lv[4], 'n', k1), 'fasit', jsonb_build_array(1e9 * hp * lys / ((lv[k1] - lv[1]) * qe)));
        end if;
      when 'ovreniva' then
        a := -fl_treff_tall(3, 6, 2); b := fl_treff_heltall(400, 900, 5);
        y := 1e9 * hp * lys / (b * qe); x := -a - y;
        if x >= 0.4 and abs(y / x - 1) >= 0.06 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('Em', a, 'l', b), 'fasit', jsonb_build_array(x));
        end if;
      when 'ionisering' then
        a := fl_treff_heltall(2, 5);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('n', a), 'fasit', jsonb_build_array(bohr / (a * a * hp)));
      when 'laser' then
        a := fl_treff_tall(1, 5, 1); b := laserl[fl_treff_heltall(0, 5)::int + 1];
        return jsonb_build_object('type', t, 'p', jsonb_build_object('P', a, 'l', b), 'fasit', jsonb_build_array(a * 1e-3 * b * 1e-9 / (hp * lys)));
      -- Stjerneovnen (fusjon-brett.js). Massedefekter og atommasser i u, 1 u = 1,66e-27 kg, 1 MeV = 1,60e-13 J.
      when 'reaksjon' then
        a := fl_treff_heltall(0, 6);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('r', a), 'fasit', jsonb_build_array(dmr[a::int + 1] * uu * lys * lys / 1.6e-13));
      when 'drivstoff' then
        a := fl_treff_tall(0.5, 5, 1);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('m', a), 'fasit', jsonb_build_array(a * 1e-3 * 0.018883 * lys * lys / (2.014102 * 1e9)));
      when 'kraftverk' then
        a := fl_treff_heltall(500, 2000, 100); b := fl_treff_heltall(30, 45);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('P', a, 'eta', b), 'fasit', jsonb_build_array((a * 1e6 * 86400 / (b / 100)) * 5.030151 * 1000 / (0.018883 * lys * lys)));
      when 'massetap' then
        a := fl_treff_tall(1, 9.9, 1); b := fl_treff_heltall(25, 28);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('a', a, 'e', b), 'fasit', jsonb_build_array(a * 10 ^ b / (lys * lys)));
      when 'hforbruk' then
        a := fl_treff_tall(1, 9.9, 1); b := fl_treff_heltall(25, 28);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('a', a, 'e', b), 'fasit', jsonb_build_array(a * 10 ^ b * 4 * 1.007825 / (0.028697 * lys * lys)));
      when 'bindingsenergi' then
        k1 := fl_treff_heltall(0, 11)::int + 1;
        return jsonb_build_object('type', t, 'p', jsonb_build_object('i', k1 - 1),
          'fasit', jsonb_build_array((kjz[k1] * 1.007825 + (kja[k1] - kjz[k1]) * 1.008665 - kjm[k1]) * uu * lys * lys / 1.6e-13 / kja[k1]));
      -- Gullhårplaneten (straling-brett.js). Wiens konstant 2,90e-3 K·m, solradien 6,96e8 m.
      when 'wien' then
        a := fl_treff_heltall(250, 1200, 10);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('l', a), 'fasit', jsonb_build_array(2.9e-3 / (a * 1e-9)));
      when 'stjerneradius' then
        a := fl_treff_tall(1, 9.9, 1); b := fl_treff_heltall(25, 28); c := fl_treff_heltall(3000, 12000, 100);
        x := sqrt(a * 10 ^ b / (4 * pi() * sig * c ^ 4));
        if x / 6.96e8 between 0.1 and 20 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('a', a, 'e', b, 'T', c), 'fasit', jsonb_build_array(x));
        end if;
      when 'innstraling' then
        a := fl_treff_tall(0.5, 9.9, 1); b := fl_treff_tall(0.5, 3, 2);
        x := a * 1e26 / (4 * pi() * (b * 1e11) ^ 2);
        if x between 200 and 5000 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('a', a, 'r', b), 'fasit', jsonb_build_array(x));
        end if;
      when 'likevekt' then
        a := fl_treff_heltall(400, 3000, 10); b := fl_treff_tall(0.2, 0.7, 2);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('S', a, 'al', b), 'fasit', jsonb_build_array((a * (1 - b) / (4 * sig)) ^ 0.25));
      when 'albedo' then
        a := fl_treff_heltall(500, 3000, 10); b := fl_treff_heltall(180, 330);
        x := 1 - 4 * sig * b ^ 4 / a;
        if x between 0.1 and 0.8 and abs(x - 0.5) >= 0.03 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('S', a, 'T', b), 'fasit', jsonb_build_array(x));
        end if;
      when 'avstand' then
        a := fl_treff_tall(0.5, 9.9, 1); b := fl_treff_tall(0.2, 0.5, 2); c := fl_treff_heltall(250, 300);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('a', a, 'al', b, 'T', c), 'fasit', jsonb_build_array(sqrt(a * 1e26 * (1 - b) / (16 * pi() * sig * c ^ 4))));
      when 'drivhus' then
        a := fl_treff_heltall(500, 2500, 10); b := fl_treff_tall(0.2, 0.6, 2); c := fl_treff_tall(0.5, 0.95, 2);
        return jsonb_build_object('type', t, 'p', jsonb_build_object('S', a, 'al', b, 'f', c), 'fasit', jsonb_build_array((a * (1 - b) / (4 * sig) * 2 / (2 - c)) ^ 0.25));
      when 'drivhusf' then
        a := fl_treff_heltall(500, 2500, 10); b := fl_treff_tall(0.2, 0.6, 2); c := fl_treff_heltall(250, 330);
        x := 2 - 2 * a * (1 - b) / (4 * sig * c ^ 4);
        if x between 0.3 and 0.95 then
          return jsonb_build_object('type', t, 'p', jsonb_build_object('S', a, 'al', b, 'T', c), 'fasit', jsonb_build_array(x));
        end if;
      else
        raise exception 'Ukjent brett: %', t;
    end case;
  end loop;
end $$;

-- Poeng for ett svar: 100 innenfor 0,5 % av fasit, 0 ved 5 % eller mer, rett linje imellom (som poeng i treff-brett.js)
create or replace function fl_treff_poeng(svar float8, fasit jsonb) returns int
language sql immutable as $$
  select case when e <= 0.005 then 100 when e >= 0.05 then 0 else round(100 * (0.05 - e) / 0.045)::int end
  from (select min(abs(svar - f::float8) / abs(f::float8)) as e from jsonb_array_elements_text(fasit) as f) x
$$;

-- Starter en konkurranserunde. Gir id-en og tallene til brettene (uten fasit).
create or replace function fl_treff_start(p_bane text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  typer text[];
  brett jsonb := '[]';
  t text;
  ny uuid;
begin
  typer := case p_bane
    when 'f1' then array['ballong', 'brems', 'slipp', 'innhenting', 'fjaer', 'slede']
    when 'f2' then array['stup', 'nodpakke', 'flat', 'vinkel', 'kurv', 'planet', 'vogn']
    when 'felt' then array['sving', 'filter', 'avboy', 'usving', 'kanon', 'masse', 'tosving', 'begge']
    when 'bane' then array['sirkel', 'kamera', 'opp', 'unnslip', 'stille', 'planetmasse']
    when 'dal1' then array['topp', 'bremsespor', 'friksjon', 'katapult', 'heis']
    when 'dal2' then array['loop', 'dump', 'vektlos', 'dosert']
    when 'strom' then array['formotstand', 'parallell', 'sikring', 'polspenning', 'ledning', 'stromregning']
    when 'varme' then array['badevann', 'brus', 'vannkoker', 'sauna', 'snosmelting', 'varmepumpe']
    when 'spektrum' then array['hlinje', 'ukjent', 'absorpsjon', 'ovreniva', 'ionisering', 'laser']
    when 'fusjon' then array['reaksjon', 'drivstoff', 'kraftverk', 'massetap', 'hforbruk', 'bindingsenergi']
    when 'straling' then array['wien', 'stjerneradius', 'innstraling', 'likevekt', 'albedo', 'avstand', 'drivhus', 'drivhusf']
  end;
  if typer is null then raise exception 'Ukjent bane.'; end if;
  -- Vern mot misbruk, og rydding av runder som aldri ble lagret
  if (select count(*) from fl_treff_runder where startet > now() - interval '1 hour') >= 5000 then
    raise exception 'Det er startet veldig mange runder den siste timen. Prøv igjen litt senere.';
  end if;
  delete from fl_treff_runder where lagret is null and startet < now() - interval '2 days';
  foreach t in array typer loop brett := brett || jsonb_build_array(fl_treff_brett(t)); end loop;
  insert into fl_treff_runder (bane, brett) values (p_bane, brett) returning id into ny;
  return jsonb_build_object('runde', ny,
    'brett', (select jsonb_agg(jsonb_build_object('type', b->'type', 'p', b->'p') order by n) from jsonb_array_elements(brett) with ordinality as x(b, n)));
end $$;

-- Ett svar på brett nr (fra 0). Brettene må besvares i rekkefølge, og hvert brett bare én gang.
create or replace function fl_treff_svar(p_runde uuid, p_nr int, p_svar float8) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  r fl_treff_runder;
  b jsonb;
  pn int;
  antall int;
begin
  select * into r from fl_treff_runder where id = p_runde for update;
  if not found then raise exception 'Fant ikke runden. Start en ny runde.'; end if;
  if r.startet < now() - interval '3 hours' then raise exception 'Runden er for gammel. Start en ny runde.'; end if;
  antall := jsonb_array_length(r.brett);
  if p_nr < jsonb_array_length(r.svar) then raise exception 'Dette brettet er allerede besvart.'; end if;
  if p_nr > jsonb_array_length(r.svar) or p_nr >= antall then raise exception 'Svar på brettene i rekkefølge.'; end if;
  if p_svar is null or p_svar = 'NaN'::float8 or abs(p_svar) > 1e40 then raise exception 'Skriv et tall.'; end if;
  b := r.brett -> p_nr;
  if b ? 'deler' then raise exception 'Dette brettet har flere svar.'; end if;
  pn := fl_treff_poeng(p_svar, b -> 'fasit');
  update fl_treff_runder set
    svar = svar || jsonb_build_array(jsonb_build_object('svar', p_svar, 'poeng', pn)),
    poeng = poeng + pn,
    ferdig = case when p_nr = antall - 1 then now() else null end
  where id = p_runde;
  return jsonb_build_object('fasit', b -> 'fasit', 'poeng', pn, 'sum', r.poeng + pn, 'ferdig', p_nr = antall - 1);
end $$;

-- Svar på et brett med flere deler (for eksempel to magnetfelt med fortegn for retningen).
-- Poengene er snittet av poengene for hver del (som poengDeler i treff-brett.js).
create or replace function fl_treff_svarliste(p_runde uuid, p_nr int, p_svar float8[]) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  r fl_treff_runder;
  b jsonb;
  pn int;
  antall int;
  i int;
  sum int := 0;
begin
  select * into r from fl_treff_runder where id = p_runde for update;
  if not found then raise exception 'Fant ikke runden. Start en ny runde.'; end if;
  if r.startet < now() - interval '3 hours' then raise exception 'Runden er for gammel. Start en ny runde.'; end if;
  antall := jsonb_array_length(r.brett);
  if p_nr < jsonb_array_length(r.svar) then raise exception 'Dette brettet er allerede besvart.'; end if;
  if p_nr > jsonb_array_length(r.svar) or p_nr >= antall then raise exception 'Svar på brettene i rekkefølge.'; end if;
  b := r.brett -> p_nr;
  if not (b ? 'deler') or p_svar is null or coalesce(array_length(p_svar, 1), 0) <> (b ->> 'deler')::int then raise exception 'Feil antall svar.'; end if;
  for i in 1 .. array_length(p_svar, 1) loop
    if p_svar[i] is null or p_svar[i] = 'NaN'::float8 or abs(p_svar[i]) > 1e40 then raise exception 'Skriv et tall.'; end if;
    sum := sum + fl_treff_poeng(p_svar[i], jsonb_build_array(b -> 'fasit' -> (i - 1)));
  end loop;
  pn := round(sum::numeric / array_length(p_svar, 1));
  update fl_treff_runder set
    svar = svar || jsonb_build_array(jsonb_build_object('svar', to_jsonb(p_svar), 'poeng', pn)),
    poeng = poeng + pn,
    ferdig = case when p_nr = antall - 1 then now() else null end
  where id = p_runde;
  return jsonb_build_object('fasit', b -> 'fasit', 'poeng', pn, 'sum', r.poeng + pn, 'ferdig', p_nr = antall - 1);
end $$;

-- Legger en ferdig runde inn på topplisten. Navn er påkrevd, skole og gruppe er frivillige.
create or replace function fl_treff_lagre(p_runde uuid, p_navn text, p_skole text, p_gruppe text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  r fl_treff_runder;
  n text := btrim(coalesce(p_navn, ''));
  s text := nullif(btrim(coalesce(p_skole, '')), '');
  gr text := nullif(lower(btrim(coalesce(p_gruppe, ''))), '');
  plass int;
begin
  select * into r from fl_treff_runder where id = p_runde for update;
  if not found or r.ferdig is null then raise exception 'Runden er ikke ferdig.'; end if;
  if r.lagret is not null then raise exception 'Runden er allerede lagt inn på topplisten.'; end if;
  if r.ferdig < now() - interval '1 day' then raise exception 'Runden er for gammel til å legges inn.'; end if;
  if char_length(n) < 2 or char_length(n) > 20 then raise exception 'Navnet må ha 2–20 tegn.'; end if;
  if s is not null and char_length(s) > 40 then raise exception 'Skolenavnet kan ha høyst 40 tegn.'; end if;
  if gr is not null and char_length(gr) > 20 then raise exception 'Gruppekoden kan ha høyst 20 tegn.'; end if;
  update fl_treff_runder set navn = n, skole = s, gruppe = gr, lagret = now() where id = p_runde;
  select count(*) + 1 into plass from fl_treff_runder
    where bane = r.bane and lagret is not null and not skjult and id <> r.id
      and (poeng > r.poeng or (poeng = r.poeng and ferdig - startet < r.ferdig - r.startet));
  return jsonb_build_object('plass', plass);
end $$;

-- Topplisten: de 20 beste i en bane, siste 7 dager eller alle, eventuelt bare i én gruppe
create or replace function fl_treff_toppliste(p_bane text, p_periode text, p_gruppe text) returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by x.poeng desc, x.sek asc), '[]') from (
    select navn, skole, gruppe, poeng, extract(epoch from ferdig - startet)::int as sek, to_char(ferdig at time zone 'Europe/Oslo', 'DD.MM.YYYY') as dato
    from fl_treff_runder
    where bane = p_bane and lagret is not null and not skjult
      and (p_periode = 'alle' or ferdig > now() - interval '7 days')
      and (nullif(btrim(coalesce(p_gruppe, '')), '') is null or gruppe = lower(btrim(p_gruppe)))
    order by poeng desc, ferdig - startet asc
    limit 20
  ) x
$$;

revoke all on function fl_treff_tall(float8, float8, int), fl_treff_heltall(int, int, int), fl_treff_brett(text), fl_treff_poeng(float8, jsonb) from public, anon, authenticated;
revoke all on function fl_treff_start(text), fl_treff_svar(uuid, int, float8), fl_treff_svarliste(uuid, int, float8[]), fl_treff_lagre(uuid, text, text, text), fl_treff_toppliste(text, text, text) from public, anon, authenticated;
grant execute on function fl_treff_start(text), fl_treff_svar(uuid, int, float8), fl_treff_svarliste(uuid, int, float8[]), fl_treff_lagre(uuid, text, text, text), fl_treff_toppliste(text, text, text) to anon, authenticated;

-- Se topplisten (kjør i SQL Editor):
--   select bane, navn, skole, gruppe, poeng, ferdig - startet as tid, skjult from fl_treff_runder where lagret is not null order by bane, poeng desc;
