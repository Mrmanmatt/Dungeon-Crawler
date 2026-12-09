# Foundation Prototype 0.5.0 — Release Notes

## Survival & Navigation Foundation

**Status:** Candidate build for review; not yet merged or browser-verified.

### Included
- Maximum health is derived from Endurance, with a base of 24 HP and 3 HP per Endurance point above/below 5 (minimum 12).
- Actions advance the in-game clock; passive recovery grants 1 HP per completed in-game hour while not incapacitated.
- Resting advances one in-game hour and restores up to 20% maximum HP (minimum 3 HP), in addition to passive recovery.
- Zero HP sets an incapacitated state. The player cannot take ordinary actions while incapacitated.
- Recovery restores 25% maximum HP (minimum 1), advances one in-game hour and removes one non-key inventory item if available.
- Added a Field Medical Kit (10 HP) and Recovery Stim (50% maximum HP); the existing medical pouch remains a 5 HP item.
- Added a spatial First Descent map with fogged unexplored locations, persistent explored locations, player marker, known NPC marker and discovered point-of-interest marker.
- Updated README and development roadmap to record 0.5.0.

### Compatibility
- Save schema remains version 1.
- Older saves receive defaults for in-game time and map exploration when loaded.
- Existing saved maximum-health values are retained in this candidate to avoid silently changing an existing character's current HP. New characters use the new derived-health formula.

### Known limitations / review items
- The current First Descent content does not yet define active hostile entities, so the red hostile-marker system has no live enemy data to display.
- The initial spatial layout is authored for the seven existing story locations; it is not a procedural or tactical map.
- Damage severity is authored through outcome-specific effects in floor content; comprehensive combat damage, armour and resistance remain part of the later combat release.
- This candidate has received source-level inspection only. Browser, mobile, save migration and end-to-end tests remain required before acceptance.
