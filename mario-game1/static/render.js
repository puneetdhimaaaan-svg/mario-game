class Renderer {
  constructor(canvas, world) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.world = world;
    this.t = 0;
    this.bg = this._buildBackground();
  }

  setWorld(world) {
    this.world = world;
    this.bg = this._buildBackground();
  }

  _buildBackground() {
    const TILE = CONFIG.TILE, COLS = CONFIG.COLS, ROWS = CONFIG.ROWS;
    const C = CONFIG.COLORS;
    const off = document.createElement("canvas");
    off.width = COLS * TILE;
    off.height = ROWS * TILE;
    const c = off.getContext("2d");
    c.fillStyle = "#5c94fc";
    c.fillRect(0, 0, off.width, off.height);
    c.fillStyle = "#3aa83a";
    for (let i = 0; i < 3; i++) {
      const hx = 90 + i * 360;
      this._hill(c, hx, ROWS * TILE - 2 * TILE);
    }
    c.fillStyle = C.cloud;
    for (let i = 0; i < 8; i++) {
      const cx = (i * 211 + 40) % off.width;
      const cy = 24 + ((i * 71) % 120);
      this._cloud(c, cx, cy);
    }
    for (let r = 0; r < ROWS; r++) {
      for (let col = 0; col < COLS; col++) {
        if (this.world[r][col] === "ground") this._groundTile(c, col, r);
      }
    }
    return off;
  }

  _hill(c, x, y) {
    c.beginPath();
    c.moveTo(x - 70, y);
    c.quadraticCurveTo(x, y - 90, x + 70, y);
    c.closePath();
    c.fill();
  }

  _cloud(c, x, y) {
    c.beginPath();
    c.arc(x, y, 16, 0, Math.PI * 2);
    c.arc(x + 18, y + 4, 20, 0, Math.PI * 2);
    c.arc(x + 40, y, 16, 0, Math.PI * 2);
    c.fill();
  }

  _groundTile(c, col, r) {
    const TILE = CONFIG.TILE, C = CONFIG.COLORS;
    const x = col * TILE, y = r * TILE;
    c.fillStyle = C.dirt;
    c.fillRect(x, y, TILE, TILE);
    if (r === CONFIG.ROWS - 2) {
      c.fillStyle = C.groundTop;
      c.fillRect(x, y, TILE, 8);
    }
    c.strokeStyle = "rgba(0,0,0,0.25)";
    c.lineWidth = 1;
    c.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  }

  render(state) {
    const ctx = this.ctx, canvas = this.canvas;
    this.t += 0.08;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(this.bg, -state.cameraX, 0);
    this._goal(state.goalX - state.cameraX);
    const self = this;
    state.blocks.forEach(function (b) { self._block(b, state.cameraX); });
    state.coinList.forEach(function (c) { if (c.active) self._coin(c, state.cameraX); });
    state.enemies.forEach(function (e) { if (e.alive) self._enemy(e, state.cameraX); });
    this._player(state.player, state.cameraX);
  }

  _goal(x) {
    const ctx = this.ctx;
    if (x < -20 || x > ctx.canvas.width + 20) return;
    ctx.fillStyle = "#cfcfcf";
    ctx.fillRect(x - 2, 40, 4, CONFIG.ROWS * CONFIG.TILE - 40);
    ctx.fillStyle = "#2ecc71";
    ctx.beginPath();
    ctx.moveTo(x + 2, 44);
    ctx.lineTo(x + 34, 56);
    ctx.lineTo(x + 2, 68);
    ctx.closePath();
    ctx.fill();
  }

  _block(b, cam) {
    const ctx = this.ctx, TILE = CONFIG.TILE, C = CONFIG.COLORS;
    const x = b.x - b.width / 2 - cam, y = b.y - b.height / 2;
    const w = b.width, h = b.height;
    if (b.active) {
      ctx.fillStyle = C.block;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(x + 3, y + 3, w - 6, 5);
      ctx.fillStyle = "#7a4a00";
      ctx.font = "bold 20px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("?", x + w / 2, y + h / 2 + 1);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(x, y + h - 4, w, 4);
    } else {
      ctx.fillStyle = C.blockUsed;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
      ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
      ctx.stroke();
    }
  }

  _coin(c, cam) {
    const ctx = this.ctx, C = CONFIG.COLORS;
    const cx = c.x - cam, cy = c.y + Math.sin(this.t * 2 + c.x) * 3;
    const r = c.width / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(Math.max(0.2, Math.abs(Math.cos(this.t * 3 + c.x))), 1);
    ctx.fillStyle = C.coin;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(-2, -2, r / 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c79a1e";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _enemy(e, cam) {
    const ctx = this.ctx, C = CONFIG.COLORS;
    const x = e.x - e.width / 2 - cam, y = e.y - e.height / 2;
    const w = e.width, h = e.height;
    const step = Math.sin(this.t * 6 + e.x) > 0 ? 3 : 0;
    ctx.fillStyle = C.enemy;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h);
    ctx.quadraticCurveTo(x, y, x + w / 2, y);
    ctx.quadraticCurveTo(x + w, y, x + w - 2, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#5b3216";
    ctx.fillRect(x + 2, y + h - 4, 9, 5 - step);
    ctx.fillRect(x + w - 11, y + h - 4, 9, 5 - step);
    ctx.fillStyle = C.enemyEye;
    ctx.fillRect(x + 5, y + 8, 6, 7);
    ctx.fillRect(x + w - 11, y + 8, 6, 7);
    ctx.fillStyle = "#000";
    const look = e.vx < 0 ? -2 : 2;
    ctx.fillRect(x + 7 + look, y + 10, 3, 3);
    ctx.fillRect(x + w - 9 + look, y + 10, 3, 3);
    ctx.fillStyle = "#000";
    ctx.fillRect(x + 4, y + 6, w - 8, 2);
  }

  _player(p, cam) {
    const ctx = this.ctx, C = CONFIG.COLORS;
    const w = p.width, h = p.height;
    const x = p.x - w / 2 - cam, y = p.y - h / 2;
    const f = p.facing >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(x + w / 2, y);
    ctx.scale(f, 1);
    ctx.translate(-w / 2, 0);
    ctx.fillStyle = C.player;
    ctx.fillRect(2, 6, w - 4, 10);
    ctx.fillRect(0, 2, w, 6);
    ctx.fillStyle = "#f9c89b";
    ctx.fillRect(4, 12, w - 8, 9);
    ctx.fillStyle = "#000";
    ctx.fillRect(w - 11, 14, 3, 3);
    ctx.fillStyle = "#5b3216";
    ctx.fillRect(4, 19, w - 8, 3);
    ctx.fillStyle = C.player;
    ctx.fillRect(3, 20, w - 6, 8);
    ctx.fillStyle = "#2b6cd4";
    ctx.fillRect(3, 26, w - 6, h - 30);
    ctx.fillStyle = "#f9c89b";
    ctx.fillRect(6, 14, 4, 4);
    ctx.fillStyle = C.dirt;
    ctx.fillRect(2, h - 4, 10, 4);
    ctx.fillRect(w - 12, h - 4, 10, 4);
    ctx.restore();
  }
}
