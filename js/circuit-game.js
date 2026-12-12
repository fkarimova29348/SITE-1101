/*
 * Circuit Switchboard — Interactive Gamified Resume Engine
 * Pure vanilla JS using small, explainable graph-traversal functions:
 * Each tile defines N/E/S/W ports. Rotating shifts ports clockwise.
 * A breadth-first search (BFS) from the Power Source computes which stations are energized.
 */
(function initCircuitResume() {
  "use strict";

  var ROWS = 5;
  var COLS = 6;

  // Directions: 0 = North, 1 = East, 2 = South, 3 = West
  var DIRS = [
    { dr: -1, dc: 0, opposite: 2 },
    { dr: 0, dc: 1, opposite: 3 },
    { dr: 1, dc: 0, opposite: 0 },
    { dr: 0, dc: -1, opposite: 1 }
  ];

  // Base port templates at rotation 0
  var BASE_PORTS = {
    straight: [0, 2],
    elbow: [0, 1],
    tee: [0, 1, 3]
  };

  // Fallback station copy (also hydrated from data/profile.json when available)
  var DEFAULT_STATIONS = [
    {
      id: "origin",
      code: "N1",
      title: "Education & Foundations",
      subtitle: "Where the signal starts",
      period: "2026 – Present",
      summary:
        "Undergraduate Information Systems student building strong fundamentals in digital logic, structured problem solving, and version-controlled software development.",
      highlights: [
        "Coursework: SITE 1101 Principles of Information Systems",
        "Practicing clean repository organization and incremental Git commits",
        "Replace with exact university name, expected graduation year, and academic honors"
      ]
    },
    {
      id: "logic",
      code: "N2",
      title: "Technical Toolkit",
      subtitle: "Languages, logic, and workflows",
      period: "Core Skills",
      summary:
        "Comfortable moving from low-level truth tables to readable, semantic front-end code without relying on heavy frameworks.",
      highlights: [
        "Web: Semantic HTML5, responsive CSS Grid/Flexbox, modular vanilla JavaScript",
        "Systems: Boolean gates, breadboard wiring, sensor state machines",
        "Workflow: Git, GitHub Pages, static debugging, keyboard & accessibility testing"
      ]
    },
    {
      id: "outreach",
      code: "N3",
      title: "Hour of Code Outreach",
      subtitle: "Teaching & communication",
      period: "Project 02 · Community",
      summary:
        "Facilitated an introductory programming workshop for school students, breaking loops and conditionals into approachable pair exercises.",
      highlights: [
        "Co-designed a 60-minute unplugged-to-laptop lesson flow",
        "Supported beginners with debugging hints instead of giving away answers",
        "Strengthened public speaking and clear non-technical explanations"
      ]
    },
    {
      id: "robotics",
      code: "N4",
      title: "Hardware & Robotics Labs",
      subtitle: "Physical computing projects",
      period: "Projects 01 & 03",
      summary:
        "Built and verified breadboard logic circuits and an autonomous line-following robot with obstacle detection.",
      highlights: [
        "Verified AND, OR, NOT, and XOR behavior with switches and LEDs",
        "Calibrated light and distance sensors for varying classroom lighting",
        "Documented repeatable testing steps and wiring checklists for team use"
      ]
    },
    {
      id: "beacon",
      code: "N5",
      title: "Next Milestones",
      subtitle: "Where I am heading next",
      period: "2026 – 2027 Goals",
      summary:
        "Expanding from static web pages and introductory labs into data structures, small full-stack tools, and collaborative open-source coursework.",
      highlights: [
        "Build accessible student utility apps backed by clean JSON and APIs",
        "Deepen programming fluency in Python, JavaScript, and SQL",
        "Keep every project well-documented, tested, and easy to explain line by line"
      ]
    }
  ];

  // Blueprint defines every active cell on the 6x5 board
  var BLUEPRINT = {
    "2,0": { kind: "source", ports: [1], label: "PWR" },

    "0,0": { kind: "station", stationId: "origin", code: "N1", ports: [1] },
    "4,1": { kind: "station", stationId: "logic", code: "N2", ports: [0] },
    "0,5": { kind: "station", stationId: "outreach", code: "N3", ports: [3] },
    "4,5": { kind: "station", stationId: "robotics", code: "N4", ports: [3] },
    "2,5": { kind: "station", stationId: "beacon", code: "N5", ports: [3] },

    // Rotatable conduits with their verified solved rotation
    "2,1": { kind: "conduit", shape: "tee", solvedRot: 0, standardRot: 0, challengeRot: 1 },
    "1,1": { kind: "conduit", shape: "straight", solvedRot: 0, standardRot: 1, challengeRot: 1 },
    "0,1": { kind: "conduit", shape: "elbow", solvedRot: 2, standardRot: 2, challengeRot: 0 },

    "2,2": { kind: "conduit", shape: "tee", solvedRot: 2, standardRot: 1, challengeRot: 0 },
    "3,2": { kind: "conduit", shape: "elbow", solvedRot: 3, standardRot: 1, challengeRot: 2 },
    "3,1": { kind: "conduit", shape: "elbow", solvedRot: 1, standardRot: 0, challengeRot: 3 },

    "2,3": { kind: "conduit", shape: "tee", solvedRot: 0, standardRot: 2, challengeRot: 3 },
    "1,3": { kind: "conduit", shape: "elbow", solvedRot: 1, standardRot: 2, challengeRot: 0 },
    "1,4": { kind: "conduit", shape: "elbow", solvedRot: 3, standardRot: 1, challengeRot: 1 },
    "0,4": { kind: "conduit", shape: "elbow", solvedRot: 1, standardRot: 3, challengeRot: 2 },

    "2,4": { kind: "conduit", shape: "tee", solvedRot: 2, standardRot: 3, challengeRot: 1 },
    "3,4": { kind: "conduit", shape: "straight", solvedRot: 0, standardRot: 1, challengeRot: 1 },
    "4,4": { kind: "conduit", shape: "elbow", solvedRot: 0, standardRot: 2, challengeRot: 3 }
  };

  // Extra decoy conduits active only in Challenge mode
  var CHALLENGE_DECOYS = {
    "0,2": { kind: "conduit", shape: "elbow", solvedRot: 1, challengeRot: 2, decoy: true },
    "4,2": { kind: "conduit", shape: "straight", solvedRot: 1, challengeRot: 0, decoy: true }
  };

  var boardEl = document.querySelector("[data-circuit-board]");
  if (!boardEl) {
    return;
  }

  var poweredCountEl = document.querySelector("[data-powered-count]");
  var moveCountEl = document.querySelector("[data-move-count]");
  var liveRegionEl = document.querySelector("[data-game-live]");
  var stationTabsEl = document.querySelector("[data-station-tabs]");
  var dossierEl = document.querySelector("[data-dossier-card]");
  var completeBannerEl = document.querySelector("[data-complete-banner]");
  var modeBtn = document.querySelector("[data-mode-btn]");
  var hintBtn = document.querySelector("[data-hint-btn]");
  var solveBtn = document.querySelector("[data-solve-btn]");
  var resetBtn = document.querySelector("[data-reset-btn]");
  var toggleLinearBtn = document.querySelector("[data-toggle-linear]");
  var linearSectionEl = document.querySelector("[data-linear-resume]");

  var state = {
    mode: "standard",
    moves: 0,
    selectedStationId: "origin",
    hintKey: null,
    stations: DEFAULT_STATIONS.slice(),
    grid: [],
    poweredKeys: new Set(),
    previouslyPoweredStations: new Set()
  };

  function cellKey(r, c) {
    return r + "," + c;
  }

  function rotatePorts(basePorts, rotationSteps) {
    return basePorts
      .map(function shift(dir) {
        return (dir + rotationSteps) % 4;
      })
      .sort(function ascending(a, b) {
        return a - b;
      });
  }

  function getCellPorts(cell) {
    if (!cell || cell.kind === "empty") {
      return [];
    }
    if (cell.kind === "source" || cell.kind === "station") {
      return cell.ports;
    }
    return rotatePorts(BASE_PORTS[cell.shape], cell.rot);
  }

  function portsMatchTarget(cell) {
    if (!cell || cell.kind !== "conduit" || cell.decoy) {
      return true;
    }
    var current = getCellPorts(cell).join(",");
    var target = rotatePorts(BASE_PORTS[cell.shape], cell.solvedRot).join(",");
    return current === target;
  }

  function buildGrid(mode) {
    var grid = [];
    for (var r = 0; r < ROWS; r += 1) {
      var row = [];
      for (var c = 0; c < COLS; c += 1) {
        var key = cellKey(r, c);
        var spec = BLUEPRINT[key] || (mode === "challenge" ? CHALLENGE_DECOYS[key] : null);
        if (!spec) {
          row.push({ r: r, c: c, kind: "empty" });
        } else if (spec.kind === "conduit") {
          row.push({
            r: r,
            c: c,
            kind: "conduit",
            shape: spec.shape,
            solvedRot: spec.solvedRot,
            rot: mode === "challenge" ? spec.challengeRot : spec.standardRot,
            decoy: Boolean(spec.decoy)
          });
        } else {
          row.push({
            r: r,
            c: c,
            kind: spec.kind,
            stationId: spec.stationId || null,
            code: spec.code || spec.label,
            ports: spec.ports.slice()
          });
        }
      }
      grid.push(row);
    }
    return grid;
  }

  /* Breadth-first search from Power Source (2,0) across mutually connected ports */
  function tracePower(grid) {
    var visited = new Set();
    var queue = [[2, 0]];
    visited.add("2,0");

    while (queue.length > 0) {
      var current = queue.shift();
      var r = current[0];
      var c = current[1];
      var cell = grid[r][c];
      var ports = getCellPorts(cell);

      // Stations receive power and terminate the branch
      if (cell.kind === "station") {
        continue;
      }

      for (var i = 0; i < ports.length; i += 1) {
        var dirIndex = ports[i];
        var delta = DIRS[dirIndex];
        var nr = r + delta.dr;
        var nc = c + delta.dc;

        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
          continue;
        }

        var nextKey = cellKey(nr, nc);
        if (visited.has(nextKey)) {
          continue;
        }

        var neighbor = grid[nr][nc];
        var neighborPorts = getCellPorts(neighbor);
        if (neighborPorts.indexOf(delta.opposite) !== -1) {
          visited.add(nextKey);
          queue.push([nr, nc]);
        }
      }
    }

    return visited;
  }

  function getStationById(id) {
    for (var i = 0; i < state.stations.length; i += 1) {
      if (state.stations[i].id === id) {
        return state.stations[i];
      }
    }
    return state.stations[0];
  }

  function getPoweredStationIds() {
    var powered = new Set();
    for (var r = 0; r < ROWS; r += 1) {
      for (var c = 0; c < COLS; c += 1) {
        var cell = state.grid[r][c];
        if (cell.kind === "station" && state.poweredKeys.has(cellKey(r, c))) {
          powered.add(cell.stationId);
        }
      }
    }
    return powered;
  }

  function announce(message) {
    if (liveRegionEl) {
      liveRegionEl.textContent = message;
    }
  }

  function buildTileSvg(cell, isPowered) {
    var wireColor = isPowered ? "#6de0ce" : "#9b8cb8";
    var centerColor = isPowered ? "#fff5b8" : "#c5b6e0";

    if (cell.kind === "source") {
      return (
        '<svg class="circuit-cell__svg" viewBox="0 0 64 64" aria-hidden="true">' +
        '<line x1="34" y1="32" x2="64" y2="32" stroke="#ff9ecf" stroke-width="8" stroke-linecap="round" />' +
        '<rect x="10" y="14" width="32" height="36" rx="10" fill="#ff8ec7" stroke="#ffffff" stroke-width="2.5" />' +
        '<path d="M27 22 L20 34 H26 L24 43 L33 30 H27 Z" fill="#2b1d42" />' +
        "</svg>"
      );
    }

    if (cell.kind === "station") {
      var portDir = cell.ports[0];
      var portLine = "";
      if (portDir === 0) portLine = '<line x1="32" y1="0" x2="32" y2="18" stroke="' + wireColor + '" stroke-width="8" />';
      if (portDir === 1) portLine = '<line x1="46" y1="32" x2="64" y2="32" stroke="' + wireColor + '" stroke-width="8" />';
      if (portDir === 2) portLine = '<line x1="32" y1="46" x2="32" y2="64" stroke="' + wireColor + '" stroke-width="8" />';
      if (portDir === 3) portLine = '<line x1="0" y1="32" x2="18" y2="32" stroke="' + wireColor + '" stroke-width="8" />';

      var nodeFill = isPowered ? "#ffe57f" : "#5e4985";
      var ringStroke = isPowered ? "#ffffff" : "#b5a4d6";
      return (
        '<svg class="circuit-cell__svg" viewBox="0 0 64 64" aria-hidden="true">' +
        portLine +
        '<circle cx="32" cy="32" r="16" fill="' + nodeFill + '" stroke="' + ringStroke + '" stroke-width="3" />' +
        '<circle cx="32" cy="32" r="6" fill="' + (isPowered ? "#7f359e" : "#2f224a") + '" />' +
        "</svg>"
      );
    }

    var angle = cell.rot * 90;
    var pathMarkup = "";
    if (cell.shape === "straight") {
      pathMarkup = '<line x1="32" y1="0" x2="32" y2="64" stroke="' + wireColor + '" stroke-width="8" />';
    } else if (cell.shape === "elbow") {
      pathMarkup =
        '<path d="M32 0 V24 Q32 32 40 32 H64" fill="none" stroke="' +
        wireColor +
        '" stroke-width="8" stroke-linecap="round" />';
    } else if (cell.shape === "tee") {
      pathMarkup =
        '<line x1="0" y1="32" x2="64" y2="32" stroke="' +
        wireColor +
        '" stroke-width="8" />' +
        '<line x1="32" y1="0" x2="32" y2="32" stroke="' +
        wireColor +
        '" stroke-width="8" />';
    }

    return (
      '<svg class="circuit-cell__svg" viewBox="0 0 64 64" aria-hidden="true">' +
      '<g class="circuit-cell__rotor" style="transform: rotate(' +
      angle +
      'deg);">' +
      '<rect width="64" height="64" fill="none" />' +
      pathMarkup +
      '<circle cx="32" cy="32" r="5" fill="' +
      centerColor +
      '" />' +
      "</g>" +
      "</svg>"
    );
  }

  function describeCell(cell, isPowered) {
    var pos = "Row " + (cell.r + 1) + ", Column " + (cell.c + 1);
    if (cell.kind === "source") {
      return pos + ": Power Source (fixed, signal output East)";
    }
    if (cell.kind === "station") {
      var st = getStationById(cell.stationId);
      return (
        pos +
        ": Station " +
        cell.code +
        ", " +
        st.title +
        ", " +
        (isPowered ? "powered and unlocked" : "unpowered, route wire to unlock")
      );
    }
    return (
      pos +
      ": " +
      cell.shape +
      " wire, rotated " +
      cell.rot * 90 +
      " degrees, " +
      (isPowered ? "powered" : "unpowered") +
      ". Press Enter or Space to rotate."
    );
  }

  function renderBoard(focusKey) {
    boardEl.innerHTML = "";

    for (var r = 0; r < ROWS; r += 1) {
      for (var c = 0; c < COLS; c += 1) {
        var cell = state.grid[r][c];
        var key = cellKey(r, c);
        var isPowered = state.poweredKeys.has(key);

        if (cell.kind === "empty") {
          var spacer = document.createElement("div");
          spacer.className = "circuit-cell circuit-cell--empty";
          spacer.setAttribute("aria-hidden", "true");
          boardEl.appendChild(spacer);
          continue;
        }

        var btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.row = String(r);
        btn.dataset.col = String(c);
        btn.dataset.key = key;

        var classes = ["circuit-cell", "circuit-cell--" + cell.kind];
        if (isPowered) {
          classes.push("circuit-cell--powered");
        }
        if (cell.kind === "station" && cell.stationId === state.selectedStationId) {
          classes.push("circuit-cell--selected");
        }
        if (state.hintKey === key) {
          classes.push("circuit-cell--hint");
        }

        btn.className = classes.join(" ");
        btn.setAttribute("aria-label", describeCell(cell, isPowered));
        btn.innerHTML = buildTileSvg(cell, isPowered);

        if (cell.kind === "source" || cell.kind === "station") {
          var badge = document.createElement("span");
          badge.className = "circuit-cell__badge";
          badge.textContent = cell.code;
          btn.appendChild(badge);
        }

        btn.addEventListener("click", handleCellActivate);
        btn.addEventListener("keydown", handleCellKeydown);

        boardEl.appendChild(btn);

        if (focusKey && focusKey === key) {
          btn.focus();
        }
      }
    }
  }

  function renderDossier() {
    var poweredStations = getPoweredStationIds();
    var count = poweredStations.size;

    if (poweredCountEl) {
      poweredCountEl.textContent = count + " / " + state.stations.length + " Stations Powered";
    }
    if (moveCountEl) {
      moveCountEl.textContent = state.moves + (state.moves === 1 ? " Move" : " Moves");
    }

    if (stationTabsEl) {
      stationTabsEl.innerHTML = "";
      state.stations.forEach(function renderTab(station) {
        var isOn = poweredStations.has(station.id);
        var tab = document.createElement("button");
        tab.type = "button";
        tab.className = "station-pill" + (isOn ? " station-pill--powered" : "");
        tab.setAttribute("aria-pressed", String(station.id === state.selectedStationId));
        tab.textContent = station.code + (isOn ? " ✓" : " ·");
        tab.setAttribute(
          "aria-label",
          station.code + " " + station.title + (isOn ? " (unlocked)" : " (locked)")
        );
        tab.addEventListener("click", function selectStation() {
          state.selectedStationId = station.id;
          renderBoard();
          renderDossier();
        });
        stationTabsEl.appendChild(tab);
      });
    }

    var active = getStationById(state.selectedStationId);
    var unlocked = poweredStations.has(active.id);

    if (dossierEl) {
      dossierEl.innerHTML = "";

      var statusBadge = document.createElement("span");
      statusBadge.className =
        "dossier-card__status " +
        (unlocked ? "dossier-card__status--online" : "dossier-card__status--offline");
      statusBadge.textContent = unlocked
        ? active.code + " · SIGNAL ONLINE (" + active.period + ")"
        : active.code + " · AWAITING SIGNAL";

      var heading = document.createElement("h3");
      heading.textContent = active.title;

      var sub = document.createElement("p");
      sub.className = "muted";
      sub.textContent = active.subtitle;

      dossierEl.appendChild(statusBadge);
      dossierEl.appendChild(heading);
      dossierEl.appendChild(sub);

      if (unlocked) {
        var summary = document.createElement("p");
        summary.textContent = active.summary;
        dossierEl.appendChild(summary);

        var list = document.createElement("ul");
        active.highlights.forEach(function addHighlight(item) {
          var li = document.createElement("li");
          li.textContent = item;
          list.appendChild(li);
        });
        dossierEl.appendChild(list);
      } else {
        var lockedMsg = document.createElement("p");
        lockedMsg.textContent =
          "Connect a continuous conduit path from PWR to Station " +
          active.code +
          " on the board to power this section — or use \"Power All\" to inspect the entire resume right away.";
        dossierEl.appendChild(lockedMsg);
      }
    }

    if (completeBannerEl) {
      completeBannerEl.hidden = count < state.stations.length;
    }
  }

  function recompute(focusKey, announceText) {
    state.poweredKeys = tracePower(state.grid);
    var poweredStations = getPoweredStationIds();

    // Auto-select a newly powered station so the visitor sees their reward immediately
    var newlyUnlocked = null;
    poweredStations.forEach(function checkNew(id) {
      if (!state.previouslyPoweredStations.has(id)) {
        newlyUnlocked = id;
      }
    });

    if (newlyUnlocked) {
      state.selectedStationId = newlyUnlocked;
      var unlockedStation = getStationById(newlyUnlocked);
      announce(
        "Station " +
          unlockedStation.code +
          " powered! Unlocked " +
          unlockedStation.title +
          ". " +
          poweredStations.size +
          " of " +
          state.stations.length +
          " stations online."
      );
    } else if (announceText) {
      announce(announceText);
    }

    state.previouslyPoweredStations = poweredStations;
    renderBoard(focusKey);
    renderDossier();
  }

  function handleCellActivate(event) {
    var btn = event.currentTarget;
    var r = Number(btn.dataset.row);
    var c = Number(btn.dataset.col);
    var cell = state.grid[r][c];
    var key = cellKey(r, c);

    if (cell.kind === "station") {
      state.selectedStationId = cell.stationId;
      renderBoard(key);
      renderDossier();
      return;
    }

    if (cell.kind !== "conduit") {
      return;
    }

    cell.rot = (cell.rot + 1) % 4;
    state.moves += 1;
    if (state.hintKey === key && portsMatchTarget(cell)) {
      state.hintKey = null;
    }

    recompute(key, "Rotated " + cell.shape + " wire at row " + (r + 1) + ", column " + (c + 1) + ".");
  }

  /* Arrow keys & WASD move cleanly between interactive board tiles */
  function handleCellKeydown(event) {
    var key = event.key;
    var dr = 0;
    var dc = 0;

    if (key === "ArrowUp" || key === "w" || key === "W") dr = -1;
    else if (key === "ArrowDown" || key === "s" || key === "S") dr = 1;
    else if (key === "ArrowLeft" || key === "a" || key === "A") dc = -1;
    else if (key === "ArrowRight" || key === "d" || key === "D") dc = 1;
    else return;

    event.preventDefault();

    var startR = Number(event.currentTarget.dataset.row);
    var startC = Number(event.currentTarget.dataset.col);
    var r = startR + dr;
    var c = startC + dc;

    while (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
      if (state.grid[r][c].kind !== "empty") {
        var target = boardEl.querySelector('button[data-key="' + cellKey(r, c) + '"]');
        if (target) {
          target.focus();
        }
        return;
      }
      r += dr;
      c += dc;
    }
  }

  function findNextHint() {
    for (var r = 0; r < ROWS; r += 1) {
      for (var c = 0; c < COLS; c += 1) {
        var cell = state.grid[r][c];
        if (cell.kind === "conduit" && !cell.decoy && !portsMatchTarget(cell)) {
          return cellKey(r, c);
        }
      }
    }
    return null;
  }

  function resetBoard(mode) {
    state.mode = mode || state.mode;
    state.moves = 0;
    state.hintKey = null;
    state.grid = buildGrid(state.mode);
    state.previouslyPoweredStations = new Set();
    state.selectedStationId = "origin";

    if (modeBtn) {
      modeBtn.textContent =
        state.mode === "standard" ? "Switch to Challenge Board" : "Switch to Standard Board";
    }

    recompute(
      null,
      "Board reset in " + state.mode + " mode. Rotate wire tiles to route power from PWR to all five stations."
    );
  }

  function powerAllStations() {
    for (var r = 0; r < ROWS; r += 1) {
      for (var c = 0; c < COLS; c += 1) {
        var cell = state.grid[r][c];
        if (cell.kind === "conduit" && !cell.decoy) {
          cell.rot = cell.solvedRot;
        }
      }
    }
    state.hintKey = null;
    recompute(null, "Auto-routed all conduits. All five resume stations are now powered and unlocked.");
  }

  if (hintBtn) {
    hintBtn.addEventListener("click", function onHint() {
      var nextKey = findNextHint();
      state.hintKey = nextKey;
      if (nextKey) {
        var parts = nextKey.split(",");
        renderBoard(nextKey);
        announce(
          "Hint highlighted tile at row " +
            (Number(parts[0]) + 1) +
            ", column " +
            (Number(parts[1]) + 1) +
            "."
        );
      } else {
        renderBoard();
        announce("Every conduit is already aligned. All five resume stations are powered.");
      }
    });
  }

  if (solveBtn) {
    solveBtn.addEventListener("click", powerAllStations);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function onReset() {
      resetBoard(state.mode);
    });
  }

  if (modeBtn) {
    modeBtn.addEventListener("click", function onToggleMode() {
      var nextMode = state.mode === "standard" ? "challenge" : "standard";
      resetBoard(nextMode);
    });
  }

  if (toggleLinearBtn && linearSectionEl) {
    toggleLinearBtn.addEventListener("click", function onToggleLinear() {
      var isHidden = linearSectionEl.hidden;
      linearSectionEl.hidden = !isHidden;
      toggleLinearBtn.setAttribute("aria-expanded", String(isHidden));
      toggleLinearBtn.textContent = isHidden ? "Hide Full Linear Resume" : "Show Full Linear Resume";
    });
  }

  function renderLinearResume() {
    if (!linearSectionEl) {
      return;
    }
    var gridEl = linearSectionEl.querySelector(".linear-resume__grid");
    if (!gridEl) {
      return;
    }

    gridEl.innerHTML = "";
    state.stations.forEach(function addCard(station) {
      var article = document.createElement("article");
      article.className = "resume-card";

      var meta = document.createElement("div");
      meta.className = "resume-card__meta";
      meta.textContent = station.code + " · " + station.period;

      var title = document.createElement("h3");
      title.textContent = station.title;

      var summary = document.createElement("p");
      summary.textContent = station.summary;

      var list = document.createElement("ul");
      station.highlights.forEach(function addBullet(text) {
        var li = document.createElement("li");
        li.textContent = text;
        list.appendChild(li);
      });

      article.appendChild(meta);
      article.appendChild(title);
      article.appendChild(summary);
      article.appendChild(list);
      gridEl.appendChild(article);
    });
  }

  function applyStationsFromProfile(data) {
    if (!data || !Array.isArray(data.resumeStations) || data.resumeStations.length === 0) {
      return;
    }
    state.stations = data.resumeStations;
    renderDossier();
    renderLinearResume();
  }

  document.addEventListener("profile:loaded", function onProfileLoaded(event) {
    applyStationsFromProfile(event.detail);
  });

  if (window.ProfileDataPromise && typeof window.ProfileDataPromise.then === "function") {
    window.ProfileDataPromise.then(applyStationsFromProfile);
  }

  resetBoard("standard");
})();
