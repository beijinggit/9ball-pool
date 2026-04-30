// js/ai/AIPlayer.js

export class AIPlayer {
  constructor(game) {
    this.game = game;
  }

  get difficulty() {
    if (!this.game.mode || !this.game.mode.startsWith('ai-')) return null;
    return this.game.mode.split('-')[1];
  }

  get errorConfig() {
    switch (this.difficulty) {
      case 'easy': return { aimError: 5, powerError: 0.15 };
      case 'medium': return { aimError: 2, powerError: 0.08 };
      case 'hard': return { aimError: 0.5, powerError: 0.03 };
      default: return { aimError: 0, powerError: 0 };
    }
  }

  computeShot() {
    const balls = this.game.balls;
    const cue = balls[0];
    const targetId = this.game.targetBallId;
    const target = balls.find(b => b.id === targetId);
    const table = this.game.table;

    if (!target || target.pocketed || cue.pocketed) {
      return { angle: 0, power: 0.3, spinOffset: 0 };
    }

    const bestPocket = this.findBestPocket(target, balls);
    let angle, power;

    if (bestPocket) {
      angle = this.computeDirectShotAngle(cue, target, bestPocket);
      power = this.computePower(cue, target, bestPocket);
    } else {
      if (this.difficulty === 'easy') {
        angle = Math.atan2(target.y - cue.y, target.x - cue.x);
        power = 0.5;
      } else {
        const kick = this.computeKickShot(cue, target, table);
        angle = kick.angle;
        power = kick.power;
      }
    }

    const err = this.errorConfig;
    angle += (Math.random() - 0.5) * 2 * (err.aimError * Math.PI / 180);
    power *= 1 + (Math.random() - 0.5) * 2 * err.powerError;
    power = Math.max(0.1, Math.min(1, power));

    return { angle, power, spinOffset: 0 };
  }

  findBestPocket(target, balls) {
    const table = this.game.table;
    let bestPocket = null;
    let bestScore = -Infinity;

    for (const pocket of table.pockets) {
      const dx = pocket.x - target.x;
      const dy = pocket.y - target.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (this.isPathBlocked(target, pocket, balls)) continue;

      const score = -dist;
      if (score > bestScore) {
        bestScore = score;
        bestPocket = pocket;
      }
    }
    return bestPocket;
  }

  isPathBlocked(fromBall, toPoint, balls) {
    const dx = toPoint.x - fromBall.x;
    const dy = toPoint.y - fromBall.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist === 0) return true;

    for (const ball of balls) {
      if (ball.id === 0 || ball.id === fromBall.id || ball.pocketed) continue;

      const bx = ball.x - fromBall.x;
      const by = ball.y - fromBall.y;
      const proj = (bx * dx + by * dy) / dist;
      if (proj < 0 || proj > dist) continue;

      const perpDist = Math.abs(bx * dy - by * dx) / dist;
      if (perpDist < ball.radius * 2.2) return true;
    }
    return false;
  }

  computeDirectShotAngle(cue, target, pocket) {
    const dx = pocket.x - target.x;
    const dy = pocket.y - target.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const nx = dx / dist;
    const ny = dy / dist;

    const R = target.radius;
    const contactX = target.x - nx * R * 2;
    const contactY = target.y - ny * R * 2;

    return Math.atan2(contactY - cue.y, contactX - cue.x);
  }

  computePower(cue, target, pocket) {
    const dx = pocket.x - target.x;
    const dy = pocket.y - target.y;
    const targetDist = Math.sqrt(dx * dx + dy * dy);

    const cueDx = target.x - cue.x;
    const cueDy = target.y - cue.y;
    const cueDist = Math.sqrt(cueDx * cueDx + cueDy * cueDy);

    const totalDist = cueDist + targetDist;
    return Math.min(1, Math.max(0.15, totalDist / 600));
  }

  computeKickShot(cue, target, table) {
    const dx = target.x - cue.x;
    const dy = target.y - cue.y;
    return { angle: Math.atan2(dy, dx), power: 0.7 };
  }
}
