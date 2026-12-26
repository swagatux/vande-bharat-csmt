// Scene 3: out of the clouds into the snow mountains. The train crosses the Chenab bridge, seen from very far away, then from close by, then from the front.
// Its snow dust turns the picture white, the white becomes the foam of the sea, and the train crosses the Pamban bridge.
import { GLSL, VIEW, NOISE, CARS, TINT, clamp, mix, ease, curve, chance } from './valley.js';
import { script, haze, layer, light, grains } from './air.js';
import { Station } from './station.js';
import { picture } from './feed.js';

// ---------- Settings ----------
export const PART = { open: 1.2, wide: 1.5, near: 3.3, turn: 2.8, white: .85 };      // length of each part, in screen heights of scroll
export const STORM = 8.15;                                                                         // here the powder snow behind the train starts to roll over the picture: the way to the sea.  It ends .2 before the end of the part
export const LENGTH = Object.values(PART).reduce((a, b) => a + b, 0);
const at = (() => { let s = 0; const k = [0]; for (const v of Object.values(PART)) k.push(s += v); return k; })();
export const RAD = Math.PI / 180; const K = 217, FLANK = 1.62;                                                // K: pixels of the train pictures in a metre
export const line = (...p) => curve(p.map(q => q[0]), p.map(q => q[1]));
// the way to the train, by scroll: metres across the picture (as a power of two), front of the train, where it is in the picture (0 middle, .5 right side), height of the eye, field of view, horizon
const WIDTH = line([0, 10.39], [1.2, 10.31], [2.7, 9.97], [3.6, 8.9], [4.6, 7.02], [5.4, 5.17], [6, 4.3074]);
const RUN   = line([0, -560], [1.2, -480], [2.7, -330], [3.6, -215], [4.6, -95], [5.4, -38], [6, -12], [8.8, 40], [9.65, 53]);
const PLACE = line([0, -.44], [1.2, -.39], [2.7, -.30], [3.6, -.17], [4.6, .02], [5.4, .16], [6, .2349]);
const TALL  = line([0, 78], [1.2, 64], [2.7, 48], [3.6, 26], [4.6, 11], [5.4, 5], [6, 3.4]), FIELD = line([0, 36], [4, 36], [6, 30]), LEVEL = line([0, .41], [2, .405], [3.6, .37], [6, .3843]);
// the turn, by moment t of the approved pictures (1 side, 0 front): window of the picture, and how much nearer the eye stands than in the picture itself
const WINDOW = { x: line([0, -270], [.5, -480], [1, -500]), y: line([0, -200], [.5, -290], [1, -398]), w: line([0, 3400], [.5, 3900], [1, 4300]) }, CLOSER = line([0, 0], [.4, 0], [.5, .001], [.625, .0027], [.75, .0098], [.875, .0182], [1, .02703]);
const FOCUS = [2130, 700];                                                                         // the place of the front, in the first approved picture, that the camera goes to
const NEAR_ = 3.62;                                                                                // from here on the train is drawn with the approved pictures
const MIST = [.80, .855, .925], MASTS = Array.from({ length: 31 }, (_, i) => 12 + 48 * (i - 20));

// The light, by scroll (the words are explained in valley.js).  far, deep: mist behind the slopes and in the gorge, back: behind the train, when it is near
const LIGHT = script([
  [0,    { lo: [.98, .98, 1.13], hi: [1.03, 1.00, .99], rich: 1.14, lift: [.024, .014, .042], sun: [1.55, 1.05], glow: [1.05, .36], warm: [1, .74, .60], far: [1, .74, .72], deep: [.74, .66, .92], lit: [1, .86, .72], much: [.58, .56, 0], near: [.62, .55], mist: [.95, .82, .94] }],
  [2.7,  { lo: [.98, .98, 1.13], hi: [1.03, 1.00, .99], rich: 1.14, lift: [.020, .012, .036], sun: [1.60, 1.08], glow: [1.10, .36], warm: [1, .75, .60], far: [1, .75, .72], deep: [.76, .68, .93], lit: [1, .87, .73], much: [.54, .52, 0], near: [.56, .48], mist: [.96, .82, .92] }],
  [5.2,  { lo: [.98, .99, 1.13], hi: [1.03, 1.00, .98], rich: 1.12, lift: [.012, .008, .024], sun: [1.80, 1.20], glow: [1.10, .30], warm: [1, .77, .58], far: [1, .77, .72], deep: [.84, .74, .92], lit: [1, .88, .74], much: [.30, .30, .42], near: [.42, .36], mist: [1, .84, .86] }],
  [9.6,  { lo: [.99, .99, 1.12], hi: [1.03, 1.00, .98], rich: 1.10, lift: [.010, .007, .020], sun: [1.90, 1.25], glow: [1.10, .28], warm: [1, .79, .60], far: [1, .80, .75], deep: [.90, .80, .92], lit: [1, .89, .76], much: [0, 0, .48], near: [.40, .34], mist: [1, .87, .88] }],
]);

// ---------- What happens when ----------
export function moment(s) {
  const turn = clamp((s - at[3]) / PART.turn), p = mix(turn, turn * turn * (3 - 2 * turn), .55), zoom = Math.pow(1.35, ease(STORM, at[5] + .1, s));
  return { s, nose: RUN(s), t: 1 - p, turning: s >= at[3], zoom, storm: clamp((s - STORM) / (at[5] - .2 - STORM)), white: ease(at[5] - .42, at[5] - .06, s) };
}

