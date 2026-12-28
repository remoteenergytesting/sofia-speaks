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
      { name:'First words', group:'Start here', items: [
        { w:'hola', en:'hello', mean:'A friendly greeting, any time of day.', s:'Hola, me llamo Ana.', sEn:'Hello, my name is Ana.' },
        { w:'gracias', en:'thank you', mean:'What you say when someone helps you.', s:'Muchas gracias por todo.', sEn:'Thank you very much for everything.' },
        { w:'por favor', en:'please', mean:'Makes any request polite.', s:'Un café, por favor.', sEn:'A coffee, please.' },
        { w:'sí', en:'yes', mean:'Yes. The accent mark matters: "si" without it means "if".', s:'Sí, claro.', sEn:'Yes, of course.' },
        { w:'buenos días', en:'good morning', mean:'Used until about midday.', s:'Buenos días, señora.', sEn:'Good morning, ma\'am.' },
        { w:'adiós', en:'goodbye', mean:'Said when leaving.', s:'Adiós, hasta mañana.', sEn:'Goodbye, see you tomorrow.' } ] },
      { name:'Everyday', group:'Start here', items: [
        { w:'agua', en:'water', mean:'The drink.', s:'Quiero un vaso de agua.', sEn:'I want a glass of water.' },
        { w:'comida', en:'food', mean:'Food, or a meal.', s:'La comida está muy rica.', sEn:'The food is very tasty.' },
        { w:'casa', en:'house', mean:'House or home.', s:'Mi casa es tu casa.', sEn:'My house is your house.' },
        { w:'amigo', en:'friend', mean:'A male friend. A female friend is "amiga".', s:'Él es mi amigo.', sEn:'He is my friend.' },
        { w:'baño', en:'bathroom', mean:'Bathroom or toilet.', s:'¿Dónde está el baño?', sEn:'Where is the bathroom?' },
        { w:'mañana', en:'tomorrow', mean:'Tomorrow. "La mañana" means the morning.', s:'Nos vemos mañana.', sEn:'See you tomorrow.' } ] },
      { name:'Tricky sounds', group:'Start here', items: [
        { w:'pero', en:'but', mean:'But. One quick tongue flick, not a roll.', s:'Es caro, pero bueno.', sEn:'It is expensive, but good.' },
        { w:'perro', en:'dog', mean:'Dog. Here the "rr" is rolled.', s:'El perro es grande.', sEn:'The dog is big.' },
        { w:'rojo', en:'red', mean:'The color red. Rolled "r" to start, rough "h" for the "j".', s:'El coche es rojo.', sEn:'The car is red.' },
        { w:'calle', en:'street', mean:'Street. "ll" sounds like a strong "y".', s:'La calle es larga.', sEn:'The street is long.' },
        { w:'mucho', en:'a lot', mean:'A lot, much.', s:'Me gusta mucho.', sEn:'I like it a lot.' },
        { w:'queso', en:'cheese', mean:'Cheese. "qu" is just a "k".', s:'Quiero pan con queso.', sEn:'I want bread with cheese.' } ] },
      { name:'Family and people', group:'Everyday life', items:[
        { w:'mamá', en:'mom', mean:'Mom. The accent mark puts the strong part at the end.', s:'Mi mamá cocina muy bien.', sEn:'My mom cooks very well.' },
        { w:'papá', en:'dad', mean:'Dad. Without the accent mark, "papa" is a potato.', s:'Mi papá trabaja mucho.', sEn:'My dad works a lot.' },
        { w:'hermano', en:'brother', mean:'Brother. A sister is "hermana". The "h" is silent.', s:'Tengo un hermano.', sEn:'I have a brother.' },
        { w:'niña', en:'girl', mean:'Girl. A boy is "niño".', s:'La niña lee un libro.', sEn:'The girl is reading a book.' },
        { w:'familia', en:'family', mean:'Family.', s:'Mi familia es grande.', sEn:'My family is big.' },
        { w:'feliz', en:'happy', mean:'Happy. In Latin America the "z" is just an "s".', s:'Hoy estoy feliz.', sEn:'Today I am happy.' } ] },
      { name:'Food and drink', group:'Food and shopping', items:[
        { w:'pan', en:'bread', mean:'Bread.', s:'El pan está caliente.', sEn:'The bread is hot.' },
        { w:'leche', en:'milk', mean:'Milk.', s:'Quiero leche fría.', sEn:'I want cold milk.' },
        { w:'pollo', en:'chicken', mean:'Chicken, as food. "ll" sounds like a strong "y".', s:'Me gusta el pollo.', sEn:'I like chicken.' },
        { w:'manzana', en:'apple', mean:'Apple.', s:'La manzana es roja.', sEn:'The apple is red.' },
        { w:'jugo', en:'juice', mean:'Juice. The "j" is a rough "h".', s:'Un jugo de naranja, por favor.', sEn:'An orange juice, please.' },
        { w:'la cuenta', en:'the bill', mean:'What you ask for when you finish eating.', s:'La cuenta, por favor.', sEn:'The bill, please.' } ] },
      { name:'Going out', group:'Out and about', items:[
        { w:'playa', en:'beach', mean:'Beach.', s:'Vamos a la playa.', sEn:'We are going to the beach.' },
        { w:'tienda', en:'store', mean:'Store or shop.', s:'La tienda está cerrada.', sEn:'The store is closed.' },
        { w:'izquierda', en:'left', mean:'Left, the direction.', s:'Gira a la izquierda.', sEn:'Turn left.' },
        { w:'derecha', en:'right', mean:'Right, the direction.', s:'El hotel está a la derecha.', sEn:'The hotel is on the right.' },
        { w:'ayuda', en:'help', mean:'Help.', s:'Necesito ayuda, por favor.', sEn:'I need help, please.' },
        { w:'¿cuánto cuesta?', en:'how much is it?', mean:'Use it in any store.', s:'¿Cuánto cuesta este libro?', sEn:'How much does this book cost?' } ] },
      { name:'Being polite', group:'Start here', items:[
        { w:'perdón', en:'sorry, excuse me', mean:'To say sorry, or to get past someone.', s:'Perdón, no entiendo.', sEn:'Sorry, I don\'t understand.' },
        { w:'de nada', en:'you\'re welcome', mean:'The answer to "gracias".', s:'De nada, amigo.', sEn:'You\'re welcome, friend.' },
        { w:'mucho gusto', en:'nice to meet you', mean:'Said when you meet someone new.', s:'Mucho gusto, soy Ana.', sEn:'Nice to meet you, I\'m Ana.' },
        { w:'buenas noches', en:'good night', mean:'Used after dark, to greet or to say goodbye.', s:'Buenas noches, mamá.', sEn:'Good night, mom.' },
        { w:'hasta luego', en:'see you later', mean:'A friendly goodbye.', s:'Hasta luego, señor.', sEn:'See you later, sir.' },
        { w:'bienvenidos', en:'welcome', mean:'Said to a group. To one woman, say "bienvenida".', s:'Bienvenidos a mi casa.', sEn:'Welcome to my house.' } ] },
      { name:'Numbers', group:'Start here', items:[
        { w:'uno', en:'one', mean:'The number 1.', s:'Tengo uno más.', sEn:'I have one more.' },
        { w:'dos', en:'two', mean:'The number 2.', s:'Quiero dos tacos.', sEn:'I want two tacos.' },
        { w:'tres', en:'three', mean:'The number 3.', s:'Tengo tres hijos.', sEn:'I have three children.' },
        { w:'cinco', en:'five', mean:'The number 5. Four is "cuatro".', s:'Son las cinco.', sEn:'It is five o\'clock.' },
        { w:'diez', en:'ten', mean:'The number 10. The "z" is an "s" in Latin America.', s:'Cuesta diez pesos.', sEn:'It costs ten pesos.' },
        { w:'cien', en:'one hundred', mean:'The number 100.', s:'Hay cien personas.', sEn:'There are one hundred people.' } ] },
      { name:'Days and time', group:'Start here', items:[
        { w:'hoy', en:'today', mean:'Today. The "h" is silent.', s:'Hoy es lunes.', sEn:'Today is Monday.' },
        { w:'ayer', en:'yesterday', mean:'Yesterday.', s:'Ayer fue lunes.', sEn:'Yesterday was Monday.' },
        { w:'ahora', en:'now', mean:'Now. The "h" is silent.', s:'Vamos ahora.', sEn:'Let\'s go now.' },
        { w:'lunes', en:'Monday', mean:'Monday. Days have no capital letter in Spanish.', s:'El lunes trabajo.', sEn:'On Monday I work.' },
        { w:'viernes', en:'Friday', mean:'Friday.', s:'El viernes hay fiesta.', sEn:'On Friday there is a party.' },
        { w:'domingo', en:'Sunday', mean:'Sunday.', s:'El domingo descanso.', sEn:'On Sunday I rest.' } ] },
      { name:'Colors', group:'Start here', items:[
        { w:'azul', en:'blue', mean:'The color blue.', s:'El cielo es azul.', sEn:'The sky is blue.' },
        { w:'verde', en:'green', mean:'The color green.', s:'La puerta es verde.', sEn:'The door is green.' },
        { w:'amarillo', en:'yellow', mean:'The color yellow. "ll" sounds like a strong "y".', s:'El sol es amarillo.', sEn:'The sun is yellow.' },
        { w:'blanco', en:'white', mean:'The color white. For a "la" word, say "blanca".', s:'El gato es blanco.', sEn:'The cat is white.' },
        { w:'negro', en:'black', mean:'The color black.', s:'Tengo un zapato negro.', sEn:'I have a black shoe.' },
        { w:'morado', en:'purple', mean:'The color purple.', s:'El vestido es morado.', sEn:'The dress is purple.' } ] },
      { name:'Animals', group:'Everyday life', items:[
        { w:'gato', en:'cat', mean:'Cat.', s:'El gato duerme.', sEn:'The cat is sleeping.' },
        { w:'pájaro', en:'bird', mean:'Bird. The strong part is at the start.', s:'El pájaro canta.', sEn:'The bird is singing.' },
        { w:'caballo', en:'horse', mean:'Horse. "ll" sounds like a strong "y".', s:'El caballo corre.', sEn:'The horse is running.' },
        { w:'vaca', en:'cow', mean:'Cow. The "v" sounds like a "b".', s:'La vaca come hierba.', sEn:'The cow eats grass.' },
        { w:'pez', en:'fish', mean:'A live fish. Fish on your plate is "pescado".', s:'El pez nada rápido.', sEn:'The fish swims fast.' },
        { w:'conejo', en:'rabbit', mean:'Rabbit. The "j" is a rough "h".', s:'El conejo es pequeño.', sEn:'The rabbit is small.' } ] },
      { name:'My body', group:'Everyday life', items:[
        { w:'cabeza', en:'head', mean:'Head.', s:'Me duele la cabeza.', sEn:'My head hurts.' },
        { w:'mano', en:'hand', mean:'Hand. It ends in "o", but we say "la mano".', s:'Dame la mano.', sEn:'Give me your hand.' },
        { w:'ojo', en:'eye', mean:'Eye. The "j" is a rough "h".', s:'Tengo los ojos verdes.', sEn:'I have green eyes.' },
        { w:'boca', en:'mouth', mean:'Mouth.', s:'Abre la boca.', sEn:'Open your mouth.' },
        { w:'nariz', en:'nose', mean:'Nose.', s:'Mi nariz está fría.', sEn:'My nose is cold.' },
        { w:'corazón', en:'heart', mean:'Heart. The strong part is at the end.', s:'Mi corazón late rápido.', sEn:'My heart beats fast.' } ] },
      { name:'At home', group:'Everyday life', items:[
        { w:'mesa', en:'table', mean:'Table.', s:'La mesa es redonda.', sEn:'The table is round.' },
        { w:'silla', en:'chair', mean:'Chair. "ll" sounds like a strong "y".', s:'La silla está rota.', sEn:'The chair is broken.' },
        { w:'cama', en:'bed', mean:'Bed.', s:'Mi cama es cómoda.', sEn:'My bed is comfortable.' },
        { w:'puerta', en:'door', mean:'Door.', s:'Cierra la puerta.', sEn:'Close the door.' },
        { w:'ventana', en:'window', mean:'Window.', s:'Abre la ventana.', sEn:'Open the window.' },
        { w:'cocina', en:'kitchen', mean:'Kitchen.', s:'Mamá está en la cocina.', sEn:'Mom is in the kitchen.' } ] },
      { name:'At the table', group:'Food and shopping', items:[
        { w:'café', en:'coffee', mean:'Coffee. It also means the color brown.', s:'Un café con leche.', sEn:'A coffee with milk.' },
        { w:'huevo', en:'egg', mean:'Egg. The "h" is silent.', s:'Quiero un huevo frito.', sEn:'I want a fried egg.' },
        { w:'arroz', en:'rice', mean:'Rice. Rolled "rr".', s:'Me gusta el arroz.', sEn:'I like rice.' },
        { w:'carne', en:'meat', mean:'Meat, often beef.', s:'No como carne.', sEn:'I don\'t eat meat.' },
        { w:'helado', en:'ice cream', mean:'Ice cream. The "h" is silent.', s:'El helado está delicioso.', sEn:'The ice cream is delicious.' },
        { w:'azúcar', en:'sugar', mean:'Sugar.', s:'Sin azúcar, por favor.', sEn:'Without sugar, please.' } ] },
      { name:'Getting around', group:'Out and about', items:[
        { w:'coche', en:'car', mean:'Car. Many people also say "carro".', s:'Mi coche es nuevo.', sEn:'My car is new.' },
        { w:'autobús', en:'bus', mean:'Bus.', s:'El autobús llega tarde.', sEn:'The bus arrives late.' },
        { w:'avión', en:'airplane', mean:'Airplane.', s:'El avión es enorme.', sEn:'The airplane is huge.' },
        { w:'aeropuerto', en:'airport', mean:'Airport.', s:'Voy al aeropuerto.', sEn:'I am going to the airport.' },
        { w:'dinero', en:'money', mean:'Money.', s:'No tengo dinero.', sEn:'I don\'t have money.' },
        { w:'teléfono', en:'phone', mean:'Phone.', s:'¿Dónde está mi teléfono?', sEn:'Where is my phone?' } ] },
      { name:'How I feel', group:'Everyday life', items:[
        { w:'cansado', en:'tired', mean:'Tired, said by a man. A woman says "cansada".', s:'Estoy muy cansado.', sEn:'I am very tired.' },
        { w:'triste', en:'sad', mean:'Sad.', s:'¿Por qué estás triste?', sEn:'Why are you sad?' },
        { w:'enfermo', en:'sick', mean:'Sick, said by a man. A woman says "enferma".', s:'Mi hijo está enfermo.', sEn:'My son is sick.' },
        { w:'hambre', en:'hunger', mean:'Spanish says "I have hunger" for "I am hungry".', s:'Tengo mucha hambre.', sEn:'I am very hungry.' },
        { w:'sed', en:'thirst', mean:'Spanish says "I have thirst" for "I am thirsty".', s:'Tengo sed.', sEn:'I am thirsty.' },
        { w:'frío', en:'cold', mean:'Cold.', s:'Hace mucho frío.', sEn:'It is very cold.' } ] },
      { name:'Doing things', group:'Building sentences', items:[
        { w:'comer', en:'to eat', mean:'To eat.', s:'Vamos a comer.', sEn:'Let\'s eat.' },
        { w:'beber', en:'to drink', mean:'To drink. Both "b" sounds use the lips.', s:'Quiero beber agua.', sEn:'I want to drink water.' },
        { w:'hablar', en:'to speak', mean:'To speak. The "h" is silent.', s:'Quiero hablar español.', sEn:'I want to speak Spanish.' },
        { w:'dormir', en:'to sleep', mean:'To sleep.', s:'Necesito dormir.', sEn:'I need to sleep.' },
        { w:'jugar', en:'to play', mean:'To play a game or a sport.', s:'Los niños quieren jugar.', sEn:'The children want to play.' },
        { w:'aprender', en:'to learn', mean:'To learn.', s:'Me gusta aprender.', sEn:'I like to learn.' } ] },
      { name:'Describing', group:'Building sentences', items:[
        { w:'grande', en:'big', mean:'Big.', s:'La ciudad es grande.', sEn:'The city is big.' },
        { w:'pequeño', en:'small', mean:'Small. For a "la" word, say "pequeña".', s:'Mi cuarto es pequeño.', sEn:'My room is small.' },
        { w:'bonito', en:'pretty', mean:'Pretty. For a "la" word, say "bonita".', s:'Qué bonito día.', sEn:'What a pretty day.' },
        { w:'nuevo', en:'new', mean:'New.', s:'Es un libro nuevo.', sEn:'It is a new book.' },
        { w:'fácil', en:'easy', mean:'Easy.', s:'El español es fácil.', sEn:'Spanish is easy.' },
        { w:'rápido', en:'fast', mean:'Fast.', s:'Habla muy rápido.', sEn:'He speaks very fast.' } ] },
      { name:'Meeting people', group:'Talking', items:[
        { w:'¿cómo te llamas?', en:'what\'s your name?', mean:'The friendly way to ask someone\'s name.', s:'Hola, ¿cómo te llamas?', sEn:'Hi, what\'s your name?' },
        { w:'me llamo', en:'my name is', mean:'Say your name right after it.', s:'Me llamo Sofía.', sEn:'My name is Sofia.' },
        { w:'¿cómo estás?', en:'how are you?', mean:'To a friend. To an older person say "¿cómo está?".', s:'Hola, ¿cómo estás hoy?', sEn:'Hi, how are you today?' },
        { w:'muy bien', en:'very well', mean:'The usual answer to "how are you?".', s:'Estoy muy bien, gracias.', sEn:'I\'m very well, thank you.' },
        { w:'¿y tú?', en:'and you?', mean:'Gives the question back.', s:'Bien, gracias, ¿y tú?', sEn:'Fine, thanks, and you?' },
        { w:'¿de dónde eres?', en:'where are you from?', mean:'Asks which place someone comes from.', s:'¿De dónde eres tú?', sEn:'Where are you from?' },
        { w:'soy de', en:'I\'m from', mean:'Say your country or city after it.', s:'Soy de los Estados Unidos.', sEn:'I\'m from the United States.' },
        { w:'igualmente', en:'likewise', mean:'The answer to "nice to meet you".', s:'Igualmente, mucho gusto.', sEn:'Likewise, nice to meet you.' },
        { w:'señora', en:'ma\'am', mean:'Polite word for a woman.', s:'Buenas tardes, señora.', sEn:'Good afternoon, ma\'am.' },
        { w:'vivo en', en:'I live in', mean:'Say your city after it.', s:'Vivo en una ciudad pequeña.', sEn:'I live in a small city.' },
        { w:'¿cuántos años tienes?', en:'how old are you?', mean:'Word for word: how many years do you have?', s:'¿Cuántos años tienes ahora?', sEn:'How old are you now?' },
        { w:'hablo un poco', en:'I speak a little', mean:'Good to know when you are learning.', s:'Hablo un poco de español.', sEn:'I speak a little Spanish.' } ] },
      { name:'Small talk', group:'Talking', items:[
        { w:'¿qué tal?', en:'how\'s it going?', mean:'A relaxed way to say hello.', s:'Hola, ¿qué tal todo?', sEn:'Hi, how\'s everything going?' },
        { w:'¿qué haces?', en:'what are you doing?', mean:'Also asks what your job is.', s:'¿Qué haces esta noche?', sEn:'What are you doing tonight?' },
        { w:'claro', en:'of course', mean:'A friendly yes.', s:'Claro que sí.', sEn:'Of course, yes.' },
        { w:'¿de verdad?', en:'really?', mean:'Shows surprise.', s:'¿De verdad? No lo sabía.', sEn:'Really? I didn\'t know that.' },
        { w:'no sé', en:'I don\'t know', mean:'Short and very common.', s:'No sé qué decir.', sEn:'I don\'t know what to say.' },
        { w:'no entiendo', en:'I don\'t understand', mean:'Say it any time you are lost.', s:'No entiendo esta palabra.', sEn:'I don\'t understand this word.' },
        { w:'más despacio', en:'slower', mean:'Ask people to speak slower.', s:'Más despacio, por favor.', sEn:'Slower, please.' },
        { w:'otra vez', en:'again', mean:'One more time.', s:'¿Lo puedes decir otra vez?', sEn:'Can you say it again?' },
        { w:'tal vez', en:'maybe', mean:'Maybe yes, maybe no.', s:'Tal vez mañana.', sEn:'Maybe tomorrow.' },
        { w:'me gusta', en:'I like', mean:'Word for word: it pleases me.', s:'Me gusta esta canción.', sEn:'I like this song.' },
        { w:'yo también', en:'me too', mean:'You agree.', s:'Yo también quiero ir.', sEn:'I want to go too.' },
        { w:'qué bueno', en:'how nice, that\'s good', mean:'Said when you hear good news.', s:'Qué bueno que viniste.', sEn:'How nice that you came.' } ] },
      { name:'At the restaurant', group:'Food and shopping', items:[
        { w:'una mesa para dos', en:'a table for two', mean:'Say it when you walk in.', s:'Una mesa para dos, por favor.', sEn:'A table for two, please.' },
        { w:'el menú', en:'the menu', mean:'The list of food.', s:'¿Me trae el menú?', sEn:'Can you bring me the menu?' },
        { w:'quisiera', en:'I would like', mean:'More polite than "quiero".', s:'Quisiera una sopa.', sEn:'I would like a soup.' },
        { w:'¿qué me recomienda?', en:'what do you recommend?', mean:'Ask the waiter for a good choice.', s:'¿Qué me recomienda usted?', sEn:'What do you recommend?' },
        { w:'para mí', en:'for me', mean:'Starts your order.', s:'Para mí, el pescado.', sEn:'For me, the fish.' },
        { w:'sin picante', en:'not spicy', mean:'Without hot chili.', s:'Lo quiero sin picante.', sEn:'I want it not spicy.' },
        { w:'rico', en:'tasty', mean:'Tasty. It also means rich.', s:'Todo está muy rico.', sEn:'Everything is very tasty.' },
        { w:'una cerveza', en:'a beer', mean:'A beer.', s:'Una cerveza fría, por favor.', sEn:'A cold beer, please.' },
        { w:'para llevar', en:'to go', mean:'Food you take with you.', s:'Dos tacos para llevar.', sEn:'Two tacos to go.' },
        { w:'la propina', en:'the tip', mean:'Money you leave for the waiter.', s:'¿La propina está incluida?', sEn:'Is the tip included?' },
        { w:'soy alérgico', en:'I\'m allergic', mean:'Said by a man. A woman says "alérgica".', s:'Soy alérgico al maní.', sEn:'I\'m allergic to peanuts.' },
        { w:'estoy lleno', en:'I\'m full', mean:'Said by a man. A woman says "llena".', s:'No más, estoy lleno.', sEn:'No more, I\'m full.' } ] },
      { name:'Shopping', group:'Food and shopping', items:[
        { w:'barato', en:'cheap', mean:'Low price.', s:'Este es más barato.', sEn:'This one is cheaper.' },
        { w:'caro', en:'expensive', mean:'High price. One quick tongue flick for the "r".', s:'Es demasiado caro.', sEn:'It is too expensive.' },
        { w:'el precio', en:'the price', mean:'What it costs.', s:'¿Cuál es el precio?', sEn:'What is the price?' },
        { w:'quiero comprar', en:'I want to buy', mean:'Say the thing after it.', s:'Quiero comprar una camisa.', sEn:'I want to buy a shirt.' },
        { w:'solo estoy mirando', en:'I\'m just looking', mean:'When a seller asks if you need help.', s:'Gracias, solo estoy mirando.', sEn:'Thanks, I\'m just looking.' },
        { w:'la talla', en:'the size', mean:'Clothes size.', s:'¿Tiene una talla más grande?', sEn:'Do you have a bigger size?' },
        { w:'¿puedo probarlo?', en:'can I try it on?', mean:'Ask before you try clothes on.', s:'¿Puedo probarlo aquí?', sEn:'Can I try it on here?' },
        { w:'la tarjeta', en:'the card', mean:'A bank card.', s:'¿Puedo pagar con tarjeta?', sEn:'Can I pay by card?' },
        { w:'en efectivo', en:'in cash', mean:'Paper money and coins.', s:'Prefiero pagar en efectivo.', sEn:'I prefer to pay in cash.' },
        { w:'el cambio', en:'the change', mean:'The money you get back.', s:'Aquí está su cambio.', sEn:'Here is your change.' },
        { w:'una bolsa', en:'a bag', mean:'A shopping bag.', s:'¿Me da una bolsa?', sEn:'Can you give me a bag?' },
        { w:'me lo llevo', en:'I\'ll take it', mean:'You decide to buy it.', s:'Está perfecto, me lo llevo.', sEn:'It\'s perfect, I\'ll take it.' } ] },
      { name:'Finding your way', group:'Out and about', items:[
        { w:'¿dónde está?', en:'where is it?', mean:'Add the place after it.', s:'¿Dónde está la estación?', sEn:'Where is the station?' },
        { w:'todo derecho', en:'straight ahead', mean:'Do not mix it up with "derecha", right.', s:'Siga todo derecho.', sEn:'Go straight ahead.' },
        { w:'cerca', en:'near', mean:'Close by.', s:'El banco está cerca.', sEn:'The bank is near.' },
        { w:'lejos', en:'far', mean:'Far away.', s:'¿Está muy lejos?', sEn:'Is it very far?' },
        { w:'la esquina', en:'the corner', mean:'A street corner.', s:'Nos vemos en la esquina.', sEn:'See you at the corner.' },
        { w:'estoy perdido', en:'I\'m lost', mean:'Said by a man. A woman says "perdida".', s:'Creo que estoy perdido.', sEn:'I think I\'m lost.' },
        { w:'el mapa', en:'the map', mean:'It ends in "a", but we say "el mapa".', s:'¿Me ayuda con el mapa?', sEn:'Can you help me with the map?' },
        { w:'la estación', en:'the station', mean:'Bus or train station.', s:'La estación está cerrada.', sEn:'The station is closed.' },
        { w:'un boleto', en:'a ticket', mean:'For a bus, a train or a show.', s:'Un boleto de ida y vuelta.', sEn:'A round-trip ticket.' },
        { w:'¿a qué hora sale?', en:'what time does it leave?', mean:'For buses, trains and planes.', s:'¿A qué hora sale el autobús?', sEn:'What time does the bus leave?' },
        { w:'aquí', en:'here', mean:'In this place.', s:'Pare aquí, por favor.', sEn:'Stop here, please.' },
        { w:'el hotel', en:'the hotel', mean:'The "h" is silent.', s:'Mi hotel está en el centro.', sEn:'My hotel is downtown.' } ] },
      { name:'Phone and messages', group:'Talking', items:[
        { w:'¿bueno?', en:'hello? (on the phone)', mean:'How people answer the phone in Mexico.', s:'¿Bueno? ¿Quién habla?', sEn:'Hello? Who is speaking?' },
        { w:'llámame', en:'call me', mean:'To a friend.', s:'Llámame más tarde.', sEn:'Call me later.' },
        { w:'un mensaje', en:'a message', mean:'A text message.', s:'Te mando un mensaje.', sEn:'I\'ll send you a message.' },
        { w:'tu número', en:'your number', mean:'Your phone number.', s:'¿Me das tu número?', sEn:'Will you give me your number?' },
        { w:'te escucho', en:'I hear you, I\'m listening', mean:'On the phone or face to face.', s:'Habla, te escucho.', sEn:'Go ahead, I\'m listening.' },
        { w:'no te oigo', en:'I can\'t hear you', mean:'When the call is bad.', s:'Perdón, no te oigo bien.', sEn:'Sorry, I can\'t hear you well.' },
        { w:'espera', en:'wait', mean:'To a friend.', s:'Espera un momento.', sEn:'Wait a moment.' },
        { w:'la contraseña', en:'the password', mean:'Also for the internet.', s:'¿Cuál es la contraseña?', sEn:'What is the password?' },
        { w:'una foto', en:'a photo', mean:'It ends in "o", but we say "una foto".', s:'Mándame una foto.', sEn:'Send me a photo.' },
        { w:'sin batería', en:'out of battery', mean:'When your phone dies.', s:'Estoy sin batería.', sEn:'I\'m out of battery.' },
        { w:'te llamo luego', en:'I\'ll call you later', mean:'Ends a call nicely.', s:'Estoy ocupado, te llamo luego.', sEn:'I\'m busy, I\'ll call you later.' },
        { w:'nos hablamos', en:'talk to you soon', mean:'A friendly end to a call.', s:'Nos hablamos mañana.', sEn:'Talk to you tomorrow.' } ] },
      { name:'At work', group:'Everyday life', items:[
        { w:'trabajo', en:'work, I work', mean:'The thing, and also "I work".', s:'Trabajo en una oficina.', sEn:'I work in an office.' },
        { w:'mi jefe', en:'my boss', mean:'A woman is "mi jefa".', s:'Mi jefe es amable.', sEn:'My boss is kind.' },
        { w:'la reunión', en:'the meeting', mean:'A work meeting.', s:'La reunión es a las tres.', sEn:'The meeting is at three.' },
        { w:'ocupado', en:'busy', mean:'Said by a man. A woman says "ocupada".', s:'Hoy estoy muy ocupado.', sEn:'Today I\'m very busy.' },
        { w:'la oficina', en:'the office', mean:'Where many people work.', s:'La oficina abre a las nueve.', sEn:'The office opens at nine.' },
        { w:'el horario', en:'the schedule', mean:'Your hours.', s:'¿Cuál es tu horario?', sEn:'What is your schedule?' },
        { w:'el correo', en:'the email, the mail', mean:'Rolled "rr".', s:'Te envío un correo.', sEn:'I\'ll send you an email.' },
        { w:'listo', en:'ready, done', mean:'Ready. A woman says "lista".', s:'El trabajo está listo.', sEn:'The work is done.' },
        { w:'tengo que', en:'I have to', mean:'Say what you must do after it.', s:'Tengo que trabajar mañana.', sEn:'I have to work tomorrow.' },
        { w:'el descanso', en:'the break', mean:'Time to rest.', s:'Vamos a tomar un descanso.', sEn:'Let\'s take a break.' },
        { w:'un problema', en:'a problem', mean:'It ends in "a", but we say "un problema".', s:'Tenemos un problema.', sEn:'We have a problem.' },
        { w:'buen trabajo', en:'good job', mean:'A nice thing to tell people.', s:'Buen trabajo, equipo.', sEn:'Good job, team.' } ] },
      { name:'My family', group:'Everyday life', items:[
        { w:'mi esposo', en:'my husband', mean:'My husband.', s:'Mi esposo cocina bien.', sEn:'My husband cooks well.' },
        { w:'mi esposa', en:'my wife', mean:'My wife.', s:'Mi esposa es doctora.', sEn:'My wife is a doctor.' },
        { w:'mi hija', en:'my daughter', mean:'My daughter.', s:'Mi hija tiene ocho años.', sEn:'My daughter is eight years old.' },
        { w:'mi hijo', en:'my son', mean:'My son.', s:'Mi hijo va a la escuela.', sEn:'My son goes to school.' },
        { w:'la abuela', en:'the grandmother', mean:'Grandfather is "el abuelo".', s:'Mi abuela cuenta historias.', sEn:'My grandmother tells stories.' },
        { w:'el tío', en:'the uncle', mean:'Aunt is "la tía".', s:'Mi tío vive en México.', sEn:'My uncle lives in Mexico.' },
        { w:'la prima', en:'the cousin (a girl)', mean:'A boy is "el primo".', s:'Mi prima es muy divertida.', sEn:'My cousin is a lot of fun.' },
        { w:'los padres', en:'the parents', mean:'Mother and father.', s:'Mis padres viven lejos.', sEn:'My parents live far away.' },
        { w:'el bebé', en:'the baby', mean:'The strong part is at the end.', s:'El bebé está dormido.', sEn:'The baby is asleep.' },
        { w:'soltero', en:'single', mean:'Not married. A woman says "soltera".', s:'Mi hermano es soltero.', sEn:'My brother is single.' },
        { w:'casado', en:'married', mean:'A woman says "casada".', s:'Estoy casado.', sEn:'I am married.' },
        { w:'juntos', en:'together', mean:'With each other.', s:'Comemos juntos los domingos.', sEn:'We eat together on Sundays.' } ] },
      { name:'My feelings', group:'Everyday life', items:[
        { w:'contento', en:'glad', mean:'A woman says "contenta".', s:'Estoy contento de verte.', sEn:'I\'m glad to see you.' },
        { w:'enojado', en:'angry', mean:'A woman says "enojada".', s:'¿Estás enojado conmigo?', sEn:'Are you angry with me?' },
        { w:'nervioso', en:'nervous', mean:'A woman says "nerviosa".', s:'Estoy un poco nervioso.', sEn:'I\'m a little nervous.' },
        { w:'tengo miedo', en:'I\'m afraid', mean:'Word for word: I have fear.', s:'Tengo miedo a los perros.', sEn:'I\'m afraid of dogs.' },
        { w:'aburrido', en:'bored', mean:'Rolled "rr". A woman says "aburrida".', s:'Estoy aburrido en casa.', sEn:'I\'m bored at home.' },
        { w:'emocionado', en:'excited', mean:'A woman says "emocionada".', s:'Estoy muy emocionado.', sEn:'I\'m very excited.' },
        { w:'preocupado', en:'worried', mean:'A woman says "preocupada".', s:'No estés preocupado.', sEn:'Don\'t be worried.' },
        { w:'tranquilo', en:'calm, relax', mean:'Also said to calm someone down.', s:'Tranquilo, todo está bien.', sEn:'Relax, everything is fine.' },
        { w:'te extraño', en:'I miss you', mean:'To someone you care about.', s:'Te extraño mucho.', sEn:'I miss you a lot.' },
        { w:'lo siento', en:'I\'m sorry', mean:'When something sad or bad happened.', s:'Lo siento mucho.', sEn:'I\'m very sorry.' },
        { w:'tengo sueño', en:'I\'m sleepy', mean:'Word for word: I have sleep.', s:'Es tarde y tengo sueño.', sEn:'It\'s late and I\'m sleepy.' },
        { w:'me siento mejor', en:'I feel better', mean:'After being sick or sad.', s:'Hoy me siento mejor.', sEn:'Today I feel better.' } ] },
      { name:'Dating', group:'Talking', items:[
        { w:'qué guapa', en:'how pretty you look', mean:'To a woman. To a man, say "qué guapo".', s:'Qué guapa estás hoy.', sEn:'You look so pretty today.' },
        { w:'tu sonrisa', en:'your smile', mean:'A kind thing to praise.', s:'Me encanta tu sonrisa.', sEn:'I love your smile.' },
        { w:'¿quieres salir?', en:'do you want to go out?', mean:'A simple way to ask for a date.', s:'¿Quieres salir conmigo?', sEn:'Do you want to go out with me?' },
        { w:'una cita', en:'a date', mean:'Also an appointment.', s:'Tenemos una cita el viernes.', sEn:'We have a date on Friday.' },
        { w:'me gustas', en:'I like you', mean:'Only when you are interested in someone.', s:'Me gustas mucho.', sEn:'I like you a lot.' },
        { w:'te invito', en:'it\'s on me', mean:'You will pay.', s:'Te invito un café.', sEn:'Let me buy you a coffee.' },
        { w:'¿bailamos?', en:'shall we dance?', mean:'Ask at a party.', s:'¿Bailamos esta canción?', sEn:'Shall we dance to this song?' },
        { w:'eres muy amable', en:'you\'re very kind', mean:'A safe, friendly compliment.', s:'Gracias, eres muy amable.', sEn:'Thank you, you\'re very kind.' },
        { w:'me haces reír', en:'you make me laugh', mean:'A warm compliment.', s:'Siempre me haces reír.', sEn:'You always make me laugh.' },
        { w:'te quiero', en:'I love you', mean:'For family, friends and partners.', s:'Te quiero mucho.', sEn:'I love you very much.' },
        { w:'te amo', en:'I love you (strong)', mean:'For your partner. Stronger than "te quiero".', s:'Te amo, mi amor.', sEn:'I love you, my love.' },
        { w:'un beso', en:'a kiss', mean:'Also said at the end of a call.', s:'Dame un beso.', sEn:'Give me a kiss.' } ] },
      { name:'Doctor and emergencies', group:'Out and about', items:[
        { w:'¡auxilio!', en:'help! (danger)', mean:'Shout it when you are in danger.', s:'¡Auxilio, por favor!', sEn:'Help, please!' },
        { w:'una emergencia', en:'an emergency', mean:'Something urgent.', s:'Es una emergencia.', sEn:'It\'s an emergency.' },
        { w:'la policía', en:'the police', mean:'The police.', s:'Llame a la policía.', sEn:'Call the police.' },
        { w:'un médico', en:'a doctor', mean:'Also "doctor".', s:'Necesito un médico.', sEn:'I need a doctor.' },
        { w:'el hospital', en:'the hospital', mean:'The "h" is silent.', s:'¿Dónde está el hospital?', sEn:'Where is the hospital?' },
        { w:'me duele', en:'it hurts', mean:'Say the body part after it.', s:'Me duele la espalda.', sEn:'My back hurts.' },
        { w:'la farmacia', en:'the pharmacy', mean:'Where you buy medicine.', s:'La farmacia está abierta.', sEn:'The pharmacy is open.' },
        { w:'la medicina', en:'the medicine', mean:'What the doctor gives you.', s:'Tomo esta medicina.', sEn:'I take this medicine.' },
        { w:'fiebre', en:'fever', mean:'When your body is too hot.', s:'Tengo fiebre desde ayer.', sEn:'I\'ve had a fever since yesterday.' },
        { w:'estoy mareado', en:'I\'m dizzy', mean:'A woman says "mareada".', s:'Estoy mareado y cansado.', sEn:'I\'m dizzy and tired.' },
        { w:'cuidado', en:'careful', mean:'A warning.', s:'Cuidado con el coche.', sEn:'Watch out for the car.' },
        { w:'me robaron', en:'I was robbed', mean:'Word for word: they robbed me.', s:'Me robaron la cartera.', sEn:'They stole my wallet.' } ] },
      { name:'The weather', group:'Out and about', items:[
        { w:'el tiempo', en:'the weather', mean:'It also means time.', s:'¿Cómo está el tiempo?', sEn:'How is the weather?' },
        { w:'hace calor', en:'it\'s hot', mean:'Word for word: it makes heat.', s:'Hoy hace mucho calor.', sEn:'It\'s very hot today.' },
        { w:'hace sol', en:'it\'s sunny', mean:'Sunny weather.', s:'Hace sol en la playa.', sEn:'It\'s sunny at the beach.' },
        { w:'la lluvia', en:'the rain', mean:'"ll" sounds like a strong "y".', s:'Me gusta la lluvia.', sEn:'I like the rain.' },
        { w:'está lloviendo', en:'it\'s raining', mean:'Right now.', s:'Está lloviendo mucho.', sEn:'It\'s raining a lot.' },
        { w:'el viento', en:'the wind', mean:'The "v" sounds like a "b".', s:'Hay mucho viento.', sEn:'It\'s very windy.' },
        { w:'la nieve', en:'the snow', mean:'White and cold.', s:'La nieve es blanca.', sEn:'The snow is white.' },
        { w:'nublado', en:'cloudy', mean:'Grey sky.', s:'El cielo está nublado.', sEn:'The sky is cloudy.' },
        { w:'una tormenta', en:'a storm', mean:'Rain, wind and thunder.', s:'Viene una tormenta.', sEn:'A storm is coming.' },
        { w:'el paraguas', en:'the umbrella', mean:'One umbrella, even with the "s".', s:'Lleva el paraguas.', sEn:'Take the umbrella.' },
        { w:'el verano', en:'the summer', mean:'The hot season.', s:'El verano es largo.', sEn:'The summer is long.' },
        { w:'el invierno', en:'the winter', mean:'The cold season.', s:'El invierno es frío.', sEn:'The winter is cold.' } ] },
      { name:'My day', group:'Everyday life', items:[
        { w:'me levanto', en:'I get up', mean:'Getting out of bed.', s:'Me levanto a las siete.', sEn:'I get up at seven.' },
        { w:'me baño', en:'I take a shower', mean:'Also "I take a bath".', s:'Me baño por la mañana.', sEn:'I shower in the morning.' },
        { w:'desayuno', en:'breakfast, I eat breakfast', mean:'The thing, and also what you do.', s:'Desayuno pan y café.', sEn:'I have bread and coffee for breakfast.' },
        { w:'el almuerzo', en:'lunch', mean:'The midday meal.', s:'El almuerzo está listo.', sEn:'Lunch is ready.' },
        { w:'la cena', en:'dinner', mean:'The evening meal.', s:'¿Qué hay para la cena?', sEn:'What\'s for dinner?' },
        { w:'salgo', en:'I leave, I go out', mean:'Leaving a place.', s:'Salgo de casa temprano.', sEn:'I leave home early.' },
        { w:'temprano', en:'early', mean:'Not late.', s:'Mañana es muy temprano.', sEn:'Tomorrow is very early.' },
        { w:'tarde', en:'late, afternoon', mean:'"Tarde" is late, "la tarde" is the afternoon.', s:'Siempre llegas tarde.', sEn:'You always arrive late.' },
        { w:'siempre', en:'always', mean:'Every time.', s:'Siempre tomo café.', sEn:'I always drink coffee.' },
        { w:'nunca', en:'never', mean:'Not one time.', s:'Nunca como carne.', sEn:'I never eat meat.' },
        { w:'a veces', en:'sometimes', mean:'Now and then.', s:'A veces cocino en casa.', sEn:'Sometimes I cook at home.' },
        { w:'me acuesto', en:'I go to bed', mean:'The end of the day.', s:'Me acuesto a las once.', sEn:'I go to bed at eleven.' } ] },
      { name:'What happened', group:'Building sentences', items:[
        { w:'fui', en:'I went', mean:'From "ir", to go.', s:'Ayer fui al mercado.', sEn:'Yesterday I went to the market.' },
        { w:'comí', en:'I ate', mean:'The strong part is at the end.', s:'Comí demasiado.', sEn:'I ate too much.' },
        { w:'hablé', en:'I spoke', mean:'The strong part is at the end.', s:'Hablé con mi mamá.', sEn:'I spoke with my mom.' },
        { w:'compré', en:'I bought', mean:'The strong part is at the end.', s:'Compré un regalo.', sEn:'I bought a gift.' },
        { w:'vi', en:'I saw', mean:'Very short.', s:'Vi una película buena.', sEn:'I saw a good movie.' },
        { w:'hice', en:'I did, I made', mean:'From "hacer", to do.', s:'Hice la cena anoche.', sEn:'I made dinner last night.' },
        { w:'tuve', en:'I had', mean:'From "tener", to have.', s:'Tuve un buen día.', sEn:'I had a good day.' },
        { w:'estuve', en:'I was (in a place)', mean:'From "estar", to be.', s:'Estuve en casa todo el día.', sEn:'I was home all day.' },
        { w:'dormí', en:'I slept', mean:'The strong part is at the end.', s:'Dormí muy bien.', sEn:'I slept very well.' },
        { w:'anoche', en:'last night', mean:'The night before today.', s:'Anoche no dormí.', sEn:'I didn\'t sleep last night.' },
        { w:'la semana pasada', en:'last week', mean:'The week before this one.', s:'La semana pasada llovió.', sEn:'It rained last week.' },
        { w:'antes', en:'before', mean:'Earlier.', s:'Antes vivía en Perú.', sEn:'I used to live in Peru.' } ] },
      { name:'What comes next', group:'Building sentences', items:[
        { w:'voy a', en:'I\'m going to', mean:'The easy way to talk about the future.', s:'Voy a estudiar español.', sEn:'I\'m going to study Spanish.' },
        { w:'vamos a', en:'we\'re going to, let\'s', mean:'Also starts an idea.', s:'Vamos a ver una película.', sEn:'Let\'s watch a movie.' },
        { w:'esta noche', en:'tonight', mean:'This evening or night.', s:'Esta noche hay música.', sEn:'There is music tonight.' },
        { w:'la próxima semana', en:'next week', mean:'The week after this one.', s:'Viajo la próxima semana.', sEn:'I travel next week.' },
        { w:'pronto', en:'soon', mean:'In a short time.', s:'Nos vemos pronto.', sEn:'See you soon.' },
        { w:'después', en:'after, later', mean:'Later on.', s:'Después vamos al cine.', sEn:'Later we\'re going to the movies.' },
        { w:'quiero ir', en:'I want to go', mean:'Say the place after it.', s:'Quiero ir a la montaña.', sEn:'I want to go to the mountains.' },
        { w:'puedo', en:'I can', mean:'Something you are able to do.', s:'No puedo ir hoy.', sEn:'I can\'t go today.' },
        { w:'necesito', en:'I need', mean:'Say what you need after it.', s:'Necesito más tiempo.', sEn:'I need more time.' },
        { w:'espero', en:'I hope, I wait', mean:'Both meanings.', s:'Espero verte pronto.', sEn:'I hope to see you soon.' },
        { w:'el fin de semana', en:'the weekend', mean:'Saturday and Sunday.', s:'¿Qué haces el fin de semana?', sEn:'What are you doing on the weekend?' },
        { w:'algún día', en:'some day', mean:'You don\'t know when.', s:'Algún día voy a viajar por el mundo.', sEn:'Some day I\'m going to travel the world.' } ] },
      { name:'Questions', group:'Building sentences', items:[
        { w:'¿qué?', en:'what?', mean:'To anyone you know well.', s:'¿Qué quieres comer?', sEn:'What do you want to eat?' },
        { w:'¿quién?', en:'who?', mean:'Asks about a person.', s:'¿Quién es esa persona?', sEn:'Who is that person?' },
        { w:'¿cuándo?', en:'when?', mean:'Asks about time.', s:'¿Cuándo es tu cumpleaños?', sEn:'When is your birthday?' },
        { w:'¿por qué?', en:'why?', mean:'"Porque", in one word, means because.', s:'¿Por qué no vienes?', sEn:'Why don\'t you come?' },
        { w:'¿cómo?', en:'how?', mean:'Also "what did you say?".', s:'¿Cómo se dice esto?', sEn:'How do you say this?' },
        { w:'¿cuánto?', en:'how much?', mean:'Asks about an amount.', s:'¿Cuánto tiempo tienes?', sEn:'How much time do you have?' },
        { w:'¿cuál?', en:'which one?', mean:'Asks you to choose.', s:'¿Cuál te gusta más?', sEn:'Which one do you like more?' },
        { w:'¿adónde vas?', en:'where are you going?', mean:'Asks where someone is headed.', s:'¿Adónde vas tan rápido?', sEn:'Where are you going so fast?' },
        { w:'¿qué hora es?', en:'what time is it?', mean:'Asks the time.', s:'Perdón, ¿qué hora es?', sEn:'Excuse me, what time is it?' },
        { w:'¿me ayudas?', en:'will you help me?', mean:'To a friend.', s:'¿Me ayudas con esto?', sEn:'Will you help me with this?' },
        { w:'¿qué significa?', en:'what does it mean?', mean:'Great for learning new words.', s:'¿Qué significa esta palabra?', sEn:'What does this word mean?' },
        { w:'porque', en:'because', mean:'One word. It answers "¿por qué?".', s:'Estudio porque me gusta.', sEn:'I study because I like it.' } ] },
      // short texts to go through line by line
      { name:'My name is Ana', group:'Short stories and talks', text:1, items:[
        { w:'Hola, me llamo Ana.', en:'Hi, my name is Ana.' },
        { w:'Tengo treinta años y soy de México.', en:'I am thirty years old and I am from Mexico.' },
        { w:'Vivo en una casa pequeña con mi familia.', en:'I live in a small house with my family.' },
        { w:'Trabajo en una escuela.', en:'I work in a school.' },
        { w:'Me gusta la música y me gusta cocinar.', en:'I like music and I like to cook.' },
        { w:'Mucho gusto en conocerte.', en:'Nice to meet you.' } ] },
      { name:'My morning', group:'Short stories and talks', text:1, items:[
        { w:'Me levanto a las siete de la mañana.', en:'I get up at seven in the morning.' },
        { w:'Primero me baño y me visto.', en:'First I shower and get dressed.' },
        { w:'Después tomo un café con leche.', en:'Then I drink a coffee with milk.' },
        { w:'Como pan con queso y una manzana.', en:'I eat bread with cheese and an apple.' },
        { w:'Salgo de casa a las ocho.', en:'I leave home at eight.' },
        { w:'El autobús siempre llega tarde.', en:'The bus always arrives late.' } ] },
      { name:'At the restaurant', group:'Short stories and talks', text:1, items:[
        { w:'Buenas noches, una mesa para dos, por favor.', en:'Good evening, a table for two, please.' },
        { w:'¿Qué me recomienda usted?', en:'What do you recommend?' },
        { w:'El pescado está muy rico hoy.', en:'The fish is very tasty today.' },
        { w:'Perfecto, quiero el pescado con arroz.', en:'Perfect, I want the fish with rice.' },
        { w:'Y para tomar, un vaso de agua.', en:'And to drink, a glass of water.' },
        { w:'Todo estuvo delicioso. La cuenta, por favor.', en:'Everything was delicious. The bill, please.' } ] },
      { name:'At the market', group:'Short stories and talks', text:1, items:[
        { w:'Los sábados voy al mercado con mi mamá.', en:'On Saturdays I go to the market with my mom.' },
        { w:'Compramos fruta, verduras y pollo.', en:'We buy fruit, vegetables and chicken.' },
        { w:'Señor, ¿cuánto cuestan las naranjas?', en:'Sir, how much are the oranges?' },
        { w:'Cuestan veinte pesos el kilo.', en:'They cost twenty pesos a kilo.' },
        { w:'Está bien, me llevo dos kilos.', en:'All right, I\'ll take two kilos.' },
        { w:'Gracias, que tenga un buen día.', en:'Thank you, have a good day.' } ] },
      { name:'My family', group:'Short stories and talks', text:1, items:[
        { w:'Mi familia es grande y muy divertida.', en:'My family is big and a lot of fun.' },
        { w:'Tengo dos hermanos y una hermana.', en:'I have two brothers and a sister.' },
        { w:'Mi papá es doctor y mi mamá es maestra.', en:'My dad is a doctor and my mom is a teacher.' },
        { w:'Mi abuela vive con nosotros.', en:'My grandmother lives with us.' },
        { w:'Los domingos comemos todos juntos.', en:'On Sundays we all eat together.' },
        { w:'Nos reímos mucho en la mesa.', en:'We laugh a lot at the table.' } ] },
      { name:'Lost in the city', group:'Short stories and talks', text:1, items:[
        { w:'Perdón, señora, estoy perdido.', en:'Excuse me, ma\'am, I am lost.' },
        { w:'¿Dónde está la estación?', en:'Where is the station?' },
        { w:'Siga todo derecho hasta la esquina.', en:'Go straight ahead to the corner.' },
        { w:'Después gire a la izquierda.', en:'Then turn left.' },
        { w:'La estación está al lado del banco.', en:'The station is next to the bank.' },
        { w:'Muchas gracias, usted es muy amable.', en:'Thank you very much, you are very kind.' } ] },
      { name:'A phone call', group:'Short stories and talks', text:1, items:[
        { w:'¿Bueno? ¿Quién habla?', en:'Hello? Who is speaking?' },
        { w:'Hola, Carlos, soy yo, Ana.', en:'Hi Carlos, it\'s me, Ana.' },
        { w:'¿Quieres ir al cine esta noche?', en:'Do you want to go to the movies tonight?' },
        { w:'Claro que sí, ¿a qué hora?', en:'Of course, what time?' },
        { w:'La película empieza a las nueve.', en:'The movie starts at nine.' },
        { w:'Perfecto, nos vemos en la puerta.', en:'Perfect, see you at the door.' } ] },
      { name:'First date', group:'Short stories and talks', text:1, items:[
        { w:'Hola, qué guapa estás hoy.', en:'Hi, you look so pretty today.' },
        { w:'Gracias, tú también te ves muy bien.', en:'Thank you, you look very good too.' },
        { w:'¿Qué te gusta hacer los fines de semana?', en:'What do you like to do on weekends?' },
        { w:'Me gusta bailar y caminar en la playa.', en:'I like to dance and walk on the beach.' },
        { w:'¡A mí también! ¿Vamos a bailar el sábado?', en:'Me too! Shall we go dancing on Saturday?' },
        { w:'Me encanta la idea.', en:'I love the idea.' } ] },
      { name:'At the doctor', group:'Short stories and talks', text:1, items:[
        { w:'Buenos días, doctor. No me siento bien.', en:'Good morning, doctor. I don\'t feel well.' },
        { w:'¿Qué le duele?', en:'What hurts?' },
        { w:'Me duele la cabeza y tengo fiebre.', en:'My head hurts and I have a fever.' },
        { w:'¿Desde cuándo se siente así?', en:'How long have you felt like this?' },
        { w:'Desde ayer por la noche.', en:'Since last night.' },
        { w:'Tome esta medicina y descanse mucho.', en:'Take this medicine and rest a lot.' } ] },
      { name:'A day at the beach', group:'Short stories and talks', text:1, items:[
        { w:'Hoy hace sol y mucho calor.', en:'Today it is sunny and very hot.' },
        { w:'Vamos a la playa con los niños.', en:'We are going to the beach with the children.' },
        { w:'El mar está tranquilo y azul.', en:'The sea is calm and blue.' },
        { w:'Los niños juegan en la arena.', en:'The children play in the sand.' },
        { w:'Yo leo un libro debajo del paraguas.', en:'I read a book under the umbrella.' },
        { w:'Qué día tan bonito.', en:'What a beautiful day.' } ] },
      { name:'My weekend', group:'Short stories and talks', text:1, items:[
        { w:'El sábado fui a una fiesta.', en:'On Saturday I went to a party.' },
        { w:'Bailé mucho y conocí a gente nueva.', en:'I danced a lot and met new people.' },
        { w:'Llegué a casa muy tarde.', en:'I got home very late.' },
        { w:'El domingo dormí hasta las once.', en:'On Sunday I slept until eleven.' },
        { w:'Después cociné para mis amigos.', en:'Then I cooked for my friends.' },
        { w:'Fue un fin de semana perfecto.', en:'It was a perfect weekend.' } ] },
      { name:'My dream', group:'Short stories and talks', text:1, items:[
        { w:'El próximo año voy a viajar por el mundo.', en:'Next year I am going to travel the world.' },
        { w:'Quiero ver las montañas de Perú.', en:'I want to see the mountains of Peru.' },
        { w:'También quiero comer tacos en México.', en:'I also want to eat tacos in Mexico.' },
        { w:'Por eso estudio español todos los días.', en:'That is why I study Spanish every day.' },
        { w:'A veces es difícil, pero me gusta mucho.', en:'Sometimes it is hard, but I like it a lot.' },
        { w:'Algún día voy a hablar como tú.', en:'Some day I am going to speak like you.' } ] } ]
  });
})();
