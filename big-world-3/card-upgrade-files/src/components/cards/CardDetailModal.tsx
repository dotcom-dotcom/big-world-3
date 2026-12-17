import { useEffect, type ReactElement } from 'react';
import { RARITY_COPY_LIMITS, RARITY_LABELS } from '../../engine/cardRules.ts';
import type { OwnedCard } from '../../types/card.ts';
import { ElementIcon } from '../icons/FantasyIcons.tsx';
import { CardArtwork } from './CardArtwork.tsx';

interface CardDetailModalProps {
  item: OwnedCard | null;
  onClose: () => void;
}

export function CardDetailModal({ item, onClose }: CardDetailModalProps): ReactElement | null {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const { card, quantity } = item;
  const copyLimit = RARITY_COPY_LIMITS[card.rarity];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-detail-title"
      onClick={onClose}
    >
      <div
        className="card-frame card-frame--modal card-frame--action"
        data-element={card.element}
        data-rarity={card.rarity}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="card-inner-bezel card-detail-inner">
          <div className="card-detail-heading">
            <span className="energy-crystal" title={`Energy Cost: ${card.energyCost}`}>
              {card.energyCost}
            </span>
            <div className="card-detail-title-group">
              <h2 id="card-detail-title" className="card-name">{card.name}</h2>
              <div className="card-meta-line">
                <span className="card-element-pill" data-element={card.element}>
                  <ElementIcon element={card.element} size={13} />
                  <span>{card.element}</span>
                </span>
                <span className="card-type-tag">{card.cardType}</span>
                <span className={`card-rarity-label rarity-${card.rarity}`}>
                  <span className="card-rarity-dot" aria-hidden="true" />
                  {RARITY_LABELS[card.rarity]}
                </span>
              </div>
            </div>
            <button type="button" className="fantasy-btn fantasy-btn--ghost" onClick={onClose}>
              Close
            </button>
          </div>

          <div className="card-art-box card-art-box--modal">
            <CardArtwork cardId={card.id} cardName={card.name} element={card.element} cardType={card.cardType} rarity={card.rarity} />
          </div>

          <section className="card-detail-section" aria-labelledby="card-effect-heading">
            <h3 id="card-effect-heading">Card Effect</h3>
            <p className="card-skill-text">{card.effectText}</p>
          </section>

          <blockquote className="card-lore-quote">
            “{card.loreText}”
          </blockquote>

          <div className="card-stats-footer card-detail-footer">
            <span className="stat-chip">Owned: ×{quantity}</span>
            <span className="stat-chip">Copy limit: {copyLimit}</span>
            <span className="stat-chip">{card.id}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
