import type { CardDefinitionV1, PowerEvent, StatusId } from './cardEffects.ts';

export type BattlePhase = 'player_action' | 'enemy_action' | 'ended';
export type BattleResult = 'victory' | 'defeat';

export interface StatusState {
  stacks: number;
  durationTurns?: number;
}

export type StatusMap = Partial<Record<StatusId, StatusState>>;

export interface CombatantState {
  hp: number;
  maxHp: number;
  block: number;
  statuses: StatusMap;
}

export interface TurnEnergy {
  energy: number;
  bonusGranted: number;
}

export interface ActivePower {
  card: CardDefinitionV1;
  activationOrder: number;
  triggerUses: Record<string, number>;
  silencedAtLastCheck?: boolean;
}

export interface BattleState {
  phase: BattlePhase;
  result?: BattleResult;
  enemyId: string;
  enemyIntentCount: number;
  playerActionSkipped: boolean;
  enemyDefeatEventQueued: boolean;
  randomSeed: number;
  turn: number;
  player: CombatantState;
  enemy: CombatantState;
  energy: TurnEnergy;
  cardsCommittedThisTurn: number;
  firstPlayerTurn: boolean;
  drawPile: string[];
  hand: string[];
  discardPile: string[];
  activePowers: ActivePower[];
  enemyIntentIndex: number;
  eventQueue: Array<{ event: PowerEvent; source: 'player' | 'enemy' | 'system' }>;
  debugWarnings: string[];
}

export interface BattleSetup {
  playerMaxHp: number;
  enemy: import('./cardEffects.ts').EnemyDefinitionV1;
  cards: readonly CardDefinitionV1[];
  deck: readonly string[];
  openingHand?: number;
  shuffle?: (cards: string[]) => string[];
  randomSeed?: number;
}
