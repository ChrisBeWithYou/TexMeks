/* ---------- lighting: the battle is drawn into layers, then lit and graded on the GPU ---------- */
const LIT = (() => {
  const mkc = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return x; };
  const L = { ground: mkc(), mark: mkc(), shadow: mkc(), sprite: mkc(), glow: mkc(), ui: mkc(), solid: mkc(), scratch: mkc() };
  const HOR = 131, out = $('#lit');
  const on = { master: 1, shadow: 1, rim: 1, point: 1, ray: 1, haze: 1, bloom: 1, grade: 1, bits: 1 };
  let tod = 'scene', sx = 0, sy = 0, box = null;

  // time-of-day presets. sky = three-stop ramp the painted sky is remapped through when the preset is not the scene's own.
  const TOD = {
    day: { amb: [.50, .54, .66], sun: [.56, .50, .40], back: 0, dir: [-.93, .37], len: .62, rimDir: [.74, -.67], rim: .55, sky: [[.07, .26, .66], [.28, .60, .92], [1, 1, 1]], stars: 0, emis: .12, ray: .10, haze: .14, hazeCol: [.98, .84, .62], shim: 1, bloom: .3, thr: .88, sat: 1.1, gain: [1.03, 1, .96], con: .3, shTint: [0, .25, .5], hi: [1.06, 1, .9], vig: .32, pt: .3, dust: .5 },
    sunset: { amb: [.50, .40, .54], sun: [.66, .44, .28], back: 1, len: 1.15, rim: 1.5, sky: [[.15, .06, .30], [.82, .24, .26], [1, .86, .42]], stars: 0, emis: 1, ray: .34, haze: .26, hazeCol: [1, .60, .40], shim: .35, bloom: .6, thr: .78, sat: 1.0, gain: [1.02, 1, 1], con: .3, shTint: [.1, .2, .6], hi: [1.1, .98, .86], vig: .5, pt: 1, dust: 1 },
    night: { amb: [.15, .20, .40], sun: [.20, .27, .46], back: 1, len: .8, rim: 1.1, sky: [[.015, .02, .08], [.05, .09, .24], [.62, .72, .95]], stars: 1, emis: 1.25, ray: .16, haze: .3, hazeCol: [.22, .30, .55], shim: 0, bloom: 1.2, thr: .58, sat: .95, gain: [.96, 1, 1.1], con: .35, shTint: [0, .3, .8], hi: [1, 1, 1.05], vig: .62, pt: 1.5, dust: .35 },
  };
  // per scene: its own time of day, where the painted sun is, and the lamps painted into the backdrop [x, y, radius]
  const SCN = {
    yard: { own: 'sunset', disc: [299, 52, 16], lamps: [[86, 122, 105], [58, 96, 38], [112, 96, 38], [384, 112, 72], [20, 118, 40]],
      sun: { day: [560, -90], sunset: [299, 52], night: [299, 52] } },
    worm: { own: 'day', disc: null, lamps: [[62, 126, 84], [92, 121, 36], [433, 138, 62]],
      sun: { day: [560, -90], sunset: [286, 86], night: [150, 34] }, draw: { sunset: [286, 86, 14], night: [150, 34, 9] } },
  };
  const cur = () => { const s = SCN[G.enc] || SCN.yard, k = tod === 'scene' ? s.own : tod; return { s, k, p: TOD[k], own: k === s.own }; };
  const sunAt = () => { const { s, k } = cur(), q = s.sun[k]; return [q[0] - (q[1] > 0 ? Math.round(pan) : 0), q[1]]; };

  /* --- layer bookkeeping used by frame() --- */
  function begin(shx, shy) {
    sx = shx; sy = shy;
    for (const k of ['ground', 'mark', 'shadow', 'sprite', 'glow', 'ui']) { const x = L[k]; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, W, H); if (k !== 'shadow') x.setTransform(1, 0, 0, 1, sx, sy); }
  }
  // one standing thing is drawn into a scratch box, then stamped into the sprite layer, cut out of the glow behind it, and sheared into a shadow
  function open(X, F) {
    const x = L.scratch, bx = Math.max(0, Math.floor(X - 132)), by = Math.max(0, Math.floor(F - 205));
    box = [bx, by, Math.min(W, bx + 264) - bx, Math.min(H, Math.floor(F) + 14) - by, X, F];
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(box[0], box[1], box[2], box[3]); x.setTransform(1, 0, 0, 1, sx, sy); g = x;
  }
  function close() {
    if (!box) return; const [bx, by, bw, bh, X, F] = box, c = L.scratch.canvas; box = null;
    if (bw <= 0 || bh <= 0) { g = L.sprite; return; }
    const sp = L.sprite; sp.setTransform(1, 0, 0, 1, 0, 0); sp.drawImage(c, bx, by, bw, bh, bx, by, bw, bh); sp.setTransform(1, 0, 0, 1, sx, sy);
    const gw = L.glow; gw.setTransform(1, 0, 0, 1, 0, 0); gw.globalCompositeOperation = 'destination-out'; gw.drawImage(c, bx, by, bw, bh, bx, by, bw, bh); gw.globalCompositeOperation = 'source-over'; gw.setTransform(1, 0, 0, 1, sx, sy);
    const { p } = cur(), s = sunAt(); let dx, dy;
    if (p.back) { dx = X - s[0]; dy = Math.max(6, (F - HOR)) * 2; const n = Math.hypot(dx, dy); dx /= n; dy /= n; } else { dx = p.dir[0]; dy = p.dir[1]; }
    const k = p.len * dx, q = p.len * dy * .5, sh = L.shadow;
    sh.setTransform(1, 0, -k, -q, k * F, F * (1 + q)); sh.drawImage(c, bx, by, bw, bh, bx, by, bw, bh); sh.setTransform(1, 0, 0, 1, 0, 0);
    g = L.sprite;
  }
  function embers() { // sparks lifting off burning tiles, and dust hanging in the light
    const x = L.glow; if (calm) return;
    for (const cell of G.fire.keys()) { const [c, r] = cell.split(',').map(Number), f = feet(c, r);
      for (let i = 0; i < 6; i++) { const ph = (G.t * .55 + i * .17 + c * .37 + r * .21) % 1; x.globalAlpha = (1 - ph) * .9; x.fillStyle = i % 2 ? '#ffd34a' : '#ff8a3a'; x.fillRect(Math.round(f[0] + Math.sin(ph * 7 + i * 2.1) * (6 + ph * 9) + (i - 2.5) * 4), Math.round(f[1] - 8 - ph * 52), 1, 1); } }
    x.globalAlpha = 1;
  }

  /* --- WebGL --- */
  const gl = out.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: false });
  if (!gl) { out.hidden = true; }
  const VS = `#version 300 es
in vec2 p; out vec2 vUv; out vec2 vFb;
void main(){ vUv = vec2(p.x*.5+.5, .5-p.y*.5); vFb = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const HDR = `#version 300 es
precision highp float; in vec2 vUv; in vec2 vFb; out vec4 o;
const vec2 RES = vec2(480.,270.);
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return vnoise(p)*.55+vnoise(p*2.1+7.)*.3+vnoise(p*4.3+13.)*.15; }
`;
  const FS_SCENE = HDR + `
