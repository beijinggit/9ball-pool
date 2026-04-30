// js/render/TableRenderer.js
import { Ball } from '../Ball.js';

export class TableRenderer {
  draw(ctx, table) {
    this.drawRails(ctx, table);
    this.drawFelt(ctx, table);
    this.drawMarkings(ctx, table);
    this.drawPockets(ctx, table);
  }

  drawRails(ctx, table) {
    ctx.fillStyle = '#5D3A1A';
    ctx.fillRect(0, 0, table.width, table.height);

    const pl = table.playingLeft - 8;
    const pt = table.playingTop - 8;
    const pw = table.playingWidth + 16;
    const ph = table.playingHeight + 16;

    ctx.fillStyle = '#7A5230';
    ctx.fillRect(pl, pt, pw, 4);
    ctx.fillRect(pl, pt, 4, ph);

    ctx.fillStyle = '#3A1E0A';
    ctx.fillRect(pl, pt + ph - 4, pw, 4);
    ctx.fillRect(pl + pw - 4, pt, 4, ph);
  }

  drawFelt(ctx, table) {
    const grad = ctx.createRadialGradient(
      table.centerX, table.centerY, table.playingWidth * 0.1,
      table.centerX, table.centerY, table.playingWidth * 0.7
    );
    grad.addColorStop(0, '#0d8a3e');
    grad.addColorStop(1, '#0a6e30');
    ctx.fillStyle = grad;
    ctx.fillRect(table.playingLeft, table.playingTop, table.playingWidth, table.playingHeight);

    ctx.fillStyle = 'rgba(0,0,0,0.02)';
    for (let i = 0; i < 300; i++) {
      const x = table.playingLeft + Math.random() * table.playingWidth;
      const y = table.playingTop + Math.random() * table.playingHeight;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  drawMarkings(ctx, table) {
    const cx = table.centerX, cy = table.centerY;
    const headX = table.playingLeft + table.playingWidth * 0.25;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(headX, table.playingTop + 4);
    ctx.lineTo(headX, table.playingBottom - 4);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();

    const footX = table.playingLeft + table.playingWidth * 0.75;
    ctx.beginPath(); ctx.arc(footX, cy, 3, 0, Math.PI * 2); ctx.fill();
  }

  drawPockets(ctx, table) {
    for (const pocket of table.pockets) {
      const r = table.pocketRadius;
      ctx.fillStyle = '#111111';
      ctx.beginPath(); ctx.arc(pocket.x, pocket.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.arc(pocket.x, pocket.y, r * 0.5, 0, Math.PI * 2); ctx.fill();
    }
  }
}
