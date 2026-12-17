import type { ReactElement } from 'react';
import type { CardType, ElementType, RarityType } from '../../types/card.ts';
import { ProceduralArt } from './ProceduralArt.tsx';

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
  element: ElementType;
  cardType: CardType;
  rarity?: RarityType;
}

export function CardArtwork({
  cardId,
  cardName,
  element,
  cardType,
  rarity,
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

  return <ProceduralArt seed={cardId} label={cardName} element={element} cardType={cardType} rarity={rarity} />;
}
