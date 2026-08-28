/**
 * Happy Bird - Ultimate Arcade Edition
 * Smooth procedural animations, dynamic difficulty scaling, parallax atmospheres,
 * collectible bonus coins, clean Web Audio SFX, and responsive controls.
 */

// --- Canvas & Rendering Setup ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const canvasWrap = document.getElementById("canvasWrap");

// --- UI Elements ---
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const tapIndicator = document.getElementById("tapIndicator");
const summary = document.getElementById("summary");
const finalScore = document.getElementById("finalScore");
const summaryBest = document.getElementById("summaryBest");
const summaryLevel = document.getElementById("summaryLevel");
const medalIcon = document.getElementById("medalIcon");
const medalName = document.getElementById("medalName");
const newRecordBanner = document.getElementById("newRecordBanner");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const flapBtn = document.getElementById("flapBtn");
const soundToggleBtn = document.getElementById("soundToggleBtn");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const levelDisplay = document.getElementById("levelDisplay");
const particleLayer = document.getElementById("particleLayer");
const scorePopLayer = document.getElementById("scorePopLayer");

// --- Sound State (Web Audio API Synthesizer) ---
let audioCtx = null;
let soundMuted = localStorage.getItem("happyBird_muted") === "true";

function updateSoundButton() {
  if (soundToggleBtn) {
    soundToggleBtn.textContent = soundMuted ? "🔇" : "🔊";
    soundToggleBtn.title = soundMuted ? "Unmute Sound" : "Mute Sound";
  }
}
updateSoundButton();

if (soundToggleBtn) {
  soundToggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    soundMuted = !soundMuted;
    localStorage.setItem("happyBird_muted", String(soundMuted));
    updateSoundButton();
    if (!soundMuted) {
      initAudioContext();
      playPointSound();
    }
  });
}

function initAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// Clean synthesizers for arcade audio (no background hum, no mic required)
function playFlapSound() {
  if (soundMuted || !audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.08);

    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.095);
  } catch (_) {}
}

function playPointSound() {
  if (soundMuted || !audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = "sine";
    osc2.type = "triangle";
    osc1.frequency.setValueAtTime(987.77, t); // B5
    osc1.frequency.setValueAtTime(1318.51, t + 0.07); // E6
    osc2.frequency.setValueAtTime(1318.51, t + 0.07);

    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(t);
    osc2.start(t + 0.07);
    osc1.stop(t + 0.23);
    osc2.stop(t + 0.23);
  } catch (_) {}
}

function playCoinSound() {
  if (soundMuted || !audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const notes = [1046.5, 1318.5, 1567.98, 2093.0]; // C6, E6, G6, C7
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const st = t + i * 0.035;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.09, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(st);
      osc.stop(st + 0.13);
    });
  } catch (_) {}
}

function playLevelUpSound() {
  if (soundMuted || !audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    freqs.forEach((freq, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const start = t + idx * 0.07;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  } catch (_) {}
}

function playHitSound() {
  if (soundMuted || !audioCtx) return;
  try {
    const t = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.28);

    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  } catch (_) {}
}

// --- High DPI Canvas Optimization ---
const VIRTUAL_WIDTH = 420;
const VIRTUAL_HEIGHT = 600;

function setupHighDPI() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  canvas.width = VIRTUAL_WIDTH * dpr;
  canvas.height = VIRTUAL_HEIGHT * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
}
setupHighDPI();
window.addEventListener("resize", setupHighDPI);
window.addEventListener("orientationchange", setupHighDPI);

// --- Game Physics & World Configuration (Smooth & Float-Friendly) ---
const world = {
  gravity: 0.24,          // Gentler, smooth gravity
  flapVelocity: -4.8,     // Controlled, soft upward lift
  maxFallSpeed: 5.2,      // Gentle fall cap for plenty of reaction time
  airDrag: 0.988,         // Aerodynamic air resistance for natural glide
  groundHeight: 74,
};

