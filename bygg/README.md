# Bygging av sider

Noen av sidene på fysikklab.no lages fra kildefiler i denne mappa. Rediger kildene her, ikke de ferdige sidene. Ellers blir endringene borte neste gang sidene bygges.

```
python3 bygg/bygg.py --sjekk     # vis hvilke sider som ville blitt endret, uten å skrive noe
python3 bygg/bygg.py             # bygg alle sidene
python3 bygg/bygg.py opplegg/heis-mobil programmering/python-rakett   # bygg bare disse
```

Kjør `--sjekk` først. Hvis den viser endringer du ikke har gjort i kildene, er den ferdige siden redigert direkte. Flytt i så fall endringen inn i kilden før du bygger.

## Hva som bygges

| Kilde | Sider |
|---|---|
| `kilder/opplegg/*.html` | Forsøkene: sentripetalakselerasjon og heis med mobilen, e/m, videoanalyse av skrått kast, pendelens svingetid, g med mobilen, følg grafen med bevegelsessensor, Newtons andre lov med vogn og lodd, effekt i trappa, energitap i sprettball, energibevaring på skråplan, ballistisk pendel, rekyl med to vogner og ballstabelen. Fysikk 2: treff koppen, sentripetalkraft med snor, elektrisk felt i vannbad, strømvekt, induksjon med fallende magnet og Plancks konstant med lysdioder |
| `kilder/sim/*.html` | Simuleringene e/m for elektronet, Millikans oljedråpeforsøk og flere, og 3D-modellene (`3d-*.html`, se «3D-modellene») |
| `kilder/programmering/*.html` og `kilder/py/*.py` | Programmeringssidene grunnkurs, regresjon, satellittbane, elektrisk felt, energi med friksjon, rakett, Monte Carlo og Biot–Savart. `@@fil.py@@` i kilden byttes med koden i `kilder/py/`. |
| `begrep.py` | Begrepstestene `opplegg/begrep-*.html`. Spørsmålene står i skriptet. Alternativene stokkes, men i samme rekkefølge hver gang. |
| `repetisjon.py` | Repetisjonssidene `opplegg/repetisjon-*.html` |
| `kilder/utdanningsvalg/*.html` | Opplegget for 10. klasse på fysikklab.no/utdanningsvalg. Sidene er ikke lenket fra resten av nettstedet og har `robots: noindex`. Robotbilen ligger i `utdanningsvalg/robot.py` og redigeres direkte der. |
| `kilder/joulekalender/*.html` | Joulekalenderen på fysikklab.no/joulekalender. Serverkallene står i `js/jk-api.js`. Påmeldinger, svar, oppgavebilder og fasit ligger i Supabase og aldri i repoet. |
| `kilder/laerer/index.html` | Lærersiden fysikklab.no/laerer/ («Til læreren» i menyen). Bunnteksten står i `lag_side.py`, og de håndskrevne sidene har den samme. |
| `meny.py` | Hovedmenyen, oversiktslenkene i bunnteksten og brødsmulene, for alle sidene, også de håndskrevne. Skal menyen endres, endres bare `MENY` her. Punktet som er uthevet, følger av mappa eller av faget i brødsmulene. |
| `kilder/avstemning/*.html` | Avstemning i klassen: elevsiden (`index`) og lærersiden (`laerer`). Logikken står i `js/avstemning.js`, og serverfunksjonene i `supabase/avstemning.sql` (kjøres i SQL Editor i Supabase, samme prosjekt som joulekalenderen). |
| `oppgaver.py` | Oppgavegeneratoren: temaene (fag, kapittel, navn, lenker) og sidene i `oppgaver/`, og `js/oppgaver/temaer.js`. Oppgavemalene skrives i `js/oppgaver/f1-*.js` og `f2-*.js` (se kommentaren øverst i `js/oppgaver/motor.js`). Endre aldri id-en til en mal eller et tema som er i bruk, den står i lenker. |
| `indeks.py` | Søkeindeksen `sok.json`, `sitemap.xml` og `robots.txt` for hele nettstedet, også de håndskrevne sidene. Kjøres til slutt i `bygg.py`, eller alene med `python3 bygg/indeks.py`. Sider med `robots: noindex` og videresendinger tas ikke med. |
| `kompetansemaal.py` | Lærersiden `opplegg/kompetansemaal.html`. Bygges sist, fordi den henter titlene fra de andre sidene. Legg nye sider inn i listene `F1` og `F2`. |
| `arsplan.py` | Lærersiden `laerer/arsplan.html`: veiledende årsplan for Fysikk 1 og 2 (rekkefølge og uker etter kapitlene i Kraft), med kompetansemål og ressurser per uke. Bygges sist, fordi den henter kortene fra simuleringer, undervisningsopplegg, programmering og spillblokka, og temaene fra `oppgaver.py`. Skriptet er `js/arsplan.js`. |
| `temasider.py` | Temasidene `tema/*.html` og fagsidene `fysikk-1.html` og `fysikk-2.html`. Leser kortene fra oversiktssidene, oppgavetemaene fra `oppgaver.py` og oppdragene fra `js/spill/oppdrag.js`. Bygges sist |
| `lag_nukliddata.py` | Engangsskript som laget `js/nukliddata.js` (halveringstider fra IAEA) til simuleringen Hvor kommer grunnstoffene fra? |

