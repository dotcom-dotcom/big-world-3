import type { EnemyDefinitionV1 } from '../types/cardEffects.ts';

/** Test-only deterministic enemies. These values are not production balance. */
export const qaEnemyFixtures: EnemyDefinitionV1[] = [
  {
    id: 'qa-training-dummy',
    name: 'Training Dummy',
    maxHp: 40,
    intents: [
      { id: 'tap-1', label: 'Tap — 4', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 4, damageType: 'attack', hits: 1, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
      { id: 'tap-2', label: 'Tap — 4', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 4, damageType: 'attack', hits: 1, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
      { id: 'heavy-tap', label: 'Heavy Tap — 7', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 7, damageType: 'attack', hits: 1, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
    ],
  },
  {
    id: 'qa-aggressor',
    name: 'Aggressor',
    maxHp: 55,
    intents: [
      { id: 'quick-combo', label: 'Quick Combo — 3 × 3', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 3, damageType: 'attack', hits: 3, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
      { id: 'windup', label: 'Wind Up — brace', kind: 'other', effects: [{ kind: 'gain_block', target: 'self', amount: 1 }] },
      { id: 'crushing-blow', label: 'Crushing Blow — 11', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 11, damageType: 'attack', hits: 1, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
    ],
  },
  {
    id: 'qa-controller',
    name: 'Controller',
    maxHp: 48,
    intents: [
      { id: 'frost-mark', label: 'Frost Mark — Freeze', kind: 'other', effects: [{ kind: 'apply_status', target: 'single_enemy', status: 'freeze', stacks: 1 }] },
      { id: 'dazing-pulse', label: 'Dazing Pulse — Stun', kind: 'other', effects: [{ kind: 'apply_status', target: 'single_enemy', status: 'stun', stacks: 1 }] },
      { id: 'dragging-mist', label: 'Dragging Mist — Weak', kind: 'other', effects: [{ kind: 'apply_status', target: 'single_enemy', status: 'weak', stacks: 1, durationTurns: 1 }] },
      { id: 'staff-strike', label: 'Staff Strike — 5', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 5, damageType: 'attack', hits: 1, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
    ],
  },
  {
    id: 'qa-bulwark',
    name: 'Bulwark',
    maxHp: 70,
    intents: [
      { id: 'brace', label: 'Brace — 9 Block', kind: 'other', effects: [{ kind: 'gain_block', target: 'self', amount: 9 }] },
      { id: 'shielding-stance', label: 'Shielding Stance — Shield', kind: 'other', effects: [{ kind: 'apply_status', target: 'self', status: 'shield', stacks: 1 }] },
      { id: 'measured-strike', label: 'Measured Strike — 6', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 6, damageType: 'attack', hits: 1, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
      { id: 'brace-again', label: 'Brace — 9 Block', kind: 'other', effects: [{ kind: 'gain_block', target: 'self', amount: 9 }] },
    ],
  },
  {
    id: 'qa-multi-hit-boss',
    name: 'Multi-hit Test Boss',
    maxHp: 100,
    intents: [
      { id: 'rending-sequence', label: 'Rending Sequence — 4 × 4', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 4, damageType: 'attack', hits: 4, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
      { id: 'hexing-roar', label: 'Hexing Roar — Weak + Vulnerable', kind: 'other', effects: [{ kind: 'apply_status', target: 'single_enemy', status: 'weak', stacks: 1, durationTurns: 1 }, { kind: 'apply_status', target: 'single_enemy', status: 'vulnerable', stacks: 1, durationTurns: 1 }] },
      { id: 'iron-hide', label: 'Iron Hide — Shield + Block', kind: 'other', effects: [{ kind: 'apply_status', target: 'self', status: 'shield', stacks: 1 }, { kind: 'gain_block', target: 'self', amount: 8 }] },
      { id: 'execution-swing', label: 'Execution Swing — 13', kind: 'attack', effects: [{ kind: 'damage', target: 'single_enemy', amount: 13, damageType: 'attack', hits: 1, scalesWithStrength: true, affectedByWeak: true, affectedByVulnerable: true }] },
    ],
  },
];
