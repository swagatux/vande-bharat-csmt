// Scenes 3 and 4: first the snow mountains with the Chenab bridge (bridges.js), then the sea with the Pamban bridge (sea.js), then the forest and the green valley (forest.js), and the end screen (last.js). They are drawn on the canvas of scene 2.
import { Bridges, moment as snowy, LENGTH as SNOW, STORM } from './bridges.js';
import { Sea, moment as salty, LENGTH as SALT } from './sea.js';
import { ease } from './valley.js';
import { Last, moment as evening, LENGTH as DONE, OVER } from './last.js';
import { Forest, moment as leafy, LENGTH as WOOD, CLOSED } from './forest.js';

export { OVER };
export const LAST = SNOW + SALT + WOOD, LENGTH = LAST + DONE, FIRST = STORM - .05, SHORE = SNOW + SALT;      // FIRST: as long as only the snow part is there, the scroll waits here, before the powder closes the picture.  SHORE: and here, above the sea, as long as the forest is not there.  LAST: here the evening comes over the valley
export const moment = s => { if (s < SNOW) return snowy(s); if (s > LAST && DONE) { const e = evening(Math.min(s, LENGTH) - LAST); return e.here ? { ...e, last: true } : { ...leafy(WOOD), wood: true, mist: e.mist }; } const q = Math.min(s, LENGTH) - SNOW; if (q < SALT) return { ...salty(q), sea: true }; return { ...leafy(q - SALT), wood: true, below: q - SALT < CLOSED ? salty(q) : null }; };      // below: the sea, still to be seen between the tree tops

export class Third {
  constructor(valley) { this.v = valley; this.snow = new Bridges(valley); this.sea = new Sea(valley); this.wood = new Forest(valley); this.last = new Last(valley); }
  // train: what scene 1 knows about the approved pictures.  ready: called when the snow part (1), the sea (2) and the forest (3) can be shown.  warm: draws a moment once, so that no program has to be built while you scroll
  async load(base, { ready = () => {}, warm = () => {}, quiet, ...o }) {
    await this.snow.load(base, { ...o, quiet }); for (const s of [.9, 3, 5.6, 7.6, 9]) { await quiet(); warm(s); } ready(1);
    await this.sea.load(base, { ...o, quiet }); for (const q of [.8, 3, 6, 9.6]) { await quiet(); warm(SNOW + q); } ready(2);
    await this.wood.load('forest/', { ...o, quiet, cards: this.snow.cards, raw: t => this.snow.S.raw(t) }); for (const q of [.5, 1.3, 3, 5.4, 7.2, 9, 12.5]) { await quiet(); warm(SNOW + SALT + q); } ready(3);
    if (DONE) { await this.last.load('end/', { ...o, cars: this.wood.cars }); await quiet(); warm(LENGTH); }
  }
  draw(m, time, o) { m.below ? this.sea.draw(m.below, time, { ...o, fade: 1 - ease(.25, .86, m.q), ...(this.wood.whole && { over: () => this.wood.leaves(m.q, o.calm ? 3 : time) }) }) : (m.last ? this.last : m.wood ? this.wood : m.sea ? this.sea : this.snow).draw(m, time, o); }
}