De andre sidene på fysikklab.no er ikke med her og redigeres direkte.

## Kildeformatet

En kildefil har et lite hode, en linje med `---` og så innholdet (se `lag_side.py`):

```
tittel: Heisen med mobilen – fysikklab.no
beskrivelse: Én setning til søkemotorer.
fagside: undervisningsopplegg.html
fag: Undervisningsopplegg
tema: Fysikk 1 · Krefter
script: maaletabell.js,heismobil.js
---
<h1>…</h1>
```

`script` er en kommaseparert liste med filer i `js/`, og `felles.js` lastes alltid først. `-` betyr ingen skript.

## Etter byggingen

- **Python-bokser:** Kodeblokkene på programmeringssidene blir kjørbare Python-bokser. Innstillingene står i `PY_SIDER` i `bygg.py`: filnavn for nedlasting, datafiler, notatbok og hvilke bokser som er et nytt, selvstendig program (`ny`).
- **Elevark:** Knappen «Last ned elevark (PDF)» settes inn hvis PDF-en finnes. PDF-ene lages med `python3 elevark/lag_elevark.py opplegg/heis-mobil …`.
- **Notatbøker:** De lages med `python3 jupyterlite/lag_notatbok.py programmering/python-rakett.html`, og så bygges JupyterLite på nytt (se `jupyterlite/README.md`).
- **Kort:** Kortene på oversiktssidene ble satt inn med `kort.py`. Det er ikke en del av byggingen. Skriptet hopper over kort som allerede finnes, så det kan brukes som mal for nye kort.

Test alltid sidene i nettleseren etterpå, og sjekk tall i nye fasiter med Python.

## 3D-modellene

Sidene `sim/3d-*.html` bygges fra `kilder/sim/3d-*.html`. Lerretet har `data-m3="navn"`, og `js/m3d.js` laster da `js/m3d/navn.js`.

