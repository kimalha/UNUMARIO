// ==========================================================================
// UNU CAMPUS ADVENTURE — CAMPUS CANNON & FLAMING CANNONBALL PROJECTILE
// ==========================================================================

import { Physics } from '../engine/Physics.js';

export class FireballProjectile {
  constructor(x, y, targetX, targetY, speed = 520) {
    this.x = x;
    this.y = y;
    this.width = 38;
    this.height = 20;

    const dx = targetX - x;
    const dy = targetY - y;
    const dist = Math.hypot(dx, dy) || 1;

    this.vx = (dx / dist) * speed;
    this.vy = (dy / dist) * speed;
    this.angle = Math.atan2(dy, dx); // Angle of flight in radians
    this.speed = speed;
    this.alive = true;
    this.lifetime = 4.0; // max seconds before cleanup

    // Fireball Sprite & Animation
    this.sheet = new Image();
    this.sheet.src = '/assets/cannon/fireball_sheet.png';
    this.totalFrames = 8;
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.frameDuration = 0.06; // fast flickering flames
    this.frameWidth = 280;
    this.frameHeight = 110;
  }

  update(boss, audio, camera, dt) {
    if (!this.alive) return;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.lifetime -= dt;

    if (this.lifetime <= 0) {
      this.alive = false;
      return;
    }

    // Cycle fire animation frames
    this.frameTimer += dt;
    if (this.frameTimer >= this.frameDuration) {
      this.frameTimer = 0;
      this.frameIndex = (this.frameIndex + 1) % this.totalFrames;
    }

    // Check hit against boss
    if (boss && !boss.isDead) {
      // Create hitbox centered on the dark cannonball core (the front of the projectile)
      const coreCenterX = this.x + Math.cos(this.angle) * 12;
      const coreCenterY = this.y + Math.sin(this.angle) * 12;
      const coreBox = {
        x: coreCenterX - 16,
        y: coreCenterY - 16,
        width: 32,
        height: 32,
      };

      if (Physics.checkAABB(coreBox, boss)) {
        this.alive = false;
        const damage = 25; // Existing STRIKE damage
        boss.takeDamage(damage, audio, camera);
        if (camera) camera.shake(8, 0.3);
      }
    }
  }

  render(ctx, camera) {
    if (!this.alive) return;

    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);

    ctx.save();
    ctx.translate(screenX, screenY);
    // Rotate along velocity vector so the dark iron ball leads and flame trail follows behind
    ctx.rotate(this.angle);

    const renderW = 54;
    const renderH = 22;

