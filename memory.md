# Stato del progetto

## Stato attuale

- **Aggiornato:** 2027-01-02, versione 0.1.34 rilasciata, branch `main`
- **Fatto per ultimo:** traliccio della Casa 3D più in fondo (0.1.28); salvataggio protetto dalle pagine rimaste indietro (0.1.29); iconcine dei riquadri regolabili una per una e righe più vicine (0.1.30-0.1.31); elenchi delle entità che si richiudono (0.1.32); scritte dei riquadri subito al loro posto (0.1.33); il solo circolatore non accende più la pompa di calore (0.1.34)
- **In uso:** sul Home Assistant di casa risulta installata la 0.1.31 (letta il 2026-12-29), con Card 1 sulla plancia
- **In corso:** niente di aperto nel codice
- **Prossimo passo:** installare la 0.1.34 e controllare sull’impianto vero che le scritte non si spostino all’apertura, che gli elenchi si chiudano e che la pompa di calore resti ferma col solo circolatore
- **Da verificare o in attesa:**
  - due unità esterne clima con un solo misuratore: resta un solo climatizzatore (proposta aperta l’opzione «Due unità» che girano insieme)
  - resa dei grafici sull'impianto vero (le statistiche a 7 giorni rispondono; i 30 giorni non sono stati provati)
  - scorrimento col dito su un telefono vero (provato solo in browser simulato)
  - proposta aperta: il messaggio «Nessuna statistica per questo sensore» dovrebbe dire quale sensore e cosa scegliere
- **Per ripartire:** `npm test`; `python3 -m http.server` e `/tools/demo.html` (`?vista=panel`, `?vista=card1`)

## Più avanti

- Far rileggere le traduzioni francese, tedesca e spagnola a chi parla la lingua.
- Richiesta di inserimento nel catalogo del Marketplace.
