export type ElementType =
  | 'fire'
  | 'water'
  | 'nature'
  | 'lightning'
  | 'earth'
  | 'light'
  | 'dark';

export type RarityType =
  | 'common'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythic';

export type CardType = 'attack' | 'skill' | 'power' | 'spell';

// Combat effect types live in cardEffects.ts (single source of truth); re-exported for compatibility.
import type { CardEffect, EffectTarget, PowerTrigger } from './cardEffects.ts';
export type {
  CardEffect, DamageType, EffectTarget, PowerEvent, PowerTrigger, StatusId, TriggerLimit,
} from './cardEffects.ts';
export type DamageTarget = Exclude<EffectTarget, 'self'>;

export interface CardDefinition {
  id: string;
  name: string;
  element: ElementType;
  rarity: RarityType;
  cardType: CardType;
  energyCost: number;
  hp: number;
  attack: number;
  def: number;
  block?: number;
  effects?: CardEffect[];
  powerTriggers?: PowerTrigger[];
  effectText: string;
  loreText: string;
}

export interface OwnedCard {
  card: CardDefinition;
  quantity: number;
}

export interface CollectionFilter {
  search: string;
  element: ElementType | 'all';
  rarity: RarityType | 'all';
  cardType: CardType | 'all';
  sortBy: 'cost' | 'rarity' | 'name' | 'element';
}
