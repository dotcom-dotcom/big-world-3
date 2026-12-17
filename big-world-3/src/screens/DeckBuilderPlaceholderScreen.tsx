import type { ReactElement } from 'react';
import { ScreenHeader } from '../components/common/ScreenHeader.tsx';
import { RARITY_COPY_LIMITS, STANDARD_DECK_SIZE } from '../engine/cardRules.ts';

interface DeckBuilderPlaceholderScreenProps {
  onBack: () => void;
}

export function DeckBuilderPlaceholderScreen({
  onBack,
}: DeckBuilderPlaceholderScreenProps): ReactElement {
  return (
    <section>
      <ScreenHeader
        title="Deck Builder"
        subtitle={`Standard Eternal Deck: ${STANDARD_DECK_SIZE} Cards`}
        onBack={onBack}
      />
      <div className="fantasy-panel fantasy-panel--gold placeholder-panel">
        <h2 style={{ margin: 0, color: 'var(--gold-400)' }}>
          Deck Construction Rules Configured
        </h2>
        <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Core deck rules are already defined in the game engine: every standard
          deck requires <strong>{STANDARD_DECK_SIZE} cards</strong> with copy limits
          of Common/Rare ({RARITY_COPY_LIMITS.common}), Epic ({RARITY_COPY_LIMITS.epic}),
          and Legendary/Mythic ({RARITY_COPY_LIMITS.legendary}). Full interactive
          deck editing will be built in the next milestone.
        </p>
        <div>
          <button type="button" className="fantasy-btn fantasy-btn--primary" onClick={onBack}>
            Return to Main Menu
          </button>
        </div>
      </div>
    </section>
  );
}
