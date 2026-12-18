export type NodeType = 'combat' | 'elite' | 'rest' | 'shop' | 'event' | 'treasure' | 'boss';

export interface MapNode {
  id: string;
  /** 0-based floor; the boss sits on floor `config.floors`. */
  floor: number;
  lane: number;
  type: NodeType;
  /** Ids of the nodes reachable from this one (always on the next floor). */
  next: string[];
}

export interface AdventureMap {
  seed: number;
  actId: string;
  floors: number;
  lanes: number;
  nodes: Record<string, MapNode>;
  startNodeIds: string[];
  bossNodeId: string;
}

export type RunStatus = 'active' | 'victory' | 'defeat';

/**
 * Temporary state of one Adventure run. It never references or mutates permanent collection ownership:
 * `runDeck` is a private copy of card ids chosen at the start.
 */
export interface RunState {
  seed: number;
  actId: string;
  map: AdventureMap;
  /** Last completed node, or null before the first node. */
  position: string | null;
  /** Node that has been entered but not yet completed. */
  pending: string | null;
  visited: string[];
  runDeck: string[];
  hp: number;
  maxHp: number;
  status: RunStatus;
}
