/* NeuroWave — DSP engine
 * Synthetic EEG generator, transient events (spindles, spikes, blinks...),
 * biquad filters, FFT and band-power helpers. No dependencies.
 */
(function (global) {
  'use strict';

  const FS = 256;
  const TAU = Math.PI * 2;

  const BANDS = [
    { key: 'delta', name: 'Delta', symbol: 'δ', lo: 0.5, hi: 4,  genLo: 0.8, genHi: 3.5, amp: 55 },
    { key: 'theta', name: 'Theta', symbol: 'θ', lo: 4,   hi: 8,  genLo: 4.5, genHi: 7.5, amp: 30 },
    { key: 'alpha', name: 'Alpha', symbol: 'α', lo: 8,   hi: 13, genLo: 8.5, genHi: 12,  amp: 34 },
    { key: 'beta',  name: 'Beta',  symbol: 'β', lo: 13,  hi: 30, genLo: 15,  genHi: 27,  amp: 11 },
    { key: 'gamma', name: 'Gamma', symbol: 'γ', lo: 30,  hi: 80, genLo: 32,  genHi: 46,  amp: 5 },
  ];
  const BAND = Object.fromEntries(BANDS.map(b => [b.key, b]));

  const rand = (a, b) => a + Math.random() * (b - a);
  const g = (x, mu, s) => Math.exp(-0.5 * ((x - mu) / s) * ((x - mu) / s));
  function gauss() {
    let u = 0, v = 0;
    while (!u) u = Math.random();
    while (!v) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }
  const zeroMix = () => ({ delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 });

  /* ---------- transient waveform library (t = local time in s, d = duration) ---------- */
  const TRANSIENTS = {
    blink:    { dur: () => 0.45, fn: t => 150 * g(t, 0.2, 0.065) },
    rem:      { dur: () => 0.6,  fn: t => (t < 0.07 ? 85 * t / 0.07 : 85 * Math.exp(-(t - 0.07) / 0.14)) },
    pop:      { dur: () => 0.6,  fn: t => 140 * Math.exp(-t / 0.08) },
    spindle:  {
      dur: () => rand(0.6, 1.4),
      init: s => { s.f = rand(12, 14.5); },
      fn: (t, d, s) => { const e = Math.sin(Math.PI * t / d); return 30 * Math.sin(TAU * s.f * t) * e * e; },
    },
    kcomplex: { dur: () => 1.0, fn: t => -75 * g(t, 0.17, 0.055) + 115 * g(t, 0.44, 0.12) - 25 * g(t, 0.8, 0.1) },
    spike:    { dur: () => 0.4, fn: t => 120 * g(t, 0.05, 0.012) - 45 * g(t, 0.18, 0.06) },
    spikewave: {
      dur: () => rand(3, 6),
      fn: (t, d) => {
        const p = (t * 3) % 1;
        const env = Math.min(1, t / 0.15, (d - t) / 0.15);
        const wave = p > 0.18 ? Math.sin(Math.PI * (p - 0.18) / 0.82) : 0;
        return env * (165 * g(p, 0.08, 0.02) - 85 * wave);
      },
    },
    burst: {
      dur: () => rand(1, 2.4),
      init: s => { s.a = rand(0, TAU); s.b = rand(0, TAU); s.c = rand(0, TAU); },
      fn: (t, d, s) => Math.pow(Math.sin(Math.PI * t / d), 0.6) *
        (48 * Math.sin(TAU * 2.5 * t + s.a) + 30 * Math.sin(TAU * 7 * t + s.b) + 14 * Math.sin(TAU * 13 * t + s.c)),
    },
    saw: {
      dur: () => rand(0.8, 1.5),
      fn: (t, d) => {
        const p = (t * 3) % 1;
        const tri = p < 0.75 ? -1 + 2 * p / 0.75 : 1 - 2 * (p - 0.75) / 0.25;
        return 22 * tri * Math.sin(Math.PI * t / d);
      },
    },
  };

  /* ---------- Source: one synthetic EEG channel ---------- */
  function makeOscs(band, peak) {
    const out = [];
    for (let i = 0; i < 3; i++) {
      out.push({
        f: peak ? peak + rand(-0.45, 0.45) : rand(band.genLo, band.genHi),
        p: rand(0, TAU),
        ef: rand(0.08, 0.45),
        ep: rand(0, TAU),
      });
    }
    return out;
  }

  class Source {
    constructor(o = {}) {
      this.fs = o.fs || FS;
      this.i = 0;
      this.t = 0;
      this.mix = Object.assign(zeroMix(), o.mix);
      this.target = Object.assign({}, this.mix);
      this.morph = o.morph != null ? o.morph : 1.2;   // seconds (time-constant of state morphing)
      this.noise = o.noise != null ? o.noise : 0.15;
      this.events = Object.assign({}, o.events);       // type -> rate (events / s)
      this.eventGain = Object.assign({}, o.eventGain);
      this.art = { line: false, emg: false, drift: false, lineHz: 50 };
      this.gain = o.gain != null ? o.gain : 1;
      this.shared = o.shared || null;                  // { gen: Shared, gains: {type: k} }
      this.oscs = {};
      BANDS.forEach(b => { this.oscs[b.key] = makeOscs(b, o.peaks && o.peaks[b.key]); });
      this.b0 = this.b1 = this.b2 = 0;
      this.lastW = 0;
      this.linePh = 0;
      this.transients = [];
      this.parts = {};
    }
    setTarget(mix, morph) {
      Object.assign(this.target, mix);
      if (morph != null) this.morph = morph;
    }
    setPeak(bandKey, f) {
      this.oscs[bandKey].forEach(o => { o.f = f + rand(-0.45, 0.45); });
    }
    resetPeak(bandKey) {
      const b = BAND[bandKey];
      this.oscs[bandKey].forEach(o => { o.f = rand(b.genLo, b.genHi); });
    }
    trigger(type) {
      const T = TRANSIENTS[type];
      if (!T) return;
      const s = { type, t: 0, d: T.dur() };
      if (T.init) T.init(s);
      this.transients.push(s);
    }
    next() {
      const dt = 1 / this.fs;
      this.i++;
      this.t += dt;
      const k = this.morph > 0 ? Math.min(1, dt / this.morph) : 1;
      let v = 0;

      for (let bi = 0; bi < BANDS.length; bi++) {
        const b = BANDS[bi], key = b.key;
        this.mix[key] += (this.target[key] - this.mix[key]) * k;
        const oscs = this.oscs[key];
        let s = 0;
        for (let j = 0; j < 3; j++) {
          const o = oscs[j];
          o.p += TAU * o.f * dt; if (o.p > TAU) o.p -= TAU;
          o.ep += TAU * o.ef * dt; if (o.ep > TAU) o.ep -= TAU;
          s += Math.sin(o.p) * (0.55 + 0.45 * Math.sin(o.ep));
        }
        v += s * (b.amp / 1.6) * this.mix[key];
      }

      // pink-ish background noise (Paul Kellet economy filter)
      if (this.noise > 0) {
        const w = gauss();
        this.b0 = 0.99765 * this.b0 + w * 0.0990460;
        this.b1 = 0.96300 * this.b1 + w * 0.2965164;
        this.b2 = 0.57000 * this.b2 + w * 1.0526913;
        const pink = this.b0 + this.b1 + this.b2 + w * 0.1848;
        v += this.noise * 3.2 * pink;
      }

      // transient events
      for (const type in this.events) {
        const rate = this.events[type];
        if (rate > 0 && Math.random() < rate * dt && !this.transients.some(s => s.type === type)) this.trigger(type);
      }
      for (const key in this.parts) this.parts[key] = 0;
      for (let n = this.transients.length - 1; n >= 0; n--) {
        const s = this.transients[n];
        const val = TRANSIENTS[s.type].fn(s.t, s.d, s);
        this.parts[s.type] = (this.parts[s.type] || 0) + val;
        const gk = this.eventGain[s.type];
        v += val * (gk == null ? 1 : gk);
        s.t += dt;
        if (s.t >= s.d) this.transients.splice(n, 1);
      }

      // shared events (same transient seen by several channels, e.g. a blink or K-complex)
      if (this.shared) {
        const parts = this.shared.gen.at(this.i);
        const gains = this.shared.gains || {};
        for (const type in parts) {
          const gk = gains[type];
          v += parts[type] * (gk == null ? 1 : gk);
        }
      }

      // continuous artifacts
      const a = this.art;
      if (a.line) {
        this.linePh += TAU * a.lineHz * dt; if (this.linePh > TAU) this.linePh -= TAU;
        v += 16 * Math.sin(this.linePh);
      }
      if (a.emg) {
        const w = gauss();
        const env = Math.max(0, Math.sin(TAU * 0.22 * this.t)) ** 2 * 0.85 + 0.15;
        v += (w - this.lastW) * 11 * env;
        this.lastW = w;
      }
      if (a.drift) v += 55 * Math.sin(TAU * 0.07 * this.t) + 25 * Math.sin(TAU * 0.13 * this.t + 1);

      return v * this.gain;
    }
  }

  /* Shared transient generator: evaluated once per sample index, read by many Sources */
  class Shared {
    constructor(events) {
      this.src = new Source({ mix: zeroMix(), noise: 0, events: events || {} });
      this.idx = 0;
    }
    set events(ev) { this.src.events = Object.assign({}, ev); }
    trigger(type) { this.src.trigger(type); }
    at(i) {
      while (this.idx < i) { this.src.next(); this.idx++; }
      return this.src.parts;
    }
  }

  /* ---------- Biquad filters (RBJ cookbook) ---------- */
  class Biquad {
    constructor(type, f0, fs = FS, Q = 0.7071) {
      this.fs = fs;
      const w = TAU * f0 / fs, c = Math.cos(w), s = Math.sin(w), al = s / (2 * Q);
      let b0, b1, b2;
      if (type === 'lowpass') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
      else if (type === 'highpass') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
      else { b0 = 1; b1 = -2 * c; b2 = 1; } // notch
      const a0 = 1 + al;
      this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0;
      this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0;
      this.x1 = this.x2 = this.y1 = this.y2 = 0;
    }
    /* magnitude of the frequency response |H(f)| */
    mag(f) {
      const w = TAU * f / this.fs, c1 = Math.cos(w), s1 = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w);
      const nr = this.b0 + this.b1 * c1 + this.b2 * c2, ni = -(this.b1 * s1 + this.b2 * s2);
      const dr = 1 + this.a1 * c1 + this.a2 * c2, di = -(this.a1 * s1 + this.a2 * s2);
      return Math.sqrt((nr * nr + ni * ni) / (dr * dr + di * di));
    }
    process(x) {
      const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
      this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
      return y;
    }
  }

  /* ---------- FFT & spectra ---------- */
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = -TAU / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let k = 0; k < half; k++) {
          const a = i + k, b = a + half;
          const xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
          re[b] = re[a] - xr; im[b] = im[a] - xi;
          re[a] += xr; im[a] += xi;
          const ncr = cr * wr - ci * wi;
          ci = cr * wi + ci * wr; cr = ncr;
        }
      }
    }
  }

  /* window functions (Harris, 1978) */
  const WINDOWS = {
    rect:     { name: 'Rectangular', sidelobe: -13, fn: () => 1 },
    hann:     { name: 'Hann',        sidelobe: -31, fn: (i, n) => 0.5 - 0.5 * Math.cos(TAU * i / (n - 1)) },
    hamming:  { name: 'Hamming',     sidelobe: -43, fn: (i, n) => 0.54 - 0.46 * Math.cos(TAU * i / (n - 1)) },
    blackman: { name: 'Blackman',    sidelobe: -58, fn: (i, n) => 0.42 - 0.5 * Math.cos(TAU * i / (n - 1)) + 0.08 * Math.cos(2 * TAU * i / (n - 1)) },
  };
  const winCache = {};
  function windowArray(type, n) {
    const key = type + ':' + n;
    return winCache[key] || (winCache[key] = Float32Array.from({ length: n }, (_, i) => WINDOWS[type].fn(i, n)));
  }

  function spectrum(samples, fs = FS, type = 'hann') {
    const n = samples.length;
    const win = windowArray(type, n);
    let mean = 0, wss = 0;
    for (let i = 0; i < n; i++) { mean += samples[i]; wss += win[i] * win[i]; }
    mean /= n;
    const re = new Float64Array(n), im = new Float64Array(n);
    for (let i = 0; i < n; i++) re[i] = (samples[i] - mean) * win[i];
    fft(re, im);
    const power = new Float32Array(n / 2);
    for (let k = 0; k < n / 2; k++) power[k] = (re[k] * re[k] + im[k] * im[k]) / wss;
    return { power, df: fs / n };
  }

  function bandPowers(sp) {
    const abs = {};
    let total = 0;
    BANDS.forEach(b => {
      let s = 0;
      const k0 = Math.ceil(b.lo / sp.df), k1 = Math.min(sp.power.length - 1, Math.floor(b.hi / sp.df));
      for (let k = k0; k < k1; k++) s += sp.power[k];
      abs[b.key] = s; total += s;
    });
    const rel = {};
    BANDS.forEach(b => { rel[b.key] = total > 0 ? abs[b.key] / total : 0; });
    return { abs, rel };
  }

  global.EEG = { FS, TAU, BANDS, BAND, TRANSIENTS, WINDOWS, windowArray, Source, Shared, Biquad, fft, spectrum, bandPowers, rand, gauss, g, zeroMix };
})(typeof window !== 'undefined' ? window : globalThis);
