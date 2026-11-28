// All canvas drawing for Gobble Dash: the layered farm and kitchen
// scenery, the turkey, the farmer, obstacles and pickups. Everything
// is drawn with paths and gradients at run time; the game ships no
// image files.

import { VIEW, RUN, PALETTE } from "./config.js";
import { flameIsOn, flameIsWarning } from "./world.js";
import { farmerX } from "./entities.js";

const W = VIEW.width;
const H = VIEW.height;
const GY = VIEW.groundY;
const INK = PALETTE.ink;
const CREAM = PALETTE.cream;

function pseudo(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------------------------------------------------------------- sky

function drawSun(ctx, x, y, time) {
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 190);
  glow.addColorStop(0, "rgba(255, 217, 122, 0.85)");
  glow.addColorStop(0.35, "rgba(255, 180, 92, 0.35)");
  glow.addColorStop(1, "rgba(255, 180, 92, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 200, y - 200, 400, 400);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(x, y, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(122, 62, 24, 0.55)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath();
  ctx.arc(x, y, 43, 0, Math.PI * 2);
  ctx.fill();
  // A few distant birds drifting home for the night.
  ctx.strokeStyle = "rgba(43, 26, 12, 0.72)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = ((time * 14 + i * 210) % (W + 120)) - 60;
    const by = 90 + i * 26 + Math.sin(time * 2 + i) * 5;
    const flap = Math.sin(time * 6 + i * 1.7) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 9, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 3, bx + 9, by + flap);
    ctx.stroke();
  }
}

