# Legends of the Eternal Deck

A mobile- and desktop-friendly fantasy collectible card game with turn-based battles and roguelite adventure progression.

> **Project status:** Early foundation + first Collection UI/art prototype. A Render Static Site preview Blueprint and CI checks are now prepared on `design/combat-rules-v1.1-review`; the current repository is still a starter implementation, not a complete game. Battle Engine and core gameplay runtime remain unimplemented.

## Product vision

Build a polished **Fantasy Adventure Cartoon × Dark Fantasy** card battler: expressive characters and creatures, readable silhouettes, painterly environments, rich but controlled colors, and a consistent illustrated world. Avoid generic neon-heavy AI art and avoid making every card equally flashy.

### Core pillars

1. **Collect:** own cards permanently, inspect them, and build decks.
2. **Battle:** tactical turn-based card combat with energy, status effects, and readable feedback.
3. **Adventure:** branching roguelite journeys with encounters, events, shops, rests, treasures, elites, and bosses.
4. **Progress:** permanent collection/account progression must remain separate from temporary run rewards and run-only upgrades.

## Game design baseline

### Elements
- Fire
- Water
- Nature
- Lightning
- Earth
- Light
- Dark

Each element needs a distinct strategic identity, visual language, strengths, and weaknesses. Avoid making an element simply a recolor of another.

### Rarities
- Common
- Rare
- Epic
- Legendary
- Mythic

Rarity should communicate both collectibility and presentation, **not just raw stats**. Common cards should be restrained and readable; Rare adds detail; Epic earns a stronger composition; Legendary feels iconic; Mythic is exceptional and visually unmistakable. Do not let rarity labels or badges cover the illustration.

### Initial card-set target

Original baseline: **42 cards**, six per element. This has since been expanded into a **70-card design proposal**, with ten cards per element; see the 70-card expansion document below. The original 42-card rarity table remains the baseline distribution:

| Rarity | Target |
| --- | ---: |
| Common | 14 |
| Rare | 12 |
| Epic | 8 |
| Legendary | 5 |
| Mythic | 3 |
| **Total** | **42** |

This is a planning target, not a locked balance sheet. Final counts may change after playtesting. Each card must have a clear gameplay job and a reason to be included in a deck.

### Card data and combat rules

Every card should define, as applicable:
- Stable ID, name, element, rarity, card type, and art key
- Energy cost
- Explicit typed effects, targets, status applications, and bounded Power triggers
- Player-facing rules text and lore copy
- Evolution path and unlock requirements, if supported

Combatant HP, Max HP, Block, Strength, and statuses belong to the hero/enemy state, not to action-card stat fields. Legacy card `hp`, `attack`, and `def` values are display-only during migration.

**Approved first-battle model (2026-12-15):** action-card combat, not a creature-board battler. The player hero fights an enemy directly; Attack, Skill, Spell, and Power cards are actions/effects, not summonable units. HP, Max HP, Block, Strength, and statuses belong to combatants. Card mechanics must be represented by typed effect data; `effectText` is display copy only. The legacy card `hp` / `attack` / `def` fields are inconsistent and must not be treated as authoritative combat rules.

### Battle baseline
- Turn-based combat.
- Refill to exactly 3 Energy at the start of every player turn; bonus Energy is capped at +4 per turn (maximum 7 Energy available to spend).
- All bonus Energy sources use one shared grant function; spending Energy never reopens the +4 cap.
- Draw 5 cards initially and 1 card at the start of each later player turn; maximum hand size 10.
- A hard limit of 30 cards played per player turn prevents infinite 0-cost loops.
- Status vocabulary to standardize: Burn, Poison, Freeze, Stun, Shield, Regeneration, Weak, Vulnerable, Silence, Strength.
- AI difficulties: Easy, Normal, Hard, Expert.
- Start with a 12-card battle deck; expand it gradually through recruitment and progression.
- Battle deck size may grow up to a hard maximum of 30 cards. Thirty is a ceiling, not a required starting size or target every player must reach.
- Recruited cards enter the permanent collection first; players choose whether to add or swap them into the battle deck between battles.

### Adventure baseline

Branching map nodes may include normal combat, elite combat, rest, shop, event, treasure, and boss. Run-only cards/upgrades reset when a run ends; permanent owned cards never disappear because a run ended.

## Current repository snapshot

The current main branch contains:
- React + TypeScript + Vite foundation
- Main Menu and Collection UI prototypes
- Five sample card-art assets (Fire, Water, Nature, Lightning, Dark)
- Mock card data and initial card rules
- Placeholder Adventure and Deck Builder screens

Important gaps:
- The five sample artworks do not yet cover all seven elements.
- Card data is still mock/prototype content; do not treat it as the final 42-card set.
- Adventure and Deck Builder are placeholders.
- No production backend, authentication, persistence, or multiplayer implementation is claimed by this README.

