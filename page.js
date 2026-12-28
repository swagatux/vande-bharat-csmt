// The page: loads the pictures, follows the scroll and draws only what has changed.
// front.js is the main screen. Scene 1: station.js draws the painted station, ride.js says what happens there and when. Scene 2: valley.js, past the mountain and over the land.
// Scene 3: third.js, over the Chenab bridge in the snow (bridges.js) and over the Pamban bridge in the sea (sea.js). Scene 4 follows there too: through the forest and over the green valley (forest.js), and at last the end screen (last.js). The settings are at the top of each file.
// feed.js brings all pictures to the graphics card, a little after every picture that is drawn, so nothing has to wait for them.
import { mainScreen, LEAD, GLIDE } from './front.js';
import { Station } from './station.js';
import { moment, paint, crop, SCREENS, TOTAL, FOLLOW, COUNT } from './ride.js';
import { Valley, moment as over, covers, pause, LENGTH, PART as LAND } from './valley.js';
import { Third, moment as beyond, LENGTH as MORE, FIRST, SHORE, LAST as EVENING, OVER } from './third.js';
import { picture, pump, waiting, onfeed } from './feed.js';
import { inner, outer, middle, pace, headings } from './words.js';
import { navigation } from './nav.js';
import { sceneNotes } from './notes.js';
import { hintMotion, footMotion, thanksMotion } from './motion.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), byId = id => document.getElementById(id);
const ride = byId('ride'), stage = byId('stage'), canvas = byId('view'), land = byId('land'), bar = byId('load'), hint = byId('hint'), foot = byId('foot'), station = stage.querySelector('.station');
const SECOND = LEAD + 7.19, THIRD = SECOND + LENGTH, END = THIRD + MORE;               // scene 2 begins here, at this place of scene 1: the nose of the train is just about to leave the picture, and the mountain comes in from the right.  Scene 3 begins in the white of the clouds in which scene 2 ends
const LAST = outer(END);                                                              // the same on the page: at the headings the story waits for a moment while the page is scrolled on (words.js)
const THANKS = 1.1;                                                                   // screens of scroll after the story has stopped: the last picture goes soft and the thanks come up (motion.js)
const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = Math.min(screen.width, screen.height) < 500, net = navigator.connection;
const weak = !net ? 0 : net.saveData || /2g/.test(net.effectiveType) ? 2 : /3g/.test(net.effectiveType) ? 1 : 0;      // a weak connection gets smaller pictures: 1 of the train, 2 of the station too
const small = phone || weak > 1;
ride.style.height = (LAST + THANKS + 1) * 100 + 'svh';
const front = mainScreen(stage, calm), words = headings(stage, calm), cue = hintMotion(hint, stage, calm), closing = footMotion(foot, calm), thanks = thanksMotion(byId('thanks'), calm), notes = sceneNotes(byId('notes'));      // cue: the scroll hint, closing: the last line, thanks: where the page ends (motion.js)

// the menu.  places: where each link goes.  A heading: the middle of its wait, a number: a place of the story
let leaping = false;                                          // the mist of the menu is closed: the page jumps instead of gliding
const menu = navigation(byId('nav'), stage, calm, {
  first: LEAD * .95, groups: [0, outer(9.2), outer(18.7), outer(39.2)],
  places: { csmt: 0, bharat: middle('bharat'), platform: outer(LEAD + .95), ghats: middle('ghats'), villages: outer(SECOND + 5.6), river: outer(SECOND + 7.3), chenab: middle('chenab'), pamban: middle('pamban'), green: middle('green'), banyan: outer(SECOND + 36.7), across: middle('across') },
  leap: p => { leaping = true; scrollTo({ top: ride.getBoundingClientRect().top + scrollY + p * stage.clientHeight, behavior: 'instant' }); wake(); }, there: () => !held, land: () => { leaping = false; }
});

