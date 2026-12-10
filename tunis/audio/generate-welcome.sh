#!/bin/sh
set -eu
cd "$(dirname "$0")"
espeak -v en-us -s 125 -p 30 -w WELCOME_SOUND.wav "Welcome to Girvinia's world. I love you Anas."
