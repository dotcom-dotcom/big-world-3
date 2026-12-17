# First 42 Cards — Roster Draft v0.1

**Status:** Design draft only. Names, roles, and effect concepts are proposed for review; numeric balance is intentionally not locked.  
**Set target:** 42 cards, six per element.  
**Compatibility target:** The proposed typed-effect contract in `docs/card-effect-data-contract-v1.md`; current legacy `hp` / `attack` / `def` fields are display-only during migration.  
**Owner:** ChatGPT — Game Director & QA. **Review:** Gemini for visual identity. **Approval:** User. **Implementation:** Antigravity only after approval.

## Roster distribution

| Element | Common | Rare | Epic | Legendary | Mythic | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Fire | 2 | 2 | 1 | 0 | 1 | 6 |
| Water | 2 | 2 | 1 | 1 | 0 | 6 |
| Nature | 2 | 2 | 1 | 1 | 0 | 6 |
| Lightning | 2 | 1 | 1 | 1 | 1 | 6 |
| Earth | 2 | 2 | 1 | 1 | 0 | 6 |
| Light | 2 | 1 | 2 | 1 | 0 | 6 |
| Dark | 2 | 2 | 1 | 0 | 1 | 6 |
| **Total** | **14** | **12** | **8** | **5** | **3** | **42** |

## Element identities

- **Fire — Pressure:** Burn, escalating damage, risk/reward. Strong at ending fights; weaker at long defensive games.
- **Water — Control:** Block, Freeze, reactive defense, measured counterattacks.
- **Nature — Sustain:** Poison, healing, regeneration, gradual value and board endurance.
- **Lightning — Tempo:** multi-hit attacks, card draw, energy manipulation; powerful turns but fragile resource planning.
- **Earth — Fortification:** high Block, defensive scaling, retaliation, converting defense into offense.
- **Light — Protection / Purge:** shields, cleansing, Weak application, reliable recovery and team support.
- **Dark — Sacrifice / Corruption:** self-damage, discard or resource trade-offs, debuffs, high-impact finishers.

## Card roster

### Fire — Pressure
| ID | Name | Rarity | Type | Intended role / effect concept |
| --- | --- | --- | --- | --- |
| fire-ember-slash | Ember Slash | Common | attack | Low-cost direct hit; applies a small amount of Burn. |
| fire-cinder-guard | Cinder Guard | Common | skill | Gain a modest Block amount; next attack this turn gains a small bonus. |
| fire-flame-juggler | Ashen Duelist | Rare | attack | Attack twice; second hit gains value if the target is Burning. |
| fire-scorch-script | Scorching Sigil | Rare | spell | Apply Burn to all enemies; modest immediate damage. |
| fire-inferno-heart | Inferno Heart | Epic | power | Once each turn, the first Burn applied is increased. |
| fire-eternal-phoenix | The Eternal Phoenix | Mythic | spell | Signature comeback effect: damage all enemies, then heal based on enemies defeated or Burning. |

### Water — Control
| ID | Name | Rarity | Type | Intended role / effect concept |
| --- | --- | --- | --- | --- |
| water-river-parry | River Parry | Common | skill | Gain Block; reduce the next incoming hit slightly. |
| water-riptide-cut | Riptide Cut | Common | attack | Direct hit; bonus damage if the player gained Block this turn. |
| water-frostbind | Frostbind | Rare | spell | Apply Freeze or its agreed limited-action equivalent to one enemy. |
| water-tidal-ward | Tidal Ward | Rare | skill | Gain Block and draw a card. |
| water-glacier-mirror | Glacier Mirror | Epic | power | Whenever Block is gained, store a shard; release shards as damage at turn end. |
| water-leviathan-oath | Oath of the Deep | Legendary | power | Once per battle, prevent a lethal hit and Freeze the attacker. |

### Nature — Sustain
| ID | Name | Rarity | Type | Intended role / effect concept |
| --- | --- | --- | --- | --- |
| nature-thorn-whip | Thorn Whip | Common | attack | Direct hit; apply a small amount of Poison. |
| nature-sapling-ritual | Sapling Ritual | Common | skill | Gain a small amount of Block and Regeneration. |
| nature-spore-cloud | Spore Cloud | Rare | spell | Apply Poison to all enemies. |
| nature-elder-bloom | Elder Bloom | Rare | skill | Heal and cleanse one debuff; modest Block. |
| nature-wildheart-cycle | Wildheart Cycle | Epic | power | At turn start, heal a small amount if an enemy is Poisoned. |
| nature-worldroot-titan | Worldroot Guardian | Legendary | attack | Durable guardian; gains strength as Poison ticks or enemies fall. |

### Lightning — Tempo
| ID | Name | Rarity | Type | Intended role / effect concept |
| --- | --- | --- | --- | --- |
| lightning-arc-bolt | Arc Bolt | Common | attack | Two quick hits; rewards attacking a Weak or Vulnerable target. |
| lightning-static-step | Static Step | Common | skill | Gain a small amount of Block and draw a card. |
| lightning-chain-reaction | Chain Reaction | Rare | spell | Damage one enemy, then jump reduced damage to another. |
| lightning-thunderhead | Thunderhead | Epic | power | First card played each turn has a chance-free, fixed small tempo bonus; exact trigger to be tested. |
| lightning-storm-conduit | Storm Conduit | Legendary | power | Once per turn, gain a tightly capped energy or draw benefit; avoid infinite loops. |
| lightning-tempest-sovereign | Tempest Sovereign | Mythic | attack | High-tempo multi-hit finisher; gains a final strike when cards have been drawn this turn. |

