// ==========================================================================
// UNU CAMPUS ADVENTURE — CAMPUS LEVEL & PLATFORM DESIGN
// ==========================================================================

import { Security } from '../entities/Security.js';
import { Collectible } from '../entities/Collectible.js';
import { Boss } from '../entities/Boss.js';
import { Cannon } from '../entities/Cannon.js';

export class Level {
  constructor() {
    this.width = 4800;
    this.height = 540;

    // Campus Zones definitions
    this.zones = [
      { name: 'Campus Entrance', startX: 0, endX: 900 },
      { name: 'Main Courtyard', startX: 900, endX: 1900 },
      { name: 'Academic Plaza', startX: 1900, endX: 2900 },
      { name: 'Library & Checkpoint', startX: 2900, endX: 3800 },
      { name: 'The Rectorate (Boss Arena)', startX: 3800, endX: 4800 },
    ];

    // Background Asset
    this.bgImage = new Image();
    this.bgImage.src = '/assets/environment/background.png';

    // Platforms array
    this.platforms = [];
    this.enemies = [];
    this.collectibles = [];
    this.boss = null;
    this.cannon = null; // Campus Cannon weapon

    // Checkpoint position
    this.activeCheckpoint = { x: 80, y: 380 };

    this._buildLevel();
  }

  getCurrentZoneName(playerX) {
    for (const z of this.zones) {
      if (playerX >= z.startX && playerX < z.endX) {
        return z.name;
      }
    }
    return 'UNU Campus';
  }

