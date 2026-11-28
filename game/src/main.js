// Gobble Dash: The Great Thanksgiving Escape.
//
// The player is a turkey sprinting 3,000 metres to Freedom Woods
// while the farmer gives chase. Jump fences and hay bales, duck
// under carving knives, dash past oven flames, hide in haystacks,
// and grab corn to keep the farmer at bay. Three hits, or one grab,
// and Thanksgiving dinner is served.

import { VIEW, RUN, FARMER, SCORE, STAGES, stageAt } from "./config.js";
import { makeRandom, seedFromQuery } from "./random.js";
import { createInput } from "./input.js";
import { createAudio } from "./audio.js";
import {
  createWorld, spawnAhead, updateWorld, obstacleRect, rectsOverlap, flameIsOn,
} from "./world.js";
import {
  createTurkey, createFarmer, turkeyRect, jumpTurkey, startDash,
  updateTurkey, updateFarmer, farmerCatches,
} from "./entities.js";
import {
  createParticles, updateParticles, drawParticles,
  spawnDust, spawnFeathers, spawnSparks, spawnSparkle,
} from "./particles.js";
import { drawScene } from "./render.js";
import { drawHud, drawTitle, drawPause, drawEnd, getButtons } from "./hud.js";
import { applyShotPreset } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const audio = createAudio();

function loadBest() {
  try {
    return Number(window.localStorage.getItem("gobble-dash-best")) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem("gobble-dash-best", String(value));
  } catch {
    // Storage may be unavailable for file:// pages; the run still counts.
  }
}

const game = {
  mode: "title",
  showHowTo: false,
  rng: makeRandom(20261126),
  world: null,
  turkey: createTurkey(),
  farmer: createFarmer(),
  particles: createParticles(),
  audio,
  worldX: 0,
  distance: 0,
  score: 0,
  lives: 3,
  stage: STAGES[0],
  backdropStage: null,
  time: 0,
  banner: null,
  messages: [],
  stats: { corn: 0, nearMisses: 0, seconds: 0 },
  best: loadBest(),
  shake: 0,
  inPuddle: false,
  mouseDuck: false,
  pointer: { x: 0, y: 0 },
  frozen: false,
  dustTimer: 0,
  lastStageId: STAGES[0].id,
};

function resetRun(seed) {
  game.rng = makeRandom(seed);
  game.world = createWorld(game.rng);
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.particles = createParticles();
  game.worldX = 0;
  game.distance = 0;
  game.score = 0;
  game.lives = 3;
  game.stage = STAGES[0];
  game.backdropStage = null;
  game.banner = {
    title: "Stage 1 · The Farmyard",
    subtitle: "The farmer is coming — run, turkey, run!",
    age: 0,
  };
  game.messages = [];
  game.stats = { corn: 0, nearMisses: 0, seconds: 0 };
  game.shake = 0;
  game.inPuddle = false;
  game.lastStageId = STAGES[0].id;
  spawnAhead(game.world, 0, 0);
}

function startRun() {
  const params = new URLSearchParams(window.location.search);
  const seed = params.has("seed") ? seedFromQuery(window.location.search) : (Date.now() % 2147483647) + 1;
  resetRun(seed);
  game.mode = "playing";
  game.showHowTo = false;
  audio.unlock();
  audio.startMusic();
  audio.gobble();
}

function endRun(escaped) {
  game.mode = escaped ? "escaped" : "caught";
  if (escaped) {
    game.score += SCORE.escapeBonus;
    game.backdropStage = STAGES[0];
    audio.escaped();
  } else {
    audio.caught();
  }
  audio.stopMusic();
  const finalScore = Math.floor(game.score);
  if (finalScore > game.best) {
    game.best = finalScore;
    saveBest(finalScore);
  }
}

function addMessage(text, x, y, color) {
  game.messages.push({ text, x, y, age: 0, color });
}

function damageTurkey(kind) {
  const turkey = game.turkey;
  if (turkey.invulnerable > 0 || turkey.dashing > 0) return;
  game.lives -= 1;
  turkey.invulnerable = 1.3;
  turkey.stumble = 0.45;
  game.farmer.gap -= 64;
  game.shake = 0.35;
  spawnFeathers(game.particles, game.rng, turkey.x, turkey.y - 30, 9);
  audio.hit();
  audio.gobble();
  addMessage(kind === "flame" ? "Singed!" : "Clipped!", turkey.x + 40, turkey.y - 130, "#ff9a9e");
  if (game.lives <= 0) endRun(false);
}

