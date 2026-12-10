const Input = (function () {
  const down = {};
  const MAP = {
    left: ["ArrowLeft", "a", "A"],
    right: ["ArrowRight", "d", "D"],
    jump: ["ArrowUp", "w", "W", " "],
  };
  const GAME_KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "];

  function setKey(k, v) { down[k] = v; }

  window.addEventListener("keydown", function (e) {
    if (GAME_KEYS.indexOf(e.key) !== -1) e.preventDefault();
    setKey(e.key, true);
  });
  window.addEventListener("keyup", function (e) { setKey(e.key, false); });
  window.addEventListener("blur", function () { for (const k in down) down[k] = false; });

  function isDown(action) { return (MAP[action] || []).some(function (k) { return down[k]; }); }
  function press(action) { (MAP[action] || []).forEach(function (k) { down[k] = true; }); }
  function release(action) { (MAP[action] || []).forEach(function (k) { down[k] = false; }); }

  return { isDown: isDown, press: press, release: release };
})();
