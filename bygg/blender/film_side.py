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
  om="Strålebanene, klokkene og bildene av hullet og skiva er regnet ut med den generelle relativitetsteorien for et svart hull som ikke roterer. Fargene på skiva er valgt for å gjøre bildet tydelig."))
def tid(t): return f"{int(t) // 60}:{int(t) % 60:02d}"
def del_(f):
    m, sc, v = SIDER[f], plan(f), round(varighet(f)); inn = " " * 10
    kap = "".join(f'<button class="knapp lys" type="button" data-tid="{s["fra"]:.2f}">{tid(s["fra"])} {m["kap"][s["navn"]]}</button>' for s in sc if s["navn"] in m["kap"])
    p = lambda k: "\n".join(f"              <p>{s[k]}</p>" for s in sc)
    return f"""{inn}<!-- film -->
          <h2 id="film">{m['tittel']}</h2>
          <p>{m['naar']} Filmen varer i {v // 60} minutter og {v % 60} sekunder, finnes med norsk eller engelsk tale og tekst, og kan også ses uten lyd.</p>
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
            s = f'script: {m["script"]}' if fra_kilde else f'  <script src="../js/{m["script"]}"></script>\n'; assert s in h, sti; h = h.replace(s, s + (",film.js" if fra_kilde else '  <script src="../js/film.js"></script>\n'), 1)
        if h != a: open(sti, "w", encoding="utf-8").write(h)
        print(os.path.relpath(sti, ROT), "endret" if h != a else "uendret")
