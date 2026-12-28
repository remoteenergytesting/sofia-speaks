/* THE TONGUE FROM THE FRONT: one solid 3D shape, bent by the same points as the side view. Nothing is faded in or swapped: the tip lifts, shows its smooth underside with the thin fold in the middle, and comes down again. */
(function () {
  const LA = window.LA;
  const VS = `attribute vec3 p,n;attribute vec3 t;uniform vec4 view;varying vec3 N,T;varying vec2 q;void main(){q=p.xy;N=n;T=t;gl_Position=vec4((p.x-view.x)/view.z*2.-1.,1.-(p.y-view.y)/view.w*2.,clamp(p.z/200.,-1.,1.),1.);}`;
  // T = across (-1..1), along in mm from the tip (minus = underside), how deep in the mouth
  const FS = `precision highp float;varying vec3 N,T;varying vec2 q;uniform vec4 lip;uniform float dark,over;uniform sampler2D skin;
    float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*1.7+p.y*.37);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
    void main(){vec3 n=normalize(N);float u=T.x,s=T.y,under=smoothstep(5.,-9.,s);vec2 m=vec2(u*30.,s);
      float pap=ns(m*vec2(2.1,1.5))*.6+ns(m*vec2(4.3,3.1))*.4,big=ns(m*.32+7.);
      vec3 top=mix(vec3(.76,.47,.45),vec3(.82,.57,.54),smoothstep(.2,.85,pap)*.55*smoothstep(1.,16.,s));top=mix(top,vec3(.80,.52,.49),big*.35);
      top*=1.-.24*exp(-u*u*190.)*smoothstep(3.,14.,s);                                         // the furrow down the middle
      vec3 low=mix(vec3(.79,.50,.48),vec3(.66,.33,.33),smoothstep(-6.,-34.,s));float vein=abs(abs(u)-.34-.05*sin(s*.3));low=mix(low,vec3(.52,.26,.36),.28*exp(-vein*vein*420.)*smoothstep(-4.,-12.,s));
      float fold=exp(-u*u*700.)*smoothstep(-8.,-16.,s);low=mix(low,vec3(.86,.52,.49),fold*.25);low*=1.-.55*smoothstep(-9.,-27.,s);low*=1.-.22*exp(-(abs(u)-.09)*(abs(u)-.09)*600.)*smoothstep(-8.,-18.,s); // the fold that ties it down
      vec3 c=mix(top,low,under);
      // her own tongue from the pictures, pulled straight over the shape: small bumps on top, soft flesh, veins and the fold underneath
      vec3 pt=texture2D(skin,vec2(.5+u*.45,(3.03+clamp((s-1.)/56.,0.,1.)*.93)*.25)).rgb,pu=texture2D(skin,vec2(.5+u*.45,(2.03+clamp((1.-s)/20.,0.,1.)*.93)*.25)).rgb;
      c=mix(c,mix(pt*vec3(1.04,1.06,1.06),pu*1.12,smoothstep(4.,-2.,s))*(1.+(pap-.5)*.2*smoothstep(8.,20.,s)),.9*(1.-.8*smoothstep(-12.,-21.,s)));n=normalize(n+vec3((pap-.5)*.2*(1.-under)*smoothstep(9.,24.,s),(big-.5)*.22,0.));
      vec3 L=normalize(vec3(-.22,-.55,.84));float d=dot(n,L)*.5+.5,w=max(dot(n,normalize(vec3(.35,-.2,.9))),0.);
      d*=d;c*=.52+.52*d+.12*w;c*=1.-.72*over*smoothstep(-6.,-20.,s);c+=vec3(.06,.018,.012)*pow(1.-abs(n.z),2.);                             // light goes a little way into soft flesh
      float g=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),22.)*(.25+.75*smoothstep(.3,.8,ns(m*vec2(.5,.35)+3.)));c+=vec3(1.,.95,.92)*g*.15*(1.-u*u)*(1.-u*u);   // wet
      c*=mix(1.,.2,smoothstep(8.,62.,T.z));float x=(q.x-lip.x)/max(lip.y,1.),tp=mix(lip.z,lip.w,x*x);c*=mix(.36,1.,smoothstep(-1.,13.,q.y-tp))*(1.-.6*smoothstep(.45,1.05,abs(x)))*dark;
      gl_FragColor=vec4(c,1.);}`;
  LA.FrontTongue = function (gl, prog) {
    const P = prog(VS, FS), NU = 26, NS = 46, W = NU + 1, V = new Float32Array(W * (NS + 1) * 9), ix = []; for (let j = 0; j < NS; j++) for (let i = 0; i < NU; i++) { const a = j * W + i; ix.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
    const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    const UND = 40, BACK = 105; // drawing units shown below and behind the tip
    /* o: cx, low (screen height of the edge of the lower teeth), k (screen px for one unit), wide (half width px), lip, view, dark, time */
    return { draw(pose, o) {
      let T = pose.tongue; const live = [Math.sin(o.time / 210) * .5, Math.sin(o.time / 137 + 1) * .4]; if (pose.rr > .3) { const w = LA.flutter(o.time) * 12 * LA.smooth(.55, .95, pose.rr); T = T.map((a, i) => i === 0 ? [a[0] + w * .15, a[1] + w] : i === 1 ? [a[0], a[1] + w * .4] : a); }
      const top = LA.tongueTop(T, pose.velum), acc = [0]; for (let i = 1; i < top.length; i++) acc.push(acc[i-1] + Math.hypot(top[i][0] - top[i-1][0], top[i][1] - top[i-1][1]));
      const at = s => { let i = 0; while (i < top.length - 2 && acc[i+1] < s) i++; const f = Math.min(1, (s - acc[i]) / (acc[i+1] - acc[i] || 1)); return [top[i][0] + (top[i+1][0] - top[i][0]) * f, top[i][1] + (top[i+1][1] - top[i][1]) * f]; };
      const t0 = at(0), t1 = at(14), l = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]) || 1, dir = [(t1[0] - t0[0]) / l, (t1[1] - t0[1]) / l], nor = [-dir[1], dir[0]], yL = 213 + pose.jaw * 28.5, lift = LA.smooth(-4, 44, yL - t0[1]), root = [Math.max(154, t0[0] + 14), 258 + pose.jaw * 26];
      // the middle line in the side plane: from the floor up the underside, round the tip, back over the top
      const cen = s => { if (s >= 0) { const a = at(s), r = Math.max(0, 1 - s / 7); return [a[0] + 5 * r * r * nor[0], a[1] + 5 * r * r * nor[1]]; }
        const f = -s / UND, h = Math.min(1, f * 2.2), v = 5 + 9 * Math.min(1, f * 2.4), a = [t0[0] + dir[0] * 20 * h + nor[0] * v, t0[1] + dir[1] * 20 * h + nor[1] * v], g = LA.smooth(.3, 1, f); return [a[0] + (root[0] - a[0]) * g, a[1] + (root[1] - a[1]) * g]; };
      // every slice across the tongue is one closed round shape: top and underside meet along the SIDES, so the front is a solid rounded lump from any angle
      const E = 20, half = m => { const a = cen(m), b = cen(-m); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; }, hE = half(E), high = Math.max(0, Math.min(1, (206 - T[2][1]) / 40)), narrow = (1 - .2 * pose.round) * (1 - .34 * lift), over = LA.smooth(.35, 1, dir[0]), G = [], Sj = [];
      for (let j = 0; j <= NS; j++) { const s = -UND + (UND + BACK) * j / NS, m = Math.abs(s), c = cen(s), h = m < E ? half(m) : hE, sg = s >= 0 ? 1 : -1, back = s > E ? 1 / (1 + (s - E) / 60) : 1; Sj.push(s);
        const wd = o.wide * narrow * Math.sqrt(1 - Math.pow(1 - Math.min(1, (m + 1.2) / 30), 2)) * (1 - .55 * LA.smooth(E - 4, UND, -s));
        for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, u2 = u * u, rim = 1 - Math.sqrt(Math.max(0, 1 - u2 * (.75 + .25 * Math.abs(u)))), bowl = s > 0 ? -u2 * (1 - u2) * (9 - 16 * high) * Math.min(1, s / 30) : 0, x = c[0] + sg * h[0] * rim * back, y = c[1] + sg * h[1] * rim * back + bowl, deep = Math.max(0, x - 112), pf = 1 / (1 + deep / 420);
          G.push([o.cx + u * wd * pf, o.low + (y - yL) * o.k * pf + (live[0] * u + live[1] * (1 - u2)) * .6, -(deep + u2 * 5)]); } }
      let n = 0; for (let j = 0; j <= NS; j++) for (let i = 0; i <= NU; i++) { const g = (a, b) => G[Math.max(0, Math.min(NS, b)) * W + Math.max(0, Math.min(NU, a))], a = g(i - 1, j), b = g(i + 1, j), c = g(i, j - 1), d = g(i, j + 1), e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - c[0], d[1] - c[1], d[2] - c[2]]; let N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; N = N.map(v => -v); /* always outward: turning single ones round lit the front edge from the wrong side, a bright line */ const L = Math.hypot(...N) || 1, q = G[j * W + i]; V.set([q[0], q[1], -q[2], N[0] / L, N[1] / L, N[2] / L, i / NU * 2 - 1, Sj[j] * .7, -q[2] * .5], n); n += 9; }
      gl.useProgram(P); gl.uniform4fv(P.u('view'), o.view); gl.uniform4fv(P.u('lip'), o.lip); gl.uniform1f(P.u('dark'), o.dark); gl.uniform1f(P.u('over'), over); gl.uniform1i(P.u('skin'), 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
      gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); [['p', 0], ['n', 12], ['t', 24]].forEach(([a, k]) => { const q = gl.getAttribLocation(P, a); if (q >= 0) { gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 3, gl.FLOAT, false, 36, k); } }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthFunc(gl.LEQUAL); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.DEPTH_TEST);
    } };
  };
})();
