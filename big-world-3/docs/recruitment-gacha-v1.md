# Recruitment Gacha System v1 — Design Proposal

**Status:** Product Owner approved the gacha direction, same-type pity carry-over, and 1x/10x pulls on 2026-12-15. Rates, costs, shard values, and progression cadence below are first-pass tuning values, not final balance. Design only; no gameplay code is implemented.

## 1. Core concept

Recruitment is a dedicated **Gacha** section, separate from Collection and Deck Builder.

- Players earn recruitment resources by playing Adventure, defeating Elites/Bosses, and completing daily/weekly objectives.
- Players spend those resources on a banner and receive a randomly selected card.
- Cards go into permanent Collection first. They are never automatically inserted into the active battle deck.
- Recruitment is not a free card-choice reward after every battle.
- The initial 12-card Starter Deck is granted directly as the tutorial baseline. It is not RNG-gated and is not part of the gacha.

The intended loop is: **play → earn tickets/crystals → choose a banner → summon → collect cards/shards → edit deck between battles.**

## 2. Recruitment screen and banner families

The main Recruitment screen contains three banner families:

| Banner family | Availability | Pool |
|---|---|---|
| **Standard** | Permanently available | The permanent general card pool. |
| **Featured** | Rotates on a schedule | The standard pool plus a small set of featured cards with increased appearance weight. |
| **Mythic** | Unlocks after a defined Adventure progression milestone; appears as a special banner | Mythic-focused pool and selected supporting rarities. |

Banner schedules, featured line-ups, and the Mythic unlock milestone are content configuration, not hard-coded UI rules. If a banner expires while a player is viewing it, a pull must resolve against the banner version the server accepted at purchase time.

**Pity is tracked by banner family, not by individual banner ID.** Standard pity carries to the next Standard banner (if that family ever rotates); Featured pity carries from one Featured rotation to the next; Mythic pity carries between Mythic banners. Pity does not transfer between different families.

## 3. Base rarity rates

These first-pass rates apply to Standard and Featured banners. The Mythic banner uses its own pool but keeps the same published rarity odds in v1; its special value comes from its focused pool and access to Mythic cards, not hidden odds.

| Rarity | Base chance |
|---|---:|
| Common | 55% |
| Rare | 28% |
| Epic | 12% |
| Legendary | 4% |
| Mythic | 1% |
| **Total** | **100%** |

Featured banners apply a visible rate-up weight **within the relevant rarity tier** for the featured card(s). The banner details screen must show the exact featured-card odds and the full pool before a player spends a ticket or crystal. Never hide or silently change published rates.

## 4. Pity system

Pity uses four independent counters per banner family. Each counter tracks consecutive pulls since the player last received that rarity or a higher rarity.

| Guarantee | Hard threshold | Result if not naturally obtained |
|---|---:|---|
| Rare guarantee | 10 pulls | At least Rare |
| Epic guarantee | 30 pulls | At least Epic |
| Legendary guarantee | 60 pulls | At least Legendary |
| Mythic guarantee | 90 pulls | Mythic |

### Exact counter rules

- The counter advances once for every successfully resolved pull, whether the player uses 1x or 10x.
- At the threshold pull, the highest applicable guarantee takes priority. If the 30-pull Epic guarantee and 10-pull Rare guarantee are both due, the 30-pull pull guarantees Epic-or-better.
- Receiving Rare resets the Rare counter.
- Receiving Epic resets Rare and Epic counters.
- Receiving Legendary resets Rare, Epic, and Legendary counters.
- Receiving Mythic resets all four counters.
- A higher rarity always satisfies the lower-rarity guarantee.
- A Legendary pull does **not** reset the Mythic counter. The 90-pull Mythic guarantee therefore cannot be accidentally erased by receiving a Legendary.
- Counters persist across banner rotations within the same family and are not reset when a banner expires, the player logs out, or the game restarts.
- Pity is not shared across Standard, Featured, and Mythic families.
- The Recruitment details panel must show all four counters clearly, e.g. Rare 6/10 · Epic 18/30 · Legendary 42/60 · Mythic 42/90.

This is a hard-pity design. No undisclosed soft-pity ramp is included in v1. If soft pity is introduced later, its rate changes must be documented and visible.