// --- Tier Configurations (Balanced, Smooth Progression) ---
const TIERS = [
  {
    level: 1,
    minScore: 0,
    name: "Novice",
    speed: 1.8,           // Calmer, smooth scrolling speed
    gap: 190,             // Spacious gap
    spawnDistance: 250,   // Good distance between pipes
    skyTop: "#68d8d6",
    skyBottom: "#07b1ca",
    sunColor: "#fff4b8",
    pipeColor: "#2ec4b6",
    pipeLip: "#1b9aaa",
    bgType: "day",
  },
  {
    level: 2,
    minScore: 10,
    name: "Adventurer",
    speed: 2.1,
    gap: 175,
    spawnDistance: 235,
    skyTop: "#ff9f1c",
    skyBottom: "#e71d36",
    sunColor: "#ffe49e",
    pipeColor: "#48cae4",
    pipeLip: "#0096c7",
    bgType: "sunset",
  },
  {
    level: 3,
    minScore: 25,
    name: "Ace",
    speed: 2.4,
    gap: 164,
    spawnDistance: 225,
    skyTop: "#3a0ca3",
    skyBottom: "#7209b7",
    sunColor: "#f72585",
    pipeColor: "#70e000",
    pipeLip: "#38b000",
    bgType: "twilight",
  },
  {
    level: 4,
    minScore: 50,
    name: "Master",
    speed: 2.7,
    gap: 154,
    spawnDistance: 215,
    skyTop: "#03071e",
    skyBottom: "#370617",
    sunColor: "#ffba08",
    pipeColor: "#ff0054",
    pipeLip: "#9e0059",
    bgType: "night",
  },
  {
    level: 5,
    minScore: 75,
    name: "Legend",
    speed: 3.0,
    gap: 145,
    spawnDistance: 205,
    skyTop: "#050515",
    skyBottom: "#1f103b",
    sunColor: "#00f0ff",
    pipeColor: "#f72585",
    pipeLip: "#7209b7",
    bgType: "cosmic",
  },
];

function getCurrentTier(currentScore) {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (currentScore >= TIERS[i].minScore) {
      return TIERS[i];
    }
  }
  return TIERS[0];
}

