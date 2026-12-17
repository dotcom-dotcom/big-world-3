# 42-Card Set v1.0 — Concrete Design Proposal

**Status:** Design proposal on the review branch; no game source code changed. Product Owner has approved the action-card combat model and the core combat decisions below. Costs and values are first-pass playtest values, not final balance.
**Set size:** 42 cards, six per element.
**Combat contract:** `docs/card-effect-data-contract-v1.md`. Only supported v1 effects are used; no prose-parsed mechanics, summons, player-choice effects, Block retention, or Block-to-damage conversion.

## Locked combat rules used by this set

- Hero versus one enemy; cards are actions, not units.
- Attack / Skill / Spell resolve once and are discarded. Power remains active for the battle.
- Every player turn refills to 3 base Energy. All bonus Energy passes through one shared grant function and is capped at +4 per turn (7 total spendable).
- Starter Deck cards must cost 3 or less. Higher-cost cards may exist in the full collection.
- Block resets at the start of its owner's next turn, after protecting through the opponent's turn.
- Freeze cancels the next Attack committed; the card still costs Energy, counts toward the 30-card turn cap, and is discarded.
- Stun skips the next action turn, but start/end status ticks and turn-boundary Power triggers still resolve.
- Maximum 30 committed cards played per player turn.
- No summoned units or creature board in this version.

## Rarity distribution

| Element | Common | Rare | Epic | Legendary | Mythic | Total |
|---|---:|---:|---:|---:|---:|---:|
| Fire | 2 | 2 | 1 | 0 | 1 | 6 |
| Water | 2 | 2 | 1 | 1 | 0 | 6 |
| Nature | 2 | 2 | 1 | 1 | 0 | 6 |
| Lightning | 2 | 1 | 1 | 1 | 1 | 6 |
| Earth | 2 | 2 | 1 | 1 | 0 | 6 |
| Light | 2 | 1 | 2 | 1 | 0 | 6 |
| Dark | 2 | 2 | 1 | 0 | 1 | 6 |
| **Total** | **14** | **12** | **8** | **5** | **3** | **42** |

## Card catalogue

All values below are proposed. “Attack damage” uses the normal Attack damage pipeline. “Spell damage” is not modified by Strength, Weak, or Vulnerable in v1. Status applications use the glossary defaults unless a duration is stated.

### Fire — Pressure and Burn

| Card | Rarity / Type | Cost | Proposed effect | Deck role |
|---|---|---:|---|---|
| Ember Slash | Common / Attack | 1 | Deal 7 Attack damage; apply 1 Burn. | Efficient single-target pressure. |
| Cinder Guard | Common / Skill | 1 | Gain 7 Block. | Basic defense that keeps Fire decks alive. |
| Ashen Duelist | Rare / Attack | 2 | Deal 5 Attack damage twice. | Multi-hit pressure; each hit checks Block separately. |
| Scorching Sigil | Rare / Spell | 2 | Deal 4 Spell damage; apply 2 Burn. | Converts one turn into delayed damage. |
| Inferno Heart | Epic / Power | 3 | At the end of each player turn, apply 1 Burn to the enemy. | Reliable long-fight pressure; once per turn. |
| The Eternal Phoenix | Mythic / Spell | 4 | Deal 14 Spell damage; heal 5 HP. | Expensive signature swing; not a Starter Deck card. |

### Water — Control and defense

| Card | Rarity / Type | Cost | Proposed effect | Deck role |
|---|---|---:|---|---|
| River Parry | Common / Skill | 1 | Gain 6 Block. | Low-cost defensive baseline. |
| Riptide Cut | Common / Attack | 1 | Deal 8 Attack damage. | Simple, efficient Water attack. |
| Frostbind | Rare / Spell | 2 | Deal 4 Spell damage; apply 1 Freeze. | Interrupts the enemy's next Attack intent. |
| Tidal Ward | Rare / Skill | 2 | Gain 8 Block; draw 1 card. | Defense plus controlled cycling. |
| Glacier Mirror | Epic / Power | 3 | At the start of each player turn, gain 4 Block. | Sustained protection; Block still resets at the owner's next turn start. |
| Oath of the Deep | Legendary / Power | 4 | Once per battle, at the start of the player's turn, gain 1 Shield. | One emergency direct-hit answer. |

### Nature — Sustain and Poison

| Card | Rarity / Type | Cost | Proposed effect | Deck role |
|---|---|---:|---|---|
| Thorn Whip | Common / Attack | 1 | Deal 5 Attack damage; apply 2 Poison. | Low-cost damage over time. |
| Sapling Ritual | Common / Skill | 1 | Gain 4 Block; apply 2 Regeneration to self. | Small defense and recovery setup. |
| Spore Cloud | Rare / Spell | 2 | Apply 3 Poison to the enemy. | Slow, efficient damage plan. |
| Elder Bloom | Rare / Skill | 2 | Heal 6 HP; cleanse 1 debuff. | Recovery and status counterplay. |
| Wildheart Cycle | Epic / Power | 3 | At the start of each player turn, heal 2 HP. | Consistent sustain; healing cannot exceed Max HP. |
| Worldroot Guardian | Legendary / Attack | 4 | Deal 18 Attack damage; apply 3 Poison. | Heavy finisher with a lingering threat. |

### Lightning — Tempo and Energy

