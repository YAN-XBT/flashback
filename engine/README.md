# FLASHBACK

FLASHBACK is a small engine for Flash-style 2D games, written in [Blood](https://blood-lang.org). You write one file, `src/game.blood`, and get one file back, `out/game.html`. It has the game, the pictures and the sounds inside. Double click it, send it to a friend, or put it on any website.

It does not run old `.swf` files. It is for making new games.

## Start

1. Install [Blood](https://blood-lang.org) 0.0.25 and `wasm-ld`, which is part of LLVM: `winget install LLVM.LLVM` on Windows, `brew install lld` on a Mac, `apt install lld` on Debian and Ubuntu.
2. Run `make.cmd` on Windows, or `bash make.sh` anywhere else.
3. Open `out/game.html`. That is Coin Night, the example.
4. Change `src/game.blood` and run it again.

Built and tried on Windows so far. If something does not work on a Mac or Linux, please open an issue.

## Or let an AI agent do it

Open this folder in Claude Code, Codex, Cursor or another coding agent and ask for a game: "make a game where a cat jumps over rooftops". `AGENTS.md` tells it how the engine works, which mistakes to avoid in Blood, and how to build and test. In a chat without access to files, attach `AGENTS.md`, `README.md` and the files in `src/`, then paste the answer into `src/game.blood`.

## How a game works

The picture is 720 wide and 440 high, whatever the size of the window. A game has three functions:

```blood
@export("game_size") pub fn size() -> u32 { std.mem.size_of<Game>().to_u32() }
@export("game_new") pub fn open(mut g: Game, seed: u32) { g.seed = seed | 1 }
@export("game") pub fn frame(mut g: Game, mut p: kit.pen.Pen, i: kit.pen.In) {
    p.clear()
    g.x += 100.0 * i.dt
    p.ink(0xD7142A, 1.0)
    p.dot(g.x, 220.0, 30.0)
}
```

`Game` is your own struct with everything the game remembers. It starts as zeros. `frame` is called about 60 times a second; `i.dt` is the time since the last frame in seconds.

## Drawing

Things are drawn in the order you call them, so start with the background.

| Call | What it draws |
| --- | --- |
| `p.ink(0xD7142A, 1.0)` | sets the colour and how solid it is, for all that follows |
| `p.rect(x, y, w, h)` | a box |
| `p.pill(x, y, w, h, r)` | a box with round corners |
| `p.dot(x, y, r)`, `p.ring(x, y, r, w)`, `p.dome(x, y, r)` | a disc, a circle, half a disc |
| `p.line(x, y, x2, y2, w)`, `p.tri(...)` | a line, a triangle |
| `p.shape(4)`, then four `p.point(x, y)` | any filled shape |
| `p.fade(x, y, w, h, top, low)` | a box from one colour to another |
| `p.shine(x, y, r, c, much)`, `p.mist(...)` | a soft light, haze |
| `p.text(s, x, y, size, side)` | text; `side` is 0 left, 1 centre, 2 right |
| `p.title(s, x, y, size, c)` | big letters with a dark edge |
| `p.button(i, s, x, y, w, h, c)` | a button; true when it was clicked |
| `p.turn(x, y, a)`, `p.size(x, y, w, h)`, then `p.pop()` | turns or stretches everything in between |
| `p.sheet(x, y, w, h)`, then `p.press(texture, light, x, y)` | gives everything in between cloth, rock, earth or metal, and light |

`src/fx.blood` has ready effects: `kit.fx.boom` for an explosion, `kit.fx.add` for sparks, coins, magic, dust and more. See how the example uses them.

## Keys, mouse and touch

- `i.held(kit.pen.LEFT)`: the key is down. `i.pressed(kit.pen.SPACE)`: it was pressed just now.
- Keys: `LEFT RIGHT UP DOWN`, `A D WW S` (`WW` is W), `Q E`, `ONE TWO THREE FOUR`, `SPACE`, and `MOUSE` for the button or a finger.
- `i.mx`, `i.my` is where the mouse is. `i.clicked(x, y, w, h)` tells if that place was clicked.
- `M` turns the sound off and `F` opens full screen in every game.

## Sounds

`p.sound(kit.sounds.COIN)` plays a sound. All names are in `src/sounds.blood`: swords, bows, cannons, magic, horns, clicks. Only the sounds your game names go into the file, which keeps it small. Most are real recordings, all CC0; their authors are in `sounds/CREDITS.md`. A few are made by `page/sound.js`.

To use your own, replace the files, for example `sounds/coin1.mp3` to `coin3.mp3`.

## What is in the folder

- `src/game.blood`: your game
- `src/pen.blood`, `src/fx.blood`, `src/sounds.blood`: the engine
- `page/`: the page around the game, plain JavaScript that puts the shapes on the screen
- `AGENTS.md`: the same for AI agents; `CLAUDE.md` points to it
- `test.mjs`: plays the built game with random keys and tells if it breaks (`node test.mjs`)
- `pack/pack.blood`: puts everything into one file, also written in Blood

## What it does not have

No editor, no picture files, no physics, no music. The [games on the site](https://yan-xbt.github.io/flashback/) are made with the same drawing, input and effects, and [their code](https://github.com/YAN-XBT/flashback/tree/main/src) shows how far this goes. A smaller second example, Roof Cat, is in [`examples`](https://github.com/YAN-XBT/flashback/tree/main/examples).

MIT License. Made by [YAN-XBT](https://github.com/YAN-XBT).
