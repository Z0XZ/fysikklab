"""Manus til de neste filmene. Hver scene: (navn, det vi ser, overskrift, norsk tale, engelsk tale).
Talen er også teksten i bildet. Tidsplanen regnes ut i film_plan.py, og teksten på nettsidene skrives av film_side.py.
Spolefilmen har sitt eget manus i spole_plan.py, der vinkler og kamera også står."""

FILMER = {
"partikkel": dict(
 tittel="Ladd partikkel i magnetfelt", fag="Fysikk 2", side="sim/magnetfelt-bane",
 sporsmal="Hvorfor kan ikke magnetfeltet gi et proton større fart?",
 ide="Den vanskelige tingen er å se for seg tre retninger på en gang: farten, feltet og kraften. Kameraet går rundt partikkelen, så elevene ser at kraften alltid står vinkelrett på begge. Hovedgrepet er det samme som i spolefilmen: Vi ser langs feltet, og da blir skruebanen til en sirkel.",
 scener=[
 ("apning", "Et proton går i sirkel mellom to magnetpoler. Banen lyser bak det.", "En usynlig snor", "Et proton farer inn i et magnetfelt. Feltet snur det helt rundt, som om det hang i en snor.", "A proton flies into a magnetic field. The field turns it all the way around, as if it were tied to a string."),
 ("gaten", "Fartsmåleren står stille mens protonet går rundt.", "Farten endrer seg ikke", "Men se på farten. Den er like stor hele tiden. Hvorfor kan ikke feltet gi protonet større fart?", "But look at the speed. It is the same all the time. Why can the field not make the proton go faster?"),
 ("ro", "Tiden stanses. Protonet ligger i ro i feltet, uten kraftpil.", "I ro: ingen kraft", "Vi begynner med et proton som ligger i ro. Da virker det ingen magnetisk kraft på det.", "We begin with a proton at rest. Then there is no magnetic force on it."),
 ("fart", "Fartsvektoren vokser fram, og så kraftvektoren. Kameraet går rundt dem.", "Kraften står vinkelrett på farten", "Gir vi det fart på tvers av feltet, kommer det en kraft. Den står vinkelrett på både farten og feltet.", "If we make it move across the field, a force appears. It is perpendicular to both the velocity and the field."),
 ("storrelse", "Formelen F = qvB kommer fram. Pilene får riktig lengde.", "Hvor stor er kraften?", "Kraften er ladningen ganger farten ganger feltet. Større fart gir større kraft.", "The force is the charge times the speed times the field. A greater speed gives a greater force."),
 ("sving", "Tiden går i små steg. For hvert steg svinger fartsvektoren litt, og kraften svinger med.", "Kraften svinger med", "Kraften trekker protonet til siden, så farten skifter retning. Da skifter kraften også retning. Slik fortsetter det, og banen blir en sirkel.", "The force pulls the proton sideways, so the velocity changes direction. Then the force changes direction too. This goes on, and the path becomes a circle."),
 ("arbeid", "Vi ser rett ovenfra. Kraften peker mot sentrum, farten langs banen, med rett vinkel mellom.", "Kraften gjør ikke noe arbeid", "Kraften peker alltid mot sentrum, og protonet beveger seg alltid på tvers av den. Derfor gjør kraften ikke noe arbeid, og farten blir ikke større.", "The force always points to the center, and the proton always moves at right angles to it. So the force does no work, and the speed does not increase."),
 ("radius", "Utledningen linje for linje: qvB = mv²/r, og så r = mv/(qB).", "Radien i sirkelen", "Kraften holder protonet i sirkelbanen. Det gir oss radien: massen ganger farten, delt på ladningen ganger feltet.", "The force keeps the proton in its circular path. That gives us the radius: the mass times the speed, divided by the charge times the field."),
 ("kapplop", "To protoner starter samtidig fra samme punkt. Det ene har dobbelt så stor fart. De møtes i startpunktet.", "Et kappløp", "To protoner starter samtidig, og det ene har dobbelt så stor fart. Hvem kommer først rundt?", "Two protons start at the same time, and one has twice the speed. Which one gets around first?"),
 ("uavgjort", "Begge er tilbake på startstreken i samme øyeblikk. T = 2πm/(qB) vises.", "Uavgjort!", "De kommer samtidig. Det raske protonet har dobbelt så lang vei. Omløpstiden avhenger ikke av farten, og det utnytter vi i en syklotron.", "It is a tie. The fast proton has twice as far to go. The period does not depend on the speed, and the cyclotron makes use of that."),
 ("skraa", "Protonet kommer inn på skrå. Farten deles i to piler, langs og på tvers av feltet.", "Når farten er på skrå", "Hva om protonet kommer inn på skrå? Da deler vi farten i to. Delen på tvers av feltet gir en sirkel. Delen langs feltet blir ikke påvirket.", "What if the proton comes in at an angle? Then we split the velocity in two. The part across the field gives a circle. The part along the field is not affected."),
 ("skrue", "Skruebanen vokser fram sett fra siden.", "En skruebane", "Til sammen blir det en skruebane.", "Together, they give a helix."),
 ("langs", "Kameraet svinger til det ser langs feltet. Skruen blir til en sirkel.", "Vi ser langs feltet", "Ser vi langs feltet, er skruen bare en sirkel.", "Seen along the field, the helix is just a circle."),
 ("nordlys", "Jorda med feltlinjer. Elektroner skrur seg langs feltlinjene, og det lyser grønt i en ring rundt polen.", "Nordlyset", "Slik følger elektroner feltlinjene inn mot områdene rundt de magnetiske polene på jorda. Der treffer de atmosfæren, og vi får nordlys.", "This is how electrons follow the field lines toward the regions around the magnetic poles of the Earth. There they hit the atmosphere, and we get the northern lights."),
 ("husk", "Sirkelen igjen, med begge vektorene.", "Husk dette", "Den magnetiske kraften står alltid vinkelrett på farten. Derfor kan den endre retningen, men aldri hvor stor farten er.", "The magnetic force is always perpendicular to the velocity. So it can change the direction, but never how great the speed is."),
 ]),
"stjerne": dict(
 tittel="Stjernas liv", fag="Fysikk 1", side="sim/hr-diagram",
 sporsmal="Hvorfor dør de største stjernene først?",
 ide="Hele livet til en stjerne er en tautrekking mellom tyngdekraften, som trekker innover, og trykket, som skyver utover. Det er den røde tråden i alle scenene. I feltet til høyre følger vi stjerna gjennom HR-diagrammet, slik at elevene kjenner igjen simuleringen.",
 scener=[
 ("apning", "En stjernehimmel. Kameraet går inn mot Betelgeuse og så mot en liten, blek stjerne.", "Stjerner lever og dør", "Stjernene ser ut til å være evige. Men de blir født, de lever, og de dør. Og de største dør først. Hvorfor?", "The stars seem to last forever. But they are born, they live, and they die. And the largest ones die first. Why?"),
 ("sky", "En mørk gassky med fargede kanter. Den tettner sakte i midten.", "En sky av gass", "Alt begynner med en enorm, kald sky av gass, mest hydrogen. Tyngdekraften trekker gassen sammen.", "It all begins with a huge, cold cloud of gas, mostly hydrogen. Gravity pulls the gas together."),
 ("varme", "Midten av skya begynner å gløde. Temperaturen telles opp.", "Gassen blir varmere", "Når gassen faller innover, blir den tettere og varmere.", "As the gas falls inward, it becomes denser and hotter."),
 ("fusjon", "Vi går helt inn i kjernen. Protoner støter sammen, og det blinker når de smelter sammen.", "Fusjonen starter", "Ved rundt ti millioner grader smelter hydrogenkjerner sammen til helium. Fusjonen frigjør energi. En stjerne er født.", "At around ten million degrees, hydrogen nuclei fuse into helium. The fusion releases energy. A star is born."),
 ("likevekt", "Stjerna skåret opp, med piler innover og utover.", "En tautrekking", "Tyngdekraften trekker innover. Trykket fra den varme gassen skyver utover. Så lenge de er like store, er stjerna stabil.", "Gravity pulls inward. The pressure of the hot gas pushes outward. As long as they balance, the star is stable."),
 ("sola", "Sola, med prikken på hovedserien i HR-diagrammet.", "Sola midt i livet", "Sola har holdt på i rundt 4,6 milliarder år, og er omtrent halvveis.", "The Sun has been doing this for about 4.6 billion years, and is about halfway."),
 ("masse", "Sola ved siden av en blåhvit stjerne med 20 solmasser. To drivstoffmålere tømmes i ulik fart.", "Store stjerner sløser", "En stjerne med tjue ganger så stor masse har mer hydrogen, men bruker det enormt mye raskere. Den lever bare i rundt ti millioner år.", "A star with twenty times the mass has more hydrogen, but burns it enormously faster. It lives for only about ten million years."),
 ("kjempe", "Sola vokser til en rød kjempe. Prikken i HR-diagrammet går opp mot høyre.", "En rød kjempe", "Når hydrogenet i kjernen er brukt opp, trekker kjernen seg sammen og blir varmere. De ytre lagene utvider seg og blir kaldere. Sola blir en rød kjempe.", "When the hydrogen in the core is used up, the core contracts and gets hotter. The outer layers expand and cool. The Sun becomes a red giant."),
 ("helium", "Inn i kjernen igjen: tre heliumkjerner blir til karbon.", "Helium blir til karbon", "I den varme kjernen smelter helium sammen til karbon og oksygen. Lenger kommer ikke sola.", "In the hot core, helium fuses into carbon and oxygen. The Sun gets no further than that."),
 ("dverg", "De ytre lagene driver bort som en lysende tåke. Igjen ligger en liten, hvit kule ved siden av jorda.", "En hvit dverg", "De ytre lagene driver bort. Igjen ligger en hvit dverg, omtrent like stor som jorda, men med rundt halvparten av massen til sola.", "The outer layers drift away. What remains is a white dwarf, about the size of the Earth, but with about half the mass of the Sun."),
 ("jern", "Den tunge stjerna skåret opp, med lag som i en løk. Innerst ligger jern.", "Jern stopper alt", "En tung stjerne fortsetter, helt til den lager jern. Men å smelte sammen jern frigjør ikke energi. Det krever energi.", "A massive star keeps going, until it makes iron. But fusing iron does not release energy. It takes energy."),
 ("supernova", "Kjernen faller sammen, og stjerna eksploderer. Skallet farer mot kameraet.", "Supernova", "Da taper trykket tautrekkingen. Kjernen faller sammen på under ett sekund, og stjerna eksploderer i en supernova.", "Then pressure loses the tug of war. The core collapses in less than a second, and the star explodes as a supernova."),
 ("rest", "En liten kule over et kart av en by, og så et svart hull.", "Det som blir igjen", "Igjen ligger en nøytronstjerne på størrelse med en by. Fra de aller tyngste stjernene kan det bli et svart hull.", "What remains is a neutron star the size of a city. The most massive stars can leave a black hole."),
 ("stov", "Restene driver inn i en ny sky. En ny stjerne med planeter dannes.", "Laget i stjerner", "Grunnstoffene blir kastet ut i rommet, og havner i nye stjerner og planeter. Oksygenet du puster inn, og jernet i blodet ditt, ble laget i stjerner.", "The elements are thrown out into space, and end up in new stars and planets. The oxygen you breathe, and the iron in your blood, were made in stars."),
 ("husk", "Hele livet på én linje, for en lett og en tung stjerne.", "Husk dette", "Livet til en stjerne er en tautrekking mellom tyngdekraft og trykk. Massen avgjør hvor lenge den varer, og hvordan den slutter.", "The life of a star is a tug of war between gravity and pressure. The mass decides how long it lasts, and how it ends."),
 ]),
"hull": dict(
 tittel="Svart hull", fag="Fysikk 2", side="sim/lysavboyning",
 sporsmal="Hvordan kan vi se noe som ikke sender ut lys?",
 ide="Bildene av det svarte hullet er ikke tegnet etter fri fantasi. Hver lysstråle er regnet ut med ligningene for lys rundt et svart hull som ikke roterer. Filmen rydder også opp i en vanlig misforståelse: Et svart hull suger ikke til seg alt rundt seg.",
 scener=[
 ("apning", "Det svarte hullet med en glødende skive av gass. Kameraet går sakte rundt.", "Et svart hull", "Dette er et svart hull. Ikke noe lys kan slippe ut av det. Hvordan kan vi da se det?", "This is a black hole. No light can escape from it. So how can we see it?"),
 ("flukt", "En ball kastes opp fra jorda, så fra en tettere og tettere klode. Unnslipningsfarten telles oppover.", "Unnslipningsfarten", "For å slippe unna jorda trenger du en fart på elleve kilometer i sekundet. Presser vi massen sammen, øker farten du trenger.", "To escape from the Earth, you need a speed of eleven kilometers per second. If we squeeze the mass together, the speed you need goes up."),
 ("radius", "Jorda krymper til en liten kule ved siden av en mynt. Formelen for Schwarzschild-radien vises.", "Hvor lite må det bli?", "Til slutt trenger du lysfarten. For jorda skjer det når radien er ni millimeter. For sola er den tre kilometer. Dette er grensen vi kaller hendelseshorisonten.", "In the end, you need the speed of light. For the Earth, this happens when the radius is nine millimeters. For the Sun, it is three kilometers. This limit is called the event horizon."),
 ("suger", "Sola byttes ut med et svart hull. Jorda fortsetter i samme bane.", "Suger det til seg alt?", "Et svart hull er ingen støvsuger. Hvis sola ble byttet ut med et svart hull med samme masse, ville jorda fortsatt i den samme banen.", "A black hole is not a vacuum cleaner. If the Sun were replaced by a black hole with the same mass, the Earth would stay in the same orbit."),
 ("boyning", "Parallelle lysstråler kommer inn. Noen bøyes litt, noen går nesten rundt, og noen forsvinner.", "Lyset bøyes", "Men tett ved hullet er tidrommet kraftig krummet, og lyset følger krumningen. Stråler langt ute bøyes litt. Stråler som kommer for nær, forsvinner.", "But close to the hole, spacetime is strongly curved, and light follows the curve. Rays far out bend a little. Rays that come too close disappear."),
 ("ring", "Én stråle går i sirkel rundt hullet før den slipper unna.", "Lys i sirkel", "Ved halvannen ganger radien til horisonten kan lyset til og med gå i sirkel.", "At one and a half times the radius of the horizon, light can even travel in a circle."),
 ("skive", "Skiva sett nesten fra kanten. Strålene fra baksiden tegnes inn, over og under hullet.", "Vi ser baksiden", "Rundt hullet går det en skive av glødende gass. Skiva er flat, men lyset fra baksiden bøyes over og under hullet. Derfor ser vi baksiden også.", "Around the hole, there is a disk of glowing gas. The disk is flat, but light from the far side bends over and under the hole. So we see the far side too."),
 ("lys_side", "Kameraet går rundt skiva. Den siden der gassen kommer mot oss, er tydelig lysest.", "Den ene siden er lysest", "Gassen går rundt i enorm fart. Den siden som kommer mot oss, ser mye lysere ut.", "The gas moves around at enormous speed. The side that comes toward us looks much brighter."),
 ("tid", "To klokker: en langt unna og en nær horisonten. Den nærmeste går saktere.", "Tiden går saktere", "Også tiden blir påvirket. Mens en klokke langt unna går én time, går en klokke like utenfor hullet mye mindre.", "Time is affected too. While a clock far away ticks one hour, a clock just outside the hole ticks much less."),
 ("tall", "Klokka henger i ro ved halvannen ganger radien. Grafen for tiden tegnes.", "35 minutter", "En klokke som henger i ro ved halvannen ganger radien til horisonten, går bare 35 minutter i den timen.", "A clock hovering at one and a half times the radius of the horizon ticks only 35 minutes in that hour."),
 ("fall", "En romsonde faller mot hullet. Lyset fra den blir rødere og svakere, og den ser ut til å stoppe.", "Å falle inn", "Ser vi en sonde falle inn, går den saktere og saktere, og lyset fra den blir rødt og svakt. Vi ser den aldri krysse horisonten. Men sonden selv faller rett gjennom.", "If we watch a probe fall in, it goes slower and slower, and its light turns red and faint. We never see it cross the horizon. But the probe itself falls straight through."),
 ("bilde", "Hullet gjøres uskarpt, til det likner på bildet fra Event Horizon Telescope.", "Det første bildet", "I 2019 kom det første bildet av et svart hull. Vi ser ikke selve hullet. Vi ser skyggen det lager i lyset rundt.", "In 2019, the first image of a black hole was published. We do not see the hole itself. We see the shadow it makes in the light around it."),
 ("husk", "Det svarte hullet igjen, med stjernehimmelen forvrengt bak.", "Husk dette", "Et svart hull er masse som er presset så tett sammen at ikke engang lys slipper ut. Tett ved det bøyes lyset, og tiden går saktere.", "A black hole is mass squeezed so tightly that not even light can escape. Close to it, light bends, and time runs slower."),
 ]),
"intro": dict(
 tittel="Siste dråpe: introfilm", fag="Spillet", side="spill/siste-draape",
 sporsmal="",
 ide="Historien er den samme som i introen spillet har nå, med de samme skipene. Filmen fyller hele skjermen, har lite tale og må kunne hoppes over. Den slutter i bildet der det første brettet begynner. Talen er skrevet som en rolig stemme fra broa i Nordlys.",
 scener=[
 ("hjem", "Nordlys glir forbi kameraet med lys i alle vinduer. Månen ligger foran, og jorda er en liten, blå prikk.", "", "Nordlys er på vei hjem etter tre år i rommet.", "Nordlys is on its way home after three years in space."),
 ("stille", "Rolig bilde langs skroget. Vi ser navnet og nordlysstripa. Så begynner et varsellys å blinke.", "", "Alt er stille om bord. Nesten for stille.", "All is quiet on board. Almost too quiet."),
 ("treff", "En meteoritt slår gjennom skroget. Gnister og biter farer utover. Lyset i vinduene blafrer og slukner.", "", "Så treffer meteoritten.", "Then the meteorite hits."),
 ("lekkasje", "Drivstoffet fryser til gylne dråper som driver ut i mørket. Kameraet følger én av dem.", "", "Hullet er like stort som en garasjeport. Drivstoffet renner ut, dråpe for dråpe.", "The hole is as big as a garage door. The fuel is leaking out, drop by drop."),
 ("draapen", "Luka i buken åpner seg, og varmt lys strømmer ut. Dråpen senkes ned.", "", "Bare ett fartøy kan fly nå. Det er lite, og tanken er nesten tom. Vi kaller det Dråpen.", "Only one craft can fly now. It is small, and its tank is almost empty. We call it Dråpen."),
 ("pilot", "Dråpen kobler fra, svinger rundt og tenner motoren. Nordlys blir liten bak den.", "", "Det er du som er piloten.", "You are the pilot."),
 ("maanen", "Dråpen faller mot månen. Jorda står opp over horisonten. Tittelen kommer fram.", "", "På månen under oss ligger et gammelt lager. Land forsiktig. Hver dråpe teller.", "On the moon below us, there is an old depot. Land gently. Every drop counts."),
 ]),
"hjem": dict(
 tittel="Siste dråpe: Nordlys flyr", fag="Spillet", side="spill/siste-draape",
 sporsmal="",
 ide="Slutten på Fysikk 1-delen av Siste dråpe. Vises når Nordlys er reparert. Den tar igjen bildene fra introfilmen, men nå går alt den andre veien: Hullet lukkes, Dråpen kommer hjem, lyset og motoren kommer tilbake. Til slutt åpner den for Fysikk 2 med signalet fra Sørlys.",
 scener=[
 ("sveis", "Nært skroget: En astronaut sveiser den siste sømmen på titanplata. Gnistene driver rett ut, for ingenting trekker dem ned. Pila og ordet «hjem» er risset inn i plata.", "", "Plata fra Gruva dekker hele hullet. Nå sveises den siste sømmen.", "The plate from the mine covers the whole hole. Now the last seam is being welded."),
 ("lasta", "Dråpen stiger opp fra månen med to fulle drivstofftønner på siden. Luka i Nordlys lyser over den.", "", "Pumpa går, og tanken er på plass. Dråpen henter det siste drivstoffet fra lageret på månen.", "The pump is running, and the tank is in place. Dråpen brings the last fuel from the depot on the moon."),
 ("ombord", "Dråpen glir inn gjennom luka, og dørene lukker seg. Vinduene langs skroget tennes ett etter ett.", "", "Så er alle om bord.", "And then everyone is on board."),
 ("tenning", "Bak motorene. De hoster én gang, og en gang til. Så tenner de for fullt.", "", "Motoren har ikke gått siden meteoritten traff. Én gang til. Der!", "The engine has not run since the meteorite hit. One more time. There!"),
 ("flyr", "Nordlys akselererer forbi kameraet med lys i alle vinduer. Den nye plata skinner i sola. Tittelen «Nordlys flyr!» kommer fram.", "", "Nordlys flyr igjen. Det er din fortjeneste, pilot.", "Nordlys flies again. That is thanks to you, pilot."),
 ("natt", "Natt om bord. Bare broa er opplyst. En rød lampe på antenna blinker tre ganger.", "", "Men i natt fanget radioen opp noe svakt, langt der ute. Tre korte pip, og ett ord.", "But last night the radio picked up something faint, far out there. Three short beeps, and one word."),
 ("ordet", "Kameraet glir forbi Nordlys og ut mot mørket. Helt der ute blinker et lite, oransje lys. Så blir det svart.", "", "«Sørlys.»", "\"Sørlys.\""),
 ]),
"spillet": dict(
 start=dict(starten=1.0, pilot=.5, regn=.6, riktig=.6, kartet=.5, verdener=.5, ombord=.5, eget=.5, slutt=1.0),   # stille før og etter talen i hver scene
 pause=dict(starten=.8, pilot=1.2, regn=1.6, riktig=1.7, kartet=1.2, verdener=1.1, ombord=1.1, eget=1.2, slutt=3.4),
 tittel="Slik er Siste dråpe", fag="Spillet", side="laerer/siste-draape",
 sporsmal="",
 ide="Kort film som viser hele spillet, til lærersiden og til den første timen. Bildene er opptak fra spillet (bygg/blender/spillet_opptak.mjs), så filmen kan tas opp på nytt når spillet endres. Ingen svar på brettene vises.",
 scener=[
 ("starten", "Fra introfilmen: Meteoritten treffer Nordlys.", "", "Romskipet Nordlys er truffet av en meteoritt. Nesten alt drivstoffet er borte.", ""),
 ("pilot", "Et vanlig forsøk: Dråpen bremser for sent og krasjer.", "", "Du flyr Dråpen, det lille landingsfartøyet. Du kan prøve deg på følelsen, men det går ikke alltid så bra.", ""),
 ("regn", "Tida stanses. Pilene for fart og krefter vises.", "", "Trykk F, og tida står stille. Nå ser du kreftene, farten og massen. Regn ut når motoren må starte, og la skipet kjøre svaret ditt.", ""),
 ("riktig", "Skipet følger planen, lander mykt og får tre stjerner.", "", "Regner du riktig, stopper skipet akkurat ved bakken. Med lite drivstoff og kort tid får du tre stjerner.", ""),
 ("kartet", "Kartet ruller mot høyre, og nye verdener åpner seg.", "", "Stjernene åpner nye verdener. Krystallene bruker du på utstyr, som fallskjerm og smeltebrenner.", ""),
 ("verdener", "Seks korte klipp, ett fra hver verden.", "", "I gruva svinger lasta i et tau. På Stormplaneten blåser det. Du kobler moduler på en romstasjon, smelter deg gjennom is, svinger i magnetfelt og går i bane rundt en planet.", ""),
 ("ombord", "Skipet, krana og motorrommet.", "", "Delene du finner, skal om bord i Nordlys. Du løfter dem med krana, stiller inn motoren og undersøker prøver i laboratoriet.", ""),
 ("eget", "Brettbyggeren: Bakken dras, og en krystall flyttes.", "", "Du kan også bygge egne brett og utfordre vennene dine. Men du må klare brettet selv før du kan dele det.", ""),
 ("slutt", "Dråpen flyr forbi, og tittelen kommer fram.", "", "Klarer du å få Nordlys hjem? Bruk fysikken, og spar på hver dråpe.", ""),
 ]),
"sorlys": dict(
 tittel="Siste dråpe: sluttfilmen", fag="Spillet", side="spill/siste-draape",
 sporsmal="",
 ide="Slutten på historien i Siste dråpe. Vises når alle verdenene i Fysikk 2 er klare. Samme skip, stemme og stil som introfilmen.",
 scener=[
 ("moerkt", "Sørlys ligger mørkt og stille foran en planet med sørlys rundt polen.", "", "Etter stormen ligger Sørlys helt i mørket.", "After the storm, Sørlys lies in complete darkness."),
 ("tennes", "Kameraet følger skroget mens vinduene tennes ett etter ett. Til slutt lyser stripa og navnet kommer fram.", "", "Så kommer strømmen tilbake. Vindu etter vindu tennes.", "Then the power returns. Window after window lights up."),
 ("mote", "Nordlys glir inn ved siden av Sørlys.", "", "Nordlys legger seg ved siden av. Mannskapet på Sørlys har ikke sett et annet skip på fjorten år.", "Nordlys pulls up alongside. The crew of Sørlys has not seen another ship in fourteen years."),
 ("hender", "To astronauter svever mot hverandre mellom skipene, til hendene møtes.", "", "Ingen sier noe på en lang stund. Så snakker alle på én gang.", "No one says anything for a long while. Then everyone talks at once."),
 ("plata", "Kapteinen på Sørlys legger hånda på titanplata i skroget til Nordlys. Pila og ordet «hjem» er risset inn.", "", "Kapteinen kjenner igjen plata i skroget. «Den pila risset jeg inn. Jeg håpet at noen skulle følge den.»", "The captain recognises the plate in the hull. \"I carved that arrow. I hoped that someone would follow it.\""),
 ("avreise", "Motorene på begge skipene tennes. Dråpen flyr foran.", "", "Nå setter vi kursen hjem, to skip side om side. Dråpen flyr først.", "Now we set course for home, two ships side by side. Dråpen flies first."),
 ("hjemover", "Skipene blir små og flyr mot en liten, blå prikk. Tittelen kommer fram.", "", "Takk for turen, pilot.", "Thank you for the journey, pilot."),
 ]),
}
import manus_f1, manus_ekstra, manus_f2, manus_f3, manus_spill
FILMER.update(manus_f1.FILMER); FILMER.update(manus_ekstra.FILMER); FILMER.update(manus_f2.FILMER); FILMER.update(manus_f3.FILMER); FILMER.update(manus_spill.FILMER)   # filmene fra Fysikk 1 står i en egen fil
TEGN_PER_S = 16.3   # målt på den norske talen i spolefilmen
def lengde(film): return sum(len(s[3]) / TEGN_PER_S + (1.1 if film != "intro" else 2.6) for s in FILMER[film]["scener"])
if __name__ == "__main__":
    for f in FILMER: print(f, len(FILMER[f]["scener"]), "scener,", round(lengde(f)), "s,", sum(len(s[3]) for s in FILMER[f]["scener"]), "tegn")
