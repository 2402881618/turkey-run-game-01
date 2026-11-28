// Turkey Trot — bootstrap: canvas, resize, input, the animation loop.
// The canvas is 1280x720 inside and scales to fit the window; the game
// itself never reads the window size, so screenshots are always 1280x720.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { Game } from './game.js';
import { Input } from './input.js';
import { applyShotStaging } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

function fitCanvasToWindow() {
  const scale = Math.min(window.innerWidth / CANVAS_WIDTH, window.innerHeight / CANVAS_HEIGHT);
  canvas.style.width = `${Math.floor(CANVAS_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvasToWindow);
fitCanvasToWindow();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const input = new Input(canvas);
const game = new Game(canvas, input, seed);
window.__game = game; // playtests and screenshots read state from here

const staged = applyShotStaging(game, params);
const statusLine = document.getElementById('status');
function announceState() {
  if (!statusLine) return;
  if (game.state === 'title') statusLine.textContent = 'Turkey Trot title screen. Press Space to start running.';
  else if (game.state === 'playing') statusLine.textContent = `Running: score ${game.score}, ${Math.floor(game.distanceM)} meters, ${game.turkey.hearts} hearts.`;
  else if (game.state === 'paused') statusLine.textContent = 'Paused.';
  else if (game.state === 'caught') statusLine.textContent = `Caught! Score ${game.score}. Press R to run again.`;
  else if (game.state === 'escaped') statusLine.textContent = `Escaped! Score ${game.score}. Press R to run again.`;
}

let lastTime = performance.now();
let announceTimer = 0;
function frameLoop(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;
  game.frame(dt);
  announceTimer += dt;
  if (announceTimer > 1) {
    announceTimer = 0;
    announceState();
  }
  window.requestAnimationFrame(frameLoop);
}

if (!staged) {
  window.requestAnimationFrame(frameLoop);
} else {
  // A staged screenshot: one frame is already rendered; keep looping so the
  // scene stays alive, but the frozen time keeps it deterministic.
  window.requestAnimationFrame(frameLoop);
}
