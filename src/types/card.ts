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
