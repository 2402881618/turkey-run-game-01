// Turkey Trot — the HUD and the menu screens: title, pause, caught, escaped.
// All of it is drawn on the same canvas as the game, so the screenshots show
// a complete game: title, run with HUD, and an end screen with a restart.
import { CANVAS_WIDTH, CANVAS_HEIGHT, MAX_HEARTS, STAGE_NAMES, ESCAPE_DISTANCE_M } from './config.js';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function drawButton(ctx, input, x, y, width, height, label) {
  const hovered = input.isInside(x, y, width, height);
  ctx.fillStyle = hovered ? '#ffb347' : '#e07b28';
  roundRect(ctx, x, y, width, height, 12);
  ctx.fill();
  ctx.strokeStyle = '#5d2f10';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#2c1a10';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + width / 2, y + height / 2 + 1);
  return { x, y, width, height, hovered };
}

function drawHearts(ctx, hearts) {
  for (let i = 0; i < MAX_HEARTS; i += 1) {
    const x = 24 + i * 34;
    const y = 46;
    ctx.fillStyle = i < hearts ? '#d93a2b' : 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.bezierCurveTo(x - 12, y - 4, x - 6, y - 14, x, y - 6);
    ctx.bezierCurveTo(x + 6, y - 14, x + 12, y - 4, x, y + 8);
    ctx.fill();
  }
}