| Card | Rarity / Type | Cost | Proposed effect | Deck role |
|---|---|---:|---|---|
| Arc Bolt | Common / Attack | 1 | Deal 3 Attack damage twice. | Cheap multi-hit; tests Shield/Block hit-by-hit. |
| Static Step | Common / Skill | 1 | Gain 4 Block; draw 1 card. | Small defensive cycle tool. |
| Chain Reaction | Rare / Spell | 2 | Deal 10 Spell damage. | Direct burst without conditional logic. |
| Thunderhead | Epic / Power | 3 | At the start of each player turn, draw 1 additional card. | Consistent card advantage; hand limit still applies. |
| Storm Conduit | Legendary / Power | 3 | At the start of each player turn, request +1 Energy through `grantEnergy`. | Reliable tempo; always subject to the shared +4 cap. |
| Tempest Sovereign | Mythic / Attack | 4 | Deal 7 Attack damage three times. | Mythic multi-hit finisher. |

### Earth — Fortification

| Card | Rarity / Type | Cost | Proposed effect | Deck role |
|---|---|---:|---|---|
| Flint Bash | Common / Attack | 1 | Deal 6 Attack damage. | Dependable basic attack. |
| Stonewall | Common / Skill | 1 | Gain 8 Block. | Stronger simple defense, no extra conditions. |
| Granite Bastion | Rare / Skill | 2 | Gain 14 Block. | High defensive commitment. |
| Seismic Pulse | Rare / Spell | 2 | Deal 8 Spell damage; gain 4 Block. | Balanced defense/offense without dynamic Block math. |
| Tectonic Slam | Epic / Attack | 3 | Deal 15 Attack damage. | Heavy single-hit attack. |
| The Mountain King | Legendary / Power | 4 | At the start of each player turn, gain 6 Block. | Powerful defensive engine; costs above Starter limit. |

### Light — Protection and cleansing

| Card | Rarity / Type | Cost | Proposed effect | Deck role |
|---|---|---:|---|---|
| Dawn Spark | Common / Spell | 1 | Deal 6 Spell damage. | Reliable low-cost magical damage. |
| Radiant Cover | Common / Skill | 1 | Gain 5 Block; cleanse 1 debuff. | Early defensive utility. |
| Sunfire Aegis | Rare / Skill | 2 | Gain 7 Block; gain 2 Strength for 1 affected turn. | Short offensive setup behind defense. |
| Purifying Ray | Epic / Spell | 3 | Deal 12 Spell damage; cleanse 1 debuff. | Strong answer with utility. |
| Choir of Wardens | Epic / Power | 3 | At the start of each player turn, gain 4 Block. | Defensive engine; intentionally simpler than reactive Block triggers. |
| Celestial Edict | Legendary / Spell | 4 | Deal 16 Spell damage; apply 2 Weak; gain 8 Block. | Premium flexible answer. |

### Dark — Sacrifice and corruption

| Card | Rarity / Type | Cost | Proposed effect | Deck role |
|---|---|---:|---|---|
| Umbral Cut | Common / Attack | 1 | Deal 6 Attack damage. | Efficient baseline attack. |
| Blood Price | Common / Skill | 1 | Lose 2 HP (minimum 1 HP remaining); gain 10 Block. | High defense paid with health. |
| Shadow Pact | Rare / Spell | 0 | Lose 3 HP (minimum 1 HP remaining); request +2 Energy through `grantEnergy`; draw 2 cards. | High-risk burst; Energy gain may be trimmed by the shared cap. |
| Grave Whisper | Rare / Spell | 2 | Deal 4 Spell damage; apply 1 Weak and 2 Poison. | Debuff and damage-over-time setup. |
| Void Eater | Epic / Power | 3 | At the end of each player turn, heal 2 HP. | Dark sustain; no kill-trigger dependency in single-enemy v1. |
| Void Reaper | Mythic / Attack | 4 | Deal 18 Attack damage. | High-impact single-target finisher. |

## Starting deck and growth constraints

- The player begins with a **12-card battle deck**. This is the initial onboarding size, not the final deck size.
- Through recruitment and progression, the player may expand the battle deck gradually up to a **hard maximum of 30 cards**. Thirty is a ceiling, not a mandatory target.
- Recruited cards enter the permanent collection first. The player chooses whether to add them to the active battle deck, replacing or expanding the deck between battles; recruitment must not silently stuff cards into the deck.
- Every card in the initial 12-card deck must cost 3 Energy or less. This restriction does not apply to the full card catalogue.
- The four-cost cards in this proposal are The Eternal Phoenix, Worldroot Guardian, The Mountain King, Celestial Edict, Tempest Sovereign, and Void Reaper. They are not eligible for the initial deck under the current cost rule, but may be recruited and used later.
- The exact 12-card starting composition and the progression milestones for increasing deck capacity are separate balance deliverables. Do not infer that every Common card must be included or that rarity alone determines starter eligibility.
- Duplicate limits remain provisional: Common 3, Rare 3, Epic 2, Legendary 1, Mythic 1.

## Contract compatibility and deferred mechanics

This proposal deliberately avoids mechanics that the current v1 typed-effect contract cannot express cleanly:
- No choose-one / player-choice effect.
- No retain-Block or Block carryover.
- No damage calculated from current Block.
- No conditional “if target has status” branch.
- No random target or multi-enemy dependency for the first single-enemy prototype.
- No on-kill healing/draw effect that is unreliable or dead against a boss.
- No summon or persistent creature.

Power cards use only supported turn-boundary events and explicit once-per-turn / once-per-battle limits. All Energy requests go through the shared grant function. Card values must be playtested before being called balanced.

## Art-direction notes

Maintain Fantasy Adventure Cartoon × Dark Fantasy:
- Common: clean silhouette, restrained effects, readable at small size.
- Rare: richer material detail and a clearer elemental motif.
- Epic: stronger composition and atmosphere, but not excessive glow.
- Legendary: iconic focal shape and memorable environment.
- Mythic: exceptional visual storytelling, not merely more particles.
