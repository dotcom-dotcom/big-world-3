import type { NodeType } from './types.ts';

export type RolledNodeType = Extract<NodeType, 'combat' | 'event' | 'elite' | 'shop' | 'rest'>;

export interface ActConfig {
  id: string;
  name: string;
  /** Number of regular floors; the boss floor is added after them. */
  floors: number;
  lanes: number;
  /** Number of distinct starting lanes (and independent paths). */
  paths: number;
  treasureFloor: number;
  weights: Record<RolledNodeType, number>;
  minFloor: Partial<Record<NodeType, number>>;
  /** Minimum number of nodes of each type the finished map must contain. */
  required: Partial<Record<NodeType, number>>;
}

/**
 * PROVISIONAL tuning for Act I. README fixes the node types, but no document fixes floor counts,
 * weights or guarantees; every number here awaits Product Owner approval (see docs/adventure-implementation-plan-v1.md).
 */
export const ACT_I_PROVISIONAL: ActConfig = {
  id: 'act-1-whispering-emberwood',
  name: 'Whispering Emberwood',
  floors: 9,
  lanes: 5,
  paths: 4,
  treasureFloor: 4,
  weights: { combat: 48, event: 20, elite: 10, shop: 8, rest: 14 },
  minFloor: { elite: 3, shop: 2, rest: 2 },
  required: { elite: 1, shop: 1, rest: 2 },
};

/** Provisional starting HP for a run; combat tests use the same 50 HP baseline. */
export const DEFAULT_RUN_MAX_HP = 50;

/** PROVISIONAL: HP restored by a rest node (half of the default 50 max HP; there is no deck growth yet, so the demo needs generous healing). */
export const REST_HEAL = 25;
