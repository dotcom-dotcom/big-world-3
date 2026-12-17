/**
 * 70-card design payload catalogue v1.
 * Design artifact only: not wired into the application or runtime.
 * Effect shape mirrors docs/card-effect-data-contract-v1.md.
 */
export type ElementType = 'fire'|'water'|'nature'|'lightning'|'earth'|'light'|'dark';
export type RarityType = 'common'|'rare'|'epic'|'legendary'|'mythic';
export type CardType = 'attack'|'skill'|'power'|'spell';
export type StatusId = 'burn'|'poison'|'freeze'|'stun'|'shield'|'regeneration'|'weak'|'vulnerable'|'silence'|'strength';
export type DamageType = 'attack'|'spell'|'true';
export type CardEffect =
 | { kind:'damage'; target:'single_enemy'|'all_enemies'|'random_enemy'; amount:number; damageType:DamageType; hits:number; scalesWithStrength:boolean; affectedByWeak:boolean; affectedByVulnerable:boolean }
 | { kind:'lose_hp'; target:'self'; amount:number; minRemaining:number }
 | { kind:'gain_block'; target:'self'; amount:number }
 | { kind:'heal'; target:'self'; amount:number }
 | { kind:'draw'; target:'self'; amount:number }
 | { kind:'gain_energy'; target:'self'; amount:number }
 | { kind:'apply_status'; target:'self'|'single_enemy'|'all_enemies'|'random_enemy'; status:StatusId; stacks:number; durationTurns?:number }
 | { kind:'cleanse'; target:'self'; count:number };
export type PowerEvent = 'player_turn_start'|'player_turn_end'|'enemy_turn_start'|'enemy_turn_end'|'after_card_played'|'after_block_gained'|'after_damage_dealt'|'after_enemy_defeated';
export type TriggerLimit = {type:'once_per_turn'}|{type:'once_per_battle'}|{type:'max_per_turn';max:number};
export interface PowerTrigger { event:PowerEvent; limit:TriggerLimit; effects:CardEffect[] }
export interface CardDefinitionV1 { id:string; name:string; element:ElementType; rarity:RarityType; cardType:CardType; energyCost:number; effects:CardEffect[]; powerTriggers?:PowerTrigger[]; effectText:string; loreText:string }

