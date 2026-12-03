// ==========================================================================
// UNU CAMPUS ADVENTURE — LAST BOSS: THE THESIS DEMON (SKRIPSI MONSTER)
// ==========================================================================

import { Physics } from '../engine/Physics.js';

export class ThesisPaperProjectile {
  constructor(x, y, targetX, targetY, speed = 240) {
    this.x = x;
    this.y = y;
    this.width = 24;
    this.height = 20;

    const dx = targetX - x;
    const dy = targetY - y;
    const dist = Math.hypot(dx, dy) || 1;

    this.vx = (dx / dist) * speed;
    this.vy = (dy / dist) * speed;
    this.angle = Math.atan2(dy, dx);
    this.spin = 0;
    this.alive = true;
    this.lifeTimer = 6.0;

    this.sprite = new Image();
    this.sprite.src = '/assets/boss/thesis_paper.png';
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.spin += dt * 8;
    this.lifeTimer -= dt;
    if (this.lifeTimer <= 0) this.alive = false;
  }

  render(ctx, camera) {
    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);

    ctx.save();
    ctx.translate(screenX + this.width / 2, screenY + this.height / 2);
    ctx.rotate(this.spin);

    if (this.sprite.complete && this.sprite.naturalWidth > 0) {
      ctx.drawImage(this.sprite, -14, -12, 28, 24);
    } else {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-12, -10, 24, 20);
      ctx.strokeStyle = '#dc2626';
      ctx.strokeRect(-12, -10, 24, 20);
    }
    ctx.restore();
  }
}

export const BOSS_PHASE_CONFIG = {
  1: {
    name: 'NORMAL',
    speed: 85,
    attackIntervalMin: 2.2,
    attackIntervalMax: 2.8,
    attackCount: 2,
    paperSpeed: 240,
    floatSpeed: 2.0,
  },
  2: {
    name: 'ENRAGED',
    speed: 85 * 1.5, // 127.5
    attackIntervalMin: 1.3,
    attackIntervalMax: 1.7, // ~0.6x of Phase 1
    attackCount: 2,
    paperSpeed: 280,
    floatSpeed: 3.5,
  },
  3: {
    name: 'CRITICAL RAGE',
    speed: 85 * 1.5, // 127.5
    attackIntervalMin: 0.9,
    attackIntervalMax: 1.3, // ~0.45x of Phase 1
    attackCount: 4, // 4 attacks per cycle in Phase 3!
    paperSpeed: 310,
    floatSpeed: 4.2,
  },
};

export class Boss {
  constructor(arenaX, arenaY) {
    this.arenaX = arenaX;
    this.arenaY = arenaY;

    // Boss Core Dimensions & Initial Position
    this.x = arenaX + 380;
    this.y = arenaY + 80;
    this.baseY = this.y;
    this.width = 110;
    this.height = 130;

    // Horizontal Patrol Movement Configuration
    this.speed = 85;
    this.direction = 1; // 1 = moving right, -1 = moving left
    this.leftBoundary = arenaX + 180;  // left arena boundary (~3980)
    this.rightBoundary = arenaX + 660; // right arena boundary (~4460)
    this.facingRight = true;

    // Boss Health & Multi-Phase Tracking
    this.maxHealth = 100;
    this.health = 100;
    this.phase = 1;
    this.isDead = false;
    this.isEnraged = false;
    this.isCritical = false;
    this.hitFlashTimer = 0;

    // Phase Banner Notification
    this.phaseBannerTimer = 0;
    this.phaseBannerText = '';

    // Levitation Physics
    this.floatTimer = 0;
    this.vx = 0;
    this.vy = 0;

    // Left & Right Magic Books (Wings / Hand minions)
    this.leftBook = { x: this.x - 70, y: this.y + 40, width: 64, height: 50, vy: 0, diving: false };
    this.rightBook = { x: this.x + 110, y: this.y + 40, width: 64, height: 50, vy: 0, diving: false };

    // Attack timers & state
    this.state = 'idle'; // idle, shoot, slam, recover
    this.attackCooldown = 2.4;
    this.diveTimer = 0;
    this.projectiles = [];

    // Assets
    this.bodyImg = new Image();
    this.bodyImg.src = '/assets/boss/boss_body.png';

    this.leftBookImg = new Image();
    this.leftBookImg.src = '/assets/boss/book_left.png';

    this.rightBookImg = new Image();
    this.rightBookImg.src = '/assets/boss/book_right.png';

    this.fullImg = new Image();
    this.fullImg.src = '/assets/boss/boss_full.png';
  }

