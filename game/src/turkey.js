// Turkey Trot — the player: a turkey that runs, jumps, dashes and hides.
// Screen x stays near TURKEY_X; the world scrolls. worldX is the truth.
import {
  GRAVITY, GROUND_Y, JUMP_VELOCITY, RUN_SPEED, SPEED_PER_STAGE,
  DASH_MULTIPLIER, DASH_TIME, DASH_COST, STAMINA_REGEN, TURKEY_X,
} from './config.js';

export class TurkeyPlayer {
  constructor() {
    this.reset();
  }

  reset() {
    this.worldX = 0;
    this.screenOffset = 0; // small ←/→ adjustment, -60..+80 px
    this.y = GROUND_Y; // feet position
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.hidden = false; // inside a hideout while holding down
    this.dashTimeLeft = 0;
    this.stamina = 100;
    this.hearts = 3;
    this.invulnTimeLeft = 0;
    this.runCycle = 0; // drives the leg animation
    this.facing = 1;
    this.speedFactor = 1; // puddles drag this below 1 for a moment
  }

  get screenX() {
    return TURKEY_X + this.screenOffset;
  }

  get height() {
    return this.ducking ? 42 : 74;
  }

  get width() {
    return 62;
  }

  get speed() {
    return RUN_SPEED;
  }

  update(dt, input, stage, isHiddenNow) {
    const targetSpeed = (RUN_SPEED + stage * SPEED_PER_STAGE) * (this.dashTimeLeft > 0 ? DASH_MULTIPLIER : 1) * this.speedFactor;
    this.worldX += targetSpeed * dt;
    this.runCycle += dt * (this.onGround ? targetSpeed / 34 : 4);

    if (this.dashTimeLeft > 0) this.dashTimeLeft -= dt;
    this.stamina = Math.min(100, this.stamina + STAMINA_REGEN * dt);
    if (this.invulnTimeLeft > 0) this.invulnTimeLeft -= dt;

    // Nudge left/right within a small band; the farmer gap is the real race.
    if (input.moveLeft) this.screenOffset = Math.max(-60, this.screenOffset - 260 * dt);
    if (input.moveRight) this.screenOffset = Math.min(80, this.screenOffset + 260 * dt);

    this.ducking = input.hiding && this.onGround;
    this.hidden = isHiddenNow && this.ducking;

    if (input.jumpPressed && this.onGround && !this.ducking) {
      this.vy = JUMP_VELOCITY;
      this.onGround = false;
      return 'jumped';
    }
    if (input.dashPressed && this.stamina >= DASH_COST && this.dashTimeLeft <= 0) {
      this.stamina -= DASH_COST;
      this.dashTimeLeft = DASH_TIME;
      return 'dashed';
    }

    if (!this.onGround) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.onGround = true;
      }
    }
    return null;
  }

  // Feet rectangle used for obstacle collisions.
  bodyBox() {
    return {
      x: this.worldX - this.width / 2,
      y: this.y - this.height,
      width: this.width,
      height: this.height,
    };
  }

  takeHit() {
    if (this.invulnTimeLeft > 0) return false;
    this.hearts -= 1;
    this.invulnTimeLeft = 1.5;
    return true;
  }

  get isInvulnerable() {
    return this.invulnTimeLeft > 0;
  }
}
