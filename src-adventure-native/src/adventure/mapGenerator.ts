import { ACT_I_PROVISIONAL, type ActConfig, type RolledNodeType } from './config.ts';
import { createRng, pickIndex, shuffled } from './random.ts';
import type { AdventureMap, MapNode, NodeType } from './types.ts';

const SPECIAL = new Set<NodeType>(['elite', 'rest', 'shop']);
const ROLL_ORDER: RolledNodeType[] = ['combat', 'event', 'elite', 'shop', 'rest'];
const MAX_ATTEMPTS = 200;

const nodeId = (floor: number, lane: number): string => `n-${floor}-${lane}`;

/** Deterministic: the same seed and config always produce the same map. */
export function generateMap(seed: number, config: ActConfig = ACT_I_PROVISIONAL): AdventureMap {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const rng = createRng((Math.imul(seed, 2654435761) + attempt) >>> 0);
    const map = tryBuild(seed, config, rng);
    if (map && validateMap(map, config).length === 0) return map;
  }
  throw new Error(`Could not generate a valid ${config.id} map for seed ${seed}.`);
}

function tryBuild(seed: number, config: ActConfig, rng: () => number): AdventureMap | null {
  const lastFloor = config.floors - 1;
  const bossLane = Math.floor((config.lanes - 1) / 2);
  const bossId = nodeId(config.floors, bossLane);
  const startLanes = shuffled(Array.from({ length: config.lanes }, (_, lane) => lane), rng).slice(0, config.paths);

  const edges: Array<{ floor: number; from: number; to: number }> = [];
  const used = new Set<string>(startLanes.map((lane) => nodeId(0, lane)));
  for (const startLane of startLanes) {
    let lane = startLane;
    for (let floor = 0; floor < lastFloor; floor += 1) {
      const options = [lane - 1, lane, lane + 1].filter((candidate) => candidate >= 0 && candidate < config.lanes
        && !edges.some((edge) => edge.floor === floor && edge.from !== lane
          && ((lane < edge.from && candidate > edge.to) || (lane > edge.from && candidate < edge.to))));
      if (options.length === 0) return null;
      const to = options[pickIndex(rng, options.length)];
      if (!edges.some((edge) => edge.floor === floor && edge.from === lane && edge.to === to)) {
        edges.push({ floor, from: lane, to });
      }
      used.add(nodeId(floor + 1, to));
      lane = to;
    }
  }

  const nodes: Record<string, MapNode> = {};
  for (let floor = 0; floor < config.floors; floor += 1) {
    for (let lane = 0; lane < config.lanes; lane += 1) {
      if (!used.has(nodeId(floor, lane))) continue;
      const next = floor === lastFloor
        ? [bossId]
        : edges.filter((edge) => edge.floor === floor && edge.from === lane).map((edge) => nodeId(floor + 1, edge.to));
      nodes[nodeId(floor, lane)] = { id: nodeId(floor, lane), floor, lane, type: 'combat', next: next.sort() };
    }
  }
  nodes[bossId] = { id: bossId, floor: config.floors, lane: bossLane, type: 'boss', next: [] };

  const parentsOf = (id: string): MapNode[] => Object.values(nodes).filter((node) => node.next.includes(id));
  for (const node of Object.values(nodes).sort((a, b) => a.floor - b.floor || a.lane - b.lane)) {
    if (node.type === 'boss') continue;
    node.type = chooseType(node, config, parentsOf(node.id), rng);
  }
  if (!satisfyRequirements(nodes, config, rng)) return null;

  return {
    seed, actId: config.id, floors: config.floors, lanes: config.lanes, nodes,
    startNodeIds: Object.values(nodes).filter((node) => node.floor === 0).map((node) => node.id).sort(),
    bossNodeId: bossId,
  };
}

