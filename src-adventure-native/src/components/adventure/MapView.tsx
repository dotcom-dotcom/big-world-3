import type { ReactElement } from 'react';
import type { AdventureMap } from '../../adventure/types.ts';
import { NODE_ICON, NODE_LABEL } from './nodeInfo.ts';

interface MapViewProps {
  map: AdventureMap;
  available: readonly string[];
  visited: readonly string[];
  onChoose: (nodeId: string) => void;
}

const xOf = (map: AdventureMap, lane: number): number => ((lane + 0.5) / map.lanes) * 100;
const yOf = (map: AdventureMap, floor: number): number => ((map.floors - floor + 0.5) / (map.floors + 1)) * 100;

export function MapView({ map, available, visited, onChoose }: MapViewProps): ReactElement {
  const nodes = Object.values(map.nodes);
  return (
    <div className="adv-map" style={{ height: `${(map.floors + 1) * 64}px` }}>
      <svg className="adv-map__lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {nodes.flatMap((node) => node.next.map((id) => {
          const target = map.nodes[id];
          const walked = visited.includes(node.id) && visited.includes(id);
          return (
            <line key={`${node.id}-${id}`} x1={xOf(map, node.lane)} y1={yOf(map, node.floor)} x2={xOf(map, target.lane)} y2={yOf(map, target.floor)}
              className={walked ? 'adv-map__line adv-map__line--walked' : 'adv-map__line'} vectorEffect="non-scaling-stroke" />
          );
        }))}
      </svg>
      {nodes.map((node) => {
        const isAvailable = available.includes(node.id);
        const isVisited = visited.includes(node.id);
        const state = isAvailable ? 'available' : isVisited ? 'visited' : 'locked';
        return (
          <button key={node.id} type="button" disabled={!isAvailable}
            className={`adv-node adv-node--${node.type} adv-node--${state}`}
            style={{ left: `${xOf(map, node.lane)}%`, top: `${yOf(map, node.floor)}%` }}
            title={`${NODE_LABEL[node.type]} (floor ${node.floor + 1})`} aria-label={`${NODE_LABEL[node.type]}, floor ${node.floor + 1}, ${state}`}
            onClick={() => onChoose(node.id)}>
            <span aria-hidden="true">{NODE_ICON[node.type]}</span>
          </button>
        );
      })}
    </div>
  );
}
