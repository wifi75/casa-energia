"""Rigenera frontend/art.js dal disegno della card Base di Kronoterm (MIT).

Uso: python3 tools/estrai_grafica.py percorso/kronoterm-schedule-card.js
"""
import re
import sys
from pathlib import Path

src = Path(sys.argv[1]).read_text(encoding="utf-8")
out = Path(__file__).parent.parent / "custom_components/casa_energia/frontend/art.js"


def block(start: str, end: str) -> str:
    a = src.index(start)
    return src[a:src.index(end, a) + len(end)]


def func(name: str) -> str:
    return block(f"function {name}(", "\n}\n")


def const(name: str) -> str:
    a = src.index(f"const {name} = ")
    line = src[a:src.index("\n", a) + 1]
    if re.search(r";\s*(//.*|/\*.*\*/)?\s*$", line):
        return line
    return block(f"const {name} = ", "\n`;\n")


art = block("const BASE_ART = (() => {", "\n})();\n")


def wrap(text: str, before: str, after: str) -> str:
    """Racchiude l'unità esterna in un gruppo, per poterla nascondere."""
    a, b = text.index(before), text.index(after)
    return text[:a] + "s += '<g class=\"k-unit\">';\n    " + text[a:b] + "s += \"</g>\";\n    " + text[b:]


art = wrap(art, "s += '<ellipse cx=\"78\" cy=\"373\"", "return `${s}<rect y=\"430\"")
art = wrap(art, "/* tubi a terra */", "/* linee di richiamo verso i numeri */")



def smaller(text: str, old: str, new: str) -> str:
    assert text.count(old) == 1, old
    return text.replace(old, new)


# unità esterna 15% più piccola: restano fermi l'appoggio a terra e il lato dei tubi
art = smaller(art, "const UNIT = 0.85,", "const UNIT = 0.7225,")
art = smaller(art, 'G("translate(42 264) scale(.89)", oblique())', 'G("translate(47.5 279.35) scale(.7565)", oblique())')

# il grafico parla la lingua dell'utente
TESTI = [
    ('const span = hours === 1 ? "1 ora" : `${hours} ore`;',
     'const span = hours === 1 ? tr("1 ora") : tr("{n} ore", { n: hours });'),
    ('text-anchor="end">ora</text>`;',
     'text-anchor="end">${tr("ora")}</text>`;'),
    ('`picco ${text(first.w)} alle ${first.hm}`];',
     'tr("picco {w} alle {t}", { w: text(first.w), t: first.hm })];'),
    ('right = `media ${strong(text(data.avg))} · stima ${strong(`${kwh} kWh`)}`;',
     'right = `${tr("media {w}", { w: strong(text(data.avg)) })} · ${tr("stima {w}", { w: strong(`${kwh} kWh`) })}`;'),
    ('const said = `media ${text(data.avg)}`;',
     'const said = tr("media {w}", { w: text(data.avg) });'),
    ('right = `picco ${strong(text(first.w))} alle ${strong(first.hm)}`;',
     'right = tr("picco {w} alle {t}", { w: strong(text(first.w)), t: strong(first.hm) });'),
    ('["basso", "medio", "picco, oltre il 70% del massimo"].map((s, i)',
     '[tr("basso"), tr("medio"), tr("picco, oltre il 70% del massimo")].map((s, i)'),
    ('<small>stima ${span}</small>',
     '<small>${tr("stima {w}", { w: span })}</small>'),
    ('right = ["", "il picco più alto", "i 2 picchi più alti", "i 3 picchi più alti"][peaks.length];',
     'right = ["", tr("il picco più alto"), tr("i 2 picchi più alti"), tr("i 3 picchi più alti")][peaks.length];'),
    ('const more = others.map((p) => `${text(p.w)} alle ${p.hm}`).join(" e ");',
     'const more = others.map((p) => tr("{w} alle {t}", { w: text(p.w), t: p.hm })).join(tr(" e "));'),
    ('const aria = `Grafico dei consumi delle ultime 24 ore${first ? `: picco ${text(first.w)} alle ${first.hm}` : ""}${more ? `, poi ${more}` : ""}. Con le frecce si leggono i valori.`;',
     'const aria = `${tr("Grafico dei consumi delle ultime 24 ore")}${first ? `: ${tr("picco {w} alle {t}", { w: text(first.w), t: first.hm })}` : ""}${more ? `, ${tr("poi {list}", { list: more })}` : ""}. ${tr("Con le frecce si leggono i valori.")}`;'),
    ('return `dalle ${clock(data.from + i * quarter * USE_STEP)} ${list.length ? text(list.reduce((a, s) => a + s.mean, 0) / list.length) : "nessun dato"}`;',
     'return `${tr("dalle {t}", { t: clock(data.from + i * quarter * USE_STEP) })} ${list.length ? text(list.reduce((a, s) => a + s.mean, 0) / list.length) : tr("nessun dato")}`;'),
    ('const said = `Media ${text(data.avg)}, energia stimata ${kwh} kWh${partial ? `, dati parziali: ${span} su 24` : ""}. Media ogni 6 ore: ${parts.join(", ")}.`;',
     'const said = `${tr("Media {w}, energia stimata {e}", { w: text(data.avg), e: `${kwh} kWh` })}${partial ? `, ${tr("dati parziali: {span} su 24", { span })}` : ""}. ${tr("Media ogni 6 ore")}: ${parts.join(", ")}.`;'),
    ('Consumi ultime 24 ore</h3>',
     '${tr("Consumi ultime 24 ore")}</h3>'),
    ('<div class="c-par">dati parziali: ${span} su 24</div>',
     '<div class="c-par">${tr("dati parziali: {span} su 24", { span })}</div>'),
    ('String(Number((w / 1000).toFixed(1))).replace(".", ",")',
     'dec(Number((w / 1000).toFixed(1)))'),
    ('String(Number(data.kwh.toFixed(1))).replace(".", ",")',
     'dec(Number(data.kwh.toFixed(1)))'),
    ('String(Number(v.toFixed(2))).replace(".", ",")',
     'dec(Number(v.toFixed(2)))'),
]

