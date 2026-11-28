// Turkey Trot: Thanksgiving Escape — tuning constants.
// One place for every number the designers tune: speeds, stages, spawning.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GROUND_Y = 600;

export const TURKEY_X = 320; // screen x of the turkey; the world scrolls past it
export const GRAVITY = 2600; // px per second squared
export const JUMP_VELOCITY = -980;
export const RUN_SPEED = 340; // px per second at stage 1
export const SPEED_PER_STAGE = 55; // extra px/s each stage
export const DASH_MULTIPLIER = 1.9;
export const DASH_TIME = 0.38; // seconds of dash
export const DASH_COST = 34; // stamina out of 100
export const STAMINA_REGEN = 26; // per second
export const METERS_PER_PIXEL = 1 / 46; // world px -> meters shown in the HUD

export const MAX_HEARTS = 3;
export const STAGE_LENGTH_M = 300; // meters per stage
export const STAGE_COUNT = 3;
export const ESCAPE_DISTANCE_M = STAGE_LENGTH_M * STAGE_COUNT; // 900 m to the forest gate
export const STAGE_NAMES = ['The Farmyard', 'The Cornfield', 'The Kitchen'];

export const FARMER_START_GAP = 150; // px behind the turkey at the start
export const FARMER_CATCH_GAP = 26; // gap at or below this means caught
export const FARMER_BASE_CLOSE = 7; // px/s the farmer gains when you dawdle
export const FARMER_SPRINT_CLOSE = 150; // px/s while the farmer sprints after spotting you
export const FARMER_SEARCH_DRIFT = 16; // px/s the gap grows while the farmer searches
export const LOOK_EVERY_S = 4.2; // farmer glances up this often
export const LOOK_DURATION_S = 1.1; // how long a glance lasts
export const SPRINT_DURATION_S = 1.4; // how long the farmer sprints after spotting you
export const KNIFE_EVERY_S = 5.0; // farmer throws a carving knife this often (stage 2+)
export const INVULN_S = 1.5; // seconds of mercy after taking a hit
export const STUMBLE_GAP_COST = 42; // px the farmer gains when you stumble
export const CORN_GAP_BONUS = 7; // px the gap grows per corn cob eaten
export const CORN_SCORE = 100;
export const FEATHER_SCORE = 250;
export const STAGE_CLEAR_BONUS = 500;
export const PIE_HEAL_SCORE = 150;
