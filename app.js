/**
 * BIOSENSOR LAB 2026 - Main Application Controller
 * Handles tab navigation, component lifecycle, audio toggle, and comparison matrix.
 */

import { BackgroundCanvas } from './components/backgroundCanvas.js';
import { EquipmentViewer } from './components/equipmentViewer.js';
import { ChallengeGame } from './components/challengeGame.js';
import { soundManager } from './components/audioEngine.js';
import { EQUIPMENT_DATA } from './data/equipmentData.js';

class BiosensorLabApp {
  constructor() {
    this.bgCanvas = null;
    this.equipViewer = null;
    this.challengeGame = null;
    this.activeTab = 'equipment';

    this.init();
  }

  init() {
    // 1. Initialize background canvas
    this.bgCanvas = new BackgroundCanvas('bg-canvas');

    // 2. Initialize Equipment Viewer
    this.equipViewer = new EquipmentViewer('equipment-grid', 'equipment-detail-modal');

    // 3. Initialize Challenge Game
    this.challengeGame = new ChallengeGame('challenge-game-container');

    // 4. Render Sensor Comparison Matrix
    this.renderComparisonMatrix();

    // 5. Bind Navigation Tabs
    this.bindTabNavigation();

    // 6. Bind Sound Control Button
    this.bindAudioToggle();

    // 7. Global Keyboard Shortcuts
    this.bindKeyboardShortcuts();

    // 8. Initialize PWA & Offline Service Worker Capabilities
    this.initPWA();

    // 9. Monitor Online / Offline Connectivity
    this.initNetworkStatus();

    console.log('✨ BIOSENSOR LAB 2026 Virtual Laboratory initialized successfully.');
  }

  bindTabNavigation() {
    const navButtons = document.querySelectorAll('.lab-nav-tab');
    const tabPanels = document.querySelectorAll('.lab-tab-panel');

    navButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetTab = e.currentTarget.dataset.tab;
        if (targetTab === this.activeTab) return;

        soundManager.playClick();

        navButtons.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));

        e.currentTarget.classList.add('active');
        const activePanel = document.getElementById(`panel-${targetTab}`);
        if (activePanel) {
          activePanel.classList.add('active');
          this.activeTab = targetTab;
        }

        // Trigger render updates if needed
        if (targetTab === 'challenge' && this.challengeGame) {
          this.challengeGame.render();
        }
      });
    });
  }

  bindAudioToggle() {
    const soundBtn = document.getElementById('audio-toggle-btn');
    if (!soundBtn) return;

    soundBtn.addEventListener('click', () => {
      const isMuted = soundManager.toggleMute();
      if (isMuted) {
        soundBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> <span>Muted</span>';
        soundBtn.classList.add('muted');
      } else {
        soundBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span>Audio Active</span>';
        soundBtn.classList.remove('muted');
        soundManager.playClick();
      }
    });
  }

  renderComparisonMatrix() {
    const matrixBody = document.getElementById('matrix-table-body');
    if (!matrixBody) return;

    matrixBody.innerHTML = EQUIPMENT_DATA.map(item => `
      <tr>
        <td>
          <div class="matrix-name-cell">
            <span class="matrix-dot" style="background: ${item.color};"></span>
            <strong>${item.name}</strong>
          </div>
        </td>
        <td><span class="matrix-badge" style="border-color: ${item.color}; color: ${item.color};">${item.badge}</span></td>
        <td><code>${item.whatDoesItMeasure.unit}</code></td>
        <td>${item.whatDoesItMeasure.typicalRange}</td>
        <td>${item.whatDoesItMeasure.bandwidth}</td>
        <td>${item.principle.title.split('&')[0]}</td>
        <td>${item.applications[0]}</td>
      </tr>
    `).join('');
  }

  bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.key === '1') {
        const tab = document.querySelector('.lab-nav-tab[data-tab="equipment"]');
        if (tab) tab.click();
      } else if (e.key === '2') {
        const tab = document.querySelector('.lab-nav-tab[data-tab="challenge"]');
        if (tab) tab.click();
      } else if (e.key === '3') {
        const tab = document.querySelector('.lab-nav-tab[data-tab="matrix"]');
        if (tab) tab.click();
      } else if (e.key === '4') {
        const tab = document.querySelector('.lab-nav-tab[data-tab="imaging"]');
        if (tab) tab.click();
      }
    });
  }

  initPWA() {
    // Register Service Worker for offline performance
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
          .then((registration) => {
            console.log('⚡ [PWA] Service Worker registered with scope:', registration.scope);
          })
          .catch((err) => {
            console.warn('⚠️ [PWA] Service Worker registration failed:', err);
          });
      });
    }

    // Handle PWA Install Prompt
    const installBtn = document.getElementById('install-pwa-btn');
    let deferredPrompt = null;

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (installBtn) {
        installBtn.style.display = 'inline-flex';
      }
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          console.log('✅ [PWA] User accepted the install prompt');
          installBtn.style.display = 'none';
        }
        deferredPrompt = null;
      });
    }

    window.addEventListener('appinstalled', () => {
      console.log('🎉 [PWA] Biosensor Lab was successfully installed as an app');
      if (installBtn) installBtn.style.display = 'none';
    });
  }

  initNetworkStatus() {
    const statusDot = document.getElementById('network-status-dot');
    const statusText = document.getElementById('network-status-text');

    const updateStatus = () => {
      const isOnline = navigator.onLine;
      if (statusDot && statusText) {
        if (isOnline) {
          statusDot.className = 'status-dot';
          statusText.textContent = 'ONLINE / OFFLINE CACHED';
          statusText.style.color = 'var(--text-primary)';
        } else {
          statusDot.className = 'status-dot status-offline';
          statusText.textContent = 'OFFLINE MODE (ACTIVE)';
          statusText.style.color = 'var(--accent-amber)';
        }
      }
    };

    window.addEventListener('online', () => {
      updateStatus();
      console.log('🌐 [Network] Laboratory is online');
    });

    window.addEventListener('offline', () => {
      updateStatus();
      console.log('📡 [Network] Laboratory switched to offline mode');
    });

    updateStatus();
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.biosensorApp = new BiosensorLabApp();
});
