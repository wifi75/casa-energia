# Casa Energia

**English** · [Italiano](README.it.md)

**Author: [Tiziano Cassone](https://github.com/wifi75)**

[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.3%2B-18BCF2?logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![Marketplace](https://img.shields.io/badge/Marketplace-custom%20integration-41BDF5?logo=homeassistantcommunitystore&logoColor=white)](https://www.home-assistant.io/integrations/marketplace/)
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

- Optional alarm on the drawing: a siren that shows disarmed, armed (red) and intrusion (flashing red).
- Three drawing styles, chosen from the small gear on the card.
- In the 3D house, all optional and animated by your sensors: indoor hot water tank, up to two air conditioners, electric car (six colours) with its charging post.
- A tile for **any sensor** (power, temperature, litres, doors…), grouped into sections with the titles you like.
- Optional on/off switch on each tile, with confirmation.
- Custom indicators in the status bar; card sections can be hidden and reordered; names, icons and colours are editable.
- 24-hour usage chart (curve, bars or strip), off until you enable it.
- **Every sensor is optional**: what you do not configure does not appear.
- Settings page in the sidebar, with entity search and live preview.

![Settings page](docs/immagini/en/settings.png)

## Card 1: the charts you want

A second card (`custom:casa-energia-card1`) with charts only, one below the other: consumption, grid import, production, heat pump or any power or energy sensor. Each one has its own name, sensor, period (24 hours, 7 days, 30 days), colour and order, and can be hidden. Set it up in **Casa Energia → Card 1**; add it to a dashboard with **Put on dashboard**. Multi-day periods use Home Assistant statistics.

![Card 1](docs/immagini/en/card-1.png)

In the management page, **What's new** and **What you can do** list the changes of each version and every feature.

## Installation

You need **Home Assistant 2026.3 or later**. From **2026.11** HACS is built into Home Assistant as the **Marketplace**, so there is nothing else to install (on older versions, see [below](#home-assistant-older-than-202611)).

Casa Energia is **not in the Marketplace catalog**, so you add it once from its GitHub link. For this Home Assistant asks you to **connect a GitHub account** (a free one is enough).

### 1. Add the repository to the Marketplace

The quick way:

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=wifi75&repository=casa-energia&category=integration)

Or by hand:

1. Open **Settings → Marketplace**.
2. Top right, select **Add from link**.
3. If asked, connect GitHub: select **Continue**, open the GitHub link shown and enter the code.
4. **GitHub link:** `https://github.com/wifi75/casa-energia` — press **Add**. If it asks for the type, choose **Integration**.

### 2. Install and restart

1. Open the **Casa Energia** page in the Marketplace, select **Install**, check the version and select **Install** again.
2. Restart Home Assistant when asked (**Settings → System → Restart**).

### 3. Add the integration

[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=casa_energia)

Or **Settings → Devices & services → Add integration**, then search for **Casa Energia**.

### 4. Choose your sensors

Open **Casa Energia** in the sidebar (administrators only), pick your sensors and press **Save**.

### 5. Add the card

On the Casa Energia page press **Add to dashboard**, choose dashboard and view, then **Add**. The card goes to the top; other cards are not touched and you can undo.

By hand, in your dashboard: **Edit → Add card → Casa Energia**. Or in YAML:

```yaml
type: custom:casa-energia-card
```

No changes to `configuration.yaml` are needed. If the card is not listed, reload the page (Ctrl+F5) or restart the app.

### Home Assistant older than 2026.11

There is no built-in Marketplace: install [HACS](https://hacs.xyz/docs/use/), open it, choose **⋮ → Custom repositories**, add the same link with type **Integration**, download it and restart. Then continue from step 3.

### Without the Marketplace

Copy the folder `custom_components/casa_energia` into the `custom_components` folder of your Home Assistant configuration, restart, then continue from step 3.

### Update and removal

- **Update:** Home Assistant shows it under **Settings → Updates**; install it and restart.
- **Removal:** remove the card, delete the integration in **Devices & services**, then uninstall it from its Marketplace page (**⋮ → Uninstall**) and restart.

## Which sensor goes where

| Field | Unit | Note |
|---|---|---|
| Solar arrays, grid, home usage, battery charging and discharging, chart | **W or kW** | current power («active power»), **not** energy in kWh |
| Today's production (PV box) | **kWh** | energy produced today, not power |
| Grid imported / exported today (optional) | **kWh** | today's energy, not power; shown under Grid as ↓ and ↑ |
| Card 1 charts | **W, kW or kWh** | 7 and 30 days need sensor statistics; for grid import and production a kWh sensor is more accurate |
| Battery charge | **%** | |
| Voltage | **V** | |
| Remaining capacity | **Ah, Wh or kWh** | |
| Tiles | any | shown with its own unit |

On the settings page, tap any box in the preview to open its settings. Under **Texts on the card** in each section you can change the wording shown. Boxes on the drawing are transparent (a slider under **Style and chart** brings the background back) and can be dragged in the preview; **Boxes on the drawing** sets their size and alignment. The size of the small icons is set under **Style and chart**.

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
                         # (?vista=panel for the settings page, ?vista=card1 for Card 1, ?look=sezione or ?look=schema, ?lang=de)
python3 tools/estrai_grafica.py <path>/kronoterm-schedule-card.js   # regenerates frontend/art.js
```

## Author, credits and licence

Casa Energia is created by **Tiziano Cassone**. MIT licence. The house drawings derive from the [Kronoterm](LICENSE) card (Frelih, Tiziano Cassone).
