# Battle Engine v1 — Antigravity Implementation Brief

**Status:** Ready for implementation handoff; design contract only until Antigravity starts work.  
**Product Owner:** User. **Implementation lead:** Antigravity. **Rules / QA:** ChatGPT.  
**Target branch:** `design/combat-rules-v1.1-review` (confirm current checkout before editing).  
**Primary specs:** [Combat Rules v1.1](combat-rules-v1.md), [Card Effect Data Contract v1.1](card-effect-data-contract-v1.md), [Enemy Test Fixtures & Battle QA v1](enemy-test-fixtures-v1.md), [Battle Engine QA Test Oracle v1](battle-engine-qa-test-oracle-v1.md), [Power Trigger Registry v1](power-trigger-registry-v1.md), [Combat Resolution Clarifications v1](combat-resolution-clarifications-v1.md), [70-card TypeScript catalogue](card-catalogue-70-effects-v1.ts).

## 1. Mission

Implement the first deterministic single-player PvE Battle Engine: one player hero versus one enemy, action cards, visible deterministic enemy intents, typed effects, status timing, bounded Power triggers, and automated tests.

This is an engine milestone, not a full game release. The existing menu and Collection UI are not part of this task.

**Non-negotiable approved direction**
- Direct hero-versus-one-enemy combat.
- Cards are actions: Attack, Skill, Spell, Power. No summon cards or creature board.
- Base Energy 3 each player turn; bonus Energy cap +4 using one shared grant function.
- Player card-commit cap 30 per turn, including 0-cost, Powers, auto-plays, and Freeze-cancelled committed Attacks.
- Block resets at its owner's next turn start.
- Freeze cancels the next Attack only; a committed player Attack still pays Energy, counts toward cap, and is discarded.
- Stun skips the next action turn, but boundary effects still resolve.
- Attack / Skill / Spell discard after resolution; Power remains active and cannot be activated twice by ID in one battle.
- Typed effect data is authoritative. Never parse effectText or infer combat mechanics from legacy hp/attack/def fields.
- No multiplayer, backend, persistence, recruitment UI, adventure loop, or visual redesign.

## 2. Repository facts observed during brief preparation

On target branch `design/combat-rules-v1.1-review`:
- `src/engine/cardRules.ts` contains Collection/deck helper logic only; no battle state or turn engine was present in the inspected directory.
- `src/types/card.ts` defines the legacy CardDefinition with `hp`, `attack`, `def`, optional `block`, and prose fields; it does not yet contain typed combat effects.
- `package.json` scripts are `dev`, `build`, `lint`, and `preview`; no test script or test runner was present.
- TypeScript app config includes `src` only. Tests outside src may need a dedicated test tsconfig or a deliberate runner configuration.
- React 19, TypeScript 6, Vite 8.

These are snapshot observations, not a substitute for checking the actual current checkout. Reconfirm before implementation; do not assume no other changes have landed since this brief.

## 3. Mandatory preflight — report before editing

Before writing code, Antigravity must inspect the current checkout and report:

1. Current branch and HEAD commit.
2. Current `package.json`, lockfile, scripts, Node version, and available test tooling.
3. Full current `src/engine`, `src/types`, and relevant `src/data` file list.
4. Whether any combat engine, card-effect types, validator, test files, or enemy data have appeared since this brief was prepared.
5. Exact proposed file list, grouped into new / modified files.
6. Test runner choice and why. Prefer the smallest reliable setup compatible with the existing Node/TypeScript/Vite stack; do not add a large framework without justification.
7. Any contradiction between source code and the approved design documents.

**Do not start a broad refactor.** If source has materially changed, stop and update the proposed file list before editing.

## 4. Implementation checkpoints

### Checkpoint A — Typed domain model and validation

Create isolated combat types and validators before building the battle loop.

Expected modules (adapt names only if the preflight finds a better existing structure):
- `src/types/combat.ts` — combatant, battle state, piles, status state, turn state, enemy intent, battle result.
- `src/types/cardEffects.ts` — typed CardEffect, targets, StatusId, DamageType, PowerTrigger, PowerEvent, TriggerLimit.
- `src/engine/combat/validateCombatData.ts` — runtime validation for card effects, enemy definitions, intents, and trigger bounds.

