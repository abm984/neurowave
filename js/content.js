/* NeuroWave — educational content.
 * Everything a learner reads lives here, so it is easy to review and extend.
 */
window.CONTENT = {

  /* ---------------- Brainwave bands ---------------- */
  bands: {
    delta: {
      range: '0.5 – 4 Hz', amp: '20 – 200 µV', period: '0.25 – 2 s', refs: ['kane2017', 'walter1936', 'brown2010'],
      headline: 'The slow, rolling waves of deep sleep',
      dominant: ['Deep (N3) slow-wave sleep', 'Infancy and early childhood', 'Deep anesthesia'],
      linked: ['Restorative sleep and growth-hormone release', 'Memory consolidation via slow oscillations', 'Clearing of metabolic waste during sleep (shown in animal studies)'],
      high: 'In an awake adult, focal delta can point to a structural lesion, and widespread delta to encephalopathy (for example metabolic or toxic brain dysfunction).',
      low: 'Slow-wave sleep shrinks with age, and reduced deep sleep is linked to poorer overnight memory consolidation.',
      fact: 'A single slow oscillation of deep sleep travels across the cortex like a wave, usually from the front of the head to the back.',
    },
    theta: {
      range: '4 – 8 Hz', amp: '20 – 100 µV', period: '125 – 250 ms', refs: ['kane2017', 'walter1944', 'klimesch1999'],
      headline: 'Drowsiness, memory and the inner world',
      dominant: ['Drowsiness and light sleep (N1)', 'The normal waking EEG of children', 'Focused memory work (frontal midline theta)'],
      linked: ['Working memory and cognitive control (strongest at Fz)', 'Hippocampal memory encoding and navigation (mostly recorded in animals or with implanted electrodes)', 'Meditation and inward-focused attention'],
      high: 'Too much theta in an awake adult goes with drowsiness and sleep deprivation. Raised theta has also been studied in ADHD, with mixed results.',
      low: 'Weak frontal theta during demanding tasks goes with poorer cognitive control and more errors.',
      fact: 'In rats, hippocampal theta works like a clock: "place cells" fire at earlier and earlier theta phases as the animal crosses a location. This is called phase precession.',
    },
    alpha: {
      range: '8 – 13 Hz', amp: '20 – 60 µV', period: '77 – 125 ms', refs: ['berger1929', 'klimesch1999', 'barry2007'],
      headline: 'The idling rhythm of a relaxed, awake brain',
      dominant: ['Relaxed wakefulness with eyes closed', 'The back of the head (occipital electrodes)', 'Calm, light meditation'],
      linked: ['Actively switching off task-irrelevant brain areas (gating)', 'Calm but alert relaxation', 'The mu rhythm (8–13 Hz) over motor cortex at rest'],
      high: 'Strong frontal alpha with weak posterior alpha is a signature of propofol anesthesia. "Alpha coma" is a rare, serious pattern after brain injury.',
      low: 'Alpha disappears when you open your eyes or start paying attention (alpha blocking). A slower alpha peak is seen in normal aging and more so in dementia.',
      fact: 'Alpha was the first brain rhythm ever recorded in a human. Hans Berger called it the "Alpha-Welle", and it is still known as the Berger rhythm.',
    },
    beta: {
      range: '13 – 30 Hz', amp: '5 – 20 µV', period: '33 – 77 ms', refs: ['berger1929', 'pfurtscheller1999', 'blume2006'],
      headline: 'Active thinking, alertness and movement control',
      dominant: ['Alert, eyes-open wakefulness', 'Active concentration and problem solving', 'Motor cortex holding a steady posture'],
      linked: ['Keeping the current motor or mental state steady ("status quo")', 'Anxious or stressed states (high beta)', 'The beta rebound right after you finish a movement'],
      high: 'Benzodiazepines and barbiturates are well known to boost beta. Raised beta has also been linked to anxiety and insomnia, where the brain stays over-aroused.',
      low: 'Beta drops when you move or imagine moving. Many brain-computer interfaces are built on this drop.',
      fact: 'In Parkinson\'s disease, too much beta synchrony in the basal ganglia goes with slowness and stiffness. Adaptive deep-brain stimulators use this beta signal to decide when to stimulate.',
    },
    gamma: {
      range: '30 – 100 Hz', amp: '2 – 10 µV', period: '10 – 33 ms', refs: ['jasper1938', 'galambos1981', 'buzsaki2012'],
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
    { id: 'Fz', mod: { theta: 1.25, alpha: 0.75 }, gains: { blink: 1, rem: 1, kcomplex: 0.9, spindle: 0.7, saw: 0.8, spike: 0.8, spikewave: 1 } },
    { id: 'Cz', mod: {}, gains: { blink: 0.25, rem: 0.3, kcomplex: 1.1, spindle: 1, saw: 1, spike: 1, spikewave: 1 } },
    { id: 'Pz', mod: { alpha: 1.1 }, gains: { blink: 0.08, rem: 0.1, kcomplex: 0.8, spindle: 0.9, saw: 0.7, spike: 0.9, spikewave: 0.85 } },
    { id: 'O1', mod: { alpha: 1.4, theta: 0.85 }, gains: { blink: 0, rem: 0, kcomplex: 0.5, spindle: 0.5, saw: 0.4, spike: 0.6, spikewave: 0.6 } },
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
      id: 'spikewave', viz: 'spikewave', group: 'pattern', refs: ['kane2017', 'blume2006'], name: 'Epileptiform discharges', tag: 'Clinical standard', tagType: 'clinical',
      one: 'Sharp spikes and spike-and-wave complexes that reveal a brain prone to seizures.',
      measure: 'A trained neurologist visually reviews routine or long-term EEG. The recording often includes activation steps such as hyperventilation, flashing lights and sleep deprivation.',
      matters: 'EEG is the key test for diagnosing and classifying epilepsy. For example, a 3 Hz generalized spike-and-wave pattern is typical of childhood absence epilepsy.',
      caution: 'A normal EEG does not rule out epilepsy. Harmless variants can mimic spikes, and over-reading them is a known cause of misdiagnosis.',
    },
    {
      id: 'spindles', viz: 'spindles', group: 'pattern', refs: ['degennaro2003', 'berry2020'], name: 'Sleep spindles', tag: 'Sleep · Research', tagType: 'research',
      one: '11–16 Hz bursts during N2 sleep that help lock in memories.',
      measure: 'Spindles are detected by eye or by algorithm in N2/N3 sleep, usually strongest at central electrodes. Spindle density is the number of spindles per minute.',
      matters: 'Spindle density predicts how well memories consolidate overnight. Fewer spindles are reported in schizophrenia and with aging.',
      caution: 'Spindle measures vary a lot with the detection method and the electrode location.',
    },
    {
      id: 'kcomplex', viz: 'kcomplex', group: 'pattern', refs: ['berry2020', 'kane2017'], name: 'K-complexes', tag: 'Sleep · Clinical scoring', tagType: 'clinical',
      one: 'A large, sharp negative wave followed by a slower positive one: the biggest single event of normal sleep.',
      measure: 'Scored by eye in N2 sleep. By the AASM definition it lasts at least 0.5 s and is usually largest over frontal and central electrodes. It often appears together with a spindle.',
      matters: 'K-complexes help define N2 sleep. They can be triggered by a sound or touch, as the sleeping brain checks the world and then protects sleep.',
      caution: 'Their size changes with age and electrode site, and some can be confused with vertex waves or arousals.',
    },
    {
      id: 'p300', viz: 'p300', group: 'erp', refs: ['polich2007', 'luck2014'], name: 'P300 (P3) response', tag: 'Research · BCI', tagType: 'research',
      one: 'A positive brain wave about 300 ms after you notice something rare or important.',
      measure: 'In an "oddball" task, rare target stimuli appear among frequent standard ones. Averaging dozens of EEG epochs locked to each stimulus cancels out the noise and leaves the brain\'s response, usually largest at Pz.',
      matters: 'P300 amplitude reflects how much attention a stimulus captures, and its latency reflects processing speed. P300 spellers let people with paralysis type by paying attention to flashing letters.',
      caution: 'Amplitude and latency change with age, fatigue and task design, so the P300 is not a diagnostic test on its own.',
    },
    {
      id: 'mmn', viz: 'mmn', group: 'erp', refs: ['naatanen2007', 'luck2014'], name: 'Mismatch negativity (MMN)', tag: 'Research', tagType: 'research',
      one: 'An automatic "something changed" signal when a sound breaks a repeating pattern, even if you are not paying attention.',
      measure: 'A standard tone repeats, with an occasional deviant tone that differs in pitch or duration. Subtract the standard average from the deviant average: the negative dip at 100–250 ms is the MMN.',
      matters: 'A smaller MMN is one of the most replicated EEG findings in schizophrenia. It has also been studied in disorders of consciousness.',
      caution: 'The effect is reliable when groups are compared, but it is weak at diagnosing an individual person.',
    },
    {
      id: 'paf', viz: 'paf', group: 'spectral', refs: ['klimesch1999', 'babiloni2020'], name: 'Peak alpha frequency', tag: 'Research', tagType: 'research',
      one: 'The exact frequency where alpha peaks: a fingerprint of how fast your brain "idles".',
      measure: 'Record a few minutes of resting EEG with eyes closed, compute the power spectrum, and find the frequency with the most power between 7 and 13 Hz. In healthy adults it is often about 10 Hz.',
      matters: 'PAF is very stable within one person, like a trait. It slows with normal aging and more strongly in dementia. Some studies link a faster PAF to better cognitive performance.',
      caution: 'Drowsiness, medication and recording methods all shift PAF, and its links to intelligence are modest.',
    },
    {
      id: 'tbr', viz: 'tbr', group: 'spectral', refs: ['arns2013', 'donoghue2020'], name: 'Theta/beta ratio', tag: 'Contested', tagType: 'contested',
      one: 'Theta power divided by beta power, historically studied as a marker of ADHD.',
      measure: 'Compute resting power in theta (4–8 Hz) and beta (13–30 Hz), usually at Cz, then divide theta by beta.',
      matters: 'In 2013 the FDA cleared a TBR-based device (NEBA) to help with clinical ADHD assessment, not to replace it.',
      caution: 'Later large studies found much smaller differences than early reports, partly because TBR also changes with age and drowsiness. It is not a reliable test on its own.',
    },
    {
      id: 'faa', viz: 'faa', group: 'spectral', refs: ['coan2004'], name: 'Frontal alpha asymmetry', tag: 'Research', tagType: 'research',
      one: 'The balance of alpha power between the left and right frontal cortex.',
      measure: 'Compute ln(alpha at F4) − ln(alpha at F3). Alpha marks reduced activity, so more alpha on the right means relatively more activity on the left.',
      matters: 'Relatively greater left frontal activity has been linked to approach motivation and positive mood. The opposite pattern has been linked to withdrawal and depression risk.',
      caution: 'Replications have been inconsistent and effect sizes are small. FAA is a research tool, not a clinical diagnostic.',
    },
    {
      id: 'aperiodic', viz: 'aperiodic', group: 'spectral', refs: ['donoghue2020', 'gao2017', 'voytek2015'], name: 'Aperiodic (1/f) exponent', tag: 'Emerging', tagType: 'emerging',
      one: 'The "background" slope of the power spectrum. It is not an oscillation, but it still carries information.',
      measure: 'Fit the spectrum with a model that separates oscillation peaks from the aperiodic background (for example the specparam / FOOOF method). The exponent describes how steeply power falls as frequency rises.',
      matters: 'Computational models link the exponent to the balance of excitation and inhibition (E/I). The spectrum flattens with aging and changes under anesthesia, during sleep, and in some disorders.',
      caution: 'The link to E/I balance is indirect and depends on careful spectral fitting. This is an emerging biomarker.',
    },
    {
      id: 'assr', viz: 'assr', group: 'erp', refs: ['galambos1981', 'picton2003'], name: '40 Hz steady-state response', tag: 'Research', tagType: 'research',
      one: 'How well the brain follows a sound clicking 40 times per second: a test of fast gamma circuits.',
      measure: 'Play clicks or tones modulated at 40 Hz and measure how strongly and consistently (phase-locked) auditory cortex follows them.',
      matters: 'A weaker 40 Hz response is a robust finding in schizophrenia, linked to problems with inhibitory interneurons. 40 Hz light-and-sound stimulation is being studied in Alzheimer\'s disease.',
      caution: '40 Hz stimulation for Alzheimer\'s is still experimental, and results in humans are preliminary.',
    },
    {
      id: 'mu', viz: 'mu', group: 'motor', refs: ['pfurtscheller1999'], name: 'Mu rhythm & motor ERD', tag: 'BCI · Research', tagType: 'bci',
      one: 'An 8–13 Hz rhythm over motor cortex that drops when you move, or just imagine moving.',
      measure: 'Compare 8–13 Hz (and beta) power at C3/C4 at rest and during movement or motor imagery. The drop is called event-related desynchronization (ERD).',
      matters: 'Motor-imagery BCIs use mu/beta ERD to let users steer cursors, wheelchairs or stroke-rehabilitation devices by thought alone.',
      caution: 'Not everyone produces a clear, controllable mu rhythm. This "BCI inefficiency" affects a notable fraction of users.',
    },
    {
      id: 'burst', viz: 'burst', group: 'pattern', refs: ['brown2010', 'purdon2015'], name: 'Burst suppression', tag: 'Clinical standard', tagType: 'clinical',
      one: 'Bursts of activity alternating with silence: a sign of profoundly reduced brain activity.',
      measure: 'Quantified as the burst suppression ratio (percentage of time suppressed) during ICU and operating-room monitoring.',
      matters: 'It guides deep anesthesia and the treatment of refractory status epilepticus. After cardiac arrest, certain patterns help predict outcome.',
      caution: 'Interpretation depends heavily on context, such as drugs and body temperature, and is done by specialists.',
    },
  ],

  /* ---------------- Lifestyle & the brain ----------------
   * group: 'pharm' = substances & medicines, 'behavior' = habits & physiology.
   * facts: short, checkable numbers. refs: keys into CONTENT.refs.
   * sleep: optional "what it does to sleep" simulation.
   */
  lifestyle: [
    {
      id: 'caffeine', group: 'pharm', name: 'Caffeine', changes: { alpha: 'down', theta: 'down', beta: 'up' },
      text: 'A cup of coffee usually lowers alpha and theta power and can raise beta slightly, an EEG sign of increased arousal. Caffeine blocks adenosine receptors, which carry the brain\'s "sleep pressure" signal.',
      facts: ['A cup of brewed coffee contains roughly 80–100 mg of caffeine', 'Its half-life is several hours in adults. Smoking shortens it; pregnancy lengthens it', 'Taken before bed, it reduces deep-sleep delta activity'],
      refs: ['fredholm1999', 'barry2005', 'landolt1995'],
      mix: { delta: 0.15, theta: 0.15, alpha: 0.3, beta: 0.85, gamma: 0.35 },
      sleep: {
        mix: { delta: 1.05, theta: 0.45, alpha: 0.1, beta: 0.15, gamma: 0.03 }, events: { spindle: 0.05 },
        hallmark: 'Deep sleep with less delta',
        desc: 'Caffeine taken in the evening reduces low-frequency delta activity in the sleep EEG. Sleep is lighter, even when people don\'t notice it (Landolt et al., 1995).',
      },
    },
    {
      id: 'alcohol', group: 'pharm', name: 'Alcohol', changes: { theta: 'up', alpha: 'down', beta: 'up' },
      text: 'Acute alcohol tends to slow the EEG, with more theta and a slower alpha. Chronic heavy drinking is associated with increased resting beta, a sign of a hyperexcitable brain.',
      facts: ['One "standard drink" is 14 g of pure alcohol in the US and a UK unit is 8 g', 'Early in the night: more deep sleep and less REM', 'Later in the night: more awakenings, as sleep rebounds and fragments'],
      refs: ['ebrahim2013', 'rangaswamy2002'],
      mix: { delta: 0.35, theta: 0.7, alpha: 0.45, beta: 0.6, gamma: 0.15 }, peaks: { alpha: 8.8 },
      sleep: {
        mix: { delta: 1.9, theta: 0.45, alpha: 0.28, beta: 0.08, gamma: 0.02 }, events: { spindle: 0.04 },
        hallmark: 'Extra slow waves, REM suppressed (first half of the night)',
        desc: 'In the first half of the night, alcohol increases slow-wave sleep and suppresses REM. Some studies also report more alpha riding on the delta waves. In the second half, sleep becomes fragmented (Ebrahim et al., 2013).',
      },
    },
    {
      id: 'benzo', group: 'pharm', name: 'Benzodiazepines', changes: { beta: 'up', alpha: 'down' },
      text: 'Drugs such as diazepam or lorazepam strengthen GABA-A inhibition and cause a striking rise in beta activity. The effect is so well known that EEG readers report it as a "medication effect".',
      facts: ['Increased beta (roughly 14–30 Hz) is the classic waking signature', 'During sleep: more spindle-frequency activity and less slow-wave (N3) sleep'],
      refs: ['blume2006', 'borbely1985'],
      mix: { delta: 0.25, theta: 0.3, alpha: 0.3, beta: 1.45, gamma: 0.3 },
      sleep: {
        mix: { delta: 0.5, theta: 0.6, alpha: 0.12, beta: 0.45, gamma: 0.05 }, events: { spindle: 0.5, kcomplex: 0.04 },
        hallmark: 'Many spindles, less deep sleep',
        desc: 'Benzodiazepine hypnotics boost spindle-frequency activity (about 12–15 Hz) and reduce slow-wave sleep. People sleep, but its structure changes (Borbély et al., 1985).',
      },
    },
    {
      id: 'sleepdep', group: 'behavior', name: 'Sleep deprivation', changes: { theta: 'up', delta: 'up', alpha: 'down' },
      text: 'After a night without sleep, the waking EEG shows more theta and delta, especially at the front of the head, and brief "microsleeps" can intrude. Sleep pressure builds as adenosine accumulates.',
      facts: ['Waking theta/alpha power rises steadily the longer you stay awake'],
      refs: ['cajochen1995'],
      mix: { delta: 0.55, theta: 0.9, alpha: 0.35, beta: 0.35, gamma: 0.15 },
    },
    {
      id: 'meditate', group: 'behavior', name: 'Meditation practice', changes: { theta: 'up', alpha: 'up', gamma: 'mixed' },
      text: 'Regular meditation is linked to more alpha and frontal theta during practice. Gamma increases have been reported in long-term practitioners, but they are not found consistently.',
      facts: ['A systematic review found alpha and theta increases to be the most consistent findings', 'High-amplitude gamma was reported in monks with over 10,000 hours of practice (a small sample)'],
      refs: ['lomas2015', 'lutz2004'],
      mix: { delta: 0.25, theta: 0.7, alpha: 0.85, beta: 0.25, gamma: 0.4 },
    },
    {
      id: 'exercise', group: 'behavior', name: 'Aerobic exercise', changes: { alpha: 'up' },
      text: 'After moderate aerobic exercise, studies often report more alpha power, which fits a relaxed yet alert state. Regular exercise is also linked to better sleep and more slow-wave activity.',
      facts: ['A meta-analysis found power increases across several bands during and after exercise, not only in alpha'],
      refs: ['crabbe2004'],
      mix: { delta: 0.2, theta: 0.3, alpha: 0.95, beta: 0.4, gamma: 0.2 },
    },
    {
      id: 'stress', group: 'behavior', name: 'Stress & anxiety', changes: { beta: 'up', alpha: 'down' },
      text: 'Acute stress and anxious rumination go with more beta and less alpha, as the brain stays in "alert" mode. Slow breathing and relaxation techniques can shift this back.',
      facts: ['Findings vary a lot between studies; treat this as a general tendency'],
      refs: [],
      mix: { delta: 0.15, theta: 0.25, alpha: 0.2, beta: 1.1, gamma: 0.45 },
    },
    {
      id: 'aging', group: 'behavior', name: 'Healthy aging', changes: { alpha: 'down', delta: 'down' },
      text: 'With age, the alpha peak slowly shifts to lower frequencies, alpha power falls, and deep slow-wave sleep shrinks. Changes that are much faster or larger can be an early sign of neurodegenerative disease.',
      facts: ['Peak alpha frequency slows gradually across adulthood', 'The aperiodic (1/f) spectrum flattens with age'],
      refs: ['klimesch1999', 'voytek2015'],
      mix: { delta: 0.3, theta: 0.45, alpha: 0.5, beta: 0.35, gamma: 0.15 }, peaks: { alpha: 8.6 },
    },
  ],

  /* ---------------- How the bands were named ---------------- */
  bandHistory: [
    { year: '1929', text: 'Hans Berger publishes the first human EEG. He calls the large ~10 Hz rhythm <b>alpha</b> and the smaller, faster waves <b>beta</b>.', refs: ['berger1929'] },
    { year: '1936', text: 'W. Grey Walter uses <b>delta</b> for the slow waves he found over brain tumours.', refs: ['walter1936'] },
    { year: '1938', text: 'Jasper and Andrews introduce the term <b>gamma</b> for activity faster than beta.', refs: ['jasper1938'] },
    { year: '1944', text: 'Walter and Dovey name <b>theta</b> (4–7 Hz), which they linked to the thalamus.', refs: ['walter1944'] },
    { year: '2017', text: 'The International Federation of Clinical Neurophysiology (IFCN) glossary gives today\'s clinical definitions: delta &lt;4 Hz, theta 4 to &lt;8 Hz, alpha 8–13 Hz, beta 14–30 Hz, gamma &gt;30 Hz.', refs: ['kane2017'] },
    { year: '2020', text: 'IFCN research guidelines recommend also anchoring bands to each person\'s own <b>individual alpha frequency</b>, because a fixed 8–13 Hz window fits some brains better than others.', refs: ['babiloni2020'] },
  ],

  /* ---------------- Band-power ratios ---------------- */
  ratios: [
    {
      id: 'tbr', name: 'Theta / beta', formula: 'θ ÷ β', num: ['theta'], den: ['beta'], tag: 'contested', refs: ['arns2013'],
      up: 'more slow activity than fast: drowsier or under-aroused',
      use: 'Studied for decades as an ADHD marker. Large studies show the group difference is much smaller than first reported.',
    },
    {
      id: 'atr', name: 'Alpha / theta', formula: 'α ÷ θ', num: ['alpha'], den: ['theta'], tag: 'research', refs: ['klimesch1999'],
      up: 'relaxed but awake',
      use: 'Falls as you get drowsy, when theta replaces alpha. Used in vigilance research and in some aging and dementia studies.',
    },
    {
      id: 'dar', name: 'Delta / alpha', formula: 'δ ÷ α', num: ['delta'], den: ['alpha'], tag: 'clinical', refs: ['finnigan2013'],
      up: 'pathological slowing (in an awake person)',
      use: 'After an ischaemic stroke, a higher delta/alpha ratio is linked to worse outcomes. It is one of the most studied quantitative EEG measures in stroke.',
    },
    {
      id: 'dtabr', name: 'Slow / fast', formula: '(δ+θ) ÷ (α+β)', num: ['delta', 'theta'], den: ['alpha', 'beta'], tag: 'clinical', refs: ['finnigan2013'],
      up: 'global slowing',
      use: 'A broad "slowing index" used in stroke, encephalopathy and anaesthesia monitoring research.',
    },
    {
      id: 'eng', name: 'Engagement index', formula: 'β ÷ (α+θ)', num: ['beta'], den: ['alpha', 'theta'], tag: 'research', refs: ['pope1995'],
      up: 'more task engagement',
      use: 'Developed by NASA researchers to adapt automation to a pilot\'s attention. Used in human-factors and neuroergonomics studies.',
    },
  ],

  /* ---------------- Periodic vs aperiodic (FOOOF / specparam) ---------------- */
  fooofScenarios: [
    { name: 'Young adult, eyes closed', p: { chi: 1.5, alphaH: 0.9, alphaF: 10.3, thetaH: 0.15, betaH: 0.25 } },
    { name: 'Older adult', p: { chi: 1.05, alphaH: 0.55, alphaF: 9.0, thetaH: 0.12, betaH: 0.22 } },
    { name: 'Same rhythms, steeper background', p: { chi: 2.3, alphaH: 0.9, alphaF: 10.3, thetaH: 0.15, betaH: 0.25 } },
    { name: 'Drowsy', p: { chi: 1.7, alphaH: 0.25, alphaF: 9.2, thetaH: 0.55, betaH: 0.12 } },
    { name: 'No oscillations (pure 1/f)', p: { chi: 1.5, alphaH: 0, alphaF: 10, thetaH: 0, betaH: 0 } },
  ],

  /* ---------------- Graphoelements you can inject into the simulator ---------------- */
  graphoelements: [
    { id: 'spindle', name: 'Sleep spindle', desc: 'A 0.5–2 s burst at 11–16 Hz that waxes and wanes like a spindle of thread. It is a hallmark of N2 sleep and is generated by thalamo-cortical loops.', refs: ['degennaro2003', 'berry2020'] },
    { id: 'kcomplex', name: 'K-complex', desc: 'A sharp negative wave followed by a slower positive one, lasting at least 0.5 s and largest frontally and centrally. Together with spindles, it defines N2 sleep.', refs: ['berry2020'] },
    { id: 'spike', name: 'Epileptiform spike', desc: 'A sharp transient of 20–70 ms that stands out from the background, often followed by a slow wave. In the right clinical context it suggests a tendency to seizures.', refs: ['kane2017'] },
    { id: 'spikewave', name: '3 Hz spike-and-wave', desc: 'Rhythmic spike-and-wave complexes at about 3 per second across the whole head: the signature of an absence seizure.', refs: ['kane2017'] },
    { id: 'blink', name: 'Eye blink (artifact)', desc: 'Not brain activity. The eye is an electrical dipole, so a blink makes a large, slow deflection that is biggest at the front (Fz) and fades toward the back.', refs: ['uriguen2015'] },
    { id: 'rem', name: 'Rapid eye movement', desc: 'A sharp eye-movement potential seen in REM sleep. Like a blink, it comes from the eyes rather than the brain, and it is strongest frontally.', refs: ['berry2020'] },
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
    { q: 'You compute an FFT on a 2-second window of EEG. What is the frequency resolution?', a: ['2 Hz', '0.5 Hz', '1 Hz', '256 Hz'], c: 1, why: 'Frequency resolution is 1 divided by the window length: 1 / 2 s = 0.5 Hz. Longer windows give finer resolution but blur fast changes in time.' },
    { q: 'Why can a band-power ratio (e.g. theta/beta) change even when no brain rhythm changed?', a: ['Because the electrodes moved', 'A change in the aperiodic (1/f) background shifts power in every band', 'The FFT adds random noise', 'Ratios cannot change without a rhythm change'], c: 1, why: 'A steeper or flatter 1/f background raises or lowers whole bands at once. This is why methods such as FOOOF/specparam separate periodic peaks from the aperiodic background.' },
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
    ['Aperiodic activity', 'The part of the power spectrum that is not an oscillation: a smooth "1/f" background in which power falls as frequency rises. Its slope is called the exponent.'],
    ['Field potential', 'The voltage in brain tissue created by ionic currents flowing across neuron membranes and through the extracellular space. EEG is the field potential seen from the scalp.'],
    ['FOOOF / specparam', '"Fitting oscillations & one over f": a method that splits a power spectrum into an aperiodic background plus periodic peaks (Donoghue et al., 2020).'],
    ['Fourier transform', 'Mathematics showing that any signal can be written as a sum of sine waves. It turns a time series into a spectrum of how much of each frequency is present.'],
    ['Frequency resolution', 'The spacing between frequencies in a spectrum: Δf = 1 / (window length). A 2 s window gives 0.5 Hz resolution.'],
    ['Graphoelement', 'A distinctive EEG waveform that is recognised by its shape, such as a spike, a sleep spindle or a K-complex.'],
    ['Hz (hertz)', 'Cycles per second. A 10 Hz wave repeats 10 times every second, so each cycle lasts 1/10 s = 100 ms.'],
    ['K-complex', 'A large biphasic wave of N2 sleep, lasting at least 0.5 s. It is often triggered by sounds.'],
    ['Periodic activity', 'True rhythmic oscillations, which appear as peaks rising above the aperiodic background in the spectrum.'],
    ['Poisson process', 'Random events that happen at a constant average rate but at unpredictable moments. Neuron spike trains are often modeled this way, and so are the transient events in this simulator.'],
    ['Spectral leakage', 'Power from one frequency "leaking" into neighbouring frequencies because the signal was cut into a finite window. Tapering windows such as Hann reduce it.'],
    ['Window function', 'A taper (rectangular, Hann, Hamming, Blackman…) applied to a segment of signal before the FFT, so that its edges fade to zero.'],
  ],

  /* ---------------- References (APA 7) ----------------
   * Keys are cited from the sections above. `short` is the in-text form.
   */
  refs: {
    acharya2016: { short: 'Acharya et al., 2016', apa: 'Acharya, J. N., Hani, A., Cheek, J., Thirumala, P., & Tsuchida, T. N. (2016). American Clinical Neurophysiology Society Guideline 2: Guidelines for standard electrode position nomenclature. <i>Journal of Clinical Neurophysiology, 33</i>(4), 308–311.', url: 'https://doi.org/10.1097/WNP.0000000000000316' },
    arns2013: { short: 'Arns et al., 2013', apa: 'Arns, M., Conners, C. K., & Kraemer, H. C. (2013). A decade of EEG theta/beta ratio research in ADHD: A meta-analysis. <i>Journal of Attention Disorders, 17</i>(5), 374–383.', url: 'https://doi.org/10.1177/1087054712460087' },
    babiloni2020: { short: 'Babiloni et al., 2020', apa: 'Babiloni, C., Barry, R. J., Başar, E., Blinowska, K. J., Cichocki, A., Drinkenburg, W. H. I. M., … Hallett, M. (2020). International Federation of Clinical Neurophysiology (IFCN) – EEG research workgroup: Recommendations on frequency and topographic analysis of resting state EEG rhythms. Part 1: Applications in clinical research studies. <i>Clinical Neurophysiology, 131</i>(1), 285–307.', url: 'https://doi.org/10.1016/j.clinph.2019.06.234' },
    barry2005: { short: 'Barry et al., 2005', apa: 'Barry, R. J., Rushby, J. A., Wallace, M. J., Clarke, A. R., Johnstone, S. J., & Zlojutro, I. (2005). Caffeine effects on resting-state arousal. <i>Clinical Neurophysiology, 116</i>(11), 2693–2700.', url: 'https://doi.org/10.1016/j.clinph.2005.08.008' },
    barry2007: { short: 'Barry et al., 2007', apa: 'Barry, R. J., Clarke, A. R., Johnstone, S. J., Magee, C. A., & Rushby, J. A. (2007). EEG differences between eyes-closed and eyes-open resting conditions. <i>Clinical Neurophysiology, 118</i>(12), 2765–2773.', url: 'https://doi.org/10.1016/j.clinph.2007.07.028' },
    berger1929: { short: 'Berger, 1929', apa: 'Berger, H. (1929). Über das Elektrenkephalogramm des Menschen. <i>Archiv für Psychiatrie und Nervenkrankheiten, 87</i>(1), 527–570.', url: 'https://doi.org/10.1007/BF01797193' },
    berry2020: { short: 'Berry et al., 2020', apa: 'Berry, R. B., Quan, S. F., Abreu, A. R., Bibbs, M. L., DelRosso, L., Harding, S. M., … Vaughn, B. V. (2020). <i>The AASM manual for the scoring of sleep and associated events: Rules, terminology and technical specifications</i> (Version 2.6). American Academy of Sleep Medicine.', url: 'https://aasm.org/clinical-resources/scoring-manual/' },
    blume2006: { short: 'Blume, 2006', apa: 'Blume, W. T. (2006). Drug effects on EEG. <i>Journal of Clinical Neurophysiology, 23</i>(4), 306–311.', url: '' },
    borbely1985: { short: 'Borbély et al., 1985', apa: 'Borbély, A. A., Mattmann, P., Loepfe, M., Strauch, I., & Lehmann, D. (1985). Effect of benzodiazepine hypnotics on all-night sleep EEG spectra. <i>Human Neurobiology, 4</i>(3), 189–194.', url: '' },
    brown2010: { short: 'Brown et al., 2010', apa: 'Brown, E. N., Lydic, R., & Schiff, N. D. (2010). General anesthesia, sleep, and coma. <i>New England Journal of Medicine, 363</i>(27), 2638–2650.', url: 'https://doi.org/10.1056/NEJMra0808281' },
    buzsaki2012: { short: 'Buzsáki et al., 2012', apa: 'Buzsáki, G., Anastassiou, C. A., & Koch, C. (2012). The origin of extracellular fields and currents—EEG, ECoG, LFP and spikes. <i>Nature Reviews Neuroscience, 13</i>(6), 407–420.', url: 'https://doi.org/10.1038/nrn3241' },
    cajochen1995: { short: 'Cajochen et al., 1995', apa: 'Cajochen, C., Brunner, D. P., Kräuchi, K., Graw, P., & Wirz-Justice, A. (1995). Power density in theta/alpha frequencies of the waking EEG progressively increases during sustained wakefulness. <i>Sleep, 18</i>(10), 890–894.', url: 'https://doi.org/10.1093/sleep/18.10.890' },
    chatrian1985: { short: 'Chatrian et al., 1985', apa: 'Chatrian, G. E., Lettich, E., & Nelson, P. L. (1985). Ten percent electrode system for topographic studies of spontaneous and evoked EEG activities. <i>American Journal of EEG Technology, 25</i>(2), 83–92.', url: '' },
    coan2004: { short: 'Coan & Allen, 2004', apa: 'Coan, J. A., & Allen, J. J. B. (2004). Frontal EEG asymmetry as a moderator and mediator of emotion. <i>Biological Psychology, 67</i>(1–2), 7–50.', url: 'https://doi.org/10.1016/j.biopsycho.2004.03.002' },
    cohen2014: { short: 'Cohen, 2014', apa: 'Cohen, M. X. (2014). <i>Analyzing neural time series data: Theory and practice</i>. MIT Press.', url: '' },
    cooley1965: { short: 'Cooley & Tukey, 1965', apa: 'Cooley, J. W., & Tukey, J. W. (1965). An algorithm for the machine calculation of complex Fourier series. <i>Mathematics of Computation, 19</i>(90), 297–301.', url: 'https://doi.org/10.1090/S0025-5718-1965-0178586-1' },
    crabbe2004: { short: 'Crabbe & Dishman, 2004', apa: 'Crabbe, J. B., & Dishman, R. K. (2004). Brain electrocortical activity during and after exercise: A quantitative synthesis. <i>Psychophysiology, 41</i>(4), 563–574.', url: 'https://doi.org/10.1111/j.1469-8986.2004.00176.x' },
    degennaro2003: { short: 'De Gennaro & Ferrara, 2003', apa: 'De Gennaro, L., & Ferrara, M. (2003). Sleep spindles: An overview. <i>Sleep Medicine Reviews, 7</i>(5), 423–440.', url: 'https://doi.org/10.1053/smrv.2002.0252' },
    donoghue2020: { short: 'Donoghue et al., 2020', apa: 'Donoghue, T., Haller, M., Peterson, E. J., Varma, P., Sebastian, P., Gao, R., Noto, T., Lara, A. H., Wallis, J. D., Knight, R. T., Shestyuk, A., & Voytek, B. (2020). Parameterizing neural power spectra into periodic and aperiodic components. <i>Nature Neuroscience, 23</i>(12), 1655–1665.', url: 'https://doi.org/10.1038/s41593-020-00744-x' },
    ebrahim2013: { short: 'Ebrahim et al., 2013', apa: 'Ebrahim, I. O., Shapiro, C. M., Williams, A. J., & Fenwick, P. B. (2013). Alcohol and sleep I: Effects on normal sleep. <i>Alcoholism: Clinical and Experimental Research, 37</i>(4), 539–549.', url: 'https://doi.org/10.1111/acer.12006' },
    finnigan2013: { short: 'Finnigan & van Putten, 2013', apa: 'Finnigan, S., & van Putten, M. J. A. M. (2013). EEG in ischaemic stroke: Quantitative EEG can uniquely inform (sub-)acute prognoses and clinical management. <i>Clinical Neurophysiology, 124</i>(1), 10–19.', url: 'https://doi.org/10.1016/j.clinph.2012.07.003' },
    fredholm1999: { short: 'Fredholm et al., 1999', apa: 'Fredholm, B. B., Bättig, K., Holmén, J., Nehlig, A., & Zvartau, E. E. (1999). Actions of caffeine in the brain with special reference to factors that contribute to its widespread use. <i>Pharmacological Reviews, 51</i>(1), 83–133.', url: '' },
    galambos1981: { short: 'Galambos et al., 1981', apa: 'Galambos, R., Makeig, S., & Talmachoff, P. J. (1981). A 40-Hz auditory potential recorded from the human scalp. <i>Proceedings of the National Academy of Sciences, 78</i>(4), 2643–2647.', url: 'https://doi.org/10.1073/pnas.78.4.2643' },
    gao2017: { short: 'Gao et al., 2017', apa: 'Gao, R., Peterson, E. J., & Voytek, B. (2017). Inferring synaptic excitation/inhibition balance from field potentials. <i>NeuroImage, 158</i>, 70–78.', url: 'https://doi.org/10.1016/j.neuroimage.2017.06.078' },
    harris1978: { short: 'Harris, 1978', apa: 'Harris, F. J. (1978). On the use of windows for harmonic analysis with the discrete Fourier transform. <i>Proceedings of the IEEE, 66</i>(1), 51–83.', url: 'https://doi.org/10.1109/PROC.1978.10837' },
    jasper1938: { short: 'Jasper & Andrews, 1938', apa: 'Jasper, H. H., & Andrews, H. L. (1938). Electro-encephalography: III. Normal differentiation of occipital and precentral regions in man. <i>Archives of Neurology and Psychiatry, 39</i>(1), 96–115.', url: '' },
    jasper1958: { short: 'Jasper, 1958', apa: 'Jasper, H. H. (1958). The ten-twenty electrode system of the International Federation. <i>Electroencephalography and Clinical Neurophysiology, 10</i>, 371–375.', url: '' },
    jones2016: { short: 'Jones, 2016', apa: 'Jones, S. R. (2016). When brain rhythms aren\'t ‘rhythmic’: Implication for their mechanisms and meaning. <i>Current Opinion in Neurobiology, 40</i>, 72–80.', url: 'https://doi.org/10.1016/j.conb.2016.06.010' },
    kane2017: { short: 'Kane et al., 2017', apa: 'Kane, N., Acharya, J., Beniczky, S., Caboclo, L., Finnigan, S., Kaplan, P. W., Shibasaki, H., Pressler, R., & van Putten, M. J. A. M. (2017). A revised glossary of terms most commonly used by clinical electroencephalographers and updated proposal for the report format of the EEG findings. Revision 2017. <i>Clinical Neurophysiology Practice, 2</i>, 170–185.', url: 'https://doi.org/10.1016/j.cnp.2017.07.002' },
    klimesch1999: { short: 'Klimesch, 1999', apa: 'Klimesch, W. (1999). EEG alpha and theta oscillations reflect cognitive and memory performance: A review and analysis. <i>Brain Research Reviews, 29</i>(2–3), 169–195.', url: 'https://doi.org/10.1016/S0165-0173(98)00056-3' },
    landolt1995: { short: 'Landolt et al., 1995', apa: 'Landolt, H. P., Dijk, D. J., Gaus, S. E., & Borbély, A. A. (1995). Caffeine reduces low-frequency delta activity in the human sleep EEG. <i>Neuropsychopharmacology, 12</i>(3), 229–238.', url: '' },
    lomas2015: { short: 'Lomas et al., 2015', apa: 'Lomas, T., Ivtzan, I., & Fu, C. H. Y. (2015). A systematic review of the neurophysiology of mindfulness on EEG oscillations. <i>Neuroscience &amp; Biobehavioral Reviews, 57</i>, 401–410.', url: 'https://doi.org/10.1016/j.neubiorev.2015.09.018' },
    luck2014: { short: 'Luck, 2014', apa: 'Luck, S. J. (2014). <i>An introduction to the event-related potential technique</i> (2nd ed.). MIT Press.', url: '' },
    lutz2004: { short: 'Lutz et al., 2004', apa: 'Lutz, A., Greischar, L. L., Rawlings, N. B., Ricard, M., & Davidson, R. J. (2004). Long-term meditators self-induce high-amplitude gamma synchrony during mental practice. <i>Proceedings of the National Academy of Sciences, 101</i>(46), 16369–16373.', url: 'https://doi.org/10.1073/pnas.0407401101' },
    naatanen2007: { short: 'Näätänen et al., 2007', apa: 'Näätänen, R., Paavilainen, P., Rinne, T., & Alho, K. (2007). The mismatch negativity (MMN) in basic research of central auditory processing: A review. <i>Clinical Neurophysiology, 118</i>(12), 2544–2590.', url: 'https://doi.org/10.1016/j.clinph.2007.04.026' },
    nunez2006: { short: 'Nunez & Srinivasan, 2006', apa: 'Nunez, P. L., & Srinivasan, R. (2006). <i>Electric fields of the brain: The neurophysics of EEG</i> (2nd ed.). Oxford University Press.', url: '' },
    oostenveld2001: { short: 'Oostenveld & Praamstra, 2001', apa: 'Oostenveld, R., & Praamstra, P. (2001). The five percent electrode system for high-resolution EEG and ERP measurements. <i>Clinical Neurophysiology, 112</i>(4), 713–719.', url: 'https://doi.org/10.1016/S1388-2457(00)00527-7' },
    pfurtscheller1999: { short: 'Pfurtscheller & Lopes da Silva, 1999', apa: 'Pfurtscheller, G., & Lopes da Silva, F. H. (1999). Event-related EEG/MEG synchronization and desynchronization: Basic principles. <i>Clinical Neurophysiology, 110</i>(11), 1842–1857.', url: 'https://doi.org/10.1016/S1388-2457(99)00141-8' },
    picton2003: { short: 'Picton et al., 2003', apa: 'Picton, T. W., John, M. S., Dimitrijevic, A., & Purcell, D. (2003). Human auditory steady-state responses. <i>International Journal of Audiology, 42</i>(4), 177–219.', url: 'https://doi.org/10.3109/14992020309101316' },
    polich2007: { short: 'Polich, 2007', apa: 'Polich, J. (2007). Updating P300: An integrative theory of P3a and P3b. <i>Clinical Neurophysiology, 118</i>(10), 2128–2148.', url: 'https://doi.org/10.1016/j.clinph.2007.04.019' },
    pope1995: { short: 'Pope et al., 1995', apa: 'Pope, A. T., Bogart, E. H., & Bartolome, D. S. (1995). Biocybernetic system evaluates indices of operator engagement in automated task. <i>Biological Psychology, 40</i>(1–2), 187–195.', url: 'https://doi.org/10.1016/0301-0511(95)05116-3' },
    purdon2015: { short: 'Purdon et al., 2015', apa: 'Purdon, P. L., Sampson, A., Pavone, K. J., & Brown, E. N. (2015). Clinical electroencephalography for anesthesiologists: Part I: Background and basic signatures. <i>Anesthesiology, 123</i>(4), 937–960.', url: 'https://doi.org/10.1097/ALN.0000000000000841' },
    rangaswamy2002: { short: 'Rangaswamy et al., 2002', apa: 'Rangaswamy, M., Porjesz, B., Chorlian, D. B., Wang, K., Jones, K. A., Bauer, L. O., … Begleiter, H. (2002). Beta power in the EEG of alcoholics. <i>Biological Psychiatry, 52</i>(8), 831–842.', url: 'https://doi.org/10.1016/S0006-3223(02)01362-8' },
    sinha2016: { short: 'Sinha et al., 2016', apa: 'Sinha, S. R., Sullivan, L., Sabau, D., San-Juan, D., Dombrowski, K. E., Halford, J. J., … Stecker, M. M. (2016). American Clinical Neurophysiology Society Guideline 1: Minimum technical requirements for performing clinical electroencephalography. <i>Journal of Clinical Neurophysiology, 33</i>(4), 303–307.', url: 'https://doi.org/10.1097/WNP.0000000000000308' },
    tanner2015: { short: 'Tanner et al., 2015', apa: 'Tanner, D., Morgan-Short, K., & Luck, S. J. (2015). How inappropriate high-pass filters can produce artifactual effects and incorrect conclusions in ERP studies of language and cognition. <i>Psychophysiology, 52</i>(8), 997–1009.', url: 'https://doi.org/10.1111/psyp.12437' },
    uriguen2015: { short: 'Urigüen & Garcia-Zapirain, 2015', apa: 'Urigüen, J. A., & Garcia-Zapirain, B. (2015). EEG artifact removal—state-of-the-art and guidelines. <i>Journal of Neural Engineering, 12</i>(3), 031001.', url: 'https://doi.org/10.1088/1741-2560/12/3/031001' },
    voytek2015: { short: 'Voytek et al., 2015', apa: 'Voytek, B., Kramer, M. A., Case, J., Lepage, K. Q., Tempesta, Z. R., Knight, R. T., & Gazzaley, A. (2015). Age-related changes in 1/f neural electrophysiological noise. <i>Journal of Neuroscience, 35</i>(38), 13257–13265.', url: 'https://doi.org/10.1523/JNEUROSCI.2332-14.2015' },
    walter1936: { short: 'Walter, 1936', apa: 'Walter, W. G. (1936). The location of cerebral tumours by electro-encephalography. <i>The Lancet, 228</i>(5893), 305–308.', url: '' },
    walter1944: { short: 'Walter & Dovey, 1944', apa: 'Walter, W. G., & Dovey, V. J. (1944). Electro-encephalography in cases of sub-cortical tumour. <i>Journal of Neurology, Neurosurgery, and Psychiatry, 7</i>(3–4), 57–65.', url: 'https://doi.org/10.1136/jnnp.7.3-4.57' },
    welch1967: { short: 'Welch, 1967', apa: 'Welch, P. (1967). The use of fast Fourier transform for the estimation of power spectra: A method based on time averaging over short, modified periodograms. <i>IEEE Transactions on Audio and Electroacoustics, 15</i>(2), 70–73.', url: 'https://doi.org/10.1109/TAU.1967.1161901' },
    widmann2015: { short: 'Widmann et al., 2015', apa: 'Widmann, A., Schröger, E., & Maess, B. (2015). Digital filter design for electrophysiological data – a practical approach. <i>Journal of Neuroscience Methods, 250</i>, 34–46.', url: 'https://doi.org/10.1016/j.jneumeth.2014.08.002' },
  },
};

