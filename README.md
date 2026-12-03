# NeuroWave · Learn EEG

An interactive, animated web app for learning about **EEG (electroencephalography)**: brainwaves, the 10–20 electrode system, brain states, biomarkers, how lifestyle affects the brain, and how researchers clean noisy recordings.

Every signal is **simulated live in the browser**. There are no datasets, no backend and no build step.

## Features

| Section | What you can do |
|---|---|
| **Hero** | Watch an 8-channel live EEG scroll behind the page |
| **01 · Basics** | Animated diagram from ion currents and field potentials to the electrode, plus a patient-friendly "Having an EEG? What to expect" card |
| **02 · Brainwaves** | Isolate each band (frequency, period, amplitude); a timeline of how the bands were named and standardized; **wave mixer** with live spectrum; a **Fourier/window explorer** (window length → Δf, rectangular/Hann/Hamming/Blackman leakage); a **periodic vs aperiodic (FOOOF)** explorer; live **band ratios** with interpretations |
| **03 · Scalp map** | Clickable 10–20 head map with an animated **topographic heatmap**, the history of 10–20 → 10–10 → 10–5, and an explanation of how the simulated signal is generated |
| **04 · States & patterns** | 4-channel simulator (wake, meditation, N1/N2/N3/REM, absence seizure, propofol, burst suppression) with **Auto tour**; inject spindles, K-complexes, spikes, spike-and-wave or blinks; cards for patterns read by eye |
| **05 · Biomarkers & ERPs** | Grouped into ERPs (P300, MMN, 40 Hz ASSR), resting spectral markers (PAF, TBR, FAA, 1/f exponent) and motor rhythms (mu ERD) |
| **06 · Effects on the brain** | Substances (caffeine, alcohol, benzodiazepines; simulate awake **and asleep**) and habits (sleep loss, meditation, exercise, stress, aging), with key numbers and sources |
| **07 · Signal lab** | Add artifacts and remove them with **tunable** high-pass, low-pass and notch filters, with the filter's frequency response drawn on the spectrum |
| **08 · Quiz** | 12 questions with instant explanations |
| **09 · Glossary** | Searchable EEG terms, also available from a side drawer anywhere on the page |
| **10 · References** | 51 APA-formatted sources. Every in-text citation opens a popover with the full reference |

It also has a light/dark theme, a pause-animations button, a mobile layout, keyboard support and reduced-motion support.

All references live in `js/content.js` (`refs`) and are cited by key, so adding or correcting a source happens in one place.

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
