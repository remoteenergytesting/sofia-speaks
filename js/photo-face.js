/* REALISTIC SOFIA: a made-up woman (computer-made pictures, no real person). Her face is a net of points; the net bends
   between the key pictures, so lips and skin travel instead of cross-fading. Teeth and tongue are a separate layer behind the lips.
   Same inputs as the drawn face: jaw / open / round / spread / tuck / press + the tongue points. Runs on the device, no internet. */
(function () {
  const LA = window.LA, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const DIR = 'faces/sofia/';
  // which key pictures make up a mouth position (sums to 1; what is left is the closed, softly smiling base picture)
  LA.keyWeights = function (p) {
    if (p.w) return Object.assign({}, p.w); // already worked out and smoothed for the whole word
    const w = { press:0, rest:0, ah:0, eh:0, ee:0, oh:0, oo:0, f:0, s:0, tl:0, rr:0, th:0 }, o = Math.max(0, p.open);
    const tw = (1 - clamp(p.press, 0, 1)) / Math.max(1, p.tl + p.rr + p.th); w.tl = p.tl * tw; w.rr = p.rr * tw; w.th = p.th * tw;
    const f = clamp(p.tuck, 0, 1) * (1 - w.tl - w.rr - w.th), left = 1 - f - w.tl - w.rr - w.th, R = Math.min(1, p.round / .75) * sm(0, .13, o) * left, U = left - R;
    w.f = f;
    const h = sm(.24, .47, o), big = R * sm(.52, .9, o) * .35; w.oo = (R - big) * (1 - h); w.oh = (R - big) * h; w.ah += big;
    const spr = clamp((p.spread - .35) / .6, 0, 1), mid = v => { w.ee += v * spr; w.s += v * (1 - spr); };
    const seg = (a, b) => clamp((o - a) / (b - a), 0, 1);
    if (o < .1) { const t = seg(0, .1); w.rest += U * t; w.press += U * (1 - t) * clamp(p.press, 0, 1) * .88; }
    else if (o < .25) { const t = seg(.1, .25); w.rest += U * (1 - t); mid(U * t); }
    else if (o < .5) { const t = seg(.25, .5); mid(U * (1 - t)); w.eh += U * t; }
    else { const t = seg(.5, .85); w.eh += U * (1 - t); w.ah += U * t; }
    return w;
  };
  const VS = `attribute vec4 a;attribute vec4 u01,u23,u45,u67;attribute vec4 e;attribute float s;varying float sh;uniform vec4 view;varying vec2 b;varying vec4 k01,k23,k45,k67;varying vec4 ev;
    void main(){sh=s;b=a.zw;k01=u01;k23=u23;k45=u45;k67=u67;ev=e;gl_Position=vec4((a.x-view.x)/view.z*2.-1.,1.-(a.y-view.y)/view.w*2.,0.,1.);}`;
  const FS = `precision highp float;varying vec2 b;varying vec4 k01,k23,k45,k67;varying vec4 ev;varying float sh;uniform sampler2D base,mouths,blink,grain;uniform float pores;uniform vec4 w0,w1;uniform vec2 bw;uniform float lod,det,sb;
    void main(){vec3 c=texture2D(base,b,lod).rgb,cb=c;if(det>.01)cb=texture2D(base,b,sb).rgb;float s=dot(w0,vec4(1.))+dot(w1,vec4(1.));
      if(s>.001&&ev.x>.001){vec3 m=(texture2D(mouths,k01.xy,lod).rgb*w0.x+texture2D(mouths,k01.zw,lod).rgb*w0.y+texture2D(mouths,k23.xy,lod).rgb*w0.z+texture2D(mouths,k23.zw,lod).rgb*w0.w+texture2D(mouths,k45.xy,lod).rgb*w1.x+texture2D(mouths,k45.zw,lod).rgb*w1.y+texture2D(mouths,k67.xy,lod).rgb*w1.z+texture2D(mouths,k67.zw,lod).rgb*w1.w)/s;c=mix(c,m,ev.x*min(s,1.));if(det>.01){vec3 mb=(texture2D(mouths,k01.xy,sb+1.3).rgb*w0.x+texture2D(mouths,k01.zw,sb+1.3).rgb*w0.y+texture2D(mouths,k23.xy,sb+1.3).rgb*w0.z+texture2D(mouths,k23.zw,sb+1.3).rgb*w0.w+texture2D(mouths,k45.xy,sb+1.3).rgb*w1.x+texture2D(mouths,k45.zw,sb+1.3).rgb*w1.y+texture2D(mouths,k67.xy,sb+1.3).rgb*w1.z+texture2D(mouths,k67.zw,sb+1.3).rgb*w1.w)/s;cb=mix(cb,mb,ev.x*min(s,1.));}}
      if(det>.01){float rb=(cb.r-cb.g)/max(cb.r,.05),lm=smoothstep(.3,.42,rb)*smoothstep(.2,.7,ev.x);c=clamp(c+det*.75*(1.-.75*smoothstep(.2,.8,ev.x))*clamp(c-cb,-.16,.16),0.,1.);c=mix(c,clamp(c,cb*.975,cb*1.25),.95*lm*det);} // close up: the picture's own fine detail brought out on her skin; on the lips the dark creases go, soft and smooth
      float bk=b.x<.505?bw.x:bw.y;if(bk>.001&&ev.y>.001)c=mix(c,texture2D(blink,ev.zw).rgb,ev.y*bk);
      // pores: fine texture fixed to her skin (it travels with it), only on skin, softer on the lips
      float lum=dot(c,vec3(.3,.59,.11)),red=(c.r-c.g)/max(c.r,.05),sk=smoothstep(.22,.42,lum)*smoothstep(.14,.24,red)*(1.-.65*smoothstep(.36,.46,red));vec3 g=texture2D(grain,b*8.).rgb-.5;c*=1.+pores*sk*(g.r*.105+(texture2D(grain,b.yx*3.1).g-.5)*.05);
      // close up: the fine creases of real lips, fanning out from the middle, finer than the picture holds
      float lp=det*smoothstep(.33,.44,red)*smoothstep(.25,.75,ev.x);if(lp>.01){float v=b.y-.592,fx=(b.x-.5)*(1.-2.2*abs(v))+.012*sin(b.x*61.)*v*8.+(texture2D(grain,b*1.3).r-.5)*.004;float cr=.8*(texture2D(grain,vec2(fx*6.,b.y*6.5)).b-.5)+.55*(texture2D(grain,vec2(fx*13.+.3,b.y*11.)).b-.5);c*=1.+lp*cr*.07;c+=lp*max(cr,0.)*smoothstep(.5,.8,lum)*.12;}
      gl_FragColor=vec4(c*(1.+sh*vec3(.85,1.,1.1)),1.);}`;
  const VI = `attribute vec2 p,t;uniform vec4 view;varying vec2 q,uv;void main(){q=p;uv=t;gl_Position=vec4((p.x-view.x)/view.z*2.-1.,1.-(p.y-view.y)/view.w*2.,0.,1.);}`;
  // inside of the mouth: kind 0 dark space, 1 pictures of teeth or tongue, 2 eyeball. lip = x centre, half width, top y at centre, top y at corner
  const FI = `precision highp float;varying vec2 q,uv;uniform sampler2D tex;uniform vec4 lip,lip2,gaze;uniform float kind,lift,dim,fade,clear,row;
    void main(){float x=(q.x-lip.x)/max(lip.y,1.),top=mix(lip.z,lip.w,x*x),bot=mix(lip2.x,lip.w,x*x);
      if(kind>1.5){vec2 d=(q-gaze.xy);float f=1.-smoothstep(9.,30.,length(d*vec2(1.,1.25)));vec4 c=texture2D(tex,(q-gaze.zw*f)/1024.);gl_FragColor=vec4(c.rgb,1.);return;}
      float sh=mix(mix(.42,.84,clear),1.,smoothstep(-1.,mix(9.,5.,clear),q.y-top))*(1.-mix(.62,.5,clear)*smoothstep(.45,1.05,abs(x)));
      if(kind<.5){float r=smoothstep(0.,1.,length(vec2(x,(q.y-mix(top,bot,.35))/max(bot-top,14.)*1.5)));gl_FragColor=vec4(mix(vec3(.05,.018,.018),vec3(.19,.075,.07),r)*mix(.8,1.,sh),1.);return;}
      vec4 c=texture2D(tex,uv);vec3 g=c.rgb/max(c.a,.004)*sh*dim*mix(vec3(1.16,.9,.82),vec3(1.),smoothstep(.2,.95,sh));if(lift>.0){float v=clamp((uv.y-.48)/.5,0.,1.);g=mix(g,g*vec3(1.06,.86,.86)+vec3(.05,.0,.0)*(1.-v),lift*.6);}
      gl_FragColor=vec4(g,1.)*c.a*fade*(1.-row*smoothstep(.58,.66,abs(x)));}`;

  LA.PhotoFace = function (el) {
    const D = LA.SOFIA; if (!D) return null;
    const cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Sofia, your guide'); cv.style.cssText = 'width:100%;height:100%;display:block';
    const gl = cv.getContext('webgl', { antialias: true, depth: true, alpha: false, preserveDrawingBuffer: !!LA.keepPixels }); if (!gl) return null;
    const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }); gl.linkProgram(p); p.u = n => p[n] ?? (p[n] = gl.getUniformLocation(p, n)); return p; };
    const P3 = prog(`attribute vec3 v;uniform vec4 view;varying float a;void main(){a=v.z;gl_Position=vec4((v.x-view.x)/view.z*2.-1.,1.-(v.y-view.y)/view.w*2.,0.,1.);}`, `precision mediump float;varying float a;void main(){gl_FragColor=vec4(vec3(.15,.045,.045)*a,a);}`), P1 = prog(VS, FS), P2 = prog(VI, FI), P4 = prog(`attribute vec4 a;attribute float s;uniform vec4 view;varying vec2 t;varying float k;void main(){t=a.zw;k=s;gl_Position=vec4((a.x-view.x)/view.z*2.-1.,1.-(a.y-view.y)/view.w*2.,0.,1.);}`, `precision mediump float;varying vec2 t;varying float k;uniform sampler2D tex;void main(){vec3 c=texture2D(tex,t).rgb;float l=dot(c,vec3(.3,.59,.11)),a=(1.-smoothstep(.13,.47,l))*k;gl_FragColor=vec4(min(c,vec3(.2,.13,.11))*a,a);}`), P5 = prog(`attribute vec3 v;uniform vec4 view;varying float a;void main(){a=v.z;gl_Position=vec4((v.x-view.x)/view.z*2.-1.,1.-(v.y-view.y)/view.w*2.,0.,1.);}`, `precision mediump float;varying float a;void main(){gl_FragColor=vec4(vec3(.10,.07,.06)*a,a);}`), LT = LA.FrontTongue(gl, prog), n = D.n, nf = D.nf, KEYS = D.keys, [X0, Y0, SW, SH, NC, NR] = D.sheet;
    // shut eyes: only the upper lid takes the shut-eye picture; the lower lid keeps its own skin. The lashes hang on the edge of the upper lid (see layer 4)
    const LID = [[133, 173, 157, 158, 159, 160, 161, 246, 33, 130], [362, 398, 384, 385, 386, 387, 388, 466, 263, 359]], LIDS = new Set([].concat(...LID.map(l => l.slice(1, 8)))), WING = new Set([113, 226, 130, 247, 342, 446, 359, 467]);
    const LOW = new Set([7, 163, 144, 145, 153, 154, 155, 25, 110, 24, 23, 22, 26, 112, 31, 228, 229, 230, 231, 232, 233, 249, 390, 373, 374, 380, 381, 382, 255, 339, 254, 253, 252, 256, 341, 261, 448, 449, 450, 451, 452, 453]);
    for (let t = 0; t < D.tri.length; t += 3) { const T = D.tri.slice(t, t + 3), w = T.find(i => i === 113 || i === 226 || i === 342 || i === 446); if (w !== undefined) for (const i of T) if (i < D.nf && !LOW.has(i) && !D.bmask[i] && Math.abs(D.pos[i*2] - 517) > Math.abs(D.pos[w*2] - 517)) WING.add(i); } // the skin just outside takes part too: that is where the tips of the open lashes lie
    const pos = new Float32Array(D.pos), z = new Float32Array(D.z); const Z0 = Math.max(...z.subarray(nf));
    const cur = new Float32Array(n * 2), va = new Float32Array((n + 60) * 4), vk = [0,1,2,3].map(() => new Float32Array((n + 60) * 4)), ve = new Float32Array((n + 60) * 4);
    // the edge of the lips: each of its 20 straight pieces gets three more points on a true curve, so the open mouth has no corners
    const EDGE20 = [...D.up, ...D.lo.slice(1, 10).reverse()], tri = [], cut = []; for (let t = 0; t < D.tri.length; t += 3) { const T = D.tri.slice(t, t + 3), e = [0, 1, 2].map(q => { const a = EDGE20.indexOf(T[q]), b = EDGE20.indexOf(T[(q + 1) % 3]); return a >= 0 && b >= 0 && ((a + 1) % 20 === b || (b + 1) % 20 === a) ? q : -1; }).filter(q => q >= 0);
      if (e.length !== 1) { tri.push(...T); continue; } const a = T[e[0]], b = T[(e[0] + 1) % 3], c = T[(e[0] + 2) % 3], fw = (EDGE20.indexOf(a) + 1) % 20 === EDGE20.indexOf(b), k = fw ? EDGE20.indexOf(a) : EDGE20.indexOf(b); if (cut[k]) { tri.push(...T); continue; } cut[k] = 1; const x = [0, 1, 2].map(q => n + k * 3 + q), l = fw ? [a, ...x, b] : [a, ...x.reverse(), b]; for (let q = 0; q < 4; q++) tri.push(l[q], l[q + 1], c); }
    const rim = (A, w, o, curve) => { for (let k = 0; k < 20; k++) if (cut[k]) { const a = EDGE20[(k + 19) % 20], b = EDGE20[k], c = EDGE20[(k + 1) % 20], d = EDGE20[(k + 2) % 20]; for (let q = 0; q < 3; q++) { const t = (q + 1) / 4, i = n + k * 3 + q; for (let e = 0; e < w; e++) { const B = A[b*w+e], C2 = A[c*w+e]; A[i*w+e] = curve && e < 2 ? .5 * (2 * B + (C2 - A[a*w+e]) * t + (2 * A[a*w+e] - 5 * B + 4 * C2 - A[d*w+e]) * t * t + (3 * B - A[a*w+e] - 3 * C2 + A[d*w+e]) * t * t * t) : B + (C2 - B) * t; } } } };
    const cell = KEYS.map((k, i) => [i % NC, Math.floor(i / NC)]), KP = KEYS.map(k => D.key[k]);
    // where the points go for each picture. KP says where they are in the picture; KG is the place we move them to. For f the lower lip really goes up and in under the edge of
    // the top teeth and the mouth is not wide; for l, n, t, d the jaw is only half open, as in real speech
    const skin = KEYS.map((k, i) => k === 'f' ? KEYS.indexOf('rest') : i); // f wears the clean lips of the relaxed picture
    const KG = KP.map(p => p.slice()), kk = k => KEYS.indexOf(k), blendTo = (k, q, v) => { const a = KG[kk(k)], b = KP[kk(q)]; for (let i = 0; i < a.length; i++) a[i] += (b[i] - a[i]) * v; };
    blendTo('f', 'rest', .55); blendTo('tl', 'eh', .42); blendTo('rr', 'eh', .34);
    { const f = KG[kk('f')], U = D.up.map(i => [f[i*2], f[i*2+1]]), L = D.lo.map(i => [f[i*2], f[i*2+1]]), at = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i-1][1] + (P[i][1] - P[i-1][1]) * (x - P[i-1][0]) / Math.max(.01, P[i][0] - P[i-1][0]); return P[P.length-1][1]; };
      const cx = (U[0][0] + U[10][0]) / 2, half = (U[10][0] - U[0][0]) / 2; const O = f.slice(); for (let i = 0; i < nf; i++) { const x = O[i*2], y = O[i*2+1], u = Math.min(1.15, Math.abs(x - cx) / half), inner = at(L, x), want = at(U, x) + 13 * Math.max(0, 1 - u ** 2.2), up = Math.max(0, inner - want); if (y < inner - 1.5) continue; f[i*2+1] -= up * (1 - sm(0, 62, y - inner) * .9) * (1 - sm(60, 100, y - inner)) * (1 - sm(1, 1.15, u)); }
      D.up.forEach(i => { f[i*2+1] = O[i*2+1]; }); }
    // only the lips take their look from the key pictures; her skin keeps one steady picture and just moves, so its light and shade never flicker
    const RIM = [61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185], lipNear = i => { let d = 1e9; for (let j = 0; j < RIM.length; j++) { const a = RIM[j], b = RIM[(j + 1) % RIM.length], ax = pos[a*2], ay = pos[a*2+1], ex = pos[b*2] - ax, ey = pos[b*2+1] - ay, t = clamp(((pos[i*2] - ax) * ex + (pos[i*2+1] - ay) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(pos[i*2] - ax - ex * t, pos[i*2+1] - ay - ey * t)); } const cy = (pos[1] + pos[35]) / 2, inside = Math.abs(pos[i*2+1] - cy) < 14 && Math.abs(pos[i*2] - pos[0]) < 40; return inside ? 1 : 1 - sm(5, 34, d); };
    for (let i = 0; i < n; i++) { va[i*4+2] = pos[i*2] / 1024; va[i*4+3] = pos[i*2+1] / 1024; ve[i*4] = D.mask[i] * (.12 + .88 * lipNear(i)); ve[i*4+1] = LOW.has(i) ? 0 : WING.has(i) ? 1 : D.bmask[i]; if (i < nf) { ve[i*4+2] = (D.blinkUV[i*2] - D.blink[0]) / D.blink[2]; ve[i*4+3] = (D.blinkUV[i*2+1] - D.blink[1]) / D.blink[3]; } }
    // brows: how strongly each point follows the left / right brow control
    const BR = [[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276]], brow = BR.map(s => { const o = new Float32Array(n); for (let i = 0; i < nf; i++) { let d = 1e9; s.forEach(j => d = Math.min(d, Math.hypot(pos[i*2] - pos[j*2], (pos[i*2+1] - pos[j*2+1]) * (pos[i*2+1] > pos[j*2+1] ? 2.4 : .75)))); o[i] = 1 - sm(4, 52, d); } return o; });
    const isEye = new Uint8Array(n); D.eyes.flat().forEach(i => isEye[i] = 1);
    // how much each point belongs to the head (1), the neck (between), the body (0)
    const head = new Float32Array(n), body = new Float32Array(n); for (let i = 0; i < n; i++) { const x = pos[i*2], y = pos[i*2+1], bg = sm(330, 480, Math.abs(x - 512) + Math.max(0, y - 500) * .1); head[i] = (1 - sm(640, 880, y)) * (1 - bg); body[i] = sm(700, 860, y); }
    const B = () => gl.createBuffer(), b0 = B(), bs = B(), bk = vk.map(B), be = B(), bi = B(), bq = B();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, (rim(ve, 4), new Uint16Array(tri)), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, be); gl.bufferData(gl.ARRAY_BUFFER, ve, gl.STATIC_DRAW);
    let ready = 0; const tex = {};
    { // the pore texture: small soft dimples, no two rows alike, seamless
      const N = 256, h = new Float32Array(N * N), q = new Float32Array(N * N), px = new Uint8Array(N * N * 4); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 5200; k++) { const x = rnd() * N, y = rnd() * N, s = .9 + rnd() * 1.1, a = .4 + rnd() * .6; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const X = Math.floor(x) + i, Y = Math.floor(y) + j, d = ((X - x) ** 2 + (Y - y) ** 2) / (s * s); h[((Y + N) % N) * N + (X + N) % N] -= a * Math.exp(-d / 2); } }
      for (let i = 0; i < N * N; i++) q[i] = h[i] - .5 * (h[(i + 2) % (N * N)] + h[(i + N * 2) % (N * N)]); // light from above left gives each dimple a bright and a dark side
      const cr = new Float32Array(N * N); for (let k = 0; k < 150; k++) { const x0 = rnd() * N, y0 = rnd() * N, len = 40 + rnd() * 150, wd = .8 + rnd() * 1.7, a = .35 + rnd() * .65, ph = rnd() * 6, sl = (rnd() - .5) * .16; for (let j = 0; j < len; j++) { const t = j / len, x = x0 + sl * j + Math.sin(j / 21 + ph) * 1.6, A = a * Math.sin(Math.PI * t); for (let i = -7; i <= 7; i++) { const X = Math.floor(x) + i, d = (X - x) / wd; cr[((Math.floor(y0 + j)) % N) * N + ((X % N) + N) % N] += A * (-Math.exp(-d * d / 2) + .55 * Math.exp(-(d - 2.1) * (d - 2.1) / 2)); } } }
      const cm = cr.reduce((a, b) => a + b, 0) / cr.length, cs = Math.sqrt(cr.reduce((a, b) => a + (b - cm) ** 2, 0) / cr.length);
      const mean = q.reduce((a, b) => a + b, 0) / q.length, sd = Math.sqrt(q.reduce((a, b) => a + (b - mean) ** 2, 0) / q.length); for (let i = 0; i < N * N; i++) { const v = clamp(127.5 + (q[i] - mean) / sd * 34, 0, 255); px[i*4] = v; px[i*4+1] = v; px[i*4+2] = clamp(127.5 + (cr[i] - cm) / cs * 38, 0, 255); px[i*4+3] = 255; }
      const t = tex.grain = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    } const T = (name, alpha) => new Promise((ok, no) => { const im = new Image(); im.onload = () => { const t = tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, alpha); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); const pot = im.width === im.height && (im.width & (im.width - 1)) === 0; if (pot) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ok(); }; im.onerror = no; im.src = DIR + name + '.webp'; });
    el.innerHTML = ''; el.append(cv);
    // the face controls. 0 = neutral
    const C = {}; LA.FACE_CONTROLS.forEach(k => C[k] = 0);
    // each control's patch, worked out once: for every point it touches, how far it moves and how it shades
    const FD = Object.entries(LA.FACE_FIELDS).map(([name, ps]) => { const L = []; for (let i = 0; i < n; i++) { let x = 0, y = 0, s = 0; const px = pos[i*2], py = pos[i*2+1]; for (const [cx, cy, rx, ry, mx, my, gr, sd] of ps) { const f = 1 - sm(.1, 1, Math.hypot((px - cx) / rx, (py - cy) / ry)); if (f > 0) { x += f * (mx + (px - cx) * gr); y += f * (my + (py - cy) * gr); s += f * sd; } } if (x || y || s) L.push(i, x, y, s); } return { name, L: new Float32Array(L), lip: LA.MOUTH_CONTROLS.has(name) }; });
    let SF = {}, pro = { brow: 0, nod: 0 }, zoom = 0, zoomTo = 0, talk = 0; // what the sounds ask of the rest of the face, the beat, the camera
    const off = new Float32Array(n * 3), shade = new Float32Array(n + 60);
    let pose = LA.pose('_');
    const bind = (p, name, buf, size) => { const l = gl.getAttribLocation(p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };
    let out = {};
    function render() {
      if (!ready || cv.offsetParent === null && !LA.keepPixels) return; const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(2, Math.round((r.width || 400) * dpr)), H = Math.max(2, Math.round((r.height || 400) * dpr));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      gl.viewport(0, 0, W, H); gl.clearColor(.937, .914, .843, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      // frame: head and shoulders, face a little above the middle
      const asp = W / H, hh = Math.max(774, 460 / asp), vw = hh * asp, view = [515 - vw / 2, 0, vw, hh]; // her whole head: from just above her hair to just under her chin, with room for the widest ah; plain wall beside it
      if (zoom > .002) { const hz = asp < .72 ? (165 + 70 * sm(.4, .72, asp)) / asp : 235 / Math.min(1, asp), h2 = hh + (hz - hh) * zoom, w2 = h2 * asp, cy = view[1] + hh / 2 + (602 - view[1] - hh / 2) * zoom; view[0] = 512 + 6 * zoom - w2 / 2; view[1] = cy - h2 / 2; view[2] = w2; view[3] = h2; }
      // blend: shape follows the weights, colour leans to the strongest picture so halfway frames stay sharp
      const w = LA.keyWeights(pose); { const used = Object.values(w).reduce((a, b) => a + b, 0); w.ee += clamp(C.grin, 0, 1) * .8 * Math.max(0, 1 - used); } // open smile, only when the mouth is free
      const all = KEYS.map(k => w[k]), idx = all.map((v, i) => i).filter(i => all[i] > .002).sort((a, b) => all[b] - all[a]).slice(0, 8), tot = idx.reduce((s, i) => s + all[i], 0), sq = idx.map(i => all[i] ** 1.9), sqs = sq.reduce((a, b) => a + b, 1e-9), cw = new Float32Array(8); idx.forEach((_, j) => cw[j] = sq[j] / sqs * Math.min(1, tot));
      const mv = (x, y, i, zz) => { const h = head[i]; let X = x, Y = y; if (h > 0) { const dx = x - 512, dy = y - 700, ro = C.roll * h; X = 512 + dx * Math.cos(ro) - dy * Math.sin(ro); Y = 700 + dx * Math.sin(ro) + dy * Math.cos(ro); const nz = 1 + C.near * h * .022; X = 512 + (X - 512) * nz + C.side * h * 6; Y = 640 + (Y - 640) * nz; X += C.yaw * h * (8 + (Z0 - zz) * .16); Y += C.pitch * h * (5 + (Z0 - zz) * .11); } Y -= C.breath * body[i] * 3; return [X, Y]; };
      off.fill(0); const free = 1 - .8 * Math.min(1, tot - (C.grin > 0 && pose.open < .02 && pose.press < .02 ? tot : 0)); // the sounds own the mouth while she speaks
      for (const { name, L, lip } of FD) { const v = (C[name] || 0) * (lip ? free : 1) + (SF[name] || 0); if (Math.abs(v) > .004) for (let q = 0; q < L.length; q += 4) { const i = L[q] * 3; off[i] += L[q+1] * v; off[i+1] += L[q+2] * v; off[i+2] += L[q+3] * v; } }
      const bkL = clamp(C.blink + C.blinkL, 0, 1), bkR = clamp(C.blink + C.blinkR, 0, 1);
      for (let i = 0; i < n; i++) {
        let x = pos[i*2], y = pos[i*2+1]; const m = D.mask[i];
        if (i < nf) {
          if (m > 0) for (const j of idx) { x += (KG[j][i*2] - pos[i*2]) * all[j] * m; y += (KG[j][i*2+1] - pos[i*2+1]) * all[j] * m; }
          const bm = D.bmask[i]; if (bm > 0) { const bk1 = pos[i*2] < 517 ? bkL : bkR; if (bk1 > 0) { x += D.blinkOff[i*2] * bm * bk1; y += D.blinkOff[i*2+1] * bm * bk1 + (LIDS.has(i) ? 1 * bk1 * bk1 * bk1 : 0); } }
          if (!isEye[i]) y -= C.browL * brow[0][i] * 11 + C.browR * brow[1][i] * 11;
        }
        x += off[i*3]; y += off[i*3+1]; shade[i] = off[i*3+2];
        const q = mv(x, y, i, z[i]); cur[i*2] = q[0]; cur[i*2+1] = q[1]; va[i*4] = q[0]; va[i*4+1] = q[1];
        for (let j = 0; j < idx.length; j++) { const k = skin[idx[j]], px = i < nf ? KP[k][i*2] : pos[i*2], py = i < nf ? KP[k][i*2+1] : pos[i*2+1], a = vk[j >> 1], o = i*4 + (j & 1) * 2; a[o] = (clamp((px - X0) / SW, .002, .998) + cell[k][0]) / NC; a[o+1] = (clamp((py - Y0) / SH, .002, .998) + cell[k][1]) / NR; }
      }
      // lips that almost touch really meet: a hair-thin opening left anywhere along the lips let the light wall shine through as a white line
      let wide = 0; for (let k = 1; k < 10; k++) { const a = D.up[k], b = D.lo[k], d = cur[b*2+1] - cur[a*2+1]; if (d < 14) { const m = (cur[a*2+1] + cur[b*2+1]) / 2, h = d <= 0 ? 0 : d * sm(1, 14, d) / 2, one = 1 - sm(.5, 7, d), mx = (cur[a*2] + cur[b*2]) / 2; cur[a*2] += (mx - cur[a*2]) * one; cur[b*2] += (mx - cur[b*2]) * one; va[a*4] = cur[a*2]; va[b*4] = cur[b*2]; cur[a*2+1] = m - h; cur[b*2+1] = m + h; va[a*4+1] = m - h; va[b*4+1] = m + h; } wide = Math.max(wide, cur[b*2+1] - cur[a*2+1]); }
      const jawY = pose.jaw, g = i => [cur[i*2], cur[i*2+1]], c0 = g(D.up[0]), c1 = g(D.up[10]), tU = g(13), tL = g(14), cx = (c0[0] + c1[0]) / 2, gap = tL[1] - tU[1];
      // ---- layer 1: eyes and the inside of the mouth
      gl.useProgram(P2); gl.uniform4fv(P2.u('view'), view); gl.uniform1i(P2.u('tex'), 0); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform4f(P2.u('lip'), cx, Math.abs(c1[0] - c0[0]) / 2, tU[1], (c0[1] + c1[1]) / 2); gl.uniform4f(P2.u('lip2'), tL[1], 0, 0, 0); gl.uniform1f(P2.u('lift'), 0); gl.uniform1f(P2.u('dim'), 1); gl.uniform1f(P2.u('fade'), 1);
      const quad = (pts, uv, kind, t) => { const d = new Float32Array(16); [0,1,2,3].forEach(i => { d[i*4] = pts[i][0]; d[i*4+1] = pts[i][1]; d[i*4+2] = uv[i][0]; d[i*4+3] = uv[i][1]; }); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1f(P2.u('kind'), kind); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); [['p', 0], ['t', 8]].forEach(([a, o]) => { const l = gl.getAttribLocation(P2, a); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, o); } }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      const NT = 16, sheet = (x, y, w, h, v0, v1, bend, t) => { const d = new Float32Array((NT + 1) * 8); for (let i = 0; i <= NT; i++) { const u = i / NT, c = u * 2 - 1, [dx, dt, db] = bend(c); d.set([x + u * w + dx, y + dt, u, v0, x + u * w + dx * .6, y + h + db, u, v1], i * 8); } gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1f(P2.u('kind'), 1); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); [['p', 0], ['t', 8]].forEach(([a, o]) => { const l = gl.getAttribLocation(P2, a); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, o); } }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (NT + 1) * 2); };
      const box = (x, y, w, h) => [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
      D.iris.forEach((ir, k) => { const ei = D.eyes[k][0], ec = mv(ir[0], ir[1], ei, z[ei]), sx = ec[0] - ir[0], sy = ec[1] - ir[1];
        const vx = view.slice(); vx[0] -= sx; vx[1] -= sy; gl.uniform4fv(P2.u('view'), vx); gl.uniform4f(P2.u('gaze'), ir[0], ir[1], C.gazeX * 7, C.gazeY * 4); quad(box(ir[0] - 55, ir[1] - 34, 110, 68), box(0, 0, 1, 1), 2, tex.base); });
      gl.uniform4fv(P2.u('view'), view); // teeth ride with the skull; the lower row rides with the jaw
      const hd = mv(pos[26], pos[27], 13, z[13]), sk = [hd[0] - pos[26], hd[1] - pos[27]];
      const chin = idx.reduce((s, i) => s + D.chin[KEYS[i]] * all[i], 0), [sx, sy, sw, sh, th, ty] = D.inside, TH = sh * 4; // four rows: upper teeth, lower teeth, underside and top of the tongue (tools/real_teeth.py)
      out = { gap, chin, weights: w, upperTeeth: 600 + sk[1], upperLip: tU[1], lowerLip: tL[1] };
      quad(box(c0[0] - 8, tU[1] - 30, c1[0] - c0[0] + 16, Math.max(gap, 0) + 60), box(0, 0, 1, 1), 0, tex.inside); // always something dark behind the lips, never the wall
      if (wide > .4) {
        // tongue: height and reach come from the same tongue points as the side view
        const fr = pose.tongue[2], up = Math.min(1, w.tl + w.rr + w.th), hump = clamp((206 - fr[1]) / 46, 0, 1), lowJ = ((chin - 3) * 1.2 - 2) * (1 - w.ee) * (1 - w.f) - 5 * w.ee + 7 * up, // ee: the rows meet
           slit = .42 + .58 * sm(3, 30, gap), dark = 1 - .8 * Math.min(1, pose.round) * (1 - .5 * sm(20, 60, gap)), sink = 30 * Math.min(1, pose.round) * sm(14, 40, gap) * (1 - Math.min(1, w.tl + w.rr + w.th));
        const tp = pose.tongue[0], fwd = clamp((156 - tp[0]) / 30, 0, 1), lift = clamp((222 - tp[1]) / 40, 0, 1), now = performance.now(), live = Math.sin(now / 210) * .6 + Math.sin(now / 137 + 1) * .4;
        const topY = 602 + (chin - 50) * .9 - hump * 10 - lift * 5, botY = 600 + lowJ + 16 + sk[1] + up * 26 + sink * 1.6, T0 = topY + sk[1] + up * 34 + sink * .5;
        out.tongueTop = T0; gl.uniform1f(P2.u('dim'), (.72 + .22 * fwd) * dark * (1 - .62 * sm(.02, .45, w.tl + w.rr))); // one tongue: as the tip lifts, the flat part behind it falls into shadow
        const tongue = () => { LT.draw(pose, { cx, low: 605 + sk[1] + lowJ + sink * .6, k: Math.max(1.25, Math.min(2.1, (lowJ + 3) / (4 + pose.jaw * 28))), wide: sw * .43, lip: [cx, Math.abs(c1[0] - c0[0]) / 2, tU[1], (c0[1] + c1[1]) / 2], view, dark, time: now, tex: tex.inside }); gl.enable(gl.BLEND); gl.useProgram(P2); }, between = w.th > .5; // for a soft d the tip comes over the lower teeth, otherwise it stays behind them
        if (!between) tongue();
        gl.uniform1f(P2.u('fade'), 1 - sm(.25, .7, w.f)); gl.uniform1f(P2.u('dim'), .94 * dark * slit); // through a thin slit teeth lie in shadow, never a pale line
        gl.uniform1f(P2.u('row'), 1); quad(box(sx + sk[0], sy + sk[1] + lowJ + sink, sw, sh), box(0, sh / TH, 1, sh / TH), 1, tex.inside); gl.uniform1f(P2.u('row'), 0); // no stray bit of a lower tooth at the corner of the mouth
        gl.uniform1f(P2.u('fade'), 1);
        if (between) tongue(); gl.uniform1f(P2.u('clear'), 1); gl.uniform1f(P2.u('dim'), (.72 + .28 * sm(3, 24, gap)) * Math.max(.74, dark) * (1 - .85 * sm(.3, .9, w.oo))); quad(box(sx + sk[0], sy + sk[1], sw, sh), box(0, 0, 1, sh / TH), 1, tex.inside); gl.uniform1f(P2.u('clear'), 0); // only a breath of shadow from the lip on her top teeth
      }
      rim(va, 4, 0, true); vk.forEach(a => rim(a, 4)); rim(shade, 1);
      // ---- layer 2: skin, with holes for eyes and mouth
      gl.disable(gl.BLEND); gl.useProgram(P1); gl.uniform4fv(P1.u('view'), view); gl.uniform1f(P1.u('lod'), 0); gl.uniform4fv(P1.u('w0'), cw.subarray(0, 4)); gl.uniform4fv(P1.u('w1'), cw.subarray(4)); gl.uniform2f(P1.u('bw'), sm(.08, .26, bkL), sm(.08, .26, bkR)); gl.bindBuffer(gl.ARRAY_BUFFER, bs); gl.bufferData(gl.ARRAY_BUFFER, shade, gl.DYNAMIC_DRAW); bind(P1, 's', bs, 1);
      const px1 = cv.width / view[2]; gl.uniform1f(P1.u('pores'), 1); gl.uniform1f(P1.u('det'), sm(1.5, 3, px1)); gl.uniform1f(P1.u('sb'), Math.log2(Math.max(1, px1)) + 1.9); ['base', 'mouths', 'blink', 'grain'].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[t]); gl.uniform1i(P1.u(t), i); });
      gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.bufferData(gl.ARRAY_BUFFER, va, gl.DYNAMIC_DRAW); bind(P1, 'a', b0, 4); vk.forEach((a, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, bk[i]); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); }); bind(P1, 'u01', bk[0], 4); bind(P1, 'u23', bk[1], 4); bind(P1, 'u45', bk[2], 4); bind(P1, 'u67', bk[3], 4); bind(P1, 'e', be, 4);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bi); gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
      // ---- layer 4: the lashes of the upper lid. They ride down on its edge; first seen end-on and short, then longer, until they lie on the cheek side of the shut eye
      LID.forEach((L, k) => { const b = k ? bkR : bkL; if (b < .1) return; const len = .22 + .78 * sm(.25, 1, b), show = sm(.1, .27, b), H = [-5, -2, 5, 11, 17, 23], o = [], sgn = k ? 1 : -1, N = L.length;
        const P = []; for (let i = 0; i < N - 1; i++) for (let q = 0; q < 4; q++) { const t = q / 4, a = L[Math.max(0, i - 1)], b1 = L[i], c = L[i + 1], d = L[Math.min(N - 1, i + 2)], h = A => [0, 1].map(e => .5 * (2 * A[b1*2+e] + (A[c*2+e] - A[a*2+e]) * t + (2 * A[a*2+e] - 5 * A[b1*2+e] + 4 * A[c*2+e] - A[d*2+e]) * t * t + (3 * A[b1*2+e] - A[a*2+e] - 3 * A[c*2+e] + A[d*2+e]) * t * t * t)); P.push([h(cur), h(D.blinkUV), (i + t) / (N - 1)]); }
        const vx = (i, r) => { const [p, u, f] = P[i], h = H[r], lean = sgn * .22 * f; o.push(p[0] + h * lean * len, p[1] + h * (h > 0 ? len : 1), (u[0] + h * lean - D.blink[0]) / D.blink[2], (u[1] + h - D.blink[1]) / D.blink[3], show * [0, 1, 1, .95, .7, 0][r] * sm(0, .2, f) * (1 - sm(.8, 1, f))); };
        for (let r = 0; r < H.length - 1; r++) for (let i = 0; i < P.length - 1; i++) { vx(i, r); vx(i + 1, r); vx(i, r + 1); vx(i + 1, r); vx(i + 1, r + 1); vx(i, r + 1); }
        for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); gl.useProgram(P4); gl.uniform4fv(P4.u('view'), view); gl.uniform1i(P4.u('tex'), 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.blink); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW); [['a', 4, 0], ['s', 1, 16]].forEach(([nm, c, of]) => { const l = gl.getAttribLocation(P4, nm); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 20, of); }); gl.drawArrays(gl.TRIANGLES, 0, o.length / 5); for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); gl.disable(gl.BLEND); });
      // ---- layer 5: one soft dark line right on the edge of each upper lid, and a faint one on the lower: however far she squints or blinks, eyeliner, lashes and eye meet there
      { const o = [], low = [[33, 7, 163, 144, 145, 153, 154, 155, 133], [263, 249, 390, 373, 374, 380, 381, 382, 362]], edge = (L, R, k) => { const N = L.length, P = []; for (let i = 0; i < N - 1; i++) for (let q = 0; q <= (i === N - 2 ? 5 : 4); q++) { const t = q / 5, a = L[Math.max(0, i - 1)], b1 = L[i], c = L[i + 1], d = L[Math.min(N - 1, i + 2)], h = e => .5 * (2 * cur[b1*2+e] + (cur[c*2+e] - cur[a*2+e]) * t + (2 * cur[a*2+e] - 5 * cur[b1*2+e] + 4 * cur[c*2+e] - cur[d*2+e]) * t * t + (3 * cur[b1*2+e] - cur[a*2+e] - 3 * cur[c*2+e] + cur[d*2+e]) * t * t * t); P.push([h(0), h(1), (i + t) / (N - 1)]); }
          const vx = (i, r) => { const p = P[i]; o.push(p[0], p[1] + R[r][0], R[r][1] * k * sm(0, .12, p[2]) * (1 - sm(.8, 1, p[2]))); }; for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < P.length - 1; i++) { vx(i, r); vx(i + 1, r); vx(i, r + 1); vx(i + 1, r); vx(i + 1, r + 1); vx(i, r + 1); } };
        [0, 1].forEach(e => { const s = e ? 'R' : 'L', n1 = clamp(Math.max(C['squint' + s], C['lidTight' + s], 0) * 1.6 + .35 * (e ? bkR : bkL), 0, 1); if (n1 < .02) return; edge([33, 246, 161, 160, 159, 158, 157, 173, 133].map((v, i) => e ? [263, 466, 388, 387, 386, 385, 384, 398, 362][i] : v), [[-2.4, 0], [-.8, .5], [.5, .62], [1.8, .36], [5, .13], [9, 0]], n1); edge(low[e], [[-3.5, 0], [-1, .3], [.4, .34], [2.4, 0]], n1); });
        if (o.length) { for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); gl.useProgram(P5); gl.uniform4fv(P5.u('view'), view); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW); bind(P5, 'v', bq, 3); gl.drawArrays(gl.TRIANGLES, 0, o.length / 3); gl.disable(gl.BLEND); } }
      // ---- layer 3: the lips turn inward: a smooth, soft, shaded edge instead of a cut-out one
      if (wide > 1.5) {
        const Lp = [...D.up, ...D.lo.slice(1, 10).reverse()], M = Lp.length, SUB = 6, pt = [], R = [[-2.6, 0], [-1, .34], [.2, .56], [1.8, .36], [4.2, .14], [8, 0]];
        for (let i = 0; i < M; i++) { const a = g(Lp[(i + M - 1) % M]), b = g(Lp[i]), c = g(Lp[(i + 1) % M]), d = g(Lp[(i + 2) % M]); for (let q = 0; q < SUB; q++) { const t = q / SUB, h = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); pt.push([h(0), h(1), (i + t) / M]); } }
        const K = pt.length, nrm = pt.map((p, i) => { const a = pt[(i + K - 3) % K], b = pt[(i + 3) % K], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), side = Math.max(1, (c1[0] - c0[0]) / 2), o = [];
        const vtx = (i, r) => { i %= K; const p = pt[i], n = nrm[i], low = p[2] > 10 / M, ce = 1 - Math.min(1, Math.abs(p[0] - cx) / side) ** 3; o.push(p[0] + n[0] * R[r][0], p[1] + n[1] * R[r][0], R[r][1] * sm(1.5, 10, wide) * (low ? .5 : r > 2 ? .45 : 1) * (.6 + .4 * ce)); };
        for (let r = 0; r < R.length - 1; r++) for (let i = 0; i < K; i++) { vtx(i, r); vtx(i + 1, r); vtx(i, r + 1); vtx(i + 1, r); vtx(i + 1, r + 1); vtx(i, r + 1); }
        for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i); gl.useProgram(P3); gl.uniform4fv(P3.u('view'), view); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.DYNAMIC_DRAW); bind(P3, 'v', bq, 3); gl.drawArrays(gl.TRIANGLES, 0, o.length / 3); gl.disable(gl.BLEND);
      }
    }
    // life: blinks, glances, breathing and slow head sway, plus small gestures picked for what she is doing (js/gestures.js)
    const life = LA.Life(); let glance = [0, 0], gt = 0, last = 0, mood = 'i', moodEnd = 0, ng = 1500, nm = 700, lastBeat = 0, wasStress = false; const L0 = { gx: 0, gy: 0, bl: 0 }, play = [], recent = [], G = LA.GESTURES || [];
    const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    // the look she keeps while in a mood, and the first reaction when it begins
    const LOOK = { i: { smileL: .12, smileR: .12 }, l: { browL: .22, browR: .22, wideL: .3, wideR: .3, roll: .018, earL: .4, earR: .4, pitch: .12 }, h: { smileL: .6, smileR: .6, cheekL: .5, cheekR: .5, squintL: .3, squintR: .3, browL: .2, browR: .2 }, e: { browInL: .12, browInR: .12, browL: .2, browR: .2, smileL: .5, smileR: .5, cheekL: .3, cheekR: .3, roll: -.02 } }, look = {};
    const FIRST = { l: ['ears perk, listening', 'listening tilt', 'one brow, curious'], h: ['open smile, nod', 'laugh without sound', 'open smile', 'delighted'], e: ['you can do it', 'try again, invitation', 'kind brows'] }; let first = null;
    const pick = (when, max) => { const want = Math.random() < .75; if (first) { const f = first; first = null; const g = G.find(q => q.name === f + ' (full)'); if (g) { recent.push(g.base); return g; } } const c = G.filter(g => (max || g.soft !== want) && g.when.includes(when) && g.ms < (max || 1e9) && !recent.includes(g.base)); if (!c.length) return null; const g = c[Math.floor(Math.random() * c.length)]; recent.push(g.base); if (recent.length > (when === 't' ? 5 : 9)) recent.shift(); return g; };
    const start = (g, t) => { if (g) { play.push({ g, t }); if (play.length > 6) play.shift(); } };
    const api = { canvas: cv, controls: C, render, playing: play, info: () => out, ready: Promise.all([T('base', false), T('mouths', false), T('blink', false), T('inside', true)]).then(() => { ready = 1; render(); }),
      set(p, beat) { pose = LA._shown = p; SF = LA.speechFace(p); for (const k in SF) SF[k] *= .85; pro = beat || { brow: 0, nod: 0 }; if (api.still) render(); },
      close(on, now) { zoomTo = on ? 1 : 0; if (now) zoom = zoomTo; }, get zoom() { return zoom; }, get speech() { return SF; }, reach: () => FD,
      // what she is doing: i waiting, l listening, h pleased, e encouraging (pleased and encouraging fade back to waiting)
      mood(m, ms) { if (m === mood && !ms) return; mood = m; first = FIRST[m] ? FIRST[m][Math.floor(Math.random() * FIRST[m].length)] : null; moodEnd = ms ? last + ms : 0; ng = first ? last + 60 : Math.min(ng, last + 120); },
      beat() {}, // strong syllables: only the brows and a small nod, see prosody
      gesture(g, t) { start(typeof g === 'string' ? G.find(q => q.name === g) : g, t ?? last); },
      idle(t, talking) {
        const dt = Math.min(60, t - last); last = t; if (moodEnd && t > moodEnd) { mood = 'i'; moodEnd = 0; } 
        if (t > gt) { gt = t + 1200 + Math.random() * 2600; glance = Math.random() < .75 ? [0, 0] : [(Math.random() - .5) * .5, (Math.random() - .5) * .3]; } L0.gx += (glance[0] - L0.gx) * Math.min(1, dt / 45); L0.gy += (glance[1] - L0.gy) * Math.min(1, dt / 45);
        // at rest only a trace of movement: big ones made her skin crawl, none at all looks dead
        zoom += (Math.max(zoomTo, 0) - zoom) * Math.min(1, dt / (zoomTo ? 160 : 230));
        for (const k in C) C[k] = 0;
        for (let i = play.length - 1; i >= 0; i--) { const u = (t - play[i].t) / play[i].g.ms; if (u >= 1) play.splice(i, 1); else if (u >= 0) LA.gestureAt(play[i].g, u, C); }
        for (const c in C) if (!/^(blink|yaw|roll|pitch)/.test(c)) C[c] *= 1.25;
        for (const c of ['smileL','smileR','cheekL','cheekR','squintL','squintR','browL','browR','browInL','browInR','wideL','wideR','roll','pitch','earL','earR']) { look[c] = (look[c] || 0) + ((LOOK[mood][c] || 0) - (look[c] || 0)) * Math.min(1, dt / 260); C[c] = c === 'roll' || c === 'pitch' ? C[c] + look[c] : C[c] + look[c] * Math.max(0, 1 - Math.abs(C[c]) * .8); }
        C.gazeX += L0.gx; C.gazeY += L0.gy; life.step(t, talking, pro, pose.open, C, calm, zoom); // js/life.js: blinks, breathing, the talking face, the head
        // the ears and neck go along with a big smile or a strong sound
        C.earL += .35 * C.smileL; C.earR += .35 * C.smileR; C.neckTense += .5 * clamp(pose.spread, 0, 1) * (pose.open > .05 ? 1 : 0);
        for (const k2 in C) C[k2] = clamp(C[k2], k2 === 'breath' ? -1 : -1.3, k2 === 'breath' ? 2 : 1.3); C.roll = clamp(C.roll, -.07, .07); LA.lifeNow = C; render();
      } };
    return api;
  };
})();
