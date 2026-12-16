// Game flow for The Clockwork Conservatory: levels, timer, scoring,
// hints, misclick penalty, keyboard play and screenshot staging.

import { LEVELS, buildScene, twinObjects } from "./scenes.js";
import { drawScene } from "./render.js";
import { sound } from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvasA = $("canvasA"), canvasB = $("canvasB");
const ctxA = canvasA.getContext("2d"), ctxB = canvasB.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const game = {
  levelIndex: 0, scene: null, twin: [], mode: "title",
  score: 0, streak: 1, bestStreak: 1, mistakes: 0, hintsLeft: 3,
  timeLeft: 150, lastTickSecond: -1, hint: null, ripple: null,
  crosshair: null, startedAt: 0, totalFound: 0, frozen: false,
};

function fmt(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function remain() { return game.scene.differences.filter((d) => !d.found).length; }

let toastTimer = 0;
function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2100);
}

function updateHud() {
  const level = LEVELS[game.levelIndex];
  $("sceneName").textContent = `Scene ${game.levelIndex + 1} of ${LEVELS.length} · ${level.name}`;
  $("remain").textContent = remain();
  $("clock").textContent = fmt(game.timeLeft);
  $("clock").parentElement.classList.toggle("danger", game.timeLeft <= 20 && game.mode === "play");
  $("score").textContent = game.score.toLocaleString("en-US");
  $("streak").textContent = `×${game.streak}`;
  $("hintCount").textContent = game.hintsLeft;
  $("hintBtn").disabled = game.hintsLeft <= 0 || game.mode !== "play";
  const pips = $("pips");
  pips.innerHTML = "";
  game.scene.differences.forEach((d, i) => {
    const pip = document.createElement("span");
    pip.className = "pip" + (d.found ? " found" : "");
    pip.textContent = d.found ? "✓" : String(i + 1);
    pips.appendChild(pip);
  });
  const done = game.scene.differences.length - remain();
  $("progress").style.width = `${(game.levelIndex + done / game.scene.differences.length) / LEVELS.length * 100}%`;
}

function showOverlay(html) {
  const overlay = $("overlay");
  overlay.innerHTML = html ? `<div class="card">${html}</div>` : "";
  overlay.classList.toggle("show", Boolean(html));
  const btn = overlay.querySelector("button");
  if (btn) btn.addEventListener("click", () => btn.dataset.action && actions[btn.dataset.action]());
}

function loadLevel(index, keepScore = true) {
  game.levelIndex = index;
  game.scene = buildScene(index);
  game.twin = twinObjects(game.scene);
  game.timeLeft = LEVELS[index].seconds;
  game.hintsLeft = LEVELS[index].hints;
  game.streak = 1; game.hint = null; game.ripple = null;
  game.lastTickSecond = -1;
  if (!keepScore) { game.score = 0; game.mistakes = 0; game.totalFound = 0; game.bestStreak = 1; }
  updateHud();
}

function startLevel() {
  game.mode = "play";
  game.startedAt = performance.now();
  showOverlay("");
  $("instruction").textContent =
    `Find all ${game.scene.differences.length} differences. Click either picture — a wrong click costs 5 seconds.`;
  updateHud();
}

function titleScreen() {
  game.mode = "title";
  loadLevel(0, false);
  showOverlay(`
    <div class="eyebrow">A spot-the-difference game in eight scenes</div>
    <h2>Two pictures.<br>One is lying.</h2>
    <p class="big">The conservatory clock has split every scene into twins —
    almost identical, except for a handful of quiet changes.</p>
    <p>Click each difference on either picture before time runs out.
    Streaks multiply your score; a wrong click costs 5 seconds.</p>
    <button type="button" data-action="begin">Begin Scene 1</button>
    <p class="keys">Mouse or touch · Arrow keys + Enter · H hint · P pause · R restart</p>`);
}

function levelClear() {
  game.mode = "clear";
  const bonus = Math.ceil(game.timeLeft) * 10;
  game.score += bonus;
  sound.clear();
  const last = game.levelIndex === LEVELS.length - 1;
  updateHud();
  showOverlay(`
    <div class="eyebrow">Scene ${game.levelIndex + 1} complete</div>
    <h2>${last ? "Both moons agree: you win." : "Every lie, found."}</h2>
    <p class="big">Time bonus <strong>+${bonus}</strong> · Score <strong>${game.score.toLocaleString("en-US")}</strong></p>
    <p>${game.mistakes} wrong clicks so far · best streak ×${game.bestStreak}</p>
    ${last ? "" : `<p>Next: <strong>${LEVELS[game.levelIndex + 1].name}</strong> — ${LEVELS[game.levelIndex + 1].blurb}</p>`}
    <button type="button" data-action="${last ? "again" : "next"}">${last ? "Play again" : "Next scene"}</button>`);
}

function timeUp() {
  game.mode = "over";
  sound.over();
  const left = remain();
  showOverlay(`
    <div class="eyebrow">The clock wins this round</div>
    <h2>${left} difference${left === 1 ? "" : "s"} still hiding</h2>
    <p class="big">Score <strong>${game.score.toLocaleString("en-US")}</strong> ·
    found ${game.scene.differences.length - left} of ${game.scene.differences.length} in ${LEVELS[game.levelIndex].name}.</p>
    <p>The twin picture is patient. It will wait for a rematch.</p>
    <button type="button" data-action="retry">Retry this scene</button>
    <p class="keys">Press R to restart instantly</p>`);
}

const actions = {
  begin() { loadLevel(0, false); startLevel(); },
  next() { loadLevel(game.levelIndex + 1); startLevel(); },
  retry() { loadLevel(game.levelIndex); startLevel(); },
  again() { loadLevel(0, false); startLevel(); },
};

