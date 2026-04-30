// js/physics/Friction.js
export const Friction = {
  LINEAR_MU: 0.18,
  ANGULAR_MU: 0.12,
  STOP_THRESHOLD: 0.2,
  SPIN_STOP_THRESHOLD: 0.01,

  apply(ball, dt) {
    const speed = ball.speed;
    if (speed > Friction.STOP_THRESHOLD) {
      const frictionDecel = Friction.LINEAR_MU * 980 * dt;
      const newSpeed = Math.max(0, speed - frictionDecel);
      const ratio = newSpeed / speed;
      ball.vx *= ratio;
      ball.vy *= ratio;
    } else if (speed > 0) {
      ball.vx = 0;
      ball.vy = 0;
    }

    if (Math.abs(ball.omega) > Friction.SPIN_STOP_THRESHOLD) {
      const sign = Math.sign(ball.omega);
      ball.omega -= sign * Friction.ANGULAR_MU * 980 * dt;
      if (Math.sign(ball.omega) !== sign) {
        ball.omega = 0;
      }
    } else if (Math.abs(ball.omega) > 0) {
      ball.omega = 0;
    }
  },

  allStopped(balls) {
    return balls.every(b =>
      b.pocketed || (b.speed <= Friction.STOP_THRESHOLD && Math.abs(b.omega) <= Friction.SPIN_STOP_THRESHOLD)
    );
  },
};
