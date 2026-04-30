// js/input/InputManager.js
import { Ball } from '../Ball.js';

export class InputManager {
  constructor(canvas, table, cueRenderer) {
    this.canvas = canvas;
    this.table = table;
    this.cueRenderer = cueRenderer;
    this.enabled = false;
    this.powerOscillation = 0;
    this.powerDirection = 1;
    this.oscillationSpeed = 1.2;
    this._placingCueBall = false;
    this._lastMouseX = 0;
    this._lastMouseY = 0;
    this._cueX = 0;
    this._cueY = 0;
    this.callbacks = {
      onShoot: null,
      onCueBallPlace: null,
    };

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onClick = this._onClick.bind(this);
  }

  enable() {
    this.enabled = true;
    this.canvas.addEventListener('mousemove', this._onMouseMove);
    this.canvas.addEventListener('click', this._onClick);
  }

  disable() {
    this.enabled = false;
    this.canvas.removeEventListener('mousemove', this._onMouseMove);
    this.canvas.removeEventListener('click', this._onClick);
  }

  enableFreeBallPlacement() {
    this._placingCueBall = true;
    this.enable();
  }

  update(dt) {
    if (!this.enabled || this._placingCueBall) return;

    this.powerOscillation += this.powerDirection * this.oscillationSpeed * dt;
    if (this.powerOscillation >= 1) {
      this.powerOscillation = 1;
      this.powerDirection = -1;
    } else if (this.powerOscillation <= 0) {
      this.powerOscillation = 0;
      this.powerDirection = 1;
    }
    this.cueRenderer.power = this.powerOscillation;
    this.cueRenderer.updatePowerBar();
  }

  _screenToTable(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.table.width / rect.width;
    const scaleY = this.table.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  _onMouseMove(e) {
    if (!this.enabled) return;
    const pos = this._screenToTable(e);
    this._lastMouseX = pos.x;
    this._lastMouseY = pos.y;

    if (!this._placingCueBall) {
      this._updateAimAngle(pos.x, pos.y);
    }
  }

  setCueBallPosition(x, y) {
    this._cueX = x;
    this._cueY = y;
  }

  _updateAimAngle(mouseX, mouseY) {
    const cx = this._cueX || this.table.centerX;
    const cy = this._cueY || this.table.centerY;
    this.cueRenderer.aimAngle = Math.atan2(mouseY - cy, mouseX - cx);
  }

  _onClick(e) {
    if (!this.enabled) return;

    if (this._placingCueBall) {
      const pos = this._screenToTable(e);
      if (this.callbacks.onCueBallPlace) {
        this.callbacks.onCueBallPlace(pos.x, pos.y);
      }
      this._placingCueBall = false;
      return;
    }

    const angle = this.cueRenderer.aimAngle;
    const power = this.powerOscillation;
    this.disable();

    if (this.callbacks.onShoot) {
      this.callbacks.onShoot(angle, power, 0);
    }
  }
}
