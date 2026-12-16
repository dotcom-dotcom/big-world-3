import { useState, type ReactElement } from 'react';
import { CardArtwork } from '../components/cards/CardArtwork.tsx';
import { loadShopSave, saveShopSave, summonCard, type ShopSave, type PullResult } from '../engine/shopStorage.ts';
import { RARITY_LABELS } from '../engine/cardRules.ts';

interface Props { onBack: () => void; onResults: (cards: string[]) => void; }
type Banner = 'standard' | 'premium';
const rarityOrder = ['common','rare','epic','legendary','mythic'] as const;
const rarityColor: Record<string,string> = { common:'#a8b3c7', rare:'#55c8ff', epic:'#c084fc', legendary:'#f6bd4b', mythic:'#ff6b9a' };

export function RecruitmentScreen({ onBack, onResults }: Props): ReactElement {
  const [save,setSave] = useState<ShopSave>(()=>loadShopSave());
  const [banner,setBanner] = useState<Banner>('standard');
  const [pulling,setPulling] = useState(false);
  const [results,setResults] = useState<PullResult[]>([]);
  const [revealed,setRevealed] = useState(false);
  const [skip,setSkip] = useState(false);
  const family = banner === 'standard' ? 'standard' : 'mythic';
  const pity = save.pityCounters[family];
  const doPull = (count: 1|10, currency: 'ticket'|'crystal') => {
    if(pulling) return;
    const cost = count * (currency === 'ticket' ? 1 : 160);
    if(currency === 'ticket' ? save.recruitmentTickets < cost : save.summoningCrystals < cost) return;
    setPulling(true); setRevealed(false); setSkip(false); setResults([]);
    const next: ShopSave = {...save,
      recruitmentTickets: save.recruitmentTickets - (currency === 'ticket' ? cost : 0),
      summoningCrystals: save.summoningCrystals - (currency === 'crystal' ? cost : 0),
    };
    const cards: PullResult[] = [];
    for(let i=0;i<count;i++){ const pulled=summonCard(family,next); Object.assign(next,pulled.save); cards.push(pulled); }
    saveShopSave(next); setSave(next); setResults(cards);
    window.setTimeout(()=>{setRevealed(true);setPulling(false);},skip?0:(count===1?1750:2400));
  };
  const grantTestResources = () => {
    if (!import.meta.env.DEV) return;
    const next: ShopSave = {
      ...save,
      recruitmentTickets: save.recruitmentTickets + 20,
      summoningCrystals: save.summoningCrystals + 5000,
      cardShards: save.cardShards + 1000,
    };
    saveShopSave(next);
    setSave(next);
  };
  const finish = () => { setRevealed(false); onResults(results.map(r=>r.card.id)); };
  return <main className="recruitment-screen">
    <div className="recruitment-screen__ambient" aria-hidden="true"/>
    <header className="recruitment-screen__header"><button className="fantasy-btn fantasy-btn--ghost" onClick={onBack}>← Back</button><div><span>THE ETERNAL SUMMONING</span><h1>RECRUITMENT</h1><p>Call forth champions from the seven realms.</p></div><div className="recruitment-balances"><b>🎟 {save.recruitmentTickets}</b><b>💎 {save.summoningCrystals}</b><b>🔷 {save.cardShards} Shards</b></div></header>
    <div className="recruitment-banner-tabs"><button className={banner==='standard'?'active':''} onClick={()=>setBanner('standard')}>STANDARD</button><button className={banner==='premium'?'active':''} onClick={()=>setBanner('premium')}>MYTHIC PORTAL <small>PREMIUM</small></button></div>
    <section className={`recruitment-stage recruitment-stage--${banner} ${pulling?'is-pulling':''}`}>
      <div className="recruitment-orbit orbit-one"/><div className="recruitment-orbit orbit-two"/><div className="recruitment-sigil">✦</div><div className="recruitment-stage-copy"><small>{banner==='standard'?'THE TIMELESS ARCHIVE':'THE VEIL BETWEEN WORLDS'}</small><h2>{banner==='standard'?'Echoes of Eternity':'Mythic Ascension'}</h2><p>{banner==='standard'?'Every legend begins with a single spark.':'A rare call. A destiny rewritten.'}</p></div>
      <div className="recruitment-rates">{rarityOrder.map(r=><span key={r} style={{color:rarityColor[r]}}>{r} <b>{({common:'55%',rare:'28%',epic:'12%',legendary:'4%',mythic:'1%'})[r]}</b></span>)}</div>
    </section>
    <section className="recruitment-controls"><div className="recruitment-pity"><span>✧ PITY TRACKER</span><b>Rare {pity.rare}/10</b><b>Epic {pity.epic}/30</b><b>Legendary {pity.legendary}/60</b><b>Mythic {pity.mythic}/90</b><small>Pity is saved locally and carries across pulls in this banner family.</small></div><div className="recruitment-pull-buttons">{import.meta.env.DEV&&<button className="fantasy-btn fantasy-btn--ghost" type="button" onClick={grantTestResources}>DEV: +20 TICKETS · +5,000 CRYSTALS · +1,000 SHARDS</button>}<button disabled={pulling||(save.recruitmentTickets<1&&save.summoningCrystals<160)} onClick={()=>doPull(1,save.recruitmentTickets>=1?'ticket':'crystal')}><strong>SUMMON ×1</strong><small>1 Ticket or 160 💎</small></button><button disabled={pulling||(save.recruitmentTickets<10&&save.summoningCrystals<1600)} onClick={()=>doPull(10,save.recruitmentTickets>=10?'ticket':'crystal')}><strong>SUMMON ×10</strong><small>10 Tickets or 1,600 💎</small></button></div></section>
    {results.length>0&&<section className={`recruitment-results ${revealed?'is-visible':''}`} aria-live="polite"><div className="recruitment-results__head"><div><small>THE PORTAL HAS SPOKEN</small><h2>{revealed?'Your recruited cards':'Summoning...'}</h2></div>{!revealed&&<button className="fantasy-btn fantasy-btn--ghost" onClick={()=>{setSkip(true);setRevealed(true);setPulling(false)}}>SKIP</button>}</div><div className={`recruitment-result-grid ${results.length===1?'one-result':''}`}>{results.map((result,i)=>{const card=result.card;return <article key={result.card.id+'-'+i} className={`recruitment-result-card ${revealed?'flipped':''}`} style={{'--rarity-glow':rarityColor[card.rarity],animationDelay:`${i*130}ms`} as React.CSSProperties}><div className="recruitment-card-inner"><div className="recruitment-card-back"><span>✧</span><small>ETERNAL REALMS</small></div><div className="recruitment-card-front"><div className="recruitment-card-art"><CardArtwork cardId={card.id} cardName={card.name}/></div><b>{card.name}</b><small>{RARITY_LABELS[card.rarity]} · {card.element}</small>{result.convertedToShards>0&&<small className="recruitment-duplicate">DUPLICATE · +{result.convertedToShards} SHARDS</small>}</div></div></article>})}}</div>{revealed&&<button className="fantasy-btn fantasy-btn--primary" onClick={finish}>CLAIM REWARDS</button>}</section>}
    <footer className="recruitment-footnote">Prototype note: pity, history and duplicate shards persist in this browser. Production still needs server-authoritative transactions.</footer>
  </main>;
}
