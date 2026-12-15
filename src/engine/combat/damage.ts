import type { CombatantState } from '../../types/combat.ts';
import type { DamageType } from '../../types/cardEffects.ts';

export interface DamageInput {
  amount: number;
  damageType: DamageType;
  strength?: number;
  weakStacks?: number;
  vulnerableStacks?: number;
  scalesWithStrength: boolean;
  affectedByWeak: boolean;
  affectedByVulnerable: boolean;
}

export interface DamageResult {
  damage: number;
  hpLost: number;
  blockLost: number;
  shieldConsumed: boolean;
  defeated: boolean;
}

export function resolveDirectHit(target: CombatantState, input: DamageInput): DamageResult {
  if (!Number.isInteger(input.amount) || input.amount < 0) {
    throw new Error('Damage amount must be a non-negative integer.');
  }

  let damage = input.amount;
  if (input.damageType === 'attack' && input.scalesWithStrength) {
    damage += Math.max(0, input.strength ?? 0);
  }
  if (input.damageType === 'attack' && input.affectedByWeak) {
    damage = Math.max(0, Math.floor(damage * (1 - 0.25 * Math.min(2, Math.max(0, input.weakStacks ?? 0)))));
  }
  if (input.damageType === 'attack' && input.affectedByVulnerable) {
    damage = Math.floor(damage * (1 + 0.25 * Math.min(2, Math.max(0, input.vulnerableStacks ?? 0))));
  }

  if (damage === 0) {
    return { damage: 0, hpLost: 0, blockLost: 0, shieldConsumed: false, defeated: target.hp <= 0 };
  }

  if (input.damageType === 'true') {
    const hpLost = Math.min(target.hp, damage);
    target.hp = Math.max(0, target.hp - hpLost);
    return { damage, hpLost, blockLost: 0, shieldConsumed: false, defeated: target.hp === 0 };
  }

  const shield = target.statuses.shield;
  if ((shield?.stacks ?? 0) > 0) {
    const remaining = (shield?.stacks ?? 0) - 1;
    if (remaining === 0) delete target.statuses.shield;
    else target.statuses.shield = { stacks: remaining };
    return { damage, hpLost: 0, blockLost: 0, shieldConsumed: true, defeated: target.hp <= 0 };
  }

  const blockLost = Math.min(target.block, damage);
  target.block -= blockLost;
  const hpLost = Math.min(target.hp, damage - blockLost);
  target.hp = Math.max(0, target.hp - hpLost);
  return { damage, hpLost, blockLost, shieldConsumed: false, defeated: target.hp === 0 };
}
