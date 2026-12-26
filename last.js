// The end: one quiet screen that does not follow the scroll. The Vande Bharat crosses the Godavari Arch Bridge in the evening light, again and again. Water, boats, flags and clouds move by themselves.
// The picture is made of layers that were painted for one camera: sky, land with the water, the far half of the bridge, the near half of it, the boats. The train runs between the two halves, the words stand behind the bridge.
import { GLSL, NOISE, CARS, clamp, mix, ease, chance } from './valley.js';
import { pinhole, RAD } from './bridges.js';
import { seats } from './cars.js';
import { light, glints } from './air.js';
import { picture } from './feed.js';

// ---------- Settings ----------
const PAINTED = false;                                                                             // as long as its paintings are not there, only my test page shows it
export const LENGTH = PAINTED || self.endScreen ? 1.6 : 0, OVER = .78;                                                             // screens of scroll: the evening mist rises over the valley (0 to OVER), then this picture is there
const PIC = { W: 2752, H: 1536, f: 1900, hor: 1010, eye: [0, -53, 3.4], az: -55 };                  // the camera of the paintings.  x: along the bridge, the train runs to +x;  hor: height of the horizon
const TRIP = { every: 42, pace: 25, from: -640, first: -300 };                                     // the train: seconds from one to the next, metres a second, where its front begins, and where it is when the picture comes up
const BOATS = [                                                                                    // place in the picture: x, y, width, height, the point it swings around, how far it swings
  { box: [1812, 1224, 358, 76], at: [1985, 1268], up: 1.6, turn: .35, late: 1.3 }, { box: [98, 1200, 266, 64], at: [235, 1242], up: 1.8, turn: .4, late: 4.1 },
  { box: [452, 1026, 494, 356], at: [690, 1345], up: 2.6, turn: .55, late: 0, flags: [[547, 1074, 602, 1121], [816, 1041, 875, 1088]] }, { box: [44, 1384, 474, 92], at: [285, 1438], up: 3.2, turn: .5, late: 2.6 }, { box: [926, 1346, 548, 122], at: [1190, 1416], up: 3.4, turn: .45, late: 5.2 } ];
const ARCH = 578;                                                                                  // height of the big arch in the picture: the words reach down to it and stand a little behind it
export const DUSK = [1, .80, .745];                                                                       // colour of the evening mist
const LINES = [{ text: 'HAPPY', font: 'Heading, "Arial Black"' }, { text: 'JOURNEY', font: 'Heading, "Arial Black"' }], HINDI = { text: 'शुभ यात्रा', font: 'Yatra, "Nirmala UI", "Noto Sans Devanagari", sans-serif' };      // the same wish in Hindi, in letters like those on the painted boards of the railway

export function moment(e) { return { e, mist: clamp(e / OVER), here: e >= OVER, show: ease(OVER, OVER + .5, e) }; }

// which part of the paintings the screen shows
function view(W, H) {
  const a = W / H, wide = a > PIC.W / PIC.H, w = wide ? PIC.W : PIC.H * a, h = wide ? PIC.W / a : PIC.H, tall = clamp((1.5 - a) / .9), x = clamp(mix(PIC.W / 2, 730, tall), w / 2, PIC.W - w / 2) - w / 2, y = wide ? (PIC.H - h) * .72 : 0;
  return { x, y, w, h, k: W / w };
}

