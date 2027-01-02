/* Calcoli della card: nessun DOM, provabili con node. Convenzioni (invert le scambia):
   rete > 0 = prelievo, batteria > 0 = scarica. Ogni elemento è facoltativo. */
import { tr, dec } from "./i18n.js";
import { PERIODS } from "./stats.js";
export { PERIODS };
export const LOOKS = [["casa", "Casa 3D"], ["sezione", "Casa in sezione"], ["schema", "Schema impianto"]];
export const CHART_KINDS = [["curva", "Curva"], ["barre", "Barre"], ["striscia", "Striscia"]];
const percent = (v, fallback) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(100, Math.round(v))) : fallback);

const PDC_IDLE = ["standby", "off", "idle", "remote_deactivation", "protection"];

/* Iconcina di ogni riquadro sul disegno: si può nascondere o ridimensionare (50–200%). */
export const ICON_BOXES = ["solar", "fv", "battery", "grid", "home"];
const icons = (v) => Object.fromEntries(ICON_BOXES.map((k) => {
  const x = (v && v[k]) || {};
  return [k, { show: x.show !== false, size: typeof x.size === "number" && Number.isFinite(x.size) ? Math.max(50, Math.min(200, Math.round(x.size))) : 100 }];
}));

/* Quanto è notte fonda: 0 al tramonto e all'alba, 1 a metà notte. Orari in minuti dalla mezzanotte. */
export function nightDepth(now, set, rise) {
  const len = (rise - set + 1440) % 1440, past = (now - set + 1440) % 1440;
  return len && past < len ? Math.sin((Math.PI * past) / len) : 0;
}

/* La luna: falce a 0, piena a 1. Il secondo arco è il confine tra luce e ombra. */
export function moonPath(f) {
  const r = 11.5, k = Math.round((-0.55 + 1.55 * Math.max(0, Math.min(1, f))) * 100) / 100;
  return `M0-${r}A${r} ${r} 0 0 0 0 ${r}A${Math.round(Math.abs(k) * r * 100) / 100} ${r} 0 0 ${k < 0 ? 1 : 0} 0-${r}z`;
}

export const CAR_COLORS = [["#d92f40", "Rosso"], ["#e3e8ec", "Bianco"], ["#2b3139", "Nero"], ["#8a949e", "Grigio"], ["#2b6fc4", "Blu"], ["#2f8f63", "Verde"]];
export const PDC_COLORS = [["", "Originale"], ["#ffffff", "Bianco"], ["#d9c49a", "Beige"], ["#6b737d", "Antracite"], ["#3a4047", "Nero"], ["#d9475a", "Rosso"], ["#4a8bd9", "Blu"], ["#4fae82", "Verde"]];
export const SKIES = [["auto", "Automatico"], ["day", "Sempre giorno"], ["night", "Sempre notte"]];
export const KINDS = [["generic", "Generico"], ["plug", "Prese"], ["pdc", "Pompa di calore"], ["car", "Auto"], ["wash", "Lavatrice"], ["dry", "Asciugatrice"], ["dish", "Lavastoviglie"], ["lamp", "Luci / giardino"], ["clima", "Climatizzatore"]];
export const KIND_COLOR = { generic: "#94a3b8", plug: "#5aa9ff", pdc: "#ff8a3c", car: "#22d3ee", wash: "#f472b6", dry: "#a78bfa", dish: "#c084fc", lamp: "#a3e635", clima: "#2dd4bf" };

export const SECTIONS = [["values", "Valori sotto il disegno"], ["banks", "Barre delle batterie"], ["loads", "Riquadri"], ["chart", "Grafico 24 ore"]];
export const CHART_COLORS = ["#ffd166", "#a5b4fc", "#4ade80", "#ff8a3c", "#22d3ee", "#f472b6"];
const POWER_UNITS = ["", "w", "kw", "mw"];
const order = (v) => [...new Set([...(Array.isArray(v) ? v : []), ...SECTIONS.map(([k]) => k)])].filter((k) => SECTIONS.some(([s]) => s === k));

