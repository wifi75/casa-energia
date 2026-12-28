# Casa Energia

[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.3%2B-18BCF2?logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![HACS](https://img.shields.io/badge/HACS-integrazione%20personalizzata-41BDF5?logo=homeassistantcommunitystore&logoColor=white)](https://hacs.xyz)
[![JavaScript](https://img.shields.io/badge/Card-JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Python](https://img.shields.io/badge/Integrazione-Python-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![Licenza](https://img.shields.io/badge/Licenza-MIT-green)](LICENSE)
[![Controlli](https://github.com/wifi75/casa-energia/actions/workflows/validate.yml/badge.svg)](https://github.com/wifi75/casa-energia/actions/workflows/validate.yml)
[![Ultimo commit](https://img.shields.io/github/last-commit/wifi75/casa-energia)](https://github.com/wifi75/casa-energia/commits/main)
[![Segnalazioni](https://img.shields.io/github/issues/wifi75/casa-energia)](https://github.com/wifi75/casa-energia/issues)
[![Mantenuto](https://img.shields.io/badge/Mantenuto-s%C3%AC%20(2026)-brightgreen)](https://github.com/wifi75/casa-energia/commits/main)

Fotovoltaico, batterie, rete e consumi di casa in una card animata per Home Assistant, con una pagina di gestione per scegliere i sensori.

*English: an animated Home Assistant card for solar, battery, grid and household loads, with a sidebar settings page. The interface is currently in Italian only.*

| Casa 3D | Casa in sezione | Schema impianto |
|---|---|---|
| ![Casa 3D](docs/immagini/casa-3d.png) | ![Casa in sezione](docs/immagini/sezione.png) | ![Schema impianto](docs/immagini/schema.png) |

*Le immagini usano dati inventati.*

## Cosa fa

- Tre stili di disegno, scelti dal pulsante tavolozza sulla card.
- Grafico dei consumi delle ultime 24 ore (curva, barre o striscia), spento finché non lo abiliti.
- Riquadri per **qualsiasi sensore** (potenza, temperatura, litri, porte…), raggruppati in sezioni con il titolo che vuoi.
- Nomi, icone e colori modificabili; spie personalizzate nella barra di stato; sezioni della card da nascondere e riordinare.
- Carichi e prese con consumo e, se indichi un interruttore, acceso/spento con conferma.
- **Tutti i sensori sono facoltativi**: quello che non configuri non compare.
- Pagina di gestione nel menu laterale, con ricerca delle entità e anteprima dal vivo.

![Pagina di gestione](docs/immagini/gestione.png)

## Installazione

Richiede Home Assistant 2026.3 o successivo.

1. In HACS apri il menu, **Archivi digitali personalizzati**, incolla l'indirizzo di questo repository e scegli **Integrazione**.
2. Scarica **Casa Energia** e riavvia Home Assistant.
3. In **Impostazioni → Dispositivi e servizi → Aggiungi integrazione** cerca **Casa Energia**.
4. Apri **Casa Energia** nel menu laterale, scegli i sensori e premi **Salva**.
5. Nella plancia aggiungi la card **Casa Energia**:

```yaml
type: custom:casa-energia-card
```

Non serve modificare `configuration.yaml`.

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
npm test                 # calcoli
python3 -m http.server   # poi http://localhost:8000/tools/demo.html: card con dati inventati, senza Home Assistant
                         # (?vista=panel per la pagina di gestione, ?look=sezione o ?look=schema)
python3 tools/estrai_grafica.py <percorso>/kronoterm-schedule-card.js   # rigenera frontend/art.js
```

## Crediti e licenza

Licenza MIT. I disegni della casa derivano dalla card di [Kronoterm](LICENSE) (Frelih, Tiziano Cassone).
