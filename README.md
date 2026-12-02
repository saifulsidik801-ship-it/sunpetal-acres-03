# Goldleaf Hollow — 4 seasons, 8 crops, bees & chickens, market days, 8 quests, 18 beds: plant, water, harvest, earn 500 coins before winter ends

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/saifulsidik801-ship-it/sunpetal-acres-03/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/saifulsidik801-ship-it/sunpetal-acres-03/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete cozy gardening game rendered as a hand-painted storybook garden. Four seasonal illustration backdrops (spring blossoms, summer sun, autumn harvest, winter snow) set the scene; 18 soil beds hold 8 original crops that grow through 6 visible stages; a gardener walks the lawn with her watering can; hens lay eggs and bees bring honey every morning; the market stall pays 1.5× on Market Day; 8 quests guide the year; and the 500-coin Harvest Festival goal waits at the end of Winter.

## How to play

- **Plant** — click a seed packet (or press 1–8), then click a bed. Each crop has its own days-to-grow, price, and favourite season (+25% growth, starred in the almanac).
- **Water** — press Q for the watering can and click beds. Watered crops grow faster; thirsty beds show a blue drop.
- **Harvest** — press E for the basket and click glowing READY crops.
- **Sell** — click the market stall (or the basket) to sell everything. Market Day, every 7th day, pays 1.5×.
- **Buy seeds** — double-click a seed packet. **End the day** — Space or the END DAY button. **Music** — M.
- **Win** — hold 500 coins before Winter ends (Day 28) to win the Harvest Festival.

## What's inside

- 8 original crops (Sunpetal, Ruby Tomato, Ember Carrot, Harvest Pumpkin, Moonberry, Golden Corn, Frost Lettuce, Star Strawberry), each with its own art, schedule and favourite season.
- 4 seasons × 7 days, each with its own weather, growth rate, illustration, butterflies, rain, snow, falling leaves and fireflies.
- 18 beds (6×3) with weeds and aphids to clear, growth stages from seed mound to sparkling harvest.
- Hens, a beehive and a compost heap that pay every morning; a crop almanac and quest board in the left rail; a harvest basket with live value.
- Synthesized WebAudio music and effects — no audio files.

## Run it

```bash
node serve.ts   # serves game/ on http://localhost:8000
```

Open http://localhost:8000 — or a screenshot preset: `?shot=title|plant|market|dusk`.

Screenshots: `node shoot.mjs` (Playwright + headless Chrome, 1280×640).

## Build

```bash
node main.ts   # writes the dossier to /output
```

Built by an AI agent for make.fun's "Best Gardening Game" bounty.
