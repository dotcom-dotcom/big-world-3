# Combat Rules v1.0 — First Playable Prototype

**Status:** Combat direction A approved by the Product Owner on 2026-12-15; detailed mechanics remain a proposed v1 rules contract pending final review. This document deliberately chooses a small, deterministic ruleset so the first battle can be implemented and tested without hidden interactions.  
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
1. Set player and enemy HP to their configured starting values.
2. Shuffle the player's 30-card deck.
3. Draw 5 cards.
4. Set player energy to 3.
5. Set player Block to 0.
6. Reveal the enemy's first intent.

### Player turn
1. **Start-of-turn effects:** resolve player Regeneration and other explicitly defined start triggers.
2. **Energy:** gain 1 energy, up to a maximum of 10. On the very first player turn, retain the initial 3 energy; do not grant an extra energy before the opening hand is played.
3. **Draw:** draw 1 card, subject to the hand limit.
4. **Play:** play any legal cards while energy and targets allow.
5. **End turn:** player chooses End Turn. Resolve end-of-player-turn effects, then enemy intent.

### Enemy turn
1. Resolve enemy start-of-turn effects.
2. Resolve its revealed intent unless prevented by Stun or Freeze.
3. Resolve enemy end-of-turn damage-over-time effects.
4. Expire or decrement statuses whose timing says they end now.
5. Reset the player's Block to 0.
6. Begin the next player turn and reveal the next enemy intent.

If a combatant is defeated at any point, stop the sequence immediately. Do not run later triggers after defeat.

### Energy and hand
- Opening energy: 3.
- At each player turn after the first: gain +1 energy, maximum 10.
- Playing a card spends its energy cost immediately.
- Energy cannot go below 0.
- Opening hand: 5 cards.
- Draw 1 card at the start of each player turn after the opening turn.
- Maximum hand size: 10. Excess drawn cards are discarded immediately, oldest drawn excess first.
- If the draw pile is empty, shuffle the discard pile to form a new draw pile. If both piles are empty, draw nothing. No fatigue damage in v1.
- Cards that create energy or draw cards must have explicit limits. No effect may resolve recursively without a hard cap.

## 4. Damage and defense

Use one shared damage pipeline for player and enemy attacks:

1. Start with the effect's printed base damage.
2. Add Strength (if the effect is an attack and Strength applies).
3. Apply Weak to the attacker: outgoing damage is reduced by 25%, rounded down, minimum 0.
4. Apply Vulnerable to the defender: each stack increases incoming attack damage by 25%, rounded down, up to 50% total.
5. Apply any explicitly stated card-specific modifier.
6. If the damage type is true damage, bypass Shield and Block. Otherwise, consume one Shield charge first (negating that entire damage instance); if no Shield is present, consume Block, then reduce HP by remaining damage.
7. Trigger "on damage" and "on hit" effects only if the relevant event actually occurred.

Additional rules:
- Spell damage is not automatically an Attack. It uses its own effect value and is affected by Weak/Vulnerable only when its rules text says it counts as attack damage. True damage bypasses Shield and Block.
- Multi-hit effects calculate each hit separately so Block is consumed hit by hit.
- Damage cannot reduce HP below 0.
- Healing cannot raise HP above Max HP.
- Block is not HP and does not count as healing.
- Block does not stack as a separate status; it is a numeric combatant resource.
- **DEF is not used in v1.** Do not use `def` as a second Block value or subtract it in an undocumented formula.

## 5. Status glossary

All durations are measured in the affected combatant's turns. Unless a card explicitly says otherwise, reapplying a status adds stacks up to the listed cap and refreshes its duration; it does not multiply duration.

| Status | v1 behavior | Default timing / limit |
| --- | --- | --- |
| **Burn** | At the end of the affected combatant's turn, lose HP equal to Burn stacks. Block does not prevent this damage. | Decrease by 1 stack after each tick; no duration field required. |
| **Poison** | At the end of the affected combatant's turn, take damage equal to Poison stacks. Block does not prevent this damage. | Decrease by 1 stack after each tick. |
| **Freeze** | Cancels the affected combatant's next attack action: for the player, the next Attack card played is cancelled without spending energy or consuming the card; for an enemy, its next attack intent is cancelled. It does not prevent Skills, Spells, draw, energy gain, or status ticks. | Consumed when it cancels one attack action. |
| **Stun** | Skips the affected combatant's next full turn. Start/end turn status ticks still resolve. | Consumed after the skipped turn. |
| **Block** | Temporary buffer that absorbs direct damage before HP. | Player Block resets at the end of the player's turn; enemy Block resets at the end of the enemy's turn unless an effect says retain. |
| **Shield** | Negates the next instance of direct damage completely, then is removed. Does not negate Burn/Poison ticks. | One charge per stack; maximum 3 charges. |
| **Regeneration** | Heal HP equal to stacks at the start of the affected combatant's turn. | Decrease by 1 stack after healing. |
| **Weak** | Outgoing attack damage reduced by 25% per stack, rounded down. | Default 2 affected turns; refresh duration on reapplication; maximum 2 stacks (maximum 50% reduction). |
| **Vulnerable** | Incoming attack damage increased by 25% per stack, rounded down. | Default 2 affected turns; refresh duration on reapplication; maximum 2 stacks (maximum 50% increase). |
| **Silence** | Prevents the affected combatant from activating Power triggers. Does not prevent Attack, Skill, or Spell cards/actions. | Default 1 affected turn; refresh duration, maximum 2 turns. |
| **Strength** | Adds flat damage to qualifying Attack effects. | Default until battle ends unless an effect says "this turn"; does not stack duration. |

