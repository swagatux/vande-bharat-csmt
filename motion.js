// The scroll hint at the start and the last line of the end screen, moved by GSAP when index.html could load it.
// Without GSAP, or with reduced motion, their CSS classes fade them as before (.off on the hint, .on on the last line).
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
