'use strict';
/* Mercy's Rest, 2.5D environment direction test.
   The environment is real 3D geometry with generated textures, lit and shadowed, with depth blur and bloom.
   The characters are the approved 2D pixel sprites, drawn as upright cards and kept sharp. */
(function () {
const A = window.ASSETS;
const cv = document.getElementById('stage'), hud = document.getElementById('hud');
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) { document.getElementById('fail').hidden = false; return; }
const FLOAT = !!gl.getExtension('EXT_color_buffer_float');
const ANISO = gl.getExtension('EXT_texture_filter_anisotropic');

/* ---------- options ---------- */
const hash = new URLSearchParams(location.hash.slice(1));
const S = { tod: hash.get('tod') || 'sunset', cam: hash.get('cam') || 'battle', grid: +(hash.get('grid') || 1),
  dof: 1, bloom: 1, shafts: 1, fog: 1, shadows: 1, lamps: 1, drift: 1, hud: 1, mech: 1, flat: 0 };
for (const k of (hash.get('off') || '').split(' ')) if (k in S) S[k] = 0;
if (hash.get('flat')) S.flat = 1;
const FREEZE = hash.has('t') ? +hash.get('t') : null;
if (matchMedia('(prefers-reduced-motion: reduce)').matches) S.drift = 0;

/* ---------- small maths ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const RAD = Math.PI / 180;
function mmul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
function persp(fovy, asp, n, f) { const t = 1 / Math.tan(fovy / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; }
function ortho(h, n, f) { const m = new Float32Array(16); m[0] = 1 / h; m[5] = 1 / h; m[10] = -2 / (f - n); m[14] = -(f + n) / (f - n); m[15] = 1; return m; }
function lookAt(e, t, up) { const z = norm(sub(e, t)), x = norm(cross(up, z)), y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
function xform(m, p) { const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [x / w, y / w, w]; }
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* ---------- the battlefield: 4 rows by 8 columns, the posse on the left four ---------- */
const TS = 52, TD = 64, GAP = 7;
const tileX = c => (c < 4 ? -(GAP + (3.5 - c) * TS) : GAP + (c - 3.5) * TS), tileZ = r => (r - 1.5) * TD;

/* ---------- generated textures ---------- */
function noiseGrid(n, seed) { const r = rng(seed), g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = r();
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const w = (i, j) => g[(((yi + j) % n + n) % n) * n + (((xi + i) % n + n) % n)];
    return (w(0, 0) * (1 - sx) + w(1, 0) * sx) * (1 - sy) + (w(0, 1) * (1 - sx) + w(1, 1) * sx) * sy; }; }
function fbm(nf, x, y, oct) { let a = .5, f = 1, s = 0, t = 0; for (let o = 0; o < oct; o++) { s += a * nf(x * f, y * f); t += a; a *= .5; f *= 2; } return s / t; }
function makeTex(size, fn, opts = {}) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size), d = im.data;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const p = fn(x, y, x / size, y / size), i = (y * size + x) * 4; d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = 255; }
  g.putImageData(im, 0, 0); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const wrap = opts.clamp ? gl.CLAMP_TO_EDGE : gl.REPEAT; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  if (ANISO) gl.texParameterf(gl.TEXTURE_2D, ANISO.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const TEX = {};
{ const n1 = noiseGrid(16, 11), n2 = noiseGrid(16, 23), n3 = noiseGrid(16, 37);
  TEX.dirt = makeTex(512, (x, y, u, v) => { const a = fbm(n1, u * 16, v * 16, 5), b = fbm(n2, u * 16 * 4, v * 16 * 4, 3), cr = Math.abs(fbm(n3, u * 16 * 2, v * 16 * 2, 4) - .5);
    let k = .72 + a * .5 + (b - .5) * .22; if (cr < .012) k *= .72; if (b > .74) k *= 1.16; return shade([138, 96, 68], k); });
  const board = (vertical) => (x, y, u, v) => { const p = vertical ? x : y, q = vertical ? v : u, bw = 32, bi = Math.floor(p / bw), e = p % bw;
    const tone = .8 + ((bi * 7919) % 13) / 13 * .32, grain = fbm(n1, bi * 3.1 + (e / bw) * 2.5, q * 16 * 3, 3), streak = fbm(n2, bi * 5.3 + e * .35, q * 16 * .7, 2);
    let k = tone * (.82 + grain * .26 + (streak - .5) * .2); if (e < 2) k *= .45; else if (e < 3) k *= .8; else if (e > bw - 2) k *= 1.08;
    const kn = fbm(n3, bi * 2.7 + e / bw, q * 16, 2); if (kn > .78) k *= .7; return shade([146, 98, 62], k); };
  TEX.siding = makeTex(256, board(true)); TEX.deck = makeTex(256, board(false));
  TEX.shingle = makeTex(256, (x, y, u, v) => { const row = Math.floor(y / 21.333), ey = y - row * 21.333, xs = x + (row % 2) * 16, col = Math.floor(xs / 32), ex = xs % 32;
    let k = .78 + (((col * 31 + row * 17) % 11) / 11) * .34 + (fbm(n1, u * 64, v * 64, 2) - .5) * .2; if (ey < 2.2) k *= .5; if (ex < 1.5) k *= .62; k *= .86 + ey / 21.333 * .22; return shade([120, 82, 70], k); });
  TEX.metal = makeTex(256, (x, y, u, v) => { const a = fbm(n1, u * 32, v * 32, 4), ru = fbm(n2, u * 16, v * 16, 4); let c = shade([112, 104, 100], .75 + a * .45);
    if (ru > .55) { const t = Math.min(1, (ru - .55) * 5); c = [c[0] * (1 - t) + 150 * t, c[1] * (1 - t) + 84 * t, c[2] * (1 - t) + 48 * t]; }
    const rx = (x % 64) - 32, ry = (y % 64) - 6; if (rx * rx + ry * ry < 9) c = shade(c, 1.35); return c; });
  TEX.gravel = makeTex(256, (x, y, u, v) => { const a = fbm(n1, u * 16 * 8, v * 16 * 8, 2), b = fbm(n2, u * 16 * 3, v * 16 * 3, 3); return shade([132, 116, 104], .6 + a * .55 + (b - .5) * .3); });
  TEX.canvas = makeTex(256, (x, y, u, v) => { const f = Math.sin(u * Math.PI * 10 + fbm(n1, u * 16, v * 16, 2) * 3) * .5 + .5, a = fbm(n2, u * 32, v * 32, 3); return shade([232, 220, 196], .74 + f * .2 + (a - .5) * .16); });
  TEX.rock = makeTex(256, (x, y, u, v) => { const w = fbm(n1, u * 16, v * 16, 3), band = fbm(n2, 3.3, (v + w * .08) * 16 * 1.5, 3), a = fbm(n3, u * 64, v * 64, 2);
    const c = band > .55 ? [196, 118, 82] : band > .42 ? [162, 90, 66] : [178, 104, 72]; return shade(c, .7 + a * .34 + w * .24); });
  TEX.cactus = makeTex(128, (x, y, u, v) => { const rib = Math.abs(Math.sin(u * Math.PI * 8)), a = fbm(n1, u * 16, v * 16, 3); return shade([84, 128, 74], .55 + rib * .42 + (a - .5) * .2); });
  TEX.window = makeTex(128, (x, y, u, v) => { const fx = Math.abs(u - .5), fy = Math.abs(v - .5); if (fx > .44 || fy > .46) return [58, 34, 22]; if (fx < .028 || fy < .022) return [70, 40, 24];
    const cu = Math.max(0, 1 - fx * 2.4), g = .62 + cu * .38 - (1 - v) * .12; const dr = (v > .58 && (u < .24 || u > .76)) ? .62 : 1; return shade([255, 196, 104], g * dr); }, { clamp: true });
  TEX.plain = makeTex(4, () => [255, 255, 255]); }

/* ---------- geometry ---------- */
const meshes = {}; let XF = null, TINT = [1, 1, 1], EMIS = 0, UVS = 96;
const P = p => XF ? [XF.x + p[0] * XF.c + p[2] * XF.s, XF.y + p[1], XF.z - p[0] * XF.s + p[2] * XF.c] : p;
const Nn = n => XF ? [n[0] * XF.c + n[2] * XF.s, n[1], -n[0] * XF.s + n[2] * XF.c] : n;
function at(x, y, z, rot, fn) { const o = XF; XF = { x, y, z, c: Math.cos(rot), s: Math.sin(rot) }; fn(); XF = o; }
function tint(r, g, b, fn) { const o = TINT; TINT = [r, g, b]; fn(); TINT = o; }
function put(mat, p, n, u, v) { const a = meshes[mat] || (meshes[mat] = []), q = P(p), m = Nn(n); a.push(q[0], q[1], q[2], m[0], m[1], m[2], u, v, TINT[0], TINT[1], TINT[2], EMIS); }
function quad(mat, a, b, c, d, uv, nrm) { const n = nrm || norm(cross(sub(b, a), sub(d, a))); let u0 = 0, v0 = 0, u1, v1;
  if (uv) [u0, v0, u1, v1] = uv; else { u1 = len(sub(b, a)) / UVS; v1 = len(sub(d, a)) / UVS; }
  put(mat, a, n, u0, v0); put(mat, b, n, u1, v0); put(mat, c, n, u1, v1); put(mat, a, n, u0, v0); put(mat, c, n, u1, v1); put(mat, d, n, u0, v1); }
function tri(mat, a, b, c) { const n = norm(cross(sub(b, a), sub(c, a))); put(mat, a, n, 0, 0); put(mat, b, n, len(sub(b, a)) / UVS, 0); put(mat, c, n, len(sub(b, a)) / UVS / 2, len(sub(c, a)) / UVS); }
function box(mat, x0, y0, z0, x1, y1, z1, top) {
  quad(mat, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); quad(mat, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
  quad(mat, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]); quad(mat, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
  quad(top || mat, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]); }
function cyl(mat, cx, cy, cz, r0, r1, h, seg, axis, cap) { const map = p => axis === 'x' ? [p[1], p[0], p[2]] : axis === 'z' ? [p[0], p[2], p[1]] : p, C = [cx, cy, cz];
  const sl = (r0 - r1) / h, wraps = Math.max(1, Math.round(r0 * 6.28 / UVS));
  for (let i = 0; i < seg; i++) { const a0 = i / seg * 2 * Math.PI, a1 = (i + 1) / seg * 2 * Math.PI, pts = [[a0, 0], [a1, 0], [a1, 1], [a0, 0], [a1, 1], [a0, 1]];
    for (const [a, t] of pts) { const r = t ? r1 : r0, p = [Math.cos(a) * r, t * h, Math.sin(a) * r], n = norm([Math.cos(a), sl, Math.sin(a)]); put(mat, add(C, map(p)), map(n), a / (2 * Math.PI) * wraps, t * h / UVS); }
    if (cap && r1 > 0) for (const p of [[0, h, 0], [Math.cos(a1) * r1, h, Math.sin(a1) * r1], [Math.cos(a0) * r1, h, Math.sin(a0) * r1]]) put(cap === true ? mat : cap, add(C, map(p)), map([0, 1, 0]), p[0] / UVS, p[2] / UVS); } }
function beam(mat, a, b, t) { const d = norm(sub(b, a)), up = Math.abs(d[1]) > .95 ? [1, 0, 0] : [0, 1, 0], s = norm(cross(d, up)), u = norm(cross(s, d)), h = t / 2;
  for (const [e, f] of [[s, u], [u, mul(s, -1)], [mul(s, -1), mul(u, -1)], [mul(u, -1), s]]) { const o = mul(e, h), w = mul(f, h);
    quad(mat, add(add(a, o), w), add(add(b, o), w), sub(add(b, o), w), sub(add(a, o), w), [0, 0, len(sub(b, a)) / UVS, t / UVS], e); } }
function gable(mat, wall, x0, x1, yE, yR, z0, z1, ov) { const zm = (z0 + z1) / 2;
  quad(mat, [x0 - ov, yE - 3, z1 + ov], [x1 + ov, yE - 3, z1 + ov], [x1 + ov, yR, zm], [x0 - ov, yR, zm]); quad(mat, [x1 + ov, yE - 3, z0 - ov], [x0 - ov, yE - 3, z0 - ov], [x0 - ov, yR, zm], [x1 + ov, yR, zm]);
  tri(wall, [x1, yE, z1], [x1, yE, z0], [x1, yR, zm]); tri(wall, [x0, yE, z0], [x0, yE, z1], [x0, yR, zm]); }
function windowAt(x, y, z, w, h, glow) { EMIS = glow; quad('window', [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], [0, 0, 1, 1]); EMIS = 0;
  tint(.5, .36, .28, () => { box('siding', x - w / 2 - 2, y - 3, z, x + w / 2 + 2, y - 1, z + 2.5); box('siding', x - w / 2 - 2, y + h, z, x + w / 2 + 2, y + h + 2.5, z + 2); }); }
function fence(x0, z0, x1, z1, h) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 34)); tint(.82, .74, .66, () => {
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, k = (i * 37 % 5) - 2; box('siding', x - 2.4, 0, z - 2.4, x + 2.4, h + k, z + 2.4); }
  beam('deck', [x0, h * .78, z0], [x1, h * .74, z1], 3.6); beam('deck', [x0, h * .42, z0], [x1, h * .45, z1], 3.6); }); }