/* Che unità serve a ogni campo: la potenza di adesso (W) non è l'energia accumulata (kWh). */
const UNITS = { power: ["w", "kw", "mw"], percent: ["%"], voltage: ["v"], capacity: ["ah", "wh", "kwh"], current: ["a", "ma"], energy: ["wh", "kwh", "mwh"], flow: ["w", "kw", "mw", "wh", "kwh", "mwh"] };
export function fieldKind(path) {
  if (path === "solar_today" || /_today$/.test(path)) return "energy";
  if (/^card1\.charts\.\d+\.entity$/.test(path)) return "flow";
  if (/^(solar\.\d+\.entity|batteries\.\d+\.(charge|discharge)|(battery|grid|home)\.power|chart\.entity2?)$/.test(path)) return "power";
  if (/(^|\.)soc$/.test(path)) return "percent";
  if (/\.voltage$/.test(path)) return "voltage";
  if (/\.current$/.test(path)) return "current";
  return /\.remaining$/.test(path) ? "capacity" : "";
}
export const unitFits = (kind, unit) => !kind || !unit || UNITS[kind].includes(String(unit).trim().toLowerCase());

const IDLE = 20; // W: sotto, rete e batteria sono ferme
const BALANCE = 10; // punti percentuali di scarto fra banchi

const str = (v) => (typeof v === "string" ? v.trim() : "");
const num = (v, d = null) => (v === "" || v === null || v === undefined || !Number.isFinite(Number(v)) ? d : Number(v));
const pick = (v, list) => (list.some(([k]) => k === v) ? v : list[0][0]);
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
/* Scritte della card che l'utente può cambiare, per pagina di gestione. La chiave è la frase italiana. */
export const TEXT_GROUPS = {
  aspetto: ["Tutto dal sole", "Si va a batteria", "Sole e rete", "Si preleva dalla rete", "la batteria si carica", "la batteria si carica e avanzano {p}", "autonomia {t}", "avanzano {p}", "la pompa di calore scalda l'acqua", "la pompa di calore è in funzione"],
  stato: ["Allarmi", "Cloud"],
  sole: ["Sole", "Impianti", "Altri", "FV", "oggi", "produce", "fermo"],
  batterie: ["Batterie", "Carica", "Scarica", "carica", "scarica", "a riposo", "piena alle {t}", "vuota alle {t}", "Piena alle", "Vuota alle", "tra {t}", "⚠ Batterie sbilanciate: scarto {n} punti"],
  rete: ["Immetto", "Prelevo", "immetto", "prelevo", "ferma", "consumo"],
  carichi: ["in funzione", "accesa", "spenta", "non disponibile", "in carica"],
  pdc: ["riscaldamento", "acqua calda"],
};
const TEXT_KEYS = Object.values(TEXT_GROUPS).flat();
/* La scritta scelta dall'utente, altrimenti quella tradotta. */
export function say(config, phrase, vars) {
  const own = config.texts && config.texts[phrase];
  return own ? own.replace(/\{(\w+)\}/g, (all, k) => (vars && k in vars ? vars[k] : all)) : tr(phrase, vars);
}

export const newId = () => Math.random().toString(36).slice(2, 9);
const list = (v, fn) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object").map((x) => ({ id: str(x.id) || newId(), name: str(x.name), show: x.show !== false, ...fn(x) })) : []);

/* Riquadri sopra il disegno spostati o ridimensionati: chiave "stile.riquadro", x e y in percentuale. */
export const BOXES = ["casa.solar", "casa.battery", "casa.grid", "casa.home", "casa.fv", "sezione.fv"];
const between = (v, min, max, d) => { const n = num(v, d); return n === d ? d : Math.round(Math.max(min, Math.min(max, n)) * 100) / 100; };
function boxes(raw) {
  const out = {};
  for (const key of BOXES) {
    const box = obj(obj(raw)[key]), x = between(box.x, 0, 100, null), y = between(box.y, 0, 100, null), s = between(box.s, 0.6, 1.6, 1);
    const at = x !== null && y !== null;
    if (at || s !== 1) out[key] = { ...(at ? { x, y } : {}), ...(s !== 1 ? { s } : {}) };
  }
  return out;
}