  takeDamage(amount = 20, audio = null, camera = null) {
    if (this.isDead || this.hitFlashTimer > 0) return false;

    this.health -= amount;
    this.hitFlashTimer = 0.5;

    if (camera) camera.shake(10, 0.35);
    if (audio) audio.playBossHit();

    if (this.health <= 0) {
      this.health = 0;
      this.isDead = true;
      if (audio) audio.playVictory();
      return true;
    }

    // Phase determination based on actual health percentage
    const healthPercentage = (this.health / this.maxHealth) * 100;
    let targetPhase = 1;
    if (healthPercentage <= 25) {
      targetPhase = 3;
    } else if (healthPercentage <= 50) {
      targetPhase = 2;
    } else {
      targetPhase = 1;
    }

    // Irreversible phase transition
    if (targetPhase > this.phase) {
      this.setPhase(targetPhase, audio, camera);
    }

    return true;
  }

  setPhase(newPhase, audio = null, camera = null) {
    if (newPhase <= this.phase) return;

    this.phase = newPhase;
    this.isEnraged = this.phase >= 2;
    this.isCritical = this.phase === 3;

    const config = BOSS_PHASE_CONFIG[this.phase];
    this.speed = config.speed;

    // Adapt attack timer immediately without double firing
    this.attackCooldown = Math.min(this.attackCooldown, config.attackIntervalMax);

    // Audio roar & screen shake
    if (audio) audio.playBossRoar();
    if (camera) {
      camera.shake(this.phase === 3 ? 14 : 8, this.phase === 3 ? 0.5 : 0.35);
    }

    // Floating announcement banner
    this.phaseBannerTimer = 2.5;
    this.phaseBannerText = this.phase === 3 ? 'CRITICAL RAGE!' : 'BOSS ENRAGED!';
  }

  update(player, audio, camera, dt) {
    if (this.isDead) return;

    const config = BOSS_PHASE_CONFIG[this.phase] || BOSS_PHASE_CONFIG[1];

    this.floatTimer += dt * config.floatSpeed;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= dt;
    }
    if (this.phaseBannerTimer > 0) {
      this.phaseBannerTimer -= dt;
    }

    // Horizontal Patrol Movement
    const currentSpeed = config.speed;
    this.x += currentSpeed * this.direction * dt;

    // Reverse direction smoothly at boundaries
    if (this.x >= this.rightBoundary) {
      this.x = this.rightBoundary;
      this.direction = -1;
      this.facingRight = false;
    } else if (this.x <= this.leftBoundary) {
      this.x = this.leftBoundary;
      this.direction = 1;
      this.facingRight = true;
    }

    // Hover vertical movement (sine wave)
    this.y = this.baseY + Math.sin(this.floatTimer) * (this.phase === 3 ? 30 : 25);

    // Books orbit around boss body and travel horizontally with boss
    if (!this.leftBook.diving) {
      this.leftBook.x = this.x - 70 + Math.cos(this.floatTimer * 0.8) * 15;
      this.leftBook.y = this.y + 35 + Math.sin(this.floatTimer * 1.2) * 12;
    }
    if (!this.rightBook.diving) {
      this.rightBook.x = this.x + this.width + 10 - Math.cos(this.floatTimer * 0.8) * 15;
      this.rightBook.y = this.y + 35 + Math.cos(this.floatTimer * 1.2) * 12;
    }

    // Attack pattern logic
    this.attackCooldown -= dt;
    if (this.attackCooldown <= 0) {
      this._executeAttack(player, audio, camera);
      this.attackCooldown = config.attackIntervalMin + Math.random() * (config.attackIntervalMax - config.attackIntervalMin);
    }

    // Handle book dive slam recovery
    this._updateBookDives(camera, audio, dt);

    // Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(dt);
      if (!p.alive) {
        this.projectiles.splice(i, 1);
        continue;
      }