## 5. Pull options and costs

Players can summon in two ways:

- **1x Pull:** spend one pull's cost and receive one result.
- **10x Pull:** spend ten pulls' cost and receive ten results.

A 10x pull is exactly ten sequential single pulls resolved in order. It does not change base odds, skip pity checks, or grant a hidden extra card. All pity thresholds apply inside the 10x sequence, so the tenth result can trigger a guarantee.

### First-pass resource proposal

- **Recruitment Ticket:** pays for one pull.
- **Summoning Crystal:** alternative earnable currency; 160 crystals = 1 pull.
- 10x pull costs 10 tickets or 1,600 crystals. No discount is applied in v1 so the displayed price remains transparent.
- Tickets and crystals are earned through gameplay. The v1 design does not require real-money purchases.

Exact reward amounts and weekly earning pace are economy-balance tasks. The UI must show the cost, current balance, and exact banner pool before confirmation.

## 6. How players earn recruitment resources

| Source | Proposed contribution |
|---|---|
| Ordinary Adventure encounters | Small, steady amount of Summoning Crystals or progress toward a Ticket. |
| Elite encounters | Larger crystal reward or a Ticket. |
| Boss victories | A meaningful Ticket/crystal reward; first-clear milestones may grant bonus Tickets. |
| Daily objectives | Small repeatable crystal income for varied play. |
| Weekly objectives | Larger crystal/Ticket rewards for sustained play. |
| Achievements and collection milestones | One-time Ticket or crystal rewards. |
| In-game shop | Limited stock of Tickets purchasable with earned gameplay currency; no direct card selection. |

Resource rewards should encourage varied play rather than require endless repetitive farming. Daily/weekly objectives must have multiple paths so a player is not forced into one specific mode. Exact amounts, caps, and reset times remain for the economy milestone.

Adventure encounters no longer grant a card choice directly as their default reward. They grant resources used in Recruitment. Exceptional story rewards may grant a named card only when explicitly authored as a unique progression unlock, never as a routine random battle drop.

## 7. Featured banner rules

- Each Featured banner identifies its featured card(s), rarity, start/end time, and exact rate-up odds.
- Rate-up changes only the weight among cards of the same rarity; it does not alter the published overall rarity rates.
- The banner must display the complete eligible pool and odds before a pull.
- Featured pity counters carry to the next Featured rotation.
- If a featured card is already at its ownership cap, its rate-up weight is redirected to other eligible cards of the same rarity or converted through the duplicate compensation rule. The player must never receive a dead pull.

A separate featured-card guarantee is intentionally not included in this first version; evaluate it after observing the base pity and duplicate economy.

## 8. Duplicate protection and card shards

The current proposed ownership/deck copy limits remain:

| Rarity | Maximum owned copies |
|---|---:|
| Common | 3 |
| Rare | 3 |
| Epic | 2 |
| Legendary | 1 |
| Mythic | 1 |

- If a pull grants a card below its ownership cap, add one copy to permanent Collection.
- If the card is already at its cap, convert the duplicate into **Card Shards** instead of wasting the pull.
- First-pass shard compensation: Common 5, Rare 15, Epic 40, Legendary 100, Mythic 300.
- Card Shards are used in a future crafting exchange. First-pass craft prices: Common 100, Rare 300, Epic 800, Legendary 2,000, Mythic 6,000.
- Crafting must respect the same ownership caps. Mythic crafting may be gated behind an Adventure milestone.
- Shard amounts and crafting prices are provisional and must be tuned together so duplicates feel useful without making high-rarity cards trivial to obtain.

## 9. Starter deck and active deck relationship

- Every new save receives the exact fixed 12-card Starter Deck from [Starter Deck & Card Recruitment](starter-deck-and-recruitment-v1.md).
- Gacha pulls add cards to permanent Collection, not directly to the battle deck.
- The player chooses which owned cards to add or swap at a safe point between battles.
- Active deck size remains 12–30 cards. Thirty is a maximum, not a target.
- The deck cannot contain more copies of a card than the player owns or the rarity copy limit allows.
- Gacha never removes cards from Collection or silently replaces an active-deck card.

## 10. Recruitment UX and presentation

The Recruitment page should contain:

