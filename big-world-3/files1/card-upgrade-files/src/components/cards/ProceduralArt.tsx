import { useId, type ReactElement } from 'react';
import type { CardType, ElementType } from '../../types/card.ts';

const SKY: Record<ElementType, [string, string, string]> = {
  fire: ['#2a0a12', '#a3271b', '#ffb347'],
  water: ['#04142e', '#0e5a8a', '#9be8ff'],
  nature: ['#05201a', '#17694a', '#b7f56b'],
  lightning: ['#12082e', '#4c2a9e', '#f0d9ff'],
  earth: ['#1d120b', '#7a4a22', '#f2c57c'],
  light: ['#3a2a10', '#b98a25', '#fffbe0'],
  dark: ['#08030f', '#3b0f52', '#f08cff'],
};

const SIGIL: Record<CardType, string> = {
  attack: 'M100 38 L110 52 V112 H128 V122 H106 V146 H94 V122 H72 V112 H90 V52Z',
  skill: 'M100 45 L140 60 V95 Q136 128 100 145 Q64 128 60 95 V60Z',
  power: 'M100 40 L112 80 L154 92 L112 106 L100 148 L88 106 L46 92 L88 80Z',
  spell: 'M100 45 a48 48 0 1 0 .1 0Z M100 58 L133 118 H67Z',
};

/** Deterministic number generator, so a card always gets the same picture. */
function seeded(text: string): () => number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x6d2b79f5;
    return ((h >>> 0) % 1000) / 1000;
  };
}

function motif(element: ElementType, x: number, s: number): string {
  const y = 180;
  switch (element) {
    case 'fire': return `M${x - 18} ${y} Q${x - 24} ${y - s * .6} ${x + 4} ${y - s} Q${x - 2} ${y - s * .5} ${x + 22} ${y}Z`;
    case 'water': return `M${x - 60} ${y} Q${x - 20} ${y - s * .7} ${x + 20} ${y - s * .25} T${x + 80} ${y}Z`;
    case 'nature': return `M${x} ${y} Q${x - s * .5} ${y - s * .5} ${x} ${y - s} Q${x + s * .5} ${y - s * .5} ${x} ${y}Z`;
    case 'lightning': return `M${x} 0 L${x - 14} ${s} L${x} ${s} L${x - 10} ${s + 55} L${x + 20} ${s - 14} L${x + 5} ${s - 14} L${x + 18} 0Z`;
    case 'earth': return `M${x - 55} ${y} L${x} ${y - s} L${x + 55} ${y}Z`;
    case 'light': return `M100 80 L${x * 2 - 100} 180 L${x * 2 - 80} 180Z`;
    case 'dark': return `M${x - 8} ${y} L${x} ${y - s * 1.2} L${x + 10} ${y}Z`;
  }
}

export function ProceduralArt({ seed, label, element, cardType }: {
  seed: string; label: string; element: ElementType; cardType: CardType;
}): ReactElement {
  const id = useId();
  const rand = seeded(seed);
  const [deep, mid, glow] = SKY[element];
  const shapes = Array.from({ length: 6 }, (_, i) => motif(element, i * 36 + rand() * 30, 45 + rand() * 70));
  const sparks = Array.from({ length: 14 }, () => ({ x: rand() * 200, y: rand() * 170, r: .6 + rand() * 1.8, d: rand() * 4 }));

  return (
    <svg className="card-art-img" viewBox="0 0 200 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${label} emblem art`}>
      <defs>
        <radialGradient id={id} cx={.3 + rand() * .4} cy=".42" r=".75">
          <stop offset="0" stopColor={glow} />
          <stop offset=".3" stopColor={mid} />
          <stop offset="1" stopColor={deep} />
        </radialGradient>
      </defs>
      <rect width="200" height="180" fill={`url(#${id})`} />
      {shapes.map((d, i) => <path key={i} d={d} fill={i % 2 ? deep : glow} opacity={i % 2 ? .7 : .28} />)}
      <path d={SIGIL[cardType]} fill={deep} fillOpacity=".55" fillRule="evenodd" stroke={glow} strokeWidth="2.5" />
      {sparks.map((p, i) => <circle key={i} className="art-spark" cx={p.x} cy={p.y} r={p.r} fill={glow} style={{ animationDelay: `-${p.d}s` }} />)}
    </svg>
  );
}
