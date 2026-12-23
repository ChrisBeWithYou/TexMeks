"""Pack the painted Tex-Mechs look-test sprites into texart.js for texmechs.html.

The sprites are AI-generated look tests (references, not shippable assets).
Reads sprites/Tex-Mechs-Sprites.zip, trims each pose to its opaque bounds and
writes texart.js. Rerun after the zip changes:  python build-texart.py
"""
import base64, io, json, os, zipfile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
UNITS = ['colt-mercer', 'ruby-belle-callahan', 'gus-mcgraw', 'mateo-reyes', 'silas-crowe',
         'deacon', 'longhorn', 'copper-ridge-devourer']
LEFT = {'copper-ridge-devourer', 'silas-crowe'}  # poses drawn facing left

out = {}
with zipfile.ZipFile(os.path.join(HERE, 'sprites', 'Tex-Mechs-Sprites.zip')) as z:
    for name in UNITS:
        im = Image.open(io.BytesIO(z.read('units/%s.png' % name))).convert('RGBA')
        box = im.split()[3].point(lambda a: 255 if a > 24 else 0).getbbox()
        cut = im.crop(box)
        buf = io.BytesIO(); cut.save(buf, 'PNG', optimize=True)
        out[name] = {'w': cut.width, 'h': cut.height, 'ax': im.width // 2 - box[0], 'left': int(name in LEFT),
                     'src': 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()}
        print(name, im.size, '->', cut.size)
with open(os.path.join(HERE, 'texart.js'), 'w', encoding='utf-8', newline='\n') as f:
    f.write('// Built by build-texart.py from the painted look-test sprites. Do not edit by hand.\n')
    f.write('window.TEXART = ' + json.dumps(out) + ';\n')
