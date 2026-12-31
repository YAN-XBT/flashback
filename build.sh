#!/bin/bash
# bash build.sh   Builds the three games into site/night.wasm.
set -e; cd "$(dirname "$0")"; mkdir -p out
blood build . --emit cdylib --target wasm32-unknown-unknown --release -o out/night.wasm; cp out/night.wasm site/night.wasm
echo "night.wasm: $(wc -c < site/night.wasm) bytes, $(gzip -9c site/night.wasm | wc -c) compressed"
