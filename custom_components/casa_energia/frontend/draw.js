/* I tre disegni. Ogni elemento c'è solo se è configurato; i flussi si muovono solo se passa energia. */
import { BASE_ART, esc } from "./art.js";
import { fmtPower, fmtNum, duration, say } from "./model.js";
import { tr } from "./i18n.js";
import { C, casa, flow, pylon, pylonPoint, siren, wallSiren, batColor, charging, discharging, bankLevels } from "./casa.js";

export { flow };

export const ICONS = {
  generic: '<path d="M13 3.5 5.5 13.6h5.3l-.9 6.9 7.6-10.2h-5.3z"/>',
  plug: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12h.1M12 12h.1M15.5 12h.1" stroke-width="2.4"/>',
  pdc: '<path d="M8.5 4h11a.8.8 0 0 1 .8.8v14.4a.8.8 0 0 1-.8.8h-11zM8.5 4 3.7 5.6v12.8L8.5 20M11.5 7.5h6M11.5 10.3h6M11.5 13.1h6M8.5 16.6h11.8"/>',
  car: '<path d="M5 17H3.5a1 1 0 0 1-1-1v-3.5c0-1 .7-1.8 1.6-2L7 10l2.5-3.2c.4-.5 1-.8 1.7-.8h3.6c.7 0 1.3.3 1.7.8L19.5 10l1 .5a2 2 0 0 1 1 1.7V16a1 1 0 0 1-1 1H19M9.5 17h5M7 10h12.5M12.5 6v4"/><circle cx="7.2" cy="17" r="2.2"/><circle cx="16.8" cy="17" r="2.2"/>',
  wash: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 6h3"/><circle cx="12" cy="13.5" r="5"/><path d="M8 14c2-2 4 2 8 0"/>',
  dry: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M7 6h3"/><circle cx="12" cy="13.5" r="5"/><path d="M10 11c-2 2 2 3 0 5M14 11c-2 2 2 3 0 5"/>',
  dish: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 8h16M8 5.5h2"/><circle cx="12" cy="14.5" r="3.5"/>',
  lamp: '<path d="M7 10l2-6h6l2 6zM12 10v10M8 21h8"/>',
  clima: '<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  bat: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M10 2.5h4M12.5 9 10 13.5h4L11.5 18"/>',
  grid: '<path d="M7 22 11 2h2l4 20M5 7h14M4 12h16M8.5 17l7-5M15.5 17l-7-5"/>',
  siren: '<path d="M5 4h14v9q-1.5 6-7 7-5.5-1-7-7z"/><path d="M9 13h6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.3a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 2.7-1.1V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.3a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v11h14V10M13 11l-3 5h4l-3 4"/>',
};
export const icon = (k) => (ICONS[k] ? `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>` : BASE_ART.icon(k));
const appliance = (x, y, color, on, kind, id) => {
  let o = `<g data-e="${esc(id)}"><ellipse cx="${x + 15}" cy="${y + 41}" rx="19" ry="3" fill="#000" opacity=".5"/><rect x="${x}" y="${y}" width="30" height="40" rx="3" fill="#e9eef2"/><rect x="${x}" y="${y}" width="30" height="9" rx="3" fill="#cbd4dc"/><circle cx="${x + 24}" cy="${y + 4.5}" r="2" fill="${on ? color : "#7b8792"}"/><path d="M${x + 4} ${y + 4.5}h9" stroke="#65717c" stroke-width="1.5"/>`;
  if (kind === "dish") return `${o}<rect x="${x + 4}" y="${y + 14}" width="22" height="22" rx="2" fill="${on ? color : "#aeb9c3"}"/><path d="M${x + 8} ${y + 17}h14" stroke="#4b5660" stroke-width="2" stroke-linecap="round"/></g>`;
  o += `<circle cx="${x + 15}" cy="${y + 24}" r="11.5" fill="#8c99a5"/><circle cx="${x + 15}" cy="${y + 24}" r="8.5" fill="${on ? color : "#24303a"}" ${on ? `style="filter:drop-shadow(0 0 5px ${color})"` : ""}/><path ${on ? 'class="rot" ' : ""}style="transform-origin:${x + 15}px ${y + 24}px" d="M${x + 8} ${y + 25}c4-5 9 4 14-1" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>`;
  return o;
};

