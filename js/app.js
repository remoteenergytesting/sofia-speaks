/* APP: the screen. */
(function () {
  const LA = window.LA, $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('sofia.' + k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('sofia.' + k, JSON.stringify(v)); } catch (e) {} } };
  const Q = new URLSearchParams(location.search); LA.voice.muted = Q.has('mute');
  const langs = Object.values(LA.languages).filter(l => l.id === 'es'); // one language first, done well. Italian is kept in its file, just not offered
  const st = { lang: store.get('lang', 'es'), tab: 'lessons', lesson: 0, i: 0, view: 'person', speed: 1, edit: false, all: '', own: [], ownI: 0, ownMode: store.get('ownMode', 'line'), target: 'word' };
  if (!langs.some(l => l.id === st.lang)) st.lang = 'es';
  let face = LA.Face($('person')), inside = LA.Mouth($('inside'));
  // the realistic Sofia takes over once her pictures are in; the drawn one stays if this device cannot show her
  if (Q.get('look') !== 'drawn') { try { const box = document.createElement('div'); box.style.height = '100%'; const ph = LA.PhotoFace(box); if (ph) ph.ready.then(() => { const old = [...$('person').childNodes]; $('person').replaceChildren(box); try { ph.render(); } catch (e) { $('person').replaceChildren(...old); throw e; } $('stage').classList.add('photo'); $('views').classList.add('photo'); face = ph; ph.close(st.view === 'lips' || st.view === 'both', true); if (cur) show(cur, cur.t ?? -400); }).catch(() => {}); } catch (e) { console.warn('drawn face used:', e.message); } }
  const L = () => LA.languages[st.lang];
  const items = () => st.tab === 'own' ? st.own : L().lessons[st.lesson].items;
  const idx = () => st.tab === 'own' ? st.ownI : st.i;
  const item = () => items()[idx()];

  /* ---------- playing: one clock drives both views ---------- */
  let cur = null, clock = null, run = 0; // cur = {an, tl, K, text, lang}
  function load(text, lang) { const an = LA.analyse(text, lang), tl = LA.timeline(an); return { an, tl, K: LA.keyframes(tl), text, lang }; }
  // no sudden jumps: when the clock changes, a word starts early or a sound is tapped, the mouth travels there
  let glide = null, shown = null, from = null; const far = (a, b) => ['jaw', 'open', 'round', 'spread', 'tuck', 'press', 'tl', 'rr', 'th'].some(k => Math.abs(a[k] - b[k]) > .06) || a.tongue.some((q, i) => Math.abs(q[1] - b.tongue[i][1]) > 3);
  const travel = (pose, key, ms) => { const n = performance.now(); if (key !== from) { glide = shown && far(shown, pose) ? { a: shown, t0: n, ms } : null; from = key; } if (glide) { const u = (n - glide.t0) / glide.ms; if (u >= 1) glide = null; else pose = LA.mix(glide.a, pose, LA.smooth(0, 1, u)); } return shown = pose; };
  // a word begins from wherever her mouth is right now: straight into the first sound, never back to the closed resting mouth first
  let lead = null; const into = (raw, t) => { if (lead.t0 === null) lead.t0 = t; const u = Math.max(0, Math.min(1, (t - lead.t0) / Math.max(1, lead.end - lead.t0))); if (u >= 1) { lead = null; return raw; } return LA.mix(lead.a, LA.mix(lead.to, raw, LA.smooth(.6, 1, u)), LA.smooth(0, 1, u)); };
  const cue = LA.Cue();
  const soft = LA.soft;
  function show(c, t, shut) {
    c = c || cur; if (!c) return; c.t = t;
    const s = LA.segAt(c.tl, t), seg = c.tl.segs[s], raw = clock && clock.c === c && clock.near ? soft(c.K, clock.near, clock.f) : LA.poseAt((clock && clock.K) || c.K, t), pose = travel(shut ? LA.mix(raw, LA.pose('_'), shut) : lead && lead.run === run && clock && clock.c === c ? into(raw, t) : raw, clock || 'still' + c.held, clock ? 130 : 240);
    face.set(pose, c.lang !== 'en' && clock && clock.c === c ? LA.prosody(c.tl, t) : null);
    if (c.lang !== 'en') { inside.set(pose, seg && !(c === clock?.c && clock.shut > .15) ? { id: seg.p, still: !clock } : null, performance.now()); if (c === cur) mark(s, t); }
    const say = c.lang !== 'en' && seg && st.view !== 'inside' && st.view !== 'both' ? cue(seg.p, performance.now(), !clock) : ''; $('cue').classList.toggle('on', !!say); if (say) $('cue').textContent = say;
  }
  let lastMark = -2, sliding = false;
  function mark(s, t) {
    if (!sliding) $('scrub').value = Math.round(1000 * Math.max(0, Math.min(1, t / cur.tl.total)));
    if (s === lastMark) return; lastMark = s;
    const seg = cur.tl.segs[s];
    $('sounds').querySelectorAll('button').forEach(b => { const on = +b.dataset.i === s; b.classList.toggle('on', on); if (on && $('sounds').scrollHeight > $('sounds').clientHeight + 4) b.scrollIntoView({ block: 'nearest' }); });
    document.querySelectorAll('[data-w]').forEach(e => e.classList.toggle('on', !!seg && seg.p !== '_' && e.dataset.t === cur.text && +e.dataset.w === seg.w && (e.dataset.s === undefined || +e.dataset.s === seg.s)));
    const P = seg && LA.PHONES[seg.p];
    $('soundInfo').innerHTML = P && P.like ? `<b>${esc(letters(seg))}</b> sounds like ${esc(P.like)}. ${esc(P.tip)}` : 'Drag your finger along the letters: she speaks as you go. Tap one to see and hear it.';
  }
  const SH = { 'tʃ':'ch','dʒ':'j','ʃ':'sh','ɲ':'ny','ʎ':'ly','ʝ':'y','x':'h','β':'b','ð':'d','ɣ':'g','ɾ':'r','r':'rr','ŋ':'n','n̪':'n','ɱ':'m','kʲ':'k','gʲ':'g','j':'y','ɛ':'eh','ɔ':'aw','a':'ah','e':'eh','i':'ee','o':'oh','u':'oo' };
  const letters = seg => SH[seg.p] || seg.p;
  function setCur(text) {
    if (cur && cur.text === text && cur.lang === st.lang) return cur;
    cur = load(text, st.lang); lastMark = -2; let w = -2;
    // blocks of one word touch; there is only space between the words
    const by = []; cur.tl.segs.forEach((s, i) => { if (s.p === '_' || (s.x && s.x.gem)) return; if (s.w !== w) { by.push(''); w = s.w; } by[by.length - 1] += `<button data-i="${i}" title="${esc(LA.PHONES[s.p].like || '')}">${esc(letters(s))}${s.x && s.x.gem1 ? '·' : ''}</button>`; });
    $('sounds').innerHTML = by.map(b => `<span>${b}</span>`).join(''); const n = cur.tl.segs.length; $('sounds').className = n > 52 ? 'xs' : n > 30 ? 's' : n > 14 ? 'm' : '';
    if (!st.edit) { $('ownText').value = text; how(cur.an, text); }
    LA.voice.ready(text, st.lang); if (open === 'moves') dragReady(); show(cur, -400); return cur;
  }
  // the line above the box: how to say it (and what it means, if the lessons know)
  function how(an, text) { const it = !st.edit && item(); $('how').firstChild.textContent = an.words.map(w => w.respell).join('  ').replace(/-/g, '\u2011'); $('how').lastChild.textContent = it && it.w === text && it.en ? it.en : ''; $('how').classList.toggle('long', $('how').textContent.length > 44); fit(); }
  const quiet = () => { run++; clock = null; LA.voice.stop(); LA.scrub.stop(); };
  let loop = 0; const loopShow = () => { if (st.tab === 'own') $('hear').textContent = loop ? 'Stop' : 'Repeat'; $('hear').classList.toggle('going', !!loop); };
  function halt() { const was = clock; loop = 0; loopShow(); quiet(); if (was && was.c === cur) { cur.held = undefined; show(cur, -400); } }
  // my words: she says the line again and again, with hardly a breath between (under half a second), until Next, Back or Stop
  async function repeat() { halt(); const it = item(), my = loop = performance.now(); if (!it) return; loopShow(); bubble(st.own.length > 1 ? 'Repeats until you press Next.' : 'Repeats until you press Stop.');
    for (let n = 0; loop === my && await play(it.w, st.lang, { again: n++ > 0, loop: true }) && loop === my;) await new Promise(z => setTimeout(z, 50)); if (loop === my) { loop = 0; loopShow(); } }
  const slowBy = v => v > .9 ? 1 : v > .3 ? 2.5 : v > .15 ? 5 : 7.5; // Slow is what "Slowest" was before; Slower takes 2 times as long as that, Slowest 3 times
  const calKey = (lang, rate, n) => { const v = LA.voice.pick(lang); return 'cal3.' + (v ? v.name : 'none') + '.' + rate + (n < 2 ? '.one' : ''); };
  // say something and move the mouth with it. Resolves true if it ran to the end.
  async function play(text, lang, o = {}) {
    const mouth = shown, ready = o.again ? 200 : 330; quiet(); const me = run; if (LA.listen.tail) { await Promise.race([LA.listen.tail, new Promise(z => setTimeout(z, LA.listen.idleOpen ? 300 : 3000))]); if (me !== run) return false; } // the microphone is still closing
    const c = lang === 'en' ? load(text, 'en') : setCur(text); lastMark = -2;
    { const q = c.tl.segs[0], end = q ? q.t0 + Math.min(40, (q.t1 - q.t0) / 2) : 0; lead = q && mouth && far(mouth, LA.pose('_')) ? { run: me, a: mouth, to: LA.poseAt(c.K, end), t0: null, end } : null; }
    const speed = o.speed || (lang === 'en' ? 1 : st.speed);
    const short = lang !== 'en' && c.an.words.length <= 3;
    // small timing errors are walked off bit by bit (want -> at), so the mouth never hops
    const S = c.tl.segs, slow = slowBy(speed); LA.beat = 40 * Math.min(4, slow); const own = lang !== 'en' && LA.voice.ready(text, lang), pl = lang !== 'en' && LA.voice.pieces(text, lang, c.an, c.tl); let rec = null, rate = 1;
    if (pl) { if (pl[0].whole && slow === 1) { rec = own; rate = 1; /* as recorded: the browser's own slowing made short words rough */ }
      else { try { rec = await LA.voice.make(text, lang, c.an, c.tl, slow === 1 ? 1.09 : slow); } catch (e) { if (pl[0].whole) { rec = own; rate = 1 / Math.min(4, slow); } } if (me !== run) return false; } }
    const marks = rec && rec.marks;
    if (rec && marks.length === S.length + 1) { // her own voice: every mouth shape sits on the moment its sound is heard
      const curve = LA.way(marks, c.tl); let at = 0, want = 0;
      const p0 = performance.now(); clock = { c, pos: n => Math.min(curve(0), n - p0 - ready + Math.min(0, curve(0))) }; await new Promise(z => setTimeout(z, ready)); if (me !== run) return false;
      const r = await LA.voice.sayRec(rec, { rate, start: (_, ms = 0) => { if (me === run) { at = want = performance.now() - ms / rate; let ln = performance.now(); clock = { c, pos: n => { const g = Math.max(0, Math.min(50, n - ln)); ln = Math.max(ln, n); at += Math.max(-.12 * g, Math.min(.12 * g, want - at)); return curve((n - at) * rate); }, near: ms => curve((performance.now() - at + ms) * rate), f: LA.ease(slow), end() {} }; } }, at: ms => { const w = performance.now() - ms / rate; if (Math.abs(w - at) > 30) want = w; if (w - at > 260) at = w; } });
      if (me !== run) return false; if (r.spoken) { while (clock && me === run && !o.loop) await new Promise(z => setTimeout(z, 30)); return me === run; }
    }
    // always the whole word, never cut into pieces: a piece said alone ("ho" ... "la") is not how anybody says it
    // this device's own voice, only for words Sofia never recorded. Its timing is a good guess: how long each sound usually lasts, corrected at every word it reports
    rate = lang === 'en' ? speed : Math.max(.1, (slow === 1 ? (short ? .9 : .8) : (short ? .75 : .7) / slow));
    const N = LA.natural(c.tl, c.an), end = N[N.length - 1], NX = N.map(v => v * .8 / rate), C0 = LA.way(NX, c.tl), C = x => C0(x * .8 / rate), k = calKey(lang, rate, c.an.words.length), scale = store.get(k, .8 / rate), T0 = { at: 0 }, total = end * scale;
    let finish; const visual = new Promise(r => finish = r);
    const startClock = () => { T0.at = performance.now(); clock = { c, pos: n => C((n - T0.at) / scale), near: ms => C((performance.now() - T0.at + ms) / scale), f: LA.ease(slow), end: finish }; };
    if (short) { const p0 = performance.now(); clock = { c, pos: n => Math.min(0, n - p0 - ready) }; await new Promise(z => setTimeout(z, ready + 50)); if (me !== run) return false; } // first shape before the voice
    const r = await LA.voice.say(text, lang, { rate, start: (ok, why) => { if (me === run) { startClock(); if (!ok && !why && lang !== 'en') noVoice(); } }, word: ch => {
      if (me !== run || !clock) return; const w = c.an.words.find(w => ch >= w.start && ch < w.end); const q = w ? S.findIndex(s => s.w === c.an.words.indexOf(w)) : -1; if (q > 0) { const at = performance.now() - N[q] * scale; if (Math.abs(at - T0.at) > 25) from = null; T0.at = at; } } });
    if (me !== run) return false;
    if (r.spoken && r.ms > 150 && c.tl.total > 250) { const got = (r.ms - 270) / end; /* the voice ends with about a quarter second of silence */ if (got > .3 && got < 12) store.set(k, +(scale * .5 + got * .5).toFixed(3)); clock = null; show(c, c.tl.total + 420); }
    else if (clock) await Promise.race([visual, new Promise(z => setTimeout(z, total + 400))]);
    return me === run;
  }
  let beatOn = null; const mood = (m, ms) => face.mood && face.mood(m, ms);
  function frame(n) {
    requestAnimationFrame(frame);
    if (clock) { const c = clock, t = c.pos(n); if (t > c.c.tl.total + 200) { clock = null; show(c.c, c.c.tl.total + 420); c.end && c.end(); } else { c.tick && c.tick(t); show(c.c, t, c.shut); } }
    else if (LA.scrub.on && cur) show(cur, tlAt(LA.scrub.at()));
    else if (glide && cur) show(cur, cur.t);
    else if (cur && cur.held !== undefined && (st.view === 'inside' || st.view === 'both')) { const s = cur.tl.segs[cur.held]; inside.set(LA.poseAt(cur.K, cur.t), { id: s.p, still: true }, n); }
    if (clock && face.beat) { const c = clock.c, s = c.tl.segs[LA.segAt(c.tl, clock.pos(n))], v = s && s.p !== '_' && LA.PHONES[s.p].type === 'vowel' && c.an.words[s.w].syls[s.s].stress ? s : null; if (v && v !== beatOn) face.beat(n); beatOn = v; } // brows, nod or eyes go with the strong syllable
    face.idle(n, !!clock); if (inside.tick) inside.tick(n);
  }
  function hold(i) { halt(); const s = cur.tl.segs[i]; if (!s) return; cur.held = i; show(cur, s.mid); }
  // dragging along the letters or the slider: her voice and her mouth go with the finger. The times in her recording and in the mouth's plan are matched sound by sound
  let dragOf = null, dragMarks = null; function dragReady() { if (!cur || dragOf === cur) return; const c = dragOf = cur, p = LA.voice.source(c.text, c.lang, c.an, c.tl); dragMarks = null; LA.scrub.load(p && p.then(r => { if (dragOf === c && r.marks.length === c.tl.segs.length + 1) dragMarks = r.marks; else throw 0; return r; })); }
  const tie = (v, A, B) => { let i = 0; while (i < A.length - 2 && v > A[i + 1]) i++; const u = Math.max(0, Math.min(1, (v - A[i]) / Math.max(1e-6, A[i + 1] - A[i]))); return B[i] + (B[i + 1] - B[i]) * u; };
  const tlMarks = () => { const S = cur.tl.segs; return cur.cuts || (cur.cuts = [...S.map(s => s.t0), S[S.length - 1].t1]); }, recAt = t => dragMarks ? tie(t, tlMarks(), dragMarks) : t, tlAt = ms => dragMarks ? tie(ms, dragMarks, tlMarks()) : ms;
  function dragTo(t, first) { if (!LA.scrub.on) { halt(); LA.listen.cancel(); dragReady(); cur.held = undefined; LA.scrub.start(recAt(first ?? t)); } LA.scrub.move(recAt(t)); }
  LA.scrub.end = () => { if (!cur || clock) return; const i = LA.segAt(cur.tl, Math.max(0, Math.min(cur.tl.total - 1, cur.t))); if (i >= 0) cur.held = i; };
  function noVoice() { bubble(`This device has no ${L().name} voice, so I can only show the movement. You can add one in the device's voice settings.`); }

  /* ---------- the lesson ---------- */
  const bubble = t => { $('bubble').textContent = t; };
  function guide(text) { bubble(text); }   // written only
  function draw() {
    $('lang').value = st.lang;
    $('tabLessons').setAttribute('aria-selected', st.tab === 'lessons'); $('tabOwn').setAttribute('aria-selected', st.tab === 'own');
    const own = st.tab === 'own', what = st.ownMode === 'word' ? 'word' : 'line'; $('lesson').hidden = own; $('change').hidden = !own || !st.own.length;
    const topics = new Map(); L().lessons.forEach((l, i) => { const g = l.group || 'Lessons'; topics.set(g, (topics.get(g) || '') + `<option value="${i}">${esc(l.name)}</option>`); });
    $('lesson').innerHTML = [...topics].map(([g, o]) => `<optgroup label="${esc(g)}">${o}</optgroup>`).join(''); $('lesson').value = st.lesson;
    const it = item(); $('result').innerHTML = ''; st.target = 'word'; editing(!it);
    ['hear','speak','next','back'].forEach(b => $(b).disabled = !it); $('pops').hidden = !it; $('next').classList.toggle('main', own); $('speak').classList.toggle('main', !own); $('hear').textContent = 'Hear it'; loopShow();
    if (!it) { $('sounds').innerHTML = ''; $('ownText').value = st.all; pop(); $('count').textContent = ''; $('next').textContent = 'Next'; bubble('Type or paste anything, then press "Practice this".'); typing(); return; }
    const last = idx() === items().length - 1; if (open === 'result') pop(); $('count').textContent = (own ? what[0].toUpperCase() + what.slice(1) + ' ' : '') + `${idx() + 1} of ${items().length}`; $('back').disabled = idx() === 0;
    $('next').textContent = last && own && items().length > 1 ? 'Start over' : 'Next'; $('next').setAttribute('aria-label', last && !own ? 'Next lesson' : last && items().length > 1 ? 'Start over' : own ? `Next ${what}` : 'Next'); $('next').disabled = items().length < 2;
    setCur(it.w); const an = cur.an, long = it.w.length > 22, guessed = an.words.some(w => w.guessed);
    $('card').innerHTML = `${it.en ? `<div class="en">${esc(it.en)}</div>` : ''}<p class="w${long ? ' long' : ''}" lang="${st.lang}">${esc(it.w)}</p>
      <div class="syl" lang="${st.lang}">${an.words.map((w, wi) => '<span>' + w.syls.map((s, si) => `<button class="${s.stress && w.syls.length > 1 ? 'st' : ''}" data-t="${esc(it.w)}" data-w="${wi}" data-s="${si}">${esc(s.text)}</button>`).join('') + '</span>').join('')}</div>
      <p class="note">${it.mean ? esc(it.mean) : own ? 'Your own text. I do not have a meaning stored for it.' : ''}${an.words.some(w => w.syls.length > 1) ? ' CAPITALS and the outlined piece are said stronger.' : ''}</p>
      ${guessed ? '<p class="note">Italian spelling does not always show which part is strong. For some of these words the marks and mouth are my best guess, so follow the voice.</p>' : ''}
      ${it.s ? `<div class="sent"><h2>In a sentence</h2><p class="s" lang="${st.lang}">${sentence(it.s)}</p><p class="en">${esc(it.sEn)}</p><p class="note">${esc(LA.analyse(it.s, st.lang).words.map(w => w.respell).join('  '))}</p><div class="row"><button id="hearS">Hear sentence</button><button id="speakS">Speak sentence</button></div></div>` : ''}
      ${story() ? `<div class="sent story"><h2>${esc(L().lessons[st.lesson].name)}</h2><p class="s" lang="${st.lang}">${items().map((x, i) => `<button data-l="${i}" class="${i === st.i ? 'on' : ''}">${esc(x.w)}</button>`).join(' ')}</p><div class="row"><button id="hearAll">Hear it all</button></div></div>` : ''}`;
    if (story()) { $('hearAll').onclick = hearAll; $('card').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { pop(); halt(); LA.listen.cancel(); st.i = +b.dataset.l; draw(); teach(); }); }
    if (it.s) { $('hearS').onclick = () => { pop(); bubble('Listen to the whole sentence.'); play(it.s, st.lang); }; $('speakS').onclick = () => speak(it.s); }
    if (open) pop(open);
  }
  const story = () => st.tab !== 'own' && !!L().lessons[st.lesson].text;
  // the whole text, line after line, until the end or until anything else is pressed
  async function hearAll() { pop(); const l = st.lesson; for (let i = 0; i < items().length; i++) { halt(); st.i = i; draw(); const it = item(); bubble(`${it.w} — ${it.en}`); if (!await play(it.w, st.lang) || st.lesson !== l || item() !== it) return; await new Promise(r => setTimeout(r, 450)); if (st.lesson !== l || item() !== it) return; } bubble('That was all of it. Now say it line by line.'); }
  function sentence(s) { const an = LA.analyse(s, st.lang); let o = '', p = 0; an.words.forEach((w, i) => { o += esc(s.slice(p, w.start)) + `<span data-t="${esc(s)}" data-w="${i}">${esc(w.text)}</span>`; p = w.end; }); return o + esc(s.slice(p)); }
  // she only says the word itself; everything else is written, not spoken
  async function teach() { const it = item(); if (!it) return; if (st.tab === 'own') return repeat(); bubble(it.en ? `${it.w} — ${it.en}` : it.w); if (await play(it.w, st.lang) && item() === it) bubble('Your turn. Press Speak, and say it after me.'); }
  function move(d) { halt(); LA.listen.cancel(); const n = items().length; if (st.tab === 'own') st.ownI = (st.ownI + d + n) % n; else if (d > 0 && st.i === n - 1) { st.lesson = (st.lesson + 1) % L().lessons.length; st.i = 0; } else st.i = (st.i + d + n) % n; draw(); teach(); }

  /* ---------- speaking and the score ---------- */
  let busy = false, rec = null;
  function askPrivacy(state) {
    const N = LA.listen, d = $('ask'); return new Promise(res => {
      d.innerHTML = `<h3>Before I listen</h3><p>To turn your voice into words, ${esc(N.browser)} may send the sound to ${esc(N.company)}. This app does not keep it.</p><p>If you would rather not, you can record yourself and compare. That stays on this device.</p>
        <div class="row"><button class="main" value="yes">OK, listen</button><button value="rec">Record and compare</button>${state === 'downloadable' ? '<button value="get">Listen on this device only (your browser downloads a language pack)</button>' : ''}</div>`;
      d.onclick = e => { const v = e.target.value; if (v) { d.close(); res(v); } }; d.oncancel = () => res('no'); d.showModal(); });
  }
  async function speak(text) {
    if (busy) return;
    pop(); halt(); const N = LA.listen; st.target = text; setCur(text);
    if (!N.supported) { bubble('This browser cannot turn speech into words. Record yourself and compare instead.'); return compareBox(text); }
    const state = await N.local(L().recog); let local = state === 'available';
    if (!local && !store.get('okSend', false)) { const a = await askPrivacy(state); if (a === 'rec') return compareBox(text); if (a === 'no') return; if (a === 'get') { bubble('Your browser is getting the language pack. This can take a minute.'); local = await N.install(L().recog); if (!local) { bubble('The pack could not be installed.'); return; } } else store.set('okSend', true); }
    busy = true; $('speak').classList.add('live'); $('speak').lastChild.textContent = 'Opening the microphone…'; bubble('Wait for "Listening", then speak.'); mood('l');
    const r = await N.hear(L().recog, { local, waking: () => bubble('Waking the microphone up. One moment.'), enough: t => { const s = LA.score(text, st.lang, [t]); return s.right === s.total; }, long: LA.analyse(text, st.lang).words.length > 1, max: 6000 + text.length * 150, open: () => { $('speak').lastChild.textContent = 'Listening… tap to stop'; bubble(`Now say: ${text}`); }, live: t => bubble(`I hear: ${t}`) });
    mood('i'); busy = false; $('speak').classList.remove('live'); $('speak').lastChild.textContent = 'Speak';
    if (st.target !== text) return;
    if (r.stopped) { bubble('Stopped. Press Speak to try again.' + (LA.listen.tail ? ' The phone closes the microphone by itself in a moment.' : '')); return; }
    if (!r.alts.length) { bubble(r.message); compareBox(text, true); return; }
    result(text, r.alts);
  }
  const HARD = ['r','ɾ','x','ʎ','ɲ','ʝ','ð','β','ɣ','ts','t','d','n̪','e','o','i','u','p','k','l'];
  function result(text, alts) {
    const s = LA.score(text, st.lang, alts), one = s.total === 1; let head, say;
    if (s.right === s.total) { head = one ? 'Understood' : `${s.right} of ${s.total} words`; say = one ? 'I understood you. Well done!' : 'I understood every word. Well done!'; }
    else if (one) { const a = s.words[0].state === 'almost'; head = a ? 'Almost' : 'Not yet'; say = a ? 'Almost. It was my second guess, not my first. Say it once more, a little clearer.' : s.words[0].heard ? 'Not yet. I heard something different. Look at the tip, and try again.' : 'I missed it. Try again.'; }
    else { head = `${s.right} of ${s.total} words`; say = s.right ? 'Good start. Look at the colored words, and try those again.' : 'I could not make those out yet. Try it word by word.'; }
    const bad = s.words.map((w, i) => Object.assign({ i }, w)).filter(w => w.state !== 'right'), an = LA.analyse(text, st.lang);
    const nm = p => SH[p] || p;
    const fixes = bad.slice(0, 3).map(w => {
      const sn = w.sounds.find(x => LA.PHONES[x.want] && LA.PHONES[x.want].tip);
      const what = w.state === 'almost' ? `<b>${esc(w.word)}</b>: close. The computer guessed it, but not first.` : w.heard ? `<b>${esc(w.word)}</b>: the computer heard “${esc(w.heard)}”.` : `<b>${esc(w.word)}</b>: the computer did not hear this word.`;
      const tip = sn ? ` The difference is in the <b>${esc(nm(sn.want))}</b> sound${sn.got ? ` (it heard “${esc(nm(sn.got))}”)` : ''}. ${esc(LA.PHONES[sn.want].tip)}` : '';
      return `<div class="fix"><p>${what}${tip}</p><div class="row"><button data-say="${esc(w.word)}">Hear it</button>${sn ? `<button data-show="${esc(w.word)}" data-p="${sn.want}">Show my mouth how</button>` : ''}<button data-try="${esc(w.word)}">Try this word</button></div></div>`; }).join('');
    let polish = '';
    if (!bad.length) { const ps = an.words.flatMap(w => w.phones.map(p => ({ p: p.p, w: w.text }))), h = HARD.map(k => ps.find(x => x.p === k)).find(Boolean); if (h) polish = `<div class="fix"><p>To polish it, check the <b>${esc(nm(h.p))}</b> sound. ${esc(LA.PHONES[h.p].tip)} <span class="note">(General tip, not something I measured.)</span></p><button data-show="${esc(h.w)}" data-p="${h.p}">Show me</button></div>`; }
    $('result').innerHTML = `<div class="res"><p class="big">${head} <small>${one ? '' : 'understood'}</small></p><p class="note">Computer heard: “${esc(s.heard)}”</p>
      ${one ? '' : `<div class="chips">${s.words.map(w => `<button class="${w.state}" data-say="${esc(w.word)}">${esc(w.word)}</button>`).join('')}</div>`}${fixes}${polish}
      <div class="row"><button data-try="${esc(text)}">Try again</button><button id="cmp">Record and compare</button></div>
      <details><summary>What this score means</summary>It counts the words the computer understood. It cannot see your tongue or grade your accent, and it can guess words from context, so a good score means “understandable”, not “perfect”. To check your accent, record yourself and compare with Sofia.</details></div>`;
    $('cmp').onclick = () => compareBox(text); wire(); pop('result'); mood(s.right === s.total ? 'h' : 'e', 9000); guide(say); return s;
  }
  function wire() {
    $('result').querySelectorAll('[data-say]').forEach(b => b.onclick = () => play(b.dataset.say, st.lang));
    $('result').querySelectorAll('[data-try]').forEach(b => b.onclick = () => speak(b.dataset.try));
    $('result').querySelectorAll('[data-show]').forEach(b => b.onclick = () => { view('inside'); setCur(b.dataset.show); const i = cur.tl.segs.findIndex(s => s.p === b.dataset.p || s.p.replace('ʲ','') === b.dataset.p); hold(i < 0 ? 0 : i); pop('moves'); });
  }
  function compareBox(text, keep) {
    const can = LA.listen.canRecord;
    $('result').innerHTML = `<div class="res"><p class="big">Record and compare</p><p class="note">${can ? 'Stays on this device. No score here: your own ear is the judge.' : 'This browser cannot record.'}</p><div class="row">${can ? '<button id="rRec" class="main">Record me</button>' : ''}<button id="rHer">Hear Sofia</button><button id="rMe" disabled>Hear me</button></div></div>`;
    let url = null; $('rHer').onclick = () => play(text, st.lang, { speed: 1 });
    if (can) $('rRec').onclick = async e => { const b = e.target; if (rec) { const r = rec; rec = null; url = await r.stop(); b.textContent = 'Record again'; $('rMe').disabled = false; bubble('Now listen to me, then to you.'); return; }
      halt(); try { rec = await LA.listen.record(); b.textContent = 'Stop'; bubble(`Say: ${text}`); } catch (x) { bubble('The microphone is blocked or missing. Allow it in the browser, then try again.'); } };
    $('rMe').onclick = () => { halt(); new Audio(url).play(); };
    pop('result');
  }

  /* ---------- my words ---------- */
  function splitOwn(text, mode) {
    let cut = s => s.length <= 90 ? [s] : (s.match(/[^.!?]+[.!?]*\s*/g) || [s]).flatMap(x => x.length <= 90 ? [x] : (x.match(/[^,;:]+[,;:]*\s*/g) || [x]).flatMap(y => y.match(/.{1,90}(?=\s|$)/g) || [y])), lines = text.split(/\n+/).flatMap(cut).map(s => s.trim()).filter(s => /\p{L}|\d/u.test(s));
    if (mode === 'word') lines = lines.flatMap(l => LA.analyse(l, st.lang).words.map(w => w.text));
    const all = L().lessons.flatMap(l => l.items), n = s => LA.strip(s).replace(/[^\p{L}\d ]/gu, '').trim();
    return lines.map(w => { const k = all.find(i => n(i.w) === n(w)), f = !k && all.find(i => i.s && n(i.s) === n(w)); return k ? { w, en: k.en, mean: k.mean } : f ? { w, en: f.sEn } : { w }; });
  }
  /* The box under the view buttons is the one place to type. Resting, it shows the current word or line; touched, it opens for typing. */
  function editing(on) { st.edit = on; document.body.classList.toggle('editing', on); $('edit').hidden = !on; }
  function typing() { const b = $('ownText'), t = b.value.slice(0, b.selectionStart ?? 0).split('\n').length - 1, l = b.value.split('\n')[t] || ''; how(LA.analyse(LA.voice.fix(l, st.lang), st.lang), l); }
  function openBox() { if (st.edit) return; pop(); halt(); LA.listen.cancel(); editing(true); const b = $('ownText'); if (st.tab === 'own') { const line = item() && item().w, at = st.all.toLowerCase().indexOf((line || '').toLowerCase()); b.value = st.all; const p = at < 0 ? b.value.length : at + line.length; b.setSelectionRange(p, p); } else b.select(); bubble('Type or paste anything, then press "Practice this".'); typing(); }
  function useOwn() { const t = $('ownText').value; if (!/[\p{L}\d]/u.test(t)) return bubble('Type a word first.'); if (st.tab === 'own') store.set('own.' + st.lang, t); st.tab = 'own'; st.all = t; st.own = splitOwn(LA.voice.fix(t, st.lang), st.ownMode); st.ownI = 0; $('ownText').blur(); halt(); draw(); window.scrollTo(0, 0); if (st.own.length) teach(); }
  // everything needed while practicing fits on one screen: the picture takes the room that is left
  let fitN = 0; function fit() { if (!fitN) fitN = requestAnimationFrame(() => { fitN = 0; const b = $('ownText'), v = window.visualViewport, H = v ? v.height * v.scale : innerHeight, foot = document.querySelector('footer'), room = Math.floor(H - document.querySelector('header').offsetHeight - foot.offsetHeight); document.body.classList.toggle('tight', st.edit && room < 430 && innerWidth < 900);
    document.documentElement.style.setProperty('--mainH', room + 'px'); document.documentElement.style.setProperty('--foot', foot.offsetHeight + 'px'); // the sounds panel lies over the lines under the buttons and the lower keys, so the picture keeps its size
    const have = room, F = $('first'); $('pop').style.minHeight = open === 'moves' ? Math.max(100, H - $('how').getBoundingClientRect().top - foot.offsetHeight + 1) + 'px' : ''; F.style.setProperty('--room', have + 'px');
    for (const k of ['', 'c1', 'c2', 'c3']) { F.className = k; b.style.height = 'auto'; b.style.height = Math.min(b.scrollHeight + 3, st.edit ? Math.max(76, room * .4) : 120) + 'px'; if (F.offsetHeight <= have + 1) break; } /* a long line gets smaller letters until all of it fits */ const g = $('stage'); g.classList.toggle('side', g.clientWidth > g.clientHeight * 1.15); }); }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(document.querySelector('footer'), { box: 'border-box' }); [100, 400, 1000, 2500].forEach(t => setTimeout(fit, t)); // border-box: the strip for the iPhone's home bar is padding, which the plain way does not see; // the bottom bar grows a moment after the start on an iPhone
  addEventListener('resize', fit); if (window.visualViewport) visualViewport.addEventListener('resize', fit);

  /* everything that is not the picture opens on top, and nothing needs scrolling: the meaning, the sounds, the score */
  let open = null; function pop(p) { open = p || null; $('pop').hidden = !open; for (const k of ['card', 'moves', 'result']) $(k).hidden = k !== open; $('pop').className = open || ''; $('pop').scrollTop = 0; $('pops').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.p === open); b.setAttribute('aria-expanded', b.dataset.p === open); });
    if (open === 'moves') dragReady();
    if (open) { const P = $('pop'); for (const k of ['', 'p1', 'p2']) { P.className = open + ' ' + k; if (P.scrollHeight <= P.clientHeight + 1) break; } } fit(); }
  $('pops').onclick = e => { const p = e.target.dataset.p; if (!p) return; const was = open; pop(was === p ? null : p); if (open === 'moves' && st.view === 'person') view('inside'); };
  $('popX').onclick = () => pop(); addEventListener('keydown', e => { if (e.key === 'Escape' && open) pop(); }); $('stage').addEventListener('click', () => open && open !== 'moves' && pop());

  /* ---------- buttons ---------- */
  function view(v) { st.view = v; $('person').hidden = v === 'inside'; if (face.close) face.close(v === 'lips' || v === 'both'); $('inside').hidden = v !== 'inside' && v !== 'both'; $('stage').classList.toggle('whole', v === 'person'); $('stage').classList.toggle('both', v === 'both'); fit(); $('cue').classList.remove('on'); $('views').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }
  function speed(s) { st.speed = s; $('speeds').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.s === s)); }
  function ownMode(m) { st.ownMode = m; store.set('ownMode', m); $('ownMode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
function ownLoad() { st.all = store.get('own.' + st.lang, L().sample); st.own = splitOwn(LA.voice.fix(st.all, st.lang), st.ownMode); st.ownI = 0; }
  $('lang').innerHTML = langs.map(l => `<option value="${l.id}">${esc(l.name)}</option>`).join('');
  $('lang').onchange = e => { halt(); st.lang = e.target.value; store.set('lang', st.lang); st.lesson = st.i = 0; cur = null; ownLoad(); draw(); };
  $('lesson').onchange = e => { halt(); st.lesson = +e.target.value; st.i = 0; draw(); teach(); };
  $('tabLessons').onclick = () => { halt(); st.tab = 'lessons'; draw(); }; $('tabOwn').onclick = () => { halt(); st.tab = 'own'; draw(); fit(); };
  $('views').onclick = e => e.target.dataset.v && view(e.target.dataset.v);
  $('speeds').onclick = e => { if (e.target.dataset.s) { speed(+e.target.dataset.s); st.tab === 'own' && item() ? repeat() : cur && play(cur.text, st.lang); } };
  $('ownMode').onclick = e => { if (e.target.dataset.m) { ownMode(e.target.dataset.m); typing(); } }; $('ownGo').onclick = useOwn; $('change').onclick = () => { openBox(); $('ownText').focus(); };
  $('ownText').onfocus = openBox; $('ownText').oninput = typing; $('ownText').onkeyup = $('ownText').onclick = () => st.edit && typing(); $('ownText').onkeydown = e => { if (e.key === 'Escape' && items().length) { e.target.blur(); draw(); } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) useOwn(); };
  document.addEventListener('visibilitychange', () => document.hidden && halt()); addEventListener('pagehide', halt);
  const underFinger = e => { let best = null, d = 1e9; for (const b of $('sounds').querySelectorAll('button')) { const r = b.getBoundingClientRect(), q = Math.max(0, r.left - e.clientX, e.clientX - r.right) + 4 * Math.max(0, r.top - e.clientY, e.clientY - r.bottom); if (q < d) { d = q; best = [b, r]; } } if (!best) return null; const s = cur.tl.segs[+best[0].dataset.i], u = Math.max(0, Math.min(1, (e.clientX - best[1].left) / best[1].width)); return s.t0 + (s.t1 - s.t0) * u; };
  let finger = null, dragged = 0; const box = $('sounds');
  box.onpointerdown = e => { if (e.button || !cur) return; LA.scrub.wake(); dragReady(); finger = { id: e.pointerId, x: e.clientX, y: e.clientY, t: underFinger(e), go: false }; };
  box.onpointermove = e => { if (!finger || e.pointerId !== finger.id) return; if (!finger.go) { if (Math.hypot(e.clientX - finger.x, e.clientY - finger.y) < 5) return; finger.go = true; try { box.setPointerCapture(e.pointerId); } catch (x) {} } const t = underFinger(e); if (t !== null) dragTo(t, finger.t); };
  box.onpointerup = box.onpointercancel = e => { if (!finger) return; if (finger.go) { dragged = performance.now(); LA.scrub.up(); } finger = null; };
  // a tap: the mouth stops on that sound, and she says just that sound once
  $('sounds').onclick = e => { const b = e.target.closest('button'); LA.scrub.wake(); if (!b || performance.now() - dragged < 350) return; if (st.view === 'person') view('inside'); const s = cur.tl.segs[+b.dataset.i]; if (!s) return; hold(+b.dataset.i); if (dragMarks) { dragTo(s.t1, s.t0); LA.scrub.up(); } };
  $('scrub').oninput = e => { sliding = true; dragTo(Math.min(cur.tl.total - 1, e.target.value / 1000 * cur.tl.total), Math.max(0, cur.t || 0)); }; $('scrub').onpointerdown = () => { LA.scrub.wake(); dragReady(); }; $('scrub').onchange = () => { sliding = false; LA.scrub.up(); };
  const step = d => { let i = cur.held === undefined ? (d > 0 ? -1 : cur.tl.segs.length) : cur.held; do i += d; while (cur.tl.segs[i] && (cur.tl.segs[i].p === '_' || (cur.tl.segs[i].x && cur.tl.segs[i].x.gem))); if (cur.tl.segs[i]) hold(i); };
  $('prevS').onclick = () => step(-1); $('nextS').onclick = () => step(1);
  $('hear').onclick = () => { const it = item(); if (it && st.tab === 'own') loop ? (halt(), bubble('Stopped. Press Repeat to hear it again.')) : repeat(); else if (it) { bubble(it.en ? `${it.w} — ${it.en}` : it.w); play(it.w, st.lang); } };
  $('speak').onclick = () => busy ? ($('speak').lastChild.textContent = 'Stopping…', LA.listen.stop()) : item() && speak(item().w); $('next').onclick = () => move(1); $('back').onclick = () => move(-1);
  $('card').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; pop(); const an = LA.analyse(b.dataset.t, st.lang), w = an.words[+b.dataset.w]; const s = b.dataset.s;
    // a tapped piece: she says the whole word, then stops on that piece's vowel to show it
    play(w.text, st.lang, { speed: st.speed }).then(ok => { if (!ok || s === undefined) return; setCur(b.dataset.t); const i = cur.tl.segs.findIndex(q => q.w === +b.dataset.w && q.s === +s && LA.PHONES[q.p].type === 'vowel'); if (i >= 0) hold(i); }); };
  LA.app = { st, play, speak, result, show, hold, view, speed, draw, splitOwn, get cur() { return cur; }, get clock() { return clock; } };

  view(Q.get('view') || 'both'); speed(1); ownMode(st.ownMode); ownLoad(); draw(); bubble('Press "Hear it" and say the word after me.'); fit(); requestAnimationFrame(frame);
})();
