/* LISTEN: the browser's own speech recognition, and a private recorder. The mic only opens inside hear() and record(),
   and both are only called from a button press. */
(function () {
  const LA = window.LA, SR = window.SpeechRecognition || window.webkitSpeechRecognition, ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const who = /Edg\//.test(ua) ? ['Edge','Microsoft'] : ios || (/Safari\//.test(ua) && !/Chrome|Chromium|Android/.test(ua)) ? ['Safari','Apple'] : /Chrome\//.test(ua) ? ['Chrome','Google'] : ['your browser','the browser maker'];
  const ERR = { 'not-allowed':'The microphone is blocked. Allow it in the browser\'s address bar, then try again.', 'service-not-allowed':'Speech recognition is turned off on this device. On Apple devices, turn on Dictation in Settings.', aborted:'The phone or browser closed the microphone before I could listen. Close other apps that use the microphone, then try again, or use "Record and compare".', 'no-speech':'I did not hear anything. Get a little closer and try again.', network:'The listening service cannot be reached. Check the internet, or use "Record and compare".', 'audio-capture':'I cannot find a microphone.', 'language-not-supported':'This browser cannot listen in this language. Use "Record and compare".' };
  let cur = null, gen = 0;
  const nap = ms => new Promise(r => setTimeout(r, ms)), apple = who[1] === 'Apple';
  // only when tried from the home phone server: tells that server what happened and when. Never what was said.
  const trace = (() => { let t0 = 0, last = 0; return (n, first) => { if (location.port !== '8443') return; if (first) { n += '-gap' + Math.round((performance.now() - last) / 100) / 10; t0 = performance.now(); } last = performance.now(); new Image().src = 'trace/' + encodeURIComponent(n) + '/' + Math.round(performance.now() - t0); }; })();
  /* iPhone Safari (iOS 27, WebKit bug 321436): when a listening session is cut off, every later one is deaf. Seen on a real phone.
     So on Apple a session is never cut: the app takes the answer (or lets go) at once, and the session closes by itself a moment later = "tail". */
  let wasCut = false, quickIsFine = false, tail = null, live = null;   // live = the open session; if nothing was said in it yet, the next try simply goes on using it
  function once(lang, o) {
    return new Promise(res => {
      const r = new SR(); let last = [], err = null, t, quiet, open = false, by = '', told = false, over, quick = false, fast = false, dirty = false, ended = false, cutting = false; const t0 = performance.now();
      const mine = new Promise(z => over = z); if (apple) tail = mine;
      const tell = () => { if (told) return; told = true; clearTimeout(quiet); if (cur === me) cur = null;
        if (last.length && by !== 'tap' && by !== 'drop') return res({ alts: last });
        const e = err === 'aborted' && (open || by) || !err ? 'no-speech' : err;   // Safari says "aborted" when it is stopped before it heard a word
        res({ alts: [], error: e, stopped: by === 'tap' || by === 'drop', early: err === 'aborted' && !open && !by, fast: fast && !last.length, message: e === 'no-speech' && fast ? STUCK : ERR[e] || 'Listening stopped (' + e + '). Try again.' }); };
      const end = () => { if (ended) return; ended = true; if (live === me) live = null; clearTimeout(t); trace('end-' + (by || 'itself') + '-' + (err || 'ok') + (last.length ? '-heard' : '-nothing')); if (tail === mine) tail = null; over(); tell(); };
      const cut = () => { if (ended || cutting) return; cutting = true; wasCut = true; trace('cut'); try { r.stop(); } catch (e) {} setTimeout(() => { if (ended) return; try { r.abort(); } catch (e) {} end(); }, 3000); };
      const me = cur = { lang, finish(why) { if (told || by) return; by = why; trace('take-' + why); if (apple) { tell(); limit(last.length ? 10000 : 25000); } else cut(); }, drop() { if (apple) return me.finish('drop'); by = 'drop'; try { r.abort(); } catch (e) {} end(); },
        can: l => l === lang && open && told && !fast && !dirty && !last.length && !ended && !cutting,
        again(o2) { trace('again'); return new Promise(z => { res = z; o = o2; told = false; by = ''; err = null; cur = me; o.open && o.open(); limit(Math.max(12000, o.max || 0)); }); } };
      live = me;
      const limit = ms => { clearTimeout(t); t = setTimeout(() => { if (told) return cut(); if (!apple) return me.finish('time'); by = 'time'; tell(); cut(); }, ms); };
      r.lang = lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 5; if (o.local && 'processLocally' in r) r.processLocally = true;
      // the clock only runs once the mic is really open, so permission questions cannot use up the time
      r.onstart = r.onaudiostart = e => { trace(e.type); if (told) return; if (!open) { open = true; quick = performance.now() - t0 < 220; fast = apple && quick && wasCut && !quickIsFine; if (fast) { by = 'deaf'; tell(); return cut(); } o.open && o.open(); } limit(Math.max(apple ? 12000 : 8000, o.max || 12000)); };
      r.onresult = e => { dirty = true; if (told) return; const alts = []; for (let k = 0; k < 5; k++) { let s = ''; for (const x of e.results) s += (x[Math.min(k, x.length - 1)].transcript || '') + ' '; s = s.trim(); if (s && !alts.includes(s)) alts.push(s); } if (alts.length) { last = alts; if (quick) quickIsFine = true; else wasCut = false; } o.live && o.live(alts[0] || '');
        clearTimeout(quiet); if (apple && alts.length) quiet = setTimeout(() => me.finish('heard'), o.enough && o.enough(alts[0]) ? 150 : 1800); };
      r.onerror = e => { err = e.error; trace('error-' + e.error + '-' + (e.message || '').slice(0, 60)); }; r.onspeechend = () => { trace('speechend'); if (!apple) me.finish('quiet'); };
      r.onend = end; limit(60000); trace('begin', true);
      try { r.start(); } catch (e) { err = 'start'; by = 'start'; end(); }
    });
  }
  const STUCK = 'The iPhone microphone is stuck. Try once more. If it stays stuck, close Safari completely (swipe it away), then open this page again.';
  // a silent breath of voice: the sound system must switch to "talking" and back, or the next session is deaf. Nothing is heard.
  const breath = () => new Promise(res => { const S = window.speechSynthesis, U = window.SpeechSynthesisUtterance; if (!S || !U) return res(); const u = new U('a'); u.volume = 0; u.rate = 2; const v = LA.voice.pick && LA.voice.pick('en'); if (v) { u.voice = v; u.lang = v.lang; } LA.listen._u = u; const z = setTimeout(res, 1500); u.onend = u.onerror = () => { clearTimeout(z); res(); }; S.speak(u); });
  LA.listen = {
    supported: !!SR, selfEnds: apple, get tail() { return tail; }, get idleOpen() { return !!(live && live.can(live.lang)); }, browser: who[0], company: who[1],
    async local(lang) { try { return SR && SR.available ? await SR.available({ langs: [lang], processLocally: true }) : 'unavailable'; } catch (e) { return 'unavailable'; } },
    async install(lang) { try { return await SR.install({ langs: [lang], processLocally: true }); } catch (e) { return false; } },
    stop() { gen++; cur && cur.finish('tap'); }, cancel() { gen++; cur && cur.drop(); cur = null; },
    async hear(lang, o = {}) {
      const S = window.speechSynthesis, V = LA.voice, g = gen, off = () => g !== gen && { alts: [], error: 'no-speech', stopped: true, message: 'Stopped.' };
      if (tail && live && live.can(lang)) return live.again(o);
      if (tail) { await tail; if (off()) return off(); }
      if (V) { if (S && (S.speaking || S.pending)) V.stop(); const wait = (apple ? 300 : 150) - (performance.now() - V.talked); if (wait > 0) await nap(wait); if (off()) return off(); }
      if (apple) { trace('breath', true); await breath(); if (off()) return off(); }
      let r = await once(lang, o);
      if (r.early && !off()) { await nap(800); r = await once(lang, o); }   // cut off before the mic was even open: one more try, by itself
      // after a cut, opened far too quickly = deaf (seen on a real phone: about 0.1 s, a good one takes 0.3 s). Nobody has been told to speak yet, so wake it up quietly
      for (let i = 0; i < 4 && r.fast && !off(); i++) { o.waking && o.waking(); if (tail) await tail; await nap(700 + i * 700); if (off()) return off(); await breath(); if (off()) return off(); r = await once(lang, o); }
      return r;
    },
    canRecord: !!(navigator.mediaDevices && window.MediaRecorder),
    async record() { // returns {stop(): Promise<url>}
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const m = new MediaRecorder(st), parts = [];
      m.ondataavailable = e => parts.push(e.data);
      const done = new Promise(r => m.onstop = () => { st.getTracks().forEach(t => t.stop()); r(URL.createObjectURL(new Blob(parts, { type: m.mimeType }))); });
      m.start(); return { stop() { if (m.state !== 'inactive') m.stop(); return done; } };
    }
  };
  /* Inside the iPhone app: Apple's own listening, through the app (iphone/App/Ear.swift), because the browser's is unreliable there. */
  const H = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.ear;
  if (H) {
    let now = null, shut = null, g = 0;
    window.earSays = (k, x) => now && now[k] && now[k](x);
    const N = LA.listen, say = t => H.postMessage(t);
    LA.listen = {
      supported: true, selfEnds: false, get tail() { return shut; }, idleOpen: false, browser: 'the iPhone', company: 'Apple', canRecord: N.canRecord, record: N.record,
      async local() { return 'unavailable'; }, async install() { return false; },
      stop() { g++; now && now.done('tap'); }, cancel() { g++; now && now.done('tap'); },
      async hear(lang, o = {}) {
        const me = ++g, V = LA.voice; if (V && V.stop) V.stop(); if (shut) await shut; if (me !== g) return { alts: [], error: 'no-speech', stopped: true, message: 'Stopped.' };
        return new Promise(res => {
          let last = [], quiet, t, told = false, free; shut = new Promise(z => free = z); const mine = shut, gone = () => { clearTimeout(t); if (now === me2) now = null; if (shut === mine) shut = null; free(); };
          const tell = (why, message) => { if (told) return; told = true; clearTimeout(quiet); clearTimeout(t); t = setTimeout(gone, 3000);
            if (last.length && why !== 'tap') res({ alts: last }); else res({ alts: [], error: message ? 'not-allowed' : 'no-speech', stopped: why === 'tap', message: message || ERR['no-speech'] }); };
          const me2 = now = {
            open() { o.open && o.open(); clearTimeout(t); t = setTimeout(() => me2.done('time'), Math.max(8000, o.max || 12000)); },
            words(x) { if (told || !x.length) return; last = x; o.live && o.live(x[0]); clearTimeout(quiet); quiet = setTimeout(() => me2.done('heard'), o.enough && o.enough(x[0]) ? 150 : 1500); },
            end() { tell('end'); gone(); }, fail(x) { tell('fail', x[0]); gone(); },
            done(why) { if (told) return; tell(why); say('off'); } };
          t = setTimeout(() => me2.done('time'), 60000); say('on ' + lang);   // the clock starts when the microphone is really open
        });
      }
    };
  }
})();
