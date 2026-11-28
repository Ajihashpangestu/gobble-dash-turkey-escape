// Heads-up display and menus for Gobble Dash: score, distance and
// lives during the run, the title screen, pause and end screens.
// Buttons are plain rectangles the main loop hit-tests for clicks.

import { VIEW, RUN, STAGES, PALETTE } from "./config.js";

const W = VIEW.width;
const H = VIEW.height;

function panel(ctx, x, y, w, h, fill = "rgba(255, 243, 214, 0.95)") {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.stroke();
}

export function getButtons(game) {
  const buttons = [];
  if (game.mode === "title") {
    buttons.push({ id: "play", x: W / 2 - 150, y: 428, w: 300, h: 62, label: "▶  RUN, TURKEY, RUN!" });
    buttons.push({ id: "howto", x: W / 2 - 150, y: 504, w: 300, h: 50, label: game.showHowTo ? "Close the guide" : "How to play" });
  } else if (game.mode === "paused") {
    buttons.push({ id: "resume", x: W / 2 - 140, y: 330, w: 280, h: 54, label: "Keep running" });
    buttons.push({ id: "restart", x: W / 2 - 140, y: 398, w: 280, h: 54, label: "Restart the escape" });
    buttons.push({ id: "title", x: W / 2 - 140, y: 466, w: 280, h: 54, label: "Back to title" });
  } else if (game.mode === "caught" || game.mode === "escaped") {
    buttons.push({ id: "restart", x: W / 2 - 290, y: 520, w: 270, h: 58, label: "↻  Run again" });
    buttons.push({ id: "title", x: W / 2 + 20, y: 520, w: 270, h: 58, label: "Title screen" });
  } else if (game.mode === "playing") {
    buttons.push({ id: "btn-jump", x: W - 118, y: H - 118, w: 92, h: 92, label: "JUMP", round: true });
    buttons.push({ id: "btn-dash", x: W - 226, y: H - 104, w: 80, h: 80, label: "DASH", round: true });
    buttons.push({ id: "btn-duck", x: 26, y: H - 104, w: 80, h: 80, label: "DUCK", round: true });
    buttons.push({ id: "pause", x: W - 64, y: 76, w: 44, h: 44, label: "❚❚" });
    buttons.push({ id: "mute", x: W - 116, y: 76, w: 44, h: 44, label: game.audio.muted ? "✕" : "♪" });
  }
  return buttons;
}

