import { cardDefinitionsV1 } from '../data/cardCatalogue.ts';
import { createBattle } from '../engine/combat/battleEngine.ts';
import type { CardDefinitionV1, EnemyDefinitionV1 } from '../types/cardEffects.ts';
import type { BattleState } from '../types/combat.ts';
import { ACT_I_BOSS, ACT_I_ELITE_ENEMIES, ACT_I_NORMAL_ENEMIES } from './enemies.ts';
import { createRng } from './random.ts';
import { completeNode } from './run.ts';
import type { MapNode, NodeType, RunState } from './types.ts';

const COMBAT_TYPES: ReadonlySet<NodeType> = new Set(['combat', 'elite', 'boss']);

export function isCombatNode(node: MapNode): boolean {
  return COMBAT_TYPES.has(node.type);
}

/** Stable 32-bit mix of the run seed and a node id (FNV-1a), so every node has its own deterministic stream. */
function nodeSeed(seed: number, nodeId: string): number {
  let hash = (2166136261 ^ seed) >>> 0;
  for (const char of nodeId) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash;
}

function pendingCombatNode(run: RunState): MapNode {
  if (run.status !== 'active' || run.pending === null) throw new Error('There is no pending node to fight.');
  const node = run.map.nodes[run.pending];
  if (!isCombatNode(node)) throw new Error(`Node ${node.id} is a ${node.type} node, not a combat node.`);
  return node;
}

/** The enemy for the pending combat node. Pure: same run seed and node always give the same enemy. */
export function encounterFor(run: RunState): EnemyDefinitionV1 {
  const node = pendingCombatNode(run);
  if (node.type === 'boss') return ACT_I_BOSS;
  const pool = node.type === 'elite' ? ACT_I_ELITE_ENEMIES : ACT_I_NORMAL_ENEMIES;
  return pool[Math.floor(createRng(nodeSeed(run.seed, node.id))() * pool.length)];
}

export interface NodeBattle {
  battle: BattleState;
  enemy: EnemyDefinitionV1;
}

/** Starts the engine battle for the pending node with the run deck and the run's current HP. */
export function startNodeBattle(run: RunState, cards: readonly CardDefinitionV1[] = cardDefinitionsV1): NodeBattle {
  const node = pendingCombatNode(run);
  const enemy = encounterFor(run);
  const battle = createBattle({
    playerMaxHp: run.maxHp, enemy, cards, deck: run.runDeck, randomSeed: nodeSeed(run.seed, `${node.id}:battle`) | 0,
  });
  battle.player.hp = run.hp;
  return { battle, enemy };
}

/** Applies a finished battle to the run: victory carries HP forward, defeat ends the run. */
export function finishNodeBattle(run: RunState, battle: BattleState): RunState {
  pendingCombatNode(run);
  if (battle.result === undefined) throw new Error('The battle is not finished.');
  if (battle.enemyId !== encounterFor(run).id) throw new Error('This battle belongs to a different encounter.');
  return completeNode(run, { playerHp: battle.result === 'victory' ? battle.player.hp : 0 });
}
