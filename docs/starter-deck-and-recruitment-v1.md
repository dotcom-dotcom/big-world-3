# Starter Deck & Card Recruitment v1 — Design Proposal

**Status:** Proposed design for Product Owner review. The 12-card opening deck and 12–30-card growth model follow the Product Owner's decision on 2026-12-15. Gacha rates and economy values are specified in the separate Recruitment Gacha System v1 document and remain provisional for playtesting. Design only; no gameplay code is implemented.

## 1. Design goals

- Give a new player a small, readable deck where every card has a clear job.
- Teach Attack, Skill, Spell, defense, status, healing, and card draw without introducing complex Power triggers immediately.
- Let recruitment expand the player's strategic options without forcing unwanted cards into the active deck.
- Make deck growth a meaningful choice: the player may stay compact or grow toward the 30-card ceiling.
- Keep permanent ownership separate from temporary Adventure/run state.

## 2. Opening deck — exactly 12 cards

The first prototype uses one fixed, balanced training deck. All cards are Common and cost 1 Energy, so the player can understand the combat loop before encountering expensive cards or persistent Powers.

| # | Card | Element | Type | Cost | Effect | Teaching purpose |
|---:|---|---|---|---:|---|---|
| 1 | Ember Slash | Fire | Attack | 1 | Deal 7 Attack damage; apply 1 Burn. | Basic attack plus damage over time. |
| 2 | Cinder Guard | Fire | Skill | 1 | Gain 7 Block. | Basic defense. |
| 3 | Riptide Cut | Water | Attack | 1 | Deal 8 Attack damage. | Efficient direct attack. |
| 4 | River Parry | Water | Skill | 1 | Gain 6 Block. | Compare defensive values. |
| 5 | Thorn Whip | Nature | Attack | 1 | Deal 5 Attack damage; apply 2 Poison. | Poison and longer fights. |
| 6 | Sapling Ritual | Nature | Skill | 1 | Gain 4 Block; apply 2 Regeneration to self. | Defense plus delayed healing. |
| 7 | Arc Bolt | Lightning | Attack | 1 | Deal 3 Attack damage twice. | Multi-hit and per-hit Block/Shield rules. |
| 8 | Static Step | Lightning | Skill | 1 | Gain 4 Block; draw 1 card. | Card draw and hand flow. |
| 9 | Flint Bash | Earth | Attack | 1 | Deal 6 Attack damage. | Simple predictable damage. |
| 10 | Stonewall | Earth | Skill | 1 | Gain 8 Block. | Stronger defensive baseline. |
| 11 | Dawn Spark | Light | Spell | 1 | Deal 6 Spell damage. | Introduce Spell damage (not Strength-scaled). |
| 12 | Blood Price | Dark | Skill | 1 | Lose 2 HP (minimum 1 HP remaining); gain 10 Block. | High-risk defensive trade-off. |

### Opening deck composition

- 6 offensive cards (5 Attack, 1 Spell) and 6 defensive/utility cards (6 Skill).
- 12 total cards; all cost 1, with no Power cards in the tutorial deck.
- Six elemental identities are represented by two cards each; Light and Dark are represented by one card each. This is intentional for a simple first deck, not an elemental-balance statement.
- The opening deck is a fixed teaching baseline for the first playable prototype. A later onboarding choice may replace it with an element-themed preset after all seven themes have been playtested.
- All listed cards already exist in the 42-card proposal; this document does not add new card IDs or change the 42-card target.

## 3. Deck size and growth

- Initial battle deck: **12 cards**.
- Minimum deck size: **12 cards**.
- Maximum battle deck size: **30 cards**. Thirty is a hard ceiling, not a target every player must reach.
- The player may add recruited cards to the active deck one at a time, up to the 30-card cap.
- The player may remove cards and return to any deck size from 12 to 30. The deck cannot be reduced below 12.
- Deck edits happen between battles at designated safe points (initially: Adventure map/rest point and pre-battle loadout screen). Never allow deck edits during combat.
- The 30-card-per-turn play limit is a separate anti-loop rule; it does not define deck size.
- Draw pile, hand, discard pile, and temporary battle card states reset at the start of each battle. Permanent card ownership and the configured deck persist.

## 4. Recruitment loop

Recruitment means **adding a card to the player's permanent collection**, not summoning a creature onto the combat board.

### Reward flow

1. Complete an eligible Adventure encounter.
2. When the encounter offers a card reward, show **3 card choices** from the eligible reward pool.
3. The player chooses **one** card to recruit, or skips the reward.
4. The recruited card is added to permanent ownership.
5. The player may add it to the active deck at the next safe deck-edit point. If the deck already has 30 cards, the new card stays in the collection until the player swaps something out.

### Reward-source policy (first prototype)

