// Brings the pictures to the graphics card without stopping the scroll: helper threads unpack them, and then they go over in thin slices, a little after every picture that is drawn.
import { unpack } from './unpack.js';

// ---------- Unpacking ----------
const COUNT = Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 4) - 2)), helpers = [], open = new Map(); let ticket = 0, able = typeof Worker !== 'undefined';
function helper() {      // the one with the least to do
  while (able && helpers.length < COUNT) try {
    const h = { w: new Worker(new URL('./unpack.js', import.meta.url), { type: 'module' }), n: 0 }; helpers.push(h);
    h.w.onmessage = e => { const o = open.get(e.data.id); if (!o) return; open.delete(e.data.id); h.n--; leave(); e.data.error ? o.no(new Error(e.data.error)) : o.go({ ...e.data, back: h.w }); };
    h.w.onerror = () => { able = false; for (const [id, o] of [...open]) if (o.h === h) { open.delete(id); unpack(o.blob, o.how).then(o.go, o.no); } };      // no helpers here: it is done in place
  } catch { able = false; }
  return able && helpers.reduce((a, b) => b.n < a.n ? b : a);
}
// when everything is there the helpers go home, and the room they had is free again
let bell = 0; function leave() { clearTimeout(bell); bell = setTimeout(() => { if (open.size || line.length) return leave(); for (const h of helpers.splice(0)) h.w.terminate(); }, 5000); }
export function bytes(blob, how) { const h = helper(); if (!h) return unpack(blob, how); return new Promise((go, no) => { const id = ++ticket; open.set(id, { go, no, h, blob, how }); h.n++; h.w.postMessage({ id, blob, how }); }); }

// ---------- Handing over ----------
// job: { gl, t: texture, layer: in a stack of pictures, w, h, data, size: bytes a point, kind: [format, type] }, or { gl, t, data, levels, format } for a picture in the card's own format
const line = []; let call = () => {};
export const onfeed = f => { call = f; }, waiting = () => line.length;
export function feed(job) { return new Promise((go, no) => { line.push({ ...job, y: 0, go, no }); call(); }); }
const SLICE = 512 * 1024;
// most: how many bytes may go over now
export function pump(most) {
  let sent = 0; while (line.length && sent < most) {
    const j = line[0], { gl } = j; if (gl.isContextLost()) { line.shift(); j.no(new Error('graphics card lost')); continue; }
    if (j.levels) { sent += block(j, gl); if (j.k >= j.levels.length) { line.shift(); if (j.back) j.back.postMessage({}, [j.data.buffer]); j.go(); } continue; }
    const row = j.w * j.size, n = Math.min(j.h - j.y, Math.max(1, Math.floor(SLICE / row))), from = j.y * row, target = j.layer === undefined ? gl.TEXTURE_2D : gl.TEXTURE_2D_ARRAY; gl.bindTexture(target, j.t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    j.layer === undefined ? gl.texSubImage2D(target, 0, 0, j.y, j.w, n, ...j.kind, j.data, from) : gl.texSubImage3D(target, 0, 0, j.y, j.layer, j.w, n, 1, ...j.kind, j.data, from);
    gl.bindTexture(target, null); j.y += n; sent += n * row; if (j.y >= j.h) { line.shift(); if (j.back) j.back.postMessage({}, [j.data.buffer]); j.go(); }
  }
  return sent;
}
// one slice of a picture in the card's own format: some rows of blocks of one level
function block(j, gl) {
  j.k ||= 0; const [w, h, at] = j.levels[j.k], row = (w + 3 >> 2) * 16, rows = h + 3 >> 2, n = Math.min(rows - j.y, Math.max(1, Math.floor(SLICE / row))), T = gl.TEXTURE_2D; gl.bindTexture(T, j.t); gl.compressedTexSubImage2D(T, j.k, 0, j.y * 4, w, Math.min(n * 4, h - j.y * 4), j.format, j.data, at + j.y * row, n * row); gl.bindTexture(T, null); j.y += n; if (j.y >= rows) { j.k++; j.y = 0; } return n * row;
}
// the card's own format, where the card and the browser know it.  It needs helpers, because it takes a moment of work
let own = true; const format = gl => { if (!own || !able || (navigator.hardwareConcurrency || 1) < 4 && !self.keepScene) return 0; const x = gl.getExtension('EXT_texture_compression_bptc'); return x ? x.COMPRESSED_RGBA_BPTC_UNORM_EXT : 0; };
// a whole picture: blob -> texture.  o: what unpack.js may do with it, and wrap, mip, sharp, mirror for the texture.  exact: every point stays as it is, also on the card.  limit: see unpack.js
export async function picture(gl, blob, { as = 'over', cut, to, wrap = false, mirror = false, mip = true, sharp = true, exact = false, limit = 300 } = {}) {
  const f = as === 'over' && !exact ? format(gl) : 0; let p; if (f) try { p = await bytes(blob, { as, cut, to, small: { all: mip, limit } }); } catch (e) { own = false; console.info('pictures stay as they are: ' + e.message); } p ||= await bytes(blob, { as, cut, to }); const one = as === 'one', t = gl.createTexture(), T = gl.TEXTURE_2D; if (gl.isContextLost()) throw new Error('graphics card lost');
  gl.bindTexture(T, t); gl.texStorage2D(T, mip ? Math.floor(Math.log2(Math.max(p.w, p.h))) + 1 : 1, p.levels ? f : one ? gl.R8 : gl.RGBA8, p.w, p.h); const w = wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(T, gl.TEXTURE_WRAP_S, mirror ? gl.MIRRORED_REPEAT : w); gl.texParameteri(T, gl.TEXTURE_WRAP_T, w); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  const x = sharp && gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(T, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(sharp === true ? 4 : sharp, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.bindTexture(T, null);
  if (p.levels) { await feed({ gl, t, data: p.data[0], levels: p.levels, format: f, back: p.back }); t.size = [p.w, p.h]; return t; }
  await feed({ gl, t, w: p.w, h: p.h, data: p.data[0], size: one ? 1 : 4, kind: [one ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE], back: p.back }); if (mip) { gl.bindTexture(T, t); gl.generateMipmap(T); gl.bindTexture(T, null); } t.size = [p.w, p.h]; return t;
}
