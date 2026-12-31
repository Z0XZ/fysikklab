#!/usr/bin/env python3
# «Nytt på fysikklab.no»: endringsloggen for lærere.
#
# Lista NYTT under er den eneste kilden. Ut fra den lager byggingen
#   laerer/nytt.html      hele loggen, gruppert per måned, nyeste først
#   nytt.xml              RSS-feed (lærere kan følge den i en RSS-leser)
#   boksen «Nytt»         de siste oppføringene på forsiden (mellom <!-- nytt --> og <!-- /nytt -->), og én linje
#                         med den nyeste på Til læreren (mellom <!-- nytt-linje --> og <!-- /nytt-linje -->)
#   «Ny»-merke            kortene på oversiktssidene som peker til en side i lista, får data-ny="dato|merke".
#                         js/tema.js viser merket i 30 dager etter datoen, så ingenting må fjernes for hånd.
#
# En oppføring:
#   dato    "ÅÅÅÅ-MM-DD"
#   type    "Nytt", "Forbedret" eller "Rettet" (Rettet gir ikke merke på kortene)
#   fag     "f1", "f2" eller "begge" ("" hvis det gjelder hele nettstedet)
#   tittel  kort, skrevet for lærere
#   tekst   én til to setninger (HTML er lov, men ingen lenker: de står i sider)
#   film    True hvis den handler om fagfilmene. Vises bare når filmene er synlige (filmer.py)
#   sider   [(sti, lenketekst)], stiene fra rota uten .html (for eksempel "sim/dataanalyse" eller "spill/")
#
# Skriv nyeste øverst. Byggingen stopper hvis en dato er ugyldig, rekkefølgen er feil eller en side ikke finnes.
import datetime, email.utils, html, os, posixpath, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import filmer

HER = os.path.dirname(os.path.abspath(__file__))
ROT = os.path.dirname(HER)
DOMENE = "https://fysikklab.no/"
DAGER_NY = 30   # brukes i js/tema.js (NY_DAGER) – endre begge steder

