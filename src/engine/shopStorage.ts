import { cardDefinitionsV1, type CardDefinitionV1 } from '../data/cardCatalogue.ts';

export type ShopCategory = 'recruitment' | 'materials';
export interface ShopItem {
  id: string; name: string; description: string; category: ShopCategory;
  price: number; rewardLabel: string; icon: string; dailyLimit: number;
}
export interface ShopSave {
  emberCoins: number; recruitmentTickets: number; summoningCrystals: number;
  cardShards: number; purchasedToday: Record<string, number>; stockDate: string;
  equipmentItems: string[]; recruitedCards: Record<string, number>;
}
export const SHOP_ITEMS: readonly ShopItem[] = [
  { id: 'recruitment-ticket', name: 'Recruitment Ticket', description: 'A sealed invitation to perform one Standard Recruitment summon.', category: 'recruitment', price: 1200, rewardLabel: '+1 Recruitment Ticket', icon: '🎟️', dailyLimit: 3 },
  { id: 'summoning-crystals', name: 'Summoning Crystal Cache', description: 'A pouch of 80 crystals. Two caches equal one Premium Recruitment pull.', category: 'recruitment', price: 850, rewardLabel: '+80 Summoning Crystals', icon: '💎', dailyLimit: 5 },
  { id: 'card-shard-cache', name: 'Card Shard Cache', description: 'Recovered fragments used by the future card-crafting exchange.', category: 'materials', price: 650, rewardLabel: '+25 Card Shards', icon: '🔷', dailyLimit: 4 },
  { id: 'equipment-chest', name: 'Mysterious Equipment Chest', description: 'A sealed chest containing one random piece of equipment. The equipment system is being prepared.', category: 'materials', price: 1000, rewardLabel: '1 Random Equipment Piece', icon: '🧰', dailyLimit: 2 },
];

const STORAGE_KEY = 'eternal_deck_shop_v1';
const STARTING_COINS = 3000;
function utcDateKey(): string { return new Date().toISOString().slice(0, 10); }
export function createDefaultShopSave(): ShopSave {
  return { emberCoins: STARTING_COINS, recruitmentTickets: 0, summoningCrystals: 0, cardShards: 0, purchasedToday: {}, stockDate: utcDateKey(), equipmentItems: [], recruitedCards: {} };
}
function normalizeSave(value: unknown): ShopSave {
  const fallback = createDefaultShopSave();
  if (!value || typeof value !== 'object') return fallback;
  const parsed = value as Partial<ShopSave>;
  const nonNegative = (candidate: unknown, defaultValue: number) => typeof candidate === 'number' && Number.isFinite(candidate) ? Math.max(0, Math.floor(candidate)) : defaultValue;
  const today = utcDateKey();
  const counts = parsed.purchasedToday && typeof parsed.purchasedToday === 'object' ? parsed.purchasedToday : {};
  return {
    emberCoins: nonNegative(parsed.emberCoins, fallback.emberCoins),
    recruitmentTickets: nonNegative(parsed.recruitmentTickets, 0),
    summoningCrystals: nonNegative(parsed.summoningCrystals, 0),
    cardShards: nonNegative(parsed.cardShards, 0),
    purchasedToday: parsed.stockDate === today ? Object.fromEntries(Object.entries(counts).map(([id, count]) => [id, nonNegative(count, 0)])) : {},
    stockDate: today,
    equipmentItems: Array.isArray(parsed.equipmentItems) ? parsed.equipmentItems.filter((item): item is string => typeof item === 'string') : [],
    recruitedCards: parsed.recruitedCards && typeof parsed.recruitedCards === 'object' ? Object.fromEntries(Object.entries(parsed.recruitedCards).map(([id, count]) => [id, nonNegative(count, 0)])) : {},
  };
}
export function loadShopSave(): ShopSave {
  try { const raw = window.localStorage.getItem(STORAGE_KEY); return raw ? normalizeSave(JSON.parse(raw)) : createDefaultShopSave(); }
  catch { return createDefaultShopSave(); }
}
export function saveShopSave(save: ShopSave): void {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save)); } catch { /* Keep the session playable without storage. */ }
}
export function getRemainingStock(save: ShopSave, item: ShopItem): number { return Math.max(0, item.dailyLimit - (save.purchasedToday[item.id] ?? 0)); }
export function purchaseShopItem(current: ShopSave, item: ShopItem): { save: ShopSave; error?: string } {
  const normalized = normalizeSave(current);
  if (normalized.emberCoins < item.price) return { save: normalized, error: 'Not enough Ember Coins.' };
  if (getRemainingStock(normalized, item) <= 0) return { save: normalized, error: 'This item is sold out for today.' };
  const next: ShopSave = { ...normalized, emberCoins: normalized.emberCoins - item.price, purchasedToday: { ...normalized.purchasedToday, [item.id]: (normalized.purchasedToday[item.id] ?? 0) + 1 } };
  if (item.id === 'recruitment-ticket') next.recruitmentTickets += 1;
  if (item.id === 'summoning-crystals') next.summoningCrystals += 80;
  if (item.id === 'card-shard-cache') next.cardShards += 25;
  return { save: next };
}
function weightedRarity(premium: boolean): CardDefinitionV1['rarity'] {
  const roll = Math.random() * 100;
  if (premium) {
    if (roll < 2) return 'mythic';
    if (roll < 10) return 'legendary';
    if (roll < 30) return 'epic';
    if (roll < 65) return 'rare';
    return 'common';
  }
  if (roll < 0.2) return 'mythic';
  if (roll < 2) return 'legendary';
  if (roll < 10) return 'epic';
  if (roll < 35) return 'rare';
  return 'common';
}
export function summonCard(banner: 'standard' | 'premium', current: ShopSave): { save: ShopSave; card: CardDefinitionV1 } {
  const rarity = weightedRarity(banner === 'premium');
  const pool = cardDefinitionsV1.filter((card) => card.rarity === rarity);
  const fallback = cardDefinitionsV1.filter((card) => card.rarity === 'common');
  const card = (pool.length ? pool : fallback)[Math.floor(Math.random() * (pool.length || fallback.length))];
  const next: ShopSave = { ...current, recruitedCards: { ...current.recruitedCards, [card.id]: (current.recruitedCards[card.id] ?? 0) + 1 } };
  return { save: next, card };
}
export function formatShopNumber(value: number): string { return new Intl.NumberFormat('en-US').format(value); }

const EQUIPMENT_CHEST_POOL = ['Emberforged Ring', 'Tideglass Pendant', 'Rootbound Charm', 'Stormcall Band', 'Dusksteel Buckle'];
export function openEquipmentChest(current: ShopSave): { save: ShopSave; reward: string } {
  const reward = EQUIPMENT_CHEST_POOL[Math.floor(Math.random() * EQUIPMENT_CHEST_POOL.length)];
  return { save: { ...current, equipmentItems: [...current.equipmentItems, reward] }, reward };
}
