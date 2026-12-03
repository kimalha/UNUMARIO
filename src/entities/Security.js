// ==========================================================================
// UNU CAMPUS ADVENTURE — CAMPUS SECURITY ENEMY ENTITY
// ==========================================================================

import { Physics } from '../engine/Physics.js';

export class SecurityBullet {
  constructor(x, y, dir = 1, speed = 320) {
    this.x = x;
    this.y = y;
    this.width = 14;
    this.height = 6;
    this.vx = dir * speed;
    this.alive = true;
    this.lifeTimer = 2.5;
  }

  update(dt, player, audio) {
    if (!this.alive) return;

    this.x += this.vx * dt;
    this.lifeTimer -= dt;
    if (this.lifeTimer <= 0) {
      this.alive = false;
      return;
    }

    if (player && !player.isDead && Physics.checkAABB(this, player)) {
      this.alive = false;
      const knockback = this.vx >= 0 ? 1 : -1;
      player.takeDamage(1, audio, knockback);
    }
  }

  render(ctx, camera) {
    if (!this.alive) return;

    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);
    if (screenX + this.width < -20 || screenX > camera.viewportWidth + 20) return;

    ctx.save();
    // Outer glow
    ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
    ctx.fillRect(screenX - 2, screenY - 2, this.width + 4, this.height + 4);

    // Bullet body
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(screenX, screenY, this.width, this.height);

    // Bright core
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(screenX + 3, screenY + 1.5, this.width - 6, this.height - 3);
    ctx.restore();
  }
}

export class Security {
  constructor(x, y, patrolRange = 180, speed = 75) {
    this.x = x;
    this.y = y;
    this.startX = x;
    this.width = 46;
    this.height = 76;

    this.patrolMinX = x - patrolRange;
    this.patrolMaxX = x + patrolRange;
    this.speed = speed;
    this.vx = speed;
    this.vy = 0;
    this.gravity = 1200;

    this.facingRight = true;
    this.isDefeated = false;
    this.defeatTimer = 0;

    // Ranged Attack (fires every 2 seconds when spotting player)
    this.bullets = [];
    this.shootCooldown = 0;
    this.shootInterval = 2.0;
    this.visionRangeX = 450;
    this.visionRangeY = 140;

    // Sprite Animation
    this.sheet = new Image();
    this.sheet.src = '/assets/security/patrol_sheet.png';
    this.totalFrames = 4;
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.frameDuration = 0.16; // smooth 4-frame walk
  }

  _canSeePlayer(player) {
    if (!player || player.isDead || this.isDefeated) return false;

    const guardCenterX = this.x + this.width / 2;
    const guardCenterY = this.y + this.height / 2;
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;

    const dx = playerCenterX - guardCenterX;
    const dy = Math.abs(playerCenterY - guardCenterY);

    if (dy > this.visionRangeY) return false;
    if (Math.abs(dx) > this.visionRangeX) return false;

    // Must be facing towards the player
    return this.facingRight ? dx > 0 : dx < 0;
  }

  _fireBullet(audio) {
    const dir = this.facingRight ? 1 : -1;
    const spawnX = this.facingRight ? this.x + this.width + 4 : this.x - 18;
    const spawnY = this.y + 40;
    this.bullets.push(new SecurityBullet(spawnX, spawnY, dir));
    if (audio) audio.playSecurityShoot();
  }

  update(level, dt, player = null, audio = null) {
    // Update active bullets even if guard was defeated
    for (const bullet of this.bullets) {
      bullet.update(dt, player, audio);
    }
    this.bullets = this.bullets.filter(b => b.alive);

    if (this.isDefeated) {
      this.defeatTimer += dt;
      this.vy += this.gravity * dt;
      this.y += this.vy * dt;
      return;
    }

    if (this.shootCooldown > 0) {
      this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    }

    const prevY = this.y;

    // Patrol movement
    if (this.facingRight) {
      this.vx = this.speed;
      if (this.x >= this.patrolMaxX) {
        this.facingRight = false;
      }
    } else {
      this.vx = -this.speed;
      if (this.x <= this.patrolMinX) {
        this.facingRight = true;
      }
    }

    // Apply gravity
    this.vy += this.gravity * dt;
    if (this.vy > 600) this.vy = 600;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Resolve platforms
    Physics.resolvePlatformCollision(this, level.platforms, prevY);

    // Animation frames
    this.frameTimer += dt;
    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      this.frameIndex = (this.frameIndex + 1) % this.totalFrames;
    }

    // Shoot a bullet every 2 seconds while seeing the player
    if (this._canSeePlayer(player) && this.shootCooldown <= 0) {
      this._fireBullet(audio);
      this.shootCooldown = this.shootInterval;
    }
  }

  checkPlayerCollision(player, audio) {
    if (this.isDefeated || player.isDead) return;

    // AABB overlap
    if (Physics.checkAABB(player, this)) {
      // Check stomp from above
      const playerBottom = player.y + player.height;
      const isFalling = player.vy > 0;
      const hitHead = playerBottom <= this.y + 26;

      if (isFalling && hitHead) {
        // Player stomps security!
        this.isDefeated = true;
        this.vy = -180;
        player.bounce();
        if (audio) audio.playStomp();
      } else {
        // Security catches player!
        const knockback = player.x < this.x ? -1 : 1;
        player.takeDamage(1, audio, knockback);
      }
    }
  }

  render(ctx, camera) {
    // Render active bullets first so they stay visible even after guard disappears
    for (const bullet of this.bullets) {
      bullet.render(ctx, camera);
    }

    // If defeated for over 2 seconds, don't render guard sprite
    if (this.isDefeated && this.defeatTimer > 2.0) return;

    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);

    ctx.save();

    // Flashlight beam effect when alive
    if (!this.isDefeated) {
      ctx.save();
      const beamOriginX = this.facingRight ? screenX + this.width + 8 : screenX - 8;
      const beamOriginY = screenY + 44;
      const beamLength = 100;
      const beamDir = this.facingRight ? 1 : -1;

      const grad = ctx.createRadialGradient(
        beamOriginX, beamOriginY, 5,
        beamOriginX + beamDir * beamLength, beamOriginY, 60
      );
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');

      ctx.beginPath();
      ctx.moveTo(beamOriginX, beamOriginY);
      ctx.lineTo(beamOriginX + beamDir * beamLength, beamOriginY - 30);
      ctx.lineTo(beamOriginX + beamDir * beamLength, beamOriginY + 30);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }

    // Flip horizontal when facing left
    if (!this.facingRight) {
      ctx.translate(screenX + this.width, screenY);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(screenX, screenY);
    }

    if (this.isDefeated) {
      // Rotation & fade upon defeat
      ctx.translate(this.width / 2, this.height / 2);
      ctx.rotate(Math.PI * (this.defeatTimer * 2));
      ctx.globalAlpha = Math.max(0, 1 - this.defeatTimer / 1.5);
      ctx.translate(-this.width / 2, -this.height / 2);
    }

    const renderW = 56;
    const renderH = 82;
    const drawOffsetX = (this.width - renderW) / 2;
    const drawOffsetY = this.height - renderH + 2;

    const srcW = 260;
    const srcH = 380;

    if (this.sheet.complete && this.sheet.naturalWidth > 0) {
      const sx = this.frameIndex * srcW;
      ctx.drawImage(
        this.sheet,
        sx, 0, srcW, srcH,
        drawOffsetX, drawOffsetY, renderW, renderH
      );
    } else {
      // Fallback
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();
  }
}
