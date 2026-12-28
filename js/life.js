/* LIFE: what a living face does by itself and along with speech. One source for both views, so the front and the side always move together.
   Rules (sources in FACE-MOVEMENTS.md): nobody is ever completely still; the head moves with the voice; stressed words get bigger, quicker movements and the brows
   start a little before them; blinks fall in the pauses and no two are alike. Everything runs through smooth curves: no jumps, no steps. */
(function (g) {
  const LA = g.LA = g.LA || {}, cl = (x, a, b) => Math.max(a, Math.min(b, x)), h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  // smooth wandering between -1 and 1: a new aim every `period` ms, joined by curves without corners
  const drift = LA.drift = (t, period, seed) => { const x = t / period + seed * 17.3, i = Math.floor(x), f = x - i, u = f * f * f * (f * (f * 6 - 15) + 10); return h1(i + seed * 101) * (1 - u) + h1(i + 1 + seed * 101) * u; };
  // what the upper face does on a strong word. One of these, never the same twice in a row
  const both = s => { const o = {}; s.trim().split(/\s+/).forEach((q, i, a) => { if (i % 2) return; const v = +a[i + 1]; if (/2$/.test(q)) { o[q.slice(0, -1) + 'L'] = v; o[q.slice(0, -1) + 'R'] = v * .88; } else o[q] = v; }); return o; };
  const EXPR = LA.TALK_FACES = [
    'browL .8 browR .68 forehead .75 lidUp2 .4 scalp .4',                       // brows up, forehead lines
    'browIn2 .75 browMid2 .35 forehead .6 lidUp2 .25',                          // inner brows up, warm
    'squint2 .75 lidTight2 .7 crow2 .9 underEye2 .8 cheek2 .5',                  // eyes narrow, crinkles at the corners
    'browMid2 .7 browTail2 .5 wide2 .45 forehead .45 temple2 .4',               // eyes a little wider
    'frown .3 lidTight2 .45 browIn2 .3 squint2 .25 underEye2 .4',               // thinking hard, kind
    'cheek2 .7 crow2 .8 squint2 .55 underEye2 .6 browMid2 .35 browIn2 .25 nasolabial2 .2', // smiling with the eyes
    'browL .85 browOutL .4 browR .3 forehead .4 squintR .25',                   // one brow
    'browOut2 .5 browIn2 .5 browTail2 .4 lidUp2 .4 cheek2 .3 scalp .4 forehead .5'
  ].map(both);
  // blinks: [name, closing ms, shut ms, opening ms, how far, how often]
  const BLINKS = LA.BLINKS = [['quick', 85, 15, 190, 1, 5], ['soft', 105, 10, 240, .86, 4], ['slow', 150, 45, 380, 1, 2], ['half', 90, 0, 210, .5, 2], ['double', 80, 15, 170, 1, 1]];
  LA.Life = function (rnd = Math.random) {
    let next = 0, blinks = [], lastKind = '', due = 0, was = 0, talk = 0, expr = 0, last = 0, lead = 0; const cur = {}, pos = {}, vel = {};
    const lid = (b, t) => { const e = t - b.t; if (e < 0) return 0; if (e < b.c) { const u = e / b.c; return b.k * u * u * (3 - 2 * u); } if (e < b.c + b.h) return b.k; const u = cl((e - b.c - b.h) / b.o, 0, 1); return b.k * Math.pow(1 - u, 2.2) * (1 + 1.2 * u); }; // shuts quickly, opens slower and slower
    const pick = () => { let r = rnd() * BLINKS.reduce((a, b) => a + (b[0] === lastKind ? 0 : b[5]), 0); for (const b of BLINKS) { if (b[0] === lastKind) continue; r -= b[5]; if (r <= 0) return b; } return BLINKS[0]; };
    const go = t => { const [name, c, h, o, k] = pick(), j = () => .88 + rnd() * .26; lastKind = name; const one = at => blinks.push({ t: at, c: c * j(), h: h * j(), o: o * j(), k: k < 1 ? k * j() : 1, dx: (rnd() - .5) * 14, name }); one(t); if (name === 'double') one(t + (c + h + o) * 1.25); api.count++; };
    // t = now in ms, talking, pro = {brow, nod} from LA.prosody, open = how far the mouth is open. C = the face controls, added to
    const api = { count: 0, get blinks() { return blinks; }, step(t, talking, pro, open, C, calm, close) {
      const dt = cl(t - last, 0, 60); last = t; talk += ((talking && !calm ? 1 : 0) - talk) * (1 - Math.exp(-dt / 380)); const T = talk, D = (p, s) => calm ? 0 : drift(t, p, s);
      // blinks: about 9 a minute at rest and 13 while she talks, and while she talks they wait for a gap between words
      if (!next) next = t + 2500 + rnd() * 2500;
      if (t > next) { if (!due) due = t; if (!talking || open < .16 && pro.brow < .35 || t - due > 1500) { go(t); due = 0; next = t + (talking ? 2900 + rnd() * 3600 : 4200 + rnd() * 5200); } }
      blinks = blinks.filter(b => t - b.t < b.c + b.h + b.o + 40); let bl = 0, br = 0; for (const b of blinks) { bl = Math.max(bl, lid(b, t)); br = Math.max(br, lid(b, t - b.dx)); }
      const m = Math.min(C.blink || 0, 1); C.blink = 0; C.blinkL = Math.max(C.blinkL || 0, bl, m); C.blinkR = Math.max(C.blinkR || 0, br, m); const b = (bl + br) / 2;
      const add = (k, v) => { C[k] = (C[k] || 0) + v; }, two = (k, v, w = v * .92) => { add(k + 'L', v); add(k + 'R', w); };
      two('lidTight', .3 * b); two('crow', .12 * b); two('browDrop', .1 * b); add('gazeY', .22 * b); // the whole eye takes part in a blink
      // a strong word: brows, forehead, lids and cheeks together
      if (pro.brow > .12 && was <= .12) { let e; do e = Math.floor(rnd() * EXPR.length); while (e === expr && EXPR.length > 1); expr = e; lead = 1 + rnd() * .4; } was = pro.brow;
      const aim = EXPR[expr], B = calm ? 0 : pro.brow * lead * 1.25 * (.35 + .65 * T); for (const k in cur) if (!(k in aim)) cur[k] = spring(k, 0, dt); for (const k in aim) cur[k] = spring(k, aim[k] * B, dt); for (const k in cur) if (Math.abs(cur[k]) > .002) add(k, cur[k]);
      // between the strong words the face keeps living while she talks; at rest only a trace of it is left
      const q = (.1 + .9 * T) * (calm ? 0 : 1);
      two('browIn', .2 * q * D(1500, 1), .2 * q * D(1500, 1.2)); two('browOut', .2 * q * D(1900, 2), .18 * q * D(1900, 2.3)); add('frown', .1 * T * Math.max(0, D(2300, 3))); add('forehead', .22 * T * Math.max(0, D(1700, 1)));
      two('squint', .2 * q * D(1650, 4) + .05 * T); two('lidTight', .2 * q * D(1200, 5)); two('underEye', .3 * T * Math.abs(D(1300, 5))); two('cheek', .16 * T * D(1400, 6)); two('crow', .22 * T * Math.max(0, D(1650, 4))); two('temple', .25 * T * D(1100, 7)); two('sneer', .05 * T * D(1700, 8));
      two('smile', .045 * (1 - T) * D(4100, 9)); two('lidDroop', .1 * (1 - T) * Math.max(0, D(5200, 10)));
      // the whole face works while she talks: it scrunches (eyes narrow, crinkles, cheeks up) and opens (brows and forehead up) by turns, more on strong and open sounds. The two never pull at full strength together
      const eff = spring('eff', talking && !calm ? cl(.3 + .7 * open + .55 * pro.brow, 0, 1.15) : 0, dt, .012), turn = .5 + .5 * D(1250, 31), scr = eff * (.2 + .8 * turn), lift = eff * (1 - .85 * turn);
      if (eff > .004) { two('squint', .85 * scr); two('lidTight', .6 * scr); two('crow', 1.15 * scr); two('underEye', .85 * scr); two('cheek', .95 * scr); two('nasolabial', .26 * scr); two('browDown', .5 * scr); two('browDrop', .3 * scr); add('frown', .3 * scr); add('noseWrinkle', .16 * scr);
        two('browIn', .8 * lift); two('browMid', .7 * lift); two('browOut', .5 * lift); add('forehead', 1.1 * lift); add('scalp', .5 * lift); two('lidUp', .5 * lift); two('wide', .22 * lift); }
      // breathing: slow, in a little quicker than out, always there. Chest, shoulders, nostrils and a breath of head movement
      const ph = t / 4900 % 1, br0 = ph < .4 ? .5 - .5 * Math.cos(Math.PI * ph / .4) : .5 + .5 * Math.cos(Math.PI * (ph - .4) / .6), breath = calm ? .4 : br0 * (1 - .35 * T);
      add('breath', 1.5 * breath); add('shoulders', .42 * breath); two('flare', .34 * breath); add('neckTense', .22 * breath); add('throatLow', .3 * breath); add('pitch', -.17 * breath); add('near', .14 * breath); api.breath = breath;
      // the head is never quite still: slow wandering at rest, wider and livelier with the voice, a dip on every strong word
      const c = 1 - .55 * (close || 0), nod = spring('nod', calm ? 0 : pro.nod, dt, .0125);
      add('yaw', c * (.2 * D(4300, 11) + T * (.3 * D(1150, 12) + .14 * D(610, 13)))); add('pitch', c * (.15 * D(3700, 14) + T * (.2 * D(980, 15) + .7 * nod - .1))); add('roll', c * (.011 * D(5100, 16) + T * .02 * D(1450, 17))); add('side', c * (.3 * D(5700, 18) + T * .45 * D(1700, 19))); add('near', .12 * D(6300, 20) + .25 * T);
      return b;
    } };
    // follows its aim like a muscle: quick, soft at both ends, no overshoot
    function spring(k, to, dt, w = .019) { let x = pos[k] || 0, v = vel[k] || 0; for (let left = dt; left > 0; left -= 8) { const h = Math.min(8, left); v += (w * w * (to - x) - 2 * w * v) * h; x += v * h; } vel[k] = v; return pos[k] = x; }
    return api;
  };
})(typeof window !== 'undefined' ? window : globalThis);
