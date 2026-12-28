# Setter inn boksen «Prøv deg i et spill» på sider som handler om det samme som et fysikkspill.
# Brukes av bygg.py (genererte sider) og indeks.py (alle sider, også håndskrevne).
# Boksen settes inn rett før det første løsningsforslaget (<details class="fasit">), og en gammel boks byttes ut,
# så det holder å endre tabellene under når et spill eller en side kommer til.
import re

SPILL = {
    "treff1": ("spill/treff-maalet?bane=f1", "Treff målet", "Regn ut det som skal til for at ballen eller vogna treffer målet."),
    "treff2": ("spill/treff-maalet?bane=f2", "Treff målet: kast", "Regn ut startfarten eller vinkelen som gir fulltreff."),
    "felt": ("spill/feltlabyrinten", "Feltlabyrinten", "Still inn spenningen eller magnetfeltet slik at partikkelen kommer gjennom spalten."),
    "bane": ("spill/rett-i-bane", "Rett i bane", "Regn ut farten, høyden eller massen som gir riktig bane."),
    "dal1": ("spill/berg-og-dalbane?bane=dal1", "Berg-og-dal-banen", "Design banen med energibevaring og friksjon."),
    "dal2": ("spill/berg-og-dalbane?bane=dal2", "Berg-og-dal-banen: sirkelbevegelse", "Dimensjoner loopen, dumpa og den doserte svingen."),
    "heisen": ("spill/oppdrag?oppdrag=heisen", "Oppdrag: Heisen som stoppet", "Du sitter fast i en heis og må regne deg ut med Newtons lover."),
    "strom": ("spill/la-det-bli-lys", "La det bli lys", "Regn ut motstanden, effekten eller lengden som får kretsen til å virke."),
    "varme": ("spill/perfekt-temperatur", "Perfekt temperatur", "Regn ut hvor mye varmtvann, is eller gass som trengs, og treff måltemperaturen."),
    "vintertur": ("spill/oppdrag?oppdrag=vintertur", "Oppdrag: Vintertur", "Smelt snø på fjellet, og finn ut om gassen holder hele turen."),
    "spektrum": ("spill/spektrallampa", "Spektrallampa", "Regn ut bølgelengden når elektronet hopper, og treff linja i spektrometeret."),
    "fusjon": ("spill/stjerneovnen", "Stjerneovnen", "Regn ut energien fra fusjon med massedefekt og E = mc²."),
    "straling": ("spill/gullhaarplaneten", "Gullhårplaneten", "Finn temperaturen til stjerner og planeter, og plasser planeten der flytende vann er mulig."),
    "nyplanet": ("spill/oppdrag?oppdrag=nyplanet", "Oppdrag: Den nye planeten", "Fra stjernas spekter til temperaturen på bakken: kan det finnes flytende vann?"),
    "stjernasliv": ("spill/oppdrag?oppdrag=stjernasliv", "Oppdrag: Stjernas liv", "Hvor mye hydrogen bruker stjerna, og hvor lenge lever den?"),
}

SIDER = {
    "sim/bevegelsesgrafer.html": ["treff1"], "sim/bremselengde.html": ["treff1"], "sim/fritt-fall.html": ["treff1"],
    "opplegg/repetisjon-bevegelse.html": ["treff1"],
    "sim/skratt-kast.html": ["treff2"], "opplegg/repetisjon-mekanikk-2.html": ["treff2", "dal2"],
    "sim/avboyning.html": ["felt"], "sim/elektrisk-felt.html": ["felt"], "sim/e-over-m.html": ["felt"], "sim/fartsvelger.html": ["felt"],
    "sim/magnetfelt-bane.html": ["felt"], "sim/syklotron.html": ["felt"], "opplegg/repetisjon-felt.html": ["felt"],
    "sim/satellittbaner.html": ["bane"], "sim/unnslipningsfart.html": ["bane"], "opplegg/repetisjon-gravitasjon.html": ["bane"],
    "sim/berg-og-dal.html": ["dal1"], "sim/to-baner.html": ["dal1"], "sim/pendel-pinne.html": ["dal1"], "opplegg/repetisjon-energi.html": ["dal1"],
    "sim/loddrett-sirkel.html": ["dal2"], "sim/dosert-sving.html": ["dal2"], "sim/sirkelbevegelse.html": ["dal2"],
    "sim/heis.html": ["heisen"], "opplegg/repetisjon-krefter.html": ["heisen"],
    "sim/kretsbygger.html": ["strom"], "sim/resistans.html": ["strom"], "sim/polspenning.html": ["strom"],
    "sim/oppvarmingskurve.html": ["varme", "vintertur"], "sim/partikkelmodell.html": ["varme"],
    "sim/bohr-spekter.html": ["spektrum"], "sim/fotoelektrisk.html": ["spektrum"],
    "sim/bindingsenergi.html": ["fusjon", "stjernasliv"], "sim/hr-diagram.html": ["straling", "stjernasliv"],
    "sim/svart-legeme.html": ["straling", "nyplanet"], "sim/energibalanse.html": ["straling", "nyplanet"],
}

GAMMEL = re.compile(r'[ \t]*<aside class="spill-tips".*?</aside>\n', re.S)

def sett_inn(s, sti):
    """sti er stien fra rota, for eksempel sim/heis.html."""
    s = GAMMEL.sub("", s)
    spill = SIDER.get(sti)
    if not spill: return s
    m = re.search(r'^([ \t]*)<details class="fasit">', s, re.M)
    if not m: return s
    inn, opp = m.group(1), "../" * sti.count("/")
    linjer = "".join(f'{inn}  <p><a href="{opp}{SPILL[k][0]}">{SPILL[k][1]}</a>: {SPILL[k][2]}</p>\n' for k in spill)
    boks = f'{inn}<aside class="spill-tips" aria-label="Fysikkspill">\n{inn}  <p class="spill-tips-tittel">Prøv deg i et spill</p>\n{linjer}{inn}</aside>\n'
    return s[:m.start()] + boks + s[m.start():]
