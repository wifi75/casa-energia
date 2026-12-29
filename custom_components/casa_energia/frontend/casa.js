/* La Casa 3D e i pezzi che condivide con gli altri disegni (cavi, traliccio, sirena).
   Coordinate dell'assonometria: x va verso destra in basso, y verso sinistra in basso, z in alto. */
import { BASE_ART, esc } from "./art.js";
import { fmtPower, fmtNum, say } from "./model.js";

export const C = { sun: "#facc15", grid: "#818cf8", bat: "#4ade80", out: "#fbbf24", home: "#fb923c", car: "#22d3ee", off: "#46515d" };

const c = 0.888, sn = 0.46;
const P = (x, y, z = 0) => [184 + (x - y) * c, 262 + (x + y) * sn - z];
const f = (v) => v.toFixed(1);
const pts = (a) => a.map((p) => `${f(p[0])},${f(p[1])}`).join(" ");
const path = (a) => `M${a.map((p) => `${f(p[0])} ${f(p[1])}`).join("L")}`;
const poly = (fill, a, more = "") => `<polygon points="${pts(a)}" fill="${fill}" ${more}/>`;
const box = (x0, x1, y0, y1, z0, z1, top, left, right) =>
  poly(left, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]) + poly(right, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]) +
  poly(top, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], 'stroke="#fff" stroke-opacity=".35" stroke-width=".6"');
const line = (d, color, width, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/* disegno steso su una parete che guarda avanti a sinistra (L) o a destra (R), con l'origine in p */
const onLeft = (p, body) => `<g transform="matrix(${c} ${sn} 0 1 ${f(p[0])} ${f(p[1])})">${body}</g>`;
const onRight = (p, body) => `<g transform="matrix(${c} -${sn} 0 1 ${f(p[0])} ${f(p[1])})">${body}</g>`;
/* cartellino con un valore, sempre dritto */
const tag = (p, text, color, cls = "") => {
  const w = Math.max(34, text.length * 4.9 + 14);
  return `<g transform="translate(${f(p[0])} ${f(p[1])})"><rect x="${f(-w / 2)}" y="-7.5" width="${f(w)}" height="14" rx="7" fill="#10161c" opacity=".9" stroke="${color}" stroke-width=".8"/><text y="2.8" text-anchor="middle" font-size="8" font-weight="700" fill="${color}"${cls ? ` class="${cls}"` : ""}>${esc(text)}</text></g>`;
};

/* cavo: colorato e in movimento se passa energia (rev inverte il verso), grigio se fermo */
export const flow = (d, color, on, rev = false, w = 3) => {
  if (!on) return line(d, C.off, w);
  return line(d, color, w + 5, 'opacity=".3" style="filter:blur(3px)"') + line(d, "#10161c", w + 1.5) +
    line(d, color, w, `class="ff${rev ? " rev" : ""}" stroke-dasharray="7 9"`);
};

export const charging = (m) => m.battery && m.battery.dir === "charge";
export const discharging = (m) => m.battery && m.battery.dir === "discharge";
export const batColor = (m) => (discharging(m) ? C.out : C.bat);
export const bankLevels = (m) => (m.banks.length ? m.banks.map((b) => b.level ?? m.battery.soc) : m.battery ? [m.battery.soc] : []).slice(0, 3);

/* Traliccio a quattro gambe. (x, y) è la cima, k e ky larghezza e altezza (100 unità). La vista dice come si
   proiettano lato (X), profondità (Y, positiva verso chi guarda) e discesa dalla cima (t). */
const VIEWS = {
  iso: { at: (X, Y, t) => [(X - Y) * c, t + (X + Y) * sn], w: 0.72 },
  front: { at: (X, Y, t) => [X + Y * 0.45, t + Y * 0.32], w: 0.85 },
};
const spin = (X, Y, deg) => { const a = (deg * Math.PI) / 180; return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a)]; };
export const pylonPoint = (x, y, k, ky, view, L, t, deg = 0) => { const [px, py] = VIEWS[view].at(...spin(L, 0, deg), t); return [x + k * px, y + ky * py]; };
/* deg: di quanto è girato il traliccio sul suo asse */
export function pylon(x, y, k, ky, view, deg = 0) {
  const { at, w } = VIEWS[view], half = (t) => (5 + (17 * t) / 100) * w;
  const q = (X, Y, t) => { const [px, py] = at(...spin(X, Y, deg), t); return [x + k * px, y + ky * py]; };
  const leg = ([sx, sy], t) => q(sx * half(t), sy * half(t), t);
  const seg = (list) => list.map(([a, b]) => `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`).join("");
  const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]], LEVELS = [10, 30, 54, 78, 100];
  /* le facce verso chi guarda sono chiare e spesse, quelle dietro scure e sottili */
  const seen = (i) => { const A = CORNERS[i], B = CORNERS[(i + 1) % 4], [X, Y] = spin(A[0] + B[0], A[1] + B[1], deg); return (view === "iso" ? X + Y : Y) > 0.01; };
  const face = (i) => {
    const A = CORNERS[i], B = CORNERS[(i + 1) % 4];
    return seg(LEVELS.slice(0, -1).flatMap((t, n) => [[leg(A, t), leg(B, t)], [leg(A, t), leg(B, LEVELS[n + 1])], [leg(B, t), leg(A, LEVELS[n + 1])]]));
  };
  const stroke = (d, color, width) => line(d, color, width);
  const foot = q(0, 0, 101);
  let o = `<g class="pylon"><ellipse cx="${f(foot[0])}" cy="${f(foot[1])}" rx="${f(30 * k)}" ry="${f(9 * k)}" fill="#000" opacity=".35" style="filter:blur(3px)"/>`;
  o += stroke([0, 1, 2, 3].filter((i) => !seen(i)).map(face).join(""), "#7d8a96", 0.8);
  o += stroke([0, 1, 2, 3].filter(seen).map(face).join(""), "#c3ced9", 1.2);
  o += stroke(seg(CORNERS.flatMap((C) => [[q(0, 0, 0), leg(C, 10)], ...LEVELS.slice(0, -1).map((t, n) => [leg(C, t), leg(C, LEVELS[n + 1])])])), "#dbe3ea", 1.8);
  for (const C of CORNERS) { const p = leg(C, 100); o += `<rect x="${f(p[0] - 2)}" y="${f(p[1] - 1)}" width="4" height="2.6" rx=".6" fill="#8d99a6"/>`; }
  for (const [t, L] of [[10, 27], [30, 21]]) {
    const ends = [q(-L, 0, t), q(L, 0, t)];
    o += stroke(seg([[ends[0], ends[1]], ...ends.map((e, i) => [e, leg([i ? 1 : -1, 1], t + 9)])]), "#dbe3ea", 1.5);
    o += ends.map((e) => `<circle cx="${f(e[0])}" cy="${f(e[1] + 2.6)}" r="2.1" fill="#818cf8"/>`).join("");
  }
  return `${o}</g>`;
}

