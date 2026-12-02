// Goldleaf Hollow — game data: canvas size, crops, seasons, quests, layout.
// Written fresh for the v3 rewrite. No line is copied from the earlier build.

export const VIEW_W = 1280;
export const VIEW_H = 640;
export const GOAL_COINS = 500;
export const LAST_DAY = 28;
export const MARKET_EVERY = 7;

// Eight crops. days = days to grow when watered on a normal day.
// fav = the season that grows this crop 25% faster.
// seedPrice = cost of one seed packet buy (double-click a packet).
// hue drives the painted fruit; leaf is the foliage colour.
export const CROPS = [
  { id: 'sunpetal',  name: 'Sunpetal',        short: 'Sunpetal',  days: 2, price: 12, fav: 'Autumn', seedPrice: 4,  seeds: 6, hue: '#f7c948', leaf: '#5da244' },
  { id: 'tomato',    name: 'Ruby Tomato',     short: 'Tomato',    days: 3, price: 18, fav: 'Summer', seedPrice: 6,  seeds: 4, hue: '#e2483d', leaf: '#3f8f3a' },
  { id: 'carrot',    name: 'Ember Carrot',    short: 'Carrot',    days: 2, price: 10, fav: 'Spring', seedPrice: 3,  seeds: 6, hue: '#f07f2e', leaf: '#58a34c' },
  { id: 'pumpkin',   name: 'Harvest Pumpkin', short: 'Pumpkin',   days: 4, price: 30, fav: 'Autumn', seedPrice: 8,  seeds: 2, hue: '#ef8f2a', leaf: '#4c8a3f' },
  { id: 'moonberry', name: 'Moonberry',       short: 'Moonberry', days: 3, price: 25, fav: 'Winter', seedPrice: 10, seeds: 2, hue: '#8a6fd8', leaf: '#6f9f5a' },
  { id: 'corn',      name: 'Golden Corn',     short: 'Corn',      days: 4, price: 22, fav: 'Summer', seedPrice: 7,  seeds: 3, hue: '#f2d13c', leaf: '#7fb84a' },
  { id: 'lettuce',   name: 'Frost Lettuce',   short: 'Lettuce',   days: 1, price: 8,  fav: 'Winter', seedPrice: 2,  seeds: 6, hue: '#8fd07a', leaf: '#5fae5f' },
  { id: 'strawberry',name: 'Star Strawberry', short: 'Strawberry',days: 3, price: 28, fav: 'Spring', seedPrice: 9,  seeds: 2, hue: '#e83a5c', leaf: '#4e9a44' },
];

export const SEASONS = [
  { name: 'Spring', code: 'spr', weather: 'Sunny', flavor: 'Gentle rain, steady growth.',   bg: 'bg-spring.jpg' },
  { name: 'Summer', code: 'sum', weather: 'Sunny', flavor: 'Warm sun, quick growth.',       bg: 'bg-summer.jpg' },
  { name: 'Autumn', code: 'aut', weather: 'Sunny', flavor: 'Cool air, golden light. Pumpkins love it.', bg: 'bg-autumn.jpg' },
  { name: 'Winter', code: 'win', weather: 'Snowy', flavor: 'Frost slows everything, Moonberries endure.', bg: 'bg-winter.jpg' },
];

// The year's eight quests, in board order. Each pays its reward once.
export const QUESTS = [
  { id: 'sprout',   text: 'Grow your first sprout', reward: 10, need: 'planted>=1' },
  { id: 'harvest3', text: 'Harvest 3 crops',        reward: 15, need: 'harvested>=3' },
  { id: 'water10',  text: 'Water beds 10 times',    reward: 12, need: 'watered>=10' },
  { id: 'hold100',  text: 'Hold 100 coins at once', reward: 20, need: 'maxCoins>=100' },
  { id: 'beds12',   text: 'Have 12 beds growing',   reward: 18, need: 'growing>=12' },
  { id: 'sell12',   text: 'Sell 12 crops at the stall', reward: 25, need: 'sold>=12' },
  { id: 'harvest12',text: 'Harvest 12 crops',       reward: 22, need: 'harvested>=12' },
  { id: 'coins250', text: 'Reach 250 coins',        reward: 30, need: 'maxCoins>=250' },
];

// Daily animal income. Hens start laying on day 3; before that the coop
// is still being built, so the first two mornings pay nothing.
export const EGG_COINS = 9;
export const HONEY_COINS = 5;
export const INCOME_START_DAY = 3;

// Geometry of the 18 beds (6 across, 3 down) and the farm buildings.
export const BEDS = { x0: 242, y0: 140, w: 128, h: 62, gapX: 17, gapY: 13, cols: 6, rows: 3 };
export const STALL = { x: 1010, y: 372, w: 236, h: 132 };
export const COOP = { x: 372, y: 372, w: 66, h: 66 };
export const HIVE = { x: 578, y: 372, w: 52, h: 64 };
export const COMPOST = { x: 776, y: 384, w: 56, h: 52 };

// Bottom toolbar geometry.
export const TOOLS = { x: 8, y: 516, w: 168, h: 38, gap: 6 };
export const PACKETS = { x: 186, y: 516, w: 100, h: 118, gap: 4 };
export const BASKET = { x: 1006, y: 516, w: 266, h: 118 };

// Top bar and rails.
export const TOPBAR_H = 64;
export const GOAL_H = 16;
export const RAIL = { x: 8, y: 88, w: 202 };
export const QUEST_PANEL_H = 200;
export const ALMANAC_Y = 296;

export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / 7))];
}
export function isMarketDay(day) {
  return day % MARKET_EVERY === 0;
}
export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}
export function bedRect(i) {
  const col = i % BEDS.cols;
  const row = Math.floor(i / BEDS.cols);
  return {
    x: BEDS.x0 + col * (BEDS.w + BEDS.gapX),
    y: BEDS.y0 + row * (BEDS.h + BEDS.gapY),
    w: BEDS.w,
    h: BEDS.h,
  };
}