export function drawHUD(ctx, hud) {
  // Top bar.
  ctx.fillStyle = 'rgba(20, 10, 6, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 84);
  ctx.fillStyle = '#fff3c4';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`SCORE ${hud.score}`, 20, 32);
  drawHearts(ctx, hud.hearts);
  ctx.fillStyle = '#fff3c4';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`${Math.floor(hud.distanceM)} m  ·  ${STAGE_NAMES[hud.stage]}`, CANVAS_WIDTH / 2, 32);
  // Stage progress bar.
  const barX = CANVAS_WIDTH / 2 - 150;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  roundRect(ctx, barX, 46, 300, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#ffd24d';
  const progress = Math.min(1, hud.distanceM / ESCAPE_DISTANCE_M);
  roundRect(ctx, barX, 46, 300 * progress, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('TO THE FOREST GATE', CANVAS_WIDTH / 2, 76);
  // Farmer gap meter, top right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px Georgia, serif';
  const gapLabel = hud.farmerGap <= 60 ? 'FARMER IS CLOSE!' : `FARMER ${Math.round(hud.farmerGap / 10)}m BEHIND`;
  ctx.fillStyle = hud.farmerGap <= 60 ? '#ff6b4a' : '#fff3c4';
  ctx.fillText(gapLabel, CANVAS_WIDTH - 20, 32);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  roundRect(ctx, CANVAS_WIDTH - 220, 42, 200, 12, 6);
  ctx.fill();
  ctx.fillStyle = hud.farmerGap <= 60 ? '#ff6b4a' : '#7fae4c';
  roundRect(ctx, CANVAS_WIDTH - 220, 42, 200 * Math.min(1, hud.farmerGap / 420), 12, 6);
  ctx.fill();
  // Stamina bar, bottom left.
  ctx.fillStyle = 'rgba(20, 10, 6, 0.55)';
  roundRect(ctx, 16, CANVAS_HEIGHT - 46, 180, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#7fc4ff';
  roundRect(ctx, 22, CANVAS_HEIGHT - 40, 168 * (hud.stamina / 100), 14, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('DASH (Shift)', 22, CANVAS_HEIGHT - 52);
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 243, 196, 0.8)';
  ctx.fillText(hud.muted ? 'M: sound OFF' : 'M: sound on · P: pause', CANVAS_WIDTH - 16, CANVAS_HEIGHT - 20);

  if (hud.spottedFlash > 0) {
    ctx.fillStyle = 'rgba(20, 10, 6, 0.6)';
    roundRect(ctx, CANVAS_WIDTH / 2 - 260, 132, 520, 92, 12);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 107, 74, ${Math.min(1, hud.spottedFlash)})`;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPOTTED!', CANVAS_WIDTH / 2, 170);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('RUN! He is sprinting!', CANVAS_WIDTH / 2, 202);
  } else if (hud.farmerLooking) {
    ctx.fillStyle = 'rgba(20, 10, 6, 0.6)';
    roundRect(ctx, CANVAS_WIDTH / 2 - 260, hud.banner ? 168 : 118, 520, 44, 12);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('He is looking… HIDE! (hold ↓)', CANVAS_WIDTH / 2, hud.banner ? 198 : 148);
  }
  if (hud.banner) {
    ctx.fillStyle = 'rgba(20, 10, 6, 0.6)';
    roundRect(ctx, CANVAS_WIDTH / 2 - 260, 118, 520, 44, 12);
    ctx.fill();
    ctx.fillStyle = '#ffd24d';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(hud.banner, CANVAS_WIDTH / 2, 148);
  }
}

function drawPanel(ctx, x, y, width, height) {
  ctx.fillStyle = 'rgba(28, 14, 6, 0.82)';
  roundRect(ctx, x, y, width, height, 18);
  ctx.fill();
  ctx.strokeStyle = '#e07b28';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitleScreen(ctx, input, time, bestScore) {
  ctx.fillStyle = 'rgba(28, 14, 6, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawPanel(ctx, 240, 90, 800, 540);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24d';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('TURKEY TROT', CANVAS_WIDTH / 2, 190);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'italic bold 30px Georgia, serif';
  ctx.fillText('Thanksgiving Escape', CANVAS_WIDTH / 2, 236);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('You are the turkey. Dinner is at six. The farmer disagrees.', CANVAS_WIDTH / 2, 286);
  ctx.fillText('Run 900 m from the farmyard, through the cornfield,', CANVAS_WIDTH / 2, 318);
  ctx.fillText('past the kitchen ovens — and out the forest gate.', CANVAS_WIDTH / 2, 346);
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillStyle = '#ffd24d';
  ctx.fillText('SPACE / ↑ jump · ↓ hide in hay & corn · Shift dash · ← → nudge', CANVAS_WIDTH / 2, 402);
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('Eat corn to pull ahead. Dodge the carving knives.', CANVAS_WIDTH / 2, 432);
  ctx.fillText('When he looks up, hide — or he will sprint after you.', CANVAS_WIDTH / 2, 460);
  if (bestScore > 0) {
    ctx.fillStyle = '#ffd24d';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(`Best escape so far: ${bestScore} points`, CANVAS_WIDTH / 2, 496);
  }
  const button = drawButton(ctx, input, CANVAS_WIDTH / 2 - 130, 520, 260, 62, '▶  START RUNNING');
  ctx.fillStyle = 'rgba(255, 243, 196, 0.75)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('or press SPACE', CANVAS_WIDTH / 2, 612);
  void time;
  return { startButton: button };
}

export function drawPausedScreen(ctx, input) {
  ctx.fillStyle = 'rgba(20, 10, 6, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawPanel(ctx, 390, 230, 500, 260);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('Paused', CANVAS_WIDTH / 2, 310);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The turkey is catching its breath.', CANVAS_WIDTH / 2, 352);
  ctx.fillText('P or click below to keep running.', CANVAS_WIDTH / 2, 382);
  const button = drawButton(ctx, input, CANVAS_WIDTH / 2 - 110, 410, 220, 54, 'RESUME');
  return { resumeButton: button };
}

export function drawEndScreen(ctx, input, result) {
  ctx.fillStyle = 'rgba(20, 10, 6, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawPanel(ctx, 290, 110, 700, 500);
  ctx.textAlign = 'center';
  if (result.escaped) {
    ctx.fillStyle = '#7fae4c';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('ESCAPED!', CANVAS_WIDTH / 2, 200);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('Through the forest gate — no turkey dinner tonight.', CANVAS_WIDTH / 2, 244);
  } else {
    ctx.fillStyle = '#ff6b4a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('CAUGHT!', CANVAS_WIDTH / 2, 200);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('The farmer got you… dinner is at six after all.', CANVAS_WIDTH / 2, 244);
  }
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillStyle = '#ffd24d';
  ctx.fillText(`Score: ${result.score}`, CANVAS_WIDTH / 2, 310);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`Distance: ${Math.floor(result.distanceM)} m of ${ESCAPE_DISTANCE_M} m`, CANVAS_WIDTH / 2, 348);
  ctx.fillText(`Corn eaten: ${result.corn}  ·  Best: ${result.bestScore}`, CANVAS_WIDTH / 2, 382);
  if (result.newBest) {
    ctx.fillStyle = '#ffd24d';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('★ New best escape! ★', CANVAS_WIDTH / 2, 420);
  }
  const button = drawButton(ctx, input, CANVAS_WIDTH / 2 - 130, 460, 260, 62, '↻  RUN AGAIN');
  ctx.fillStyle = 'rgba(255, 243, 196, 0.75)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('or press R / SPACE', CANVAS_WIDTH / 2, 552);
  return { restartButton: button };
}
