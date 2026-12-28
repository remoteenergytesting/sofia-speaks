/* Slow and joined speech is made here, off the page's own thread, so Sofia's face and the buttons never wait for it.
   The same code as on the page (stretch.js); the page falls back to itself if this helper cannot start. */
self.window = self; self.LA = {};
importScripts('sounds.js', 'engine.js', '../languages/es.js', '../voices/es/vowels.js', 'stretch.js');
onmessage = e => { const d = e.data;
  try { const r = d.line ? LA.stretch.line(...d.line) : LA.stretch.make(...d.make), w = LA.stretch.wav(d.live ? LA.stretch.live(r.y, d.sr, d.live) : r.y, d.sr), b = w.buffer || w;
    postMessage({ id: d.id, wav: w, marks: r.marks }, b instanceof ArrayBuffer ? [b] : []); }
  catch (x) { postMessage({ id: d.id, bad: String(x) }); } };
