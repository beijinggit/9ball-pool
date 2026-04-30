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
balls[0].vx = 50;
const result = engine.step(balls, 2.0);
assert(balls[0].speed < 1, 'ball stops after 2s of friction');
assert(result.length === 0, 'no balls pocketed when not near pocket');

// Ball near pocket gets pocketed
const balls2 = [new Ball(0, table.pockets[0].x + 1, table.pockets[0].y + 2)];
balls2[0].vx = -(balls2[0].x - table.pockets[0].x);
balls2[0].vy = -(balls2[0].y - table.pockets[0].y);
const result2 = engine.step(balls2, 0.5);
assert(balls2[0].pocketed || result2.length > 0, 'ball near pocket gets pocketed');

// Ball going out of bounds
const balls3 = [new Ball(0, 400, 200)];
balls3[0].vx = 5000;
engine.step(balls3, 0.1);
assert(balls3[0].pocketed, 'out-of-bounds ball is removed');

// Cushion contact detected
const balls4 = [new Ball(0, 200, 100 + Ball.RADIUS + 1)];
balls4[0].vy = -200;
engine.step(balls4, 0.5);
assert(engine.cushionHits > 0, 'cushion contact detected');
assert(balls4[0].vy > 0, 'ball bounced off cushion');

console.log('\nAll PhysicsEngine tests passed!');
