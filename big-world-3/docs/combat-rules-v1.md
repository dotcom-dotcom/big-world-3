# Combat Rules v1.1 — First Playable Prototype

**Status:** Combat direction A and the core v1 combat decisions are approved by the Product Owner on 2026-12-15. This remains a design contract; implementation has not started. This document deliberately chooses a small, deterministic ruleset so the first battle can be implemented and tested without hidden interactions.  
**Design owner:** ChatGPT — Game Director & QA. **Review:** Gemini for readability/feedback. **Approval:** User. **Implementation:** Antigravity after approval.  
**Scope:** Single-player PvE battle prototype. No multiplayer, backend, card summons, equipment, or real-time combat in this milestone.

## 1. Combat model

The first playable prototype is a **hero-versus-enemy tactical card battler**.

- The player and the current enemy are combatants with their own HP, maximum HP, Block, and statuses.
- Cards are actions played from the player's hand. Cards are not creatures on a board in v1.
- The enemy uses a visible intent and resolves its action after the player's turn.
- A battle ends immediately when either combatant reaches 0 HP.
- A future unit/summon system must be designed as a separate feature. Do not overload the current card schema to pretend that every card is a creature.

### Combatant fields

| Field | Meaning |
| --- | --- |
| HP | Current health. Reaching 0 means defeated. |
| Max HP | Maximum health; healing cannot exceed this value. |
| Block | Temporary damage buffer. Damage consumes Block before HP. |
| Strength | Flat bonus to outgoing attack damage. |
| Statuses | Timed effects such as Burn, Poison, Weak, Freeze, and Regeneration. |

The player and enemy may have different starting HP and AI rules, but use the same damage and status-resolution rules unless a boss rule explicitly says otherwise.

## 2. Card types

Existing code declares `attack`, `skill`, `power`, and `spell`. Keep these four types for the first prototype.

| Type | Resolution | Examples |
| --- | --- | --- |
| **Attack** | Immediate physical damage action. Uses the card's damage value and applicable Strength / Weak modifiers. | Ember Slash, Thorn Whip |
| **Skill** | Immediate non-spell utility: Block, draw, healing, cleanse, resource setup. | Tidal Ward, Granite Bastion |
| **Spell** | Immediate magical effect. May deal damage, apply statuses, heal, or combine effects. | Scorching Sigil, Celestial Edict |
| **Power** | Persistent passive effect that remains active for the rest of the battle after being played. | Inferno Heart, Storm Conduit |

Rules:
- Attack, Skill, and Spell resolve once, then go to the discard pile.
- Power resolves its entry effect once (if any), then becomes active for the rest of the battle. It is not discarded.
- A Power with the same ID cannot be activated twice in one battle. If already active, it cannot be played again and remains in hand.
- Powers must state their trigger and limit precisely (for example, "the first time each turn", not "whenever" without a cap).
- Card type does not determine target by itself. Each card effect defines whether it targets self, one enemy, all enemies, or a random enemy.

## 3. Turn structure

### Battle setup
1. Load the player's configured battle HP and the enemy definition.
2. Shuffle the selected battle deck (12–30 cards) and draw 5 cards.
3. Set player Energy to 3; set the turn bonus counter to 0.
4. Set both combatants' Block to 0 and initialize their statuses.
5. Set the player's cards-played counter to 0.
6. Reveal the enemy's first deterministic intent.

### Player turn
1. **Turn reset:** set player Block to 0, set Energy to exactly 3, reset bonus Energy granted this turn to 0, and reset cards played this turn to 0.
2. **Start effects:** resolve Regeneration, then active Power start-of-turn triggers in activation order. Any Energy gain uses the shared `grantEnergy` function.
3. **Stun check:** if the player is Stunned, skip the draw and card-play steps, then proceed to end-of-turn effects. Start-of-turn statuses and Power triggers have already resolved.
4. **Draw:** if not Stunned, on the first player turn do not draw again because the opening hand already contains 5 cards. On every later player turn, draw 1 card.
5. **Play:** if not Stunned, play legal cards while Energy, target, status, and the 30-card turn limit allow.
6. **End turn:** resolve player end-of-turn effects in this order: Burn, Poison, then Power end-of-turn triggers. Decrement timed statuses after their end-of-turn resolution.
7. Resolve defeat immediately if a combatant reaches 0 HP, subject only to the lethal-hit trigger rule in §7.