Object.assign(GLSL, {
  // the sky, and the land with its moving water.  win: the part that is shown;  size: of the painting, in points of the picture;  move: how far it has drifted
  dusk: [`in vec4 Q; out vec2 u; uniform vec4 win; void main(){ u = win.xy + vec2(Q.x, 1. - Q.y) * win.zw; gl_Position = vec4(Q.xy * 2. - 1., 0., 1.); }`, `in vec2 u; out vec4 o; uniform sampler2D pic; uniform vec4 size; uniform float hor, time; ${NOISE}
void main(){ vec2 p = u; if (hor > 0. && u.y > hor) { float v = max(u.y - hor, 1.) / 526.; vec2 q = vec2((u.x - 1376.) / 1900. / (v + .012), 1. / (v + .012)); float a = texture(noise, q * vec2(.55, .31) + time * vec2(.004, .013)).r - .5, b = texture(noise, q.yx * vec2(.83, 1.3) - time * vec2(.017, .006)).g - .5; p += vec2(a * 34. + b * 14., a * 5. - b * 3.) * (.10 + v); p.y = max(p.y, hor); }
  o = texture(pic, (p - size.xy) / size.zw); }`],
  // a painted layer, or a piece of it that swings on the water.  box: place and size in points of the picture;  turn: angle, and the point it turns around;  flags: pieces that move in the wind
  print: [`in vec4 Q; out vec2 u; uniform vec4 win, box, turn; void main(){ vec2 p = box.xy + vec2(Q.x, 1. - Q.y) * box.zw; u = p; vec2 d = p - turn.xy; p = turn.xy + vec2(d.x * cos(turn.z) - d.y * sin(turn.z), d.x * sin(turn.z) + d.y * cos(turn.z)) + vec2(0., turn.w); p = (p - win.xy) / win.zw; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.); }`, `in vec2 u; out vec4 o; uniform sampler2D pic; uniform vec4 size, flagA, flagB; uniform float time;
void main(){ vec2 p = u; for (int i = 0; i < 2; i++) { vec4 f = i == 0 ? flagA : flagB; if (f.z > 0. && u.x > f.x && u.x < f.z && u.y > f.y - 14. && u.y < f.w + 14.) { float t = (u.x - f.x) / (f.z - f.x); p.y += sin(t * 5.6 - time * 4.6 + float(i) * 2.) * 7. * t; p.x += sin(t * 4. - time * 4.6 + float(i)) * 2.2 * t; } } o = texture(pic, (p - size.xy) / size.zw); }`],
  // one letter.  box: place and size on the screen (0 to 1), clip: nothing of it is seen above and below
  glyph: [`in vec4 Q; out vec2 u; out float y; uniform vec4 box, uv; void main(){ vec2 p = box.xy + vec2(Q.x, 1. - Q.y) * box.zw; u = mix(uv.xy, uv.zw, vec2(Q.x, 1. - Q.y)); y = p.y; gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.); }`, `in vec2 u; in float y; out vec4 o; uniform sampler2D pic; uniform vec4 hue; uniform vec2 clip; void main(){ if (y < clip.x || y > clip.y) discard; o = hue * texture(pic, u).a; }`],
});

export class Last {
  constructor(valley) { this.v = valley; this.gl = valley.gl; this.tex = {}; this.letters = []; }

  async load(base, { small = false, get = fetch, step, cars }) {
    const gl = this.gl, V = this.v; this.cars = cars; const ready = V.prepare([['dusk'], ['print'], ['glyph']]), fonts = Promise.all([['400 80px Heading', 'HAPPY JOURNEY'], ['400 60px Yatra', HINDI.text]].map(([f, t]) => document.fonts.load(f, t).catch(() => {})));
    await Promise.all(['sky', 'land', 'back', 'front', 'boats'].map(async n => { this.tex[n] = await picture(gl, await (await get(base + n + '.webp')).blob(), { as: 'over', sharp: false }); step && step(); })); await Promise.all([ready, fonts]); this.whole = true;
  }

  // the words as one picture, as sharp as the screen
  write(W, H) {
    const key = W + 'x' + H; if (this.key === key) return; this.key = key; const gl = this.gl, a = W / H, win = view(W, H), cap = Math.round(a > 1 ? Math.min((clamp((ARCH - win.y) / win.h, .2, .42) - .034) / 2.60 * H, .062 * W) : Math.min(.098 * W, .075 * H)), c = document.createElement('canvas'), g = c.getContext('2d'), size = cap / .75, pad = Math.ceil(cap * .12), high = cap + 2 * pad;
    const lines = LINES.map(l => { g.font = `400 ${size}px ${l.font}`; let x = 0; const row = [...l.text].map((t, i) => { const w = g.measureText(l.text.slice(0, i + 1)).width, r = { t, x, w: w - x }; x = w; return r; }); return { ...l, row, w: x }; });
    const hindi = `400 ${Math.round(cap * .72)}px ${HINDI.font}`; g.font = hindi; const q = g.measureText(HINDI.text), up = Math.ceil(q.actualBoundingBoxAscent), down = Math.ceil(q.actualBoundingBoxDescent), hw = Math.ceil(q.width), top0 = Math.round(H * (a > 1 ? .034 : .07)), top = top0 + up + Math.round(down * .5 + cap * .16), gap = Math.round(cap * .115);
    c.width = Math.ceil(Math.max(hw + 2 * pad, ...lines.map(l => l.w + l.row.length * 2 * pad))); c.height = high * lines.length + up + down + 2 * pad; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; let y = 0; this.items = [];
    lines.forEach((l, j) => { g.font = `400 ${size}px ${l.font}`; let u = 0; const x0 = Math.round((W - l.w) / 2), y0 = top + j * (cap + gap); for (const r of l.row) { const w = Math.ceil(r.w) + 2 * pad; g.fillText(r.t, u + pad, y + pad + cap); this.items.push({ box: [(x0 + r.x - pad) / W, (y0 - pad) / H, w / W, high / H], uv: [u / c.width, y / c.height, (u + w) / c.width, (y + high) / c.height], clip: [(y0 - pad) / H, (y0 + cap + pad) / H], line: j }); u += w; } y += high; });
    g.font = hindi; g.fillText(HINDI.text, pad, y + pad + up); const w = hw + 2 * pad, h = up + down + 2 * pad; this.wish = { box: [(W - w) / 2 / W, (top0 - pad) / H, w / W, h / H], uv: [0, y / c.height, w / c.width, (y + h) / c.height], clip: [0, 1] };
    if (this.page) gl.deleteTexture(this.page); this.page = this.v.picture(c, { mip: false, sharp: false });
  }

