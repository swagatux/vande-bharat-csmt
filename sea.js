// Scene 3, second half: the white becomes the foam of the sea. The Pamban bridge from the side, its middle part comes down for the train,
// then the train comes over the sea towards the eye, and the eye rises until it looks straight down on the water.
import { GLSL, VIEW, NOISE, CARS, clamp, mix, ease, chance } from './valley.js';
import { FOG, RAD, line, dot, inverse, wide } from './bridges.js';
import { picture } from './feed.js';
import { script, haze, light, glints } from './air.js';

// ---------- Settings ----------
export const PART = { waves: 1.5, lift: 2.6, front: 2.6, up: 2.3, high: 1.2 };                    // length of each part, in screen heights of scroll
export const LENGTH = Object.values(PART).reduce((a, b) => a + b, 0);
const SEA = -10.5, SPAN = 18.3, REPEAT = 54.9, HALF = 36.3;                                        // height of the water, metres from pillar to pillar, metres of the painted strip, half of the middle part
const RUN  = line([0, -210], [1.5, -152], [2.65, -78], [3, -42], [4.1, 36], [5.6, 88], [6.7, 106], [9, 176], [10.2, 212], [11.3, 246]);          // front of the train
const OFF  = line([0, 198], [1.5, 138], [2.65, 56], [3.3, 15], [4.1, -9], [5.7, -5.5], [6.7, -5], [7.5, -8], [8.3, -18], [9, -38], [10.2, -49]);   // the place that the eye looks at, from there
const AZ   = line([0, 0], [3.9, 0], [4.9, -34], [5.8, -60], [6.7, -58], [7.5, -52], [8.3, -44], [9, -36], [10.2, -33]), EL = line([0, 0], [3.9, 0], [5, 3], [5.8, 4.6], [6.45, 6], [7.4, 34], [8.2, 64], [9, 88], [10.2, 90]);      // direction, height angle
const WIDE = line([0, 8.5], [1.5, 8.15], [2.65, 7.25], [4.1, 6.35], [5.8, 4.42], [6.6, 4.14], [7.5, 4.75], [8.3, 5.8], [9, 6.65], [10.2, 7.1], [11.3, 7.16]), FIELD = line([0, 38], [2, 38], [4.1, 33], [5.8, 26], [10.2, 26]);      // metres across the picture (as a power of two), field of view
const TALL = line([0, 13], [1.5, 10.5], [2.65, 8], [4.1, 5.2], [5.8, 1.9], [6.7, 1.9], [8.2, .8], [10.2, 0]), LEVEL = line([0, .5], [1.5, .53], [2.65, .575], [4.1, .55], [5.8, .5], [10.2, .5]);
// The light, by scroll (the words are explained in valley.js).  hz: colour of the air over the water, glit: how much the sun glitters on it, and how wide
const LIGHT = script([
  [0,    { lo: [.95, 1.00, 1.12], hi: [1.03, 1.00, .98], rich: 1.16, lift: [.010, .005, .012], sun: [1.75, 1.15], glow: [1.10, .30], warm: [1, .78, .62], low: [1, .74, .76], high: [1, .82, .74], lit: [1, .89, .74], much: .62, near: [.50, .30], mist: [.92, .88, 1], shade: 0, glit: 1, wide: .8, hz: [.99, .835, .805] }],
  [3.9,  { lo: [.95, 1.00, 1.12], hi: [1.03, 1.00, .98], rich: 1.16, lift: [.008, .004, .010], sun: [1.75, 1.15], glow: [1.10, .28], warm: [1, .78, .62], low: [1, .74, .76], high: [1, .82, .74], lit: [1, .89, .74], much: .62, near: [.46, .28], mist: [.93, .87, .98], shade: 0, glit: 1, wide: .8, hz: [.99, .835, .805] }],
  [5.9,  { lo: [.96, 1.00, 1.12], hi: [1.03, 1.00, .98], rich: 1.14, lift: [.006, .003, .010], sun: [2.10, 1.15], glow: [1.30, .30], warm: [1, .80, .64], low: [1, .75, .78], high: [1, .82, .75], lit: [1, .89, .75], much: .66, near: [.42, .28], mist: [.96, .86, .95], shade: 0, glit: 1, wide: 1.2, hz: [.99, .835, .81] }],
  [7.1,  { lo: [.96, 1.00, 1.13], hi: [1.03, 1.00, .98], rich: 1.14, lift: [.004, .002, .008], sun: [2.60, .90], glow: [1.30, .0], warm: [1, .82, .66], low: [1, .80, .80], high: [1, .86, .80], lit: [1, .90, .78], much: 0, near: [.36, .22], mist: [.98, .89, .95], shade: .10, glit: .9, wide: 3, hz: [.99, .835, .81] }],
  [7.2,  { lo: [.96, 1.00, 1.13], hi: [1.03, 1.00, .98], rich: 1.14, lift: [.004, .002, .008], sun: [-2.55, .75], glow: [1.50, .0], warm: [1, .82, .66], low: [1, .80, .80], high: [1, .86, .80], lit: [1, .90, .78], much: 0, near: [.36, .22], mist: [.98, .89, .95], shade: .10, glit: .9, wide: 3, hz: [.99, .835, .81] }],
  [9.0,  { lo: [.96, 1.00, 1.14], hi: [1.04, 1.00, .97], rich: 1.14, lift: [.006, .003, .010], sun: [-2.45, .80], glow: [1.80, .42], warm: [1, .79, .58], low: [1, .80, .80], high: [1, .86, .80], lit: [1, .90, .78], much: 0, near: [.40, .22], mist: [1, .87, .89], shade: .20, glit: 1, wide: 3, hz: [.99, .835, .81] }],
]);
const HAZE = [.955, .875, .825], YELLOW = [.93, .74, .34], INK = [.30, .29, .34];

// ---------- Waves ----------
// The water is covered with single painted waves (kind 1) and groups of level strokes (kind 0), cut out of the paintings: waves.webp. Each one has its own place on the water and stands upright to the eye, so it stays as sharp as it was painted, at every zoom.
// Every size has a grid of places of its own. How many of them are in use depends on the distance, so the water is covered evenly; a size comes and goes softly when it gets too small or too big for its place in the picture.
const SIZES = Array.from({ length: 9 }, (_, i) => 2.6 * 1.6 ** i), COVER = [1.5, .80], BROAD = [[.085, .62], [.044, .42]], FLAT = [.115, .20];      // widths in metres;  how densely each kind covers the water;  how broad it should be in the picture: at the horizon, and how much more further down;  its height, by its width
const hash = (x, y, k) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 1442695041) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }, soft = (a, b, v) => { v = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return v * v * (3 - 2 * v); };

// the light grows weaker (k: 1 all of it, 0 nothing), so that nothing jumps where another scene takes its place
const dim = (a, k) => k >= 1 ? a : { ...a, lo: a.lo.map(v => mix(1, v, k)), hi: a.hi.map(v => mix(1, v, k)), rich: mix(1, a.rich, k), lift: a.lift.map(v => v * k), glow: [a.glow[0], a.glow[1] * k], near: [a.near[0], a.near[1] * k], shade: a.shade * k };
export function moment(q) { return { q, nose: RUN(q), lift: 17 * (1 - ease(1.55, 2.7, q)), az: AZ(q), el: EL(q), white: 1 - ease(.04, .42, q) }; }

// ---------- Camera ----------
function camera(m, W, H) {
  const a = W / H, q = m.q, w = wide(2 ** WIDE(q), a), D = 2 ** WIDE(q) / 2 / Math.tan(FIELD(q) * RAD / 2), f = W / w * D, tall = clamp((1.05 - a) / .5), az = m.az * RAD, el = m.el * RAD, roll = 30 * tall * ease(7.4, 9.2, q) * RAD, T = [m.nose + mix(OFF(q), OFF(q) + 1.2, tall), 0, TALL(q)], cy = LEVEL(q);
  const s = Math.sin(az), c = Math.cos(az), S = Math.sin(el), C = Math.cos(el), R = Math.cos(roll), Q = Math.sin(roll), fw = [s * C, c * C, -S], r0 = [c, -s, 0], u0 = [s * S, c * S, C], rt = r0.map((v, i) => v * R + u0[i] * Q), up = u0.map((v, i) => v * R - r0[i] * Q), eye = T.map((v, i) => v - fw[i] * D);
  return { W, H, f, w, D, el: m.el, az: m.az, low: Math.tan(Math.min(1.2, el + Math.atan((1 - cy) * H / f))), eye, fw, rt, up: up.map((v, i) => v + (1 - 2 * cy) / (2 * f / H) * fw[i]), near: Math.max(.5, D * .06), far: 4000 };
}

