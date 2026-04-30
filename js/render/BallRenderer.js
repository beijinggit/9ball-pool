// js/render/BallRenderer.js
import { Ball } from '../Ball.js';

export class BallRenderer {
  draw(ctx, ball) {
    if (ball.pocketed) return;

    const { x, y, id, color } = ball;
    const R = Ball.RADIUS;

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + 3, y + 3, R, R * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const grad = ctx.createRadialGradient(x - R * 0.3, y - R * 0.3, R * 0.1, x, y, R);
    grad.addColorStop(0, this.lightenColor(color, 80));
    grad.addColorStop(0.25, color);
    grad.addColorStop(0.7, this.darkenColor(color, 40));
    grad.addColorStop(1, this.darkenColor(color, 80));
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();

    if (ball.isStripe) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#ffffff';
      const bandTop = y - R * 0.35, bandHeight = R * 0.7;
      ctx.fillRect(x - R - 1, bandTop, R * 2 + 2, bandHeight);
      ctx.restore();
    }

    if (id > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, R * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#111111';
      ctx.font = `bold ${R * 0.55}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(id), x, y + 1);
    }

    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.arc(x - R * 0.25, y - R * 0.25, R * 0.3, 0, Math.PI * 2); ctx.fill();
  }

  lightenColor(hex, amount) { return this.adjustColor(hex, amount); }
  darkenColor(hex, amount) { return this.adjustColor(hex, -amount); }

  adjustColor(hex, amount) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, ((num >> 16) & 0xFF) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xFF) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xFF) + amount));
    return `rgb(${r},${g},${b})`;
  }
}
