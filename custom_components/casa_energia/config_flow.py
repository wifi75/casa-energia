"""Aggiunta dell'integrazione: nessun dato da inserire, i sensori si scelgono nella pagina di gestione."""
from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import DOMAIN, NAME


class CasaEnergiaConfigFlow(ConfigFlow, domain=DOMAIN):
    """Una sola istanza."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is None:
            return self.async_show_form(step_id="user")
        return self.async_create_entry(title=NAME, data={})
