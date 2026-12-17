# Battle Engine QA Test Oracle v1

**Status:** Deterministic expected-results specification for implementation and review.
**Authority:** Combat Rules v1.1, Card Effect Data Contract v1.1, Combat Resolution Clarifications v1, and Enemy Test Fixtures & Battle QA v1.
**Scope:** Single player versus one enemy. All numbers are test vectors, not production balance.
**Purpose:** Turn each QA scenario into concrete preconditions, actions, and assertions. If implementation output differs, the test fails; do not alter the expected result without Product Owner approval.

## 1. Shared deterministic test harness

Unless a case overrides it:

- Player: 50/50 HP, 0 Block, 0 Strength, no statuses.
- Enemy: fixture-specific HP, 0 Block, 0 Strength, no statuses.
- Deck: 12 unique valid test cards; opening draw order is injected and deterministic.
- Opening hand: first five cards in the injected draw order.
- Energy: 3; bonus granted this turn: 0; cards committed this turn: 0.
- Hand cap: 10. Deck and discard pile order is deterministic.
- All random choices use an injected deterministic RNG. No wall-clock, browser, UI, network, or ambient random dependency is allowed.
- Use a fresh battle for every test. Assert the complete relevant state, not only a log message.

Notation: P = player; E = enemy; HP = current HP; B = Block; Sh = Shield; En = Energy; BG = bonus Energy granted this turn; CP = cards committed this turn.

## 2. Core state-transition oracle (QA-001–QA-014)

### QA-001 — Battle initialization
**Given:** Valid 12-card deck; P 50/50 HP; E-001 Training Dummy 40/40 HP.
**When:** Initialize battle.
**Assert:** P HP 50, E HP 40; both B=0; P En=3, BG=0, CP=0; P hand has exactly 5 cards in injected order; draw pile has 7 cards; discard/exhaust empty; first enemy intent is `tap`; battle active.

### QA-002 — First player turn does not draw twice
**Given:** Fresh battle after QA-001 setup; opening hand already contains 5.
**When:** Enter first player action phase.
**Assert:** Hand remains 5; draw pile remains 7; no card is discarded; En remains 3 unless a start trigger grants bonus Energy.

### QA-003 — Later player turn reset and draw
**Given:** P ends a previous turn with B=6, En=1, BG=2, CP=4; hand has 5; draw pile has 7; no statuses or Powers.
**When:** Begin next player turn.
**Assert:** P B=0, En=3, BG=0, CP=0; exactly one card moves from draw to hand (hand=6, draw=6); enemy B is unchanged.

### QA-004 — Bonus Energy cap across multiple grants
**Given:** Player turn starts En=3, BG=0.
**When:** Grant +3, spend 2, then request +3.
**Assert:** First grant gives 3: En=6, BG=3. Spend 2: En=4, BG=3. Second grant gives only 1: En=5, BG=4. Total bonus granted remains 4; spending did not reopen cap.

### QA-005 — Single request above cap
**Given:** En=3, BG=0.
**When:** Request +5 Energy.
**Assert:** Grant exactly 4; En=7, BG=4; no fifth Energy is created; no error for a valid positive request that exceeds remaining cap.

### QA-006 — Player Block survives enemy action
**Given:** P gains 7 Block during player turn; E intent is a 4-damage Attack.
**When:** End player turn and resolve E intent.
**Assert:** P B absorbs 4; P HP remains 50 and B=3. At the next player turn start, P B resets to 0.

### QA-007 — Enemy Block survives player action
**Given:** E has B=9 before player action; P resolves a 6-damage Attack.
**When:** Resolve P Attack, then begin E's next turn.
**Assert:** E B becomes 3 after the hit; it remains 3 until E turn start, then resets to 0. P's turn start does not reset E Block.

### QA-008 — Freeze cancels committed player Attack
**Given:** P has Freeze 1; hand contains a legal Attack costing 1; En=3; CP=0.
**When:** Commit the Attack.
**Assert:** En=2; CP=1; card is in discard; Attack effects do not resolve; E HP unchanged; no `after_card_played` event; Freeze removed.

