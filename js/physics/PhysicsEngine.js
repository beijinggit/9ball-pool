// js/physics/PhysicsEngine.js
import { Ball } from '../Ball.js';
import { Collision } from './Collision.js';
import { Cushion } from './Cushion.js';
import { Pocket } from './Pocket.js';
import { Friction } from './Friction.js';

export class PhysicsEngine {
  constructor(table) {
    this.table = table;
    this.fixedDt = 1 / 240;
    this.cushionHits = 0;
    this.firstContact = null;
  }

  step(balls, totalDt) {
    const pocketedThisStep = [];
    let remaining = totalDt;
    this.cushionHits = 0;
    this.firstContact = null;

    while (remaining > 0) {
      const dt = Math.min(this.fixedDt, remaining);
      remaining -= dt;

      for (const ball of balls) {
        if (ball.pocketed) continue;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        if (!this.table.isInsideTable(ball.x, ball.y)) {
          ball.pocketed = true;
          ball.vx = 0;
          ball.vy = 0;
          ball.omega = 0;
          pocketedThisStep.push(ball.id);
        }
      }

      Collision.resolveAll(balls);
      this.cushionHits += Cushion.resolveAll(balls, this.table.cushions);

      const pocketed = Pocket.checkAll(balls, this.table.pockets);
      for (const id of pocketed) {
        if (!pocketedThisStep.includes(id)) {
          pocketedThisStep.push(id);
        }
      }

      if (this.firstContact === null) {
        const cue = balls[0];
        if (!cue.pocketed) {
          const R = Ball.RADIUS;
          for (let i = 1; i < balls.length; i++) {
            const b = balls[i];
            if (b.pocketed) continue;
            const dx = b.x - cue.x;
            const dy = b.y - cue.y;
            if (Math.sqrt(dx * dx + dy * dy) <= R * 2 + 0.5) {
              this.firstContact = b.id;
              break;
            }
          }
        }
      }
    }

    for (const ball of balls) {
      if (!ball.pocketed) {
        Friction.apply(ball, totalDt);
      }
    }

    return pocketedThisStep;
  }
}