# Modifiche al grafico: il picco mostra solo il valore; con due grafici ciascuno è più basso.
GRAFICO = [
    ('function useSection(data, style, W, timeZone, draw) {', 'function useSection(data, style, W, timeZone, draw, small) {'),
    ('const { y0, high, svgH, most } = { curva: { y0: 142, high: 115, svgH: 164, most: 4 }, barre: { y0: 136, high: 110, svgH: 158, most: 4 }, striscia: { y0: 112, high: 48, svgH: 134, most: 2.9 } }[style];',
     'const { y0, high, svgH, most } = (small ? { curva: { y0: 104, high: 78, svgH: 126, most: 3 }, barre: { y0: 100, high: 74, svgH: 122, most: 3 }, striscia: { y0: 100, high: 36, svgH: 122, most: 2 } } : { curva: { y0: 142, high: 115, svgH: 164, most: 4 }, barre: { y0: 136, high: 110, svgH: 158, most: 4 }, striscia: { y0: 112, high: 48, svgH: 134, most: 2.9 } })[style];'),
    ('const [x, y, say] = [at(first), Y(first.w), tr("picco {w} alle {t}", { w: text(first.w), t: first.hm })];', 'const [x, y, say] = [at(first), Y(first.w), text(first.w)];'),
    ('if (first) right = tr("picco {w} alle {t}", { w: strong(text(first.w)), t: strong(first.hm) });', 'if (first) right = strong(text(first.w));'),
    ('${above}<div class="c-w">', '${small ? "" : above}<div class="c-w">'),
    ('</div>${legend}${partial', '</div>${small ? "" : legend}${partial'),
]

