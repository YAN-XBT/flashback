# FLASHBACK

Flash died on December 31, 2020. Blood brought it back: here are four new browser games in the old spirit, written in [Blood](https://blood-lang.org).

- **Cave to Chrome**: one road, two bases, five ages from clubs to mechs. Kill, learn, evolve. With its own march.
- **Stick Siege**: dig gold, train stickmen, break the red statue. Five battles.
- **Square's Bad Day**: ten levels of dots that never stop. It counts your deaths.
- **Jelly Volley**: two jellies, one net. Two players on one keyboard, or alone.

At midnight by your own clock there are fireworks, and the stickmen stop fighting. To see it early, open the page with `?midnight=10`.

These are not the old games and not Flash. Nothing was taken from them. No cookies, no counters, no requests to other sites; progress stays in your browser.

## How it works

All rules, movement and pictures are in `src/` (Blood), built into one `night.wasm`. Each frame a game writes a list of shapes; `site/night.js` draws them, passes on keys and clicks, and makes the sounds.

## Build and check

You need Blood 0.0.25, `wasm-ld` (part of LLVM) and Node.

```
bash build.sh
node tools/solve.js    # proves that all ten levels can be done
node tools/ages.js     # plays whole wars on all three levels
node tools/war.js      # plays whole battles, then presses random keys
node tools/jelly.js    # lets the computer play itself
```

To open it, serve the folder `site/`, for example `python -m http.server --directory site`.

The headline font is Anton, under the SIL Open Font License (`site/anton-license.txt`).
