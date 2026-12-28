/* Grafici a barre dalle statistiche di Home Assistant (energia in kWh). Nessun DOM: provabile con node. */
export const PERIODS = [["24h", "24 ore"], ["7d", "7 giorni"], ["30d", "30 giorni"]];
const SPAN = { "24h": { period: "hour", count: 24 }, "7d": { period: "day", count: 7 }, "30d": { period: "day", count: 30 } };
export const spanOf = (period) => SPAN[period] || SPAN["24h"];
export const unitKind = (unit) => {
  const u = String(unit || "").trim().toLowerCase();
  return ["w", "kw", "mw"].includes(u) ? "power" : ["wh", "kwh", "mwh"].includes(u) ? "energy" : "";
};

export function statsRequest(id, kind, period, now) {
  const { period: step, count } = spanOf(period);
  const length = step === "hour" ? 3600000 : 86400000;
  return {
    type: "recorder/statistics_during_period", statistic_ids: [id], period: step,
    start_time: new Date(now - count * length).toISOString(),
    types: [kind === "energy" ? "change" : "mean"], units: kind === "energy" ? { energy: "kWh" } : { power: "W" },
  };
}

const time = (v) => (typeof v === "number" ? v : Date.parse(v));

/* Una barra per ora o per giorno. Dalla potenza: media x durata. I valori negativi non si disegnano. */
export function toBars(rows, { kind, period, now, invert }) {
  const sign = invert ? -1 : 1;
  return (Array.isArray(rows) ? rows : []).map((r) => {
    const t = time(r.start);
    const raw = kind === "energy" ? r.change : r.mean;
    if (!Number.isFinite(t) || raw === null || raw === undefined || !Number.isFinite(Number(raw))) return null;
    const hours = Math.max(0, Math.min(time(r.end) || now, now) - t) / 3600000;
    const kwh = kind === "energy" ? Number(raw) : (Number(raw) * hours) / 1000;
    return { t, kwh: Math.max(0, kwh * sign) };
  }).filter(Boolean).sort((a, b) => a.t - b.t).slice(-spanOf(period).count);
}
