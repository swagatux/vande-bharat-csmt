// Mist, light and colour of scenes 2, 3 and 4: coloured mist that stands in the land at its own distance, a soft light that changes while you scroll, and bright grains in the air.
// It is all drawn on small sheets, so it costs next to nothing.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

export const AIR = {
  // a wall of mist that stands upright in the land.  plane: where;  along: its direction;  band: heights (m): full, gone above, gone below, full;  size: metres of one tile of the mist along and up, how ragged its border is, how loose it is;  gaps: what stays free of it, where it is full
  haze: [`out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(v, 0., 1.); }`, `in vec2 v; out vec4 o; uniform vec3 i0, i1, i2, eye, along, rise, low, high, lit; uniform vec4 plane, band, size, sun; uniform vec2 wind, gaps; uniform float time, much, aspect, slide; uniform sampler2D noise;
void main(){ vec3 d = i0 * v.x + i1 * v.y + i2; float q = dot(plane.xyz, d), t = (plane.w - dot(plane.xyz, eye)) / (abs(q) < 1e-5 ? 1e-5 : q); if (t < 0.) t = 1e4; vec3 P = eye + d * t; float h = dot(P, rise); vec2 w = vec2(dot(P, along) / size.x + slide, h / size.y) + wind * time;
  float n = smoothstep(gaps.x, gaps.y, texture(noise, w).r * .72 + texture(noise, w * 1.7 + .37 - wind * time * .8).r * .28), z = h + (n - .5) * size.z, a = smoothstep(band.y, band.x, z) * smoothstep(band.z, band.w, z) * mix(1. - size.w, 1., n) * much;
  vec2 s = vec2(v.x * aspect, v.y) - sun.xy; vec3 k = mix(mix(low, high, smoothstep(band.w, band.y, h)), lit, sun.w * exp(-dot(s, s) / (sun.z * sun.z))); o = vec4(k * a, a); }`],
  // the soft light over the picture: a wide glow, shadows of clouds, and mist close to the eye at the lower and upper border.  sun: where the light comes from (0 0 middle of the screen, 1 = half its height);  glow: how wide, how strong;  rim: height of the mist at the bottom, how dense, the same at the top;  shade: colour and strength of the shadows of clouds
  shine: [`out vec2 v; void main(){ v = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(v, 0., 1.); }`, `in vec2 v; out vec4 o; uniform vec4 rim, shade; uniform vec3 warm, mist; uniform vec2 sun, glow, drift; uniform float time, aspect; uniform sampler2D noise;
void main(){ vec2 p = vec2(v.x * aspect, v.y), d = p - sun; vec3 k = warm * glow.y * exp(-dot(d, d) / (glow.x * glow.x)); float e = max(k.r, max(k.g, k.b)) * .42;
  if (shade.a > 0.) { float c = smoothstep(.44, .60, texture(noise, p * .085 + drift * .5 + time * .0016).r * .7 + texture(noise, p * .21 - drift * .3 + .4).r * .3) * shade.a; k = mix(k, shade.rgb, c); e = mix(e, 1., c); }
  float m = texture(noise, vec2(p.x * .16, p.y * .30) + drift * .6 + vec2(time * .006, 0.)).r * .6 + texture(noise, vec2(p.x * .41, p.y * .66) + drift * 1.1 + vec2(time * .011, .4)).g * .4; m = smoothstep(.30, .70, m);
  float f = rim.y * smoothstep(rim.x, -.15, v.y + 1. - (m - .5) * rim.x * .9) * mix(.55, 1., m) + rim.w * smoothstep(rim.z, -.10, 1. - v.y - (m - .5) * rim.z * .45) * mix(.78, 1., m); f = clamp(f, 0., 1.);
  o = vec4(k * (1. - f) + mist * f, e * (1. - f) + f); }`],
  // bright grains that hang in the air: each one has a place in a box that moves with the eye, near ones are out of focus
  grain: [`in vec2 q; out vec2 u; out vec2 a; uniform float time, box, big; uniform vec3 drift, eye, fw, rt, up; uniform vec2 view, near_; uniform vec4 lens; float h(float n){ return fract(sin(n * 91.345 + 7.13) * 47453.5453); }
vec4 see(vec3 P){ vec3 d = P - eye; float z = dot(d, fw); return vec4(dot(d, rt) * lens.x, dot(d, up) * lens.y, z * (lens.w + lens.z) / (lens.w - lens.z) - 2. * lens.w * lens.z / (lens.w - lens.z), z); }
void main(){ float i = float(gl_InstanceID); vec3 r = vec3(h(i), h(i + 311.7), h(i + 723.1)), c = eye + fw * (near_.x + box * .5), g = r * box + drift * (.6 + .8 * h(i + 91.)) + vec3(sin(time * .23 + i), cos(time * .19 + i * 1.7), sin(time * .31 + i * 2.3)) * .02 * box; vec3 P = c + mod(g - c + box * .5, box) - box * .5; vec4 s = see(P);
  float l = h(i + 9.), size = big * (.35 + 1.3 * l * l * l), px = size * view.y; float w = max(px, 1.6); a = vec2(min(1., px / 1.6) * smoothstep(near_.x, near_.x * 1.5, s.w) * smoothstep(near_.x + box, near_.x + box * .7, s.w) * (.35 + .65 * max(0., sin(time * (.5 + h(i + 3.)) + i * 2.1))) * mix(1., .34, l * l), mix(.15, .75, l)); u = q * 2. - 1.; gl_Position = vec4(s.xy + u * w / view * s.w * 1.4, s.z, s.w); }`, `in vec2 u; in vec2 a; out vec4 o; uniform vec4 hue; void main(){ float k = smoothstep(1., a.y, length(u)) * a.x * hue.a; if (k < .004) discard; o = vec4(hue.rgb * k, k * .85); }`],
  // sunlight that glitters on the water: short strokes of the brush that flash up for a moment.  mid: middle of the field, box: its size, long: length of a stroke in metres;  sun: where on the screen most of them are, and how wide
  glint: [`in vec2 q; out vec2 u; out float a; uniform float time, box, level, long_, flat_; uniform vec3 eye, fw, rt, up; uniform vec2 mid, view; uniform vec4 lens, sun; uniform sampler2D noise; float h(float n){ return fract(sin(n * 91.345 + 7.13) * 47453.5453); }
void main(){ float i = float(gl_InstanceID); vec2 r = vec2(h(i), h(i + 311.7)), P = mid + mod(r * box - mid + box * .5, box) - box * .5; vec3 d = vec3(P, level) - eye; float z = dot(d, fw); vec2 c = vec2(dot(d, rt) * lens.x, dot(d, up) * lens.y) / z;
  float t = time * (.35 + .5 * h(i + 5.)) + i * .618, k = sin(3.1416 * fract(t)); k *= k; k *= step(.45, h(i + floor(t) * 7.)); float X = c.x * view.x / view.y - sun.x, e = length(P - mid) / box * 2.; a = k * exp(-X * X / (sun.z * sun.z)) * smoothstep(1., .75, e) * sun.w * smoothstep(.40, .62, textureLod(noise, P * .006 + .3, 0.).r + .18 * flat_); if (z < 1.) a = 0.;
  float w = long_ * (.5 + h(i + 9.)) * lens.x * view.x * .5 / z; w = clamp(w, view.y * .006, view.y * .06); vec2 s = (q - .5) * vec2(w, w * .30) * step(.004, a); u = vec2(q.x, (floor(h(i + 13.) * 4.) + 1. - q.y) / 4.); gl_Position = vec4(c + s / view * 2., 0., 1.); }`, `in vec2 u; in float a; out vec4 o; uniform sampler2D pic; uniform vec3 hue; void main(){ float k = texture(pic, u).a * a; if (k < .004) discard; o = vec4(hue * k, k); }`],
};

