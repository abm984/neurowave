/* NeuroWave — educational content.
 * Everything a learner reads lives here, so it is easy to review and extend.
 */
window.CONTENT = {

  /* ---------------- Brainwave bands ---------------- */
  bands: {
    delta: {
      range: '0.5 – 4 Hz', amp: '20 – 200 µV', cps: '1 – 3',
      headline: 'The slow, rolling waves of deep sleep',
      dominant: ['Deep (N3) slow-wave sleep', 'Infancy and early childhood', 'Deep anesthesia'],
      linked: ['Restorative sleep and growth-hormone release', 'Memory consolidation via slow oscillations', 'Clearing of metabolic waste during sleep (shown in animal studies)'],
      high: 'In an awake adult, focal delta can point to a structural lesion, and widespread delta to encephalopathy (for example metabolic or toxic brain dysfunction).',
      low: 'Slow-wave sleep shrinks with age, and reduced deep sleep is linked to poorer overnight memory consolidation.',
      fact: 'A single slow oscillation of deep sleep travels across the cortex like a wave, usually from the front of the head to the back.',
    },
    theta: {
      range: '4 – 8 Hz', amp: '20 – 100 µV', cps: '4 – 7',
      headline: 'Drowsiness, memory and the inner world',
      dominant: ['Drowsiness and light sleep (N1)', 'The normal waking EEG of children', 'Focused memory work (frontal midline theta)'],
      linked: ['Working memory and cognitive control (strongest at Fz)', 'Hippocampal memory encoding and navigation (mostly recorded in animals or with implanted electrodes)', 'Meditation and inward-focused attention'],
      high: 'Too much theta in an awake adult goes with drowsiness and sleep deprivation. Raised theta has also been studied in ADHD, with mixed results.',
      low: 'Weak frontal theta during demanding tasks goes with poorer cognitive control and more errors.',
      fact: 'In rats, hippocampal theta works like a clock: "place cells" fire at earlier and earlier theta phases as the animal crosses a location. This is called phase precession.',
    },
    alpha: {
      range: '8 – 13 Hz', amp: '20 – 60 µV', cps: '~10',
      headline: 'The idling rhythm of a relaxed, awake brain',
      dominant: ['Relaxed wakefulness with eyes closed', 'The back of the head (occipital electrodes)', 'Calm, light meditation'],
      linked: ['Actively switching off task-irrelevant brain areas (gating)', 'Calm but alert relaxation', 'The mu rhythm (8–13 Hz) over motor cortex at rest'],
      high: 'Strong frontal alpha with weak posterior alpha is a signature of propofol anesthesia. "Alpha coma" is a rare, serious pattern after brain injury.',
      low: 'Alpha disappears when you open your eyes or start paying attention (alpha blocking). A slower alpha peak is seen in normal aging and more so in dementia.',
      fact: 'Alpha was the first brain rhythm ever recorded in a human. Hans Berger called it the "Alpha-Welle", and it is still known as the Berger rhythm.',
    },
    beta: {
      range: '13 – 30 Hz', amp: '5 – 20 µV', cps: '13 – 30',
      headline: 'Active thinking, alertness and movement control',
      dominant: ['Alert, eyes-open wakefulness', 'Active concentration and problem solving', 'Motor cortex holding a steady posture'],
      linked: ['Keeping the current motor or mental state steady ("status quo")', 'Anxious or stressed states (high beta)', 'The beta rebound right after you finish a movement'],
      high: 'Benzodiazepines and barbiturates are well known to boost beta. Raised beta has also been linked to anxiety and insomnia, where the brain stays over-aroused.',
      low: 'Beta drops when you move or imagine moving. Many brain-computer interfaces are built on this drop.',
      fact: 'In Parkinson\'s disease, too much beta synchrony in the basal ganglia goes with slowness and stiffness. Adaptive deep-brain stimulators use this beta signal to decide when to stimulate.',
    },
    gamma: {
      range: '30 – 100 Hz', amp: '2 – 10 µV', cps: '30 – 100',
      headline: 'Fast binding of perception, attention and memory',
      dominant: ['Intense focus and sensory processing', 'Combining features into one perception (binding)', 'Experienced meditators (reported in some studies)'],
      linked: ['Local cortical computation, paced by fast-spiking inhibitory interneurons', 'Attention and working memory', 'The 40 Hz auditory steady-state response'],
      high: 'Muscle activity (EMG) easily contaminates scalp gamma. Clench your jaw and you create fake "gamma" across the temporal electrodes.',
      low: 'Weaker 40 Hz gamma responses have been reported in schizophrenia. 40 Hz sensory stimulation is being studied in Alzheimer\'s disease research.',
      fact: 'Gamma rhythms depend on parvalbumin-positive interneurons. These fast-spiking cells keep the beat for local circuits, like a metronome.',
    },
  },

  mixPresets: [
    { name: 'Relaxed', mix: { delta: 20, theta: 25, alpha: 90, beta: 25, gamma: 10 } },
    { name: 'Focused', mix: { delta: 10, theta: 40, alpha: 15, beta: 85, gamma: 50 } },
    { name: 'Drowsy', mix: { delta: 35, theta: 85, alpha: 25, beta: 15, gamma: 5 } },
    { name: 'Deep sleep', mix: { delta: 100, theta: 30, alpha: 5, beta: 5, gamma: 0 } },
    { name: 'Flat', mix: { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 } },
  ],

  /* ---------------- 10–20 electrode system ---------------- */
  electrodes: [
    { id: 'Fp1', x: -24.7, y: -76.1, region: 'prefrontal' },
    { id: 'Fp2', x: 24.7, y: -76.1, region: 'prefrontal' },
    { id: 'F7', x: -64.7, y: -47.0, region: 'frontal' },
    { id: 'F3', x: -35, y: -42, region: 'frontal' },
    { id: 'Fz', x: 0, y: -40, region: 'frontal' },
    { id: 'F4', x: 35, y: -42, region: 'frontal' },
    { id: 'F8', x: 64.7, y: -47.0, region: 'frontal' },
    { id: 'T7', x: -80, y: 0, region: 'temporal' },
    { id: 'C3', x: -40, y: 0, region: 'central' },
    { id: 'Cz', x: 0, y: 0, region: 'central' },
    { id: 'C4', x: 40, y: 0, region: 'central' },
    { id: 'T8', x: 80, y: 0, region: 'temporal' },
    { id: 'P7', x: -64.7, y: 47.0, region: 'temporal' },
    { id: 'P3', x: -35, y: 42, region: 'parietal' },
    { id: 'Pz', x: 0, y: 40, region: 'parietal' },
    { id: 'P4', x: 35, y: 42, region: 'parietal' },
    { id: 'P8', x: 64.7, y: 47.0, region: 'temporal' },
    { id: 'O1', x: -24.7, y: 76.1, region: 'occipital' },
    { id: 'Oz', x: 0, y: 80, region: 'occipital' },
    { id: 'O2', x: 24.7, y: 76.1, region: 'occipital' },
  ],

  letters: { Fp: 'Frontopolar', F: 'Frontal', T: 'Temporal', C: 'Central', P: 'Parietal', O: 'Occipital' },

  regions: {
    prefrontal: {
      name: 'Prefrontal', lobe: 'Frontal lobe · prefrontal cortex',
      fn: 'Planning, decision-making, emotional regulation and personality.',
      see: 'Eye blinks and eye movements dominate here. They are the most common artifact in EEG.',
    },
    frontal: {
      name: 'Frontal', lobe: 'Frontal lobe',
      fn: 'Executive control, working memory, motor planning, and speech production (left side, near F7).',
      see: 'Frontal midline theta at Fz rises when you concentrate or hold things in memory.',
    },
    central: {
      name: 'Central', lobe: 'Sensorimotor cortex',
      fn: 'Voluntary movement (motor cortex) and touch (somatosensory cortex).',
      see: 'The mu rhythm (8–13 Hz). It drops when you move, or even imagine moving, the opposite hand. Sleep spindles and K-complexes are strongest near Cz.',
    },
    temporal: {
      name: 'Temporal', lobe: 'Temporal lobe',
      fn: 'Hearing, language comprehension (left side), memory and emotion, with the hippocampus and amygdala close by.',
      see: 'A common source of epileptic discharges (temporal lobe epilepsy). Jaw clenching adds muscle artifact here.',
    },
    parietal: {
      name: 'Parietal', lobe: 'Parietal lobe',
      fn: 'Combining the senses, spatial attention, body awareness and numbers.',
      see: 'The P300 brain response is usually largest at Pz.',
    },
    occipital: {
      name: 'Occipital', lobe: 'Occipital lobe',
      fn: 'Vision. The primary visual cortex is here.',
      see: 'The posterior alpha rhythm: close your eyes and alpha surges; open them and it vanishes.',
    },
  },

  regionBase: {
    prefrontal: { delta: 0.45, theta: 0.4, alpha: 0.25, beta: 0.5, gamma: 0.3 },
    frontal:    { delta: 0.35, theta: 0.5, alpha: 0.3, beta: 0.45, gamma: 0.25 },
    central:    { delta: 0.3, theta: 0.35, alpha: 0.45, beta: 0.45, gamma: 0.2 },
    temporal:   { delta: 0.3, theta: 0.35, alpha: 0.35, beta: 0.4, gamma: 0.35 },
    parietal:   { delta: 0.25, theta: 0.3, alpha: 0.6, beta: 0.35, gamma: 0.2 },
    occipital:  { delta: 0.25, theta: 0.25, alpha: 0.75, beta: 0.3, gamma: 0.2 },
  },

  conditions: {
    open: {
      label: 'Eyes open',
      desc: 'Visual input reaches occipital cortex, and the posterior alpha rhythm is blocked. Fast, low-amplitude beta dominates.',
      apply(e, v) {
        if (e.region === 'occipital' || e.region === 'parietal') v.alpha *= 0.45; else v.alpha *= 0.7;
        v.beta *= 1.15;
      },
    },
    closed: {
      label: 'Eyes closed',
      desc: 'Visual cortex goes "idle" and alpha surges over the back of the head. This is the Berger effect, discovered in the 1920s.',
      apply(e, v) {
        if (e.region === 'occipital') v.alpha *= 1.9;
        else if (e.region === 'parietal') v.alpha *= 1.7;
        else if (e.region === 'central') v.alpha *= 1.3;
        else v.alpha *= 1.1;
        v.beta *= 0.85;
      },
    },
    move: {
      label: 'Move right hand',
      desc: 'Moving the right hand activates LEFT motor cortex, because each side of the brain controls the opposite side of the body. Mu and beta drop at C3 (event-related desynchronization).',
      apply(e, v) {
        if (e.region === 'occipital' || e.region === 'parietal') v.alpha *= 0.55; else v.alpha *= 0.75;
        if (e.id === 'C3') { v.alpha *= 0.3; v.beta *= 0.45; }
        if (e.id === 'Cz') { v.alpha *= 0.7; v.beta *= 0.75; }
        if (e.id === 'C4') { v.alpha *= 0.85; }
        if (e.id === 'F3' || e.id === 'P3') { v.alpha *= 0.75; }
      },
    },
    math: {
      label: 'Mental arithmetic',
      desc: 'Hard mental work raises frontal midline theta (Fz), which is linked to cognitive control. Posterior alpha drops and frontal beta rises.',
      apply(e, v) {
        if (e.id === 'Fz') v.theta *= 2.2;
        else if (e.id === 'F3' || e.id === 'F4' || e.id === 'Cz') v.theta *= 1.6;
        if (e.region === 'occipital' || e.region === 'parietal') v.alpha *= 0.6;
        if (e.region === 'frontal' || e.region === 'prefrontal') v.beta *= 1.3;
      },
    },
    drowsy: {
      label: 'Drowsy',
      desc: 'As you drift toward sleep, posterior alpha fades and often shifts forward. Theta spreads across the head and slow waves begin to appear.',
      apply(e, v) {
        v.theta *= 1.9; v.delta *= 1.3; v.beta *= 0.6;
        if (e.region === 'occipital' || e.region === 'parietal') v.alpha *= 0.55; else v.alpha *= 1.15;
      },
    },
  },

  /* ---------------- Brain states simulator ---------------- */
  stateChannels: [
    { id: 'Fz', mod: { theta: 1.25, alpha: 0.75 }, gains: { blink: 1, rem: 1, kcomplex: 0.9, spindle: 0.7, saw: 0.8 } },
    { id: 'Cz', mod: {}, gains: { blink: 0.25, rem: 0.3, kcomplex: 1.1, spindle: 1, saw: 1 } },
    { id: 'Pz', mod: { alpha: 1.1 }, gains: { blink: 0.08, rem: 0.1, kcomplex: 0.8, spindle: 0.9, saw: 0.7 } },
    { id: 'O1', mod: { alpha: 1.4, theta: 0.85 }, gains: { blink: 0, rem: 0, kcomplex: 0.5, spindle: 0.5, saw: 0.4 } },
  ],

  states: [
    {
      id: 'alert', group: 'Awake', name: 'Alert, eyes open',
      mix: { delta: 0.15, theta: 0.2, alpha: 0.2, beta: 0.9, gamma: 0.45 }, events: { blink: 0.3 },
      hallmark: 'Low-voltage, fast, desynchronized beta',
      desc: 'When you are awake and engaged with the world, cortical neurons are busy with many different things at once. Their activity is out of sync, so the scalp records small, fast, irregular waves dominated by beta.',
      brain: ['The thalamus relays a constant stream of sensory input', 'Arousal systems (noradrenaline, acetylcholine) keep the cortex "switched on"', 'Visual input suppresses posterior alpha'],
    },
    {
      id: 'relaxed', group: 'Awake', name: 'Relaxed, eyes closed',
      mix: { delta: 0.2, theta: 0.25, alpha: 1.0, beta: 0.3, gamma: 0.12 }, events: {},
      hallmark: 'Rhythmic 8–13 Hz alpha at the back of the head',
      desc: 'Close your eyes and relax. Visual cortex is freed from input, and large groups of neurons begin to oscillate together at about 10 Hz. This is one of the most reliable effects in all of neuroscience.',
      brain: ['Thalamo-cortical loops synchronize at ~10 Hz', 'Alpha is strongest at occipital electrodes (O1/O2)', 'Opening the eyes blocks it within a fraction of a second'],
    },
    {
      id: 'focused', group: 'Awake', name: 'Deep concentration',
      mix: { delta: 0.15, theta: 0.55, alpha: 0.15, beta: 0.9, gamma: 0.6 }, events: { blink: 0.12 },
      chMod: { Fz: { theta: 1.7 } },
      hallmark: 'Frontal midline theta + beta/gamma',
      desc: 'During demanding mental work such as arithmetic or holding items in memory, theta rises over the frontal midline (Fz). Posterior alpha drops and fast activity increases.',
      brain: ['Anterior cingulate and prefrontal cortex coordinate control via theta', 'Alpha may switch off task-irrelevant regions', 'Gamma reflects local processing in engaged areas'],
    },
    {
      id: 'meditation', group: 'Awake', name: 'Meditation',
      mix: { delta: 0.25, theta: 0.7, alpha: 0.85, beta: 0.22, gamma: 0.4 }, events: {},
      hallmark: 'More alpha and theta, sometimes gamma',
      desc: 'Many styles of meditation increase alpha and frontal theta. Some studies of very experienced practitioners report unusually strong gamma, but findings differ between traditions and labs.',
      brain: ['Reduced activity in the "default mode network" linked to mind-wandering', 'Stronger attention-control networks', 'Calm arousal: alert but relaxed'],
    },
    {
      id: 'n1', group: 'Sleep', name: 'Drowsy · N1 sleep',
      mix: { delta: 0.35, theta: 0.95, alpha: 0.25, beta: 0.18, gamma: 0.05 }, events: { saw: 0 },
      hallmark: 'Alpha drops out and theta takes over',
      desc: 'As you drift off, the alpha rhythm breaks up and fades, and slower theta (4–7 Hz) takes over. Slow rolling eye movements and sharp vertex waves may appear. N1 usually lasts only a few minutes.',
      brain: ['Thalamus begins to gate sensory input', 'Muscle tone relaxes', 'Hypnic jerks (the "falling" startle) can happen here'],
    },
    {
      id: 'n2', group: 'Sleep', name: 'Light sleep · N2',
      mix: { delta: 0.55, theta: 0.65, alpha: 0.12, beta: 0.1, gamma: 0.03 }, events: { spindle: 0.22, kcomplex: 0.07 },
      hallmark: 'Sleep spindles and K-complexes',
      desc: 'This is the most common sleep stage, about half of the night. Spindles (0.5–2 s bursts at 11–16 Hz) and large biphasic K-complexes ride on a theta background. Spindles help consolidate memories and protect sleep from noise.',
      brain: ['Spindles are generated by the thalamic reticular nucleus', 'K-complexes can be triggered by sounds, as the brain checks its surroundings', 'Heart rate and body temperature fall'],
    },
    {
      id: 'n3', group: 'Sleep', name: 'Deep sleep · N3',
      mix: { delta: 1.7, theta: 0.4, alpha: 0.05, beta: 0.05, gamma: 0.02 }, events: { spindle: 0.04 },
      hallmark: 'High-amplitude delta (>75 µV)',
      desc: 'In deep sleep, slow waves (0.5–2 Hz, over 75 µV) fill at least 20% of each 30-second scoring window. Neurons switch together between active "up states" and silent "down states". N3 is the hardest stage to wake from.',
      brain: ['Growth-hormone release peaks', 'Slow oscillations, spindles and hippocampal ripples line up to transfer memories', 'Brain waste clearance increases (shown in animal studies)'],
    },
    {
      id: 'rem', group: 'Sleep', name: 'REM sleep',
      mix: { delta: 0.25, theta: 0.6, alpha: 0.25, beta: 0.45, gamma: 0.2 }, events: { rem: 0.5, saw: 0.25 },
      hallmark: 'Low-voltage mixed frequencies + sawtooth waves',
      desc: 'On EEG, REM sleep looks surprisingly like being awake: low-amplitude, mixed-frequency activity with theta and sawtooth waves. The eyes dart around while the body\'s muscles are paralyzed. Most vivid dreams happen here.',
      brain: ['Brainstem circuits paralyze skeletal muscles (atonia)', 'The amygdala and visual areas are highly active', 'The prefrontal cortex is relatively quiet, which may be why dreams feel so illogical'],
    },
    {
      id: 'absence', group: 'Clinical', name: 'Absence seizure',
      mix: { delta: 0.25, theta: 0.3, alpha: 0.5, beta: 0.3, gamma: 0.1 }, events: { spikewave: 0.35 },
      hallmark: 'Generalized 3 Hz spike-and-wave',
      desc: 'An absence seizure is a brief lapse of awareness, usually 5–15 s, and is most common in children. The EEG shows a dramatic, synchronized spike-and-wave rhythm at 3 per second across the whole head. Hyperventilation can trigger it, which is why it is part of a clinical EEG.',
      brain: ['An abnormal thalamo-cortical loop locks into a 3 Hz rhythm', 'T-type calcium channels in the thalamus play a key role', 'Ethosuximide, a T-channel blocker, is a classic treatment'],
    },
    {
      id: 'propofol', group: 'Clinical', name: 'Propofol anesthesia',
      mix: { delta: 1.15, theta: 0.35, alpha: 0.85, beta: 0.12, gamma: 0.04 }, events: {},
      chMod: { Fz: { alpha: 1.9 }, O1: { alpha: 0.3 }, Pz: { alpha: 0.6 } },
      hallmark: 'Frontal alpha + slow oscillations',
      desc: 'Under propofol, alpha moves from the back of the head to the front ("anteriorization"), and large slow oscillations appear. Anesthesiologists can use these signatures to track how deeply a patient is unconscious.',
      brain: ['Propofol strengthens GABA-A inhibition', 'Thalamo-cortical circuits become hypersynchronous at ~10 Hz frontally', 'Communication between cortical areas breaks down'],
    },
    {
      id: 'burst', group: 'Clinical', name: 'Burst suppression',
      mix: { delta: 0.03, theta: 0.03, alpha: 0.02, beta: 0.02, gamma: 0.01 }, events: { burst: 0.4 }, noise: 0.05,
      hallmark: 'Bursts separated by near-flat periods',
      desc: 'In very deep anesthesia, hypothermia or severe brain injury, the EEG alternates between bursts of activity and near-silence. Doctors sometimes induce it on purpose, for example to stop a seizure that will not end (refractory status epilepticus).',
      brain: ['Cortical metabolism is profoundly reduced', 'Bursts may reflect brief recoveries of excitability', 'The suppression ratio (% time flat) measures depth'],
    },
  ],

  /* ---------------- Biomarkers ---------------- */
  biomarkers: [
    {
      id: 'spikewave', viz: 'spikewave', name: 'Epileptiform discharges', tag: 'Clinical standard', tagType: 'clinical',
      one: 'Sharp spikes and spike-and-wave complexes that reveal a brain prone to seizures.',
      measure: 'A trained neurologist visually reviews routine or long-term EEG. The recording often includes activation steps such as hyperventilation, flashing lights and sleep deprivation.',
      matters: 'EEG is the key test for diagnosing and classifying epilepsy. For example, a 3 Hz generalized spike-and-wave pattern is typical of childhood absence epilepsy.',
      caution: 'A normal EEG does not rule out epilepsy. Harmless variants can mimic spikes, and over-reading them is a known cause of misdiagnosis.',
    },
    {
      id: 'spindles', viz: 'spindles', name: 'Sleep spindles', tag: 'Sleep · Research', tagType: 'research',
      one: '11–16 Hz bursts during N2 sleep that help lock in memories.',
      measure: 'Spindles are detected by eye or by algorithm in N2/N3 sleep, usually strongest at central electrodes. Spindle density is the number of spindles per minute.',
      matters: 'Spindle density predicts how well memories consolidate overnight. Fewer spindles are reported in schizophrenia and with aging.',
      caution: 'Spindle measures vary a lot with the detection method and the electrode location.',
    },
    {
      id: 'p300', viz: 'p300', name: 'P300 (P3) response', tag: 'Research · BCI', tagType: 'research',
      one: 'A positive brain wave about 300 ms after you notice something rare or important.',
      measure: 'In an "oddball" task, rare target stimuli appear among frequent standard ones. Averaging dozens of EEG epochs locked to each stimulus cancels out the noise and leaves the brain\'s response, usually largest at Pz.',
      matters: 'P300 amplitude reflects how much attention a stimulus captures, and its latency reflects processing speed. P300 spellers let people with paralysis type by paying attention to flashing letters.',
      caution: 'Amplitude and latency change with age, fatigue and task design, so the P300 is not a diagnostic test on its own.',
    },
    {
      id: 'mmn', viz: 'mmn', name: 'Mismatch negativity (MMN)', tag: 'Research', tagType: 'research',
      one: 'An automatic "something changed" signal when a sound breaks a repeating pattern, even if you are not paying attention.',
      measure: 'A standard tone repeats, with an occasional deviant tone that differs in pitch or duration. Subtract the standard average from the deviant average: the negative dip at 100–250 ms is the MMN.',
      matters: 'A smaller MMN is one of the most replicated EEG findings in schizophrenia. It has also been studied in disorders of consciousness.',
      caution: 'The effect is reliable when groups are compared, but it is weak at diagnosing an individual person.',
    },
    {
      id: 'paf', viz: 'paf', name: 'Peak alpha frequency', tag: 'Research', tagType: 'research',
      one: 'The exact frequency where alpha peaks: a fingerprint of how fast your brain "idles".',
      measure: 'Record a few minutes of resting EEG with eyes closed, compute the power spectrum, and find the frequency with the most power between 7 and 13 Hz. In healthy adults it is often about 10 Hz.',
      matters: 'PAF is very stable within one person, like a trait. It slows with normal aging and more strongly in dementia. Some studies link a faster PAF to better cognitive performance.',
      caution: 'Drowsiness, medication and recording methods all shift PAF, and its links to intelligence are modest.',
    },
    {
      id: 'tbr', viz: 'tbr', name: 'Theta/beta ratio', tag: 'Contested', tagType: 'contested',
      one: 'Theta power divided by beta power, historically studied as a marker of ADHD.',
      measure: 'Compute resting power in theta (4–8 Hz) and beta (13–30 Hz), usually at Cz, then divide theta by beta.',
      matters: 'In 2013 the FDA cleared a TBR-based device (NEBA) to help with clinical ADHD assessment, not to replace it.',
      caution: 'Later large studies found much smaller differences than early reports, partly because TBR also changes with age and drowsiness. It is not a reliable test on its own.',
    },
    {
      id: 'faa', viz: 'faa', name: 'Frontal alpha asymmetry', tag: 'Research', tagType: 'research',
      one: 'The balance of alpha power between the left and right frontal cortex.',
      measure: 'Compute ln(alpha at F4) − ln(alpha at F3). Alpha marks reduced activity, so more alpha on the right means relatively more activity on the left.',
      matters: 'Relatively greater left frontal activity has been linked to approach motivation and positive mood. The opposite pattern has been linked to withdrawal and depression risk.',
      caution: 'Replications have been inconsistent and effect sizes are small. FAA is a research tool, not a clinical diagnostic.',
    },
    {
      id: 'aperiodic', viz: 'aperiodic', name: 'Aperiodic (1/f) exponent', tag: 'Emerging', tagType: 'emerging',
      one: 'The "background" slope of the power spectrum. It is not an oscillation, but it still carries information.',
      measure: 'Fit the spectrum with a model that separates oscillation peaks from the aperiodic background (for example the specparam / FOOOF method). The exponent describes how steeply power falls as frequency rises.',
      matters: 'Computational models link the exponent to the balance of excitation and inhibition (E/I). The spectrum flattens with aging and changes under anesthesia, during sleep, and in some disorders.',
      caution: 'The link to E/I balance is indirect and depends on careful spectral fitting. This is an emerging biomarker.',
    },
    {
      id: 'assr', viz: 'assr', name: '40 Hz steady-state response', tag: 'Research', tagType: 'research',
      one: 'How well the brain follows a sound clicking 40 times per second: a test of fast gamma circuits.',
      measure: 'Play clicks or tones modulated at 40 Hz and measure how strongly and consistently (phase-locked) auditory cortex follows them.',
      matters: 'A weaker 40 Hz response is a robust finding in schizophrenia, linked to problems with inhibitory interneurons. 40 Hz light-and-sound stimulation is being studied in Alzheimer\'s disease.',
      caution: '40 Hz stimulation for Alzheimer\'s is still experimental, and results in humans are preliminary.',
    },
    {
      id: 'mu', viz: 'mu', name: 'Mu rhythm & motor ERD', tag: 'BCI · Research', tagType: 'bci',
      one: 'An 8–13 Hz rhythm over motor cortex that drops when you move, or just imagine moving.',
      measure: 'Compare 8–13 Hz (and beta) power at C3/C4 at rest and during movement or motor imagery. The drop is called event-related desynchronization (ERD).',
      matters: 'Motor-imagery BCIs use mu/beta ERD to let users steer cursors, wheelchairs or stroke-rehabilitation devices by thought alone.',
      caution: 'Not everyone produces a clear, controllable mu rhythm. This "BCI inefficiency" affects a notable fraction of users.',
    },
    {
      id: 'burst', viz: 'burst', name: 'Burst suppression', tag: 'Clinical standard', tagType: 'clinical',
      one: 'Bursts of activity alternating with silence: a sign of profoundly reduced brain activity.',
      measure: 'Quantified as the burst suppression ratio (percentage of time suppressed) during ICU and operating-room monitoring.',
      matters: 'It guides deep anesthesia and the treatment of refractory status epilepticus. After cardiac arrest, certain patterns help predict outcome.',
      caution: 'Interpretation depends heavily on context, such as drugs and body temperature, and is done by specialists.',
    },
  ],

  /* ---------------- Lifestyle & the brain ---------------- */
  lifestyle: [
    {
      id: 'caffeine', name: 'Caffeine', changes: { alpha: 'down', theta: 'down', beta: 'up' },
      text: 'A cup of coffee usually lowers alpha and theta power and can raise beta slightly, an EEG sign of increased arousal. Caffeine blocks adenosine receptors, which carry the brain\'s "sleep pressure" signal.',
      mix: { delta: 0.15, theta: 0.15, alpha: 0.3, beta: 0.85, gamma: 0.35 },
    },
    {
      id: 'sleepdep', name: 'Sleep deprivation', changes: { theta: 'up', delta: 'up', alpha: 'down' },
      text: 'After a night without sleep, the waking EEG shows more theta and delta, especially at the front of the head, and brief "microsleeps" can intrude. Sleep pressure builds as adenosine accumulates.',
      mix: { delta: 0.55, theta: 0.9, alpha: 0.35, beta: 0.35, gamma: 0.15 },
    },
    {
      id: 'meditate', name: 'Meditation practice', changes: { theta: 'up', alpha: 'up', gamma: 'mixed' },
      text: 'Regular meditation is linked to more alpha and frontal theta during practice. Gamma increases have been reported in long-term practitioners, but they are not found consistently.',
      mix: { delta: 0.25, theta: 0.7, alpha: 0.85, beta: 0.25, gamma: 0.4 },
    },
    {
      id: 'alcohol', name: 'Alcohol', changes: { theta: 'up', alpha: 'down', beta: 'up' },
      text: 'Acute alcohol tends to slow the EEG, with more theta and a slower alpha. Chronic heavy drinking is associated with increased resting beta, a sign of a hyperexcitable brain.',
      mix: { delta: 0.35, theta: 0.7, alpha: 0.45, beta: 0.6, gamma: 0.15 }, peaks: { alpha: 8.8 },
    },
    {
      id: 'benzo', name: 'Benzodiazepines', changes: { beta: 'up', alpha: 'down' },
      text: 'Drugs such as diazepam or lorazepam strengthen GABA-A inhibition and cause a striking rise in beta, often at 15–25 Hz. The effect is so well known that EEG readers report it as a "medication effect".',
      mix: { delta: 0.25, theta: 0.3, alpha: 0.3, beta: 1.45, gamma: 0.3 },
    },
    {
      id: 'exercise', name: 'Aerobic exercise', changes: { alpha: 'up' },
      text: 'After moderate aerobic exercise, studies often report more alpha power, which fits a relaxed yet alert state. Regular exercise is also linked to better sleep and more slow-wave activity.',
      mix: { delta: 0.2, theta: 0.3, alpha: 0.95, beta: 0.4, gamma: 0.2 },
    },
    {
      id: 'stress', name: 'Stress & anxiety', changes: { beta: 'up', alpha: 'down' },
      text: 'Acute stress and anxious rumination go with more beta and less alpha, as the brain stays in "alert" mode. Slow breathing and relaxation techniques can shift this back.',
      mix: { delta: 0.15, theta: 0.25, alpha: 0.2, beta: 1.1, gamma: 0.45 },
    },
    {
      id: 'aging', name: 'Healthy aging', changes: { alpha: 'down', delta: 'down' },
      text: 'With age, the alpha peak slowly shifts to lower frequencies, alpha power falls, and deep slow-wave sleep shrinks. Changes that are much faster or larger can be an early sign of neurodegenerative disease.',
      mix: { delta: 0.3, theta: 0.45, alpha: 0.5, beta: 0.35, gamma: 0.15 }, peaks: { alpha: 8.6 },
    },
  ],

  /* ---------------- Signal lab ---------------- */
  artifacts: [
    { id: 'blink', name: 'Eye blinks', desc: 'The eyeball is an electrical dipole. Blinks create large, slow frontal deflections (100–200 µV).', fix: 'ICA or regression', filterable: false },
    { id: 'emg', name: 'Muscle (EMG)', desc: 'Jaw clenching, frowning or neck tension adds broadband high-frequency noise that looks like "fake gamma".', fix: 'Low-pass partly; ICA; relax!', filterable: 'partial' },
    { id: 'line', name: 'Power line noise', desc: 'Nearby mains wiring induces a perfectly regular 50 Hz (Europe/Asia) or 60 Hz (Americas) oscillation.', fix: 'Notch filter', filterable: true },
    { id: 'drift', name: 'Sweat / drift', desc: 'Sweat and electrode–skin potential changes cause slow baseline wandering below 0.5 Hz.', fix: 'High-pass filter', filterable: true },
    { id: 'pop', name: 'Electrode pop', desc: 'A loose electrode suddenly changes impedance, causing a sharp jump that decays slowly. It appears in a single channel only.', fix: 'Fix the electrode / reject segment', filterable: false },
  ],

  /* ---------------- Quiz ---------------- */
  quiz: [
    { q: 'What does scalp EEG mainly measure?', a: ['Action potentials of single neurons', 'Summed postsynaptic currents of many aligned pyramidal neurons', 'Blood oxygen levels', 'Magnetic fields from the heart'], c: 1, why: 'EEG picks up synchronized postsynaptic potentials from millions of parallel pyramidal neurons. Single spikes are far too small and brief to see through the skull.' },
    { q: 'Which rhythm surges over the back of the head when you close your eyes?', a: ['Delta', 'Beta', 'Alpha', 'Gamma'], c: 2, why: 'The posterior alpha rhythm (8–13 Hz) is the Berger effect. It is blocked again when the eyes open.' },
    { q: 'In the 10–20 system, electrodes with ODD numbers (e.g. C3) sit over…', a: ['the left hemisphere', 'the right hemisphere', 'the midline', 'the ears'], c: 0, why: 'Odd = left, even = right, "z" (zero) = midline. So C3 is over left motor cortex and C4 over right.' },
    { q: 'Sleep spindles and K-complexes are the hallmarks of which sleep stage?', a: ['N1', 'N2', 'N3', 'REM'], c: 1, why: 'N2 sleep is defined by spindles (11–16 Hz bursts) and K-complexes on a theta background.' },
    { q: 'A generalized 3 Hz spike-and-wave pattern is typical of…', a: ['Absence epilepsy', 'Deep sleep', 'Caffeine intake', 'Meditation'], c: 0, why: 'Childhood absence epilepsy produces brief lapses of awareness with a 3-per-second spike-and-wave rhythm.' },
    { q: 'Why can\'t a simple frequency filter remove eye-blink artifacts?', a: ['Blinks are too fast', 'Blinks overlap the same low frequencies as real delta/theta brain activity', 'Blinks only appear at 50 Hz', 'Filters only work on gamma'], c: 1, why: 'Blink energy sits below ~4 Hz, the same range as real delta and theta. Removing it needs spatial methods such as ICA, not just a filter.' },
    { q: 'Which drug class is famous for increasing beta activity?', a: ['Caffeine', 'Benzodiazepines', 'Antibiotics', 'Vitamin D'], c: 1, why: 'Benzodiazepines (and barbiturates) strongly increase 15–25 Hz beta. EEG readers report this as a medication effect.' },
    { q: 'At which electrode is the P300 response usually largest?', a: ['Fp1', 'T7', 'Pz', 'O2'], c: 2, why: 'The classic P3b is largest over centro-parietal midline sites, typically Pz.' },
    { q: 'A sharp spectral peak at exactly 50 or 60 Hz is most likely…', a: ['Gamma from intense focus', 'Power-line interference', 'A seizure', 'Sleep spindles'], c: 1, why: 'Mains electricity runs at 50 Hz or 60 Hz depending on the country. A notch filter removes it.' },
    { q: 'What tends to happen to peak alpha frequency with normal aging?', a: ['It gets faster', 'It stays exactly the same', 'It gradually slows', 'It disappears completely'], c: 2, why: 'PAF slows gradually across adulthood. Much faster slowing can be an early marker of cognitive decline.' },
  ],

  /* ---------------- Glossary ---------------- */
  glossary: [
    ['Artifact', 'Any signal in the EEG that does not come from the brain: blinks, muscle activity, line noise, movement, or a loose electrode.'],
    ['Band power', 'The amount of signal energy within a frequency band (e.g. alpha 8–13 Hz), usually computed from the power spectrum.'],
    ['Biomarker', 'A measurable signal that indicates a biological state, process or disease, such as the P300 latency or spike-and-wave discharges.'],
    ['BCI (brain-computer interface)', 'A system that turns brain signals into commands, for example a P300 speller or a motor-imagery-controlled cursor.'],
    ['Dipole', 'A pair of separated positive and negative charges. Aligned pyramidal neurons act together like one current dipole.'],
    ['Epoch', 'A segment of EEG cut out around an event (e.g. −100 to 600 ms around a sound), used to compute ERPs.'],
    ['ERD / ERS', 'Event-related desynchronization / synchronization: a drop or rise in band power linked to an event, like mu ERD during movement.'],
    ['ERP (event-related potential)', 'The average brain response time-locked to an event. Averaging many trials cancels out background noise.'],
    ['FFT (fast Fourier transform)', 'An algorithm that breaks a signal into its frequency components. It is the basis of the power spectrum.'],
    ['ICA (independent component analysis)', 'A method that separates mixed signals into independent sources. It is widely used to remove blinks and muscle artifacts.'],
    ['Montage', 'The way electrode signals are combined for display: referential (each vs a reference), bipolar (neighbor vs neighbor), or average reference.'],
    ['Neurofeedback', 'Training in which people see their own EEG (e.g. a band\'s power) in real time and learn to change it. The evidence varies by application.'],
    ['Notch filter', 'A filter that removes one narrow frequency, typically 50/60 Hz line noise.'],
    ['Pyramidal neuron', 'The main excitatory cell of the cortex. Its long apical dendrites line up in parallel, which makes EEG possible.'],
    ['Reference electrode', 'EEG voltage is always a difference between two points. The reference is the "other" point (e.g. linked ears, Cz, or the average).'],
    ['Sampling rate', 'How many measurements are taken per second (Hz). Clinical EEG is often 256–1000 Hz.'],
    ['Spectrogram', 'A time-frequency picture showing how the power at each frequency changes over time.'],
    ['Volume conduction', 'The spread of electrical currents through brain, CSF, skull and scalp. It blurs EEG spatially, so one source shows up at many electrodes.'],
    ['µV (microvolt)', 'One millionth of a volt. Scalp EEG is typically 10–100 µV, about 100× smaller than ECG signals from the heart.'],
    ['10–20 system', 'The international standard for placing electrodes at 10% and 20% distances between skull landmarks (nasion, inion, ears).'],
  ],
};
