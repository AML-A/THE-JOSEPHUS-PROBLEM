/* =========================================================
   JOSEPHUS PROBLEM — INTERACTIVE GAME
   =========================================================
   Algorithm 1: Circular Queue Simulation       — Θ(n) time / Θ(n) space
   Algorithm 2: Recursive Decrease-and-Conquer — Θ(log n) time / Θ(log n) space
   (k = 2 : eliminate every second person)
   ========================================================= */

// ---------- DOM ----------
const canvas       = document.getElementById('gameCanvas');
const ctx          = canvas.getContext('2d');
const nInput       = document.getElementById('nInput');
const speedSlider  = document.getElementById('speedSlider');
const speedVal     = document.getElementById('speedVal');
const startBtn     = document.getElementById('startBtn');
const stepBtn      = document.getElementById('stepBtn');
const resetBtn     = document.getElementById('resetBtn');
const queueResult  = document.getElementById('queueResult');
const recResult    = document.getElementById('recResult');
const logContent   = document.getElementById('logContent');
const winnerBanner = document.getElementById('winnerBanner');

// ---------- GAME STATE ----------
let n                = 7;
let people           = [];
let eliminationOrder = [];
let currentStep      = 0;
let countingIndex    = -1;
let animPhase        = 'idle';
let timer            = null;
let playing          = false;
let pulse            = 0;

// ---------- ALGORITHM 1: CIRCULAR QUEUE SIMULATION ----------
function josephusQueue(n) {
  const queue = [];
  for (let i = 1; i <= n; i++) queue.push(i);

  const eliminated = [];
  while (queue.length > 1) {
    const skipped = queue.shift();
    queue.push(skipped);
    eliminated.push(queue.shift());
  }
  return { eliminated, survivor: queue[0] };
}

// ---------- ALGORITHM 2: RECURSIVE DECREASE-AND-CONQUER ----------
function josephusRecursive(n) {
  if (n === 1) return 1;
  if (n % 2 === 0) {
    const k = n / 2;
    return 2 * josephusRecursive(k) - 1;
  } else {
    const k = (n - 1) / 2;
    return 2 * josephusRecursive(k) + 1;
  }
}

// ---------- SETUP ----------
function setupGame() {
  n = Math.max(1, Math.min(60, parseInt(nInput.value) || 7));
  nInput.value = n;

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = Math.min(cx, cy) - 70;

  people = [];
  for (let i = 0; i < n; i++) {
    const angle = -Math.PI / 2 + (i / n) * Math.PI * 2;
    people.push({
      id: i + 1,
      angle,
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
      alive: true,
      eliminatedAt: -1
    });
  }

  const sim = josephusQueue(n);
  eliminationOrder = sim.eliminated;

  const rec = josephusRecursive(n);

  queueResult.textContent = sim.survivor;
  recResult.textContent   = rec;

  currentStep   = 0;
  countingIndex = -1;
  animPhase     = 'ready';
  pulse         = 0;
  playing       = false;

  stopTimer();
  startBtn.disabled = false;
  stepBtn.disabled  = false;

  logContent.innerHTML = `<span class="log-entry">n = ${n}. Press <b>Start</b> to animate or <b>Step</b> to go one elimination at a time.</span>`;
  winnerBanner.classList.remove('show');
  winnerBanner.textContent = '';

  draw();
}

// ---------- STEP LOGIC ----------
function performStep() {
  if (currentStep >= eliminationOrder.length) return;

  const victimId = eliminationOrder[currentStep];
  const victim = people.find(p => p.id === victimId);

  countingIndex = victimId;
  animPhase = 'counting';
  draw();

  setTimeout(() => {
    victim.alive = false;
    victim.eliminatedAt = currentStep;
    countingIndex = -1;
    animPhase = 'eliminating';
    currentStep++;

    appendLog(`Step ${currentStep}: <span class="elim">Person ${victimId}</span> eliminated.`);

    if (currentStep >= eliminationOrder.length) {
      finishGame();
    } else {
      animPhase = 'ready';
      if (playing) scheduleNext();
    }
    draw();
  }, Math.max(120, 600 - speedSlider.value * 5));
}

function finishGame() {
  const survivor = people.find(p => p.alive);
  animPhase = 'done';
  playing = false;
  startBtn.disabled = true;
  stepBtn.disabled  = true;

  const simSurvivor = josephusQueue(n).survivor;
  const recSurvivor = josephusRecursive(n);

  appendLog(`<span class="survivor">Survivor: Person ${survivor.id}</span> (Queue → ${simSurvivor}, Recursive → ${recSurvivor})`);

  winnerBanner.textContent = `🏆 Survivor is Person ${survivor.id}!`;
  winnerBanner.classList.add('show');

  draw();
}

