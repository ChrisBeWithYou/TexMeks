"""Build mercys-rest-2p5d.html, a single self-contained page, from src/page.html and src/scene.js.

Run from anywhere:  python -I build.py
The sprites are read as data only and embedded unchanged.
"""
import base64, io, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MOCK = os.path.dirname(HERE)
STANDING = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'sprites-used', 'standing-row.png')


def uri(path, mime='image/png'):
    with open(path, 'rb') as f:
        return 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode('ascii'))


assets = {
    'standing': uri(STANDING),
    'coltIdle': uri(os.path.join(HERE, 'sprites-used', 'colt-idle.png')),
    'longhorn': uri(os.path.join(HERE, 'sprites-used', 'longhorn.png')),
}
page = io.open(os.path.join(HERE, 'src', 'page.html'), encoding='utf-8').read()
scene = io.open(os.path.join(HERE, 'src', 'scene.js'), encoding='utf-8').read()
before = os.path.join(HERE, 'sprites-used', 'before.jpg')
page = page.replace('/*BEFORE*/', uri(before, 'image/jpeg') if os.path.exists(before) else '')
page = page.replace('/*ASSETS*/', '{' + ','.join('"%s":"%s"' % kv for kv in assets.items()) + '}')
page = page.replace('/*SCENE*/', scene)
out = os.path.join(HERE, 'mercys-rest-2p5d.html')
io.open(out, 'w', encoding='utf-8', newline='\n').write(page)
print('wrote', out, len(page))
