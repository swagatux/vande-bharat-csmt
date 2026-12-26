// The train of the last scene. Its approved pictures are thrown onto its shape from the very place they were painted for, so its front and its first car look exactly like them,
// and turn as the train passes. The cars behind carry the approved painting of a coach. Every car stands on its own two bogies, so the train bends with the line.
import { GLSL, VIEW, CARS, clamp, mix, ease } from './valley.js';
import { FOG, RAD, line, dot, len } from './bridges.js';

const K = 217, HALF = 1.62, INNER = 1.425, { length: LONG, front: FRONT, coach: COACH } = CARS;                      // K: points of the pictures in a metre.  INNER: where the frames under the floor hang
export const BOGIES = [[3.96, 12.89], [18.91, 24.49], [29.88, 35.47], [40.86, 46.45], [51.84, 57.42], [62.81, 68.41], [73.80, 79.38], [85.43, 94.36]];      // of every car, metres behind the front
const OUTLINE = [[350, 200], [364, 130], [368, 95], [374, 74], [383, 56], [394, 43.5], [405, 34], [417, 25], [428, 18.5], [440, 11.5], [452, 6], [470, 2], [494.5, 0], [1014, 0]].map(([z, y]) => [y / K - HALF, (1262 - z) / K]);
// where each car is: its middle and its direction
export function seats(way, nose) { return BOGIES.flatMap(([a, b]) => { const p = way(nose - a), q = way(nose - b), x = p[0] - q[0], y = p[1] - q[1], l = Math.hypot(x, y); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, x / l, y / l]; }); }
const MIDDLE = BOGIES.map(b => -(b[0] + b[1]) / 2);

