#!/usr/bin/env python3
"""Assemble index.html from shared/page.html + sections/NN-*.html. Run: python3 build.py"""
import pathlib, re
root = pathlib.Path(__file__).parent
page = (root / 'shared/page.html').read_text()
def sub(m):
    f = root / 'sections' / (m.group(1) + '.html')
    return f.read_text() if f.exists() else f'<!-- missing sections/{m.group(1)}.html -->'
out = re.sub(r'<!--SECTION:([\w-]+)-->', sub, page)
(root / 'index.html').write_text(out)
print('index.html', len(out), 'bytes')
