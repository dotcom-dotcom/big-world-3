import type { ReactElement } from 'react';

const GENERATED_ART_MAP: Record<string, string> = {
  'fire-ember-slash': '/art/cards/fire-ember-slash.jpg',
  'nature-elder-bloom': '/art/cards/nature-elder-bloom.jpg',
  'water-glacier-mirror': '/art/cards/water-glacier-mirror.jpg',
  'lightning-storm-conduit': '/art/cards/lightning-storm-conduit.jpg',
  'dark-void-reaper': '/art/cards/dark-void-reaper.jpg',
};

interface CardArtworkProps {
  cardId: string;
  cardName: string;
}

export function CardArtwork({
  cardId,
  cardName,
}: CardArtworkProps): ReactElement {
  const assetSrc = GENERATED_ART_MAP[cardId];

  if (assetSrc) {
    return (
      <img
        src={assetSrc}
        alt={`${cardName} fantasy card illustration`}
        className="card-art-img"
        loading="lazy"
      />
    );
  }

  return (
    <div className="card-art-placeholder" aria-label={`${cardName} illustration pending`}>
      <span className="card-art-placeholder-badge">Illustration Pending</span>
      <span className="card-art-placeholder-sub">Awaiting Phase 2 Art Batch</span>
    </div>
  );
}
