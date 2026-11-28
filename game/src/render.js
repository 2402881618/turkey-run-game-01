// Turkey Trot — every picture in the game is drawn here, in code, with the
// canvas: the turkey, the farmer, the farm, the kitchen, and all the things
// to jump over, hide in, or eat. No image files are shipped at all.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y } from './config.js';

const STAGE_SKY = [
  ['#ffd98a', '#ff9e5e', '#c96f2e'], // farmyard: late afternoon
  ['#ffb347', '#f4843a', '#8f5a2b'], // cornfield: golden hour
  ['#7a4a2b', '#5d2f1d', '#3a1c10'], // kitchen: warm indoors
];
const STAGE_GROUND = ['#8a5a2e', '#7c4f26', '#6b4226'];
const STAGE_GRASS = ['#7fae4c', '#c9a227', '#4a3220'];

export function drawBackground(ctx, stage, scrollX, time) {
  const sky = STAGE_SKY[stage];
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, sky[0]);
  gradient.addColorStop(0.62, sky[1]);
  gradient.addColorStop(1, sky[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y + 4);

  if (stage < 2) {
    drawSun(ctx, time);
    drawClouds(ctx, scrollX, time);
    drawHills(ctx, stage, scrollX);
  } else {
    drawKitchenWall(ctx, scrollX, time);
  }
  drawGround(ctx, stage, scrollX);
}

function drawSun(ctx, time) {
  const bob = Math.sin(time * 0.4) * 6;
  const x = 1080;
  const y = 118 + bob;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 120);
  glow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
  glow.addColorStop(1, 'rgba(255, 236, 170, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 120, y - 120, 240, 240);
  ctx.fillStyle = '#ffdf6e';
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.fill();
}

function drawClouds(ctx, scrollX, time) {
  ctx.fillStyle = 'rgba(255, 244, 214, 0.85)';
  for (let i = 0; i < 5; i += 1) {
    const baseX = i * 340 + 80;
    const x = (((baseX - scrollX * 0.18) % 1500) + 1500) % 1500 - 110;
    const y = 70 + (i % 3) * 46 + Math.sin(time * 0.5 + i) * 4;
    ctx.beginPath();
    ctx.ellipse(x, y, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34, y + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 36, y + 7, 40, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, stage, scrollX) {
  ctx.fillStyle = stage === 0 ? '#6d8f3e' : '#a07d22';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS_WIDTH; x += 16) {
    const worldX = x + scrollX * 0.32;
    const y = GROUND_Y - 46 - Math.sin(worldX * 0.004) * 26 - Math.sin(worldX * 0.011) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawKitchenWall(ctx, scrollX, time) {
  // Checkered wallpaper and a window with evening light.
  ctx.fillStyle = '#8a4a30';
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);
  ctx.fillStyle = 'rgba(255, 220, 170, 0.10)';
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      if ((row + col) % 2 === 0) ctx.fillRect(col * 86, row * 86, 86, 86);
    }
  }
  const windowX = (((900 - scrollX * 0.12) % 1600) + 1600) % 1600 - 160;
  ctx.fillStyle = '#2c1a10';
  ctx.fillRect(windowX, 90, 170, 210);
  ctx.fillStyle = '#ffcf7d';
  ctx.fillRect(windowX + 10, 100, 150, 190);
  ctx.fillStyle = '#2c1a10';
  ctx.fillRect(windowX + 80, 100, 10, 190);
  ctx.fillRect(windowX + 10, 190, 150, 10);
  ctx.fillStyle = '#c96f2e';
  ctx.fillRect(windowX - 8, 306, 186, 14);
  void time;
}

function drawGround(ctx, stage, scrollX) {
  ctx.fillStyle = STAGE_GROUND[stage];
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = STAGE_GRASS[stage];
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, 12);
  // Dirt speckles and grass tufts scrolling with the world.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let i = 0; i < 40; i += 1) {
    const x = (((i * 173 + 40 - scrollX) % 1400) + 1400) % 1400 - 60;
    const y = GROUND_Y + 22 + ((i * 47) % 82);
    ctx.fillRect(x, y, 7, 4);
  }
  ctx.strokeStyle = STAGE_GRASS[stage];
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i += 1) {
    const x = (((i * 211 + 90 - scrollX) % 1400) + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 2);
    ctx.lineTo(x - 4, GROUND_Y - 8);
    ctx.moveTo(x + 4, GROUND_Y + 2);
    ctx.lineTo(x + 8, GROUND_Y - 9);
    ctx.stroke();
  }
  if (stage === 2) {
    // Kitchen floorboards.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < CANVAS_WIDTH; x += 86) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y + 14);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
  }
}

