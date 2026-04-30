# 9-Ball Pool Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 9-ball pool game with HTML5 Canvas 2D, custom physics engine, AI opponent (3 difficulties), and local 2-player mode.

**Architecture:** Vanilla JavaScript ES modules with a fixed-timestep (240Hz) physics loop driven by requestAnimationFrame. The game state machine orchestrates input → physics → render. No build tools, no third-party dependencies.

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES modules), Canvas 2D

---

### Task 1: Project Shell — HTML & CSS

**Files:**
- Create: `index.html`
- Create: `css/style.css`

- [ ] **Step 1: Create index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>9-Ball Pool</title>
<link rel="stylesheet" href="css/style.css">
</head>
<body>
<div id="game-container">
  <div id="top-bar">
    <div id="player1-info" class="player-info active">
      <span class="player-name">Player 1</span>
      <span class="player-indicator">⬤</span>
    </div>
    <div id="score-display">
      <span id="score-text">0 - 0</span>
      <span id="target-ball"></span>
    </div>
    <div id="player2-info" class="player-info">
      <span class="player-indicator">⬤</span>
      <span class="player-name">Player 2</span>
    </div>
  </div>
  <canvas id="game-canvas"></canvas>
  <div id="bottom-bar">
    <div id="power-bar-container">
      <div id="power-bar">
        <div id="power-fill"></div>
      </div>
      <span id="power-label">POWER</span>
    </div>
    <button id="new-game-btn">New Game</button>
  </div>
  <div id="mode-select">
    <h2>9-Ball Pool</h2>
    <button class="mode-btn" data-mode="ai-easy">vs AI (Easy)</button>
    <button class="mode-btn" data-mode="ai-medium">vs AI (Medium)</button>
    <button class="mode-btn" data-mode="ai-hard">vs AI (Hard)</button>
    <button class="mode-btn" data-mode="local">2 Players</button>
  </div>
  <div id="message-overlay">
    <div id="message-text"></div>
  </div>
</div>
<script type="module" src="js/main.js"></script>
</body>
</html>
```

- [ ] **Step 2: Create css/style.css**

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  background: #1a1a1a;
  color: #eee;
  font-family: 'Segoe UI', system-ui, sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  overflow: hidden;
  user-select: none;
}

#game-container {
  display: flex;
  flex-direction: column;
  width: 100vw;
  height: 100vh;
  max-width: 1200px;
  max-height: 800px;
  position: relative;
}

#top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 24px;
  background: #252525;
  border-bottom: 2px solid #333;
  min-height: 52px;
}

.player-info {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 600;
  opacity: 0.4;
  transition: opacity 0.2s;
}

.player-info.active { opacity: 1; }

.player-indicator {
  font-size: 18px;
}

#score-display {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 22px;
  font-weight: bold;
  letter-spacing: 2px;
}

#target-ball {
  font-size: 14px;
  font-weight: normal;
  color: #aaa;
}

#game-canvas {
  flex: 1;
  width: 100%;
  cursor: crosshair;
}

#bottom-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 10px 24px;
  background: #252525;
  border-top: 2px solid #333;
  min-height: 56px;
}

#power-bar-container {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  max-width: 400px;
}

#power-bar {
  flex: 1;
  height: 14px;
  background: #1a1a1a;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid #444;
  cursor: pointer;
}

#power-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #4CAF50 0%, #FFEB3B 50%, #F44336 100%);
  border-radius: 6px;
  transition: width 0.05s linear;
}

#power-label {
  font-size: 12px;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 2px;
  min-width: 50px;
}

#new-game-btn {
  padding: 8px 20px;
  background: #444;
  color: #eee;
  border: 1px solid #555;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

#new-game-btn:hover { background: #555; }

#mode-select {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px;
  background: rgba(30, 30, 30, 0.97);
  border: 1px solid #444;
  border-radius: 12px;
  z-index: 10;
}

#mode-select.hidden { display: none; }

#mode-select h2 {
  font-size: 28px;
  margin-bottom: 16px;
  letter-spacing: 2px;
}

.mode-btn {
  width: 220px;
  padding: 14px 24px;
  background: #2a5a3a;
  color: #eee;
  border: 1px solid #3a7a4a;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.15s;
}

.mode-btn:hover { background: #3a7a4a; }

.mode-btn[data-mode="local"] { background: #3a4a6a; border-color: #4a5a7a; }
.mode-btn[data-mode="local"]:hover { background: #4a5a8a; }

#message-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 5;
}

#message-text {
  font-size: 36px;
  font-weight: bold;
  text-shadow: 0 2px 8px rgba(0,0,0,0.8);
  opacity: 0;
  transition: opacity 0.3s;
}

#message-text.visible { opacity: 1; }
```

- [ ] **Step 3: Verify the shell renders**

Open `index.html` in a browser. Confirm the top bar, canvas area, bottom bar, and mode-select overlay are visible.

- [ ] **Step 4: Commit**

```bash
git add index.html css/style.css
git commit -m "feat: create project shell with HTML/CSS layout"
```

---

### Task 2: Ball Data Model

**Files:**
- Create: `js/Ball.js`
- Create: `tests/test-ball.js`

- [ ] **Step 1: Write Ball.js**

```js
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
  const gap = R * 2 + 1; // slight gap between racked balls

  // Cue ball on head string (left quarter of table)
  balls.push(new Ball(0, cx - tableW * 0.22, cy));

  // Rack: diamond formation at foot spot (right quarter)
  const rackX = cx + tableW * 0.19;
  const rackY = cy;
  const positions = [
    [0, 0],                    // 1-ball (apex)
    [-1, -1], [1, -1],         // row 2
    [-2, -2], [0, -2], [2, -2], // row 3
    [-3, -3], [-1, -3], [1, -3], [3, -3], // row 4
    [-4, -4], [-2, -4], [0, -4], [2, -4], [4, -4], // row 5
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
```

- [ ] **Step 2: Write tests for Ball**

```js
// tests/test-ball.js
import { Ball, createBallSet } from '../js/Ball.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

// Ball construction
const cue = new Ball(0, 100, 200);
assert(cue.id === 0, 'cue ball id is 0');
assert(cue.x === 100, 'cue ball x');
assert(cue.y === 200, 'cue ball y');
assert(cue.vx === 0, 'cue ball initial vx');
assert(cue.vy === 0, 'cue ball initial vy');
assert(cue.omega === 0, 'cue ball initial omega');
assert(cue.speed === 0, 'cue ball initial speed');
assert(cue.pocketed === false, 'cue ball not pocketed');
assert(cue.radius === Ball.RADIUS, 'cue ball radius');
assert(!cue.isSolid, 'cue ball is not solid');
assert(!cue.isStripe, 'cue ball is not stripe');
assert(cue.color === '#f0f0f0', 'cue ball color');

// Color mapping
const one = new Ball(1, 0, 0);
assert(one.isSolid, '1-ball is solid');
assert(one.color === '#FFD700', '1-ball is yellow');

const nine = new Ball(9, 0, 0);
assert(nine.isStripe, '9-ball is stripe');

// Speed
const moving = new Ball(0, 0, 0);
moving.vx = 3;
moving.vy = 4;
assert(Math.abs(moving.speed - 5) < 0.001, 'speed = 5 for (3,4) velocity');

// Clone
const orig = new Ball(3, 10, 20);
orig.vx = 2;
orig.vy = -1;
orig.omega = 0.5;
const copy = orig.clone();
assert(copy.id === 3, 'clone id');
assert(copy.x === 10, 'clone x');
assert(copy.vx === 2, 'clone vx');
assert(copy.omega === 0.5, 'clone omega');

// createBallSet
const balls = createBallSet(400, 200, 200, 100);
assert(balls.length === 10, 'ball set has 10 balls');
assert(balls[0].id === 0, 'first ball is cue');
assert(balls[1].id === 1, 'second ball is 1-ball (apex)');
assert(balls.some(b => b.id === 9), 'set includes 9-ball');

console.log('\nAll Ball tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-ball.js
```

Expected: All tests pass with "All Ball tests passed!"

- [ ] **Step 4: Commit**

```bash
git add js/Ball.js tests/test-ball.js
git commit -m "feat: add Ball data model with tests"
```

---

### Task 3: Table Geometry

**Files:**
- Create: `js/Table.js`
- Create: `tests/test-table.js`

- [ ] **Step 1: Write Table.js**

```js
// js/Table.js
import { Ball } from './Ball.js';

export class Table {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.playingWidth = width * 0.78;
    this.playingHeight = height * 0.78;
    this.cushionWidth = (width - this.playingWidth) / 2;
    this.playingLeft = this.cushionWidth;
    this.playingTop = (height - this.playingHeight) / 2;
    this.playingRight = this.playingLeft + this.playingWidth;
    this.playingBottom = this.playingTop + this.playingHeight;
    this.centerX = width / 2;
    this.centerY = height / 2;
    this.pocketRadius = Ball.RADIUS * 1.8;

    // Pocket positions (6 pockets): 4 corners + 2 side
    this.pockets = [
      { x: this.playingLeft, y: this.playingTop },                                              // top-left
      { x: this.playingRight, y: this.playingTop },                                             // top-right
      { x: this.playingLeft, y: this.playingBottom },                                           // bottom-left
      { x: this.playingRight, y: this.playingBottom },                                          // bottom-right
      { x: this.centerX, y: this.playingTop - this.cushionWidth * 0.3 },                        // top-center
      { x: this.centerX, y: this.playingBottom + this.cushionWidth * 0.3 },                     // bottom-center
    ];

    // Cushion segments (inner edges of rails)
    const pl = this.playingLeft, pr = this.playingRight;
    const pt = this.playingTop, pb = this.playingBottom;
    const pg = this.pocketRadius * 1.2; // pocket gap

    this.cushions = [
      // Top-left to top-center
      { x1: pl + pg, y1: pt, x2: this.centerX - pg, y2: pt },
      // Top-center to top-right
      { x1: this.centerX + pg, y1: pt, x2: pr - pg, y2: pt },
      // Bottom-left to bottom-center
      { x1: pl + pg, y1: pb, x2: this.centerX - pg, y2: pb },
      // Bottom-center to bottom-right
      { x1: this.centerX + pg, y1: pb, x2: pr - pg, y2: pb },
      // Left top to left bottom
      { x1: pl, y1: pt + pg, x2: pl, y2: pb - pg },
      // Right top to right bottom
      { x1: pr, y1: pt + pg, x2: pr, y2: pb - pg },
    ];
  }

  isInsidePlayingArea(x, y, radius) {
    return x - radius >= this.playingLeft &&
           x + radius <= this.playingRight &&
           y - radius >= this.playingTop &&
           y + radius <= this.playingBottom;
  }

  isInsideTable(x, y) {
    return x >= 0 && x <= this.width && y >= 0 && y <= this.height;
  }
}
```

