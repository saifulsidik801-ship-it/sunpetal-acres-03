// Goldleaf Hollow v3 — build entry (node22): copy game/ + screenshots/
// to /output and write the dossier via the vendor buildDossier helper.
// Run: node main.ts

import { buildDossier } from './vendor/makefun-game.ts';

const out = await buildDossier({
  game_dir: 'game',
  screenshots_dir: 'screenshots',
  output_dir: process.env.OUTPUT_DIR ?? '/output',
  title: 'Goldleaf Hollow — 4 seasons, 8 crops, bees & chickens, market days, 8 quests, 18 beds: plant, water, harvest, earn 500 coins before winter ends',
  subtitle: 'A year in the garden: plant 8 crops across 4 seasons, tend 18 beds, sell on Market Day for 1.5x, and earn 500 coins before Winter ends.',
  description: 'Goldleaf Hollow is a complete cozy gardening game rendered as a hand-painted storybook garden: four seasonal illustration backdrops (spring blossoms, summer sun, autumn harvest, winter snow), 18 soil beds with 8 original crops that grow through 6 visible stages, a gardener who walks the lawn with her watering can, hens that lay eggs and bees that bring honey every morning, a market stall that pays 1.5x on Market Day, 8 quests, and the 500-coin Harvest Festival goal. Plant with the trowel, water with the can, harvest with the basket, buy seeds, sell at the stall, and watch the seasons turn.',
  author: 'saifulsidik801-ship-it',
  entrypoint: 'index.html',
  language: 'html',
  engine: 'javascript',
  players: '1',
  how_to_play: [
    'Click a seed packet (or press 1-8) to pick a crop, then click a bed to plant it.',
    'Press Q for the watering can and click beds to water — watered crops grow faster.',
    'Press E for the harvest basket and click glowing READY crops to harvest them.',
    'Click the market stall (or the basket) to sell — Market Day every 7th day pays 1.5x.',
    'Click a seed packet twice to buy more seeds. Press M for music, Space to end the day.',
    'Earn 500 coins before Winter ends (Day 28) to win the Harvest Festival.',
  ],
  tags: ['gardening', 'farming', 'cozy', 'seasons', 'crops', 'market', 'quests'],
  screenshots_max: 4,
  screenshots_max_bytes: 262144,
  game_max_files: 993,
  game_max_bytes: 50331648,
  text_max_bytes: 163840,
});
console.log(JSON.stringify(out, null, 2));
