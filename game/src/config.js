// Goldleaf Hollow v3 — game configuration: eight crops, four seasons, the
// festival goal, market days, tools and the economy. Every number here is
// a design choice for this game alone: no borrowed tables.

export const VIEW_W = 1280;
export const VIEW_H = 640;

// Eight original crops. days = days to reach ready when watered each day.
// sell = coins per harvested crop. seedCost = coins per seed packet.
// fav = the season that loves this crop: +25% growth there (a star on the
// packet). Different schedules force a real choice every season.
export const CROPS = {
  sunpetal: {
    id: 'sunpetal', name: 'Sunpetal', short: 'Sunpetal', days: 2, sell: 12, seedCost: 4, fav: 'autumn',
    seedColor: '#f7c948', sprout: '#7ec850', flower: '#ffcf3d', petal: '#ff9f1c',
    blurb: 'A golden bloom that turns to face the sun.',
  },
  tomato: {
    id: 'tomato', name: 'Ruby Tomato', short: 'Tomato', days: 3, sell: 18, seedCost: 6, fav: 'summer',
    seedColor: '#e4572e', sprout: '#5da24a', flower: '#ffd94d', petal: '#e4572e',
    blurb: 'Fat red fruit on a bushy vine.',
  },
  carrot: {
    id: 'carrot', name: 'Ember Carrot', short: 'Carrot', days: 2, sell: 10, seedCost: 3, fav: 'spring',
    seedColor: '#ff8c42', sprout: '#6fae4e', flower: '#fff3c4', petal: '#ff8c42',
    blurb: 'Sweet orange roots, quick to pull.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Harvest Pumpkin', short: 'Pumpkin', days: 4, sell: 30, seedCost: 8, fav: 'autumn',
    seedColor: '#f4842b', sprout: '#4e9b47', flower: '#ffcf3d', petal: '#f4842b',
    blurb: 'Slow, heavy, worth the wait.',
  },
  moonberry: {
    id: 'moonberry', name: 'Moonberry', short: 'Moonberry', days: 3, sell: 25, seedCost: 10, fav: 'winter',
    seedColor: '#b388ff', sprout: '#7a68c9', flower: '#d9c8ff', petal: '#8e6cc8',
    blurb: 'Violet berries that glow faintly at dusk.',
  },
  corn: {
    id: 'corn', name: 'Golden Corn', short: 'Corn', days: 4, sell: 22, seedCost: 7, fav: 'summer',
    seedColor: '#ffe066', sprout: '#5da24a', flower: '#fff3c4', petal: '#ffe066',
    blurb: 'Tall golden stalks that rustle in the summer wind.',
  },
  lettuce: {
    id: 'lettuce', name: 'Frost Lettuce', short: 'Lettuce', days: 1, sell: 8, seedCost: 2, fav: 'winter',
    seedColor: '#9ed69a', sprout: '#7cc46a', flower: '#e8f7e0', petal: '#9ed69a',
    blurb: 'Crisp green leaves that laugh at the frost.',
  },
  strawberry: {
    id: 'strawberry', name: 'Star Strawberry', short: 'Strawberry', days: 3, sell: 28, seedCost: 9, fav: 'spring',
    seedColor: '#ff5e7a', sprout: '#4e8a3f', flower: '#ffffff', petal: '#ff5e7a',
    blurb: 'Heart-shaped berries, sweet as a spring morning.',
  },
};
export const CROP_ORDER = ['sunpetal', 'tomato', 'carrot', 'pumpkin', 'moonberry', 'corn', 'lettuce', 'strawberry'];

// Growth stages shown on the beds: 0 bare soil, 1 seed mound, 2 sprout,
// 3 growing, 4 mature, 5 ready to harvest (sparkles).
export const STAGE_NAMES = ['Bare soil', 'Seeded', 'Sprout', 'Growing', 'Mature', 'Ready!'];

// A season lasts 7 days. Growth multiplier changes what to plant when.
export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 7, growth: 1.0, note: 'Gentle rain, steady growth.' },
  { id: 'summer', name: 'Summer', days: 7, growth: 1.25, note: 'Long sun — crops grow fast, thirst comes quick.' },
  { id: 'autumn', name: 'Autumn', days: 7, growth: 0.85, note: 'Cool air, golden light. Pumpkins love it.' },
  { id: 'winter', name: 'Winter', days: 7, growth: 0.5, note: 'Frost slows everything. Moonberries endure.' },
];

export const WEATHERS = {
  sunny: { name: 'Sunny', growth: 1.0, rain: false, snow: false },
  cloudy: { name: 'Cloudy', growth: 1.0, rain: false, snow: false },
  rainy: { name: 'Rainy', growth: 1.15, rain: true, snow: false },
  snowy: { name: 'Snowy', growth: 0.9, rain: false, snow: true },
};

export const TOOLS = {
  water: { id: 'water', name: 'Watering Can', key: 'Q' },
  plant: { id: 'plant', name: 'Trowel', key: 'W' },
  harvest: { id: 'harvest', name: 'Harvest Basket', key: 'E' },
};

// Starting purse and seed stock.
export const START_COINS = 48;
export const START_SEEDS = { sunpetal: 6, tomato: 4, carrot: 6, pumpkin: 2, moonberry: 2, corn: 3, lettuce: 6, strawberry: 2 };

// The Harvest Festival goal: hold 500 coins before Winter ends (day 28).
export const FESTIVAL_GOAL = 500;
export const FESTIVAL_DAY = 28;

// Market Day falls on every 7th day: the stall pays 1.5x for every crop.
export const MARKET_DAY_MULT = 1.5;

// The bees and the chickens pay a little every morning.
export const HONEY_PER_DAY = 5;
export const EGG_PRICE = 3;

// Quests: small goals with coin rewards, checked live.
export const QUESTS = [
  { id: 'first-sprout', text: 'Grow your first sprout', reward: 10, check: (s) => s.stats.sprouts >= 1 },
  { id: 'first-harvest', text: 'Harvest 3 crops', reward: 15, check: (s) => s.stats.harvested >= 3 },
  { id: 'water-ten', text: 'Water beds 10 times', reward: 12, check: (s) => s.stats.watered >= 10 },
  { id: 'rich-hundred', text: 'Hold 100 coins at once', reward: 20, check: (s) => s.coins >= 100 },
  { id: 'full-bed', text: 'Have 12 beds growing at once', reward: 18, check: (s) => s.beds.filter((b) => b.crop).length >= 12 },
  { id: 'season-change', text: 'Reach Summer', reward: 25, check: (s) => s.seasonIndex >= 1 },
  { id: 'plant-all', text: 'Plant all 8 crops', reward: 30, check: (s) => s.stats.plantedKinds.size >= 8 },
  { id: 'festival', text: 'Reach the 500-coin Festival goal', reward: 50, check: (s) => s.coins >= FESTIVAL_GOAL },
];

export const SEASON_DAYS = 7;
export const BED_COLS = 6;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;
