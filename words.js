// The headings: they stand still in the middle of the screen where one scene goes over into the next. Their texts are in index.html, the facts come from the Ministry of Railways (pib.gov.in) and the Konkan Railway (konkanrailway.com).
// So that there is time to read, the story waits there for a moment while the page is scrolled on.

// ---------- Settings ----------
// places are counted in screens of the story, without the waits.  WAITS: where, how softly the story stops and starts again (in screens), how long it waits
const WAITS = { bharat: [1.375, .025, .60], ghats: [9.72, .09, .62], chenab: [19.22, .10, .42], pamban: [28.72, .07, .52], green: [39.94, .05, .55], across: [46.05, .05, .42] };
// CARDS: from where to where a heading comes in, and where it goes again.  a number is a place of the story, [n] is counted from the wait: [0] its beginning, [1] its end
const CARDS = { bharat: [1.0, 1.36, [1, -.04], [1, .30]], ghats: [9.34, [0, .10], [1, -.08], 10.0], chenab: [18.72, [0, .04], [1, -.03], 19.70], pamban: [28.34, [0, .04], [1, -.04], 29.12], green: [39.50, [0, .02], [1, -.02], 40.26], across: [45.74, [0, .02], [1, -.02], 46.34] };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), out = t => 1 - (1 - t) ** 3, into = t => t * t * t;

// ---------- The waits ----------
// inner: place on the page -> place of the story.  outer: the other way round.  pace: how fast the story goes there, 1 = like the page
const stops = Object.entries(WAITS).sort((a, b) => a[1][0] - b[1][0]).map(([name, [at, soft, wait]]) => ({ name, at, soft, wait, long: 2 * soft + wait })); { let sum = 0; for (const s of stops) { s.from = s.at - s.soft + sum; s.to = s.from + s.long; sum += s.wait; } }
export function inner(p) { let sum = 0; for (const s of stops) { if (p < s.from) return p - sum; if (p < s.to) { const t = 2 * (p - s.from) / s.long - 1, m = s.long / (2 * s.soft); return s.at + s.soft * Math.sign(t) * Math.abs(t) ** m; } sum += s.wait; } return p - sum; }
export function outer(i) { let sum = 0; for (const s of stops) { if (i <= s.at - s.soft) return i + sum; if (i < s.at + s.soft) { const v = (i - s.at) / s.soft, m = s.long / (2 * s.soft); return s.from + s.long * (.5 + .5 * Math.sign(v) * Math.abs(v) ** (1 / m)); } sum += s.wait; } return i + sum; }
export const middle = name => { const s = stops.find(s => s.name === name); return (s.from + s.to) / 2; };      // on the page: the middle of the wait at a heading
export const pace = p => clamp((inner(p + .004) - inner(p - .004)) / .008);

// ---------- The headings in GSAP ----------
// One timeline for each heading, three seconds long: 0 to 1 it comes in, 1 to 2 the story waits, 2 to 3 it goes. The scroll sets its time (see below), so it runs
// forwards and backwards with the page and keeps the soft spring of page.js. The letters rise out of their line with a little tilt and the blur clearing, the
// lines below open from the middle, the whole heading slowly draws back while the story waits, and the glow behind it breathes as long as it is there.
function timeline(G, e, h, letters, notes) {
  const tone = i => i ? .92 : 1; G.set(letters, { transformOrigin: '0% 100%' });
  const tl = G.timeline({ paused: true, defaults: { ease: 'none' } })
    .fromTo(e, { '--k': 0 }, { '--k': 1, duration: .7, ease: 'power1.out' }, 0)
    .fromTo(h, { scale: 1.08 }, { scale: 1, duration: 1, ease: 'power3.out' }, 0)
    .fromTo(letters, { yPercent: 150, rotation: 7, filter: 'blur(6px)' }, { yPercent: 0, rotation: 0, filter: 'blur(0px)', duration: .55, ease: 'power3.out', stagger: { amount: .45 } }, 0)
    .fromTo(notes, { yPercent: 70, opacity: 0, clipPath: 'inset(-30% 50% -30% 50%)' }, { yPercent: 0, opacity: tone, clipPath: 'inset(-30% -2% -30% -2%)', duration: .5, ease: 'power3.out', stagger: .1 }, .45)
    .set(letters, { filter: 'none' }, 1)
    .fromTo(h, { scale: 1 }, { scale: .95, duration: 2, immediateRender: false }, 1)
    .fromTo(letters, { yPercent: 0, rotation: 0 }, { yPercent: -150, rotation: -5, duration: .5, ease: 'power2.in', stagger: { amount: .35 }, immediateRender: false }, 2)
    .fromTo(notes, { yPercent: 0, opacity: tone }, { yPercent: -70, opacity: 0, duration: .45, ease: 'power2.in', stagger: .1, immediateRender: false }, 2)
    .fromTo(e, { '--k': 1 }, { '--k': 0, duration: .8, immediateRender: false }, 2.2);
  return { tl, breath: G.fromTo(e, { '--b': 1 }, { '--b': 1.07, duration: 3.4, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }) };
}

