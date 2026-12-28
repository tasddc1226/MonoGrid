# uv run --no-project --with 'fonttools[woff]' python -I subset.py <원본> <저장할 곳> <글자 파일>
import sys
from fontTools import subset
chars = open(sys.argv[3], encoding="utf8").read()
o = subset.Options(flavor="woff2", layout_features=["kern", "palt", "liga"], hinting=False)
f = subset.load_font(sys.argv[1], o)
missing = [c for c in chars if ord(c) not in f.getBestCmap()]
assert not missing, missing
s = subset.Subsetter(o); s.populate(text=chars); s.subset(f)
subset.save_font(f, sys.argv[2], o)