function drawCloud(ctx, x, y, scale, tint) {
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.ellipse(x, y, 62 * scale, 20 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 38 * scale, y + 6 * scale, 40 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 42 * scale, y + 5 * scale, 44 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4 * scale, y - 12 * scale, 38 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarmSky(ctx, worldX, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, GY);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GY + 2);
  drawSun(ctx, 1080, 128, time);
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 340 - worldX * 0.06) % (W + 320) + W + 320) % (W + 320) - 160;
    drawCloud(ctx, cx, 74 + (i % 3) * 44, 0.8 + (i % 3) * 0.22, "rgba(255, 244, 224, 0.82)");
  }
  // Far hills.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GY);
  for (let x = 0; x <= W; x += 32) {
    const y = GY - 128 - Math.sin((x + worldX * 0.16) * 0.006) * 34 - Math.sin((x + worldX * 0.16) * 0.017) * 10;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, GY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 26, 12, 0.28)";
  ctx.lineWidth = 3;
  ctx.stroke();
  // Near hill band.
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GY);
  for (let x = 0; x <= W; x += 32) {
    const y = GY - 58 - Math.sin((x + worldX * 0.3) * 0.009 + 2) * 16;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, GY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(43, 26, 12, 0.34)";
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawBarn(ctx, x, baseY, scale) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.barn;
  ctx.fillRect(-86, -118, 172, 118);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.strokeRect(-86, -118, 172, 118);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(-100, -118);
  ctx.lineTo(-40, -168);
  ctx.lineTo(40, -168);
  ctx.lineTo(100, -118);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.fillRect(-30, -66, 60, 66);
  ctx.strokeStyle = PALETTE.barnRoof;
  ctx.lineWidth = 4;
  ctx.strokeRect(-30, -66, 60, 66);
  ctx.beginPath();
  ctx.moveTo(-30, -66);
  ctx.lineTo(30, 0);
  ctx.moveTo(30, -66);
  ctx.lineTo(-30, 0);
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.fillRect(-16, -140, 32, 26);
  ctx.strokeRect(-16, -140, 32, 26);
  // Hay bale and pumpkin by the barn door: the harvest the turkey is
  // refusing to join.
  ctx.fillStyle = "#e8bc62";
  ctx.beginPath();
  ctx.arc(-112, -24, 25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(120, 82, 26, 0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-112, -24, 14, 0.4, Math.PI * 1.7);
  ctx.stroke();
  ctx.fillStyle = "#d97742";
  ctx.beginPath();
  ctx.ellipse(82, -10, 17, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = "#5c7a3a";
  ctx.fillRect(80, -25, 4, 7);
  // Silo.
  ctx.fillStyle = "#d8dde3";
  ctx.fillRect(104, -150, 44, 150);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.strokeRect(104, -150, 44, 150);
  ctx.fillStyle = "#9aa3ad";
  ctx.beginPath();
  ctx.arc(126, -150, 22, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(90, 100, 110, 0.5)";
  ctx.lineWidth = 2;
  for (let y = -128; y < 0; y += 24) {
    ctx.beginPath();
    ctx.moveTo(104, y);
    ctx.lineTo(148, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOrchardTree(ctx, x, baseY, seed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.fillStyle = "#6e4a26";
  ctx.fillRect(-7, -92, 14, 92);
  ctx.beginPath();
  ctx.moveTo(-4, -70);
  ctx.lineTo(-34, -108);
  ctx.lineTo(-26, -114);
  ctx.lineTo(0, -84);
  ctx.closePath();
  ctx.fill();
  const blobs = [
    [0, -128, 52], [-40, -108, 36], [40, -108, 38], [-18, -148, 34], [22, -146, 32],
  ];
  for (const [bx, by, r] of blobs) {
    const grad = ctx.createRadialGradient(bx - 8, by - 10, 6, bx, by, r);
    grad.addColorStop(0, "#d98e4a");
    grad.addColorStop(1, "#a8542c");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#c94f38";
  for (let i = 0; i < 7; i++) {
    const ax = (pseudo(seed + i) - 0.5) * 96;
    const ay = -128 + (pseudo(seed + i + 40) - 0.5) * 60;
    ctx.beginPath();
    ctx.arc(ax, ay, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFenceLine(ctx, worldX) {
  const spacing = 118;
  const offset = -(worldX * 0.72 % spacing);
  ctx.fillStyle = PALETTE.fence;
  for (let x = offset - spacing; x < W + spacing; x += spacing) {
    ctx.fillRect(x, GY - 64, 10, 64);
    ctx.beginPath();
    ctx.moveTo(x, GY - 64);
    ctx.lineTo(x + 5, GY - 74);
    ctx.lineTo(x + 10, GY - 64);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, GY - 52, W, 7);
  ctx.fillRect(0, GY - 26, W, 7);
  ctx.fillStyle = "rgba(255, 243, 214, 0.22)";
  ctx.fillRect(0, GY - 52, W, 2);
  ctx.fillRect(0, GY - 26, W, 2);
  ctx.fillStyle = "rgba(43, 26, 12, 0.42)";
  ctx.fillRect(0, GY - 45, W, 2);
  ctx.fillRect(0, GY - 19, W, 2);
}

function drawGround(ctx, worldX) {
  const ground = ctx.createLinearGradient(0, GY, 0, H);
  ground.addColorStop(0, PALETTE.path);
  ground.addColorStop(0.25, PALETTE.ground);
  ground.addColorStop(1, PALETTE.groundDark);
  ctx.fillStyle = ground;
  ctx.fillRect(0, GY, W, H - GY);
  ctx.fillStyle = "rgba(255, 243, 214, 0.72)";
  ctx.fillRect(0, GY, W, 5);
  ctx.fillStyle = "rgba(43, 26, 12, 0.35)";
  ctx.fillRect(0, GY + 5, W, 3);
  const segment = 90;
  const first = Math.floor(worldX / segment);
  for (let i = -1; i < W / segment + 2; i++) {
    const index = first + i;
    const x = index * segment - worldX;
    const r1 = pseudo(index);
    const r2 = pseudo(index + 500);
    // Grass tufts along the path edge.
    ctx.strokeStyle = "#7a9a4e";
    ctx.lineWidth = 2.4;
    for (let b = 0; b < 4; b++) {
      const gx = x + 10 + b * 7 + r1 * 20;
      ctx.beginPath();
      ctx.moveTo(gx, GY + 6);
      ctx.quadraticCurveTo(gx + 3, GY - 8 - r2 * 6, gx + 7, GY - 12 - r2 * 8);
      ctx.stroke();
    }
    // Stones and dirt clods on the path.
    ctx.fillStyle = "rgba(90, 58, 30, 0.55)";
    ctx.beginPath();
    ctx.ellipse(x + 24 + r1 * 40, GY + 34 + r2 * 52, 7 + r1 * 6, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (r2 > 0.82) {
      // A pumpkin resting by the path.
      const px = x + 58;
      ctx.fillStyle = "#d97742";
      ctx.beginPath();
      ctx.ellipse(px, GY + 16, 15, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(140, 70, 20, 0.6)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(px, GY + 16, 7, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#5c7a3a";
      ctx.fillRect(px - 2, GY + 1, 4, 6);
    }
  }
}

// -------------------------------------------------------------- kitchen

function drawKitchen(ctx, worldX, time) {
  const wall = ctx.createLinearGradient(0, 0, 0, GY);
  wall.addColorStop(0, "#f6e3c2");
  wall.addColorStop(0.6, "#eecfa4");
  wall.addColorStop(1, "#e2b983");
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, GY + 2);
  // Tile grid.
  ctx.strokeStyle = "rgba(160, 110, 60, 0.18)";
  ctx.lineWidth = 2;
  const tile = 64;
  const tileOffset = -(worldX * 0.25 % tile);
  for (let x = tileOffset; x < W; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GY);
    ctx.stroke();
  }
  for (let y = 0; y < GY; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Window with the evening sky: freedom is that way.
  const winX = 980 - (worldX * 0.25 % 1500);
  ctx.fillStyle = "#7a4a22";
  ctx.fillRect(winX, 70, 210, 190);
  const winSky = ctx.createLinearGradient(0, 70, 0, 260);
  winSky.addColorStop(0, "#f7b267");
  winSky.addColorStop(1, "#f4845f");
  ctx.fillStyle = winSky;
  ctx.fillRect(winX + 10, 80, 190, 170);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(winX + 140, 150, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6b8f4e";
  ctx.beginPath();
  ctx.ellipse(winX + 100, 252, 120, 22, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "#7a4a22";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(winX + 105, 80);
  ctx.lineTo(winX + 105, 250);
  ctx.moveTo(winX + 10, 165);
  ctx.lineTo(winX + 200, 165);
  ctx.stroke();
  // Hanging pans rail.
  ctx.strokeStyle = "#5a4632";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 92);
  ctx.lineTo(W, 92);
  ctx.stroke();
  const panSpacing = 170;
  const panOffset = -(worldX * 0.4 % panSpacing);
  for (let x = panOffset - panSpacing; x < W + panSpacing; x += panSpacing) {
    const sway = Math.sin(time * 1.6 + x * 0.05) * 3;
    ctx.strokeStyle = "#5a4632";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, 92);
    ctx.lineTo(x + sway, 118);
    ctx.stroke();
    ctx.fillStyle = "#8d939c";
    ctx.beginPath();
    ctx.arc(x + sway, 140, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = "#6e747d";
    ctx.beginPath();
    ctx.arc(x + sway, 140, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  // The oven itself, door glowing: the destination the turkey is
  // running from, readable even in a small screenshot.
  const ovenX = 1020 - (worldX * 0.3 % 1700);
  ctx.fillStyle = PALETTE.ovenBody;
  roundedRect(ctx, ovenX, GY - 318, 154, 168, 10);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.fillStyle = "#2f333b";
  roundedRect(ctx, ovenX + 14, GY - 292, 126, 92, 8);
  ctx.fill();
  ctx.stroke();
  const ovenGlow = ctx.createRadialGradient(ovenX + 77, GY - 246, 6, ovenX + 77, GY - 246, 78);
  ovenGlow.addColorStop(0, "rgba(255, 217, 122, 0.98)");
  ovenGlow.addColorStop(0.55, "rgba(255, 140, 66, 0.9)");
  ovenGlow.addColorStop(1, "rgba(180, 60, 20, 0.75)");
  ctx.fillStyle = ovenGlow;
  roundedRect(ctx, ovenX + 24, GY - 282, 106, 72, 6);
  ctx.fill();
  ctx.fillStyle = "#1f2228";
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(ovenX + 34 + i * 29, GY - 178, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#c9cfd6";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ovenX + 22, GY - 196);
  ctx.lineTo(ovenX + 132, GY - 196);
  ctx.stroke();
  // Counter line with jars and a knife block.
  ctx.fillStyle = "#6e3f1c";
  ctx.fillRect(0, GY - 150, W, 16);
  ctx.fillStyle = "rgba(255, 243, 214, 0.35)";
  ctx.fillRect(0, GY - 150, W, 3);
  ctx.fillStyle = "#8a5a30";
  ctx.fillRect(0, GY - 134, W, 134);
  ctx.strokeStyle = "rgba(43, 26, 12, 0.5)";
  ctx.lineWidth = 2;
  const doorSpacing = 150;
  const doorOffset = -(worldX * 0.55 % doorSpacing);
  for (let x = doorOffset - doorSpacing; x < W + doorSpacing; x += doorSpacing) {
    ctx.strokeRect(x + 14, GY - 118, 112, 96);
    ctx.fillStyle = "#5a3a17";
    ctx.beginPath();
    ctx.arc(x + 112, GY - 70, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  const jarSpacing = 260;
  const jarOffset = -(worldX * 0.55 % jarSpacing);
  for (let x = jarOffset - jarSpacing; x < W + jarSpacing; x += jarSpacing) {
    ctx.fillStyle = "rgba(220, 235, 240, 0.9)";
    roundedRect(ctx, x + 30, GY - 196, 34, 46, 6);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#c94f38";
    ctx.fillRect(x + 28, GY - 202, 38, 9);
    ctx.strokeRect(x + 28, GY - 202, 38, 9);
    ctx.fillStyle = "#7a4a22";
    ctx.fillRect(x + 96, GY - 192, 30, 42);
    ctx.strokeRect(x + 96, GY - 192, 30, 42);
    ctx.fillStyle = PALETTE.knife;
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.translate(x + 102 + k * 9, GY - 192);
      ctx.rotate(-0.16 + k * 0.14);
      ctx.fillRect(-2, -30, 4, 30);
      ctx.restore();
    }
  }
  // Chequered floor.
  const rowH = 26;
  const cellW = 86;
  const floorOffset = -(worldX % (cellW * 2));
  for (let row = 0; row < 5; row++) {
    const y = GY + row * rowH;
    for (let x = floorOffset - cellW * 2; x < W + cellW; x += cellW) {
      const dark = ((Math.round((x - floorOffset) / cellW) + row) % 2 + 2) % 2 === 0;
      ctx.fillStyle = dark ? "#b5543c" : "#f3e2c7";
      ctx.fillRect(x, y, cellW, rowH);
    }
  }
  ctx.fillStyle = "rgba(90, 40, 20, 0.25)";
  ctx.fillRect(0, GY, W, 4);
}

// ------------------------------------------------------------- obstacles

function drawFence(ctx, x, obstacle) {
  const base = GY;
  const h = obstacle.height;
  ctx.fillStyle = "#7c4f27";
  ctx.fillRect(x + 4, base - h, 12, h);
  ctx.fillRect(x + obstacle.width - 16, base - h, 12, h);
  ctx.fillRect(x + obstacle.width / 2 - 6, base - h + 6, 12, h - 6);
  ctx.fillStyle = "#96662f";
  ctx.fillRect(x - 4, base - h + 10, obstacle.width + 8, 11);
  ctx.fillRect(x - 4, base - h + 38, obstacle.width + 8, 11);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 4, base - h, 12, h);
  ctx.strokeRect(x + obstacle.width - 16, base - h, 12, h);
  ctx.strokeRect(x - 4, base - h + 10, obstacle.width + 8, 11);
  ctx.strokeRect(x - 4, base - h + 38, obstacle.width + 8, 11);
  ctx.strokeStyle = "rgba(43, 26, 12, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 6, base - h + 15);
  ctx.lineTo(x + obstacle.width - 8, base - h + 13);
  ctx.moveTo(x + 6, base - h + 43);
  ctx.lineTo(x + obstacle.width - 8, base - h + 45);
  ctx.stroke();
  ctx.fillStyle = "#4c3319";
  for (const nx of [x + 10, x + obstacle.width - 10]) {
    ctx.beginPath();
    ctx.arc(nx, base - h + 15, 2.2, 0, Math.PI * 2);
    ctx.arc(nx, base - h + 43, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHaybale(ctx, x, obstacle) {
  const cx = x + obstacle.width / 2;
  const cy = GY - obstacle.height / 2;
  const grad = ctx.createRadialGradient(cx - 12, cy - 14, 8, cx, cy, obstacle.width / 2);
  grad.addColorStop(0, "#f2cd7e");
  grad.addColorStop(1, "#d9a84e");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, obstacle.width / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(120, 82, 26, 0.8)";
  ctx.lineWidth = 2.4;
  for (let r = 8; r < obstacle.width / 2; r += 9) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0.4, Math.PI * 1.7);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(120, 82, 26, 0.5)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) {
    const angle = pseudo(cx + i * 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 12, cy + Math.sin(angle) * 12);
    ctx.lineTo(cx + Math.cos(angle) * (obstacle.width / 2 - 3), cy + Math.sin(angle) * (obstacle.width / 2 - 3));
    ctx.stroke();
  }
}

function drawCrates(ctx, x, obstacle) {
  const base = GY;
  const drawCrate = (cx, cy, w, h) => {
    ctx.fillStyle = "#a9713f";
    ctx.fillRect(cx, cy, w, h);
    ctx.strokeStyle = "#6e4a26";
    ctx.lineWidth = 3;
    ctx.strokeRect(cx, cy, w, h);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + w, cy + h);
    ctx.moveTo(cx + w, cy);
    ctx.lineTo(cx, cy + h);
    ctx.stroke();
  };
  drawCrate(x, base - 58, 58, 58);
  drawCrate(x + 52, base - 52, 46, 52);
  drawCrate(x + 16, base - obstacle.height, 52, 60);
  // A pumpkin perched on top for the season.
  ctx.fillStyle = "#d97742";
  ctx.beginPath();
  ctx.ellipse(x + 42, base - obstacle.height - 6, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5c7a3a";
  ctx.fillRect(x + 40, base - obstacle.height - 19, 4, 6);
}

function drawPuddle(ctx, x, obstacle, time) {
  const cx = x + obstacle.width / 2;
  ctx.fillStyle = "rgba(70, 116, 150, 0.85)";
  ctx.beginPath();
  ctx.ellipse(cx, GY + 8, obstacle.width / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(31, 52, 72, 0.8)";
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = "rgba(200, 226, 240, 0.7)";
  ctx.beginPath();
  ctx.ellipse(cx - 16, GY + 5, obstacle.width / 4, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(220, 240, 250, 0.65)";
  ctx.lineWidth = 1.6;
  const ripple = (time * 22 + cx) % 26;
  ctx.beginPath();
  ctx.ellipse(cx + 18, GY + 8, ripple, ripple * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawFlameVent(ctx, x, obstacle, time) {
  const cx = x + obstacle.width / 2;
  // The oven vent housing.
  ctx.fillStyle = PALETTE.ovenBody;
  roundedRect(ctx, x - 6, GY - 34, obstacle.width + 12, 34, 5);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.fillStyle = "#33373f";
  ctx.fillRect(x + 4, GY - 28, obstacle.width - 8, 8);
  ctx.fillStyle = "#c94f38";
  ctx.beginPath();
  ctx.arc(x + obstacle.width - 6, GY - 14, 4.4, 0, Math.PI * 2);
  ctx.fill();
  if (flameIsWarning(obstacle)) {
    // Pilot light: the warning blink before the jet roars.
    const blink = Math.sin(time * 26) > 0 ? 1 : 0.25;
    ctx.fillStyle = `rgba(255, 140, 66, ${blink})`;
    ctx.beginPath();
    ctx.ellipse(cx, GY - 38, 7, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 217, 122, 0.9)";
    ctx.beginPath();
    ctx.ellipse(cx, GY - 36, 3.4, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (!flameIsOn(obstacle)) return;
  const flicker = Math.sin(time * 31 + cx) * 7 + Math.sin(time * 47) * 4;
  const jetH = obstacle.height + flicker;
  const layers = [
    [30, "rgba(255, 110, 40, 0.55)"],
    [21, "rgba(255, 140, 66, 0.8)"],
    [12, "rgba(255, 217, 122, 0.95)"],
  ];
  for (const [halfW, color] of layers) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, GY - 30);
    ctx.quadraticCurveTo(cx - halfW * 0.7, GY - 30 - jetH * 0.55, cx, GY - 30 - jetH);
    ctx.quadraticCurveTo(cx + halfW * 0.7, GY - 30 - jetH * 0.55, cx + halfW, GY - 30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(122, 48, 16, 0.65)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawKnife(ctx, x, obstacle, time) {
  const cx = x + obstacle.width / 2;
  // The telegraph shadow on the ground.
  if (obstacle.knifeState === "telegraph" || obstacle.knifeState === "falling") {
    const progress = obstacle.knifeState === "falling"
      ? Math.max(0, Math.min(1, (obstacle.knifeY + 140) / (GY - 40)))
      : 0.25;
    ctx.fillStyle = `rgba(40, 24, 10, ${0.18 + progress * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(cx, GY + 4, 10 + progress * 14, 4 + progress * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (obstacle.knifeState === "telegraph") {
      ctx.fillStyle = CREAM;
      ctx.beginPath();
      ctx.arc(cx, GY - 204, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e5484d";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#e5484d";
      ctx.font = "bold 26px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("!", cx, GY - 196);
    }
  }
  if (obstacle.knifeState === "waiting" && x > W + 60) return;
  const topY = obstacle.knifeY;
  ctx.save();
  ctx.translate(cx, topY);
  if (obstacle.knifeState === "stuck") ctx.rotate(0.1);
  // Handle.
  ctx.fillStyle = "#5a3a17";
  roundedRect(ctx, -5, 0, 10, 26, 3);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#c9a06a";
  ctx.fillRect(-5, 4, 10, 3);
  ctx.fillRect(-5, 15, 10, 3);
  // Blade.
  const blade = ctx.createLinearGradient(-9, 0, 9, 0);
  blade.addColorStop(0, "#aeb6c2");
  blade.addColorStop(0.5, "#eef1f6");
  blade.addColorStop(1, "#98a1ad");
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-8, 26);
  ctx.lineTo(8, 26);
  ctx.lineTo(6, 58);
  ctx.quadraticCurveTo(2, 70, -4, obstacle.height);
  ctx.quadraticCurveTo(-7, 52, -8, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // The glint that sells the danger.
  if (obstacle.knifeState !== "stuck" && Math.sin(time * 9 + cx) > 0.55) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
    ctx.beginPath();
    const gx = 4;
    const gy = 40;
    ctx.moveTo(gx, gy - 9);
    ctx.lineTo(gx + 2.4, gy - 2.4);
    ctx.lineTo(gx + 9, gy);
    ctx.lineTo(gx + 2.4, gy + 2.4);
    ctx.lineTo(gx, gy + 9);
    ctx.lineTo(gx - 2.4, gy + 2.4);
    ctx.lineTo(gx - 9, gy);
    ctx.lineTo(gx - 2.4, gy - 2.4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (obstacle.knifeState === "stuck") {
    ctx.strokeStyle = "rgba(60, 36, 16, 0.55)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 12, GY + 3);
    ctx.lineTo(cx - 3, GY + 7);
    ctx.lineTo(cx + 6, GY + 4);
    ctx.lineTo(cx + 14, GY + 8);
    ctx.stroke();
  }
}

export function drawObstacle(ctx, obstacle, screenX, time) {
  switch (obstacle.kind) {
    case "fence": drawFence(ctx, screenX, obstacle); break;
    case "haybale": drawHaybale(ctx, screenX, obstacle); break;
    case "crates": drawCrates(ctx, screenX, obstacle); break;
    case "puddle": drawPuddle(ctx, screenX, obstacle, time); break;
    case "flame": drawFlameVent(ctx, screenX, obstacle, time); break;
    case "knife": drawKnife(ctx, screenX, obstacle, time); break;
  }
}

export function drawHaystack(ctx, x, width, front) {
  const cx = x + width / 2;
  const grad = ctx.createLinearGradient(0, GY - 120, 0, GY);
  grad.addColorStop(0, front ? "#e8bc62" : "#dcb356");
  grad.addColorStop(1, "#c79a3e");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(x, GY);
  ctx.quadraticCurveTo(cx, GY - (front ? 92 : 138), x + width, GY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(120, 82, 26, 0.75)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const sx = x + 14 + pseudo(cx + i * 3) * (width - 28);
    const sy = GY - 8 - pseudo(cx + i * 11) * (front ? 58 : 92);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 10, sy + 12);
    ctx.stroke();
  }
}

export function drawPickup(ctx, pickup, screenX, time) {
  const y = pickup.y + Math.sin(pickup.bob) * 4;
  if (pickup.kind === "corn") {
    ctx.save();
    ctx.translate(screenX, y);
    ctx.rotate(-0.5);
    ctx.fillStyle = "#7a9a4e";
    ctx.beginPath();
    ctx.moveTo(-4, 12);
    ctx.quadraticCurveTo(-16, 2, -14, -12);
    ctx.quadraticCurveTo(-4, -2, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(4, 12);
    ctx.quadraticCurveTo(16, 2, 14, -12);
    ctx.quadraticCurveTo(4, -2, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "rgba(150, 95, 10, 0.8)";
    for (let r = -2; r <= 2; r++) {
      for (let c = -1; c <= 1; c++) {
        ctx.beginPath();
        ctx.arc(c * 5, r * 5.4, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else {
    const glow = ctx.createRadialGradient(screenX, y, 2, screenX, y, 34);
    glow.addColorStop(0, "rgba(255, 233, 163, 0.85)");
    glow.addColorStop(1, "rgba(255, 233, 163, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(screenX - 36, y - 36, 72, 72);
    ctx.save();
    ctx.translate(screenX, y);
    ctx.rotate(-0.7 + Math.sin(time * 3) * 0.12);
    ctx.fillStyle = "#f6c453";
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#8a5a00";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.stroke();
    ctx.restore();
  }
}

// -------------------------------------------------------------- turkey

export function drawTurkey(ctx, turkey, time, mood) {
  const x = turkey.x;
  const groundY = turkey.y;
  const ducking = turkey.ducking && turkey.onGround;
  const bodyY = groundY - (ducking ? 24 : 36);
  const squash = turkey.stumble > 0 ? Math.sin(turkey.stumble * 30) * 0.06 : 0;

  // Shadow.
  const airHeight = Math.max(0, RUN.turkeyGroundY - groundY);
  ctx.fillStyle = `rgba(50, 30, 12, ${Math.max(0.1, 0.34 - airHeight / 900)})`;
  ctx.beginPath();
  ctx.ellipse(x, GY + 8, 48 - airHeight * 0.05, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  // Draw the turkey larger than its hitbox, with a dark silhouette
  // edge, so it reads at a glance in screenshots and in play.
  ctx.translate(x, groundY);
  ctx.scale(1.27, 1.27);
  ctx.translate(0, bodyY - groundY);
  ctx.scale(1 + squash, 1 - squash);
  if (turkey.invulnerable > 0 && Math.sin(time * 30) > 0.2) ctx.globalAlpha = 0.55;
  if (!turkey.onGround) ctx.rotate(Math.max(-0.14, Math.min(0.2, turkey.vy / 3200)));
  if (turkey.dashing > 0) ctx.rotate(0.08);

  // Tail fan: the turkey's proud Thanksgiving plumage.
  const fanSpread = ducking ? 0.5 : 1;
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.translate(-26, 2);
    ctx.rotate(i * 0.24 * fanSpread - 0.5);
    const featherGrad = ctx.createLinearGradient(0, 0, -52, 0);
    featherGrad.addColorStop(0, PALETTE.turkeyDark);
    featherGrad.addColorStop(0.75, PALETTE.turkeyBody);
    featherGrad.addColorStop(1, PALETTE.featherTip);
    ctx.fillStyle = featherGrad;
    ctx.beginPath();
    ctx.ellipse(-26, 0, 27, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.stroke();
    ctx.strokeStyle = "rgba(43, 26, 12, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-50, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Legs with a running cycle: a dark under-stroke keeps the thin
  // legs readable against the path.
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    const phase = turkey.runCycle * Math.PI * 2 + (side > 0 ? Math.PI : 0);
    const lift = turkey.onGround ? Math.max(0, Math.sin(phase)) * 12 : 8 + side * 3;
    const swing = turkey.onGround ? Math.cos(phase) * 11 : 4 * side;
    const hipX = -2 + side * 7;
    const hipY = 20;
    const footX = hipX + swing;
    const footY = (ducking ? 22 : 34) - lift;
    for (const [color, width] of [[INK, 7.4], ["#e08a3c", 4.6]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(footX, footY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(footX, footY);
      ctx.lineTo(footX + 8, footY + 1.5);
      ctx.moveTo(footX, footY);
      ctx.lineTo(footX + 3, footY + 4);
      ctx.stroke();
    }
  }

  // Body.
  const bodyGrad = ctx.createRadialGradient(-8, -14, 8, 0, 0, 46);
  bodyGrad.addColorStop(0, PALETTE.turkeyLight);
  bodyGrad.addColorStop(0.6, PALETTE.turkeyBody);
  bodyGrad.addColorStop(1, PALETTE.turkeyDark);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, ducking ? 40 : 37, ducking ? 19 : 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Feather scallops.
  ctx.strokeStyle = "rgba(43, 26, 12, 0.42)";
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.beginPath();
      ctx.arc(-18 + col * 11, -8 + row * 9, 6.5, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  // Wing: flaps hard in the air, pumps while running.
  const wingFlap = !turkey.onGround
    ? Math.sin(time * 34) * 0.85
    : Math.sin(turkey.runCycle * Math.PI * 2) * 0.22;
  ctx.save();
  ctx.translate(-4, -6);
  ctx.rotate(0.35 + wingFlap);
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(-12, 4, 22, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(-10, 2, 17, 6.4, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Neck and head: a cream face with a red wattle reads instantly
  // against the dusk sky, even at thumbnail size.
  const headX = ducking ? 34 : 30;
  const headY = ducking ? -8 : -26;
  for (const [color, width] of [[INK, 13.5], ["#b5543c", 9.5]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(24, -8);
    ctx.quadraticCurveTo(30, -16, headX, headY + 4);
    ctx.stroke();
  }
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.arc(headX, headY, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Snood and wattle.
  ctx.fillStyle = "#e5484d";
  ctx.beginPath();
  ctx.ellipse(headX + 7, headY - 8, 3.2, 6.4, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(headX + 4, headY + 10, 4.8, 7.4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Beak.
  ctx.fillStyle = "#f2a541";
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 2);
  ctx.lineTo(headX + 22, headY + 1.4);
  ctx.lineTo(headX + 8, headY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Eye: determined, blinking, wider when the farmer closes in.
  if (turkey.blink > 0) {
    ctx.strokeStyle = "#2b1a0c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(headX + 1, headY - 2);
    ctx.lineTo(headX + 8, headY - 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(headX + 4.4, headY - 2.4, mood === "panic" ? 4.6 : 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b1a0c";
    ctx.beginPath();
    ctx.arc(headX + 5.6, headY - 2.4, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(headX - 1, headY - 8.4);
  ctx.lineTo(headX + 8, headY - 6.2);
  ctx.stroke();

  ctx.restore();

  // Dash speed lines.
  if (turkey.dashing > 0) {
    ctx.strokeStyle = "rgba(255, 244, 214, 0.75)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const ly = bodyY - 18 + i * 12;
      const len = 34 + Math.sin(time * 40 + i * 2) * 12;
      ctx.beginPath();
      ctx.moveTo(x - 44, ly);
      ctx.lineTo(x - 44 - len, ly);
      ctx.stroke();
    }
  }
}

// -------------------------------------------------------------- farmer

export function drawFarmer(ctx, turkey, farmer, stageId, time) {
  const x = farmerX(turkey, farmer);
  if (x < -160) return;
  const baseY = GY;
  const cycle = farmer.runCycle * Math.PI * 2;
  const bob = Math.abs(Math.sin(cycle)) * 5;

  ctx.fillStyle = "rgba(50, 30, 12, 0.3)";
  ctx.beginPath();
  ctx.ellipse(x, GY + 8, 42, 7.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x, baseY - bob);
  ctx.scale(1.2, 1.2);

  // Legs in overalls, pumping, with a dark under-stroke so the
  // stride stays readable against the path.
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    const phase = cycle + (side > 0 ? Math.PI : 0);
    const swing = Math.cos(phase) * 17;
    const lift = Math.max(0, Math.sin(phase)) * 13;
    for (const [color, width] of [[INK, 13], [PALETTE.farmerOveralls, 9.5]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(side * 6, -52);
      ctx.lineTo(side * 6 + swing * 0.55, -26 - lift * 0.4);
      ctx.lineTo(side * 6 + swing, -lift);
      ctx.stroke();
    }
    ctx.strokeStyle = "#3a2410";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(side * 6 + swing, -lift);
    ctx.lineTo(side * 6 + swing + 12, -lift + 1);
    ctx.stroke();
  }

  // Torso: checked shirt under overalls.
  ctx.fillStyle = PALETTE.farmerShirt;
  roundedRect(ctx, -17, -98, 34, 50, 8);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.strokeStyle = "rgba(90, 24, 14, 0.6)";
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 11, -98);
    ctx.lineTo(i * 11, -52);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-15, -64, 30, 16);
  ctx.fillRect(-13, -96, 7, 34);
  ctx.fillRect(6, -96, 7, 34);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(-15, -64, 30, 16);
  ctx.fillStyle = "#e0b458";
  ctx.beginPath();
  ctx.arc(-9.5, -64, 2.6, 0, Math.PI * 2);
  ctx.arc(9.5, -64, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Arms: the back arm pumps, the front arm reaches for the turkey.
  const reach = farmer.searching ? 0.35 : 1;
  const backSwing = Math.cos(cycle) * 13;
  for (const [color, width] of [[INK, 12], [PALETTE.farmerShirt, 8.5]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(-12, -90);
    ctx.lineTo(-12 - backSwing, -64);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -90);
    ctx.lineTo(12 + 22 * reach, -78 + Math.sin(cycle * 1.4) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = "#f0b98a";
  ctx.beginPath();
  ctx.arc(12 + 24 * reach, -78 + Math.sin(cycle * 1.4) * 3, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  // What the farmer carries: a net on the farm, the carving knife in
  // the kitchen.
  const handX = 12 + 24 * reach;
  const handY = -78 + Math.sin(cycle * 1.4) * 3;
  if (stageId === "kitchen") {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(0.5 + Math.sin(cycle * 1.4) * 0.12);
    ctx.fillStyle = "#5a3a17";
    ctx.fillRect(0, -3, 16, 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.strokeRect(0, -3, 16, 6);
    const blade = ctx.createLinearGradient(0, -6, 0, 6);
    blade.addColorStop(0, "#eef1f6");
    blade.addColorStop(1, "#98a1ad");
    ctx.fillStyle = blade;
    ctx.beginPath();
    ctx.moveTo(16, -5);
    ctx.lineTo(46, -2);
    ctx.quadraticCurveTo(54, 0, 46, 4);
    ctx.lineTo(16, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(-0.42 + Math.sin(cycle * 1.4) * 0.08);
    ctx.strokeStyle = "#5b3a1e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(34, -26);
    ctx.stroke();
    ctx.strokeStyle = "#d8dde3";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(44, -34, 17, 12, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(44, -34, 18.5, 13.5, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(240, 246, 250, 0.85)";
    ctx.lineWidth = 1.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(44 + i * 8 - 6, -44);
      ctx.lineTo(44 + i * 8 + 6, -24);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Head: determined, shouting when close, baffled when searching.
  ctx.fillStyle = "#f0b98a";
  ctx.beginPath();
  ctx.arc(2, -112, 15.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -123, 24, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2, -124, 13.5, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2b1a0c";
  if (farmer.searching) {
    ctx.beginPath();
    ctx.arc(8, -113, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b1a0c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(9, -103, 3.4, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(9, -114, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b1a0c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(3, -120);
    ctx.lineTo(13, -118);
    ctx.stroke();
    ctx.fillStyle = "#7a3b26";
    ctx.beginPath();
    ctx.ellipse(10, -103, 4.4, farmer.gap < 190 ? 3.4 : 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sweat when the turkey pulls away.
  if (farmer.gap > 400) {
    ctx.fillStyle = "rgba(150, 200, 235, 0.9)";
    const dropY = -118 + ((farmer.sweatTimer * 40) % 16);
    ctx.beginPath();
    ctx.ellipse(-13, dropY, 2.6, 4, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Speech marks: spotted after hiding, puzzled while searching.
  if (farmer.spottedFlash > 0 || farmer.searching) {
    const spotted = farmer.spottedFlash > 0;
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.arc(x + 6, GY - 164, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spotted ? "#e5484d" : "#2f4f6f";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = spotted ? "#e5484d" : "#2f4f6f";
    ctx.font = "bold 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(spotted ? "!" : "?", x + 6, GY - 154);
  }
}

// --------------------------------------------------------------- scene

function drawEscapeGate(ctx, screenX) {
  // The woods gate at the end of the run: pines, an open gate, and
  // the promise of a Thanksgiving spent free.
  ctx.fillStyle = "#4a6b3a";
  for (const [dx, h] of [[-70, 190], [-30, 240], [90, 220], [130, 180]]) {
    ctx.beginPath();
    ctx.moveTo(screenX + dx, GY);
    ctx.lineTo(screenX + dx + 26, GY - h);
    ctx.lineTo(screenX + dx + 52, GY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#6e4a26";
  ctx.fillRect(screenX - 6, GY - 120, 10, 120);
  ctx.fillRect(screenX + 66, GY - 120, 10, 120);
  ctx.save();
  ctx.translate(screenX + 4, GY - 108);
  ctx.rotate(-0.5);
  ctx.fillStyle = "#96662f";
  ctx.fillRect(0, 0, 62, 8);
  ctx.fillRect(0, 30, 62, 8);
  ctx.fillRect(0, 60, 62, 8);
  ctx.fillRect(4, -4, 8, 76);
  ctx.fillRect(50, -4, 8, 76);
  ctx.restore();
  ctx.fillStyle = "#f3e2c7";
  roundedRect(ctx, screenX - 34, GY - 168, 140, 34, 6);
  ctx.fill();
  ctx.strokeStyle = "#7a4a22";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.fillStyle = "#6e2b20";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("FREEDOM WOODS", screenX + 36, GY - 146);
}

export function drawScene(ctx, game) {
  const { world, turkey, farmer, distance, stage, time } = game;
  const worldX = game.worldX;
  if (stage.id === "kitchen") {
    drawKitchen(ctx, worldX, time);
  } else {
    drawFarmSky(ctx, worldX, time);
    const barnSpacing = 2100;
    const barnOffset = -((worldX * 0.32) % barnSpacing);
    for (let x = barnOffset - barnSpacing; x < W + barnSpacing; x += barnSpacing) {
      drawBarn(ctx, x + 500, GY - 40, 0.92);
    }
    if (stage.id === "orchard") {
      const treeSpacing = 330;
      const treeOffset = -((worldX * 0.5) % treeSpacing);
      for (let x = treeOffset - treeSpacing; x < W + treeSpacing; x += treeSpacing) {
        drawOrchardTree(ctx, x + 120, GY - 6, Math.floor((x + worldX * 0.5) / treeSpacing));
      }
    }
    drawFenceLine(ctx, worldX);
    drawGround(ctx, worldX);
  }

  const toScreen = (wx) => wx - worldX + turkey.x;

  for (const zone of world.hideZones) {
    const sx = toScreen(zone.x);
    if (sx > -260 && sx < W + 60) drawHaystack(ctx, sx, zone.width, false);
  }
  for (const pickup of world.pickups) {
    const sx = toScreen(pickup.x);
    if (sx > -60 && sx < W + 60) drawPickup(ctx, pickup, sx, time);
  }
  for (const obstacle of world.obstacles) {
    const sx = toScreen(obstacle.x);
    if (sx > -180 && sx < W + 180) drawObstacle(ctx, obstacle, sx, time);
  }

  const remainingPx = RUN.escapeDistance * RUN.pixelsPerMetre - worldX;
  if (remainingPx < 1500) drawEscapeGate(ctx, turkey.x + remainingPx);

  drawFarmer(ctx, turkey, farmer, stage.id, time);
  const mood = farmer.gap < 190 ? "panic" : "calm";
  drawTurkey(ctx, turkey, time, mood);

  if (turkey.hidden) {
    for (const zone of world.hideZones) {
      const sx = toScreen(zone.x);
      if (turkey.x > sx && turkey.x < sx + zone.width) {
        drawHaystack(ctx, sx, zone.width, true);
      }
    }
  }

  // Danger vignette when the farmer is breathing down the turkey's neck.
  if (farmer.gap < 200 && game.mode === "playing") {
    const strength = (1 - farmer.gap / 200) * (0.32 + Math.sin(time * 6) * 0.08);
    const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, H * 0.85);
    vignette.addColorStop(0, "rgba(180, 30, 20, 0)");
    vignette.addColorStop(1, `rgba(180, 30, 20, ${Math.max(0, strength)})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }
}
