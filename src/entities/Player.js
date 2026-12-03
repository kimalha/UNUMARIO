// ==========================================================================
// UNU CAMPUS ADVENTURE — STUDENT PLAYER ENTITY
// ==========================================================================

import { Physics } from '../engine/Physics.js';

export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 42;
    this.height = 68;

    // Jump & Kinematics
    this.vx = 0;
    this.vy = 0;
    this.speed = 260;
    this.jumpForce = -500;
    this.doubleJumpForce = -475;
    this.maxJumps = 2;
    this.jumpCount = 0;
    this.gravity = 1350;
    this.maxFallSpeed = 650;

    // State
    this.isGrounded = false;
    this.facingRight = true;
    this.coyoteTimer = 0;
    this.COYOTE_DURATION = 0.12;

    // Health & Stats
    this.maxHealth = 3;
    this.health = 3;
    this.invulnerableTimer = 0;
    this.INVULN_DURATION = 1.6;
    this.isDead = false;

    // Power-up boost
    this.coffeeBoostTimer = 0;

    // Animation frames & sprite sheets
    this.state = 'idle'; // idle, run, jump, fall, land, hurt
    this.frameIndex = 0;
    this.frameTimer = 0;
    this.landTimer = 0;

    // Sprite assets
    this.runSheet = new Image();
    this.runSheet.src = '/assets/player/run_sheet.png';
    this.runFramesCount = 8;

    this.jumpSheet = new Image();
    this.jumpSheet.src = '/assets/player/jump_sheet.png';
    this.jumpFramesCount = 7;

    this.idleImage = new Image();
    this.idleImage.src = '/assets/player/idle.png';
  }

  takeDamage(amount = 1, audio = null, knockbackDir = 1) {
    if (this.invulnerableTimer > 0 || this.isDead) return false;

    this.health -= amount;
    this.invulnerableTimer = this.INVULN_DURATION;
    this.vy = -300;
    this.vx = knockbackDir * 180;

    if (audio) audio.playHurt();

    if (this.health <= 0) {
      this.health = 0;
      this.isDead = true;
    }
    return true;
  }

  bounce() {
    this.vy = -420;
    this.isGrounded = false;
    this.jumpCount = 1; // allow double jump after stomping enemy
  }

  applyCoffeeBoost(duration = 6) {
    this.coffeeBoostTimer = duration;
  }

  update(input, level, audio, dt) {
    if (this.isDead) {
      this.vy += this.gravity * dt;
      this.y += this.vy * dt;
      return;
    }

    const prevY = this.y;
    const currentSpeed = this.coffeeBoostTimer > 0 ? this.speed * 1.3 : this.speed;

    if (this.coffeeBoostTimer > 0) {
      this.coffeeBoostTimer -= dt;
    }

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= dt;
    }

    // Horizontal Movement
    if (input.isLeft) {
      this.vx = -currentSpeed;
      this.facingRight = false;
    } else if (input.isRight) {
      this.vx = currentSpeed;
      this.facingRight = true;
    } else {
      this.vx *= 0.7; // friction
      if (Math.abs(this.vx) < 10) this.vx = 0;
    }

    // Coyote Time
    if (this.isGrounded) {
      this.coyoteTimer = this.COYOTE_DURATION;
      this.jumpCount = 0; // reset jump count when grounded
    } else {
      this.coyoteTimer -= dt;
    }

    // 1. First Jump (Grounded or within Coyote Time)
    if (input.hasBufferedJump && (this.isGrounded || this.coyoteTimer > 0)) {
      this.vy = this.jumpForce;
      this.isGrounded = false;
      this.coyoteTimer = 0;
      this.jumpCount = 1;
      input.consumeBufferedJump();
      input.consumeJumpJustPressed();
      if (audio) audio.playJump();
    }
    // 2. Double Jump (Airborne with distinct new jump key press)
    else if (!this.isGrounded && input.isJumpJustPressed && this.jumpCount < this.maxJumps) {
      this.vy = this.doubleJumpForce;
      this.jumpCount = Math.max(1, this.jumpCount) + 1;
      input.consumeJumpJustPressed();
      input.consumeBufferedJump();
      if (audio) audio.playJump();
    }

    // Variable Jump Height: release jump early to cut upward arc
    if (!input.isJumpHeld && this.vy < -150) {
      this.vy *= 0.5;
    }

    // Apply Gravity
    this.vy += this.gravity * dt;
    if (this.vy > this.maxFallSpeed) this.vy = this.maxFallSpeed;

    // Apply velocities
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Clamp horizontal movement to level boundaries
    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    }
    if (this.x + this.width > level.width) {
      this.x = level.width - this.width;
      this.vx = 0;
    }

    // Platform & Ground Collision
    const wasGrounded = this.isGrounded;
    this.isGrounded = Physics.resolvePlatformCollision(this, level.platforms, prevY);

    // Landing sound & state
    if (!wasGrounded && this.isGrounded) {
      this.landTimer = 0.12;
      this.jumpCount = 0;
      if (audio && this.vy >= 0) audio.playLand();
    }

    // Pitfall Death (fallen off campus ledge)
    if (this.y > level.height + 100) {
      this.takeDamage(3, audio);
    }

    // Animation State Evaluation
    this._updateAnimation(dt);
  }

  _updateAnimation(dt) {
    if (this.landTimer > 0) {
      this.landTimer -= dt;
      this.state = 'land';
    } else if (!this.isGrounded) {
      this.state = this.vy < 0 ? 'jump' : 'fall';
    } else if (Math.abs(this.vx) > 20) {
      this.state = 'run';
    } else {
      this.state = 'idle';
    }

    // Frame timing
    this.frameTimer += dt;
    const runFrameDuration = this.coffeeBoostTimer > 0 ? 0.07 : 0.09;

    if (this.state === 'run') {
      if (this.frameTimer >= runFrameDuration) {
        this.frameTimer = 0;
        this.frameIndex = (this.frameIndex + 1) % this.runFramesCount;
      }
    } else if (this.state === 'jump') {
      this.frameIndex = 2; // rising frame
    } else if (this.state === 'fall') {
      this.frameIndex = 4; // mid-air/falling frame
    } else if (this.state === 'land') {
      this.frameIndex = 6; // landing crouch frame
    } else {
      this.frameIndex = 0;
      this.frameTimer = 0;
    }
  }

  render(ctx, camera) {
    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);

    // Invulnerability Blink Effect
    if (this.invulnerableTimer > 0 && Math.floor(Date.now() / 80) % 2 === 0) {
      return; // skip frame to blink
    }

    ctx.save();

    // Coffee speed boost aura
    if (this.coffeeBoostTimer > 0) {
      ctx.beginPath();
      ctx.arc(screenX + this.width / 2, screenY + this.height / 2, 34, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.fill();
    }

    // Flip horizontal when facing left
    if (!this.facingRight) {
      ctx.translate(screenX + this.width, screenY);
      ctx.scale(-1, 1);
    } else {
      ctx.translate(screenX, screenY);
    }

    // Target render dimensions (scaled neatly from 128x192 source frames)
    const renderW = 54;
    const renderH = 80;
    const drawOffsetX = (this.width - renderW) / 2;
    const drawOffsetY = this.height - renderH + 2;

    const srcW = 128;
    const srcH = 192;

    if (this.state === 'run' && this.runSheet.complete && this.runSheet.naturalWidth > 0) {
      const sx = this.frameIndex * srcW;
      ctx.drawImage(
        this.runSheet,
        sx, 0, srcW, srcH,
        drawOffsetX, drawOffsetY, renderW, renderH
      );
    } else if ((this.state === 'jump' || this.state === 'fall' || this.state === 'land') &&
               this.jumpSheet.complete && this.jumpSheet.naturalWidth > 0) {
      const sx = this.frameIndex * srcW;
      ctx.drawImage(
        this.jumpSheet,
        sx, 0, srcW, srcH,
        drawOffsetX, drawOffsetY, renderW, renderH
      );
    } else {
      // Idle frame
      if (this.idleImage.complete && this.idleImage.naturalWidth > 0) {
        ctx.drawImage(
          this.idleImage,
          0, 0, srcW, srcH,
          drawOffsetX, drawOffsetY, renderW, renderH
        );
      } else {
        // Fallback pixel rect
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }

    ctx.restore();
  }
}
