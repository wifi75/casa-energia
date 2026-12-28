/* I tre disegni. Ogni elemento c'è solo se è configurato; i flussi si muovono solo se passa energia. */
import { BASE_ART, esc } from "./art.js";
import { fmtPower, fmtNum, duration, say } from "./model.js";
import { tr } from "./i18n.js";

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
const C = { sun: "#facc15", grid: "#818cf8", bat: "#4ade80", out: "#fbbf24", home: "#fb923c", off: "#46515d" };

const P = (x, y, z = 0) => [184 + (x - y) * 0.888, 262 + (x + y) * 0.46 - z];
const pt = (a) => a.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
const poly = (fill, a, more = "") => `<polygon points="${pt(a)}" fill="${fill}" ${more}/>`;
const cube = (x0, x1, y0, y1, z0, z1, top, left, right) =>
  poly(left, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]) + poly(right, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]) +
  poly(top, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], 'stroke="#fff" stroke-opacity=".35" stroke-width=".6"');

/* cavo: colorato e in movimento se passa energia (rev inverte il verso), grigio se fermo */
export const flow = (d, color, on, rev = false, w = 3) => {
  const line = (more) => `<path d="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  if (!on) return line(`stroke="${C.off}" stroke-width="${w}"`);
  return line(`stroke="${color}" stroke-width="${w + 5}" opacity=".3" style="filter:blur(3px)"`) + line(`stroke="#10161c" stroke-width="${w + 1.5}"`) +
    line(`class="ff${rev ? " rev" : ""}" stroke="${color}" stroke-width="${w}" stroke-dasharray="7 9"`);
};

/* Accumulo: un armadio piccolo con una colonna di 10 tacche per banco (al massimo tre); con un banco solo è stretto. */
const cabinet = (m, levels, id) => {
  const col = batColor(m), X = 135, n = levels.length, W = n > 1 ? 54 : 30, y0 = 125 - W / 2, y1 = 125 + W / 2, H = 62, moving = m.battery.dir !== "idle";
  const line = (a, b, c, w) => `<path d="M${a}L${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const face = (color, a, b, z0, z1, more = "") => poly(color, [P(X, a, z0), P(X, b, z0), P(X, b, z1), P(X, a, z1)], more);
  let g = poly("#000", [P(122, y1 + 5), P(X + 9, y1 + 5), P(X + 11, y0 - 3), P(122, y0)], 'opacity=".4" style="filter:blur(3px)"');
  /* zoccolo, mobile e coperchio sporgente */
  g += cube(123, X - 1, y0 + 2, y1 - 2, 0, 4, "#3a444e", "#1d242b", "#2b343d");
  g += cube(122, X, y0, y1, 4, H, "#f4f7f9", "#aab4bd", "#e3e8ec");
  g += cube(121, X + 1, y0 - 1, y1 + 1, H, H + 4, "#ffffff", "#b9c3cc", "#d5dce2");
  for (let k = 0; y0 + 10 + k * 8 < y1 - 7; k++) g += line(P(124, y0 + 10 + k * 8, H + 4), P(132, y0 + 10 + k * 8, H + 4), "#9aa7b2", 1.4);
  for (let k = 0; k < 7; k++) g += line(P(124, y1, 14 + k * 5), P(132, y1, 14 + k * 5), "#6f7d89", 1.2);
  /* spie e piccolo schermo */
  g += face("#151c23", y0 + 4, y1 - 4, H - 11, H - 3);
  [col, moving ? col : "#3a444e", "#3a444e"].forEach((c, i) => { const q = P(X, y0 + 8 + i * 5, H - 7); g += `<circle cx="${q[0]}" cy="${q[1]}" r="1.5" fill="${c}"/>`; });
  if (n > 1) g += face("#0c2a22", y0 + 26, y1 - 7, H - 10, H - 4);
  /* vetro con i banchi; lampeggia la tacca che si sta caricando o scaricando */
  g += face("#10171e", y0 + 3, y1 - 3, 8, H - 13, 'stroke="#8d99a4" stroke-width="1"');
  const width = (W - 6 - (n - 1) * 4) / n;
  levels.forEach((l, i) => {
    const a = y0 + 6 + i * (width + 4), full = Math.round((l || 0) / 10);
    for (let k = 0; k < 10; k++) {
      const z = 10 + k * 3.8, on = k < full, next = moving && k === (discharging(m) ? full - 1 : full);
      g += face(on || next ? col : "#28323c", a, a + width, z, z + 2.7, next ? 'class="blink"' : on ? `style="filter:drop-shadow(0 0 2px ${col})"` : "");
    }
  });
  /* riflesso sul vetro e maniglia */
  const sh = (v) => y0 + (v * W) / 54;
  g += poly("#fff", [P(X, sh(6), H - 14), P(X, sh(15), H - 14), P(X, sh(34), 9), P(X, sh(25), 9)], 'opacity=".09"');
  g += line(P(X, y1 - 1.5, 22), P(X, y1 - 1.5, 36), "#7d8a95", 1.8);
  const o = P(130, 140, 0), t = P(128, 135, H * 0.575 + 12);
  const label = m.battery.soc === null ? "–" : `${moving ? (discharging(m) ? "▼ " : "▲ ") : ""}${Math.round(m.battery.soc)}%`;
  return `<g data-e="${esc(id)}"><g transform="translate(${o[0]} ${o[1]}) scale(.575) translate(${-o[0]} ${-o[1]})">${g}</g><g transform="translate(${t[0]} ${t[1]})"><rect x="-16" y="-7" width="32" height="13" rx="6.5" fill="#10161c" opacity=".85"/><text y="3" text-anchor="middle" font-size="8" font-weight="700" fill="${col}">${label}</text></g></g>`;
};