function sezione(m, cfg, prefix) {
  let svg = BASE_ART.scene("mista", prefix);
  let extra = "";
  if (m.grid) {
    /* il traliccio sta in fondo, dietro la pompa di calore; la linea arriva da fuori */
    const at = (X, t) => pylonPoint(94, 228, 0.62, 1.14, "front", X, t).map((v) => v.toFixed(1));
    const wires = [[-27, 13], [-21, 33]].map(([X, t], i) => `<path d="M0 ${222 + i * 26}Q48 ${252 + i * 28} ${at(X, t).join(" ")}" fill="none" stroke="#3a444e" stroke-width=".9" opacity=".7"/>`).join("");
    const [ax, ay] = at(21, 33);
    svg = svg.replace("<!--dietro-->", wires + pylon(94, 228, 0.62, 1.14, "front"));
    extra += flow(`M${ax} ${ay}C128 292 140 252 156 252`, C.grid, m.grid.dir !== "idle", m.grid.dir === "export", 2.4);
  }
  if (m.solar.length) {
    extra += `<rect x="182" y="256" width="40" height="17" rx="2.5" fill="#e9eef2"/><rect x="186" y="260" width="20" height="9" rx="1" fill="#112233"/><path d="M188 266l4-4 4 3 4-5 4 3" stroke="#4ade80" fill="none"/><circle cx="215" cy="264.5" r="2" fill="#4ade80"/>`;
    extra += flow("M157 270V256H182", C.sun, m.solarTotal > 10, false, 2);
  }
  const levels = bankLevels(m);
  const bw = levels.length > 2 ? 18 : 23, gap = levels.length > 2 ? 20 : 28;
  levels.forEach((l, i) => {
    const x = (levels.length > 2 ? 173 : levels.length > 1 ? 176 : 190) + i * gap, h = 52 * Math.max(0.03, (l || 0) / 100);
    extra += `<rect x="${x}" y="278" width="${bw}" height="72" rx="4" fill="#e9eef2"/><rect x="${x + 4}" y="288" width="${bw - 8}" height="56" rx="2" fill="#1b242c"/><rect x="${x + 6}" y="${342 - h}" width="${bw - 12}" height="${h}" fill="${batColor(m)}" style="filter:drop-shadow(0 0 4px ${batColor(m)})"/>`;
    if (m.solar.length) extra += flow(`M${x + bw / 2} 273V278`, batColor(m), m.battery.dir !== "idle", discharging(m), 2);
  });
  const machines = m.loads.filter((l) => ["wash", "dry", "dish"].includes(l.kind)).slice(0, 3);
  const plugs = m.loads.find((l) => l.kind === "plug");
  if (machines.length || plugs) svg = svg.replace(/(<ellipse cx="303" cy="347"[\s\S]*?<path d="M274 345v3M332 345v3"[^>]*\/>)/, "");
  machines.forEach((l, i) => { extra += appliance(249 + i * 34, 328, l.color, l.active, l.kind, l.power || l.switch); });
  if (plugs) {
    const p = fmtPower(plugs.w);
    extra += `<g data-e="${esc(plugs.power)}" transform="translate(360 334)"><rect width="30" height="34" rx="4" fill="#394653"/><circle cx="15" cy="13" r="7" fill="#e9eef2"/><path d="M12 13h.1M18 13h.1" stroke="#222" stroke-width="2.4" stroke-linecap="round"/><text x="15" y="30" font-size="7.5" fill="#8cc4ff" text-anchor="middle">${p.n}${p.u}</text></g>`;
  }
  if (m.home) extra += flow("M222 264H250Q256 264 256 270V326", C.home, m.home.w > 10, false, 2);
  extra += siren(m.guard, 234, 220, 0, 1.8, 2.2, 1.05, prefix);
  return svg.replace('<rect y="430"', `${extra}<rect y="430"`);
}

