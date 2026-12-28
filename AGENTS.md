# Casa Energia

Integrazione per Home Assistant (dominio `casa_energia`): card animata con fotovoltaico, batterie, rete e consumi, più una pagina di gestione nel menu laterale. Si distribuisce dal repository pubblico `wifi75/casa-energia` con il Marketplace di Home Assistant (dalla 2026.11; prima era HACS). Le etichette dell'interfaccia citate nei README vanno controllate sulla versione corrente di Home Assistant.

## Struttura

| Percorso | Contenuto |
|---|---|
| `custom_components/casa_energia/` | Integrazione Python: registra card e pagina, salva la configurazione |
| `custom_components/casa_energia/frontend/model.js` | Configurazione e calcoli, senza DOM |
| `…/draw.js` | I tre disegni |
| `…/dashboard.js` | Aggiunge la card a una plancia |
| `…/casa-energia-card.js`, `…/casa-energia-panel.js` | Card e pagina di gestione |
| `…/charts.js` | Riquadri dei grafici e scorrimento col dito, comuni alle due card |
| `…/stats.js` | Barre per ore e giorni dalle statistiche di Home Assistant, senza DOM |
| `…/casa-energia-card1.js` | Card 1: solo grafici |
| `…/help.js` | Testi di «Novità» e «Cosa puoi fare» |
| `…/art.js` | **Generato**: non modificarlo a mano |
| `tools/` | Estrazione della grafica, prova in browser, sorgente dell'icona |
| `tests/` | Test dei calcoli |
| `privato/` | Configurazione personale e bozze: **mai nel repository** |

## Comandi

- Test: `npm test`
- Analisi Python: `ruff check custom_components tools`
- Prova senza Home Assistant: `python3 -m http.server`, poi `/tools/demo.html`
- Rigenerare `art.js`: `python3 tools/estrai_grafica.py <percorso>/kronoterm-schedule-card.js` (le modifiche alla grafica, come la scala della pompa di calore, stanno in questo script)
- Controlli HACS, hassfest e test: GitHub Actions a ogni push

## Regole del progetto

- A ogni versione si aggiornano le pagine «Novità» e «Cosa puoi fare» (`frontend/help.js`, `npm test` lo controlla), CHANGELOG e i due README.
- Autore: Tiziano Cassone (compare in README, descrizione del repository e note di release).
- Il Marketplace installa le release: ogni modifica da distribuire richiede versione in `manifest.json`, CHANGELOG, tag e release. Anche l'icona nella lista viene presa dall'ultima release.

- Interfaccia in italiano, inglese, francese, tedesco e spagnolo: ogni frase passa da `tr()` e sta in `frontend/i18n.js` (la chiave è la frase italiana); `npm test` segnala quelle senza traduzione.
- `README.md` in inglese e `README.it.md` in italiano: vanno aggiornati insieme. Il resto della documentazione è in italiano.
- Niente di fisso: ogni elemento è facoltativo e modificabile dall'utente.
- Nel repository solo dati inventati: nessun nome di sensore, indirizzo o immagine di un impianto reale.
- Prima di installare o aggiornare su un Home Assistant vero: copia di configurazione e plancia, poi conferma dell'utente.
