/**
 * Pure game-session layer for the Adventure screen: every function takes a Session and returns a new one.
 * The React UI only renders a Session and calls these functions, so the whole flow is testable without a browser.
 */
import { cardDefinitionsV1 } from '../data/cardCatalogue.ts';
import { STARTER_DECK_IDS } from '../data/starterDeck.ts';
import { endPlayerTurn, getCurrentEnemyIntent, playCard } from '../engine/combat/battleEngine.ts';
import type { CardDefinitionV1, EnemyDefinitionV1 } from '../types/cardEffects.ts';
import type { BattleState } from '../types/combat.ts';
import { finishNodeBattle, isCombatNode, startNodeBattle } from './combat.ts';
import { availableNodeIds, enterNode, resolveNonCombatNode, startRun } from './run.ts';
import type { RunState } from './types.ts';

export type Session =
  | { kind: 'map'; run: RunState }
  | { kind: 'battle'; run: RunState; battle: BattleState; enemy: EnemyDefinitionV1; log: string[] }
  | { kind: 'node'; run: RunState }
  | { kind: 'over'; run: RunState };

const cardOf = (id: string): CardDefinitionV1 => cardDefinitionsV1.find((card) => card.id === id) as CardDefinitionV1;

/** Starter-deck cards are always available to a new player, so they count as owned even if the demo collection lacks them. */
export function newSession(seed: number, ownedQuantities: Readonly<Record<string, number>> = {}): Session {
  const owned: Record<string, number> = { ...ownedQuantities };
  for (const id of STARTER_DECK_IDS) owned[id] = Math.max(owned[id] ?? 0, 1);
  return { kind: 'map', run: startRun({ seed, deck: STARTER_DECK_IDS, owned, cards: cardDefinitionsV1 }) };
}

export function reachableNodes(session: Session): string[] {
  return session.kind === 'map' ? availableNodeIds(session.run) : [];
}

export function chooseNode(session: Session, nodeId: string): Session {
  if (session.kind !== 'map') throw new Error('Choose a node from the map.');
  const run = enterNode(session.run, nodeId);
  if (!isCombatNode(run.map.nodes[nodeId])) return { kind: 'node', run };
  const { battle, enemy } = startNodeBattle(run);
  return { kind: 'battle', run, battle, enemy, log: [`${enemy.name} appears!`] };
}

const keep = (log: string[], ...lines: string[]): string[] => [...log, ...lines].slice(-8);

export interface PlayOutcome {
  session: Session;
  /** Shown to the player when the card could not be played. */
  message?: string;
}

/**
 * Asks the engine itself whether a card could be played right now, using a dry run on a copy of the state
 * (playCard is pure), so the UI never guesses rules such as Energy, HP costs or the card cap.
 */
export function canPlay(session: Session, cardId: string): { ok: boolean; reason?: string } {
  if (session.kind !== 'battle') return { ok: false, reason: 'No battle in progress.' };
  if (session.battle.result) return { ok: false, reason: 'The battle is over.' };
  if (session.battle.playerActionSkipped) return { ok: false, reason: 'You are Stunned this turn.' };
  const attempt = playCard(session.battle, cardId, cardDefinitionsV1);
  return attempt.played ? { ok: true } : { ok: false, reason: attempt.reason ?? 'That card cannot be played now.' };
}

export function playHandCard(session: Session, cardId: string): PlayOutcome {
  if (session.kind !== 'battle') throw new Error('There is no battle in progress.');
  const { battle, enemy, run } = session;
  const result = playCard(battle, cardId, cardDefinitionsV1);
  if (!result.played) return { session, message: result.reason ?? 'That card cannot be played now.' };
  const after = result.state;
  const lines = [`You play ${cardOf(cardId).name}.`];
  if (result.cancelledByFreeze) lines.push('Frozen! The attack is cancelled.');
  else {
    if (after.enemy.hp < battle.enemy.hp) lines.push(`${enemy.name} loses ${battle.enemy.hp - after.enemy.hp} HP.`);
    if (after.player.block > battle.player.block) lines.push(`You gain ${after.player.block - battle.player.block} Block.`);
    if (after.player.hp > battle.player.hp) lines.push(`You heal ${after.player.hp - battle.player.hp} HP.`);
    if (after.player.hp < battle.player.hp) lines.push(`You lose ${battle.player.hp - after.player.hp} HP.`);
  }
  return { session: { ...session, run, enemy, battle: after, log: keep(session.log, ...lines) } };
}

export function endTurn(session: Session): Session {
  if (session.kind !== 'battle') throw new Error('There is no battle in progress.');
  if (session.battle.result) throw new Error('The battle is already over.');
  const { battle, enemy } = session;
  const intent = getCurrentEnemyIntent(battle, enemy);
  const after = endPlayerTurn(battle, enemy, cardDefinitionsV1);
  const lines = [`${enemy.name} uses ${intent.label}.`];
  if (after.player.hp < battle.player.hp) lines.push(`You take ${battle.player.hp - after.player.hp} damage.`);
  if (after.result === 'victory') lines.push(`${enemy.name} is defeated!`);
  if (after.result === 'defeat') lines.push('You have fallen...');
  return { ...session, battle: after, log: keep(session.log, ...lines) };
}

/** After the result overlay: applies the finished battle to the run and returns to the map (or the end screen). */
export function leaveBattle(session: Session): Session {
  if (session.kind !== 'battle') throw new Error('There is no battle in progress.');
  const run = finishNodeBattle(session.run, session.battle);
  return run.status === 'active' ? { kind: 'map', run } : { kind: 'over', run };
}

export function leaveNode(session: Session): Session {
  if (session.kind !== 'node') throw new Error('There is no node to resolve.');
  const run = resolveNonCombatNode(session.run);
  return run.status === 'active' ? { kind: 'map', run } : { kind: 'over', run };
}
