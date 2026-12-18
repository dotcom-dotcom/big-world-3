import type { CardDefinitionV1 } from './cardCatalogue.ts';

/**
 * Limited-time event reward pool.
 *
 * These cards intentionally live outside cardDefinitionsV1 so they do not
 * enter normal collection, shop, starter-pack, or deck-builder pools.
 * The event reward flow can request cards from this isolated pool.
 */
export const eventCardDefinitions: CardDefinitionV1[] = [
  {
    id: 'event-fire-comet-caravan',
    name: 'Comet Caravan',
    element: 'fire',
    rarity: 'rare',
    cardType: 'attack',
    energyCost: 2,
    effects: [
      { kind: 'damage', target: 'single_enemy', amount: 8, damageType: 'attack', hits: 2, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true },
    ],
    effectText: 'Deal 8 Attack damage twice.',
    loreText: 'A travelling forge crosses the night sky, leaving sparks in its wake.',
  },
  {
    id: 'event-water-moonwell-bargain',
    name: 'Moonwell Bargain',
    element: 'water',
    rarity: 'epic',
    cardType: 'skill',
    energyCost: 2,
    effects: [
      { kind: 'heal', target: 'self', amount: 5 },
      { kind: 'draw', target: 'self', amount: 1 },
    ],
    effectText: 'Heal 5 HP. Draw 1 card.',
    loreText: 'The moon lends strength to those who return its reflection.',
  },
  {
    id: 'event-nature-golden-harvest',
    name: 'Golden Harvest',
    element: 'nature',
    rarity: 'rare',
    cardType: 'power',
    energyCost: 2,
    effects: [],
    powerTriggers: [
      { event: 'player_turn_start', limit: { type: 'once_per_turn' }, effects: [
        { kind: 'heal', target: 'self', amount: 2 },
      ] },
    ],
    effectText: 'At the start of each of your turns, heal 2 HP.',
    loreText: 'A hidden valley offers one ripe fruit at the dawn of every battle.',
  },
  {
    id: 'event-lightning-thunder-lottery',
    name: 'Thunder Lottery',
    element: 'lightning',
    rarity: 'epic',
    cardType: 'spell',
    energyCost: 2,
    effects: [
      { kind: 'damage', target: 'random_enemy', amount: 6, damageType: 'spell', hits: 3, scalesWithStrength: false, affectedByWeak: false, affectedByVulnerable: false },
    ],
    effectText: 'Deal 6 Spell damage to a random enemy 3 times.',
    loreText: 'The storm draws three names. It never draws the same fate twice.',
  },
  {
    id: 'event-earth-wandering-monolith',
    name: 'Wandering Monolith',
    element: 'earth',
    rarity: 'rare',
    cardType: 'skill',
    energyCost: 2,
    effects: [
      { kind: 'gain_block', target: 'self', amount: 12 },
      { kind: 'apply_status', target: 'self', status: 'strength', stacks: 1, durationTurns: 1 },
    ],
    effectText: 'Gain 12 Block. Gain 1 Strength for this turn.',
    loreText: 'The old monument walks only when a worthy hand asks.',
  },
  {
    id: 'event-light-starseer-blessing',
    name: 'Starseer Blessing',
    element: 'light',
    rarity: 'epic',
    cardType: 'spell',
    energyCost: 2,
    effects: [
      { kind: 'cleanse', target: 'self', count: 1 },
      { kind: 'gain_block', target: 'self', amount: 8 },
    ],
    effectText: 'Cleanse 1 debuff. Gain 8 Block.',
    loreText: 'A constellation rearranges itself to shield one traveller.',
  },
  {
    id: 'event-dark-midnight-auction',
    name: 'Midnight Auction',
    element: 'dark',
    rarity: 'rare',
    cardType: 'spell',
    energyCost: 1,
    effects: [
      { kind: 'lose_hp', target: 'self', amount: 2, minRemaining: 1 },
      { kind: 'draw', target: 'self', amount: 2 },
    ],
    effectText: 'Lose 2 HP (minimum 1 HP remaining). Draw 2 cards.',
    loreText: 'The auctioneer accepts memories, years, and a little blood.',
  },
  {
    id: 'event-fire-phoenix-procession',
    name: 'Phoenix Procession',
    element: 'fire',
    rarity: 'legendary',
    cardType: 'spell',
    energyCost: 3,
    effects: [
      { kind: 'damage', target: 'all_enemies', amount: 9, damageType: 'spell', hits: 1, scalesWithStrength: false, affectedByWeak: false, affectedByVulnerable: false },
      { kind: 'heal', target: 'self', amount: 4 },
    ],
    effectText: 'Deal 9 Spell damage to all enemies. Heal 4 HP.',
    loreText: 'The festival ends when the last phoenix circles the sun.',
  },
  {
    id: 'event-water-leviathan-tithe',
    name: 'Leviathan’s Tithe',
    element: 'water',
    rarity: 'legendary',
    cardType: 'power',
    energyCost: 3,
    effects: [],
    powerTriggers: [
      { event: 'after_damage_dealt', limit: { type: 'once_per_turn' }, effects: [
        { kind: 'gain_block', target: 'self', amount: 5 },
      ] },
    ],
    effectText: 'The first time you deal damage each turn, gain 5 Block.',
    loreText: 'The deep takes a portion of every blow and returns it as shelter.',
  },
  {
    id: 'event-dark-eclipse-revelation',
    name: 'Eclipse Revelation',
    element: 'dark',
    rarity: 'mythic',
    cardType: 'spell',
    energyCost: 4,
    effects: [
      { kind: 'damage', target: 'all_enemies', amount: 15, damageType: 'spell', hits: 1, scalesWithStrength: false, affectedByWeak: false, affectedByVulnerable: false },
      { kind: 'apply_status', target: 'all_enemies', status: 'weak', stacks: 1 },
      { kind: 'lose_hp', target: 'self', amount: 3, minRemaining: 1 },
    ],
    effectText: 'Deal 15 Spell damage to all enemies. Apply 1 Weak to all enemies. Lose 3 HP (minimum 1 HP remaining).',
    loreText: 'For one breath, the sun and the abyss share the same throne.',
  },
];

/** Return a shuffled sample without duplicate cards in the same reward offer. */
export function drawRandomEventCards(count = 3): CardDefinitionV1[] {
  const pool = [...eventCardDefinitions];
  const amount = Math.max(0, Math.min(Math.floor(count), pool.length));
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, amount);
}
