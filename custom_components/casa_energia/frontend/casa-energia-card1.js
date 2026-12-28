/* Card 1: solo grafici, uno sotto l'altro, scelti dall'utente nella pagina Casa Energia. */
import { BASE_STYLE, esc } from "./art.js";
import { normalizeConfig } from "./model.js";
import { chartBox, listenCharts, CHART_CSS } from "./charts.js";
import { tr, setLang, langOf } from "./i18n.js";
import { watchConfig } from "./store.js";

const CSS = `${CHART_CSS}
h2{margin:0;padding:14px 16px 2px;font-size:16px;font-weight:500}
.gr{cursor:default}:host([preview]) .gr{cursor:pointer}
.none.all{padding:32px 24px;font-size:13px}`;

class CasaEnergiaCard1 extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._draft = null;
    this.connectedWhileHidden = true; // da nascosta resta collegata, così ricompare quando torna un grafico
    listenCharts(this);
    this.shadowRoot.addEventListener("click", (e) => {
      const box = e.composedPath().find((n) => n instanceof Element && n.matches(".gr"));
      if (box && this.hasAttribute("preview")) this.dispatchEvent(new CustomEvent("casa-energia-go", { detail: { page: "card1", id: box.dataset.id, field: box.dataset.field }, bubbles: true, composed: true }));
    });
  }

  static getStubConfig() { return {}; }
  setConfig(config) { this._yaml = config || {}; }
  getCardSize() { return 2 + 3 * ((this._config && this._config.card1.charts.length) || 1); }

  set draft(config) { this.toggleAttribute("preview", !!config); this._draft = config ? normalizeConfig(config) : null; this._render(true); }

  /* Home Assistant lo accende quando modifichi la plancia */
  set preview(on) { this._editing = !!on; this._render(true); }
  get preview() { return !!this._editing; }

  set hass(hass) {
    this._hass = hass;
    const lang = setLang(langOf(hass));
    if (lang !== this._lang) { this._lang = lang; this._html = null; this._use = null; }
    if (!this._unwatch) this._unwatch = watchConfig(hass, (config, error) => { this._config = config; this._error = error; this._render(true); });
    if (!this._html) this._render();
  }

  connectedCallback() {
    this._timer = setInterval(() => { if (!this.shadowRoot.querySelector(".c-on")) this._render(true); }, 30000);
    if (this._hass && !this._unwatch) this.hass = this._hass;
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    if (this._unwatch) this._unwatch();
    this._unwatch = null;
  }

  _render() {
    if (!this._hass) return;
    const c = this._draft || this._config;
    let body;
    if (!c) body = `<p class="none all">${this._error ? `Casa Energia: ${esc(tr(this._error))}` : tr("Carico la configurazione…")}</p>`;
    else {
      const width = Math.max(260, Math.min(600, this.offsetWidth || 420)) - 22;
      const charts = c.card1.charts.filter((x) => x.show);
      const boxes = charts.map((x, n) => chartBox(this, {
        id: x.entity, title: x.name, period: x.period, style: x.style, color: x.color, flip: x.invert, width, small: true,
        page: "card1", field: `card1.charts.${c.card1.charts.indexOf(x)}.name`,
      }, n).replace('data-id=""', `data-id="${esc(x.id)}"`)).join("");
      body = `${c.card1.title ? `<h2>${esc(c.card1.title)}</h2>` : ""}${boxes ? `<div class="two">${boxes}</div>` : `<p class="none all">${tr("Aggiungi i grafici dalla pagina Casa Energia, sezione Card 1.")}</p>`}`;
    }
    /* senza grafici sulla plancia non occupa posto; in anteprima e in modifica resta, per poterla riempire o togliere */
    const empty = !!c && !c.card1.charts.some((x) => x.show) && !this._editing && !this.hasAttribute("preview");
    if (empty !== this.hidden) {
      this.hidden = empty;
      this.style.display = empty ? "none" : "";
      this.dispatchEvent(new CustomEvent("card-visibility-changed", { detail: { value: !empty }, bubbles: true, composed: true }));
    }
    if (body === this._html) return;
    this._html = body;
    this.shadowRoot.innerHTML = `<style>${BASE_STYLE}${CSS}</style><ha-card>${body}</ha-card>`;
  }
}

if (!customElements.get("casa-energia-card1")) {
  customElements.define("casa-energia-card1", CasaEnergiaCard1);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "casa-energia-card1", name: "Casa Energia – Card 1", description: (setLang(navigator.language), tr("I grafici che scegli, uno sotto l'altro")) });
}