### QA-009 — Freeze does not cancel non-Attack cards
**Given:** P has Freeze 1; legal Skill costing 1 grants 4 Block.
**When:** Commit Skill.
**Assert:** En decreases by 1; P gains 4 Block; card resolves and is discarded; Freeze remains 1.

### QA-010 — Freeze-cancelled play counts toward 30-card cap
**Given:** CP=29; P has Freeze 1; a legal Attack costing 0 is in hand.
**When:** Commit Attack, then attempt another legal 0-cost card.
**Assert:** First commit is cancelled by Freeze but CP becomes 30 and card is discarded; second commit is rejected with no Energy spent, no CP increment, no discard, and no Freeze change.

### QA-011 — Player Stun skips action phase only
**Given:** P has Stun 1; hand=5; draw pile=7; P has a start-turn Power that grants 1 Block and an end-turn Power that grants 2 Block; no Burn/Poison.
**When:** Begin and finish the player's turn.
**Assert:** Start trigger resolves; player does not draw or play; end trigger resolves; Stun is consumed after end processing; P receives both Block gains unless a separate cap exists; the battle proceeds to enemy turn if neither combatant is defeated.

### QA-012 — Enemy Stun skips and consumes intent
**Given:** E has Stun 1 and current intent is `tap` (4 Attack); P has no Freeze.
**When:** Resolve enemy turn.
**Assert:** E does not deal damage; intent index advances exactly once to the next intent; enemy start/end boundary effects still run; Stun is consumed after end processing.

### QA-013 — Burn and Poison bypass defenses
**Given:** E has HP=30, B=9, Sh=1, Burn=2, Poison=1.
**When:** Resolve E end-of-turn status ticks.
**Assert:** Burn removes 2 HP, Poison removes 1 HP; E HP=27; B remains 9; Sh remains 1; Burn becomes 1; Poison becomes 0; no `after_damage_dealt` event is emitted for either tick.

### QA-014 — Multi-hit resolves each hit independently
**Given:** E has HP=30, B=5, Sh=1. P resolves 3 Attack hits of 4 each, with no modifiers.
**When:** Resolve the Attack.
**Assert:** Hit 1 is negated by Shield; hit 2 consumes 4 Block (B=1); hit 3 consumes 1 Block and removes 3 HP. Final E HP=27, B=0, Sh=0. Exactly one `after_damage_dealt` event is emitted (for hit 3).

## 3. Power, damage, draw, and validation oracle (QA-015–QA-030)

### QA-015 — Power entry and registration order
**Given:** Active Power A listens to `after_card_played`; newly committed Power B has an entry effect and the same trigger.
**When:** Commit B and resolve its entry effect.
**Assert:** B entry effect resolves first. The `after_card_played` window is delivered only to Powers active before B was committed (A); B does not trigger itself. B registers after the event window and can react to later eligible events.

### QA-016 — Recursive Power event cap
**Given:** A Power listens to `after_block_gained` and grants 1 Block when triggered; trigger limit is sufficiently high for the test.
**When:** Start a root action that gains Block and creates a self-sustaining chain.
**Assert:** Queue is FIFO; each generated event is appended to the tail; no recursion occurs on the call stack; no more than 20 trigger-effect resolutions execute for this root. Remaining queued work is stopped, prior state is retained, and a debug warning reports root event and remaining queue count.

### QA-017 — Power activation order
**Given:** Powers A then B are activated in that order; both listen to the same event and append a distinct observable marker.
**When:** Emit the event once.
**Assert:** A resolves before B. If one Power has multiple matching triggers, those triggers resolve in their declaration order.

