// The last scene. Tree tops close over the sea, the eye sinks through the leaves and stands beside a track in the forest. The train comes, passes, and we go along with it under
// the trees. Then the forest opens: a green valley, an old stone bridge, and the train goes away to the hills.
// The painting of the first view is taken apart into its layers: every one stands at its own distance, thrown from the place it was painted for. The valley is one painting, the train
// in it stands on the line that the painting was made for.
import { GLSL, VIEW, NOISE, CARS, clamp, mix, ease, chance } from './valley.js';
import { FOG, RAD, line, dot, pinhole, inverse } from './bridges.js';
import { picture } from './feed.js';
import { DUSK } from './last.js';
import { seats, Cars, ONWAY } from './cars.js';
import { script, haze, layer, light, grains, mixed } from './air.js';

// ---------- Settings ----------
export const PART = { leaves: 1.7, road: 2.6, ride: 2.7, bridge: 2.7, away: 3.2 };                // length of each part, in screen heights of scroll
export const LENGTH = Object.values(PART).reduce((a, b) => a + b, 0);
export const CLOSED = .92;                                                                         // here the tree tops hide the sea, and the forest takes its place behind them
export const OPEN = 7.05;                                                                          // here leaves hide the forest, and the valley takes its place
const FLOOR = -.95;                                                                                // the ground, below the rails
// the line in the forest: its direction in degrees (0: along x, more: it turns to the left), by metres
const TURN = line([-420, -26], [-120, -25], [-40, -13], [40, 0], [185, 0], [250, 5], [400, 30], [470, 46], [560, 66], [660, 56], [780, 40], [1000, 52]);
// and in the valley
const TURN2 = (() => { const P = [[-140, 60], [-20, 60], [0, 58], [166, 8], [196, 6], [230, 14], [470, 128], [560, 138], [700, 120], [860, 62], [980, 60]]; return s => { let i = 0; while (i < P.length - 2 && s > P[i + 1][0]) i++; return mix(P[i][1], P[i + 1][1], clamp((s - P[i][0]) / (P[i + 1][0] - P[i][0]))); }; })();
function track(turn, a, b, x0, y0) { const h = .5, n = Math.round((b - a) / h), x = new Float32Array(n + 1), y = new Float32Array(n + 1); for (let i = 1; i <= n; i++) { const t = turn(a + (i - .5) * h) * RAD; x[i] = x[i - 1] + Math.cos(t) * h; y[i] = y[i - 1] + Math.sin(t) * h; } const o = Math.round(-a / h), X = x[o] - x0, Y = y[o] - y0; for (let i = 0; i <= n; i++) { x[i] -= X; y[i] -= Y; } return s => { const f = clamp((s - a) / h, 0, n - 1e-3), i = Math.floor(f), u = f - i, t = turn(s) * RAD; return [mix(x[i], x[i + 1], u), mix(y[i], y[i + 1], u), Math.cos(t), Math.sin(t)]; }; }
export const way = track(TURN, -440, 420, 0, 0), far = track(TURN2, -140, 980, -74, 46), beside = f => (s, d) => { const [x, y, c, n] = f(s); return [x - n * d, y + c * d]; }, spot = beside(way), there = beside(far);      // d: metres to the left of the track

// the front of the train, the eye (along the line, beside it, above the rails), where it looks (direction, down), where the horizon lies
const RUN = line([0, -120], [1.5, -108], [2.1, -72], [2.6, -32], [3, 6], [3.3, 32], [3.6, 48], [4, 62], [4.4, 75], [4.8, 87], [5.3, 101], [5.8, 114], [6.4, 129], [7.2, 152]);
const EYE = { s: line([0, 74], [3.4, 74], [4, 76], [4.4, 80], [4.8, 87], [5.3, 97], [5.8, 108], [6.4, 122], [7.2, 141]), d: line([0, -15.5], [3.4, -15.5], [4, -18.5], [4.4, -22.5], [4.8, -26.5], [5.3, -30], [7.2, -31]), z: line([.8, 9], [1.3, 6.2], [1.9, 3.3], [2.35, 2.7586], [3.6, 2.7586], [4.8, 3.3], [7.2, 3.3]) };
const AZ = line([.8, -64.5], [2.2, -67], [3.4, -67], [3.6, -64], [4, -50], [4.4, -26], [4.8, -12], [5.3, -3], [5.8, 0], [7.2, 1]), EL = line([.8, 9], [1.4, 5], [2.1, 1], [7.2, 1]), LEVEL = line([0, .66], [3.6, .66], [5.2, .6], [7.2, .6]), FIELD = 50;
const PAN = line([1.6, -8.5], [2.3, -7], [2.8, -5.3], [3, -4], [3.3, 0], [3.6, 3], [4, 10], [4.4, 2.5], [4.8, 0], [5.3, -2], [5.8, -2.5], [6.4, -1], [7.2, 2]);      // how much further to the right a tall, narrow screen looks
// the painting of the first view: from where, and how
const HERO = { W: 5483, H: 3060, f: 1.0683795 * 5483, c: .66, eye: [73.96677, -16.74721, 2.75857], ...(() => { const a = -67 * RAD, e = RAD, s = Math.sin(a), c = Math.cos(a), S = Math.sin(e), C = Math.cos(e); return { fw: [s * C, c * C, -S], rt: [c, -s, 0], up: [s * S, c * S, C] }; })() };
const ray = (x, y) => HERO.fw.map((v, i) => v + HERO.rt[i] * (x - HERO.W / 2) / HERO.f + HERO.up[i] * (HERO.c * HERO.H - y) / HERO.f), place = (x, y, z) => ray(x, y).map((v, i) => HERO.eye[i] + v * z);      // the place that is painted at a point of it, z metres away
// three rows: a place in the land -> its place in a painting (0 to 1)
const rowsOf = (P, c) => [P.rt.map((v, i) => v * P.f / P.W + .5 * P.fw[i]), P.up.map((v, i) => -v * P.f / P.H + c * P.fw[i]), P.fw].flatMap(r => [...r, -dot(r, P.eye)]);
const CAST = rowsOf(HERO, HERO.c);
// the valley: its painting, and the moving window that shows it.  x, y: middle, w: width in points of the painting;  t: the same for tall, narrow screens
const DALE = { W: 6289, H: 2668, f: 6289 / 2 / Math.tan(42.5 * RAD), eye: [0, 0, 30], ...(() => { const a = 8 * RAD, b = -13 * RAD, s = Math.sin(a), c = Math.cos(a), S = Math.sin(b), C = Math.cos(b); return { fw: [s * C, c * C, S], rt: [c, -s, 0], up: [-s * S, -c * S, C] }; })() }, CAST2 = rowsOf(DALE, .5);
const RUN2 = line([6.9, 38], [7.4, 64], [8, 91], [8.8, 128], [9.7, 184], [10.6, 312], [11.6, 480], [12.9, 705]), VIEW2 = { w: line([7, 3250], [8.4, 3550], [9.7, 4300], [10.8, 5200], [12, 6100], [12.9, 6240]), x: line([7, 1625], [7.4, 1650], [8, 1950], [8.8, 2750], [9.7, 3600], [10.6, 3850], [11.6, 3500], [12.9, 3130]), y: line([7, 1600], [8.4, 1400], [9.7, 1260], [11, 1290], [12.9, 1334]), t: line([7, 760], [7.4, 1280], [8, 2150], [8.8, 3080], [9.7, 4220], [10.15, 5080], [10.6, 5480], [11.1, 5080], [11.6, 4300], [12.2, 3560], [12.9, 3090]) };
const HAZE = [.93, .955, .90];
// The light, by scroll (the words are explained in valley.js).  far: mist among the trees in the distance, back: behind the train;  hz: colour of the air far away in the valley, eve: how much of the evening light is there
const PLAIN = { lo: [1, 1, 1], hi: [1, 1, 1], rich: 1, lift: [0, 0, 0], near: [.4, 0], top: [.4, 0] };      // while leaves hide everything there is no light of its own, so one scene can take the place of the other
const LIGHT = script([
  [.92,  { ...PLAIN, sun: [-.70, 1.34], glow: [1.0, 0], warm: [1, .82, .66], low: [1, .80, .74], high: [1, .88, .78], lit: [1, .92, .80], far: .5, back: 0, mist: [1, .84, .80] }],
  [1.75, { lo: [.97, .99, 1.14], hi: [1.04, 1.00, .98], rich: 1.10, lift: [.016, .008, .014], sun: [-.70, 1.34], glow: [1.0, .26], warm: [1, .82, .66], low: [1, .80, .74], high: [1, .88, .78], lit: [1, .92, .80], far: .62, back: .0, near: [.44, .22], top: [.85, .42], mist: [1, .87, .81] }],
  [3.4,  { lo: [.97, .99, 1.14], hi: [1.04, 1.00, .98], rich: 1.10, lift: [.016, .008, .014], sun: [-.70, 1.34], glow: [1.0, .26], warm: [1, .82, .66], low: [1, .78, .74], high: [1, .87, .78], lit: [1, .92, .80], far: .60, back: .20, near: [.44, .22], top: [.85, .42], mist: [1, .87, .81] }],
  [5.2,  { lo: [.97, .99, 1.15], hi: [1.04, 1.00, .98], rich: 1.10, lift: [.014, .007, .014], sun: [1.60, 1.30], glow: [1.10, .26], warm: [1, .80, .64], low: [1, .74, .74], high: [1, .85, .77], lit: [1, .91, .79], far: .54, back: .66, near: [.42, .20], top: [.44, .24], mist: [1, .87, .82] }],
  [6.45, { lo: [.97, .99, 1.15], hi: [1.04, 1.00, .98], rich: 1.10, lift: [.014, .007, .014], sun: [1.60, 1.30], glow: [1.10, .26], warm: [1, .80, .64], low: [1, .73, .74], high: [1, .84, .77], lit: [1, .91, .79], far: .54, back: .66, near: [.42, .20], top: [.44, .24], mist: [1, .87, .82] }],
  [6.95, { ...PLAIN, sun: [1.60, 1.30], glow: [1.10, 0], warm: [1, .80, .64], low: [1, .73, .74], high: [1, .84, .77], lit: [1, .91, .79], far: .54, back: .66, mist: [1, .80, .80] }],
]);
const LIGHT2 = script([
  [7.15, { ...PLAIN, sun: [-1.35, 1.25], glow: [1.1, 0], warm: [1, .82, .66], low: [.84, .78, .97], high: [1, .84, .79], lit: [1, .90, .79], much: .62, mist: [1, .85, .84] }],
  [7.75, { lo: [.97, .99, 1.13], hi: [1.03, 1.00, .98], rich: 1.10, lift: [.008, .004, .012], sun: [-1.35, 1.25], glow: [1.1, .16], warm: [1, .82, .66], low: [.84, .78, .97], high: [1, .84, .79], lit: [1, .90, .79], much: .62, near: [.46, .34], top: [.40, .24], mist: [1, .85, .84] }],
  [9.7,  { lo: [.98, .98, 1.15], hi: [1.03, .99, .98], rich: 1.12, lift: [.010, .005, .016], sun: [-1.45, 1.22], glow: [1.2, .18], warm: [1, .78, .60], low: [.82, .72, .96], high: [1, .79, .75], lit: [1, .87, .74], much: .72, near: [.48, .36], top: [.46, .40], mist: [1, .80, .81] }],
  [12.5, { lo: [1.03, .93, 1.24], hi: [1.07, .97, .95], rich: 1.16, lift: [.026, .008, .034], sun: [-1.55, 1.15], glow: [1.35, .26], warm: [1, .68, .50], low: [.80, .66, .92], high: [1, .72, .69], lit: [1, .82, .66], much: .82, near: [.54, .42], top: [.66, .60], mist: [1, .74, .75] }],
]);