function saguaro(x, z, h, s) { tint(.9, 1, .9, () => { cyl('cactus', x, 0, z, 6.5, 6, h, 10); cyl('cactus', x, h, z, 6, 2.5, 5, 10, 'y', true);
  if (s !== 0) { const sg = s < 0 ? -1 : 1, ah = h * .42, d = 13; beam('cactus', [x, ah, z], [x + d * sg, ah, z], 8); cyl('cactus', x + d * sg, ah - 3, z, 4.6, 4.2, h * .34, 8); cyl('cactus', x + d * sg, ah - 3 + h * .34, z, 4.2, 1.8, 4, 8, 'y', true); }
  if (s === 2) { const ah = h * .58; beam('cactus', [x, ah, z], [x - 11, ah, z], 7); cyl('cactus', x - 11, ah - 3, z, 4.2, 3.8, h * .24, 8); cyl('cactus', x - 11, ah - 3 + h * .24, z, 3.8, 1.6, 4, 8, 'y', true); } }); }
function barrel(x, z, s) { s = s || 1; tint(.82, .62, .5, () => { cyl('siding', x, 0, z, 7 * s, 8.4 * s, 9 * s, 12); cyl('siding', x, 9 * s, z, 8.4 * s, 7 * s, 9 * s, 12, 'y', 'deck'); });
  tint(.5, .5, .52, () => { cyl('metal', x, 3.5 * s, z, 7.9 * s, 8.1 * s, 1.6 * s, 12); cyl('metal', x, 13 * s, z, 8.1 * s, 7.9 * s, 1.6 * s, 12); }); }
function crate(x, z, s, rot) { at(x, 0, z, rot || 0, () => { tint(.9, .78, .62, () => box('deck', -s / 2, 0, -s / 2, s / 2, s, s / 2)); tint(.6, .48, .38, () => { for (const e of [-1, 1]) box('siding', e * s / 2 - 1, 0, s / 2, e * s / 2 + 1, s, s / 2 + 1.2); box('siding', -s / 2, s - 2, s / 2, s / 2, s, s / 2 + 1.2); box('siding', -s / 2, 0, s / 2, s / 2, 2, s / 2 + 1.2); }); }); }
function lampPost(x, z, h) { tint(.5, .4, .34, () => { box('siding', x - 2, 0, z - 2, x + 2, h, z + 2); beam('siding', [x, h - 3, z], [x + 12, h - 3, z], 2.5); });
  tint(.3, .28, .28, () => box('metal', x + 8, h - 15, z - 3, x + 14, h - 13.5, z + 3)); EMIS = 3.2; tint(1, .72, .34, () => box('plain', x + 9, h - 13.5, z - 2, x + 13, h - 6, z + 2)); EMIS = 0;
  tint(.3, .28, .28, () => cyl('metal', x + 11, h - 6, z, 4, 0, 3, 6)); return [x + 11, h - 10, z]; }
const LAMPS = []; // x, y, z, radius, r, g, b
const R = rng(71);

