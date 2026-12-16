import { CARD_CATALOGUE } from '../data/cardCatalogue.ts';
import type { OwnedCard, RarityType } from '../types/card.ts';

export const STARTER_PACKS = [
  { id: 'ember', name: 'Ember Pack', subtitle: 'A spark of the first forge', element: 'fire', accent: '#f07848' },
  { id: 'tide', name: 'Tidal Pack', subtitle: 'Treasures carried by the deep', element: 'water', accent: '#52bde8' },
  { id: 'wild', name: 'Wild Pack', subtitle: 'A little mystery from every realm', element: 'wild', accent: '#9bce83' },
] as const;
export type StarterPackId = (typeof STARTER_PACKS)[number]['id'];
export interface StarterProgress {
  completed: boolean;
  openedPacks: Partial<Record<StarterPackId, string[]>>;
  ownedQuantities: Record<string, number>;
}
const STORAGE_KEY = 'eternal_deck_starter_recruitment_v1';
const NORMAL_RARITY_WEIGHTS: Record<RarityType, number> = { common: 65, rare: 25, epic: 8, legendary: 1.8, mythic: 0.2 };
const GUARANTEED_RARITY_WEIGHTS: Record<RarityType, number> = { common: 0, rare: 58, epic: 28, legendary: 11, mythic: 3 };

function isValidPackCards(ids: unknown): ids is string[] {
  return Array.isArray(ids)
    && ids.length === 3
    && ids.every((id) => typeof id === 'string' && CARD_CATALOGUE.some((item) => item.card.id === id));
}

function quantitiesFromOpenedPacks(openedPacks: StarterProgress['openedPacks']): Record<string, number> {
  const quantities: Record<string, number> = {};
  for (const pack of STARTER_PACKS) {
    for (const id of openedPacks[pack.id] ?? []) {
      quantities[id] = (quantities[id] ?? 0) + 1;
    }
  }
  return quantities;
}

export function loadStarterProgress(): StarterProgress {
  const empty: StarterProgress = { completed: false, openedPacks: {}, ownedQuantities: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty;
    const value = parsed as Partial<StarterProgress>;
    const openedPacks: StarterProgress['openedPacks'] = {};
    for (const pack of STARTER_PACKS) {
      const ids = value.openedPacks?.[pack.id];
      if (isValidPackCards(ids)) openedPacks[pack.id] = ids;
    }

    const storedQuantities = value.ownedQuantities && typeof value.ownedQuantities === 'object'
      ? Object.fromEntries(Object.entries(value.ownedQuantities).filter(([id, count]) =>
          CARD_CATALOGUE.some((item) => item.card.id === id) && Number.isInteger(count) && Number(count) > 0,
        ).map(([id, count]) => [id, Number(count)]))
      : {};
    // Recover missing ownership entries from the actual pack results. This prevents
    // a saved pack reveal from existing without its cards appearing in the collection.
    const recoveredQuantities = quantitiesFromOpenedPacks(openedPacks);
    const ownedQuantities = { ...storedQuantities };
    for (const [id, count] of Object.entries(recoveredQuantities)) {
      ownedQuantities[id] = Math.max(ownedQuantities[id] ?? 0, count);
    }

    const allPacksOpened = STARTER_PACKS.every((pack) => openedPacks[pack.id]?.length === 3);
    const progress: StarterProgress = {
      completed: value.completed === true && allPacksOpened,
      openedPacks,
      ownedQuantities,
    };
    // Persist the repaired state so later visits use the same recovered collection.
    if (JSON.stringify(progress) !== JSON.stringify(value)) saveStarterProgress(progress);
    return progress;
  } catch {
    return empty;
  }
}

export function saveStarterProgress(progress: StarterProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

function weightedRarity(weights: Partial<Record<RarityType, number>>, available: readonly OwnedCard[]): RarityType | null {
  const choices = (Object.entries(weights) as [RarityType, number][])
    .filter(([rarity, weight]) => weight > 0 && available.some((item) => item.card.rarity === rarity));
  if (!choices.length) return null;
  const total = choices.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = Math.random() * total;
  for (const [rarity, weight] of choices) {
    roll -= weight;
    if (roll < 0) return rarity;
  }
  return choices[choices.length - 1][0];
}

function pickCard(pool: readonly OwnedCard[], weights: Partial<Record<RarityType, number>>): OwnedCard | null {
  const rarity = weightedRarity(weights, pool);
  const candidates = rarity ? pool.filter((item) => item.card.rarity === rarity) : [...pool];
  return candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : null;
}

export function openStarterPack(progress: StarterProgress, packId: StarterPackId): StarterProgress {
  // A pack can only grant its cards once, even if the open action fires twice.
  if (progress.openedPacks[packId]) return progress;
  const pack = STARTER_PACKS.find((item) => item.id === packId);
  if (!pack) return progress;

  const elementPool = CARD_CATALOGUE.filter(({ card }) => pack.element === 'wild' || card.element === pack.element);
  const eligible = elementPool.length >= 3 ? elementPool : CARD_CATALOGUE;
  const chosen: OwnedCard[] = [];
  const guaranteed = pickCard(eligible.filter(({ card }) => card.rarity !== 'common'), GUARANTEED_RARITY_WEIGHTS);
  if (guaranteed) chosen.push(guaranteed);

  while (chosen.length < 3) {
    const remaining = eligible.filter((item) => !chosen.some((picked) => picked.card.id === item.card.id));
    const next = pickCard(remaining, NORMAL_RARITY_WEIGHTS);
    if (!next) break;
    chosen.push(next);
  }

  // Never mark a pack opened or consume progress unless all three rewards exist.
  if (chosen.length !== 3) return progress;
  const ids = chosen.map(({ card }) => card.id);
  const ownedQuantities = { ...progress.ownedQuantities };
  for (const id of ids) ownedQuantities[id] = (ownedQuantities[id] ?? 0) + 1;
  const next: StarterProgress = {
    ...progress,
    openedPacks: { ...progress.openedPacks, [packId]: ids },
    ownedQuantities,
  };
  saveStarterProgress(next);
  return next;
}

export function completeStarterRecruitment(progress: StarterProgress): StarterProgress {
  const completed = STARTER_PACKS.every((pack) => progress.openedPacks[pack.id]?.length === 3);
  const next = { ...progress, completed };
  saveStarterProgress(next);
  return next;
}
