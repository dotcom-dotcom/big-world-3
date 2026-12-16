import { cardDefinitionsV1, type CardDefinitionV1 } from '../data/cardCatalogue.ts';
import type { RarityType } from '../types/card.ts';

export type ShopCategory = 'recruitment' | 'materials';
export interface ShopItem { id:string; name:string; description:string; category:ShopCategory; price:number; rewardLabel:string; icon:string; dailyLimit:number; }
export type BannerFamily = 'standard' | 'featured' | 'mythic';
export interface PityCounters { rare:number; epic:number; legendary:number; mythic:number; }
export interface SummonRecord { id:string; cardId:string; cardName:string; rarity:RarityType; banner:BannerFamily; timestamp:number; convertedToShards:number; }
export interface ShopSave {
  emberCoins:number; recruitmentTickets:number; summoningCrystals:number; cardShards:number;
  purchasedToday:Record<string,number>; stockDate:string; equipmentItems:string[];
  recruitedCards:Record<string,number>; pityCounters:Record<BannerFamily,PityCounters>;
  summonHistory:SummonRecord[];
}
export const SHOP_ITEMS:readonly ShopItem[]=[
 {id:'recruitment-ticket',name:'Recruitment Ticket',description:'A sealed invitation to perform one Standard Recruitment summon.',category:'recruitment',price:1200,rewardLabel:'+1 Recruitment Ticket',icon:'🎟️',dailyLimit:3},
 {id:'summoning-crystals',name:'Summoning Crystal Cache',description:'A pouch of 80 crystals. Two caches equal one Premium Recruitment pull.',category:'recruitment',price:850,rewardLabel:'+80 Summoning Crystals',icon:'💎',dailyLimit:5},
 {id:'card-shard-cache',name:'Card Shard Cache',description:'Recovered fragments used by the future card-crafting exchange.',category:'materials',price:650,rewardLabel:'+25 Card Shards',icon:'🔷',dailyLimit:4},
 {id:'equipment-chest',name:'Mysterious Equipment Chest',description:'A sealed chest containing one random piece of equipment.',category:'materials',price:1000,rewardLabel:'1 Random Equipment Piece',icon:'🧰',dailyLimit:2},
];
const STORAGE_KEY='eternal_deck_shop_v1';
const STARTING_COINS=3000;
const RARITY_RANK:Record<RarityType,number>={common:0,rare:1,epic:2,legendary:3,mythic:4};
const COPY_CAP:Record<RarityType,number>={common:3,rare:3,epic:2,legendary:1,mythic:1};
const SHARD_VALUE:Record<RarityType,number>={common:5,rare:15,epic:40,legendary:100,mythic:300};
const zeroPity=():PityCounters=>({rare:0,epic:0,legendary:0,mythic:0});
function utcDateKey(){return new Date().toISOString().slice(0,10);}
export function createDefaultShopSave():ShopSave{return{emberCoins:STARTING_COINS,recruitmentTickets:0,summoningCrystals:0,cardShards:0,purchasedToday:{},stockDate:utcDateKey(),equipmentItems:[],recruitedCards:{},pityCounters:{standard:zeroPity(),featured:zeroPity(),mythic:zeroPity()},summonHistory:[]};}
function normalizeSave(value:unknown):ShopSave{
 const fallback=createDefaultShopSave();if(!value||typeof value!=='object')return fallback;const p=value as Partial<ShopSave>;
 const nn=(v:unknown,d=0)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.floor(v)):d;
 const counters=(v:unknown):PityCounters=>{const x=(v&&typeof v==='object'?v:{}) as Partial<PityCounters>;return{rare:nn(x.rare),epic:nn(x.epic),legendary:nn(x.legendary),mythic:nn(x.mythic)};};
 const today=utcDateKey();const counts=p.purchasedToday&&typeof p.purchasedToday==='object'?p.purchasedToday:{};
 const old=p.pityCounters as Partial<Record<BannerFamily,PityCounters>>|undefined;
 return{emberCoins:nn(p.emberCoins,STARTING_COINS),recruitmentTickets:nn(p.recruitmentTickets),summoningCrystals:nn(p.summoningCrystals),cardShards:nn(p.cardShards),purchasedToday:p.stockDate===today?Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,nn(v)])):{},stockDate:today,equipmentItems:Array.isArray(p.equipmentItems)?p.equipmentItems.filter((x):x is string=>typeof x==='string'):[],recruitedCards:p.recruitedCards&&typeof p.recruitedCards==='object'?Object.fromEntries(Object.entries(p.recruitedCards).map(([k,v])=>[k,nn(v)])):{},pityCounters:{standard:counters(old?.standard),featured:counters(old?.featured),mythic:counters(old?.mythic)},summonHistory:Array.isArray(p.summonHistory)?p.summonHistory.slice(0,100).filter(x=>x&&typeof x.cardId==='string'):[]};
}
export function loadShopSave(){try{const raw=window.localStorage.getItem(STORAGE_KEY);return raw?normalizeSave(JSON.parse(raw)):createDefaultShopSave();}catch{return createDefaultShopSave();}}
export function saveShopSave(save:ShopSave){try{window.localStorage.setItem(STORAGE_KEY,JSON.stringify(save));}catch{/* Keep session playable. */}}
export function getRemainingStock(save:ShopSave,item:ShopItem){return Math.max(0,item.dailyLimit-(save.purchasedToday[item.id]??0));}
export function purchaseShopItem(current:ShopSave,item:ShopItem):{save:ShopSave;error?:string}{
 const s=normalizeSave(current);if(s.emberCoins<item.price)return{save:s,error:'Not enough Ember Coins.'};if(getRemainingStock(s,item)<=0)return{save:s,error:'This item is sold out for today.'};
 const n:ShopSave={...s,emberCoins:s.emberCoins-item.price,purchasedToday:{...s.purchasedToday,[item.id]:(s.purchasedToday[item.id]??0)+1}};
 if(item.id==='recruitment-ticket')n.recruitmentTickets++;if(item.id==='summoning-crystals')n.summoningCrystals+=80;if(item.id==='card-shard-cache')n.cardShards+=25;return{save:n};
}
function rollRarity():RarityType{const r=Math.random()*100;if(r<1)return'mythic';if(r<5)return'legendary';if(r<17)return'epic';if(r<45)return'rare';return'common';}
function guaranteedRarity(p:PityCounters):RarityType|undefined{if(p.mythic>=89)return'mythic';if(p.legendary>=59)return'legendary';if(p.epic>=29)return'epic';if(p.rare>=9)return'rare';}
function advancePity(old:PityCounters,rarity:RarityType):PityCounters{
 const n={rare:old.rare+1,epic:old.epic+1,legendary:old.legendary+1,mythic:old.mythic+1};
 if(RARITY_RANK[rarity]>=1)n.rare=0;if(RARITY_RANK[rarity]>=2)n.epic=0;if(RARITY_RANK[rarity]>=3)n.legendary=0;if(RARITY_RANK[rarity]>=4)n.mythic=0;return n;
}
export interface PullResult {save:ShopSave;card:CardDefinitionV1;convertedToShards:number;pity:PityCounters;}
export function summonCard(banner:BannerFamily,current:ShopSave):PullResult{
 const save=normalizeSave(current);const pity=save.pityCounters[banner];const forced=guaranteedRarity(pity);const rarity=forced??rollRarity();
 const pool=cardDefinitionsV1.filter(c=>c.rarity===rarity);const eligible=pool.filter(c=>(save.recruitedCards[c.id]??0)<COPY_CAP[c.rarity]);
 const chosenPool=eligible.length?eligible:pool.length?pool:cardDefinitionsV1.filter(c=>c.rarity==='common');
 const card=chosenPool[Math.floor(Math.random()*chosenPool.length)];
 const duplicate=(save.recruitedCards[card.id]??0)>=COPY_CAP[card.rarity];const shards=duplicate?SHARD_VALUE[card.rarity]:0;
 const nextPity=advancePity(pity,card.rarity);const record:SummonRecord={id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,cardId:card.id,cardName:card.name,rarity:card.rarity,banner,timestamp:Date.now(),convertedToShards:shards};
 const next:ShopSave={...save,cardShards:save.cardShards+shards,recruitedCards:duplicate?save.recruitedCards:{...save.recruitedCards,[card.id]:(save.recruitedCards[card.id]??0)+1},pityCounters:{...save.pityCounters,[banner]:nextPity},summonHistory:[record,...save.summonHistory].slice(0,100)};
 return{save:next,card,convertedToShards:shards,pity:nextPity};
}
export function formatShopNumber(value:number){return new Intl.NumberFormat('en-US').format(value);}
const EQUIPMENT_CHEST_POOL=['Emberforged Ring','Tideglass Pendant','Rootbound Charm','Stormcall Band','Dusksteel Buckle'];
export function openEquipmentChest(current:ShopSave){const reward=EQUIPMENT_CHEST_POOL[Math.floor(Math.random()*EQUIPMENT_CHEST_POOL.length)];return{save:{...current,equipmentItems:[...current.equipmentItems,reward]},reward};}