/* Sirena dell'allarme. Sul muro di sinistra della casa 3D segue la prospettiva (b = pendenza del muro,
   (dx, dy) = quanto sporge); nella sezione è vista di fronte. */
const SHIELD = "M-9,-11H9Q11,-11 11,-9V3Q9,11 0,12Q-9,11 -11,3V-9Q-11,-11 -9,-11Z";
export function siren(state, x, y, b, dx, dy, s, prefix) {
  if (state === null) return "";
  const on = state > 0, alarm = state === 2, skew = (ox, oy) => `matrix(1 ${b} 0 1 ${ox} ${oy})`;
  let out = `<g class="guard" data-state="${state}" transform="translate(${x} ${y}) scale(${s})"${state < 0 ? ' opacity=".45"' : ""}><defs><linearGradient id="${prefix}sr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d5dce3"/></linearGradient></defs>`;
  out += `<path d="${SHIELD}" transform="${skew(2.6, 2.6)}" fill="#000" opacity=".22"/>`; // ombra sul muro
  for (let i = 0; i <= 6; i++) out += `<path d="${SHIELD}" transform="${skew((dx * i) / 6, (dy * i) / 6)}" fill="#9aa5b1"/>`; // spessore
  out += `<g transform="${skew(dx, dy)}"><path d="${SHIELD}" fill="url(#${prefix}sr)" stroke="#aab4bf" stroke-width=".7"/><path d="M-7,-7H7M-7,-4H7" stroke="#c3ccd5" stroke-width="1"/><rect x="-6.5" y="1.7" width="13" height="4.6" rx="2.3" fill="#8d99a6"/>`;
  if (on) out += `<g class="${alarm ? "guard-blink" : ""}"><ellipse cy="4" rx="${alarm ? 19 : 11}" ry="${alarm ? 16 : 8}" fill="#ff2b2b" opacity="${alarm ? 0.42 : 0.28}"/><rect x="-6.5" y="1.7" width="13" height="4.6" rx="2.3" fill="#ff2b2b"/><rect x="-3.5" y="2.4" width="7" height="1.4" rx=".7" fill="#ffd0d0"/>${alarm ? '<g fill="none" stroke="#ff3b30" stroke-width="1.6" stroke-linecap="round"><path d="M14,-8q5,8 0,16M-14,-8q-5,8 0,16"/><path d="M18,-11q7,11 0,22M-18,-11q-7,11 0,22" opacity=".6"/></g>' : ""}</g>`;
  return `${out}</g></g>`;
}
export const wallSiren = (m, prefix) => siren(m.guard, 77, 268, 0.52, -3.7, 2.1, 0.855, prefix);

