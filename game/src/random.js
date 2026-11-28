// A tiny seeded random generator so screenshot presets and obstacle
// layouts are reproducible: same seed, same farm.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    // mulberry32
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    range(min, max) {
      return min + next() * (max - min);
    },
    int(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    pick(items) {
      return items[Math.floor(next() * items.length)];
    },
    chance(p) {
      return next() < p;
    },
  };
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = Number(params.get("seed"));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 20261126;
}
