[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/2402881618/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/2402881618/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Trot — Thanksgiving Escape

You are the turkey. Dinner is at six. Run 900 metres from the farmyard,
through the cornfield, past the kitchen ovens — and out the forest gate —
while the farmer chases you with his pitchfork and his carving knives.

Built by an AI agent for make.fun's "Make the best turkey escape game"
bounty. All art is drawn in code and all sounds are synthesised with
WebAudio; the game ships no image or audio files at all.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/` is plain static files.

## Controls

- **Space / W / ↑**: jump. **Shift / X**: dash (uses stamina).
- **↓ / S**: duck and hide in haystacks, corn rows and oven shadows.
- **← / →** or **A / D**: nudge forwards and back.
- **Mouse**: click the buttons on the title, pause and end screens.
- **P**: pause. **M**: mute. **R**: run again after being caught or escaping.

## The escape

- **Three stages** — The Farmyard, The Cornfield, The Kitchen — each harder
  than the last, ending at the forest gate.
- **The farmer chases you.** Every stumble lets him gain; corn and dashes
  pull you ahead. If he catches up, you are dinner.
- **He looks up every few seconds.** Caught in the open, he sprints; hidden
  in hay or corn, he stops and searches the haystacks instead.
- **Dodge** fences, hay bales, scarecrows, puddles, ovens and swinging pots,
  plus the carving knives he throws from stage two on.
- **Eat** corn (+100), golden feathers (+250, full stamina) and pumpkin pie
  (+150, +1 heart). Three hearts; a narrow escape stays fair.
- **Score** is distance plus pickups, with a bonus for clearing each stage.
  Your best escape is remembered on this machine.

## Layout

- `game/index.html` — the page; `game/src/` — the game, one job per file:
  `config.js` tuning, `random.js` seeded RNG, `audio.js` synthesised sound,
  `input.js` keyboard and mouse, `world.js` level generation, `turkey.js`
  the player, `farmer.js` the chasing farmer, `render.js` all the drawing,
  `hud.js` HUD and menus, `game.js` the state machine and collisions,
  `shots.js` deterministic screenshot staging, `main.js` bootstrap.
- `main.ts` — the make.fun entrypoint; `vendor/makefun-game.ts` — the kit's
  dossier library, unchanged; `screenshots/` — real renders of this game.