/* ---------- batteria appoggiata al muro di sinistra (al massimo tre banchi, dieci tacche ciascuno) ---------- */
function battery(m, levels, id) {
  const n = levels.length, W = n > 1 ? 44 : 26, x0 = 30, x1 = x0 + W, y0 = 150, y1 = 161, H = 42, col = batColor(m), moving = m.battery.dir !== "idle";
  let o = `<g data-e="${esc(id)}">` + poly("#000", [P(x0 - 3, y0), P(x1 + 4, y0), P(x1 + 7, y1 + 5), P(x0, y1 + 5)], 'opacity=".35" style="filter:blur(3px)"');
  o += box(x0 + 2, x1 - 2, y0, y1 - 2, 0, 3, "#3a444e", "#2b343d", "#1d242b") + box(x0, x1, y0, y1, 3, H, "#fff", "#e6ebef", "#aab4bd") + box(x0 - 1, x1 + 1, y0, y1 + 1, H, H + 3, "#fff", "#d5dce2", "#b9c3cc");
  const inner = W - 7, width = (inner - 4 - (n - 1) * 3) / n;
  let face = `<rect x="3.5" y="3.5" width="${inner}" height="8" rx="1" fill="#151c23"/><circle cx="6.5" cy="7.5" r="1.1" fill="${col}"/>`;
  const soc = m.battery.soc === null ? "–" : `${moving ? (discharging(m) ? "▼" : "▲") : ""}${Math.round(m.battery.soc)}%`;
  face += `<text x="${3.5 + inner / 2 + 2}" y="9.8" text-anchor="middle" font-size="6.2" font-weight="700" fill="${col}">${soc}</text>`;
  face += `<rect x="3.5" y="13.5" width="${inner}" height="23.5" rx="1.5" fill="#10171e" stroke="#8d99a4" stroke-width=".8"/>`;
  levels.forEach((level, i) => {
    const full = Math.round((level || 0) / 10), x = 5.5 + i * (width + 3);
    for (let k = 0; k < 10; k++) {
      const on = k < full, next = moving && k === (discharging(m) ? full - 1 : full);
      face += `<rect x="${f(x)}" y="${f(34 - k * 2.1)}" width="${f(width)}" height="1.5" fill="${on || next ? col : "#28323c"}"${next ? ' class="blink"' : ""}/>`;
    }
  });
  face += `<path d="M5 37l9-23h5l-9 23z" fill="#fff" opacity=".1"/>`;
  return `${o}${onLeft(P(x0, y1, H), face)}</g>`;
}

