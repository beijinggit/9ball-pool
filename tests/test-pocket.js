// tests/test-pocket.js
import { Ball } from '../js/Ball.js';
import { Pocket } from '../js/physics/Pocket.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const pockets = [
  { x: 50, y: 50 },
  { x: 400, y: 30 },
];

const b1 = new Ball(3, 50, 50);
b1.vx = 10;
const result1 = Pocket.checkAll([b1], pockets);
assert(result1.length === 1, 'ball on pocket is pocketed');
assert(result1[0] === 3, 'correct ball id pocketed');
assert(b1.pocketed, 'ball is marked pocketed');
assert(b1.vx === 0 && b1.vy === 0, 'pocketed ball has zero velocity');

const b2 = new Ball(4, 200, 200);
b2.vx = 10;
assert(Pocket.checkAll([b2], pockets).length === 0, 'ball far from pocket is not pocketed');

const b3 = new Ball(5, 50, 50);
b3.vx = 500;
assert(Pocket.checkAll([b3], pockets).length === 0, 'fast ball skips pocket');

const b4 = new Ball(6, 50, 50);
b4.pocketed = true;
assert(Pocket.checkAll([b4], pockets).length === 0, 'already pocketed ball not double-counted');

console.log('\nAll Pocket tests passed!');