let S = null, gl = null, ready = false, on = false;           // station.  ready: it can be drawn.  on: it has taken the place of the still pictures
let V = null, second = 0, B = null, third = 0;                // scene 2.  second: 0 not there yet, 1 the mountain is ready, 2 all of it.  scenes 3 and 4, the same: 1 the snow part, 2 the sea too, 3 the forest and the valley, 4 the end screen
let plain = false, flat = false, bare = false;                // plain: still pictures only, flat: only in scene 2 and 3, bare: only in scene 3
let at = -1, go = 0, speed = 0, quickness = 0, last = 0, run = 0, seen = true, risen = false;      // scroll: at is where the page is (in screens), go is where the story is, speed and quickness how fast they move. The station's own way begins after LEAD screens.  risen: the main screen has come up
let drawn = { s: -1, blur: -1, w: 0, a: null, b: null }, clock = 0;

// a still picture is cut like the moving one: same part of the picture on every screen
function cut(img, s) { const [x, y, w, h] = crop(moment(s), stage.clientWidth / (stage.clientHeight || 1)); img.style.objectPosition = `${w < 1 ? x / (1 - w) * 100 : 50}% ${h < 1 ? y / (1 - h) * 100 : 50}%`; }
const poster = stage.querySelector('.poster'); cut(poster, 0);

// where the page wants to be. The scroll waits where the pictures end that are there so far: in scene 1, at the beginning of scene 2 or with the mountain half in the picture, below the clouds of scene 3, in front of the train there, or above the sea
let held = false, part = 0;      // held: the scroll is already further than the pictures.  part: how much of what is missing has come
const past = v => clamp(v - LEAD, 0, TOTAL);
function goal() {
  const want = -ride.getBoundingClientRect().top / (stage.clientHeight || 1); let from = 0, end = plain || flat || bare || third > 3 ? END : third > 2 ? THIRD + EVENING : third > 1 ? THIRD + SHORE : third ? THIRD + FIRST : second > 1 ? THIRD - LAND.clouds * .9 : second ? SECOND + pause(stage.clientWidth, stage.clientHeight) : SECOND;
  if (on && !plain && go < SECOND + .5) { const [a, b] = span; if (a > 0) from = LEAD + a; if (LEAD + b < end) { end = LEAD + b; part = files / FILES; } }
  const more = end < END; from = from && outer(from); end = outer(end) + (more ? 0 : THANKS); const wait = want > end + 0.03 && more || want < from - 0.03; if (wait !== held) { held = wait; if (ready) bar.classList.toggle('off', !held); } if (held) bar.style.transform = `scaleX(${Math.max(0.04, part)})`; return clamp(want, from, end);
}

// ---------- Size ----------
// the canvas: as fine as the screen, up to a sensible number of points.  room: how many of them this graphics card can fill in time, quality: how fine the station itself is drawn
const MOST = phone ? 1.4e6 : 4.4e6; let room = MOST, quality = 1;
function extent(most = room) { const w = stage.clientWidth, h = stage.clientHeight, k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(most / (w * h || 1))); return [Math.round(w * k), Math.round(h * k)]; }
function place() {
  const [W, H] = extent(); if (!W || !H) return; if (V && V.size(...extent(MOST), phone ? 2 : 4)) V.at = -1;      // scenes 2 and 3 are as fine as the screen, see V.fine
  if (!S || !S.keys) return; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  if (S.size(W, H, Math.min(1, Math.sqrt((phone ? 0.9e6 : 2.7e6) / (W * H)) * quality), phone ? 2 : 4)) drawn.s = -1;
}