Requirements:
- Keep legacy `CardDefinition` fields intact during migration. Do not remove or repurpose hp / attack / def / block.
- Add typed effects through a safe compatible extension or a new combat-card definition; do not break the Collection UI.
- Reject unknown effect kinds, status IDs, invalid targets, missing required values, invalid costs, invalid hit counts, invalid durations, duplicate IDs, invalid trigger limits, and unsupported enemy effects.
- Enforce the limits in Card Effect Data Contract §4.
- Validate the starter/test deck separately from the full 70-card catalogue; first playable deck cards must cost 3 or less.
- Do not silently coerce malformed data or treat missing effect arrays as empty effects.
- Keep display copy separate from executable effect payloads.

**Exit gate:** type-check passes; validator tests cover valid and invalid samples; no UI regression.

### Checkpoint B — Pure deterministic battle engine

Build a UI-independent engine. Prefer pure state transitions or a reducer-style core so scenarios can be replayed in tests.

Required capabilities:
1. Battle initialization, opening hand 5, fixed/injected shuffle RNG, player/enemy combatant initialization.
2. Player turn start/reset, Energy reset, +4 bonus cap, draw rules, hand limit 10.
3. Legal card commit checks: Energy, target, active Power duplicate, battle state, 30-card cap.
4. Card effect executor for every effect kind in the approved contract.
5. Player end turn and enemy turn, with deterministic visible intent progression.
6. Enemy intent execution through the same validated effect executor, with actor-relative targeting.
7. Damage pipeline, hit-by-hit multi-hit handling, Shield/Block/HP, true damage, Weak/Vulnerable rounding.
8. Status application, stack caps, duration handling, Regeneration, Burn, Poison, Freeze, Stun, Silence, Strength.
9. Draw/discard/exhaust pile behavior and reshuffle behavior.
10. Win/loss handling and bounded on-defeat trigger window.

Use the exact ordering in Combat Rules v1.1. Do not make the UI responsible for game rules. No animation timing or React state should affect the simulation.

### Checkpoint C — Power event queue

Implement Power handling as a separate, testable subsystem or clearly isolated engine module.

Requirements:
- Activation order and trigger declaration order are deterministic.
- Entry effects resolve before a new Power is registered.
- The newly played Power cannot trigger itself on its own activation event.
- Same Power ID cannot be activated twice in a battle.
- Trigger limit is consumed before effects resolve/enqueue follow-up events.
- FIFO event queue.
- Hard maximum 20 trigger-effect resolutions per root action/event; stop remaining trigger work and emit a debug warning at the cap.
- Silence suppresses passive triggers while active.
- Event ownership is explicit. Never let an enemy event accidentally activate the player's Power.
- `after_damage_dealt` only fires when the owner actually removes HP from the enemy; Shield/Block fully absorbing a hit does not qualify.
- HP costs (`lose_hp`) are not damage events.

**Open rule questions — do not invent answers:** The design docs do not fully settle whether Burn/Poison status ticks can enqueue `after_damage_dealt` or other Power events, and how such events should be attributed. Also confirm whether Freeze is consumed exactly at Attack commitment or at the cancellation point (current rule says it is consumed only when it cancels an Attack). If this choice affects architecture, pause that narrow behavior and request Product Owner clarification; implement unrelated engine modules meanwhile. Stun is currently specified as a one-shot flag/stack (max 1), consumed after the skipped action turn; follow this unless source conflicts, in which case report it.

### Checkpoint D — Deterministic enemy fixtures and QA

Implement test-only fixtures from [Enemy Test Fixtures & Battle QA v1](enemy-test-fixtures-v1.md):
- `qa-training-dummy`
- `qa-aggressor`
- `qa-controller`
- `qa-bulwark`
- `qa-multi-hit-boss`

All fixture stats and damage values are test-only. Keep them out of production enemy balance/catalogue unless separately approved. They are five single enemy combatants, not summons or units on a board.