const car = (x, y, id) => {
  const w = 34, l = 80;
  const side = (dx) => { const o = P(x + dx, y + l, 0); return `matrix(.888 -.46 0 -1 ${o[0].toFixed(1)} ${o[1].toFixed(1)})`; }; // u dal muso, h altezza
  const strip = (a, b, i0, i1, fill, extra) => poly(fill, [P(x + i0, y + l - a[0], a[1]), P(x + w - i0, y + l - a[0], a[1]), P(x + w - i1, y + l - b[0], b[1]), P(x + i1, y + l - b[0], b[1])], extra);
  const skin = (list) => list.slice(1).map((q, i) => [list[i], q]).reverse();
  const tyre = (u, dx) => `<g transform="${side(dx)}"><circle cx="${u}" cy="10" r="10" fill="#0b0e11"/><circle cx="${u}" cy="10" r="6.2" fill="#c9d2da"/>${[0, 72, 144, 216, 288].map((g) => `<path d="M${u} 10v5.6" stroke="#59636d" stroke-width="2" transform="rotate(${g} ${u} 10)"/>`).join("")}<circle cx="${u}" cy="10" r="1.8" fill="#39424b"/></g>`;
  const s = P(x + w / 2 + 4, y + l / 2, 0);
  let o = `<ellipse cx="${s[0]}" cy="${s[1] + 2}" rx="54" ry="21" transform="rotate(-27 ${s[0]} ${s[1]})" fill="#000" opacity=".55" style="filter:blur(5px)"/>`;
  o += `<defs><linearGradient id="${id}-cr" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7f1020"/><stop offset=".55" stop-color="#d32738"/><stop offset="1" stop-color="#ff6b6f"/></linearGradient><linearGradient id="${id}-cg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0c1a2b"/><stop offset=".6" stop-color="#2d5578"/><stop offset="1" stop-color="#a9d4f2"/></linearGradient></defs>`;
  o += tyre(16, 4) + tyre(64, 4);
  for (const [p, q] of skin([[0, 11], [1, 17], [4, 20], [11, 22.5], [24, 24.5], [60, 25], [72, 24], [78, 22], [80, 17], [80, 11]])) o += strip(p, q, 1, 1, p[0] < 4 ? "#a91b2b" : "#e23a48", 'stroke="#e23a48" stroke-width=".5"');
  o += `<g transform="${side(w - 1)}"><path d="M0 11C0 18 3 20.5 11 22.5Q24 25 40 25H60C72 24.5 80 22 80 15V9Q79 6 74 6H76C75 26 53 26 52 6H28C27 26 5 26 4 6Q0 7 0 11Z" fill="url(#${id}-cr)"/><path d="M5 17Q40 20.5 77 18.5" stroke="#ff9a9d" stroke-width=".9" fill="none" opacity=".8"/><path d="M29 9H51" stroke="#4a0a13" stroke-width="3" opacity=".6"/><path d="M45 8V23" stroke="#6d0f1b" stroke-width=".8"/><rect x="40" y="19" width="4.5" height="1.6" rx=".8" fill="#ffd9da"/></g>`;
  const inset = (v) => (v[1] > 30 ? 6 : 2);
  for (const [p, q] of skin([[24, 24.5], [37, 38], [44, 40], [56, 39.5], [68, 32], [73, 24]])) o += strip(p, q, inset(p), inset(q), p[0] < 36 ? "url(#${id}-cg)" : p[0] >= 56 ? "#1d3c58" : "#e8414f", 'stroke="#8c1423" stroke-width=".7"');
  o += `<g transform="${side(w - 4)}"><path d="M24 24.5 37 38Q40 40 46 40H56Q64 37 73 24Z" fill="#b51e2f"/><path d="M29 25.5 38.5 35.5Q41 37 45 37V25.5ZM48 25.5V37H56Q61 35.5 67 25.5Z" fill="url(#${id}-cg)"/></g>`;
  o += tyre(16, w) + tyre(64, w);
  const front = (x0, x1, z0, z1, c) => poly(c, [P(x + x0, y + l, z0), P(x + x1, y + l, z0), P(x + x1, y + l, z1), P(x + x0, y + l, z1)]);
  o += front(1, w - 1, 6, 16, "#9c1828") + front(3, 11, 12.5, 15.5, "#fff3c4") + front(w - 11, w - 3, 12.5, 15.5, "#fff3c4") + front(10, w - 10, 7, 10.5, "#1b1f24");
  const m = P(x + w + 2, y + l - 27, 27);
  return `${o}<ellipse cx="${m[0]}" cy="${m[1]}" rx="4" ry="2.8" fill="#e23a48"/>`;
};

