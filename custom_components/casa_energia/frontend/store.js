/* Configurazione condivisa, salvata in Home Assistant dall'integrazione. Le card si aggiornano da sole quando cambia. */
import { normalizeConfig } from "./model.js";

const state = { config: null, error: "", listeners: new Set(), started: false };
const tell = () => state.listeners.forEach((fn) => fn(state.config, state.error));

export function watchConfig(hass, fn) {
  state.listeners.add(fn);
  if (state.config || state.error) fn(state.config, state.error);
  if (!state.started && hass && hass.connection) {
    state.started = true;
    hass.connection
      .subscribeMessage((msg) => { state.config = normalizeConfig(msg.config); state.error = ""; tell(); }, { type: "casa_energia/subscribe" })
      .catch((e) => { state.started = false; state.error = (e && e.message) || "integrazione non disponibile"; tell(); });
  }
  return () => state.listeners.delete(fn);
}

export const saveConfig = (hass, config) => hass.callWS({ type: "casa_energia/save", config });
