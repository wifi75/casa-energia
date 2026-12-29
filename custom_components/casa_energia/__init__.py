"""Casa Energia: card energia, pagina di gestione e configurazione condivisa."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from uuid import uuid4

import voluptuous as vol
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import (
    async_dispatcher_connect,
    async_dispatcher_send,
)
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType

from .const import (
    DOMAIN,
    MAX_CONFIG_BYTES,
    NAME,
    PANEL_PATH,
    SIGNAL_UPDATED,
    STATIC_URL,
    STORAGE_KEY,
    STORAGE_VERSION,
)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """File della card, comandi websocket e archivio: una volta sola."""
    data = hass.data.setdefault(DOMAIN, {})
    data["store"] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
    data["config"] = await data["store"].async_load() or {}
    # Cambia a ogni salvataggio e a ogni avvio: chi salva deve dire da quale versione è partito.
    data["rev"] = uuid4().hex
    # La versione sta nel percorso: dopo un aggiornamento cambiano gli indirizzi di tutti i
    # moduli, anche di quelli importati fra loro, e il browser non riusa le copie vecchie.
    # L'indirizzo senza versione resta per le pagine aperte prima dell'aggiornamento.
    manifest = Path(__file__).parent / "manifest.json"
    text = await hass.async_add_executor_job(manifest.read_text, "utf-8")
    data["base"] = f"{STATIC_URL}/{json.loads(text)['version']}"
    frontend_dir = str(Path(__file__).parent / "frontend")
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(data["base"], frontend_dir, False),
            StaticPathConfig(STATIC_URL, frontend_dir, False),
        ]
    )
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_save)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Carica la card in tutte le plance e aggiunge la pagina di gestione."""
    base = hass.data[DOMAIN]["base"]
    card_url = f"{base}/casa-energia-card.js"
    frontend.add_extra_js_url(hass, card_url)
    hass.data[DOMAIN]["card_url"] = card_url
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_PATH,
        webcomponent_name="casa-energia-panel",
        module_url=f"{base}/casa-energia-panel.js",
        sidebar_title=NAME,
        sidebar_icon="mdi:home-lightning-bolt",
        require_admin=True,
        config={},
    )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Toglie pagina e card; la configurazione salvata resta."""
    frontend.async_remove_panel(hass, PANEL_PATH)
    if url := hass.data[DOMAIN].pop("card_url", None):
        frontend.remove_extra_js_url(hass, url)
    return True


@websocket_api.websocket_command({vol.Required("type"): "casa_energia/subscribe"})
@callback
def ws_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Manda la configurazione subito e a ogni salvataggio (lettura per tutti gli utenti)."""

    @callback
    def push() -> None:
        connection.send_message(
            websocket_api.event_message(
                msg["id"], {"config": hass.data[DOMAIN]["config"], "rev": hass.data[DOMAIN]["rev"]}
            )
        )

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATED, push)
    connection.send_result(msg["id"])
    push()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "casa_energia/save",
        vol.Required("config"): dict,
        vol.Optional("rev"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_save(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Salva la configurazione (solo amministratori) e avvisa le card aperte."""
    if len(json.dumps(msg["config"])) > MAX_CONFIG_BYTES:
        connection.send_error(msg["id"], "too_large", "Configuration too large")
        return
    # Una pagina rimasta indietro (o con il programma vecchio, che non manda "rev") cancellerebbe
    # le modifiche fatte nel frattempo: si rifiuta invece di salvare.
    if msg.get("rev") != hass.data[DOMAIN]["rev"]:
        connection.send_error(
            msg["id"], "stale", "Pagina non aggiornata: ricaricala. Out-of-date page: reload it."
        )
        return
    rev = hass.data[DOMAIN]["rev"] = uuid4().hex
    hass.data[DOMAIN]["config"] = msg["config"]
    await hass.data[DOMAIN]["store"].async_save(msg["config"])
    async_dispatcher_send(hass, SIGNAL_UPDATED)
    connection.send_result(msg["id"], {"rev": rev})