- `js/m3d/scene.js` er felles: scene, lys, dreiing med mus og piltaster, piler, etiketter og knappene for synsvinkel. `v(x, y, z)` har z opp, som i formlene.
- `js/m3d/three/` er three.js 0.180.0 (MIT-lisens), kopiert hit så ingenting hentes fra andre nettsteder. Importstiene er gjort relative.
- `js/m3d/modeller/` er hånda, generatoren, bilen og jordkartet. Generatoren og bilen lages i Blender med `bygg/blender/modell3d.py`. Hånda er skåret ut av en kroppsmodell fra Blender Studio (CC0, Dan Ulrich) med `bygg/blender/hand_klipp.py`, og `bygg/blender/hand.py` bøyer fingrene og lager flat hånd, grep om en leder og grep om en spole. Kilden er på 50 MB og ligger ikke i repoet; lenken står i `hand_klipp.py`. Hendene som holder mobilen i filmen `gps`, lages også av `hand.py` (`telefon`). Filmen finner dem gjennom miljøvariabelen `TLFHAND`.
- Fargene er de samme overalt: blå er fart og strøm, turkis er magnetfelt, rosa er elektrisk felt, oransje er kraft og lilla er normalvektor.
- Testen `tester/m3d-nettleser.mjs` sjekker tallene mot løsningsforslagene og pilene mot kryssproduktet. En ny side må føres opp i tabellen `T` der.

## Filmene

**Fagfilmene er skjult for tiden** (fra 30.12.2026), mens de blir gått gjennom. `SYNLIGE` øverst i `bygg/filmer.py` er bryteren: Sett den til `True` og bygg, så kommer filmene, lenkene og nyhetene tilbake overalt. Mens de er skjult, ligger alle samlet på `laerer/filmer`, som ikke er lenket til fra noe sted. Avsnittene med filmene ligger i `kilder/filmer/`, og sidene har `<!-- film:NAVN -->` der de skal stå. Testen er `tester/filmer-nettleser.mjs`. Filmene i Siste dråpe og klippene i `film/klipp/` vises som før.

### Lærernøkkelen i Siste dråpe

På nettsiden åpner `?aapne=…` bare brett for den som er logget inn med lærernøkkelen på `laerer/siste-draape`. På localhost virker det som før. Elevene får lenker med kode (`?kode=…`), som læreren lager på samme side, og som går ut av seg selv. Fasiten ligger i Supabase og sendes bare ut sammen med riktig nøkkel. Verken nøkkelen eller fasiten skal inn i repoet.

1. Kjør `supabase/draape-nokkel.sql` i SQL Editor i Supabase.
2. `python3 bygg/laerernokkel.py ny` lager nøkkelen, legger den i nøkkelringen på Mac-en og kopierer en SQL-linje. Kjør linja i SQL Editor.
3. `python3 bygg/laerernokkel.py fasit` laster opp fasiten. Gjør det på nytt når den er endret.
4. `python3 bygg/laerernokkel.py kopier` kopierer nøkkelen, så den kan limes inn på lærersiden.

Er nøkkelen kommet på avveie, lager du en ny på samme måte (punkt 2). Da slutter den gamle å virke. Lenkene elevene har fått, virker fortsatt.

Filmen om spillet på `laerer/siste-draape` (`film/draape-spillet.mp4`) er opptak fra spillet. Kommandoene står øverst i `blender/spillet_film.py`. Den trenger ikke Blender, og kan tas opp på nytt når spillet endres.

Filmene ligger i `film/`. Bildene fra Blender og lydfilene skal ikke inn i repoet. Knappene for språk og kapitler styres av `js/film.js`.

### Spolefilmen (`sim/generator`)

Den ble laget først og har sine egne skript:

1. `bygg/blender/spole_plan.py` er manuset: tale, norsk tekst, vinkler og kamera. Endre her.
2. `spole_tale.py` leser inn talen med den frie stemmen Kokoro og skriver lengdene til `spole_tale.json`.
3. `spole.py` rendrer 3D-bildene i Blender (rundt en time på en Mac med M3 Max).
4. `spole_film.py` legger på tekst og graf og setter sammen filmen med ffmpeg.

Norsk tale lages med ElevenLabs: `tale_elevenlabs.py` leser den norske teksten i manuset og legger den på den ferdige filmen, uten ny rendering. Filmen på nettsiden bruker denne talen. Kokoro (steg 2) leser den engelske utgaven, `film/spole-en.mp4`, og styrer hvor lenge hver scene varer. Den lages med `FILMSPRAAK=en` foran kommandoen i steg 4. API-nøkkelen ligger i nøkkelringen på Mac-en og skal aldri inn i repoet.

