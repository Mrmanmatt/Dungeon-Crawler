# First Descent — compact exploration test floor (0.6.0)

**Status:** Authored implementation candidate for owner review  
**Floor ID:** `floor_01_first_descent`  
**Map ID:** `map_first_descent`  
**Starting location:** `arrival_chamber`  
**Save schema:** 1 (backward-compatible additions only)

## Purpose and boundaries

This is a deliberately compact, reusable systems test floor. It is not a production campaign floor and does not attempt to implement full tactical combat, the floor-collapse timer, procedural generation or the campaign floor library.

The physical floor is authored first. Story passages and events are attached to physical locations; the map's geometry and connection graph remain authoritative for navigation. The same connection records drive the map routes and the player's exit actions.

## Physical blueprint

The plan uses a broad horizontal main route with a northern supply dead end, a southern workshop/service branch and a loop that reconnects to security. The sealed chamber is an optional locked branch; the staircase is the required exit.

```text
                                  [SEALED CHAMBER]
                                         |
[ARRIVAL] -- [MAINTENANCE] -- [STRANDED CRAWLER] -- [SECURITY] -- [THREAT] -- [OBSERVATION] -- [DESCENT]
                  |                                      ^                         |
             [SUPPLY]                                    |                    locked token
                  |                                      |                         |
             [WORKSHOP] -- [SERVICE PASSAGE] -- [HAZARD] -+                   [SEALED]
```

The authored map uses room shapes and orthogonal corridor paths. The outline can be seen beneath fog; names, detailed geometry, discovered occupants and points of interest are revealed only when their state permits.

## Location register

| Location ID | Role | Content / test purpose |
|---|---|---|
| `arrival_chamber` | Entrance | Start, terminal/door choice, first route |
| `maintenance_corridor` | Junction | Multiple exits, return route, route choice |
| `supply_alcove` | Optional dead end | Obtainable Compact Medical Pouch |
| `workshop` | Optional branch | Utility Blade, insulated wire and Field Medical Kit |
| `stranded_crawler` | NPC room | Tavi discovery, dialogue, rescue/trust state and badge |
| `service_passage` | Corridor | Alternative route and physical corridor test |
| `hazard_chamber` | Environmental challenge | Communicated damage fixture or wire-based safe bypass |
| `security_checkpoint` | Junction / gate | Badge, bypass, force or distraction solutions |
| `first_threat` | Encounter fixture | Detected hostile marker and a single non-tactical resolution test |
| `observation_room` | Story location | Broadcast console and second passage in the same physical room |
| `sealed_chamber` | Optional locked room | Access-token gate and Recovery Stim |
| `descent_complete` | Staircase chamber | Explicit main-objective gate and floor-completion action |

## Connection register

All listed connections are bidirectional; no connection in this test floor is one-way.

| From | To | Rule |
|---|---|---|
| Arrival | Maintenance | Door opens through terminal, force action or discovered service hatch |
| Maintenance | Supply | Always available |
| Maintenance | Workshop | Always available |
| Maintenance | Stranded crawler | Always available |
| Workshop | Service passage | Always available |
| Service passage | Hazard chamber | Always available |
| Stranded crawler | Security checkpoint | Always available; the player can also return |
| Hazard chamber | Security checkpoint | Always available; completes the alternate loop |
| Security checkpoint | First threat | Requires `checkpoint_open` |
| First threat | Observation room | Requires `machine_defeated` or `machine_evaded` |
| Observation room | Sealed chamber | Requires the Maintenance Access Token |
| Observation room | Descent chamber | Requires `first_descent_complete` |

Every room exposes all physical exits from its current location. Locked routes remain visible and explain their requirements. The player can backtrack through every ordinary connection to the entrance.

## Story passages versus physical locations

Physical locations are stored in `content.map.locations`; connections are stored separately in `content.map.connections`. Story passages declare their `locationId`. A physical location can list multiple `passageIds` and a `defaultPassageId`.

The Observation Room demonstrates this separation: `observation_room` and `broadcast_console_event` are two story passages in one physical location. Switching between them does not move the player or change the map marker. Corridors such as `service_passage` are also physical locations and can host their own story interactions.

## Entity and discovery fixtures

- **NPC:** Tavi is located in `stranded_crawler`; the marker appears on entry when `tavi_discovered` is set.
- **Hostile:** The maintenance machine is in `first_threat`; its marker appears only after `machine_detected`, and disappears when defeated.
- **Loot:** Supply cache, workshop kit and sealed stasis locker each have independent discovery/taken flags.
- **Hazard:** Live cable marker appears when `hazard_discovered`; it is removed after the cable is safely disabled.
- **Point of interest:** Broadcast console is shown after the Observation Room is entered.
- **Staircase:** The staircase marker is revealed after discovery, even before the Descent Chamber itself is explored.

Marker visibility is derived from authoritative flags. Map selection and zoom are presentation-only and do not move the player or advance time.

## Repeatable walkthroughs

### Main route
1. Start in Arrival Chamber.
2. Inspect the terminal or force the door; confirm the exit becomes available.
3. Enter Maintenance Corridor.
4. Follow the voice to Stranded Crawler or take an optional branch first.
5. Interact with Tavi; confirm the NPC marker and relationship/badge state.
6. Reach Security Checkpoint and unlock the bulkhead through an available approach.
7. Resolve or evade the maintenance machine; confirm its hostile marker lifecycle.
8. Enter Observation Room and inspect the broadcast console.
9. Complete the checkpoint passage; confirm the staircase exit unlocks.
10. Enter Descent Chamber and use the staircase.

### Optional branches and recovery
- Visit Supply Alcove and obtain/use the Compact Medical Pouch.
- Visit Workshop and obtain/use the Field Medical Kit; retain insulated wire.
- Visit Hazard Chamber. Inspect the warning, then either disable the cable with wire or cross it and confirm the controlled HP loss. Rest or use a healing item to recover.
- Use the access token to enter Sealed Chamber and obtain/use the Recovery Stim.
- Skip any optional branch and still complete the main route.

### Backtracking and persistence
- From every visited location, use the generated exit actions to return along ordinary connections.
- Return from optional branches to Maintenance, Security or Observation as appropriate.
- Save in a branch room after obtaining an item, reload, and verify location, map exploration, inventory, health, flags, NPC state and objective progress.
- Export/import the same save and repeat the checks.

## Acceptance matrix

| Area | Expected result |
|---|---|
| Physical map | Rooms and corridors are spatially positioned; routes match the connection graph |
| Fog of war | Explored geometry persists; unknown names and occupants remain hidden |
| Navigation | All exits shown together; bidirectional backtracking works |
| Locked routes | Visible with a clear reason; become traversable when requirements are met |
| Story/location separation | Multiple passages can share a location without moving the player |
| NPC | Tavi marker and interaction state persist |
| Hostile | Detection marker is gated by authoritative state |
| Loot | All three healing consumables are obtainable in the floor |
| Injury/recovery | Hazard damage is communicated, avoidable or recoverable; rest and healing work |
| Progression | Main objective gates the staircase; optional branches can be skipped |
| Persistence | Location, map, flags, inventory, health, NPC and objective state survive save/load |
| Responsive UX | Map can be scrolled/zoomed and inspected on desktop and mobile |

## Deferred by design

- Full tactical combat and enemy AI.
- Floor-collapse countdown and collapse resolution (Issue #18).
- Randomized selection/order of authored floors (Issue #19).
- Production floor content and multi-floor campaign transitions.
- Procedural map generation.
