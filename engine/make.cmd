@echo off
rem Builds src\game.blood into one file: out\game.html
cd /d "%~dp0"
if not exist out mkdir out
set "PATH=%PATH%;%ProgramFiles%\LLVM\bin"
blood build . --emit cdylib --target wasm32-unknown-unknown --release -o out\game.wasm || exit /b 1
blood run pack\pack.blood || exit /b 1
