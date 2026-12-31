# FLASHBACK

**A small engine for Flash-style browser games, written in [Blood](https://blood-lang.org), and three games made with it. You can make yours too.**

![The FLASHBACK desktop](docs/desktop.jpg)

**[Play the games](https://yan-xbt.github.io/flashback/)** · **[Download the engine](https://yan-xbt.github.io/flashback/flashback-engine.zip)** · **[How to make a game](engine/README.md)**

## Why

Flash made it easy to build a game and share it: one file, one click, and it ran in the browser. Adobe ended support for Flash Player on December 31, 2020. Six years later to the day, this is a small tool to make games like that again.

- **You write one file** in Blood: rules, pictures and effects.
- **You get one file back**, `game.html`, with the sounds inside. The example is 182 KB.
- **It runs in a browser** with nothing to install. Send it to a friend or put it on any website.

FLASHBACK itself is the proof: a retro desktop with three games made with this engine, 152 KB together before sounds. It is not a copy of Flash and does not read `.swf` files. For those there is a separate window, see [below](#your-own-old-swf).

## Make your own game

![Coin Night, the example game](docs/coin-night.jpg)

This is Coin Night, the example that comes with the engine: about 150 lines of Blood. **[Play it](https://yan-xbt.github.io/flashback/coin-night.html)**, then change it.

1. [Download the engine](https://yan-xbt.github.io/flashback/flashback-engine.zip), or take the [`engine`](engine) folder from this repository.
2. Install Blood 0.0.25 and `wasm-ld` (part of LLVM).
3. Run `make.cmd` on Windows or `bash make.sh` elsewhere, and open `out/game.html`.
4. Change `src/game.blood`.

**Or ask an AI agent.** The folder has an `AGENTS.md` with the rules of the engine and of Blood. Open it in Claude Code, Codex or Cursor and say what game you want.

A red ball that rolls across the screen looks like this:

```blood
@export("game") pub fn frame(mut g: Game, mut p: kit.pen.Pen, i: kit.pen.In) {
    p.clear()
    g.x += 100.0 * i.dt
    p.ink(0xD7142A, 1.0)
    p.dot(g.x, 220.0, 30.0)
}
```

The engine has shapes, textures, light, text, buttons, explosions and sparks, keyboard, mouse and touch, and a set of recorded sounds. The [guide](engine/README.md) lists everything. Made a game? Open an issue with a link, I would love to see it.

## The games made with it

All three are new games, not copies of old ones.

### Cave to Chrome

![Tanks and troopers meet on the road in Cave to Chrome](docs/cave-to-chrome.jpg)

Two bases, one road, five ages: Stone Age, Iron Age, Gunpowder, Modern War and the Chrome Age. Each age has its own fighter, shooter and giant, from clubs, slings and a dino to blades, lasers and a mech. Kills bring gold and knowledge. Spend the gold on troops and a gun for your wall, use the knowledge to evolve, and call a strike from above when the road gets crowded. Three difficulties.

**Controls:** `1` `2` `3` train, `4` build the gun, `Q` strike from above, `E` evolve, arrow keys look around. The buttons on the screen do the same.

### Bloody Defence

![Towers, soldiers and wolves on the snowy road in Bloody Defence](docs/bloody-defence.jpg)

Build towers and let nobody through. There are three roads of eight waves: Mill Road, the Cold Pass and the Burnt Hills. Archers, soldiers, mages and cannons can each be raised twice or sold. A soldier tower sends out three men, and you choose where on the road they stand. You also have a hero to walk around, a rain of fire and two helpers. Raiders, wolves, brutes, bats, shamans and ogres come the other way.

**Controls:** click a sign to build, click a tower to raise, sell or move its men, click the road to move the hero. `Q` fire rain, `E` helpers, `space` next wave.

### Stick Siege

![Stickmen marching out from their statue in Stick Siege](docs/stick-siege.jpg)

Dig gold, train an army, and break the red statue before they break yours. Miners bring the gold; swordsmen, archers and giants do the fighting. You give one order to the whole army: retreat, defend or attack. Five battles in five places, and the other side gets richer in each.

**Controls:** `1` `2` `3` `4` train, `Q` retreat, `S` defend, `E` attack, arrow keys look around.

## Your own old .swf

A bit of nostalgia next to the new games. This part is not our engine: old files are played by Ruffle.

![An old Flash game running in the window for your own .swf](docs/your-swf.jpg)

Drop an old Flash game on the page and it runs, played by [Ruffle](https://ruffle.rs). The file stays on your computer and is not sent anywhere. Many old games work, some do not. If a game needs files that lay next to it, drop them all together. No file at hand? The window has a small sample of our own.

In the picture: Age of War, opened from a file on the player's own computer. It belongs to its author and is not part of this site or this repository.

## Night Radio

![Night Radio playing a track](docs/night-radio.jpg)

A small player that keeps going while you play. It comes with five free tracks, and you can add your own mp3 files. They stay on your computer too.

## Everything else

- **A desktop that works like one.** Double click an icon to open it. Windows can be moved, minimised and maximised, and there is a start menu and a taskbar. Behind them, a war plays itself on the wallpaper.
- **Separate MUSIC and SOUNDS buttons** on the taskbar.
- **Recorded sounds.** Swords, bows, blasts and horns are real recordings, not beeps.
- **Fireworks at midnight** by your own clock. To see them early, open the page with [`?midnight=10`](https://yan-xbt.github.io/flashback/?midnight=10): they start ten seconds later. From January 1 to 7 there is also a Fireworks button in the menu.
- **Saved progress.** Bloody Defence and Stick Siege remember how far you got, in your own browser.
- **Phones.** On a small screen the games open full size, with buttons to touch where a game needs them.
- **Private.** No cookies, no counters and no requests to other sites.

## How it works

All rules, movement and pictures are in `src/` (Blood), built into one `night.wasm`. Each frame a game writes a list of shapes; `site/night.js` draws them, passes on keys and clicks, and plays the sounds. Swords, bows, blasts and horns are real recordings, cut and layered by `tools/foley.py` (`site/sounds/CREDITS.md`); the music of Stick Siege is by MFCC (`site/music/CREDITS.md`); the march of Cave to Chrome, clicks and a few others are made by `site/night.js` and `site/sound.js`. The radio is `site/radio.js`; `tools/radio.py <folder>` puts songs on it.

## Build and check

You need Blood 0.0.25, `wasm-ld` (part of LLVM) and Node.

```
bash build.sh
node tools/ages.js     # plays whole wars on all three levels
node tools/keep.js     # lets a plain player hold the three roads
node tools/war.js      # plays whole battles, then presses random keys
```

`python tools/engine.py` refreshes the `engine` folder and the download from the code of the games.

To open it, serve the folder `site/`, for example `python -m http.server --directory site`.

The headline font is Anton, under the SIL Open Font License (`site/anton-license.txt`). Sounds and radio tracks are CC0; thanks to their authors, listed in `site/sounds/CREDITS.md` and `site/radio/CREDITS.md`.

Ruffle is an open Flash player that is not ours and is not written in Blood (`site/ruffle/`, MIT or Apache 2.0, build nightly-2026-12-31, unchanged). `site/sample.swf` is our own small test movie. Not affiliated with Adobe.

## License

MIT, see `LICENSE`. Ruffle, the font, the recordings and the music have their own licenses, named above and in the folders they are in.

## Author

Made by [YAN-XBT](https://github.com/YAN-XBT). Follow me on X: [@Yan_xbt](https://x.com/Yan_xbt)
