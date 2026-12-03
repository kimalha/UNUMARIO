// ==========================================================================
// UNU CAMPUS ADVENTURE — HUD CONTROLLER
// ==========================================================================

export class HUD {
  constructor() {
    this.hudEl = document.getElementById('hud');
    this.heartsEl = document.getElementById('hud-hearts');
    this.creditsEl = document.getElementById('hud-credits');
    this.timerEl = document.getElementById('hud-timer');
    this.areaEl = document.getElementById('hud-area');
    this.audioIconEl = document.getElementById('audio-icon');

    // Boss HUD
    this.bossHudEl = document.getElementById('boss-hud');
    this.bossTitleEl = this.bossHudEl ? this.bossHudEl.querySelector('.boss-title') : null;
    this.bossBarFillEl = document.getElementById('boss-bar-fill');
    this.bossHpTextEl = document.getElementById('boss-hp-text');
  }

  show() {
    this.hudEl.classList.remove('hidden');
  }

  hide() {
    this.hudEl.classList.add('hidden');
    this.bossHudEl.classList.add('hidden');
  }

  updateHearts(health, maxHealth = 3) {
    for (let i = 1; i <= maxHealth; i++) {
      const heart = document.getElementById(`heart-${i}`);
      if (heart) {
        if (i <= health) {
          heart.classList.remove('empty');
          heart.classList.add('full');
          heart.textContent = '❤️';
        } else {
          heart.classList.remove('full');
          heart.classList.add('empty');
          heart.textContent = '🖤';
        }
      }
    }
  }

  updateCredits(credits, totalCredits = 24) {
    if (this.creditsEl) {
      this.creditsEl.textContent = `${credits} / ${totalCredits}`;
    }
  }

  updateTimer(seconds) {
    if (this.timerEl) {
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      this.timerEl.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  }

  updateArea(areaName) {
    if (this.areaEl && this.areaEl.textContent !== areaName) {
      this.areaEl.textContent = areaName;
    }
  }

  updateAudioIcon(isMuted) {
    if (this.audioIconEl) {
      this.audioIconEl.textContent = isMuted ? '🔇' : '🔊';
    }
  }

  showBossHealth(health, maxHealth = 100, phase = 1) {
    this.bossHudEl.classList.remove('hidden');
    this.bossHudEl.classList.remove('phase-1', 'phase-2', 'phase-3');
    this.bossHudEl.classList.add(`phase-${phase}`);

    if (this.bossTitleEl) {
      if (phase === 3) {
        this.bossTitleEl.textContent = '🔥 DANGER: CRITICAL RAGE (PHASE 3)';
      } else if (phase === 2) {
        this.bossTitleEl.textContent = '⚡ WARNING: BOSS ENRAGED (PHASE 2)';
      } else {
        this.bossTitleEl.textContent = 'WARNING: FINAL BOSS ENCOUNTER';
      }
    }

    const pct = Math.max(0, Math.min(100, (health / maxHealth) * 100));
    this.bossBarFillEl.style.width = `${pct}%`;
    this.bossHpTextEl.textContent = `${Math.ceil(health)} / ${maxHealth}`;
  }

  hideBossHealth() {
    this.bossHudEl.classList.add('hidden');
  }
}