      // Projectile collision with player
      if (Physics.checkAABB(player, p)) {
        player.takeDamage(1, audio, p.vx > 0 ? 1 : -1);
        p.alive = false;
        this.projectiles.splice(i, 1);
      }
    }

    // Check direct stomp on boss books
    this._checkPlayerStomp(player, audio, camera);
  }

  _executeAttack(player, audio, camera) {
    const config = BOSS_PHASE_CONFIG[this.phase] || BOSS_PHASE_CONFIG[1];
    const attackCount = config.attackCount; // 2 in Phase 1 & 2; 4 in Phase 3

    // Decide whether to throw papers or book dive bomb
    const canDive = !this.leftBook.diving && !this.rightBook.diving;
    const attackRoll = Math.random();

    if (!canDive || attackRoll < 0.75) {
      this._fireThesisPapers(player, audio, attackCount, config.paperSpeed);
    } else {
      // Book Dive Bomb
      const bookToDive = Math.random() > 0.5 ? this.leftBook : this.rightBook;
      if (!bookToDive.diving) {
        bookToDive.diving = true;
        bookToDive.targetY = this.arenaY + 340; // dive towards ground platform
        bookToDive.vy = this.phase === 3 ? 550 : (this.phase === 2 ? 480 : 420);
      }
    }
  }

  _fireThesisPapers(player, audio, count, speed) {
    if (audio) audio.playBossShoot();

    const spawnX = this.x + this.width / 2;
    const spawnY = this.y + 40;
    const targetCenterX = player.x + player.width / 2;
    const targetCenterY = player.y + 20;

    const baseAngle = Math.atan2(targetCenterY - spawnY, targetCenterX - spawnX);

    // Spacing offsets for trajectories (radians) to avoid overlap and allow dodging
    let angleOffsets = [];
    if (count === 2) {
      // Phase 1 and Phase 2: 2 projectiles in a balanced V-formation
      angleOffsets = [-0.14, 0.14];
    } else if (count === 4) {
      // Phase 3: 4 projectiles distributed across a fair, dodgeable arc
      angleOffsets = [-0.36, -0.12, 0.12, 0.36];
    } else {
      angleOffsets = [0];
    }

    const targetDist = 450;
    for (let i = 0; i < angleOffsets.length; i++) {
      const angle = baseAngle + angleOffsets[i];
      const targetX = spawnX + Math.cos(angle) * targetDist;
      const targetY = spawnY + Math.sin(angle) * targetDist;
      this.projectiles.push(
        new ThesisPaperProjectile(spawnX, spawnY, targetX, targetY, speed)
      );
    }
  }

  _updateBookDives(camera, audio, dt) {
    [this.leftBook, this.rightBook].forEach((book) => {
      if (book.diving) {
        book.y += book.vy * dt;
        if (book.vy > 0 && book.y >= book.targetY) {
          // Hit ground shockwave
          book.vy = -350; // bounce back up
          if (camera) camera.shake(5, 0.2);
          if (audio) audio.playLand();
        } else if (book.vy < 0 && book.y <= this.y + 35) {
          // Returned to boss
          book.diving = false;
          book.vy = 0;
        }
      }
    });
  }

  _checkPlayerStomp(player, audio, camera) {
    if (player.isDead || this.isDead) return;

    // 1. Check stomp on diving books
    [this.leftBook, this.rightBook].forEach((book) => {
      if (Physics.checkAABB(player, book)) {
        if (player.vy > 0 && player.y + player.height <= book.y + 25) {
          player.bounce();
          this.takeDamage(15, audio, camera);
          book.diving = false;
          book.vy = 0;
          book.y = this.y + 35;
        } else {
          player.takeDamage(1, audio, player.x < book.x ? -1 : 1);
        }
      }
    });

    // 2. Check stomp on Boss Head/Crown
    if (Physics.checkAABB(player, this)) {
      if (player.vy > 0 && player.y + player.height <= this.y + 35) {
        player.bounce();
        this.takeDamage(20, audio, camera);
      } else {
        player.takeDamage(1, audio, player.x < this.x ? -1 : 1);
      }
    }
  }

  render(ctx, camera) {
    if (this.isDead) return;

    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);

    // Render Projectiles
    this.projectiles.forEach((p) => p.render(ctx, camera));

    // Render Auras (drawn behind boss body)
    if (this.phase === 2) {
      // Phase 2: Warm Amber / Orange Enraged Aura
      ctx.save();
      const glowGrad = ctx.createRadialGradient(
        screenX + this.width / 2, screenY + this.height / 2, 20,
        screenX + this.width / 2, screenY + this.height / 2, 105
      );
      glowGrad.addColorStop(0, 'rgba(249, 115, 22, 0.45)');
      glowGrad.addColorStop(0.7, 'rgba(239, 68, 68, 0.2)');
      glowGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(screenX - 50, screenY - 50, this.width + 100, this.height + 100);
      ctx.restore();
    } else if (this.phase === 3) {
      // Phase 3: Intense Ruby / Crimson Critical Rage Aura with dynamic pulsing
      ctx.save();
      const pulseSize = 100 + Math.sin(this.floatTimer * 6) * 15;
      const glowGrad = ctx.createRadialGradient(
        screenX + this.width / 2, screenY + this.height / 2, 20,
        screenX + this.width / 2, screenY + this.height / 2, pulseSize
      );
      glowGrad.addColorStop(0, 'rgba(220, 38, 38, 0.65)');
      glowGrad.addColorStop(0.5, 'rgba(185, 28, 28, 0.35)');
      glowGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(screenX - 60, screenY - 60, this.width + 120, this.height + 120);
      ctx.restore();
    }

    ctx.save();

    // Determine Filter:
    // Hit flash takes priority (bright white-red flash)
    if (this.hitFlashTimer > 0 && Math.floor(Date.now() / 60) % 2 === 0) {
      ctx.filter = 'brightness(2.2) sepia(1) hue-rotate(-50deg) saturate(5)';
    } else if (this.phase === 3) {
      // Phase 3: VISIBLY RED TRANSFORMATION!
      // Transforms the boss sprite and books into intense crimson while preserving line-art and details
      ctx.filter = 'sepia(1) hue-rotate(-50deg) saturate(6) brightness(0.95)';
    }

    // Draw Left Magic Book
    const leftScreenX = camera.worldToScreenX(this.leftBook.x);
    const leftScreenY = camera.worldToScreenY(this.leftBook.y);
    if (this.leftBookImg.complete && this.leftBookImg.naturalWidth > 0) {
      ctx.drawImage(this.leftBookImg, leftScreenX, leftScreenY, this.leftBook.width, this.leftBook.height);
    } else {
      ctx.fillStyle = this.phase === 3 ? '#991b1b' : '#b45309';
      ctx.fillRect(leftScreenX, leftScreenY, this.leftBook.width, this.leftBook.height);
    }

    // Draw Right Magic Book
    const rightScreenX = camera.worldToScreenX(this.rightBook.x);
    const rightScreenY = camera.worldToScreenY(this.rightBook.y);
    if (this.rightBookImg.complete && this.rightBookImg.naturalWidth > 0) {
      ctx.drawImage(this.rightBookImg, rightScreenX, rightScreenY, this.rightBook.width, this.rightBook.height);
    } else {
      ctx.fillStyle = this.phase === 3 ? '#991b1b' : '#b45309';
      ctx.fillRect(rightScreenX, rightScreenY, this.rightBook.width, this.rightBook.height);
    }

    // Draw Main Boss Body (Book Stack & Glowing Eyes & Papers)
    if (this.bodyImg.complete && this.bodyImg.naturalWidth > 0) {
      ctx.drawImage(this.bodyImg, screenX, screenY, this.width, this.height);
    } else if (this.fullImg.complete && this.fullImg.naturalWidth > 0) {
      ctx.drawImage(this.fullImg, screenX - 50, screenY, this.width + 100, this.height);
    } else {
      ctx.fillStyle = this.phase === 3 ? '#7f1d1d' : '#451a03';
      ctx.fillRect(screenX, screenY, this.width, this.height);
    }

    // Pulsing Glowing Eyes Overlay
    const eyeAlpha = this.phase === 3 ? (0.8 + Math.sin(this.floatTimer * 8) * 0.2) : (0.6 + Math.sin(this.floatTimer * 4) * 0.4);
    ctx.fillStyle = this.phase === 3 ? `rgba(255, 230, 0, ${eyeAlpha})` : `rgba(239, 68, 68, ${eyeAlpha})`;
    ctx.beginPath();
    ctx.arc(screenX + 44, screenY + 44, this.phase === 3 ? 6 : 5, 0, Math.PI * 2);
    ctx.arc(screenX + 66, screenY + 44, this.phase === 3 ? 6 : 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Render Floating Phase Transition Banner above Boss
    if (this.phaseBannerTimer > 0) {
      this._renderPhaseBanner(ctx, screenX + this.width / 2, screenY - 20);
    }
  }

  _renderPhaseBanner(ctx, centerX, centerY) {
    ctx.save();
    const bannerAlpha = Math.min(1, this.phaseBannerTimer / 0.5);
    ctx.globalAlpha = bannerAlpha;

    const isPhase3 = this.phase === 3;
    const pulse = Math.sin(Date.now() / 100) * 2;
    const y = centerY + pulse;

    ctx.font = 'bold 9px "Press Start 2P", monospace, sans-serif';
    ctx.textAlign = 'center';

    const text = isPhase3 ? '🔥 CRITICAL RAGE! 🔥' : '⚡ BOSS ENRAGED! ⚡';
    const textWidth = ctx.measureText(text).width;
    const boxW = textWidth + 24;
    const boxH = 22;

    // Background
    ctx.fillStyle = isPhase3 ? 'rgba(69, 10, 10, 0.9)' : 'rgba(30, 20, 10, 0.9)';
    ctx.fillRect(centerX - boxW / 2, y - boxH / 2, boxW, boxH);

    // Border
    ctx.strokeStyle = isPhase3 ? '#ef4444' : '#f59e0b';
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - boxW / 2, y - boxH / 2, boxW, boxH);

    // Text
    ctx.fillStyle = isPhase3 ? '#fee2e2' : '#fef08a';
    ctx.fillText(text, centerX, y + 3);

    ctx.restore();
  }
}
