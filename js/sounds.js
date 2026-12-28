/* SOUNDS: every speech sound, how the mouth makes it, and what to tell the learner.
   Both the woman's face and the side-cut mouth read this one table.
   tongue = 6 points [x,y] tip, blade, front, middle, back, root, in the side view's drawing units.
   Places of articulation: see PHONETICS.md for sources. */
(function (g) {
  const LA = g.LA = g.LA || {};
  // underside of the upper teeth, gum ridge, hard palate, raised soft palate
  LA.PALATE = [[118,208],[126,184],[140,176],[160,160],[190,148],[220,149],[250,160],[272,172],[292,186],[306,196]];
  LA.palY = x => {
    const P = LA.PALATE;
    if (x <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) if (x <= P[i][0]) {
      const [a,b] = P[i-1], [c,d] = P[i]; return b + (d-b)*(x-a)/(c-a);
    }
    return P[P.length-1][1];
  };
  const T = LA.TONGUES = {
    rest: [[134,214],[153,199],[188,184],[226,184],[262,206],[286,266]],
    i:    [[132,215],[152,187],[182,162],[215,162],[250,194],[274,264]],
    e:    [[133,218],[153,198],[184,175],[218,176],[254,204],[280,266]],
    E:    [[134,223],[154,206],[186,187],[221,187],[258,209],[285,267]],
    a:    [[136,232],[157,222],[190,211],[228,205],[264,213],[295,268]],
    O:    [[147,234],[168,221],[200,204],[236,195],[271,205],[295,264]],
    o:    [[149,231],[170,215],[202,196],[238,184],[271,196],[291,262]],
    u:    [[153,226],[172,206],[204,184],[238,172],[270,187],[286,262]],
    t:    [[122,198],[136,175],[176,184],[220,190],[258,210],[283,267]],
    tSoft:[[113,214],[136,194],[177,190],[220,193],[258,212],[284,267]],
    n:    [[139,175],[152,186],[184,194],[222,194],[260,211],[284,267]],
    l:    [[139,175],[152,189],[184,200],[222,197],[260,209],[286,267]],
    tap:  [[143,166],[155,184],[186,196],[222,195],[260,211],[285,267]],
    trill:[[145,170],[157,191],[188,200],[224,196],[262,208],[288,267]],
    s:    [[127,207],[141,182],[177,184],[220,189],[258,210],[283,267]],
    S:    [[136,202],[152,175],[182,167],[218,175],[254,202],[280,266]],
    tS:   [[138,192],[154,160],[181,161],[217,174],[254,202],[280,266]],
    ny:   [[131,212],[156,168],[186,146],[214,150],[250,192],[276,265]],
    y:    [[132,215],[154,183],[186,156],[216,158],[250,192],[274,264]],
    j:    [[132,215],[153,185],[184,159],[216,160],[250,193],[274,264]],
    k:    [[142,222],[163,206],[204,182],[244,157],[272,176],[287,262]],
    kFr:  [[139,220],[161,200],[198,170],[226,151],[258,180],[281,263]],
    x:    [[142,222],[163,208],[204,186],[242,164],[270,188],[287,262]],
    gSoft:[[142,222],[163,208],[204,187],[242,166],[270,190],[287,262]]
  };
  // name, plain words. ton null = tongue free (borrowed from the neighbouring sounds)
  const P = LA.PHONES = {};
  const add = (id, o) => P[id] = Object.assign({ id, jaw:.14, open:.25, round:0, spread:0, tuck:0, press:0, tl:0, rr:0, th:0, ton:null, velum:0, voice:1, type:'cons', dur:80, spot:null }, o);
  add('_',  { type:'pause', jaw:0, open:0, ton:'rest', velum:1, voice:0, dur:200, name:'rest' });
  // vowels
  add('a', { type:'vowel', jaw:.8, open:.85, ton:'a', dur:115, like:'"ah" in father', tip:'Drop your jaw wide open. Tongue lies low and flat. Lips relaxed.' });
  add('e', { type:'vowel', jaw:.42, open:.5, spread:.7, ton:'e', dur:105, like:'"e" in they, but short and steady', tip:'Half-open mouth, slight smile. Hold it still: do not slide into "ee" at the end.' });
  add('ɛ', { type:'vowel', jaw:.56, open:.64, spread:.3, ton:'E', dur:110, like:'"e" in bet', tip:'Open a bit more than for the closed "e". Tongue forward and mid-low.' });
  add('i', { type:'vowel', jaw:.13, open:.26, spread:.83, ton:'i', dur:100, like:'"ee" in see', tip:'Smile. Tongue high and forward, close to the roof but not touching.' });
  add('o', { type:'vowel', jaw:.36, open:.42, round:.78, ton:'o', dur:105, like:'"o" in so, but short and steady', tip:'Round your lips and hold them. Do not slide into "oo" at the end.' });
  add('ɔ', { type:'vowel', jaw:.58, open:.66, round:.55, ton:'O', dur:110, like:'"aw" in law', tip:'Rounded lips, but open wider than for the closed "o".' });
  add('u', { type:'vowel', jaw:.18, open:.26, round:1, ton:'u', dur:100, like:'"oo" in food', tip:'Push your lips into a small tight circle. Tongue pulled back and high.' });
  // glides
  add('j', { type:'glide', jaw:.14, open:.28, spread:.7, ton:'j', dur:50, like:'"y" in yes', tip:'A very quick "ee" that slides straight into the next vowel.' });
  add('w', { type:'glide', jaw:.17, open:.2, round:1, ton:'u', dur:50, like:'"w" in we', tip:'Round your lips small, then open quickly into the next vowel.' });
  // lips
  add('p', { stop:1, dur:125, jaw:.08, open:0, press:1, voice:0, spot:'lips', like:'"p" in spin (no puff of air)', tip:'Lips together, then pop open. No puff of air, unlike English "p" in pin.' });
  add('b', { stop:1, dur:115, jaw:.08, open:0, press:1, spot:'lips', like:'"b" in boy', tip:'Lips together, voice on, then open.' });
  add('β', { jaw:.1, open:.03, press:.6, spot:'lips', dur:75, like:'a soft "b", lips almost touch', tip:'Bring your lips close but do not close them. Let the voice hum through. Not an English "v": keep teeth off the lip.' });
  add('m', { stop:1, dur:125, nasal:1, jaw:.08, open:0, press:1, velum:1, spot:'lips', like:'"m" in me', tip:'Lips closed, hum through your nose.' });
  add('f', { jaw:.1, open:.12, tuck:1, voice:0, spot:'teeth', dur:95, like:'"f" in fun', tip:'Top teeth rest on the bottom lip. Blow.' });
  add('v', { jaw:.1, open:.12, tuck:1, spot:'teeth', like:'"v" in van', tip:'Top teeth rest on the bottom lip. Voice on.' });
  add('ɱ', { nasal:1, jaw:.1, open:.12, tuck:1, velum:1, spot:'teeth', like:'an "m" made with teeth on the lip', tip:'Teeth on the bottom lip, already set for the "f" or "v" that follows. Hum through the nose.' });
  // tongue front
  add('t', { stop:1, voice:0, tl:.85, open:.42, jaw:.32, ton:'t', spot:[125,187], like:'"t", but with the tongue on the teeth', tip:'Tongue touches the back of your top teeth, not the ridge behind them. No puff of air.' });
  add('d', { stop:1, tl:.85, open:.42, jaw:.32, ton:'t', spot:[125,187], like:'"d", but with the tongue on the teeth', tip:'Tongue touches the back of your top teeth. Voice on.' });
  add('ð', { ton:'tSoft', dur:90, th:.95, open:.3, jaw:.22, spot:[124,196], like:'close to "th" in this, but softer', tip:'Tongue comes close to the back of the top teeth but does not block the air. Very light.' });
  add('n', { stop:1, nasal:1, velum:1, ton:'n', tl:.9, open:.42, jaw:.32, dur:95, spot:[139,177], like:'"n" in no', tip:'Tongue tip on the ridge behind your top teeth. Sound comes out of the nose.' });
  add('n̪', { stop:1, nasal:1, velum:1, ton:'t', tl:.85, open:.42, jaw:.32, spot:[125,187], like:'"n" said with the tongue on the teeth', tip:'Tongue is already on the back of the top teeth, ready for the next sound.' });
  add('l', { stop:1, ton:'l', spot:[139,177], dur:95, tl:1, open:.45, jaw:.34, like:'"l" in leaf', tip:'Tongue tip on the ridge, air flows round the sides. Keep it light, as in "leaf", never dark as in "full".' });
  add('ɾ', { stop:1, ton:'tap', dur:55, rr:.85, open:.42, jaw:.32, spot:[143,174], like:'the quick "tt" in American butter', tip:'One quick flick of the tongue tip against the ridge. Not an English "r".' });
  add('r', { stop:1, ton:'trill', dur:200, rr:1, open:.5, jaw:.38, trill:1, spot:[145,172], like:'a rolled "r"', tip:'Tongue tip loose near the ridge. Blow so the air makes it flutter two or three times.' });
  add('s', { voice:0, ton:'s', dur:100, spread:.35, open:.2, jaw:.05, spot:[139,178], like:'"s" in see', tip:'Teeth nearly closed, tongue makes a narrow gap at the ridge. Keep it a clean hiss.' });
  add('z', { ton:'s', spread:.35, open:.2, jaw:.05, spot:[139,178], like:'"z" in zoo', tip:'Same as "s", with your voice on.' });
  add('ts', { voice:0, tl:.6, ton:'t', to:'s', dur:125, spread:.35, open:.2, jaw:.05, spot:[130,182], like:'"ts" in cats', tip:'Start with the tongue blocking the air at the teeth, then let go into a sharp "s".' });
  add('dz', { tl:.6, ton:'t', to:'s', dur:115, spread:.35, open:.2, jaw:.05, spot:[130,182], like:'"ds" in beds', tip:'Like "ts" but with your voice on.' });
  add('tʃ', { voice:0, ton:'tS', to:'S', dur:125, round:.55, open:.3, spot:[152,166], like:'"ch" in cheese', tip:'Tongue presses just behind the ridge, then lets go into "sh". Lips push out a little.' });
  add('dʒ', { ton:'tS', to:'S', dur:110, round:.55, open:.3, spot:[152,166], like:'"j" in jeans', tip:'Like "ch" but with your voice on.' });
  add('ʃ', { voice:0, ton:'S', dur:110, round:.6, open:.3, spot:[154,166], like:'"sh" in she', tip:'Tongue near the roof just behind the ridge. Lips push out a little.' });
  // tongue middle
  add('ɲ', { stop:1, nasal:1, velum:1, ton:'ny', dur:100, spread:.6, open:.27, jaw:.18, spot:[186,149], like:'"ny" in canyon, as one sound', tip:'Press the middle of the tongue flat on the roof. Tip stays down behind the bottom teeth.' });
  add('ʎ', { stop:1, ton:'ny', dur:100, spread:.4, spot:[186,149], like:'"lli" in million, as one sound', tip:'Middle of the tongue on the roof, air slips round the sides. Tip stays down.' });
  add('ʝ', { ton:'y', dur:75, spread:.45, spot:[186,150], like:'a strong "y" in yes', tip:'Middle of the tongue rises close to the roof, closer than an English "y", giving a light buzz.' });
  // tongue back
  add('k', { stop:1, voice:0, ton:'k', open:.36, jaw:.24, spot:[246,158], like:'"k" in sky (no puff of air)', tip:'Back of the tongue touches the soft roof, then lets go. No puff of air.' });
  add('g', { stop:1, ton:'k', open:.36, jaw:.24, spot:[246,158], like:'"g" in go', tip:'Back of the tongue touches the soft roof. Voice on.' });
  add('kʲ', { stop:1, voice:0, ton:'kFr', spot:[226,151], like:'"k" in key', tip:'Like "k", but the tongue touches a little further forward.' });
  add('gʲ', { stop:1, ton:'kFr', spot:[226,151], like:'"g" in geese', tip:'Like "g", but the tongue touches a little further forward.' });
  add('ɣ', { ton:'gSoft', dur:55, spot:[246,160], like:'a soft "g" that never fully closes', tip:'Back of the tongue comes near the soft roof without touching. Keep it light and flowing.' });
  add('x', { voice:0, ton:'x', dur:100, open:.42, jaw:.28, spot:[246,160], like:'"h" in hot, but rougher', tip:'Back of the tongue close to the soft roof. Blow so you hear friction, like fogging a mirror.' });
  add('ŋ', { stop:1, nasal:1, velum:1, ton:'k', spot:[246,158], like:'"ng" in sing', tip:'Back of the tongue on the soft roof, sound through the nose.' });
  LA.VOWELS = 'aeɛioɔu';
})(typeof window !== 'undefined' ? window : globalThis);