uniform sampler2D uBg,uSolid,uGround,uMark,uShadow,uSprite,uGlow;
uniform float uT,uHor,uOn,uShadowOn,uRimOn,uPointOn,uSkyMix,uStars,uEmis,uBack,uRim,uHide;
uniform vec3 uAmb,uSunCol,uSkyA,uSkyB,uSkyC,uDiscCol;
uniform vec2 uSun,uRimDir; uniform vec4 uDisc; uniform vec3 uOld;
uniform int uN; uniform vec3 uLP[20]; uniform vec3 uLC[20];
vec3 over(vec3 d, vec4 s){ return s.rgb + d*(1.-s.a); }
void main(){
  vec2 px = vUv*RES;
  vec4 bg = texture(uBg,vUv), gr = texture(uGround,vUv), mk = texture(uMark,vUv), sp = texture(uSprite,vUv), gw = texture(uGlow,vUv);
  float solid = texture(uSolid,vUv).a;
  if(uOn<.5){ vec3 c = over(over(over(over(bg.rgb,gr),mk),sp),gw); o = vec4(c,0.); return; }
  // sky: the painted sky, or the same clouds remapped to another time of day
  float lum = dot(bg.rgb,vec3(.3,.59,.11));
  vec3 ramp = lum<.5 ? mix(uSkyA,uSkyB,lum*2.) : mix(uSkyB,uSkyC,lum*2.-1.);
  float od = length(px-uOld.xy);
  if(uHide>.5){ float l2 = dot(texture(uBg, vec2(uOld.x+uOld.z+7., px.y)/RES).rgb, vec3(.3,.59,.11));
    vec3 r2 = l2<.5 ? mix(uSkyA,uSkyB,l2*2.) : mix(uSkyB,uSkyC,l2*2.-1.); ramp = mix(ramp, r2, smoothstep(uOld.z+5., uOld.z+1., od)); }
  vec3 sky = mix(bg.rgb, ramp, uSkyMix);
  float h = hash(floor(px));
  sky += step(.9955,h)*(.45+.55*sin(uT*1.7+h*90.))*uStars*smoothstep(125.,40.,px.y)*clamp(1.-lum*2.2,0.,1.);
  float dd = length(px-uDisc.xy);
  sky = mix(sky, uDiscCol, smoothstep(uDisc.z+.6,uDisc.z-.6,dd)*uDisc.w);
  sky += uDiscCol*uDisc.w*.30*exp(-dd/(uDisc.z*2.6));
  // ground and buildings
  float gm = smoothstep(uHor-3., uHor+5., px.y);
  float sh = 0.;
  if(uShadowOn>.5){ vec2 t = 1.3/RES; sh = (texture(uShadow,vUv).a*2. + texture(uShadow,vUv+vec2(t.x,0)).a + texture(uShadow,vUv-vec2(t.x,0)).a + texture(uShadow,vUv+vec2(0,t.y)).a + texture(uShadow,vUv-vec2(0,t.y)).a)/6.; sh = min(1., sh*1.15)*gm; }
  vec3 Lg = uAmb*(1.-.22*sh) + uSunCol*mix(mix(1.,.42,uBack), 1., gm)*(1.-.92*sh);
  vec3 Ls = uAmb + uSunCol*mix(1.,.5,uBack);
  // rim: the outline of a sprite catches whatever light is behind it
  float a1 = texture(uSprite,vUv-vec2(1.,0.)/RES).a + texture(uSprite,vUv-vec2(2.,0.)/RES).a;
  float a2 = texture(uSprite,vUv+vec2(1.,0.)/RES).a + texture(uSprite,vUv+vec2(2.,0.)/RES).a;
  float a3 = texture(uSprite,vUv-vec2(0.,1.)/RES).a + texture(uSprite,vUv-vec2(0.,2.)/RES).a;
  float a4 = texture(uSprite,vUv+vec2(0.,1.)/RES).a + texture(uSprite,vUv+vec2(0.,2.)/RES).a;
  vec2 n = vec2(a1-a2, a3-a4); float edge = clamp(length(n),0.,1.)*uRimOn; vec2 nn = n/max(length(n),1e-4);
  vec2 sd = uBack>.5 ? normalize(uSun-px) : uRimDir;
  Ls += uSunCol*uRim*edge*max(0.,dot(nn,sd))*1.9;
  if(uPointOn>.5) for(int i=0;i<20;i++){ if(i>=uN) break;
    vec2 d = px-uLP[i].xy; float r = uLP[i].z;
    float ag = clamp(1.-length(d*vec2(1.,mix(1.,2.1,gm)))/r,0.,1.); ag *= ag;
    float ap = clamp(1.-length(d*vec2(1.,1.25))/r,0.,1.); ap *= ap;
    Lg += uLC[i]*ag;
    Ls += uLC[i]*ap*(.75 + 1.9*edge*max(0.,dot(nn,normalize(-d+1e-3))));
  }
  vec3 alb = over(bg.rgb, gr);
  float e = (1.-gm)*smoothstep(.80,.96,bg.r)*smoothstep(.48,.68,bg.g)*(1.-smoothstep(.30,.55,bg.b))*uEmis*solid*(1.-gr.a);
  vec3 c = mix(alb*Lg, bg.rgb*1.25, clamp(e,0.,1.));
  c = mix(sky, c, solid);
  c = over(c, mk);
  if(sp.a>0.003){ vec3 sa = sp.rgb/sp.a; c = mix(c, sa*Ls, sp.a); e *= 1.-sp.a; }
  c = over(c, gw);
  o = vec4(c, clamp(max(e*(1.-gw.a), gw.a*.85),0.,1.));
}`;
  const FS_BRIGHT = HDR + `