Kommandoene står øverst i hver fil. Når tidene endres, må også tidene på knappene i `kilder/sim/generator.html` endres.

### De andre filmene

| Film | Side | Scenene |
|---|---|---|
| `partikkel` | `sim/magnetfelt-bane` | `film_partikkel.py` |
| `stjerne` | `sim/hr-diagram` | `film_stjerne.py` |
| `hull` | `sim/lysavboyning` | `film_hull.py` og `hull_straaler.py` (regner ut lysstrålene) |
| `strom` | `sim/kretsbygger` | `film_strom.py` |
| `drivhus` | `sim/drivhuseffekten` | `film_drivhus.py` |
| `motkraft` | `sim/rekyl` | `film_motkraft.py` |
| `varmepumpe` | `sim/varmepumpe` | `film_varmepumpe.py` |
| `spekter` | `sim/spektre` | `film_spekter.py` |
| `masse` | `sim/bindingsenergi` | `film_masse.py` |
| `halvering` | `sim/radioaktivt-henfall` | `film_halvering.py` og `halvering_data.py` (trekker henfallene) |
| `vektlos` | `sim/satellittbaner` | `film_vektlos.py` |
| `foto` | `sim/fotoelektrisk` | `film_foto.py` |
| `samtidig` | `sim/samtidighet` | `film_samtidig.py` |
| `spalte` | `sim/dobbeltspalte` | `film_spalte.py` og `spalte_fysikk.py` (regner ut bølgen og trekker treffene) |
| `utover` | `sim/sirkelbevegelse` | `film_utover.py` |
| `gps` | `sim/gps` | `film_gps.py` |
| `ekvivalens` | `sim/ekvivalensprinsippet` | `film_ekvivalens.py` |
| `energi` | `sim/berg-og-dal` | `film_energi.py`, `film_energi_tid.py` og `energi_fysikk.py` (regner ut bevegelsen) |
| `intro` | `spill/siste-draape` (bare på norsk, `film/draape-intro.mp4`) | `film_intro.py`, og lyden i `film_lyd.py` |
| `hjem` | `spill/siste-draape` («Nordlys flyr», slutten på Fysikk 1, bare på norsk, `film/draape-hjem.mp4`) | `film_hjem.py`, og lyden i `film_lyd.py` |
| `sorlys` | `spill/siste-draape` (sluttfilmen, bare på norsk, `film/draape-sorlys.mp4`) | `film_sorlys.py`, og lyden i `film_lyd.py` |
| `fyret` | `spill/siste-draape` («Fyret er tent», slutten på kapittel 3, bare på norsk, `film/draape-fyret.mp4`) | `film_fyret.py`, manus i `manus_spill.py`, og lyden i `film_lyd.py` |
| `signalet` | `spill/siste-draape` («Noen svarer», slutten på kapittel 4, bare på norsk, `film/draape-signalet.mp4`) | `film_signalet.py`, manus i `manus_spill.py`, og lyden i `film_lyd.py` |

`spill_bilder.py` lager bildene av Sørlys og den magnetiske planeten til brettet «Strøm til Sørlys» (`film/spill/`).

1. `manus.py` er manuset for alle filmene, på norsk og engelsk. De nyeste filmene står i `manus_f1.py`, `manus_ekstra.py`, `manus_f2.py` og `manus_f3.py`, som `manus.py` henter inn. Endre der. Felles byggeklosser for scenene ligger i `felles_scene.py` og `f1_felles.py`, og astronauten og personene i `figurer.py`.
2. `tale_elevenlabs.py --film FILM` leser den norske talen (koster tegn hos ElevenLabs, og bare setninger som er endret, leses på nytt). `film_tale.py` leser den engelske med Kokoro og skriver lengdene til `film_tale-FILM.json`. `film_plan.py` regner ut når hver scene starter.
3. `film_motor.py` rendrer bildene i Blender. Bilder som finnes fra før, hoppes over. Jordkartet lages av `jordkart.py`, og stien settes i `JORDKART`.
4. `film_sett.py` legger på tekst, figurer (`film_paneler.py`, `film_paneler_f1.py`, `film_paneler_ekstra.py`, `film_paneler_f2.py` og `film_paneler_f3.py`) og tale, og setter sammen filmen og plakaten.
5. `film_side.py` skriver filmdelen på simuleringssidene. Bygg sidene etterpå.