NYTT = [
    dict(dato="2026-12-31", type="Nytt", fag="begge", tittel="Tidsmaskinen: gjør de avgjørende forsøkene selv",
         tekst="Elevene reiser i tid, ser det forskerne så, noterer og avgjør hvilken forklaring som passer. Det er fjorten store stopp, fra Jupiters måner i 1610 til gravitasjonsbølgene i 2015. Newton, Einstein, Birkeland, Lise Meitner og Jocelyn Bell er med. Hvert stopp har en fasitknapp. Hvert stopp tar 15–25 minutter og har kilder, regneoppgave og en liste over hva som er forenklet. De andre hendelsene er korte stopp.",
         sider=[("sim/tidsmaskinen", "Tidsmaskinen"), ("sim/tidslinje", "Fysikkens historie")]),
    dict(dato="2026-12-31", type="Forbedret", fag="begge", tittel="Flere kontroller synes på små skjermer",
         tekst="På PC-er med lav skjerm står tallene og kontrollene i simuleringene tettere, så flere av dem synes med en gang. Ligger det flere under startknappen, viser knappen «Flere valg» vei.",
         sider=[("simuleringer", "Simuleringer")]),
    dict(dato="2026-12-30", type="Forbedret", fag="begge", tittel="Filmene er tatt bort mens de blir kvalitetssikret",
         tekst="Animasjonsfilmene med tale er i en testfase og er foreløpig tatt bort fra simuleringene og temasidene. Simuleringene, 3D-modellene og de korte klippene til avstemning er som før.",
         sider=[("simuleringer", "Simuleringer")]),
    dict(dato="2026-12-29", type="Forbedret", fag="begge", tittel="Kortere og ryddigere oversikt over simuleringene",
         tekst="Alle simuleringene står nå i en kompakt liste etter tema. Velger du et tema eller søker, ser du hva hver av dem handler om. 3D-modellene deler plass med simuleringen om det samme.",
         sider=[("simuleringer", "Simuleringer")]),
    dict(dato="2026-12-28", type="Forbedret", fag="", tittel="Ny meny og ny forside",
         tekst="Menyen går nå rett til Fysikk 1, Fysikk 2, Oppgaver, Spill og Til læreren, og forsiden har lenke til hvert tema. Oversiktene over alle simuleringene, undervisningsoppleggene og programmeringsoppgavene står på forsiden og nederst på alle sidene. Alle gamle lenker virker som før.",
         sider=[("fysikk-1", "Fysikk 1"), ("fysikk-2", "Fysikk 2")]),
    dict(dato="2026-12-28", type="Nytt", fag="begge", tittel="Alt om et tema samlet på én side",
         tekst="Hvert tema i Fysikk 1 og Fysikk 2 har fått sin egen side med tre steg å starte med, og så simuleringer, forsøk, oppgaver, repetisjon og spill. Velg tema på siden til faget. Oppdragene har også fått hver sin lenke, så du kan sende elevene rett til for eksempel «Mørkt på hytta».",
         sider=[("fysikk-1", "Fysikk 1"), ("fysikk-2", "Fysikk 2")]),
    dict(dato="2026-12-27", type="Nytt", fag="f2", film=True, tittel="Tre nye filmer i Fysikk 2: sirkelbevegelse, GPS og ekvivalensprinsippet",
         tekst="Hva er det som skyver deg utover i en sving? Hvorfor trenger GPS relativitetsteori? Kan du merke forskjell på å stå på jorda og å være i en rakett? Hver film varer rundt to minutter og finnes med norsk og engelsk tale og tekst.",
         sider=[("sim/sirkelbevegelse", "Sirkelbevegelse"), ("sim/gps", "GPS"), ("sim/ekvivalensprinsippet", "Ekvivalensprinsippet")]),
    dict(dato="2026-12-27", type="Nytt", fag="f1", film=True, tittel="Ny film i Fysikk 1: Hvor blir energien av når vogna stopper?",
         tekst="Vi følger en vogn i en berg-og-dal-bane, først uten friksjon og så med, og helt inn til atomene i skinna. Filmen har norsk og engelsk tale og tekst.",
         sider=[("sim/berg-og-dal", "Berg-og-dal-bane")]),
    dict(dato="2026-12-27", type="Nytt", fag="begge", tittel="Hva skjer nå? Fem filmklipp til avstemning",
         tekst="Klippet stanser rett før noe skjer, og elevene stemmer på mobilen. Når du viser riktig svar, går klippet videre på tavla. Klippene handler om kula på vogna, snora som ryker, fall uten luft, magneten i kobberrøret og badevekta i heisen.",
         sider=[("opplegg/begrep-hva-skjer-naa", "Hva skjer nå? Fem filmklipp"), ("avstemning/laerer", "Avstemning i klassen")]),
    dict(dato="2026-12-27", type="Nytt", fag="begge", tittel="13 modeller i 3D som du kan dreie med musa",
         tekst="Høyrehåndsreglene med en hånd du kan sammenligne med din egen, ladning i magnetfelt, motoren, spolen, jordas magnetfelt, satellittbaner, hydrogenatomet, kretsen som et landskap og flere. Alle har oppgaver, løsningsforslag og tips til timen, og de virker i fullskjerm på projektoren.",
         sider=[("sim/3d-hoyrehand", "Høyrehåndsreglene i 3D"), ("sim/3d-ladning", "Ladning i magnetfelt i 3D"), ("sim/3d-to-ledere", "To parallelle ledere i 3D"), ("sim/3d-spolefelt", "Magnetfeltet i en spole i 3D"), ("sim/3d-motor", "Likestrømsmotoren i 3D"), ("sim/3d-spole-i-felt", "Spolen i feltet i 3D"), ("sim/3d-jordas-magnetfelt", "Jordas magnetfelt i 3D"), ("sim/3d-elektrisk-felt", "Elektrisk felt i 3D"), ("sim/3d-elektromagnetisk-bolge", "Elektromagnetisk bølge i 3D"), ("sim/3d-hydrogenatomet", "Hydrogenatomet i 3D"), ("sim/3d-kretsen", "Kretsen som landskap i 3D"), ("sim/3d-konisk-pendel", "Konisk pendel og dosert sving i 3D"), ("sim/3d-satellittbane", "Satellittbaner i 3D")]),
    dict(dato="2026-12-27", type="Rettet", fag="begge", tittel="Avstemningen blir stående i fullskjerm",
         tekst="Før lukket fullskjermen seg når du viste resultatet eller gikk til neste spørsmål. Nå står den til du lukker den selv.",
         sider=[("avstemning/laerer", "Avstemning i klassen")]),
    dict(dato="2026-12-27", type="Nytt", fag="f2", film=True, tittel="To nye filmer i Fysikk 2: samtidighet og ett elektron om gangen",
         tekst="Se Einsteins tog med to lyn, først fra perrongen og så fra toget, og hvorfor begge har rett. Den andre filmen viser hvordan ett og ett elektron bygger opp et stripemønster, og hvorfor stripene forsvinner når vi måler veien. Begge finnes med norsk og engelsk tale og tekst.",
         sider=[("sim/samtidighet", "Toget og lynene"), ("sim/dobbeltspalte", "Dobbeltspalte med én partikkel om gangen")]),
    dict(dato="2026-12-27", type="Forbedret", fag="begge", film=True, tittel="Nye figurer i filmene om kraft og motkraft og om vektløshet",
         tekst="Astronauten og personen i heisen er tegnet på nytt. Tale, tekst og fysikk er som før.",
         sider=[("sim/rekyl", "Rekyl"), ("sim/satellittbaner", "Satellittbaner")]),
    dict(dato="2026-12-26", type="Nytt", fag="f1", film=True, tittel="Sju nye filmer i Fysikk 1",
         tekst="Animasjoner i 3D på rundt to minutter hver, om det elevene ofte misforstår: om strømmen brukes opp, om drivhusgassene er et lokk, og om kraft og motkraft opphever hverandre. Se også hvordan en varmepumpe henter varme fra kald luft, hvordan vi vet hva stjernene er laget av, hvor massen blir av i kjernereaksjoner, og hvordan tilfeldige henfall gir en jevn kurve. Alle finnes med norsk og engelsk tale og tekst.",
         sider=[("sim/kretsbygger", "Kretsbygger"), ("sim/drivhuseffekten", "Drivhuseffekten foton for foton"), ("sim/rekyl", "Rekyl"), ("sim/varmepumpe", "Varmepumpe og energikvalitet"), ("sim/spektre", "Hvilket grunnstoff er det?"), ("sim/bindingsenergi", "Bindingsenergi, fusjon og fisjon"), ("sim/radioaktivt-henfall", "Radioaktivt henfall")]),
    dict(dato="2026-12-26", type="Nytt", fag="f2", film=True, tittel="To nye filmer i Fysikk 2: vektløshet og fotoelektrisk effekt",
         tekst="Se hvorfor astronautene svever selv om tyngdekraften er nesten like stor på romstasjonen, med Newtons kanon og en heis i fritt fall. Den andre filmen viser hvorfor svakt blått lys slår løs elektroner når sterkt rødt lys ikke gjør det. Begge finnes med norsk og engelsk tale og tekst.",
         sider=[("sim/satellittbaner", "Satellittbaner"), ("sim/fotoelektrisk", "Fotoelektrisk effekt")]),
    dict(dato="2026-12-25", type="Forbedret", fag="begge", tittel="Oppgavegeneratoren: prefiks på N s og bedre melding om kg m/s",
         tekst="Elevene kan nå svare med prefiks på N s, for eksempel kN s. Velger de prefiks foran kg m/s, forklarer meldingen at k i kg allerede er et prefiks. Det teller fortsatt ikke som et feil forsøk.",
         sider=[("oppgaver/", "Oppgavegeneratoren")]),
    dict(dato="2026-12-25", type="Nytt", fag="begge", film=True, tittel="Tre nye filmer: magnetisk kraft, stjernas liv og svarte hull",
         tekst="Tre animasjoner i 3D på litt over to minutter hver. Se hvorfor et magnetfelt ikke kan gi et proton større fart, hvorfor de største stjernene dør først, og hvordan lyset bøyes rundt et svart hull. Velg mellom norsk og engelsk tale og tekst, og hopp rett til den delen du vil vise.",
         sider=[("sim/magnetfelt-bane", "Ladd partikkel i magnetfelt"), ("sim/hr-diagram", "Stjernenes liv og HR-diagrammet"), ("sim/lysavboyning", "Lys som bøyes av tyngdekraften")]),
    dict(dato="2026-12-25", type="Nytt", fag="f2", film=True, tittel="Film om induksjon: Hvorfor er spenningen størst når fluksen er null?",
         tekst="En animasjon i 3D på litt over to minutter viser en spole som dreier i et magnetfelt. Vi ser langs feltlinjene fra nordpolen, og grafene for fluks og spenning tegnes i takt med spolen. Velg mellom norsk og engelsk tale og tekst. Filmen kan også vises uten lyd.",
         sider=[("sim/generator", "Generator")]),
    dict(dato="2026-12-25", type="Nytt", fag="f1", tittel="Fem nye simuleringer i Fysikk 1: varme, klima, spektre og grunnstoffer",
         tekst="Sammenlign varmepumpe og panelovn når det blir kaldt ute, og finn ut hvor varmen i et hus forsvinner. Følg infrarøde fotoner gjennom CO₂ og vanndamp. Finn grunnstoffene i lamper og stjerner fra linjespekteret, og bygg gull og uran på et nuklidekart. Alle har oppgaver og løsningsforslag.",
         sider=[("sim/varmepumpe", "Varmepumpe og energikvalitet"), ("sim/varmetap-hus", "Hvorfor blir huset kaldt?"), ("sim/drivhuseffekten", "Drivhuseffekten foton for foton"), ("sim/spektre", "Hvilket grunnstoff er det?"), ("sim/grunnstoffene", "Hvor kommer grunnstoffene fra?")]),
    dict(dato="2026-12-25", type="Nytt", fag="f2", tittel="Fire nye simuleringer i Fysikk 2: induksjon og kvantefysikk",
         tekst="En stav på skinner viser spenning, strøm, kraft og energi i samme figur. Send effekt gjennom en kraftlinje og bygg transformatoren selv. Mål posisjonen til et elektron i en boks, og send elektroner gjennom en barriere. Mål comptonspredning og finn Plancks konstant. Alle har oppgaver og løsningsforslag.",
         sider=[("sim/stav-paa-skinner", "Stav på skinner"), ("sim/kraftlinje", "Transformator og kraftlinje"), ("sim/partikkel-i-boks", "Partikkel i boks og tunnelering"), ("sim/comptonspredning", "Comptonspredning")]),
    dict(dato="2026-12-22", type="Forbedret", fag="f2", tittel="Matteskrift i løsningsforslagene til eksamensoppgavene",
         tekst="Formlene i løsningsforslagene, forklaringene og rettemanualene er satt med ordentlige brøker, rottegn og eksponenter, både på skjermen og på utskriften. Det gjelder de tidligere eksamenene og eksamensoppgavene i Lag prøve. To løsningsforslag hadde en enhet for mye, og det er rettet.",
         sider=[("oppgaver/eksamen", "Tidligere eksamener"), ("oppgaver/prove", "Lag prøve")]),
    dict(dato="2026-12-22", type="Forbedret", fag="begge", tittel="Farger i figurene til oppgavene og eksamenene",
         tekst="Klosser, kuler, skråplan, planeter, magneter, ladninger, felt og grafer har fått faste farger, både på skjermen og på utskriften. Omriss, piler og tekst er fortsatt svarte, så figurene også kan skrives ut i svart-hvitt.",
         sider=[("oppgaver/eksamen", "Tidligere eksamener"), ("oppgaver/prove", "Lag prøve"), ("oppgaver/", "Oppgavegeneratoren")]),
    dict(dato="2026-12-22", type="Forbedret", fag="begge", tittel="Figur og kontroller side om side på PC, og bedre fullskjerm",
         tekst="På PC står figuren til venstre og kontrollene til høyre i simuleringene og spillene, så elevene ser begge deler samtidig. I fullskjerm er teksten i figurene større, så den kan leses bakerst i rommet, og startknappen er alltid synlig. Spillene, oppdragene, enhetsøvingen, figurgeneratoren og kretstegneren har også fått fullskjerm.",
         sider=[("simuleringer", "Simuleringer"), ("spill/", "Fysikkspill"), ("sim/figurgenerator", "Figurgeneratoren"), ("sim/kretstegner", "Kretstegneren")]),
    dict(dato="2026-12-22", type="Rettet", fag="begge", tittel="Simuleringer og spill er lettere å lese på mobil",
         tekst="I rundt 20 simuleringer og flere av spillene lå tekst oppå annen tekst, var kuttet i kanten eller var svært liten på mobil. Det er rettet, og figurene i Energibalanse, HR-diagram og Bohrs atommodell er høyere på små skjermer. Oppgavesidene kan ikke lenger rulles sidelengs. Kontrasten er bedre i mørk modus, kodefeltene på Python-sidene har navn for skjermlesere, og adresser som ikke finnes, viser en side med søk og lenker.",
         sider=[("sim/energibalanse", "Energibalanse"), ("sim/hr-diagram", "HR-diagram"), ("sim/kretsbygger", "Kretsbygger"), ("spill/spektrallampa", "Spektrallampa")]),
    dict(dato="2026-12-22", type="Rettet", fag="begge", tittel="Tidligere eksamener og formelsamlingen: figurer og rottegn",
         tekst="Noen figurer i de tidligere eksamenene dekket programkoden ved siden av eller var kuttet i kanten. Det er rettet, og fire figurer er tegnet på nytt så de ligner mer på eksamenssettet. De bredeste figurene i flervalgsoppgavene er større. Hele formelen er nå satt i matteskrift, med parenteser som strekker seg over brøken, og alternativer med brøker har mer luft. I formelsamlingen gikk rottegnet gjennom telleren i noen brøker. Nå dekker det hele brøken.",
         sider=[("oppgaver/eksamen", "Tidligere eksamener"), ("opplegg/formelsamling", "Formelsamling")]),
    dict(dato="2026-12-21", type="Forbedret", fag="begge", tittel="Tidligere eksamener ser mer ut som Udirs oppgaveark",
         tekst="Formlene er satt med ekte brøker og rottegn (som i LaTeX), så rottegnet strekker seg over hele brøken. Små figurer står til høyre for spørsmålet og alternativene, og svar i to deler (for eksempel retning og størrelse) står i en tabell med overskrifter som i eksamenssettet. Det gjelder både på skjermen og på utskriften. På utskriften er det også mer luft mellom flervalgsoppgavene, som i eksamenssettet. Det gjelder også prøvene i Fysikk 1 fra «Lag prøve».",
         sider=[("oppgaver/eksamen", "Tidligere eksamener"), ("oppgaver/prove", "Lag prøve")]),
    dict(dato="2026-12-21", type="Forbedret", fag="begge", tittel="Flervalg med figur: oppsett som hos Udir, på skjerm og papir",
         tekst="I flervalgsoppgavene står figuren nå etter spørsmålet og før svaralternativene, både i tidligere eksamener og i oppgavene fra generatoren i Fysikk 1 og 2. Alternativer som er figurer, står i et rutenett på 2 × 2 og er mye større. På utskriften deles ikke en deloppgave lenger over to sider, verken i oppgavene eller i løsningsforslaget.",
         sider=[("oppgaver/eksamen", "Tidligere eksamener"), ("oppgaver/prove", "Lag prøve")]),
    dict(dato="2026-12-17", type="Rettet", fag="", tittel="Google søker ikke lenger i innmaten til Python-notatbøkene",
         tekst="Søkemotorene hopper nå over JupyterLite, som ga feilmeldinger i Google Search Console. Notatbøkene virker som før.",
         sider=[("programmering", "Programmering")]),
    dict(dato="2026-12-17", type="Nytt", fag="begge", tittel="Hent deg inn: repetisjonsplan for elever som skal ta igjen stoff",
         tekst="Velg temaer og startnivå for en elev og send lenken. Eleven øver i en trapp med løste eksempler og nye tall, går opp et nivå med tre riktige på rad og avslutter hvert tema med en minitest. Eleven sender deg en kvittering, så du ser framgangen uten innlogging. Ingenting lagres hos fysikklab.no.",
         sider=[("oppgaver/hent-deg-inn-laerer", "Hent deg inn: lag repetisjonsplan")]),
    dict(dato="2026-12-16", type="Forbedret", fag="begge", tittel="Fysikkspillene: alle tall har tre gjeldende siffer",
         tekst="Tallene i spillene og i Oppdrag oppgis nå med tre gjeldende siffer, for eksempel 1,50 m og 25,0 °C. Et riktig svar med tre gjeldende siffer gir derfor alltid full pott, og elever som runder av etter reglene, blir ikke trukket.",
         sider=[("spill/", "Fysikkspill"), ("spill/oppdrag", "Oppdrag")]),
    dict(dato="2026-12-15", type="Forbedret", fag="", tittel="Til læreren: verktøyene står øverst",
         tekst="Avstemning, oppgavesett, prøver, årsplan, figurgenerator, kretstegner, formelsamling og kompetansemål ligger nå i en rad øverst på Til læreren. Veiledningen, blant annet «Fysikkspill i timen», er samlet nederst i bokser som kan åpnes.",
         sider=[("laerer/", "Til læreren")]),
    dict(dato="2026-12-15", type="Forbedret", fag="begge", tittel="Prøver og eksamen er lettere å finne",
         tekst="«Øv til heldagsprøve eller eksamen» og «Tidligere eksamener i Fysikk 2» har fått egne kort under Undervisningsopplegg og Til læreren, lenker på forsiden og en egen del øverst på Oppgaver-siden.",
         sider=[("oppgaver/prove", "Øv til heldagsprøve eller eksamen"), ("oppgaver/eksamen", "Tidligere eksamener i Fysikk 2")]),
    dict(dato="2026-12-15", type="Forbedret", fag="begge", tittel="Fysikkspillene: startbildet røper ikke svaret",
         tekst="Før eleven har svart, viser figurene i spillene verken fart, vinkel, høyde eller avstand som avslører svaret. Katapulten i Berg-og-dal-banen og Fjærkanonen i Treff målet har fått en kort teoriboks om fjærkraft og fjærenergi, siden det ikke står i alle læreverk.",
         sider=[("spill/berg-og-dalbane", "Berg-og-dal-banen"), ("spill/treff-maalet", "Treff målet"), ("spill/rett-i-bane", "Rett i bane")]),
    dict(dato="2026-12-11", type="Nytt", fag="begge", tittel="Dataverktøy for egne måledata",
         tekst="Lim inn målinger, lineariser med ln- eller potensakser og få stigningstallet med standardusikkerhet, R² og residualplot. Del B regner gjennomsnitt og usikkerhet for gjentatte målinger. Alle forsøk med måletabell viser nå usikkerheten i stigningstallet, og kan sende punktene til verktøyet.",
         sider=[("sim/dataanalyse", "Analyser egne måledata")]),
    dict(dato="2026-12-11", type="Nytt", fag="f1", tittel="Fem nye forsøk i Fysikk 1",
         tekst="Forsøk med måletabell, graf og eksempeldata i termofysikk, elektrisitet, atommodeller, stråling og kjernefysikk.",
         sider=[("opplegg/varmekapasitet-vannkoker", "Varmekapasitet med vannkoker"), ("opplegg/polspenning-batteri", "Polspenning og indre resistans"),
                ("opplegg/hydrogenspekteret", "Hydrogenspekteret"), ("opplegg/lys-avstand-mobil", "Lysstyrke og avstand med mobilen"),
                ("opplegg/terning-henfall", "Radioaktivt henfall med terninger")]),
    dict(dato="2026-12-11", type="Nytt", fag="f1", tittel="Repetisjon for resten av Fysikk 1, og påstandsøkt om energi og klima",
         tekst="Repetisjonssider med blandede oppgaver og løsningsforslag i termofysikk, elektrisitet, atommodeller, stråling og klima og kjerner og stjerner. Påstandskortene om energi og klima er en ferdig økt for diskusjon i grupper.",
         sider=[("opplegg/repetisjon-termofysikk", "Termofysikk"), ("opplegg/repetisjon-elektrisitet", "Elektrisitet"),
                ("opplegg/repetisjon-atommodeller", "Atommodeller"), ("opplegg/repetisjon-straling-klima", "Stråling og klima"),
                ("opplegg/repetisjon-kjerner-stjerner", "Kjerner og stjerner"), ("opplegg/pastander-energi-klima", "Påstander om energi og klima")]),
    dict(dato="2026-12-11", type="Nytt", fag="begge", tittel="Årsplan for Fysikk 1 og 2",
         tekst="Veiledende årsplan med ressurser for hver uke. Sett startuke, ferier og prøver, så tilpasser planen seg. Planen lagres uten konto, og elevene får en egen lenke til denne uka.",
         sider=[("laerer/arsplan", "Årsplanen")]),
    dict(dato="2026-12-11", type="Nytt", fag="f1", tittel="Fem nye fysikkspill for Fysikk 1",
         tekst="La det bli lys (elektrisitet), Perfekt temperatur (termofysikk), Spektrallampa (atommodeller), Stjerneovnen (kjerner og stjerner) og Gullhårplaneten (stråling og klima). Elevene må regne riktig for å få poeng, og kan konkurrere om topplisten.",
         sider=[("spill/la-det-bli-lys", "La det bli lys"), ("spill/perfekt-temperatur", "Perfekt temperatur"), ("spill/spektrallampa", "Spektrallampa"),
                ("spill/stjerneovnen", "Stjerneovnen"), ("spill/gullhaarplaneten", "Gullhårplaneten")]),
    dict(dato="2026-12-10", type="Nytt", fag="begge", tittel="Fysikkspill med toppliste",
         tekst="Spill der elevene regner ut svaret og ser det kjøres: Treff målet, Feltlabyrinten, Rett i bane og Berg-og-dal-banen, og Oppdrag med flere steg. Øvemodus gir nye tall hver gang. I konkurransen får eleven ett forsøk per brett. Se også «Fysikkspill i timen» på Til læreren.",
         sider=[("spill/", "Fysikkspill"), ("spill/treff-maalet", "Treff målet"), ("spill/feltlabyrinten", "Feltlabyrinten"), ("spill/rett-i-bane", "Rett i bane"),
                ("spill/berg-og-dalbane", "Berg-og-dal-banen"), ("spill/oppdrag", "Oppdrag"), ("laerer/", "Fysikkspill i timen")]),
    dict(dato="2026-12-09", type="Nytt", fag="f2", tittel="Eksamensøving i Fysikk 2",
         tekst="Udir-eksamenene V2023–V2026 med egne figurer og løsninger, og egne sammensatte oppgaver. Elevene vurderer seg selv etter løsningsforslaget.",
         sider=[("oppgaver/eksamen", "Eksamensøving")]),
    dict(dato="2026-12-09", type="Nytt", fag="begge", tittel="Øv til heldagsprøve",
         tekst="Elevene velger Del 1 og Del 2, kapitler og varighet, og får en prøve med nye tall. Etterpå får de tilpasset øving på det de bommet på.",
         sider=[("oppgaver/prove", "Øv til heldagsprøve")]),
    dict(dato="2026-12-09", type="Nytt", fag="", tittel="Meld fra om feil på alle sider",
         tekst="Nederst på hver side er det en lenke for å melde fra om feil eller komme med ønsker. Ingen innlogging, og e-post er valgfritt.",
         sider=[("laerer/", "Til læreren")]),
    dict(dato="2026-12-08", type="Nytt", fag="f1", tittel="Begrepstester for alle temaer i Fysikk 1",
         tekst="Sju nye begrepstester om typiske misoppfatninger, fra målinger til kjerner og stjerner. De kan også brukes som avstemning i klassen.",
         sider=[("opplegg/begrep-maling", "Målinger"), ("opplegg/begrep-bevegelse", "Bevegelse"), ("opplegg/begrep-elektrisitet", "Elektrisitet"),
                ("opplegg/begrep-termofysikk", "Termofysikk"), ("opplegg/begrep-straling-klima", "Stråling og klima"),
                ("opplegg/begrep-atommodeller", "Atommodeller"), ("opplegg/begrep-kjerner-stjerner", "Kjerner og stjerner")]),
    dict(dato="2026-12-08", type="Nytt", fag="begge", tittel="Oppgavegenerator for Fysikk 1 og 2",
         tekst="Regneoppgaver med nye tall hver gang i alle temaer. Lag egne oppgavesett med utskrift og varianter, og del dem med en lenke. Regnespørsmål kan også brukes i avstemningen.",
         sider=[("oppgaver/", "Oppgaver"), ("oppgaver/laerer", "Lag oppgavesett")]),
    dict(dato="2026-12-07", type="Nytt", fag="", tittel="Avstemning i klassen",
         tekst="Vis et spørsmål på tavla, og la elevene svare anonymt på mobilen med QR-kode. Du ser fordelingen og kan stemme på nytt etter diskusjon.",
         sider=[("avstemning/laerer", "Start en avstemning")]),
    dict(dato="2026-11-30", type="Forbedret", fag="f1", tittel="Kretstegneren regner ut strøm og spenning",
         tekst="Komponentene kan få navn og verdi, og tegneren regner ut strøm og spenning. Du velger hvilke verdier som vises på figuren.",
         sider=[("sim/kretstegner", "Kretstegneren")]),
    dict(dato="2026-11-29", type="Nytt", fag="f1", tittel="Nye simuleringer i Fysikk 1",
         tekst="Simuleringer i elektrisitet, termofysikk, stråling og klima, atommodeller og kjerner og stjerner, blant annet kretsbygger, oppvarmingskurve, energibalanse, Bohrs modell og HR-diagram.",
         sider=[("sim/kretsbygger", "Kretsbygger"), ("sim/oppvarmingskurve", "Oppvarmingskurve"), ("sim/energibalanse", "Energibalanse"),
                ("sim/bohr-spekter", "Bohrs modell"), ("sim/hr-diagram", "HR-diagram")]),
    dict(dato="2026-11-28", type="Nytt", fag="begge", tittel="Formelsamling for Fysikk 1 og 2",
         tekst="Formelsamling med filter, PDF-er for utskrift, nuklidetabell og interaktivt periodesystem.",
         sider=[("opplegg/formelsamling", "Formelsamlingen")]),
]
NYTT = [o for o in NYTT if filmer.SYNLIGE or not o.get("film")]