function build() {
  // --- the bluff the yard stands on ---
  quad('ground', [-2600, 0, 760], [2600, 0, 760], [2600, 0, -400], [-2600, 0, -400], [-2600 / 150, 760 / 150, 2600 / 150, -400 / 150]);
  UVS = 120; tint(.92, .8, .74, () => quad('rock', [2600, -500, -400], [-2600, -500, -400], [-2600, 0, -400], [2600, 0, -400]));
  for (let i = 0; i < 46; i++) { const x = -1250 + i * 55 + R() * 30, s = 10 + R() * 26, k = .7 + R() * .3, zz = -396 + R() * 22, ro = R() * 3, hh = s * (.5 + R() * .5); tint(k, k * .94, k * .9, () => at(x, -4, zz, ro, () => box('rock', -s, 0, -s * .7, s, hh, s * .7))); }
  for (let i = 0; i < 70; i++) { const x = -700 + R() * 1400, z = -385 + R() * 30, s = 5 + R() * 6; tint(.8, .66, .4, () => cyl('canvas', x, 0, z, s * 1.4, 0, s * 1.1, 6)); }
  UVS = 96;

  // --- the rail line along the second row ---
  const rz = tileZ(1);
  tint(.9, .84, .8, () => quad('gravel', [-1400, .35, rz + 19], [1400, .35, rz + 19], [1400, .35, rz - 19], [-1400, .35, rz - 19]));
  tint(.62, .5, .42, () => { for (let x = -1396; x < 1400; x += 13) box('deck', x, .3, rz - 14, x + 6, 1.9, rz + 14); });
  tint(.82, .8, .82, () => { for (const o of [-8.5, 8.5]) box('rail', -1400, 1.9, rz + o - 1.1, 1400, 4.3, rz + o + 1.1); });

  // --- saloon ---
  { const x0 = -338, x1 = -118, z0 = -360, z1 = -262, h = 122;
    tint(.98, .8, .68, () => box('siding', x0, 0, z0, x1, h, z1, 'shingle'));
    tint(1.06, .84, .7, () => { box('siding', x0 - 4, h - 6, z1, x1 + 4, h + 22, z1 + 4); box('siding', x0 + 62, h + 22, z1, x1 - 62, h + 38, z1 + 4); box('siding', x0 + 88, h + 38, z1, x1 - 88, h + 44, z1 + 4); });
    tint(.52, .3, .24, () => { box('siding', x0 - 6, h + 22, z1 - 1, x0 + 62, h + 25, z1 + 6); box('siding', x1 - 62, h + 22, z1 - 1, x1 + 6, h + 25, z1 + 6); box('siding', x0 + 60, h + 44, z1 - 1, x1 - 60, h + 47, z1 + 6); box('deck', x0 + 70, h + 2, z1 + 4, x1 - 70, h + 18, z1 + 5.5); });
    tint(.86, .74, .64, () => box('deck', x0 - 8, 0, z1, x1 + 8, 7, z1 + 44));
    tint(.8, .66, .56, () => box('deck', x0 - 8, 62, z1, x1 + 8, 66, z1 + 42));
    tint(.62, .34, .26, () => { for (let i = 0; i <= 5; i++) { const x = x0 - 4 + (x1 - x0 + 8) * i / 5; box('siding', x - 2.4, 7, z1 + 37, x + 2.4, 62, z1 + 41.8); box('siding', x - 2, 66, z1 + 37.5, x + 2, 114, z1 + 41.5); }
      beam('deck', [x0 - 8, 84, z1 + 40], [x1 + 8, 84, z1 + 40], 3.2); for (let x = x0 - 2; x < x1 + 6; x += 7.5) box('siding', x, 66, z1 + 39.2, x + 1.8, 83, z1 + 40.8); });
    tint(.84, .58, .5, () => quad('shingle', [x0 - 12, 106, z1 + 48], [x1 + 12, 106, z1 + 48], [x1 + 12, 122, z1 + 2], [x0 - 12, 122, z1 + 2]));
    for (const x of [-304, -262, -194, -152]) { windowAt(x, 22, z1 + .6, 24, 30, 2.6); windowAt(x, 78, z1 + .6, 22, 28, 2.2); }
    tint(.36, .2, .16, () => box('siding', -243, 7, z1, -213, 50, z1 + 1.2)); EMIS = 2.2; tint(1, .66, .3, () => quad('plain', [-240, 30, z1 + 1.4], [-216, 30, z1 + 1.4], [-216, 48, z1 + 1.4], [-240, 48, z1 + 1.4])); EMIS = 0;
    tint(.78, .46, .34, () => { box('deck', -241, 14, z1 + 2, -229, 32, z1 + 3.5); box('deck', -227, 14, z1 + 2, -215, 32, z1 + 3.5); });
    windowAt(-228, 78, z1 + .6, 20, 30, 2.2);
    tint(.8, .7, .6, () => { for (let i = 0; i < 3; i++) box('deck', -246 - i * 4, 0, z1 + 44, -210 + i * 4, 7 - i * 2.3, z1 + 49 + i * 5); });
    LAMPS.push([-292, 46, z1 + 30, 150, 1, .6, .26], [-160, 46, z1 + 30, 150, 1, .6, .26], [-228, 38, z1 + 52, 120, 1, .66, .3]);
    barrel(-322, z1 + 58); barrel(-306, z1 + 62, .9); barrel(-134, z1 + 58); crate(-100, z1 + 40, 20, .2);
    tint(.96, .76, .62, () => box('siding', x1, 0, z0 + 14, x1 + 92, 52, z1 - 10));
    tint(.8, .56, .5, () => quad('shingle', [x1 - 2, 50, z1 - 2], [x1 + 98, 44, z1 - 2], [x1 + 98, 60, z0 + 10], [x1 - 2, 70, z0 + 10]));
    tint(.2, .13, .12, () => { box('plain', x1 + 14, 0, z1 - 10, x1 + 40, 36, z1 - 9); box('plain', x1 + 52, 0, z1 - 10, x1 + 78, 36, z1 - 9); }); }

  // --- loading trestle, telegraph line ---
  tint(.7, .56, .48, () => { box('deck', -6, 40, -352, 196, 45, -316);
    for (let x = 0; x <= 190; x += 38) { box('siding', x - 3, 0, -322, x + 3, 40, -316); box('siding', x - 3, 0, -352, x + 3, 40, -346); if (x < 190) { beam('siding', [x, 4, -319], [x + 38, 38, -319], 2.6); beam('siding', [x + 38, 4, -319], [x, 38, -319], 2.6); } }
    beam('deck', [-6, 58, -317], [196, 58, -317], 2.6); for (let x = -6; x <= 196; x += 25.25) box('siding', x - 1.4, 45, -318.4, x + 1.4, 58, -315.6); });
  const poles = [[-52, -290], [214, -286], [520, -292]];
  tint(.5, .4, .36, () => { for (const [x, z] of poles) { cyl('siding', x, 0, z, 3.2, 2.4, 150, 8); box('siding', x - 20, 134, z - 1.6, x + 20, 138, z + 1.6); box('siding', x - 14, 120, z - 1.6, x + 14, 123.5, z + 1.6); } });
  tint(.12, .1, .12, () => { const wire = (a, b, sag) => { let p = a; for (let i = 1; i <= 10; i++) { const t = i / 10, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t]; beam('plain', p, q, .9); p = q; } };
    for (const o of [-18, 18]) { wire([poles[0][0] + o, 139, poles[0][1]], [poles[1][0] + o, 139, poles[1][1]], 26); wire([poles[1][0] + o, 139, poles[1][1]], [poles[2][0] + o, 139, poles[2][1]], 28); wire([-170 + o, 150, -264], [poles[0][0] + o, 139, poles[0][1]], 18); } });

  // --- water tower ---
  { const x = 268, z = -318;
    tint(.62, .48, .42, () => { for (const [dx, dz] of [[-30, -30], [30, -30], [-30, 30], [30, 30]]) beam('siding', [x + dx * 1.18, 0, z + dz * 1.18], [x + dx, 96, z + dz], 5.5);
      for (const y of [0, 48]) for (const [a, b] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[-1, -1], [-1, 1]], [[1, -1], [-1, -1]]]) { const k0 = 1.18 - y / 96 * .18, k1 = 1.18 - (y + 46) / 96 * .18;
        beam('siding', [x + a[0] * 30 * k0, y + 2, z + a[1] * 30 * k0], [x + b[0] * 30 * k1, y + 46, z + b[1] * 30 * k1], 2.8); beam('siding', [x + b[0] * 30 * k0, y + 2, z + b[1] * 30 * k0], [x + a[0] * 30 * k1, y + 46, z + a[1] * 30 * k1], 2.8);
        beam('siding', [x + a[0] * 30 * k1, y + 46, z + a[1] * 30 * k1], [x + b[0] * 30 * k1, y + 46, z + b[1] * 30 * k1], 3.2); }
      box('deck', x - 46, 96, z - 46, x + 46, 100, z + 46); });
    tint(.92, .7, .56, () => cyl('siding', x, 100, z, 40, 42, 66, 20));
    tint(.4, .38, .4, () => { for (const y of [108, 132, 156]) cyl('metal', x, y, z, 41.6, 42.4, 2.6, 20); });
    tint(.78, .56, .5, () => cyl('shingle', x, 166, z, 49, 0, 30, 20)); tint(.4, .38, .4, () => { cyl('metal', x, 194, z, 2, 2, 12, 6); beam('metal', [x + 42, 120, z + 10], [x + 70, 96, z + 30], 3); }); }

  // --- depot ---
  { const x0 = 352, x1 = 540, z0 = -372, z1 = -276;
    tint(.82, .74, .66, () => box('deck', x0 - 16, 0, z1 - 2, x1 + 16, 12, z1 + 36));
    tint(.94, .7, .56, () => box('siding', x0, 0, z0, x1, 70, z1));
    tint(.86, .6, .54, () => gable('shingle', 'siding', x0, x1, 70, 108, z0, z1, 12));
    tint(.6, .34, .28, () => { for (let x = x0 - 8; x <= x1 + 8; x += 51) box('siding', x - 2.2, 12, z1 + 28, x + 2.2, 64, z1 + 32); });
    tint(.84, .58, .52, () => quad('shingle', [x0 - 14, 60, z1 + 38], [x1 + 14, 60, z1 + 38], [x1 + 14, 70, z1 + 1], [x0 - 14, 70, z1 + 1]));
    windowAt(x0 + 30, 28, z1 + .6, 24, 26, 2.6); windowAt(x1 - 30, 28, z1 + .6, 24, 26, 2.2);
    tint(.6, .3, .24, () => { box('deck', x0 + 62, 12, z1, x0 + 122, 58, z1 + 1.6); beam('siding', [x0 + 63, 13, z1 + 2], [x0 + 121, 57, z1 + 2], 2.6); beam('siding', [x0 + 121, 13, z1 + 2], [x0 + 63, 57, z1 + 2], 2.6); });
    tint(.5, .32, .3, () => box('rock', x1 - 50, 96, z0 + 30, x1 - 34, 124, z0 + 46)); LAMPS.push([x0 + 46, 44, z1 + 34, 150, 1, .62, .28]);
    crate(x0 - 2, z1 + 22, 18, .1); barrel(x1 + 4, z1 + 20); }

  // --- covered wagon, hay, fences, lamps ---
  at(402, 0, -196, .16, () => { tint(.72, .5, .4, () => { box('deck', -30, 15, -13, 30, 27, 13); beam('siding', [-30, 17, 0], [-58, 9, 0], 2.6); });
    tint(1, .97, .92, () => cyl('canvas', -29, 27, 0, 15, 15, 58, 14, 'x'));
    tint(.5, .36, .3, () => { for (const [wx, wz] of [[-19, 14], [19, 14], [-19, -17], [19, -17]]) { cyl('siding', wx, 12, wz, 12, 12, 2.6, 14, 'z', true); cyl('metal', wx, 12, wz - .4, 3, 3, 3.6, 8, 'z', true); } }); });
  tint(.98, .86, .5, () => { at(470, 0, -214, .3, () => box('canvas', -15, 0, -9, 15, 15, 9)); at(480, 0, -190, -.2, () => box('canvas', -15, 0, -9, 15, 15, 9)); at(474, 15, -204, .1, () => box('canvas', -15, 0, -9, 15, 15, 9)); });
  fence(-96, -232, 12, -226, 32); fence(52, -238, 150, -244, 32); fence(-520, -204, -372, -214, 30);
  LAMPS.push([...lampPost(-286, -152, 62), 170, 1, .64, .3], [...lampPost(272, -160, 62), 170, 1, .64, .3]);
  barrel(-248, -168); crate(300, -168, 16, .4);
  saguaro(-442, -292, 92, 2); saguaro(-404, -238, 58, 1); saguaro(606, -250, 84, 2); saguaro(-600, -150, 70, -1); saguaro(640, -120, 62, 1); saguaro(170, -372, 64, 2);
  for (let i = 0; i < 46; i++) { const x = -760 + R() * 1520, z = -250 + R() * 560, s = 3 + R() * 5, k = .74 + R() * .2; if (Math.abs(x) < 250 && Math.abs(z) < 150) continue; tint(k * 1.1, k * .86, k * .5, () => { cyl('canvas', x, 0, z, s * 1.3, 0, s * .9, 6); cyl('canvas', x + s * .8, 0, z + s * .4, s * .8, 0, s * 1.3, 5); }); }
  for (let i = 0; i < 26; i++) { const x = -760 + R() * 1520, z = -240 + R() * 520, s = 3 + R() * 7, k = .8 + R() * .25, ro = R() * 3; if (Math.abs(x) < 250 && Math.abs(z) < 150) continue; tint(k, k * .95, k * .9, () => at(x, -1, z, ro, () => box('rock', -s, 0, -s * .8, s, s * .7, s * .8))); }

  // --- things on the battlefield: cover, powder, the ore cart waiting on the rail ---
  { const cover = (c, r) => { const x = tileX(c) + 15, z = tileZ(r); at(x, 0, z, 0, () => { tint(.96, .78, .62, () => box('siding', -3, 0, -22, 3, 27, 22, 'deck'));
      tint(.56, .4, .32, () => { box('deck', 3, 4, -23, 4.6, 8, 23); box('deck', 3, 17, -23, 4.6, 21, 23); box('siding', -5, 0, -24, 5, 30, -21); box('siding', -5, 0, 21, 5, 31, 24); });
      tint(.86, .7, .5, () => { box('canvas', 5, 0, -20, 14, 7, -4); box('canvas', 5, 0, 2, 14, 7, 18); box('canvas', 5, 7, -10, 13, 13, 8); }); }); };
    cover(3, 3); cover(3, 0);
    const iron = (c, r) => { const x = tileX(c) - 15, z = tileZ(r); tint(.62, .6, .64, () => box('metal', x - 2.5, 0, z - 22, x + 2.5, 30, z + 22)); tint(.4, .38, .4, () => { box('metal', x - 4, 0, z - 24, x + 4, 5, z + 24); beam('metal', [x + 3, 22, z], [x + 16, 0, z], 3); }); };
    iron(5, 2);
    const keg = (c, r) => { const x = tileX(c), z = tileZ(r); barrel(x - 6, z - 4, .95); barrel(x + 9, z + 6, .8); tint(.9, .22, .16, () => { cyl('plain', x - 6, 8, z - 4, 8.2, 8.4, 3.4, 12); cyl('plain', x + 9, 6.6, z + 6, 6.9, 7, 2.8, 12); }); };
    keg(4, 3); keg(6, 0);
    at(tileX(7) + 92, 0, rz, 0, () => { tint(.5, .46, .48, () => { box('metal', -22, 9, -13, 22, 13, 13); quad('metal', [-24, 34, 15], [24, 34, 15], [20, 13, 12], [-20, 13, 12], null, [0, .2, 1]); quad('metal', [24, 34, -15], [-24, 34, -15], [-20, 13, -12], [20, 13, -12], null, [0, .2, -1]);
        quad('metal', [24, 34, 15], [24, 34, -15], [20, 13, -12], [20, 13, 12], null, [1, .2, 0]); quad('metal', [-24, 34, -15], [-24, 34, 15], [-20, 13, 12], [-20, 13, -12], null, [-1, .2, 0]);
        for (const [wx, wz] of [[-13, 9.6], [13, 9.6], [-13, -9.6], [13, -9.6]]) cyl('metal', wx, 8.6, wz - 1, 6.4, 6.4, 2, 12, 'z', true); });
      tint(.5, .26, .2, () => { quad('rock', [-21, 31, 12], [21, 31, 12], [21, 31, -12], [-21, 31, -12]); cyl('rock', 0, 31, 0, 15, 2, 9, 7); }); EMIS = 2.4; tint(1, .42, .14, () => { cyl('plain', 6, 34, 4, 3.4, 0, 6, 5); cyl('plain', -8, 33, -3, 3, 0, 5, 5); }); EMIS = 0; });
    LAMPS.push([tileX(7) + 92, 40, rz, 70, 1, .42, .16]); }

  // --- close to the camera: soft, out-of-focus edge dressing ---
  fence(196, 268, 330, 250, 32); fence(330, 250, 420, 300, 32); saguaro(-306, 246, 76, 2); barrel(-262, 262, 1.1); crate(-236, 284, 20, .5); crate(250, 300, 18, .2);
  at(-214, 0, 270, 0, () => tint(.5, .36, .3, () => { cyl('siding', 0, 14, 0, 14, 14, 2.6, 16, 'z', true); cyl('metal', 0, 14, -.4, 3.4, 3.4, 3.6, 8, 'z', true); }));
  for (let i = 0; i < 16; i++) { const x = (i < 8 ? -330 : 190) + R() * 150, z = 236 + R() * 90, s = 5 + R() * 7, k = .8 + R() * .2; tint(k * 1.1, k * .86, k * .5, () => { cyl('canvas', x, 0, z, s * 1.4, 0, s, 6); cyl('canvas', x + s * .8, 0, z + s * .4, s * .8, 0, s * 1.5, 5); }); }
}
build();