const pylon = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="0" cy="101" rx="30" ry="6" fill="#000" opacity=".4" style="filter:blur(3px)"/><path d="M-22 100-6 8 0 0 6 8 22 100M-6 8H6M-18 78 13 52M18 78-13 52M-13 52 9 30M13 52-9 30M-28 22H28M-22 40H22M-28 22-8 14M28 22 8 14M-22 40-9 32M22 40 9 32" stroke="#c3ced9" stroke-width="2.2"/><g fill="#818cf8"><circle cx="-28" cy="26" r="2.8"/><circle cx="28" cy="26" r="2.8"/><circle cx="-22" cy="44" r="2.8"/><circle cx="22" cy="44" r="2.8"/></g></g>`;

const appliance = (x, y, color, on, kind, id) => {
  let o = `<g data-e="${esc(id)}"><ellipse cx="${x + 15}" cy="${y + 41}" rx="19" ry="3" fill="#000" opacity=".5"/><rect x="${x}" y="${y}" width="30" height="40" rx="3" fill="#e9eef2"/><rect x="${x}" y="${y}" width="30" height="9" rx="3" fill="#cbd4dc"/><circle cx="${x + 24}" cy="${y + 4.5}" r="2" fill="${on ? color : "#7b8792"}"/><path d="M${x + 4} ${y + 4.5}h9" stroke="#65717c" stroke-width="1.5"/>`;
  if (kind === "dish") return `${o}<rect x="${x + 4}" y="${y + 14}" width="22" height="22" rx="2" fill="${on ? color : "#aeb9c3"}"/><path d="M${x + 8} ${y + 17}h14" stroke="#4b5660" stroke-width="2" stroke-linecap="round"/></g>`;
  o += `<circle cx="${x + 15}" cy="${y + 24}" r="11.5" fill="#8c99a5"/><circle cx="${x + 15}" cy="${y + 24}" r="8.5" fill="${on ? color : "#24303a"}" ${on ? `style="filter:drop-shadow(0 0 5px ${color})"` : ""}/><path ${on ? 'class="rot" ' : ""}style="transform-origin:${x + 15}px ${y + 24}px" d="M${x + 8} ${y + 25}c4-5 9 4 14-1" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></g>`;
  return o;
};

/* Sirena dell'allarme. Sul muro di sinistra della casa 3D segue la prospettiva (b = pendenza del muro,
   (dx, dy) = quanto sporge); nella sezione è vista di fronte. */
const SHIELD = "M-9,-11H9Q11,-11 11,-9V3Q9,11 0,12Q-9,11 -11,3V-9Q-11,-11 -9,-11Z";
function siren(state, x, y, b, dx, dy, s, prefix) {
  if (state === null) return "";
  const on = state > 0, alarm = state === 2, skew = (ox, oy) => `matrix(1 ${b} 0 1 ${ox} ${oy})`;
  let out = `<g class="guard" data-state="${state}" transform="translate(${x} ${y}) scale(${s})"${state < 0 ? ' opacity=".45"' : ""}><defs><linearGradient id="${prefix}sr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d5dce3"/></linearGradient></defs>`;
  out += `<path d="${SHIELD}" transform="${skew(2.6, 2.6)}" fill="#000" opacity=".22"/>`; // ombra sul muro
  for (let i = 0; i <= 6; i++) out += `<path d="${SHIELD}" transform="${skew((dx * i) / 6, (dy * i) / 6)}" fill="#9aa5b1"/>`; // spessore
  out += `<g transform="${skew(dx, dy)}"><path d="${SHIELD}" fill="url(#${prefix}sr)" stroke="#aab4bf" stroke-width=".7"/><path d="M-7,-7H7M-7,-4H7" stroke="#c3ccd5" stroke-width="1"/><rect x="-6.5" y="1.7" width="13" height="4.6" rx="2.3" fill="#8d99a6"/>`;
  if (on) out += `<g class="${alarm ? "guard-blink" : ""}"><ellipse cy="4" rx="${alarm ? 19 : 11}" ry="${alarm ? 16 : 8}" fill="#ff2b2b" opacity="${alarm ? 0.42 : 0.28}"/><rect x="-6.5" y="1.7" width="13" height="4.6" rx="2.3" fill="#ff2b2b"/><rect x="-3.5" y="2.4" width="7" height="1.4" rx=".7" fill="#ffd0d0"/>${alarm ? '<g fill="none" stroke="#ff3b30" stroke-width="1.6" stroke-linecap="round"><path d="M14,-8q5,8 0,16M-14,-8q-5,8 0,16"/><path d="M18,-11q7,11 0,22M-18,-11q-7,11 0,22" opacity=".6"/></g>' : ""}</g>`;
  return `${out}</g></g>`;
}
const wallSiren = (m, prefix) => siren(m.guard, 77, 268, 0.52, -3.7, 2.1, 0.95, prefix);

