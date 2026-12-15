import type {
  CardDefinitionV1,
  CardEffect,
  EnemyDefinitionV1,
  PowerEvent,
  StatusId,
} from '../../types/cardEffects.ts';
import type {
  ActivePower,
  BattleSetup,
  BattleState,
  CombatantState,
  StatusMap,
} from '../../types/combat.ts';
import { grantEnergy, createTurnEnergy } from './energy.ts';
import { resolveDirectHit } from './damage.ts';
import {
  applyStatus,
  cleanseStatuses,
  decrementTimedStatuses,
  removeStatus,
  resolveDamageOverTime,
  resolveRegeneration,
} from './statuses.ts';
import { validateBattleDeck, validateCardDefinitions, validateEnemyDefinitions } from './validateCombatData.ts';

const MAX_CARDS_PER_TURN = 30;
const MAX_HAND_SIZE = 10;
const OPENING_HAND_SIZE = 5;
const MAX_POWER_RESOLUTIONS_PER_ROOT = 20;

type Actor = 'player' | 'enemy';
type EventSource = 'player' | 'enemy' | 'system';

function cloneCombatant(combatant: CombatantState): CombatantState {
  return {
    hp: combatant.hp,
    maxHp: combatant.maxHp,
    block: combatant.block,
    statuses: Object.fromEntries(
      Object.entries(combatant.statuses).map(([key, value]) => [key, value ? { ...value } : undefined]),
    ) as StatusMap,
  };
}

function nextRandom(seed: number): { seed: number; value: number } {
  let next = seed | 0;
  next ^= next << 13;
  next ^= next >>> 17;
  next ^= next << 5;
  const normalized = (next >>> 0) / 0x1_0000_0000;
  return { seed: next || 0x6d2b79f5, value: normalized };
}

function seededShuffle(items: string[], seed: number): { items: string[]; seed: number } {
  const output = [...items];
  let currentSeed = seed || 0x6d2b79f5;
  for (let index = output.length - 1; index > 0; index -= 1) {
    const next = nextRandom(currentSeed);
    currentSeed = next.seed;
    const swapIndex = Math.floor(next.value * (index + 1));
    [output[index], output[swapIndex]] = [output[swapIndex], output[index]];
  }
  return { items: output, seed: currentSeed };
}

function getCardMap(cards: readonly CardDefinitionV1[]): Map<string, CardDefinitionV1> {
  return new Map(cards.map((card) => [card.id, card]));
}

function emit(state: BattleState, event: PowerEvent, source: EventSource): void {
  state.eventQueue.push({ event, source });
}

function isSilenced(state: BattleState): boolean {
  return (state.player.statuses.silence?.stacks ?? 0) > 0;
}

function triggerLimitKey(power: ActivePower, triggerIndex: number, turn: number, limitType: string): string {
  return limitType === 'once_per_battle'
    ? `battle:${triggerIndex}`
    : `turn:${turn}:${triggerIndex}`;
}

function eventEligible(event: PowerEvent, source: EventSource): boolean {
  switch (event) {
    case 'player_turn_start':
    case 'player_turn_end':
    case 'enemy_turn_start':
    case 'enemy_turn_end':
    case 'after_enemy_defeated':
      return true;
    case 'after_card_played':
    case 'after_block_gained':
    case 'after_damage_dealt':
      return source === 'player';
    default:
      return false;
  }
}

function checkTerminal(state: BattleState): void {
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    state.result = 'defeat';
    state.phase = 'ended';
    state.eventQueue = [];
    return;
  }
  if (state.enemy.hp <= 0) {
    state.enemy.hp = 0;
    if (!state.enemyDefeatEventQueued) {
      state.enemyDefeatEventQueued = true;
      emit(state, 'after_enemy_defeated', 'system');
    }
  }
}

