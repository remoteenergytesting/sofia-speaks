/* ITALIAN. Rules first, words below. */
(function () {
  const LA = (typeof window !== 'undefined' ? window : globalThis).LA;
  const V = 'aeiouàèéìíòóùú', plain = { à:'a', è:'ɛ', é:'e', ì:'i', í:'i', ò:'ɔ', ó:'o', ù:'u', ú:'u' };
  // Italian spelling does not show these: which vowel is strong, and whether e/o is open. word -> marked form
  const LEX = {}; ('ciào buòn buòno buòna buòni giórno gràzie prègo pèr favóre scùsa sì nò bène arrivedérci séra nòtte àcqua cibo càsa amìco amìca bàgno domàni pésce gnòcchi pìzza zùcchero vìno ròsso ròssa fìglio fìglia famìglia mòlto pòco quésto quésta dóve cóme quàndo perché sóno sèi è siàmo siète hò hài hà vòglio vorrèi stài stàta stàto chiàmo piàce mangiàre bére pàne formàggio caffè càne gàtto lìbro stràda grànde pìccolo tùtto òggi ièri tèmpo cuòre uòmo dònna sìgnora signóra signóre telèfono tàvola nùmero sàbato domènica lèttera màcchina càmera èssere prèndere lèggere vìvere crédere mèdico mùsica àlbero pòpolo farmacìa pizzerìa vìa mìa mìo zìa zìo dùe tùo sùo ìo lèi lùi nòi vói pòi trè ùno quàttro cìnque sètte òtto nòve dièci sémpre ànche àncora ancóra bèllo bèlla bellìssimo cèna prànzo colazióne stazióne trèno parlàre andiàmo andàre màre sóle lùna mèzzo mézzo zèro ragàzzo ragàzza pièno vècchio nuòvo vicìno lontàno rispónde ripètere sùbito fàcile diffìcile possìbile ùltimo pròssimo gióvane lùnedì cuòco làtte tè còsa piède ròsa mése paése bicchière gentìle vediàmo màngio frésco sènza pàrlo lavóro cièlo').split(' ').forEach(w => { const k = LA.strip(w); if (!LEX[k]) LEX[k] = w; });
  ['e','a','di','da','in','con','su','il','lo','la','i','gli','le','un','una','mi','ti','si','ci','vi','che','non','o','del','al','nel'].forEach(w => LEX[w] = null);
  LEX.perche = 'perché'; LEX.lunedi = 'lunedì'; LEX.cibo = 'cìbo'; LEX.signora = 'signóra'; LEX.ancora = 'ancóra'; LEX.per = null; LEX.mezzo = 'mèzzo';
  const DZ = /^(zer|zon|zain|zan)|^mezz/;
  function toSounds(word) {
    // look the word up; also try its other endings (piccolo -> piccola) and the part after an apostrophe (d'acqua)
    const cut = Math.max(word.indexOf("'"), word.indexOf('’')) + 1, head = word.slice(0, cut), tail = word.slice(cut), bare = LA.strip(tail);
    let hit = tail === bare && bare in LEX ? bare : null, mk = hit && LEX[hit];
    if (hit === null && tail === bare && bare.length > 3 && /[aeio]$/.test(bare)) for (const e of 'oaei') { const k = bare.slice(0, -1) + e; if (LEX[k] && !/[àèéìòóù]$/.test(LEX[k])) { hit = k; mk = LEX[k].slice(0, -1) + bare.slice(-1); break; } }
    const known = hit !== null, w = head + (mk && mk.length === tail.length ? mk : tail);
    const ph = []; let hold = -1;
    const c = i => w[i] || '', isV = x => x && V.includes(x), front = x => x && 'eièéìí'.includes(x);
    const put = (p, i, o) => { ph.push(Object.assign({ p, at: hold >= 0 ? hold : i }, o)); hold = -1; };
    const two = (p, i, o) => { ph.push({ p, at: i, gem1: 1 }); ph.push(Object.assign({ p, at: i + 1, gem: 1 }, o)); };
    // silent i after soft c/g/sc/gl: ciao, giorno, figlio
    const skipI = i => c(i) === 'i' && isV(c(i+1)) ? 1 : 0;
    for (let i = 0; i < w.length; i++) {
      const x = c(i), n = c(i+1);
      if (isV(x)) { put(plain[x] || x, i, { v: 1, acc: !!plain[x] }); continue; }
      if (x === 'h') { if (hold < 0) hold = i; continue; }
      if (x === 'c' || x === 'g') {
        const dbl = n === x, j = i + (dbl ? 1 : 0), a = c(j+1);
        if (x === 'g' && n === 'n') { put('ɲ', i); i++; continue; }
        if (x === 'g' && n === 'l' && c(i+2) === 'i' && (isV(c(i+3)) || i + 3 >= w.length)) { put('ʎ', i); i += 1 + skipI(i+2); continue; }
        let p = x === 'c' ? 'k' : 'g', used = 0;
        if (a === 'h') used = 1; else if (front(a)) { p = x === 'c' ? 'tʃ' : 'dʒ'; used = skipI(j+1); }
        if (dbl) two(p, i); else put(p, i);
        i = j + used; continue;
      }
      if (x === 'c' || x === 'q') { put('k', i); continue; }
      if (x === 's' && n === 'c' && front(c(i+2))) { put('ʃ', i); i += 1 + skipI(i+2); continue; }
      if (x === 'z') { const p = DZ.test(LA.strip(w)) ? 'dz' : 'ts'; if (n === 'z') { two(p, i); i++; } else put(p, i); continue; }
      if (x === 's' && n !== 's') { put((isV(c(i-1)) && isV(n)) || (n && 'bdglmnrv'.includes(n)) ? 'z' : 's', i); continue; }
      const map = { r: 'r', j: 'j', y: 'i', x: 's', w: 'v' }, p = map[x] || ('pbtdkfvmnsl'.includes(x) ? x : null);
      if (!p) continue;
      if (n === x) { two(p, i); i++; } else put(p === 'r' ? 'ɾ' : p, i);
    }
    ph.forEach((q, i) => { if (q.p === 'ɾ' && (i === 0)) q.p = 'r'; });
    // c in "acqua"
    const vowels = ph.filter(q => q.v).length;
    for (let i = 0; i < ph.length; i++) {
      const q = ph[i]; if (!(q.p === 'i' || q.p === 'u') || q.acc) continue;
      const nx = ph[i+1], pv = ph[i-1];
      const afterQ = q.p === 'u' && pv && pv.p === 'k' && 'q' === w[q.at-1];
      if (nx && nx.v && LA.isVowelPhone(nx.p) && (afterQ || vowels > 2 || nx.acc)) q.p = q.p === 'i' ? 'j' : 'w';
      else if (pv && pv.v && LA.isVowelPhone(pv.p) && pv.p !== q.p) { q.p = q.p === 'i' ? 'j' : 'w'; q.coda = 1; }
    }
    const nuc = ph.filter(q => LA.isVowelPhone(q.p));
    const s = ph.find(q => q.acc) || (nuc.length > 1 && isV(w[w.length-1]) ? nuc[nuc.length-2] : nuc[nuc.length-1]);
    if (s) { s.stress = 1; if (s.acc && mk && /[éó]/.test(w)) s.p = s.p; }
    return { ph, guessed: !known && !/[àèéìòóù]/.test(word) && nuc.length > 1 };
  }
  function context(f) {
    for (let i = 0; i < f.length; i++) {
      const q = f[i], nx = f[i+1]; if (!nx) { if (q.p === 'k' || q.p === 'g') {} continue; }
      if (q.p === 'n' && !q.gem1) q.p = /^[pbm]$/.test(nx.p) ? 'm' : /^[fv]$/.test(nx.p) ? 'ɱ' : /^(t|d|ts|dz)$/.test(nx.p) ? 'n̪' : /^[kg]/.test(nx.p) ? 'ŋ' : 'n';
      if ((q.p === 'k' || q.p === 'g')) { const v = q.gem1 ? f[i+2] : nx; if (v && /^[eɛij]$/.test(v.p)) q.p += 'ʲ'; }
    }
  }
  LA.register({
    id: 'it', name: 'Italian', note: '', voices: ['it-IT','it'], recog: 'it-IT', sPlus: true,
    prefer: ['Alice','Federica','Emma','Elsa','Isabella','Google italiano'],
    numbers: 'zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove venti'.split(' '),
    toSounds, context,
    sample: 'Buongiorno, come stai?\nMi piace molto la musica.\nAndiamo al mare domani.',
    lessons: [
      { name: 'First words', items: [
        { w:'ciao', en:'hi / bye', mean:'Friendly hello and goodbye.', s:'Ciao, come stai?', sEn:'Hi, how are you?' },
        { w:'grazie', en:'thank you', mean:'What you say when someone helps you.', s:'Grazie, molto gentile.', sEn:'Thank you, very kind.' },
        { w:'per favore', en:'please', mean:'Makes any request polite.', s:'Un caffè, per favore.', sEn:'A coffee, please.' },
        { w:'sì', en:'yes', mean:'Yes.', s:'Sì, va bene.', sEn:'Yes, all right.' },
        { w:'buona sera', en:'good evening', mean:'A greeting from late afternoon on.', s:'Buona sera, signora.', sEn:'Good evening, ma\'am.' },
        { w:'arrivederci', en:'goodbye', mean:'A polite goodbye.', s:'Arrivederci, a domani.', sEn:'Goodbye, see you tomorrow.' } ] },
      { name: 'Everyday', items: [
        { w:'acqua', en:'water', mean:'The drink.', s:'Vorrei un bicchiere d\'acqua.', sEn:'I would like a glass of water.' },
        { w:'casa', en:'house', mean:'House or home.', s:'La mia casa è piccola.', sEn:'My house is small.' },
        { w:'amico', en:'friend', mean:'A male friend. A female friend is "amica".', s:'Lui è il mio amico.', sEn:'He is my friend.' },
        { w:'bagno', en:'bathroom', mean:'Bathroom or toilet.', s:'Dove è il bagno?', sEn:'Where is the bathroom?' },
        { w:'domani', en:'tomorrow', mean:'The day after today.', s:'Ci vediamo domani.', sEn:'See you tomorrow.' },
        { w:'notte', en:'night', mean:'Night. Hold the "tt" a moment.', s:'Buona notte a tutti.', sEn:'Good night, everyone.' } ] },
      { name: 'Tricky sounds', items: [
        { w:'famiglia', en:'family', mean:'Family. "gli" is one sound.', s:'La mia famiglia è grande.', sEn:'My family is big.' },
        { w:'gnocchi', en:'gnocchi', mean:'Small potato dumplings. "gn" is one sound.', s:'Mangio gli gnocchi.', sEn:'I eat gnocchi.' },
        { w:'pesce', en:'fish', mean:'Fish, as food. "sc" before "e" sounds like "sh".', s:'Il pesce è fresco.', sEn:'The fish is fresh.' },
        { w:'pizza', en:'pizza', mean:'You know this one. Say "PEET-tsah".', s:'Voglio una pizza.', sEn:'I want a pizza.' },
        { w:'rosso', en:'red', mean:'The color red.', s:'Il vino rosso è buono.', sEn:'The red wine is good.' },
        { w:'zucchero', en:'sugar', mean:'Sugar. The first part is strong.', s:'Senza zucchero, grazie.', sEn:'No sugar, thank you.' } ] } ]
  });
})();
