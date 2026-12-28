import { BASE_STYLE, useData, useSection, esc, nowMinutes } from "./art.js";
import { LOOKS, CHART_KINDS, computeModel, normalizeConfig, fmtPower, fmtNum, duration } from "./model.js";
import { drawScene, icon } from "./draw.js";
import { tr, setLang, langOf } from "./i18n.js";
import { watchConfig, saveConfig } from "./store.js";

const LOCAL = "casa-energia:aspetto"; // scelte di chi non è amministratore: solo su questo dispositivo
const CSS = `
.ff{animation:flow 1.4s linear infinite}.ff.rev{animation-direction:reverse}.rot{animation:spin 2s linear infinite}
.no-unit .k-unit{display:none}[hidden]{display:none!important}.bar{grid-auto-columns:minmax(72px,1fr);overflow-x:auto;scrollbar-width:none}.bar>div{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.sec{border-top:1px solid var(--hair)}
.lh{display:flex;align-items:center;gap:5px;padding:13px 16px 9px;font-size:11px;font-weight:500;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}
.lh .i{width:16px;height:16px;color:#ffd166}
.ld{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:0 12px 14px}
.ld>div{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:11px 2px 9px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.015));color:#8996a4;cursor:pointer;min-width:0}
.ld>div.on{color:#f2f5f8;border-color:color-mix(in srgb,var(--c) 45%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--c) 18%,transparent),rgba(255,255,255,.02))}
.ld .on>.i{color:var(--c);filter:drop-shadow(0 0 5px color-mix(in srgb,var(--c) 70%,transparent))}
.ld .on::after{content:"";position:absolute;bottom:-1px;width:24px;height:2px;border-radius:2px;background:var(--c)}
.ld small{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;color:var(--mut)}
.ld b{font-size:21px;font-weight:300;white-space:nowrap}.ld u{text-decoration:none;font-size:11px;margin-left:2px;color:var(--mut)}
.ld em{font-style:normal;font-size:10px;color:var(--c);line-height:12px;min-height:12px}
.ld .tg{margin-top:2px;transform:scale(.8)}
.bk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding:12px 16px}
.bk>div{cursor:pointer}
.bk p{display:flex;justify-content:space-between;margin:0 0 6px;font-size:12px;color:var(--mut)}
.tr{position:relative;height:14px;border-radius:7px;background:rgba(255,255,255,.09);overflow:hidden}
.tr i{position:absolute;inset:0 auto 0 0;border-radius:7px;background:linear-gradient(90deg,#1f9d6b,#4ade80);box-shadow:0 0 10px #4ade80}
.dis .tr i{background:linear-gradient(90deg,#b97a10,#fbbf24);box-shadow:0 0 10px #fbbf24}
.tr b{position:absolute;right:7px;top:0;font-size:11px;line-height:14px;font-weight:600}
.alert{padding:0 16px 12px;font-size:12px;color:#fbbf24;text-align:center}
.v,[data-e]:not([data-e=""]){cursor:pointer}
.v span.line{font-size:14px;color:#f2f5f8}
.ask{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(5,9,13,.7)}
.ask>div{margin:20px;padding:18px;border-radius:14px;background:#1b242d;box-shadow:0 0 0 1px rgba(255,255,255,.12);text-align:center;max-width:300px}
.ask button,.empty button{min-height:42px;padding:0 18px;margin:12px 5px 0;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:none;color:#f2f5f8;font:inherit;cursor:pointer}
.ask .yes,.empty button{background:#0b66b3;border-color:#0b66b3}
.empty{padding:40px 24px;text-align:center;color:#cbd5df}
.pop .charts{grid-template-columns:repeat(3,minmax(0,1fr))}
`;

