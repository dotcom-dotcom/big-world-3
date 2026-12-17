# 70-Card Numerical & Interaction Audit v1

**Status:** Static design audit completed against the authoritative TypeScript payload catalogue. No card values are changed by this audit. All recommendations remain playtest candidates for Product Owner approval.
**Source of truth:** `docs/card-catalogue-70-effects-v1.ts`. The readable 70-card expansion document has been synchronized with the TypeScript payloads for Furnace Heart and Deep Mountain.
**Scope:** Cost-to-value, status timing, Power triggers, resource loops, rarity expectations, and interaction risks. This is not a runtime simulation: the battle engine and enemy encounter data are not yet implemented.

## 1. Catalogue integrity snapshot

| Measure | Result |
|---|---:|
| Total cards | 70 |
| Cards per element | 10 each |
| Common / Rare / Epic / Legendary / Mythic | 21 / 19 / 15 / 10 / 5 |
| Attack / Skill / Spell / Power | 17 / 18 / 19 / 16 |
| Power cards | 16 |
| 0-cost cards | 1 |
| 4-cost cards | 10 |

The catalogue remains structurally consistent with the current typed-effect model. The 16 Powers are approximately 23% of the set; this is a noticeable persistent-card density and should be monitored for deck-building and draw-quality effects.

## 2. Highest-priority playtest flags

These are not automatic rebalances. They are the first cards to test because their current value is either unusually efficient or unusually narrow.

### High priority

| Card | Current payload | Risk to test | Suggested test / decision |
|---|---|---|---|
| **Oath of the Deep** | Cost 4 Power; one Shield at the start of one player turn, once per battle | It is much narrower than Stillwater Sanctum, which costs 3 and grants Shield repeatedly (subject to the 3-charge cap). A one-time Shield may not justify a 4-Energy investment. | Compare actual damage prevented across short and long fights. If it consistently underperforms, consider a stronger once-per-battle payoff rather than simply lowering its cost. |
| **Coal Runner** | Cost 1; 5 Attack damage | It is a plain attack and is numerically below several 1-cost options: Flint Bash 6, Umbral Cut 6, Riptide Cut 8, Ember Slash 7 plus Burn. It currently has no compensating mechanic. | Check whether its lower value has a deliberate collection/deck role. If not, raise its damage or give it a simple Fire identity hook. |
| **Mist Step** | Cost 1; 5 Block | It is weaker than River Parry 6 and Cinder Guard 7 at the same cost, with no additional effect. | Verify whether the lower number is intentional. If not, bring it closer to the 6-Block baseline or add a small, supported utility effect. |
| **Grave Offering** | Cost 1; lose 1 HP, gain 6 Block | It matches River Parry's 6 Block but charges HP. Its sacrifice currently has no compensating advantage. | It needs either more Block or a meaningful Dark synergy to make the health payment a real trade-off. |
| **Shadow Pact** | Cost 0; lose 3 HP, request 2 Energy, draw 2 | It can generate up to 2 bonus Energy while replacing itself with two cards. It is potentially a powerful combo enabler, especially with the 30-card play cap and other Energy sources. | Test with Storm Conduit and Overcharge, including when the +4 bonus cap has little or no room remaining. Confirm the HP payment is always applied before its other effects and cannot reduce HP below 1. |
| **Tidal Ward** | Cost 2; gain 8 Block, draw 1 | Strong defense plus card cycling. It may outperform other defensive choices in decks that can afford 2 Energy. | Compare it against Stonewall, Granite Bastion, Static Step, and Seismic Pulse over multiple turns; account for hand-size overflow and draw-pile exhaustion. |

### Medium priority

