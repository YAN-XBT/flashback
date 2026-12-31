# For AI agents: making a game with this engine

You are in FLASHBACK, a small engine for 2D browser games written in Blood. Read this file, then `src/game.blood`, which is a complete working example. `README.md` has the table of drawing calls. `src/pen.blood` and `src/fx.blood` have the exact signatures.

## The job

1. Write the whole game in `src/game.blood`, in place of the example. If the person has changed that file already, ask before you replace it.
2. Build: `make.cmd` on Windows, `bash make.sh` elsewhere. It prints compiler errors with file and line. Fix and repeat.
3. Test: `node test.mjs` plays 200000 random frames and reports crashes and an endless list of shapes. Random input does not tell you if the game is fun or can be won, so say what you did not check.
4. Tell the person to open `out/game.html`. If you can open a browser, look at the game yourself.

Leave `pen.blood`, `fx.blood`, `sounds.blood`, `page/` and `pack/` alone unless the person asks for a change in the engine. Do not add libraries, image files or network requests: everything is drawn with `p.` calls. Do not recreate a known game under its own name or with its characters; make something new in the same spirit.

## What the game must have

- `namespace game` at the top and `pub const TITLE: str = "..."` on one line: the packer reads it.
- `@repr(C) @derive(Copy) pub struct Game { ... }` with all state. No globals.
- The exports `game_size`, `game_new` and `game`, with exactly the signatures of the example.
- `p.clear()` first in every frame, then the background, then the rest from back to front.

The memory of `Game` is zeros before `game_new`, so plan for zero: `on: 0` is a free place, `phase: 0` is the title screen. Start `seed` with `seed | 1`. Lists have a fixed size: `[Thing; 24]` with an `on` field, and a loop that looks for a free place. The struct can be large; do not use `Vec` in it.

Multiply every speed by `i.dt`. It is never above 0.05 seconds, but a fast thing can still jump over a thin one.

## Blood, for people who know Rust

Blood is young and your training data may have little or wrong information about it. Trust the compiler, the code in `src/` and `blood guide language`, `blood guide std` and `blood guide traps` over your memory.

- `let` is always mutable. There is no `let mut`.
- A parameter that is changed is `mut g: Game`, and the call says it again: `step(mut g, mut p, i)`. For `g.method()` and `p.dot()` you do not write it.
- No imports and no `::`. Write the full path: `kit.pen.LEFT`, `kit.fx.add(...)`, `std.f32.sqrt(x)`.
- No `as`. Convert with `x.to_f32()`, `x.to_u32()`, `x.to_u64()`, `x.to_i32()`.
- Lists are indexed with `u64`: `g.things[k.to_u64()]`. In `for k in 0..24` used as an index, `k` fits already.
- No mixing of number types: `1.0` with `f32`, `1` with `u32`. When the compiler says `untyped_literal`, write `1.0f32`, `5u32` or `let x: f32 = 1.0`.
- `if` is an expression: `let c = if hurt { 0xFF0000 } else { 0xFFFFFF }`. No `? :`.
- Text: `"COINS ${g.score}"`. Floats: `g.t.to_u32()` first.
- Maths is `std.f32.sin`, `cos`, `sqrt`, `abs`, and `kit.pen.low`, `high`, `clamp`. Luck from 0 to 1 is `kit.pen.luck(mut g.seed)`.
- Only `//` and `///` comments, no `/* */`. No semicolons at the end of a line, but `;` between statements on one line.
- A struct in a list is copied out, changed and put back: `let a = g.things[k]; a.y += 1.0; g.things[k] = a`. Do not forget the last step.

These stop the game while it runs, and `node test.mjs` finds them: an index outside a list, a `u32` that goes below zero (`g.hearts -= 1` at 0), an integer division by zero.

## What makes it feel good

- A title screen with one line that says what to do, a button and SPACE to start, and an end screen with the score and a button to go again.
- Keyboard and mouse or touch both work. Say the keys on the screen.
- A sound and an effect for everything that matters: `p.sound(kit.sounds.COIN)` with `kit.fx.add(mut g.show, kit.fx.COIN, x, y, size, much)`, `kit.fx.boom(mut g.show, x, y, floor, size)`. Call `kit.fx.step(mut g.show, i.dt)` once a frame and `kit.fx.draw(g.show, mut p, 0.0, true)` for the ground, `false` for the air.
- It starts easy and gets harder slowly.
- A dark edge around things: draw the shape a little larger in a dark colour first, then in its own colour.
- Text stays inside 720 by 440. Sizes below 13 are hard to read.
