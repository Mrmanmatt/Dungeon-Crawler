# Test Plan — Foundation Prototype 0.6.0

**Status:** Owner execution required  
**Candidate branch:** `feature/0.6.0-exploration-test-floor`  
**Baseline:** 0.5.1 / save schema 1  
**Target:** Compact reusable exploration test floor

## Before testing
- Use a fresh character for the primary walkthrough.
- Keep a copy of an existing 0.5.1 save for backward-compatibility checks.
- Test in desktop and mobile browser layouts.
- Record discrepancies; do not close linked issues until confirmed.

## A. Start and backward compatibility
1. Start a new crawler and confirm Arrival Chamber is the starting location.
2. Confirm health, inventory and in-game clock initialise correctly.
3. Load a pre-0.6.0 schema-1 save whose current passage is one of the retained original passages.
4. Confirm the engine derives the physical current location from legacy currentPassage and does not reset the character.

## B. Physical map and fog of war
1. Open Map and confirm the full authored floor outline is faintly visible.
2. Confirm unexplored rooms have no names, descriptions or hidden occupants.
3. Move into Maintenance Corridor and confirm its geometry and title become explored.
4. Confirm explored rooms remain visible when leaving them.
5. Zoom in, zoom out and reset zoom. Scroll on desktop and mobile.
6. Select an explored room. Confirm its preview opens without moving the player or advancing the clock.
7. Confirm the player marker follows the authoritative current physical location.

## C. Navigation and room choices
1. In Arrival Chamber, confirm all room actions and exits appear together.
2. Confirm the maintenance door exit is visible but disabled before a valid opening method.
3. Open it through the terminal, force action or service hatch; confirm the route becomes available.
4. In Maintenance Corridor, confirm supply, workshop and main-route exits are all displayed.
5. Visit the supply branch, return to Maintenance and confirm backtracking.
6. Visit the workshop/service/hazard loop and return to Security.
7. Confirm Stranded Crawler ↔ Security can be traversed both ways.
8. Confirm Security → First Threat remains visible but locked until the checkpoint is opened.
9. Confirm First Threat → Observation remains locked until the fixture is defeated or evaded.
10. Confirm Observation → Descent remains locked until the main objective is recorded.
11. Confirm no ordinary connection silently disappears.

## D. Story passage and physical-location separation
1. Enter Observation Room and record the current location and map marker.
2. Inspect the broadcast console. Confirm the current story passage changes to Broadcast Console while physical location and map marker remain Observation Room.
3. Return to Observation Room passage. Confirm no movement or unintended discovery.

## E. NPC and hostile markers
1. Enter Stranded Crawler. Confirm Tavi's white marker appears after discovery.
2. Interact with Tavi and confirm the chosen state and relationship persist.
3. Enter First Threat. Confirm the red hostile marker appears only after detection.
4. Resolve or evade the machine. Confirm the active hostile marker is removed after defeat.
5. Confirm marker symbols remain distinguishable without colour alone.

## F. Items, healing and injury
1. Search Supply Alcove and obtain the Compact Medical Pouch.
2. Search Workshop and obtain the Field Medical Kit and insulated wire.
3. Use a healing item after damage; confirm HP increases by the authored amount and exactly one item is consumed.
4. At full HP, attempt to use a healing item; confirm a clear message and no consumption.
5. In Hazard Chamber, inspect the cable and confirm the hazard marker appears.
6. Disable the cable with wire; confirm wire consumption and hazard marker removal.
7. Repeat with a fresh save and cross the live cable; confirm controlled HP loss and a clear event record.
8. Rest and/or use a healing item; confirm recovery does not exceed maximum HP.
9. Enter Sealed Chamber with the access token; obtain and use the Recovery Stim.
10. Confirm incapacitation restrictions and recovery behaviour remain unchanged.

## G. Objective and staircase
1. Enter Observation Room and confirm the staircase marker is revealed.
2. Attempt the Descent route before completing the checkpoint; confirm it is visible and locked with an explanation.
3. Complete the Broadcast Console checkpoint.
4. Confirm the staircase route becomes available.
5. Enter Descent Chamber and use the staircase.
6. Confirm floor completion is recorded once and optional content was not required.

## H. Save/load and export/import
1. Save after discovering Tavi, collecting items and changing health.
2. Reload and verify physical location, story passage, explored map, flags, NPC state, inventory and HP.
3. Export and import the save; repeat verification.
4. Confirm map zoom/selection is not gameplay state and does not alter the clock.

## I. Regression and responsive checks
- Character creation: species, background, three distinct traits, class and faction.
- Attributes and maximum health.
- Existing checks and action outcomes.
- Achievement notifications begin exactly `NEW ACHIEVEMENT!`.
- Journal and recent event history.
- Rest, passive recovery, incapacitation and recovery.
- Local save, manual save, export/import and reset.
- No duplicate rewards or duplicate one-time actions.
- Desktop/mobile navigation, map scrolling, zoom and touch selection.

## Results record

| Test area | Desktop | Mobile | Notes |
|---|---|---|---|
| Start / legacy save | Pending | Pending | |
| Map geometry / fog | Pending | Pending | |
| Navigation / backtracking | Pending | Pending | |
| Story passage separation | Pending | Pending | |
| NPC / hostile markers | Pending | Pending | |
| Healing / injury / recovery | Pending | Pending | |
| Staircase / progression | Pending | Pending | |
| Save / load / export / import | Pending | Pending | |
| Regression | Pending | Pending | |

**Release gate:** Do not merge as an accepted release or close #3, #11, #14 or #15 until owner browser acceptance.
