// Scene 2: a dark mountain passes in front of the station, behind it the land opens: over the bridge and up to the view from straight above.
// The land is a real relief. Each painting is thrown onto it like a slide, from the very place it was painted for: so every brush stroke stays, and the depth is real.
// Trees, train, bridge and electric line stand in this land as pieces of their own.
import { picture } from './feed.js';
import { AIR, script, haze, layer, light, grains } from './air.js';

// ---------- Settings ----------
export const PART = { mountain: 2.1, bridge: 1.5, rise: 4.4, top: 1.3, clouds: 1.3 };    // length of each part, in screen heights of scroll
export const LENGTH = Object.values(PART).reduce((a, b) => a + b, 0);
// The mountain between the two scenes. tall: height of its picture in screen heights.  way: how far its left side has come into the screen, in metres of scene 1 (19.8 are to be seen there): at the start, for each screen of scroll, and for its square: it gets faster.
// Its picture is 50 metres high (low to high). left: the first metres of it are the left side, right to wide the right one.  edge, slope: where the outline runs at the height of the track, and how much it leans.  shift: where its right side stands along the track.  gone: from here on nothing of it is left
const MOUNTAIN = { tall: 1.53, way: [-1.5, 17, 7], low: -24.5, high: 25.5, left: 34, right: 51, wide: 89.58, edge: 7.4, slope: .288, shift: -70.6, gone: 19, black: [11 / 255, 8 / 255, 12 / 255] };
//              place on the track, height angle, metres across the screen, turn of the picture, where the track lies on the screen (0 top, 1 bottom)
const WAY = [ [  44,  4,  58,   0, .56 ],
              [ 116, 15,  62,   0, .55 ],
              [ 186, 32,  74,   0, .54 ],
              [ 254, 52,  92,   0, .52 ],
              [ 316, 73, 112,   0, .51 ],
              [ 374, 90, 128, -20, .50 ] ];
const TALL  = [44, 51, 57, 74, 92, 108];                                                    // the most metres a tall, narrow screen may show from top to bottom at these places
const NOSE  = [[-60, 20], [-14, 16.4], [44, 16.2], [116, 21], [186, 30], [254, 40], [316, 47], [374, 51.5], [386, 55]];        // how far the front of the train is ahead of the middle of the picture
const EDGES = [105, 170, 228, 283], BORDER = [72, 138, 201, 256, 310];                      // where one painting hands over to the next
export const CARS  = { length: 98.316, front: 16.23, coach: 10.976 };
const TREE_TURN = [22, 28, 60, 68];                                                         // height angles between which the trees change from the side view to the slanted one, and to the one from above

// The light, by scroll.  lo, hi: colour of dark and bright parts, rich: strength of the colours, lift: light in the air close to us.  sun: where the light comes from, glow: how wide and how strong it is, warm: its colour
// low, high, lit: colour of the mist below, above and towards the sun.  much: mist behind the train, further back, on the ground.  near: mist close to the eye, height and density, mist: its colour.  shade: shadows of clouds
const LIGHT = script([                                                                             // only a breath of mist: at the waterfall, in the gorge and at the lower edge. The green stays clear
  [2.0,  { lo: [1.03, 1.00, 1.10], hi: [1.04, 1.01, .97], rich: 1.10, lift: [.008, .005, .010], sun: [1.75, 1.20], glow: [1.05, .20], warm: [1, .82, .60], low: [.82, .76, .90], high: [1, .86, .78], lit: [1, .92, .78], much: [.10, .16, 0], near: [.46, .09], mist: [1, .88, .86], shade: 0, wisps: 0 }],
  [3.6,  { lo: [1.02, 1.00, 1.09], hi: [1.04, 1.01, .97], rich: 1.10, lift: [.007, .004, .009], sun: [1.75, 1.20], glow: [1.05, .18], warm: [1, .83, .62], low: [.84, .78, .91], high: [1, .87, .80], lit: [1, .93, .80], much: [.08, .14, .03], near: [.44, .08], mist: [1, .89, .87], shade: 0, wisps: 0 }],
  [5.0,  { lo: [1.00, 1.01, 1.08], hi: [1.04, 1.02, .97], rich: 1.10, lift: [.005, .003, .007], sun: [1.80, 1.30], glow: [1.10, .16], warm: [1, .84, .66], low: [.88, .82, .93], high: [1, .90, .85], lit: [1, .94, .85], much: [0, 0, .06], near: [.40, .06], mist: [1, .91, .89], shade: .03, wisps: 0 }],
  [6.6,  { lo: [1.00, 1.01, 1.07], hi: [1.03, 1.02, .97], rich: 1.10, lift: [.003, .002, .005], sun: [1.85, 1.33], glow: [1.15, .15], warm: [1, .85, .68], low: [.90, .85, .94], high: [1, .92, .88], lit: [1, .95, .88], much: [0, 0, .05], near: [.38, .05], mist: [1, .92, .91], shade: .05, wisps: 0 }],
  [9.0,  { lo: [1.00, 1.01, 1.07], hi: [1.03, 1.01, .98], rich: 1.09, lift: [.003, .002, .005], sun: [1.92, 1.38], glow: [1.20, .14], warm: [1, .87, .74], low: [.92, .88, .95], high: [1, .93, .90], lit: [1, .95, .90], much: [0, 0, .05], near: [.36, .05], mist: [1, .94, .94], shade: .05, wisps: 0 }],
  [10.4, { lo: [1.00, 1.01, 1.05], hi: [1.02, 1.01, .99], rich: 1.05, lift: [.003, .002, .004], sun: [1.95, 1.40], glow: [1.20, .12], warm: [1, .90, .82], low: [.94, .90, .96], high: [1, .95, .93], lit: [1, .96, .92], much: [0, 0, .05], near: [.36, .05], mist: [1, .95, .96], shade: .04, wisps: 0 }],
]);

// ---------- Small helpers ----------
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
export const chance = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// a smooth line through points that never swings over (Fritsch-Carlson)
export function curve(xs, ys) {
  const n = xs.length, h = [], d = [], m = new Array(n); for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  const end = (h0, h1, d0, d1) => { let e = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1); if (Math.sign(e) !== Math.sign(d0)) e = 0; else if (Math.sign(d0) !== Math.sign(d1) && Math.abs(e) > 3 * Math.abs(d0)) e = 3 * d0; return e; };
  if (n === 2) m[0] = m[1] = d[0]; else { m[0] = end(h[0], h[1], d[0], d[1]); m[n - 1] = end(h[n - 2], h[n - 3], d[n - 2], d[n - 3]); }
  for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) m[i] = 0; else { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); } }
  return x => { if (x <= xs[0]) return ys[0] + (x - xs[0]) * 0; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (x > xs[i + 1]) i++; const t = (x - xs[i]) / h[i], u = 1 - t; return ys[i] * u * u * (1 + 2 * t) + m[i] * h[i] * t * u * u + ys[i + 1] * t * t * (3 - 2 * t) - m[i + 1] * h[i] * t * t * u; };
}
const col = i => curve(WAY.map(w => w[0]), WAY.map(w => w[i])), HEIGHT = col(1), WIDE = col(2), ROLL = curve([316, 374], [0, 1]), LINE = col(4), TALLEST = curve(WAY.map(w => w[0]), TALL), AHEAD = curve(NOSE.map(n => n[0]), NOSE.map(n => n[1])), LOOK = curve([44, 116, 186, 254, 316, 374], [2, 2.6, 1.2, .4, 0, 0]);
const at = (() => { let s = 0; const k = [0]; for (const v of Object.values(PART)) k.push(s += v); return k; })();
const TRAVEL = curve([0, .9, 1.2, 1.5, 1.8, at[1], 2.5, at[2], at[3], at[4], at[5]], [-120, -62, -38, -13, 8.5, 22.5, 33.5, 60, 374, 382, 385]);

export const TINT = [[1.02, .955, .935], [.955, .925, 1.0], [1.02, .985, .955]];                              // the clouds catch the light: rosy, lilac, golden

// ---------- What happens when ----------
// s: screens scrolled in this scene -> everything the picture needs to know
export function moment(s) {
  const x = TRAVEL(clamp(s, 0, LENGTH)); return { s, x, e: HEIGHT(x), nose: x + AHEAD(x), rise: clamp((s - at[2]) / PART.rise), top: ease(at[3], at[4], s), clouds: clamp((s - at[4]) / PART.clouds), out: ease(-22, 22, x) };
}
// where the left side of the mountain is, in pixels from the middle of the screen: it is nearer than the platform, so it moves a little faster
// (on a narrow screen it has a shorter way, so it takes its time)
const edge = (s, W, H) => { const [a, b, c] = MOUNTAIN.way, n = clamp((1.2 - W / H) / .7); return W / 2 - (a + (b - 4 * n) * s + (c - 6 * n) * s * s) * Math.max(H / 11.06, W / 19.82); };
// does the mountain cover all of scene 1?
export const covers = (s, W, H) => edge(s, W, H) + .25 * H < -W / 2;
// a slow connection waits here, with the mountain at two thirds of the screen, so the black stays short
export const pause = (W, H) => { let s = 0; while (s < 1 && edge(s, W, H) > .14 * W) s += .01; return s; };
// where the camera is. The picture is wide or tall like the screen, but the distance to the track is the one of the paintings, so the perspective fits
export function camera(m, W, H) {
  const aspect = W / H, base = WIDE(m.x) * (1 + 0.055 * m.top + 0.10 * m.clouds), D = base / 2 / Math.tan(13 * RAD), tall = clamp((1.05 - aspect) / 0.5);
  let w = base * Math.pow(clamp(aspect / 1.78, 0.6, 1.5), aspect > 1.78 ? 0.45 : 0.2); w = Math.min(w, TALLEST(m.x) * (1 + 0.03 * m.top + 0.08 * m.clouds) * aspect, base * 1.22);
  const e = m.e * RAD, r = ROLL(m.x) * mix(-20, -62, tall) * RAD, f = W / w * D, tv = mix(LINE(m.x), 0.53, tall * (1 - ease(44, 200, m.x)));
  const fw = [0, Math.cos(e), -Math.sin(e)], up0 = [0, Math.sin(e), Math.cos(e)], c = Math.cos(r), s = Math.sin(r), rt = [c, up0[1] * s, up0[2] * s], up = [-s, up0[1] * c, up0[2] * c], k = w / W, X = m.x + (.48 * base - w / 2) * (1 - ease(1.25, 2.7, m.s)), T = [X, mix(0, 1.6, ease(116, 186, m.x) * (1 - ease(316, 374, m.x))), LOOK(m.x)];
  const eye = [0, 1, 2].map(i => T[i] - fw[i] * D + up[i] * (tv - 0.5) * H * k);
  return { W, H, w, D, f, e: m.e, eye, fw, rt, up, near: 1.5, far: 1600, k, x: X, aspect };      // X: at first every screen shows the same place at its right side, so the land opens at the same moment
}

