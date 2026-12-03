// ==========================================================================
// UNU CAMPUS ADVENTURE — COLLECTIBLE ITEMS (CREDITS & COFFEE)
// ==========================================================================

import { Physics } from '../engine/Physics.js';

export class Collectible {
  constructor(x, y, type = 'credit') {
    this.x = x;
    this.y = y;
    this.type = type; // 'credit', 'coffee', 'scroll'
    this.width = type === 'coffee' ? 24 : 20;
    this.height = type === 'coffee' ? 26 : 20;
    this.collected = false;

    this.baseY = y;
    this.floatOffset = Math.random() * Math.PI * 2;
    this.sparkleTimer = 0;
  }

  update(dt) {
    if (this.collected) return;
    this.floatOffset += dt * 3.5;
    this.y = this.baseY + Math.sin(this.floatOffset) * 5;
    this.sparkleTimer += dt;
  }

  checkPlayerCollision(player, audio) {
    if (this.collected || player.isDead) return false;

    if (Physics.checkAABB(player, this)) {
      this.collected = true;

      if (this.type === 'credit') {
        if (audio) audio.playCoin();
        return { type: 'credit', value: 1, score: 100 };
      } else if (this.type === 'coffee') {
        if (audio) audio.playCoffee();
        if (player.health < player.maxHealth) {
          player.health++;
        }
        player.applyCoffeeBoost(7);
        return { type: 'coffee', value: 1, score: 250 };
      } else if (this.type === 'scroll') {
        if (audio) audio.playCoin();
        return { type: 'scroll', value: 1, score: 500 };
      }
    }
    return false;
  }

  render(ctx, camera) {
    if (this.collected) return;

    const screenX = camera.worldToScreenX(this.x);
    const screenY = camera.worldToScreenY(this.y);

    ctx.save();

    if (this.type === 'credit') {
      // Golden SKS Academic Credit Coin with 3D spin effect
      const spinScale = Math.abs(Math.sin(this.floatOffset));
      ctx.translate(screenX + this.width / 2, screenY + this.height / 2);
      ctx.scale(Math.max(0.15, spinScale), 1);

      // Gold coin body
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();

      // "UNU" embossed text or star
      ctx.fillStyle = '#78350f';
      ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('U', 0, 1);
    } else if (this.type === 'coffee') {
      // Hot Campus Coffee Mug with steam
      ctx.translate(screenX, screenY);

      // Mug body
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(2, 6, 16, 18);
      ctx.strokeStyle = '#1d4ed8';
      ctx.strokeRect(2, 6, 16, 18);

      // Handle
      ctx.beginPath();
      ctx.arc(18, 14, 5, -Math.PI / 2, Math.PI / 2);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Steam wisps
      const steamY = -4 + Math.sin(this.floatOffset * 2) * 3;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.fillRect(6, steamY, 2, 4);
      ctx.fillRect(12, steamY - 2, 2, 5);
    } else if (this.type === 'scroll') {
      // Library Thesis Scroll
      ctx.translate(screenX, screenY);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(2, 2, 16, 18);
      ctx.strokeStyle = '#ca8a04';
      ctx.strokeRect(2, 2, 16, 18);
      // Red ribbon
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(2, 9, 16, 4);
    }

    ctx.restore();
  }
}
