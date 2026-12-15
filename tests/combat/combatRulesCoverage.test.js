import test from 'node:test';
import assert from 'node:assert/strict';
import { cardDefinitionsV1 } from '../../src/data/cardCatalogue.ts';
import { STARTER_DECK_IDS } from '../../src/data/starterDeck.ts';
import { qaEnemyFixtures } from '../../src/data/qaEnemyFixtures.ts';
import { createBattle, endPlayerTurn, playCard } from '../../src/engine/combat/battleEngine.ts';
import { resolveDirectHit } from '../../src/engine/combat/damage.ts';
import { createTurnEnergy, grantEnergy } from '../../src/engine/combat/energy.ts';
import { validateBattleDeck } from '../../src/engine/combat/validateCombatData.ts';
import { applyStatus, cleanseStatuses, decrementTimedStatuses, resolveDamageOverTime } from '../../src/engine/combat/statuses.ts';
import { validateCardDefinitions, validateEnemyDefinitions } from '../../src/engine/combat/validateCombatData.ts';

function makeBattle() {
  return createBattle({
    playerMaxHp: 50,
    enemy: qaEnemyFixtures[0],
    cards: cardDefinitionsV1,
    deck: [...STARTER_DECK_IDS],
    shuffle: (cards) => cards,
    randomSeed: 24680,
  });
}

function customCard(id, effects, cardType = 'skill', powerTriggers) {
  return {
    id, name: id, element: 'light', rarity: 'common', cardType,
    energyCost: 0, effects, powerTriggers, effectText: id, loreText: '',
  };
}

function power(id, event, effects, limit = { type: 'once_per_turn' }) {
  return customCard(id, [], 'power', [{ event, limit, effects }]);
}

test('Freeze is preserved when a Skill is played', () => {
  const state = makeBattle();
  state.player.statuses.freeze = { stacks: 1 };
  const result = playCard(state, 'fire-cinder-guard', cardDefinitionsV1);
  assert.equal(result.played, true);
  assert.equal(result.cancelledByFreeze, false);
  assert.equal(result.state.player.statuses.freeze.stacks, 1);
  assert.equal(result.state.player.block, 7);
});

test('Burn and Poison bypass Block and Shield and decay by one stack', () => {
  const target = { hp: 20, maxHp: 20, block: 9, statuses: { shield: { stacks: 1 }, burn: { stacks: 2 }, poison: { stacks: 3 } } };
  assert.equal(resolveDamageOverTime(target, 'burn'), 2);
  assert.equal(target.hp, 18);
  assert.equal(target.block, 9);
  assert.equal(target.statuses.shield.stacks, 1);
  assert.equal(target.statuses.burn.stacks, 1);
  assert.equal(resolveDamageOverTime(target, 'poison'), 3);
  assert.equal(target.hp, 15);
  assert.equal(target.statuses.poison.stacks, 2);
});

test('Stun applied after the action gate does not cancel the current action', () => {
  const state = makeBattle();
  const applyStun = customCard('qa-apply-stun', [
    { kind: 'apply_status', target: 'self', status: 'stun', stacks: 1 },
  ]);
  state.hand.push(applyStun.id);
  const cards = [...cardDefinitionsV1, applyStun];
  const applied = playCard(state, applyStun.id, cards);
  assert.equal(applied.played, true);
  assert.equal(applied.state.playerActionSkipped, false);
  const stillPlayable = playCard(applied.state, 'fire-cinder-guard', cards);
  assert.equal(stillPlayable.played, true);
  const nextTurn = endPlayerTurn(stillPlayable.state, qaEnemyFixtures[0], cards);
  assert.equal(nextTurn.playerActionSkipped, true);
});

test('draw effects obey the ten-card hand limit', () => {
  const state = makeBattle();
  const drawCard = customCard('qa-draw-ten', [{ kind: 'draw', target: 'self', amount: 10 }]);
  state.hand.push(drawCard.id);
  const cards = [...cardDefinitionsV1, drawCard];
  const result = playCard(state, drawCard.id, cards);
  assert.equal(result.state.hand.length, 10);
  assert.equal(result.state.discardPile.includes(drawCard.id), true);
});

test('empty draw and discard piles produce no fatigue damage or invented draw', () => {
  const state = makeBattle();
  const drawCard = customCard('qa-draw-empty', [{ kind: 'draw', target: 'self', amount: 3 }]);
  state.hand.push(drawCard.id);
  state.drawPile = [];
  state.discardPile = [];
  const result = playCard(state, drawCard.id, [...cardDefinitionsV1, drawCard]);
  assert.equal(result.state.hand.length, 5);
  assert.equal(result.state.player.hp, 50);
});