/* ---------- GL helpers ---------- */
function prog(vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('shader: ' + gl.getShaderInfoLog(sh) + ' IN ' + s.slice(0, 120)); gl.attachShader(p, sh); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error('link: ' + gl.getProgramInfoLog(p)); const u = {}; p.u = n => u[n] !== undefined ? u[n] : (u[n] = gl.getUniformLocation(p, n)); return p; }
function texParams(list) { for (const [k, v] of list) gl.texParameteri(gl.TEXTURE_2D, k, v); }
function target(w, h, depth) { const fb = gl.createFramebuffer(), tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  if (FLOAT) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  texParams([[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); let dtex = null;
  if (depth) { dtex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dtex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    texParams([[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, dtex, 0); }
  return { fb, tex, dtex, w, h }; }
const SM = 2048, shadowT = (() => { const fb = gl.createFramebuffer(), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  texParams([[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { fb, tex: t }; })();

const MATS = { ground: { tex: 'dirt', ground: 1, bump: .4 }, rock: { tex: 'rock', bump: 1.2 }, siding: { tex: 'siding', bump: 1 }, deck: { tex: 'deck', bump: 1 }, shingle: { tex: 'shingle', bump: 1.2 }, metal: { tex: 'metal', spec: .5, bump: .6 },
  rail: { tex: 'metal', spec: 1.6 }, gravel: { tex: 'gravel', bump: 1.2 }, canvas: { tex: 'canvas', bump: .5 }, cactus: { tex: 'cactus', bump: .6 }, window: { tex: 'window' }, plain: { tex: 'plain' } };
const VAOS = {}; let triCount = 0;
for (const m in meshes) { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(meshes[m]), gl.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 3, 32], [4, 1, 44]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 48, o); });
  VAOS[m] = { vao, n: meshes[m].length / 12 }; triCount += meshes[m].length / 36; }
const quadVAO = (() => { const v = gl.createVertexArray(); gl.bindVertexArray(v); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return v; })();

/* ---------- shaders ---------- */
const LIGHT = `
uniform sampler2DShadow uShadow; uniform vec3 uSun,uSunCol,uAmbSky,uAmbGnd,uFogCol; uniform float uShadowOn,uFogAmt,uLampAmt,uTime;
uniform vec4 uL[10]; uniform vec3 uLc[10]; uniform int uNL;
float shadowAt(vec4 s,float bias){ if(uShadowOn<.5) return 1.; vec3 p=s.xyz/s.w*.5+.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.) return 1.; float a=0.; float t=1./${SM}.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++) a+=texture(uShadow,vec3(p.xy+vec2(x,y)*t*1.4,p.z-bias)); return a/9.; }
vec3 lamps(vec3 w,vec3 n,float wrap){ vec3 c=vec3(0.); for(int i=0;i<10;i++){ if(i>=uNL) break; vec3 d=uL[i].xyz-w; float r=length(d); float f=max(0.,1.-r/uL[i].w); f=f*f;
  float k=mix(max(dot(n,d/r),0.),1.,wrap); float fl=.9+.1*sin(uTime*9.+float(i)*2.3)*sin(uTime*5.3+float(i)); c+=uLc[i]*f*k*fl; } return c*uLampAmt; }`;
const VS_MESH = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aUV; layout(location=3) in vec3 aT; layout(location=4) in float aE;
uniform mat4 uVP,uSVP; out vec3 vW,vN,vT; out vec2 vUV; out float vE; out vec4 vS;
void main(){ vW=aP; vN=aN; vUV=aUV; vT=aT; vE=aE; vS=uSVP*vec4(aP,1.); gl_Position=uVP*vec4(aP,1.); }`;
const FS_DEPTH = `out vec4 o; void main(){ o=vec4(1.); }`;
const FS_MESH = `in vec3 vW,vN,vT; in vec2 vUV; in float vE; in vec4 vS; out vec4 o;
uniform sampler2D uTex; uniform vec3 uCam; uniform float uGround,uSpec,uBump,uGrid,uFlat,uEmis; uniform vec4 uTiles[12]; uniform int uNT;` + LIGHT + `
void main(){ vec3 alb=texture(uTex,vUV).rgb*vT; vec3 n=normalize(vN); vec3 glow=vec3(0.); float ga=0.;
  if(uBump>0.&&uFlat<.5){ float h=dot(texture(uTex,vUV).rgb,vec3(.4)); vec3 dx=dFdx(vW),dy=dFdy(vW); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(dy,n),r2=cross(n,dx); float det=dot(dx,r1);
    if(abs(det)>1e-6){ vec3 g=(hx*r1+hy*r2)/det; n=normalize(n-clamp(g*uBump*6.,-1.2,1.2)); } }
  if(uGround>.5){ float big=texture(uTex,vUV*.137).r; alb*=.72+.62*big; float ax=abs(vW.x)-${GAP}.; float lx=ax/${TS}.; float lz=vW.z/${TD}.+2.;
    if(ax>=0.&&lx<4.&&lz>=0.&&lz<4.){ float col=vW.x<0.?3.-floor(lx):4.+floor(lx); float row=floor(lz); vec2 f=vec2(fract(lx),fract(lz)); vec2 e=min(f,1.-f)*vec2(${TS}.,${TD}.); float edge=min(e.x,e.y);
      alb=alb*1.1+.012; float line=1.-smoothstep(.5,1.5,edge); float corner=line*step(max(e.x,e.y),10.);
      float gm=uGrid>1.5?line*.4:uGrid>.5?corner*.55:0.; alb=mix(alb,vec3(1.,.9,.72),gm);
      for(int i=0;i<12;i++){ if(i>=uNT) break; vec4 t=uTiles[i]; if(abs(t.x-col)<.5&&abs(t.y-row)<.5){
        if(t.z<1.5){ glow=vec3(.3,.82,.95); ga=max(ga,.13+.75*(1.-smoothstep(1.6,2.8,edge))); }
        else if(t.z<2.5){ glow=vec3(1.,.26,.14); float st=step(.5,fract((f.x*${TS}.+f.y*${TD}.)/18.+uTime*.5)); ga=max(ga,(.16+.2*st)*(.75+.25*sin(uTime*4.))+.85*(1.-smoothstep(1.8,3.2,edge))); }
        else { glow=vec3(1.,.86,.42); ga=max(ga,(1.-smoothstep(2.2,3.6,edge))*step(max(e.x,e.y),15.)); } } } } }
  vec3 col;
  if(uFlat>.5){ col=alb*(.8+.2*n.y)+alb*vE*.3; }
  else { float ndl=max(dot(n,uSun),0.); float sh=shadowAt(vS,.0016+.004*(1.-ndl)); vec3 amb=mix(uAmbGnd,uAmbSky,n.y*.5+.5);
    col=alb*(amb+uSunCol*ndl*sh+lamps(vW,n,.15));
    if(uSpec>0.){ vec3 v=normalize(uCam-vW); vec3 hv=normalize(v+uSun); col+=uSunCol*pow(max(dot(n,hv),0.),40.)*uSpec*sh; col+=lamps(vW,reflect(-v,n),0.)*uSpec*.35; }
    col+=alb*vE*uEmis; float f=clamp((-vW.z-140.)/900.,0.,1.); col=mix(col,uFogCol,f*uFogAmt*.62*exp(-max(vW.y,0.)*.0016)); }
  col=mix(col,glow*1.25,ga);
  o=vec4(col,1.); }`;
const VS_SPR = `layout(location=0) in vec2 aC; uniform mat4 uVP,uSVP; uniform vec3 uPos,uRight,uSun; uniform vec4 uSize,uRect; uniform float uFlip;
out vec2 vPix; out vec3 vW; out vec4 vS;
void main(){ vec3 w=uPos+uRight*((aC.x-uSize.z)*uSize.x)+vec3(0.,aC.y*uSize.y*uSize.w,0.); float tx=uFlip>.5?1.-aC.x:aC.x; vPix=vec2(mix(uRect.x,uRect.z,tx),mix(uRect.w,uRect.y,aC.y));
  vW=w; vS=uSVP*vec4(uPos+vec3(0.,uSize.y*.45,0.)+uSun*16.,1.); gl_Position=uVP*vec4(w,1.); }`;
const SPR_TEX = `uniform sampler2D uTex; uniform vec2 uTexSize; uniform vec4 uRect;
vec4 texAA(vec2 pix){ vec2 seam=floor(pix+.5); vec2 d=max(fwidth(pix),vec2(1e-4)); vec2 q=seam+clamp((pix-seam)/d,-.5,.5); q=clamp(q,uRect.xy+.5,uRect.zw-.5); return texture(uTex,q/uTexSize); }
float alphaAt(vec2 pix){ if(pix.x<uRect.x||pix.x>uRect.z||pix.y<uRect.y||pix.y>uRect.w) return 0.; return texture(uTex,(floor(pix)+.5)/uTexSize).a; }`;
const FS_SPR_DEPTH = `in vec2 vPix; in vec3 vW; in vec4 vS; out vec4 o;` + SPR_TEX + `void main(){ if(texAA(vPix).a<.5) discard; o=vec4(1.); }`;
const FS_SPR = `in vec2 vPix; in vec3 vW; in vec4 vS; out vec4 o; uniform float uFlat,uFlip,uRim; uniform vec2 uSunScr;` + SPR_TEX + LIGHT + `
void main(){ vec4 t=texAA(vPix); if(t.a<.5) discard; vec3 c=t.rgb/t.a;
  if(uFlat<.5){ float sh=shadowAt(vS,.003); vec3 l=mix(uAmbGnd,uAmbSky,.62)+uSunCol*(.5*sh)+lamps(vW,vec3(0.,0.,1.),.85)*.5;
    vec3 lit=c*mix(vec3(1.),l,.5);
    vec2 dir=vec2(uSunScr.x*(uFlip>.5?-1.:1.),-uSunScr.y); float rim=1.-alphaAt(vPix+dir*1.6); float rim2=1.-alphaAt(vPix+dir*.8);
    lit+=uSunCol*(rim*.34+rim2*.2)*uRim*(.35+.65*sh)*(.5+c);
    c=lit; }
  o=vec4(c,1.); }`;
const VS_PART = `layout(location=0) in vec3 aP; layout(location=1) in vec4 aD; layout(location=2) in vec3 aC; uniform mat4 uVP; uniform float uTime,uPx; out vec3 vC; out float vK;
void main(){ vec3 p=aP; float ph=aD.y; if(aD.z>.01){ p.x+=sin(uTime*.21+ph)*26.+uTime*4.*aD.z; p.x=mod(p.x+700.,1400.)-700.; p.y+=sin(uTime*.33+ph*1.7)*9.; p.z+=cos(uTime*.17+ph)*18.; }
  gl_Position=uVP*vec4(p,1.); gl_PointSize=aD.x*uPx/gl_Position.w; vC=aC*(aD.z>.01?.55+.45*sin(uTime*.8+ph*3.):1.); vK=aD.w; }`;
const FS_PART = `in vec3 vC; in float vK; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float a=vK>.5?exp(-r*r*5.)*.5+exp(-r*r*40.)*.3:smoothstep(1.,.2,r); o=vec4(vC*a,1.); }`;
const VS_FS = `out vec2 vUV; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); vUV=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const FS_SKY = `in vec2 vUV; out vec4 o; uniform float uAsp,uHor,uAz0,uTime,uStars,uFlat; uniform vec2 uSunP; uniform vec3 uZen,uMid,uHorC,uDisc,uCloudA,uCloudB,uMesaA,uMesaB,uFogCol;
float h1(float x){ return fract(sin(x*127.1)*43758.5453); } float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.03+7.1; a*=.5; } return s; }
float mesa(float a,float seed,float amp){ float n=n1(a*1.7+seed); float m=smoothstep(.42,.5,n)*amp*(.7+.3*n1(a*.6+seed*3.)); m+=smoothstep(.62,.66,n1(a*5.+seed*2.))*amp*.45*step(.2,n); return m+n1(a*9.+seed)*amp*.07+n1(a*31.+seed)*amp*.03; }
void main(){ vec2 ndc=vUV*2.-1.; float el=(ndc.y-uHor)*.62; float az=ndc.x*uAsp*.42;
  vec3 col=mix(uHorC,uMid,smoothstep(0.,.2,el)); col=mix(col,uZen,smoothstep(.14,.62,el));
  vec2 sd=vec2(az-uSunP.x,el-uSunP.y); float r=length(sd);
  col+=uDisc*(exp(-r*5.)*.5+exp(-r*16.)*.6)*(1.-uFlat*.6);
  float st=step(.9985,h2(floor(vUV*vec2(900.*uAsp,900.))))*uStars*smoothstep(.05,.3,el); col+=vec3(st);
  col=mix(col,uDisc*3.2,smoothstep(.062,.056,r));
  vec2 cp=vec2((az+uAz0*.3)*2.2+uTime*.006,el*9.); float cl=fbm(cp+vec2(0.,fbm(cp*.5)*1.5)); float dens=smoothstep(.5,.72,cl)*smoothstep(.02,.16,el);
  float lit=smoothstep(.9,.0,r)*.75+.25; vec3 cc=mix(uCloudA,uCloudB,lit*smoothstep(.45,.85,cl+(.3-el)*.4)); col=mix(col,cc,dens*.9);
  float a1=az+uAz0*.5,a2=az+uAz0*.8; float m1=mesa(a1,3.,.2)+.02, m2=mesa(a2,11.,.12)+.01;
  if(el<m1){ float k=(m1-el)/.2; vec3 mc=mix(uMesaA,uFogCol,.3+.25*clamp(k,0.,1.)); mc+=uDisc*.2*smoothstep(.012,0.,m1-el)*smoothstep(.9,.1,abs(sd.x)); mc*=.94+.06*step(.5,fract(el*90.+n1(a1*8.))); col=mc; }
  if(el<m2){ float k=(m2-el)/.12; vec3 mc=mix(uMesaB,uFogCol,.08+.3*clamp(k,0.,1.)); mc+=uDisc*.3*smoothstep(.008,0.,m2-el)*smoothstep(.8,.1,abs(sd.x)); mc*=.9+.1*step(.5,fract(el*120.+n1(a2*9.)*2.)); col=mc; }
  if(el<0.) col=mix(uFogCol,uMesaB,clamp(-el*4.,0.,.5));
  o=vec4(col,1.); }`;
const FS_DOF = `in vec2 vUV; out vec4 o; uniform sampler2D uC,uD; uniform vec2 uPx; uniform float uNear,uFar,uFocus,uMax,uOn;
float lin(float d){ float z=d*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
float coc(float d){ if(d>=.99999) return 1.; float z=lin(d)-uFocus; return z>0.?clamp((z-175.)/520.,0.,1.)*.85:clamp((-z-175.)/230.,0.,1.); }
void main(){ vec3 c=texture(uC,vUV).rgb; if(uOn<.5){ o=vec4(c,1.); return; } float c0=coc(texture(uD,vUV).r); if(c0<.02){ o=vec4(c,1.); return; }
  vec3 s=c; float w=1.; for(int i=0;i<28;i++){ float a=float(i)*2.39996; float rr=sqrt((float(i)+.5)/28.); vec2 q=vUV+vec2(cos(a),sin(a))*rr*c0*uMax*uPx; float ci=coc(texture(uD,q).r); float wi=smoothstep(0.,c0,ci+.04); s+=texture(uC,q).rgb*wi; w+=wi; }
  o=vec4(s/w,1.); }`;
const FS_BRIGHT = `in vec2 vUV; out vec4 o; uniform sampler2D uC; uniform float uTh; void main(){ vec3 c=min(texture(uC,vUV).rgb,vec3(6.)); float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(uTh,uTh+.5,l),1.); }`;
const FS_BLUR = `in vec2 vUV; out vec4 o; uniform sampler2D uC; uniform vec2 uDir; void main(){ vec3 s=texture(uC,vUV).rgb*.227; s+=(texture(uC,vUV+uDir*1.385).rgb+texture(uC,vUV-uDir*1.385).rgb)*.316; s+=(texture(uC,vUV+uDir*3.231).rgb+texture(uC,vUV-uDir*3.231).rgb)*.07; o=vec4(s,1.); }`;
const FS_SHAFT = `in vec2 vUV; out vec4 o; uniform sampler2D uC,uD; uniform vec2 uSunUV; uniform float uAsp;
void main(){ vec2 d=(uSunUV-vUV); vec3 s=vec3(0.); float dist=length(d*vec2(uAsp,1.)); vec2 st=d/36.*min(1.,.75/max(dist,.001));
  for(int i=0;i<36;i++){ vec2 q=vUV+st*float(i); float sky=step(.99999,texture(uD,q).r); vec3 c=min(texture(uC,q).rgb,vec3(4.)); float l=max(c.r,max(c.g,c.b)); s+=c*sky*smoothstep(.75,1.5,l)*(1.-float(i)/36.); }
  o=vec4(s/36.*smoothstep(1.3,.1,dist),1.); }`;
const FS_FINAL = `in vec2 vUV; out vec4 o; uniform sampler2D uC,uB,uB2,uS; uniform float uBloom,uShaft,uExp,uFlat; uniform vec3 uGradeLo,uGradeHi;
void main(){ vec3 c=texture(uC,vUV).rgb; if(uFlat<.5){ c+=(texture(uB,vUV).rgb*.55+texture(uB2,vUV).rgb*.75)*uBloom; c+=texture(uS,vUV).rgb*uShaft*2.2; c*=uExp;
    float l=dot(c,vec3(.3,.59,.11)); c*=mix(uGradeLo,uGradeHi,smoothstep(.05,.8,l)); c=mix(c,vec3(l),-.08);
    c=mix(c,1.-exp(-c*1.15),smoothstep(.55,1.3,c)); vec2 q=vUV-.5; c*=1.-dot(q,q)*.55; }
  o=vec4(c,1.); }`;
const pMesh = prog(VS_MESH, FS_MESH), pDepth = prog(VS_MESH, FS_DEPTH), pSpr = prog(VS_SPR, FS_SPR), pSprD = prog(VS_SPR, FS_SPR_DEPTH), pPart = prog(VS_PART, FS_PART),
  pSky = prog(VS_FS, FS_SKY), pDof = prog(VS_FS, FS_DOF), pBright = prog(VS_FS, FS_BRIGHT), pBlur = prog(VS_FS, FS_BLUR), pShaft = prog(VS_FS, FS_SHAFT), pFinal = prog(VS_FS, FS_FINAL);

/* ---------- sprites ---------- */
function sprTex(src) { const t = gl.createTexture(), o = { tex: t, w: 1, h: 1, ready: false }, im = new Image();
  im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    texParams([[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]); o.w = im.width; o.h = im.height; o.ready = true; };
  im.src = src; return o; }
const T_STAND = sprTex(A.standing), T_IDLE = sprTex(A.coltIdle), T_MECH = sprTex(A.longhorn);
const UNITS = [
  { name: 'Colt', t: T_IDLE, cell: [0, 64, 64, 64], ax: 32, fy: 60, c: 2, r: 1, hp: .82, side: 0, anim: 4, dur: 1380, sel: 1 },
  { name: 'Ruby', t: T_STAND, cell: [64, 0, 64, 64], ax: 32, fy: 60, c: 1, r: 3, hp: 1, side: 0 },
  { name: 'Gus', t: T_STAND, cell: [128, 0, 64, 64], ax: 32, fy: 60, c: 3, r: 3, hp: .64, side: 0, dx: -6 },
  { name: 'Mateo', t: T_STAND, cell: [192, 0, 64, 64], ax: 32, fy: 60, c: 3, r: 0, hp: .9, side: 0, dx: -6 },
  { name: 'Longhorn', t: T_MECH, cell: [0, 0, 128, 160], ax: 72, fy: 159, c: 0, r: 0, hp: 1, side: 0, scale: 1.31, mech: 1 },
  { name: 'Silas', t: T_STAND, cell: [256, 0, 64, 64], ax: 32, fy: 60, c: 7, r: 1, hp: 1, side: 1, flip: 1 },
  { name: 'Tinman', t: T_STAND, cell: [320, 0, 64, 64], ax: 32, fy: 60, c: 5, r: 2, hp: .7, side: 1, flip: 1, dx: 8 },
  { name: 'Dust Devil', t: T_STAND, cell: [384, 0, 64, 64], ax: 32, fy: 60, c: 4, r: 0, hp: .45, side: 1, flip: 1 },
  { name: 'Dust Devil', t: T_STAND, cell: [384, 0, 64, 64], ax: 32, fy: 60, c: 6, r: 3, hp: 1, side: 1, flip: 1 }];
const TILES = [[2, 1, 3], [3, 1, 1], [1, 1, 1], [2, 0, 1], [2, 2, 1], [1, 2, 1], [1, 0, 1], [1, 3, 2], [0, 3, 2]];

/* ---------- particles: dust in the light, and a soft halo on every lamp ---------- */
let partVAO, partN = 0;
{ const r = rng(99), d = []; for (let i = 0; i < 420; i++) d.push(-700 + r() * 1400, 6 + r() * 150, -330 + r() * 620, 1.2 + r() * 2, r() * 6.28, .4 + r(), 0, .3, .23, .15);
  for (const l of LAMPS) d.push(l[0], l[1], l[2], l[3] * .5, 0, 0, 1, l[4] * .36, l[5] * .36, l[6] * .36);
  partN = d.length / 10; partVAO = gl.createVertexArray(); gl.bindVertexArray(partVAO); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
  [[0, 3, 0], [1, 4, 12], [2, 3, 28]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); }); }

