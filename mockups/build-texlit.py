"""Build texmechs-lit.html: the Frontier page (sprites/Tex-Mechs-Frontier.html) with the lighting pass from texlight.js.

Run from this folder:  python build-texlit.py
"""
import io

src = io.open('sprites/Tex-Mechs-Frontier.html', encoding='utf-8', newline='').read().replace('\r\n', '\n')
light = io.open('texlight.js', encoding='utf-8').read()
s = src


def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:90])
    s = s.replace(old, new)


# markup: the lit canvas over the 2D one, and the lighting controls
rep('#field{display:block;', '#lit{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none}\n'
    '.lights{display:grid;gap:6px;margin:10px 0}.lights .row{gap:5px;align-items:center}.lights button{padding:4px 9px;font-size:14px}'
    '.lights button[aria-pressed=true]{background:#23625d;border-color:#49bfae}.lights b{min-width:5.5em;font-weight:600;color:var(--brass)}#light-note{color:var(--muted);font-size:14px;margin:0}\n'
    '#field{display:block;')
rep('columns, enemies on the right four"></canvas>\n    <div class="hud" id="hud">',
    'columns, enemies on the right four"></canvas>\n    <canvas id="lit" width="480" height="270" aria-hidden="true"></canvas>\n    <div class="hud" id="hud">')
rep('  <div class="roster">',
    ''
    '  <div class="lights" aria-label="Lighting">\n'
    '    <div class="row"><b>Time of day</b><span class="row" id="light-tod"></span></div>\n'
    '    <div class="row"><b>Layers</b><span class="row" id="light-layers"></span></div>\n'
    '    <p id="light-note">The battle is drawn flat, then lit: each layer can be switched off to see what it adds. Shadows fan out from wherever the sun is, and fires, gunshots, explosions and a mech\'s furnace light what is near them.</p>\n'
    '  </div>\n  <div class="roster">')
rep('    <li><b>Art still missing:</b>',
    '    <li><b>Lighting:</b> the sprites have no painted normal maps, so the rim light is worked out from each sprite\'s outline. In the engine, a normal map per sprite would let light wrap across the body too.</li>\n'
    '    <li><b>Art still missing:</b>')

# script: draw into layers instead of straight onto the visible canvas
rep("const cv = $('#field'), g = cv.getContext('2d'), W = 480, H = 270;",
    "const cv = $('#field'), g0 = cv.getContext('2d'), W = 480, H = 270; let g = g0;")
rep("for(let i=0;i<5;i++)paintLayer(ctx,k,scenery[i],Math.round(pan*[-1,-3,0,-5,0][i]));",
    "for(let i=0;i<5;i++)paintLayer(ctx,k,scenery[i],Math.round(pan*[-1,-3,0,-5,0][i]));\n"
    " const mask=LIT.solid;mask.clearRect(0,0,W,H);for(let i=1;i<5;i++)paintLayer(mask,k,scenery[i],Math.round(pan*[-1,-3,0,-5,0][i]));")
rep("let last = 0;\nfunction frame(ms) {", light + "\nlet last = 0;\nfunction frame(ms) {")
rep("  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(bg, 0, 0);\n"
    "  if (!calm && G.shake > G.t) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 4 - 2));",
    "  { const sk = !calm && G.shake > G.t; LIT.begin(sk ? Math.round(Math.random() * 4 - 2) : 0, sk ? Math.round(Math.random() * 4 - 2) : 0); g = LIT.ground; }")
# fire joins the depth-sorted list so flames sit in front of what is behind them
rep("  for(const cell of G.fire.keys()){const [c,r]=cell.split(',').map(Number),[x,y]=feet(c,r);fx('fire',calm?.5:(G.t/.66+.29*c+.13*r)%1,x,y+3,45,31)}\n",
    "  g = LIT.mark;\n")
rep("  g.lineWidth = 1;\n  // everything standing on the field, back row first\n",
    "  g.lineWidth = 1;\n  // everything standing on the field, back row first\n")
rep("  list.sort((a, b) => a.r - b.r || a.c - b.c);\n  for (const d of list) {\n    if(d.tnt||d.bar||d.cart){objectAt(d); continue}\n",
    "  for(const cell of G.fire.keys()){const [c,r]=cell.split(',').map(Number);list.push({r:r+.05,c,fire:1})}\n"
    "  list.sort((a, b) => a.r - b.r || a.c - b.c);\n  for (const d of list) {\n"
    "    if(d.fire){g=LIT.glow;const [x,y]=feet(d.c,Math.floor(d.r));fx('fire',calm?.5:(G.t/.66+.29*d.c+.13*Math.floor(d.r))%1,x,y+3,45,31);continue}\n"
    "    if(d.u)LIT.open(d.u.px,d.u.py);else if(d.cart)LIT.open(G.cartX!=null?G.cartX:457,tileY(RAIL)+14);else{const f=feet(d.c,d.r);LIT.open(f[0],f[1])}\n"
    "    if(d.tnt||d.bar||d.cart){objectAt(d); LIT.close(); continue}\n")
rep("    g.fillStyle = '#0005'; g.fillRect(Math.round(u.px - DEF[kind].ax * .6), Math.round(u.py - 1), Math.round(DEF[kind].w * .6), 3);\n", "")
rep("    if(u.dead)continue;\n    const bw = u.mech ? 60 : 22,", "    LIT.close(); g = LIT.ui;\n    if(u.dead)continue;\n    const bw = u.mech ? 60 : 22,")
rep("  paintLayer(g,G.enc,'foreground',Math.round(pan*3));", "  g = LIT.sprite; paintLayer(g,G.enc,'foreground',Math.round(pan*3));")
rep("    if(['dust','flash','boom','spark','bottle','rope'].includes(f.k))eventArt(f,k);else if",
    "    g = (f.k==='dust'||f.k==='bottle'||f.k==='rope') ? LIT.sprite : LIT.glow;\n    if(['dust','flash','boom','spark','bottle','rope'].includes(f.k))eventArt(f,k);else if")
rep("  hudUpdate(); requestAnimationFrame(frame);", "  LIT.end(); g = g0;\n  hudUpdate(); requestAnimationFrame(frame);")
rep("setup(location.hash === '#worm' ? 'worm' : 'yard');", "setup(location.hash.startsWith('#worm') ? 'worm' : 'yard');")

io.open('texmechs-lit.html', 'w', encoding='utf-8', newline='\n').write(s)
print('wrote texmechs-lit.html', len(s))
