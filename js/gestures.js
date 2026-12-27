/* SMALL GESTURES. One line each:  name | when | milliseconds | step > step > ...   A step lists controls and how far (0 to 1, may be negative).
   Every gesture starts and ends at rest. "when": i waiting, l listening, t talking, h pleased, e encouraging.
   Gestures that are not the same on both sides also get a mirrored twin; all get a soft and a full version. */
(function () {
  const LA = window.LA, SRC = `
soft smile|ihe|2600|smileL .45 smileR .45 cheekL .2 cheekR .2|
half smile|ih|2200|smileL .5 cheekL .25 dimpleL .3|
warm smile|h|2800|smileL .8 smileR .8 cheekL .6 cheekR .6 squintL .45 squintR .45|
big proud smile|h|3000|browL .3 browR .3 smileL .6 smileR .6 > smileL 1 smileR 1 cheekL .9 cheekR .9 squintL .6 squintR .6|
smile that grows|ih|3400|smileL .2 smileR .2 > smileL .5 smileR .45 cheekL .2 cheekR .2 > smileL .8 smileR .8 cheekL .5 cheekR .5|
smile with the eyes only|ilh|2200|squintL .5 squintR .5 cheekL .35 cheekR .35|
smile and tilt|ihe|3000|smileL .55 smileR .55 roll .035 cheekL .3 cheekR .3|
smile and nod|he|2000|smileL .6 smileR .6 pitch .5 > smileL .6 smileR .6 pitch -.15 > smileL .5 smileR .5 pitch .3|
one dimple|ih|1700|dimpleL .8 smileL .25|
both dimples|ih|1900|dimpleL .7 dimpleR .7 smileL .2 smileR .2|
held back smile|ih|2300|dimpleL .5 dimpleR .5 chinUp .4 cheekL .3 cheekR .3|
brow flash|ilthe|700|browL .8 browR .8|
slow brow lift|ilt|1600|browL .5 browR .5|
one brow up|il|1500|browOutL .9 browL .3|
one brow, curious|l|2100|browOutL 1 browL .4 roll .03 browDownR .25|
inner brows up|le|1800|browInL .8 browInR .8|
kind brows|e|2400|browInL .35 browInR .35 browL .2 browR .2 smileL .5 smileR .5 roll .025|
outer brows up|it|1000|browOutL .6 browOutR .6|
small frown, thinking|il|1900|frown .55 browDownL .3 browDownR .3|
focus|l|2300|frown .3 squintL .4 squintR .4|
frown then clear|l|2400|frown .6 browDownL .3 browDownR .3 > browL .5 browR .5|
brow ripple|i|1400|browOutL .6 > browInL .5 browInR .4 > browOutR .6|
uneven brows|i|1700|browL .4 browR .1 browOutL .3|
eyes a bit wider|lt|1000|wideL .6 wideR .6|
bright eyes|lhe|1500|wideL .7 wideR .7 browL .45 browR .45 smileL .3 smileR .3|
surprise, pleased|h|1700|wideL 1 wideR 1 browL 1 browR 1 > smileL .8 smileR .8 cheekL .5 cheekR .5|
soft squint|il|1600|squintL .45 squintR .45|
one eye narrows|i|1300|squintL .6 cheekL .3|
slow blink|ile|900|blink .5 > blink 1 > blink .4|
double blink|il|700|blink 1 > blink 0 > blink 1|
heavy lids|i|1500|blink .3|
wink|h|650|blinkL 1 cheekL .7 smileL .6 squintL .5|
friendly wink and smile|h|1500|smileL .5 smileR .3 > blinkL 1 cheekL .8 smileL .8 smileR .3 > smileL .6 smileR .4|
look up, thinking|i|2100|gazeY -.9 gazeX .4 browL .25 browR .25|
look aside|i|1500|gazeX .9|
look aside and back twice|i|2400|gazeX .7 > gazeX 0 > gazeX .5|
look down, then up|i|1900|gazeY .8 blink .2 > gazeY -.1 browL .3 browR .3|
look at your mouth|l|1900|gazeY .55|
check both your eyes|l|1500|gazeX .22 > gazeX -.22 > gazeX .15|
eyes lead, head follows|i|2600|gazeX .8 > gazeX .4 yaw .5 > yaw .4|
eyes sweep|i|2300|gazeX -.7 > gazeX 0 gazeY -.3 > gazeX .7|
glance down|it|900|gazeY .6|
small nod|lte|900|pitch .5 > pitch -.1|
double nod|le|1500|pitch .55 > pitch -.1 > pitch .4 > pitch -.05|
slow yes|le|2200|pitch .6 smileL .3 smileR .3 > pitch -.2 > pitch .4 smileL .3 smileR .3|
three quick nods|h|1700|pitch .45 > pitch -.1 > pitch .45 > pitch -.1 > pitch .35|
chin lift|it|1200|pitch -.45|
chin lift, go on|le|1400|pitch -.4 browL .6 browR .6 wideL .3 wideR .3|
head tilt|ile|2600|roll .045|
listening tilt|l|3200|roll .04 yaw .25 browL .25 browR .2|
tilt and squint|l|2200|roll .035 squintL .3 squintR .3 frown .2|
turn a little|i|2400|yaw .55|
turn and look back|i|2800|yaw .6 gazeX .5 > yaw .4 gazeX -.5|
lean closer|l|2600|pitch .35 wideL .3 wideR .3|
settle the head|i|1900|roll .025 pitch .25 > roll -.012 pitch -.1|
tiny shake, never mind|e|1500|yaw .3 smileL .4 smileR .4 > yaw -.3 smileL .4 smileR .4 > yaw .2 smileL .3 smileR .3|
sway|i|3400|roll .02 yaw .25 > roll -.02 yaw -.25|
press lips softly|il|1200|chinUp .4 dimpleL .25 dimpleR .25|
lips to one side|i|1500|mouthX .8 dimpleL .2|
small pout|i|1400|pucker .6 chinUp .3|
pucker and release|i|1300|pucker .8 > stretch .2|
lips stretch|i|1200|stretch .6|
lip corner twitch|i|600|smileL .4|
corners down, not bad|he|1700|sadL .6 sadR .6 chinUp .7 browL .5 browR .5 pitch .3|
tight corner|i|1100|dimpleL .7|
moisten the lips|i|1500|pucker .3 chinUp .3 > stretch .35|
upper lip lift|i|800|lipUp .6 noseWrinkle .15|
lower lip drop|i|900|lipDown .5|
thoughtful mouth|il|2200|mouthX .5 pucker .4 gazeY -.4 gazeX .4|
nose scrunch|ih|1100|noseWrinkle .8 cheekL .4 cheekR .4 squintL .3 squintR .3|
happy scrunch|h|1700|noseWrinkle .7 smileL .8 smileR .8 cheekL .7 cheekR .7 squintL .5 squintR .5|
nostrils flare|i|900|flareL .8 flareR .8|
one nostril|i|600|flareL .7|
breath in through the nose|i|2000|flareL .6 flareR .6 shoulders .5 breath .6|
sniff|i|700|flareL -.5 flareR -.5 noseWrinkle .35|
nose tip dips|t|700|noseTip .6|
cheeks lift|ih|1400|cheekL .6 cheekR .6|
one cheek lifts|i|1100|cheekL .7|
cheeks puff|i|1500|puffL .7 puffR .7 chinUp .2|
one cheek puffs|i|1200|puffL .8|
cheeks draw in|i|1300|suck .7 pucker .3|
air moves cheek to cheek|i|1900|puffL .8 > puffR .8|
chin bunches|i|1000|chinUp .7|
jaw shifts|i|1300|jawX .6|
jaw loosens|i|1900|jawX .4 > jawX -.4|
swallow|il|1100|swallow 1 chinUp .25 pitch .1|
swallow and blink|il|1200|swallow .9 blink .8 chinUp .2|
neck tightens|i|1100|neckTense .8|
neck stretch|i|2600|roll .05 neckTense .6 > roll -.02|
shoulders rise and fall|i|2600|shoulders .8 breath .6|
small shrug|e|1500|shoulders 1 browL .6 browR .6 sadL .3 sadR .3 roll .02|
sigh|i|3000|shoulders .7 breath 1 flareL .4 flareR .4 > shoulders -.25 lipDown .2 blink .3|
ears move back|ih|900|earL .9 earR .9 browL .15 browR .15|
one ear|i|700|earL 1|
ears with a smile|h|1500|earL .8 earR .8 smileL .6 smileR .6 cheekL .4 cheekR .4|
ears perk, listening|l|1300|earL 1 earR 1 wideL .4 wideR .4 browL .3 browR .3|
beat, brows|t|520|browL .55 browR .55|
beat, nod|t|560|pitch .5|
beat, nod and brows|t|600|pitch .4 browL .5 browR .45|
beat, one brow|t|560|browOutL .6 browL .3|
beat, eyes|t|500|wideL .55 wideR .55|
beat, tilt|t|900|roll .022 pitch .2|
beat, turn|t|900|yaw .35|
beat, squint|t|600|squintL .4 squintR .4|
beat, frown|t|600|frown .35|
beat, head up|t|600|pitch -.35 browL .3 browR .3|
beat, nose|t|500|flareL .4 flareR .4 noseWrinkle .15|
you can do it|e|2400|browInL .25 browInR .25 browL .3 browR .3 smileL .6 smileR .6 pitch .35 > smileL .6 smileR .6 pitch -.15|
almost there|e|2200|squintL .5 squintR .5 smileL .35 smileR .2 roll .03|
try again, invitation|e|2000|browL .7 browR .7 pitch -.3 smileL .4 smileR .4 roll -.02|
patient look|le|2800|smileL .3 smileR .3 roll .02 blink .12|
well done nod|h|2100|pitch .6 blink .5 smileL .6 smileR .6 > pitch -.1 smileL .8 smileR .8 cheekL .5 cheekR .5|
laugh without sound|h|2200|grin .9 cheekL .5 cheekR .5 squintL .5 squintR .5 shoulders .5 > grin 1 pitch -.3 cheekL .7 cheekR .7 squintL .6 squintR .6 shoulders 1 > grin .7 pitch .2 cheekL .4 cheekR .4 shoulders .3|
open smile|h|2600|grin .8 cheekL .3 cheekR .3 squintL .3 squintR .3|
open smile, nod|h|2300|grin .7 pitch .5 browL .4 browR .4 > grin .9 pitch -.2 squintL .4 squintR .4|
quick flash of a smile|ihe|1300|grin .45 squintL .2 squintR .2|
delighted|h|2300|browL .8 browR .8 wideL .5 wideR .5 smileL .9 smileR .9 cheekL .6 cheekR .6 roll .025|`;
  const G = LA.GESTURES = [], flip = { gazeX: 1, yaw: 1, roll: 1, mouthX: 1, jawX: 1 };
  const twin = s => Object.fromEntries(Object.entries(s).map(([k, v]) => { const m = k.match(/^(.*)([LR])$/); return flip[k] ? [k, -v] : m ? [m[1] + (m[2] === 'L' ? 'R' : 'L'), v] : [k, v]; }));
  const same = (a, b) => a.every((s, i) => { const t = b[i], K = new Set([...Object.keys(s), ...Object.keys(t)]); return [...K].every(k => Math.abs((s[k] || 0) - (t[k] || 0)) < .11); });
  LA.GESTURE_LINES = SRC.trim().split('\n').length;
  SRC.trim().split('\n').forEach(l => { const [name, when, ms, st] = l.split('|'), steps = st.split('>').map(s => { const w = s.trim().split(/\s+/), o = {}; for (let i = 0; i < w.length; i += 2) o[w[i]] = +w[i+1]; return o; });
    const kinds = [[name, steps]], tw = steps.map(twin); if (!same(steps, tw)) kinds.push([name + ', other side', tw]);
    kinds.forEach(([n, s]) => [['soft', .6, 1.15], ['full', 1, 1]].forEach(([q, k, d]) => G.push({ name: n + ' (' + q + ')', base: name, when, ms: ms * d, soft: q === 'soft', steps: s.map(o => Object.fromEntries(Object.entries(o).map(([c, v]) => [c, (/^blink/.test(c) ? v : v * k)]))) }))); });
  // value of every control at u (0..1) of a gesture: rest > step 1 > ... > rest, with short holds
  LA.gestureAt = function (g, u, out) {
    const n = g.steps.length, x = Math.max(0, Math.min(1, u)) * (n + 1), i = Math.min(n, Math.floor(x)), f = LA.smooth(.08, .8, x - i), a = g.steps[i-1] || {}, b = g.steps[i] || {};
    for (const c in a) out[c] = (out[c] || 0) + a[c] * (1 - f); for (const c in b) out[c] = (out[c] || 0) + b[c] * f; return out;
  };
})();
