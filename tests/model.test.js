import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { computeModel, moonPath, nightDepth, normalizeConfig, defaultConfig, fmtPower, duration , fieldKind, unitFits, say } from "../custom_components/casa_energia/frontend/model.js";

const st = (v, unit = "W", extra = {}) => ({ state: String(v), attributes: { unit_of_measurement: unit, ...extra } });
const NOW = new Date("2026-12-28T11:45:00Z").getTime();

test("configurazione vuota: nessun elemento, nessun errore", () => {
  const m = computeModel(defaultConfig(), {}, NOW);
  assert.deepEqual([m.solar.length, m.banks.length, m.loads.length], [0, 0, 0]);
  assert.equal(m.grid, null);
  assert.equal(m.battery, null);
  assert.equal(m.home, null);
});

test("impianti: somma, kW convertiti, voci nascoste escluse, sensore assente = null", () => {
  const c = normalizeConfig({ solar: [{ name: "A", entity: "sensor.a" }, { name: "B", entity: "sensor.b" }, { name: "C", entity: "sensor.c", show: false }] });
  const m = computeModel(c, { "sensor.a": st(2100), "sensor.b": st(3.32, "kW"), "sensor.c": st(999) }, NOW);
  assert.equal(m.solarTotal, 5420);
  assert.equal(m.solar.length, 2);
  const off = computeModel(c, { "sensor.a": st("unavailable") }, NOW);
  assert.equal(off.solar[0].w, null);
  assert.equal(off.solarTotal, null);
});

test("rete: positivo preleva, negativo immette, invert scambia", () => {
  const c = normalizeConfig({ grid: { power: "sensor.g" } });
  assert.equal(computeModel(c, { "sensor.g": st(-420) }, NOW).grid.dir, "export");
  assert.equal(computeModel(c, { "sensor.g": st(420) }, NOW).grid.dir, "import");
  assert.equal(computeModel(c, { "sensor.g": st(5) }, NOW).grid.dir, "idle");
  c.grid.invert = true;
  assert.equal(computeModel(c, { "sensor.g": st(420) }, NOW).grid.dir, "export");
});

test("batteria in carica: stato medio, energia residua, ora di piena", () => {
  const c = normalizeConfig({
    battery: { power: "sensor.p", capacity_kwh: 30.72 },
    batteries: [{ name: "1", soc: "sensor.s1", remaining: "sensor.r1" }, { name: "2", soc: "sensor.s2", remaining: "sensor.r2" }],
  });
  const m = computeModel(c, { "sensor.p": st(-2150), "sensor.s1": st(74, "%"), "sensor.s2": st(71, "%"), "sensor.r1": st(222.7, "Ah"), "sensor.r2": st(212.9, "Ah") }, NOW);
  assert.equal(m.battery.dir, "charge");
  assert.equal(Math.round(m.battery.soc), 73);
  assert.equal(m.battery.kwh.toFixed(1), "22.3");
  assert.equal(duration(m.battery.hours), "3 h 55 min");
  assert.equal(m.battery.until, NOW + m.battery.hours * 3600000);
  assert.equal(m.battery.unbalanced, false);
});

test("batteria in scarica: autonomia; banchi sbilanciati segnalati", () => {
  const c = normalizeConfig({ battery: { power: "sensor.p", capacity_kwh: 30 }, batteries: [{ soc: "sensor.s1" }, { soc: "sensor.s2" }] });
  const m = computeModel(c, { "sensor.p": st(1500), "sensor.s1": st(70, "%"), "sensor.s2": st(50, "%") }, NOW);
  assert.equal(m.battery.dir, "discharge");
  assert.equal(m.battery.kwh, 18);
  assert.equal(m.battery.hours, 12);
  assert.equal(m.battery.unbalanced, true);
});

