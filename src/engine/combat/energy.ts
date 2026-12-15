import type { TurnEnergy } from '../../types/combat.ts';

export const BASE_ENERGY = 3;
export const BONUS_ENERGY_CAP = 4;
export const MAX_SPENDABLE_ENERGY = BASE_ENERGY + BONUS_ENERGY_CAP;

export function createTurnEnergy(): TurnEnergy {
  return { energy: BASE_ENERGY, bonusGranted: 0 };
}

export function grantEnergy(turn: TurnEnergy, requested: number): { turn: TurnEnergy; granted: number } {
  if (!Number.isInteger(requested) || requested < 0) {
    throw new Error('Energy request must be a non-negative integer.');
  }
  if (
    !Number.isInteger(turn.energy) || turn.energy < 0 ||
    !Number.isInteger(turn.bonusGranted) ||
    turn.bonusGranted < 0 || turn.bonusGranted > BONUS_ENERGY_CAP ||
    turn.energy > BASE_ENERGY + turn.bonusGranted
  ) {
    throw new Error('Invalid turn Energy state.');
  }

  const granted = Math.min(requested, BONUS_ENERGY_CAP - turn.bonusGranted);
  return {
    turn: { energy: turn.energy + granted, bonusGranted: turn.bonusGranted + granted },
    granted,
  };
}