export function normalizeConfig(raw) {
  const c = obj(raw), ui = obj(c.ui), chart = obj(c.chart), grid = obj(c.grid), home = obj(c.home), bat = obj(c.battery), status = obj(c.status), pdc = obj(c.pdc);
  return {
    v: 1,
    title: str(c.title),
    boxes: boxes(c.boxes),
    align: Object.fromEntries(["solar", "battery", "grid", "home"].map((k) => [k, ["left", "center", "right"].includes(obj(c.align)[k]) ? obj(c.align)[k] : ""])),
    texts: Object.fromEntries(TEXT_KEYS.map((k) => [k, str(obj(c.texts)[k])]).filter(([, v]) => v)),
    look: pick(c.look, LOOKS),
    sky: pick(c.sky, SKIES),
    car: c.car !== false,
    car_color: pick(c.car_color, CAR_COLORS),
    charger: c.charger !== false,
    clima: c.clima !== false,
    security: { show: obj(c.security).show === true, entity: str(obj(c.security).entity), intrusion: str(obj(c.security).intrusion) },
    panels: c.panels !== false,
    ui: { box_alpha: percent(ui.box_alpha, 100), icons: icons(ui.icons), head: ui.head === true, bar: ui.bar !== false, values: ui.values !== false, banks: ui.banks !== false, loads: ui.loads !== false, loads_title: str(ui.loads_title), order: order(ui.order) },
    chart: { show: chart.show === true, style: pick(chart.style, CHART_KINDS), entity: str(chart.entity), title: str(chart.title), second: chart.second === true, entity2: str(chart.entity2), title2: str(chart.title2) },
    solar: list(c.solar, (x) => ({ entity: str(x.entity) })),
    solar_today: str(c.solar_today),
    card1: {
      title: str(obj(c.card1).title),
      charts: list(obj(c.card1).charts, (x) => ({ entity: str(x.entity), period: pick(x.period, PERIODS), style: pick(x.style, CHART_KINDS), color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : CHART_COLORS[0], invert: x.invert === true })),
    },
    batteries: list(c.batteries, (x) => ({ soc: str(x.soc), charge: str(x.charge), discharge: str(x.discharge), remaining: str(x.remaining), capacity_kwh: num(x.capacity_kwh) })),
    battery: { name: str(bat.name), power: str(bat.power), invert: !!bat.invert, soc: str(bat.soc), voltage: str(bat.voltage), capacity_kwh: num(bat.capacity_kwh), soc_full: num(bat.soc_full, 100), nominal_v: num(bat.nominal_v, 51.2),
      soc_method: bat.soc_method === "voltage" ? "voltage" : "soc", current: str(bat.current), full_v: num(bat.full_v, 55), full_a: num(bat.full_a, 12), v_empty: num(bat.v_empty, 48), v_full: num(bat.v_full, 55) },
    grid: { name: str(grid.name), power: str(grid.power), invert: !!grid.invert, voltage: str(grid.voltage), import_today: str(grid.import_today), export_today: str(grid.export_today) },
    home: { name: str(home.name), power: str(home.power) },
    pdc: { color: pick(pdc.color, PDC_COLORS), mode: str(pdc.mode), indoor: pdc.indoor === true, dhw: str(pdc.dhw), temp: str(pdc.temp) },
    loads: list(c.loads, (x) => {
      const kind = pick(x.kind, KINDS);
      return { kind, group: str(x.group), icon: str(x.icon), color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : KIND_COLOR[kind], power: str(x.power), switch: str(x.switch), threshold: num(x.threshold, 5), confirm: x.confirm !== false };
    }),
    status: { alarm: str(status.alarm), cloud: str(status.cloud), hide: Object.fromEntries(["sun", "bat", "grid", "pdc"].map((k) => [k, !!obj(status.hide)[k]])) },
    indicators: list(c.indicators, (x) => ({ icon: str(x.icon), color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : "#4ade80", entity: str(x.entity) })),
  };
}
export const defaultConfig = () => normalizeConfig({});