1. Banner carousel or tabs: Standard, Featured, Mythic.
2. Large banner illustration and featured-card preview.
3. Clearly visible 1x and 10x pull controls, with costs beside each.
4. Current Ticket, Crystal, and Card Shard balances.
5. Four pity counters for the selected banner family.
6. A **Details / Rates** panel listing every rarity probability, featured rate-up, card pool, duplicate conversion, and banner expiry.
7. A summon history panel showing recent results and rarity.
8. A result reveal sequence with a skip option; skipping changes only presentation, never the RNG result.

### Rarity reveal direction

- Common: restrained reveal, quick and readable.
- Rare: stronger colored accent and a short reveal.
- Epic: more dramatic framing and effects.
- Legendary: cinematic reveal and distinctive sound/animation.
- Mythic: unique, exceptional reveal sequence. It must feel special without slowing down 1x/10x users who choose to skip.

Rarity visuals must remain consistent with the Fantasy Adventure Cartoon × Dark Fantasy art direction. Avoid generic neon overload.

## 11. RNG, saving, and anti-exploit requirements

- Pull results must be generated by trusted game logic, not by a client-side random roll.
- Each pull transaction must be atomic: deduct cost, resolve RNG, update pity, update ownership/shards, and write summon history exactly once.
- A repeated network request or retry with the same transaction ID must return the original result and must not charge or grant twice.
- Persist pity counters per account and banner family. Never store them only in local browser state.
- Persist the banner configuration/version used for the pull so historical results remain auditable after a rotation.
- Use a secure random source for production server-side pulls. Seeded deterministic RNG is appropriate for local tests and replay fixtures, not for live competitive reward generation.
- Log the probability table version, banner family, banner ID, result rarity/card ID, pity counters before/after, and transaction ID.
- Do not allow client clock changes, save rollback, repeated clicks, or reconnect retries to reset pity or duplicate rewards.
- If a transaction fails before commit, refund/restore the cost and do not advance pity. If the commit succeeds but the response is lost, a retry returns the committed result.

## 12. Implementation order

1. Build the Recruitment data model: banner family, banner ID/version, rarity pools, rates, costs, and eligibility.
2. Implement account-persisted currency balances and four pity counters per banner family.
3. Implement server-authoritative single-pull transaction and duplicate compensation.
4. Implement 10x as ten ordered pulls in one atomic batch with per-pull pity resolution.
5. Add summon history, rates/details panel, and banner rotation configuration.
6. Add Card Shards and crafting only after duplicate conversion and card ownership tests pass.
7. Add reveal animations after the economy and transaction behavior are verified.

## 13. Acceptance tests

- New accounts receive the exact 12-card Starter Deck without using gacha.
- A single pull deducts exactly one pull cost and grants exactly one result.
- A 10x pull deducts exactly ten pull costs and resolves ten ordered results.
- The tenth pull guarantees Rare-or-better if no Rare-or-better was obtained in the preceding nine pulls.
- The 30th, 60th, and 90th thresholds guarantee Epic-or-better, Legendary-or-better, and Mythic respectively when the corresponding counter is due.
- Higher rarity results reset all lower-tier pity counters but do not reset higher-tier counters; specifically, Legendary does not reset Mythic pity.
- Pity carries across rotations within the same banner family and does not cross between families.
- Pity persists through logout, restart, reconnect, and banner expiry.
- A duplicate below the ownership cap increases owned count; a duplicate at cap converts to the correct shard amount.
- A pull retry with the same transaction ID never deducts or grants twice.
- A failed, uncommitted pull does not consume currency or advance pity.
- The displayed odds and banner pool match the exact configuration used by the pull.
- Gacha results enter Collection and never silently modify the active deck.

## 14. Open balance items

- Playtest the 55/28/12/4/1 rarity distribution against the 42-card pool and expected weekly resource income.
- Tune crystal/Ticket rewards so free players have a satisfying, predictable summon cadence without trivializing Legendary/Mythic collection.
- Revisit shard compensation and crafting prices after measuring duplicate frequency.
- Decide the exact Adventure milestone that unlocks the Mythic banner.
- Decide banner rotation duration and featured-card lineup size.
- Re-evaluate whether a featured-card guarantee is needed after the first economy playtest.
