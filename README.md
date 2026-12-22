# The Clockmaker's Study

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ksjdm9kvp4-dev/escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ksjdm9kvp4-dev/escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

A complete point-and-click escape room in a single frame, built for the
[make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600) bounty
"Make the best escape room game".

You are locked in a clockmaker's study at night. Three locks stand between you
and the street:

1. **The desk drawer** — locked; its brass key is hidden in plain sight.
2. **The vent panel** — screwed shut; something glints inside.
3. **The floor safe** — a seized dial that must be wound with a crank before
   its keypad wakes, and a three-digit code the room has been showing you
   since you walked in: the wall clock stopped at **7:25**.

Find the iron door key, unlock the door, and escape. An inventory bar tracks
everything you pick up, an objectives panel tracks the three locks, and a
hint button (or the `H` key) always points at the next step.

## How to play

- **Mouse:** click objects to search them; click an inventory item to select
  it, then click where to use it (the right item is also used automatically).
- **Keyboard:** `H` hint, `R` restart, digits / `Backspace` / `Esc` on the
  safe keypad.
- Sound is generated with WebAudio — no audio files, no network requests.

## Run it

Static files, no build step. Serve the repository root and open the game:

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static HTTP server in a desktop browser.
Everything the game loads lives under `game/`; it plays fully offline.

## Layout

- `game/index.html` — page shell
- `game/src/main.js` — game state, the three-lock puzzle chain, inventory,
  keypad, HUD, input, WebAudio foley
- `game/src/room.js` — the whole study drawn in canvas: moonlit window,
  stopped clock, painting, bookshelf, desk, vent, safe and door
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
  (`MAKEFUN_OUTPUT_DIR=out node main.ts` outside the grader)
- `screenshots/` — four real renders of the game (title, mid-puzzle,
  safe keypad, escape)

MIT licensed — see `LICENSE`.