  _buildLevel() {
    this.platforms = [];
    this.enemies = [];
    this.collectibles = [];

    // --- ZONE 1: CAMPUS ENTRANCE (0 - 900) ---
    // Ground
    this.platforms.push({ x: 0, y: 460, width: 950, height: 80, color: '#334155' });
    
    // Tutorial floating platforms
    this.platforms.push({ x: 260, y: 360, width: 140, height: 20, isOneWay: true });
    this.platforms.push({ x: 440, y: 280, width: 150, height: 20, isOneWay: true });

    // Collectibles in Zone 1
    this.collectibles.push(new Collectible(300, 310, 'credit'));
    this.collectibles.push(new Collectible(340, 310, 'credit'));
    this.collectibles.push(new Collectible(480, 230, 'credit'));
    this.collectibles.push(new Collectible(520, 230, 'credit'));

    // Enemy 1
    this.enemies.push(new Security(680, 384, 120, 65));

    // --- ZONE 2: MAIN COURTYARD (900 - 1900) ---
    // Pit gap at 950 - 1030
    this.platforms.push({ x: 1030, y: 460, width: 850, height: 80, color: '#334155' });

    // Raised courtyard terrace
    this.platforms.push({ x: 970, y: 380, width: 110, height: 20, isOneWay: true });
    this.platforms.push({ x: 1140, y: 330, width: 160, height: 22, isOneWay: true });
    this.platforms.push({ x: 1360, y: 250, width: 180, height: 22, isOneWay: true });
    this.platforms.push({ x: 1600, y: 340, width: 160, height: 22, isOneWay: true });

    // Collectibles in Zone 2
    this.collectibles.push(new Collectible(1180, 280, 'credit'));
    this.collectibles.push(new Collectible(1220, 280, 'credit'));
    this.collectibles.push(new Collectible(1450, 200, 'coffee')); // Coffee power-up!
    this.collectibles.push(new Collectible(1640, 290, 'credit'));
    this.collectibles.push(new Collectible(1680, 290, 'credit'));

    // Enemy 2 & 3
    this.enemies.push(new Security(1350, 384, 150, 75));
    this.enemies.push(new Security(1700, 384, 110, 80));

    // --- ZONE 3: ACADEMIC PLAZA (1900 - 2900) ---
    // Ground
    this.platforms.push({ x: 1950, y: 460, width: 900, height: 80, color: '#334155' });

    // Multi-tier academic stairs & ledges
    this.platforms.push({ x: 2020, y: 360, width: 130, height: 20, isOneWay: true });
    this.platforms.push({ x: 2200, y: 280, width: 150, height: 20, isOneWay: true });
    this.platforms.push({ x: 2400, y: 200, width: 180, height: 20, isOneWay: true });
    this.platforms.push({ x: 2640, y: 290, width: 160, height: 20, isOneWay: true });

    // Collectibles in Zone 3
    this.collectibles.push(new Collectible(2240, 230, 'credit'));
    this.collectibles.push(new Collectible(2280, 230, 'credit'));
    this.collectibles.push(new Collectible(2470, 150, 'scroll')); // Thesis scroll
    this.collectibles.push(new Collectible(2510, 150, 'coffee')); // Campus coffee
    this.collectibles.push(new Collectible(2680, 240, 'credit'));

    // Enemy 4 & 5
    this.enemies.push(new Security(2250, 384, 160, 85));
    this.enemies.push(new Security(2700, 384, 120, 80));

    // --- ZONE 4: LIBRARY & CHECKPOINT (2900 - 3800) ---
    // Checkpoint platform
    this.platforms.push({ x: 2900, y: 460, width: 850, height: 80, color: '#334155' });

    this.platforms.push({ x: 3000, y: 360, width: 140, height: 20, isOneWay: true });
    this.platforms.push({ x: 3200, y: 280, width: 160, height: 20, isOneWay: true });
    this.platforms.push({ x: 3420, y: 350, width: 150, height: 20, isOneWay: true });
    this.platforms.push({ x: 3620, y: 260, width: 160, height: 20, isOneWay: true });

    // Collectibles in Zone 4
    this.collectibles.push(new Collectible(3040, 310, 'credit'));
    this.collectibles.push(new Collectible(3250, 230, 'coffee'));
    this.collectibles.push(new Collectible(3460, 300, 'credit'));
    this.collectibles.push(new Collectible(3660, 210, 'scroll'));

    // Enemy 6
    this.enemies.push(new Security(3300, 384, 180, 90));

    // --- ZONE 5: THE RECTORATE (FINAL BOSS ARENA: 3800 - 4800) ---
    // Arena Floor
    this.platforms.push({ x: 3800, y: 460, width: 1000, height: 80, color: '#1e1b4b' });

    // Left elevated battle podium
    this.platforms.push({ x: 3900, y: 350, width: 150, height: 24, isOneWay: true });
    this.platforms.push({ x: 3960, y: 240, width: 130, height: 24, isOneWay: true });

    // Center high jump platform
    this.platforms.push({ x: 4200, y: 290, width: 160, height: 24, isOneWay: true });

    // Right elevated battle podium
    this.platforms.push({ x: 4440, y: 350, width: 150, height: 24, isOneWay: true });
    this.platforms.push({ x: 4460, y: 240, width: 130, height: 24, isOneWay: true });

    // Campus Cannon weapon in Boss Arena (replaces old STRIKE buttons)
    this.cannon = new Cannon(3800);

    // Final Boss Instance
    this.boss = new Boss(3800, 0);

    // Boss Stage Coffee Health Pickup System (Immediate Spawn on 1 HP + 6s Respawn)
    this.coffeeState = 'inactive'; // 'inactive', 'active', 'respawn_countdown'
    this.bossCoffee = null;
    this.coffeeRespawnTimer = 0;
    this.COFFEE_RESPAWN_DELAY = 6.0;
    this.lastCoffeeSpawnIndex = -1;
    this.coffeeFeedbackTimer = 0;
    this.coffeeFeedbackPos = { x: 0, y: 0 };
    this.bossCoffeeSpawnLocations = [
      { x: 3960, y: 322, name: 'Left Lower Podium' },        // Platform x: 3900, y: 350
      { x: 4010, y: 212, name: 'Left High Podium' },         // Platform x: 3960, y: 240
      { x: 4270, y: 262, name: 'Center High Arch' },         // Platform x: 4200, y: 290
      { x: 4500, y: 322, name: 'Right Lower Podium' },       // Platform x: 4440, y: 350
      { x: 4510, y: 212, name: 'Right High Podium' },        // Platform x: 4460, y: 240
      { x: 4120, y: 432, name: 'Plaza Ground Left-Center' }, // Ground y: 460
      { x: 4360, y: 432, name: 'Plaza Ground Right-Center' },// Ground y: 460
    ];
  }

  update(player, input, audio, camera, dt) {
    // Update Enemies
    for (const enemy of this.enemies) {
      enemy.update(this, dt, player, audio);
      enemy.checkPlayerCollision(player, audio);
    }

    // Update Collectibles
    for (const item of this.collectibles) {
      item.update(dt);
    }

    // Update Campus Cannon Weapon (fires fireball at boss, recharges, and relocates)
    if (this.cannon) {
      this.cannon.update(player, this.boss, input, audio, camera, dt);
    }

    // Boss update if player reached arena
    if (player.x >= 3700 && this.boss && !this.boss.isDead) {
      this.boss.update(player, audio, camera, dt);
    }

    // Update Boss Coffee Health Pickup System
    this._updateBossCoffee(player, audio, dt);
  }

