# Dungeon Crawler — Development Roadmap

**Document status:** Active release planning baseline — 0.6.0 exploration test-floor candidate  
**Current main-branch build:** 0.6.0 candidate — merged; owner acceptance pending  
**Next focus:** 0.6.0 compact exploration test floor — implementation candidate; owner acceptance pending  
**Roadmap owner:** Project design / development  
**Canonical planning document:** This file  
**Last reviewed:** 2026-12-10

> This roadmap is a sequencing plan, not automatic implementation approval. A feature enters a build only when its design is agreed, its GitHub issue is explicitly approved, dependencies are understood, and version scope is confirmed.

---

## 1. Why this roadmap exists

GitHub is the central design and development record for Dungeon Crawler.

This roadmap connects four levels of project information:

1. **Design backlog — what we intend to make:** ideas, design briefs, mechanics, floor frameworks, NPCs, narrative and UX.
2. **Version scope — what we have agreed to build next:** a deliberate selection of approved issues.
3. **Implementation — what is being built:** branches and pull requests linked to approved issues.
4. **Release record — what has actually shipped:** tested builds, test plans, release notes and known limitations.

The objective is to establish a reliable, expandable game foundation before investing heavily in multiple floors, maps or large amounts of production content.

## 2. Non-negotiable development principles

- Design decisions are recorded in GitHub issues before implementation.
- An idea is not an approved feature.
- An approved design is not automatically part of the next release.
- Every version has agreed scope, non-goals, entry criteria, exit criteria and a test plan.
- Each version should leave the game in a stable, usable state.
- Systems must be integrated with the existing architecture rather than implemented as isolated demos.
- Core state changes must be authoritative, persistent where required, inspectable and testable.
- Save compatibility and migration must be considered whenever persistent data changes.
- Existing functionality must be regression-tested after changes.
- The existing single test floor remains the integration environment until the single-floor readiness gate is passed.
- Do not build multiple floors or multiple maps simply to create the appearance of content volume. Prove the systems on one floor first.
- A pull request must reference the issue(s) it implements. An issue is closed only after testing and acceptance.
- Version numbers and groupings below remain provisional until the relevant issues are approved and the version scope is agreed.

## 3. Current baseline — 0.5.1

