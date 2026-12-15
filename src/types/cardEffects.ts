import type { CardType, ElementType, RarityType } from './card.ts';

export type EffectTarget = 'self' | 'single_enemy' | 'all_enemies' | 'random_enemy';
export type DamageType = 'attack' | 'spell' | 'true';
export type StatusId =
  | 'burn' | 'poison' | 'freeze' | 'stun' | 'shield'
  | 'regeneration' | 'weak' | 'vulnerable' | 'silence' | 'strength';

export type CardEffect =
  | {
      kind: 'damage';
      target: Exclude<EffectTarget, 'self'>;
      amount: number;
      damageType: DamageType;
      hits: number;
      scalesWithStrength: boolean;
      affectedByWeak: boolean;
      affectedByVulnerable: boolean;
    }
  | { kind: 'lose_hp'; target: 'self'; amount: number; minRemaining: number }
  | { kind: 'gain_block'; target: 'self'; amount: number }
  | { kind: 'heal'; target: 'self'; amount: number }
  | { kind: 'draw'; target: 'self'; amount: number }
  | { kind: 'gain_energy'; target: 'self'; amount: number }
  | { kind: 'apply_status'; target: EffectTarget; status: StatusId; stacks: number; durationTurns?: number }
  | { kind: 'cleanse'; target: 'self'; count: number }
  | { kind: 'add_power'; target: 'self'; powerId: string };

export type PowerEvent =
  | 'player_turn_start' | 'player_turn_end'
  | 'enemy_turn_start' | 'enemy_turn_end'
  | 'after_card_played' | 'after_block_gained'
  | 'after_damage_dealt' | 'after_enemy_defeated';

export type TriggerLimit =
  | { type: 'once_per_turn' }
  | { type: 'once_per_battle' }
  | { type: 'max_per_turn'; max: number };

export interface PowerTrigger {
  event: PowerEvent;
  limit: TriggerLimit;
  effects: CardEffect[];
}

export interface CardDefinitionV1 {
  id: string;
  name: string;
  element: ElementType;
  rarity: RarityType;
  cardType: CardType;
  energyCost: number;
  effects: CardEffect[];
  powerTriggers?: PowerTrigger[];
  effectText: string;
  loreText: string;
}

export interface EnemyIntentV1 {
  id: string;
  label: string;
  kind: 'attack' | 'other';
  effects: CardEffect[];
}

export interface EnemyDefinitionV1 {
  id: string;
  name: string;
  maxHp: number;
  intents: EnemyIntentV1[];
}