// ---------- Cameras ----------
// everything is drawn by one kind of camera: the eye, and three rows that need not stand at right angles (so the camera of a painting fits in too)
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
export function pinhole(eye, az, el, f, cx, cy, W, H, near, far) {
  const s = Math.sin(az), c = Math.cos(az), S = Math.sin(el), C = Math.cos(el), fw = [s * C, c * C, -S], rt = [c, -s, 0], up = [s * S, c * S, C], lx = 2 * f / W, ly = 2 * f / H;
  return { W, H, f, eye, fw, rt: rt.map((v, i) => v + (2 * cx - 1) / lx * fw[i]), up: up.map((v, i) => v + (1 - 2 * cy) / ly * fw[i]), near, far };
}
const solve = m => { const [a, b, c] = m, x = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], n = dot(a, x(b, c)), i = [x(b, c), x(c, a), x(a, b)]; return [0, 1, 2].map(r => [i[0][r] / n, i[1][r] / n, i[2][r] / n]); };      // inverse of three rows
function rows(M, win, W, H, near, far) {
  const k = 1 / len(M[2]), D = M[2].map(v => v * k), U = M[0].map((v, i) => (v * k - win[0] * D[i]) / win[2] * W), V = M[1].map((v, i) => (v * k - win[1] * D[i]) / win[3] * H), I = solve([U, V, D]), eye = I.map(r => -(r[0] * U[3] + r[1] * V[3] + r[2] * D[3]));
  const q = dot(U, D), f = Math.hypot(U[0] - q * D[0], U[1] - q * D[1], U[2] - q * D[2]), lx = 2 * f / W, ly = 2 * f / H; return { W, H, f, eye, fw: D.slice(0, 3), rt: [0, 1, 2].map(i => (2 * U[i] / W - D[i]) / lx), up: [0, 1, 2].map(i => (D[i] - 2 * V[i] / H) / ly), near, far };
}
export const inverse = c => { const lx = 2 * c.f / c.W, ly = 2 * c.f / c.H, I = solve([c.rt.map(v => v * lx), c.up.map(v => v * ly), c.fw]); return [0, 1, 2].map(j => [I[0][j], I[1][j], I[2][j]]); };      // screen -> direction
// wide screens show a little more to the sides, narrow ones much less, but more above and below
export const wide = (w, a) => w * Math.pow(a / 1.7778, a > 1.7778 ? .45 : .62);