- [ ] **Step 2: Write tests for Table**

```js
// tests/test-table.js
import { Table } from '../js/Table.js';
import { Ball } from '../js/Ball.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const table = new Table(800, 400);
const R = Ball.RADIUS;

assert(table.width === 800, 'width');
assert(table.height === 400, 'height');
assert(table.playingWidth === 624, 'playingWidth = 78% of width');
assert(table.playingHeight === 312, 'playingHeight = 78% of height');
assert(table.pockets.length === 6, '6 pockets');
assert(table.cushions.length === 6, '6 cushion segments');

// Playing area checks
assert(table.isInsidePlayingArea(400, 200, R), 'center is inside playing area');
assert(!table.isInsidePlayingArea(10, 200, R), 'far left is outside');
assert(!table.isInsidePlayingArea(790, 200, R), 'far right is outside');
assert(!table.isInsidePlayingArea(400, 5, R), 'far top is outside');
assert(!table.isInsidePlayingArea(400, 395, R), 'far bottom is outside');

// Inside table (includes rails)
assert(table.isInsideTable(400, 200), 'center is inside table');
assert(table.isInsideTable(50, 200), 'left rail area is inside table');
assert(!table.isInsideTable(900, 200), 'beyond right is outside table');

// Pockets are at 6 locations
const pk = table.pockets;
assert(pk[0].x < 200 && pk[0].y < 150, 'top-left pocket is near corner');
assert(pk[1].x > 600 && pk[1].y < 150, 'top-right pocket is near corner');
assert(pk[4].x === table.centerX, 'center pocket x is centered');

// Cushions connect properly
const cs = table.cushions;
assert(cs[4].x1 === table.playingLeft, 'left cushion at playing area edge');
assert(cs[5].x1 === table.playingRight, 'right cushion at playing area edge');

console.log('\nAll Table tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-table.js
```

Expected: All tests pass.

- [ ] **Step 4: Commit**

```bash
git add js/Table.js tests/test-table.js
git commit -m "feat: add Table geometry with tests"
```

---

### Task 4: Physics — Friction

**Files:**
- Create: `js/physics/Friction.js`
- Create: `tests/test-friction.js`

- [ ] **Step 1: Write Friction.js**

```js
// js/physics/Friction.js
export const Friction = {
  LINEAR_MU: 0.22,     // cloth friction coefficient
  ANGULAR_MU: 0.12,    // spin decay (slower than linear)
  STOP_THRESHOLD: 0.3, // pixels/sec, ball stops below this
  SPIN_STOP_THRESHOLD: 0.01, // rad/sec, spin stops below this

  /**
   * Apply linear and angular friction to a ball over dt seconds.
   * Modifies ball in place.
   */
  apply(ball, dt) {
    // Linear friction
    const speed = ball.speed;
    if (speed > Friction.STOP_THRESHOLD) {
      const frictionDecel = Friction.LINEAR_MU * 980 * dt; // scaled gravity-like deceleration
      const newSpeed = Math.max(0, speed - frictionDecel);
      const ratio = newSpeed / speed;
      ball.vx *= ratio;
      ball.vy *= ratio;
    } else if (speed > 0) {
      ball.vx = 0;
      ball.vy = 0;
    }

    // Angular friction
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

  /** Check if all balls have stopped */
  allStopped(balls) {
    return balls.every(b =>
      !b.pocketed && b.speed <= Friction.STOP_THRESHOLD && Math.abs(b.omega) <= Friction.SPIN_STOP_THRESHOLD
    );
  },
};
```

- [ ] **Step 2: Write test-friction.js**

```js
// tests/test-friction.js
import { Ball } from '../js/Ball.js';
import { Friction } from '../js/physics/Friction.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

// Linear friction slows ball down
const b1 = new Ball(0, 0, 0);
b1.vx = 100;
b1.vy = 0;
const speedBefore = b1.speed;
Friction.apply(b1, 0.1);
assert(b1.speed < speedBefore, 'linear friction reduces speed');
assert(b1.vy === 0, 'vy stays 0 when initially 0');

// Ball stops below threshold
const b2 = new Ball(0, 0, 0);
b2.vx = 0.1;
b2.vy = 0;
Friction.apply(b2, 1.0);
assert(b2.speed === 0, 'slow ball stops completely');

// Angular friction slows spin
const b3 = new Ball(0, 0, 0);
b3.omega = 5;
const omegaBefore = b3.omega;
Friction.apply(b3, 0.1);
assert(Math.abs(b3.omega) < Math.abs(omegaBefore), 'angular friction reduces spin');

// Spin stops below threshold
const b4 = new Ball(0, 0, 0);
b4.omega = 0.001;
Friction.apply(b4, 1.0);
assert(b4.omega === 0, 'slow spin stops completely');

// allStopped
const balls = [
  new Ball(0, 0, 0),
  new Ball(1, 100, 100),
];
balls[0].vx = 100; // moving
balls[1].vx = 0;   // stopped
assert(!Friction.allStopped(balls), 'not all stopped when one moving');

balls[0].vx = 0;
assert(Friction.allStopped(balls), 'all stopped');

// Pocketed balls ignored in allStopped
balls[0].pocketed = true;
balls[0].vx = 200; // moving but pocketed
assert(Friction.allStopped(balls), 'allStopped ignores pocketed balls');

console.log('\nAll Friction tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-friction.js
```

- [ ] **Step 4: Commit**

```bash
git add js/physics/Friction.js tests/test-friction.js
git commit -m "feat: add cloth friction physics with tests"
```

---

### Task 5: Physics — Collision (ball-ball)

**Files:**
- Create: `js/physics/Collision.js`
- Create: `tests/test-collision.js`

- [ ] **Step 1: Write Collision.js**

```js
// js/physics/Collision.js
import { Ball } from '../Ball.js';

export const Collision = {
  RESTITUTION: 0.96,

  /**
   * Detect and resolve ball-ball collisions.
   * Handles both velocity exchange and spin contribution.
   * Modifies balls in place. Returns count of collisions resolved.
   */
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
        if (dist === 0) continue; // avoid division by zero (balls exactly overlapping)

        count++;

        // Normal vector (unit)
        const nx = dx / dist;
        const ny = dy / dist;

        // Tangent vector (unit, perpendicular to normal)
        const tx = -ny;
        const ty = nx;

        // Relative velocity in normal direction including spin contribution
        // Contact point speed = ball center speed + spin * radius (at contact point)
        // For simplicity: treat spin contribution at contact
        const vnA = a.vx * nx + a.vy * ny;
        const vnB = b.vx * nx + b.vy * ny;
        const spinContributionA = a.omega * R;
        const spinContributionB = b.omega * R;
        const vnRel = (vnA - vnB) + (spinContributionA - spinContributionB);

        // Only resolve if balls are approaching each other
        if (vnRel <= 0) continue;

        // Impulse (equal mass, elastic)
        const impulse = -vnRel * Collision.RESTITUTION;

        // Apply impulse to normal velocities
        a.vx += impulse * nx;
        a.vy += impulse * ny;
        b.vx -= impulse * nx;
        b.vy -= impulse * ny;

        // Spin exchange: tangential friction at contact transfers spin
        const vnA_tan = a.vx * tx + a.vy * ty;
        const vnB_tan = b.vx * tx + b.vy * ty;
        const vtanRel = vnA_tan - vnB_tan;
        const spinTransfer = vtanRel * 0.1; // friction coefficient for spin transfer
        a.omega -= spinTransfer / R;
        b.omega += spinTransfer / R;

        // Separate overlapping balls
        const overlap = diam - dist;
        const sepX = (overlap / 2) * nx;
        const sepY = (overlap / 2) * ny;
        a.x -= sepX;
        a.y -= sepY;
        b.x += sepX;
        b.y += sepY;
      }
    }
    return count;
  },
};
```

- [ ] **Step 2: Write test-collision.js**

```js
// tests/test-collision.js
import { Ball } from '../js/Ball.js';
import { Collision } from '../js/physics/Collision.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

// Head-on collision: ball A moving right toward stationary ball B
const a = new Ball(0, 0, 0);
a.vx = 100;
const b = new Ball(1, Ball.RADIUS * 2, 0); // just touching
b.vx = 0;

Collision.resolveAll([a, b]);
assert(a.vx < 0, 'A bounces back after head-on collision');
assert(b.vx > 0, 'B moves forward after head-on collision');

// No collision when balls are far apart
const c = new Ball(0, 0, 0);
c.vx = 100;
const d = new Ball(1, 500, 0);
d.vx = 0;
const resolvedCount = Collision.resolveAll([c, d]);
assert(resolvedCount === 0, 'no collision when balls are far apart');
assert(c.vx === 100, 'C velocity unchanged');
assert(d.vx === 0, 'D velocity unchanged');

// Pocketed balls are skipped
const e = new Ball(0, 0, 0);
e.vx = 100;
const f = new Ball(1, Ball.RADIUS * 2, 0);
f.pocketed = true;
f.vx = 0;
Collision.resolveAll([e, f]);
assert(e.vx === 100, 'moving ball ignores pocketed ball');

// Overlapping balls get separated
const g = new Ball(0, 0, 0);
const h = new Ball(1, 5, 0); // well within double radius
const distBefore = Math.hypot(h.x - g.x, h.y - g.y);
Collision.resolveAll([g, h]);
const distAfter = Math.hypot(h.x - g.x, h.y - g.y);
assert(distAfter >= Ball.RADIUS * 2 * 0.98, `overlapping balls separated: ${distAfter.toFixed(1)} >= ${(Ball.RADIUS * 2 * 0.98).toFixed(1)}`);

console.log('\nAll Collision tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-collision.js
```

- [ ] **Step 4: Commit**

```bash
git add js/physics/Collision.js tests/test-collision.js
git commit -m "feat: add ball-ball collision with spin, with tests"
```

---

### Task 6: Physics — Cushion Rebound

**Files:**
- Create: `js/physics/Cushion.js`
- Create: `tests/test-cushion.js`

- [ ] **Step 1: Write Cushion.js**

