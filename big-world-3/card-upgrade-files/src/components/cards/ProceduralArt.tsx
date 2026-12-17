import { useId, type ReactElement } from 'react';
import type { CardType, ElementType, RarityType } from '../../types/card.ts';

const PALETTE: Record<ElementType, { sky: [string, string, string]; far: string; mid: string; near: string; accent: string }> = {
  fire: { sky: ['#1a0509', '#8f1f17', '#ffc766'], far: '#5a1410', mid: '#3a0c0c', near: '#1a0505', accent: '#ff7a1a' },
  water: { sky: ['#030d24', '#0b4f82', '#a8f0ff'], far: '#0a3f6b', mid: '#07294a', near: '#031528', accent: '#5fd8ff' },
  nature: { sky: ['#04170f', '#1b6b45', '#d3ff8a'], far: '#14523a', mid: '#0c3a29', near: '#06211a', accent: '#8bff6a' },
  lightning: { sky: ['#0e0626', '#4a2a9c', '#e8d4ff'], far: '#2f1a6b', mid: '#1c0f45', near: '#0c0626', accent: '#ffe94d' },
  earth: { sky: ['#160d07', '#7a4a22', '#ffd79a'], far: '#5a3718', mid: '#3a2410', near: '#1c1008', accent: '#ffb347' },
  light: { sky: ['#2c2008', '#c4912a', '#fffdf0'], far: '#a47a2a', mid: '#7a5a1c', near: '#4a3510', accent: '#fff3a6' },
  dark: { sky: ['#06020c', '#38104d', '#f08cff'], far: '#220a33', mid: '#140622', near: '#08030f', accent: '#d65cff' },
};

const SIGIL: Record<CardType, string> = {
  attack: 'M100 30 L111 46 V108 H130 V119 H106 V148 H94 V119 H70 V108 H89 V46Z',
  skill: 'M100 34 L142 50 V92 Q138 128 100 148 Q62 128 58 92 V50Z',
  power: 'M100 28 L113 76 L158 90 L113 104 L100 152 L87 104 L42 90 L87 76Z',
  spell: 'M100 34 a52 52 0 1 0 .1 0Z M100 50 L138 118 H62Z',
};

const RARITY_RANK: Record<string, number> = { common: 0, rare: 1, epic: 2, legendary: 3, mythic: 4 };

function seeded(text: string): () => number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x6d2b79f5;
    return ((h >>> 0) % 1000) / 1000;
  };
}

/** A ridge line across the card; jagged for fire/earth/dark, rolling for water/nature/light. */
function ridge(rand: () => number, base: number, amp: number, element: ElementType): string {
  const jagged = element === 'fire' || element === 'earth' || element === 'dark' || element === 'lightning';
  let d = `M0 180 L0 ${base}`;
  for (let x = 0; x <= 200; x += jagged ? 14 : 25) {
    const y = base - rand() * amp;
    d += jagged ? ` L${x} ${y.toFixed(1)}` : ` Q${x - 12} ${(y - amp * .3).toFixed(1)} ${x} ${y.toFixed(1)}`;
  }
  return `${d} L200 180Z`;
}

function details(element: ElementType, rand: () => number, accent: string): ReactElement[] {
  const out: ReactElement[] = [];
  for (let i = 0; i < 7; i += 1) {
    const x = 10 + rand() * 180;
    const h = 14 + rand() * 30;
    const key = `${element}-${i}`;
    if (element === 'nature') out.push(<path key={key} d={`M${x} 165 L${x - 7} 165 L${x} ${165 - h} L${x + 7} 165Z`} fill="#06211a" />);
    if (element === 'fire') out.push(<path key={key} className="art-flame" d={`M${x} 172 Q${x - 9} ${172 - h * .6} ${x} ${172 - h} Q${x + 2} ${172 - h * .5} ${x + 9} 172Z`} fill={accent} opacity=".75" />);
    if (element === 'water') out.push(<path key={key} className="art-wave" d={`M${x - 24} ${150 + i * 4} q12 -7 24 0 t24 0`} stroke={accent} strokeWidth="1.2" fill="none" opacity=".6" />);
    if (element === 'lightning') out.push(<path key={key} d={`M${x} 0 L${x - 6} ${h} L${x + 1} ${h} L${x - 5} ${h * 2}`} stroke={accent} strokeWidth="1.4" fill="none" opacity=".8" />);
    if (element === 'earth') out.push(<path key={key} d={`M${x - 10} 172 L${x} ${172 - h} L${x + 10} 172Z`} fill="#1c1008" opacity=".8" />);
    if (element === 'light') out.push(<path key={key} d={`M100 40 L${x - 30} 180 L${x + 10} 180Z`} fill={accent} opacity=".12" />);
    if (element === 'dark') out.push(<path key={key} d={`M${x - 4} 180 L${x} ${180 - h * 1.5} L${x + 4} 180Z`} fill="#08030f" />);
  }
  return out;
}

