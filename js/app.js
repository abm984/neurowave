/* NeuroWave — application wiring */
(function () {
  'use strict';
  const { BANDS, BAND, Source, Shared, Biquad, TAU, g, rand, gauss } = EEG;
  const { Theme, Loop, Trace, Spectrum, BandBars, fitCanvas } = VIZ;
  const C = window.CONTENT;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mixOf = (o = {}) => Object.assign(EEG.zeroMix(), o);
  const scaleMix = (m, k) => { const o = {}; for (const key in m) o[key] = m[key] * k; return o; };
  const ARROW = { up: '▲', down: '▼', mixed: '◆' };
  const stripTags = s => String(s).replace(/<[^>]+>/g, '');

  /* shared spectral-analysis settings (driven by the Fourier explorer) */
  const fourier = { len: 512, type: 'hann' };

  /* ---------- citations ---------- */
  function cite(ids) {
    const parts = (ids || []).filter(id => C.refs[id]).map(id => `<a href="#ref-${id}" data-ref="${id}">${C.refs[id].short}</a>`);
    return parts.length ? `<span class="cite">(${parts.join('; ')})</span>` : '';
  }
  const srcs = ids => (ids && ids.length ? `<p class="srcs"><span>Sources</span> ${cite(ids)}</p>` : '');

  function initCitations() {
    $$('.cite[data-refs]').forEach(el => { el.outerHTML = cite(el.dataset.refs.split(',')); });
    $('#refList').innerHTML = Object.entries(C.refs)
      .sort((a, b) => stripTags(a[1].apa).localeCompare(stripTags(b[1].apa)))
      .map(([id, r]) => `<li id="ref-${id}">${r.apa}${r.url ? ` <a href="${r.url}" target="_blank" rel="noopener">${r.url.replace('https://', '')}</a>` : ''}</li>`)
      .join('');

    const pop = $('#citePop');
    const close = () => { pop.hidden = true; };
    document.addEventListener('click', e => {
      const a = e.target.closest('.cite a[data-ref]');
      if (a) {
        e.preventDefault();
        const id = a.dataset.ref, r = C.refs[id];
        pop.innerHTML = `<p>${r.apa}</p><div class="cp-links">${r.url ? `<a href="${r.url}" target="_blank" rel="noopener">Open source ↗</a>` : ''}<a href="#ref-${id}" class="cp-all">All references ↓</a></div>`;
        pop.hidden = false;
        const rc = a.getBoundingClientRect(), pw = Math.min(400, innerWidth - 24);
        pop.style.width = pw + 'px';
        pop.style.left = Math.min(Math.max(12, rc.left - 20), innerWidth - pw - 12) + 'px';
        const ph = pop.offsetHeight;
        pop.style.top = (rc.bottom + 8 + ph > innerHeight - 12 ? Math.max(12, rc.top - ph - 8) : rc.bottom + 8) + 'px';
        return;
      }
      if (!e.target.closest('#citePop') || e.target.closest('.cp-all')) close();
    });
    addEventListener('scroll', close, { passive: true });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* =========================================================
     Chrome: theme, nav, progress, reveal, motion toggle
     ========================================================= */
  function initChrome() {
    const root = document.documentElement;
    Theme.read();

    $('#themeBtn').addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try { localStorage.setItem('nw-theme', next); } catch (e) { /* storage unavailable */ }
      Theme.read();
    });

    const motionBtn = $('#motionBtn');
    motionBtn.addEventListener('click', () => {
      Loop.paused = !Loop.paused;
      document.body.classList.toggle('paused', Loop.paused);
      $$('svg').forEach(s => { if (s.pauseAnimations) Loop.paused ? s.pauseAnimations() : s.unpauseAnimations(); });
      motionBtn.setAttribute('aria-pressed', String(Loop.paused));
      motionBtn.title = Loop.paused ? 'Resume animations' : 'Pause animations';
    });

    const nav = $('.nav');
    $('#menuBtn').addEventListener('click', () => nav.classList.toggle('open'));
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

    const bar = $('#progress');
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      nav.classList.toggle('scrolled', scrollY > 10);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const links = $$('.nav-links a');
    const secIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => secIO.observe(s));

    const revIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(el => revIO.observe(el));

    // count-up numbers
    const cntIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        cntIO.unobserve(e.target);
        const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), t0 = performance.now();
        const step = now => {
          const p = Math.min(1, (now - t0) / 1400), ease = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * ease).toFixed(dec);
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    });
    $$('[data-count]').forEach(el => cntIO.observe(el));
  }

  /* =========================================================
     Hero: 8-channel live EEG
     ========================================================= */
  function initHero() {
    const shared = new Shared({ blink: 0.25 });
    const defs = [
      ['Fp1', { delta: 0.4, theta: 0.35, alpha: 0.2, beta: 0.6, gamma: 0.3 }, 1],
      ['F3', { delta: 0.35, theta: 0.5, alpha: 0.3, beta: 0.5, gamma: 0.25 }, 0.45],
      ['C3', { delta: 0.3, theta: 0.35, alpha: 0.55, beta: 0.45, gamma: 0.2 }, 0.15],
      ['P3', { delta: 0.25, theta: 0.3, alpha: 0.75, beta: 0.35, gamma: 0.2 }, 0.05],
      ['O1', { delta: 0.25, theta: 0.25, alpha: 1.0, beta: 0.3, gamma: 0.15 }, 0],
      ['Fp2', { delta: 0.4, theta: 0.35, alpha: 0.2, beta: 0.6, gamma: 0.3 }, 1],
      ['C4', { delta: 0.3, theta: 0.35, alpha: 0.55, beta: 0.45, gamma: 0.2 }, 0.15],
      ['O2', { delta: 0.25, theta: 0.25, alpha: 1.0, beta: 0.3, gamma: 0.15 }, 0],
    ];
    const colors = ['delta', 'theta', 'alpha', 'beta', 'gamma', 'delta', 'theta', 'alpha'];
    const channels = defs.map(([label, mix, blinkGain], i) => {
      const s = new Source({ mix, noise: 0.18, shared: { gen: shared, gains: { blink: blinkGain } } });
      return { label, color: colors[i], next: () => s.next() };
    });
    new Trace($('#heroCanvas'), { channels, seconds: 6, scale: 70, lineWidth: 1.3, opacity: 0.85, grid: false });
  }

  /* =========================================================
     Basics: electrode mini-trace
     ========================================================= */
  function initBasics() {
    const s = new Source({ mix: { delta: 0.3, theta: 0.3, alpha: 0.8, beta: 0.3, gamma: 0.1 } });
    new Trace($('#basicsTrace'), { channels: [{ next: () => s.next(), color: 'accent' }], seconds: 3, scale: 70, scaleBar: true, labels: false });
  }

  /* =========================================================
     Brainwaves: band explorer + mixer
     ========================================================= */
  function initBands() {
    const chipsEl = $('#bandChips');
    chipsEl.innerHTML = BANDS.map(b => `
      <button class="band-chip" role="tab" data-band="${b.key}" style="--c: var(--${b.key})">
        <span class="bc-sym">${b.symbol}</span>
        <span class="bc-txt"><b>${b.name}</b><small>${C.bands[b.key].range}</small></span>
      </button>`).join('');

    const iso = new Source({ mix: { alpha: 1 }, morph: 0.35, noise: 0 });
    const isoTrace = new Trace($('#bandTrace'), {
      channels: [{ next: () => iso.next(), color: 'alpha' }], seconds: 3, scale: 45, scaleBar: true, labels: false,
    });
    const info = $('#bandInfo');

    function select(key) {
      const b = BAND[key], d = C.bands[key];
      $$('.band-chip', chipsEl).forEach(c => {
        const on = c.dataset.band === key;
        c.classList.toggle('active', on);
        c.setAttribute('aria-selected', String(on));
      });
      iso.setTarget(mixOf({ [key]: 1 }));
      isoTrace.channels[0].color = key;
      isoTrace.targetScale = b.amp * 1.25;
      $('#bandStageLabel').innerHTML = `<b style="color:var(--${key})">${b.symbol} ${b.name}</b> · isolated · ${d.range}`;
      info.style.setProperty('--c', `var(--${key})`);
      info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
      info.innerHTML = `
        <div class="bi-head">
          <span class="bi-sym">${b.symbol}</span>
          <div><h3>${b.name} waves</h3><p>${d.headline}</p></div>
        </div>
        <div class="bi-stats">
          <div><small>Frequency</small><b>${d.range}</b></div>
          <div><small>One cycle lasts</small><b>${d.period}</b></div>
          <div><small>Typical amplitude</small><b>${d.amp}</b></div>
        </div>
        <p class="bi-hz"><b>Hz = cycles per second</b>, so frequency already <i>is</i> the number of cycles each second. The period is its inverse: a 10 Hz wave repeats every 1/10 s = 100 ms.</p>
        <div class="bi-cols">
          <div><h4>Dominant during</h4><ul>${d.dominant.map(x => `<li>${x}</li>`).join('')}</ul></div>
          <div><h4>Linked to</h4><ul>${d.linked.map(x => `<li>${x}</li>`).join('')}</ul></div>
        </div>
        <div class="bi-cols">
          <div class="bi-note"><h4>▲ When it is high</h4><p>${d.high}</p></div>
          <div class="bi-note"><h4>▼ When it is low</h4><p>${d.low}</p></div>
        </div>
        <div class="bi-fact"><span>Did you know?</span> ${d.fact}</div>
        ${srcs(d.refs)}`;
    }
    chipsEl.addEventListener('click', e => { const c = e.target.closest('.band-chip'); if (c) select(c.dataset.band); });
    select('alpha');

    $('#bandHistory').innerHTML = C.bandHistory.map(h => `<li><span class="tl-year">${h.year}</span><p>${h.text} ${cite(h.refs)}</p></li>`).join('');

    /* --- mixer --- */
    const mixSrc = new Source({ mix: { delta: 0.2, theta: 0.25, alpha: 0.9, beta: 0.25, gamma: 0.1 }, morph: 0.35 });
    const mixTrace = new Trace($('#mixTrace'), {
      channels: [{ next: () => mixSrc.next(), color: 'accent', label: 'Composite EEG' }], seconds: 4, scale: 75, scaleBar: true,
      overlay: (ctx, w, h, dpr) => {
        const col = Theme.colors, n = mixTrace.n, len = Math.min(fourier.len, n);
        const x0 = w * (1 - len / n), win = EEG.windowArray(fourier.type, len), strips = 64;
        ctx.fillStyle = col.accent;
        for (let s = 0; s < strips; s++) {
          const wv = win[Math.min(len - 1, Math.round((s + 0.5) / strips * (len - 1)))];
          ctx.globalAlpha = 0.03 + 0.13 * wv;
          ctx.fillRect(x0 + s / strips * (w - x0), 0, (w - x0) / strips + 1, h);
        }
        ctx.globalAlpha = 0.8; ctx.strokeStyle = col.accent; ctx.lineWidth = 1.2 * dpr; ctx.setLineDash([4 * dpr, 4 * dpr]);
        ctx.beginPath(); ctx.moveTo(x0 + 1, 0); ctx.lineTo(x0 + 1, h); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.font = `600 ${10 * dpr}px Inter, sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillStyle = col.accent;
        ctx.fillText(`spectrum window · last ${len / EEG.FS} s · ${EEG.WINDOWS[fourier.type].name}`, w - 10 * dpr, 8 * dpr);
        ctx.textAlign = 'left';
      },
    });
    const bars = new BandBars($('#mixBars'));
    const ratios = initRatios();
    new Spectrum($('#mixSpectrum'), {
      getSamples: () => mixTrace.latest(0, fourier.len), window: () => fourier.type, maxF: 50,
      onPowers: (p, dt) => { bars.update(p, dt); ratios(p, dt); },
    });
    initFourier(mixTrace);
    initFooof();

    const sliders = $('#mixSliders');
    sliders.innerHTML = BANDS.map(b => `
      <label class="slider" style="--c: var(--${b.key})">
        <span class="sl-name"><b>${b.symbol}</b> ${b.name}</span>
        <input type="range" min="0" max="100" value="0" data-band="${b.key}" aria-label="${b.name} strength">
        <output>0</output>
      </label>`).join('');
    const inputs = $$('input', sliders);
    const paint = inp => {
      inp.nextElementSibling.textContent = inp.value;
      inp.style.setProperty('--p', inp.value + '%');
    };
    function apply() {
      const m = {};
      inputs.forEach(inp => { m[inp.dataset.band] = inp.value / 100; paint(inp); });
      mixSrc.setTarget(m);
    }
    function setMix(m) { inputs.forEach(inp => { inp.value = m[inp.dataset.band]; }); apply(); }
    sliders.addEventListener('input', apply);

    const presets = $('#mixPresets');
    presets.innerHTML = C.mixPresets.map((p, i) => `<button class="pill" data-i="${i}">${p.name}</button>`).join('');
    presets.addEventListener('click', e => {
      const b = e.target.closest('.pill');
      if (!b) return;
      $$('.pill', presets).forEach(x => x.classList.toggle('active', x === b));
      setMix(C.mixPresets[b.dataset.i].mix);
    });
    setMix(C.mixPresets[0].mix);
    presets.firstElementChild.classList.add('active');
  }

  /* ---------- live band ratios ---------- */
  function initRatios() {
    const TAG = { clinical: 'Clinical research', research: 'Research', contested: 'Contested' };
    const el = $('#ratioList');
    el.innerHTML = C.ratios.map(r => `
      <div class="ratio">
        <div class="ra-top"><b>${r.name}</b><code>${r.formula}</code><span class="tag tag-${r.tag}">${TAG[r.tag]}</span></div>
        <div class="ra-val"><span class="ra-num">–</span><span class="ra-track" title="log scale: left = bottom bands dominate, middle = equal, right = top bands dominate"><i></i></span></div>
        <p><b>Higher →</b> ${r.up}.</p>
        <p class="ra-use">${r.use} ${cite(r.refs)}</p>
      </div>`).join('');
    const nums = $$('.ra-num', el), dots = $$('.ra-track i', el);
    const sm = EEG.zeroMix();
    let acc = 0;
    return (p, dt) => {
      BANDS.forEach(b => { sm[b.key] += (p.abs[b.key] - sm[b.key]) * Math.min(1, dt * 2); });
      acc += dt;
      if (acc < 0.25) return;
      acc = 0;
      C.ratios.forEach((r, i) => {
        const num = r.num.reduce((s, k) => s + sm[k], 0), den = r.den.reduce((s, k) => s + sm[k], 0);
        const v = den > 1e-9 ? num / den : NaN;
        nums[i].textContent = isFinite(v) ? (v >= 10 ? v.toFixed(0) : v.toFixed(2)) : '–';
        const pos = isFinite(v) ? Math.max(0, Math.min(1, (Math.log10(Math.max(v, 1e-3)) + 1.5) / 3)) : 0.5;
        dots[i].style.left = (pos * 100).toFixed(1) + '%';
      });
    };
  }

  /* ---------- Fourier / window explorer ---------- */
  function initFourier(mixTrace) {
    const FS = EEG.FS, W = EEG.WINDOWS;
    const LENS = [[128, '0.5 s'], [256, '1 s'], [512, '2 s'], [1024, '4 s']];
    const TYPE_TIP = {
      rect: 'No taper: the sharpest peaks, but the hard edges <b>leak</b> power across the whole spectrum. Look at the raised floor.',
      hann: 'The everyday default in EEG analysis: a good balance between sharp peaks and low leakage.',
      hamming: 'Lower first side-lobe than Hann, but the leakage further away fades more slowly.',
      blackman: 'Lowest leakage, but the widest peaks, so close frequencies blur together.',
    };
    const LEN_TIP = {
      128: 'Short windows follow fast changes, but they cannot separate frequencies closer than 2 Hz.',
      256: 'One second gives 1 Hz steps: enough to tell bands apart, not enough to pin down a peak.',
      512: 'Two seconds (0.5 Hz steps) is a common choice for resting EEG.',
      1024: 'Long windows resolve fine detail (0.25 Hz), but they smear anything that changes over time.',
    };
    const lensEl = $('#winLens'), typesEl = $('#winTypes'), read = $('#winRead');
    lensEl.innerHTML = LENS.map(([n, l]) => `<button class="pill" data-n="${n}">${l}</button>`).join('');
    typesEl.innerHTML = Object.entries(W).map(([k, w]) => `<button class="pill" data-t="${k}">${w.name}</button>`).join('');
    function sync() {
      $$('.pill', lensEl).forEach(b => b.classList.toggle('active', +b.dataset.n === fourier.len));
      $$('.pill', typesEl).forEach(b => b.classList.toggle('active', b.dataset.t === fourier.type));
      const T = fourier.len / FS;
      read.innerHTML = `
        <div><small>Frequency resolution</small><b>Δf = 1 / ${T} s = ${(1 / T).toFixed(2)} Hz</b><p>${LEN_TIP[fourier.len]}</p></div>
        <div><small>Leakage (highest side-lobe)</small><b>${W[fourier.type].sidelobe} dB · ${W[fourier.type].name}</b><p>${TYPE_TIP[fourier.type]}</p></div>
        <div><small>In real studies</small><b>Average many windows</b><p>One window gives a noisy estimate. Welch's method averages overlapping windows for a stable spectrum. ${cite(['welch1967'])}</p></div>`;
    }
    lensEl.addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; stopSweep(); fourier.len = +b.dataset.n; sync(); });
    typesEl.addEventListener('click', e => { const b = e.target.closest('.pill'); if (!b) return; stopSweep(); fourier.type = b.dataset.t; sync(); });

    // sweep through settings
    const SEQ = [[512, 'rect'], [512, 'hann'], [512, 'hamming'], [512, 'blackman'], [128, 'hann'], [256, 'hann'], [1024, 'hann']];
    const sweepBtn = $('#winSweep');
    let sweeping = false, st = 0, si = 0;
    function stopSweep() { sweeping = false; sweepBtn.textContent = '▶ Cycle through settings'; sweepBtn.setAttribute('aria-pressed', 'false'); }
    sweepBtn.addEventListener('click', () => {
      if (sweeping) return stopSweep();
      sweeping = true; st = 0; si = 0;
      sweepBtn.textContent = '■ Stop'; sweepBtn.setAttribute('aria-pressed', 'true');
      [fourier.len, fourier.type] = SEQ[0]; sync();
    });

    // windowed segment
    const seg = $('#winSeg'), sctx = seg.getContext('2d');
    let segMax = 60;
    Loop.add(seg, dt => {
      if (sweeping) {
        st += dt;
        if (st > 3.5) { st = 0; si = (si + 1) % SEQ.length; [fourier.len, fourier.type] = SEQ[si]; sync(); }
      }
      const { w, h, dpr } = fitCanvas(seg), col = Theme.colors;
      const len = fourier.len, x = mixTrace.latest(0, len), win = EEG.windowArray(fourier.type, len);
      let mean = 0, mx = 1;
      for (let i = 0; i < len; i++) mean += x[i];
      mean /= len;
      for (let i = 0; i < len; i++) mx = Math.max(mx, Math.abs(x[i] - mean));
      segMax += (mx - segMax) * Math.min(1, dt * 3);
      sctx.clearRect(0, 0, w, h);
      const padB = 20 * dpr, top = 8 * dpr, H = h - padB - top, cy = top + H / 2, k = (H / 2) * 0.92 / segMax;
      const px = i => i / (len - 1) * w, step = Math.max(1, Math.floor(len / w * 1.5));
      sctx.strokeStyle = col.axis; sctx.lineWidth = dpr;
      sctx.beginPath(); sctx.moveTo(0, cy); sctx.lineTo(w, cy); sctx.stroke();
      // window envelope
      sctx.setLineDash([4 * dpr, 4 * dpr]); sctx.strokeStyle = col.muted; sctx.lineWidth = 1.2 * dpr;
      [1, -1].forEach(sg => { sctx.beginPath(); for (let i = 0; i < len; i += step) { const yy = cy - sg * win[i] * segMax * k; i ? sctx.lineTo(px(i), yy) : sctx.moveTo(px(i), yy); } sctx.stroke(); });
      sctx.setLineDash([]);
      // raw (faint) and tapered
      const path = f => { sctx.beginPath(); for (let i = 0; i < len; i += step) { const yy = cy - f(i) * k; i ? sctx.lineTo(px(i), yy) : sctx.moveTo(px(i), yy); } };
      sctx.strokeStyle = col.muted; sctx.globalAlpha = 0.35; sctx.lineWidth = dpr; path(i => x[i] - mean); sctx.stroke();
      sctx.globalAlpha = 1; sctx.strokeStyle = col.accent; sctx.lineWidth = 1.6 * dpr; path(i => (x[i] - mean) * win[i]); sctx.stroke();
      sctx.fillStyle = col.muted; sctx.font = `500 ${10 * dpr}px "JetBrains Mono", monospace`; sctx.textBaseline = 'top';
      sctx.textAlign = 'left'; sctx.fillText('0 s', 0, top + H + 5 * dpr);
      sctx.textAlign = 'right'; sctx.fillText(`${len / FS} s · ${len} samples`, w, top + H + 5 * dpr);
      sctx.textAlign = 'left';
    });

    // dB spectrum
    const spc = $('#winSpec'), pctx = spc.getContext('2d');
    let sm = null, smLen = 0, topDb = 0;
    const MAXF = 50, RANGE = 60;
    Loop.add(spc, dt => {
      const sp = EEG.spectrum(mixTrace.latest(0, fourier.len), FS, fourier.type);
      const bins = Math.floor(MAXF / sp.df);
      if (!sm || smLen !== bins) { sm = new Float32Array(bins + 1); smLen = bins; for (let k = 0; k <= bins; k++) sm[k] = 10 * Math.log10(sp.power[k] + 1e-9); }
      let mx = -Infinity;
      for (let k = 0; k <= bins; k++) { const db = 10 * Math.log10(sp.power[k] + 1e-9); sm[k] += (db - sm[k]) * Math.min(1, dt * 4); if (k > 0) mx = Math.max(mx, sm[k]); }
      topDb += (mx + 3 - topDb) * Math.min(1, dt * 2);
      const { w, h, dpr } = fitCanvas(spc), col = Theme.colors;
      pctx.clearRect(0, 0, w, h);
      const padB = 20 * dpr, padL = 34 * dpr, top = 8 * dpr, H = h - padB - top, Wd = w - padL;
      const fx = f => padL + f / MAXF * Wd, fy = db => top + Math.max(0, Math.min(1, (topDb - db) / RANGE)) * H;
      BANDS.forEach(b => { if (b.lo >= MAXF) return; pctx.fillStyle = col[b.key]; pctx.globalAlpha = 0.07; pctx.fillRect(fx(b.lo), top, fx(Math.min(b.hi, MAXF)) - fx(b.lo), H); });
      pctx.globalAlpha = 1;
      pctx.strokeStyle = col.grid; pctx.lineWidth = dpr; pctx.fillStyle = col.muted;
      pctx.font = `500 ${9.5 * dpr}px "JetBrains Mono", monospace`; pctx.textAlign = 'right'; pctx.textBaseline = 'middle';
      for (let d = 0; d <= RANGE; d += 20) { const yy = top + d / RANGE * H; pctx.beginPath(); pctx.moveTo(padL, yy); pctx.lineTo(w, yy); pctx.stroke(); pctx.fillText(d ? `−${d} dB` : '0 dB', padL - 4 * dpr, yy); }
      pctx.beginPath();
      for (let k = 1; k <= bins; k++) { const xx = fx(k * sp.df), yy = fy(sm[k]); k === 1 ? pctx.moveTo(xx, yy) : pctx.lineTo(xx, yy); }
      pctx.strokeStyle = col.accent; pctx.lineWidth = 1.8 * dpr; pctx.stroke();
      if (bins <= 60) {
        pctx.fillStyle = col.accent;
        for (let k = 1; k <= bins; k++) { pctx.beginPath(); pctx.arc(fx(k * sp.df), fy(sm[k]), 2.4 * dpr, 0, TAU); pctx.fill(); }
      }
      pctx.fillStyle = col.muted; pctx.textBaseline = 'top';
      for (let f = 0; f <= MAXF; f += 10) { pctx.textAlign = f === 0 ? 'left' : f === MAXF ? 'right' : 'center'; pctx.fillText(f + (f === MAXF ? ' Hz' : ''), fx(f), top + H + 5 * dpr); }
      pctx.textAlign = 'right'; pctx.font = `600 ${10 * dpr}px Inter, sans-serif`;
      pctx.fillText(`${bins} frequency bins · one dot = Δf`, w - 4 * dpr, top + 2 * dpr);
      pctx.textAlign = 'left';
    });
    sync();
  }

  /* ---------- periodic vs aperiodic explorer ---------- */
  function initFooof() {
    const DEF = [
      ['chi', 'Aperiodic exponent χ', 0.5, 3, 0.05, 'accent'],
      ['alphaH', 'Alpha peak height', 0, 1.2, 0.05, 'alpha'],
      ['alphaF', 'Alpha peak frequency', 7, 13, 0.1, 'alpha'],
      ['thetaH', 'Theta peak height', 0, 1, 0.05, 'theta'],
      ['betaH', 'Beta peak height', 0, 0.8, 0.05, 'beta'],
    ];
    const tgt = Object.assign({}, C.fooofScenarios[0].p), cur = Object.assign({}, tgt);
    const box = $('#fooofSliders');
    box.innerHTML = DEF.map(([k, n, mn, mx, st, c]) => `
      <label class="slider" style="--c: var(--${c})">
        <span class="sl-name">${n}</span>
        <input type="range" min="${mn}" max="${mx}" step="${st}" data-k="${k}" aria-label="${n}">
        <output></output>
      </label>`).join('');
    const inputs = $$('input', box);
    const paint = () => inputs.forEach(inp => {
      const d = DEF.find(x => x[0] === inp.dataset.k);
      inp.value = tgt[inp.dataset.k];
      inp.style.setProperty('--p', ((tgt[inp.dataset.k] - d[2]) / (d[3] - d[2]) * 100) + '%');
      inp.nextElementSibling.textContent = (+tgt[inp.dataset.k]).toFixed(inp.dataset.k === 'alphaF' ? 1 : 2) + (inp.dataset.k === 'alphaF' ? ' Hz' : '');
    });
    box.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; tgt[k] = +e.target.value; $$('.pill', presets).forEach(p => p.classList.remove('active')); paint(); });
    const presets = $('#fooofPresets');
    presets.innerHTML = C.fooofScenarios.map((s, i) => `<button class="pill ${i ? '' : 'active'}" data-i="${i}">${s.name}</button>`).join('');
    presets.addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      $$('.pill', presets).forEach(p => p.classList.toggle('active', p === b));
      Object.assign(tgt, C.fooofScenarios[b.dataset.i].p); paint();
    });
    paint();
    const logBox = $('#fooofLog');

    const ap = (p, f) => 1.2 - p.chi * Math.log10(f);
    const per = (p, f) => p.thetaH * g(f, 6, 1.0) + p.alphaH * g(f, p.alphaF, 1.1) + p.betaH * g(f, 20, 3);
    function bandsOf(p) {
      const out = { theta: 0, alpha: 0, beta: 0, total: 0 };
      for (let f = 1; f <= 40; f += 0.1) {
        const P = Math.pow(10, ap(p, f) + per(p, f)) * 0.1;
        out.total += P;
        if (f >= 4 && f < 8) out.theta += P; else if (f >= 8 && f < 13) out.alpha += P; else if (f >= 13 && f < 30) out.beta += P;
      }
      return out;
    }
    const ref = bandsOf(C.fooofScenarios[0].p), refTbr = ref.theta / ref.beta;
    const read = $('#fooofRead');
    let acc = 1;

    const cv = $('#fooofCanvas'), ctx = cv.getContext('2d');
    Loop.add(cv, dt => {
      for (const k in tgt) cur[k] += (tgt[k] - cur[k]) * Math.min(1, dt * 6);
      const { w, h, dpr } = fitCanvas(cv), col = Theme.colors, loglog = logBox.checked;
      ctx.clearRect(0, 0, w, h);
      const padB = 20 * dpr, padL = 8 * dpr, top = 10 * dpr, H = h - padB - top, Wd = w - padL * 2;
      const F0 = 1, F1 = 40, YMIN = -3.9, YMAX = 2.6;
      const fx = f => padL + (loglog ? Math.log10(f / F0) / Math.log10(F1 / F0) : (f - F0) / (F1 - F0)) * Wd;
      const fy = v => top + (YMAX - v) / (YMAX - YMIN) * H;
      BANDS.forEach(b => {
        if (b.lo >= F1) return;
        const x0 = fx(Math.max(F0, b.lo)), x1 = fx(Math.min(F1, b.hi));
        ctx.fillStyle = col[b.key]; ctx.globalAlpha = 0.07; ctx.fillRect(x0, top, x1 - x0, H);
        ctx.globalAlpha = 0.9; ctx.font = `600 ${11 * dpr}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        if (x1 - x0 > 14 * dpr) ctx.fillText(b.symbol, (x0 + x1) / 2, top + 2 * dpr);
      });
      ctx.globalAlpha = 1;
      const fs = []; for (let f = F0; f <= F1 + 1e-9; f = loglog ? f * 1.015 : f + 0.1) fs.push(f);
      // periodic fill
      ctx.beginPath();
      fs.forEach((f, i) => { const yy = fy(ap(cur, f) + per(cur, f)); i ? ctx.lineTo(fx(f), yy) : ctx.moveTo(fx(f), yy); });
      for (let i = fs.length - 1; i >= 0; i--) ctx.lineTo(fx(fs[i]), fy(ap(cur, fs[i])));
      ctx.closePath(); ctx.fillStyle = col.alpha; ctx.globalAlpha = 0.28; ctx.fill(); ctx.globalAlpha = 1;
      // aperiodic
      ctx.setLineDash([6 * dpr, 4 * dpr]); ctx.strokeStyle = col.text; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); fs.forEach((f, i) => { const yy = fy(ap(cur, f)); i ? ctx.lineTo(fx(f), yy) : ctx.moveTo(fx(f), yy); }); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      // full
      ctx.strokeStyle = col.accent; ctx.lineWidth = 2.4 * dpr;
      ctx.beginPath(); fs.forEach((f, i) => { const yy = fy(ap(cur, f) + per(cur, f)); i ? ctx.lineTo(fx(f), yy) : ctx.moveTo(fx(f), yy); }); ctx.stroke();
      ctx.fillStyle = col.muted; ctx.font = `500 ${10 * dpr}px "JetBrains Mono", monospace`; ctx.textBaseline = 'top';
      (loglog ? [1, 2, 5, 10, 20, 40] : [1, 10, 20, 30, 40]).forEach(f => { ctx.textAlign = f === F0 ? 'left' : f === F1 ? 'right' : 'center'; ctx.fillText(f + (f === F1 ? ' Hz' : ''), fx(f), top + H + 5 * dpr); });
      ctx.textAlign = 'right'; ctx.font = `600 ${10 * dpr}px Inter, sans-serif`; ctx.fillStyle = col.muted;
      ctx.fillText(loglog ? 'log power vs log frequency' : 'log power vs frequency', w - 6 * dpr, top + 2 * dpr);
      ctx.textAlign = 'left';

      acc += dt;
      if (acc > 0.2) {
        acc = 0;
        const b = bandsOf(cur), tbr = b.theta / b.beta, d = (tbr / refTbr - 1) * 100;
        read.innerHTML = `
          <div><small>Exponent χ</small><b>${cur.chi.toFixed(2)}</b><p>${cur.chi < 1.2 ? 'flatter: relatively more excitation' : cur.chi > 2 ? 'steeper: relatively more inhibition' : 'typical adult range'}</p></div>
          <div><small>θ / β ratio</small><b>${tbr.toFixed(2)}</b><p>${Math.abs(d) < 3 ? 'same as "Young adult"' : `${d > 0 ? '+' : ''}${d.toFixed(0)}% vs "Young adult"`}</p></div>
          <div><small>Relative alpha</small><b>${(b.alpha / b.total * 100).toFixed(0)}%</b><p>of 1–40 Hz power</p></div>`;
      }
    });
  }

  /* =========================================================
     Scalp map: 10–20 system + animated topomap
     ========================================================= */
  function initScalp() {
    const E = C.electrodes;
    const svg = $('#scalpSvg'), cvs = $('#topoCanvas');
    let cond = 'closed', band = 'alpha', sel = 'O1';

    const model = (e, ck) => { const v = Object.assign({}, C.regionBase[e.region]); C.conditions[ck].apply(e, v); return v; };
    const vmax = {};
    BANDS.forEach(b => {
      vmax[b.key] = Math.max(...Object.keys(C.conditions).flatMap(ck => E.map(e => model(e, ck)[b.key])));
    });

    // SVG
    const NS = 'http://www.w3.org/2000/svg';
    svg.innerHTML = `
      <path class="head-nose" d="M -13 -98 L 0 -114 L 13 -98" />
      <ellipse class="head-ear" cx="-104" cy="0" rx="7" ry="20" />
      <ellipse class="head-ear" cx="104" cy="0" rx="7" ry="20" />
      <circle class="head-outline" cx="0" cy="0" r="100" />
      <line class="head-guide" x1="0" y1="-100" x2="0" y2="100" />
      <line class="head-guide" x1="-100" y1="0" x2="100" y2="0" />
      <circle class="head-guide" cx="0" cy="0" r="80" />
      <circle class="head-guide" cx="0" cy="0" r="40" />
      <text class="head-lbl" x="0" y="-118">nose</text>`;
    E.forEach(e => {
      const gEl = document.createElementNS(NS, 'g');
      gEl.setAttribute('class', 'electrode');
      gEl.setAttribute('transform', `translate(${e.x} ${e.y})`);
      gEl.setAttribute('tabindex', '0');
      gEl.setAttribute('role', 'button');
      gEl.setAttribute('aria-label', `Electrode ${e.id}`);
      gEl.dataset.id = e.id;
      gEl.innerHTML = `<circle class="el-ring" r="12"/><circle class="el-dot" r="8.5"/><text class="el-txt" y="3">${e.id}</text>`;
      svg.appendChild(gEl);
    });

    // topomap rendering
    const N = 72, off = document.createElement('canvas');
    off.width = off.height = N;
    const octx = off.getContext('2d'), img = octx.createImageData(N, N);
    const stops = [[20, 33, 92], [32, 110, 190], [0, 190, 170], [255, 205, 95], [240, 70, 110]];
    const cmap = t => {
      t = Math.max(0, Math.min(0.9999, t)) * (stops.length - 1);
      const i = Math.floor(t), f = t - i, a = stops[i], b = stops[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    };
    const cur = {}; let tgt = {};
    const computeTargets = () => { tgt = {}; E.forEach(e => { tgt[e.id] = model(e, cond)[band] / vmax[band]; }); };
    computeTargets();
    E.forEach(e => { cur[e.id] = tgt[e.id]; });
    let dirty = true, lastW = 0, lastH = 0;

    function renderTopo() {
      const d = img.data;
      for (let j = 0; j < N; j++) {
        for (let i = 0; i < N; i++) {
          const x = -120 + (i + 0.5) / N * 240, y = -125 + (j + 0.5) / N * 250, idx = (j * N + i) * 4;
          if (x * x + y * y > 104 * 104) { d[idx + 3] = 0; continue; }
          let num = 0, den = 0;
          for (let k = 0; k < E.length; k++) {
            const e = E[k], dx = x - e.x, dy = y - e.y, d2 = dx * dx + dy * dy + 30;
            const w = 1 / (d2 * d2);
            num += w * cur[e.id]; den += w;
          }
          const [r, gg, b] = cmap(num / den);
          d[idx] = r; d[idx + 1] = gg; d[idx + 2] = b; d[idx + 3] = 220;
        }
      }
      octx.putImageData(img, 0, 0);
    }
    function drawTopo() {
      const { w, h } = fitCanvas(cvs);
      const ctx = cvs.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, (w / 240) * 100, 0, TAU);
      ctx.clip();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(off, 0, 0, w, h);
      ctx.restore();
    }
    Theme.onChange(() => { dirty = true; });
    Loop.add(cvs, dt => {
      let moving = false;
      E.forEach(e => {
        const d = tgt[e.id] - cur[e.id];
        if (Math.abs(d) > 0.002) { cur[e.id] += d * Math.min(1, dt * 4); moving = true; }
      });
      const r = cvs.getBoundingClientRect();
      if (r.width !== lastW || r.height !== lastH) { lastW = r.width; lastH = r.height; dirty = true; }
      if (moving || dirty) { renderTopo(); drawTopo(); dirty = false; }
    });

    // live trace for selected electrode
    const src = new Source({ morph: 0.6, noise: 0.15 });
    const tr = new Trace($('#elecTrace'), { channels: [{ next: () => src.next(), color: 'accent', label: '' }], seconds: 4, scale: 70, scaleBar: true });

    function updateSource() {
      const e = E.find(x => x.id === sel);
      src.setTarget(scaleMix(model(e, cond), 1.25));
      src.events = (e.region === 'prefrontal' && cond !== 'closed') ? { blink: 0.3 } : (e.region === 'frontal' && cond !== 'closed') ? { blink: 0.1 } : {};
      src.eventGain = { blink: e.region === 'prefrontal' ? 1 : 0.4 };
      tr.channels[0].label = `${sel} · ${C.conditions[cond].label}`;
    }
    function renderInfo() {
      const e = E.find(x => x.id === sel), R = C.regions[e.region];
      const letter = e.id.startsWith('Fp') ? 'Fp' : e.id[0];
      const tail = e.id.slice(letter.length);
      const side = tail === 'z' ? 'midline (z = zero)' : (+tail % 2 ? 'left hemisphere (odd number)' : 'right hemisphere (even number)');
      const v = model(e, cond);
      const top = BANDS.slice().sort((a, b) => v[b.key] / vmax[b.key] - v[a.key] / vmax[a.key])[0];
      const box = $('#elecInfo');
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
      box.innerHTML = `
        <div class="ei-head"><span class="ei-id">${e.id}</span>
          <div><h3>${R.name} electrode</h3><p>${R.lobe}</p></div></div>
        <p class="ei-name"><b>${letter}</b> = ${C.letters[letter]} · <b>${tail}</b> = ${side}</p>
        <dl>
          <dt>Brain function underneath</dt><dd>${R.fn}</dd>
          <dt>What EEG shows here</dt><dd>${R.see}</dd>
          <dt>Right now (${C.conditions[cond].label.toLowerCase()})</dt>
          <dd>Strongest relative band: <b style="color:var(--${top.key})">${top.symbol} ${top.name}</b></dd>
        </dl>`;
    }
    function selectElectrode(id) {
      sel = id;
      $$('.electrode', svg).forEach(n => n.classList.toggle('active', n.dataset.id === id));
      updateSource(); renderInfo();
    }
    svg.addEventListener('click', e => { const n = e.target.closest('.electrode'); if (n) selectElectrode(n.dataset.id); });
    svg.addEventListener('keydown', e => {
      const n = e.target.closest('.electrode');
      if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectElectrode(n.dataset.id); }
    });

    const condEl = $('#condBtns');
    condEl.innerHTML = Object.entries(C.conditions).map(([k, c]) => `<button class="pill" data-c="${k}">${c.label}</button>`).join('');
    condEl.addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      cond = b.dataset.c;
      $$('.pill', condEl).forEach(x => x.classList.toggle('active', x === b));
      $('#condDesc').textContent = C.conditions[cond].desc;
      computeTargets(); updateSource(); renderInfo();
    });

    const bandEl = $('#topoBands');
    bandEl.innerHTML = BANDS.map(b => `<button class="pill dot" style="--c: var(--${b.key})" data-b="${b.key}">${b.symbol} ${b.name}</button>`).join('');
    bandEl.addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      band = b.dataset.b;
      $$('.pill', bandEl).forEach(x => x.classList.toggle('active', x === b));
      $('#topoLegendLabel').textContent = `${BAND[band].name} power`;
      computeTargets();
    });

    condEl.querySelector('[data-c="closed"]').classList.add('active');
    bandEl.querySelector('[data-b="alpha"]').classList.add('active');
    $('#condDesc').textContent = C.conditions[cond].desc;
    selectElectrode(sel);
  }

  /* =========================================================
     Brain states simulator
     ========================================================= */
  let setStateExternal = null;
  function initStates() {
    const shared = new Shared({});
    let current = null;
    const chans = C.stateChannels.map(ch => {
      const s = new Source({ morph: 1.2, noise: 0.15, shared: { gen: shared, gains: ch.gains } });
      return { def: ch, src: s };
    });
    const trace = new Trace($('#stateTrace'), {
      channels: chans.map((c, i) => ({ label: c.def.id, color: ['theta', 'accent', 'alpha', 'beta'][i], next: () => c.src.next() })),
      seconds: 6, scale: 70, scaleBar: true,
    });
    const bars = new BandBars($('#stateBars'));
    new Spectrum($('#stateSpectrum'), { getSamples: () => trace.latest(1, 512), maxF: 40, onPowers: (p, dt) => bars.update(p, dt) });

    function apply(st) {
      current = st;
      shared.events = st.events || {};
      chans.forEach(c => {
        const m = {};
        BANDS.forEach(b => {
          const base = st.mix[b.key] || 0;
          const mod = c.def.mod[b.key] != null ? c.def.mod[b.key] : 1;
          const smod = st.chMod && st.chMod[c.def.id] && st.chMod[c.def.id][b.key] != null ? st.chMod[c.def.id][b.key] : 1;
          m[b.key] = base * mod * smod;
        });
        c.src.setTarget(m);
        c.src.noise = st.noise != null ? st.noise : 0.15;
        if (st.peaks && st.peaks.alpha) c.src.setPeak('alpha', st.peaks.alpha); else c.src.resetPeak('alpha');
      });
      trace.targetScale = (st.mix.delta || 0) > 1 || st.id === 'absence' ? 110 : 70;
      $$('.state-chip').forEach(b => b.classList.toggle('active', b.dataset.id === st.id));
      const box = $('#stateInfo');
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
      box.innerHTML = `
        <span class="si-group">${st.group}</span>
        <h3>${st.name}</h3>
        <p class="si-hall"><span>EEG hallmark</span>${st.hallmark}</p>
        <p>${st.desc}</p>
        ${st.brain ? `<h4>What is happening in the brain</h4><ul>${st.brain.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
        ${srcs(st.refs)}`;
    }

    // inject graphoelements
    const evEl = $('#eventBtns');
    evEl.innerHTML = C.graphoelements.map(e => `<button class="pill" data-ev="${e.id}">⚡ ${e.name}</button>`).join('');
    evEl.addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      const ge = C.graphoelements.find(x => x.id === b.dataset.ev);
      if (!shared.src.transients.some(t => t.type === ge.id)) shared.trigger(ge.id);
      if (['spike', 'spikewave', 'kcomplex', 'blink', 'rem'].includes(ge.id)) trace.targetScale = Math.max(trace.targetScale, 110);
      $$('.pill', evEl).forEach(x => x.classList.toggle('active', x === b));
      const d = $('#eventDesc');
      d.classList.remove('swap'); void d.offsetWidth; d.classList.add('swap');
      d.innerHTML = `<b>${ge.name}.</b> ${ge.desc} ${cite(ge.refs)}`;
    });

    const groups = [...new Set(C.states.map(s => s.group))];
    $('#stateChips').innerHTML = groups.map(gname => `
      <div class="sc-group"><span class="sc-label">${gname}</span>
        <div class="sc-row">${C.states.filter(s => s.group === gname).map(s => `<button class="state-chip" data-id="${s.id}">${s.name}</button>`).join('')}</div>
      </div>`).join('');
    $('#stateChips').addEventListener('click', e => {
      const b = e.target.closest('.state-chip'); if (!b) return;
      stopTour();
      apply(C.states.find(s => s.id === b.dataset.id));
    });

    // auto tour
    const tourBtn = $('#tourBtn');
    let tourOn = false, tourT = 0, tourIdx = 0;
    const TOUR_SEC = 9;
    function stopTour() {
      tourOn = false; tourBtn.classList.remove('on');
      tourBtn.querySelector('span').textContent = 'Auto tour';
      tourBtn.style.setProperty('--p', '0');
    }
    tourBtn.addEventListener('click', () => {
      if (tourOn) return stopTour();
      tourOn = true; tourT = 0; tourBtn.classList.add('on');
      tourBtn.querySelector('span').textContent = 'Stop tour';
      tourIdx = Math.max(0, C.states.indexOf(current));
      apply(C.states[tourIdx]);
    });
    Loop.add($('#stateTrace'), dt => {
      if (!tourOn) return;
      tourT += dt;
      tourBtn.style.setProperty('--p', String(tourT / TOUR_SEC));
      if (tourT >= TOUR_SEC) {
        tourT = 0;
        tourIdx = (tourIdx + 1) % C.states.length;
        apply(C.states[tourIdx]);
      }
    });

    setStateExternal = st => { stopTour(); apply(st); };
    apply(C.states[1]);
  }

  /* =========================================================
     Biomarker cards with custom mini-visualizations
     ========================================================= */
  function erpViz(canvas, cfg) {
    const ctx = canvas.getContext('2d');
    const T = 176, t0 = -100, t1 = 600;
    const tms = i => t0 + (t1 - t0) * i / (T - 1);
    const conds = cfg.conds.map(c => ({
      ...c, sum: new Float32Array(T), last: new Float32Array(T), n: 0,
      tpl: Float32Array.from({ length: T }, (_, i) => c.fn(tms(i))),
    }));
    let acc = 0, total = 0, hold = 0;
    function trial(c) {
      const comps = Array.from({ length: 4 }, () => ({ f: rand(2, 16), a: rand(1.5, 3.5), p: rand(0, TAU) }));
      for (let i = 0; i < T; i++) {
        const ts = tms(i) / 1000;
        let nz = gauss() * 1.0;
        comps.forEach(o => { nz += o.a * Math.sin(TAU * o.f * ts + o.p); });
        c.last[i] = c.tpl[i] + nz;
        c.sum[i] += c.last[i];
      }
      c.n++;
    }
    function reset() { conds.forEach(c => { c.sum.fill(0); c.n = 0; }); total = 0; }
    Loop.add(canvas, dt => {
      if (hold > 0) { hold -= dt; if (hold <= 0) reset(); }
      else {
        acc += dt;
        while (acc > 0.08) { acc -= 0.08; trial(conds[total % conds.length]); total++; }
        if (total >= cfg.max) hold = 2.2;
      }
      draw();
    });
    function draw() {
      const { w, h, dpr } = fitCanvas(canvas), col = Theme.colors;
      ctx.clearRect(0, 0, w, h);
      const padL = 6 * dpr, padB = 18 * dpr, top = 10 * dpr, H = h - padB - top, W = w - padL * 2;
      const x = i => padL + i / (T - 1) * W;
      const y = v => top + H / 2 - v / cfg.yr * (H / 2);
      ctx.strokeStyle = col.axis; ctx.lineWidth = dpr;
      ctx.beginPath(); ctx.moveTo(padL, y(0)); ctx.lineTo(w - padL, y(0));
      const xs = padL + (0 - t0) / (t1 - t0) * W;
      ctx.moveTo(xs, top); ctx.lineTo(xs, top + H); ctx.stroke();
      ctx.fillStyle = col.muted;
      ctx.font = `500 ${10 * dpr}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';
      [0, 200, 400, 600].forEach(t => {
        const xx = padL + (t - t0) / (t1 - t0) * W;
        ctx.textAlign = t === 600 ? 'right' : 'center';
        ctx.fillText(t + (t === 600 ? ' ms' : ''), xx, top + H + 4 * dpr);
      });
      ctx.textAlign = 'left';
      ctx.fillText('stimulus', xs + 4 * dpr, top);

      const path = arr => { ctx.beginPath(); for (let i = 0; i < T; i++) { const yy = y(arr[i]); i ? ctx.lineTo(x(i), yy) : ctx.moveTo(x(i), yy); } };
      conds.forEach(c => {
        const color = col[c.color] || c.color;
        if (c.n) { ctx.strokeStyle = color; ctx.globalAlpha = 0.12; ctx.lineWidth = dpr; path(c.last); ctx.stroke(); }
        ctx.globalAlpha = 1;
        const avg = c.sum.map(v => (c.n ? v / c.n : 0));
        c.avg = avg;
        ctx.strokeStyle = color; ctx.lineWidth = 2.2 * dpr; path(avg); ctx.stroke();
      });
      if (cfg.diff && conds[0].n && conds[1].n) {
        const diff = conds[1].avg.map((v, i) => v - conds[0].avg[i]);
        ctx.strokeStyle = col.text; ctx.setLineDash([5 * dpr, 4 * dpr]); ctx.lineWidth = 1.6 * dpr;
        path(diff); ctx.stroke(); ctx.setLineDash([]);
        conds.diff = diff;
      }
      const n = Math.min(...conds.map(c => c.n));
      if (cfg.peak && n > 8) {
        const i = Math.round((cfg.peak.t - t0) / (t1 - t0) * (T - 1));
        const arr = cfg.peak.on === 'diff' ? conds.diff : conds[cfg.peak.on].avg;
        if (arr) {
          ctx.globalAlpha = Math.min(1, (n - 8) / 10);
          ctx.fillStyle = col.text; ctx.font = `700 ${11 * dpr}px Inter, sans-serif`; ctx.textAlign = 'center';
          const yy = Math.max(top + 14 * dpr, Math.min(top + H - 26 * dpr, y(arr[i])));
          ctx.textBaseline = cfg.peak.below ? 'top' : 'bottom';
          ctx.fillText(cfg.peak.label, x(i), yy + (cfg.peak.below ? 8 : -8) * dpr);
          ctx.globalAlpha = 1; ctx.textAlign = 'left';
        }
      }
      ctx.fillStyle = col.muted; ctx.font = `600 ${10 * dpr}px Inter, sans-serif`; ctx.textBaseline = 'bottom'; ctx.textAlign = 'right';
      ctx.fillText(`trials averaged: ${conds.reduce((s, c) => s + c.n, 0)}`, w - padL, top + H - 4 * dpr);
      ctx.textAlign = 'left';
    }
  }

  function legend(items) {
    return `<div class="bm-legend">${items.map(([c, t, dash]) => `<span><i style="background:var(--${c})" class="${dash ? 'dash' : ''}"></i>${t}</span>`).join('')}</div>`;
  }

  const VIZES = {
    spikewave(cv) {
      const s = new Source({ mix: { delta: 0.25, theta: 0.3, alpha: 0.55, beta: 0.3, gamma: 0.1 }, events: { spikewave: 0.3, spike: 0.08 } });
      new Trace(cv, { channels: [{ next: () => s.next(), color: 'gamma' }], seconds: 5, scale: 120, labels: false, scaleBar: true });
    },
    spindles(cv) {
      const s = new Source({ mix: { delta: 0.5, theta: 0.6, alpha: 0.1, beta: 0.08 }, events: { spindle: 0.4, kcomplex: 0.09 } });
      new Trace(cv, { channels: [{ next: () => s.next(), color: 'beta' }], seconds: 5, scale: 80, labels: false, scaleBar: true });
    },
    kcomplex(cv) {
      const s = new Source({ mix: { delta: 0.5, theta: 0.6, alpha: 0.1, beta: 0.08 }, events: { kcomplex: 0.28, spindle: 0.1 } });
      new Trace(cv, { channels: [{ next: () => s.next(), color: 'delta' }], seconds: 6, scale: 100, labels: false, scaleBar: true });
    },
    burst(cv) {
      const s = new Source({ mix: { delta: 0.03, theta: 0.03, alpha: 0.02 }, noise: 0.05, events: { burst: 0.45 } });
      new Trace(cv, { channels: [{ next: () => s.next(), color: 'delta' }], seconds: 8, scale: 70, labels: false, scaleBar: true });
    },
    p300(cv, card) {
      erpViz(cv, {
        yr: 14, max: 120, peak: { t: 340, label: 'P300', on: 1 },
        conds: [
          { color: 'muted', fn: t => -4 * g(t, 100, 22) + 3.5 * g(t, 190, 35) + 1 * g(t, 320, 80) },
          { color: 'alpha', fn: t => -4.5 * g(t, 100, 22) + 3 * g(t, 200, 35) + 11 * g(t, 340, 75) },
        ],
      });
      card.querySelector('.bm-viz').insertAdjacentHTML('beforeend', legend([['muted', 'Frequent tone'], ['alpha', 'Rare target']]));
    },
    mmn(cv, card) {
      erpViz(cv, {
        yr: 10, max: 120, diff: true, peak: { t: 170, label: 'MMN', on: 'diff', below: true },
        conds: [
          { color: 'muted', fn: t => -4 * g(t, 100, 22) + 3 * g(t, 190, 35) },
          { color: 'theta', fn: t => -4 * g(t, 100, 22) - 4.5 * g(t, 170, 38) + 3 * g(t, 260, 40) },
        ],
      });
      card.querySelector('.bm-viz').insertAdjacentHTML('beforeend', legend([['muted', 'Standard'], ['theta', 'Deviant'], ['text', 'Difference', true]]));
    },
    paf(cv) {
      const ctx = cv.getContext('2d');
      Loop.add(cv, (dt, t) => {
        const { w, h, dpr } = fitCanvas(cv), col = Theme.colors;
        ctx.clearRect(0, 0, w, h);
        const pk = 9.7 + 1.5 * Math.sin(t * 0.6), padB = 20 * dpr, top = 14 * dpr, H = h - padB - top;
        const fx = f => (f - 1) / 29 * w, P = f => 1.4 / f + 1.5 * g(f, pk, 1.0);
        const yy = f => top + H - P(f) / 1.65 * H;
        ctx.beginPath(); ctx.moveTo(fx(1), top + H);
        for (let f = 1; f <= 30; f += 0.1) ctx.lineTo(fx(f), yy(f));
        ctx.lineTo(fx(30), top + H); ctx.closePath();
        const gr = ctx.createLinearGradient(0, top, 0, top + H);
        gr.addColorStop(0, col.alpha); gr.addColorStop(1, 'transparent');
        ctx.globalAlpha = 0.35; ctx.fillStyle = gr; ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath();
        for (let f = 1; f <= 30; f += 0.1) f === 1 ? ctx.moveTo(fx(f), yy(f)) : ctx.lineTo(fx(f), yy(f));
        ctx.strokeStyle = col.alpha; ctx.lineWidth = 2.2 * dpr; ctx.stroke();
        const px = fx(pk);
        ctx.setLineDash([3 * dpr, 3 * dpr]); ctx.strokeStyle = col.text; ctx.lineWidth = dpr;
        ctx.beginPath(); ctx.moveTo(px, yy(pk) - 4 * dpr); ctx.lineTo(px, top + H); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = col.text; ctx.font = `700 ${12 * dpr}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText(`peak ${pk.toFixed(1)} Hz`, px, yy(pk) - 6 * dpr);
        ctx.font = `500 ${10 * dpr}px "JetBrains Mono", monospace`; ctx.fillStyle = col.muted; ctx.textBaseline = 'top';
        [1, 10, 20, 30].forEach(f => { ctx.textAlign = f === 1 ? 'left' : f === 30 ? 'right' : 'center'; ctx.fillText(f + (f === 30 ? ' Hz' : ''), fx(f), top + H + 4 * dpr); });
        ctx.textAlign = 'right'; ctx.font = `600 ${10 * dpr}px Inter, sans-serif`;
        ctx.fillText(pk < 9.2 ? '◀ slower (older / drowsy)' : pk > 10.4 ? 'faster (young adult) ▶' : 'typical adult ≈ 10 Hz', w - 4 * dpr, 2 * dpr);
        ctx.textAlign = 'left';
      });
    },
    tbr(cv) {
      const ctx = cv.getContext('2d');
      Loop.add(cv, (dt, t) => {
        const { w, h, dpr } = fitCanvas(cv), col = Theme.colors;
        ctx.clearRect(0, 0, w, h);
        const r = 2.6 + 1.6 * Math.sin(t * 0.55);
        const base = h - 22 * dpr, maxH = h - 46 * dpr, unit = maxH / 4.4;
        const bw = Math.min(70 * dpr, w * 0.18);
        const bars = [['theta', 'θ theta', r], ['beta', 'β beta', 1]];
        bars.forEach(([k, lbl, v], i) => {
          const x = w * (i ? 0.42 : 0.14);
          ctx.fillStyle = col[k];
          const bh = v * unit;
          ctx.beginPath();
          if (ctx.roundRect) ctx.roundRect(x, base - bh, bw, bh, 6 * dpr); else ctx.rect(x, base - bh, bw, bh);
          ctx.fill();
          ctx.fillStyle = col.muted; ctx.font = `600 ${11 * dpr}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
          ctx.fillText(lbl, x + bw / 2, base + 5 * dpr);
        });
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const cx = w * 0.8;
        ctx.fillStyle = col.muted; ctx.font = `600 ${11 * dpr}px Inter, sans-serif`;
        ctx.fillText('θ / β ratio', cx, h * 0.3);
        ctx.fillStyle = col.text; ctx.font = `800 ${30 * dpr}px "Space Grotesk", Inter, sans-serif`;
        ctx.fillText(r.toFixed(1), cx, h * 0.52);
        ctx.fillStyle = r > 3.2 ? col.theta : col.muted; ctx.font = `600 ${10 * dpr}px Inter, sans-serif`;
        ctx.fillText(r > 3.2 ? 'elevated' : 'common range', cx, h * 0.72);
        ctx.textAlign = 'left';
      });
    },
    faa(cv, card) {
      const L = new Source({ mix: { delta: 0.25, theta: 0.3, alpha: 0.6, beta: 0.35, gamma: 0.15 }, morph: 0.5 });
      const R = new Source({ mix: { delta: 0.25, theta: 0.3, alpha: 0.6, beta: 0.35, gamma: 0.15 }, morph: 0.5 });
      const meter = document.createElement('div');
      meter.className = 'faa-meter';
      meter.innerHTML = '<span>Withdrawal</span><div class="fm-track"><i></i></div><span>Approach</span>';
      card.querySelector('.bm-viz').appendChild(meter);
      const needle = meter.querySelector('i');
      new Trace(cv, {
        channels: [{ label: 'F3 (left)', color: 'alpha', next: () => L.next() }, { label: 'F4 (right)', color: 'theta', next: () => R.next() }],
        seconds: 3, scale: 60,
        onTick: (dt, t) => {
          const s = Math.sin(t * 0.45);
          L.setTarget({ alpha: 0.6 - 0.4 * s }); R.setTarget({ alpha: 0.6 + 0.4 * s });
          const idx = Math.log(R.mix.alpha + 0.05) - Math.log(L.mix.alpha + 0.05);
          needle.style.left = (50 + Math.max(-1, Math.min(1, idx / 2.2)) * 46) + '%';
        },
      });
    },
    aperiodic(cv) {
      const ctx = cv.getContext('2d');
      Loop.add(cv, (dt, t) => {
        const { w, h, dpr } = fitCanvas(cv), col = Theme.colors;
        ctx.clearRect(0, 0, w, h);
        const chi = 1.8 + 0.8 * Math.sin(t * 0.5), padB = 20 * dpr, top = 12 * dpr, H = h - padB - top;
        const lf0 = 0, lf1 = Math.log10(45);
        const fx = f => (Math.log10(f) - lf0) / (lf1 - lf0) * w;
        const lp = f => -chi * Math.log10(f) + Math.log10(1 + 2.2 * g(f, 10, 1.3));
        const ymin = -3.9, ymax = 0.6;
        const fy = v => top + (ymax - v) / (ymax - ymin) * H;
        ctx.setLineDash([5 * dpr, 4 * dpr]); ctx.strokeStyle = col.muted; ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath(); ctx.moveTo(fx(1), fy(0)); ctx.lineTo(fx(45), fy(-chi * lf1)); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath();
        for (let f = 1; f <= 45; f *= 1.02) f === 1 ? ctx.moveTo(fx(f), fy(lp(f))) : ctx.lineTo(fx(f), fy(lp(f)));
        ctx.strokeStyle = col.accent; ctx.lineWidth = 2.2 * dpr; ctx.stroke();
        ctx.fillStyle = col.muted; ctx.font = `500 ${10 * dpr}px "JetBrains Mono", monospace`; ctx.textBaseline = 'top';
        [1, 3, 10, 30].forEach(f => { ctx.textAlign = f === 1 ? 'left' : 'center'; ctx.fillText(f + (f === 30 ? ' Hz' : ''), fx(f), top + H + 4 * dpr); });
        ctx.textAlign = 'right'; ctx.fillStyle = col.text; ctx.font = `700 ${12 * dpr}px Inter, sans-serif`;
        ctx.fillText(`exponent χ = ${chi.toFixed(2)}`, w - 4 * dpr, top);
        ctx.fillStyle = col.muted; ctx.font = `600 ${10 * dpr}px Inter, sans-serif`;
        ctx.fillText(chi < 1.5 ? 'flatter → relatively more excitation' : chi > 2.1 ? 'steeper → relatively more inhibition' : 'log–log axes · dashed = 1/f fit', w - 4 * dpr, top + 17 * dpr);
        ctx.textAlign = 'left';
      });
    },
    assr(cv) {
      const fs = 1000; let i = 0, env = 0, w = 0;
      const ON = 2.2, CYCLE = 3.0;
      const clicks = () => { const t = i / fs; return (t % CYCLE) < ON && (i % 25) < 2 ? 40 : 0; };
      const resp = () => {
        const t = i / fs, on = (t % CYCLE) < ON;
        env += ((on ? 1 : 0) - env) * (1 / (fs * 0.09));
        w = 0.97 * w + gauss() * 0.9;
        i++;
        return env * 18 * Math.sin(TAU * 40 * (t - 0.012)) + w * 1.6;
      };
      new Trace(cv, {
        fs, seconds: 0.8, scale: 40,
        channels: [{ label: 'Clicks · 40/s', color: 'muted', next: clicks, gain: 1 }, { label: 'Auditory cortex', color: 'gamma', next: resp }],
        glow: true,
      });
    },
    mu(cv) {
      const s = new Source({ mix: { delta: 0.2, theta: 0.25, alpha: 0.95, beta: 0.45, gamma: 0.1 }, peaks: { alpha: 10.5 }, morph: 0.35 });
      let phase = 'rest', tt = 0;
      new Trace(cv, {
        channels: [{ next: () => s.next(), color: 'alpha' }], seconds: 4, scale: 65, labels: false,
        onTick: dt => {
          tt += dt;
          if (tt > 3.2) {
            tt = 0;
            phase = phase === 'rest' ? 'move' : 'rest';
            s.setTarget(phase === 'rest' ? { alpha: 0.95, beta: 0.45 } : { alpha: 0.18, beta: 0.15 });
          }
        },
        overlay: (ctx, w, h, dpr) => {
          ctx.font = `700 ${11 * dpr}px Inter, sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
          ctx.fillStyle = phase === 'rest' ? Theme.colors.alpha : Theme.colors.warn;
          ctx.fillText(phase === 'rest' ? 'C3 · resting hand' : 'C3 · imagining moving ✋', w - 10 * dpr, 8 * dpr);
          ctx.textAlign = 'left';
        },
      });
    },
  };

  function initBiomarkers() {
    const card = b => `
      <article class="bm-card reveal" data-type="${b.tagType}">
        <div class="bm-top">
          <span class="tag tag-${b.tagType}">${b.tag}</span>
          <h3>${b.name}</h3>
          <p>${b.one}</p>
        </div>
        <div class="bm-viz"><canvas data-viz="${b.viz}" aria-label="Animated illustration of ${b.name}"></canvas></div>
        <details>
          <summary>Learn more</summary>
          <dl>
            <dt>How it is measured</dt><dd>${b.measure}</dd>
            <dt>Why it matters</dt><dd>${b.matters}</dd>
            <dt class="caution">Caveats</dt><dd>${b.caution}</dd>
          </dl>
          ${srcs(b.refs)}
        </details>
      </article>`;
    const GROUPS = [
      ['erp', 'Event-related potentials (ERPs)', 'An ERP is the brain\'s average response <b>time-locked</b> to a stimulus: record many trials, line them up on the stimulus, and average, so the random background cancels out. Components are named by polarity and timing: <b>P300</b> is a <b>P</b>ositive wave at about <b>300</b> ms, and <b>N1</b> is the first <b>N</b>egative peak. A sequence of components that occur together is called a <b>complex</b>, such as the N1–P2 complex after a sound. Steady-state responses such as the 40 Hz ASSR are the rhythmic cousins: the brain follows a repeating stimulus.', ['luck2014']],
      ['spectral', 'Resting-state spectral markers', 'Measured from the power spectrum of a few minutes of resting EEG, with no stimulus at all. Section 02 explains how spectra, ratios and the aperiodic background are computed.', ['babiloni2020']],
      ['motor', 'Motor rhythms & brain-computer interfaces', 'Rhythms over the motor cortex that change when you move, or simply imagine moving. This makes them the workhorse of non-invasive BCIs.', ['pfurtscheller1999']],
    ];
    $('#bioGroups').innerHTML = GROUPS.map(([k, title, desc, refs]) => `
      <div class="bio-group">
        <div class="sub-head reveal"><h3>${title}</h3><p>${desc} ${cite(refs)}</p></div>
        <div class="bio-grid">${C.biomarkers.filter(b => b.group === k).map(card).join('')}</div>
      </div>`).join('');
    $('#patternGrid').innerHTML = C.biomarkers.filter(b => b.group === 'pattern').map(card).join('');
    $$('canvas[data-viz]').forEach(cv => VIZES[cv.dataset.viz](cv, cv.closest('.bm-card')));
  }

  /* =========================================================
     Lifestyle
     ========================================================= */
  function initLifestyle() {
    const wrap = $('#lifeGroups');
    const GROUPS = [
      ['pharm', 'Substances & medicines', 'These act on specific receptors (adenosine, GABA-A…), so their EEG signatures are among the most reproducible. Try each one awake <b>and</b> asleep.'],
      ['behavior', 'Habits & physiology', 'How you sleep, train, practise and age. These effects are usually smaller and vary more between studies than drug effects.'],
    ];
    const card = l => `
      <article class="life-card reveal">
        <h3>${l.name}</h3>
        <div class="life-chips">${Object.entries(l.changes).map(([k, d]) =>
          `<span class="lc lc-${d}" style="--c: var(--${k})"><b>${BAND[k].symbol}</b> ${BAND[k].name} ${ARROW[d]}</span>`).join('')}</div>
        <p>${l.text}</p>
        ${l.facts && l.facts.length ? `<ul class="life-facts">${l.facts.map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
        ${srcs(l.refs)}
        <div class="life-btns">
          <button class="btn-ghost" data-id="${l.id}" data-mode="awake">${l.sleep ? 'Simulate awake' : 'Simulate this brain'} ↗</button>
          ${l.sleep ? `<button class="btn-ghost" data-id="${l.id}" data-mode="sleep">Simulate asleep ↗</button>` : ''}
        </div>
      </article>`;
    wrap.innerHTML = GROUPS.map(([k, t, d]) => `
      <div class="life-group">
        <div class="sub-head reveal"><h3>${t}</h3><p>${d}</p></div>
        <div class="life-grid ${k}">${C.lifestyle.filter(l => l.group === k).map(card).join('')}</div>
      </div>`).join('');
    wrap.addEventListener('click', e => {
      const b = e.target.closest('button[data-id]'); if (!b) return;
      const l = C.lifestyle.find(x => x.id === b.dataset.id);
      if (b.dataset.mode === 'sleep') {
        setStateExternal({
          id: 'life-' + l.id + '-sleep', group: 'Lifestyle · asleep', name: `${l.name} · during sleep`,
          mix: l.sleep.mix, events: l.sleep.events, hallmark: l.sleep.hallmark, desc: l.sleep.desc, refs: l.refs,
        });
      } else {
        setStateExternal({
          id: 'life-' + l.id, group: 'Lifestyle · awake', name: l.name, mix: l.mix, events: { blink: 0.15 }, peaks: l.peaks,
          hallmark: Object.entries(l.changes).map(([k, d]) => `${BAND[k].name} ${ARROW[d]}`).join(' · '),
          desc: l.text, refs: l.refs,
        });
      }
      $('#states').scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* =========================================================
     Signal lab: artifacts & filters
     ========================================================= */
  function initLab() {
    const src = new Source({ mix: { delta: 0.25, theta: 0.3, alpha: 0.8, beta: 0.3, gamma: 0.12 }, noise: 0.18 });
    const art = { blink: false, emg: false, line: false, drift: false, pop: false };
    const flt = { hp: false, lp: false, notch: false };
    const fp = { hp: 1, lp: 40, q: 6 };
    let lineHz = 50, chain = [], raw = 0;

    function buildChain() {
      chain = [];
      if (flt.hp) chain.push(new Biquad('highpass', fp.hp), new Biquad('highpass', fp.hp));
      if (flt.lp) chain.push(new Biquad('lowpass', fp.lp), new Biquad('lowpass', fp.lp));
      if (flt.notch) chain.push(new Biquad('notch', lineHz, EEG.FS, fp.q), new Biquad('notch', lineHz, EEG.FS, fp.q));
    }
    function syncSource() {
      src.events = { blink: art.blink ? 0.4 : 0, pop: art.pop ? 0.12 : 0 };
      src.art.line = art.line; src.art.emg = art.emg; src.art.drift = art.drift; src.art.lineHz = lineHz;
      updateNote();
    }
    const trace = new Trace($('#labTrace'), {
      seconds: 5, scale: 90, scaleBar: true,
      channels: [
        { label: 'Raw recording', color: 'raw', next: () => (raw = src.next()) },
        { label: 'After your filters', color: 'accent2', next: () => chain.reduce((v, f) => f.process(v), raw) },
      ],
    });
    new Spectrum($('#labSpectrum'), {
      getSamples: () => trace.latest(1, 512), getGhost: () => trace.latest(0, 512), maxF: 70,
      overlay: (ctx, { w, dpr, top, H }) => {
        if (!chain.length) return;
        const col = Theme.colors;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2 * dpr) {
          const f = Math.max(0.05, px / w * 70);
          const m = chain.reduce((acc, b) => acc * b.mag(f), 1);
          const y = top + H - Math.min(1.05, m) * H * 0.92;
          px ? ctx.lineTo(px, y) : ctx.moveTo(px, y);
        }
        ctx.strokeStyle = col.text; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.8 * dpr; ctx.stroke(); ctx.globalAlpha = 1;
        ctx.fillStyle = col.text; ctx.font = `600 ${10 * dpr}px Inter, sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
        ctx.fillText('filter gain = 1 (passes)', w - 4 * dpr, top + H * 0.08 - 2 * dpr);
        ctx.textAlign = 'left';
      },
    });

    $('#artToggles').innerHTML = C.artifacts.map(a => `
      <label class="toggle">
        <input type="checkbox" data-art="${a.id}">
        <span class="tg-sw"></span>
        <span class="tg-txt"><b>${a.name}</b><small>${a.desc}</small><em>Fix: ${a.fix}</em></span>
      </label>`).join('');
    $('#artToggles').addEventListener('change', e => { const i = e.target; art[i.dataset.art] = i.checked; syncSource(); });

    const filterDefs = [
      ['hp', 'High-pass', 'Removes slow drift below the cutoff', { k: 'hp', label: 'Cutoff', min: 0.1, max: 5, step: 0.1 }],
      ['lp', 'Low-pass', 'Removes fast noise above the cutoff', { k: 'lp', label: 'Cutoff', min: 15, max: 70, step: 1 }],
      ['notch', 'Notch', 'Cuts a narrow band around the mains frequency', { k: 'q', label: 'Sharpness (Q)', min: 1, max: 30, step: 1 }],
    ];
    const ff = $('#filterToggles');
    ff.innerHTML = filterDefs.map(([k, n, d, s]) => `
      <div class="filter-item">
        <label class="toggle">
          <input type="checkbox" data-f="${k}">
          <span class="tg-sw"></span>
          <span class="tg-txt"><b>${n} <span class="f-val" data-fv="${k}"></span></b><small>${d}</small></span>
        </label>
        <label class="slider f-slider" style="--c: var(--accent)">
          <span class="sl-name">${s.label}</span>
          <input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${fp[s.k]}" data-p="${s.k}" aria-label="${n} ${s.label}">
          <output></output>
        </label>
      </div>`).join('');
    function paintFilters() {
      $$('input[data-p]', ff).forEach(inp => {
        const k = inp.dataset.p;
        inp.style.setProperty('--p', ((fp[k] - inp.min) / (inp.max - inp.min) * 100) + '%');
        inp.nextElementSibling.textContent = k === 'q' ? fp.q : (k === 'hp' ? fp.hp.toFixed(1) : fp.lp) + ' Hz';
      });
      $('[data-fv="hp"]', ff).textContent = `· ${fp.hp.toFixed(1)} Hz`;
      $('[data-fv="lp"]', ff).textContent = `· ${fp.lp} Hz`;
      $('[data-fv="notch"]', ff).textContent = `· ${lineHz} Hz, ≈${(lineHz / fp.q).toFixed(1)} Hz wide`;
    }
    ff.addEventListener('change', e => { const i = e.target; if (!i.dataset.f) return; flt[i.dataset.f] = i.checked; buildChain(); updateNote(); });
    ff.addEventListener('input', e => {
      const i = e.target; if (!i.dataset.p) return;
      fp[i.dataset.p] = +i.value;
      paintFilters(); buildChain(); updateNote();
    });

    $('#lineHz').addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      lineHz = +b.dataset.hz;
      $$('.pill', $('#lineHz')).forEach(x => x.classList.toggle('active', x === b));
      paintFilters(); buildChain(); syncSource();
    });
    paintFilters();

    $('#labMess').addEventListener('click', () => {
      $$('#artToggles input').forEach(i => { i.checked = true; art[i.dataset.art] = true; });
      syncSource();
    });
    $('#labClean').addEventListener('click', () => {
      $$('#filterToggles input').forEach(i => { i.checked = true; flt[i.dataset.f] = true; });
      buildChain(); updateNote();
    });
    $('#labReset').addEventListener('click', () => {
      $$('#artToggles input, #filterToggles input').forEach(i => { i.checked = false; });
      Object.keys(art).forEach(k => { art[k] = false; });
      Object.keys(flt).forEach(k => { flt[k] = false; });
      buildChain(); syncSource();
    });

    function updateNote() {
      const msgs = [];
      if (art.line && !flt.notch) msgs.push(`See the sharp spike at ${lineHz} Hz in the spectrum? That is power-line noise. Turn on the <b>notch filter</b>.`);
      if (art.drift && !flt.hp) msgs.push('The baseline is wandering slowly. A <b>high-pass filter</b> removes drift.');
      if (art.emg && !flt.lp) msgs.push('Muscle noise is spraying energy across high frequencies. A <b>low-pass filter</b> helps, but EMG also overlaps beta.');
      if (art.blink && (flt.hp || flt.lp || flt.notch)) msgs.push('Notice the blinks <b>survive filtering</b>: their energy sits in the same 0.5–4 Hz range as real brain delta. Researchers use <b>ICA</b> to separate them.');
      if (art.pop) msgs.push('Electrode pops are sudden steps in one channel. No filter fixes them well; check the electrode or reject that segment.');
      if (flt.hp && fp.hp > 0.5) msgs.push(`Careful: a ${fp.hp.toFixed(1)} Hz high-pass also removes real slow brain activity (delta). In ERP research, cutoffs above about 0.1 Hz can distort components and even create fake effects. ${cite(['tanner2015'])}`);
      if (flt.lp && fp.lp < 30) msgs.push(`A ${fp.lp} Hz low-pass cuts into the beta band (13–30 Hz), so you are deleting brain signal as well as noise.`);
      if (flt.notch && fp.q < 4) msgs.push(`This wide notch (Q = ${fp.q}) removes about ${(lineHz / fp.q).toFixed(0)} Hz of spectrum around ${lineHz} Hz, including real gamma. Sharper notches (higher Q) are more precise, but they "ring" longer in time. ${cite(['widmann2015'])}`);
      if (!msgs.length) msgs.push(Object.values(art).some(Boolean) ? 'Nice. The filtered trace is looking clean.' : 'Add an artifact on the left to contaminate the recording, then try to clean it up.');
      $('#labNote').innerHTML = msgs.map(m => `<p>${m}</p>`).join('');
    }
    syncSource();
  }

  /* =========================================================
     Quiz
     ========================================================= */
  function initQuiz() {
    const Q = C.quiz, box = $('#quiz');
    const WORDS = { 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen' };
    $('#quizCount').textContent = WORDS[Q.length] || Q.length;
    let i = 0, score = 0, answered = false;
    function render() {
      if (i >= Q.length) {
        const pct = Math.round(score / Q.length * 100);
        const msg = pct === 100 ? 'Perfect! You read brainwaves like a neurophysiologist.' : pct >= 70 ? 'Great work! You have a solid grasp of EEG.' : pct >= 40 ? 'Good start! Revisit a few sections and try again.' : 'Everyone starts somewhere. Explore the sections above and give it another go!';
        box.innerHTML = `
          <div class="qz-result">
            <div class="qz-ring" style="--p:${pct}"><span>${score}/${Q.length}</span></div>
            <h3>${msg}</h3>
            <button class="btn" id="qzAgain">Try again</button>
          </div>`;
        $('#qzAgain').onclick = () => { i = 0; score = 0; render(); };
        return;
      }
      const q = Q[i];
      answered = false;
      box.innerHTML = `
        <div class="qz-top"><span>Question ${i + 1} of ${Q.length}</span><span>Score: ${score}</span></div>
        <div class="qz-bar"><i style="width:${i / Q.length * 100}%"></i></div>
        <h3 class="qz-q">${q.q}</h3>
        <div class="qz-opts">${q.a.map((a, k) => `<button class="qz-opt" data-k="${k}"><span>${'ABCD'[k]}</span>${a}</button>`).join('')}</div>
        <div class="qz-why" hidden></div>
        <div class="qz-nav"><button class="btn" id="qzNext" hidden>${i === Q.length - 1 ? 'See results' : 'Next question →'}</button></div>`;
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
      $$('.qz-opt', box).forEach(b => b.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const k = +b.dataset.k, ok = k === q.c;
        if (ok) score++;
        $$('.qz-opt', box).forEach(x => {
          x.disabled = true;
          if (+x.dataset.k === q.c) x.classList.add('right');
          else if (x === b) x.classList.add('wrong');
        });
        const why = $('.qz-why', box);
        why.hidden = false;
        why.innerHTML = `<b>${ok ? '✓ Correct!' : '✗ Not quite.'}</b> ${q.why}`;
        why.classList.toggle('ok', ok);
        const nx = $('#qzNext'); nx.hidden = false; nx.focus();
        nx.onclick = () => { i++; render(); };
        $('.qz-top span:last-child', box).textContent = `Score: ${score}`;
      }));
    }
    render();
  }

  /* =========================================================
     Glossary
     ========================================================= */
  function initGlossary() {
    const terms = C.glossary.slice().sort((a, b) => a[0].localeCompare(b[0]));
    function bind(list, input, empty) {
      list.innerHTML = terms.map(([t, d]) => `<div class="gl-item"><dt>${t}</dt><dd>${d}</dd></div>`).join('');
      const items = $$('.gl-item', list);
      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        let any = false;
        items.forEach(it => { const show = !q || it.textContent.toLowerCase().includes(q); it.hidden = !show; any = any || show; });
        empty.hidden = any;
      });
    }
    bind($('#glossList'), $('#glossSearch'), $('#glossEmpty'));
    bind($('#drawerList'), $('#drawerSearch'), $('#drawerEmpty'));

    // side drawer
    const drawer = $('#glossDrawer'), scrim = $('#drawerScrim'), tab = $('#glossTab');
    drawer.inert = true;
    function open(o) {
      drawer.classList.toggle('open', o);
      drawer.setAttribute('aria-hidden', String(!o));
      drawer.inert = !o;
      scrim.hidden = !o;
      tab.setAttribute('aria-expanded', String(o));
      if (o) setTimeout(() => $('#drawerSearch').focus(), 200); else tab.focus({ preventScroll: true });
    }
    $$('[data-open-glossary]').forEach(b => b.addEventListener('click', () => open(!drawer.classList.contains('open'))));
    $('#glossClose').addEventListener('click', () => open(false));
    scrim.addEventListener('click', () => open(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('open')) open(false); });
  }

  /* ========================================================= */
  function boot() {
    initChrome();
    const steps = [initHero, initBasics, initBands, initScalp, initStates, initBiomarkers, initLifestyle, initLab, initQuiz, initGlossary, initCitations];
    steps.forEach(fn => { try { fn(); } catch (err) { console.error(fn.name, err); } });
    // re-observe dynamically added reveal elements
    const revIO = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } });
    }, { threshold: 0.08 });
    $$('.reveal:not(.in)').forEach(el => revIO.observe(el));
    $('#year').textContent = new Date().getFullYear();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