export function moment(q) { return { q, nose: q < OPEN ? RUN(q) : RUN2(q), dale: q >= OPEN }; }

// ---------- Cameras ----------
function camera(m, W, H) {
  const q = m.q, a = W / H, k = a > 1.7778 ? 1 : (a / 1.7778) ** .757, tall = clamp((1.2 - a) / .6);
  if (m.dale) { const P = DALE, w = Math.min(VIEW2.w(q), P.H * a * .994), h = w / a, x = clamp(mix(VIEW2.x(q), VIEW2.t(q), tall), w / 2 + 8, P.W - w / 2 - 8), y = clamp(VIEW2.y(q), h / 2 + 6, P.H - h / 2 - 6); return { W, H, f: P.f * W / w, eye: P.eye, fw: P.fw, rt: P.rt.map((v, i) => v + (P.W / 2 - x) / P.f * P.fw[i]), up: P.up.map((v, i) => v + (y - P.H / 2) / P.f * P.fw[i]), near: 4, far: 3000, win: [x - w / 2, y - h / 2, w, h], tall }; }
  const f = W / 2 / (Math.tan(FIELD * RAD / 2) * k); return { ...pinhole([...spot(EYE.s(q) + tall * 6 * ease(3.6, 5, q), EYE.d(q)), EYE.z(q)], (AZ(q) + tall * PAN(q)) * RAD, EL(q) * RAD, f, .5, LEVEL(q) + tall * .05, W, H, .6, 6000), tall, k };
}

