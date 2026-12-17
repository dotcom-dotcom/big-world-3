# 70-Card Catalogue Structural Validation Report v1

**Validation date:** 2026-12-15  
**Branch:** `design/combat-rules-v1.1-review`  
**Input:** `docs/card-catalogue-70-effects-v1.ts`  
**Input blob SHA at validation:** `aea508e7e2a6243a6a086a5dcc49a0995550fbd1`  
**Status:** Structural checks passed; semantic play balance and runtime integration are not certified.

## 1. Result

**70 / 70 structurally valid**

The TypeScript catalogue payload was extracted and parsed as structured card data. All 70 entries passed the checks listed below. No catalogue content was modified during validation.

## 2. Catalogue counts

| Dimension | Count |
|---|---:|
| Total cards | 70 |
| Unique IDs | 70 |
| Fire / Water / Nature / Lightning / Earth / Light / Dark | 10 each |
| Common | 21 |
| Rare | 19 |
| Epic | 15 |
| Legendary | 10 |
| Mythic | 5 |
| Attack | 17 |
| Skill | 18 |
| Spell | 19 |
| Power | 16 |

## 3. Structural checks performed

- Every card has a unique non-empty ID and non-empty name, effect text, and lore text.
- Card type is one of Attack, Skill, Spell, or Power.
- Energy cost is an integer from 0 through 10.
- Entry effect count does not exceed 8.
- Every Power has a meaningful entry effect or at least one trigger; non-Powers do not define passive triggers.
- Power trigger count does not exceed 4; each trigger has a supported event, supported limit type, and non-empty effect list of at most 8 effects.
- `max_per_turn` limits use a positive integer.
- Every effect kind is supported by the catalogue contract.
- Every effect target is supported; damage effects target an enemy, and self-only effects target self.
- Damage amount is 1–30; hit count is 1–5; damage type is supported; all three damage modifier flags are present and boolean.
- True damage does not enable Strength, Weak, or Vulnerable modifiers.
- Status IDs are recognized; stack requests are 1–10; explicit duration is 1–5 and used only for Weak, Vulnerable, Silence, or temporary Strength.
- Block, healing, draw, Energy, HP-cost, and cleanse numeric fields satisfy the documented positive integer safety bounds.
- HP-cost effects include a valid minimum remaining HP value.

## 4. Presentation-text spot check

A heuristic scan comparing visible numerals in `effectText` against numeric values in typed effects surfaced 11 review candidates. Manual inspection found these were expected wording differences: hit counts expressed as “twice/three times”, one-turn duration values, and `minRemaining: 1` clauses. No numeric contradiction was identified in those candidates. This is a targeted spot check, not a full natural-language equivalence proof.

## 5. What this does not prove

This is a structural validation of the design payload, not a simulation or a balance sign-off.

It does not prove:
- Effect text is semantically identical to every typed payload.
- Cards are balanced against each other or against enemy fixtures.
- Power interactions are safe in the runtime engine.
- The proposed effects have been implemented in the app.
- The catalogue is wired into Collection, Recruitment, Deck Builder, or combat.
- Build, lint, or automated runtime tests pass.

Those checks remain separate acceptance gates. In particular, use the Battle Engine QA Test Oracle and the 70-Card Numerical & Interaction Audit during implementation and playtesting.

## 6. Starter Deck cross-check

The 12 entries in `docs/starter-deck-and-recruitment-v1.md` were cross-checked against the 70-card catalogue by card name. All 12 are present, and each has the same card type and Energy cost (all cost 1). The starter-deck effect summaries were also checked against the catalogue's visible effect text; no mismatch was found. This verifies design-data alignment only, not runtime wiring.

## 7. Revalidation

Re-run these structural checks whenever the catalogue changes. Treat this report as stale if the catalogue blob SHA differs from the input SHA above. Do not edit the catalogue merely to make the report pass; report the exact invalid card ID and field for Product Owner review.