function pick(x, y, side) {
  if (game.mode !== "play") return;
  const now = performance.now();
  const hit = game.scene.differences.find(
    (d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.radius + 14);
  if (hit) {
    hit.found = true;
    hit.foundAt = now;
    game.totalFound++;
    const gained = 100 * game.streak;
    game.score += gained;
    sound.found(game.streak);
    toast(`${hit.label} · +${gained}${remain() ? ` · ${remain()} left` : ""}`);
    game.streak = Math.min(9, game.streak + 1);
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    if (game.hint && game.hint.diff === hit) game.hint = null;
    updateHud();
    if (remain() === 0) setTimeout(levelClear, 650);
    return;
  }
  const already = game.scene.differences.some(
    (d) => d.found && Math.hypot(d.x - x, d.y - y) <= d.radius + 14);
  if (already) { toast("Already found — keep looking"); return; }
  game.mistakes++;
  game.streak = 1;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  game.ripple = { x, y, side, at: now };
  sound.wrong();
  toast("Not a difference · −5 seconds");
  updateHud();
  if (game.timeLeft <= 0) timeUp();
}

function useHint() {
  if (game.mode !== "play" || game.hintsLeft <= 0) return;
  const open = game.scene.differences.filter((d) => !d.found);
  if (!open.length) return;
  const diff = open[Math.floor(Math.random() * open.length)];
  game.hintsLeft--;
  game.score = Math.max(0, game.score - 50);
  game.hint = { diff, until: performance.now() + 2600 };
  sound.hint();
  toast("Hint: watch the golden ring · −50");
  updateHud();
}

function togglePause() {
  if (game.mode === "play") {
    game.mode = "pause";
    showOverlay(`
      <div class="eyebrow">Paused</div><h2>The twins hold still.</h2>
      <p>${remain()} differences left · ${fmt(game.timeLeft)} on the clock.</p>
      <button type="button" data-action="resume">Resume</button>`);
    actions.resume = () => { game.mode = "play"; showOverlay(""); };
  } else if (game.mode === "pause") {
    game.mode = "play"; showOverlay("");
  }
}

function canvasPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1000,
    y: (event.clientY - rect.top) / rect.height * 700,
  };
}
canvasA.addEventListener("pointerdown", (e) => { const p = canvasPoint(e, canvasA); pick(p.x, p.y, "A"); });
canvasB.addEventListener("pointerdown", (e) => { const p = canvasPoint(e, canvasB); pick(p.x, p.y, "B"); });
$("hintBtn").addEventListener("click", useHint);
$("pauseBtn").addEventListener("click", togglePause);
$("restartBtn").addEventListener("click", () => { loadLevel(game.levelIndex); startLevel(); });
$("soundBtn").addEventListener("click", (e) => {
  e.target.textContent = sound.toggle() ? "Sound on" : "Sound off";
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "p" || key === "escape") togglePause();
  else if (key === "r" && game.mode !== "title") { loadLevel(game.levelIndex); startLevel(); }
  else if (key === "enter" && game.mode !== "play") {
    const btn = $("overlay").querySelector("button");
    if (btn) btn.click();
  } else if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
    if (!game.crosshair) game.crosshair = { x: 500, y: 350 };
    const step = event.shiftKey ? 64 : 28;
    if (key === "arrowup") game.crosshair.y -= step;
    if (key === "arrowdown") game.crosshair.y += step;
    if (key === "arrowleft") game.crosshair.x -= step;
    if (key === "arrowright") game.crosshair.x += step;
    game.crosshair.x = Math.min(985, Math.max(15, game.crosshair.x));
    game.crosshair.y = Math.min(685, Math.max(15, game.crosshair.y));
  } else if ((key === " " || key === "enter") && game.crosshair && game.mode === "play") {
    event.preventDefault();
    pick(game.crosshair.x, game.crosshair.y, "A");
  }
});

// Screenshot staging: ?shot=cover|harbour|night|clear renders a real
// mid-game state (some differences already found, several still hidden,
// counter visible) with the clock frozen.
function stageShot(name) {
  const stages = {
    cover: { level: 0, found: 2, score: 340, streak: 3, time: 104 },
    harbour: { level: 1, found: 3, score: 1120, streak: 4, time: 96 },
    night: { level: 6, found: 4, score: 3860, streak: 5, time: 121 },
    festival: { level: 7, found: 5, score: 5240, streak: 6, time: 143 },
  };
  const stage = stages[name] || stages.cover;
  loadLevel(stage.level, false);
  game.mode = "play";
  game.frozen = true;
  game.score = stage.score;
  game.streak = stage.streak;
  game.timeLeft = stage.time;
  game.scene.differences.slice(0, stage.found).forEach((d, i) => {
    d.found = true; d.foundAt = performance.now() - 900 - i * 120;
  });
  showOverlay("");
  $("instruction").textContent =
    `Find all ${game.scene.differences.length} differences. Click either picture — a wrong click costs 5 seconds.`;
  updateHud();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.mode === "play" && !game.frozen) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sound.tick();
      updateHud();
    }
    if (game.timeLeft <= 0) { game.timeLeft = 0; updateHud(); timeUp(); }
  }
  const stateA = { hint: game.hint, ripple: game.ripple, crosshair: game.crosshair, side: "A" };
  const stateB = { hint: game.hint, ripple: game.ripple, crosshair: null, side: "B" };
  drawScene(ctxA, game.scene, game.scene.objects, stateA, now);
  drawScene(ctxB, game.scene, game.twin, stateB, now);
  requestAnimationFrame(frame);
}

// Exposed for scripted playtests: the same state the player sees.
window.__conservatory = { game, pick, useHint, loadLevel, startLevel, LEVELS };

if (shot) stageShot(shot); else titleScreen();
requestAnimationFrame(frame);
