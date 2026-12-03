import { GraduationCelebration } from './GraduationCelebration.js';

export class Menus {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;

    // Screens
    this.screenMainMenu = document.getElementById('screen-main-menu');
    this.screenPause = document.getElementById('screen-pause');
    this.screenGameOver = document.getElementById('screen-game-over');
    this.screenVictory = document.getElementById('screen-victory');
    this.modalControls = document.getElementById('modal-controls');

    // Victory & Game Over Elements
    this.overCreditsEl = document.getElementById('over-credits');
    this.overAreaEl = document.getElementById('over-area');
    this.victoryScoreEl = document.getElementById('victory-score');
    this.victoryTimeEl = document.getElementById('victory-time');
    this.victoryCreditsEl = document.getElementById('victory-credits');
    this.confettiContainer = document.getElementById('confetti-container');

    // Graduation Celebration Animation Controller
    this.graduationCelebration = new GraduationCelebration('graduation-canvas');

    this._bindEvents();
  }

  _bindEvents() {
    // Main Menu Buttons
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      if (this.callbacks.onStart) this.callbacks.onStart();
    });

    document.getElementById('btn-controls')?.addEventListener('click', () => {
      this.modalControls.classList.remove('hidden');
    });

    document.getElementById('btn-close-controls')?.addEventListener('click', () => {
      this.modalControls.classList.add('hidden');
    });

    document.getElementById('btn-controls-ready')?.addEventListener('click', () => {
      this.modalControls.classList.add('hidden');
      if (this.callbacks.onStart) this.callbacks.onStart();
    });

    // Pause Buttons
    document.getElementById('btn-pause')?.addEventListener('click', () => {
      if (this.callbacks.onTogglePause) this.callbacks.onTogglePause();
    });

    document.getElementById('btn-resume')?.addEventListener('click', () => {
      if (this.callbacks.onResume) this.callbacks.onResume();
    });

    document.getElementById('btn-restart-pause')?.addEventListener('click', () => {
      if (this.callbacks.onRestart) this.callbacks.onRestart();
    });

    document.getElementById('btn-quit-main')?.addEventListener('click', () => {
      if (this.callbacks.onQuitToMain) this.callbacks.onQuitToMain();
    });

    // Game Over Buttons
    document.getElementById('btn-retry')?.addEventListener('click', () => {
      if (this.callbacks.onRestart) this.callbacks.onRestart();
    });

    document.getElementById('btn-over-menu')?.addEventListener('click', () => {
      if (this.callbacks.onQuitToMain) this.callbacks.onQuitToMain();
    });

    // Victory Buttons
    document.getElementById('btn-victory-restart')?.addEventListener('click', () => {
      if (this.callbacks.onRestart) this.callbacks.onRestart();
    });

    document.getElementById('btn-victory-menu')?.addEventListener('click', () => {
      if (this.callbacks.onQuitToMain) this.callbacks.onQuitToMain();
    });

    // Audio Mute Toggle
    document.getElementById('btn-audio-toggle')?.addEventListener('click', () => {
      if (this.callbacks.onToggleAudio) this.callbacks.onToggleAudio();
    });
  }

  showMainMenu() {
    this.hideAll();
    this.screenMainMenu.classList.remove('hidden');
  }

  showPause() {
    this.screenPause.classList.remove('hidden');
  }

  hidePause() {
    this.screenPause.classList.add('hidden');
  }

  showGameOver(stats = {}) {
    this.hideAll();
    if (this.overCreditsEl) this.overCreditsEl.textContent = `${stats.credits || 0} SKS`;
    if (this.overAreaEl) this.overAreaEl.textContent = stats.area || 'Campus Walkway';
    this.screenGameOver.classList.remove('hidden');
  }

  showVictory(stats = {}) {
    this.hideAll();
    if (this.victoryScoreEl) this.victoryScoreEl.textContent = stats.gpa || '4.00';
    if (this.victoryTimeEl) this.victoryTimeEl.textContent = stats.time || '02:00';
    if (this.victoryCreditsEl) this.victoryCreditsEl.textContent = `${stats.credits || 24} / 24`;
    this.screenVictory.classList.remove('hidden');
    this._spawnConfetti();
    if (this.graduationCelebration) {
      this.graduationCelebration.start();
    }
  }

  hideAll() {
    this.screenMainMenu.classList.add('hidden');
    this.screenPause.classList.add('hidden');
    this.screenGameOver.classList.add('hidden');
    this.screenVictory.classList.add('hidden');
    this.modalControls.classList.add('hidden');
    if (this.graduationCelebration) {
      this.graduationCelebration.stop();
    }
  }

  _spawnConfetti() {
    if (!this.confettiContainer) return;
    this.confettiContainer.innerHTML = '';
    const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#a855f7', '#fbbf24'];

    for (let i = 0; i < 60; i++) {
      const conf = document.createElement('div');
      conf.style.position = 'absolute';
      conf.style.width = `${Math.random() * 8 + 6}px`;
      conf.style.height = `${Math.random() * 12 + 6}px`;
      conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      conf.style.left = `${Math.random() * 100}%`;
      conf.style.top = '-20px';
      conf.style.opacity = Math.random() * 0.7 + 0.3;
      conf.style.transform = `rotate(${Math.random() * 360}deg)`;
      conf.style.transition = `top ${Math.random() * 2 + 2}s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 3s linear`;

      this.confettiContainer.appendChild(conf);

      setTimeout(() => {
        conf.style.top = '105%';
        conf.style.transform = `rotate(${Math.random() * 720}deg) scale(0.8)`;
      }, 50);
    }
  }
}