uniform sampler2D uTex; uniform float uThr;
void main(){ vec4 s = texture(uTex,vFb); float l = max(s.r,max(s.g,s.b)); o = vec4(s.rgb*(smoothstep(uThr,1.,l)*.4 + s.a), 1.); }`;
  const FS_BLUR = HDR + `
uniform sampler2D uTex; uniform vec2 uDir;
void main(){ vec3 c = texture(uTex,vFb).rgb*.227;
  c += (texture(uTex,vFb+uDir*1.385).rgb + texture(uTex,vFb-uDir*1.385).rgb)*.316;
  c += (texture(uTex,vFb+uDir*3.231).rgb + texture(uTex,vFb-uDir*3.231).rgb)*.070; o = vec4(c,1.); }`;
  const FS_FINAL = HDR + `
uniform sampler2D uLit,uBloom,uSolid,uSprite,uUi;
uniform float uT,uHor,uOn,uRay,uHaze,uShim,uBloomK,uGradeOn,uBits,uSat,uCon,uVig,uDust;
uniform vec3 uSunCol,uHazeCol,uGain,uShTint,uHi; uniform vec2 uSun;
float bayer(vec2 p){ int x=int(mod(p.x,4.)), y=int(mod(p.y,4.)); int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[y*4+x])+.5)/16.; }
void main(){
  vec2 px = vUv*RES; vec4 ui = texture(uUi,vUv);
  if(uOn<.5){ o = vec4(ui.rgb + texture(uLit,vFb).rgb*(1.-ui.a),1.); return; }
  float band = uShim*exp(-pow((px.y-uHor+4.)/9.,2.));
  float off = floor(sin(px.y*1.3+uT*4.)*1.6*band+.5);
  vec3 c = texture(uLit, vFb+vec2(off,0.)/RES).rgb;
  // light shafts: march from each pixel toward the sun and count how much open sky is in the way
  float ign = fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715))));
  vec2 su = uSun/RES, d = su-vUv; float acc = 0., w = 1., tot = 0.;
  for(int i=0;i<26;i++){ vec2 q = vUv + d*((float(i)+ign)/26.)*.92;
    float open = 1.; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) open = (1.-texture(uSolid,q).a)*(1.-texture(uSprite,q).a);
    acc += open*w; tot += w; w *= .93; }
  float fall = exp(-length((px-uSun)/RES.x)*2.4);
  c += uSunCol*uRay*(acc/tot)*fall*1.15;
  // dust hanging over the ground, thickest at the horizon
  float n1 = fbm(vec2(px.x*.013+uT*.035, px.y*.06)), n2 = fbm(vec2(px.x*.006-uT*.02, px.y*.022+3.));
  float hb = exp(-pow((px.y-(uHor+5.))/20.,2.));
  c = mix(c, uHazeCol, clamp(uHaze*hb*(.30+.70*n1),0.,1.));
  c += uHazeCol*uHaze*.22*n2*smoothstep(uHor,RES.y,px.y);
  for(int l=0;l<2;l++){ float s = 13.+7.*float(l); vec2 q = px/s + vec2(uT*(.22+.12*float(l)), sin(uT*.31+float(l))*.4);
    vec2 cell = floor(q), f = fract(q); float hh = hash(cell+float(l)*17.);
    vec2 pp = vec2(hash(cell+3.1), hash(cell+9.7)); float m = step(length(f-pp)*s,.8)*step(.72,hh);
    c += uSunCol*m*uDust*.55*(.5+.5*sin(uT*2.+hh*40.))*smoothstep(40.,150.,px.y); }
  c += texture(uBloom,vFb).rgb*uBloomK;
  if(uGradeOn>.5){ float l = dot(c,vec3(.3,.59,.11)); c = mix(vec3(l),c,uSat)*uGain; c = clamp(c,0.,1.);
    c = mix(c, c*c*(3.-2.*c), uCon); c += uShTint*(1.-l)*(1.-l)*.10; c *= mix(vec3(1.),uHi,clamp(l,0.,1.));
    vec2 v = (vUv-.5)*vec2(1.,.82); c *= 1.-uVig*pow(length(v)*1.3,2.6); }
  c = clamp(c,0.,1.);
  if(uBits>.5) c = floor(c*31.+bayer(px))/31.;   // 15-bit colour with an ordered dither, as a 16-bit console would show it
  o = vec4(ui.rgb + c*(1.-ui.a),1.);
}`;

  let P = null, tex = {}, fb = {};
  function prog(fs) { const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const loc = {}; return { p, u: n => loc[n] !== undefined ? loc[n] : (loc[n] = gl.getUniformLocation(p, n)) }; }
  function mkTex(w, h, lin) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = lin ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t; }
  function mkFb(w, h) { const t = mkTex(w, h, true), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, w, h }; }
  let ok = !!gl;
  if (ok) try {
    P = { scene: prog(FS_SCENE), bright: prog(FS_BRIGHT), blur: prog(FS_BLUR), fin: prog(FS_FINAL) };
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const k of ['bg', 'solid', 'ground', 'mark', 'shadow', 'sprite', 'glow', 'ui']) tex[k] = mkTex(0, 0, k === 'shadow');
    fb.lit = mkFb(W, H); fb.a = mkFb(W / 2, H / 2); fb.b = mkFb(W / 2, H / 2);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  } catch (err) { console.error('lighting disabled:', err.message); ok = false; out.hidden = true; }
  out.addEventListener('webglcontextlost', ev => { ev.preventDefault(); ok = false; out.hidden = true; });

  function lights(p, s) {
    const a = [], add = (x, y, r, c, k) => { if (a.length < 20 && k > .01) a.push([x, y, r, c[0] * k, c[1] * k, c[2] * k]); };
    const flick = i => calm ? 1 : .82 + .18 * Math.sin(G.t * (9 + i * 1.7) + i * 5) * Math.sin(G.t * 3.1 + i);
    const fxs = G.fx.filter(f => G.t >= f.t);
    for (const f of fxs) { const k = 1 - (G.t - f.t) / f.life;
      if (f.k === 'boom') add(f.x, f.y, f.r * 4.2, [1, .62, .26], 2.2 * k);
      else if (f.k === 'flash') add(f.x, f.y, 95, [1, .9, .62], 1.9 * k);
      else if (f.k === 'spark') add(f.x, f.y, 34, [1, .85, .55], 1.1 * k);
      else if (f.k === 'shot') add(f.x1 + (f.x2 - f.x1) * (1 - k), f.y1 + (f.y2 - f.y1) * (1 - k), 30, [1, .85, .5], .8); }
    let i = 0; for (const cell of G.fire.keys()) { const [c, r] = cell.split(',').map(Number), f = feet(c, r); add(f[0], f[1] - 7, 74, [1, .50, .16], (.55 + .5 * p.pt) * flick(i++)); }
    for (const u of G.units) if (!u.dead && u.mech) add(u.px, u.py - 84, 66, [1, .46, .16], (.25 + .45 * p.pt) * flick(7));
    s.lamps.forEach((q, j) => add(q[0] - Math.round(pan * 5), q[1], q[2], [1, .62, .26], .62 * p.pt * flick(11 + j)));
    return a;
  }
  function end() {
    embers();
    if (!ok) { g0.setTransform(1, 0, 0, 1, 0, 0); g0.drawImage(bg, 0, 0); for (const k of ['ground', 'mark', 'sprite', 'glow', 'ui']) g0.drawImage(L[k].canvas, 0, 0); return; }
    const { s, k, p, own } = cur(), sun = sunAt(), m = on.master;
    const src = { bg, solid: L.solid.canvas, ground: L.ground.canvas, mark: L.mark.canvas, shadow: L.shadow.canvas, sprite: L.sprite.canvas, glow: L.glow.canvas, ui: L.ui.canvas };
    let unit = 0; const slot = {};
    for (const n in src) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src[n]); slot[n] = unit++; }
    const use = q => { gl.useProgram(q.p); return q; }, f1 = (q, n, v) => gl.uniform1f(q.u(n), v), f3 = (q, n, v) => gl.uniform3f(q.u(n), v[0], v[1], v[2]);
    const bindOut = t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null); gl.viewport(0, 0, t ? t.w : W, t ? t.h : H); };
    const bindIn = (q, n, t, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(q.u(n), u); };
    // 1. light the scene
    let q = use(P.scene); bindOut(fb.lit);
    for (const [n, t] of [['uBg', 'bg'], ['uSolid', 'solid'], ['uGround', 'ground'], ['uMark', 'mark'], ['uShadow', 'shadow'], ['uSprite', 'sprite'], ['uGlow', 'glow']]) gl.uniform1i(q.u(n), slot[t]);
    f1(q, 'uT', G.t); f1(q, 'uHor', HOR); f1(q, 'uOn', m); f1(q, 'uShadowOn', on.shadow); f1(q, 'uRimOn', on.rim); f1(q, 'uPointOn', on.point);
    f1(q, 'uSkyMix', own ? 0 : 1); f1(q, 'uStars', p.stars); f1(q, 'uEmis', p.emis); f1(q, 'uBack', p.back); f1(q, 'uRim', p.rim);
    f3(q, 'uAmb', p.amb); f3(q, 'uSunCol', p.sun); f3(q, 'uSkyA', p.sky[0]); f3(q, 'uSkyB', p.sky[1]); f3(q, 'uSkyC', p.sky[2]);
    gl.uniform2f(q.u('uSun'), sun[0], sun[1]); gl.uniform2f(q.u('uRimDir'), (p.rimDir || [0, -1])[0], (p.rimDir || [0, -1])[1]);
    const dr = s.draw && s.draw[k]; gl.uniform4f(q.u('uDisc'), dr ? dr[0] - Math.round(pan) : 0, dr ? dr[1] : 0, dr ? dr[2] : 1, dr ? 1 : 0);
    f3(q, 'uDiscCol', k === 'night' ? [.86, .90, 1] : [1, .93, .55]);
    const hide = s.disc && k === 'day'; f1(q, 'uHide', hide ? 1 : 0); f3(q, 'uOld', s.disc ? [s.disc[0] - Math.round(pan), s.disc[1], s.disc[2]] : [0, 0, 1]);
    const ls = lights(p, s), lp = new Float32Array(60), lc = new Float32Array(60);
    ls.forEach((l, i) => { lp.set(l.slice(0, 3), i * 3); lc.set(l.slice(3), i * 3); });
    gl.uniform1i(q.u('uN'), ls.length); gl.uniform3fv(q.u('uLP[0]'), lp); gl.uniform3fv(q.u('uLC[0]'), lc);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // 2. bloom
    const bloomOn = m && on.bloom;
    if (bloomOn) {
      q = use(P.bright); bindOut(fb.a); bindIn(q, 'uTex', fb.lit.t, 9); f1(q, 'uThr', p.thr); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      q = use(P.blur);
      for (const st of [1, 2.2]) { bindOut(fb.b); bindIn(q, 'uTex', fb.a.t, 9); gl.uniform2f(q.u('uDir'), st / fb.a.w, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        bindOut(fb.a); bindIn(q, 'uTex', fb.b.t, 9); gl.uniform2f(q.u('uDir'), 0, st / fb.a.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    }
    // 3. shafts, dust, bloom, grade
    q = use(P.fin); bindOut(null); bindIn(q, 'uLit', fb.lit.t, 9); bindIn(q, 'uBloom', fb.a.t, 10);
    gl.uniform1i(q.u('uSolid'), slot.solid); gl.uniform1i(q.u('uSprite'), slot.sprite); gl.uniform1i(q.u('uUi'), slot.ui);
    f1(q, 'uT', calm ? 0 : G.t); f1(q, 'uHor', HOR); f1(q, 'uOn', m); f1(q, 'uRay', on.ray ? p.ray : 0); f1(q, 'uHaze', on.haze ? p.haze : 0); f1(q, 'uDust', on.haze && !calm ? p.dust : 0);
    f1(q, 'uShim', on.haze && !calm ? p.shim : 0); f1(q, 'uBloomK', bloomOn ? p.bloom : 0); f1(q, 'uGradeOn', on.grade); f1(q, 'uBits', on.bits);
    f1(q, 'uSat', p.sat); f1(q, 'uCon', p.con); f1(q, 'uVig', p.vig); f3(q, 'uSunCol', p.sun); f3(q, 'uHazeCol', p.hazeCol); f3(q, 'uGain', p.gain); f3(q, 'uShTint', p.shTint); f3(q, 'uHi', p.hi);
    gl.uniform2f(q.u('uSun'), sun[0], sun[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* --- controls --- */
  const bar = $('#light-tod'), tg = $('#light-layers');
  [['scene', 'As painted'], ['day', 'Noon'], ['sunset', 'Sundown'], ['night', 'Night']].forEach(([k, label]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', k === tod);
    b.onclick = () => { tod = k; bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; bar.append(b); });
  [['master', 'Lighting'], ['shadow', 'Shadows'], ['rim', 'Rim light'], ['point', 'Fire & lamp light'], ['ray', 'Light shafts'], ['haze', 'Dust & haze'], ['bloom', 'Bloom'], ['grade', 'Colour grade'], ['bits', '15-bit colour']].forEach(([k, label]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', 'true');
    b.onclick = () => { on[k] = on[k] ? 0 : 1; b.setAttribute('aria-pressed', !!on[k]); }; tg.append(b); });
  if (!ok) { $('#light-note').textContent = 'This browser has no WebGL2, so the battle is shown unlit.'; }
  const hash = location.hash.match(/light=(\w+)/); if (hash && (TOD[hash[1]] || hash[1] === 'scene')) { tod = hash[1]; bar.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', ['scene', 'day', 'sunset', 'night'][i] === tod)); }
  if (/light=off/.test(location.hash)) { on.master = 0; tg.querySelector('button').setAttribute('aria-pressed', 'false'); }
  return { ...L, begin, open, close, end };
})();
