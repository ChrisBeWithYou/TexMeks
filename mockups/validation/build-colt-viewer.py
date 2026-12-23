"""Builds a throwaway, self-contained motion viewer for a character's action sheets.

Usage (run from anywhere, with -I because delivered folders are untrusted):
    python -I build-colt-viewer.py <reference folder> [<delivered folder>] [-o out.html]

Each folder holds one PNG per action plus an atlas.json. Files may be named
"walk.png" or "colt-walk.png"; the atlas may be "atlas.json" or "colt-atlas.json".
If the delivered folder has no atlas, the reference atlas is used for it and a
warning is shown. Nothing is read from or written to the game page.
"""
import sys, os, io, json, base64, glob

HERE = os.path.dirname(os.path.abspath(__file__))


def png_size(b):
    if b[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return int.from_bytes(b[16:20], 'big'), int.from_bytes(b[20:24], 'big')


def find(folder, name):
    base = os.path.splitext(name)[0]
    hits = [p for p in glob.glob(os.path.join(folder, '*' + os.path.splitext(name)[1]))
            if os.path.basename(p).lower() in (name, 'colt-' + name, 'colt_' + name)
            or os.path.splitext(os.path.basename(p))[0].lower().endswith('-' + base)]
    return hits[0] if hits else None


def load(folder, fallback_atlas=None):
    notes = []
    ap = find(folder, 'atlas.json')
    if ap:
        atlas = json.load(io.open(ap, encoding='utf-8'))
    elif fallback_atlas:
        atlas = fallback_atlas
        notes.append('No atlas.json found; using the reference atlas.')
    else:
        sys.exit('No atlas.json in ' + folder)
    fw, fh = atlas.get('frame', [64, 64])
    png = {}
    for key, a in atlas.get('actions', {}).items():
        p = find(folder, a.get('file', key + '.png'))
        if not p:
            notes.append('Missing sheet: %s' % a.get('file', key + '.png'))
            continue
        b = open(p, 'rb').read()
        size = png_size(b)
        if not size:
            notes.append('%s is not a PNG.' % os.path.basename(p))
            continue
        want = (fw * a['columns'], fh * len(a['rows']))
        if size != want:
            notes.append('%s is %dx%d, atlas expects %dx%d.' % (os.path.basename(p), size[0], size[1], want[0], want[1]))
        png[key] = {'src': 'data:image/png;base64,' + base64.b64encode(b).decode('ascii'),
                    'w': size[0], 'h': size[1], 'file': os.path.basename(p)}
    return {'folder': os.path.abspath(folder).replace('\\', '/'), 'atlas': atlas, 'png': png, 'notes': notes}


def main():
    args = [a for a in sys.argv[1:]]
    out = os.path.join(HERE, 'colt-viewer.html')
    if '-o' in args:
        i = args.index('-o'); out = args[i + 1]; del args[i:i + 2]
    labels = ['Reference (layout and motion)', 'Delivered']
    if '--labels' in args:  # e.g. --labels "First delivery|Revision 3"
        i = args.index('--labels'); labels = args[i + 1].split('|'); del args[i:i + 2]
    if not args:
        sys.exit(__doc__)
    ref = load(args[0])
    sets = [dict(ref, label=labels[0])]
    if len(args) > 1:
        sets.append(dict(load(args[1], ref['atlas']), label=labels[1]))
    data = json.dumps(sets).replace('</', '<\\/')
    page = io.open(os.path.join(HERE, 'viewer-template.html'), encoding='utf-8').read()
    assert page.count('/*DATA*/') == 1
    io.open(out, 'w', encoding='utf-8', newline='\n').write(page.replace('/*DATA*/', data))
    print('wrote', out, '%.0f KB' % (os.path.getsize(out) / 1024))
    for s in sets:
        print(' ', s['label'], '-', len(s['png']), 'sheets', '|', '; '.join(s['notes']) or 'no problems found')


main()