test("percentuale che vale 100%", () => {
  const c = normalizeConfig({ battery: { soc: "sensor.s", soc_full: 95 } });
  assert.equal(computeModel(c, { "sensor.s": st(95, "%") }, NOW).battery.soc, 100);
  assert.equal(computeModel(c, { "sensor.s": st(47.5, "%") }, NOW).battery.soc, 50);
});

test("potenza totale batteria dai banchi se manca il sensore generale", () => {
  const c = normalizeConfig({ batteries: [{ charge: "sensor.c", discharge: "sensor.d" }] });
  const m = computeModel(c, { "sensor.c": st(800), "sensor.d": st(0) }, NOW);
  assert.equal(m.battery.dir, "charge");
  assert.equal(m.battery.w, -800);
});

test("carichi: soglia, interruttore, solo interruttore, solo sensore", () => {
  const c = normalizeConfig({ loads: [
    { name: "Auto", kind: "car", power: "sensor.p", switch: "switch.s", threshold: 50 },
    { name: "Solo presa", switch: "switch.t" },
    { name: "Vuoto" },
  ] });
  const m = computeModel(c, { "sensor.p": st(20), "switch.s": { state: "on", attributes: {} }, "switch.t": { state: "off", attributes: {} } }, NOW);
  assert.equal(m.loads.length, 2);
  assert.equal(m.loads[0].active, false);
  assert.equal(m.loads[0].on, true);
  assert.equal(m.loads[1].w, null);
  assert.equal(m.loads[1].on, false);
});

test("normalizeConfig scarta valori non validi e assegna id", () => {
  const c = normalizeConfig({ look: "boh", chart: { style: "x" }, loads: [{ name: "a" }, { name: "b" }], solar: "no" });
  assert.equal(c.look, "casa");
  assert.equal(c.chart.style, "curva");
  assert.equal(c.chart.show, false); // il grafico resta spento finché non lo abiliti
  assert.equal(normalizeConfig({ chart: { show: true } }).chart.show, true);
  assert.deepEqual(c.solar, []);
  assert.notEqual(c.loads[0].id, c.loads[1].id);
});

test("formati", () => {
  assert.deepEqual(fmtPower(420), { n: "420", u: "W" });
  assert.deepEqual(fmtPower(-2150), { n: "2,15", u: "kW" });
  assert.deepEqual(fmtPower(null), { n: "–", u: "" });
  assert.equal(duration(50), "2 giorni");
});

test("un riquadro mostra qualsiasi sensore con la sua unità", () => {
  const c = normalizeConfig({ loads: [{ name: "Boiler", power: "sensor.t", group: "Temperature" }, { name: "Porta", power: "binary_sensor.p" }, { name: "Forno", power: "sensor.f" }] });
  const s = (state, u) => ({ state, attributes: { unit_of_measurement: u } });
  const [t, p, f] = computeModel(c, { "sensor.t": s("48.5", "°C"), "binary_sensor.p": s("on"), "sensor.f": s("1.2", "kW") }, 0).loads;
  assert.deepEqual([t.group, t.text, t.w, t.active], ["Temperature", { n: "48,5", u: "°C" }, null, false]);
  assert.deepEqual([p.text, p.active], [{ n: "Acceso", u: "" }, true]);
  assert.deepEqual([f.text, f.w, f.active], [null, 1200, true]);
});

test("spie personalizzate, voci automatiche nascondibili e ordine delle sezioni", () => {
  const c = normalizeConfig({ indicators: [{ name: "Garage", entity: "cover.g" }, { name: "vuota" }], status: { hide: { grid: true } }, ui: { order: ["chart", "boh", "loads"] } });
  assert.deepEqual(c.ui.order, ["chart", "loads", "values", "banks"]);
  assert.equal(c.status.hide.grid, true);
  const m = computeModel(c, { "cover.g": { state: "open", attributes: {} } }, 0);
  assert.deepEqual(m.indicators.map((x) => [x.name, x.on]), [["Garage", true]]);
});