/* ---------- times of day ---------- */
const sunVec = (az, el) => norm([Math.sin(az * RAD) * Math.cos(el * RAD), Math.sin(el * RAD), -Math.cos(az * RAD) * Math.cos(el * RAD)]);
const TOD = {
  sunset: { sun: sunVec(28, 30), sunCol: [1.5, .86, .5], ambSky: [.5, .4, .62], ambGnd: [.5, .32, .26], fog: [.98, .52, .38], fogAmt: 1, disc: [.1, .1], discCol: [1.3, .78, .38], zen: [.16, .1, .34], mid: [.72, .22, .4], hor: [1.25, .56, .26],
    cloudA: [.3, .14, .32], cloudB: [1.5, .62, .36], mesaA: [.42, .2, .34], mesaB: [.3, .13, .24], exp: 1, lo: [.96, .94, 1.1], hi: [1.06, 1, .93], lamp: 1, emis: 1, stars: 0, rim: 1, bloomTh: 1.02 },
  noon: { sun: sunVec(40, 62), sunCol: [1.25, 1.16, 1], ambSky: [.56, .66, .86], ambGnd: [.5, .42, .34], fog: [.78, .8, .86], fogAmt: .55, disc: [.3, .52], discCol: [1.2, 1.1, .9], zen: [.2, .42, .82], mid: [.42, .64, .92], hor: [.8, .84, .9],
    cloudA: [.74, .78, .86], cloudB: [1.2, 1.2, 1.2], mesaA: [.62, .4, .36], mesaB: [.6, .34, .28], exp: .96, lo: [1, 1, 1.03], hi: [1.02, 1, .97], lamp: 0, emis: .12, stars: 0, rim: .45, bloomTh: 1.15 },
  night: { sun: sunVec(-35, 44), sunCol: [.3, .4, .7], ambSky: [.16, .2, .4], ambGnd: [.1, .1, .18], fog: [.1, .13, .28], fogAmt: .9, disc: [-.28, .34], discCol: [.6, .7, 1], zen: [.02, .03, .1], mid: [.05, .07, .2], hor: [.14, .16, .34],
    cloudA: [.05, .06, .14], cloudB: [.3, .36, .6], mesaA: [.08, .09, .2], mesaB: [.05, .06, .14], exp: 1.12, lo: [.9, .96, 1.2], hi: [1.06, 1, .94], lamp: 1.7, emis: 1.25, stars: 1, rim: .8, bloomTh: .8 } };