// a table of moments: [place, value], a value is a number or a list. Between two moments it goes over softly
export function script(rows) { return s => { let i = 0; while (i < rows.length - 1 && s > rows[i + 1][0]) i++; const a = rows[i], b = rows[Math.min(i + 1, rows.length - 1)], t = clamp((s - a[0]) / (b[0] - a[0] || 1)), k = t * t * (3 - 2 * t), o = {}; for (const n in a[1]) { const x = a[1][n], y = b[1][n]; o[n] = Array.isArray(x) ? mixed(x, y, k) : x + (y - x) * k; } return o; }; }

const screen = V => { const c = V.cam; return { aspect: c.W / c.H }; }, fill = V => { const gl = V.gl; gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); };
// mist on the small sheet i.  dirs: directions of the screen
export function haze(V, i, dirs, set) { V.air_(i, () => layer(V, dirs, set)); }
export function layer(V, dirs, set) { if (set.much <= .003) return; V.state(1, 0, 0); V.use('haze', { ...screen(V), i0: dirs[0], i1: dirs[1], i2: dirs[2], along: [1, 0, 0], rise: [0, 0, 1], wind: [.004, 0], slide: 0, gaps: [.34, .66], sun: [0, 0, 1, 0], ...set }); fill(V); }
// light over the finished picture
export function light(V, set) { V.onto(V.airs[2], .25, () => { V.state(0, 0, 0); V.use('shine', { ...screen(V), drift: [0, 0], glow: [1, 0], rim: [0, 0, 0, 0], shade: [0, 0, 0, 0], mist: [1, 1, 1], ...set }); fill(V); }); V.end.air = true; }
export function grains(V, quad, n, set) { const gl = V.gl; V.state(1, 1, 0); V.use('grain', { near_: [4, 0], drift: [0, 0, 0], ...set }); gl.bindVertexArray(quad); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
export function glints(V, quad, n, set) { const gl = V.gl; V.state(1, 0, 0); V.use('glint', set); gl.bindVertexArray(quad); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
