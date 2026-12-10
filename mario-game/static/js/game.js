(function () {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const TILE = CONFIG.TILE, COLS = CONFIG.COLS, ROWS = CONFIG.ROWS;
  const CANVAS_W = CONFIG.CANVAS_W, CANVAS_H = CONFIG.CANVAS_H;
  const PHYSICS = CONFIG.PHYSICS, START = CONFIG.START;
  const TIME_START = 120;

  const LEVELS = [
    {
      time: 120, pits: [],
      blocks: [[12, 9, true], [16, 9, false], [24, 7, true]],
      coins: [[13, 8], [17, 8], [25, 6]],
      enemies: [[18, -1.0], [28, 1.0]]
    },
    {
      time: 110, pits: [[30, 31]],
      blocks: [[12, 9, true], [15, 8, false], [22, 7, true], [27, 9, false]],
      coins: [[13, 8], [16, 7], [23, 6], [28, 8]],
      enemies: [[18, -1.2], [26, 1.2], [35, -1.3]]
    },
    {
      time: 100, pits: [[20, 21], [33, 34]],
      blocks: [[10, 9, true], [14, 7, true], [22, 9, false], [28, 6, true], [36, 8, false]],
      coins: [[11, 8], [15, 6], [23, 8], [29, 5], [37, 7]],
      enemies: [[17, -1.4], [25, 1.5], [31, -1.5], [39, 1.4]]
    },
    {
      time: 90, pits: [[16, 17], [26, 27], [37, 38]],
      blocks: [[10, 8, true], [13, 6, true], [20, 9, false], [24, 7, true], [31, 9, false], [34, 6, true]],
      coins: [[11, 7], [14, 5], [21, 8], [25, 6], [32, 8], [35, 5]],
      enemies: [[12, -1.6], [19, 1.6], [23, -1.7], [30, 1.7], [40, -1.6]]
    },
    {
      time: 80, pits: [[14, 15], [23, 24], [31, 32], [40, 41]],
      blocks: [[9, 9, true], [12, 6, true], [18, 8, false], [21, 5, true], [27, 9, false], [30, 6, true], [36, 8, false], [39, 5, true]],
      coins: [[10, 8], [13, 5], [19, 7], [22, 4], [28, 8], [31, 5], [37, 7], [40, 4]],
      enemies: [[11, -1.8], [17, 1.8], [20, -2.0], [26, 2.0], [29, -1.9], [34, 1.9], [42, -1.8]]
    }
  ];

  let WORLD = createWorld([]);

  function createWorld(pits) {
    const w = Array.from({ length: ROWS }, function () { return Array(COLS).fill("sky"); });
    for (let c = 0; c < COLS; c++) { w[ROWS - 1][c] = "ground"; w[ROWS - 2][c] = "ground"; }
    (pits || []).forEach(function (seg) {
      for (let c = seg[0]; c <= seg[1]; c++) {
        if (c >= 0 && c < COLS) { w[ROWS - 1][c] = "sky"; w[ROWS - 2][c] = "sky"; }
      }
    });
    return w;
  }

  function buildLevel(def) {
    const blocks = def.blocks.map(function (b) {
      return { x: b[0] * TILE + TILE / 2, y: b[1] * TILE + TILE / 2, width: TILE, height: TILE, active: true, containsCoin: b[2] };
    });
    const coins = def.coins.map(function (c) {
      return { x: c[0] * TILE + TILE / 2, y: c[1] * TILE + TILE / 2, width: 16, height: 16, active: true };
    });
    const enemies = def.enemies.map(function (e) {
      return { x: e[0] * TILE + TILE / 2, y: (ROWS - 2) * TILE - 13, vx: e[1], width: 26, height: 26, alive: true };
    });
    return { blocks: blocks, coins: coins, enemies: enemies };
  }

  const state = {
    running: false, muted: false, score: 0, coins: 0, lives: 3, level: 0, timeLeft: TIME_START, cameraX: 0, goalX: (COLS - 3) * TILE,
    player: { x: START.x, y: START.y, width: 28, height: 44, vx: 0, vy: 0, onGround: false, facing: 1 },
    blocks: [], coinList: [], enemies: []
  };

  const renderer = new Renderer(canvas, WORLD);

  function handleInput() {
    const p = state.player;
    if (Input.isDown("left")) { p.vx -= PHYSICS.moveAccel; p.facing = -1; }
    if (Input.isDown("right")) { p.vx += PHYSICS.moveAccel; p.facing = 1; }
    if (Input.isDown("jump") && p.onGround) { p.vy = PHYSICS.jump; p.onGround = false; Sound.jump(); }
    p.vx *= PHYSICS.friction;
    p.vx = Math.max(-PHYSICS.maxRun, Math.min(PHYSICS.maxRun, p.vx));
  }

  function collideGround() {
    const p = state.player; p.onGround = false;
    const r = playerRect(p);
    const c0 = Math.floor(r.x / TILE), c1 = Math.floor((r.x + r.width) / TILE);
    const r0 = Math.floor(r.y / TILE), r1 = Math.floor((r.y + r.height) / TILE);
    for (let rr = r0; rr <= r1; rr++) {
      for (let cc = c0; cc <= c1; cc++) {
        if (tileAt(WORLD, cc, rr) === "ground") {
          const tile = { x: cc * TILE, y: rr * TILE, width: TILE, height: TILE };
          if (rectsOverlap(r, tile)) {
            if (p.vy >= 0 && p.y - p.height / 2 <= tile.y) { p.y = tile.y - p.height / 2; p.vy = 0; p.onGround = true; }
            else if (p.vy < 0) { p.y = tile.y + tile.height + p.height / 2; p.vy = 0; }
          }
        }
      }
    }
  }

  function step() {
    if (!state.running) return;
    const p = state.player;
    p.vy += PHYSICS.gravity;
    if (p.vy > PHYSICS.maxFall) p.vy = PHYSICS.maxFall;
    p.x += p.vx; p.y += p.vy;
    collideGround();

    state.blocks.forEach(function (b) {
      if (!b.active) return;
      const rb = { x: b.x - b.width / 2, y: b.y - b.height / 2, width: b.width, height: b.height };
      if (rectsOverlap(playerRect(p), rb) && p.vy >= 0 && p.y - p.height / 2 <= rb.y + 4) {
        b.active = false;
        if (b.containsCoin) { state.score += 100; state.coins += 1; Sound.coin(); }
        p.y = rb.y - p.height / 2; p.vy = 0; p.onGround = true;
      }
    });

    state.coinList.forEach(function (c) {
      if (!c.active) return;
      const rc = { x: c.x - c.width / 2, y: c.y - c.height / 2, width: c.width, height: c.height };
      if (rectsOverlap(playerRect(p), rc)) { c.active = false; state.score += 50; state.coins += 1; Sound.coin(); }
    });

    state.enemies.forEach(function (e) {
      if (!e.alive) return;
      e.x += e.vx;
      if (e.x < 50 || e.x > COLS * TILE - 50) e.vx *= -1;
      const re = { x: e.x - e.width / 2, y: e.y - e.height / 2, width: e.width, height: e.height };
      if (rectsOverlap(playerRect(p), re)) {
        if (p.vy > 0 && p.y + p.height / 2 <= e.y + 4) { e.alive = false; p.vy = PHYSICS.stompBounce; state.score += 200; Sound.stomp(); }
        else { damage(); }
      }
    });

    if (p.y > CANVAS_H + 200) damage();

    if (p.x >= state.goalX) { levelComplete(); return; }

    state.cameraX = Math.max(0, Math.min(p.x - CANVAS_W / 3, COLS * TILE - CANVAS_W));
    state.timeLeft -= CONFIG.STEP;
    if (state.timeLeft <= 0) { state.timeLeft = 0; endGame(); return; }
    UI.hud(state);
  }

  function damage() {
    state.lives -= 1;
    if (state.lives <= 0) { endGame(); return; }
    const p = state.player;
    p.x = START.x; p.y = START.y; p.vx = 0; p.vy = 0;
    Sound.stomp();
  }

  function endGame() {
    state.running = false;
    Sound.stopMusic();
    Sound.gameOver();
    UI.showGameOver(state);
    Api.getLeaderboard().then(UI.renderBoard).catch(function () {});
  }

  function levelComplete() {
    state.running = false;
    Sound.stopMusic();
    Sound.levelClear();
    state.score += 500;
    if (state.level < LEVELS.length - 1) {
      UI.showLevelComplete(state.level + 1, state.score);
    } else {
      UI.showWin(state);
    }
    Api.getLeaderboard().then(UI.renderBoard).catch(function () {});
  }

  function initRun() {
    state.score = 0; state.coins = 0; state.lives = 3; state.level = 0;
  }

  function loadLevel(i) {
    const def = LEVELS[i];
    const built = buildLevel(def);
    WORLD = createWorld(def.pits);
    renderer.setWorld(WORLD);
    state.level = i;
    state.blocks = built.blocks;
    state.coinList = built.coins;
    state.enemies = built.enemies;
    state.timeLeft = def.time;
    state.goalX = (COLS - 3) * TILE;
    state.cameraX = 0;
    state.player = { x: START.x, y: START.y, width: 28, height: 44, vx: 0, vy: 0, onGround: false, facing: 1 };
    UI.hud(state);
  }

  function startGame() {
    initRun();
    loadLevel(0);
    state.running = true;
    UI.hideOverlay();
    UI.el.next.style.display = "none";
    Sound.init();
    if (!state.muted && !Sound.isMuted()) Sound.startMusic();
  }

  function nextLevel() {
    if (state.level >= LEVELS.length - 1) { startGame(); return; }
    loadLevel(state.level + 1);
    state.running = true;
    UI.hideOverlay();
    UI.el.next.style.display = "none";
    Sound.init();
    if (!state.muted && !Sound.isMuted()) Sound.startMusic();
  }

  function reset() {
    initRun();
    loadLevel(0);
    UI.showStart();
  }

  let lastT = performance.now(), acc = 0;
  function frame(now) {
    let dt = (now - lastT) / 1000; lastT = now;
    if (dt > 0.25) dt = 0.25;
    if (state.running) {
      acc += dt;
      while (acc >= CONFIG.STEP) { handleInput(); step(); acc -= CONFIG.STEP; }
    }
    renderer.render(state);
    requestAnimationFrame(frame);
  }

  UI.el.start.addEventListener("click", function () { startGame(); });
  UI.el.next.addEventListener("click", function () { nextLevel(); });
  UI.el.playAgain.addEventListener("click", function () { startGame(); });
  UI.el.mute.addEventListener("click", function () {
    state.muted = !state.muted;
    UI.el.mute.textContent = state.muted ? "Unmute" : "Mute";
    Sound.setMuted(state.muted);
    if (!state.muted && state.running && !Sound.isMuted()) Sound.startMusic();
  });
  UI.el.save.addEventListener("click", async function () {
    const username = (UI.el.username.value || "Player").trim() || "Player";
    try {
      await Api.registerLogin(username);
      await Api.saveScore({ username: username, score: state.score, coins: state.coins, time_remaining: Math.ceil(state.timeLeft) });
      const board = await Api.getLeaderboard();
      UI.renderBoard(board);
      UI.el.body.textContent = "Saved! Final Score: " + state.score;
      UI.el.username.style.display = "none";
      UI.el.save.style.display = "none";
    } catch (e) {
      UI.el.body.textContent = "Could not reach the server to save your score.";
    }
  });

  document.querySelectorAll("[data-action]").forEach(function (btn) {
    const action = btn.getAttribute("data-action");
    const press = function (ev) { ev.preventDefault(); Input.press(action); };
    const release = function (ev) { ev.preventDefault(); Input.release(action); };
    btn.addEventListener("touchstart", press, { passive: false });
    btn.addEventListener("touchend", release, { passive: false });
    btn.addEventListener("mousedown", press);
    btn.addEventListener("mouseup", release);
    btn.addEventListener("mouseleave", release);
  });

  reset();
  Api.getLeaderboard().then(UI.renderBoard).catch(function () {});
  requestAnimationFrame(frame);
})();
