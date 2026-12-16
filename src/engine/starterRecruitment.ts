import { CARD_CATALOGUE } from '../data/cardCatalogue.ts';
import type { OwnedCard, RarityType } from '../types/card.ts';

export const STARTER_PACKS = [
  { id: 'ember', name: 'Ember Pack', subtitle: 'A spark of the first forge', element: 'fire', accent: '#f07848' },
  { id: 'tide', name: 'Tidal Pack', subtitle: 'Treasures carried by the deep', element: 'water', accent: '#52bde8' },
  { id: 'wild', name: 'Wild Pack', subtitle: 'A little mystery from every realm', element: 'wild', accent: '#9bce83' },
] as const;
export type StarterPackId = (typeof STARTER_PACKS)[number]['id'];
export interface StarterProgress {
  completed: boolean;
  openedPacks: Partial<Record<StarterPackId, string[]>>;
  ownedQuantities: Record<string, number>;
}
const STORAGE_KEY = 'eternal_deck_starter_recruitment_v1';
const NORMAL_RARITY_WEIGHTS: Record<RarityType, number> = { common: 65, rare: 25, epic: 8, legendary: 1.8, mythic: 0.2 };
const GUARANTEED_RARITY_WEIGHTS: Record<RarityType, number> = { common: 0, rare: 58, epic: 28, legendary: 11, mythic: 3 };