### Enemy turn
1. **Turn reset:** set enemy Block to 0.
2. Resolve enemy start-of-turn effects: Regeneration, then explicitly defined start triggers.
3. If the enemy is Stunned, skip its intent action. Otherwise, resolve the currently revealed intent unless Freeze cancels an Attack intent.
4. Resolve enemy end-of-turn effects: Burn, Poison, then explicitly defined end triggers. Decrement timed statuses after resolution.
5. Advance the enemy's intent sequence by one, including when the intent was cancelled or skipped.
6. If neither combatant is defeated, reveal the next intent and begin the next player turn.

If a combatant reaches 0 HP, stop ordinary actions and turn steps immediately. The only exception is the bounded on-defeat trigger window in §7.

### Energy and hand
- **Base Energy:** exactly 3 at the start of every player turn. It does not increase with turn count.
- **Bonus Energy:** all gains beyond the base 3 must use one shared `grantEnergy` path. The total bonus granted during a turn is capped at +4. Spending Energy never reduces the bonus counter or reopens the cap.
- **Maximum Energy available to spend in one turn:** 7 total (3 base + up to 4 bonus), regardless of how much Energy has already been spent when a gain occurs.

The shared helper is the only permitted way to increase Energy during a turn:

~~~ts
const BASE_ENERGY = 3;
const BONUS_CAP = 4;

interface TurnEnergy {
  energy: number;
  bonusGranted: number;
}

function grantEnergy(turn: TurnEnergy, requested: number) {
  if (!Number.isInteger(requested) || requested <= 0) {
    throw new Error('Invalid Energy gain');
  }
  if (
    !Number.isInteger(turn.energy) ||
    turn.energy < 0 ||
    !Number.isInteger(turn.bonusGranted) ||
    turn.bonusGranted < 0 ||
    turn.bonusGranted > BONUS_CAP ||
    turn.energy > BASE_ENERGY + turn.bonusGranted
  ) {
    throw new Error('Invalid turn Energy state');
  }

  const granted = Math.min(requested, BONUS_CAP - turn.bonusGranted);
  return {
    turn: {
      energy: turn.energy + granted,
      bonusGranted: turn.bonusGranted + granted,
    },
    granted,
  };
}
~~~

Only the turn-start procedure may set Energy directly to the base value of 3 and reset `bonusGranted` to 0. Card costs may subtract Energy; all gains must use this helper. A request that exceeds the remaining cap is partially granted (or grants 0); the card's other valid effects still resolve.
- Unspent Energy is lost at the end of the turn. Energy never carries over.
- Wellspring, when integrated later, is one optional +1 bonus grant per eligible battle. It may be activated at any point during that battle; it is consumed only if at least 1 Energy is actually granted. It is not a card or Power and does not trigger Power events.
- **Card-play limit:** at most 30 cards may be played by the player in one turn. Every committed play counts, including 0-cost cards, Powers, cards auto-played by effects, and Attack cards cancelled by Freeze after their cost is paid. Once the limit is reached, further cards cannot be played and remain in hand; no Energy is spent for a rejected play. The counter resets at the next player turn.
- Opening hand: exactly 5 cards when the deck contains at least 5 cards.
- Draw 1 card at the start of each player turn after the opening turn.
- Maximum hand size: 10. Excess drawn cards are discarded immediately, oldest excess first.
- If the draw pile is empty, shuffle the discard pile to form a new draw pile. If both piles are empty, draw nothing. No fatigue damage in v1.
- A card's Energy cost is paid before its effects resolve. A card cannot be played without sufficient Energy, a valid target, or available card-play capacity.
- A cancelled Attack due to Freeze still costs Energy and goes to the discard pile, but its effects do not resolve.
- No effect may resolve recursively without the trigger and event caps in §7.

### Stun and Freeze turn handling
- **Stun:** the affected combatant skips its next full action turn. Start/end status ticks and turn-boundary Power triggers still resolve, but the player does not draw or play cards and the enemy does not execute its intent. The skipped turn consumes Stun.
- **Freeze:** does not skip a full turn. It cancels the next Attack action only. For the player, the next Attack card committed is cancelled after paying its Energy cost and is discarded. For the enemy, the next Attack intent is cancelled. Freeze is consumed only when it cancels an Attack; non-Attack actions do not consume it.
- If Stun and Freeze are both present, Stun skips the turn and Freeze remains until a later Attack action is cancelled.