function drawButton(ctx, button, hovered, primary = false) {
  ctx.save();
  if (button.round) {
    ctx.fillStyle = hovered ? "rgba(246, 196, 83, 0.95)" : "rgba(255, 243, 214, 0.92)";
    ctx.beginPath();
    ctx.arc(button.x + button.w / 2, button.y + button.h / 2, button.w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2);
  } else {
    const grad = ctx.createLinearGradient(0, button.y, 0, button.y + button.h);
    if (primary) {
      grad.addColorStop(0, hovered ? "#ffb84d" : "#f29b38");
      grad.addColorStop(1, hovered ? "#e07f24" : "#c96a1e");
    } else {
      grad.addColorStop(0, hovered ? "#fff8e6" : "#fff3d6");
      grad.addColorStop(1, hovered ? "#f6e3c2" : "#eed3a4");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(button.x, button.y, button.w, button.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `bold ${primary ? 24 : 20}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  }
  ctx.restore();
}

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? PALETTE.heart : "rgba(120, 90, 70, 0.45)";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-13, -4, -8, -15, 0, -7);
  ctx.bezierCurveTo(8, -15, 13, -4, 0, 8);
  ctx.fill();
  if (filled) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.beginPath();
    ctx.arc(-4.4, -6, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHud(ctx, game) {
  const { score, distance, lives, turkey, farmer, stage } = game;
  panel(ctx, 16, 14, W - 32, 56);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#6e2b20";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("SCORE", 34, 38);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText(String(Math.floor(score)).padStart(6, "0"), 34, 64);

  // Escape progress: distance bar with stage ticks.
  const barX = 330;
  const barW = 560;
  ctx.fillStyle = "#6e2b20";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`ESCAPE ROUTE · ${Math.floor(distance)} m / ${RUN.escapeDistance} m`, barX + barW / 2, 38);
  ctx.fillStyle = "rgba(20, 12, 4, 0.8)";
  ctx.beginPath();
  ctx.roundRect(barX, 46, barW, 15, 7);
  ctx.fill();
  const progress = Math.max(0, Math.min(1, distance / RUN.escapeDistance));
  const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  fillGrad.addColorStop(0, "#7a9a4e");
  fillGrad.addColorStop(1, "#f6c453");
  ctx.fillStyle = fillGrad;
  ctx.beginPath();
  ctx.roundRect(barX + 2, 48, Math.max(0, (barW - 4) * progress), 11, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  for (const s of STAGES.slice(1)) {
    const tx = barX + (s.from / RUN.escapeDistance) * barW;
    ctx.fillRect(tx - 1, 44, 2, 19);
  }
  ctx.font = "13px Georgia, serif";
  ctx.fillText("🏁", barX + barW + 16, 60);

  // Lives.
  ctx.textAlign = "right";
  ctx.fillStyle = "#6e2b20";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("LIVES", W - 36, 38);
  for (let i = 0; i < 3; i++) {
    drawHeart(ctx, W - 116 + i * 34, 54, i < lives);
  }

  // Dash meter and farmer proximity, stacked at the left.
  panel(ctx, 16, 80, 252, 64);
  ctx.textAlign = "left";
  ctx.fillStyle = "#6e2b20";
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText("FEATHER DASH", 28, 100);
  const dashReady = turkey.dashCooldown <= 0;
  const dashFrac = dashReady ? 1 : 1 - turkey.dashCooldown / RUN.dashCooldown;
  ctx.fillStyle = "rgba(20, 12, 4, 0.8)";
  ctx.beginPath();
  ctx.roundRect(28, 106, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = dashReady ? "#f6c453" : "#a9713f";
  ctx.beginPath();
  ctx.roundRect(29, 107, 148 * Math.max(0, Math.min(1, dashFrac)), 8, 4);
  ctx.fill();
  ctx.fillStyle = dashReady ? "#8a5a00" : "#7a5a34";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText(dashReady ? "READY!" : "…", 186, 115);

  ctx.fillStyle = "#6e2b20";
  ctx.font = "bold 13px Georgia, serif";
  ctx.fillText("FARMER", 28, 134);
  const danger = 1 - Math.max(0, Math.min(1, (farmer.gap - 46) / 420));
  ctx.fillStyle = "rgba(20, 12, 4, 0.8)";
  ctx.beginPath();
  ctx.roundRect(96, 126, 82, 10, 5);
  ctx.fill();
  ctx.fillStyle = danger > 0.72 ? "#e5484d" : danger > 0.45 ? "#f29b38" : "#7a9a4e";
  ctx.beginPath();
  ctx.roundRect(97, 127, 80 * danger, 8, 4);
  ctx.fill();
  ctx.fillStyle = turkey.hidden ? "#3f6b24" : danger > 0.72 ? "#b4232a" : "#7a5a34";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText(turkey.hidden ? "HIDDEN" : danger > 0.72 ? "SO CLOSE!" : "CHASING", 186, 135);

  // Stage name, small under the bar.
  ctx.fillStyle = "rgba(255, 243, 214, 0.95)";
  ctx.beginPath();
  ctx.roundRect(W / 2 - 190, 80, 380, 30, 9);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(stage.name, W / 2, 101);

  // Floating score messages.
  for (const message of game.messages) {
    const alpha = Math.max(0, 1 - message.age / 1.1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = message.color || "#ffe9a3";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 5;
    const y = message.y - message.age * 44;
    ctx.strokeText(message.text, message.x, y);
    ctx.fillText(message.text, message.x, y);
    ctx.globalAlpha = 1;
  }

  // Stage banner.
  if (game.banner && game.banner.age < 2.2) {
    const t = game.banner.age;
    const alpha = t < 0.25 ? t / 0.25 : t > 1.7 ? Math.max(0, (2.2 - t) / 0.5) : 1;
    ctx.globalAlpha = alpha;
    panel(ctx, W / 2 - 330, 196, 660, 92);
    ctx.fillStyle = "#6e2b20";
    ctx.font = "bold 38px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(game.banner.title, W / 2, 240);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = "18px Georgia, serif";
    ctx.fillText(game.banner.subtitle, W / 2, 268);
    ctx.globalAlpha = 1;
  }

  for (const button of getButtons(game)) {
    drawButton(ctx, button, isHovered(game, button));
  }
}

export function isHovered(game, button) {
  const p = game.pointer;
  return p && p.x >= button.x && p.x <= button.x + button.w && p.y >= button.y && p.y <= button.y + button.h;
}

export function drawTitle(ctx, game) {
  ctx.fillStyle = "rgba(43, 26, 12, 0.16)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.font = "bold 98px Georgia, serif";
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 11;
  ctx.strokeText("GOBBLE DASH", W / 2, 154);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText("GOBBLE DASH", W / 2, 154);
  ctx.font = "italic bold 31px Georgia, serif";
  ctx.lineWidth = 6;
  ctx.strokeText("— The Great Thanksgiving Escape —", W / 2, 200);
  ctx.fillStyle = "#ffd97a";
  ctx.fillText("— The Great Thanksgiving Escape —", W / 2, 200);
  ctx.font = "bold 19px Georgia, serif";
  ctx.lineWidth = 4.5;
  ctx.strokeText("One turkey. One farmer. One oven with its door open. Run 3,000 metres to Freedom Woods!", W / 2, 238);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText("One turkey. One farmer. One oven with its door open. Run 3,000 metres to Freedom Woods!", W / 2, 238);

  panel(ctx, W / 2 - 330, 262, 660, 140);
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillStyle = "#6e2b20";
  ctx.fillText("HOW THE ESCAPE WORKS", W / 2, 292);
  ctx.font = "16.5px Georgia, serif";
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText("Jump fences, duck under carving knives, dash past oven flames,", W / 2, 320);
  ctx.fillText("hide in haystacks when the farmer closes in, and grab corn for speed.", W / 2, 344);
  ctx.fillText("Three hits — or one grab — and dinner is served. Yours.", W / 2, 368);
  if (game.best > 0) {
    ctx.fillStyle = "#8a5a00";
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillText(`Best escape score so far: ${game.best}`, W / 2, 392);
  }

  for (const button of getButtons(game)) {
    drawButton(ctx, button, isHovered(game, button), button.id === "play");
  }

  if (game.showHowTo) {
    panel(ctx, W / 2 - 380, 566, 760, 132);
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillStyle = "#6e2b20";
    ctx.fillText("CONTROLS", W / 2, 592);
    ctx.font = "15.5px Georgia, serif";
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText("Space / ↑ / click — jump (again mid-air to flap)      ↓ / S — duck & hide in haystacks", W / 2, 618);
    ctx.fillText("Shift / → / right-click — feather dash      P — pause      M — mute      Enter — confirm", W / 2, 642);
    ctx.fillText("Watch the farmer meter: corn, dashes and hiding push him back. Near misses earn bonus points.", W / 2, 666);
  }
}

export function drawPause(ctx, game) {
  ctx.fillStyle = "rgba(29, 18, 8, 0.55)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 260, 220, 520, 340);
  ctx.textAlign = "center";
  ctx.fillStyle = "#6e2b20";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("Catching your breath", W / 2, 286);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "17px Georgia, serif";
  ctx.fillText(`Score ${Math.floor(game.score)} · ${Math.floor(game.distance)} m escaped · ${game.lives} lives left`, W / 2, 318);
  for (const button of getButtons(game)) {
    drawButton(ctx, button, isHovered(game, button), button.id === "resume");
  }
}

function drawStats(ctx, game, centerY) {
  const rows = [
    ["Final score", String(Math.floor(game.score))],
    ["Distance run", `${Math.floor(game.distance)} m`],
    ["Corn grabbed", String(game.stats.corn)],
    ["Near misses", String(game.stats.nearMisses)],
    ["Time on the run", `${game.stats.seconds.toFixed(1)} s`],
    ["Best score", String(Math.max(game.best, Math.floor(game.score)))],
  ];
  ctx.font = "18px Georgia, serif";
  rows.forEach(([label, value], i) => {
    const y = centerY + i * 30;
    ctx.fillStyle = "#6e2b20";
    ctx.textAlign = "right";
    ctx.fillText(label, W / 2 - 16, y);
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = "left";
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText(value, W / 2 + 16, y);
    ctx.font = "18px Georgia, serif";
  });
}

export function drawEnd(ctx, game) {
  const escaped = game.mode === "escaped";
  ctx.fillStyle = escaped ? "rgba(58, 80, 30, 0.34)" : "rgba(80, 24, 16, 0.42)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 360, 120, 720, 380);
  ctx.textAlign = "center";
  ctx.fillStyle = escaped ? "#3f6b24" : "#b4232a";
  ctx.font = "bold 64px Georgia, serif";
  ctx.fillText(escaped ? "FREE AT LAST!" : "CAUGHT!", W / 2, 196);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText(
    escaped
      ? "The turkey vanishes into Freedom Woods. Thanksgiving is cancelled."
      : "The farmer wins this round. The oven door creaks open…",
    W / 2,
    232,
  );
  drawStats(ctx, game, 282);
  for (const button of getButtons(game)) {
    drawButton(ctx, button, isHovered(game, button), button.id === "restart");
  }
}