// ---------- Programs ----------
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
`;
export const VIEW = `uniform vec3 eye, fw, rt, up; uniform vec4 lens;      // lens: 2f/W, 2f/H, near, far
vec4 see(vec3 P){ vec3 d = P - eye; float z = dot(d, fw); return vec4(dot(d, rt) * lens.x, dot(d, up) * lens.y, z * (lens.w + lens.z) / (lens.w - lens.z) - 2. * lens.w * lens.z / (lens.w - lens.z), z); }
`;
const NEAR = 30, FAR = 760, SLIDE = `vec3 slide(vec4 m[3], vec3 P){ vec4 q = vec4(P, 1.); return vec3(dot(m[0], q), dot(m[1], q), dot(m[2], q)); }
float metres(float d){ return ${(2 * NEAR * FAR).toFixed(1)} / (${(FAR + NEAR).toFixed(1)} - (2. * d - 1.) * ${(FAR - NEAR).toFixed(1)}); }
// 1 where this place can be seen in the painting, 0 where something stood in front of it or where the painting ends
float seen(sampler2D d, vec2 uv, float z){ vec2 a = abs(uv - .5); float r = max(a.x, a.y); if (z < 1. || r > .4985) return 0.;
  vec2 o = vec2(.0016, .0024); vec4 k = vec4(metres(textureLod(d, uv + o, 0.).r), metres(textureLod(d, uv - o, 0.).r), metres(textureLod(d, uv + vec2(o.x, -o.y), 0.).r), metres(textureLod(d, uv + vec2(-o.x, o.y), 0.).r));
  float n = min(min(k.x, k.y), min(k.z, k.w)), f = max(max(k.x, k.y), max(k.z, k.w)), m = mix(f, n, smoothstep(.016, .024, (f - n) / n));      // flat ground that is seen at a slant is not an edge
  return smoothstep(1.016, 1.010, z / m) * smoothstep(.4985, .489, r); }
`;
const BED = { sin: .30902, cos: .95106, top: '.4766', high: '2.4266' };      // how the side view of the track was painted: 18 degrees from above, 36 metres long
export const NOISE = `uniform sampler2D noise;      // four soft noises
`;
export const GLSL = {
  depth: [`in vec3 P; uniform vec4 A[3]; ${SLIDE.split('\n')[0]}
void main(){ vec3 q = slide(A, P); gl_Position = vec4(2. * q.x - q.z, 2. * q.y - q.z, q.z * ${((FAR + NEAR) / (FAR - NEAR)).toFixed(7)} - ${(2 * FAR * NEAR / (FAR - NEAR)).toFixed(5)}, q.z); }`, `out vec4 o; void main(){ o = vec4(1.); }`],

  land: [`in vec3 P; in vec4 C; out vec3 p; out vec4 c; ${VIEW}
void main(){ p = P; c = C; gl_Position = see(P); }`, `in vec3 p; in vec4 c; out vec4 o;
uniform vec4 A[3], B[3]; uniform sampler2D pA, pB, dA, dB, open, shade, fall, river; uniform float border, time, shadow; uniform vec2 train; uniform vec3 fog; uniform vec4 eyeD; ${NOISE}${SLIDE}
// every look-up is told how large a pixel is, so what is not needed can be left out
vec4 rough(vec2 q, vec2 s, vec2 x, vec2 y){ return textureGrad(noise, q, x * s, y * s); }
vec3 paintA(vec2 uv, vec2 x, vec2 y){ vec3 k = textureGrad(pA, uv, x, y).rgb;
#ifdef FALLS
  vec3 f = textureGrad(fall, uv, x, y).rgb;                   // moving water: the painting stays as it is, thin strokes of light and shade run down over it
  if (f.r > .01) { float w = f.r * smoothstep(0., .5, f.g), a = rough(vec2(uv.x * 17., uv.y * .80 - time * .150), vec2(17., .8), x, y).r, b = rough(vec2(uv.x * 31. + .37, uv.y * 1.25 - time * .255), vec2(31., 1.25), x, y).r, d = rough(vec2(uv.x * 13. + .71, uv.y * .55 - time * .118), vec2(13., .55), x, y).r;
    float hi = smoothstep(.56, .66, a) * .6 + smoothstep(.57, .67, b) * .5, lo = smoothstep(.42, .32, d) * .8 + smoothstep(.40, .30, b) * .35; k = mix(k, vec3(.985, .985, .955), min(1., hi) * .66 * w); k *= mix(vec3(1.), vec3(.80, .83, .84), min(1., lo) * .60 * w); }
#endif
  return k; }
vec3 paintB(vec2 uv, vec2 x, vec2 y, vec3 P, vec2 X, vec2 Y){ vec3 k = textureGrad(pB, uv, x, y).rgb;
#ifdef RIVER
  vec3 f = textureGrad(river, vec2((P.x + 40.) / 512., (236. - P.y) / 332.), X / vec2(512., -332.), Y / vec2(512., -332.)).rgb;
  if (f.b > .01) { vec2 d = (f.rg - .5) * 2.; float n = rough(P.xy * .035 - d * time * .010, vec2(.035), X, Y).g + rough(P.xy * .09 - d * time * .021, vec2(.09), X, Y).r - 1.; vec3 u = slide(B, P + vec3(d * n * .85, 0.)); k = mix(k, textureGrad(pB, u.xy / u.z, x, y).rgb, f.b); }
#endif
  return k; }
// the houses are painted here: roofs with rows of clay tiles, plain walls.  c.a: .55 to .62 a wall from its foot to the roof, .7 to 1 a roof from its lower edge to the ridge (then c.r tells whether the sun shines on it, c.gb which way the ridge runs)
vec3 homes(){ vec2 X = dFdx(p.xy), Y = dFdy(p.xy); float m = rough(p.xy * .031, vec2(.031), X, Y).r;
  if (c.a < .66) return c.rgb * (.86 + .28 * rough(p.xy * .11 + p.z * .17, vec2(.11), X, Y).g) * mix(1., .72, smoothstep(.595, .617, c.a));
  vec3 col = c.r > .5 ? vec3(.934, .506, .333) : vec3(.545, .262, .176); vec2 r2 = c.gb * 2. - 1.; float v = (1. - c.a) / .3, u = dot(p.xy, r2), w = fwidth(u), big = rough(vec2(u * .021, v * .13 + c.r), vec2(.021, .05), X, Y).g, wash = rough(vec2(u * .16, v * .06 + r2.y), vec2(.16, .02), X, Y).r;
  vec3 k = col * vec3(.95, .93, .97) * (.78 + .16 * m + .16 * big + .16 * wash);
  for (int j = 0; j < 2; j++) { float s = j == 0 ? .86 : .47, i = floor(u / s), f = (fract(u / s) - .5) * s; vec3 r = fract(sin(vec3(i, i + 41.7, i + 83.1) * 12.9898 + float(j) * 7.7) * 43758.5453);      // brush strokes down the roof, each with its own length and strength
    float d = abs(f + (r.z - .5) * s * .4 + (r.y - .5) * .10 * (v - .5)), a = step(j == 0 ? .2 : .5, r.x) * smoothstep(.018 + .04 * r.y * (1.3 - v) + w, .0, d) * smoothstep(-.02, .10, v - r.y * .4) * smoothstep(.05, -.12, v - .66 - .5 * r.z) * smoothstep(.45, .15, w); k *= mix(vec3(1.), vec3(.74, .66, .68), a * (.45 + .55 * r.x)); }
  k = mix(k, min(col * vec3(1.02, 1.03, 1.08), 1.) * .97, smoothstep(.085, .06, v) * .75); return k * (1. - .20 * smoothstep(.035, .0, abs(v - .105)) - .24 * smoothstep(.95, 1., v)); }
void main(){ vec3 k = vec3(0.); if (c.a > .53) k = homes(); else {
  vec3 a = slide(A, p), b = slide(B, p); vec2 ua = a.xy / a.z, ub = b.xy / b.z, ax = dFdx(ua), ay = dFdy(ua), bx = dFdx(ub), by = dFdy(ub), X = dFdx(p.xy), Y = dFdy(p.xy); float t = step(border, p.x), va = 0., vb = 0.;
  if (abs(p.x - border) < 10.) { float n = (rough(p.xy * .013, vec2(.013), X, Y).r - .5) * 11. + (rough(p.xy * .052, vec2(.052), X, Y).g - .5) * 4.5; t = smoothstep(-1.8, 1.8, p.x - border + n); }
  if (t < 1.) va = seen(dA, ua, a.z); if (t > 0. || va < .996) vb = seen(dB, ub, b.z); if (t >= 1. && vb < .996) va = seen(dA, ua, a.z);
  float wa = va * (1. - t), wb = vb * t, s = wa + wb, x = va * max(0., 1. - s); wa += x; s += x; x = vb * max(0., 1. - s); wb += x; s += x;
  if (wa > .002) k += paintA(ua, ax, ay) * wa; if (wb > .002) k += paintB(ub, bx, by, p, X, Y) * wb;
  vec2 q = vec2((p.x + 40.) / 512., (236. - p.y) / 332.), qx = X / vec2(512., -332.), qy = Y / vec2(512., -332.); if (s < .996) k += (c.a > .5 ? c.rgb : textureGrad(open, q, qx, qy).rgb) * max(0., 1. - s);
  // shadows on the ground: of the crowns, and of the train that passes
  float d = c.a < .5 ? textureGrad(shade, q, qx, qy).r * shadow : 0.;
  float y0 = .746 * (.4 - p.z) - 1.7, y1 = .746 * (4.1 - p.z) + 1.7, dx = p.z * .82; float e = smoothstep(y0 - .12, y0 + .12, p.y) * smoothstep(y1 + .12, y1 - .12, p.y) * smoothstep(train.x - .3, train.x + .3, p.x + 1.5 - dx) * smoothstep(train.y + .3, train.y - .3, p.x + 1.5 - dx) * step(p.z, .4) * smoothstep(-5., -3., p.z);
  d = max(d, e * .78); k *= mix(vec3(1.), vec3(.50, .53, .47), d); }
  float far = clamp((distance(p, eyeD.xyz) - eyeD.w * 1.35) / 620., 0., .42); k = mix(k, fog, far); o = vec4(k, 1.); }`],

  sky: [`out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(v, .99999, 1.); }`, `in vec2 v; out vec4 o; uniform vec3 eye, fw, rt, up; uniform vec4 lens, A[3]; uniform sampler2D pic; uniform vec2 cut;
void main(){ vec3 d = normalize(fw + rt * v.x / lens.x + up * v.y / lens.y), P = eye + d * 900.; vec4 q = vec4(P, 1.); vec3 a = vec3(dot(A[0], q), dot(A[1], q), dot(A[2], q)); vec2 u = a.xy / a.z; float y = u.y / cut.x; o = vec4(textureLod(pic, vec2(clamp(u.x, .002, .998), clamp(y, .004, .996)), clamp(-y * 14., 0., 7.)).rgb, 1.); }`],

  flat_: [`in vec3 P; in vec4 C; out vec3 p; out vec4 c; ${VIEW} void main(){ p = P; c = C; gl_Position = see(P); }`, `in vec3 p; in vec4 c; out vec4 o; uniform vec4 A[3]; uniform sampler2D pic; uniform float cut; uniform vec2 train; uniform vec4 dim; ${NOISE}${SLIDE}
