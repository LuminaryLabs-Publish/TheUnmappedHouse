#!/bin/sh
# From project root with esbuild 0.25.12 installed in this repo or its parent.
set -eu
repo="${CORE_ENGINE:-../core-engine}"
test "$(git -C "$repo" rev-parse HEAD)" = ca2a2584b3d173b245a11101ecf7abd0c8fd968b
test -z "$(git -C "$repo" status --porcelain -- src)"
cat <<CODE | esbuild --bundle --minify --format=esm --outfile=src/vendor/monarch.js
export {createSequence} from "$repo/src/core-domains/runtime/sequence/composition.js"
export {createFrameSession} from "$repo/src/core-domains/render/frame/frame.js"
export {hashSeed,createSeededRandom,shuffleSeeded} from "$repo/src/foundation/seeded-random.js"
export {createEventSurface} from "$repo/src/core-domains/runtime/realtime/contracts/surfaces.js"
CODE
node tools/nexusgl.mjs
