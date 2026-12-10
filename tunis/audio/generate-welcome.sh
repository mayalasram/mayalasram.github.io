#!/bin/sh
# Version 0, archived. The games do not play this file.
# The current signature is assets/gsb01-synth.js. See docs/WELCOME_SOUND.md.
set -eu
cd "$(dirname "$0")"
espeak -v en-us -s 125 -p 30 -w WELCOME_SOUND.wav "Welcome to Girvinia's world. I love you Anas."
