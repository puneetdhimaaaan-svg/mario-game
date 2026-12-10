const UI = (function () {
  const el = {
    score: document.getElementById("score"),
    coins: document.getElementById("coins"),
    lives: document.getElementById("lives"),
    level: document.getElementById("level"),
    timer: document.getElementById("timer"),
    overlay: document.getElementById("overlay"),
    title: document.getElementById("overlay-title"),
    body: document.getElementById("overlay-body"),
    username: document.getElementById("username-input"),
    save: document.getElementById("save-score-btn"),
    playAgain: document.getElementById("play-again-btn"),
    next: document.getElementById("next-level-btn"),
    board: document.getElementById("leaderboard-list"),
    start: document.getElementById("start-btn"),
    mute: document.getElementById("mute-btn")
  };
  let last = {};

  function hud(s) {
    if (s.score !== last.score) el.score.textContent = "Score: " + s.score;
    if (s.coins !== last.coins) el.coins.textContent = "Coins: " + s.coins;
    if (s.lives !== last.lives) el.lives.textContent = "Lives: " + s.lives;
    if (s.level !== last.level) el.level.textContent = "Level: " + (s.level + 1);
    if (s.timeLeft !== last.timeLeft) el.timer.textContent = "Time: " + Math.ceil(s.timeLeft);
    last = { score: s.score, coins: s.coins, lives: s.lives, level: s.level, timeLeft: s.timeLeft };
  }

  function hideOverlay() { el.overlay.classList.add("hidden"); }

  function showStart() {
    el.overlay.classList.remove("hidden");
    el.title.textContent = "Mario Game";
    el.body.textContent = "Arrow keys or WASD to move, Up / W to jump. Reach the flag!";
    el.username.style.display = "none";
    el.save.style.display = "none";
    el.playAgain.style.display = "none";
    el.next.style.display = "none";
    el.board.style.display = "none";
    el.board.innerHTML = "";
  }

  function showGameOver(s) {
    el.overlay.classList.remove("hidden");
    el.title.textContent = "Game Over";
    el.body.textContent = "Final Score: " + s.score + "   Coins: " + s.coins;
    el.username.style.display = "inline-block";
    el.save.style.display = "inline-block";
    el.playAgain.style.display = "inline-block";
    el.next.style.display = "none";
    el.board.style.display = "block";
    el.board.innerHTML = "<li class=\"lb-title\">Leaderboard</li>";
  }

  function showLevelComplete(clearedNum, score) {
    el.overlay.classList.remove("hidden");
    el.title.textContent = "Level " + clearedNum + " Clear!";
    el.body.textContent = "Score: " + score + "   +500 bonus";
    el.username.style.display = "none";
    el.save.style.display = "none";
    el.playAgain.style.display = "none";
    el.next.style.display = "inline-block";
    el.board.style.display = "block";
    el.board.innerHTML = "<li class=\"lb-title\">Leaderboard</li>";
  }

  function showWin(s) {
    el.overlay.classList.remove("hidden");
    el.title.textContent = "You Win!";
    el.body.textContent = "You beat all 5 levels! Final Score: " + s.score;
    el.username.style.display = "inline-block";
    el.save.style.display = "inline-block";
    el.playAgain.style.display = "inline-block";
    el.next.style.display = "none";
    el.board.style.display = "block";
    el.board.innerHTML = "<li class=\"lb-title\">Leaderboard</li>";
  }

  function renderBoard(board) {
    el.board.innerHTML = "<li class=\"lb-title\">Leaderboard</li>";
    if (!board) return;
    const rows = Array.isArray(board) ? board : [board];
    rows.slice(0, 10).forEach(function (e, i) {
      const li = document.createElement("li");
      const name = e && typeof e.username === "string" ? e.username : "???";
      const score = e && e.final_score != null ? e.final_score : 0;
      li.textContent = (i + 1) + ". " + name + " - " + score;
      el.board.appendChild(li);
    });
  }

  return { el: el, hud: hud, hideOverlay: hideOverlay, showStart: showStart, showGameOver: showGameOver, showLevelComplete: showLevelComplete, showWin: showWin, renderBoard: renderBoard };
})();
