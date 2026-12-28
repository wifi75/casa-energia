/* Riquadri dei grafici, usati dalla card principale e da Card 1: dati, disegno e scorrimento col dito. */
import { useData, useSection, esc } from "./art.js";
import { fmtPower, fmtNum } from "./model.js";
import { unitKind, statsRequest, toBars, spanOf } from "./stats.js";
import { icon } from "./draw.js";
import { tr, langOf } from "./i18n.js";

export const CHART_CSS = `
.two{padding:11px;display:grid;gap:14px}
.two .gr{border-radius:14px;border:1px solid color-mix(in srgb,var(--k) 38%,transparent);border-top:3px solid var(--k);background:#18212b;--bg:#18212b;overflow:hidden}
.two .cs{border-top:0;padding:10px 0 8px}.two .cs header{padding:0 12px 6px}.two .cs h3{color:var(--k);font-weight:700}.two .cs h3 .i{color:var(--k)}
.two .cs strong{font-size:14px}.two .c-g svg{display:block}
.none{padding:6px 12px 14px;font-size:12px;color:#a7b2be;text-align:center}`;

const attrs = (host, id) => host._hass.states[id].attributes;

/* Chiede i dati al più ogni 5 minuti; quando arrivano ridisegna la card. */
function cached(host, n, key, ask) {
  host._use = host._use || {};
  if (!host._use[n] || host._use[n].key !== key) host._use[n] = { key, next: 0, data: null, done: false };
  const use = host._use[n], now = Date.now();
  if (now >= use.next && !use.busy) {
    use.busy = true;
    use.next = now + 300000;
    ask(now)
      .then((data) => { use.data = data; use.done = true; })
      .catch(() => { use.next = now + 60000; use.done = true; })
      .finally(() => { use.busy = false; host._render(true); });
  }
  return use;
}

function barsSection(host, bars, { period, title, width, n }) {
  const zone = host._hass.config && host._hass.config.time_zone, lang = langOf(host._hass);
  const format = (options) => { const f = new Intl.DateTimeFormat(lang, { timeZone: zone, ...options }); return (t) => f.format(new Date(t)); };
  const hourly = spanOf(period).period === "hour";
  const short = hourly ? format({ hour: "2-digit", hourCycle: "h23" }) : period === "7d" ? format({ weekday: "short" }) : format({ day: "numeric" });
  const long = hourly ? format({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }) : format({ weekday: "short", day: "numeric", month: "short" });
  const kwh = (v) => `${fmtNum(v, v < 10 ? 2 : 1)} kWh`;
  const [x0, x1, y0, high, svgH] = [36, width - 12, 104, 78, 126];
  const top = Math.max(...bars.map((b) => b.kwh)) || 1;
  const w = (x1 - x0) / bars.length;
  const Y = (v) => y0 - (v / top) * high;
  let o = [top / 2, top].map((v) => `<path class="c-gh" d="M${x0} ${Y(v).toFixed(1)}H${x1}"/><text x="${x0 - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${fmtNum(v, top < 4 ? 1 : 0)}</text>`).join("");
  o += `<text x="${x0 - 6}" y="${y0 + 4}" text-anchor="end">kWh</text><path class="c-base" d="M${x0} ${y0}H${x1}"/>`;
  const every = hourly ? 6 : period === "7d" ? 1 : 5;
  bars.forEach((b, i) => {
    const h = y0 - Y(b.kwh), x = x0 + i * w;
    if (h > 0) o += `<rect x="${(x + w * 0.14).toFixed(2)}" y="${Y(b.kwh).toFixed(1)}" width="${(w * 0.72).toFixed(2)}" height="${h.toFixed(1)}" rx="${Math.min(3, w * 0.2).toFixed(1)}" style="fill:var(--k)"/>`;
    if ((bars.length - 1 - i) % every === 0) o += `<text class="c-h" x="${(x + w / 2).toFixed(1)}" y="${y0 + 17}" text-anchor="middle">${esc(short(b.t))}</text>`;
  });
  const best = bars.reduce((a, b, i) => (b.kwh > bars[a].kwh ? i : a), 0);
  if (bars[best].kwh > 0) o += `<text class="c-big" x="${Math.min(x1 - 30, Math.max(x0 + 30, x0 + (best + 0.5) * w)).toFixed(1)}" y="${(Y(bars[best].kwh) - 8).toFixed(1)}" text-anchor="middle">${kwh(bars[best].kwh)}</text>`;
  o += `<g class="c-x" style="display:none"><path d="M0 ${y0 - high}V${y0}"/><circle r="3.5"/></g>`;
  const total = bars.reduce((a, b) => a + b.kwh, 0);
  host._views[n] = { x0, x1, W: width, bins: bars.map((b) => ({ y: Y(b.kwh), text: `${kwh(b.kwh)} · ${long(b.t)}` })), start: bars.length - 1 };
  return `<section class="cs"><header><h3>${icon("bolt")}${esc(title)}</h3><span>${tr("totale {w}", { w: `<strong>${kwh(total)}</strong>` })}</span></header><div class="c-w"><div class="c-g" tabindex="0" role="img" aria-label="${esc(`${title}: ${tr("totale {w}", { w: kwh(total) })}`)}"><svg viewBox="0 0 ${width} ${svgH}" aria-hidden="true">${o}</svg></div><div class="c-tip" aria-hidden="true" hidden></div></div><span class="sr c-say" role="status"></span></section>`;
}

