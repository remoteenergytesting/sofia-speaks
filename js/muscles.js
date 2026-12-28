/* MUSCLES: which muscles a sound uses, how the rest of the face goes along, when brows and head move, and an endless supply of tiny face movements.
   Where the numbers come from: FACE-MOVEMENTS.md. */
(function (g) {
  const LA = g.LA = g.LA || {}, cl = x => Math.max(0, Math.min(1, x));
  // how hard each speech muscle works in a mouth position (0..1). Read by the side view, which lights them up
  LA.muscles = function (p) {
    let hi = p.tongue[1]; for (let i = 2; i < 5; i++) if (p.tongue[i][1] < hi[1]) hi = p.tongue[i];
    const high = cl((206 - hi[1]) / 48), back = cl((hi[0] - 188) / 55), tip = cl(Math.max(p.tl, p.rr, p.th * .6));
    return { lipRing: Math.max(p.round, p.press), chin: Math.max(p.press * .8, p.round * .5, p.tuck * .5), corners: p.spread, tongueFront: high * (1 - .55 * back), tongueBack: high * back, tongueDown: cl((1 - high) * 1.1), tip, softRoof: 1 - p.velum, jawOpen: p.jaw };
  };
  // the face goes along with every sound: lips, chin, cheeks, nose, neck and throat
  LA.speechFace = function (p) {
    const on = cl((p.open + p.press + p.tuck) * 6), o = cl(p.open), r = cl(p.round), s = cl(p.spread), b = cl(p.press), f = cl(p.tuck), m = LA.muscles(p), nose = p.velum * p.voice, fl = r * (1 - o * .6), up = Math.max(p.tl, p.rr), S = {};
    const two = (k, v) => { S[k + 'L'] = v; S[k + 'R'] = v * .94; };
    S.pressLips = .55 * b; S.chinUp = .3 * b + .3 * fl + .3 * f; S.chinDimple = .5 * b + .4 * fl; two('puff', .14 * b); two('dimple', .15 * b);
    S.funnel = .3 * fl; S.philtrum = .5 * r; S.suck = .4 * fl; S.noseNarrow = .3 * r; two('cornerIn', .55 * f); S.lipBite = .65 * f;
    two('cornerOut', .2 * s * on ); two('cheek', .3 * s * on); two('nasolabial', .25 * s * on + .2 * f); two('crow', .3 * s * on); two('underEye', .3 * s * on); two('platysma', .4 * s * on + .15 * o); 
    two('lowerLip', .45 * o * (1 - r) + .3 * up + .25 * (o < .24 && !r ? s * 2 : 0)); two('upperLip', .3 * o * (1 - r)); S.chinDown = .35 * p.jaw; two('jowl', -.4 * p.jaw); S.noseTip = .3 * p.jaw + .25 * r; two('temple', .3 * (1 - p.jaw) * b);
    two('flare', .4 * nose * on); S.swallow = (.45 * m.tongueBack + .35 * m.tongueFront) * on; S.throatLow = .4 * (m.tongueDown + r * .5) * on * (1 - b);
    return S;
  };
  // rolled r: 0 = tip on the ridge, 1 = tip away. About 15 beats a second on screen: real tongues do 25 to 30, too quick for a screen to show
  LA.beat = 66; // ms for one beat of a rolled r: about 40 in normal speech (measured: 36, but a 60-picture screen cannot show that evenly), longer when she speaks slowly
  LA.flutter = t => (.5 - .5 * Math.cos(t / LA.beat * 2 * Math.PI)) ** .8;
  // brows rise a moment before the strong syllable starts, the head dips with it (measured in the studies)
  LA.prosody = function (tl, t) {
    let brow = 0, nod = 0; const bump = (a, b, c) => t <= a || t >= c ? 0 : t < b ? LA.smooth(a, b, t) : 1 - LA.smooth(b, c, t);
    if (!tl.strong) { tl.strong = []; tl.words.forEach((w, wi) => { const st = w.syls.findIndex(s => s.stress); if (st < 0) return; const S = tl.segs.filter(s => s.w === wi && s.s === st && s.p !== '_'); if (!S.length) return; const v = S.find(s => LA.PHONES[s.p].type === 'vowel') || S[0]; const last = tl.strong[tl.strong.length - 1]; if (last && S[0].t0 - last.a < 420) return; tl.strong.push({ a: S[0].t0, v: (v.t0 + v.t1) / 2, z: v.t1, k: [1, .7, .85][tl.strong.length % 3] }); }); }
    for (const q of tl.strong) { brow = Math.max(brow, q.k * bump(q.a - 60, q.a + 90, q.z + 260)); nod = Math.max(nod, q.k * bump(q.a - 20, q.v + 20, q.z + 240)); }
    return { brow, nod };
  };
  /* TINY MOVEMENTS. Each part of the face has a list of things its muscles can do; one from each part together makes one unique movement.
     name|controls. * = she can do it, but it looks cross or disgusted, so a kind teacher never picks it by herself. */
  const two = s => s.replace(/(\w+)2 (\S+)/g, '$1L $2 $1R $2');
  const R = {
    brows: `inner up|browIn2 .7;inner left up|browInL .7;inner right up|browInR .7;outer up|browOut2 .6;outer left up|browOutL .8;outer right up|browOutR .8;all up|browL .6 browR .6;all up, lines|browL .7 browR .7 forehead .8;left up|browL .6;right up|browR .6;middle up|browMid2 .7;ends up|browTail2 .8;left end up|browTailL .9;right end up|browTailR .9;ends down|browDrop2 .5;together|frown .4;together and up|frown .35 browIn2 .5;scalp|scalp .9;*down|browDown2 .7 procerus .6`,
    eyes: `upper lids up|lidUp2 .7;left lid up|lidUpL .8;right lid up|lidUpR .8;lower lids tight|lidTight2 .7;left lower lid|lidTightL .8;right lower lid|lidTightR .8;lids heavy|lidDroop2 .6;narrow|squint2 .5;wide|wide2 .7;half blink|blink .45;left flutter|blinkL .35;right flutter|blinkR .35;look a little left|gazeX -.35;look a little right|gazeX .35;look a little up|gazeY -.35;look a little down|gazeY .4`,
    cheeks: `raise|cheek2 .6;left raise|cheekL .7;right raise|cheekR .7;outer corners|crow2 .8;left outer corner|crowL .9;right outer corner|crowR .9;under the eyes|underEye2 .9;folds|nasolabial2 .5;left fold|nasolabialL .4;right fold|nasolabialR .4;temples|temple2 .9;jaw muscles|jawClench2 .7;left jaw muscle|jawClenchL .8;right jaw muscle|jawClenchR .8;fill|puff2 .35;hollow|suck .4`,
    nose: `nostrils wide|flare2 .5;left nostril|flareL .55;right nostril|flareR .55;nostrils narrow|noseNarrow .7;tip down|noseTip .55;small wrinkle|noseWrinkle .35;*left sneer|sneerL .8;*right sneer|sneerR .8`,
    lips: `corners up|smile2 .4;left corner up|smileL .5;right corner up|smileR .5;corners sharp up|sharpUp2 .45;left sharp up|sharpUpL .5;right sharp up|sharpUpR .5;corners in|cornerIn2 .5;left in|cornerInL .6;right in|cornerInR .6;corners out|cornerOut2 .5;left out|cornerOutL .6;right out|cornerOutR .6;dimples|dimple2 .6;left dimple|dimpleL .7;right dimple|dimpleR .7;upper lip up|upperLip2 .35;lower lip down|lowerLip2 .35;press|pressLips .6;tighten|tighten .7;roll in|lipSuck .6;push out|funnel .4;pucker|pucker .4;lower lip in|lipBite .5;groove|philtrum .9;shift left|mouthX -.4;shift right|mouthX .4;open a little|grin .25;*corners down|sad2 .6;*left up in contempt|upperLipL .7 nasolabialL .6`,
    chin: `up|chinUp .5;skin|chinDimple .9;down|chinDown .6;forward|jawForward .7;left|jawX -.4;right|jawX .4;tongue in left cheek|tongueInL .6;tongue in right cheek|tongueInR .6`,
    body: `nod|pitch .3;lift|pitch -.3;turn left|yaw -.35;turn right|yaw .35;tilt left|roll -.02;tilt right|roll .02;closer|near .6;back|near -.5;slide left|side -.5;slide right|side .5;swallow|swallow .9;neck|platysma2 .7;left neck|platysmaL .8;right neck|platysmaR .8;shoulders|shoulders .5;left shoulder|shoulderL .6;right shoulder|shoulderR .6;ears|ear2 .8;throat down|throatLow .8`
  };
  const M = LA.MICRO = {}; for (const k in R) M[k] = R[k].split(';').map(l => { const [n, c] = l.split('|'), w = two(c + ' ').trim().split(/\s+/), o = {}; for (let i = 0; i < w.length; i += 2) o[w[i]] = +w[i + 1]; return { name: n.replace('*', ''), kind: n[0] !== '*', c: o }; });
  LA.MICRO_PARTS = Object.keys(M);
  // every part may also rest: that is the "+ 1". Head and body are left out of the count of faces
  LA.microCount = kind => LA.MICRO_PARTS.filter(k => k !== 'body').reduce((n, k) => n * (M[k].filter(x => !kind || x.kind).length + 1), 1) - 1;
  // number -> one movement: {name, c}. Every number is a different mix
  LA.microAt = function (n) { const c = {}, name = []; n++; for (const k of LA.MICRO_PARTS) { if (k === 'body') continue; const l = M[k].length + 1, i = n % l; n = Math.floor(n / l); if (i) { const m = M[k][i - 1]; name.push(k + ': ' + m.name); for (const q in m.c) c[q] = (c[q] || 0) + m.c[q]; } } return { name: name.join(', '), c }; };
  // one to three parts at a time, small and quick, never the same mix twice in a row of 400
  const seen = [], pick = a => a[Math.floor(Math.random() * a.length)];
  LA.microPick = function (talking, mood) {
    for (let tries = 0; tries < 12; tries++) {
      const parts = LA.MICRO_PARTS.filter(k => !(talking && (k === 'lips' || k === 'chin')) && (k !== 'body' || Math.random() < .5)), n = 1 + Math.floor(Math.random() * 3), use = [], c = {}; while (use.length < n) { const k = pick(parts); if (!use.includes(k)) use.push(k); }
      const id = use.sort().map(k => { const m = pick(M[k].filter(x => x.kind)); for (const q in m.c) c[q] = (c[q] || 0) + m.c[q]; return k + m.name; }).join('+'); if (seen.includes(id)) continue; seen.push(id); if (seen.length > 400) seen.shift();
      const a = .45 + Math.random() * .5, o = {}; for (const q in c) o[q] = c[q] * a * (mood === 'l' ? .7 : 1); return { name: id, base: id, ms: 260 + Math.random() * 640, steps: [o], when: 'ilthe' };
    } return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
