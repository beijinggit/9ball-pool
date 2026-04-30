// js/Table.js
import { Ball } from './Ball.js';

export class Table {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.playingWidth = width * 0.78;
    this.playingHeight = height * 0.78;
    this.cushionWidth = (width - this.playingWidth) / 2;
    this.playingLeft = this.cushionWidth;
    this.playingTop = (height - this.playingHeight) / 2;
    this.playingRight = this.playingLeft + this.playingWidth;
    this.playingBottom = this.playingTop + this.playingHeight;
    this.centerX = width / 2;
    this.centerY = height / 2;
    this.pocketRadius = Ball.RADIUS * 1.8;

    this.pockets = [
      { x: this.playingLeft, y: this.playingTop },
      { x: this.playingRight, y: this.playingTop },
      { x: this.playingLeft, y: this.playingBottom },
      { x: this.playingRight, y: this.playingBottom },
      { x: this.centerX, y: this.playingTop - this.cushionWidth * 0.3 },
      { x: this.centerX, y: this.playingBottom + this.cushionWidth * 0.3 },
    ];

    const pl = this.playingLeft, pr = this.playingRight;
    const pt = this.playingTop, pb = this.playingBottom;
    const pg = this.pocketRadius * 1.2;

    this.cushions = [
      { x1: pl + pg, y1: pt, x2: this.centerX - pg, y2: pt },
      { x1: this.centerX + pg, y1: pt, x2: pr - pg, y2: pt },
      { x1: pl + pg, y1: pb, x2: this.centerX - pg, y2: pb },
      { x1: this.centerX + pg, y1: pb, x2: pr - pg, y2: pb },
      { x1: pl, y1: pt + pg, x2: pl, y2: pb - pg },
      { x1: pr, y1: pt + pg, x2: pr, y2: pb - pg },
    ];
  }

  isInsidePlayingArea(x, y, radius) {
    return x - radius >= this.playingLeft &&
           x + radius <= this.playingRight &&
           y - radius >= this.playingTop &&
           y + radius <= this.playingBottom;
  }

  isInsideTable(x, y) {
    return x >= 0 && x <= this.width && y >= 0 && y <= this.height;
  }
}
