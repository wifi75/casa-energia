# Changelog

## 0.1.34 - 2027-01-02

- Corretto: la pompa di calore risultava in funzione per il solo consumo del circolatore. Se il sensore della funzione dice standby, spento o disattivata, è ferma.

## 0.1.33 - 2026-12-29

- Corretto: all’apertura le scritte dei riquadri si spostavano di lato prima di fermarsi.

## 0.1.32 - 2026-12-29

- Corretto: gli elenchi delle entità restavano aperti uno sopra l’altro.

## 0.1.31 - 2026-12-29

- Iconcine dei riquadri regolabili una per una (mostra sì/no e grandezza) sotto **Riquadri sul disegno**; tolto il cursore generale.

## 0.1.30 - 2026-12-29

- Grandezza delle iconcine nei riquadri regolabile in «Stile e grafico» (50–200%).
- Righe dei riquadri più vicine.

## 0.1.29 - 2026-12-29

- La configurazione non si può più sovrascrivere da una pagina rimasta indietro: il salvataggio viene rifiutato e la pagina va ricaricata. Chi salva via websocket deve mandare `rev`, ricevuto da `casa_energia/subscribe`.

## 0.1.28 - 2026-12-29

- Casa 3D: traliccio ridisegnato più lontano dalla casa, più piccolo e con i bracci orizzontali.

## 0.1.27 - 2026-12-29

- Sotto **Rete** (Casa 3D e Sezione) i kWh di oggi, ↓ prelevati e ↑ immessi, con due sensori facoltativi nella pagina **Rete e casa**.

## 0.1.26 - 2026-12-29

- Casa 3D: lente animata che distingue riscaldamento e acqua calda.
- Casa 3D: traliccio in prospettiva dietro la pompa di calore; valori delle batterie accanto alle batterie (se il riquadro non è stato spostato a mano).
- Casa 3D: tolto il secondo serbatoio sulla porta quando c'è il bollitore.
- Sezione: unità esterna più piccola, traliccio in prospettiva più indietro.
- Le linee animate scorrono senza scatti.

## 0.1.25 - 2026-12-28

- Nella Casa 3D tolto il percorso dei cavi sopra i pannelli, che sembrava una griglia: resta la discesa dalla gronda al quadro.

## 0.1.24 - 2026-12-28

- Colore a scelta per l'unità esterna della pompa di calore (pagina **Pompa di calore**).
- Nella Casa 3D i tubi entrano dal fianco sinistro dell'unità esterna, non più davanti alla griglia.
- Il cartellino «in carica» non copre più la potenza della colonnina.

## 0.1.23 - 2026-12-28

- **Casa 3D** rifatta: disegno più grande nella stessa card, tetto pieno di pannelli, pompa di calore girata al bordo del pavimento, batteria appoggiata al muro (senza la vetrata).
- Nuovi elementi, tutti facoltativi e animati: **bollitore** in casa (pagina **Pompa di calore**), fino a due **climatizzatori** (i riquadri di tipo Climatizzatore), **colonnina** di ricarica con la potenza.
- Auto più realistica, con il colore a scelta (pagina **Auto**) e il cartellino «in carica».

## 0.1.22 - 2026-12-28

- I riquadri sul disegno sono trasparenti; il cursore **Trasparenza dei riquadri sul disegno** (pagina **Stile e grafico**) va da sfondo pieno a sole scritte. Nell'anteprima il bordo compare passando col mouse.
- Di notte la luna sale e si riempie, fino a piena a metà notte.
- Nella casa 3D il cavo del traliccio entra in basso nel muro e non finisce più sotto la sirena.

## 0.1.21 - 2026-12-28

- Allarme facoltativo sul disegno (pagina **Allarme**): sirena spenta, rossa se inserito, rossa lampeggiante in caso di intrusione; solo visualizzazione.
- Nello schema l'ingranaggio sta in basso a destra e non copre più il riquadro di casa.

## 0.1.20 - 2026-12-28

- La Card 1 senza grafici attivi non compare più sulla plancia; resta visibile nell'anteprima e mentre modifichi la plancia.

## 0.1.19 - 2026-12-28

- Titolo, orologio e icona in alto spenti di partenza (si riaccendono da **Stile e grafico**): la card è più bassa e il disegno sale.
- Il pulsante dell'aspetto è un piccolo ingranaggio in basso al centro del disegno.

## 0.1.18 - 2026-12-28

