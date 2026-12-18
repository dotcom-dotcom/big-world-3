import type { CardDefinitionV1 } from '../types/cardEffects.ts';
import { validateBattleDeck } from '../engine/combat/validateCombatData.ts';
import { ACT_I_PROVISIONAL, DEFAULT_RUN_MAX_HP, REST_HEAL, type ActConfig } from './config.ts';
import { generateMap } from './mapGenerator.ts';
import type { RunState } from './types.ts';

export interface StartRunInput {
  seed: number;
  /** Card ids chosen for this run. Copied; the caller's array is never retained. */
  deck: readonly string[];
  /** Permanent collection quantities. Read-only: starting or playing a run never changes them. */
  owned: Readonly<Record<string, number>>;
  cards: readonly CardDefinitionV1[];
  maxHp?: number;
  config?: ActConfig;
}

export function startRun(input: StartRunInput): RunState {
  const deckCheck = validateBattleDeck(input.deck, input.cards);
  if (!deckCheck.valid) {
    throw new Error(`Invalid run deck: ${deckCheck.issues.map((issue) => issue.message).join(' ')}`);
  }
  const wanted = new Map<string, number>();
  for (const id of input.deck) wanted.set(id, (wanted.get(id) ?? 0) + 1);
  for (const [id, copies] of wanted) {
    if (copies > (input.owned[id] ?? 0)) throw new Error(`Run deck uses ${copies} copies of ${id} but only ${input.owned[id] ?? 0} are owned.`);
  }
  const maxHp = input.maxHp ?? DEFAULT_RUN_MAX_HP;
  if (!Number.isInteger(maxHp) || maxHp < 1) throw new Error('Run max HP must be a positive integer.');
  const map = generateMap(input.seed, input.config ?? ACT_I_PROVISIONAL);
  return {
    seed: input.seed, actId: map.actId, map, position: null, pending: null, visited: [],
    runDeck: [...input.deck], hp: maxHp, maxHp, status: 'active',
  };
}

/** Nodes the player may enter next. Empty while a node is pending or after the run has ended. */
export function availableNodeIds(run: RunState): string[] {
  if (run.status !== 'active' || run.pending !== null) return [];
  return run.position === null ? [...run.map.startNodeIds] : [...run.map.nodes[run.position].next];
}

export function enterNode(run: RunState, nodeId: string): RunState {
  if (!availableNodeIds(run).includes(nodeId)) throw new Error(`Node ${nodeId} cannot be entered now.`);
  return { ...run, runDeck: [...run.runDeck], visited: [...run.visited], pending: nodeId };
}

export interface NodeOutcome {
  /** Player HP when the node ended; 0 ends the run in defeat. */
  playerHp: number;
}

export function completeNode(run: RunState, outcome: NodeOutcome): RunState {
  if (run.status !== 'active' || run.pending === null) throw new Error('There is no pending node to complete.');
  if (!Number.isInteger(outcome.playerHp) || outcome.playerHp < 0 || outcome.playerHp > run.maxHp) {
    throw new Error('Player HP must be an integer between 0 and max HP.');
  }
  const node = run.map.nodes[run.pending];
  const next: RunState = {
    ...run, runDeck: [...run.runDeck], visited: [...run.visited, node.id], position: node.id, pending: null, hp: outcome.playerHp,
  };
  if (outcome.playerHp === 0) next.status = 'defeat';
  else if (node.type === 'boss') next.status = 'victory';
  return next;
}

/**
 * Resolves the pending non-combat node. Rest heals REST_HEAL (never above max HP).
 * Shop, event and treasure have no rules yet (AD-CP3), so they are passed through unchanged.
 */
export function resolveNonCombatNode(run: RunState): RunState {
  if (run.status !== 'active' || run.pending === null) throw new Error('There is no pending node to resolve.');
  const node = run.map.nodes[run.pending];
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    throw new Error(`Node ${node.id} is a combat node; fight it instead.`);
  }
  const hp = node.type === 'rest' ? Math.min(run.maxHp, run.hp + REST_HEAL) : run.hp;
  return completeNode(run, { playerHp: hp });
}
