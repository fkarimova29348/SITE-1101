/*
 * Games page script: Pony Memory Match & Star Catcher
 * Pure vanilla JavaScript with full keyboard, touch, mouse, and reduced-motion support.
 */
(function initGamesPage() {
  "use strict";

  var prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     GAME 1: PONY MEMORY MATCH
     ========================================================= */
  (function initMemoryMatch() {
    var gridEl = document.querySelector("[data-memory-grid]");
    if (!gridEl) {
      return;
    }

    var movesEl = document.querySelector("[data-memory-moves]");
    var pairsEl = document.querySelector("[data-memory-pairs]");
    var statusEl = document.querySelector("[data-memory-status]");
    var restartBtn = document.querySelector("[data-memory-restart]");

    var PONIES = [
      { id: "cloud", name: "Cloudberry", src: "assets/images/pony-cloud.svg" },
      { id: "star", name: "Starlight", src: "assets/images/pony-star.svg" },
      { id: "sky", name: "Skyhop", src: "assets/images/pony-sky.svg" },
      { id: "sunny", name: "Sunbeam", src: "assets/images/pony-sunny.svg" },
      { id: "mint", name: "Minty", src: "assets/images/pony-mint.svg" },
      { id: "peach", name: "Peachy", src: "assets/images/pony-peach.svg" }
    ];

    var deck = [];
    var flippedIndices = [];
    var matchedCount = 0;
    var moves = 0;
    var isLocked = false;
    var flipTimer = null;

    function shuffle(items) {
      var arr = items.slice();
      for (var i = arr.length - 1; i > 0; i -= 1) {
        var j = Math.floor(Math.random() * (i + 1));
        var temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
      }
      return arr;
    }

    function getColumnsCount() {
      return window.innerWidth <= 640 ? 3 : 4;
    }

    function updateHud() {
      if (movesEl) {
        movesEl.textContent = "Moves: " + moves;
      }
      if (pairsEl) {
        pairsEl.textContent = "Matched: " + matchedCount + " / " + PONIES.length;
      }
    }

    function setStatus(message, isWin) {
      if (!statusEl) {
        return;
      }
      statusEl.textContent = message;
      statusEl.classList.toggle("game-status-banner--win", Boolean(isWin));
    }

    function cardAriaLabel(card, index) {
      var num = index + 1;
      if (card.matched) {
        return "Card " + num + ": " + card.name + " pony, matched";
      }
      if (card.flipped) {
        return "Card " + num + ": " + card.name + " pony, face up";
      }
      return "Card " + num + ", face down. Press Enter or Space to flip.";
    }

    function updateCardElement(btn, card, index) {
      btn.classList.toggle("is-flipped", card.flipped);
      btn.classList.toggle("is-matched", card.matched);
      btn.setAttribute("aria-pressed", String(card.flipped || card.matched));
      btn.setAttribute("aria-label", cardAriaLabel(card, index));
      btn.disabled = card.matched;
    }

    function handleCardKeydown(event) {
      var key = event.key;
      var cols = getColumnsCount();
      var index = Number(event.currentTarget.dataset.index);
      var nextIndex = null;

      if (key === "ArrowRight" || key === "d" || key === "D") {
        nextIndex = (index + 1) % deck.length;
      } else if (key === "ArrowLeft" || key === "a" || key === "A") {
        nextIndex = (index - 1 + deck.length) % deck.length;
      } else if (key === "ArrowDown" || key === "s" || key === "S") {
        nextIndex = (index + cols) % deck.length;
      } else if (key === "ArrowUp" || key === "w" || key === "W") {
        nextIndex = (index - cols + deck.length) % deck.length;
      } else {
        return;
      }

      event.preventDefault();
      var targetBtn = gridEl.querySelector('button[data-index="' + nextIndex + '"]');
      if (targetBtn) {
        targetBtn.focus();
      }
    }

    function handleCardFlip(event) {
      if (isLocked) {
        return;
      }

      var btn = event.currentTarget;
      var index = Number(btn.dataset.index);
      var card = deck[index];

      if (!card || card.flipped || card.matched) {
        return;
      }

      card.flipped = true;
      flippedIndices.push(index);
      updateCardElement(btn, card, index);

      if (flippedIndices.length === 1) {
        setStatus("Revealed " + card.name + "! Pick a second card to look for a match.", false);
        return;
      }

      moves += 1;
      var firstIndex = flippedIndices[0];
      var secondIndex = flippedIndices[1];
      var firstCard = deck[firstIndex];
      var secondCard = deck[secondIndex];

      if (firstCard.id === secondCard.id) {
        firstCard.matched = true;
        secondCard.matched = true;
        matchedCount += 1;
        flippedIndices = [];

        var firstBtn = gridEl.querySelector('button[data-index="' + firstIndex + '"]');
        var secondBtn = gridEl.querySelector('button[data-index="' + secondIndex + '"]');
        if (firstBtn) updateCardElement(firstBtn, firstCard, firstIndex);
        if (secondBtn) updateCardElement(secondBtn, secondCard, secondIndex);

        updateHud();

        if (matchedCount === PONIES.length) {
          setStatus(
            "Yay! You matched all 6 rainbow ponies in " + moves + " moves! Press Restart to play again.",
            true
          );
        } else {
          setStatus("Sweet match! You found both " + firstCard.name + " ponies!", false);
        }
      } else {
        isLocked = true;
        updateHud();
        setStatus(firstCard.name + " and " + secondCard.name + " don't match yet — try again!", false);

        var delay = prefersReducedMotion ? 550 : 750;
        flipTimer = window.setTimeout(function resetPair() {
          firstCard.flipped = false;
          secondCard.flipped = false;
          var btnA = gridEl.querySelector('button[data-index="' + firstIndex + '"]');
          var btnB = gridEl.querySelector('button[data-index="' + secondIndex + '"]');
          if (btnA) updateCardElement(btnA, firstCard, firstIndex);
          if (btnB) updateCardElement(btnB, secondCard, secondIndex);
          flippedIndices = [];
          isLocked = false;
        }, delay);
      }
    }

    function renderDeck() {
      gridEl.innerHTML = "";
      deck.forEach(function buildCard(card, index) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "memory-card";
        btn.dataset.index = String(index);

        var back = document.createElement("span");
        back.className = "memory-card__back";
        back.setAttribute("aria-hidden", "true");
        back.innerHTML = '<span class="memory-card__star">★</span>';

        var face = document.createElement("span");
        face.className = "memory-card__face";
        face.setAttribute("aria-hidden", "true");

        var img = document.createElement("img");
        img.src = card.src;
        img.alt = "";
        img.width = 240;
        img.height = 240;

        var label = document.createElement("span");
        label.className = "memory-card__name";
        label.textContent = card.name;

        face.appendChild(img);
        face.appendChild(label);

        btn.appendChild(back);
        btn.appendChild(face);

        updateCardElement(btn, card, index);
        btn.addEventListener("click", handleCardFlip);
        btn.addEventListener("keydown", handleCardKeydown);

        gridEl.appendChild(btn);
      });
    }

    function restartMemoryGame() {
      if (flipTimer) {
        window.clearTimeout(flipTimer);
        flipTimer = null;
      }

      var doubled = PONIES.concat(PONIES).map(function clonePony(pony) {
        return {
          id: pony.id,
          name: pony.name,
          src: pony.src,
          flipped: false,
          matched: false
        };
      });

      deck = shuffle(doubled);
      flippedIndices = [];
      matchedCount = 0;
      moves = 0;
      isLocked = false;

      updateHud();
      renderDeck();
      setStatus("New deck shuffled! Pick any two cards to start matching.", false);
    }

    if (restartBtn) {
      restartBtn.addEventListener("click", restartMemoryGame);
    }

    restartMemoryGame();
  })();

  /* =========================================================
     GAME 2: STAR CATCHER
     ========================================================= */
  (function initStarCatcher() {
    var stageEl = document.querySelector("[data-catcher-stage]");
    if (!stageEl) {
      return;
    }

    var starsLayerEl = document.querySelector("[data-catcher-stars]");
    var ponyEl = document.querySelector("[data-catcher-pony]");
    var overlayEl = document.querySelector("[data-catcher-overlay]");
    var overlayTitleEl = document.querySelector("[data-catcher-overlay-title]");
    var overlayTextEl = document.querySelector("[data-catcher-overlay-text]");
    var scoreEl = document.querySelector("[data-catcher-score]");
    var bestEl = document.querySelector("[data-catcher-best]");
    var statusEl = document.querySelector("[data-catcher-status]");
    var startBtn = document.querySelector("[data-catcher-start]");
    var pauseBtn = document.querySelector("[data-catcher-pause]");
    var restartBtn = document.querySelector("[data-catcher-restart]");
    var leftBtn = document.querySelector("[data-catcher-left]");
    var rightBtn = document.querySelector("[data-catcher-right]");

    var state = {
      status: "idle", // "idle" | "running" | "paused"
      score: 0,
      best: 0,
      ponyX: 50, // percentage 10..90
      moveLeft: false,
      moveRight: false,
      stars: [],
      spawnTimer: 0,
      lastFrameTime: 0,
      rafId: null,
      pointerDragging: false
    };

    try {
      var savedBest = Number(window.localStorage.getItem("fatima_star_catcher_best"));
      if (savedBest > 0) {
        state.best = savedBest;
      }
    } catch (e) {
      // Ignore storage access errors in private browsing or file:// mode
    }

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    var nextStarId = 1;

    function createStarMarkup(isRainbow) {
      if (isRainbow) {
        var gradId = "rbStar-" + nextStarId;
        nextStarId += 1;
        return (
          '<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">' +
          '<defs><linearGradient id="' +
          gradId +
          '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#ff8ec7"/>' +
          '<stop offset="50%" stop-color="#ffe57f"/>' +
          '<stop offset="100%" stop-color="#84d2ff"/>' +
          "</linearGradient></defs>" +
          '<path d="M20 3 L24.8 14 L37 15.2 L27.8 23.2 L30.6 35.2 L20 28.8 L9.4 35.2 L12.2 23.2 L3 15.2 L15.2 14 Z" fill="url(#' +
          gradId +
          ')" stroke="#5b3f75" stroke-width="2" stroke-linejoin="round"/>' +
          "</svg>"
        );
      }

      return (
        '<svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">' +
        '<path d="M20 4 L24.5 14.2 L35.6 15.3 L27.2 22.8 L29.8 34 L20 28.1 L10.2 34 L12.8 22.8 L4.4 15.3 L15.5 14.2 Z" fill="#ffe066" stroke="#6c4b8f" stroke-width="2" stroke-linejoin="round"/>' +
        "</svg>"
      );
    }

    function updateHud() {
      if (scoreEl) {
        scoreEl.textContent = "Score: " + state.score;
      }
      if (bestEl) {
        bestEl.textContent = "Best: " + state.best;
      }
      if (startBtn) {
        startBtn.disabled = state.status === "running";
        startBtn.textContent = state.status === "paused" ? "Resume" : "Start";
      }
      if (pauseBtn) {
        pauseBtn.disabled = state.status === "idle";
        pauseBtn.textContent = state.status === "paused" ? "Resume" : "Pause";
      }
    }

    function setStatus(text) {
      if (statusEl) {
        statusEl.textContent = text;
      }
    }

    function updateOverlay(show, title, text) {
      if (!overlayEl) {
        return;
      }
      overlayEl.hidden = !show;
      if (overlayTitleEl && title) {
        overlayTitleEl.textContent = title;
      }
      if (overlayTextEl && text) {
        overlayTextEl.textContent = text;
      }
    }

    function renderPony() {
      if (ponyEl) {
        ponyEl.style.left = state.ponyX + "%";
      }
    }

    function clearStars() {
      state.stars.forEach(function removeEl(star) {
        if (star.el && star.el.parentNode) {
          star.el.parentNode.removeChild(star.el);
        }
      });
      state.stars = [];
    }

    function spawnStar() {
      if (!starsLayerEl) {
        return;
      }

      var isRainbow = Math.random() < 0.2;
      var el = document.createElement("div");
      el.className = "falling-star";
      el.innerHTML = createStarMarkup(isRainbow);

      var baseSpeed = prefersReducedMotion ? 22 : 28;
      var star = {
        x: 10 + Math.random() * 80, // percentage
        y: -6, // percentage
        speed: baseSpeed + Math.random() * 14 + Math.min(state.score * 0.35, 18),
        points: isRainbow ? 3 : 1,
        isRainbow: isRainbow,
        angle: 0,
        spin: prefersReducedMotion ? 0 : (Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 50),
        el: el
      };

      el.style.left = star.x + "%";
      el.style.top = star.y + "%";
      starsLayerEl.appendChild(el);
      state.stars.push(star);
    }

    function stepFrame(timestamp) {
      if (state.status !== "running") {
        return;
      }

      if (!state.lastFrameTime) {
        state.lastFrameTime = timestamp;
      }

      var dt = Math.min((timestamp - state.lastFrameTime) / 1000, 0.05);
      state.lastFrameTime = timestamp;

      // Move pony from keyboard or touch pad buttons
      var moveSpeed = 68; // percentage per second
      if (state.moveLeft && !state.moveRight) {
        state.ponyX = clamp(state.ponyX - moveSpeed * dt, 10, 90);
        renderPony();
      } else if (state.moveRight && !state.moveLeft) {
        state.ponyX = clamp(state.ponyX + moveSpeed * dt, 10, 90);
        renderPony();
      }

      // Spawn new falling stars
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        spawnStar();
        var interval = Math.max(0.45, 0.95 - state.score * 0.01);
        state.spawnTimer = prefersReducedMotion ? Math.max(interval, 0.72) : interval;
      }

      // Update falling stars and detect catches
      var remaining = [];
      for (var i = 0; i < state.stars.length; i += 1) {
        var star = state.stars[i];
        star.y += star.speed * dt;
        star.angle = (star.angle + star.spin * dt) % 360;

        // Catch zone near the pony's basket
        var caught = star.y >= 72 && star.y <= 90 && Math.abs(star.x - state.ponyX) <= 13;

        if (caught) {
          state.score += star.points;
          if (state.score > state.best) {
            state.best = state.score;
            try {
              window.localStorage.setItem("fatima_star_catcher_best", String(state.best));
            } catch (e) {
              // Ignore storage errors
            }
          }
          if (star.el.parentNode) {
            star.el.parentNode.removeChild(star.el);
          }
          updateHud();
          setStatus(
            star.isRainbow
              ? "Rainbow star caught! +3 points! Score: " + state.score
              : "Star caught! Score: " + state.score
          );
          continue;
        }

        if (star.y > 104) {
          if (star.el.parentNode) {
            star.el.parentNode.removeChild(star.el);
          }
          continue;
        }

        star.el.style.left = star.x + "%";
        star.el.style.top = star.y + "%";
        if (!prefersReducedMotion) {
          star.el.style.transform = "translate(-50%, -50%) rotate(" + Math.round(star.angle) + "deg)";
        }
        remaining.push(star);
      }

      state.stars = remaining;
      state.rafId = window.requestAnimationFrame(stepFrame);
    }

    function startGame() {
      if (state.status === "running") {
        return;
      }
      state.status = "running";
      state.lastFrameTime = 0;
      if (state.stars.length === 0) {
        state.spawnTimer = 0.2;
      }
      updateOverlay(false);
      updateHud();
      setStatus("Catch the falling stars! Use Arrow keys, A/D, or touch to move.");
      state.rafId = window.requestAnimationFrame(stepFrame);
    }

    function pauseGame() {
      if (state.status === "running") {
        state.status = "paused";
        state.moveLeft = false;
        state.moveRight = false;
        if (state.rafId) {
          window.cancelAnimationFrame(state.rafId);
          state.rafId = null;
        }
        updateOverlay(true, "Game Paused ☁", "Take a breather! Press Resume or Start whenever you are ready.");
        updateHud();
        setStatus("Star Catcher paused. Score: " + state.score + ".");
      } else if (state.status === "paused") {
        startGame();
      }
    }

    function restartGame() {
      if (state.rafId) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      clearStars();
      state.score = 0;
      state.ponyX = 50;
      state.moveLeft = false;
      state.moveRight = false;
      state.spawnTimer = 0.2;
      state.lastFrameTime = 0;
      state.status = "idle";
      renderPony();
      startGame();
      setStatus("Star Catcher restarted! Score reset to 0.");
    }

    function movePonyToClientX(clientX) {
      var rect = stageEl.getBoundingClientRect();
      if (!rect.width) {
        return;
      }
      var pct = ((clientX - rect.left) / rect.width) * 100;
      state.ponyX = clamp(pct, 10, 90);
      renderPony();
    }

    // Pointer & touch drag directly on the sky stage
    stageEl.addEventListener("pointerdown", function onPointerDown(event) {
      stageEl.focus();
      state.pointerDragging = true;
      if (typeof stageEl.setPointerCapture === "function") {
        try {
          stageEl.setPointerCapture(event.pointerId);
        } catch (e) {
          // Ignore if capture is unsupported
        }
      }
      movePonyToClientX(event.clientX);
    });

    stageEl.addEventListener("pointermove", function onPointerMove(event) {
      if (!state.pointerDragging) {
        return;
      }
      movePonyToClientX(event.clientX);
    });

    function stopDragging() {
      state.pointerDragging = false;
    }

    stageEl.addEventListener("pointerup", stopDragging);
    stageEl.addEventListener("pointercancel", stopDragging);

    // Keyboard controls
    document.addEventListener("keydown", function onKeyDown(event) {
      var key = event.key;
      var activeEl = document.activeElement;
      var inMemorySection =
        activeEl && activeEl.closest && activeEl.closest("#memory-game");
      if (inMemorySection) {
        return;
      }

      var inCatcherSection =
        activeEl && activeEl.closest && activeEl.closest("#star-catcher-game");

      if (state.status !== "running" && state.status !== "paused" && !inCatcherSection) {
        return;
      }

      if (key === "ArrowLeft" || key === "a" || key === "A") {
        if (state.status === "running" || inCatcherSection) {
          event.preventDefault();
          state.moveLeft = true;
        }
      } else if (key === "ArrowRight" || key === "d" || key === "D") {
        if (state.status === "running" || inCatcherSection) {
          event.preventDefault();
          state.moveRight = true;
        }
      } else if ((key === "p" || key === "P") && (state.status === "running" || state.status === "paused")) {
        event.preventDefault();
        pauseGame();
      }
    });

    document.addEventListener("keyup", function onKeyUp(event) {
      var key = event.key;
      if (key === "ArrowLeft" || key === "a" || key === "A") {
        state.moveLeft = false;
      } else if (key === "ArrowRight" || key === "d" || key === "D") {
        state.moveRight = false;
      }
    });

    // Touch & click pad buttons (hold or tap)
    function bindPadButton(btn, direction) {
      if (!btn) {
        return;
      }

      function pressStart(event) {
        event.preventDefault();
        if (direction === "left") {
          state.moveLeft = true;
          state.ponyX = clamp(state.ponyX - 4, 10, 90);
        } else {
          state.moveRight = true;
          state.ponyX = clamp(state.ponyX + 4, 10, 90);
        }
        btn.classList.add("is-active");
        renderPony();
      }

      function pressEnd() {
        if (direction === "left") {
          state.moveLeft = false;
        } else {
          state.moveRight = false;
        }
        btn.classList.remove("is-active");
      }

      btn.addEventListener("pointerdown", pressStart);
      btn.addEventListener("pointerup", pressEnd);
      btn.addEventListener("pointerleave", pressEnd);
      btn.addEventListener("pointercancel", pressEnd);

      btn.addEventListener("keydown", function onPadKey(event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          state.ponyX = clamp(state.ponyX + (direction === "left" ? -8 : 8), 10, 90);
          renderPony();
        }
      });
    }

    bindPadButton(leftBtn, "left");
    bindPadButton(rightBtn, "right");

    if (startBtn) {
      startBtn.addEventListener("click", startGame);
    }
    if (pauseBtn) {
      pauseBtn.addEventListener("click", pauseGame);
    }
    if (restartBtn) {
      restartBtn.addEventListener("click", restartGame);
    }

    renderPony();
    updateHud();
  })();
})();
