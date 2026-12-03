// ==========================================================================
// UNU CAMPUS ADVENTURE — MAIN GAME ENGINE & STATE MACHINE
// ==========================================================================

import { InputManager } from './Input.js';
import { AudioManager } from './Audio.js';
import { Camera } from './Camera.js';
import { Level } from '../world/Level.js';
import { Player } from '../entities/Player.js';
import { HUD } from '../ui/HUD.js';
import { Menus } from '../ui/Menus.js';

export const GameState = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAMEOVER: 'GAMEOVER',
  VICTORY: 'VICTORY',
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    // Viewport resolution
    this.width = canvas.width;   // 960
    this.height = canvas.height; // 540

    // Core Systems
    this.input = new InputManager();
    this.audio = new AudioManager();
    this.camera = new Camera(this.width, this.height);
    this.hud = new HUD();
    this.menus = new Menus({
      onStart: () => this.startGame(),
      onResume: () => this.resumeGame(),
      onRestart: () => this.restartGame(),
      onQuitToMain: () => this.showMainMenu(),
      onTogglePause: () => this.togglePause(),
      onToggleAudio: () => this.toggleAudio(),
    });

    // Game Entities & World
    this.state = GameState.MENU;
    this.level = null;
    this.player = null;

    // Game Statistics
    this.credits = 0;
    this.totalCredits = 24;
    this.gameTimer = 0;
    this.bossEncounterTriggered = false;

    // Timing
    this.lastTime = performance.now();
    this.loop = this.loop.bind(this);

    // Initial setup
    this.menus.showMainMenu();
    requestAnimationFrame(this.loop);
  }

  startGame() {
    this.audio.init();
    this.audio.playBgm('campus');

    this.level = new Level();
    this.player = new Player(80, 380);
    this.camera.setBounds(0, this.level.width, 0, 0);

    this.credits = 0;
    this.gameTimer = 0;
    this.bossEncounterTriggered = false;

    this.hud.show();
    this.hud.updateHearts(this.player.health, this.player.maxHealth);
    this.hud.updateCredits(this.credits, this.totalCredits);
    this.hud.hideBossHealth();
    this.menus.hideAll();

    this.state = GameState.PLAYING;
  }

  restartGame() {
    this.startGame();
  }

  resumeGame() {
    if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      this.menus.hidePause();
      this.audio.resume();
    }
  }

  togglePause() {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
      this.menus.showPause();
    } else if (this.state === GameState.PAUSED) {
      this.resumeGame();
    }
  }

  toggleAudio() {
    const isMuted = this.audio.toggleMute();
    this.hud.updateAudioIcon(isMuted);
  }

  showMainMenu() {
    this.state = GameState.MENU;
    this.audio.stopBgm();
    this.hud.hide();
    this.menus.showMainMenu();
  }

  triggerGameOver(reason = 'Caught by campus security without a hall pass!') {
    this.state = GameState.GAMEOVER;
    this.audio.playGameOver();
    const area = this.level.getCurrentZoneName(this.player.x);
    this.menus.showGameOver({
      credits: this.credits,
      area: area,
      reason: reason,
    });
  }

  triggerVictory() {
    this.state = GameState.VICTORY;
    this.audio.playVictory();

    // Calculate GPA score based on credits and time
    const mins = Math.floor(this.gameTimer / 60);
    const secs = Math.floor(this.gameTimer % 60);
    const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    const gpa = (3.5 + (this.credits / this.totalCredits) * 0.5).toFixed(2);

    this.menus.showVictory({
      gpa: gpa,
      time: timeFormatted,
      credits: this.credits,
    });
  }

  loop(currentTime) {
    const dt = Math.min(0.05, (currentTime - this.lastTime) / 1000);
    this.lastTime = currentTime;

    this.update(dt);
    this.render();

    requestAnimationFrame(this.loop);
  }

  update(dt) {
    // Check Global Shortcuts
    if (this.input.isJustPressed('KeyM')) {
      this.toggleAudio();
    }
    if (this.input.isJustPressed('Escape') || this.input.isJustPressed('KeyP')) {
      if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
        this.togglePause();
      }
    }

    // Process State Updates
    if (this.state === GameState.PLAYING) {
      this.gameTimer += dt;
      this.input.update(dt);

      // 1. Update Player
      this.player.update(this.input, this.level, this.audio, dt);

      // 2. Update Level (Enemies, Boss, Cannon)
      this.level.update(this.player, this.input, this.audio, this.camera, dt);

      // 3. Update Camera
      this.camera.update(this.player, dt);

      // 4. Check Collectibles Pickup
      for (const item of this.level.collectibles) {
        const pickup = item.checkPlayerCollision(this.player, this.audio);
        if (pickup && pickup.type === 'credit') {
          this.credits++;
        }
      }

      // 5. Boss Battle Check
      if (this.player.x >= 3700) {
        // Clamp camera inside boss arena
        this.camera.setBounds(3700, this.level.width, 0, 0);
        this.audio.playBgm('boss');

        if (!this.bossEncounterTriggered) {
          this.bossEncounterTriggered = true;
          this.audio.playBossRoar();
          this.camera.shake(8, 0.4);
        }

        // Update Boss HUD
        if (this.level.boss) {
          this.hud.showBossHealth(this.level.boss.health, this.level.boss.maxHealth, this.level.boss.phase);

          // Check Boss Defeat
          if (this.level.boss.isDead) {
            setTimeout(() => {
              if (this.state === GameState.PLAYING) {
                this.triggerVictory();
              }
            }, 1200);
          }
        }
      } else {
        // Restore full level camera bounds when returning to earlier stages
        this.camera.setBounds(0, this.level.width, 0, 0);
        if (this.audio.currentBgmTrack === 'boss') {
          this.audio.playBgm('campus');
        }
        this.hud.hideBossHealth();
      }

      // 6. Check Player Death
      if (this.player.isDead && this.state === GameState.PLAYING) {
        setTimeout(() => {
          if (this.state === GameState.PLAYING) {
            this.triggerGameOver('Exhausted by campus obstacles!');
          }
        }, 600);
      }

      // 7. Update In-Game HUD
      this.hud.updateHearts(this.player.health, this.player.maxHealth);
      this.hud.updateCredits(this.credits, this.totalCredits);
      this.hud.updateTimer(this.gameTimer);
      this.hud.updateArea(this.level.getCurrentZoneName(this.player.x));
    }

    this.input.clearJustPressed();
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      // Render Campus Level (Background + Platforms + Entities)
      this.level.render(this.ctx, this.camera);

      // Render Player
      this.player.render(this.ctx, this.camera);
    } else {
      // Menu background preview
      if (this.level) {
        this.level.render(this.ctx, this.camera);
      } else {
        // Fallback title gradient
        const grad = this.ctx.createLinearGradient(0, 0, 0, this.height);
        grad.addColorStop(0, '#1e1b4b');
        grad.addColorStop(1, '#09090b');
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, this.width, this.height);
      }
    }
  }
}
