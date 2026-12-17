# Combat Resolution Clarifications v1

**Status:** Approved rules clarification, 2026-12-15. This document resolves implementation ambiguities without changing the approved combat model.
**Authority:** Product Owner decisions in chat; this document is normative alongside Combat Rules v1.1 and Card Effect Data Contract v1.1.
**Scope:** Single-player, one-hero-versus-one-enemy prototype only.

## 1. Decisions explicitly approved by the Product Owner

1. **Burn / Poison event attribution:** Burn and Poison ticks are status damage. They bypass Shield and Block, but they do **not** emit `after_damage_dealt`. They are not damage caused by a Power owner or a card action.
2. **Simultaneous defeat priority:** If a single root resolution leaves both the player and enemy at 0 HP at the same terminal checkpoint, the battle result is **defeat**. Player defeat takes precedence over enemy victory.
3. **Stun representation and consumption:** Stun has a maximum of one stack, has no `durationTurns`, and is consumed after the affected combatant has skipped its next action turn. Turn-boundary effects still resolve during that skipped turn.

## 2. Freeze: exact commit and consumption timing

### Player Attack card
1. Validate that the card can be committed: correct phase, legal target, sufficient Energy, below the 30-card cap, and not an already-active duplicate Power.
2. Pay Energy and increment the committed-card counter.
3. If the player has Freeze and the committed card is an Attack, cancel it immediately: consume one Freeze, discard the card, and do not resolve its effects or emit `after_card_played`.
4. A rejected play does not pay Energy, increment the counter, discard the card, or consume Freeze.

A Skill, Spell, or Power does not consume Freeze. Freeze remains until it cancels an Attack.

### Enemy Attack intent
1. At the enemy action phase, Stun is checked first.
2. If not Stunned and the current intent kind is `attack`, Freeze cancels the entire intent before any intent effects resolve. Consume Freeze and advance the intent sequence exactly once.
3. A non-Attack intent does not consume Freeze.
4. A Stun-skipped intent does not consume Freeze; Stun and Freeze can coexist.

## 3. Stun: exact turn lifecycle

- Resolve the affected combatant's turn-start reset, Regeneration, and start-of-turn Power triggers first.
- At the action gate, if Stun is present, skip the action phase. The player neither draws nor plays cards; the enemy does not execute its intent.
- Continue the affected combatant's normal end-of-turn sequence: Burn, Poison, end-of-turn Power triggers, and timed-status decrement.
- Remove the one-shot Stun after that skipped turn's end-of-turn processing. It is not decremented as a timed status.
- A Stun applied during another effect does not retroactively skip an action phase that has already passed. It remains until the next action gate for that combatant.
- If the combatant is defeated before its next action gate, the battle ends; the unused Stun has no further effect.

## 4. Power event ownership and attribution

Power triggers are owned by the player. A trigger may resolve only when its event definition below says it is eligible. A Power owner being Silenced suppresses that Power's passive triggers while Silence is active.

| Event | Emit condition | Eligible player Powers |
|---|---|---|
| `player_turn_start` | After player Regeneration, at the player start-trigger window | All active Powers listening to this event |
| `player_turn_end` | After player Burn and Poison ticks, at the player end-trigger window | All active Powers listening to this event |
| `enemy_turn_start` | After enemy Regeneration, at the enemy start-trigger window | All active Powers listening to this event |
| `enemy_turn_end` | After enemy Burn and Poison ticks, at the enemy end-trigger window | All active Powers listening to this event |
| `after_card_played` | After a player's non-Power card effects fully resolve; for a Power, after entry effects and before registering the new Power | Powers active before the committed card's event window |
| `after_block_gained` | When the player actually gains a positive amount of Block | Player's active Powers |
| `after_damage_dealt` | When a player-caused direct-damage effect actually removes enemy HP | Player's active Powers |
| `after_enemy_defeated` | When enemy HP reaches 0 while player HP is above 0 | Player's active Powers, in the bounded lethal window only |

Additional rules:

- Player turn-boundary events are emitted even if the player is Stunned, because the turn-boundary window still occurs.
- Enemy turn-boundary events are emitted even if the enemy is Stunned; its action is skipped, not its boundary.
- Burn and Poison never emit `after_damage_dealt`, even if their ticks reduce HP to 0.
- HP costs (`lose_hp`) never emit `after_damage_dealt`.
- Damage fully absorbed by Shield or Block emits no `after_damage_dealt`. A hit that removes at least 1 HP does.
- For multi-hit damage, evaluate and emit the event per hit that actually removes enemy HP. Queue processing remains FIFO.
- `after_block_gained` is emitted only for a positive increase in the player's Block value; attempting to gain Block while Block is capped by a rule or receiving zero is not an event.
- An enemy's Block gain does not emit the player's `after_block_gained`.
- Do not infer event ownership from the card's element, card type, or text. Use the actor and target recorded by the resolved effect.

## 5. Defeat checkpoints and lethal resolution

Resolve HP-changing effects sequentially, never as an undocumented combined damage packet.

After every individual HP mutation:
1. Clamp HP to the range 0..Max HP.
2. If player HP is 0, set terminal result to `defeat` immediately. Stop ordinary actions and discard remaining queued non-terminal work. Do not emit or resolve `after_enemy_defeated` as a victory path if the player is also defeated at this checkpoint.
3. Otherwise, if enemy HP is 0, open the bounded `after_enemy_defeated` trigger window. Resolve only eligible, already-active player Powers, respecting Silence, trigger limits, FIFO order, and the 20-resolution root cap. Then set terminal result to `victory`.
4. Never resume remaining card effects, enemy intents, or ordinary queued events after a terminal result.