**Important:** Burn and Poison are separate named effects but share the same simple damage-over-time timing in v1. If the team later wants different counterplay, change the glossary and tests together.

### Status resolution order
- Start of turn: Regeneration, then start triggers (unless explicitly suppressed).
- Action: Freeze / Stun checks before the action resolves.
- End of affected turn: Burn, then Poison, then end triggers.
- Status decay: after that status has resolved for the turn.
- Defeat check after each damage or healing event.

## 6. Targeting and enemy intent

- Every card effect must declare a target: Self, Single Enemy, All Enemies, or Random Enemy.
- In the first PvE prototype there is one enemy, but keep target declarations explicit so multi-enemy encounters can be added later.
- Enemy intent must be visible before the player ends their turn.
- Intent examples: Attack for N, Apply Burn N, Gain Block N, Prepare Power.
- If the enemy is Frozen or Stunned, its intent is prevented according to the status rules; do not silently execute it.
- Boss-specific intent patterns are future content, not an excuse to add exceptions to the core rules prematurely.

## 7. Permanent powers and trigger safety

- A Power enters the active-power list after its energy cost is paid.
- A Power's entry effect resolves once, then its passive trigger becomes active.
- Each trigger must define its timing and limit: once per turn, once per card, once per battle, or a numeric cap.
- A trigger caused by another trigger cannot recursively trigger itself unless explicitly designed and tested.
- Trigger resolution uses a queue. Process each event once; reject or stop any chain exceeding a defensive maximum (proposed 20 queued events per player action) and log the event for debugging.
- Silence suppresses passive Power triggers for the duration of Silence; it does not remove active Powers.

## 8. Deck and card-data contract

- Standard deck size target: 30 cards.
- Current duplicate limits in `src/engine/cardRules.ts` are provisional: Common 3, Rare 3, Epic 2, Legendary 1, Mythic 1.
- Owned collection is permanent. A run deck is a temporary selection/state and must never overwrite ownership.
- Battle draw/discard/exhaust piles are temporary battle state.
- Cards exhausted by an effect leave the battle and do not return through discard reshuffling.

### Current schema mismatch — do not silently paper over it

The current `CardDefinition` contains `hp`, `attack`, `def`, optional `block`, and `effectText`. Existing mock entries use these inconsistently (for example, some Skill cards store Block in `def`, while some Spell cards store damage in `attack`). The UI currently displays those values as card stats, but the proposed v1 combat model is action-card based.

**Recommended implementation migration:**
- Keep `hp`, `attack`, and `def` out of the runtime combatant calculation for v1.
- Introduce a typed effect payload (for example: damage, gainBlock, heal, draw, applyStatus, cleanse, gainEnergy, addPower) rather than deriving mechanics from stat fields or parsing `effectText`.
- Use `block` only as a temporary Block amount for an effect until effect payloads replace it.
- Mark legacy `hp` / `attack` / `def` as display-only compatibility fields during migration, then remove them after the UI and data are migrated together.
- Do not parse human-readable `effectText` to execute combat logic. It is presentation copy only.
- Add schema validation so invalid targets, missing values, negative costs, and unbounded triggers are rejected.

This is a proposed migration path, not a request to change code in this documentation task.

## 9. Minimum test matrix

Before calling the battle prototype playable, add deterministic tests for:

1. Opening hand is exactly 5 when the deck contains at least 5 cards.
2. First player turn starts with 3 energy; second turn gains exactly 1; energy never exceeds 10.
3. A card cannot be played without enough energy or a valid target.
4. Attack / Skill / Spell go to discard after resolving; Power stays active.
5. A Power with the same ID cannot be activated twice.
6. Damage consumes Block before HP.
7. Multi-hit damage consumes Block per hit.
8. Weak and Vulnerable use the documented rounding order.
9. Burn and Poison tick at end of affected turn and bypass Block.
10. Freeze prevents one action; Stun skips one full turn.
11. Regeneration resolves at start of turn and cannot exceed Max HP.
12. Shield negates one direct damage instance but not damage-over-time.
13. Draw reshuffles discard only when draw pile is empty; empty piles do not cause fatigue damage.
14. Hand limit is enforced consistently.
15. Defeat immediately stops remaining triggers and actions.
16. Trigger loops are capped and logged.
17. Ending an Adventure run never removes permanent collection ownership.

## 10. Out of scope for v1

- Summoned creatures or a board of units
- PvP / multiplayer / matchmaking
- Backend authority, accounts, cloud saves
- Equipment, relics, card evolution, crafting
- Multiple enemies and complex targeting UI
- Real-time combat or animation-driven rules
- Boss exceptions beyond visible intents

These features can be planned after the single-enemy battle loop is deterministic and tested.