// ---------- Programs ----------
const PROJECT = `vec3 onto(vec4 m[3], vec3 P){ vec4 q = vec4(P, 1.); return vec3(dot(m[0], q), dot(m[1], q), dot(m[2], q)); }
`;
Object.assign(GLSL, {
  // sky and water: two paintings with a horizon, side by side, and one from straight above. A painting with waves is thrown onto the water from a place that the eye passes, then from the next one.
  sea: [`out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(v, .99999, 1.); }`, `in vec2 v; out vec4 o; uniform vec3 i0, i1, i2, eye, fw, eA, eB; uniform sampler2D side, ahead, top; uniform vec2 train, over, view; uniform vec4 shift; uniform float time, zoom, both, far_, deck, ring; ${NOISE}${FOG}
const float F = 1.12282, G = 2.01172, HZ = .48307;
// where a direction lies in the two paintings.  Every look-up is told the size of a pixel by the directions of its neighbours to the right and above, never by the graphics card: at the horizon it would not know
vec3 dir(float x, float y){ return normalize(i0 * x + i1 * y + i2); }
vec3 water(vec3 d){ return eye + d * ((${SEA.toFixed(1)} - eye.z) / min(d.z, -.0004)); }
vec2 inA(vec3 d, float Z){ float t = max(d.y, .02); return vec2(.5 + F * d.x / t / Z, HZ - G * d.z / t / Z); }
vec2 inB(vec3 d, float Z){ const float c = .69466, z = -.71934; float t = max(d.x * z + d.y * c, .02); return vec2(.5 + F * (d.x * c - d.y * z) / t / Z, HZ - G * d.z / t / Z); }
vec3 two(vec3 d, vec3 dx, vec3 dy, float Z, vec2 off, float b){ float w = smoothstep(-.355, -.450, atan(d.x, d.y)); vec3 k = vec3(0.);
  if (w < 1.) { vec2 a = inA(d, Z), x = inA(dx, Z) - a, y = inA(dy, Z) - a; a += off; a.y = clamp(a.y, .004, .996); k = textureGrad(side, a, x * b, y * b).rgb * (1. - w); }
  if (w > 0.) { vec2 a = inB(d, Z), x = inB(dx, Z) - a, y = inB(dy, Z) - a; a += off; a.y = clamp(a.y, .004, .996); k += textureGrad(ahead, a, x * b, y * b).rgb * w; } return k; }
// the water from above.  Its strokes are taken from the painting in such a size that they are always about as big as they were painted; from one size to the next they go over softly.  The light and dark places under them come from the same painting, laid out much bigger
const mat2 TURN = mat2(.6428, .7660, .7660, -.6428);
vec3 fine(vec2 p, vec2 x, vec2 y, float i, float b){ float size = 24. * exp2(i); vec2 s = vec2(size, size * .53076), u = (TURN * p + vec2(i * 7.31, i * 3.17)) / s, dx = TURN * x * b / s, dy = TURN * y * b / s; return textureGrad(top, u, dx, dy).rgb - textureGrad(top, u, dx * 40., dy * 40.).rgb; }
vec3 above(vec2 p, vec2 x, vec2 y, float b){ float l = log2(2048. * sqrt(length(x) * min(length(y), length(x) * 2.2)) * .92 / 24.), i = floor(l), f = smoothstep(.25, .75, l - i); vec2 s = vec2(176., 93.4138); vec3 k = textureLod(top, (TURN * p + 47.) / s, 5.6).rgb; if (f < 1.) k += fine(p, x, y, i, b) * (1. - f); if (f > 0.) k += fine(p, x, y, i + 1., b) * f; return clamp(k, 0., 1.); }
void main(){ vec2 one = 2. / view; vec3 d = dir(v.x, v.y), dx = dir(v.x + one.x, v.y), dy = dir(v.x, v.y + one.y); float sky = max(1., focus.y / focus.x); vec3 k;
  if (d.z > -.0004) k = two(d, dx, dy, 1., vec2(0.), sky + max(0., d.z / d.y - .24) * 60.);
  else { vec3 W = water(d), X_ = water(dx), Y_ = water(dy); float l = length(W - eye), z = l * dot(d, fw), b = min(unsharp(z), 14.); vec2 gx = X_.xy - W.xy, gy = Y_.xy - W.xy; vec2 n = vec2(textureGrad(noise, W.xy * vec2(.011, .027) + time * vec2(.008, .013), gx * vec2(.011, .027), gy * vec2(.011, .027)).r, textureGrad(noise, W.yx * vec2(.041, .017) - time * vec2(.011, .006), gx.yx * vec2(.041, .017), gy.yx * vec2(.041, .017)).g) - .5; float down = -d.z / length(d.xy), use = smoothstep(over.x, over.y, down); k = vec3(0.);
    if (use < 1.) { float q = max(b, mix(1., 26., smoothstep(.008, .060, down))); vec3 A = two(W - eA, X_ - eA, Y_ - eA, zoom, vec2(shift.x, 0.), q), B = two(W - eB, X_ - eB, Y_ - eB, zoom, vec2(shift.y, 0.), q); k = mix(A, B, both); }
    if (use > 0.) k = mix(k, above(W.xy + n * .30, gx, gy, b), use);
    // white water around the piles
    if (ring > 0.) { float ax = abs(W.x), X = ax - 44.6, d = 99., id = 0.; if (X > 9.15 && X < 1055.) { id = floor((X + 9.15) / 18.3); d = length(vec2(X - id * 18.3, abs(W.y) - 1.75)); }
      if (ax > 34. && ax < 60.) { float e = min(min(min(abs(ax - 37.6), abs(ax - 41.)), min(abs(ax - 46.6), abs(ax - 52.))), abs(ax - 55.6)); d = min(d, length(vec2(e, abs(abs(W.y) - 4.3) - 2.1))); }
      d -= .72; if (d < 3.4) { float px = (length(gx) + length(gy)) * .5, soft = .06 + px * .5; vec2 q = W.xy * .062 + id * .37; float g1 = textureGrad(noise, q + time * vec2(.0040, -.0030), gx * .062, gy * .062).r, g2 = textureGrad(noise, q * vec2(2.1, 2.6) - time * vec2(.0060, .0050), gx * .13, gy * .16).g, g3 = textureGrad(noise, q * 5.3 + time * vec2(.006, .008), gx * .33, gy * .33).r, h = g1 * .46 + g2 * .36 + g3 * .18, breath = .5 + .5 * sin(time * 1.1 + id * 2.4);
        float near_ = smoothstep(soft, -soft, d - (.42 + .30 * breath) - (h - .5) * 3.4), wave = fract(d * .55 - time * .17 + h * 1.3 + id * .3), arc = smoothstep(soft, -soft, abs(wave - .5) - .15 + d * .045) * smoothstep(3.1, 1.2, d) * smoothstep(.44 - soft, .50 + soft, g2 * .6 + g1 * .4), f = max(near_, arc * .9); f = mix(f, smoothstep(2.2, .2, d) * .75, smoothstep(.3, .9, px));
        k = mix(k, mix(vec3(.70, .80, .90), vec3(1., .995, .965), smoothstep(-.35, .30, .75 - d + (h - .5) * 3.)), f * ring); } }
    // what the bridge and the train keep the sun from
    vec2 e = n * vec2(.8, 1.3); float y = W.y + e.y, x = W.x + e.x, s1 = smoothstep(2.4, 3.6, y) * smoothstep(10.2, 9.0, y) * .8, s2 = smoothstep(5.7, 6.9, y) * smoothstep(13.0, 11.6, y) * smoothstep(train.x - 11., train.x - 9., x) * smoothstep(train.y - 9., train.y - 12., x); k *= mix(vec3(1.), vec3(.56, .70, .78), max(s1, s2) * deck);
    k = mix(k, fog.rgb, far_ * (1. - exp(-l / 900.))); }
  o = vec4(k, 1.); }`],
  // an upright painted piece of the bridge
  pane: [`in vec4 Q; out vec2 u; out vec3 p; uniform vec3 O, X, Z; uniform vec4 uv; ${VIEW} void main(){ p = O + X * Q.x + Z * Q.y; u = mix(uv.xy, uv.zw, vec2(Q.x, 1. - Q.y)); gl_Position = see(p); }`, `in vec2 u; in vec3 p; out vec4 o; uniform sampler2D pic; uniform vec4 tint; uniform vec3 eye, fw, dim; uniform float a, floor_, leg; ${FOG}
void main(){ float z = dot(p - eye, fw), x = abs(p.x); vec4 k = tex(pic, vec2(u.x, clamp(u.y, .002, .998)), z) * a; bool gone = p.z < floor_ || (leg > .5 && x > 42.7 && p.z < -.1 && p.z > -3.15 && (x < 42.6 + (15.6 - p.z) * .6237 || x > 42.75 + (24. - p.z) * .5333)); if (gone || k.a < .03) discard; vec3 c = k.rgb / k.a * dim; c = mix(c, tint.rgb, tint.a); c = mix(c, vec3(.36, .56, .60), smoothstep(-9.2, -10.6, p.z) * .55); o = vec4(misty(c, z) * k.a, k.a); }`],
  // the same piece, upside down in the water
  glass: [`in vec4 Q; out vec2 u; out vec3 p; uniform vec3 O, X, Z; uniform vec4 uv; ${VIEW} void main(){ p = O + X * Q.x + Z * Q.y; u = mix(uv.xy, uv.zw, vec2(Q.x, 1. - Q.y)); p.z = ${(2 * SEA).toFixed(1)} - p.z; gl_Position = see(p); }`, `in vec2 u; in vec3 p; out vec4 o; uniform sampler2D pic; uniform vec2 size; uniform float a, time; ${NOISE}
void main(){ float h = ${SEA.toFixed(1)} - p.z; float n = texture(noise, vec2(p.x * .012, p.z * .16 + time * .035)).r - .5, m = texture(noise, vec2(p.x * .05 + .4, p.z * .43 - time * .05)).g; vec2 q = u + vec2(n * (.5 + h * .13), 0.) / size; vec4 k = texture(pic, vec2(q.x, clamp(q.y, .002, .998)), 1.2); if (h < 0.) discard; o = k * a * smoothstep(34., 0., h) * smoothstep(.30, .56, m + .16) * vec4(.80, .90, .95, 1.); }`],
  // deck, rails, pillars.  Q.w: 0 painted deck, 3 rail, 4 pale steel, 5 concrete from above, 6 pile, 7 head of a pillar, 8 block under a tower
  plank: [`in vec4 Q; in vec3 N; out vec3 p, n; flat out int m; ${VIEW} void main(){ p = Q.xyz; n = N; m = int(Q.w + .5); gl_Position = see(p); }`, `in vec3 p, n; flat in int m; out vec4 o; uniform sampler2D top, strip, block; uniform vec3 eye, fw; uniform vec2 train; ${NOISE}${FOG}
void main(){ vec4 k = vec4(1.); float z = dot(p - eye, fw), g = texture(noise, vec2(p.x * .11 + p.y * .7, p.z * .23 + p.y * .13)).r;
  if (m == 0) { k = tex(top, vec2(p.x / 7.9015, .5 - p.y / 5.5), z); float q = smoothstep(train.x - .5, train.x + .5, p.x) * smoothstep(train.y + .4, train.y - 1.4, p.x), y = smoothstep(1.75, 1.35, abs(p.y)) * .66 + smoothstep(3.6, 1.2, p.y) * smoothstep(1.2, 1.5, p.y) * .42; k.rgb *= mix(vec3(1.), vec3(.44, .47, .62), q * y); }
  else if (m >= 6) { vec3 r = normalize(cross(fw, vec3(0., 0., 1.))); float h = clamp((8.4239 - p.z) / 20.9456, .002, .998);
    if (m == 6) { float a = clamp(dot(normalize(n), r), -1., 1.); k = tex(strip, vec2((27.45 + a * .70) / 54.9, h), z); k.rgb *= .84 + .16 * clamp(dot(normalize(n), vec3(.8, -.6, 0.)) + .6, 0., 1.) + .06 * g; k.rgb = mix(k.rgb, vec3(.36, .56, .60), smoothstep(-9.0, -10.6, p.z) * .6); }
    else if (m == 7) { float a = abs(n.x) > abs(n.y) ? p.y / 3.1 * 1.62 : (p.x > 0. ? mod(p.x - 44.6 + 9.15, 18.3) - 9.15 : 9.15 - mod(-p.x - 44.6 + 9.15, 18.3)); k = tex(strip, vec2((27.45 + a) / 54.9, h), z); k.rgb /= max(k.a, .3); k.a = 1.; if (abs(n.x) > abs(n.y)) k.rgb *= 1.12; }
    else { k = tex(block, abs(n.x) > .5 ? vec2((44.5 + (p.y + 7.6) * .8 + 62.) / 124., (39.7765 - p.z) / 52.997) : vec2((clamp(p.x, -57.9, 57.9) + 62.) / 124., (39.7765 - p.z) / 52.997), z); k.rgb /= max(k.a, .3); k.a = 1.; if (abs(n.x) > .5) k.rgb *= 1.12; } }
  else k.rgb = (m == 3 ? (n.z > .5 ? vec3(.86, .81, .76) : vec3(.46, .31, .25)) : m == 4 ? mix(vec3(.76, .74, .82), vec3(.97, .94, .89), .5 + .5 * dot(n, vec3(.62, -.30, .72))) : vec3(0.)) * (.93 + .14 * g);
  if (m == 3) k.rgb *= mix(vec3(1.), vec3(.50, .47, .56), smoothstep(train.x - .5, train.x + .5, p.x) * smoothstep(train.y + .4, train.y - 1.4, p.x));      // the rails under the train lie in its shade
  if (m == 5) { float a = abs(p.x), y = clamp((p.y + 7.6) / 15.2, 0., 1.); k = a < 60. ? tex(block, vec2((clamp(p.x, -57.6, 57.6) + 62.) / 124., (39.7765 + 3.30 + .95 * y) / 52.997), z) : vec4(.56, .57, .60, 1.); k.rgb = k.rgb / max(k.a, .3) * 1.18 + vec3(.05, .04, .03); k.a = 1.; }
  k.rgb = misty(k.rgb / max(k.a, .001), z) * k.a; o = k; if (o.a < .02) discard; }`],
  // the train as in scene 2; its first metres are left to the program after this one
  // sink: seen from the side the units on the roof lie flat, because the approved pictures show none there; from above they stand up
  train4: [GLSL.train[0].replace('uniform float nose;', 'uniform float nose, sink;').replace('p = P.xyz +', 'if (part == 2) l.z = mix(l.z, min(l.z, 3.93), sink); p = l +'), GLSL.train[1].replace('uniform float angle;', `uniform float angle, small; uniform vec3 eye, fw; ${FOG}`).replace('float x = P.x;', 'bool gone = !last && ((l.x > -3.22 && part < 5 && part != 3) || (part == 3 && l.x > -3.9 && l.z > 1.1)); float x = P.x;').replace('o = vec4(k, 1.);', 'if (gone) discard; if (part == 2 && nn.x > .5) k = vec3(.70, .655, .63); k = mix(k, vec3(.95, .47, .15), small * smoothstep(.2, 2.6, P.z)); o = vec4(misty(k, dot(p - eye, fw)), 1.);')],
  // the front of the train: three painted views on its real shape, and the one from above.  The outline of every view cuts the shape to size
  front: [`in vec4 P; in vec3 N; out vec3 p, l, nn; uniform float nose; ${VIEW} void main(){ l = P.xyz; nn = N; p = l + vec3(nose, 0., 0.); gl_Position = see(p); }`, `in vec3 p, l, nn; out vec4 o; uniform sampler2D front3, sheet, side; uniform vec4 V0[3], V1[3], V2[3], R0[3], R1[3], R2[3]; uniform vec3 eye, fw, turn; uniform float angle; ${FOG}${PROJECT}
vec4 view(vec4 m[3], vec4 r){ vec3 q = onto(m, l); vec2 u = q.xy / q.z; vec2 i = step(r.xy, u) * step(u, r.zw); return i.x * i.y > .5 ? tex(front3, u, dot(p - eye, fw)) : vec4(0., 0., 0., 1.); }
// the painted outline of a view cuts the shape: exactly while the view is in use (g = 1), with some room before and after
float edge(vec4 m[3], vec4 r, float a, float g, float room){ vec3 q = onto(m, l); vec2 u = q.xy / q.z, i = step(r.xy, u) * step(u, r.zw); if (i.x * i.y < .5) return 1.; float s = mix(textureLod(front3, u, 2.5).a, a, smoothstep(.7, 1., g)), t = mix(room, .5, smoothstep(0., .6, g)); return clamp((s - t) / max(fwidth(s), .02) + .5, 0., 1.); }
void main(){ bool gone = l.x < -3.66 || l.z < .10 || (l.z < 1.0 && (l.x < -1.10 || (l.z < .62 && abs(l.y) > 1.55))); vec4 r0 = vec4(0., 0., .5549, .721), r1 = vec4(.5573, 0., .9988, .5564), r2 = vec4(.5573, .5596, .8974, .9984), a = view(V0, r0), b = view(V1, r1), c = view(V2, r2), g = vec4(1. - turn.x, turn.x * (1. - turn.y), turn.y * (1. - turn.z), turn.z);
  float room = mix(-1., .06, smoothstep(1.15, 1.35, l.z)), hull = min(min(edge(V0, r0, a.a, g.x, room), edge(V1, r1, b.a, g.y, room)), edge(V2, r2, c.a, g.z, room)); vec3 k = vec3(0.); k += a.rgb / max(a.a, .01) * g.x + b.rgb / max(b.a, .01) * g.y + c.rgb / max(c.a, .01) * g.z;
  vec3 q0 = onto(R0, l), q1 = onto(R1, l), q2 = onto(R2, l); if (g.w > 0.) k += texture(sheet, q0.xy / q0.z).rgb * g.w;
  // where the painted front meets the cars
  float roof = smoothstep(.45, .8, nn.z), j = smoothstep(0., 1., (l.x - mix(-3.50, -3.16, roof)) / .20); if (j < 1.) { vec2 us = vec2((l.x + 12.2581) * 217. / 2752. * .76786, (1262. - l.z * 217. - 340.) / 960. * .49180); vec3 s = textureLod(side, us, 0.).rgb, r = mix(mix(texture(sheet, q2.xy / q2.z).rgb, texture(sheet, q1.xy / q1.z).rgb, smoothstep(27., 43., angle)), texture(sheet, q0.xy / q0.z).rgb, smoothstep(60., 80., angle)); k = mix(mix(s, r, smoothstep(.45, .8, abs(nn.z))), k, j); }
  if (gone || hull < .02) discard; o = vec4(misty(k, dot(p - eye, fw)), 1.) * hull; }`],
});