void main(){ vec3 k = c.rgb;                          // the bridge: its painted front, the other sides in plain colours with a little brush
  float n = texture(noise, p.xy * vec2(.06, .9) + p.z * .4).r * .6 + texture(noise, p.xz * vec2(.31, .7)).g * .4; k *= .90 + .2 * n;
  if (c.a > .5) { vec3 P = p; if (P.x > 86.) P.x -= 16.; if (P.x < 1.) P.x += 16.; vec3 a = slide(A, P); vec2 u = a.xy / a.z; k = texture(pic, vec2(u.x, (u.y - cut) / (1. - cut))).rgb; }
  float q = step(1.9, p.y) * smoothstep(train.x - .4, train.x + .4, p.x) * smoothstep(train.y + .4, train.y - .8, p.x); k *= mix(vec3(1.), vec3(.50, .48, .50), q);      // the far wall lies in the shadow of the train
  o = vec4(k * dim.rgb, 1.); }`],

  track: [`in vec4 Q; out vec3 p; flat out float kind; ${VIEW} void main(){ p = Q.xyz; kind = Q.w; gl_Position = see(p); }`, `in vec3 p; flat in float kind; out vec4 o; uniform sampler2D bed, top, shade; uniform vec2 train; uniform float angle, shadow; ${NOISE}
void main(){ vec3 k; float a = 1., n = texture(noise, vec2(p.x * .021, .2)).r;
  if (kind < .5) {                                   // stones and sleepers: one painting from the side for the low camera, one from above for the high one
    float v = (${BED.top} - p.y * ${BED.sin} - p.z * ${BED.cos}) / ${BED.high}, y = .5 - p.y / 7.2; vec4 s = texture(bed, vec2(p.x / 36., v)) * step(abs(v - .5), .5), t = texture(top, vec2(p.x / 36., y)) * step(abs(y - .5), .5), c = mix(s, t, smoothstep(30., 48., angle)); a = c.a; k = c.rgb / max(a, .01); k = mix(k, vec3(dot(k, vec3(.35, .45, .2))) * vec3(1.04, 1., .94), .10); k = mix(k, vec3(.60, .52, .46), .10) * (.94 + .14 * n); }
  else {                                             // a rail: worn bright on top, rusty at its sides
    float m = texture(noise, vec2(p.x * .13, p.z * 2. + p.y)).g, h = p.z / .2 + 1.; k = kind < 1.5 ? vec3(.36, .27, .23) : kind < 2.5 ? vec3(.25, .18, .16) : kind < 3.5 ? mix(mix(vec3(.29, .20, .18), vec3(.43, .32, .27), h), vec3(.72, .63, .54), smoothstep(.70, .78, h)) : vec3(.90, .86, .78); k *= .86 + .28 * m; }
  float d = texture(shade, vec2((p.x + 40.) / 512., (236. - p.y) / 332.)).r * shadow, q = smoothstep(train.x - .4, train.x + .4, p.x) * smoothstep(train.y + .4, train.y - .8, p.x) * smoothstep(-1.02, -.70, p.y) * smoothstep(4.0, 3.2, p.y);      // dark under the train, a soft shadow behind it
  k *= mix(vec3(1.), vec3(.50, .53, .47), d); k *= mix(vec3(1.), mix(vec3(.40, .39, .42), vec3(.60, .61, .59), max(smoothstep(1.1, 1.9, p.y), smoothstep(40., 60., angle))), q); o = vec4(k * a, a); }`],

  train: [`in vec4 P; in vec3 N; out vec3 p, l, nn; flat out int part; uniform float nose; ${VIEW} void main(){ l = P.xyz; part = int(P.w + .5); nn = N; p = P.xyz + vec3(nose, 0., 0.); gl_Position = see(p); }`, `in vec3 p, l, nn; flat in int part; out vec4 o; uniform sampler2D side, sheet, sidemask; uniform vec4 R0[3], R1[3], R2[3]; uniform float angle;
vec2 row(vec4 m[3], vec3 P){ vec4 q = vec4(P, 1.); return vec2(dot(m[0], q), dot(m[1], q)) / dot(m[2], q); }
void main(){
  float L = ${CARS.length}, F = ${CARS.front}, K = ${CARS.coach}; vec3 P = l; bool last = P.x < F - L; if (last) P.x = -L - P.x;                       // the last car is the first one, turned round
  float x = P.x; int n = int(floor((-x - F) / K)); float m = x > -F ? x : mod(x + F, K) - K - F, px = (x + 12.2581) * 217., pz = 1262. - P.z * 217.;
  float qx = x > -16.2 ? px : mod(px + 858., 2382.) - 3240.;
  vec2 us = qx > 0. ? vec2(qx / 2752. * .76786, (pz - 340.) / 960. * .49180) : vec2((qx + 3240.) / 3540. * .98772, .50820 + (pz - 340.) / 960. * .49180), gc = vec2(px * 2.79019e-4, pz * 5.12292e-4), gx = dFdx(gc), gy = dFdy(gc), mk = textureGrad(sidemask, us, gx, gy).rg; vec4 s = vec4(textureGrad(side, us, gx, gy).rgb, mk.r);
  float edge = max(fwidth(mk.g), .04); vec2 wu = vec2(.87946, .16393) + nn.xz * vec2(.06138, -.1127), wx = dFdx(wu), wy = dFdy(wu);      // the painted wheel lies beside the first car, nn: the place on it
  float cover = part == 5 ? clamp((mk.g - .5) / edge + .5, 0., 1.) : 1.; if (cover < .03) discard;
  vec3 Q = vec3(m, P.y, P.z); if (x < -F && n != 1 && n != 5 && abs(m + F + K * .5) < 2.35 && P.z > 3.9 && abs(P.y) < 1.0) Q.x += 12.8;          // only two coaches carry a current collector
  vec2 c0 = row(R0, P), c1 = row(R1, P), c2 = row(R2, P); vec3 t0 = textureGrad(sheet, row(R0, Q), dFdx(c0), dFdy(c0)).rgb, t1 = textureGrad(sheet, row(R1, Q), dFdx(c1), dFdy(c1)).rgb, t2 = textureGrad(sheet, row(R2, Q), dFdx(c2), dFdy(c2)).rgb, r = mix(mix(t2, t1, smoothstep(27., 43., angle)), t0, smoothstep(60., 80., angle)), k; float w = 0.;
  if (part == 0 || part == 5) { k = s.rgb; w = s.a; if (part == 5 && P.y > 0.) k *= .4; } else if (part == 6 || part == 7) k = textureGrad(side, wu, wx, wy).rgb * (part == 6 && P.y < 0. ? 1. : .55); else if (part == 8) k = vec3(.19, .155, .18); else if (part == 9) k = vec3(.20, .165, .19) * (.72 + .6 * abs(fract(l.x * 19.) - .5)); else if (part == 3) k = vec3(.17, .14, .165); else if (part == 4) { float f = mix(smoothstep(.45, .8, abs(nn.y)) * smoothstep(30., 10., angle), 1., smoothstep(13., 6., angle)); k = mix(r, s.rgb, f); w = s.a * f; } else k = r;
  float day = 1. + .05 * nn.x; k *= day;
  o = vec4(k, 1.); o.a = cover; }`],

  tree: [`in vec2 q; in vec4 I0, I1, I2, I3; out vec2 u, v; out float a, z; flat out vec3 tone; uniform vec2 view; uniform float time, wind; ${VIEW}
void main(){ vec4 c = see(I0.xyz); float px = I0.w / c.w; vec2 s = q; float mir = sign(I3.y), H = px / I2.w * abs(I3.y); vec2 d = vec2((s.x - I2.x) * px * mir, (I2.y - s.y) * H);
  float ph = I3.w * 6.283, g = I2.z < 0. ? 0. : pow(max(0., I2.z - s.y), 1.4); d.x += (sin(time * 1.05 + ph) + .5 * sin(time * 2.3 + ph * 2.1)) * g * H * .016 * wind; if (I2.z < 0.) { float r = (sin(time * .8 + ph) + .4 * sin(time * 1.9 + ph)) * .022 * wind + (I2.z + 1.) * 6.283; d = mat2(cos(r), sin(r), -sin(r), cos(r)) * d; }
  gl_Position = vec4(c.xy + d * vec2(lens.x, lens.y) * c.w, c.z, c.w); float zz = c.w - I0.w * .30; gl_Position.z = (zz * (lens.w + lens.z) / (lens.w - lens.z) - 2. * lens.w * lens.z / (lens.w - lens.z)) / zz * c.w; z = c.w;
  u = I1.xy + s * I1.zw; v = s; a = I3.x; tone = I3.z < .5 ? vec3(1., 1.01, 1.) : I3.z < 1.5 ? vec3(1.10, 1.14, 1.04) : vec3(1.20, 1.26, 1.06); }`, `in vec2 u, v; in float a, z; flat in vec3 tone; out vec4 o; uniform sampler2D pic; uniform vec3 fog; uniform vec4 eyeD; uniform float blur;
void main(){ vec4 k = blur > 0. ? texture(pic, u, blur) : texture(pic, u); k.rgb *= tone; k.rgb = min(k.rgb, vec3(k.a)); float far = clamp((z - eyeD.w * 1.12) / 420., 0., .46); k.rgb = mix(k.rgb, fog * k.a, far); o = k * a; if (o.a < .004) discard; }`],

  line: [`in vec2 q; in vec4 L0, L1; in vec4 L2; out vec4 c; out float e, w; uniform vec2 view, thin; uniform vec3 hue; ${VIEW}      // hue, thin: colour of the mist, where it begins and how thick it is