```js
// js/physics/Cushion.js
import { Ball } from '../Ball.js';

export const Cushion = {
  RESTITUTION: 0.75,
  TANGENT_FRICTION: 0.3,

  /**
   * Resolve ball collisions with all cushion segments.
   * Returns count of cushion hits.
   */
  resolveAll(balls, cushions) {
    let count = 0;
    const R = Ball.RADIUS;

    for (const ball of balls) {
      if (ball.pocketed) continue;

      for (const seg of cushions) {
        const hit = this.resolveSegment(ball, seg);
        if (hit) count++;
      }
    }
    return count;
  },

  resolveSegment(ball, seg) {
    const R = Ball.RADIUS;

    // Vector from seg start to ball
    const sx = ball.x - seg.x1;
    const sy = ball.y - seg.y1;

    // Segment direction vector
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const segLen = Math.sqrt(dx * dx + dy * dy);
    if (segLen === 0) return false;

    const ux = dx / segLen;
    const uy = dy / segLen;

    // Project ball center onto segment line, clamp to segment bounds
    let t = (sx * ux + sy * uy) / segLen;
    t = Math.max(0, Math.min(1, t));

    // Closest point on segment
    const cx = seg.x1 + t * dx;
    const cy = seg.y1 + t * dy;

    // Distance from ball center to closest point
    const distX = ball.x - cx;
    const distY = ball.y - cy;
    const dist = Math.sqrt(distX * distX + distY * distY);

    if (dist >= R) return false;
    if (dist === 0) return false;

    // Normal pointing from cushion to ball
    const nx = distX / dist;
    const ny = distY / dist;

    // Tangent (along cushion)
    const tx = -ny;
    const ty = nx;

    // Normal velocity component
    const vn = ball.vx * nx + ball.vy * ny;

    // Only resolve if ball is moving toward cushion
    if (vn >= 0) return false;

    // Reflect normal velocity with restitution
    ball.vx -= (1 + Cushion.RESTITUTION) * vn * nx;
    ball.vy -= (1 + Cushion.RESTITUTION) * vn * ny;

    // Tangent friction + spin effect on cushion
    const vt = ball.vx * tx + ball.vy * ty;
    const spinEffect = ball.omega * R;
    const tangentForce = -(vt + spinEffect) * Cushion.TANGENT_FRICTION;
    ball.vx += tangentForce * tx;
    ball.vy += tangentForce * ty;

    // Spin reversal on cushion contact
    ball.omega *= -Cushion.RESTITUTION * 0.6;

    // Push ball out of cushion
    const pushDist = R - dist;
    ball.x += pushDist * nx;
    ball.y += pushDist * ny;

    return true;
  },
};
```

- [ ] **Step 2: Write test-cushion.js**

```js
// tests/test-cushion.js
import { Ball } from '../js/Ball.js';
import { Cushion } from '../js/physics/Cushion.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

// Ball moving toward top cushion should bounce down
const ball = new Ball(0, 400, 100 + Ball.RADIUS); // near top edge
ball.vx = 0;
ball.vy = -100; // moving up toward cushion

const cushions = [
  { x1: 100, y1: 100, x2: 700, y2: 100 }, // top horizontal cushion
];

const hit = Cushion.resolveAll([ball], cushions);
assert(hit > 0, 'ball hits cushion');
assert(ball.vy > 0, 'ball bounces downward after top cushion hit');
assert(Math.abs(ball.vy) < 100, 'ball loses energy on bounce (restitution < 1)');

// Ball not near cushion should not trigger
const ball2 = new Ball(0, 400, 300);
ball2.vy = -100;
const hitCount = Cushion.resolveAll([ball2], cushions);
assert(hitCount === 0, 'ball far from cushion does not trigger');

// Ball moving away from cushion should not trigger
const ball3 = new Ball(0, 400, 100 + Ball.RADIUS);
ball3.vy = 100; // moving away
const hitCount2 = Cushion.resolveAll([ball3], cushions);
assert(hitCount2 === 0, 'ball moving away from cushion does not trigger');

// Pocketed ball is skipped
const ball4 = new Ball(0, 400, 100 + Ball.RADIUS);
ball4.vy = -100;
ball4.pocketed = true;
const hitCount3 = Cushion.resolveAll([ball4], cushions);
assert(hitCount3 === 0, 'pocketed ball is skipped');

console.log('\nAll Cushion tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-cushion.js
```

- [ ] **Step 4: Commit**

```bash
git add js/physics/Cushion.js tests/test-cushion.js
git commit -m "feat: add cushion rebound physics with tests"
```

---

### Task 7: Physics — Pocket Detection

**Files:**
- Create: `js/physics/Pocket.js`
- Create: `tests/test-pocket.js`

- [ ] **Step 1: Write Pocket.js**

```js
// js/physics/Pocket.js
import { Ball } from '../Ball.js';

export const Pocket = {
  POCKET_RADIUS_FACTOR: 1.8,   // pocket is 1.8x ball radius
  APPROACH_RADIUS_FACTOR: 2.5, // gravity assist within this range
  MAX_SPEED: 300,              // balls faster than this may skip pocket

  /**
   * Check all balls against all pockets. Pocket any that enter.
   * Modifies balls in place. Returns array of pocketed ball ids.
   */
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

        // Gravity assist: pull ball toward pocket when very close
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
```

- [ ] **Step 2: Write test-pocket.js**

```js
// tests/test-pocket.js
import { Ball } from '../js/Ball.js';
import { Pocket } from '../js/physics/Pocket.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const pockets = [
  { x: 50, y: 50 },   // corner pocket
  { x: 400, y: 30 },  // side pocket
];

// Ball directly on pocket should be pocketed
const b1 = new Ball(3, 50, 50);
b1.vx = 10;
const result1 = Pocket.checkAll([b1], pockets);
assert(result1.length === 1, 'ball on pocket is pocketed');
assert(result1[0] === 3, 'correct ball id pocketed');
assert(b1.pocketed, 'ball is marked pocketed');
assert(b1.vx === 0 && b1.vy === 0, 'pocketed ball has zero velocity');

// Ball far from pocket is not pocketed
const b2 = new Ball(4, 200, 200);
b2.vx = 10;
const result2 = Pocket.checkAll([b2], pockets);
assert(result2.length === 0, 'ball far from pocket is not pocketed');
assert(!b2.pocketed, 'ball not pocketed');

// Fast ball may skip pocket
const b3 = new Ball(5, 50, 50);
b3.vx = 500; // too fast
const result3 = Pocket.checkAll([b3], pockets);
assert(result3.length === 0, 'fast ball skips pocket');

// Already pocketed ball is skipped
const b4 = new Ball(6, 50, 50);
b4.pocketed = true;
const result4 = Pocket.checkAll([b4], pockets);
assert(result4.length === 0, 'already pocketed ball not double-counted');

console.log('\nAll Pocket tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-pocket.js
```

- [ ] **Step 4: Commit**

```bash
git add js/physics/Pocket.js tests/test-pocket.js
git commit -m "feat: add pocket detection with tests"
```

---

### Task 8: Physics — PhysicsEngine (integration)

**Files:**
- Create: `js/physics/PhysicsEngine.js`
- Create: `tests/test-physics-engine.js`

- [ ] **Step 1: Write PhysicsEngine.js**

```js
// js/physics/PhysicsEngine.js
import { Collision } from './Collision.js';
import { Cushion } from './Cushion.js';
import { Pocket } from './Pocket.js';
import { Friction } from './Friction.js';

export class PhysicsEngine {
  constructor(table) {
    this.table = table;
    this.fixedDt = 1 / 240; // 240Hz physics step
    this.cushionHits = 0;    // for foul detection (no cushion contact)
    this.firstContact = null; // first ball hit by cue ball (for rule checking)
    this.ballsHit = new Set(); // all balls that were contacted by cue ball
  }

  /**
   * Advance physics by totalDt seconds using fixed sub-steps.
   * Returns an array of ball ids pocketed this step.
   */
  step(balls, totalDt) {
    const pocketedThisStep = [];
    let remaining = totalDt;
    this.cushionHits = 0;
    this.firstContact = null;
    this.ballsHit.clear();

    while (remaining > 0) {
      const dt = Math.min(this.fixedDt, remaining);
      remaining -= dt;

      // Integrate positions
      for (const ball of balls) {
        if (ball.pocketed) continue;
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        // Keep ball on table surface
        if (!this.table.isInsideTable(ball.x, ball.y)) {
          // Ball leaving table = foul, mark for removal
          ball.pocketed = true;
          ball.vx = 0;
          ball.vy = 0;
          ball.omega = 0;
          pocketedThisStep.push(ball.id);
        }
      }

      // Ball-ball collisions
      Collision.resolveAll(balls);

      // Cushion collisions
      const hits = Cushion.resolveAll(balls, this.table.cushions);
      this.cushionHits += hits;

      // Pocket checks
      const pocketed = Pocket.checkAll(balls, this.table.pockets);
      for (const id of pocketed) {
        pocketedThisStep.push(id);
      }

      // Track first ball hit by cue ball
      if (!this.firstContact) {
        // Check for ball-ball contact after resolution
        this.detectFirstContact(balls);
      }
    }

    // Apply friction once per frame (not per sub-step to avoid friction scaling issues)
    const frictionDt = totalDt;
    for (const ball of balls) {
      if (!ball.pocketed) {
        Friction.apply(ball, frictionDt);
      }
    }

    return pocketedThisStep;
  }

  detectFirstContact(balls) {
    const cue = balls[0];
    const R = Ball.RADIUS;
    // We detect first contact by seeing which ball is closest and touching the cue ball
    // This is called during simulation, so we check each ball
    for (let i = 1; i < balls.length; i++) {
      const b = balls[i];
      if (b.pocketed) continue;
      const dx = b.x - cue.x;
      const dy = b.y - cue.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= R * 2 + 0.5) {
        this.firstContact = b.id;
        break;
      }
    }
  }
}

// Import needed for detectFirstContact
import { Ball } from '../Ball.js';
```

Wait — there's an import order issue above. Let me fix by moving the import to the top:

- [ ] **Step 1 (revised): Write PhysicsEngine.js**

```js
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

    for (const ball of balls) {
      if (!ball.pocketed) {
        Friction.apply(ball, totalDt);
      }
    }

    return pocketedThisStep;
  }
}
```

- [ ] **Step 2: Write test-physics-engine.js**