### Klippene i «Hva skjer nå?»

`opplegg/begrep-hva-skjer-naa` har fem korte klipp uten lyd, i `film/klipp/`. `klipp.py` rendrer dem, `klipp_fysikk.py` regner ut bevegelsen, og `klipp_sett.py` legger på bokstavene og lager mp4-filen. Spørsmålene og stopptidene står i `begrep.py`. `js/klipp.js` stanser klippet på stopptiden, både på siden og på tavla i avstemningen.

### Det låste laboratoriet (`spill/det-laaste-laboratoriet`)

Prototype av et rømningsspill. Siden er ikke lenket fra noe sted, og den er satt til `noindex`.

- `js/spill/laas.js` er rammen: rommet, nærbildene, sekken, notatboka, hintene, stjernene og lagringen. Øverst i fila står det hva et rom må ha.
- `js/spill/laas-kontoret.js` er det første rommet, med alle gåtene og tekstene.
- Alt i rommet kan undersøkes. Tingene som bare er til å lete i, står i `PYNT` i `laas-kontoret.js`: navn, hvor man går, og teksten. De lyser likt som de viktige, så ingen ser forskjell. `SMAA` er de tre smålappene som hjelper, men ikke trengs. En ny ting må være sin egen node i `navn()` i `laas3d.py`. `bygg/laas.py` regner ut hvor den er på bildene.
- `js/spill/laas-tall.js` lager tallene til hver gruppe. Kjør `node bygg/tester/laas.mjs` når du endrer noe der.
- `js/spill/laas3d.js` viser rommet i 3D med three.js fra `js/m3d/three/`. Uten WebGL, eller når eleven velger «Vis som bilde», brukes bildene `rom` og `bak`.
- Bildene lages med `bygg/blender/laas.py -- BILDEMAPPE`, og 3D-rommet med `bygg/blender/laas3d.py -- BILDEMAPPE/3d 3d` (et par minutter hver). Etterpå kjører du `python3 bygg/laas.py BILDEMAPPE`, som skriver `film/laas/` og `js/spill/laas-data.js`.
- 3D-rommet har lyset bakt inn i tre bilder, så nettleseren regner ikke lys. Endrer du rommet i `laas.py`, må begge skriptene kjøres på nytt. Flytter du noe, må også `tre` i `laas-kontoret.js` rettes (hvor man går, hva man kan klikke på, og hva man ikke kan gå gjennom).
- Et nytt rom er en ny fil som kaller `LAAS.rom({…})`.
- På egen maskin står fasiten for gruppa nederst i hintvinduet. Den vises ikke på fysikklab.no.

**Rom 2, Tavlerommet**, er bygd på samme måte:

