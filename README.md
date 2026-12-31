# FLASHBACK

**FLASHBACK is a small engine for Flash-style browser games, written in [Blood](https://blood-lang.org). Write one file, get one `game.html`, send it to anyone.**

![The FLASHBACK site: a retro desktop with games made with the engine](docs/desktop.jpg)

**[Play the games](https://yan-xbt.github.io/flashback/)** · **[Download FLASHBACK](https://yan-xbt.github.io/flashback/flashback-engine.zip)** · **[Read the guide](engine/README.md)**

## Why

Flash made it easy to build a game and share it: one file, one click, and it ran in the browser. Adobe ended support for Flash Player on December 31, 2020. FLASHBACK came out six years later to the day, so that people can make games like that again.

- **One file in.** Rules, pictures and effects are all in `src/game.blood`.
- **One file out.** `game.html` has the game and its sounds inside. The example is 182 KB.
- **Nothing to install for players.** Double click it, send it to a friend, or put it on any website.
- **Ready for AI agents.** `AGENTS.md` teaches a coding agent the engine and the traps of Blood.

FLASHBACK gives you shapes, textures, light, text, buttons, explosions and sparks, keyboard, mouse and touch, and a set of recorded sounds. It has no editor, no picture files, no physics and no music yet.

It is not Adobe Flash and does not run `.swf` files. For those the site has a separate window, see [below](#old-swf-files).

## Make a game

1. [Download FLASHBACK](https://yan-xbt.github.io/flashback/flashback-engine.zip) or take the [`engine`](engine) folder.
2. Install [Blood](https://blood-lang.org) 0.0.25 and `wasm-ld`, which is part of LLVM.
3. Run `make.cmd` on Windows or `bash make.sh` elsewhere, and open `out/game.html`.
4. Change `src/game.blood` and run it again.

A red ball that rolls across the screen looks like this:

```blood
@export("game") pub fn frame(mut g: Game, mut p: kit.pen.Pen, i: kit.pen.In) {
    p.clear()
    g.x += 100.0 * i.dt
    p.ink(0xD7142A, 1.0)
    p.dot(g.x, 220.0, 30.0)
}
```

The [guide](engine/README.md) lists everything you can call. Built and tried on Windows so far; reports from Mac and Linux are welcome.

### Or ask an AI agent

Open the engine folder in Claude Code, Codex or Cursor and say what you want: "make a game where a cat jumps over rooftops". [`AGENTS.md`](engine/AGENTS.md) tells the agent how to write, build and test it.

## Made with FLASHBACK

| | |
| --- | --- |
| [![Cave to Chrome](docs/cave-to-chrome.jpg)](https://yan-xbt.github.io/flashback/#ages) | [![Bloody Defence](docs/bloody-defence.jpg)](https://yan-xbt.github.io/flashback/#keep) |
| **[Cave to Chrome](https://yan-xbt.github.io/flashback/#ages)**: two bases, one road, five ages from clubs to mechs. | **[Bloody Defence](https://yan-xbt.github.io/flashback/#keep)**: towers, a hero and soldiers against eight waves on each of three roads. |
| [![Stick Siege](docs/stick-siege.jpg)](https://yan-xbt.github.io/flashback/#siege) | [![Roof Cat](docs/roof-cat.jpg)](https://yan-xbt.github.io/flashback/roof-cat.html) |
| **[Stick Siege](https://yan-xbt.github.io/flashback/#siege)**: dig gold, train stickmen, break the red statue. | **[Roof Cat](https://yan-xbt.github.io/flashback/roof-cat.html)**: jump the gaps, eat the fish. Claude wrote it by following `AGENTS.md`. [Code](examples/roof-cat/game.blood) |
| [![Coin Night](docs/coin-night.jpg)](https://yan-xbt.github.io/flashback/coin-night.html) | |
| **[Coin Night](https://yan-xbt.github.io/flashback/coin-night.html)**: the example that comes with the engine, about 150 lines. [Code](engine/src/game.blood) | **Yours?** Open an issue with a link, I would love to see it. |

The first three live on the desktop of the [site](https://yan-xbt.github.io/flashback/) and take 152 KB together, before sounds. [More about them and the site](docs/games.md).

## Old .swf files

![An old Flash game running in the window for your own .swf](docs/your-swf.jpg)

A bit of nostalgia next to the new games. Drop an old Flash file on the [site](https://yan-xbt.github.io/flashback/) and it runs, played by [Ruffle](https://ruffle.rs), an open Flash player made by other people and not written in Blood. The file stays on your computer. Many old games work, some do not.

In the picture: Age of War, opened from a file on the player's own computer. It belongs to its author and is not part of this site or this repository.

## What is where

| Folder | What is in it |
| --- | --- |
| [`engine`](engine) | the engine, ready to copy: guide, notes for AI agents, example game |
| [`examples`](examples) | more games for the engine; copy one over `engine/src/game.blood` to build it |
| [`src`](src) | the code of the three games on the site |
| [`site`](site) | the site, a retro desktop with the games |
| [`tools`](tools) | checks that play the games, and scripts that prepare sounds and the engine |
| [`docs`](docs) | pictures and [details about the games](docs/games.md) |

## License

[MIT](LICENSE). Other parts keep their own licenses: Ruffle is MIT or Apache 2.0 (`site/ruffle/`, build nightly-2026-12-31, unchanged), the Anton font is under the SIL Open Font License, the recorded sounds and radio tracks are CC0, and the music of Stick Siege is by MFCC under the Pixabay Content License. Authors are listed in the `CREDITS.md` files next to them. Not affiliated with Adobe.

## Author

Made by [YAN-XBT](https://github.com/YAN-XBT). Follow me on X: [@Yan_xbt](https://x.com/Yan_xbt)