// a look-up out of focus: ten places on a small disc.  one: a single, coarse one is enough
const SOFT = `vec4 soft_(sampler2D s, vec2 u, float b, bool one){ vec2 x = dFdx(u), y = dFdy(u); if (one || b < 2.) return textureGrad(s, u, x * b, y * b); vec4 k = vec4(0.); for (int i = 0; i < 10; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + .5) / 10.) * b * 1.2; k += textureGrad(s, u + (x * cos(a) + y * sin(a)) * r, x * b * .55, y * b * .55); } return k * .1; }
`;
Object.assign(GLSL, {
  // the hills far away, round the eye.  hills: directions at the left and right border of the painting, slopes at its upper and lower border
  hills: [`out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(v, .99999, 1.); }`, `in vec2 v; out vec4 o; uniform vec3 i0, i1, i2; uniform sampler2D pic; uniform vec4 span; uniform vec2 view; uniform float mid, soft;
vec2 at_(vec2 p){ vec3 d = i0 * p.x + i1 * p.y + i2; float a = atan(d.x, d.y) - mid; return vec2((a - span.x) / (span.y - span.x), (span.z - d.z / length(d.xy)) / (span.z - span.w)); }
void main(){ vec2 one = 2. / view, u = at_(v); o = vec4(textureGrad(pic, u, (at_(v + vec2(one.x, 0.)) - u) * soft, (at_(v + vec2(0., one.y)) - u) * soft).rgb, 1.); }`],
  // the ground: the painting of the first view, thrown onto it, and further on its colours.  Q.w: metres to the left of the track;  N: metres along the line;  kind 0 meadow, 1 bank of stones, 2, 3 sides of a rail, 4 its top
  turf: [`in vec4 Q; in vec3 N; out vec3 p; out vec2 r; flat out float kind; ${VIEW} void main(){ p = Q.xyz; r = vec2(N.x, Q.w); kind = N.y; gl_Position = see(p); }`, `in vec3 p; in vec2 r; flat in float kind; out vec4 o; uniform sampler2D ground, stones; uniform vec4 M[3]; uniform vec3 eye, fw; uniform vec2 train; ${NOISE}${FOG}
void main(){ float z = dot(p - eye, fw), b = unsharp(z), a = abs(r.y); vec4 P = vec4(p, 1.); vec3 k, q = vec3(dot(M[0], P), dot(M[1], P), dot(M[2], P)); vec2 u = q.xy / max(q.z, .01), t = vec2(u.x, (u.y * 3060. - 1940.) / 1120.), s = vec2(r.x / 6.45, clamp((a - 1.25) / 2.95, .01, .99)), gx = dFdx(t) * b, gy = dFdy(t) * b, sx = dFdx(s), sy = dFdy(s); float w = fwidth(r.x) * .7, n = texture(noise, p.xy * .017).r * .6 + texture(noise, p.xy * .071).g * .4, m = texture(noise, p.xy * .33).r;
  float own = q.z > 1. ? smoothstep(-.02, .01, u.x) * smoothstep(.985, .90, u.x) * smoothstep(.998, .95, u.y) * step(.6345, u.y) : 0.;
  if (kind < .5) { float l = length(p.xy - eye.xy); n = mix(n, .5, .82 * smoothstep(30., 95., l)); vec3 far_ = vec3(.735, .855, .440), mid = vec3(.655, .790, .370), low = vec3(.510, .640, .285); k = mix(mix(far_, mid, smoothstep(.42, .62, n)), mix(mid, low, smoothstep(.36, .66, n)), smoothstep(34., 17., l)); }
  else if (kind < 1.5) { float e = abs(fract(r.x / .62) - .5) * .62, bar = smoothstep(.14 + w, .14 - w, e) * step(a, 1.34) * smoothstep(.55, .2, w); vec3 bed = mix(vec3(.835, .745, .625), vec3(.76, .66, .54), m); k = mix(bed, textureGrad(stones, s, sx, sy).rgb, smoothstep(1.3, 1.6, a)); k = mix(k, vec3(.55, .455, .37), max(bar, smoothstep(.2, .5, w) * step(a, 1.34) * .45)); if (r.y > 1.4) k = mix(k, bed, .35); }
  else k = kind > 3.5 ? vec3(.43, .325, .27) : vec3(.29, .195, .155);
  if (own > 0.) k = mix(k, textureGrad(ground, t, gx, gy).rgb, own);
  if (kind > .5) k *= mix(1., .50, smoothstep(train.x - .3, train.x + .5, r.x) * smoothstep(train.y + .3, train.y - .8, r.x) * smoothstep(2.0, 1.5, a)); o = vec4(mix(misty(k, z), k, own), 1.); }`],
  // an upright piece, thrown from the place of the painting.  O, X, Z: the plane it stands in;  box: the piece of the painting (0 to 1)
  cast: [`in vec4 Q; out vec3 p; uniform vec3 O, X, Z; ${VIEW} void main(){ p = O + X * Q.x + Z * Q.y; gl_Position = see(p); }`, `in vec3 p; out vec4 o; uniform sampler2D pic; uniform vec4 M[3], box; uniform vec3 eye, fw, lit; uniform float a; ${FOG}
void main(){ vec4 P = vec4(p, 1.); vec3 q = vec3(dot(M[0], P), dot(M[1], P), dot(M[2], P)); vec2 u = (q.xy / max(q.z, .01) - box.xy) / (box.zw - box.xy), e = min(u, 1. - u); vec4 k = tex(pic, u, dot(p - eye, fw)) * a * step(.01, q.z) * smoothstep(-.001, .001, min(e.x, e.y)); if (k.a < .004) discard; o = vec4(k.rgb * lit, k.a); }`],
  // an upright piece with a picture of its own.  sway: how far its free side moves, pin: the point that stays
  piece: [`in vec4 Q; out vec2 u; out vec3 p; uniform vec3 O, X, Z; uniform vec4 uv; ${VIEW} void main(){ p = O + X * Q.x + Z * Q.y; u = mix(uv.xy, uv.zw, vec2(Q.x, 1. - Q.y)); gl_Position = see(p); }`, `in vec2 u; in vec3 p; out vec4 o; uniform sampler2D pic; uniform vec3 eye, fw, lit; uniform float a; ${FOG}
void main(){ vec4 k = tex(pic, u, dot(p - eye, fw)) * a; if (k.a < .004) discard; vec3 c = misty(k.rgb / max(k.a, .001) * lit, dot(p - eye, fw)); o = vec4(c * k.a, k.a); }`],
  // small painted pieces that stand in the land and turn to the eye.  I0: foot, width in metres;  I1: its place in the picture;  I2: foot in the picture, sway, height by width;  I3: cover, turned round, tone, softness
  sprig: [`in vec2 q; in vec4 I0, I1, I2, I3; out vec2 u; out vec4 c; uniform float time, wind; ${VIEW}
void main(){ vec3 r = normalize(vec3(rt.xy, 0.)); float w = I0.w, h = w * I2.w, x = (q.x - I2.x) * w * I3.y, y = (I2.y - q.y) * h, g = max(0., I2.y - q.y); x += (sin(time * .9 + I0.x * 1.7) + .5 * sin(time * 2.1 + I0.x * 2.9)) * g * g * I2.z * w * wind; vec3 p = I0.xyz + r * x + vec3(0., 0., y); gl_Position = see(p); u = I1.xy + q * I1.zw; c = vec4(I3.x, I3.w, I3.z, gl_Position.w); }`, `in vec2 u; in vec4 c; out vec4 o; uniform sampler2D pic; ${FOG}${SOFT}
void main(){ vec4 k = soft_(pic, u, c.y, false); o = vec4(misty(k.rgb / max(k.a, .001) * c.z, c.w) * k.a, k.a) * c.x; if (o.a < .004) discard; }`],
  // flat on the screen: tree tops, twigs.  I0: middle (in heights of the picture), width, cover;  I1: turn, height by width, 1: only its shade, softness;  I2: its place in the picture;  I3: tone
  top_: [`in vec2 q; in vec4 I0, I1, I2, I3; out vec2 u; out vec4 c; out vec3 t; uniform vec2 view; void main(){ vec2 s = (q - .5) * vec2(I0.z, I0.z * I1.y); float r = I1.x; s = mat2(cos(r), sin(r), -sin(r), cos(r)) * s; gl_Position = vec4((I0.xy + s) * vec2(2. * view.y / view.x, 2.), 0., 1.); u = I2.xy + vec2(q.x, 1. - q.y) * I2.zw; c = vec4(I0.w, I1.w, I1.z, 0.); t = I3.rgb; }`, `in vec2 u; in vec4 c; in vec3 t; out vec4 o; uniform sampler2D pic; uniform vec3 shade; ${SOFT}void main(){ vec4 k = soft_(pic, u, exp2(c.y), c.z > .5); o = vec4(mix(k.rgb * t, shade * k.a, c.z), k.a) * c.x; if (o.a < .004) discard; }`],
  // the forest from above, as one picture.  gap: its dark places become openings
  canopy: [`in vec4 Q; out vec2 u; uniform vec4 at_; uniform vec2 view; void main(){ u = Q.xy; gl_Position = vec4((at_.xy + (Q.xy - .5) * at_.zw) * vec2(2. * view.y / view.x, 2.), 0., 1.); }`, `in vec2 u; out vec4 o; uniform sampler2D pic; uniform float a, gap, soft; void main(){ vec3 k = texture(pic, vec2(u.x, 1. - u.y), soft).rgb; o = vec4(k, 1.) * a * mix(1., smoothstep(.24, .42, max(k.r, k.g)), gap); }`],
  // the valley
  dale: [`in vec4 Q; out vec2 u, w; uniform vec4 win; uniform vec2 part; void main(){ u = win.xy + vec2(Q.x, 1. - Q.y) * win.zw; w = Q.xy * part; gl_Position = vec4(Q.xy * 2. - 1., 0., 1.); }`, `in vec2 u, w; out vec4 o; uniform sampler2D pic, veil;      // the mist lies far away: what is painted dark stands near, in front of it
void main(){ vec3 k = texture(pic, u).rgb; vec4 m = texture(veil, w) * mix(.12, 1., smoothstep(.24, .52, dot(textureLod(pic, u, 3.5).rgb, vec3(.30, .59, .11)))); o = vec4(m.rgb + k * (1. - m.a), 1.); }`],
  // the painting of the valley once more, on the wall in front of the train
  wall: [`in vec4 Q; out vec3 p; ${VIEW} void main(){ p = Q.xyz; gl_Position = see(p); }`, `in vec3 p; out vec4 o; uniform sampler2D pic; uniform vec4 M[3]; void main(){ vec4 P = vec4(p, 1.); vec3 q = vec3(dot(M[0], P), dot(M[1], P), dot(M[2], P)); o = vec4(texture(pic, q.xy / q.z).rgb, 1.); }`],
});
// the train from further away and from above, on the curve: as in the sea, but every car on its own two bogies; both ends are left to the painted front
export function bend() {
  if (GLSL.train5) return; const [a, b] = GLSL.train4, swap = (t, from, to) => { const r = t.replace(from, to); if (r === t) throw new Error('train5: ' + from); return r; };
  // parts 3, 4 and 5 run through the whole train in one piece and cannot bend: this.under takes their place
  GLSL.train5 = [swap(swap(a, 'in vec4 P;', ONWAY + 'in vec4 P;'), 'p = l + vec3(nose, 0., 0.);', 'p = onway(l);'), swap(swap(b, /bool gone = [^;]*;/, 'bool gone = (P.x > -3.22 && part < 8) || (part > 2 && part < 6);'), /float cover = part == 5 [^;]*;/, 'float cover = 1.;')];
  GLSL.train5[1] = swap(GLSL.train5[1], 'o = vec4(misty(', 'if (part == 10) k = mix(vec3(.235, .20, .215), s.rgb, smoothstep(.25, .75, mk.g) * step(P.x, -3.4)); o = vec4(misty(');
}