// ---------- Train pictures ----------
// All approved pictures wait on the graphics card, cut to the train, so nothing has to be unpacked while you scroll. They arrive coarse to fine (every 32nd, 16th,
// 8th ...). Between two of them the train slides along its real way (FS_PIC in station.js): that makes every step in between, and a few pictures are enough to start.
const SETS = [{ dir: 'frames/1280/', w: 1280, h: 714 }, { dir: 'frames/1920/', w: 1920, h: 1072 }];
const EVERY = phone || navigator.deviceMemory <= 4 ? 2 : 1, file = new Array(COUNT), cards = new Array(COUNT), order = [];
for (const step of [32, 16, 8, 4, 2, 1]) if (step >= EVERY) for (let i = 0; i < COUNT; i += step) if (!order.includes(i)) order.push(i);
let size = 0, quit = false;
// how many pixels wide one whole picture gets on this screen, at most
const needed = () => { const [W, H] = extent(); return W && H ? W / crop(moment(SCREENS.start + SCREENS.turn), W / H)[2] * 2752 / 4300 : 1280; };

async function upload(i) {
  const { blob, set } = file[i], [x0, y0, x1, y1] = S.cuts[i], four = v => Math.ceil(v / 4) * 4, w = four(Math.ceil(x1 * set.w) - Math.floor(x0 * set.w)), h = four(Math.ceil(y1 * set.h) - Math.floor(y0 * set.h)), x = Math.min(Math.floor(x0 * set.w), set.w - w), y = Math.min(Math.floor(y0 * set.h), set.h - h), k = Math.min(1, size / set.w), card = S;
  const tex = await picture(gl, blob, { cut: [x, y, w, h], ...(k < 0.97 && { to: [four(w * k), four(h * k)] }), mip: false, sharp: false, limit: 80 }); if (card !== S) return;
  const old = cards[i]; cards[i] = { i, tex, cut: [x / set.w, y / set.h, (x + w) / set.w, (y + h) / set.h] }; if (old) gl.deleteTexture(old.tex); came();
}
async function fetchTrain(step) {
  const need = needed(), set = SETS[need > 1340 && !small && !weak ? 1 : 0]; size = Math.max(1280, Math.ceil(need / 32) * 32);
  let n = 0; const lane = async () => { while (n < order.length && !quit) { const k = n++, i = order[k]; if (k > 12) await begun; if (quit) break; try {      // every 8th picture first, then the first part of the station, then the others
    const r = await fetch(set.dir + String(i).padStart(3, '0') + '.webp'); if (!r.ok) throw 0; file[i] = { blob: await r.blob(), set }; await known; await upload(i); } catch { /* its neighbours fill the gap */ } step && step(); } };
  await Promise.all(Array.from({ length: 4 }, lane));
}
// the pictures just before and just after a moment
function around(m) {
  const f = m.t * (COUNT - 1); let a = Math.floor(f + 1e-4), b = Math.ceil(f - 1e-4); while (a >= 0 && !cards[a]) a--; while (b < COUNT && !cards[b]) b++;
  if (a < 0) a = b; if (b >= COUNT) b = a; return cards[a] ? [cards[a], cards[b]] : null;
}