// ---------- Programs ----------
export const FOG = `uniform vec4 fog; uniform vec2 far, focus;      // colour of the mist;  far: where it begins, how thick it is;  focus: the distance that is sharp, and how fast everything else gets soft
float unsharp(float z){ return max(1., focus.y * abs(1. / max(z, .1) - 1. / focus.x)); }
vec4 tex(sampler2D s, vec2 u, float z){ float b = unsharp(z); return textureGrad(s, u, dFdx(u) * b, dFdy(u) * b); }
vec4 disc(sampler2D s, vec2 u, float b){ vec2 x = dFdx(u), y = dFdy(u); if (b < 2.) return textureGrad(s, u, x * b, y * b); vec4 k = vec4(0.); for (int i = 0; i < 10; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 10.) * b * 1.2; k += textureGrad(s, u + (x * cos(a) + y * sin(a)) * r, x * b * .55, y * b * .55); } return k * .1; }
vec3 misty(vec3 k, float d){ return mix(k, fog.rgb, fog.a * (1. - exp(-max(0., d - far.x) / far.y))); }
`;
Object.assign(GLSL, {
  // the mountains all around, three flat paintings, each 48 degrees wide
  around: [`out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(v, .99999, 1.); }`, `in vec2 v; out vec4 o; uniform vec3 i0, i1, i2; uniform sampler2D p1, p2, p3; uniform float soft, lift;
vec4 look(sampler2D s, float a, vec3 d){ float c = cos(a), z = sin(a), t = d.x * z + d.y * c; vec2 q = vec2(.5 + 1.12302 * (d.x * c - d.y * z) / t, .65755 - lift - 2.01208 * d.z / t); return vec4(texture(s, vec2(q.x, max(q.y, .004)), soft + clamp(-q.y * 14., 0., 6.)).rgb, t > 0. ? smoothstep(.497, .43, abs(q.x - .5)) : 0.); }
void main(){ vec3 d = i0 * v.x + i1 * v.y + i2; vec4 a = look(p1, 0., d), b = look(p2, -.750492, d), c = look(p3, -1.500983, d); vec3 k = mix(c.rgb, b.rgb, b.a); k = mix(k, a.rgb, a.a); o = vec4(k, 1.); }`],
  // a painting that stands upright in the land
  card: [`in vec4 Q; out vec2 u; out vec3 p; uniform vec3 O, X, Z; uniform vec4 uv; ${VIEW} void main(){ p = O + X * Q.x + Z * Q.y; u = mix(uv.xy, uv.zw, vec2(Q.x, 1. - Q.y)); gl_Position = see(p); }`, `in vec2 u; in vec3 p; out vec4 o; uniform sampler2D pic; uniform vec4 tint, low; uniform float soft, a; uniform vec3 eye, fw; uniform vec2 cut; ${FOG}
void main(){ vec4 k = soft > 1.5 ? disc(pic, u, soft) : tex(pic, u, dot(p - eye, fw)); if (p.z < cut.x || p.z > cut.y) discard; k.rgb = mix(k.rgb, tint.rgb * k.a, tint.a); float m = smoothstep(low.x, low.y, p.z); k.rgb = mix(k.rgb, fog.rgb * k.a, (1. - m) * low.z); k *= mix(1. - low.w, 1., m); k.rgb = misty(k.rgb / max(k.a, .001), dot(p - eye, fw)) * k.a; o = k * a; }`],
  // the bridge: painted sheets laid over simple boxes.  Q.w: 0 deck from above, 1 its side and the railing, 2 the beam over the track, 3 a rail
  block: [`in vec4 Q; in vec3 N; out vec3 p, n; flat out int m; ${VIEW} void main(){ p = Q.xyz; n = N; m = int(Q.w + .5); gl_Position = see(p); }`, `in vec3 p, n; flat in int m; out vec4 o; uniform sampler2D top, side; uniform vec3 eye, fw; uniform vec2 train; uniform float a; ${NOISE}${FOG}
void main(){ vec4 k = vec4(1.); float z = dot(p - eye, fw);
  if (m == 0) { k.rgb = tex(top, vec2(p.x / 22.796, .5 - p.y / 13.395), z).rgb; float q = smoothstep(train.x - .6, train.x + .6, p.x) * smoothstep(train.y + .5, train.y - 1.5, p.x), y = smoothstep(1.9, 1.5, abs(p.y)) * .62 + smoothstep(-4.6, -1.6, p.y) * smoothstep(-1.4, -1.7, p.y) * .34; k.rgb *= mix(vec3(1.), vec3(.52, .58, .74), q * y); }
  else if (m == 1) k = tex(side, vec2(p.x / 24., (1.2 - p.z) / 12.9072), z);
  else if (m == 2) k = tex(side, vec2((1376. + p.y * 62.) / 2752., (951. + (8.2 - p.z) * 62.) / 1480.), z);
  else { float g = texture(noise, vec2(p.x * .13 + p.y, p.z * .31)).r; vec3 c = n.z > .5 ? vec3(.80, .78, .80) : vec3(.42, .34, .34); k.rgb = c * (.90 + .2 * g) * mix(vec3(1.), vec3(.56, .56, .66), smoothstep(train.x - .6, train.x + .6, p.x) * smoothstep(train.y + .5, train.y - 1.5, p.x)); }      // the rails under the train lie in its shade
  k.rgb = misty(k.rgb / max(k.a, .001), dot(p - eye, fw)) * k.a; o = k * a; if (o.a < .01) discard; }`],
  // writes only the distance of a painting, so that what lies behind it stays hidden
  hold: [`in vec4 Q; out vec2 u; uniform vec3 O, X, Z; uniform vec4 uv; ${VIEW} void main(){ u = mix(uv.xy, uv.zw, vec2(Q.x, 1. - Q.y)); gl_Position = see(O + X * Q.x + Z * Q.y); }`, `in vec2 u; out vec4 o; uniform sampler2D pic; void main(){ if (texture(pic, u).a < .5) discard; o = vec4(1.); }`],
  // the posts of the electric line: painted strips that turn to the eye.  I0: x, y, foot, head;  I1: strip of the picture, width
  post: [`in vec2 q; in vec4 I0, I1; out vec2 u; out vec3 p; ${VIEW} void main(){ vec2 r = normalize(vec2(fw.y, -fw.x)); p = vec3(I0.xy + r * (q.x - .5) * I1.z, mix(I0.z, I0.w, q.y)); u = vec2(mix(I1.x, I1.y, q.x), 1. - q.y); gl_Position = see(p); }`, `in vec2 u; in vec3 p; out vec4 o; uniform sampler2D pic; uniform vec3 eye, fw; ${FOG} void main(){ float z = dot(p - eye, fw); vec4 k = disc(pic, u, unsharp(z)); k.rgb = misty(k.rgb / max(k.a, .001), z) * k.a; o = k; if (o.a < .004) discard; }`],
  // falling snow: every flake has a place in a box that moves with the eye. The nearest ones are left out: at this speed they would shoot over the screen like flashes
  flake: [`in vec2 q; out vec2 u; out float a; uniform float time, box, many; uniform vec3 drift; uniform vec2 view; ${VIEW}
float h(float n){ return fract(sin(n * 91.345 + 7.13) * 47453.5453); }
void main(){ float i = float(gl_InstanceID); vec3 r = vec3(h(i), h(i + 311.7), h(i + 723.1)); vec3 c = eye + fw * box * .5, g = r * box + drift + vec3(sin(time * .7 + i) * .25, cos(time * .55 + i * 1.7) * .25, -time * (.55 + .5 * h(i + 55.))); vec3 P = c + mod(g - c + box * .5, box) - box * .5; vec4 s = see(P);
  float size = .008 + .013 * h(i + 9.), px = min(size * lens.x * view.x * .5 / s.w, view.y * (.0016 + .0018 * h(i + 3.))); float w = max(px, 1.5); a = min(1., px / 1.5) * smoothstep(3., 5., s.w) * smoothstep(box * .98, box * .55, s.w) * min(1., 2.2 * px / w) * step(i, many); u = q * 2. - 1.; float an = h(i + 17.) * 6.283, ca = cos(an), sa = sin(an); vec2 e = mat2(ca, sa, -sa, ca) * (u * vec2(1., .62 + .38 * h(i + 29.))); gl_Position = vec4(s.xy + e * w / view * s.w * 1.3, s.z, s.w); }`, `in vec2 u; in float a; out vec4 o; uniform float power; void main(){ float k = smoothstep(1., .42, length(u)) * a * power; if (k < .004) discard; o = vec4(vec3(1., .995, .985) * k, k); }`],
  train3: [GLSL.train[0].replace('uniform float nose;', 'uniform float nose, sink;').replace('p = P.xyz +', 'if (part == 2) l.z = mix(l.z, min(l.z, 3.92), sink); p = l +'), GLSL.train[1].replace('uniform float angle;', `uniform float angle, small; uniform vec3 eye, fw; ${FOG}`).replace('o = vec4(k, 1.);', 'k = mix(k, vec3(.95, .47, .15), small * smoothstep(.2, 2.6, P.z)); o = vec4(misty(k, dot(p - eye, fw)), 1.);')],
});