Automate QA-001 through QA-044. If any scenario cannot be automated in this milestone, document the reason and provide a repeatable manual procedure; do not silently omit it.

### Checkpoint E — Build and regression gate

Run:
- the chosen test command (all new tests),
- `npm run build`,
- `npm run lint`.

Fix failures introduced by this task. Do not hide failures by weakening TypeScript or ESLint configuration. Do not claim a check passed unless it actually ran and passed.

## 5. Required test coverage

At minimum, automated tests must cover:
- Opening hand and first/subsequent player draw timing.
- Energy base reset, bonus +4 cap, partial grants, spend-not-reopen behavior.
- Block reset timing for both sides.
- Freeze Attack cancellation and non-Attack behavior.
- Stun skips action but not turn-boundary processing.
- 30 committed plays including Freeze-cancelled and 0-cost cards.
- All supported effect kinds and target validation.
- Damage order and rounding; Shield then Block then HP; true damage bypass.
- Multi-hit applies defense independently per hit.
- Burn/Poison bypass defense and tick at end of affected turn.
- Regeneration and healing cap.
- Status caps and timed duration decrement.
- Draw reshuffle, empty piles, and hand limit 10.
- Enemy deterministic intent advancement, including cancelled/skipped intents.
- Power entry order, activation order, duplicate prevention, limits, Silence, FIFO, recursion cap, event attribution.
- HP costs respect minRemaining and never emit damage events.
- Defeat halts ordinary resolution; only bounded on-defeat window continues.
- Invalid card/enemy payloads fail validation.

Use the scenario IDs from the QA fixture document in test names or metadata so failures are traceable.

## 6. Proposed file boundary

This is a proposed boundary, not permission to overwrite files blindly. Antigravity must reconcile it during preflight.

**Expected new files**
- `src/types/cardEffects.ts`
- `src/types/combat.ts`
- `src/engine/combat/validateCombatData.ts`
- `src/engine/combat/energy.ts`
- `src/engine/combat/damage.ts`
- `src/engine/combat/statuses.ts`
- `src/engine/combat/powerQueue.ts`
- `src/engine/combat/battleEngine.ts`
- `src/data/qaEnemyFixtures.ts` (test-only fixtures; alternatively place fixtures under tests if importing app data is unnecessary)
- `tests/combat/*.test.ts` or the equivalent structure required by the chosen runner
- Test runner config / dedicated test tsconfig only if needed.

**Potentially modified files — require justification**
- `package.json` and lockfile only to add the minimal test tooling and test script.
- `src/types/card.ts` only for backward-compatible optional typed-effect integration, if required.
- `tsconfig*.json` only for test compilation/configuration.
- `README.md` only to add implementation status and test commands after verified completion.

**Forbidden in this task**
- `src/App.tsx`, UI screens, CSS, artwork, visual design.
- Existing Collection behavior or legacy card-stat presentation.
- Recruitment, Gacha, Adventure, deck-builder UI, account progression.
- Multiplayer, backend, authentication, persistence, networking.
- The 70-card TypeScript catalogue and its balance values.
- Production enemy roster or production enemy balance.
- Any unrelated cleanup or refactor.

If an unlisted file must change, stop and explain why before editing it.

## 7. Data and architecture safeguards

- Treat `docs/card-catalogue-70-effects-v1.ts` as the authoritative design source for exact 70-card typed effects, but do not import it into runtime automatically or change it during this task.
- Implement only the card/effect subset required for the first deterministic battle and the approved contract. Avoid forcing all 70 cards into the first playable milestone.
- Never use legacy `hp`, `attack`, `def`, `block`, `effectText`, or lore copy as executable combat data.
- No production RNG should be hidden inside card resolution. Inject RNG for shuffle/random targets.
- No wall-clock timers, React effects, animation callbacks, or browser APIs in the rules engine.
- Keep combat state independent of permanent collection ownership and Adventure run persistence.
- Keep enemy fixture values clearly marked QA-only in names, comments, and exports.

## 8. Mandatory resolution clarifications

