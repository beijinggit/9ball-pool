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

input.callbacks.onCueBallPlace = (x, y) => {
  game.placeCueBall(x, y);
};

function gameLoop(timestamp) {
  if (!isRunning) return;

  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  if (game.state === GameState.SIMULATING) {
    game.updatePhysics(dt);
  } else if (game.state === GameState.AIMING && game.isAITurn()) {
    aiThinkingTimer += dt;
    if (aiThinkingTimer > 0.8) {
      aiThinkingTimer = 0;
      const shot = ai.computeShot();
      if (shot) game.shoot(shot.angle, shot.power, shot.spinOffset);
    }
  }

  if (game.state === GameState.AIMING && !game.isAITurn()) {
    const cue = game.balls[0];
    if (!cue.pocketed) {
      input.setCueBallPosition(cue.x, cue.y);
    }
    input.update(dt);
  }

  if (game.state === GameState.AIMING && !game.isAITurn() && !input.enabled) {
    input.enable();
  } else if ((game.state !== GameState.AIMING || game.isAITurn()) && input.enabled) {
    input.disable();
  }

  if (game.state === GameState.FREE_BALL) {
    input.enableFreeBallPlacement();
    showMessage('Place the cue ball anywhere');
  }

  renderer.draw(game.balls);
  updateUI();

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
