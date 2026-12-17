import { useMemo, useState, type ReactElement } from 'react';
import { CardDetailModal } from '../components/cards/CardDetailModal.tsx';
import { CardView } from '../components/cards/CardView.tsx';
import { ScreenHeader } from '../components/common/ScreenHeader.tsx';
import { ElementIcon } from '../components/icons/FantasyIcons.tsx';
import {
  filterAndSortCollection,
  getCollectionSummary,
  RARITY_LABELS,
} from '../engine/cardRules.ts';
import type {
  CardType,
  CollectionFilter,
  ElementType,
  OwnedCard,
  RarityType,
} from '../types/card.ts';

interface CollectionScreenProps {
  items: readonly OwnedCard[];
  onBack: () => void;
}

const SHOWCASE_CARD_IDS = new Set([
  'fire-ember-slash',
  'nature-elder-bloom',
  'water-glacier-mirror',
  'lightning-storm-conduit',
  'dark-void-reaper',
]);

const ELEMENTS: readonly ElementType[] = [
  'fire',
  'water',
  'nature',
  'lightning',
  'earth',
  'light',
  'dark',
];

const RARITIES: readonly RarityType[] = [
  'common',
  'rare',
  'epic',
  'legendary',
  'mythic',
];

const INITIAL_FILTER: CollectionFilter = {
  search: '',
  element: 'all',
  rarity: 'all',
  cardType: 'all',
  sortBy: 'rarity',
};

const CARD_THEMES = [['classic', 'Classic'], ['fullart', 'Full art'], ['parchment', 'Parchment']] as const;

function savedTheme(): string {
  try {
    return localStorage.getItem('card-theme') ?? 'classic';
  } catch {
    return 'classic';
  }
}

export function CollectionScreen({ items, onBack }: CollectionScreenProps): ReactElement {
  const [filter, setFilter] = useState<CollectionFilter>(INITIAL_FILTER);
  const [showcaseOnly, setShowcaseOnly] = useState<boolean>(true);
  const [theme, setTheme] = useState(savedTheme);
  const chooseTheme = (id: string): void => {
    setTheme(id);
    try {
      localStorage.setItem('card-theme', id);
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
  };
  const [selectedItem, setSelectedItem] = useState<OwnedCard | null>(null);

  const visibleItems = useMemo(() => {
    const filtered = filterAndSortCollection(items, filter);
    return showcaseOnly
      ? filtered.filter(({ card }) => SHOWCASE_CARD_IDS.has(card.id))
      : filtered;
  }, [items, filter, showcaseOnly]);

  const summary = useMemo(() => getCollectionSummary(items), [items]);

  return (
    <section className="eternal-vault">
      <div className="vault-rune-backdrop" aria-hidden="true" />

      <ScreenHeader
        title="Eternal Vault"
        subtitle={`Gilded Relic & Mythic Ink • ${summary.uniqueOwned}/${summary.totalCatalog} relics catalogued`}
        onBack={onBack}
        rightSlot={
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`fantasy-btn ${showcaseOnly ? 'fantasy-btn--primary' : 'fantasy-btn--ghost'}`}
              onClick={() => setShowcaseOnly(true)}
            >
              5-Rarity Art Showcase
            </button>
            <button
              type="button"
              className={`fantasy-btn ${!showcaseOnly ? 'fantasy-btn--primary' : 'fantasy-btn--ghost'}`}
              onClick={() => setShowcaseOnly(false)}
            >
              All Cards ({items.length})
            </button>
          </div>
        }
      />

      <div className="fantasy-panel collection-toolbar vault-toolbar">
        <div className="collection-search-row">
          <input
            type="search"
            className="fantasy-input"
            placeholder="Search relic name, effect, or element..."
            value={filter.search}
            onChange={(e) => setFilter((prev) => ({ ...prev, search: e.target.value }))}
            aria-label="Search cards"
          />

          <select
            className="fantasy-select"
            value={filter.cardType}
            onChange={(e) =>
              setFilter((prev) => ({
                ...prev,
                cardType: e.target.value as CardType | 'all',
              }))
            }
            aria-label="Filter by card type"
          >
            <option value="all">All Types</option>
            <option value="attack">Attack</option>
            <option value="skill">Skill</option>
            <option value="power">Power</option>
            <option value="spell">Spell</option>
          </select>

          <select
            className="fantasy-select"
            value={filter.sortBy}
            onChange={(e) =>
              setFilter((prev) => ({
                ...prev,
                sortBy: e.target.value as CollectionFilter['sortBy'],
              }))
            }
            aria-label="Sort cards"
          >
            <option value="rarity">Sort: Rarity</option>
            <option value="cost">Sort: Energy Cost</option>
            <option value="element">Sort: Element</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>

        <div className="filter-row" role="group" aria-label="Filter by element">
          <button
            type="button"
            className={`filter-chip ${filter.element === 'all' ? 'filter-chip--active' : ''}`}
            onClick={() => setFilter((prev) => ({ ...prev, element: 'all' }))}
          >
            All Elements
          </button>
          {ELEMENTS.map((el) => (
            <button
              key={el}
              type="button"
              className={`filter-chip ${filter.element === el ? 'filter-chip--active' : ''}`}
              onClick={() => setFilter((prev) => ({ ...prev, element: el }))}
            >
              <ElementIcon element={el} size={14} />
              {el}
            </button>
          ))}
        </div>

        <div className="filter-row" role="group" aria-label="Filter by rarity">
          <button
            type="button"
            className={`filter-chip ${filter.rarity === 'all' ? 'filter-chip--active' : ''}`}
            onClick={() => setFilter((prev) => ({ ...prev, rarity: 'all' }))}
          >
            All Rarities
          </button>
          {RARITIES.map((rarity) => (
            <button
              key={rarity}
              type="button"
              className={`filter-chip ${filter.rarity === rarity ? 'filter-chip--active' : ''}`}
              onClick={() => setFilter((prev) => ({ ...prev, rarity: rarity }))}
            >
              {RARITY_LABELS[rarity]}
            </button>
          ))}
        </div>
      </div>

        <div className="theme-picker" role="group" aria-label="Card style">
          <span>Card style</span>
          {CARD_THEMES.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={theme === id} onClick={() => chooseTheme(id)}>{name}</button>
          ))}
        </div>

              {visibleItems.length === 0 ? (
        <div className="fantasy-panel placeholder-panel">
          <h2 style={{ margin: 0 }}>No matching relics</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Try clearing your search query or switching to All Cards.
          </p>
        </div>
      ) : (
<div data-card-theme={theme} className="collection-grid vault-grid">
          {visibleItems.map((item) => (
            <CardView key={item.card.id} item={item} onInspect={setSelectedItem} />
          ))}
        </div>
      )}

      <CardDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </section>
  );
}
