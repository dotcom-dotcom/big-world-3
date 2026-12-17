# Enemy Test Fixtures & Battle QA v1

**Status:** Deterministic QA design only. All enemy stats and damage values below are test-only provisional values, not production balance.
**Depends on:** Combat Rules v1.1 and Card Effect Data Contract v1.1.
**Scope:** One player hero versus one enemy. No summons, creature board, multiple-enemy targeting, or multiplayer.

## 1. Fixture contract

- Stable IDs are test identifiers; do not reuse these values as production enemy balance.
- Intent sequences are deterministic scripts, not production AI.
- Intent index advances after every consumed intent, including Freeze-cancelled or Stun-skipped intents.
- Enemy intents target the player hero. Typed effects are authoritative; intent labels are presentation only.
- Start each test with a fresh battle state. Use a fixed deck order and injected deterministic RNG where needed.

## 2. Enemy fixtures

### E-001 — Training Dummy
- **ID:** qa-training-dummy
- **Test-only stats:** 40 Max HP; starts at 40 HP; 0 Block; no statuses.
- **Intent loop:**
  1. tap — 4 Attack damage, one hit.
  2. tap — 4 Attack damage, one hit.
  3. heavy_tap — 7 Attack damage, one hit.
- **Purpose:** Baseline turn order, Block reset, damage pipeline, and intent advancement.

### E-002 — Aggressor
- **ID:** qa-aggressor
- **Test-only stats:** 55 Max HP; starts at 55 HP; 0 Block; no statuses.
- **Intent loop:**
  1. quick_combo — 3 Attack damage × 3 hits.
  2. windup — no effect; consumes one intent turn.
  3. crushing_blow — 11 Attack damage, one hit.
- **Purpose:** Multi-hit damage, Block/Shield consumption per hit, Strength, Weak, and Vulnerable.

### E-003 — Controller
- **ID:** qa-controller
- **Test-only stats:** 48 Max HP; starts at 48 HP; 0 Block; no statuses.
- **Intent loop:**
  1. frost_mark — apply 1 Freeze to player.
  2. dazing_pulse — apply 1 Stun to player.
  3. dragging_mist — apply 1 Weak to player for 1 affected turn.
  4. staff_strike — 5 Attack damage, one hit.
- **Purpose:** Freeze, Stun, Weak duration, and turn-boundary processing.

### E-004 — Bulwark
- **ID:** qa-bulwark
- **Test-only stats:** 70 Max HP; starts at 70 HP; 0 Block; no statuses.
- **Intent loop:**
  1. brace — gain 9 Block on self.
  2. shielding_stance — gain 1 Shield on self.
  3. measured_strike — 6 Attack damage, one hit.
  4. brace — gain 9 Block on self.
- **Purpose:** Enemy defensive state, Shield caps, and Burn/Poison/true-damage interactions.

### E-005 — Multi-hit Test Boss
- **ID:** qa-multi-hit-boss
- **Test-only stats:** 100 Max HP; starts at 100 HP; 0 Block; no statuses.
- **Intent loop:**
  1. rending_sequence — 4 Attack damage × 4 hits.
  2. hexing_roar — apply 1 Weak and 1 Vulnerable to player, each for 1 affected turn.
  3. iron_hide — gain 1 Shield, then gain 8 Block on self.
  4. execution_swing — 13 Attack damage, one hit.
- **Purpose:** Stress-test multi-hit resolution, status caps, trigger bounds, and lethal resolution. This remains one enemy combatant, not a multi-unit boss encounter.

All intent effects must be represented as typed EnemyIntent data and validated before battle. Attack intents use Attack damage; defensive/status intents use only supported enemy-compatible effects. No hidden phase changes, thresholds, or scripted healing.

## 3. Shared test setup

Unless overridden by a scenario:
- Player: 50 / 50 HP, 0 Block, 0 Strength, no statuses.
- Deck: fixed, ordered test deck with at least 12 valid cards.
- Opening hand: exactly 5 cards.
- Player Energy: 3; bonus granted: 0.
- Enemy: freshly initialized from one fixture.
- No nondeterministic shuffle; inject a seeded test RNG if the engine requires one.

## 4. Battle Engine QA scenarios