test("un sensore di energia (kWh) non viene mai scambiato per potenza", () => {
  const c = normalizeConfig({ home: { power: "sensor.e" }, solar: [{ entity: "sensor.e" }], grid: { power: "sensor.e" } });
  const m = computeModel(c, { "sensor.e": { state: "12345", attributes: { unit_of_measurement: "kWh" } } }, 0);
  assert.deepEqual([m.home.w, m.solar[0].w, m.grid.w], [null, null, null]);
});

test("ogni campo sa quale unità gli serve", () => {
  assert.deepEqual(["home.power", "solar.0.entity", "batteries.1.charge", "chart.entity", "battery.soc", "grid.voltage", "batteries.0.remaining", "loads.0.power", "pdc.mode", "status.alarm"].map(fieldKind),
    ["power", "power", "power", "power", "percent", "voltage", "capacity", "", "", ""]);
  assert.deepEqual([unitFits("power", "kW"), unitFits("power", "kWh"), unitFits("power", ""), unitFits("capacity", "Ah"), unitFits("", "°C")], [true, false, true, true, true]);
});

test("le scritte si possono cambiare, con i valori al loro posto", () => {
  const c = normalizeConfig({ texts: { Sole: " Tetto ", "autonomia {t}": "resta {t}", sconosciuta: "x", Cloud: "" } });
  assert.deepEqual(c.texts, { Sole: "Tetto", "autonomia {t}": "resta {t}" });
  assert.equal(say(c, "autonomia {t}", { t: "3 h" }), "resta 3 h");
  assert.equal(say(c, "Cloud"), "Cloud");
});

test("posizione e dimensione dei riquadri restano nei limiti, il resto si scarta", () => {
  const c = normalizeConfig({ boxes: { "casa.solar": { x: 12.345, y: 140, s: 3 }, "casa.fv": { x: 5 }, "casa.grid": { s: 1 }, "altro.x": { x: 1, y: 1 } } });
  assert.deepEqual(c.boxes, { "casa.solar": { x: 12.35, y: 100, s: 1.6 } });
});

test("percentuale batteria: dal BMS con carica finita, oppure dalla tensione", () => {
  const base = { batteries: [{ soc: "sensor.s" }], battery: { voltage: "sensor.v", current: "sensor.i", soc_full: 95 } };
  const states = (v, i) => ({ "sensor.s": { state: "76", attributes: {} }, "sensor.v": { state: String(v), attributes: {} }, "sensor.i": { state: String(i), attributes: { unit_of_measurement: "A" } } });
  const soc = (battery, v, i) => { const m = computeModel(normalizeConfig({ ...base, battery: { ...base.battery, ...battery } }), states(v, i), 0); return [Math.round(m.battery.soc), Math.round(m.banks[0].level)]; };
  assert.deepEqual(soc({}, 55.2, -5), [100, 100]);
  for (const [v, i] of [[54.9, -5], [55.2, -20], [55.2, 0], [55.2, 3]]) assert.deepEqual(soc({}, v, i), [80, 80], `${v} V ${i} A`);
  assert.deepEqual(soc({ current: "" }, 55.2, -5), [80, 80]);
  assert.equal(soc({ soc_method: "voltage" }, 51.5, -5)[0], 50);
  assert.equal(soc({ soc_method: "voltage" }, 60, -5)[0], 100);
});

test("allarme: disinserito, inserito, intrusione", () => {
  const c = normalizeConfig({ security: { show: true, entity: "alarm_control_panel.a", intrusion: "binary_sensor.i" } });
  const at = (panel, trip = "off") => computeModel(c, { "alarm_control_panel.a": { state: panel }, "binary_sensor.i": { state: trip } }, 0).guard;
  assert.deepEqual(["disarmed", "arming", "armed_away", "armed_home", "pending", "triggered", "unavailable"].map((x) => at(x)), [0, 0, 1, 1, 1, 2, -1]);
  assert.equal(at("disarmed", "on"), 2);
  assert.equal(computeModel(normalizeConfig({ security: { entity: "alarm_control_panel.a" } }), {}, 0).guard, null);
});