// ---------- The scene ----------
export class Sea {
  constructor(valley) { this.v = valley; this.gl = valley.gl; this.tex = {}; }

  async load(base, { small = false, get = fetch, step, quiet = () => new Promise(go => setTimeout(go, 0)) }) {
    const gl = this.gl, V = this.v, T = this.tex; let row = Promise.resolve(); const turn = f => row = row.then(quiet).then(f);
    const pic = async (n, o) => picture(gl, await (await get(base + n + (small ? '_s' : '') + '.webp')).blob(), { ...o, as: 'over' }), ready = V.prepare([['sea'], ['pane'], ['glass'], ['plank'], ['train4'], ['front']]);
    const M = { mirror: true }, R = { wrap: true }, C = {}, [views, bin, cuts] = await Promise.all([get(base + 'nose.json').then(r => r.json()), get(base + 'nose.bin').then(async r => new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), get(base + 'waves.json').then(r => r.json()), ...Object.entries({ waves: C, seaside: M, seafront: M, seatop: R, crest1: M, crest2: M, crest3: M, pamtower: C, pamspan: C, pamspans: R, portal: C, seadeck: R, front3: C }).map(async ([n, o]) => { T[n] = await pic(n, o); step && step(); })]);
    this.views = views.views; this.cuts = [0, 1].map(k => cuts.filter(c => c[6] === k)); await ready; await turn(() => { this.nose(views, new Int16Array(bin)); this.build(); }); this.whole = true;
  }

