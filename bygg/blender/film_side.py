"""Skriver filmdelen på simuleringssidene (mellom <!-- film --> og <!-- /film -->) fra manus.py og tidsplanen.
Kjør på nytt når manuset eller lengden på talen er endret, og bygg så sidene:  python3 bygg/blender/film_side.py && python3 bygg/bygg.py"""
import os, re
from manus import FILMER
from film_plan import plan, varighet
ROT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SIDER = dict(
 partikkel=dict(tittel="Film: Hvorfor kan ikke magnetfeltet gi et proton større fart?", naar="Se filmen når du har gjettet og testet.", script="mbane.js",
  bilde="Animasjon av et proton som går i sirkel mellom to magnetpoler, med piler for farten, kraften og magnetfeltet.",
  kap=dict(apning="Spørsmålet", ro="Kraften", sving="Sirkelen", radius="Radien", kapplop="Kappløpet", skraa="Skruebanen", nordlys="Nordlyset", husk="Oppsummering"),
  om="Filmen går i sakte film og stanser tiden noen steder. Lengden på pilene er ikke i målestokk med banen, og skruebanen rundt feltlinjene til jorda er tegnet mye større enn i virkeligheten."),
 stjerne=dict(tittel="Film: Hvorfor dør de største stjernene først?", naar="Se filmen før du svarer på oppgavene om livet til stjernene, eller som oppsummering.", script="hrdiagram.js",
  bilde="Animasjon av livet til en stjerne, fra gassky til hvit dverg, nøytronstjerne eller svart hull.",
  kap=dict(apning="Spørsmålet", sky="Stjerna blir født", likevekt="Tautrekkingen", masse="Store stjerner", kjempe="Rød kjempe", dverg="Hvit dverg", jern="Jern", supernova="Supernova", husk="Oppsummering"),
  om="Farger, lag og størrelser er forenklet, og milliarder av år er presset sammen til to minutter. Fusjonen skjer i flere steg enn filmen viser."),
 hull=dict(tittel="Film: Hvordan kan vi se noe som ikke sender ut lys?", naar="Simuleringen over gjelder svake felt. Filmen viser hva som skjer med lyset tett ved et svart hull.", script="lysavboyning.js",
  bilde="Animasjon av et svart hull med en glødende skive av gass. Lyset fra baksiden av skiva bøyes over og under hullet.",
  kap=dict(apning="Spørsmålet", flukt="Unnslipningsfarten", suger="Støvsuger?", boyning="Lyset bøyes", skive="Skiva", tid="Tiden", fall="Å falle inn", bilde="Det første bildet", husk="Oppsummering"),
  om="Strålebanene, klokkene og bildene av hullet og skiva er regnet ut med den generelle relativitetsteorien for et svart hull som ikke roterer. Fargene på skiva er valgt for å gjøre bildet tydelig."),
 strom=dict(tittel="Film: Hvorfor lyser lampa med en gang når elektronene nesten står stille?", naar="Se filmen før du svarer på hva som skjer med strømmen i en lampe, eller som oppsummering.", script="kretsbygger.js",
  bilde="Animasjon av en krets med batteri, bryter og lampe, der elektronene i ledningen er synlige.",
  kap=dict(apning="Spørsmålet", inni="Inne i kobberet", drift="Driften", tall="Hvor fort?", kjede="Alle samtidig", glo="Glødetråden", brukes="Brukes strømmen opp?", energi="Energien", retning="Retningen", husk="Oppsummering"),
  om="Elektronene og atomene er tegnet mye større enn de er, og driften er vist mye raskere enn i virkeligheten."),
 drivhus=dict(tittel="Film: Er drivhusgassene et lokk som speiler varmen tilbake?", naar="Se filmen når du har prøvd simuleringen.", script="drivhusfoton.js",
  bilde="Animasjon av jorda med synlig lys inn og infrarød stråling ut gjennom lufta.",
  kap=dict(apning="Spørsmålet", sol="Sollyset", infra="Bakken stråler", luft="Lufta", molekyl="Karbondioksid", alle="Ikke et speil", balanse="Balansen", hoyde="Høyt oppe", mer="Mer CO₂", ozon="Ozonlaget", husk="Oppsummering"),
  om="Fotoner og molekyler er tegnet mye større enn de er, og lufta er tegnet som ett lag. I virkeligheten blir strålingen tatt opp og sendt ut mange ganger på veien ut."),
 motkraft=dict(tittel="Film: Hvordan kan noe bevege seg når kraft og motkraft er like store?", naar="Se filmen når du har gjettet og testet.", script="rekyl.js",
  bilde="Animasjon av en astronaut som dytter på en satellitt, med like lange kraftpiler hver sin vei.",
  kap=dict(apning="Spørsmålet", dytt="To krefter", masse="Ulik masse", rakett="Raketten", bok="Boka på bordet", nei="En vanlig felle", par1="Motkraften på bordet", par2="Motkraften på jorda", bil="Bilen", husk="Oppsummering"),
  om="Pila har samme farge som gjenstanden den virker på. Boka, bordet og jorda er ikke tegnet i samme målestokk."),
 varmepumpe=dict(tittel="Film: Hvordan kan iskald luft varme opp et hus?", naar="Se filmen før du begynner å regne, eller som oppsummering.", script="varmepumpe.js",
  bilde="Animasjon av kretsen i en varmepumpe, med fordamper, kompressor, kondensator og ventil.",
  kap=dict(apning="Spørsmålet", kald="Kald luft", krets="Kretsen", fordamper="Fordamperen", kompressor="Kompressoren", kondensator="Kondensatoren", ventil="Ventilen", regnskap="Energiregnskapet", cop="Effektfaktoren", kulde="Kaldere ute", husk="Oppsummering"),
  om="Kretsen er forenklet, og temperaturene og trykkene er typiske verdier. Effektfaktoren når det blir kaldere, er regnet ut med samme modell som i simuleringen."),
 spekter=dict(tittel="Film: Hvordan kan vi vite hva stjernene er laget av?", naar="Se filmen når du har sett på spektrene i simuleringen.", script="spektre.js",
  bilde="Animasjon av hvitt lys som går gjennom et prisme og blir til et spekter.",
  kap=dict(apning="Spørsmålet", prisme="Alle fargene", gass="Linjespekteret", atom="Energinivåene", hopp="Hoppet", farger="Fargene", finger="Fingeravtrykket", opptak="Opptak", stjerne="Mørke linjer", helium="Helium", husk="Oppsummering"),
  om="Atomet er tegnet med Bohrs modell, og avstandene er ikke i målestokk. Spredningen i prismet er tegnet større enn den er."),
 masse=dict(tittel="Film: Hvor blir massen av når kjerner smelter sammen eller deles?", naar="Se filmen før du regner på massesvinn, eller som oppsummering.", script="bindingsenergi.js",
  bilde="Animasjon av en urankjerne som deler seg i to mindre kjerner og nøytroner.",
  kap=dict(apning="Spørsmålet", vekt="Vekta", svinn="Massesvinnet", emc="E = mc²", binding="Bindingsenergien", kurve="Kurven", fusjon="Fusjon", fisjon="Fisjon", kjede="Kjedereaksjonen", sammen="Sammenlikning", sola="Sola", husk="Oppsummering"),
  om="Utslaget på skålvekta er sterkt overdrevet, for forskjellen er bare 0,75 prosent. Kurven bruker målte verdier for bindingsenergien."),
 halvering=dict(tittel="Film: Hvordan kan rene tilfeldigheter gi en helt jevn kurve?", naar="Se filmen når du har prøvd simuleringen med både få og mange kjerner.", script="henfall.js",
  bilde="Animasjon av terninger som kastes. De som viser seks, lyser oransje og blir tatt ut.",
  kap=dict(apning="Spørsmålet", kjerne="Én kjerne", terning="Terningene", mange="Halveringstiden", igjen="Halvparten av resten", kurve="Kurven", faa="Få kjerner", ulike="Ulike stoffer", klokke="Karbon-14", husk="Oppsummering"),
  om="Henfallene er trukket tilfeldig av en datamaskin, så tallene treffer ikke forventningen helt. Kjernene er tegnet mye større enn de er."),
 vektlos=dict(tittel="Film: Hvorfor svever astronautene når tyngdekraften fortsatt virker?", naar="Se filmen før du regner på banefarten, eller som oppsummering.", script="satellitt.js",
  bilde="Animasjon av en astronaut som svever ved siden av en romstasjon, med jorda under.",
  kap=dict(apning="Spørsmålet", tyngde="Tyngdekraften", heis="Heisen", kanon="Newtons kanon", bane="I bane", stasjon="Romstasjonen", sammen="Alt faller sammen", kraft="Bare én kraft", uten="Uten tyngdekraft", husk="Oppsummering"),
  om="Kulebanene er regnet ut med Newtons gravitasjonslov uten luftmotstand. Høyden til romstasjonen er i målestokk i scenen med de to pilene, men ikke i de andre. Fjellet er tegnet over 80 ganger så høyt som Mount Everest."),
 foto=dict(tittel="Film: Hvorfor virker svakt blått lys når sterkt rødt lys ikke gjør det?", naar="Se filmen når du har gjettet og testet.", script="fotoelektrisk.js",
  bilde="Animasjon av blått lys som treffer en metallplate og slår løs elektroner.",
  kap=dict(apning="Spørsmålet", bolge="Mer lys", foton="Fotonene", grop="Gropa", rodt="Rødt foton", blaatt="Blått foton", flere="Sterkere lys", frekvens="Høyere frekvens", graf="Grafen", husk="Oppsummering"),
  om="Metallet i filmen er cesium. Elektronene er tegnet med den største farten de kan få, men i virkeligheten mister mange av dem energi på vei ut av metallet."),
 samtidig=dict(tittel="Film: Hvorfor er vi ikke enige om hva som skjer samtidig?", naar="Se filmen når du har gjettet og prøvd simuleringen i begge systemene.", script="samtidighet.js",
  bilde="Animasjon av et tog på en perrong om natten. Lyset fra to lyn brer seg mot P på perrongen og T i toget.",
  kap=dict(apning="Spørsmålet", regel="Lysfarten", perrong="Sett fra perrongen", moter="T ser det fremste først", innvending="Er det bare lyset?", tog="Sett fra toget", tall="Hvor stor forskjell?", rett="Hvem har rett?", enige="Det alle er enige om", aarsak="Årsak og virkning", hverdag="Til vanlig", husk="Oppsummering"),
  om="Tallene er de samme som i simuleringen med farten 0,60c. Lyset er vist ekstremt sakte, og figurene er tegnet mye større enn toget skulle tilsi."),
 spalte=dict(tittel="Film: Hvordan kan ett og ett elektron lage et bølgemønster?", naar="Se filmen når du har gjettet og testet.", script="dobbeltspalte.js",
  bilde="Animasjon av en elektronkanon som skyter elektroner mot en vegg med to spalter. Treffene på skjermen danner striper.",
  kap=dict(apning="Spørsmålet", kuler="Kuler", bolger="Bølger", ett="Ett elektron", mange="Mange elektroner", alene="Alltid alene", sjanse="Sannsynlighet", maal="Når vi måler veien", spor="Et spor er nok", lengde="Bølgelengden", stor="Klinkekuler", husk="Oppsummering"),
  om="Spaltene, bølgelengden og mønsteret er tegnet mye større enn de er. Treffene er trukket tilfeldig etter samme bølgemodell som i simuleringen."),
 utover=dict(tittel="Film: Hva er det som skyver deg utover i en sving?", naar="Se filmen når du har gjettet og testet, eller som innledning.", script="sirkel.js",
  bilde="Animasjon av en åpen bil som svinger brått til venstre, mens den som sitter i passasjersetet, blir presset mot døra.",
  kap=dict(apning="Spørsmålet", ovenfra="Sett ovenfra", doera="Døra skyver innover", snor="Kule i snor", kutt="Snora ryker", formel="Dobbel fart", navn="Ikke en egen kraft", dosert="Når veien heller", loop="Loopen", topp="Farten avgjør", husk="Oppsummering"),
  om="Bevegelsen går i sakte film noen steder. Pilene viser retningen og forholdet mellom kreftene, og månen og jorda er ikke i målestokk."),
 gps=dict(tittel="Film: Hvorfor må mobilen din kunne relativitetsteori?", naar="Se filmen før du begynner å regne, eller som oppsummering.", script="gps.js",
  bilde="Animasjon av satellitter som sender signaler til en mobil på bakken.",
  kap=dict(apning="Spørsmålet", signal="Klokker i rommet", flere="Flere satellitter", mikro="Ett mikrosekund", fart="Farten", hoyde="Høyden", sum="Høyden vinner", feil="Etter ett døgn", rette="Stilt på forhånd", husk="Oppsummering"),
  om="Satellittene og klokkene er tegnet mye større enn de er, og signalene er vist ekstremt sakte. Tallene er de samme som i simuleringen."),
 ekvivalens=dict(tittel="Film: Kan du merke forskjell på å stå på jorda og å være i en rakett?", naar="Se filmen når du har gjettet og testet.", script="ekvivalens.js",
  bilde="Animasjon av en person i et lukket rom uten vinduer som slipper en ball.",
  kap=dict(apning="Spørsmålet", jorda="På jorda", rakett="I en rakett", utenfra="Sett utenfra", likt="Helt likt", fall="Fritt fall", lys="Et glimt av lys", bue="En bue", jordlys="Lys på jorda", liten="Målt ved sola", husk="Oppsummering"),
  om="Avbøyningen av lyset er tegnet ekstremt mye større enn den er. Raketten, sola og månen er ikke i målestokk."),
 energi=dict(tittel="Film: Hvor blir energien av når vogna stopper?", naar="Se filmen når du har prøvd simuleringen med friksjon.", script="berg-og-dal.js",
  bilde="Animasjon av en vogn som triller fram og tilbake i en dal, med stolper for energien.",
  kap=dict(apning="Spørsmålet", ned="Fra høyde til fart", sum="Uten friksjon", topp="Høyeste topp", friksjon="Med friksjon", varme="Varmekameraet", atomer="Atomene", tall="Hvor mye?", tilbake="Hvorfor ikke tilbake?", kvalitet="Energikvalitet", husk="Oppsummering"),
  om="Fargene i varmekameraet og vibrasjonene i metallet er sterkt overdrevet, og atomene er tegnet mye større enn de er."))
