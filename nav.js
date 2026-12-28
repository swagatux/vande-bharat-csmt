// The menu at the top. One cream panel belongs to all four words: it glides and changes its size from one to the next, while the lists inside cross over in the
// direction of the way. Everything moves by CSS transitions (index.html), so a change in the middle of a movement goes on from where it is, with or without GSAP.
// A click does not race through the whole story: the mist closes, the page goes to the place, and the mist opens again when its pictures are there.

const EDGE = 12, OPEN = 60, SWITCH = 70, CLOSE = 220;      // distance of the panel from the edge of the screen in pixels; how long the mouse has to stay before a list opens, changes, closes, in milliseconds
const wait = ms => new Promise(go => setTimeout(go, ms)), frame = () => new Promise(requestAnimationFrame);

// first: so far the building of the main screen is to be seen.  On a phone it stands there alone, without the menu
// groups: where on the page each word begins, places: name -> place on the page.  leap(p) puts the page there at once, there(): its pictures have come, land(): the soft scroll may take over again
export function navigation(nav, stage, calm, { groups, places, first, leap, there, land }) {
  if (!nav) return () => {};
  const bar = nav.querySelector('.bar'), pill = nav.querySelector('.pill'), panel = nav.querySelector('.panel'), veil = stage.querySelector('.dim'), mist = stage.querySelector('.travel'), stop = mist.querySelector('b');
  const words = [...bar.querySelectorAll('button')], lists = [...panel.querySelectorAll('.list')], links = [...panel.querySelectorAll('a')];
  const phone = matchMedia('(max-width:700px),(max-height:500px)'), alone = p => phone.matches && p < first;
  let open = -1, here = 0, timer = 0, away = false, low = 0, high = 0, spot = 0, shown = false;

  for (const a of links) { const t = a.textContent.trim(); a.innerHTML = `<span class="roll" data-text="${t}"><span>${t}</span></span>`; }
  // the words once more, dark on cream: only the part under the pill is cut out of them, so a word changes its colour exactly where the pill passes over it
  const over = document.createElement('div'); over.className = 'over'; over.setAttribute('aria-hidden', 'true'); for (const w of words) { const s = document.createElement('span'); s.textContent = w.textContent; over.append(s); } bar.append(over);
  const list = i => [...lists[i].querySelectorAll('a')];
  // the picture that belongs to a link comes out of a blur
  function look(i, a) { const n = list(i).indexOf(a); lists[i].querySelectorAll('figure').forEach((f, k) => f.classList.toggle('on', k === n)); }
  function under(i) { const w = words[i]; nav.style.setProperty('--bar', bar.offsetWidth + 'px'); pill.style.width = w.offsetWidth + 'px'; pill.style.transform = `translateX(${w.offsetLeft}px)`; over.style.clipPath = `inset(3px ${bar.offsetWidth - w.offsetLeft - w.offsetWidth}px 3px ${w.offsetLeft}px round 99px)`; }
  function fit(i) {
    const l = lists[i], w = l.offsetWidth, b = bar.getBoundingClientRect(), n = nav.getBoundingClientRect(), e = words[i], mid = b.left - n.left + e.offsetLeft + e.offsetWidth / 2;
    panel.style.width = w + 'px'; panel.style.height = l.offsetHeight + 'px'; panel.style.setProperty('--x', Math.round(Math.min(n.width - EDGE - w, Math.max(EDGE, mid - w / 2))) + 'px');
  }
  function show(i) {
    clearTimeout(timer); if (i === open) return; low = high = spot; const was = open, l = lists[i]; open = i; nav.querySelectorAll('img[data-src]').forEach(p => { p.src = p.dataset.src; p.removeAttribute('data-src'); });
    const now = list(i).find(a => a.hasAttribute('aria-current')); look(i, now || list(i)[0]);
    words.forEach((w, k) => w.setAttribute('aria-expanded', k === i));
    // the new list starts on the side the mouse is going to, the old one leaves on the other
    panel.style.setProperty('--way', was < 0 ? 0 : Math.sign(i - was)); if (was < 0) panel.classList.add('still'); l.classList.add('from'); lists.forEach((e, k) => e.classList.toggle('on', k === i));
    fit(i); under(i); void l.offsetWidth; l.classList.remove('from'); panel.classList.remove('still'); nav.classList.add('open'); veil.classList.add('on');
  }
  function shut() { clearTimeout(timer); if (open < 0) return; open = -1; words.forEach(w => w.setAttribute('aria-expanded', false)); lists.forEach(l => l.classList.remove('on')); nav.classList.remove('open'); veil.classList.remove('on'); under(here); }
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, ms); };

  // ---------- Mouse, finger, keyboard ----------
  let touch = false; nav.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; }, true);
  words.forEach((w, i) => {
    w.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') i === open ? clearTimeout(timer) : later(() => show(i), open < 0 ? OPEN : SWITCH); });
    w.addEventListener('click', e => { if (i !== open) show(i); else if (touch || !e.detail) return shut(); if (!e.detail) list(i)[0].focus({ preventScroll: true }); });      // no detail: it came from the keyboard.  With the mouse the list is already open, so a click leaves it open
  });
  bar.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(shut, CLOSE); });
  panel.addEventListener('pointerenter', () => clearTimeout(timer)); panel.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') later(shut, CLOSE); });
  veil.addEventListener('pointerdown', shut); for (const t of ['wheel', 'touchmove']) addEventListener(t, shut, { passive: true });      // whoever scrolls wants to go on.  The page gliding to its rest does not count
  links.forEach(a => {
    const i = lists.findIndex(l => l.contains(a)); a.addEventListener('pointerenter', () => look(i, a)); a.addEventListener('focus', () => look(i, a));
    a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); travel(a.hash.slice(1), a.querySelector('.roll').dataset.text); });
  });
  nav.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open >= 0) { const w = words[open]; shut(); w.focus({ preventScroll: true }); return; }
    if (e.key !== 'Tab' || open < 0) return; const l = list(open), at = document.activeElement, i = open;
    const to = !e.shiftKey && at === words[i] ? l[0] : e.shiftKey && at === l[0] ? words[i] : !e.shiftKey && at === l[l.length - 1] ? words[i + 1] : null;      // the lists stand after the bar in the page, but belong to their words
    if (to) { e.preventDefault(); if (!l.includes(to) && to !== words[i]) shut(); to.focus({ preventScroll: true }); }
  });
  nav.addEventListener('focusin', () => tuck(false)); nav.addEventListener('focusout', e => { if (open >= 0 && e.relatedTarget && !nav.contains(e.relatedTarget)) shut(); });
  addEventListener('pointermove', e => { if (away && !alone(spot) && e.pointerType === 'mouse' && e.clientY < 64) tuck(false); }, { passive: true });
  new ResizeObserver(() => { if (open >= 0) fit(open); under(open < 0 ? here : open); }).observe(nav); document.fonts?.ready.then(() => under(open < 0 ? here : open));
  function tuck(v) { if (v !== away) { away = v; nav.classList.toggle('away', v); } low = high = spot; }

  // ---------- The way to another place ----------
  let going = false;
  async function travel(name, title) {
    if (going || !(name in places)) return; going = true; shut(); document.activeElement?.blur(); stop.textContent = title; mist.classList.add('on'); await wait(calm.matches ? 200 : 520);
    let enough = false; const stopIt = () => { enough = true; }, ways = ['wheel', 'touchmove', 'keydown']; leap(places[name]); await frame(); await frame(); for (const w of ways) addEventListener(w, stopIt, { passive: true });
    const t = performance.now(); while (!there() && !enough && performance.now() - t < 90000) await wait(80); for (const w of ways) removeEventListener(w, stopIt);      // on the first visit the pictures may still be on their way: the line at the lower edge shows how far they are.  Whoever scrolls does not have to wait
    await wait(Math.max(160, 420 - (performance.now() - t)));
    land(); mist.classList.remove('on'); tuck(alone(places[name])); going = false;
  }

  // ---------- With the scroll ----------
  // p: place on the page, end: the page ends here.  Going on, the menu makes room for the pictures; going back, or at either end, it is there again
  return (p, end) => {
    if (!shown && stage.classList.contains('here')) { shown = true; setTimeout(() => nav.classList.add('here'), p < .06 && !calm.matches ? 1900 : 0); }
    nav.classList.toggle('alone', alone(p));      // the button in the corner stays through every scene, it only leaves the building on a phone in peace
    if (alone(p)) { if (!away && !going) { shut(); tuck(true); } } else if (alone(spot) && !going) tuck(false);      // the building has gone: here the menu comes in
    if (p === spot) return; spot = p; low = Math.min(low, p); high = Math.max(high, p);
    if (!going && !alone(p)) { if (p < .25 || p > end - .12 || high - p > .12) tuck(false); else if (p - low > .2 && !(phone.matches && p < first + .6) && open < 0 && !nav.contains(document.activeElement)) tuck(true); }
    let g = 0; groups.forEach((v, i) => { if (p >= v) g = i; }); if (g !== here) { here = g; if (open < 0) under(g); }
    let near = null; for (const a of links) { const v = places[a.hash.slice(1)]; if (v <= p + .3 && (!near || v >= places[near.hash.slice(1)])) near = a; } links.forEach(a => a === near ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  };
}
