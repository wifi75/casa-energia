/* Pagina di gestione: sezioni a sinistra, impostazioni al centro, anteprima dal vivo a destra. */
import "./casa-energia-card.js";
import { esc, SCENE_STYLE } from "./art.js";
import { LOOKS, CHART_KINDS, SKIES, SECTIONS, KINDS, KIND_COLOR, normalizeConfig, newId, fmtPower, fieldKind, unitFits, TEXT_GROUPS, CAR_COLORS, PDC_COLORS, BOXES, PERIODS, CHART_COLORS } from "./model.js";
import { icon } from "./draw.js";
import { watchConfig, saveConfig, configRev } from "./store.js";
import { addCard, CARD_TYPE } from "./dashboard.js";
import { tr, setLang, langOf } from "./i18n.js";
import { NEWS, GUIDE } from "./help.js";

const NAV = [["Aspetto"], ["aspetto", "sezione", "Stile e grafico"], ["stato", "cloud", "Barra di stato"], ["allarme", "siren", "Allarme"], ["Energia"], ["sole", "sun", "Impianti solari"], ["batterie", "bat", "Batterie"], ["rete", "grid", "Rete e casa"], ["Card 1"], ["card1", "wave", "Grafici"], ["Consumi"], ["carichi", "plug", "Riquadri e carichi"], ["auto", "car", "Auto"], ["pdc", "pdc", "Pompa di calore"], ["Aiuto"], ["novita", "bolt", "Novità"], ["guida", "home", "Cosa puoi fare"]];
const PRESETS = [["consumi", "Consumi"], ["prelievi", "Prelievi"], ["produzione", "Produzione"], ["pdc", "Pompa di calore"], ["altro", "Altro grafico"]];
const POWER = ["sensor", "number", "input_number"], SHOWN = ["sensor", "number", "input_number", "binary_sensor", "cover", "lock", "climate", "person", "input_boolean", "counter"], SWITCH = ["switch", "input_boolean", "light", "fan"], ANY = ["sensor", "binary_sensor", "climate", "select", "input_select", "water_heater"];

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
:host{display:grid;grid-template-rows:auto 1fr;height:100vh;background:var(--primary-background-color,#f3f5f8);color:var(--primary-text-color,#16202b);font-family:var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif);font-size:14px;--card:var(--card-background-color,#fff);--line:var(--divider-color,#e3e8ee);--mu:var(--secondary-text-color,#64748b);--ac:#1668dc}
.i,svg.i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
button,input,select,textarea{font:inherit;color:inherit}
.help-list{padding:14px 20px 14px 38px;line-height:1.55}.help-list li+li{margin-top:7px}
aside [hidden]{display:none!important}
.help .auto{color:#15803d;font-weight:600}
.adds{display:flex;flex-wrap:wrap;gap:8px}
header{display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:14px 28px;background:var(--card);border-bottom:1px solid var(--line)}
header h1{font-size:19px}header p{font-size:12.5px;color:var(--mu);margin-top:2px}
.sp{flex:1}
.btn{display:inline-flex;white-space:nowrap;flex:none;align-items:center;gap:8px;min-height:42px;padding:0 18px;border-radius:11px;border:1px solid var(--line);background:var(--card);font-weight:600;cursor:pointer}
.btn.p{background:var(--ac);border-color:var(--ac);color:#fff}
.btn:disabled{opacity:.5;cursor:default}
.note{font-size:12.5px;color:var(--mu)}.note.ok{color:#15803d}.note.bad{color:#dc2626}
main{display:grid;grid-template-columns:260px minmax(0,1fr) 440px;min-height:0}
nav{background:var(--card);border-right:1px solid var(--line);padding:14px;overflow:auto}
nav small{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--mu);margin:16px 12px 8px}
nav button{display:flex;width:100%;align-items:center;gap:12px;padding:11px 12px;border:0;border-radius:11px;background:none;cursor:pointer;text-align:left;margin-bottom:2px}
nav button em{margin-left:auto;font-style:normal;font-size:12px;color:var(--mu)}
nav button.on{background:color-mix(in srgb,var(--ac) 12%,transparent);color:var(--ac);font-weight:700}
section{padding:26px 30px 80px;overflow:auto}
h2{font-size:22px}.lead{color:var(--mu);margin:6px 0 20px;line-height:1.5}
h4{font-size:15px;margin:26px 0 12px}
.hrow{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.box{background:var(--card);border:1px solid var(--line);border-radius:16px}
.item{border-bottom:1px solid var(--line)}.item:last-child{border:0}
.item.open{box-shadow:inset 0 0 0 2px var(--ac);border-radius:16px}
.row{display:flex;align-items:center;gap:14px;padding:12px 18px;cursor:pointer}
.ico{width:44px;height:44px;border-radius:13px;display:grid;place-items:center;flex:none}
.name{flex:1;min-width:0}.name b{display:block;font-size:14.5px}.name code{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--mu)}
.val{font-weight:700;white-space:nowrap}
.mv{border:0;background:none;cursor:pointer;color:var(--mu);padding:4px 6px}.mv:disabled{opacity:.25}
.tg{width:44px;height:25px;border:0;border-radius:13px;background:#cbd5e1;position:relative;cursor:pointer;flex:none}
.tg::after{content:"";position:absolute;top:3px;left:3px;width:19px;height:19px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0004}
.tg[aria-checked=true]{background:var(--ac)}.tg[aria-checked=true]::after{left:22px}
.form{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:18px;padding:18px 22px 22px}
.field>label{display:block;font-size:12.5px;font-weight:700;margin-bottom:6px}
.field label i{font-style:normal;font-weight:400;color:var(--mu);margin-left:6px}
.in{width:100%;height:44px;border:1px solid var(--line);border-radius:11px;background:var(--card);padding:0 13px}
.in:focus{outline:0;border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 20%,transparent)}
.help{font-size:11.5px;color:var(--mu);margin-top:6px;line-height:1.45}.help b{color:var(--primary-text-color,#16202b)}.help .bad{color:#dc2626;font-weight:700}
.pickw{position:relative}
.list{position:absolute;left:0;right:0;top:48px;z-index:20;max-height:300px;overflow:auto;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 34px #0f172a40;padding:6px}
.list button{display:flex;width:100%;justify-content:space-between;gap:12px;padding:8px 10px;border:0;border-radius:8px;background:none;text-align:left;cursor:pointer}
.list button:hover,.list button.s{background:color-mix(in srgb,var(--ac) 12%,transparent)}
.list small{display:block;color:var(--mu);font-size:11px}.list em{font-style:normal;color:var(--mu);font-size:12px;white-space:nowrap}
.line{display:flex;align-items:center;gap:10px}
.wide{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center}
.del{margin-left:auto;border:0;background:none;color:#dc2626;font-weight:700;cursor:pointer}
.empty{padding:30px;text-align:center;color:var(--mu)}
.styles{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px}
.st{padding:16px;border:2px solid var(--line);border-radius:16px;background:var(--card);cursor:pointer;text-align:left}
.st i{display:block;margin-bottom:12px}.st .th{display:block;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#111a22}.st .th>svg{width:100%;height:100%}.no-unit .k-unit{display:none}.st b{display:block;font-size:15px}.st span{display:block;font-size:12px;color:var(--mu);margin-top:6px;line-height:1.5}
.st[aria-checked=true]{border-color:var(--ac);box-shadow:0 0 0 3px color-mix(in srgb,var(--ac) 20%,transparent)}
.seg.al button{padding:7px 12px;display:grid}.size{margin-top:10px;font-size:12.5px}.size input{flex:1;min-width:0;accent-color:var(--ac)}.size output{width:44px;text-align:right;color:var(--mu)}.field>.btn{margin-top:10px;min-height:34px}.seg{display:inline-flex;border:1px solid var(--line);border-radius:11px;overflow:hidden;background:var(--card)}
.seg button{padding:10px 18px;border:0;background:none;cursor:pointer}.seg button[aria-checked=true]{background:var(--ac);color:#fff;font-weight:700}
aside{border-left:1px solid var(--line);padding:18px 20px;overflow:auto}
aside h3{font-size:11px;letter-spacing:.1em;color:var(--mu);margin-bottom:12px}
.menu{display:none}
dialog{margin:auto;width:min(620px,92vw);padding:20px;border:0;border-radius:16px;background:var(--card);color:inherit}
dialog textarea{width:100%;height:300px;margin:12px 0;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--card);font:12px/1.4 monospace}
@media (max-width:1200px){main{grid-template-columns:230px minmax(0,1fr)}aside{display:none}}
@media (max-width:760px){header{padding:10px 12px}main{display:block;overflow:auto}nav{display:flex;gap:6px;overflow-x:auto;border:0;border-bottom:1px solid var(--line)}nav small{display:none}nav button{width:auto;white-space:nowrap}section{padding:18px 12px 60px;overflow:visible}.menu{display:inline-flex}}
`;

const get = (o, path) => path.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
const iconOptions = (current, empty) => `<option value="">${empty}</option>${[...KINDS, ["sun", "Sole"], ["bat", "Batteria"], ["grid", "Traliccio"], ["home", "Casa"], ["cloud", "Nuvola"], ["alarm", "Allarme"], ["thermo", "Termometro"], ["tap", "Rubinetto"]].map(([k, n]) => `<option value="${k}" ${current === k ? "selected" : ""}>${tr(n)}</option>`).join("")}`;
const set = (o, path, v) => { const keys = path.split("."), last = keys.pop(); keys.reduce((a, k) => a[k], o)[last] = v; };

class CasaEnergiaPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._page = "carichi";
    this._open = null;
    this._draft = null;
    this._dirty = false;
    const root = this.shadowRoot;
    root.addEventListener("click", (e) => this._click(e));
    root.addEventListener("input", (e) => this._input(e));
    root.addEventListener("change", (e) => this._change(e));
    root.addEventListener("focusin", (e) => { if (e.target.dataset.pick) this._suggest(e.target, ""); });
    // il campo va preso subito: dopo l'attesa l'evento non lo conserva più e l'elenco restava aperto
    root.addEventListener("focusout", (e) => { const field = e.target; if (field.dataset.pick) setTimeout(() => this._closeList(field), 180); });
    root.addEventListener("keydown", (e) => this._key(e));
    this._leave = (e) => { if (this._dirty) { e.preventDefault(); e.returnValue = ""; } };
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    setLang(langOf(hass));
    if (first) this._start();
    else if (this._draft) {
      this._preview.hass = hass;
      this._values();
    }
  }
  set narrow(v) { this._narrow = v; }
  set panel(v) { this._panel = v; }
  set route(v) { this._route = v; }

  connectedCallback() { window.addEventListener("beforeunload", this._leave); if (this._hass && !this._unwatch) this._start(); }
  disconnectedCallback() { window.removeEventListener("beforeunload", this._leave); if (this._unwatch) this._unwatch(); this._unwatch = null; }

  _start() {
    this.shadowRoot.innerHTML = `<style>${SCENE_STYLE}${CSS}</style><header></header><main><nav></nav><section><p class="lead">${tr("Carico la configurazione…")}</p></section><aside><h3>${tr("ANTEPRIMA DAL VIVO")}</h3><p class="note" style="margin:-6px 0 10px">${tr("Tocca un riquadro per modificarlo.")}</p></aside></main>`;
    this._preview = document.createElement("casa-energia-card");
    this._preview.setConfig({});
    this._preview.addEventListener("casa-energia-go", (e) => this._go(e.detail));
    this._preview.addEventListener("casa-energia-move", (e) => this._moved(e.detail));
    this.shadowRoot.querySelector("aside").appendChild(this._preview);
    this._preview1 = document.createElement("casa-energia-card1");
    this._preview1.setConfig({});
    this._preview1.addEventListener("casa-energia-go", (e) => this._go(e.detail));
    this.shadowRoot.querySelector("aside").appendChild(this._preview1);
    this._unwatch = watchConfig(this._hass, (config, error) => {
      if (error) { this.shadowRoot.querySelector("section").innerHTML = `<p class="lead">${esc(tr(error))}</p>`; return; }
      if (config) this._saved = config;
      if (config && !this._dirty) this._load(config);
      else if (config && this._draft && configRev() !== this._rev) this._status(tr("Cambiata altrove: ricarica la pagina prima di salvare"), "bad");
    });
  }

  _load(config) {
    this._rev = configRev(); // da quale versione parte la bozza
    this._draft = structuredClone(config);
    this._preview.hass = this._hass;
    this._preview1.hass = this._hass;
    this._render();
  }

  _changed(rerender = true) {
    this._dirty = true;
    this._status(tr("Modifiche da salvare"), "");
    if (rerender) this._render(); else this._show();
  }

  _status(text, kind) {
    this._note = { text, kind };
    const el = this.shadowRoot.querySelector(".note");
    if (el) { el.textContent = text; el.className = `note ${kind}`; }
    const save = this.shadowRoot.querySelector("[data-act=save]");
    if (save) save.disabled = !this._dirty;
  }

  _counts() {
    const d = this._draft;
    return { stato: d.indicators.length + [d.status.alarm, d.status.cloud].filter(Boolean).length, sole: d.solar.length, batterie: d.batteries.length, rete: [d.grid.power, d.home.power].filter(Boolean).length, carichi: d.loads.length, auto: d.loads.filter((l) => l.kind === "car").length, pdc: d.loads.filter((l) => l.kind === "pdc").length };
  }

  _render() {
    const root = this.shadowRoot, note = this._note || { text: "", kind: "" };
    const scroll = root.querySelector("section").scrollTop;
    root.querySelector("header").innerHTML = `<button type="button" class="btn menu" data-act="menu">☰</button><div><h1>Casa Energia</h1><p>${tr("Gestione della card: sensori, carichi e aspetto")}</p></div><span class="sp"></span><span class="note ${note.kind}" role="status">${esc(note.text)}</span><button type="button" class="btn" data-act="place">${tr("Metti nella plancia")}</button><button type="button" class="btn" data-act="export">${tr("Copia configurazione")}</button><button type="button" class="btn" data-act="import">${tr("Importa")}</button><button type="button" class="btn" data-act="back">← ${tr("Indietro")}</button><button type="button" class="btn p" data-act="save" ${this._dirty ? "" : "disabled"}>${tr("Salva")}</button>`;
    const counts = this._counts();
    root.querySelector("nav").innerHTML = NAV.map((n) => (n.length === 1 ? `<small>${tr(n[0])}</small>` : `<button type="button" data-page="${n[0]}" class="${n[0] === this._page ? "on" : ""}">${icon(n[1] === "sezione" ? "home" : n[1])}${tr(n[2])}${counts[n[0]] ? `<em>${counts[n[0]]}</em>` : ""}</button>`)).join("");
    root.querySelector("section").innerHTML = this[`_page_${this._page}`]() + this._boxes() + this._texts();
    root.querySelector("section").scrollTop = scroll;
    this._show();
    root.querySelectorAll("[data-thumb]").forEach((el) => { el.innerHTML = this._preview.thumb(el.dataset.thumb, `pg${el.dataset.thumb}`); });
    this._values();
  }

  /* a destra la card che si sta modificando */
  _show() {
    const one = this._page === "card1";
    this._preview.hidden = one;
    this._preview1.hidden = !one;
    (one ? this._preview1 : this._preview).draft = this._draft;
  }

  _page_card1() {
    const add = `<div class="line adds">${PRESETS.map(([k, l]) => `<button type="button" class="btn" data-add="card1.charts:${k}">＋ ${tr(l)}</button>`).join("")}</div>`;
    return `<h2>Card 1</h2><p class="lead">${tr("Una card separata con i grafici che vuoi, uno sotto l'altro. La aggiungi alla plancia con «Metti nella plancia».")}</p><div class="box"><div class="form">${this._text(tr("Titolo della card"), "card1.title", "", "Card 1")}</div></div><h4>${tr("Aggiungi un grafico")}</h4>${add}<h4>${tr("I tuoi grafici")}</h4>`
      + this._list("card1.charts", (x, i) => ({ icon: "wave", color: x.color, name: tr("Grafico {n}", { n: i + 1 }), entities: [x.entity], value: x.entity }), (x, i) =>
        this._entity(tr("Sensore"), `card1.charts.${i}.entity`, POWER, tr("Potenza (W, kW) o energia (kWh). Per prelievi e produzione di più giorni è più preciso un sensore di energia."))
        + this._field(tr("Periodo"), this._seg(`card1.charts.${i}.period`, PERIODS))
        + this._field(tr("Forma (per la potenza nelle 24 ore)"), this._seg(`card1.charts.${i}.style`, CHART_KINDS))
        + this._field(tr("Colore"), `<input class="in" type="color" data-path="card1.charts.${i}.color" value="${x.color}" aria-label="${tr("Colore")}">`)
        + `<div class="wide">${this._switch(tr("Inverti il segno del sensore"), `card1.charts.${i}.invert`)}</div>`);
  }

  _page_novita() {
    return `<h2>${tr("Novità")}</h2><p class="lead">${tr("Cosa è cambiato, versione per versione.")}</p>${NEWS.map(([v, items]) => `<h4>${tr("Versione {v}", { v })}</h4><div class="box"><ul class="help-list">${items.map((x) => `<li>${esc(tr(x))}</li>`).join("")}</ul></div>`).join("")}`;
  }
  _page_guida() {
    return `<h2>${tr("Cosa puoi fare")}</h2><p class="lead">${tr("Tutto quello che si può fare con le card.")}</p>${GUIDE.map(([title, items]) => `<h4>${esc(tr(title))}</h4><div class="box"><ul class="help-list">${items.map((x) => `<li>${esc(tr(x))}</li>`).join("")}</ul></div>`).join("")}`;
  }

  /* un grafico nuovo con nome e sensore già proposti */
  _newChart(kind) {
    const d = this._draft, pdc = d.loads.find((l) => l.kind === "pdc");
    const preset = { consumi: [d.home.power], prelievi: [d.grid.power, d.grid.invert], produzione: [d.solar_today || (d.solar[0] && d.solar[0].entity)], pdc: [pdc && pdc.power], altro: [""] }[kind];
    const id = newId();
    const chart = { id, name: kind === "altro" ? "" : tr(PRESETS.find(([k]) => k === kind)[1]), entity: preset[0] || "", invert: !!preset[1], color: CHART_COLORS[d.card1.charts.length % CHART_COLORS.length] };
    this._draft = normalizeConfig({ ...d, card1: { ...d.card1, charts: [...d.card1.charts, chart] } });
    this._open = id;
    this._changed();
  }

  /* ---------- pezzi di modulo ---------- */

  _field(label, inner, help = "", optional = false) {
    return `<div class="field"><label>${label}${optional ? `<i>${tr("facoltativo")}</i>` : ""}</label>${inner}${help ? `<p class="help">${help}</p>` : ""}</div>`;
  }
  _entity(label, path, domains, help = "") {
    const kind = fieldKind(path), id = get(this._draft, path) || "";
    const need = { energy: tr("Serve l'energia prodotta oggi, in kWh (per esempio «produzione di oggi»), non la potenza."), flow: tr("Serve un sensore di potenza (W, kW) o di energia (kWh)."), power: tr("Serve la potenza di adesso, in W o kW (per esempio «potenza attiva»), non l'energia in kWh."), percent: tr("Serve un sensore in percentuale (%)."), voltage: tr("Serve un sensore in volt (V)."), current: tr("Serve un sensore di corrente in ampere (A)."), capacity: tr("Serve la capacità rimasta, in Ah, Wh o kWh.") }[kind];
    const unit = id && this._hass.states[id] ? this._hass.states[id].attributes.unit_of_measurement : "";
    /* casella vuota ma la card usa lo stesso qualcosa: va detto, altrimenti sembra che manchi */
    const d = this._draft;
    const other = id ? "" : { "chart.entity": d.home.power, "chart.entity2": d.grid.power }[path] || "";
    const named = other && this._hass.states[other] ? `${this._hass.states[other].attributes.friendly_name || other} (${other})` : other;
    const auto = other ? tr("✓ Lascia vuoto: sto già usando {s}.", { s: named }) : !id && path === "battery.soc" && d.batteries.some((b) => b.soc) ? tr("✓ Lascia vuoto: sto già usando la media dei banchi.") : "";
    const wrong = unitFits(kind, unit) ? "" : `<span class="bad">${esc(tr("⚠ Questo sensore è in {u}: qui non va bene, il valore non viene mostrato.", { u: unit }))}</span>`;
    return this._field(label, `<div class="pickw"><input class="in" data-pick="${domains.join(",")}" data-path="${path}" value="${esc(id)}" placeholder="${esc(other || tr("Cerca per nome o entità…"))}" autocomplete="off" aria-label="${label}"></div>`, [auto ? `<span class="auto">${esc(auto)}</span>` : "", need ? `<b>${need}</b>` : "", help, wrong].filter(Boolean).join("<br>"), true);
  }
  _text(label, path, help = "", placeholder = "") {
    return this._field(label, `<input class="in" data-path="${path}" value="${esc(get(this._draft, path) ?? "")}" placeholder="${placeholder}" aria-label="${label}">`, help);
  }
  _number(label, path, help = "", placeholder = "") {
    return this._field(label, `<input class="in" type="number" step="any" data-num data-path="${path}" value="${get(this._draft, path) ?? ""}" placeholder="${placeholder}" aria-label="${label}">`, help);
  }
  _switch(label, path) {
    return `<span class="line"><button type="button" class="tg" role="switch" aria-label="${label}" aria-checked="${!!get(this._draft, path)}" data-flip="${path}"></button>${label}</span>`;
  }
  _seg(path, options) {
    return `<div class="seg" role="radiogroup">${options.map(([k, l]) => `<button type="button" role="radio" aria-checked="${get(this._draft, path) === k}" data-set="${path}" data-val="${k}">${tr(l)}</button>`).join("")}</div>`;
  }
  _head(title, lead, add, addLabel) {
    return `<div class="hrow"><div><h2>${title}</h2><p class="lead">${lead}</p></div>${add ? `<button type="button" class="btn p" data-add="${add}">＋ ${addLabel}</button>` : ""}</div>`;
  }

  /* elenco riordinabile; filter limita le voci mostrate senza cambiare gli indici veri */
  _list(key, meta, form, filter = () => true) {
    const items = get(this._draft, key).map((x, i) => [x, i]).filter(([x]) => filter(x));
    if (!items.length) return `<div class="box empty">${tr("Ancora niente. Usa il pulsante in alto per aggiungere.")}</div>`;
    return `<div class="box">${items.map(([x, i], n) => {
      const m = meta(x, i), open = this._open === x.id;
      return `<div class="item ${open ? "open" : ""}"><div class="row" data-open="${x.id}"><span class="ico" style="background:color-mix(in srgb,${m.color} 16%,transparent);color:${m.color}">${icon(m.icon)}</span><div class="name"><b>${esc(x.name || m.name)}</b><code>${esc(m.entities.filter(Boolean).join(" · ") || tr("nessun sensore"))}</code></div><span class="val" data-val-of="${m.value || ""}"></span><button type="button" class="mv" data-move="${key}:${i}:${n ? items[n - 1][1] : -1}" ${n ? "" : "disabled"} aria-label="${tr("Sposta su")}">▲</button><button type="button" class="mv" data-move="${key}:${i}:${n < items.length - 1 ? items[n + 1][1] : -1}" ${n < items.length - 1 ? "" : "disabled"} aria-label="${tr("Sposta giù")}">▼</button><button type="button" class="tg" role="switch" aria-label="${tr("Mostra nella card")}" aria-checked="${x.show}" data-flip="${key}.${i}.show"></button></div>${open ? `<div class="form">${this._text(tr("Nome"), `${key}.${i}.name`, "", m.name)}${form(x, i)}<div class="wide"><button type="button" class="del" data-del="${key}:${i}">${tr("Elimina")}</button></div></div>` : ""}</div>`;
    }).join("")}</div>`;
  }

  _loadList(filter) {
    return this._list("loads",
      (l) => ({ icon: l.icon || l.kind, color: l.color, name: tr(KINDS.find(([k]) => k === l.kind)[1]), entities: [l.power, l.switch], value: l.power }),
      (l, i) => this._field(tr("Tipo"), `<select class="in" data-path="loads.${i}.kind" data-kind="${i}" aria-label="${tr("Tipo")}">${KINDS.map(([k, n]) => `<option value="${k}" ${l.kind === k ? "selected" : ""}>${tr(n)}</option>`).join("")}</select>`, tr("Decide l'icona e cosa compare nel disegno."))
        + this._field(tr("Icona"), `<select class="in" data-path="loads.${i}.icon" data-pick-icon aria-label="${tr("Icona")}">${iconOptions(l.icon, tr("Come il tipo"))}</select>`)
        + this._field(tr("Sezione"), `<input class="in" data-path="loads.${i}.group" value="${esc(l.group)}" list="groups" placeholder="${esc(this._draft.ui.loads_title || tr("Consumi adesso"))}" aria-label="${tr("Sezione")}"><datalist id="groups">${[...new Set(this._draft.loads.map((x) => x.group).filter(Boolean))].map((g) => `<option value="${esc(g)}">`).join("")}</datalist>`, tr("Scrivi un titolo nuovo per creare un'altra sezione, per esempio «Temperature»."))
        + this._entity(tr("Sensore"), `loads.${i}.power`, SHOWN, tr("Qualsiasi sensore: potenza, temperatura, litri, porta aperta… Si vede con la sua unità."))
        + this._entity(tr("Interruttore"), `loads.${i}.switch`, SWITCH, tr("Se lo indichi, sulla card compare il tasto acceso/spento."))
        + this._number(tr("Considera «in funzione» sopra (W)"), `loads.${i}.threshold`)
        + this._field(tr("Colore"), `<input class="in" type="color" data-path="loads.${i}.color" value="${l.color}" aria-label="${tr("Colore")}">`)
        + `<div class="wide">${this._switch(tr("Chiedi conferma prima di accendere o spegnere"), `loads.${i}.confirm`)}</div>`,
      filter);
  }

  _page_carichi() {
    return this._head(tr("Riquadri e carichi"), tr("Ogni voce è un riquadro nella card, con il nome e il sensore che vuoi. Ordinale con le frecce; spegni l'interruttore per nasconderne una."), "loads:generic", tr("Aggiungi riquadro")) + this._loadList()
      + `<h4>${tr("Disegno")}</h4>${this._switch(tr("Climatizzatori sul muro (i primi due riquadri di tipo Climatizzatore)"), "clima")}`;
  }
  _page_auto() {
    return this._head(tr("Auto"), tr("Sensore e interruttore di ricarica a tua scelta. Senza un'auto configurata, nel disegno non compare."), "loads:car", tr("Aggiungi auto")) + this._loadList((l) => l.kind === "car")
      + `<h4>${tr("Disegno")}</h4>${this._switch(tr("Mostra l'auto accanto alla casa"), "car")}${this._switch(tr("Colonnina di ricarica con la potenza"), "charger")}<h4>${tr("Colore dell’auto")}</h4>${this._seg("car_color", CAR_COLORS)}`;
  }
  _page_pdc() {
    return this._head(tr("Pompa di calore"), tr("Con una pompa di calore configurata compaiono l'unità esterna e il pavimento che scalda."), this._draft.loads.some((l) => l.kind === "pdc") ? "" : "loads:pdc", tr("Aggiungi pompa di calore")) + this._loadList((l) => l.kind === "pdc")
      + `<h4>${tr("Cosa sta facendo")}</h4><div class="box"><div class="form">${this._entity(tr("Sensore della funzione operativa"), "pdc.mode", ANY, tr("Se vale «dhw» la card mostra che sta scaldando l'acqua."))}</div></div>`
      + `<h4>${tr("Colore dell’unità esterna")}</h4>${this._seg("pdc.color", PDC_COLORS)}`
      + `<h4>${tr("Unità interna nel disegno")}</h4><div style="margin-bottom:14px">${this._switch(tr("Bollitore dell’acqua calda al posto della porta"), "pdc.indoor")}</div><div class="box"><div class="form">${this._entity(tr("Sensore dell’acqua calda"), "pdc.dhw", ["binary_sensor", "input_boolean", "switch", "sensor"], tr("Acceso = sta scaldando l'acqua. Se vuoto si usa la funzione operativa."))}${this._entity(tr("Temperatura dell’acqua calda"), "pdc.temp", ["sensor"])}</div></div>`;
  }
  _page_sole() {
    return this._head(tr("Impianti solari"), tr("Uno per inverter: la card mostra ciascuno e la somma."), "solar", tr("Aggiungi impianto"))
      + this._list("solar", (s, i) => ({ icon: "sun", color: "#eab308", name: tr("Impianto {n}", { n: i + 1 }), entities: [s.entity], value: s.entity }), (s, i) => this._entity(tr("Sensore di produzione"), `solar.${i}.entity`, POWER, tr("Potenza prodotta adesso (W o kW).")))
      + `<h4>${tr("Produzione di oggi")}</h4><div class="box"><div class="form">${this._entity(tr("Energia prodotta oggi (totale)"), "solar_today", POWER, tr("Compare nel riquadro FV accanto alla potenza."))}</div></div>`
      + `<h4>${tr("Disegno")}</h4>${this._switch(tr("Pannelli sul tetto"), "panels")}`;
  }
  _page_batterie() {
    return this._head(tr("Batterie"), tr("I valori generali dell'impianto di accumulo e, se vuoi, un riquadro per ogni banco."), "batteries", tr("Aggiungi banco"))
      + this._list("batteries", (b, i) => ({ icon: "bat", color: "#22c55e", name: tr("Batteria {n}", { n: i + 1 }), entities: [b.soc, b.remaining], value: "" }), (b, i) =>
        this._entity(tr("Carica (%)"), `batteries.${i}.soc`, POWER) + this._entity(tr("Potenza in carica"), `batteries.${i}.charge`, POWER) + this._entity(tr("Potenza in scarica"), `batteries.${i}.discharge`, POWER)
        + this._entity(tr("Capacità residua"), `batteries.${i}.remaining`, POWER, tr("In Ah, Wh o kWh.")) + this._number(tr("Capacità totale del banco (kWh)"), `batteries.${i}.capacity_kwh`))
      + `<h4>${tr("Impianto di accumulo")}</h4><div class="box"><div class="form">${this._text(tr("Nome"), "battery.name", "", tr("Batterie"))}${this._entity(tr("Potenza totale"), "battery.power", POWER, tr("Positiva quando scarica."))}${this._entity(tr("Tensione"), "battery.voltage", POWER)}${this._number(tr("Capacità totale (kWh)"), "battery.capacity_kwh", tr("Serve per il tempo alla carica piena."))}${this._number(tr("Tensione nominale (V)"), "battery.nominal_v", tr("Per convertire gli Ah in kWh."), "51.2")}<div class="wide">${this._switch(tr("Il sensore di potenza è positivo quando carica"), "battery.invert")}</div></div></div>${this._soc()}`;
  }
  /* due modi di calcolare la percentuale: dal BMS (con carica finita forzata) o dalla tensione */
  _soc() {
    const method = this._draft.battery.soc_method;
    const fields = method === "voltage"
      ? this._number(tr("Tensione a batteria scarica (V)"), "battery.v_empty") + this._number(tr("Tensione a batteria piena (V)"), "battery.v_full")
        + `<p class="help wide">${tr("Stima indicativa: con le batterie LiFePO4 la tensione resta quasi ferma per gran parte della carica. Usa il sensore di tensione qui sopra.")}</p>`
      : this._entity(tr("Carica totale (%)"), "battery.soc", POWER, tr("Se manca si usa la media dei banchi."))
        + this._number(tr("Percentuale che vale 100%"), "battery.soc_full", tr("Se le tue batterie si fermano prima, per esempio a 95."), "100")
        + this._entity(tr("Corrente della batteria"), "battery.current", POWER, tr("Se la scegli, a fine carica la percentuale va a 100%. Negativa quando carica."))
        + this._number(tr("Carica finita: tensione almeno (V)"), "battery.full_v") + this._number(tr("Carica finita: corrente sotto (A)"), "battery.full_a");
    return `<h4>${tr("Come calcolare la percentuale")}</h4>${this._seg("battery.soc_method", [["soc", "Dal BMS (SOC)"], ["voltage", "Dalla tensione"]])}<div class="box" style="margin-top:12px"><div class="form">${fields}</div></div>`;
  }
  _page_rete() {
    return `<h2>${tr("Rete e casa")}</h2><p class="lead">${tr("Il contatore e il consumo totale di casa.")}</p><div class="box"><div class="form">${this._text(tr("Nome"), "grid.name", "", tr("Rete"))}${this._entity(tr("Potenza di rete"), "grid.power", POWER, tr("Positiva quando prelevi, negativa quando immetti."))}${this._entity(tr("Energia prelevata oggi"), "grid.import_today", POWER, tr("Facoltativo: sotto la rete compaiono i kWh di oggi, ↓ prelevati e ↑ immessi.")) + this._entity(tr("Energia immessa oggi"), "grid.export_today", POWER) + this._entity(tr("Tensione di rete"), "grid.voltage", POWER)}<div class="wide">${this._switch(tr("Il sensore è positivo quando immetto"), "grid.invert")}</div></div></div><h4>${tr("Casa")}</h4><div class="box"><div class="form">${this._text(tr("Nome"), "home.name", "", tr("Casa"))}${this._entity(tr("Consumo totale di casa"), "home.power", POWER)}</div></div>`;
  }
  _page_allarme() {
    return `<h2>${tr("Allarme")}</h2><p class="lead">${tr("Una sirena sul disegno: spenta, rossa se l'allarme è inserito, rossa lampeggiante in caso di intrusione. La card la mostra soltanto: non inserisce e non disinserisce.")}</p><div style="margin-bottom:14px">${this._switch(tr("Mostra l'allarme sul disegno"), "security.show")}</div><div class="box"><div class="form">${this._entity(tr("Centrale d'allarme"), "security.entity", ["alarm_control_panel", "binary_sensor", "input_boolean"], tr("Con una centrale (alarm_control_panel) hai tutti gli stati. Con un sensore acceso/spento: acceso = inserito."))}${this._entity(tr("Sensore di intrusione"), "security.intrusion", ["binary_sensor", "input_boolean", "siren", "switch"], tr("Acceso = intrusione in corso, per esempio «la sirena sta suonando». Non usare un sensore di movimento."))}</div></div>`;
  }
  _page_stato() {
    const auto = [["sun", tr("Sole")], ["bat", tr("Batteria")], ["grid", tr("Rete")], ["pdc", tr("Pompa di calore")]];
    return this._head(tr("Barra di stato"), tr("Le spie in cima alla card. Aggiungi quelle che vuoi: si accendono con acceso, aperto, in casa o in allarme."), "indicators:", tr("Aggiungi spia"))
      + this._list("indicators", (x, i) => ({ icon: x.icon || "generic", color: x.color, name: tr("Spia {n}", { n: i + 1 }), entities: [x.entity], value: "" }), (x, i) =>
        this._field(tr("Icona"), `<select class="in" data-path="indicators.${i}.icon" data-pick-icon aria-label="${tr("Icona")}">${iconOptions(x.icon, tr("Fulmine"))}</select>`)
        + this._entity(tr("Sensore"), `indicators.${i}.entity`, SHOWN)
        + this._field(tr("Colore"), `<input class="in" type="color" data-path="indicators.${i}.color" value="${x.color}" aria-label="${tr("Colore")}">`))
      + `<h4>${tr("Spie automatiche")}</h4><div class="box"><div class="form"><div class="wide">${auto.map(([k, l]) => `<span class="line"><button type="button" class="tg" role="switch" aria-label="${l}" aria-checked="${!this._draft.status.hide[k]}" data-flip="status.hide.${k}"></button>${l}</span>`).join("")}</div>${this._entity(tr("Allarmi"), "status.alarm", ["binary_sensor", "sensor"])}${this._entity(tr("Collegamento (cloud)"), "status.cloud", ["binary_sensor"])}</div></div>`;
  }
  _order() {
    const list = this._draft.ui.order;
    return `<h4>${tr("Ordine delle sezioni")}</h4><div class="box">${list.map((k, i) => `<div class="item"><div class="row" style="cursor:default"><div class="name"><b>${tr(SECTIONS.find(([s]) => s === k)[1])}</b></div><button type="button" class="mv" data-order="${i}:-1" ${i ? "" : "disabled"} aria-label="${tr("Sposta su")}">▲</button><button type="button" class="mv" data-order="${i}:1" ${i < list.length - 1 ? "" : "disabled"} aria-label="${tr("Sposta giù")}">▼</button></div></div>`).join("")}</div>`;
  }
  _page_aspetto() {
    const about = { casa: tr("La casa in prospettiva con pannelli, batterie e auto."), sezione: tr("Si vede dentro casa, con gli elettrodomestici."), schema: tr("Da dove arriva l'energia e dove va.") };
    return `<h2>${tr("Stile e grafico")}</h2><p class="lead">${tr("Le stesse scelte sono anche nell'ingranaggio sulla card.")}</p><h4>${tr("Stile del disegno")}</h4><div class="styles" role="radiogroup">${LOOKS.map(([k, l]) => `<button type="button" class="st" role="radio" aria-checked="${this._draft.look === k}" data-set="look" data-val="${k}"><i data-thumb="${k}"></i><b>${tr(l)}</b><span>${about[k]}</span></button>`).join("")}</div><h4>${tr("Cosa mostrare sulla card")}</h4><div class="box"><div class="form"><div class="wide">${this._switch(tr("Titolo e orologio in alto"), "ui.head")}${this._switch(tr("Barra di stato"), "ui.bar")}${this._switch(tr("Riquadri con i valori"), "ui.values")}${this._switch(tr("Barre delle batterie"), "ui.banks")}${this._switch(tr("Riquadri dei consumi"), "ui.loads")}</div>${this._field(tr("Trasparenza dei riquadri sul disegno"), `<div class="line size"><input type="range" min="0" max="100" step="5" value="${this._draft.ui.box_alpha}" data-num data-path="ui.box_alpha" aria-label="${tr("Trasparenza dei riquadri sul disegno")}"><output>${this._draft.ui.box_alpha}%</output></div>`, tr("0% sfondo pieno, 100% solo le scritte. Il bordo compare passando col mouse sui riquadri."))}${this._text(tr("Titolo dei consumi"), "ui.loads_title", "", tr("Consumi adesso"))}</div></div>${this._order()}<h4>${tr("Grafico consumi ultime 24 ore")}</h4><div class="box"><div class="form"><div class="wide">${this._switch(tr("Mostra il grafico"), "chart.show")}${this._seg("chart.style", CHART_KINDS)}</div>${this._entity(tr("Sensore del grafico"), "chart.entity", POWER, tr("Se vuoto si usa il consumo di casa."))}${this._text(tr("Titolo del grafico"), "chart.title", tr("Se cambi sensore, scrivi qui cosa mostra."), tr("Consumi ultime 24 ore"))}<div class="wide">${this._switch(tr("Secondo grafico, in un riquadro separato"), "chart.second")}</div>${this._draft.chart.second ? this._entity(tr("Sensore del secondo grafico"), "chart.entity2", POWER, tr("Se vuoto si usa la potenza di rete: mostra i prelievi.")) + this._text(tr("Titolo del secondo grafico"), "chart.title2", "", tr("Prelievi ultime 24 ore")) : ""}</div></div><h4>${tr("Cielo")}</h4>${this._seg("sky", SKIES)}<h4>${tr("Titolo")}</h4><div class="box"><div class="form">${this._text(tr("Titolo fisso"), "title", tr("Se vuoto il titolo racconta cosa sta succedendo."))}</div></div>`;
  }

  /* le scritte della card che si possono cambiare in questa pagina */
  /* riquadri sopra il disegno: allineamento del testo, dimensione e posizione */
  _boxes() {
    const list = { sole: [["solar", tr("Impianti solari"), "left"], ["fv", tr("FV")]], batterie: [["battery", tr("Batterie"), "right"]], rete: [["grid", tr("Rete"), "left"], ["home", tr("Casa"), "right"]] }[this._page];
    const look = this._draft.look;
    if (!list || look === "schema") return "";
    const bars = { left: "M4 6h16M4 12h10M4 18h13", center: "M4 6h16M7 12h10M5.5 18h13", right: "M4 6h16M10 12h10M7 18h13" }, names = { left: tr("A sinistra"), center: tr("Al centro"), right: tr("A destra") };
    const fields = list.map(([k, label, natural]) => {
      const key = `${look}.${k}`, box = this._draft.boxes[key] || {}, size = Math.round((box.s || 1) * 100);
      const align = natural ? `<div class="seg al" role="radiogroup">${Object.keys(bars).map((v) => `<button type="button" role="radio" aria-checked="${(this._draft.align[k] || (look === "sezione" ? "center" : natural)) === v}" data-set="align.${k}" data-val="${v}" title="${names[v]}" aria-label="${names[v]}"><svg class="i" viewBox="0 0 24 24"><path d="${bars[v]}"/></svg></button>`).join("")}</div>` : "";
      const movable = BOXES.includes(key);
      const place = movable ? `<div class="line size"><span>${tr("Dimensione")}</span><input type="range" min="60" max="160" step="5" value="${size}" data-size="${key}" aria-label="${tr("Dimensione")}: ${label}"><output>${size}%</output></div>${box.x === undefined ? "" : `<button type="button" class="btn" data-home="${key}">${tr("Rimetti al suo posto")}</button>`}` : "";
      const size_ = this._draft.ui.icons[k].size, path = `ui.icons.${k}`;
      const ico = `<div style="margin-top:12px">${this._switch(tr("Mostra l'iconcina"), `${path}.show`)}</div>` + (this._draft.ui.icons[k].show ? `<div class="line size"><span>${tr("Iconcina")}</span><input type="range" min="50" max="200" step="10" value="${size_}" data-num data-path="${path}.size" aria-label="${tr("Iconcina")}: ${label}"><output>${size_}%</output></div>` : "");
      return this._field(label, align + place + ico);
    }).join("");
    if (!fields) return "";
    return `<h4>${tr("Riquadri sul disegno")}</h4><div class="box"><div class="form">${fields}<p class="help wide">${tr("Trascina un riquadro nell'anteprima per spostarlo: la posizione si salva appena lo lasci.")}</p></div></div>`;
  }

  /* posizione lasciata col mouse: si salva subito, senza salvare le altre modifiche in sospeso */
  async _moved({ key, x, y }) {
    const place = (config) => ({ ...config, boxes: { ...config.boxes, [key]: { ...config.boxes[key], x, y } } });
    this._draft = place(this._draft);
    this._render();
    try {
      const mine = this._rev === configRev();
      const done = await saveConfig(this._hass, normalizeConfig(place(this._saved)));
      if (mine && done) this._rev = done.rev; // la bozza resta buona: è cambiata solo la posizione
      this._status(tr("● Posizione salvata"), "ok");
    } catch (e) {
      this._status(tr("Non salvato: {e}", { e: (e && e.message) || e }), "bad");
    }
  }

  _texts() {
    const keys = TEXT_GROUPS[this._page];
    if (!keys) return "";
    return `<h4>${tr("Scritte sulla card")}</h4><div class="box"><div class="form">${keys.map((k) => { const shown = esc(tr(k)); return this._field(shown, `<input class="in" data-text="${esc(k)}" value="${esc(this._draft.texts[k] || "")}" placeholder="${shown}" aria-label="${shown}">`); }).join("")}<p class="help wide">${tr("Lascia vuoto per usare la scritta normale. Le parti tra parentesi graffe, come {t}, sono i valori.")}</p></div></div>`;
  }

  /* Tocco sull'anteprima: apre la sezione giusta, la voce e il campo. */
  _go({ page, id, field, entity }) {
    if (entity) ({ page, id, field } = this._where(entity));
    if (!page) return;
    this._page = page;
    this._open = id || null;
    this._render();
    const root = this.shadowRoot, section = root.querySelector("section");
    const el = [...section.querySelectorAll("[data-path],[data-text]")].find((x) => field === `text:${x.dataset.text}` || x.dataset.path === field);
    if (!el) { section.scrollTop = 0; return; }
    el.scrollIntoView({ block: "center" });
    /* sui campi sensore niente fuoco: aprirebbe subito l'elenco */
    if (!el.dataset.pick) el.focus({ preventScroll: true });
  }

  _where(entity) {
    const d = this._draft;
    for (const [key, page, fields] of [["solar", "sole", ["entity"]], ["loads", "carichi", ["power", "switch"]], ["batteries", "batterie", ["soc", "charge", "discharge", "remaining"]], ["indicators", "stato", ["entity"]]]) {
      const i = d[key].findIndex((x) => fields.some((f) => x[f] === entity));
      if (i >= 0) return { page, id: d[key][i].id, field: `${key}.${i}.name` };
    }
    if (entity === d.grid.power) return { page: "rete", field: "grid.name" };
    if (entity === d.home.power) return { page: "rete", field: "home.name" };
    if (entity === d.battery.power || entity === d.battery.soc) return { page: "batterie", field: "battery.name" };
    return {};
  }

  /* ---------- valori dal vivo ed elenco delle entità ---------- */

  _values() {
    this.shadowRoot.querySelectorAll("[data-val-of]").forEach((el) => {
      const id = el.dataset.valOf, s = id && this._hass.states[id];
      if (!s) { el.textContent = id ? tr("non trovato") : ""; return; }
      const v = Number(s.state), u = String(s.attributes.unit_of_measurement || ""), k = { kw: 1000, mw: 1000000 }[u.toLowerCase()] || 1;
      if (!["", "w", "kw", "mw"].includes(u.toLowerCase()) || !Number.isFinite(v)) { el.textContent = `${s.state.replace(".", ",")} ${u}`; return; }
      const p = fmtPower(v * k);
      el.textContent = `${p.n} ${p.u}`;
    });
  }

  _suggest(input, query) {
    this.shadowRoot.querySelectorAll(".list").forEach((l) => l.remove()); // un elenco alla volta
    const domains = input.dataset.pick.split(","), words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = Object.values(this._hass.states).filter((s) => domains.includes(s.entity_id.split(".")[0]))
      .map((s) => ({ s, name: s.attributes.friendly_name || s.entity_id, power: ["W", "kW"].includes(s.attributes.unit_of_measurement) }))
      .filter((x) => unitFits(fieldKind(input.dataset.path), x.s.attributes.unit_of_measurement))
      .filter((x) => words.every((w) => `${x.name} ${x.s.entity_id}`.toLowerCase().includes(w)))
      .sort((a, b) => b.power - a.power || a.name.localeCompare(b.name)).slice(0, 40);
    const list = document.createElement("div");
    list.className = "list";
    list.innerHTML = `<button type="button" data-choose=""><span>${tr("Nessuno")}</span></button>${found.map((x) => `<button type="button" data-choose="${esc(x.s.entity_id)}"><span>${esc(x.name)}<small>${esc(x.s.entity_id)}</small></span><em>${esc(`${x.s.state} ${x.s.attributes.unit_of_measurement || ""}`.slice(0, 18))}</em></button>`).join("")}`;
    list.addEventListener("mousedown", (e) => e.preventDefault());
    input.parentElement.appendChild(list);
  }
  _closeList(input) { const l = input.parentElement && input.parentElement.querySelector(".list"); if (l) l.remove(); }

  /* ---------- eventi ---------- */

  _input(e) {
    const t = e.target;
    if (t.dataset.pick) { this._suggest(t, t.value); return; }
    if (t.dataset.size !== undefined) {
      const key = t.dataset.size;
      this._draft.boxes = { ...this._draft.boxes, [key]: { ...this._draft.boxes[key], s: Number(t.value) / 100 } };
      t.nextElementSibling.textContent = `${t.value}%`;
      this._changed(false);
      return;
    }
    if (t.dataset.text !== undefined) {
      if (t.value) this._draft.texts[t.dataset.text] = t.value;
      else delete this._draft.texts[t.dataset.text];
      this._changed(false);
      return;
    }
    if (!t.dataset.path || t.tagName === "SELECT") return;
    if (t.type === "range") t.nextElementSibling.textContent = `${t.value}%`;
    set(this._draft, t.dataset.path, t.dataset.num !== undefined ? (t.value === "" ? null : Number(t.value)) : t.value);
    this._changed(false);
  }

  _change(e) {
    const t = e.target;
    if (t.dataset.pick) { this._pickEntity(t, t.value.trim()); return; }
    if (t.dataset.pickIcon !== undefined) { set(this._draft, t.dataset.path, t.value); this._changed(); return; }
    if (t.dataset.kind !== undefined) {
      const l = this._draft.loads[Number(t.dataset.kind)];
      if (l.color === KIND_COLOR[l.kind]) l.color = KIND_COLOR[t.value];
      l.kind = t.value;
      this._changed();
    }
  }

  _pickEntity(input, id) {
    if (id && !/^[a-z_]+\.[a-z0-9_]+$/.test(id)) { this._status(tr("Scegli un'entità dall'elenco"), "bad"); return; }
    input.value = id;
    if ((get(this._draft, input.dataset.path) || "") === id) return;
    set(this._draft, input.dataset.path, id);
    this._changed();
  }

  _key(e) {
    const t = e.target;
    if (!t.dataset.pick) return;
    const items = [...(t.parentElement.querySelectorAll(".list button"))];
    const at = items.findIndex((b) => b.classList.contains("s"));
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!items.length) return;
      const to = (at + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((b, i) => b.classList.toggle("s", i === to));
      items[to].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && at >= 0) {
      e.preventDefault();
      this._pickEntity(t, items[at].dataset.choose);
    } else if (e.key === "Escape") this._closeList(t);
  }

  _click(e) {
    const el = e.composedPath().find((n) => n instanceof Element && n.matches("button,[data-open]"));
    if (!el || el.disabled || !this.shadowRoot.contains(el)) return;
    const d = el.dataset;
    if (d.choose !== undefined) { this._pickEntity(el.closest(".pickw").querySelector("input"), d.choose); return; }
    if (d.page) { this._page = d.page; this._open = null; this._render(); this.shadowRoot.querySelector("section").scrollTop = 0; return; }
    if (d.home) {
      const { x, y, ...rest } = this._draft.boxes[d.home] || {};
      this._draft.boxes = { ...this._draft.boxes, [d.home]: rest };
      this._changed();
      return;
    }
    if (d.flip) { set(this._draft, d.flip, !get(this._draft, d.flip)); this._changed(); return; }
    if (d.set) { set(this._draft, d.set, d.val); this._changed(); return; }
    if (d.order) {
      const [i, step] = d.order.split(":").map(Number), list = this._draft.ui.order;
      [list[i], list[i + step]] = [list[i + step], list[i]];
      this._changed();
      return;
    }
    if (d.move) {
      const [key, a, b] = d.move.split(":"), list = get(this._draft, key);
      [list[a], list[b]] = [list[b], list[a]];
      this._changed();
      return;
    }
    if (d.del) {
      const [key, i] = d.del.split(":");
      if (!window.confirm(tr("Eliminare questa voce?"))) return;
      get(this._draft, key).splice(Number(i), 1);
      this._changed();
      return;
    }
    if (d.add) {
      const [key, kind] = d.add.split(":");
      if (key === "card1.charts") { this._newChart(kind); return; }
      const id = newId();
      this._draft = normalizeConfig({ ...this._draft, [key]: [...this._draft[key], { id, kind }] });
      this._open = id;
      this._changed();
      return;
    }
    if (d.open) { this._open = this._open === d.open ? null : d.open; this._render(); return; }
    this._act(d.act, el);
  }

  async _act(act) {
    if (act === "save") {
      try {
        const done = await saveConfig(this._hass, normalizeConfig(this._draft), this._rev);
        if (done) this._rev = done.rev;
        this._dirty = false;
        this._status(tr("● Salvato"), "ok");
      } catch (e) {
        this._status(tr("Non salvato: {e}", { e: (e && e.message) || e }), "bad");
      }
    } else if (act === "back") {
      if (this._dirty && !window.confirm(tr("Ci sono modifiche non salvate. Uscire lo stesso?"))) return;
      this._dirty = false;
      history.back();
    } else if (act === "menu") this.dispatchEvent(new CustomEvent("hass-toggle-menu", { bubbles: true, composed: true }));
    else if (act === "export" || act === "import") this._dialog(act);
    else if (act === "place") this._place();
  }

  /* Sceglie plancia e vista e aggiunge la card in cima; "Annulla modifica" rimette la plancia com'era. */
  async _place() {
    const box = document.createElement("dialog");
    box.innerHTML = `<h2>${tr("Metti nella plancia")}</h2><p class="lead">${tr("La card viene aggiunta in cima alla vista scelta. Le altre card non vengono toccate.")}</p><div class="form" style="padding:0 0 16px">${this._field(tr("Quale card"), `<select class="in" data-type><option value="${CARD_TYPE}">Casa Energia</option><option value="${CARD_TYPE}1" ${this._page === "card1" ? "selected" : ""}>Card 1</option></select>`)}${this._field(tr("Plancia"), '<select class="in" data-dash></select>')}${this._field(tr("Vista"), '<select class="in" data-view></select>')}${this._field(tr("Dove"), '<select class="in" data-column></select>')}</div><div class="line"><button type="button" class="btn p" value="add" disabled>${tr("Aggiungi")}</button><button type="button" class="btn" value="undo" hidden>${tr("Annulla modifica")}</button><button type="button" class="btn" value="open" hidden>${tr("Apri la plancia")}</button><button type="button" class="btn" value="no">${tr("Chiudi")}</button></div><p class="note" role="status" style="margin-top:12px"></p>`;
    const dash = box.querySelector("[data-dash]"), view = box.querySelector("[data-view]"), note = box.querySelector(".note"), add = box.querySelector("[value=add]");
    const say = (text, kind = "") => { note.textContent = text; note.className = `note ${kind}`; };
    const column = box.querySelector("[data-column]"), type = box.querySelector("[data-type]");
    /* colonne della vista scelta: la card può andare in cima a una di queste */
    const columns = () => {
      const list = ((config && config.views && config.views[view.value]) || {}).sections || [];
      column.innerHTML = `<option value="">${tr("In cima alla vista")}</option>${list.map((x, i) => `<option value="${i}">${tr("In cima alla colonna {n}", { n: i + 1 })}</option>`).join("")}`;
    };
    let config = null, before = null;
    const path = () => dash.value || null;
    const load = async () => {
      config = null; add.disabled = true; view.innerHTML = ""; say("");
      box.querySelector("[value=undo]").hidden = box.querySelector("[value=open]").hidden = true;
      try {
        config = await this._hass.callWS({ type: "lovelace/config", url_path: path(), force: true });
        view.innerHTML = (config.views || []).map((v, i) => `<option value="${i}">${esc(v.title || v.path || `${i + 1}`)}</option>`).join("");
        add.disabled = !view.options.length;
        columns();
        if (!view.options.length) say(tr(addCard(config, 0).error), "bad");
      } catch {
        say(tr(addCard(null, 0).error), "bad");
      }
    };
    box.addEventListener("close", () => box.remove());
    box.addEventListener("change", (e) => { e.stopPropagation(); if (e.target === dash) load(); if (e.target === view) columns(); });
    box.addEventListener("input", (e) => e.stopPropagation());
    box.addEventListener("click", async (e) => {
      e.stopPropagation();
      const v = e.target.value;
      if (e.target.tagName !== "BUTTON") return;
      if (v === "no") box.close();
      if (v === "open") { box.close(); history.pushState(null, "", `/${dash.value || "lovelace"}/${config.views[view.value].path || view.value}`); window.dispatchEvent(new CustomEvent("location-changed")); }
      if (v !== "add" && v !== "undo") return;
      e.target.disabled = true;
      try {
        /* si rilegge subito prima di scrivere, per non cancellare modifiche fatte nel frattempo */
        const now = await this._hass.callWS({ type: "lovelace/config", url_path: path(), force: true });
        const next = v === "undo" ? { config: before } : addCard(now, Number(view.value), column.value === "" ? null : Number(column.value), type.value);
        if (next.error) { say(tr(next.error), "bad"); e.target.disabled = false; return; }
        await this._hass.callWS({ type: "lovelace/config/save", url_path: path(), config: next.config });
        if (v === "add") { before = now; config = next.config; say(tr("Card aggiunta alla plancia."), "ok"); }
        else { say(tr("Plancia rimessa com'era.")); add.disabled = false; }
        box.querySelector("[value=undo]").hidden = box.querySelector("[value=open]").hidden = v !== "add";
        box.querySelector("[value=undo]").disabled = false;
      } catch (err) {
        say(tr("Non salvato: {e}", { e: (err && err.message) || err }), "bad");
        e.target.disabled = false;
      }
    });
    this.shadowRoot.appendChild(box);
    box.showModal();
    let list = [];
    try { list = await this._hass.callWS({ type: "lovelace/dashboards/list" }); } catch { /* resta la plancia predefinita */ }
    const all = [...list.filter((d) => d.mode !== "yaml").map((d) => [d.url_path, d.title || d.url_path]), ...(list.some((d) => d.url_path === "lovelace") ? [] : [["", tr("Plancia predefinita")]])];
    dash.innerHTML = all.map(([u, t]) => `<option value="${esc(u)}">${esc(t)}</option>`).join("");
    const main = this._hass.panels && this._hass.defaultPanel;
    if (all.some(([u]) => u === main)) dash.value = main;
    await load();
  }

  _dialog(kind) {
    const box = document.createElement("dialog");
    const out = kind === "export";
    box.innerHTML = `<h2>${out ? tr("Configurazione") : tr("Importa configurazione")}</h2><p class="lead">${out ? tr("Copiala per conservarla o per usarla altrove.") : tr("Incolla qui una configurazione copiata. Sostituisce quella attuale quando premi Salva.")}</p><textarea ${out ? "readonly" : ""}></textarea><div class="line"><button type="button" class="btn p" value="ok">${out ? tr("Copia") : tr("Importa")}</button><button type="button" class="btn" value="no">${tr("Chiudi")}</button><span class="note"></span></div>`;
    const area = box.querySelector("textarea"), note = box.querySelector(".note");
    if (out) area.value = JSON.stringify(normalizeConfig(this._draft), null, 2);
    box.addEventListener("close", () => box.remove());
    box.addEventListener("click", (e) => {
      e.stopPropagation();
      const v = e.target.value;
      if (v === "no") box.close();
      if (v !== "ok") return;
      if (out) {
        area.select();
        (navigator.clipboard ? navigator.clipboard.writeText(area.value) : Promise.reject()).catch(() => document.execCommand("copy")).finally(() => { note.textContent = tr("Copiata"); });
        return;
      }
      try {
        const data = JSON.parse(area.value);
        if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
        this._draft = normalizeConfig(data);
        box.close();
        this._changed();
      } catch {
        note.textContent = tr("Il testo non è una configurazione valida");
        note.className = "note bad";
      }
    });
    this.shadowRoot.appendChild(box);
    box.showModal();
  }
}

if (!customElements.get("casa-energia-panel")) customElements.define("casa-energia-panel", CasaEnergiaPanel);

