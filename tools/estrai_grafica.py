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
