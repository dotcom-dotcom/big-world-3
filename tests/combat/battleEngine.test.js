import test from 'node:test';
import assert from 'node:assert/strict';
import { cardDefinitionsV1 } from '../../src/data/cardCatalogue.ts';
import { STARTER_DECK_IDS } from '../../src/data/starterDeck.ts';
import { qaEnemyFixtures } from '../../src/data/qaEnemyFixtures.ts';
import { createBattle, endPlayerTurn, playCard } from '../../src/engine/combat/battleEngine.ts';
import { grantEnergy, createTurnEnergy } from '../../src/engine/combat/energy.ts';
import { resolveDirectHit } from '../../src/engine/combat/damage.ts';
import { validateCardDefinitions, validateEnemyDefinitions, validateBattleDeck } from '../../src/engine/combat/validateCombatData.ts';

function makeBattle() {
  return createBattle({
    playerMaxHp: 50,
    enemy: qaEnemyFixtures[0],
    cards: cardDefinitionsV1,
    deck: [...STARTER_DECK_IDS],
    shuffle: (cards) => cards,
    randomSeed: 12345,
  });
}

test('70-card catalogue, QA enemies and 12-card starter deck validate', () => {
  assert.equal(cardDefinitionsV1.length, 70);
  assert.equal(validateCardDefinitions(cardDefinitionsV1).valid, true);
  assert.equal(validateEnemyDefinitions(qaEnemyFixtures).valid, true);
  assert.equal(validateBattleDeck(STARTER_DECK_IDS, cardDefinitionsV1).valid, true);
});

test('battle setup draws five cards and starts with three Energy', () => {
  const state = makeBattle();
  assert.equal(state.hand.length, 5);
  assert.equal(state.energy.energy, 3);
  assert.equal(state.player.hp, 50);
  assert.equal(state.enemy.hp, 40);
});

test('bonus Energy is capped at four even after spending', () => {
  let turn = createTurnEnergy();
  const first = grantEnergy(turn, 3);
  turn = { ...first.turn, energy: first.turn.energy - 2 };
  const second = grantEnergy(turn, 3);
  assert.equal(second.granted, 1);
  assert.equal(second.turn.bonusGranted, 4);
  assert.equal(second.turn.energy, 5);
});

test('Shield consumes one whole hit before Block', () => {
  const target = { hp: 20, maxHp: 20, block: 5, statuses: { shield: { stacks: 1 } } };
  const first = resolveDirectHit(target, {
    amount: 6, damageType: 'attack', scalesWithStrength: false,
    affectedByWeak: false, affectedByVulnerable: false,
  });
  assert.equal(first.shieldConsumed, true);
  assert.equal(target.block, 5);
  const second = resolveDirectHit(target, {
    amount: 6, damageType: 'attack', scalesWithStrength: false,
    affectedByWeak: false, affectedByVulnerable: false,
  });
  assert.equal(second.blockLost, 5);
  assert.equal(second.hpLost, 1);
  assert.equal(target.hp, 19);
});

test('Freeze cancels a committed Attack after Energy payment', () => {
  const state = makeBattle();
  state.player.statuses.freeze = { stacks: 1 };
  const result = playCard(state, 'fire-ember-slash', cardDefinitionsV1);
  assert.equal(result.played, true);
  assert.equal(result.cancelledByFreeze, true);
  assert.equal(result.state.energy.energy, 2);
  assert.equal(result.state.cardsCommittedThisTurn, 1);
  assert.equal(result.state.discardPile.includes('fire-ember-slash'), true);
  assert.equal(result.state.player.statuses.freeze, undefined);
  assert.equal(result.state.enemy.hp, 40);
});

test('rejected play does not spend Energy, count, discard, or consume Freeze', () => {
  const state = makeBattle();
  state.energy.energy = 0;
  state.player.statuses.freeze = { stacks: 1 };
  const result = playCard(state, 'fire-ember-slash', cardDefinitionsV1);
  assert.equal(result.played, false);
  assert.equal(result.state.energy.energy, 0);
  assert.equal(result.state.cardsCommittedThisTurn, 0);
  assert.equal(result.state.player.statuses.freeze.stacks, 1);
  assert.equal(result.state.hand.includes('fire-ember-slash'), true);
});

test('once-per-turn Power trigger resolves only once across multiple cards', () => {
  const state = makeBattle();
  const power = cardDefinitionsV1.find((card) => card.id === 'fire-inferno-heart');
  assert.ok(power);
  state.activePowers.push({ card: power, activationOrder: 0, triggerUses: {} });
  const first = playCard(state, 'fire-ember-slash', cardDefinitionsV1);
  const second = playCard(first.state, 'fire-cinder-guard', cardDefinitionsV1);
  assert.equal(second.state.enemy.statuses.burn.stacks, 2);
});

test('Stun skips the next player action turn and preserves Freeze', () => {
  const state = makeBattle();
  state.player.statuses.stun = { stacks: 1 };
  state.player.statuses.freeze = { stacks: 1 };
  const nextTurn = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(nextTurn.playerActionSkipped, true);
  assert.equal(nextTurn.player.statuses.stun.stacks, 1);
  assert.equal(nextTurn.player.statuses.freeze.stacks, 1);
  const afterSkippedTurn = endPlayerTurn(nextTurn, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(afterSkippedTurn.player.statuses.stun, undefined);
  assert.equal(afterSkippedTurn.player.statuses.freeze.stacks, 1);
});

test('Burn tick does not emit after_damage_dealt for player Powers', () => {
  const state = makeBattle();
  const observer = {
    id: 'qa-observer-power', name: 'Observer', element: 'light', rarity: 'common',
    cardType: 'power', energyCost: 1, effects: [], effectText: '', loreText: '',
    powerTriggers: [{
      event: 'after_damage_dealt',
      limit: { type: 'max_per_turn', max: 20 },
      effects: [{ kind: 'gain_block', target: 'self', amount: 5 }],
    }],
  };
  state.activePowers.push({ card: observer, activationOrder: 0, triggerUses: {} });
  state.enemy.statuses.burn = { stacks: 1 };
  const afterTurn = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(afterTurn.player.block, 0);
  assert.equal(afterTurn.enemy.hp, 39);
});

test('fully blocked player damage does not trigger after_damage_dealt', () => {
  const state = makeBattle();
  const observer = {
    id: 'qa-observer-power', name: 'Observer', element: 'light', rarity: 'common',
    cardType: 'power', energyCost: 1, effects: [], effectText: '', loreText: '',
    powerTriggers: [{
      event: 'after_damage_dealt',
      limit: { type: 'max_per_turn', max: 20 },
      effects: [{ kind: 'gain_block', target: 'self', amount: 5 }],
    }],
  };
  state.activePowers.push({ card: observer, activationOrder: 0, triggerUses: {} });
  state.enemy.block = 20;
  const result = playCard(state, 'fire-ember-slash', cardDefinitionsV1);
  assert.equal(result.state.player.block, 0);
  assert.equal(result.state.enemy.hp, 40);
});
