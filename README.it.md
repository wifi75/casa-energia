# Casa Energia

[English](README.md) · **Italiano**

**Autore: [Tiziano Cassone](https://github.com/wifi75)**

[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.3%2B-18BCF2?logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![Marketplace](https://img.shields.io/badge/Marketplace-integrazione%20personalizzata-41BDF5?logo=homeassistantcommunitystore&logoColor=white)](https://www.home-assistant.io/integrations/marketplace/)
[![JavaScript](https://img.shields.io/badge/Card-JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Python](https://img.shields.io/badge/Integrazione-Python-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![Licenza](https://img.shields.io/badge/Licenza-MIT-green)](LICENSE)
[![Controlli](https://github.com/wifi75/casa-energia/actions/workflows/validate.yml/badge.svg)](https://github.com/wifi75/casa-energia/actions/workflows/validate.yml)
[![Ultimo commit](https://img.shields.io/github/last-commit/wifi75/casa-energia?label=Ultimo%20commit)](https://github.com/wifi75/casa-energia/commits/main)
[![Segnalazioni](https://img.shields.io/github/issues/wifi75/casa-energia?label=Segnalazioni)](https://github.com/wifi75/casa-energia/issues)
[![Mantenuto](https://img.shields.io/badge/Mantenuto-s%C3%AC%20(2026)-brightgreen)](https://github.com/wifi75/casa-energia/commits/main)

Fotovoltaico, batterie, rete e consumi di casa in una card animata per Home Assistant, con una pagina di gestione per scegliere i sensori.

L'interfaccia è disponibile in **italiano, inglese, francese, tedesco e spagnolo**, secondo la lingua del profilo di Home Assistant.

| Casa 3D | Casa in sezione | Schema impianto |
|---|---|---|
| ![Casa 3D](docs/immagini/casa-3d.png) | ![Casa in sezione](docs/immagini/sezione.png) | ![Schema impianto](docs/immagini/schema.png) |

*Le immagini usano dati inventati.*

## Cosa fa

- Allarme facoltativo sul disegno: una sirena che mostra disinserito, inserito (rosso) e intrusione (rosso lampeggiante).
- Tre stili di disegno, scelti dal piccolo ingranaggio sulla card.
- Nella Casa 3D, tutti facoltativi e animati dai tuoi sensori: bollitore dell’acqua calda, fino a due climatizzatori, auto elettrica (sei colori) con la colonnina di ricarica.
- Un riquadro per **qualsiasi sensore** (potenza, temperatura, litri, porte…), raggruppati in sezioni con il titolo che vuoi.
- Interruttore acceso/spento facoltativo su ogni riquadro, con conferma.
- Spie personalizzate nella barra di stato; sezioni della card da nascondere e riordinare; nomi, icone e colori modificabili.
- Grafico dei consumi delle ultime 24 ore (curva, barre o striscia), spento finché non lo abiliti.
- **Tutti i sensori sono facoltativi**: quello che non configuri non compare.
- Pagina di gestione nel menu laterale, con ricerca delle entità e anteprima dal vivo.

![Pagina di gestione](docs/immagini/gestione.png)

## Card 1: i grafici che vuoi

Una seconda card (`custom:casa-energia-card1`) con soli grafici, uno sotto l'altro: consumi, prelievi, produzione, pompa di calore o qualsiasi sensore di potenza o energia. Per ognuno scegli nome, sensore, periodo (24 ore, 7 giorni, 30 giorni), colore e ordine, e puoi nasconderlo. Si configura in **Casa Energia → Card 1**; si aggiunge alla plancia con **Metti nella plancia**. I periodi di più giorni usano le statistiche di Home Assistant.

![Card 1](docs/immagini/card-1.png)

Nella pagina di gestione le voci **Novità** e **Cosa puoi fare** elencano i cambiamenti di ogni versione e tutte le funzioni.

## Installazione

Serve **Home Assistant 2026.3 o successivo**. Dalla **2026.11** HACS è integrato in Home Assistant con il nome **Marketplace**, quindi non c'è altro da installare (per le versioni precedenti vedi [più sotto](#home-assistant-precedente-alla-202611)).

Casa Energia **non è nel catalogo del Marketplace**: va aggiunta una volta dal suo collegamento GitHub. Per farlo Home Assistant chiede di **collegare un account GitHub** (basta quello gratuito).

### 1. Aggiungere il repository al Marketplace

Modo rapido:

[![Apri nel Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=wifi75&repository=casa-energia&category=integration)

Oppure a mano:

1. Apri **Impostazioni → Marketplace**.
2. In alto a destra scegli **Aggiungi dal collegamento**.
3. Se richiesto, **Collega GitHub**: continua, apri il collegamento GitHub mostrato e inserisci il codice.
4. **Collegamento GitHub:** `https://github.com/wifi75/casa-energia` — premi **Aggiungi**. Se chiede il **Tipo**, scegli **Integrazione**.

### 2. Installare e riavviare

1. Apri la pagina di **Casa Energia** nel Marketplace, premi **Installa**, controlla la versione e premi di nuovo **Installa**.
2. Riavvia Home Assistant quando richiesto (**Impostazioni → Sistema → Riavvia**).

### 3. Aggiungere l'integrazione

[![Aggiungi integrazione](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=casa_energia)

Oppure **Impostazioni → Dispositivi e servizi → Aggiungi integrazione**, poi cerca **Casa Energia**.

### 4. Scegliere i sensori

Apri **Casa Energia** nel menu laterale (solo amministratori), scegli i sensori e premi **Salva**.

### 5. Aggiungere la card

Nella pagina Casa Energia premi **Metti nella plancia**, scegli plancia e vista, poi **Aggiungi**. La card va in cima; le altre non vengono toccate e puoi annullare.

A mano, nella plancia: **Modifica → Aggiungi scheda → Casa Energia**. Oppure in YAML:

```yaml
type: custom:casa-energia-card
```

Non serve modificare `configuration.yaml`. Se la card non è nell'elenco, ricarica la pagina (Ctrl+F5) o riavvia l'app.

### Home Assistant precedente alla 2026.11

Il Marketplace integrato non c'è: installa [HACS](https://hacs.xyz/docs/use/), aprilo, scegli **⋮ → Archivi digitali personalizzati**, aggiungi lo stesso collegamento con tipo **Integrazione**, scaricala e riavvia. Poi continua dal punto 3.

### Senza Marketplace

Copia la cartella `custom_components/casa_energia` dentro la cartella `custom_components` della configurazione di Home Assistant, riavvia e continua dal punto 3.

### Aggiornamento e rimozione

- **Aggiornamento:** Home Assistant lo segnala in **Impostazioni → Aggiornamenti**; installalo e riavvia.
- **Rimozione:** togli la card, elimina l'integrazione in **Dispositivi e servizi**, poi disinstallala dalla sua pagina nel Marketplace (**⋮ → Disinstalla**) e riavvia.

## Quale sensore mettere

| Campo | Unità | Nota |
|---|---|---|
| Impianti solari, rete, consumo di casa, batterie in carica e scarica, grafico | **W o kW** | la potenza di adesso («potenza attiva»), **non** l'energia in kWh |
| Produzione di oggi (riquadro FV) | **kWh** | l'energia prodotta nella giornata, non la potenza |
| Rete prelevata / immessa oggi (facoltativi) | **kWh** | l'energia di oggi, non la potenza; compare sotto Rete con ↓ e ↑ |
| Grafici di Card 1 | **W, kW o kWh** | per 7 e 30 giorni il sensore deve avere le statistiche; per prelievi e produzione è più preciso quello in kWh |
| Carica delle batterie | **%** | |
| Tensione | **V** | |
| Capacità rimasta | **Ah, Wh o kWh** | |
| Riquadri | qualsiasi | si vede con la sua unità |

Nella pagina di gestione basta toccare un riquadro dell'anteprima per aprire le sue impostazioni. In ogni sezione, sotto **Scritte sulla card**, puoi cambiare i testi mostrati. I riquadri sopra il disegno sono trasparenti (il cursore in **Stile e grafico** rimette lo sfondo) e si trascinano col mouse nell'anteprima; sotto **Riquadri sul disegno** ne scegli dimensione e allineamento. La grandezza delle iconcine si regola in **Stile e grafico**.

## Segni dei sensori

| Sensore | Positivo quando |
|---|---|
| Potenza di rete | si preleva |
| Potenza batterie | si scarica |

Se i tuoi sono al contrario, attiva l'inversione nella pagina di gestione.

## Chi può fare cosa

La pagina di gestione è solo per gli amministratori. La configurazione salvata vale per tutti; le scelte di aspetto fatte da un utente non amministratore restano sul suo dispositivo.

## Sviluppo

```bash
npm test                 # calcoli e traduzioni
python3 -m http.server   # poi http://localhost:8000/tools/demo.html: card con dati inventati, senza Home Assistant
                         # (?vista=panel per la pagina di gestione, ?vista=card1 per Card 1, ?look=sezione o ?look=schema, ?lang=de)
python3 tools/estrai_grafica.py <percorso>/kronoterm-schedule-card.js   # rigenera frontend/art.js
```

## Autore, crediti e licenza

Casa Energia è di **Tiziano Cassone**. Licenza MIT. I disegni della casa derivano dalla card di [Kronoterm](LICENSE) (Frelih, Tiziano Cassone).
