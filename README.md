# NeuroWave · Learn EEG

An interactive, animated web app for learning about **EEG (electroencephalography)**: brainwaves, the 10–20 electrode system, brain states, biomarkers, how lifestyle affects the brain, and how researchers clean noisy recordings.

Every signal is **simulated live in the browser**. There are no datasets, no backend and no build step.

## Features

| Section | What you can do |
|---|---|
| **Hero** | Watch an 8-channel live EEG scroll behind the page |
| **01 · Basics** | Animated diagram: pyramidal neurons → dipole → skull → electrode → amplifier |
| **02 · Brainwaves** | Isolate delta/theta/alpha/beta/gamma; **wave mixer** with live spectrum and band-power bars |
| **03 · Scalp map** | Clickable 10–20 head map with an animated **topographic heatmap** (eyes open/closed, movement, mental math, drowsy) |
| **04 · Brain states** | 4-channel simulator that morphs between wakefulness, meditation, N1/N2/N3/REM sleep, absence seizure, propofol and burst suppression. Includes an **Auto tour** |
| **05 · Biomarkers** | 11 animated cards (P300, MMN, peak alpha frequency, theta/beta ratio, frontal alpha asymmetry, 1/f exponent, 40 Hz ASSR, spikes, spindles, mu ERD, burst suppression), each with evidence level and caveats |
| **06 · Lifestyle** | Caffeine, sleep loss, alcohol, benzodiazepines, exercise, stress, aging. Send any of them to the simulator |
| **07 · Signal lab** | Add artifacts (blinks, EMG, line noise, drift, electrode pops) and remove them with real high-pass, low-pass and notch filters |
| **08 · Quiz** | 10 questions with instant explanations |
| **09 · Glossary** | Searchable EEG terms |

It also has a light/dark theme, a pause-animations button, a mobile layout, keyboard support and reduced-motion support.

## Run locally

Open `index.html` in a browser. That's it.

(Optionally serve it: `python -m http.server 8000`, then visit http://localhost:8000.)

## Deploy to GitHub Pages

1. Create a new **public** repository on GitHub (e.g. `neurowave`).
2. Push this folder:
   ```bash
   git add .
   git commit -m "NeuroWave: interactive EEG learning app"
   git remote add origin https://github.com/<your-username>/neurowave.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. The included workflow (`.github/workflows/pages.yml`) deploys automatically on every push to `main`. Your site will be live at
   `https://<your-username>.github.io/neurowave/`

## Project structure

```
index.html            page structure & SVG diagrams
css/style.css         design system, themes, responsive layout, animations
js/dsp.js             signal engine: synthetic EEG, transients, biquad filters, FFT
js/viz.js             animation loop, live traces, spectra, band-power bars
js/content.js         all educational text (easy to edit or translate)
js/app.js             wires every section together
.github/workflows/    GitHub Pages deployment
```

### How the signals are made

Each channel sums three drifting oscillators per band with slow amplitude envelopes, plus pink (1/f) noise. Transient events such as spindles, K-complexes, spike-and-wave, blinks and bursts come from a waveform library. When the state changes, the band weights glide smoothly toward new targets, which is why the traces *morph* instead of jumping. Spectra use a Hann-windowed radix-2 FFT, and the filters are standard RBJ biquads.

## Disclaimer

NeuroWave is for **education only**. It is not a medical device and cannot diagnose anything. The simulated signals illustrate typical patterns described in the scientific literature. Real EEG varies widely between people.

## License

MIT
