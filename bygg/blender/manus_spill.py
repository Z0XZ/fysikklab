"""Manus til de to sluttfilmene i kapittel 3 og 4 av Siste dråpe. Samme skip, stemme og stil som de andre filmene i spillet, og bare norsk tale.
Den som bare har Fysikk 1, kan ha tent Fyret uten å ha funnet Sørlys. Derfor nevnes ikke Sørlys her."""
FILMER = {
"fyret": dict(
 start=dict(toppen=2.0, bryter=1.0, klikk=.9, feier=1.4, utsikt=2.2),
 pause=dict(toppen=1.6, bryter=2.6, klikk=4.0, feier=3.2, utsikt=5.0),
 tittel="Siste dråpe: Fyret er tent", fag="Spillet", side="spill/siste-draape",
 sporsmal="",
 ide="Slutten på kapittel 3. Vises når Kraftstasjonen, Skredfjellet og Stjerna er klare. Fyret går fra mørkt til tent, og til slutt ser vi det langveisfra, slik de som leter etter en vei, ser det. Strålen synes bare nær bakken, der det er iskrystaller i lufta.",
 scener=[
 ("toppen", "Natt på Skredfjellet. Dråpen lander ved Fyret, som står mørkt på toppen. En gul kabel går opp fra dalen.", "", "Kabelen er trukket, og festene er boret. Fyret står klart på toppen av fjellet.", ""),
 ("bryter", "Kokken har kokkelue på hjelmen og tar tak i en stor bryter med begge hender. Lampene på skapet er røde.", "", "I kveld er det kokkens tur til å bestemme. Kokken tar tak i bryteren.", ""),
 ("klikk", "Nært lykta: Glødetråden blir rød, så gul, så hvit. Linsene begynner å gå rundt.", "", "Først et klikk.", ""),
 ("feier", "Strålen feier over snøen og de andre toppene.", "", "Så feier en lang stripe av lys over isen, over fjellet og ut mellom stjernene.", ""),
 ("utsikt", "Langt ute i rommet: Fyret er et lite glimt som kommer igjen og igjen. To skip svinger mot det. Tittelen kommer fram.", "", "Nå kan alle som er der ute, finne en vei.", ""),
 ]),
"signalet": dict(
 start=dict(vakt=1.8, beskjed=1.2, reise=1.4, svar=1.2, komme=1.6),
 pause=dict(vakt=1.4, beskjed=3.4, reise=2.2, svar=4.6, komme=5.4),
 tittel="Siste dråpe: Noen svarer", fag="Spillet", side="spill/siste-draape",
 sporsmal="",
 ide="Slutten på kapittel 4. Vises når Ringen, Mørkestasjonen og Nær lysfarten er klare. Fyret sender tre korte og én lang ut i mørket. Etter lang tid kommer den samme beskjeden tilbake fra et skip ingen kjenner.",
 scener=[
 ("vakt", "Ringen går sakte rundt med lys i vinduene. Fyret blinker på fjellet bak.", "", "Ringen går rundt igjen, og noen passer på Fyret hver natt.", ""),
 ("beskjed", "Vi ser rett mot lykta. Den blinker tre korte og én lang.", "", "Fyret sender alltid den samme beskjeden. Tre korte, én lang.", ""),
 ("reise", "Kameraet farer bort fra Fyret. Glimtene blir svakere og svakere mellom stjernene.", "", "Selv lyset bruker lang tid der ute. Så vi venter.", ""),
 ("svar", "Fyret i forgrunnen, mørke bak. Langt der ute blinker et lite, grønnblått lys: tre korte, én lang.", "", "Så, tidlig en morgen, kommer det et svar.", ""),
 ("komme", "Et rundt, ukjent skip glir ut av mørket. Vinduene tennes. Tittelen kommer fram.", "", "Det er ikke et skip vi kjenner. Men de har sett lyset, og de er på vei hit.", ""),
 ])}
