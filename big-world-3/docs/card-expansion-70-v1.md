# 70-Card Expansion — Design Proposal v1

**Status:** First-pass design proposal; not approved for implementation.  
**Branch:** `design/combat-rules-v1.1-review`  
**Baseline:** The existing 42-card catalogue in `docs/card-set-v1.0-proposal.md`. This document adds 28 cards, four per element, for a total of 70.  
**Implementation:** No source-code changes. Antigravity should receive implementation work only after the full catalogue and effect payloads are approved.

## 1. Set target and rarity totals

The existing 42-card set has 14 Common, 12 Rare, 8 Epic, 5 Legendary, and 3 Mythic cards. This expansion adds 7 Common, 7 Rare, 7 Epic, 5 Legendary, and 2 Mythic cards.

| Rarity | Existing 42 | Added 28 | Total 70 |
|---|---:|---:|---:|
| Common | 14 | 7 | 21 |
| Rare | 12 | 7 | 19 |
| Epic | 8 | 7 | 15 |
| Legendary | 5 | 5 | 10 |
| Mythic | 3 | 2 | 5 |
| **Total** | **42** | **28** | **70** |

This is a proposed distribution, not a locked gacha rate table. Rarity distribution in the card catalogue and pull probability are separate systems.

## 2. Rules applied to every new card

- Hero-versus-one-enemy action-card combat. No summons or creature board.
- Attack, Skill, and Spell resolve once and are discarded. Power stays active for the battle.
- All values are first-pass playtest numbers, not final balance.
- All effects below use the current typed-effect contract: `damage`, `gain_block`, `heal`, `draw`, `gain_energy`, `apply_status`, `cleanse`, and `lose_hp`.
- Attack damage uses the normal Attack pipeline. Spell damage is not modified by Strength, Weak, or Vulnerable in v1.
- Burn and Poison tick at the end of the affected combatant's turn. Weak and Vulnerable use the glossary's default duration unless explicitly stated.
- Every Power has an explicit supported event and limit. No random chance, hidden condition, unbounded trigger, Block retention, or Block-to-damage conversion.
- No new keyword or schema extension is introduced by this proposal.

## 3. The 28 new cards

### Fire — Pressure

| ID | Card | Rarity / Type | Cost | Complete effect | Purpose |
|---|---|---|---:|---|---|
| fire-coal-runner | Coal Runner | Common / Attack | 1 | Deal 5 Attack damage. | A lighter, lower-damage alternative to Ember Slash without Burn. |
| fire-kindling-veil | Kindling Veil | Rare / Skill | 2 | Gain 9 Block; apply 1 Strength to self for 1 affected turn. | Defensive setup that enables a stronger following Attack. |
| fire-furnace-heart | Furnace Heart | Epic / Power | 3 | The first time you deal damage each turn, apply 1 Burn to the enemy and gain 2 Block. | Rewards successful damage; unlike Inferno Heart, it also converts the first damaging event into a small defensive benefit. |
| fire-solar-cataclysm | Solar Cataclysm | Legendary / Spell | 4 | Deal 18 Spell damage; apply 2 Burn. | A high-cost finisher that combines immediate and delayed damage. |

### Water — Control

| ID | Card | Rarity / Type | Cost | Complete effect | Purpose |
|---|---|---|---:|---|---|
| water-mist-step | Mist Step | Common / Skill | 1 | Gain 5 Block. | A lower-cost defensive option than River Parry. |
| water-undertow | Undertow | Rare / Attack | 2 | Deal 8 Attack damage; apply 1 Weak. | Water's first direct debuff attack. |
| water-stillwater-sanctum | Stillwater Sanctum | Epic / Power | 3 | At the start of each player turn, gain 1 Shield. Limit: once per turn. | Repeated protection against one direct hit; Shield remains capped by combat rules. |
| water-leviathan-deluge | Leviathan Deluge | Mythic / Spell | 4 | Deal 16 Spell damage; heal 6 HP. | A Mythic swing card focused on controlled recovery, not a new defensive mechanic. |