const CROP = { casa: "0 126 420 315", sezione: "0 124 420 315", schema: "0 0 420 432" };
const CHART_THUMBS = {
  curva: '<path d="M6 38C14 37 16 34 20 33S24 18 27 18 31 32 36 33 46 36 50 34 54 8 58 8 62 28 67 31 74 34 78 34" fill="none" stroke="#ffc44d" stroke-width="2"/>',
  barre: [12, 14, 20, 26, 18, 12, 10, 14, 24, 34, 30, 16].map((h, i) => `<rect x="${7 + i * 6}" y="${42 - h}" width="4" height="${h}" rx="1" fill="${h > 24 ? "#ff5a4a" : h > 13 ? "#ffb938" : "#35c98b"}"/>`).join(""),
  striscia: ["#23899a", "#2bb8a6", "#ffc44d", "#ff8a3c", "#2bb8a6", "#1f6f8b", "#23899a", "#ffc44d", "#ff4d40", "#ffc44d", "#2bb8a6", "#23899a"].map((c, i) => `<rect x="${6 + i * 6}" y="16" width="6.2" height="16" fill="${c}"/>`).join(""),
};

let serial = 0;
/* Impianto di esempio per le miniature, finché non ci sono sensori configurati. */
const SAMPLE = normalizeConfig({ solar: [{ entity: "sensor.s1" }, { entity: "sensor.s2" }], battery: { power: "sensor.b", soc: "sensor.soc" }, batteries: [{ soc: "sensor.soc" }, { soc: "sensor.soc" }], grid: { power: "sensor.g" }, home: { power: "sensor.h" }, loads: [{ kind: "pdc", power: "sensor.p" }, { kind: "car", power: "sensor.p" }, { kind: "wash", power: "sensor.p" }] });
const SAMPLE_STATES = Object.fromEntries(Object.entries({ s1: 2100, s2: 3300, b: -2100, soc: 73, g: -420, h: 2850, p: 900 }).map(([k, v]) => [`sensor.${k}`, { state: String(v), attributes: {} }]));

const read = () => { try { return JSON.parse(localStorage.getItem(LOCAL)) || {}; } catch { return {}; } };
const bold = (p) => `<b>${p.n}<u>${p.u}</u></b>`;

class CasaEnergiaCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._prefix = `ce${++serial}`;
    this._config = null;
    this._draft = null;
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
  }

  static getStubConfig() { return {}; }
  setConfig(config) { this._yaml = config || {}; }
  getCardSize() { return 14; }

  /* La pagina di gestione mostra qui la bozza non ancora salvata. */
  set draft(config) { this._draft = config ? normalizeConfig(config) : null; this._key = this._key == null ? null : ""; this._render(true); }

  set hass(hass) {
    this._hass = hass;
    const lang = setLang(langOf(hass));
    if (lang !== this._lang) { this._lang = lang; this._key = null; this._seen = null; this._use = null; }
    if (!this._unwatch) this._unwatch = watchConfig(hass, (config, error) => { this._config = config; this._error = error; this._key = this._key == null ? null : ""; this._render(true); });
    this._render();
  }

  connectedCallback() {
    this._timer = setInterval(() => this._render(true), 30000);
    if (this._hass && !this._unwatch) this.hass = this._hass;
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    if (this._unwatch) this._unwatch();
    this._unwatch = null;
  }

  _effective() {
    const base = this._draft || this._config;
    if (!base || this._draft || (this._hass.user && this._hass.user.is_admin)) return base;
    const mine = read();
    return normalizeConfig({ ...base, ...mine, chart: { ...base.chart, ...mine.chart } });
  }

  _entities(c) {
    return [...c.solar.map((x) => x.entity), ...c.batteries.flatMap((x) => [x.soc, x.charge, x.discharge, x.remaining]), c.battery.power, c.battery.soc, c.battery.voltage,
      c.grid.power, c.grid.voltage, c.home.power, c.pdc.mode, c.status.alarm, c.status.cloud, ...c.indicators.map((x) => x.entity), ...c.loads.flatMap((x) => [x.power, x.switch]), "sun.sun"].filter(Boolean);
  }

  _render(force) {
    if (!this._hass) return;
    const c = this._effective();
    if (!c) {
      this.shadowRoot.innerHTML = `<style>${BASE_STYLE}${CSS}</style><ha-card><div class="empty">${this._error ? `Casa Energia: ${esc(tr(this._error))}` : tr("Carico la configurazione…")}</div></ha-card>`;
      this._key = null;
      return;
    }
    const seen = this._entities(c).map((id) => this._hass.states[id]);
    if (!force && this._seen && seen.length === this._seen.length && seen.every((s, i) => s === this._seen[i])) return;
    this._seen = seen;
    const now = Date.now();
    const m = computeModel(c, this._hass.states, now);
    this._model = m;
    this._c = c;

    if (!m.solar.length && !m.battery && !m.grid && !m.loads.length && !m.home && !m.indicators.length) {
      const admin = this._hass.user && this._hass.user.is_admin;
      this.shadowRoot.innerHTML = `<style>${BASE_STYLE}${CSS}</style><ha-card><div class="empty"><h2>Casa Energia</h2><p>${tr("Non è ancora configurato nessun sensore.")}</p>${admin ? '<button type="button" data-act="manage">' + tr("Gestisci sensori") + "</button>" : `<p>${tr("Chiedi a un amministratore di configurarla.")}</p>`}</div></ha-card>`;
      this._key = null;
      return;
    }

    /* Il disegno si rifà solo quando cambia qualcosa di visibile, così le animazioni non ripartono. */
    const sig = JSON.stringify([c.look, c.car, c.panels, c.sky, this._sky(c), m.heat, m.solar.map((x) => [x.name, x.w > 10]), Math.round((m.solarTotal || 0) / 250),
      m.grid && m.grid.dir, m.battery && [m.battery.dir, m.banks.map((b) => Math.round((b.level || 0) / 4)), Math.round((m.battery.soc || 0) / 4)],
      m.loads.map((l) => [l.kind, l.active]), m.home && m.home.w > 10, c.look === "schema" ? [m.solar.map((x) => x.w), m.grid, m.home, m.battery && [m.battery.w, m.battery.soc]] : 0,
      c.look === "sezione" ? m.loads.filter((l) => l.kind === "plug").map((l) => Math.round((l.w || 0) / 20)) : 0]);
    if (this._key == null || this._built !== c.look) { this._build(); this._built = c.look; this._key = ""; }
    const stage = this.shadowRoot.querySelector(".stage");
    const attrs = this._attrs(c, m);
    for (const [k, v] of Object.entries(attrs)) if (stage.getAttribute(k) !== v) stage.setAttribute(k, v);
    stage.classList.toggle("no-unit", !m.pdc);
    if (sig !== this._key) this.shadowRoot.querySelector("[data-p=scene]").innerHTML = drawScene(m, c, this._prefix);
    this._key = sig;
    const order = c.ui.order.join();
    if (stage.dataset.order !== order) {
      for (const k of c.ui.order) stage.appendChild(stage.querySelector(`:scope > [data-p=${k === "values" ? "below" : k}]`));
      stage.dataset.order = order;
    }
    const parts = { ...this._parts(c, m, now), chart: this._chart(c) };
    if (!c.ui.bar) parts.bar = "";
    if (!c.ui.values) parts.over = parts.below = "";
    if (!c.ui.banks) parts.banks = "";
    if (!c.ui.loads) parts.loads = "";
    this.shadowRoot.querySelector("[data-p=bar]").hidden = !c.ui.bar;
    for (const [k, v] of Object.entries(parts)) {
      const slot = this.shadowRoot.querySelector(`[data-p=${k}]`);
      if (slot._html !== v) { slot.innerHTML = v; slot._html = v; }
    }
  }

  _build() {
    this.shadowRoot.innerHTML = `<style>${BASE_STYLE}${CSS}</style><ha-card class="quick"><div class="scn stage"><div class="scene"><div class="in"><div data-p="scene"></div><div data-p="pv"></div><div data-p="over"></div></div><div class="top"><div class="hd"><span class="box">${icon("generic")}</span><div data-p="title"></div><div class="clk" data-p="clk"></div></div><div class="bar" data-p="bar"></div></div></div><div data-p="below"></div><div data-p="banks"></div><div data-p="loads"></div><div data-p="chart"></div></div><button type="button" class="pal" data-act="palette" aria-label="${tr("Cambia aspetto")}">${icon("palette")}</button><div class="pop" role="dialog" hidden></div></ha-card>`;
    /* nello schema l'intestazione sta sopra il disegno, non dentro */
    if (this._c.look === "schema") this.shadowRoot.querySelector(".top").style.position = "static", this.shadowRoot.querySelector(".scene").prepend(this.shadowRoot.querySelector(".top"));
  }

  _sky(c) {
    if (c.sky !== "auto") return c.sky === "day" ? "giorno" : "notte";
    const h = this._hass, zone = h.config && h.config.time_zone;
    const now = nowMinutes(zone), sun = h.states["sun.sun"];
    const at = (key, fallback) => { const d = new Date((sun && sun.attributes && sun.attributes[key]) || NaN); return Number.isNaN(d.getTime()) ? fallback : nowMinutes(zone, d); };
    const rise = at("next_rising", 450), set = at("next_setting", 1050);
    const near = (t) => { const d = Math.abs(now - t); return Math.min(d, 1440 - d) <= 40; };
    if (near(rise)) return "alba";
    if (near(set)) return "tramonto";
    return (rise < set ? now > rise && now < set : now > rise || now < set) ? "giorno" : "notte";
  }

  _attrs(c, m) {
    const pv = Math.min(1, (m.solarTotal || 0) / 6000);
    const panels = c.panels && m.solar.length > 0;
    return {
      "data-look": { casa: "fedele", sezione: "mista", schema: "schema" }[c.look], "data-fn": m.heat, "data-run": m.pdc && m.pdc.active ? "on" : "off",
      "data-sky": this._sky(c), "data-color": "grigio", "data-solar": panels ? "on" : "off", "data-pv": panels && m.solarTotal > 30 ? "on" : "off",
      "data-none": m.pdc ? "dhw" : "dhw floor", "data-hide": "dhw floor hz",
      style: `--hz:55;--acc:${this._headline(m).color};--pvp:${pv.toFixed(1)}`,
    };
  }

  _headline(m) {
    const b = m.battery, sunny = m.solarTotal > 30;
    const fromGrid = m.grid && m.grid.dir === "import" && m.grid.w > 150;
    let title = "Casa Energia", color = "#a7b2be";
    if (sunny && !fromGrid && !(b && b.dir === "discharge")) [title, color] = [tr("Tutto dal sole"), "#4ade80"];
    else if (b && b.dir === "discharge" && !fromGrid) [title, color] = [tr("Si va a batteria"), "#fbbf24"];
    else if (fromGrid) [title, color] = [sunny ? tr("Sole e rete") : tr("Si preleva dalla rete"), "#818cf8"];
    const out = m.grid && m.grid.dir === "export" ? fmtPower(m.grid.w) : null;
    let sub = "";
    if (b && b.dir === "charge") sub = out ? tr("la batteria si carica e avanzano {p}", { p: `${out.n} ${out.u}` }) : tr("la batteria si carica");
    else if (b && b.dir === "discharge" && b.hours !== null) sub = tr("autonomia {t}", { t: duration(b.hours) });
    else if (out) sub = tr("avanzano {p}", { p: `${out.n} ${out.u}` });
    else if (m.pdc && m.pdc.active) sub = m.heat === "dhw" ? tr("la pompa di calore scalda l'acqua") : tr("la pompa di calore è in funzione");
    return { title, sub, color };
  }

  _parts(c, m, now) {
    const h = this._headline(m), b = m.battery, g = m.grid;
    const zone = this._hass.config && this._hass.config.time_zone;
    const hm = (t) => new Date(t).toLocaleTimeString(this._lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });
    const bar = [
      m.solar.length && !c.status.hide.sun && ["sun", tr("Sole"), "#ffd166", m.solarTotal > 30],
      b && !c.status.hide.bat && ["bat", { charge: tr("Carica"), discharge: tr("Scarica"), idle: esc(c.battery.name || tr("Batteria")) }[b.dir], b.dir === "discharge" ? "#fbbf24" : "#4ade80", b.dir !== "idle"],
      g && !c.status.hide.grid && ["grid", { export: tr("Immetto"), import: tr("Prelevo"), idle: esc(c.grid.name || tr("Rete")) }[g.dir], "#818cf8", g.dir !== "idle"],
      m.pdc && !c.status.hide.pdc && ["pdc", esc(m.pdc.name), "#ff8a3c", m.pdc.active],
      m.alarm !== undefined && ["alarm", tr("Allarmi"), "#f87171", m.alarm === true],
      m.cloud !== undefined && ["cloud", tr("Cloud"), "#4ade80", m.cloud === true],
      ...m.indicators.map((x) => [x.icon || "generic", esc(x.name), x.color, x.on, x.entity]),
    ].filter(Boolean).map(([i, l, col, on, entity]) => `<div class="${on ? "on" : ""}" data-e="${esc(entity || "")}" style="--c:${col}">${icon(i)}${l}</div>`).join("");

    const gridSub = g ? [{ export: tr("immetto"), import: tr("prelevo"), idle: tr("ferma") }[g.dir], g.v === null ? "" : `${fmtNum(g.v)} V`].filter(Boolean).join(" · ") : "";
    const batSub = b ? (b.dir === "idle" ? tr("a riposo") : `${b.dir === "charge" ? tr("carica") : tr("scarica")} ${fmtPower(b.w).n} ${fmtPower(b.w).u}`) : "";
    const batTime = b && b.until !== null ? (b.until - now < 86400000 ? tr(b.dir === "charge" ? "piena alle {t}" : "vuota alle {t}", { t: hm(b.until) }) : duration(b.hours)) : "";
    const soc = b && b.soc !== null ? { n: String(Math.round(b.soc)), u: "%" } : b ? fmtPower(b.w) : null;
    const solarLines = m.solar.length > 1 ? m.solar.slice(0, 4).map((s) => `<span class="line" data-e="${esc(s.entity)}">${esc(s.name)} ${fmtPower(s.w).n} ${fmtPower(s.w).u}</span>`).join("") : "";

    let over = "", below = "", pv = "";
    const box = (at, col, ic, label, inner, entity) => `<div class="v ${at}" data-e="${esc(entity)}" style="--c:${col}"><small>${icon(ic)}${label}</small>${inner}</div>`;
    const span = (...l) => l.filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join("");
    if (c.look === "casa") {
      if (m.solar.length) over += box("t a", "#ffd166", "sun", m.solar.length > 1 ? tr("Impianti") : esc(m.solar[0].name), solarLines || bold(fmtPower(m.solarTotal)), m.solar.length > 1 ? "" : m.solar[0].entity);
      if (b) over += box("t z", "#4ade80", "bat", esc(c.battery.name || tr("Batterie")), bold(soc) + span(batSub, batTime), c.battery.soc || (m.banks[0] && m.banks[0].soc) || c.battery.power);
      if (g) over += box("d a", "#818cf8", "grid", esc(c.grid.name || tr("Rete")), bold(fmtPower(g.w)) + span(gridSub), c.grid.power);
      if (m.home) over += box("d z", "#fb923c", "home", esc(c.home.name || tr("Casa")), bold(fmtPower(m.home.w)), c.home.power);
    } else if (c.look === "sezione") {
      const kv = (list) => (list.length ? `<div class="kv">${list.map(([ic, l, col, p, entity, ...sub]) => `<div data-e="${esc(entity)}" style="--c:${col}"><small>${icon(ic)}${esc(l)}</small>${bold(p)}${span(...sub)}</div>`).join("")}</div>` : "");
      const top = m.solar.slice(0, 2).map((s) => ["sun", s.name, "#ffd166", fmtPower(s.w), s.entity]);
      if (m.solar.length > 2) top[1] = ["sun", tr("Altri"), "#ffd166", fmtPower(m.solar.slice(1).reduce((a, s) => a + (s.w || 0), 0)), ""];
      if (m.home) top.push(["home", c.home.name || tr("Casa"), "#fb923c", fmtPower(m.home.w), c.home.power]);
      const low = [];
      if (g) low.push(["grid", c.grid.name || tr("Rete"), "#818cf8", fmtPower(g.w), c.grid.power, gridSub]);
      if (b) low.push(["bat", c.battery.name || tr("Batterie"), "#4ade80", soc, c.battery.soc || c.battery.power, batSub, b.v === null ? "" : `${fmtNum(b.v)} V`]);
      if (b && b.until !== null && b.until - now < 86400000) low.push(["wave", b.dir === "charge" ? tr("Piena alle") : tr("Vuota alle"), "#4ade80", { n: hm(b.until), u: "" }, "", tr("tra {t}", { t: duration(b.hours) })]);
      below = kv(top) + kv(low);
    }
    if (c.look !== "schema" && c.panels && m.solarTotal > 30) {
      const p = fmtPower(m.solarTotal);
      pv = `<span class="fv">${icon("sun")}FV ${p.n} ${p.u}<i style="--fill:${Math.min(1, m.solarTotal / 6000).toFixed(2)}"></i></span>`;
    }

    let banks = "";
    if (m.banks.length) {
      banks = `<div class="sec ${b.dir === "discharge" ? "dis" : ""}"><div class="bk">${m.banks.map((x) => `<div data-e="${esc(x.soc || x.charge)}"><p><span>${esc(x.name)}</span><span>${x.kwh === null ? "" : `${fmtNum(x.kwh)} kWh`}</span></p><div class="tr"><i style="width:${x.level || 0}%"></i><b>${x.level === null ? "–" : `${Math.round(x.level)}%`}</b></div></div>`).join("")}</div>${b.unbalanced ? `<div class="alert">${tr("⚠ Batterie sbilanciate: scarto {n} punti", { n: Math.round(b.spread) })}</div>` : ""}</div>`;
    }

    const tile = (l, i) => {
      const off = l.switch && l.on === false;
      const note = l.switch ? (l.on === null ? tr("non disponibile") : off ? tr("spenta") : l.active && l.w !== null ? tr("in funzione") : tr("accesa")) : l.kind === "pdc" && l.active ? (m.heat === "dhw" ? tr("acqua calda") : tr("riscaldamento")) : "";
      const p = l.text || (l.w === null ? { n: l.on ? "On" : "Off", u: "" } : fmtPower(l.w));
      return `<div class="${l.active || l.text ? "on" : ""}" data-e="${esc(l.power || l.switch)}" style="--c:${l.color}">${icon(l.icon || l.kind)}<small>${esc(l.name)}</small><b>${esc(p.n)}<u>${esc(p.u)}</u></b><em>${note}</em>${l.switch ? `<button type="button" class="tg" role="switch" aria-checked="${l.on === true}" aria-label="${esc(l.name)}" data-load="${i}" style="--pa:${l.color};--p2:#46525d"></button>` : ""}</div>`;
    };
    /* una sezione per ogni titolo scelto, nell'ordine in cui compare il primo riquadro */
    const groups = new Map();
    m.loads.forEach((l, i) => {
      const title = l.group || c.ui.loads_title || tr("Consumi adesso");
      groups.set(title, (groups.get(title) || "") + tile(l, i));
    });
    const loads = [...groups].map(([title, tiles]) => `<div class="sec"><div class="lh">${icon("generic")}${esc(title)}</div><div class="ld">${tiles}</div></div>`).join("");

    return { pv, over, below, banks, loads, bar, clk: hm(now), title: `<h2>${esc(c.title || h.title)}</h2>${h.sub ? `<p>${esc(h.sub)}</p>` : ""}` };
  }

  _chart(c) {
    const id = c.chart.entity || c.home.power;
    const st = this._hass.states[id];
    if (!c.chart.show || !st || !this._hass.callWS) return "";
    const unit = String(st.attributes.unit_of_measurement || "W").toLowerCase() === "kw" ? 1000 : 1;
    const now = Date.now();
    if (!this._use || this._use.id !== id) this._use = { id, next: 0, data: null };
    const use = this._use;
    if (now >= use.next && !use.busy) {
      use.busy = true;
      use.next = now + 300000;
      this._hass.callWS({ type: "history/history_during_period", start_time: new Date(now - 86400000).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true })
        .then((r) => { use.data = useData(r && r[id], unit, now); })
        .catch(() => { use.next = now + 60000; })
        .finally(() => { use.busy = false; this._render(true); });
    }
    if (!use.data) return "";
    const zone = this._hass.config && this._hass.config.time_zone;
    return useSection(use.data, c.chart.style, Math.max(260, Math.min(600, this.offsetWidth || 420)), zone, false).html;
  }

  /* ---------- tocchi ---------- */

  _click(e) {
    const path = e.composedPath().filter((n) => n instanceof Element);
    const hit = (sel) => path.find((n) => n.matches(sel));
    const load = hit("[data-load]");
    if (load) return this._toggle(this._model.loads[Number(load.dataset.load)]);
    const act = hit("[data-act]");
    if (act) return this._act(act.dataset.act, act);
    const look = hit("[data-look-pick]");
    if (look) return this._choose({ look: look.dataset.lookPick });
    const chart = hit("[data-chart]");
    if (chart) return this._choose({ chart: { style: chart.dataset.chart } });
    const key = hit("[data-key]");
    if (key) {
      const k = key.dataset.key;
      return this._choose(k === "chart" ? { chart: { show: !this._c.chart.show } } : { [k]: !this._c[k] });
    }
    if (hit(".pop, .ask")) return undefined;
    const entity = hit("[data-e]");
    if (entity && entity.getAttribute("data-e") && !this._draft) this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: entity.getAttribute("data-e") } }));
    return undefined;
  }

  _toggle(load) {
    if (this._draft || !load || load.on === null) return;
    const run = () => this._hass.callService("homeassistant", load.on ? "turn_off" : "turn_on", { entity_id: load.switch });
    if (!load.confirm) { run(); return; }
    const ask = document.createElement("div");
    ask.className = "ask";
    ask.innerHTML = `<div role="alertdialog">${tr(load.on ? "Spegnere {name}?" : "Accendere {name}?", { name: `<b>${esc(load.name)}</b>` })}<br><button type="button" data-ask="no">${tr("Annulla")}</button><button type="button" class="yes" data-ask="yes">${tr("Conferma")}</button></div>`;
    ask.addEventListener("click", (e) => {
      const a = e.target.dataset && e.target.dataset.ask;
      if (a === "yes") run();
      if (a || e.target === ask) ask.remove();
    });
    this.shadowRoot.querySelector("ha-card").appendChild(ask);
  }

  _act(act, el) {
    if (act === "manage") {
      history.pushState(null, "", "/casa-energia");
      window.dispatchEvent(new CustomEvent("location-changed"));
    } else if (act === "palette" || act === "close") {
      const pop = this.shadowRoot.querySelector(".pop");
      pop.hidden = act === "close" || !pop.hidden;
      if (!pop.hidden) this._pop();
    } else if (act === "save") this._save(el);
  }

  /* Miniatura vera di uno stile, con i valori di adesso (usata anche dalla pagina di gestione). */
  thumb(look, prefix) {
    if (!this._model) return '<span class="th"></span>';
    const empty = !this._model.solar.length && !this._model.battery && !this._model.grid;
    const c = { ...(empty ? { ...SAMPLE, sky: this._c.sky } : this._c), look };
    const m = empty ? computeModel(c, SAMPLE_STATES, Date.now()) : this._model;
    const { style, ...attrs } = this._attrs(c, m);
    const svg = drawScene(m, c, prefix).replace(/viewBox="0 0 420 \d+"/, `viewBox="${CROP[look]}" preserveAspectRatio="xMidYMid ${look === "schema" ? "meet" : "slice"}"`);
    return `<span class="th scn mini${m.pdc ? "" : " no-unit"}" ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(" ")} style="${style}">${svg}</span>`;
  }

  _pop() {
    const c = this._c, pop = this.shadowRoot.querySelector(".pop");
    const sw = (key, label, on) => `<div class="pvt"><span>${label}</span><button type="button" class="tg" role="switch" aria-label="${label}" aria-checked="${on}" data-key="${key}"></button></div>`;
    const admin = this._hass.user && this._hass.user.is_admin;
    pop.style.maxHeight = "none";
    pop.innerHTML = `<div class="ph"><strong>${tr("Aspetto della scheda")}</strong><button type="button" class="x" data-act="close" aria-label="${tr("Chiudi")}">${icon("close")}</button></div><div class="looks">${LOOKS.map(([k, l]) => `<button type="button" role="radio" aria-checked="${c.look === k}" data-look-pick="${k}">${this.thumb(k, `${this._prefix}p${k}`)}<em>${tr(l)}</em></button>`).join("")}</div>${sw("chart", tr("Grafico 24 ore"), c.chart.show)}${c.chart.show ? `<div class="looks charts" style="margin-top:12px">${CHART_KINDS.map(([k, l]) => `<button type="button" role="radio" aria-checked="${c.chart.style === k}" data-chart="${k}"><span class="th"><svg viewBox="0 0 84 48">${CHART_THUMBS[k]}</svg></span><em>${tr(l)}</em></button>`).join("")}</div>` : ""}${sw("car", tr("Auto nel disegno"), c.car)}${sw("panels", tr("Pannelli solari sul tetto"), c.panels)}<p>${admin ? tr("Salva vale per tutti gli utenti.") : tr("Salva vale solo su questo dispositivo.")}</p><div class="act"><div class="note" role="status"></div><button type="button" class="save" data-act="save">${tr("Salva")}</button>${admin ? '<button type="button" data-act="manage">⚙ ${tr("Gestisci sensori")}</button>' : ""}</div>`;
  }

  /* La scelta si vede subito; "Salva" la rende definitiva. */
  _choose(change) {
    const base = this._draft || this._config;
    const next = normalizeConfig({ ...base, ...change, chart: { ...base.chart, ...change.chart } });
    if (this._draft) this._draft = next;
    else if (this._hass.user && this._hass.user.is_admin) this._config = next;
    else {
      const mine = read();
      try { localStorage.setItem(LOCAL, JSON.stringify({ ...mine, ...change, chart: { ...mine.chart, ...change.chart } })); } catch { /* memoria piena o bloccata */ }
    }
    const lookChanged = change.look && this._c.look !== change.look;
    this._key = "";
    this._render(true);
    if (!this.shadowRoot.querySelector(".pop").hidden || lookChanged) { this.shadowRoot.querySelector(".pop").hidden = false; this._pop(); }
  }

  async _save(button) {
    const note = this.shadowRoot.querySelector(".note");
    button.disabled = true;
    try {
      if (this._hass.user && this._hass.user.is_admin && !this._draft) await saveConfig(this._hass, this._config);
      note.textContent = tr("Salvato");
      note.classList.remove("bad");
    } catch (e) {
      note.textContent = tr("Non salvato: {e}", { e: (e && e.message) || e });
      note.classList.add("bad");
    }
    button.disabled = false;
  }
}

if (!customElements.get("casa-energia-card")) {
  customElements.define("casa-energia-card", CasaEnergiaCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: "casa-energia-card", name: "Casa Energia", description: (setLang(navigator.language), tr("Fotovoltaico, batterie, rete e consumi con disegni animati")) });
}
