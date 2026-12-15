# Battle Engine Runtime v1

**Status:** Deterministic single-enemy engine implemented on branch `feat/battle-engine-v1`; this is a code milestone, not a playable UI release.
**Design authority:** Combat Rules v1.1, Card Effect Data Contract v1.1, and Combat Resolution Clarifications v1.
**Scope:** One player hero versus one enemy. No React dependencies inside the engine.

## 1. Runtime modules

| File | Responsibility |
|---|---|
| `src/types/cardEffects.ts` | Typed card effects, Power triggers, enemy intents, and card definitions. |
| `src/types/combat.ts` | Serializable battle state and setup contracts. |
| `src/data/cardCatalogue.ts` | Runtime copy of the approved 70-card typed catalogue. The docs catalogue remains the design reference. |
| `src/data/starterDeck.ts` | Exact 12-card opening deck and validation result. |
| `src/data/qaEnemyFixtures.ts` | Five deterministic test-only enemy fixtures. |
| `src/engine/combat/validateCombatData.ts` | Card, enemy, intent, and 12–30 card deck validation. |
| `src/engine/combat/energy.ts` | 3 base Energy and shared +4 bonus cap. |
| `src/engine/combat/damage.ts` | Attack/Spell/True damage pipeline, Shield, Block, and HP. |
| `src/engine/combat/statuses.ts` | Status caps, application, ticks, regeneration, durations, and cleanse. |
| `src/engine/combat/powerQueue.ts` | Power event eligibility, usage keys, limits, and 20-resolution cap. |
| `src/engine/combat/battleEngine.ts` | Battle initialization, card play, turn transitions, enemy intent resolution, and terminal state. |
| `src/engine/combat/index.ts` | Public engine exports. |
| `tests/combat/*.test.js` | Node built-in tests for deterministic engine behavior. |

## 2. Minimal API example

```ts
import {
  createBattle,
  playCard,
  endPlayerTurn,
  getCurrentEnemyIntent,
} from './src/engine/combat/index.ts';
import { cardDefinitionsV1 } from './src/data/cardCatalogue.ts';
import { STARTER_DECK_IDS } from './src/data/starterDeck.ts';
import { qaEnemyFixtures } from './src/data/qaEnemyFixtures.ts';

let battle = createBattle({
  playerMaxHp: 50,
  enemy: qaEnemyFixtures[0],
  cards: cardDefinitionsV1,
  deck: STARTER_DECK_IDS,
  randomSeed: 12345,
});

const intent = getCurrentEnemyIntent(battle, qaEnemyFixtures[0]);
const result = playCard(battle, battle.hand[0], cardDefinitionsV1);
battle = result.state;

// After the player has finished choosing cards:
battle = endPlayerTurn(battle, qaEnemyFixtures[0], cardDefinitionsV1);
```

- `createBattle` validates the catalogue, enemy and deck, shuffles deterministically from `randomSeed`, and draws five cards.
- `playCard` returns a new state plus `played`, `cancelledByFreeze`, and an optional rejection reason. Rejected plays do not spend Energy or consume Freeze.
- `endPlayerTurn` resolves player end effects, the enemy turn, enemy end effects, then begins the next player turn if the battle remains active.
- `getCurrentEnemyIntent` returns the currently visible deterministic intent.
- The engine does not mutate the supplied battle state; public actions clone it before applying transitions.

## 3. Implemented rules

- 12–30 card deck validation and rarity copy limits.
- 5-card opening hand, 1 draw at each later player turn, 10-card hand cap, discard reshuffle.
- 3 base Energy and +4 bonus Energy through one shared grant function.
- 30 committed player card plays per turn, including Freeze-cancelled Attacks.
- Attack/Skill/Spell discard; Power activation once per ID per battle.
- Block reset at owner's next turn start; Shield consumes one direct hit.
- Attack modifier order, Spell/True damage, multi-hit hit-by-hit resolution.
- Burn, Poison, Freeze, Stun, Shield, Regeneration, Weak, Vulnerable, Silence, Strength.
- Deterministic enemy intent cycling; Freeze-cancelled and Stun-skipped intents advance once.
- Power FIFO processing, activation order, per-trigger limits, Silence checks, and bounded resolution.
- Burn/Poison ticks do not emit `after_damage_dealt`; lethal enemy status ticks can still open the bounded defeat window.
- Player defeat takes precedence; victory/defeat ends ordinary resolution.

## 4. Known limitations — not yet a playable game

- No battle screen, card-hand UI, target UI, animation, audio, or accessibility pass.
- No backend, account persistence, save/load, Adventure rewards, or multiplayer.
- One enemy only. `all_enemies` and `random_enemy` targets resolve to the sole opponent in this prototype.
- Enemy Powers, enemy draw/Energy, summon/creature mechanics, Wellspring, and multi-enemy encounters are not implemented.
- No production enemy roster or balance simulation; QA enemy numbers are fixtures only.
- UI integration and end-to-end browser playtesting remain separate milestones.

## 5. Verification

Run locally with Node 26+:

```bash
npm test
npm run build
npm run lint
```

The first CI verification on this branch passed all three commands. At that checkpoint the automated suite contained 16 tests; it does not yet represent full automated coverage of QA-001–QA-042. The remaining scenarios still need explicit test mapping and implementation review.

## 6. Fixture reconciliation

The QA aggressor's former `windup` intent was described as a no-op, while QA-029 requires empty enemy intents to be rejected. The runtime fixture therefore represents Wind Up as a test-only gain of 1 Block, making the intent valid typed data without adding a new effect kind. This is a fixture-only adjustment, not production enemy balance.