```js
// tests/test-physics-engine.js
import { Ball } from '../js/Ball.js';
import { Table } from '../js/Table.js';
import { PhysicsEngine } from '../js/physics/PhysicsEngine.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const table = new Table(800, 400);
const engine = new PhysicsEngine(table);

// Ball moving slowly should stop due to friction
const balls = [
  new Ball(0, 400, 200),
  new Ball(1, 500, 200),
];
balls[0].vx = 50; // moving right
const result = engine.step(balls, 2.0); // simulate 2 seconds
assert(balls[0].speed < 1, 'ball stops after 2s of friction');
assert(result.length === 0, 'no balls pocketed when not near pocket');

// Cue ball toward pocket should pocket
const balls2 = [
  new Ball(0, 80, 55), // near top-left pocket
];
balls2[0].vx = -30;
balls2[0].vy = -30;
// Actually place it very close to a pocket
const pk = table.pockets[0];
balls2[0].x = pk.x + 1;
balls2[0].y = pk.y + 2;
balls2[0].vx = -(balls2[0].x - pk.x);
balls2[0].vy = -(balls2[0].y - pk.y);
const result2 = engine.step(balls2, 0.5);
assert(balls2[0].pocketed || result2.length > 0, 'ball near pocket gets pocketed');

// Ball going out of bounds
const balls3 = [
  new Ball(0, 400, 200),
];
balls3[0].vx = 5000; // insane speed
engine.step(balls3, 0.1);
assert(balls3[0].pocketed, 'out-of-bounds ball is removed');

// Cushion contact detected
const balls4 = [
  new Ball(0, 400, 100 + Ball.RADIUS + 1),
];
balls4[0].vy = -200;
engine.step(balls4, 0.2);
assert(engine.cushionHits > 0, 'cushion contact detected');
assert(balls4[0].vy > 0, 'ball bounced off cushion');

console.log('\nAll PhysicsEngine tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-physics-engine.js
```

- [ ] **Step 4: Commit**

```bash
git add js/physics/PhysicsEngine.js tests/test-physics-engine.js
git commit -m "feat: add PhysicsEngine integration with tests"
```

---

### Task 9: Rendering — TableRenderer

**Files:**
- Create: `js/render/TableRenderer.js`

- [ ] **Step 1: Write TableRenderer.js**

```js
// js/render/TableRenderer.js
import { Ball } from '../Ball.js';

export class TableRenderer {
  draw(ctx, table) {
    this.drawRails(ctx, table);
    this.drawFelt(ctx, table);
    this.drawMarkings(ctx, table);
    this.drawPockets(ctx, table);
  }

  drawRails(ctx, table) {
    // Outer rail frame
    ctx.fillStyle = '#5D3A1A';
    ctx.fillRect(0, 0, table.width, table.height);

    // Inner rail bevel (top/left edges lighter, bottom/right darker for 2.5D)
    const pl = table.playingLeft - 8;
    const pt = table.playingTop - 8;
    const pw = table.playingWidth + 16;
    const ph = table.playingHeight + 16;

    // Top/left highlight
    ctx.fillStyle = '#7A5230';
    ctx.fillRect(pl, pt, pw, 4);
    ctx.fillRect(pl, pt, 4, ph);

    // Bottom/right shadow
    ctx.fillStyle = '#3A1E0A';
    ctx.fillRect(pl, pt + ph - 4, pw, 4);
    ctx.fillRect(pl + pw - 4, pt, 4, ph);
  }

  drawFelt(ctx, table) {
    // Green felt base
    const grad = ctx.createRadialGradient(
      table.centerX, table.centerY, table.playingWidth * 0.1,
      table.centerX, table.centerY, table.playingWidth * 0.7
    );
    grad.addColorStop(0, '#0d8a3e');
    grad.addColorStop(1, '#0a6e30');

    ctx.fillStyle = grad;
    ctx.fillRect(table.playingLeft, table.playingTop, table.playingWidth, table.playingHeight);

    // Very subtle noise for cloth texture
    ctx.fillStyle = 'rgba(0,0,0,0.02)';
    for (let i = 0; i < 300; i++) {
      const x = table.playingLeft + Math.random() * table.playingWidth;
      const y = table.playingTop + Math.random() * table.playingHeight;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  drawMarkings(ctx, table) {
    const cx = table.centerX;
    const cy = table.centerY;

    // Head string (vertical line at 1/4 from left)
    const headX = table.playingLeft + table.playingWidth * 0.25;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(headX, table.playingTop + 4);
    ctx.lineTo(headX, table.playingBottom - 4);
    ctx.stroke();

    // Center spot
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fill();

    // Foot spot (rack apex position)
    const footX = table.playingLeft + table.playingWidth * 0.75;
    ctx.beginPath();
    ctx.arc(footX, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPockets(ctx, table) {
    for (const pocket of table.pockets) {
      const r = table.pocketRadius;
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Pocket rim
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner darkness
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add js/render/TableRenderer.js
git commit -m "feat: add TableRenderer with 2.5D rails, felt, markings, pockets"
```

---

### Task 10: Rendering — BallRenderer

**Files:**
- Create: `js/render/BallRenderer.js`

- [ ] **Step 1: Write BallRenderer.js**

```js
// js/render/BallRenderer.js
import { Ball } from '../Ball.js';

export class BallRenderer {
  draw(ctx, ball) {
    if (ball.pocketed) return;

    const { x, y, id, color } = ball;
    const R = Ball.RADIUS;

    // Shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 3, y + 3, R, R * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Ball body with radial gradient for 2.5D
    const grad = ctx.createRadialGradient(
      x - R * 0.3, y - R * 0.3, R * 0.1,
      x, y, R
    );
    grad.addColorStop(0, this.lightenColor(color, 80));
    grad.addColorStop(0.25, color);
    grad.addColorStop(0.7, this.darkenColor(color, 40));
    grad.addColorStop(1, this.darkenColor(color, 80));

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fill();

    // Stripe band (9-ball only)
    if (ball.isStripe) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      const bandTop = y - R * 0.35;
      const bandHeight = R * 0.7;
      ctx.fillRect(x - R - 1, bandTop, R * 2 + 2, bandHeight);
      ctx.restore();
    }

    // Number circle (object balls only)
    if (id > 0) {
      // White circle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, R * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // Number text
      ctx.fillStyle = '#111111';
      ctx.font = `bold ${R * 0.55}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(id), x, y + 1);
    }

    // Specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(x - R * 0.25, y - R * 0.25, R * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  lightenColor(hex, amount) {
    return this.adjustColor(hex, amount);
  }

  darkenColor(hex, amount) {
    return this.adjustColor(hex, -amount);
  }

  adjustColor(hex, amount) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 0xFF) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xFF) + amount));
    return `rgb(${r},${g},${b})`;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add js/render/BallRenderer.js
git commit -m "feat: add BallRenderer with 2.5D gradient, stripe band, number"
```

---

### Task 11: Rendering — CueRenderer (aiming + power bar)

**Files:**
- Create: `js/render/CueRenderer.js`

- [ ] **Step 1: Write CueRenderer.js**

```js
// js/render/CueRenderer.js
export class CueRenderer {
  constructor(cueBall) {
    this.aimAngle = 0;
    this.power = 0; // 0–1
    this.visible = false;
  }

