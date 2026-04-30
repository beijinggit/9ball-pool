// js/physics/Collision.js
import { Ball } from '../Ball.js';

export const Collision = {
  RESTITUTION: 0.96,

  resolveAll(balls) {
    let count = 0;
    const R = Ball.RADIUS;
    const diam = R * 2;

    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i];
        const b = balls[j];
        if (a.pocketed || b.pocketed) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist >= diam) continue;
        if (dist === 0) continue;

        count++;

        const nx = dx / dist;
        const ny = dy / dist;
        const tx = -ny;
        const ty = nx;

        // Always separate overlapping balls
        const overlap = diam - dist;
        const sepX = (overlap / 2) * nx;
        const sepY = (overlap / 2) * ny;
        a.x -= sepX;
        a.y -= sepY;
        b.x += sepX;
        b.y += sepY;

        const vnA = a.vx * nx + a.vy * ny;
        const vnB = b.vx * nx + b.vy * ny;
        const spinContributionA = a.omega * R;
        const spinContributionB = b.omega * R;
        const vnRel = (vnA - vnB) + (spinContributionA - spinContributionB);

        if (vnRel <= 0) continue;

        const impulse = -vnRel * Collision.RESTITUTION;
        a.vx += impulse * nx;
        a.vy += impulse * ny;
        b.vx -= impulse * nx;
        b.vy -= impulse * ny;

        const vnA_tan = a.vx * tx + a.vy * ty;
        const vnB_tan = b.vx * tx + b.vy * ty;
        const vtanRel = vnA_tan - vnB_tan;
        const spinTransfer = vtanRel * 0.1;
        a.omega -= spinTransfer / R;
        b.omega += spinTransfer / R;
      }
    }
    return count;
  },
};