### QA-018 — HP cost is not damage
**Given:** P HP=5, B=8, Sh=1; card effect is `lose_hp 3, minRemaining 1`.
**When:** Resolve the cost.
**Assert:** P HP=2; B=8 and Sh=1 unchanged; no damage event emitted. If P HP=3 and the same cost requires minimum remaining 1, it is payable and leaves HP=1. If P HP=2, reject the card before committing because paying 3 would violate minRemaining.

### QA-019 — Hand limit
**Given:** P hand has 9 cards; draw 3 cards from a deterministic draw pile.
**When:** Resolve draw.
**Assert:** Hand ends at 10; exactly 2 excess cards are discarded immediately, oldest excess first according to draw resolution order; no card is duplicated or lost from both zones.

### QA-020 — Discard reshuffle
**Given:** Draw pile empty; discard pile contains [A,B,C]; deterministic shuffle injection returns [B,C,A].
**When:** Draw 2.
**Assert:** Discard becomes empty before drawing; hand receives B then C; draw pile contains A. No implicit random source is used.

### QA-021 — Empty draw and discard
**Given:** Draw pile empty and discard pile empty.
**When:** Draw 2.
**Assert:** No cards drawn; no fatigue damage; no status or Energy change; no exception.

### QA-022 — Freeze/Stun intent advancement
**Given A:** E current intent is Attack and E has Freeze 1, no Stun.
**When A:** Resolve enemy action.
**Assert A:** Attack effects cancelled; Freeze consumed; intent advances exactly once.
**Given B:** E current intent is any intent and E has Stun 1.
**When B:** Resolve enemy action.
**Assert B:** Intent effects skipped; Stun consumed after end processing; intent advances exactly once. If E has both Stun and Freeze, Stun takes precedence and Freeze remains.

### QA-023 — Lethal direct hit and bounded on-defeat window
**Given:** E HP=5; P HP=50; P has an active Power listening to `after_enemy_defeated`; E has a future intent.
**When:** P deals 5 direct damage.
**Assert:** E HP=0; eligible on-defeat trigger resolves within the 20-effect cap; battle result becomes victory; no later card effects, enemy intent, or ordinary queued action executes.

### QA-024 — Trigger limit enforcement
**Given:** Power trigger is `once_per_turn`; it has already resolved during the current player turn.
**When:** Emit the same event again during the same player turn, then begin the next player turn.
**Assert:** Trigger does not resolve a second time during the current turn. All player Power `once_per_turn` and `max_per_turn` counters reset at the next player turn start, before Regeneration and `player_turn_start`; the trigger is eligible from that turn's start event onward. Enemy turn boundaries do not reset these counters. A `once_per_battle` trigger never resets during the battle.

### QA-025 — Duplicate Power ID
**Given:** Power ID `power-test-a` is already active; another copy is in hand.
**When:** Attempt to play second copy.
**Assert:** Play rejected before payment; Energy, CP, hand, discard, active Powers, and trigger registrations unchanged.

### QA-026 — Status runtime caps
**Given:** Apply Burn +12, Poison +12, Freeze +2, Stun +2, Shield +5, Regeneration +12, Weak +3, Vulnerable +3.
**When:** Apply each status through the shared status helper.
**Assert:** Final stacks are Burn 10, Poison 10, Freeze 1, Stun 1, Shield 3, Regeneration 10, Weak 2, Vulnerable 2. No status exceeds its cap. Duration validation follows the status contract.

### QA-027 — Timed status decrement
**Given:** P has Weak 1, Vulnerable 1, Silence 1, temporary Strength 2; each has duration 1 affected turn.
**When:** P completes end-of-turn effects.
**Assert:** All four timed statuses expire only after Burn, Poison, and end-of-turn Power triggers have resolved. They are absent at the next player action phase. Permanent Strength, if separately present, remains.

### QA-028 — Simultaneous lethal priority
**Given:** A single explicitly atomic test effect sets P HP=0 and E HP=0 at the same terminal checkpoint.
**When:** Resolve the effect.
**Assert:** Battle result is defeat. Do not run the enemy-victory `after_enemy_defeated` window. No ordinary action continues. (Current v1 effects should normally mutate HP sequentially; this case locks the priority for any future atomic effect.)