const CAMS = { battle: { fov: 14.6, aim: [0, 78, 0], pitch: 20, dist: 1500 }, posse: { fov: 7.4, aim: [-96, 40, 0], pitch: 15, dist: 1500 }, wide: { fov: 19, aim: [0, 96, -30], pitch: 17, dist: 1500 }, low: { fov: 12.5, aim: [0, 66, 0], pitch: 9, dist: 1400 } };

/* ---------- frame ---------- */
let RT = null, W = 0, H = 0, TIME = 0;
function resize() { const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.max(640, Math.min(1920, Math.round(cv.clientWidth * dpr))), h = Math.round(w * 9 / 16); if (w === W) return; W = w; H = h; cv.width = w; cv.height = h; hud.width = w; hud.height = h;
  const q = (s) => [Math.max(2, w >> s), Math.max(2, h >> s)]; RT = { main: target(w, h, true), dof: target(w, h), b1: target(...q(2)), b2: target(...q(2)), c1: target(...q(3)), c2: target(...q(3)), sh: target(...q(2)) }; }
function useTex(p, name, unit, tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(p.u(name), unit); }
function fsPass(p, tgt, fn) { gl.bindFramebuffer(gl.FRAMEBUFFER, tgt ? tgt.fb : null); gl.viewport(0, 0, tgt ? tgt.w : W, tgt ? tgt.h : H); gl.useProgram(p); fn && fn(); gl.bindVertexArray(quadVAO); gl.drawArrays(gl.TRIANGLES, 0, 3); }
function lightUniforms(p, td, svp) { gl.uniformMatrix4fv(p.u('uSVP'), false, svp); gl.uniform3fv(p.u('uSun'), td.sun); gl.uniform3fv(p.u('uSunCol'), td.sunCol); gl.uniform3fv(p.u('uAmbSky'), td.ambSky); gl.uniform3fv(p.u('uAmbGnd'), td.ambGnd); gl.uniform3fv(p.u('uFogCol'), td.fog);
  gl.uniform1f(p.u('uShadowOn'), S.shadows); gl.uniform1f(p.u('uFogAmt'), S.fog * td.fogAmt); gl.uniform1f(p.u('uLampAmt'), S.lamps * td.lamp); gl.uniform1f(p.u('uTime'), TIME);
  const L = new Float32Array(40), C = new Float32Array(30); LAMPS.slice(0, 10).forEach((l, i) => { L.set(l.slice(0, 4), i * 4); C.set([l[4] * 1.5, l[5] * 1.5, l[6] * 1.5], i * 3); }); gl.uniform4fv(p.u('uL[0]'), L); gl.uniform3fv(p.u('uLc[0]'), C); gl.uniform1i(p.u('uNL'), Math.min(10, LAMPS.length));
  useTex(p, 'uShadow', 3, shadowT.tex); }