export const ONWAY = `uniform vec4 cars[8]; uniform float tail;
vec3 onway(vec3 l){ const float M[8] = float[8](${MIDDLE.map(v => v.toFixed(4)).join(', ')}); if (tail > .5) l.x = ${(-LONG).toFixed(4)} - l.x; int k = l.x > ${(-FRONT - .001).toFixed(4)} ? 0 : l.x < ${(FRONT - LONG + .001).toFixed(4)} ? 7 : clamp(1 + int(floor((-l.x - ${FRONT.toFixed(4)}) / ${COACH.toFixed(4)})), 1, 6); vec4 c = cars[k]; float x = l.x - M[k]; return vec3(c.xy + vec2(x * c.z - l.y * c.w, x * c.w + l.y * c.z), l.z); }
`;
Object.assign(GLSL, {
  // kind  0 first car, 1 a car behind, 2 frames under the first car, 3 under the others, 4 the front, 5 face of a wheel, 6 its tread, 7 dark, 8 the snow plough
  cars: [`in vec4 P; in vec3 C, N; in vec4 Q; out vec3 l, n, p; flat out int kind; uniform float form; ${ONWAY}${VIEW} void main(){ l = P.xyz; n = N; kind = int(P.w + .5); if (kind == 4) l = form < .5 ? mix(l, Q.xyz, form * 2.) : mix(Q.xyz, C, form * 2. - 1.); p = onway(l); gl_Position = see(p); }`, `in vec3 l, n, p; flat in int kind; out vec4 o; uniform sampler2D cloth, picA, picB; uniform vec4 cutA, cutB, MA[3], MB[3]; uniform vec3 eyeA, eyeB, eyeL, eye, fw; uniform float blend, side, steps, pale, ahead;      // ahead: seen from the front, up to 1 from straight ahead. There the first picture lies on its own true side, and only what it cannot see comes from its mirror picture
 ${FOG}
vec2 at_(vec4 m[3], vec3 P){ vec4 q = vec4(P, 1.); return vec2(dot(m[0], q), dot(m[1], q)) / dot(m[2], q); }
vec4 look(sampler2D s, vec2 t, vec2 x, vec2 y){ vec2 q = vec2(textureSize(s, 0)); float a = length(x * q), b = length(y * q); if (b > a) { vec2 h = x; x = y; y = h; float k = a; a = b; b = k; } float n = clamp(ceil(a / max(b, .6) - .2), 1., 6.); if (a < 1.1 || n < 1.5) return textureGrad(s, t, x, y); vec4 c = vec4(0.); for (float i = 0.; i < n; i++) c += textureGrad(s, t + x * ((i + .5) / n - .5), x / n, y); return c / n; }
// a place of the train in one approved picture: its colour, and how well it could be seen there
vec4 shot(sampler2D s, vec4 m[3], vec4 cut, vec3 e, vec3 P, vec3 f, vec3 P_, vec3 f_, float own){ vec2 a = at_(m, P), b = at_(m, P_), k = vec2(2752., 1536.) * (cut.zw - cut.xy), o_ = cut.xy / (cut.zw - cut.xy); vec2 ua = a / k - o_, ub = b / k - o_, ax = dFdx(ua), ay = dFdy(ua), bx = dFdx(ub), by = dFdy(ub), ia = step(vec2(.001), ua) * step(ua, vec2(.999)), ib = step(vec2(.001), ub) * step(ub, vec2(.999));
  float wa = own * ia.x * ia.y * smoothstep(.02, .20, dot(f, normalize(e - P))), wb = ib.x * ib.y * smoothstep(.02, .20, dot(f_, normalize(e - P_))); vec4 c = look(s, ua, ax, ay) * wa; if (wa < .99) c += look(s, ub, bx, by) * wb * (1. - wa); return c; }
// the part of the front that the first picture sees only from its edge: the far lamp, the far cheek and the far end of the dark gap.  The seam runs along the white band beside the window
float far_(){ float y = l.z > 1.6 ? min(.93 + (l.z - 1.6) * .245, 1.37) : l.z > .78 ? .93 : l.z > .50 ? .12 : 1.0; return smoothstep(y - .05, y + .05, l.y); }
vec4 paint(vec2 t, vec2 x, vec2 y){ return look(cloth, t, x, y); }
void main(){ float z = dot(p - eye, fw); vec3 P = vec3(l.x, l.y * side, l.z), f = vec3(n.x, n.y * side, n.z), P_ = vec3(P.x, -P.y, P.z), f_ = vec3(f.x, -f.y, f.z); vec4 c;
  float tx = 2660. + l.x * ${K.toFixed(1)}, tz = 1262. - l.z * ${K.toFixed(1)}; const vec2 S = vec2(3540., 1200.); vec2 gx = dFdx(vec2(tx, tz)) / S, gy = dFdy(vec2(tx, tz)) / S;
  if (kind == 8 && ahead <= 0. || kind == 4 && ahead > 0. && l.z < .435 + .105 * abs(l.y)) discard;
  if (kind == 4 && (l.x < -3.66 || l.z < .10 || (l.z < 1. && (l.x < -1.10 || (l.z < .62 && abs(l.y) > 1.55))))) discard;
  float qx = tx < -858. ? mod(tx + 858., 2382.) - 3240. : tx; vec2 t = vec2(qx + 3240., max(tz, 372.) - 340.) / S;
  if (kind == 1 || kind == 3) { c = paint(t, gx, gy); if (kind == 1 && l.z > 3.7) c /= max(c.a, .1); }
  else if (kind == 5) { vec2 w = vec2(l.x, l.z - .507); c = paint(vec2(130. + (side * l.y < 0. ? 0. : 750.), 1080.) / S + (n.xz * vec2(1., -1.)) * 113. / S, gx, gy); if (length(n.xz) > 1.) discard; c.a = 1.; }
  else if (kind == 6) c = vec4(.19, .155, .18, 1.); else if (kind == 7) c = vec4(.165, .135, .155, 1.);
  else {
    vec4 a = vec4(0.); if (blend < 1.) a += (ahead > 0. && (kind == 4 || kind == 8) ? shot(picA, MA, cutA, eyeA, l, n, vec3(l.x, -l.y, l.z), vec3(n.x, -n.y, n.z), 1. - ahead * far_()) : shot(picA, MA, cutA, eyeA, P, f, P_, f_, 1.)) * (1. - blend); if (blend > 0.) a += shot(picB, MB, cutB, eyeB, P, f, P_, f_, 1.) * blend; vec2 u = at_(MA, P);
    if (kind == 2) { float own = step(steps, tx); vec4 b = tx < 300. ? paint(t, gx, gy) : paint(vec2(tx + 710., tz - 340. + 282.) / S, gx, gy); if (tz - 340. + 282. > 1199. && tx >= 300.) b = vec4(0.); c = mix(b, a, own); }
    else { float k = kind == 0 && tx < 300. ? smoothstep(20., 160., u.x) * smoothstep(.4, .9, a.a) : 1.; vec3 g = mix(vec3(.19, .155, .18), vec3(.90, .43, .14), smoothstep(1.25, 1.7, l.z)); if (l.z > 3.5 && a.a < .95) { vec4 r = paint(vec2(3240. + 120., max(tz, 378.) - 340.) / S, vec2(0.), vec2(0.)); g = r.rgb / max(r.a, .1); } vec4 q = vec4(mix(g, a.rgb / max(a.a, .01), smoothstep(.35, .85, a.a)), 1.); if (kind == 8) q = vec4(mix(vec3(.38, .345, .36), a.rgb / max(a.a, .01), smoothstep(.3, .8, a.a)), 1.); else if (kind == 4 && l.z < .75) q = vec4(a.rgb / max(a.a, .01), smoothstep(.25, .75, a.a)); c = k < 1. ? mix(paint(t, gx, gy), q, k) : q; if (kind == 0) c.a = 1.; }
  }
  if (pale > 0. && (kind == 1 || kind == 3 || (kind > 4 && l.x < -16.2))) { float k = (-l.x - 16.2) / 10.976, h = k < 1. ? .24 : k < 2. ? .41 : k < 3. ? .52 : k < 4. ? .59 : k < 5. ? .66 : .72; c.rgb = mix(c.rgb, vec3(.80, .765, .735) * c.a, h * pale * (kind == 1 ? 1. : .55)); }
  if (c.a < .02) discard; o = vec4(misty(c.rgb / max(c.a, .001), z), 1.) * clamp(c.a * 1.25 - .1, 0., 1.); }`],
});