## 4. Damage and defense

Use one shared damage pipeline for player and enemy actions.

### Direct damage
1. Start with the effect's base damage for one hit.
2. If `damageType` is `attack`, add Strength when the effect is configured to scale with Strength.
3. Apply Weak to the attacker: reduce Attack damage by 25% per Weak stack, rounded down, minimum 0.
4. Apply Vulnerable to the defender: increase Attack damage by 25% per Vulnerable stack, rounded down. Weak and Vulnerable each cap at 2 stacks (maximum 50%).
5. If the damage type is `true`, bypass Shield and Block. Otherwise, consume one Shield charge to negate the entire direct-damage hit; if no Shield is present, consume Block, then reduce HP by the remainder.
6. Emit damage events only for damage that was actually applied. A fully blocked or Shield-negated hit does not emit `after_damage_dealt`.

For Attack damage, the exact modifier order is: add configured Strength, floor after Weak reduction, then floor after Vulnerable increase. Do not reorder these operations. Card-specific damage modifiers are deferred until a typed modifier and its position in this pipeline are explicitly designed and tested.

Defaults:
- `attack` damage is affected by Weak and Vulnerable and may scale with Strength when its effect data says so.
- `spell` damage is not affected by Strength, Weak, or Vulnerable in v1. It can still be stopped by Shield and Block.
- `true` damage bypasses Shield and Block and is not modified by Strength, Weak, or Vulnerable.
- Burn and Poison are status damage, not direct damage. They bypass both Shield and Block.
- HP loss paid as a card cost is not a damage event and cannot trigger damage-based Powers.

### Multi-hit and limits
- Calculate every hit separately through the pipeline so Shield and Block are consumed hit by hit.
- Damage cannot reduce HP below 0.
- Healing cannot raise HP above Max HP.
- Block is not HP and does not count as healing.
- Block is a numeric combatant resource, not a status stack.
- A combatant's Block protects it through the opponent's following turn and is reset at the start of that combatant's next turn. This applies symmetrically to player and enemy.
- DEF is not used in v1. Do not use `def` as a second Block value or subtract it in an undocumented formula.

## 5. Status glossary

Durations are measured in the affected combatant's own turns. Timed statuses decrement after that combatant's end-of-turn effects. Reapplying a timed status adds stacks up to its cap and refreshes its duration; it does not multiply duration. Statuses without a duration are consumed by their stated event or decay rule.

| Status | v1 behavior | Default timing / limit |
| --- | --- | --- |
| **Burn** | At the end of the affected combatant's turn, lose HP equal to Burn stacks. Bypasses Shield and Block. | Decrease by 1 stack after each tick; maximum 10 stacks. |
| **Poison** | At the end of the affected combatant's turn, lose HP equal to Poison stacks. Bypasses Shield and Block. | Decrease by 1 stack after each tick; maximum 10 stacks. |
| **Freeze** | Cancels the affected combatant's next Attack action only. A player Attack card still costs Energy and is discarded; an enemy Attack intent is consumed without resolving. | No timed duration; maximum 1 stack; consumed on the next cancelled Attack. |
| **Stun** | Skips the affected combatant's next full action turn. Start/end status ticks and turn-boundary Power triggers still resolve; player draw and card plays / enemy intent are skipped. | No timed duration; maximum 1 stack; consumed after the skipped turn. |
| **Block** | Temporary buffer that absorbs direct damage after Shield. | Resets at the start of its owner's next turn, after protecting through the opponent's turn. |
| **Shield** | Negates the next direct-damage hit completely, then removes one charge. Does not negate Burn, Poison, or true damage. | Maximum 3 charges. |
| **Regeneration** | Heal HP equal to stacks at the start of the affected combatant's turn. | Decrease by 1 stack after healing; maximum 10 stacks. |
| **Weak** | Reduces outgoing Attack damage by 25% per stack, rounded down. | Default 2 affected turns; maximum 2 stacks. |
| **Vulnerable** | Increases incoming Attack damage by 25% per stack, rounded down. | Default 2 affected turns; maximum 2 stacks. |
| **Silence** | Suppresses the affected combatant's passive Power triggers. It does not prevent playing a Power or resolve/cancel one-time card effects. | Default 1 affected turn; maximum 2 turns. |
| **Strength** | Adds flat damage to Attack effects explicitly configured to scale with Strength. | Permanent until battle ends unless applied with an explicit duration; maximum 10 stacks. |

