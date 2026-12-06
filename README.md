https://mrmanmatt.github.io/Dungeon-Crawler/

# Dungeon Crawler — Foundation Prototype 0.1

This is the first working foundation build, not a finished game.

## What is included

- Mobile-first application shell and navigation.
- Data-driven character creation using origin, faction and specialism JSON.
- Central game state.
- Local autosave and manual save.
- JSON save export/import.
- D20 action checks with five outcome categories.
- Shared action/effect processing.
- Event bus with multiple event listeners.
- A small test floor with different attribute/skill checks.
- Basic inventory, achievements, journal and announcer reactions.

## Run it

Because the game loads JSON data files, it must be served over HTTP rather than opened directly as a `file://` page.

For GitHub Pages:
1. Create a repository.
2. Upload the contents of this folder to the repository root.
3. Enable GitHub Pages from the repository's Pages settings.
4. Open the published site.

No build tools or package installation are required.

## Important prototype limitations

- This is an architecture test, not balanced gameplay.
- The test floor is deliberately small.
- Combat, map rendering, faction progression, sponsors and death rules are not implemented yet.
- The announcer uses authored messages; it does not call a live AI service.
- Browser saves are local to the browser/device. Export JSON backups regularly.
- Save schema is version 1. Future structural changes must introduce migration logic rather than silently changing the format.

## Architecture notes

- `js/state.js`: initial state and state cloning.
- `js/storage.js`: persistence and import/export.
- `js/events.js`: central event bus.
- `js/rules.js`: reusable check resolution.
- `js/engine.js`: action execution and effect processing.
- `js/app.js`: interface rendering and user interaction.
- `data/shared/character-options.json`: character creation content.
- `data/test-floor/`: test floor data, passages, items and achievements.

The next architectural step is to separate UI concerns more cleanly from engine orchestration, add automated content validation, and introduce versioned content manifests before expanding the first real floor.
