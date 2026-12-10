# Release Notes — Foundation Prototype 0.6.0

**Status:** Candidate build — owner testing required  
**Previous baseline:** 0.5.1  
**Engine:** 0.6.0  
**Content:** First Descent 0.6.0  
**Save schema:** 1 (backward-compatible additions; no schema bump)

## Summary
0.6.0 replaces the mostly linear First Descent map experience with a compact, authored exploration test floor. The build focuses on physical geography, shared navigation data, room choice, fog-of-war, entity discovery, item access, injury/recovery and staircase progression.

## Included
- Authored room-and-corridor geometry with a main route, optional supply and workshop branches, a reconnection loop, a locked side chamber and a gated staircase.
- One shared connection graph drives both map routes and player movement.
- Ordinary connections are bidirectional; every room displays its current exits, including locked exits and reasons.
- Physical locations are separated from story passages. Multiple story passages can share one location without moving the player.
- Fog-of-war map outline, explored geometry, room selection, contextual previews, zoom and scroll.
- Discovery-gated player, NPC, hostile, loot, hazard, point-of-interest and staircase markers.
- Repeatable acquisition points for the Compact Medical Pouch, Field Medical Kit and Recovery Stim.
- Controlled hazard damage with an optional wire-based safe bypass.
- Main objective and staircase unlock state.
- Backward-compatible initialisation of physical location from existing schema-1 saves.

## Deliberately not included
- Full tactical combat or enemy AI.
- Floor-collapse timer / collapse resolution (Issue #18).
- Authored floor library or randomized campaign order (Issue #19).
- Procedural floor generation or multiple playable floors.

## Validation status
- JSON content and floor metadata are authored for the candidate.
- Browser testing has **not** been performed by the developer in this workflow.
- Desktop/mobile, gameplay, save/load and export/import acceptance remain pending owner execution using `docs/test-plans/TEST-PLAN-0.6.0.md`.

## Known acceptance gates
- Verify all exits and backtracking, including locked-route explanations.
- Verify map geometry matches the movement graph and fog rules.
- Verify all healing consumables can be obtained and used.
- Verify damage, recovery, NPC/hostile markers and persistence.
- Confirm usability on desktop and mobile before merge.