function stumbleTurkey() {
  const turkey = game.turkey;
  if (turkey.invulnerable > 0) return;
  turkey.invulnerable = 0.7;
  turkey.stumble = 0.5;
  game.farmer.gap -= FARMER.stumbleCost;
  game.shake = 0.22;
  spawnFeathers(game.particles, game.rng, turkey.x, turkey.y - 26, 5);
  spawnDust(game.particles, game.rng, turkey.x, RUN.turkeyGroundY, 6);
  audio.hit();
  addMessage("Tripped!", turkey.x + 40, turkey.y - 130, "#ffb84d");
}

function handleCollisions() {
  const turkey = game.turkey;
  const rect = turkeyRect(turkey);
  game.inPuddle = false;
  for (const obstacle of game.world.obstacles) {
    const oRect = obstacleRect(obstacle, game.worldX, turkey.x);
    if (oRect.x > VIEW.width + 80 || oRect.x + oRect.width < -80) continue;
    const overlaps = rectsOverlap(rect, oRect);
    if (obstacle.kind === "puddle") {
      if (overlaps && turkey.onGround) game.inPuddle = true;
      continue;
    }
    if (obstacle.kind === "knife") {
      if (obstacle.knifeState === "falling" || obstacle.knifeState === "stuck") {
        if (overlaps && !obstacle.hitDone) {
          obstacle.hitDone = true;
          // A falling blade wounds; a stuck one is a hurdle to hop.
          if (obstacle.knifeState === "falling") damageTurkey("knife");
          else stumbleTurkey();
        } else if (
          obstacle.knifeState === "stuck" && !obstacle.hitDone && !obstacle.nearMissDone
          && Math.abs(oRect.x - turkey.x) < 96
        ) {
          obstacle.nearMissDone = true;
          game.score += SCORE.nearMiss;
          game.stats.nearMisses += 1;
          addMessage(`Close shave +${SCORE.nearMiss}`, turkey.x + 60, turkey.y - 140, "#ffe9a3");
          audio.knifeWhistle();
        }
      }
      continue;
    }
    if (obstacle.kind === "flame") {
      if (flameIsOn(obstacle) && overlaps && !obstacle.hitDone) {
        obstacle.hitDone = true;
        damageTurkey("flame");
      }
      continue;
    }
    if (obstacle.solid && overlaps && !obstacle.hitDone) {
      // Landing cleanly on top of a hay bale or crate is a save.
      const feetY = turkey.y;
      const topY = oRect.y;
      if (!turkey.onGround && turkey.vy > 0 && feetY - topY < 26) {
        obstacle.hitDone = true;
        game.score += SCORE.nearMiss;
        addMessage("Bale hop!", turkey.x + 50, turkey.y - 140, "#ffe9a3");
      } else {
        obstacle.hitDone = true;
        stumbleTurkey();
      }
    }
  }
  for (const pickup of game.world.pickups) {
    if (pickup.taken) continue;
    const sx = pickup.x - game.worldX + turkey.x;
    const pRect = { x: sx - 16, y: pickup.y - 20, width: 32, height: 40 };
    if (rectsOverlap(rect, pRect)) {
      pickup.taken = true;
      spawnSparkle(game.particles, game.rng, sx, pickup.y);
      if (pickup.kind === "corn") {
        game.score += SCORE.corn;
        game.stats.corn += 1;
        game.farmer.gap = Math.min(FARMER.maxGap, game.farmer.gap + FARMER.cornGain);
        addMessage(`+${SCORE.corn} corn!`, sx, pickup.y - 34, "#f6c453");
        audio.corn();
      } else {
        game.score += SCORE.goldenFeather;
        game.turkey.dashCooldown = 0;
        addMessage("Golden feather!", sx, pickup.y - 34, "#ffe9a3");
        audio.feather();
      }
    }
  }
}

