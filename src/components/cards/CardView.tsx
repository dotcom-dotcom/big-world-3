import type { ReactElement } from 'react';
import { RARITY_LABELS } from '../../engine/cardRules.ts';
import type { OwnedCard } from '../../types/card.ts';
import { ElementIcon } from '../icons/FantasyIcons.tsx';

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
      onClick={() => onInspect(item)}
      aria-label={`${card.name}, ${card.element} ${card.rarity} ${card.cardType}, cost ${card.energyCost}`}
    >
      <div className="card-top-bar">
        <span className="energy-crystal" title={`Energy Cost: ${card.energyCost}`}>
          {card.energyCost}
        </span>
        <span className="card-quantity-pill">Owned ×{quantity}</span>
      </div>

      <div className="card-art-box">
        <div className="card-art-emblem">
          <ElementIcon element={card.element} size={46} />
        </div>
        <span className={`card-rarity-gem rarity-${card.rarity}`}>
          {RARITY_LABELS[card.rarity]}
        </span>
      </div>

      <div>
        <h3 className="card-name">{card.name}</h3>
        <div className="card-meta-line">
          <span>{card.element}</span>
          <span>{card.cardType}</span>
        </div>
      </div>

      <div className="card-effect-box">{card.effectText}</div>

      {(card.attack !== undefined || card.block !== undefined) && (
        <div className="card-stats-footer">
          {card.attack !== undefined && (
            <span className="stat-chip">⚔ {card.attack} ATK</span>
          )}
          {card.block !== undefined && (
            <span className="stat-chip">🛡 {card.block} BLK</span>
          )}
        </div>
      )}
    </button>
  );
}