const charging = (m) => m.battery && m.battery.dir === "charge";
const discharging = (m) => m.battery && m.battery.dir === "discharge";
const batColor = (m) => (discharging(m) ? "#fbbf24" : "#4ade80");
const bankLevels = (m) => (m.banks.length ? m.banks.map((b) => b.level ?? m.battery.soc) : m.battery ? [m.battery.soc] : []).slice(0, 3);
const carLoad = (m) => m.loads.find((l) => l.kind === "car");

function casa(m, cfg, prefix) {
  let extra = "";
  if (m.grid) extra += pylon(34, 290, 0.82) + flow(`M34 318C44 366 72 350 ${P(0, 122, 4)}`, C.grid, m.grid.dir !== "idle", m.grid.dir === "export", 2.6)
    + `<rect x="-4" y="-6" width="8" height="12" rx="1.5" transform="matrix(1 .52 0 1 ${P(0, 122, 6).join(" ")})" fill="#cbd4dc" stroke="#6d7985"/>`; // la cassetta dove entra, lontana dalla sirena
  const levels = bankLevels(m);
  if (levels.length) {
    extra += flow(`M${P(121, 122, 36)}L${P(128, 122, 39)}`, batColor(m), m.battery.dir !== "idle", discharging(m), 2);
    extra += cabinet(m, levels, cfg.battery.soc || cfg.battery.power);
  }
  const c = carLoad(m);
  if (c && cfg.car) extra += car(174, 88, prefix) + flow(`M${P(136, 150, 3)}L${P(160, 160, 3)}L${P(186, 160, 8)}`, "#22d3ee", c.active, false, 2.2);
  extra += wallSiren(m, prefix);
  return BASE_ART.scene("fedele", prefix).replace('<rect y="470"', `${extra}<rect y="470"`);
}

function sezione(m, cfg, prefix) {
  let svg = BASE_ART.scene("mista", prefix);
  let extra = "";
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
  if (m.grid) extra += pylon(30, 180, 0.62) + flow("M30 244C40 290 100 250 156 252", C.grid, m.grid.dir !== "idle", m.grid.dir === "export", 2.4);
  extra += siren(m.guard, 234, 220, 0, 1.8, 2.2, 1.05, prefix);
  return svg.replace('<rect y="430"', `${extra}<rect y="430"`);
}

/* riquadro dello schema */
function node(x, y, color, ic, label, value, sub, entity) {
  const v = typeof value === "string" ? { n: value, u: "" } : value;
  return `<g data-e="${esc(entity || "")}" transform="translate(${x} ${y})"><rect width="120" height="90" rx="14" fill="#141e28"/><rect width="120" height="90" rx="14" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-opacity=".6"/><svg x="10" y="9" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[ic]}</svg><text x="32" y="22" font-size="11" fill="#a7b2be">${esc(label.length > 14 ? `${label.slice(0, 13)}…` : label)}</text><text x="60" y="55" font-size="26" font-weight="300" fill="#f2f5f8" text-anchor="middle">${v.n}<tspan font-size="12" fill="#a7b2be"> ${v.u}</tspan></text><text x="60" y="80" font-size="10" fill="${color}" text-anchor="middle">${esc(sub)}</text></g>`;
}

function schema(m, cfg, prefix) {
  const house = BASE_ART.scene("fedele", prefix).replace('<rect y="470"', `${wallSiren(m, prefix)}<rect y="470"`).replace("<svg ", '<svg x="112" y="132" width="196" height="140" preserveAspectRatio="xMidYMid slice" ').replace(/viewBox="[^"]*"/, 'viewBox="14 168 392 280"');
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
