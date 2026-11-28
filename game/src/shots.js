// Screenshot presets for Gobble Dash. Opening the game with
// ?shot=title, ?shot=run, ?shot=kitchen or ?shot=escaped poses a
// real, deterministic moment of play so screenshots are honest
// renders of the game's own code, frozen mid-action.

import { RUN, STAGES } from "./config.js";
import { createWorld, spawnAhead } from "./world.js";
import { makeRandom } from "./random.js";

function placeObstacle(game, kind, offsetPx, extra = {}) {
  const spec = {
    fence: { width: 92, height: 74, solid: true, hazard: false },
    haybale: { width: 84, height: 62, solid: true, hazard: false },
    crates: { width: 96, height: 118, solid: true, hazard: false },
    puddle: { width: 130, height: 14, solid: false, hazard: false, slows: true },
    flame: { width: 74, height: 150, solid: false, hazard: true },
    knife: { width: 26, height: 74, solid: false, hazard: true },
  }[kind];
  game.world.obstacles.push({
    kind,
    x: game.worldX + offsetPx,
    width: spec.width,
    height: spec.height,
    solid: spec.solid,
    hazard: spec.hazard,
    slows: Boolean(spec.slows),
    hitDone: false,
    nearMissDone: false,
    knifeY: -140,
    knifeState: "waiting",
    knifeTimer: 0,
    flamePhase: 1.2,
    ...extra,
  });
}

function placeCornArc(game, offsetPx, count) {
  for (let i = 0; i < count; i++) {
    const lift = Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 96;
    game.world.pickups.push({
      kind: "corn",
      x: game.worldX + offsetPx + i * 46,
      y: RUN.turkeyGroundY - 48 - lift,
      taken: false,
      bob: i * 0.7,
    });
  }
}

function baseScene(game, distance, seed) {
  game.rng = makeRandom(seed);
  game.world = createWorld(game.rng);
  game.worldX = distance * RUN.pixelsPerMetre;
  game.distance = distance;
  game.stage = STAGES.find((s) => distance >= s.from && distance < s.to) || STAGES[STAGES.length - 1];
  game.backdropStage = null;
  game.banner = null;
  game.messages = [];
  game.turkey.y = RUN.turkeyGroundY;
  game.turkey.vy = 0;
  game.turkey.onGround = true;
  game.turkey.ducking = false;
  game.turkey.hidden = false;
  game.turkey.dashing = 0;
  game.turkey.dashCooldown = 0;
  game.turkey.invulnerable = 0;
  game.turkey.stumble = 0;
  game.turkey.runCycle = 0.32;
  game.turkey.blink = 0;
  game.farmer.runCycle = 0.18;
  game.farmer.searching = false;
  game.farmer.spottedFlash = 0;
  game.frozen = true;
  game.time = 12.4;
}

export function applyShotPreset(game, name, seed) {
  if (name === "title") {
    baseScene(game, 140, seed);
    game.mode = "title";
    game.farmer.gap = 235;
    spawnAhead(game.world, game.worldX, game.distance);
    placeCornArc(game, 720, 4);
    game.score = 0;
    game.lives = 3;
    return true;
  }
  if (name === "run") {
    baseScene(game, 640, seed);
    game.mode = "playing";
    game.score = 2450;
    game.lives = 3;
    game.farmer.gap = 152;
    // Mid-jump over the fence, corn arcing overhead, farmer close.
    game.turkey.y = RUN.turkeyGroundY - 118;
    game.turkey.onGround = false;
    game.turkey.vy = -120;
    placeObstacle(game, "fence", 6);
    placeCornArc(game, -70, 5);
    placeObstacle(game, "haybale", 430);
    placeObstacle(game, "knife", 548, { knifeState: "stuck", knifeY: RUN.turkeyGroundY - 74 });
    placeObstacle(game, "puddle", 660);
    game.world.hideZones.push({ x: game.worldX + 820, width: 190 });
    placeObstacle(game, "fence", 1080);
    game.world.pickups.push({
      kind: "feather", x: game.worldX + 560, y: RUN.turkeyGroundY - 150, taken: false, bob: 1.2,
    });
    game.messages.push({ text: "Close shave +25", x: 430, y: 300, age: 0.25, color: "#ffe9a3" });
    return true;
  }
  if (name === "kitchen") {
    baseScene(game, 2480, seed);
    game.mode = "playing";
    game.score = 6120;
    game.lives = 2;
    game.farmer.gap = 214;
    game.turkey.dashing = 0.3;
    game.turkey.dashCooldown = 1.4;
    placeObstacle(game, "crates", -330);
    placeObstacle(game, "flame", 300, { flamePhase: 1.25 });
    placeObstacle(game, "knife", 230, { knifeState: "falling", knifeTimer: 0, knifeY: 330 });
    placeObstacle(game, "flame", 640, { flamePhase: 0.5 });
    placeCornArc(game, 430, 3);
    // No stage banner in this preset: the falling knife, the oven
    // flame and the dashing turkey carry the shot unobstructed.
    game.messages.push({ text: "+50 corn!", x: 392, y: 330, age: 0.2, color: "#f6c453" });
    return true;
  }
  if (name === "escaped") {
    baseScene(game, 3000, seed);
    game.mode = "escaped";
    game.backdropStage = STAGES[0];
    game.score = 9840;
    game.lives = 2;
    // Frame the Freedom Woods gate clear of the end panel.
    game.worldX = RUN.escapeDistance * RUN.pixelsPerMetre - 790;
    game.farmer.gap = 290;
    game.farmer.sweatTimer = 3;
    game.stats = { corn: 38, nearMisses: 11, seconds: 96.4 };
    game.best = 9840;
    placeCornArc(game, 320, 4);
    return true;
  }
  if (name === "caught") {
    baseScene(game, 1730, seed);
    game.mode = "caught";
    game.score = 4310;
    game.lives = 0;
    game.farmer.gap = 52;
    game.stats = { corn: 21, nearMisses: 6, seconds: 61.2 };
    game.best = 6120;
    placeObstacle(game, "fence", 240);
    return true;
  }
  return false;
}