| Card / group | Risk to test | Why |
|---|---|---|
| **Storm Conduit** | Long-fight Energy snowball | It costs 3 and requests +1 Energy at each later player-turn start. Its value compounds over longer encounters, but the shared +4 bonus cap prevents unbounded Energy. |
| **Thunderhead** | Long-fight card advantage | One extra card each player turn can dominate longer encounters. Check the 10-card hand cap and whether excess draws are discarded oldest-first as specified. |
| **Livewire Engine** | Near-permanent Weak | Applying 1 Weak at each player-turn end can maintain Weak on the enemy for most or all of the battle. Verify duration refresh and the 2-stack cap. |
| **Venom Bloom** | Poison ramp | Repeatedly applying Poison at player-turn end can accumulate damage over long fights. Confirm the enemy gets its Poison tick before the next application and that the 10-stack cap is respected. |
| **Stillwater Sanctum** | Shield accumulation | It grants one Shield at each player-turn start up to the 3-charge cap. Check whether a player can safely accumulate three charges during a long setup. |
| **Choir of Wardens** | Trigger recursion | Its `after_block_gained` trigger grants more Block, which itself emits the same event. The once-per-turn limit must be consumed before its trigger effects resolve; otherwise this can recurse. |
| **Furnace Heart** | Event attribution | It triggers after the player actually deals HP damage, then applies Burn and grants Block. Confirm that fully blocked or Shield-negated hits do not trigger it, and that its own Block gain cannot accidentally count as damage. |
| **Deep Mountain / Kindling Veil / Sunfire Aegis** | Temporary Strength timing | Confirm one-turn Strength is active for the intended player Attack window and expires after that player's end-of-turn status decrement. |
| **Void Eater / Wildheart Cycle / Abyssal Throne** | Healing value | Healing is capped at Max HP. These cards can be weak at full HP and powerful in long fights; test against enemy pressure rather than evaluating only their printed amount. |

## 3. Relative value observations

### Direct damage

- Most 1-cost single-hit Attacks sit between 5 and 8 base damage. Ember Slash adds 1 Burn; Thorn Whip adds 2 Poison; the plain attacks are intentionally simpler.
- Arc Bolt deals 3 twice for 6 total base damage. Its multi-hit profile is valuable against Shield because each hit consumes a separate Shield charge.
- Stormbreaker deals 6 three times (18 total base damage); Tempest Sovereign deals 7 three times (21 total). Strength is added per hit, so multi-hit cards scale more strongly with Strength than single-hit cards.
- Spell damage is not modified by Strength, Weak, or Vulnerable. Its printed amount is therefore more predictable than Attack damage.
- Four-cost finishers range from 14 to 20 single-hit Spell/Attack damage, with several adding healing, Block, Poison, Burn, or a self-HP cost. Their actual value depends heavily on the availability of bonus Energy.

### Defense

- One-cost basic Block ranges from 4 to 8. Stonewall (8) and Cinder Guard (7) are the upper end; Mist Step (5) and River Parry (6) are deliberately lower.
- Two-cost defense ranges from 7 Block plus 3 healing (Barkskin Remedy), through 8 Block plus a draw (Tidal Ward), to 14 Block (Granite Bastion).
- Block resets at the start of its owner's next turn. This makes Block gained at player-turn end useful through the enemy turn, but it does not accumulate indefinitely.
- Shield is more valuable against a large single direct hit than a small hit, while multi-hit attacks can consume multiple Shield charges. Enemy intent mix therefore materially affects Shield card balance.

### Damage-over-time

- Burn and Poison both tick at the affected combatant's end of turn, bypass Block and Shield, and lose one stack after each tick.
- A new stack applied during the player's turn normally ticks at the enemy's next end of turn. This creates a predictable one-tick-per-round damage pattern.
- Because Burn and Poison share the same v1 timing and damage behavior, their difference is currently primarily card identity and future counterplay. Do not imply different gameplay behavior in card text until the engine supports it.

## 4. Power interaction audit

All 16 Powers have explicit trigger events and limits in the TypeScript catalogue.

