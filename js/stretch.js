/* STRETCH: makes Sofia's own recordings very slow, or joins her recorded words into a new line, right on this device. Nothing is sent anywhere, nothing costs money.
   Speech is a row of tiny waves, one for each beat of the vocal folds. To go slower those waves are laid down again, each melting into the next, at the same beat,
   so the pitch stays and there is no echo. Hissing sounds are built from many small random pieces (a repeated piece would ring).
   The pop of p, t, k ... is never stretched: as in slow human speech, the vowels take most of the extra time. */
(function (root) {
  const LA = root.LA;
  const STOP = /^(p|b|t|d|k|g|kʲ|gʲ|tʃ|dʒ|n̪t)$/, FLOW = { 'ɾ': 1.7, 'r': 3, 'β': 4, 'ð': 4, 'ɣ': 4, 'x': 4, 'f': 4, 's': 4.5, 'z': 4, 'ʃ': 4 };
  const isV = p => LA.PHONES[p] && LA.PHONES[p].type === 'vowel';
  // low part of the sound (up to fc); what is left over is the airy top part
  function low(x, sr, fc) { const n = Math.round(sr / fc * 1.5) | 1, h = (n - 1) / 2, k = new Float32Array(n); let s = 0; for (let i = 0; i < n; i++) { const t = i - h, a = 2 * fc / sr; k[i] = (t ? Math.sin(Math.PI * a * t) / (Math.PI * t) : a) * (.54 + .46 * Math.cos(Math.PI * t / (h + 1))); s += k[i]; }
    const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) { let v = 0; for (let j = Math.max(-h, -i), e = Math.min(h, x.length - 1 - i); j <= e; j++) v += k[j + h] * x[i + j]; y[i] = v / s; } return y; }
  // the pitch every 5 ms, and one mark for every beat of the vocal folds
  function beats(x, sr) {
    const D = Math.max(1, Math.round(sr / 8000)), l = low(x, sr, 1000), r = sr / D, z = new Float32Array(Math.floor(l.length / D)); for (let i = 0; i < z.length; i++) z[i] = l[i * D];
    const H = Math.round(r * .005), W = Math.round(r * .011), a = Math.floor(r / 480), b = Math.ceil(r / 110), F = Math.floor(z.length / H), C = [], E = []; let top = 0;
    for (let f = 0; f < F; f++) { let e = 0; for (let i = f * H - W; i < f * H + W; i++) e += (z[i] || 0) ** 2; E.push(e); top = Math.max(top, e); }
    for (let f = 0; f < F; f++) { const c = [[0, 0]]; if (E[f] > top * 3e-4) { const v = []; for (let t = a; t <= b; t++) { let s = 0, p = 0, q = 0; const o = f * H - W - (t >> 1); for (let i = 0; i < 2 * W; i++) { const u = z[o + i] || 0, w = z[o + i + t] || 0; s += u * w; p += u * u; q += w * w; } v.push(s / Math.sqrt(p * q + top * 1e-5)); }
      for (let i = 1; i < v.length - 1; i++) if (v[i] > .5 && v[i] >= v[i-1] && v[i] > v[i+1]) { const g = (v[i-1] - v[i+1]) / (2 * (v[i-1] - 2 * v[i] + v[i+1])); c.push([a + i + g, v[i] - .0012 * (a + i)]); } c.sort((p, q) => q[1] - p[1]); c.length = Math.min(c.length, 7); if (!c.some(q => !q[0])) c.push([0, 0]); }
      C.push(c); }
    let P = C.length ? C[0].map(c => ({ s: c[0] ? c[1] : .55, b: -1 })) : [], B = [P]; for (let f = 1; f < F; f++) { P = C[f].map(c => { let best = -1e9, bi = 0; C[f-1].forEach((q, i) => { const j = c[0] && q[0] ? 2.2 * Math.abs(Math.log2(c[0] / q[0])) : c[0] || q[0] ? .25 : 0, s = B[f-1][i].s - j; if (s > best) { best = s; bi = i; } }); return { s: best + (c[0] ? c[1] : .55), b: bi }; }); B.push(P); }
    const T = new Float32Array(F); if (F) { let i = B[F-1].reduce((m, q, k) => q.s > B[F-1][m].s ? k : m, 0); for (let f = F - 1; f >= 0; f--) { T[f] = C[f][i][0] * D; i = B[f][i].b; } }
    const hop = H * D, per = s => { const f = s / hop, i = Math.floor(f), p = T[i] || 0, q = T[i + 1] || 0; return p && q ? p + (q - p) * (f - i) : p || q; }, M = [];
    for (let f = 0; f < F; f++) if (T[f]) { let g = f; while (g < F && T[g]) g++; if (g - f >= 4) { const s0 = f * hop, s1 = Math.min(x.length - 1, g * hop); let m = s0, mv = -1; for (let i = s0; i < s1; i++) if (Math.abs(l[i]) > mv) { mv = Math.abs(l[i]); m = i; }
        const go = d => { const o = []; let c = m; for (;;) { const p = per(c); if (!p) break; const w = Math.round(p * .5); let bs = -1e9, bt = 0; for (let t = Math.round(p * .86); t <= p * 1.14; t++) { const n = c + d * t; let s = 0; for (let i = -w; i <= w; i += 2) s += (l[c + i] || 0) * (l[n + i] || 0); s *= 1 - Math.abs(t / p - 1) * .5; if (s > bs) { bs = s; bt = t; } } c += d * bt; if (c < s0 || c >= s1) break; o.push(c); } return o; };
        const L = go(-1).reverse(); M.push([...L, m, ...go(1)]); } f = g; }
    return M.filter(m => m.length > 2);
  }
  /* parts: [{ x (sound), sr, segs: [{p, a, b}] in samples }] one after another, or { gap: ms }.  o: { slow, pitch(k, u), rate(k) }  ->  { y, marks (ms, start of each sound, then the end) } */
  function make(parts, sr, o = {}) {
    if (o.slow > 1.5) return makeSlow(parts, sr, o);
    let z = 11; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, ms = sr / 1000, G = [], marks = []; let u = .06 * sr, prev = null; const slow = o.slow || 1;
    parts.forEach((P, k) => {
      if (P.gap) { marks.push(u / ms); u += P.gap * ms * Math.min(2.2, Math.sqrt(slow)); prev = null; return; }
      const x = P.x, S = P.segs, F = slow * (P.rate || 1), a0 = S[0].a, z0 = S[S.length-1].b; P.B = P.B || beats(x, sr); if (!P.lo) { P.lo = low(x, sr, 2800); P.hi = x.map((v, i) => v - P.lo[i]); }
      // knots: which moment of the recording is heard when
      const want = (z0 - a0) * F, kn = [], own = S.map(s => { const d = s.b - s.a; return d * (F <= 1.3 ? F : STOP.test(s.p) ? 1 : Math.min(F, FLOW[s.p] || F)); });
      S.forEach((s, i) => { if (!STOP.test(s.p) || F <= 1.3) return; let r = s.a, top = -1; const w = Math.round(4 * ms); for (let c = s.a + w; c < s.b; c += w >> 2) { let e = 1e-5, f = 1e-5; for (let j = 0; j < w; j++) { e += P.hi[c + j] ** 2 || 0; f += P.hi[c - j - 1] ** 2 || 0; } const v = Math.log(e / f) * Math.sqrt(e); if (v > top) { top = v; r = c; } } s.r = Math.max(s.a, r - Math.round(3 * ms)); const hush = s.r - s.a; own[i] = Math.min(hush * F, Math.max(hush, (110 + 14 * F) * ms)) + (s.b - s.r); });
      if (F > 1.3) { const v = S.map((s, i) => isV(s.p) ? own[i] : /^(m|n|ɲ|l|ʎ|ŋ|ɱ|n̪|w|j|ʝ)$/.test(s.p) ? own[i] * .35 : 0), sum = v.reduce((q, w) => q + w, 0), more = want - own.reduce((q, w) => q + w, 0); if (sum) v.forEach((w, i) => { own[i] += more * w / sum; }); }
      const lead = Math.min(a0, Math.round((k ? 6 : 25) * ms)), tail = Math.min(x.length - z0, Math.round((k < parts.length - 1 ? 6 : 90) * ms)); if (STOP.test(S[0].p) && k && prev) u += 45 * ms * Math.min(2, Math.sqrt(F));
      let v = u; kn.push([a0 - lead, v]); v += lead; S.forEach((s, i) => { marks.push(v / ms); kn.push([s.a, v]); if (s.r > s.a) kn.push([s.r, v + own[i] - (s.b - s.r)]); v += own[i]; if (s.r !== undefined) { kn.push([s.b, v]); } }); kn.push([z0, v]); kn.push([z0 + tail, v + tail]); u = v + tail;
      const K = kn.filter((q, i) => !i || (q[0] > kn[i-1][0] && q[1] > kn[i-1][1])); let i = 0; const at = t => { while (i < K.length - 2 && t > K[i+1][1]) i++; while (i && t < K[i][1]) i--; const [p, q] = [K[i], K[i+1]], h = (q[1] - p[1]) / (q[0] - p[0]); return [Math.min(q[0], p[0] + (t - p[1]) / h), h, p[0], q[0]]; };
      const E = P.B, find = s => { for (const m of E) if (s >= m[0] - 40 && s <= m[m.length-1] + 40) return m; return null; }; let t = K[0][1], end = K[K.length-1][1], wob = 0;
      while (t < end) { const [s, h, lo, hi] = at(t), m = find(s);
        if (h < 1.12 && h > .9 && F > 1.3) { G.push({ P, t, s, c: 1 }); t += 8 * ms; } // copied as it is
        else if (m) { let j = 0; while (j < m.length - 2 && s >= m[j+1]) j++; const f = Math.max(0, Math.min(1, (s - m[j]) / (m[j+1] - m[j]))), T = m[j+1] - m[j]; wob += (rnd() - .5) * .006 - wob * .08; const R = o.pitch ? o.pitch(P, (s - a0) / (z0 - a0), sr / T) : 1; G.push({ P, t, s: m[j], s2: m[j+1], f, c: 1, m, j, h }); t += T / R * (1 + (F > 1.3 ? wob : 0)); }
        else { const q = h > 1.3 ? 1 : 0, J = Math.min(14 * ms, (hi - lo) / 2); G.push({ P, t, s: q ? Math.max(lo, Math.min(hi, s + (rnd() - .5) * 2 * J)) : s, c: !q, neg: q && rnd() < .5 }); t += (q ? 9 : 8) * ms; } }
      prev = P; });
    marks.push(marks.length && G.length ? (u / ms - 90) : 0);
    // lay the pieces down; every piece fades exactly while its neighbour comes in
    const y = new Float32Array(Math.ceil(u + .12 * sr));
    G.forEach((g, i) => { const L = Math.round(Math.min(20 * ms, i ? g.t - G[i-1].t : 6 * ms)), R = Math.round(Math.min(20 * ms, i < G.length - 1 ? G[i+1].t - g.t : 12 * ms)), c = Math.round(g.t), { lo, hi } = g.P, s = Math.round(g.s), s2 = Math.round(g.s2 || 0); let sh = s; if (g.m && g.h > 1.3) { const j = Math.max(0, Math.min(g.m.length - 1, g.j + Math.floor(rnd() * 4) - 1)); sh = g.m[j]; }
      for (let n = -L; n < R; n++) { if (c + n < 0) continue; let w = .5 + .5 * Math.cos(Math.PI * (n < 0 ? n / L : n / R)); if (!g.c) w = Math.sqrt(w); let v; if (g.m) v = (lo[s + n] || 0) * (1 - g.f) + (lo[s2 + n] || 0) * g.f + (g.h > 1.3 ? hi[sh + n] || 0 : (hi[s + n] || 0) * (1 - g.f) + (hi[s2 + n] || 0) * g.f); else v = (lo[s + n] || 0) + (hi[s + n] || 0); y[c + n] += (g.neg ? -v : v) * w * (g.P.gain || 1); } });
    return { y, marks };
  }
  /* THE SLOW VOICE. Real voices creak at the end of a word and jitter a little on every beat; stretched 7 times that would stutter. So here:
     only clean beats are used (a creaky one is replaced by its nearest clean neighbour), a few neighbours are averaged, pitch and loudness follow one smooth curve,
     and the extra time goes to the clean middle of each vowel, while the ways in and out stay quick. */
  const SON = p => isV(p) || /^(m|n|ɲ|l|ʎ|ŋ|ɱ|n̪|w|j|ʝ|β|ð|ɣ|ɾ|r)$/.test(p), gaussAt = (pts, s, sig) => { let a = 0, b = 0; for (const q of pts) { const d = (q[0] - s) / sig, w = Math.exp(-.5 * d * d) + 1e-9 / (1 + d * d); a += w * q[1]; b += w; } return a / b; };
  function study(P, sr) { // what the recording is like, worked out once
    const x = P.x, ms = sr / 1000; P.B = P.B || beats(x, sr); if (!P.lo) { P.lo = low(x, sr, 2800); P.hi = x.map((v, i) => v - P.lo[i]); } if (!P.L) { P.L = low(x, sr, 850); }
    const all = P.B.flatMap(m => m.slice(1).map((e, i) => e - m[i])).sort((a, b) => a - b), mid = all[all.length >> 1] || sr / 215, E = [];
    P.B.forEach(m => m.forEach((e, i) => { const T = Math.max(1, i < m.length - 1 ? m[i+1] - e : e - m[i-1]), n = i < m.length - 1 ? m[i+1] : m[i-1], w = Math.round(mid * .6); let a = 0, b = 0, c = 0; for (let j = -w; j < w; j++) { const u = P.lo[e + j] || 0, v = P.lo[n + j] || 0; a += u * v; b += u * u; c += v * v; } E.push({ e, T, c: a / Math.sqrt(b * c + 1e-9), en: Math.sqrt(b / (2 * w)) }); }));
    const top = Math.max(1e-6, ...E.map(q => q.en)); E.forEach((q, i) => { const near = E.slice(Math.max(0, i - 4), i + 5).map(z => z.T).sort((a, b) => a - b), nT = near[near.length >> 1]; q.ok = q.c > .86 && Math.abs(Math.log(q.T / nT)) < .12 && q.T < mid * 1.4 && q.T > mid * .6 && q.en > top * .06; });
    const ok = E.filter(q => q.ok); P.ok = ok; P.f0 = ok.length ? ok.map(q => [q.e, Math.log(q.T)]) : [[0, Math.log(mid)]];
    // clean beats on both sides of a gap must sit at the same point of the wave
    for (let i = 1; i < ok.length; i++) { const A = ok[i-1], B = ok[i]; if (B.e - A.e > A.T * 1.3 && B.e - A.e < 60 * ms) { const w = Math.round(A.T * .7); let bs = -1e9, bd = 0; for (let d = -Math.round(B.T / 2); d <= B.T / 2; d++) { let v = 0; for (let j = -w; j < w; j += 2) v += (P.lo[A.e + j] || 0) * (P.lo[B.e + d + j] || 0); if (v > bs) { bs = v; bd = d; } } let j = i; do { ok[j].e += bd; j++; } while (j < ok.length && ok[j].e - ok[j-1].e < ok[j-1].T * 1.3 + Math.abs(bd)); } }
    const h = Math.round(5 * ms), R = []; for (let c = 0; c < x.length; c += h) { let v = 0; const w = Math.round(10 * ms); for (let j = -w; j < w; j++) v += (x[c + j] || 0) ** 2; R.push(Math.sqrt(v / (2 * w))); } P.R = R; P.rh = h;
    P.loud = s => { let a = 0, b = 0; const c = s / h; for (let k = Math.max(0, Math.floor(c) - 5); k <= Math.min(R.length - 1, c + 6); k++) { const w = Math.exp(-.5 * ((k - c) / 2) ** 2); a += w * Math.log(R[k] + 1e-5); b += w; } return b ? Math.exp(a / b) : 0; };
  }
  // a vowel that was only creaked or whispered has nothing to hold: her own clean one from another recording takes its place
  const bank = {}; const donor = (p, sr) => { p = p === 'j' || p === 'ʝ' ? 'i' : p === 'w' ? 'u' : p; const v = LA.vowels && LA.vowels.es && LA.vowels.es[p]; if (!v) return null; if (!bank[p]) { const b = atob(v), n = b.length / 2, x = new Float32Array(n); for (let i = 0; i < n; i++) { let q = b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8; if (q > 32767) q -= 65536; x[i] = q / 32768; } bank[p] = { x, segs: [] }; study(bank[p], sr); } return bank[p].ok.length > 6 ? bank[p] : null; };
  function slowPart(P, u, F, sr, first, lastPart, rnd, out, marks, o) {
    const ms = sr / 1000, x = P.x, S = P.segs, a0 = S[0].a, z0 = S[S.length-1].b, bin = 2 * ms; study(P, sr);
    const ok = P.ok, mid0 = Math.exp(P.f0.map(q => q[1]).sort((a, b) => a - b)[P.f0.length >> 1]), want = (z0 - a0) * F, T0 = s => Math.min(mid0 * 1.35, Math.exp(gaussAt(P.f0, s, 22 * ms))), nearOk = s => { let lo = 0, hi = ok.length; while (lo < hi) { const m = lo + hi >> 1; ok[m].e < s ? lo = m + 1 : hi = m; } return lo; };
    // how long each sound is held
    S.forEach(s => { if (!STOP.test(s.p)) return; let r = s.a, top = -1; const w = Math.round(4 * ms); for (let c = s.a + w; c < s.b; c += w >> 2) { let e = 1e-5, f = 1e-5; for (let j = 0; j < w; j++) { e += P.hi[c + j] ** 2 || 0; f += P.hi[c - j - 1] ** 2 || 0; } const v = Math.log(e / f) * Math.sqrt(e); if (v > top) { top = v; r = c; } } s.r = Math.max(s.a, r - Math.round(3 * ms)); });
    S.forEach(s => { if (!SON(s.p)) return; const q = ok.filter(e => e.e >= s.a && e.e < s.b); s.ok = q; if (q.length < 3 && (isV(s.p) || /^[jwʝ]$/.test(s.p))) { s.don = donor(s.p, sr); if (s.don) { const D = s.don, n = ok.reduce((b, e) => { const d = Math.min(Math.abs(e.e - s.a), Math.abs(e.e - s.b)); return !b || d < b[0] ? [d, e] : b; }, null); s.sh = 0; if (n && n[0] < 40 * ms) { const A = n[1], B = D.ok[D.ok.length >> 1], w = Math.round(A.T * .7); let bs = -1e9; for (let d = -Math.round(B.T / 2); d <= B.T / 2; d++) { let v = 0; for (let j = -w; j < w; j += 2) v += (P.lo[A.e + j] || 0) * (D.lo[B.e + d + j] || 0); if (v > bs) { bs = v; s.sh = d; } } } } } });
    const oks = ok.map(e => P.loud(e.e)).sort((a, b) => a - b), ref = oks.length ? oks[oks.length * .6 | 0] : .08;
    const G = Math.pow(F, .62), own = S.map(s => { const d = s.b - s.a; if (STOP.test(s.p)) { const hush = s.r - s.a; return Math.max(hush, Math.min(hush * F, (70 + 16 * F) * ms)) + s.b - s.r; } return s.p === 'ɾ' ? d * 1.25 : s.p === 'r' ? d * 1.7 : s.p === '_' ? d * Math.min(F, 2.2) : isV(s.p) ? d * F
      // quick sounds stay quick: the y of "cien" held long turns syen into see-en. Hums and hisses get some room, not a lot; the vowels carry the slowness
      : s.p === 'j' ? Math.min(d * 1.35, Math.max(d, (95 + 3 * F) * ms)) : s.p === 'w' ? Math.min(d * 1.9, Math.max(d, (120 + 4 * F) * ms)) : /^[βðɣʝ]$/.test(s.p) ? Math.min(d * G, Math.max(d, (120 + 12 * F) * ms)) : SON(s.p) ? Math.min(d * G * 1.1, Math.max(d, (190 + 28 * F) * ms)) : Math.min(d * Math.min(F, G * 1.05), Math.max(d, (190 + 22 * F) * ms)); }), all0 = S.map(s => { const d = s.b - s.a; return STOP.test(s.p) ? 0 : /^[ɾr_]$/.test(s.p) || isV(s.p) ? 0 : SON(s.p) ? d * G * 1.1 : d * Math.min(F, G * 1.05); }), spare = S.reduce((a, s, i) => a + (all0[i] ? Math.max(0, all0[i] - own[i]) : 0), 0);
    const v = S.map((s, i) => isV(s.p) ? Math.pow(own[i], .7) * (s.p === '_' ? 0 : 1) : 0), sum = v.reduce((a, b) => a + b, 0), goal = want - spare * .75, more = goal - own.reduce((a, b) => a + b, 0); if (sum) v.forEach((w, i) => own[i] = Math.max((S[i].b - S[i].a) * 1.2, own[i] + more * w / sum)); { const k = goal / own.reduce((a, b) => a + b, 0); if (Math.abs(k - 1) > .02) S.forEach((s, i) => { if (isV(s.p) || (!sum && !STOP.test(s.p) && !/^[ɾr]$/.test(s.p))) own[i] *= Math.max(.5, k); }); }
    // which moment of the recording is heard when: little steps, slow ones in the clean middle, quick ones at the edges
    const lead = Math.min(a0, Math.round((first ? 25 : 6) * ms)), tail = Math.min(x.length - z0, Math.round((lastPart ? 90 : 6) * ms)), KS = [a0 - lead], KT = [u], push = (s, d) => { KS.push(s); KT.push(KT[KT.length-1] + d); }; if (lead) push(a0, lead);
    S.forEach((s, i) => { marks.push(KT[KT.length-1] / ms); let a = s.a, len = own[i]; if (s.r !== undefined) { if (s.r > s.a) push(s.r, len - (s.b - s.r)); push(s.b, s.b - s.r); return; }
      if (s.b <= a) return; const n = Math.max(2, Math.round((s.b - a) / bin)), d = (s.b - a) / n, slope = len / (s.b - a), W = []; for (let k = 0; k < n; k++) { const f = (k + .5) / n, c = a + (k + .5) * d; let q = 1; if (SON(s.p) && !s.don && ok.length) { const j = nearOk(c), g = Math.min(Math.abs((ok[j] || {}).e - c || 1e9), Math.abs((ok[j-1] || {}).e - c || 1e9)); q = g < T0(c) * .8 ? 1 : .03; } W.push(q * Math.sin(Math.PI * f) ** 2 + .002); }
      const base = Math.min(slope, Math.sqrt(slope)), S2 = W.reduce((p, q) => p + q, 0), extra = len - base * (s.b - a); W.forEach((w, k) => push(a + (k + 1) * d, base * d + extra * w / S2)); });
    S.forEach((g, i) => { g.ta = marks[marks.length - S.length + i] * ms; g.tb = i < S.length - 1 ? marks[marks.length - S.length + i + 1] * ms : KT[KT.length-1]; if (g.don) { let a = null, b = null; for (const e of ok) { if (e.e < g.a + 8 * ms && e.e > g.a - 28 * ms) a = e; if (!b && e.e > g.b - 8 * ms && e.e < g.b + 28 * ms) b = e; } g.pre = i && SON(S[i-1].p) ? a : null; g.post = i < S.length - 1 && SON(S[i+1].p) ? b : null; } });
    const zt = KT[KT.length-1]; if (tail) push(z0 + tail, tail); let ki = 0; const at = t => { while (ki < KT.length - 2 && t > KT[ki+1]) ki++; const h = (KT[ki+1] - KT[ki]) / (KS[ki+1] - KS[ki]); return [KS[ki] + (t - KT[ki]) / h, h]; };
    const cls = s => { for (const q of S) if (s < q.b) return s < q.a ? '_' : q.p; return S[S.length-1].p; }, segAt = s => S.find(q => s < q.b) || S[S.length-1];
    // the pieces
    let t = KT[0]; const end = KT[KT.length-1]; let wob = 0, slowW = 0;
    // which beat gives the tone: a slow, never repeating walk among the clean beats near by, flowing from one into the next, so it lives but does not tremble
    let walk = 0, vel = 0; const pick = L => { L = L.slice().sort((a, b) => a[0] - b[0]); vel = vel * .8 + (rnd() - .5) * .7 - walk * .05; walk = Math.max(-1.7, Math.min(1.7, walk + vel)); let sw = 0, m = 0; L.forEach((q, i) => { sw += q[1]; m += i * q[1]; }); m /= sw; const sd = Math.sqrt(L.reduce((a, q, i) => a + q[1] * (i - m) ** 2, 0) / sw), x = Math.max(0, Math.min(L.length - 1, m + walk * sd)), i = Math.min(L.length - 1, Math.floor(x)), j = Math.min(L.length - 1, i + 1), g = x - i, k = 1 / Math.sqrt((1 - g) ** 2 + g * g + 1.5 * g * (1 - g)); return [[L[i][0], (1 - g) * k, L[i][2]], [L[j][0], g * k, L[j][2]]]; };
    let lastE = -1; const any = c => { let l = c.length > 2 ? c.filter(q => q[0] !== lastE) : c; const m = Math.max(...l.map(q => q[1])); l = l.filter(q => q[1] > m * .1); const q = l[Math.floor(rnd() * l.length)]; lastE = q[0]; return [[q[0], 1, q[2]]]; };
    const one = c => { const nb = c.filter(q => q[2] === P), far = c.filter(q => q[2] && q[2] !== P); if (!nb.length || !far.length) return pick(c); const v = nb[0][1], q = pick(far); return [[nb[0][0], v, P], ...q.map(z => [z[0], z[1] * (1 - v), z[2]])]; };
    while (t < end) { const [s, h] = at(t), g = segAt(s), p = g.p;
      if (g.don && s >= g.a && s <= g.b + 20 * ms) { const D = g.don, f = (s - g.a) / (g.b - g.a), dk = D.ok, c = [], mid = 2 + (dk.length - 5) * (.5 + .45 * Math.sin((t - KT[0]) / (420 * ms))); let sw = 0; for (let k = 0; k < dk.length; k++) { const w = Math.exp(-.5 * ((k - mid) / 1.6) ** 2); if (w > 1e-3) { c.push([dk[k].e + g.sh, w, D]); sw += w; } } c.forEach(q => q[1] /= sw);
        // flow over from the sound before, and into the one after, instead of switching
        const ta = t - g.ta, tb = g.tb - t, len = Math.min(110 * ms, (g.tb - g.ta) * .3), mixIn = (e, v) => { if (!e || v <= 0) return; c.forEach(q => q[1] *= 1 - v); c.push([e.e, v, P]); }, sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
        if (ta < len) mixIn(g.pre, 1 - sm(ta / len)); else if (tb < len) mixIn(g.post, 1 - sm(tb / len)); wob += (rnd() - .5) * .004 - wob * .03; slowW += (rnd() - .5) * .0032 - slowW * .012; const T = Math.min(T0(s), mid0 * 1.3), R = o.pitch ? o.pitch(P, (s - a0) / (z0 - a0), sr / T) : 1; const last = g === S[S.length-1], amp = Math.max(P.loud(s), ref * (last ? .62 * (1 - .75 * Math.max(0, f - .55) / .45) : .7)) * (f > 1 ? Math.max(0, 1 - (f - 1) * 4) : 1); out.push({ P: D, gain: P.gain, t, c, r: one(c), h: any(c), s, T, v: 1, coh: 1, amp }); t += T / R * (1 + wob + slowW + (rnd() - .5) * .003); continue; }
      const  j = nearOk(s), A = ok[j-1], B = ok[j], gap = Math.min(A ? s - A.e : 1e9, B ? B.e - s : 1e9), edge = s > z0 || s < a0, voice = (SON(p) || STOP.test(p) && s < (g.r ?? 0)) && gap < (SON(p) ? (g.ok && g.ok.length > 2 ? 400 : 70) : 9) * ms && !(edge && gap > 40 * ms);
      if (voice) { wob += (rnd() - .5) * .004 - wob * .03; slowW += (rnd() - .5) * .0032 - slowW * .012; const T = T0(s), R = o.pitch ? Math.exp(Math.log(o.pitch(P, (s - a0) / (z0 - a0), sr / T))) : 1; const c = []; let sw = 0; const sig = T * 1.6, near = A && B ? (s - A.e < B.e - s ? A : B) : A || B; for (let k = j - 4; k < j + 4; k++) { const q = ok[k]; if (!q) continue; if (Math.abs(q.e - near.e) > 5 * T || segAt(q.e) !== segAt(near.e) && Math.abs(q.e - s) > T * 1.5) continue; const w = Math.exp(-.5 * ((q.e - s) / sig) ** 2) + (q === near ? 1e-4 : 0); if (w > 1e-5) { c.push([q.e, w]); sw += w; } }
        c.forEach(q => q[1] /= sw); out.push({ P, t, c, r: one(c), h: any(c), s, T, v: 1, coh: 1 }); t += T / R * (1 + wob + slowW + (rnd() - .5) * .003); }
      else if (h < 1.12) { out.push({ P, t, s, coh: 1 }); t += 8 * ms; }
      else { const J = Math.min(16 * ms, (g.b - g.a) * .3); let q = s + (rnd() - .5) * 2 * J; q = Math.max(Math.min(s, (g.a ?? s) + 6 * ms), Math.min(Math.max(s, (g.r ?? g.b) - 6 * ms), q)); out.push({ P, t, s: q, s0: s, noise: 1, neg: rnd() < .5 }); t += 11 * ms; } }
    return { end, z: zt };
  }
  function lay(G, u, sr) {
    const y = new Float32Array(Math.ceil(u + .12 * sr)), ms = sr / 1000;
    G.forEach((g, i) => { const L = Math.max(8, Math.round(Math.min(22 * ms, i ? g.t - G[i-1].t : 6 * ms))), R = Math.max(8, Math.round(Math.min(22 * ms, i < G.length - 1 ? G[i+1].t - g.t : 12 * ms))), c = Math.round(g.t), { lo, hi } = g.P, b = new Float32Array(L + R);
      // as in her real voice: the deep part is the same from beat to beat, the middle drifts slowly, the breathy top is new every time
      if (g.v) { const l0 = g.P.L; for (const [e, w, D] of g.c) { const l = D ? D.L : l0; for (let n = -L; n < R; n++) b[n + L] += w * (l[e + n] || 0); } for (const [e, w, D] of g.r) { const { lo: q, L: l } = D || g.P; for (let n = -L; n < R; n++) b[n + L] += w * ((q[e + n] || 0) - (l[e + n] || 0)); } for (const [e, w, D] of g.h) { const h = (D || g.P).hi; for (let n = -L; n < R; n++) b[n + L] += w * (h[e + n] || 0); } }
      else { const s = Math.round(g.s); for (let n = -L; n < R; n++) b[n + L] = (lo[s + n] || 0) + (hi[s + n] || 0); }
      let k = g.gain || g.P.gain || 1; if (g.v || g.noise) { let e = 0; for (const q of b) e += q * q; e = Math.sqrt(e / b.length); const w = g.amp !== undefined ? g.amp : g.P.loud(g.v ? g.s : g.s0); k *= Math.max(.25, Math.min(2.2, w / (e + 1e-5))); } if (g.neg) k = -k;
      for (let n = -L; n < R; n++) { if (c + n < 0) continue; let w = .5 + .5 * Math.cos(Math.PI * (n < 0 ? n / L : n / R)); if (g.noise) w = Math.sqrt(w); y[c + n] += b[n + L] * w * k; } });
    return y;
  }
  function makeSlow(parts, sr, o) {
    let z = 11; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, ms = sr / 1000, G = [], marks = []; let u = .06 * sr, was = null, e = null;
    parts.forEach((P, k) => { if (P.gap) { marks.push(u / ms); u += P.gap * ms * Math.min(2.2, Math.sqrt(o.slow)); was = null; return; } const F = o.slow * (P.rate || 1); if (STOP.test(P.segs[0].p) && was) u += 45 * ms * Math.min(2, Math.sqrt(F)); e = slowPart(P, u, F, sr, !k, k === parts.length - 1, rnd, G, marks, o); u = e.end; was = P; });
    marks.push(e.z / ms); return { y: lay(G, u, sr), marks };
  }
  function wav(y, sr) { y = bridge(y); const b = new DataView(new ArrayBuffer(44 + y.length * 2)), s = (o, t) => [...t].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); b.setUint32(4, 36 + y.length * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, y.length * 2, true); for (let i = 0; i < y.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, y[i])) * 32767, true); return b.buffer; }
  // how long each sound usually lasts in Sofia's real sentences, ms (' strong syllable, $ last syllable before a stop); measured from her recordings
  const LAST = {"o'":95,"l$":120,"a$":155,"m":75,"e":80,"ʝ'":110,"a'":105,"o":80,"n$":70,"m'":80,"u'":115,"tʃ":140,"a":75,"s":95,"ɣ'":60,"ɾ'":50,"j":70,"p":95,"ɾ":40,"t'":70,"ð$":65,"o$":160,"f":95,"β$":50,"ɾ$":90,"u":80,"ŋ":70,"k":100,"e$":140,"s$":175,"i$":145,"k'":110,"l'":80,"b'":110,"w'":50,"e'":80,"n":70,"ð'":75,"i'":110,"ɲ'":115,"j$":70,"s'":105,"t":75,"kʲ'":90,"j'":55,"ð":60,"ɣ$":60,"l":75,"w":70,"i":70,"r'":120,"k$":110,"d'":90,"n̪'":80,"d":35,"β'":60,"ɲ$":130,"p'":110,"r":140,"d$":40,"x$":100,"ʝ":95,"tʃ$":170,"x":120,"ŋ'":90,"g":45,"n'":90,"ɲ":95,"t$":80,"f'":115,"ʝ$":110,"x'":140,"ɣ":45,"n̪":95,"m$":80,"b":75,"β":60,"kʲ":75};
  LA.natural = (tl, an) => { const S = tl.segs, o = [0]; S.forEach((s, i) => { let d = s.t1 - s.t0; if (s.p === '_') d = 230; else { let j = i; while (j < S.length && S[j].p !== '_' && S[j].w === s.w && S[j].s === s.s) j++; const w = an.words[s.w], end = j === S.length || S[j].p === '_', k = s.p + (end ? '$' : w.syls.length > 1 && w.syls[s.s].stress ? "'" : ''); d = LAST[k] || LAST[s.p] || LAST[s.p + "'"] || d * .8; } o.push(o[i] + d); }); return o; };
  /* a line she never recorded, made of words and phrases she did: the longest recorded pieces first. null if a word is missing */
  function plan(an, tl, get) {
    const W = an.words, out = []; let i = 0; if (!W.length) return null;
    while (i < W.length) { if (W[i].pauseBefore && i) out.push({ gap: 230 }); let j = i + 1; while (j < W.length && !W[j].pauseBefore) j++; let r = null; for (; j > i && !r; j--) { const t = W.slice(i, j).map(w => w.text).join(' '); r = get(t); if (r) { const segs = tl.segs.filter(s => s.w >= i && s.w < j && s.p !== '_'); if (r.marks.length === segs.length + 1) { out.push({ rec: r, segs, i, j }); i = j; break; } r = null; } } if (!r) return null; }
    return out;
  }
  // put the pieces into one spoken line: small words quicker, one falling tune over the whole line instead of a new one on every word
  function line(pl, tl, an, sr, slow, ask) {
    const nat = LA.natural(tl, an), idx = new Map(tl.segs.map((s, i) => [s, i])), N = pl.filter(p => !p.gap).length; let n = 0, all = [];
    pl.forEach(p => { if (p.gap) return; p.B = beats(p.x, sr); const m = p.B.flatMap(b => b.slice(1).map((q, i) => sr / (q - b[i]))).sort((a, b) => a - b); p.med = m[m.length >> 1] || 215; all.push(p.med); p.n = n++; p.last = p.n === N - 1; const a = nat[idx.get(p.segs[0])], b = nat[idx.get(p.segs[p.segs.length-1]) + 1], d = (p.rec.marks[p.rec.marks.length-1] - p.rec.marks[0]); p.rate = p.j - p.i > 2 ? 1 : Math.max(.56, Math.min(1, (b - a) / d));
      let e = 0, c = 0; for (const s of p.at) if (isV(s.p)) for (let i = s.a; i < s.b; i++) { e += p.x[i] ** 2; c++; } p.gain = c ? Math.max(.6, Math.min(1.6, .115 / Math.sqrt(e / c + 1e-6))) : 1; if (p.j - p.i === 1 && an.words[p.i].syls.length === 1 && !p.last) p.gain *= .85; });
    all.sort((a, b) => a - b); const base = Math.max(195, Math.min(235, all[all.length >> 1]));
    return make(pl.map(p => p.gap ? p : { x: p.x, segs: p.at, rate: p.rate, gain: p.gain, B: p.B, p }), sr, { slow, pitch: N < 2 ? null : (P, u, f) => { const p = P.p, pos = (p.n + Math.max(0, Math.min(1, u))) / N, keep = p.last ? .8 : .4; let want = base * (1.1 - .22 * pos) * Math.pow(f / p.med, keep); if (ask && pos > .8) want *= 1 + (pos - .8) * 1.7; return Math.max(.72, Math.min(1.4, want / f)); } });
  }
  // jumps from one sample to the next are heard as clicks: each gets a short smooth bridge (under a thousandth of a second)
  function bridge(y) {
    y = Float32Array.from(y); const n = y.length, W = 320;
    for (let pass = 0; pass < 3; pass++) {
      const at = []; let sum = 0, last = -99; const d = i => i > 0 && i < n - 1 ? y[i + 1] - 2 * y[i] + y[i - 1] : 0; for (let i = 0; i < W; i++) sum += d(i) ** 2;
      for (let i = 0; i < n; i++) { const v = Math.abs(d(i)); if (v > .02 && v > 9 * (Math.sqrt(Math.max(0, sum) / (2 * W)) + 2e-4) && i - last > 32) { at.push(i); last = i; } sum += d(i + W) ** 2 - d(i - W) ** 2; }
      if (!at.length) break; const x = y.slice();
      for (const c of at) for (let i = Math.max(9, c - 24); i < Math.min(n - 9, c + 26); i++) { let a = 0, b = 0; for (let k = -9; k <= 9; k++) { const g = Math.exp(-k * k / 18); a += g * x[i + k]; b += g; } const w = .5 - .5 * Math.cos(2 * Math.PI * (i - c + 24) / 50); y[i] = x[i] * (1 - w) + a / b * w; }
    }
    return y;
  }
  /* a held vowel in a slow recording is steadier than any person can hold it, and that is what sounds like a robot. Here it gets the small, never repeating waver
     in pitch (about a fifth of a half tone) and loudness that every real voice has. No noise is added: that would sound scratchy. Times stay within a few hundredths of a second. */
  function live(x, sr, seed) {
    let z = 7; for (const c of String(seed || '')) z = (z * 31 + c.charCodeAt(0)) % 2147483646 + 1; const rnd = () => (z = z * 16807 % 2147483647) / 2147483647, g = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd()), n = x.length, K = 64, m = Math.ceil(n / K) + 2;
    const band = (hz, sd) => { const st = K / sr * hz * 2.6, p = Array.from({ length: Math.ceil(m * st) + 6 }, g), o = new Float32Array(m); for (let i = 0; i < m; i++) { const u = 1 + i * st, k = Math.floor(u), t = u - k, a = p[k-1], b = p[k], c = p[k+1], d = p[k+2]; o[i] = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t) * sd / .85; } return o; };
    const sum = (...L) => L.reduce((a, b) => a.map((v, i) => v + b[i])), w = sum(band(1.1, .006), band(3.2, .009), band(8, .006)), a = sum(band(1.6, .07), band(5, .045), band(17, .018)), s = new Float32Array(m); for (let i = 1; i < m; i++) s[i] = s[i-1] + w[i-1] * K; const end = s[m-1]; for (let i = 0; i < m; i++) s[i] -= end * i / (m - 1);
    const y = new Float32Array(n); for (let i = 0; i < n; i++) { const k = i / K | 0, f = i / K - k, q = Math.max(1, Math.min(n - 3, i + s[k] + (s[k+1] - s[k]) * f)), j = q | 0, t = q - j, A = x[j-1], b = x[j], c = x[j+1], d = x[j+2]; y[i] = .5 * (2 * b + (c - A) * t + (2 * A - 5 * b + 4 * c - d) * t * t + (3 * b - A - 3 * c + d) * t * t * t) * Math.exp(Math.max(-.35, Math.min(.3, a[k] + (a[k+1] - a[k]) * f))); }
    return y;
  }
  LA.stretch = { live, make, beats, wav, plan, line, study };
})(typeof window !== 'undefined' ? window : globalThis);
