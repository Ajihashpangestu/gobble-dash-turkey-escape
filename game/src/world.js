// The scrolling world of Gobble Dash: obstacles, pickups and hiding
// places laid out along the escape route. Positions are world pixels;
// the turkey's distance in metres is worldX / RUN.pixelsPerMetre.

import { RUN, stageAt } from "./config.js";

export const OBSTACLE_KINDS = {
  fence: { width: 92, height: 74, solid: true, hazard: false },
  haybale: { width: 84, height: 62, solid: true, hazard: false },
  crates: { width: 96, height: 118, solid: true, hazard: false },
  puddle: { width: 130, height: 14, solid: false, hazard: false, slows: true },
  flame: { width: 74, height: 150, solid: false, hazard: true },
  knife: { width: 26, height: 74, solid: false, hazard: true },
};

export function createWorld(rng) {
  return {
    rng,
    obstacles: [],
    pickups: [],
    hideZones: [],
    nextSpawnX: 900,
    lastKind: "",
  };
}

function stageKinds(stageId, rng) {
  if (stageId === "farmyard") {
    return rng.pick([
      ["fence"], ["haybale"], ["fence"], ["puddle"], ["haybale"], ["fence", "corn"],
    ]);
  }
  if (stageId === "orchard") {
    return rng.pick([
      ["crates"], ["fence"], ["haybale"], ["puddle"], ["crates", "corn"], ["fence", "knife"],
    ]);
  }
  return rng.pick([
    ["flame"], ["knife"], ["crates"], ["flame", "knife"], ["knife", "corn"], ["flame"],
  ]);
}

function addObstacle(world, kind, x) {
  const spec = OBSTACLE_KINDS[kind];
  const obstacle = {
    kind,
    x,
    width: spec.width,
    height: spec.height,
    solid: spec.solid,
    hazard: spec.hazard,
    slows: Boolean(spec.slows),
    hitDone: false,
    nearMissDone: false,
    // Knife state: waits above, telegraphs, then falls.
    knifeY: -140,
    knifeState: "waiting",
    knifeTimer: 0,
    // Flame state: a repeating on/off cycle with a pilot-light warning.
    flamePhase: world.rng.range(0, 2.6),
  };
  world.obstacles.push(obstacle);
  return obstacle;
}

function addCornLine(world, x, count, arc) {
  for (let i = 0; i < count; i++) {
    const lift = arc ? Math.sin((i / Math.max(1, count - 1)) * Math.PI) * 90 : 0;
    world.pickups.push({
      kind: "corn",
      x: x + i * 44,
      y: RUN.turkeyGroundY - 46 - lift,
      taken: false,
      bob: world.rng.range(0, Math.PI * 2),
    });
  }
}

function addGoldenFeather(world, x) {
  world.pickups.push({
    kind: "feather",
    x,
    y: RUN.turkeyGroundY - 150,
    taken: false,
    bob: world.rng.range(0, Math.PI * 2),
  });
}

export function spawnAhead(world, turkeyWorldX, distance) {
  const horizon = turkeyWorldX + 2600;
  while (world.nextSpawnX < horizon) {
    const spawnDistance = world.nextSpawnX / RUN.pixelsPerMetre;
    if (spawnDistance > RUN.escapeDistance - 60) break;
    const stage = stageAt(spawnDistance);
    const pattern = stageKinds(stage.id, world.rng);
    let cursor = world.nextSpawnX;
    for (const token of pattern) {
      if (token === "corn") {
        addCornLine(world, cursor, world.rng.int(3, 5), world.rng.chance(0.5));
        cursor += 240;
      } else {
        addObstacle(world, token, cursor);
        cursor += OBSTACLE_KINDS[token].width + world.rng.range(150, 320);
      }
    }
    if (world.rng.chance(0.34)) addCornLine(world, cursor + 60, world.rng.int(3, 6), world.rng.chance(0.6));
    if (world.rng.chance(0.1)) addGoldenFeather(world, cursor + 200);
    if (stage.id !== "kitchen" && world.rng.chance(0.3)) {
      world.hideZones.push({ x: cursor + 320, width: 190 });
    }
    const density = stage.id === "kitchen" ? 0.78 : stage.id === "orchard" ? 0.9 : 1.05;
    world.nextSpawnX = cursor + world.rng.range(430, 760) * density;
  }
}

export function updateWorld(world, dt, turkeyWorldX, turkeyScreenX, speed) {
  for (const obstacle of world.obstacles) {
    const screenX = obstacle.x - turkeyWorldX + turkeyScreenX;
    if (obstacle.kind === "knife") {
      if (obstacle.knifeState === "waiting" && screenX < 980 && screenX > 240) {
        obstacle.knifeState = "telegraph";
        obstacle.knifeTimer = 0.5;
      } else if (obstacle.knifeState === "telegraph") {
        obstacle.knifeTimer -= dt;
        obstacle.knifeY = -140 + Math.sin(obstacle.knifeTimer * 40) * 3;
        if (obstacle.knifeTimer <= 0) obstacle.knifeState = "falling";
      } else if (obstacle.knifeState === "falling") {
        obstacle.knifeY += 1180 * dt;
        if (obstacle.knifeY >= RUN.turkeyGroundY - obstacle.height) {
          obstacle.knifeY = RUN.turkeyGroundY - obstacle.height;
          obstacle.knifeState = "stuck";
        }
      }
    }
    if (obstacle.kind === "flame") {
      obstacle.flamePhase = (obstacle.flamePhase + dt) % 2.6;
    }
  }
  for (const pickup of world.pickups) {
    pickup.bob += dt * 3;
  }
  const behind = turkeyWorldX - 500;
  world.obstacles = world.obstacles.filter((o) => o.x + o.width > behind);
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > behind);
  world.hideZones = world.hideZones.filter((z) => z.x + z.width > behind);
}

export function flameIsOn(obstacle) {
  return obstacle.flamePhase > 0.7 && obstacle.flamePhase < 2.0;
}

export function flameIsWarning(obstacle) {
  return obstacle.flamePhase >= 0.35 && obstacle.flamePhase <= 0.7;
}

export function obstacleRect(obstacle, turkeyWorldX, turkeyScreenX) {
  const screenX = obstacle.x - turkeyWorldX + turkeyScreenX;
  if (obstacle.kind === "knife") {
    return { x: screenX, y: obstacle.knifeY, width: obstacle.width, height: obstacle.height };
  }
  if (obstacle.kind === "flame") {
    return {
      x: screenX,
      y: RUN.turkeyGroundY - obstacle.height,
      width: obstacle.width,
      height: obstacle.height,
    };
  }
  return {
    x: screenX,
    y: RUN.turkeyGroundY - obstacle.height,
    width: obstacle.width,
    height: obstacle.height,
  };
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
