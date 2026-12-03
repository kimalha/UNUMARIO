// ==========================================================================
// UNU CAMPUS ADVENTURE — GRADUATION CELEBRATION ANIMATION (VICTORY SCREEN)
// Asset: Wisuda Sprite Sheet (Transparent Standardized 160x220 Frames)
// ==========================================================================

export class GraduationCelebration {
  constructor(canvasId = 'graduation-canvas') {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.active = false;
    this.animId = null;
    this.lastTime = 0;

    // Sprite Sheet Asset
    this.sheet = new Image();
    this.sheet.src = '/assets/victory/graduation_celebration_sheet.png';
    this.frameWidth = 160;
    this.frameHeight = 220;

    // Graduating Student Group Configuration (5 Students)
    // Cohesive celebration arrangement with depth, diploma raises, and leaping cheers
    this.students = [
      {
        id: 'far-left',
        x: 55,
        y: 85,
        scale: 0.35,
        sequence: [14, 15, 0, 3, 4, 3, 0, 15],
        frameDuration: 0.22,
        timer: 0.05,
        index: 0,
      },
      {
        id: 'mid-left',
        x: 98,
        y: 85,
        scale: 0.36,
        sequence: [10, 11, 12, 13, 11, 10, 12],
        frameDuration: 0.19,
        timer: 0.12,
        index: 1,
      },
      {
        id: 'center-leader',
        x: 141,
        y: 85,
        scale: 0.38,
        sequence: [4, 5, 6, 8, 9, 8, 6, 5],
        frameDuration: 0.17,
        timer: 0.0,
        index: 2,
      },
      {
        id: 'mid-right',
        x: 185,
        y: 85,
        scale: 0.36,
        sequence: [7, 8, 9, 7, 5, 6, 7],
        frameDuration: 0.19,
        timer: 0.08,
        index: 3,
      },
      {
        id: 'far-right',
        x: 228,
        y: 85,
        scale: 0.35,
        sequence: [19, 20, 1, 4, 6, 17, 18, 20],
        frameDuration: 0.21,
        timer: 0.15,
        index: 4,
      },
    ];

    // Subtle celebration sparkles around the group
    this.sparkles = [
      { x: 125, y: 18, phase: 0.0, size: 3, color: '#fef08a' },
      { x: 195, y: 14, phase: 1.5, size: 4, color: '#f59e0b' },
      { x: 160, y: 10, phase: 3.0, size: 3, color: '#60a5fa' },
      { x: 80,  y: 22, phase: 4.2, size: 3, color: '#34d399' },
      { x: 260, y: 20, phase: 2.1, size: 3, color: '#f43f5e' },
      { x: 170, y: 25, phase: 5.0, size: 2, color: '#fef08a' },
    ];

    this._loop = this._loop.bind(this);
  }

  start() {
    if (this.active) return;
    this.active = true;
    this.lastTime = performance.now();

    // Reset student timers and animation offsets
    this.students.forEach((s, idx) => {
      s.timer = idx * 0.06;
      s.index = idx % s.sequence.length;
    });

    if (this.canvas) {
      this.ctx = this.canvas.getContext('2d');
    }

    this.animId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.active = false;
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  _loop(currentTime) {
    if (!this.active) return;

    const dt = Math.min(0.1, (currentTime - this.lastTime) / 1000);
    this.lastTime = currentTime;

    this.update(dt);
    this.render();

    this.animId = requestAnimationFrame(this._loop);
  }

  update(dt) {
    // Update individual student animation frames
    for (const student of this.students) {
      student.timer += dt;
      if (student.timer >= student.frameDuration) {
        student.timer = 0;
        student.index = (student.index + 1) % student.sequence.length;
      }
    }
  }

  render() {
    if (!this.ctx || !this.canvas) return;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Disable image smoothing for crisp pixel-art scaling
    ctx.imageSmoothingEnabled = false;

    // Render subtle celebratory sparkles in background
    this._renderSparkles(ctx);

    // Draw students in layered order (outer flanks first, then inner, then center leader in front)
    // Order by student IDs: [0, 4, 1, 3, 2]
    const renderOrder = [0, 4, 1, 3, 2];

    for (const sIdx of renderOrder) {
      const student = this.students[sIdx];
      const frameNum = student.sequence[student.index];
      const sx = frameNum * this.frameWidth;
      const sy = 0;

      const drawW = Math.round(this.frameWidth * student.scale);
      const drawH = Math.round(this.frameHeight * student.scale);
      const drawX = Math.round(student.x);
      const drawY = Math.round(student.y - drawH);

      if (this.sheet.complete && this.sheet.naturalWidth > 0) {
        ctx.drawImage(
          this.sheet,
          sx, sy, this.frameWidth, this.frameHeight,
          drawX, drawY, drawW, drawH
        );
      }
    }
  }

  _renderSparkles(ctx) {
    const time = Date.now() / 250;

    for (const sp of this.sparkles) {
      const alpha = 0.3 + Math.sin(time + sp.phase) * 0.5;
      if (alpha <= 0) continue;

      const floatY = sp.y + Math.sin(time * 0.8 + sp.phase) * 3;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.fillStyle = sp.color;

      // Draw diamond / 4-point star sparkle
      const half = sp.size / 2;
      ctx.fillRect(sp.x - half, floatY, sp.size, 1);
      ctx.fillRect(sp.x, floatY - half, 1, sp.size);
      ctx.restore();
    }
  }
}