- Lo sfondo dei riquadri sul disegno non sparisce più quando la card si aggiorna mentre non è visibile.

## 0.1.17 - 2026-12-28

- Un riquadro trascinato verso destra resta dove lo lasci, invece di tornare indietro.

## 0.1.16 - 2026-12-28

- Immagini del README aggiornate con i riquadri nuovi.

## 0.1.15 - 2026-12-28

- Nell'anteprima la croce di spostamento compare su tutto il riquadro, scritte comprese.
- I riquadri seguono il mouse anche se i valori cambiano mentre li trascini.
- Riquadri sul disegno, compreso quello in alto: larghezza fissa e stretta, misurata sul valore più lungo possibile; non si muovono quando i valori cambiano.

## 0.1.14 - 2026-12-28

- Sotto le caselle sensore vuote è scritto quale sensore si sta già usando.
- Lo sfondo scuro dei riquadri sul disegno segue le scritte, con bordi ridotti.

## 0.1.13 - 2026-12-28

- Immagini del README aggiornate, con la Card 1.

## 0.1.12 - 2026-12-28

- Nuova card **Card 1**: grafici a scelta uno sotto l'altro (24 ore, 7 o 30 giorni), con nome, sensore, colore e ordine.
- Riquadro FV: potenza di adesso e produzione di oggi in kWh, senza la barra gialla.
- Pagine **Novità** e **Cosa puoi fare** nella gestione.

## 0.1.11 - 2026-12-28

- Sul grafico ci si muove col dito o col mouse: si leggono valore e ora di ogni punto.
- Il picco mostra solo il valore.
- Secondo grafico facoltativo, in un riquadro separato (senza sensore mostra i prelievi dalla rete).

## 0.1.10 - 2026-12-28

- Dopo un aggiornamento non serve più svuotare la cache del browser: ogni versione ha il suo indirizzo.

## 0.1.9 - 2026-12-28

- Tavolozza più leggibile: card oscurata dietro e un riquadro per ogni gruppo di scelte.

## 0.1.8 - 2026-12-28

- Il titolo del grafico si può cambiare.

## 0.1.7 - 2026-12-28

- Casa 3D: con una sola batteria l'armadio è stretto, con una colonna sola.

## 0.1.6 - 2026-12-28

- Corretta la scritta del pulsante **Gestisci sensori** nel riquadro della tavolozza.
- Casa 3D: armadio batterie più grande del 15%.

## 0.1.5 - 2026-12-28

- I riquadri sul disegno hanno misure fisse: non si allargano e non si stringono quando cambiano i valori.

## 0.1.4 - 2026-12-28

- Casa 3D: al posto delle due torrette un armadio batterie piccolo, con 10 tacche per banco, percentuale e tacca che lampeggia in carica o in scarica.
- Percentuale batteria: dal BMS, con 100% a fine carica (tensione e corrente, soglie modificabili), oppure calcolata dalla tensione.

## 0.1.3 - 2026-12-28

- Toccando un riquadro nell'anteprima si apre la sua sezione, con il campo selezionato.
- Le scritte della card (spie, stati, titoli) si possono cambiare dalla pagina di gestione.
- Il testo dei riquadri dei valori si può allineare a sinistra, al centro o a destra.
- I riquadri sopra il disegno si trascinano nell'anteprima (la posizione si salva al rilascio) e si possono ingrandire o rimpicciolire.
- **Metti nella plancia** permette di scegliere la colonna.

## 0.1.2 - 2026-12-28

- Ogni campo dice quale unità serve; l'elenco mostra solo i sensori adatti e avvisa se quello scelto non va bene.
- Un sensore di energia (kWh) non viene più letto come potenza.

## 0.1.1 - 2026-12-28

- Pulsante **Metti nella plancia** nella pagina di gestione: aggiunge la card in cima alla vista scelta, con possibilità di annullare.
- Le miniature degli stili usano un impianto di esempio finché non ci sono sensori configurati.

## 0.1.0 - 2026-12-28

Prima versione. Autore: Tiziano Cassone.

- card con tre stili e pagina di gestione;
- interfaccia in italiano, inglese, francese, tedesco e spagnolo;
- pagina del repository in inglese e in italiano, con la guida all'installazione;
- riquadri per qualsiasi sensore, in sezioni con titolo libero; carichi comandabili;
- spie personalizzate, sezioni nascondibili e riordinabili;
- grafico 24 ore, spento finché non lo si abilita.
