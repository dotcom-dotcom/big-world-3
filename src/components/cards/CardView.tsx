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
      className="card-frame"
      data-element={card.element}
      data-rarity={card.rarity}
      onClick={() => onInspect(item)}
      aria-label={`${card.name}, ${card.element} ${card.rarity} ${card.cardType}, cost ${card.energyCost}, HP ${card.hp}, ATK ${card.attack}, DEF ${card.def}`}
    >
      <div className="card-inner-bezel">
        <div className="card-top-bar">
          <span className="energy-crystal" title={`Energy Cost: ${card.energyCost}`}>
            {card.energyCost}
          </span>

          <span className="card-element-pill" data-element={card.element}>
            <ElementIcon element={card.element} size={13} />
            <span>{card.element}</span>
          </span>

          <span className="card-quantity-pill">×{quantity}</span>
        </div>

        <div className="card-art-box">
          <CardArtwork cardId={card.id} cardName={card.name} />
          <span className={`card-rarity-gem rarity-${card.rarity}`}>
            {RARITY_LABELS[card.rarity]}
          </span>
        </div>

        <div className="card-title-row">
          <h3 className="card-name">{card.name}</h3>
          <span className="card-type-tag">{card.cardType}</span>
        </div>

        <div className="card-effect-box">
          <p className="card-skill-text">{card.effectText}</p>
        </div>

        <div className="card-stats-grid" aria-label="Card combat stats">
          <span className="stat-badge stat-badge--hp">
            <span className="stat-label">HP</span>
            <strong>{card.hp > 0 ? `+${card.hp}` : card.hp}</strong>
          </span>
          <span className="stat-badge stat-badge--atk">
            <span className="stat-label">ATK</span>
            <strong>{card.attack}</strong>
          </span>
          <span className="stat-badge stat-badge--def">
            <span className="stat-label">DEF</span>
            <strong>{card.def}</strong>
          </span>
        </div>
      </div>
    </button>
  );
}