function executeEffectCore(
  state: BattleState,
  effect: CardEffect,
  actor: Actor,
  cards: ReadonlyMap<string, CardDefinitionV1>,
): void {
  const self = actor === 'player' ? state.player : state.enemy;
  const opponent = actor === 'player' ? state.enemy : state.player;

  switch (effect.kind) {
    case 'damage': {
      const target = effect.target === 'self' ? self : opponent;
      for (let hit = 0; hit < effect.hits; hit += 1) {
        if (target.hp <= 0 || state.player.hp <= 0) break;
        const result = resolveDirectHit(target, {
          amount: effect.amount,
          damageType: effect.damageType,
          strength: self.statuses.strength?.stacks ?? 0,
          weakStacks: self.statuses.weak?.stacks ?? 0,
          vulnerableStacks: target.statuses.vulnerable?.stacks ?? 0,
          scalesWithStrength: effect.scalesWithStrength,
          affectedByWeak: effect.affectedByWeak,
          affectedByVulnerable: effect.affectedByVulnerable,
        });
        if (actor === 'player' && result.hpLost > 0) emit(state, 'after_damage_dealt', 'player');
        checkTerminal(state);
        if (state.result) break;
      }
      break;
    }
    case 'lose_hp': {
      const remaining = self.hp - effect.amount;
      if (remaining < effect.minRemaining) {
        throw new Error(`Cannot pay HP cost: requires at least ${effect.minRemaining} HP to remain.`);
      }
      self.hp = remaining;
      checkTerminal(state);
      break;
    }
    case 'gain_block': {
      const before = self.block;
      self.block += effect.amount;
      if (actor === 'player' && self.block > before) emit(state, 'after_block_gained', 'player');
      break;
    }
    case 'heal':
      self.hp = Math.min(self.maxHp, self.hp + effect.amount);
      break;
    case 'draw':
      if (actor === 'player') drawCards(state, effect.amount);
      break;
    case 'gain_energy':
      if (actor === 'player') state.energy = grantEnergy(state.energy, effect.amount).turn;
      break;
    case 'apply_status': {
      const target = effect.target === 'self' ? self : opponent;
      applyStatus(target, effect.status, effect.stacks, effect.durationTurns);
      break;
    }
    case 'cleanse':
      cleanseStatuses(self, effect.count);
      break;
    case 'add_power': {
      if (actor !== 'player') break;
      const powerCard = cards.get(effect.powerId);
      if (!powerCard || powerCard.cardType !== 'power') throw new Error(`Unknown Power: ${effect.powerId}`);
      if (state.activePowers.some((power) => power.card.id === powerCard.id)) break;
      activatePower(state, powerCard);
      break;
    }
  }
}

function drawCards(state: BattleState, amount: number): void {
  for (let index = 0; index < amount; index += 1) {
    if (state.hand.length >= MAX_HAND_SIZE) break;
    if (state.drawPile.length === 0 && state.discardPile.length > 0) {
      const shuffled = seededShuffle(state.discardPile, state.randomSeed);
      state.randomSeed = shuffled.seed;
      state.drawPile = shuffled.items;
      state.discardPile = [];
    }
    const cardId = state.drawPile.shift();
    if (!cardId) break;
    state.hand.push(cardId);
    while (state.hand.length > MAX_HAND_SIZE) {
      const excess = state.hand.shift();
      if (excess) state.discardPile.push(excess);
    }
  }
}

function activatePower(state: BattleState, card: CardDefinitionV1): void {
  if (state.activePowers.some((power) => power.card.id === card.id)) return;
  state.activePowers.push({
    card,
    activationOrder: state.activePowers.length,
    triggerUses: {},
  });
}

function drainPowerQueue(state: BattleState, cards: ReadonlyMap<string, CardDefinitionV1>): void {
  let resolutions = 0;
  while (state.eventQueue.length > 0 && !state.result) {
    const queued = state.eventQueue.shift();
    if (!queued) break;
    if (!eventEligible(queued.event, queued.source)) continue;
    const powers = [...state.activePowers].sort((a, b) => a.activationOrder - b.activationOrder);

    for (const power of powers) {
      if (isSilenced(state)) continue;
      const triggers = power.card.powerTriggers ?? [];
      for (let triggerIndex = 0; triggerIndex < triggers.length; triggerIndex += 1) {
        const trigger = triggers[triggerIndex];
        if (trigger.event !== queued.event) continue;
        const limitKey = triggerLimitKey(power, triggerIndex, state.turn, trigger.limit.type);
        const used = power.triggerUses[limitKey] ?? 0;
        const max = trigger.limit.type === 'once_per_battle'
          ? 1
          : trigger.limit.type === 'once_per_turn'
            ? 1
            : trigger.limit.max;
        if (used >= max) continue;

        // Consume the limit before resolving effects to prevent recursive re-entry.
        power.triggerUses[limitKey] = used + 1;
        for (const effect of trigger.effects) {
          if (resolutions >= MAX_POWER_RESOLUTIONS_PER_ROOT) {
            state.debugWarnings.push(`Power resolution cap reached for ${queued.event}; ${state.eventQueue.length} events remain queued.`);
            state.eventQueue = [];
            break;
          }
          resolutions += 1;
          executeEffectCore(state, effect, 'player', cards);
          checkTerminal(state);
          if (state.result) break;
        }
        if (state.result || state.eventQueue.length === 0 && state.player.hp <= 0) break;
      }
      if (state.result) break;
    }
  }

  if (!state.result && state.enemy.hp <= 0 && state.player.hp > 0) {
    state.result = 'victory';
    state.phase = 'ended';
    state.eventQueue = [];
  }
}