const known = (s) => !!s && !["unavailable", "unknown", ""].includes(s.state);
const value = (states, id) => (id && known(states[id]) ? num(states[id].state) : null);
const unit = (states, id) => String((states[id] && states[id].attributes && states[id].attributes.unit_of_measurement) || "").trim().toLowerCase();
const watts = (states, id) => {
  const v = value(states, id);
  return v === null || !unitFits("power", unit(states, id)) ? null : v * ({ kw: 1000, mw: 1000000 }[unit(states, id)] || 1);
};
const sum = (values) => (values.some((v) => v !== null) ? values.reduce((a, v) => a + (v || 0), 0) : null);
const mean = (values) => { const v = values.filter((x) => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

export function computeModel(config, states, now) {
  const c = config;
  const solar = c.solar.filter((x) => x.show && x.entity).map((x, i) => ({ ...x, name: x.name || tr("Impianto {n}", { n: i + 1 }), w: watts(states, x.entity) }));
  const solarTotal = sum(solar.map((x) => x.w));

  /* un contatore di energia, riportato in kWh */
  const energy = (id) => {
    const u = unit(states, id), v = value(states, id);
    return v === null || !unitFits("energy", u) ? null : v * ({ wh: 0.001, mwh: 1000 }[u] || 1);
  };
  const solarToday = energy(c.solar_today);

  let grid = null;
  if (c.grid.power) {
    const raw = watts(states, c.grid.power);
    const w = raw === null ? null : raw * (c.grid.invert ? -1 : 1);
    grid = { w, dir: w === null || Math.abs(w) <= IDLE ? "idle" : w > 0 ? "import" : "export", v: value(states, c.grid.voltage), imported: energy(c.grid.import_today), exported: energy(c.grid.export_today) };
  }

  const b = c.battery;
  const scale = (v) => (v === null ? null : Math.max(0, Math.min(100, (v * 100) / (b.soc_full || 100))));
  const banks = c.batteries.filter((x) => x.show && (x.soc || x.charge || x.discharge || x.remaining)).map((x, i) => {
    const rem = value(states, x.remaining), u = unit(states, x.remaining);
    return {
      ...x, name: x.name || tr("Batteria {n}", { n: i + 1 }),
      level: scale(value(states, x.soc)), raw: value(states, x.soc),
      kwh: rem === null ? null : u === "ah" ? (rem * b.nominal_v) / 1000 : u === "wh" ? rem / 1000 : rem,
      in: watts(states, x.charge), out: watts(states, x.discharge),
    };
  });

  /* Carica finita: tensione alta e corrente di carica ormai piccola (negativa = carica), anche se il BMS segna meno. */
  const volts = value(states, b.voltage);
  let amps = value(states, b.current);
  if (amps !== null) amps *= (unit(states, b.current) === "ma" ? 0.001 : 1) * (b.invert ? -1 : 1);
  const full = b.soc_method === "soc" && volts !== null && amps !== null && volts >= b.full_v && amps < 0 && amps > -b.full_a;
  if (full) for (const x of banks) if (x.level !== null) x.level = 100;

  let battery = null;
  if (banks.length || b.power || b.soc) {
    let w = watts(states, b.power);
    if (w !== null && b.invert) w = -w;
    if (w === null && !b.power) {
      const flows = banks.filter((x) => x.in !== null || x.out !== null);
      if (flows.length) w = flows.reduce((a, x) => a + (x.out || 0) - (x.in || 0), 0);
    }
    let soc = b.soc ? scale(value(states, b.soc)) : mean(banks.map((x) => x.level));
    if (b.soc_method === "voltage") soc = volts === null || b.v_full <= b.v_empty ? null : Math.max(0, Math.min(100, ((volts - b.v_empty) * 100) / (b.v_full - b.v_empty)));
    else if (full) soc = 100;
    const capacity = b.capacity_kwh || sum(banks.map((x) => x.capacity_kwh));
    const measured = b.soc_method === "soc" && banks.length && banks.every((x) => x.kwh !== null) ? sum(banks.map((x) => x.kwh)) : null;
    const kwh = measured !== null ? measured : capacity && soc !== null ? (soc / 100) * capacity : null;
    const dir = w === null || Math.abs(w) <= IDLE ? "idle" : w > 0 ? "discharge" : "charge";
    let hours = null;
    if (dir === "charge" && capacity && kwh !== null && soc < 99) hours = Math.max(0, capacity - kwh) / (-w / 1000);
    if (dir === "discharge" && kwh !== null) hours = kwh / (w / 1000);
    const levels = banks.map((x) => x.raw).filter((v) => v !== null);
    const spread = levels.length > 1 ? Math.max(...levels) - Math.min(...levels) : 0;
    battery = { w, dir, soc, kwh, hours, until: hours === null ? null : now + hours * 3600000, v: value(states, b.voltage), spread, unbalanced: spread > BALANCE };
  }

  const loads = c.loads.filter((x) => x.show && (x.power || x.switch)).map((x) => {
    const s = x.power ? states[x.power] : null;
    const isPower = !x.power || (x.power.split(".")[0] !== "binary_sensor" && POWER_UNITS.includes(unit(states, x.power)) && (!known(s) || num(s.state) !== null));
    const w = isPower ? watts(states, x.power) : null;
    const text = isPower ? null : reading(s);
    const sw = x.switch ? states[x.switch] : null;
    const on = x.switch ? (known(sw) ? sw.state === "on" : null) : null;
    return { ...x, name: x.name || tr(KINDS.find(([k]) => k === x.kind)[1]), w, on, text, active: w !== null ? w > x.threshold : on === true || (!x.switch && lit(s)) };
  });

  const modeState = c.pdc.mode && known(states[c.pdc.mode]) ? states[c.pdc.mode].state : "";
  const pdc = loads.find((x) => x.kind === "pdc") || null;
  /* Il circolatore da solo consuma qualche decina di watt: se il sensore della funzione dice che la pompa
     è ferma, comanda lui e non il consumo. */
  if (pdc && PDC_IDLE.includes(modeState)) pdc.active = false;
  const heat = !pdc || !pdc.active ? "standby" : ["dhw", "thermal_disinfection"].includes(modeState) ? "dhw" : "heating";

  return {
    indicators: c.indicators.filter((x) => x.show && x.entity).map((x, i) => ({ ...x, name: x.name || tr("Spia {n}", { n: i + 1 }), on: lit(states[x.entity]) })),
    solar, solarTotal, solarToday, grid, banks, battery, loads, pdc, heat,
    tank: tank(c.pdc, states, heat),
    guard: guard(c.security, states),
    home: c.home.power ? { w: watts(states, c.home.power) } : null,
    alarm: c.status.alarm ? flag(states[c.status.alarm]) : undefined,
    cloud: c.status.cloud ? flag(states[c.status.cloud]) : undefined,
  };
}
/* Bollitore in casa (facoltativo): scalda l'acqua se lo dice il suo sensore o la funzione della pompa di calore. */
function tank(cfg, states, heat) {
  if (!cfg.indoor) return null;
  const s = states[cfg.dhw];
  return { on: heat === "dhw" || lit(s) || (known(s) && s.state === "dhw"), temp: value(states, cfg.temp), entity: cfg.dhw || cfg.temp || cfg.mode };
}
/* Sirena sul disegno: null = non mostrata, -1 = stato ignoto, 0 = disinserito, 1 = inserito, 2 = intrusione.
   La centrale dà tutti gli stati; il sensore di intrusione, se c'è, vale sopra di essa. */
function guard(cfg, states) {
  if (!cfg.show || (!cfg.entity && !cfg.intrusion)) return null;
  const trip = states[cfg.intrusion], s = states[cfg.entity];
  if (known(trip) && ["on", "triggered", "alarm"].includes(trip.state)) return 2;
  if (!cfg.entity) return known(trip) ? 0 : -1;
  if (!known(s)) return -1;
  if (s.state === "triggered") return 2;
  return /^armed|^(pending|on)$/.test(s.state) ? 1 : 0;
}
/* acceso, aperto, attivo o sopra zero */
const lit = (s) => known(s) && (["on", "open", "home", "playing", "heating", "cooling", "warning", "error", "alarm", "problem"].includes(s.state) || Number(s.state) > 0 && !(s.attributes && s.attributes.unit_of_measurement));
function reading(s) {
  if (!known(s)) return { n: "–", u: "" };
  const v = num(s.state);
  if (v === null) return { n: ({ on: tr("Acceso"), off: tr("Spento"), open: tr("Aperto"), closed: tr("Chiuso") })[s.state] || s.state, u: "" };
  return { n: dec(Math.round(v * 10) / 10), u: String((s.attributes && s.attributes.unit_of_measurement) || "") };
}
const flag = (s) => (known(s) ? ["on", "warning", "error", "alarm"].includes(s.state) : null);

export function fmtPower(w) {
  if (w === null || w === undefined || !Number.isFinite(w)) return { n: "–", u: "" };
  const a = Math.abs(w);
  return a < 1000 ? { n: String(Math.round(a)), u: "W" } : { n: dec((a / 1000).toFixed(2)), u: "kW" };
}
export const fmtNum = (v, d = 1) => (v === null || v === undefined ? "–" : dec(v.toFixed(d)));
export function duration(h) {
  if (h === null) return "";
  if (h >= 48) return tr("{n} giorni", { n: Math.round(h / 24) });
  const min = Math.round(h * 60);
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
}
