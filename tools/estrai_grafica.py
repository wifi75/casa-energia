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

parts = [
    ("// GENERATO da tools/estrai_grafica.py: non modificare a mano.\n"
     "// Disegno e grafico dalla card Base di Kronoterm (licenza MIT, vedi LICENSE).\n"),
    func("fmt"), func("esc"), func("nowMinutes"), art,
    *[const(n) for n in ("USE_SLOTS", "USE_STEP", "USE_POINTS", "USE_FULL", "USE_RAMP")],
    *[func(n) for n in ("useData", "usePeaks", "useTicks", "placeLabel", "useColor", "useCurve", "useValue", "useSection")],
    const("USE_STYLE"), const("SCENE_STYLE"), const("PICK_STYLE"), const("BASE_STYLE"),
    "export { BASE_ART, BASE_STYLE, SCENE_STYLE, useData, useSection, esc, nowMinutes };\n",
]
out.write_text("\n".join(parts), encoding="utf-8")
