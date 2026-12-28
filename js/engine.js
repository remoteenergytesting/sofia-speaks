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

  // a smooth, never backward curve through (xs, ys); straight on outside. Used to lay the drawn timing over a real recording
  LA.curve = function (xs, ys) {
    const X = [], Y = []; xs.forEach((x, i) => { if (!X.length || x > X[X.length-1] + 1) { X.push(x); Y.push(ys[i]); } else Y[Y.length-1] = ys[i]; });
    const n = X.length, d = [], m = []; if (n < 2) return x => x - X[0] + Y[0]; for (let i = 0; i < n - 1; i++) d.push((Y[i+1] - Y[i]) / (X[i+1] - X[i]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n-2] : d[i-1] * d[i] <= 0 ? 0 : 2 / (1 / d[i-1] + 1 / d[i]));
    return x => { if (x <= X[0]) return Y[0] + (x - X[0]); if (x >= X[n-1]) return Y[n-1] + (x - X[n-1]); let i = 0; while (x > X[i+1]) i++; const h = X[i+1] - X[i], t = (x - X[i]) / h, a = t * t, b = a * t; return (2*b - 3*a + 1) * Y[i] + (b - 2*a + t) * h * m[i] + (3*a - 2*b) * Y[i+1] + (b - a) * h * m[i+1]; };
  };

  /* When a sound is held for long, people do not move in slow motion: the mouth travels to the shape at an easy pace, stays with the sound, and leaves in time for the next one.
     marks = when each sound is heard (ms); gives the curve from heard time to drawn time */
  LA.way = function (marks, tl) {
    const xs = [], ys = [], S = tl.segs; S.forEach((s, i) => { const a = marks[i], L = marks[i+1] - a, d = s.t1 - s.t0, v = LA.PHONES[s.p].type === 'vowel', e = v ? .34 : .27, go = Math.min(e * L, 130 + .11 * L); xs.push(a); ys.push(s.t0); if (L > d * 1.6 && go < e * L * .95) { xs.push(a + go, a + L - go); ys.push(s.t0 + d * e, s.t1 - d * e); } });
    xs.push(marks[S.length]); ys.push(tl.total); return LA.curve(xs, ys);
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
    if (LA.keyWeights && (a.w || b.w)) { const u = a.w || LA.keyWeights(a), v = b.w || LA.keyWeights(b); o.w = {}; for (const k in u) o.w[k] = u[k] + (v[k] - u[k]) * f; }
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
  const FREE = /^([kgxɣŋɲʎʝ]|kʲ|gʲ)$/; // made far back, so the lips are free to take the shape of the next vowel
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
      if (P.type === 'cons' && !P.tuck && nx && nx.type !== 'cons') { A.round = Math.max(A.round, nx.round * (wait ? 0 : P.press > .9 ? .4 : .6)); A.spread *= 1 - nx.round; if (!P.press && !P.round && !wait) A.jaw += (nx.jaw - A.jaw) * .25; }
      if (FREE.test(s.p) && nx && nx.type !== 'cons') { A.open += (nx.open - A.open) * .4; A.spread += (nx.spread - A.spread) * .6; A.jaw += (nx.jaw - A.jaw) * .2; }
      // clear speech: strong vowels open, spread and round more than weak ones
      if (P.type === 'vowel') { const k = s.x && s.x.stress ? 1.1 : .94; A.open = Math.min(1, A.open * k); A.jaw = Math.min(1, A.jaw * (k > 1 ? 1.2 : .95)); A.spread = Math.min(1, A.spread * k); A.round = Math.min(1, A.round * k); }
      let B = A;
      if (P.to && !(s.x && s.x.gem1)) B = Object.assign({}, A, { tl: 0, tongue: LA.TONGUES[P.to].map(q => q.slice()) });
      if (!i) K.push({ t: s.t0 - 120, pose: A }); // the first shape is ready, and seen, before the voice starts
      const edge = P.type === 'vowel' ? .34 : P.tuck ? .1 : .27, n0 = K.length;
      if (P.type === 'vowel') { // a held vowel is never frozen: it opens a little further to its middle, then eases off
        const less = k => { const q = LA.mix(A, A, 0); q.open *= k; q.jaw *= k; q.spread *= .5 + k / 2; q.round *= .6 + .4 * k; return q; }; K.push({ t: s.t0 + d * edge, pose: less(.9) }, { t: s.t0 + d * .53, pose: A }, { t: s.t0 + d * (1 - edge), pose: less(.92) }); }
      else K.push({ t: s.t0 + d * edge, pose: A }, { t: s.t0 + d * (P.to ? .5 : 1 - edge), pose: A });
      if (B !== A) K.push({ t: s.t0 + d * .62, pose: B }, { t: s.t0 + d * .9, pose: B });
      if (P.type === 'cons' && P.ton) for (let q = n0; q < K.length; q++) K[q].hold = 1; // the tongue has a place to reach here
      s.mid = s.t0 + d * (P.type === 'vowel' ? .5 : P.to ? .4 : .5);
    });
    // hold the last shape a moment so it can be seen
    const Z = S[S.length-1]; if (Z && K.length > 2) K.push({ t: tl.total + 110, pose: K[K.length-1].pose });
    K.push({ t: tl.total + 330, pose: LA.pose('_') });
    return K;
  };
  /* MOTION. Real mouths never move in straight pieces: every part has its own weight and speeds up and slows down gently.
     The whole word is worked out once, every 4 ms, and each part is smoothed with its own width (ms): heavy jaw slow, tongue tip and lips quick.
     Lips that close aim "through" each other (Löfqvist & Gracco 1997), so they meet at speed, press, and stay shut for the whole sound. */
  const DT = 4, WIDTH = { jaw: 24, open: 15, round: 24, spread: 20, tuck: 14, press: 12, velum: 20, voice: 6, tl: 15, rr: 15, th: 14 }, TW = [11, 14, 18, 20, 20, 20];
  const blur = (x, w) => { const r = Math.ceil(w * 3 / DT), k = [], n = x.length, y = new Float64Array(n); let s = 0; for (let i = -r; i <= r; i++) { const v = Math.exp(-.5 * (i * DT / w) ** 2); k.push(v); s += v; } for (let i = 0; i < n; i++) { let v = 0; for (let j = -r; j <= r; j++) v += k[j + r] * x[Math.max(0, Math.min(n - 1, i + j))]; y[i] = v / s; } return y; };
  const soft = v => v < .04 ? (v < -.04 ? 0 : (v + .04) ** 2 / .16) : v > .96 ? (v > 1.04 ? 1 : 1 - (1.04 - v) ** 2 / .16) : v; // rounded corners at 0 and 1
  const bake = K => {
    const t0 = K[0].t - 60, n = Math.ceil((K[K.length - 1].t + 60 - t0) / DT) + 1, raw = [], C = {}; for (let i = 0; i < n; i++) raw.push(at(K, t0 + i * DT));
    for (const c of KEYS) C[c] = raw.map(p => p[c]);
    for (let i = 0; i < n; i++) { const z = Math.max(0, C.press[i] - .82) / .18; if (z > 0) { C.press[i] += .35 * z; C.open[i] -= .22 * z; } const q = Math.max(0, C.tuck[i] - .85) / .15; if (q > 0) C.tuck[i] += .2 * q; }
    // rounding is prepared up to 150 ms ahead, wherever lips and tongue tip are free (Lo 2023, Noiray 2011)
    const R = C.round.slice(); for (let i = 0; i < n; i++) { const p = raw[i], free = 1 - Math.min(1, Math.max(p.tuck, p.tl, p.rr, p.th, p.spread * 1.6)); /* also on shut lips: they push out more and more toward the o or u, then pop open */ if (free > 0) { let m = R[i]; for (let j = 1; j <= 37 && i + j < n; j++) m = Math.max(m, R[i + j] * (1 - (p.press > .5 ? (j / 38) ** 3 : j / 38))); C.round[i] = R[i] + (m - R[i]) * free * (p.press > .5 ? 1 : .75); } }
    // f: the lower lip is on its way to the teeth long before the hiss is heard (lips lead by about 190 ms between vowels: Chandrasekaran et al. 2009)
    const TK = C.tuck.slice(); for (let i = 0; i < n; i++) { const free = 1 - Math.min(1, Math.max(raw[i].press, raw[i].tl, raw[i].rr * .6, raw[i].th)); if (free > 0) for (let j = 1; j <= 32 && i + j < n; j++) { const v = TK[i + j] * (1 - LA.smooth(0, 33, j)) * .8 * free; if (v > C.tuck[i]) C.tuck[i] = v; } }
    // the soft roof opens early for m and n
    const V = C.velum.slice(), S0 = Math.round((0 - t0) / DT); for (let i = S0; i < n; i++) if (raw[i].voice > .5) for (let j = 1; j <= 11 && i + j < n; j++) C.velum[i] = Math.max(C.velum[i], V[i + j]);
    for (const c of KEYS) { C[c] = blur(C[c], WIDTH[c]); for (let i = 0; i < n; i++) C[c][i] = soft(C[c][i]); }
    /* the tongue is one soft muscle: the tip leads and the back follows a few ms later; it never stops dead, but on a vowel it already drifts
       towards the next sound; after it lets go, tip and blade swing a little past their place and settle */
    const H = blur(raw.map((_, i) => { const t = t0 + i * DT; let a = null, b = null; for (const q of K) if (q.t <= t) a = q; else { b = q; break; } return a && b ? ((a.hold || 0) + ((b.hold || 0) - (a.hold || 0)) * (t - a.t) / Math.max(1, b.t - a.t)) : 0; }), 10);
    const LAG = [-10, -5, 0, 5, 10, 14], T = TW.map((w, k) => [0, 1].map(d => { const x = raw.map(p => p.tongue[k][d]), near = blur(x, w), wide = blur(x, 46), n2 = near.length; return near.map((_, i) => { const j = Math.max(0, Math.min(n2 - 1, i - LAG[k] / DT)), f = Math.floor(j), g = Math.min(n2 - 1, f + 1), a = near[f] + (near[g] - near[f]) * (j - f), h = Math.min(1, H[i] * 1.15); const v = k < 2 ? a + .14 * (a - wide[i]) : a + .34 * (wide[i] - a); return near[i] * h + v * (1 - h); }); }));
    const B = { t0, n, C, T }; if (LA.keyWeights) { B.w = {}; for (let i = 0; i < n; i++) { const p = {}; for (const c of KEYS) p[c] = C[c][i]; const w = LA.keyWeights(p); for (const k in w) (B.w[k] = B.w[k] || new Float64Array(n))[i] = w[k]; } for (const k in B.w) B.w[k] = blur(B.w[k], 12); }
    return B;
  };
  // the picture for one moment: a soft average of the moments just before and after it, so quick sounds (t, rr) flow through in-between shapes
  // instead of snapping. For p, b and m the lips start closing early, really meet, and part gently, however fast the word is, as people do
  const TAPS = [[-56, .2], [-42, .42], [-28, .7], [-14, .92], [0, 1], [14, .92], [28, .7], [42, .42], [56, .2]], SEAL = 130;
  LA.ease = slow => slow <= 1.2 ? 1 : Math.min(2.1, .62 + .52 * Math.sqrt(slow)); // slow speech: everything eases in and out over a longer time
  LA.soft = (K, near0, f) => {
    const near = f > 1 ? ms => near0(ms * f) : near0;
    let o = null, sum = 0; for (const [ms, w] of TAPS) { const p = LA.poseAt(K, near(ms)); sum += w; o = o ? LA.mix(o, p, w / sum) : p; }
    // how near is the closing before and the one after; when two come close together (mamá, papá) each takes less time, so the vowel between still opens
    // every closing has its own reach on each side, worked out from the gap to its neighbour, so nothing switches from one picture to the next
    const D = [], runs = []; for (let d = -210; d <= 210; d += 7) D.push([d, LA.poseAt(K, near(d))]);
    for (let i = 0; i < D.length; i++) { const v = D[i][1].press, u = i ? D[i-1][1].press : v, on = v > .64, was = u > .64, x = on !== was ? D[i-1][0] + 7 * (.64 - u) / (v - u) : 0; if (on && (!was || !i)) runs.push({ a: i ? x : -999, b: 999 }); if (!on && was) runs[runs.length-1].b = x; }
    const reach = gap => Math.max(30, Math.min(SEAL, gap * .68)); let e = 0, W = 0, shut = null;
    runs.forEach((q, i) => { let top = 0, sw = 0, P = null; for (const [d, p] of D) if (d > q.a - 1 && d < q.b + 1) { top = Math.max(top, p.press); const w = LA.smooth(.62, .85, p.press) * (1 - Math.abs(d) / 217) ** 2 + 1e-6; sw += w; P = P ? LA.mix(P, p, w / sw) : p; }
      const z = Math.max(0, q.a, -q.b), gap = q.b < 0 ? (runs[i+1] ? runs[i+1].a - q.b : 999) : q.a > 0 ? (runs[i-1] ? q.a - runs[i-1].b : 999) : 999;
      const v = (1 - LA.smooth(0, reach(gap), z)) * LA.smooth(.62, .8, top); if (!P || v < 1e-4) return; e = Math.max(e, v); const w = v ** 3; W += w; shut = shut ? LA.mix(shut, P, w / W) : P; });
    return shut ? LA.mix(o, shut, e) : o;
  };
  LA.poseAt = function (K, t) {
    const B = K.B || Object.defineProperty(K, 'B', { value: bake(K) }).B, x = Math.max(1, Math.min(B.n - 3, (t - B.t0) / DT)), i = Math.floor(x), f = x - i;
    const g = a => { const p = a[i - 1], q = a[i], r = a[i + 1], s = a[i + 2]; return q + .5 * f * (r - p + f * (2 * p - 5 * q + 4 * r - s + f * (3 * (q - r) + s - p))); }, o = {};
    for (const c of KEYS) o[c] = Math.max(0, Math.min(1, g(B.C[c]))); o.tongue = B.T.map(a => [g(a[0]), g(a[1])]); if (B.w) { o.w = {}; for (const k in B.w) o.w[k] = Math.max(0, g(B.w[k])); } return o;
  };
  const at = function (K, t) {
    if (t <= K[0].t) return K[0].pose;
    for (let i = 1; i < K.length; i++) if (t <= K[i].t) {
      const a = K[i-1], b = K[i]; let f = (t - a.t) / Math.max(1, b.t - a.t); f = f*f*f*(10-15*f+6*f*f); // the smoothest way from one place to the next (minimum jerk, Flash & Hogan 1985)
      return a.pose === b.pose ? a.pose : LA.mix(a.pose, b.pose, f);
    }
    return K[K.length-1].pose;
  };
  LA.segAt = (tl, t) => { const S = tl.segs; if (t < 0 || t > tl.total) return -1; for (let i = 0; i < S.length; i++) if (t < S[i].t1) return i; return -1; };

  // tongue surface as a smooth line that can touch but never pass through the roof
  LA.velumY = (x, v) => { const y = LA.palY(x); return x <= 250 ? y : y + v * (x - 250) * .62; };
  // the roof seen in the lifelike side picture lies a little higher in front than the line above: how much, and the surface of the tongue carried up to it where it comes close
  const RIDGE = [[118,0],[127,9],[133,10],[139,10],[145,8.5],[150,6.5],[155,3.5],[161,0]];
  LA.roofLift = x => { for (let i = 1; i < RIDGE.length; i++) { const a = RIDGE[i-1], b = RIDGE[i]; if (x >= a[0] && x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return 0; };
  LA.toRoof = (top, velum) => top.map(q => { const l = LA.roofLift(q[0]); return l ? [q[0], q[1] - l * (1 - LA.smooth(2, 18, q[1] - LA.velumY(q[0], velum || 0)))] : q; });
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