// ---------- Pictures of the station ----------
// The station comes in keys (see station.js), the ones next to where the page is first
const LANES = 3;
async function fetchKeys(step) {
  const own = S, left = new Set(S.keys.map(k => k.i)), end = small ? '_s.webp' : '.webp';
  const best = () => { const p = where(past(Math.max(go, 0))); let b = -1, m = 1e9; for (const i of left) { const d = S.keys[i].p - p, c = d >= 0 ? d : .5 - 2 * d; if (c < m) { m = c; b = i; } } left.delete(b); return b; };
  const lane = async () => { while (left.size && own === S) { const i = best(); try { await S.key(i, await (await take('keys/' + String(i).padStart(2, '0') + end)).blob()); step && step(); came(); } catch (e) { if (own !== S || gl.isContextLost()) return; console.warn(e); await new Promise(go => setTimeout(go, 1500)); left.add(i); } } };
  await Promise.all(Array.from({ length: LANES }, lane));
}
// how far the pictures reach around the place where the page is: from, to, in screens of scene 1.  null: this place itself is not there yet
const FINE = 0.02, table = Array.from({ length: Math.ceil(TOTAL / FINE) + 1 }, (_, i) => { const m = moment(i * FINE); return m.x > 0 ? 1 + m.x : m.t; }), where = s => { const f = clamp(s / FINE, 0, table.length - 1), i = Math.min(table.length - 2, Math.floor(f)); return table[i] + (table[i + 1] - table[i]) * (f - i); };
let span = [0, 0];
function reach(s) {
  const K = S.keys, n = K.length, full = i => K[i].has, p = where(s); let a = 0; while (a < n - 1 && K[a + 1].p <= p + 1e-6) a++; let b = a < n - 1 && p > K[a].p + 1e-6 ? a + 1 : a; if (!full(a) || !full(b)) return null;
  while (a > 0 && full(a - 1)) a--; while (b < n - 1 && full(b + 1)) b++; let lo = a ? K[a].p : 0, hi = b < n - 1 ? K[b].p : 1e9; const f = Math.min(1, p) * (COUNT - 1); let c = Math.floor(f / 8 + 1e-6) * 8, d = Math.min(COUNT - 1, f > c + 1e-6 ? c + 8 : c); if (!cards[c] || !cards[d]) return null;
  while (c > 0 && cards[c - 8]) c -= 8; while (d < COUNT - 1 && cards[d + 8]) d += 8; lo = Math.max(lo, c / (COUNT - 1)); if (d < COUNT - 1) hi = Math.min(hi, d / (COUNT - 1));
  let i = 0; while (i < table.length - 1 && table[i] < lo - 1e-6) i++; let j = table.length - 1; while (j > 0 && table[j] > hi + 1e-6) j--; return [i * FINE, j >= table.length - 1 ? TOTAL + 1 : j * FINE];
}
let files = 0, FILES = 1; function came() { if (!S || !S.keys || !S.kinds) return; const r = reach(past(Math.max(go, 0))); if (r) span = r; if (r && begin_) { begin_(); begin_ = null; } wake(); }
let begin_; const begun = new Promise(go => { begin_ = go; });      // the first part of the station is there

// ---------- Rhythm ----------
// tact: how long the display shows a picture (it can change: a laptop that saves power shows only 30 a second).  An even rhythm looks smoother than as many pictures as possible, so a fast display gets every second or third one new.
// beat: the shortest time between two pictures, time: how long the graphics card may work on one
let tact = 16.7, beat = 0, time = 11, before_ = 0, quick = false; const gaps = new Float32Array(24); let gapN = 0;
function feel(now) { const g = now - before_; before_ = now; if (g < 2 || g > 60) return; gaps[gapN++ % 24] = g; if (gapN % 24) return; tact = Float32Array.from(gaps).sort()[10]; rhythm(); }
function rhythm() { const k = quick ? 1 : Math.max(1, Math.ceil(15.4 / tact)); beat = k > 1 ? (k - .5) * tact : 0; time = Math.min(24, k * tact * .66); }