export function ProceduralArt({ seed, label, element, cardType, rarity = 'common' }: {
  seed: string; label: string; element: ElementType; cardType: CardType; rarity?: RarityType;
}): ReactElement {
  const id = useId();
  const rand = seeded(seed);
  const p = PALETTE[element];
  const rank = RARITY_RANK[rarity] ?? 0;
  const orbX = 40 + rand() * 120;
  const sparks = Array.from({ length: 10 + rank * 5 }, () => ({ x: rand() * 200, y: rand() * 170, r: .5 + rand() * 1.6, d: rand() * 4 }));

  return (
    <svg className="card-art-img" viewBox="0 0 200 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${label} art`}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.sky[0]} /><stop offset=".55" stopColor={p.sky[1]} /><stop offset="1" stopColor={p.sky[2]} />
        </linearGradient>
        <radialGradient id={`${id}o`}><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor={p.sky[2]} /><stop offset="1" stopColor={p.sky[2]} stopOpacity="0" /></radialGradient>
        <filter id={`${id}g`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.5" /></filter>
        <linearGradient id={`${id}v`} x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".55" /></linearGradient>
      </defs>
      <rect width="200" height="180" fill={`url(#${id}s)`} />
      <circle cx={orbX} cy={55 + rand() * 20} r={element === 'dark' ? 24 : 32} fill={`url(#${id}o)`} />
      {element === 'dark' && <circle cx={orbX + 6} cy={60} r="21" fill={p.sky[0]} />}
      {sparks.slice(0, 5).map((s, i) => <ellipse key={`c${i}`} cx={s.x} cy={s.y * .5} rx={20 + s.r * 10} ry="5" fill="#fff" opacity=".08" />)}
      <path className="art-layer art-layer--far" d={ridge(rand, 118, 38, element)} fill={p.far} />
      <path className="art-layer art-layer--mid" d={ridge(rand, 140, 34, element)} fill={p.mid} />
      {details(element, rand, p.accent)}
      <path d={ridge(rand, 160, 22, element)} fill={p.near} />
      {rank >= 2 && (
        <g className="art-ring" style={{ transformOrigin: '100px 88px' }} fill="none" stroke={p.accent} opacity=".55">
          <circle cx="100" cy="88" r="64" strokeWidth="1" strokeDasharray="3 6" />
          <circle cx="100" cy="88" r="74" strokeWidth=".6" />
        </g>
      )}
      {rank >= 4 && [0, 45, 90, 135].map((a) => <rect key={a} x="99" y="-20" width="2" height="216" fill={p.accent} opacity=".18" transform={`rotate(${a} 100 88)`} />)}
      <g transform="translate(100 88) scale(.78) translate(-100 -88)">
        <path d={SIGIL[cardType]} fill={p.accent} opacity=".8" filter={`url(#${id}g)`} />
        <path d={SIGIL[cardType]} fill={p.near} fillOpacity=".72" fillRule="evenodd" stroke={p.accent} strokeWidth="3" />
      </g>
      {sparks.map((s, i) => <circle key={i} className="art-spark" cx={s.x} cy={s.y} r={s.r} fill={p.sky[2]} style={{ animationDelay: `-${s.d}s` }} />)}
      <rect width="200" height="180" fill={`url(#${id}v)`} />
    </svg>
  );
}