  draw(m, time, { calm = false, dry = false } = {}) {
    const V = this.v; V.begin({ dry }); const gl = this.gl, T = this.tex, W = V.w, H = V.h, win = view(W, H), go = calm ? 3 : time; if (!this.start || time - this.last > 1.5) this.start = time; this.last = time; const t = calm ? 9.4 : time - this.start;
    const c = V.cam = { ...pinhole(PIC.eye, PIC.az * RAD, 0, PIC.f * win.k, (PIC.W / 2 - win.x) / win.w, (PIC.hor - win.y) / win.h, W, H, 3, 2600), w: win.w }, box = [win.x, win.y, win.w, win.h], all = [0, 0, PIC.W, PIC.H], quad = () => { gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    // the train
    const lap = Math.floor((t + (TRIP.first - TRIP.from) / TRIP.pace) / TRIP.every), nose = TRIP.from + ((t + (TRIP.first - TRIP.from) / TRIP.pace) - lap * TRIP.every) * TRIP.pace;
    V.common = { time: go, wind: calm ? 0 : 1, noise: V.tex.noise, train: [nose - CARS.length, nose], view: [W, H], fog: [.93, .70, .78, .85], far: [170, 620], focus: [60, 0], dim: [1, 1, 1, 1], lit: [1, 1, 1], part: [0, 1], hue: [.8, .6, .7], thin: [170, 620], cars: seats(s => [s, 0], nose), tail: 0 };
    light(V, { sun: [((505 - win.x) / win.w * 2 - 1) * W / H, 1 - (PIC.hor - 120 - win.y) / win.h * 2], glow: [.62, .34 + .03 * Math.sin(go * .4)], warm: [1, .74, .50], rim: [.34, .22, .30, .10], mist: [1, .76, .78], drift: [go * .002, 0], time: go }); Object.assign(V.end, { edge: .7, light: 1.0 });
    this.write(V.W, V.H); V.sheet();
    V.state(0, 0, 0); V.use('dusk', { pic: T.sky, win: box, size: [-70 + 58 * Math.sin(go * .021), 0, PIC.W + 140, 1040], hor: 0 }); quad(); V.state(1, 0, 0); this.words(t, m); V.state(1, 0, 0); V.use('dusk', { pic: T.land, win: box, size: all, hor: PIC.hor }); quad();
    if (V.speck) glints(V, V.speck, 260, { pic: V.tex.dabs, level: -15.2, mid: [-150, 60], box: 420, long_: 3.2, flat_: 1, hue: [1, .84, .55], sun: [((560 - win.x) / win.w * 2 - 1) * W / H, 0, .55, .9], time: go });
    V.state(1, 0, 0); V.use('print', { pic: T.back, win: box, box: all, size: all, turn: [0, 0, 0, 0] }); quad();
    if (nose - CARS.length < 10 && this.cars) { V.state(0, 1, 1); this.cars.draw(V.common.cars); }
    V.state(1, 0, 0); V.use('print', { pic: T.front, win: box, box: all, size: all, turn: [0, 0, 0, 0] }); quad();
    for (const b of BOATS) { const s = Math.sin(go * .9 + b.late), r = Math.sin(go * .62 + b.late * 1.7); V.use('print', { pic: T.boats, win: box, box: b.box, size: all, turn: [...b.at, r * b.turn * RAD, s * b.up], ...(b.flags && { flagA: b.flags[0], flagB: b.flags[1] }) }); quad(); }
    const k = 1 - m.show; if (k > 0) V.end.cover = [...DUSK.map(v => v * k), k]; V.finish(go, calm);
  }
  // the letters rise one after the other when the picture comes up
  words(t, m) {
    const V = this.v, gl = this.gl, put = (i, y, a) => { V.use('glyph', { pic: this.page, box: [i.box[0], i.box[1] + y * i.box[3], i.box[2], i.box[3]], uv: i.uv, clip: i.clip, hue: [1, .955, .88, 1].map(v => v * a) }); gl.bindVertexArray(V.quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }, rise = x => 1 - (1 - clamp(x)) ** 4;
    this.items.forEach((i, n) => { const q = rise((t - .55 - n * .07) / 1.1); if (q > 0) put(i, 1 - q, 1); }); const q = rise((t - 1.5) / 1.4); if (q > 0) put(this.wish, (1 - q) * .5, q);
  }
}
