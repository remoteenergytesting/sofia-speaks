/* VOICE: Sofia's own recordings (voices/es) for the lesson words and common words; for anything else the device's own built-in voices. Voices that live on the device come first, so text is not sent away. */
(function () {
  const LA = window.LA, S = window.speechSynthesis; let voices = [], token = 0;
  const load = () => { voices = S ? S.getVoices() : []; if (voices.length && LA.onvoices) LA.onvoices(); };
  if (S) { load(); S.addEventListener && S.addEventListener('voiceschanged', load); }
  const MALE = /\b(reed|rocko|eddy|grandpa|diego|jorge|juan|carlos|luca|cosimo|raul|pablo|alvaro|álvaro|david|mark|guy|fred|daniel|aaron|male)\b/i, NOVEL = /\b(grandma|flo|sandy|shelley|bells|bubbles|zarvox)\b/i;
  const A = new Audio(), got = {}; let stopRec = null, fading = null; A.preload = 'auto';
  // stopping in the middle of a word: down in 30 ms instead of a cut, which clicks (an iPhone does not let a page set the volume: there it just stops)
  const fadeOut = () => { if (A.paused) return; fading = new Promise(ok => { let k = 8; const down = () => { k--; A.volume = (k / 8) ** 2; if (k > 0 && A.volume < .99) return setTimeout(down, 4); setTimeout(() => { A.pause(); A.volume = 1; fading = null; ok(); }, k ? 0 : 8); }; down(); }); };
  // phones only let a page play sound after a touch: the first touch opens this one player for good
  const open1 = () => { removeEventListener('pointerdown', open1, true); if (!A.getAttribute('src')) { A.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; const p = A.play(); if (p) p.catch(() => {}); } }; addEventListener('pointerdown', open1, true);
  // after a phone call or another app the player can stay silent: the next touch wakes it again
  document.addEventListener('visibilitychange', () => { if (document.hidden && A.src) { if (!A.paused) A.pause(); A.removeAttribute('src'); addEventListener('pointerdown', open1, true); } });
  // her recordings as plain sound, for LA.stretch
  const SR = 32000, AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, made = new Map(), pcm = new Map();
  const sound = file => { if (!pcm.has(file)) { if (pcm.size > 80) pcm.delete(pcm.keys().next().value); const p = fetch(file).then(a => { if (!a.ok) throw 0; return a.arrayBuffer(); }).then(b => new Promise((ok, no) => { const q = new AC(1, SR, SR).decodeAudioData(b, ok, no); if (q && q.catch) q.catch(no); })).then(b => b.getChannelData(0)); pcm.set(file, p); p.catch(() => pcm.delete(file)); } return pcm.get(file); };
  const plain = blob => (blob.arrayBuffer ? blob.arrayBuffer() : new Response(blob).arrayBuffer()).then(b => new Promise((ok, no) => { const q = new AC(1, SR, SR).decodeAudioData(b, ok, no); if (q && q.catch) q.catch(no); })).then(b => b.getChannelData(0));
  // the heavy part (laying her waves out again) runs in a helper thread; if that cannot be, the page does it itself as before
  let W = null, wn = 0, wbad = false; const wq = new Map();
  const aside = job => new Promise((ok, no) => { if (wbad || !window.Worker) return no();
    try { if (!W) { W = new Worker('js/stretch-worker.js'); W.onmessage = e => { const q = wq.get(e.data.id); if (!q) return; wq.delete(e.data.id); clearTimeout(q.t); e.data.bad ? q.no() : q.ok(e.data); };
        W.onerror = () => { wbad = true; wq.forEach(q => { clearTimeout(q.t); q.no(); }); wq.clear(); }; }
      const id = ++wn; wq.set(id, { ok, no, t: setTimeout(() => { wq.delete(id); no(); }, 8000) }); W.postMessage(Object.assign({ id, sr: SR }, job)); }
    catch (e) { no(); } });
  // the words that come next in the lesson are fetched while this one is on screen, so they speak at once
  const kept = []; const keep = f => { kept.push(f); while (kept.length > 160) { const o = kept.shift(), u = got[o]; delete got[o]; if (u) u.then(x => { if (/^blob:/.test(x) && A.src !== x) URL.revokeObjectURL(x); }).catch(() => {}); } };
  let aheadT = 0; const ahead = (text, langId) => { clearTimeout(aheadT); aheadT = setTimeout(() => { try { const L = LA.languages[langId], k = V.key(text); if (!L || !L.lessons) return;
    for (const l of L.lessons) { const i = l.items.findIndex(x => V.key(x.w || '') === k || V.key(x.s || '') === k); if (i < 0) continue;
      const here = l.items[i]; [here.w, here.s].concat(...l.items.slice(i + 1, i + 5).map(x => [x.w, x.s])).forEach(t => { if (t && V.key(t) !== k) V.ready(t, langId, true); }); return; } } catch (e) {} }, 250); };
  const V = LA.voice = {
    muted: false,
    pick(langId) {
      const L = LA.languages[langId], nl = s => (s || '').replace('_','-').toLowerCase();
      let best = null, bs = -1e9;
      voices.forEach(v => { const k = L.voices.findIndex(c => nl(v.lang).startsWith(c.toLowerCase())); if (k < 0) return;
        const p = L.prefer.findIndex(n => v.name.includes(n));
        const s = (v.localService ? 60 : 0) + (p >= 0 ? 50 - p * 2 : 0) - k * 4 - (MALE.test(v.name) ? 80 : 0) - (NOVEL.test(v.name) ? 20 : 0) + (/premium|enhanced|natural/i.test(v.name) ? 8 : 0);
        if (s > bs) { bs = s; best = v; } });
      return best;
    },
    /* Sofia's recordings: { text: [file, length ms, [start of each sound ms ..., end]] } */
    key: t => t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').replace(/ +/g, ' ').trim(),
    rec(text, langId) { const R = (LA.recorded || {})[langId]; const r = R && R[V.key(text)]; return r ? { file: 'voices/' + langId + '/' + r[0] + '.m4a', ms: r[1], marks: r[2] } : null; },
    ready(text, langId, quiet) { const r = V.rec(text, langId); if (!quiet) ahead(text, langId); if (r && !got[r.file]) keep(r.file); if (r && !got[r.file]) got[r.file] = fetch(r.file).then(a => { if (!a.ok) throw 0; return a.blob(); }).then(b => URL.createObjectURL(b)).catch(() => { delete got[r.file]; return r.file; }); return r; },
    /* Lines made on this device from her recordings: very slow ones, and new lines joined from words she recorded. Free, and kept after the first time. */
    find: (langId, t) => { const r = V.rec(t, langId); return r && { file: r.file, marks: r.marks }; },
    // the pieces of a line, or null if one of its words was never recorded
    pieces(text, langId, an, tl) { const w = V.rec(text, langId); if (w && w.marks.length === tl.segs.length + 1) return [{ rec: w, segs: tl.segs, i: 0, j: an.words.length, whole: 1 }]; return LA.stretch && AC ? LA.stretch.plan(an, tl, t => V.find(langId, t)) : null; },
    make(text, langId, an, tl, slow) {
      const key = langId + '|' + V.key(text) + '|' + /\?/.test(text) + '|' + slow; if (made.has(key)) { const m = made.get(key); made.delete(key); made.set(key, m); return m; }
      const pl = V.pieces(text, langId, an, tl); if (!pl) return null;
      // slow versions made ahead of time with the best stretcher: only played here
      const sm = pl[0].whole && ((LA.recordedSlow || {})[langId] || {})[V.key(text)], sk = [2.5, 5, 7.5].indexOf(slow);
      if (sm && sk >= 0 && sm[sk].length === tl.segs.length + 1) { const f = pl[0].rec.file.replace(/([^/]+)\.m4a$/, 'slow/$1-' + (sk + 1) + '.m4a'), m = fetch(f).then(a => { if (!a.ok) throw 0; return a.blob(); }).then(b => plain(b).then(x => new Blob([LA.stretch.wav(LA.stretch.live(x, SR, key), SR)], { type: 'audio/wav' })).catch(() => b).then(b => ({ url: URL.createObjectURL(b), marks: sm[sk] }))); made.set(key, m); m.catch(() => { made.delete(key); delete LA.recordedSlow[langId][V.key(text)]; }); return m; }
      const m = Promise.all(pl.map(async p => { if (p.gap) return; p.x = await sound(p.rec.file); p.at = p.segs.map((s, i) => ({ p: s.p, a: Math.round(p.rec.marks[i] * SR / 1000), b: Math.round(p.rec.marks[i + 1] * SR / 1000) })); })).then(() => {
        const job = pl[0].whole ? { make: [[{ x: pl[0].x, segs: pl[0].at }], SR, { slow }] } : { line: [pl, tl, an, SR, slow, /\?/.test(text) && !/(^|[¿ ])(qu[eé]|qui[eé]n|c[oó]mo|cu[aá]|d[oó]nde|ad[oó]nde)/i.test(text)] };
        const here = () => { const r = job.line ? LA.stretch.line(...job.line) : LA.stretch.make(...job.make); return { wav: LA.stretch.wav(slow > 1.2 ? LA.stretch.live(r.y, SR, key) : r.y, SR), marks: r.marks }; };
        if (slow > 1.2) job.live = key; return aside(job).catch(here).then(r => ({ url: URL.createObjectURL(new Blob([r.wav], { type: 'audio/wav' })), marks: r.marks })); });
      made.set(key, m); m.catch(() => made.delete(key)); if (made.size > 40) { const [k, old] = made.entries().next().value; made.delete(k); old.then(o => URL.revokeObjectURL(o.url)).catch(() => {}); } return m;
    },
    // her voice for these words as plain sound with the start of every sound, for dragging along the letters (js/scrub.js); null if she never recorded one of them
    source(text, langId, an, tl) { const pl = V.pieces(text, langId, an, tl); if (!pl) return null; if (pl[0].whole) return sound(pl[0].rec.file).then(x => ({ x, marks: pl[0].rec.marks })); const m = V.make(text, langId, an, tl, 1.09); return m && m.then(r => fetch(r.url).then(a => a.blob()).then(plain).then(x => ({ x, marks: r.marks }))); },
    // "musica" typed without its accent: use the word she knows, if there is only one it can be
    fix(text, langId) { const R = (LA.recorded || {})[langId]; if (!R) return text; if (!V.bare) { V.bare = {}; for (const k in R) if (!k.includes(' ')) { const b = LA.strip(k); V.bare[b] = b in V.bare ? '' : k; } } return text.replace(/\p{L}+/gu, w => { const l = w.toLowerCase(), k = R[l] ? '' : V.bare[LA.strip(l)]; return !k || k.length !== w.length ? w : [...k].map((c, i) => w[i] === w[i].toLowerCase() ? c : c.toUpperCase()).join(''); }); },
    async sayRec(r, o) { // resolves like say(); o.start(true) at the moment sound begins, o.at(ms) keeps the mouth on the sound
      const my = ++token; if (S) S.cancel(); const url = r.url || await (got[r.file] || r.file); await fading; if (my !== token) return { spoken: false, cancelled: true };
      return new Promise(res => { let on = 0, done = 0, again = 0; const fin = x => { if (done) return; done = 1; clearTimeout(wd); A.onplaying = A.onended = A.onerror = A.ontimeupdate = A.onpause = null; res(Object.assign({ cancelled: my !== token }, x)); }; stopRec = () => { fin({ spoken: !!on }); fadeOut(); };
        // "playing" comes before anything is heard (up to half a second with wireless headphones), so the lips wait until the player's own clock moves
        A.onplaying = () => { if (on) return; on = 1; const t0 = performance.now(), go = () => { if (done) return; const c = A.currentTime; if (c > 0 || performance.now() - t0 > 700) o.start(true, c * 1000); else setTimeout(go, 6); }; go(); };
        A.onpause = () => { if (on && !A.ended && !(A.currentTime >= A.duration - .05)) { V.talked = performance.now(); fin({ spoken: true, cut: true }); } }; // a call came in
        A.ontimeupdate = () => { if (on && !A.paused && A.currentTime > 0) o.at(A.currentTime * 1000); }; A.onended = () => { V.talked = performance.now(); fin({ spoken: true }); };
        const bad = () => { if (on || done || my !== token) return; if (!again) { again = 1; A.load(); A.playbackRate = o.rate; const q = A.play(); if (q) q.catch(bad); return; } fin({ spoken: false, failed: true }); }; A.onerror = bad; const wd = setTimeout(() => { if (!on) { again = 1; A.pause(); bad(); } }, 4000);
        A.src = url; A.muted = V.muted; A.preservesPitch = A.webkitPreservesPitch = true; A.defaultPlaybackRate = A.playbackRate = o.rate; const q = A.play(); if (q) q.catch(bad); });
    },
    talked: -1e9, // when a voice last made sound
    stop() { token++; if (stopRec) { if (!A.paused) V.talked = performance.now(); stopRec(); stopRec = null; } if (S) { if (S.speaking || S.pending) V.talked = performance.now(); S.cancel(); } },
    // resolves when finished; {spoken:false} if this device has no voice for the language
    say(text, langId, o = {}) {
      const my = ++token, v = V.pick(langId); if (S) S.cancel();
      return new Promise(res => {
        if (!S || !v) { o.start && o.start(false); return res({ spoken: false }); }
        const u = new SpeechSynthesisUtterance(text); V._u = u; // keep a reference: some browsers drop it mid-sentence
        u.voice = v; u.lang = v.lang; u.rate = o.rate || 1; u.pitch = o.pitch || 1; u.volume = V.muted ? 0 : (o.volume || 1);
        let started = 0, done = false; const fin = r => { if (!done) { done = true; clearTimeout(wd); res(r); } };
        u.onstart = () => { if (my === token) { started = performance.now(); o.start && o.start(true); } };
        u.onboundary = e => { if (my === token && e.name !== 'sentence') o.word && o.word(e.charIndex); };
        u.onend = () => { V.talked = performance.now(); if (!started && !done) { if (my === token && o.start) o.start(false, 'skipped'); return fin({ spoken: false, cancelled: my !== token }); } fin({ spoken: true, ms: started ? performance.now() - started : 0, cancelled: my !== token }); };
        u.onerror = e => { if (!started && !done && my === token) o.start && o.start(false, e.error); fin({ spoken: false, cancelled: my !== token, error: e.error }); };
        const wd = setTimeout(() => { if (!started && !done) { if (my === token) { S.cancel(); o.start && o.start(false); } fin({ spoken: false, error: 'silent', cancelled: my !== token }); } }, 4000);
        setTimeout(() => S.speak(u), 30);
      });
    }
  };
})();
