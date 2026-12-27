/* APP: the screen. */
(function () {
  const LA = window.LA, $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem('sofia.' + k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('sofia.' + k, JSON.stringify(v)); } catch (e) {} } };
  const Q = new URLSearchParams(location.search); LA.voice.muted = Q.has('mute');
  const langs = Object.values(LA.languages).filter(l => !l.guideOnly);
  const st = { lang: store.get('lang', 'es'), tab: 'lessons', lesson: 0, i: 0, view: 'person', speed: 1, own: [], ownI: 0, ownMode: store.get('ownMode', 'line'), target: 'word' };
  if (!LA.languages[st.lang]) st.lang = 'es';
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
  const cue = LA.Cue();
  function show(c, t, shut) {
    c = c || cur; if (!c) return; c.t = t;
    const s = LA.segAt(c.tl, t), seg = c.tl.segs[s], raw = LA.poseAt((clock && clock.K) || c.K, t), pose = travel(shut ? LA.mix(raw, LA.pose('_'), shut) : raw, clock || 'still' + c.held, clock ? 130 : 240);
    face.set(pose, c.lang !== 'en' && clock && clock.c === c ? LA.prosody(c.tl, t) : null);
    if (c.lang !== 'en') { inside.set(pose, seg && !(c === clock?.c && clock.shut > .15) ? { id: seg.p, still: !clock } : null, performance.now()); if (c === cur) mark(s, t); }
    const say = c.lang !== 'en' && seg && st.view !== 'inside' && st.view !== 'both' ? cue(seg.p, performance.now(), !clock) : ''; $('cue').classList.toggle('on', !!say); if (say) $('cue').textContent = say;
  }
  let lastMark = -2;
  function mark(s, t) {
    $('scrub').value = Math.round(1000 * Math.max(0, Math.min(1, t / cur.tl.total)));
    if (s === lastMark) return; lastMark = s;
    const seg = cur.tl.segs[s];
    $('sounds').querySelectorAll('button').forEach(b => { const on = +b.dataset.i === s; b.classList.toggle('on', on); if (on) { const p = b.parentNode; p.scrollLeft = b.offsetLeft - p.offsetLeft - p.clientWidth / 2 + 20; } });
    document.querySelectorAll('[data-w]').forEach(e => e.classList.toggle('on', !!seg && seg.p !== '_' && e.dataset.t === cur.text && +e.dataset.w === seg.w && (e.dataset.s === undefined || +e.dataset.s === seg.s)));
    const P = seg && LA.PHONES[seg.p];
    $('soundInfo').innerHTML = P && P.like ? `<b>${esc(letters(seg))}</b> sounds like ${esc(P.like)}. ${esc(P.tip)}` : 'Tap a sound, or drag the slider, to see how the mouth makes it.';
  }
  const SH = { 'tʃ':'ch','dʒ':'j','ʃ':'sh','ɲ':'ny','ʎ':'ly','ʝ':'y','x':'h','β':'b','ð':'d','ɣ':'g','ɾ':'r','r':'rr','ŋ':'n','n̪':'n','ɱ':'m','kʲ':'k','gʲ':'g','j':'y','ɛ':'eh','ɔ':'aw','a':'ah','e':'eh','i':'ee','o':'oh','u':'oo' };
  const letters = seg => SH[seg.p] || seg.p;
  function setCur(text) {
    if (cur && cur.text === text && cur.lang === st.lang) return cur;
    cur = load(text, st.lang); lastMark = -2; let w = -2;
    $('sounds').innerHTML = cur.tl.segs.map((s, i) => { if (s.p === '_' || (s.x && s.x.gem)) return ''; const gap = w !== -2 && s.w !== w ? '<i></i>' : ''; w = s.w; return `${gap}<button data-i="${i}" title="${esc(LA.PHONES[s.p].like || '')}">${esc(letters(s))}${s.x && s.x.gem1 ? '·' : ''}</button>`; }).join('');
    $('now').innerHTML = `<span lang="${st.lang}">${esc(text)}${text.length < 20 ? `<small>${esc(cur.an.words.map(w => w.respell).join(' '))}</small>` : ''}</span>`;
    show(cur, -400); return cur;
  }
  function halt() { run++; clock = null; LA.voice.stop(); }
  const calKey = (lang, rate, n) => { const v = LA.voice.pick(lang); return 'cal2.' + (v ? v.name : 'none') + '.' + rate + (n < 2 ? '.one' : ''); };
  // say something and move the mouth with it. Resolves true if it ran to the end.
  async function play(text, lang, o = {}) {
    halt(); const me = run; if (LA.listen.tail) { await Promise.race([LA.listen.tail, new Promise(z => setTimeout(z, LA.listen.idleOpen ? 300 : 3000))]); if (me !== run) return false; } // the microphone is still closing
    const c = lang === 'en' ? load(text, 'en') : setCur(text); lastMark = -2;
    const speed = o.speed || (lang === 'en' ? 1 : st.speed);
    if (speed < .5) return slowMotion(c, me, speed);
    const short = lang !== 'en' && c.an.words.length <= 3, syls = c.an.words.reduce((s, w) => s + w.syls.length, 0);
    if (short && speed < .9 && syls > 1 && !o.whole) { if (!await inPieces(c, me)) return false; }
    // single words are said the way a teacher says them: slower and a little brighter than normal talk
    const rate = short ? .3 : lang === 'en' ? speed : speed * .8, pitch = short ? 1.08 : 1;
    const k = calKey(lang, rate, c.an.words.length), scale = store.get(k, short ? 1.2 : 1 / rate), T0 = { at: 0 };
    const total = c.tl.total * scale;
    let finish; const visual = new Promise(r => finish = r);
    const startClock = () => { T0.at = performance.now(); clock = { c, pos: n => (n - T0.at) / scale, end: finish }; };
    if (short) { const p0 = performance.now(); clock = { c, pos: n => Math.min(0, n - p0 - 330) }; await new Promise(z => setTimeout(z, 380)); if (me !== run) return false; } // first shape before the voice
    const r = await LA.voice.say(text, lang, { rate, pitch, start: (ok, why) => { if (me === run) { startClock(); if (!ok && !why && lang !== 'en') noVoice(); } }, word: ch => {
      if (me !== run || !clock) return; const w = c.an.words.find(w => ch >= w.start && ch < w.end); if (w && w.t0 !== undefined && w.t0 > 0) { const at = performance.now() - w.t0 * scale; if (Math.abs(at - T0.at) > 25) from = null; T0.at = at; } } });
    if (me !== run) return false;
    if (r.spoken && r.ms > 150 && c.tl.total > 250) { const got = (r.ms - 270) / c.tl.total; /* the voice ends with about a quarter second of silence */ if (got > .3 && got < 6) store.set(k, +(scale * .5 + got * .5).toFixed(3)); clock = null; show(c, c.tl.total + 420); }
    else if (clock) await Promise.race([visual, new Promise(z => setTimeout(z, total + 400))]);
    return me === run;
  }
  // slow: one syllable at a time, the strong one louder and higher, each mouth shape held until the next
  const strong = (w, si) => w.syls.length < 2 || w.syls[si].stress ? { rate: .1, pitch: 1.2, volume: 1 } : { rate: .1, pitch: .95, volume: .7 };
  async function inPieces(c, me) {
    let at = -330; const K = LA.pieceKeys(c.tl); const nap = ms => new Promise(z => setTimeout(z, ms));
    const go = (to, ms) => { const a = at, t0 = performance.now(); at = to; clock = { c, K, pos: n => { const u = Math.max(0, Math.min(1, (n - t0) / ms)); return a + (to - a) * (u * .4 + LA.smooth(0, 1, u) * .6); } }; };
    // between two pieces the lips come back together, then make the next shape
    const via = (to, ms) => { const a = at, t0 = performance.now(), s = LA.smooth; at = to; const k = clock = { c, K, pos: n => { const u = Math.max(0, Math.min(1, (n - t0) / ms)); k.shut = u < .5 ? s(0, .38, u) : 1 - s(.62, 1, u); return u < .5 ? a : to; } }; };
    for (let wi = 0; wi < c.an.words.length; wi++) for (let si = 0; si < c.an.words[wi].syls.length; si++) {
      const w = c.an.words[wi], q = LA.sylStops(c.tl, wi, si); if (!q) continue;
      if (at < 0) { go(q.from, 300); await nap(480); } else { via(q.from, 560); await nap(720); } if (me !== run) return false;
      const move = () => { if (me === run) go(q.to, 240); };
      const r = await LA.voice.say(sylSay(w, si), c.lang, Object.assign({ start: ok => { move(); if (!ok && me === run && !wi && !si) noVoice(); } }, strong(w, si)));
      if (me !== run) return false; if (!r.spoken) await nap(700); if (me !== run) return false;
    }
    await nap(250); if (me !== run) return false; go(-330, 250); await nap(300); clock = null; return me === run;
  }
  // slow motion: the picture runs at quarter speed; she says each piece as the mouth reaches it
  async function slowMotion(c, me, speed) {
    const bySyl = c.an.words.length <= 3, seen = {}; const t0 = performance.now() + 150;
    return new Promise(res => { clock = { c, pos: n => (n - t0) * speed, tick(t) {
      const s = c.tl.segs[LA.segAt(c.tl, t)]; if (!s || s.p === '_') return; const key = bySyl ? s.w + '.' + s.s : s.w; if (seen[key]) return; seen[key] = 1;
      const w = c.an.words[s.w]; LA.voice.say(bySyl ? sylSay(w, s.s) : w.text, c.lang, bySyl ? strong(w, s.s) : { rate: .4 });
    }, end: () => res(me === run) }; });
  }
  // a syllable said alone can change its sound ("ro" in "pero" would be rolled), so lend it the vowel before
  function sylSay(w, si) { const s = w.syls[si], p = w.syls[si - 1]; if (s.phones[0].p === 'ɾ' && p) { const v = p.phones[p.phones.length - 1]; return w.say.slice(v.at, s.to); } return s.phones[0].p === 'r' && /^rr/i.test(s.text) ? s.text.slice(1) : s.text; }
  let beatOn = null; const mood = (m, ms) => face.mood && face.mood(m, ms);
  function frame(n) {
    requestAnimationFrame(frame);
    if (clock) { const c = clock, t = c.pos(n); if (t > c.c.tl.total + 200) { clock = null; show(c.c, c.c.tl.total + 420); c.end && c.end(); } else { c.tick && c.tick(t); show(c.c, t, c.shut); } }
    else if (glide && cur) show(cur, cur.t);
    else if (cur && cur.held !== undefined && (st.view === 'inside' || st.view === 'both')) { const s = cur.tl.segs[cur.held]; inside.set(LA.poseAt(cur.K, cur.t), { id: s.p, still: true }, n); }
    if (clock && face.beat) { const c = clock.c, s = c.tl.segs[LA.segAt(c.tl, clock.pos(n))], v = s && s.p !== '_' && LA.PHONES[s.p].type === 'vowel' && c.an.words[s.w].syls[s.s].stress ? s : null; if (v && v !== beatOn) face.beat(n); beatOn = v; } // brows, nod or eyes go with the strong syllable
    face.idle(n, !!clock);
  }
  function hold(i) { halt(); const s = cur.tl.segs[i]; if (!s) return; cur.held = i; show(cur, s.mid); }
  function noVoice() { bubble(`This device has no ${L().name} voice, so I can only show the movement. You can add one in the device's voice settings.`); }

  /* ---------- the lesson ---------- */
  const bubble = t => { $('bubble').textContent = t; };
  function guide(text) { bubble(text); }   // written only
  function draw() {
    $('lang').value = st.lang;
    $('tabLessons').setAttribute('aria-selected', st.tab === 'lessons'); $('tabOwn').setAttribute('aria-selected', st.tab === 'own');
    $('lessonBar').hidden = st.tab === 'own' && !st.own.length; $('lesson').hidden = st.tab === 'own'; $('ownBox').hidden = st.tab !== 'own';
    $('lesson').innerHTML = L().lessons.map((l, i) => `<option value="${i}">${esc(l.name)}</option>`).join(''); $('lesson').value = st.lesson;
    const it = item(); $('result').innerHTML = ''; st.target = 'word';
    ['hear','speak','next','back'].forEach(b => $(b).disabled = !it); $('moves').hidden = !it;
    if (!it) { $('now').innerHTML = ''; $('card').hidden = true; $('count').textContent = ''; bubble('Type or paste anything you want to say, then press "Practice this".'); return; }
    $('card').hidden = false; $('count').textContent = `${idx() + 1} of ${items().length}`; $('back').disabled = idx() === 0;
    $('next').textContent = idx() === items().length - 1 ? 'Start over' : 'Next ›';
    setCur(it.w); const an = cur.an, long = it.w.length > 22, guessed = an.words.some(w => w.guessed);
    $('card').innerHTML = `${it.en ? `<div class="en">${esc(it.en)}</div>` : ''}<p class="w${long ? ' long' : ''}" lang="${st.lang}">${esc(it.w)}</p>
      <div class="how" title="How to say it">${esc(an.words.map(w => w.respell).join('  '))}</div>
      <div class="syl" lang="${st.lang}">${an.words.map((w, wi) => w.syls.map((s, si) => `<button class="${s.stress && w.syls.length > 1 ? 'st' : ''}" data-t="${esc(it.w)}" data-w="${wi}" data-s="${si}">${esc(s.text)}</button>`).join('')).join('<u></u>')}</div>
      <p class="note">${it.mean ? esc(it.mean) : 'Your own text. I do not have a meaning stored for it.'}${an.words.some(w => w.syls.length > 1) ? ' CAPITALS and the outlined piece are said stronger.' : ''}</p>
      ${guessed ? '<p class="note">Italian spelling does not always show which part is strong. For some of these words the marks and mouth are my best guess, so follow the voice.</p>' : ''}
      ${it.s ? `<div class="sent"><h2>In a sentence</h2><p class="s" lang="${st.lang}">${sentence(it.s)}</p><p class="en">${esc(it.sEn)}</p><p class="note">${esc(LA.analyse(it.s, st.lang).words.map(w => w.respell).join('  '))}</p><div class="row"><button id="hearS">Hear sentence</button><button id="speakS">Speak sentence</button></div></div>` : ''}`;
    if (it.s) { $('hearS').onclick = () => { bubble('Listen to the whole sentence.'); play(it.s, st.lang); }; $('speakS').onclick = () => speak(it.s); }
  }
  function sentence(s) { const an = LA.analyse(s, st.lang); let o = '', p = 0; an.words.forEach((w, i) => { o += esc(s.slice(p, w.start)) + `<span data-t="${esc(s)}" data-w="${i}">${esc(w.text)}</span>`; p = w.end; }); return o + esc(s.slice(p)); }
  // she only says the word itself; everything else is written, not spoken
  async function teach() { const it = item(); if (!it) return; bubble(it.en ? `${it.w} — ${it.en}` : it.w); if (await play(it.w, st.lang) && item() === it) bubble('Your turn. Press Speak, and say it after me.'); }
  function move(d) { halt(); LA.listen.cancel(); const n = items().length; if (st.tab === 'own') st.ownI = (st.ownI + d + n) % n; else st.i = (st.i + d + n) % n; draw(); teach(); }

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
    halt(); const N = LA.listen; st.target = text; setCur(text);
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
    $('cmp').onclick = () => compareBox(text); wire(); $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); mood(s.right === s.total ? 'h' : 'e', 9000); guide(say); return s;
  }
  function wire() {
    $('result').querySelectorAll('[data-say]').forEach(b => b.onclick = () => play(b.dataset.say, st.lang));
    $('result').querySelectorAll('[data-try]').forEach(b => b.onclick = () => speak(b.dataset.try));
    $('result').querySelectorAll('[data-show]').forEach(b => b.onclick = () => { view('inside'); setCur(b.dataset.show); const i = cur.tl.segs.findIndex(s => s.p === b.dataset.p || s.p.replace('ʲ','') === b.dataset.p); hold(i < 0 ? 0 : i); $('stage').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  }
  function compareBox(text, keep) {
    const can = LA.listen.canRecord;
    $('result').innerHTML = `<div class="res"><p class="big">Record and compare</p><p class="note">${can ? 'Stays on this device. No score here: your own ear is the judge.' : 'This browser cannot record.'}</p><div class="row">${can ? '<button id="rRec" class="main">Record me</button>' : ''}<button id="rHer">Hear Sofia</button><button id="rMe" disabled>Hear me</button></div></div>`;
    let url = null; $('rHer').onclick = () => play(text, st.lang, { speed: 1 });
    if (can) $('rRec').onclick = async e => { const b = e.target; if (rec) { const r = rec; rec = null; url = await r.stop(); b.textContent = 'Record again'; $('rMe').disabled = false; bubble('Now listen to me, then to you.'); return; }
      halt(); try { rec = await LA.listen.record(); b.textContent = 'Stop'; bubble(`Say: ${text}`); } catch (x) { bubble('The microphone is blocked or missing. Allow it in the browser, then try again.'); } };
    $('rMe').onclick = () => { halt(); new Audio(url).play(); };
    if (!keep) $('result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------- my words ---------- */
  function splitOwn(text, mode) {
    let lines = text.split(/\n+/).map(s => s.trim()).filter(s => /\p{L}|\d/u.test(s)).flatMap(s => s.length > 140 ? s.match(/[^.!?]+[.!?]*\s*/g).map(x => x.trim()).filter(x => /\p{L}|\d/u.test(x)) : [s]);
    if (mode === 'word') lines = lines.flatMap(l => LA.analyse(l, st.lang).words.map(w => w.text));
    const all = L().lessons.flatMap(l => l.items), n = s => LA.strip(s).replace(/[^\p{L}\d ]/gu, '').trim();
    return lines.map(w => { const k = all.find(i => n(i.w) === n(w)), f = !k && all.find(i => i.s && n(i.s) === n(w)); return k ? { w, en: k.en, mean: k.mean } : f ? { w, en: f.sEn } : { w }; });
  }
  function useOwn() { const t = $('ownText').value; store.set('own.' + st.lang, t); st.own = splitOwn(t, st.ownMode); st.ownI = 0; halt(); draw(); if (st.own.length) teach(); }

  /* ---------- buttons ---------- */
  function view(v) { st.view = v; $('person').hidden = v === 'inside'; if (face.close) face.close(v === 'lips' || v === 'both'); $('inside').hidden = v !== 'inside' && v !== 'both'; $('stage').classList.toggle('both', v === 'both'); $('cue').classList.remove('on'); $('views').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }
  function speed(s) { st.speed = s; $('speeds').querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.s === s)); }
  function ownMode(m) { st.ownMode = m; store.set('ownMode', m); $('ownMode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); }
  function ownLoad() { $('ownText').value = store.get('own.' + st.lang, L().sample); st.own = []; st.ownI = 0; }
  $('lang').innerHTML = langs.map(l => `<option value="${l.id}">${esc(l.name)}</option>`).join('');
  $('lang').onchange = e => { halt(); st.lang = e.target.value; store.set('lang', st.lang); st.lesson = st.i = 0; cur = null; ownLoad(); draw(); };
  $('lesson').onchange = e => { halt(); st.lesson = +e.target.value; st.i = 0; draw(); teach(); };
  $('tabLessons').onclick = () => { halt(); st.tab = 'lessons'; draw(); }; $('tabOwn').onclick = () => { halt(); st.tab = 'own'; draw(); };
  $('views').onclick = e => e.target.dataset.v && view(e.target.dataset.v);
  $('speeds').onclick = e => { if (e.target.dataset.s) { speed(+e.target.dataset.s); play(cur.text, st.lang); } };
  $('ownMode').onclick = e => { if (e.target.dataset.m) { ownMode(e.target.dataset.m); if (st.own.length) useOwn(); } }; $('ownGo').onclick = useOwn;
  $('sounds').onclick = e => { const b = e.target.closest('button'); if (b) { if (st.view === 'person') view('inside'); hold(+b.dataset.i); } };
  $('scrub').oninput = e => { halt(); const t = e.target.value / 1000 * cur.tl.total, i = LA.segAt(cur.tl, Math.min(t, cur.tl.total - 1)); cur.held = i < 0 ? undefined : i; show(cur, t); };
  const step = d => { let i = cur.held === undefined ? (d > 0 ? -1 : cur.tl.segs.length) : cur.held; do i += d; while (cur.tl.segs[i] && (cur.tl.segs[i].p === '_' || (cur.tl.segs[i].x && cur.tl.segs[i].x.gem))); if (cur.tl.segs[i]) hold(i); };
  $('prevS').onclick = () => step(-1); $('nextS').onclick = () => step(1);
  $('hear').onclick = () => { const it = item(); if (it) { bubble(it.en ? `${it.w} — ${it.en}` : it.w); play(it.w, st.lang); } };
  $('speak').onclick = () => busy ? ($('speak').lastChild.textContent = 'Stopping…', LA.listen.stop()) : item() && speak(item().w); $('next').onclick = () => move(1); $('back').onclick = () => move(-1);
  $('card').onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; const an = LA.analyse(b.dataset.t, st.lang), w = an.words[+b.dataset.w]; const s = b.dataset.s;
    const t = s === undefined ? w.text : sylSay(w, +s); play(t, st.lang, { speed: Math.max(.6, Math.min(st.speed, s === undefined ? 1 : .8)) }).then(ok => { if (ok && s !== undefined) setCur(b.dataset.t); }); };
  LA.app = { st, play, speak, result, show, hold, view, speed, draw, splitOwn, get cur() { return cur; }, get clock() { return clock; } };

  view(Q.get('view') || 'person'); speed(1); ownMode(st.ownMode); ownLoad(); draw(); bubble('Hi, I\'m Sofia. Press "Hear it" and say the word after me.'); requestAnimationFrame(frame);
})();
