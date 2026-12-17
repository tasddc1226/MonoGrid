# 글꼴 조각 만들기. 문구가 크게 바뀔 때만 돌린다: uv run --no-project --with 'fonttools[woff]' site/fonts.py <WantedSansVariable.ttf>
# 화면에 쓰인 글자는 core, 나머지 상용 한글은 rest. rest 는 core 에 없는 글자가 나올 때만 내려받는다.
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

here = Path(__file__).parent
ksx = {bytes([a, b]).decode("euc-kr") for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}
files = [here / "products.json", *(here / "src").glob("*.mjs"), *(here / "static/assets").glob("*.js")]
core = {c for f in files for c in f.read_text() if ord(c) > 0x7F} | {chr(c) for c in range(0x20, 0x7F)} | set("·…—–‘’“”©×÷→")


def ranges(cps):
    out = []
    for c in cps:
        if out and c == out[-1][1] + 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ",".join(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}" for a, b in out)


css = ""
for part, chars in (("rest", ksx - core), ("core", core)):
    font = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": (400, 700)})
    for g in font.getGlyphOrder():  # 변화가 없는 글자는 gvar 에서 빠져 있다
        if g not in font["gvar"].variations:
            font["gvar"].variations[g] = []
    s = subset.Subsetter(subset.Options(hinting=False, notdef_outline=True))
    s.populate(unicodes=[ord(c) for c in chars])
    s.subset(font)
    font.flavor = "woff2"
    path = here / f"fonts/wanted-{part}.woff2"
    font.save(path)
    cps = sorted(font.getBestCmap())
    print(path.name, len(cps), path.stat().st_size)
    css += f'@font-face{{font-family:"Wanted Sans";font-weight:400 700;font-display:swap;src:url({path.name}) format("woff2");unicode-range:{ranges(cps)}}}\n'
(here / "fonts/fonts.css").write_text(css)
