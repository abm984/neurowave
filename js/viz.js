/* NeuroWave — visualization primitives
 * Animation loop (only animates what is on screen), live scrolling traces,
 * live spectra and band-power bars.
 */
(function () {
  'use strict';
  const { BANDS, BAND, TAU } = EEG;

  /* ---------- theme colors read from CSS custom properties ---------- */
  const Theme = {
    colors: {},
    read() {
      const cs = getComputedStyle(document.documentElement);
      const v = n => cs.getPropertyValue(n).trim();
      this.colors = {
        grid: v('--grid'), text: v('--text'), muted: v('--muted'), accent: v('--accent'),
        accent2: v('--accent-2'), warn: v('--warn'), raw: v('--raw'), bg: v('--bg'), axis: v('--axis'),
      };
      BANDS.forEach(b => { this.colors[b.key] = v('--' + b.key); });
      Theme.listeners.forEach(fn => fn());
    },
    listeners: [],
    onChange(fn) { this.listeners.push(fn); },
  };

  function fitCanvas(c) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = c.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return { w, h, dpr };
  }

  /* ---------- animation loop with visibility culling ---------- */
  const Loop = (() => {
    const items = [];
    let paused = false, last = performance.now(), time = 0;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => items.forEach(it => { if (it.el === e.target) it.visible = e.isIntersecting; }));
    }, { rootMargin: '120px' });
    function add(el, update) {
      const it = { el, update, visible: false };
      items.push(it);
      io.observe(el);
      return it;
    }
    function frame(now) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!paused && !document.hidden) {
        time += dt;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.visible) {
            try { it.update(dt, time); } catch (err) { console.error(err); it.visible = false; }
          }
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return {
      add,
      get paused() { return paused; },
      set paused(p) { paused = p; },
    };
  })();

  const niceStep = x => {
    const p = Math.pow(10, Math.floor(Math.log10(x)));
    const m = x / p;
    return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p;
  };

  /* ---------- Trace: multi-channel scrolling EEG ---------- */
  class Trace {
    constructor(canvas, o = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.fs = o.fs || EEG.FS;
      this.seconds = o.seconds || 4;
      this.n = Math.round(this.fs * this.seconds);
      this.scale = o.scale || 80;              // µV mapped to ~half a lane
      this.targetScale = this.scale;
      this.channels = o.channels.map(ch => Object.assign({ gain: 1, color: 'accent', label: '' }, ch, { buf: new Float32Array(this.n) }));
      this.head = 0; this.acc = 0; this.total = 0;
      this.grid = o.grid !== false;
      this.showLabels = o.labels !== false;
      this.lw = o.lineWidth || 1.6;
      this.glow = o.glow !== false;
      this.fade = o.fade !== false;
      this.dot = o.dot !== false;
      this.clip = o.clip !== false;
      this.scaleBar = !!o.scaleBar;
      this.opacity = o.opacity != null ? o.opacity : 1;
      this.overlay = o.overlay || null;
      this.onTick = o.onTick || null;
      this.prefilled = false;   // filled on first visible frame, after callers set initial state
      Loop.add(canvas, (dt, t) => this.tick(dt, t));
    }
    push() {
      for (let c = 0; c < this.channels.length; c++) this.channels[c].buf[this.head] = this.channels[c].next();
      this.head = (this.head + 1) % this.n;
      this.total++;
    }
    tick(dt, t) {
      if (this.onTick) this.onTick(dt, t);
      if (!this.prefilled) {
        this.prefilled = true;
        for (let i = 0; i < this.n; i++) this.push();
      }
      this.acc += dt * this.fs;
      let k = Math.floor(this.acc);
      this.acc -= k;
      if (k > this.fs) k = this.fs;
      for (let i = 0; i < k; i++) this.push();
      this.scale += (this.targetScale - this.scale) * Math.min(1, dt * 4);
      this.draw();
    }
    latest(ci, m) {
      const out = new Float32Array(m), b = this.channels[ci].buf, n = this.n;
      for (let i = 0; i < m; i++) out[i] = b[(this.head - m + i + n * 4) % n];
      return out;
    }
    draw() {
      const { w, h, dpr } = fitCanvas(this.canvas);
      const ctx = this.ctx, col = Theme.colors;
      ctx.clearRect(0, 0, w, h);
      const L = this.channels.length, laneH = h / L;

      if (this.grid) {
        ctx.strokeStyle = col.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const off = (this.total % this.fs) / this.fs;   // grid scrolls with the signal
        for (let s = 0; s <= this.seconds + 1; s++) {
          const x = Math.round((s - off) / this.seconds * w) + 0.5;
          if (x < 0 || x > w) continue;
          ctx.moveTo(x, 0); ctx.lineTo(x, h);
        }
        for (let l = 0; l < L; l++) {
          const y = Math.round(laneH * (l + 0.5)) + 0.5;
          ctx.moveTo(0, y); ctx.lineTo(w, y);
        }
        ctx.stroke();
      }

      const step = Math.max(1, Math.floor(this.n / (w / 1.25)));
      for (let l = 0; l < L; l++) {
        const ch = this.channels[l];
        const cy = laneH * (l + 0.5);
        const k = (laneH * 0.45) / this.scale * ch.gain;
        const color = col[ch.color] || ch.color;
        ctx.save();
        if (this.clip && L > 1) { ctx.beginPath(); ctx.rect(0, laneH * l, w, laneH); ctx.clip(); }
        ctx.beginPath();
        let lx = 0, ly = cy;
        for (let i = 0; i < this.n; i += step) {
          const v = ch.buf[(this.head + i) % this.n];
          lx = i / (this.n - 1) * w;
          ly = cy - v * k;
          if (i === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
        }
        const vEnd = ch.buf[(this.head + this.n - 1) % this.n];
        lx = w; ly = cy - vEnd * k; ctx.lineTo(lx, ly);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = color;
        if (this.glow) {
          ctx.globalAlpha = this.opacity * 0.16;
          ctx.lineWidth = this.lw * dpr * 4.5;
          ctx.stroke();
        }
        ctx.globalAlpha = this.opacity;
        ctx.lineWidth = this.lw * dpr;
        ctx.stroke();
        if (this.dot) {
          const dx = w - 4 * dpr;
          ctx.fillStyle = color;
          ctx.globalAlpha = this.opacity * 0.22;
          ctx.beginPath(); ctx.arc(dx, ly, 8 * dpr, 0, TAU); ctx.fill();
          ctx.globalAlpha = this.opacity;
          ctx.beginPath(); ctx.arc(dx, ly, 3 * dpr, 0, TAU); ctx.fill();
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      if (this.fade) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        const fw = w * 0.1;
        const gr = ctx.createLinearGradient(0, 0, fw, 0);
        gr.addColorStop(0, 'rgba(0,0,0,1)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, fw, h);
        ctx.restore();
      }

      if (this.showLabels) {
        ctx.font = `600 ${11 * dpr}px Inter, system-ui, sans-serif`;
        ctx.textBaseline = 'top';
        for (let l = 0; l < L; l++) {
          const ch = this.channels[l];
          if (!ch.label) continue;
          ctx.fillStyle = col.muted;
          ctx.fillText(ch.label, 10 * dpr, laneH * l + 8 * dpr);
        }
      }

      if (this.scaleBar) {
        const uv = niceStep(this.scale * 0.6);
        const len = uv * (laneH * 0.45) / this.scale;
        const x = w - 22 * dpr, y1 = h - 10 * dpr, y0 = y1 - len;
        ctx.strokeStyle = col.muted; ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1);
        ctx.moveTo(x - 4 * dpr, y0); ctx.lineTo(x + 4 * dpr, y0);
        ctx.moveTo(x - 4 * dpr, y1); ctx.lineTo(x + 4 * dpr, y1); ctx.stroke();
        ctx.fillStyle = col.muted;
        ctx.font = `500 ${10 * dpr}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(uv + ' µV', x - 8 * dpr, (y0 + y1) / 2);
        ctx.textAlign = 'left';
      }

      if (this.overlay) this.overlay(ctx, w, h, dpr);
    }
  }

  /* ---------- Spectrum: live amplitude spectrum colored by band ---------- */
  class Spectrum {
    constructor(canvas, o) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.get = o.getSamples;
      this.ghost = o.getGhost || null;
      this.fs = o.fs || EEG.FS;
      this.maxF = o.maxF || 50;
      this.onPowers = o.onPowers || null;
      this.sm = null; this.smG = null; this.norm = 1;
      this.markers = o.markers || [];
      this.win = o.window || null;          // () => window type
      this.overlay = o.overlay || null;     // (ctx, geom) => void
      Loop.add(canvas, dt => this.tick(dt));
    }
    smooth(arr, sp, bins, a) {
      for (let k = 1; k <= bins; k++) arr[k] += (Math.sqrt(sp.power[k]) - arr[k]) * a;
    }
    tick(dt) {
      const wt = this.win ? this.win() : 'hann';
      const sp = EEG.spectrum(this.get(), this.fs, wt);
      const bins = Math.min(sp.power.length - 1, Math.floor(this.maxF / sp.df));
      if (!this.sm || this.sm.length !== bins + 1) { this.sm = new Float32Array(bins + 1); this.smG = new Float32Array(bins + 1); }
      const a = Math.min(1, dt * 5);
      this.smooth(this.sm, sp, bins, a);
      let mx = 0;
      for (let k = 1; k <= bins; k++) mx = Math.max(mx, this.sm[k]);
      if (this.ghost) {
        this.smooth(this.smG, EEG.spectrum(this.ghost(), this.fs, wt), bins, a);
        for (let k = 1; k <= bins; k++) mx = Math.max(mx, this.smG[k]);
      }
      this.norm += (Math.max(mx, 1e-6) - this.norm) * Math.min(1, dt * 2.5);
      if (this.onPowers) this.onPowers(EEG.bandPowers(sp), dt);
      this.draw(bins, sp.df);
    }
    draw(bins, df) {
      const { w, h, dpr } = fitCanvas(this.canvas);
      const ctx = this.ctx, col = Theme.colors;
      ctx.clearRect(0, 0, w, h);
      const padB = 20 * dpr, top = 8 * dpr, H = h - padB - top;
      const fx = f => (f / this.maxF) * w;

      BANDS.forEach(b => {
        if (b.lo >= this.maxF) return;
        const x0 = fx(b.lo), x1 = fx(Math.min(b.hi, this.maxF));
        ctx.fillStyle = col[b.key];
        ctx.globalAlpha = 0.07;
        ctx.fillRect(x0, top, x1 - x0, H);
        ctx.globalAlpha = 0.9;
        ctx.font = `600 ${11 * dpr}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        if (x1 - x0 > 14 * dpr) ctx.fillText(b.symbol, (x0 + x1) / 2, top + 4 * dpr);
      });
      ctx.globalAlpha = 1;

      const bw = Math.max(1, (w / (this.maxF / df)) * 0.72);
      if (this.ghost) {
        ctx.strokeStyle = col.raw; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5 * dpr;
        ctx.setLineDash([4 * dpr, 3 * dpr]);
        ctx.beginPath();
        for (let k = 1; k <= bins; k++) {
          const x = fx(k * df), y = top + H - (this.smG[k] / this.norm) * H * 0.92;
          if (k === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      }
      for (let k = 1; k <= bins; k++) {
        const f = k * df;
        const b = BANDS.find(bb => f >= bb.lo && f < bb.hi) || BAND.gamma;
        const bh = (this.sm[k] / this.norm) * H * 0.92;
        ctx.fillStyle = col[b.key];
        ctx.fillRect(fx(f) - bw / 2, top + H - bh, bw, bh);
      }

      this.markers.forEach(m => {
        const x = fx(typeof m.f === 'function' ? m.f() : m.f);
        ctx.strokeStyle = col.muted; ctx.setLineDash([3 * dpr, 3 * dpr]); ctx.lineWidth = dpr;
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, top + H); ctx.stroke(); ctx.setLineDash([]);
      });

      ctx.strokeStyle = col.axis; ctx.lineWidth = dpr;
      ctx.beginPath(); ctx.moveTo(0, top + H + 0.5); ctx.lineTo(w, top + H + 0.5); ctx.stroke();
      ctx.fillStyle = col.muted;
      ctx.font = `500 ${10 * dpr}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';
      const stepF = this.maxF > 60 ? 20 : 10;
      for (let f = 0; f <= this.maxF; f += stepF) {
        ctx.textAlign = f === 0 ? 'left' : f === this.maxF ? 'right' : 'center';
        ctx.fillText(f + (f === this.maxF ? ' Hz' : ''), fx(f), top + H + 5 * dpr);
      }
      ctx.textAlign = 'left';
      if (this.overlay) this.overlay(ctx, { w, h, dpr, fx, top, H });
    }
  }

  /* ---------- band-power bars (DOM) ---------- */
  class BandBars {
    constructor(el) {
      this.el = el;
      el.classList.add('bandbars');
      el.innerHTML = BANDS.map(b => `
        <div class="bb-row" style="--c: var(--${b.key})">
          <span class="bb-name"><b>${b.symbol}</b> ${b.name}</span>
          <span class="bb-track"><span class="bb-fill"></span></span>
          <span class="bb-val">0%</span>
        </div>`).join('');
      this.fills = [...el.querySelectorAll('.bb-fill')];
      this.vals = [...el.querySelectorAll('.bb-val')];
      this.sm = EEG.zeroMix();
      this.acc = 0;
    }
    update(p, dt) {
      BANDS.forEach(b => { this.sm[b.key] += (p.rel[b.key] - this.sm[b.key]) * Math.min(1, dt * 3); });
      this.acc += dt;
      if (this.acc < 0.12) return;
      this.acc = 0;
      const mx = Math.max(...BANDS.map(b => this.sm[b.key]), 1e-6);
      BANDS.forEach((b, i) => {
        this.fills[i].style.width = (this.sm[b.key] / mx * 100).toFixed(1) + '%';
        this.vals[i].textContent = Math.round(this.sm[b.key] * 100) + '%';
      });
    }
  }

  window.VIZ = { Theme, Loop, Trace, Spectrum, BandBars, fitCanvas, niceStep };
})();
