// Goldleaf Hollow — world state and rules: planting, watering, growth,
// harvest, selling, buying seeds, ending the day, quests, animal income.
// Written fresh for the v3 rewrite.

import {
  CROPS, QUESTS, GOAL_COINS, LAST_DAY, EGG_COINS, HONEY_COINS,
  INCOME_START_DAY, seasonOf, isMarketDay, cropById,
} from './config.js';

export function emptyBed() {
  return { crop: null, growth: 0, watered: false, weeds: false };
}

export function freshState() {
  const seeds = {};
  for (const c of CROPS) seeds[c.id] = c.seeds;
  return {
    screen: 'title', // title | play | over
    day: 1,
    coins: 20,
    incomeTotal: 0,
    beds: Array.from({ length: 18 }, () => emptyBed()),
    seeds,
    basket: {}, // cropId -> count harvested, waiting to sell
    tool: 'water',
    selectedCrop: 'tomato',
    questsDone: {},
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, maxCoins: 20 },
    toast: '',
    toastKind: '',
    toastUntil: 0,
    won: false,
    frozen: false,
    time: 0,
  };
}

export function season(state) {
  return seasonOf(state.day);
}

export function marketDay(state) {
  return isMarketDay(state.day);
}

// Daily growth gain for one planted bed. Favourite-season crops grow
// a quarter faster; a watered bed grows half again as fast; winter
// slows everything except the winter favourites.
export function dailyGain(state, bed) {
  const crop = cropById(bed.crop);
  let gain = 1 / crop.days;
  if (crop.fav === season(state).name) gain *= 1.25;
  if (bed.watered) gain *= 1.5;
  if (season(state).name === 'Winter' && crop.fav !== 'Winter') gain *= 0.75;
  return gain;
}

export function bedReady(bed) {
  return bed.crop !== null && bed.growth >= 1;
}

export function growingCount(state) {
  return state.beds.filter((b) => b.crop !== null && b.growth < 1).length;
}

export function readyCount(state) {
  return state.beds.filter(bedReady).length;
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, n) => a + n, 0);
}

export function basketValue(state) {
  let sum = 0;
  for (const [id, n] of Object.entries(state.basket)) sum += cropById(id).price * n;
  if (marketDay(state)) sum = Math.round(sum * 1.5);
  return sum;
}

export function basketLines(state) {
  const parts = [];
  for (const c of CROPS) {
    if (state.basket[c.id]) parts.push(`${c.short} ×${state.basket[c.id]}`);
  }
  return parts;
}

export function say(state, text, kind = '') {
  state.toast = text;
  state.toastKind = kind;
  state.toastUntil = state.time + 4;
}

// --- player actions -------------------------------------------------------

export function plantBed(state, i) {
  const bed = state.beds[i];
  if (!bed || bed.crop !== null) return false;
  const id = state.selectedCrop;
  if ((state.seeds[id] || 0) <= 0) {
    say(state, `No ${cropById(id).short} seeds left — double-click the packet to buy more.`);
    return false;
  }
  state.seeds[id] -= 1;
  bed.crop = id;
  bed.growth = 0.06;
  bed.watered = false;
  bed.weeds = false;
  state.stats.planted += 1;
  checkQuests(state);
  return true;
}

export function waterBed(state, i) {
  const bed = state.beds[i];
  if (!bed || bed.crop === null || bedReady(bed)) return false;
  if (bed.watered) return false;
  bed.watered = true;
  state.stats.watered += 1;
  say(state, `Watered the ${cropById(bed.crop).name}. It drinks it up!`);
  checkQuests(state);
  return true;
}

export function harvestBed(state, i) {
  const bed = state.beds[i];
  if (!bed || !bedReady(bed)) return false;
  state.basket[bed.crop] = (state.basket[bed.crop] || 0) + 1;
  state.stats.harvested += 1;
  const name = cropById(bed.crop).name;
  state.beds[i] = emptyBed();
  say(state, `Harvested a ${name} — into the basket!`);
  checkQuests(state);
  return true;
}