function updatePlaying(dt) {
  const turkey = game.turkey;
  game.stats.seconds += dt;

  if (input.consumeJump()) {
    const result = jumpTurkey(turkey, audio);
    if (result === "flap") spawnFeathers(game.particles, game.rng, turkey.x - 10, turkey.y - 20, 4);
    if (result === "jump") spawnDust(game.particles, game.rng, turkey.x, RUN.turkeyGroundY, 4);
  }
  if (input.consumeDash() && startDash(turkey, audio)) {
    spawnFeathers(game.particles, game.rng, turkey.x - 16, turkey.y - 26, 6);
  }

  const duckHeld = input.state.duckHeld || game.mouseDuck;
  const effectiveInput = { duckHeld };
  updateTurkey(turkey, dt, effectiveInput, currentSpeed());

  // Hiding: duck inside a haystack and the farmer loses the scent.
  turkey.hidden = false;
  if (turkey.onGround && duckHeld) {
    for (const zone of game.world.hideZones) {
      const sx = zone.x - game.worldX + turkey.x;
      if (turkey.x > sx + 10 && turkey.x < sx + zone.width - 10) {
        turkey.hidden = true;
        break;
      }
    }
  }

  const speed = currentSpeed();
  const previousDistance = game.distance;
  game.worldX += speed * dt;
  game.distance = game.worldX / RUN.pixelsPerMetre;
  game.score += (game.distance - previousDistance) * SCORE.perMetre;

  spawnAhead(game.world, game.worldX, game.distance);
  updateWorld(game.world, dt, game.worldX, turkey.x, speed);
  handleCollisions();
  if (game.mode !== "playing") return;

  updateFarmer(game.farmer, dt, { turkey, speed, stageId: game.stage.id });
  if (game.farmer.spottedFlash > 0.85) audio.spotted();
  if (farmerCatches(game.farmer)) {
    endRun(false);
    return;
  }

  const stage = stageAt(game.distance);
  if (stage.id !== game.lastStageId) {
    game.lastStageId = stage.id;
    game.score += SCORE.stageClear;
    game.banner = {
      title: stage.name,
      subtitle: stage.id === "orchard"
        ? "Crates, knives and tighter corners ahead."
        : "Oven flames and carving knives — dash, duck, don't stop!",
      age: 0,
    };
    audio.stageClear();
    audio.gobble();
  }
  game.stage = stage;

  if (turkey.onGround && !turkey.hidden) {
    game.dustTimer -= dt;
    if (game.dustTimer <= 0) {
      spawnDust(game.particles, game.rng, turkey.x - 18, RUN.turkeyGroundY, 2);
      game.dustTimer = 0.12;
    }
  }
  if (stage.id === "kitchen" && game.rng.chance(0.3)) {
    spawnSparks(game.particles, game.rng, game.rng.range(80, VIEW.width - 80), RUN.turkeyGroundY - 36, 2);
  }

  if (game.distance >= RUN.escapeDistance) {
    game.distance = RUN.escapeDistance;
    endRun(true);
  }
}

function currentSpeed() {
  let speed = Math.min(RUN.maxSpeed, RUN.startSpeed + game.distance * RUN.speedGainPerMetre);
  if (game.turkey.dashing > 0) speed *= RUN.dashBoost;
  if (game.inPuddle) speed *= 0.55;
  if (game.turkey.hidden) speed *= 0.12;
  return speed;
}

function update(dt) {
  game.time += dt;
  game.pointer = { x: input.state.pointer.x, y: input.state.pointer.y };
  if (game.shake > 0) game.shake -= dt;
  if (game.banner) game.banner.age += dt;
  for (const message of game.messages) message.age += dt;
  game.messages = game.messages.filter((m) => m.age < 1.15);
  const stageId = (game.backdropStage || game.stage).id;
  updateParticles(game.particles, dt, game.rng, VIEW.width, stageId !== "kitchen");

  if (game.mode === "playing") {
    updatePlaying(dt);
  } else if (game.mode === "title") {
    game.turkey.runCycle += dt * 6;
    game.farmer.runCycle += dt * 6.5;
    game.turkey.blinkTimer -= dt;
    if (game.turkey.blinkTimer <= 0) {
      game.turkey.blink = 0.14;
      game.turkey.blinkTimer = 2.6;
    }
    if (game.turkey.blink > 0) game.turkey.blink -= dt;
  }
}

