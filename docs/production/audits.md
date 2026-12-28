# Release audit register

> Historical record for the earlier renderer. See [the NexusGL release](nexusgl.md) for current evidence.


[Production decisions](spine.jsonl) · [Reproduction steps](verification.md) · [Browser runs](browser.json) · [Release identity](release.json)

**Deployed. All rooms covered across sessions.** [Play the game](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Deployment](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/actions/runs/52188774715) · [Public browser results](browser.json)

The initial checks below documented a disabled Pages site. Once Pages was enabled, the existing workflow deployed revision `03ed8ec`. The root document and all 22 public files matched the previously reviewed release. The game and workflow did not change. All three audits include the deployment rechecks below. Chromium targets terminated during long live automation. One diagnostic reported a killed renderer with code 9. This is an open endurance issue. Both full local runs passed on identical game files.

## A1 · Recover the brief

Candidate [661c2ed](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/661c2eda80e3f1a76c4e1628114768d5a3248ef1) carries runtime 57c516a. The original plan called for one impossible detail, a route forward and hundreds of rooms that can be improved by layer. A missing test for a wrong choice halfway through a clue led to the new continuity suite.

| Step | Disposition, evidence and recheck |
|---|---|
| 01 Framework | Retain. Checked shared Master, Strategic Direction and Guide Registry. Production is authorized on main. Preserve the workflow and old saves. |
| 02 Kits | Retain. All 34 top-level source entries match the catalog revision in the spine. The embedded manifest had 8 stale digests out of 519. Use source tree identities. |
| 03 Engine | Retain. Replayed the bedroom receipt in test/room.mjs against the pinned 0.0.7 branch despite the earlier package label. |
| 04 Spine | Retain. Recovered the goal and dependencies from the first two records and followed the decisions from C0 through P5. |
| 05 Definition | Retain. Compare the mirror clue, a single room, hints, notes, five chapters, homecoming and another cycle to the brief. |
| 06 Baseline | Retain. Compare 7255e27 with the campaign, preserved prologue, separate local storage keys and unchanged workflow. |
| 07 Campaign | Corrected missing test coverage. test/continuity.mjs checked 100 full maps, 2,000 family sets, every second-step error and rejection of stale input. |
| 08 Domains | Retain. Ten named stages in release.mjs. Reconciled the fixed-view scope against the domain inventory in verification.md. |
| 09 Plan | Retain. Bedroom proof precedes scaling. seeds.json and geometry.json cover the stated quantities and tests. |
| 10 Execution | Retain. Verified main increments and unchanged GitHub tree 8163815184dff6e88ddfe66d3ca87eaa7650ca7b. No workflow edits. |
| 11 Integration | Retain. The P3 campaign walk reached 501 with no browser errors. The P4 release passed input, chapters, geometry, recovery, file-open and smoke tests. |
| 12 Quality | Retain with limits. Checked the bedroom and five wall families. Recurring anchors are deliberate. No unaided-player rating is claimed. |
| 13 Reviews | Retain. release.mjs confirms P1–P5 appear exactly once in order. Review changes and evidence are linked above. |
| 14 Deployment | Passed on recheck. The original [configuration failure](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/actions/runs/52187485054) cleared after Pages was enabled. The bedroom rendered at the public root. The school, notebook, reload and user controls passed. |
| 15 Audits | All 15 decisions reviewed. The public walk covered 500 distinct rooms and entered 501 across sessions. Keep the five production reviews. |

## A2 · Clean recovery

Started with an empty checkout of [6c2ad91](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/6c2ad915d39571ca25cd1a9c561d7f51f39394c7). Rebuilt both runtime bundles and the portable game. The clean tree required no correction. The audit distinguishes a fresh build from a human playtest.

