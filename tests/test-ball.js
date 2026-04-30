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
