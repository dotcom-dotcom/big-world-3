# Card Effect Data Contract v1.1 — Implementation Proposal

**Status:** Proposed typed contract for the first deterministic battle prototype; not implemented.  
**Depends on:** `docs/combat-rules-v1.md`.  
**Implementation owner:** Antigravity, after Product Owner approval.  
**Purpose:** Replace ambiguous numeric card stats and prose-parsed effects with explicit, validated game data.

## 1. Design principles

- The engine executes structured effect data, never `effectText`.
- `effectText` and `loreText` are presentation copy only.
- Each effect declares its target and all values that affect resolution.
- Effects resolve in array order.
- Power entry effects and persistent triggers are separate.
- Every trigger has a bounded activation limit.
- Every Energy gain uses the shared `grantEnergy` function defined in the Combat Rules.
- Unknown effect types, status IDs, targets, and trigger events fail validation; they never silently do nothing.
- The first Battle Engine may use a small tested subset of the 42-card roster. Do not expand the schema to support every proposed card before the core battle loop is stable.

## 2. Core types

The following is a design target, not code to paste without checking the current implementation.

~~~ts
export type EffectTarget =
  | 'self'
  | 'single_enemy'
  | 'all_enemies'
  | 'random_enemy';

export type DamageTarget = 'single_enemy' | 'all_enemies' | 'random_enemy';

export type StatusId =
  | 'burn'
  | 'poison'
  | 'freeze'
  | 'stun'
  | 'shield'
  | 'regeneration'
  | 'weak'
  | 'vulnerable'
  | 'silence'
  | 'strength';

export type DamageType = 'attack' | 'spell' | 'true';

export type CardEffect =
  | {
      kind: 'damage';
      target: DamageTarget;
      amount: number;
      damageType: DamageType;
      hits: number;
      scalesWithStrength: boolean;
      affectedByWeak: boolean;
      affectedByVulnerable: boolean;
    }
  | {
      kind: 'lose_hp';
      target: 'self';
      amount: number;
      minRemaining: number;
    }
  | {
      kind: 'gain_block';
      target: 'self';
      amount: number;
    }
  | {
      kind: 'heal';
      target: 'self';
      amount: number;
    }
  | {
      kind: 'draw';
      target: 'self';
      amount: number;
    }
  | {
      kind: 'gain_energy';
      target: 'self';
      amount: number;
    }
  | {
      kind: 'apply_status';
      target: EffectTarget;
      status: StatusId;
      stacks: number;
      durationTurns?: number;
    }
  | {
      kind: 'cleanse';
      target: 'self';
      count: number;
    }
  | {
      kind: 'add_power';
      target: 'self';
      powerId: string;
    };

export type PowerEvent =
  | 'player_turn_start'
  | 'player_turn_end'
  | 'enemy_turn_start'
  | 'enemy_turn_end'
  | 'after_card_played'
  | 'after_block_gained'
  | 'after_damage_dealt'
  | 'after_enemy_defeated';

export type TriggerLimit =
  | { type: 'once_per_turn' }
  | { type: 'once_per_battle' }
  | { type: 'max_per_turn'; max: number };

export interface PowerTrigger {
  event: PowerEvent;
  limit: TriggerLimit;
  effects: CardEffect[];
}

export interface CardDefinitionV1 {
  id: string;
  name: string;
  element: ElementType;
  rarity: RarityType;
  cardType: CardType;
  energyCost: number;
  effects: CardEffect[];
  powerTriggers?: PowerTrigger[];
  effectText: string;
  loreText: string;
}

export interface EnemyIntentV1 {
  id: string;
  label: string;
  kind: 'attack' | 'other';
  effects: CardEffect[];
}

export interface EnemyDefinitionV1 {
  id: string;
  name: string;
  maxHp: number;
  intents: EnemyIntentV1[];
}
~~~

### Damage defaults and validation

Damage modifiers are explicit booleans rather than inferred from card prose:
- `attack` damage normally sets `scalesWithStrength`, `affectedByWeak`, and `affectedByVulnerable` to `true`.
- `spell` damage sets all three to `false` in v1.
- `true` damage sets all three to `false` and bypasses Shield and Block.
- A card may deliberately choose a different combination only if its design is documented and tested. True damage must never enable these modifiers.

The `hits` field is required and must be an integer from 1 to 5. A single-hit effect uses `hits: 1`.

## 3. Example card payloads

### Ember Slash — Attack

