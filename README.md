# Lantern Escape — 奶蛙密室

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Teek666/lantern-escape/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Teek666/lantern-escape/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

Competition page: https://make.fun/bounty/best-escape-room-game-20261221-1600

A complete escape-room game in one room: a Chengdu old teahouse after closing
time, drawn entirely in code on a canvas. The frog — yellow round face, green
round eyes, brown newsboy cap, white shirt, grey vest, brown long coat — is
locked in for the night. Three locks, every clue hidden in plain sight:

1. **盖碗藏数** — three gaiwan tea cups hide the tea-cabinet keypad code
   under their bases (flip them, read left to right).
2. **灶火有序** — the cabinet holds matches and a note; light the
   three-burner stove in the note's order （中 → 左 → 右）.
3. **灯笼指路** — kettle steam writes the lantern order on the cold window
   glass; light the five lanterns in that order to release the door lock.

Features: single-frame room you can read at a glance, an inventory bar
(code, matches, note, steam clue), a lock-progress indicator, objective line,
hint button, timer, move counter, speech bubbles, tiny WebAudio sound effects
(no audio assets), mouse / touch hotspots with labels, and full keyboard play
(1–7 explore, 0–9 + Enter on the keypad, H hint, Esc closes panels).
Responsive: desktop browser and portrait phones alike. Fully offline — the
game makes no network requests.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or just open `game/index.html` in a desktop browser.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json` with the vendored
make.fun library in `vendor/makefun-game.ts`.

Screenshots in `screenshots/` are real renders of the game
(`?shot=cover|room|puzzle|escape` states in `game/js/game.js`).

## License

MIT — Copyright (c) 2026 Teek. See `LICENSE`.