/* ---------- bollitore dell'acqua calda, dentro casa al posto della porta ---------- */
function tank(t, prefix) {
  const [bx, by] = P(96, 158, 0), r = 11.5, ry = 5, H = 50, top = by - H, on = t.on;
  const body = `M${f(bx - r)} ${f(by - 3)}V${f(top)}A${r} ${ry} 0 0 1 ${f(bx + r)} ${f(top)}V${f(by - 3)}A${r} ${ry} 0 0 1 ${f(bx - r)} ${f(by - 3)}Z`;
  const metal = `<linearGradient id="${prefix}tk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f8b96"/><stop offset=".3" stop-color="#f7f9fb"/><stop offset=".55" stop-color="#dfe5ea"/><stop offset="1" stop-color="#65717c"/></linearGradient><linearGradient id="${prefix}wt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f6fd0"/><stop offset=".55" stop-color="${on ? "#f59e0b" : "#3b82c4"}"/><stop offset="1" stop-color="${on ? "#ef4444" : "#4f93d0"}"/></linearGradient>`;
  let o = `<g data-e="${esc(t.entity)}" class="tank" data-on="${on ? 1 : 0}"><defs>${metal}</defs>`;
  o += `<ellipse cx="${f(bx + 3)}" cy="${f(by + 1)}" rx="${r + 5}" ry="${ry + 1}" fill="#000" opacity=".4" style="filter:blur(2.5px)"/>`;
  if (on) o += `<ellipse cx="${f(bx)}" cy="${f(by - H / 2)}" rx="${r + 8}" ry="${H / 2 + 8}" fill="#ff8a3c" opacity=".18" style="filter:blur(6px)"/>`;
  /* tubi in rame che salgono ed entrano nel muro */
  for (const [dx, color] of [[-5, "#3b82f6"], [5, "#e5484d"]]) {
    const d = `M${f(bx + dx)} ${f(top - 3)}V${f(top - 9)}L${f(bx + dx - 7)} ${f(top - 12.5)}`;
    o += line(d, "#8a4f25", 3.4) + line(d, "#d08a52", 2) + `<circle cx="${f(bx + dx)}" cy="${f(top - 5.5)}" r="2" fill="${color}"/>`;
  }
  o += `<path d="M${f(bx - r + 3)} ${f(by - 2)}v3M${f(bx + r - 3)} ${f(by - 2)}v3" stroke="#3a444e" stroke-width="2.4"/>`;
  o += `<path d="${body}" fill="url(#${prefix}tk)" stroke="#5c6873" stroke-width=".6"/>`;
  o += `<ellipse cx="${f(bx)}" cy="${f(top)}" rx="${r}" ry="${ry}" fill="#eef2f5" stroke="#8d99a6" stroke-width=".6"/><ellipse cx="${f(bx - 2)}" cy="${f(top - 1)}" rx="${r - 4}" ry="${ry - 2.2}" fill="#fff" opacity=".8"/>`;
  for (const dy of [9, H - 9]) o += line(`M${f(bx - r)} ${f(top + dy)}A${r} ${ry} 0 0 0 ${f(bx + r)} ${f(top + dy)}`, "#8d99a6", 0.8, 'opacity=".8"');
  /* pannellino con la temperatura */
  const temp = t.temp === null ? "ACS" : `${fmtNum(t.temp, 0)}°`;
  o += `<rect x="${f(bx - 8.5)}" y="${f(top + 12)}" width="12" height="9" rx="1.6" fill="#141b22"/><text x="${f(bx - 2.5)}" y="${f(top + 18.6)}" text-anchor="middle" font-size="5.6" font-weight="700" fill="${on ? "#ffb066" : "#9fc4e8"}">${temp}</text><circle cx="${f(bx - 2.5)}" cy="${f(top + 25)}" r="1.3" fill="${on ? "#ff8a3c" : "#4ade80"}"${on ? ' class="blink"' : ""}/>`;
  /* spia di livello: l'acqua si scalda e salgono le bolle */
  const gx = bx + 5.5, g0 = top + 12, gh = H - 20;
  o += `<rect x="${f(gx - 1)}" y="${f(g0 - 1)}" width="6" height="${gh + 2}" rx="3" fill="#2a333c"/><rect x="${f(gx)}" y="${f(g0)}" width="4" height="${gh}" rx="2" fill="url(#${prefix}wt)"/>`;
  if (on) for (let i = 0; i < 4; i++) o += `<circle class="bolla" cx="${f(gx + 1.2 + (i % 2) * 1.6)}" cy="${f(g0 + gh - 3)}" r=".9" fill="#fff" style="animation-delay:-${i * 0.55}s;--su:-${gh - 6}px"/>`;
  o += `<path d="M${f(bx - 7)} ${f(top + 29)}V${f(by - 7)}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".75"/>`;
  return `${o}</g>`;
}

/* Colore dell'unità esterna: una velatura sulle tre facce, che lascia vedere griglia e ombre.
   Il bianco schiarisce (screen), gli altri colori tingono (multiply). Le misure sono quelle di art.js. */
