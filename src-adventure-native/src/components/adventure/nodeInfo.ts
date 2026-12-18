import type { NodeType } from '../../adventure/types.ts';

export const NODE_ICON: Record<NodeType, string> = {
  combat: '⚔️', elite: '💀', rest: '🔥', shop: '🛒', event: '❓', treasure: '💎', boss: '👑',
};

export const NODE_LABEL: Record<NodeType, string> = {
  combat: 'Combat', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', treasure: 'Treasure', boss: 'Boss',
};
