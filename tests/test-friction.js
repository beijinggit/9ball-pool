// tests/test-friction.js
import { Ball } from '../js/Ball.js';
import { Friction } from '../js/physics/Friction.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const b1 = new Ball(0, 0, 0);
b1.vx = 100;
const speedBefore = b1.speed;
Friction.apply(b1, 0.1);
assert(b1.speed < speedBefore, 'linear friction reduces speed');

const b2 = new Ball(0, 0, 0);
b2.vx = 0.1;
Friction.apply(b2, 1.0);
assert(b2.speed === 0, 'slow ball stops completely');

const b3 = new Ball(0, 0, 0);
b3.omega = 5;
const omegaBefore = b3.omega;
Friction.apply(b3, 0.1);
assert(Math.abs(b3.omega) < Math.abs(omegaBefore), 'angular friction reduces spin');

const balls = [new Ball(0, 0, 0), new Ball(1, 100, 100)];
balls[0].vx = 100;
assert(!Friction.allStopped(balls), 'not all stopped when one moving');
balls[0].vx = 0;
assert(Friction.allStopped(balls), 'all stopped');
balls[0].pocketed = true;
balls[0].vx = 200;
assert(Friction.allStopped(balls), 'allStopped ignores pocketed balls');

console.log('\nAll Friction tests passed!');
