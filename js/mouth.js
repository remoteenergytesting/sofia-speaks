/* MOUTH VIEW: the head cut down the middle, seen from the side, facing left. Bones, teeth, muscle and airways are drawn in simple form; the tongue, lips, jaw and soft roof move with the same numbers as her face. */
(function () {
  const LA = window.LA; let uid = 0;
  // the lower jaw swings on a hinge near the ear
  const HX = 330, HY = 150;
  const jr = (x, y, jaw) => { const a = jaw * .15, dx = x - HX, dy = y - HY; return [HX + dx * Math.cos(a) + dy * Math.sin(a), HY - dx * Math.sin(a) + dy * Math.cos(a)]; };
  // what to look at, in plain words
  const where = P => { const s = P.spot, near = P.stop ? 'touches' : 'near'; if (P.type === 'vowel' || P.type === 'glide') return ({ a: 'Jaw drops, tongue lies low', e: 'Tongue forward, half high', 'ɛ': 'Tongue forward, middle low', i: 'Tongue high and forward', o: 'Lips round, tongue pulled back', 'ɔ': 'Lips round, tongue low and back', u: 'Lips push out, tongue high in back', j: 'Tongue high, slides away', w: 'Lips tight and round, then open' })[P.id];
      if (s === 'lips') return P.stop ? 'Lips press together' : 'Lips almost touch'; if (s === 'teeth') return 'Top teeth rest on the lip'; if (P.trill) return 'Tongue tip flutters on the ridge'; if (P.id === 'ɾ') return 'Tongue tip taps the ridge once'; if (!s) return '';
      return s[0] < 130 ? `Tongue tip ${near} the top teeth` : s[0] < 150 ? `Tongue tip ${near} the ridge` : s[0] < 175 ? `Tongue ${near} the roof, behind the ridge` : s[0] < 215 ? `Middle of tongue ${near} the roof` : `Back of tongue ${near} the soft roof`; };
  // always the line of the sound she is making right now; sounds that fly past too fast to read show none. still = a sound is being held, so show its own line at once
  LA.Cue = () => { let txt = '', id = '', at = -1e9; return (p, time, still) => { if (p !== id) { id = p; at = time; txt = where(LA.PHONES[p]) || ''; } return still || time - at > 90 || time < at ? txt : ''; }; };
  LA.Mouth = function (el) {
    const u = 'm' + (++uid), n = v => v.toFixed(1), pt = p => n(p[0]) + ' ' + n(p[1]);
    const g3 = (id, x1, y1, x2, y2, ...st) => `<linearGradient id="${u}${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${st.map((c, i) => `<stop offset="${i / (st.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const spine = [0,1,2,3,4,5,6].map(i => { const y = 128 + i * 43, x = 337 + Math.abs(i - 3) * 1.6; return `<path d="M${x+3} ${y} Q${x+18} ${y+4} ${x+34} ${y} Q${x+38} ${y+17} ${x+34} ${y+34} Q${x+18} ${y+30} ${x+3} ${y+34} Q${x-2} ${y+17} ${x+3} ${y}Z" fill="url(#${u}b)" stroke="#bfa27a" stroke-width="1.2"/><path d="M${x+4} ${y+35} Q${x+18} ${y+32} ${x+33} ${y+35} L${x+33} ${y+42} Q${x+18} ${y+46} ${x+4} ${y+42}Z" fill="#cfdde2" stroke="#a9bcc4" stroke-width=".8"/>`; }).join('');
    el.innerHTML = `<svg viewBox="16 70 336 318" role="img" aria-label="Side view inside the mouth" preserveAspectRatio="xMidYMid meet">
      <defs>
        ${g3('t', 0, 150, 0, 330, '#ee8f8c', '#d9666b', '#a83f4a')}${g3('m', 70, 0, 370, 0, '#d98d80', '#c97a70')}${g3('c', 100, 0, 320, 0, '#4a1420', '#6d2430', '#571a26')}
        ${g3('n', 0, 104, 0, 176, '#7d3843', '#a4555e')}${g3('b', 0, 100, 0, 420, '#f7ecd3', '#ecd9b4')}${g3('e', 106, 0, 132, 0, '#ffffff', '#fbf8ef', '#e3ddcd')}${g3('l', 74, 0, 116, 0, '#e58a86', '#c9595f', '#a8444b')}
        <radialGradient id="${u}g"><stop offset="0" stop-color="#ffd23f" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd23f" stop-opacity=".45"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
        <pattern id="${u}p" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#d8ba8c"/><circle cx="5.5" cy="5" r=".8" fill="#dcc296"/></pattern>
        <marker id="${u}a" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#2b7fff"/></marker>
        <clipPath id="${u}k"><path class="skinC" d=""/></clipPath><clipPath id="${u}q"><path class="tongueC" d=""/></clipPath><clipPath id="${u}v"><path class="cavC" d=""/></clipPath>
      </defs>
      <rect x="-400" y="-100" width="1300" height="700" fill="#eef4fb"/>
      <g clip-path="url(#${u}k)"><path class="skin" fill="url(#${u}m)" d=""/><path class="skin" fill="none" stroke="#f5dca0" stroke-width="26" d=""/><path class="skin" fill="none" stroke="#ecb795" stroke-width="13" d=""/><path class="skin" fill="none" stroke="#c98a68" stroke-width="3" d=""/>
        <path d="M128 112 C160 92 230 86 300 96 C326 100 340 112 340 124 L322 128 C306 112 272 104 226 103 C180 101 150 110 128 126Z" fill="url(#${u}b)" stroke="#bfa27a" stroke-width="1.2"/><path d="M268 95 C286 84 316 90 320 104 C304 104 284 104 268 101Z" fill="#7d3843" stroke="#bfa27a"/>
        <path d="M176 78 C210 64 310 62 420 86 C560 116 760 120 900 110 L900 -100 L214 -100 C206 0 150 74 176 78Z" fill="#cfa9a4" opacity=".75"/><path d="M112 112 C120 122 116 134 108 142" fill="none" stroke="#cfdde2" stroke-width="7" stroke-linecap="round"/></g>
      <path d="M84 170 C90 160 88 150 100 142 C112 122 160 106 226 108 C278 110 314 128 322 158 L322 186 L306 200 L286 186 C262 158 220 138 186 137 C160 138 146 146 128 148 C112 150 106 160 99 172Z" fill="url(#${u}n)" stroke="#8d434c" stroke-width="1.2"/>
      <g fill="#cf7d82" stroke="#93464f" stroke-width="1"><path d="M172 113 C200 108 240 110 262 119 C268 123 262 127 254 125 C230 119 200 119 180 121 C170 121 166 116 172 113Z"/><path d="M142 124 C180 118 238 121 272 134 C280 139 272 144 262 140 C230 129 184 129 154 133 C142 134 134 128 142 124Z"/><path d="M126 138 C168 128 226 130 262 145 C268 150 260 153 250 149 C220 137 172 138 140 145 C126 147 118 142 126 138Z"/></g>
      <path class="cav" fill="url(#${u}c)" d=""/>
      <g clip-path="url(#${u}v)"><path d="M128 183 L142 176 L160 160 L190 148 L220 149 L262 164 C240 168 226 170 212 170 C192 168 178 170 164 178 L136 200Z" fill="#7d333e" opacity=".8"/><g fill="#a2857c" stroke="#5b2029" stroke-width="1" opacity=".7"><path d="M134 184 q10 -8 17 -7 l3 20 q-3 8 -8 3 q-7 6 -10 -2Z"/><path d="M153 174 q11 -7 20 -5 l2 21 q-3 8 -9 3 q-7 6 -11 -2Z"/><path d="M175 168 q12 -5 23 -3 l1 21 q-4 7 -11 2 q-8 6 -12 -2Z"/><path d="M200 165 q12 -2 23 2 l-1 20 q-5 6 -11 1 q-8 5 -11 -3Z"/></g></g>
      <path d="M108 184 L107 163 C112 153 126 151 140 148 C160 141 172 138 188 138 C208 137 232 141 252 151 L250 160 C224 147 206 146 190 147 C176 148 160 156 148 169 C140 176 134 178 126 183Z" fill="url(#${u}b)" stroke="#bfa27a" stroke-width="1.2"/>
      <path d="M112 178 L111 164 C116 157 128 155 142 152 C164 145 180 142 196 142 C214 142 230 145 244 151 C222 144 204 143 190 144 C172 146 158 154 146 166 C138 173 130 176 124 179Z" fill="url(#${u}p)"/>
      <path class="gum" d="M107 172 C105 180 107 184 110 185 L127 185 L142 176 L160 160 L190 148 L220 149 L250 160 L250 155 C222 142 206 142 190 143 C172 145 158 156 142 169 L126 178 L112 178Z" fill="#e58d92" stroke="#b9606a" stroke-width=".8"/>
      <path d="M143 173 q2 -5 5 -4 M151 166 q2 -5 5 -4 M160 158 q2 -5 5 -3" fill="none" stroke="#b9606a" stroke-width="1.4" stroke-linecap="round"/>
      <path class="velumM" fill="none" stroke="#b9525c" stroke-width="2" stroke-dasharray="1 0" d=""/>
      <path class="velum" fill="#e27f86" stroke="#a8444f" stroke-width="1.2" d=""/><path class="velumL" fill="none" stroke="#b9525c" stroke-width="1.4" d=""/>
      <path d="M322 118 C318 190 318 260 322 460 L900 460 L900 96 L330 96Z" fill="url(#${u}m)"/><path d="M319 128 C314 190 314 260 318 460 L334 460 C330 260 330 190 334 128Z" fill="#b9525c"/><path d="M325 128 C321 190 321 260 325 460 M330 128 C326 190 326 260 330 460" fill="none" stroke="#9c404a" stroke-width="1"/>
      ${spine}
      <path class="floor" fill="#b9525c" stroke="#8d3a44" stroke-width="1" d=""/><path class="floorL" fill="none" stroke="#93404a" stroke-width="1" d=""/>
      <path class="jawbone" fill="url(#${u}b)" stroke="#bfa27a" stroke-width="1.6" d=""/><path class="marrow" fill="url(#${u}p)" d=""/><path class="lgum" fill="#e58d92" stroke="#b9606a" stroke-width=".8" d=""/>
      <path class="lroot" fill="#f3e2b8" stroke="#bfa27a" stroke-width="1" d=""/><path class="ltooth" fill="url(#${u}e)" stroke="#a9a294" stroke-width="1.1" d=""/><path class="lpulp" fill="none" stroke="#e0727a" stroke-width="2" stroke-linecap="round" d=""/>
      <path class="mfloor" fill="#d9777e" stroke="#93404a" stroke-width="1" stroke-linejoin="round" d=""/><ellipse class="gland" rx="7" ry="5" fill="#eab59a" stroke="#b9767a" stroke-width=".8"/><path class="fren" fill="#c9606a" opacity=".75" d=""/>
      <path class="tongue" fill="url(#${u}t)" stroke="#8d333f" stroke-width="1.6" stroke-linejoin="round" d=""/>
      <g clip-path="url(#${u}q)"><path class="fib" fill="none" stroke="#a8404b" stroke-width="1.3" opacity=".55" d=""/><path class="fib2" fill="none" stroke="#b34a54" stroke-width="1.2" opacity=".5" d=""/><path class="tmuc" fill="none" stroke="#c9525e" stroke-width="5" stroke-linecap="round" d=""/><path class="ttop" fill="none" stroke="#f6aaa5" stroke-width="9" stroke-linejoin="round" d=""/><path class="pap" fill="none" stroke="#e58a87" stroke-width="4" stroke-dasharray="1.6 3" d=""/><path class="shine" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".55" d=""/></g>
      <path class="epi" fill="#efb9a6" stroke="#a8444f" stroke-width="1.3" stroke-linejoin="round" d=""/>
      <g class="larynx"><ellipse cx="269" cy="338" rx="8" ry="5" fill="url(#${u}b)" stroke="#bfa27a" stroke-width="1.2" transform="rotate(18 269 338)"/><path d="M264 350 Q258 366 266 386 L275 386 Q271 366 275 352Z M312 356 q8 -3 8 6 l0 22 l-7 0Z" fill="#cfdde2" stroke="#93a9b2" stroke-width="1.1"/>
      <path class="foldF" fill="#f7ded6" stroke="#b9525c" stroke-width="1" d="M277 364 L299 368 L278 374Z"/><path class="foldB" fill="#f7ded6" stroke="#b9525c" stroke-width="1" d="M318 364 L300 368 L317 374Z"/><path d="M279 358 L290 360 L279 363Z M317 358 L308 360 L317 363Z" fill="#d9777e"/></g>
      <path d="M112 180 Q118 168 131 157 Q136 156 134 161 Q130 172 127 183Z" fill="#f3e2b8" stroke="#bfa27a" stroke-width="1"/><path d="M109 180 C108 192 108 200 110 207 Q112 213 117 209 C122 200 125 192 127 183 Q118 177 109 180Z" fill="url(#${u}e)" stroke="#a9a294" stroke-width="1.1"/><path d="M118 190 Q122 174 131 161" fill="none" stroke="#e0727a" stroke-width="2" stroke-linecap="round"/><path d="M111.500 186 Q110.500 196 112 204" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
      <path class="ulip" fill="url(#${u}l)" stroke="#94383f" stroke-width="1.2" d=""/><path class="ulipM" fill="#a8434c" opacity=".55" d=""/><path class="llip" fill="url(#${u}l)" stroke="#94383f" stroke-width="1.2" d=""/><path class="llipM" fill="#a8434c" opacity=".55" d=""/><path class="lipS" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".5" d=""/>
      <g class="mus" fill="none" stroke="#ffb02e" stroke-linecap="round"><path class="mLips" stroke-width="3.2" d=""/><path class="mChin" stroke-width="3" d=""/><g clip-path="url(#${u}q)"><path class="mFront" stroke-width="2.6" d=""/></g><path class="mBack" stroke-width="4" d=""/><path class="mDown" stroke-width="3.4" d=""/><g clip-path="url(#${u}q)"><path class="mTip" stroke-width="3.4" d=""/></g><path class="mSoft" stroke-width="3.6" d=""/></g>
      <path class="ghost" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round" opacity="0" d=""/>
      <circle class="spot" r="24" fill="url(#${u}g)" cx="-99" cy="-99"/>
      <path class="touch" fill="none" stroke="#ffe23d" stroke-width="6" stroke-linecap="round" d=""/>
      <path class="airB" fill="none" stroke="#cfe4ff" stroke-linecap="round" stroke-linejoin="round" stroke-width="9" opacity=".22" d=""/><path class="air" fill="none" stroke="#4da3ff" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round" stroke-linejoin="round" d=""/><path class="tip" fill="#4da3ff" d=""/><path class="hiss" fill="none" stroke="#9fd0ff" stroke-width="2.2" stroke-linecap="round" d=""/><path class="puffs" fill="none" stroke="#4da3ff" stroke-width="3.4" stroke-linecap="round" d=""/>
      <g class="voice"><path class="buzz" fill="none" stroke="#7b3ff2" stroke-width="3" stroke-linecap="round" d="M284 351 q5 -7 10 0 t10 0 t10 0"/></g>
      <g class="say" opacity="0" style="transition:opacity .15s" font-family="system-ui,sans-serif"><rect class="sayB" y="352" height="26" rx="13" fill="#1f2c3d" opacity=".88"/><text class="sayT" y="369.500" font-size="11.800" font-weight="700" fill="#fff" text-anchor="middle"></text></g>
    </g></svg>`.replace('<g class="say"', '</g><g class="say"').replace('</defs>', '</defs><g class="hd">').replace('</g></svg>', '</svg>');
    // the lifelike pictures lie under the drawing; once they are in, only the air, the glow and the short hint of the drawing stay on top
    let real = null, photo = LA.PhotoMouth ? LA.PhotoMouth(el, ok => { real = ok ? photo : null; el.classList.toggle('real', !!ok); if (LA.onmouth) LA.onmouth(); }) : null; if (photo) el.prepend(photo.cv);
    const q = s => el.querySelector(s), cache = {}, SKIP = new Set('.ulip .ulipM .llip .llipM .lipS .skin .skinC .cav .cavC .jawbone .marrow .lroot .ltooth .lpulp .lgum .floor .floorL .velum .velumL .tmuc .mfloor .fren .tongue .tongueC .ttop .pap .fib .fib2 .shine .epi .ghost .mLips .mChin .mFront .mBack .mDown .mTip .mSoft'.split(' ')), set = (s, d) => real && SKIP.has(s) ? 0 : (cache[s] || (cache[s] = [...el.querySelectorAll(s)])).forEach(e => e.setAttribute('d', d));
    const cue = LA.Cue(); let live = 0, near = 0, aim = [184, 200], airA = 0, airKey = '', glowA = 0, glowKey = '', hist = [], shutAt = -1e9, wasShut = false, larY = 0, folds = 0, lastT = 0, said = '', sp0 = null;
    // the head and the eye: the same movement as in the front view (js/life.js). A nod turns the head about the neck; turning to the side only narrows it a hair
    let hd = [0, 0, 0, 1], lid = [0, 0, 0, 0]; const life = () => { const C = LA.lifeNow; if (!C) return; const c = (x, a) => Math.max(-a, Math.min(a, x)); hd = [c(-.024 * C.pitch - .5 * C.roll, .034), c(2.2 * C.side - 2.4 * C.yaw, 5), c(1.2 * C.pitch - 1.3 * C.breath, 4), 1 - .008 * c(C.yaw, 1)];
      lid = [Math.min(1, Math.max(C.blinkL, C.blink) + .25 * Math.max(0, C.squintL) + .15 * C.lidDroopL), Math.max(0, Math.min(1.2, C.squintL + .8 * C.lidTightL + .3 * C.cheekL)), c(C.browL + .6 * C.browInL + .6 * C.browMidL + .4 * C.browOutL - .4 * C.browDropL - .5 * C.frown, 1.1), Math.max(0, Math.min(1.2, .6 * C.crowL + .7 * C.cheekL + .3 * C.squintL))]; };
    function draw(p, info, time) {
      const J = (x, y) => jr(x, y, p.jaw), pro = p.round * 11, gap = p.open * 34 * (1 - p.tuck);
      // lips: pushed out and thick when rounded, rolled in over the teeth when pressed, pulled back when spread
      const pr = p.press, back = p.spread * 4 + pr * 5, thick = 1 + p.round * .28 - pr * .38 - p.spread * .12, uy = 209 - p.tuck * 5 + pr * 1.5, ux = 98 - pro + back;
      const ly = p.tuck > .02 ? (uy + gap) * (1 - p.tuck) + 209 * p.tuck : uy + gap, lx = 100 - pro * .92 + back + p.tuck * 12 + p.jaw * 5;
      const ub = ux - 11 * thick, uh = 24 * thick;
      set('.ulip', `M107 178 C100 180 ${n(ub+3)} ${n(uy-uh)} ${n(ub)} ${n(uy-uh*.5)} C${n(ub-2)} ${n(uy-uh*.14)} ${n(ux-4)} ${n(uy)} ${n(ux+3)} ${n(uy)} C${n(ux+9)} ${n(uy)} 107 ${n(uy-5)} 109 ${n(uy-12)} L109 184Z`);
      set('.ulipM', `M106 184 C100 188 ${n(ux+1)} ${n(uy-uh*.72)} ${n(ux+1)} ${n(uy-uh*.4)} C${n(ux+2)} ${n(uy-6)} 106 ${n(uy-10)} 107 ${n(uy-16)}Z`);
      const g1 = J(111, 240), ch0 = J(97, 248), lh = 26 * thick, lb = lx - 11 * thick;
      set('.llip', `M${n(lx+4)} ${n(ly)} C${n(lx-4)} ${n(ly)} ${n(lb-1)} ${n(ly+lh*.16)} ${n(lb)} ${n(ly+lh*.5)} C${n(lb+2)} ${n(ly+lh*.86)} ${n(ch0[0]-3)} ${n(ch0[1]-8)} ${pt(ch0)} L${pt(g1)} C${n(g1[0]-1)} ${n(g1[1]-14)} ${n(lx+11)} ${n(ly+4)} ${n(lx+4)} ${n(ly)}Z`);
      set('.llipM', `M${n(lx+4)} ${n(ly+6)} C${n(lx-1)} ${n(ly+8)} ${n(lx-1)} ${n(ly+lh*.6)} ${n(ch0[0]+4)} ${n(ch0[1]-6)} L${n(g1[0]-2)} ${n(g1[1]-4)} C${n(lx+9)} ${n(ly+18)} ${n(lx+9)} ${n(ly+10)} ${n(lx+4)} ${n(ly+6)}Z`);
      set('.lipS', `M${n(ub+3.5)} ${n(uy-uh*.52)} Q${n(ub+2)} ${n(uy-uh*.3)} ${n(ub+5)} ${n(uy-uh*.14)} M${n(lb+4)} ${n(ly+lh*.24)} Q${n(lb+2.5)} ${n(ly+lh*.4)} ${n(lb+4)} ${n(ly+lh*.58)}`);
      // face outline: fixed top, chin on the jaw; the chin comes up when the lips press
      const cu = pr * 4, up = q => [q[0], q[1] - cu], c1 = up(J(90, 264)), c2 = up(J(86, 288)), c3 = up(J(112, 309)), c4 = J(170, 320), c5 = J(222, 324);
      const skin = `M900 -60 L200 -60 C192 -10 168 26 150 40 C124 60 112 84 108 104 C104 118 100 124 90 138 C80 150 66 160 70 168 C74 176 90 172 99 178 L${n(ub+4)} ${n(uy-uh*.7)} L109 ${n(uy-8)} L112 214 L${n(lx+2)} ${n(ly+6)} L${n(lb+3)} ${n(ly+lh*.7)} L${pt(ch0)} C${n(ch0[0]+4)} ${n(ch0[1]+6)} ${pt(c1)} ${pt(c1)} C${n(c1[0]-8)} ${n(c1[1]+8)} ${pt(c2)} ${pt(c2)} C${n(c2[0]+2)} ${n(c2[1]+14)} ${pt(c3)} ${pt(c3)} C${pt(c3)} ${pt(c4)} ${pt(c5)} C250 ${n(c5[1]+4)} 254 350 254 460 L900 460Z`;
      set('.skin', skin); set('.skinC', skin);
      const f1 = J(128, 250), f2 = J(150, 272), f3 = J(200, 296), lt = J(121, 214);
      const cav = `M109 ${n(uy-4)} L118 206 L126 183 L142 175 L160 159 L190 147 L220 148 L250 159 L292 166 L322 160 L320 460 L282 460 C278 372 282 344 278 326 L${pt(f3)} L${pt(f2)} L${pt(f1)} L${pt(lt)} L${pt(J(112, 242))} L${n(lx+3)} ${n(ly+1)} L${n(ux)} ${n(uy-1)}Z`; set('.cav', cav); set('.cavC', cav);
      // lower jaw: bone, tooth with its root, gum. All of it swings together
      const P = a => a.map(v => J(v[0], v[1])), W = a => { const v = P(a); return `M${pt(v[0])} ` + v.slice(1).reduce((o, k, i, l) => i % 2 ? o : o + `Q${pt(k)} ${pt(l[i+1])} `, ''); };
      set('.jawbone', W([[110,250],[122,240],[134,248],[140,262],[147,276],[150,296],[128,301],[104,302],[102,284],[103,270],[110,250]]) + 'Z');
      set('.marrow', W([[113,258],[122,248],[131,254],[135,266],[141,278],[143,291],[127,295],[109,296],[107,284],[107,270],[113,258]]) + 'Z');
      set('.lroot', W([[113,240],[114,262],[125,284],[129,285],[129,280],[130,262],[131,240]]) + 'Z');
      set('.ltooth', W([[114,215],[117,211],[120,214],[127,226],[132,243],[122,247],[112,243],[111,228],[114,215]]) + 'Z');
      set('.lpulp', W([[121,234],[122,258],[126,276]])); set('.lgum', W([[108,252],[106,243],[112,241],[122,246],[132,241],[139,246],[143,266],[137,258],[132,250],[122,253],[113,249],[110,250],[108,252]]) + 'Z');
      const h1 = J(146, 284), h2 = J(138, 298);
      set('.floor', `M${pt(h1)} C${n(h1[0]+40)} ${n(h1[1]+16)} 236 324 266 334 L264 342 C232 336 ${n(h2[0]+44)} ${n(h2[1]+14)} ${pt(h2)}Z`);
      set('.floorL', `M${n(h1[0]+2)} ${n(h1[1]+4)} C${n(h1[0]+40)} ${n(h1[1]+20)} 234 328 264 337 M${n(h2[0]+4)} ${n(h2[1]-4)} C${n(h2[0]+44)} ${n(h2[1]+9)} 232 332 263 340`);
      // soft roof: up = nose closed, down = nose open
      const v = p.velum, U = (x, y) => [x - v * 12 * Math.max(0, (x-262)/50), y + v * 40 * Math.max(0, (x-250)/68)];
      const vp = [[250,150],[276,160],[300,166],[318,172],[318,192],[304,197],[290,186],[270,171],[250,160]].map(a => U(a[0], a[1]));
      set('.velum', `M${pt(vp[0])} Q${pt(vp[1])} ${pt(vp[2])} Q${pt(vp[3])} ${pt(vp[4])} Q${pt([vp[4][0]-6, vp[4][1]+8])} ${pt(vp[5])} Q${pt(vp[6])} ${pt(vp[7])} L${pt(vp[8])}Z`);
      set('.velumL', `M${pt(U(253,155))} Q${pt(U(276,165))} ${pt(U(300,175))} Q${pt(U(310,180))} ${pt(U(312,190))}`);
      // tongue
      let T = p.tongue; const nowP = info && info.id && LA.PHONES[info.id];
      if (p.rr > .3) { const w = LA.flutter(time) * 13 * LA.smooth(.55, .95, p.rr); T = T.map((a, i) => i === 0 ? [a[0] + w * .15, a[1] + w * 1.15] : i === 1 ? [a[0], a[1] + w * .4] : a); }
      { const speak = info && info.id && LA.PHONES[info.id].type !== 'pause', stopNow = nowP && nowP.stop, a = speak ? (stopNow ? 0 : .9) : .45, sl = speak ? 1 : 2.6; // tiny waves run along the muscle, the tip feels its way; none while it presses
        live += (a - live) * .15; T = T.map((q, i) => i > 4 ? q : [q[0] + live * .5 * Math.sin(time / (150 * sl) + i * .9), q[1] + live * (Math.sin(time / (118 * sl) - i * 1.1) * .8 + (i ? 0 : .7 * Math.sin(time / (83 * sl))))]); }
      const top = real || info === 'rest' ? LA.toRoof(LA.tongueTop(T, p.velum), p.velum) : LA.tongueTop(T, p.velum), tip = top[0], e1 = J(151, 262), e2 = J(196, 292);
      // the back is round: from the hump it bows out toward the throat and runs down into the root
      { const m = top.length - 1, a = Math.round(m * .72); for (let i = a + 1; i < m; i++) { const f = Math.sin(Math.PI * (i - a) / (m - a)), dx = top[m][0] - top[a][0], dy = top[m][1] - top[a][1], L = Math.hypot(dx, dy) || 1; const x = Math.min(312, top[i][0] + dy / L * f * 8), y = top[i][1] - dx / L * f * 8; top[i] = [x, x < 300 ? Math.max(y, LA.velumY(x, p.velum) + (top[i][1] - LA.velumY(top[i][0], p.velum) < 2 ? 0 : 2)) : y]; }
        const k = Math.round(m * .4); for (let i = 1; i < k; i++) { const room = top[i][1] - LA.velumY(top[i][0], p.velum); top[i][1] -= Math.min(4, Math.max(0, room - 6) * .3) * Math.sin(Math.PI * i / k); } } // a soft arch along the front, where there is room
      const line = top.slice(1).map(pt).join(' L');
      // the front is slim and free: a round tip, an underside of its own, then the root of the muscle goes down behind the chin
      const at0 = s => { s = Math.max(0, Math.min(step0[step0.length-1], s)); let i = 0; while (i < top.length - 2 && step0[i+1] < s) i++; const f = (s - step0[i]) / (step0[i+1] - step0[i] || 1); return [top[i][0] + (top[i+1][0] - top[i][0]) * f, top[i][1] + (top[i+1][1] - top[i][1]) * f]; }, dirAt = s => { const a = at0(s - 6), b = at0(s + 8), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; }; // measured along the surface, not from point to point, so nothing jumps
      const floorY = J(150, 258)[1], und = [], step0 = [0]; for (let i = 1; i < top.length; i++) step0.push(step0[i-1] + Math.hypot(top[i][0] - top[i-1][0], top[i][1] - top[i-1][1]));
      for (const [s0, th] of [[3, 12], [13, 17], [25, 22], [38, 28]]) { const d = dirAt(s0), k = at0(s0); und.push([k[0] - d[1] * th, Math.min(floorY - 3, k[1] + d[0] * th)]); }
      const d0 = dirAt(0), nose = [tip[0] - d0[0] * 7 - d0[1] * 2, tip[1] - d0[1] * 7 + d0[0] * 2], nose2 = [tip[0] - d0[0] * 7 - d0[1] * 11, tip[1] - d0[1] * 7 + d0[0] * 11], u3 = und[3], under = `Q${pt(und[2])} ${pt([(und[2][0]+und[1][0])/2, (und[2][1]+und[1][1])/2])} Q${pt(und[1])} ${pt([(und[0][0]+und[1][0])/2, (und[0][1]+und[1][1])/2])} Q${pt(und[0])} ${pt([(und[0][0]+nose2[0])/2, (und[0][1]+nose2[1])/2])}`;
      const body = `M${pt(tip)} L${line} C300 296 294 318 284 336 C262 334 236 316 ${pt(e2)} C${n(e2[0]-24)} ${n(e2[1]-8)} ${n(e1[0]+5)} ${n(e1[1]+15)} ${pt(e1)} C${n(e1[0])} ${n(e1[1]*.7+u3[1]*.3)} ${n(u3[0]+4)} ${n(u3[1]+1)} ${pt([(u3[0]+und[2][0])/2, (u3[1]+und[2][1])/2])} ${under} C${pt(nose2)} ${pt(nose)} ${pt(tip)}Z`;
      const S = { head: hd, lid, p, top, und, nose, nose2, e1, e2, lar: larY, root: T[5][0] - 286, speed: 0 }; if (photo && info === 'rest') { photo.rest = S; return; }
      set('.tmuc', `M${pt(e1)} C${n(e1[0])} ${n(e1[1]*.7+u3[1]*.3)} ${n(u3[0]+4)} ${n(u3[1]+1)} ${pt([(u3[0]+und[2][0])/2, (u3[1]+und[2][1])/2])} ${under} C${pt(nose2)} ${pt(nose)} ${pt(tip)}`);
      // the floor of the mouth behind the lower teeth, with the small gland in it, and the thin fold that ties the tongue down
      const fa = J(136, 244), fb = J(146, 250), fc = J(166, 268), fd = J(150, 286), fe = J(141, 262); set('.mfloor', `M${pt(fa)} Q${pt(fb)} ${pt(e1)} L${pt(fc)} L${pt(fd)} L${pt(fe)}Z`);
      { const g = J(149, 268); q('.gland').setAttribute('cx', n(g[0])); q('.gland').setAttribute('cy', n(g[1])); }
      set('.fren', `M${pt(und[2])} Q${n((und[2][0]+fb[0])/2+5)} ${n((und[2][1]+fb[1])/2)} ${pt(fb)} L${pt(e1)} Q${n(e1[0]+3)} ${n((e1[1]+u3[1])/2)} ${pt(u3)}Z`);
      set('.tongue', body); set('.tongueC', body); set('.ttop', `M${pt(tip)} L${line} C300 296 294 318 284 336`); set('.pap', `M${pt(tip)} L${line}`);
      // muscle: a fan from the back of the chin up to the surface, and layers that run along the tongue
      const N = top.length, at = f => top[Math.min(N - 1, Math.round(f * (N - 1)))], o = J(152, 284), shift = (d, a, b2) => { let r = ''; for (let f = a; f <= b2 + .001; f += .05) { const k = at(f); r += (r ? ' L' : 'M') + n(k[0] + d * .25 + (o[0] + 40 - k[0]) * d * .002) + ' ' + n(k[1] + d); } return r; };
      let fan = ''; for (let f = .1; f < .99; f += .075) { const k = at(f), m = [(o[0] + k[0]) / 2 + (f - .4) * 34, (o[1] + k[1]) / 2 + 10]; fan += `M${pt(o)} Q${pt(m)} ${n(k[0])} ${n(k[1]+9)} `; }
      const mu = LA.muscles(p), busy = !!(info && info.id && LA.PHONES[info.id].type !== 'pause'), lit = (c, v, d) => { const e = q(c); v = busy ? Math.max(0, v - .22) * 1.05 : 0; e.setAttribute('opacity', v.toFixed(2)); if (v > .01) set(c, d); };
      set('.fib', fan); set('.fib2', shift(12, .08, .9) + ' ' + shift(17, .12, .86) + ' ' + shift(23, .18, .8)); set('.shine', shift(3.2, .1, .42));
      const ro = T[5]; set('.epi', `M${n(ro[0]+4)} 322 C${n(ro[0]+4)} 306 ${n(ro[0]+8)} 292 ${n(Math.min(312, ro[0]+18))} 282 C${n(Math.min(317, ro[0]+24))} 283 ${n(Math.min(316, ro[0]+22))} 290 ${n(ro[0]+17)} 298 C${n(ro[0]+12)} 310 ${n(ro[0]+11)} 326 284 344Z`);
      // the muscles at work light up: lip ring, chin, front and back of the tongue, the ones that pull it down, the tip, the soft roof
      lit('.mLips', mu.lipRing, `M${n(ub+4)} ${n(uy-uh*.62)} Q${n(ub+1)} ${n(uy-uh*.3)} ${n(ub+6)} ${n(uy-uh*.12)} M${n(lb+5)} ${n(ly+lh*.2)} Q${n(lb+2)} ${n(ly+lh*.45)} ${n(lb+5)} ${n(ly+lh*.72)}`);
      lit('.mChin', mu.chin, `M${n(c1[0]+8)} ${n(c1[1]+6)} Q${n(c1[0]+3)} ${n(c1[1]-6)} ${n(ch0[0]+6)} ${n(ch0[1]-4)}`);
      let ff = ''; for (const f of [.2, .34, .48, .62]) { const k = at(f); ff += `M${pt([o[0]+10, o[1]-3])} Q${n((o[0]+k[0])/2+(f-.4)*34)} ${n((o[1]+k[1])/2+10)} ${n(k[0])} ${n(k[1]+16)} `; } lit('.mFront', mu.tongueFront, ff);
      { const k = at(.72), k2 = at(.6); lit('.mBack', mu.tongueBack, `M316 112 Q306 138 ${n(k[0]+6)} ${n(k[1]+12)} Q${n(k2[0]+8)} ${n(k2[1]+14)} ${n(k2[0]-8)} ${n(k2[1]+14)}`); }
      { let d = ''; for (const f of [.5, .62, .74]) { const k = at(f); d += `M268 ${n(332+larY)} Q${n(k[0]+14)} ${n((k[1]+332)/2)} ${n(k[0]-2)} ${n(k[1]+22)} `; } lit('.mDown', mu.tongueDown * .9, d); }
      lit('.mTip', mu.tip, shift(9, .02, .3)); lit('.mSoft', mu.softRoof * .75, `M314 104 Q306 130 ${pt(U(292, 166))}`);
      // where the tongue just was: a dotted line, seen only while it moves
      { const now = `M${pt(tip)} L${line}`; hist = hist.filter(h => time - h.t < 170 && time >= h.t); const old = hist[0]; hist.push({ t: time, d: now, k: T.map(a => a[1]) }); const mv = old ? Math.max(...T.map((a, i) => Math.abs(a[1] - old.k[i]))) : 0; q('.ghost').setAttribute('opacity', busy ? Math.min(.85, mv / 16).toFixed(2) : 0); if (old) set('.ghost', old.d); }
      // the voice box rises for high front sounds and sinks for low and round ones; the two folds meet for voice and part for breath
      const vo = busy && p.voice > .5, step = Math.min(1, Math.abs(time - lastT) / 70); lastT = time; larY += ((busy ? -6 * mu.tongueFront + 5 * mu.tongueDown + 4 * p.round : 0) - larY) * step; folds += ((busy ? (vo ? 0 : 1) : .55) - folds) * step;
      q('.larynx').setAttribute('transform', `translate(0 ${n(larY)})`); q('.foldF').setAttribute('transform', `translate(${n(-6*folds)} 0)`); q('.foldB').setAttribute('transform', `translate(${n(6*folds)} 0)`);
      q('.buzz').setAttribute('opacity', vo ? 1 : 0); q('.buzz').setAttribute('transform', `translate(0 ${n(larY + (vo ? Math.sin(time/22)*1.8 : 0))})`);
      // touch: the stretch of the roof the tongue is really on, or the lips
      let tc = '', best = [1e9, 0, 0]; for (const k of top) if (k[0] > 119 && k[0] < 296) { const g = k[1] - LA.velumY(k[0], v); if (g < best[0]) best = [g, k[0], k[1]]; if (g < 1.6 && !(v > .4 && k[0] > 268)) tc += (tc ? ' L' : 'M') + pt([k[0], k[1] - .5]); }
      const lipsMeet = p.press > .8 && gap < 1.5, tongueMeets = best[0] < 1.6 && nowP && nowP.stop && nowP.spot && nowP.spot !== 'lips';
      set('.touch', busy ? (lipsMeet ? `M${n(ux-7)} ${n((uy+ly)/2)} L${n(ux+5)} ${n((uy+ly)/2)}` : tongueMeets && tc.includes('L') ? tc : '') : '');
      const s = q('.spot'), on = nowP && nowP.spot, sp = on === 'lips' ? [ux - 1, uy + gap/2] : on === 'teeth' ? [110, 208] : on && real ? [on[0], on[1] - LA.roofLift(on[0])] : on;
      { const key = String(on || ''); if (key !== glowKey) { glowKey = key; glowA = 0; } glowA += ((on ? 1 : 0) - glowA) * step; s.setAttribute('opacity', (glowA * (nowP && nowP.trill ? 1 - .8 * LA.flutter(time) : 1)).toFixed(2)); } // on a rolled r it blinks with every beat
      // always the same regular view: it never moves closer, also not while a sound is held or the slider is dragged
      { near = 0; if (sp) aim = [aim[0] + (sp[0] - aim[0]) * step * .5, aim[1] + (sp[1] - aim[1]) * step * .5]; const k = 1 - .3 * near, w = 336 * k, h = 318 * k, x = 16 + (Math.max(16, Math.min(352 - w, aim[0] - w * .5)) - 16) * near, y = 70 + (Math.max(70, Math.min(388 - h, aim[1] - h * .5)) - 70) * near; let V = [x, y, w, h];
        if (real) { // the whole window is filled: wider windows see more, but never past the picture's right or lower edge
          const A = el.clientWidth / Math.max(1, el.clientHeight) || 1; const h0 = h + 22; let H = Math.max(h0, w / A), Wd = H * A; if (H > 404) { H = 404; Wd = H * A; } const cx = x + w / 2, cy = y - 22 + h0 / 2; V = [Math.min(398 - Wd, cx - Wd / 2), Math.max(12, Math.min(416 - H, cy - H / 2)), Wd, H];
          q('.hd').setAttribute('transform', `translate(${n(330 + hd[1])} ${n(430 + hd[2])}) rotate(${(hd[0] * 180 / Math.PI).toFixed(3)}) translate(-330 -430)`); S.speed = sp0 ? Math.min(1, Math.max(...T.map((a, i) => Math.hypot(a[0] - sp0[i][0], a[1] - sp0[i][1]))) / 4) : 0; sp0 = T; S.lar = larY; real.draw(S, V, time); if (LA.watchSide) LA.watchSide(real.net(S), S, V); }
        q('svg').setAttribute('viewBox', V.map(n).join(' ')); const e = V[2] / 336; q('.say').setAttribute('transform', `translate(${n(V[0])} ${n(V[1])}) scale(${Math.min(k, e).toFixed(3)}) translate(-16 ${n(-388 + V[3] / Math.min(k, e))})`); }
      s.setAttribute('cx', sp ? n(sp[0]) : -99); s.setAttribute('cy', sp ? n(sp[1]) : -99);
      // air: from the voice box, over the tongue, out between the lips. It stops where the way is shut, and pops when that opens
      const side = nowP && /^[lʎ]$/.test(nowP.id), quick = nowP && /^[ɾr]$/.test(nowP.id), shut = busy && (lipsMeet || (tongueMeets && !side && !quick)), nasal = busy && p.velum > .5 && nowP.nasal;
      let way = [[297, 352], [303, 300], [306, 246], [304, 212], [294, Math.max(200, LA.velumY(290, v) + 10)]], stopX = lipsMeet ? ux + 5 : shut ? best[1] + 8 : -99;
      for (let x = 278; x >= 124; x -= 11) { let ty = 1e9; for (let i = 1; i < top.length; i++) if ((top[i-1][0] - x) * (top[i][0] - x) <= 0) ty = Math.min(ty, top[i][1]); if (ty > 1e8) ty = x < tip[0] ? tip[1] + 26 : 230; const r = LA.velumY(x, v) - (real ? LA.roofLift(x) : 0); way.push([x, side ? (r + ty) / 2 + 9 : r + Math.max(1.5, Math.min(24, (ty - r) / 2))]); }
      const mid = [(ux + lx) / 2, (uy + ly) / 2]; way.push([118, Math.max(211, mid[1])], mid, [mid[0] - 40, mid[1] + 1]);
      if (nasal) way = [[297, 352], [304, 300], [308, 246], [310, 196], [304, 158], [270, 136], [212, 126], [150, 134], [108, 152], [90, 176], [80, 200]]; else if (stopX > -99) way = way.filter((w, i) => i < 5 || w[0] > stopX);
      const flow = busy && way.length > 2, curve = way.reduce((r, w, i, A) => i ? r + (i < A.length - 1 ? ` Q${pt(w)} ${n((w[0]+A[i+1][0])/2)} ${n((w[1]+A[i+1][1])/2)}` : ` L${pt(w)}`) : `M${pt(w)}`, '');
      { const key = flow ? (nasal ? 'n' : stopX > -99 ? 's' : 'o') : ''; if (key !== airKey) { airA = airKey ? Math.min(airA, .25) : 0; airKey = key; } airA += ((flow ? 1 : 0) - airA) * step; set('.air', flow ? curve : ''); set('.airB', flow ? curve : ''); q('.air').setAttribute('opacity', airA.toFixed(2)); q('.airB').setAttribute('opacity', (airA * .22).toFixed(2)); q('.tip').setAttribute('opacity', airA.toFixed(2)); } // the stream fades over instead of blinking
      q('.air').setAttribute('stroke-dashoffset', n(-time / (shut && !nasal ? 60 : 13))); q('.air').setAttribute('stroke-width', nowP && nowP.voice ? 3.4 : 4.6);
      const E = way[way.length - 1], G = way[way.length - 2]; let ang = Math.atan2(E[1] - G[1], E[0] - G[0]); const c = (d, r2) => `${n(E[0] + Math.cos(ang + d) * r2)} ${n(E[1] + Math.sin(ang + d) * r2)}`; set('.tip', flow && (!shut || nasal) ? `M${c(0, 9)} L${c(2.3, 8)} L${c(-2.3, 8)}Z` : '');
      // rushing air: short jumpy strokes just after the narrow place
      const rush = busy && !nasal && !nowP.stop && nowP.type === 'cons' && !nowP.voice || (nowP && /^[zv]$/.test(nowP.id)); let hs = ''; if (rush) { const hx = on === 'teeth' ? ux - 4 : best[1], hy = on === 'teeth' ? 209 : best[2] - 2, dir = on === 'teeth' ? 0 : 1; for (let i = 0; i < 6; i++) { const z = (time / 9 + i * 7) % 30, w = Math.sin(time / 17 + i * 2.1) * 5; hs += `M${n(hx - 4 - z)} ${n(hy + dir * z * .42 + w)} l-4 ${n(Math.cos(time / 13 + i) * 2.4)} `; } } set('.hiss', hs);
      if (wasShut && !shut && busy) shutAt = time; wasShut = shut && !nasal && !(nowP.nasal); const since = time - shutAt; let pf = ''; if (since >= 0 && since < 190) { const z = 8 + since * .17; for (const a of [-.5, 0, .5]) pf += `M${n(mid[0] - 8 - z * Math.cos(a))} ${n(mid[1] + z * Math.sin(a))} l${n(-7 * Math.cos(a))} ${n(7 * Math.sin(a))} `; } set('.puffs', pf);
      // no part names on the picture; while she speaks, one short line says what to look at
      const txt = busy ? cue(info.id, time) : ''; q('.say').setAttribute('opacity', txt ? 1 : 0); if (txt && txt !== said) { said = txt; q('.sayT').textContent = txt; const w = Math.min(246, txt.length * 6.3 + 24); q('.sayB').setAttribute('x', 22); q('.sayB').setAttribute('width', n(w)); q('.sayT').setAttribute('x', n(22 + w / 2)); }
    }
    if (photo) draw(Object.assign(LA.pose('_'), { jaw: .4, open: .5, press: 0, velum: .15, tongue: LA.TONGUES.rest.map(q => q.slice()) }), 'rest', 0);
    let last = [LA.pose('_'), null, 0], drawn = 0; const show = (...a) => { last = a; drawn = 1; draw(...a); }; show(...last);
    if (window.ResizeObserver) new ResizeObserver(() => { if (el.clientWidth) draw(last[0], last[1], performance.now()); }).observe(el); // another view or a turned phone: draw again at once, or the picture would be squeezed
    // called once for every picture on the screen: nothing new was said, but she goes on living
    return { set: show, tick(now) { if (!drawn && real && el.clientWidth) draw(last[0], last[1], now); drawn = 0; life(); } };
  };
})();
