# Stato del progetto

## Stato attuale

- **Aggiornato:** 2026-12-28, versione 0.1.26 (commit locale, non ancora pubblicata), branch `main`
- **Fatto per ultimo:** Casa 3D rifatta (0.1.23); scelta del colore dell’unità esterna e tubi dal fianco (0.1.24); tolti i cavi sopra i pannelli (0.1.25). Sull’impianto di casa attivati bollitore e temperatura dell’acqua calda
- **In uso:** installata sul Home Assistant di casa (almeno 0.1.23), Card 1 aggiunta alla plancia
- **In corso:** niente di aperto nel codice
- **Prossimo passo:** guardare a video la Casa 3D nuova (bollitore, clima, colonnina, pannelli) e correggere ciò che non torna
- **Da verificare o in attesa:**
  - due unità esterne clima con un solo misuratore: resta un solo climatizzatore (proposta aperta l’opzione «Due unità» che girano insieme)
  - resa dei grafici sull'impianto vero (le statistiche a 7 giorni rispondono; i 30 giorni non sono stati provati)
  - scorrimento col dito su un telefono vero (provato solo in browser simulato)
  - proposta aperta: il messaggio «Nessuna statistica per questo sensore» dovrebbe dire quale sensore e cosa scegliere
- **Per ripartire:** `npm test`; `python3 -m http.server` e `/tools/demo.html` (`?vista=panel`, `?vista=card1`)

## Più avanti

- Far rileggere le traduzioni francese, tedesca e spagnola a chi parla la lingua.
- Richiesta di inserimento nel catalogo del Marketplace.