function chooseType(node: MapNode, config: ActConfig, parents: MapNode[], rng: () => number): NodeType {
  if (node.floor === 0) return 'combat';
  if (node.floor === config.floors - 1) return 'rest';
  if (node.floor === config.treasureFloor) return 'treasure';
  const eligible = ROLL_ORDER.filter((type) => node.floor >= (config.minFloor[type] ?? 0)
    && !(SPECIAL.has(type) && parents.some((parent) => parent.type === type))
    && !(type === 'rest' && node.floor === config.floors - 2));
  const total = eligible.reduce((sum, type) => sum + config.weights[type], 0);
  let roll = rng() * total;
  for (const type of eligible) {
    roll -= config.weights[type];
    if (roll < 0) return type;
  }
  return 'combat';
}

function conflicts(nodes: Record<string, MapNode>, node: MapNode, type: NodeType): boolean {
  if (!SPECIAL.has(type)) return false;
  const neighbours = [
    ...node.next.map((id) => nodes[id]),
    ...Object.values(nodes).filter((other) => other.next.includes(node.id)),
  ];
  return neighbours.some((other) => other.type === type);
}

function satisfyRequirements(nodes: Record<string, MapNode>, config: ActConfig, rng: () => number): boolean {
  const count = (type: NodeType): number => Object.values(nodes).filter((node) => node.type === type).length;
  for (const [type, needed] of Object.entries(config.required) as Array<[NodeType, number]>) {
    while (count(type) < needed) {
      const candidates = Object.values(nodes).filter((node) => (node.type === 'combat' || node.type === 'event')
        && node.floor >= (config.minFloor[type] ?? 0) && node.floor > 0 && node.floor < config.floors - 1
        && node.floor !== config.treasureFloor && !(type === 'rest' && node.floor === config.floors - 2)
        && !conflicts(nodes, node, type));
      if (candidates.length === 0) return false;
      candidates[pickIndex(rng, candidates.length)].type = type;
    }
  }
  return true;
}

/** Returns human-readable problems; an empty array means the map satisfies every structural rule. */
export function validateMap(map: AdventureMap, config: ActConfig = ACT_I_PROVISIONAL): string[] {
  const issues: string[] = [];
  const nodes = Object.values(map.nodes);
  const boss = map.nodes[map.bossNodeId];
  if (!boss || boss.type !== 'boss' || boss.floor !== config.floors) issues.push('Boss must be on the final floor.');
  if (nodes.filter((node) => node.type === 'boss').length !== 1) issues.push('Exactly one boss node is required.');
  for (const node of nodes) {
    if (node.floor < config.floors) {
      if (node.next.length === 0) issues.push(`${node.id} has no exit.`);
      for (const targetId of node.next) {
        const target = map.nodes[targetId];
        if (!target || target.floor !== node.floor + 1 || Math.abs(target.lane - node.lane) > 1) {
          if (!(target && target.type === 'boss' && node.floor === config.floors - 1)) issues.push(`${node.id} has an invalid edge to ${targetId}.`);
        }
      }
    }
    if (node.floor > 0 && !nodes.some((other) => other.next.includes(node.id))) issues.push(`${node.id} is unreachable.`);
    if (node.floor === 0 && node.type !== 'combat') issues.push('Floor 0 must contain only combat nodes.');
    if (node.floor === config.floors - 1 && node.type !== 'rest') issues.push('The last regular floor must be a rest floor.');
    if (node.type !== 'boss' && node.floor < (config.minFloor[node.type] ?? 0)) issues.push(`${node.id} (${node.type}) is below its minimum floor.`);
    if ((node.type === 'treasure') !== (node.floor === config.treasureFloor) && node.type !== 'boss') issues.push(`${node.id}: treasure must appear on the treasure floor only.`);
    if (SPECIAL.has(node.type) && node.next.some((id) => map.nodes[id]?.type === node.type)) issues.push(`${node.id}: consecutive ${node.type}.`);
  }
  for (const [type, needed] of Object.entries(config.required) as Array<[NodeType, number]>) {
    if (nodes.filter((node) => node.type === type).length < needed) issues.push(`Map needs at least ${needed} ${type} node(s).`);
  }
  return issues;
}
