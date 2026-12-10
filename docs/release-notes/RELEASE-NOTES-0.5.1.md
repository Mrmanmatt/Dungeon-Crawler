# Foundation Prototype 0.5.1 — Release Notes

**Build:** 0.5.1  
**Engine:** 0.5.1  
**Content:** First Descent 0.5.0  
**Save schema:** 1 (unchanged)  
**Status:** Candidate build; acceptance testing required.

## Purpose

Refine the existing First Descent map so it reads as a connected place rather than a sequence of room cards, and make explored locations useful to inspect without revealing undiscovered information.

## Changes

- Replaced the room-card grid with a spatial map positioned from authored room coordinates.
- Rendered authored room connections as map routes; known connections are visually distinct from faint, not-yet-confirmed connections.
- Added location inspection previews for explored rooms.
- Desktop pointer hover and keyboard focus, plus touch/click selection, open the same preview.
- Preview content is drawn only from explored locations and their known passage descriptions.
- Map inspection does not move the crawler, consume an action or advance in-game time.
- Preserved the existing exploration state and save schema.

## Known limitations

- The current First Descent layout is still mostly linear; meaningful branching and optional exploration require further floor-content design tracked by issue #14.
- NPC markers are conditional on the relevant discovery flag (Tavi's marker requires `tavi_freed`). They should be tested after freeing Tavi.
- The map data currently contains no hostile marker definitions, and the prototype does not yet have active hostile entities / live detection simulation. Hostile marker rendering therefore cannot be meaningfully verified in this build.
- Healing consumables were not exercised in the owner's 0.5.0 acceptance test because the current floor does not provide them.

## Compatibility

- Save schema remains version 1.
- No intentional save migration or reset is required.
- Existing map exploration data remains keyed to the current map ID.

## Related work

- Builds on issue #11 (fog-of-war map).
- Implements the first refinement pass for issue #14 (spatial presentation and location previews).
- Combat and active hostile entities remain planned for the later combat foundation phase.