MERKE = {"Nytt": "Ny", "Forbedret": "Oppdatert"}
FAGNAVN = {"f1": "Fysikk 1", "f2": "Fysikk 2", "begge": "Fysikk 1 og 2", "": ""}
MANED = ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"]


def norm(sti):
    """Stien til en side fra rota, uten .html, index og skråstrek til slutt: 'spill/index.html' → 'spill'."""
    sti = sti.split("#")[0].split("?")[0]
    sti = re.sub(r"\.html$", "", sti)
    sti = re.sub(r"(^|/)index$", "", sti)
    return sti.strip("/")


def finnes(sti):
    s = norm(sti)
    return any(os.path.exists(os.path.join(ROT, p)) for p in ([s + ".html", os.path.join(s, "index.html")] if s else ["index.html"]))


def sjekk():
    forrige = None
    for o in NYTT:
        d = datetime.date.fromisoformat(o["dato"])
        assert forrige is None or d <= forrige, f"nytt.py: {o['tittel']} står ikke i rekkefølge (nyeste først)"
        assert o["type"] in ("Nytt", "Forbedret", "Rettet"), f"nytt.py: ukjent type {o['type']}"
        assert o["fag"] in FAGNAVN, f"nytt.py: ukjent fag {o['fag']}"
        assert o["sider"], f"nytt.py: {o['tittel']} mangler sider"
        assert "<a " not in o["tekst"], f"nytt.py: lenker i teksten til {o['tittel']} (bruk sider)"
        for sti, _ in o["sider"]:
            assert finnes(sti), f"nytt.py: siden {sti} i «{o['tittel']}» finnes ikke"
        forrige = d


