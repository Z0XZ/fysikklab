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
| `feilmetoder.mjs` | Vanlige feil gir minst 5 % avvik (0 poeng), og godkjente alternative metoder gir full pott. Nye brett bør få sine typiske feil i tabellen her. |
| `spill-nettleser.mjs` | Hver spillside i Chrome: alle brettene i øvemodus (fasit fra løsningsforslaget skal gi treff), en konkurranserunde, lagring på topplisten og mobilbredde. |
| `oppdrag-nettleser.mjs` | Hvert oppdrag spilles to ganger med de samme tallene. Første gang med feil svar og løsninger (0 poeng), andre gang med riktige svar (100 poeng). |
| `filter-nettleser.mjs` | Fagfilteret på Simuleringer, spilloversikten og Oppdrag, og at fagvalget følger med mellom sidene. |
| `arsplan-nettleser.mjs` | Årsplanen: ukene og feriene i kalenderen, tilpasning (startuke, ferier, uker per tema), uke- og månedsvisning, elevlenken og at alle ressursene finnes. Prøver: låst vurdering og egne prøver skalerer temaene riktig, varsler ved ferie og for lite tid, pensum og lenken til «Lag prøve» med kapitlene krysset av. Lagrede planer mot `arsplan.sql` i PGlite: lagre, navn og meldinger, elevvisning uten nøkkel, redigeringslenke, sletting og at feil nøkkel avvises. Klokka står fast på 11.12.2026. |

Nye spillsider og oppdrag blir med av seg selv. Sidene finnes fra `data-baner` i `spill/*.html`, og oppdragene fra `js/spill/oppdrag.js`.

Når en test feiler, skriver den hva som er galt. Antallet trekninger kan endres med miljøvariabelen `ANTALL`, for eksempel `ANTALL=1000 node spill-sql.mjs`.