    if (this.sheet.complete && this.sheet.naturalWidth > 0) {
      const sx = this.frameIndex * this.frameWidth;
      // Frame orientation in fireball_sheet has dark core on the right and flame tail on the left
      // Offset so the dark core is at (+renderW/4) and tail trails back at (-3*renderW/4)
      ctx.drawImage(
        this.sheet,
        sx, 0, this.frameWidth, this.frameHeight,
        -renderW * 0.65, -renderH / 2, renderW, renderH
      );
    } else {
      // Fallback
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export const CannonState = {
  READY: 'READY',
  FIRING: 'FIRING',
  RECHARGING: 'RECHARGING',
  RELOCATING: 'RELOCATING',
};

export class Cannon {
  constructor(arenaX = 3800) {
    this.arenaX = arenaX;
    this.width = 68;
    this.height = 38;

    // Predefined reachable valid arena locations (Option A)
    this.validLocations = [
      { x: arenaX + 130, y: 312, name: 'Left Lower Terrace' },  // x: 3930, on platform y: 350
      { x: arenaX + 180, y: 202, name: 'Left High Podium' },    // x: 3980, on platform y: 240
      { x: arenaX + 440, y: 252, name: 'Center Library Arch' }, // x: 4240, on platform y: 290
      { x: arenaX + 660, y: 202, name: 'Right High Podium' },   // x: 4460, on platform y: 240
      { x: arenaX + 680, y: 312, name: 'Right Lower Terrace' }, // x: 4480, on platform y: 350
      { x: arenaX + 340, y: 422, name: 'Courtyard Plaza Ground' }, // x: 4140, on ground y: 460
    ];

    this.currentLocationIndex = 1; // start at Left High Podium (former STRIKE switch 1)
    const initLoc = this.validLocations[this.currentLocationIndex];
    this.x = initLoc.x;
    this.y = initLoc.y;

    // Cannon State
    this.state = CannonState.READY;
    this.cooldownDuration = 3.5; // Existing STRIKE cooldown
    this.cooldownTimer = 0;
    this.recoilOffset = 0;
    this.facingRight = true;

    // Active Projectiles
    this.fireballs = [];

    // Cannon Asset
    this.image = new Image();
    this.image.src = '/assets/cannon/cannon.png';
  }

  fire(boss, audio, camera) {
    if (this.state !== CannonState.READY || !boss || boss.isDead) return false;

    this.state = CannonState.FIRING;
    this.cooldownTimer = this.cooldownDuration;
    this.recoilOffset = 8; // visual kickback

    // Determine target (center of the boss)
    const targetX = boss.x + boss.width / 2;
    const targetY = boss.y + boss.height / 2;

    // Cannon barrel points up-right at ~30 deg relative to barrel orientation
    // Determine muzzle spawn position
    this.facingRight = targetX >= this.x;
    const muzzleX = this.facingRight ? this.x + this.width * 0.85 : this.x + this.width * 0.15;
    const muzzleY = this.y + this.height * 0.15;

    // Spawn fireball projectile
    const fireball = new FireballProjectile(muzzleX, muzzleY, targetX, targetY);
    this.fireballs.push(fireball);

    // Audio & Screen Feedback
    if (audio) {
      if (typeof audio.playCannonFire === 'function') {
        audio.playCannonFire();
      } else {
        audio.playBossHit();
      }
    }
    if (camera) camera.shake(5, 0.2);

    // Transition to RECHARGING after firing frame
    setTimeout(() => {
      if (this.state === CannonState.FIRING) {
        this.state = CannonState.RECHARGING;
      }
    }, 150);

    return true;
  }

  relocate() {
    this.state = CannonState.RELOCATING;

    // Pick a new random location distinct from current
    let newIndex = Math.floor(Math.random() * this.validLocations.length);
    if (newIndex === this.currentLocationIndex) {
      newIndex = (newIndex + 1) % this.validLocations.length;
    }

    this.currentLocationIndex = newIndex;
    const targetLoc = this.validLocations[newIndex];

    // Smooth relocation after brief puff
    this.x = targetLoc.x;
    this.y = targetLoc.y;
    this.state = CannonState.READY;
    this.recoilOffset = 0;
  }

  update(player, boss, input, audio, camera, dt) {
    // 1. Update Recoil Animation
    if (this.recoilOffset > 0) {
      this.recoilOffset = Math.max(0, this.recoilOffset - dt * 30);
    }

    // 2. Face toward the boss
    if (boss && !boss.isDead) {
      this.facingRight = (boss.x + boss.width / 2) >= (this.x + this.width / 2);
    }

    // 3. Recharge Timer & Relocation Transition
    if (this.state === CannonState.RECHARGING) {
      this.cooldownTimer -= dt;
      if (this.cooldownTimer <= 0) {
        this.cooldownTimer = 0;
        this.relocate();
      }
    }

    // 4. Player Interaction
    // Check if player is near cannon
    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;
    const cannonCenterX = this.x + this.width / 2;
    const cannonCenterY = this.y + this.height / 2;
    const dist = Math.hypot(playerCenterX - cannonCenterX, playerCenterY - cannonCenterY);

    this.isPlayerNearby = dist < 75;

    if (this.state === CannonState.READY && !boss.isDead && !player.isDead) {
      // Trigger A: Pressing interaction key ('KeyE' or 'KeyF')
      const pressedInteract = input && input.isInteractJustPressed;
      // Trigger B: Jumping/stomping onto the cannon from above (like the former STRIKE switch)
      const stompedOnCannon = (
        player.vy > 0 &&
        player.x + player.width > this.x &&
        player.x < this.x + this.width &&
        player.y + player.height >= this.y &&
        player.y + player.height <= this.y + 24
      );

      if (stompedOnCannon) {
        player.bounce();
        this.fire(boss, audio, camera);
      } else if (this.isPlayerNearby && pressedInteract) {
        this.fire(boss, audio, camera);
      }
    }

    // 5. Update Active Fireballs
    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      const fb = this.fireballs[i];
      fb.update(boss, audio, camera, dt);
      if (!fb.alive) {
        this.fireballs.splice(i, 1);
      }
    }
  }

  render(ctx, camera) {
    // 1. Render Active Fireball Projectiles
    this.fireballs.forEach((fb) => fb.render(ctx, camera));

    // 2. Render Cannon Sprite
    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);

    ctx.save();

    // Horizontal flipping if facing left
    if (!this.facingRight) {
      ctx.translate(screenX + this.width + (this.facingRight ? -this.recoilOffset : this.recoilOffset), screenY);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(screenX - this.recoilOffset, screenY);
    }

    if (this.image.complete && this.image.naturalWidth > 0) {
      // Draw cannon sitting solidly on platform
      ctx.drawImage(this.image, 0, 0, this.width, this.height);
    } else {
      // Fallback
      ctx.fillStyle = '#475569';
      ctx.fillRect(0, 0, this.width, this.height);
    }

    ctx.restore();

    // 3. Render Contextual Interaction Banner / Cooldown HUD above Cannon
    this._renderPrompt(ctx, camera);
  }

  _renderPrompt(ctx, camera) {
    const screenX = camera.worldToScreenX(this.x + this.width / 2);
    const screenY = camera.worldToScreenY(this.y - 14);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = 'bold 9px "Press Start 2P", monospace, sans-serif';

    if (this.state === CannonState.READY) {
      // Pulsing golden banner
      const pulse = Math.sin(Date.now() / 160) * 2;
      const py = screenY + pulse;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(screenX - 70, py - 12, 140, 16);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(screenX - 70, py - 12, 140, 16);

      ctx.fillStyle = '#fef08a';
      ctx.fillText('💣 CANNON READY', screenX, py);

      if (this.isPlayerNearby) {
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 7px "Press Start 2P", monospace, sans-serif';
        ctx.fillText('PRESS [E] OR JUMP', screenX, py + 16);
      }
    } else if (this.state === CannonState.RECHARGING) {
      // Countdown timer bar
      const pct = Math.max(0, this.cooldownTimer / this.cooldownDuration);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(screenX - 60, screenY - 10, 120, 14);
      ctx.strokeStyle = '#64748b';
      ctx.strokeRect(screenX - 60, screenY - 10, 120, 14);

      // Fill bar
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(screenX - 58, screenY - 8, 116 * (1 - pct), 10);

      ctx.fillStyle = '#ffffff';
      ctx.font = '7px "Press Start 2P", monospace, sans-serif';
      ctx.fillText(`RELOAD ${this.cooldownTimer.toFixed(1)}s`, screenX, screenY);
    } else if (this.state === CannonState.FIRING) {
      ctx.fillStyle = '#ef4444';
      ctx.fillText('💥 FIRE!', screenX, screenY);
    }

    ctx.restore();
  }
}