// --- Realistic Procedural Bird Object with Smooth Flight ---
const bird = {
  x: 88,
  y: VIRTUAL_HEIGHT / 2 - 40,
  radius: 17,
  velocity: 0,
  targetRotation: 0,
  rotation: 0,
  wingPhase: 0,
  wingSpeed: 0.12,
  flapImpulse: 0,
  blinkTimer: 0,
  isBlinking: false,
  trailParticles: [],

  reset() {
    this.x = 88;
    this.y = VIRTUAL_HEIGHT / 2 - 40;
    this.velocity = 0;
    this.targetRotation = 0;
    this.rotation = 0;
    this.wingPhase = 0;
    this.wingSpeed = 0.12;
    this.flapImpulse = 0;
    this.blinkTimer = 0;
    this.isBlinking = false;
    this.trailParticles = [];
  },

  flap() {
    this.velocity = world.flapVelocity;
    this.flapImpulse = 1.0;
    this.wingSpeed = 0.42;
    this.targetRotation = -0.32; // Smooth gentle nose-up

    // Spawn wing air puffs
    spawnFlapPuff(this.x - 10, this.y + 6);
  },

  update(dt) {
    // Smooth Gravity with Air Resistance
    this.velocity += world.gravity;
    this.velocity *= world.airDrag;
    if (this.velocity > world.maxFallSpeed) {
      this.velocity = world.maxFallSpeed;
    }
    this.y += this.velocity;

    // Graceful aerodynamic banking
    if (this.velocity < 0) {
      this.targetRotation = -0.28;
    } else {
      this.targetRotation = Math.min(0.9, (this.velocity / world.maxFallSpeed) * 0.95);
    }
    this.rotation += (this.targetRotation - this.rotation) * 0.10; // Extra smooth tilt easing

    // Wing flap oscillation cycle
    this.wingPhase += this.wingSpeed;
    if (this.flapImpulse > 0) {
      this.flapImpulse -= 0.035;
      if (this.flapImpulse <= 0) {
        this.wingSpeed = 0.12;
      }
    }

    // Eye blinking animation
    this.blinkTimer += dt;
    if (!this.isBlinking && this.blinkTimer > 3.2 + Math.random() * 2.5) {
      this.isBlinking = true;
      this.blinkTimer = 0;
    } else if (this.isBlinking && this.blinkTimer > 0.14) {
      this.isBlinking = false;
      this.blinkTimer = 0;
    }

    // Sparkle / Wind trails behind bird
    if (gameState === "running" && Math.random() < 0.28) {
      this.trailParticles.push({
        x: this.x - 14,
        y: this.y + (Math.random() - 0.5) * 8,
        vx: -(1.2 + Math.random() * 1.5),
        vy: (Math.random() - 0.5) * 0.8,
        size: 3 + Math.random() * 2.0,
        alpha: 0.65,
      });
    }

    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const p = this.trailParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.03;
      p.size *= 0.96;
      if (p.alpha <= 0 || p.size < 0.5) {
        this.trailParticles.splice(i, 1);
      }
    }
  },

  draw() {
    // 1. Draw wind/sparkle trail
    this.trailParticles.forEach((p) => {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // Dynamic wing flap angle
    const wingAngle = Math.sin(this.wingPhase) * 0.7;

    // --- Bird Shadow on its own layer ---
    ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
    ctx.beginPath();
    ctx.ellipse(0, 16, this.radius * 0.9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- Tail Feathers ---
    ctx.fillStyle = "#e07a00";
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.lineTo(-24, -8 + Math.sin(this.wingPhase * 0.8) * 2);
    ctx.lineTo(-21, 2);
    ctx.lineTo(-25, 8 + Math.sin(this.wingPhase * 0.8) * 2);
    ctx.lineTo(-11, 6);
    ctx.closePath();
    ctx.fill();

    // --- Main Plump Body ---
    const bodyGrad = ctx.createRadialGradient(-3, -4, 2, 0, 0, this.radius + 3);
    bodyGrad.addColorStop(0, "#ffe066");
    bodyGrad.addColorStop(0.65, "#ffb703");
    bodyGrad.addColorStop(1, "#fb8500");

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius + 3, this.radius, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body Outline
    ctx.strokeStyle = "#c96500";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // --- Belly Highlight ---
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.ellipse(4, 5, this.radius * 0.55, this.radius * 0.4, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // --- Rosy Cheek Blush ---
    ctx.fillStyle = "rgba(255, 100, 100, 0.45)";
    ctx.beginPath();
    ctx.arc(6, 4, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // --- Animated Articulated Wing ---
    ctx.save();
    ctx.translate(-4, 0);
    ctx.rotate(wingAngle);

    const wingGrad = ctx.createLinearGradient(-10, -5, 10, 8);
    wingGrad.addColorStop(0, "#fff07c");
    wingGrad.addColorStop(0.7, "#f77f00");
    wingGrad.addColorStop(1, "#d62828");

    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 7, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#a33e00";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Wing Feather lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5, 1);
    ctx.lineTo(4, 2);
    ctx.stroke();
    ctx.restore();

    // --- Beak (Top & Bottom Glossy) ---
    const beakGrad = ctx.createLinearGradient(12, -2, 28, 6);
    beakGrad.addColorStop(0, "#ff7b00");
    beakGrad.addColorStop(1, "#d00000");

    ctx.fillStyle = beakGrad;
    ctx.beginPath();
    ctx.moveTo(11, -5);
    ctx.lineTo(24, 0);
    ctx.lineTo(11, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8a0000";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Beak split mouth line
    ctx.strokeStyle = "#590000";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(11, 1);
    ctx.lineTo(21, 1);
    ctx.stroke();

    // --- Expressive Big Eye with Look-At & Blinking ---
    const eyeX = 7;
    const eyeY = -6;
    const eyeRadius = 6.2;

    if (this.isBlinking) {
      // Closed Eye curve
      ctx.strokeStyle = "#2b2d42";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(eyeX, eyeY + 1, eyeRadius - 1, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else {
      // Sclera (White)
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, eyeRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#2b2d42";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Pupil (Tracks velocity direction smoothly)
      const lookOffset = Math.max(-1.8, Math.min(2.0, this.velocity * 0.3));
      const pupilX = eyeX + 1.8;
      const pupilY = eyeY + lookOffset;

      ctx.fillStyle = "#1d3557";
      ctx.beginPath();
      ctx.arc(pupilX, pupilY, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Cute white catchlight / specular highlight
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(pupilX - 1, pupilY - 1, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  },
};

// --- Game State Variables ---
let pipes = [];
let coins = [];
let backgroundOffset = 0;
let groundOffset = 0;
let stars = [];
let clouds = [];
let mountains = [];
let score = 0;
let bestScore = 0;
let currentTier = TIERS[0];
let gameState = "idle"; // 'idle' | 'running' | 'over'
let spawnTimer = 0;

// Initialize Ambient Parallax Background Assets
function initParallax() {
  stars = [];
  for (let i = 0; i < 45; i++) {
    stars.push({
      x: Math.random() * VIRTUAL_WIDTH,
      y: Math.random() * (VIRTUAL_HEIGHT - world.groundHeight),
      size: 0.8 + Math.random() * 1.8,
      twinkle: Math.random() * Math.PI * 2,
    });
  }

  clouds = [
    { x: 30, y: 80, scale: 0.9, speedFactor: 0.3 },
    { x: 190, y: 130, scale: 1.15, speedFactor: 0.45 },
    { x: 340, y: 60, scale: 0.8, speedFactor: 0.25 },
    { x: 480, y: 110, scale: 1.0, speedFactor: 0.38 },
  ];

  mountains = [
    { x: 0, height: 110 },
    { x: 140, height: 140 },
    { x: 280, height: 95 },
    { x: 420, height: 130 },
  ];
}
initParallax();

// Load High Score from LocalStorage
const HIGH_SCORE_KEY = "happyBird_bestRecord_v2";
function loadHighScore() {
  const saved = Number(localStorage.getItem(HIGH_SCORE_KEY));
  if (Number.isFinite(saved) && saved >= 0) {
    return Math.floor(saved);
  }
  return 0;
}
bestScore = loadHighScore();
bestEl.textContent = String(bestScore);

function checkAndSaveHighScore() {
  if (score > bestScore) {
    bestScore = score;
    bestEl.textContent = String(bestScore);
    localStorage.setItem(HIGH_SCORE_KEY, String(bestScore));
    return true;
  }
  return false;
}

// --- Visual FX & Particles ---
function spawnFlapPuff(x, y) {
  for (let i = 0; i < 4; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.width = "7px";
    p.style.height = "7px";
    p.style.background = "rgba(255, 255, 255, 0.85)";
    p.style.boxShadow = "0 0 8px rgba(255, 255, 255, 0.9)";
    p.style.setProperty("--tx", `${-16 - Math.random() * 20}px`);
    p.style.setProperty("--ty", `${-6 + (Math.random() - 0.5) * 16}px`);
    particleLayer.appendChild(p);
    setTimeout(() => p.remove(), 480);
  }
}

function spawnScorePop(x, y, text = "+1") {
  const pop = document.createElement("span");
  pop.className = "score-pop";
  pop.textContent = text;
  pop.style.left = `${x}px`;
  pop.style.top = `${y}px`;
  scorePopLayer.appendChild(pop);
  setTimeout(() => pop.remove(), 650);
}

function showLevelUpAlert(tier) {
  const banner = document.createElement("div");
  banner.className = "level-pop";
  banner.textContent = `⭐ Tier ${tier.level}: ${tier.name}!`;
  scorePopLayer.appendChild(banner);
  setTimeout(() => banner.remove(), 1200);
}

function spawnGoldBurst(x, y) {
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.3;
    const dist = 22 + Math.random() * 18;
    const p = document.createElement("span");
    p.className = "particle";
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.width = "6px";
    p.style.height = "6px";
    p.style.background = "radial-gradient(circle, #fff, #ffbe0b, #fb5607)";
    p.style.boxShadow = "0 0 10px #ffbe0b";
    p.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
    p.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
    particleLayer.appendChild(p);
    setTimeout(() => p.remove(), 500);
  }
}

// --- Spawning Pipes & Bonus Collectibles ---
function spawnPipe() {
  const tier = currentTier;
  const gap = tier.gap;
  const margin = 65;
  const maxTop = VIRTUAL_HEIGHT - world.groundHeight - gap - margin;
  const topHeight = Math.floor(Math.random() * (maxTop - margin)) + margin;

  const pipeObj = {
    x: VIRTUAL_WIDTH + 10,
    width: 68,
    top: topHeight,
    gap: gap,
    counted: false,
    oscillation: tier.level >= 3 ? Math.random() * Math.PI * 2 : 0,
    oscillationSpeed: tier.level >= 3 ? 0.025 : 0,
    baseTop: topHeight,
  };
  pipes.push(pipeObj);

  // Bonus Coin in Gap
  if (Math.random() < 0.6) {
    coins.push({
      x: pipeObj.x + pipeObj.width / 2,
      y: topHeight + gap / 2,
      radius: 11,
      collected: false,
      pulse: Math.random() * Math.PI,
    });
  }
}

// --- Game Loop Update & Logic ---
function update(dt) {
  if (gameState !== "running") {
    // Idle gentle hovering animation
    bird.y = VIRTUAL_HEIGHT / 2 - 40 + Math.sin(performance.now() * 0.0035) * 8;
    bird.rotation = Math.sin(performance.now() * 0.0035) * 0.06;
    bird.wingPhase += 0.06;
    return;
  }

  // Update current Tier based on score
  const newTier = getCurrentTier(score);
  if (newTier.level !== currentTier.level) {
    currentTier = newTier;
    levelDisplay.textContent = newTier.name;
    showLevelUpAlert(newTier);
    playLevelUpSound();
  }

  const speed = currentTier.speed;

  // Background parallax movement
  backgroundOffset += speed * 0.35;
  groundOffset = (groundOffset + speed) % 36;

  // Update Clouds
  clouds.forEach((cloud) => {
    cloud.x -= speed * cloud.speedFactor;
    if (cloud.x + 120 < 0) {
      cloud.x = VIRTUAL_WIDTH + 40;
      cloud.y = 50 + Math.random() * 120;
    }
  });

  // Update Bird
  bird.update(dt);

  // Pipe Spawning
  spawnTimer += speed;
  if (spawnTimer >= currentTier.spawnDistance) {
    spawnPipe();
    spawnTimer = 0;
  }

  // Update Pipes & Collision
  for (let i = pipes.length - 1; i >= 0; i--) {
    const pipe = pipes[i];
    pipe.x -= speed;

    // Subtle floating wave for high levels
    if (pipe.oscillationSpeed > 0) {
      pipe.oscillation += pipe.oscillationSpeed;
      pipe.top = pipe.baseTop + Math.sin(pipe.oscillation) * 14;
    }

    // Score Passing Detection
    if (!pipe.counted && pipe.x + pipe.width < bird.x) {
      pipe.counted = true;
      score += 1;
      scoreEl.textContent = String(score);
      scoreEl.classList.add("bump");
      setTimeout(() => scoreEl.classList.remove("bump"), 180);

      playPointSound();
      spawnScorePop(bird.x + 24, bird.y - 20, "+1");
      checkAndSaveHighScore();
    }

    // Collision Box Checks (For fair, forgiving hitbox)
    const birdLeft = bird.x - bird.radius + 4;
    const birdRight = bird.x + bird.radius - 4;
    const birdTop = bird.y - bird.radius + 4;
    const birdBottom = bird.y + bird.radius - 4;

    const hitHorizontally = birdRight > pipe.x && birdLeft < pipe.x + pipe.width;
    const hitTopPipe = birdTop < pipe.top;
    const hitBottomPipe = birdBottom > pipe.top + pipe.gap;

    if (hitHorizontally && (hitTopPipe || hitBottomPipe)) {
      triggerGameOver();
      return;
    }

    // Remove off-screen pipes
    if (pipe.x + pipe.width < -20) {
      pipes.splice(i, 1);
    }
  }

  // Update Coins & Collection
  for (let i = coins.length - 1; i >= 0; i--) {
    const coin = coins[i];
    coin.x -= speed;
    coin.pulse += 0.08;

    // Check coin collection
    if (!coin.collected) {
      const dx = bird.x - coin.x;
      const dy = bird.y - coin.y;
      const dist = Math.hypot(dx, dy);

      if (dist < bird.radius + coin.radius + 6) {
        coin.collected = true;
        score += 1; // Bonus score!
        scoreEl.textContent = String(score);
        scoreEl.classList.add("bump");
        setTimeout(() => scoreEl.classList.remove("bump"), 180);

        playCoinSound();
        spawnGoldBurst(coin.x, coin.y);
        spawnScorePop(coin.x, coin.y - 14, "+1 🌟");
        checkAndSaveHighScore();
      }
    }

    if (coin.x + coin.radius < -20 || coin.collected) {
      coins.splice(i, 1);
    }
  }

  // Floor and Ceiling Collision
  if (bird.y - bird.radius < 0) {
    bird.y = bird.radius;
    bird.velocity = 0;
  }

  if (bird.y + bird.radius >= VIRTUAL_HEIGHT - world.groundHeight) {
    bird.y = VIRTUAL_HEIGHT - world.groundHeight - bird.radius;
    triggerGameOver();
  }
}

// --- Drawing the High Quality Game World ---
function drawBackground() {
  const tier = currentTier;

  // Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_HEIGHT - world.groundHeight);
  skyGrad.addColorStop(0, tier.skyTop);
  skyGrad.addColorStop(1, tier.skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

  // Stars (for twilight/night/cosmic tiers)
  if (tier.bgType === "twilight" || tier.bgType === "night" || tier.bgType === "cosmic") {
    stars.forEach((star) => {
      star.twinkle += 0.04;
      const alpha = 0.4 + Math.sin(star.twinkle) * 0.4;
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Celestial Body (Sun / Moon)
  const sunX = VIRTUAL_WIDTH - 85;
  const sunY = 85;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 64);
  sunGrad.addColorStop(0, tier.sunColor);
  sunGrad.addColorStop(0.4, "rgba(255, 240, 160, 0.4)");
  sunGrad.addColorStop(1, "rgba(255, 240, 160, 0)");

  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = tier.sunColor;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 22, 0, Math.PI * 2);
  ctx.fill();

  // Distant Mountains / Skyline
  ctx.fillStyle = tier.bgType === "day" ? "rgba(70, 130, 180, 0.25)" : "rgba(10, 15, 40, 0.45)";
  mountains.forEach((m, idx) => {
    const shift = ((backgroundOffset * 0.2 + idx * 140) % (VIRTUAL_WIDTH + 140)) - 70;
    ctx.beginPath();
    ctx.moveTo(shift - 70, VIRTUAL_HEIGHT - world.groundHeight);
    ctx.lineTo(shift, VIRTUAL_HEIGHT - world.groundHeight - m.height);
    ctx.lineTo(shift + 70, VIRTUAL_HEIGHT - world.groundHeight);
    ctx.closePath();
    ctx.fill();
  });

  // Layered Clouds
  clouds.forEach((cloud) => {
    drawPuffyCloud(cloud.x, cloud.y, cloud.scale, tier.bgType);
  });
}

function drawPuffyCloud(x, y, scale, bgType) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = bgType === "night" || bgType === "cosmic" 
    ? "rgba(120, 140, 190, 0.28)" 
    : "rgba(255, 255, 255, 0.68)";

  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.arc(18, -8, 24, 0, Math.PI * 2);
  ctx.arc(42, -2, 19, 0, Math.PI * 2);
  ctx.arc(24, 10, 18, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPipes() {
  pipes.forEach((pipe) => {
    const pipeColor = currentTier.pipeColor;
    const lipColor = currentTier.pipeLip;

    // Top Pipe
    drawStylizedPipe(pipe.x, 0, pipe.width, pipe.top, true, pipeColor, lipColor);

    // Bottom Pipe
    const botY = pipe.top + pipe.gap;
    const botHeight = VIRTUAL_HEIGHT - world.groundHeight - botY;
    drawStylizedPipe(pipe.x, botY, pipe.width, botHeight, false, pipeColor, lipColor);
  });
}

function drawStylizedPipe(x, y, width, height, isTop, baseColor, lipColor) {
  if (height <= 0) return;

  // Pipe Stem Gradient
  const grad = ctx.createLinearGradient(x, 0, x + width, 0);
  grad.addColorStop(0, lipColor);
  grad.addColorStop(0.28, baseColor);
  grad.addColorStop(0.6, "#ffffff");
  grad.addColorStop(0.72, baseColor);
  grad.addColorStop(1, lipColor);

  ctx.fillStyle = grad;
  ctx.fillRect(x, y, width, height);

  // Pipe Border Outline
  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, width, height);

  // Flanged Rim Lip
  const lipHeight = 24;
  const lipY = isTop ? y + height - lipHeight : y;
  const lipX = x - 4;
  const lipWidth = width + 8;

  const rimGrad = ctx.createLinearGradient(lipX, 0, lipX + lipWidth, 0);
  rimGrad.addColorStop(0, lipColor);
  rimGrad.addColorStop(0.35, baseColor);
  rimGrad.addColorStop(0.55, "#ffffff");
  rimGrad.addColorStop(0.75, baseColor);
  rimGrad.addColorStop(1, lipColor);

  ctx.fillStyle = rimGrad;
  ctx.fillRect(lipX, lipY, lipWidth, lipHeight);
  ctx.strokeRect(lipX, lipY, lipWidth, lipHeight);

  // Drop Shadow under Lip
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  if (isTop) {
    ctx.fillRect(x, lipY - 5, width, 5);
  } else {
    ctx.fillRect(x, lipY + lipHeight, width, 6);
  }
}

function drawCoins() {
  coins.forEach((coin) => {
    if (coin.collected) return;
    ctx.save();
    ctx.translate(coin.x, coin.y);

    // Floating pulse scale
    const scale = 1 + Math.sin(coin.pulse) * 0.12;
    ctx.scale(scale, scale);

    // Outer Glow
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, coin.radius + 6);
    glow.addColorStop(0, "rgba(255, 230, 0, 0.8)");
    glow.addColorStop(1, "rgba(255, 190, 11, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, coin.radius + 6, 0, Math.PI * 2);
    ctx.fill();

    // Golden Coin Body
    const coinGrad = ctx.createLinearGradient(-coin.radius, -coin.radius, coin.radius, coin.radius);
    coinGrad.addColorStop(0, "#fff07c");
    coinGrad.addColorStop(0.5, "#ffbe0b");
    coinGrad.addColorStop(1, "#fb5607");
    ctx.fillStyle = coinGrad;
    ctx.beginPath();
    ctx.arc(0, 0, coin.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffe49e";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Inner Star Glyph
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 11px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("★", 0, 0.5);

    ctx.restore();
  });
}

function drawGround() {
  const groundY = VIRTUAL_HEIGHT - world.groundHeight;

  // Soil Gradient
  const soilGrad = ctx.createLinearGradient(0, groundY, 0, VIRTUAL_HEIGHT);
  soilGrad.addColorStop(0, "#5a3d28");
  soilGrad.addColorStop(0.2, "#855835");
  soilGrad.addColorStop(1, "#442817");

  ctx.fillStyle = soilGrad;
  ctx.fillRect(0, groundY, VIRTUAL_WIDTH, world.groundHeight);

  // Top Lush Grass Strip
  const grassGrad = ctx.createLinearGradient(0, groundY, 0, groundY + 16);
  grassGrad.addColorStop(0, "#70e000");
  grassGrad.addColorStop(1, "#38b000");

  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, groundY, VIRTUAL_WIDTH, 14);

  // Dark border separator
  ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
  ctx.fillRect(0, groundY + 14, VIRTUAL_WIDTH, 3);

  // Animated Grass Blocks Texture
  const stripeW = 18;
  ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
  for (let x = -stripeW; x < VIRTUAL_WIDTH + stripeW * 2; x += stripeW * 2) {
    ctx.beginPath();
    ctx.moveTo(x - groundOffset, groundY);
    ctx.lineTo(x + stripeW - groundOffset, groundY);
    ctx.lineTo(x - groundOffset, groundY + 12);
    ctx.closePath();
    ctx.fill();
  }
}

function drawInGameScore() {
  if (gameState !== "running") return;

  // Floating centered score in canvas with bold outline
  ctx.save();
  ctx.font = "800 44px 'Baloo 2', 'Oxanium', system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  ctx.strokeStyle = "rgba(0, 0, 0, 0.7)";
  ctx.lineWidth = 6;
  ctx.strokeText(String(score), VIRTUAL_WIDTH / 2, 28);

  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(score), VIRTUAL_WIDTH / 2, 28);
  ctx.restore();
}

function draw() {
  drawBackground();
  drawPipes();
  drawCoins();
  drawGround();
  bird.draw();
  drawInGameScore();
}

// --- Game Flow Control ---
function startGame() {
  initAudioContext();
  gameState = "running";
  score = 0;
  spawnTimer = 0;
  pipes = [];
  coins = [];
  currentTier = TIERS[0];
  bird.reset();

  scoreEl.textContent = "0";
  levelDisplay.textContent = currentTier.name;

  overlay.classList.add("hidden");
  summary.hidden = true;
  if (newRecordBanner) newRecordBanner.hidden = true;

  playFlapSound();
}

function getMedalInfo(finalScoreValue) {
  if (finalScoreValue >= 75) return { icon: "👑", name: "Diamond Crown" };
  if (finalScoreValue >= 50) return { icon: "💎", name: "Platinum Medal" };
  if (finalScoreValue >= 25) return { icon: "🥇", name: "Gold Medal" };
  if (finalScoreValue >= 10) return { icon: "🥈", name: "Silver Medal" };
  return { icon: "🥉", name: "Bronze Medal" };
}

function triggerGameOver() {
  if (gameState === "over") return;
  gameState = "over";

  playHitSound();

  // Impact Screen Shake
  canvasWrap.classList.add("shake");
  setTimeout(() => canvasWrap.classList.remove("shake"), 400);

  const isNewRecord = checkAndSaveHighScore();

  // Update Summary Modal
  finalScore.textContent = String(score);
  summaryBest.textContent = String(bestScore);
  summaryLevel.textContent = currentTier.name;

  const medal = getMedalInfo(score);
  medalIcon.textContent = medal.icon;
  medalName.textContent = medal.name;

  summary.hidden = false;
  if (newRecordBanner) newRecordBanner.hidden = !isNewRecord;

  overlayTitle.textContent = isNewRecord ? "🎉 New Record! 🎉" : "Game Over";
  overlayText.textContent = `You soared through ${score} obstacles with honor!`;
  tapIndicator.style.display = "none";
  startBtn.textContent = "Play Again";

  overlay.classList.remove("hidden");
}

function handleFlapInput() {
  initAudioContext();
  if (gameState === "idle" || gameState === "over") {
    startGame();
  } else if (gameState === "running") {
    bird.flap();
    playFlapSound();
  }
}

// --- Event Listeners ---
startBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

restartBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startGame();
});

flapBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  handleFlapInput();
});

canvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  handleFlapInput();
});

if (overlay) {
  overlay.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || e.target.closest("#summary")) return;
    e.preventDefault();
    handleFlapInput();
  });
}

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp" || e.key === "w" || e.key === "W") {
    e.preventDefault();
    handleFlapInput();
  }
});

// --- Main RAF Game Loop ---
let lastTime = performance.now();
function gameLoop(currentTime = performance.now()) {
  const dt = Math.min(0.05, (currentTime - lastTime) / 1000);
  lastTime = currentTime;

  update(dt);
  draw();

  requestAnimationFrame(gameLoop);
}

// Start Main Animation Loop
levelDisplay.textContent = currentTier.name;
requestAnimationFrame(gameLoop);
