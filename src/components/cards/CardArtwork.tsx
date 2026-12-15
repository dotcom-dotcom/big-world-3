import type { ReactElement } from 'react';

const GENERATED_ART_MAP: Record<string, string> = {
  'fire-ember-slash': '/art/cards/fire-ember-slash.jpg',
  'nature-elder-bloom': '/art/cards/nature-elder-bloom.jpg',
  'water-glacier-mirror': '/art/cards/water-glacier-mirror.jpg',
  'lightning-storm-conduit': '/art/cards/lightning-storm-conduit.jpg',
  'dark-void-reaper': '/art/cards/dark-void-reaper.jpg',
  'fire-coal-runner': '/art/cards/01-flaming-sword.png',
  'water-tidal-ward': '/art/cards/02-crystal-shield.png',
  'fire-solar-cataclysm': '/art/cards/03-meteor.png',
  'nature-ancient-bloom': '/art/cards/04-healing-sigil.png',
  'light-seraphic-aegis': '/art/cards/05-golden-ascension.png',
  'dark-grave-whisper': '/art/cards/06-arcane-grimoire.png',
  'water-leviathan-deluge': '/art/cards/07-water-vortex.png',
  'dark-nightfall': '/art/cards/08-void-portal.png',
  'nature-worldroot-titan': '/art/cards/09-worldroot.png',
  'lightning-stormbreaker': '/art/cards/10-lightning-strike.png',
  'fire-cinder-guard': '/art/cards/01-cinder-guard.png',
  'fire-flame-juggler': '/art/cards/02-ashen-duelist.png',
  'fire-scorch-script': '/art/cards/03-scorching-sigil.png',
  'fire-inferno-heart': '/art/cards/04-inferno-heart.png',
  'fire-eternal-phoenix': '/art/cards/05-eternal-phoenix.png',
  'water-river-parry': '/art/cards/06-river-parry.png',
  'water-riptide-cut': '/art/cards/07-riptide-cut.png',
  'water-frostbind': '/art/cards/08-frostbind.png',
  'water-leviathan-oath': '/art/cards/09-oath-of-the-deep.png',
  'nature-thorn-whip': '/art/cards/10-thorn-whip.png',
};

interface CardArtworkProps {
  cardId: string;
  cardName: string;
}

export function CardArtwork({
  cardId,
  cardName,
}: CardArtworkProps): ReactElement {
  const assetSrc = GENERATED_ART_MAP[cardId];

  if (assetSrc) {
    return (
      <img
        src={assetSrc}
        alt={`${cardName} fantasy card illustration`}
        className="card-art-img"
        loading="lazy"
      />
    );
  }

  return (
    <div className="card-art-placeholder" aria-label={`${cardName} illustration pending`}>
      <span className="card-art-placeholder-badge">Illustration Pending</span>
      <span className="card-art-placeholder-sub">Awaiting Phase 2 Art Batch</span>
    </div>
  );
}