| ID | Setup / action | Expected result |
| --- | --- | --- |
| QA-001 | Start battle with a valid 12-card deck. | Configured player HP, 3 Energy, zero bonus, zero Block, opening hand of 5. |
| QA-002 | Begin first player turn. | No sixth card is drawn; opening hand is already 5. |
| QA-003 | Begin a later player turn. | Reset player Block, Energy to 3, bonus counter and play counter; resolve start effects; draw 1 unless Stunned. |
| QA-004 | Request +3 Energy, spend 2, then request +3 more. | Only 1 additional Energy is granted; total bonus granted remains capped at 4. |
| QA-005 | Request +5 Energy in one effect. | Grant no more than the remaining +4 bonus allowance. |
| QA-006 | Player gains Block, enemy acts, next player turn begins. | Block protects through enemy action and resets only at player's next turn start. |
| QA-007 | Enemy gains Block, player acts, next enemy turn begins. | Enemy Block protects through player action and resets only at enemy's next turn start. |
| QA-008 | Player has Freeze and commits an Attack. | Energy spent; play count increments; card effects and after_card_played do not resolve; card is discarded; Freeze is consumed. |
| QA-009 | Player has Freeze and commits a Skill or Spell. | Card resolves normally; Freeze is not consumed. |
| QA-010 | Player has 29 committed plays and commits a Freeze-cancelled card. | Count becomes 30; further commits are rejected. |
| QA-011 | Player is Stunned at their action turn. | Skip draw and card play; start/end boundary processing still resolves in documented order. |
| QA-012 | Enemy is Stunned before intent action. | Skip action; consume and advance intent; resolve end effects and status decrement. |
| QA-013 | Combatant has Burn/Poison plus Block and Shield. | Status ticks bypass Block and Shield at that combatant's end of turn. |
| QA-014 | Resolve 3-hit Attack against Shield 1 and Block 5. | Each hit independently consumes Shield/Block before HP; no pooled damage packet. |
| QA-015 | Play Power with entry effect and after_card_played trigger. | Entry effect first; only previously active Powers receive event; new Power registers after event and cannot self-trigger. |
| QA-016 | Power effect creates an event that it listens for. | Consume trigger limit before effects; FIFO queue and 20-resolution root cap prevent infinite recursion. |
| QA-017 | Two Powers listen to same event. | Eligible triggers resolve deterministically in activation order. |
| QA-018 | Play lose_hp effect with minRemaining 1. | Bypasses Shield/Block, is not damage, cannot reduce HP below 1, emits no damage event. |
| QA-019 | Draw beyond hand size 10. | Hand remains at 10; excess cards are discarded immediately in deterministic order. |
| QA-020 | Draw pile empties while discard is non-empty. | Reshuffle discard with injected deterministic RNG, then continue drawing. |
| QA-021 | Draw and discard piles are both empty. | Draw nothing; no fatigue damage or invented penalty. |
| QA-022 | Enemy intent is Freeze-cancelled or Stun-skipped. | Consume and advance exactly once; next visible intent is next sequence entry. |
| QA-023 | Lethal damage defeats enemy with after_enemy_defeated Powers active. | Stop ordinary actions; resolve only bounded on-defeat window; no later enemy intent. |
| QA-024 | Power reaches once-per-turn or once-per-battle limit. | Further matching events do not activate until declared reset. |
| QA-025 | Attempt to activate same Power ID twice. | Reject second activation; no duplicate trigger registration. |
| QA-026 | Apply a status beyond runtime cap. | Enforce the documented cap consistently; never exceed it. |
| QA-027 | Apply timed Weak/Vulnerable/Silence/temporary Strength. | Decrement only after affected combatant's end effects. |
| QA-028 | Both combatants would reach 0 HP at the same terminal checkpoint. | Player defeat takes precedence; result is `defeat`; do not run the enemy-victory trigger window. |
| QA-029 | Enemy fixture has no intents, empty intent effects, or player-only effects. | Validator rejects fixture before battle with actionable error. |
| QA-030 | Card/effect has invalid data or unsupported target. | Validator rejects before runtime; no silent no-op or prose parsing. |
| QA-031 | Player has Freeze but attempts a rejected play (insufficient Energy, invalid target, or play cap reached). | No Energy spent, no counter increment, no discard, and Freeze remains. |
| QA-032 | Player has both Stun and Freeze at action gate. | Stun skips the action; Freeze remains for the next eligible Attack. |
| QA-033 | Stun is applied after the target's action gate has passed. | It does not retroactively cancel the current turn; it skips the next action turn. |
| QA-034 | Stunned player reaches turn end with Burn/Poison and active start/end Powers. | Boundary triggers and status ticks resolve in canonical order; Stun is consumed after end processing. |
| QA-035 | Enemy is Stunned while Freeze is also present. | Intent is skipped and advanced once; Freeze remains. |
| QA-036 | Enemy is defeated by Burn/Poison while player survives. | Open bounded `after_enemy_defeated`; do not emit `after_damage_dealt` for the status tick. |
| QA-037 | Player is defeated by Burn/Poison on their turn. | Result is `defeat`; no enemy-victory trigger window. |
| QA-038 | Multi-hit player Attack has Shield/Block absorb some hits and later hits remove HP. | Emit `after_damage_dealt` once per hit that actually removes enemy HP; no event for fully absorbed hits. |
| QA-039 | Player attempts to gain 0 Block. | Do not emit `after_block_gained`. |
| QA-040 | A queued Power trigger's owner becomes Silenced before it is processed. | Skip that trigger without consuming its limit. |
| QA-041 | One Power trigger has multiple effects and generates nested events. | Resolve effects in order; append generated events to FIFO tail; count each effect toward the 20-resolution cap. |
| QA-042 | A trigger reaches its per-turn/per-battle limit. | Consume limit before effects; later matching events do not resolve until the documented reset. |
| QA-043 | Enemy has Burn 2 and Poison 3 at end turn; Burn tick is lethal. | Resolve Burn first; enemy defeat and bounded on-defeat window occur immediately; Poison does not tick after terminal victory; no ordinary end-turn queue continues. |
| QA-044 | Player has Burn 2 and Poison 3 at end turn; Burn tick is lethal. | Player defeat occurs immediately after Burn; Poison does not tick after terminal defeat; no enemy turn or victory trigger window begins. |