// ---------- The scene ----------
export class Bridges {
  constructor(valley) { this.v = valley; this.gl = valley.gl; this.tex = {}; this.cards = []; }

  // frames: gives the approved picture i of the train.  camera, coach, cuts, flow, cloth, left: what scene 1 knows about it
  async load(base, { small = false, get = fetch, step, quiet = () => new Promise(go => setTimeout(go, 0)), train }) {
    const gl = this.gl, V = this.v, T = this.tex; let row = Promise.resolve(); const turn = f => row = row.then(quiet).then(f);
    const pic = async (n, o = {}) => picture(gl, await (await get(base + n + (small && o.small ? '_s' : '') + '.webp')).blob(), { ...o, as: 'over' }), ready = V.prepare([['around'], ['card'], ['block'], ['hold'], ['post'], ['flake'], ['train3']]);
    const S = { small: true }, R = { small: true, wrap: true }, A = { p1: S, p2: S, p3: S, spurs: S, banks: S, fore: S, arch1: S, arch2: S, drift: S, decktop: R, deckside: R, mast: {} };
    await Promise.all(Object.entries(A).map(async ([n, o]) => { T[n] = await pic(n, o); step && step(); }));
    const t = this.S = await Station.train(gl, train, train); this.spare = train.frames; t.now = { t: V.picture(new ImageData(new Uint8ClampedArray([...MIST.map(v => v * 255), 255]), 1, 1), { mip: false }) };
    const across = Math.max(V.W, Math.min(2640, screen.width * (devicePixelRatio || 1))), wideness = i => { let k = 0; for (let s = at[3]; s <= at[5]; s += .04) { const m = moment(s); if (Math.abs(m.t * 96 - i) < 4.5) k = Math.max(k, m.zoom / wide(WINDOW.w(m.t), V.W / V.H)); } return Math.min(2752, Math.ceil(k * across * 1.08 * 2752 / 64) * 64); };      // how many pixels wide a whole picture gets on this screen, at most
    for (let i = 0; i < 97; i += 4) { const most = wideness(i), big = !small && i < 21 && (!i || most > 1984); this.cards[i] = await this.cardOf(i, { ...(big ? { blob: await (await get(base + (i ? 'near' + String(i).padStart(2, '0') : 'nose') + '.webp')).blob(), w: 2752, h: 1536 } : await train.frames(i)), most }); } await ready;      // where the camera is nearest they come as large as they were painted
    await turn(() => this.build()); this.whole = true;
  }
  async cardOf(i, { blob, w, h, most }) { const [x0, y0, x1, y1] = this.S.cuts[i], x = Math.floor(x0 * w), y = Math.floor(y0 * h), X = Math.ceil(x1 * w), Y = Math.ceil(y1 * h), k = Math.min(1, most / w); const tex = await picture(this.gl, blob, { cut: [x, y, X - x, Y - y], ...(k < .97 && { to: [Math.round((X - x) * k), Math.round((Y - y) * k)] }), sharp: false, exact: true }), gl = this.gl; if (i < 96) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.bindTexture(gl.TEXTURE_2D, null); } return { i, tex, cut: [x / w, y / h, X / w, Y / h] }; }      // the smaller versions are for the last scene, where the train is further away

  build() {
    const V = this.v, gl = this.gl, q = [], n = [], add = (P, N, m) => { for (const i of [0, 1, 2, 0, 2, 3]) { q.push(...P[i], m); n.push(...N); } }, spans = [];
    const box = (x0, x1, y0, y1, z0, z1, m) => { add([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], m); add([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], m); add([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0], m); add([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], [-1, 0, 0], m); add([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], m); add([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1], m); };
    const A = -960, B = 500, part = k => { spans.push(q.length / 4); };
    part(); { const bed = [[-6.697, -.55], [-2.35, -.55], [-1.62, -.2], [1.62, -.2], [2.35, -.55], [6.697, -.55]]; for (let i = 0; i < 5; i++) { const [y, z] = bed[i], [Y, Z] = bed[i + 1]; add([[A, y, z], [B, y, z], [B, Y, Z], [A, Y, Z]], [0, 0, 1], 0); } }      // the track lies on a low bank of stones and snow
    add([[A, -6.697, -1.2], [B, -6.697, -1.2], [B, -6.697, -.55], [A, -6.697, -.55]], [0, -1, 0], 1); add([[A, -4.6, -4.9], [B, -4.6, -4.9], [B, -4.6, -1.2], [A, -4.6, -1.2]], [0, -1, 0], 1);      // the deck
    part(); for (const y of [.87, -.87]) box(A, B, y - .045, y + .045, -.2, 0, 3);
    part(); for (const x of MASTS) add([[x, -6.12, 7.16], [x, 6.12, 7.16], [x, 6.12, 8.2], [x, -6.12, 8.2]], [1, 0, 0], 2);                                              // the beams from post to post
    part(); add([[A, 6.6, -.62], [B, 6.6, -.62], [B, 6.6, 1.15], [A, 6.6, 1.15]], [0, -1, 0], 1);                                                                 // railing: far side
    part(); add([[A, -6.6, -.62], [B, -6.6, -.62], [B, -6.6, 1.15], [A, -6.6, 1.15]], [0, -1, 0], 1);                                                             // near side
    part(); this.parts = spans; this.steel = V.vao([[3, new Float32Array(q), 4], [2, new Float32Array(n), 3]]);
    const L = [], ink = [.24, .235, .29], thin = [.86, .82, .80], seg = (a, b, w, k, o = 1, cap = 0) => L.push(...a, w, ...b, cap, ...k, o), hang = u => 6.95 - .70 * (1 - (2 * u - 1) ** 2);
    for (const a of MASTS) { if (a > 480) continue; const b = a + 48, N = 14; for (let j = 0; j < N; j++) { const p = j / N, r = (j + 1) / N; seg([mix(a, b, p), .1, hang(p)], [mix(a, b, r), .1, hang(r)], .05, ink, 1, .4); seg([mix(a, b, p), .1, 5.5], [mix(a, b, r), .1, 5.5], .05, ink, 1, .4); } for (let j = 1; j < 8; j++) seg([mix(a, b, j / 8), .1, 5.5], [mix(a, b, j / 8), .1, hang(j / 8)], .02, ink); seg([a, .1, 5.4], [a, .1, 7.9], .07, ink); }
    const F = new Float32Array(L), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW); this.wires = V.vao([[4, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], [9, b, 4, 1, gl.FLOAT, false, 0, 48], [10, b, 4, 1, gl.FLOAT, false, 16, 48], [11, b, 4, 1, gl.FLOAT, false, 32, 48]]); this.wireN = L.length / 12;
    const posts = y => { const d = MASTS.flatMap(x => [x, y, -.55, 8.24, ...(y < 0 ? [0, .5] : [.5, 1]), 1.02, 0]), k = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, k); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return V.vao([[4, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2], [5, k, 4, 1, gl.FLOAT, false, 0, 32], [6, k, 4, 1, gl.FLOAT, false, 16, 32]]); }; this.posts = [posts(5.9), posts(-5.9)];
    this.flat = V.vao([[4, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2]]);
  }
  shapes(i, set) { const gl = this.gl, P = this.parts; this.v.use('block', { top: this.tex.decktop, side: this.tex.deckside, a: 1, ...set }); gl.bindVertexArray(this.steel); gl.drawArrays(gl.TRIANGLES, P[i], P[i + 1] - P[i]); }
  masts(i) { const gl = this.gl; this.v.use('post', { pic: this.tex.mast }); gl.bindVertexArray(this.posts[i]); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, MASTS.length); }
  sheet(pic, x0, x1, z0, z1, y, uv, set) { const gl = this.gl; this.v.use('card', { pic, O: [x0, y, z0], X: [x1 - x0, 0, 0], Z: [0, 0, z1 - z0], uv, tint: [0, 0, 0, 0], low: [-1e4, -9e3, 0, 0], soft: 0, a: 1, cut: [-1e4, 1e4], ...set }); gl.bindVertexArray(this.v.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  // the camera of a moment in the snow
  camera(m, W, H) {
    const a = W / H, s = m.s, key = W + 'x' + H;
    if (this.key !== key) { this.key = key; const c = this.camera({ ...moment(at[3]), turning: true, zoom: 1 }, W, H), z = c.fw[1]; this.meet = [.5 + c.rt[1] / z * c.f / W + 5 / c.w - .5, .5 - c.up[1] / z * c.f / H]; }      // where the front and the horizon are when the turn begins: the way to the train ends exactly there
    if (!m.turning) {
      const w16 = 2 ** WIDTH(s), w = wide(w16, a), D = w16 / 2 / Math.tan(FIELD(s) * RAD / 2), on = ease(4.2, 6, s), place = PLACE(s) + (this.meet[0] - PLACE(6)) * on, tall = clamp((1.1 - a) / .5) * (1 - ease(1.9, 3.5, s)), x = mix(m.nose - place * w, 4, tall), y = -1.0762 - D, z = TALL(s), f = W / w * D, low = .06 * clamp((1.2 - a) / .7), up = LEVEL(s) + low + (this.meet[1] - LEVEL(6) - low) * on;
      const side = mix(0, -5 + place * w, ease(5.2, 6, s)); return { ...pinhole([x + side, y, z], 0, 0, f, .5 + side / w, up, W, H, D * .03, 5200 + D), w, D, cx: .5 + side / w, cy: up };
    }
    const S = this.S, t = m.t, r = S.raw(t), M = [0, 1, 2].map(i => { const [A, B, C, E] = r.slice(i * 4, i * 4 + 4); return [A * K, B * K, -C * K, A * 2660 + B * FLANK * K + C * 1262 + E]; }), T = [-5, -1.0762, mix(2.3, 3.4, ease(.4, 1, t))], c = M.map(q => dot(q, T) + q[3]), q = CLOSER(t);
    M.forEach((v, i) => { v[1] += q * c[i]; v[3] += q * c[i] * 1.0762; });
    const w16 = WINDOW.w(t), w = wide(w16, a), h = w / a, h16 = w16 / 1.7778, fx = mix(FOCUS[0], 2300, t), win = [fx - (fx - WINDOW.x(t)) / w16 * w, 0, w, h], ry = mix(740, 900, t); win[1] = ry - (ry - WINDOW.y(t)) / h16 * h;
    const k = m.zoom, F = FOCUS, g = [mix(F[0], F[0], 1), F[1]]; this.win = [g[0] - (g[0] - win[0]) / k, g[1] - (g[1] - win[1]) / k, w / k, h / k];      // the picture of the train comes nearer as a whole, the land behind it stays
    const n = len(M[2]), far = 12.6; if (k > 1) { const I = solve(M.map(v => v.slice(0, 3))), d = I.map(v => v[0] * F[0] + v[1] * F[1] + v[2]), l = far * (1 - 1 / k) / (dot(M[2], d) / n); M.forEach(v => { v[3] -= dot(v, d) * l; }); }
    M.forEach(v => { v[3] -= v[0] * m.nose; }); const C = rows(M, win, W, H, .25, 5200); return { ...C, w: w / K, D: 12, M };
  }

  draw(m, time, { calm = false, dry = false } = {}) {
    const V = this.v; V.begin({ dry }); const gl = this.gl, T = this.tex, W = V.w, H = V.h, c = V.cam = this.camera(m, W, H), I = inverse(c), s = m.s;
    const near = m.turning ? 1 : ease(4.4, 6, s), mist = m.turning ? [mix(24, 60, ease(.3, 1, m.t)), mix(24, 70, m.t)] : [c.D * 1.05 + 40, mix(2600, 90, ease(3, 6, s))], go = calm ? 3 : time, sharp = m.turning ? mix(9.5, c.D, ease(0, .7, m.t)) : c.D, quad = () => { gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    V.common = { time: go, noise: V.tex.noise, train: [m.nose - CARS.length, m.nose], view: [W, H], fog: [...MIST, 1], far: mist, focus: [sharp, .062 * H * near], dim: [1, 1, 1, 1], part: [0, 1], hue: MIST, thin: mist }; const L = 1 - ease(5.6, 6.6, s), air = L * mix(1, .45, ease(2.8, 4.6, s)), storm = m.storm;
    // first the small sheets: mist between the mountains, and what is soft and near: trees, clouds, the powder at the end
    const A = LIGHT(s), look = { lit: A.lit, sun: [A.sun[0], A.sun[1], 1.4, .85], time: go }, back = 1 - ease(.25, .8, m.turning ? 1 - m.t : 0);
    if (L > 0) for (const i of [0, 1]) V.air_(i, k => { layer(V, I, i ? { ...look, plane: [0, 1, 0, 40], band: [-250, -20, -900, -800], size: [820, 260, 120, .7], wind: [.0022, 0], low: A.deep, high: A.far, much: A.much[1] * L } : { ...look, plane: [0, 1, 0, 900], band: [-160, 120, -900, -800], size: [1500, 420, 150, .7], wind: [.0016, 0], low: A.deep, high: A.far, much: A.much[0] * L }); this.haze(m, k, go, i, air, A); });
    if (A.much[2] > 0) haze(V, 3, I, { ...look, plane: [0, 1, 0, 14], band: [-1, 6.5, -60, -50], size: [30, 9, 5, .75], wind: [.010, 0], low: A.deep, high: A.far, much: A.much[2] * back });
    light(V, { sun: A.sun, glow: A.glow, warm: A.warm, rim: [A.near[0], A.near[1], 0, 0], mist: A.mist, drift: [m.nose * .0009, 0], time: go }); Object.assign(V.end, { lo: A.lo, hi: A.hi, rich: A.rich, glow: A.lift });
    if (s < 2.6 || storm > 0) V.front(k => { if (s < 2.6) this.trees(m, k); if (s < 1.4) this.opening(m, k, go); if (storm > 0) this.burst(m, k, go, storm); });
    V.sheet(); V.state(0, 2, 0); V.use('around', { i0: I[0], i1: I[1], i2: I[2], p1: T.p1, p2: T.p2, p3: T.p3, soft: mix(0, 1.35, near), lift: 0 }); gl.drawArrays(gl.TRIANGLES, 0, 3); V.state(1, 0, 0);
    if (L > 0) {
      this.sheet(T.spurs, -1080, 1240, -695.9, 349.4, 950, [0, 0, 1, 1], { low: [-520, -130, .82, .3], a: L, fog: [...MIST, .35], far: [0, 5000] }); V.lay(0); V.state(1, 0, 0);
      this.arch(m, c, 1, L); this.sheet(T.banks, -860, 880, -641.2, 292.06, 0, [0, 0, 1, 1], { low: [-400, -120, .55, 0], a: L, fog: [...MIST, .25], far: [c.D, 5000] }); V.lay(1); V.state(1, 0, 0); this.arch(m, c, 0, L); this.feet(c, L);
      V.state(0, 1, 1); gl.colorMask(false, false, false, false); V.use('hold', { pic: T.banks, O: [380, -9, -641.2], X: [500, 0, 0], Z: [0, 0, 933.26], uv: [1240 / 1740, 0, 1, 1] }); quad(); gl.colorMask(true, true, true, true);      // the track runs into the slope on the right: the slope stands in front of it from there
    }
    if (A.much[2] * back > .003) V.lay(3); V.state(1, 1, 1); this.shapes(0); this.shapes(1); V.state(1, 1, 0); this.shapes(3); this.masts(0); this.shapes(2);
    V.state(1, 1, 1); V.use('line', {}); gl.bindVertexArray(this.wires); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.wireN);
    // as long as the train is small it is the one of scene 2, then the approved pictures take its place.  sink: the units on the roof go down before that, because the approved side picture has none
    if (s < NEAR_) { V.state(0, 1, 1); V.use('train3', { nose: m.nose, side: V.tex.side, sidemask: V.tex.sidemask, sheet: V.tex.sheet, R0: V.rows[0], R1: V.rows[1], R2: V.rows[2], angle: Math.atan2(c.eye[2] - 3, c.D) / RAD, small: .62 * ease(260, 900, c.w) * (1 - ease(2.4, 3.45, s)), sink: ease(2.5, 3.5, s) }); V.body(); }
    else this.approved(m, c, mist);
    V.state(1, 1, 0); this.masts(1); this.shapes(4); if (L > 0) this.abutment(c, L);
    V.state(1, 0, 0); V.use('flake', { box: mix(26, 14, near), many: 900, drift: [0, 0, 0], power: .8 }); gl.bindVertexArray(this.flat); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 900);
    this.dust(m, c, go); if (m.white > 0) V.end.cover = [.985, .985, .98, 1].map(v => v * m.white); V.finish(time, calm);
  }
  // something that lies flat on the screen.  f: gets a camera whose picture is one wide and one high, 0 0 is the top left corner
  flatly(f) { const V = this.v, c = V.cam; V.cam = pinhole([.5, -1, -.5], 0, 0, 1, .5, .5, 1, 1, .01, 10); f(); V.cam = c; }
  // tall snowy deodars close to the camera, out of focus: the camera goes forward between them
  trees(m, c) {
    const V = this.v, gl = this.gl, a = c.W / c.H, z = Math.max(.02, 1.06 - .47 * m.s), S = 1.18 / z * Math.max(1, Math.pow(1.1 / a, .87)), h = S * a / 1.792, x = mix(.5, .455, clamp((a - .6) / 1)) - .53 * S, y = .41 - .525 * h, y1 = Math.max(1.02, y + h), k = 1 - ease(2.1, 2.5, m.s); if (S > 40 || k <= 0) return;
    this.flatly(() => { V.state(1, 0, 0); V.use('card', { pic: this.tex.fore, O: [x, 0, -y1], X: [S, 0, 0], Z: [0, 0, y1 - y], uv: [0, 0, 1, (y1 - y) / h], tint: [.62, .70, .86, .10], low: [-1e4, -9e3, 0, 0], soft: c.H * mix(.0075, .014, ease(1, 2.2, m.s)), a: k, cut: [-1e4, 1e4], fog: [1, 1, 1, 0] }); gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); });
  }
  // the white clouds of the scene before part, the camera comes down between them
  opening(m, c, time) {
    const V = this.v, L = [], N = 30, H = c.H / c.W; let n = 0; const go = clamp(m.s / 1.35);
    for (let i = 0; i < N; i++) { const late = .52 * (i / N), d = clamp((go - late) / .48), a = 1 - ease(.45, 1, d); if (a <= 0) continue; const w = i * 2.39996, r = .10 + .42 * chance(i + 3) ** .6; L.push([Math.pow(3.4, d), Math.cos(w) * r, Math.sin(w) * r, a * .98, i]); }
    L.sort((p, q) => p[0] - q[0]);
    this.flatly(() => { for (const [z, u, v, a, i] of L) { const w = z * (.62 + .30 * chance(i + 5)) * Math.max(1, 1.5 * H), t = .012 * Math.sin(time * .1 + i * 2.1); n = V.puff(n, [.5 + u * z * (1 + .25 * z) + t, 0, -(.46 + v * z * (1 + .25 * z))], w, w * .48 / H, 0, [[0, 0], [.5, 0], [0, .5], [.5, .5]][i % 4].concat(.5, .5), TINT[i % 3], a); }
      if (n) V.pour(V.some, n, 'puff', { pic: V.tex.clouds }, 0); });
    const k = 1 - ease(.02, .42, go); if (k > 0) V.end.cover = [.985, .98, .955, 1].map(v => v * k);
  }

  // the arch and its pillars: one painting of its left half, laid twice, and a closer one for its middle.  back: the far side of the bridge
  arch(m, c, back, a) {
    const T = this.tex, y = back ? 5.2 : -5.2, tint = back ? [.42, .55, .66, .34] : [0, 0, 0, 0], set = { tint, a, cut: [-1e4, -4.7], low: [-190, -90, .5, 0], fog: [...MIST, .4], far: [c.D, 1800] }, k = ease(420, 230, c.w);
    this.sheet(T.arch1, -332, 6, -132.9, 7.122, y, [0, 0, 1, 1], set); this.sheet(T.arch1, 332, 0, -132.9, 7.122, y, [0, 0, 332 / 338, 1], set); if (k > 0) this.sheet(T.arch2, -116, 36, -42.14, 4.698, y, [0, 0, 1, 1], { ...set, a: a * k });
  }
  // the way over the slopes on both sides stands on more of the round pillars.  Snow drifts lie at all feet, warm on the left side and blue on the right one
  feet(c, a) {
    const set = { a, fog: [...MIST, .4], far: [c.D, 1800] }, T = this.tex, on = (x, top, w, h, blue) => this.sheet(T.drift, x - w / 2, x + w / 2, top - .74 * h, top + .26 * h, -5.4, blue ? [1 / 3, 0, 2 / 3, 1] : [0, 0, 1 / 3, 1], set);
    for (const [x, z] of [[-608, -17], [-539, -24.5], [-470, -17], [-400, -24], [379, -30]]) { this.sheet(T.arch1, x - 3.2, x + 3.2, z - 3, -4.7, -5.2, [137 / 338, 11.822 / 140.022, 143.4 / 338, (10.122 - z) / 140.022], { ...set, cut: [-1e4, 1e4] }); on(x + 1.5, z + .6, 25, 11, x > 0); }
    on(-314, -78, 66, 30, 0); on(-236, -121, 96, 44, 0); on(316, -77, 70, 32, 1); on(240, -120, 118, 54, 1);
  }
  // where the track runs into the slope on the right: a stone block with snow around it
  abutment(c, a) { const V = this.v, set = { a, fog: [...MIST, .35], far: [c.D, 1800] }, T = this.tex.drift; V.state(1, 0, 0); this.sheet(T, 428, 447, -21, -.45, -7, [2 / 3 + .004, .01, 1, 1], set); this.sheet(T, 398, 470, -36, -8, -7.1, [1 / 3, 0, 2 / 3, 1], set); }
  // mist between the mountains
  haze(m, c, time, i, a, A) {
    const V = this.v, Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(q => [...q, .5, .5]); let n = 0;
    for (let j = 0; j < 14; j++) { const g = (time * .0035 * (1 + chance(j + i * 40)) + chance(j + i * 40 + 9)) % 1, x = -760 + 1500 * g, z = i ? -250 + 90 * chance(j + 31) : -190 + 130 * chance(j + 77), w = (i ? 420 : 640) * (.7 + .6 * chance(j + 5)); n = V.puff(n, [x, i ? 40 : 500, z], w, w * .30, 0, Q[j % 4], i ? A.deep : A.far, a * (i ? .42 : .5) * Math.sin(Math.PI * g)); }
    V.pour(V.some, n, 'puff', { pic: V.tex.soft }, 0);
  }
  // the approved pictures of the train, exactly as they are, and the cars behind them
  approved(m, c, mist) {
    const S = this.S, V = this.v, gl = this.gl, f = m.t * 96; let a = Math.floor(f / 4 + 1e-4) * 4, b = Math.min(96, a + 4); while (a >= 0 && !this.cards[a]) a -= 4; while (b < 97 && !this.cards[b]) b += 4; if (a < 0) a = b; if (b > 96) b = a; if (!this.cards[a]) return;
    const z = 13 / mist[1]; S.W = c.W; S.H = c.H; gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
    if (m.turning) { const D = c.M[2], k = 1 / len(D), d = [D[0] * k, D[1] * k, D[2] * k, D[3] * k + D[0] * k * m.nose], far = [d[0] / K, -d[2] / K, d[3] - d[0] * 2660 / K - FLANK * d[1] + d[2] * 1262 / K]; S.win = this.win; S.farNow = [far[0] * z, far[1] * z, (far[2] - mist[0]) * z + 25]; S.coaches(m.t, 0, 6, 0); S.picture(this.cards[a], this.cards[b], m.t, 0); }
    // on the way: straight from the side, all eight cars.  The picture lies in the side of the train
    else { const d = -FLANK - c.eye[1], g = d / c.f * K, X = (c.eye[0] - m.nose) * K + 2660 - c.W * c.cx * g, Y = 1262 - c.eye[2] * K - c.H * c.cy * g; S.win = [X, Y, c.W * g, c.H * g]; S.farNow = [0, 0, (d - mist[0]) * z + 25]; const small = g > 1.5 ? 1 : 0; S.coaches(1, 0, 6, 1); S.picture(this.cards[96], this.cards[96], 1, 0, 0, small); S.picture(this.cards[96], this.cards[96], 1, 0, -1716 - 6 * 2382, small); }
    gl.bindVertexArray(null);
  }
  // powder snow that the train whirls up: low along the wheels, more and more at the end
  dust(m, c, time) {
    const V = this.v, Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(q => [...q, .5, .5]), on = ease(4.2, 5.8, m.s); if (on <= 0) return; let n = 0;
    for (let i = 0; i < 70; i++) { const g = (chance(i) + time * (.10 + .12 * chance(i + 8))) % 1, x = m.nose - 1 - 34 * chance(i + 100) - 9 * g, w = (1.5 + 2.6 * g) * (.7 + .7 * chance(i + 41)); n = V.puff(n, [x, -1.9 - 1.5 * chance(i + 60), -.35 + .9 * g * chance(i + 70)], w * 1.7, w * .8, (chance(i + 9) - .5) * .7, Q[i % 4], [.97, .975, .99], on * .34 * Math.sin(Math.PI * g)); }
    // behind the first two cars it rises higher and higher, the end of the train disappears in it
    for (let i = 0; i < 44; i++) { const g = (chance(i + 200) + time * (.05 + .06 * chance(i + 208))) % 1, b = 24 + 66 * ((i * .618034) % 1), up = ease(24, 62, b), w = (4 + 4.5 * g) * (.8 + .5 * chance(i + 241)); n = V.puff(n, [m.nose - b - 6 * g, -2.3 - 1.4 * chance(i + 260), mix(.1, 1.9, up) * (.5 + chance(i + 270)) + .5 * g], w * 1.6, w * mix(.42, .72, up), (chance(i + 209) - .5) * .5, Q[i % 4], [.965, .967, 1], on * mix(.18, .42, up) * Math.sin(Math.PI * g)); }
    V.pour(V.some, n, 'puff', { pic: V.tex.soft }, 0);
  }
  // the powder behind the train rolls forward: first over the cars, then over the front, at last over the whole picture
  burst(m, c, time, storm) {
    const V = this.v, Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(q => [...q, .5, .5]), F = c.H / c.W, w1 = Math.max(1, 1.4 * F), white = ease(.42, .92, storm); let n = 0; if (white > 0) this.flatly(() => { V.state(1, 0, 0); V.use('plain', { box: [-1, -2, 2, 1], y: 0, tint: [.965, .97, .985, 1].map(v => v * white), use: 0 }); this.gl.bindVertexArray(V.quad); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); });
    this.flatly(() => { const N = 60; for (let i = 0; i < N; i++) { const u = i / (N - 1), late = .58 * u, d = clamp((storm - late) / .42); if (d <= 0) continue;
        const x1 = -.10 + 1.2 * u + .22 * (chance(i + 3) - .5), y1 = mix(.86, .30, Math.min(1, u * 1.6)) + .95 * (chance(i + 21) - .5), x0 = x1 * .62 - .13, y0 = .58 + .24 * x0 + .10 * (chance(i + 33) - .5), k = 1 - (1 - d) * (1 - d);      // from the trail of powder beside the cars to its place
        const w = mix(.16, 1.02, Math.pow(d, .85)) * (.72 + .5 * chance(i + 5)) * w1; n = V.puff(n, [mix(x0, x1, k) + .012 * Math.sin(time * .4 + i), 0, -mix(y0, y1, k)], w, w * .56 / F, (chance(i + 9) - .5) * .8, Q[i % 4], [1.07, 1.065, 1.05], ease(0, .32, d) * .97); }
      if (n) V.pour(V.some, n, 'puff', { pic: V.tex.clouds }, 0); });
  }
}