void main(){ vec4 a = see(L0.xyz), b = see(L1.xyz); vec2 A = a.xy / a.w * view * .5, B = b.xy / b.w * view * .5, d = B - A; float l = length(d); d = l > .01 ? d / l : vec2(0., 1.); vec4 m = q.x < 0. ? a : b; float t = L0.w * lens.x * view.x * .5 / m.w; w = max(t, 1.15); c = L2 * vec4(1., 1., 1., min(1., t / 1.15 + .12)); if (thin.y > 0.) { float k = 1. - exp(-max(0., m.w - thin.x) / thin.y); c.rgb = mix(c.rgb, hue, k); c.a *= 1. - .75 * k; } float h = w * .5 + .75; e = q.y * h; vec2 n = vec2(-d.y, d.x); float cap = L1.w * h * .7;
  vec2 P = (q.x < 0. ? A - d * cap : B + d * cap) + n * q.y * h; gl_Position = vec4(P / (view * .5) * m.w, m.z - 2. * lens.z / m.w * .16 * L2.a, m.w); }`, `in vec4 c; in float e, w; out vec4 o; uniform vec4 dim; void main(){ float a = c.a * dim.a * clamp(w * .5 + .5 - abs(e), 0., 1.); o = vec4(c.rgb * dim.rgb * a, a); }`],

  puff: [`in vec2 q; in vec4 I0, I1, I2, I3; out vec2 u; out vec4 c; uniform vec2 view; ${VIEW} void main(){ vec4 p = see(I0.xyz); vec2 s = q - .5; float r = I1.y; s = mat2(cos(r), sin(r), -sin(r), cos(r)) * (s * vec2(I0.w, I1.x)); gl_Position = vec4(p.xy + s * lens.xy, p.z, p.w); gl_Position.z -= 2. * lens.z / p.w * I1.z; u = I2.xy + vec2(q.x, 1. - q.y) * I2.zw; c = I3; }`, `in vec2 u; in vec4 c; out vec4 o; uniform sampler2D pic; void main(){ vec4 k = texture(pic, u); o = vec4(k.rgb * c.rgb, k.a) * c.a; }`],

  plain: [`in vec4 Q; out vec2 u; uniform vec4 box; uniform float y; ${VIEW} uniform vec2 part; void main(){ vec2 q = Q.xy; u = vec2(mix(part.x, part.y, q.x), 1. - q.y); gl_Position = see(vec3(mix(box.x, box.z, q.x), y, mix(box.y, box.w, q.y))); }`, `in vec2 u; out vec4 o; uniform vec4 tint; uniform sampler2D pic; uniform float use; void main(){ vec4 k = use > .5 ? texture(pic, u) : vec4(1.); o = k * tint; }`],

  rock: [`in vec4 Q; out vec2 u; uniform vec4 box; uniform float y; ${VIEW} uniform vec2 part; void main(){ u = vec2(mix(part.x, part.y, Q.x), 1. - Q.y); gl_Position = see(vec3(mix(box.x, box.z, Q.x), y, mix(box.y, box.w, Q.y))); }`, `in vec2 u; out vec4 o; uniform vec2 part; uniform vec3 smear; uniform sampler2D pic;
void main(){ // near and out of focus, like the pillars of the station: soft, and smeared along its way.  smear: along, up and down (in parts of the picture), how coarse
  vec4 k = vec4(0.); float w = 0.; for (int i = -5; i <= 5; i++) { float t = float(i) / 5., g = exp(-t * t * 1.8); k += g * texture(pic, vec2(clamp(u.x + t * smear.x, part.x, part.y), u.y + (mod(float(i + 5), 2.) - .5) * smear.y), smear.z); w += g; } o = k / w; }`],

  // a small sheet with mist on it is laid over the picture, at some distance
  lay: [`out vec2 v; uniform vec2 part; uniform float deep; void main(){ vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; v = q * part; gl_Position = vec4(q * 2. - 1., deep, 1.); }`, `in vec2 v; out vec4 o; uniform sampler2D pic; void main(){ o = texture(pic, v); }`],

  // the last step: the finished picture, the light in the air over it, what lies soft in front of it (both on smaller sheets), the colour of the light (lo: dark parts, hi: bright ones, rich: how strong the colours are), and over all of it a light edge and a little grain.  part, small: how much of the two sheets is used
  last: [`out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(v, 0., 1.); }`, `in vec2 v; out vec4 o; uniform vec4 k, cover; uniform vec3 glow, lo, hi; uniform vec2 part, small, thin_; uniform sampler2D page, front, airy; uniform float open, rich; ${NOISE}