| Step | Disposition, evidence and recheck |
|---|---|
| 01 Framework | Retain. Matched the eight principal guide IDs and source links against the live registry. No additional authority is assumed. |
| 02 Kits | Retain. Recomputed the kit tree from its index. All 34 entries matched the previously pinned source. |
| 03 Engine | Retain. tools/vendor.sh rebuilt both bundles with no git diff. test/room.mjs replayed the bedroom on the fresh build. |
| 04 Spine | Retain. Recovered P1–P5 and A1 in order from the clone. Check evidence against the runtime hashes before carrying it forward. |
| 05 Definition | Retain. Replayed the school story entry, room clue, note and new-map controls. The first new room remains the bedroom. |
| 06 Baseline | Retain. Compared .github and original save handling. The nine clues survived a school reload in the fresh browser profile. |
| 07 Campaign | Retain. Repeated 100 route cycles and the 500-room quick suite. The full browser result is tracked separately from these logic checks. |
| 08 Domains | Retain. Rebuilt all 500 stages with test/geometry.mjs. The output matched geometry.json byte for byte. |
| 09 Plan | Retain. The quick suite repeated 500 deterministic builds, 1,999 actions and 500 layer-isolation checks. The 10,000-seed suite remains the full coverage test. |
| 10 Execution | Retain. Clean tree after vendor rebuild and package export. The HTML built to 641,439 bytes, identical to the portable artifact. |
| 11 Integration | Retain. test/controls.py exercised hints, keyboard, sound, state, 390×844 layout, reset and a corrupted inspection log. |
| 12 Quality | Retain with limits. Verified the retained camera and geometry manifest. Mobile coverage is a browser viewport and touch emulation. |
| 13 Reviews | Retain. test/release.mjs validated ordered stages, file identities and five unique reviews. No additional review counter was started. |
| 14 Deployment | Passed on recheck. Following the [initial failure](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/actions/runs/52187637829), test/pages.py matched all 22 deployed assets to the clean candidate and the root to index.html. The browser recovered all five chapter boundaries. |
| 15 Audits | All 15 decisions reviewed. Fresh profiles checked storage repair, a new map, prologue saves and recovery of the persisted journey against the live origin. |

## A3 · Publication and evidence

Public check against [c693a1c](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/c693a1cf62071d3922a19aeb0e349f7963aebfb4) failed before upload. Opened the delivered standalone file itself in a fresh browser, then exercised return from the school and reload with saved state. All local tests here cover the release fingerprint in release.json.

| Step | Disposition, evidence and recheck |
|---|---|
| 01 Framework | Retain. The approval to enable Pages depended on access to settings. The GitHub integration supports main writes but has no Pages control, and the browser was signed out. No destination change. |
| 02 Kits | Retain. Source identities for all 34 kit entries rechecked against the pinned checkout. The application has no network dependency on the kits. |
| 03 Engine | Retain. Verified the engine pin, reconstructed bundle and both local licenses. The standalone build embeds both factory documents. |
| 04 Spine | Retain. Cross-checked the source history and the A1 and A2 entries with the current runtime. Separate release bytes from later evidence commits. |
| 05 Definition | Retain. On the saved HTML, inspected an innocent object, then the anomalous one, entered the library, read the school route and returned to the same campaign room. |
| 06 Baseline | Retain. Pulled main and compared it with the local source. No delta to the workflow directory from 7255e27. |
| 07 Campaign | Retain. Compare the two browser traversals in browser.json to the five explicit chapter recoveries and the 100-cycle route check. |
| 08 Domains | Retain. Cross-checked the ten-stage order, release file set, both signal layers, footprint and camera tests. Procedural sound remains optional. |
| 09 Plan | Retain. Matched the counts against seeds.json, geometry.json and browser.json. No extra map or review pass replaces a failed public check. |
| 10 Execution | Retain. Compare the final main tree and runtime hashes using test/release.mjs. Implementation, tests, generators and production decisions are versioned together. |
| 11 Integration | Retain for local release. test/recovery.py passed on the saved download after forcing context loss. Reload kept 42% volume, reduced motion and the open passage. |
| 12 Quality | Retain with limits. The rendering is tested in Chromium software WebGL. No public-device performance guarantee or independent quality rating. |
| 13 Reviews | Retain. The final release check requires all P1–P5 entries and each A1–A3 row in order, and rejects an incomplete browser walk. |
| 14 Deployment | Passed on recheck. The [initial failure](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/actions/runs/52187871891) was resolved by enabling Pages. Confirmed the successful deployment, public response, checkpointed traversal, 250 still cues and answers, forced WebGL loss and restoration. |
| 15 Audits | All 45 decisions reconciled. Live delivery verified for A1, A2 and A3. The uninterrupted browser endurance check remains open. Browser automation does not establish physical device performance or human comprehension. |