- `js/spill/laas-tavle.js` er rommet med gåtene, tekstene, tegningene på koblingsbordet og oppsettet for 3D. `js/spill/laas-tavle-tall.js` lager tallene: effektene, ledningen bak flisene, kompassnåla, navnene og låsen. Kjør `node bygg/tester/laas-tavle.mjs` når du endrer noe der.
- Rommet er mørkt til sikringen er på plass. Derfor har hvert lag i 3D og hver vegg to bilder, med og uten strøm (`-paa`/`-av` og `-m`). Lommelykta viser det lyse bildet der musa peker.
- `bygg/blender/laas_tavle.py -- UTMAPPE` lager bildene, og `bygg/blender/laas_tavle3d.py -- UTMAPPE/3d 3d` baker rommet i 3D. Kjør dem etter tur, ikke samtidig. `bygg/laas_tavle.py UTMAPPE` gjør alt om til WebP i `film/laas/tavle/` og skriver `js/spill/laas-tavle-data.js`. `bygg/laas_felles.py` er det som er likt for rommene.
- Rommet åpner seg når Kontoret er løst i samme nettleser, eller med de to årstallene fra svinghjulet. På egen maskin er det alltid åpent.
- `node bygg/tester/laas-tavle-nettleser.mjs` spiller gjennom rommet. Skriv en eller flere deler bak, for eksempel `3d` eller `bilde,tast`, for å kjøre bare dem.

**Rom 3, Mørkerommet**, er også bygd slik:

- `js/spill/laas-moerke.js` er rommet med gåtene, tekstene og oppsettet for 3D. `js/spill/laas-moerke-tall.js` lager tallene: plakaten, fotografiene, belysningen, skålene, lampene, pilene og stjernene. Kjør `node bygg/tester/laas-moerke.mjs` når du endrer noe der.
- Alt som er trykt, skrevet eller fotografert, er blanke ark i Blender. `js/spill/laas-moerke-bilder.js` tegner innholdet i nettleseren, og det legges på arkene både i 3D og på bildene. En ny tekst krever derfor ikke nye bilder.
- Rommet har tre slags lys, og hver vegg og hvert lag i 3D har tre bilder: `-h` (hvitt), `-r` (rødt) og `-u` (UV). Fargelykta viser bare rødt, grønt eller blått fra det hvite bildet. I nærbildene gjør SVG-filtrene øverst i `laas-moerke.js` det samme, så et siffer på plakaten blir borte av seg selv i feil lys.
- `bygg/blender/laas_moerke.py -- UTMAPPE` lager bildene (rundt sju minutter), og `bygg/blender/laas_moerke3d.py -- UTMAPPE/3d 3d` baker rommet (rundt fem). Skriv `vegger,ut,hoyre` til slutt for å lage bare én vegg på nytt. Kjør dem etter tur. `bygg/laas_moerke.py UTMAPPE` gjør alt om til WebP i `film/laas/moerke/` og skriver `js/spill/laas-moerke-data.js`.
- Rommet åpner seg når Tavlerommet er løst i samme nettleser, eller med de to årstallene fra spolen.
- `node bygg/tester/laas-moerke-nettleser.mjs` spiller gjennom rommet, med de samme delene som for Tavlerommet.

**Rom 4, Blyrommet**, er også bygd slik:

- `js/spill/laas-bly.js` er rommet med gåtene, tekstene og oppsettet for 3D. `js/spill/laas-bly-tall.js` lager tallene: nøklene, klokka, kildene, prøven, filmen, gullkjernen og reaksjonene. Kjør `node bygg/tester/laas-bly.mjs` når du endrer noe der.
- `js/spill/laas-bly-bilder.js` tegner alt som er trykt, skrevet eller fotografert, på de samme blanke arkene som i Mørkerommet. Penselen er fra `laas-moerke-bilder.js`.
- Geigertelleren måler der musa peker. `api.sikt()` i `laas.js` gir strålen fra øyet, og `maal()` i `laas-bly.js` finner det første faste den treffer. Målingen vises i `api.hud`. Styrkene står i `takt()`.
- Rommet har to slags lys, og hver vegg og hvert lag i 3D har to bilder: `-h` (vanlig) og `-o` (når ovnen er tent). I `-o` er alle skap åpne, for da er alt løst.
- `bygg/blender/laas_bly.py -- UTMAPPE` lager bildene, og `bygg/blender/laas_bly3d.py -- UTMAPPE/3d 3d` baker rommet (rundt sju minutter). Kjør dem etter tur. `bygg/laas_bly.py UTMAPPE` gjør alt om til WebP i `film/laas/bly/` og skriver `js/spill/laas-bly-data.js`.
- Rommet åpner seg når Mørkerommet er løst i samme nettleser, eller med de to årstallene fra linsa.
- `node bygg/tester/laas-bly-nettleser.mjs` spiller gjennom rommet, med de samme delene som for de andre rommene.

