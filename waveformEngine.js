/**
 * BIOSENSOR LAB 2026 - Real-Time Waveform & Oscilloscope Simulation Engine
 * Generates accurate physiological biopotentials, optical pulse waves,
 * potentiometric calibration curves, chronoamperometry transients, and cyclic voltammograms.
 */

import { soundManager } from './audioEngine.js';

export class WaveformEngine {
  constructor(canvasElement, config) {
    this.canvas = canvasElement;
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.config = config || {};
    this.type = config.type || 'ecg';
    this.params = { ...config.params };
    
    this.time = 0;
    this.dataPoints = [];
    this.maxPoints = 400;
    this.isRunning = true;
    this.animId = null;

    this.lastBeatTime = 0;

    this.init();
  }

  init() {
    this.resize();
    this.start();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = rect.width * (window.devicePixelRatio || 1);
    this.canvas.height = rect.height * (window.devicePixelRatio || 1);
    this.ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    this.cssWidth = rect.width;
    this.cssHeight = rect.height;
  }

  updateParam(key, value) {
    this.params[key] = value;
  }

  start() {
    this.isRunning = true;
    const loop = () => {
      if (!this.isRunning) return;
      this.time += 0.016; // ~60fps
      this.render();
      this.animId = requestAnimationFrame(loop);
    };
    this.animId = requestAnimationFrame(loop);
  }

  stop() {
    this.isRunning = false;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
  }

  render() {
    if (!this.canvas || !this.ctx) return;
    const w = this.cssWidth;
    const h = this.cssHeight;

    this.ctx.clearRect(0, 0, w, h);

    // Draw Oscilloscope Grid / Reticle
    this.drawReticle(w, h);

    // Render specific waveform by type
    switch (this.type) {
      case 'ecg':
        this.renderECG(w, h);
        break;
      case 'ppg':
        this.renderPPG(w, h);
        break;
      case 'pulseox':
        this.renderPulseOx(w, h);
        break;
      case 'emg':
        this.renderEMG(w, h);
        break;
      case 'eeg':
        this.renderEEG(w, h);
        break;
      case 'eog':
        this.renderEOG(w, h);
        break;
      case 'glucose':
        this.renderGlucose(w, h);
        break;
      case 'lactate':
        this.renderLactate(w, h);
        break;
      case 'ph':
        this.renderPH(w, h);
        break;
      case 'ise':
        this.renderISE(w, h);
        break;
      case 'potentiostat':
        this.renderPotentiostat(w, h);
        break;
      case 'echem':
        this.renderEchem(w, h);
        break;
      default:
        this.renderGenericSine(w, h);
    }
  }