### Status resolution order
- Start of turn: reset the owner's Block and Energy as applicable, then resolve Regeneration, then start-of-turn Power triggers.
- Action: check Stun first. If not Stunned, check Freeze when an Attack action is committed.
- End of affected turn: Burn, then Poison, then end-of-turn Power triggers, then decrement timed statuses.
- Defeat check after each HP-changing event. The bounded on-defeat trigger window in §7 is the only exception to immediately ending ordinary resolution.
- Burn and Poison intentionally share the same v1 timing. They remain separate IDs for future counterplay and card identity.

## 6. Targeting and enemy intent

- Every card effect declares a target relative to its actor: Self, Single Enemy, All Enemies, or Random Enemy.
- The first prototype has one enemy, but target declarations remain explicit for future multi-enemy encounters.
- Enemy intent is deterministic and visible before the player ends their turn.
- Each enemy definition supplies maximum HP and a non-empty ordered list of intents. Each intent has an ID, a player-readable label, a kind (`attack` or `other`), and one or more typed effects.
- The enemy uses intents in listed order, then loops to the first intent. There is no hidden random intent selection in the first prototype.
- Freeze cancels only an intent whose kind is `attack`. Stun skips the current intent regardless of kind. A cancelled or skipped intent is still consumed and the sequence advances.
- Example intents: Attack for N, Apply Burn N, Gain Block N, Prepare Power. Intent text is presentation only; the intent's typed effects are authoritative.
- Boss-specific intent patterns can use longer deterministic sequences, but do not add exceptions to the shared resolution rules.

## 7. Permanent powers and trigger safety

- A Power's Energy cost is paid before its entry effects resolve.
- Resolve a Power's one-time entry effects first. Emit the `after_card_played` event to Powers that were already active before this card was committed. Then register the newly played Power's passive triggers if its entry effects completed and the battle is still active. A Power does not trigger itself on the same play.
- A Power with the same ID cannot be activated twice in one battle. If already active, it cannot be played and remains in hand.
- Active Powers resolve in activation order; triggers within one Power resolve in declaration order.
- Each trigger must define an event and an explicit limit: once per turn, once per battle, or a numeric per-turn cap. Unbounded `per_event` triggers are invalid.
- Supported v1 events: `player_turn_start`, `player_turn_end`, `enemy_turn_start`, `enemy_turn_end`, `after_card_played`, `after_block_gained`, `after_damage_dealt`, and `after_enemy_defeated`. These triggers belong to the player's Powers: `after_card_played` is emitted for resolved player cards, `after_block_gained` when the player gains Block, `after_damage_dealt` when the player actually removes enemy HP, and `after_enemy_defeated` when the enemy reaches 0 HP.
- A cancelled card due to Freeze counts toward the 30-card limit but does not emit `after_card_played`, because its card effects did not resolve.
- Silence suppresses passive Power triggers while active; it does not remove Powers or cancel one-time card effects.
- Trigger events use a FIFO queue. Events created by a trigger are appended to the queue; process each queued event at most once.
- Hard safety cap: at most 20 trigger-effect resolutions may occur from one root action/event. If the cap is reached, stop processing the remaining trigger queue, record a debug warning, and continue the battle without rolling back already resolved effects.
- If an enemy is defeated, resolve only the bounded `after_enemy_defeated` triggers caused by that lethal event before showing victory. Do not execute later enemy intents or unrelated queued enemy actions.
- Trigger counters reset at the start of the relevant turn or battle according to the trigger's declared limit.

## 8. Deck and card-data contract

- The starting battle deck contains 12 cards. Its exact proposed composition and the recruitment loop are specified in [Starter Deck & Card Recruitment v1](starter-deck-and-recruitment-v1.md). The player expands it gradually through card recruitment and collection progression.
- The battle deck may grow from 12 to a hard maximum of 30 cards; 30 is an upper limit, not a required target.
- Newly recruited cards enter the permanent collection first. The player chooses whether to add them to the battle deck, replacing or expanding the deck between battles.
- Cards selected for the initial 12-card deck must each cost 3 Energy or less. This restriction does not apply to the full card catalog.
- The first Battle Engine milestone may use a small, explicitly validated test deck. Do not block the engine on implementing all 42 roster concepts.
- Current duplicate limits in `src/engine/cardRules.ts` are provisional: Common 3, Rare 3, Epic 2, Legendary 1, Mythic 1.
- Owned collection is permanent. A run deck is a temporary selection/state and must never overwrite ownership.
- Battle draw/discard/exhaust piles are temporary battle state.
- Cards exhausted by an effect leave the battle and do not return through discard reshuffling.