  // the front of the train is one closed surface: how far it is from a point inside it, for every direction (0: open)
  nose({ size: [T, F], middle, bend }, d) {
    const r = new Float32Array(T * F), P = new Float32Array(T * F * 4), N = new Float32Array(T * F * 3), I = [], up = new Int32Array(F); for (let t = 0, k = 0; t < T; t++) for (let f = 0, v = 0; f < F; f++, k++) { v += d[k]; up[f] += v; r[k] = up[f] / 4000; }
    const at_ = (t, f) => t * F + (f + F) % F; for (let t = 0, k = 0; t < T; t++) for (let f = 0; f < F; f++, k++) { const a = (t / (T - 1)) ** bend * Math.PI / 2, b = f / F * 2 * Math.PI; P[k * 4] = middle[0] + Math.cos(a) * r[k]; P[k * 4 + 1] = middle[1] + Math.sin(a) * Math.cos(b) * r[k]; P[k * 4 + 2] = middle[2] + Math.sin(a) * Math.sin(b) * r[k]; P[k * 4 + 3] = 4; }
    for (let t = 0; t < T; t++) for (let f = 0; f < F; f++) { const k = at_(t, f), g = (a, b) => [0, 1, 2].map(i => P[a * 4 + i] - P[b * 4 + i]), u = g(at_(Math.min(T - 1, t + 1), f), at_(Math.max(0, t - 1), f)), v = g(at_(t, f + 1), at_(t, f - 1)), n = t ? [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] : [1, 0, 0], l = Math.hypot(...n) || 1; N.set(n.map(q => q / l), k * 3); if (t < T - 1) { const q = [k, at_(t + 1, f), at_(t + 1, f + 1), at_(t, f + 1)]; if (q.every(i => r[i] > 0)) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); } }
    this.front = [this.v.vao([[0, P, 4], [2, N, 3]], new Uint16Array(I)), I.length];
  }

  build() {
    const V = this.v, gl = this.gl, q = [], n = [], add = (P, N, m) => { for (const i of [0, 1, 2, 0, 2, 3]) { q.push(...P[i], m); n.push(...N); } }, spans = [], part = () => spans.push(q.length / 4);
    const flat = (x0, x1, y0, y1, z, m) => add([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, 1], m), wall = (x0, x1, y, z0, z1, s, m) => add([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [0, s, 0], m), end = (x, y0, y1, z0, z1, m) => add([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], [1, 0, 0], m), A = 1100;
    const way = (a, b) => { flat(a, b, -2.75, 2.75, -.19, 0); wall(a, b, -2.72, -.46, -.19, -1, 4); wall(a, b, 2.72, -.46, -.19, 1, 4); for (const y of [.87, -.87]) { flat(a, b, y - .045, y + .045, 0, 3); wall(a, b, y - .045, -.19, 0, -1, 3); wall(a, b, y + .045, -.19, 0, 1, 3); } };
    part(); way(-A, -HALF); way(HALF, A);                                                          // 0: the track on the bridge
    part(); way(-HALF, HALF); flat(-HALF, HALF, -4.1, -2.7, -.45, 4); flat(-HALF, HALF, 2.7, 4.1, -.45, 4);      // 1: the track on the middle part, moves with it
    part(); for (const s of [-1, 1])      // 2: the blocks under the towers, from above
      flat(Math.min(s * 35.6, s * 58), Math.max(s * 35.6, s * 58), -7.6, 7.6, -3.2, 5);
    // 3: solid pillars.  6: painted pile, 7: painted head of a pillar, 8: painted block under a tower
    part(); const pile = (x, y, z1) => { for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * Math.PI, e = (i + 1) / 14 * 2 * Math.PI, r = .75, P = (t, z) => [x + r * Math.cos(t), y + r * Math.sin(t), z], h = (a + e) / 2; if (Math.sin(h) > .35 && Math.cos(h) < 0) continue; const N = t => [Math.cos(t), Math.sin(t), 0]; const Q = [P(a, SEA), P(e, SEA), P(e, z1), P(a, z1)], M = [N(a), N(e), N(e), N(a)]; for (const j of [0, 1, 2, 0, 2, 3]) { q.push(...Q[j], 6); n.push(...M[j]); } } };
    for (const s of [-1, 1]) for (let i = 1; i < 58; i++) { const x = s * (44.6 + i * SPAN), Y = 3.1, b = 2.1; pile(x, 1.75, -4.9); pile(x, -1.75, -4.9); add([[x - 1.7, -Y, -4.4], [x + 1.7, -Y, -4.4], [x + 1.7, -Y, -3.25], [x - 1.7, -Y, -3.25]], [0, -1, 0], 7); add([[x - 1.2, -b, -5], [x + 1.2, -b, -5], [x + 1.7, -Y, -4.4], [x - 1.7, -Y, -4.4]], [0, -.8, -.6], 7);
      add([[x + 1.7, -Y, -4.4], [x + 1.7, Y, -4.4], [x + 1.7, Y, -3.25], [x + 1.7, -Y, -3.25]], [1, 0, 0], 7); add([[x + 1.2, -b, -5], [x + 1.2, b, -5], [x + 1.7, Y, -4.4], [x + 1.7, -Y, -4.4]], [.8, 0, -.6], 7); flat(x - 1.7, x + 1.7, -Y, Y, -3.25, 5); }
    for (const s of [-1, 1]) { for (const x of [37.6, 41, 46.6, 52, 55.6]) for (const y of [6.4, 2.2, -2.2, -6.4]) pile(s * x, y, -5.2); for (const y of [-7.6]) add([[Math.min(s * 35.6, s * 58), y, -5.4], [Math.max(s * 35.6, s * 58), y, -5.4], [Math.max(s * 35.6, s * 58), y, -3.2], [Math.min(s * 35.6, s * 58), y, -3.2]], [0, -1, 0], 8); for (const x of [s > 0 ? 58 : -35.6]) add([[x, -7.6, -5.4], [x, 7.6, -5.4], [x, 7.6, -3.2], [x, -7.6, -3.2]], [1, 0, 0], 8); }
    part(); this.parts = spans; this.steel = V.vao([[3, new Float32Array(q), 4], [2, new Float32Array(n), 3]]);
    { const n = 2600, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 64, gl.DYNAMIC_DRAW); this.heap = { b, a: V.vao([[4, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2], ...[0, 1, 2, 3].map(i => [5 + i, b, 4, 1, gl.FLOAT, false, i * 16, 64])]), d: new Float32Array(n * 16), raw: new Float32Array(n * 16), z: new Float32Array(n), most: n }; }
    // lines: railing, electric line, cables.  each: from, width, to, round end, colour
    const make = L => { const F = new Float32Array(L), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW); return { a: V.vao([[4, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], [9, b, 4, 1, gl.FLOAT, false, 0, 48], [10, b, 4, 1, gl.FLOAT, false, 16, 48], [11, b, 4, 1, gl.FLOAT, false, 32, 48]]), n: L.length / 12 }; };
    const seg = (L, a, b, w, k, o = 1, cap = 0) => L.push(...a, w, ...b, cap, ...k, o), rail = (L, a, b, y) => { for (let x = a; x < b - .1; x += 1.83) { const e = Math.min(b, x + 1.83); seg(L, [x, y, -.2], [x, y, .98], .05, YELLOW); seg(L, [x, y, .98], [e, y, .98], .06, YELLOW, 1, .4); seg(L, [x, y, 1.0], [e, y, 1.0], .022, [1, .90, .62], 1.4, .4); seg(L, [x, y, .42], [e, y, .42], .035, YELLOW, 1, .4); } };
    const far = [], near = [], moves = [], hang = u => 6.95 - .75 * (1 - (2 * u - 1) ** 2), wire = (L, a, b) => { const N = Math.ceil((b - a) / 3.6); for (let j = 0; j < N; j++) { const p = j / N, r = (j + 1) / N, x = mix(a, b, p), e = mix(a, b, r); seg(L, [x, .1, hang(p)], [e, .1, hang(r)], .05, INK, 1, .4); seg(L, [x, .1, 5.5], [e, .1, 5.5], .055, INK, 1, .4); if (j % 2) seg(L, [x, .1, 5.5], [x, .1, hang(p)], .02, INK); } };
    const mast = 145.25 + 27.97 + 1.6 - 3 * REPEAT; for (const s of [-1, 1]) { const X = [HALF + .8, ...Array.from({ length: 15 }, (_, i) => mast + REPEAT * i).filter(x => x > HALF + 6)]; for (let i = 0; i < X.length - 1; i++) wire(far, Math.min(s * X[i], s * X[i + 1]), Math.max(s * X[i], s * X[i + 1])); rail(far, Math.min(s * 43.4, s * 420), Math.max(s * 43.4, s * 420), 2.66); rail(near, Math.min(s * 43.4, s * 420), Math.max(s * 43.4, s * 420), -2.66); }
    wire(moves, -HALF, HALF); this.lines = [far, near, moves].map(make);
  }

  lineUp(i, a = 1) { if (a <= 0) return; const gl = this.gl, V = this.v, L = this.lines[i]; V.state(1, 1, 1); V.use('line', { dim: [1, 1, 1, a] }); gl.bindVertexArray(L.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.n); }
  piece(i) { const gl = this.gl, P = this.parts; this.v.use('plank', { top: this.tex.seadeck, strip: this.tex.pamspans, block: this.tex.pamtower }); gl.bindVertexArray(this.steel); gl.drawArrays(gl.TRIANGLES, P[i], P[i + 1] - P[i]); }
  // a piece of a painting that stands along the track (along = true) or across it.  box: metres that the picture shows, cut: the piece of it
  pane(pic, box, cut, at, set, along = true, prog = 'pane', on = cut) {
    const gl = this.gl, [a0, b0, a1, b1] = box, [p, q, r, s] = cut, uv = [(p - a0) / (a1 - a0), (b1 - s) / (b1 - b0), (r - a0) / (a1 - a0), (b1 - q) / (b1 - b0)]; const V = this.v;
    V.use(prog, { pic, O: along ? [on[0], at, on[1]] : [at, on[0], on[1]], X: along ? [on[2] - on[0], 0, 0] : [0, on[2] - on[0], 0], Z: [0, 0, on[3] - on[1]], uv, size: [a1 - a0, 1], tint: [0, 0, 0, 0], dim: [1, 1, 1], a: 1, floor_: SEA, leg: 0, ...set }); gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // the upper face of an inclined beam of the towers, with the paint of the tower itself
  slope(s, y) { const gl = this.gl, V = this.v; V.use('pane', { pic: this.tex.pamtower, O: [s * 57.05, y, -3], X: [0, 2.7, 0], Z: [s * -14.4, 0, 27], uv: [(41.05 + 62) / 124, (39.7765 - 29) / 52.997, (42.25 + 62) / 124, (39.7765 - 1) / 52.997], tint: [0, 0, 0, 0], dim: [1.02, 1, .97], a: 1, floor_: SEA, leg: 0 }); gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  higher(z, f) { const V = this.v, c = V.cam; V.cam = { ...c, eye: [c.eye[0], c.eye[1], c.eye[2] - z] }; f(); V.cam = c; }      // everything drawn in f stands z metres higher

  // from where the paintings are thrown onto the water: a new place after every bit of the way
  places(W, H) {
    const key = W + 'x' + H; if (this.key === key) return this.way; this.key = key; const N = 420, E = [], P = [0]; for (let i = 0; i <= N; i++) { const q = LENGTH * i / N, c = camera(moment(q), W, H); E.push(c); if (i) { const b = E[i - 1], l = Math.hypot(...c.eye.map((v, j) => v - b.eye[j])), tan = Math.tan(Math.min(1.2, c.el * RAD + Math.atan(H * .5 / c.f))), t = (c.eye[2] - SEA) / tan; P.push(P[i - 1] + l / (.34 * t)); } }
    const find = p => { let i = 0; while (i < N - 1 && P[i + 1] < p) i++; const u = clamp((p - P[i]) / Math.max(1e-6, P[i + 1] - P[i])); return E[i].eye.map((v, j) => mix(v, E[i + 1].eye[j], u)); }; return this.way = { at: q => { const x = clamp(q / LENGTH) * N, i = Math.min(N - 1, Math.floor(x)); return mix(P[i], P[i + 1], x - i); }, find };
  }

  draw(m, time, { calm = false, dry = false, over = null, fade = 1 } = {}) {
    const V = this.v; V.begin({ dry }); const gl = this.gl, T = this.tex, W = V.w, H = V.h, c = V.cam = camera(m, W, H), I = inverse(c), q = m.q, go = calm ? 3 : time;
    const close = ease(4.2, 5.7, q) * (1 - ease(7.6, 8.8, q)), soft = H * mix(.0007, .0019, close), air = dim(LIGHT(q), fade), hz = air.hz;
    V.common = { time: go, noise: V.tex.noise, train: [m.nose - CARS.length, m.nose], view: [W, H], fog: [...hz, 1], far: [mix(c.D * 1.3, 55, close), mix(3000, 420, close)], focus: [c.D, soft * c.D], dim: [1, 1, 1, 1], part: [0, 1], hue: hz, thin: [mix(c.D * 1.3, 55, close), mix(3000, 420, close)] };
    const wide_ = mix(1, 1.24, clamp((1.05 - W / H) / .5)), way = this.places(V.W, V.H), p = way.at(q), kA = Math.floor(p), kB = Math.floor(p + .5), wa = 1 - Math.abs(2 * (p - kA) - 1), slide = k => k & 1;
    if (q < 1.7) V.front(k => this.waves(m, k, go, true));      // the near waves are soft
    // mist far out over the water, and the light
    const l = Math.hypot(c.fw[0], c.fw[1]) || 1, g = [c.fw[0] / l, c.fw[1] / l, 0], Z = c.D * Math.cos(c.el * RAD) + 260, thick = air.much * (1 - ease(9, 24, c.el)), turn = m.az * RAD * Z;
    if (thick > .003) haze(V, 0, I, { plane: [...g, dot(g, c.eye) + Z], along: [g[1], -g[0], 0], band: [SEA + 4, SEA + 56, SEA - 34, SEA - 3], size: [230, 70, 20, .7], wind: [.003, 0], slide: turn / 230, low: air.low, high: air.high, lit: air.lit, sun: [air.sun[0], air.sun[1] - .5, 1.6, .8], much: thick, time: go });
    if (fade > .002) light(V, { sun: air.sun, glow: air.glow, warm: air.warm, rim: [air.near[0], air.near[1], 0, 0], mist: air.mist, shade: [.15, .28, .55, air.shade], drift: [m.nose * .003, 0], time: go }); Object.assign(V.end, { lo: air.lo, hi: air.hi, rich: air.rich, glow: air.lift });
    V.sheet(); V.state(0, 2, 0); V.use('sea', { i0: I[0], i1: I[1], i2: I[2], side: T.seaside, ahead: T.seafront, top: T.seatop, eA: way.find(kA + .5), eB: way.find(kB), both: 1 - ease(.22, .78, wa), shift: [slide(kA), slide(kB), 0, 0], zoom: clamp(c.low / .25, mix(1, 1.4, ease(3.6, 5.8, q)), 1.75), over: [.22 * wide_, .42 * wide_], far_: mix(.32, 0, ease(8, 30, c.el)), deck: ease(3, 9, c.el), ring: ease(7, 14, c.el) }); gl.drawArrays(gl.TRIANGLES, 0, 3); if (c.el < 25) this.swell(c, go);
    { const far = Math.min(900, c.D * 1.6 + 60), up = ease(20, 50, c.el), mid = up > .5 ? [m.nose, 0] : [c.eye[0] + g[0] * far * .62, c.eye[1] + g[1] * far * .62]; glints(V, V.speck, 420, { pic: V.tex.dabs, level: SEA, mid, box: mix(far * 1.5, c.w * 1.5, up), long_: mix(far * .012, c.w * .016, up), flat_: 1 - up, hue: [1, .955, .82], sun: [air.sun[0] * (1 - up) * .8, 0, air.wide, air.glit], time: go }); }
    const tower = [-62, 39.7765, 62, -13.2204], span = [-38.566, 12.9626, 38.586, -3.0356], port = [-9, 41, 9, -7.9952], strip = [0, 8.4239, REPEAT, -12.5217], B = (a, b, c_, d) => [a, b, c_, d], fix = b => [b[0], b[3], b[2], b[1]];
    const TW = fix(tower), SP = fix(span), PO = fix(port), ST = fix(strip), shade = { dim: [.80, .86, .95] }, row = (y, top, set, prog) => { this.pane(T.pamspans, [145.25, ST[1], 145.25 + REPEAT, ST[3]], [43.2, prog ? -12.4 : -3.24, 1100, top], y, set, true, prog); this.pane(T.pamspans, [-145.25, ST[1], -145.25 - REPEAT, ST[3]], [-43.2, prog ? -12.4 : -3.24, -1100, top], y, set, true, prog); }, legs = (y, set, prog) => { this.pane(T.pamtower, TW, [-58.1, prog ? -13 : -3.12, -35.4, 39.6], y, { leg: 1, ...set }, true, prog); this.pane(T.pamtower, TW, [35.4, prog ? -13 : -3.12, 58.1, 39.6], y, { leg: 1, ...set }, true, prog); };
    // the bridge in the water
    if (c.el < 26) this.mirror(m, c, go, 1 - ease(12, 26, c.el)); if (thick > .003) V.lay(0);
    // what stands behind the train, from far to near
    V.state(1, 1, 1); legs(7.3, shade); legs(4.6, shade); row(2.9, 8.35, shade); this.higher(m.lift, () => this.pane(T.pamspan, SP, SP, 4.1, shade));
    this.piece(2); this.piece(3); this.piece(0); this.higher(m.lift, () => this.piece(1)); if (m.az < -.5) for (const s of [-1, 1]) for (const y of [4.6, -7.3]) this.slope(s, y);
    if (m.az < -.5) for (const x of [-42.6, -37.4, 37.4, 42.6]) this.pane(T.portal, PO, [-9, -3.1, 9, 40.9], x, Math.abs(x) < 40 ? shade : {}, false);
    if (c.el < 14) this.foam(m, c, go, 1 - ease(7, 14, c.el)); const thin = 1 - ease(58, 96, c.w) * ease(40, 70, c.el); this.lineUp(0, thin); this.higher(m.lift, () => this.lineUp(2, thin)); this.cables(m); if (m.el < 30) this.birds(m, c, go);
    // the train
    V.state(0, 1, 1); const A = c.el, common = { nose: m.nose, side: V.tex.side, sidemask: V.tex.sidemask, sheet: V.tex.sheet, R0: V.rows[0], R1: V.rows[1], R2: V.rows[2], angle: A }; V.use('train4', { ...common, sink: 1 - ease(26, 54, A), small: .5 * ease(170, 420, c.w) }); V.body();
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); const v = this.views, cut = a => [a.slice(0, 4), a.slice(4, 8), a.slice(8, 12)].flat(); const views = [ease(16, 32, A), ease(44, 60, A), ease(70, 86, A)]; gl.bindVertexArray(this.front[0]); V.use('front', { ...common, front3: T.front3, V0: cut(v[0]), V1: cut(v[1]), V2: cut(v[2]), turn: views }); gl.drawElements(gl.TRIANGLES, this.front[1], gl.UNSIGNED_SHORT, 0); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    // what stands in front of it
    V.state(1, 1, 1); this.higher(m.lift, () => this.pane(T.pamspan, SP, SP, -4.1, {})); row(-2.6, -.2, {}); legs(-4.6, {}); legs(-7.3, {}); this.lineUp(1);
    if (m.el > 60) this.birds(m, c, go); if (q < 1.7) this.waves(m, c, go, false); if (m.white > 0) V.end.cover = [.985, .985, .98, 1].map(v => v * m.white); if (over) over(); V.finish(time, calm);
  }
  // the painted waves, from far to near
  swell(c, time) {
    const B = this.heap, D = B.raw, Z = B.z, [ex, ey, ez] = c.eye, [fx, fy, fz] = c.fw, h = ez - SEA, W = c.W, H = c.H, f = c.f, F = f / W, len = Math.hypot(fx, fy) || 1, gx = fx / len, gy = fy / len, rx = gy, ry = -gx, up = c.up; let n = 0; const calm = 1 - soft(13, 25, c.el), DOWN0 = .30, DOWN1 = .52, near = h / DOWN1, far = 2200, side = .62 / F;      // steeper than DOWN1 the water painted from above takes over
    for (let kind = 0; kind < 2; kind++) { const cuts = this.cuts[kind], [b0, b1] = BROAD[kind], cover = COVER[kind] * .81 / FLAT[kind] * h;
      for (let i = 0; i < SIZES.length; i++) { const L = SIZES[i], g = L * .9, k = i * 2 + kind, right = d => F * L / d / (b0 + b1 * Math.min(.27, F * h / d)); let d0 = near, d1 = far; while (d0 < far && right(d0) > 2) d0 *= 1.06; while (d1 > d0 && right(d1) < .5) d1 /= 1.06; if (d1 <= d0 * 1.001) continue;
        const P = [[d0, -1], [d0, 1], [d1, -1], [d1, 1]].map(([d, s]) => [ex + gx * d + rx * s * (d * side + L), ey + gy * d + ry * s * (d * side + L)]), x0 = Math.floor(Math.min(...P.map(p => p[0])) / g), x1 = Math.ceil(Math.max(...P.map(p => p[0])) / g), y0 = Math.floor(Math.min(...P.map(p => p[1])) / g), y1 = Math.ceil(Math.max(...P.map(p => p[1])) / g);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = (x + hash(x, y, k + 40)) * g - ex, py = (y + hash(x, y, k + 80)) * g - ey, d = px * gx + py * gy; if (d < d0 || d > d1) continue; const u = hash(x, y, k), p = cover / d; if (u > p) continue; const s = px * rx + py * ry; if (Math.abs(s) > d * side + L) continue;
          const v = Math.log2(right(d)), a = soft(-1, -.45, v) * (1 - soft(.45, 1, v)) * Math.min(1, (p - u) / (.16 * p)) * (1 - soft(DOWN0, DOWN1, h / d)) * (1 - soft(1300, far, d)) * calm; if (a < .03 || n >= B.most) continue;      // a: it rises out of the water and sinks back into it, it never lies half transparent over the others
          const r = cuts[Math.floor(hash(x, y, k + 120) * cuts.length)], w = L * (.78 + .5 * hash(x, y, k + 160)) * r[2] * 4096 / (kind ? 520 : 600), t = w / r[4] * Math.sqrt(a), o = hash(x, y, k + 200) * 6.283, flip = hash(x, y, k + 240) > (kind ? .72 : .5), z = (.5 - (1 - r[5])) * t + .018 * L * Math.sin(time * .8 + o), j = n * 16;
          D[j] = px + ex + .05 * L * Math.sin(time * .21 + o * 3); D[j + 1] = py + ey; D[j + 2] = SEA + z; D[j + 3] = w; D[j + 4] = t * (1 + .07 * Math.sin(time * .62 + o * 2)); D[j + 5] = 0; D[j + 6] = 0; D[j + 7] = 0; D[j + 8] = flip ? r[0] + r[2] : r[0]; D[j + 9] = r[1]; D[j + 10] = flip ? -r[2] : r[2]; D[j + 11] = r[3]; D[j + 12] = D[j + 13] = D[j + 14] = 1; D[j + 15] = Math.min(1, a * 5); Z[n++] = -d; } } }
    if (!n) return; const order = Uint32Array.from({ length: n }, (_, i) => i).sort((a, b) => Z[a] - Z[b]); for (let i = 0; i < n; i++) B.d.set(D.subarray(order[i] * 16, order[i] * 16 + 16), i * 16); this.count = n; this.v.pour(B, n, 'puff', { pic: this.tex.waves }, 0);
  }
  // the bridge in the water: level dashes of the brush that get wider and looser further down
  mirror(m, c, time, much) {
    const V = this.v, B = this.heap, D = B.d; let n = 0; const RUST = [.50, .36, .36], BLOCK = [.34, .42, .50], PALE = [.86, .85, .93];
    const dash = (x, y, z, w, t, k, a, i) => { const j = n * 16; if (n >= B.most) return; D[j] = x; D[j + 1] = y; D[j + 2] = z; D[j + 3] = w; D[j + 4] = t; D[j + 5] = 0; D[j + 6] = 0; D[j + 7] = 0; D[j + 8] = i & 1 ? 1 : 0; D[j + 9] = (i * 7 % 4) / 4; D[j + 10] = i & 1 ? -1 : 1; D[j + 11] = .25; D[j + 12] = k[0]; D[j + 13] = k[1]; D[j + 14] = k[2]; D[j + 15] = a; n++; };
    // something between x0 and x1 that stands over the water from z0 to z1
    const fall = (x0, x1, y, z0, z1, k, a, seed) => { const px = c.f / Math.max(8, (( (x0 + x1) / 2 - c.eye[0]) * c.fw[0] + (y - c.eye[1]) * c.fw[1])); if (((x0 + x1) / 2 - c.eye[0]) * c.fw[0] + (y - c.eye[1]) * c.fw[1] < 8) return; const step = clamp(9 * c.W / 1600 / px, .26, 1.6), N = Math.min(26, Math.ceil((z1 - z0) / step)); for (let i = 0; i < N; i++) { const q = z0 - SEA + (i + .5) * step, r = chance(i * 13 + seed), s = chance(i * 29 + seed + 5), e = Math.sin(time * (.7 + .5 * r) + i * 1.7 + seed), loose = Math.min(1.7, .10 + q * .085); if (s < q * .022) continue; const w = (x1 - x0) * (.82 + .5 * r) + loose * .9; dash((x0 + x1) / 2 + (r - .5) * loose * 1.6 + e * loose * .22, y, SEA - q, w * 1.25, step * (.95 + .5 * s), k, a * much * clamp(1.05 - q * .045, .18, 1) * (.80 + .2 * e), i + seed); } };
    const X = [m.nose - 330, m.nose + 330]; for (const s of [-1, 1]) {
      for (let i = 1; i < 58; i++) { const x = s * (44.6 + i * SPAN); if (x < X[0] || x > X[1]) continue; fall(x - .8, x + .8, -1.75, SEA, -4.9, RUST, .72, i * 3); fall(x - 1.7, x + 1.7, -1.75, -4.9, -3.2, BLOCK, .5, i * 3 + 1); }
      for (const [y, a] of [[-2.2, .45], [-6.4, .75]]) [37.6, 41, 46.6, 52, 55.6].forEach((x, i) => fall(s * x - .8, s * x + .8, y, SEA, -5.2, RUST, a, i * 5 + 300 + y)); const a = Math.min(s * 35.6, s * 58), b = Math.max(s * 35.6, s * 58); for (let i = 0; i < 6; i++) { const x = mix(a, b, (i + .5) / 6); fall(x - 2.1, x + 2.1, -7.6, -5.4, -3.1, BLOCK, .55, i * 11 + 400); }
      for (const [x, w] of [[41, 2.6], [50, 1.6]]) fall(s * x - w, s * x + w, -7.6, -3.1, 14, PALE, .5, x * 3); }
    if (n) V.pour(B, n, 'puff', { pic: V.tex.dabs }, 0);
  }
  // the cables that hold the middle part: they get longer as it comes down
  cables(m) { const L = []; for (const s of [-1, 1]) for (const x of [36.6, 36.9]) for (const y of [-4.1, 4.1]) L.push(s * x, y, 33.7, .11, s * x, y, 2.6 + m.lift, 0, ...INK, 1); const gl = this.gl, V = this.v; if (!this.rope) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, 4 * L.length, gl.DYNAMIC_DRAW); this.rope = { b, a: V.vao([[4, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], [9, b, 4, 1, gl.FLOAT, false, 0, 48], [10, b, 4, 1, gl.FLOAT, false, 16, 48], [11, b, 4, 1, gl.FLOAT, false, 32, 48]]) }; } gl.bindBuffer(gl.ARRAY_BUFFER, this.rope.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(L)); V.state(1, 1, 1); V.use('line', {}); gl.bindVertexArray(this.rope.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, L.length / 12); }
  // white water around the pillars
  foam(m, c, time, much = 1) {
    const V = this.v, Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(q => [...q, .5, .5]), S = Math.max(.15, Math.sin(c.el * RAD)); let n = 0; const ex = -c.fw[0] * 1.3, ey = -c.fw[1] * 1.3, put = (x, y, i) => { const z = (x - c.eye[0]) * c.fw[0] + (y - c.eye[1]) * c.fw[1] + (SEA - c.eye[2]) * c.fw[2]; if (z < 2 || n > 840 || c.f / z * 2.4 < 3) return; for (let j = 0; j < 3; j++) { const g = (time * .22 + chance(i * 3) + j / 3) % 1, w = 2.1 + 1.5 * g; n = V.puff(n, [x + ex + .25 * Math.sin(time * .8 + i), y + ey, SEA + .02], w * 1.5, Math.max(w * S * 1.15, 2.2 * c.w / c.W), (chance(i + j) - .5) * .4 * S, Q[(i + j) % 4], [1.12, 1.15, 1.13], Math.min(.92, 1.25 * Math.sin(Math.PI * g)) * much); } };
    for (const s of [-1, 1]) { for (let i = 1; i < 58; i++) { const x = s * (44.6 + i * SPAN); if (Math.abs(x - m.nose) > 420) continue; put(x, -1.75, i); if (S > .15) put(x, 1.75, i + 90); } [37.6, 41, 46.6, 52, 55.6].forEach((x, i) => { put(s * x, -6.4, i + 200); if (S > .15) put(s * x, -2.2, i + 210); }); }
    if (n) V.pour(V.some, n, 'puff', { pic: V.tex.soft }, 1);
  }
  // a few small white sea birds: beside the towers, and later over the water, seen from above
  birds(m, c, time) {
    const V = this.v; if (!V.has.birds) return; const up = m.el > 60, F = up ? [[m.nose - 96, m.nose + 40, -34, 20, 5, .30, 4.6], [m.nose + 30, m.nose - 110, 26, 16, 4, 2.86, 4.2]] : [[-150, 150, 26, 27, 5, .03, 4.4], [170, -170, 60, 21, 4, 3.10, 5.0]], S = [], B = []; let n = 0; const vis = up ? ease(60, 76, m.el) : 1 - ease(1, 12, m.el);
    F.forEach(([x0, x1, y0, z, count, h, v], g) => { const way = Math.abs(x1 - x0) / Math.abs(Math.cos(h)), t = ((time * v + 37 * g + 20) % (way + 20)) / way, dx = Math.cos(h), dy = Math.sin(h); for (let i = 0; i < count; i++) { const a = i - (count - 1) * .42, s = t * way - 2.4 * Math.abs(a) - 1.3 * chance(i * 5 + g), q = a * 3.1 + 1.6 * chance(i * 3 + g * 7), x = x0 + dx * s - dy * q, y = y0 + dy * s + dx * q, al = ease(-.02, .06, t) * ease(1.02, .94, t) * vis; if (al <= 0) continue;
      const beat = (time * (1.5 + .3 * chance(i + g * 9)) + chance(i * 11 + g)) % 1, glide = chance(Math.floor(time * .3 + i * .37) + i * 13) > .45, k = Math.floor(beat * 6), cell = [(up ? 4 + (glide ? 0 : [0, 1, 2, 1, 3, 0][k]) : glide ? 1 : [0, 1, 2, 3, 2, 1][k]) / 8, 0, 1 / 8, 1], sx = dx * c.rt[0] + dy * c.rt[1], sy = dx * c.up[0] + dy * c.up[1], right = sx >= 0, turn = Math.atan2(sy, sx); if (!right && !up) { cell[0] += 1 / 8; cell[2] = -1 / 8; }
      const w = (up ? 3.4 : 3.3) * (.9 + .2 * chance(i + 60)) * mix(1, 1.5, ease(170, 330, c.w)), z1 = z + (up ? 0 : a * 1.3) + .5 * Math.sin(time * .7 + i * 1.9 + g); if (up) S.push([[x - .72 * (z1 - SEA), y + .62 * (z1 - SEA), SEA + .2], w * 1.05, w * 1.05, turn, cell, [.12, .33, .40], al * .34]); B.push([[x, y, z1], w, w, up ? turn : (right ? turn : turn - Math.PI) * .6, cell, [1, 1, .985], al]); } });
    for (const L of [S, B]) { n = 0; for (const b of L) n = V.puff(n, ...b); if (n) V.pour(V.some, n, 'puff', { pic: V.tex.birds }, 1); }      // first their shadows on the water
  }
  flatly(f) { const V = this.v, c = V.cam; V.cam = { W: 1, H: 1, f: 1, eye: [.5, -1, -.5], fw: [0, 1, 0], rt: [1, 0, 0], up: [0, 0, 1], near: .01, far: 10 }; f(); V.cam = c; }
  // foaming waves, one row in front of the other. They sink, the near ones first, and the bridge appears behind them
  waves(m, c, time, near) {
    const V = this.v, gl = this.gl, T = this.tex, F = c.W / c.H, S = Math.max(1.32, 1.08 / F), high = S * F * [320, 375, 366][0] / 2752, gap = high * .42, N = Math.ceil(1.38 / gap) + 1;
    this.flatly(() => { V.state(1, 0, 0); for (let i = 0; i < N; i++) { const k = i % 3, h = S * F * [320, 375, 366][k] / 2752, u = i / (N - 1), t = ease(.28, 1.42, m.q), y = -.30 + 1.62 * t + gap * i * (1 + .35 * t) + .007 * Math.sin(time * .9 + i * 1.7), x = .5 - S / 2 + .05 * Math.sin(i * 2.3) + (i % 2 ? .016 : -.016) * Math.sin(time * .21 + i) + (i % 2 ? .05 : -.05) * m.q; if (y > 1.02 || u > .6 !== near) continue;
      V.use('card', { pic: T['crest' + (k + 1)], O: [x, 0, -(y + h)], X: [S, 0, 0], Z: [0, 0, h], uv: i % 2 ? [1, 0, 0, 1] : [0, 0, 1, 1], tint: [.93, .96, .94, mix(.34, 0, clamp(u * 1.6))], low: [-1e4, -9e3, 0, 0], soft: mix(1, .0085 * c.H, clamp((u - .45) / .55)), a: 1, cut: [-1e4, 1e4], fog: [1, 1, 1, 0], far: [0, 1], focus: [1, 0] }); gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } });
  }
}