| Source | Proposed reward |
|---|---|
| First tutorial victory | One guaranteed Common card choice; choose 1 of 3. |
| Ordinary Adventure battle | Card reward at selected reward nodes, not after every single fight. |
| Elite victory | One higher-quality card offer; at least one Rare option when the pool permits. |
| Boss victory | One premium reward choice; guaranteed Rare-or-better when eligible cards remain in the pool. |
| Shop | Buy a displayed card using the game's future shop currency; exact prices are not set here. |
| Event | Special card recruitment, transformation, or trade choice; event rules are authored individually. |

Avoid guaranteeing a new card after every battle. Too many cards too quickly would make recruitment feel routine and overwhelm the player with deck edits.

## 5. Reward offer rules

- Show three distinct card IDs whenever the eligible pool has at least three cards.
- Never offer a card the player already owns at its duplicate limit.
- Respect the rarity duplicate limits already proposed: Common 3, Rare 3, Epic 2, Legendary 1, Mythic 1. These remain provisional until deck-rule tests.
- Do not offer cards that are not implemented and validated in the current build.
- For a rarity-guaranteed reward, roll only within the eligible implemented pool. If no eligible card exists at that rarity, show the best available lower rarity and log a content-pool warning; do not fabricate a card.
- Skipping a card reward is allowed. If a reward node has a separate non-card reward, the player may take that instead.
- Random offers must be reproducible from the Adventure run seed for debugging and save recovery.

## 6. Duplicate handling and collection

- Ownership is tracked per card ID and count.
- A recruited copy increases the owned count only up to the rarity duplicate limit.
- The deck validator checks both deck size and copies per card ID.
- A card cannot be included in the active deck more times than the player owns or the rarity duplicate limit, whichever is lower.
- Do not automatically convert excess duplicate rewards into currency in v1. Prefer excluding ineligible duplicates from offers; conversion can be designed later.

## 7. Starter-to-grown deck pacing

These are suggested playtest checkpoints, not forced deck sizes:

| Progress point | Typical deck size | Design intent |
|---|---:|---|
| First battle | 12 | Learn the basic combat loop. |
| Early Adventure | 13–15 | Add one or two cards that support a preferred tactic. |
| Mid Adventure | 16–20 | Build a recognizable strategy and decide what to remove. |
| Late Adventure | 21–26 | Add specialized answers without diluting the core plan too much. |
| Long-term collection | 27–30 | Optional broad toolbox; compact decks remain viable. |

Do not automatically increase deck size at these milestones. These are pacing targets for reward frequency and playtesting. The player controls every deck addition.

## 8. UX requirements

- Collection screen distinguishes **Owned** cards from **In Deck** cards.
- Show deck size clearly (for example, 16/30) and the minimum of 12.
- Recruitment screen shows banner pool, exact rates, pull costs, pity counters, and card details before confirmation.
- When a player recruits a card, show a clear next action: “Add to deck” or “Keep in collection”.
- If the deck is full, explain that the player must remove one card before adding the new card.
- Deck editing must show the resulting deck size and duplicate-limit validation before saving.
- Never silently replace a card or auto-add a recruited card.

## 9. Implementation order

1. Add the 12-card starter-deck fixture using existing card IDs.
2. Add deck validation for 12–30 cards and per-card duplicate limits.
3. Separate permanent collection ownership from active deck membership.
4. Implement the Recruitment Gacha data model, banner pools, and account-persisted pity counters.
5. Implement server-authoritative 1x and 10x pull transactions, duplicate-to-shard conversion, and summon history.
6. Add safe-point deck editing (add/remove/swap); gacha pulls must never auto-edit the active deck.
7. Add save/recovery and idempotency tests so retries cannot duplicate charges, pity progress, or rewards.

## 10. Acceptance tests

- A new save receives exactly the 12 listed starter cards and can enter the first battle.
- The starter deck draws 5 cards and follows the normal draw/reshuffle rules.
- A 12-card deck is valid; an 11-card deck is rejected.
- A 30-card deck is valid; a 31-card deck is rejected.
- A gacha pull adds an eligible card to Collection but does not change the active deck until the player chooses to add it.
- A player can add a pulled card if the deck has fewer than 30 cards and the duplicate limit is not exceeded.
- A player with 30 cards can still pull cards into Collection but must remove/swap a deck card before adding one.
- A player cannot reduce the deck below 12.
- Duplicate limits are enforced in both collection rewards and deck editing.
- Retrying the same gacha transaction after save recovery never charges or grants twice.
- Deck edits are unavailable during combat.
- No test assumes that every player must grow their deck to 30.

## 11. Open balance questions

- The fixed 12-card list is a first-playable teaching deck, not a permanent canon. Test whether the Fire/Water/Nature/Lightning/Earth emphasis and single Light/Dark cards feel fair.
- Test whether a fixed 12-card deck cycles too quickly with 5 opening cards and 1 draw each later turn.
- Tune the amount and cadence of recruitment resources earned during a typical Adventure run.
- Use the separate Recruitment Gacha System v1 document for banner, pity, and duplicate-economy decisions.
- Consider element-themed starter presets only after all seven elements have a complete, tested beginner package.
