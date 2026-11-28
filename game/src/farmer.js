// Turkey Trot — the farmer: he chases, glances up to look for the turkey,
// sprints when he spots it, and searches the haystacks when it hides.
// The gap (px behind the turkey) is the race: at zero, you are dinner.
import {
  GROUND_Y, FARMER_START_GAP, FARMER_CATCH_GAP, FARMER_BASE_CLOSE,
  FARMER_SPRINT_CLOSE, FARMER_SEARCH_DRIFT, LOOK_EVERY_S, LOOK_DURATION_S,
  SPRINT_DURATION_S, KNIFE_EVERY_S, STUMBLE_GAP_COST,
} from './config.js';

export const FarmerMode = {
  CHASE: 'chase',
  LOOKING: 'looking',
  SPRINT: 'sprint',
  SEARCH: 'search',
};

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER_START_GAP;
    this.mode = FarmerMode.CHASE;
    this.lookTimer = LOOK_EVERY_S;
    this.lookTimeLeft = 0;
    this.sprintTimeLeft = 0;
    this.searchTimeLeft = 0;
    this.knifeTimer = KNIFE_EVERY_S;
    this.walkCycle = 0;
    this.spottedFlash = 0;
  }

  get screenX() {
    return 320 - this.gap;
  }

  get isCaught() {
    return this.gap <= FARMER_CATCH_GAP;
  }

  // One tick of the farmer's brain. Returns events for the game to sound.
  update(dt, turkey, stage) {
    const events = [];
    this.walkCycle += dt * 9;
    if (this.spottedFlash > 0) this.spottedFlash -= dt;

    if (this.mode === FarmerMode.SPRINT) {
      this.sprintTimeLeft -= dt;
      this.gap -= FARMER_SPRINT_CLOSE * dt;
      if (this.sprintTimeLeft <= 0) this.mode = FarmerMode.CHASE;
    } else if (this.mode === FarmerMode.SEARCH) {
      this.searchTimeLeft -= dt;
      this.gap += FARMER_SEARCH_DRIFT * dt;
      if (this.searchTimeLeft <= 0) {
        this.mode = FarmerMode.CHASE;
        this.lookTimer = LOOK_EVERY_S;
      }
    } else if (this.mode === FarmerMode.LOOKING) {
      this.lookTimeLeft -= dt;
      if (this.lookTimeLeft <= 0) {
        // The glance is over and the turkey was not seen: he goes back to
        // the chase, a little suspicious, and the gap stops growing.
        this.mode = FarmerMode.CHASE;
        this.lookTimer = LOOK_EVERY_S;
      }
    } else {
      // Chase: he gains a little whenever you are slow, and the gap eases
      // back when you run clean — the race stays tense, not hopeless.
      this.gap -= FARMER_BASE_CLOSE * dt;
      this.lookTimer -= dt;
      if (this.lookTimer <= 0) {
        this.mode = FarmerMode.LOOKING;
        this.lookTimeLeft = LOOK_DURATION_S;
        events.push('looking');
      }
    }

    // While the turkey hides, the farmer stops, scratches his head and
    // searches the nearest haystack instead of chasing.
    if (turkey.hidden && this.mode !== FarmerMode.SPRINT && this.mode !== FarmerMode.SEARCH) {
      this.mode = FarmerMode.SEARCH;
      this.searchTimeLeft = 2.2;
      events.push('searching');
    }

    // Knife throwing starts in the cornfield and gets keener in the kitchen.
    if (stage >= 1) {
      this.knifeTimer -= dt;
      if (this.knifeTimer <= 0) {
        this.knifeTimer = KNIFE_EVERY_S - stage * 0.8;
        events.push('throwKnife');
      }
    }

    this.gap = Math.max(0, Math.min(420, this.gap));
    return events;
  }

  // Called when a glance lands while the turkey is out in the open.
  spotTurkey() {
    if (this.mode !== FarmerMode.LOOKING) return false;
    this.mode = FarmerMode.SPRINT;
    this.sprintTimeLeft = SPRINT_DURATION_S;
    this.spottedFlash = 1.2;
    return true;
  }

  onTurkeyStumble() {
    this.gap = Math.max(0, this.gap - STUMBLE_GAP_COST);
  }

  onCornEaten() {
    this.gap = Math.min(420, this.gap + 7);
  }

  onDash() {
    this.gap = Math.min(420, this.gap + 16);
  }

  farmerY() {
    return GROUND_Y;
  }
}
