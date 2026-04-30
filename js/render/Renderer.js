// js/render/Renderer.js
import { Ball } from '../Ball.js';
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
    const h = container.clientHeight - 108;
    this.canvas.width = w;
    this.canvas.height = Math.max(h, 200);

    const aspect = 2;
    if (w / h > aspect) {
      this.table.height = h - 40;
      this.table.width = this.table.height * aspect;
    } else {
      this.table.width = w - 40;
      this.table.height = this.table.width / aspect;
    }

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

    const pl = this.table.playingLeft, pr = this.table.playingRight;
    const pt = this.table.playingTop, pb = this.table.playingBottom;
    const cx = this.table.centerX;
    const cw = this.table.cushionWidth;
    const pg = this.table.pocketRadius * 1.2;

    this.table.pockets = [
      { x: pl, y: pt }, { x: pr, y: pt },
      { x: pl, y: pb }, { x: pr, y: pb },
      { x: cx, y: pt - cw * 0.3 }, { x: cx, y: pb + cw * 0.3 },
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
    for (const ball of balls) {
      this.ballRenderer.draw(ctx, ball);
    }
    this.cueRenderer.draw(ctx, balls, this.table.pockets);
  }
}
