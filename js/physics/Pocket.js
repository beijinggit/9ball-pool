// js/physics/Pocket.js
import { Ball } from '../Ball.js';

export const Pocket = {
  POCKET_RADIUS_FACTOR: 1.8,
  APPROACH_RADIUS_FACTOR: 2.5,
  MAX_SPEED: 300,

  checkAll(balls, pocketPositions) {
    const pocketed = [];
    const pocketR = Ball.RADIUS * Pocket.POCKET_RADIUS_FACTOR;
    const approachR = Ball.RADIUS * Pocket.APPROACH_RADIUS_FACTOR;

    for (const ball of balls) {
      if (ball.pocketed) continue;
      for (const pocket of pocketPositions) {
        const dx = ball.x - pocket.x;
        const dy = ball.y - pocket.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= pocketR && ball.speed < Pocket.MAX_SPEED) {
          ball.pocketed = true;
          ball.vx = 0;
          ball.vy = 0;
          ball.omega = 0;
          pocketed.push(ball.id);
          break;
        }

        if (dist <= approachR && ball.speed > 0 && ball.speed < Pocket.MAX_SPEED) {
          const pullStrength = (1 - dist / approachR) * 200;
          const nx = dx / dist;
          const ny = dy / dist;
          ball.vx -= nx * pullStrength * 0.016;
          ball.vy -= ny * pullStrength * 0.016;
        }
      }
    }
    return pocketed;
  },
};