**Rom 5, Maskinen**, er finalen:

- `js/spill/laas-maskin.js` er rommet med gåtene, tekstene, slutten, diplomet og oppsettet for 3D. `js/spill/laas-maskin-tall.js` lager tallene: drivhjulet, kjølevannet, vognene, årsringen, datoene og reglene for bryterne. Kjør `node bygg/tester/laas-maskin.mjs` når du endrer noe der.
- `js/spill/laas-maskin-bilder.js` tegner alt på de blanke arkene, også viserne, vannet i glasset, termometeret og skyggen i vinduet. Penselen er fra `laas-moerke-bilder.js`.
- De fire delene og antallet døgn hentes fra lagringen til de andre rommene (`hent()`). Mangler noe, finnes det kopier i skapet med reservedeler, og døgnene trekkes på nytt. Endrer du `halv()` i `laas-bly-tall.js`, følger Maskinen etter.
- Ting i 3D flyttes og dreies med `LAAS.tre().flytt(node, [dx, dy, dz], akse, grader, hoyde)`, og ark som endrer seg hele tida, tegnes med `LAAS.tre().flate(navn, [nøkkel, tegning])`. `plasser()` setter alt på plass i hvert bilde, og `finale()` styrer slutten. Tidene står i `TID`.
- Rommet har to slags lys: `-r` (rolig) og `-g` (maskinen går). I `-g` er alt på plass og døra åpen. Skiftet tar `lystid` sekunder.
- `bygg/blender/laas_maskin.py -- UTMAPPE` lager bildene, og `bygg/blender/laas_maskin3d.py -- UTMAPPE/3d 3d` baker rommet. Kjør dem etter tur. `bygg/laas_maskin.py UTMAPPE` gjør alt om til WebP i `film/laas/maskin/` og skriver `js/spill/laas-maskin-data.js`.
- `film/laas/maskin/forside.webp` på forsiden er et skjermbilde av rommet vist som bilde, for `foran-r` har blanke ark. Ta et nytt hvis veggen foran endres.
- Diplomet tegnes i nettleseren, og kan skrives ut eller lagres. Det har ikke navn, og ingenting sendes.
- Rommet åpner seg når Blyrommet er løst i samme nettleser, eller med de to årstallene fra blykapselen.
- `node bygg/tester/laas-maskin-nettleser.mjs` spiller gjennom rommet, med de samme delene som for de andre rommene, og `finale`.

**Det stengte observatoriet** (`spill/det-stengte-observatoriet`, Fysikk 2)

- Bruker den samme spillmotoren (`laas.js` og `laas3d.js`). Det som er felles for de fem rommene, står i `js/spill/obs-hjelp.js`, og alle tallene i `js/spill/obs-tall.js`. Hvert rom har én fil: `obs-verkstedet.js`, `obs-kuppelen.js`, `obs-magnetkjelleren.js`, `obs-lysrommet.js` og `obs-klokketaarnet.js`.
- Observatoriet, satellitten Ravn og Runa Storm er oppdiktet. Det som står i bøkene om virkelige fysikere, skal ha kilde. Kilden står i boka, på spillsiden og i «Fakta og kilder» på lærersiden. `laas-laerer-nettleser.mjs` sier fra hvis en kilde mangler.
- Blender: `bygg/blender/obs_felles.py` har veggene, lyset og kameraene, og hvert rom har sitt eget skript (`obs_verksted.py`, `obs_kuppel.py`, `obs_kjeller.py`, `obs_lys.py`, `obs_taarn.py`). Kjør `blender -b --factory-startup -P obs_verksted.py -- UTMAPPE`, ett rom om gangen. `vegger`, `ut`, `naer` eller `geo` til slutt lager bare den delen. `python3 bygg/obs.py verkstedet UTMAPPE` gjør bildene om til WebP i `film/laas/obs-verkstedet/` og skriver `js/spill/obs-verkstedet-data.js`.
- Siden er ikke lenket fra resten av nettsiden, og har `noindex`.