| Power role | Cards | Core interaction |
|---|---|---|
| Burn / damage conversion | Inferno Heart, Furnace Heart | First resolved card each turn applies Burn; first actual HP-damaging event each turn applies Burn and grants Block. |
| Block / Shield | Glacier Mirror, Oath of the Deep, The Mountain King, Choir of Wardens, Stillwater Sanctum, Deep Mountain | Turn-start defense, one-time Shield, or a bounded reaction to gaining Block. |
| Sustain | Wildheart Cycle, Void Eater, Abyssal Throne | Turn-start or turn-end healing, sometimes paired with Block. |
| Draw / Energy | Thunderhead, Storm Conduit | Persistent card advantage or bonus Energy. |
| Enemy control / damage over time | Venom Bloom, Livewire Engine | Repeated Poison or Weak application. |
| Cleanse | Halo of Mercy | Removes one debuff at each player-turn start. |

Required engine safeguards before implementation:
1. Consume a Power trigger's limit **before** resolving its effects.
2. Attribute player-owned events only to actions caused by the player. Enemy actions and unrelated status ticks must not trigger player Powers unless explicitly specified.
3. Define whether `after_damage_dealt` means HP removed by a player action only; the current combat rules imply actual enemy HP loss, not Block damage or Shield negation.
4. Ensure a Power does not trigger itself on the action that activates it.
5. Process queued trigger events FIFO and enforce the existing 20-resolution safety cap.
6. Reset once-per-turn counters at the correct owner-turn boundary; do not reset them on every individual event.

## 5. Recommended deterministic playtest matrix

Run each deck against the same enemy intent sequence so comparisons are reproducible.

| Test | Deck focus | What it should reveal |
|---|---|---|
| Short fight (2–3 player turns) | Starter deck + common attacks/skills | Whether basic 1-cost cards are useful and whether setup Powers are too slow. |
| Medium fight (4–6 player turns) | Storm Conduit, Thunderhead, Inferno Heart, Glacier Mirror | Whether persistent resource engines repay their 3-Energy setup cost fairly. |
| Long fight (7+ player turns) | Poison, Burn, healing and defensive Powers | Whether DoT or sustain becomes inevitable and overwhelms enemy intent pressure. |
| Burst combo | Shadow Pact, Overcharge, multi-hit Attacks, 4-cost finishers | Whether bonus Energy and draw can create an excessive one-turn spike. |
| Shield pressure | Arc Bolt, Ashen Duelist, Stormbreaker, Tempest Sovereign | Whether multi-hit cards are appropriately strong or too efficient against Shield. |
| Control pressure | Frostbind, Undertow, Verdict of Dawn, Livewire Engine | Whether Freeze and repeated Weak make enemy intents too easy to suppress. |
| Low-HP decision | Blood Price, Grave Offering, Shadow Pact, Nightfall | Whether HP costs create meaningful decisions without encouraging degenerate minimum-HP play. |
| Power recursion | Choir of Wardens and Furnace Heart | Whether event attribution, trigger limits, and FIFO queue processing behave as intended. |

For every run, record: turns to victory, player HP remaining, damage dealt by card effects, damage dealt by Burn/Poison, Block generated, Shield charges consumed, Energy requested/granted/wasted by cap, cards drawn/discarded, and Power trigger counts.

## 6. Decisions before implementation

1. Keep the TypeScript catalogue authoritative. Readable card tables must mirror its exact payloads.
2. Do not change values solely from static ratios. Use the playtest matrix once the battle engine and deterministic enemy fixtures exist.
3. Resolve the high-priority weak/outclassed candidates (Oath of the Deep, Coal Runner, Mist Step, Grave Offering) before declaring the 70-card set numerically final.
4. Stress-test Shadow Pact and the persistent Energy/Draw Powers before enabling the full collection.
5. Do not begin mass implementation of all 70 cards until the effect contract, enemy intent fixtures, and Power event tests pass.

**Implementation status:** Design-only. No application source code or runtime card data has been modified.