// ---------- The scene ----------
export class Forest {
  constructor(valley) { this.v = valley; this.gl = valley.gl; this.tex = {}; bend(); }

  // cards, raw: the approved pictures of the train and their cameras (see cars.js)
  async load(base, { small = false, get = fetch, step, quiet = () => new Promise(go => setTimeout(go, 0)), cards, raw } = {}) {
    const gl = this.gl, V = this.v, T = this.tex, S = { small: true }, json = async n => (await get(base + n)).json(); let row = Promise.resolve(); const turn = f => row = row.then(quiet).then(f);
    const ready = V.prepare([['hills'], ['turf'], ['cast'], ['piece'], ['sprig'], ['top_'], ['canopy'], ['dale'], ['wall'], ['cars'], ['train5']]);
    const P = { canopy: S, crowns: S, hills: { mirror: true }, ground: S, stones: { wrap: true, mirror: true }, light: S, middle: S, left: S, tall: S, bough: S, twigs: S, spray: S, kachnar: S, banyan: S, plants: S, valley: S, coach: { sharp: 8 } };
    const [box, bits, nose, bin] = await Promise.all([json('hero.json'), json('pieces.json'), get('bridges/nose.json').then(r => r.json()), get(base + 'nose.bin').then(async r => new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), ...Object.entries(P).map(async ([n, o]) => { T[n] = await picture(gl, await (await get(base + n + (small && o.small ? '_s' : '') + '.webp')).blob(), { ...o, as: 'over' }); step && step(); })]);
    this.box = box; this.bits = bits; await ready; await turn(() => this.build()); await turn(() => { this.cars = new Cars(V, { cards, raw, nose: [nose, new Int16Array(bin)], cloth: T.coach }); }); this.whole = true;
  }

