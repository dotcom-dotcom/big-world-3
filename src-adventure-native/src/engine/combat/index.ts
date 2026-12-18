export {
  cloneBattleState,
  createBattle,
  endPlayerTurn,
  getCurrentEnemyIntent,
  playCard,
} from './battleEngine.ts';

export {
  validateBattleDeck,
  validateCardDefinitions,
  validateEnemyDefinitions,
  MIN_BATTLE_DECK_SIZE,
  MAX_BATTLE_DECK_SIZE,
  RARITY_COPY_LIMITS,
} from './validateCombatData.ts';

export {
  BASE_ENERGY,
  BONUS_ENERGY_CAP,
  MAX_SPENDABLE_ENERGY,
  createTurnEnergy,
  grantEnergy,
} from './energy.ts';

export { resolveDirectHit } from './damage.ts';
export {
  applyStatus,
  cleanseStatuses,
  decrementTimedStatuses,
  removeStatus,
  resolveDamageOverTime,
  resolveRegeneration,
  STATUS_STACK_CAPS,
} from './statuses.ts';

export type {
  BattleSetup,
  BattleState,
  BattleResult,
  BattlePhase,
  CombatantState,
  StatusState,
} from '../../types/combat.ts';
export type {
  CardDefinitionV1,
  CardEffect,
  DamageType,
  EnemyDefinitionV1,
  EnemyIntentV1,
  PowerEvent,
  PowerTrigger,
  StatusId,
  TriggerLimit,
} from '../../types/cardEffects.ts';
