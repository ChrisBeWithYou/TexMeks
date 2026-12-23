"""Colt's oversized revolver: a size and silhouette proposal for review.

Draws code-made gun overlays on COPIES of two revision 4 frames. It does not touch any sprite sheet.
Run:  python -I build-gun-proposal.py
"""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(os.path.dirname(HERE), 'validation', 'delivered', 'colt-v4', 'Colt-Mercer-v4')
STEEL = dict(hi=(226, 230, 236), mid=(160, 170, 184), lo=(98, 106, 124), edge=(54, 54, 70), accent=(226, 176, 72))
DARK = dict(hi=(120, 124, 140), mid=(70, 72, 88), lo=(42, 42, 56), edge=(24, 22, 32), accent=(226, 176, 72))
# frame: sheet, column, row, the old gun's box to clear, where the new gun's rear top corner goes, the game's flash point (cell x, y)
FRAMES = [('Idle, facing east', 'idle.png', 0, 1, (43, 22, 53, 25), (41, 21), None),
          ('Quick Draw, the shot frame', 'attack1.png', 3, 1, (48, 25, 60, 28), (47, 24), (58, 30))]
OPTIONS = [('Today', None, 0, 0), ('A. Long barrel, 16 px', STEEL, 16, 4), ('B. Hand cannon, 21 px', STEEL, 21, 5), ('B in dark steel', DARK, 21, 5), ('C. Cannon, 26 px', STEEL, 26, 6)]
CW = 96  # drawn on a wider strip so anything past the 64 px cell shows


def gun(px, x0, yt, L, D, c):
    def p(x, y, col):
        if 0 <= x < CW and 0 <= y < 64: px[x, y] = col + (255,)
    for y in range(D):                                   # frame and cylinder
        shade = c['hi'] if y == 0 else c['lo'] if y >= D - 1 else c['mid']
        for x in range(0, 2): p(x0 + x, yt + y + (1 if y == 0 else 0), c['mid'] if y < D - 1 else c['lo'])
        for x in range(2, 7): p(x0 + x, yt + y, shade)
    for x in range(2, 7): p(x0 + x, yt + D, c['edge'] if x in (2, 6) else c['lo'])     # cylinder belly
    for x in (3, 5): p(x0 + x, yt + 1 + (D - 2) // 2, c['lo'])                         # flutes
    p(x0, yt, c['edge']); p(x0 + 1, yt - 1, c['edge'])                                 # hammer
    groove = D - 3 if D >= 5 else D - 2
    for x in range(7, L):                                # slab barrel over a full-length lug
        for y in range(D - 1 if D < 6 else D):
            col = c['hi'] if y == 0 else c['edge'] if y == groove else c['lo'] if y >= groove else c['mid']
            p(x0 + x, yt + y, col)
    for y in range(D - 1 if D < 6 else D): p(x0 + L - 1, yt + y, c['edge'] if y in (1, groove + 1) else c['lo'])   # muzzle face
    p(x0 + L - 3, yt - 1, c['accent']); p(x0 + L - 2, yt - 1, c['edge'])               # front sight
    p(x0 + 8, yt + 1, c['accent'])                                                     # one brass pin
    for x in range(3, 6): p(x0 + x, yt + D + 1, c['edge'])                             # trigger guard


def cell(sheet, col, row, clear, at, opt):
    im = Image.open(os.path.join(SRC, sheet)).convert('RGBA').crop((col * 64, row * 64, col * 64 + 64, row * 64 + 64))
    out = Image.new('RGBA', (CW, 64), (0, 0, 0, 0)); out.paste(im, (0, 0))
    name, colours, L, D = opt
    if colours:
        px = out.load()
        for y in range(clear[1], clear[3] + 1):
            for x in range(clear[0], clear[2] + 1): px[x, y] = (0, 0, 0, 0)
        gun(px, at[0], at[1] - (D - 4), L, D, colours)
    return out


Z, PAD, LABEL = 6, 14, 54
W = PAD + len(OPTIONS) * (CW * Z + PAD); H = 96 + len(FRAMES) * (64 * Z + LABEL + 14) + 230
sheet = Image.new('RGB', (W, H), (38, 32, 44)); d = ImageDraw.Draw(sheet)
try: f1 = ImageFont.truetype('segoeuib.ttf', 22); f2 = ImageFont.truetype('segoeui.ttf', 16)
except OSError: f1 = f2 = ImageFont.load_default()
d.text((PAD, 12), "Colt's revolver: size proposal (mock-up overlays drawn in code, for choosing a size only)", font=f1, fill=(255, 215, 106))
d.text((PAD, 46), 'The figure is the approved design, unchanged. The dashed line is the edge of the 64 px cell every sheet uses today; the cross is where the game draws the muzzle flash.', font=f2, fill=(207, 198, 214))
y = 84
for title, sh, col, row, clear, at, flash in FRAMES:
    for i, opt in enumerate(OPTIONS):
        x = PAD + i * (CW * Z + PAD); c = cell(sh, col, row, clear, at, opt)
        bg = Image.new('RGBA', (CW, 64), (122, 84, 62, 255)); bg.alpha_composite(c); sheet.paste(bg.resize((CW * Z, 64 * Z), Image.NEAREST), (x, y))
        for yy in range(y, y + 64 * Z, 12): d.line((x + 64 * Z, yy, x + 64 * Z, yy + 6), fill=(255, 255, 255))
        if flash: fx, fy = x + flash[0] * Z + Z // 2, y + flash[1] * Z + Z // 2; d.line((fx - 9, fy, fx + 9, fy), fill=(80, 255, 255), width=2); d.line((fx, fy - 9, fx, fy + 9), fill=(80, 255, 255), width=2)
        tip = at[0] + opt[2] - 1 if opt[1] else clear[2] - 1
        d.text((x, y + 64 * Z + 6), opt[0], font=f1, fill=(239, 232, 242))
        d.text((x, y + 64 * Z + 32), '%s: muzzle at x %d%s' % (title, tip, ', past the cell edge' if tip > 63 else ''), font=f2, fill=(255, 154, 134) if tip > 63 else (169, 159, 178))
    y += 64 * Z + LABEL + 14
# native size, as it would sit in the game at the battle camera (about 3 screen pixels per sprite pixel at 1080p)
d.text((PAD, y + 70), 'At game size (3x):', font=f1, fill=(255, 215, 106)); x = PAD + 230
for title, sh, col, row, clear, at, flash in FRAMES:
    for opt in OPTIONS:
        c = cell(sh, col, row, clear, at, opt); bg = Image.new('RGBA', (CW, 64), (122, 84, 62, 255)); bg.alpha_composite(c); sheet.paste(bg.crop((8, 6, 88, 62)).resize((240, 168), Image.NEAREST).convert('RGB'), (x, y + 10)); x += 262
    sheet.save(os.path.join(HERE, 'colt-gun-proposal.png')); print('wrote', sheet.size)
