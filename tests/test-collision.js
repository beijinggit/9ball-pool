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
const b = new Ball(1, Ball.RADIUS * 2 - 1, 0);
b.vx = 0;
Collision.resolveAll([a, b]);
assert(a.vx < 10, 'A nearly stops after head-on collision');
assert(b.vx > 90, 'B receives most momentum after head-on collision');

// No collision when balls are far apart
const c = new Ball(0, 0, 0);
c.vx = 100;
const d = new Ball(1, 500, 0);
const resolvedCount = Collision.resolveAll([c, d]);
assert(resolvedCount === 0, 'no collision when balls are far apart');
assert(c.vx === 100, 'C velocity unchanged');

// Pocketed balls are skipped
const e = new Ball(0, 0, 0);
e.vx = 100;
const f = new Ball(1, Ball.RADIUS * 2, 0);
f.pocketed = true;
Collision.resolveAll([e, f]);
assert(e.vx === 100, 'moving ball ignores pocketed ball');

// Overlapping balls get separated
const g = new Ball(0, 0, 0);
const h = new Ball(1, 5, 0);
Collision.resolveAll([g, h]);
const distAfter = Math.hypot(h.x - g.x, h.y - g.y);
assert(distAfter >= Ball.RADIUS * 2 * 0.98, 'overlapping balls separated');

console.log('\nAll Collision tests passed!');