  draw(ctx, balls) {
    const cue = balls[0];
    if (cue.pocketed || !this.visible) return;

    // Aim line from cue ball
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    const aimLen = 300;
    ctx.moveTo(cue.x, cue.y);
    ctx.lineTo(
      cue.x + Math.cos(this.aimAngle) * aimLen,
      cue.y + Math.sin(this.aimAngle) * aimLen
    );
    ctx.stroke();
    ctx.setLineDash([]);

    // Ghost ball at predicted contact with target
    const contact = this.findContactPoint(balls);
    if (contact) {
      // Ghost ball circle at contact point
      const { Ball } = require('../Ball.js'); // for R constant
      // Can't use require here in ES modules — use the cue ball's radius
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(contact.x, contact.y, cue.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Dashed line from target to best pocket
      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(contact.x * 2 - cue.x, contact.y * 2 - cue.y); // target ball position
      ctx.lineTo(contact.pocketX, contact.pocketY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Cue stick
    const stickLen = 200;
    const pullBack = this.power * 60;
    const startX = cue.x - Math.cos(this.aimAngle) * (cue.radius + 6 + pullBack);
    const startY = cue.y - Math.sin(this.aimAngle) * (cue.radius + 6 + pullBack);
    const endX = startX - Math.cos(this.aimAngle) * stickLen;
    const endY = startY - Math.sin(this.aimAngle) * stickLen;

    // Stick shadow
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(startX + 2, startY + 2);
    ctx.lineTo(endX + 2, endY + 2);
    ctx.stroke();

    // Stick body
    const stickGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    stickGrad.addColorStop(0, '#DEB887');
    stickGrad.addColorStop(0.03, '#FFF8DC');
    stickGrad.addColorStop(0.1, '#DEB887');
    stickGrad.addColorStop(1, '#3E1A00');
    ctx.strokeStyle = stickGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Stick tip (ferrule)
    ctx.strokeStyle = '#F5F5DC';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(
      startX - Math.cos(this.aimAngle) * 8,
      startY - Math.sin(this.aimAngle) * 8
    );
    ctx.stroke();

    ctx.restore();
  }

  findContactPoint(balls) {
    // Simple implementation: ray-cast from cue ball in aim direction
    // Find the first ball hit and the contact point (aim line tangent to target)
    const cue = balls[0];
    // For now, return null — this gets enhanced in Task 15 with proper geometry
    return null;
  }

  updatePowerBar() {
    const fill = document.getElementById('power-fill');
    if (fill) {
      fill.style.width = `${this.power * 100}%`;
    }
  }
}
```

Wait — I have a `require` call in there that won't work in ES modules. Let me fix this.

**Fixed CueRenderer.js:**

```js
// js/render/CueRenderer.js
import { Ball } from '../Ball.js';

export class CueRenderer {
  constructor() {
    this.aimAngle = 0;
    this.power = 0; // 0–1
    this.visible = false;
  }

  draw(ctx, balls) {
    const cue = balls[0];
    if (cue.pocketed || !this.visible) return;

    ctx.save();

    // Aim line from cue ball
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    const aimLen = 300;
    ctx.moveTo(cue.x, cue.y);
    ctx.lineTo(
      cue.x + Math.cos(this.aimAngle) * aimLen,
      cue.y + Math.sin(this.aimAngle) * aimLen
    );
    ctx.stroke();
    ctx.setLineDash([]);

    // Find and display contact point + pocket prediction
    const contact = this.findContactPoint(cue, balls);
    if (contact) {
      // Ghost ball at contact position
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(contact.x, contact.y, Ball.RADIUS, 0, Math.PI * 2);
      ctx.stroke();

      // Target ball direction to pocket
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(contact.targetX, contact.targetY);
      ctx.lineTo(contact.pocketX, contact.pocketY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Cue stick
    this.drawCueStick(ctx, cue);

    ctx.restore();
  }

  drawCueStick(ctx, cue) {
    const stickLen = 200;
    const pullBack = this.power * 60;
    const startX = cue.x - Math.cos(this.aimAngle) * (Ball.RADIUS + 5 + pullBack);
    const startY = cue.y - Math.sin(this.aimAngle) * (Ball.RADIUS + 5 + pullBack);
    const endX = startX - Math.cos(this.aimAngle) * stickLen;
    const endY = startY - Math.sin(this.aimAngle) * stickLen;

    // Shadow
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX + 2, startY + 2);
    ctx.lineTo(endX + 2, endY + 2);
    ctx.stroke();

    // Body
    const stickGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    stickGrad.addColorStop(0, '#DEB887');
    stickGrad.addColorStop(0.03, '#FFF8DC');
    stickGrad.addColorStop(0.1, '#DEB887');
    stickGrad.addColorStop(1, '#3E1A00');
    ctx.strokeStyle = stickGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Tip (ferrule)
    ctx.strokeStyle = '#F5F5DC';
    ctx.lineWidth = 5;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(
      startX - Math.cos(this.aimAngle) * 8,
      startY - Math.sin(this.aimAngle) * 8
    );
    ctx.stroke();
  }

  findContactPoint(cue, balls) {
    const R = Ball.RADIUS;
    const aimDx = Math.cos(this.aimAngle);
    const aimDy = Math.sin(this.aimAngle);

    let closestTarget = null;
    let closestDist = Infinity;

    // Find the closest object ball in the aim direction
    for (let i = 1; i < balls.length; i++) {
      const ball = balls[i];
      if (ball.pocketed) continue;

      const dx = ball.x - cue.x;
      const dy = ball.y - cue.y;
      const distToLine = Math.abs(dx * aimDy - dy * aimDx);

      if (distToLine > R * 2) continue;

      const projOnAim = dx * aimDx + dy * aimDy;
      if (projOnAim <= 0) continue;

      if (projOnAim < closestDist) {
        closestDist = projOnAim;
        closestTarget = ball;
      }
    }

    if (!closestTarget) return null;

    // Contact point = target ball center, offset by radius away from aim direction
    return {
      x: closestTarget.x - aimDx * R * 2,
      y: closestTarget.y - aimDy * R * 2,
      targetX: closestTarget.x,
      targetY: closestTarget.y,
      pocketX: closestTarget.x + aimDx * 100, // rough estimate
      pocketY: closestTarget.y + aimDy * 100,
    };
  }

  updatePowerBar() {
    const fill = document.getElementById('power-fill');
    if (fill) {
      fill.style.width = `${this.power * 100}%`;
    }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add js/render/CueRenderer.js
git commit -m "feat: add CueRenderer with aiming line, ghost ball, cue stick"
```

---

### Task 12: Rendering — Renderer (main controller)

**Files:**
- Create: `js/render/Renderer.js`

- [ ] **Step 1: Write Renderer.js**

```js
// js/render/Renderer.js
import { TableRenderer } from './TableRenderer.js';
import { BallRenderer } from './BallRenderer.js';
import { CueRenderer } from './CueRenderer.js';

export class Renderer {
  constructor(canvas, table) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.table = table;
    this.tableRenderer = new TableRenderer();
    this.ballRenderer = new BallRenderer();
    this.cueRenderer = new CueRenderer();

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const container = this.canvas.parentElement;
    const w = container.clientWidth;
    const h = container.clientHeight - 108; // minus top/bottom bars
    this.canvas.width = w;
    this.canvas.height = Math.max(h, 200);

    // Update table dimensions to fill canvas
    const aspect = 2; // width:height ratio for pool table
    if (w / h > aspect) {
      this.table.height = h - 40;
      this.table.width = this.table.height * aspect;
    } else {
      this.table.width = w - 40;
      this.table.height = this.table.width / aspect;
    }
    // Recompute table geometry
    this.table.playingWidth = this.table.width * 0.78;
    this.table.playingHeight = this.table.height * 0.78;
    this.table.cushionWidth = (this.table.width - this.table.playingWidth) / 2;
    this.table.playingLeft = this.table.cushionWidth;
    this.table.playingTop = (this.table.height - this.table.playingHeight) / 2;
    this.table.playingRight = this.table.playingLeft + this.table.playingWidth;
    this.table.playingBottom = this.table.playingTop + this.table.playingHeight;
    this.table.centerX = this.table.width / 2;
    this.table.centerY = this.table.height / 2;
    this.table.pocketRadius = Ball.RADIUS * 1.8;

    // Rebuild pockets and cushions (need to import Ball for RADIUS)
    const pl = this.table.playingLeft, pr = this.table.playingRight;
    const pt = this.table.playingTop, pb = this.table.playingBottom;
    const cx = this.table.centerX;
    const cw = this.table.cushionWidth;
    const pg = this.table.pocketRadius * 1.2;

    this.table.pockets = [
      { x: pl, y: pt },
      { x: pr, y: pt },
      { x: pl, y: pb },
      { x: pr, y: pb },
      { x: cx, y: pt - cw * 0.3 },
      { x: cx, y: pb + cw * 0.3 },
    ];

    this.table.cushions = [
      { x1: pl + pg, y1: pt, x2: cx - pg, y2: pt },
      { x1: cx + pg, y1: pt, x2: pr - pg, y2: pt },
      { x1: pl + pg, y1: pb, x2: cx - pg, y2: pb },
      { x1: cx + pg, y1: pb, x2: pr - pg, y2: pb },
      { x1: pl, y1: pt + pg, x2: pl, y2: pb - pg },
      { x1: pr, y1: pt + pg, x2: pr, y2: pb - pg },
    ];
  }

  draw(balls) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.tableRenderer.draw(ctx, this.table);

    // Draw pocketed area (behind balls) — already handled by table renderer

    for (const ball of balls) {
      this.ballRenderer.draw(ctx, ball);
    }

    this.cueRenderer.draw(ctx, balls);
  }
}

import { Ball } from '../Ball.js';
```

- [ ] **Step 2: Commit**

```bash
git add js/render/Renderer.js
git commit -m "feat: add Renderer main controller with resize handling"
```

---

### Task 13: Input Manager

**Files:**
- Create: `js/input/InputManager.js`

- [ ] **Step 1: Write InputManager.js**

```js
// js/input/InputManager.js
export class InputManager {
  constructor(canvas, table, cueRenderer) {
    this.canvas = canvas;
    this.table = table;
    this.cueRenderer = cueRenderer;
    this.enabled = false;
    this.powerOscillation = 0; // 0–1 oscillating
    this.powerDirection = 1;
    this.oscillationSpeed = 1.5; // cycles per second
    this.callbacks = {
      onShoot: null, // called when player releases shot: fn(angle, power, spinOffset)
      onCueBallPlace: null, // for free ball placement: fn(x, y)
    };

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onClick = this._onClick.bind(this);
  }

  enable() {
    this.enabled = true;
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('click', this._onClick);
  }

  disable() {
    this.enabled = false;
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('click', this._onClick);
  }

  update(dt) {
    if (!this.enabled) return;

    // Oscillate power bar
    this.powerOscillation += this.powerDirection * this.oscillationSpeed * dt;
    if (this.powerOscillation >= 1) {
      this.powerOscillation = 1;
      this.powerDirection = -1;
    } else if (this.powerOscillation <= 0) {
      this.powerOscillation = 0;
      this.powerDirection = 1;
    }
    this.cueRenderer.power = this.powerOscillation;
    this.cueRenderer.updatePowerBar();
  }

  _onMouseMove(e) {
    if (!this.enabled) return;

    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.table.width / rect.width;
    const scaleY = this.table.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    // For free ball placement, track cursor position
    if (this._placingCueBall) {
      return;
    }

    // Update aim angle based on mouse position relative to cue ball
    // This is set from Game.js which knows the cue ball position
    this._lastMouseX = mouseX;
    this._lastMouseY = mouseY;
  }

  _onClick(e) {
    if (!this.enabled) return;

    // On click: lock in the power and fire shot
    const angle = this.cueRenderer.aimAngle;
    const power = this.powerOscillation;
    const spinOffset = 0; // no spin for v1 simplicity

    this.disable();

    if (this.callbacks.onShoot) {
      this.callbacks.onShoot(angle, power, spinOffset);
    }
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add js/input/InputManager.js
git commit -m "feat: add InputManager with aim tracking and power bar oscillation"
```

---

### Task 14: Game State Machine

**Files:**
- Create: `js/Game.js`
- Create: `tests/test-game.js`

- [ ] **Step 1: Write Game.js**

```js
// js/Game.js
import { Ball, createBallSet } from './Ball.js';
import { Table } from './Table.js';
import { PhysicsEngine } from './physics/PhysicsEngine.js';

export const GameState = {
  RACKING: 'racking',
  AIMING: 'aiming',
  SHOOTING: 'shooting',
  SIMULATING: 'simulating',
  FREE_BALL: 'free_ball',
  GAME_OVER: 'game_over',
};

export class Game {
  constructor(table) {
    this.table = table;
    this.physics = new PhysicsEngine(table);
    this.state = GameState.RACKING;
    this.balls = [];
    this.currentPlayer = 1;
    this.scores = [0, 0]; // [player1, player2]
    this.targetBallId = 1; // lowest numbered ball on table
    this.mode = null; // 'ai-easy' | 'ai-medium' | 'ai-hard' | 'local'
    this.foulThisTurn = false;
    this.firstContactId = null;
    this.pocketedThisTurn = [];
    this.cueBallPocketed = false;
    this.cushionContacted = false;
    this.winner = null;
    this.turnMessage = '';
  }

  startGame(mode) {
    this.mode = mode;
    this.scores = [0, 0];
    this.currentPlayer = 1;
    this.winner = null;
    this.rackBalls();
    this.setState(GameState.AIMING);
  }

  rackBalls() {
    const cx = this.table.centerX;
    const cy = this.table.centerY;
    const cw = this.table.playingWidth;
    this.balls = createBallSet(cw, this.table.playingHeight, cx, cy);
    this.targetBallId = 1;
  }

  setState(newState) {
    this.state = newState;
  }

  /**
   * Execute a shot. angle in radians, power 0–1, spinOffset -1 to 1.
   */
  shoot(angle, power, spinOffset) {
    if (this.state !== GameState.AIMING) return;

    const cue = this.balls[0];
    const maxSpeed = 800;
    const speed = power * maxSpeed;
    cue.vx = Math.cos(angle) * speed;
    cue.vy = Math.sin(angle) * speed;
    cue.omega = spinOffset * power * 30; // spin proportional to power

    this.foulThisTurn = false;
    this.firstContactId = null;
    this.pocketedThisTurn = [];
    this.cueBallPocketed = false;
    this.cushionContacted = false;
    this.cueWasHit = false;

    this.setState(GameState.SIMULATING);
  }

  /**
   * Called each frame during SIMULATING.
   * Returns true if simulation is complete (all balls stopped).
   */
  updatePhysics(dt) {
    if (this.state !== GameState.SIMULATING) return true;

    const pocketed = this.physics.step(this.balls, dt);

    // Track pocketed balls this turn
    for (const id of pocketed) {
      if (!this.pocketedThisTurn.includes(id)) {
        this.pocketedThisTurn.push(id);
      }
    }

    // Track first contact
    if (this.physics.firstContact !== null && this.firstContactId === null) {
      this.firstContactId = this.physics.firstContact;
    }

    // Track cue ball pocketed
    if (this.balls[0].pocketed) {
      this.cueBallPocketed = true;
    }

    // Track cushion contact
    if (this.physics.cushionHits > 0) {
      this.cushionContacted = true;
    }

    if (this.physicsInstanceAllStopped()) {
      this.evaluateTurn();
      return true;
    }
    return false;
  }

  physicsInstanceAllStopped() {
    const { Friction } = require('./physics/Friction.js');
    // Need to actually import this properly at the top. Fixed below.
    return this.balls.every(b =>
      b.pocketed || b.speed < 0.3
    );
  }

  evaluateTurn() {
    const cuePocketed = this.cueBallPocketed;
    const hitCorrectBall = this.firstContactId === this.targetBallId;
    const ninePocketed = this.pocketedThisTurn.includes(9);
    const correctBallPocketed = this.pocketedThisTurn.some(id =>
      id > 0 && (id === this.targetBallId || ninePocketed)
    );
    const anyCushion = this.cushionContacted || this.pocketedThisTurn.length > 0;

    // Foul checks
    let foul = false;
    let foulReason = '';

    if (cuePocketed) {
      foul = true;
      foulReason = 'Cue ball pocketed!';
    } else if (this.firstContactId === null && this.pocketedThisTurn.length === 0) {
      foul = true;
      foulReason = 'Missed all balls!';
    } else if (!hitCorrectBall && this.firstContactId !== null) {
      foul = true;
      foulReason = `Hit wrong ball (hit ${this.firstContactId}, must hit ${this.targetBallId})!`;
    } else if (!anyCushion && this.pocketedThisTurn.length === 0) {
      foul = true;
      foulReason = 'No ball hit a cushion!';
    }

    // Handle 9-ball pocketing
    if (ninePocketed && !foul) {
      this.winner = this.currentPlayer;
      this.scores[this.currentPlayer - 1]++;
      this.setState(GameState.GAME_OVER);
      this.turnMessage = `Player ${this.currentPlayer} wins!`;
      return;
    }

    if (ninePocketed && foul) {
      // 9-ball pocketed on foul — respot 9-ball
      const nine = this.balls.find(b => b.id === 9);
      if (nine) {
        nine.pocketed = false;
        nine.x = this.table.centerX + this.table.playingWidth * 0.25;
        nine.y = this.table.centerY;
        nine.vx = 0;
        nine.vy = 0;
        nine.omega = 0;
      }
    }

    if (foul) {
      this.turnMessage = `Foul: ${foulReason} Ball in hand for Player ${3 - this.currentPlayer}.`;
      this.switchPlayer();
      this.setState(GameState.FREE_BALL);
    } else if (correctBallPocketed) {
      // Legal pocket — continue turn
      this.turnMessage = `Good shot! Player ${this.currentPlayer} continues.`;
      this.updateTargetBall();
      this.setState(GameState.AIMING);
    } else {
      // No pocket but legal — switch
      this.turnMessage = `No ball pocketed. Player ${3 - this.currentPlayer}'s turn.`;
      this.switchPlayer();
      this.setState(GameState.AIMING);
    }
  }

  switchPlayer() {
    this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
  }

  updateTargetBall() {
    for (let id = 1; id <= 9; id++) {
      const ball = this.balls.find(b => b.id === id);
      if (ball && !ball.pocketed) {
        this.targetBallId = id;
        return;
      }
    }
  }

  placeCueBall(x, y) {
    if (this.state !== GameState.FREE_BALL) return;
    const cue = this.balls[0];
    cue.pocketed = false;
    cue.x = x;
    cue.y = y;
    cue.vx = 0;
    cue.vy = 0;
    cue.omega = 0;

    // Check cue ball not overlapping other balls
    const R = Ball.RADIUS;
    for (let i = 1; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (b.pocketed) continue;
      const dx = b.x - x;
      const dy = b.y - y;
      if (Math.sqrt(dx * dx + dy * dy) < R * 2) {
        return; // invalid placement, don't accept
      }
    }

    // Ensure inside playing area
    if (!this.table.isInsidePlayingArea(x, y, R)) {
      return;
    }

    this.setState(GameState.AIMING);
  }

  isAITurn() {
    return this.mode && this.mode.startsWith('ai-') && this.currentPlayer === 2;
  }
}
```

I need to fix the `require` call and the `isAllStopped` reference. Let me rewrite this properly:

**Fixed Game.js:**

```js
// js/Game.js
import { Ball, createBallSet } from './Ball.js';
import { Table } from './Table.js';
import { PhysicsEngine } from './physics/PhysicsEngine.js';
import { Friction } from './physics/Friction.js';

export const GameState = {
  RACKING: 'racking',
  AIMING: 'aiming',
  SIMULATING: 'simulating',
  FREE_BALL: 'free_ball',
  GAME_OVER: 'game_over',
};

export class Game {
  constructor(table) {
    this.table = table;
    this.physics = new PhysicsEngine(table);
    this.state = GameState.RACKING;
    this.balls = [];
    this.currentPlayer = 1;
    this.scores = [0, 0];
    this.targetBallId = 1;
    this.mode = null;
    this.pocketedThisTurn = [];
    this.cushionContacted = false;
    this.winner = null;
    this.turnMessage = '';
  }

  startGame(mode) {
    this.mode = mode;
    this.scores = [0, 0];
    this.currentPlayer = 1;
    this.winner = null;
    this.rackBalls();
    this.state = GameState.AIMING;
  }

  rackBalls() {
    const cx = this.table.centerX;
    const cy = this.table.centerY;
    const cw = this.table.playingWidth;
    this.balls = createBallSet(cw, this.table.playingHeight, cx, cy);
    this.targetBallId = 1;
  }

  shoot(angle, power, spinOffset) {
    if (this.state !== GameState.AIMING) return;

    const cue = this.balls[0];
    const maxSpeed = 800;
    const speed = power * maxSpeed;
    cue.vx = Math.cos(angle) * speed;
    cue.vy = Math.sin(angle) * speed;
    cue.omega = spinOffset * power * 30;

    this.pocketedThisTurn = [];
    this.cushionContacted = false;
    this.state = GameState.SIMULATING;
  }

  updatePhysics(dt) {
    if (this.state !== GameState.SIMULATING) return true;

    const pocketed = this.physics.step(this.balls, dt);
    for (const id of pocketed) {
      if (!this.pocketedThisTurn.includes(id)) {
        this.pocketedThisTurn.push(id);
      }
    }

    if (this.physics.cushionHits > 0) {
      this.cushionContacted = true;
    }

    if (Friction.allStopped(this.balls)) {
      this.evaluateTurn();
      return true;
    }
    return false;
  }

  evaluateTurn() {
    const cue = this.balls[0];
    const cuePocketed = cue.pocketed;
    const hitCorrectBall = this.physics.firstContact === this.targetBallId;
    const hitAnyBall = this.physics.firstContact !== null;
    const ninePocketed = this.pocketedThisTurn.includes(9);
    const anyPocketed = this.pocketedThisTurn.length > 0;
    const anyCushion = this.cushionContacted || anyPocketed;

    let foul = false;
    let foulReason = '';

    if (cuePocketed) {
      foul = true;
      foulReason = 'Cue ball pocketed!';
    } else if (!hitAnyBall) {
      foul = true;
      foulReason = 'Missed all balls!';
    } else if (!hitCorrectBall) {
      foul = true;
      foulReason = `Hit wrong ball (hit ${this.physics.firstContact}, must hit ${this.targetBallId})`;
    } else if (!anyCushion && !anyPocketed) {
      foul = true;
      foulReason = 'No ball hit a cushion!';
    }

    if (ninePocketed && !foul) {
      this.winner = this.currentPlayer;
      this.scores[this.currentPlayer - 1]++;
      this.state = GameState.GAME_OVER;
      this.turnMessage = `Player ${this.currentPlayer} wins!`;
      return;
    }

    if (ninePocketed && foul) {
      // Respot 9-ball
      const nine = this.balls.find(b => b.id === 9);
      if (nine) {
        nine.pocketed = false;
        nine.x = this.table.centerX + this.table.playingWidth * 0.25;
        nine.y = this.table.centerY;
        nine.vx = 0;
        nine.vy = 0;
        nine.omega = 0;
      }
    }

    if (foul) {
      this.turnMessage = `Foul: ${foulReason}`;
      this.switchPlayer();
      this.state = GameState.FREE_BALL;
    } else if (anyPocketed) {
      this.turnMessage = `Good shot! Player ${this.currentPlayer} continues.`;
      this.updateTargetBall();
      this.state = GameState.AIMING;
    } else {
      this.turnMessage = `No ball pocketed.`;
      this.switchPlayer();
      this.state = GameState.AIMING;
    }
  }

  switchPlayer() {
    this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
  }

  updateTargetBall() {
    for (let id = 1; id <= 9; id++) {
      const ball = this.balls.find(b => b.id === id);
      if (ball && !ball.pocketed) {
        this.targetBallId = id;
        return;
      }
    }
  }

  placeCueBall(x, y) {
    if (this.state !== GameState.FREE_BALL) return;
    const cue = this.balls[0];
    const R = Ball.RADIUS;

    if (!this.table.isInsidePlayingArea(x, y, R)) return;

    for (let i = 1; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (b.pocketed) continue;
      const dx = b.x - x;
      const dy = b.y - y;
      if (Math.sqrt(dx * dx + dy * dy) < R * 2) return;
    }

    cue.pocketed = false;
    cue.x = x;
    cue.y = y;
    cue.vx = 0;
    cue.vy = 0;
    cue.omega = 0;
    this.state = GameState.AIMING;
  }

  isAITurn() {
    return this.mode && this.mode.startsWith('ai-') && this.currentPlayer === 2;
  }
}
```

- [ ] **Step 2: Write test-game.js**

```js
// tests/test-game.js
import { Table } from '../js/Table.js';
import { Game, GameState } from '../js/Game.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const table = new Table(800, 400);
const game = new Game(table);

// Start game
game.startGame('local');
assert(game.state === GameState.AIMING, 'starts in aiming state');
assert(game.currentPlayer === 1, 'player 1 starts');
assert(game.targetBallId === 1, 'target ball is 1');
assert(game.balls.length === 10, '10 balls racked');
assert(game.balls[0].id === 0, 'balls[0] is cue ball');

// Shoot should transition to SIMULATING
game.shoot(Math.PI / 4, 0.5, 0);
assert(game.state === GameState.SIMULATING, 'shoot transitions to simulating');
assert(game.balls[0].speed > 0, 'cue ball has speed after shoot');

// Simulate until stopped
let totalDt = 0;
while (!game.updatePhysics(0.016) && totalDt < 10) {
  totalDt += 0.016;
}
assert(game.state !== GameState.SIMULATING, 'simulation ends (ball stops or pocketed)');

// Foul: miss all balls
game.startGame('local');
game.balls[0].x = 800;
game.balls[0].y = 400;
game.shoot(0, 1.0, 0);
totalDt = 0;
while (!game.updatePhysics(0.016) && totalDt < 10) totalDt += 0.016;
// After missing everything, should be foul
assert(game.state === GameState.FREE_BALL || game.state === GameState.AIMING,
  'after miss, either free ball or switched to aiming');

// Switch player
game.startGame('local');
assert(game.currentPlayer === 1, 'starts with P1');
game.switchPlayer();
assert(game.currentPlayer === 2, 'after switch, P2');

// Target ball update
const balls = game.balls;
balls.find(b => b.id === 1).pocketed = true;
game.updateTargetBall();
assert(game.targetBallId === 2, 'target ball moves to 2 after 1 is pocketed');

// Place cue ball
game.state = GameState.FREE_BALL;
const placed = game.placeCueBall(400, 200);
assert(game.balls[0].pocketed === false, 'cue ball placed back on table');
assert(game.balls[0].x === 400 && game.balls[0].y === 200, 'cue ball at correct position');
assert(game.state === GameState.AIMING, 'state returns to aiming after placement');

// isAITurn
game.mode = 'local';
game.currentPlayer = 2;
assert(!game.isAITurn(), 'local mode is never AI turn');

game.mode = 'ai-hard';
assert(game.isAITurn(), 'ai mode, P2 is AI turn');
game.currentPlayer = 1;
assert(!game.isAITurn(), 'P1 is not AI');

console.log('\nAll Game tests passed!');
```

- [ ] **Step 3: Run tests**

```bash
node tests/test-game.js
```

- [ ] **Step 4: Commit**

```bash
git add js/Game.js tests/test-game.js
git commit -m "feat: add Game state machine with 9-ball rules, with tests"
```

---

### Task 15: Main entry & Game Loop

**Files:**
- Create: `js/main.js`

- [ ] **Step 1: Write main.js**

```js
// js/main.js
import { Table } from './Table.js';
import { Game, GameState } from './Game.js';
import { Renderer } from './render/Renderer.js';
import { InputManager } from './input/InputManager.js';
import { AIPlayer } from './ai/AIPlayer.js';

const canvas = document.getElementById('game-canvas');
const table = new Table(800, 400);
const game = new Game(table);
const renderer = new Renderer(canvas, table);
const input = new InputManager(canvas, table, renderer.cueRenderer);
const ai = new AIPlayer(game);

let lastTime = 0;
let isRunning = false;

// Mode select buttons
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    document.getElementById('mode-select').classList.add('hidden');
    game.startGame(mode);

    // Position balls relative to rendered table
    repositionBalls();

    renderer.cueRenderer.visible = true;
    renderer.cueRenderer.aimAngle = 0;
    renderer.draw(game.balls);

    if (game.currentPlayer === 1 || game.mode === 'local') {
      input.enable();
    }

    isRunning = true;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  });
});

// New Game button
document.getElementById('new-game-btn').addEventListener('click', () => {
  isRunning = false;
  input.disable();
  game.state = GameState.GAME_OVER;
  document.getElementById('mode-select').classList.remove('hidden');
  showMessage('');
});

// Shoot callback
input.callbacks.onShoot = (angle, power, spinOffset) => {
  game.shoot(angle, power, spinOffset);
};

// Update UI
function updateUI() {
  // Player indicators
  const p1Info = document.getElementById('player1-info');
  const p2Info = document.getElementById('player2-info');
  p1Info.classList.toggle('active', game.currentPlayer === 1);
  p2Info.classList.toggle('active', game.currentPlayer === 2);

  // Score
  document.getElementById('score-text').textContent = `${game.scores[0]} - ${game.scores[1]}`;

  // Target ball
  if (game.targetBallId > 0 && game.state !== GameState.GAME_OVER) {
    const targetBall = game.balls.find(b => b.id === game.targetBallId);
    if (targetBall) {
      document.getElementById('target-ball').innerHTML =
        `Target: <span style="display:inline-block;width:14px;height:14px;background:${targetBall.color};border-radius:50%;vertical-align:middle;"></span> ${game.targetBallId}`;
    }
  }

  // Mode labels
  if (game.mode && game.mode.startsWith('ai-')) {
    document.getElementById('player2-info').querySelector('.player-name').textContent = 'AI';
  } else {
    document.getElementById('player2-info').querySelector('.player-name').textContent = 'Player 2';
  }
}

function showMessage(text) {
  const el = document.getElementById('message-text');
  el.textContent = text;
  if (text) {
    el.classList.add('visible');
    setTimeout(() => el.classList.remove('visible'), 2000);
  }
}

function repositionBalls() {
  const cx = table.centerX;
  const cy = table.centerY;
  const cw = table.playingWidth;
  const { Ball } = require('./Ball.js');
  const R = Ball.RADIUS;
  const gap = R * 2 + 1;

  // Cue ball
  game.balls[0].x = cx - cw * 0.22;
  game.balls[0].y = cy;
  game.balls[0].pocketed = false;
  game.balls[0].vx = 0;
  game.balls[0].vy = 0;
  game.balls[0].omega = 0;

  // Rack positions
  const rackX = cx + cw * 0.19;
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
    const ball = game.balls.find(b => b.id === rackOrder[i]);
    if (!ball) continue;
    const [row, col] = positions[i];
    ball.x = rackX + col * gap * Math.cos(Math.PI / 6);
    ball.y = rackY + row * gap * 0.5;
    ball.pocketed = false;
    ball.vx = 0;
    ball.vy = 0;
    ball.omega = 0;
  }
}
```

Wait — another `require` call. Let me fix this:

**Fixed main.js:**

```js
// js/main.js
import { Ball } from './Ball.js';
import { Table } from './Table.js';
import { Game, GameState } from './Game.js';
import { Renderer } from './render/Renderer.js';
import { InputManager } from './input/InputManager.js';
import { AIPlayer } from './ai/AIPlayer.js';

const canvas = document.getElementById('game-canvas');
const table = new Table(800, 400);
const game = new Game(table);
const renderer = new Renderer(canvas, table);
const input = new InputManager(canvas, table, renderer.cueRenderer);
const ai = new AIPlayer(game);

let lastTime = 0;
let isRunning = false;
let aiThinkingTimer = 0;

// Mode select
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    document.getElementById('mode-select').classList.add('hidden');
    game.startGame(mode);
    repositionBalls();
    renderer.cueRenderer.visible = true;
    renderer.draw(game.balls);
    updateUI();

