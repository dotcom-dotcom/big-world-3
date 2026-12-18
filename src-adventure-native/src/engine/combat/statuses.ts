import type { CombatantState, StatusState } from '../../types/combat.ts';
import type { StatusId } from '../../types/cardEffects.ts';

export const STATUS_STACK_CAPS: Record<StatusId, number> = {
  burn: 10, poison: 10, freeze: 1, stun: 1, shield: 3,
  regeneration: 10, weak: 2, vulnerable: 2, silence: 2, strength: 10,
};

const TIMED_STATUSES = new Set<StatusId>(['weak', 'vulnerable', 'silence', 'strength']);

export function applyStatus(
  combatant: CombatantState,
  status: StatusId,
  stacks: number,
  durationTurns?: number,
): number {
  if (!Number.isInteger(stacks) || stacks <= 0) {
    throw new Error('Status stacks must be a positive integer.');
  }
  if (TIMED_STATUSES.has(status)) {
    if (durationTurns !== undefined && (!Number.isInteger(durationTurns) || durationTurns < 1 || durationTurns > 5)) {
      throw new Error('Timed status duration must be an integer from 1 to 5.');
    }
  } else if (durationTurns !== undefined) {
    throw new Error(`${status} does not support durationTurns.`);
  }

  const previous = combatant.statuses[status];
  const nextStacks = Math.min(STATUS_STACK_CAPS[status], (previous?.stacks ?? 0) + stacks);
  const next: StatusState = { stacks: nextStacks };
  if (status === 'weak' || status === 'vulnerable') {
    next.durationTurns = durationTurns ?? 2;
  } else if (status === 'silence') {
    next.durationTurns = durationTurns ?? 1;
  } else if (status === 'strength' && (durationTurns !== undefined || previous?.durationTurns !== undefined)) {
    next.durationTurns = durationTurns ?? previous?.durationTurns;
  }
  combatant.statuses[status] = next;
  return nextStacks - (previous?.stacks ?? 0);
}

export function removeStatus(combatant: CombatantState, status: StatusId, stacks: number): number {
  if (!Number.isInteger(stacks) || stacks <= 0) throw new Error('Removal count must be positive.');
  const current = combatant.statuses[status];
  if (!current) return 0;
  const removed = Math.min(current.stacks, stacks);
  const remaining = current.stacks - removed;
  if (remaining === 0) delete combatant.statuses[status];
  else current.stacks = remaining;
  return removed;
}

export function resolveRegeneration(combatant: CombatantState): number {
  const regen = combatant.statuses.regeneration;
  if (!regen || combatant.hp <= 0) return 0;
  const healed = Math.min(regen.stacks, combatant.maxHp - combatant.hp);
  combatant.hp += healed;
  removeStatus(combatant, 'regeneration', 1);
  return healed;
}

export function resolveDamageOverTime(combatant: CombatantState, status: 'burn' | 'poison'): number {
  const current = combatant.statuses[status];
  if (!current || combatant.hp <= 0) return 0;
  const lost = Math.min(combatant.hp, current.stacks);
  combatant.hp = Math.max(0, combatant.hp - current.stacks);
  removeStatus(combatant, status, 1);
  return lost;
}

export function decrementTimedStatuses(combatant: CombatantState): void {
  for (const status of TIMED_STATUSES) {
    const current = combatant.statuses[status];
    if (!current?.durationTurns) continue;
    current.durationTurns -= 1;
    if (current.durationTurns <= 0) delete combatant.statuses[status];
  }
}

/**
 * UNAPPROVED RULE: which statuses are removable and the removal priority are NOT approved by the Product Owner
 * (docs/power-trigger-registry-v1.md §5; PWR-015 is BLOCKED). This order was added in commit 445867f and is
 * kept unchanged until the Product Owner decides. Do not build further behaviour on top of it.
 */
export function cleanseStatuses(combatant: CombatantState, count: number): StatusId[] {
  if (!Number.isInteger(count) || count <= 0) throw new Error('Cleanse count must be positive.');
  const removable: StatusId[] = ['burn', 'poison', 'freeze', 'stun', 'weak', 'vulnerable', 'silence'];
  const removed: StatusId[] = [];
  for (const status of removable) {
    if (removed.length >= count) break;
    if (combatant.statuses[status]) {
      delete combatant.statuses[status];
      removed.push(status);
    }
  }
  return removed;
}
