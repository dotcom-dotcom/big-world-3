# Card Effect Data Contract v1 — Implementation Proposal

**Status:** Proposed interface contract; not yet implemented.  
**Purpose:** Replace ambiguous numeric card stats and prose-parsed effects with explicit, typed game data.  
**Compatibility:** Designed around the current `CardDefinition` and the combat rules in `docs/combat-rules-v1.md`.

## 1. Design principles

- The game engine executes structured effect data, never `effectText`.
- `effectText` is player-facing copy only.
- Every effect declares its target and numeric values explicitly.
- Effects resolve in array order.
- Persistent Power triggers are separate from one-time play effects.
- Every repeating trigger has a clear limit and deterministic timing.
- Unknown effect types must fail validation rather than silently do nothing.

## 2. Proposed TypeScript shape

The following is a design target, not code to paste without checking the current implementation:

~~~ts
export type EffectTarget =
  | 'self'
  | 'single_enemy'
  | 'all_enemies'
  | 'random_enemy';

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

export type CardEffect =
  | {
      kind: 'damage';
      target: Exclude<EffectTarget, 'self'>;
      amount: number;
      damageType: 'attack' | 'spell' | 'true';
      hits?: number;
      scalesWithStrength?: boolean;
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

export interface PowerTrigger {
  event:
    | 'player_turn_start'
    | 'player_turn_end'
    | 'enemy_turn_start'
    | 'enemy_turn_end'
    | 'after_card_played'
    | 'after_block_gained'
    | 'after_enemy_defeated'
    | 'after_damage_dealt';
  limit: {
    type: 'once_per_turn' | 'once_per_battle' | 'per_event';
    max?: number;
  };
  effects: CardEffect[];
}

export interface CardDefinitionV1 {
  id: string;
  name: string;
  element: ElementType;
  rarity: RarityType;
  cardType: CardType;
  energyCost: number;
  target: EffectTarget;
  effects: CardEffect[];
  powerTriggers?: PowerTrigger[];
  effectText: string;
  loreText: string;
}
~~~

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
  target: 'single_enemy',
  effects: [
    { kind: 'damage', target: 'single_enemy', amount: 7, damageType: 'attack', scalesWithStrength: true },
    { kind: 'apply_status', target: 'single_enemy', status: 'burn', stacks: 2 }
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
  target: 'self',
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
  target: 'self',
  effects: [
    { kind: 'damage', target: 'self', amount: 3, damageType: 'true' },
    { kind: 'gain_energy', target: 'self', amount: 2 },
    { kind: 'draw', target: 'self', amount: 2 }
  ],
  effectText: 'Lose 3 HP. Gain 2 Energy and draw 2 cards.',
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
  target: 'self',
  effects: [],
  powerTriggers: [
    {
      event: 'after_card_played',
      limit: { type: 'once_per_turn' },
      effects: [
        { kind: 'apply_status', target: 'single_enemy', status: 'burn', stacks: 1 }
      ]
    }
  ],
  effectText: 'The first card you play each turn applies 1 Burn to the enemy.',
  loreText: 'A coal from the first dawn still beats beneath the ash.'
}
~~~

## 4. Validation requirements

Reject a card definition when:
- `id` is empty or duplicated.
- `energyCost` is not an integer from 0 to 10.
- An effect amount, hit count, stack count, or cleanse count is negative, zero where zero is invalid, non-finite, or above a documented safety maximum.
- The target is incompatible with the effect kind (for example, `gain_block` targeting an enemy in v1).
- A damage effect has no damage type.
- A Power has no trigger and no meaningful entry effect.
- A non-Power defines passive triggers.
- A trigger has no event, no limit, or no effects.
- An effect references an unknown status or power ID.
- The card's visible effectText contradicts the structured effects (review/test requirement; do not attempt to parse prose to validate semantics).

Suggested safety caps for the first prototype:
- Damage, Block, healing, draw, and energy values: 0–30 per effect.
- Status stacks: 0–10 per application.
- Multi-hit count: 1–5.
- Effects per card: at most 8.
- Power triggers per card: at most 4.
- Effects per trigger resolution chain: at most 20 events (see combat rules).

These are guardrails against accidental runaway values, not a final balance target.

## 5. Migration plan

1. Add the new types and a validator without deleting legacy fields.
2. Convert the mock cards to explicit `effects` and `powerTriggers`.
3. Update the Collection UI to display the right presentation values from effect data or a dedicated display summary.
4. Implement the battle engine against typed effects.
5. Add tests for every effect kind and invalid payload.
6. Remove legacy `hp`, `attack`, `def`, and `block` fields only after no UI or saved data depends on them.

Do not perform a big-bang schema replacement in the same task as building the battle screen. Keep the migration reviewable and reversible.

## 6. Open decisions

- Whether `true` damage should bypass Block (proposed yes) and Shield (proposed yes).
- Whether a Power's entry effects resolve before its trigger is registered (proposed yes).
- Whether draw effects can exceed the hand limit (proposed no; overflow is discarded immediately).
- Whether future summon/unit cards require a separate `unit` type and board model (proposed yes, separate milestone).