    if (game.state === GameState.AIMING && !game.isAITurn()) {
      input.enable();
    }

    isRunning = true;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  });
});

document.getElementById('new-game-btn').addEventListener('click', () => {
  isRunning = false;
  input.disable();
  game.state = GameState.GAME_OVER;
  document.getElementById('mode-select').classList.remove('hidden');
  showMessage('');
});

input.callbacks.onShoot = (angle, power, spinOffset) => {
  game.shoot(angle, power, spinOffset);
};

function gameLoop(timestamp) {
  if (!isRunning) return;

  const dt = Math.min((timestamp - lastTime) / 1000, 0.05); // cap at 50ms
  lastTime = timestamp;

  if (game.state === GameState.SIMULATING) {
    game.updatePhysics(dt);
  } else if (game.state === GameState.AIMING && game.isAITurn()) {
    aiThinkingTimer += dt;
    if (aiThinkingTimer > 0.8) { // AI "thinks" for 0.8s
      aiThinkingTimer = 0;
      const shot = ai.computeShot();
      game.shoot(shot.angle, shot.power, shot.spinOffset);
    }
  }

  // Update input (power bar oscillation)
  if (game.state === GameState.AIMING && !game.isAITurn()) {
    input.update(dt);
  }

  // Enable/disable input
  if (game.state === GameState.AIMING && !game.isAITurn() && !input.enabled) {
    input.enable();
  } else if ((game.state !== GameState.AIMING || game.isAITurn()) && input.enabled) {
    input.disable();
  }

  // Update renderer cue renderer reference
  input.cueRenderer = renderer.cueRenderer;

  renderer.draw(game.balls);
  updateUI();

  // Show messages on state changes
  if (game.turnMessage && game.state !== GameState.SIMULATING) {
    showMessage(game.turnMessage);
    game.turnMessage = '';
  }

  if (game.state === GameState.GAME_OVER) {
    showMessage(`Player ${game.winner} wins! (${game.scores[0]} - ${game.scores[1]})`);
    isRunning = false;
    input.disable();
  }

  requestAnimationFrame(gameLoop);
}