  _updateBossCoffee(player, audio, dt) {
    // Floating feedback animation timer
    if (this.coffeeFeedbackTimer > 0) {
      this.coffeeFeedbackTimer -= dt;
    }

    // 1. Boss Stage Restriction: only active inside boss arena (x >= 3700)
    const inBossStage = player.x >= 3700 && this.boss !== null;
    if (!inBossStage) {
      this.bossCoffee = null;
      this.coffeeState = 'inactive';
      this.coffeeRespawnTimer = 0;
      return;
    }

    // 2. Liveness Check: if player or boss is dead, disable coffee and cancel countdown
    if (player.isDead || this.boss.isDead) {
      this.bossCoffee = null;
      this.coffeeState = 'inactive';
      this.coffeeRespawnTimer = 0;
      return;
    }

    // 3. Full HP Rule: If player reaches maximum health (e.g. 3/3), stop all spawning and countdowns
    if (player.health >= player.maxHealth) {
      this.bossCoffee = null;
      this.coffeeState = 'inactive';
      this.coffeeRespawnTimer = 0;
      return;
    }

    // 4. MAIN RULE: Immediate Spawn when HP reaches exactly 1
    // "When the player's HP reaches exactly 1: The coffee MUST SPAWN IMMEDIATELY. There is NO initial 6-second delay."
    // "When HP reaches exactly 1, the immediate spawn trigger takes priority over an existing respawn countdown."
    if (player.health === 1 && this.bossCoffee === null) {
      this.coffeeRespawnTimer = 0;
      this._spawnBossCoffee(player);
      this.coffeeState = 'active';
    }

    // 5. Handle ACTIVE State: check player collision and pickup
    if (this.bossCoffee !== null) {
      this.bossCoffee.update(dt);

      const pickup = this.bossCoffee.checkPlayerCollision(player, audio);
      if (pickup) {
        // Collectible already heals 1 HP and plays sound/boost!
        this.coffeeFeedbackTimer = 1.8;
        this.coffeeFeedbackPos = { x: player.x + player.width / 2, y: player.y - 12 };
        this.bossCoffee = null;

        // After collection, check if player's HP is still below maximum
        if (player.health < player.maxHealth) {
          // Start 6-second respawn countdown!
          this.coffeeState = 'respawn_countdown';
          this.coffeeRespawnTimer = 0;
        } else {
          // HP is full, stop spawning!
          this.coffeeState = 'inactive';
          this.coffeeRespawnTimer = 0;
        }
      }
      return;
    }

    // 6. Handle RESPAWN_COUNTDOWN State: 6 seconds delay between pickups until full HP
    if (this.coffeeState === 'respawn_countdown') {
      this.coffeeRespawnTimer += dt;
      if (this.coffeeRespawnTimer >= this.COFFEE_RESPAWN_DELAY) {
        this.coffeeRespawnTimer = 0;
        this._spawnBossCoffee(player);
        this.coffeeState = 'active';
      }
    }
  }

  _spawnBossCoffee(player) {
    if (!this.bossCoffeeSpawnLocations || this.bossCoffeeSpawnLocations.length === 0) return;

    // Pick random location avoiding previous spawn and avoiding immediate overlap with player
    const availableIndices = [];
    for (let i = 0; i < this.bossCoffeeSpawnLocations.length; i++) {
      if (i !== this.lastCoffeeSpawnIndex) {
        const loc = this.bossCoffeeSpawnLocations[i];
        const distToPlayer = Math.hypot(loc.x - player.x, loc.y - player.y);
        if (distToPlayer > 80) {
          availableIndices.push(i);
        }
      }
    }

    const pool = availableIndices.length > 0 ? availableIndices : [0, 1, 2, 3, 4, 5, 6];
    const chosenIndex = pool[Math.floor(Math.random() * pool.length)];
    this.lastCoffeeSpawnIndex = chosenIndex;

    const loc = this.bossCoffeeSpawnLocations[chosenIndex];
    this.bossCoffee = new Collectible(loc.x, loc.y, 'coffee');
  }

