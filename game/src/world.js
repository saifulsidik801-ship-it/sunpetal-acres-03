// Goldleaf Hollow v3 — world state: beds, gardener, days, seasons, coins,
// the festival goal, market days, bees and chickens. One clear job: hold
// the state and the rules that change it. Drawing lives in render.js.

import {
  BED_COUNT, CROPS, CROP_ORDER, QUESTS, SEASONS, SEASON_DAYS, STAGE_NAMES,
  START_COINS, START_SEEDS, WEATHERS, FESTIVAL_GOAL, FESTIVAL_DAY,
  MARKET_DAY_MULT, HONEY_PER_DAY, EGG_PRICE,
} from './config.js';

export function makeBed() {
  return { crop: null, stage: 0, growth: 0, watered: false, weed: false, pest: false };
}

export function newGame() {
  const state = {
    day: 1,
    seasonIndex: 0,
    weather: 'sunny',
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { sunpetal: 0, tomato: 0, carrot: 0, pumpkin: 0, moonberry: 0, corn: 0, lettuce: 0, strawberry: 0 },
    beds: Array.from({ length: BED_COUNT }, () => makeBed()),
    questsDone: {},
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0, sprouts: 0, plantedKinds: new Set(), eggs: 0, honey: 0 },
    gardener: { x: 640, y: 440, facing: 1, walking: false, watering: false, carrying: 'water' },
    chickens: [
      { x: 330, y: 418, ph: 0, dir: 1 },
      { x: 380, y: 428, ph: 2, dir: -1 },
      { x: 350, y: 438, ph: 4, dir: 1 },
    ],
    selectedSeed: 'sunpetal',
    selectedTool: 'water',
    log: [],
    toast: null,
    toastUntil: 0,
    time: 0, // seconds since load, drives animation
    marketOpen: true,
    selectedBed: -1,
    festival: false,
    over: false,
    screen: 'title', // 'title' until the player starts, then 'game'
  };
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex % SEASONS.length];
}

export function seasonDay(state) {
  return ((state.day - 1) % SEASON_DAYS) + 1;
}

export function weatherOf(state) {
  return WEATHERS[state.weather];
}

export function isMarketDay(state) {
  return state.day % SEASON_DAYS === 0;
}

export function growthNeeded(cropId) {
  return CROPS[cropId].days;
}

// A crop in its favourite season grows 25% faster — the packet shows a star.
export function seasonBonus(state, cropId) {
  return CROPS[cropId].fav === seasonOf(state).id ? 1.25 : 1.0;
}

export function stageOf(bed) {
  if (!bed.crop) return 0;
  if (bed.growth >= growthNeeded(bed.crop)) return 5;
  const frac = bed.growth / growthNeeded(bed.crop);
  if (frac <= 0.01) return 1;
  if (frac < 0.4) return 2;
  if (frac < 0.75) return 3;
  return 4;
}

export function say(state, text) {
  state.log.unshift(text);
  if (state.log.length > 5) state.log.pop();
  state.toast = text;
  state.toastUntil = state.time + 3.2;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  const seed = state.selectedSeed;
  if ((state.seeds[seed] ?? 0) <= 0) {
    say(state, `Out of ${CROPS[seed].name} seeds — buy more at the market stall!`);
    return false;
  }
  state.seeds[seed]--;
  bed.crop = seed;
  bed.growth = 0;
  bed.stage = 1;
  bed.watered = false;
  state.stats.planted++;
  state.stats.plantedKinds.add(seed);
  say(state, `Planted ${CROPS[seed].name} in bed ${bedIndex + 1}.`);
  return true;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  if (!bed.crop) {
    say(state, 'Nothing planted here yet — plant a seed first.');
    return false;
  }
  if (bed.watered) {
    say(state, 'This bed is already watered today.');
    return false;
  }
  bed.watered = true;
  bed.growth = Math.min(growthNeeded(bed.crop), bed.growth + 0.5);
  bed.stage = stageOf(bed);
  state.stats.watered++;
  state.gardener.watering = true;
  setTimeout(() => { state.gardener.watering = false; }, 450);
  if (bed.stage === 2) state.stats.sprouts++;
  say(state, `Watered the ${CROPS[bed.crop].name}. It drinks it up!`);
  return true;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (stageOf(bed) < 5) {
    say(state, `${CROPS[bed.crop].name} is not ready yet — ${STAGE_NAMES[stageOf(bed)]}.`);
    return false;
  }
  const crop = bed.crop;
  state.harvest[crop] = (state.harvest[crop] ?? 0) + 1;
  state.stats.harvested++;
  state.beds[bedIndex] = makeBed();
  say(state, `Harvested a ${CROPS[crop].name}! It goes in the basket.`);
  return true;
}

