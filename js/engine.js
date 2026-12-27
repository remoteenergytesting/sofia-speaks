/* ENGINE: text -> sounds -> timed mouth shapes. No screen code here. */
(function (g) {
  const LA = g.LA = g.LA || {};
  LA.languages = {};
  LA.register = L => { LA.languages[L.id] = L; };
  LA.strip = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const isV = p => LA.VOWELS.includes(p);
  LA.isVowelPhone = isV;
  const CL = /^([pbfkgtdv]|kʲ|gʲ)$/, LIQ = /^[ɾrl]$/;

  // phones: [{p,at,stress?}] -> syllables with letters
  LA.syllabify = function (word, ph, lang) {
    const nuc = ph.map((x, i) => isV(x.p) ? i : -1).filter(i => i >= 0);
    const cuts = [0];
    for (let n = 1; n < nuc.length; n++) {
      let a = nuc[n-1] + 1, b = nuc[n];
      while (a < b && ph[a].coda) a++;                         // glide that closes the vowel before
      let onset = b;
      if (onset > a && (ph[onset-1].p === 'j' || ph[onset-1].p === 'w')) onset--;
      if (onset > a) {
        onset--;
        if (onset > a && !ph[onset].gem && LIQ.test(ph[onset].p) && CL.test(ph[onset-1].p) && !(/[td]/.test(ph[onset-1].p) && ph[onset].p === 'l')) onset--;
        if (lang.sPlus && onset > a && /^[sz]$/.test(ph[onset-1].p) && !ph[onset].gem) onset--;
      }
      cuts.push(onset);
    }
    cuts.push(ph.length);
    const out = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const from = i ? ph[cuts[i]].at : 0, to = i < cuts.length - 2 ? ph[cuts[i+1]].at : word.length;
      out.push({ text: word.slice(from, to), phones: ph.slice(cuts[i], cuts[i+1]), from, to });
    }
    return out;
  };

  // How-to-say-it spelling for English readers
  const SPELL = { a:'ah',e:'eh','ɛ':'eh',i:'ee',o:'oh','ɔ':'aw',u:'oo',j:'y',w:'w','β':'b','ð':'d','ɣ':'g','ɱ':'m','n̪':'n','ŋ':'n','ɾ':'r',r:'rr','tʃ':'ch','dʒ':'j','ʃ':'sh','ɲ':'ny','ʎ':'ly','ʝ':'y','kʲ':'k','gʲ':'g',x:'h' };
  LA.respell = syls => syls.map(s => {
    let t = s.phones.map(x => x.gem1 && /^(tʃ|dʒ|ts|dz)$/.test(x.p) ? 't' : x.gem1 && x.p === 'r' ? 'r' : (SPELL[x.p] || x.p)).join('');
    t = t.replace('ahy','ai').replace('ehy','ay').replace('ohy','oy').replace('awy','oy').replace('ahw','ow');
    return s.stress ? t.toUpperCase() : t;
  }).join('-');

  // whole text -> words
  LA.analyse = function (text, langId) {
    const L = LA.languages[langId], words = [];
    const re = /[\p{L}\p{M}\d]+(?:['’][\p{L}\p{M}]+)*['’]?/gu; let m;
    text = text.normalize('NFC');
    while ((m = re.exec(text))) {
      const gapTxt = words.length ? text.slice(words[words.length-1].end, m.index) : '';
      let say = m[0].toLowerCase();
      if (/^\d+$/.test(say)) say = (L.numbers || [])[+say] || '';
      const r = say ? L.toSounds(say) : { ph: [], guessed: true };
      words.push({ text: m[0], start: m.index, end: m.index + m[0].length, say, phones: r.ph, guessed: r.guessed, pauseBefore: /[.,;:!?¡¿\n—…]/.test(gapTxt) });
    }
    // sounds change with their neighbours, also across words
    const flat = []; words.forEach(w => { if (w.pauseBefore) flat.push({ p: '_' }); w.phones.forEach(p => flat.push(p)); });
    L.context(flat);
    words.forEach(w => { w.syls = LA.syllabify(w.say, w.phones, L); const st = w.phones.findIndex(p => p.stress); let k = 0; w.syls.forEach(s => { s.stress = st >= k && st < k + s.phones.length; k += s.phones.length; }); w.respell = LA.respell(w.syls); });
    return { text, lang: langId, words };
  };

  // timed list of sounds (ms at normal speed)
  LA.timeline = function (an) {
    const segs = []; let t = 0;
    const push = (p, d, w, s, x) => { segs.push({ p, t0: t, t1: t + d, w, s, x }); t += d; };
    an.words.forEach((w, wi) => {
      if (w.pauseBefore) push('_', 260, -1, -1);
      let first = segs.length;
      w.syls.forEach((s, si) => s.phones.forEach(x => {
        let d = LA.PHONES[x.p].dur;
        if (LA.PHONES[x.p].type === 'vowel') d *= s.stress ? 1.5 : .95;
        if (x.gem1) d = 85;
        push(x.p, d, wi, si, x);
      }));
      w.t0 = segs[first] ? segs[first].t0 : t; w.t1 = t;
    });
    if (segs.length && LA.PHONES[segs[segs.length-1].p].type === 'vowel') { const s = segs[segs.length-1]; s.t1 += 50; t += 50; }
    return { segs, total: t, words: an.words };
  };

  // mouth shapes
  const KEYS = ['jaw','open','round','spread','tuck','press','velum','voice','tl','rr','th'];
  LA.pose = function (id, tongueOverride) {
    const p = LA.PHONES[id], o = {};
    KEYS.forEach(k => o[k] = p[k]);
    o.tongue = (tongueOverride || LA.TONGUES[p.ton || 'rest']).map(q => q.slice());
    return o;
  };
  LA.mix = function (a, b, f) {
    const o = {}; KEYS.forEach(k => o[k] = a[k] + (b[k] - a[k]) * f);
    o.tongue = a.tongue.map((q, i) => [q[0] + (b.tongue[i][0]-q[0])*f, q[1] + (b.tongue[i][1]-q[1])*f]);
    return o;
  };
  // teaching one syllable: get its first sound ready, then travel to its last sound and stay there
  LA.smooth = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // said alone, a syllable starts with the firm b, d, g, not the soft one between vowels
  LA.pieceKeys = tl => LA.keyframes(Object.assign({}, tl, { segs: tl.segs.map((q, i) => { const p = { 'β':'b', 'ð':'d', 'ɣ':'g' }[q.p], a = tl.segs[i-1]; return p && (!a || a.s !== q.s || a.w !== q.w) ? Object.assign({}, q, { p }) : q; }) }));
  LA.sylStops = function (tl, w, s) {
    const g = tl.segs.filter(q => q.w === w && q.s === s && q.p !== '_'); if (!g.length) return null;
    const a = g[0], b = g[g.length-1], m = q => q.t0 + (q.t1 - q.t0) * .45;
    return { from: m(a), to: g.length > 1 ? m(b) : a.t1 - (a.t1 - a.t0) * .3 };
  };
  LA.keyframes = function (tl) {
    const K = [], S = tl.segs;
    const near = (i, d) => { for (let j = i + d; j >= 0 && j < S.length; j += d) { if (S[j].p === '_') return null; const t = LA.PHONES[S[j].p].ton; if (t) return LA.TONGUES[t]; } return null; };
    K.push({ t: -330, pose: LA.pose('_') });
    S.forEach((s, i) => {
      const P = LA.PHONES[s.p], d = s.t1 - s.t0;
      let over = null, round = null;
      if (!P.ton) { const a = near(i, -1), b = near(i, 1); over = a && b ? a.map((q, k) => [(q[0]+b[k][0])/2, (q[1]+b[k][1])/2]) : (b || a || LA.TONGUES.rest); }
      const A = LA.pose(s.p, over);
      // lips get ready for a following rounded vowel
      const nx = S[i+1] && LA.PHONES[S[i+1].p];
      // but a raised tongue has to be seen first, so on those the lips wait
      const wait = Math.max(P.tl, P.rr, P.th);
      if (P.type === 'cons' && !P.tuck && nx && nx.type !== 'cons') { A.round = Math.max(A.round, nx.round * (wait ? 0 : .6)); A.spread *= 1 - nx.round; if (!P.press && !P.round && !wait) A.jaw += (nx.jaw - A.jaw) * .25; }
      let B = A;
      if (P.to && !(s.x && s.x.gem1)) B = Object.assign({}, A, { tl: 0, tongue: LA.TONGUES[P.to].map(q => q.slice()) });
      if (!i) K.push({ t: s.t0 - 120, pose: A }); // the first shape is ready, and seen, before the voice starts
      const edge = P.type === 'vowel' ? .34 : .27;
      K.push({ t: s.t0 + d * edge, pose: A }, { t: s.t0 + d * (P.to ? .5 : 1 - edge), pose: A });
      if (B !== A) K.push({ t: s.t0 + d * .62, pose: B }, { t: s.t0 + d * .9, pose: B });
      s.mid = s.t0 + d * (P.type === 'vowel' ? .5 : P.to ? .4 : .5);
    });
    // hold the last shape a moment so it can be seen
    const Z = S[S.length-1]; if (Z && K.length > 2) K.push({ t: tl.total + 110, pose: K[K.length-1].pose });
    K.push({ t: tl.total + 330, pose: LA.pose('_') });
    return K;
  };
  LA.poseAt = function (K, t) {
    if (t <= K[0].t) return K[0].pose;
    for (let i = 1; i < K.length; i++) if (t <= K[i].t) {
      const a = K[i-1], b = K[i]; let f = (t - a.t) / Math.max(1, b.t - a.t); f = f*f*(3-2*f);
      return a.pose === b.pose ? a.pose : LA.mix(a.pose, b.pose, f);
    }
    return K[K.length-1].pose;
  };
  LA.segAt = (tl, t) => { const S = tl.segs; if (t < 0 || t > tl.total) return -1; for (let i = 0; i < S.length; i++) if (t < S[i].t1) return i; return -1; };

  // tongue surface as a smooth line that can touch but never pass through the roof
  LA.velumY = (x, v) => { const y = LA.palY(x); return x <= 250 ? y : y + v * (x - 250) * .62; };
  LA.tongueTop = function (pts, velum) {
    const out = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0,i-1)], p1 = pts[i], p2 = pts[i+1], p3 = pts[Math.min(n-1,i+2)];
      for (let k = 0; k < 10; k++) { const t = k/10, c = j => .5*((2*p1[j]) + (-p0[j]+p2[j])*t + (2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t + (-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t*t*t);
        out.push([c(0), c(1)]); }
    }
    out.push(pts[n-1].slice());
    out.forEach(q => { if (q[0] > 117 && q[0] < 300 && q[1] < 250) q[1] = Math.max(q[1], LA.velumY(q[0], velum || 0)); });
    return out;
  };

  /* SCORE: compares words only. Two words count as the same if they are said the same (hola/ola). */
  const key = w => w.phones.map(p => p.p.replace('β','b').replace('ð','d').replace('ɣ','g').replace('n̪','n').replace('ɱ','n').replace('ŋ','n').replace('ʲ','')).join(' ').replace(/ɛ/g,'e').replace(/ɔ/g,'o').replace(/\bz\b/g,'s').replace(/dz/g,'ts');
  LA.soundKey = key;
  function align(a, b, cost) { // returns pairs [i,j]
    const n = a.length, m = b.length, D = Array.from({length:n+1}, (_, i) => Array.from({length:m+1}, (_, j) => i && j ? 0 : i + j));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i-1][j-1] + cost(a[i-1], b[j-1]), D[i-1][j] + 1, D[i][j-1] + 1);
    const out = []; let i = n, j = m;
    while (i || j) {
      if (i && j && Math.abs(D[i][j] - D[i-1][j-1] - cost(a[i-1], b[j-1])) < 1e-9) out.push([--i, --j]);
      else if (i && Math.abs(D[i][j] - D[i-1][j] - 1) < 1e-9) out.push([--i, -1]);
      else out.push([-1, --j]);
    }
    return out.reverse();
  }
  LA.score = function (target, langId, heardList) {
    const T = LA.analyse(target, langId).words.filter(w => w.phones.length);
    const alts = heardList.filter(Boolean).map(h => LA.analyse(h, langId).words.filter(w => w.phones.length));
    const result = T.map(w => ({ word: w.text, state: 'missed', heard: null, sounds: [] }));
    if (!alts.length) return { words: result, right: 0, total: T.length, percent: 0, heard: '' };
    const wc = (x, y) => { const p = key(x).split(' '), q = key(y).split(' '); if (p.join() === q.join()) return 0; let d = 0; align(p, q, (r, s) => r === s ? 0 : 1).forEach(([i, j]) => { if (i < 0 || j < 0 || p[i] !== q[j]) d++; }); return Math.min(1.9, .3 + 1.6 * d / Math.max(p.length, q.length)); };
    align(T, alts[0], wc).forEach(([i, j]) => {
      if (i < 0) return; const r = result[i]; if (j < 0) return;
      const h = alts[0][j]; r.heard = h.text;
      if (key(T[i]) === key(h)) { r.state = 'right'; return; }
      const p = key(T[i]).split(' '), q = key(h).split(' ');
      align(p, q, (a, b) => a === b ? 0 : 1).forEach(([a, b]) => { if (a >= 0 && (b < 0 || p[a] !== q[b])) r.sounds.push({ want: T[i].phones[a].p, got: b < 0 ? null : h.phones[b].p }); });
      r.state = 'different';
    });
    // the listener's second guesses: the word was there, but was not its first choice
    result.forEach((r, i) => { if (r.state !== 'right' && alts.slice(1).some(a => a.some(w => key(w) === key(T[i])))) r.state = 'almost'; });
    const right = result.filter(r => r.state === 'right').length;
    return { words: result, right, almost: result.filter(r => r.state === 'almost').length, total: T.length, percent: Math.round(100 * right / T.length), heard: heardList[0] };
  };
})(typeof window !== 'undefined' ? window : globalThis);
