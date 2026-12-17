import type { PointerEvent, ReactElement } from 'react';
import { RARITY_LABELS } from '../../engine/cardRules.ts';
import type { OwnedCard } from '../../types/card.ts';
import { ElementIcon } from '../icons/FantasyIcons.tsx';
import { CardArtwork } from './CardArtwork.tsx';

interface CardViewProps {
  item: OwnedCard;
  onInspect: (item: OwnedCard) => void;
}

function tilt(event: PointerEvent<HTMLButtonElement>): void {
  if (event.pointerType !== 'mouse') return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty('--px', String((event.clientX - box.left) / box.width));
  el.style.setProperty('--py', String((event.clientY - box.top) / box.height));
}

function resetTilt(event: PointerEvent<HTMLButtonElement>): void {
  event.currentTarget.style.removeProperty('--px');
  event.currentTarget.style.removeProperty('--py');
}

export function CardView({ item, onInspect }: CardViewProps): ReactElement {
  const { card, quantity } = item;

  return (
    <button
      type="button"
      className="card-frame card-frame--action"
      data-element={card.element}
      data-rarity={card.rarity}
      onClick={() => onInspect(item)}
      onPointerMove={tilt}
      onPointerLeave={resetTilt}
      aria-label={`${card.name}, ${card.element} ${card.rarity} ${card.cardType}, cost ${card.energyCost}. ${card.effectText}`}
    >
      <span className="card-foil" aria-hidden="true" />
      <div className="card-inner-bezel">
        <div className="card-top-bar">
          <span className="energy-crystal" title={`Energy Cost: ${card.energyCost}`}>
            {card.energyCost}
          </span>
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
          <CardArtwork cardId={card.id} cardName={card.name} element={card.element} cardType={card.cardType} rarity={card.rarity} />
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