  render(ctx, camera) {
    // 1. PARALLAX BACKGROUND
    if (this.bgImage.complete && this.bgImage.naturalWidth > 0) {
      const bgW = 960;
      const bgH = 540;
      // Parallax scroll factor 0.3
      const parallaxX = -(camera.x * 0.25) % bgW;

      ctx.drawImage(this.bgImage, parallaxX, 0, bgW, bgH);
      ctx.drawImage(this.bgImage, parallaxX + bgW, 0, bgW, bgH);
      if (parallaxX > 0) {
        ctx.drawImage(this.bgImage, parallaxX - bgW, 0, bgW, bgH);
      }
    } else {
      // Fallback sunset gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 540);
      grad.addColorStop(0, '#581c87');
      grad.addColorStop(0.5, '#b45309');
      grad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, camera.viewportWidth, camera.viewportHeight);
    }

    // 2. RENDER PLATFORMS & WALKWAYS
    for (const plat of this.platforms) {
      const sx = camera.worldToScreenX(plat.x);
      const sy = camera.worldToScreenY(plat.y);

      // Skip off-screen
      if (sx + plat.width < -50 || sx > camera.viewportWidth + 50) continue;

      ctx.save();
      if (plat.isOneWay) {
        // Wooden/brick academic walkway
        ctx.fillStyle = '#b45309';
        ctx.fillRect(sx, sy, plat.width, plat.height);

        // Gold border top
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(sx, sy, plat.width, 4);

        // Brick texture lines
        ctx.fillStyle = '#78350f';
        for (let bx = 16; bx < plat.width; bx += 24) {
          ctx.fillRect(sx + bx, sy + 4, 2, plat.height - 4);
        }
      } else {
        // Solid campus plaza brick ground
        const groundGrad = ctx.createLinearGradient(sx, sy, sx, sy + plat.height);
        groundGrad.addColorStop(0, plat.color || '#334155');
        groundGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = groundGrad;
        ctx.fillRect(sx, sy, plat.width, plat.height);

        // Green hedge / grass rim along top
        ctx.fillStyle = '#15803d';
        ctx.fillRect(sx, sy, plat.width, 6);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(sx, sy, plat.width, 2);

        // Brick mortar pattern
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let bx = 20; bx < plat.width; bx += 40) {
          ctx.fillRect(sx + bx, sy + 6, 2, plat.height);
        }
      }
      ctx.restore();
    }

    // 3. RENDER CAMPUS CANNON WEAPON & FIREBALLS
    if (this.cannon) {
      this.cannon.render(ctx, camera);
    }

    // 4. RENDER COLLECTIBLES
    for (const item of this.collectibles) {
      item.render(ctx, camera);
    }

    // 5. RENDER ENEMIES
    for (const enemy of this.enemies) {
      enemy.render(ctx, camera);
    }

    // 6. RENDER BOSS
    if (this.boss) {
      this.boss.render(ctx, camera);
    }

    // 7. RENDER BOSS COFFEE HEALTH PICKUP
    if (this.bossCoffee) {
      const cx = camera.worldToScreenX(this.bossCoffee.x + this.bossCoffee.width / 2);
      const cy = camera.worldToScreenY(this.bossCoffee.y + this.bossCoffee.height / 2);

      // Glowing pulsating healing aura
      ctx.save();
      const pulse = 16 + Math.sin(Date.now() / 140) * 4;
      const auraGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, pulse);
      auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.65)');
      auraGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.45)');
      auraGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, pulse, 0, Math.PI * 2);
      ctx.fill();

      // Render the Coffee item
      this.bossCoffee.render(ctx, camera);

      // Floating label above coffee
      ctx.font = 'bold 7px "Press Start 2P", monospace, sans-serif';
      ctx.textAlign = 'center';
      const labelY = camera.worldToScreenY(this.bossCoffee.y - 12) + Math.sin(Date.now() / 180) * 2;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(cx - 36, labelY - 8, 72, 13);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 36, labelY - 8, 72, 13);

      ctx.fillStyle = '#fef08a';
      ctx.fillText('+1 HP ☕', cx, labelY + 1);
      ctx.restore();
    }

    // 8. RENDER COFFEE HEALED FLOATING TEXT FEEDBACK
    if (this.coffeeFeedbackTimer > 0) {
      ctx.save();
      const alpha = Math.min(1, this.coffeeFeedbackTimer / 0.5);
      ctx.globalAlpha = alpha;
      const screenX = camera.worldToScreenX(this.coffeeFeedbackPos.x);
      const screenY = camera.worldToScreenY(this.coffeeFeedbackPos.y) - (1.8 - this.coffeeFeedbackTimer) * 26;

      ctx.font = 'bold 9px "Press Start 2P", monospace, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#22c55e';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 5;
      ctx.fillText('+1 HP! ☕ HEALED!', screenX, screenY);
      ctx.restore();
    }
  }
}
