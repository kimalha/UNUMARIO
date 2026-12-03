// ==========================================================================
// UNU CAMPUS ADVENTURE — 2D SCROLLING CAMERA WITH SCREEN SHAKE
// ==========================================================================

export class Camera {
  constructor(viewportWidth = 960, viewportHeight = 540) {
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.x = 0;
    this.y = 0;
    this.targetX = 0;
    this.targetY = 0;
    
    this.minX = 0;
    this.maxX = 8000;
    this.minY = 0;
    this.maxY = 0;

    this.deadzoneLeft = viewportWidth * 0.35;
    this.deadzoneRight = viewportWidth * 0.45;

    // Screen Shake
    this.shakeIntensity = 0;
    this.shakeDuration = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }

  setBounds(minX, maxX, minY = 0, maxY = 0) {
    this.minX = minX;
    this.maxX = Math.max(minX, maxX - this.viewportWidth);
    this.minY = minY;
    this.maxY = maxY;
  }

  shake(intensity = 8, duration = 0.3) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
  }

  update(player, dt) {
    if (!player) return;

    // Follow player horizontally with forward-facing lead
    const playerScreenX = player.x - this.x;
    const targetLead = player.facingRight ? 40 : -40;
    const desiredX = player.x + targetLead - this.viewportWidth * 0.4;

    // Smooth horizontal interpolation
    this.x += (desiredX - this.x) * Math.min(1, dt * 6);

    // Clamp camera within world bounds
    this.x = Math.max(this.minX, Math.min(this.maxX, this.x));
    this.y = 0; // standard 2D side-scroller lock vertical unless arena shifts

    // Process screen shake
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      const progress = Math.max(0, this.shakeDuration);
      const currentIntensity = this.shakeIntensity * (progress / 0.3);
      this.shakeOffsetX = (Math.random() * 2 - 1) * currentIntensity;
      this.shakeOffsetY = (Math.random() * 2 - 1) * currentIntensity;
    } else {
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }
  }

  worldToScreenX(worldX) {
    return Math.floor(worldX - this.x + this.shakeOffsetX);
  }

  worldToScreenY(worldY) {
    return Math.floor(worldY - this.y + this.shakeOffsetY);
  }
}
