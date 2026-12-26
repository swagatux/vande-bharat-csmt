// The main screen: the painted building of Mumbai CSMT, in layers. It rises out of the mist when the page opens. With the scroll the building, its garden
// and the sky go up, and the station comes from below through the mist. station.js and ride.js take over from there.

// ---------- Settings ----------
export const LEAD = 1.35;                    // screens of scroll until the station stands there alone
const WAY = 1.42;                            // how far the building goes up on that way, in screens
const LAG = 0.40, LANDED = 0.82;             // the station starts this far below its place (in screens) and has arrived after this part of the way
const COVER = 0.12;                          // before this part of the way the station cannot be seen yet
export const GLIDE = 0.16;                   // seconds the main screen takes to catch up with the scroll (the station: FOLLOW in ride.js)
// depth: how much faster (+) or slower (-) than the building a layer goes up, and how far it follows the mouse, in pixels
const DEPTH = { heaven: [-0.10, -3], cloud1: [-0.20, -5], cloud2: [-0.17, -6], cloud3: [-0.10, -8], cloud4: [-0.08, -9], title: [-0.13, -4], build: [0, 0], trees: [0.022, 4], palm3: [0.012, 3], palm1: [0.03, 6], palm2: [0.03, 6], wall: [0.045, 8] };
const MIST = [[1, 0.13, 0.20, 12], [1.26, 0.05, 0.30, 20]];      // the two banks: speed, extra rise at the start and by when, mouse

const soft = x => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); }, wait = ms => new Promise(go => setTimeout(go, ms));
const G = self.gsap || null;                 // GSAP, if index.html could load it. Then it moves the opening (see opening below); without it the CSS keyframes in index.html do