function resolveEffect(
  state: BattleState,
  effect: CardEffect,
  actor: Actor,
  cards: ReadonlyMap<string, CardDefinitionV1>,
): void {
  executeEffectCore(state, effect, actor, cards);
  drainPowerQueue(state, cards);
}

function resolveEndOfTurnStatuses(
  state: BattleState,
  actor: Actor,
  cards: ReadonlyMap<string, CardDefinitionV1>,
): void {
  const combatant = actor === 'player' ? state.player : state.enemy;
  resolveDamageOverTime(combatant, 'burn');
  checkTerminal(state);
  if (state.result) return;
  resolveDamageOverTime(combatant, 'poison');
  checkTerminal(state);
  if (state.result) return;
  drainPowerQueue(state, cards);
  decrementTimedStatuses(combatant);
}

function beginPlayerTurn(state: BattleState, cards: ReadonlyMap<string, CardDefinitionV1>): void {
  if (state.result) return;
  state.phase = 'player_action';
  state.player.block = 0;
  state.energy = createTurnEnergy();
  state.cardsCommittedThisTurn = 0;
  resolveRegeneration(state.player);
  emit(state, 'player_turn_start', 'player');
  drainPowerQueue(state, cards);

  state.playerActionSkipped = (state.player.statuses.stun?.stacks ?? 0) > 0;
  if (state.playerActionSkipped) return;
  if (!state.firstPlayerTurn) drawCards(state, 1);
  state.firstPlayerTurn = false;
}

export function createBattle(setup: BattleSetup): BattleState {
  const cardsValidation = validateCardDefinitions(setup.cards);
  if (!cardsValidation.valid) {
    throw new Error(`Invalid card catalogue: ${cardsValidation.issues.map((item) => item.message).join('; ')}`);
  }
  const enemyValidation = validateEnemyDefinitions([setup.enemy]);
  if (!enemyValidation.valid) {
    throw new Error(`Invalid enemy definition: ${enemyValidation.issues.map((item) => item.message).join('; ')}`);
  }
  const deckValidation = validateBattleDeck(setup.deck, setup.cards);
  if (!deckValidation.valid) {
    throw new Error(`Invalid battle deck: ${deckValidation.issues.map((item) => item.message).join('; ')}`);
  }
  if (!Number.isInteger(setup.playerMaxHp) || setup.playerMaxHp < 1) {
    throw new Error('Player max HP must be a positive integer.');
  }

  const seed = setup.randomSeed ?? 0x1234abcd;
  const shuffled = setup.shuffle
    ? setup.shuffle([...setup.deck])
    : seededShuffle([...setup.deck], seed).items;
  const openingHandSize = setup.openingHand ?? OPENING_HAND_SIZE;
  if (!Number.isInteger(openingHandSize) || openingHandSize < 0 || openingHandSize > MAX_HAND_SIZE) {
    throw new Error('Opening hand size must be an integer from 0 to 10.');
  }
  const hand = shuffled.slice(0, openingHandSize);
  const drawPile = shuffled.slice(openingHandSize);

  return {
    phase: 'player_action',
    enemyId: setup.enemy.id,
    enemyIntentCount: setup.enemy.intents.length,
    playerActionSkipped: false,
    enemyDefeatEventQueued: false,
    turn: 1,
    player: { hp: setup.playerMaxHp, maxHp: setup.playerMaxHp, block: 0, statuses: {} },
    enemy: { hp: setup.enemy.maxHp, maxHp: setup.enemy.maxHp, block: 0, statuses: {} },
    energy: createTurnEnergy(),
    cardsCommittedThisTurn: 0,
    firstPlayerTurn: true,
    drawPile,
    hand,
    discardPile: [],
    activePowers: [],
    enemyIntentIndex: 0,
    eventQueue: [],
    debugWarnings: [],
    randomSeed: seed,
  };
}

export interface PlayCardResult {
  state: BattleState;
  played: boolean;
  cancelledByFreeze: boolean;
  reason?: string;
}

