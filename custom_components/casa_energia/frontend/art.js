// GENERATO da tools/estrai_grafica.py: non modificare a mano.
// Disegno e grafico dalla card Base di Kronoterm (licenza MIT, vedi LICENSE).
import { tr, dec } from "./i18n.js";

function fmt(min) {
  return String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function nowMinutes(timeZone, now) {
  const d = now || new Date();
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
    return Number(p.hour) * 60 + Number(p.minute);
  } catch (err) {
    return d.getHours() * 60 + d.getMinutes();
  }
}

const BASE_ART = (() => {
  const n = (v) => String(Number(Number(v).toFixed(1)));
  const n4 = (v) => Number(v).toFixed(4);
  const pts = (...p) => p.map(([x, y]) => `${n(x)},${n(y)}`).join(" ");
  const times = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join("");
  /* Numeri "casuali" sempre uguali: stelle, bolle e scintille non si spostano a ogni ridisegno. */
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  /* Parte dell'impianto (dhw, floor): si nasconde se in Home Assistant quel circuito non esiste. */
  const part = (name, s) => `<g class="k-${name}">${s}</g>`;

  const turn = (list, fn) => list.map((a) => fn(a)).join("");
  /* Icone: griglia 24, tratto 1.6, estremi tondi. */
  const ICON = {
    power: '<path d="M12 3.5v8.2M7.4 6.4a7.7 7.7 0 1 0 9.2 0"/>',
    heat: turn([6.5, 12, 17.5], (x) => `<path d="M${x} 4c-2 2.3 2 4.2 0 6.5s2 4.2 0 6.5"/>`) + '<path d="M4 20.5h16"/>',
    tap: '<path d="M3.5 8.6h9.2a5.3 5.3 0 0 1 5.3 5.3v.9h-4.2v-.6a1.6 1.6 0 0 0-1.6-1.6H3.5zM8.6 8.6V4.7M5.6 4.7h6"/><path d="M15.9 17.6c-.9 1.1-1.3 1.7-1.3 2.2a1.3 1.3 0 0 0 2.6 0c0-.5-.4-1.1-1.3-2.2z"/>',
    ice: turn([0, 60, 120, 180, 240, 300], (a) => `<g transform="rotate(${a} 12 12)"><path d="M12 12V3.2M9.7 4.9 12 7.2l2.3-2.3"/></g>`),
    alarm: '<path d="M10.7 4.6 3 18a1.5 1.5 0 0 0 1.3 2.2h15.4A1.5 1.5 0 0 0 21 18L13.3 4.6a1.5 1.5 0 0 0-2.6 0zM12 9.6v4.6M12 17v.1"/>',
    cloud: '<path d="M7 18.8a4.2 4.2 0 0 1-.5-8.4 5.9 5.9 0 0 1 11.3-.8 4.65 4.65 0 0 1-.6 9.2z"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 0 0 0 17c1.5 0 2-.9 2-1.8 0-1.3-1-1.5-1-2.6 0-.9.7-1.6 1.7-1.6h2.3a3.5 3.5 0 0 0 3.5-3.5c0-4.2-3.8-7.5-8.5-7.5z"/><path d="M7.6 12.4v.01M9.3 8.4v.01M13.6 7.3v.01M17 9.8v.01" stroke-width="2.2"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    unit: '<path d="M8.5 4h11a.8.8 0 0 1 .8.8v14.4a.8.8 0 0 1-.8.8h-11zM8.5 4 3.7 5.6v12.8L8.5 20M11.5 7.5h6M11.5 10.3h6M11.5 13.1h6M8.5 16.6h11.8"/>',
    bolt: '<path d="M13 3.5 5.5 13.6h5.3l-.9 6.9 7.6-10.2h-5.3z"/>',
    wave: '<path d="M3 12c1.5-8 4.5-8 6 0s4.5 8 6 0 4.5-8 6 0"/>',
    thermo: '<path d="M10 13.7V5.6a2 2 0 0 1 4 0v8.1a3.9 3.9 0 1 1-4 0zM12 9.5v6"/><circle cx="12" cy="17" r=".9"/>',
    out: '<circle cx="12" cy="12" r="3.9"/>' + turn([0, 45, 90, 135, 180, 225, 270, 315], (a) => `<path transform="rotate(${a} 12 12)" d="M12 3v2.2"/>`),
  };
  const icon = (k) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

  /* Sfumature: stops = [posizione, colore, opacità]. */
  const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" style="stop-color:${c};stop-opacity:${a}"/>`).join("");
  const lg = (id, list, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
  const rg = (id, list, extra = "") => `<radialGradient id="${id}"${extra && ` ${extra}`}>${stops(list)}</radialGradient>`;
  const blur = (id, m, d) => `<filter id="${id}" x="-${m}%" y="-${m}%" width="${100 + 2 * m}%" height="${100 + 2 * m}%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
  /* Colore dell'unità (body, front, plinth) mescolato con bianco o nero. */
  const mx = (v, o, p) => `color-mix(in srgb,var(--unit-${v}) ${p}%,${o})`;

  const DEFS = [
    lg("sky", [[0, "var(--s0)", 1], [0.45, "var(--s1)", 1], [0.8, "var(--s2)", 1], [1, "var(--s3)", 1]]),
    lg("skyw", [[0, "var(--s1)", 1], [0.6, "var(--s2)", 1], [1, "var(--s3)", 1]]),
    rg("disc", [[0, "var(--d0)", 1], [0.55, "var(--d0)", 1], [1, "var(--d1)", 1]]),
    rg("sun", [[0, "var(--sun)", 0.95], [0.12, "var(--sun)", 0.5], [0.4, "var(--sun)", 0.14], [1, "var(--sun)", 0]]),
    lg("tank", [[0, "#59636f", 1], [0.14, "#d9dfe5", 1], [0.34, "#f6f8fa", 1], [0.62, "#a9b3bd", 1], [0.88, "#606b77", 1], [1, "#3d464f", 1]], 0, 0, 1, 0),
    lg("water", [[0, "#ff8a4c", 1], [0.38, "#e0576a", 1], [0.72, "#3b6fe0", 1], [1, "#1d4fb8", 1]]),
    lg("tube", [[0, "#000", 0.5], [0.25, "#fff", 0.35], [0.5, "#fff", 0], [1, "#000", 0.45]], 0, 0, 1, 0),
    rg("warm", [[0, "#ff9a4a", 0.6], [0.5, "#ff7a2a", 0.2], [1, "#ff7a2a", 0]]),
    rg("aqua", [[0, "#5aa9ff", 0.75], [0.5, "#3b82f6", 0.25], [1, "#3b82f6", 0]]),
    rg("mist", [[0, "#eaf4fb", 0.75], [0.6, "#d6e8f4", 0.25], [1, "#d6e8f4", 0]]),
    rg("spark", [[0, "#ffe2b8", 1], [0.4, "#ff9a4a", 0.8], [1, "#ff7a2a", 0]]),
    lg("wave", [[0, "#ffc48a", 0], [0.55, "#ffa057", 0.95], [1, "#ff6a1f", 0]]),
    lg("vig", [[0, "var(--bg)", 0], [1, "var(--bg)", 1]]),
    rg("shad", [[0, "#000", 0.6], [0.6, "#000", 0.3], [1, "#000", 0]]),
    blur("b1", 100, 1), blur("b2", 50, 2), blur("b4", 60, 4.5),
    lg("icl", [[0, "#f4fbff", 0.95], [1, "#a9dcf7", 0.35]]),
    '<filter id="frost" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 .95  0 0 0 0 .985  0 0 0 0 1  0 0 0 3.4 -1.35"/><feComposite in2="SourceGraphic" operator="in"/></filter>',
    /* unità esterna */
    lg("uB", [[0, mx("body", "#fff", 86), 1], [0.55, "var(--unit-body)", 1], [1, mx("body", "#000", 78), 1]]),
    lg("uT", [[0, mx("body", "#fff", 62), 1], [1, mx("body", "#fff", 84), 1]]),
    lg("uP", [[0, mx("plinth", "#fff", 88), 1], [1, mx("plinth", "#000", 78), 1]]),
    lg("uL", [[0, "#fff", 0.13], [0.45, "#fff", 0.03], [1, "#000", 0.22]], 0, 0, 1, 0.35),
    lg("uR", [[0, "#cfe8ff", 0], [0.5, "#cfe8ff", 1], [1, "#cfe8ff", 0]]),
    lg("uFr", [[0, "#e6f6ff", 0.5], [0.5, "#e6f6ff", 0.12], [1, "#e6f6ff", 0.55]]),
    rg("uM", [[0, "#fff", 0.3], [0.6, "#fff", 0.55], [1, "#fff", 1]], 'cx=".5" cy=".42" r=".7"'),
    '<mask id="uMk" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="115"><rect width="100" height="115" fill="url(#uM)"/></mask>',
  ].join("");

  /* ---------- pezzi in comune ---------- */

  const vapor = (w, k = 1, at = "") => `<g class="s-ice"${at && ` transform="${at}"`}>${times(8, (i) => `<ellipse class="mist" cx="${n(w * (0.1 + 0.8 * ((i * 0.37) % 1)))}" cy="0" rx="${n(20 * k + rnd() * 10)}" ry="${n(15 * k + rnd() * 6)}" fill="url(#mist)" style="animation-delay:-${n(i * 0.5)}s"/>`)}</g>`;
  const drip = (xs, y) => `<g class="s-ice">${xs.map((x, i) => `<path class="drip" d="M${n(x)} ${n(y)}c-1.6 2.4-2.3 3.4-2.3 4.6a2.3 2.3 0 0 0 4.6 0c0-1.2-.7-2.2-2.3-4.6z" fill="#a9dcf7" style="animation-delay:-${n(i * 0.37)}s"/>`).join("")}</g>`;
  const pipe = (d, kind, cls, w = 7) => {
    const line = (attrs, width, more = "") => `<path ${attrs}d="${d}" ${more}stroke-width="${n(width)}"`;
    return `<g class="pipe ${kind} ${cls}" fill="none" stroke-linecap="round" stroke-linejoin="round">${line('class="gl" ', w + 4)} filter="url(#b4)"/>${line("", w + 1.6, 'stroke="#0b0f13" ')}/>${line("", w, 'stroke="#6b7682" ')}/>${line('class="fl" ', w - 2)}/>${line('class="fw" ', w - 3.6)}/>${line("", w * 0.14, 'stroke="#fff" stroke-opacity=".28" ')} transform="translate(-${n(w * 0.18)} -${n(w * 0.18)})"/></g>`;
  };
  const waves = (xs, y, h, sw) => {
    const q = h / 4;
    return `<g class="s-heat" fill="none" stroke-linecap="round">${xs.map((x, i) => `<path class="hw" d="M${n(x)} ${n(y)}c-4-${n(q * 0.7)} 4-${n(q * 1.3)} 0-${n(q * 2)}s4-${n(q * 1.3)} 0-${n(q * 2)}" stroke="url(#wave)" stroke-width="${n(sw * (0.65 + 0.3 * (i % 2)))}" style="animation-delay:-${n((i * 0.77) % 2)}s"/>`).join("")}</g>`;
  };
  const sparks = (x0, x1, y, k) => `<g class="s-heat">${times(k, (i) => `<circle class="sp" cx="${n(x0 + (x1 - x0) * rnd())}" cy="${n(y + rnd() * 6)}" r="${n(1.6 + rnd() * 1.5)}" fill="url(#spark)" style="animation-delay:-${n((4 * i) / k)}s;--dx:${n(rnd() * 14 - 7)}px"/>`)}</g>`;

  /* Bollitore: mantello metallico, oblò verticale con acqua stratificata e serpentina. */
  const tank = (x, y, w, h) => {
    const wx = x + w * 0.24, ww = w * 0.52, wy = y + h * 0.17, wh = h * 0.66, e = w * 0.12;
    const st = (wh * 0.42) / 5;
    const c = `M${n(wx - 2)} ${n(wy + wh * 0.5)}` + times(5, (i) => `q${n(ww / 2 + 2)} ${n(st * 1.1)} ${n(ww + 4)} ${n(st * 0.5)}${i < 4 ? `m-${n(ww + 4)} ${n(st * 0.5)}` : ""}`);
    return `<ellipse class="s-dhw" cx="${n(x + w / 2)}" cy="${n(y + h / 2)}" rx="${n(w * 1.05)}" ry="${n(h * 0.72)}" fill="url(#aqua)"/>`
      + `<path d="M${n(x + w * 0.22)} ${n(y + h)}v6M${n(x + w * 0.78)} ${n(y + h)}v6" stroke="#2b333b" stroke-width="4"/>`
      + `<path d="M${n(x)} ${n(y + e)}q${n(w / 2)}-${n(e * 2)} ${n(w)} 0V${n(y + h - e)}q-${n(w / 2)} ${n(e * 2)}-${n(w)} 0z" fill="url(#tank)"/>`
      + `<path d="M${n(x)} ${n(y + e + 2)}q${n(w / 2)} ${n(e * 1.4)} ${n(w)} 0M${n(x)} ${n(y + h - e - 2)}q${n(w / 2)} ${n(e * 1.4)} ${n(w)} 0" fill="none" stroke="#39424b" stroke-opacity=".5" stroke-width=".8"/>`
      + `<clipPath id="wc"><rect x="${n(wx)}" y="${n(wy)}" width="${n(ww)}" height="${n(wh)}" rx="${n(ww * 0.3)}"/></clipPath>`
      + `<rect x="${n(wx - 1.8)}" y="${n(wy - 1.8)}" width="${n(ww + 3.6)}" height="${n(wh + 3.6)}" rx="${n(ww * 0.3 + 1.8)}" fill="#20272e"/>`
      + `<g clip-path="url(#wc)"><rect x="${n(wx)}" y="${n(wy)}" width="${n(ww)}" height="${n(wh)}" fill="url(#water)"/>`
      + `<path d="${c}" fill="none" stroke="#0d2a5c" stroke-opacity=".6" stroke-width="${n(w * 0.075)}"/><path class="coil" d="${c}" fill="none" stroke-width="${n(w * 0.05)}"/>`
      + `<g class="s-dhw">${times(7, (i) => `<circle class="bub" cx="${n(wx + ww * (0.15 + 0.7 * rnd()))}" cy="${n(wy + wh * 0.96)}" r="${n(w * 0.018 + rnd() * w * 0.025)}" style="animation-delay:-${n(i * 0.29)}s;--up:-${n(wh * 0.95)}px"/>`)}</g>`
      + `<rect x="${n(wx)}" y="${n(wy)}" width="${n(ww)}" height="${n(wh)}" fill="url(#tube)"/></g>`;
  };
  /* free(x, y): dove può stare una stella (non dietro ai numeri, dove sembrerebbe una virgola). */
  /* Nuvole: [x, y, scala, durata della deriva, solo di giorno (1)]. */
  const clouds = (list) => `<g class="clouds">${list.map(([x, y, k, s, day]) => `<g${day ? ' class="dayc"' : ""} transform="translate(${x} ${y}) scale(${k})"><g class="cl" style="animation-duration:${s}s"><path d="M-30 9a8.5 8.5 0 0 1 1-17 13 13 0 0 1 24-5 10.5 10.5 0 0 1 18 4 9.2 9.2 0 0 1 16 5 6.6 6.6 0 0 1 0 13z"/><path d="M-30 9a8.5 8.5 0 0 1-7-5c12 3 54 3 72 0a6.6 6.6 0 0 1-6 5z" class="cls"/></g></g>`).join("")}</g>`;
  /* sx, sy: sole di giorno e luna; lx, ly: sole basso di alba e tramonto; cs: nuvole. */
  const sky = (w, h, hz, sx, sy, r, lx, ly, cs, free = () => true) => `<rect width="${w}" height="${h}" fill="url(#sky)"/>`
    + `<g class="stars" fill="#fff">${times(46, () => { const x = rnd() * w, y = rnd() * hz * 0.8; const star = `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.4 + rnd() * 0.8)}" class="tw" style="animation-delay:-${n(rnd() * 4)}s"/>`; return free(x, y) ? star : ""; })}</g>`
    + `<g class="astro" style="--sx:${sx}px;--sy:${sy}px;--lx:${lx}px;--ly:${ly}px"><circle r="${r}" fill="url(#sun)" class="halo"/><g class="rays">${times(12, (i) => `<path transform="rotate(${i * 30})" d="M-1.5 -18L0 -${i % 2 ? 25 : 30}L1.5 -18z"/>`)}</g><circle class="disc" r="13" fill="url(#disc)"/><path class="moon" d="M4-11A11.5 11.5 0 1 0 11 5 9.5 9.5 0 0 1 4-11z"/></g>${clouds(cs)}`;
  const hills = (w, y, at = "") => `<path ${at}d="M0 ${y - 34} C60 ${y - 50} 90 ${y - 62} 150 ${y - 40} S260 ${y - 70} 320 ${y - 52} 390 ${y - 60} ${w} ${y - 44} V${y + 14} H0z" style="fill:var(--h1)"/><path ${at}d="M0 ${y - 12} C50 ${y - 28} 120 ${y - 20} 190 ${y - 14} S330 ${y - 30} ${w} ${y - 18} V${y + 14} H0z" style="fill:var(--h2)"/>`;

  /* ---------- unità esterna: monoblocco squadrato a lamelle, faccia frontale 100x115 ---------- */

  const UH = 115, PL = 101;
  const front = (ns) => {
    const top = 2.2, p = (PL - 1 - top) / ns, h = p * 0.62;
    const row = (i) => top + i * p + p * 0.2;
    const sl = times(ns, (i) => `M1.6 ${row(i).toFixed(2)}H95.6L98.4 ${(row(i) + h).toFixed(2)}H1.6z`);
    const hi = times(ns, (i) => `M1.6 ${(row(i) + 0.25).toFixed(2)}H95.8`);
    const lo = times(ns, (i) => `M1.6 ${(row(i) + h - 0.3).toFixed(2)}H98.2`);
    const icicles = (y, list) => list.map(([x, q]) => `M${n(x)} ${n(y)}l1.1 ${n(q)} 1.1-${n(q)}z`).join("");
    const ice = icicles(PL - 0.5, [[4, 6], [7.5, 9], [11, 5], [19, 6], [29, 8], [32.5, 5], [41, 7], [52, 10], [55.5, 6], [66, 5], [74, 8], [77.5, 5], [86, 7], [94, 5]])
      + icicles(UH - 0.3, [[6, 4], [16, 6], [20, 4], [37, 5], [58, 6], [61.5, 4], [80, 5], [92, 6]]);
    return `<rect width="100" height="115" style="fill:${mx("front", "#000", 42)}"/>`
      + `<path d="${sl}" style="fill:${mx("front", "#fff", 86)}"/><path d="${hi}" style="stroke:${mx("front", "#fff", 62)}" stroke-width=".5"/><path d="${lo}" stroke="#000" stroke-opacity=".35" stroke-width=".6"/>`
      + `<clipPath id="uC"><path d="${sl}"/></clipPath><g class="s-run" clip-path="url(#uC)"><rect class="rip" x="0" y="-42" width="100" height="42" fill="url(#uR)"/></g>`
      + `<rect y="${PL}" width="100" height="${UH - PL}" fill="url(#uP)"/><path d="M0 ${PL + 0.3}H100" stroke="#fff" stroke-opacity=".16" stroke-width=".5"/>`
      + '<rect width="100" height="115" fill="url(#uL)"/><rect x="5" y="4.2" width="15" height="3.2" rx=".4" fill="#8d9196" opacity=".8"/>'
      + '<rect x=".4" y=".4" width="99.2" height="114.2" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width=".7"/>'
      + '<circle class="ledg" cx="92.5" cy="108" r="2.6" filter="url(#b1)"/><circle class="led" cx="92.5" cy="108" r="1.3"/>'
      + `<g class="s-ice"><rect width="100" height="115" fill="url(#uFr)"/><g mask="url(#uMk)"><g clip-path="url(#uC)"><rect width="100" height="115" fill="#e4f5fe" opacity=".62"/></g><rect width="100" height="115" fill="#fff" filter="url(#frost)" opacity=".22"/></g><rect x=".6" y=".6" width="98.8" height="113.8" fill="none" stroke="#f2fbff" stroke-opacity=".75" stroke-width="1.2"/><path d="${ice}" fill="url(#icl)"/></g>`;
  };
  const side = (a, b, c, d) => {
    const q = pts(a, b, c, d);
    const edge = ([x1, y1], [x2, y2], more) => `<path d="M${x1} ${y1}L${x2} ${y2}" ${more}/>`;
    return `<polygon points="${q}" fill="url(#uB)"/>${edge(a, b, 'stroke="#fff" stroke-opacity=".35" stroke-width=".7"')}${edge(a, d, 'stroke="#fff" stroke-opacity=".22" stroke-width=".6"')}${edge(d, c, 'stroke="#000" stroke-opacity=".4" stroke-width=".8"')}<g class="s-ice"><polygon points="${q}" fill="url(#uFr)"/></g>`;
  };
  /* Profondità dell'unità: larghezza del fianco rispetto al frontale (100), e in assonometria. */
  const DEPTH = 18, DEPTH_ISO = 35;
  const oblique = () => {
    const q = DEPTH / 25, a = [-DEPTH, 1.6 * q], b = [-DEPTH, 115 - 3.5 * q];
    const top = pts(a, [-13 * q, -2.4 * q], [100 - 2.5 * q, -2.4 * q], [100, 0], [0, 0]);
    return `<polygon points="${top}" fill="url(#uT)"/><polygon class="s-ice" points="${top}" fill="#eef9ff" opacity=".6"/>${side(a, [0, 0], [0, 115], b)}${front(25)}<path d="M0 0V115" stroke="#000" stroke-opacity=".55" stroke-width=".8"/>`;
  };
  /* Aria che esce dal frontale. */
  const stream = (ds, x1, y1, x2, y2) => `<linearGradient id="uA" gradientUnits="userSpaceOnUse" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"><stop offset="0" stop-color="#cfe9ff" stop-opacity="0"/><stop offset=".42" stop-color="#cfe9ff" stop-opacity=".8"/><stop offset="1" stop-color="#cfe9ff" stop-opacity="0"/></linearGradient>`
    + `<g class="s-run"><g class="airs" fill="none" stroke="url(#uA)" stroke-linecap="round">${ds.map((d, i) => { const t = n((i * 0.7) % 2); return `<path class="as" pathLength="100" d="${d}" stroke-width="6" opacity=".5" filter="url(#b2)" style="animation-delay:-${t}s"/><path class="as" pathLength="100" d="${d}" stroke-width=".9" opacity=".38" style="animation-delay:-${t}s"/>`; }).join("")}</g></g>`;

  /* ---------- pannelli fotovoltaici ---------- */

  /* Si vedono con data-solar=on; con data-pv=on (stanno producendo) arrivano i raggi, un riflesso scorre sulle celle e l'energia scende verso casa.
     at: matrice del piano della falda; list: moduli [u, v, larghezza, altezza] su quel piano; nu, nv: celle per modulo. */
  const PV_DEFS = lg("pvC", [[0, "var(--pv0)", 1], [1, "var(--pv1)", 1]], 0, 0, 1, 1) + lg("pvR", [[0, "#fff", 0.1], [0.5, "#fff", 1], [1, "#fff", 0.25]], 0, 0, 1, 0) + lg("pvS", [[0, "#dff1ff", 0], [0.5, "#f4fbff", 1], [1, "#dff1ff", 0]], 0, 0, 1, 0) + rg("pvW", [[0, "#fff6cf", 1], [0.35, "#ffdf85", 0.6], [1, "#ffc94d", 0]], 'cx=".5" cy=".3" r=".6"');
  const panels = (id, at, list, nu, nv, frame) => {
    const box = (k) => list.map(([u, v, w, h]) => `M${n(u + k)} ${n(v + k)}h${n(w - 2 * k)}v${n(h - 2 * k)}h-${n(w - 2 * k)}z`).join("");
    const lines = list.map(([u, v, w, h]) => times(nu - 1, (i) => `M${n(u + (w * (i + 1)) / nu)} ${n(v)}v${n(h)}`) + times(nv - 1, (i) => `M${n(u)} ${n(v + (h * (i + 1)) / nv)}h${n(w)}`)).join("");
    const u0 = Math.min(...list.map(([u]) => u)), u1 = Math.max(...list.map(([u, , w]) => u + w));
    const v0 = Math.min(...list.map(([, v]) => v)), v1 = Math.max(...list.map(([, v, , h]) => v + h));
    const band = (u, w, attrs) => `<path d="M${n(u)} ${n(v0)}h${n(w)}l${n((v0 - v1) * 0.45)} ${n(v1 - v0)}h-${n(w)}z" ${attrs}/>`;
    return `<clipPath id="${id}"><path d="${box(frame)}"/></clipPath>` + G(at, `<path class="pvg" d="${box(-1)}" filter="url(#b4)"/><path d="${box(0)}" style="fill:var(--pvf)"/><path d="${box(frame)}" style="fill:#0b1526"/>`
      + list.map(([u, v, w, h]) => `<rect x="${n(u + frame)}" y="${n(v + frame)}" width="${n(w - 2 * frame)}" height="${n(h - 2 * frame)}" fill="url(#pvC)"/>`).join("")
      + `<g clip-path="url(#${id})"><path d="${lines}" fill="none" style="stroke:var(--pvl)" stroke-width=".45"/>`
      + `<g class="pvr">${band(u0 + (u1 - u0) * 0.2, (u1 - u0) * 0.13, 'fill="url(#pvR)"')}${band(u0 + (u1 - u0) * 0.72, (u1 - u0) * 0.07, 'fill="url(#pvR)"')}</g>`
      + `<path class="pvb" d="${box(0)}" fill="url(#pvW)"/>${band(u0 - 48, 46, `class="pvs" fill="url(#pvS)" style="--pvd:${n(u1 - u0 + 96)}px"`)}</g>`);
  };
  /* Brillii negli angoli dei moduli, in coordinate del disegno. */
  const glints = (list) => `<g class="pvk">${list.map(([x, y], i) => `<path d="M${n(x)} ${n(y - 6)}l1.1 4.9 4.9 1.1-4.9 1.1-1.1 4.9-1.1-4.9-4.9-1.1 4.9-1.1z" style="animation-delay:-${n(i * 0.8)}s"/>`).join("")}</g>`;

  /* Energia che scende dai pannelli al quadro di casa: linea, alone e scintille (tratti lunghi zero con punta tonda). */
  const energy = (list) => `<g fill="none" stroke-linejoin="round" stroke-linecap="round">${list.map((d) => `<path d="${d}" stroke="#aab6c1" stroke-width="1.1" opacity=".7"/><g class="pvn"><path d="${d}" stroke="#141a12" stroke-width="3.4" opacity=".75"/><path d="${d}" class="pvl" stroke-width="1.4"/><path d="${d}" class="pvf pvh" stroke-width="7" filter="url(#b2)"/><path d="${d}" class="pvf" stroke-width="3.2"/></g>`).join("")}</g>`;
  /* Raggi dal sole (di giorno) ai pannelli. */
  const beams = (sx, sy, list, wedges) => `<radialGradient id="pvY" gradientUnits="userSpaceOnUse" cx="${sx}" cy="${sy}" r="170"><stop offset="0" stop-color="#fff0a0" stop-opacity=".95"/><stop offset=".55" stop-color="#ffe680" stop-opacity=".7"/><stop offset="1" stop-color="#ffe680" stop-opacity=".25"/></radialGradient><g class="pvy" stroke="url(#pvY)" fill="none" stroke-linecap="round">${wedges.map((w) => `<polygon points="${pts([sx, sy], ...w)}" fill="url(#pvY)" stroke="none" opacity=".2"/>`).join("")}${list.map(([x, y], i) => { const a = Math.hypot(x - sx, y - sy), k = 20 / a; return `<path d="M${n(sx + (x - sx) * k)} ${n(sy + (y - sy) * k)}L${n(x)} ${n(y)}" stroke-width="2.6" style="animation-delay:-${n(i * 0.37)}s"/>`; }).join("")}</g>`;
  /* Quadro a cui arriva la linea. */
  const box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.4" fill="#eef2f5" stroke="#20272e" stroke-width="1"/><circle cx="${x + w / 2}" cy="${y + h * 0.3}" r="1.5" class="pvd"/><path d="M${x + 2.5} ${y + h * 0.65}h${w - 5}" stroke="#7b8792" stroke-width="1"/>`;

  /* ---------- "mista": casa in sezione ---------- */

  const mista = () => {
    const g = 372;
    let s = sky(420, g + 4, g, 72, 200, 130, 144, 300, [[112, 240, 0.7, 70], [372, 158, 0.75, 90], [22, 250, 0.55, 110]]) + hills(420, g - 8);
    s += `<rect y="${g}" width="420" height="80" fill="url(#gC)"/>`;
    s += lg("gC", [[0, "var(--g0)", 1], [0.5, "var(--g1)", 1], [1, "var(--bg)", 1]]);
    s += lg("roofC", [[0, "var(--r0)", 1], [1, "var(--r1)", 1]]) + lg("wallC", [[0, "var(--w0)", 1], [1, "var(--w1)", 1]], 0, 0, 1, 0);
    s += lg("backC", [[0, "var(--b0)", 1], [1, "var(--b1)", 1]]) + lg("sideC", [[0, "#3a3029", 1], [1, "#5c4a3c", 1]], 0, 0, 1, 0) + lg("sideC2", [[0, "#5c4a3c", 1], [1, "#3a3029", 1]], 0, 0, 1, 0);
    s += lg("floorC", [[0, "#6e5541", 1], [1, "#a88461", 1]]) + lg("ceilC", [[0, "#2e2621", 1], [1, "#4a3c32", 1]]) + lg("techC", [[0, "#2c3944", 1], [1, "#4a5b69", 1]]);
    s += lg("lite", [[0, "#ffd9a0", 0.55], [1, "#ffd9a0", 0]]) + lg("slab", [[0, "#aab0b5", 1], [1, "#6d757c", 1]]);
    s += lg("cut", [[0, "#fff", 1], [0.35, "#fff", 1], [1, "#fff", 0]], 0, 0, 1, 0) + '<mask id="cutM" maskUnits="userSpaceOnUse" x="60" y="350" width="110" height="80"><rect x="60" y="350" width="110" height="80" fill="url(#cut)"/></mask>';
    /* ombra, guscio, sottotetto */
    s += `<ellipse cx="281" cy="${g + 2}" rx="150" ry="9" fill="url(#shad)"/><path d="M158 372V238L281 152 404 238V372z" fill="url(#wallC)"/>`;
    s += '<path d="M171 238 281 170 391 238z" fill="url(#ceilC)"/><path d="M196 238 281 185 366 238z" fill="url(#backC)" opacity=".75"/><g stroke="#2a221d" stroke-width="2.4" opacity=".75"><path d="M281 170v68M226 204v34M336 204v34"/></g><path d="M171 238 281 170 391 238" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="4"/>';
    s += '<rect x="262" y="204" width="38" height="22" rx="1.5" fill="url(#skyw)" stroke="#e7e2da" stroke-width="2"/><path d="M281 204v22" stroke="#e7e2da" stroke-width="1.5"/><path d="M265 224l10-18h5l-10 18z" fill="#fff" opacity=".25"/>';
    /* locale tecnico */
    s += '<rect x="166" y="246" width="72" height="122" fill="url(#sideC)"/><rect x="172" y="253" width="60" height="99" fill="url(#techC)"/><path d="M166 368l6-16h60l6 16z" fill="#75808a"/><path d="M166 246l6 7h60l6-7z" fill="#1d252c"/>';
    /* soggiorno, finestra, lampada */
    s += '<path d="M246 246l18 15v77l-18 30z" fill="url(#sideC)"/><path d="M396 246l-18 15v77l18 30z" fill="url(#sideC2)"/><path d="M246 246h150l-18 15H264z" fill="url(#ceilC)"/><rect x="264" y="261" width="114" height="77" fill="url(#backC)"/><path d="M246 368l18-30h114l18 30z" fill="url(#floorC)"/>';
    s += '<rect x="272" y="270" width="54" height="50" fill="url(#skyw)"/><path d="M272 312c12-8 22-3 30-6s16-4 24-1v15h-54z" style="fill:var(--h1)"/><path d="M280 320l22-50h10l-22 50z" fill="#fff" opacity=".2"/><rect x="272" y="270" width="54" height="50" fill="none" stroke="#efe9df" stroke-width="2.2"/><path d="M299 270v50" stroke="#efe9df" stroke-width="1.6"/>';
    s += '<path d="M352 252v20" stroke="#15110e" stroke-width="1"/><path d="M343 281a9 9 0 0 1 18 0z" fill="#1d1815"/><path d="M344 281h16l17 57h-50z" fill="url(#lite)" class="lamp"/><ellipse cx="352" cy="281.5" rx="7" ry="1.5" fill="#fff0d0"/>';
    /* serpentina nel pavimento, in prospettiva: u 0 davanti, 1 dietro */
    const P = (x, u) => { const y = 366 - 26 * u; return `${n(321 + x * (70 - 18 * ((368 - y) / 30)))} ${n(y)}`; };
    const d = times(8, (i) => { const w = 1 - (1 - i / 7) ** 1.5; const a = i % 2 ? 1 : -1; return `${i ? "L" : "M"}${P(a, w)}L${P(-a, w)}`; });
    s += part("floor", `<ellipse class="s-heat" cx="321" cy="350" rx="82" ry="34" fill="url(#warm)"/><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path class="fcg" d="${d}" stroke-width="4" filter="url(#b2)"/><path class="fc" d="${d}" stroke-width="1.7"/><path class="fcw" d="${d}" stroke-width="1.3"/></g>`);
    /* divano */
    s += '<ellipse cx="303" cy="347" rx="37" ry="4" fill="url(#shad)"/><path d="M276 324a4 4 0 0 1 4-4h46a4 4 0 0 1 4 4v14h-54z" fill="#4a5663"/><path d="M303 321v15" stroke="#36404a" stroke-width="1"/><path d="M270 330a3.5 3.5 0 0 1 7 0v5h52v-5a3.5 3.5 0 0 1 7 0v13a2 2 0 0 1-2 2h-62a2 2 0 0 1-2-2z" fill="#616e7c"/><path d="M277 335.5h52" stroke="#8b98a5" stroke-width="1.2"/><path d="M274 345v3M332 345v3" stroke="#1d1815" stroke-width="1.8"/>';
    s += waves([256, 266, 338, 350, 362, 374, 386], 354, 54, 2.6) + sparks(256, 384, 350, 9);
    /* solai e tetto */
    s += '<path d="M158 238h246v8H158z" fill="url(#slab)"/><rect x="238" y="246" width="8" height="122" fill="#d8d3ca"/><path d="M169 235.5 281 164 393 235.5" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="7"/>';
    /* pannelli: le due falde viste appena dall'alto, dietro al bordo del tetto */
    const pu = [135 / 160.6, 87 / 160.6].map(n4), row = Array.from({ length: 5 }, (_, i) => [9 + i * 28.6, 2, 27.4, 12]);
    s += `<g class="pv">${PV_DEFS}<path d="M146 233 281 146 416 233V220L281 133 146 220z" fill="#2b343d"/><path d="M146 220 281 133 416 220" fill="none" stroke="#6b7884" stroke-width=".8"/>${panels("pvA", `matrix(${pu[0]} -${pu[1]} 0 -1 146 233)`, row, 5, 2, 0.8)}${panels("pvB", `matrix(-${pu[0]} -${pu[1]} 0 -1 416 233)`, row, 5, 2, 0.8)}${glints([[178, 201], [250, 155], [337, 173], [385, 203]])}</g>`;
    s += '<path d="M281 146 146 233l5.5 8.5L281 158.5 410.5 241.5l5.5-8.5z" fill="url(#roofC)"/><path d="M146 233 281 146l135 87" fill="none" stroke="#9aa7b4" stroke-opacity=".8" stroke-width="1.2"/>';
    s += `<g class="pv">${beams(72, 200, [[166, 211], [196, 191], [226, 172], [256, 152]], [[[262, 145], [150, 219]]])}${energy(["M411 235.5L281 151.5 151.5 235.5V262"])}${box(146, 262, 11, 17)}</g>`;
    /* tubi interrati: quelli in uso passano sopra agli altri */
    const pipes = (list, cls) => list.map(([p, k]) => pipe(p, k, cls, 6)).join("");
    const dh = [["M104 371V388q0 6 6 6H188q6 0 6-6V346", "sup"], ["M210 346V401q0 6-6 6H98q-6 0-6-6V371", "ret"]];
    const ht = [["M104 371V388q0 6 6 6H252q6 0 6-6V374", "sup"], ["M282 374V401q0 6-6 6H98q-6 0-6-6V371", "ret"]];
    s += part("floor", pipes(ht, "p-heat")) + part("dhw", pipes(dh, "p-dhw")) + `<g class="s-heat">${pipes(ht, "p-heat")}</g>`;
    s += '<rect x="158" y="368" width="246" height="7" fill="url(#slab)"/>';
    s += `<g class="s-dhw">${pipes(dh, "p-dhw")}</g>`;
    s += `<g class="s-ice" mask="url(#cutM)">${pipes([["M104 371V388q0 6 6 6H157", "sup"], ["M157 407H98q-6 0-6-6V371", "ret"]], "p-ext")}</g>`;
    s += part("dhw", tank(180, 262, 44, 84));
    s += '<path d="M166 246h34l-34 60zM300 246h40l-64 122h-30v-14z" fill="#fff" opacity=".045"/>';
    /* unità esterna */
    s += '<!--dietro--><g class="k-unit" transform="translate(56 373) scale(.765) translate(-78 -373)">';
    s += '<ellipse cx="78" cy="373" rx="68" ry="6" fill="url(#shad)"/><rect x="14" y="366" width="128" height="7" rx="1.5" fill="url(#slab)"/><ellipse cx="77" cy="366.5" rx="58" ry="2.6" fill="#000" opacity=".45"/>';
    s += vapor(110, 1, "translate(24 262)") + G("translate(47.5 279.35) scale(.7565)", oblique());
    s += stream([282, 300, 318, 336].map((y) => `M98 ${y}c16 -3 20 7 34 5s16 5 24 5`), 98, 0, 156, 0) + drip([34, 56, 81, 102, 122], 364);
    s += "</g>";
    return `${s}<rect y="430" width="420" height="22" fill="url(#vig)"/>`;
  };

  /* ---------- "fedele": casa in assonometria ---------- */

  const fedele = (opt = {}) => {
    const c = 0.888, sn = 0.46, HH = 76, RI = 50;
    const P = (x, y, z = 0) => [184 + (x - y) * c, 262 + (x + y) * sn - z];
    const seg = (a, b) => `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
    const poly = (fill, ...p) => `<polygon points="${pts(...p)}" fill="${fill}"/>`;
    const range = (a, b, st) => { const o = []; for (let v = a; v < b; v += st) o.push(v); return o; };
    let s = sky(420, 500, 300, 152, 188, 130, 26, 256, [[34, 250, 0.62, 110, 1], [396, 268, 0.6, 80, 1]], (x, y) => y < 155 || (x > 130 && x < 260)) + hills(420, 300);
    s += lg("gA", [[0, "var(--g0)", 1], [0.55, "var(--g1)", 1], [1, "var(--bg)", 1]]) + '<rect y="300" width="420" height="200" fill="url(#gA)"/>';
    s += '<g transform="translate(207 322) scale(1.14) translate(-207 -322)">';
    s += lg("wL", [[0, "var(--w0)", 1], [1, "var(--w1)", 1]]) + lg("wR", [[0, "var(--w2)", 1], [1, "var(--w3)", 1]]) + lg("rR", [[0, "var(--r2)", 1], [1, "var(--r3)", 1]]) + lg("rL", [[0, "#2c343d", 1], [1, "#1f262d", 1]]);
    s += lg("in", [[0, "#ffcf8f", 1], [1, "#c97a3a", 1]]) + lg("wood", [[0, "#9a6a45", 1], [1, "#6d4730", 1]]) + lg("plat", [[0, "var(--p0)", 1], [1, "var(--p1)", 1]]);
    /* piattaforma */
    const a = [P(-24, -20), P(232, -20), P(232, 176), P(-24, 176)];
    const dn = (p) => [p[0], p[1] + 11];
    s += `<ellipse cx="${n((a[1][0] + a[3][0]) / 2)}" cy="${n(a[2][1] - 40)}" rx="190" ry="60" fill="url(#shad)"/>`;
    s += poly("#161d23", a[3], a[2], dn(a[2]), dn(a[3])) + poly("#0f151a", a[2], a[1], dn(a[1]), dn(a[2]));
    s += `<polygon points="${pts(...a)}" fill="url(#plat)" stroke="#7f8f9b" stroke-opacity=".5" stroke-width="1"/>`;
    s += `<path d="${range(6, 232, 30).map((x) => seg(P(x, -20), P(x, 176))).join("")}${range(10, 176, 30).map((y) => seg(P(-24, y), P(232, y))).join("")}" stroke="#fff" stroke-opacity=".05" stroke-width="1"/>`;
    /* ombra della casa e alone del pavimento caldo */
    s += `<polygon points="${pts(P(0, 150), P(120, 150), P(150, 140), P(150, -6), P(120, 0))}" fill="#000" style="opacity:var(--shd)" filter="url(#b4)"/>`;
    const e = pts(P(-7, 157), P(127, 157), P(127, -7));
    s += `<g class="s-heat"><polyline points="${e}" fill="none" stroke="#ff7a2a" stroke-width="13" opacity=".6" filter="url(#b4)"/><polyline class="fcg" points="${e}" fill="none" stroke-width="2.5"/></g>`;
    /* muri */
    s += poly("url(#wL)", P(0, 150), P(120, 150), P(120, 150, HH), P(60, 150, HH + RI), P(0, 150, HH)) + poly("url(#wR)", P(120, 150), P(120, 0), P(120, 0, HH), P(120, 150, HH));
    const win = (x, y, w, h, m) => {
      const r = (k, fill) => `<rect x="${x - k}" y="${y - k}" width="${w + 2 * k}" height="${h + 2 * k}" fill="${fill}"/>`;
      return r(1.5, "#20272e") + r(0, "url(#in)") + r(0, 'url(#skyw)" style="opacity:var(--wsk)')
        + times(m, (i) => `<path d="M${n(x + (w * (i + 1)) / (m + 1))} ${y}v${h}" stroke="#20272e" stroke-width="1.6"/>`)
        + `<path d="M${n(x + w * 0.08)} ${y + h}l${n(w * 0.38)}-${h}h${n(w * 0.16)}l-${n(w * 0.38)} ${h}z" fill="#fff" opacity=".28"/>`;
    };
    const L = P(0, 150, HH), R = P(120, 150, HH);
    s += G(`matrix(${c} ${sn} 0 1 ${n(L[0])} ${n(L[1])})`, `${opt.noWindow ? "" : win(12, 20, 52, 56, 2)}${opt.noDoor ? "" : `<rect x="76" y="0" width="44" height="76" fill="url(#wood)"/>${times(7, (i) => `<path d="M${n(76 + (i + 1) * 5.5)} 0v76" stroke="#4d3323" stroke-width=".7" opacity=".7"/>`)}<rect x="85" y="24" width="24" height="52" fill="#2a323a"/><rect x="87" y="26" width="20" height="50" fill="#38434d"/><path d="M104 46v12" stroke="#cfd6dd" stroke-width="1.5"/>`}${win(48, -26, 24, 18, 1)}<path d="M0 74.5h120" stroke="#000" stroke-opacity=".35" stroke-width="3"/>`);
    /* lato destro: finestre e vano tecnico vetrato con il bollitore */
    s += G(`matrix(${c} -${sn} 0 1 ${n(R[0])} ${n(R[1])})`, `${win(12, 20, 34, 28, 1)}<rect x="58" y="12" width="34" height="62" fill="#1b2228"/><rect x="60" y="14" width="30" height="58" fill="#33414d"/>${part("dhw", tank(64, 20, 22, 47))}<path d="M60 72l12-58h7l-12 58z" fill="#fff" opacity=".13"/>${win(106, 20, 32, 28, 1)}<path d="M0 74.5h150" stroke="#000" stroke-opacity=".35" stroke-width="3"/><rect width="150" height="10" fill="#000" opacity=".28"/>`);
    /* tetto */
    const z = (x, k = 0) => HH + RI + 3 - (RI / 60) * Math.abs(x - 60) + k;
    const T = (x, y, k = 0) => P(x, y, z(x, k));
    const f = 158, bk = -8;
    s += poly("url(#rL)", T(60, f), T(60, bk), T(-9, bk), T(-9, f)) + poly("url(#rR)", T(60, f), T(60, bk), T(129, bk), T(129, f));
    const ribs = (k) => range(4, 158, 14).map((y) => seg(T(60, y - k), T(129, y - k))).join("");
    s += `<path d="${ribs(0)}" stroke="#1c232a" stroke-width="1.1" opacity=".75"/><path d="${ribs(1.5)}" stroke="#aebac6" stroke-width=".6" opacity=".4"/>`;
    if (!opt.fullRoof) s += `<polygon points="${pts(T(78, 104, 1), T(78, 68, 1), T(108, 68, 1), T(108, 104, 1))}" fill="url(#skyw)" stroke="#1a2027" stroke-width="2.5"/><polygon points="${pts(T(78, 94, 1), T(78, 86, 1), T(108, 78, 1), T(108, 86, 1))}" fill="#fff" opacity=".25"/>`;
    /* pannelli ai lati del lucernario: due file sulla falda, u lungo il colmo e v verso la gronda */
    const o = T(60, f, 2.2), low = T(60, f, 0.4);
    const mods = opt.fullRoof
      ? Array.from({ length: 8 }, (_, i) => [[2 + i * 20.4, 1.5, 19.2, 32], [2 + i * 20.4, 35, 19.2, 32]]).flat()
      : [5, 26, 95.5, 116.5, 137.5].flatMap((u) => [[u, 5, 20, 28.5], [u, 34.5, 20, 28.5]]);

    const plane = (p) => `matrix(${c} -${sn} ${c} ${n4(sn + RI / 60)} ${n(p[0])} ${n(p[1])})`;
    s += `<g class="pv">${PV_DEFS}${G(plane(low), `<path d="${mods.map(([u, v, w, h]) => `M${n(u - 0.5)} ${v}h${w + 1}v${h + 1.5}h-${w + 1}z`).join("")}" fill="#000" opacity=".5"/>`)}${panels("pvA", plane(o), mods, 3, 5, 0.9)}${glints([T(66, 152, 2), T(94, 53, 2), T(66, 12, 2), T(122, 112, 2)])}</g>`;
    s += poly("#48535e", T(-9, f), T(60, f), T(60, f, -7), T(-9, f, -7)) + poly("#59656f", T(60, f), T(129, f), T(129, f, -7), T(60, f, -7)) + poly("#252d35", T(129, f), T(129, bk), T(129, bk, -5), T(129, f, -7));
    s += `<polyline points="${pts(T(-9, f), T(60, f), T(129, f))}" fill="none" stroke="#c3ced9" stroke-opacity=".75" stroke-width="1.1"/><path d="${seg(T(60, f), T(60, bk))}" stroke="#c3ced9" stroke-opacity=".6" stroke-width="1.3"/>`;
    /* linea dei pannelli: scende fra i moduli, segue la gronda e arriva al quadro sulla parete */
    const drop = `M${[T(126, 101, 3), P(121, 101, HH - 12), P(121, 101, 52)].map((p) => p.map(n).join(" ")).join("L")}`;
    s += `<g class="pv">${beams(152, 188, [T(70, 146, 2), T(82, 122, 2), T(70, 52, 2), T(88, 26, 2)], [[T(62, 156, 2), T(123, 156, 2), T(123, 114, 2), T(62, 114, 2)], [T(62, 62, 2), T(123, 62, 2), T(123, 4, 2), T(62, 4, 2)]])}${energy([drop])}${G(`matrix(${c} -${sn} 0 1 ${n(R[0])} ${n(R[1])})`, box(47.5, 24, 9.5, 15))}</g>`;
    s += '<g class="k-unit">';
    /* unità esterna, girata di 90°: la griglia guarda davanti; sta al bordo destro del pavimento */
    const UNIT = 0.7225, U = (v) => v * UNIT, k = U(0.54), uh = U(62);
    const wide = U(54), deep = U(DEPTH_ISO);
    const x0 = 172, x1 = x0 + wide, y0 = -18, y1 = y0 + deep, mid = x0 + wide / 2;
    s += '<!--dietro-->';
    s += `<polygon points="${pts(P(x0 - U(5), y1 + U(5)), P(x1 + U(5), y1 + U(5)), P(x1 + U(10), y0), P(x0, y0))}" fill="#000" opacity=".55" filter="url(#b4)"/>`;
    s += G(`translate(${P(mid, y0 + deep / 2, uh).map(n).join(" ")}) scale(${n4(U(0.75))})`, vapor(86, 0.9));
    const top = pts(P(x0, y0, uh), P(x1, y0, uh), P(x1, y1, uh), P(x0, y1, uh));
    s += `<polygon points="${top}" fill="url(#uT)"/><polygon points="${top}" fill="#fff" opacity=".2"/><polygon class="s-ice" points="${top}" fill="#eef9ff" opacity=".55"/>`;
    const l = P(x0, y1, uh), r = P(x1, y1, uh), w = deep / k;
    s += G(`matrix(${n4(c * k)} ${n4(sn * k)} 0 ${n4(k)} ${n(l[0])} ${n(l[1])})`, front(22));
    s += G(`matrix(${n4(c * k)} -${n4(sn * k)} 0 ${n4(k)} ${n(r[0])} ${n(r[1])})`, side([0, 0], [w, 0], [w, 115], [0, 115]));
    s += `<polyline points="${pts(l, r, P(x1, y0, uh))}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".8"/>`;
    const air = [[7, 42], [17, 30], [27, 44], [33, 26]].map(([x, h]) => {
      const q = [[0, h], [9, h + 2], [18, h - 6], [28, h - 9]].map(([dy, z]) => P(x0 + x, y1 + dy, U(z))).map((v) => v.map(n).join(" "));
      return `M${q[0]}C${q.slice(1).join(" ")}`;
    });
    const from = P(mid, y1, U(36)), to = P(mid, y1 + 30, U(30)), foot = P(mid, y1, 0);
    s += stream(air, from[0], from[1], to[0], to[1]) + drip([-12, 0, 12].map((v) => foot[0] + v), foot[1] - U(2));
    s += "</g>";
    /* linee di richiamo verso i numeri */
    const lead = (name, x, y, d, col) => `<g class="lead l-${name}"><path d="M${n(x)} ${n(y)}${d}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/><circle cx="${n(x)}" cy="${n(y)}" r="6" fill="${col}" opacity=".25"/><circle cx="${n(x)}" cy="${n(y)}" r="2.6" fill="${col}"/></g>`;
    const t = P(120, 75, 40), v = P(26, 150, 2), u = P(x1, y1, U(4));
    s += lead("dhw", t[0] + 12, t[1], "V249H404", "#5aa9ff") + lead("floor", v[0], v[1], "V412", "#ff8a3c") + lead("hz", u[0], u[1], "V412", "#4ade80");
    return `${s}<!--fine--></g><rect y="470" width="420" height="30" fill="url(#vig)"/>`;
  };

  /* ---------- "schema": schema dell'impianto ---------- */

  const schema = () => {
    let s = lg("bgB", [[0, "#16222e", 1], [0.5, "#111a22", 1], [1, "#10161c", 1]]) + '<rect width="420" height="560" fill="url(#bgB)"/>';
    s += '<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r=".8" fill="#fff" opacity=".1"/></pattern><rect width="420" height="560" fill="url(#dots)"/><ellipse cx="110" cy="235" rx="170" ry="110" fill="url(#aqua)" opacity=".25"/>';
    /* riquadro del cielo dietro l'unità */
    s += `<clipPath id="cs"><rect x="14" y="152" width="222" height="146" rx="14"/></clipPath><g clip-path="url(#cs)">${G("translate(14 152)", `${sky(222, 146, 130, 192, 32, 80, 198, 82, [[42, 26, 0.6, 80], [120, 10, 0.4, 100]])}${hills(420, 132, 'transform="scale(.53 1)" ')}<rect y="122" width="222" height="24" style="fill:var(--g0)"/>`)}</g><rect x="14" y="152" width="222" height="146" rx="14" fill="none" stroke="#fff" stroke-opacity=".16"/>`;
    const heat = pipe("M172 280V318q0 8 8 8H293q8 0 8 8V420", "sup", "p-heat", 9) + pipe("M226 455V350q0-8-8-8H148q-8 0-8-8V280", "ret", "p-heat", 9);
    const dhw = pipe("M172 280V318q0 8-8 8H112q-8 0-8 8V372", "sup", "p-dhw", 9) + pipe("M66 372V350q0-8 8-8H132q8 0 8-8V280", "ret", "p-dhw", 9);
    s += `${part("floor", heat)}${part("dhw", dhw)}<g class="s-heat">${heat}</g>`;
    s += `<linearGradient id="cb" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="cbM" maskUnits="userSpaceOnUse" x="120" y="270" width="80" height="48"><rect x="120" y="270" width="80" height="48" fill="url(#cb)"/></mask><g class="s-ice" mask="url(#cbM)">${pipe("M172 280V316", "sup", "p-ext", 9)}${pipe("M140 316V280", "ret", "p-ext", 9)}</g>`;
    s += `<ellipse cx="126" cy="287" rx="84" ry="7" fill="url(#shad)"/>${G("translate(86 167) scale(1.04)", oblique())}<g clip-path="url(#cs)">${stream([190, 210, 230, 250].map((y) => `M150 ${y}c20 -4 26 8 44 6s20 6 34 6`), 150, 0, 232, 0)}${vapor(150, 1, "translate(50 236)")}</g>${drip([72, 96, 120, 158, 182], 284)}`;
    s += part("dhw", `<ellipse cx="85" cy="521" rx="52" ry="6" fill="url(#shad)"/>${tank(52, 370, 66, 146)}`);
    /* pavimento radiante a strati, in assonometria */
    s += lg("ly1", [[0, "#d9b48c", 1], [1, "#a87d56", 1]]) + lg("ly2", [[0, "#7c858e", 1], [1, "#59626b", 1]]) + lg("ly3", [[0, "#d8c184", 1], [1, "#a8935c", 1]]);
    const c = 0.888, sn = 0.42, wx = 112, wy = 102, x0 = 62;
    const P = (x, y, z = 0) => [306 - ((wx - wy) / 2) * c + (x - y) * c, 458 + (x + y) * sn - ((wx + wy) / 2) * sn - z];
    const seg = (a, b) => `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
    const poly = (fill, ...p) => `<polygon points="${pts(...p)}" fill="${fill}"/>`;
    const layer = (z0, z1, top, a, b) => poly(a, P(0, wy, z1), P(wx, wy, z1), P(wx, wy, z0), P(0, wy, z0)) + poly(b, P(wx, wy, z1), P(wx, 0, z1), P(wx, 0, z0), P(wx, wy, z0)) + poly(top, P(0, 0, z1), P(wx, 0, z1), P(wx, wy, z1), P(0, wy, z1));
    let fl = `<polygon points="${pts(P(0, wy), P(wx, wy), P(wx, 0), P(0, 0))}" fill="#000" opacity=".5" filter="url(#b4)" transform="translate(0 26)"/>`;
    fl += layer(-26, -12, "url(#ly3)", "#8f7f52", "#6f6340") + layer(-12, 0, "url(#ly2)", "#59626b", "#424a52") + '<ellipse class="s-heat" cx="306" cy="452" rx="112" ry="62" fill="url(#warm)"/>';
    const d = times(8, (i) => { const y = 9 + ((wy - 18) * i) / 7; return (i % 2 ? [wx - 8, 8] : [8, wx - 8]).map((x, j) => `${i || j ? "L" : "M"}${P(x, y, 1).map(n).join(" ")}`).join(""); });
    fl += `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#22292f" stroke-width="5.5" transform="translate(0 1.5)"/><path class="fcg" d="${d}" stroke-width="7" filter="url(#b2)"/><path class="fc" d="${d}" stroke-width="4"/><path class="fcw" d="${d}" stroke-width="2"/><path d="${d}" stroke="#fff" stroke-opacity=".3" stroke-width=".8" transform="translate(-.6 -1.2)"/></g>`;
    /* parquet che copre una parte della serpentina */
    const wood = [P(x0, 0, 9), P(wx, 0, 9), P(wx, wy, 9), P(x0, wy, 9)];
    fl += poly("#7b5638", P(x0, wy, 9), P(wx, wy, 9), P(wx, wy, 5), P(x0, wy, 5)) + poly("#5f4229", P(wx, wy, 9), P(wx, 0, 9), P(wx, 0, 5), P(wx, wy, 5)) + poly("url(#ly1)", ...wood);
    fl += `<path d="${[72, 82, 92, 102].map((x) => seg(P(x, 0, 9), P(x, wy, 9))).join("")}${[[62, 30], [72, 70], [82, 22], [92, 58], [102, 84], [72, 12], [92, 14]].map(([x, y]) => seg(P(x, y, 9), P(x + 10, y, 9))).join("")}" stroke="#6b4a30" stroke-width=".8" opacity=".7"/>`;
    fl += `<polygon class="s-heat" points="${pts(...wood)}" fill="url(#warm)" opacity=".8"/>${waves([232, 258, 284, 310, 336, 362, 384], 448, 58, 2.4)}${sparks(230, 385, 446, 10)}`;
    return `${s}${part("floor", fl)}<rect y="530" width="420" height="30" fill="url(#vig)"/>`;
  };

  const SCENES = { mista: [mista, 452, "0 124 420 315"], fedele: [fedele, 500, "0 126 420 315"], schema: [schema, 560, "-50 142 520 390"] };
  const cache = {};
  const scene = (look, prefix, mini, opt = {}) => {
    const key = look + JSON.stringify(opt);
    const [draw, height, crop] = SCENES[look];
    if (!cache[key]) { seed = 7; cache[key] = `<defs>${DEFS}</defs>${draw(opt)}`; }
    const body = cache[key].replace(/ id="/g, ` id="${prefix}-`).replace(/url\(#/g, `url(#${prefix}-`);
    return `<svg viewBox="${mini ? crop : `0 0 420 ${height}`}"${mini ? ' preserveAspectRatio="xMidYMid slice"' : ""} aria-hidden="true">${body}</svg>`;
  };
  return { icon, scene };
})();

const USE_SLOTS = 288; // intervalli di 5 minuti

const USE_STEP = 300000;

const USE_POINTS = 6; // con meno valori validi il grafico non c'è

const USE_FULL = 20; // ore: sotto, i dati sono parziali

const USE_RAMP = [[0, [31, 111, 139]], [0.25, [43, 184, 166]], [0.5, [255, 196, 77]], [0.72, [255, 138, 60]], [1, [255, 77, 64]]];

function useData(history, k, to) {
  const from = to - USE_SLOTS * USE_STEP;
  const list = (Array.isArray(history) ? history : [])
    .map((x) => ({ t: Math.max(from, Number(x && x.lu) * 1000), v: x && String(x.s).trim() !== "" ? Number(x.s) : NaN }))
    .filter((x) => x.t < to)
    .sort((a, b) => a.t - b.t);
  if (list.filter((x) => Number.isFinite(x.v)).length < USE_POINTS) return null;
  const sums = Array.from({ length: USE_SLOTS }, () => ({ max: -1, at: 0, area: 0, time: 0 }));
  list.forEach((x, i) => {
    if (!Number.isFinite(x.v)) return;
    const w = Math.max(0, x.v * k);
    const end = i + 1 < list.length ? list[i + 1].t : to;
    for (let t = x.t; t < end;) {
      const n = Math.floor((t - from) / USE_STEP);
      const stop = Math.min(end, from + (n + 1) * USE_STEP);
      const s = sums[n];
      if (w > s.max) { s.max = w; s.at = t; }
      s.area += w * (stop - t);
      s.time += stop - t;
      t = stop;
    }
  });
  const time = sums.reduce((a, s) => a + s.time, 0);
  const area = sums.reduce((a, s) => a + s.area, 0);
  if (!time) return null;
  const slots = sums.map((s) => (s.time ? { max: s.max, at: s.at, mean: s.area / s.time } : null));
  return { from, to, slots, max: Math.max(...slots.map((s) => (s ? s.max : 0))), avg: area / time, kwh: area / 3.6e9, hours: time / 3.6e6 };
}

function usePeaks(data) {
  const v = data.slots.map((s) => (s ? s.max : 0));
  const out = [];
  v.map((w, i) => ({ i, w, at: data.slots[i] && data.slots[i].at }))
    .filter(({ i, w }) => w > 0 && w >= data.max * 0.6 && (i === 0 || w > v[i - 1]) && (i === v.length - 1 || w >= v[i + 1]))
    .sort((a, b) => b.w - a.w || a.i - b.i)
    .forEach((p) => {
      const apart = (q) => Math.abs(p.at - q.at) >= 45 * 60000 && Math.min(...v.slice(Math.min(p.i, q.i), Math.max(p.i, q.i) + 1)) <= p.w * 0.85;
      if (out.length < 3 && out.every(apart)) out.push(p);
    });
  return out;
}

function useTicks(max, most) {
  if (!(max > 0)) return [];
  const ten = 10 ** Math.floor(Math.log10(max) - 1);
  const step = [1, 2, 2.5, 5, 10, 20, 25, 50, 100].map((x) => x * ten).find((x) => max / x <= most);
  return Array.from({ length: Math.floor(max / step + 1e-9) }, (_, i) => (i + 1) * step);
}

function placeLabel(text, size, taken, spots, [left, right]) {
  const half = (text.length * size * 0.52) / 2;
  for (const [cx, y] of spots) {
    const x = Math.max(left + half, Math.min(right - half, cx));
    const box = [x - half - 2, y - size, x + half + 2, y + 3];
    if (taken.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
    taken.push(box);
    return { x, y };
  }
  return null;
}

function useColor(k) {
  const x = Math.max(0, Math.min(1, k));
  const i = Math.max(1, USE_RAMP.findIndex(([a]) => x <= a));
  const [[a, c], [b, d]] = [USE_RAMP[i - 1], USE_RAMP[i]];
  return `#${c.map((v, n) => Math.round(v + ((d[n] - v) * (x - a)) / (b - a)).toString(16).padStart(2, "0")).join("")}`;
}

function useCurve(values, X, Y) {
  const n = (v) => v.toFixed(1);
  const out = [];
  for (let i = 0; i < values.length; i++) {
    if (values[i] === null) continue;
    const start = i;
    while (i < values.length && values[i] !== null) i++;
    const part = values.slice(start, i).map((v, k) => [X(start + k + 0.5), Y(v)]);
    const p = [[X(start), part[0][1]], ...part, [X(i), part[part.length - 1][1]]];
    const slope = p.slice(1).map((q, k) => (q[1] - p[k][1]) / (q[0] - p[k][0]));
    const tan = p.map((_, k) => { const [l, r] = [slope[k - 1], slope[k]]; return l * r > 0 ? (2 * l * r) / (l + r) : 0; });
    let d = `M${n(p[0][0])} ${n(p[0][1])}`;
    slope.forEach((_, k) => {
      const [[x0, y0], [x1, y1]] = [p[k], p[k + 1]];
      const h = (x1 - x0) / 3;
      d += `C${n(x0 + h)} ${n(y0 + tan[k] * h)} ${n(x1 - h)} ${n(y1 - tan[k + 1] * h)} ${n(x1)} ${n(y1)}`;
    });
    out.push({ d, from: p[0][0], to: X(i) });
  }
  return out;
}

function useValue(w, kw) {
  return kw && w >= 95 ? { n: dec(Number((w / 1000).toFixed(1))), u: "kW" } : { n: String(Math.round(w)), u: "W" };
}

function useSection(data, style, W, timeZone, draw, small) {
  const clock = (t) => fmt(nowMinutes(timeZone, new Date(t)));
  const kw = data.max >= 1000;
  const text = (w) => { const x = useValue(w, kw); return `${x.n} ${x.u}`; };
  const strong = (s) => `<strong>${s}</strong>`;
  const n = (v) => v.toFixed(1);
  const kwh = data.kwh >= 9.95 ? String(Math.round(data.kwh)) : dec(Number(data.kwh.toFixed(1)));
  const hours = Math.max(1, Math.round(data.hours));
  const span = hours === 1 ? tr("1 ora") : tr("{n} ore", { n: hours });
  const partial = data.hours < USE_FULL;
  const peaks = usePeaks(data).map((p) => ({ ...p, hm: clock(p.at) }));
  const top = data.max || 1;
  const [x0, x1] = [36, W - 16];
  const { y0, high, svgH, most } = (small ? { curva: { y0: 104, high: 78, svgH: 126, most: 3 }, barre: { y0: 100, high: 74, svgH: 122, most: 3 }, striscia: { y0: 100, high: 36, svgH: 122, most: 2 } } : { curva: { y0: 142, high: 115, svgH: 164, most: 4 }, barre: { y0: 136, high: 110, svgH: 158, most: 4 }, striscia: { y0: 112, high: 48, svgH: 134, most: 2.9 } })[style];
  const X = (i) => x0 + (i / USE_SLOTS) * (x1 - x0);
  const Y = (w) => y0 - (w / top) * high;
  const yTop = Y(top);
  const values = data.slots.map((s) => (s ? s.max : null));
  /* Barre e striscia: 15 minuti, il valore più alto dei tre intervalli. */
  const quarters = Array.from({ length: USE_SLOTS / 3 }, (_, i) => data.slots.slice(i * 3, i * 3 + 3).reduce((a, s) => (s && (!a || s.max > a.max) ? s : a), null));
  const bins = style === "barre" ? quarters : data.slots;

  /* Righe della potenza, righe delle ore ogni 6 ore locali, "ora" a destra. */
  let o = useTicks(kw ? data.max / 1000 : data.max, most).map((v) => { const y = Y(kw ? v * 1000 : v); return `<path class="c-gh" d="M${x0} ${n(y)}H${x1}"/><text x="${x0 - 7}" y="${n(y + 4)}" text-anchor="end">${dec(Number(v.toFixed(2)))}</text>`; }).join("");
  o += `<text x="${x0 - 7}" y="${y0 + 4}" text-anchor="end">${kw ? "kW" : "W"}</text>`;
  for (let t = Math.ceil(data.from / 900000) * 900000; t < data.to; t += 900000) {
    const min = nowMinutes(timeZone, new Date(t));
    if (min % 360) continue;
    const x = X((t - data.from) / USE_STEP);
    o += `<path class="c-gv" d="M${n(x)} ${n(yTop)}V${y0}"/>`;
    if (x1 - x >= 38) o += `<text class="c-h" x="${n(x)}" y="${y0 + 18}" text-anchor="middle">${fmt(min)}</text>`;
  }
  o += `<text class="c-h c-now" x="${x1}" y="${y0 + 18}" text-anchor="end">${tr("ora")}</text>`;

  const at = (p) => X(p.i + 0.5);
  const label = (cls, p, s) => `<text class="${cls}" x="${n(p.x)}" y="${n(p.y)}" text-anchor="middle">${s}</text>`;
  const [first, ...others] = peaks;
  let right = "";
  let above = "";
  let legend = "";
  if (style === "curva") {
    const stops = USE_RAMP.map(([k]) => `<stop offset="${k}" stop-color="${useColor(k)}"/>`).join("");
    o += `<defs><linearGradient id="csl" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${n(yTop)}">${stops}</linearGradient><linearGradient id="csf" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".72"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient><mask id="csm"><rect width="${W}" height="${y0}" fill="url(#csf)"/></mask></defs>`;
    for (const c of useCurve(values, X, Y)) o += `<path d="${c.d}V${y0}H${n(c.from)}z" fill="url(#csl)" mask="url(#csm)"/><path class="c-ln" d="${c.d}" stroke="url(#csl)"/>`;
    const taken = peaks.map((p, i) => { const r = i ? 4 : 9; return [at(p) - r, Y(p.w) - r, at(p) + r, Y(p.w) + r]; });
    const last = values[values.length - 1];
    if (last !== null && !peaks.some((p) => x1 - at(p) < 12)) {
      o += `<circle class="c-end" cx="${x1}" cy="${n(Y(last))}" r="3.5"/>`;
      taken.push([x1 - 4, Y(last) - 4, x1 + 4, Y(last) + 4]);
    }
    if (first) {
      const [x, y, say] = [at(first), Y(first.w), text(first.w)];
      o += `<path d="M${n(x)} ${n(y + 7)}V${y0}" stroke="#fff" stroke-opacity=".35" stroke-dasharray="2 3"/><circle cx="${n(x)}" cy="${n(y)}" r="9" fill="#ff4d40" opacity=".3"/><circle cx="${n(x)}" cy="${n(y)}" r="4.5" fill="#fff" stroke="#ff4d40" stroke-width="2.5"/>`;
      const p = placeLabel(say, 13, taken, [[x, y - 14]], [14, x1]);
      if (p) o += label("c-big", p, say);
    }
    for (const q of others) {
      const [x, y] = [at(q), Y(q.w)];
      o += `<circle class="c-dot" cx="${n(x)}" cy="${n(y)}" r="3"/>`;
      const p = placeLabel(q.hm, 11, taken, [[x, y - 9], [x + 23, y + 1], [x - 23, y + 1], [x + 23, y + 14], [x - 23, y + 14]], [x0 + 2, x1]);
      if (p) o += label("c-t", p, q.hm);
    }
    right = `${tr("media {w}", { w: strong(text(data.avg)) })} · ${tr("stima {w}", { w: strong(`${kwh} kWh`) })}`;
  } else if (style === "barre") {
    const colors = ["#35c98b", "#ffb938", "#ff5a4a"];
    const w = (x1 - x0) / quarters.length;
    quarters.forEach((s, i) => {
      if (!s) return;
      const level = s.max > 0.7 * top ? 2 : s.max > 0.35 * top ? 1 : 0;
      const x = x0 + i * w;
      if (level === 2) o += `<rect class="c-hi" x="${x.toFixed(2)}" y="${n(yTop)}" width="${(w + 0.05).toFixed(2)}" height="${high}"/>`;
      const r = Math.min(1.4, y0 - Y(s.max));
      if (r > 0) o += `<path class="c-b" d="M${(x + 0.45).toFixed(2)} ${y0}V${n(Y(s.max) + r)}q0-${n(r)} 1-${n(r)}h${Math.max(0, w - 2.9).toFixed(2)}q1 0 1 ${n(r)}V${y0}z" fill="${colors[level]}" opacity="${level === 2 ? 1 : 0.82}"/>`;
    });
    /* La scritta della media sta dove le barre sono più basse; sotto la linea se sopra ci sono le ore dei picchi. */
    const said = tr("media {w}", { w: text(data.avg) });
    const wide = Math.ceil((said.length * 5.8) / w);
    const height = (i) => Math.max(...quarters.slice(i, i + wide).map((s) => (s ? s.max : 0)));
    const spots = Array.from({ length: Math.max(1, quarters.length - wide) }, (_, i) => i);
    const best = spots.reduce((a, i) => (height(i) < height(a) ? i : a), 0);
    const y = Y(data.avg);
    o += `<path class="c-base" d="M${x0} ${y0}H${x1}"/><path class="c-avg" d="M${x0} ${n(y)}H${x1}"/>${label("c-t c-m", { x: x0 + (best + wide / 2) * w, y: y - yTop < 18 ? y + 15 : y - 7 }, said)}`;
    const taken = [];
    peaks.forEach((p, i) => {
      const spot = placeLabel(p.hm, i ? 11 : 13, taken, [0, 6, -6, 12, -12, 18, -18].map((dx) => [at(p) + dx, yTop - 6]), [x0, x1]);
      if (spot) o += label(i ? "c-t c-pk" : "c-big", spot, p.hm);
    });
    if (first) right = strong(text(first.w));
    legend = `<div class="c-lg">${[tr("basso"), tr("medio"), tr("picco, oltre il 70% del massimo")].map((s, i) => `<span><i style="background:${colors[i]}"></i>${s}</span>`).join("")}</div>`;
  } else {
    const known = values.filter((v) => v !== null);
    const low = Math.min(top * 0.1, ...known);
    const w = (x1 - x0) / quarters.length;
    o += `<defs><clipPath id="csc"><rect x="${x0}" y="24" width="${x1 - x0}" height="30" rx="7"/></clipPath></defs><g clip-path="url(#csc)">${quarters.map((s, i) => `<rect class="c-q" x="${(x0 + i * w).toFixed(2)}" y="24" width="${(w + 0.3).toFixed(2)}" height="30" fill="${s ? useColor((s.max - low) / (top - low)) : "#26303a"}"/>`).join("")}</g>`;
    for (const c of useCurve(values, X, Y)) o += `<path d="${c.d}V${y0}H${n(c.from)}z" fill="#cbd5df" opacity=".12"/><path class="c-ln c-s" d="${c.d}"/>`;
    o += `<path class="c-base" d="M${x0} ${y0}H${x1}"/>`;
    /* Bollini numerati: se due picchi sono vicini si allargano, la linea torna sul suo picco. */
    const badges = peaks.map((p, rank) => ({ ...p, rank, x: at(p), b: at(p) })).sort((a, b) => a.x - b.x);
    badges.forEach((p, i) => { p.b = Math.max(p.b, i ? badges[i - 1].b + 19 : x0 + 8.5); });
    for (let i = badges.length - 1; i >= 0; i--) badges[i].b = Math.min(badges[i].b, i < badges.length - 1 ? badges[i + 1].b - 19 : x1 - 8.5);
    for (const p of badges) o += `<path d="M${n(p.b)} 18L${n(p.x)} 24V${n(Y(p.w))}" fill="none" stroke="#fff" stroke-opacity=".75"/><circle cx="${n(p.x)}" cy="${n(Y(p.w))}" r="2.5" fill="#fff"/><circle class="c-n" cx="${n(p.b)}" cy="10" r="8.5" fill="${useColor(p.w / top)}"/><text class="c-num" x="${n(p.b)}" y="14" text-anchor="middle">${p.rank + 1}</text>`;
    above = `<div class="c-md"><div><b>${kwh}<u>kWh</u></b><small>${tr("stima {w}", { w: span })}</small></div>${peaks.map((p, i) => { const x = useValue(p.w, kw); return `<div><small><i style="background:${useColor(p.w / top)}">${i + 1}</i>${p.hm}</small><b>${x.n}<u>${x.u}</u></b></div>`; }).join("")}</div>`;
    right = ["", tr("il picco più alto"), tr("i 2 picchi più alti"), tr("i 3 picchi più alti")][peaks.length];
  }
  o += `<g class="c-x" style="display:none"><path d="M0 ${n(style === "striscia" ? 24 : yTop)}V${y0}"/><circle r="3.5"/></g>`;

  /* Le stesse informazioni in parole: picchi nell'etichetta, media, stima e andamento nel testo nascosto. */
  const more = others.map((p) => tr("{w} alle {t}", { w: text(p.w), t: p.hm })).join(tr(" e "));
  const aria = `${tr("Grafico dei consumi delle ultime 24 ore")}${first ? `: ${tr("picco {w} alle {t}", { w: text(first.w), t: first.hm })}` : ""}${more ? `, ${tr("poi {list}", { list: more })}` : ""}. ${tr("Con le frecce si leggono i valori.")}`;
  const quarter = USE_SLOTS / 4;
  const parts = [0, 1, 2, 3].map((i) => {
    const list = data.slots.slice(i * quarter, (i + 1) * quarter).filter(Boolean);
    return `${tr("dalle {t}", { t: clock(data.from + i * quarter * USE_STEP) })} ${list.length ? text(list.reduce((a, s) => a + s.mean, 0) / list.length) : tr("nessun dato")}`;
  });
  const said = `${tr("Media {w}, energia stimata {e}", { w: text(data.avg), e: `${kwh} kWh` })}${partial ? `, ${tr("dati parziali: {span} su 24", { span })}` : ""}. ${tr("Media ogni 6 ore")}: ${parts.join(", ")}.`;
  const html = `<section class="cs${draw ? " c-draw" : ""}" data-chart-style="${style}"><header><h3>${BASE_ART.icon("bolt")}${tr("Consumi ultime 24 ore")}</h3>${right ? `<span>${right}</span>` : ""}</header>${small ? "" : above}<div class="c-w"><div class="c-g" tabindex="0" role="img" aria-label="${esc(aria)}"><svg viewBox="0 0 ${W} ${svgH}" aria-hidden="true">${o}</svg></div><div class="c-tip" aria-hidden="true" hidden></div></div>${small ? "" : legend}${partial ? `<div class="c-par">${tr("dati parziali: {span} su 24", { span })}</div>` : ""}<p class="sr">${esc(said)}</p><span class="sr c-say" role="status"></span></section>`;
  return { html, view: { x0, x1, W, bins: bins.map((s) => (s ? { w: s.max, y: Y(s.max), hm: clock(s.at) } : null)), start: first ? (style === "barre" ? Math.floor(first.i / 3) : first.i) : bins.length - 1 } };
}

const USE_STYLE = `
.cs{border-top:1px solid var(--hair);padding:13px 0 12px}
.cs header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;padding:0 16px 8px;font-size:12px;line-height:16px;color:#cbd5df;white-space:nowrap}
.cs h3{margin:0;display:flex;align-items:center;gap:5px;font-size:11px;font-weight:500;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}
.cs h3 .i{width:16px;height:16px;margin-left:-2px;color:#ffd166}
.cs strong{font-weight:500;color:#f2f5f8}
.c-w{position:relative}
.c-g{outline:0;touch-action:pan-y;cursor:crosshair}
.c-g:focus-visible{outline:2px solid #fff;outline-offset:-2px;border-radius:10px}
.c-g svg{width:100%;height:auto;overflow:visible}
.c-g text{paint-order:stroke;stroke:var(--bg);stroke-width:4px;stroke-linejoin:round;font-size:11px;fill:#a7b2be}
.c-g .c-t{fill:#dde5ed}.c-g .c-now{fill:#f2f5f8}
.c-g .c-big{font-size:13px;font-weight:500;fill:#f2f5f8}
.c-g .c-num{fill:#10161c;stroke:none;font-weight:700}
.c-gh{stroke:rgba(255,255,255,.1)}.c-gv{stroke:rgba(255,255,255,.06)}.c-base{stroke:rgba(255,255,255,.24)}
.c-ln{fill:none;stroke-width:2;stroke-linejoin:round}.c-s{stroke:#cbd5df;stroke-width:1.5}
.c-dot{fill:#10161c;stroke:#dde5ed;stroke-width:1.5}.c-end{fill:#f2f5f8}
.c-hi{fill:#ff5a4a;opacity:.13}
.c-avg{stroke:#f2f5f8;stroke-width:1.3;stroke-dasharray:4 3}
.c-x{pointer-events:none}.c-x path{stroke:#fff;stroke-opacity:.8}.c-x circle{fill:#fff;stroke:#10161c;stroke-width:1.5}
.c-tip{position:absolute;z-index:1;top:-6px;transform:translateX(-50%);padding:4px 9px;border-radius:8px;background:#26323d;box-shadow:0 0 0 1px rgba(255,255,255,.2),0 4px 12px rgba(0,0,0,.5);font-size:12px;font-weight:500;line-height:16px;white-space:nowrap;font-variant-numeric:tabular-nums;pointer-events:none}
.c-tip[hidden]{display:none}
/* il valore sotto il puntatore prende il posto delle scritte in alto */
.c-on :is(.c-big,.c-pk){visibility:hidden}
.c-lg{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 16px;padding:9px 12px 0;font-size:11px;color:var(--mut)}
.c-lg i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.c-par{padding:6px 16px 0;font-size:11px;color:var(--mut);text-align:center}
.c-md{display:grid;grid-template-columns:1.25fr repeat(3,minmax(0,1fr));align-items:end;padding:2px 14px 10px}
.c-md>div{padding-left:12px;border-left:1px solid var(--hair)}
.c-md>div:first-child{padding-left:2px;border:0}
.c-md b{display:block;font-size:20px}.c-md div:first-child b{font-size:30px}
.c-md small{display:flex;align-items:center;gap:6px;margin-bottom:7px;font-size:12px;color:var(--mut);white-space:nowrap}
.c-md div:first-child small{margin:7px 0 0}
.c-md i{display:grid;place-items:center;width:17px;height:17px;border-radius:50%;font-style:normal;font-size:11px;font-weight:700;color:#10161c}
.c-draw .c-g svg{animation:csin .6s ease-out}
@keyframes csin{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
@container (max-width:387px){
.c-md{grid-template-columns:repeat(3,minmax(0,1fr));row-gap:10px}
.c-md>div:first-child{grid-column:1/-1;display:flex;align-items:baseline;gap:8px}
.c-md div:first-child small{margin:0}
.c-md>div:nth-child(2){padding-left:2px;border:0}
}
`;

const SCENE_STYLE = `
*{box-sizing:border-box}
svg{display:block}
.i{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none}
[data-color]{--unit-body:#9d9c9a;--unit-front:#211f20;--unit-plinth:#45413e}
[data-color=bianco]{--unit-body:#eceeef;--unit-front:#33383d;--unit-plinth:#4a5056}
[data-color=antracite]{--unit-body:#474c52;--unit-front:#141618;--unit-plinth:#2a2e32}
[data-color=custom]{--unit-body:var(--unit-custom);--unit-front:#24282a;--unit-plinth:#3b4143}
.scn{--hz:45;--rip:calc(142s/var(--hz));--pw:calc(var(--hz)/71);--flow:calc(56.8s/var(--hz));--bg:#10161c;--s0:#0c1c30;--s1:#163e66;--s2:#3f7ba8;--s3:#b9cfd8;--sun:#fff0cf;--h1:#2c5470;--h2:#1c3b4c;--g0:#25373a;--g1:#121b20}
/* w: muri, r: tetto, b: interno, p: piattaforma, d: disco del sole, wsk: cielo riflesso nei vetri, shd: ombra della casa */
.scn{--w0:#f1ede6;--w1:#bbb5ab;--w2:#c9c3b9;--w3:#8f8a82;--r0:#4a5561;--r1:#232b33;--r2:#5b6773;--r3:#323b45;--b0:#6a5646;--b1:#a5866a;--p0:#3b474f;--p1:#222b32;--d0:#fffaf0;--d1:#fffaf0;--wsk:.22;--shd:.4}
.scn{--pv0:#2f67b4;--pv1:#122a57;--pvl:rgba(178,208,245,.5);--pvf:#b4c1cd;--pvr:.3}
.scn[data-sky=giorno]{--pv0:#4a97ee;--pv1:#1546a3;--pvl:rgba(214,234,255,.6);--pvf:#dde6ee;--pvr:.5;--s0:#1d7fd8;--s1:#3d9ce9;--s2:#86ccf6;--s3:#dcf4fb;--sun:#fff3b8;--d0:#fff6b8;--d1:#ffd23f;--h1:#8fc0c9;--h2:#659f72;--g0:#5b9157;--g1:#25352a;--cl:#fff;--w0:#fffdf8;--w1:#e2dbcd;--w2:#ece5d8;--w3:#bfb7a9;--r0:#76838f;--r1:#414c57;--r2:#8492a0;--r3:#55616d;--b0:#8d745e;--b1:#cdac8a;--p0:#8b9aa3;--p1:#46535c;--wsk:.78;--shd:.3}
.scn[data-sky=alba]{--pv0:#5a6fb0;--pv1:#28336a;--pvf:#c4b2bb;--pvr:.3;--s0:#4a5a9c;--s1:#9a7fb8;--s2:#f0a3ac;--s3:#ffdcae;--sun:#ffe3b0;--d0:#fff1cd;--d1:#ffc48a;--h1:#8a7296;--h2:#564c6c;--g0:#4d4c5c;--g1:#1c2029;--cl:#ffd3d3;--w0:#fdebe2;--w1:#d3b4ae;--w2:#dcc2be;--w3:#9b8589;--r0:#665f73;--r1:#332f40;--r2:#756c82;--r3:#423d51;--p0:#5b5a69;--p1:#2e303b;--wsk:.45;--shd:.34}
.scn[data-sky=tramonto]{--pv0:#5a5a9c;--pv1:#272450;--pvf:#c9a596;--pvr:.3;--s0:#3a3472;--s1:#8c4682;--s2:#ea6a55;--s3:#ffb95a;--sun:#ffc061;--d0:#ffe08a;--d1:#ff8a3a;--h1:#743f5c;--h2:#472c47;--g0:#4b3a40;--g1:#1d1b22;--cl:#ffa78c;--w0:#ffe3c6;--w1:#d09f82;--w2:#d9ab91;--w3:#8f6d66;--r0:#6a5560;--r1:#332935;--r2:#78606b;--r3:#443744;--p0:#5a4c54;--p1:#2c282f;--wsk:.35;--shd:.36}
.scn[data-sky=notte]{--pv0:#172a49;--pv1:#0a1428;--pvl:rgba(140,170,210,.28);--pvf:#5d6b7a;--pvr:.06;--s0:#04070f;--s1:#091528;--s2:#11263f;--s3:#1c3850;--sun:#bcd3ee;--h1:#0f2032;--h2:#0a1622;--g0:#121c24;--g1:#0b1116}
.s-heat,.s-dhw,.s-ice{display:none}
[data-fn=heating] .s-heat,[data-fn=dhw] .s-dhw,[data-fn=defrost] .s-ice{display:inline}
[data-run=off] .s-run,[data-fn=defrost] .s-run{display:none}
[data-none~=dhw]:not([data-fn=dhw]) .k-dhw,[data-none~=floor]:not([data-fn=heating]) .k-floor,[data-hide~=dhw] .l-dhw,[data-hide~=floor] .l-floor,[data-hide~=hz] .l-hz{display:none}
/* pannelli: --pvp è la potenza prodotta, da 0 a 1 */
.pv,.pvg,.pvb,.pvs,.pvk,.pvn,.pvy{display:none}
[data-solar=on] .pv,[data-pv=on] :is(.pvg,.pvb,.pvs,.pvk,.pvn){display:inline}
[data-pv=on][data-sky=giorno] .pvy{display:inline}
/* scintille: con più potenza sono più fitte e più veloci */
.pvn{--gap:calc(44px - 27px*var(--pvp,0))}
.pvl{stroke:#d9f25a;opacity:calc(.35 + .4*var(--pvp,0))}
.pvf{stroke:#f4ff9a;stroke-dasharray:.1px calc(var(--gap) - .1px);animation:pvf calc(1.6s/(.4 + 6*var(--pvp,0))) linear infinite}
.pvh{stroke:#c8f03c;opacity:calc(.55 + .45*var(--pvp,0))}
.pvd{fill:#8a95a1}[data-pv=on] .pvd{fill:#b6f03c}
.pvy{opacity:calc(.35 + .6*var(--pvp,0))}
.pvy path{stroke-dasharray:12px 10px;animation:pvy calc(2.4s - 1.4s*var(--pvp,0)) linear infinite}
.pvr{opacity:var(--pvr)}
.pvg{fill:#ffd45e;opacity:calc(.35 + .65*var(--pvp,0));animation:pvg 3.2s ease-in-out infinite}
.pvb{opacity:calc(.12 + .4*var(--pvp,0))}
.pvs{opacity:calc(.55 + .4*var(--pvp,0));animation:pvs calc(5s - 2.2s*var(--pvp,0)) linear infinite}
.pvk path{fill:#fff;transform-box:fill-box;transform-origin:center;animation:pvk 3.2s ease-in-out infinite}
.led,.ledg{fill:#4ade80}.ledg{opacity:.3}
[data-run=off] .led{fill:#8a95a1}[data-run=off] .ledg{display:none}
[data-fn=defrost] :is(.led,.ledg){display:inline;fill:#67d3f5}
.pipe .fl{stroke:#46515d}.pipe .fw,.pipe .gl{display:none}
.sup{--p:#e5482f;--q:#ffc2a3}.ret{--p:#2f6fe0;--q:#b5d6ff}
[data-fn=dhw] .p-dhw .fl,[data-fn=heating] .p-heat .fl,[data-fn=defrost] .p-ext .fl{stroke:var(--p)}
[data-fn=dhw] .p-dhw :is(.fw,.gl),[data-fn=heating] .p-heat :is(.fw,.gl),[data-fn=defrost] .p-ext :is(.fw,.gl){display:inline}
.pipe .fw{stroke:var(--q);stroke-dasharray:9 27;animation:flow var(--flow) linear infinite}
.pipe .gl{stroke:var(--p);opacity:.55}
[data-fn=defrost] .p-ext .fw{animation-direction:reverse}
.coil{stroke:#7f93b5}[data-fn=dhw] .coil{stroke:#ffb58c;stroke-dasharray:15 3;animation:coil var(--flow) linear infinite}
.fc{stroke:#a8673f}[data-fn=heating] .fc{stroke:#ff8a3c}
.fcw{display:none;stroke:#ffe0bd;stroke-dasharray:9 27;animation:flow var(--flow) linear infinite}[data-fn=heating] .fcw{display:inline}
.fcg{display:none;stroke:#ff6a1f}[data-fn=heating] .fcg{display:inline;animation:pulse 2s ease-in-out infinite}
.rip{opacity:clamp(.05,calc(.2*var(--pw)),.34);animation:rip var(--rip) linear infinite}
.airs{opacity:clamp(.15,calc(.6*var(--pw)),.9)}
.as{stroke-dasharray:55 45;animation:as var(--rip) linear infinite}
[data-run=on] :is(.led,.ledg){animation:led var(--rip) ease-in-out infinite}
.hw{animation:hw 2s ease-in-out infinite}
.sp{animation:sp 4s linear infinite}
.bub{fill:#fff;opacity:.7;animation:bub 2s linear infinite}
.mist{animation:mist 4s ease-out infinite}
.drip{animation:drip 1.333s ease-in infinite}
.halo{animation:halo 4s ease-in-out infinite}
.tw{animation:tw 4s ease-in-out infinite}
.stars{display:none}[data-sky=notte] .stars{display:inline}
.astro{transform:translate(var(--sx),var(--sy))}
.rays,.clouds{display:none}[data-sky=giorno] .rays{display:inline}.rays{fill:#ffe680;opacity:.85;animation:spin 90s linear infinite}
.clouds{fill:var(--cl);opacity:.55}[data-sky=giorno] .clouds{opacity:.88}:is([data-sky=giorno],[data-sky=alba],[data-sky=tramonto]) .clouds{display:inline}
.scn:not([data-sky=giorno]) .dayc{display:none}
.cl{animation:cl 80s ease-in-out infinite alternate}.cls{fill:#5f8fb8;opacity:.22}
:is([data-sky=alba],[data-sky=tramonto]) .astro{transform:translate(var(--lx),var(--ly))}
[data-sky=giorno] .lamp{opacity:.25}
.moon{display:none;fill:#e9f1fb}[data-sky=notte] .moon{display:inline}[data-sky=notte] .disc{display:none}
.hw,.mist{transform-box:fill-box;transform-origin:center}
@keyframes rip{to{transform:translateY(145px)}}
@keyframes as{from{stroke-dashoffset:55}to{stroke-dashoffset:-45}}
@keyframes pvs{to{transform:translateX(var(--pvd))}}
@keyframes pvk{0%,40%,100%{transform:scale(0);opacity:0}18%{transform:scale(1);opacity:.95}}
@keyframes pvg{50%{opacity:calc(.2 + .45*var(--pvp,0))}}
@keyframes pvf{to{stroke-dashoffset:calc(-1*var(--gap))}}
@keyframes pvy{to{stroke-dashoffset:-22px}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes cl{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
@keyframes led{50%{opacity:.12}}
@keyframes flow{to{stroke-dashoffset:-36}}
@keyframes coil{to{stroke-dashoffset:-18}}
@keyframes hw{0%{transform:translateY(9px);opacity:0}35%{opacity:.85}100%{transform:translateY(-13px);opacity:0}}
@keyframes sp{0%{transform:translate(0,0);opacity:0}12%{opacity:1}70%{opacity:.6}100%{transform:translate(var(--dx),-74px);opacity:0}}
@keyframes bub{0%{transform:translateY(0);opacity:0}15%{opacity:.75}85%{opacity:.5}100%{transform:translateY(var(--up));opacity:0}}
@keyframes mist{0%{transform:translateY(12px) scale(.6);opacity:0}25%{opacity:.8}100%{transform:translate(12px,-74px) scale(1.5);opacity:0}}
@keyframes drip{0%{transform:translateY(-2px);opacity:0}30%{transform:translateY(0);opacity:1}100%{transform:translateY(12px);opacity:0}}
@keyframes halo{50%{opacity:.82}}
@keyframes tw{50%{opacity:.35}}
@keyframes pulse{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes pi{50%{opacity:.72}}
.mini *{animation:none!important}
.mini .as{stroke-dasharray:none}
.mini .lead{display:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.hw{opacity:.7}.rip,[data-pv=on] :is(.pvs,.pvk){display:none}.pvy path{stroke-dasharray:none}.as{stroke-dasharray:none}.sp,.bub,.mist{opacity:.5}}
`;

const PICK_STYLE = `
.looks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.cols{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:16px}
.looks button,.cols button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0;border-radius:10px}
.cols button{padding:5px 0 2px}
.th{position:relative;display:block;width:100%;aspect-ratio:4/3;border-radius:10px;overflow:hidden;background:#131c25;box-shadow:0 0 0 1px var(--pl)}
.th svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.looks em,.cols em{font-style:normal;font-size:12.5px;line-height:1.2;color:var(--p2);text-align:center}
.looks [aria-checked=true] .th{box-shadow:0 0 0 2.5px var(--pa)}
.looks [aria-checked=true] em,.cols [aria-checked=true] em{color:var(--p1);font-weight:500}
.looks [aria-checked=true] .th::after{content:"";position:absolute;right:6px;top:6px;width:18px;height:18px;border-radius:50%;background:var(--pa) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E") center/13px no-repeat}
.charts .th{aspect-ratio:2/1}
.charts[hidden]{display:none}
.dot{width:32px;height:32px;border-radius:50%;background:linear-gradient(90deg,var(--unit-body) 50%,var(--unit-front) 50%);box-shadow:0 0 0 1px var(--pl)}
.cols [aria-checked=true] .dot{box-shadow:0 0 0 3px var(--pb),0 0 0 5px var(--pa)}
.looks button:focus-visible,.cols button:focus-visible{outline:2px solid var(--p1);outline-offset:4px}
.tg{position:relative;width:46px;height:26px;border:0;border-radius:13px;background:var(--p2);cursor:pointer;flex:none}
.tg::before{content:"";position:absolute;inset:-8px}
.tg::after{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff}
.tg[aria-checked=true]{background:var(--pa)}
.tg[aria-checked=true]::after{left:23px}
.tg:focus-visible{outline:2px solid var(--p1);outline-offset:3px}
@container (max-width:387px){.looks em,.cols em{font-size:11px}.cols{gap:2px}}
`;

const BASE_STYLE = `
:host{display:block;container-type:inline-size}
${SCENE_STYLE}${PICK_STYLE}
ha-card{display:block;position:relative;overflow:hidden;max-width:600px;margin:0 auto;border-radius:var(--ha-card-border-radius,16px);background:#10161c;color:#f2f5f8;font-family:var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif)}
.stage{--mut:#a7b2be;--hair:rgba(255,255,255,.13);background:var(--bg)}
.scene{display:flow-root;position:relative;background:var(--s0)}
[data-look=schema] .scene{background:#16222e}
.in{position:relative}
.in>svg{width:100%;height:auto}
.top{position:absolute;inset:0 0 auto;z-index:2}
.hd{display:grid;grid-template-columns:62px minmax(0,1fr) 62px;align-items:center;min-height:66px;padding:14px 14px 12px;text-align:center;text-shadow:0 1px 8px rgba(4,10,18,.6)}
.hd h2{margin:0;font-size:17px;font-weight:500;line-height:1.25;overflow-wrap:anywhere}
.hd p{margin:2px 0 0;font-size:13px;line-height:1.3;color:#cbd5df;text-wrap:balance}
.box{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;color:var(--acc);border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);background:color-mix(in srgb,var(--acc) 16%,rgba(8,14,20,.45))}
.clk{font-size:23px;font-weight:300;text-align:right;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.quick .hd{min-height:74px}
.quick .clk{align-self:end;font-size:17px;font-weight:400;line-height:1}
/* Di giorno, all'alba e al tramonto il cielo è chiaro: testata e numeri sopra il disegno hanno uno sfondo scuro. */
.stage:not([data-sky=notte],[data-look=schema]) .top::before{content:"";position:absolute;z-index:-1;inset:0 0 -26px;background:linear-gradient(#10161c 48%,rgba(16,22,28,.72) 68%,rgba(16,22,28,0));pointer-events:none}
.stage:not([data-sky=notte],[data-look=schema]) .bar{background:rgba(14,22,32,.84)}
.stage:not([data-sky=notte]) .v.t::before{content:"";position:absolute;z-index:-1;inset:-7px -8px;border-radius:12px;background:rgba(12,24,38,.66);box-shadow:0 0 0 1px rgba(255,255,255,.14)}
/* stato dei pannelli: l'area copre il tetto per il lettore di schermo, il cartellino c'è solo se producono */
.roof{position:absolute;pointer-events:none;left:14%;right:28%;top:28%;height:32%}
[data-look=mista] .roof{left:34%;right:1%;top:30%;height:24%}
.fv{position:absolute;z-index:2;right:43%;bottom:calc(67% + 11px);display:inline-flex;align-items:center;gap:5px;padding:4px 9px 4px 6px;border-radius:99px;background:rgba(24,22,12,.86);box-shadow:0 0 0 1px rgba(255,209,82,.6),0 0 14px rgba(255,200,60,.4);color:#ffe08a;font-size:12px;font-weight:500;line-height:16px;white-space:nowrap;pointer-events:none}
[data-look=mista] .fv{right:47%;bottom:auto;top:max(31.5%,137px)}
/* "fedele" con i pannelli: posto per il cartellino fra la barra di stato e i numeri */
[data-look=fedele][data-solar=on] .in{margin-top:18px}
[data-look=fedele][data-solar=on][data-titled] .in{margin-top:36px}
.fv svg{width:16px;height:16px;flex:none;fill:#ffd23f;stroke:#ffd23f;stroke-width:2;stroke-linecap:round}
.fv i{width:26px;height:4px;margin-left:2px;border-radius:2px;background:linear-gradient(90deg,#ffd23f,#b6f03c) 0/calc(100%*var(--fill)) 100% no-repeat rgba(255,255,255,.2)}
.fv g{transform-origin:12px 12px;animation:spin 9s linear infinite}
.pal{position:absolute;z-index:3;top:14px;right:14px;display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:rgba(255,255,255,.1);color:#d5dee7;cursor:pointer}
.pal .i{width:18px;height:18px}
.pal::after{content:"";position:absolute;inset:-8px}
.pal[aria-expanded=true]{background:#2f6fb3;color:#fff}
.pal:focus-visible,.x:focus-visible{outline:2px solid #fff;outline-offset:2px}
.bar{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);margin:0 14px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:linear-gradient(180deg,rgba(16,26,38,.62),rgba(10,17,25,.5));backdrop-filter:blur(10px);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 6px 18px rgba(0,0,0,.25)}
.bar:empty{display:none}
.bar>div{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 0 8px;font-size:11px;line-height:1;color:#8996a4}
.bar .on{color:#eef3f8}
.bar .on .i{color:var(--c);filter:drop-shadow(0 0 5px color-mix(in srgb,var(--c) 70%,transparent))}
.bar .on::after{content:"";position:absolute;bottom:-1px;width:20px;height:2px;border-radius:2px;background:var(--c)}
.bar .puls .i{animation:pi 2s ease-in-out infinite}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
b{font-weight:300;white-space:nowrap;line-height:1}
u{text-decoration:none;font-size:.46em;font-weight:400;color:var(--mut);margin-left:.18em}
.kv{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);border-top:1px solid var(--hair);padding:13px 0;text-align:center}
.kv>div{min-width:0;padding:0 4px}
.kv>div+div{border-left:1px solid var(--hair)}
.kv small{display:flex;align-items:center;justify-content:center;gap:5px;font-size:11px;font-weight:500;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}
.kv small .i{width:16px;height:16px;color:var(--c)}
.kv b{display:block;font-size:30px;margin-top:8px}
.kv.s b{font-size:23px}
.kv.l b{font-size:34px}
.kv span,.v span{display:block;font-size:12px;color:var(--mut);margin-top:6px}
.v{position:absolute;z-index:1;text-shadow:0 1px 8px rgba(5,10,16,.65)}
.v.t{top:33%}.v.d{top:82.5%}.v.a{left:16px}.v.z{right:16px;text-align:right}
.v small{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:500;color:#dde5ed}
.v small .i{width:17px;height:17px;color:var(--c)}
.v b{display:block;font-size:32px;margin-top:5px}
.v u{color:#d5dee7}
.v span{color:#d0d9e2;margin-top:4px}
/* "fedele": una riga in più sotto il pavimento, il disegno resta com'è */
[data-look=fedele][data-flow=on] .in{margin-bottom:18px}
[data-look=fedele][data-flow=on] .in::after{content:"";position:absolute;inset:auto 0 -1px;height:3px;background:var(--bg)}
[data-look=fedele] .scene{background:linear-gradient(var(--s0) 50%,var(--bg) 50%)}
.kv span+span{margin-top:3px}
.v span+span{margin-top:2px}
.node{position:absolute;left:59%;right:14px;top:27.143%;height:calc(8.69%*var(--rows));display:flex;flex-direction:column;border:1px solid rgba(255,255,255,.14);border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.1)}
.node div{flex:1;display:flex;align-items:center;gap:10px;padding:0 10px}
.node div+div{border-top:1px solid var(--hair)}
.node .i{color:var(--c);width:20px;height:20px}
.node p{margin:0}
.node small{display:block;font-size:11px;color:var(--mut);margin-bottom:3px;white-space:nowrap}
.node b{font-size:21px;display:block}
${USE_STYLE}.warn{padding:12px 16px;border-top:1px solid var(--hair);font-size:13px;color:var(--mut);text-align:center}
.pop{--p1:#f2f5f8;--p2:#aab5c0;--pl:rgba(255,255,255,.2);--pa:#4f9df0;--pb:#1b242d;color-scheme:dark;max-height:calc(100% - 84px);overflow-y:auto;position:absolute;z-index:5;top:72px;left:14px;right:14px;padding:10px 14px 0;border-radius:14px;background:var(--pb);color:var(--p1);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 16px 40px rgba(0,0,0,.6)}
.pop.light{--p1:#1b2127;--p2:#56616c;--pl:rgba(0,0,0,.22);--pa:#0b74c9;--pb:#fff;color-scheme:light}
.pop[hidden]{display:none}
.ph{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.ph strong{font-size:15px;font-weight:500}
.x{width:40px;height:40px;margin:-2px -10px -2px 0;display:grid;place-items:center;border:0;border-radius:10px;background:none;color:var(--p2);cursor:pointer}
.x .i{width:20px;height:20px}
.x:focus-visible{outline-color:var(--p1);outline-offset:-4px}
.pop p{margin:14px 0 0;font-size:12px;color:var(--p2);text-align:center}
.own{display:none;align-items:center;justify-content:center;gap:10px;margin-top:10px;font-size:13px;color:var(--p1)}
[data-color=custom]>.own{display:flex}
.own input{width:48px;height:40px;padding:3px;border:1px solid var(--pl);border-radius:10px;background:none;cursor:pointer}
.pvt{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:14px;padding-top:12px;border-top:1px solid var(--pl);font-size:14px}
.pvt small{display:block;margin-top:2px;font-size:12px;line-height:1.3;color:var(--p2)}
.pop .charts{margin-top:12px}
.st{display:flex;align-items:center;gap:6px;margin:0 4px 0 auto;font-size:12px;color:var(--p2);white-space:nowrap}
.st i{width:9px;height:9px;border-radius:50%;background:#e59a1c}
.st[data-s=ok] i{background:#2fa866}
.st[data-s=bad] i{background:#e5484d}
.act{position:sticky;bottom:0;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px -14px 0;padding:10px 14px 14px;border-top:1px solid var(--pl);background:var(--pb)}
.act button{min-height:44px;padding:4px 10px;border:1px solid var(--pl);border-radius:10px;background:none;color:var(--p1);font:inherit;font-size:14px;cursor:pointer}
.act .save{border-color:#0b66b3;background:#0b66b3;color:#fff;font-weight:500}
.act button:focus-visible{outline:2px solid var(--p1);outline-offset:2px}
.act [hidden]{display:none}
.act .save.bad{border-color:#b91c1c;background:#b91c1c}
.note{align-self:center;grid-column:1/-1;font-size:13px;line-height:1.35}
.note:empty{display:none}
.note:not(.bad){color:#5fd394}
.light .note:not(.bad){color:#16794a}
.note.bad{color:#ff8f8f}
.light .note.bad{color:#b91c1c}
.act textarea{grid-column:1/-1;box-sizing:border-box;width:100%;padding:8px;border:1px solid var(--pl);border-radius:10px;background:var(--pb);color:var(--p1);font:12px/1.4 monospace;resize:vertical}
.sen{display:block;margin-top:12px;font-size:12px;color:var(--p2)}
.sen[hidden]{display:none}
.sen select{display:block;width:100%;height:40px;margin-top:5px;padding:0 10px;border:1px solid var(--pl);border-radius:10px;background:var(--pb);color:var(--p1);font:inherit;font-size:14px;text-overflow:ellipsis}
.sen select:focus-visible{outline:2px solid var(--p1);outline-offset:2px}
[data-titled] .in{margin-top:18px}
@container (max-width:387px){
.hd{grid-template-columns:52px minmax(0,1fr) 52px}
.hd p{font-size:12.5px}
.clk{font-size:20px}
.in{margin-top:36px}
[data-titled] .in{margin-top:54px}
[data-look=fedele][data-solar=on] .in{margin-top:50px}
[data-look=fedele][data-solar=on][data-titled] .in{margin-top:68px}
[data-look=mista] .fv{top:31.5%}
.kv small{letter-spacing:.02em;gap:4px}
.kv b{font-size:27px}
.v b{font-size:26px;margin-top:3px}
.v span{margin-top:1px}
.v small,.v span{font-size:11px}
.node b{font-size:18px}
.node div{gap:8px;padding:0 8px}
.node small{margin-bottom:1px}
}
`;

export { BASE_ART, BASE_STYLE, SCENE_STYLE, useData, useSection, esc, nowMinutes };