// ---------- One step ----------
function tick(now) {
  run = 0; feel(now);
  if (now - last < beat && at >= LEAD) return wake();
  const seldom = now - last > 400, dt = clamp((now - last) / 1000, 0.001, 0.1), to = goal(); last = now;
  if (at < 0) at = to;
  if (calm.matches || leaping) { if (at !== to) wake(); at = to; speed = 0; }      // once more: how far the page may go depends on where it is, see goal
  else {                                                     // a soft spring: starts and stops gently, never swings over
    const w = 1.5 / (at < LEAD ? GLIDE : FOLLOW), n = Math.ceil(dt / 0.008), h = dt / n;
    for (let i = 0; i < n; i++) { speed += (w * w * (to - at) - 2 * w * speed) * h; at += speed * h; }
    if (Math.abs(to - at) < 0.0002 && Math.abs(speed) < 0.002) { at = to; speed = 0; }
  }
  cue(at <= 0.06 && stage.classList.contains('here')); go = inner(Math.min(at, LAST)); closing(go >= THIRD + EVENING + OVER && EVENING < MORE); thanks((at - LAST) / THANKS); quickness = at > LAST ? 0 : Math.abs(speed) * pace(at); words(at); notes(at > LAST + .04 ? -1 : go); menu(at, LAST + THANKS);      // past LAST the story stands still and only the thanks move
  const q = Math.min(1, at / LEAD), s = past(go), busy = front.move(q, dt), next = travel(go - SECOND, dt, now), before = front.covered(q), covered = before || next > 1; bar.classList.toggle('wait', before);      // covered: the main screen still hides the station
  if (ready && seen && (on || reach(s))) {
    if (!on) span = reach(s); read(); if (!speed) settle();
    const there = next < 2, moving = there && Math.abs(s - drawn.s) > 1e-5, rush = s > 0 ? clamp(quickness / 2.4) : 0, blur = Math.round(rush * 24) / 24, resized = there && drawn.w !== canvas.width, m = moment(s), pics = there && around(m), better = pics && (pics[0] !== drawn.a || pics[1] !== drawn.b), drift = !calm.matches && !covered && now - clock > 30 && !(at < LEAD && (speed || busy));      // at rest only mist and dust drift on, at half speed
    if (pics && (moving || resized || (better && !covered) || blur !== drawn.blur || drift)) {      // behind the mountain it rests
      const fresh = moving || resized || (blur !== drawn.blur && m.speed + m.turn > 0), watch = fresh && speed && timer && asked.length < 3 && gl.createQuery(); if (watch) { gl.beginQuery(timer.TIME_ELAPSED_EXT, watch); asked.push(watch); }
      const done = paint(S, m, pics, calm.matches ? 3 : now / 1000, { fresh, rush: blur, calm: calm.matches }); if (watch) gl.endQuery(timer.TIME_ELAPSED_EXT);
      if (done) { if (fresh) drawn = { s, blur, w: canvas.width }; else drawn.blur = blur; [drawn.a, drawn.b] = pics; clock = now; if (!on) { on = true; stage.classList.add('on'); } }
    }
    if (moving || busy || at !== to || (!calm.matches && (!covered || next))) wake();
  } else { if (!on) follow(go - LEAD); if (busy || at !== to || (next && !calm.matches)) wake(); }
  if (waiting()) { pump(speed || busy || !risen ? 1.5e6 : seldom ? 32e6 : 8e6); wake(); }      // seldom: the window lies behind another one and gets only one step a second
}
function wake() { if (!run) run = requestAnimationFrame(tick); }
onfeed(wake);