If one atomic root resolution can produce both HP values of 0 before a terminal checkpoint (for example, a future explicitly simultaneous effect), apply the approved priority: player defeat wins. Current v1 effects should still be applied sequentially, so such simultaneous mutations should not be invented by batching unrelated effects.

### Lethal damage versus status ticks

- A direct hit that defeats the enemy while the player remains alive may open `after_enemy_defeated`.
- Burn or Poison that defeats the enemy while the player remains alive may also open `after_enemy_defeated`; the status tick itself still does not emit `after_damage_dealt`.
- If player HP reaches 0 from Burn/Poison or another effect, defeat takes precedence and no victory trigger window runs.
- The on-defeat window is terminal and bounded. It cannot start another enemy turn or resume an interrupted action sequence.

## 6. Trigger queue operational contract

1. Events are appended to a FIFO queue in the exact order they are emitted.
2. For one event, inspect active Powers in activation order; within a Power, inspect triggers in declaration order.
3. Check event match, owner eligibility, Silence, and remaining trigger limit.
4. Consume the matching trigger's limit **before** enqueueing or resolving its effects. A trigger at its limit is skipped without side effects.
5. Resolve trigger effects in array order. Any new events are appended to the queue tail; they do not interrupt the current effect list.
6. Count each individual trigger-effect execution toward the maximum of 20 resolutions per root action/event. The cap resets only when a new root action/event begins.
7. When the cap is reached, stop processing all remaining trigger work for that root, record a debug warning with the root event and remaining queue count, and retain already-resolved state. Do not roll back prior effects.
8. A trigger whose owner becomes Silenced before its queued activation is processed is skipped and does not consume its limit.
9. A newly played Power is not active for its own `after_card_played` event. It registers only after that event window closes.

## 6.1 Per-turn trigger counter reset boundary

All `once_per_turn` and `max_per_turn` counters on player-owned Powers reset **once, at the start of each player turn**, before Regeneration and before the `player_turn_start` event is emitted. This is the single reset boundary for every supported Power event, including triggers listening to enemy-turn events. Do not reset a counter at enemy turn start/end or at the moment a particular event is emitted. `once_per_battle` counters never reset during the battle.

This ordering ensures a Power listening to `player_turn_start` is eligible on every player turn, including the turn-start event immediately following the reset. If the player turn is Stunned, counters still reset and the turn-start event still resolves; Stun skips only the action phase.

## 7. Turn-boundary canonical order

Use this exact order unless the combat rules explicitly state an exception:

### Player turn start
1. Reset player Block to 0.
2. Set Energy to 3; reset bonus Energy granted to 0 and cards committed this turn to 0.
3. Reset all player Power `once_per_turn` and `max_per_turn` counters.
4. Resolve Regeneration.
5. Emit and resolve `player_turn_start`.
6. Check Stun. If Stunned, skip draw and card-play phase.
7. If not Stunned: on the first player turn, do not draw; on later turns, draw 1.

### Player turn end
1. Resolve Burn tick.
2. Resolve Poison tick.
3. Emit and resolve `player_turn_end`.
4. Decrement timed statuses.
5. If this turn was skipped by Stun, consume Stun.
6. Check terminal state; do not begin enemy turn after defeat.

### Enemy turn start and action
1. Reset enemy Block to 0.
2. Resolve enemy Regeneration.
3. Emit and resolve `enemy_turn_start`.
4. Check Stun. If Stunned, skip intent action and preserve Freeze.
5. Otherwise, if current intent is Attack and Freeze is present, consume Freeze and cancel intent; else resolve intent effects.
6. Consume/advance the current intent exactly once, whether it resolved, was Freeze-cancelled, or was Stun-skipped.

### Enemy turn end
1. Resolve Burn tick.
2. Resolve Poison tick.
3. Emit and resolve `enemy_turn_end`.
4. Decrement timed statuses.
5. If this turn was skipped by Stun, consume Stun.
6. Check terminal state; only if battle remains active reveal the next intent and begin the next player turn.

At any point, the terminal defeat/victory rules in §5 take precedence over later ordinary steps.

## 8. Implementation acceptance additions

The implementation and QA suite must explicitly test:

- Freeze is not consumed by a rejected play, Skill, Spell, or Power.
- Freeze is preserved when Stun skips the same action turn.
- A Stun applied after its action gate waits until the next action gate.
- Stun turn-boundary Power events and status ticks still resolve, and Stun is removed only after end processing.
- Burn/Poison lethal ticks do not emit `after_damage_dealt`, but can cause enemy defeat if the player survives.
- Player defeat takes precedence over enemy defeat at the same terminal checkpoint.
- A lethal player direct hit opens only the bounded `after_enemy_defeated` window.
- Multi-hit damage emits one event per hit that actually removes enemy HP.
- Zero Block gain emits no `after_block_gained`.
- Silence is evaluated when a queued trigger is about to resolve.
- Trigger limits are consumed before effect resolution; the 20 cap counts individual trigger effects.
- No ordinary queue work resumes after terminal victory/defeat.

## 9. Explicitly unchanged

This clarification does not change:
- Action-card combat direction; no summon/creature board.
- 3 base Energy and +4 bonus Energy cap.
- 30 committed player cards per turn.
- 12-card starter deck and 12–30 deck range.
- Block reset timing, damage math, status caps, or the 70-card catalogue payloads.
- The distinction between design artifacts and implemented runtime code.