~~~ts
{
  id: 'fire-ember-slash',
  name: 'Ember Slash',
  element: 'fire',
  rarity: 'common',
  cardType: 'attack',
  energyCost: 1,
  effects: [
    {
      kind: 'damage',
      target: 'single_enemy',
      amount: 7,
      damageType: 'attack',
      hits: 1,
      scalesWithStrength: true,
      affectedByWeak: true,
      affectedByVulnerable: true
    },
    {
      kind: 'apply_status',
      target: 'single_enemy',
      status: 'burn',
      stacks: 2
    }
  ],
  effectText: 'Deal 7 damage. Apply 2 Burn.',
  loreText: 'Forged in the first spark of the Emberwood.'
}
~~~

### Tidal Ward — Skill

~~~ts
{
  id: 'water-tidal-ward',
  name: 'Tidal Ward',
  element: 'water',
  rarity: 'common',
  cardType: 'skill',
  energyCost: 1,
  effects: [
    { kind: 'gain_block', target: 'self', amount: 8 },
    { kind: 'draw', target: 'self', amount: 1 }
  ],
  effectText: 'Gain 8 Block. Draw 1 card.',
  loreText: 'The river bends rather than breaks against iron.'
}
~~~

### Shadow Pact — Spell

~~~ts
{
  id: 'dark-shadow-pact',
  name: 'Shadow Pact',
  element: 'dark',
  rarity: 'rare',
  cardType: 'spell',
  energyCost: 0,
  effects: [
    { kind: 'lose_hp', target: 'self', amount: 3, minRemaining: 1 },
    { kind: 'gain_energy', target: 'self', amount: 2 },
    { kind: 'draw', target: 'self', amount: 2 }
  ],
  effectText: 'Lose 3 HP. Gain up to 2 Energy and draw 2 cards.',
  loreText: 'The abyss always pays in full, if you pay first.'
}
~~~

### Inferno Heart — Power

~~~ts
{
  id: 'fire-inferno-heart',
  name: 'Inferno Heart',
  element: 'fire',
  rarity: 'epic',
  cardType: 'power',
  energyCost: 2,
  effects: [],
  powerTriggers: [
    {
      event: 'after_card_played',
      limit: { type: 'once_per_turn' },
      effects: [
        {
          kind: 'apply_status',
          target: 'single_enemy',
          status: 'burn',
          stacks: 1
        }
      ]
    }
  ],
  effectText: 'The first card you play each turn applies 1 Burn to the enemy.',
  loreText: 'A coal from the first dawn still beats beneath the ash.'
}
~~~

### Enemy intent — Ashfang's Claw

~~~ts
{
  id: 'ashfang',
  name: 'Ashfang',
  maxHp: 45,
  intents: [
    {
      id: 'claw',
      label: 'Claw — 7 damage',
      kind: 'attack',
      effects: [
        {
          kind: 'damage',
          target: 'single_enemy',
          amount: 7,
          damageType: 'attack',
          hits: 1,
          scalesWithStrength: true,
          affectedByWeak: true,
          affectedByVulnerable: true
        }
      ]
    },
    {
      id: 'ember-breath',
      label: 'Ember Breath — apply 2 Burn',
      kind: 'other',
      effects: [
        {
          kind: 'apply_status',
          target: 'single_enemy',
          status: 'burn',
          stacks: 2
        }
      ]
    }
  ]
}
~~~

## 4. Validation requirements

Reject a card or enemy definition when:
- An ID is empty or duplicated.
- A card Energy cost is not an integer from 0 to 10.
- An effect amount, hit count, stack count, duration, cleanse count, or trigger maximum is not an allowed positive integer or exceeds its documented safety cap.
- A target is incompatible with the effect kind (for example, `gain_block` targeting an enemy in v1). Damage effects must target an enemy; self HP costs use `lose_hp`, not `damage`.
- A damage effect omits any required modifier boolean or has an invalid damage type.
- A true-damage effect enables Strength, Weak, or Vulnerable modifiers.
- A `lose_hp` effect has `minRemaining` below 1 or above the combatant's configured Max HP.
- A Power has neither a meaningful entry effect nor at least one valid trigger.
- A non-Power defines passive triggers.
- A trigger has no supported event, valid limit, or effects.
- A `max_per_turn` trigger has no positive integer `max`.
- An effect references an unknown status or Power ID.
- An enemy has no intents, an intent has no effects, or an intent kind is missing.
- An enemy intent uses player-only effects (`draw`, `gain_energy`, or `add_power`) in v1. An enemy Attack intent must contain at least one `damageType: 'attack'` effect targeting `single_enemy`.
- A card's visible `effectText` contradicts its structured effects. This is a review/test requirement; do not parse prose to validate semantics.

