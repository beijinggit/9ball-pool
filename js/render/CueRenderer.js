// js/render/CueRenderer.js
import { Ball } from '../Ball.js';

export class CueRenderer {
  constructor() {
    this.aimAngle = 0;
    this.power = 0;
    this.visible = false;
  }

  draw(ctx, balls, pockets) {
    const cue = balls[0];
    if (cue.pocketed || !this.visible) return;

    ctx.save();

    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    const aimLen = 300;
    ctx.moveTo(cue.x, cue.y);
    ctx.lineTo(cue.x + Math.cos(this.aimAngle) * aimLen, cue.y + Math.sin(this.aimAngle) * aimLen);
    ctx.stroke();
    ctx.setLineDash([]);

    const contact = this.findContactPoint(cue, balls, pockets);
    if (contact) {
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(contact.x, contact.y, Ball.RADIUS, 0, Math.PI * 2); ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(contact.targetX, contact.targetY);
      ctx.lineTo(contact.pocketX, contact.pocketY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    this.drawCueStick(ctx, cue);
    ctx.restore();
  }

  drawCueStick(ctx, cue) {
    const stickLen = 200;
    const pullBack = this.power * 60;
    const startX = cue.x - Math.cos(this.aimAngle) * (Ball.RADIUS + 5 + pullBack);
    const startY = cue.y - Math.sin(this.aimAngle) * (Ball.RADIUS + 5 + pullBack);
    const endX = startX - Math.cos(this.aimAngle) * stickLen;
    const endY = startY - Math.sin(this.aimAngle) * stickLen;

    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX + 2, startY + 2);
    ctx.lineTo(endX + 2, endY + 2);
    ctx.stroke();

    const stickGrad = ctx.createLinearGradient(startX, startY, endX, endY);
    stickGrad.addColorStop(0, '#DEB887');
    stickGrad.addColorStop(0.03, '#FFF8DC');
    stickGrad.addColorStop(0.1, '#DEB887');
    stickGrad.addColorStop(1, '#3E1A00');
    ctx.strokeStyle = stickGrad;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.strokeStyle = '#F5F5DC';
    ctx.lineWidth = 5;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(startX - Math.cos(this.aimAngle) * 8, startY - Math.sin(this.aimAngle) * 8);
    ctx.stroke();
  }

  findContactPoint(cue, balls, pockets) {
    const R = Ball.RADIUS;
    const aimDx = Math.cos(this.aimAngle);
    const aimDy = Math.sin(this.aimAngle);

    let closestTarget = null;
    let closestDist = Infinity;

    for (let i = 1; i < balls.length; i++) {
      const ball = balls[i];
      if (ball.pocketed) continue;
      const dx = ball.x - cue.x;
      const dy = ball.y - cue.y;
      const distToLine = Math.abs(dx * aimDy - dy * aimDx);
      if (distToLine > R * 2) continue;
      const projOnAim = dx * aimDx + dy * aimDy;
      if (projOnAim <= 0) continue;
      if (projOnAim < closestDist) {
        closestDist = projOnAim;
        closestTarget = ball;
      }
    }

    if (!closestTarget) return null;

    // Find the closest pocket to the target ball for the dashed guide line
    let pocketX = closestTarget.x + aimDx * 100;
    let pocketY = closestTarget.y + aimDy * 100;
    if (pockets && pockets.length > 0) {
      let closestPocket = null;
      let closestPocketDist = Infinity;
      for (const p of pockets) {
        const dx = p.x - closestTarget.x;
        const dy = p.y - closestTarget.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < closestPocketDist) {
          closestPocketDist = dist;
          closestPocket = p;
        }
      }
      if (closestPocket) {
        pocketX = closestPocket.x;
        pocketY = closestPocket.y;
      }
    }

    return {
      x: closestTarget.x - aimDx * R * 2,
      y: closestTarget.y - aimDy * R * 2,
      targetX: closestTarget.x,
      targetY: closestTarget.y,
      pocketX,
      pocketY,
    };
  }

  updatePowerBar() {
    const fill = document.getElementById('power-fill');
    if (fill) fill.style.width = `${this.power * 100}%`;
  }
}
