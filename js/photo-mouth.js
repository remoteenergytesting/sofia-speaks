/* LIFELIKE SIDE VIEW: the pictures in faces/side bent by the same numbers as her face. Three layers: the head with an empty mouth, the tongue, and what stands in front of the tongue (teeth, roof, jaw). Made by tools/side.py. */
(function () {
  const LA = window.LA, R0 = { jaw: .4, open: .5 }; // how far the mouth is open in the picture
  const VS = `precision highp float;attribute vec2 p;uniform float still;uniform vec4 view,hd;uniform vec4 a,b,c;varying vec2 uv;varying float mb,shutv,flat0;
    // a = jaw, gap between the lips, lips forward, lips thick; b = soft roof, upper lip lift, lower lip in, throat lid; c = voice box, press
    vec2 hm(vec2 q){vec2 d=q-vec2(330.,430.);float c=cos(hd.x),s=sin(hd.x);return vec2(330.+(d.x*c-d.y*s)*hd.w+hd.y,430.+d.x*s+d.y*c+hd.z);} // the whole head turns about the bottom of the neck
    float up(float x){return 212.7;}
    float lo(float x){return 226.1;}
    vec2 jaw(vec2 q){float r=(a.x-.4)*.15;vec2 d=q-vec2(330.,150.);vec2 t=vec2(d.x*cos(r)+d.y*sin(r),-d.x*sin(r)+d.y*cos(r));return t-d;}
    void main(){flat0=a.y<1.2&&p.x<114.&&p.x>74.?1.:0.;shutv=1.-smoothstep(.4,5.,a.y);vec2 q=p,D=vec2(0.);uv=vec2((p.x+10.)/410.,(p.y-10.)/410.);mb=p.x<125.&&p.y>212.&&p.y<227.?-6.*(1.-smoothstep(.1,.7,a.y/13.)):0.; if(flat0<.5&&p.y>212.&&p.y<226.)uv.y=mix((210.6-10.)/410.,uv.y,max(smoothstep(100.,104.,p.x),smoothstep(.02,.16,a.y/13.))); // lips shut: the squashed strip between them must stay sharp, or its colour smears out as a thin line
      
      float back=1.-smoothstep(225.,300.,p.x),neck=1.-smoothstep(325.,405.,p.y);
      vec2 dj=jaw(p)*back*neck;D=dj*smoothstep(199.,225.,p.y);
      // lips
      if(p.x<128.&&p.y>165.&&p.y<310.){float U=up(p.x),L=lo(p.x),g=a.y/13.*smoothstep(1.2,2.6,a.y)-.03*(1.-smoothstep(1.2,2.6,a.y)),ex=0.,inU=1.-smoothstep(113.,124.,p.x),inL=1.-smoothstep(114.,127.,p.x),far=smoothstep(20.,62.,p.x);
        float shut=0.,sep=mix(shut,L-U,g),dU=b.y+ex*.3,dL=U+dU+sep-L;vec2 jl=jaw(vec2(p.x,L))*back;
        float wu=smoothstep(U-32.,U-5.,p.y),wl=1.-smoothstep(L+5.,L+50.,p.y),red;
        vec2 A=vec2(a.z,dU),B=vec2(a.z*.92+b.z,dL),EU=vec2(-2.6*c.z+1.2*c.w,-1.8*c.z*(1.-c.y)+1.*c.y)+vec2(c.y*2.4,0.),EL=vec2(-2.4*c.z+1.2*c.w+2.4*c.y,1.*c.y);
        if(p.y<=U+.02){red=smoothstep(0.,7.,U-p.y)*(1.-smoothstep(9.,34.,U-p.y));vec2 m=A*wu;m.y-=red*(a.w-1.)*15.;m.x-=red*max(0.,a.w-1.)*9.;float ed=1.-smoothstep(0.,13.,U-p.y);m+=vec2(-2.6*c.z+1.2*c.w,-1.8*c.z*(1.-c.y)+1.*c.y)*ed;m.x+=c.y*2.4*(1.-smoothstep(0.,7.,U-p.y));D=m*inU*far;}
        else if(p.y>=L-.02){red=smoothstep(0.,8.,p.y-L)*(1.-smoothstep(11.,44.,p.y-L));vec2 j=dj,m=mix(j,vec2(B.x+j.x,B.y),wl);m.y+=red*(a.w-1.)*15.;m.x-=red*max(0.,a.w-1.)*9.;float ed=1.-smoothstep(0.,16.,p.y-L);m+=vec2(-2.4*c.z+1.2*c.w,1.*c.y)*ed;m.x+=c.y*2.4*(1.-smoothstep(0.,7.,p.y-L));m.y-=c.y*2.2*smoothstep(4.,16.,p.y-L)*(1.-smoothstep(16.,48.,p.y-L));D=mix(dj,m,inL*far);}
        else{float t=(p.y-U)/max(L-U,.1);vec2 plain=dj*smoothstep(199.,225.,p.y);D=mix(plain,mix((A+EU)*inU,mix(jl,vec2(B.x+jl.x,B.y)+EL,inL),t),max(inU,inL*t)*far);}
        // the chin rises a little when the lips press
        D.y-=c.y*3.*smoothstep(245.,268.,p.y)*(1.-smoothstep(280.,306.,p.y))*(1.-smoothstep(100.,125.,p.x));}
      // the line between the lips is not ruler-straight: it rises a little toward the front, for both lips alike, so they always fit each other
      {float w=smoothstep(160.,206.,p.y)*(1.-smoothstep(234.,286.,p.y)),t=clamp((106.-p.x)/26.,0.,1.);D.y-=w*(1.9*t*t*(3.-2.*t)-.5*exp(-pow((p.x-95.)/7.,2.)));}
      // soft roof: up and back against the throat wall = nose shut; down = nose open
      if(still<.5&&p.x>225.&&p.x<332.&&p.y>95.&&p.y<285.){float x=p.x,s=clamp((x-250.)/50.,0.,1.3),y0=x<250.?149.+max(0.,x-200.)*.22:160.+(x-250.)*.72;float w=smoothstep(y0-66.,y0-24.,p.y)*(1.-smoothstep(y0+6.,y0+62.,p.y))*(1.-smoothstep(306.,331.,x));
        D+=w*vec2(s*(b.x<.5?mix(9.,0.,b.x*2.):mix(0.,-3.,b.x*2.-1.)),(b.x-.15)*max(0.,x-250.)*.62);}
      // throat lid goes with the root of the tongue, voice box up and down
      if(still<.5){D.x+=b.w*smoothstep(262.,290.,p.x)*(1.-smoothstep(300.,318.,p.x))*smoothstep(262.,286.,p.y)*(1.-smoothstep(318.,345.,p.y));
      D.y+=c.x*smoothstep(248.,272.,p.x)*(1.-smoothstep(312.,330.,p.x))*smoothstep(322.,350.,p.y);}
      q=hm(q+D);gl_Position=vec4((q.x-view.x)/view.z*2.-1.,1.-(q.y-view.y)/view.w*2.,0.,1.);}`;
  const FS = `precision highp float;varying vec2 uv;varying float mb,shutv,flat0;uniform sampler2D t0,t1;uniform float front;uniform vec4 lid;
    // her eye and brow: the upper lid slides down over the eye and the lower one comes up a little; brow and forehead go up. lid = shut, lower lid up, brow, 0
    vec2 eye(vec2 t){vec2 p=vec2(t.x*410.-10.,t.y*410.+10.);float bw=lid.z*5.*exp(-pow((p.x-152.)/34.,2.))*exp(-pow((p.y-(p.y<52.?52.:40.))/(p.y<52.?20.:9.),2.));p.y+=bw;
      float m=smoothstep(119.,131.,p.x)*(1.-smoothstep(160.,169.,p.x));if(m>.001){float x=clamp((p.x-133.)/29.,0.,1.),U=81.1+7.4*x*x+.6*x,L=100.1-9.*pow(x,1.5);L-=lid.y*2.6*(1.-x);float b=lid.x*m,E=U+(L+.9-U)*b,H=15.;
        if(p.y>U-H&&p.y<E)p.y=U-H+(p.y-(U-H))*H/(H+E-U);else if(p.y>=E&&p.y<L)p.y=L-(L-p.y)*(L-U)/max(L-E,.4);
        else if(p.y>=L&&p.y<L+12.)p.y=p.y+lid.y*2.6*(1.-x)*m*(1.-(p.y-L)/12.);}
      p.y+=lid.w*3.6*exp(-pow((p.x-152.)/30.,2.))*exp(-pow((p.y-115.)/9.5,2.)); // the cheek lifts
      return vec2((p.x+10.)/410.,(p.y-10.)/410.);}
    // her long front lashes hang on the edge of the upper lid: as it comes down they go with it and swing from up-and-forward to down-and-forward
    float lash(){float b=clamp(lid.x,0.,1.),g=.98*b*b*(3.-2.*b),c=cos(g),s=sin(g);vec2 d=(vec2(uv.x*410.-10.,uv.y*410.+10.)-vec2(134.,79.5+18.6*b))/mix(1.,.82,b);d=vec2(c*d.x-s*d.y,s*d.x+c*d.y);vec2 t=(d+vec2(134.,79.5)-vec2(110.,64.))/32.;
      float k=texture2D(t1,t).r*(1.-smoothstep(.1,.5,b)*max(smoothstep(1.,6.,d.x),smoothstep(1.5,5.5,d.y)*smoothstep(-9.,-4.,d.x)));return k*step(0.,t.x)*step(t.x,1.)*step(0.,t.y)*step(t.y,1.);}
    // crinkles at the outer corner of the eye, a fold under it, lines on the forehead
    float fold(){float x=uv.x*410.-10.,y=uv.y*410.+10.,s=0.;vec2 d=vec2(x-165.,y-92.);float l=length(d),a=atan(d.y,d.x);if(d.x>0.)s+=lid.w*.07*smoothstep(3.,8.,l)*(1.-smoothstep(9.,21.,l))*pow(.5+.5*cos(a*8.5),2.)*smoothstep(1.25,.5,abs(a));
      float u=(x-147.)/17.;s+=lid.w*.16*exp(-pow((y-(105.5-2.*u*u))/1.5,2.))*exp(-u*u*u*u);s+=max(0.,lid.z)*.1*pow(.5+.5*cos((y-.05*(x-140.))*.9),5.)*smoothstep(14.,20.,y)*(1.-smoothstep(33.,41.,y))*smoothstep(112.,124.,x)*(1.-smoothstep(170.,205.,x));return 1.-s;}
    // where shut lips lie on each other: a soft shadow just under and just over the line, only on her lips, never on the wall behind her
    vec3 meet(vec3 c){float y=uv.y*410.+10.,x=uv.x*410.-10.;if(x>124.||y<204.||y>240.)return c;float k=y>219.?.42*exp(-max(0.,y-226.1)/2.1):.3*exp(-max(0.,212.7-y)/1.5);
      return c*(1.-k*(.25+.75*shutv)*(1.-smoothstep(.74,.86,dot(c,vec3(.3,.59,.11))))*(1.-smoothstep(112.,124.,x))*vec3(.82,1.,.96));}
    void main(){float sy=uv.y*410.+10.;if(flat0>.5&&sy>213.&&sy<225.8)discard; // shut lips overlap by a hair: nothing of the space between them is drawn
      if(front>1.5){float la=lash();vec2 h=vec2(0.,.00028);vec4 s=texture2D(t0,uv,mb),e=.25*(texture2D(t0,eye(uv-1.5*h))+texture2D(t0,eye(uv-.5*h))+texture2D(t0,eye(uv+.5*h))+texture2D(t0,eye(uv+1.5*h))); // read before choosing: a picture read inside a per-pixel "if" leaves a thin stray line along its edge
      if(uv.y<.32&&lid.x+lid.y+abs(lid.z)+lid.w>=.01){s=e;s.rgb*=fold();}s.rgb=mix(s.rgb,vec3(.09,.07,.06),la);gl_FragColor=vec4(meet(s.rgb)*s.a,s.a);return;}vec3 c=meet(texture2D(t0,uv,mb).rgb);if(sy>212.9&&sy<225.9&&uv.x*410.-10.>60.&&uv.x*410.-10.<128.)c*=mix(.55,1.,smoothstep(.16,.25,dot(c,vec3(.3,.59,.11)))); // between open lips it is as dark as the rest of her mouth
      if(front<.5){gl_FragColor=vec4(c,1.);return;}float k=texture2D(t1,uv,mb).r;gl_FragColor=vec4(c*k,k);}`;
  // tongue: s = along it, d = depth under the surface; press = how hard it is against the roof here
  const VT = `precision highp float;attribute vec2 p,t;attribute vec4 e;uniform vec4 view,hd;uniform vec2 shift;varying vec2 uv;varying vec4 k;vec2 hm(vec2 q){vec2 d=q-vec2(330.,430.);float c=cos(hd.x),s=sin(hd.x);return vec2(330.+(d.x*c-d.y*s)*hd.w+hd.y,430.+d.x*s+d.y*c+hd.z);}void main(){uv=t;k=e;vec2 q=hm(p+shift);gl_Position=vec4((q.x-view.x)/view.z*2.-1.,1.-(q.y-view.y)/view.w*2.,0.,1.);}`;
  const FT = `precision highp float;varying vec2 uv;varying vec4 k;uniform sampler2D t0;uniform float mode;
    void main(){vec4 c=texture2D(t0,uv);if(mode>.5){float s=texture2D(t0,uv,4.).a;gl_FragColor=vec4(0.,0.,0.,s*.34);return;}
      float skin=1.-smoothstep(0.,.2,k.y);vec3 g=c.rgb;
      g*=1.-.3*k.z*skin;                                   // pressed against the roof: squeezed, darker
      g*=mix(1.,.8,smoothstep(.62,1.,k.x)*(1.-k.y*.6));    // darker toward the throat
      g+=vec3(1.,.93,.9)*skin*k.w*.22;                     // a wet shine that glides along as it moves
      gl_FragColor=vec4(g,1.)*c.a;}`;
  // the fold under the tongue: soft wet skin from the underside down to the floor of the mouth. e.x along it from the front edge to the back, e.y from top to bottom
  const FU = `precision highp float;varying vec2 uv;varying vec4 k;void main(){float x=k.x,y=k.y;vec3 g=mix(vec3(.80,.42,.40),vec3(.60,.23,.24),smoothstep(.1,1.,y));g*=mix(1.12,.66,smoothstep(0.,.75,x));
      g*=1.-.07*sin(x*34.+y*3.+sin(y*9.)*.8)*smoothstep(.02,.2,x);float v=x-.36-.06*sin(y*5.);g=mix(g,vec3(.47,.24,.36),.38*exp(-v*v*420.)*(1.-y));
      g+=vec3(1.,.9,.86)*.34*exp(-pow((x-.075-.03*sin(y*4.))/.035,2.))*smoothstep(.05,.3,y)*smoothstep(1.,.6,y);g*=mix(.62,1.,smoothstep(0.,.16,y));gl_FragColor=vec4(g,1.)*smoothstep(0.,.045,x);}`;
  LA.PhotoMouth = function (el, onready) {
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; const gl = cv.getContext('webgl', { antialias: true, alpha: false, preserveDrawingBuffer: !!LA.keepPixels }); if (!gl) return null;
    const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }); gl.linkProgram(p); p.u = n => p[n] ?? (p[n] = gl.getUniformLocation(p, n)); return p; };
    let P, Q, U, O; try { P = prog(VS, FS); O = prog(VT, `precision highp float;varying vec2 uv;varying vec4 k;uniform sampler2D t0;void main(){gl_FragColor=vec4(texture2D(t0,uv).rgb,1.);}`); Q = prog(VT, FT); U = prog(VT, FU); } catch (e) { console.warn(e.message); return null; }
    // the head: a net of small pieces, finer around the lips
    const line = (a, b, f0, f1, big, small) => { const o = []; for (let v = a; v < b;) { o.push(v); v += v >= f0 && v < f1 ? small : big; } o.push(b); return o; }, span = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / n);
    const X = line(-10, 400, 56, 126, 9, 2), pts = [], ix = []; // the rows follow the edges of the lips, so they part and meet exactly there
    const rows = x => { const U = 212.7, L = 226.1; return [-40, ...span(10, 160, 16), ...span(160, U, 22), ...span(U, L, 6), ...span(L, 290, 26), ...span(290, 420, 14), 420, 460]; }, NY = rows(0).length;
    // far past the picture's left edge the plain background goes on
    X.unshift(-420); X.push(460); { const R = X.map(rows); for (let j = 0; j < NY; j++) X.forEach((x, i) => pts.push(x, R[i][j])); } for (let j = 0; j < NY - 1; j++) for (let i = 0; i < X.length - 1; i++) { const a = j * X.length + i; ix.push(a, a + 1, a + X.length, a + 1, a + X.length + 1, a + X.length); }
    const buf = (d, t = gl.ARRAY_BUFFER, u = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u); return b; };
    const TOP = buf(new Float32Array([-10, 10 - 480 / 2048 * 410, 0, 0, 400, 10 - 480 / 2048 * 410, 1, 0, -10, 12, 0, (480 + 2 * 2048 / 410) / 512, 400, 12, 1, (480 + 2 * 2048 / 410) / 512])); // her forehead and hair above the picture (tall narrow windows)
    const HB = buf(new Float32Array(pts)), HI = buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER);
    const NU = 72, NV = 14, W = NU + 1, TB = gl.createBuffer(), ti = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i; ti.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); } const TI = buf(new Uint16Array(ti), gl.ELEMENT_ARRAY_BUFFER), TV = new Float32Array(W * (NV + 1) * 8), FN = 14, FV = new Float32Array((FN + 1) * (FN + 1) * 8), fi = []; for (let j = 0; j < FN; j++) for (let i = 0; i < FN; i++) { const a = j * (FN + 1) + i; fi.push(a, a + 1, a + FN + 1, a + 1, a + FN + 2, a + FN + 1); } const FI = buf(new Uint16Array(fi), gl.ELEMENT_ARRAY_BUFFER), FB = gl.createBuffer();
    let rest = null, ready = 0, lost = false; const tex = {};
    const load = (n, u) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { const t = gl.createTexture(); tex[n] = t; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ok(); }; i.onerror = no; i.src = u; });
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; ready = 0; onready(false); });
    Promise.all(['head', 'front', 'tongue', 'face', 'lash', 'top'].map(n => load(n, 'faces/side/' + n + (n === 'lash' ? '.png' : '.webp')))).then(() => { if (!lost) { ready = 1; onready(true); } }, () => { cv.remove(); });
    /* the outline of the tongue as two matched lines: the surface from the tip to the root, and what lies under each place */
    const along = (L, n) => { const d = [0]; for (let i = 1; i < L.length; i++) d.push(d[i-1] + Math.hypot(L[i][0] - L[i-1][0], L[i][1] - L[i-1][1])); const o = []; let k = 0; for (let i = 0; i <= n; i++) { const s = d[d.length-1] * i / n; while (k < L.length - 2 && d[k+1] < s) k++; const f = (s - d[k]) / (d[k+1] - d[k] || 1); o.push([L[k][0] + (L[k+1][0] - L[k][0]) * f, L[k][1] + (L[k+1][1] - L[k][1]) * f]); } return o; };
    const bez = (a, b, c, d, n) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, u = 1 - t; return [0, 1].map(k => u*u*u*a[k] + 3*u*u*t*b[k] + 3*u*t*t*c[k] + t*t*t*d[k]); });
    const soft = (L, r) => { for (let q = 0; q < r; q++) L = L.map((p, i) => i && i < L.length - 1 ? [(L[i-1][0] + 2 * p[0] + L[i+1][0]) / 4, (L[i-1][1] + 2 * p[1] + L[i+1][1]) / 4] : p); return L; };
    function shape(s, live) {
      if (live) { // not longer than a real one: a tip that touches nothing is drawn back, and it is round and thick, not a thin hook
        const t = s.top[0], free = Math.max(0, Math.min(1, (t[1] - LA.velumY(Math.max(120, t[0]), s.p.velum) - 3) / 38)) * (1 - Math.min(1, s.p.th || 0)), cut = 12 * free * (2 - free); let i = 0, d = 0, g = 0; for (; i < s.top.length - 4; i++) { g = Math.hypot(s.top[i+1][0] - s.top[i][0], s.top[i+1][1] - s.top[i][1]); if (d + g >= cut) break; d += g; }
        const f = Math.min(1, (cut - d) / (g || 1)), q = [0, 1].map(k => s.top[i][k] + (s.top[i+1][k] - s.top[i][k]) * f), top = [q, ...s.top.slice(i + 1)], dx = q[0] - t[0], dy = q[1] - t[1], a = top[0], b = along(top, 24)[2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
        const fat = [4, 6, 7, 6], low = s.und.map((u, j) => { const g = 1 - j * .22; return [u[0] + dx * g + nx * fat[j], Math.min(s.e1[1] - 4, u[1] + dy * g + ny * fat[j])]; }); s = Object.assign({}, s, { top, und: low, nose: [s.nose[0] + dx, s.nose[1] + dy], nose2: [s.nose2[0] + dx + nx * 3, s.nose2[1] + dy + ny * 3] }); live.und = low; }
      { // the round tip always stays inside the opening in her skin: a tip that reaches farther forward is moved back as a whole, more and more gently along the tongue, and follows the roof there
        const edge = y => { const E = [[166, 137], [170, 135], [184.6, 129.5], [194, 125.5], [204, 121], [213, 118.5], [225, 122], [240, 131]]; if (y <= E[0][0]) return E[0][1]; for (let i = 1; i < E.length; i++) if (y <= E[i][0]) return E[i-1][1] + (E[i][1] - E[i-1][1]) * (y - E[i-1][0]) / (E[i][0] - E[i-1][0]); return 0; };
        { // a tip that curls down in front of its highest place (t, d) ends in a round tip there, instead of a squeezed hook
          const F = along(s.top, 60), g = Math.hypot(F[1][0] - F[0][0], F[1][1] - F[0][1]) || 1, last = Math.min(40, Math.round(60 / g)); let hi = 0; for (let i = 1; i <= last; i++) if (F[i][1] < F[hi][1] - .02) hi = i;
          const out = q => edge(q[1]) + 11 - q[0]; let c = 0; while (c < hi && out(F[c]) > 0) c++;
          if (c) { const o0 = out(F[c-1]), o1 = out(F[c]), f = c - 1 + (o1 > 0 ? 1 : o0 / (o0 - o1)), i = Math.floor(f), t = [0, 1].map(k => F[i][k] + (F[i+1][k] - F[i][k]) * (f - i)), b = F[Math.min(60, i + 1 + Math.ceil(9 / g))], l = Math.hypot(b[0] - t[0], b[1] - t[1]) || 1, d = [(b[0] - t[0]) / l, (b[1] - t[1]) / l], n = [-d[1], d[0]], k = Math.min(1, f * g / 8);
            const at = (u, v) => [t[0] + d[0] * u + n[0] * v, t[1] + d[1] * u + n[1] * v], mix = (p, q, w) => [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w];
            s = Object.assign({}, s, { top: [t, ...F.slice(i + 1)], nose: mix(s.nose, at(-6, 3), k), nose2: mix(s.nose2, at(-5, 13), k), und: [mix(s.und[0], at(4, 19), k), mix(s.und[1], at(16, 23), k), mix(s.und[2], at(27, 30), k * .7), s.und[3]] }); if (live) live.und = s.und; } }
        let need = 0, x0 = 1e9; for (const q of [s.nose, s.nose2, s.top[0], s.top[1], s.top[2], s.und[0]]) { need = Math.max(need, edge(q[1]) + 3.5 - q[0]); x0 = Math.min(x0, q[0]); }
        if (need > 0) { const far = Math.max(60, need * 2.4), mv = q => { const w = 1 - LA.smooth(16, far + 16, q[0] - x0), x = q[0] + need * w, r = LA.velumY(Math.max(120, q[0]), s.p.velum), near = 1 - LA.smooth(2, 16, q[1] - r); return [x, q[1] + (LA.velumY(Math.max(120, x), s.p.velum) - r) * near * w]; };
          s = Object.assign({}, s, { top: s.top.map(mv), und: s.und.map(mv), nose: mv(s.nose), nose2: mv(s.nose2) }); if (live) live.und = s.und; } }
      const end = [284, 336], m = s.top.length - 1, A = soft(along(s.top.concat(bez(s.top[m], [300, 296], [294, 318], end, 10)), NU), 3);
      const under = [s.nose, s.nose2, s.und[0], s.und[1], s.und[2], s.und[3]], down = [s.und[3], [(s.und[3][0] + s.e1[0]) / 2 + 1, (s.und[3][1] + s.e1[1]) / 2], s.e1], base = [s.e1, s.e2, [262, 334], end];
      const n1 = Math.round(NU * .24), n2 = Math.round(NU * .14), B = soft(along(under, n1).concat(along(down, n2).slice(1), along(base, NU - n1 - n2).slice(1)), 2); return [A, B];
    }
    // seven units of room outside both lines, so the real edge in the picture is never cut off
    const grid = ([A, B]) => { const o = []; for (let i = 0; i <= NU; i++) { const a = A[i], b = B[i], u = A[Math.max(0, i - 1)], v = A[Math.min(NU, i + 1)], L = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, nx = (v[1] - u[1]) / L, ny = -(v[0] - u[0]) / L, u2 = B[Math.max(0, i - 1)], v2 = B[Math.min(NU, i + 1)], L2 = Math.hypot(v2[0] - u2[0], v2[1] - u2[1]) || 1, mx = -(v2[1] - u2[1]) / L2, my = (v2[0] - u2[0]) / L2, col = [];
      for (let j = 0; j <= NV; j++) { if (j === 0) col.push([a[0] + nx * 7, a[1] + ny * 7]); else if (j === NV) col.push([b[0] + mx * 7, b[1] + my * 7]); else { const f = (j - 1) / (NV - 2); col.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } } if (i === 0) { const w = [A[0][0] - A[2][0], A[0][1] - A[2][1]], l = Math.hypot(w[0], w[1]) || 1; col.forEach(q => { q[0] += w[0] / l * 6; q[1] += w[1] / l * 6; }); } o.push(col); } return o; };
    let gl0 = 0;
    return { cv, net: s => grid(shape(s, {})), get ready() { return ready; }, set rest(s) { rest = grid(shape(s)); },
      draw(s, view, time) {
        const hv = s.head || [0, 0, 0, 1], ld = s.lid || [0, 0, 0, 0];
        if (!ready || !rest) return; const r = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * r), h = Math.round(cv.clientHeight * r); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h);
        const p = s.p, gap = p.open * 34 * (1 + .3 * LA.smooth(.2, .5, p.open)) * (1 - .5 * p.round * (1 - LA.smooth(.27, .42, p.open))) * (1 - p.tuck) + 4 * p.tuck, back = p.spread * 5, purse = p.press * (2.5 + 7 * LA.smooth(.1, .8, p.round)); // as wide open, and as tightly pressed, as in the front view gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
        const head = front => { gl.useProgram(P); gl.uniform4fv(P.u('view'), view); gl.uniform4f(P.u('a'), p.jaw, gap, -p.round * 8 - 3 * LA.smooth(.85, 1, p.round) * (1 - p.press) - purse + back, 1 + p.round * .28 - p.press * .2 - p.spread * .12); gl.uniform4f(P.u('b'), p.velum, p.press * 1.5 - p.tuck * 5, p.tuck * 10.5, s.root); gl.uniform4f(P.u('c'), s.lar, p.press, p.round, p.spread); gl.uniform1f(P.u('front'), front); gl.uniform4fv(P.u('hd'), hv); gl.uniform4fv(P.u('lid'), ld); gl.uniform1f(P.u('still'), front > 1 ? 1 : 0); gl.uniform1i(P.u('t0'), 0); gl.uniform1i(P.u('t1'), 1);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, front > 1 ? tex.lash : tex.front); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, front > 1 ? tex.face : tex.head); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, HB); const l = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, HI); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); };
        gl.clearColor(.44, .26, .25, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND); head(0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const live = {}, G = grid(shape(s, live)); gl0 = time / 1400 % 1; let mv = Math.min(1, s.speed || 0);
        for (let i = 0; i <= NU; i++) { const f = i / NU, q = G[i][1], pr = q[0] > 119 && q[0] < 300 ? Math.max(0, 1 - Math.max(0, q[1] - LA.velumY(q[0], p.velum)) / 5) : 0, z = Math.exp(-Math.pow((f - .3 - .1 * Math.sin(time / 900)) / .07, 2)) * (.35 + .65 * mv); for (let j = 0; j <= NV; j++) TV.set([G[i][j][0], G[i][j][1], ((rest[i][j][0] + 10) * 2048 / 410 - 620) / 1024, ((rest[i][j][1] - 10) * 2048 / 410 - 800) / 1024, f, Math.max(0, (j - 1) / (NV - 2)), pr, z], (j * W + i) * 8); }
        { // the fold: its front edge hangs from behind the tip, curved, down to just behind the lower teeth
          const u = live.und, e = s.e1, a = [u[0][0] * .35 + u[1][0] * .65, u[0][1] * .35 + u[1][1] * .65], f = [e[0] - 9, e[1] - 13], b = [u[3][0] + 8, u[3][1] - 6], g = [e[0] + 10, e[1] + 3], cv2 = (p, q, r, t) => [(1-t)*(1-t)*p[0] + 2*t*(1-t)*q[0] + t*t*r[0], (1-t)*(1-t)*p[1] + 2*t*(1-t)*q[1] + t*t*r[1]], mid = [(a[0] + f[0]) / 2 + 9, (a[1] + f[1]) / 2 + 3], mb = [(b[0] + g[0]) / 2, (b[1] + g[1]) / 2], ab = [u[2][0], u[2][1] - 4], fg = [e[0] - 1, e[1] - 4];
          for (let j = 0; j <= FN; j++) { const y = j / FN, l = cv2(a, mid, f, y), m = cv2(b, mb, g, y); for (let i = 0; i <= FN; i++) { const x = i / FN, h = 4 * x * (1 - x), t = [ab[0] - (a[0] + b[0]) / 2, ab[1] - (a[1] + b[1]) / 2], o = [fg[0] - (f[0] + g[0]) / 2, fg[1] - (f[1] + g[1]) / 2]; FV.set([l[0] + (m[0] - l[0]) * x + h * (t[0] * (1 - y) + o[0] * y), l[1] + (m[1] - l[1]) * x + h * (t[1] * (1 - y) + o[1] * y), 0, 0, x, y, 0, 0], (j * (FN + 1) + i) * 8); } }
          gl.useProgram(U); gl.uniform4fv(U.u('view'), view); gl.uniform4fv(U.u('hd'), hv); gl.uniform2f(U.u('shift'), 0, 0); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, FB); gl.bufferData(gl.ARRAY_BUFFER, FV, gl.DYNAMIC_DRAW); [['p', 2, 0], ['e', 4, 16]].forEach(([n, k, o]) => { const l = gl.getAttribLocation(U, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 32, o); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, FI); gl.drawElements(gl.TRIANGLES, fi.length, gl.UNSIGNED_SHORT, 0); }
        gl.useProgram(Q); gl.uniform4fv(Q.u('view'), view); gl.uniform4fv(Q.u('hd'), hv); gl.uniform1i(Q.u('t0'), 0); gl.bindTexture(gl.TEXTURE_2D, tex.tongue); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, TB); gl.bufferData(gl.ARRAY_BUFFER, TV, gl.DYNAMIC_DRAW); [['p', 2, 0], ['t', 2, 8], ['e', 4, 16]].forEach(([n, k, o]) => { const l = gl.getAttribLocation(Q, n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 32, o); } }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, TI);
        gl.uniform1f(Q.u('mode'), 1); gl.uniform2f(Q.u('shift'), 3, 5); gl.drawElements(gl.TRIANGLES, ti.length, gl.UNSIGNED_SHORT, 0); gl.uniform1f(Q.u('mode'), 0); gl.uniform2f(Q.u('shift'), 0, 0); gl.drawElements(gl.TRIANGLES, ti.length, gl.UNSIGNED_SHORT, 0);
        head(1);
        head(2); // her skin, with the opening in it: it lies still while the soft roof and the throat move under it
        if (view[1] < 16) { gl.useProgram(O); gl.uniform4fv(O.u('view'), view); gl.uniform4fv(O.u('hd'), hv); gl.uniform2f(O.u('shift'), 0, 0); gl.uniform1i(O.u('t0'), 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.top); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, TOP); [['p', 0], ['t', 8]].forEach(([n, o]) => { const l = gl.getAttribLocation(O, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 16, o); }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      } };
  };
})();
