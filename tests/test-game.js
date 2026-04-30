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

// Switch player
game.startGame('local');
assert(game.currentPlayer === 1, 'starts with P1');
game.switchPlayer();
assert(game.currentPlayer === 2, 'after switch, P2');

// Target ball update
const balls = game.balls;
const ball1 = balls.find(b => b.id === 1);
ball1.pocketed = true;
game.updateTargetBall();
assert(game.targetBallId === 2, 'target ball moves to 2 after 1 is pocketed');

// Place cue ball
game.state = GameState.FREE_BALL;
game.placeCueBall(400, 200);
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
