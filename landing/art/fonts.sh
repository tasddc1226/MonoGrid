#!/bin/sh
# 한국어와 일본어 글꼴에서 쓰는 글자만 담는다. 제목 문구를 바꾸면 다시 돌린다(빠지면 테스트가 알려 준다).
# sh landing/art/fonts.sh <원본 글꼴 폴더>
# 원본(SIL OFL 1.1)은 https://github.com/google/fonts 의 ofl/ 아래: gowunbatang/GowunBatang-Regular.ttf,
# shipporimincho/ShipporiMincho-Regular.ttf
set -e
src=$1; here=$(cd "$(dirname "$0")" && pwd); out="$here/../static/assets"
node "$here/chars.mjs"
cut() { uv run -q --no-project --with 'fonttools[woff]' python -I "$here/subset.py" "$src/$1" "$2" "$here/$3.txt" </dev/null; }
cut GowunBatang-Regular.ttf "$out/head-ko.woff2" head-ko
cut ShipporiMincho-Regular.ttf "$out/head-ja.woff2" head-ja
