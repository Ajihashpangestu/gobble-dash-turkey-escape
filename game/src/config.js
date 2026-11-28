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
  // One warm Thanksgiving-dusk family across farm, orchard, kitchen
  // and menus: plum sky, ember horizon, cream paper, dark ink.
  ink: "#2b1a0c",
  cream: "#fff3d6",
  paper: "#f6e3c2",
  skyTop: "#4a3558",
  skyMid: "#c65d3b",
  skyLow: "#f2a65a",
  sun: "#ffe3a3",
  hillFar: "#6f7f45",
  hillNear: "#4f6b35",
  ground: "#7a4a2b",
  groundDark: "#5b3520",
  path: "#a9713f",
  barn: "#9e3527",
  barnRoof: "#5e241d",
  fence: "#5b3a1e",
  turkeyBody: "#7a4a26",
  turkeyDark: "#4a2c17",
  turkeyLight: "#c58a4a",
  featherTip: "#fff0c2",
  farmerShirt: "#b83a2a",
  farmerOveralls: "#2f4f6f",
  farmerHat: "#f0c46a",
  ovenBody: "#3f444d",
  flame: "#ff8c42",
  flameCore: "#ffd97a",
  knife: "#eef1f6",
  corn: "#ffd23f",
  heart: "#e5484d",
};