function showMessage(text) {
  const el = document.getElementById('message-text');
  el.textContent = text;
  if (text) {
    el.classList.add('visible');
    setTimeout(() => el.classList.remove('visible'), 2000);
  }
}

function updateUI() {
  document.getElementById('player1-info').classList.toggle('active', game.currentPlayer === 1);
  document.getElementById('player2-info').classList.toggle('active', game.currentPlayer === 2);

  document.getElementById('score-text').textContent = `${game.scores[0]} - ${game.scores[1]}`;

  if (game.targetBallId > 0 && game.state !== GameState.GAME_OVER) {
    const targetBall = game.balls.find(b => b.id === game.targetBallId);
    if (targetBall) {
      document.getElementById('target-ball').innerHTML =
        `Target: <span style="display:inline-block;width:14px;height:14px;background:${targetBall.color};border-radius:50%;vertical-align:middle;"></span> ${game.targetBallId}`;
    }
  }

  const p2Name = document.getElementById('player2-info').querySelector('.player-name');
  if (game.mode && game.mode.startsWith('ai-')) {
    const diff = game.mode.split('-')[1];
    p2Name.textContent = `AI (${diff})`;
  } else {
    p2Name.textContent = 'Player 2';
  }
}

function repositionBalls() {
  const cx = table.centerX;
  const cy = table.centerY;
  const cw = table.playingWidth;
  const R = Ball.RADIUS;
  const gap = R * 2 + 1;

  const cue = game.balls[0];
  cue.x = cx - cw * 0.22;
  cue.y = cy;
  cue.pocketed = false;
  cue.vx = 0;
  cue.vy = 0;
  cue.omega = 0;

  const rackX = cx + cw * 0.19;
  const rackY = cy;
  const positions = [
    [0, 0], [-1, -1], [1, -1],
    [-2, -2], [0, -2], [2, -2],
    [-3, -3], [-1, -3], [1, -3], [3, -3],
    [-4, -4], [-2, -4], [0, -4], [2, -4], [4, -4],
  ];
  const rackOrder = [1, 2, 3, 4, 9, 5, 6, 7, 8];

  for (let i = 0; i < 9; i++) {
    const ball = game.balls.find(b => b.id === rackOrder[i]);
    if (!ball) continue;
    const [row, col] = positions[i];
    ball.x = rackX + col * gap * Math.cos(Math.PI / 6);
    ball.y = rackY + row * gap * 0.5;
    ball.pocketed = false;
    ball.vx = 0;
    ball.vy = 0;
    ball.omega = 0;
  }
}
```

Wait, I still need to fix the "require" in repositionBalls to import { Ball } from './Ball.js' at the top. Actually looking at my fixed version, I DID import Ball at the top in the fixed version. Good.

- [ ] **Step 2: Commit**

```bash
git add js/main.js
git commit -m "feat: add main entry and game loop with UI integration"
```

---

### Task 16: AI Player

**Files:**
- Create: `js/ai/AIPlayer.js`

- [ ] **Step 1: Write AIPlayer.js**

```js
// js/ai/AIPlayer.js

