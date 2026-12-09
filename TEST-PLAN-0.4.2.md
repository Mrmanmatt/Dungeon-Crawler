# Test Plan — Foundation Prototype 0.4.2

## Deployment
1. Merge the release PR and wait for GitHub Pages deployment.
2. Hard-refresh the live game and confirm Build 0.4.2.
3. Start a new crawler. Do not delete an existing save merely to apply this patch; export a backup before testing if it contains progress you want to keep.

## State synchronisation regression
4. Start the game and confirm it saves locally.
5. Search the Arrival Chamber and confirm a successful/partial pickup appears in Inventory.
6. Move the service cart successfully and confirm the Utility Blade appears in Inventory.
7. Use the wire bypass and confirm wire is consumed (not retained) and the route opens.
8. Resolve an action with authored damage (for example, a failed checkpoint bypass or a partial/failing machine encounter) and confirm HP changes immediately.
9. Use the medical pouch and confirm HP is restored up to maximum and the item is consumed.
10. Navigate between Adventure, Inventory, Character, Journal and Achievements; confirm all show the same current run state.
11. Refresh the browser, continue the saved crawler, and confirm inventory, HP, location, event history and journal remain correct.

## Journal, events, achievements and rewards
12. Resolve a story action and confirm it appears in Recent Events and Journal.
13. Trigger a defined achievement (for example, search the chamber successfully) and confirm the banner, unlocked card and recognised count agree.
14. Confirm the achievement unlock is added to the Journal.
15. Confirm the audience balance increases by the authored achievement reward and remains correct after navigation and refresh.
16. Export and re-import a save; confirm achievements, audience, journal and inventory persist.

## Progression and completion
17. Play through the available First Descent routes to the Observation Room.
18. Check Tavi's status; confirm it can only be checked once and does not arbitrarily change HP.
19. Select Complete the First Descent checkpoint.
20. Confirm the chapter-complete screen is displayed, the completion flag and first-descent achievement are recorded, and the crawler remains saved.
21. Confirm the completion screen clearly communicates that this is the end of currently available prototype content.

## System and regression
22. Open System and confirm Build 0.4.2, Engine 0.4.0, Content 0.3.2 and Save schema 1.
23. Confirm there are no JavaScript console errors.
24. Repeat key checks at a mobile viewport.