export function drawHideout(ctx, hideout, screenX, showLabel = true) {
  const { kind, width } = hideout;
  const label = (text, y) => {
    if (!showLabel) return;
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, screenX + width / 2, y);
  };
  if (kind === 'haystack') {
    ctx.fillStyle = '#d9a83c';
    ctx.beginPath();
    ctx.moveTo(screenX, GROUND_Y);
    ctx.quadraticCurveTo(screenX + width / 2, GROUND_Y - 150, screenX + width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b9822a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(screenX + width * (0.2 + i * 0.12), GROUND_Y - 8);
      ctx.quadraticCurveTo(screenX + width * (0.25 + i * 0.12), GROUND_Y - 70 - (i % 2) * 22, screenX + width * (0.3 + i * 0.12), GROUND_Y - 12);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    label('HAY — hold ↓ to hide', GROUND_Y - 168);
  } else if (kind === 'cornrow') {
    for (let i = 0; i < 7; i += 1) {
      const stalkX = screenX + 12 + i * (width / 7);
      const sway = Math.sin(Date.now() / 700 + i) * 4;
      ctx.strokeStyle = '#4e7d2e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(stalkX, GROUND_Y);
      ctx.quadraticCurveTo(stalkX + sway, GROUND_Y - 90, stalkX + sway * 2, GROUND_Y - 168);
      ctx.stroke();
      ctx.fillStyle = '#e8b93b';
      ctx.beginPath();
      ctx.ellipse(stalkX + sway * 2 + 8, GROUND_Y - 108, 9, 20, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    label('CORN — hold ↓ to hide', GROUND_Y - 178);
  } else {
    // oven-shadow: the cool dark gap beside a hot oven.
    ctx.fillStyle = 'rgba(20, 10, 6, 0.55)';
    ctx.fillRect(screenX, GROUND_Y - 120, width, 120);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    label('SHADOW — hold ↓ to hide', GROUND_Y - 128);
  }
}

export function drawObstacle(ctx, obstacle, screenX, time) {
  const top = GROUND_Y - obstacle.height;
  switch (obstacle.kind) {
    case 'fence': {
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(screenX, top, 7, obstacle.height);
      ctx.fillRect(screenX + obstacle.width - 7, top, 7, obstacle.height);
      ctx.fillStyle = '#96622f';
      ctx.fillRect(screenX - 4, top + 8, obstacle.width + 8, 10);
      ctx.fillRect(screenX - 4, top + 32, obstacle.width + 8, 10);
      break;
    }
    case 'bale': {
      ctx.fillStyle = '#d9a83c';
      ctx.beginPath();
      ctx.arc(screenX + obstacle.width / 2, GROUND_Y - 34, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a87c22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(screenX + obstacle.width / 2, GROUND_Y - 34, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(screenX + obstacle.width / 2, GROUND_Y - 34, 14, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'puddle': {
      ctx.fillStyle = 'rgba(90, 140, 200, 0.75)';
      ctx.beginPath();
      ctx.ellipse(screenX + obstacle.width / 2, GROUND_Y - 4, obstacle.width / 2, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.ellipse(screenX + obstacle.width / 2 - 14, GROUND_Y - 6, 22, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'scarecrow': {
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(screenX + obstacle.width / 2 - 4, top + 30, 8, obstacle.height - 30);
      ctx.fillStyle = '#3f6db3';
      ctx.fillRect(screenX + 2, top + 34, obstacle.width - 4, 26);
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(screenX + 2, top + 44);
      ctx.lineTo(screenX + obstacle.width - 2, top + 44);
      ctx.stroke();
      // Head: a grinning pumpkin.
      ctx.fillStyle = '#e07b28';
      ctx.beginPath();
      ctx.arc(screenX + obstacle.width / 2, top + 16, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#201409';
      ctx.beginPath();
      ctx.arc(screenX + obstacle.width / 2 - 6, top + 12, 2.6, 0, Math.PI * 2);
      ctx.arc(screenX + obstacle.width / 2 + 6, top + 12, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a4a22';
      ctx.beginPath();
      ctx.moveTo(screenX + 4, top - 2);
      ctx.lineTo(screenX + obstacle.width - 4, top - 2);
      ctx.lineTo(screenX + obstacle.width - 12, top - 16);
      ctx.lineTo(screenX + 12, top - 16);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'oven': {
      ctx.fillStyle = '#3a3a42';
      ctx.fillRect(screenX, top, obstacle.width, obstacle.height);
      ctx.fillStyle = '#565660';
      ctx.fillRect(screenX + 6, top + 6, obstacle.width - 12, 26);
      ctx.fillStyle = '#ff9e3d';
      ctx.fillRect(screenX + 12, top + 40, obstacle.width - 24, 44);
      const flame = 0.6 + Math.sin(time * 9 + obstacle.phase) * 0.4;
      ctx.fillStyle = `rgba(255, ${Math.floor(140 + flame * 80)}, 40, ${0.55 + flame * 0.4})`;
      ctx.beginPath();
      ctx.moveTo(screenX + 20, top + 82);
      ctx.quadraticCurveTo(screenX + obstacle.width / 2, top + 30 + flame * 12, screenX + obstacle.width - 20, top + 82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#222228';
      ctx.fillRect(screenX + obstacle.width - 16, top - 26, 12, 30);
      ctx.fillStyle = '#fff3c4';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', screenX + obstacle.width / 2, top - 6);
      break;
    }
    case 'pot': {
      const swing = Math.sin(time * 1.8 + obstacle.phase) * 14;
      ctx.strokeStyle = '#2c1a10';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(screenX + obstacle.width / 2, 0);
      ctx.lineTo(screenX + obstacle.width / 2 + swing, top + 8);
      ctx.stroke();
      ctx.fillStyle = '#33333c';
      ctx.beginPath();
      ctx.ellipse(screenX + obstacle.width / 2 + swing, top + 34, 36, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#55555f';
      ctx.beginPath();
      ctx.ellipse(screenX + obstacle.width / 2 + swing, top + 22, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    default:
      break;
  }
}

export function drawPickup(ctx, pickup, screenX, time) {
  const bob = Math.sin(time * 3 + pickup.bobPhase) * 5;
  const y = pickup.y + bob;
  if (pickup.kind === 'corn') {
    ctx.fillStyle = '#e8b93b';
    ctx.beginPath();
    ctx.ellipse(screenX, y, 11, 22, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9962a';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(screenX - 6 + i * 5, y - 16);
      ctx.lineTo(screenX - 6 + i * 5, y + 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d8a35';
    ctx.beginPath();
    ctx.moveTo(screenX - 10, y + 8);
    ctx.quadraticCurveTo(screenX - 16, y + 30, screenX - 4, y + 26);
    ctx.closePath();
    ctx.fill();
  } else if (pickup.kind === 'feather') {
    ctx.save();
    ctx.translate(screenX, y);
    ctx.rotate(Math.sin(time * 2 + pickup.bobPhase) * 0.4);
    ctx.fillStyle = '#ffd24d';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8a91c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.restore();
  } else {
    // A slice of pumpkin pie: a little health and a little hope.
    ctx.fillStyle = '#e07b28';
    ctx.beginPath();
    ctx.moveTo(screenX - 20, y + 10);
    ctx.lineTo(screenX + 20, y + 10);
    ctx.lineTo(screenX, y - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2d8a0';
    ctx.fillRect(screenX - 20, y + 10, 40, 7);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(screenX, y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawKnifeProjectile(ctx, knife, screenX) {
  ctx.save();
  ctx.translate(screenX, knife.y);
  ctx.rotate(knife.spin);
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-12, -7);
  ctx.lineTo(-18, 0);
  ctx.lineTo(-12, 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-26, -4, 12, 8);
  ctx.restore();
}

export function drawTurkey(ctx, turkey, time) {
  const x = turkey.screenX;
  const feetY = turkey.y;
  const ducking = turkey.ducking;
  const blink = Math.floor(time * 7 + turkey.runCycle) % 2 === 0;
  const legSwing = turkey.onGround ? Math.sin(turkey.runCycle) * 14 : 8;
  const bob = turkey.onGround ? Math.abs(Math.sin(turkey.runCycle)) * -3 : 0;
  const bodyY = feetY - (ducking ? 26 : 46) + bob;
  const flicker = turkey.isInvulnerable && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (flicker) ctx.globalAlpha = 0.35;
  if (turkey.hidden) ctx.globalAlpha = 0.55;

  // Tail fan: five brown feathers fanning behind.
  ctx.fillStyle = '#6b4423';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(x - 22, bodyY + 4);
    ctx.rotate(-0.5 + i * 0.34 + (ducking ? 0.5 : 0));
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#d97b2b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, bodyY + 22);
  ctx.lineTo(x - 8 + legSwing, feetY);
  ctx.moveTo(x + 6, bodyY + 22);
  ctx.lineTo(x + 10 - legSwing, feetY);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(x, bodyY, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9713d';
  ctx.beginPath();
  ctx.ellipse(x - 4, bodyY + 4, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.ellipse(x - 6, bodyY + 2, 16, 11, -0.4 + (turkey.dashTimeLeft > 0 ? -0.7 : 0), 0, Math.PI * 2);
  ctx.fill();
  // Neck and head.
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + 20, bodyY - 8);
  ctx.quadraticCurveTo(x + 30, bodyY - 30, x + 26, bodyY - 40);
  ctx.stroke();
  ctx.fillStyle = '#c96f4a';
  ctx.beginPath();
  ctx.arc(x + 26, bodyY - 44, 11, 0, Math.PI * 2);
  ctx.fill();
  // Beak, wattle, eye.
  ctx.fillStyle = '#e8a91c';
  ctx.beginPath();
  ctx.moveTo(x + 34, bodyY - 46);
  ctx.lineTo(x + 46, bodyY - 42);
  ctx.lineTo(x + 34, bodyY - 39);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d93a2b';
  ctx.beginPath();
  ctx.ellipse(x + 30, bodyY - 34, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#201409';
  ctx.beginPath();
  ctx.arc(x + 29, bodyY - 47, blink ? 1 : 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const x = farmer.screenX;
  const feetY = GROUND_Y;
  const legSwing = Math.sin(farmer.walkCycle) * 12;
  const sprinting = farmer.mode === 'sprint';
  const looking = farmer.mode === 'looking';
  const searching = farmer.mode === 'search';

  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, feetY + 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs (blue overalls).
  ctx.strokeStyle = '#2f4d7d';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, feetY - 44);
  ctx.lineTo(x - 12 + legSwing, feetY);
  ctx.moveTo(x + 6, feetY - 44);
  ctx.lineTo(x + 12 - legSwing, feetY);
  ctx.stroke();
  // Body: red plaid shirt.
  ctx.fillStyle = '#b03a2e';
  ctx.beginPath();
  ctx.ellipse(x, feetY - 66, 24, 26, sprinting ? 0.25 : 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7d241c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 22, feetY - 78);
  ctx.lineTo(x + 22, feetY - 54);
  ctx.moveTo(x - 22, feetY - 54);
  ctx.lineTo(x + 22, feetY - 78);
  ctx.stroke();
  // Overalls straps.
  ctx.strokeStyle = '#2f4d7d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 12, feetY - 88);
  ctx.lineTo(x - 8, feetY - 62);
  ctx.moveTo(x + 12, feetY - 88);
  ctx.lineTo(x + 8, feetY - 62);
  ctx.stroke();
  // Arms: one holds the pitchfork, one shades the eyes while looking.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 14, feetY - 80);
  ctx.lineTo(x + 34, feetY - 58);
  ctx.stroke();
  if (looking || searching) {
    ctx.beginPath();
    ctx.moveTo(x - 12, feetY - 80);
    ctx.lineTo(x - 30, feetY - 104);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 12, feetY - 80);
    ctx.lineTo(x - 30, feetY - 56);
    ctx.stroke();
  }
  // Pitchfork.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 34, feetY - 58);
  ctx.lineTo(x + 52, feetY - 128);
  ctx.stroke();
  ctx.strokeStyle = '#c8ccd4';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 52 + i * 7, feetY - 128);
    ctx.lineTo(x + 52 + i * 9, feetY - 146);
    ctx.stroke();
  }
  // Head, hat, moustache.
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(x, feetY - 102, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.ellipse(x, feetY - 112, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 13, feetY - 128, 26, 16);
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(x + 2, feetY - 94, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes: narrow and angry while sprinting, wide while searching.
  ctx.fillStyle = '#201409';
  const eyeGap = sprinting ? 2 : 4;
  ctx.beginPath();
  ctx.arc(x + 5, feetY - 104, eyeGap, 0, Math.PI * 2);
  ctx.arc(x + 12, feetY - 104, eyeGap, 0, Math.PI * 2);
  ctx.fill();
  if (searching) {
    ctx.fillStyle = '#201409';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + 26, feetY - 138);
  }
}

export function drawForestGate(ctx, screenX, time) {
  // The finish: a wooden arch wrapped in autumn leaves, the forest beyond.
  ctx.fillStyle = '#3d5a26';
  ctx.fillRect(screenX - 130, 0, 260, GROUND_Y);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(screenX - 96, GROUND_Y - 260, 26, 260);
  ctx.fillRect(screenX + 70, GROUND_Y - 260, 26, 260);
  ctx.fillRect(screenX - 110, GROUND_Y - 270, 220, 26);
  ctx.fillStyle = '#e07b28';
  for (let i = 0; i < 9; i += 1) {
    const leafX = screenX - 100 + i * 24;
    const leafY = GROUND_Y - 286 + Math.sin(time * 2 + i) * 4;
    ctx.beginPath();
    ctx.arc(leafX, leafY, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM →', screenX, GROUND_Y - 300);
}

export function drawFallingLeaves(ctx, scrollX, time) {
  ctx.fillStyle = 'rgba(224, 123, 40, 0.8)';
  for (let i = 0; i < 14; i += 1) {
    const x = (((i * 197 + 60 - scrollX * 0.6) % 1400) + 1400) % 1400 - 60;
    const fall = (time * 26 + i * 53) % 620;
    const sway = Math.sin(time * 1.6 + i * 2.1) * 18;
    ctx.save();
    ctx.translate(x + sway, fall + 20);
    ctx.rotate(time * 1.2 + i);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}