function scheduleNext() {
  stopTimer();
  const delay = Math.max(200, 900 - speedSlider.value * 7);
  timer = setTimeout(() => {
    if (playing && currentStep < eliminationOrder.length) {
      performStep();
    }
  }, delay);
}

function stopTimer() {
  if (timer) { clearTimeout(timer); timer = null; }
}

// ---------- CANVAS RENDERING ----------
// Note: Canvas drawing is pixel-level, not CSS. Colors live here because
// Canvas API requires them at draw time. Layout/sizing/panels use style.css.
function draw() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = Math.min(cx, cy) - 70;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Center glow
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, radius + 60);
  grad.addColorStop(0, 'rgba(110, 198, 255, 0.08)');
  grad.addColorStop(1, 'rgba(110, 198, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Guide circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(110, 198, 255, 0.15)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center labels
  ctx.fillStyle = 'rgba(155, 180, 221, 0.55)';
  ctx.font = '600 14px Segoe UI';
  ctx.textAlign = 'center';
  ctx.fillText(`n = ${n}`, cx, cy - 8);
  ctx.font = '500 11px Segoe UI';
  ctx.fillStyle = 'rgba(155, 180, 221, 0.4)';
  ctx.fillText(`k = 2 (every 2nd)`, cx, cy + 12);

  // People
  people.forEach(p => {
    const isVictim = (p.id === countingIndex);
    const isAlive  = p.alive;
    const isWinner = animPhase === 'done' && isAlive;

    let fill, glow, textColor, radiusP = 22;

    if (!isAlive) {
      fill = 'rgba(255, 107, 138, 0.12)';
      glow = 'rgba(255, 107, 138, 0.0)';
      textColor = 'rgba(255, 107, 138, 0.35)';
      radiusP = 17;
    } else if (isWinner) {
      fill = 'rgba(46, 204, 113, 0.28)';
      glow = 'rgba(46, 204, 113, 0.85)';
      textColor = '#6ef0a8';
    } else if (isVictim) {
      fill = 'rgba(255, 209, 102, 0.3)';
      glow = 'rgba(255, 209, 102, 0.9)';
      textColor = '#ffd166';
      radiusP = 25;
    } else {
      fill = 'rgba(110, 198, 255, 0.16)';
      glow = 'rgba(110, 198, 255, 0.35)';
      textColor = '#cfe6ff';
    }

    ctx.shadowColor = glow;
    ctx.shadowBlur = isVictim || isWinner ? 22 : 10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, radiusP, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(p.x, p.y, radiusP, 0, Math.PI * 2);
    ctx.strokeStyle = isVictim ? '#ffd166' : isWinner ? '#2ecc71' : 'rgba(110, 198, 255, 0.35)';
    ctx.lineWidth = isVictim || isWinner ? 2.5 : 1.2;
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = `700 ${isVictim ? 15 : 13}px Segoe UI`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.id, p.x, p.y);

    if (!isAlive) {
      ctx.strokeStyle = 'rgba(255, 107, 138, 0.5)';
      ctx.lineWidth = 2;
      const s = 6;
      ctx.beginPath();
      ctx.moveTo(p.x - s, p.y - s); ctx.lineTo(p.x + s, p.y + s);
      ctx.moveTo(p.x + s, p.y - s); ctx.lineTo(p.x - s, p.y + s);
      ctx.stroke();
    }
  });

  // Pulse ring on counting person
  if (countingIndex > 0 && animPhase === 'counting') {
    const v = people.find(p => p.id === countingIndex);
    if (v) {
      pulse += 0.15;
      const r = 25 + Math.sin(pulse) * 5;
      ctx.beginPath();
      ctx.arc(v.x, v.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

function animate() {
  if (animPhase === 'counting') draw();
  requestAnimationFrame(animate);
}

// ---------- LOG ----------
function appendLog(html) {
  const div = document.createElement('div');
  div.className = 'log-entry';
  div.innerHTML = html;
  logContent.appendChild(div);
  logContent.parentElement.scrollTop = logContent.parentElement.scrollHeight;
}

// ---------- EVENTS ----------
startBtn.addEventListener('click', () => {
  if (animPhase === 'done') setupGame();

  if (playing) {
    playing = false;
    stopTimer();
    startBtn.textContent = '▶ Start';
  } else {
    playing = true;
    startBtn.textContent = '⏸ Pause';
    scheduleNext();
  }
});

stepBtn.addEventListener('click', () => {
  if (playing) return;
  if (currentStep < eliminationOrder.length) performStep();
});

resetBtn.addEventListener('click', () => {
  playing = false;
  stopTimer();
  startBtn.textContent = '▶ Start';
  setupGame();
});

nInput.addEventListener('change', () => {
  playing = false;
  stopTimer();
  startBtn.textContent = '▶ Start';
  setupGame();
});

speedSlider.addEventListener('input', () => {
  speedVal.textContent = speedSlider.value + '%';
});

// ---------- INIT ----------
setupGame();
animate();