The 0.6.0 exploration candidate has been merged into `main` through [PR #20](https://github.com/Mrmanmatt/Dungeon-Crawler/pull/20). The last owner-accepted baseline remains 0.5.1 until desktop/mobile testing of 0.6.0 is confirmed.

### Existing foundations

- Data-driven character creation: species, background, exactly three personality traits, starting class and separate faction selection.
- Character attributes, skills and abilities composed from character choices.
- One connected introductory test floor: **The First Descent**.
- Branching actions and D20 checks, including critical success, success, partial success, failure and critical failure.
- Shared action/effect processing, world flags, inventory and item use.
- Achievement unlocks, audience rewards, journal entries and recent event history.
- A chapter-completion checkpoint.
- Attribute-derived health, in-game clock, passive recovery, rest and incapacitation recovery.
- Healing consumables with fixed and percentage-based effects.
- Spatial First Descent map with persistent exploration state.
- Local browser saves, manual save, JSON export/import and reset.

### Known limitations from the README

- This is a systems prototype, not balanced final gameplay.
- The current floor is a small test environment, not a fully developed campaign floor.
- Full tactical combat, active enemy entities / live detection simulation, faction progression, sponsors and later class specialisations are not yet implemented.
- The announcer is currently authored and does not call a live AI service.
- Saves are local to one browser/device unless exported/imported.

### Open issues currently relevant to the roadmap

- [Issue #17 — Dungeon rules, floor progression and the Descent](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/17) — overarching dungeon purpose, governing rules, staircases, bosses and collapse; draft for discussion; the 0.6.0 floor uses only the agreed test-floor staircase gate, while collapse timing remains deferred to #18.
- [Issue #3 — Dungeon floor framework and content specification](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/3)
- [Issue #11 — Expandable fog-of-war map](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/11)
- [Issue #14 — Make the dungeon map feel spatial and interactive](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/14) — reopened for acceptance and floor-geography work
- [Issue #15 — Verify healing consumables through an accessible test scenario](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/15)

---

## 4. Proposed version sequence

The version plan deliberately prioritises systems over content. The exact grouping can change after design and dependency reviews.

### 0.5.0 — Survival and navigation foundation

**Purpose:** Make the existing test floor easier to navigate and give health a complete, balanced gameplay loop.

**Candidate issues**
- [#10 — Health, zero-HP defeat and recovery](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/10)
- [#11 — Expandable fog-of-war map](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/11)

**Expected work**
- Agree and implement health balance, zero-HP consequences, passive recovery and healing consumables.
- Implement the expandable map panel for the existing test floor.
- Add player position, white NPC markers and red markers for detected hostile mobs.
- Implement fog-of-war and persistent exploration state.
- Ensure save/export/import compatibility.
- Regression-test existing story, actions, inventory, achievements, journal and event history.

**Explicitly out of scope**
- Multiple floors or maps.
- Procedural map generation.
- Full tactical combat or pathfinding.
- Large-scale new floor content.

**Exit gate**
- Health and defeat/recovery behaviour is documented, balanced against representative sequences and tested.
- Map exploration and markers use authoritative game state and persist correctly.
- Existing saves remain compatible or have a tested migration.
- Mobile and desktop UX is verified.
- Existing 0.4.2 functionality passes regression testing.

**Status:** Implemented in 0.5.0; PR #13 merged. Owner acceptance testing passed for the tested health/recovery, map exploration, save and core gameplay checks. Healing consumables were not exercised because the test floor does not currently provide them. NPC/hostile map marker testing was not passed: only the player marker appeared. #10 is accepted with the consumable-test caveat; #11 remains open for marker verification/fix.

**Release records:** [0.5.0 release notes](release-notes/RELEASE-NOTES-0.5.0.md) · [0.5.0 test plan](test-plans/TEST-PLAN-0.5.0.md)

### 0.5.1 — Initial map refinement (merged; not yet accepted as a complete exploration system)

**Purpose:** Improve the first spatial presentation pass and add basic inspection of explored locations.

**Implemented:** PR #16 has been merged. It adds a coordinate-positioned connected-room presentation and explored-location previews while preserving save schema 1.

**Acceptance status:** The owner has since confirmed that the map still does not provide the intended experience. The current presentation remains too close to a sequence of room cards, does not yet represent a fully authored physical floor plan, and does not provide a reliable, complete set of room exits and backtracking choices. The merge is not acceptance. Issues #11 and #14 remain/reopen as outstanding work.

**Release records:** [0.5.1 release notes](release-notes/RELEASE-NOTES-0.5.1.md) · [0.5.1 test plan](test-plans/TEST-PLAN-0.5.1.md)

### 0.6.0 — Compact reusable exploration test floor (candidate)

**Purpose:** Establish the physical floor, navigation and room-interaction foundations together, then prove them through one deliberately authored test floor. This takes precedence over the combat phase and production floor content.

**Implementation candidate**
- Authored 12-location physical plan with room/corridor geometry, main route, optional branches, a dead end, a reconnection loop, a locked optional chamber and a staircase.
- One authoritative connection graph drives both map route geometry and movement actions. Ordinary connections are bidirectional; locked routes remain visible with reasons.
- Room actions and exits are presented together. Physical location and story passage are separate; the Observation Room contains two passages without moving the player.
- Full floor outline with fog-of-war, explored geometry, map inspection, zoom/scroll and discovery-gated player, NPC, hostile, loot, hazard, point-of-interest and staircase markers.
- Repeatable fixtures for Tavi, hostile detection, all three existing healing consumables, controlled hazard damage, safe wire bypass, objective gating and staircase completion.
- Schema-1 save compatibility through a physical-location default for legacy saves.

**Non-goals:** Full tactical combat, floor-collapse countdown, randomized authored-floor selection, procedural generation, production-scale floor content and multi-floor transitions. Collapse timing remains governed by #18; authored floor selection remains governed by #19.

**Release records:** [0.6.0 candidate release notes](release-notes/RELEASE-NOTES-0.6.0.md) · [0.6.0 test plan](test-plans/TEST-PLAN-0.6.0.md) · [0.6.0 floor blueprint](floor-blueprints/FLOOR-01-TEST-FLOOR-0.6.0.md)

**Acceptance gate:** Owner-led desktop and mobile testing must confirm map geometry, fog, all exits, backtracking, locked-route reasons, markers, NPC state, healing, injury/recovery, staircase progression and save/load/export/import. Keep #3, #11, #14 and #15 open until confirmed.

**Status:** Candidate implementation on `feature/0.6.0-exploration-test-floor`; not merged or accepted.
 
### Later phase — Combat and encounter foundation (proposed 0.7.0 or later)

**Entry gate:** Do not begin this phase until the floor framework and exploration test floor have passed the acceptance gate above. Minimal authored encounter fixtures may be used earlier only to validate map markers; this is not approval to implement full combat.

**Purpose:** Establish a reliable, testable encounter and combat engine before adding combat-heavy content.

**Design briefs to create**
- Combat rules and encounter resolution.
- Turn/action economy and initiative model, if required.
- Damage, defence, armour, status effects and resistances.
- Enemy data model, behaviours and encounter composition.
- Combat log, player feedback and AI narration boundaries.

**Expected work**
- Define one authoritative combat resolution path.
- Connect character attributes, skills, abilities, equipment and health.
- Define enemy state and encounter lifecycle.
- Support victory, defeat, escape, interruption and encounter completion.
- Ensure damage, healing, effects, rewards and event history are applied exactly once.
- Add deterministic or reproducible test scenarios where practical.

**Exit gate**
- Combat outcomes are explainable and testable.
- Encounter state cannot become desynchronised from character state.
- No duplicate damage, rewards or turn processing.
- Multiple viable character approaches can be tested.
- Combat integrates with the existing single floor without breaking story actions.

**Status:** Planned; briefs not yet created or approved.

### 0.8.0 — Character progression, skills and equipment foundation

**Purpose:** Make character builds develop meaningfully and ensure progression systems work together.

**Design briefs to create or formalise**
- Attributes and derived statistics.
- XP, levels and progression pacing.
- Skills, abilities, spells and resource costs.
- Equipment, inventory, item slots and loot.
- Item rarity, rewards, consumables and vendors.
- Class progression, subclasses and hidden class discovery rules.

**Existing foundation**
- Character creation is already implemented in prototype form. This phase should extend and harden it, not casually replace agreed character identity decisions.
- Preserve the established choices: player-selected starting class, three personality traits and factions as a separate system.

**Expected work**
- Define how attributes affect checks, combat and exploration.
- Define progression and level-up rules.
- Integrate skills and abilities into action and combat resolution.
- Complete equipment and inventory behaviour.
- Make item use, effects, consumption and persistence reliable.
- Ensure loot and rewards are data-driven and granted exactly once.

**Exit gate**
- Character build choices have clear, tested mechanical effects.
- Progression cannot grant duplicate or invalid rewards.
- Inventory, equipment and consumables remain consistent across save/load.
- Skills and items work through the same authoritative action/effect architecture.
- Balance is tested across representative builds.

**Status:** Planned; briefs required.

### 0.9.0 — World interaction, NPCs, quests and narrative foundation

**Purpose:** Make the single-floor experience feel reactive and coherent without multiplying the number of floors.

**Design briefs to create**
- NPC entity, dialogue and relationship model.
- Faction identity, reputation and interaction rules.
- Quest and objective lifecycle.
- Branching narrative and consequence tracking.
- World-state and event persistence.
- Achievement and announcer behaviour integration.
- AI-generated content boundaries and authored fallbacks.

**Expected work**
- Establish reusable NPC and faction records.
- Define quest/objective states, prerequisites, outcomes and failure handling.
- Ensure choices produce explicit, inspectable consequences.
- Persist important decisions and relationships.
- Ensure achievements and recent events reflect actual state changes.
- Keep AI presentation separate from authoritative game rules and outcomes.

**Exit gate**
- NPCs, quests and story branches respond consistently to player state.
- Choices and consequences persist correctly.
- Required progression cannot softlock due to optional content.
- The announcer and narrative presentation cannot invent actions, rewards or state changes.
- Regression tests cover branching and persistence.

**Status:** Planned; briefs required.

### 0.10.0 — Single-floor vertical slice and systems integration

**Purpose:** Bring the foundations together into one complete, coherent and thoroughly tested floor.

**Design dependency**
- [#3 — Dungeon floor framework and content specification](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/3) must be developed and approved before the floor framework is implemented.

**Expected work**
- Complete the reusable floor/location/objective/encounter data model.
- Validate map locations against floor geography and story progression.
- Complete one representative floor using the agreed systems.
- Add content validation for missing references, unreachable objectives and invalid transitions.
- Improve usability, feedback, responsive layout and accessibility.
- Add automated and manual end-to-end test coverage.
- Review save schema, migration, export/import and recovery.
- Resolve high-priority bugs and document known limitations.

**Explicitly out of scope**
- A campaign containing multiple fully authored floors.
- A multi-floor map atlas.
- Large-scale procedural content.
- Content volume as a substitute for tested systems.

**Exit gate**
- One floor can be played from beginning to completion using the integrated systems.
- No known progression blockers or data-integrity failures remain.
- Core systems have documented acceptance tests.
- Save/load and import/export work across the full floor.
- The floor is viable for different character builds and approaches.
- Performance and mobile UX are acceptable.
- The release candidate passes the full regression suite.

**Status:** Planned; depends on earlier systems and the approved floor framework.

### 1.0.0 — First stable foundation release

**Purpose:** Declare the first properly developed and supportable release, not simply the next numbered prototype.

**Release requirements**
- The single-floor vertical slice is complete and accepted.
- Core character, progression, inventory, combat, health, map, NPC, quest and narrative systems are integrated.
- Critical bugs are resolved.
- Test plans and release notes are complete.
- Save compatibility and recovery behaviour are documented.
- The deployed build matches the tested source commit.
- The README accurately describes implemented features and known limitations.

**Important:** 1.0.0 does not require multiple floors. A stable, polished, complete single-floor experience is a better foundation than several incomplete floors.

**Status:** Planned; release gate, not a date commitment.

### 1.1.0 and later — Multi-floor and multi-map expansion

**Purpose:** Expand the campaign only after the foundation has proven reliable.

**Entry gate — all must be true**
- 1.0.0 single-floor release criteria have been met.
- Floor definitions are data-driven and validated.
- Floor transitions and persistent campaign state are reliable.
- Maps are keyed by stable floor/map IDs and preserve exploration independently.
- NPCs, factions, quests, encounters and rewards can be referenced across floors without duplicated or conflicting state.
- Cross-floor consequences and save migration are tested.
- The team has an approved campaign structure and a deliberate content plan.

**Potential future work**
- Additional floor briefs and authored floor content.
- Multi-floor navigation or map atlas.
- Cross-floor NPCs, factions and narrative arcs.
- More varied floor formats and special rules.
- Expanded campaign progression and long-term replayability.

**Status:** Explicitly deferred until the single-floor foundation gate passes.



## 5. Design briefs register

This register tracks the briefs needed to support the roadmap. A brief should have a dedicated GitHub issue with decisions, acceptance criteria and dependencies.

| Design area | GitHub record | Status |
|---|---|---|
| Character creation | Character system already implemented; formal issue/reference to be linked or created | Existing foundation; document/verify |
| Health, defeat and recovery | [#10](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/10) | Closed — tested scope accepted; consumable verification tracked separately in #15 |
| Map and exploration | [#11](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/11), [#14](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/14) | Open — implementation and acceptance outstanding |
| Healing consumable verification | [#15](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/15) | 0.6.0 candidate includes acquisition fixtures; owner browser verification pending |
| Floor-collapse countdown and resolution | [#18](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/18) | Open — design decisions required; explicitly deferred from 0.6.0 |
| Authored floor library and campaign sequence | [#19](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/19) | Open — campaign selection design required; explicitly deferred from 0.6.0 |
| Dungeon rules, floor progression and the Descent | [#17](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/17) | Draft for discussion — full dungeon rules remain open; collapse timing tracked separately in #18 |
| Floor framework and exploration test floor | [#3](https://github.com/Mrmanmatt/Dungeon-Crawler/issues/3) | 0.6.0 candidate implementation; owner acceptance pending |
| Combat and encounters | To create | Brief required |
| Attributes and progression | To create | Brief required |
| Skills, abilities and spells | To create | Brief required |
| Equipment, inventory and loot | To create | Brief required |
| NPCs and relationships | To create | Brief required |
| Factions and reputation | To create / integrate with NPC brief | Brief required |
| Quests and objectives | To create | Brief required |
| Branching narrative and world state | To create | Brief required |
| AI, announcer and achievement integration | Existing design context to formalise in GitHub | Brief/reference required |
| Save schema and migration strategy | To create or formalise | Technical design required |
| Content validation and test strategy | To create or formalise | Technical design required |

The register must be updated whenever a brief is created, approved, superseded or split into implementation issues.

## 6. Version workflow

### Before a version starts

1. Review the open backlog and current roadmap.
2. Identify dependencies and missing design briefs.
3. Resolve open design questions.
4. Mark selected issues as approved only after explicit agreement.
5. Agree version scope, exclusions and success criteria.
6. Create or update the GitHub milestone.
7. Assign approved issues to that milestone.
8. Create the version test plan.
9. Confirm the previous release is stable enough to build upon.

### During implementation

1. Work from approved issues only.
2. Use a branch for each coherent feature or bug fix.
3. Reference issue numbers in commits and pull requests.
4. Keep changes focused; do not smuggle unrelated ideas into the version.
5. Update tests and documentation alongside implementation.
6. Record discoveries as new issues rather than silently expanding scope.

### Before release

1. Complete issue acceptance criteria.
2. Run targeted tests and the full regression suite.
3. Test persistence, save/load and migration where applicable.
4. Verify desktop and mobile behaviour.
5. Record known issues and limitations.
6. Update README, test plan and release notes.
7. Verify the deployed build matches the tested commit.
8. Close issues only after acceptance.

## 7. Definition of a completed system

A system is not complete merely because its interface exists or its happy path works.

A system must have:
- An agreed design and documented rules.
- A defined authoritative state model.
- Valid data structures and reference validation.
- Integration with dependent systems.
- Clear player feedback and error handling.
- Persistence behaviour where required.
- Tests for normal, edge, failure and recovery cases.
- Regression tests for connected systems.
- Documentation describing what is implemented and what remains limited.

## 8. Single-floor readiness checklist

This checklist must be completed before planning multiple floors or maps.

- [ ] Character creation and character state are stable.
- [ ] Attributes and progression are defined and tested.
- [ ] Skills and abilities are defined and tested.
- [ ] Inventory, equipment and consumables are stable.
- [ ] Health, defeat and recovery are balanced and tested.
- [ ] Combat and encounter resolution are reliable.
- [ ] NPCs and factions have reusable state and interaction rules.
- [ ] Quests and objectives have reliable lifecycle handling.
- [ ] Narrative branches and consequences persist correctly.
- [ ] The map and fog-of-war use authoritative location/exploration state.
- [ ] One floor can be completed without blockers or softlocks.
- [ ] Save/load/export/import are tested end to end.
- [ ] Automated and manual regression plans exist.
- [ ] The UI is usable on desktop and mobile.
- [ ] The 1.0.0 release candidate passes acceptance.

Only when these gates are met should multi-floor and multi-map work be proposed for a version.

## 9. Roadmap maintenance

- Update this file whenever a version is approved, re-scoped, released or deferred.
- Link every roadmap item to its GitHub issue.
- Do not mark a proposed item as committed scope until its issue is approved and assigned to a version.
- Add newly identified design briefs to the register.
- Record superseded issues and their replacements.
- Keep release history and test evidence in the repository.
- Review the roadmap at the start and end of each version.

---

## 10. Change log

| Date | Change |
|---|---|
| 2026-12-09 | Initial roadmap created from the 0.4.2 baseline. Proposed 0.5.0–1.0.0 foundation sequence and deferred multi-floor expansion gate. |
| 2026-12-10 | Added Issue #17 as the overarching dungeon rules and progression brief, and recorded it as a design dependency before finalising the floor framework in #3. The brief remains under discussion and is not implementation approval. |


| 2026-12-10 | Started the 0.6.0 compact exploration test-floor candidate. Added authored floor geometry, shared bidirectional navigation, separate physical-location/story-passage state, discovery-gated map markers, repeatable healing and hazard fixtures, and owner acceptance gates. Full combat, collapse timing and randomized floor selection remain deferred. |


| 2026-12-10 | PR #20 merged the 0.6.0 compact exploration test-floor candidate into main. Owner desktop/mobile acceptance remains pending; issues #3, #11, #14 and #15 remain open. |