function paint(color) {
  if (!color) return "";
  const x0 = 172, x1 = 211, y0 = -18, y1 = 7.3, h = 44.8, white = color === "#ffffff";
  const style = `style="mix-blend-mode:${white ? "screen" : "multiply"}"`, fill = white ? "#77808a" : color;
  return `<g class="tint">${poly(fill, [P(x0, y1), P(x1, y1), P(x1, y1, h), P(x0, y1, h)], style)}${poly(fill, [P(x1, y0), P(x1, y1), P(x1, y1, h), P(x1, y0, h)], style)}${poly(fill, [P(x0, y0, h), P(x1, y0, h), P(x1, y1, h), P(x0, y1, h)], style)}</g>`;
}

/* tubi a terra fra la casa e la pompa di calore: mandata e ritorno */
function pipes(m, indoor) {
  const on = m.pdc.active;
  return [[5, "#3b82f6", true], [0, "#e5484d", false]].map(([off, color, back]) => {
    const start = indoor ? [P(100 + off, 162, 9), P(100 + off, 163 + off, 3)] : [P(98 + off, 151, 4), P(98 + off, 156 + off, 3)];
    /* finiscono sullo spigolo sinistro dell'unità (x - y = 165): entrano dal fianco, non dalla griglia */
    const d = path([...start, P(130 + off, 156 + off, 3), P(130 + off, off - 4, 3), P(148 + off, off - 4, 3), P(161 + off, off - 4, 10)]);
    return line(d, "#10161c", 6) + line(d, on ? color : C.off, 4.2) + (on ? line(d, "#fff", 1.5, `class="ff${back ? " rev" : ""}" stroke-dasharray="3 13" opacity=".85"`) : "");
  }).join("");
}

/* ---------- lente: dice se la pompa di calore scalda la casa (pavimento radiante) o l'acqua (doccia) ---------- */
function lens(m, cfg) {
  const heat = m.heat === "heating", col = heat ? "#ff8a3c" : "#38bdf8", [x, y] = P(140, 158), R = 34;
  let art = "";
  if (heat) {
    const coil = "M-22 10L2-3 9 1-15 14-8 18 16 5 23 9-1 22";
    art += '<path d="M-30 10L0-6 30 10 0 26Z" fill="#8a6a4e" stroke="#c9a985"/>' + line(coil, "#ff6a1f", 6, 'opacity=".5" style="filter:blur(2px)"') + line(coil, col, 2.6) + line(coil, "#fff", 1.2, 'class="ff" stroke-dasharray="7 9"');
    art += [-12, 0, 12].map((dx, i) => `<path class="calore" d="M${dx} 2c-3-4 3-7 0-11s3-7 0-11" fill="none" stroke="#ff9d52" stroke-width="2.2" stroke-linecap="round" style="animation-delay:-${i * 0.6}s"/>`).join("");
  } else {
    art += '<path d="M-14-24h14q8 0 8 8v3" fill="none" stroke="#cfd6dd" stroke-width="3.5" stroke-linecap="round"/><path d="M0-12h16l-3 6H3Z" fill="#cfd6dd"/>';
    for (let i = 0; i < 9; i++) art += `<path class="goccia" d="M${3 + (i % 3) * 5} -3v4" stroke="#7dd3fc" stroke-width="1.8" stroke-linecap="round" style="animation-delay:-${f((i % 3) * 0.23 + Math.floor(i / 3) * 0.3)}s"/>`;
    art += `<g clip-path="url(#lente)"><path class="onda" d="M-48 20q6-5 12 0${"t12 0".repeat(7)}" fill="none" stroke="#38bdf8" stroke-width="2.4"/></g>`;
  }
  const word = say(cfg, heat ? "riscaldamento" : "acqua calda"), label = word.charAt(0).toUpperCase() + word.slice(1);
  const link = heat ? [P(122, 156, 4), P(140, 156, 16)] : [P(96, 158, 6), P(132, 154, 16)];
  return `<g data-e="${esc(cfg.pdc.mode || "")}" class="lens" data-fn="${m.heat}">${line(path(link), col, 1.4, 'class="ff" stroke-dasharray="3 5"')}`
    + `<g transform="translate(${f(x)} ${f(y)}) scale(.75)"><clipPath id="lente"><circle r="${R - 2}"/></clipPath><circle r="${R}" fill="#0f1720" stroke="${col}" stroke-width="2"/>`
    + `<circle class="alone" r="${R + 3}" fill="none" stroke="${col}" stroke-width="2"/>${art}</g>${tag([x, y + R * 0.75 + 6], esc(label), col)}</g>`;
}

