// The scroll hint at the start, the thanks where the page ends, and the last line of the end screen, moved by GSAP when index.html could load it.
// Without GSAP, or with reduced motion, their CSS classes fade them as before (.off on the hint, .on on the last line); the thanks then only fades.
const G = self.gsap || null;

// the hint.  want: it should be seen.  After the opening it waits until the building has risen, then floats up; when the page is scrolled it drifts away upwards
export function hintMotion(el, stage, calm) {
  if (!el) return () => {};
  if (!G || calm.matches) return want => el.classList.toggle('off', !want);
  el.style.transition = 'none'; G.set(el, { autoAlpha: 0, y: 14 });
  let shown = false, first = true;
  return want => {
    if (want === shown) return; shown = want; G.killTweensOf(el);
    if (want) G.to(el, { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out', delay: first && 'rise' in stage.dataset ? 2.1 : .15 });
    else G.to(el, { autoAlpha: 0, y: -12, duration: .35, ease: 'power2.in' });
    first = false;
  };
}

// the thanks at the very end of the page.  p: 0 to 1 over the last bit of scroll, after the story has stopped.  The last picture goes soft behind a veil,
// the letters rise out of their lines with the blur clearing, and the lines below open from the middle.  It runs forwards and backwards with the scroll
export function thanksMotion(el, calm) {
  if (!el) return () => {};
  const veil = el.querySelector('.veil'), h = el.querySelector('h2'), notes = [...el.querySelectorAll('p')], letters = [];
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  for (const line of h.querySelectorAll('span')) { const t = line.textContent; line.textContent = ''; line.setAttribute('aria-hidden', 'true'); for (const c of t) { if (c === ' ') { line.append(' '); continue; } const i = document.createElement('i'); i.textContent = c; line.append(i); letters.push(i); } }
  const tone = i => i ? .9 : 1;
  const tl = G && G.timeline({ paused: true, defaults: { ease: 'none' } })
    .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: .55, ease: 'power1.out' }, 0)
    .fromTo(h, { scale: 1.08 }, { scale: 1, duration: .8, ease: 'power3.out' }, .1)
    .fromTo(letters, { yPercent: 150, rotation: 7, filter: 'blur(6px)' }, { yPercent: 0, rotation: 0, filter: 'blur(0px)', duration: .42, ease: 'power3.out', stagger: { amount: .3 } }, .18)
    .fromTo(notes, { yPercent: 70, opacity: 0, clipPath: 'inset(-30% 50% -30% 50%)' }, { yPercent: 0, opacity: tone, clipPath: 'inset(-30% -2% -30% -2%)', duration: .32, ease: 'power3.out', stagger: .08 }, .56)
    .set(letters, { filter: 'none' }, .92);
  let last = -1;
  return p => {
    p = Math.round(Math.min(1, Math.max(0, p)) * 1e4) / 1e4; if (p === last) return; last = p; el.classList.toggle('on', p > 0); if (!p) return;
    if (tl && !calm.matches) { if (h.style.opacity) h.style.opacity = ''; tl.time(p); return; }
    if (tl) tl.time(1);      // reduced motion: everything stands in its place and only fades in
    veil.style.opacity = Math.min(1, p / .55).toFixed(3); const k = Math.min(1, Math.max(0, (p - .2) / .5)).toFixed(3); h.style.opacity = k; notes.forEach((n, i) => { n.style.opacity = (k * tone(i)).toFixed(3); });
  };
}

// the last line.  want: the end screen has come.  It waits a moment for the evening light, then the words rise out of their line one after the other
// and the note beside them opens; going back up, it simply fades
export function footMotion(el, calm) {
  if (!el) return () => {};
  if (!G || calm.matches) return want => el.classList.toggle('on', want);
  const [line, note] = el.children, words = line.textContent.trim().split(/\s+/), narrow = matchMedia('(max-aspect-ratio:1/1)');
  line.textContent = ''; words.forEach((w, i) => { if (i) line.append(' '); const m = document.createElement('span'), t = document.createElement('span'); m.className = 'm'; t.textContent = w; m.append(t); line.append(m); });
  const rise = [...line.querySelectorAll('.m > span')];
  el.style.transition = 'none'; G.set(el, { autoAlpha: 0 });
  let shown = false, tl = null;
  return want => {
    if (want === shown) return; shown = want; if (tl) tl.kill();
    tl = want ? G.timeline({ delay: 1.2, defaults: { ease: 'expo.out' } })
      .fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: 'power1.out' }, 0)
      .fromTo(rise, { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: .07 }, .25)
      .fromTo(note, { clipPath: narrow.matches ? 'inset(-40% 50% -40% 50%)' : 'inset(-40% 100% -40% 0%)', opacity: 0 }, { clipPath: 'inset(-40% -2% -40% -2%)', opacity: 1, duration: 1.3, ease: 'power3.inOut' }, .55)
      : G.to(el, { autoAlpha: 0, duration: .45, ease: 'power2.in' });
  };
}
