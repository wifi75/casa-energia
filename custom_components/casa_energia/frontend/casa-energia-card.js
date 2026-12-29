import { BASE_STYLE, esc, nowMinutes } from "./art.js";
import { chartBox, listenCharts, CHART_CSS } from "./charts.js";
import "./casa-energia-card1.js";
import { LOOKS, CHART_KINDS, computeModel, normalizeConfig, fmtPower, fmtNum, duration, say, moonPath, nightDepth } from "./model.js";
import { drawScene, icon } from "./draw.js";
import { tr, setLang, langOf } from "./i18n.js";
import { watchConfig, saveConfig } from "./store.js";

const LOCAL = "casa-energia:aspetto"; // scelte di chi non è amministratore: solo su questo dispositivo
const MOON_RISE = 62; // di quanto sale la luna a notte fonda, nelle misure del disegno

const CSS = `
.ff{animation:scorri 1.25s linear infinite}.ff.rev{animation-direction:reverse}@keyframes scorri{to{stroke-dashoffset:-32}}.rot{animation:spin 2s linear infinite}
.no-unit .k-unit{display:none}[hidden]{display:none!important}.bar{grid-auto-columns:minmax(72px,1fr);overflow-x:auto;scrollbar-width:none}.bar>div{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.sec{border-top:1px solid var(--hair)}
${CHART_CSS}
.two{border-top:1px solid var(--hair)}
.nohead .hd{display:none}.nohead .top{padding-top:10px}.stage.nohead .top::before{inset:0 0 -10px}
.stage.nohead:not([data-look=schema]) .in{margin-top:-9%!important}
.nohead .pal{top:auto;bottom:8px;right:auto;left:50%;transform:translateX(-50%);width:24px;height:24px;border-radius:50%;background:rgba(10,18,28,.55)}
.nohead .pal .i{width:15px;height:15px}
.bolla{animation:bolla 2.2s linear infinite}@keyframes bolla{from{transform:translateY(0);opacity:1}to{transform:translateY(var(--su));opacity:.1}}@media (prefers-reduced-motion:reduce){.bolla{animation:none}}
.calore{animation:calore 1.8s ease-in-out infinite}@keyframes calore{0%{transform:translateY(5px);opacity:0}40%{opacity:1}100%{transform:translateY(-7px);opacity:0}}.goccia{animation:goccia .9s linear infinite}@keyframes goccia{from{transform:translateY(0);opacity:1}to{transform:translateY(22px);opacity:.15}}.onda{animation:onda 1.6s linear infinite}@keyframes onda{to{transform:translateX(24px)}}.alone{animation:alone 1.8s ease-out infinite;transform-origin:0 0}@keyframes alone{from{transform:scale(.94);opacity:.8}to{transform:scale(1.18);opacity:0}}@media (prefers-reduced-motion:reduce){.calore,.goccia,.onda,.alone{animation:none}}
.polsa{animation:polsa 1.8s ease-in-out infinite}@keyframes polsa{50%{opacity:.6}}
.guard-blink{animation:guard .8s steps(1) infinite}@keyframes guard{50%{opacity:0}}@media (prefers-reduced-motion:reduce){.guard-blink{animation:none}}
.stage.nohead[data-look=schema] .pal{left:auto;right:8px;transform:none}
.blink{animation:bl 1s ease-in-out infinite}@keyframes bl{50%{opacity:.15}}
:is(.v,.kv>div)[data-al=left]{text-align:left}:is(.v,.kv>div)[data-al=center]{text-align:center}:is(.v,.kv>div)[data-al=right]{text-align:right}
:is(.v,.kv>div)[data-al=left] small{justify-content:flex-start}:is(.v,.kv>div)[data-al=center] small{justify-content:center}:is(.v,.kv>div)[data-al=right] small{justify-content:flex-end}
:is(.v,.fv){font-variant-numeric:tabular-nums}
.v{--bw:min(42%,162px);width:max-content;max-width:var(--bw);overflow-wrap:normal}.stage:not([data-sky=notte]) .v.t::before,.v[data-moved]::before{inset:-4px -6px}.v span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fv,.fv[data-moved]{width:max-content;justify-content:center;white-space:nowrap}
.fv{gap:6px;padding:3px 9px 3px 7px;right:auto;left:50%;transform:translateX(-50%)}.fv em{font-style:normal}.fv b{font-size:15px;font-weight:700}.fv .now{color:#ffd23f}.fv>span+s+span{color:#cbd5df}.fv>span+s+span b{color:#fff}.fv s{width:1px;height:14px;background:rgba(255,255,255,.28);text-decoration:none}.fv.wide em{display:none}
:is(.v,.fv)[data-moved]{right:auto;bottom:auto;max-width:none;transform:none;transform-origin:top left;margin:0}
.v[data-moved]::before{content:"";position:absolute;z-index:-1;inset:-7px -8px;border-radius:12px}
/* sfondo dei riquadri: --bg va da 1 (pieno) a 0 (trasparente), lo sceglie il cursore in «Stile e grafico» */
.stage .v.v[data-box]::before{content:"";position:absolute;z-index:-1;border-radius:12px;background:rgba(12,24,38,calc(.66*var(--bg,0)));box-shadow:0 0 0 1px rgba(255,255,255,calc(.14*var(--bg,0)))}
.stage .fv[data-box]{background:rgba(24,22,12,calc(.86*var(--bg,0)));box-shadow:0 0 0 1px rgba(255,209,82,calc(.6*var(--bg,0))),0 0 14px rgba(255,200,60,calc(.4*var(--bg,0)));text-shadow:0 1px 6px rgba(5,10,16,.9)}
:host([preview]) .stage .v.v[data-box]:hover::before,:host([preview]) .stage .fv[data-box]:hover{box-shadow:0 0 0 1.5px #5aa9ff}
/* di giorno il cielo è chiaro: senza sfondo serve un'ombra più decisa sotto le scritte */
.stage[data-sky=giorno] .v[data-box]{text-shadow:0 1px 2px rgba(5,22,45,.95),0 0 4px rgba(5,22,45,.9),0 0 10px rgba(5,22,45,.75)}.stage[data-look=fedele] .v[data-box]{text-shadow:0 1px 2px rgba(5,14,28,.95),0 0 4px rgba(5,14,28,.9),0 0 10px rgba(5,14,28,.75)}
[data-sky=notte] .astro{transform:translate(calc(var(--sx) - var(--rise,0px)*.6),calc(var(--sy) - var(--rise,0px)));transition:transform 2s}
/* nella casa 3D i valori delle batterie stanno accanto alle batterie, in piccolo (se non li si è spostati) */
.stage[data-look=fedele] .v.t.z:not([data-moved]){left:2.5%;right:auto;top:73.5%;text-align:left;display:grid;grid-template-columns:auto auto;justify-content:start;align-items:baseline;column-gap:4px}.stage[data-look=fedele] .v.t.z:not([data-moved]) small{justify-content:flex-start;margin:0;font-size:10px;gap:3px}.stage[data-look=fedele] .v.t.z:not([data-moved]) small .i{width:calc(11px*var(--ico,1));height:calc(11px*var(--ico,1))}.stage[data-look=fedele] .v.t.z:not([data-moved]) b{font-size:12.5px;font-weight:700;line-height:1.1;margin:0;white-space:nowrap}.stage[data-look=fedele] .v.t.z:not([data-moved]) span{grid-column:1/-1;font-size:9.5px;line-height:1.25;margin:0}
.stage[data-look=fedele]:has(.v.d.a span+span) .v.t.z:not([data-moved]){top:70%}
.stage[data-look=fedele] .v.d.a:not([data-moved]):has(span+span){top:79%}
.v.t.a{transform-origin:top left}.v.t.z{transform-origin:top right}.v.d.a{transform-origin:bottom left}.v.d.z{transform-origin:bottom right}
:host([preview]) :is(.v,.fv)[data-box] *{cursor:move!important}
:host([preview]) :is(.v,.fv)[data-box]{cursor:move!important;touch-action:none;user-select:none;pointer-events:auto}
:host([preview]) [data-go],:host([preview]) .scene [data-e]:not([data-e=""]){cursor:pointer;pointer-events:auto}
:host([preview]) [data-go]:hover{outline:2px solid #5aa9ff;outline-offset:-2px;border-radius:8px}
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
/* righe dei riquadri più vicine; ogni iconcina ha la sua grandezza (--ico) */
.stage .v b{line-height:1.05;margin-top:1px}.stage .v span{line-height:1.2;margin-top:1px}.kv b{line-height:1.05;margin-top:3px}.kv span{line-height:1.2;margin-top:2px}
.stage .v small .i,.kv small .i{width:calc(17px*var(--ico,1));height:calc(17px*var(--ico,1))}.stage .fv svg{width:calc(16px*var(--ico,1));height:calc(16px*var(--ico,1))}
.ask{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(5,9,13,.7)}
.ask>div{margin:20px;padding:18px;border-radius:14px;background:#1b242d;box-shadow:0 0 0 1px rgba(255,255,255,.12);text-align:center;max-width:300px}
.ask button,.empty button{min-height:42px;padding:0 18px;margin:12px 5px 0;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:none;color:#f2f5f8;font:inherit;cursor:pointer}
.ask .yes,.empty button{background:#0b66b3;border-color:#0b66b3}
.empty{padding:40px 24px;text-align:center;color:#cbd5df}
.pop .charts{grid-template-columns:repeat(3,minmax(0,1fr))}
/* tavolozza: fondo più chiaro della card, card oscurata dietro, un riquadro per ogni gruppo */
.pop{background:#2b3643;border:1px solid rgba(255,255,255,.22);box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 0 100vmax rgba(3,6,10,.72);--pb:#2b3643;--pl:rgba(255,255,255,.16)}
.pop .grp{margin-top:12px;padding:12px;border-radius:14px;background:#151c24;border:1px solid rgba(255,255,255,.08)}
.pop .grp h5{margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8fc3ff}
.pop .grp .pvt{margin:0;padding:0;border:0}.pop .grp .pvt+.pvt{margin-top:12px;padding-top:12px;border-top:1px solid var(--pl)}
.pop .grp .charts{margin-top:14px;padding-top:14px;border-top:1px solid var(--pl)}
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
    for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) this.shadowRoot.addEventListener(type, (e) => this._drag(e));
    listenCharts(this);
  }

  static getStubConfig() { return {}; }
  setConfig(config) { this._yaml = config || {}; }
  getCardSize() { return 14; }

  /* La pagina di gestione mostra qui la bozza non ancora salvata. */
  set draft(config) { this.toggleAttribute("preview", !!config); this._draft = config ? normalizeConfig(config) : null; this._key = this._key == null ? null : ""; this._render(true); }

  set hass(hass) {
    this._hass = hass;
    const lang = setLang(langOf(hass));
    if (lang !== this._lang) { this._lang = lang; this._key = null; this._seen = null; this._use = null; }
    if (!this._unwatch) this._unwatch = watchConfig(hass, (config, error) => { this._config = config; this._error = error; this._key = this._key == null ? null : ""; this._render(true); });
    this._render();
  }

  connectedCallback() {
    this._timer = setInterval(() => this._render(true), 30000);
    /* Le larghezze dei riquadri si misurano: se la card nasce nascosta o prima dei caratteri,
       si rimisura appena compare, senza aspettare un dato nuovo (le scritte si spostavano sotto gli occhi). */
    this._width = 0;
    this._size = new ResizeObserver(() => {
      const width = this.offsetWidth;
      if (width !== this._width) { this._width = width; if (width) this._refit(); }
    });
    this._size.observe(this);
    if (document.fonts) document.fonts.ready.then(() => this._refit());
    if (this._hass && !this._unwatch) this.hass = this._hass;
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    if (this._size) this._size.disconnect();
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
    return [...c.solar.map((x) => x.entity), ...c.batteries.flatMap((x) => [x.soc, x.charge, x.discharge, x.remaining]), c.grid.import_today, c.grid.export_today, c.battery.power, c.battery.soc, c.battery.voltage, c.battery.current,
      c.grid.power, c.grid.voltage, c.home.power, c.solar_today, c.pdc.mode, c.pdc.dhw, c.pdc.temp, c.security.entity, c.security.intrusion, c.status.alarm, c.status.cloud, ...c.indicators.map((x) => x.entity), ...c.loads.flatMap((x) => [x.power, x.switch]), "sun.sun"].filter(Boolean);
  }

  _render(force) {
    if (!this._hass || this._grab) return; // con un riquadro afferrato non si ridisegna: sparirebbe da sotto il mouse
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
    const sig = JSON.stringify([m.guard, m.tank && [m.tank.on, Math.round(m.tank.temp ?? -1)], c.car_color, c.pdc.color, c.charger, c.clima, c.look === "casa" ? m.loads.filter((l) => l.kind === "car").map((l) => Math.round((l.w ?? -100) / 100)) : 0, c.look, c.car, c.panels, c.sky, this._sky(c), m.heat, m.solar.map((x) => [x.name, x.w > 10]), Math.round((m.solarTotal || 0) / 250),
      m.grid && m.grid.dir, m.battery && [m.battery.dir, m.banks.map((b) => Math.round((b.level || 0) / 4)), Math.round(m.battery.soc || 0)],
      m.loads.map((l) => [l.kind, l.active]), m.home && m.home.w > 10, c.look === "schema" ? [m.solar.map((x) => x.w), m.grid, m.home, m.battery && [m.battery.w, m.battery.soc]] : 0,
      c.look === "sezione" ? m.loads.filter((l) => l.kind === "plug").map((l) => Math.round((l.w || 0) / 20)) : 0, c.texts, c.look === "schema" ? [c.grid.name, c.home.name, c.battery.name] : 0]);
    if (this._key == null || this._built !== c.look) { this._build(); this._built = c.look; this._key = ""; }
    const stage = this.shadowRoot.querySelector(".stage");
    const attrs = this._attrs(c, m);
    for (const [k, v] of Object.entries(attrs)) if (stage.getAttribute(k) !== v) stage.setAttribute(k, v);
    stage.classList.toggle("no-unit", !m.pdc);
    /* senza titolo e orologio il disegno sale e l'ingranaggio sta in basso al centro del disegno */
    stage.classList.toggle("nohead", !c.ui.head);
    const pal = this.shadowRoot.querySelector(".pal"), home = c.ui.head ? this.shadowRoot.querySelector("ha-card") : this.shadowRoot.querySelector(".scene");
    if (pal.parentNode !== home) home.appendChild(pal);
    if (sig !== this._key) this.shadowRoot.querySelector("[data-p=scene]").innerHTML = drawScene(m, c, this._prefix);
    this._key = sig;
    const moon = moonPath(this._depth(c));
    for (const el of this.shadowRoot.querySelectorAll("[data-p=scene] .moon")) if (el.getAttribute("d") !== moon) el.setAttribute("d", moon);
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
      if (slot._html !== v) {
        slot.innerHTML = v;
        slot._html = v;
        for (const el of slot.querySelectorAll("[data-place]")) el.style.cssText += `;${el.dataset.place}`;
        if (k === "over" || k === "pv") this._fit(slot, c);
      }
    }
  }

  _refit() {
    if (!this._c || this._grab) return;
    for (const k of ["pv", "over"]) {
      const slot = this.shadowRoot.querySelector(`[data-p=${k}]`);
      if (slot) this._fit(slot, this._c);
    }
  }

  /* Larghezze fisse ma strette: si misura una copia col valore più lungo che ci può stare.
     Non dipendono dai valori, quindi il riquadro non si muove mai quando cambiano. */
  _fit(slot, c) {
    const later = (p) => say(c, p, { t: "88:88" });
    const spare = { bat: later("vuota alle {t}"), grid: `${say(c, "immetto")} · 888,8 V` };
    const longer = [[say(c, "carica"), say(c, "scarica")], [say(c, "a riposo"), `${say(c, "scarica")} 88,88 kW`], [say(c, "ferma"), say(c, "immetto")], [say(c, "prelevo"), say(c, "immetto")]];
    for (const el of slot.querySelectorAll(".v,.fv")) {
      const copy = el.cloneNode(true), texts = [], walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) texts.push(walk.currentNode);
      const kind = /(^|\.)battery$/.test(el.dataset.box) ? "bat" : /(^|\.)grid$/.test(el.dataset.box) ? "grid" : "";
      for (const t of texts) {
        let v = t.nodeValue;
        if (v === "\u00a0") v = spare[kind] || v;
        for (const [from, to] of longer) if (v.startsWith(from) && !v.startsWith(to)) v = v.replace(from, () => to);
        const percent = t.parentElement.tagName === "B" && t.nextSibling && t.nextSibling.textContent.trim() === "%";
        v = percent ? "100" : v.replace(/\d{1,2}:\d{2}|\d+(?:[.,]\d+)?/g, (n) => (n.includes(":") ? "88:88" : "88,88"));
        if (v.trim() === "W") v = v.replace("W", "kW");
        t.nodeValue = v.replace(/(88,88\s?)W\b/g, "$1kW");
      }
      copy.style.cssText += ";visibility:hidden;width:max-content;min-width:0;left:0;right:auto";
      el.after(copy);
      const measured = copy.offsetWidth;
      /* card nascosta (altra vista, scheda in secondo piano): misurerebbe zero. Resta la larghezza delle scritte, si rimisura dopo. */
      if (!measured) { copy.remove(); slot._html = null; continue; }
      const width = `${measured + 1}px`;
      el.style.width = width;
      el.style.setProperty("--bw", width); // il limite destro dei riquadri spostati usa la larghezza vera
      copy.remove();
    }
  }

  _build() {
    this.shadowRoot.innerHTML = `<style>${BASE_STYLE}${CSS}</style><ha-card class="quick"><div class="scn stage"><div class="scene"><div class="in"><div data-p="scene"></div><div data-p="pv"></div><div data-p="over"></div></div><div class="top"><div class="hd"><span class="box">${icon("generic")}</span><div data-p="title"></div><div class="clk" data-p="clk"></div></div><div class="bar" data-p="bar"></div></div></div><div data-p="below"></div><div data-p="banks"></div><div data-p="loads"></div><div data-p="chart"></div></div><button type="button" class="pal" data-act="palette" aria-label="${tr("Cambia aspetto")}">${icon("gear")}</button><div class="pop" role="dialog" hidden></div></ha-card>`;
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

  /* 0…1: quanto la notte è fonda, per alzare e riempire la luna. Con «Sempre notte» è piena. */
  _depth(c) {
    if (this._sky(c) !== "notte") return 0;
    if (c.sky === "night") return 1;
    const h = this._hass, zone = h.config && h.config.time_zone, sun = h.states["sun.sun"];
    const at = (key, fallback) => { const d = new Date((sun && sun.attributes && sun.attributes[key]) || NaN); return Number.isNaN(d.getTime()) ? fallback : nowMinutes(zone, d); };
    return nightDepth(nowMinutes(zone), at("next_setting", 1050), at("next_rising", 450));
  }

  _attrs(c, m) {
    const pv = Math.min(1, (m.solarTotal || 0) / 6000);
    const panels = c.panels && m.solar.length > 0;
    return {
      "data-look": { casa: "fedele", sezione: "mista", schema: "schema" }[c.look], "data-fn": m.heat, "data-run": m.pdc && m.pdc.active ? "on" : "off",
      "data-sky": this._sky(c), "data-color": "grigio", "data-solar": panels ? "on" : "off", "data-pv": panels && m.solarTotal > 30 ? "on" : "off",
      "data-none": m.pdc ? "dhw" : "dhw floor", "data-hide": "dhw floor hz",
      style: `--bg:${(100 - c.ui.box_alpha) / 100};--rise:${Math.round(this._depth(c) * MOON_RISE)}px;--hz:55;--acc:${this._headline(m, c).color};--pvp:${pv.toFixed(1)}`,
    };
  }

  _headline(m, c) {
    const b = m.battery, sunny = m.solarTotal > 30;
    const fromGrid = m.grid && m.grid.dir === "import" && m.grid.w > 150;
    let title = "Casa Energia", color = "#a7b2be";
    if (sunny && !fromGrid && !(b && b.dir === "discharge")) [title, color] = [say(c, "Tutto dal sole"), "#4ade80"];
    else if (b && b.dir === "discharge" && !fromGrid) [title, color] = [say(c, "Si va a batteria"), "#fbbf24"];
    else if (fromGrid) [title, color] = [sunny ? say(c, "Sole e rete") : say(c, "Si preleva dalla rete"), "#818cf8"];
    const out = m.grid && m.grid.dir === "export" ? fmtPower(m.grid.w) : null;
    let sub = "";
    if (b && b.dir === "charge") sub = out ? say(c, "la batteria si carica e avanzano {p}", { p: `${out.n} ${out.u}` }) : say(c, "la batteria si carica");
    else if (b && b.dir === "discharge" && b.hours !== null) sub = say(c, "autonomia {t}", { t: duration(b.hours) });
    else if (out) sub = say(c, "avanzano {p}", { p: `${out.n} ${out.u}` });
    else if (m.pdc && m.pdc.active) sub = m.heat === "dhw" ? say(c, "la pompa di calore scalda l'acqua") : say(c, "la pompa di calore è in funzione");
    return { title, sub, color };
  }

  _parts(c, m, now) {
    const h = this._headline(m, c), b = m.battery, g = m.grid;
    const zone = this._hass.config && this._hass.config.time_zone;
    const hm = (t) => new Date(t).toLocaleTimeString(this._lang, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });
    /* dove porta il tocco nella pagina di gestione: pagina, voce da aprire e campo da selezionare */
    const go = (page, id, field) => ` data-go="${page}" data-id="${esc(id)}" data-field="${esc(field)}"`;
    const at = (key, id, name) => `${key}.${c[key].findIndex((x) => x.id === id)}.${name}`;
    const bar = [
      m.solar.length && !c.status.hide.sun && ["sun", say(c, "Sole"), "#ffd166", m.solarTotal > 30, "", go("sole", "", "text:Sole")],
      b && !c.status.hide.bat && ["bat", { charge: say(c, "Carica"), discharge: say(c, "Scarica"), idle: c.battery.name || say(c, "Batterie") }[b.dir], b.dir === "discharge" ? "#fbbf24" : "#4ade80", b.dir !== "idle", "", go("batterie", "", b.dir === "idle" ? "battery.name" : `text:${b.dir === "charge" ? "Carica" : "Scarica"}`)],
      g && !c.status.hide.grid && ["grid", { export: say(c, "Immetto"), import: say(c, "Prelevo"), idle: c.grid.name || tr("Rete") }[g.dir], "#818cf8", g.dir !== "idle", "", go("rete", "", g.dir === "idle" ? "grid.name" : `text:${g.dir === "export" ? "Immetto" : "Prelevo"}`)],
      m.pdc && !c.status.hide.pdc && ["pdc", m.pdc.name, "#ff8a3c", m.pdc.active, "", go("pdc", m.pdc.id, at("loads", m.pdc.id, "name"))],
      m.alarm !== undefined && ["alarm", say(c, "Allarmi"), "#f87171", m.alarm === true, "", go("stato", "", "text:Allarmi")],
      m.cloud !== undefined && ["cloud", say(c, "Cloud"), "#4ade80", m.cloud === true, "", go("stato", "", "text:Cloud")],
      ...m.indicators.map((x) => [x.icon || "generic", x.name, x.color, x.on, x.entity, go("stato", x.id, at("indicators", x.id, "name"))]),
    ].filter(Boolean).map(([i, l, col, on, entity, to]) => `<div class="${on ? "on" : ""}" data-e="${esc(entity)}"${to} style="--c:${col}">${icon(i)}${esc(l)}</div>`).join("");

    const gridSub = g ? [{ export: say(c, "immetto"), import: say(c, "prelevo"), idle: say(c, "ferma") }[g.dir], g.v === null ? "" : `${fmtNum(g.v)} V`].filter(Boolean).join(" · ") : "";
    /* kWh di oggi: freccia in giù quello preso dalla rete, in su quello immesso */
    const gridToday = g ? [["↓", g.imported], ["↑", g.exported]].filter(([, v]) => v !== null).map(([a, v]) => `${a}${fmtNum(v)}`).join(" ") : "";
    const gridDay = gridToday ? `${say(c, "oggi")} ${gridToday} kWh` : "";
    const batSub = b ? (b.dir === "idle" ? say(c, "a riposo") : `${b.dir === "charge" ? say(c, "carica") : say(c, "scarica")} ${fmtPower(b.w).n} ${fmtPower(b.w).u}`) : "";
    const batTime = b && b.until !== null ? (b.until - now < 86400000 ? say(c, b.dir === "charge" ? "piena alle {t}" : "vuota alle {t}", { t: hm(b.until) }) : duration(b.hours)) : "";
    const soc = b && b.soc !== null ? { n: String(Math.round(b.soc)), u: "%" } : b ? fmtPower(b.w) : null;
    const solarLines = m.solar.length > 1 ? m.solar.slice(0, 4).map((s) => `<span class="line" data-e="${esc(s.entity)}"${go("sole", s.id, at("solar", s.id, "name"))}>${esc(s.name)} ${fmtPower(s.w).n} ${fmtPower(s.w).u}</span>`).join("") : "";

    let over = "", below = "", pv = "";
    const al = (k) => (k && c.align[k] ? ` data-al="${c.align[k]}"` : "");
    const place = (name) => {
      const key = `${c.look}.${name}`, b = c.boxes[key] || {};
      const style = [b.x === undefined ? "" : `left:${name === "fv" ? `${b.x}%` : `min(${b.x}%, calc(100% - var(--bw) * ${b.s || 1}))`};top:${b.y}%`, b.s ? `scale:${b.s}` : ""].filter(Boolean).join(";");
      return ` data-box="${key}"${b.x === undefined ? "" : " data-moved"}${style ? ` data-place="${style}"` : ""}`;
    };
    const boxOf = (to) => (/data-field="(?:solar|text:Altri)/.test(to) ? "solar" : /battery\.name/.test(to) ? "battery" : /grid\.name/.test(to) ? "grid" : /home\.name/.test(to) ? "home" : "");
    const ico = (k, name) => {
      const o = c.ui.icons[k];
      if (o && !o.show) return "";
      return o && o.size !== 100 ? icon(name).replace('class="i"', `class="i" style="--ico:${o.size / 100}"`) : icon(name);
    };
    const box = (pos, col, ic, label, inner, entity, to, key) => `<div class="v ${pos}"${al(key)}${place(key)} data-e="${esc(entity)}"${to} style="--c:${col}"><small>${ico(key, ic)}${label}</small>${inner}</div>`;
    const span = (...l) => l.filter(Boolean).map((t) => `<span>${esc(t)}</span>`).join("");
    if (c.look === "casa") {
      if (m.solar.length) over += box("t a", "#ffd166", "sun", esc(m.solar.length > 1 ? say(c, "Impianti") : m.solar[0].name), solarLines || bold(fmtPower(m.solarTotal)), m.solar.length > 1 ? "" : m.solar[0].entity, m.solar.length > 1 ? go("sole", "", "text:Impianti") : go("sole", m.solar[0].id, at("solar", m.solar[0].id, "name")), "solar");
      if (b) over += box("t z", "#4ade80", "bat", esc(c.battery.name || say(c, "Batterie")), bold(soc) + span(batSub || "\u00a0", batTime || "\u00a0"), c.battery.soc || (m.banks[0] && m.banks[0].soc) || c.battery.power, go("batterie", "", "battery.name"), "battery");
      if (g) over += box("d a", "#818cf8", "grid", esc(c.grid.name || say(c, "Rete")), bold(fmtPower(g.w)) + span(gridSub || "\u00a0") + (gridDay ? span(gridDay) : ""), c.grid.power, go("rete", "", "grid.name"), "grid");
      if (m.home) over += box("d z", "#fb923c", "home", esc(c.home.name || say(c, "Casa")), bold(fmtPower(m.home.w)), c.home.power, go("rete", "", "home.name"), "home");
    } else if (c.look === "sezione") {
      const kv = (list) => (list.length ? `<div class="kv">${list.map(([ic, l, col, p, entity, to, ...sub]) => `<div${al(boxOf(to))} data-e="${esc(entity)}"${to} style="--c:${col}"><small>${ico(boxOf(to), ic)}${esc(l)}</small>${bold(p)}${span(...sub)}</div>`).join("")}</div>` : "");
      const top = m.solar.slice(0, 2).map((s) => ["sun", s.name, "#ffd166", fmtPower(s.w), s.entity, go("sole", s.id, at("solar", s.id, "name"))]);
      if (m.solar.length > 2) top[1] = ["sun", say(c, "Altri"), "#ffd166", fmtPower(m.solar.slice(1).reduce((a, s) => a + (s.w || 0), 0)), "", go("sole", "", "text:Altri")];
      if (m.home) top.push(["home", c.home.name || say(c, "Casa"), "#fb923c", fmtPower(m.home.w), c.home.power, go("rete", "", "home.name")]);
      const low = [];
      if (g) low.push(["grid", c.grid.name || say(c, "Rete"), "#818cf8", fmtPower(g.w), c.grid.power, go("rete", "", "grid.name"), gridSub, gridDay]);
      if (b) low.push(["bat", c.battery.name || say(c, "Batterie"), "#4ade80", soc, c.battery.soc || c.battery.power, go("batterie", "", "battery.name"), batSub, b.v === null ? "" : `${fmtNum(b.v)} V`]);
      if (b && b.until !== null && b.until - now < 86400000) low.push(["wave", b.dir === "charge" ? say(c, "Piena alle") : say(c, "Vuota alle"), "#4ade80", { n: hm(b.until), u: "" }, "", go("batterie", "", `text:${b.dir === "charge" ? "Piena alle" : "Vuota alle"}`), say(c, "tra {t}", { t: duration(b.hours) })]);
      below = kv(top) + kv(low);
    }
    if (c.look !== "schema" && c.panels && (m.solarTotal > 30 || m.solarToday > 0)) {
      const p = fmtPower(m.solarTotal);
      const today = m.solarToday === null ? "" : `<s></s><span>${esc(say(c, "oggi"))} <b>${fmtNum(m.solarToday)}</b> kWh</span>`;
      pv = `<span class="fv${today ? " wide" : ""}"${place("fv")}${go("sole", "", "text:FV")}>${ico("fv", "sun")}<span><em>${esc(say(c, "FV"))}</em> <b class="now">${p.n}</b> ${p.u}</span>${today}</span>`;
    }

    let banks = "";
    if (m.banks.length) {
      banks = `<div class="sec ${b.dir === "discharge" ? "dis" : ""}"><div class="bk">${m.banks.map((x) => `<div data-e="${esc(x.soc || x.charge)}"${go("batterie", x.id, at("batteries", x.id, "name"))}><p><span>${esc(x.name)}</span><span>${x.kwh === null ? "" : `${fmtNum(x.kwh)} kWh`}</span></p><div class="tr"><i style="width:${x.level || 0}%"></i><b>${x.level === null ? "–" : `${Math.round(x.level)}%`}</b></div></div>`).join("")}</div>${b.unbalanced ? `<div class="alert"${go("batterie", "", "text:⚠ Batterie sbilanciate: scarto {n} punti")}>${esc(say(c, "⚠ Batterie sbilanciate: scarto {n} punti", { n: Math.round(b.spread) }))}</div>` : ""}</div>`;
    }

    const tile = (l, i) => {
      const off = l.switch && l.on === false;
      const note = l.switch ? (l.on === null ? say(c, "non disponibile") : off ? say(c, "spenta") : l.active && l.w !== null ? say(c, "in funzione") : say(c, "accesa")) : l.kind === "pdc" && l.active ? (m.heat === "dhw" ? say(c, "acqua calda") : say(c, "riscaldamento")) : "";
      const p = l.text || (l.w === null ? { n: l.on ? "On" : "Off", u: "" } : fmtPower(l.w));
      return `<div class="${l.active || l.text ? "on" : ""}" data-e="${esc(l.power || l.switch)}"${go("carichi", l.id, at("loads", l.id, "name"))} style="--c:${l.color}">${icon(l.icon || l.kind)}<small>${esc(l.name)}</small><b>${esc(p.n)}<u>${esc(p.u)}</u></b><em>${esc(note)}</em>${l.switch ? `<button type="button" class="tg" role="switch" aria-checked="${l.on === true}" aria-label="${esc(l.name)}" data-load="${i}" style="--pa:${l.color};--p2:#46525d"></button>` : ""}</div>`;
    };
    /* una sezione per ogni titolo scelto, nell'ordine in cui compare il primo riquadro */
    const groups = new Map();
    m.loads.forEach((l, i) => {
      const title = l.group || c.ui.loads_title || tr("Consumi adesso");
      const to = l.group ? go("carichi", l.id, at("loads", l.id, "group")) : go("aspetto", "", "ui.loads_title");
      const group = groups.get(title) || { to, tiles: "" };
      groups.set(title, { ...group, tiles: group.tiles + tile(l, i) });
    });
    const loads = [...groups].map(([title, { to, tiles }]) => `<div class="sec"><div class="lh"${to}>${icon("generic")}${esc(title)}</div><div class="ld">${tiles}</div></div>`).join("");

    return { pv, over, below, banks, loads, bar, clk: hm(now), title: `<div${go("aspetto", "", "title")}><h2>${esc(c.title || h.title)}</h2>${h.sub ? `<p>${esc(h.sub)}</p>` : ""}</div>` };
  }

  /* Uno o due grafici: il secondo, se attivato senza sensore, mostra i prelievi dalla rete. */
  _chart(c) {
    if (!c.chart.show || !this._hass.callWS) return "";
    const second = c.chart.entity2 || c.grid.power;
    const list = [{ id: c.chart.entity || c.home.power, title: c.chart.title, fallback: tr("Consumi ultime 24 ore"), field: "chart.title", color: "#ffd166" }];
    if (c.chart.second && second) list.push({ id: second, title: c.chart.title2, fallback: second === c.grid.power ? tr("Prelievi ultime 24 ore") : "", field: "chart.title2", color: "#a5b4fc" });
    const shown = list.filter((x) => this._hass.states[x.id]);
    const two = shown.length > 1;
    const width = Math.max(260, Math.min(600, this.offsetWidth || 420)) - (two ? 22 : 0);
    /* il grafico disegna solo valori positivi: un sensore segnato al contrario va girato */
    const flip = (id) => (id === c.grid.power && c.grid.invert) || (id === c.battery.power && c.battery.invert);
    const html = shown.map((x, n) => chartBox(this, { ...x, style: c.chart.style, flip: flip(x.id), small: two, width, quiet: true }, n)).join("");
    return two ? `<div class="two">${html}</div>` : html;
  }

  /* ---------- tocchi ---------- */

  /* Solo nell'anteprima: i riquadri sul disegno si trascinano; al rilascio la pagina li memorizza. */
  _drag(e) {
    if (e.type === "pointerdown") {
      this._dragged = false;
      const el = this._draft && e.button === 0 && e.composedPath().find((n) => n instanceof Element && n.matches("[data-box]"));
      if (!el) return;
      const r = el.getBoundingClientRect(), area = el.offsetParent.getBoundingClientRect();
      this._grab = { el, area, x: e.clientX, y: e.clientY, left: r.left - area.left, top: r.top - area.top, w: r.width, h: r.height, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch { /* puntatore non più attivo */ }
      return;
    }
    const g = this._grab;
    if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (e.type === "pointermove" && e.buttons === 0 && !g.moved) { this._grab = null; return; } // rilasciato fuori
    if (e.type === "pointermove") {
      if (!g.moved && Math.hypot(dx, dy) < 4) return;
      g.moved = true;
      const pct = (v, size, total) => Math.round((Math.max(0, Math.min(total - size, v)) / total) * 10000) / 100;
      g.to = { x: pct(g.left + dx, g.w, g.area.width), y: pct(g.top + dy, g.h, g.area.height) };
      g.el.setAttribute("data-moved", "");
      g.el.style.left = `${g.to.x}%`;
      g.el.style.top = `${g.to.y}%`;
      return;
    }
    this._grab = null;
    if (!g.moved) return;
    this._dragged = true; // il rilascio non deve valere anche come tocco
    this.dispatchEvent(new CustomEvent("casa-energia-move", { detail: { key: g.el.dataset.box, ...g.to } }));
  }

  _click(e) {
    const path = e.composedPath().filter((n) => n instanceof Element);
    const hit = (sel) => path.find((n) => n.matches(sel));
    /* nell'anteprima un tocco porta alle impostazioni di ciò che si è toccato */
    if (this._dragged) { this._dragged = false; return undefined; }
    if (this._draft && !hit(".pop, .pal, [data-act]")) {
      const to = hit("[data-go]"), drawn = hit('[data-e]:not([data-e=""])');
      const detail = to ? { page: to.dataset.go, id: to.dataset.id, field: to.dataset.field } : drawn ? { entity: drawn.getAttribute("data-e") } : null;
      if (detail) this.dispatchEvent(new CustomEvent("casa-energia-go", { detail }));
      return undefined;
    }
    const load = hit("[data-load]");
    if (load && !this._draft) return this._toggle(this._model.loads[Number(load.dataset.load)]);
    const act = hit("[data-act]");
    if (act) return this._act(act.dataset.act, act);
    const look = hit("[data-look-pick]");
    if (look) return this._choose({ look: look.dataset.lookPick });
    const chart = hit("[data-chart]");
    if (chart) return this._choose({ chart: { style: chart.dataset.chart } });
    const key = hit("[data-key]");
    if (key) {
      const k = key.dataset.key;
      if (k === "chart2") return this._choose({ chart: { second: !this._c.chart.second } });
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
    pop.innerHTML = `<div class="ph"><strong>${tr("Aspetto della scheda")}</strong><button type="button" class="x" data-act="close" aria-label="${tr("Chiudi")}">${icon("close")}</button></div><div class="grp"><h5>${tr("Stile del disegno")}</h5><div class="looks">${LOOKS.map(([k, l]) => `<button type="button" role="radio" aria-checked="${c.look === k}" data-look-pick="${k}">${this.thumb(k, `${this._prefix}p${k}`)}<em>${tr(l)}</em></button>`).join("")}</div></div><div class="grp">${sw("chart", tr("Grafico 24 ore"), c.chart.show)}${c.chart.show ? sw("chart2", tr("Secondo grafico"), c.chart.second) : ""}${c.chart.show ? `<div class="looks charts">${CHART_KINDS.map(([k, l]) => `<button type="button" role="radio" aria-checked="${c.chart.style === k}" data-chart="${k}"><span class="th"><svg viewBox="0 0 84 48">${CHART_THUMBS[k]}</svg></span><em>${tr(l)}</em></button>`).join("")}</div>` : ""}</div><div class="grp">${sw("car", tr("Auto nel disegno"), c.car)}${sw("panels", tr("Pannelli solari sul tetto"), c.panels)}</div><p>${admin ? tr("Salva vale per tutti gli utenti.") : tr("Salva vale solo su questo dispositivo.")}</p><div class="act"><div class="note" role="status"></div><button type="button" class="save" data-act="save">${tr("Salva")}</button>${admin ? `<button type="button" data-act="manage">⚙ ${tr("Gestisci sensori")}</button>` : ""}</div>`;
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
