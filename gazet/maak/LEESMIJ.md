# Een editie van De Gazet schrijven

De Gazet is een kort dagblad met een einde: twaalf bladzijden, dan is het uit. Maandag tot vrijdag een dageditie, zaterdag de weekendeditie (die ligt er ook zondag nog).

## Werkwijze
1. Zoek het nieuws van de laatste 24 uur en lees elk artikel dat je gebruikt zelf na (WebSearch, WebFetch). Schrijf nooit iets dat niet in de bron staat.
2. Schrijf `klad.json` (formaat hieronder).
3. `python3 maak.py klad.json jjjj-mm-dd` maakt de puzzels en kijkt alles na. Staat er NIET KLAAR, verbeter dan wat het zegt en draai opnieuw. Bij KLAAR krijg je het bestand en de sha256.
4. Lees de editie nog één keer na: kloppen namen, cijfers en links, en past elke kop bij zijn stuk?

## Bronnen
Goed leesbaar: nos.nl (nos.nl/nieuws/laatste), rtv.be/regio/mechelen (Mechelen), brusselstimes.com (België), euronews.com, scientias.nl (wetenschap), indeleiderstrui.nl en sporza.be (sport). Titels van VRT NWS via WebSearch. Weigert een site automatisch lezen, dan sla je ze over: nooit eromheen werken. Weer: api.met.no (locationforecast, Mechelen 51.03, 4.48) of api.open-meteo.com, voor de volgende dag.

## Schrijven
- Nederlands van Vlaanderen, gewone woorden, korte zinnen, actief. Eigen samenvatting, geen zinnen overnemen; een citaat is hoogstens één zin en staat letterlijk zo in de bron.
- Zeg wie iets beweert. Bij twijfel: "volgens". Bron over een bron: noem beide.
- Koppen zeggen wat er gebeurde, zijn hoogstens 60 tekens, zonder punt en zonder lokkertjes.
- Geen gedachtestreepjes, geen html, geen links in de tekst. Geen namen van gewone mensen bij misdrijven of ongevallen.
- Stukken die groot staan: 4 tot 6 alinea's, 600 tot 1400 tekens. Kleine stukken: 1 tot 3 alinea's.
- Mix: ook goed nieuws, niet enkel ellende. Zelfde onderwerp niet twee keer in één krant, behalve voorpagina en zijn eigen blad.

## Foto's
Bij zo goed als elk stuk een foto: neem het adres van de hoofdfoto van het artikel zelf (og:image of de foto op de pagina), met fotograaf zoals de bron hem noemt en een korte omschrijving. Enkel deze hosts laden in de app: images.cdn.nos.nl, api.brusselstimes.com, images.euronews.com, www.rtv.be, scientias.nl, r.testifier.nl. Bij rtv.be neem je het adres met /styles/article_full_xs/ en ?itok=. Een archiefbeeld noem je archief. Nooit een foto downloaden, kopiëren of zelf maken. Geen foto te vinden: laat `foto` weg en geef een groot stuk een `beeld` (tafel haven woud garage cross sterren hindernis circus olifant kaarsen kerk berg pan), enkel als die tekening past.

## Formaat
```
{ "naam": "De Gazet", "datum": "wo 30 dec", "lang": "Woensdag 30 december 2026", "nr": "Nr. 2", "slot": "Dat was het nieuws. Tot morgen.",
  "weer": { "plek": "Mechelen", "graden": "9 tot 10°", "kort": "regen", "bron": "MET Norway", "url": "https://www.met.no/", "tekst": "…", "regen": [mm per uur, 18 getallen], "van": 5 },
  "stukken": { "id": { "rubriek": "België", "kop": "…", "bron": "NOS", "url": "https://…", "foto": ["https://…", "fotograaf", "omschrijving", "50% 35%"], "tekst": ["alinea", "alinea"] } },
  "kort": [["Eén zin nieuws", "NOS", "https://…"], drie of vier],
  "uit": [["Brussel", "wat en tot wanneer", "https://…"], vier of vijf],
  "puzzels": { "woord": ["MECHELEN", … 20 tot 28 woorden uit het nieuws, A-Z, 4 tot 11 letters, liefst ook enkele van 4 en 5], "kruis": { "TOLKIEN": "Schreef The Hobbit", … 18 tot 24 woorden van 2 tot 9 letters } },
  "bladen": [["Voorpagina", ["a", "b", "c"]], …] }
```
- `foto` mag een vierde waarde hebben: welk deel van de foto in beeld blijft (gezicht bovenaan: "50% 15%").
- Een stuk mag `cijfers` hebben: `{ "titel": "…", "rijen": [["België", 25, "25%"], …] }`, met cijfers uit de bron.
- `nr`: elke editie één hoger dan de vorige. Nr. 1 was dinsdag 29 december 2026; zondag is er geen krant.

**Dageditie**, 12 bladen in deze volgorde: Voorpagina (3 stukken) · Net binnen (5 stukken met `"uur": "8u08"` of een dag als "ma", soort "net") · België (3) · Mechelen (3) · Wereld (3) · Natuur (1, soort "kort", met `kort`) · Wetenschap (2) · Cultuur (2) · Sport (2) · Puzzels ([], "woord") · Puzzels ([], "sudoku") · Morgen (1 rustig stuk, met `weer`).

**Weekendeditie** (zaterdag): `"weekend": true`, `datum` "2 en 3 jan", `lang` "2 en 3 januari 2027", `slot` "Dat was het weekend. Tot maandag.", geen `weer` nodig. Bladen: Voorpagina (het grote verhaal + 2) · Verhaal (datzelfde grote verhaal, 6 tot 9 alinea's) · Mechelen (3) · Thuis (2) · Erfgoed (2) · Buiten (1) · Goed nieuws (1) · Uit (1, soort "uit", met `uit`: enkel wat dat weekend echt open is, nagekeken) · Keuken (1, soort "recept": stuk met `nodig` en `stappen`, voor 2 of 4 personen, passend bij het seizoen) · Puzzels "woord" · Puzzels "kruis" · Puzzels "sudoku". Een blad mag een andere naam krijgen als het nieuws daarom vraagt.