def anker(o):
    slug = o["tittel"].lower()
    for a, b in (("æ", "ae"), ("ø", "o"), ("å", "a")): slug = slug.replace(a, b)
    return o["dato"] + "-" + re.sub(r"[^a-z0-9]+", "-", slug).strip("-")[:50]


def href(sti, prefiks):
    s = norm(sti)
    return prefiks + (s + "/" if sti.endswith("/") and s else s) if s else (prefiks or "./")


def dato_lang(d):
    d = datetime.date.fromisoformat(d); return f"{d.day}. {MANED[d.month - 1]} {d.year}"


def dato_kort(d):
    d = datetime.date.fromisoformat(d); return f"{d.day}. {MANED[d.month - 1][:3]}."


# ---------------------------------------------------------------- Siden laerer/nytt
def bygg(utmappe):
    sjekk()
    deler = ["""tittel: Nytt på fysikklab.no – fysikklab.no
beskrivelse: Nye og forbedrede ressurser på fysikklab.no for fysikklærere: simuleringer, forsøk, spill, oppgaver og lærerverktøy. Følg med på RSS.
fagside: laerer/index.html
fag: Til læreren
tema: Nytt på fysikklab.no
script: -
---
<h1>Nytt på fysikklab.no</h1>
<p class="ingress">Nye og forbedrede ressurser, nyeste først. Du kan følge med i en RSS-leser med <a href="../nytt.xml">RSS-feeden</a>. Nye sider får også merket «Ny» på oversiktssidene i 30 dager.</p>
"""]
    maned = None
    for o in NYTT:
        d = datetime.date.fromisoformat(o["dato"])
        if (d.year, d.month) != maned:
            if maned: deler.append("</ul>\n")
            maned = (d.year, d.month)
            deler.append(f'<h2 class="nytt-maned">{MANED[d.month - 1].capitalize()} {d.year}</h2>\n<ul class="nytt-liste">\n')
        lenker = ", ".join(f'<a href="{href(s, "../")}">{html.escape(t)}</a>' for s, t in o["sider"])
        fag = f' <span class="fag-merke">{FAGNAVN[o["fag"]]}</span>' if o["fag"] else ""
        deler.append(f'''  <li class="nytt-post" id="{anker(o)}">
    <p class="nytt-meta"><span class="nytt-type nytt-{o["type"].lower()}">{o["type"]}</span> <time datetime="{o["dato"]}">{dato_lang(o["dato"])}</time>{fag}</p>
    <h3>{html.escape(o["tittel"])}</h3>
    <p>{o["tekst"]}</p>
    <p class="nytt-lenker">{"Til siden" if len(o["sider"]) == 1 else "Til sidene"}: {lenker}</p>
  </li>
''')
    deler.append("</ul>\n")
    open(os.path.join(utmappe, "nytt.html"), "w", encoding="utf-8").write("".join(deler))


