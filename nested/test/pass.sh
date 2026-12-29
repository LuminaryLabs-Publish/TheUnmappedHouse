#!/bin/sh
set -eu
label=$(printf 'visual-%02d' "$1")
shift
python build.py
node --check test/logic.mjs
node test/journey.mjs "$label-route" "rain-$label" 1 &
r=$!
node test/country.mjs 48 "$label" &
b=$!
python -u test/tour.py "$label" "$@"
wait "$b"
wait "$r"
