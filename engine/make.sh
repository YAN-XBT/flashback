#!/bin/bash
# bash make.sh   Builds src/game.blood into one file: out/game.html
set -e; cd "$(dirname "$0")"; mkdir -p out
[ -d "/c/Program Files/LLVM/bin" ] && export PATH="$PATH:/c/Program Files/LLVM/bin"
[ -d /opt/homebrew/opt/lld/bin ] && export PATH="$PATH:/opt/homebrew/opt/lld/bin"
blood build . --emit cdylib --target wasm32-unknown-unknown --release -o out/game.wasm
blood run pack/pack.blood
