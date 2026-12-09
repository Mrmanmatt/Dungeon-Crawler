# Foundation Prototype 0.5.0 — Test Plan

**Build:** 0.5.0  
**Engine:** 0.5.0  
**Content:** First Descent 0.5.0  
**Save schema:** 1  
**Status:** Required before merge / release.

## A. New character health
- [ ] Create characters with different Endurance values; confirm maximum HP changes by 3 per Endurance point relative to 5.
- [ ] Confirm minimum maximum HP is 12.
- [ ] Confirm current HP starts equal to maximum HP.
- [ ] Confirm existing character options and character creation still work.

## B. In-game time and recovery
- [ ] Perform six ordinary 10-minute actions; confirm the clock advances by 60 minutes.
- [ ] Confirm passive recovery adds 1 HP per completed in-game hour, up to maximum HP.
- [ ] Close and reopen the game; confirm offline time does not advance the game clock or heal the character.
- [ ] Use Rest for 1 hour; confirm time advances by 60 minutes and resting restores up to 20% maximum HP, with a minimum of 3 HP, plus any passive recovery due.
- [ ] Confirm resting at full health does not exceed maximum HP.

## C. Healing consumables
- [ ] Use the Compact Medical Pouch; confirm +5 HP and one item consumed.
- [ ] Add/use a Field Medical Kit; confirm +10 HP and one item consumed.
- [ ] Add/use a Recovery Stim; confirm +50% maximum HP (rounded up) and one item consumed.
- [ ] Confirm healing cannot exceed maximum HP.
- [ ] Confirm a healing item cannot be wasted at full health.

## D. Incapacitation and recovery
- [ ] Reduce HP to zero using a test action; confirm incapacitated state and recovery control.
- [ ] Confirm ordinary actions and item use are blocked while incapacitated.
- [ ] Recover; confirm 60 in-game minutes pass and HP returns to 25% maximum (minimum 1).
- [ ] Confirm one non-key inventory item is lost if available; key items are protected.
- [ ] Confirm journal/event feedback records the recovery.
- [ ] Confirm the player can continue afterwards.

## E. Map and exploration
- [ ] Map tab appears and opens/closes without consuming game time.
- [ ] Starting location is explored; other locations remain fogged.
- [ ] Move through the First Descent; confirm each reached location is uncovered.
- [ ] Confirm the player marker follows the authoritative current passage.
- [ ] Confirm Tavi's white marker appears only after the Tavi discovery flag is set.
- [ ] Confirm the discovered broadcast-console marker appears only after its discovery flag is set.
- [ ] Confirm no hostile marker is shown when no hostile is detected/defined.
- [ ] Confirm explored locations remain uncovered after leaving and returning.
- [ ] Confirm the map remains usable on mobile and desktop.

## F. Persistence and regression
- [ ] Save/reload and confirm health, incapacitation state, in-game time and map exploration persist.
- [ ] Export/import and confirm the same state persists.
- [ ] Load an existing 0.4.x save; confirm character, inventory, achievements, journal and story progress remain intact and new defaults are added.
- [ ] Regression-test story actions, inventory, achievements, journal, audience points and First Descent completion.
- [ ] Confirm System view reports the correct build, engine, content and save schema versions.

## G. Release gate
- [ ] No JavaScript console errors during setup or gameplay.
- [ ] No missing JSON/data references.
- [ ] Desktop and mobile browser tests pass.
- [ ] README and roadmap match the tested release candidate.
- [ ] Record any failures before merge; do not close issues based solely on source inspection.