# Casa 3D: parti che la card sostituisce (vetrata, porta, lucernario), tetto pieno di pannelli, pompa di calore
# girata di 90° al bordo del pavimento, e tutto ciò che poggia a terra un po' più grande.
art = smaller(art, "const fedele = () => {", "const fedele = (opt = {}) => {")
art = smaller(art, "const scene = (look, prefix, mini) => {", "const scene = (look, prefix, mini, opt = {}) => {\n    const key = look + JSON.stringify(opt);")
art = smaller(art, "if (!cache[look]) { seed = 7; cache[look] = `<defs>${DEFS}</defs>${draw()}`; }", "if (!cache[key]) { seed = 7; cache[key] = `<defs>${DEFS}</defs>${draw(opt)}`; }")
art = smaller(art, "const body = cache[look].replace", "const body = cache[key].replace")
art = smaller(art, "${win(12, 20, 52, 56, 2)}", '${opt.noWindow ? "" : win(12, 20, 52, 56, 2)}')
a = art.index('<rect x="76" y="0" width="44" height="76" fill="url(#wood)"/>')
end = '<path d="M104 46v12" stroke="#cfd6dd" stroke-width="1.5"/>'
b = art.index(end, a) + len(end)
art = art[:a] + '${opt.noDoor ? "" : `' + art[a:b] + '`}' + art[b:]
art = smaller(art, 's += `<polygon points="${pts(T(78, 104, 1)', 'if (!opt.fullRoof) s += `<polygon points="${pts(T(78, 104, 1)')
art = smaller(art, "const mods = [5, 26, 95.5, 116.5, 137.5].flatMap((u) => [[u, 5, 20, 28.5], [u, 34.5, 20, 28.5]]);",
    "const mods = opt.fullRoof\n      ? Array.from({ length: 8 }, (_, i) => [[2 + i * 20.4, 1.5, 19.2, 32], [2 + i * 20.4, 35, 19.2, 32]]).flat()\n"
    "      : [5, 26, 95.5, 116.5, 137.5].flatMap((u) => [[u, 5, 20, 28.5], [u, 34.5, 20, 28.5]]);\n")

# sul tetto niente percorsi di cavo (sembravano una griglia): resta solo la discesa dalla gronda al quadro
art = smaller(art, "const run = (y) => `M${[T(63, y, 3), T(126, y, 3), T(126, 101, 3), P(121, 101, HH - 12),", "const drop = `M${[T(126, 101, 3), P(121, 101, HH - 12),")
art = smaller(art, "${energy([run(132.5), run(42)])}", "${energy([drop])}")

# sezione: unità esterna più piccola e più a sinistra; davanti a lei un segnaposto per il traliccio
i = art.index('<g class="k-unit">', art.index("const mista = () => {"))
art = art[:i] + '<!--dietro--><g class="k-unit" transform="translate(56 373) scale(.765) translate(-78 -373)">' + art[i + len('<g class="k-unit">'):]

UNITA = '''/* unità esterna, girata di 90°: la griglia guarda davanti; sta al bordo destro del pavimento */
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
    '''
a = art.index("/* tubi a terra */")
b = art.index('s += "</g>";', a)
art = art[:a] + UNITA + art[b:]
art = smaller(art, "u = P(x1, Y(50), U(4));", "u = P(x1, y1, U(4));")

ground = "'<rect y=\"300\" width=\"420\" height=\"200\" fill=\"url(#gA)\"/>';"
art = smaller(art, ground, ground + "\n    s += '<g transform=\"translate(207 322) scale(1.14) translate(-207 -322)\">';")
art = smaller(art, 'return `${s}<rect y="470"', 'return `${s}<!--fine--></g><rect y="470"')

parts = [
    ("// GENERATO da tools/estrai_grafica.py: non modificare a mano.\n"
     "// Disegno e grafico dalla card Base di Kronoterm (licenza MIT, vedi LICENSE).\n"
     'import { tr, dec } from "./i18n.js";\n'),
    func("fmt"), func("esc"), func("nowMinutes"), art,
    *[const(n) for n in ("USE_SLOTS", "USE_STEP", "USE_POINTS", "USE_FULL", "USE_RAMP")],
    *[func(n) for n in ("useData", "usePeaks", "useTicks", "placeLabel", "useColor", "useCurve", "useValue", "useSection")],
    const("USE_STYLE"), const("SCENE_STYLE"), const("PICK_STYLE"), const("BASE_STYLE"),
    "export { BASE_ART, BASE_STYLE, SCENE_STYLE, useData, useSection, esc, nowMinutes };\n",
]
output = "\n".join(parts)
for old, new in TESTI + GRAFICO:
    assert old in output, old
    output = output.replace(old, new)
out.write_text(output, encoding="utf-8")
