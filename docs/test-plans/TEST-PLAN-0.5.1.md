# Foundation Prototype 0.5.1 — Test Plan

**Build:** 0.5.1  
**Engine:** 0.5.1  
**Content:** First Descent 0.5.0  
**Save schema:** 1  
**Status:** Required before acceptance / merge.

## A. Build and regression

- [ ] System panel identifies build and engine as 0.5.1.
- [ ] New character creation still works.
- [ ] Existing 0.5.0 save loads without loss of character, inventory, health, flags or progress.
- [ ] Manual save, reload, export and import preserve map exploration.
- [ ] Adventure, character, inventory, achievements, journal and system views still work.

## B. Spatial map

- [ ] Rooms are positioned from authored map coordinates.
- [ ] Connections are drawn between locations according to authored connection data.
- [ ] Connections between explored locations are visually distinct from unconfirmed/faint connections.
- [ ] Current location is unmistakable.
- [ ] Map remains navigable on narrow mobile screens and desktop.
- [ ] No horizontal overflow escapes the map's own scroll region.

## C. Location inspection

- [ ] Hovering an explored room on a pointer device opens its preview.
- [ ] Keyboard focus can open the same preview.
- [ ] Tapping/clicking an explored room opens or pins its preview on touch devices.
- [ ] Preview shows the explored location's name and remembered description.
- [ ] Preview can be dismissed.
- [ ] Inspecting a room does not move the crawler, change story state, consume an action or advance the in-game clock.
- [ ] Unknown locations do not expose names, descriptions, occupants, hazards or points of interest.
- [ ] Missing optional descriptions do not break map rendering.

## D. Markers and discovery

- [ ] Player marker appears at the current location.
- [ ] Tavi marker appears at Stranded Crawler only after the `tavi_freed` flag is set.
- [ ] Tavi marker is absent before that discovery condition is met.
- [ ] Discovered point-of-interest marker appears only after its configured discovery flag.
- [ ] Marker legend remains clear and readable.
- [ ] Hostile marker test is recorded as blocked until an active hostile entity and detection state are authored; do not treat the absence of authored hostiles as a renderer pass.

## E. Persistence and regression

- [ ] Explored locations remain uncovered after moving between passages.
- [ ] Reload and save import preserve explored locations.
- [ ] Map preview selection does not persist as a false gameplay state.
- [ ] Missing map data does not prevent the story from loading.
- [ ] No map interaction bypasses progression prerequisites.

## Owner acceptance notes

0.5.0 owner testing passed except:
- Healing consumables could not be tested because the current small floor provides none.
- Only the player marker appeared; NPC and hostile markers were not seen.
- The map's linear room-card presentation remains a design limitation tracked by issue #14.

0.5.1 must specifically retest Tavi after the `tavi_freed` flag is earned. Hostile marker behaviour remains blocked until active hostile entities/detection are implemented in the combat phase.
