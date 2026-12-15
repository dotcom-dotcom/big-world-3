import type { RarityType } from '../types/card.ts';
import { RARITY_COPY_LIMITS, STANDARD_DECK_SIZE } from './cardRules.ts';
export interface SavedDeck { id:string; name:string; cardIds:string[]; updatedAt:number; }
export interface DeckStore { decks:SavedDeck[]; activeDeckId:string|null; }
const KEY='eternal_deck_builder_v1';
export function loadDeckStore():DeckStore {
 try { const raw=localStorage.getItem(KEY); if(!raw)return {decks:[],activeDeckId:null};
 const data:unknown=JSON.parse(raw); if(!data||typeof data!=='object')return {decks:[],activeDeckId:null};
 const candidate=data as Partial<DeckStore>;
 const decks=Array.isArray(candidate.decks)?candidate.decks.filter((d):d is SavedDeck=>Boolean(d)&&typeof d.id==='string'&&typeof d.name==='string'&&Array.isArray(d.cardIds)&&d.cardIds.every(id=>typeof id==='string')):[];
 const activeDeckId=typeof candidate.activeDeckId==='string'&&decks.some(d=>d.id===candidate.activeDeckId)?candidate.activeDeckId:decks[0]?.id??null;
 return {decks,activeDeckId}; } catch {return {decks:[],activeDeckId:null};}
}
export function saveDeckStore(store:DeckStore):void {localStorage.setItem(KEY,JSON.stringify(store));}
export function getDeckCardCounts(ids:readonly string[]):Map<string,number>{const m=new Map<string,number>();ids.forEach(id=>m.set(id,(m.get(id)??0)+1));return m;}
export function canAddCard(id:string,rarity:RarityType,ids:readonly string[],owned:number):boolean{return ids.length<STANDARD_DECK_SIZE&&(getDeckCardCounts(ids).get(id)??0)<Math.min(owned,RARITY_COPY_LIMITS[rarity]);}
export function validateDeck(ids:readonly string[],rarities:ReadonlyMap<string,RarityType>,owned:ReadonlyMap<string,number>):string[]{const errors:string[]=[];if(ids.length!==STANDARD_DECK_SIZE)errors.push(`Deck must contain exactly ${STANDARD_DECK_SIZE} cards (currently ${ids.length}).`);for(const [id,count] of getDeckCardCounts(ids)){const rarity=rarities.get(id);if(!rarity)errors.push(`Unknown card: ${id}.`);else if(count>Math.min(owned.get(id)??0,RARITY_COPY_LIMITS[rarity]))errors.push(`${id} exceeds its copy limit.`);}return errors;}
