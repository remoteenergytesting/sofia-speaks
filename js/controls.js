/* FACE CONTROLS: each one moves its own patch of the realistic face. 0 = at rest, 1 = full.
   A patch is [centre x, centre y, half width, half height, move x, move y, grow, shade]; grow swells (+) or draws in (-) the patch,
   shade lights (+) or darkens (-) the skin like a fold would. L / R = left / right side of the picture. Picture is 1024 wide. */
(function () {
  const LA = window.LA, F = {}, mir = q => [1034 - q[0], q[1], q[2], q[3], -q[4], q[5], q[6], q[7]];
  const both = (name, ...p) => { F[name + 'L'] = p; F[name + 'R'] = p.map(mir); }, one = (name, ...p) => F[name] = p;
  // brows
  both('browIn',   [470, 368, 62, 60, 1, -13, 0, 0], [500, 330, 40, 24, 0, -2, 0, -.07]);
  both('browOut',  [385, 362, 62, 58, 0, -13, 0, 0]);
  both('browDown', [430, 370, 100, 46, 3, 10, 0, 0], [430, 388, 80, 16, 0, 0, 0, -.08]);
  one('frown', [476, 372, 52, 48, 9, 4, 0, 0], [558, 372, 52, 48, -9, 4, 0, 0], [517, 362, 15, 30, 0, 0, 0, -.2]);
  // lids
  both('wide',   [425, 390, 50, 17, 0, -5.5, 0, 0], [427, 420, 50, 14, 0, 2, 0, 0]);
  both('squint', [427, 424, 58, 24, 0, -6.5, 0, 0], [427, 440, 56, 14, 0, 0, 0, -.1], [425, 392, 46, 14, 0, 2, 0, 0]);
  // cheeks
  both('cheek', [398, 490, 72, 62, 2, -12, .05, .06], [400, 446, 60, 14, 0, 0, 0, -.09]);
  both('puff',  [392, 585, 74, 78, -8, 0, .1, .07]);
  one('suck', [400, 575, 58, 72, 9, 0, -.06, -.15], [634, 575, 58, 72, -9, 0, -.06, -.15]);
  // nose
  one('noseWrinkle', [517, 500, 78, 62, 0, -8, 0, 0], [484, 456, 20, 28, 0, 0, 0, -.14], [550, 456, 20, 28, 0, 0, 0, -.14]);
  both('flare', [474, 522, 30, 28, -5.5, -1, .06, 0]);
  one('noseTip', [517, 520, 44, 40, 0, 5, 0, 0]);
  // mouth corners and lips
  both('smile',  [441, 577, 74, 56, -10, -11, 0, 0], [398, 500, 66, 56, 0, -5, .03, .05], [418, 560, 20, 46, -4, -4, 0, -.12]);
  both('sad',    [441, 580, 62, 52, 0, 10, 0, 0], [432, 604, 22, 24, 0, 0, 0, -.12]);
  both('dimple', [434, 578, 44, 40, -6, 0, 0, 0], [424, 578, 14, 22, 0, 0, 0, -.2]);
  one('stretch', [441, 580, 70, 46, -11, 1, 0, 0], [593, 580, 70, 46, 11, 1, 0, 0]);
  one('pucker',  [447, 582, 74, 50, 12, 0, 0, 0], [587, 582, 74, 50, -12, 0, 0, 0], [517, 584, 60, 44, 0, 0, .05, .04]);
  one('lipUp',   [517, 560, 66, 34, 0, -6, 0, 0]);
  one('lipDown', [517, 612, 62, 34, 0, 6, 0, 0]);
  one('mouthX',  [517, 584, 118, 66, 9, 0, 0, 0]);
  // chin and jaw
  one('chinUp',  [521, 662, 72, 62, 0, -8, 0, 0], [521, 648, 46, 14, 0, 0, 0, -.14], [521, 676, 40, 22, 0, 0, 0, .05]);
  one('jawX',    [521, 660, 170, 110, 8, 0, 0, 0]);
  // neck, shoulders, ears
  one('neckTense', [440, 770, 40, 110, -4, 0, 0, -.1], [600, 770, 40, 110, 4, 0, 0, -.1]);
  one('swallow',   [521, 800, 48, 74, 0, -10, 0, .08]);
  one('shoulders', [200, 1000, 330, 210, 0, -13, 0, 0], [834, 1000, 330, 210, 0, -13, 0, 0]);
  both('ear', [318, 470, 42, 96, -2.5, -5, 0, 0]);
  // overall strength: a guide has to be seen, so a little more than life
  for (const k in F) F[k] = F[k].map(q => q.map((v, i) => i < 4 ? v : v * (i < 6 ? (/^(wide|squint|brow)/.test(k) ? 1.35 : 1.6) : 1.35)));
  LA.FACE_FIELDS = F;
  // these are worked out in the player itself
  LA.FACE_OTHER = ['browL', 'browR', 'blink', 'blinkL', 'blinkR', 'grin', 'gazeX', 'gazeY', 'yaw', 'pitch', 'roll', 'breath'];
  LA.FACE_CONTROLS = Object.keys(F).concat(LA.FACE_OTHER);
  // while she speaks the sounds own the mouth, so these step back
  LA.MOUTH_CONTROLS = new Set(['smileL', 'smileR', 'sadL', 'sadR', 'dimpleL', 'dimpleR', 'stretch', 'pucker', 'lipUp', 'lipDown', 'mouthX', 'chinUp', 'jawX', 'puffL', 'puffR', 'suck']);
})();
