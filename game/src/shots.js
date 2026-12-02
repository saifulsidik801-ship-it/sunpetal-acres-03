// Goldleaf Hollow v3 — screenshot presets for the dossier: the same four
// moments the judge sees. Each one sets the state, then the harness renders
// it. (Canvas is 1280x640; the gardener walks the lawn at y ~400–480.)

import { CROPS } from './config.js';
import { stageOf } from './world.js';

function setBed(state, i, crop, growth, watered = false) {
  const bed = state.beds[i];
  bed.crop = crop;
  bed.growth = growth;
  bed.watered = watered;
  bed.stage = stageOf(bed);
}

function seedAll(state, crops) {
  crops.forEach((crop, i) => {
    if (crop) setBed(state, i, crop, CROPS[crop].days * 0.4, true);
  });
}

export function applyShot(state, name) {
  state.screen = 'game';
  state.time = 0.6;
  state.toast = null;
  if (name === 'title') {
    // The title screen: fresh spring garden, empty beds, gardener waiting.
    state.screen = 'title';
    state.day = 1;
    state.seasonIndex = 0;
    state.weather = 'sunny';
    state.gardener = { x: 640, y: 440, facing: 1, walking: false, watering: false, carrying: 'water', dir: 1, moving: false };
    return;
  }
  if (name === 'plant') {
    // Spring Day 2: the gardener plants the first rows — seeds, sprouts,
    // a few watered beds, the quest board alive.
    state.day = 2;
    state.seasonIndex = 0;
    state.weather = 'sunny';
    state.coins = 44;
    state.selectedSeed = 'tomato';
    state.selectedTool = 'water';
    state.gardener = { x: 700, y: 430, facing: 1, walking: false, watering: true, carrying: 'water', dir: 1, moving: false };
    seedAll(state, [
      'carrot', 'lettuce', 'sunpetal', 'tomato', 'strawberry', 'corn',
      'carrot', 'lettuce', 'sunpetal', null, null, null,
      null, null, null, null, null, null,
    ]);
    setBed(state, 1, 'lettuce', CROPS.lettuce.days, true);
    setBed(state, 4, 'strawberry', CROPS.strawberry.days * 0.7, true);
    state.selectedBed = 3;
    state.toast = 'Watered the Ruby Tomato. It drinks it up!';
    state.toastUntil = 99;
    return;
  }
  if (name === 'market') {
    // Autumn Day 21 — MARKET DAY (1.5x): the garden is full, the basket is
    // heavy, the festival goal is in sight.
    state.day = 21;
    state.seasonIndex = 2;
    state.weather = 'sunny';
    state.coins = 312;
    state.selectedSeed = 'pumpkin';
    state.selectedTool = 'harvest';
    state.gardener = { x: 880, y: 430, facing: 1, walking: false, watering: false, carrying: 'water', dir: 1, moving: false };
    const full = ['pumpkin', 'sunpetal', 'corn', 'tomato', 'moonberry', 'strawberry',
      'pumpkin', 'carrot', 'lettuce', 'tomato', 'sunpetal', 'corn',
      'carrot', 'pumpkin', 'lettuce', 'moonberry', 'tomato', 'strawberry'];
    full.forEach((crop, i) => setBed(state, i, crop, CROPS[crop].days, i % 3 === 0));
    state.harvest = { sunpetal: 6, tomato: 5, carrot: 4, pumpkin: 3, moonberry: 2, corn: 4, lettuce: 5, strawberry: 3 };
    state.questsDone = { 'first-sprout': true, 'first-harvest': true, 'water-ten': true, 'rich-hundred': true, 'season-change': true, 'full-bed': true };
    state.stats.harvested = 18;
    state.stats.sold = 9;
    state.stats.earned = 210;
    state.stats.watered = 24;
    state.stats.planted = 32;
    state.selectedBed = 0;
    state.toast = 'MARKET DAY — the stall pays 1.5x for every crop!';
    state.toastUntil = 99;
    return;
  }
  if (name === 'dusk') {
    // Winter Day 26 at dusk: snow falling, moonberries glowing, the hens
    // and bees tucked in, the festival goal nearly met.
    state.day = 26;
    state.seasonIndex = 3;
    state.weather = 'snowy';
    state.coins = 462;
    state.selectedSeed = 'moonberry';
    state.selectedTool = 'harvest';
    state.gardener = { x: 520, y: 440, facing: -1, walking: false, watering: false, carrying: 'water', dir: -1, moving: false };
    const winter = ['moonberry', 'lettuce', 'moonberry', 'lettuce', 'sunpetal', 'carrot',
      'lettuce', 'moonberry', 'lettuce', 'moonberry', 'carrot', 'lettuce',
      null, null, null, null, null, null];
    winter.forEach((crop, i) => {
      if (crop) setBed(state, i, crop, i % 2 === 0 ? CROPS[crop].days : CROPS[crop].days * 0.6, false);
    });
    state.harvest = { sunpetal: 2, tomato: 0, carrot: 3, pumpkin: 1, moonberry: 5, corn: 0, lettuce: 4, strawberry: 1 };
    state.questsDone = { 'first-sprout': true, 'first-harvest': true, 'water-ten': true, 'rich-hundred': true, 'full-bed': true, 'season-change': true, 'plant-all': true };
    state.stats.harvested = 41;
    state.stats.sold = 28;
    state.stats.earned = 480;
    state.stats.watered = 60;
    state.stats.planted = 58;
    state.stats.eggs = 72;
    state.stats.honey = 120;
    state.selectedBed = 2;
    state.toast = 'Day 26: +9c eggs, +5c honey. Two days to the Festival!';
    state.toastUntil = 99;
    return;
  }
}