// ---------- Its shape ----------
function mesh() {
  const P = [], N = [], I = { first: [], rest: [] }, put = (k, q, n) => { const b = P.length / 4, m = I[k]; q.forEach((v, i) => { P.push(v[0], v[1], v[2], v[3]); N.push(...(Array.isArray(n[0]) ? n[i] : n)); }); m.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const rim = [[0, 4.215], ...OUTLINE], slope = rim.map((_, i) => { const a = rim[Math.max(0, i - 1)], b = rim[Math.min(rim.length - 1, i + 1)], x = b[1] - a[1], y = -(b[0] - a[0]), l = Math.hypot(x, y); return [x / l, y / l]; });      // outward
  slope[0] = [0, 1]; for (let i = rim.length - 2; i < rim.length; i++) slope[i] = [-1, 0];
  const hull = (k, a, b, kind) => { for (const s of [1, -1]) for (let i = 0; i < rim.length - 1; i++) { const [y, z] = rim[i], [Y, Z] = rim[i + 1], n = [0, s * slope[i][0], slope[i][1]], m = [0, s * slope[i + 1][0], slope[i + 1][1]]; put(k, [[a, s * y, z, kind], [b, s * y, z, kind], [b, s * Y, Z, kind], [a, s * Y, Z, kind]], [n, n, m, m]); } };
  const wall = (k, a, b, y, z, Z, kind) => put(k, [[a, y, z, kind], [b, y, z, kind], [b, y, Z, kind], [a, y, Z, kind]], [0, Math.sign(y) || -1, 0]), across = (k, x) => { for (let i = 0; i < rim.length - 1; i++) { const [y, z] = rim[i], [Y, Z] = rim[i + 1], q = .955, h = v => 1. + (v - 1.) * (v > 2 ? .982 : 1); put(k, [[x, y * q, h(z), 7], [x, -y * q, h(z), 7], [x, -Y * q, h(Z), 7], [x, Y * q, h(Z), 7]], [1, 0, 0]); } };
  const wheel = (k, x) => { for (const s of [-1, 1]) { const y = s * .875, R = .52, m = 1.06; put(k, [[x - R * m, y, .507 - R * m, 5], [x + R * m, y, .507 - R * m, 5], [x + R * m, y, .507 + R * m, 5], [x - R * m, y, .507 + R * m, 5]], [[-m, 0, -m], [m, 0, -m], [m, 0, m], [-m, 0, m]]); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28319, e = (i + 1) / 20 * 6.28319, q = (t, w) => [x + R * Math.cos(t), w, .507 + R * Math.sin(t), 6]; put(k, [q(a, y), q(e, y), q(e, y - s * .135), q(a, y - s * .135)], [Math.cos(a), 0, Math.sin(a)]); } } };
  hull('first', -FRONT, -3.42, 0); for (const y of [-INNER, INNER]) wall('first', -FRONT, -.95, y, 0, 1.16, 2); wall('first', -FRONT, -2.1, 0, .20, 1.14, 7); across('first', -FRONT + .02); for (const x of [-11.64, -14.15]) wheel('first', x);
  for (let k = 0; k < 6; k++) { const a = -FRONT - k * COACH, b = a - COACH; hull('rest', b, a, 1); for (const y of [-INNER, INNER]) wall('rest', b, a, y, 0, 1.16, 3); wall('rest', b, a, 0, .20, 1.14, 7); across('rest', a - .02); across('rest', b + .02); for (const x of [BOGIES[k + 1][0] - 1.255, BOGIES[k + 1][0] + 1.255, BOGIES[k + 1][1] - 1.255, BOGIES[k + 1][1] + 1.255]) wheel('rest', -x); }
  return { P: new Float32Array(P), N: new Float32Array(N), first: new Uint16Array(I.first), rest: new Uint16Array(I.rest) };
}
const inverse3 = m => { const [a, b, c] = m, x = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], n = dot(a, x(b, c)), i = [x(b, c), x(c, a), x(a, b)]; return [0, 1, 2].map(r => [i[0][r] / n, i[1][r] / n, i[2][r] / n]); };

