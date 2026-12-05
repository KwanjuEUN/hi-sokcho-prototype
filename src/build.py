"""src/template.html 에 logic.js 와 part2.js 를 끼워 넣어 루트의 index.html 을 만듭니다.
사용법: python3 src/build.py"""
from pathlib import Path
here = Path(__file__).parent
tpl = (here / 'template.html').read_text(encoding='utf-8')
logic = (here / 'logic.js').read_text(encoding='utf-8').split('if (typeof module')[0]
ui = (here / 'part2.js').read_text(encoding='utf-8')
(here.parent / 'index.html').write_text(tpl.replace('/*LOGIC*/', logic).replace('/*PART2*/', ui), encoding='utf-8')
print('index.html 생성 완료')
