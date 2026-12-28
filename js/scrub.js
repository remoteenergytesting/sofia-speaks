/* DRAG TO HEAR: a finger moves along the letters and Sofia speaks exactly as fast as it goes, forward or back; a finger that rests lets the sound fade.
   Her own recording is cut into short overlapping pieces around the finger, each laid so its waves fit on the ones before. Nothing leaves this device. */
(function () {
  const LA = window.LA, SR = 32000, HOP = .02, G = Math.round(SR * .04), H = G / 2, SEEK = 170, TOP = 3; // TOP = at most three times her normal speed: she catches up instead of skipping
  const win = Float32Array.from({ length: G }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / G)); let ctx = null, src = null, job = 0, on = false, down = false, pos = 0, aim = 0, last = -1, next = 0, still = 0, gain = 0, said = [], timer = 0;
  const wake = () => { try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) {} };
  // the pieces must join: of the places near by, the one whose waves carry on best from the piece before
  function join(p) { const x = src.x; p = Math.max(SEEK, Math.min(x.length - G - SEEK - 1, Math.round(p))); if (last < 0) return p; const r = last + H; let best = -1e9, at = p; for (let d = -SEEK; d <= SEEK; d += 3) { let v = 0, e = 1e-6; for (let j = 0; j < H; j += 4) { const a = x[p + d + j]; v += a * (x[r + j] || 0); e += a * a; } v = v / Math.sqrt(e) - Math.abs(d) * 1e-5; if (v > best) { best = v; at = p + d; } } return at; }
  function tick() {
    if (!on) return; const live = src && ctx && ctx.state === 'running', now = live ? ctx.currentTime : performance.now() / 1000; if (next < now) next = now + .015;
    while (next < now + .08) { const gap = aim - pos, step = Math.max(-TOP * HOP * 1000, Math.min(TOP * HOP * 1000, gap * .4)); pos += step; still = Math.abs(gap) < 4 ? still + 1 : 0;
      const want = still > (down ? 9 : 3) ? 0 : 1; gain += Math.max(-.12, Math.min(.5, want - gain));
      if (live && gain > .01 && src.x.length > G + 2 * SEEK + 2) { const p = join((pos + (still ? (Math.random() - .5) * 14 : 0)) * SR / 1000), b = ctx.createBuffer(1, G, SR), o = b.getChannelData(0), k = LA.voice.muted ? 0 : gain; for (let i = 0; i < G; i++) o[i] = src.x[p + i] * win[i] * k; last = p; const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(next); S.pieces++; }
      else last = -1; said.push([next, pos]); next += HOP; }
    if (said.length > 40) said.splice(0, said.length - 40);
    if (!down && gain <= .01 && still > 8) S.stop(true);
  }
  const S = LA.scrub = {
    pieces: 0, wake, get on() { return on; },
    // gets her recording of these words ready: src = { x: sound, marks: start of each sound in ms }
    load(get) { const my = ++job; src = null; if (get) get.then(r => { if (my === job) src = r; }).catch(() => {}); },
    get ready() { return !!src; },
    start(ms) { wake(); on = true; down = true; pos = aim = ms; still = 0; gain = 0; last = -1; next = 0; said = [[0, ms]]; clearInterval(timer); timer = setInterval(tick, 12); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} },
    move(ms) { aim = ms; still = 0; }, up() { down = false; }, end: null,
    // where in the recording her voice is at this moment, so the lips go with the sound and not with the finger
    at() { if (!said.length) return pos; const n = (src && ctx && ctx.state === 'running' ? ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) : performance.now() / 1000); let a = said[0], b = a; for (const q of said) { if (q[0] <= n) a = b = q; else { b = q; break; } } const u = b[0] > a[0] ? Math.min(1, (n - a[0]) / (b[0] - a[0])) : 0; return a[1] + (b[1] - a[1]) * u; },
    stop(done) { if (!on) return; on = down = false; clearInterval(timer); try { if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) {} if (done && S.end) S.end(); }
  };
})();
