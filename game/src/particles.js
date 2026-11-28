// Lightweight particles for Gobble Dash: autumn leaves drifting over
// the farm, dust at the turkey's feet, feathers when it dashes or is
// clipped, and sparks around the kitchen oven.

export function createParticles() {
  return { items: [], leafTimer: 0 };
}

function add(particles, item) {
  if (particles.items.length > 420) particles.items.splice(0, 40);
  particles.items.push(item);
}

export function spawnLeaf(particles, rng, viewWidth) {
  add(particles, {
    kind: "leaf",
    x: rng.range(-40, viewWidth),
    y: rng.range(-30, 60),
    vx: rng.range(-46, -12),
    vy: rng.range(24, 58),
    size: rng.range(5, 10),
    spin: rng.range(0, Math.PI * 2),
    spinRate: rng.range(-2.4, 2.4),
    hue: rng.pick(["#d97742", "#c94f38", "#e0a458", "#a63d2f"]),
    life: 9,
    age: 0,
  });
}

export function spawnDust(particles, rng, x, y, count = 3) {
  for (let i = 0; i < count; i++) {
    add(particles, {
      kind: "dust",
      x: x + rng.range(-16, 6),
      y: y + rng.range(-4, 2),
      vx: rng.range(-90, -30),
      vy: rng.range(-34, -6),
      size: rng.range(4, 9),
      spin: 0,
      spinRate: 0,
      hue: "#c9a06a",
      life: rng.range(0.35, 0.7),
      age: 0,
    });
  }
}

export function spawnFeathers(particles, rng, x, y, count = 6) {
  for (let i = 0; i < count; i++) {
    add(particles, {
      kind: "feather",
      x,
      y: y + rng.range(-24, 8),
      vx: rng.range(-170, -40),
      vy: rng.range(-90, 30),
      size: rng.range(7, 13),
      spin: rng.range(0, Math.PI * 2),
      spinRate: rng.range(-5, 5),
      hue: rng.pick(["#8a5a33", "#b07d4a", "#e8d5a3"]),
      life: rng.range(0.6, 1.1),
      age: 0,
    });
  }
}

export function spawnSparks(particles, rng, x, y, count = 4) {
  for (let i = 0; i < count; i++) {
    add(particles, {
      kind: "spark",
      x: x + rng.range(-8, 8),
      y,
      vx: rng.range(-40, 40),
      vy: rng.range(-160, -60),
      size: rng.range(2, 4),
      spin: 0,
      spinRate: 0,
      hue: rng.pick(["#ffd97a", "#ff8c42"]),
      life: rng.range(0.25, 0.5),
      age: 0,
    });
  }
}

export function spawnSparkle(particles, rng, x, y) {
  for (let i = 0; i < 5; i++) {
    add(particles, {
      kind: "sparkle",
      x: x + rng.range(-14, 14),
      y: y + rng.range(-14, 14),
      vx: rng.range(-24, 24),
      vy: rng.range(-40, -8),
      size: rng.range(2.5, 5),
      spin: rng.range(0, Math.PI),
      spinRate: 3,
      hue: "#ffe9a3",
      life: 0.45,
      age: 0,
    });
  }
}

export function updateParticles(particles, dt, rng, viewWidth, ambientLeaves) {
  if (ambientLeaves) {
    particles.leafTimer -= dt;
    if (particles.leafTimer <= 0) {
      spawnLeaf(particles, rng, viewWidth);
      particles.leafTimer = rng.range(0.25, 0.8);
    }
  }
  for (const item of particles.items) {
    item.age += dt;
    item.x += item.vx * dt;
    item.y += item.vy * dt;
    item.spin += item.spinRate * dt;
    if (item.kind === "feather") item.vy += 130 * dt;
    if (item.kind === "leaf") item.x += Math.sin(item.age * 3 + item.spin) * 22 * dt;
  }
  particles.items = particles.items.filter((item) => item.age < item.life && item.y < 760);
}

export function drawParticles(ctx, particles) {
  for (const item of particles.items) {
    const fade = 1 - item.age / item.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade * 1.6));
    ctx.translate(item.x, item.y);
    ctx.rotate(item.spin);
    ctx.fillStyle = item.hue;
    if (item.kind === "leaf") {
      ctx.beginPath();
      ctx.ellipse(0, 0, item.size, item.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === "feather") {
      ctx.beginPath();
      ctx.ellipse(0, 0, item.size, item.size * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(60,36,16,0.5)";
      ctx.beginPath();
      ctx.moveTo(-item.size, 0);
      ctx.lineTo(item.size, 0);
      ctx.stroke();
    } else if (item.kind === "sparkle") {
      ctx.beginPath();
      ctx.moveTo(0, -item.size * 1.8);
      ctx.lineTo(item.size * 0.5, -item.size * 0.5);
      ctx.lineTo(item.size * 1.8, 0);
      ctx.lineTo(item.size * 0.5, item.size * 0.5);
      ctx.lineTo(0, item.size * 1.8);
      ctx.lineTo(-item.size * 0.5, item.size * 0.5);
      ctx.lineTo(-item.size * 1.8, 0);
      ctx.lineTo(-item.size * 0.5, -item.size * 0.5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, item.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
