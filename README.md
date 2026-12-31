# FLASHBACK

Made by [YAN-XBT](https://github.com/YAN-XBT). Follow me on X: [@Yan_xbt](https://x.com/Yan_xbt)

**[Play it in your browser](https://yan-xbt.github.io/flashback/)**. Nothing to install.

![The FLASHBACK desktop](docs/desktop.jpg)

Flash died on December 31, 2020. Blood brought it back: here are five new browser games in the old spirit, written in [Blood](https://blood-lang.org).

- **Cave to Chrome**: one road, two bases, five ages from clubs to mechs. Kill, learn, evolve. With its own march.
- **Bloody Defence**: towers, a hero, three roads of eight waves.
- **Stick Siege**: dig gold, train stickmen, break the red statue. Five battles.
- **Square's Bad Day**: ten levels of dots that never stop. It counts your deaths.
- **Jelly Volley**: two jellies, one net. Two players on one keyboard, or alone.

There is also **Night Radio**, a small player that keeps playing under the games. Add your own mp3 files or drop them on the page: they are played from your computer and are not sent anywhere.

![Stick Siege](docs/stick-siege.jpg)

## Your old .swf

Still have an old Flash game on your disk? Drop the file on the page and it runs, played by [Ruffle](https://ruffle.rs). It stays on your computer and is not sent anywhere. Many old games work, some do not.

![An old Flash game running in the window for your own .swf](docs/your-swf.jpg)

In the picture: Age of War, opened from a file on the player's own computer. It belongs to its author and is not part of this site or this repository.

## Midnight

At midnight by your own clock there are fireworks, and the stickmen stop fighting. To see it early, open the page with `?midnight=10`.

These are not the old games and not Flash. Nothing was taken from them. No cookies, no counters, no requests to other sites; progress stays in your browser.

## How it works

All rules, movement and pictures are in `src/` (Blood), built into one `night.wasm`. Each frame a game writes a list of shapes; `site/night.js` draws them, passes on keys and clicks, and plays the sounds. Swords, bows, blasts and horns are real recordings, cut and layered by `tools/foley.py` (`site/sounds/CREDITS.md`); the music of Stick Siege is by MFCC (`site/music/CREDITS.md`); the march of Cave to Chrome, clicks and a few others are made by `site/night.js` and `site/sound.js`. The radio is `site/radio.js`; `tools/radio.py <folder>` puts songs on it.

## Build and check

You need Blood 0.0.25, `wasm-ld` (part of LLVM) and Node.

```
bash build.sh
node tools/solve.js    # proves that all ten levels can be done
node tools/ages.js     # plays whole wars on all three levels
node tools/keep.js     # lets a plain player hold the three roads
node tools/war.js      # plays whole battles, then presses random keys
node tools/jelly.js    # lets the computer play itself
```

To open it, serve the folder `site/`, for example `python -m http.server --directory site`.

The headline font is Anton, under the SIL Open Font License (`site/anton-license.txt`). Sounds and radio tracks are CC0; thanks to their authors, listed in `site/sounds/CREDITS.md` and `site/radio/CREDITS.md`.

## Your own old .swf

The desktop has a window for your own old Flash file. The file is opened in the browser and is not sent anywhere. Many old games open, some do not. If a game asks for files that lay next to it, drop them all together. Any other request it makes is answered with "not found" on the page. It is played by [Ruffle](https://ruffle.rs), an open Flash player that is not ours and is not written in Blood (`site/ruffle/`, MIT or Apache 2.0, build nightly-2026-12-31, unchanged). `site/sample.swf` is our own small test movie. There are no other people's games here.
