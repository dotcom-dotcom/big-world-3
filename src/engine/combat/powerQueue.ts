import type { PowerEvent, TriggerLimit } from '../../types/cardEffects.ts';

export const MAX_POWER_RESOLUTIONS_PER_ROOT = 20;

export function isPowerEventEligible(event: PowerEvent, source: 'player' | 'enemy' | 'system'): boolean {
  switch (event) {
    case 'player_turn_start':
    case 'player_turn_end':
    case 'enemy_turn_start':
    case 'enemy_turn_end':
    case 'after_enemy_defeated':
      return true;
    case 'after_card_played':
    case 'after_block_gained':
    case 'after_damage_dealt':
      return source === 'player';
    default:
      return false;
  }
}

export function getPowerTriggerUsageKey(
  triggerIndex: number,
  turn: number,
  limit: TriggerLimit,
): string {
  return limit.type === 'once_per_battle'
    ? `battle:${triggerIndex}`
    : `turn:${turn}:${triggerIndex}`;
}

export function getPowerTriggerMaximum(limit: TriggerLimit): number {
  if (limit.type === 'once_per_battle' || limit.type === 'once_per_turn') return 1;
  return limit.max;
}
