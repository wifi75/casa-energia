# Casa Energia

**English** · [Italiano](README.it.md)

[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.3%2B-18BCF2?logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![HACS](https://img.shields.io/badge/HACS-custom%20integration-41BDF5?logo=homeassistantcommunitystore&logoColor=white)](https://hacs.xyz)
[![JavaScript](https://img.shields.io/badge/Card-JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Python](https://img.shields.io/badge/Integration-Python-3776AB?logo=python&logoColor=white)](https://www.python.org)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Checks](https://github.com/wifi75/casa-energia/actions/workflows/validate.yml/badge.svg)](https://github.com/wifi75/casa-energia/actions/workflows/validate.yml)
[![Last commit](https://img.shields.io/github/last-commit/wifi75/casa-energia?label=Last%20commit)](https://github.com/wifi75/casa-energia/commits/main)
[![Issues](https://img.shields.io/github/issues/wifi75/casa-energia?label=Issues)](https://github.com/wifi75/casa-energia/issues)
[![Maintained](https://img.shields.io/badge/Maintained-yes%20(2026)-brightgreen)](https://github.com/wifi75/casa-energia/commits/main)

Solar, batteries, grid and household usage in an animated card for Home Assistant, with a settings page where you pick your own sensors.

The interface is available in **English, Italian, French, German and Spanish**, following your Home Assistant profile language.

| 3D house | Cutaway house | System diagram |
|---|---|---|
| ![3D house](docs/immagini/en/3d-house.png) | ![Cutaway house](docs/immagini/en/cutaway.png) | ![System diagram](docs/immagini/en/diagram.png) |

*Screenshots use made-up data.*

## Features

- Three drawing styles, chosen from the palette button on the card.
- A tile for **any sensor** (power, temperature, litres, doors…), grouped into sections with the titles you like.
- Optional on/off switch on each tile, with confirmation.
- Custom indicators in the status bar; card sections can be hidden and reordered; names, icons and colours are editable.
- 24-hour usage chart (curve, bars or strip), off until you enable it.
- **Every sensor is optional**: what you do not configure does not appear.
- Settings page in the sidebar, with entity search and live preview.

![Settings page](docs/immagini/en/settings.png)

## Installation

You need **Home Assistant 2026.3 or later** and [HACS](https://hacs.xyz/docs/use/) already installed.

Casa Energia is **not in the default HACS list**, so you add it once as a custom repository.

### 1. Add the repository to HACS

The quick way:

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=wifi75&repository=casa-energia&category=integration)

Or by hand:

1. Open **HACS** in the sidebar.
2. Top right, open the **⋮** menu and choose **Custom repositories**.
3. Repository: `https://github.com/wifi75/casa-energia` — Type: **Integration** — press **Add**.

### 2. Download and restart

1. In HACS search for **Casa Energia**, open it and press **Download**.
2. Restart Home Assistant (**Settings → System → Restart**).

### 3. Add the integration

[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=casa_energia)

Or **Settings → Devices & services → Add integration**, then search for **Casa Energia**.

### 4. Choose your sensors

Open **Casa Energia** in the sidebar (administrators only), pick your sensors and press **Save**.

### 5. Add the card

In your dashboard: **Edit → Add card → Casa Energia**. Or in YAML:

```yaml
type: custom:casa-energia-card
```

No changes to `configuration.yaml` are needed. If the card is not listed, reload the page (Ctrl+F5) or restart the app.

### Without HACS

Copy the folder `custom_components/casa_energia` into the `custom_components` folder of your Home Assistant configuration, restart, then continue from step 3.

### Update and removal

- **Update:** open Casa Energia in HACS, download the new version and restart.
- **Removal:** remove the card, delete the integration in **Devices & services**, remove it from HACS and restart.

## Sensor signs

| Sensor | Positive when |
|---|---|
| Grid power | importing |
| Battery power | discharging |

If yours are the other way round, turn on the inversion in the settings page.

## Who can do what

The settings page is for administrators only. The saved configuration applies to everyone; appearance choices made by a non-administrator stay on their device.

## Development

```bash
npm test                 # calculations and translations
python3 -m http.server   # then http://localhost:8000/tools/demo.html: the card with made-up data, no Home Assistant
                         # (?vista=panel for the settings page, ?look=sezione or ?look=schema, ?lang=de)
python3 tools/estrai_grafica.py <path>/kronoterm-schedule-card.js   # regenerates frontend/art.js
```

## Credits and licence

MIT licence. The house drawings derive from the [Kronoterm](LICENSE) card (Frelih, Tiziano Cassone).
