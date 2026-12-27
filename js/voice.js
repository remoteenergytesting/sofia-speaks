/* VOICE: Sofia's own recordings (voices/es) for the lesson words and common words; for anything else the device's own built-in voices. Voices that live on the device come first, so text is not sent away. */
(function () {
  const LA = window.LA, S = window.speechSynthesis; let voices = [], token = 0;
  const load = () => { voices = S ? S.getVoices() : []; if (voices.length && LA.onvoices) LA.onvoices(); };
  if (S) { load(); S.addEventListener && S.addEventListener('voiceschanged', load); }
  const MALE = /\b(reed|rocko|eddy|grandpa|diego|jorge|juan|carlos|luca|cosimo|raul|pablo|alvaro|álvaro|david|mark|guy|fred|daniel|aaron|male)\b/i, NOVEL = /\b(grandma|flo|sandy|shelley|bells|bubbles|zarvox)\b/i;
  const A = new Audio(), got = {}; let stopRec = null; A.preload = 'auto';
  // phones only let a page play sound after a touch: the first touch opens this one player for good
  const open1 = () => { removeEventListener('pointerdown', open1, true); if (!A.src) { A.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; const p = A.play(); if (p) p.catch(() => {}); } }; addEventListener('pointerdown', open1, true);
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
    ready(text, langId) { const r = V.rec(text, langId); if (r && !got[r.file]) got[r.file] = fetch(r.file).then(a => { if (!a.ok) throw 0; return a.blob(); }).then(b => URL.createObjectURL(b)).catch(() => { delete got[r.file]; return r.file; }); return r; },
    async sayRec(r, o) { // resolves like say(); o.start(true) at the moment sound begins, o.at(ms) keeps the mouth on the sound
      const my = ++token; if (S) S.cancel(); const url = await (got[r.file] || r.file); if (my !== token) return { spoken: false, cancelled: true };
      return new Promise(res => { let on = 0, done = 0; const fin = x => { if (done) return; done = 1; clearTimeout(wd); A.onplaying = A.onended = A.onerror = A.ontimeupdate = null; res(Object.assign({ cancelled: my !== token }, x)); }; stopRec = () => { A.pause(); fin({ spoken: !!on }); };
        A.onplaying = () => { if (!on) { on = 1; o.start(true); } }; A.ontimeupdate = () => { if (on && !A.paused) o.at(A.currentTime * 1000); }; A.onended = () => { V.talked = performance.now(); fin({ spoken: true }); };
        const bad = () => { if (!on) fin({ spoken: false, failed: true }); }; A.onerror = bad; const wd = setTimeout(() => { if (!on) { A.pause(); bad(); } }, 4000);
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