vec4 look(vec2 p){
#ifdef SHARP
  vec2 n = vec2(textureSize(page, 0)), q = p * n, c = floor(q - .5) + .5, f = q - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, a = (c - 1.) / n, b = (c + w2 / w) / n, e = min((c + 2.) / n, part - .5 / n);
  vec4 r = textureLod(page, vec2(b.x, a.y), 0.) * (w.x * w0.y) + textureLod(page, vec2(a.x, b.y), 0.) * (w0.x * w.y) + textureLod(page, b, 0.) * (w.x * w.y) + textureLod(page, vec2(e.x, b.y), 0.) * (w3.x * w.y) + textureLod(page, vec2(b.x, e.y), 0.) * (w.x * w3.y); return clamp(r / (w.x * w0.y + w0.x * w.y + w.x * w.y + w3.x * w.y + w.x * w3.y), 0., 1.);
#else
  return textureLod(page, p, 0.);
#endif
}
void main(){ vec2 q = v * .5 + .5; vec4 c = open > .5 ? look(min(q * part, part - .5 / vec2(textureSize(page, 0)))) : vec4(0.); c.rgb = glow + c.rgb * (1. - glow); if (thin_.x > 0.) { vec4 f = textureLod(airy, min(q * thin_, thin_ - .5 / vec2(textureSize(airy, 0))), 0.); c.rgb = f.rgb * c.a + c.rgb * (1. - f.a); } if (small.x > 0.) { vec4 f = textureLod(front, min(q * small, small - .5 / vec2(textureSize(front, 0))), 0.); c = f + c * (1. - f.a); }
  float y = dot(c.rgb, vec3(.30, .59, .11)); c.rgb = mix(vec3(y), c.rgb, rich) * mix(lo, hi, smoothstep(.06, .80, y)); c = cover + c * (1. - cover.a); float g = textureLod(noise, gl_FragCoord.xy / 256. + k.zw, 0.).b - .5; o = vec4(c.rgb * (k.y * (1. - .11 * dot(v, v) * k.x) + g * .092), c.a); }`],
};

Object.assign(GLSL, AIR);

// ---------- The scene ----------
export class Valley {
  constructor(gl) { this.gl = gl; this.prog = {}; this.raw = {}; this.tex = {}; }
  // programs: a list of them is handed to the graphics card at once, so it can build them side by side while the pictures are still on their way
  make(name, defs = '') {
    const key = name + defs, gl = this.gl; if (this.raw[key]) return this.raw[key]; const p = gl.createProgram(), D = defs.split(' ').filter(Boolean).map(d => `#define ${d}\n`).join('');
    GLSL[name].forEach((src, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, HEAD + D + src); gl.compileShader(s); gl.attachShader(p, s); });
    ['P', 'C', 'N', 'Q', 'q', 'I0', 'I1', 'I2', 'I3', 'L0', 'L1', 'L2'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return this.raw[key] = p;
  }
  async prepare(list) { const gl = this.gl, x = gl.getExtension('KHR_parallel_shader_compile'); for (const q of list) this.make(...q); for (const q of list) { const p = this.make(...q); while (x && !gl.isContextLost() && !gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) await new Promise(go => setTimeout(go, 15)); this.program(...q); } }
  program(name, defs = '') {
    const key = name + defs; if (this.prog[key]) return this.prog[key]; const gl = this.gl, p = this.make(name, defs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' '));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), b = a.name.replace('[0]', ''); u[b] = { at: gl.getUniformLocation(p, a.name), type: a.type, size: a.size }; }
    return this.prog[key] = { p, u };
  }
  use(name, set, defs) {
    const gl = this.gl, { p, u } = this.program(name, defs); gl.useProgram(p); let unit = 0; const c = this.cam, all = { ...this.common, ...set };
    if (c) Object.assign(all, { eye: c.eye, fw: c.fw, rt: c.rt, up: c.up, lens: [2 * c.f / c.W, 2 * c.f / c.H, c.near, c.far] });
    for (const k in u) { const v = all[k], t = u[k]; if (v === undefined) { if (t.type === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, this.none); gl.uniform1i(t.at, unit++); } continue; }
      switch (t.type) { case gl.SAMPLER_2D: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v || this.none); gl.uniform1i(t.at, unit++); break; case gl.FLOAT: gl.uniform1f(t.at, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(t.at, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(t.at, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(t.at, v); break; } }
  }
  vao(list, index) {      // list: [slot, data, numbers per point, 1 = one per piece]
    const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); const bufs = list.map(([slot, data, n, step = 0, type = gl.FLOAT, norm = false, off = 0, stride = 0]) => { let b = data; if (!(data instanceof WebGLBuffer)) { b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); } else gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, n, type, norm, stride, off); if (step) gl.vertexAttribDivisor(slot, 1); return b; });
    if (index) { const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); } gl.bindVertexArray(null); a.bufs = bufs; return a;
  }
  picture(img, { wrap = false, mip = true, sharp = true, one = false } = {}) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); one ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, img) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); const w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w === gl.REPEAT ? w : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    const x = sharp && gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); return t;
  }

  // The pictures come in two parts. part one is enough for the mountain (then "inside" is called), part two is the open land.
  async load(base, { small = false, get = fetch, step, inside, quiet = () => new Promise(go => setTimeout(go, 0)), warm = () => {} } = {}) {
    const main = this.prepare([['last'], ['last', 'SHARP'], ['plain'], ['rock'], ['haze'], ['shine'], ['grain'], ['glint']]);
    const gl = this.gl, T = this.tex, json = async n => (await get(base + n)).json(), bytes = async n => new Response((await get(base + n)).body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); let line = Promise.resolve(); const turn = f => line = line.then(quiet).then(f);      // one thing after the other, and only while nothing moves, so the scroll never jerks
    const pic = async (n, o = {}) => picture(gl, await (await get(base + n + (small && o.small ? '_s' : '') + '.webp')).blob(), { ...o, as: o.one ? 'one' : 'over' });
    const S = { small: true }, X = { exact: true }, PICS = [{ noise: { wrap: true, ...X }, mountain: { ...S } }, { side: { ...S }, sidemask: { ...S, ...X }, sheet: { ...S }, bed: { wrap: true, ...X }, top: { wrap: true, ...X }, soft: { ...X }, open: { ...X }, shade: { one: true }, fall: { ...X }, river: { ...X }, far: { ...S }, bridge: { ...S }, trees: { ...S, ...X }, dabs: { ...X }, birds: { ...X }, clouds: { ...S }, land0: { ...S }, land1: { ...S }, land2: { ...S }, land3: { ...S }, land4: { ...S }, land5: { ...S } }];
    this.none = this.picture(new ImageData(1, 1)); this.has = {}; const part = k => Promise.all(Object.entries(PICS[k]).map(async ([n, o]) => { T[n] = this.none; T[n] = await pic(n, o); this.has[n] = true; step && step(); }));
    this.quad = this.vao([[3, new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]), 4]]); this.speck = this.vao([[4, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2]]); await Promise.all([part(0), main]); inside && inside(); await turn(() => warm(.5)); const more = this.prepare([['land', 'FALLS'], ['land'], ['land', 'RIVER'], ['sky'], ['flat_'], ['track'], ['train'], ['tree'], ['line'], ['puff'], ['lay'], ['depth']]);
    const [W, train, rows, bin, sprites] = await Promise.all([json('world.json'), bytes('train.bin'), json('rows.json'), bytes('land.bin'), json('trees.json'), part(1), more]); this.world = W; this.rows = rows; this.sprites = sprites; await turn(() => { this.build(); this.trainMesh(train); });
    await quiet();
    // ground
    const { xs, ys } = W, nx = xs.length, ny = ys.length, dz = new Int16Array(bin), z = new Int32Array(nx * ny), P = new Float32Array(nx * ny * 3), I = new Uint32Array((nx - 1) * (ny - 1) * 6); let k = 0;      // land.bin holds how much each height differs from its neighbours
    for (let i = 0; i < nx; i++) for (let j = 0, v = 0; j < ny; j++) { v += dz[i * ny + j]; z[i * ny + j] = v + (i ? z[(i - 1) * ny + j] : 0); P[k++] = xs[i]; P[k++] = ys[j]; P[k++] = z[i * ny + j] / 256; } k = 0;
    for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) { const a = i * ny + j; I[k++] = a; I[k++] = a + ny; I[k++] = a + ny + 1; I[k++] = a; I[k++] = a + ny + 1; I[k++] = a + 1; }
    this.ground = this.vao([[0, P, 3]], I); const colOf = x => { let i = 0; while (i < nx - 1 && xs[i + 1] <= x) i++; return i; }, per = (ny - 1) * 6; this.bands = [-1e3, ...EDGES, 1e3].slice(0, -1).map((a, i) => { const c0 = colOf(a), c1 = Math.min(nx - 1, i < EDGES.length ? colOf(EDGES[i]) : nx - 1); return { a: xs[c0], b: xs[c1], from: c0 * per, n: (c1 - c0) * per, i }; });
    this.colAt = colOf; this.per = per; await quiet();
    // houses, sorted from left to right.  The temple keeps its painting, the others get their own paint: roofs reach over the walls a little
    const h = W.house, HP = new Float32Array(h.v), HC = new Uint8Array(h.c.length / 3 * 4 * 3); for (let t = 0; t < h.c.length / 3; t++) for (let q = 0; q < 3; q++) HC.set([h.c[t * 3], h.c[t * 3 + 1], h.c[t * 3 + 2], 130], (t * 3 + q) * 4); this.homes(HP, HC); this.house = this.vao([[0, HP, 3], [1, HC, 4, 0, gl.UNSIGNED_BYTE, true]]); const nt = h.v.length / 9, mid = t => (h.v[t * 9] + h.v[t * 9 + 3] + h.v[t * 9 + 6]) / 3;
    this.houseBand = this.bands.map((b, i) => { let s = 0; while (s < nt && mid(s) < (i ? EDGES[i - 1] : -1e3)) s++; let e = s; while (e < nt && mid(e) < (i < EDGES.length ? EDGES[i] : 1e4)) e++; return [s * 3, (e - s) * 3]; });
    // the slides: what each painting can see
    this.slides = W.cams.map(c => c.flat()); const SZ = [1376, 768], fb = gl.createFramebuffer(); this.depth = [];
    for (const c of this.slides) await turn(() => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, ...SZ); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.viewport(0, 0, ...SZ); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); const cam = this.cam; this.cam = null; this.use('depth', { A: c }); this.cam = cam;
      gl.bindVertexArray(this.ground); gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0); gl.bindVertexArray(this.house); gl.drawArrays(gl.TRIANGLES, 0, nt * 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.depth.push(t);
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); await turn(() => { this.forest = this.plant(); }); this.whole = true; for (const z of [1.7, 2.6, 3.7, 5.5, 8.2, 9.8]) await turn(() => warm(z));
  }

  homes(P, C) {
    const n = P.length / 9, roof = t => C[t * 12] > 2.2 * C[t * 12 + 2], at = (t, q) => [P[t * 9 + q * 3], P[t * 9 + q * 3 + 1], P[t * 9 + q * 3 + 2]], name = p => p.map(v => Math.round(v * 20)).join(), of = new Map(), R = []; for (let t = 0; t < n; t++) if (roof(t)) R.push(t);
    const root = k => { while (of.get(k) !== k) k = of.get(k); return k; }; for (const t of R) { const k = [0, 1, 2].map(q => name(at(t, q))); k.forEach(v => of.has(v) || of.set(v, v)); of.set(root(k[1]), root(k[0])); of.set(root(k[2]), root(k[0])); }
    const all = {}; for (const t of R) { const g = all[root(name(at(t, 0)))] ||= { t: [], p: [] }; g.t.push(t); for (let q = 0; q < 3; q++) g.p.push(at(t, q)); }
    for (const g of Object.values(all)) {
      const top = Math.max(...g.p.map(p => p[2])), low = Math.min(...g.p.map(p => p[2])), r = g.p.filter(p => p[2] > top - .05), o = [0, 1].map(i => r.reduce((a, p) => a + p[i], 0) / r.length), big = Math.max(...g.p.map(p => Math.hypot(p[0] - o[0], p[1] - o[1])));
      for (let t = 0; t < n; t++) { if (roof(t)) continue; const m = [0, 1, 2].map(i => (at(t, 0)[i] + at(t, 1)[i] + at(t, 2)[i]) / 3); if (Math.hypot(m[0] - o[0], m[1] - o[1]) > big || m[2] > top + .1) continue; const z = [0, 1, 2].map(q => at(t, q)[2]), a = Math.min(low, Math.max(...z)); for (let q = 0; q < 3; q++) C[(t * 3 + q) * 4 + 3] = z[q] > a - .4 ? 158 : 140; }
      for (const t of g.t) { const e = [0, 1, 2].map(i => at(t, 1)[i] - at(t, 0)[i]), f = [0, 1, 2].map(i => at(t, 2)[i] - at(t, 0)[i]), x = e[1] * f[2] - e[2] * f[1], y = e[2] * f[0] - e[0] * f[2], l = Math.hypot(x, y) * (x > 0 ? 1 : -1); for (let q = 0; q < 3; q++) C.set([C[t * 12] > 190 ? 255 : 0, 127.5 - 127.5 * y / l, 127.5 + 127.5 * x / l], (t * 3 + q) * 4); }
      for (const t of g.t) for (let q = 0; q < 3; q++) { const j = t * 9 + q * 3, high = P[j + 2] > top - .05; C[(t * 3 + q) * 4 + 3] = high ? 255 : 179; [...o, top].forEach((v, i) => { P[j + i] = v + (P[j + i] - v) * 1.13; }); }
    }
  }
  // everything that is built from simple shapes: bridge, girders, bed of the track, masts and wires
  build() {
    const gl = this.gl, W = this.world, v = [], c = [], put = (q, k, front) => { for (const i of [0, 1, 2, 0, 2, 3]) { v.push(...q[i]); c.push(k[0], k[1], k[2], front ? 255 : 0); } };
    const box = (x0, x1, y0, y1, z0, z1, k, front) => { const s = (f) => k.map(n => Math.min(255, n * f)); put([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], s(1), front); put([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], s(1.14)); put([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], s(1.05)); put([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], s(.62)); put([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], s(.70)); };
    const stone = [196, 181, 158], dim = [150, 138, 122]; box(-14, 97.5, -2.5, 2.5, -2.7, -1.1, dim, true); box(-14, 97.5, -2.95, -2.70, -1.1, .72, stone, true); box(-14, 97.5, 2.70, 2.95, -1.1, .72, stone); put([[-14, -2.7, -.75], [97.5, -2.7, -.75], [97.5, 2.7, -.75], [-14, 2.7, -.75]], [128, 112, 94]);
    W.piers.forEach((x, i) => { const g = W.pierfoot[i] - 3; box(x - 1.35, x + 1.35, -2.5, 2.5, -3.6, -2.6, stone, true); const z1 = -3.6, z0 = g, a = 1.05, b = 1.55, u = 1.95, v = 2.3, t = f => stone.map(n => n * f); put([[x - b, -v, z0], [x + b, -v, z0], [x + a, -u, z1], [x - a, -u, z1]], stone, true); put([[x + b, -v, z0], [x + b, v, z0], [x + a, u, z1], [x + a, -u, z1]], t(1.02)); put([[x - b, -v, z0], [x - b, v, z0], [x - a, u, z1], [x - a, -u, z1]], t(.62)); });
    for (const y of [-3.30, 2.55]) { box(96.7, 98.7, y, y + .75, -3.4, 1.15, stone.map(n => n * .97)); box(96.5, 98.9, y - .12, y + .87, 1.15, 1.42, stone.map(n => n * 1.06)); }      // a pillar at the end of the bridge
    this.bridgeN = v.length / 3; const rust = [168, 86, 60], deep = [122, 60, 46];                                                                                     // two girders over the river in the plain
    box(357.2, 385.8, -2.5, 2.5, -2.1, -.95, [112, 98, 86]); for (const y of [-2.95, 2.6]) { box(357.2, 385.8, y, y + .35, -1.9, .80, rust); for (let x = 358.4; x < 385.5; x += 1.72) box(x, x + .14, y - .07, y + .42, -1.9, .84, deep); } for (const x of [357.6, 371.5, 385.4]) box(x - .9, x + .9, -2.9, 2.9, -4.4, -2.1, stone);
    for (const x of [356.7, 386.3]) for (const y of [-3.75, 2.62]) { box(x - .8, x + .8, y, y + 1.13, -3.2, .10, stone.map(n => n * .94)); box(x - .95, x + .95, y - .1, y + 1.23, .10, .32, stone.map(n => n * 1.03)); }      // the walls that hold the bank at its ends
    this.shapes = this.vao([[0, new Float32Array(v), 3], [1, new Uint8Array(c), 4, 0, gl.UNSIGNED_BYTE, true]]); this.shapeN = v.length / 3;
    // the track: a bank of stones with the sleepers in it, on the bridges flat between the walls, and two rails that stand on it
    const s = [], side = (a, b, y0, z0, y1, z1, k) => s.push(a, y0, z0, k, b, y0, z0, k, b, y1, z1, k, a, y0, z0, k, b, y1, z1, k, a, y1, z1, k), bank = [[-3.85, -.73], [-3, -.73], [-1.85, -.21], [1.85, -.21], [3, -.73], [3.85, -.73]];
    for (const [a, b, w] of [[-150, 97, 2.69], [97, 357.4, 0], [357.4, 385.7, 2.58], [385.7, 474, 0]]) if (w) side(a, b, -w, -.21, w, -.21, 0); else for (let i = 0; i < 5; i++) side(a, b, ...bank[i], ...bank[i + 1], 0);
    this.bedN = s.length / 4; for (const y of [.87, -.87]) { side(-150, 474, y - .11, -.195, y + .11, -.195, 1); side(-150, 474, y + .045, -.2, y + .045, 0, 2); side(-150, 474, y - .045, -.2, y - .045, 0, 3); side(-150, 474, y - .045, 0, y + .045, 0, 4); }
    this.way = this.vao([[3, new Float32Array(s), 4]]); this.wayN = s.length / 4;
    // electric line: a: from, b: to, width in metres, colour, round end
    const L = [], ink = [.20, .157, .172], lit = [.627, .541, .47], ins = [.545, .282, .212], thin = [.725, .65, .55], seg = (a, b, w, k, o = 1, cap = 0) => L.push(...a, w, ...b, cap, ...k, o), M = W.masts.filter(x => x > -20);
    const hang = (x, a, b) => 6.95 - .70 * (1 - (2 * (x - a) / (b - a) - 1) ** 2);
    M.forEach((x, i) => { const y = 3.38; if (x > -12) { seg([x, y, -1.1], [x, y, 7.9], .27, ink); seg([x + .07, y, -1.1], [x + .07, y, 7.9], .07, lit, 1.5); } seg([x, y - .13, 6.95], [x + 1.5, .2, 6.85], .09, ink); seg([x, y - .13, 5.7], [x + 1.5, .2, 6.8], .09, ink); seg([x + .25, 2.8, 6.93], [x + .55, 2.2, 6.91], .26, ins, 1.5); seg([x + .22, 2.8, 5.86], [x + .5, 2.2, 6.08], .26, ins, 1.5); seg([x + 1.5, .2, 5.5], [x + 1.5, .2, 6.95], .08, ink); });
    for (let i = 0; i < M.length - 1; i++) { const a = M[i] + 1.5, b = M[i + 1] + 1.5, n = 14; for (let j = 0; j < n; j++) { const p = mix(a, b, j / n), q = mix(a, b, (j + 1) / n); seg([p, .2, hang(p, a, b)], [q, .2, hang(q, a, b)], .075, ink, 1, .4); seg([p, .2, hang(p, a, b) + .05], [q, .2, hang(q, a, b) + .05], .026, thin, 1.5); } seg([a, .2, 5.5], [b, .2, 5.5], .085, ink); seg([a, .2, 5.56], [b, .2, 5.56], .028, thin, 1.5); for (let j = 1; j < 6; j++) { const x = mix(a, b, j / 6); seg([x, .2, 5.5], [x, .2, hang(x, a, b)], .028, ink); } }
    const F = new Float32Array(L), buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW); this.lines = this.vao([[4, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 2], [9, buf, 4, 1, gl.FLOAT, false, 0, 48], [10, buf, 4, 1, gl.FLOAT, false, 16, 48], [11, buf, 4, 1, gl.FLOAT, false, 32, 48]]); this.lineN = L.length / 12;
    // buffer for trees, and one for mist, birds and clouds
    const make = n => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, n * 64, gl.DYNAMIC_DRAW); const a = this.vao([[4, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2], ...[0, 1, 2, 3].map(i => [5 + i, b, 4, 1, gl.FLOAT, false, i * 16, 64])]); return { a, b, d: new Float32Array(n * 16), n: 0 }; }; this.many = make(5200); this.some = make(900);
  }
  trainMesh(buf) {      // points: x y z in millimetres, part, normal; every number is the difference from the one before
    const gl = this.gl, [n, m] = new Uint32Array(buf, 0, 2), a = new Int16Array(buf, 8, n * 4), nor = new Int8Array(buf, 8 + n * 8, n * 4), t = new Uint8Array(buf, 8 + n * 12), idx = new Uint16Array(m), P = new Float32Array(n * 4), by = [320, 8192, 6000, 1], k = m / 3;
    for (let c = 0; c < 4; c++) for (let i = 0, v = 0; i < n; i++) { v += a[c * n + i]; P[i * 4 + c] = v / by[c]; }
    for (let c = 0; c < 3; c++) for (let i = 0, v = 0; i < k; i++) { v = v + t[c * k + i] + t[m + c * k + i] * 256 & 65535; idx[i * 3 + c] = v; }
    this.trainV = this.vao([[0, P, 4], [2, nor, 4, 0, gl.BYTE, true]], idx); this.trainN = m;
  }

  // ---------- One picture ----------
  // The picture is drawn on a sheet of its own and then laid onto the page, so it can be drawn a little coarser (this.fine: 1 as fine as the page) where the graphics card has much to do.  veil: for all that lies soft in front, half as fine, airs: for thin mist, a quarter
  size(W, H, ms = 4) {
    const gl = this.gl, c = gl.canvas; if (this.W === W && this.H === H) return false; c.width = this.W = W; c.height = this.H = H; (this.made || []).forEach(([k, o]) => gl['delete' + k](o)); const made = this.made = [], keep = (k, o) => { made.push([k, o]); return o; }; ms = Math.min(ms, gl.getParameter(gl.MAX_SAMPLES));
    const sheet = (w, h) => { const t = keep('Texture', gl.createTexture()); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, null); const f = keep('Framebuffer', gl.createFramebuffer()); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
    this.page = sheet(W, H); this.veil = sheet(Math.ceil(W / 2), Math.ceil(H / 2)); this.airs = [0, 1, 2, 3].map(() => sheet(Math.ceil(W / 4), Math.ceil(H / 4))); const room = (k, at) => { const r = keep('Renderbuffer', gl.createRenderbuffer()); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, k, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, at, gl.RENDERBUFFER, r); };
    this.rough = keep('Framebuffer', gl.createFramebuffer()); gl.bindFramebuffer(gl.FRAMEBUFFER, this.rough); room(gl.RGBA8, gl.COLOR_ATTACHMENT0); room(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return true;
  }
  // a new picture begins.  dry: only to try everything out, on next to nothing
  begin({ dry = false } = {}) { const k = dry ? .05 : this.fine ?? 1; this.dry = dry; this.w = Math.max(16, Math.round(this.W * k)); this.h = Math.max(9, Math.round(this.H * k)); this.end = { glow: [0, 0, 0], cover: [0, 0, 0, 0], front: false, page: false, edge: 1, air: false, lo: [1, 1, 1], hi: [1, 1, 1], rich: 1 }; }
  // draws f on a small sheet.  k: how much smaller than the picture
  onto(sheet, k, f) { const gl = this.gl, c = this.cam, o = this.common, w = Math.max(1, Math.ceil(this.w * k)), h = Math.max(1, Math.ceil(this.h * k)); gl.bindFramebuffer(gl.FRAMEBUFFER, sheet.f); gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); this.cam = { ...c, W: c.W * k, H: c.H * k, f: c.f * k }; this.common = { ...o, view: [w, h] }; f(this.cam); this.cam = c; this.common = o; sheet.part = [this.w * k / sheet.w, this.h * k / sheet.h]; }
  front(f) { this.onto(this.veil, .5, f); this.end.front = true; }
  air_(i, f) { this.onto(this.airs[i], .25, f); }
  // lays such a sheet over the picture.  z: its distance, for what stands in front of it
  lay(i, z) { const gl = this.gl, c = this.cam, S = this.airs[i]; this.state(1, z ? 1 : 0, 0); this.use('lay', { pic: S.t, part: S.part, deep: z ? ((c.far + c.near) - 2 * c.far * c.near / z) / (c.far - c.near) : 0 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  sheet() { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.rough); gl.viewport(0, 0, this.w, this.h); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); this.end.page = true; }
  finish(time, calm) {
    const gl = this.gl, { w, h, W, H, end } = this; if (end.page) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.rough); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.page.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); if (this.dry) gl.colorMask(false, false, false, false); const g = Math.floor(time * 12);
    this.use('last', { page: this.page.t, front: this.veil.t, part: [w / W, h / H], small: end.front ? this.veil.part : [0, 0], airy: this.airs[2].t, thin_: end.air ? this.airs[2].part : [0, 0], lo: end.lo, hi: end.hi, rich: end.rich, open: end.page ? 1 : 0, glow: end.glow, cover: end.cover, k: [(end.page ? 1 : 0) * end.edge * (1 - end.cover[3]), end.light || 1, calm ? .3 : chance(g), calm ? .7 : chance(g + 9)] }, end.page && w < W * .97 ? 'SHARP' : ''); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.colorMask(true, true, true, true); gl.bindVertexArray(null);
  }
  state(blend, depth, write) { const gl = this.gl; blend ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); depth ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); gl.depthFunc(depth === 2 ? gl.ALWAYS : gl.LEQUAL); gl.depthMask(!!write); }

  draw(m, time, { calm = false, rush = 0, dry = false } = {}) {
    this.begin({ dry }); const gl = this.gl, T = this.tex, W = this.w, H = this.h, c = this.cam = camera(m, W, H), R = this.world, half = c.w / 2, go = calm ? 3 : time; m = { ...m, x: c.x };
    const cars = [m.nose - CARS.length, m.nose], open = this.whole && m.x + half * 1.12 > -14; this.common = { time: go, noise: T.noise, train: cars, fog: [.905, .915, .80], eyeD: [...c.eye, c.D], view: [W, H], wind: calm ? 0 : 1, dim: [1, 1, 1, 1], part: [0, 1], shadow: mix(.55, .95, ease(6, 30, c.e)), thin: [0, 0], hue: [0, 0, 0] };
    // first the small sheets: thin mist in the gorge, and what is soft and near: plants, the mountain, the clouds at the end
    const mist = open && m.x <= 150, A = open ? LIGHT(m.s) : null; if (A) this.weather(A, m, c, go, mist); const near = this.whole && m.x >= -30 && c.e < 17, rock = m.x - half * 1.15 < MOUNTAIN.gone; if (near || rock || m.clouds > 0) this.front(k => { if (near) this.nearby(m, k); if (rock) this.mountain(m, k, rush); if (m.clouds > 0) this.clouds(m, k, go); });
    if (open) {
      this.sheet(); this.state(0, 1, 1); const reach = half * (1 + 345 * Math.cos(c.e * RAD) / c.D) * 1.04 + 4 + Math.abs(ROLL(m.x)) * 40, L = m.x - reach, E = m.x + reach;
      for (const b of this.bands) {
        if (b.b < L || b.a > E) continue; const from = Math.max(b.from, this.colAt(L) * this.per), to = Math.min(b.from + b.n, (this.colAt(E) + 1) * this.per); if (to <= from) continue;
        this.use('land', { A: this.slides[b.i], B: this.slides[b.i + 1], pA: T['land' + b.i], pB: T['land' + (b.i + 1)], dA: this.depth[b.i], dB: this.depth[b.i + 1], open: T.open, shade: T.shade, fall: T.fall, river: T.river, border: BORDER[b.i] }, b.i === 0 ? 'FALLS' : b.i >= 3 ? 'RIVER' : ''); gl.bindVertexArray(this.ground); gl.vertexAttrib4f(1, 0, 0, 0, 0); gl.drawElements(gl.TRIANGLES, to - from, gl.UNSIGNED_INT, from * 4);
        const [hs, hn] = this.houseBand[b.i]; if (hn) { gl.bindVertexArray(this.house); gl.drawArrays(gl.TRIANGLES, hs, hn); }
      }
      if (c.e < 17) { this.state(0, 1, 0); this.use('sky', { A: this.slides[0], pic: T.far, cut: [.30, 0] }); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      this.water(m, c, go); if (A.much[2] > 0) this.lay(3); this.state(0, 1, 1);
      this.use('flat_', { A: this.slides[0], pic: T.bridge, cut: .5546875 }); gl.bindVertexArray(this.shapes); const near = m.x < 260 ? [0, this.bridgeN] : [this.bridgeN, this.shapeN - this.bridgeN]; gl.drawArrays(gl.TRIANGLES, ...near);
      this.state(1, 1, 0); this.use('track', { bed: T.bed, top: T.top, shade: T.shade, angle: c.e }); gl.bindVertexArray(this.way); gl.drawArrays(gl.TRIANGLES, 0, this.bedN); this.state(0, 1, 1); gl.drawArrays(gl.TRIANGLES, this.bedN, this.wayN - this.bedN);
      this.state(0, 1, 1); this.train(m); this.trees(m, c, 1);
      this.state(1, 1, 1); this.use('line', {}); gl.bindVertexArray(this.lines); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.lineN);
      if (mist) for (const [i, y, z] of [[0, 24, 10], [1, 8, 3]]) this.lay(i, (m.x - c.eye[0]) * c.fw[0] + (y - c.eye[1]) * c.fw[1] + (z - c.eye[2]) * c.fw[2]); if (c.e < 38) this.birds(m, c, go); this.trees(m, c, 0); if (c.e >= 38) this.birds(m, c, go);
      if (A.wisps > 0) this.wisps(m, c, go, A); grains(this, this.speck, 150, { box: 46, big: .0042, near_: [c.D * .45, 0], drift: [go * .5, 0, go * .12], hue: [1, .93, .74, .85 * (1 - ease(14, 34, c.e))] });
      if (m.out < 1) { const k = .20 * (1 - m.out) ** 1.5; this.end.glow = this.end.glow.map((v, i) => v + [.62, .52, .38][i] * k); }      // out of the dark the light is dazzling at first
    }
    this.end.light = 1.02; this.finish(time, calm);
  }
  // mist and light of this moment, on the small sheets: 0 mist far back, 1 behind the train, 2 light, 3 mist on the ground
  weather(A, m, c, time, mist) {
    const x = c.W / 2 / c.f, y = c.H / 2 / c.f, dirs = [c.rt.map(v => v * x), c.up.map(v => v * y), c.fw], look = { low: A.low, high: A.high, lit: A.lit, sun: [A.sun[0], A.sun[1], 1.5, .9], time }, side = 1 - ease(16, 30, c.e), out = m.out;
    if (mist) { this.air_(0, k => { layer(this, dirs, { ...look, plane: [0, 1, 0, 24], band: [4, 40, -70, -60], size: [88, 52, 20, .5], much: A.much[1] * side }); this.air(m, k, time, A.high); }); haze(this, 1, dirs, { ...look, plane: [0, 1, 0, 8], band: [-8, 16, -70, -60], size: [64, 40, 12, .55], wind: [.006, 0], much: A.much[0] * side }); }
    if (A.much[2] > 0) haze(this, 3, dirs, { ...look, plane: [0, 0, 1, 3], rise: [0, 1, 0], band: [1e4, 2e4, -2e4, -1e4], size: [150, 86, 0, 1], gaps: [.47, .72], much: A.much[2] });
    light(this, { sun: A.sun, glow: A.glow, warm: A.warm, rim: [A.near[0], A.near[1], A.near[0] * .8, A.near[1] * .35], mist: A.mist, shade: [.30, .22, .44, A.shade], drift: [m.x * .010, 0], time });
    Object.assign(this.end, { lo: A.lo, hi: A.hi, rich: A.rich, glow: A.lift });
  }

  train(m) { const gl = this.gl, T = this.tex; this.use('train', { nose: m.nose, side: T.side, sidemask: T.sidemask, sheet: T.sheet, R0: this.rows[0], R1: this.rows[1], R2: this.rows[2], angle: this.cam.e }); this.body(); }
  body() { const gl = this.gl; gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.colorMask(true, true, true, false); gl.bindVertexArray(this.trainV); gl.drawElements(gl.TRIANGLES, this.trainN, gl.UNSIGNED_SHORT, 0); gl.colorMask(true, true, true, true); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }      // the edges of the frames under the floor are smooth

  // all trees that are on the screen, the far ones first
  trees(m, c, far) {
    const gl = this.gl, F = this.forest, e = c.e, step = Math.round(e / 2), B = this.many, d = B.d; let n = 0;
    let order = F.order[step]; if (!order) { const s = Math.sin(step * 2 * RAD), k = Math.cos(step * 2 * RAD), key = F.list.map(t => t.y * k - t.zc * s); order = F.order[step] = Uint16Array.from(F.list.keys()).sort((a, b) => key[b] - key[a]); }
    const sq = Math.min(1, Math.sin(e * RAD) + .24 * Math.cos(e * RAD)), fx = 2 * c.f / c.W, fy = 2 * c.f / c.H, { eye, fw, rt, up } = c, mist = e < 40;
    for (const i of order) {
      const t = F.list[i]; if ((t.y > 0) !== !!far) continue; const X = t.x + t.ox - eye[0], Y = t.y - eye[1], Z = t.zc - eye[2], z = X * fw[0] + Y * fw[1] + Z * fw[2]; if (z < 6) continue; const r = t.w * .9 + t.h * .7, sx = (X * rt[0] + Y * rt[1] + Z * rt[2]) * fx / z, sy = (X * up[0] + Y * up[1] + Z * up[2]) * fy / z; if (Math.abs(sx) > 1 + r * fx / z || Math.abs(sy) > 1 + r * fy / z || t.w * c.f / z < 1.6) continue;
      const q = e + t.late, a = ease(TREE_TURN[0], TREE_TURN[1], q), b = ease(TREE_TURN[2], TREE_TURN[3], q), k = t.kind;
      const add = (p, w, al, sqz, spin) => { const j = n++ * 16, s = p.r; d[j] = t.x + t.ox; d[j + 1] = t.y; d[j + 2] = t.zc; d[j + 3] = t.w * w / p.w; d[j + 4] = s[0]; d[j + 5] = s[1]; d[j + 6] = s[2]; d[j + 7] = s[3]; d[j + 8] = p.c[0]; d[j + 9] = p.c[1]; d[j + 10] = spin ? -1 + t.spin : p.f[1]; d[j + 11] = p.a; d[j + 12] = al; d[j + 13] = sqz; d[j + 14] = t.tone; d[j + 15] = t.phase; };
      if (n > 5100) break;
      if (k.same) { if (a < 1) add(k.side, 1, a > 0 ? 1 - a * a : 1, 1, 0); if (a > 0) add(t.top, k.wt, Math.min(1, a * 1.6), sq, 1); continue; }
      if (a < 1) add(k.side, 1, a > 0 ? 1 - a * a : 1, 1, 0); if (a > 0 && b < 1) add(k.mid, k.wm, Math.min(1, a * 1.6) * (b > 0 ? 1 - b * b : 1), 1, 0); if (b > 0) add(t.top, k.wt, Math.min(1, b * 1.6), 1, 1);
    }
    if (n) this.pour(B, n, 'tree', { pic: this.tex.trees, blur: 0 });
  }
  pour(B, n, name, set, depth = 1) { const gl = this.gl; this.state(1, depth, 0); gl.bindBuffer(gl.ARRAY_BUFFER, B.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, B.d, 0, n * 16); this.use(name, set); gl.bindVertexArray(B.a); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  plant() {
    const S = this.sprites, K = {}, def = (n, side, mid, top, w, hc, ox = 0, wm = 1, wt = 1, same = false) => { K[n] = { side: S[side], mid: S[mid], top: top.map(t => S[t]), w, hc, ox, wm, wt, same }; };
    def('mango', 'a0', 'm0', ['c3', 't0', 'c3'], 1.13, .565); def('teak', 'a1', 'm1', ['t1'], .723, .605, 0, 1.12, 1.15); def('banyan', 'a2', 'm2', ['c0'], 1.27, .655); def('slim', 'a3', 'm3', ['t3'], .375, .625, .07, 1, 1.3); def('coco', 'a4', 'm4', ['c5', 't4'], .643, .695, -.129, 1.08, 1.08); def('palm', 'a5', 'm5', ['t5', 'c5'], .66, .705, -.413, 1.08, 1.05); def('bamboo', 'a6', 'm6', ['c8'], 1.05, .625); def('shrub', 'a7', 'm7', ['c9'], 1.96, .46, 0, .96, .8);
    def('rain', 'b0', 'c1', ['c1'], 1.96, .635, 0, 1, .92, true); def('gulmohar', 'b1', 'c2', ['c2'], 1.80, .605, 0, 1, .95, true); def('jack', 'b2', 'c4', ['c4'], .703, .655, 0, 1, 1.05, true); def('areca', 'b3', 'n3', ['c6'], .583, .745, 0, 1.08, 1.1); def('banana', 'b4', 'n4', ['c7'], .916, .60, 0, 1, .95); def('clump', 'b5', 'c0', ['c0'], 1.19, .615, 0, 1, 1, true); def('thicket', 'b6', 'c9', ['c9'], 1.77, .40, 0, 1, .8, true); def('grass', 'b7', 'c9', ['c9'], 1.16, .415, 0, 1, .7, true);
    const T = this.world.trees, list = []; for (let i = 0; i < T.length; i += 6) { const k = K[this.world.species[T[i]]], j = i / 6, h = T[i + 4], a = (chance(j + 5) - .5) * .14; list.push({ x: T[i + 1], y: T[i + 2], z: T[i + 3], zc: T[i + 3] + k.hc * h, h, w: k.w * h, ox: k.ox * h, kind: k, top: k.top[j % k.top.length], tone: T[i + 5], phase: chance(j), late: (chance(j + 77) - .5) * 5, spin: a < 0 ? a + .999 : a }); }
    return { list, order: [] };
  }

  puff(n, p, w, h, turn, r, col, a, lift = 0) { const d = this.some.d, j = n * 16; d[j] = p[0]; d[j + 1] = p[1]; d[j + 2] = p[2]; d[j + 3] = w; d[j + 4] = h; d[j + 5] = turn; d[j + 6] = lift; d[j + 7] = 0; d[j + 8] = r[0]; d[j + 9] = r[1]; d[j + 10] = r[2]; d[j + 11] = r[3]; d[j + 12] = col[0]; d[j + 13] = col[1]; d[j + 14] = col[2]; d[j + 15] = a; return n + 1; }
  // on the ground, before anything stands on it: spray at the foot of every fall, long strokes of light that drift down the river
  water(m, c, time) {
    let n = 0; const Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(q => [...q, .5, .5]);
    if (m.x < 150) {
      const k = 1 - ease(80, 150, m.x), P = [[41, 28, 3.4, 5.2, .7], [45, 28, 3.2, 4, .55], [38, 21, -7.2, 6, .7], [47, 21, -7.4, 5.5, .6], [42, 35, 13.2, 3.4, .5], [36, 12, -18.5, 7, .85], [48, 12, -18.8, 6.4, .8], [42, 11, -17.5, 7.5, .85], [64.5, 16, -17.5, 3., .5], [66, 26, -5.5, 2.4, .4]];
      P.forEach((p, i) => { for (let j = 0; j < 5; j++) { const t = (time * (.10 + .05 * chance(i * 7 + j)) + j / 5 + chance(i)) % 1, s = p[3] * (.55 + .8 * t); n = this.puff(n, [p[0] + (chance(i * 9 + j) - .5) * p[3] * .9 + t * 1.6, p[1] - 1.2, p[2] + t * p[3] * .38], s * 1.7, s * 1.15, (chance(i + j * 3) - .5) * 1.2, Q[(i + j) % 4], [.985, .985, .955], p[4] * k * Math.sin(Math.PI * t) * .55); } });
    }
    if (n) this.pour(this.some, n, 'puff', { pic: this.tex.soft }, 0);
    if (m.x > 205) {
      n = 0; const S = this.world.stream, N = S.length / 3 - 1, vis = ease(205, 250, m.x), flat = Math.max(.35, -c.fw[2]);
      for (let i = 0; i < 84; i++) { const q = (chance(i + 300) + time * (.0036 + .0030 * chance(i + 410))) % 1 * (N - .001), j = Math.floor(q) * 3, f = q - Math.floor(q), x = mix(S[j], S[j + 3], f), y = mix(S[j + 1], S[j + 4], f); let dx = S[j + 3] - S[j], dy = S[j + 4] - S[j + 1]; const l = Math.hypot(dx, dy); dx /= l; dy /= l; const w = (3.2 + 2.6 * ease(60, 300, x)) * .82, o = (chance(i + 520) * 2 - 1) * w, a = dx * c.rt[0] + dy * c.rt[1], b = dx * c.up[0] + dy * c.up[1], t = (time * .055 * (.7 + .6 * chance(i + 77)) + chance(i + 630)) % 1, dark = i % 4 === 3;
        n = this.puff(n, [x - dy * o, y + dx * o, S[j + 2]], (5 + 7 * chance(i + 740)) * Math.hypot(a, b), (.42 + .75 * chance(i + 850)) * flat, Math.atan2(b, a), [0, i % 4 / 4, 1, .25], dark ? [.43, .53, .55] : [.88, .93, .92], Math.sin(Math.PI * t) * (dark ? .34 : .50) * vis); }
      this.pour(this.some, n, 'puff', { pic: this.tex.dabs }, 0);
    }
  }
  // thin mist that hangs in the gorge
  air(m, c, time, hue = [.95, .955, .87]) {
    let n = 0; const k = 1 - ease(80, 150, m.x), Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]].map(q => [...q, .5, .5]);
    for (let i = 0; i < 9; i++) { const t = (time * .012 * (1 + chance(i)) + chance(i + 40)) % 1; n = this.puff(n, [-10 + 130 * t, 58 + 60 * chance(i + 3), 14 + 14 * chance(i + 8)], 46, 13, 0, Q[i % 4], hue, .20 * k * Math.sin(Math.PI * t)); }
    this.pour(this.some, n, 'puff', { pic: this.tex.soft }, 0);
  }

  // small white birds: a few over the gorge, over the village and over the river, seen from the side at first and from above later. Their shadows run over the fields
  birds(m, c, time) {
    if (!this.has.birds) return; const F = [[14, 96, 17, 11.5, 7, .10, 4.6], [150, 262, 25, 9, 5, -.12, 5.0], [226, 372, 17, 17, 7, .16, 5.2], [452, 300, -19, 19, 6, 2.72, 4.8]], up = c.e > 38, W = 2.9; let n = 0;
    const add = shadow => F.forEach(([x0, x1, y0, z, count, h, v], g) => {
      const span = Math.abs(x1 - x0), way = span / Math.abs(Math.cos(h)), t = ((time * v + 37 * g + (g > 1 ? 40 : 8)) % (way + 30)) / way, dx = Math.cos(h), dy = Math.sin(h), lo = Math.min(x0, x1), hi = Math.max(x0, x1); if (hi < m.x - c.w * .8 || lo > m.x + c.w * .8) return;
      for (let i = 0; i < count; i++) { const a = i - (count - 1) * .38, b = Math.abs(a) * -2.3 - 1.1 * chance(i * 5 + g), q = a * 2.0 + 1.0 * chance(i * 3 + g * 7), s = t * way, bob = Math.sin(time * .7 + i * 1.9 + g) * .35, z1 = z + (up ? 0 : a * .55) + bob; let x = x0 + dx * (s + b) - dy * q, y = y0 + dy * (s + b) + dx * q; const al = ease(-.02, .05, t) * ease(1.03, .96, t); if (al <= 0) continue;
        const beat = (time * (1.9 + .3 * chance(i + g * 9)) + chance(i * 11 + g)) % 1, glide = chance(Math.floor(time * .35 + i * .37) + i * 13) > .72, f = glide ? 1 : [0, 1, 2, 3, 2, 1][Math.floor(beat * 6)], sx = dx * c.rt[0] + dy * c.rt[1], sy = dx * c.up[0] + dy * c.up[1], right = sx >= 0, turn = Math.atan2(sy, sx), cell = [(up ? 4 + (glide ? 0 : [0, 1, 2, 1, 3, 0][Math.floor(beat * 6)]) : f) / 8, 0, 1 / 8, 1];
        if (shadow) { if (!up) continue; x -= .82 * z1; y += .746 * z1; } const w = W * (up ? 1.15 : 1) * (.92 + .16 * chance(i + 60));
        if (!right && !up) { cell[0] += 1 / 8; cell[2] = -1 / 8; } n = this.puff(n, [x, y, shadow ? .3 : z1], w, w, up ? turn : (right ? turn : turn - Math.PI) * .6, cell, shadow ? [.20, .22, .14] : [1, 1, .985], al * (shadow ? .42 : 1), shadow ? .4 : 0); } });
    if (up) { add(true); if (n) this.pour(this.some, n, 'puff', { pic: this.tex.birds }); n = 0; } add(false); if (n) this.pour(this.some, n, 'puff', { pic: this.tex.birds });
  }

  // the mountain: its golden side comes in front of the station, then it is black, then its green side falls back and the land lies open
  mountain(m, c, rush) {
    const gl = this.gl, M = MOUNTAIN, { W, H } = c, px = 10 / c.f, cut = M.left / (M.left + M.wide - M.right), y = -5, long = W * (.0016 + .0075 * rush), quad = () => { gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    // left side: it keeps its size on the screen, so it is drawn on a flat sheet, in pixels from the middle
    const q = M.tall * H / 50, a = edge(m.s, W, H) - M.edge * q, a1 = a + M.left * q, mid = -.06 * H, near = a1 > -W / 2;
    // right side: it stands beside the track
    const d = [y - c.eye[1], -c.eye[2]], z = d[0] * c.fw[1] + d[1] * c.fw[2], one = c.f / z, b = (M.right + M.shift - c.eye[0]) * one, far = b < W / 2;
    const flat = f => { this.cam = { ...c, eye: [0, -10, 0], fw: [0, 1, 0], rt: [1, 0, 0], up: [0, 0, 1] }; f(); this.cam = c; };
    this.state(1, 0, 0); flat(() => { const x0 = near ? a1 - q : -W, x1 = far ? b + 2 * one : W; if (x1 > x0) { this.use('plain', { box: [x0 * px, -H * px, x1 * px, H * px], y: 0, tint: [...M.black, 1], use: 0 }); quad(); } });
    if (far) { const n = one * (M.wide - M.right) / (1 - cut); this.use('rock', { box: [M.right + M.shift, M.low, M.wide + M.shift, M.high], y, pic: this.tex.mountain, part: [cut, 1], smear: [long / n, .0012, 1.2] }); quad(); }
    if (near) flat(() => { this.use('rock', { box: [a * px, (mid + M.low * q) * px, a1 * px, (mid + M.high * q) * px], y: 0, pic: this.tex.mountain, part: [0, cut], smear: [long / (M.left * q / cut), .0016, 1.3] }); quad(); });
  }

  // plants close to the camera: they pass quickly, dark and out of focus
  nearby(m, c) {
    const S = this.sprites, L = [['b7', 5.5, -84, -2.4, 6.5], ['a7', 11, -80, -3.0, 7.0], ['b7', 33, -86, -3.6, 6.0], ['b6', 63, -82, -3.4, 8.0], ['a7', 78, -80, -3.2, 8.0], ['b7', 86, -78, -1.9, 7.5], ['b6', 100, -84, -2.2, 9.5]], d = this.many.d; let n = 0; const k = 1 - ease(10, 17, c.e); if (k <= 0 || m.x < -30) return;
    for (const [s, x, y, z, w] of L) { const p = S[s], j = n++ * 16; d.set([x, y, z, w / p.w, ...p.r, ...p.c, p.f[1], p.a, .96 * k, 1, 0, chance(n)], j); }
    this.pour(this.many, n, 'tree', { pic: this.tex.trees, blur: 3.2 }, 0);
  }
  // thin clouds that pass between the eye and the land, with their shadows on the fields
  wisps(m, c, time, A) {
    const Q = [[0, 0], [.5, 0], [0, .5], [.5, .5]], L = [[232, -34, 40], [262, 44, 44], [300, -38, 38], [322, 38, 48], [334, -33, 44], [398, 33, 46], [420, -30, 40], [448, 34, 50], [452, -26, 46]]; let n = 0;
    for (const pass of [0, 1]) L.forEach(([x, y, z], i) => { const X = x + 5 * Math.sin(time * .03 + i * 2) + time * .25 % 30 - 15, Y = y + 3 * Math.sin(time * .023 + i), w = (44 + 30 * chance(i + 12)) * (pass ? 1 : .92), a = A.wisps * (.5 + .3 * chance(i + 31)), turn = (chance(i + 9) - .5) * .5; n = this.puff(n, pass ? [X, Y, z] : [X - 26, Y + 24, 1], w, w * .44, turn, [...Q[(i * 3 + 1) % 4], .5, .5], pass ? A.high.map((v, j) => .35 * v + .65 * [1, .99, 1][j]) : [.24, .17, .34], a * (pass ? 1 : .42)); });
    if (n) this.pour(this.some, n, 'puff', { pic: this.tex.clouds }, 0);
  }
  // the end: the camera rises through white clouds. Each one stands in the air: while the camera passes it, it is large and faint, then it falls back below
  clouds(m, c, time) {
    const N = 34, t = m.clouds, list = []; let n = 0;
    for (let i = 0; i < N; i++) { const at_ = (i / N) ** .8 * .84, d = t - at_; if (d <= 0) continue; const s = .30 / (.10 + d * 1.35), u = ((i * .618034) % 1 - .5) * 1.34, v = (chance(i + 17) - .5) * 1.25, a = ease(0, .16, d) * .97; list.push([s, u, v, a, i]); }
    list.sort((a, b) => a[0] - b[0]);
    for (const [s, u, v, a, i] of list) { const D = c.D * clamp(1 - .16 * s, .25, .97), k = c.w * D / c.D, w = k * Math.min(2.4, .46 + .34 * s) * (.85 + .4 * chance(i + 5)) * Math.max(1, .62 * c.H / c.W), f = 1 + .55 * Math.min(s, 2.2) - .55 * .3; n = this.puff(n, [0, 1, 2].map(q => c.eye[q] + c.fw[q] * D + c.rt[q] * (u * f * k + Math.sin(time * .04 + i * 2.1) * 1.6) + c.up[q] * v * f * k * Math.max(.62, c.H / c.W)), w, w * .43 * 1.12, (chance(i + 9) - .5) * .5 + (i % 2 ? Math.PI : 0), [[0, 0], [.5, 0], [0, .5], [.5, .5]][i % 4].concat(.5, .5), TINT[i % 3], a); }
    if (n) this.pour(this.some, n, 'puff', { pic: this.tex.clouds }, 0); const k = ease(.62, .99, t); if (k > 0) this.cover(k);
  }
  cover(k) { this.end.cover = [.985 * k, .98 * k, .955 * k, k]; }
}
