# Test Plan — Foundation Prototype 0.4.1

## Deployment and initialisation
1. After merging and GitHub Pages deployment, hard-refresh the live game.
2. Confirm the header and footer show Build 0.4.1.
3. Confirm all seven character dropdowns populate with options.
4. Confirm the attribute preview appears on initial load.

## Character creator
5. Change species, background, class and faction; confirm the attribute preview updates.
6. Select three distinct personality traits; confirm the preview updates.
7. Try selecting a duplicate trait and confirm character creation is blocked.
8. Click Randomise build; confirm every selection is populated and the preview changes.
9. Click Enter the dungeon; confirm the game opens without an error.

## Game and persistence
10. Open Character and System tabs; confirm both render and System reports Build 0.4.1, Engine 0.4.0, Content 0.3.1 and Save schema 1.
11. Perform an action in the First Descent.
12. Save, refresh, and use Continue saved crawler; confirm the saved character loads.
13. Export and re-import a save; confirm species, background, traits, class and faction persist.

## Regression
14. Confirm the creator remains usable on a mobile-sized screen.
15. Confirm the browser console has no JavaScript module syntax or initialisation errors.