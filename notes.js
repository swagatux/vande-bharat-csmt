// The notes: one figure and one sentence in a lower corner, in the quiet stretches between the headings. Texts and places are in index.html: data-from and data-to are
// places of the story in screens, without the waits (see words.js). Where the page is decides whether a note is there; how it comes and goes is a CSS transition.
// Sources: Press Information Bureau (pib.gov.in, PRID 1709652, 2118895, 2209846, 2252124), UNESCO (whc.unesco.org/en/list/945), Konkan Railway (konkanrailway.com).
export function sceneNotes(box) {
  const notes = box ? [...box.children].map(e => ({ e, from: +e.dataset.from, to: +e.dataset.to, on: false })) : [];
  return go => { for (const n of notes) { const on = go >= n.from && go <= n.to; if (on !== n.on) { n.on = on; n.e.classList.toggle('on', on); } } };
}
