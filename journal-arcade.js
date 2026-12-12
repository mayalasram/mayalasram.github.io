(function () {
  const canvas = document.getElementById("journal-arcade");
  const stage = document.getElementById("arcade-stage");
  const playBtn = document.getElementById("arcade-play");
  const restartBtn = document.getElementById("arcade-restart");
  const dialog = document.getElementById("arcade-dialog");
  const hint = document.getElementById("arcade-hint");
  const pad = document.getElementById("arcade-pad");
  if (!canvas || !stage || !playBtn) return;

  const ctx2d = canvas.getContext("2d");
  const DIRS = [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: 0 },
    { x: 0, y: -1 }
  ];
  const KEY_DIR = {
    ArrowRight: 0, d: 0, D: 0,
    ArrowDown: 1, s: 1, S: 1,
    ArrowLeft: 2, a: 2, A: 2,
    ArrowUp: 3, w: 3, W: 3
  };

  const PAL = {
    g: "#3dcc45",
    G: "#8ef56a",
    d: "#178a30",
    r: "#e02323",
    w: "#f6f3ec",
    e: "#1c1b19",
    b: "#f3d7a4",
    s: "#1a242c",
    k: "#102018"
  };

  const DINO_RIGHT = [
    ".....ggg......",
    "....gGGGg.....",
    "...grrGGGg....",
    "..gGGGGgww....",
    ".gGGGGGGgwe...",
    ".gGGGGGGGgg...",
    "..gGGbbgggg...",
    "...gGGGgg.....",
    "....gg.gg.....",
    "....kk.kk.....",
    "...sssssss...."
  ];

  const DINO_FRONT = [
    "..rr....rr....",
    ".rgggggggr....",
    ".gGGGGGGGGg...",
    ".gGGwGGwGGGg..",
    ".gGGeGGeGGGg..",
    "..gGGGGGGGg...",
    "..gGGbbGGGg...",
    "...gGGGGGg....",
    "...kk..kk.....",
    "..ssssssss...."
  ];

  const ENEMY_COLORS = ["#b5473a", "#3d5c7a", "#c47a2c"];

  let cols = 21;
  let rows = 19;
  let tile = 26;
  let grid = [];
  let pellets = new Set();
  let player = null;
  let enemies = [];
  let state = "idle";
  let raf = 0;
  let last = 0;
  let enemySpeed = 3.7;
  let heldDirs = [];

  let audioCtx = null;
  let bus = null;
  let musicOn = false;
  let musicTimer = 0;
  let musicStep = 0;
  const liveNotes = new Set();
  let lastBlip = 0;

  const MELODY = [220, 262, 294, 330, 392, 330, 294, 262];
  const BASS = [110, 98, 110, 82];

  function publish() {
    stage.dataset.state = state;
    stage.dataset.audio = musicOn ? "on" : "off";
    stage.dataset.cols = String(cols);
    stage.dataset.rows = String(rows);
    if (player) {
      stage.dataset.cell = Math.floor(player.x / tile) + "," + Math.floor(player.y / tile);
    }
  }

  function ensureAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!audioCtx) {
      audioCtx = new AC();
      bus = audioCtx.createGain();
      bus.gain.value = 0;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1500;
      bus.connect(filter);
      filter.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return true;
  }

  function tone(freq, dur, type, vol) {
    if (!audioCtx || !bus) return;
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
    liveNotes.add(osc);
    osc.onended = function () { liveNotes.delete(osc); };
  }

  function musicTick() {
    if (!musicOn) return;
    tone(MELODY[musicStep % MELODY.length], 0.24, "triangle", 0.42);
    if (musicStep % 2 === 0) tone(BASS[(musicStep / 2) % BASS.length], 0.3, "square", 0.1);
    musicStep += 1;
    musicTimer = window.setTimeout(musicTick, 340);
  }

  function startMusic() {
    if (!ensureAudio()) return;
    stopAudio();
    musicOn = true;
    musicStep = 0;
    bus.gain.cancelScheduledValues(audioCtx.currentTime);
    bus.gain.setValueAtTime(0.2, audioCtx.currentTime);
    musicTick();
    publish();
  }

  function stopAudio() {
    musicOn = false;
    window.clearTimeout(musicTimer);
    if (bus && audioCtx) {
      bus.gain.cancelScheduledValues(audioCtx.currentTime);
      bus.gain.setValueAtTime(0, audioCtx.currentTime);
    }
    liveNotes.forEach(function (osc) {
      try { osc.stop(); } catch (err) { /* already stopped */ }
    });
    liveNotes.clear();
    publish();
  }

  function blip() {
    if (!musicOn) return;
    const now = performance.now();
    if (now - lastBlip < 50) return;
    lastBlip = now;
    tone(760, 0.04, "square", 0.14);
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function buildMaze(nextCols, nextRows) {
    const cells = Array.from({ length: nextRows }, function () {
      return Array(nextCols).fill(1);
    });
    function carve(x, y) {
      cells[y][x] = 0;
      const dirs = shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]]);
      dirs.forEach(function (dir) {
        const nx = x + dir[0];
        const ny = y + dir[1];
        if (ny > 0 && ny < nextRows - 1 && nx > 0 && nx < nextCols - 1 && cells[ny][nx] === 1) {
          cells[y + dir[1] / 2][x + dir[0] / 2] = 0;
          carve(nx, ny);
        }
      });
    }
    carve(1, 1);
    const punches = Math.floor(nextCols * nextRows * 0.06);
    for (let n = 0; n < punches; n += 1) {
      const x = 1 + Math.floor(Math.random() * (nextCols - 2));
      const y = 1 + Math.floor(Math.random() * (nextRows - 2));
      const horizontal = cells[y][x - 1] === 0 && cells[y][x + 1] === 0;
      const vertical = cells[y - 1][x] === 0 && cells[y + 1][x] === 0;
      if (horizontal || vertical) cells[y][x] = 0;
    }
    return cells;
  }

  function openCells() {
    const list = [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (grid[r][c] === 0) list.push({ c: c, r: r });
      }
    }
    return list;
  }

  function cellCenter(cell) {
    return { x: (cell.c + 0.5) * tile, y: (cell.r + 0.5) * tile };
  }

  function blocked(x, y) {
    const pad = tile * 0.3;
    const probes = [[x - pad, y], [x + pad, y], [x, y - pad], [x, y + pad]];
    for (let i = 0; i < probes.length; i += 1) {
      const c = Math.floor(probes[i][0] / tile);
      const r = Math.floor(probes[i][1] / tile);
      if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== 0) return true;
    }
    return false;
  }

  function refillPellets() {
    pellets = new Set();
    openCells().forEach(function (cell) {
      const occupied = (player && cell.c === Math.floor(player.x / tile) && cell.r === Math.floor(player.y / tile))
        || enemies.some(function (enemy) {
          return cell.c === Math.floor(enemy.x / tile) && cell.r === Math.floor(enemy.y / tile);
        });
      if (!occupied) pellets.add(cell.c + "," + cell.r);
    });
  }

  function placeActors() {
    const open = openCells();
    const start = open[0];
    const origin = cellCenter(start);
    player = { x: origin.x, y: origin.y, dir: null, nextDir: null };
    const far = open.filter(function (cell) {
      return Math.abs(cell.c - start.c) + Math.abs(cell.r - start.r) > 7;
    });
    const pool = far.length >= 3 ? far : open.slice(1);
    const count = cols < 20 ? 2 : 3;
    enemies = [];
    for (let i = 0; i < count; i += 1) {
      const cell = pool[Math.floor((i + 0.5) * pool.length / count)] || pool[i % pool.length];
      const pos = cellCenter(cell);
      const dir = firstOpenDir(pos.x, pos.y);
      enemies.push({
        x: pos.x,
        y: pos.y,
        dir: dir,
        nextDir: dir,
        cell: cell.c + "," + cell.r,
        color: ENEMY_COLORS[i % ENEMY_COLORS.length]
      });
    }
    enemySpeed = 3.7;
    refillPellets();
  }

  function fitBoard() {
    const width = stage.clientWidth || 640;
    cols = width < 560 ? 15 : 21;
    rows = width < 560 ? 15 : 15;
    tile = Math.max(16, Math.floor(width / cols));
    canvas.width = cols * tile;
    canvas.height = rows * tile;
  }

  function newRound() {
    fitBoard();
    grid = buildMaze(cols, rows);
    placeActors();
    heldDirs = [];
  }

  function spriteScale() {
    if (tile >= 36) return 3;
    if (tile >= 22) return 2;
    return 1;
  }

  function drawSprite(rowsSprite, x, y, flip) {
    const scale = spriteScale();
    const h = rowsSprite.length;
    const w = rowsSprite[0].length;
    const left = Math.round(x - (w * scale) / 2);
    const top = Math.round(y - (h * scale) / 2);
    for (let r = 0; r < h; r += 1) {
      for (let c = 0; c < w; c += 1) {
        const ch = rowsSprite[r][flip ? w - 1 - c : c];
        if (!PAL[ch]) continue;
        ctx2d.fillStyle = PAL[ch];
        ctx2d.fillRect(left + c * scale, top + r * scale, scale, scale);
      }
    }
  }

  function drawEnemy(enemy) {
    const scale = spriteScale();
    const s = 7 * scale;
    const left = Math.round(enemy.x - s / 2);
    const top = Math.round(enemy.y - s / 2);
    ctx2d.fillStyle = "#1c1b19";
    ctx2d.fillRect(left - scale, top - scale, s + scale * 2, s + scale * 2);
    ctx2d.fillStyle = enemy.color;
    ctx2d.fillRect(left, top, s, s);
    ctx2d.fillStyle = "#f6f3ec";
    ctx2d.fillRect(left + scale, top + scale, scale * 2, scale * 2);
    ctx2d.fillRect(left + scale * 4, top + scale, scale * 2, scale * 2);
    ctx2d.fillStyle = "#1c1b19";
    ctx2d.fillRect(left + scale * 2, top + scale * 2, scale, scale);
    ctx2d.fillRect(left + scale * 5, top + scale * 2, scale, scale);
  }

  function draw() {
    ctx2d.fillStyle = "#d7d2ca";
    ctx2d.fillRect(0, 0, canvas.width, canvas.height);
    ctx2d.fillStyle = "#1c1b19";
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (grid[r][c] === 1) ctx2d.fillRect(c * tile, r * tile, tile, tile);
      }
    }
    ctx2d.fillStyle = "#9a8f5c";
    pellets.forEach(function (key) {
      const parts = key.split(",");
      const x = (Number(parts[0]) + 0.5) * tile;
      const y = (Number(parts[1]) + 0.5) * tile;
      const dot = spriteScale() === 2 ? 4 : 3;
      ctx2d.fillRect(x - dot / 2, y - dot / 2, dot, dot);
    });
    enemies.forEach(drawEnemy);
    if (player) {
      const sprite = player.dir === 1 || player.dir === 3 ? DINO_FRONT : DINO_RIGHT;
      drawSprite(sprite, player.x, player.y - 1, player.dir === 2);
    }
    if (state === "over") {
      ctx2d.fillStyle = "rgba(28, 27, 25, 0.35)";
      ctx2d.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function openDir(x, y, dir) {
    const d = DIRS[dir];
    return !blocked(x + d.x * tile * 0.55, y + d.y * tile * 0.55);
  }

  function firstOpenDir(x, y) {
    const options = [0, 1, 2, 3].filter(function (dir) { return openDir(x, y, dir); });
    if (!options.length) return 0;
    return options[Math.floor(Math.random() * options.length)];
  }

  function dirTowardPlayer(enemy) {
    const sc = Math.floor(enemy.x / tile);
    const sr = Math.floor(enemy.y / tile);
    const gc = Math.floor(player.x / tile);
    const gr = Math.floor(player.y / tile);
    const startKey = sc + "," + sr;
    const goalKey = gc + "," + gr;
    if (startKey === goalKey) return enemy.dir;
    const queue = [[sc, sr]];
    const parent = new Map();
    parent.set(startKey, "");
    let found = false;
    for (let i = 0; i < queue.length; i += 1) {
      const c = queue[i][0];
      const r = queue[i][1];
      if (c === gc && r === gr) {
        found = true;
        break;
      }
      for (let dir = 0; dir < 4; dir += 1) {
        const nc = c + DIRS[dir].x;
        const nr = r + DIRS[dir].y;
        const key = nc + "," + nr;
        if (parent.has(key)) continue;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] !== 0) continue;
        parent.set(key, c + "," + r);
        queue.push([nc, nr]);
      }
    }
    if (!found) return firstOpenDir(enemy.x, enemy.y);
    let step = goalKey;
    let guard = 0;
    while (parent.get(step) !== startKey) {
      step = parent.get(step);
      guard += 1;
      if (!step || guard > cols * rows) return firstOpenDir(enemy.x, enemy.y);
    }
    const nc = Number(step.split(",")[0]);
    const nr = Number(step.split(",")[1]);
    if (nc > sc) return 0;
    if (nr > sr) return 1;
    if (nc < sc) return 2;
    return 3;
  }

  function chooseEnemyDir(enemy) {
    const chase = dirTowardPlayer(enemy);
    if (openDir(enemy.x, enemy.y, chase)) return chase;
    return firstOpenDir(enemy.x, enemy.y);
  }

  function moveActor(actor, dt, speed, isPlayer) {
    if (isPlayer && actor.dir == null) {
      if (actor.nextDir == null) return;
      if (!openDir(actor.x, actor.y, actor.nextDir)) return;
      actor.dir = actor.nextDir;
    }
    const startX = actor.x;
    const startY = actor.y;
    let remaining = speed * tile * dt;
    const maxStep = tile * 0.28;
    while (remaining > 0) {
      const step = Math.min(remaining, maxStep);
      remaining -= step;
      if (actor.nextDir != null && actor.nextDir !== actor.dir && openDir(actor.x, actor.y, actor.nextDir)) {
        actor.dir = actor.nextDir;
      }
      if (actor.dir == null) return;
      const d = DIRS[actor.dir];
      const nx = actor.x + d.x * step;
      const ny = actor.y + d.y * step;
      if (!blocked(nx, ny)) {
        actor.x = nx;
        actor.y = ny;
      } else {
        const c = Math.floor(actor.x / tile);
        const r = Math.floor(actor.y / tile);
        if (grid[r] && grid[r][c] === 0) {
          actor.x = (c + 0.5) * tile;
          actor.y = (r + 0.5) * tile;
        }
        if (!isPlayer) {
          actor.dir = firstOpenDir(actor.x, actor.y);
          actor.nextDir = actor.dir;
        }
      }
    }
    if (!isPlayer && actor.x === startX && actor.y === startY) {
      actor.dir = firstOpenDir(actor.x, actor.y);
      actor.nextDir = actor.dir;
    }
  }

  function caught() {
    return enemies.some(function (enemy) {
      const dx = enemy.x - player.x;
      const dy = enemy.y - player.y;
      return dx * dx + dy * dy < (tile * 0.52) * (tile * 0.52);
    });
  }

  function endGame() {
    if (state !== "playing") return;
    state = "over";
    stopAudio();
    player.dir = null;
    player.nextDir = null;
    heldDirs = [];
    window.cancelAnimationFrame(raf);
    dialog.hidden = false;
    pad.classList.remove("is-on");
    publish();
    draw();
  }

  function eatAndClear() {
    const key = Math.floor(player.x / tile) + "," + Math.floor(player.y / tile);
    if (!pellets.has(key)) return;
    pellets.delete(key);
    blip();
    if (pellets.size === 0) {
      enemySpeed = Math.min(5.6, enemySpeed + 0.35);
      refillPellets();
    }
  }

  function frame(now) {
    if (state !== "playing") return;
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    moveActor(player, dt, 4.7, true);
    enemies.forEach(function (enemy) {
      const cell = Math.floor(enemy.x / tile) + "," + Math.floor(enemy.y / tile);
      if (cell !== enemy.cell) {
        enemy.cell = cell;
        enemy.nextDir = chooseEnemyDir(enemy);
      }
      moveActor(enemy, dt, enemySpeed, false);
    });
    if (caught()) {
      endGame();
      return;
    }
    eatAndClear();
    publish();
    draw();
    raf = window.requestAnimationFrame(frame);
  }

  function begin() {
    if (state === "playing") return;
    dialog.hidden = true;
    state = "playing";
    playBtn.hidden = true;
    hint.hidden = true;
    pad.classList.add("is-on");
    last = performance.now();
    document.dispatchEvent(new Event("gf:journal-play"));
    startMusic();
    window.addEventListener("pagehide",stopAudio,{once:true});
    publish();
    raf = window.requestAnimationFrame(frame);
  }

  function restart() {
    window.cancelAnimationFrame(raf);
    stopAudio();
    newRound();
    draw();
    begin();
  }

  function setDir(dir, down) {
    if (state !== "playing") return;
    const idx = heldDirs.indexOf(dir);
    if (down) {
      if (idx >= 0) heldDirs.splice(idx, 1);
      heldDirs.push(dir);
    } else if (idx >= 0) {
      heldDirs.splice(idx, 1);
    }
    player.nextDir = heldDirs.length ? heldDirs[heldDirs.length - 1] : player.dir;
  }

  window.addEventListener("keydown", function (event) {
    if (!(event.key in KEY_DIR) || event.target.matches?.("input, select, textarea")) return;
    if (state === "playing") event.preventDefault();
    if (event.repeat) return;
    setDir(KEY_DIR[event.key], true);
  });

  window.addEventListener("keyup", function (event) {
    if (!(event.key in KEY_DIR) || event.target.matches?.("input, select, textarea")) return;
    if (state === "playing") event.preventDefault();
    setDir(KEY_DIR[event.key], false);
  });

  pad.querySelectorAll("[data-dir]").forEach(function (button) {
    const dir = Number(button.dataset.dir);
    function press(event) {
      event.preventDefault();
      button.classList.add("is-down");
      setDir(dir, true);
    }
    function release() {
      button.classList.remove("is-down");
      setDir(dir, false);
    }
    button.addEventListener("pointerdown", press);
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
  });

  playBtn.addEventListener("click", function () {
    if (state === "idle") begin();
  });

  restartBtn.addEventListener("click", restart);

  window.addEventListener("resize", function () {
    if (state === "playing") return;
    newRound();
    state = stage.dataset.state === "over" ? "over" : "idle";
    draw();
    publish();
  });

  newRound();
  state = "idle";
  publish();
  draw();
})();