Before implementing combat timing, Power events, or defeat handling, follow [Combat Resolution Clarifications v1](combat-resolution-clarifications-v1.md) as the normative precision addendum. It records the Product Owner-approved decisions for Burn/Poison event attribution, Stun consumption, Freeze cancellation timing, event ownership, FIFO trigger processing, and player-defeat precedence. These rules are not open for implementer reinterpretation. If the clarification conflicts with an older sentence in another design document, follow the clarification for the specific behavior it resolves and report the discrepancy; do not silently rewrite unrelated rules.

## 9. Commit and reporting protocol

Use a Git checkpoint before each meaningful implementation checkpoint. Do not squash all work into one opaque change.

Recommended sequence:
1. `feat(combat): add typed combat model and validators`
2. `feat(combat): implement deterministic battle state transitions`
3. `feat(combat): add bounded power event queue`
4. `test(combat): add enemy fixtures and deterministic QA suite`

Antigravity must report after each checkpoint:
- Commit SHA.
- Exact files changed.
- Tests added and results.
- Build/lint results when run.
- Known limitations and unresolved rule questions.
- Confirmation that forbidden files/features were not changed.

At final handoff include a concise table mapping QA-001–QA-044 to automated test names or documented manual procedures.

## 10. QA test oracle requirement

Use [Battle Engine QA Test Oracle v1](battle-engine-qa-test-oracle-v1.md) as the expected-results source when implementing automated tests. Use [Power Trigger Registry v1](power-trigger-registry-v1.md) to verify all 16 catalogue Powers and their event/limit interactions. Every QA test name must include its scenario ID. Cover QA-001–QA-044, numeric damage vectors D-001–D-008, and PWR-001–PWR-016 (with PWR-015 blocked until cleanse semantics are approved); assert intermediate invariants, final state, event counts, intent advancement, and actionable validation errors. If source behavior appears to conflict with the oracle, stop and report the exact mismatch instead of changing expected values or silently weakening a test.

## 12. Recovery handoff after implementation-agent interruption

The previous Antigravity preflight reported a local checkout on `main` at `3a41282`, behind `origin/main`, while the design specification lives on `origin/design/combat-rules-v1.1-review`. The preflight reported a clean worktree and no source edits. Do not resume from that stale local `main` checkout.

Latest documented design handoff checkpoint at the time this section was added: `5028e5e7a038fd32b16c2c10c4598bf1e1f5cff8` on `design/combat-rules-v1.1-review`. This checkpoint contains the 70-card structural validation report and starter-deck cross-check, in addition to the approved combat clarifications and QA oracle. Before any implementation:
1. Inspect local `git status`; preserve or report any unexpected local changes.
2. Fetch origin and verify the target branch exists.
3. Check out `design/combat-rules-v1.1-review` and fast-forward to the current remote head. Do not reset, force-push, or implement on `main`.
4. Confirm the checked-out HEAD contains this brief, `combat-resolution-clarifications-v1.md`, `battle-engine-qa-test-oracle-v1.md`, and `card-catalogue-validation-report-v1.md`.
5. Repeat the original preflight against the current checkout; repository state may have changed since the previous report.
6. Only then begin Checkpoint A. Do not assume any Battle Engine source or tests have been implemented.

If the named checkpoint is no longer the branch head, the current remote branch head takes precedence. The SHA above is a recovery landmark, not permission to overwrite newer commits.

## 11. Definition of Done

This task is complete only when:
- The pure engine can initialize and run a deterministic one-enemy battle without React/UI dependencies.
- Typed effects and enemy intents are validated before battle execution.
- Core turn, Energy, damage, status, deck, intent, Power, and defeat rules match the approved docs.
- QA-001 through QA-044 are covered and repeatable.
- Test command, build, and lint all pass.
- Collection UI and all forbidden areas remain untouched.
- Antigravity provides commit SHAs, file list, test evidence, and known limitations.

**Do not describe the game as playable or production-ready merely because the engine modules compile.** A playable battle UI and subsequent end-to-end playtest are separate milestones.
