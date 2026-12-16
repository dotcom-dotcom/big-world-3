import type { ReactElement } from 'react';
import { RARITY_LABELS } from '../../engine/cardRules.ts';
import type { OwnedCard } from '../../types/card.ts';
import { ElementIcon } from '../icons/FantasyIcons.tsx';
import { CardArtwork } from './CardArtwork.tsx';

interface CardViewProps {
  item: OwnedCard;
  onInspect: (item: OwnedCard) => void;
}

export function CardView({ item, onInspect }: CardViewProps): ReactElement {
  const { card, quantity } = item;

  return (
    <button
      type="button"
      className={`card-frame card-frame--action ${quantity > 0 ? "card-frame--owned" : "card-frame--unowned"}`}
      data-element={card.element}
      data-rarity={card.rarity}
      onClick={() => onInspect(item)}
      aria-label={`${card.name}, ${card.element} ${card.rarity} ${card.cardType}, cost ${card.energyCost}. ${card.effectText}`}
    >
      <span
        className="card-energy-cost-badge"
        title={`Energy Cost: ${card.energyCost}`}
        aria-hidden="true"
      >
        {card.energyCost}
      </span>
      <div className="card-inner-bezel">
        <div className="card-top-bar">
          <span className="card-element-pill" data-element={card.element}>
            <ElementIcon element={card.element} size={13} />
            <span>{card.element}</span>
          </span>
          <span
            className={`card-quantity-pill ${quantity === 0 ? 'card-quantity-pill--unowned' : ''}`}
            title={quantity > 0 ? 'Owned copies' : 'Not yet recruited'}
          >
            {quantity > 0 ? `×${quantity}` : 'UNOWNED'}
          </span>
        </div>

        <div className="card-art-box">
          <CardArtwork cardId={card.id} cardName={card.name} />
        </div>

        <div className="card-title-row">
          <h3 className="card-name">{card.name}</h3>
          <span className="card-type-tag">{card.cardType}</span>
        </div>

        <div className="card-effect-box">
          <span className="card-skill-label">Card Effect</span>
          <p className="card-skill-text">{card.effectText}</p>
        </div>

        <div className="card-bottom-row">
          <span className={`card-rarity-label rarity-${card.rarity}`}>
            <span className="card-rarity-dot" aria-hidden="true" />
            {RARITY_LABELS[card.rarity]}
          </span>
          <span className="card-inspect-hint">Inspect card ↗</span>
        </div>
      </div>
    </button>
  );
}