function drawSprites(p, right, stretch, time) { gl.bindVertexArray(quadVAO);
  for (const u of UNITS) { if (!u.t.ready || (u.mech && !S.mech)) continue; const sc = u.scale || 1, cell = u.cell.slice(); if (u.anim) cell[0] += Math.floor((time * 1000 % u.dur) / u.dur * u.anim) * cell[2];
    const x = tileX(u.c) + (u.dx || 0), z = tileZ(u.r), below = cell[3] - u.fy; useTex(p, 'uTex', 0, u.t.tex); gl.uniform2f(p.u('uTexSize'), u.t.w, u.t.h);
    gl.uniform3f(p.u('uPos'), x, -below * sc * stretch, z); gl.uniform3fv(p.u('uRight'), right); gl.uniform4f(p.u('uSize'), cell[2] * sc, cell[3] * sc, u.flip ? 1 - u.ax / cell[2] : u.ax / cell[2], stretch);
    gl.uniform4f(p.u('uRect'), cell[0], cell[1], cell[0] + cell[2], cell[1] + cell[3]); gl.uniform1f(p.u('uFlip'), u.flip ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 6); } }
function frame(ms) { resize(); const time = FREEZE !== null ? FREEZE : ms / 1000; TIME = time; const td = TOD[S.tod], cam = CAMS[S.cam], asp = W / H;
  const dr = S.drift ? Math.sin(time * .22) : 0, pitch = cam.pitch * RAD, aim = [cam.aim[0] + dr * 22, cam.aim[1], cam.aim[2]], eye = [aim[0] + dr * 46, aim[1] + Math.sin(pitch) * cam.dist, aim[2] + Math.cos(pitch) * cam.dist];
  const NEAR = 300, FAR = 4200, view = lookAt(eye, aim, [0, 1, 0]), vp = mmul(persp(cam.fov * RAD, asp, NEAR, FAR), view), right = [view[0], view[4], view[8]], stretch = 1 / Math.cos(pitch);
  const sc = [0, 0, -120], sview = lookAt(add(sc, mul(td.sun, 1600)), sc, [0, 1, 0]), svp = mmul(ortho(640, 200, 3200), sview);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);

  // 1. what the sun can see
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowT.fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT);
  if (S.shadows && !S.flat) { gl.useProgram(pDepth); gl.uniformMatrix4fv(pDepth.u('uVP'), false, svp); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
    for (const m in VAOS) { if (m === 'ground') continue; gl.bindVertexArray(VAOS[m].vao); gl.drawArrays(gl.TRIANGLES, 0, VAOS[m].n); }
    gl.useProgram(pSprD); gl.uniformMatrix4fv(pSprD.u('uVP'), false, svp); drawSprites(pSprD, norm([td.sun[2], 0, -td.sun[0]]), 1, time); gl.disable(gl.POLYGON_OFFSET_FILL); }

  // 2. the scene
  gl.bindFramebuffer(gl.FRAMEBUFFER, RT.main.fb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const edge = xform(vp, [0, 0, -400]), hor = edge[1] - .02, sunP = td.disc;
  gl.depthMask(false); gl.disable(gl.DEPTH_TEST); fsPass(pSky, RT.main, () => { gl.uniform1f(pSky.u('uAsp'), asp); gl.uniform1f(pSky.u('uHor'), hor); gl.uniform1f(pSky.u('uAz0'), dr * .012); gl.uniform1f(pSky.u('uTime'), time); gl.uniform1f(pSky.u('uStars'), td.stars); gl.uniform1f(pSky.u('uFlat'), S.flat);
    gl.uniform2fv(pSky.u('uSunP'), sunP); for (const [n, k] of [['uZen', 'zen'], ['uMid', 'mid'], ['uHorC', 'hor'], ['uDisc', 'discCol'], ['uCloudA', 'cloudA'], ['uCloudB', 'cloudB'], ['uMesaA', 'mesaA'], ['uMesaB', 'mesaB'], ['uFogCol', 'fog']]) gl.uniform3fv(pSky.u(n), td[k]); });
  gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
  gl.useProgram(pMesh); gl.uniformMatrix4fv(pMesh.u('uVP'), false, vp); lightUniforms(pMesh, td, svp); gl.uniform3fv(pMesh.u('uCam'), eye); gl.uniform1f(pMesh.u('uFlat'), S.flat); gl.uniform1f(pMesh.u('uGrid'), S.grid); gl.uniform1f(pMesh.u('uEmis'), td.emis);
  const tl = new Float32Array(48); TILES.forEach((t, i) => tl.set([t[0], t[1], t[2], 0], i * 4)); gl.uniform4fv(pMesh.u('uTiles[0]'), tl); gl.uniform1i(pMesh.u('uNT'), S.hud ? TILES.length : 0);
  for (const m in VAOS) { const M = MATS[m]; useTex(pMesh, 'uTex', 0, TEX[M.tex]); gl.uniform1f(pMesh.u('uGround'), M.ground || 0); gl.uniform1f(pMesh.u('uSpec'), M.spec || 0); gl.uniform1f(pMesh.u('uBump'), M.bump || 0); gl.bindVertexArray(VAOS[m].vao); gl.drawArrays(gl.TRIANGLES, 0, VAOS[m].n); }
  gl.useProgram(pSpr); gl.uniformMatrix4fv(pSpr.u('uVP'), false, vp); lightUniforms(pSpr, td, svp); gl.uniform1f(pSpr.u('uFlat'), S.flat); gl.uniform1f(pSpr.u('uRim'), td.rim);
  { const s = [dot(td.sun, right), td.sun[1]], l = Math.hypot(s[0], s[1]) || 1; gl.uniform2f(pSpr.u('uSunScr'), s[0] / l, s[1] / l); } drawSprites(pSpr, right, stretch, time);
  if (!S.flat) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.useProgram(pPart); gl.uniformMatrix4fv(pPart.u('uVP'), false, vp); gl.uniform1f(pPart.u('uTime'), time); gl.uniform1f(pPart.u('uPx'), H / (2 * Math.tan(cam.fov * RAD / 2)));
    gl.bindVertexArray(partVAO); const motes = partN - LAMPS.length; if (S.fog) gl.drawArrays(gl.POINTS, 0, motes); if (S.lamps && td.lamp > 0) gl.drawArrays(gl.POINTS, motes, LAMPS.length); gl.disable(gl.BLEND); gl.depthMask(true); }

  // 3. lens and light
  gl.disable(gl.DEPTH_TEST); const focus = len(sub(eye, [aim[0], 0, 0]));
  fsPass(pDof, RT.dof, () => { useTex(pDof, 'uC', 0, RT.main.tex); useTex(pDof, 'uD', 1, RT.main.dtex); gl.uniform2f(pDof.u('uPx'), 1 / W, 1 / H); gl.uniform1f(pDof.u('uNear'), NEAR); gl.uniform1f(pDof.u('uFar'), FAR); gl.uniform1f(pDof.u('uFocus'), focus); gl.uniform1f(pDof.u('uMax'), H * .0095); gl.uniform1f(pDof.u('uOn'), S.dof && !S.flat ? 1 : 0); });
  fsPass(pBright, RT.b1, () => { useTex(pBright, 'uC', 0, RT.dof.tex); gl.uniform1f(pBright.u('uTh'), FLOAT ? td.bloomTh : .82); });
  const blur = (a, b, n) => { for (let i = 0; i < n; i++) { fsPass(pBlur, b, () => { useTex(pBlur, 'uC', 0, a.tex); gl.uniform2f(pBlur.u('uDir'), (1 + i) / a.w, 0); }); fsPass(pBlur, a, () => { useTex(pBlur, 'uC', 0, b.tex); gl.uniform2f(pBlur.u('uDir'), 0, (1 + i) / a.h); }); } };
  blur(RT.b1, RT.b2, 2); fsPass(pBlur, RT.c1, () => { useTex(pBlur, 'uC', 0, RT.b1.tex); gl.uniform2f(pBlur.u('uDir'), 0, 0); }); blur(RT.c1, RT.c2, 3);
  const sunUV = [(sunP[0] / (asp * .42)) * .5 + .5, (hor + sunP[1] / .62) * .5 + .5];
  fsPass(pShaft, RT.sh, () => { useTex(pShaft, 'uC', 0, RT.main.tex); useTex(pShaft, 'uD', 1, RT.main.dtex); gl.uniform2fv(pShaft.u('uSunUV'), sunUV); gl.uniform1f(pShaft.u('uAsp'), asp); });
  fsPass(pFinal, null, () => { useTex(pFinal, 'uC', 0, RT.dof.tex); useTex(pFinal, 'uB', 1, RT.b1.tex); useTex(pFinal, 'uB2', 2, RT.c1.tex); useTex(pFinal, 'uS', 4, RT.sh.tex); gl.uniform1f(pFinal.u('uBloom'), S.bloom); gl.uniform1f(pFinal.u('uShaft'), S.shafts); gl.uniform1f(pFinal.u('uExp'), td.exp); gl.uniform1f(pFinal.u('uFlat'), S.flat); gl.uniform3fv(pFinal.u('uGradeLo'), td.lo); gl.uniform3fv(pFinal.u('uGradeHi'), td.hi); });
  drawHud(vp, stretch, time);
  requestAnimationFrame(frame); }

