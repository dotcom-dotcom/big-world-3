import { useMemo, useState, type ReactElement } from 'react';
import { CardArtwork } from '../components/cards/CardArtwork.tsx';
import { RARITY_LABELS } from '../engine/cardRules.ts';
import { STARTER_PACKS, type StarterPackId, type StarterProgress } from '../engine/starterRecruitment.ts';
import { CARD_CATALOGUE } from '../data/cardCatalogue.ts';

interface Props { progress: StarterProgress; onOpenPack: (packId: StarterPackId) => void; onContinue: () => void; }
export function StarterRecruitmentScreen({ progress, onOpenPack, onContinue }: Props): ReactElement {
  const [selectedPack, setSelectedPack] = useState<StarterPackId | null>(null);
  const openedCount = STARTER_PACKS.filter((pack) => progress.openedPacks[pack.id]?.length === 3).length;
  const revealed = useMemo(() => {
    if (!selectedPack) return [];
    return (progress.openedPacks[selectedPack] ?? []).map((id) => CARD_CATALOGUE.find((item) => item.card.id === id)).filter((item) => item !== undefined);
  }, [progress.openedPacks, selectedPack]);
  const handlePack = (packId: StarterPackId) => {
    setSelectedPack(packId);
    if (!progress.openedPacks[packId]) onOpenPack(packId);
  };
  return (
    <main className="starter-recruitment">
      <div className="starter-recruitment__glow" aria-hidden="true" />
      <header className="starter-recruitment__header">
        <span className="starter-recruitment__eyebrow">THE FIRST GIFT OF THE ETERNAL REALMS</span>
        <h1>Your journey begins with nine cards</h1>
        <p>Three sealed packs. Three cards in each. Open them to discover your first collection.</p>
        <div className="starter-recruitment__progress"><span style={{ width: \`\${openedCount / 3 * 100}%\` }} /></div>
        <small>{openedCount} OF 3 PACKS OPENED · {openedCount * 3}/9 CARDS REVEALED</small>
      </header>
      <section className="starter-pack-grid" aria-label="Starter card packs">
        {STARTER_PACKS.map((pack, index) => {
          const opened = Boolean(progress.openedPacks[pack.id]);
          const active = selectedPack === pack.id;
          return (
            <button key={pack.id} type="button" className={\`starter-pack starter-pack--\${pack.id} \${opened ? 'is-opened' : ''} \${active ? 'is-active' : ''}\`}
              style={{ '--pack-accent': pack.accent } as React.CSSProperties}
              onClick={() => handlePack(pack.id)} aria-label={opened ? \`View \${pack.name} results\` : \`Open \${pack.name}\`}>
              <span className="starter-pack__number">PACK 0{index + 1}</span>
              <span className="starter-pack__seal" aria-hidden="true"><span>✦</span></span>
              <strong>{pack.name}</strong><small>{pack.subtitle}</small>
              <span className="starter-pack__action">{opened ? '✓ OPENED · VIEW CARDS' : 'OPEN PACK · 3 CARDS'}</span>
            </button>
          );
        })}
      </section>
      {selectedPack && revealed.length > 0 && (
        <section className="starter-reveal" aria-live="polite">
          <div className="starter-reveal__heading">
            <div><small>YOUR NEW ACQUISITIONS</small><h2>{STARTER_PACKS.find((pack) => pack.id === selectedPack)?.name}</h2></div>
            <span>3 / 3 CARDS</span>
          </div>
          <div className="starter-card-grid">
            {revealed.map((item, index) => (
              <article className="starter-reward-card" key={\`\${item.card.id}-\${index}\`} style={{ animationDelay: \`\${index * 110}ms\` }}>
                <div className="starter-reward-card__art"><CardArtwork cardId={item.card.id} cardName={item.card.name} /></div>
                <div className="starter-reward-card__info">
                  <strong>{item.card.name}</strong>
                  <span className={\`rarity-\${item.card.rarity}\`}>{RARITY_LABELS[item.card.rarity]} · {item.card.element}</span>
                  <p>{item.card.effectText}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      <footer className="starter-recruitment__footer">
        <p>Each pack guarantees at least one Rare-or-better card. Your pulls are saved as soon as a pack opens.</p>
        {openedCount === 3
          ? <button type="button" className="fantasy-btn fantasy-btn--primary starter-continue" onClick={onContinue}>ENTER THE ETERNAL REALMS <span>→</span></button>
          : <span className="starter-recruitment__hint">Open all three packs to continue.</span>}
      </footer>
    </main>
  );
}