const boxed = (inner, n, color, field, page) => `<div class="gr" data-n="${n}" data-go="${page}" data-id="" data-field="${field}" style="--k:${color}">${inner}</div>`;

/* Un grafico in un riquadro. quiet: senza dati non mostra niente (card principale). */
export function chartBox(host, spec, n) {
  const { id, title, period = "24h", style = "curva", color, flip, small, width, field, page = "aspetto", quiet, fallback } = spec;
  host._views = host._views || {};
  const name = title || fallback || (host._hass.states[id] ? attrs(host, id).friendly_name || id : id);
  const empty = (text) => (quiet ? "" : boxed(`<section class="cs"><header><h3>${icon("bolt")}${esc(name)}</h3></header><p class="none">${text}</p></section>`, n, color, field, page));
  if (!id || !host._hass.states[id]) return empty(tr("Scegli un sensore."));
  const unit = attrs(host, id).unit_of_measurement, kind = unitKind(unit) || "power";
  /* potenza nelle ultime 24 ore: il grafico dettagliato preso dallo storico */
  if (kind === "power" && period === "24h") {
    const k = (String(unit || "W").toLowerCase() === "kw" ? 1000 : String(unit).toLowerCase() === "mw" ? 1000000 : 1) * (flip ? -1 : 1);
    const use = cached(host, n, `${id}|h|${k}`, (now) => host._hass.callWS({ type: "history/history_during_period", start_time: new Date(now - 86400000).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true }).then((r) => useData(r && r[id], k, now)));
    if (!use.data) return empty(use.done ? tr("Ancora nessun dato.") : tr("Carico i dati…"));
    const zone = host._hass.config && host._hass.config.time_zone;
    let { html, view } = useSection(use.data, style, width, zone, false, small);
    html = html.replace(`${tr("Consumi ultime 24 ore")}</h3>`, () => `${esc(title || fallback || tr("Consumi ultime 24 ore"))}</h3>`);
    /* ogni grafico ha i suoi gradienti */
    if (n) html = html.replace(/(id="|url\(#)cs([lfmc])/g, `$1cs${n}$2`);
    host._views[n] = view;
    return boxed(html, n, color, field, page);
  }
  const use = cached(host, n, `${id}|s|${kind}|${period}|${!!flip}`, (now) => host._hass.callWS(statsRequest(id, kind, period, now)).then((r) => toBars(r && r[id], { kind, period, now, invert: flip })));
  if (!use.data) return empty(use.done ? tr("Ancora nessun dato.") : tr("Carico i dati…"));
  if (!use.data.length) return empty(tr("Nessuna statistica per questo sensore."));
  return boxed(barsSection(host, use.data, { period, title: name, width, n }), n, color, field, page);
}

/* ---------- dito o mouse sul grafico: la linea segue e mostra valore e momento ---------- */

function scrub(host, box, i) {
  const view = host._views && host._views[box.dataset.n];
  const line = box.querySelector(".c-x"), tip = box.querySelector(".c-tip");
  if (!view || !line) return;
  const n = Math.max(0, Math.min(view.bins.length - 1, i)), bin = view.bins[n];
  const x = view.x0 + ((n + 0.5) / view.bins.length) * (view.x1 - view.x0);
  box._i = n;
  clearTimeout(box._hide);
  box.querySelector(".cs").classList.add("c-on");
  line.style.display = "";
  line.setAttribute("transform", `translate(${x.toFixed(1)} 0)`);
  const dot = line.querySelector("circle");
  dot.style.display = bin ? "" : "none";
  if (bin) dot.setAttribute("cy", bin.y.toFixed(1));
  const p = bin && !bin.text && fmtPower(bin.w);
  tip.textContent = bin ? bin.text || `${p.n} ${p.u} · ${bin.hm}` : tr("nessun dato");
  tip.hidden = false;
  tip.style.left = `${Math.max(22, Math.min(78, (x / view.W) * 100))}%`;
  box.querySelector(".c-say").textContent = tip.textContent;
}

function unscrub(box) {
  clearTimeout(box._hide);
  const line = box.querySelector(".c-x");
  if (!line) return;
  line.style.display = "none";
  box.querySelector(".c-tip").hidden = true;
  box.querySelector(".cs").classList.remove("c-on");
}

function cursor(host, e) {
  const graph = e.composedPath().find((n) => n instanceof Element && n.matches(".c-g"));
  if (!graph) return;
  const box = graph.closest(".gr"), view = box && host._views && host._views[box.dataset.n];
  if (!view) return;
  if (e.type === "keydown") {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      scrub(host, box, (box._i === undefined ? view.start : box._i) + (e.key === "ArrowLeft" ? -1 : 1));
    } else if (e.key === "Escape") unscrub(box);
    return;
  }
  /* uscito il mouse sparisce subito; sollevato il dito resta leggibile qualche secondo */
  if (e.type === "pointerout") { if (e.pointerType === "mouse" && !graph.contains(e.relatedTarget)) unscrub(box); return; }
  if (e.type === "pointerup" || e.type === "pointercancel") { if (e.pointerType !== "mouse") box._hide = setTimeout(() => unscrub(box), 3000); return; }
  const svg = graph.querySelector("svg").getBoundingClientRect();
  const at = ((e.clientX - svg.left) / svg.width) * view.W;
  scrub(host, box, Math.floor(((at - view.x0) / (view.x1 - view.x0)) * view.bins.length));
}

export function listenCharts(host) {
  for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel", "pointerout", "keydown"]) host.shadowRoot.addEventListener(type, (e) => cursor(host, e));
}