## Work assignments

| Owner | Responsibility | Working agreement |
| --- | --- | --- |
| **User / Product Owner** | Final decisions on scope, priorities, feel, and acceptance | Approves milestone completion; protects project scope and backups. |
| **ChatGPT — Game Director & QA** | Game rules, 42-card roster, ability text, balance pass, task briefs, test plans, review | Prepare decisions and precise implementation briefs before coding tasks are handed off. |
| **Gemini — Art Director / Independent Reviewer** | Critique visual consistency, rarity hierarchy, readability, and art direction | Review screenshots or samples; provide actionable findings, not broad redesign requests. |
| **Claude — Independent Systems Reviewer** | Review rules consistency, architecture risks, edge cases, and implementation readiness | Design/review only unless the Product Owner explicitly assigns code work. |
| **Antigravity — Lead Implementer** | Modify the checked-out project, implement approved tasks, run checks, report changed files | One scoped task at a time. Preserve existing behavior; do not silently expand scope. |

### Collaboration rules

- Only **one AI edits project files at a time**. Antigravity is the implementation owner; reviewers should not concurrently edit the same files.
- Keep tasks small and explicit. Do design, data planning, and review before spending implementation quota.
- Before a significant change: inspect the current code, make a Git checkpoint, and state the exact files allowed to change.
- After each implementation task: run the relevant checks (npm run build and lint if configured), report results, and summarize changed files.
- Never claim a feature is complete just because its screen exists. Distinguish prototype, implemented, tested, and production-ready.
- Do not overwrite or delete unrelated code. Avoid large refactors during a narrowly scoped task.
- Keep secrets, API keys, and private credentials out of the repository.

## Roadmap and task board

### Milestone 0 — Foundation and visual prototype
- [x] React + TypeScript + Vite foundation committed.
- [x] Main Menu and first Collection UI prototype committed.
- [x] Five sample card illustrations added.
- [ ] Review the five samples against the agreed art direction and fix only high-impact inconsistencies.
- [x] Choose action-card combat (hero versus enemy); legacy HP / ATK / DEF card fields are not the v1 combat model.

### Milestone 1 — Card-game design package
**Lead:** ChatGPT (design); **Review:** Gemini; **Approval:** User.
- [x] Draft the 42-card roster: six proposed cards per element (see docs/card-roster-v1.md).
- [x] Assign first-pass rarity, type, cost, role, ability, and concise rules text to all 42 cards (docs/card-set-v1.0-proposal.md); numeric balance remains provisional.
- [x] Draft distinct elemental identities (see docs/card-roster-v1.md); matchup numbers remain untested.
- [x] Draft combat keywords, turn timing, damage, and status rules (see docs/combat-rules-v1.md).
- [ ] Run a first-pass numeric balance review after the combat schema is agreed.
- [x] Draft a typed card-effect data contract (docs/card-effect-data-contract-v1.md).
- [x] Product Owner approved action-card combat direction A on 2026-12-15.
- [x] Finalize core v1 combat decisions and typed-schema proposal; source migration and implementation remain pending.

### Milestone 2 — Collection and deck building
**Lead:** Antigravity; **Design/QA:** ChatGPT; **Visual review:** Gemini.
- [ ] Integrate approved card data without breaking the existing Collection.
- [ ] Implement the 12-card opening deck and Gacha Recruitment system (docs/starter-deck-and-recruitment-v1.md; docs/recruitment-gacha-v1.md).
- [ ] Finish card detail/readability states and responsive layouts.
- [ ] Implement the 12-card opening deck, gacha pulls/pity/duplicate conversion, and 12–30-card deck editing with documented ownership limits.
- [ ] Add tests for card data validation and deck rules.

### Milestone 3 — Playable battle prototype
**Lead:** Antigravity; **Rules/QA:** ChatGPT.
- [ ] Implement deterministic turn, energy, draw, play-card, attack, and end-turn rules.
- [ ] Implement status effects with explicit duration and resolution timing.
- [ ] Add a basic AI opponent, then difficulty levels.
- [ ] Add battle log and clear win/loss conditions.
- [ ] Test edge cases: empty draw pile, insufficient energy, defeated units, status stacking, and turn transitions.

### Milestone 4 — Adventure loop
**Lead:** Antigravity; **Content/design:** ChatGPT.
- [ ] Build branching map and node types.
- [ ] Add encounters, rewards, shops, events, rests, elites, and bosses.
- [ ] Separate permanent collection ownership from temporary run state.
- [ ] Add save/recovery behavior only after the run-state model is stable.

