# Foundation Prototype 0.4.0 — Character System Overhaul

- Replaced the three-field origin/faction/specialism creator with species, background, three personality traits, starting class and independent faction selections.
- Added five species, four backgrounds, twelve personality traits and seven starting classes.
- Character attributes, skills and abilities are composed from the selected data definitions.
- Preserved legacy origin and specialism fields for existing engine/content compatibility.
- Character sheet now displays the expanded identity.
- Save schema remains version 1; no destructive migration is required.

## Files changed
- index.html
- js/app.js
- js/state.js
- css/style.css
- data/shared/character-options.json

## Notes
Advanced and hidden classes, subclasses and later specialisations remain future progression systems. Factions are stored separately from classes.
