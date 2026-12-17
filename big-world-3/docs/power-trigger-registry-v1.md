# Power Trigger Registry v1

**Status:** Implementation reference for the 16 Power cards in the 70-card typed catalogue.
**Source of truth:** `docs/card-catalogue-70-effects-v1.ts` (typed payloads), interpreted under `docs/combat-resolution-clarifications-v1.md`.
**Scope:** Player-owned Powers in the single-player PvE prototype. This document does not change any card values or effects.

## 1. Global execution rules

- Power activation order determines trigger order. Within one Power, trigger declaration order is authoritative.
- Entry effects resolve first. The `after_card_played` event is delivered to Powers active before the new Power was committed. The new Power registers only after that event window.
- All per-turn trigger counters reset at player turn start, before Regeneration and before `player_turn_start`.
- `once_per_battle` never resets during the battle.
- Silence is checked when a queued trigger is about to resolve. A silenced Power is skipped and does not consume its trigger limit.
- Trigger limit is consumed before effects resolve. Trigger-generated events append to the FIFO queue tail.
- At most 20 trigger-effect resolutions execute per root action/event.
- Burn/Poison and HP costs do not emit `after_damage_dealt`. Only player-caused direct damage that removes enemy HP does.
- `after_block_gained` requires the player to gain a positive amount of Block. A zero gain does not emit the event.
- On enemy defeat, only the bounded `after_enemy_defeated` window may resolve.

## 2. Catalogue registry

| Power | Cost | Event | Limit | Exact trigger effects |
|---|---:|---|---|---|
| Inferno Heart | 3 | `after_card_played` | Once per turn | Apply 1 Burn to single enemy. |
| Glacier Mirror | 3 | `player_turn_start` | Once per turn | Gain 4 Block. |
| Oath of the Deep | 4 | `player_turn_start` | Once per battle | Apply 1 Shield to self. |
| Wildheart Cycle | 3 | `player_turn_start` | Once per turn | Heal 2 HP. |
| Thunderhead | 3 | `player_turn_start` | Once per turn | Draw 1 card. |
| Storm Conduit | 3 | `player_turn_start` | Once per turn | Request +1 Energy through shared `grantEnergy`. |
| The Mountain King | 4 | `player_turn_start` | Once per turn | Gain 6 Block. |
| Choir of Wardens | 3 | `after_block_gained` | Once per turn | Gain 4 Block. |
| Void Eater | 3 | `player_turn_end` | Once per turn | Heal 2 HP. |
| Furnace Heart | 3 | `after_damage_dealt` | Once per turn | Apply 1 Burn to single enemy, then gain 2 Block. |
| Stillwater Sanctum | 3 | `player_turn_start` | Once per turn | Apply 1 Shield to self. |
| Venom Bloom | 3 | `player_turn_end` | Once per turn | Apply 1 Poison to single enemy. |
| Livewire Engine | 3 | `player_turn_end` | Once per turn | Apply 1 Weak to single enemy. |
| Deep Mountain | 3 | `player_turn_start` | Once per turn | Gain 3 Block; apply 1 Strength to self for 1 affected turn. |
| Halo of Mercy | 3 | `player_turn_start` | Once per turn | Cleanse 1 status from self. |
| Abyssal Throne | 3 | `player_turn_end` | Once per turn | Heal 1 HP, then gain 3 Block. |

**Registry totals:** 16 Powers; 9 listen to `player_turn_start`, 4 listen to `player_turn_end`, 1 listens to `after_card_played`, 1 listens to `after_block_gained`, and 1 listens to `after_damage_dealt`. One Power uses `once_per_battle`; the other 15 use `once_per_turn`.

## 3. Interaction-specific implementation notes

### Choir of Wardens — bounded self-generated Block event
When Choir triggers from a positive player Block gain, it first consumes its once-per-turn limit, then grants 4 Block. That grant may enqueue another `after_block_gained` event, but the same trigger is already spent and cannot activate again during the current player turn. The 20-resolution cap remains a global safety net, not the primary loop guard.

### Furnace Heart — direct damage attribution
Furnace Heart reacts only to player-caused direct damage that actually removes enemy HP. It does not react to:
- a hit fully negated by Shield;
- damage fully absorbed by Block;
- Burn or Poison ticks;
- player HP costs;
- enemy-caused damage to the player.

On its first eligible event each player turn, apply Burn 1 first, then gain Block 2. The trigger limit is consumed before either effect.

### Storm Conduit — Energy cap
Storm Conduit requests +1 through the shared Energy helper. It may grant 0 if the +4 bonus cap has already been reached. The trigger still consumes its once-per-turn activation; do not retry it later in the same turn.