export function playCard(
  state: BattleState,
  cardId: string,
  cards: readonly CardDefinitionV1[],
): PlayCardResult {
  const next = structuredClone(state) as BattleState;
  if (next.phase !== 'player_action' || next.result) return { state: next, played: false, cancelledByFreeze: false, reason: 'Not the player action phase.' };
  if (next.playerActionSkipped) return { state: next, played: false, cancelledByFreeze: false, reason: 'Player is Stunned and cannot play cards this turn.' };
  const card = cards.find((item) => item.id === cardId);
  const handIndex = next.hand.indexOf(cardId);
  if (!card || handIndex < 0) return { state: next, played: false, cancelledByFreeze: false, reason: 'Card is not in hand.' };
  if (next.energy.energy < card.energyCost) return { state: next, played: false, cancelledByFreeze: false, reason: 'Not enough Energy.' };
  if (next.cardsCommittedThisTurn >= MAX_CARDS_PER_TURN) return { state: next, played: false, cancelledByFreeze: false, reason: 'The 30-card turn limit has been reached.' };
  if (card.cardType === 'power' && next.activePowers.some((power) => power.card.id === card.id)) {
    return { state: next, played: false, cancelledByFreeze: false, reason: 'This Power is already active.' };
  }
  for (const effect of card.effects) {
    if (effect.kind === 'lose_hp' && next.player.hp - effect.amount < effect.minRemaining) {
      return { state: next, played: false, cancelledByFreeze: false, reason: 'Not enough HP to pay this card cost.' };
    }
  }

  next.energy.energy -= card.energyCost;
  next.cardsCommittedThisTurn += 1;
  next.hand.splice(handIndex, 1);

  if (card.cardType === 'attack' && (next.player.statuses.freeze?.stacks ?? 0) > 0) {
    removeStatus(next.player, 'freeze', 1);
    next.discardPile.push(cardId);
    return { state: next, played: true, cancelledByFreeze: true };
  }

  const map = getCardMap(cards);
  const preExistingPowerIds = new Set(next.activePowers.map((power) => power.card.id));
  for (const effect of card.effects) {
    resolveEffect(next, effect, 'player', map);
    if (next.result || next.enemy.hp <= 0) break;
  }

  if (!next.result && card.cardType === 'power') {
    emit(next, 'after_card_played', 'player');
    drainPowerQueue(next, map);
    if (!next.result && !next.activePowers.some((power) => power.card.id === card.id)) activatePower(next, card);
  } else if (!next.result && card.cardType !== 'power') {
    emit(next, 'after_card_played', 'player');
    drainPowerQueue(next, map);
  }

  // Keep this explicit snapshot to document that a new Power never sees its own play event.
  void preExistingPowerIds;
  if (card.cardType !== 'power' && !next.result) next.discardPile.push(cardId);
  return { state: next, played: true, cancelledByFreeze: false };
}

export function endPlayerTurn(
  state: BattleState,
  enemy: EnemyDefinitionV1,
  cards: readonly CardDefinitionV1[],
): BattleState {
  const next = structuredClone(state) as BattleState;
  if (next.phase !== 'player_action' || next.result) return next;
  const map = getCardMap(cards);
  resolveEndOfTurnStatuses(next, 'player', map);
  if (!next.result) {
    emit(next, 'player_turn_end', 'player');
    drainPowerQueue(next, map);
  }
  if (next.playerActionSkipped) removeStatus(next.player, 'stun', 1);
  if (next.result) return next;

  next.phase = 'enemy_action';
  resolveEnemyTurn(next, enemy, map);
  return next;
}

function resolveEnemyTurn(
  state: BattleState,
  enemy: EnemyDefinitionV1,
  cards: ReadonlyMap<string, CardDefinitionV1>,
): void {
  if (state.result) return;
  state.enemy.block = 0;
  resolveRegeneration(state.enemy);
  emit(state, 'enemy_turn_start', 'enemy');
  drainPowerQueue(state, cards);
  if (state.result) return;

  const intent = enemy.intents[state.enemyIntentIndex % enemy.intents.length];
  const stunned = (state.enemy.statuses.stun?.stacks ?? 0) > 0;
  if (stunned) {
    // Stun has priority; Freeze is preserved.
  } else if (intent.kind === 'attack' && (state.enemy.statuses.freeze?.stacks ?? 0) > 0) {
    removeStatus(state.enemy, 'freeze', 1);
  } else {
    for (const effect of intent.effects) {
      resolveEffect(state, effect, 'enemy', cards);
      if (state.result || state.player.hp <= 0 || state.enemy.hp <= 0) break;
    }
  }

  state.enemyIntentIndex = (state.enemyIntentIndex + 1) % enemy.intents.length;
  resolveEndOfTurnStatuses(state, 'enemy', cards);
  if (!state.result) {
    emit(state, 'enemy_turn_end', 'enemy');
    drainPowerQueue(state, cards);
  }
  if (stunned) removeStatus(state.enemy, 'stun', 1);
  if (state.result) return;

  state.turn += 1;
  beginPlayerTurn(state, cards);
}

export function getCurrentEnemyIntent(state: BattleState, enemy: EnemyDefinitionV1) {
  return enemy.intents[state.enemyIntentIndex % enemy.intents.length];
}

export function cloneBattleState(state: BattleState): BattleState {
  return structuredClone(state) as BattleState;
}