test('Power entry effects resolve before registration and cannot self-trigger', () => {
  const state = makeBattle();
  const entryPower = customCard(
    'qa-entry-power',
    [{ kind: 'gain_block', target: 'self', amount: 1 }],
    'power',
    [{ event: 'after_card_played', limit: { type: 'once_per_battle' }, effects: [{ kind: 'gain_block', target: 'self', amount: 5 }] }],
  );
  state.hand.push(entryPower.id);
  const result = playCard(state, entryPower.id, [...cardDefinitionsV1, entryPower]);
  assert.equal(result.state.player.block, 1);
  assert.equal(result.state.activePowers.length, 1);
});

test('an existing Power sees a newly played Power card event', () => {
  const state = makeBattle();
  const existing = power('qa-existing-power', 'after_card_played', [{ kind: 'gain_block', target: 'self', amount: 2 }]);
  const newPower = customCard('qa-new-power', [{ kind: 'gain_block', target: 'self', amount: 1 }], 'power', []);
  state.activePowers.push({ card: existing, activationOrder: 0, triggerUses: {} });
  state.hand.push(newPower.id);
  const result = playCard(state, newPower.id, [...cardDefinitionsV1, newPower]);
  assert.equal(result.state.player.block, 3);
  assert.equal(result.state.activePowers.some((item) => item.card.id === newPower.id), true);
});

test('HP cost bypasses Shield and Block and emits no damage event', () => {
  const state = makeBattle();
  const costCard = customCard('qa-hp-cost', [
    { kind: 'lose_hp', target: 'self', amount: 2, minRemaining: 1 },
    { kind: 'gain_block', target: 'self', amount: 10 },
  ]);
  const observer = power('qa-damage-observer', 'after_damage_dealt', [{ kind: 'gain_block', target: 'self', amount: 5 }]);
  state.hand.push(costCard.id);
  state.player.block = 4;
  state.player.statuses.shield = { stacks: 1 };
  state.activePowers.push({ card: observer, activationOrder: 0, triggerUses: {} });
  const result = playCard(state, costCard.id, [...cardDefinitionsV1, costCard]);
  assert.equal(result.state.player.hp, 48);
  assert.equal(result.state.player.statuses.shield.stacks, 1);
  assert.equal(result.state.player.block, 14);
});

test('duplicate Power IDs cannot be activated twice', () => {
  const state = makeBattle();
  const powerCard = cardDefinitionsV1.find((card) => card.id === 'fire-inferno-heart');
  assert.ok(powerCard);
  state.activePowers.push({ card: powerCard, activationOrder: 0, triggerUses: {} });
  state.hand.push(powerCard.id);
  const result = playCard(state, powerCard.id, cardDefinitionsV1);
  assert.equal(result.played, false);
  assert.equal(result.state.energy.energy, 3);
  assert.equal(result.state.hand.includes(powerCard.id), true);
});

test('status stack caps and timed-status expiry are enforced', () => {
  const combatant = { hp: 20, maxHp: 20, block: 0, statuses: {} };
  applyStatus(combatant, 'burn', 20);
  applyStatus(combatant, 'freeze', 2);
  applyStatus(combatant, 'stun', 2);
  applyStatus(combatant, 'weak', 1, 1);
  assert.equal(combatant.statuses.burn.stacks, 10);
  assert.equal(combatant.statuses.freeze.stacks, 1);
  assert.equal(combatant.statuses.stun.stacks, 1);
  assert.equal(combatant.statuses.weak.durationTurns, 1);
  decrementTimedStatuses(combatant);
  assert.equal(combatant.statuses.weak, undefined);
});

test('enemy defeated by Burn opens after_enemy_defeated but not after_damage_dealt', () => {
  const state = makeBattle();
  state.enemy.hp = 1;
  state.enemy.statuses.burn = { stacks: 1 };
  const damageObserver = power('qa-damage-observer', 'after_damage_dealt', [{ kind: 'gain_block', target: 'self', amount: 1 }]);
  const defeatObserver = power('qa-defeat-observer', 'after_enemy_defeated', [{ kind: 'gain_block', target: 'self', amount: 5 }]);
  state.activePowers.push(
    { card: damageObserver, activationOrder: 0, triggerUses: {} },
    { card: defeatObserver, activationOrder: 1, triggerUses: {} },
  );
  const result = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(result.result, 'victory');
  assert.equal(result.player.block, 5);
});

