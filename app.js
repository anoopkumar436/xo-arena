(() => {
  "use strict";

  const STORAGE_KEY = "xo-arena-state-v1";
  const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const $ = (selector) => document.querySelector(selector);
  const cells = [...document.querySelectorAll("[data-cell]")];
  const scoreEls = {
    X: $("#score-x"),
    O: $("#score-o"),
    draw: $("#score-draw")
  };

  let board = Array(9).fill("");
  let currentPlayer = "X";
  let gameOver = false;
  let winningCells = [];
  let round = 1;
  let scores = { X: 0, O: 0, draw: 0 };
  let history = [];

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || typeof saved !== "object") return;
      if (saved.theme && ["black", "white", "grey"].includes(saved.theme)) {
        setTheme(saved.theme, false);
      }
      if (saved.scores && Number.isFinite(saved.scores.X) &&
          Number.isFinite(saved.scores.O) && Number.isFinite(saved.scores.draw)) {
        scores = saved.scores;
      }
      if (Array.isArray(saved.history)) history = saved.history.slice(0, 8);
      if (Number.isInteger(saved.round) && saved.round > 0) round = saved.round;
    } catch {
      // Ignore malformed or unavailable local storage; the game still works.
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: document.body.dataset.theme || "black",
        scores,
        history,
        round
      }));
    } catch {
      // Private browsing or storage restrictions should not block gameplay.
    }
  }

  function setTheme(theme, persist = true) {
    document.body.dataset.theme = theme;
    document.querySelectorAll("[data-theme]").forEach((button) => {
      const selected = button.dataset.theme === theme;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    if (persist) saveState();
  }

  function updateTurn() {
    const mark = $("#turn-mark");
    mark.textContent = currentPlayer;
    mark.className = `turn-mark ${currentPlayer === "X" ? "mark-x" : "mark-o"}`;
    $("#turn-title").textContent = `Player ${currentPlayer === "X" ? "1" : "2"}'s turn`;
    $("#turn-subtitle").textContent = "Make your move on the board";
  }

  function updateScores() {
    scoreEls.X.textContent = scores.X;
    scoreEls.O.textContent = scores.O;
    scoreEls.draw.textContent = scores.draw;
  }

  function renderBoard() {
    cells.forEach((cell, index) => {
      const value = board[index];
      cell.textContent = value;
      cell.classList.toggle("x", value === "X");
      cell.classList.toggle("o", value === "O");
      cell.classList.toggle("win", winningCells.includes(index));
      cell.disabled = gameOver || Boolean(value);
      const row = Math.floor(index / 3) + 1;
      const col = (index % 3) + 1;
      cell.setAttribute("aria-label", `Row ${row}, column ${col}, ${value || "empty"}`);
    });
    updateScores();
    $("#round-label").textContent = `ROUND ${String(round).padStart(2, "0")}`;
  }

  function addHistory(result) {
    const label = result === "draw" ? "Draw" : `Player ${result === "X" ? "1 (X)" : "2 (O)"} won`;
    history.unshift({ label, time: new Date().toLocaleString() });
    history = history.slice(0, 8);
    renderHistory();
    saveState();
  }

  function renderHistory() {
    const list = $("#history-list");
    list.replaceChildren();
    if (history.length === 0) {
      const empty = document.createElement("li");
      empty.className = "empty-history";
      empty.textContent = "Your completed matches will appear here.";
      list.append(empty);
      return;
    }
    history.forEach((item) => {
      const li = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = item.label;
      label.className = item.label === "Draw" ? "result-draw" : "result-win";
      const time = document.createElement("time");
      time.textContent = item.time;
      li.append(label, time);
      list.append(li);
    });
  }

  function finish(result, line = []) {
    gameOver = true;
    winningCells = line;
    if (result === "draw") {
      scores.draw += 1;
      $("#turn-title").textContent = "It's a draw!";
      $("#turn-subtitle").textContent = "A close match. Play another round.";
      $("#turn-mark").textContent = "＝";
      $("#turn-mark").className = "turn-mark";
      $("#game-note").textContent = "Nobody takes this round.";
    } else {
      scores[result] += 1;
      $("#turn-title").textContent = `Player ${result === "X" ? "1 (X)" : "2 (O)"} wins!`;
      $("#turn-subtitle").textContent = "Three in a row. Well played!";
      $("#turn-mark").textContent = "✓";
      $("#turn-mark").className = "turn-mark";
      $("#game-note").textContent = "Winner takes the round!";
    }
    addHistory(result);
    renderBoard();
    saveState();
  }

  function makeMove(index) {
    if (gameOver || board[index]) return;
    board[index] = currentPlayer;
    const winningLine = WIN_LINES.find((line) => line.every((cell) => board[cell] === currentPlayer));
    if (winningLine) {
      finish(currentPlayer, winningLine);
      return;
    }
    if (board.every(Boolean)) {
      finish("draw");
      return;
    }
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateTurn();
    renderBoard();
  }

  function newGame() {
    board = Array(9).fill("");
    currentPlayer = "X";
    gameOver = false;
    winningCells = [];
    round += 1;
    $("#game-note").textContent = "Player 1 is X · Player 2 is O";
    updateTurn();
    renderBoard();
    saveState();
  }

  function resetScore() {
    scores = { X: 0, O: 0, draw: 0 };
    history = [];
    round = 1;
    $("#game-note").textContent = "Scores and match history reset.";
    newGame();
    renderHistory();
    saveState();
  }

  cells.forEach((cell, index) => cell.addEventListener("click", () => makeMove(index)));
  $("#new-game").addEventListener("click", newGame);
  $("#reset-score").addEventListener("click", resetScore);
  $("#clear-history").addEventListener("click", () => {
    history = [];
    renderHistory();
    saveState();
  });
  document.querySelectorAll("[data-theme]").forEach((button) => {
    button.addEventListener("click", () => setTheme(button.dataset.theme));
  });

  $("#year").textContent = new Date().getFullYear();
  loadState();
  updateTurn();
  renderBoard();
  renderHistory();
})();