### Earth — Fortification
| ID | Name | Rarity | Type | Intended role / effect concept |
| --- | --- | --- | --- | --- |
| earth-flint-bash | Flint Bash | Common | attack | Straightforward hit with a small bonus while protected by Block. |
| earth-stonewall | Stonewall | Common | skill | Gain reliable Block. |
| earth-granite-bastion | Granite Bastion | Rare | skill | Large Block; retain a capped portion into next turn. |
| earth-seismic-pulse | Seismic Pulse | Rare | spell | Deal damage based on a portion of current Block, then consume a defined amount. |
| earth-tectonic-slam | Tectonic Slam | Epic | attack | Heavy hit that scales with current Block. |
| earth-mountain-king | The Mountain King | Legendary | power | Convert a portion of unused Block into a defensive or offensive benefit at turn end. |

### Light — Protection / Purge
| ID | Name | Rarity | Type | Intended role / effect concept |
| --- | --- | --- | --- | --- |
| light-dawn-spark | Dawn Spark | Common | spell | Small reliable damage; slightly stronger against a debuffed enemy. |
| light-radiant-cover | Radiant Cover | Common | skill | Gain Block and remove a small amount of Weakness. |
| light-sunfire-aegis | Sunfire Aegis | Rare | skill | Gain Block and a temporary Strength-style bonus; define Strength consistently. |
| light-purifying-ray | Purifying Ray | Epic | spell | Damage one enemy and cleanse one player debuff. |
| light-choir-of-wardens | Choir of Wardens | Epic | power | First time each turn the player gains Block, gain a small additional amount. |
| light-celestial-edict | Celestial Edict | Legendary | spell | Deal solid damage, apply Weak, and gain Block; a flexible high-cost answer. |

### Dark — Sacrifice / Corruption
| ID | Name | Rarity | Type | Intended role / effect concept |
| --- | --- | --- | --- | --- |
| dark-umbral-cut | Umbral Cut | Common | attack | Basic damage; small bonus if the player has lost HP this combat. |
| dark-blood-price | Blood Price | Common | skill | Lose a small amount of HP to gain Block or draw; player chooses one. |
| dark-shadow-pact | Shadow Pact | Rare | spell | Pay HP to gain energy and draw; enforce a safe minimum-HP rule. |
| dark-grave-whisper | Grave Whisper | Rare | spell | Apply Weak and a small damage-over-time effect. |
| dark-void-eater | Void Eater | Epic | power | When an enemy is defeated, gain a limited resource or heal a little. |
| dark-void-reaper | Void Reaper | Mythic | attack | Heavy finisher; on a kill, heal and draw, with once-per-turn/battle limits as needed. |

## Rules and data alignment before implementation

The Product Owner approved action-card combat direction A on 2026-12-15:
- The player hero fights one enemy directly.
- Attack, Skill, Spell, and Power cards are actions, not summoned units.
- Attack / Skill / Spell resolve once and are discarded; Power remains active for the battle.
- Card mechanics must use typed effects; `effectText` is display copy only.
- Base Energy refills to 3 every player turn; bonus Energy is capped at +4 per turn through one shared grant function.
- Starter Deck cards must cost 3 Energy or less. Higher costs remain allowed in the full catalog.
- A hard limit of 30 cards played per player turn is planned for the Battle Engine.

The following remain implementation requirements rather than open combat-direction decisions:

1. **Typed effects:** migrate cards away from legacy `hp`, `attack`, `def`, and `block` fields as sources of combat logic. Keep those fields display-only during migration.
2. **Status timing:** implement the exact timing, stack caps, and durations in `docs/combat-rules-v1.md`.
3. **Power triggers:** every trigger needs an explicit event and limit; all chains must obey the 20-resolution safety cap.
4. **Enemy intents:** use typed, deterministic intent definitions. Do not execute intent prose.
5. **Roster compatibility:** some proposed concepts (Block retention, damage scaling from current Block, choice effects, reactive damage, lethal-hit prevention, and conditional effects) are not in the minimum effect contract. Defer those cards or extend the schema deliberately with tests.
6. **Numeric balance:** card costs and values remain provisional until tested in actual battles.
7. **Starter Deck:** define and validate a 30-card deck whose every card costs 3 or less before Adventure progression is balanced around it.

The 42-card roster is a content target, not a requirement to implement all 42 cards before the first deterministic battle loop is playable.

## Review checklist

- [ ] All seven elements have six distinct cards.
- [ ] Rarity totals match the target table or the change is documented.
- [ ] Each card has a unique gameplay purpose.
- [ ] No card relies on an undefined keyword.
- [ ] No unbounded draw, energy, damage, or healing loop.
- [ ] Card name, art brief, element, rarity, and effect describe the same fantasy.
- [ ] Final numeric values tested in actual battles before being called balanced.
