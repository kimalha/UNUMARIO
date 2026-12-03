// ==========================================================================
// UNU CAMPUS ADVENTURE — 2D PLATFORMER PHYSICS & COLLISION RESOLVER
// ==========================================================================

export class Physics {
  static checkAABB(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  // Resolve entity movement with solid ground & floating platforms
  static resolvePlatformCollision(entity, platforms, prevY) {
    let onGround = false;

    // Entity feet hitbox (slightly inset for responsive platforming)
    const entityBox = {
      x: entity.x + 8,
      y: entity.y,
      width: entity.width - 16,
      height: entity.height,
    };

    for (const plat of platforms) {
      // Check horizontal alignment
      const overlapX = entityBox.x + entityBox.width > plat.x && entityBox.x < plat.x + plat.width;
      if (!overlapX) continue;

      if (plat.isOneWay) {
        // One-way platform: only land if falling down and player feet were at or above platform top
        const feetPrev = prevY + entity.height;
        const feetCurrent = entity.y + entity.height;

        if (entity.vy >= 0 && feetPrev <= plat.y + 12 && feetCurrent >= plat.y) {
          entity.y = plat.y - entity.height;
          entity.vy = 0;
          onGround = true;
          entity.currentPlatform = plat;
        }
      } else {
        // Solid block platform
        if (this.checkAABB(entityBox, plat)) {
          // Landing on top
          if (prevY + entity.height <= plat.y + 12 && entity.vy >= 0) {
            entity.y = plat.y - entity.height;
            entity.vy = 0;
            onGround = true;
            entity.currentPlatform = plat;
          }
          // Hitting ceiling from below
          else if (prevY >= plat.y + plat.height - 12 && entity.vy < 0) {
            entity.y = plat.y + plat.height;
            entity.vy = 0;
          }
          // Horizontal side collisions
          else if (entity.vx > 0 && entity.x + entity.width - entity.vx <= plat.x + 10) {
            entity.x = plat.x - entity.width;
            entity.vx = 0;
          } else if (entity.vx < 0 && entity.x - entity.vx >= plat.x + plat.width - 10) {
            entity.x = plat.x + plat.width;
            entity.vx = 0;
          }
        }
      }
    }

    return onGround;
  }
}