/* riquadro dello schema */
function node(x, y, color, ic, label, value, sub, entity) {
  const v = typeof value === "string" ? { n: value, u: "" } : value;
  return `<g data-e="${esc(entity || "")}" transform="translate(${x} ${y})"><rect width="120" height="90" rx="14" fill="#141e28"/><rect width="120" height="90" rx="14" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-opacity=".6"/><svg x="10" y="9" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[ic]}</svg><text x="32" y="22" font-size="11" fill="#a7b2be">${esc(label.length > 14 ? `${label.slice(0, 13)}…` : label)}</text><text x="60" y="55" font-size="26" font-weight="300" fill="#f2f5f8" text-anchor="middle">${v.n}<tspan font-size="12" fill="#a7b2be"> ${v.u}</tspan></text><text x="60" y="80" font-size="10" fill="${color}" text-anchor="middle">${esc(sub)}</text></g>`;
}

function schema(m, cfg, prefix) {
  const house = BASE_ART.scene("fedele", prefix).replace("<!--fine-->", `${wallSiren(m, prefix)}<!--fine-->`).replace("<svg ", '<svg x="112" y="132" width="196" height="140" preserveAspectRatio="xMidYMid slice" ').replace(/viewBox="[^"]*"/, 'viewBox="14 168 392 280"');
  let wires = "", nodes = "";
  let solar = m.solar;
  if (solar.length > 2) solar = [solar[0], { name: tr("Altri {n}", { n: solar.length - 1 }), entity: "", w: solar.slice(1).reduce((a, x) => a + (x.w || 0), 0) }];
  solar.forEach((s, i) => {
    const x = solar.length === 1 ? 150 : i ? 284 : 16, on = s.w > 10;
    const d = solar.length === 1 ? "M210 106V132" : i ? "M344 106V190Q344 202 332 202H308" : "M76 106V190Q76 202 88 202H112";
    wires += flow(d, C.sun, on, false, 5);
    nodes += node(x, 16, on ? C.sun : "#64748b", "sun", s.name, fmtPower(s.w), on ? say(cfg, "produce") : say(cfg, "fermo"), s.entity);
  });
  if (m.grid) {
    wires += flow("M76 300V252Q76 240 88 240H112", C.grid, m.grid.dir !== "idle", m.grid.dir === "export", 5);
    const sub = [{ export: say(cfg, "immetto"), import: say(cfg, "prelevo"), idle: say(cfg, "ferma") }[m.grid.dir], m.grid.v === null ? "" : `${fmtNum(m.grid.v)} V`].filter(Boolean).join(" · ");
    nodes += node(16, 300, C.grid, "grid", cfg.grid.name || tr("Rete"), fmtPower(m.grid.w), sub, cfg.grid.power);
  }
  if (m.battery) {
    const b = m.battery;
    wires += flow("M344 300V252Q344 240 332 240H308", batColor(m), b.dir !== "idle", charging(m), 5);
    const sub = b.dir === "idle" ? say(cfg, "a riposo") : `${b.dir === "charge" ? say(cfg, "carica") : say(cfg, "scarica")}${b.hours === null ? "" : ` · ${duration(b.hours)}`}`;
    nodes += node(284, 300, batColor(m), "bat", b.soc === null ? cfg.battery.name || tr("Batterie") : `${cfg.battery.name || tr("Batterie")} ${Math.round(b.soc)}%`, fmtPower(b.w), sub, cfg.battery.power || cfg.battery.soc);
  }
  if (m.home) {
    wires += flow("M210 272V326", C.home, m.home.w > 10, false, 5);
    nodes += node(150, 326, C.home, "home", cfg.home.name || tr("In casa"), fmtPower(m.home.w), say(cfg, "consumo"), cfg.home.power);
  }
  return `<svg viewBox="0 0 420 432" aria-hidden="true"><defs><pattern id="${prefix}dt" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r=".8" fill="#fff" opacity=".1"/></pattern><clipPath id="${prefix}hw"><rect x="112" y="132" width="196" height="140" rx="18"/></clipPath></defs><rect width="420" height="432" fill="#111a22"/><rect width="420" height="432" fill="url(#${prefix}dt)"/>${wires}<g clip-path="url(#${prefix}hw)">${house}</g><rect x="112" y="132" width="196" height="140" rx="18" fill="none" stroke="#fff" stroke-opacity=".18"/>${nodes}</svg>`;
}

export function drawScene(m, cfg, prefix) {
  return { casa, sezione, schema }[cfg.look](m, cfg, prefix);
}