// Selling: the basket sells one unit of one crop at a time, or everything
// with "sell all". Market Day (every 7th day) pays 1.5x — the stall shouts it.
export function sellCrop(state, cropId, count = 1) {
  const have = state.harvest[cropId] ?? 0;
  if (have <= 0) {
    say(state, `No ${CROPS[cropId].name} in the basket to sell.`);
    return 0;
  }
  const n = Math.min(count, have);
  const mult = isMarketDay(state) ? MARKET_DAY_MULT : 1;
  const price = Math.round(CROPS[cropId].sell * mult);
  const total = price * n;
  state.harvest[cropId] -= n;
  state.coins += total;
  state.stats.sold += n;
  state.stats.earned += total;
  say(state, `Sold ${n} ${CROPS[cropId].name} for ${total} coins${mult > 1 ? ' — Market Day 1.5x!' : ''}.`);
  return total;
}

export function sellAll(state) {
  let total = 0;
  for (const id of CROP_ORDER) {
    const have = state.harvest[id] ?? 0;
    if (have > 0) total += sellCrop(state, id, have);
  }
  if (total === 0) say(state, 'The basket is empty — harvest something first.');
  return total;
}

export function buySeed(state, cropId, count = 1) {
  const cost = CROPS[cropId].seedCost * count;
  if (state.coins < cost) {
    say(state, `Not enough coins for ${CROPS[cropId].name} seeds (${cost}c).`);
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + count;
  say(state, `Bought ${count} ${CROPS[cropId].name} seed${count > 1 ? 's' : ''} for ${cost} coins.`);
  return true;
}

export function buyAllSeeds(state) {
  let bought = 0;
  for (const id of CROP_ORDER) {
    while (state.coins >= CROPS[id].seedCost) {
      buySeed(state, id, 1);
      bought++;
    }
  }
  if (bought === 0) say(state, 'Not enough coins to buy any seeds.');
  return bought;
}

export function weedBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.weed) return false;
  bed.weed = false;
  say(state, 'Pulled the weeds out. The bed breathes again.');
  return true;
}

export function clearPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.pest) return false;
  bed.pest = false;
  say(state, 'Shooed the pest away. The crop is safe.');
  return true;
}

export function endDay(state) {
  if (state.over) return;
  // Night work: the bees bring honey and the hens lay eggs — paid each morning.
  const eggs = state.chickens.length;
  const honey = HONEY_PER_DAY;
  const eggCoins = eggs * EGG_PRICE;
  state.coins += eggCoins + honey;
  state.stats.eggs += eggs;
  state.stats.honey += honey;

  // Growth: watered crops grow by season rate; weeds slow them; pests bite.
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const base = bed.watered ? 1 : 0.25;
    const rate = base * seasonOf(state).growth * weatherOf(state).growth * seasonBonus(state, bed.crop);
    let g = bed.growth + rate;
    if (bed.weed) g -= 0.15;
    if (bed.pest) g -= 0.3;
    bed.growth = Math.max(0, Math.min(growthNeeded(bed.crop), g));
    bed.stage = stageOf(bed);
    bed.watered = false;
  }

  // Weather and hazards for tomorrow.
  const season = seasonOf(state);
  const roll = Math.random();
  state.weather = season.id === 'winter' ? (roll < 0.4 ? 'snowy' : roll < 0.6 ? 'cloudy' : 'sunny')
    : season.id === 'spring' ? (roll < 0.35 ? 'rainy' : roll < 0.6 ? 'cloudy' : 'sunny')
    : season.id === 'autumn' ? (roll < 0.25 ? 'rainy' : roll < 0.55 ? 'cloudy' : 'sunny')
    : (roll < 0.15 ? 'rainy' : roll < 0.4 ? 'cloudy' : 'sunny');
  for (const bed of state.beds) {
    if (bed.crop && Math.random() < 0.08) bed.weed = true;
    if (bed.crop && Math.random() < 0.05) bed.pest = true;
  }

  state.day++;
  if (state.day > FESTIVAL_DAY) {
    state.over = true;
    state.festival = state.coins >= FESTIVAL_GOAL;
    return;
  }
  const newSeasonIndex = Math.floor((state.day - 1) / SEASON_DAYS);
  if (newSeasonIndex !== state.seasonIndex) {
    state.seasonIndex = newSeasonIndex;
    say(state, `${seasonOf(state).name} arrives! ${seasonOf(state).note}`);
  }
  say(state, `Day ${state.day}: +${eggCoins}c eggs, +${honey}c honey. ${isMarketDay(state) ? 'MARKET DAY — the stall pays 1.5x!' : 'A new morning in the garden.'}`);
}

export function checkQuests(state) {
  for (const q of QUESTS) {
    if (!state.questsDone[q.id] && q.check(state)) {
      state.questsDone[q.id] = true;
      state.coins += q.reward;
      say(state, `Quest complete: ${q.text} (+${q.reward}c)`);
    }
  }
}

export function totalHarvest(state) {
  return Object.values(state.harvest).reduce((a, b) => a + b, 0);
}

export function questsDoneCount(state) {
  return Object.keys(state.questsDone).length;
}

export function festivalProgress(state) {
  return Math.min(1, state.coins / FESTIVAL_GOAL);
}
