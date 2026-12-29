# The Bedside Country

Nara can hear someone setting the kitchen table under her floor. Walk to the low doors, look back before the turn, then find the missing place setting.

Move with WASD or the touch controls. Drag to look. Use F or tap a nearby object’s name. N opens the notebook and H gives a hint. For seated play, enable Assisted walking. The notebook then lists the available encounters. Press G once a crossing is open. Each away place has an entrance and one way onward. Retracing or returning home is available in the notebook.

The new profile uses `house.bedside.1`. On first launch a previous atlas profile is read without replacing it. The classic atlas remains accessible with `#classic`, and the existing school prologue with `#school`. The browser keeps saves separately for the public URL and a downloaded file.

## Production sources

The runtime remains the embedded Nexus (Monarch) 0.0.7 and NexusGL. Run `python build.py` from this directory to assemble the single-file entry. The 20 place recipes are in [region.nexus](factories/region.nexus), the fitting dimensions and discovery text in [bedside.nexus](factories/bedside.nexus). [country_art.js](country_art.js) builds room meshes and moving parts in local metres. [country.js](country.js) owns route and object state. [journal.js](journal.js) binds field interactions, accessible actions and the notebook to that same state.

Static GLBs in [models](models/) are inspection assemblies. The editable factories own the live objects. To regenerate, run `python test/models.py --bedside 0 1` and repeat with groups 2–5, 6–9, 10–13, 14–17 and 18–19, listing each index separately. Set CHROMIUM to a local browser with Playwright installed. To review a candidate run `python test/review.py 10 --full` in a disposable copy. The browser routes use `python test/pilot.py routeA` and `python test/pilot.py routeB reverse small`. Both use assisted interactions and scripted inputs. The regional state tests and the original atlas tests cover different routes.

The target duration is a design budget. No measured twenty-hour playthrough or hardware frame-rate result is implied. Shared kit catalogs were compared at bc2d659. Nine differing entries were excluded. The build uses only vendored runtime inputs.

## Pass record


1. **Complete game**  Built all five outings and reached the school through a changed home. The regional simulation exercised 10,000 seeds. [Receipt](evidence/bedside-pass-01.json)
