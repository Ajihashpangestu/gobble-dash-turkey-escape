// Gobble Dash: shared tuning constants for the turkey escape run.

export const VIEW = { width: 1280, height: 720, groundY: 592 };

export const RUN = {
  escapeDistance: 3000, // metres to the woods gate: cross it and the turkey is free
  startSpeed: 340, // px/s of world scroll at the first step
  maxSpeed: 620,
  speedGainPerMetre: 0.09,
  pixelsPerMetre: 14,
  gravity: 2100,
  jumpVelocity: 880,
  flapVelocity: 640,
  dashBoost: 1.9,
  dashSeconds: 0.55,
  dashCooldown: 2.4,
  turkeyX: 320,
  turkeyGroundY: VIEW.groundY,
};

export const FARMER = {
  minGap: 46, // px behind the turkey when the grab lands
  startGap: 350,
  maxGap: 560,
  creepPerSecond: 6.2, // the farmer gains ground while the turkey dawdles
  stumbleCost: 88, // gap lost when the turkey trips on an obstacle
  dashGain: 90,
  hideGainPerSecond: 55,
  cornGain: 26,
};

export const STAGES = [
  { id: "farmyard", name: "Stage 1 · The Farmyard", from: 0, to: 1000 },
  { id: "orchard", name: "Stage 2 · Orchard & Barnyard", from: 1000, to: 2000 },
  { id: "kitchen", name: "Stage 3 · The Kitchen Gauntlet", from: 2000, to: 3000 },
];

export function stageAt(distance) {
  for (const stage of STAGES) {
    if (distance >= stage.from && distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export const SCORE = {
  perMetre: 1,
  corn: 50,
  goldenFeather: 120,
  nearMiss: 25,
  stageClear: 200,
  escapeBonus: 500,
};

export const PALETTE = {
  skyTop: "#7ec8e3",
  skyMid: "#f7b267",
  skyLow: "#f4845f",
  sun: "#ffd97a",
  hillFar: "#8a9a5b",
  hillNear: "#6b8f4e",
  ground: "#a9713f",
  groundDark: "#8a5a30",
  path: "#c98d54",
  barn: "#a63d2f",
  barnRoof: "#6e2b20",
  fence: "#8a5a30",
  turkeyBody: "#8a5a33",
  turkeyDark: "#6b4226",
  turkeyLight: "#b07d4a",
  featherTip: "#e8d5a3",
  farmerShirt: "#c94f38",
  farmerOveralls: "#3e5c76",
  farmerHat: "#e0b458",
  ovenBody: "#4a4e57",
  flame: "#ff8c42",
  flameCore: "#ffd97a",
  knife: "#d9dee6",
  corn: "#f6c453",
  heart: "#e5484d",
};