### Nature — Sustain

| ID | Card | Rarity / Type | Cost | Complete effect | Purpose |
|---|---|---|---:|---|---|
| nature-pollen-burst | Pollen Burst | Common / Spell | 1 | Deal 5 Spell damage. | Simple low-cost Nature spell, giving the element a basic non-Attack option. |
| nature-barkskin-remedy | Barkskin Remedy | Rare / Skill | 2 | Gain 7 Block; heal 3 HP. | Combines modest sustain and defense without conditional logic. |
| nature-venom-bloom | Venom Bloom | Epic / Power | 3 | At the end of each player turn, apply 1 Poison to the enemy. Limit: once per turn. | A slow Poison engine that rewards surviving longer battles. |
| nature-ancient-bloom | Ancient Bloom | Legendary / Attack | 4 | Deal 14 Attack damage; apply 3 Poison; heal 3 HP. | A costly hybrid finisher with a sustain payoff. |

### Lightning — Tempo

| ID | Card | Rarity / Type | Cost | Complete effect | Purpose |
|---|---|---|---:|---|---|
| lightning-sparkshot | Sparkshot | Common / Spell | 1 | Deal 5 Spell damage. | Reliable low-cost Lightning spell. |
| lightning-overcharge | Overcharge | Rare / Skill | 2 | Gain 1 Energy through the shared `grantEnergy` function; draw 1 card. | A compact tempo tool; the Energy gain remains subject to the +4 bonus cap. |
| lightning-livewire | Livewire Engine | Epic / Power | 3 | At the end of each player turn, apply 1 Weak to the enemy. Limit: once per turn. | Converts Lightning's fast offense into a brief control window; it does not duplicate Thunderhead's draw effect. |
| lightning-stormbreaker | Stormbreaker | Legendary / Attack | 4 | Deal 6 Attack damage 3 times. | Multi-hit finisher that pressures Shield and Block hit by hit. |

### Earth — Fortification

| ID | Card | Rarity / Type | Cost | Complete effect | Purpose |
|---|---|---|---:|---|---|
| earth-gravel-crush | Gravel Crush | Common / Attack | 1 | Deal 7 Attack damage. | A straightforward Earth attack with no conditional requirement. |
| earth-ironroot-stance | Ironroot Stance | Rare / Skill | 2 | Gain 12 Block. | A defensive option between Stonewall and Granite Bastion in cost and value. |
| earth-deep-mountain | Deep Mountain | Epic / Power | 3 | At the start of each player turn, gain 3 Block and 1 Strength for 1 affected turn. | A smaller defensive engine that also creates a short Attack-damage window. |
| earth-worldbreaker | Worldbreaker | Legendary / Spell | 4 | Deal 17 Spell damage; gain 7 Block. | A high-cost spell that preserves the Earth offense/defense identity. |

### Light — Protection and cleansing

| ID | Card | Rarity / Type | Cost | Complete effect | Purpose |
|---|---|---|---:|---|---|
| light-guiding-flare | Guiding Flare | Common / Attack | 1 | Deal 6 Attack damage. | Gives Light a basic Attack option rather than relying only on spells and skills. |
| light-verdict | Verdict of Dawn | Rare / Spell | 2 | Deal 8 Spell damage; apply 1 Weak. | A moderate spell with a defensive debuff. |
| light-halo-of-mercy | Halo of Mercy | Epic / Power | 3 | At the start of each player turn, cleanse 1 debuff from self. Limit: once per turn. | Ongoing counterplay to enemy debuffs; does not heal or grant Block. |
| light-seraphic-aegis | Seraphic Aegis | Legendary / Skill | 4 | Gain 12 Block; gain 1 Shield. | A premium defensive turn with one direct-hit protection charge. |

### Dark — Sacrifice and corruption