  build() {
    const V = this.v, gl = this.gl, q = [], n = [], quad = (P, M, k) => { for (const i of [0, 1, 2, 0, 2, 3]) { q.push(...P[i], M[i][1]); n.push(M[i][0], k, 0); } }, A = -420, B = 380;
    // the meadow: a net along the line
    { const S = [], D = [-420, -260, -170, -110, -70, -45, -28, -18, -11, -7, -4.4, 4.4, 7, 11, 18, 28, 45, 70, 110, 170, 260, 420]; for (let s = A; s <= B; s += 6) S.push(s); const Q = [], N = [], I = []; for (const s of S) for (const d of D) { Q.push(...spot(s, d), FLOOR - .1 * ease(4, 9, Math.abs(d)) * 0, d); N.push(s, 0, 0); } const k = D.length; for (let i = 0; i < S.length - 1; i++) for (let j = 0; j < k - 1; j++) { const a = i * k + j; I.push(a, a + k, a + k + 1, a, a + k + 1, a + 1); } this.turf = [V.vao([[3, new Float32Array(Q), 4], [2, new Float32Array(N), 3]], new Uint32Array(I)), I.length]; }
    // the track: a bank of stones, two rails
    const bank = [[-4.1, -1.02], [-3.0, -.72], [-1.95, -.2], [1.95, -.2], [3.0, -.72], [4.1, -1.02]], strip = (y0, z0, y1, z1, k, h) => { for (let s = A; s < B; s += h) { const a = spot(s, y0), b = spot(s + h, y0), c = spot(s + h, y1), d = spot(s, y1); quad([[...a, z0], [...b, z0], [...c, z1], [...d, z1]], [[s, y0], [s + h, y0], [s + h, y1], [s, y1]], k); } };
    for (let i = 0; i < 5; i++) strip(...bank[i], ...bank[i + 1], 1, 2); for (const y of [.87, -.87]) { strip(y - .045, -.2, y - .045, 0, 3, 2); strip(y + .045, -.2, y + .045, 0, 2, 2); strip(y - .045, 0, y + .045, 0, 4, 2); } this.railN = q.length / 4; this.rails = V.vao([[3, new Float32Array(q), 4], [2, new Float32Array(n), 3]]);
    { const n = 700, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 64, gl.DYNAMIC_DRAW); this.heap = { b, a: V.vao([[4, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2], ...[0, 1, 2, 3].map(i => [5 + i, b, 4, 1, gl.FLOAT, false, i * 16, 64])]), d: new Float32Array(n * 16), most: n }; }
    // the electric line: posts on the left side of the track, the wire hangs over its middle
    const ink = [.27, .25, .21], lit = [.62, .60, .50], pot = [.50, .30, .22], hang = u => 6.95 - .70 * (1 - (2 * u - 1) ** 2), make = (spot_, from, to, GAP, foot, d0) => {
      const L = [], seg = (a, b, w, k, o = 1, cap = 0) => L.push(...a, w, ...b, cap, ...k, o), at_ = (s, d, z) => [...spot_(s, d), z];
      for (let s = from; s < to; s += GAP) { seg(at_(s, d0, foot), at_(s, d0, 7.8), .24, ink); seg(at_(s + .07, d0, foot), at_(s + .07, d0, 7.8), .06, lit, 1.5); seg(at_(s, d0 - .1, 6.95), at_(s, .15, 6.9), .075, ink); seg(at_(s, d0 - .1, 5.75), at_(s, .15, 6.85), .075, ink); seg(at_(s, d0 - .5, 6.94), at_(s, d0 - 1, 6.93), .2, pot, 1.5); seg(at_(s, d0 - .5, 5.89), at_(s, d0 - .95, 6.06), .2, pot, 1.5); seg(at_(s, .15, 5.5), at_(s, .15, 6.95), .06, ink);
        if (s + GAP < to) { const N = 16; for (let j = 0; j < N; j++) { const p = j / N, r = (j + 1) / N, a = s + GAP * p, e = s + GAP * r; seg(at_(a, .15, hang(p)), at_(e, .15, hang(r)), .055, ink, 1, .4); seg(at_(a, .15, 5.5), at_(e, .15, 5.5), .06, ink, 1, .4); if (j % 3 === 2) seg(at_(e, .15, 5.5), at_(e, .15, hang(r)), .022, ink); } } }
      const F = new Float32Array(L), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW); return [V.vao([[4, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], [9, b, 4, 1, gl.FLOAT, false, 0, 48], [10, b, 4, 1, gl.FLOAT, false, 16, 48], [11, b, 4, 1, gl.FLOAT, false, 32, 48]]), L.length / 12]; };
    this.lines = [make(spot, -148, B - 20, 46, -1.1, 3.45), make(there, -132, 975, 47.2, .3, 2.55)];
    // the wall of the stone bridge in front of the train
    { const Q = [], w = (s, d, z) => [...there(s, d), z, 0]; for (let s = -132; s < 171; s += 1.5) { const e = s + 1.5; for (const [a, b] of [[[-2.28, .40], [-2.70, .40]], [[-2.70, .40], [-2.70, -1.3]]]) { const P = [w(s, ...a), w(e, ...a), w(e, ...b), w(s, ...b)]; for (const i of [0, 1, 2, 0, 2, 3]) Q.push(...P[i]); } } this.wall = [V.vao([[3, new Float32Array(Q), 4]]), Q.length / 4]; }
    // what is dark below the cars and between them, one piece for every car
    { const P = [], N = [], I = [], face = (Q, n, k = 8) => { const b = P.length / 4; for (const v of Q) { P.push(...v, k); N.push(...n); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }, box = (a, b, y, z0, z1) => { for (const s of [-1, 1]) face([[a, s * y, z0], [b, s * y, z0], [b, s * y, z1], [a, s * y, z1]], [0, s, 0], z0 < .5 ? 10 : 8); face([[a, -y, z1], [b, -y, z1], [b, y, z1], [a, y, z1]], [0, 0, 1]); for (const [x, s] of [[a, -1], [b, 1]]) face([[x, -y, z0], [x, y, z0], [x, y, z1], [x, -y, z1]], [s, 0, 0]); }, { length: L, front: F, coach: K } = CARS;
      for (let k = 0; k < 8; k++) { const b = k ? -F - (k - 1) * K : -1.3, a = k < 7 ? -F - k * K : 1.3 - L; box(a + (k < 7 ? .02 : 0), b - (k ? .02 : 0), 1.40, .16, 1.12); if (k < 7) box(a + .02, a + .45, 1.45, 1.0, 3.85); if (k) box(b - .45, b - .02, 1.45, 1.0, 3.85); } this.under = [V.vao([[0, new Float32Array(P), 4], [2, new Float32Array(N), 3]], new Uint16Array(I)), I.length]; }
    this.sow();
  }

  // the small pieces of the meadow, and the plants close to the eye
  sow() {
    const { size, of, wide } = this.bits.plants, L = [], put = (k, s, d, w = 1, o = {}) => { const r = of[k], p = spot(s, d); L.push({ x: p[0], y: p[1], z: FLOOR + (o.z ?? 0), w: wide[k] * w, r: [r[0] / size[0], r[1] / size[1], r[2] / size[0], r[3] / size[1]], h: r[3] / r[2], foot: o.foot ?? .86, sway: o.sway ?? 0, flip: o.flip ? -1 : 1, tone: o.tone ?? 1, kind: o.kind ?? 0, s, d }); }; let i = 0; const c = () => chance(++i * 1.37 + 5);
    for (const [d, g, w] of [[-5.6, 5.2, .72], [-7.8, 5.0, .85], [-10.2, 4.8, .9], [-12.8, 4.4, .95], [-15.6, 4.2, 1], [6.2, 5.6, .7], [8.6, 5.4, .8], [11.4, 5.2, .9]]) for (let s = 53; s < 186; s += g * (.8 + .4 * c())) put('w' + Math.floor(c() * 6), s, d + (c() - .5) * 1.4, w * (.8 + .4 * c()), { flip: c() > .5, foot: .5, kind: d > 0 ? 3 : 0 });
    for (let k = 0; k < 150; k++) { const s = 55 + 130 * c(), d = -5.4 - 11.5 * c() ** .8; put('t' + Math.floor(c() * 8), s, d, .62 + .42 * c(), { flip: c() > .5, sway: .012 }); }
    // for screens that show more of the ground in front than the painting has
    for (let k = 0; k < 46; k++) { const a = (-67 + (c() - .5) * 54) * RAD, r = 12 + 8.4 * c(); L.push({ ...L[L.length - 1 - Math.floor(c() * 100)], x: HERO.eye[0] + Math.sin(a) * r, y: HERO.eye[1] + Math.cos(a) * r, kind: 1 }); }
    // close to the eye, out of focus
    for (const [k, s, d, w, f] of [['p1', 84, -11.5, .56, 0], ['p2', 93, -14.5, .62, 0], ['p1', 101, -17.6, .60, 1], ['p0', 110, -18.2, .58, 1], ['p1', 118, -18.0, .64, 0], ['p2', 127, -18.6, .72, 1], ['p1', 136, -18.2, .62, 1], ['p0', 145, -18.6, .62, 0], ['p1', 153, -18.2, .7, 0], ['p2', 163, -18.4, .74, 0]]) put(k, s, d, w, { kind: 2, foot: .94, flip: f, sway: .014, tone: 1.02 });
    for (const [k, s, d, w, f] of [['p2', 62, 10.5, .62, 0], ['p0', 57.5, 14.5, .66, 1], ['p1', 67.5, 15.5, .5, 0]]) put(k, s, d, w, { kind: 4, foot: .96, flip: f, sway: .008 });
    for (let k = 0; k < 56; k++) { const s = 34 + 140 * c(), d = 16 + 46 * c() ** 1.4; if (s < 58 && d < 24) continue; put('w' + Math.floor(c() * 6), s, d, .8 + .5 * c(), { flip: c() > .5, foot: .5, kind: 3 }); }
    this.list = L;
  }
  // kind: which of them, soft: how far out of focus
  sprigs(kind, soft, near = 2, cover = 1) {
    const V = this.v, c = V.cam; if (kind === 2) soft = Math.max(1, soft * V.common.view[1] / 648); const B = this.heap, L = []; for (const t of this.list) { if (t.kind !== kind) continue; const X = t.x - c.eye[0], Y = t.y - c.eye[1], z = X * c.fw[0] + Y * c.fw[1] + (t.z - c.eye[2]) * c.fw[2]; if (z < near || z > 95) continue; const x = X * c.rt[0] + Y * c.rt[1] + (t.z - c.eye[2]) * c.rt[2]; if (Math.abs(x) * 2 * c.f / c.W > z + t.w * c.f / c.W * 1.3) continue; L.push([z, t]); }
    L.sort((a, b) => b[0] - a[0]); let n = 0; const d = B.d; for (const [z, t] of L.slice(-B.most)) { const j = n++ * 16; d[j] = t.x; d[j + 1] = t.y; d[j + 2] = t.z; d[j + 3] = t.w; d.set(t.r, j + 4); d[j + 8] = .5; d[j + 9] = t.foot; d[j + 10] = t.sway; d[j + 11] = t.h; d[j + 12] = Math.min(1, (z - near) / 2) * cover; d[j + 13] = t.flip; d[j + 14] = t.tone; d[j + 15] = soft; } if (n) V.pour(B, n, 'sprig', { pic: this.tex.plants }, kind === 2 ? 0 : 1);
  }

  // ---------- Leaves on the screen ----------
  // one tree top, with its shade
  crown(n, k, x, y, w, turn, a, soft, tone, shade) {      // lod: a softness counts for a picture of 1295 lines
    const d = this.heap.d, { size, of } = this.bits.crowns, r = of[k], put = (x, y, w, a, dark, soft) => { const j = n++ * 16; d[j] = x; d[j + 1] = y; d[j + 2] = w; d[j + 3] = a; d[j + 4] = turn; d[j + 5] = r[3] / r[2]; d[j + 6] = dark; d[j + 7] = soft; d[j + 8] = r[0] / size[0]; d[j + 9] = r[1] / size[1]; d[j + 10] = r[2] / size[0]; d[j + 11] = r[3] / size[1]; d[j + 12] = d[j + 13] = d[j + 14] = tone; d[j + 15] = 0; };
    if (shade > 0) put(x + .022, y - .034, w * 1.03, a * shade, 1, Math.max(0, soft + 2.5 + this.lod)); put(x, y, w, a, 0, soft); return n;
  }
  pile(a) {      // where the tree tops lie, for a screen of this shape
    const key = a.toFixed(3); if (this.piled === key) return this.tops; this.piled = key; const K = 'abcdhijkmorz', g = .30 * Math.sqrt(a), nx = Math.ceil((a + g * .9) / g), ny = Math.ceil((1 + g * .9) / g), L = []; let i = 0; const c = () => chance(++i * 2.31 + 3), R = Math.hypot(a / 2, .5);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const X = (x - (nx - 1) / 2 + (y & 1 ? .25 : -.25) + (c() - .5) * .3) * g, Y = (y - (ny - 1) / 2 + (c() - .5) * .3) * g, r = Math.hypot(X, Y), o = Math.atan2(Y, X || .01) + (r < g * .7 ? (c() - .5) * 2 : 0), k = K[Math.floor(c() * 12)], b = this.bits.crowns.of[k], s = Math.sqrt(b[2] * b[2] / (b[2] * b[3])); const out = Math.min(Math.abs((a / 2) / (Math.cos(o) || 1e-3)), Math.abs(.5 / (Math.sin(o) || 1e-3))); L.push({ k, X, Y, w: g * (1.62 + .4 * c()) * s, turn: (c() - .5) * 2.4, ox: Math.cos(o), oy: Math.sin(o), out: Math.max(0, out - r) + g * 1.35, t: .16 + .62 * (1 - Math.min(1, r / R)) + .05 * c(), h: .78 + .5 * (1 - Math.min(1, r / R)) + .1 * c(), tone: .90 + .14 * c(), spin: (c() - .5) * .9 }); }
    L.sort((p, q) => p.t - q.t); return this.tops = L;
  }
  // the tree tops close over the picture, then the eye sinks between them
  leaves(q, time) {
    const V = this.v, a = V.w / V.h, B = this.heap, L = this.pile(a), lod = this.lod = Math.log2(V.h / 1295), T = this.tex, w = Math.max(a * 1.04, 1.04 * 1.792), G = ease(CLOSED - .06, 1.92, q), S0 = 1 / (1 - .86 * G), on = ease(.52, .78, q) * (1 - ease(1.32, 1.60, q)); V.state(1, 0, 0);
    if (on > 0) { const z = (1 + .08 * (1 - ease(.5, CLOSED, q))) * S0; V.use('canopy', { pic: T.canopy, at_: [.158 * w * (1 - z), -.094 * w / 1.792 * (1 - z), w * z, w * z / 1.792], a: on, gap: ease(1.0, 1.24, q), soft: Math.max(0, Math.log2(S0) * .8) }); this.gl.bindVertexArray(V.quad); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); }
    let n = 0; for (const t of L) {
      const c = ease(t.t - .40, t.t, q), z = 1 / Math.max(.10, 1 - t.h * G * .93), k = 1 - ease(2.3, 3.8, z), e = (z - 1) * .85, v = 1 + (z - 1) * 1.55; if (c <= 0 || k <= 0) continue; const o = t.out * (1 - c), b = .006 * Math.sin(time * .5 + t.t * 40), x = (t.X + b) * v + t.ox * (o + e * .45), y = t.Y * v + t.oy * (o + e * .45), w = t.w * z ** .8 * (1.22 - .22 * c); if (Math.abs(x) - w * .75 > a / 2 || Math.abs(y) - w * .75 > .5) continue;
      n = this.crown(n, t.k, x, y, w, t.turn + t.spin * (1 - c) + t.spin * .25 * G, k, Math.max(0, Math.log2(z) * .85 + lod) + (1 - c) * .5, t.tone, .62 * (1 - ease(1.5, 2.6, z))); }
    if (n) V.pour(B, n, 'top_', { pic: T.crowns, shade: [.105, .165, .085] }, 0);
  }
  // leaves that pass close by, from right to left, as wide as the picture and more.  They are far out of focus, so a small sheet is enough for them.  returns 2 while they hide everything
  passing(q) { const V = this.v, a = V.w / V.h, u = clamp((q - 6.42) / 1.26); if (u <= 0 || u >= 1) return 0; const len = a + 1.5, X0 = mix(a / 2 + .75, -a / 2 - len - .75, u); V.air_(1, () => this.sweep(a, len, X0)); return X0 < -a / 2 - .42 && X0 + len > a / 2 + .42 ? 2 : 1; }
  sweep(a, len, X0) {
    const V = this.v, B = this.heap, soft = Math.max(0, .95 + (this.lod = Math.log2(V.common.view[1] / 326))), K = 'hjidcakmzorm', g = .34, nx = Math.ceil(len / g); let n = 0; V.state(1, 0, 0);
    { const gl = this.gl, [w, h] = V.common.view, x0 = Math.max(0, Math.round((X0 + .28) * h + w / 2)), x1 = Math.min(w, Math.round((X0 + len - .28) * h + w / 2)); if (x1 > x0) { gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, 0, x1 - x0, h); gl.clearColor(.16, .245, .11, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); } }
    const put = (k, x, y, w, turn, tone, dark) => { if (Math.abs(x) - w * .75 > a / 2) return; n = this.crown(n, k, x, y, w, turn, 1, soft, tone, dark); };
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) { const e = i * 7 + j * 3 + pass * 131, r = v => chance(e * 1.7 + v), edge = Math.min(i, nx - 1 - i); const inset = pass === 0 && edge < 1 ? (i ? -.8 : .8) : 0; put(K[Math.floor(r(1) * 12)], X0 + (i + .5 + inset + (j & 1 ? .3 : -.2) + (r(2) - .5) * .5) * g, (j - 1.5) * .335 + (r(3) - .5) * .12, .62 + .22 * r(4) - (edge < 1 ? .14 : 0), (r(5) - .5) * 5, (pass ? .80 : .58) + .16 * r(6), pass ? .55 : 0); }
    if (n) V.pour(B, n, 'top_', { pic: this.tex.crowns, shade: [.10, .16, .08] }, 0);
  }
  // a picture that hangs in from the border of the screen
  hang(pic, x, y, w, h, turn, a, soft, flip = 1, tone = 1) { const V = this.v, d = this.heap.d; if (a <= 0) return; d.set([x, y, w, a, turn, h / w, 0, soft, flip > 0 ? 0 : 1, 0, flip, 1, tone, tone, tone, 0]); V.pour(this.heap, 1, 'top_', { pic, shade: [0, 0, 0] }, 0); }
  // petals and small leaves in the air
  petals(time, much, a) {
    if (much <= 0) return; const V = this.v, d = this.heap.d, { size, of } = this.bits.plants; let n = 0; const N = Math.round(26 * much); for (let i = 0; i < N; i++) { const r = v => chance(i * 3.7 + v), v = .030 + .026 * r(1), t = (time * v + r(2)) % 1, near = r(3), k = of['f' + (r(4) > .62 ? r(4) > .82 ? 3 : 2 : r(5) > .5 ? 1 : 0)], x = (r(6) - .5) * (a + .5) + .22 * t + .05 * Math.sin(time * (.6 + .5 * r(7)) + i), y = .62 - 1.24 * t + .02 * Math.sin(time * 1.3 + i * 2), w = (.013 + .022 * near ** 2) * (a < 1 ? .62 : 1), flat = .45 + .55 * Math.abs(Math.sin(time * (.8 + r(8)) + i)), j = n++ * 16; d.set([x, y, w, ease(0, .06, t) * ease(1, .94, t), i * 2.4 + Math.sin(time * .7 + i) * .9, k[3] / k[2] * flat, 0, near > .72 ? 1.2 : 0, k[0] / size[0], k[1] / size[1], k[2] / size[0], k[3] / size[1], 1, 1, 1, 0], j); }
    if (n) V.pour(this.heap, n, 'top_', { pic: this.tex.plants, shade: [0, 0, 0] }, 0);
  }

  // ---------- Drawing ----------
  draw(m, time, { calm = false, dry = false, bare = false, only = '' } = {}) {
    const V = this.v; V.begin({ dry }); const gl = this.gl, W = V.w, H = V.h, c = V.cam = camera(m, W, H), go = calm ? 3 : time, q = m.q, a = W / H;
    V.common = { time: go, wind: calm ? 0 : 1, noise: V.tex.noise, train: [m.nose - CARS.length, m.nose], view: [W, H], fog: [...HAZE, 1], far: [60, 520], focus: [40, 0], dim: [1, 1, 1, 1], lit: [1, 1, 1], part: [0, 1], hue: HAZE, thin: [60, 520], cars: seats(m.dale ? far : way, m.nose), tail: 0 };
    m.dale ? this.dale(m, c, go, { calm, bare }) : this.forest(m, c, go, { calm, bare, only }); if (m.mist > 0) { const k = ease(.08, .98, m.mist); V.end.cover = [...DUSK.map(v => v * k), k]; } V.finish(go, calm);
  }
  plane(prog, O, X, Z, set) { const gl = this.gl; this.v.use(prog, { O, X, Z, a: 1, ...set }); gl.bindVertexArray(this.v.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  // a layer of the first view on an upright plane over the line through a and b (each: metres along the track, metres beside it).  from, to: where it begins and ends on it (0: a, 1: b)
  layer(n, a, b, from, to, z0, z1, set) { const P = spot(...a), Q = spot(...b), A = P.map((v, i) => mix(v, Q[i], from)), B = P.map((v, i) => mix(v, Q[i], to)), k = this.box[n], { W, H } = HERO; this.plane('cast', [...A, z0], [B[0] - A[0], B[1] - A[1], 0], [0, 0, z1 - z0], { pic: this.tex[n], M: CAST, box: [k[0] / W, k[1] / H, k[2] / W, k[3] / H], ...set }); }
  // a layer that faces the first view, z metres away
  sheet(n, z, set, dx = 0, dy = 0, part = 1, outOf = place) { let [x0, y0, x1, y1] = this.box[n]; x1 = mix(x0, x1, part); const O = outOf(x0 + dx, y1 + dy, z), X = outOf(x1 + dx, y1 + dy, z), Z = outOf(x0 + dx, y0 + dy, z), s = (p, o) => p.map((v, i) => v - o[i]); this.plane('piece', O, s(X, O), s(Z, O), { pic: this.tex[n], uv: [0, 0, part, 1], ...set }); }

  forest(m, c, time, { calm, bare, only }) {
    const V = this.v, gl = this.gl, T = this.tex, q = m.q, W = c.W, H = c.H, a = W / H, I = [0, 1, 2], px = H / 1295, ride = ease(4, 5.2, q), lx = 2 * c.f / W, ly = 2 * c.f / H;
    // what is sharp: first the first view as a whole, then the train beside us
    const early = 1 - ease(1.2, 2.2, q); V.end.edge = .4; V.end.light = 1 + .035 * ease(CLOSED, 1.35, q); V.common.focus = [mix(40, 32, ride), (mix(0, 150, ride) + early * 60) * px]; const soft = V.common.focus;
    const air = LIGHT(q), pass = q > 6.4 ? this.passing(q) : 0; if (air.glow[1] + air.near[1] > .002) light(V, { sun: air.sun, glow: air.glow, warm: air.warm, rim: [...air.near, ...air.top], mist: air.mist, drift: [EYE.s(q) * .010, 0], time }); Object.assign(V.end, { lo: air.lo, hi: air.hi, rich: air.rich, glow: air.lift }); if (pass > 1) { V.sheet(); return V.lay(1); } if (q > 3.9 && q < 6.66) V.front(() => this.sprigs(2, mix(2.5, 5.5, ride), 5, 1 - ease(6.4, 6.64, q)));
    // mist among the trees far away (0) and behind the train (1), and the light
    const DR = inverse(c), hd = Math.hypot(c.fw[0], c.fw[1]), g = [c.fw[0] / hd, c.fw[1] / hd, 0], azi = Math.atan2(c.fw[0], c.fw[1]), board = (i, Z, band, size, much, more) => haze(V, i, DR, { plane: [...g, dot(g, c.eye) + Z], along: [g[1], -g[0], 0], band, size, slide: (azi * Z + EYE.s(q) * .9) / size[0], low: air.low, high: air.high, lit: air.lit, sun: [air.sun[0] * .8, .45, 1.3, .85], much, time, ...more });
    board(0, 96, [1.5, 26, FLOOR - 5, FLOOR - .3], [70, 30, 10, .6], air.far, { wind: [.004, 0] }); if (air.back > .003) board(3, 38, [-.2, 7.5, FLOOR - .9, FLOOR + .15], [34, 12, 4, .75], air.back, { wind: [.007, 0] });
    V.sheet(); V.state(0, 2, 0); { const R = c.rt.map((v, i) => v - dot(c.rt, c.fw) * c.fw[i]), U = c.up.map((v, i) => v - dot(c.up, c.fw) * c.fw[i]), b0 = dot(c.rt, c.fw), b1 = dot(c.up, c.fw);      // screen -> direction
      const i0 = R.map(v => v / lx), i1 = U.map(v => v / ly), i2 = I.map(i => c.fw[i] - R[i] * b0 - U[i] * b1), s = this.box.hills; V.use('hills', { i0, i1, i2, pic: T.hills, span: s, mid: HERO_AZ, soft: 1 + 2.2 * ride * px }); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    V.state(1, 0, 0); V.common.fog = [...HAZE, 0];
    // the light trees behind the meadow: as painted, and further along the line once more
    this.sheet('light', 128, { lit: [1, 1, 1] }); if (q > 3.3) this.rows(q);
    V.common.fog = [...HAZE, 1]; V.state(0, 1, 1); const M = CAST; V.use('turf', { ground: T.ground, stones: T.stones, M }); gl.bindVertexArray(this.turf[0]); gl.drawElements(gl.TRIANGLES, this.turf[1], gl.UNSIGNED_INT, 0); gl.bindVertexArray(this.rails); gl.drawArrays(gl.TRIANGLES, 0, this.railN); V.lay(0);
    if (q > 3.35) this.sprigs(3, 1);
    V.state(1, 0, 0); this.sheet('tall', 80, {}, 0, 0, .305); this.layer('tall', [4, 28.9], [52.5, 8.5], 0, 1, -3.2, 62, {}); this.layer('tall', [52.5, 8.5], [60, 8.7], 0, 1, -1.2, 62, {}); if (q > 3.3) { this.walls(); this.sprigs(4, 1); V.state(1, 0, 0); }
    if (air.back > .003) V.lay(3); if (!bare && m.nose > -118) { V.common.fog = [...air.high, .8]; V.common.far = [70, 300]; V.state(0, 1, 1); this.cars.draw(V.common.cars); V.common.fog = [...HAZE, 1]; V.common.far = [60, 520]; }
    if (!bare) this.wires(0);
    V.state(1, 1, 0); this.sheet('middle', 134, {}); V.state(1, 0, 0); this.layer('left', [36, -16.4], [-6.5, -5.5], -.65, 1.8, -3, 32, {}); if (q > 3.2) this.sprigs(0, 1); if (a < 1.72 && q < 4.6) this.sprigs(1, 1);
    // over us
    const t = clamp((1.7778 - a) / 1.3), up = this.over(a), sw = Math.sin(time * .55) * 5 + Math.sin(time * 1.27) * 2.4; if (q < 5) {      // while the eye sinks it comes in from above
      const e = EL(q) * RAD, S = Math.sin(e), C = Math.cos(e), s0 = Math.sin(-67 * RAD), c0 = Math.cos(-67 * RAD), F = [s0 * C, c0 * C, -S], U = [s0 * S, c0 * S, C], eye = [HERO.eye[0], HERO.eye[1], EYE.z(q)]; if (q > 1.05) this.sheet('bough', 17, {}, up[0] + sw * .6, up[1] + sw * .25 - 14 - 1100 * (1 - ease(1.15, 2.1, q)), 1, q > 2.4 ? place : (x, y, z) => eye.map((v, i) => v + (F[i] + HERO.rt[i] * (x - HERO.W / 2) / HERO.f + U[i] * (HERO.c * HERO.H - y) / HERO.f) * z));
    }
    const gone = ease(3.36, 3.98, q); if (gone < 1 && q > 1.1) { const h = 1967 * a / (HERO.W * Math.min(1, (a / 1.7778) ** .757)) * mix(1, .62, clamp((1.2 - a) / .6)), w = h * 1166 / 1967, i = 1 - ease(1.3, 2.0, q); this.hang(T.twigs, a / 2 - w / 2 + gone * w * 1.25 + i * .12, .5 - h / 2 + .012 + gone * .16 + i * .16, w * 1.02, h * 1.02, .006 * Math.sin(time * .7) + gone * .10, 1, .6 + gone * 1.6); }
    if (!only) { grains(V, V.speck, 130, { box: 26, big: .0040, near_: [7, 0], drift: [time * .22 + EYE.s(q) * 0, 0, time * .06], hue: [1, .95, .76, .9 * ease(1.4, 2.1, q) * (1 - ease(6.2, 6.8, q))] }); this.petals(time, .34 * ease(1.5, 2.2, q) * (1 - ease(6.2, 6.8, q)), a); if (q < 2.1) this.leaves(q, time); if (pass) V.lay(1); }
  }
  over(a) { const tall = clamp((1.2 - a) / .6), w = HERO.W * Math.min(1, (a / 1.7778) ** .757), h = w / a, n = clamp((1.95 - a) / .5); return [(HERO.W - w) / 2 - tall * 1010 - n * 60, Math.min(0, HERO.c * HERO.H - (HERO.c + .05 * tall) * h) - tall * 210 - n * 50]; }      // where the corner of the picture lies on screens that show less to the sides and more above
  // the two forest walls beside the ride
  walls() { const wall = (n, s, d, z = 0) => { const [x0, y0, x1, y1] = this.box['wall_' + n], K = 1 / 121, A = spot(s + x0 * K, d), B = spot(s + x1 * K, d), b = FLOOR + z - (y1 - 2408) * K, t = FLOOR + z - (y0 - 2408) * K; this.plane('piece', [...A, b], [B[0] - A[0], B[1] - A[1], 0], [0, 0, t - b], { pic: this.tex[n], uv: [0, 0, 1, 1] }); }; this.v.state(1, 0, 0); wall('kachnar', 52.6, 15); wall('banyan', 102.2, 14); wall('kachnar', 146.5, 15.5); }
  // light trees in the distance, further along the line
  rows() { const [x0, y0, x1, y1] = this.box.light, K = 1 / 26, put = (s, d, flip, k, u0 = 0, u1 = 1) => { const L = (x1 - x0) * K * k * (u1 - u0), A = spot(s, d), B = spot(s + L, d), h = (y1 - y0) * K * k, b = FLOOR - 1.2 * k; this.plane('piece', [...A, b], [B[0] - A[0], B[1] - A[1], 0], [0, 0, h], { pic: this.tex.light, uv: flip ? [u1, 0, u0, 1] : [u0, 0, u1, 1], lit: [1, 1, 1] }); }; put(-44, 112, false, .62, .47, 1); put(22, 104, true, .62, .30, 1); put(110, 100, false, .62, .0, .52); put(176, 108, false, .62, .47, 1); }
  wires(i) { const gl = this.gl, V = this.v; V.state(1, 1, 1); V.use('line', {}); gl.bindVertexArray(this.lines[i][0]); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.lines[i][1]); }

  dale(m, c, time, { calm, bare }) {
    const V = this.v, gl = this.gl, T = this.tex, q = m.q, a = c.W / c.H, [x, y, w, h] = c.win, { W, H } = DALE, px = c.W / w; V.end.edge = .4; V.end.light = 1.035; const pass = q < 7.7 ? this.passing(q) : 0; const air = LIGHT2(q); if (air.glow[1] + air.near[1] > .002) light(V, { sun: air.sun, glow: air.glow, warm: air.warm, rim: [...air.near, ...air.top], mist: air.mist, drift: [q * .012, 0], time }); Object.assign(V.end, { lo: air.lo, hi: air.hi, rich: air.rich, glow: air.lift }); if (pass > 1) { V.sheet(); return V.lay(1); } const DR = inverse(c), hd = Math.hypot(DALE.fw[0], DALE.fw[1]), g = [DALE.fw[0] / hd, DALE.fw[1] / hd, 0], look = { along: [g[1], -g[0], 0], low: air.low, high: air.high, lit: air.lit, sun: [air.sun[0], .55, 1.6, .85], time };
    V.air_(0, () => { layer(V, DR, { ...look, plane: [...g, 1000], band: [26, 120, -44, 4], size: [420, 120, 46, .55], wind: [.0022, 0], much: air.much }); layer(V, DR, { ...look, plane: [...g, 430], band: [-12, 16, -64, -34], size: [170, 40, 14, 1], gaps: [.46, .70], wind: [.0045, 0], much: air.much * .72 }); });
    V.sheet(); V.state(0, 0, 0); V.use('dale', { pic: T.valley, win: [x / W, y / H, w / W, h / H], veil: V.airs[0].t, part: V.airs[0].part }); gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    V.common.fog = [.90, .945, .875, 1]; V.common.hue = [.90, .945, .875]; V.common.far = [120, 700]; V.common.thin = [90, 520];
    if (!bare) { this.wires(1); this.train(m, c); V.state(0, 0, 0); V.use('wall', { pic: T.valley, M: CAST2 }); gl.bindVertexArray(this.wall[0]); gl.drawArrays(gl.TRIANGLES, 0, this.wall[1]); }
    this.mist(m, c, time, mixed(air.high, [1, 1, 1], .35)); this.birds(m, c, time);
    const e = ease(11.2, 12.5, q), sm = a < 1 ? .43 : 1, s1 = .007 * Math.sin(time * .7), s2 = .006 * Math.sin(time * .6 + 1); if (e > 0) { const i = 1 - e; const bw = .92 * sm, bh = bw * 1516 / 2431; this.hang(T.bough, -a / 2 + bw / 2 - i * .55, .5 - bh / 2 + i * .32, bw, bh, s2 * .6, 1, .8); const h = .74 * sm, w = h * 1166 / 1967; this.hang(T.twigs, a / 2 - w / 2 + .004 + i * w * 1.3, .5 - h / 2 + .012 + i * .2, w, h, s1 + i * .12, 1, .7); const [x0, y0, x1, y1] = this.box.spray, w2 = .40 * sm, h2 = w2 * (y1 - y0) / (x1 - x0); this.hang(T.spray, -a / 2 + w2 / 2 - .006 - i * w2 * 1.3, -.5 + h2 / 2 + (a < 1 ? .10 : -.02) - i * .2, w2, h2, s2 - i * .12 - .10, 1, .9, -1); }
    this.petals(time, .25 + .75 * e, a); if (pass) V.lay(1);
  }
  train(m, c) {
    const V = this.v, gl = this.gl, S = V.common.cars, mid = S.slice(16, 18), D = Math.hypot(mid[0], mid[1]), A = Math.atan2(30, D) / RAD; V.state(0, 1, 1); V.use('train5', { nose: 0, side: V.tex.side, sidemask: V.tex.sidemask, sheet: V.tex.sheet, R0: V.rows[0], R1: V.rows[1], R2: V.rows[2], angle: A, sink: 1 - ease(12, 20, A), small: .35 * ease(170, 420, D) }); V.body(); gl.bindVertexArray(this.under[0]); gl.drawElements(gl.TRIANGLES, this.under[1], gl.UNSIGNED_SHORT, 0); this.cars.draw(S, { ends: true });
  }
  // thin mist drifts over the far part of the valley
  mist(m, c, time, hue) { const V = this.v; if (!V.tex.soft) return; let n = 0; const Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(q => [...q, .5, .5]); for (let i = 0; i < 15; i++) { const r = v => chance(i * 5.3 + v), y = 380 + 820 * r(1), w = 150 + 190 * r(2), X = (r(3) - .56) * y * 1.7 + 26 * Math.sin(time * .035 + i * 2) + ((time * 1.7 + i * 37) % 60 - 30) * .4; n = V.puff(n, [X, y, 5 + 12 * r(4)], w, w * .15, 0, Q[i % 4], hue, .30 + .24 * r(5)); } V.pour(V.some, n, 'puff', { pic: V.tex.soft }, 0); }
  // small white birds
  birds(m, c, time) {
    const V = this.v; if (!V.tex.birds || !V.has.birds) return; let n = 0; const F = [[-150, 170, 168, 40, 5, .10, 7.5], [130, 330, 250, 46, 6, 2.86, 8.5]]; F.forEach(([x0, y0, len, z0, N, h, v], g) => { const t = ((time * v + 60 + g * 90) % (len + 60)) / len; for (let i = 0; i < N; i++) { const e = i - (N - 1) * .38, x = x0 + Math.cos(h) * (t * len - Math.abs(e) * 5) - Math.sin(h) * e * 4.4, y = y0 + Math.sin(h) * (t * len - Math.abs(e) * 5) + Math.cos(h) * e * 4.4, z = z0 + e * 1.1 + Math.sin(time * .7 + i * 1.9 + g) * .8, al = ease(-.02, .06, t) * ease(1.03, .94, t), beat = (time * (1.9 + .3 * chance(i + g * 9)) + chance(i * 11 + g)) % 1, glide = chance(Math.floor(time * .35 + i * .37) + i * 13) > .72, f = glide ? 1 : [0, 1, 2, 3, 2, 1][Math.floor(beat * 6)], right = Math.cos(h) * c.rt[0] + Math.sin(h) * c.rt[1] >= 0, cell = right ? [f / 8, 0, 1 / 8, 1] : [f / 8 + 1 / 8, 0, -1 / 8, 1]; if (al > 0) n = V.puff(n, [x, y, z], 7.4, 7.4, 0, cell, [1, 1, .985], al); } }); if (n) V.pour(V.some, n, 'puff', { pic: V.tex.birds }, 0);
  }
}
const HERO_AZ = -67 * RAD;