/* ---------- battle readouts, drawn clean over the picture ---------- */
function drawHud(vp, stretch, time) { const g = hud.getContext('2d'), k = W / 1600; g.clearRect(0, 0, W, H); if (!S.hud) return;
  const scr = (x, y, z) => { const p = xform(vp, [x, y, z]); return [(p[0] * .5 + .5) * W, (1 - (p[1] * .5 + .5)) * H]; };
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (const u of UNITS) { if (u.mech && !S.mech) continue; const sc = u.scale || 1, top = (u.mech ? 150 : 53) * sc * stretch, [x, y] = scr(tileX(u.c) + (u.dx || 0), top + 7, tileZ(u.r)), w = (u.mech ? 74 : 44) * k, h = 6 * k;
    g.fillStyle = 'rgba(12,8,14,.78)'; g.beginPath(); g.roundRect(x - w / 2 - 2 * k, y - h - 2 * k, w + 4 * k, h + 4 * k, 3 * k); g.fill(); g.fillStyle = u.side ? '#e5533d' : '#6fd08c'; g.beginPath(); g.roundRect(x - w / 2, y - h, w * u.hp, h, 2 * k); g.fill();
    if (u.sel) { const b = Math.sin(time * 4) * 3 * k; g.fillStyle = '#ffd76a'; g.strokeStyle = 'rgba(12,8,14,.85)'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(x - 9 * k, y - 26 * k + b); g.lineTo(x + 9 * k, y - 26 * k + b); g.lineTo(x, y - 13 * k + b); g.closePath(); g.stroke(); g.fill(); } }
  { const [x, y] = scr(tileX(0.5), 0, tileZ(3) + TD / 2); g.font = `700 ${19 * k}px system-ui,sans-serif`; g.lineWidth = 4 * k; g.strokeStyle = 'rgba(30,6,4,.9)'; g.fillStyle = '#ffb19d'; g.strokeText('Dynamite lands next turn', x, y + 24 * k); g.fillText('Dynamite lands next turn', x, y + 24 * k); }
  const order = ['Colt', 'Silas', 'Ruby', 'Tinman', 'Gus', 'Dust Devil', 'Mateo']; let x = 26 * k; g.textAlign = 'left'; g.font = `600 ${17 * k}px system-ui,sans-serif`;
  order.forEach((n, i) => { const w = g.measureText(n).width + 26 * k, foe = ['Silas', 'Tinman', 'Dust Devil'].includes(n); g.fillStyle = i ? 'rgba(14,10,18,.72)' : 'rgba(255,215,106,.95)'; g.beginPath(); g.roundRect(x, 22 * k, w, 30 * k, 15 * k); g.fill();
    g.fillStyle = i ? (foe ? '#ff9a86' : '#dfe9e2') : '#2a1a08'; g.fillText(n, x + 13 * k, 43 * k); x += w + 7 * k; });
  const pw = 344 * k, ph = 122 * k, px = W - pw - 26 * k, py = H - 148 * k; g.fillStyle = 'rgba(14,10,18,.8)'; g.beginPath(); g.roundRect(px, py, pw, ph, 12 * k); g.fill(); g.strokeStyle = 'rgba(255,215,106,.55)'; g.lineWidth = 1.5 * k; g.stroke();
  g.fillStyle = '#ffd76a'; g.font = `700 ${21 * k}px system-ui,sans-serif`; g.fillText('Colt Mercer', px + 18 * k, py + 32 * k); g.font = `500 ${16 * k}px system-ui,sans-serif`; g.fillStyle = '#cfc6d6'; g.fillText('Grit 3 / 5', px + pw - 96 * k, py + 31 * k);
  let bx = px + 18 * k; g.font = `600 ${15 * k}px system-ui,sans-serif`; ['Move', 'Cowboy Arts', 'Take cover'].forEach((t, i) => { const bw = g.measureText(t).width + 24 * k; g.fillStyle = i === 0 ? 'rgba(77,208,235,.9)' : 'rgba(255,255,255,.1)'; g.beginPath(); g.roundRect(bx, py + 50 * k, bw, 30 * k, 7 * k); g.fill(); g.fillStyle = i === 0 ? '#06222a' : '#efe8f2'; g.fillText(t, bx + 12 * k, py + 70 * k); bx += bw + 8 * k; });
  g.fillStyle = '#a99fb2'; g.font = `400 ${14 * k}px system-ui,sans-serif`; g.fillText('Blue tiles: where Colt can move', px + 18 * k, py + 104 * k); }

/* ---------- controls ---------- */
function group(id, key, opts) { const el = document.getElementById(id); if (!el) return; for (const [v, label] of opts) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', String(S[key] === v)); b.onclick = () => { S[key] = v; for (const c of el.children) c.setAttribute('aria-pressed', String(c === b)); }; el.appendChild(b); } }
function toggles(id, list) { const el = document.getElementById(id); if (!el) return; for (const [key, label] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', String(!!S[key])); b.onclick = () => { S[key] = S[key] ? 0 : 1; b.setAttribute('aria-pressed', String(!!S[key])); }; el.appendChild(b); } }
group('c-tod', 'tod', [['sunset', 'Sunset'], ['noon', 'High noon'], ['night', 'Night']]); group('c-cam', 'cam', [['battle', 'Battle'], ['posse', 'Close on the posse'], ['wide', 'Wide'], ['low', 'Low']]);
group('c-grid', 'grid', [[0, 'Hidden'], [1, 'Corner marks'], [2, 'Full lines']]);
toggles('c-fx', [['shadows', 'Shadows'], ['lamps', 'Lamp light'], ['fog', 'Haze and dust'], ['dof', 'Depth blur'], ['bloom', 'Bloom'], ['shafts', 'Sun shafts']]);
toggles('c-view', [['flat', 'Unlit, geometry only'], ['hud', 'Battle readouts'], ['mech', 'Longhorn'], ['drift', 'Camera drift']]);
document.getElementById('stat').textContent = Math.round(triCount).toLocaleString('en-US') + ' triangles of scenery, ' + UNITS.length + ' sprite cards, ' + LAMPS.length + ' lamps.';
requestAnimationFrame(frame);
})();