test("riquadri trasparenti di partenza, luna piena a metà notte", () => {
  assert.equal(normalizeConfig({}).ui.box_alpha, 100);
  assert.equal(normalizeConfig({ ui: { box_alpha: 0 } }).ui.box_alpha, 0);
  assert.equal(normalizeConfig({ ui: { box_alpha: 250 } }).ui.box_alpha, 100);
  assert.equal(nightDepth(0, 17 * 60, 7 * 60), 1); // tramonto alle 17, alba alle 7: a mezzanotte
  assert.equal(nightDepth(12 * 60, 17 * 60, 7 * 60), 0);
  assert.ok(nightDepth(18 * 60, 17 * 60, 7 * 60) < nightDepth(22 * 60, 17 * 60, 7 * 60));
  assert.match(moonPath(0), / 0 0 1 0-11\.5z$/); // falce
  assert.match(moonPath(1), /A11\.5 11\.5 0 0 0 0-11\.5z$/); // piena
});

test("bollitore, colonnina e colore dell'auto", () => {
  const base = normalizeConfig({});
  assert.deepEqual([base.pdc.indoor, base.charger, base.clima, base.car_color], [false, true, true, "#d92f40"]);
  assert.equal(normalizeConfig({ car_color: "red" }).car_color, "#d92f40");
  assert.equal(computeModel(base, {}, 0).tank, null);
  const cfg = normalizeConfig({ pdc: { indoor: true, dhw: "binary_sensor.acs", temp: "sensor.t" } });
  const m = computeModel(cfg, { "binary_sensor.acs": { state: "on", attributes: {} }, "sensor.t": { state: "48", attributes: {} } }, 0);
  assert.deepEqual([m.tank.on, m.tank.temp], [true, 48]);
  assert.equal(computeModel(cfg, {}, 0).tank.on, false);
});

test("le linee animate ripartono senza scatti", () => {
  const read = (f) => readFileSync(new URL(`../custom_components/casa_energia/frontend/${f}`, import.meta.url), "utf8");
  const shift = Number(read("casa-energia-card.js").match(/@keyframes scorri\{to\{stroke-dashoffset:-(\d+)\}/)[1]);
  const dashes = [...`${read("casa.js")}${read("draw.js")}`.matchAll(/class="ff[^`]*?stroke-dasharray="(\d+) (\d+)"/g)];
  assert.ok(dashes.length >= 3);
  for (const [, a, b] of dashes) assert.equal(shift % (Number(a) + Number(b)), 0, `tratteggio ${a} ${b}`);
});

test("i kWh di rete di oggi sono facoltativi e riportati in kWh", () => {
  const cfg = normalizeConfig({ grid: { power: "sensor.g", import_today: "sensor.i", export_today: "sensor.e" } });
  const st = (state, unit) => ({ state, attributes: { unit_of_measurement: unit } });
  const m = computeModel(cfg, { "sensor.g": st("100", "W"), "sensor.i": st("15500", "Wh"), "sensor.e": st("unavailable", "kWh") }, Date.now());
  assert.equal(m.grid.imported, 15.5);
  assert.equal(m.grid.exported, null);
});

test("pompa di calore: col sensore in standby il solo circolatore non la accende", () => {
  const cfg = normalizeConfig({ pdc: { mode: "sensor.funzione" }, loads: [{ kind: "pdc", power: "sensor.pdc", threshold: 5 }] });
  const at = (mode) => computeModel(cfg, { "sensor.funzione": { state: mode, attributes: {} }, "sensor.pdc": { state: "48", attributes: { unit_of_measurement: "W" } } }, 0);
  assert.equal(at("standby").heat, "standby");
  assert.equal(at("standby").pdc.active, false);
  assert.equal(at("heating").heat, "heating");
  assert.equal(at("unavailable").pdc.active, true);
});