test('player defeat takes priority when player Burn ticks while enemy is already at zero', () => {
  const state = makeBattle();
  state.player.hp = 1;
  state.player.statuses.burn = { stacks: 1 };
  state.enemy.hp = 0;
  const defeatObserver = power('qa-defeat-observer', 'after_enemy_defeated', [{ kind: 'gain_block', target: 'self', amount: 5 }]);
  state.activePowers.push({ card: defeatObserver, activationOrder: 0, triggerUses: {} });
  const result = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(result.result, 'defeat');
  assert.equal(result.player.block, 0);
  assert.equal(result.enemyDefeatEventQueued, false);
});

test('multi-hit damage emits one event for each hit that removes enemy HP', () => {
  const state = makeBattle();
  state.hand.push('lightning-arc-bolt');
  state.enemy.block = 2;
  const observer = power('qa-hit-observer', 'after_damage_dealt', [{ kind: 'gain_block', target: 'self', amount: 1 }], { type: 'max_per_turn', max: 20 });
  state.activePowers.push({ card: observer, activationOrder: 0, triggerUses: {} });
  const result = playCard(state, 'lightning-arc-bolt', cardDefinitionsV1);
  assert.equal(result.state.enemy.hp, 36);
  assert.equal(result.state.player.block, 2);
});

test('Silence is checked when a queued Power activation is processed', () => {
  const state = makeBattle();
  const silencer = power('qa-silencer', 'after_block_gained', [
    { kind: 'apply_status', target: 'self', status: 'silence', stacks: 1 },
    { kind: 'gain_block', target: 'self', amount: 1 },
  ]);
  const suppressed = power('qa-suppressed', 'after_block_gained', [
    { kind: 'gain_block', target: 'self', amount: 5 },
  ]);
  state.activePowers.push(
    { card: silencer, activationOrder: 0, triggerUses: {} },
    { card: suppressed, activationOrder: 1, triggerUses: {} },
  );
  const result = playCard(state, 'fire-cinder-guard', cardDefinitionsV1);
  assert.equal(result.state.player.block, 8);
  assert.equal(result.state.activePowers[1].triggerUses['turn:1:0'], undefined);
});

test('Power trigger limits are consumed before their nested events resolve', () => {
  const state = makeBattle();
  const loopGuard = power('qa-loop-guard', 'after_block_gained', [
    { kind: 'gain_block', target: 'self', amount: 1 },
  ]);
  state.activePowers.push({ card: loopGuard, activationOrder: 0, triggerUses: {} });
  const result = playCard(state, 'fire-cinder-guard', cardDefinitionsV1);
  assert.equal(result.state.player.block, 8);
  assert.equal(result.state.activePowers[0].triggerUses['turn:1:0'], 1);
});

test('validator rejects empty enemy intents and malformed card targets', () => {
  const emptyIntentEnemy = {
    id: 'qa-invalid-enemy', name: 'Invalid', maxHp: 10,
    intents: [{ id: 'empty', label: 'Empty', kind: 'other', effects: [] }],
  };
  assert.equal(validateEnemyDefinitions([emptyIntentEnemy]).valid, false);
  const invalidCard = customCard('qa-invalid-card', [
    { kind: 'gain_block', target: 'single_enemy', amount: 5 },
  ]);
  assert.equal(validateCardDefinitions([...cardDefinitionsV1, invalidCard]).valid, false);
});


test('player Block protects through the enemy turn and resets at next player start', () => {
  const state = makeBattle();
  state.player.block = 10;
  const nextTurn = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(nextTurn.player.hp, 50);
  assert.equal(nextTurn.player.block, 0);
  assert.equal(nextTurn.turn, 2);
});