## 5. Power event attribution and queue rules

1. A Power reacts only to events caused by its owner unless an event definition explicitly states otherwise.
2. after_damage_dealt means the owner actually removed enemy HP. A hit fully absorbed by Shield/Block does not qualify.
3. Consume a trigger's per-turn/per-battle limit before enqueuing or resolving its effects.
4. Process events FIFO; trigger-generated events append to the queue tail.
5. Count trigger-effect resolutions against the 20-resolution cap per root action/event. On cap, stop remaining trigger work and record a debug warning.
6. A Power never triggers on its own activation event. Register it only after the pre-existing Power event window closes.
7. lose_hp costs are not damage events. Define explicitly whether Burn/Poison ticks enqueue Power events; do not accidentally attribute status damage to a card owner.

## 6. Status and turn timing checklist

Follow Combat Rules v1.1:
- At a combatant's turn start, reset that combatant's Block. For player turns, also reset Energy, bonus counter, and play counter.
- Resolve Regeneration, then active start triggers, then Stun check.
- If Stunned, skip the action phase but do not skip end-of-turn processing.
- At turn end, resolve Burn, then Poison, then active end triggers; decrement timed statuses after those effects.
- Freeze cancels the next eligible Attack only, not Skills or Spells. A cancelled enemy Attack intent is consumed.
- Defeat interrupts ordinary actions; only the bounded on-defeat window may continue.

**Precision items resolved:** Freeze consumption timing, one-shot Stun representation/consumption, Burn/Poison event attribution, simultaneous defeat priority, and Power queue processing are now normative in `docs/combat-resolution-clarifications-v1.md`. They are no longer open questions for implementation.

## 7. Exit criteria

- All fixtures pass the same validator as production enemy definitions.
- QA-001 through QA-042 are automated tests or explicitly documented as manual.
- Tests pass repeatedly from clean state with deterministic inputs.
- Failure output includes scenario ID, fixture ID, turn, intent index, and relevant combatant state.
- Fixture values are not copied into production balance without separate approval.
- Authoring these fixtures does not change runtime card data, production enemy data, UI, or backend.

## 8. Antigravity handoff

When implementation is assigned, scope is limited to test-only enemy fixtures and automated Battle Engine tests. Do not rebalance the 70-card catalogue, redesign approved combat rules, add summons/multiple enemies, build production enemy AI, change visuals, or implement multiplayer/backend.

Before coding, report:
1. Current test framework and commands.
2. Existing combat state and turn-engine modules.
3. Mismatches between current source types and this contract.
4. Exact files proposed for change.

Then implement in a separate checkpoint and run the relevant test suite plus npm run build.