def tid(t): return f"{int(t) // 60}:{int(t) % 60:02d}"
def del_(f):
    m, sc, v = SIDER[f], plan(f), round(varighet(f)); inn = " " * 10
    kap = "".join(f'<button class="knapp lys" type="button" data-tid="{s["fra"]:.2f}">{tid(s["fra"])} {m["kap"][s["navn"]]}</button>' for s in sc if s["navn"] in m["kap"])
    p = lambda k: "\n".join(f"              <p>{s[k]}</p>" for s in sc)
    return f"""{inn}<!-- film -->
          <h2 id="film">{m['tittel']}</h2>
          <p>{m['naar']} Filmen varer i {v // 60} {'minutt' if v // 60 == 1 else 'minutter'} og {v % 60} sekunder, finnes med norsk eller engelsk tale og tekst, og kan også ses uten lyd.</p>
          <figure class="sim film">
            <div class="film-spraak" role="group" aria-label="Språk i filmen"><span>Språk:</span><button class="knapp" type="button" data-film="no" aria-pressed="true">Norsk</button><button class="knapp lys" type="button" data-film="en" aria-pressed="false" lang="en">English</button></div>
            <video controls playsinline preload="none" width="1920" height="1080" poster="../film/{f}.webp" aria-label="{m['bilde']}">
              <source src="../film/{f}.mp4" data-no="../film/{f}.mp4" data-en="../film/{f}-en.mp4" type="video/mp4">
            </video>
            <div class="film-kapitler" role="group" aria-label="Hopp til en del av filmen">{kap}</div>
            <figcaption class="sim-hint">{m['om']} Animasjonen er laget i Blender, og stemmen er datagenerert (ElevenLabs på norsk, Kokoro på engelsk).</figcaption>
          </figure>
          <details class="film-tekst">
            <summary>Les hele teksten i filmen</summary>
            <div data-film-tekst="no">
{p('no')}
            </div>
            <div data-film-tekst="en" lang="en" hidden>
{p('en')}
            </div>
          </details>
          <!-- /film -->
"""
if __name__ == "__main__":
    # Noen av sidene bygges fra bygg/kilder/ (uten innrykk og med skriptene i hodet), og andre er skrevet direkte
    for f, m in SIDER.items():
        kilde = os.path.join(ROT, "bygg/kilder", FILMER[f]["side"] + ".html"); fra_kilde = os.path.exists(kilde); sti = kilde if fra_kilde else os.path.join(ROT, FILMER[f]["side"] + ".html")
        a = h = open(sti, encoding="utf-8").read(); inn = "  " if fra_kilde else " " * 10; d = "".join((l[8:] if fra_kilde else l) for l in del_(f).splitlines(True))
        if "<!-- film -->" in h: h = re.sub(r" *<!-- film -->.*?<!-- /film -->\n", lambda _: d, h, flags=re.S)
        else:
            foer = next(x for x in (inn + '<aside class="spill-tips"', inn + '<details class="fasit">') if x in h); i = h.index(foer); h = h[:i] + d + "\n" + h[i:]
        if "film.js" not in h:
            s = re.search(rf'^script: .*{re.escape(m["script"])}$', h, re.M)[0] if fra_kilde else f'  <script src="../js/{m["script"]}"></script>\n'; assert s in h, sti; h = h.replace(s, s + (",film.js" if fra_kilde else '  <script src="../js/film.js"></script>\n'), 1)
        if h != a: open(sti, "w", encoding="utf-8").write(h)
        print(os.path.relpath(sti, ROT), "endret" if h != a else "uendret")
