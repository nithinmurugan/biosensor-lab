/**
 * BIOSENSOR LAB 2026 - Equipment Gallery & Deep-Dive Learning Panel
 * Renders the 12 equipment cards, manages search & filter, and controls the 10-step interactive modal.
 */

import { EQUIPMENT_DATA } from '../data/equipmentData.js';
import { WaveformEngine } from './waveformEngine.js';
import { soundManager } from './audioEngine.js';

export class EquipmentViewer {
  constructor(containerId, modalId) {
    this.container = document.getElementById(containerId);
    this.modal = document.getElementById(modalId);
    this.activeWaveformEngine = null;
    this.currentEquipment = null;
    this.answeredQuestions = new Set();
    this.activeCategory = 'all';
    this.searchQuery = '';

    this.init();
  }

  init() {
    this.renderGallery();
    this.bindFilters();
    this.bindModalEvents();
  }

  bindFilters() {
    const filterButtons = document.querySelectorAll('.equip-filter-btn');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        soundManager.playClick();
        filterButtons.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.activeCategory = e.currentTarget.dataset.category || 'all';
        this.renderGallery();
      });
    });

    const searchInput = document.getElementById('equip-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderGallery();
      });
    }
  }

  renderGallery() {
    if (!this.container) return;

    const filtered = EQUIPMENT_DATA.filter(item => {
      const matchesCategory = this.activeCategory === 'all' || item.category === this.activeCategory;
      const matchesSearch = !this.searchQuery || 
        item.name.toLowerCase().includes(this.searchQuery) ||
        item.tagline.toLowerCase().includes(this.searchQuery) ||
        item.measurandSummary.toLowerCase().includes(this.searchQuery) ||
        item.badge.toLowerCase().includes(this.searchQuery);
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      this.container.innerHTML = `
        <div class="empty-results">
          <i class="fa-solid fa-microchip-slash empty-icon"></i>
          <h3>No matching biomedical equipment found</h3>
          <p>Try searching for terms like "ECG", "Nernst", "Glucose", "Optical", or reset filters.</p>
        </div>
      `;
      return;
    }

    this.container.innerHTML = filtered.map(item => `
      <div class="equip-card" data-id="${item.id}" style="--card-accent: ${item.color}; --card-glow: ${item.accentColor};">
        <div class="equip-card-glow"></div>
        <div class="equip-card-header">
          <div class="equip-icon-box" style="color: ${item.color}; background: ${item.accentColor};">
            <i class="fa-solid ${item.icon}"></i>
          </div>
          <span class="equip-badge" style="border-color: ${item.color}; color: ${item.color};">${item.badge}</span>
        </div>
        <div class="equip-card-body">
          <h3 class="equip-title">${item.name}</h3>
          <p class="equip-tagline">${item.tagline}</p>
          <div class="equip-measurand-pill">
            <i class="fa-solid fa-crosshairs"></i>
            <span>${item.measurandSummary}</span>
          </div>
        </div>
        <div class="equip-card-footer">
          <span class="equip-explore-cta">
            <span>Explore Instrument</span>
            <i class="fa-solid fa-arrow-right"></i>
          </span>
          ${this.answeredQuestions.has(item.id) ? '<span class="mastered-tag"><i class="fa-solid fa-circle-check"></i> Mastered</span>' : ''}
        </div>
      </div>
    `).join('');

    // Attach card click handlers
    this.container.querySelectorAll('.equip-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        const equipment = EQUIPMENT_DATA.find(e => e.id === id);
        if (equipment) {
          soundManager.playOpen();
          this.openModal(equipment);
        }
      });
    });
  }

  openModal(equipment) {
    this.currentEquipment = equipment;
    if (!this.modal) return;

    const modalBody = this.modal.querySelector('.modal-content-container');
    if (!modalBody) return;

    modalBody.innerHTML = `
      <!-- Modal Header -->
      <div class="equip-modal-header" style="--accent: ${equipment.color}">
        <div class="modal-title-group">
          <div class="modal-icon-badge" style="color: ${equipment.color}; background: ${equipment.accentColor};">
            <i class="fa-solid ${equipment.icon}"></i>
          </div>
          <div>
            <div class="modal-badge-row">
              <span class="equip-badge" style="border-color: ${equipment.color}; color: ${equipment.color};">${equipment.badge}</span>
              <span class="modal-id-tag">REF: BIO-2026-${equipment.id.toUpperCase()}</span>
            </div>
            <h2 class="modal-title">${equipment.name}</h2>
            <p class="modal-subtitle">${equipment.tagline}</p>
          </div>
        </div>
        <button class="modal-close-btn" id="modal-close-btn" aria-label="Close modal">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <!-- Quick Nav Tabs -->
      <div class="modal-quick-nav">
        <a href="#sec-overview" class="modal-nav-link active"><i class="fa-solid fa-circle-info"></i> Overview</a>
        <a href="#sec-principle" class="modal-nav-link"><i class="fa-solid fa-atom"></i> Principle</a>
        <a href="#sec-components" class="modal-nav-link"><i class="fa-solid fa-cubes"></i> Components</a>
        <a href="#sec-flow" class="modal-nav-link"><i class="fa-solid fa-diagram-project"></i> How It Works</a>
        <a href="#sec-waveform" class="modal-nav-link highlight"><i class="fa-solid fa-wave-square"></i> Live Waveform</a>
        <a href="#sec-instrumentation" class="modal-nav-link"><i class="fa-solid fa-microchip"></i> Instrumentation</a>
        <a href="#sec-applications" class="modal-nav-link"><i class="fa-solid fa-hospital"></i> Clinical Uses</a>
        <a href="#sec-quiz" class="modal-nav-link"><i class="fa-solid fa-graduation-cap"></i> Mini Quiz</a>
      </div>

      <!-- Scrollable Content -->
      <div class="modal-scroll-area">
        
        <!-- 1. What is it & 2. What does it measure -->
        <section id="sec-overview" class="modal-section">
          <div class="section-badge-header">
            <span class="sec-number">01 & 02</span>
            <h3>What Is It & What Does It Measure?</h3>
          </div>
          <div class="overview-grid">
            <div class="info-card what-is-it-card">
              <div class="info-card-header">
                <i class="fa-solid fa-book-medical"></i>
                <h4>Instrument Definition</h4>
              </div>
              <p class="info-text">${equipment.whatIsIt}</p>
            </div>

            <div class="info-card measurand-card">
              <div class="info-card-header">
                <i class="fa-solid fa-ruler-combined"></i>
                <h4>Measurand Specifications</h4>
              </div>
              <ul class="specs-list">
                <li><strong>Primary Parameter:</strong> <span>${equipment.whatDoesItMeasure.parameter}</span></li>
                <li><strong>Measurement Unit:</strong> <span class="spec-highlight">${equipment.whatDoesItMeasure.unit}</span></li>
                <li><strong>Typical Physiological Range:</strong> <span>${equipment.whatDoesItMeasure.typicalRange}</span></li>
                <li><strong>Bandwidth:</strong> <span>${equipment.whatDoesItMeasure.bandwidth}</span></li>
                <li><strong>Clinical Significance:</strong> <span>${equipment.whatDoesItMeasure.clinicalSignificance}</span></li>
              </ul>
            </div>
          </div>
        </section>

        <!-- 3. Principle & Biophysics -->
        <section id="sec-principle" class="modal-section">
          <div class="section-badge-header">
            <span class="sec-number">03</span>
            <h3>Working Principle & Biophysics</h3>
          </div>
          <div class="principle-card" style="border-left-color: ${equipment.color}">
            <h4 class="principle-title">${equipment.principle.title}</h4>
            <p class="principle-desc">${equipment.principle.description}</p>
            <div class="equation-box">
              <div class="equation-formula">${equipment.principle.equation}</div>
              <p class="equation-expl"><i class="fa-solid fa-calculator"></i> ${equipment.principle.equationExplanation}</p>
            </div>
          </div>
        </section>

        <!-- 4. Main Components -->
        <section id="sec-components" class="modal-section">
          <div class="section-badge-header">
            <span class="sec-number">04</span>
            <h3>Core Hardware & Transducer Components</h3>
          </div>
          <div class="components-grid">
            ${equipment.mainComponents.map((comp, idx) => `
              <div class="component-pill">
                <div class="comp-index">${idx + 1}</div>
                <div class="comp-content">
                  <h5>${comp.name}</h5>
                  <p>${comp.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- 5. How It Works (Signal Flow) -->
        <section id="sec-flow" class="modal-section">
          <div class="section-badge-header">
            <span class="sec-number">05</span>
            <h3>How It Works: Animated Signal Chain Pathway</h3>
          </div>
          <div class="signal-flow-timeline">
            ${equipment.howItWorks.map((step, idx) => `
              <div class="flow-step-item">
                <div class="step-node" style="border-color: ${equipment.color}; color: ${equipment.color}">
                  <span>${step.step}</span>
                  ${idx < equipment.howItWorks.length - 1 ? '<div class="step-connector"></div>' : ''}
                </div>
                <div class="step-card">
                  <h4>${step.title}</h4>
                  <p>${step.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- 6. Signal/Waveform Simulator -->
        <section id="sec-waveform" class="modal-section waveform-section">
          <div class="section-badge-header">
            <span class="sec-number">06</span>
            <h3>Interactive Live Waveform Simulator</h3>
          </div>
          <div class="waveform-simulator-container">
            <div class="waveform-canvas-wrapper">
              <canvas id="modal-waveform-canvas" class="waveform-canvas"></canvas>
              <div class="waveform-badge-live">
                <span class="live-dot"></span> LIVE SIMULATION
              </div>
            </div>

            <!-- Interactive Parameter Controls -->
            <div class="waveform-controls-panel">
              <div class="controls-header">
                <h4><i class="fa-solid fa-sliders"></i> Real-Time Parameter Modulation</h4>
                <span class="controls-hint">Adjust dials to observe signal response</span>
              </div>
              <div class="controls-grid">
                ${equipment.waveform.interactiveControls.map(ctrl => {
                  if (ctrl.type === 'toggle') {
                    return `
                      <div class="control-group toggle-group">
                        <label for="ctrl-${ctrl.id}">${ctrl.label}</label>
                        <label class="switch">
                          <input type="checkbox" id="ctrl-${ctrl.id}" ${ctrl.default ? 'checked' : ''} data-param="${ctrl.id}">
                          <span class="slider round"></span>
                        </label>
                      </div>
                    `;
                  } else if (ctrl.type === 'select') {
                    return `
                      <div class="control-group select-group">
                        <label for="ctrl-${ctrl.id}">${ctrl.label}</label>
                        <select id="ctrl-${ctrl.id}" data-param="${ctrl.id}" class="custom-select">
                          ${ctrl.options.map(opt => `<option value="${opt}" ${opt === ctrl.default ? 'selected' : ''}>${opt}</option>`).join('')}
                        </select>
                      </div>
                    `;
                  } else {
                    return `
                      <div class="control-group range-group">
                        <div class="range-label-row">
                          <label for="ctrl-${ctrl.id}">${ctrl.label}</label>
                          <span class="range-val" id="val-${ctrl.id}">${ctrl.default}</span>
                        </div>
                        <input type="range" id="ctrl-${ctrl.id}" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step || 1}" value="${ctrl.default}" data-param="${ctrl.id}" class="custom-range">
                      </div>
                    `;
                  }
                }).join('')}
              </div>
              <div class="waveform-features-summary">
                <h5>Characteristic Signal Morphologies:</h5>
                <div class="features-pill-row">
                  ${equipment.waveform.features.map(f => `
                    <span class="feature-tag"><strong>${f.label}:</strong> ${f.value}</span>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 7. Instrumentation Architecture -->
        <section id="sec-instrumentation" class="modal-section">
          <div class="section-badge-header">
            <span class="sec-number">07</span>
            <h3>Analog Front-End (AFE) & Instrumentation Architecture</h3>
          </div>
          <div class="instrumentation-card">
            <div class="instrumentation-grid">
              <div class="inst-item">
                <i class="fa-solid fa-microchip"></i>
                <div>
                  <strong>Circuit Architecture</strong>
                  <p>${equipment.instrumentation.architecture}</p>
                </div>
              </div>
              <div class="inst-item">
                <i class="fa-solid fa-shield-halved"></i>
                <div>
                  <strong>Common-Mode Rejection (CMRR)</strong>
                  <p class="inst-highlight">${equipment.instrumentation.cmrr}</p>
                </div>
              </div>
              <div class="inst-item">
                <i class="fa-solid fa-plug"></i>
                <div>
                  <strong>Input Impedance (Z_in)</strong>
                  <p class="inst-highlight">${equipment.instrumentation.inputImpedance}</p>
                </div>
              </div>
              <div class="inst-item">
                <i class="fa-solid fa-user-shield"></i>
                <div>
                  <strong>Electrical Patient Safety & Standards</strong>
                  <p>${equipment.instrumentation.safetyIsolation}</p>
                  <span class="standards-tag">${equipment.instrumentation.keyStandards}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 8. Healthcare Applications & 9. Quick Fact -->
        <section id="sec-applications" class="modal-section">
          <div class="section-badge-header">
            <span class="sec-number">08 & 09</span>
            <h3>Healthcare Applications & Biomedical Nugget</h3>
          </div>
          <div class="apps-fact-grid">
            <div class="apps-card">
              <h4><i class="fa-solid fa-hospital-user"></i> Clinical & Point-of-Care Applications</h4>
              <ul class="apps-list">
                ${equipment.applications.map(app => `
                  <li><i class="fa-solid fa-check-circle"></i> <span>${app}</span></li>
                `).join('')}
              </ul>
            </div>
            
            <div class="quick-fact-card" style="--card-color: ${equipment.color}">
              <div class="quick-fact-header">
                <i class="fa-solid fa-lightbulb"></i>
                <h4>High-Yield Biomedical Fact</h4>
              </div>
              <p class="quick-fact-body">${equipment.quickFact}</p>
            </div>
          </div>
        </section>

        <!-- 10. Mini Question -->
        <section id="sec-quiz" class="modal-section">
          <div class="section-badge-header">
            <span class="sec-number">10</span>
            <h3>Concept Mastery Check</h3>
          </div>
          <div class="mini-quiz-card" id="mini-quiz-container">
            <div class="mini-quiz-header">
              <span class="quiz-badge"><i class="fa-solid fa-circle-question"></i> Instant Competency Check</span>
              <span class="quiz-points">+5 Lab Mastery Points</span>
            </div>
            <h4 class="mini-question-text">${equipment.miniQuestion.question}</h4>
            <div class="mini-options-list">
              ${equipment.miniQuestion.options.map((opt, idx) => `
                <button class="mini-option-btn" data-index="${idx}">
                  <span class="opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span class="opt-text">${opt}</span>
                </button>
              `).join('')}
            </div>
            <div class="mini-feedback-box hidden" id="mini-feedback-box"></div>
          </div>
        </section>

      </div>
    `;

    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Initialize Waveform Canvas in Modal
    const canvasEl = document.getElementById('modal-waveform-canvas');
    if (canvasEl) {
      if (this.activeWaveformEngine) {
        this.activeWaveformEngine.stop();
      }
      
      const defaultParams = {};
      equipment.waveform.interactiveControls.forEach(c => {
        defaultParams[c.id] = c.default;
      });

      this.activeWaveformEngine = new WaveformEngine(canvasEl, {
        type: equipment.waveform.type,
        params: defaultParams
      });

      // Bind input controls
      modalBody.querySelectorAll('[data-param]').forEach(input => {
        const paramName = input.dataset.param;
        const valDisplay = modalBody.querySelector(`#val-${paramName}`);

        input.addEventListener('input', (e) => {
          let val;
          if (e.target.type === 'checkbox') {
            val = e.target.checked;
          } else if (e.target.type === 'range') {
            val = parseFloat(e.target.value);
            if (valDisplay) valDisplay.textContent = val;
          } else {
            val = e.target.value;
          }
          this.activeWaveformEngine.updateParam(paramName, val);
        });
      });
    }

    // Attach Mini Question Handlers
    this.bindMiniQuestion(equipment);

    // Attach close button
    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeModal());
    }

    // Quick nav smooth scrolling inside modal
    modalBody.querySelectorAll('.modal-nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        soundManager.playClick();
        modalBody.querySelectorAll('.modal-nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        const targetId = link.getAttribute('href');
        const targetEl = modalBody.querySelector(targetId);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  bindMiniQuestion(equipment) {
    const container = document.getElementById('mini-quiz-container');
    if (!container) return;

    const options = container.querySelectorAll('.mini-option-btn');
    const feedbackBox = document.getElementById('mini-feedback-box');

    options.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const selectedIdx = parseInt(e.currentTarget.dataset.index);
        const isCorrect = selectedIdx === equipment.miniQuestion.correctIndex;

        options.forEach(b => b.disabled = true);

        if (isCorrect) {
          soundManager.playCorrect();
          btn.classList.add('correct');
          this.answeredQuestions.add(equipment.id);
          feedbackBox.className = 'mini-feedback-box success';
          feedbackBox.innerHTML = `
            <div class="feedback-header">
              <i class="fa-solid fa-circle-check"></i>
              <strong>Correct! +5 Mastery Points Awarded</strong>
            </div>
            <p>${equipment.miniQuestion.explanation}</p>
          `;
          this.renderGallery(); // update card mastered tag
        } else {
          soundManager.playWrong();
          btn.classList.add('wrong');
          options[equipment.miniQuestion.correctIndex].classList.add('correct');
          feedbackBox.className = 'mini-feedback-box error';
          feedbackBox.innerHTML = `
            <div class="feedback-header">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <strong>Review the Principle</strong>
            </div>
            <p>${equipment.miniQuestion.explanation}</p>
          `;
        }

        feedbackBox.classList.remove('hidden');
      });
    });
  }

  closeModal() {
    if (this.activeWaveformEngine) {
      this.activeWaveformEngine.stop();
      this.activeWaveformEngine = null;
    }
    if (this.modal) {
      this.modal.classList.remove('active');
    }
    document.body.style.overflow = '';
  }

  bindModalEvents() {
    if (!this.modal) return;
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && this.modal.classList.contains('active')) {
        this.closeModal();
      }
    });
  }
}