// ---------- Scenes 2 and 3 ----------
// z: screens scrolled since scene 2 began.  returns 0: not there yet, 1: scene 1 is still to be seen, 2: only the later ones
const clocks = []; let clockwork = null;
function travel(z, dt, now) {
  const show = z > 0 && V && second && !plain && !flat && !(bare && z >= LENGTH); land.classList.toggle('on', !!show); later(z);
  if (!show) { station.style.visibility = ''; if (V) V.at = -1; return 0; }
  const snow = z >= LENGTH && third, m = snow ? beyond(z - LENGTH) : over(z), all = snow || covers(z, stage.clientWidth, stage.clientHeight); station.style.visibility = all ? 'hidden' : '';
  const moving = Math.abs(z - V.at) > 1e-5, better = !moving && V.fine < 1 && !speed; if (!seen) return all ? 2 : 1;
  if (moving || better || (!calm.matches && now - V.clock > (z > LENGTH + EVENING ? beat : 30))) {
    // how fine a picture is drawn follows the graphics card's own clock: a little coarser where there is much to do, quickly fine again when the page stands still
    const g = V.gl; while (clocks.length && g.getQueryParameter(clocks[0].q, g.QUERY_RESULT_AVAILABLE)) { const { q, fine } = clocks.shift(), ms = g.getQueryParameter(q, g.QUERY_RESULT) / 1e6; g.deleteQuery(q); if (!g.getParameter(clockwork.GPU_DISJOINT_EXT) && ms > .2) V.ms = V.ms ? V.ms * .5 + ms / (.35 + .65 * fine * fine) * .5 : ms / (.35 + .65 * fine * fine); }      // ms: what a picture in full size would cost
    if (moving && clockwork) { const want = V.ms ? Math.sqrt(clamp((time * 1.1 / V.ms - .35) / .65, .4, 1)) : 1; V.fine = clamp(V.fine + clamp(want - V.fine, -.05, .03), .78, 1); } else if (moving && dt < .09 && z > 1.6) { V.ms = V.ms ? V.ms * .95 + dt * 50 : dt * 1000; if (V.ms > 21) { V.fine = Math.max(.72, V.fine - .06); V.ms = 0; } } else if (better) V.fine = Math.min(1, V.fine + .06);
    if (self.keepScene) V.fine = 1; const watch = moving && clockwork && clocks.length < 3 && g.createQuery(); if (watch) { g.beginQuery(clockwork.TIME_ELAPSED_EXT, watch); clocks.push({ q: watch, fine: V.fine }); }
    const rush = calm.matches ? 0 : clamp(quickness / 2.4); (snow ? B : V).draw(m, calm.matches ? 3 : now / 1000, { calm: calm.matches, rush: Math.round(rush * 24) / 24 }); V.at = z; V.clock = now; if (watch) g.endQuery(clockwork.TIME_ELAPSED_EXT);
  }
  return all ? 2 : 1;
}
const frame = () => new Promise(go => { const t = setTimeout(go, 60); requestAnimationFrame(() => { clearTimeout(t); go(); }); });
const quiet = () => new Promise(go => { const t = performance.now(); (function look() { Math.abs(speed) < 0.03 && risen || performance.now() - t > 20000 ? setTimeout(go, 12) : setTimeout(look, 60); })(); });      // what takes a moment of its own is done while nothing moves
async function startSecond() {
  const g = land.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) throw new Error('no webgl2'); clocks.length = 0; clockwork = g.getExtension('EXT_disjoint_timer_query_webgl2');
  const v = new Valley(g); Object.assign(v, { fine: 1, at: -1, clock: 0, ms: 0 }); let n = 0; await v.load('valley/', { small, get: whole, quiet, frame, warm: z => v.draw(over(z), 0, { dry: true }), step: () => { part = Math.min(1, ++n / 23); if (held) wake(); }, inside: () => { V = v; place(); second = 1; stage.dataset.two = 1; wake(); } }); second = stage.dataset.two = 2; part = 0; wake();
}
async function startThird() {
  const v = V, t = new Third(v), json = async u => (await whole(u)).json(), blob = async u => (await whole(u)).blob(); let n = 0; const now = () => { if (v !== V) throw new Error('scene 2 has gone'); };
  const [scene, coach, cut_, flow, cloth] = await Promise.all([json('data/scene.json'), json('data/coach.json'), json('data/train.json'), blob('data/flow.webp'), blob('bridges/coach.webp')]);
  // the approved pictures of the train that scene 1 already has
  const frames = async i => { const f = file[i] || { set: SETS[0], blob: await blob(SETS[0].dir + String(i).padStart(3, '0') + '.webp') }; return { blob: f.blob, w: f.set.w, h: f.set.h }; };
  await t.load('bridges/', { small, get: whole, quiet, frame, warm: s => { now(); t.draw(beyond(s), 0, { dry: true }); }, train: { cam: scene.cam, coach, cuts: cut_.cut, flow, cloth, frames }, step: () => { part = Math.min(1, ++n / (third > 2 ? 5 : third > 1 ? 16 : 23)); if (held) wake(); }, ready: k => { now(); B = t; third = stage.dataset.three = k; if (k > 1) n = part = 0; wake(); } }); now(); third = stage.dataset.three = 4; wake();
}