// ---------- The headings ----------
export function headings(stage, calm) {
  const G = !calm.matches && self.gsap;      // GSAP, if index.html could load it
  const cards = Object.entries(CARDS).map(([name, places]) => {
    const e = stage.querySelector('.card.' + name), s = stops.find(s => s.name === name), at = places.map(v => Array.isArray(v) ? (v[0] ? s.to : s.from) + v[1] : outer(v)); if (!e) return null;
    // every letter moves for itself
    const h = e.querySelector('h2'), letters = []; h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim()); for (const line of h.querySelectorAll('span')) { const t = line.textContent; line.textContent = ''; line.setAttribute('aria-hidden', 'true'); for (const c of t) { if (c === ' ') { line.append(' '); continue; } const i = document.createElement('i'); i.textContent = c; line.append(i); letters.push(i); } }
    const notes = [...e.querySelectorAll('p')];
    return { e, at, letters, notes, k: -1, ...(G && timeline(G, e, h, letters, notes)) };
  }).filter(Boolean);
  // p: place on the page.  true: a heading is to be seen
  return p => {
    let any = false;
    for (const c of cards) {
      const [a, b, d, z] = c.at, k = p <= a || p >= z ? 0 : p < b ? (p - a) / (b - a) : p > d ? 2 + (p - d) / (z - d) : 1; if (k) any = true;
      const moved = c.tl && !calm.matches, t = k === 1 ? 1 + clamp((p - b) / Math.max(1e-6, d - b)) : k, v = moved ? t : k;      // t: the time of its timeline, which goes on while the story waits
      if (v === c.k) continue; c.k = v; c.e.classList.toggle('on', !!k); if (c.breath) k && moved ? c.breath.play() : c.breath.pause(); if (!k) continue;
      if (moved) { c.tl.time(t); continue; } if (c.tl) c.tl.time(1.5);      // reduced motion switched on later: the letters stand in their place, and only fade
      const n = c.letters.length, go = k > 2 ? k - 2 : 0, come = Math.min(1, k); c.e.style.setProperty('--k', (k <= 1 ? come : 1 - go).toFixed(3));
      if (calm.matches) { c.e.style.opacity = k <= 1 ? come : 1 - go; continue; }
      c.letters.forEach((l, i) => { const q = i / Math.max(1, n - 1), y = go ? -into(clamp(go * 1.7 - q * .7)) : 1 - out(clamp(come * 1.7 - q * .7)); l.style.transform = y ? `translate3d(0,${(y * 1.02).toFixed(4)}em,0)` : ''; });
      c.notes.forEach((l, i) => { const v = go ? 1 - clamp(go * 1.9 - .15 * i) : out(clamp(come * 2.1 - .9 - .2 * i)); l.style.opacity = v.toFixed(3); l.style.transform = `translate3d(0,${(go ? -(1 - v) * 1.4 : (1 - v) * 1.6).toFixed(3)}em,0)`; });
    }
    return any;
  };
}
