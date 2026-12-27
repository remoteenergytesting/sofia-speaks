/* PERSON VIEW: a drawn woman whose mouth follows the sound list.
   Looks live in LOOKS so a man, other hair, other clothes can be added later. */
(function () {
  const LA = window.LA;
  LA.LOOKS = {
    sofia: { name: 'Sofia', skin:'#eab896', skinHi:'#f8d3b6', skinLo:'#cf8f6d', hair:'#3b2219', hairHi:'#7a4a33', lip:'#c4575a', lipLo:'#a8444b', iris:'#6b4226', top:'#1f7a78', topLo:'#155c5b', brow:'#3a231a' }
  };
  let uid = 0;
  LA.Face = function (el, look) {
    const c = LA.LOOKS[look || 'sofia'], u = 'f' + (++uid);
    const eye = (x, s) => `
      <g transform="translate(${x} 207)">
        <clipPath id="${u}e${s}"><path class="eyeclip" d=""/></clipPath>
        <path class="eyewhite" fill="#fffaf5" d=""/>
        <g clip-path="url(#${u}e${s})"><g class="iris"><circle r="8.6" fill="${c.iris}"/><circle r="8.6" fill="none" stroke="#2c170d" stroke-width="1.3"/><circle cy="2.5" r="5.8" fill="#9a6a42" opacity=".55"/><circle r="4" fill="#1a0f0a"/><circle cx="2.8" cy="-3" r="2.3" fill="#fff"/><circle cx="-2.6" cy="3" r="1.1" fill="#fff" opacity=".7"/></g>
          <path d="M-18 -12 H18 V-4 Q0 -9 -18 -3Z" fill="#7a4a3a" opacity=".22"/></g>
        <path class="lid" fill="${c.skin}" d=""/>
        <path class="lash" fill="none" stroke="#24140e" stroke-width="3" stroke-linecap="round" d=""/>
        <path d="M${-13*s} -13 Q0 -19 ${14*s} -9" fill="none" stroke="${c.skinLo}" stroke-width="1.4" opacity=".75"/>
        <path class="low" fill="none" stroke="${c.skinLo}" stroke-width="1.2" opacity=".8" d=""/>
      </g>`;
    el.innerHTML = `<svg viewBox="40 34 320 366" role="img" aria-label="${c.name}, your guide" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="${u}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9d2"/><stop offset="1" stop-color="#f7c9b2"/></linearGradient>
        <radialGradient id="${u}sk" cx=".46" cy=".4" r=".68"><stop offset="0" stop-color="${c.skinHi}"/><stop offset=".62" stop-color="${c.skin}"/><stop offset="1" stop-color="${c.skinLo}"/></radialGradient>
        <linearGradient id="${u}hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.hairHi}"/><stop offset=".45" stop-color="${c.hair}"/><stop offset="1" stop-color="#22120d"/></linearGradient>
        <linearGradient id="${u}tp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top}"/><stop offset="1" stop-color="${c.topLo}"/></linearGradient>
        <radialGradient id="${u}bl"><stop offset="0" stop-color="#e8776a" stop-opacity=".42"/><stop offset="1" stop-color="#e8776a" stop-opacity="0"/></radialGradient>
        <linearGradient id="${u}lp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.lipLo}"/><stop offset=".55" stop-color="${c.lip}"/><stop offset="1" stop-color="#d97a77"/></linearGradient>
        <clipPath id="${u}mc"><path class="mclip" d=""/></clipPath>
      </defs>
      <rect x="-400" y="-50" width="1200" height="520" fill="url(#${u}bg)"/>
      <circle cx="292" cy="112" r="66" fill="#fff" opacity=".28"/>
      <g class="sway">
        <path d="M200 78 C128 74 104 132 108 196 C111 246 88 286 98 346 C104 384 142 392 162 372 L238 372 C258 392 296 384 302 346 C312 286 289 246 292 196 C296 132 272 74 200 78Z" fill="url(#${u}hr)"/>
      </g>
      <path d="M172 296 V344 Q200 372 228 344 V296Z" fill="${c.skin}"/>
      <path d="M172 312 Q200 352 228 310 V330 Q200 362 172 332Z" fill="${c.skinLo}" opacity=".55"/>
      <path d="M70 420 C74 372 112 356 168 340 Q200 384 232 340 C288 356 326 372 330 420Z" fill="url(#${u}tp)"/>
      <path d="M168 340 Q200 384 232 340 L238 344 Q200 396 162 344Z" fill="#fff" opacity=".22"/>
      <g class="head">
        <ellipse cx="124" cy="222" rx="10" ry="19" fill="${c.skinLo}"/><ellipse cx="276" cy="222" rx="10" ry="19" fill="${c.skinLo}"/>
        <circle cx="122" cy="245" r="3.6" fill="#e9c46a"/><circle cx="278" cy="245" r="3.6" fill="#e9c46a"/>
        <path class="face" fill="url(#${u}sk)" d=""/>
        <ellipse cx="152" cy="254" rx="26" ry="18" fill="url(#${u}bl)"/><ellipse cx="248" cy="254" rx="26" ry="18" fill="url(#${u}bl)"/>
        ${eye(165, 1).replace(/\*s/g,'')}${eye(235, -1)}
        <g class="brows" fill="none" stroke="${c.brow}" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M146 186 Q162 175 182 183"/><path d="M254 186 Q238 175 218 183"/></g>
        <path d="M193 212 Q190 236 185 247" fill="none" stroke="${c.skinLo}" stroke-width="1.6" opacity=".45"/>
        <path d="M184 250 Q187 257 194 254 Q200 260 206 254 Q213 257 216 250" fill="none" stroke="#a9694d" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="201" cy="242" rx="5" ry="8" fill="#fff" opacity=".22"/>
        <g class="mouth">
          <path class="mshade" fill="${c.skinLo}" opacity=".35" d=""/>
          <path class="min" fill="#4a1519" d=""/>
          <g clip-path="url(#${u}mc)">
            <path class="ltongue" fill="#b8525c" d=""/>
            <path class="teethL" fill="#f0e6dc" d=""/>
            <path class="teethU" fill="#fffdf8" d=""/>
          </g>
          <path class="lips" fill="url(#${u}lp)" fill-rule="evenodd" d=""/>
          <path class="shine" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".35" d=""/>
          <path class="seam" fill="none" stroke="#7d2b31" stroke-width="1.8" stroke-linecap="round" d=""/>
        </g>
        <path d="M200 84 C146 82 116 122 117 192 C119 210 122 218 126 224 C126 186 142 152 176 134 C204 146 254 140 270 184 C274 198 275 212 274 224 C280 214 283 204 283 190 C284 120 254 82 200 84Z" fill="url(#${u}hr)"/>
        <path d="M176 134 C158 118 140 134 131 160 M184 100 C214 98 250 116 264 160" fill="none" stroke="${c.hairHi}" stroke-width="3" opacity=".5" stroke-linecap="round"/>
      </g>
    </svg>`;
    const q = s => el.querySelector(s), qa = s => el.querySelectorAll(s), set = (s, d) => q(s).setAttribute('d', d);
    const n = v => v.toFixed(1);
    let blink = 0, nextBlink = 1500, gx = 0, gy = 0, smile = 1;
    function eyes(b) {
      const up = -11 * (1 - b) + 4 * b, dn = 8 - 2 * b, d = `M-17 2 Q-6 ${n(up*1.25)} 4 ${n(up)} Q14 ${n(up*.55)} 17 1 Q8 ${n(dn)} -2 ${n(dn)} Q-12 ${n(dn-1)} -17 2Z`;
      qa('.eyeclip').forEach(e => e.setAttribute('d', d)); qa('.eyewhite').forEach(e => e.setAttribute('d', d));
      qa('.lash').forEach((e, i) => { e.setAttribute('d', `M-17 2 Q-6 ${n(up*1.25)} 4 ${n(up)} Q14 ${n(up*.55)} 17 1 l4 -3`); });
      qa('.lid').forEach(e => e.setAttribute('d', `M-17 2 Q-6 ${n(up*1.25)} 4 ${n(up)} Q14 ${n(up*.55)} 17 1 Q14 -14 0 -14 Q-14 -13 -17 2Z`));
      qa('.low').forEach(e => e.setAttribute('d', `M-14 5 Q-2 ${n(dn+2)} 14 4`));
      qa('.iris').forEach(e => e.setAttribute('transform', `translate(${n(gx)} ${n(gy)})`));
    }
    // the outer corner of the right eye must mirror the left
    qa('g[transform="translate(165 207)"]').forEach(e => e.setAttribute('transform', 'translate(165 207) scale(-1 1)'));
    function mouth(p) {
      const cx = 200, cy = 284, rest = p.voice === 0 && p.press === 0 && p.open < .02 ? smile : 0;
      const gap = Math.max(0, p.open) * 34 * (1 - p.tuck * .1) * (1 - p.round * .22), W = 27 * (1 + .2 * p.spread - .4 * p.round) + rest * 5 - p.open * 2;
      const lift = -2.6 * p.spread - rest * 5.5 + p.open * 1.5, y = cy;
      const iu = y - gap * .24, il = y + gap * .76 - p.tuck * 3;                       // inner edges
      const uT = 7.5 + p.round * 2.2 - p.press * 2.6, lT = 10 + p.round * .6 - p.press * 3 - p.tuck * 4.5;
      const ou = iu - uT, ol = il + lT, a = cx - W, b = cx + W, ya = y + lift, iw = Math.max(3, W - 4 - p.round * 2);
      const ia = cx - iw, ib = cx + iw, R = p.round, k1 = .62 + .36 * R, k2 = .7 + .3 * R, k3 = .66 + .34 * R, k4 = .72 + .28 * R;
      const inner = `M${n(ia)} ${n(ya)} C${n(cx-iw*k1)} ${n(iu)} ${n(cx-iw*.3)} ${n(iu)} ${cx} ${n(iu+.8)} C${n(cx+iw*.3)} ${n(iu)} ${n(cx+iw*k1)} ${n(iu)} ${n(ib)} ${n(ya)} C${n(cx+iw*k2)} ${n(il)} ${n(cx+iw*.35)} ${n(il+1)} ${cx} ${n(il+1)} C${n(cx-iw*.35)} ${n(il+1)} ${n(cx-iw*k2)} ${n(il)} ${n(ia)} ${n(ya)}Z`;
      const outer = `M${n(a)} ${n(ya)} C${n(cx-W*k3)} ${n(ou+3)} ${n(cx-W*.36)} ${n(ou-1.5)} ${n(cx-W*.17)} ${n(ou-1)} Q${cx} ${n(ou+3)} ${n(cx+W*.17)} ${n(ou-1)} C${n(cx+W*.36)} ${n(ou-1.5)} ${n(cx+W*k3)} ${n(ou+3)} ${n(b)} ${n(ya)} C${n(cx+W*k4)} ${n(ol-1)} ${n(cx+W*.4)} ${n(ol+1.5)} ${cx} ${n(ol+1.5)} C${n(cx-W*.4)} ${n(ol+1.5)} ${n(cx-W*k4)} ${n(ol-1)} ${n(a)} ${n(ya)}Z`;
      set('.lips', outer + inner); set('.min', inner); set('.mclip', inner);
      // teeth: top row fixed to the skull, bottom row moves with the jaw
      const tb = cy + 3 + 1.5 * p.tuck - 5 * p.round; const tw = Math.min(W, 25);
      set('.teethU', gap > 1.5 ? `M${n(cx-tw)} ${n(iu-9)} H${n(cx+tw)} V${n(tb-3)} Q${cx} ${n(tb+4)} ${n(cx-tw)} ${n(tb-3)}Z` : '');
      const lt = cy + 5 + p.jaw * 27; set('.teethL', gap > 4 ? `M${n(cx-tw*.8)} ${n(lt+2)} Q${cx} ${n(lt-2)} ${n(cx+tw*.8)} ${n(lt+2)} V${n(lt+16)} H${n(cx-tw*.8)}Z` : '');
      // tongue as seen from the front: tip height comes from the same tongue points as the side view
      const tipY = p.tongue[0][1], up = Math.max(0, Math.min(1, (214 - tipY) / 36)), front = Math.max(0, Math.min(1, (150 - p.tongue[0][0]) / 28));
      const ty = il - 5 - front * 3 - up * (gap * .7 + 4), rw = iw * (.62 + .1 * front);
      set('.ltongue', gap > 3 ? `M${n(cx-rw)} ${n(il+8)} C${n(cx-rw)} ${n(ty)} ${n(cx-rw*.5)} ${n(ty-2)} ${cx} ${n(ty)} C${n(cx+rw*.5)} ${n(ty-2)} ${n(cx+rw)} ${n(ty)} ${n(cx+rw)} ${n(il+8)}Z` : '');
      set('.shine', `M${n(cx-W*.25)} ${n(il+lT*.55)} Q${cx} ${n(il+lT*.72)} ${n(cx+W*.25)} ${n(il+lT*.55)}`);
      set('.seam', gap < 2.5 ? `M${n(a+1)} ${n(ya)} Q${n(cx-W*.4)} ${n(y+1.4)} ${cx} ${n(y+.6)} Q${n(cx+W*.4)} ${n(y+1.4)} ${n(b-1)} ${n(ya)}` : '');
      set('.mshade', `M${n(cx-16)} ${n(ol+5)} Q${cx} ${n(ol+13)} ${n(cx+16)} ${n(ol+5)} Q${cx} ${n(ol+8)} ${n(cx-16)} ${n(ol+5)}Z`);
      const j = p.jaw * 15, k = p.round * 2;
      set('.face', `M200 104 C152 104 124 140 124 196 C124 236 ${n(132+k)} ${n(268+j*.45)} ${n(152+k)} ${n(300+j*.8)} C${n(168)} ${n(324+j)} ${184} ${n(334+j)} 200 ${n(334+j)} C216 ${n(334+j)} 232 ${n(324+j)} ${n(248-k)} ${n(300+j*.8)} C${n(268-k)} ${n(268+j*.45)} 276 236 276 196 C276 140 248 104 200 104Z`);
    }
    let last = LA.pose('_'); mouth(last); eyes(0);
    return {
      set(p) { last = p; mouth(p); },
      idle(t, talking) {
        if (t > nextBlink) { blink = t; nextBlink = t + 2200 + Math.random() * 3200; if (Math.random() < .4) { gx = (Math.random() - .5) * 3; gy = (Math.random() - .5) * 1.5; } else gx = gy = 0; }
        const b = blink ? Math.max(0, 1 - Math.abs((t - blink) - 80) / 80) : 0; eyes(b);
        const s = Math.sin(t / 1500), v = Math.sin(t / 620);
        q('.head').setAttribute('transform', `rotate(${n(s * .9 + (talking ? v * .7 : 0))} 200 330) translate(0 ${n(Math.sin(t / 1900) * .8)})`);
        q('.sway').setAttribute('transform', `rotate(${n(s * .7)} 200 330)`);
        q('.brows').setAttribute('transform', `translate(0 ${talking ? n(-1.5 - v) : 0})`);
      }
    };
  };
})();