Suggested safety caps for the first prototype:
- Damage, Block, healing, draw, and Energy request: 1–30 per effect.
- HP loss: 1–30 per effect.
- Status stacks: 1–10 per application, subject to each status's lower runtime cap.
- Timed duration: 1–5 affected turns.
- Multi-hit count: 1–5.
- Effects per card or enemy intent: at most 8.
- Power triggers per card: at most 4.
- Effects per trigger: at most 8.
- Trigger-effect resolutions from one root action/event: at most 20, per Combat Rules §7.

These are safety limits, not balance targets. The shared Energy function may grant less than the requested amount when the +4 turn cap is nearly reached; the card's other valid effects still resolve.

## 5. Resolution rules

- Effects resolve in array order. If the actor is defeated by an effect, stop the remaining effects except the bounded on-defeat trigger window.
- `lose_hp` is a cost, not damage: it bypasses Shield and Block, cannot reduce HP below `minRemaining`, and does not emit damage events. If the cost cannot be paid while respecting `minRemaining`, the card cannot be played.
- `gain_energy` always calls the shared `grantEnergy` function. No card, Power, enemy effect, or Wellspring code may write player Energy directly.
- `apply_status` uses the Combat Rules glossary defaults unless `durationTurns` is explicitly supplied. Explicit durations are valid only for Weak, Vulnerable, Silence, and temporary Strength. Burn, Poison, Freeze, Stun, Shield, and Regeneration use their own stack/consumption rules and reject a duration field.
- Runtime status caps are enforced even when a requested application would exceed them: Burn 10, Poison 10, Freeze 1, Stun 1, Shield 3, Regeneration 10, Weak 2, Vulnerable 2, Silence 2 turns, Strength 10.
- Draw effects obey the hand limit. Excess cards are discarded immediately.
- A non-Power card emits `after_card_played` only after all its effects resolve. For a Power, resolve entry effects, emit `after_card_played` to Powers that were active before this card was committed, then register the new Power's triggers. A Power never triggers itself on the same play.
- A card cancelled by Freeze does not emit `after_card_played`.
- Enemy intent effects resolve using the same effect executor as card effects, with targets interpreted relative to the enemy actor. In v1, enemy intents cannot draw cards, gain player Energy, or add Powers.
- An intent cancelled by Freeze or skipped by Stun is consumed; the enemy advances to the next listed intent.

## 6. Migration plan

1. Add the new types and runtime validator without deleting legacy fields.
2. Keep `hp`, `attack`, `def`, and optional `block` as display-only compatibility fields during migration; do not use them in combat calculations.
3. Convert a small starter/test deck to explicit `effects` and `powerTriggers`. Validate the starter deck costs are all 3 or less.
4. Add enemy definitions and deterministic intent fixtures.
5. Update the Collection UI to display presentation values from effect data or a dedicated display summary.
6. Implement the battle engine against typed effects and the shared Energy helper.
7. Add tests for every supported effect kind, every supported trigger event, invalid payloads, and enemy intent handling.
8. Convert the remaining roster cards in small batches. Defer unsupported effects rather than faking them with legacy stats.
9. Remove legacy fields only after no UI or saved data depends on them.

Do not perform a big-bang schema replacement in the same task as building the battle screen. Keep migration reviewable and reversible.

## 7. Explicitly deferred card mechanics

The current 42-card roster contains several concepts not represented by this minimum contract, including:
- Retaining a portion of Block into the next turn.
- Damage based on current Block or another changing combatant stat.
- Player choice between alternative effects.
- Reactive damage when Block is gained.
- Preventing a lethal hit.
- Conditional effects based on HP, status, or prior actions.
- Multi-target chaining beyond the current single-enemy prototype.

These effects need deliberate schema additions and tests before their cards are implemented. They are not reasons to delay the first deterministic battle loop.

## 8. Open implementation checks

- Confirm the actual runtime validator enforces all limits above.
- Confirm the selected Starter Deck has 30 cards and every card costs 3 or less.
- Confirm the first playable enemy has a valid deterministic intent sequence.
- Confirm every Energy gain source routes through one function.
- Confirm the 30-cards-per-turn hard limit is enforced by the engine, not only by UI.