# ---------------------------------------------------------------- Boksen, RSS-lenken og merkene
def boks(prefiks, antall=4):
    rader = "\n".join(f'    <li><time datetime="{o["dato"]}">{dato_kort(o["dato"])}</time> <a href="{prefiks}laerer/nytt#{anker(o)}">{html.escape(o["tittel"])}</a></li>'
                      for o in NYTT[:antall])
    return f'''<div class="nytt-boks">
  <h3>Nytt på fysikklab.no</h3>
  <ul>
{rader}
  </ul>
  <p><a href="{prefiks}laerer/nytt">Alt som er nytt</a> · <a href="{prefiks}nytt.xml">RSS</a></p>
</div>'''


def nyeste_linje(prefiks):
    """Én linje med den nyeste oppføringen (Til læreren)."""
    o = NYTT[0]
    return (f'<p class="nytt-linje"><span class="nytt-type nytt-{o["type"].lower()}">{o["type"]}</span> '
            f'<time datetime="{o["dato"]}">{dato_kort(o["dato"])}</time> <a href="{prefiks}laerer/nytt#{anker(o)}">{html.escape(o["tittel"])}</a>'
            f' · <a href="{prefiks}laerer/nytt">Alt som er nytt</a></p>')


BOKS = re.compile(r"(<!-- nytt -->).*?(<!-- /nytt -->)", re.S)
LINJE = re.compile(r"(<!-- nytt-linje -->).*?(<!-- /nytt-linje -->)", re.S)
KORT = re.compile(r'<li((?:\s[^>]*)?)>(\s*<a class="sim-kort" href=")([^"]+)(")')
RSS_TAG = '<link rel="alternate" type="application/rss+xml" title="Nytt på fysikklab.no" href="{}nytt.xml">'


