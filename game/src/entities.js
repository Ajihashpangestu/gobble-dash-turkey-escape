// The two runners of Gobble Dash: the turkey the player steers and
// the farmer who wants it for Thanksgiving dinner.

import { RUN, FARMER } from "./config.js";

export function createTurkey() {
  return {
    x: RUN.turkeyX,
    y: RUN.turkeyGroundY,
    vy: 0,
    width: 74,
    height: 64,
    duckHeight: 38,
    onGround: true,
    flapsLeft: 1,
    ducking: false,
    hidden: false,
    dashing: 0,
    dashCooldown: 0,
    invulnerable: 0,
    runCycle: 0,
    blink: 0,
    blinkTimer: 2.4,
    stumble: 0,
  };
}

export function turkeyRect(turkey) {
  const height = turkey.ducking && turkey.onGround ? turkey.duckHeight : turkey.height;
  return {
    x: turkey.x - turkey.width / 2 + 8,
    y: turkey.y - height,
    width: turkey.width - 16,
    height,
  };
}

export function jumpTurkey(turkey, audio) {
  if (turkey.onGround) {
    turkey.vy = -RUN.jumpVelocity;
    turkey.onGround = false;
    turkey.flapsLeft = 1;
    audio.jump();
    return "jump";
  }
  if (turkey.flapsLeft > 0) {
    turkey.vy = -RUN.flapVelocity;
    turkey.flapsLeft = 0;
    audio.flap();
    return "flap";
  }
  return null;
}

export function startDash(turkey, audio) {
  if (turkey.dashCooldown > 0 || turkey.dashing > 0) return false;
  turkey.dashing = RUN.dashSeconds;
  turkey.dashCooldown = RUN.dashCooldown;
  audio.dash();
  return true;
}

export function updateTurkey(turkey, dt, input, speed) {
  turkey.ducking = input.duckHeld;
  if (!turkey.onGround) {
    const gravityScale = turkey.ducking ? 2.1 : 1;
    turkey.vy += RUN.gravity * gravityScale * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= RUN.turkeyGroundY) {
      turkey.y = RUN.turkeyGroundY;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.flapsLeft = 1;
    }
  }
  if (turkey.dashing > 0) turkey.dashing -= dt;
  if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;
  if (turkey.stumble > 0) turkey.stumble -= dt;
  const strideRate = turkey.onGround ? speed / 46 : 4;
  turkey.runCycle += dt * strideRate;
  turkey.blinkTimer -= dt;
  if (turkey.blinkTimer <= 0) {
    turkey.blink = 0.14;
    turkey.blinkTimer = 2 + Math.random() * 2.4;
  }
  if (turkey.blink > 0) turkey.blink -= dt;
}

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    runCycle: 0,
    spottedFlash: 0,
    searching: false,
    sweatTimer: 0,
  };
}

export function farmerX(turkey, farmer) {
  return turkey.x - farmer.gap;
}

export function updateFarmer(farmer, dt, context) {
  const { turkey, speed, stageId } = context;
  let drift = FARMER.creepPerSecond + (speed - RUN.startSpeed) * 0.012;
  if (stageId === "kitchen") drift *= 1.25;
  if (turkey.dashing > 0) drift -= 130;
  if (turkey.hidden) {
    drift -= FARMER.hideGainPerSecond + FARMER.creepPerSecond;
    farmer.searching = true;
  } else if (farmer.searching) {
    farmer.searching = false;
    farmer.spottedFlash = 0.9;
  }
  farmer.gap -= drift * dt;
  farmer.gap = Math.max(FARMER.minGap - 30, Math.min(FARMER.maxGap, farmer.gap));
  farmer.runCycle += dt * (speed / 52 + 1.5);
  if (farmer.spottedFlash > 0) farmer.spottedFlash -= dt;
  farmer.sweatTimer += dt;
}

export function farmerCatches(farmer) {
  return farmer.gap <= FARMER.minGap;
}