/* ---------- climatizzatori sotto le finestre di destra ---------- */
function clima(unit, y1) {
  const X = 120, y0 = y1 - 30, d = 9, z0 = 6, z1 = 26, on = unit.active;
  let o = `<g data-e="${esc(unit.power || unit.switch)}" class="split" data-on="${on ? 1 : 0}">`;
  o += poly("#000", [P(X, y0 - 3, z0 - 5), P(X + 4, y0 - 3, z0 - 5), P(X + 4, y1, z0 - 5), P(X, y1, z0 - 5)], 'opacity=".3"');
  o += box(X, X + d, y0, y1, z0, z1, "#fff", "#aab4bd", "#e9eef2");
  let face = '<circle cx="11" cy="10" r="8.5" fill="#39434d"/>';
  face += `<g${on ? ' class="rot"' : ""} style="transform-origin:11px 10px">${[0, 1, 2, 3].map((k) => `<path d="M11 10q6-6 5 1q-2 3-5-1z" fill="#cfd8e0" transform="rotate(${k * 90 + 25} 11 10)"/>`).join("")}</g>`;
  face += `<circle cx="11" cy="10" r="7.4" fill="none" stroke="#8d99a6" stroke-width=".6"/><circle cx="11" cy="10" r="2" fill="#e9eef2"/>${[5, 8, 11, 14].map((h) => `<path d="M22 ${h}h6" stroke="#8d99a6" stroke-width="1"/>`).join("")}`;
  o += onRight(P(X + d, y1, z1), face);
  if (on) for (const dz of [0, 6]) {
    const p = P(X + d + 3, y1 - 8, 14 + dz);
    o += line(`M${f(p[0] - 2)} ${f(p[1] + 2)}q7 1 9 7t9 6`, "#7dd3fc", 1.3, 'class="ff" stroke-dasharray="7 9"');
  }
  return `${o}</g>`;
}