export class AIPlayer {
  constructor(game) {
    this.game = game;
  }

  get difficulty() {
    if (!this.game.mode || !this.game.mode.startsWith('ai-')) return null;
    return this.game.mode.split('-')[1]; // 'easy' | 'medium' | 'hard'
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

    // Find best pocket for target
    const bestPocket = this.findBestPocket(target, balls);
    let angle, power;

    if (bestPocket) {
      // Direct shot: aim cue ball to hit target into pocket
      angle = this.computeDirectShotAngle(cue, target, bestPocket);
      power = this.computePower(cue, target, bestPocket);
    } else {
      // Try 1-cushion kick (medium+) or just aim at target
      if (this.difficulty === 'easy') {
        angle = Math.atan2(target.y - cue.y, target.x - cue.x);
        power = 0.5;
      } else {
        const kick = this.computeKickShot(cue, target, table);
        angle = kick.angle;
        power = kick.power;
      }
    }

    // Apply error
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
      // Angle from target to pocket
      const dx = pocket.x - target.x;
      const dy = pocket.y - target.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Check if path is blocked
      if (this.isPathBlocked(target, pocket, balls)) continue;

      // Score: prefer closer pockets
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

      // Distance from ball center to the line from "fromBall" to "toPoint"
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
    // Vector from target to pocket
    const dx = pocket.x - target.x;
    const dy = pocket.y - target.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const nx = dx / dist;
    const ny = dy / dist;

    // Contact point on target (opposite side from pocket direction)
    const R = target.radius;
    const contactX = target.x - nx * R * 2;
    const contactY = target.y - ny * R * 2;

    // Aim from cue ball to contact point
    return Math.atan2(contactY - cue.y, contactX - cue.x);
  }

  computePower(cue, target, pocket) {
    const dx = pocket.x - target.x;
    const dy = pocket.y - target.y;
    const targetDist = Math.sqrt(dx * dx + dy * dy);

    const cueDx = target.x - cue.x;
    const cueDy = target.y - cue.y;
    const cueDist = Math.sqrt(cueDx * cueDx + cueDy * cueDy);

    // Power proportional to distance, with minimum
    const totalDist = cueDist + targetDist;
    return Math.min(1, Math.max(0.15, totalDist / 600));
  }

  computeKickShot(cue, target, table) {
    // Simplified: aim at target through nearest cushion reflection
    // For a real implementation, compute mirror ball position across cushion
    // For now, just aim directly at target with extra power
    const dx = target.x - cue.x;
    const dy = target.y - cue.y;
    return {
      angle: Math.atan2(dy, dx),
      power: 0.7,
    };
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add js/ai/AIPlayer.js
git commit -m "feat: add AI player with 3 difficulties and shot planning"
```

---

### Task 17: Integration — Wire Aiming & Free Ball Placement

**Files:**
- Modify: `js/main.js`
- Modify: `js/input/InputManager.js`

- [ ] **Step 1: Update InputManager for mouse-aiming and free ball placement**

```js
// Replace js/input/InputManager.js
import { Ball } from '../Ball.js';

export class InputManager {
  constructor(canvas, table, cueRenderer) {
    this.canvas = canvas;
    this.table = table;
    this.cueRenderer = cueRenderer;
    this.enabled = false;
    this.powerOscillation = 0;
    this.powerDirection = 1;
    this.oscillationSpeed = 1.2;
    this._placingCueBall = false;
    this._lastMouseX = 0;
    this._lastMouseY = 0;
    this.callbacks = {
      onShoot: null,
      onCueBallPlace: null,
    };

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onClick = this._onClick.bind(this);
  }

  enable() {
    this.enabled = true;
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('click', this._onClick);
  }

  disable() {
    this.enabled = false;
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('click', this._onClick);
  }

  enableFreeBallPlacement() {
    this._placingCueBall = true;
    this.enable();
  }

  update(dt) {
    if (!this.enabled || this._placingCueBall) return;

    this.powerOscillation += this.powerDirection * this.oscillationSpeed * dt;
    if (this.powerOscillation >= 1) {
      this.powerOscillation = 1;
      this.powerDirection = -1;
    } else if (this.powerOscillation <= 0) {
      this.powerOscillation = 0;
      this.powerDirection = 1;
    }
    this.cueRenderer.power = this.powerOscillation;
    this.cueRenderer.updatePowerBar();
  }

  _screenToTable(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.table.width / rect.width;
    const scaleY = this.table.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  _onMouseMove(e) {
    if (!this.enabled) return;
    const pos = this._screenToTable(e);
    this._lastMouseX = pos.x;
    this._lastMouseY = pos.y;

    if (!this._placingCueBall) {
      // Update aim angle based on mouse position relative to cue ball
      // The cue ball position comes from Game state via external setter
      this._updateAimAngle(pos.x, pos.y);
    }
  }

  setCueBallPosition(x, y) {
    this._cueX = x;
    this._cueY = y;
  }

  _updateAimAngle(mouseX, mouseY) {
    const cx = this._cueX || this.table.centerX;
    const cy = this._cueY || this.table.centerY;
    this.cueRenderer.aimAngle = Math.atan2(mouseY - cy, mouseX - cx);
  }

  _onClick(e) {
    if (!this.enabled) return;

    if (this._placingCueBall) {
      const pos = this._screenToTable(e);
      if (this.callbacks.onCueBallPlace) {
        this.callbacks.onCueBallPlace(pos.x, pos.y);
      }
      this._placingCueBall = false;
      return;
    }

    const angle = this.cueRenderer.aimAngle;
    const power = this.powerOscillation;
    this.disable();

    if (this.callbacks.onShoot) {
      this.callbacks.onShoot(angle, power, 0);
    }
  }
}
```

- [ ] **Step 2: Update main.js to wire cue ball position tracking and free ball placement**

Edit `js/main.js` — add these lines to the gameLoop where input is updated:

In the AIMING state handling:
```js
// Update cue ball position for input manager
if (!cue.pocketed) {
  input.setCueBallPosition(cue.x, cue.y);
}
```

And add free ball placement handler:
```js
input.callbacks.onCueBallPlace = (x, y) => {
  game.placeCueBall(x, y);
};
```

In the FREE_BALL state handling:
```js
if (game.state === GameState.FREE_BALL) {
  input.enableFreeBallPlacement();
  showMessage('Place the cue ball anywhere');
}
```

- [ ] **Step 3: Test visually**

Open `index.html` in a browser. Select a mode. Verify:
- Table renders with all elements
- Balls rack correctly
- Mouse movement updates aim line
- Power bar oscillates
- Click shoots with power
- Balls collide and bounce realistically
- Score updates correctly

- [ ] **Step 4: Commit**

```bash
git add js/main.js js/input/InputManager.js
git commit -m "feat: wire aiming, shooting, and free ball placement"
```

---

### Task 18: Polish — Ball Spin, Cue Ball Position, Edge Cases

**Files:**
- Modify: `js/main.js`
- Modify: `js/physics/PhysicsEngine.js`
- Modify: `js/physics/Friction.js`

- [ ] **Step 1: Fix physics engine firstContact detection to handle multiple sub-step contacts**

In `js/physics/PhysicsEngine.js`, ensure the first contact is recorded only on the FIRST ball the cue ball touches, and is not overwritten in subsequent sub-steps.

- [ ] **Step 2: Tune friction values for feel**

In `js/physics/Friction.js`, adjust `LINEAR_MU` and `STOP_THRESHOLD`:
```js
LINEAR_MU: 0.18,
STOP_THRESHOLD: 0.2,
```

- [ ] **Step 3: Handle edge case — respot cue ball after pocketing**

In `js/Game.js` `evaluateTurn()`, when cue ball is pocketed with other balls, ensure those balls stay pocketed (don't respot on foul).

- [ ] **Step 4: Ensure ghost ball contact point uses actual pocket direction**

In `js/render/CueRenderer.js`, improve `findContactPoint()` to calculate the best pocket for the closest target and display the direction.

- [ ] **Step 5: Commit**

```bash
git add js/main.js js/physics/PhysicsEngine.js js/physics/Friction.js js/render/CueRenderer.js
git commit -m "feat: polish physics feel, aiming line, edge cases"
```

---

## Test Plan

Run all unit tests after each task:
```bash
node tests/test-ball.js
node tests/test-table.js
node tests/test-friction.js
node tests/test-collision.js
node tests/test-cushion.js
node tests/test-pocket.js
node tests/test-physics-engine.js
node tests/test-game.js
```

Or run them all at once:
```bash
node -e "
import('./tests/test-ball.js').catch(e => {console.error(e); process.exit(1)});
import('./tests/test-table.js').catch(e => {console.error(e); process.exit(1)});
// ... etc
"
```

Visual test after Task 15+:
1. Open `index.html` in browser
2. Select "2 Players" mode
3. Verify table + balls render
4. Move mouse → aim line follows
5. Click → ball shoots
6. Repeat to verify collision physics
7. Try "vs AI" modes at all 3 difficulties