### QA-029 — Invalid enemy definition
**Given:** Each malformed fixture in turn: no intents; intent with empty effects; intent with unsupported player-only effect; missing intent kind; Attack intent with no Attack-damage effect targeting single enemy.
**When:** Validate enemy data.
**Assert:** Each fixture is rejected before battle initialization with a stable, actionable validation error identifying enemy ID, intent index/ID, and offending field.

### QA-030 — Invalid card/effect payload
**Given:** Each malformed card in turn: unknown effect kind; invalid target; invalid status ID; missing damage modifier flag; true damage with Strength/Weak/Vulnerable modifier enabled; Energy cost outside 0..10; invalid hit count; unbounded trigger; non-Power with passive trigger.
**When:** Validate card data.
**Assert:** Each card is rejected before runtime. Error identifies card ID and effect/trigger path. No invalid effect silently no-ops and no prose is parsed.

## 4. Precision regression oracle (QA-031–QA-042)

### QA-031 — Rejected Attack does not consume Freeze
**Given:** P has Freeze 1; Attack costs 4 while En=3 (or target is invalid, or CP=30).
**When:** Attempt to commit.
**Assert:** Rejected before commitment: En and CP unchanged; card remains in hand; discard unchanged; Freeze remains 1.

### QA-032 — Stun takes precedence over Freeze
**Given:** P has Stun 1 and Freeze 1.
**When:** Begin player action turn.
**Assert:** Start boundary processing runs; action phase skipped; Freeze remains 1; Stun consumed after end processing. Next eligible Attack can be cancelled by Freeze.

### QA-033 — Stun applied after action gate
**Given:** P has already passed its action gate and is resolving a later end-turn effect that applies Stun 1 to P.
**When:** Finish current turn and reach next player action gate.
**Assert:** Current turn is not retroactively skipped; Stun remains through current end processing and skips the next player action phase.

### QA-034 — Stunned player still resolves boundaries and statuses
**Given:** P has Stun 1, Burn 2, Poison 1; start Power grants 1 Block; end Power grants 2 Block.
**When:** Resolve the skipped player turn.
**Assert:** Start Power runs; no draw/play; Burn removes 2 HP then drops to 1; Poison removes 1 HP then drops to 0; end Power runs; Stun is consumed after timed-status processing. Status ticks emit no `after_damage_dealt`.

### QA-035 — Stunned enemy preserves Freeze
**Given:** E has Stun 1 and Freeze 1; current intent is Attack.
**When:** Resolve enemy turn.
**Assert:** Intent skipped and advanced once; Stun consumed; Freeze remains 1 for the next eligible Attack intent.

### QA-036 — Status tick defeats enemy
**Given:** E HP=2, Burn=2, player HP=50; P has a Power listening to `after_enemy_defeated` and another listening to `after_damage_dealt`.
**When:** Resolve E end-of-turn Burn tick.
**Assert:** E HP=0; no `after_damage_dealt` trigger; bounded `after_enemy_defeated` trigger resolves; result victory if player remains alive.

### QA-037 — Status tick defeats player
**Given:** P HP=2, Burn=2; E HP>0.
**When:** Resolve P end-of-turn Burn tick.
**Assert:** P HP=0; result defeat; no enemy-victory trigger window; enemy does not take another turn.

### QA-038 — Multi-hit damage event attribution
**Given:** E HP=20, Sh=1, B=5; P Attack deals 4 × 4 hits; an active Power increments a counter on `after_damage_dealt`.
**When:** Resolve all hits.
**Assert:** Hit 1 absorbed by Shield; hit 2 consumes 4 Block; hit 3 consumes 1 Block and removes 3 HP; hit 4 removes 4 HP. Counter increments exactly 2 times. Final E HP=13, B=0, Sh=0.

