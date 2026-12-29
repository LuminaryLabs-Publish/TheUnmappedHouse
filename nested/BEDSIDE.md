# The Bedside Country

Nara can hear someone setting the kitchen table under her floor. Walk to the low doors, look back before the turn, then find the missing place setting.

Move with WASD or the touch controls. Drag to look. Use F or tap a nearby object’s name. N opens the notebook and H gives a hint. For seated play, enable Assisted walking. The notebook then lists the available encounters. Press G once a crossing is open. Each away place has an entrance and one way onward. Retracing or returning home is available in the notebook.

The new profile uses `house.bedside.1`. On first launch a previous atlas profile is read without replacing it. The classic atlas remains accessible with `#classic`, and the existing school prologue with `#school`. The browser keeps saves separately for the public URL and a downloaded file.

## Production sources

The Bedside release originally used 0.0.7. The current game uses Nexus (Monarch) Engine branch 0.0.9 and NexusGL as pinned in engine.lock.json. Run `python build.py` from this directory to assemble the single-file entry. The 20 place recipes are in [region.nexus](factories/region.nexus), the fitting dimensions and discovery text in [bedside.nexus](factories/bedside.nexus). [country_art.js](country_art.js) builds room meshes and moving parts in local metres. [country.js](country.js) owns route and object state. [journal.js](journal.js) binds field interactions, accessible actions and the notebook to that same state.

Static GLBs in [models](models/) are inspection assemblies. The editable factories own the live objects. To regenerate, run `python test/models.py --bedside 0 1` and repeat with groups 2–5, 6–9, 10–13, 14–17 and 18–19, listing each index separately. Set CHROMIUM to a local browser with Playwright installed. To review a candidate run `python test/review.py 10 --full` in a disposable copy. The browser routes use `python test/pilot.py routeA` and `python test/pilot.py routeB reverse small`. Both use assisted interactions and scripted inputs. The regional state tests and the original atlas tests cover different routes.

The target duration is a design budget. No measured twenty-hour playthrough or hardware frame-rate result is implied. Shared kit catalogs were compared at bc2d659. Nine differing entries were excluded. The build uses only vendored runtime inputs.

## Pass record


1. **Complete game**  Built all five outings and reached the school through a changed home. The regional simulation exercised 10,000 seeds. [Receipt](evidence/bedside-pass-01.json)

2. **First discovery**  Opened the dresser sightline and checked six camera views through the same two-way crossing. [Receipt](evidence/bedside-pass-02.json)

3. **Choices and consequences**  Added lasting blanket, letter, light and tram consequences. Replayed both orders and 32 combinations in the regional simulator. [Receipt](evidence/bedside-pass-03.json)

4. **Model craft and atmosphere**  Inspected eight rendered rooms. Added hanging nests, moon cloth, an oversized clock, the street behind the tram and distinct silhouettes for the residents. [Receipt](evidence/bedside-pass-04.json)

5. **Movement, access and resilience**  Restored Nara to the same hallway position at 9.6% scale after reload. Touch turned the camera 180 degrees without moving her. [Receipt](evidence/bedside-pass-05.json)

6. **Complete campaign**  Replaced the repeated cabinet with shaped cuffs, quilt valleys, keyholes, pillow seams and drawers. Cleared the full legacy journey again. [Receipt](evidence/bedside-pass-06.json)

7. **Release rehearsal and deployment**  Rebuilt the offline game, replayed every campaign link and verified a silent opening, two-level hints and an empty external request log. [Receipt](evidence/bedside-pass-07.json)

8. **Physical continuity**  All 500 assembled scenes passed geometry checks. With assistance off, used F at two checkpoints, then walked the cuff into The Second Pillow. [Receipt](evidence/bedside-pass-08.json)

9. **World memory**  Tested 501 migration positions, 80 tool drops, four damaged recipes and eight in-progress atlas bookmarks. [Receipt](evidence/bedside-pass-09.json)

10. **Independent reconstruction**  Two independent rebuilds matched. Reopened 14,796 parts in six GLBs and replayed the five journeys into Room 021. [Receipt](evidence/bedside-pass-10.json)

## What the checks cover

The [regional run](evidence/bedside-pass-10.json) exercises 10,000 seeded state journeys through the first twenty places. It includes the two outing orders, retry paths, optional finds, revisits, decisions, and collision samples. The [atlas run](evidence/bedside-seeds.json) checks the 500-slot route for every seed and one live puzzle recipe per seed, distributed across the atlas. Counts describe test coverage. Time spent in those scripts is unrelated to play duration.

The [browser playthrough](evidence/bedside-final-run.json) used the notebook and assisted walking. In the [manual crossing check](evidence/bedside-field.json) checkpoints placed the camera at the two work surfaces. F, a deliberate wrong answer, a corrected answer and held forward movement crossed into room 004. A [portrait run](evidence/bedside-routeB.json) used the opposite order and ending during review. Each test records its source revision where applicable. The [software frame sample](evidence/bedside-frameprobe.json) was slow during turns. Test physical GPUs before making frame rate claims.

[Assembly manifest](evidence/bedside-rebuild.json) · [Model ledger](models/bedside-ledger.jsonl) · [Production spine](spine.jsonl) · [Physical audit](evidence/bedside-audit-1.json) · [Memory audit](evidence/bedside-audit-2.json) · [Build audit](evidence/bedside-audit-3.json)

The GLBs are static snapshots, in metres, with world offsets only for inspection. The model generator omits hidden variants and captures one pose. These exports represent the two houses and eighteen regional places. Rooms 021–500 keep their existing story and room generators.


## Published verification

[Release record](evidence/bedside-release.json) · [Public playthrough](evidence/bedside-public.json) · [All 500 scene assemblies](evidence/bedside-geometry-release.json) · [Keyboard crossing](evidence/bedside-field-release.json)

The public game matched the standalone SHA-256. A portrait session took the clock route first, checked saved progress and recovered tools, then reached Room 021 with the lamp. The local journey took the quilt route first and left the light at home. Both used assisted travel. Direct keyboard movement was exercised separately.
