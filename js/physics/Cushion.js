// js/physics/Cushion.js
import { Ball } from '../Ball.js';

export const Cushion = {
  RESTITUTION: 0.75,
  TANGENT_FRICTION: 0.3,

  resolveAll(balls, cushions) {
    let count = 0;
    const R = Ball.RADIUS;
    for (const ball of balls) {
      if (ball.pocketed) continue;
      for (const seg of cushions) {
        if (this.resolveSegment(ball, seg)) count++;
      }
    }
    return count;
  },

  resolveSegment(ball, seg) {
    const R = Ball.RADIUS;
    const sx = ball.x - seg.x1;
    const sy = ball.y - seg.y1;
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const segLen = Math.sqrt(dx * dx + dy * dy);
    if (segLen === 0) return false;

    const ux = dx / segLen;
    const uy = dy / segLen;
    let t = (sx * ux + sy * uy) / segLen;
    t = Math.max(0, Math.min(1, t));

    const cx = seg.x1 + t * dx;
    const cy = seg.y1 + t * dy;
    const distX = ball.x - cx;
    const distY = ball.y - cy;
    const dist = Math.sqrt(distX * distX + distY * distY);

    if (dist >= R) return false;
    if (dist === 0) return false;

    const nx = distX / dist;
    const ny = distY / dist;
    const tx = -ny;
    const ty = nx;

    const vn = ball.vx * nx + ball.vy * ny;
    if (vn >= 0) return false;

    ball.vx -= (1 + Cushion.RESTITUTION) * vn * nx;
    ball.vy -= (1 + Cushion.RESTITUTION) * vn * ny;

    const vt = ball.vx * tx + ball.vy * ty;
    const spinEffect = ball.omega * R;
    const tangentForce = -(vt + spinEffect) * Cushion.TANGENT_FRICTION;
    ball.vx += tangentForce * tx;
    ball.vy += tangentForce * ty;

    ball.omega *= -Cushion.RESTITUTION * 0.6;

    const pushDist = R - dist;
    ball.x += pushDist * nx;
    ball.y += pushDist * ny;

    return true;
  },
};