function draw() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  if (game.shake > 0) {
    const magnitude = game.shake * 22;
    ctx.translate((Math.random() - 0.5) * magnitude, (Math.random() - 0.5) * magnitude);
  }
  const sceneGame = { ...game, stage: game.backdropStage || game.stage };
  drawScene(ctx, sceneGame);
  drawParticles(ctx, game.particles);
  ctx.restore();

  if (game.mode === "playing") {
    drawHud(ctx, game);
  } else if (game.mode === "paused") {
    drawHud(ctx, game);
    drawPause(ctx, game);
  } else if (game.mode === "title") {
    drawTitle(ctx, game);
  } else {
    drawEnd(ctx, game);
  }
}

function hitButton(point) {
  for (const button of getButtons(game)) {
    if (button.round) {
      const cx = button.x + button.w / 2;
      const cy = button.y + button.h / 2;
      if (Math.hypot(point.x - cx, point.y - cy) <= button.w / 2) return button;
    } else if (
      point.x >= button.x && point.x <= button.x + button.w
      && point.y >= button.y && point.y <= button.y + button.h
    ) {
      return button;
    }
  }
  return null;
}

function pressButton(button) {
  audio.unlock();
  switch (button.id) {
    case "play":
    case "restart":
      startRun();
      break;
    case "howto":
      game.showHowTo = !game.showHowTo;
      break;
    case "resume":
      game.mode = "playing";
      audio.startMusic();
      break;
    case "title":
      game.mode = "title";
      audio.stopMusic();
      setupTitleScene();
      break;
    case "pause":
      game.mode = "paused";
      audio.stopMusic();
      break;
    case "mute":
      audio.toggleMute();
      break;
    case "btn-jump": {
      const result = jumpTurkey(game.turkey, audio);
      if (result === "flap") spawnFeathers(game.particles, game.rng, game.turkey.x - 10, game.turkey.y - 20, 4);
      break;
    }
    case "btn-dash":
      if (startDash(game.turkey, audio)) {
        spawnFeathers(game.particles, game.rng, game.turkey.x - 16, game.turkey.y - 26, 6);
      }
      break;
    case "btn-duck":
      game.mouseDuck = true;
      break;
  }
}

const input = createInput(canvas, {
  onPointerDown(point, buttonIndex) {
    audio.unlock();
    const button = hitButton(point);
    if (button) {
      pressButton(button);
      return;
    }
    if (game.mode === "playing") {
      if (buttonIndex === 2) {
        if (startDash(game.turkey, audio)) {
          spawnFeathers(game.particles, game.rng, game.turkey.x - 16, game.turkey.y - 26, 6);
        }
      } else {
        const result = jumpTurkey(game.turkey, audio);
        if (result === "flap") spawnFeathers(game.particles, game.rng, game.turkey.x - 10, game.turkey.y - 20, 4);
        if (result === "jump") spawnDust(game.particles, game.rng, game.turkey.x, RUN.turkeyGroundY, 4);
      }
    }
  },
  onPauseKey() {
    if (game.mode === "playing") {
      game.mode = "paused";
      audio.stopMusic();
    } else if (game.mode === "paused") {
      game.mode = "playing";
      audio.startMusic();
    }
  },
  onMuteKey() {
    audio.toggleMute();
  },
  onConfirmKey() {
    if (game.mode === "title" || game.mode === "caught" || game.mode === "escaped") startRun();
    else if (game.mode === "paused") {
      game.mode = "playing";
      audio.startMusic();
    }
  },
});

window.addEventListener("pointerup", () => {
  game.mouseDuck = false;
});

function setupTitleScene() {
  game.rng = makeRandom(20261126);
  game.world = createWorld(game.rng);
  game.worldX = 140 * RUN.pixelsPerMetre;
  game.distance = 140;
  game.stage = STAGES[0];
  game.backdropStage = null;
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.farmer.gap = 300;
  game.score = 0;
  game.lives = 3;
  game.banner = null;
  game.messages = [];
  spawnAhead(game.world, game.worldX, game.distance);
}

setupTitleScene();

const shotName = new URLSearchParams(window.location.search).get("shot");
if (shotName) {
  applyShotPreset(game, shotName, seedFromQuery(window.location.search));
}

let lastTimestamp = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (!game.frozen) update(dt);
  draw();
  window.__gobbleReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
