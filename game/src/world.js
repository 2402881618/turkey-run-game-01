// Turkey Trot — the world the turkey runs through: three stages from the
// farmyard, through the cornfield, to the kitchen, then the forest gate.
// The world is generated in chunks ahead of the turkey and pruned behind it.
import { GROUND_Y, STAGE_LENGTH_M, METERS_PER_PIXEL, ESCAPE_DISTANCE_M } from './config.js';
import { makeRng, randomRange, randomPick, randomChance } from './random.js';

const CHUNK_PX = 620;
const PX_PER_METER = 1 / METERS_PER_PIXEL;

function chunkSeed(seed, chunkIndex) {
  // A stable hash of the chunk index, so decorations never flicker.
  let h = (seed ^ Math.imul(chunkIndex + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  return h >>> 0;
}

export function stageForDistance(distanceM) {
  return Math.min(2, Math.floor(distanceM / STAGE_LENGTH_M));
}

export class World {
  constructor(seed) {
    this.seed = seed;
    this.reset();
  }

  reset() {
    this.obstacles = []; // {kind, x, width, height, phase, period}
    this.pickups = []; // {kind, x, y, taken}
    this.hideouts = []; // {kind, x, width}
    this.decorations = []; // {kind, x, variant, scale}
    this.projectiles = []; // thrown carving knives {x, y, vx, vy, spin}
    this.generatedUpToX = 500;
    this.generatedChunk = 0;
  }

  distanceToWorldX(distanceM) {
    return distanceM * PX_PER_METER;
  }

  generateAhead(turkeyWorldX) {
    while (this.generatedUpToX < turkeyWorldX + 2200) {
      this.generateChunk(this.generatedChunk);
      this.generatedChunk += 1;
      this.generatedUpToX += CHUNK_PX;
    }
    const pruneBefore = turkeyWorldX - 900;
    this.obstacles = this.obstacles.filter((o) => o.x + o.width > pruneBefore);
    this.pickups = this.pickups.filter((p) => !p.taken && p.x > pruneBefore);
    this.hideouts = this.hideouts.filter((h) => h.x + h.width > pruneBefore);
    this.decorations = this.decorations.filter((d) => d.x > pruneBefore - 200);
    this.projectiles = this.projectiles.filter((p) => p.x > pruneBefore && p.y < 900);
  }

  generateChunk(chunkIndex) {
    const rng = makeRng(chunkSeed(this.seed, chunkIndex));
    const chunkStart = 500 + chunkIndex * CHUNK_PX;
    const distanceM = (chunkStart + CHUNK_PX / 2) * METERS_PER_PIXEL;
    const stage = stageForDistance(distanceM);
    if (chunkIndex === 0) {
      // A gentle opening: one fence to learn jumping, corn to collect.
      this.addObstacle('fence', chunkStart + 320, 46, 64);
      this.addPickup('corn', chunkStart + 180, GROUND_Y - 90);
      this.addPickup('corn', chunkStart + 230, GROUND_Y - 90);
      this.addHideout('haystack', chunkStart + 460, 120);
      return;
    }

    const hazardDensity = 0.55 + stage * 0.16;
    const cursor = chunkStart + randomRange(rng, 90, 180);
    let placed = 0;
    let x = cursor;
    while (x < chunkStart + CHUNK_PX - 90 && placed < 3) {
      if (randomChance(rng, hazardDensity)) {
        const kind = this.pickObstacleKind(rng, stage);
        const size = this.obstacleSize(kind, rng);
        this.addObstacle(kind, x, size.width, size.height);
        x += size.width + randomRange(rng, 170, 300);
        placed += 1;
      } else {
        x += randomRange(rng, 130, 240);
      }
    }
    // Pickups: a small arc of corn, sometimes a golden feather up high.
    const cornCount = 2 + Math.floor(rng() * 3);
    const cornBase = chunkStart + randomRange(rng, 60, 300);
    for (let i = 0; i < cornCount; i += 1) {
      this.addPickup('corn', cornBase + i * 52, GROUND_Y - 90 - Math.sin(i * 0.9) * 26);
    }
    if (randomChance(rng, 0.3)) {
      this.addPickup('feather', chunkStart + randomRange(rng, 120, 480), GROUND_Y - 210);
    }
    if (randomChance(rng, 0.16)) {
      this.addPickup('pie', chunkStart + randomRange(rng, 120, 480), GROUND_Y - 90);
    }
    // One hiding spot per chunk, so stealth is always an option.
    const hideKind = stage === 2 ? 'oven-shadow' : randomPick(rng, ['haystack', 'cornrow', 'haystack']);
    this.addHideout(hideKind, chunkStart + randomRange(rng, 60, 380), hideKind === 'cornrow' ? 170 : 120);
    // Scenery: pumpkins, trees, fences, a barn early on, kitchen windows late.
    const decorKinds = stage === 2
      ? ['pot-rack', 'pumpkin', 'pot-rack']
      : stage === 1
        ? ['corn-stalk', 'scarecrow-post', 'pumpkin']
        : ['tree', 'barn', 'pumpkin', 'fence-post'];
    const decorCount = 2 + Math.floor(rng() * 2);
    for (let i = 0; i < decorCount; i += 1) {
      this.decorations.push({
        kind: randomPick(rng, decorKinds),
        x: chunkStart + randomRange(rng, 20, CHUNK_PX - 40),
        variant: Math.floor(rng() * 3),
        scale: randomRange(rng, 0.85, 1.25),
      });
    }
  }

  pickObstacleKind(rng, stage) {
    if (stage === 0) return randomPick(rng, ['fence', 'bale', 'puddle', 'fence', 'bale']);
    if (stage === 1) return randomPick(rng, ['fence', 'bale', 'puddle', 'scarecrow', 'bale', 'fence']);
    return randomPick(rng, ['oven', 'pot', 'oven', 'puddle', 'pot', 'fence']);
  }

  obstacleSize(kind, rng) {
    switch (kind) {
      case 'fence': return { width: 44, height: 62 + Math.floor(rng() * 14) };
      case 'bale': return { width: 74, height: 66 };
      case 'puddle': return { width: 110 + Math.floor(rng() * 60), height: 14 };
      case 'scarecrow': return { width: 52, height: 108 };
      case 'oven': return { width: 96, height: 118 };
      case 'pot': return { width: 70, height: 58 };
      default: return { width: 50, height: 60 };
    }
  }

  addObstacle(kind, x, width, height) {
    this.obstacles.push({ kind, x, width, height, phase: Math.random() * Math.PI * 2, period: 1.6 + Math.random() * 0.9 });
  }

  addPickup(kind, x, y) {
    this.pickups.push({ kind, x, y, taken: false, bobPhase: Math.random() * Math.PI * 2 });
  }

  addHideout(kind, x, width) {
    this.hideouts.push({ kind, x, width });
  }

  spawnKnife(fromX, fromY, targetX, targetY) {
    // An arcing throw that lands on the target after KNIFE_FLIGHT_S seconds.
    const flightTime = 0.85;
    const gravity = 1500;
    const vx = (targetX - fromX) / flightTime;
    const vy = (targetY - fromY - 0.5 * gravity * flightTime * flightTime) / flightTime;
    this.projectiles.push({ x: fromX, y: fromY, vx, vy, spin: 0 });
  }

  updateProjectiles(dt) {
    for (const knife of this.projectiles) {
      knife.vy += 1500 * dt;
      knife.x += knife.vx * dt;
      knife.y += knife.vy * dt;
      knife.spin += dt * 10;
    }
    this.projectiles = this.projectiles.filter((k) => k.y < 940 && k.x < 6000);
  }

  isAtForestGate(distanceM) {
    return distanceM >= ESCAPE_DISTANCE_M;
  }
}
