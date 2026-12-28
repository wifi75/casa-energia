# Casa Energia

[English](README.md) · **Italiano**

[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.3%2B-18BCF2?logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![HACS](https://img.shields.io/badge/HACS-integrazione%20personalizzata-41BDF5?logo=homeassistantcommunitystore&logoColor=white)](https://hacs.xyz)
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

- Tre stili di disegno, scelti dal pulsante tavolozza sulla card.
- Un riquadro per **qualsiasi sensore** (potenza, temperatura, litri, porte…), raggruppati in sezioni con il titolo che vuoi.
- Interruttore acceso/spento facoltativo su ogni riquadro, con conferma.
- Spie personalizzate nella barra di stato; sezioni della card da nascondere e riordinare; nomi, icone e colori modificabili.
- Grafico dei consumi delle ultime 24 ore (curva, barre o striscia), spento finché non lo abiliti.
- **Tutti i sensori sono facoltativi**: quello che non configuri non compare.
- Pagina di gestione nel menu laterale, con ricerca delle entità e anteprima dal vivo.

![Pagina di gestione](docs/immagini/gestione.png)

## Installazione

Servono **Home Assistant 2026.3 o successivo** e [HACS](https://hacs.xyz/docs/use/) già installato.

Casa Energia **non è nell'elenco predefinito di HACS**: va aggiunta una volta come repository personalizzato.

### 1. Aggiungere il repository a HACS

Modo rapido:

[![Apri in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=wifi75&repository=casa-energia&category=integration)

Oppure a mano:

1. Apri **HACS** nel menu laterale.
2. In alto a destra apri il menu **⋮** e scegli **Archivi digitali personalizzati** (*Custom repositories*).
3. Archivio: `https://github.com/wifi75/casa-energia` — Tipo: **Integrazione** — premi **Aggiungi**.

### 2. Scaricare e riavviare

1. In HACS cerca **Casa Energia**, aprila e premi **Scarica**.
2. Riavvia Home Assistant (**Impostazioni → Sistema → Riavvia**).

### 3. Aggiungere l'integrazione

[![Aggiungi integrazione](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=casa_energia)

Oppure **Impostazioni → Dispositivi e servizi → Aggiungi integrazione**, poi cerca **Casa Energia**.

### 4. Scegliere i sensori

Apri **Casa Energia** nel menu laterale (solo amministratori), scegli i sensori e premi **Salva**.

### 5. Aggiungere la card

Nella plancia: **Modifica → Aggiungi scheda → Casa Energia**. Oppure in YAML:

```yaml
type: custom:casa-energia-card
```

Non serve modificare `configuration.yaml`. Se la card non è nell'elenco, ricarica la pagina (Ctrl+F5) o riavvia l'app.

### Senza HACS

Copia la cartella `custom_components/casa_energia` dentro la cartella `custom_components` della configurazione di Home Assistant, riavvia e continua dal punto 3.

### Aggiornamento e rimozione

- **Aggiornamento:** apri Casa Energia in HACS, scarica la nuova versione e riavvia.
- **Rimozione:** togli la card, elimina l'integrazione in **Dispositivi e servizi**, rimuovila da HACS e riavvia.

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
                         # (?vista=panel per la pagina di gestione, ?look=sezione o ?look=schema, ?lang=de)
python3 tools/estrai_grafica.py <percorso>/kronoterm-schedule-card.js   # rigenera frontend/art.js
```

## Crediti e licenza

Licenza MIT. I disegni della casa derivano dalla card di [Kronoterm](LICENSE) (Frelih, Tiziano Cassone).
