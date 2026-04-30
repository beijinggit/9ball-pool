// js/Game.js
import { Ball, createBallSet } from './Ball.js';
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
