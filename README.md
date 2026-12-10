# Dungeon Crawler — Foundation Prototype 0.6.0

**GitHub Pages prototype:** https://mrmanmatt.github.io/Dungeon-Crawler/ *(deployment status not independently verified)*

A mobile-first, browser-based dungeon crawler prototype. This is an evolving systems foundation rather than a finished or balanced game.

## Current build
- **Build:** 0.6.0 candidate — authored exploration test floor
- **Engine:** 0.6.0
- **Content:** First Descent 0.6.0
- **Save schema:** 1 (unchanged)

## What is currently implemented
- Data-driven character creation with species, background, exactly three personality traits, starting class and independent faction selection.
- Character attributes, skills and abilities composed from selected character options.
- A compact authored exploration floor with a physical room-and-corridor plan, optional branches, a loop, locked routes and bidirectional navigation.
- Room actions and all currently valid exits are presented together; ordinary routes support backtracking.
- Persistent fog-of-war map with spatial geometry, room/corridor routes, zoom, location inspection, NPC, detected-hostile, loot, hazard, point-of-interest and staircase markers.
- A separate story-passage layer supports multiple narrative passages within one physical location.
- Five check outcomes: critical success, success, partial success, failure and critical failure.
- Shared action/effect processing, world flags, inventory and item use.
- Persistent achievement unlocks and audience rewards, journal entries and recent event history.
- Explicit First Descent chapter-completion checkpoint.
- Attribute-derived maximum health for new characters (base 24 HP; Endurance adjusts by 3 HP per point from 5; minimum 12).
- In-game clock, 1 HP passive recovery per in-game hour, one-hour resting and incapacitation recovery.
- Healing consumables: 5 HP medical pouch, 10 HP field kit and 50% maximum-HP recovery stim.
- Authored spatial floor plan with fog-of-war, route geometry, room inspection, zoom and discovery-gated entity markers. The floor/navigation framework remains under owner testing.
- Local browser saves, manual save, JSON export/import and reset.

## Character creation options
- **Species:** 5
- **Backgrounds:** 4
- **Personality traits:** 12 (choose three distinct traits)
- **Starting classes:** 7
- **Factions:** 4

## Run the game
The game loads JSON files, so it must be served over HTTP rather than opened directly as a file URL. GitHub Pages provides the published version; no package installation or build tooling is required.

## Saves
Progress is stored in the current browser/device. Export a JSON backup before clearing browser data or changing devices. The current save schema is version 1; this release adds backward-compatible defaults for in-game time, map exploration and health state when loading older saves.

## Known prototype limitations
- This is an architecture and gameplay test, not balanced final gameplay.
- The First Descent is a small test floor, not the full dungeon. The new checkpoint clearly marks the end of currently available content.
- Full tactical combat is not implemented. The single maintenance-machine encounter is a deterministic marker/damage fixture; the hostile marker appears only after its detection flag is set. NPC, loot, hazard and staircase markers also follow explicit discovery flags.
- The First Descent is now a compact exploration test floor. It is a deterministic systems fixture, not a production campaign floor; owner acceptance is still required.
- The announcer uses authored messages and does not call a live AI service.
- Saves are local to one browser/device unless exported and imported manually.

## Architecture
- `js/app.js`: interface rendering and user interaction.
- `js/state.js`: initial game state and state cloning.
- `js/engine.js`: action execution and effect processing.
- `js/rules.js`: D20 check resolution.
- `js/events.js`: event bus.
- `js/storage.js`: local persistence and save import/export.
- `data/shared/character-options.json`: character creation definitions.
- `data/test-floor/`: test floor metadata and content.

## Current build focus
The current build implements the first **compact, reusable gameplay test floor**, following [Issue #3](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/3) and the governing dungeon rules in [Issue #17](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/17). Keep the geography and story scope deliberately small, but include repeatable test fixtures for physical navigation and backtracking, map/fog-of-war and entity markers, multiple room actions, NPC interaction, obtainable/useable items, healing consumables, controlled damage/injury and recovery, objectives, staircase progression and save/load persistence. Use deterministic fixtures for systems that are not yet fully implemented; do not expand into full combat or multi-floor campaign generation just to populate the test floor. Design and review the complete physical blueprint, room/connection register and test walkthroughs before implementation. Related map acceptance work remains tracked in [Issue #11](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/11) and [Issue #14](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/14).

## Development workflow
The canonical version plan and foundation-first release gates are maintained in [docs/DEVELOPMENT-ROADMAP.md](docs/DEVELOPMENT-ROADMAP.md). Design decisions and approved work are tracked through GitHub Issues; only explicitly approved issues assigned to an agreed version are implementation scope. Features are developed on branches, reviewed through pull requests, and tested before merging. Each release updates this README, with supporting records stored in `docs/release-notes/` and `docs/test-plans/`. Unreleased or spoiler-sensitive content must not be placed in the public Pages repository.

## Release documentation
- [0.6.0 Candidate Release Notes](docs/release-notes/RELEASE-NOTES-0.6.0.md)
- [0.5.1 Test Plan](docs/test-plans/TEST-PLAN-0.5.1.md)
- [0.6.0 Test Plan](docs/test-plans/TEST-PLAN-0.6.0.md)
- [0.6.0 Floor Blueprint](docs/floor-blueprints/FLOOR-01-TEST-FLOOR-0.6.0.md)
- [0.5.0 Release Notes](docs/release-notes/RELEASE-NOTES-0.5.0.md)
- [0.5.0 Test Plan](docs/test-plans/TEST-PLAN-0.5.0.md)

## Release history
- **0.6.0 candidate:** Compact exploration test floor and spatial navigation, merged through PR #20; owner browser acceptance pending.
- **0.5.1:** Initial map refinement — connected-room presentation and discovered-room inspection previews. This is merged but was not accepted as the complete floor-map/navigation system.
- **0.5.0:** Survival and navigation foundation — derived health, in-game recovery, healing consumables, incapacitation and persistent First Descent map exploration.
- **0.4.2:** Fixed application/engine state desynchronisation after saves; restored inventory, health, achievement, journal, audience and event-feed updates; added an explicit First Descent completion checkpoint.
- **0.4.1:** Fixed a JavaScript syntax error in state initialisation that prevented the application module from loading.
- **0.4.0:** Character system overhaul — species, backgrounds, three personality traits, starting classes and separate factions.
- **0.3.1:** First Descent test content and systems foundation.

## 0.6.0 candidate notes

The 0.6.0 exploration test-floor candidate has been merged into `main` through [PR #20](https://github.com/Mrmanmatt/Dungeon-Crawler/pull/20). It is not considered accepted as a release until the owner has completed the desktop/mobile test plan. Related issues remain open pending that acceptance.
