// Turkey Trot — screenshot staging (?shot=...&seed=N).
// Each shot builds a real game state through the game's own code and renders
// one frame of it: nothing here draws a fake picture. The playtest script
// drives the same states by actually playing; these are only shortcuts so
// the four screenshots are deterministic.
import { GROUND_Y, METERS_PER_PIXEL } from './config.js';
import { World } from './world.js';

function placeTurkeyForShot(game, distanceM, options = {}) {
  const turkey = game.turkey;
  turkey.worldX = distanceM / METERS_PER_PIXEL;
  turkey.y = options.airborne ? GROUND_Y - 130 : GROUND_Y;
  turkey.vy = 0;
  turkey.onGround = !options.airborne;
  turkey.hearts = options.hearts ?? 3;
  turkey.stamina = options.stamina ?? 100;
  game.world.generateAhead(turkey.worldX);
  game.stage = options.stage ?? 0;
  game.score = options.score ?? Math.floor(distanceM * 10);
  game.bonusScore = 0;
  game.cornEaten = options.corn ?? 0;
  game.farmer.gap = options.farmerGap ?? 130;
  game.farmer.mode = 'chase';
}

export function applyShotStaging(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') ?? 1) || 1;
  game.seed = seed;
  game.world = new World(seed);
  game.time = 6.0;
  game.timeFrozen = true;

  if (shot === 'start') {
    game.state = 'title';
    game.bestScore = 4250;
    game.world.generateAhead(0);
  } else if (shot === 'play') {
    game.state = 'playing';
    placeTurkeyForShot(game, 132, { airborne: true, score: 1480, corn: 4, farmerGap: 128, stage: 0 });
    // A fence to jump and corn to eat, right in front of the turkey.
    game.world.addObstacle('fence', game.turkey.worldX + 430, 46, 66);
    game.world.addPickup('corn', game.turkey.worldX + 250, GROUND_Y - 90);
    game.world.addPickup('corn', game.turkey.worldX + 300, GROUND_Y - 110);
    game.world.addHideout('haystack', game.turkey.worldX + 620, 120);
    game.banner = '';
    game.bannerTimeLeft = 0;
  } else if (shot === 'kitchen') {
    game.state = 'playing';
    placeTurkeyForShot(game, 648, { score: 6890, corn: 15, hearts: 2, stamina: 62, farmerGap: 74, stage: 2 });
    game.world.addObstacle('oven', game.turkey.worldX + 400, 96, 118);
    game.world.addObstacle('pot', game.turkey.worldX + 640, 70, 58);
    game.world.spawnKnife(game.turkey.worldX - 260, GROUND_Y - 120, game.turkey.worldX + 60, GROUND_Y - 70);
    game.banner = 'Stage 3 — The Kitchen';
    game.bannerTimeLeft = 99;
    game.farmer.mode = 'looking';
    game.farmer.lookTimeLeft = 0.8;
  } else if (shot === 'end') {
    game.state = 'escaped';
    game.stateTime = 1;
    game.score = 9840;
    game.bestScore = 9840;
    game.endResult = {
      escaped: true,
      score: 9840,
      distanceM: 900,
      corn: 21,
      bestScore: 9840,
      newBest: true,
    };
    placeTurkeyForShot(game, 900, { score: 9840, corn: 21, stage: 2 });
  } else {
    return false;
  }

  game.render();
  window.__shotReady = true;
  return true;
}
