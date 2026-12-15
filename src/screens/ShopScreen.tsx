import { useMemo, useState, type ReactElement } from 'react';
import { ScreenHeader } from '../components/common/ScreenHeader.tsx';
import { cardDefinitionsV1 } from '../data/cardCatalogue.ts';
import {
  formatShopNumber, getRemainingStock, loadShopSave, purchaseShopItem,
  saveShopSave, SHOP_ITEMS, summonCard, type ShopCategory, type ShopItem, type ShopSave,
} from '../engine/shopStorage.ts';

interface ShopScreenProps { onBack: () => void; }
type MainTab = 'shop' | 'recruitment';
type Banner = 'standard' | 'premium' | 'limited';
type ShopFilter = 'all' | ShopCategory;

const RARITY_LABEL: Record<string, string> = {
  common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary', mythic: 'Mythic',
};

export function ShopScreen({ onBack }: ShopScreenProps): ReactElement {
  const [save, setSave] = useState<ShopSave>(() => loadShopSave());
  const [mainTab, setMainTab] = useState<MainTab>('shop');
  const [banner, setBanner] = useState<Banner>('standard');
  const [filter, setFilter] = useState<ShopFilter>('all');
  const [notice, setNotice] = useState<{ message: string; success: boolean } | null>(null);
  const [lastPull, setLastPull] = useState<{ name: string; rarity: string } | null>(null);
  const [chestReward, setChestReward] = useState<string | null>(null);

  const visibleItems = useMemo(
    () => SHOP_ITEMS.filter((item) => filter === 'all' || item.category === filter),
    [filter],
  );

  const commitSave = (next: ShopSave) => {
    setSave(next);
    saveShopSave(next);
  };

  const handlePurchase = (item: ShopItem) => {
    const result = purchaseShopItem(save, item);
    if (result.error) {
      setNotice({ message: result.error, success: false });
      return;
    }
    commitSave(result.save);
    if (item.id === 'equipment-chest') {
      const gear = ['Emberforged Ring', 'Tideglass Pendant', 'Rootbound Charm', 'Stormcall Band', 'Dusksteel Buckle'];
      const reward = gear[Math.floor(Math.random() * gear.length)];
      const next = { ...result.save, equipmentItems: [...result.save.equipmentItems, reward] };
      commitSave(next);
      setChestReward(reward);
      setNotice({ message: `The chest revealed: ${reward}!`, success: true });
    } else {
      setNotice({ message: `Purchased ${item.name} — ${item.rewardLabel}.`, success: true });
    }
  };

  const handleSummon = (count: 1 | 10) => {
    if (banner === 'limited') return;
    const cost = banner === 'standard' ? count : count * 160;
    if (banner === 'standard' && save.recruitmentTickets < count) {
      setNotice({ message: 'Not enough Recruitment Tickets.', success: false });
      return;
    }
    if (banner === 'premium' && save.summoningCrystals < cost) {
      setNotice({ message: 'Not enough Summoning Crystals.', success: false });
      return;
    }
    let next = { ...save };
    const results: { name: string; rarity: string }[] = [];
    for (let i = 0; i < count; i += 1) {
      const result = summonCard(banner, next);
      next = result.save;
      results.push({ name: result.card.name, rarity: result.card.rarity });
    }
    if (banner === 'standard') next.recruitmentTickets -= count;
    else next.summoningCrystals -= cost;
    commitSave(next);
    const highest = results.reduce((best, card) => {
      const order = ['common', 'rare', 'epic', 'legendary', 'mythic'];
      return order.indexOf(card.rarity) > order.indexOf(best.rarity) ? card : best;
    }, results[0]);
    setLastPull(highest);
    setNotice({ message: count === 1 ? `Recruited ${results[0].name}!` : `Recruitment complete: ${count} cards added to your collection.`, success: true });
  };

  return (
    <section className="shop-screen">
      <ScreenHeader
        title="The Gilded Exchange"
        subtitle="Trade resources and call new relics from beyond the veil"
        onBack={onBack}
        rightSlot={<div className="shop-wallet" aria-label="Your resources"><span className="shop-wallet-coin">◈</span><span><strong>{formatShopNumber(save.emberCoins)}</strong><small>Ember Coins</small></span></div>}
      />

      <section className="shop-resource-strip" aria-label="Resource inventory">
        <div className="shop-resource"><span className="shop-resource-icon">🎟️</span><span><strong>{formatShopNumber(save.recruitmentTickets)}</strong><small>Recruitment Tickets</small></span></div>
        <div className="shop-resource"><span className="shop-resource-icon">💎</span><span><strong>{formatShopNumber(save.summoningCrystals)}</strong><small>Summoning Crystals</small></span></div>
        <div className="shop-resource"><span className="shop-resource-icon">🔷</span><span><strong>{formatShopNumber(save.cardShards)}</strong><small>Card Shards</small></span></div>
        <div className="shop-resource"><span className="shop-resource-icon">🧰</span><span><strong>{save.equipmentItems.length}</strong><small>Equipment Pieces</small></span></div>
      </section>

      <nav className="shop-main-tabs" aria-label="Shop sections">
        <button type="button" className={mainTab === 'shop' ? 'shop-main-tab is-active' : 'shop-main-tab'} onClick={() => setMainTab('shop')}>🏪 Cửa hàng</button>
        <button type="button" className={mainTab === 'recruitment' ? 'shop-main-tab is-active' : 'shop-main-tab'} onClick={() => setMainTab('recruitment')}>✦ Khu chiêu mộ</button>
      </nav>

      {notice && <div className={`shop-notice ${notice.success ? 'shop-notice--success' : 'shop-notice--error'}`} role="status"><span>{notice.success ? '✓' : '!'}</span>{notice.message}<button type="button" aria-label="Dismiss message" onClick={() => setNotice(null)}>×</button></div>}

      {mainTab === 'shop' ? (
        <>
          <div className="shop-intro"><div><span className="shop-kicker">MERCHANT'S STOCK</span><h2>Trade wisely, traveller.</h2><p>Useful supplies, sealed relic chests and recruitment materials. Stock refreshes daily.</p></div><div className="shop-stock-seal"><span>✦</span><strong>DAILY</strong><small>LIMITED STOCK</small></div></div>
          <div className="shop-toolbar" role="group" aria-label="Shop categories">
            {([['all', 'All wares'], ['recruitment', 'Recruitment'], ['materials', 'Materials']] as const).map(([id, label]) => <button key={id} type="button" className={`filter-chip ${filter === id ? 'filter-chip--active' : ''}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
          </div>
          <div className="shop-item-grid">
            {visibleItems.map((item) => {
              const remaining = getRemainingStock(save, item);
              const canAfford = save.emberCoins >= item.price;
              const soldOut = remaining === 0;
              return <article className="shop-item-card fantasy-panel" key={item.id}>
                <div className="shop-item-card-top"><span className="shop-item-icon" aria-hidden="true">{item.icon}</span><span className="shop-item-stock">{soldOut ? 'SOLD OUT' : `${remaining} / ${item.dailyLimit} LEFT`}</span></div>
                <div className="shop-item-copy"><span className="shop-item-category">{item.category}</span><h3>{item.name}</h3><p>{item.description}</p></div>
                <div className="shop-item-reward">{item.rewardLabel}</div>
                <div className="shop-item-footer"><span className="shop-item-price"><b>◈</b>{formatShopNumber(item.price)}</span><button type="button" className="fantasy-btn fantasy-btn--primary shop-buy-btn" disabled={soldOut || !canAfford} onClick={() => handlePurchase(item)}>{soldOut ? 'Sold Out' : canAfford ? 'Purchase' : 'Not Enough'}</button></div>
              </article>;
            })}
          </div>
          {chestReward && <div className="shop-reveal-panel"><span>✧ CHEST OPENED ✧</span><strong>{chestReward}</strong><small>Added to your prototype equipment inventory.</small></div>}
        </>
      ) : (
        <>
          <div className="shop-intro recruitment-intro"><div><span className="shop-kicker">THE SUMMONING SANCTUM</span><h2>Fate favours the bold.</h2><p>Choose a recruitment gate and discover cards for your collection.</p></div><div className="shop-stock-seal"><span>✧</span><strong>GACHA</strong><small>SUMMON</small></div></div>
          <div className="recruitment-banner-tabs" role="tablist" aria-label="Recruitment banners">
            <button type="button" role="tab" aria-selected={banner === 'standard'} className={banner === 'standard' ? 'recruitment-banner-tab is-active' : 'recruitment-banner-tab'} onClick={() => { setBanner('standard'); setLastPull(null); }}>Chiêu mộ thường</button>
            <button type="button" role="tab" aria-selected={banner === 'premium'} className={banner === 'premium' ? 'recruitment-banner-tab is-active' : 'recruitment-banner-tab'} onClick={() => { setBanner('premium'); setLastPull(null); }}>Chiêu mộ cao cấp</button>
            <button type="button" role="tab" aria-selected={banner === 'limited'} className={banner === 'limited' ? 'recruitment-banner-tab is-active' : 'recruitment-banner-tab'} onClick={() => { setBanner('limited'); setLastPull(null); }}>Chiêu mộ giới hạn</button>
          </div>
          {banner === 'limited' ? <div className="limited-banner-panel fantasy-panel"><span className="limited-banner-sigil">✦</span><span className="shop-kicker">EVENT EXCLUSIVE</span><h2>Event Recruitment</h2><p>Exclusive cards will only appear here during special events. This gate is reserved for future limited banners.</p><strong>COMING SOON</strong></div> : (
            <div className={`summon-panel fantasy-panel summon-panel--${banner}`}>
              <div className="summon-art-mark">{banner === 'standard' ? '✧' : '✺'}</div>
              <div className="summon-copy"><span className="shop-kicker">{banner === 'standard' ? 'THE WAYFARER GATE' : 'THE CELESTIAL GATE'}</span><h2>{banner === 'standard' ? 'Standard Recruitment' : 'Premium Recruitment'}</h2><p>{banner === 'standard' ? 'A balanced pool of the current catalogue. Spend Recruitment Tickets to summon.' : 'A higher chance of rare and powerful cards. Spend Summoning Crystals to summon.'}</p><div className="summon-odds"><span>Common {banner === 'standard' ? '65%' : '35%'}</span><span>Rare {banner === 'standard' ? '25%' : '35%'}</span><span>Epic {banner === 'standard' ? '8%' : '20%'}</span><span>Legendary {banner === 'standard' ? '1.8%' : '8%'}</span><span>Mythic {banner === 'standard' ? '0.2%' : '2%'}</span></div></div>
              <div className="summon-actions"><button type="button" className="fantasy-btn fantasy-btn--primary" disabled={banner === 'standard' ? save.recruitmentTickets < 1 : save.summoningCrystals < 160} onClick={() => handleSummon(1)}>Summon ×1 <small>{banner === 'standard' ? '1 Ticket' : '160 Crystals'}</small></button><button type="button" className="fantasy-btn fantasy-btn--ghost" disabled={banner === 'standard' ? save.recruitmentTickets < 10 : save.summoningCrystals < 1600} onClick={() => handleSummon(10)}>Summon ×10 <small>{banner === 'standard' ? '10 Tickets' : '1,600 Crystals'}</small></button></div>
            </div>
          )}
          {lastPull && <div className="shop-reveal-panel"><span>✧ HIGHEST RARITY THIS SUMMON ✧</span><strong>{lastPull.name}</strong><small>{RARITY_LABEL[lastPull.rarity] ?? lastPull.rarity} • All summoned cards have been added to your recruitment ledger.</small></div>}
          <p className="shop-prototype-note">Recruitment is a local prototype. Summoned card IDs and quantities are saved in this browser; pity carry-over, event pools and server/account sync will be implemented in a later phase.</p>
        </>
      )}
      <p className="shop-prototype-note">Prototype economy: browser-local saving only. Ember Coins are a starter test balance; Adventure rewards and account-wide saving are not connected yet.</p>
    </section>
  );
}