// The front: one closed surface, how far it is from a point inside it, for every direction (0: open).  The painted pictures are not quite one and the same body, so it has three forms: for those from the front, for the ones between, and from the side
function front(V, { size: [T, F], middle, bend }, d) {
  const forms = [], up = new Int32Array(T * F); for (let k = 0, q = 0; k < 3; k++) { const col = new Int32Array(F), P = new Float32Array(T * F * 4), r = new Float32Array(T * F); for (let t = 0, i = 0; t < T; t++) for (let f = 0, v = 0; f < F; f++, i++) { v += d[q++]; col[f] += v; up[i] += col[f]; r[i] = up[i] / 4000; const a = (t / (T - 1)) ** bend * Math.PI / 2, b = f / F * 2 * Math.PI; P[i * 4] = middle[0] + Math.cos(a) * r[i]; P[i * 4 + 1] = middle[1] + Math.sin(a) * Math.cos(b) * r[i]; P[i * 4 + 2] = middle[2] + Math.sin(a) * Math.sin(b) * r[i]; P[i * 4 + 3] = 4; } forms.push({ P, r }); }
  const r = forms[1].r, I = [], own = T * F; let P = forms[1].P, N = new Float32Array(own * 3); const at_ = (t, f) => t * F + (f + F) % F;
  for (let t = 0; t < T; t++) for (let f = 0; f < F; f++) { const k = at_(t, f), g = (a, b) => [0, 1, 2].map(i => P[a * 4 + i] - P[b * 4 + i]), u = g(at_(Math.min(T - 1, t + 1), f), at_(Math.max(0, t - 1), f)), v = g(at_(t, f + 1), at_(t, f - 1)), n = t ? [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]] : [1, 0, 0], l = Math.hypot(...n) || 1; N.set(n.map(q => q / l), k * 3); if (t < T - 1) { const q = [k, at_(t + 1, f), at_(t + 1, f + 1), at_(t, f + 1)]; if (q.every(i => r[i] > 0)) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); } }
  // the snow plough, seen from ahead: two bent plates that meet in the middle, and the dark behind them
  const more = [], turned = [], plate = (q, n, k) => { const b = own + more.length / 4; for (const v of q) { more.push(...v, k); turned.push(...n); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }, [t0, t1, t2] = [[-.59, 0, .455], [-.70, 0, .27], [-.60, 0, .055]];
  for (const s of [-1, 1]) { const e0 = [-.97, s * 1.63, .625], e1 = [-1.0, s * 1.585, .27], e2 = [-.89, s * 1.34, .075]; plate([t0, e0, e1, t1], [.97, s * .23, .05], 8); plate([t1, e1, e2, t2], [.97, s * .2, -.1], 8); } plate([[-1.12, -1.5, .25], [-1.12, 1.5, .25], [-1.12, 1.5, .74], [-1.12, -1.5, .74]], [1, 0, 0], 7);
  const add = (a, b) => { const o = new Float32Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; }; N = add(N, turned); for (const f of forms) f.P = add(f.P, more); P = forms[1].P;
  return [V.vao([[0, forms[0].P, 4], [3, P, 4], [1, forms[2].P, 3, 0, V.gl.FLOAT, false, 0, 16], [2, N, 3]], new Uint16Array(I)), I.length];
}

