import type { ReactElement } from 'react';
import { cardDefinitionsV1 } from '../../data/cardCatalogue.ts';
import { CardArtwork } from '../cards/CardArtwork.tsx';
import { getCurrentEnemyIntent } from '../../engine/combat/battleEngine.ts';
import type { EnemyDefinitionV1 } from '../../types/cardEffects.ts';
import type { BattleState, CombatantState } from '../../types/combat.ts';
import type { Session } from '../../adventure/session.ts';
import { canPlay } from '../../adventure/session.ts';

interface BattleViewProps {
  session: Extract<Session, { kind: 'battle' }>;
  battle: BattleState;
  enemy: EnemyDefinitionV1;
  log: readonly string[];
  notice: string;
  onPlay: (cardId: string) => void;
  onEndTurn: () => void;
  onLeave: () => void;
}

const STATUS_LABEL: Record<string, string> = {
  burn: '🔥 Burn', poison: '☠️ Poison', freeze: '❄️ Freeze', stun: '💫 Stun', weak: '🥀 Weak', vulnerable: '🎯 Vulnerable',
  shield: '🛡️ Shield', regeneration: '💚 Regen', strength: '💪 Strength', silence: '🤫 Silence',
};

function Statuses({ who }: { who: CombatantState }): ReactElement {
  const entries = Object.entries(who.statuses).filter(([, value]) => value !== undefined);
  if (entries.length === 0) return <div className="adv-statuses adv-statuses--empty">No status effects</div>;
  return (
    <div className="adv-statuses">
      {entries.map(([name, value]) => (
        <span key={name} className="adv-chip" title={`${name}: ${value?.stacks}${value?.durationTurns ? `, ${value.durationTurns} turn(s) left` : ''}`}>
          {STATUS_LABEL[name] ?? name} {value?.stacks}{value?.durationTurns ? ` · ${value.durationTurns}t` : ''}
        </span>
      ))}
    </div>
  );
}

function Bar({ value, max, kind }: { value: number; max: number; kind: 'enemy' | 'player' }): ReactElement {
  return (
    <div className={`adv-bar adv-bar--${kind}`} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className="adv-bar__fill" style={{ width: `${Math.max(0, (value / max) * 100)}%` }} />
      <span className="adv-bar__text">{value} / {max}</span>
    </div>
  );
}

export function BattleView({ session, battle, enemy, log, notice, onPlay, onEndTurn, onLeave }: BattleViewProps): ReactElement {
  const intent = getCurrentEnemyIntent(battle, enemy);
  const attackTotal = intent.effects.reduce((sum, effect) => sum + (effect.kind === 'damage' ? effect.amount * effect.hits : 0), 0);
  const over = battle.result !== undefined;
  const locked = over || battle.playerActionSkipped;
  return (
    <div className="adv-battle">
      <section className="fantasy-panel adv-enemy">
        <h2>{enemy.name}</h2>
        <Bar value={battle.enemy.hp} max={battle.enemy.maxHp} kind="enemy" />
        <div className="adv-row">{battle.enemy.block > 0 && <span className="adv-chip adv-chip--block">🛡 Block {battle.enemy.block}</span>}<Statuses who={battle.enemy} /></div>
        {!over && (
          <div className={`adv-intent adv-intent--${intent.kind}`}>
            <strong>Next:</strong> {intent.label}{attackTotal > 0 ? ` (${attackTotal} damage)` : ''}
          </div>
        )}
      </section>

      <section className="fantasy-panel adv-log" aria-live="polite">
        {log.map((line, index) => <div key={`${index}-${line}`}>{line}</div>)}
        {notice && <div className="adv-notice">{notice}</div>}
      </section>

      <section className="fantasy-panel adv-player">
        <div className="adv-row adv-row--space">
          <strong>You · Turn {battle.turn}</strong>
          <span className="adv-energy" title="Energy">{Array.from({ length: Math.max(3, battle.energy.energy) }, (_, i) => (
            <i key={i} className={i < battle.energy.energy ? 'adv-energy__dot adv-energy__dot--full' : 'adv-energy__dot'} />
          ))} <b>{battle.energy.energy}</b></span>
        </div>
        <Bar value={battle.player.hp} max={battle.player.maxHp} kind="player" />
        <div className="adv-row">{battle.player.block > 0 && <span className="adv-chip adv-chip--block">🛡 Block {battle.player.block}</span>}<Statuses who={battle.player} /></div>
        <div className="adv-piles">Draw {battle.drawPile.length} · Discard {battle.discardPile.length}</div>
        {battle.playerActionSkipped && !over && <div className="adv-notice">You are Stunned and cannot play cards this turn.</div>}
      </section>

      <section className="adv-hand" aria-label="Your hand">
        {battle.hand.map((id, index) => {
          const card = cardDefinitionsV1.find((item) => item.id === id);
          if (!card) return null;
          const verdict = canPlay(session, id);
          return (
            <button key={`${id}-${index}`} type="button" disabled={locked || !verdict.ok} onClick={() => onPlay(id)} title={verdict.ok ? undefined : verdict.reason}
              className={`adv-card adv-card--${card.element}${verdict.ok ? '' : ' adv-card--dim'}`}>
              <span className="adv-card__cost">{card.energyCost}</span>
              <span className="adv-card__art"><CardArtwork cardId={card.id} cardName={card.name} /></span>
              <span className="adv-card__name">{card.name}</span>
              <span className="adv-card__type">{card.cardType}</span>
              <span className="adv-card__text">{card.effectText}</span>
            </button>
          );
        })}
      </section>

      {!over && <div className="adv-actions"><button type="button" className="fantasy-btn fantasy-btn--primary" onClick={onEndTurn}>End Turn</button></div>}

      {over && (
        <div className="adv-overlay" role="dialog" aria-modal="true">
          <div className="fantasy-panel fantasy-panel--gold adv-overlay__box">
            <h2>{battle.result === 'victory' ? 'Victory!' : 'Defeated'}</h2>
            <p>{battle.result === 'victory' ? `${enemy.name} falls. You have ${battle.player.hp} HP left.` : 'Your journey ends here.'}</p>
            <button type="button" className="fantasy-btn fantasy-btn--primary" onClick={onLeave}>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}
