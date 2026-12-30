/**
 * BIOSENSOR LAB 2026 - 5-Stage Biomedical Sensing Challenge Engine
 * Manages gamified gameplay, live scoring out of 100, waveform matching, circuit builder, and rank certificate generation.
 */

import { CHALLENGE_DATA } from '../data/challengeData.js';
import { WaveformEngine } from './waveformEngine.js';
import { soundManager } from './audioEngine.js';

export class ChallengeGame {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentStageIndex = 0;
    this.stageKeys = ['stage1', 'stage2', 'stage3', 'stage4', 'stage5'];
    this.stageScores = {
      stage1: 0,
      stage2: 0,
      stage3: 0,
      stage4: 0,
      stage5: 0
    };
    this.totalScore = 0;
    this.circuitSlots = {}; // Stage 5 slots state
    this.activeMiniWaveforms = [];

    this.init();
  }

  init() {
    this.render();
  }

  getTotalScore() {
    return Object.values(this.stageScores).reduce((a, b) => a + b, 0);
  }

  render() {
    if (!this.container) return;
    this.cleanupMiniWaveforms();

    const stageKey = this.stageKeys[this.currentStageIndex];
    const totalScore = this.getTotalScore();

    this.container.innerHTML = `
      <div class="challenge-arena">
        <!-- Arena Header & Score Telemetry -->
        <div class="challenge-telemetry-bar">
          <div class="telemetry-left">
            <div class="telemetry-pulse-icon">
              <i class="fa-solid fa-gamepad"></i>
            </div>
            <div>
              <span class="telemetry-label">BIOMEDICAL SENSING CHALLENGE</span>
              <h3 class="telemetry-stage-title">STAGE ${this.currentStageIndex + 1} OF 5: ${CHALLENGE_DATA[stageKey].title.split(':')[1] || CHALLENGE_DATA[stageKey].title}</h3>
            </div>
          </div>

          <div class="telemetry-right">
            <div class="score-display-card">
              <span class="score-title">TOTAL SCORE</span>
              <span class="score-value" id="hud-total-score">${totalScore} <small>/ 100</small></span>
            </div>
          </div>
        </div>

        <!-- Stage Progress Stepper -->
        <div class="stage-stepper">
          ${this.stageKeys.map((key, idx) => `
            <button class="stage-step-btn ${idx === this.currentStageIndex ? 'active' : ''} ${idx < this.currentStageIndex ? 'completed' : ''}" data-index="${idx}">
              <span class="step-num">${idx < this.currentStageIndex ? '✓' : idx + 1}</span>
              <span class="step-text">${CHALLENGE_DATA[key].title.split(':')[0]}</span>
              <span class="step-pts">${this.stageScores[key]} / ${CHALLENGE_DATA[key].totalPoints} pts</span>
            </button>
          `).join('')}
        </div>

        <!-- Stage Content Area -->
        <div class="stage-content-body" id="stage-content-body">
          <!-- Render dynamic stage content -->
        </div>
      </div>
    `;

    // Bind stage navigation buttons
    this.container.querySelectorAll('.stage-step-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetIdx = parseInt(e.currentTarget.dataset.index);
        this.goToStage(targetIdx);
      });
    });

    // Render active stage
    const bodyEl = document.getElementById('stage-content-body');
    if (stageKey === 'stage1' || stageKey === 'stage2') {
      this.renderMCQStage(bodyEl, CHALLENGE_DATA[stageKey], stageKey);
    } else if (stageKey === 'stage3') {
      this.renderWaveformMatchStage(bodyEl, CHALLENGE_DATA.stage3);
    } else if (stageKey === 'stage4') {
      this.renderClinicalStage(bodyEl, CHALLENGE_DATA.stage4);
    } else if (stageKey === 'stage5') {
      this.renderCircuitBuilderStage(bodyEl, CHALLENGE_DATA.stage5);
    }
  }

  goToStage(index) {
    soundManager.playClick();
    this.currentStageIndex = index;
    this.render();
  }

  cleanupMiniWaveforms() {
    this.activeMiniWaveforms.forEach(w => w.stop());
    this.activeMiniWaveforms = [];
  }

  // ----------------------------------------------------
  // STAGES 1 & 2: MCQ Identification & Principles
  // ----------------------------------------------------
  renderMCQStage(container, stageData, stageKey) {
    container.innerHTML = `
      <div class="stage-intro-banner">
        <h4>${stageData.title}</h4>
        <p>${stageData.subtitle}</p>
      </div>

      <div class="questions-deck">
        ${stageData.questions.map((q, qIdx) => `
          <div class="question-card" id="qcard-${q.id}">
            <div class="qcard-header">
              <span class="q-badge">Question ${qIdx + 1}</span>
              <span class="q-pts">${stageData.pointsPerQuestion} Points</span>
            </div>
            <p class="q-prompt">${q.prompt}</p>
            <div class="q-options-grid">
              ${q.options.map((opt, optIdx) => `
                <button class="q-opt-btn" data-qid="${q.id}" data-idx="${optIdx}" data-correct="${opt.correct}">
                  <span class="opt-key">${String.fromCharCode(65 + optIdx)}</span>
                  <span class="opt-val">${opt.text}</span>
                </button>
              `).join('')}
            </div>
            <div class="q-hint-row">
              <span class="q-hint-toggle" data-hint="${q.hint}"><i class="fa-solid fa-lightbulb"></i> Need a hint?</span>
              <span class="q-hint-text hidden"></span>
            </div>
            <div class="q-feedback-box hidden"></div>
          </div>
        `).join('')}
      </div>

      <div class="stage-footer-actions">
        ${this.currentStageIndex < this.stageKeys.length - 1 ? `
          <button class="stage-next-btn" id="stage-next-btn">
            <span>Next Stage</span>
            <i class="fa-solid fa-arrow-right"></i>
          </button>
        ` : `
          <button class="stage-finish-btn" id="stage-finish-btn">
            <i class="fa-solid fa-trophy"></i>
            <span>Calculate Final Competency Rank</span>
          </button>
        `}
      </div>
    `;

    // Bind Hints
    container.querySelectorAll('.q-hint-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        soundManager.playClick();
        const hintText = e.currentTarget.parentElement.querySelector('.q-hint-text');
        hintText.textContent = e.currentTarget.dataset.hint;
        hintText.classList.remove('hidden');
        e.currentTarget.style.display = 'none';
      });
    });

    // Bind Options
    container.querySelectorAll('.q-opt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const card = e.currentTarget.closest('.question-card');
        const qid = e.currentTarget.dataset.qid;
        const isCorrect = e.currentTarget.dataset.correct === 'true';
        const questionObj = stageData.questions.find(q => q.id === qid);
        const feedbackBox = card.querySelector('.q-feedback-box');

        // Disable all options in this card
        card.querySelectorAll('.q-opt-btn').forEach(b => b.disabled = true);

        if (isCorrect) {
          soundManager.playCorrect();
          btn.classList.add('correct');
          this.stageScores[stageKey] = Math.min(stageData.totalPoints, this.stageScores[stageKey] + stageData.pointsPerQuestion);
          feedbackBox.className = 'q-feedback-box success';
          feedbackBox.innerHTML = `
            <div class="feedback-header"><i class="fa-solid fa-circle-check"></i> Correct! +${stageData.pointsPerQuestion} Pts</div>
            <p>${questionObj.explanation}</p>
          `;
        } else {
          soundManager.playWrong();
          btn.classList.add('wrong');
          // Highlight the right one
          card.querySelectorAll('.q-opt-btn').forEach(b => {
            if (b.dataset.correct === 'true') b.classList.add('correct');
          });
          feedbackBox.className = 'q-feedback-box error';
          feedbackBox.innerHTML = `
            <div class="feedback-header"><i class="fa-solid fa-triangle-exclamation"></i> Incorrect</div>
            <p>${questionObj.explanation}</p>
          `;
        }

        feedbackBox.classList.remove('hidden');
        this.updateHUDScore();
      });
    });

    // Bind next stage button
    const nextBtn = document.getElementById('stage-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.goToStage(this.currentStageIndex + 1));
    }
  }

  // ----------------------------------------------------
  // STAGE 3: Match Waveforms (Live Canvas Oscilloscopes)
  // ----------------------------------------------------
  renderWaveformMatchStage(container, stageData) {
    container.innerHTML = `
      <div class="stage-intro-banner">
        <h4>${stageData.title}</h4>
        <p>${stageData.subtitle}</p>
      </div>

      <div class="waveform-match-grid">
        ${stageData.challenges.map((item, idx) => `
          <div class="waveform-match-card" id="wcard-${item.id}">
            <div class="wmatch-header">
              <span class="wmatch-badge">Oscilloscope Sweep ${idx + 1}</span>
              <span class="wmatch-pts">5 Points</span>
            </div>
            
            <div class="wmatch-canvas-box">
              <canvas id="wmatch-canvas-${item.id}" class="wmatch-canvas"></canvas>
            </div>

            <p class="wmatch-prompt">${item.prompt}</p>
            <div class="wmatch-clue"><i class="fa-solid fa-magnifying-glass"></i> ${item.clue}</div>

            <div class="wmatch-select-area">
              <label for="wselect-${item.id}">Select Matching Biomedical Signal Pattern:</label>
              <select id="wselect-${item.id}" class="wmatch-select" data-cid="${item.id}" data-correct="${item.correctTarget}">
                <option value="">-- Choose matching signal pattern --</option>
                ${item.options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}
              </select>
            </div>

            <div class="wmatch-feedback hidden"></div>
          </div>
        `).join('')}
      </div>

      <div class="stage-footer-actions">
        <button class="stage-next-btn" id="stage-next-btn">
          <span>Next Stage: Clinical Triage</span>
          <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    `;

    // Initialize the 4 mini live waveforms
    stageData.challenges.forEach(item => {
      const canvasEl = document.getElementById(`wmatch-canvas-${item.id}`);
      if (canvasEl) {
        const engine = new WaveformEngine(canvasEl, {
          type: item.waveType,
          params: { hr: 72, force: 60, state: 'Alpha (Relaxed/Eyes Closed)', scanRate: 120 }
        });
        this.activeMiniWaveforms.push(engine);
      }
    });

    // Bind dropdown selectors
    container.querySelectorAll('.wmatch-select').forEach(select => {
      select.addEventListener('change', (e) => {
        const selectedVal = e.target.value;
        const correctVal = e.target.dataset.correct;
        const card = e.target.closest('.waveform-match-card');
        const feedback = card.querySelector('.wmatch-feedback');

        if (!selectedVal) return;

        select.disabled = true;

        if (selectedVal === correctVal) {
          soundManager.playCorrect();
          select.classList.add('correct');
          this.stageScores.stage3 = Math.min(20, this.stageScores.stage3 + 5);
          feedback.className = 'wmatch-feedback success';
          feedback.innerHTML = `<i class="fa-solid fa-circle-check"></i> <strong>Matched Correctly!</strong> +5 Points`;
        } else {
          soundManager.playWrong();
          select.classList.add('wrong');
          feedback.className = 'wmatch-feedback error';
          feedback.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> <strong>Incorrect:</strong> This trace is ${correctVal}`;
        }
        feedback.classList.remove('hidden');
        this.updateHUDScore();
      });
    });

    const nextBtn = document.getElementById('stage-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.goToStage(this.currentStageIndex + 1));
    }
  }

  // ----------------------------------------------------
  // STAGE 4: Healthcare Problem & Clinical Triage
  // ----------------------------------------------------
  renderClinicalStage(container, stageData) {
    container.innerHTML = `
      <div class="stage-intro-banner">
        <h4>${stageData.title}</h4>
        <p>${stageData.subtitle}</p>
      </div>

      <div class="clinical-deck">
        ${stageData.scenarios.map((sc, idx) => `
          <div class="clinical-case-card" id="ccard-${sc.id}">
            <div class="ccard-header">
              <div class="ccard-patient-tag">
                <i class="fa-solid fa-bed-pulse"></i>
                <span>${sc.patient}</span>
              </div>
              <span class="ccard-pts">5 Points</span>
            </div>
            
            <div class="ccard-body">
              <div class="ccard-scenario-box">
                <i class="fa-solid fa-quote-left quote-icon"></i>
                <p>${sc.scenario}</p>
              </div>

              <div class="ccard-options-list">
                ${sc.options.map((opt, optIdx) => `
                  <button class="ccard-opt-btn" data-cid="${sc.id}" data-idx="${optIdx}" data-correct="${opt.correct}">
                    <span class="opt-num">${optIdx + 1}</span>
                    <span class="opt-text">${opt.text}</span>
                  </button>
                `).join('')}
              </div>

              <div class="ccard-feedback hidden"></div>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="stage-footer-actions">
        <button class="stage-next-btn" id="stage-next-btn">
          <span>Next Stage: Build a Sensing System</span>
          <i class="fa-solid fa-arrow-right"></i>
        </button>
      </div>
    `;

    // Bind clinical option buttons
    container.querySelectorAll('.ccard-opt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const card = e.currentTarget.closest('.clinical-case-card');
        const cid = e.currentTarget.dataset.cid;
        const isCorrect = e.currentTarget.dataset.correct === 'true';
        const scenarioObj = stageData.scenarios.find(s => s.id === cid);
        const feedback = card.querySelector('.ccard-feedback');

        card.querySelectorAll('.ccard-opt-btn').forEach(b => b.disabled = true);

        if (isCorrect) {
          soundManager.playCorrect();
          btn.classList.add('correct');
          this.stageScores.stage4 = Math.min(20, this.stageScores.stage4 + 5);
          feedback.className = 'ccard-feedback success';
          feedback.innerHTML = `
            <div class="feedback-header"><i class="fa-solid fa-circle-check"></i> Optimal Clinical Choice! (+5 Pts)</div>
            <p>${scenarioObj.rationale}</p>
          `;
        } else {
          soundManager.playWrong();
          btn.classList.add('wrong');
          card.querySelectorAll('.ccard-opt-btn').forEach(b => {
            if (b.dataset.correct === 'true') b.classList.add('correct');
          });
          feedback.className = 'ccard-feedback error';
          feedback.innerHTML = `
            <div class="feedback-header"><i class="fa-solid fa-triangle-exclamation"></i> Suboptimal Clinical Sensing Choice</div>
            <p>${scenarioObj.rationale}</p>
          `;
        }

        feedback.classList.remove('hidden');
        this.updateHUDScore();
      });
    });

    const nextBtn = document.getElementById('stage-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.goToStage(this.currentStageIndex + 1));
    }
  }

  // ----------------------------------------------------
  // STAGE 5: Build a Simple Sensing System (Interactive Circuit Assembler)
  // ----------------------------------------------------
  renderCircuitBuilderStage(container, stageData) {
    container.innerHTML = `
      <div class="stage-intro-banner">
        <h4>${stageData.title}</h4>
        <p>${stageData.subtitle}</p>
      </div>

      <div class="builder-challenges-deck">
        ${stageData.challenges.map((ch, chIdx) => `
          <div class="builder-card" id="builder-${ch.id}">
            <div class="builder-header">
              <span class="builder-badge">Challenge ${chIdx + 1} of 2</span>
              <h4>${ch.title}</h4>
              <span class="builder-pts">10 Points</span>
            </div>
            
            <p class="builder-goal"><i class="fa-solid fa-bullseye"></i> ${ch.goal}</p>

            <!-- 5 Assembly Target Slots -->
            <div class="circuit-slots-row" id="slots-row-${ch.id}">
              ${ch.targetSlots.map(slot => `
                <div class="circuit-slot" data-slot-index="${slot.index}" data-expected="${slot.expectedId}" data-filled="false">
                  <span class="slot-label">${slot.label}</span>
                  <div class="slot-dropzone">
                    <span class="drop-placeholder"><i class="fa-solid fa-plus"></i> Slot Stage</span>
                  </div>
                </div>
              `).join('')}
            </div>

            <!-- Palette of Available Components -->
            <div class="palette-area">
              <h5>Available Circuit & Sensor Modules (Click to place in next empty slot):</h5>
              <div class="palette-grid" id="palette-${ch.id}">
                ${ch.palette.map(item => `
                  <button class="palette-item-btn" data-item-id="${item.id}" data-category="${item.category}">
                    <i class="fa-solid ${item.icon}"></i>
                    <span>${item.name}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Action bar -->
            <div class="builder-action-bar">
              <button class="reset-slots-btn" data-chid="${ch.id}"><i class="fa-solid fa-rotate-left"></i> Reset Circuit</button>
              <button class="validate-circuit-btn" data-chid="${ch.id}"><i class="fa-solid fa-bolt"></i> Test & Verify Signal Chain</button>
            </div>

            <div class="builder-feedback hidden" id="feedback-${ch.id}"></div>
          </div>
        `).join('')}
      </div>

      <div class="stage-footer-actions">
        <button class="stage-finish-btn" id="stage-finish-btn">
          <i class="fa-solid fa-trophy"></i>
          <span>View Final Lab Competency Certificate</span>
        </button>
      </div>
    `;

    // Circuit slotting mechanics
    stageData.challenges.forEach(ch => {
      const palette = container.querySelector(`#palette-${ch.id}`);
      const slotsRow = container.querySelector(`#slots-row-${ch.id}`);
      const resetBtn = container.querySelector(`button.reset-slots-btn[data-chid="${ch.id}"]`);
      const testBtn = container.querySelector(`button.validate-circuit-btn[data-chid="${ch.id}"]`);
      const feedback = container.querySelector(`#feedback-${ch.id}`);

      let placedItems = [];

      // Click palette item to put in next available slot
      palette.querySelectorAll('.palette-item-btn').forEach(itemBtn => {
        itemBtn.addEventListener('click', () => {
          soundManager.playClick();
          const itemId = itemBtn.dataset.itemId;
          const itemObj = ch.palette.find(p => p.id === itemId);

          // Find first empty slot
          const emptySlot = slotsRow.querySelector('.circuit-slot[data-filled="false"]');
          if (emptySlot) {
            emptySlot.dataset.filled = "true";
            emptySlot.dataset.currentId = itemId;
            emptySlot.querySelector('.slot-dropzone').innerHTML = `
              <div class="slotted-item">
                <i class="fa-solid ${itemObj.icon}"></i>
                <span>${itemObj.name}</span>
              </div>
            `;
            itemBtn.disabled = true;
            placedItems.push(itemId);
          }
        });
      });

      // Reset button
      resetBtn.addEventListener('click', () => {
        soundManager.playClick();
        slotsRow.querySelectorAll('.circuit-slot').forEach(slot => {
          slot.dataset.filled = "false";
          delete slot.dataset.currentId;
          slot.querySelector('.slot-dropzone').innerHTML = `<span class="drop-placeholder"><i class="fa-solid fa-plus"></i> Slot Stage</span>`;
        });
        palette.querySelectorAll('.palette-item-btn').forEach(btn => btn.disabled = false);
        placedItems = [];
        feedback.classList.add('hidden');
      });

      // Test & Verify Circuit
      testBtn.addEventListener('click', () => {
        const slots = slotsRow.querySelectorAll('.circuit-slot');
        let allFilled = true;
        let isCorrect = true;

        slots.forEach(slot => {
          if (slot.dataset.filled !== "true") {
            allFilled = false;
          } else if (slot.dataset.currentId !== slot.dataset.expected) {
            isCorrect = false;
          }
        });

        if (!allFilled) {
          soundManager.playWrong();
          feedback.className = 'builder-feedback error';
          feedback.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <strong>Incomplete Signal Chain:</strong> Fill all 5 stages from transducer to output telemetry.`;
          feedback.classList.remove('hidden');
          return;
        }

        testBtn.disabled = true;

        if (isCorrect) {
          soundManager.playVictory();
          this.stageScores.stage5 = Math.min(20, this.stageScores.stage5 + 10);
          feedback.className = 'builder-feedback success';
          feedback.innerHTML = `
            <div class="feedback-header"><i class="fa-solid fa-circle-check"></i> Circuit Test Passed! +10 Points</div>
            <p>${ch.successExplanation}</p>
          `;
        } else {
          soundManager.playWrong();
          feedback.className = 'builder-feedback error';
          feedback.innerHTML = `
            <div class="feedback-header"><i class="fa-solid fa-triangle-exclamation"></i> Signal Distortion Detected</div>
            <p>The stages are out of sequence or mismatched (e.g. attempting to filter biopotentials with an optical filter, or placing TIA before electrode). Review signal conditioning theory and try resetting!</p>
          `;
        }
        feedback.classList.remove('hidden');
        this.updateHUDScore();
      });
    });

    // Finish challenge button
    const finishBtn = document.getElementById('stage-finish-btn');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => {
        soundManager.playVictory();
        this.showFinalCertificateModal();
      });
    }
  }

  updateHUDScore() {
    const total = this.getTotalScore();
    const hudEl = document.getElementById('hud-total-score');
    if (hudEl) {
      hudEl.innerHTML = `${total} <small>/ 100</small>`;
    }
    // Update step buttons pts
    this.stageKeys.forEach(k => {
      const stepBtn = this.container.querySelector(`.stage-step-btn[data-index="${this.stageKeys.indexOf(k)}"] .step-pts`);
      if (stepBtn) {
        stepBtn.textContent = `${this.stageScores[k]} / ${CHALLENGE_DATA[k].totalPoints} pts`;
      }
    });
  }

  showFinalCertificateModal() {
    const totalScore = this.getTotalScore();
    let rank = CHALLENGE_DATA.ranks[3]; // Lab Trainee
    for (const r of CHALLENGE_DATA.ranks) {
      if (totalScore >= r.minScore && totalScore <= r.maxScore) {
        rank = r;
        break;
      }
    }

    const modal = document.createElement('div');
    modal.className = 'certificate-modal-backdrop';
    modal.innerHTML = `
      <div class="certificate-modal-card">
        <button class="cert-close-btn" id="cert-close-btn"><i class="fa-solid fa-xmark"></i></button>

        <div class="certificate-paper" id="certificate-paper">
          <div class="cert-border">
            <div class="cert-header">
              <div class="cert-logo-row">
                <i class="fa-solid fa-microchip cert-icon"></i>
                <span class="cert-lab-name">BIOSENSOR LAB 2026</span>
                <i class="fa-solid fa-dna cert-icon"></i>
              </div>
              <h2 class="cert-main-title">CERTIFICATE OF BIOMEDICAL SENSING COMPETENCY</h2>
              <p class="cert-subtitle">Department of Biomedical Engineering & Biosensing Systems</p>
            </div>

            <div class="cert-body">
              <p class="cert-present-text">This is proudly presented to certify that</p>
              <div class="cert-name-input-box">
                <input type="text" id="cert-student-name" class="cert-name-input" value="Biomedical Engineering Student" placeholder="Enter Your Name">
              </div>
              <p class="cert-eval-text">has successfully completed the comprehensive 5-Stage Biosensor & Biomedical Sensing Laboratory Challenge, demonstrating mastery in biopotential electrophysiology, optical pulse spectrophotometry, potentiometric ISE transducers, and electrochemical potentiostat architectures.</p>

              <!-- Score & Rank Tier Box -->
              <div class="cert-rank-box" style="border-color: ${rank.tierColor};">
                <div class="cert-badge-large">${rank.badge}</div>
                <div class="cert-rank-info">
                  <span class="cert-rank-label">OFFICIAL LABORATORY RANK</span>
                  <h3 class="cert-rank-title" style="color: ${rank.tierColor};">${rank.title}</h3>
                  <p class="cert-rank-desc">${rank.description}</p>
                </div>
                <div class="cert-score-seal">
                  <span class="seal-score">${totalScore}</span>
                  <span class="seal-max">/ 100 PTS</span>
                </div>
              </div>

              <!-- Score Breakdown Grid -->
              <div class="cert-breakdown-row">
                <div class="bdown-item"><span>Equipment ID:</span> <strong>${this.stageScores.stage1}/20</strong></div>
                <div class="bdown-item"><span>Principles:</span> <strong>${this.stageScores.stage2}/20</strong></div>
                <div class="bdown-item"><span>Waveforms:</span> <strong>${this.stageScores.stage3}/20</strong></div>
                <div class="bdown-item"><span>Clinical Cases:</span> <strong>${this.stageScores.stage4}/20</strong></div>
                <div class="bdown-item"><span>Circuit Builder:</span> <strong>${this.stageScores.stage5}/20</strong></div>
              </div>

              <div class="cert-footer-row">
                <div class="cert-sig-box">
                  <span class="cert-sig-line"></span>
                  <span class="sig-title">Prof. Biosensing & Instrumentation</span>
                  <span class="sig-inst">Virtual Biomedical Sensing Laboratory 2026</span>
                </div>
                <div class="cert-date-box">
                  <span class="cert-sig-line"></span>
                  <span class="sig-title">Date of Examination</span>
                  <span class="sig-inst">${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Certificate Action Buttons -->
        <div class="cert-actions-bar">
          <button class="cert-print-btn" id="cert-print-btn">
            <i class="fa-solid fa-print"></i> Print / Save Certificate PDF
          </button>
          <button class="cert-restart-btn" id="cert-restart-btn">
            <i class="fa-solid fa-rotate-right"></i> Retake Laboratory Challenge
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Event bindings
    modal.querySelector('#cert-close-btn').addEventListener('click', () => modal.remove());
    modal.querySelector('#cert-print-btn').addEventListener('click', () => {
      window.print();
    });
    modal.querySelector('#cert-restart-btn').addEventListener('click', () => {
      modal.remove();
      this.stageScores = { stage1: 0, stage2: 0, stage3: 0, stage4: 0, stage5: 0 };
      this.currentStageIndex = 0;
      this.render();
    });
  }
}
