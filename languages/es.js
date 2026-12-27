/* SPANISH (Latin American). Rules first, words below. */
(function () {
  const LA = (typeof window !== 'undefined' ? window : globalThis).LA;
  const V = 'aeiouáéíóúü', plain = { á:'a', é:'e', í:'i', ó:'o', ú:'u', ü:'u' };
  function toSounds(w) {
    const ph = []; let hold = -1;
    const c = i => w[i] || '';
    const put = (p, i, o) => { ph.push(Object.assign({ p, at: hold >= 0 ? hold : i }, o)); hold = -1; };
    const front = x => x && 'eiéí'.includes(x);
    for (let i = 0; i < w.length; i++) {
      const x = c(i), n = c(i+1);
      if (V.includes(x)) { put(plain[x] || x, i, { v: x, acc: 'áéíóú'.includes(x) }); continue; }
      switch (x) {
        case 'h': if (hold < 0) hold = i; break;
        case 'c': if (n === 'h') { put('tʃ', i); i++; } else if (front(n)) put('s', i); else put('k', i); break;
        case 'q': put('k', i); if (n === 'u') i++; break;
        case 'g': if (front(n)) put('x', i); else if (n === 'u' && front(c(i+2))) { put('g', i); i++; } else put('g', i); break;
        case 'j': put('x', i); break;
        case 'z': put('s', i); break;
        case 'x': if (i === 0) put('s', i); else if (/^m[eé]xic/.test(w)) put('x', i); else { put('k', i); put('s', i); } break;
        case 'ñ': put('ɲ', i); break;
        case 'v': put('b', i); break;
        case 'l': if (n === 'l') { put('ʝ', i); i++; } else put('l', i); break;
        case 'r': if (n === 'r') { put('r', i); i++; } else put(i === 0 || 'lns'.includes(c(i-1)) ? 'r' : 'ɾ', i); break;
        case 'y': if (n && V.includes(n)) put('ʝ', i); else put('i', i, { v: 'i', y: ph.length > 0 }); break;
        case 'w': put('w', i); break;
        default: if ('pbtdkfmnsl'.includes(x)) put(x, i);
      }
    }
    // weak i/u beside another vowel becomes a glide
    for (let i = 0; i < ph.length; i++) {
      const q = ph[i]; if (!(q.p === 'i' || q.p === 'u') || q.acc) continue;
      const nx = ph[i+1], pv = ph[i-1];
      if (nx && nx.v && LA.isVowelPhone(nx.p)) q.p = q.p === 'i' ? 'j' : 'w';
      else if (pv && pv.v && LA.isVowelPhone(pv.p) && pv.p !== q.p) { q.p = q.p === 'i' ? 'j' : 'w'; q.coda = 1; }
    }
    const nuc = ph.filter(q => LA.isVowelPhone(q.p));
    const s = ph.find(q => q.acc) || (nuc.length > 1 && /[aeiouns]$/.test(w) ? nuc[nuc.length-2] : nuc[nuc.length-1]);
    if (s) s.stress = 1;
    return { ph, guessed: false };
  }
  // neighbours: soft b/d/g, n copying the next sound, k/g further forward before e/i
  function context(f) {
    for (let i = 0; i < f.length; i++) {
      const q = f[i], pv = f[i-1], nx = f[i+1], p = pv && pv.p;
      const hard = !p || p === '_' || /^[mnŋɱɲ]/.test(p);
      if (q.p === 'b' && !hard) q.p = 'β';
      else if (q.p === 'd' && !hard && p !== 'l') q.p = 'ð';
      else if (q.p === 'g' && !hard) q.p = 'ɣ';
      if (q.p === 'n' && nx) q.p = /^[pbm]$/.test(nx.p) ? 'm' : nx.p === 'f' ? 'ɱ' : /^[td]$/.test(nx.p) ? 'n̪' : /^[kgx]$/.test(nx.p) ? 'ŋ' : 'n';
      if ((q.p === 'k' || q.p === 'g') && nx && /^[eij]$/.test(nx.p)) q.p += 'ʲ';
    }
  }
  LA.register({
    id: 'es', name: 'Spanish', note: 'Latin American', voices: ['es-MX','es-US','es-419','es'], recog: 'es-MX',
    prefer: ['Paulina','Mónica','Monica','Sabina','Dalia','Google español de Estados Unidos','Google español'],
    numbers: 'cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte'.split(' '),
    toSounds, context,
    sample: 'Buenos días, ¿cómo estás?\nMe gusta mucho la música.\nVamos a la playa mañana.',
    lessons: [
      { name: 'First words', items: [
        { w:'hola', en:'hello', mean:'A friendly greeting, any time of day.', s:'Hola, me llamo Ana.', sEn:'Hello, my name is Ana.' },
        { w:'gracias', en:'thank you', mean:'What you say when someone helps you.', s:'Muchas gracias por todo.', sEn:'Thank you very much for everything.' },
        { w:'por favor', en:'please', mean:'Makes any request polite.', s:'Un café, por favor.', sEn:'A coffee, please.' },
        { w:'sí', en:'yes', mean:'Yes. The accent mark matters: "si" without it means "if".', s:'Sí, claro.', sEn:'Yes, of course.' },
        { w:'buenos días', en:'good morning', mean:'Used until about midday.', s:'Buenos días, señora.', sEn:'Good morning, ma\'am.' },
        { w:'adiós', en:'goodbye', mean:'Said when leaving.', s:'Adiós, hasta mañana.', sEn:'Goodbye, see you tomorrow.' } ] },
      { name: 'Everyday', items: [
        { w:'agua', en:'water', mean:'The drink.', s:'Quiero un vaso de agua.', sEn:'I want a glass of water.' },
        { w:'comida', en:'food', mean:'Food, or a meal.', s:'La comida está muy rica.', sEn:'The food is very tasty.' },
        { w:'casa', en:'house', mean:'House or home.', s:'Mi casa es tu casa.', sEn:'My house is your house.' },
        { w:'amigo', en:'friend', mean:'A male friend. A female friend is "amiga".', s:'Él es mi amigo.', sEn:'He is my friend.' },
        { w:'baño', en:'bathroom', mean:'Bathroom or toilet.', s:'¿Dónde está el baño?', sEn:'Where is the bathroom?' },
        { w:'mañana', en:'tomorrow', mean:'Tomorrow. "La mañana" means the morning.', s:'Nos vemos mañana.', sEn:'See you tomorrow.' } ] },
      { name: 'Tricky sounds', items: [
        { w:'pero', en:'but', mean:'But. One quick tongue flick, not a roll.', s:'Es caro, pero bueno.', sEn:'It is expensive, but good.' },
        { w:'perro', en:'dog', mean:'Dog. Here the "rr" is rolled.', s:'El perro es grande.', sEn:'The dog is big.' },
        { w:'rojo', en:'red', mean:'The color red. Rolled "r" to start, rough "h" for the "j".', s:'El coche es rojo.', sEn:'The car is red.' },
        { w:'calle', en:'street', mean:'Street. "ll" sounds like a strong "y".', s:'La calle es larga.', sEn:'The street is long.' },
        { w:'mucho', en:'a lot', mean:'A lot, much.', s:'Me gusta mucho.', sEn:'I like it a lot.' },
        { w:'queso', en:'cheese', mean:'Cheese. "qu" is just a "k".', s:'Quiero pan con queso.', sEn:'I want bread with cheese.' } ] } ]
  });
})();
