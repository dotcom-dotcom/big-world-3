import test from 'node:test';
import assert from 'node:assert/strict';
import { cardDefinitionsV1 } from '../../src/data/cardCatalogue.ts';
import { STARTER_DECK_IDS } from '../../src/data/starterDeck.ts';
import { qaEnemyFixtures } from '../../src/data/qaEnemyFixtures.ts';
import { createBattle, endPlayerTurn, playCard } from '../../src/engine/combat/battleEngine.ts';

function makeBattle(enemy = qaEnemyFixtures[0]) {
  return createBattle({
    playerMaxHp: 50,
    enemy,
    cards: cardDefinitionsV1,
    deck: [...STARTER_DECK_IDS],
    shuffle: (cards) => cards,
    randomSeed: 6789,
  });
}

function observerPower(id, event, effect) {
  return {
    id, name: id, element: 'light', rarity: 'common', cardType: 'power',
    energyCost: 1, effects: [], effectText: '', loreText: '',
    powerTriggers: [{ event, limit: { type: 'max_per_turn', max: 20 }, effects: [effect] }],
  };
}

test('second player turn draws one card, unless Stunned', () => {
  const state = makeBattle();
  const openingCount = state.hand.length;
  const nextTurn = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(nextTurn.turn, 2);
  assert.equal(nextTurn.hand.length, openingCount + 1);
});

test('Freeze-cancelled Attack still consumes the 30th committed play', () => {
  const state = makeBattle();
  state.cardsCommittedThisTurn = 29;
  state.player.statuses.freeze = { stacks: 1 };
  const cancelled = playCard(state, 'fire-ember-slash', cardDefinitionsV1);
  assert.equal(cancelled.cancelledByFreeze, true);
  assert.equal(cancelled.state.cardsCommittedThisTurn, 30);
  const rejected = playCard(cancelled.state, 'fire-cinder-guard', cardDefinitionsV1);
  assert.equal(rejected.played, false);
  assert.equal(rejected.state.energy.energy, cancelled.state.energy.energy);
});

test('enemy Freeze cancels and consumes an Attack intent', () => {
  const state = makeBattle();
  state.enemy.statuses.freeze = { stacks: 1 };
  const nextTurn = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(nextTurn.player.hp, 50);
  assert.equal(nextTurn.enemyIntentIndex, 1);
  assert.equal(nextTurn.enemy.statuses.freeze, undefined);
});

test('enemy Stun takes priority over Freeze and preserves Freeze', () => {
  const state = makeBattle();
  state.enemy.statuses.stun = { stacks: 1 };
  state.enemy.statuses.freeze = { stacks: 1 };
  const nextTurn = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(nextTurn.player.hp, 50);
  assert.equal(nextTurn.enemyIntentIndex, 1);
  assert.equal(nextTurn.enemy.statuses.stun, undefined);
  assert.equal(nextTurn.enemy.statuses.freeze.stacks, 1);
});

test('enemy defeat opens the bounded after_enemy_defeated Power window', () => {
  const state = makeBattle();
  state.enemy.hp = 7;
  state.activePowers.push({
    card: observerPower('qa-victory-power', 'after_enemy_defeated', {
      kind: 'gain_block', target: 'self', amount: 5,
    }),
    activationOrder: 0,
    triggerUses: {},
  });
  const result = playCard(state, 'fire-ember-slash', cardDefinitionsV1);
  assert.equal(result.state.result, 'victory');
  assert.equal(result.state.player.block, 5);
  assert.equal(result.state.eventQueue.length, 0);
});

test('Power recursion is FIFO and bounded at twenty effect resolutions', () => {
  const state = makeBattle();
  state.activePowers.push(
    { card: observerPower('qa-loop-a', 'after_block_gained', { kind: 'gain_block', target: 'self', amount: 1 }), activationOrder: 0, triggerUses: {} },
    { card: observerPower('qa-loop-b', 'after_block_gained', { kind: 'gain_block', target: 'self', amount: 1 }), activationOrder: 1, triggerUses: {} },
  );
  const result = playCard(state, 'fire-cinder-guard', cardDefinitionsV1);
  assert.equal(result.state.debugWarnings.length, 1);
  assert.match(result.state.debugWarnings[0], /Power resolution cap reached/);
  assert.equal(result.state.eventQueue.length, 0);
});