### QA-039 — Zero Block gain is not an event
**Given:** P has no Block; attempt a Block gain of 0.
**When:** Resolve effect.
**Assert:** P Block remains 0; `after_block_gained` is not emitted; listeners do not activate.

### QA-040 — Silence checked when queued trigger resolves
**Given:** Power A's trigger is queued; before it is processed, its owner receives Silence.
**When:** Queue reaches A's trigger.
**Assert:** Trigger skipped; effects do not resolve; trigger limit is not consumed. When Silence expires, the trigger may become eligible according to its normal limit.

### QA-041 — FIFO nested trigger effects
**Given:** Root event queues Power A (effects A1,A2) then Power B (effect B1); A1 emits event C.
**When:** Process root queue.
**Assert:** A1 then A2 resolve in declared effect order; generated event C is appended to queue tail; B's already-queued eligible work is not interrupted by C; subsequent FIFO processing handles C in its proper position. Count every trigger-effect execution toward the 20 cap.

### QA-042 — Trigger limit consumed before effects
**Given:** Power A trigger is once-per-turn and its first effect emits the same event it listens to.
**When:** Trigger activates.
**Assert:** Its once-per-turn limit is consumed before its first effect runs. The nested event cannot activate the same trigger again during this player turn. The counter resets only at the next player turn start, before the `player_turn_start` event.

### QA-043 — Lethal Burn stops later Poison tick
**Given:** E HP=2, Burn=2, Poison=3; P HP=50.
**When:** Resolve E end-of-turn status processing.
**Assert:** Burn tick reduces E HP to 0; bounded `after_enemy_defeated` window runs if eligible; battle becomes victory if P survives. Poison does not tick after terminal victory; no ordinary end-turn event or intent processing continues.

### QA-044 — Lethal player Burn stops later Poison tick
**Given:** P HP=2, Burn=2, Poison=3; E HP>0.
**When:** Resolve P end-of-turn status processing.
**Assert:** Burn tick reduces P HP to 0; result is defeat immediately. Poison does not tick after terminal defeat; no ordinary player-turn-end work or enemy turn begins.

## 5. Numeric damage modifier spot checks

These are mandatory unit-level assertions for the shared damage helper:

| Case | Inputs | Expected Attack damage before defenses |
|---|---|---:|
| D-001 | Base 10, Strength 0, Weak 0, Vulnerable 0 | 10 |
| D-002 | Base 10, Strength 2, Weak 0, Vulnerable 0 | 12 |
| D-003 | Base 10, Strength 2, Weak 1, Vulnerable 0 | 9 |
| D-004 | Base 10, Strength 2, Weak 0, Vulnerable 1 | 15 |
| D-005 | Base 10, Strength 2, Weak 1, Vulnerable 1 | 11 |
| D-006 | Base 10, Strength 2, Weak 2, Vulnerable 2 | 9 |
| D-007 | Base 10, Strength 10, Weak 2, Vulnerable 0 | 10 |
| D-008 | Base 10, Strength 0, Weak 0, Vulnerable 2 | 15 |

Calculation order: add configured Strength; floor after Weak reduction; floor after Vulnerable increase. Spell damage is unchanged by Strength/Weak/Vulnerable. True damage is unchanged by those modifiers and bypasses Shield/Block.

## 6. Test quality and reporting requirements

- Every test name must include its scenario ID (for example, `QA-008: Freeze cancels committed player Attack`).
- Tests must assert both the final state and important intermediate invariants (Energy paid before Freeze cancellation, trigger count, intent index, status stack decrement).
- Tests must be deterministic across repeated runs and must not depend on test execution order.
- Validation tests must assert actionable error paths, not only `toThrow()`.
- Power queue tests must expose resolution order and number of trigger-effect executions.
- On failure, report scenario ID, fixture ID, turn number, intent index, actor/target, and relevant state snapshot.
- QA-001 through QA-044 and D-001 through D-008 are acceptance requirements for the first engine checkpoint sequence. Passing this oracle does not mean a battle UI or full game is complete.
