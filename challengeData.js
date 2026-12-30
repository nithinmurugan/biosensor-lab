/**
 * BIOSENSOR LAB 2026 - Challenge Gamification Data
 * 5 Stages totaling 100 points
 * 90-100: Biosensor Expert
 * 75-89:  Biomedical Sensor Engineer
 * 50-74:  Biosensor Explorer
 * < 50:   Lab Trainee
 */

export const CHALLENGE_DATA = {
  stage1: {
    id: "stage1",
    title: "Stage 1: Identify Equipment",
    subtitle: "Examine visual hardware schematics, transducer setups, and clinical descriptions to identify the instrument.",
    pointsPerQuestion: 5,
    totalPoints: 20,
    questions: [
      {
        id: "s1_q1",
        prompt: "A clinician attaches two active Ag/AgCl surface electrodes 20 mm apart along the biceps brachii belly and a reference electrode on the olecranon elbow bone to evaluate muscle fatigue and motor unit recruitment. Which diagnostic instrument is being configured?",
        options: [
          { text: "Electromyograph (EMG)", correct: true },
          { text: "Electrooculograph (EOG)", correct: false },
          { text: "Electrochemical Analyzer", correct: false },
          { text: "Pulse Oximeter", correct: false }
        ],
        hint: "Target organ: Skeletal muscle fibers firing Motor Unit Action Potentials (MUAP).",
        explanation: "EMG (Electromyography) records bioelectrical potentials produced by depolarizing skeletal muscle fibers during contraction using bipolar electrode placement along the muscle belly."
      },
      {
        id: "s1_q2",
        prompt: "This device features a dual-wavelength optical probe with a 660 nm Red LED and 940 nm Infrared LED time-multiplexed into a single silicon PIN photodiode placed on a patient's fingertip.",
        options: [
          { text: "Photoplethysmograph (PPG) Heart Rate Band only", correct: false },
          { text: "Dual-Wavelength Pulse Oximeter", correct: true },
          { text: "Ion-Selective Potassium Electrode", correct: false },
          { text: "ISFET pH Sensor", correct: false }
        ],
        hint: "Calculates the ratio of ratios (R) to determine arterial oxygen saturation (SpO₂).",
        explanation: "Pulse Oximeters utilize two distinct optical wavelengths (660 nm where deoxygenated Hb absorbs strongly, and 940 nm where oxygenated HbO₂ absorbs strongly) to calculate arterial oxygen saturation (SpO₂)."
      },
      {
        id: "s1_q3",
        prompt: "An electronic control workstation maintains the potential between a functionalized Working Electrode (WE) and an Ag/AgCl Reference Electrode (RE) at a precise constant voltage by passing all Faradaic current through an auxiliary Counter Electrode (CE). What core hardware circuit is this?",
        options: [
          { text: "3-Electrode Potentiostat", correct: true },
          { text: "Right Leg Driver (RLD)", correct: false },
          { text: "Driven Shield Buffer", correct: false },
          { text: "Galvanic Optical Isolator", correct: false }
        ],
        hint: "Fundamental closed-loop feedback controller used in all electrochemical biosensing.",
        explanation: "A Potentiostat uses an operational amplifier control loop to fix the working-to-reference potential without drawing current through the reference, forcing current via the counter electrode."
      },
      {
        id: "s1_q4",
        prompt: "Electrodes placed at the outer canthi (sides) of the eyes record a +15 to +25 µV shift for every degree of horizontal gaze rotation due to the metabolic standing potential between the cornea (+) and retina (-). Which instrument is this?",
        options: [
          { text: "Electroencephalograph (EEG)", correct: false },
          { text: "Electrooculograph (EOG)", correct: true },
          { text: "Electrocardiograph (ECG)", correct: false },
          { text: "Electrochemical Impedance Spectrometer", correct: false }
        ],
        hint: "Measures corneo-retinal standing dipole to track gaze angle and saccades.",
        explanation: "EOG (Electrooculography) measures the standing electrical dipole formed between the metabolically positive cornea and negative retina to track horizontal and vertical eye movements."
      }
    ]
  },

  stage2: {
    id: "stage2",
    title: "Stage 2: Identify Principle & Biophysics",
    subtitle: "Connect the underlying physical laws, chemical equations, and biophysical mechanisms to biomedical transducers.",
    pointsPerQuestion: 5,
    totalPoints: 20,
    questions: [
      {
        id: "s2_q1",
        prompt: "Which fundamental biophysical law explains how a pulse oximeter relates light attenuation through living vascularized tissue to the concentration and path length of oxygenated and deoxygenated hemoglobin?",
        options: [
          { text: "Beer-Lambert Law (I = I₀ · e^(-ε · C · d))", correct: true },
          { text: "Nernst Equation (E = E⁰ - (RT/nF) ln Q)", correct: false },
          { text: "Cottrell Diffusion Equation (I = n F A C √(D/πt))", correct: false },
          { text: "Einthoven Dipole Field Summation", correct: false }
        ],
        hint: "Relates optical absorbance to molar extinction coefficient, concentration, and optical path length.",
        explanation: "The Beer-Lambert law governs optical absorption in spectrophotometry, enabling pulse oximeters to calculate SpO₂ from differential absorption at 660 nm and 940 nm."
      },
      {
        id: "s2_q2",
        prompt: "In potentiometric sensors such as the Glass pH electrode and Ion-Selective Potassium Electrode (ISE), which thermodynamic equation determines the electromotive force (EMF) generated across the phase-boundary membrane?",
        options: [
          { text: "Randles-Sevcik Equation", correct: false },
          { text: "Nernst / Nikolsky-Eisenman Equation", correct: true },
          { text: "Goldman-Hodgkin-Katz Equation for Action Potentials", correct: false },
          { text: "Poiseuille's Fluid Flow Equation", correct: false }
        ],
        hint: "Generates a theoretical slope of ~59.16 mV per decade change in activity for monovalent ions at 25°C.",
        explanation: "The Nernst equation (extended to Nikolsky-Eisenman for multi-ion selectivity) calculates the phase-boundary potential as a logarithmic function of target ionic activity under zero net current."
      },
      {
        id: "s2_q3",
        prompt: "In a chronoamperometric glucose test strip, a potential step is applied to oxidize H₂O₂. The measured Faradaic current decays over time proportional to 1/√t due to semi-infinite planar diffusion. Which equation models this transient?",
        options: [
          { text: "Cottrell Equation: I(t) = (n · F · A · C · √D) / √(π · t)", correct: true },
          { text: "Arrhenius Reaction Rate Law", correct: false },
          { text: "Michaelis-Menten Steady State Formula", correct: false },
          { text: "Ohm's Dynamic Law: V = I · R(t)", correct: false }
        ],
        hint: "Governs diffusion-controlled current decay at planar electrodes under potential step excitation.",
        explanation: "The Cottrell equation describes the transient current decay under diffusion control following an instantaneous potential step: I(t) ∝ t^(-1/2)."
      },
      {
        id: "s2_q4",
        prompt: "Scalp Electroencephalography (EEG) signals (10–100 µV) are predominantly generated by which cellular mechanism in the cerebral cortex?",
        options: [
          { text: "All-or-none single axonal action potentials traveling down the spinal tract", correct: false },
          { text: "Spatial & temporal summation of synchronized post-synaptic potentials (EPSPs/IPSPs) across vertically oriented cortical pyramidal neurons", correct: true },
          { text: "Thermal noise from cranial blood vessel friction", correct: false },
          { text: "Direct electrical coupling between skull bone osteocytes", correct: false }
        ],
        hint: "Action potentials cancel out due to brief duration and asynchronous timing; slower dendritic potentials summate.",
        explanation: "Scalp EEG represents the spatial and temporal summation of post-synaptic potentials (EPSPs and IPSPs) from thousands of parallel pyramidal neurons oriented perpendicular to the cortical surface."
      }
    ]
  },

  stage3: {
    id: "stage3",
    title: "Stage 3: Match the Waveform",
    subtitle: "Analyze live signal waveforms and match them with their corresponding biomedical sensor and characteristic feature.",
    pointsPerQuestion: 5,
    totalPoints: 20,
    challenges: [
      {
        id: "s3_c1",
        sensorId: "ecg",
        name: "Electrocardiogram (Lead II)",
        waveType: "ecg",
        prompt: "Identify the characteristic peak sequence in this signal containing a P wave (atrial depolarization), sharp QRS complex (ventricular depolarization), and T wave (repolarization).",
        correctTarget: "ECG Cardiac Conduction Trace",
        options: [
          "ECG Cardiac Conduction Trace",
          "PPG Peripheral Blood Volume Pulse",
          "EMG Muscle Interference Pattern",
          "Cyclic Voltammogram (CV) Duck Curve"
        ],
        clue: "Look for the distinct isoelectric baseline interrupted by a sharp 1.5 mV QRS spike followed by a rounded T wave."
      },
      {
        id: "s3_c2",
        sensorId: "ppg",
        name: "Photoplethysmogram (PPG) Pulse",
        waveType: "ppg",
        prompt: "Identify this optical pulsatile waveform displaying a steep systolic upslope, peak blood volume displacement, and a secondary dicrotic notch resulting from aortic valve closure.",
        correctTarget: "PPG Arterial Volume Pulse with Dicrotic Notch",
        options: [
          "PPG Arterial Volume Pulse with Dicrotic Notch",
          "EOG Saccadic Eye Tracking Steps",
          "EEG Occipital Alpha Oscillation (10 Hz)",
          "Chronoamperometric Glucose Decay"
        ],
        clue: "Notice the smooth rhythmic pulsatile beat with a characteristic dip (incisura/dicrotic notch) during diastolic recoil."
      },
      {
        id: "s3_c3",
        sensorId: "echem_analyzer",
        name: "Cyclic Voltammogram (Duck Curve)",
        waveType: "echem",
        prompt: "Identify this famous 'duck-shaped' current-vs-potential hysteretic curve displaying an anodic oxidation peak during forward potential sweep and a cathodic reduction peak during reverse sweep.",
        correctTarget: "Cyclic Voltammogram (Randles-Sevcik Redox Curve)",
        options: [
          "Cyclic Voltammogram (Randles-Sevcik Redox Curve)",
          "Raw EMG Maximum Voluntary Contraction",
          "Potentiometric Nernstian Decade Line",
          "Dual Wavelength SpO₂ Absorption Curve"
        ],
        clue: "Notice the forward oxidation current hump and reversed cathodic peak separated by ~59 mV."
      },
      {
        id: "s3_c4",
        sensorId: "eeg",
        name: "Electroencephalogram (Alpha Wave)",
        waveType: "eeg",
        prompt: "Identify this synchronous 8–13 Hz sinusoidal microvolt rhythm that appears prominently across occipital electrodes (O1/O2) when a subject closes their eyes in relaxed wakefulness.",
        correctTarget: "EEG 10 Hz Occipital Alpha Rhythm",
        options: [
          "EEG 10 Hz Occipital Alpha Rhythm",
          "EOG Horizontal Saccadic Square Wave",
          "High-Frequency EMG Motor Burst",
          "Pulse Oximeter Optical Modulation Ratio"
        ],
        clue: "Notice the rhythmic ~10 cycles/second rhythmic waxing-and-waning envelope."
      }
    ]
  },

  stage4: {
    id: "stage4",
    title: "Stage 4: Match Healthcare Problem & Clinical Triage",
    subtitle: "Select the gold-standard biosensing modality for specific real-world emergency, critical care, and chronic patient cases.",
    pointsPerQuestion: 5,
    totalPoints: 20,
    scenarios: [
      {
        id: "s4_q1",
        patient: "Emergency Triage Patient #104",
        scenario: "A 58-year-old ICU patient with severe systemic sepsis shows signs of tissue hypoperfusion and impending septic shock. The clinical team needs to measure cellular anaerobic metabolism and monitor resuscitation clearance within 3 hours.",
        options: [
          { text: "Enzymatic Amperometric Lactate Biosensor", correct: true },
          { text: "12-Lead Electrocardiograph (ECG)", correct: false },
          { text: "Electrooculography (EOG) Gaze Tracker", correct: false },
          { text: "Surface Electromyograph (sEMG)", correct: false }
        ],
        rationale: "Elevated blood lactate (> 4.0 mM) is the gold-standard biomarker of anaerobic glycolysis caused by tissue hypoperfusion in septic shock; serial lactate measurements assess clearance."
      },
      {
        id: "s4_q2",
        patient: "Chronic Disease Management #219",
        scenario: "A Type 1 diabetic patient requires 24/7 continuous interstitial glucose tracking with automated low-glucose predictive alarms and closed-loop insulin delivery to prevent severe nocturnal hypoglycemia.",
        options: [
          { text: "Subcutaneous Continuous Glucose Monitor (CGM) with Glucose Oxidase", correct: true },
          { text: "Single-lead ECG Smartwatch Band", correct: false },
          { text: "Potentiometric Chloride Ion-Selective Electrode", correct: false },
          { text: "Multi-channel Scalp EEG Cap", correct: false }
        ],
        rationale: "Subcutaneous amperometric CGM sensors using immobilized Glucose Oxidase provide real-time interstitial glucose telemetry every 1–5 minutes to prevent life-threatening hypoglycemia."
      },
      {
        id: "s4_q3",
        patient: "Sleep Medicine & Respiratory Ward #302",
        scenario: "A patient undergoing polysomnography for suspected Obstructive Sleep Apnea (OSA) suffers periodic nocturnal upper airway collapse. Which sensor instantly reveals the resulting systemic arterial desaturation dips below 90%?",
        options: [
          { text: "Dual-Wavelength Pulse Oximeter (SpO₂)", correct: true },
          { text: "Cyclic Voltammetry Electrochemical Analyzer", correct: false },
          { text: "Glass pH Titration Electrode", correct: false },
          { text: "Surface Bipolar EMG Force Sensor", correct: false }
        ],
        rationale: "Continuous dual-wavelength Pulse Oximetry immediately tracks Oxygen Desaturation Index (ODI) and transient arterial hypoxemic dips during apneic episodes."
      },
      {
        id: "s4_q4",
        patient: "Assistive Neuro-Rehabilitation #411",
        scenario: "A patient with late-stage Amyotrophic Lateral Sclerosis (ALS) is completely locked-in with zero limb motor function but retains full voluntary eye movement control. Which biopotential modality can be harnessed to steer an on-screen assistive virtual keyboard?",
        options: [
          { text: "Electrooculography (EOG) Gaze Tracking Interface", correct: true },
          { text: "Finger Photoplethysmography (PPG)", correct: false },
          { text: "Ion-Selective Potassium Electrode", correct: false },
          { text: "Skin Surface Galvanic Lactate Patch", correct: false }
        ],
        rationale: "EOG captures the corneo-retinal standing potential shifts during horizontal and vertical saccades, translating voluntary eye movements into discrete keyboard typing and cursor navigation."
      }
    ]
  },

  stage5: {
    id: "stage5",
    title: "Stage 5: Build a Simple Sensing System",
    subtitle: "Architect the complete biomedical signal acquisition chain from raw physiological transducer to filtered digital telemetry.",
    pointsPerChallenge: 10,
    totalPoints: 20,
    challenges: [
      {
        id: "build_ecg",
        title: "Challenge A: Build a 3-Lead Diagnostic ECG Acquisition Chain",
        goal: "Assemble the correct sequence of electronic stages to acquire a clean 1 mV ECG biopotential while eliminating 50/60 Hz mains hum and electrode motion drift.",
        targetSlots: [
          { index: 0, label: "Stage 1: Transducer", type: "sensor", expectedId: "ecg_transducer" },
          { index: 1, label: "Stage 2: Front-End Amplification", type: "amplifier", expectedId: "in_amp_rld" },
          { index: 2, label: "Stage 3: Analog Filtering", type: "filter", expectedId: "ecg_filter" },
          { index: 3, label: "Stage 4: Digitization & Processing", type: "adc_mcu", expectedId: "sigma_delta_mcu" },
          { index: 4, label: "Stage 5: Output / Telemetry", type: "output", expectedId: "ble_cloud" }
        ],
        palette: [
          { id: "ecg_transducer", name: "Ag/AgCl Skin Electrodes (RA, LA, LL)", category: "sensor", icon: "fa-heart-pulse" },
          { id: "optical_transducer", name: "660nm/940nm Dual LED + Photodiode", category: "sensor", icon: "fa-fingerprint" },
          { id: "in_amp_rld", name: "Instrumentation Amp (CMRR > 110dB) + Right Leg Drive (RLD)", category: "amplifier", icon: "fa-microchip" },
          { id: "tia_amp", name: "Transimpedance Amp (TIA) with Picoamp Virtual Ground", category: "amplifier", icon: "fa-bolt" },
          { id: "ecg_filter", name: "0.05 Hz High-Pass + 150 Hz Low-Pass + 50/60Hz Active Notch", category: "filter", icon: "fa-filter" },
          { id: "optical_filter", name: "0.5 Hz – 20 Hz Optical Bandpass + Ambient Light Canceller", category: "filter", icon: "fa-sun" },
          { id: "sigma_delta_mcu", name: "24-Bit Sigma-Delta ADC @ 1 kSPS + DSP QRS Detector", category: "adc_mcu", icon: "fa-calculator" },
          { id: "ble_cloud", name: "BLE 5.3 Telemetry + Real-Time Bedside Display", category: "output", icon: "fa-wifi" }
        ],
        successExplanation: "Outstanding! The Ag/AgCl electrodes convert ionic currents; the In-Amp with RLD rejects common-mode 50/60 Hz noise; the diagnostic bandpass (0.05–150 Hz) and notch remove DC baseline wander and high-frequency interference; and the 24-bit ADC digitizes clean ECG telemetry."
      },
      {
        id: "build_glucose",
        title: "Challenge B: Build a Wearable Amperometric Glucose Biosensor",
        goal: "Assemble the correct signal conditioning and transducing path for a continuous glucose monitor (CGM).",
        targetSlots: [
          { index: 0, label: "Stage 1: Bioreceptor / Transducer", type: "sensor", expectedId: "god_hydrogel" },
          { index: 1, label: "Stage 2: Electrochemical Cell Bias", type: "amplifier", expectedId: "potentiostat_tia" },
          { index: 2, label: "Stage 3: Analog Signal Conditioning", type: "filter", expectedId: "cgm_antialiasing" },
          { index: 3, label: "Stage 4: Quantization & Temp Comp", type: "adc_mcu", expectedId: "mcu_temp_cottrell" },
          { index: 4, label: "Stage 5: Output / Alert System", type: "output", expectedId: "cgm_ble_alert" }
        ],
        palette: [
          { id: "god_hydrogel", name: "Glucose Oxidase (GOD) Membrane on Pt Working Electrode", category: "sensor", icon: "fa-cubes-stacked" },
          { id: "ise_valinomycin", name: "Valinomycin Plasticized PVC Membrane", category: "sensor", icon: "fa-atom" },
          { id: "potentiostat_tia", name: "Miniaturized 3-Electrode Potentiostat + Virtual Ground TIA", category: "amplifier", icon: "fa-microchip" },
          { id: "in_amp_rld", name: "High-Gain Instrumentation Amp with RLD", category: "amplifier", icon: "fa-bolt" },
          { id: "cgm_antialiasing", name: "Low-Pass Anti-Aliasing Filter (fc = 5 Hz) + Permselective Barrier", category: "filter", icon: "fa-filter" },
          { id: "mcu_temp_cottrell", name: "16-Bit Low-Power ADC + NTC Temperature Compensation & Cottrell DSP", category: "adc_mcu", icon: "fa-calculator" },
          { id: "cgm_ble_alert", name: "NFC / BLE Transmitter to Smartphone CGM App with Hypo Alarms", category: "output", icon: "fa-mobile-screen" }
        ],
        successExplanation: "Perfect design! Immobilized Glucose Oxidase generates H₂O₂ proportional to glucose; the potentiostat biases the electrode while the TIA reads nanoampere Faradaic current; low-pass filtering rejects RF noise; temperature-compensated DSP converts current to mg/dL; and BLE transmits real-time glucose updates."
      }
    ]
  },

  ranks: [
    {
      minScore: 90,
      maxScore: 100,
      title: "Biosensor Expert",
      badge: "🏆",
      tierColor: "#10b981",
      rankClass: "rank-expert",
      description: "Master level competency across biopotential electrophysiology, optical spectroscopy, potentiometric ISEs, and multi-technique electrochemical instrumentation."
    },
    {
      minScore: 75,
      maxScore: 89,
      title: "Biomedical Sensor Engineer",
      badge: "🥇",
      tierColor: "#06b6d4",
      rankClass: "rank-engineer",
      description: "Advanced engineering grasp of biomedical instrumentation architectures, noise-cancellation (RLD, TIA), and clinical diagnostic signal chains."
    },
    {
      minScore: 50,
      maxScore: 74,
      title: "Biosensor Explorer",
      badge: "🔬",
      tierColor: "#f59e0b",
      rankClass: "rank-explorer",
      description: "Solid foundational knowledge of vital signs transducers and biopotential signals with great potential for advanced biomedical circuit mastery."
    },
    {
      minScore: 0,
      maxScore: 49,
      title: "Lab Trainee",
      badge: "🧪",
      tierColor: "#ec4899",
      rankClass: "rank-trainee",
      description: "Initiated into the biomedical sensing domain. Review the interactive equipment lab visualizers to level up your laboratory rank!"
    }
  ]
};