// ---------- Speed ----------
// While you scroll, the graphics card's own clock says how long a picture of the station takes. If that is too long, or there is plenty of room, it is drawn a little coarser or finer. This happens only at rest and at most three times, so it does not catch the eye.
const asked = [], spent = new Float32Array(90); let timer = null, count = 0, turns = 0;      // spent: what the last pictures cost the graphics card
function read() { while (asked.length && gl.getQueryParameter(asked[0], gl.QUERY_RESULT_AVAILABLE)) { const q = asked.shift(), ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; if (!gl.getParameter(timer.GPU_DISJOINT_EXT) && ms > .2) spent[count++ % 90] = ms; gl.deleteQuery(q); } }
function settle() {
  if (count < 60 || turns > 3) return; const slow = spent.slice(0, count).sort()[Math.min(count, 90) * .7 | 0], fast = slow < tact * .5; if (fast !== quick) { quick = fast; rhythm(); } const was = quality * room;
  if (slow > time * 1.1) { if (quality > .7) quality *= .84; else if (room > MOST * .4) room *= .8; } else if (slow < time * .62 && turns < 3) { if (room < MOST) room = Math.min(MOST, room * 1.25); else if (quality < 1) quality = Math.min(1, quality * 1.19); }
  if (was !== quality * room) { turns++; place(); } count = 0;
}
// Before the scene shows up, a few pictures are drawn and timed, one at a time, so the main screen keeps moving. A slower graphics card gets fewer points. false: far too slow, for example without a graphics card
async function tune() {
  timer = gl.getExtension('EXT_disjoint_timer_query_webgl2'); const px = new Uint8Array(4), pics = cards[0] ? [cards[0], cards[0]] : null; for (const f of S.warm()) { f(); await frame(); }
  const one = async i => {
    const q = timer && gl.createQuery(), t = performance.now(); if (q) gl.beginQuery(timer.TIME_ELAPSED_EXT, q); paint(S, moment(.02 + i * .012), pics, i / 60, { fresh: true, rush: .4 }); if (!q) { gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }
    gl.endQuery(timer.TIME_ELAPSED_EXT); gl.flush(); for (let n = 0; n < 60 && !gl.isContextLost(); n++) { await frame(); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) { const ms = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); return ms || performance.now() - t; } } return 999;
  }, best = async n => { let m = 1e9; for (let i = 0; i < n && m > 6; i++) { const c = await one(i); m = Math.min(m, c); if (c > 250) break; } return m; };      // the main screen moves meanwhile and takes some of the time, so the shortest one counts
  await one(0); let cost = await best(6); if (cost > 160) return !!self.keepScene;
  for (let i = 0; i < 2 && cost > time * 1.15; i++) { if (cost > time * 1.6) room *= .7; else quality = Math.max(.6, quality * .84); place(); await one(0); cost = await best(5); }
  quick = cost < tact * .5; rhythm(); drawn.s = -1; self.cost = cost; return true;
}

