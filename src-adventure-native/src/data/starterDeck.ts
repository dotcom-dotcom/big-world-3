import type { CardDefinitionV1 } from '../types/cardEffects.ts';
import { cardDefinitionsV1 } from './cardCatalogue.ts';
import { validateBattleDeck } from '../engine/combat/validateCombatData.ts';

export const STARTER_DECK_IDS = [
  'fire-ember-slash',
  'fire-cinder-guard',
  'water-riptide-cut',
  'water-river-parry',
  'nature-thorn-whip',
  'nature-sapling-ritual',
  'lightning-arc-bolt',
  'lightning-static-step',
  'earth-flint-bash',
  'earth-stonewall',
  'light-dawn-spark',
  'dark-blood-price',
] as const;

const cardsById = new Map(cardDefinitionsV1.map((card) => [card.id, card]));

export const starterDeck: CardDefinitionV1[] = STARTER_DECK_IDS.map((id) => {
  const card = cardsById.get(id);
  if (!card) throw new Error(`Starter deck card is missing from catalogue: ${id}`);
  return card;
});

export const starterDeckValidation = validateBattleDeck(
  STARTER_DECK_IDS,
  cardDefinitionsV1,
);
