import { useMemo, useState, type ReactElement } from 'react';
import { ScreenHeader } from '../components/common/ScreenHeader.tsx';
import {
  formatShopNumber,
  getRemainingStock,
  loadShopSave,
  purchaseShopItem,
  saveShopSave,
  SHOP_ITEMS,
  type ShopCategory,
  type ShopItem,
  type ShopSave,
} from '../engine/shopStorage.ts';

interface ShopScreenProps {
  onBack: () => void;
}

type ShopFilter = 'all' | ShopCategory;

export function ShopScreen({ onBack }: ShopScreenProps): ReactElement {
  const [save, setSave] = useState<ShopSave>(() => loadShopSave());
  const [filter, setFilter] = useState<ShopFilter>('all');
  const [notice, setNotice] = useState<{ message: string; success: boolean } | null>(null);

  const visibleItems = useMemo(
    () => SHOP_ITEMS.filter((item) => filter === 'all' || item.category === filter),
    [filter],
  );

  const handlePurchase = (item: ShopItem) => {
    const result = purchaseShopItem(save, item);
    if (result.error) {
      setNotice({ message: result.error, success: false });
      return;
    }
    setSave(result.save);
    saveShopSave(result.save);
    setNotice({ message: `Purchased ${item.name} — ${item.rewardLabel}.`, success: true });
  };

  return (
    <section className="shop-screen">
      <ScreenHeader
        title="The Gilded Exchange"
        subtitle="A travelling merchant's vault of useful resources"
        onBack={onBack}
        rightSlot={
          <div className="shop-wallet" aria-label="Your resources">
            <span className="shop-wallet-coin">◈</span>
            <span><strong>{formatShopNumber(save.emberCoins)}</strong><small>Ember Coins</small></span>
          </div>
        }
      />

      <section className="shop-resource-strip" aria-label="Resource inventory">
        <div className="shop-resource">
          <span className="shop-resource-icon">🎟️</span>
          <span><strong>{formatShopNumber(save.recruitmentTickets)}</strong><small>Recruitment Tickets</small></span>
        </div>
        <div className="shop-resource">
          <span className="shop-resource-icon">💎</span>
          <span><strong>{formatShopNumber(save.summoningCrystals)}</strong><small>Summoning Crystals</small></span>
        </div>
        <div className="shop-resource">
          <span className="shop-resource-icon">🔷</span>
          <span><strong>{formatShopNumber(save.cardShards)}</strong><small>Card Shards</small></span>
        </div>
      </section>

      <div className="shop-intro">
        <div>
          <span className="shop-kicker">MERCHANT'S STOCK</span>
          <h2>Trade wisely, traveller.</h2>
          <p>Today's wares are limited. Stock refreshes with the UTC day.</p>
        </div>
        <div className="shop-stock-seal"><span>✦</span><strong>DAILY</strong><small>LIMITED STOCK</small></div>
      </div>

      <div className="shop-toolbar" role="group" aria-label="Shop categories">
        {([
          ['all', 'All wares'],
          ['recruitment', 'Recruitment'],
          ['materials', 'Materials'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`filter-chip ${filter === id ? 'filter-chip--active' : ''}`}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {notice && (
        <div className={`shop-notice ${notice.success ? 'shop-notice--success' : 'shop-notice--error'}`} role="status">
          <span>{notice.success ? '✓' : '!'}</span>{notice.message}
          <button type="button" aria-label="Dismiss message" onClick={() => setNotice(null)}>×</button>
        </div>
      )}

      <div className="shop-item-grid">
        {visibleItems.map((item) => {
          const remaining = getRemainingStock(save, item);
          const canAfford = save.emberCoins >= item.price;
          const soldOut = remaining === 0;
          return (
            <article className="shop-item-card fantasy-panel" key={item.id}>
              <div className="shop-item-card-top">
                <span className="shop-item-icon" aria-hidden="true">{item.icon}</span>
                <span className="shop-item-stock">{soldOut ? 'SOLD OUT' : `${remaining} / ${item.dailyLimit} LEFT`}</span>
              </div>
              <div className="shop-item-copy">
                <span className="shop-item-category">{item.category}</span>
                <h3>{item.name}</h3>
                <p>{item.description}</p>
              </div>
              <div className="shop-item-reward">{item.rewardLabel}</div>
              <div className="shop-item-footer">
                <span className="shop-item-price"><b>◈</b>{formatShopNumber(item.price)}</span>
                <button
                  type="button"
                  className="fantasy-btn fantasy-btn--primary shop-buy-btn"
                  disabled={soldOut || !canAfford}
                  onClick={() => handlePurchase(item)}
                >
                  {soldOut ? 'Sold Out' : canAfford ? 'Purchase' : 'Not Enough'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="shop-prototype-note">
        Prototype economy: purchases are saved in this browser only. Ember Coins are a starter test balance until Adventure rewards and account-wide saving are connected.
      </p>
    </section>
  );
}
