# Foundation Prototype 0.4.2 — State Synchronisation & Progression Hotfix

## Root cause fixed
- `Storage.save()` returns a cloned snapshot. The application previously replaced its live `state` reference with that clone while `GameEngine` continued mutating the original object. The UI and subsequent saves therefore became detached from the engine after the initial save.
- The application now saves a snapshot without replacing the live state object. The UI and engine continue to share the same authoritative in-memory state.

## Fixes
- Inventory grants and removals now remain visible and persist after actions.
- Health changes from explicitly authored story outcomes now update the visible HP display and saved state. The Tavi status check itself is neutral; it does not inflict arbitrary damage.
- Journal entries and the Recent Events feed now reflect resolved actions and persist.
- Achievement unlocks now remain visible in the Achievements page, are recorded in the Journal, and apply audience rewards with a corresponding event.
- Tavi's status-board interaction is now one-time rather than repeatable without limit.
- Added an explicit First Descent completion action and checkpoint screen so the playable chapter has a clear endpoint rather than leaving the player at an apparent dead end.

## Compatibility
- Build: 0.4.2
- Engine: 0.4.0
- Content: 0.3.2
- Save schema: 1 (unchanged; existing 0.4.x saves remain compatible).

## Files changed
- `js/app.js`
- `js/engine.js`
- `data/test-floor/content.json`
- `data/test-floor/floor.json`
- `index.html`
- `README.md`
- `RELEASE-NOTES-0.4.2.md`
- `TEST-PLAN-0.4.2.md`