**Lærersidene** (`laerer/det-laaste-laboratoriet` og `laerer/det-stengte-observatoriet`)

- Begge bruker `js/laas-laerer.js`. `data-spill` på `#lt-rom` sier hvilket spill det gjelder.
- «Fakta og kilder» viser hvor i rommet en påstand står, og hvor den er hentet fra. Endrer du en tekst i et rom, må du rette her også.

- Hver gruppe har sine egne tall. `js/spill/laas-kode.js` lager en gruppekode av rommet, frøet og hvor mange ganger tallene er byttet. Den står i hintvinduet. `js/laas-laerer.js` leser koden og viser fasiten med tallene til gruppa.
- Fasiten og hintene hentes fra filene til rommene, så de er alltid like spillet. Får en gåte et nytt navn i `st.omg`, må det også inn i `ROM` i `laas-kode.js`. Legg nye navn til sist, ellers betyr gamle koder noe annet.
- Læreren logger inn med den samme lærernøkkelen som i Siste dråpe (`bygg/supabase/draape-nokkel.sql`). På localhost er siden åpen. Er læreren logget inn, åpner `?aapne=alt` alle rommene i spillet og viser fasiten i hintvinduet.
- Tallene regnes ut i nettleseren, så en elev som kan programmere, kan finne fasiten uten nøkkelen.
- Siden har `robots: noindex` og ingen lenker hit, som spillet. Ta bort begge deler når spillet blir publisert.

### Tidsmaskinen (`sim/tidsmaskinen`)

Hvert store stopp er én fil, `js/tid/AAR.js`. Øverst i `js/tid/maskin.js` står det hva fila må inneholde. Årstallet må finnes i `js/tidslinje-data.js`. Nytt stopp:

1. Lag bildene i `bygg/blender/tidsmaskin.py`: `Blender -b --factory-startup -P bygg/blender/tidsmaskin.py -- UTMAPPE navn1,navn2` (`SNAR=1` foran gir små prøvebilder).
2. `python3 bygg/tidsmaskin.py UTMAPPE` lager webp-filene og skriver `js/tid/data.js`. Uten mappe skrives bare `data.js`. En fil `bygg/tidsmaskin-NAVN.json` blir til `TID.NAVN`.
3. Legg fila inn i `script:` i `bygg/kilder/sim/tidsmaskinen.html`, og svaret på regneoppgaven i lærerteksten der. Fasiten til stoppet skrives i `js/tid/fasit.js`.
4. Legg oppsettet inn i `css/style.css` (`.tm-AAR .tm-ser`), og en gjennomspilling i `bygg/tester/tidsmaskinen-nettleser.mjs`.

Målingene fra LIGO (`bygg/tidsmaskin-ligo.json`) er åpne data fra gwosc.org. Pulsene til 1967 (`bygg/tidsmaskin-bell.json`) er lest av fra figur 1a i Hewish m.fl., Nature 217 (1968).

## Forsøkssidene

Hvert forsøk har en faktaboks rett etter ingressen (`<aside class="forsok-info">`) med tidsbruk, arbeidsform, utstyr og simulering, og en tom `<nav class="innholdsliste">`. `felles.js` fyller innholdslisten med alle h2 på siden. Skriv `data-tid="15 min"` på en h2 for å vise tidsbruken til den delen, både i lista og ved overskriften. På undervisningsopplegg.html har hvert kort `data-type` (`forsok`, `okt`, `repetisjon` eller `begrepstest`) og et synlig typemerke, og filteret lager en egen rad for typene.
