# Foundation Prototype 0.4.1 — Character Creator Initialisation Hotfix

## Fixed
- Corrected literal escaped newline sequences in `js/state.js` that made the module syntactically invalid.
- Restored application module loading, character-option population, attribute preview and character creator event handlers.
- Updated visible build identifiers to 0.4.1 so the deployed hotfix can be distinguished from 0.4.0.

## Compatibility
- Engine version remains 0.4.0.
- Save schema remains version 1.
- No character data definitions or gameplay rules were changed.

## Files changed
- `js/state.js`
- `js/app.js`
- `index.html`
- `README.md`
- `RELEASE-NOTES-0.4.1.md`
- `TEST-PLAN-0.4.1.md`