### Milestone 5 — Persistence and release hardening
- [ ] Choose and document backend/auth/persistence architecture before integration.
- [ ] Validate rewards and progression server-side if/when an online backend is introduced.
- [ ] Add automated tests, responsive QA, error states, and recovery checks.
- [ ] Document setup, scripts, environment variables, and deployment.

## Development

This project currently uses React, TypeScript, and Vite.

Typical local commands:

~~~bash
npm install
npm run dev
npm run build
npm run lint
~~~

Check package.json before relying on a script name; not every environment may define lint.

## Decision log

- **2026-12-14:** Confirmed the project identity as *Legends of the Eternal Deck*.
- **2026-12-14:** Chosen art direction: Fantasy Adventure Cartoon × Dark Fantasy; painterly, expressive, coherent, controlled effects.
- **2026-12-14:** Set the first card-set planning target to 42 cards, six per element; rarity counts remain provisional.
- **2026-12-14:** Agreed to conserve Antigravity implementation quota by completing design and review work before the next coding task.
- **2026-12-15:** Product Owner selected combat direction A: direct hero-versus-enemy action-card combat. No creature summon board in the first playable battle.
- **2026-12-15:** Product Owner approved base Energy 3 per player turn, +4 bonus Energy cap, Starter Deck card costs no higher than 3, automatic Riverlands farmer assignment, and a 20–25 eligible-win Wellspring target. Riverlands is deferred until the Battle Engine and Adventure loop are stable.
- **2026-12-15:** Product Owner approved Block reset at the owner's next turn start, Freeze-cancelled Attacks still consuming Energy and being discarded, Stun skipping the action turn while turn-boundary effects resolve, and a 30-card-per-turn play cap.
- **2026-12-15:** Added a concrete 42-card v1 design proposal. All card costs/effects remain provisional until playtesting; the starting battle deck will contain 12 cards and expand gradually to a maximum of 30 through recruitment.
- **2026-12-15:** Product Owner chose a dedicated Gacha Recruitment system: pity carries across banners of the same family, with both 1x and 10x pulls. The opening 12-card Starter Deck remains a fixed tutorial grant.


## Design documents

- [42-Card Set v1.0 Proposal](docs/card-set-v1.0-proposal.md): first-pass costs, effects, roles, rarity, and contract constraints for all 42 cards.
- [First 42 Cards — Roster Draft v0.1](docs/card-roster-v1.md): original concept roster and elemental identities.
- [Combat Rules v1.1](docs/combat-rules-v1.md): approved turn sequence, Energy, Block, Freeze, Stun, statuses, and test matrix.
- [Combat Resolution Clarifications v1](docs/combat-resolution-clarifications-v1.md): approved event attribution, exact Freeze/Stun timing, Power queue semantics, and lethal-resolution precedence.
- [Starter Deck & Card Recruitment v1](docs/starter-deck-and-recruitment-v1.md): exact 12-card opening deck and 12–30-card growth.
- [Recruitment Gacha System v1](docs/recruitment-gacha-v1.md): banner families, rarity odds, pity carry-over, 1x/10x pulls, currencies, duplicates, and anti-exploit requirements.
- [Card Effect Data Contract v1.1](docs/card-effect-data-contract-v1.md): typed effect payloads, Power triggers, validation rules, and migration steps.
- [70-Card Expansion Proposal](docs/card-expansion-70-v1.md): expands the catalogue to ten cards per element; the TypeScript payload catalogue is authoritative for exact effects.
- [70-Card Typed Effect Catalogue](docs/card-catalogue-70-effects-v1.ts): structured design payloads for all 70 cards; not yet runtime data.
- [70-Card Catalogue Structural Validation Report](docs/card-catalogue-validation-report-v1.md): records a clean structural validation of all 70 payloads; not a balance or runtime sign-off.
- [70-Card Numerical & Interaction Audit](docs/card-balance-audit-70-v1.md): static cost-to-value review, Power/status risks, and deterministic playtest matrix.
- [Enemy Test Fixtures & Battle QA v1](docs/enemy-test-fixtures-v1.md): five deterministic single-enemy test fixtures and 44 engine acceptance scenarios; all enemy numbers are test-only, not production balance.
- [Battle Engine QA Test Oracle v1](docs/battle-engine-qa-test-oracle-v1.md): concrete preconditions, actions, expected state transitions, event counts, and eight numeric damage vectors for QA-001–QA-044.
- [Power Trigger Registry v1](docs/power-trigger-registry-v1.md): exact event/limit/effect registry for all 16 Powers, Power-specific acceptance tests, and one explicit cleanse-rule blocker.
- [Render Deployment v1](docs/render-deployment-v1.md): preview-site setup, CI/deploy gates, limitations, and rollback instructions.
- [Battle Engine Implementation Brief v1](docs/battle-engine-implementation-brief-v1.md): scoped Antigravity handoff, checkpoints, allowed files, test requirements, and definition of done.