test('enemy Block protects through the player action and resets at enemy turn start', () => {
  const state = makeBattle();
  state.enemy.block = 9;
  const played = playCard(state, 'fire-ember-slash', cardDefinitionsV1);
  assert.equal(played.state.enemy.block, 2);
  const nextTurn = endPlayerTurn(played.state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(nextTurn.enemy.block, 0);
});

test('discard pile is reshuffled deterministically when the draw pile is empty', () => {
  const state = makeBattle();
  const drawCard = customCard('qa-reshuffle', [{ kind: 'draw', target: 'self', amount: 1 }]);
  state.hand.push(drawCard.id);
  state.drawPile = [];
  state.discardPile = ['earth-stonewall'];
  const result = playCard(state, drawCard.id, [...cardDefinitionsV1, drawCard]);
  assert.equal(result.state.hand.includes('earth-stonewall'), true);
  assert.equal(result.state.discardPile.includes('earth-stonewall'), false);
});

test('player defeat interrupts the enemy turn before its end-of-turn status ticks', () => {
  const state = makeBattle();
  state.player.hp = 4;
  state.enemy.statuses.burn = { stacks: 2 };
  const result = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(result.result, 'defeat');
  assert.equal(result.enemy.hp, 40);
  assert.equal(result.enemy.statuses.burn.stacks, 2);
});


test('Attack modifiers apply Strength, Weak, then Vulnerable with floor at each step', () => {
  const target = { hp: 30, maxHp: 30, block: 0, statuses: { vulnerable: { stacks: 1 } } };
  const result = resolveDirectHit(target, {
    amount: 5, damageType: 'attack', strength: 1, weakStacks: 1, vulnerableStacks: 1,
    scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true,
  });
  assert.equal(result.damage, 5);
  assert.equal(result.hpLost, 5);
});

test('True damage bypasses both Shield and Block', () => {
  const target = { hp: 20, maxHp: 20, block: 5, statuses: { shield: { stacks: 1 } } };
  const result = resolveDirectHit(target, {
    amount: 8, damageType: 'true', strength: 10, weakStacks: 2, vulnerableStacks: 2,
    scalesWithStrength: false, affectedByWeak: false, affectedByVulnerable: false,
  });
  assert.equal(result.hpLost, 8);
  assert.equal(target.block, 5);
  assert.equal(target.statuses.shield.stacks, 1);
});

test('Weak, Vulnerable, Silence and Strength use their distinct duration defaults', () => {
  const combatant = { hp: 20, maxHp: 20, block: 0, statuses: {} };
  applyStatus(combatant, 'weak', 1);
  applyStatus(combatant, 'vulnerable', 1);
  applyStatus(combatant, 'silence', 1);
  applyStatus(combatant, 'strength', 1);
  assert.equal(combatant.statuses.weak.durationTurns, 2);
  assert.equal(combatant.statuses.vulnerable.durationTurns, 2);
  assert.equal(combatant.statuses.silence.durationTurns, 1);
  assert.equal(combatant.statuses.strength.durationTurns, undefined);
  decrementTimedStatuses(combatant);
  assert.equal(combatant.statuses.silence, undefined);
  assert.equal(combatant.statuses.strength.stacks, 1);
});

test('deck validator enforces 12–30 cards and rarity copy limits', () => {
  assert.equal(validateBattleDeck(STARTER_DECK_IDS.slice(0, 11), cardDefinitionsV1).valid, false);
  assert.equal(validateBattleDeck(cardDefinitionsV1.slice(0, 31).map((card) => card.id), cardDefinitionsV1).valid, false);
  const overCopies = [
    'fire-ember-slash', 'fire-ember-slash', 'fire-ember-slash', 'fire-ember-slash',
    ...STARTER_DECK_IDS.slice(1, 9),
  ];
  assert.equal(validateBattleDeck(overCopies, cardDefinitionsV1).valid, false);
});

test('battle rejects a shuffle function that drops or duplicates cards', () => {
  assert.throws(() => createBattle({
    playerMaxHp: 50,
    enemy: qaEnemyFixtures[0],
    cards: cardDefinitionsV1,
    deck: [...STARTER_DECK_IDS],
    shuffle: () => ['fire-ember-slash'],
  }), /exact permutation/);
});

test('endPlayerTurn rejects an enemy definition from another encounter', () => {
  const state = makeBattle();
  assert.throws(() => endPlayerTurn(state, qaEnemyFixtures[1], cardDefinitionsV1), /mismatched/);
});

test('once-per-battle Power limit survives the next player turn', () => {
  const state = makeBattle();
  const oneShot = power('qa-once-battle', 'after_card_played', [
    { kind: 'gain_block', target: 'self', amount: 1 },
  ], { type: 'once_per_battle' });
  state.activePowers.push({ card: oneShot, activationOrder: 0, triggerUses: {} });
  const first = playCard(state, 'fire-cinder-guard', cardDefinitionsV1);
  assert.equal(first.state.player.block, 8);
  const nextTurn = endPlayerTurn(first.state, qaEnemyFixtures[0], cardDefinitionsV1);
  const second = playCard(nextTurn, 'water-riptide-cut', cardDefinitionsV1);
  assert.equal(second.state.player.block, 0);
  assert.equal(second.state.activePowers[0].triggerUses['battle:0'], 1);
});

test('a single +5 Energy request is clamped to the remaining +4 cap', () => {
  const result = grantEnergy(createTurnEnergy(), 5);
  assert.equal(result.granted, 4);
  assert.equal(result.turn.energy, 7);
  assert.equal(result.turn.bonusGranted, 4);
});


test('cleanse removes one full debuff, including Freeze and Stun', () => {
  const combatant = {
    hp: 20, maxHp: 20, block: 0,
    statuses: {
      freeze: { stacks: 1 },
      stun: { stacks: 1 },
      shield: { stacks: 1 },
    },
  };
  const removed = cleanseStatuses(combatant, 1);
  assert.deepEqual(removed, ['freeze']);
  assert.equal(combatant.statuses.freeze, undefined);
  assert.equal(combatant.statuses.stun.stacks, 1);
  assert.equal(combatant.statuses.shield.stacks, 1);
});


test('Stunned player still resolves turn-boundary Powers and status ticks', () => {
  const state = makeBattle();
  state.player.statuses.stun = { stacks: 1 };
  state.player.statuses.burn = { stacks: 2 };
  const startPower = power('qa-start-boundary', 'player_turn_start', [
    { kind: 'gain_block', target: 'self', amount: 3 },
  ]);
  const endPower = power('qa-end-boundary', 'player_turn_end', [
    { kind: 'gain_block', target: 'self', amount: 2 },
  ]);
  state.activePowers.push(
    { card: startPower, activationOrder: 0, triggerUses: {} },
    { card: endPower, activationOrder: 1, triggerUses: {} },
  );
  const skippedTurn = endPlayerTurn(state, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(skippedTurn.playerActionSkipped, true);
  assert.equal(skippedTurn.hand.length, 5);
  assert.equal(skippedTurn.player.block, 3);
  assert.equal(skippedTurn.activePowers[0].triggerUses['turn:2:0'], 1);
  assert.equal(skippedTurn.activePowers[1].triggerUses['turn:1:0'], 1);
  const afterSkip = endPlayerTurn(skippedTurn, qaEnemyFixtures[0], cardDefinitionsV1);
  assert.equal(afterSkip.player.statuses.stun, undefined);
  assert.equal(afterSkip.player.hp, 43);
  assert.equal(afterSkip.hand.length, 6);
});

test('zero-Block card data is rejected before it can emit after_block_gained', () => {
  const state = makeBattle();
  const zeroBlock = customCard('qa-zero-block', [
    { kind: 'gain_block', target: 'self', amount: 0 },
  ]);
  const observer = power('qa-block-observer', 'after_block_gained', [
    { kind: 'gain_block', target: 'self', amount: 5 },
  ]);
  state.hand.push(zeroBlock.id);
  state.activePowers.push({ card: observer, activationOrder: 0, triggerUses: {} });
  const result = playCard(state, zeroBlock.id, [...cardDefinitionsV1, zeroBlock]);
  assert.equal(result.played, false);
  assert.equal(result.state.player.block, 0);
  assert.equal(result.state.activePowers[0].triggerUses['turn:1:0'], undefined);
});

test('Power trigger effects finish in order before their nested events are processed', () => {
  const state = makeBattle();
  const producer = power('qa-event-producer', 'after_card_played', [
    { kind: 'gain_block', target: 'self', amount: 1 },
    { kind: 'apply_status', target: 'self', status: 'silence', stacks: 1 },
  ]);
  const nestedObserver = power('qa-nested-observer', 'after_block_gained', [
    { kind: 'apply_status', target: 'self', status: 'poison', stacks: 1 },
  ]);
  state.activePowers.push(
    { card: producer, activationOrder: 0, triggerUses: {} },
    { card: nestedObserver, activationOrder: 1, triggerUses: {} },
  );
  const result = playCard(state, 'water-riptide-cut', cardDefinitionsV1);
  assert.equal(result.state.player.block, 1);
  assert.equal(result.state.player.statuses.silence.stacks, 1);
  assert.equal(result.state.player.statuses.poison, undefined);
});
