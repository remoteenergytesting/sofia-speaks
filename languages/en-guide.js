/* ENGLISH, only so Sofia's lips move while she gives instructions. Rough on purpose; never shown as a lesson. */
(function () {
  const LA = window.LA;
  const RULES = [[/^(tion|sion)/,'ʃen'],[/^th/,'ð'],[/^(sh)/,'ʃ'],[/^(ch|tch)/,'tʃ'],[/^ng/,'ŋ'],[/^ph/,'f'],[/^(ck|qu|q)/,'k'],[/^(ee|ea|ie|ey)/,'i'],[/^(oo|ou|ew)/,'u'],[/^(ow|oa)/,'o'],[/^(ai|ay|ei)/,'e'],[/^(au|aw|al(?=[lk]))/,'ɔ'],[/^e$/,''],[/^wh/,'w'],[/^y(?=[aeiou])/,'j'],[/^y/,'i'],[/^c(?=[ei])/,'s'],[/^c/,'k'],[/^x/,'ks'],[/^j/,'dʒ'],[/^h/,''],[/^r/,'w'],[/^i/,'ɛ'],[/^([a-z])\1/,'$'],[/^[a-z]/,'$']];
  LA.register({ id:'en', name:'English', guideOnly:true, voices:['en-US','en-GB','en'], prefer:['Samantha','Ava','Allison','Zira','Aria','Jenny','Google US English','Karen','Moira'], numbers:[], context(){},
    toSounds(w) { w = w.replace(/[^a-z]/g,''); const ph = []; let i = 0;
      while (i < w.length) { const r = w.slice(i); const h = RULES.find(q => q[0].test(r)); if (!h) { i++; continue; } const m = r.match(h[0])[0]; let o = h[1] === '$' ? m[0] : h[1];
        while (o) { const id = ['tʃ','dʒ'].find(k => o.startsWith(k)) || o[0]; if (LA.PHONES[id]) ph.push({ p:id, at:i }); o = o.slice(id.length); } i += m.length; }
      const v = ph.find(p => LA.isVowelPhone(p.p)); if (v) v.stress = 1; return { ph }; } });
})();