// ---------- Start ----------
// a file, read to its end. On a weak connection it gets several tries
async function whole(u, first) {
  for (let n = 0; ; n++) try { const r = await (first && !n ? first : fetch(u)); if (!r.ok) throw new Error(r.status + ' ' + u); return new Response(await r.blob()); }
  catch (e) { if (n > 5 || /^4\d\d /.test(e.message)) throw e; await new Promise(go => setTimeout(go, Math.min(6000, 700 * 2 ** n))); }
}
const early = new Map(), take = u => { const r = early.get(u); early.delete(u); return whole(u, r); };
function ahead() { const s = small ? '_s' : ''; for (const n of [...['scene.json', 'train.json', 'coach.json', 'fx.json', 'model.webp', 'flow.webp', 'coach.webp', 'fx.webp', 'sky.webp', 'mist.png', 'wobble.png'].map(n => 'data/' + n), ...(at < LEAD + .3 ? ['00', '01'] : []).map(i => `keys/${i}${s}.webp`)]) if (!S) { const r = fetch(n); r.catch(() => {}); early.set(n, r); } }
let tell; const known = new Promise(go => { tell = go; });      // how the train pictures are cut
async function start() {
  gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  const s = S = new Station(gl); FILES = 11 + order.length + 30; const step = () => { bar.style.transform = `scaleX(${Math.min(1, ++files / FILES)})`; if (files >= FILES && !held) bar.classList.add('off'); };
  const get = async u => { const r = await take(u); step(); return r; }, train = fetchTrain(step);
  await S.load('data/', { small, get, cuts: tell, rest: frame }); place(); const keys = fetchKeys(step); await Promise.race([begun, Promise.all([keys, train]).then(() => { if (!reach(past(go))) throw new Error('pictures are missing'); })]); if (!await tune()) throw new Error('too slow for the moving scene'); if (s !== S) return; ready = true; wake();
  await keys; await train; if (!held) bar.classList.add('off'); if (!cards.some(Boolean)) throw new Error('no pictures of the train');
}
// four still pictures follow the scroll while the scene is loading, and stay if there is no WebGL 2
const stills = [...stage.querySelectorAll('.stills img')];
function follow(s) {
  let k = 0; stills.forEach((p, i) => { if (s >= +p.dataset.from) k = i; });
  s = clamp(s, 0, TOTAL); if (s > 0.02) stills.forEach((p, i) => { if (!p.src && i <= k + 1) { p.onload = () => { if (!on) follow(past(inner(goal()))); }; p.src = p.dataset.src; cut(p, +p.dataset.from); } });
  while (k && !(stills[k].src && stills[k].complete)) k--; stills.forEach((p, i) => p.classList.toggle('on', i === k && !!p.src));
}
// and of scenes 2 and 3: they lie in front, and are used where nothing can move
const views = [...stage.querySelectorAll('.later img')];
function later(z) {
  if (!plain && !flat && !(bare && z > LENGTH - 1.2)) { if (bare) views.forEach(p => p.classList.remove('on')); return; } let k = -1; views.forEach((p, i) => { if (z >= +p.dataset.from) k = i; });
  views.forEach((p, i) => { if (!p.src && (z > -1.2) && i <= k + 1) { p.onload = wake; p.onerror = () => { p.removeAttribute('src'); setTimeout(wake, 3000); }; p.src = p.dataset.src; } }); while (k >= 0 && !(views[k].src && views[k].complete)) k--; if (!plain && !flat && z < LENGTH) k = -1; views.forEach((p, i) => p.classList.toggle('on', i === k));
}
function still() { quit = plain = true; on = ready = false; stage.classList.remove('on'); stage.classList.add('plain'); bar.classList.add('off'); wake(); }
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = on = false; stage.classList.remove('on'); wake(); });
canvas.addEventListener('webglcontextrestored', () => { cards.fill(undefined); asked.length = 0; timer = null; const s = S = new Station(gl); S.load('data/', { small, rest: frame }).then(async () => { drawn.s = -1; place(); const keys = fetchKeys(); for (const i of order) if (file[i]) upload(i).catch(() => {}); while (s === S && !reach(past(go))) await new Promise(go => setTimeout(go, 100)); if (s === S) { ready = true; wake(); } await keys; }).catch(e => { console.warn(e); still(); }); });
addEventListener('scroll', wake, { passive: true });
new ResizeObserver(() => { cut(poster, 0); place(); wake(); }).observe(stage);
new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(stage);
front.onmove(wake); wake();
// first the main screen gets its pictures and comes up, then the station is made ready behind it. Its files are already on the way meanwhile
const thirdOrStills = () => startThird().catch(e => { console.warn(e); if (V) bare = true; wake(); }), secondOrStills = () => startSecond().then(thirdOrStills, e => { console.warn(e); flat = true; wake(); });      // if a picture of a later scene can't be had, the ones before it go on moving and that one is shown in stills
front.pictures.then(ahead); front.enter().then(() => { risen = true; return start(); }).then(secondOrStills).catch(e => { console.warn(e); still(); });
land.addEventListener('webglcontextlost', e => { e.preventDefault(); second = third = 0; V = B = null; bare = false; wake(); }); land.addEventListener('webglcontextrestored', secondOrStills);
