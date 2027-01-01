# Tester for fysikklab.no

Kjør testene før du committer endringer i spillene, i `bygg/supabase/spill.sql` eller i byggingen.

## Første gang

Krever Node (18 eller nyere), Python 3 og Google Chrome.

```
cd bygg/tester
npm install
```

Pakkene havner i `bygg/tester/node_modules/`, som ikke er med i git.

## Kjøre

```
cd bygg/tester
npm test           # alt, tar 3–4 minutter
npm run rask       # uten nettlesertestene, under ett minutt
```

Testene kan også kjøres hver for seg, for eksempel `node spill-nettleser.mjs spektrallampa` for bare én spillside.
Chrome ligger på standardplassen på Mac. På en annen maskin setter du stien med miljøvariabelen `CHROME`.

## Hva testene sjekker

| Fil | Sjekker |
|---|---|
| `kjor.mjs` | Kjører alt. Bygger siden to ganger, og andre gang skal ingenting endres. |
| `lenker.py` | Ingen døde interne lenker, ingen interne lenker med `.html`, og alle adressene i `sitemap.xml` finnes. |
| `spill-sql.mjs` | Serveren (`spill.sql`, i PGlite) og nettleseren (`js/spill/*-brett.js`) regner ut samme fasit og poeng for alle brettene. Banene er de samme begge steder. En hel runde i hver bane med lagring og toppliste. Anonyme brukere kan ikke se fasit eller lese tabellen. |
| `sql-sjekk.mjs` | Spørringen `bygg/supabase/sjekk.sql` (viser i Supabase hvilke SQL-filer som er kjørt) passer til SQL-filene, og oppdager manglende og gamle versjoner. Har du endret en SQL-fil: `node sql-sjekk.mjs --skriv`. |
| `draape.mjs` | Siste dråpe: formlene i grafen følger skipet, energien er bevart, og alle krystallene kan tas (`draape-flyginger.json`). Med den lokale fila `draape-fasit.json` sjekkes også at riktig regning gir tre stjerner. Den ligger i .gitignore, fordi repoet er offentlig. |
| `draape-verdener.mjs` | Brettene i kapittel 3 og 4 i Siste dråpe: riktig regning med tre siffer gir tre stjerner med alle tall som trekkes, vanlige feil og svaret fra forrige forsøk gjør det ikke, alle krystallene kan tas, og brettene kan klares med lånt utstyr. Formlene ligger i den lokale fila `draape-verdener-fasit.mjs` (.gitignore). `node draape-verdener.mjs kraft1 rela2` prøver bare de brettene. |
| `draape-verdener-nettleser.mjs` | De samme brettene i Chrome: panelet får plass på 1366 × 768, tallene er nye i hvert forsøk, planen skrives inn og gir tre stjerner, regneprøven gir gull, og utstyret lånes og kjøpes. |
| `draape-krana.mjs` | Krana i Siste dråpe: riktig regning gir presis levering med alle tall som kan trekkes, og vanlige feil gjør det ikke. Formlene ligger i den lokale fila `draape-krana-fasit.mjs` (.gitignore). Uten den sjekkes bare åpning, stjerner og lagringskode. |
| `draape-rom.mjs` | Motorrommet og laboratoriet i Siste dråpe: tabeller og grafer er hele, riktig metode gir riktig svar med alle tall som trekkes, og vanlige feil gjør det ikke. Formlene ligger i den lokale fila `draape-rom-fasit.mjs` (.gitignore). |
| `draape-rom-nettleser.mjs` | De to rommene i Chrome: delene stilles inn, motoren starter og skipet våkner, og prøvene måles, avleses med linja i grafen og kommer på hylla. |
| `draape-krana-nettleser.mjs` | Krana i Chrome: stengte løft, å styre for hånd, regnestykker, stjerner, krystaller og plass på skjermen. `node draape-krana-nettleser.mjs kran9 kran10` prøver bare de løftene, og `generelt` alt annet. |
| `draape-uke.mjs` | Ukens oppdrag i Siste dråpe: riktig ukenummer, samme tall for alle, og at hver uke de neste to årene kan løses med tre stjerner (et halvt minutt). |
| `draape-uke-nettleser.mjs` | Ukens oppdrag i Chrome: kometen på kartet, de fem typene, resultatet, krystallene og loggboka. |
| `draape-prove.mjs` | Regneprøvene i Siste dråpe: alle brettene har en, riktig svar med tre siffer består med alle tallene som trekkes, og 15 % feil gjør det ikke. `node draape-prove.mjs ned fjell` prøver bare de brettene. |
| `draape-egne.mjs` | Brettbyggeren i Siste dråpe: lenken gir samme brett eller verden tilbake, ødelagte og fiklede lenker avvises, alle lovlige brett kan startes, og luft, vind, felt, is, last, lys og kjelke følger fysikken. |
| `draape-beryktet.mjs` | Beryktede brett i Siste dråpe: `draape.sql` i PGlite (grensene, én stemme per elev, eieren, tilgangen) og i Chrome: en elev deler, andre prøver og klarer, og belønningene kommer. Også uten server. |
| `draape-bygg-nettleser.mjs` | Brettbyggeren i Chrome: forme brettet, angre, klare det, dele lenken og åpne den på en annen maskin, og spøkelset med sekundene foran eller bak. Elementene, og en verden som settes sammen, deles og flys på en annen maskin. `node draape-bygg-nettleser.mjs verden` kjører bare den delen (bygging, dele, elementer, lys, verden eller laaste). |
| `draape-plan-nettleser.mjs` | Flyplanen og kalkulatoren i Chrome: flere steg uten stopp, planen etter et nytt forsøk, feil i planen, motorstart i en høyde mens skipet stiger, og regnestykkene. |
| `draape-prove-nettleser.mjs` | Regneprøvene i Chrome: alle fløyet gjennom regnepanelet, nye tall i hvert forsøk, tastene av, gullringen og draktene. |
| `draape-lager.mjs` | Siste dråpe: hva som åpner verdenene, brettene, krana og bonusbrettene, krystallene, utstyret, gullringene, prisene, historien og lagringskoden. Oppgavene i øktene finnes i oppgavegeneratoren. |
| `draape-hangar-nettleser.mjs` | Siste dråpe i Chrome: opplæringen, en ny elev som løser økter og flyr mellom dem, regnepanelet som åpner seg selv, utstyret, gullringen, kartet og rommene i Nordlys, hangaren, sluttfilmene og flytting av framgangen til en annen maskin. `node draape-hangar-nettleser.mjs 3 5` kjører bare del 3 og 5. |
| `draape-maaler-nettleser.mjs` | Siste dråpe i Chrome: drivstoffmåleren på alle brettene. Den grønne streken står inne i stolpen der drivstoffet gir en stjerne, og ellers står det hvorfor den mangler |
| `draape-kant-nettleser.mjs` | Siste dråpe i Chrome: å fly ut av hvert brett. Berget og lufta fortsetter, spillet sier fra, forsøket slutter ved grensa, og tom tank får en beskjed |
| `draape-kart-nettleser.mjs` | Siste dråpe i Chrome: stjernekartet med kapitler på fem skjermstørrelser og mobil, rulling med piler, taster, hjul, mus og faner, og at kartet åpnes der eleven var sist |
| `draape-forste-nettleser.mjs` | Siste dråpe for en ny elev: hvor man begynner, introtekstene på Månen, og veien videre når det siste brettet på Månen er klart |
| `draape-deling.mjs` | Siste dråpe: tipsene, neste steg på kartet, `draape-klasse.sql`, koden eleven deler med læreren, klasseoversikten på `laerer/siste-draape` og «Uvanlige tall» |
| `draape-nokkel.mjs` | Siste dråpe: lærernøkkelen, fasiten på serveren og lenkene med kode (`draape-nokkel.sql`, `laerernokkel.py`). Kjører på en liksomadresse som ikke er localhost, og sjekker at `?aapne=` ikke åpner noe uten nøkkelen, og at elever aldri får fasiten. `node draape-nokkel.mjs elev` eller `laerer` kjører den ene halvdelen. |
| `draape-nettleser.mjs` | Siste dråpe i Chrome: taster, pause, regnestykker, brennprogram, landing, krasj, lagring og alle verdenene. |
| `tidsmaskinen-nettleser.mjs` | Tidsmaskinen i Chrome: tastene, spaken, lenkene, alle de korte stoppene, og hvert store stopp spilt gjennom med feil og riktige svar. `node tidsmaskinen-nettleser.mjs 1638` prøver bare det stoppet, og `BILDER=mappe` lagrer skjermbilder. Et nytt stort stopp trenger en funksjon i `STOPP` der |
| `laas.mjs` | Tallene i Det låste laboratoriet, for 4000 grupper: Riktig utregning gir alltid koden og åpner bolten, og de vanligste feilene gjør det ikke. |
| `laas-nettleser.mjs` | Det låste laboratoriet i Chrome: hele rommet spilt gjennom i 3D og som bilde, med gale brytere, gale koder og feil høyde. Dessuten å gå, dra og peke i 3D, å undersøke alle de 26 tingene som bare er til å lete i, visning uten WebGL, hint og stjerner, lagring, tastatur og mobil. `node laas-nettleser.mjs rammen` prøver bare det siste, og `BILDER=mappe` lagrer skjermbilder. |
| `laas-tavle.mjs` | Tallene i Tavlerommet, for 1500 grupper: Riktig utregning gir riktig sikring og de vanligste feilene en annen, kompassnåla svinger mest foran ledningen, og bare én av de 17 koblingene åpner låsen. |
| `laas-tavle-nettleser.mjs` | Tavlerommet i Chrome: hele rommet spilt gjennom i 3D og som bilde, med gale svar i alle gåtene. Dessuten at alle de 44 tingene kan klikkes på, tastaturet, låsen og koden på forsiden, og mobil. |
| `laas-moerke.mjs`, `laas-bly.mjs` | Tallene i Mørkerommet og Blyrommet, på samme måte. |
| `laas-moerke-nettleser.mjs`, `laas-bly-nettleser.mjs` | Mørkerommet og Blyrommet i Chrome, med de samme delene som for Tavlerommet. |
| `laas-maskin.mjs` | Tallene i Maskinen, for 1500 grupper: Riktig utregning gir riktig svar i hjulet, tanken og på skinna, og de vanligste feilene gjør det ikke. Datoene stemmer med antallet døgn, og reglene for bryterne har nøyaktig én løsning. |
| `laas-maskin-nettleser.mjs` | Maskinen i Chrome: hele rommet spilt gjennom som bilde (med delene og døgnene fra de andre rommene) og i 3D (med kopiene fra reserveskapet), med gale svar i alle gåtene. Dessuten slutten, også når siden lastes midt i den, diplomet og utskriften, alle tingene som kan klikkes på, tastaturet, låsen på forsiden og mobil. |
| `obs.mjs` | Tallene i Det stengte observatoriet, for 1500 grupper i alle fem rommene: Riktig utregning gir riktig svar, og de vanligste feilene gjør det ikke. |
| `obs-nettleser.mjs` | Det stengte observatoriet i Chrome: hvert rom spilt gjennom i 3D og som bilde, med tre gale svar i hver gåte, alle tingene som kan klikkes på, forsiden og mobil. Kan deles opp: `node obs-nettleser.mjs [rom[,rom]\|forside\|mobil] [3d\|bilde\|pynt\|pyntbilde]`. `BILDER=mappe` lagrer skjermbilder. |
| `laas-kode.mjs` | Gruppekoden i begge escape-rommene: Den gir de samme tallene tilbake for alle rommene, og ett galt tegn eller to nabotegn som er byttet om, blir alltid oppdaget. |
| `laas-laerer-nettleser.mjs` | Lærersidene til begge escape-rommene i Chrome: Koden fra hintvinduet gir den samme fasiten som spillet, i alle rommene. Dessuten innlogging med riktig og feil nøkkel, at ingenting vises før det, `?aapne=alt` med og uten nøkkel, at alle kildene i rommene også står på lærersiden, og mobil. |
| `feilmetoder.mjs` | Vanlige feil gir minst 5 % avvik (0 poeng), og godkjente alternative metoder gir full pott. Nye brett bør få sine typiske feil i tabellen her. |
| `oppgaver.mjs` | Alle malene i oppgavegeneratoren med mange frø, eksamensbanken og Udir-settene: ingen NaN/undefined, fasiten godtas, kjente feil gir «feil» (aldri «riktig»), flervalg har ett riktig og ulike alternativer, poengsummene i Udir-settene stemmer med originalene, og begrepsspørsmålene har gyldig fasit. En kjent feil som aldri får vist meldingen sin (skygges av en annen med samme tall), gir feil, bortsett fra unntakene i `KJENT`. |
| `spill-nettleser.mjs` | Hver spillside i Chrome: alle brettene i øvemodus (fasit fra løsningsforslaget skal gi treff), en konkurranserunde, lagring på topplisten og mobilbredde. |
| `oppdrag-nettleser.mjs` | Hvert oppdrag spilles to ganger med de samme tallene. Første gang med feil svar og løsninger (0 poeng), andre gang med riktige svar (100 poeng). |
| `temasider-nettleser.mjs` | Temasidene og fagsidene: alt på oversiktssidene står på riktig temaside, rekkefølgen henger sammen, `spill/oppdrag?oppdrag=<id>` starter riktig oppdrag, og gamle lenker til fysikk-1 og fysikk-2 virker. |
| `meny-nettleser.mjs` | Menyen på alle sidene: like punkter, riktig punkt uthevet, lenker til oversiktssidene i bunnteksten, alle temaene på forsiden, toppen på én linje på PC (også i tavlemodus), og fagvalget bare der det virker |
| `simuleringer-nettleser.mjs` | Oversikten over simuleringene: alle er med, lista er kort på PC, hele kortene med tema eller søk, og 3D-lenkene |
| `filter-nettleser.mjs` | Fagfilteret på Simuleringer, spilloversikten og Oppdrag, og at fagvalget følger med mellom sidene. |
| `arsplan-nettleser.mjs` | Årsplanen: ukene og feriene i kalenderen, tilpasning (startuke, ferier, uker per tema), uke- og månedsvisning, elevlenken og at alle ressursene finnes. Prøver: låst vurdering og egne prøver skalerer temaene riktig, varsler ved ferie og for lite tid, pensum og lenken til «Lag prøve» med kapitlene krysset av. Lagrede planer mot `arsplan.sql` i PGlite: lagre, navn og meldinger, elevvisning uten nøkkel, redigeringslenke, sletting og at feil nøkkel avvises. Klokka står fast på 11.12.2026. |
| `hent-nettleser.mjs` | «Hent deg inn»: læreren lager en plan (lenkeinnhold, rekkefølge, startnivå), eleven får løst eksempel, tre på rad gir neste nivå, løsningsforslag og hopp nullstiller raden, ny innlasting, minitest der bare første svar teller, kvittering inn på lærersiden (endret kode avvises, nyeste vinner), planen fra lenken fylles inn, side uten plan, mobilbredde. |
| `avstemning-nettleser.mjs` | Avstemningen med lærer og tre elever mot `avstemning.sql`: venterom, sen elev, endret svar, to runder, fasit, neste spørsmål, ny innlasting, feil kode, egne spørsmål, regnespørsmål fra et tema, lenken fra oppgavegeneratoren og at anonyme ikke kan lese tabellene. |
| `meld-nettleser.mjs` | «Meld fra om feil» mot `meldinger.sql`: tom tekst, adressen med innstillinger, e-post på mobil i mørk modus, fella for roboter, melding når SQL-en ikke er kjørt, og grensen på 60 meldinger i timen. |
| `prove-nettleser.mjs` | «Lag prøve»: heldagsprøve med alt riktig (full pott) og med feil (øving etterpå som huskes), eksamensforvalget, utskrift, gamle lenker, alle Udir-settene (poeng, figurer, riktige svar gir poeng), flervalgsdrillen og banken. |
| `oppsett-nettleser.mjs` | Oppsettet av alle Udir-settene på utskriften, bred skjerm og mobil: ingen figur ligger oppå tekst, kode eller alternativer, ingen figur er kuttet i kanten, og ingenting er bredere enn siden. Rotstreken i formelsamlingen går over brøkene. |
| `verktoy-nettleser.mjs` | Søket, «Vis for klassen» (adresse og QR-kode) og at innstillingene i adressen gjenskaper hver simulering nøyaktig. |
| `mobil-nettleser.mjs` | Alle simuleringene og spillsidene på mobil og bred skjerm, i startbildet og mens simuleringen går: Tekst i figurene ligger ikke oppå annen tekst, er ikke kuttet og er minst 9 px. Ingen side kan rulles sidelengs på mobil. Kjente unntak står i `UNNTAK`. |
| `klasserom-nettleser.mjs` | Simuleringene og spillene på elev-PC (1366 × 650) og projektor, med og uten tavlemodus og fullskjerm: Figuren og startknappen synes samtidig, teksten i figuren er stor nok i fullskjerm og ligger ikke oppå annen tekst, toppmenyen er på én linje, og rekkefølgen i HTML-en er den samme etterpå. |
| `spillfigurer-nettleser.mjs` | Det samme for figuren på hvert spillbrett, med nye tall fire ganger, før, under og etter svaret. Målingen for begge ligger i `lerrettekst.mjs`. |
| `simfasit-nettleser.mjs` | De ni simuleringene fra 25.12.2026: Tallene på skjermen er de samme som i løsningsforslaget, spekterprøvene godtar riktig svar og avviser feil, og nuklidekartet gir gull, uran og bly som ventet. Nye simuleringer med tall i fasiten bør få en linje i tabellen `T`. |
| `m3d-nettleser.mjs` | 3D-modellene: Alle laster uten feil, tallene er de samme som i løsningsforslagene, og pilene for kraft, felt og fart passer med kryssproduktet. Motoren går rundt bare med kommutator. Bildet er ikke tomt på PC, i mørk modus og på mobil. `tall` eller `utseende` etter filnavnet kjører bare den delen. |
| `filmer-nettleser.mjs` | Fagfilmene (`bygg/filmer.py`): Når de er skjult, finnes de bare på `laerer/filmer`. Bryteren endrer ingenting annet, og språkvalget virker for én film om gangen. |
| `forsok-nettleser.mjs` | Alle forsøkssidene med måletabell: «Fyll inn eksempel» gir resultater uten feil, og forsøkene i `FORVENT` gir tallene i løsningsforslaget. Usikkerheten i stigningstallet, knappen «Analyser i dataverktøyet» og `sim/dataanalyse` (linearisering, residualer, gjentatte målinger). |

Nye spillsider, oppdrag, maler, bankoppgaver, simuleringer og forsøk med måletabell blir med av seg selv. Et nytt Udir-sett må føres opp med poengsummen i `POENG_UDIR` i `oppgaver.mjs` og `prove-nettleser.mjs`.

Joulekalenderen testes ikke her, fordi SQL-en til den ikke ligger i repoet.

Nye spillsider og oppdrag blir med av seg selv. Sidene finnes fra `data-baner` i `spill/*.html`, og oppdragene fra `js/spill/oppdrag.js`.

Når en test feiler, skriver den hva som er galt. Antallet trekninger kan endres med miljøvariabelen `ANTALL`, for eksempel `ANTALL=1000 node spill-sql.mjs`.
