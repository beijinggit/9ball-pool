// tests/test-cushion.js
import { Ball } from '../js/Ball.js';
import { Cushion } from '../js/physics/Cushion.js';

function assert(cond, msg) {
  if (!cond) throw new Error(`FAIL: ${msg}`);
  console.log(`  PASS: ${msg}`);
}

const ball = new Ball(0, 400, 100 + Ball.RADIUS - 1 - 1);
ball.vy = -100;
const cushions = [{ x1: 100, y1: 100, x2: 700, y2: 100 }];

const hit = Cushion.resolveAll([ball], cushions);
assert(hit > 0, 'ball hits cushion');
assert(ball.vy > 0, 'ball bounces downward');
assert(Math.abs(ball.vy) < 100, 'ball loses energy on bounce');

const ball2 = new Ball(0, 400, 300);
ball2.vy = -100;
assert(Cushion.resolveAll([ball2], cushions) === 0, 'ball far from cushion does not trigger');

const ball3 = new Ball(0, 400, 100 + Ball.RADIUS - 1);
ball3.vy = 100;
assert(Cushion.resolveAll([ball3], cushions) === 0, 'ball moving away does not trigger');

const ball4 = new Ball(0, 400, 100 + Ball.RADIUS - 1);
ball4.vy = -100;
ball4.pocketed = true;
assert(Cushion.resolveAll([ball4], cushions) === 0, 'pocketed ball is skipped');

console.log('\nAll Cushion tests passed!');