/* ---------- auto: il profilo laterale estruso in larghezza, con le fiancate rastremate ---------- */
const mix = (hex, to, t) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + to * t).toString(16).padStart(2, "0")).join("")}`;
const CAR = {
  l: 100, w: 42, r: 10.5, base: 7, belt: 23, axle: [20, 78],
  profile: [[0, 15], [2, 18], [8, 21], [28, 24, "glass"], [40, 34, "glass"], [46, 36], [62, 35.5, "glass"], [76, 29, "glass"], [84, 26], [97, 24], [100, 20]],
  windows: [[[33, 25], [42.5, 33.5], [52, 34], [52, 25]], [[55, 25], [55, 34], [63, 33.5], [73, 28], [74, 25]]],
  crease: [[2, 16], [30, 19], [99, 20]], sill: [[32, 8], [67, 8]], doors: [31, 53.5, 72],
};
function car(x, y, paint, prefix) {
  const { l, w, r, base, belt, axle, profile: pr, windows, crease, sill, doors } = CAR;
  const col = [mix(paint, 0, 0.45), mix(paint, 0, 0.22), paint, mix(paint, 255, 0.22)];
  const inset = (h) => (h <= 20 ? 1.5 : 1.5 + (h - 20) * 0.42);
  const pt = (u, h, near) => P(x + (near ? w - inset(h) : inset(h)), y + l - u, h);
  const shade = P(x + w / 2 + 4, y + l / 2);
  let o = `<defs><linearGradient id="${prefix}cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col[3]}"/><stop offset=".5" stop-color="${col[2]}"/><stop offset="1" stop-color="${col[0]}"/></linearGradient><linearGradient id="${prefix}cg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0c1a2b"/><stop offset=".55" stop-color="#2d5578"/><stop offset="1" stop-color="#a9d4f2"/></linearGradient></defs>`;
  o += `<ellipse cx="${f(shade[0])}" cy="${f(shade[1] + 2)}" rx="62" ry="24" transform="rotate(-27 ${f(shade[0])} ${f(shade[1])})" fill="#000" opacity=".55" style="filter:blur(5px)"/>`;
  const wheel = (u, near) => {
    const p = P(x + (near ? w : 6), y + l);
    return `<g transform="matrix(${c} -${sn} 0 -1 ${f(p[0])} ${f(p[1])})"><circle cx="${u}" cy="${r}" r="${r}" fill="#0b0e11"/><circle cx="${u}" cy="${r}" r="${r - 2.6}" fill="#1c2228"/><circle cx="${u}" cy="${r}" r="${r - 3.6}" fill="#c6ced6"/>${[0, 72, 144, 216, 288].map((g) => `<path d="M${u - 1.3} ${r}l1.3 ${r - 4}l1.3-${r - 4}z" fill="#4b545e" transform="rotate(${g} ${u} ${r})"/>`).join("")}<circle cx="${u}" cy="${r}" r="1.7" fill="#2b333b"/></g>`;
  };
  o += wheel(axle[0], false) + wheel(axle[1], false);
  /* superfici viste dall'alto, dal fondo verso il muso */
  for (let i = pr.length - 2; i >= 0; i--) {
    const [u0, h0, glass] = pr[i], [u1, h1] = pr[i + 1], slope = (h1 - h0) / Math.max(0.5, u1 - u0);
    const fill = glass ? (slope > 0 ? `url(#${prefix}cg)` : "#152d45") : slope > 1.2 ? col[0] : slope > 0.25 ? col[2] : slope < -0.4 ? col[0] : col[3];
    o += poly(fill, [pt(u0, h0, false), pt(u0, h0, true), pt(u1, h1, true), pt(u1, h1, false)], `stroke="${glass ? col[0] : fill}" stroke-width=".6"`);
  }
  /* fiancata, con i passaruota */
  const arches = [...axle].reverse().flatMap((u) => Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [u + Math.cos(a) * (r + 2), Math.max(base, r + Math.sin(a) * (r + 2))]; }));
  const under = [[pr[pr.length - 1][0], base], ...arches, [pr[0][0], base]];
  o += poly(`url(#${prefix}cr)`, [...pr, ...under].map(([u, h]) => pt(u, h, true)), `stroke="${col[0]}" stroke-width=".6"`);
  for (const win of windows) o += poly(`url(#${prefix}cg)`, win.map(([u, h]) => pt(u, h, true)), 'stroke="#0b1622" stroke-width="1.1" stroke-linejoin="round"');
  const side = (list) => path(list.map(([u, h]) => pt(u, h, true)));
  o += line(side(crease), "#fff", 1, 'opacity=".55"') + line(side(sill), "#14181d", 3.6, 'opacity=".85"');
  for (const d of doors) o += line(side([[d, sill[0][1] + 2], [d, belt]]), col[0], 0.8);
  for (const d of doors.slice(1)) o += line(side([[d - 9, belt - 3], [d - 4, belt - 3]]), "#eef2f6", 1.5);
  o += wheel(axle[0], true) + wheel(axle[1], true);
  const front = (x0, x1, z0, z1, color, more = "") => poly(color, [P(x + x0, y + l, z0), P(x + x1, y + l, z0), P(x + x1, y + l, z1), P(x + x0, y + l, z1)], more);
  const nose = pr[0][1], glow = 'style="filter:drop-shadow(0 0 3px #cfeaff)"';
  o += front(2, w - 2, base, nose, col[1]) + front(11, w - 11, base + 2, base + 6, "#12161a") + front(3, 12, nose - 3.5, nose - 0.5, "#eaf6ff", glow) + front(w - 12, w - 3, nose - 3.5, nose - 0.5, "#eaf6ff", glow);
  const tail = pr[pr.length - 1];
  o += line(side([[tail[0] - 0.5, tail[1] - 2], [tail[0] - 6, tail[1] - 2.5]]), "#ff3b30", 2.6);
  const mirror = P(x + w + 2.5, y + l - windows[0][0][0] - 1, belt + 1);
  return `${o}<ellipse cx="${f(mirror[0])}" cy="${f(mirror[1])}" rx="4.2" ry="2.7" fill="${col[2]}" stroke="${col[0]}" stroke-width=".6"/>`;
}

