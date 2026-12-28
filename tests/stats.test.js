import { test } from "node:test";
import assert from "node:assert/strict";
import { unitKind, statsRequest, toBars } from "../custom_components/casa_energia/frontend/stats.js";
import { normalizeConfig, computeModel, fieldKind, unitFits } from "../custom_components/casa_energia/frontend/model.js";

const H = 3600000, now = 100 * 24 * H;

test("richiesta: ore per le 24 ore, giorni per le settimane, energia o potenza", () => {
  assert.deepEqual([unitKind("kW"), unitKind("kWh"), unitKind("°C")], ["power", "energy", ""]);
  const a = statsRequest("sensor.a", "power", "7d", now);
  assert.deepEqual([a.period, a.types, a.units], ["day", ["mean"], { power: "W" }]);
  assert.deepEqual(statsRequest("sensor.a", "energy", "24h", now).types, ["change"]);
});

test("barre: dalla potenza media x durata (il giorno in corso vale fino ad ora), negativi a zero, segno invertibile", () => {
  const rows = [{ start: now - 36 * H, end: now - 12 * H, mean: 1000 }, { start: now - 12 * H, end: now + 12 * H, mean: -500 }];
  assert.deepEqual(toBars(rows, { kind: "power", period: "7d", now }).map((b) => b.kwh), [24, 0]);
  assert.deepEqual(toBars(rows, { kind: "power", period: "7d", now, invert: true }).map((b) => b.kwh), [0, 6]);
  assert.deepEqual(toBars([{ start: now - H, change: 2.5 }, { start: now, change: null }], { kind: "energy", period: "24h", now }).map((b) => b.kwh), [2.5]);
});

test("Card 1 e produzione di oggi nella configurazione", () => {
  const c = normalizeConfig({ solar_today: "sensor.oggi", card1: { charts: [{ entity: "sensor.a", period: "boh" }] } });
  assert.deepEqual([c.card1.charts[0].period, c.card1.charts[0].show], ["24h", true]);
  assert.equal(computeModel(c, { "sensor.oggi": { state: "18600", attributes: { unit_of_measurement: "Wh" } } }, now).solarToday, 18.6);
  assert.equal(computeModel(c, { "sensor.oggi": { state: "4000", attributes: { unit_of_measurement: "W" } } }, now).solarToday, null);
  assert.ok(unitFits(fieldKind("card1.charts.0.entity"), "kWh") && !unitFits(fieldKind("solar_today"), "W"));
});
