import { useEffect, type ReactElement } from 'react';
import { RARITY_COPY_LIMITS, RARITY_LABELS } from '../../engine/cardRules.ts';
import type { OwnedCard } from '../../types/card.ts';
import { ElementIcon } from '../icons/FantasyIcons.tsx';

interface CardDetailModalProps {
  item: OwnedCard | null;
  onClose: () => void;
}

export function CardDetailModal({ item, onClose }: CardDetailModalProps): ReactElement | null {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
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
        className="fantasy-panel fantasy-panel--gold modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span className="energy-crystal">{card.energyCost}</span>
            <div>
              <h2 id="card-detail-title" className="card-name" style={{ fontSize: '1.25rem' }}>
                {card.name}
              </h2>
              <div className="card-meta-line" style={{ gap: '0.65rem', justifyContent: 'flex-start' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ElementIcon element={card.element} size={14} /> {card.element}
                </span>
                <span>•</span>
                <span>{card.cardType}</span>
                <span>•</span>
                <span className={`rarity-${card.rarity}`}>{RARITY_LABELS[card.rarity]}</span>
              </div>
            </div>
          </div>

          <button type="button" className="fantasy-btn fantasy-btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="card-effect-box" style={{ fontSize: '0.96rem', padding: '0.85rem' }}>
          {card.effectText}
        </div>

        <p style={{ margin: 0, fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
          "{card.loreText}"
        </p>

        <div className="card-stats-footer" style={{ justifyContent: 'space-between', paddingTop: '0.25rem' }}>
          <span className="stat-chip">Owned: ×{quantity}</span>
          <span className="stat-chip">Deck Copy Limit: {copyLimit}</span>
        </div>
      </div>
    </div>
  );
}