export class Cars {
  // cards: the approved pictures by their number (0 from the front ... 96 from the side), each with a texture and the part of the picture it holds.  raw: gives the camera of such a moment.  nose: the shape of the front.  cloth: the painting of a coach
  constructor(valley, { cards, raw, nose, cloth }) {      // nose: [its measures, its numbers]
    this.v = valley; Object.assign(this, { cards, cloth }); this.nose = front(valley, ...nose); const gl = valley.gl, m = mesh(); this.first = [valley.vao([[0, m.P, 4], [2, m.N, 3]], m.first), m.first.length]; this.rest = [valley.vao([[0, m.P, 4], [2, m.N, 3]], m.rest), m.rest.length];
    this.shots = {}; for (const i in cards) { const r = raw(i / 96), M = [0, 1, 2].map(j => { const [A, B, C, E] = r.slice(j * 4, j * 4 + 4); return [A * K, B * K, -C * K, A * 2660 + B * HALF * K + C * 1262 + E]; }), I = inverse3(M.map(v => v.slice(0, 3))), e = I.map(v => -(v[0] * M[0][3] + v[1] * M[1][3] + v[2] * M[2][3])); this.shots[i] = { i: +i, M, eye: e, angle: Math.atan2(e[0], -e[1]) / RAD }; }
    const S = Object.values(this.shots).sort((a, b) => a.i - b.i); this.turn = line(...S.map(s => [-s.angle, s.i]).filter((s, i, a) => !i || s[0] > a[i - 1][0] + 1e-4)); this.numbers = S.map(s => s.i);
    this.soft = gl.createSampler(); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(this.soft, k, v); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.samplerParameterf(this.soft, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  }
  // the eye, seen from a car.  tail: from the last one, which is the first one turned round
  local(seat, k, eye, tail) { const [x, y, c, s] = seat.slice(k * 4, k * 4 + 4), X = eye[0] - x, Y = eye[1] - y, u = X * c + Y * s + MIDDLE[k]; return [tail ? -LONG - u : u, Y * c - X * s, eye[2]]; }
  // ends: only the two fronts, the cars between them are drawn by someone else
  draw(cars, { set = {}, force, ends = false } = {}) {
    const V = this.v, gl = V.gl, c = V.cam; gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    const common = { cars, cloth: this.cloth, steps: 1370, ...set }, go = (m, o) => { V.use('cars', { ...common, ...o }); for (let i = 0; i < 3; i++) gl.bindSampler(i, this.soft); gl.bindVertexArray(m[0]); gl.drawElements(gl.TRIANGLES, m[1], gl.UNSIGNED_SHORT, 0); };
    const e3 = this.local(cars, 3, c.eye); const e0 = this.local(cars, 0, c.eye), t0 = clamp(this.turn(-Math.atan2(e0[0], Math.abs(e0[1])) / RAD) / 96); if (!ends) go(this.rest, { tail: 0, side: e3[1] < 0 ? 1 : -1, pale: this.pale ?? .32 * (1 - ease(.20, .42, t0)) });
    for (const tail of [1, 0]) { const e = this.local(cars, tail ? 7 : 0, c.eye, tail), side = e[1] < 0 ? 1 : -1, a = Math.atan2(e[0], Math.abs(e[1])) / RAD, f = force ?? this.turn(-a), L = this.numbers; let j = 0; while (j < L.length - 2 && L[j + 1] <= f) j++; const A = L[j], B = L[Math.min(L.length - 1, j + 1)], q = clamp((clamp((f - A) / (B - A || 1)) - .30) / .40), s = this.shots, t = clamp(f / 96);
      const o = { tail, side, picA: this.cards[A].tex, picB: this.cards[B].tex, cutA: this.cards[A].cut, cutB: this.cards[B].cut, MA: s[A].M.flat(), MB: s[B].M.flat(), eyeA: s[A].eye, eyeB: s[B].eye, eyeL: [e[0], e[1] * side, e[2]], blend: q * q * (3 - 2 * q), form: t, steps: 1370 + 115 * (1 - t) ** 1.5, ahead: A ? 0 : .001 + .999 * ease(53, 60, a) }; if (!ends) go(this.first, o); go(this.nose, o); }
    for (let i = 0; i < 3; i++) gl.bindSampler(i, null); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  }
}
