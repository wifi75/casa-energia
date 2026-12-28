# Stato del progetto

## Stato attuale

- **Aggiornato:** 2026-12-28, versione 0.1.23 (commit locale, non ancora pubblicata; l’utente vuole vederla prima), branch `main`
- **Fatto per ultimo:** Casa 3D rifatta (casa.js) con bollitore, climatizzatori, colonnina, auto a colori, tetto pieno; prima: riquadri sul disegno trasparenti con cursore, luna che sale e diventa piena, cavo del traliccio lontano dalla sirena; prima: allarme facoltativo sul disegno (sirena a tre stati, pagina Allarme) e ingranaggio libero nello schema; prima: la Card 1 senza grafici attivi non compare sulla plancia; prima: intestazione spenta di partenza e ingranaggio sotto il disegno; prima: riquadri sul disegno a larghezza fissa e stretta, corretti croce e trascinamento; prima: sfondo dei riquadri adattato alle scritte, indicazione del sensore usato sotto le caselle vuote; prima: nuova card «Card 1» (grafici a scelta, 24 ore / 7 / 30 giorni), riquadro FV con la produzione di oggi, scorrimento col dito sui grafici, secondo grafico nella card principale, pagine «Novità» e «Cosa puoi fare», immagini del README
- **In uso:** installata sul Home Assistant di casa (almeno 0.1.12), Card 1 aggiunta alla plancia; nessun errore nel registro
- **In corso:** niente di aperto nel codice
- **Prossimo passo:** guardare a video il riquadro FV e i quattro grafici della Card 1 sulla plancia e correggere ciò che non torna
- **Da verificare o in attesa:**
  - resa dei grafici sull'impianto vero (le statistiche a 7 giorni rispondono; i 30 giorni non sono stati provati)
  - scorrimento col dito su un telefono vero (provato solo in browser simulato)
  - proposta aperta: il messaggio «Nessuna statistica per questo sensore» dovrebbe dire quale sensore e cosa scegliere
- **Per ripartire:** `npm test`; `python3 -m http.server` e `/tools/demo.html` (`?vista=panel`, `?vista=card1`)

## Più avanti

- Far rileggere le traduzioni francese, tedesca e spagnola a chi parla la lingua.
- Richiesta di inserimento nel catalogo del Marketplace.