/* auto, colonnina e cavo di ricarica; i cartellini stanno davanti a tutto */
function charge(load, cfg, prefix) {
  const cx = 180, cy = 34, px = cx + 34, py = 150, on = load.active;
  let o = `<g data-e="${esc(load.power || load.switch)}" class="car" data-on="${on ? 1 : 0}">${car(cx, cy, cfg.car_color, prefix)}`;
  const plug = P(cx + 41, cy + CAR.l - 24, 20);
  const from = cfg.charger ? P(px + 8, py + 4, 28) : P(128, 150, 4);
  const bend = cfg.charger ? `C${f(from[0] + 8)} ${f(from[1] + 30)} ${f(plug[0] - 4)} ${f(plug[1] + 36)}` : `C${f(from[0] + 20)} ${f(from[1] + 40)} ${f(plug[0] - 20)} ${f(plug[1] + 40)}`;
  o += flow(`M${f(from[0])} ${f(from[1])}${bend} ${f(plug[0])} ${f(plug[1])}`, C.car, on, false, 2.2);
  o += `<circle cx="${f(plug[0])}" cy="${f(plug[1])}" r="2.8" fill="${on ? C.car : "#8d99a6"}"/>`;
  if (cfg.charger) {
    const foot = P(px + 4, py + 4), face = P(px + 8, py + 4, 36);
    o += `<ellipse cx="${f(foot[0])}" cy="${f(foot[1])}" rx="11" ry="4" fill="#000" opacity=".5"/>` + box(px, px + 8, py, py + 8, 0, 46, "#fff", "#8d99a6", "#dfe5ea");
    o += onRight(face, `<rect x="-3" y="-5" width="6" height="9" rx="1" fill="#10161c"/><path d="M.5-3.5-1.500 0H0L-.5 2.500 1.800-1H.3Z" fill="${on ? C.car : "#56636f"}"${on ? ' class="blink"' : ""}/>`);
    if (load.w !== null) { const p = fmtPower(load.w); o += tag(P(px + 12, py + 16, -4), `${p.n} ${p.u}`, on ? C.car : "#8d99a6"); }
  }
  if (on) o += tag(P(cx + 46, cy + 113, 9), `⚡ ${say(cfg, "in carica")}`, "#4ade80", "polsa");
  return `${o}</g>`;
}

const TURN = 135; /* bracci orizzontali, visti di fronte */
export function casa(m, cfg, prefix) {
  const levels = bankLevels(m), roof = cfg.panels && m.solar.length > 0, indoor = !!m.tank;
  let extra = "";
  /* il traliccio sta dietro la pompa di calore; il cavo entra dal quadretto sul muro di destra */
  let behind = "";
  if (m.grid) {
    /* in fondo, lontano dalla casa: piccolo, velato e con i piedi sulle colline */
    const [ax, ay] = pylonPoint(374, 210, 0.4, 0.72, "iso", 21, 33, TURN);
    behind = `<g opacity=".85">${pylon(374, 210, 0.4, 0.72, "iso", TURN)}</g>` + flow(`M${f(ax)} ${f(ay)}C${f(ax - 12)} ${f(ay + 48)} 316 316 286 300`, C.grid, m.grid.dir !== "idle", m.grid.dir === "export", 2.2)
      + '<rect x="-4" y="-6" width="8" height="12" rx="1.5" transform="matrix(1 -.52 0 1 286 300)" fill="#cbd4dc" stroke="#6d7985"/>';
  }
  if (m.pdc) extra += paint(cfg.pdc.color) + pipes(m, indoor);
  if (indoor) extra += tank(m.tank, prefix);
  if (cfg.clima) m.loads.filter((l) => l.kind === "clima").slice(0, 2).forEach((unit, i) => { extra += clima(unit, i ? 43 : 139); });
  if (levels.length) extra += battery(m, levels, cfg.battery.soc || cfg.battery.power);
  const load = m.loads.find((l) => l.kind === "car");
  if (load && cfg.car) extra += charge(load, cfg, prefix);
  extra += wallSiren(m, prefix);
  if (m.pdc && m.heat !== "standby") extra += lens(m, cfg);
  let art = BASE_ART.scene("fedele", prefix, false, { noWindow: levels.length > 0, noDoor: indoor, fullRoof: roof });
  /* con il bollitore al posto della porta, il serbatoio del disegno di partenza sarebbe un doppione */
  if (indoor) art = art.replaceAll('class="k-dhw"', 'class="k-dhw" style="display:none"');
  return art.replace("<!--dietro-->", behind).replace("<!--fine-->", `${extra}<!--fine-->`);
}