def siste_per_side():
    """{sti: (dato, merke)} for hver side. «Ny» går foran «Oppdatert» så lenge siden fortsatt er ny,
    så en side som ble forbedret noen dager etter at den kom, beholder merket «Ny»."""
    ny, oppd = {}, {}
    for o in NYTT:
        for sti, _ in o["sider"]:
            if o["type"] == "Nytt": ny.setdefault(norm(sti), o["dato"])
            elif o["type"] == "Forbedret": oppd.setdefault(norm(sti), o["dato"])
    ut = {}
    for sti in set(ny) | set(oppd):
        n, f = ny.get(sti), oppd.get(sti)
        if n and (not f or datetime.date.fromisoformat(f) - datetime.date.fromisoformat(n) < datetime.timedelta(days=DAGER_NY)):
            ut[sti] = (n, "Ny")
        else:
            ut[sti] = (f, "Oppdatert")
    return ut


def sett_inn(s, sti):
    """sti: siden fra rota, for eksempel 'laerer/index.html'. Setter inn boksen, RSS-lenken og data-ny på kortene."""
    mappe = posixpath.dirname(sti)
    prefiks = "../" * (mappe.count("/") + 1) if mappe else ""
    if BOKS.search(s):
        s = BOKS.sub(lambda m: m.group(1) + "\n" + boks(prefiks) + "\n" + m.group(2), s)
    if LINJE.search(s):
        s = LINJE.sub(lambda m: m.group(1) + nyeste_linje(prefiks) + m.group(2), s)
    if norm(sti) in ("", "laerer", "laerer/nytt") and "application/rss+xml" not in s:
        i = s.find("</head>")
        linje = s.rfind("\n", 0, i) + 1
        s = s[:linje] + "  " + RSS_TAG.format(prefiks) + "\n" + s[linje:]
    nye = siste_per_side() if norm(sti) else {}   # forsiden har Nytt-boksen, og kortene der peker til hele oversikter
    def merk(m):
        attr = re.sub(r'\s*data-ny="[^"]*"', "", m.group(1))
        h = m.group(3)
        mål = norm(posixpath.normpath(posixpath.join(mappe, h))) if not re.match(r"[a-z]+:", h) else None
        if mål in nye: attr += f' data-ny="{nye[mål][0]}|{nye[mål][1]}"'
        return f"<li{attr}>{m.group(2)}{h}{m.group(4)}"
    return KORT.sub(merk, s)


