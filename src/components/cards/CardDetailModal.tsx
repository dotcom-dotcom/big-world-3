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
        className="card-frame card-frame--modal modal-card"
        data-element={card.element}
        data-rarity={card.rarity}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="card-inner-bezel" style={{ gap: '0.85rem' }}>
          <div className="card-top-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span className="energy-crystal">{card.energyCost}</span>
              <div>
                <h2 id="card-detail-title" className="card-name" style={{ fontSize: '1.25rem' }}>
                  {card.name}
                </h2>
                <div className="card-meta-line" style={{ gap: '0.5rem', justifyContent: 'flex-start' }}>
                  <span className="card-element-pill" data-element={card.element}>
                    <ElementIcon element={card.element} size={13} />
                    <span>{card.element}</span>
                  </span>
                  <span className="card-type-tag">{card.cardType}</span>
                  <span className={`rarity-${card.rarity}`} style={{ fontWeight: 800 }}>
                    {RARITY_LABELS[card.rarity]}
                  </span>
                </div>
              </div>
            </div>

            <button type="button" className="fantasy-btn fantasy-btn--ghost" onClick={onClose}>
              Close
            </button>
          </div>

          <div className="card-art-box card-art-box--modal">
            <CardArtwork cardId={card.id} cardName={card.name} />
            <span className={`card-rarity-gem rarity-${card.rarity}`}>
              {RARITY_LABELS[card.rarity]}
            </span>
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

          <div className="card-effect-box" style={{ fontSize: '0.95rem', padding: '0.8rem' }}>
            <p className="card-skill-text">{card.effectText}</p>
          </div>

          <p style={{ margin: 0, fontStyle: 'italic', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
            &ldquo;{card.loreText}&rdquo;
          </p>

          <div className="card-stats-footer" style={{ justifyContent: 'space-between', paddingTop: '0.15rem' }}>
            <span className="stat-chip">Owned: ×{quantity}</span>
            <span className="stat-chip">Deck Copy Limit: {copyLimit}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