### Current schema mismatch — do not silently paper over it

The current `CardDefinition` contains `hp`, `attack`, `def`, optional `block`, and `effectText`. Existing mock entries use these inconsistently. The UI currently displays those values, but the action-card combat model must not infer runtime rules from them.

**Required migration direction:**
- Add typed effect payloads and runtime validation before implementing card resolution.
- Keep legacy `hp` / `attack` / `def` as display-only compatibility fields during migration. Do not use them in combat calculations.
- Do not parse `effectText`; it is player-facing copy only.
- Route every Energy gain through the single shared Energy grant function in §3.
- Model HP costs with an explicit `lose_hp` effect and a minimum-remaining-HP rule, not as ordinary attack damage.
- Add explicit status duration data where a card needs a duration other than the glossary default.
- Enemy intents use typed effects and an explicit `attack` / `other` kind; never execute intent prose.
- Add schema validation so invalid targets, missing values, negative costs, unsupported effects, and unbounded triggers are rejected.
- Unsupported roster concepts (for example, Block retention, damage scaling from current Block, choice effects, and reactive damage) must be deferred or added to the schema deliberately. Do not approximate them with unrelated fields.

This is an approved design contract only. No source code has been changed in this review branch.

## 9. Minimum test matrix

Before calling the battle prototype playable, add deterministic tests for:

1. Opening hand is exactly 5 when the deck contains at least 5 cards.
2. First player turn starts with exactly 3 Energy and no extra draw; every later turn refills to exactly 3 and draws exactly 1.
3. Energy gains from cards, Powers, delayed effects, refunds, and future Wellspring all use the shared grant function.
4. Bonus Energy is capped at +4 per player turn; spending never reopens the cap; no Energy carries over.
5. A card cannot be played without enough Energy, a valid target, or remaining card-play capacity.
6. The 30-card limit counts 0-cost cards, Powers, auto-played cards, and Freeze-cancelled committed plays.
7. Attack / Skill / Spell resolve once and go to discard; Power remains active.
8. A Power with the same ID cannot be activated twice.
9. Power entry effects resolve before its passive triggers are registered.
10. Damage consumes Shield, then Block, then HP; true damage bypasses both.
11. Burn and Poison bypass Shield and Block and tick at end of the affected combatant's turn.
12. Multi-hit damage consumes Shield / Block separately per hit.
13. Weak and Vulnerable use the documented order and rounding.
14. Player and enemy Block reset at the start of their own next turn, not before the opponent's turn.
15. Freeze cancels the next Attack only; a player card still costs Energy and is discarded.
16. Stun skips the next action turn but does not suppress status ticks or turn-boundary triggers.
17. Regeneration resolves at start of turn and cannot exceed Max HP.
18. Weak, Vulnerable, and Silence durations decrement after the affected combatant's end-of-turn effects.
19. Draw reshuffles discard only when draw pile is empty; empty piles do not cause fatigue damage.
20. Hand limit is enforced consistently.
21. Enemy intents are visible, deterministic, consumed when cancelled/skipped, and advance in order.
22. Defeat stops ordinary remaining actions; bounded on-defeat triggers resolve before victory.
23. Trigger loops stop at 20 effect resolutions per root action/event and are logged.
24. Self HP costs respect minRemaining and do not trigger damage-based Powers.
25. Invalid effect payloads, targets, status IDs, Energy gains, and trigger limits fail validation.
26. Ending an Adventure run never removes permanent collection ownership.

## 10. Out of scope for v1

- Summoned creatures or a board of units
- PvP / multiplayer / matchmaking
- Backend authority, accounts, cloud saves
- Equipment, relics, card evolution, crafting
- Multiple enemies and complex targeting UI
- Real-time combat or animation-driven rules
- Boss exceptions beyond visible intents

These features can be planned after the single-enemy battle loop is deterministic and tested.
