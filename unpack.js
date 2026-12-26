// Unpacks a picture into plain bytes. This happens on a helper thread (see feed.js), so the scroll never has to wait for it.
// how:  as    'plain' four bytes a point, 'over' the same with the colours already multiplied by the cover, 'one' only the first of the four, 'light' the light of every point (one byte) and its colour (two bytes, half as wide and high)
//       cut   the piece that is wanted: x, y, width, height in points      to    how wide and high it shall become      rows  ('light' only) several pictures that lie one below the other: [width, height] of each
//       small  ('over' only) put into the graphics card's own format, see squeeze.c: a quarter of the bytes.  { all: with all the smaller sizes of the picture behind each other, limit: how much may be lost before it takes more trouble }.  levels: [width, height, where it begins]
export async function unpack(blob, { as = 'over', cut, to, rows, small } = {}) {
  const o = { premultiplyAlpha: as === 'over' ? 'premultiply' : 'none', colorSpaceConversion: 'none', ...(to && { resizeWidth: to[0], resizeHeight: to[1], resizeQuality: 'high' }) };
  const b = await (cut ? createImageBitmap(blob, ...cut, o) : createImageBitmap(blob, o)), w = small ? b.width & ~3 : b.width, h = small ? b.height & ~3 : b.height, c = typeof OffscreenCanvas === 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : new OffscreenCanvas(w, h);
  const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, w, h); b.close && b.close(); const d = g.getImageData(0, 0, w, h).data, n = w * h; c.width = c.height = 1;
  if (as === 'over') { const v = new Uint32Array(d.buffer); for (let i = 0, k = 0; i < n; i++, k += 4) { const a = d[k + 3]; if (a === 255) continue; if (!a) { v[i] = 0; continue; } d[k] = (d[k] * a + 127) / 255; d[k + 1] = (d[k + 1] * a + 127) / 255; d[k + 2] = (d[k + 2] * a + 127) / 255; } }
  if (as === 'one') { const r = new Uint8Array(n); for (let i = 0, k = 0; i < n; i++, k += 4) r[i] = d[k]; return { w, h, data: [r] }; }
  if (as === 'light') {
    const data = []; let top = 0; for (const [W, H] of rows || [[w, h]]) {
      if (W > w || top + H > h) throw new Error('size ' + w + ' x ' + h); const y = new Uint8Array(W * H), cw = W + 1 >> 1, ch = H + 1 >> 1, u = new Uint8Array(cw * ch * 2), row = w * 4, from = top * row; for (let j = 0, i = 0; j < H; j++) for (let k = from + j * row, e = k + W * 4; k < e; k += 4) y[i++] = d[k] + 2 * d[k + 1] + d[k + 2] + 2 >> 2;
      for (let j = 0, m = 0; j < ch; j++) { const a = from + 2 * j * row, q = 2 * j + 1 < H ? row : 0; for (let i = 0; i < cw; i++, m += 2) { const p = a + i * 8, e = 2 * i + 1 < W ? 4 : 0, r = d[p] + d[p + e] + d[p + q] + d[p + q + e], g = d[p + 1] + d[p + e + 1] + d[p + q + 1] + d[p + q + e + 1], z = d[p + 2] + d[p + e + 2] + d[p + q + 2] + d[p + q + e + 2]; u[m] = 128 + Math.round((r - z) / 8); u[m + 1] = 128 + Math.round((2 * g - r - z) / 16); } }
      data.push(y, u); top += H; }
    return { w, h, data };
  }
  if (small) return { w, h, ...await squeeze(d, w, h, small) };
  return { w, h, data: [new Uint8Array(d.buffer)] };
}
let code; async function squeeze(d, w, h, { all, limit }) {
  code ||= import('./squeeze.js').then(m => WebAssembly.compile(Uint8Array.from(atob(m.CODE), c => c.charCodeAt(0)))); const x = (await WebAssembly.instantiate(await code)).exports, from = x.__heap_base.value + 15 & ~15, out = from + d.length, levels = []; let W = w, H = h, o = out;
  x.memory.grow(Math.ceil((out + w * h * 1.35 + 4096 - x.memory.buffer.byteLength) / 65536)); new Uint8Array(x.memory.buffer).set(d, from); for (;;) { x.squeeze(from, W, H, o, limit); levels.push([W, H, o - out]); o += (W + 3 >> 2) * (H + 3 >> 2) * 16; if (!all || (W === 1 && H === 1)) break; x.halve(from, W, H, from); W = Math.max(1, W >> 1); H = Math.max(1, H >> 1); }
  return { data: [new Uint8Array(x.memory.buffer.slice(out, o))], levels };
}
if (typeof document === 'undefined') self.onmessage = async e => { const { id, blob, how } = e.data; if (!blob) return; try { const r = await unpack(blob, how); self.postMessage({ id, ...r }, r.data.map(a => a.buffer)); } catch (x) { self.postMessage({ id, error: String(x) }); } };