| ID | Card | Rarity / Type | Cost | Complete effect | Purpose |
|---|---|---|---:|---|---|
| dark-grave-offering | Grave Offering | Common / Skill | 1 | Lose 1 HP (minimum 1 HP remaining); gain 6 Block. | A modest, accessible risk/reward defense card. |
| dark-wither | Wither | Rare / Spell | 2 | Deal 6 Spell damage; apply 2 Poison. | A direct damage-and-corruption tool. |
| dark-abyssal-throne | Abyssal Throne | Epic / Power | 3 | At the end of each player turn, heal 1 HP and gain 3 Block. Limit: once per turn. | A small sustain-and-fortify loop; distinct from the pure healing Powers. |
| dark-nightfall | Nightfall | Mythic / Spell | 4 | Deal 20 Spell damage; lose 2 HP (minimum 1 HP remaining). | A high-impact Dark finisher with a clear, payable cost. |

## 4. Per-element totals after expansion

| Element | Existing | Added | Total |
|---|---:|---:|---:|
| Fire | 6 | 4 | 10 |
| Water | 6 | 4 | 10 |
| Nature | 6 | 4 | 10 |
| Lightning | 6 | 4 | 10 |
| Earth | 6 | 4 | 10 |
| Light | 6 | 4 | 10 |
| Dark | 6 | 4 | 10 |
| **Total** | **42** | **28** | **70** |

## 5. Full-set audit required before approval

The existing 42-card proposal already contains complete first-pass values and effects. The following audit must be completed across all 70 cards before implementation:

1. **Effect contract:** translate every card into exact typed payloads and validate each field against `card-effect-data-contract-v1.md`. This document describes effects in readable form; it is not a substitute for the machine-readable payload catalogue.
2. **Power behavior:** verify each Power has a meaningful effect and an explicit trigger event/limit. Review duplicate strategic roles (Inferno Heart/Furnace Heart, Thunderhead/Livewire Engine, Wildheart Cycle/Void Eater/Abyssal Throne, and the three recurring Block Powers).
3. **Stat balance:** test cost-to-value against the 12-card starter deck, enemy HP/intents, and 3 base Energy + up to 4 bonus Energy. A four-cost card is not automatically balanced because it is Rare or higher.
4. **Rarity identity:** Common must remain simple; higher rarity should add a distinctive decision or synergy, not merely larger numbers.
5. **Collection health:** verify card ownership caps and duplicate conversion against the 70-card pool. Catalogue rarity counts do not determine gacha odds.
6. **Starter safety:** keep the approved 12-card starter deck unchanged unless the Product Owner explicitly approves a revision. New cards enter Collection through recruitment, not automatically into the battle deck.
7. **Visual identity:** every card needs a distinct art brief and readable silhouette; rarity should affect presentation without making Common cards visually noisy.

## 6. Current status

- [x] Expand the catalogue target from 42 to 70 cards.
- [x] Add four proposed cards for each of the seven elements.
- [x] Give each new card a cost, rarity, type, complete readable effect, and intended role.
- [x] Produce exact typed-effect TypeScript payloads for all 70 cards in [card-catalogue-70-effects-v1.ts](card-catalogue-70-effects-v1.ts). This TypeScript catalogue is the authoritative source for card effects; the readable card tables must stay synchronized with it. The file is a design artifact and is not wired into runtime code.
- [x] Run structural validation: 70 unique IDs; exactly 10 cards per element; rarity totals 21 Common, 19 Rare, 15 Epic, 10 Legendary, 5 Mythic; all costs/effect values within the contract's basic bounds; all Powers have triggers; no non-Power has triggers; no structural validation errors.
- [ ] Run numeric and interaction balance tests against defined enemy encounters and a playable battle engine.
- [ ] Obtain Product Owner approval.
- [ ] Obtain visual review.
- [ ] Only then create an implementation task for Antigravity.

**No game source code has been changed by this proposal.** The payload catalogue is a standalone design artifact for review; its locally declared types mirror the effect contract and should be reconciled with the eventual runtime types during implementation.