### Thunderhead — hand cap and draw order
Thunderhead draws 1 at player turn start after Regeneration and before the action phase. If hand is already at 10, the drawn card follows the ordinary excess-draw discard rule. A Stunned player still receives the start trigger; Stun skips only the action phase.

### Oath of the Deep — once-per-battle counter
Oath of the Deep grants Shield 1 only on the first eligible player-turn-start event after activation. Its counter is never reset. If activated after the current player-turn-start window, it waits until the next player-turn-start event.

### Deep Mountain — temporary Strength duration
Deep Mountain grants Block 3, then applies Strength 1 for one affected player turn. Because timed statuses decrement after that player's end-of-turn effects, the Strength remains active for the rest of the current player turn and expires after the current player's end effects if it was applied during that turn-start trigger.

### Start/end event ordering
- Player-turn-start Powers resolve in activation order after Regeneration and after per-turn trigger counters reset.
- Player-turn-end Powers resolve in activation order after Burn and Poison ticks.
- If Burn/Poison defeats the enemy at player-turn-end, the bounded `after_enemy_defeated` window is resolved at the lethal checkpoint; do not continue ordinary player-turn-end queue work after terminal state.
- Healing at full HP is allowed to resolve as a no-op; it does not create overflow HP or alter trigger limits.

## 4. Registry-level acceptance tests

Each test name must carry the `PWR-` ID.

| ID | Setup / action | Expected result |
|---|---|---|
| PWR-001 | Activate Inferno Heart; play a resolved card; then play another resolved card in same turn. | First event applies Burn 1; second event does not. |
| PWR-002 | Activate Glacier Mirror; begin two player turns. | Gain Block 4 at each player-turn start; Block reset occurs before each gain. |
| PWR-003 | Activate Oath of the Deep; begin two player turns. | Shield 1 granted only on first eligible start event. |
| PWR-004 | Activate Wildheart Cycle; player is missing 1 HP; begin turn. | Heal to Max HP; no overheal. |
| PWR-005 | Activate Thunderhead with hand size 9; begin turn. | Draw 1 to hand size 10. With hand size 10, excess draw is discarded under normal draw rules. |
| PWR-006 | Activate Storm Conduit with BG=3; begin turn. | +1 is granted only if counter reset has already occurred; under canonical order BG resets to 0 before start triggers, so En becomes 4 and BG=1. |
| PWR-007 | Activate The Mountain King; begin player turn. | Gain Block 6 after Block reset. |
| PWR-008 | Activate Choir of Wardens; gain Block 1. | Original Block gain event activates Choir once and grants +4 Block; nested Block event does not reactivate Choir this turn. |
| PWR-009 | Activate Void Eater; end player turn while missing 2 HP. | Heal 2 after Burn/Poison ticks if battle remains active. |
| PWR-010 | Activate Furnace Heart; resolve a hit fully absorbed by Shield, then a hit that removes 1 HP, then a Poison tick. | No trigger for Shield hit; trigger once for direct HP loss; no trigger for Poison tick. Burn 1 then Block 2. |
| PWR-011 | Activate Stillwater Sanctum; begin two player turns. | Gain Shield 1 at each player-turn start, subject to Shield cap 3. |
| PWR-012 | Activate Venom Bloom; end two player turns. | Apply Poison 1 each player-turn end, subject to Poison cap 10. |
| PWR-013 | Activate Livewire Engine; end player turn. | Apply Weak 1; timed status duration follows the card's explicit/default contract and decrements at affected combatant end turn only after end triggers. |
| PWR-014 | Activate Deep Mountain; begin player turn, then resolve an Attack during that turn. | Gain Block 3; Strength 1 applies to configured Attack damage during that turn and expires after player end effects. |
| PWR-015 | Activate Halo of Mercy with at least one removable status; begin player turn. | BLOCKED pending Product Owner decision on which statuses are cleanseable and the deterministic removal priority. Do not invent a cleanse order or silently pick a status. |
| PWR-016 | Activate Abyssal Throne; end player turn while missing HP. | Heal 1 then gain Block 3; if already at Max HP, healing is a no-op and Block 3 still resolves. |

## 5. Open Product Owner decision

**Cleanse semantics are not specified precisely enough for implementation.** The current contract says `cleanse` removes a number of statuses, but does not define (a) which status IDs are removable, (b) whether beneficial statuses can be removed, or (c) the deterministic priority when multiple removable statuses are present. PWR-015 must remain blocked until the Product Owner approves these rules. Do not ship a random or undocumented priority.

## 6. Known boundary

The current 16 Power definitions use only player-turn events plus the three player action events listed above. No current catalogue Power listens to `enemy_turn_start` or `enemy_turn_end`; those event hooks remain part of the generic contract and should be unit-tested with a small synthetic Power fixture, not by inventing a new catalogue card.
