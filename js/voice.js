/* VOICE: the device's own built-in voices. Voices that live on the device come first, so text is not sent away. */
(function () {
  const LA = window.LA, S = window.speechSynthesis; let voices = [], token = 0;
  const load = () => { voices = S ? S.getVoices() : []; if (voices.length && LA.onvoices) LA.onvoices(); };
  if (S) { load(); S.addEventListener && S.addEventListener('voiceschanged', load); }
  const MALE = /\b(reed|rocko|eddy|grandpa|diego|jorge|juan|carlos|luca|cosimo|raul|pablo|alvaro|álvaro|david|mark|guy|fred|daniel|aaron|male)\b/i, NOVEL = /\b(grandma|flo|sandy|shelley|bells|bubbles|zarvox)\b/i;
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
    talked: -1e9, // when a voice last made sound
    stop() { token++; if (S) { if (S.speaking || S.pending) V.talked = performance.now(); S.cancel(); } },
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
