import type {
  CollectionFilter,
  OwnedCard,
  RarityType,
} from '../types/card.ts';

export const STANDARD_DECK_SIZE = 30;

export const RARITY_COPY_LIMITS: Record<RarityType, number> = {
  common: 3,
  rare: 3,
  epic: 2,
  legendary: 1,
  mythic: 1,
};

export const RARITY_ORDER: Record<RarityType, number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
};

export const RARITY_LABELS: Record<RarityType, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
  mythic: 'Mythic',
};

export function filterAndSortCollection(
  items: readonly OwnedCard[],
  filter: CollectionFilter,
): OwnedCard[] {
  const normalizedQuery = filter.search.trim().toLowerCase();

  const filtered = items.filter(({ card }) => {
    if (filter.element !== 'all' && card.element !== filter.element) {
      return false;
    }
    if (filter.rarity !== 'all' && card.rarity !== filter.rarity) {
      return false;
    }
    if (filter.cardType !== 'all' && card.cardType !== filter.cardType) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const haystack = `${card.name} ${card.effectText} ${card.element}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (filter.sortBy) {
      case 'cost':
        return a.card.energyCost - b.card.energyCost || a.card.name.localeCompare(b.card.name);
      case 'rarity':
        return RARITY_ORDER[b.card.rarity] - RARITY_ORDER[a.card.rarity] || a.card.energyCost - b.card.energyCost;
      case 'element':
        return a.card.element.localeCompare(b.card.element) || a.card.energyCost - b.card.energyCost;
      case 'name':
      default:
        return a.card.name.localeCompare(b.card.name);
    }
  });
}

export function getCollectionSummary(items: readonly OwnedCard[]): {
  uniqueOwned: number;
  totalCatalog: number;
  totalCopies: number;
} {
  let uniqueOwned = 0;
  let totalCopies = 0;

  for (const item of items) {
    if (item.quantity > 0) {
      uniqueOwned += 1;
      totalCopies += item.quantity;
    }
  }

  return {
    uniqueOwned,
    totalCatalog: items.length,
    totalCopies,
  };
}
