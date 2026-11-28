// Turkey Trot — the game itself: state machine, loop, collisions, scoring.
// States: title → playing ⇄ paused → caught / escaped, then back to playing.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, STAGE_NAMES,
  ESCAPE_DISTANCE_M, METERS_PER_PIXEL, CORN_SCORE, FEATHER_SCORE,
  PIE_HEAL_SCORE, STAGE_CLEAR_BONUS, MAX_HEARTS,
} from './config.js';
import { TurkeyPlayer } from './turkey.js';
import { Farmer, FarmerMode } from './farmer.js';
import { World, stageForDistance } from './world.js';
import { SoundBank } from './audio.js';
import {
  drawBackground, drawHideout, drawObstacle, drawPickup, drawKnifeProjectile,
  drawTurkey, drawFarmer, drawForestGate, drawFallingLeaves,
} from './render.js';
import { drawHUD, drawTitleScreen, drawPausedScreen, drawEndScreen } from './hud.js';

const BEST_KEY = 'turkey-trot-best-score';

export class Game {
  constructor(canvas, input, seed = 1) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.seed = seed;
    this.sounds = new SoundBank();
    this.turkey = new TurkeyPlayer();
    this.farmer = new Farmer();
    this.world = new World(seed);
    this.state = 'title';
    this.time = 0;
    this.timeFrozen = false;
    this.score = 0;
    this.bonusScore = 0;
    this.cornEaten = 0;
    this.stage = 0;
    this.banner = '';
    this.bannerTimeLeft = 0;
    this.stateTime = 0;
    this.bestScore = this.loadBestScore();
    this.endResult = null;
    this.lastButtons = {};
    this.puddleSlow = 0;
  }

  loadBestScore() {
    try {
      return Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
    } catch {
      return 0;
    }
  }

  saveBestScore() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.bestScore));
    } catch {
      // Private mode or no storage: the best score just lives for the session.
    }
  }

  get distanceM() {
    return this.turkey.worldX * METERS_PER_PIXEL;
  }

  get cameraX() {
    return this.turkey.worldX - 320;
  }

  startRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset();
    this.score = 0;
    this.bonusScore = 0;
    this.cornEaten = 0;
    this.stage = 0;
    this.banner = 'Stage 1 — The Farmyard';
    this.bannerTimeLeft = 2.2;
    this.state = 'playing';
    this.stateTime = 0;
    this.endResult = null;
    this.sounds.unlock();
    this.sounds.startMusic();
    this.sounds.gobble();
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.stateTime = 0;
    const finalScore = this.score;
    const newBest = finalScore > this.bestScore;
    if (newBest) {
      this.bestScore = finalScore;
      this.saveBestScore();
    }
    this.endResult = {
      escaped,
      score: finalScore,
      distanceM: this.distanceM,
      corn: this.cornEaten,
      bestScore: this.bestScore,
      newBest,
    };
    this.sounds.stopMusic();
    if (escaped) this.sounds.playEscaped();
    else this.sounds.playCaught();
  }

  update(dt) {
    this.stateTime += dt;
    if (this.input.mutePressed) {
      const muted = this.sounds.toggleMute();
      void muted;
    }

    if (this.state === 'title') {
      this.time += dt;
      this.world.generateAhead(1200);
      if (this.input.jumpPressed || this.input.restartPressed) {
        this.startRun();
      } else if (this.input.consumeClick()) {
        const button = this.lastButtons.startButton;
        if (button && this.input.isInside(button.x, button.y, button.width, button.height)) this.startRun();
      }
      return;
    }

    if (this.state === 'paused') {
      if (this.input.pausePressed) {
        this.state = 'playing';
      } else if (this.input.consumeClick()) {
        const button = this.lastButtons.resumeButton;
        if (button && this.input.isInside(button.x, button.y, button.width, button.height)) this.state = 'playing';
      }
      return;
    }

    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.stateTime > 0.6 && this.input.restartPressed) {
        this.startRun();
      } else if (this.stateTime > 0.6 && this.input.consumeClick()) {
        const button = this.lastButtons.restartButton;
        if (button && this.input.isInside(button.x, button.y, button.width, button.height)) this.startRun();
      }
      return;
    }

    // Playing.
    if (this.input.pausePressed) {
      this.state = 'paused';
      this.stateTime = 0;
      return;
    }
    this.time += dt;
    if (this.bannerTimeLeft > 0) this.bannerTimeLeft -= dt;
    if (this.puddleSlow > 0) this.puddleSlow -= dt;

    const turkey = this.turkey;
    const stage = stageForDistance(this.distanceM);
    if (stage !== this.stage) {
      this.stage = stage;
      this.bonusScore += STAGE_CLEAR_BONUS;
      this.banner = `Stage ${stage + 1} — ${STAGE_NAMES[stage]}`;
      this.bannerTimeLeft = 2.4;
      this.sounds.playStageClear();
    }

    // Is the turkey hiding right now? Inside a hideout while holding down.
    const inHideout = this.world.hideouts.some(
      (h) => turkey.worldX > h.x && turkey.worldX < h.x + h.width,
    );
    turkey.speedFactor = this.puddleSlow > 0 ? 0.55 : 1;
    const action = turkey.update(dt, this.input, stage, inHideout);
    if (action === 'jumped') this.sounds.playJump();
    if (action === 'dashed') {
      this.sounds.playDash();
      this.farmer.onDash();
    }

    const farmerEvents = this.farmer.update(dt, turkey, stage);
    for (const event of farmerEvents) {
      if (event === 'looking') {
        // A glance lands: seen in the open means a sprint.
        if (!turkey.hidden && turkey.onGround) {
          if (this.farmer.spotTurkey()) this.sounds.playSpotted();
        }
      } else if (event === 'throwKnife') {
        const fromX = turkey.worldX - this.farmer.gap;
        this.world.spawnKnife(fromX, GROUND_Y - 90, turkey.worldX + 40, GROUND_Y - 60);
        this.sounds.tone({ frequency: 700, endFrequency: 300, duration: 0.12, type: 'square', volume: 0.06 });
      }
    }

    this.world.generateAhead(turkey.worldX);
    this.world.updateProjectiles(dt);
    this.checkPickups();
    this.checkObstacles();
    this.checkKnives();

    this.score = Math.floor(this.distanceM * 10) + this.bonusScore;

    if (this.world.isAtForestGate(this.distanceM)) {
      this.endRun(true);
      return;
    }
    if (this.farmer.isCaught || turkey.hearts <= 0) {
      this.endRun(false);
    }
  }

  checkPickups() {
    const box = this.turkey.bodyBox();
    for (const pickup of this.world.pickups) {
      if (pickup.taken) continue;
      const dx = Math.abs(pickup.x - (box.x + box.width / 2));
      const dy = Math.abs(pickup.y - (box.y + box.height / 2));
      if (dx < 44 && dy < 56) {
        pickup.taken = true;
        if (pickup.kind === 'corn') {
          this.cornEaten += 1;
          this.bonusScore += CORN_SCORE;
          this.farmer.onCornEaten();
          this.sounds.playPickup();
        } else if (pickup.kind === 'feather') {
          this.bonusScore += FEATHER_SCORE;
          this.turkey.stamina = 100;
          this.sounds.playFeather();
        } else {
          this.bonusScore += PIE_HEAL_SCORE;
          this.turkey.hearts = Math.min(MAX_HEARTS, this.turkey.hearts + 1);
          this.sounds.playPickup();
        }
      }
    }
  }

  checkObstacles() {
    const box = this.turkey.bodyBox();
    const feetY = this.turkey.y;
    for (const obstacle of this.world.obstacles) {
      if (obstacle.x > this.turkey.worldX + 120 || obstacle.x + obstacle.width < this.turkey.worldX - 120) continue;
      const overlapsX = box.x + box.width > obstacle.x + 6 && box.x < obstacle.x + obstacle.width - 6;
      if (!overlapsX) continue;
      if (obstacle.kind === 'puddle') {
        if (this.turkey.onGround) this.puddleSlow = 0.45;
        continue;
      }
      const top = GROUND_Y - obstacle.height;
      // Cleared it if the turkey's feet are above the top (with a little grace).
      if (feetY < top + 14) continue;
      if (this.turkey.takeHit()) {
        this.farmer.onTurkeyStumble();
        this.sounds.playStumble();
      }
    }
  }

  checkKnives() {
    const box = this.turkey.bodyBox();
    const remaining = [];
    for (const knife of this.world.projectiles) {
      const hitX = knife.x > box.x - 8 && knife.x < box.x + box.width + 8;
      const hitY = knife.y > box.y - 6 && knife.y < box.y + box.height + 6;
      if (hitX && hitY) {
        if (this.turkey.takeHit()) {
          this.farmer.onTurkeyStumble();
          this.sounds.playStumble();
        }
        continue;
      }
      if (knife.y < GROUND_Y - 2) remaining.push(knife);
    }
    this.world.projectiles = remaining;
  }

  render() {
    const ctx = this.ctx;
    const stage = this.state === 'title' ? 0 : stageForDistance(this.distanceM);
    const cameraX = this.state === 'title' ? this.time * 24 : this.cameraX;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    drawBackground(ctx, stage, cameraX, this.time);
    drawFallingLeaves(ctx, cameraX, this.time);

    // World-space things, drawn back to front.
    const toScreen = (worldX) => worldX - cameraX;
    // Only the nearest hiding spot ahead of the turkey gets its hint label,
    // so the labels never pile up on each other.
    let nearestHideout = null;
    let nearestHideoutDistance = Infinity;
    for (const hideout of this.world.hideouts) {
      const ahead = hideout.x + hideout.width - this.turkey.worldX;
      if (ahead > -40 && ahead < nearestHideoutDistance) {
        nearestHideout = hideout;
        nearestHideoutDistance = ahead;
      }
    }
    for (const hideout of this.world.hideouts) {
      const sx = toScreen(hideout.x);
      if (sx > -220 && sx < CANVAS_WIDTH + 60) drawHideout(ctx, hideout, sx, hideout === nearestHideout);
    }
    for (const decoration of this.world.decorations) {
      const sx = toScreen(decoration.x);
      if (sx > -160 && sx < CANVAS_WIDTH + 60) this.drawDecoration(ctx, decoration, sx);
    }
    for (const obstacle of this.world.obstacles) {
      const sx = toScreen(obstacle.x);
      if (sx > -220 && sx < CANVAS_WIDTH + 120) drawObstacle(ctx, obstacle, sx, this.time);
    }
    for (const pickup of this.world.pickups) {
      if (pickup.taken) continue;
      const sx = toScreen(pickup.x);
      if (sx > -60 && sx < CANVAS_WIDTH + 60) drawPickup(ctx, pickup, sx, this.time);
    }
    for (const knife of this.world.projectiles) {
      const sx = toScreen(knife.x);
      if (sx > -60 && sx < CANVAS_WIDTH + 60) drawKnifeProjectile(ctx, knife, sx);
    }
    if (this.distanceM > ESCAPE_DISTANCE_M - 60) {
      drawForestGate(ctx, toScreen(this.world.distanceToWorldX(ESCAPE_DISTANCE_M)), this.time);
    }

    // The farmer and the turkey, with a title-screen cameo for both.
    // The cameo stands clear of the centred title panel (240..1040).
    if (this.state === 'title') {
      const idleTurkey = { ...this.turkey, screenX: 1150, y: GROUND_Y, ducking: false, hidden: false, onGround: true, runCycle: 0, dashTimeLeft: 0, isInvulnerable: false };
      const idleFarmer = { ...this.farmer, screenX: 120, walkCycle: this.time * 2, mode: FarmerMode.CHASE };
      drawFarmer(ctx, idleFarmer, this.time);
      drawTurkey(ctx, idleTurkey, this.time);
    } else {
      drawFarmer(ctx, this.farmer, this.time);
      drawTurkey(ctx, this.turkey, this.time);
    }

    if (this.state === 'playing' || this.state === 'paused') {
      drawHUD(ctx, {
        score: this.score,
        distanceM: this.distanceM,
        stage,
        hearts: this.turkey.hearts,
        farmerGap: this.farmer.gap,
        stamina: this.turkey.stamina,
        muted: this.sounds.muted,
        spottedFlash: this.farmer.spottedFlash,
        farmerLooking: this.farmer.mode === FarmerMode.LOOKING,
        banner: this.bannerTimeLeft > 0 ? this.banner : '',
      });
    }
    if (this.state === 'title') {
      this.lastButtons = drawTitleScreen(ctx, this.input, this.time, this.bestScore);
    } else if (this.state === 'paused') {
      this.lastButtons = drawPausedScreen(ctx, this.input);
    } else if ((this.state === 'caught' || this.state === 'escaped') && this.endResult) {
      this.lastButtons = drawEndScreen(ctx, this.input, this.endResult);
    }
  }

  drawDecoration(ctx, decoration, screenX) {
    const s = decoration.scale;
    if (decoration.kind === 'tree') {
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(screenX - 6 * s, GROUND_Y - 120 * s, 12 * s, 120 * s);
      ctx.fillStyle = decoration.variant === 0 ? '#c96f2e' : decoration.variant === 1 ? '#d9a83c' : '#8a5a2e';
      ctx.beginPath();
      ctx.arc(screenX, GROUND_Y - 140 * s, 44 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (decoration.kind === 'barn') {
      ctx.fillStyle = '#a03a28';
      ctx.fillRect(screenX - 70 * s, GROUND_Y - 130 * s, 140 * s, 130 * s);
      ctx.fillStyle = '#7d241c';
      ctx.beginPath();
      ctx.moveTo(screenX - 82 * s, GROUND_Y - 128 * s);
      ctx.lineTo(screenX, GROUND_Y - 180 * s);
      ctx.lineTo(screenX + 82 * s, GROUND_Y - 128 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2e3c2';
      ctx.fillRect(screenX - 22 * s, GROUND_Y - 84 * s, 44 * s, 84 * s);
      ctx.strokeStyle = '#7d241c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(screenX - 22 * s, GROUND_Y - 42 * s);
      ctx.lineTo(screenX + 22 * s, GROUND_Y - 42 * s);
      ctx.moveTo(screenX, GROUND_Y - 84 * s);
      ctx.lineTo(screenX, GROUND_Y);
      ctx.stroke();
    } else if (decoration.kind === 'pumpkin') {
      ctx.fillStyle = '#e07b28';
      ctx.beginPath();
      ctx.ellipse(screenX, GROUND_Y - 14 * s, 20 * s, 15 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d8a35';
      ctx.fillRect(screenX - 2 * s, GROUND_Y - 34 * s, 5 * s, 10 * s);
    } else if (decoration.kind === 'corn-stalk') {
      ctx.strokeStyle = '#4e7d2e';
      ctx.lineWidth = 6 * s;
      ctx.beginPath();
      ctx.moveTo(screenX, GROUND_Y);
      ctx.quadraticCurveTo(screenX + 8 * s, GROUND_Y - 90 * s, screenX + 4 * s, GROUND_Y - 170 * s);
      ctx.stroke();
    } else if (decoration.kind === 'scarecrow-post') {
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(screenX - 3 * s, GROUND_Y - 90 * s, 6 * s, 90 * s);
    } else if (decoration.kind === 'fence-post') {
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(screenX - 4 * s, GROUND_Y - 46 * s, 8 * s, 46 * s);
    } else if (decoration.kind === 'window') {
      ctx.fillStyle = '#2c1a10';
      ctx.fillRect(screenX - 50 * s, GROUND_Y - 300 * s, 100 * s, 130 * s);
      ctx.fillStyle = '#ffcf7d';
      ctx.fillRect(screenX - 42 * s, GROUND_Y - 292 * s, 84 * s, 114 * s);
    } else if (decoration.kind === 'pot-rack') {
      ctx.strokeStyle = '#2c1a10';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(screenX - 40 * s, 60);
      ctx.lineTo(screenX + 40 * s, 60);
      ctx.stroke();
      ctx.fillStyle = '#33333c';
      ctx.beginPath();
      ctx.ellipse(screenX, 96, 22 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  frame(dt) {
    if (!this.timeFrozen) this.update(dt);
    this.render();
    this.input.endFrame();
  }
}