  drawReticle(w, h) {
    this.ctx.save();
    this.ctx.fillStyle = '#060a12';
    this.ctx.fillRect(0, 0, w, h);

    // Grid lines
    this.ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
    this.ctx.lineWidth = 1;
    const gridX = 40;
    const gridY = 30;

    for (let x = 0; x <= w; x += gridX) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, h);
      this.ctx.stroke();
    }
    for (let y = 0; y <= h; y += gridY) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(w, y);
      this.ctx.stroke();
    }

    // Center crosshair
    this.ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
    this.ctx.setLineDash([2, 2]);
    this.ctx.beginPath();
    this.ctx.moveTo(0, h / 2);
    this.ctx.lineTo(w, h / 2);
    this.ctx.stroke();
    this.ctx.setLineDash([]);
    this.ctx.restore();
  }

  // 1. ECG (Electrocardiogram)
  renderECG(w, h) {
    const hr = this.params.hr || 72;
    const noiseLevel = (this.params.noise || 10) / 100;
    const notchOn = this.params.notch !== false;
    const period = 60 / hr; // seconds per cardiac cycle
    const midY = h * 0.55;
    const scale = h * 0.38;

    // Shift point buffer
    const tCycle = this.time % period;
    const phase = tCycle / period;

    // Detect R-wave peak for sound
    if (phase > 0.38 && phase < 0.42 && (this.time - this.lastBeatTime > period * 0.8)) {
      this.lastBeatTime = this.time;
      soundManager.playHeartbeat();
    }

    let yVal = 0;
    // P wave (phase 0.15 - 0.25)
    if (phase > 0.15 && phase < 0.25) {
      const pPhase = (phase - 0.15) / 0.10;
      yVal += 0.15 * Math.sin(pPhase * Math.PI);
    }
    // Q wave (phase 0.35 - 0.38)
    else if (phase >= 0.35 && phase < 0.38) {
      const qPhase = (phase - 0.35) / 0.03;
      yVal -= 0.12 * Math.sin(qPhase * Math.PI);
    }
    // R wave (phase 0.38 - 0.43)
    else if (phase >= 0.38 && phase < 0.43) {
      const rPhase = (phase - 0.38) / 0.05;
      yVal += 1.0 * Math.sin(rPhase * Math.PI);
    }
    // S wave (phase 0.43 - 0.47)
    else if (phase >= 0.43 && phase < 0.47) {
      const sPhase = (phase - 0.43) / 0.04;
      yVal -= 0.25 * Math.sin(sPhase * Math.PI);
    }
    // T wave (phase 0.60 - 0.78)
    else if (phase > 0.60 && phase < 0.78) {
      const tPhase = (phase - 0.60) / 0.18;
      yVal += 0.30 * Math.sin(tPhase * Math.PI);
    }

    // Noise artifact
    let noise = (Math.random() - 0.5) * noiseLevel * 0.35;
    if (!notchOn) {
      noise += Math.sin(this.time * 2 * Math.PI * 60) * 0.15; // 60Hz powerline hum
    }
    yVal += noise;

    this.dataPoints.push(midY - yVal * scale);
    if (this.dataPoints.length > w) {
      this.dataPoints.shift();
    }

    // Draw lead trace
    this.ctx.save();
    this.ctx.strokeStyle = '#f43f5e';
    this.ctx.lineWidth = 2;
    this.ctx.shadowColor = '#f43f5e';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();
    for (let i = 0; i < this.dataPoints.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.dataPoints[i]);
      else this.ctx.lineTo(i, this.dataPoints[i]);
    }
    this.ctx.stroke();

    // Telemetry label
    this.ctx.shadowBlur = 0;
    this.ctx.font = '11px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#f43f5e';
    this.ctx.fillText(`LEAD II | HR: ${hr} BPM | GAIN: 10mm/mV | FILTER: ${notchOn ? '0.05-150Hz + NOTCH' : 'RAW UNFILTERED'}`, 15, 22);
    this.ctx.restore();
  }

  // 2. PPG (Photoplethysmogram)
  renderPPG(w, h) {
    const hr = this.params.hr || 75;
    const stiffness = (this.params.stiffness || 20) / 100;
    const period = 60 / hr;
    const midY = h * 0.52;
    const scale = h * 0.36;

    const tCycle = this.time % period;
    const phase = tCycle / period;

    let yVal = 0;
    // Systolic wave
    yVal += Math.exp(-Math.pow((phase - 0.22) / 0.12, 2)) * 1.0;
    // Dicrotic notch & diastolic wave
    const dicroticAmp = 0.45 * (1 - stiffness * 0.6);
    yVal += Math.exp(-Math.pow((phase - 0.46) / 0.14, 2)) * dicroticAmp;
    // Baseline exponential decay
    yVal *= Math.exp(-phase * 1.4);

    this.dataPoints.push(midY - (yVal - 0.3) * scale);
    if (this.dataPoints.length > w) {
      this.dataPoints.shift();
    }

    this.ctx.save();
    this.ctx.strokeStyle = '#06b6d4';
    this.ctx.lineWidth = 2.2;
    this.ctx.shadowColor = '#06b6d4';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();
    for (let i = 0; i < this.dataPoints.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.dataPoints[i]);
      else this.ctx.lineTo(i, this.dataPoints[i]);
    }
    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
    this.ctx.font = '11px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#06b6d4';
    this.ctx.fillText(`PPG AC PULSE | PR: ${hr} BPM | ART. STIFFNESS: ${Math.round(stiffness * 100)}% | DICROTIC NOTCH: ACTIVE`, 15, 22);
    this.ctx.restore();
  }

  // 3. Pulse Oximeter (Dual Wavelength 660nm Red & 940nm IR)
  renderPulseOx(w, h) {
    const spo2 = this.params.spo2 || 98;
    const hr = this.params.hr || 72;
    const period = 60 / hr;
    const phase = (this.time % period) / period;

    // Calculate modulation ratio R based on SpO2: SpO2 ~ (110 - 25*R)
    const R = Math.max(0.4, (110 - spo2) / 25);
    const redScale = 0.5 * R;
    const irScale = 0.5;

    const baseWave = Math.exp(-Math.pow((phase - 0.22) / 0.12, 2)) + 0.4 * Math.exp(-Math.pow((phase - 0.46) / 0.14, 2));

    const yRed = (h * 0.40) - (baseWave * redScale * h * 0.35);
    const yIR = (h * 0.72) - (baseWave * irScale * h * 0.35);

    if (!this.redBuffer) this.redBuffer = [];
    if (!this.irBuffer) this.irBuffer = [];

    this.redBuffer.push(yRed);
    this.irBuffer.push(yIR);
    if (this.redBuffer.length > w) {
      this.redBuffer.shift();
      this.irBuffer.shift();
    }

    this.ctx.save();
    // Draw 660nm Red trace
    this.ctx.strokeStyle = '#ef4444';
    this.ctx.lineWidth = 1.8;
    this.ctx.shadowColor = '#ef4444';
    this.ctx.shadowBlur = 6;
    this.ctx.beginPath();
    for (let i = 0; i < this.redBuffer.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.redBuffer[i]);
      else this.ctx.lineTo(i, this.redBuffer[i]);
    }
    this.ctx.stroke();

    // Draw 940nm IR trace
    this.ctx.strokeStyle = '#38bdf8';
    this.ctx.shadowColor = '#38bdf8';
    this.ctx.beginPath();
    for (let i = 0; i < this.irBuffer.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.irBuffer[i]);
      else this.ctx.lineTo(i, this.irBuffer[i]);
    }
    this.ctx.stroke();

    // SpO2 HUD Readout
    this.ctx.shadowBlur = 0;
    this.ctx.font = 'bold 16px "Outfit", sans-serif';
    this.ctx.fillStyle = spo2 < 90 ? '#f43f5e' : '#38bdf8';
    this.ctx.fillText(`SpO₂: ${spo2}%`, 15, 26);
    this.ctx.font = '11px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText(`PR: ${hr} BPM | R-Ratio: ${R.toFixed(2)} | RED (660nm) vs IR (940nm)`, 110, 24);
    this.ctx.restore();
  }

  // 4. EMG (Electromyogram)
  renderEMG(w, h) {
    const force = (this.params.force || 45) / 100;
    const fatigue = (this.params.fatigue || 10) / 100;
    const showRMS = this.params.envelope !== false;
    const midY = h * 0.52;

    // Higher force = higher density & amplitude of firing MUAPs
    const amp = force * (h * 0.42);
    // Fatigue reduces conduction velocity, shifting frequency lower
    const freqFactor = 1.0 - fatigue * 0.45;

    let rawEMG = 0;
    if (force > 0.05) {
      for (let k = 1; k <= 7; k++) {
        rawEMG += (Math.random() - 0.5) * amp * (0.35 / k) * Math.sin(this.time * 60 * k * freqFactor);
      }
      rawEMG += (Math.random() - 0.5) * (amp * 0.4);
    } else {
      rawEMG = (Math.random() - 0.5) * 3; // Resting electrical silence
    }

    this.dataPoints.push(midY + rawEMG);
    if (!this.rmsBuffer) this.rmsBuffer = [];
    const currentRMS = Math.abs(rawEMG) * 0.85;
    this.rmsBuffer.push(midY - currentRMS * 1.3);

    if (this.dataPoints.length > w) {
      this.dataPoints.shift();
      this.rmsBuffer.shift();
    }

    this.ctx.save();
    // Raw EMG spikes
    this.ctx.strokeStyle = '#eab308';
    this.ctx.lineWidth = 1.2;
    this.ctx.beginPath();
    for (let i = 0; i < this.dataPoints.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.dataPoints[i]);
      else this.ctx.lineTo(i, this.dataPoints[i]);
    }
    this.ctx.stroke();

    // Smoothed RMS Envelope
    if (showRMS && force > 0.05) {
      this.ctx.strokeStyle = '#f43f5e';
      this.ctx.lineWidth = 2.4;
      this.ctx.shadowColor = '#f43f5e';
      this.ctx.shadowBlur = 8;
      this.ctx.beginPath();
      for (let i = 0; i < this.rmsBuffer.length; i += 3) {
        if (i === 0) this.ctx.moveTo(i, this.rmsBuffer[i]);
        else this.ctx.lineTo(i, this.rmsBuffer[i]);
      }
      this.ctx.stroke();
    }

    this.ctx.shadowBlur = 0;
    this.ctx.font = '11px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#eab308';
    this.ctx.fillText(`sEMG | MVC FORCE: ${Math.round(force * 100)}% | FATIGUE SHIFT: ${Math.round(fatigue * 100)}% | RMS ENVELOPE: ${showRMS ? 'ON' : 'OFF'}`, 15, 22);
    this.ctx.restore();
  }

  // 5. EEG (Electroencephalogram)
  renderEEG(w, h) {
    const state = this.params.state || 'Alpha (Relaxed/Eyes Closed)';
    const noiseLevel = (this.params.noise || 15) / 100;
    const midY = h * 0.52;
    const scale = h * 0.32;

    let wave = 0;
    if (state.includes('Alpha')) {
      // 10 Hz rhythm with waxing-waning envelope
      const env = Math.sin(this.time * 2) * 0.4 + 0.6;
      wave = Math.sin(this.time * 2 * Math.PI * 10.2) * 0.5 * env + Math.sin(this.time * 2 * Math.PI * 9.8) * 0.3;
    } else if (state.includes('Beta')) {
      // 18-24 Hz low amplitude desynchronized
      wave = Math.sin(this.time * 2 * Math.PI * 18) * 0.22 + Math.sin(this.time * 2 * Math.PI * 24) * 0.18;
    } else if (state.includes('Theta')) {
      // 5-6 Hz moderate amplitude
      wave = Math.sin(this.time * 2 * Math.PI * 5.5) * 0.65;
    } else if (state.includes('Delta')) {
      // 1.5 Hz large slow wave
      wave = Math.sin(this.time * 2 * Math.PI * 1.5) * 1.1;
    } else if (state.includes('Epileptic')) {
      // 3 Hz generalized spike-and-wave discharge
      const phase = (this.time * 3) % 1;
      if (phase < 0.15) wave = Math.sin((phase / 0.15) * Math.PI) * 1.8; // Sharp spike
      else wave = -Math.sin(((phase - 0.15) / 0.85) * Math.PI) * 0.9; // Dome wave
    }

    // Occasional blink artifact
    if (noiseLevel > 0.1 && Math.sin(this.time * 1.2) > 0.96) {
      wave += Math.sin(this.time * 15) * noiseLevel * 2.5;
    }

    wave += (Math.random() - 0.5) * 0.08;

    this.dataPoints.push(midY - wave * scale);
    if (this.dataPoints.length > w) {
      this.dataPoints.shift();
    }

    this.ctx.save();
    this.ctx.strokeStyle = '#a855f7';
    this.ctx.lineWidth = 1.8;
    this.ctx.shadowColor = '#a855f7';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();
    for (let i = 0; i < this.dataPoints.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.dataPoints[i]);
      else this.ctx.lineTo(i, this.dataPoints[i]);
    }
    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
    this.ctx.font = '11px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#a855f7';
    this.ctx.fillText(`EEG CHANNEL (O1-Cz) | RHYTHM: ${state} | 50 µV/div`, 15, 22);
    this.ctx.restore();
  }

  // 6. EOG (Electrooculogram)
  renderEOG(w, h) {
    const mode = this.params.mode || 'Horizontal Saccades (Left/Right)';
    const midY = h * 0.52;
    const scale = h * 0.35;

    let eogVal = 0;
    if (mode.includes('Saccades')) {
      const step = Math.floor(this.time * 0.8) % 4;
      const targetPos = [-0.8, 0, 0.8, 0][step];
      eogVal = targetPos;
    } else if (mode.includes('Smooth Pursuit')) {
      eogVal = Math.sin(this.time * 1.5) * 0.75;
    } else if (mode.includes('Reading')) {
      const lineProgress = (this.time * 0.7) % 1;
      eogVal = -0.7 + lineProgress * 1.4; // gradual scan right, rapid return saccade
    } else if (mode.includes('Blinks')) {
      const isBlink = Math.sin(this.time * 2.5) > 0.85;
      eogVal = isBlink ? 1.3 : 0;
    }

    eogVal += (Math.random() - 0.5) * 0.04;

    this.dataPoints.push(midY - eogVal * scale);
    if (this.dataPoints.length > w) {
      this.dataPoints.shift();
    }

    this.ctx.save();
    this.ctx.strokeStyle = '#10b981';
    this.ctx.lineWidth = 2.0;
    this.ctx.shadowColor = '#10b981';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();
    for (let i = 0; i < this.dataPoints.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.dataPoints[i]);
      else this.ctx.lineTo(i, this.dataPoints[i]);
    }
    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
    this.ctx.font = '11px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#10b981';
    this.ctx.fillText(`EOG GAZE TELEMETRY | PATTERN: ${mode} | ~20 µV/deg`, 15, 22);
    this.ctx.restore();
  }

  // 7. Glucose Biosensor (Chronoamperometry Cottrell Decay Curve)
  renderGlucose(w, h) {
    const conc = this.params.glucoseConc || 120; // mg/dL
    const gen = this.params.generation || '2nd Gen (Ferrocene/Osmium Mediator)';
    const margin = 45;
    const plotW = w - margin * 2;
    const plotH = h - margin * 2;

    this.ctx.save();
    // Draw axes
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(margin, margin);
    this.ctx.lineTo(margin, h - margin);
    this.ctx.lineTo(w - margin, h - margin);
    this.ctx.stroke();

    // Axis labels
    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText('Current I (µA)', 10, margin - 10);
    this.ctx.fillText('Time t (sec) →', w - margin - 80, h - margin + 25);
    this.ctx.fillText('0s', margin - 5, h - margin + 15);
    this.ctx.fillText('5s (Read Window)', margin + plotW * 0.75, h - margin + 15);

    // Plot Cottrell curve: I(t) = k * conc / sqrt(t)
    const factor = (conc / 100) * 18;
    this.ctx.strokeStyle = '#f97316';
    this.ctx.lineWidth = 2.4;
    this.ctx.shadowColor = '#f97316';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();

    for (let x = 0; x < plotW; x += 2) {
      const t = 0.1 + (x / plotW) * 5.0; // 0.1 to 5.1 sec
      const current = factor / Math.sqrt(t) + 1.5;
      const y = (h - margin) - Math.min(plotH - 10, current * (plotH / 35));
      if (x === 0) this.ctx.moveTo(margin + x, y);
      else this.ctx.lineTo(margin + x, y);
    }
    this.ctx.stroke();

    // Readout marker at 5.0s
    const tRead = 5.0;
    const iRead = (factor / Math.sqrt(tRead) + 1.5).toFixed(2);
    const readX = margin + plotW * 0.85;
    const readY = (h - margin) - (factor / Math.sqrt(tRead) + 1.5) * (plotH / 35);

    this.ctx.fillStyle = '#f43f5e';
    this.ctx.beginPath();
    this.ctx.arc(readX, readY, 5, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = '#f97316';
    this.ctx.font = 'bold 12px "JetBrains Mono", monospace';
    this.ctx.fillText(`I(5s) = ${iRead} µA → [Glucose] = ${conc} mg/dL (${(conc / 18.018).toFixed(1)} mM)`, margin + 10, margin + 20);
    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText(`Sensor: ${gen} | Cottrell Decay: I ∝ t^(-1/2)`, margin + 10, margin + 36);
    this.ctx.restore();
  }

  // 8. Lactate Biosensor (Dynamic Amperometry & Exercise Threshold)
  renderLactate(w, h) {
    const lactate = this.params.lactateConc || 3.0; // mM
    const margin = 45;
    const plotW = w - margin * 2;
    const plotH = h - margin * 2;

    this.ctx.save();
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(margin, margin);
    this.ctx.lineTo(margin, h - margin);
    this.ctx.lineTo(w - margin, h - margin);
    this.ctx.stroke();

    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText('Blood Lactate (mM)', 10, margin - 10);
    this.ctx.fillText('Exercise Intensity (Watts) →', w - margin - 150, h - margin + 25);

    // Draw exponential lactate curve
    this.ctx.strokeStyle = '#ec4899';
    this.ctx.lineWidth = 2.4;
    this.ctx.shadowColor = '#ec4899';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();

    for (let x = 0; x < plotW; x += 2) {
      const watts = 50 + (x / plotW) * 350;
      // Exponential rise after anaerobic threshold ~200W
      const curveLactate = 1.0 + Math.exp((watts - 220) / 45);
      const y = (h - margin) - Math.min(plotH - 10, (curveLactate / 20) * plotH);
      if (x === 0) this.ctx.moveTo(margin + x, y);
      else this.ctx.lineTo(margin + x, y);
    }
    this.ctx.stroke();

    // Anaerobic threshold boundary line at 4.0 mM
    const y4mM = (h - margin) - (4.0 / 20) * plotH;
    this.ctx.strokeStyle = 'rgba(234, 179, 8, 0.6)';
    this.ctx.setLineDash([4, 4]);
    this.ctx.beginPath();
    this.ctx.moveTo(margin, y4mM);
    this.ctx.lineTo(w - margin, y4mM);
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = '#eab308';
    this.ctx.fillText('4.0 mM Anaerobic Threshold (OBLA)', margin + 10, y4mM - 6);

    this.ctx.fillStyle = '#ec4899';
    this.ctx.font = 'bold 12px "JetBrains Mono", monospace';
    this.ctx.fillText(`Target Lactate: ${lactate.toFixed(1)} mM | Status: ${lactate > 4 ? 'METABOLIC ACIDOSIS / OBLA' : 'NORMAL AEROBIC'}`, margin + 10, margin + 20);
    this.ctx.restore();
  }

  // 9. pH Sensor (Nernstian Potential Calibration Line)
  renderPH(w, h) {
    const ph = this.params.phVal || 7.40;
    const temp = this.params.temp || 37;
    const margin = 45;
    const plotW = w - margin * 2;
    const plotH = h - margin * 2;

    // Nernst slope = 2.303 * R * (temp + 273.15) / F * 1000 mV
    const slope = (0.1984 * (temp + 273.15)).toFixed(2); // ~59.16 @ 25C, ~61.54 @ 37C
    const emf = (-(ph - 7.0) * slope).toFixed(1);

    this.ctx.save();
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(margin, margin);
    this.ctx.lineTo(margin, h - margin);
    this.ctx.lineTo(w - margin, h - margin);
    this.ctx.stroke();

    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText('Potential EMF (mV)', 10, margin - 10);
    this.ctx.fillText('pH Value (0 – 14) →', w - margin - 120, h - margin + 25);

    // Zero EMF axis line
    const zeroY = margin + plotH / 2;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    this.ctx.beginPath();
    this.ctx.moveTo(margin, zeroY);
    this.ctx.lineTo(w - margin, zeroY);
    this.ctx.stroke();

    // Calibration line from pH 0 to 14
    this.ctx.strokeStyle = '#059669';
    this.ctx.lineWidth = 2.4;
    this.ctx.shadowColor = '#059669';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();

    for (let x = 0; x <= plotW; x += 5) {
      const curPH = (x / plotW) * 14.0;
      const curEMF = -(curPH - 7.0) * slope;
      // map EMF range [-420, +420] to [0, plotH]
      const y = zeroY - (curEMF / 450) * (plotH / 2);
      if (x === 0) this.ctx.moveTo(margin + x, y);
      else this.ctx.lineTo(margin + x, y);
    }
    this.ctx.stroke();

    // Active operating point
    const activeX = margin + (ph / 14.0) * plotW;
    const activeY = zeroY - (emf / 450) * (plotH / 2);

    this.ctx.fillStyle = '#10b981';
    this.ctx.beginPath();
    this.ctx.arc(activeX, activeY, 6, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.shadowBlur = 0;
    this.ctx.font = 'bold 12px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#10b981';
    this.ctx.fillText(`pH: ${ph.toFixed(2)} | EMF: ${emf} mV | Slope: -${slope} mV/pH @ ${temp}°C`, margin + 10, margin + 20);
    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText(`Isopotential Point: 0 mV @ pH 7.00 | Nernst: E = E⁰ - 2.303(RT/F)·pH`, margin + 10, margin + 36);
    this.ctx.restore();
  }

  // 10. Ion-Selective Electrode (Potentiometric Decade Curve)
  renderISE(w, h) {
    const ionType = this.params.ionType || 'Potassium (K+) - Valinomycin';
    const conc = this.params.ionConc || 4.2; // mM
    const isDivalent = ionType.includes('Calcium');
    const slope = isDivalent ? 29.58 : 59.16;

    const margin = 45;
    const plotW = w - margin * 2;
    const plotH = h - margin * 2;

    this.ctx.save();
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(margin, margin);
    this.ctx.lineTo(margin, h - margin);
    this.ctx.lineTo(w - margin, h - margin);
    this.ctx.stroke();

    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText('EMF (mV)', 10, margin - 10);
    this.ctx.fillText('log [Ion Activity] (Decades) →', w - margin - 180, h - margin + 25);

    // Plot decade slope
    this.ctx.strokeStyle = '#6366f1';
    this.ctx.lineWidth = 2.4;
    this.ctx.shadowColor = '#6366f1';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();

    for (let x = 0; x <= plotW; x += 5) {
      const decade = 1 + (x / plotW) * 4; // 10^-5 to 10^-1 M
      const emf = (decade - 2.5) * slope;
      const y = (h - margin) - (emf + 50) * (plotH / 250);
      if (x === 0) this.ctx.moveTo(margin + x, y);
      else this.ctx.lineTo(margin + x, y);
    }
    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = '#6366f1';
    this.ctx.font = 'bold 12px "JetBrains Mono", monospace';
    this.ctx.fillText(`Target: ${ionType} | [Ion] = ${conc.toFixed(1)} mM`, margin + 10, margin + 20);
    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText(`Nernstian Slope: +${slope} mV/decade | Nikolsky-Eisenman Selectivity > 10,000:1`, margin + 10, margin + 36);
    this.ctx.restore();
  }

  // 11. Potentiostat (3-Electrode Control Loop & Step Response)
  renderPotentiostat(w, h) {
    const vset = this.params.vset || 400; // mV
    const midY = h * 0.52;

    // Transient potential step and charging current
    const phase = (this.time * 0.8) % 1;
    const stepApplied = phase > 0.2;
    const vRef = stepApplied ? vset : 0;
    const iCap = stepApplied ? Math.exp(-(phase - 0.2) * 12) * 1.5 + 0.35 : 0.05;

    this.dataPoints.push(midY - (vRef / 1000) * (h * 0.35));
    if (!this.iBuffer) this.iBuffer = [];
    this.iBuffer.push(midY - iCap * (h * 0.35));

    if (this.dataPoints.length > w) {
      this.dataPoints.shift();
      this.iBuffer.shift();
    }

    this.ctx.save();
    // Reference Potential V_RE trace
    this.ctx.strokeStyle = '#84cc16';
    this.ctx.lineWidth = 2.0;
    this.ctx.beginPath();
    for (let i = 0; i < this.dataPoints.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.dataPoints[i]);
      else this.ctx.lineTo(i, this.dataPoints[i]);
    }
    this.ctx.stroke();

    // Working Current I_WE trace
    this.ctx.strokeStyle = '#06b6d4';
    this.ctx.lineWidth = 1.6;
    this.ctx.setLineDash([3, 2]);
    this.ctx.beginPath();
    for (let i = 0; i < this.iBuffer.length; i++) {
      if (i === 0) this.ctx.moveTo(i, this.iBuffer[i]);
      else this.ctx.lineTo(i, this.iBuffer[i]);
    }
    this.ctx.stroke();
    this.ctx.setLineDash([]);

    this.ctx.font = '11px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#84cc16';
    this.ctx.fillText(`POTENTIOSTAT FEEDBACK | V_SET: ${vset} mV | RE IMPEDANCE > 10 TΩ | I_WE: MEASURING`, 15, 22);
    this.ctx.restore();
  }

  // 12. Electrochemical Analyzer (Cyclic Voltammogram Duck Curve)
  renderEchem(w, h) {
    const scanRate = this.params.scanRate || 100; // mV/s
    const conc = this.params.concentration || 5; // mM
    const margin = 45;
    const plotW = w - margin * 2;
    const plotH = h - margin * 2;

    // Randles-Sevcik peak current scaling: Ip ∝ C * sqrt(v)
    const ipScale = (conc / 5) * Math.sqrt(scanRate / 100);

    this.ctx.save();
    this.ctx.strokeStyle = '#475569';
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(margin, margin);
    this.ctx.lineTo(margin, h - margin);
    this.ctx.lineTo(w - margin, h - margin);
    this.ctx.stroke();

    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText('Current I (µA)', 10, margin - 10);
    this.ctx.fillText('Potential E (V vs Ag/AgCl) →', w - margin - 160, h - margin + 25);

    const midY = margin + plotH / 2;
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    this.ctx.beginPath();
    this.ctx.moveTo(margin, midY);
    this.ctx.lineTo(w - margin, midY);
    this.ctx.stroke();

    // Draw famous Duck CV Curve (Forward Oxidation + Reverse Reduction)
    this.ctx.strokeStyle = '#14b8a6';
    this.ctx.lineWidth = 2.4;
    this.ctx.shadowColor = '#14b8a6';
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();

    const nPoints = 200;
    // Forward sweep
    for (let i = 0; i <= nPoints; i++) {
      const frac = i / nPoints;
      const x = margin + frac * plotW;
      // Anodic peak around frac 0.65
      const peak = Math.exp(-Math.pow((frac - 0.65) / 0.12, 2)) * 1.2 * ipScale;
      const baseline = (frac - 0.5) * 0.3;
      const y = midY - (peak + baseline) * (plotH * 0.38);
      if (i === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    }
    // Reverse sweep
    for (let i = nPoints; i >= 0; i--) {
      const frac = i / nPoints;
      const x = margin + frac * plotW;
      // Cathodic peak around frac 0.45
      const peak = Math.exp(-Math.pow((frac - 0.45) / 0.12, 2)) * 1.2 * ipScale;
      const baseline = (frac - 0.5) * 0.3;
      const y = midY + (peak - baseline) * (plotH * 0.38);
      this.ctx.lineTo(x, y);
    }
    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
    this.ctx.fillStyle = '#14b8a6';
    this.ctx.font = 'bold 12px "JetBrains Mono", monospace';
    this.ctx.fillText(`Cyclic Voltammetry (CV) | Scan Rate v: ${scanRate} mV/s | Conc: ${conc} mM`, margin + 10, margin + 20);
    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#94a3b8';
    this.ctx.fillText(`ΔEp = 59 mV / n (Reversible) | Randles-Sevcik: Ip ∝ n^(3/2)·A·D^(1/2)·C·v^(1/2)`, margin + 10, margin + 36);
    this.ctx.restore();
  }

  renderGenericSine(w, h) {
    const midY = h * 0.5;
    this.ctx.strokeStyle = '#06b6d4';
    this.ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const y = midY + Math.sin(x * 0.05 + this.time * 5) * 20;
      if (x === 0) this.ctx.moveTo(x, y);
      else this.ctx.lineTo(x, y);
    }
    this.ctx.stroke();
  }
}