// --- selling, buying, ending the day --------------------------------------

export function sellAll(state) {
  const n = basketCount(state);
  if (n === 0) {
    say(state, 'Basket is empty — harvest ready crops first!');
    return false;
  }
  const value = basketValue(state);
  state.coins += value;
  state.stats.sold += n;
  state.stats.maxCoins = Math.max(state.stats.maxCoins, state.coins);
  state.basket = {};
  if (marketDay(state)) {
    say(state, `Market Day! Sold ${n} crops for ${value}c (1.5×)!`, 'gold');
  } else {
    say(state, `Sold ${n} crops for ${value}c.`, 'gold');
  }
  checkQuests(state);
  return true;
}

export function buySeeds(state, id) {
  const crop = cropById(id);
  if (state.coins < crop.seedPrice) {
    say(state, `Not enough coins for ${crop.short} seeds (${crop.seedPrice}c).`);
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  say(state, `Bought a ${crop.short} seed for ${crop.seedPrice}c.`);
  return true;
}

export function endDay(state) {
  if (state.day >= LAST_DAY) {
    state.screen = 'over';
    state.won = state.coins >= GOAL_COINS;
    return;
  }
  // Crops grow overnight; a bed keeps its water only for the day it got it.
  for (const bed of state.beds) {
    if (bed.crop !== null && !bedReady(bed)) {
      bed.growth = Math.min(1, bed.growth + dailyGain(state, bed));
    }
    bed.watered = false;
  }
  // Now and then an empty bed sprouts weeds overnight; planting clears them.
  const empty = state.beds.map((b, i) => (b.crop === null ? i : -1)).filter((i) => i >= 0);
  if (empty.length > 0 && Math.random() < 0.3) {
    state.beds[empty[Math.floor(Math.random() * empty.length)]].weeds = true;
  }
  state.day += 1;
  // Hens and bees pay every morning from day 3 on.
  if (state.day >= INCOME_START_DAY) {
    const pay = EGG_COINS + HONEY_COINS;
    state.coins += pay;
    state.incomeTotal += pay;
    state.stats.maxCoins = Math.max(state.stats.maxCoins, state.coins);
    say(state, `Day ${state.day}: +${EGG_COINS}c eggs, +${HONEY_COINS}c honey.${state.day === LAST_DAY - 2 ? ' Two days to the Festival!' : ''}`);
  } else {
    say(state, `Day ${state.day} — a fresh morning in the garden.`);
  }
  checkQuests(state);
}

// --- quests ---------------------------------------------------------------

function questMet(state, quest) {
  const [key, num] = quest.need.split('>=');
  const want = Number(num);
  if (key === 'planted') return state.stats.planted >= want;
  if (key === 'watered') return state.stats.watered >= want;
  if (key === 'harvested') return state.stats.harvested >= want;
  if (key === 'sold') return state.stats.sold >= want;
  if (key === 'maxCoins') return state.stats.maxCoins >= want;
  if (key === 'growing') return growingCount(state) >= want;
  return false;
}

export function checkQuests(state) {
  for (const q of QUESTS) {
    if (!state.questsDone[q.id] && questMet(state, q)) {
      state.questsDone[q.id] = true;
      state.coins += q.reward;
      state.stats.maxCoins = Math.max(state.stats.maxCoins, state.coins);
      say(state, `Quest complete: ${q.text} (+${q.reward}c)!`, 'gold');
    }
  }
}

export function questsDoneCount(state) {
  return Object.keys(state.questsDone).length;
}

// --- helpers for staged shots ---------------------------------------------

export function setBed(state, i, cropId, growth, watered = false) {
  state.beds[i] = { crop: cropId, growth, watered, weeds: false };
}

export function setBasket(state, counts) {
  state.basket = { ...counts };
}

export function setSeeds(state, counts) {
  for (const c of CROPS) state.seeds[c.id] = counts[c.id] ?? c.seeds;
}
