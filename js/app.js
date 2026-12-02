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
          <div><small>Typical amplitude</small><b>${d.amp}</b></div>
          <div><small>Cycles per second</small><b>${d.cps}</b></div>
        </div>
        <div class="bi-cols">
          <div><h4>Dominant during</h4><ul>${d.dominant.map(x => `<li>${x}</li>`).join('')}</ul></div>
          <div><h4>Linked to</h4><ul>${d.linked.map(x => `<li>${x}</li>`).join('')}</ul></div>
        </div>
        <div class="bi-cols">
          <div class="bi-note"><h4>▲ When it is high</h4><p>${d.high}</p></div>
          <div class="bi-note"><h4>▼ When it is low</h4><p>${d.low}</p></div>
        </div>
        <div class="bi-fact"><span>Did you know?</span> ${d.fact}</div>`;
    }
    chipsEl.addEventListener('click', e => { const c = e.target.closest('.band-chip'); if (c) select(c.dataset.band); });
    select('alpha');

    /* --- mixer --- */
    const mixSrc = new Source({ mix: { delta: 0.2, theta: 0.25, alpha: 0.9, beta: 0.25, gamma: 0.1 }, morph: 0.35 });
    const mixTrace = new Trace($('#mixTrace'), { channels: [{ next: () => mixSrc.next(), color: 'accent', label: 'Composite EEG' }], seconds: 4, scale: 75, scaleBar: true });
    const bars = new BandBars($('#mixBars'));
    new Spectrum($('#mixSpectrum'), { getSamples: () => mixTrace.latest(0, 512), maxF: 50, onPowers: (p, dt) => bars.update(p, dt) });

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
      trace.targetScale = st.id === 'n3' || st.id === 'absence' ? 110 : 70;
      $$('.state-chip').forEach(b => b.classList.toggle('active', b.dataset.id === st.id));
      const box = $('#stateInfo');
      box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
      box.innerHTML = `
        <span class="si-group">${st.group}</span>
        <h3>${st.name}</h3>
        <p class="si-hall"><span>EEG hallmark</span>${st.hallmark}</p>
        <p>${st.desc}</p>
        ${st.brain ? `<h4>What is happening in the brain</h4><ul>${st.brain.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
    }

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
    const grid = $('#bioGrid');
    const filters = $('#bioFilters');
    const types = [['all', 'All'], ['clinical', 'Clinical standard'], ['research', 'Research'], ['bci', 'BCI'], ['emerging', 'Emerging / contested']];
    filters.innerHTML = types.map(([k, l], i) => `<button class="pill ${i ? '' : 'active'}" data-f="${k}">${l}</button>`).join('');
    grid.innerHTML = C.biomarkers.map(b => `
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
        </details>
      </article>`).join('');
    $$('canvas[data-viz]', grid).forEach(cv => VIZES[cv.dataset.viz](cv, cv.closest('.bm-card')));
    filters.addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      $$('.pill', filters).forEach(x => x.classList.toggle('active', x === b));
      const f = b.dataset.f;
      $$('.bm-card', grid).forEach(card => {
        const t = card.dataset.type;
        const show = f === 'all' || t === f || (f === 'emerging' && t === 'contested') || (f === 'research' && t === 'bci');
        card.hidden = !show;
      });
    });
  }

  /* =========================================================
     Lifestyle
     ========================================================= */
  function initLifestyle() {
    const grid = $('#lifeGrid');
    grid.innerHTML = C.lifestyle.map(l => `
      <article class="life-card reveal">
        <h3>${l.name}</h3>
        <div class="life-chips">${Object.entries(l.changes).map(([k, d]) =>
          `<span class="lc lc-${d}" style="--c: var(--${k})"><b>${BAND[k].symbol}</b> ${BAND[k].name} ${ARROW[d]}</span>`).join('')}</div>
        <p>${l.text}</p>
        <button class="btn-ghost" data-id="${l.id}">Simulate this brain ↗</button>
      </article>`).join('');
    grid.addEventListener('click', e => {
      const b = e.target.closest('button[data-id]'); if (!b) return;
      const l = C.lifestyle.find(x => x.id === b.dataset.id);
      setStateExternal({
        id: 'life-' + l.id, group: 'Lifestyle', name: l.name, mix: l.mix, events: { blink: 0.15 }, peaks: l.peaks,
        hallmark: Object.entries(l.changes).map(([k, d]) => `${BAND[k].name} ${ARROW[d]}`).join(' · '),
        desc: l.text,
      });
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
    let lineHz = 50, chain = [], raw = 0;

    function buildChain() {
      chain = [];
      if (flt.hp) chain.push(new Biquad('highpass', 1), new Biquad('highpass', 1));
      if (flt.lp) chain.push(new Biquad('lowpass', 40), new Biquad('lowpass', 40));
      if (flt.notch) chain.push(new Biquad('notch', lineHz, EEG.FS, 6), new Biquad('notch', lineHz, EEG.FS, 6));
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
    new Spectrum($('#labSpectrum'), { getSamples: () => trace.latest(1, 512), getGhost: () => trace.latest(0, 512), maxF: 70 });

    $('#artToggles').innerHTML = C.artifacts.map(a => `
      <label class="toggle">
        <input type="checkbox" data-art="${a.id}">
        <span class="tg-sw"></span>
        <span class="tg-txt"><b>${a.name}</b><small>${a.desc}</small><em>Fix: ${a.fix}</em></span>
      </label>`).join('');
    $('#artToggles').addEventListener('change', e => { const i = e.target; art[i.dataset.art] = i.checked; syncSource(); });

    const filterDefs = [
      ['hp', 'High-pass 1 Hz', 'Removes slow drift below ~1 Hz'],
      ['lp', 'Low-pass 40 Hz', 'Removes fast noise above ~40 Hz'],
      ['notch', 'Notch filter', 'Cuts exactly the mains frequency'],
    ];
    $('#filterToggles').innerHTML = filterDefs.map(([k, n, d]) => `
      <label class="toggle">
        <input type="checkbox" data-f="${k}">
        <span class="tg-sw"></span>
        <span class="tg-txt"><b>${n}</b><small>${d}</small></span>
      </label>`).join('');
    $('#filterToggles').addEventListener('change', e => { const i = e.target; flt[i.dataset.f] = i.checked; buildChain(); updateNote(); });

    $('#lineHz').addEventListener('click', e => {
      const b = e.target.closest('.pill'); if (!b) return;
      lineHz = +b.dataset.hz;
      $$('.pill', $('#lineHz')).forEach(x => x.classList.toggle('active', x === b));
      buildChain(); syncSource();
    });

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
    const list = $('#glossList'), input = $('#glossSearch');
    list.innerHTML = C.glossary.map(([t, d]) => `<div class="gl-item"><dt>${t}</dt><dd>${d}</dd></div>`).join('');
    const items = $$('.gl-item', list);
    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      let any = false;
      items.forEach(it => { const show = !q || it.textContent.toLowerCase().includes(q); it.hidden = !show; any = any || show; });
      $('#glossEmpty').hidden = any;
    });
  }

  /* ========================================================= */
  function boot() {
    initChrome();
    const steps = [initHero, initBasics, initBands, initScalp, initStates, initBiomarkers, initLifestyle, initLab, initQuiz, initGlossary];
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