export const cardDefinitionsV1: CardDefinitionV1[] = [
  {
    "id": "fire-ember-slash",
    "name": "Ember Slash",
    "element": "fire",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 7,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "burn",
        "stacks": 1
      }
    ],
    "effectText": "Deal 7 Attack damage. Apply 1 Burn.",
    "loreText": "A spark from the first forge still bites."
  },
  {
    "id": "fire-cinder-guard",
    "name": "Cinder Guard",
    "element": "fire",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 7
      }
    ],
    "effectText": "Gain 7 Block.",
    "loreText": "Ash gathers where the flame refuses to die."
  },
  {
    "id": "fire-flame-juggler",
    "name": "Ashen Duelist",
    "element": "fire",
    "rarity": "rare",
    "cardType": "attack",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 5,
        "damageType": "attack",
        "hits": 2,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 5 Attack damage twice.",
    "loreText": "A practiced blade turns every ember into an opening."
  },
  {
    "id": "fire-scorch-script",
    "name": "Scorching Sigil",
    "element": "fire",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 4,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "burn",
        "stacks": 2
      }
    ],
    "effectText": "Deal 4 Spell damage. Apply 2 Burn.",
    "loreText": "Runes flare brighter as the air grows thin."
  },
  {
    "id": "fire-inferno-heart",
    "name": "Inferno Heart",
    "element": "fire",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "after_card_played",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "apply_status",
            "target": "single_enemy",
            "status": "burn",
            "stacks": 1
          }
        ]
      }
    ],
    "effectText": "The first card you play each turn applies 1 Burn to the enemy.",
    "loreText": "A coal from the first dawn still beats beneath the ash."
  },
  {
    "id": "fire-eternal-phoenix",
    "name": "The Eternal Phoenix",
    "element": "fire",
    "rarity": "mythic",
    "cardType": "spell",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 14,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "heal",
        "target": "self",
        "amount": 5
      }
    ],
    "effectText": "Deal 14 Spell damage. Heal 5 HP.",
    "loreText": "Even the final ash remembers how to rise."
  },
  {
    "id": "water-river-parry",
    "name": "River Parry",
    "element": "water",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 6
      }
    ],
    "effectText": "Gain 6 Block.",
    "loreText": "The river bends rather than breaks against iron."
  },
  {
    "id": "water-riptide-cut",
    "name": "Riptide Cut",
    "element": "water",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 8,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 8 Attack damage.",
    "loreText": "A sudden current leaves no time to brace."
  },
  {
    "id": "water-frostbind",
    "name": "Frostbind",
    "element": "water",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 4,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "freeze",
        "stacks": 1
      }
    ],
    "effectText": "Deal 4 Spell damage. Apply 1 Freeze.",
    "loreText": "Stillness falls faster than the winter tide."
  },
  {
    "id": "water-tidal-ward",
    "name": "Tidal Ward",
    "element": "water",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 8
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 1
      }
    ],
    "effectText": "Gain 8 Block. Draw 1 card.",
    "loreText": "The river bends rather than breaks against iron."
  },
  {
    "id": "water-glacier-mirror",
    "name": "Glacier Mirror",
    "element": "water",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "gain_block",
            "target": "self",
            "amount": 4
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, gain 4 Block.",
    "loreText": "The glacier remembers every blow."
  },
  {
    "id": "water-leviathan-oath",
    "name": "Oath of the Deep",
    "element": "water",
    "rarity": "legendary",
    "cardType": "power",
    "energyCost": 4,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_battle"
        },
        "effects": [
          {
            "kind": "apply_status",
            "target": "self",
            "status": "shield",
            "stacks": 1
          }
        ]
      }
    ],
    "effectText": "Once per battle, at the start of your turn, gain 1 Shield.",
    "loreText": "The deep makes one promise, and never breaks it."
  },
  {
    "id": "nature-thorn-whip",
    "name": "Thorn Whip",
    "element": "nature",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 5,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "poison",
        "stacks": 2
      }
    ],
    "effectText": "Deal 5 Attack damage. Apply 2 Poison.",
    "loreText": "Every thorn carries the forest's quiet warning."
  },
  {
    "id": "nature-sapling-ritual",
    "name": "Sapling Ritual",
    "element": "nature",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 4
      },
      {
        "kind": "apply_status",
        "target": "self",
        "status": "regeneration",
        "stacks": 2
      }
    ],
    "effectText": "Gain 4 Block. Apply 2 Regeneration to yourself.",
    "loreText": "A small root can split the oldest stone."
  },
  {
    "id": "nature-spore-cloud",
    "name": "Spore Cloud",
    "element": "nature",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "poison",
        "stacks": 3
      }
    ],
    "effectText": "Apply 3 Poison to the enemy.",
    "loreText": "The forest exhales, and the rot begins."
  },
  {
    "id": "nature-elder-bloom",
    "name": "Elder Bloom",
    "element": "nature",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "heal",
        "target": "self",
        "amount": 6
      },
      {
        "kind": "cleanse",
        "target": "self",
        "count": 1
      }
    ],
    "effectText": "Heal 6 HP. Cleanse 1 debuff.",
    "loreText": "A thousand springs bloom in a single breath."
  },
  {
    "id": "nature-wildheart-cycle",
    "name": "Wildheart Cycle",
    "element": "nature",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "heal",
            "target": "self",
            "amount": 2
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, heal 2 HP.",
    "loreText": "Life returns in circles, never in straight lines."
  },
  {
    "id": "nature-worldroot-titan",
    "name": "Worldroot Guardian",
    "element": "nature",
    "rarity": "legendary",
    "cardType": "attack",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 18,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "poison",
        "stacks": 3
      }
    ],
    "effectText": "Deal 18 Attack damage. Apply 3 Poison.",
    "loreText": "The oldest root remembers the shape of every kingdom."
  },
  {
    "id": "lightning-arc-bolt",
    "name": "Arc Bolt",
    "element": "lightning",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 3,
        "damageType": "attack",
        "hits": 2,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 3 Attack damage twice.",
    "loreText": "A flash divides the dark before thunder speaks."
  },
  {
    "id": "lightning-static-step",
    "name": "Static Step",
    "element": "lightning",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 4
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 1
      }
    ],
    "effectText": "Gain 4 Block. Draw 1 card.",
    "loreText": "A charged step can turn retreat into momentum."
  },
  {
    "id": "lightning-chain-reaction",
    "name": "Chain Reaction",
    "element": "lightning",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 10,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      }
    ],
    "effectText": "Deal 10 Spell damage.",
    "loreText": "One spark is all the storm needs."
  },
  {
    "id": "lightning-thunderhead",
    "name": "Thunderhead",
    "element": "lightning",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "draw",
            "target": "self",
            "amount": 1
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, draw 1 additional card.",
    "loreText": "The storm gathers thoughts faster than lightning."
  },
  {
    "id": "lightning-storm-conduit",
    "name": "Storm Conduit",
    "element": "lightning",
    "rarity": "legendary",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "gain_energy",
            "target": "self",
            "amount": 1
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, request 1 Energy through grantEnergy.",
    "loreText": "A living circuit channels the storm without end."
  },
  {
    "id": "lightning-tempest-sovereign",
    "name": "Tempest Sovereign",
    "element": "lightning",
    "rarity": "mythic",
    "cardType": "attack",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 7,
        "damageType": "attack",
        "hits": 3,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 7 Attack damage three times.",
    "loreText": "The storm takes a crown from the sky itself."
  },
  {
    "id": "earth-flint-bash",
    "name": "Flint Bash",
    "element": "earth",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 6,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 6 Attack damage.",
    "loreText": "A simple strike, older than the mountains."
  },
  {
    "id": "earth-stonewall",
    "name": "Stonewall",
    "element": "earth",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 8
      }
    ],
    "effectText": "Gain 8 Block.",
    "loreText": "The mountain does not negotiate."
  },
  {
    "id": "earth-granite-bastion",
    "name": "Granite Bastion",
    "element": "earth",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 14
      }
    ],
    "effectText": "Gain 14 Block.",
    "loreText": "Stone remembers how to stand."
  },
  {
    "id": "earth-seismic-pulse",
    "name": "Seismic Pulse",
    "element": "earth",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 8,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 4
      }
    ],
    "effectText": "Deal 8 Spell damage. Gain 4 Block.",
    "loreText": "The deep earth answers with a measured tremor."
  },
  {
    "id": "earth-tectonic-slam",
    "name": "Tectonic Slam",
    "element": "earth",
    "rarity": "epic",
    "cardType": "attack",
    "energyCost": 3,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 15,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 15 Attack damage.",
    "loreText": "Continents move for a single decisive blow."
  },
  {
    "id": "earth-mountain-king",
    "name": "The Mountain King",
    "element": "earth",
    "rarity": "legendary",
    "cardType": "power",
    "energyCost": 4,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "gain_block",
            "target": "self",
            "amount": 6
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, gain 6 Block.",
    "loreText": "The throne is carved from the spine of the world."
  },
  {
    "id": "light-dawn-spark",
    "name": "Dawn Spark",
    "element": "light",
    "rarity": "common",
    "cardType": "spell",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 6,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      }
    ],
    "effectText": "Deal 6 Spell damage.",
    "loreText": "The first light needs no witness."
  },
  {
    "id": "light-radiant-cover",
    "name": "Radiant Cover",
    "element": "light",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 5
      },
      {
        "kind": "cleanse",
        "target": "self",
        "count": 1
      }
    ],
    "effectText": "Gain 5 Block. Cleanse 1 debuff.",
    "loreText": "A quiet radiance drives the shadow back."
  },
  {
    "id": "light-sunfire-aegis",
    "name": "Sunfire Aegis",
    "element": "light",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 7
      },
      {
        "kind": "apply_status",
        "target": "self",
        "status": "strength",
        "stacks": 2,
        "durationTurns": 1
      }
    ],
    "effectText": "Gain 7 Block. Gain 2 Strength for 1 affected turn.",
    "loreText": "A shield that teaches its bearer to strike."
  },
  {
    "id": "light-purifying-ray",
    "name": "Purifying Ray",
    "element": "light",
    "rarity": "epic",
    "cardType": "spell",
    "energyCost": 3,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 12,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "cleanse",
        "target": "self",
        "count": 1
      }
    ],
    "effectText": "Deal 12 Spell damage. Cleanse 1 debuff.",
    "loreText": "A clear ray cuts through corruption."
  },
  {
    "id": "light-choir-of-wardens",
    "name": "Choir of Wardens",
    "element": "light",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "after_block_gained",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "gain_block",
            "target": "self",
            "amount": 4
          }
        ]
      }
    ],
    "effectText": "The first time you gain Block each turn, gain 4 additional Block.",
    "loreText": "Their song turns courage into shelter."
  },
  {
    "id": "light-celestial-edict",
    "name": "Celestial Edict",
    "element": "light",
    "rarity": "legendary",
    "cardType": "spell",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 16,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "weak",
        "stacks": 2
      },
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 8
      }
    ],
    "effectText": "Deal 16 Spell damage. Apply 2 Weak. Gain 8 Block.",
    "loreText": "The heavens speak, and even tyrants lower their gaze."
  },
  {
    "id": "dark-umbral-cut",
    "name": "Umbral Cut",
    "element": "dark",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 6,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 6 Attack damage.",
    "loreText": "A blade drawn from the space between heartbeats."
  },
  {
    "id": "dark-blood-price",
    "name": "Blood Price",
    "element": "dark",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "lose_hp",
        "target": "self",
        "amount": 2,
        "minRemaining": 1
      },
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 10
      }
    ],
    "effectText": "Lose 2 HP (minimum 1 HP remaining). Gain 10 Block.",
    "loreText": "Power is never free beneath the veil."
  },
  {
    "id": "dark-shadow-pact",
    "name": "Shadow Pact",
    "element": "dark",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 0,
    "effects": [
      {
        "kind": "lose_hp",
        "target": "self",
        "amount": 3,
        "minRemaining": 1
      },
      {
        "kind": "gain_energy",
        "target": "self",
        "amount": 2
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 2
      }
    ],
    "effectText": "Lose 3 HP (minimum 1 HP remaining). Request 2 Energy. Draw 2 cards.",
    "loreText": "The abyss always pays in full, if you pay first."
  },
  {
    "id": "dark-grave-whisper",
    "name": "Grave Whisper",
    "element": "dark",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 4,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "weak",
        "stacks": 1
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "poison",
        "stacks": 2
      }
    ],
    "effectText": "Deal 4 Spell damage. Apply 1 Weak and 2 Poison.",
    "loreText": "The dead know the names of every living fear."
  },
  {
    "id": "dark-void-eater",
    "name": "Void Eater",
    "element": "dark",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_end",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "heal",
            "target": "self",
            "amount": 2
          }
        ]
      }
    ],
    "effectText": "At the end of each player turn, heal 2 HP.",
    "loreText": "Hunger is the only prayer the void remembers."
  },
  {
    "id": "dark-void-reaper",
    "name": "Void Reaper",
    "element": "dark",
    "rarity": "mythic",
    "cardType": "attack",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 18,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 18 Attack damage.",
    "loreText": "The last shadow arrives without footsteps."
  },
  {
    "id": "fire-coal-runner",
    "name": "Coal Runner",
    "element": "fire",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 5,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 5 Attack damage.",
    "loreText": "A runner carries a coal through the cinder fields."
  },
  {
    "id": "fire-kindling-veil",
    "name": "Kindling Veil",
    "element": "fire",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 9
      },
      {
        "kind": "apply_status",
        "target": "self",
        "status": "strength",
        "stacks": 1,
        "durationTurns": 1
      }
    ],
    "effectText": "Gain 9 Block. Gain 1 Strength for 1 affected turn.",
    "loreText": "A veil of sparks hides the moment of attack."
  },
  {
    "id": "fire-furnace-heart",
    "name": "Furnace Heart",
    "element": "fire",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "after_damage_dealt",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "apply_status",
            "target": "single_enemy",
            "status": "burn",
            "stacks": 1
          },
          {
            "kind": "gain_block",
            "target": "self",
            "amount": 2
          }
        ]
      }
    ],
    "effectText": "The first time you deal damage each turn, apply 1 Burn and gain 2 Block.",
    "loreText": "A deeper furnace turns every strike into heat and shelter."
  },
  {
    "id": "fire-solar-cataclysm",
    "name": "Solar Cataclysm",
    "element": "fire",
    "rarity": "legendary",
    "cardType": "spell",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 18,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "burn",
        "stacks": 2
      }
    ],
    "effectText": "Deal 18 Spell damage. Apply 2 Burn.",
    "loreText": "A newborn sun falls upon the battlefield."
  },
  {
    "id": "water-mist-step",
    "name": "Mist Step",
    "element": "water",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 5
      }
    ],
    "effectText": "Gain 5 Block.",
    "loreText": "The mist parts only after the danger has passed."
  },
  {
    "id": "water-undertow",
    "name": "Undertow",
    "element": "water",
    "rarity": "rare",
    "cardType": "attack",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 8,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "weak",
        "stacks": 1
      }
    ],
    "effectText": "Deal 8 Attack damage. Apply 1 Weak.",
    "loreText": "The current pulls strength from the strongest foe."
  },
  {
    "id": "water-stillwater-sanctum",
    "name": "Stillwater Sanctum",
    "element": "water",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "apply_status",
            "target": "self",
            "status": "shield",
            "stacks": 1
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, gain 1 Shield.",
    "loreText": "Within still water, one blow loses its meaning."
  },
  {
    "id": "water-leviathan-deluge",
    "name": "Leviathan Deluge",
    "element": "water",
    "rarity": "mythic",
    "cardType": "spell",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 16,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "heal",
        "target": "self",
        "amount": 6
      }
    ],
    "effectText": "Deal 16 Spell damage. Heal 6 HP.",
    "loreText": "The ancient sea rises to reclaim its own."
  },
  {
    "id": "nature-pollen-burst",
    "name": "Pollen Burst",
    "element": "nature",
    "rarity": "common",
    "cardType": "spell",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 5,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      }
    ],
    "effectText": "Deal 5 Spell damage.",
    "loreText": "A golden cloud hides a thousand tiny seeds."
  },
  {
    "id": "nature-barkskin-remedy",
    "name": "Barkskin Remedy",
    "element": "nature",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 7
      },
      {
        "kind": "heal",
        "target": "self",
        "amount": 3
      }
    ],
    "effectText": "Gain 7 Block. Heal 3 HP.",
    "loreText": "The old bark mends what the storm has torn."
  },
  {
    "id": "nature-venom-bloom",
    "name": "Venom Bloom",
    "element": "nature",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_end",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "apply_status",
            "target": "single_enemy",
            "status": "poison",
            "stacks": 1
          }
        ]
      }
    ],
    "effectText": "At the end of each player turn, apply 1 Poison.",
    "loreText": "A beautiful flower can carry a patient death."
  },
  {
    "id": "nature-ancient-bloom",
    "name": "Ancient Bloom",
    "element": "nature",
    "rarity": "legendary",
    "cardType": "attack",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 14,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "poison",
        "stacks": 3
      },
      {
        "kind": "heal",
        "target": "self",
        "amount": 3
      }
    ],
    "effectText": "Deal 14 Attack damage. Apply 3 Poison. Heal 3 HP.",
    "loreText": "The first flower blooms where the final battle ends."
  },
  {
    "id": "lightning-sparkshot",
    "name": "Sparkshot",
    "element": "lightning",
    "rarity": "common",
    "cardType": "spell",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 5,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      }
    ],
    "effectText": "Deal 5 Spell damage.",
    "loreText": "A spark finds the shortest path to its mark."
  },
  {
    "id": "lightning-overcharge",
    "name": "Overcharge",
    "element": "lightning",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_energy",
        "target": "self",
        "amount": 1
      },
      {
        "kind": "draw",
        "target": "self",
        "amount": 1
      }
    ],
    "effectText": "Request 1 Energy. Draw 1 card.",
    "loreText": "The body becomes a vessel for one more instant."
  },
  {
    "id": "lightning-livewire",
    "name": "Livewire Engine",
    "element": "lightning",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_end",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "apply_status",
            "target": "single_enemy",
            "status": "weak",
            "stacks": 1
          }
        ]
      }
    ],
    "effectText": "At the end of each player turn, apply 1 Weak to the enemy.",
    "loreText": "A live current disrupts every hostile movement."
  },
  {
    "id": "lightning-stormbreaker",
    "name": "Stormbreaker",
    "element": "lightning",
    "rarity": "legendary",
    "cardType": "attack",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 6,
        "damageType": "attack",
        "hits": 3,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 6 Attack damage three times.",
    "loreText": "Three thunderclaps announce the end of the storm."
  },
  {
    "id": "earth-gravel-crush",
    "name": "Gravel Crush",
    "element": "earth",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 7,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 7 Attack damage.",
    "loreText": "Even loose stone can break a shield."
  },
  {
    "id": "earth-ironroot-stance",
    "name": "Ironroot Stance",
    "element": "earth",
    "rarity": "rare",
    "cardType": "skill",
    "energyCost": 2,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 12
      }
    ],
    "effectText": "Gain 12 Block.",
    "loreText": "Iron roots anchor the bearer against the quake."
  },
  {
    "id": "earth-deep-mountain",
    "name": "Deep Mountain",
    "element": "earth",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "gain_block",
            "target": "self",
            "amount": 3
          },
          {
            "kind": "apply_status",
            "target": "self",
            "status": "strength",
            "stacks": 1,
            "durationTurns": 1
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, gain 3 Block and 1 Strength for 1 affected turn.",
    "loreText": "A mountain yields ground only to gather strength."
  },
  {
    "id": "earth-worldbreaker",
    "name": "Worldbreaker",
    "element": "earth",
    "rarity": "legendary",
    "cardType": "spell",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 17,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 7
      }
    ],
    "effectText": "Deal 17 Spell damage. Gain 7 Block.",
    "loreText": "The fault line opens at the command of kings."
  },
  {
    "id": "light-guiding-flare",
    "name": "Guiding Flare",
    "element": "light",
    "rarity": "common",
    "cardType": "attack",
    "energyCost": 1,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 6,
        "damageType": "attack",
        "hits": 1,
        "scalesWithStrength": true,
        "affectedByWeak": true,
        "affectedByVulnerable": true
      }
    ],
    "effectText": "Deal 6 Attack damage.",
    "loreText": "A lantern-bearer leads the lost through the dark."
  },
  {
    "id": "light-verdict",
    "name": "Verdict of Dawn",
    "element": "light",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 8,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "weak",
        "stacks": 1
      }
    ],
    "effectText": "Deal 8 Spell damage. Apply 1 Weak.",
    "loreText": "The dawn reveals every flaw in the wicked."
  },
  {
    "id": "light-halo-of-mercy",
    "name": "Halo of Mercy",
    "element": "light",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_start",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "cleanse",
            "target": "self",
            "count": 1
          }
        ]
      }
    ],
    "effectText": "At the start of each player turn, cleanse 1 debuff from yourself.",
    "loreText": "Mercy returns with every sunrise."
  },
  {
    "id": "light-seraphic-aegis",
    "name": "Seraphic Aegis",
    "element": "light",
    "rarity": "legendary",
    "cardType": "skill",
    "energyCost": 4,
    "effects": [
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 12
      },
      {
        "kind": "apply_status",
        "target": "self",
        "status": "shield",
        "stacks": 1
      }
    ],
    "effectText": "Gain 12 Block. Gain 1 Shield.",
    "loreText": "A seraph spreads its wings over the final refuge."
  },
  {
    "id": "dark-grave-offering",
    "name": "Grave Offering",
    "element": "dark",
    "rarity": "common",
    "cardType": "skill",
    "energyCost": 1,
    "effects": [
      {
        "kind": "lose_hp",
        "target": "self",
        "amount": 1,
        "minRemaining": 1
      },
      {
        "kind": "gain_block",
        "target": "self",
        "amount": 6
      }
    ],
    "effectText": "Lose 1 HP (minimum 1 HP remaining). Gain 6 Block.",
    "loreText": "The grave accepts even the smallest offering."
  },
  {
    "id": "dark-wither",
    "name": "Wither",
    "element": "dark",
    "rarity": "rare",
    "cardType": "spell",
    "energyCost": 2,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 6,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "apply_status",
        "target": "single_enemy",
        "status": "poison",
        "stacks": 2
      }
    ],
    "effectText": "Deal 6 Spell damage. Apply 2 Poison.",
    "loreText": "A whisper drains the color from living things."
  },
  {
    "id": "dark-abyssal-throne",
    "name": "Abyssal Throne",
    "element": "dark",
    "rarity": "epic",
    "cardType": "power",
    "energyCost": 3,
    "effects": [],
    "powerTriggers": [
      {
        "event": "player_turn_end",
        "limit": {
          "type": "once_per_turn"
        },
        "effects": [
          {
            "kind": "heal",
            "target": "self",
            "amount": 1
          },
          {
            "kind": "gain_block",
            "target": "self",
            "amount": 3
          }
        ]
      }
    ],
    "effectText": "At the end of each player turn, heal 1 HP and gain 3 Block.",
    "loreText": "The throne feeds its sovereign from the dark between worlds."
  },
  {
    "id": "dark-nightfall",
    "name": "Nightfall",
    "element": "dark",
    "rarity": "mythic",
    "cardType": "spell",
    "energyCost": 4,
    "effects": [
      {
        "kind": "damage",
        "target": "single_enemy",
        "amount": 20,
        "damageType": "spell",
        "hits": 1,
        "scalesWithStrength": false,
        "affectedByWeak": false,
        "affectedByVulnerable": false
      },
      {
        "kind": "lose_hp",
        "target": "self",
        "amount": 2,
        "minRemaining": 1
      }
    ],
    "effectText": "Deal 20 Spell damage. Lose 2 HP (minimum 1 HP remaining).",
    "loreText": "The final dusk demands a price from every star."
  }
];