# Håndskrevne sider (ikke laget av bygg.py) som får boksen eller merkene
HANDSKREVNE = ["index.html", "simuleringer.html", "undervisningsopplegg.html", "programmering.html", "stem.html"]


def handskrevne(skriv=True):
    endret = []
    for f in HANDSKREVNE:
        p = os.path.join(ROT, f)
        if not os.path.exists(p): continue
        gammel = open(p, encoding="utf-8").read()
        ny = sett_inn(gammel, f)
        if ny != gammel:
            endret.append(f)
            if skriv: open(p, "w", encoding="utf-8").write(ny)
    return endret


def rss(skriv=True):
    def tid(d):
        return email.utils.format_datetime(datetime.datetime.fromisoformat(d + "T12:00:00+01:00"))
    poster = []
    for o in NYTT[:30]:
        lenker = "".join(f'<li><a href="{DOMENE}{href(s, "")}">{html.escape(t)}</a></li>' for s, t in o["sider"])
        beskr = f'<p>{o["tekst"]}</p><ul>{lenker}</ul>'
        tittel = ("" if o["type"] == "Nytt" else o["type"] + ": ") + o["tittel"]
        poster.append(f"""    <item>
      <title>{html.escape(tittel)}</title>
      <link>{DOMENE}{href(o["sider"][0][0], "")}</link>
      <guid isPermaLink="false">fysikklab-nytt-{anker(o)}</guid>
      <pubDate>{tid(o["dato"])}</pubDate>
      <description>{html.escape(beskr)}</description>
    </item>""")
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Nytt på fysikklab.no</title>
    <link>{DOMENE}laerer/nytt</link>
    <atom:link href="{DOMENE}nytt.xml" rel="self" type="application/rss+xml"/>
    <description>Nye og forbedrede ressurser for fysikklærere på fysikklab.no</description>
    <language>nb</language>
    <lastBuildDate>{tid(NYTT[0]["dato"])}</lastBuildDate>
{chr(10).join(poster)}
  </channel>
</rss>
"""
    p = os.path.join(ROT, "nytt.xml")
    gammel = open(p, encoding="utf-8").read() if os.path.exists(p) else ""
    if xml != gammel and skriv: open(p, "w", encoding="utf-8").write(xml)
    return xml != gammel


if __name__ == "__main__":
    sjekk(); print("nytt.py: OK,", len(NYTT), "oppføringer")
