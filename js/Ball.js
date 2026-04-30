// js/Ball.js
export class Ball {
  constructor(id, x, y) {
    this.id = id;       // 0 = cue ball, 1-9 = object balls
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.omega = 0;     // angular velocity (scalar, + = CW)
    this.pocketed = false;
    this.radius = Ball.RADIUS;
  }

  get speed() {
    return Math.sqrt(this.vx * this.vx + this.vy * this.vy);
  }

  get color() {
    return Ball.COLORS[this.id] || '#ffffff';
  }

  get isSolid() {
    return this.id >= 1 && this.id <= 8;
  }

  get isStripe() {
    return this.id === 9;
  }

  clone() {
    const b = new Ball(this.id, this.x, this.y);
    b.vx = this.vx;
    b.vy = this.vy;
    b.omega = this.omega;
    b.pocketed = this.pocketed;
    return b;
  }
}

Ball.RADIUS = 12; // pixels

Ball.COLORS = {
  0: '#f0f0f0',  // cue ball
  1: '#FFD700',  // yellow
  2: '#2255CC',  // blue
  3: '#CC2222',  // red
  4: '#6B2FA0',  // purple
  5: '#FF6600',  // orange
  6: '#006633',  // green
  7: '#8B1A1A',  // maroon
  8: '#111111',  // black
  9: '#FFD700',  // yellow (stripe)
};

export function createBallSet(tableW, tableH, cx, cy) {
  const balls = [];
  const R = Ball.RADIUS;
  const gap = R * 2 + 1;

  balls.push(new Ball(0, cx - tableW * 0.22, cy));

  const rackX = cx + tableW * 0.19;
  const rackY = cy;
  const positions = [
    [0, 0],
    [-1, -1], [1, -1],
    [-2, -2], [0, -2], [2, -2],
    [-3, -3], [-1, -3], [1, -3], [3, -3],
    [-4, -4], [-2, -4], [0, -4], [2, -4], [4, -4],
  ];

  const rackOrder = [1, 2, 3, 4, 9, 5, 6, 7, 8];

  for (let i = 0; i < 9; i++) {
    const [row, col] = positions[i];
    balls.push(new Ball(
      rackOrder[i],
      rackX + col * gap * Math.cos(Math.PI / 6),
      rackY + row * gap * 0.5
    ));
  }

  return balls;
}
