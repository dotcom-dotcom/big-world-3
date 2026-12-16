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
  'nature-sapling-ritual': '/art/cards/01-sapling-ritual.png',
  'nature-spore-cloud': '/art/cards/02-spore-cloud.png',
  'nature-wildheart-cycle': '/art/cards/03-wildheart-cycle.png',
  'lightning-arc-bolt': '/art/cards/04-arc-bolt.png',
  'lightning-static-step': '/art/cards/05-static-step.png',
  'lightning-chain-reaction': '/art/cards/06-chain-reaction.png',
  'lightning-thunderhead': '/art/cards/07-thunderhead.png',
  'lightning-tempest-sovereign': '/art/cards/08-tempest-sovereign.png',
  'earth-flint-bash': '/art/cards/09-flint-bash.png',
  'earth-stonewall': '/art/cards/10-stonewall.png',
  'light-dawn-spark': '/art/cards/01-dawn-spark.png',
  'dark-void-eater': '/art/cards/02-void-eater.png',
  'nature-barkskin-remedy': '/art/cards/03-barkskin-remedy.png',
  'water-stillwater-sanctum': '/art/cards/04-stillwater-sanctum.png',
  'dark-abyssal-throne': '/art/cards/05-abyssal-throne.png',
  'light-radiant-cover': '/art/cards/06-radiant-cover.png',
  'light-celestial-edict': '/art/cards/07-celestial-edict.png',
  'light-guiding-flare': '/art/cards/08-guiding-flare.png',
  'dark-shadow-pact': '/art/cards/09-shadow-pact.png',
  'fire-kindling-veil': '/art/cards/10-kindling-veil.svg',
  'earth-granite-bastion': '/art/cards/01-granite-bastion.png',
  'dark-wither': '/art/cards/02-wither.png',
  'earth-ironroot-stance': '/art/cards/03-ironroot-stance.png',
  'fire-furnace-heart': '/art/cards/04-furnace-heart.svg',
  'nature-pollen-burst': '/art/cards/05-pollen-burst.png',
  'dark-blood-price': '/art/cards/06-blood-price.png',
  'earth-mountain-king': '/art/cards/07-mountain-king.png',
  'water-undertow': '/art/cards/08-undertow.png',
  'lightning-overcharge': '/art/cards/09-overcharge.png',
  'light-choir-of-wardens': '/art/cards/10-choir-of-wardens.png',
  'light-halo-of-mercy': '/art/cards/01-halo-of-mercy.png',
  'dark-umbral-cut': '/art/cards/02-umbral-cut.png',
  'earth-deep-mountain': '/art/cards/03-deep-mountain.png',
  'lightning-sparkshot': '/art/cards/04-sparkshot.png',
  'light-sunfire-aegis': '/art/cards/05-sunfire-aegis.svg',
  'light-purifying-ray': '/art/cards/06-purifying-ray.png',
  'dark-grave-offering': '/art/cards/07-grave-offering.png',
  'earth-seismic-pulse': '/art/cards/08-seismic-pulse.png',
  'water-mist-step': '/art/cards/09-mist-step.png',
  'nature-venom-bloom': '/art/cards/10-venom-bloom.png',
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