export function mainScreen(stage, calm) {
  const front = stage.querySelector('.front'), station = stage.querySelector('.station'), banks = [...stage.querySelectorAll('.mist')], layers = Object.entries(DEPTH).map(([n, d]) => [front.querySelector('.' + n), ...d]);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }, state = { q: -1, h: 0, x: 9, y: 9, gone: false };
  const fog = stage.querySelector('.mist.a img'), loops = []; let begun = false;      // loops: what keeps moving after the opening.  begun: the opening has started
  // each word of the title gets a box of its own inside, so GSAP can move it without touching the place the CSS gives the word
  if (G) { document.documentElement.classList.add('gsap'); for (const b of stage.querySelectorAll('.title b')) { const w = document.createElement('span'); w.className = 'w'; w.textContent = b.textContent; b.textContent = ''; b.append(w); } }
  const set = (e, x, y) => { e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`; };
  let wake = () => {}, pass; const passed = new Promise(go => { pass = go; });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', e => { if (calm.matches || state.gone || e.pointerType === 'touch') return; mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mouse.tx = mouse.ty = 0; if (!state.gone) wake(); });
  }

  // q: 0 the main screen, 1 the station alone.  true: something still moves by itself
  function move(q, dt = 0.016) {
    const h = stage.clientHeight, k = 1 - Math.exp(-Math.min(dt, 0.034) * 4); mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k;
    const busy = q < 1 && Math.abs(mouse.tx - mouse.x) + Math.abs(mouse.ty - mouse.y) > 0.002; if (!busy) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    if (q === state.q && h === state.h && mouse.x === state.x && mouse.y === state.y) return busy;
    Object.assign(state, { q, h, x: mouse.x, y: mouse.y });
    if (q > 0.35) pass();
    const gone = q >= 1; if (gone !== state.gone) { state.gone = gone; stage.classList.toggle('gone', gone); for (const t of loops) gone ? t.pause() : t.resume(); }
    set(station, 0, calm.matches ? 0 : h * LAG * Math.pow(Math.max(0, 1 - q / LANDED), 1.6)); if (gone) return false;
    const way = WAY * q * h, flat = calm.matches ? 0 : 1; set(front, 0, -way);
    for (const [e, d, m] of layers) if (e) set(e, -m * mouse.x, (-d * way - m * 0.4 * mouse.y) * flat);
    banks.forEach((e, i) => { const [v, more, by, m] = MIST[i]; set(e, -m * mouse.x, -v * way - more * h * soft(q / by) - m * 0.4 * mouse.y); });
    return busy;
  }

  // The pictures are unpacked before they show, so nothing pops in: first sky and mist, then the building, the rest whenever it has come.
  // Whoever scrolls on (or opens the page further down) does not have to wait for it
  const sky = new Image(), all = [...stage.querySelectorAll('.front img, .mist img')], got = s => Promise.race([Promise.all([...stage.querySelectorAll(s)].map(i => i.decode().catch(() => {}))), wait(9000)]);
  sky.src = 'front/sky.webp'; for (const i of all) i.decode().catch(() => {}).then(() => { i.classList.add('got'); late(i); });
  const pictures = got('.front img, .mist img');
  async function enter() {
    if (!calm.matches) {
      await Promise.race([Promise.all([sky.decode().catch(() => {}), got('.mist.a img')]), passed]); if (state.q < 0.35) { if (G) G.set(fog, { yPercent: -70 }); stage.classList.add('air'); await Promise.race([Promise.all([got('.house img'), wait(450)]), passed]); }
      if (state.q < 0.35) { stage.classList.add('near'); await wait(90); if (G) { stage.classList.add('here'); opening(); } else stage.classList.add('here', 'rise'); wake(); return Promise.race([wait(2600), passed]); }
    }
    if (G) G.set(fog, { clearProps: 'transform' });
    stage.classList.add('here'); wake();
  }

  // ---------- The opening in GSAP ----------
  // One timeline in place of the CSS keyframes: the mist sinks, the building, its garden, the palms and the wall rise one after the other, the palms swing into place,
  // the clouds drift in, the two words of the title come out from behind the dome and the small lines open from it. Then the air keeps moving a little (ambient).
  function opening() {
    begun = true; stage.dataset.rise = '';
    const h = stage.clientHeight, tall = matchMedia('(max-aspect-ratio:78/100)').matches, there = s => [...stage.querySelectorAll(s)].filter(i => i.classList.contains('got'));
    const tl = G.timeline({ defaults: { ease: 'expo.out' }, onComplete: ambient }), fade = (e, at, to = 1, long = .85) => tl.fromTo(e, { opacity: 0 }, { opacity: to, duration: long, ease: 'power1.out', clearProps: 'opacity' }, at);
    tl.fromTo(fog, { yPercent: -70 }, { yPercent: 0, duration: 2.5, ease: 'power3.inOut' }, 0);
    const back = there('.mist.b img'); if (back.length) { tl.fromTo(back, { yPercent: -67.7 }, { yPercent: 0, duration: 2.5, ease: 'power3.inOut' }, .05); fade(back, .05, .95, .6); }
    for (const [s, at, turn] of [['.build img', .1], ['.trees img', .18], ['.palm3 img', .22, -3], ['.palm1 img', .26, -5], ['.palm2 img', .3, 4], ['.wall img', .32]]) {
      const e = there('.house ' + s); if (!e.length) continue;
      tl.fromTo(e, { y: h * .11 }, { y: 0, duration: 2.1, ...(!turn && { clearProps: 'transform' }) }, at); fade(e, at);
      if (turn) tl.fromTo(e, { rotation: turn }, { rotation: 0, duration: 2.4, ease: 'back.out(1.7)' }, at);
    }
    [['.cloud1 img', -1], ['.cloud2 img', 1], ['.cloud3 img', -1], ['.cloud4 img', 1]].forEach(([s, d], i) => {      // d: which way the cloud drifts afterwards
      const e = there(s); if (!e.length) return; const o = +getComputedStyle(e[0]).opacity || .8, at = .2 + i * .06;
      fade(e, at, o, 2.2); tl.fromTo(e, { xPercent: d * 8, scale: .94 }, { xPercent: d < 0 ? -2.2 : 3.2, scale: 1, duration: 2.6 }, at);
    });
    stage.querySelectorAll('.title .w').forEach((w, i) => tl.fromTo(w, { ...(tall ? { yPercent: 70 } : { xPercent: i ? -22 : 22 }), opacity: 0, filter: 'blur(12px)' }, { xPercent: 0, yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.9, clearProps: 'all' }, .55 + i * .1));
    stage.querySelectorAll('.title small').forEach((e, i) => tl.fromTo(e, { clipPath: tall ? 'inset(-40% 50% -40% 50%)' : i ? 'inset(-40% 100% -40% 0%)' : 'inset(-40% 0% -40% 100%)', opacity: 0 }, { clipPath: 'inset(-40% -2% -40% -2%)', opacity: 1, duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath,opacity' }, 1.1 + i * .08));
  }
  // a picture that comes after the opening has begun fades in by itself
  function late(i) { if (!G || !begun || calm.matches) return; G.fromTo(i, { opacity: 0 }, { opacity: getComputedStyle(i).opacity, duration: 1.1, ease: 'power2.out', clearProps: 'opacity' }); }
  // the palms sway, the clouds and the mist drift.  They rest while the main screen is gone
  function ambient() {
    if (calm.matches) return; const go = (s, v, long) => { const e = stage.querySelectorAll(s); if (e.length) loops.push(G.to(e, { ...v, duration: long, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: state.gone })); };
    go('.palm1 img', { rotation: .9 }, 6.4); go('.palm2 img', { rotation: -.8 }, 7.1); go('.palm3 img', { rotation: .9 }, 7.5);
    go('.cloud1 img, .cloud3 img', { xPercent: 3.2 }, 64); go('.cloud2 img, .cloud4 img', { xPercent: -2.2 }, 78);
    go('.mist.a img', { xPercent: 2.4 }, 38); go('.mist.b img', { xPercent: -2.4 }, 27);
  }
  return { move, enter, pictures, covered: q => q < COVER, onmove: f => { wake = f; } };
}
